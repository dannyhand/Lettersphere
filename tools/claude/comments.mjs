#!/usr/bin/env node
// Four things about the code's comments that a computer can tell. (Whether they're clear, and all
// true, only reading them says.)
//
//   node tools/claude/comments.mjs missing              functions that this branch added or changed, without one
//   node tools/claude/comments.mjs missing js/clues.js  all of them in these files (scripts, or pages with a script)
//   node tools/claude/comments.mjs names                names in the comments that the code doesn't have
//   node tools/claude/comments.mjs names js/game.js     only in these files
//   node tools/claude/comments.mjs stale                functions whose code changed while their comment didn't
//   node tools/claude/comments.mjs stale js/game.js     only in these files
//   node tools/claude/comments.mjs only                 has this branch changed nothing but comments?
//   (--since REF, after `missing`, `stale` or `only`: since another branch, a tag or a commit, not main)
//
// `missing` is stricter than uncommented.py, which only asks for one above a function with a name.
// This also lists those that are returned, are in a list, or are handed to another function
// (list.map(...)) and longer than three lines. Their comment can be above them or the statement
// they're in, at the end of their first line, or the first thing in them. One in a table's entry
// needs none if the table's own comment says what it does ("draw: ..."). Scripts only.
//
// `names` finds what was true once: a parameter that has another name now, or was taken out, while the
// comment above still explains it. It lists what a function's comment puts in `backticks`, explains
// ("size: in px"), or calls by a letter or two ("n of them, about (x0, y0)") and isn't in the
// function; and any function() or CONSTANT that a comment names and no file has. Not all of it is
// wrong: look at each. For the scripts only: PHP and Python aren't looked at.
//
// `stale` goes through the commits since then, one by one. It prints each function whose code was changed
// in one of them but whose comment is still the same, with that comment and what its code lost (-) and
// gained (+): read whether the one still fits the other. Other numbers and colours don't count as a
// change. Scripts only, and not the Gallery's themes, which a tool makes.
//
// `only` is for a change that's meant to leave the code as it is. It compares what the browser, PHP
// or Python makes of each file, before and after, and names the ones where that's not the same.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const babel = createRequire(import.meta.url)('prettier/plugins/babel');

/** What a program says, given these words, and this text to read. */
const ask = (program, words, input = '') =>
  execFileSync(program, words, { cwd: REPO, input, encoding: 'utf8', maxBuffer: 1 << 28, stdio: 'pipe' });
/** What a git command says, line by line. */
const git = (...words) => ask('git', words).split('\n').filter(Boolean);
/** One of the repo's files, as it is now. */
const read = (file) => fs.readFileSync(path.join(REPO, file), 'utf8');

/** A script as a tree, with a list of its comments, by the parser that Prettier has. */
const parse = (text) => babel.parsers.babel.parse(text, { originalText: text, filepath: 'a.js' });

// A page's own scripts: not one that comes from a file, nor what's there for search engines
const SCRIPT = /(<script(?![^>]*\bsrc=)(?![^>]*\bld\+json)[^>]*>)([\s\S]*?)<\/script>/g;
/** The scripts in a file: all of it, or a page's own (each on the same lines as in the page). */
const scriptsOf = (file, text) =>
  file.endsWith('.html')
    ? [...text.matchAll(SCRIPT)].map(
        (m) => text.slice(0, m.index + m[1].length).replace(/[^\n]/g, ' ') + m[2]
      )
    : [text];

const NOT_CODE =
  /^(loc|range|start|end|__contentEnd|extra|errors|tokens|(leading|trailing|inner)?comments)$/i;
/** The pieces of a tree right under this one. */
const under = (node) =>
  Object.keys(node)
    .filter((key) => !NOT_CODE.test(key))
    .flatMap((key) => node[key])
    .filter((piece) => typeof piece?.type === 'string');

// ---------------- names ----------------

/** The words of some code that could be names. */
const wordsOf = (code) =>
  new Set(code.replace(/\/\*[\s\S]*?\*\/|(?<!:)\/\/[^\n]*/g, ' ').match(/[A-Za-z_$][\w$]*/g));

/** A comment as plain text: no stars, on one line, and without what it quotes. */
const plain = (said) =>
  said
    .replace(/^\s*\*+/gm, ' ')
    .replace(/\s+/g, ' ')
    .replace(/(?<=\w)'(?=\w)/g, '’') // (don't, it's)
    .replace(/'[^']{1,60}'|"[^"]{1,80}"/g, '…');

const FUNCTION = /^(FunctionDeclaration|FunctionExpression|ArrowFunctionExpression|(Object|Class)Method)$/;
/**
 * The functions of a script that have a name and a comment: [{ name, line, comment, code, params }, ...].
 * The comment is what's right above, or at the end of the first line.
 */
function explained(tree, text) {
  const found = [];
  /** What's said right above `start`, or after it on the same line. */
  const commentAt = (start) => {
    const said = [];
    let from = start;
    for (const note of tree.comments.filter((n) => n.end <= start).reverse()) {
      const before = text.slice(text.lastIndexOf('\n', note.start) + 1, note.start);
      // (no further than an empty line, or some code: what stands after code is about that)
      if (/\S|\n\s*\n/.test(text.slice(note.end, from)) || before.trim()) break;
      said.unshift(note.value);
      from = note.start;
    }
    const line = (text + '\n').indexOf('\n', start);
    const after = tree.comments.find(
      (n) => n.start > start && n.end <= line && !text.slice(n.end, line).trim()
    );
    return said.length ? said.join('\n') : after?.value;
  };
  /** Look from this piece of the tree down. from: the statement that it begins, if a comment is above that. */
  const look = (node, from) => {
    const made = FUNCTION.test(node.type) ? node : (node.init ?? node.value); // (const f = () => ..., f: () => ...)
    const name = node.id?.name ?? node.key?.name ?? node.key?.value;
    if (name && FUNCTION.test(made?.type)) {
      const { start } = from ?? node;
      const comment = commentAt(start);
      const line = text.slice(0, start).split('\n').length;
      if (comment)
        found.push({ name, line, comment, code: text.slice(start, node.end), params: made.params });
    }
    const statement = /^Export|^VariableDeclaration$/.test(node.type) ? (from ?? node) : null;
    under(node).forEach((piece, i) => look(piece, i ? null : statement));
  };
  look(tree.program, null);
  return found;
}

/**
 * The names in a function's comment that look like its own, and that it doesn't have. others: the
 * names of the script's other functions, and of what it imports.
 */
function strangers({ comment, code, params }, others) {
  let said = plain(comment);
  const names = [];
  // a parameter that's taken apart where it comes in ([x, y]) gets a name in the comment: "at: [x, y]"
  if (params.some((p) => /^(Array|Object)Pattern$/.test((p.left ?? p).type)))
    said = said.replace(/\b\w+: (?=[[{])|`\w+` (?=[[{])/g, ' ');
  said = said
    .replace(/\[[^\][]*\]|\{[^{}]*\}/g, ' ') // what a list or an object is made of
    .replace(/(?<=[\w`)]) x (?=[\w`(])|\b[xy] = /g, ' '); // 40 x 30, or along y = 0
  for (const [, name] of said.matchAll(/`([A-Za-z_$][\w$]*)`/g)) names.push(name);
  for (const [, list] of said.matchAll(
    /(?:^ ?|[.;(] )((?:[a-z_$][\w$]*(?:, and | and |, ))*[a-z_$][\w$]*): /g
  ))
    names.push(...list.split(/, and | and |, /));
  // a letter or two, alone or with a number (but not a, i and s, which are words or endings too)
  for (const [, name] of said.matchAll(/(?<![\w#.’&/-])([b-hj-rt-z]|[a-z]{1,2}\d|[cdr][xy])(?![\w.’/-])/g))
    names.push(name);
  const has = wordsOf(code);
  return [...new Set(names)].filter((name) => !has.has(name) && !others.has(name));
}

/** List the names that aren't there, in these files, or in all of the repo's own scripts. */
function names(files) {
  const listed = git('ls-files').filter((f) => /\.(m?js|html|css|php|py|java|swift|rs)$/.test(f));
  const anywhere = wordsOf(listed.map(read).join('\n'));
  // (not the texts and lists, nor the Gallery's themes, which a tool makes from the game's scenes)
  const own = (f) => /\.(m?js|html)$/.test(f) && !/^js\/(i18n\/|name-filter-data)|^gallery\/themes\//.test(f);
  let [looked, told] = [0, 0];
  /** Print one: where it is, which names, and the comment. */
  const tell = (where, odd, comment) => {
    told++;
    console.log(`${where}: no ${odd.join(', ')}\n    ${plain(comment).trim().slice(0, 300)}`);
  };
  for (const file of files.length ? files : listed.filter(own))
    for (const text of scriptsOf(file, read(file))) {
      const tree = parse(text);
      const here = explained(tree, text);
      const imported = tree.program.body.flatMap((n) => (n.type === 'ImportDeclaration' ? n.specifiers : []));
      const others = new Set([...here.map((f) => f.name), ...imported.map((n) => n.local.name)]);
      looked += here.length;
      for (const f of here) {
        const odd = strangers(f, others);
        if (odd.length) tell(`${file}:${f.line} ${f.name}`, odd, f.comment);
      }
      for (const { value, loc } of tree.comments) {
        const said = plain(value).matchAll(/\b([a-z][\w$]*[a-z])\(\)|(?<![\w-])([A-Z][A-Z_]{3,})(?![\w*-])/g);
        const odd = [...said].map((m) => m[1] ?? m[2]).filter((name) => !anywhere.has(name));
        if (odd.length) tell(`${file}:${loc.start.line}`, [...new Set(odd)], value);
      }
    }
  console.log(`${told} to look at, among the comments of ${looked} functions and the rest`);
}

// ---------------- what the branch has changed ----------------

/** Where this branch left `since` (a branch, a tag or a commit), and the files that are different now. fresh: the ones git doesn't know yet. */
function sinceThen(since) {
  // (a branch as it is on GitHub, if it's there: main is merged there, and the one here is often behind)
  const known = git('for-each-ref', '--format=%(refname:short)');
  const [from] = git('merge-base', 'HEAD', known.includes(`origin/${since}`) ? `origin/${since}` : since);
  const fresh = git('ls-files', '--others', '--exclude-standard');
  return { from, files: [...git('diff', '--name-only', from), ...fresh], fresh };
}

// ---------------- missing ----------------

/** Go through the functions in a part of a tree: look(the function, the pieces it's in, the nearest first). */
function eachFunction(node, look, around = []) {
  if (FUNCTION.test(node.type)) look(node, around);
  for (const piece of under(node)) eachFunction(piece, look, [node, ...around]);
}

// What a function is only a part of: a call it's handed to, or a choice (a || b, a ? b : c)
const HANDED = /CallExpression$|^(New|Logical|Conditional)Expression$/;
const WRAPS = /^(Variable|Export|(Object|Class)Property|Assignment|Return|ExpressionS|Spread|Await)/;
/**
 * The lines that a comment about a function can be above: its own, and those where the things begin
 * that it's most of. That's the constant, the table's entry or the row of a list it is, or the
 * `return`; or, if it's handed to something, the statement: "// the flags" above
 * flags.filter(...).map(...).
 * around: the pieces of the tree it's in, the nearest first.
 */
function linesFor(node, around) {
  const lines = [node.loc.start.line];
  let inner = node;
  for (const [i, piece] of around.entries()) {
    const handed = inner === node && HANDED.test(piece.type);
    const row = inner === node && /^Array/.test(piece.type) && /^Array/.test(around[i + 1].type); // ([40, 30, () => ...] in a list)
    if (!handed && !row && piece.start !== inner.start && !WRAPS.test(piece.type)) break;
    lines.push(piece.loc.start.line);
    inner = piece;
  }
  return lines;
}

/** The functions of a script: [{ name, from and to: its lines, silent: it needs a comment and has none }, ...]. */
function heard(text) {
  const tree = parse(text);
  const rows = text.split('\n');
  const endsOn = new Map(tree.comments.map((note) => [note.loc.end.line, note]));
  /** The comment right above a line, if there's one. (One behind code only if that goes on below it.) */
  const above = (line) => {
    const note = endsOn.get(line - 1);
    if (!note) return null;
    const before = rows[note.loc.start.line - 1].slice(0, note.loc.start.column).trim();
    return /(^|[?:([=>+&|])$/.test(before) ? note : null;
  };
  const list = [];
  eachFunction(tree.program, (node, around) => {
    // one function: its name, if it has one, and has anything been said about it?
    const [parent] = around;
    const [from, to] = [node.loc.start.line, node.loc.end.line];
    const key = node.id ?? node.key ?? parent.id ?? parent.key ?? parent.left;
    const name = key ? text.slice(key.start, key.end) : '';
    /** Does it have a comment, in any of the places where one can be? */
    const said = () => {
      if (linesFor(node, around).some(above)) return true;
      // at the end of its first line, or the first thing in it
      const block = node.body.type === 'BlockStatement';
      const begins = block ? (node.body.body[0]?.start ?? node.body.end) : node.body.start;
      if (tree.comments.some((n) => n.start > node.start && (n.loc.start.line === from || n.end <= begins)))
        return true;
      // or above the table that it's in, which says it for every entry
      const outer = around.findIndex((piece) => FUNCTION.test(piece.type));
      const table = around
        .slice(0, outer < 0 ? around.length : outer)
        .find((p) => /^Variable\w+on$/.test(p.type));
      return !!name && !!table && new RegExp(`\\b${name}`).test(above(table.loc.start.line)?.value ?? '');
    };
    const short = HANDED.test(parent.type) && to - from < 3;
    list.push({ name, from, to, silent: !short && !said() });
  });
  return list;
}

/** List the functions without a comment: in these files, or (none given) those that the branch has added or changed since it left `since`. */
function missing(files, since) {
  const branch = files.length ? null : sinceThen(since);
  const scripts = (branch?.files ?? files).filter(
    (f) => /\.(m?js|html)$/.test(f) && f !== 'js/name-filter-data.js' && fs.existsSync(path.join(REPO, f))
  );
  let [looked, told] = [0, 0];
  for (const file of scripts) {
    // the parts that are new: [first line, last line] of each
    let parts = [[1, Infinity]];
    if (branch && !branch.fresh.includes(file))
      parts = [
        ...ask('git', ['diff', '-U0', branch.from, '--', file]).matchAll(/^@@ -\S+ \+(\d+),?(\d*) @@/gm),
      ].map(([, first, many]) => [+first, +first + (many === '' ? 1 : +many) - 1]);
    const text = read(file);
    for (const f of scriptsOf(file, text).flatMap(heard)) {
      if (!parts.some(([first, last]) => f.from <= last && f.to >= first)) continue;
      looked++;
      if (!f.silent) continue;
      told++;
      console.log(`${file}:${f.from} ${text.split('\n')[f.from - 1].trim().slice(0, 110)}`);
    }
  }
  console.log(`${told} without a comment, of ${looked} functions`);
  process.exitCode = told ? 1 : 0;
}

// ---------------- stale ----------------

/** The functions with a name in a script, by that name (the second `at` is "at 2"): { line, comment, code } each. */
function commented(text) {
  const rows = text.split('\n');
  const found = new Map();
  eachFunction(parse(text).program, (node, [parent]) => {
    // one function: the lines of it, and of the comment right above
    const key = node.id ?? node.key ?? parent.id ?? parent.key ?? parent.left;
    if (!key) return;
    const begins = Math.min(node.loc.start.line, key.loc.start.line) - 1;
    let top = begins;
    while (top > 0 && /^\s*(\/\/|\/?\*)/.test(rows[top - 1])) top--;
    const own = text.slice(key.start, key.end);
    let name = own;
    for (let n = 2; found.has(name); n++) name = `${own} ${n}`;
    const comment = rows.slice(top, begins).join('\n');
    found.set(name, { line: begins + 1, comment, code: rows.slice(begins, node.loc.end.line) });
  });
  return found;
}

/** Code without its comments, and with every number and colour the same: has more than those changed? */
const roughly = (rows) =>
  rows
    .join('\n')
    .replace(/\/\*[\s\S]*?\*\/|(?<!:)\/\/[^\n]*/g, '')
    .replace(/#[\da-f]{3,8}\b|-?\d*\.?\d+/gi, '0')
    .replace(/\s+/g, '');

/** List the functions whose code changed in some commit since the branch left `since`, or since that commit, and whose comment didn't. */
function stale(files, since) {
  const { from } = sinceThen(since);
  /** Is it one of the scripts to look at? */
  const own = (f) =>
    files.length
      ? files.includes(f)
      : /\.(m?js|html)$/.test(f) && !/^js\/(i18n\/|name-filter-data)|^gallery\/themes\//.test(f);
  const known = new Map(); // what's been worked out already, by git's own name for a file's contents
  /** The functions that a file had at a commit (none: it wasn't there, or can't be read). */
  const at = (commit, file) => {
    try {
      const [blob] = git('rev-parse', `${commit}:${file}`);
      if (!known.has(blob)) {
        const all = scriptsOf(file, ask('git', ['cat-file', '-p', blob])).flatMap((t) => [...commented(t)]);
        known.set(blob, new Map(all));
      }
      return known.get(blob);
    } catch {
      return new Map();
    }
  };
  const changed = new Map(); // "file name" -> what it lost and gained, commit by commit
  for (const commit of git('rev-list', '--no-merges', '--reverse', `${from}..HEAD`))
    for (const file of git('diff-tree', '--no-commit-id', '--name-only', '-r', '--diff-filter=M', commit)) {
      if (!own(file)) continue;
      const before = at(`${commit}^`, file);
      for (const [name, now] of at(commit, file)) {
        const was = before.get(name);
        if (!was || was.comment !== now.comment || roughly(was.code) === roughly(now.code)) continue;
        const place = `${file} ${name}`;
        /** The lines of one that the other doesn't have, as one line. */
        const only = (one, other) =>
          one.code
            .map((row) => row.trim())
            .filter((row) => row && !other.code.some((r) => r.trim() === row))
            .join(' ')
            .slice(0, 400);
        const told = `  ${commit.slice(0, 7)} - ${only(was, now)}\n          + ${only(now, was)}`;
        changed.set(place, { comment: now.comment, told: [...(changed.get(place)?.told ?? []), told] });
      }
    }
  // those that still have that same comment (the others have been looked at since)
  let count = 0;
  for (const [place, { comment, told }] of [...changed].sort(([a], [b]) => (a < b ? -1 : 1))) {
    const [file, name] = [place.slice(0, place.indexOf(' ')), place.slice(place.indexOf(' ') + 1)];
    if (!fs.existsSync(path.join(REPO, file))) continue;
    const now = new Map(scriptsOf(file, read(file)).flatMap((t) => [...commented(t)])).get(name);
    if (!now || now.comment !== comment) continue;
    count++;
    const said = comment.replace(/^\s*(\/\*\*?|\*\/|\*|\/\/)|\*\/\s*$/gm, '').replace(/\s+/g, ' ');
    console.log(
      `${file}:${now.line} ${name}\n    ${said.trim() || '(no comment of its own)'}\n${told.join('\n')}`
    );
  }
  console.log(`${count} functions to look at: other code since ${from.slice(0, 7)}, and the same comment`);
}

// ---------------- only ----------------

/** A piece of a tree without the places and the comments: what the code is. */
function bare(piece) {
  if (Array.isArray(piece)) return piece.map(bare);
  if (typeof piece === 'bigint' || piece instanceof RegExp) return String(piece);
  if (!piece || typeof piece !== 'object') return piece;
  const kept = Object.entries(piece).filter(([key]) => !NOT_CODE.test(key));
  return Object.fromEntries([...kept, ['raw', piece.extra?.raw]].map(([key, value]) => [key, bare(value)]));
}
/** A script without its comments. */
const scriptAlone = (text) => JSON.stringify(bare(parse(text).program));
/** Code with comments like C's, without them, and with one space for many. (What's in "quotes" stays.) */
const codeAlone = (text) =>
  text
    .replace(/("(?:\\.|[^"\\\n])*")|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, (_, quoted) => quoted ?? ' ')
    .replace(/\s+/g, ' ');

const PHP_ALONE = `foreach (token_get_all(stream_get_contents(STDIN)) as $t)
  if (!is_array($t) || !in_array($t[0], [T_COMMENT, T_DOC_COMMENT, T_WHITESPACE], true))
    echo json_encode(is_array($t) ? $t[1] : $t, JSON_INVALID_UTF8_SUBSTITUTE), "\\n";`;
const PYTHON_ALONE = `
import ast, sys
tree = ast.parse(sys.stdin.read())
for n in ast.walk(tree):
    if isinstance(n, (ast.Module, ast.ClassDef, ast.FunctionDef, ast.AsyncFunctionDef)) and ast.get_docstring(n) is not None:
        n.body = n.body[1:]
print(ast.dump(tree))`;

// What's left of a file without its comments, for each kind of file: the first line that fits its name
const ALONE = [
  [/\.m?js$/, scriptAlone],
  [/\.php$/, (text) => ask('php', ['-r', PHP_ALONE], text)], // (what PHP reads in it)
  [/\.py$/, (text) => ask('python3', ['-c', PYTHON_ALONE], text)], // (what Python does)
  [
    /\.html$/,
    // (the page itself, and then its scripts)
    (text) =>
      codeAlone(text.replace(SCRIPT, '$1').replace(/<!--[\s\S]*?-->/g, ' ')) +
      scriptsOf('a.html', text).map(scriptAlone).join('\n'),
  ],
  [/\.(java|swift|rs|css)$|^tools\/claude\/gallery-recipes\//, codeAlone],
  // (the release has some Java in it)
  [/\.(sh|yml)$/, (text) => text.replace(/^\s*(#(?!!)|\/\/|\/\*\*|\*).*\n|^\s*\n/gm, '')],
];

/** Say which files have changed in more than their comments since the branch left `since`. */
function only(since) {
  const { from, files } = sinceThen(since);
  const before = new Set(git('ls-tree', '-r', '--name-only', from));
  let more = 0;
  for (const file of files) {
    const [, alone] = ALONE.find(([name]) => name.test(file)) ?? [];
    let why = '';
    if (!before.has(file)) why = 'is new';
    else if (!fs.existsSync(path.join(REPO, file))) why = 'is gone';
    else if (!alone) why = 'has no code in it: look at it yourself';
    else if (alone(ask('git', ['show', `${from}:${file}`])) !== alone(read(file))) why = 'has other code now';
    if (!why) continue;
    more++;
    console.log(`✗ ${file} ${why}`);
  }
  console.log(
    `${files.length} files changed since ${from.slice(0, 7)}, ${more} of them in more than comments`
  );
  process.exitCode = more ? 1 : 0;
}

const [job, ...rest] = process.argv.slice(2);
const since = rest[0] === '--since' ? rest.splice(0, 2)[1] : 'main';
if (job === 'missing') missing(rest, since);
else if (job === 'names') names(rest);
else if (job === 'stale') stale(rest, since);
else if (job === 'only') only(since);
else console.log('comments.mjs missing, names, stale or only: see the top of this file');
