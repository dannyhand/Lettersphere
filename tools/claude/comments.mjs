#!/usr/bin/env node
// Two things about the code's comments that a computer can tell. (Whether they're clear, and all
// true, only reading them says; and uncommented.py finds the functions that have none.)
//
//   node tools/claude/comments.mjs names                names in the comments that the code doesn't have
//   node tools/claude/comments.mjs names js/game.js     only in these files (scripts, or pages with a script)
//   node tools/claude/comments.mjs only                 has this branch changed nothing but comments?
//   node tools/claude/comments.mjs only --since REF     since another branch, a tag or a commit, not main
//
// `names` finds what was true once: a parameter that has another name now, or was taken out, while the
// comment above still explains it. It lists what a function's comment puts in `backticks`, explains
// ("size: in px"), or calls by a letter or two ("n of them, about (x0, y0)") and isn't in the
// function; and any function() or CONSTANT that a comment names and no file has. Not all of it is
// wrong: look at each. For the scripts only: PHP and Python aren't looked at.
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
  [/\.php$/, (text) => ask('php', ['-r', PHP_ALONE], text)],
  [/\.py$/, (text) => ask('python3', ['-c', PYTHON_ALONE], text)],
  [
    /\.html$/,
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
  // (a branch as it is on GitHub, if it's there: main is merged there, and the one here is often behind)
  const known = git('for-each-ref', '--format=%(refname:short)');
  const [from] = git('merge-base', 'HEAD', known.includes(`origin/${since}`) ? `origin/${since}` : since);
  const files = [...git('diff', '--name-only', from), ...git('ls-files', '--others', '--exclude-standard')];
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
if (job === 'names') names(rest);
else if (job === 'only') only(rest[0] === '--since' ? rest[1] : 'main');
else console.log('comments.mjs names [files], or comments.mjs only [--since REF]: see the top of this file');
