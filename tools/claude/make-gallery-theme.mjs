#!/usr/bin/env node
// Makes a theme's two Gallery files (gallery/themes/<id>.js and .css) from the game's own code for
// its background and win, and a recipe: the part that's written by hand.
//
//   node tools/claude/make-gallery-theme.mjs reef             make both files again
//   node tools/claude/make-gallery-theme.mjs all              the same, for every theme with a recipe
//   node tools/claude/make-gallery-theme.mjs all --check      are they what the recipes make now? (changes nothing)
//   node tools/claude/make-gallery-theme.mjs reef --to /tmp   put them in another folder
//
// Run it for a theme after changing its background or win in the game, so that the Gallery's copy
// changes too. TOOLS.md says what to run after it.
//
// (A design that also starts something by script, as { html, after }, gets a begin() for that.)
//
// What it does: takes the theme's design and its win from js/backgrounds-*.js, with every function,
// constant, style and animation they use from anywhere in js/ and css/backgrounds*.css, and changes
// what has to change for the two files to work by themselves in anyone's project:
//   - classes, animations and ids start with the theme's id (bn-sun becomes dunes-sun);
//   - vmin, vw and vh become cqmin, cqw and cqh: shares of the scene, not of the window;
//   - what asks for the window's size is given the scene's size instead;
//   - only the styles, colours and gradients that are used come along.
//
// THE RECIPE is tools/claude/gallery-recipes/<id>.txt. Each part starts with a line of its own,
// @@name, and may use the game's class names (they're changed the same way) and its helpers:
//   @@about      what the theme is, for the top of the file
//   @@one        which function the example at the top uses, and
//   @@call       how it calls it: flower(160, 'rose')
//   @@win        what the win looks like, for its comment
//   @@things     the functions that each draw one thing, for anyone to use: thing(size), or
//                thing(w, h) for one that fills a space. They put it in box(w, h, html, class).
//   @@items      the list for the Gallery page: { id, name: { en, es }, draw }, and fills: true for
//                a thing that fills its space, wide: true for a tile two wide, win: a function that
//                plays the thing's own win, given the element it's in (a tap on it in the big view),
//                still: what draws it in its tile, for a thing that takes a phone a lot of memory to move
//   @@paper      the colours behind the things
//   @@css        styles that only the things need
// and only where they're needed:
//   @@drawn      more drawings that the things share, put with the game's
//   @@extras     things that aren't in the scene, with their drawings: they go in a part of their own
//                at the end of the .js (they're in @@items too, last), so anyone can do without them
//   @@extrascss  the styles that only those need, at the end of the .css
//   @@helpers    more small helpers
//   @@use        names to take from a file of the game's that nothing else here asks for:
//                painting.js featherShape FEATHERS
//   @@skip       names that aren't wanted, though the game's code uses them
//   @@rename     a helper of the game's whose name is wanted for something else here: box block
//                With a file after it, only what that file has by that name, for when two files have
//                different things with one name: oval ring bg-kit.js
//   @@scene      a drawScene written by hand (its comment, then the body in { }), and
//   @@winner     a drawWin, for a theme whose own can't work by itself
//   @@painted    for a theme that's painted by a script on a small canvas (Castle, or one in pixel art): SHOWS,
//                what there is to show, and what it needs. tools/claude/gallery-painted.js, which
//                plays them, comes along, and says what SHOWS has in it
//   @@player     for a theme whose pieces are painted by a script, but moved by CSS like any others (Bamboo): gallery-inked.js,
//                the file next to this one that paints them comes along, and says what the recipe has to give it
//   @@edit js    changes to the finished .js (or @@edit css), each written as
//                <<<, the text that's there, ===, the text to put instead, >>>
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const SELF = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(SELF), '..', '..');
const RECIPES = path.join(path.dirname(SELF), 'gallery-recipes');
const THEMES = path.join(ROOT, 'gallery', 'themes');
const args = process.argv.slice(2);
const toFolder = args.includes('--to') ? args.splice(args.indexOf('--to'), 2)[1] : null;
const checking = args.includes('--check');
const ids = args.filter((a) => !a.startsWith('--'));
if (!ids.length) {
  console.log('Which theme? node tools/claude/make-gallery-theme.mjs <id> (or all) [--check] [--to folder]');
  process.exit(2);
}

// Several themes: one at a time, each in a process of its own.
if (ids.length > 1 || ids[0] === 'all') {
  const every = fs.readdirSync(RECIPES).map((f) => f.replace('.txt', ''));
  let failed = false;
  for (const one of ids[0] === 'all' ? every : ids) {
    const flags = [...(checking ? ['--check'] : []), ...(toFolder ? ['--to', toFolder] : [])];
    failed = spawnSync(process.execPath, [SELF, one, ...flags], { stdio: 'inherit' }).status !== 0 || failed;
  }
  process.exit(failed ? 1 : 0);
}

const id = ids[0];
const require = createRequire(path.join(ROOT, 'tools', 'package.json'));
const prettier = require('prettier');
const babel = require('prettier/plugins/babel');
/** JavaScript as a tree (Prettier's own parser, so there's nothing more to install). */
const parse = (src) => (babel.default ?? babel).parsers.babel.parse(src, {});
/** A game file's text. */
const read = (...parts) => fs.readFileSync(path.join(ROOT, ...parts), 'utf8');

// Things worth a look, printed at the end. Most themes have one or two that are fine.
const notes = [];

// ---------------- the recipe ----------------

const recipe = {}; // part's name -> its text
const edits = { js: [], css: [] }; // [[the text that's there, the text to put instead], ...]
{
  const file = path.join(RECIPES, `${id}.txt`);
  if (!fs.existsSync(file)) {
    console.log(`There is no recipe for "${id}" in ${path.relative(ROOT, RECIPES)}`);
    process.exit(2);
  }
  for (const part of fs.readFileSync(file, 'utf8').split(/^@@/m).slice(1)) {
    const [, name, arg, body] = part.match(/^(\w+)[ \t]*([^\n]*)\n?([\s\S]*)$/);
    if (name === 'edit')
      for (const m of body.matchAll(/^<<<\n([\s\S]*?)\n===\n([\s\S]*?)\n?>>>$/gm))
        edits[arg.trim()].push([m[1], m[2]]);
    else recipe[name] = (arg + (body.trim() ? '\n' + body : '')).trim();
  }
}

/** Text as comment lines that each start with `start`, `width` characters wide at most. */
function wrap(text, start, width = 80) {
  const lines = [];
  let line = '';
  for (const word of text.split(/\s+/).filter(Boolean)) {
    if (line && (start + line + ' ' + word).length > width) {
      lines.push(start + line);
      line = word;
    } else line += (line ? ' ' : '') + word;
  }
  if (line) lines.push(start + line);
  return lines.join('\n');
}

// ---------------- the game's files ----------------

const modules = new Map();
/** Read a js/ file: { file, src, tops: name -> its statement, imports: name -> where from, comments }. */
function load(file) {
  if (modules.has(file)) return modules.get(file);
  const src = read('js', file);
  const tree = parse(src);
  const comments = tree.comments ?? tree.program.comments ?? [];
  const module = { file, src, tops: new Map(), imports: new Map(), comments };
  modules.set(file, module);
  for (let node of tree.program.body) {
    if (node.type === 'ImportDeclaration') {
      const from = path.basename(node.source.value);
      for (const s of node.specifiers)
        module.imports.set(s.local.name, { file: from, name: s.imported?.name ?? 'default' });
      continue;
    }
    const outer = node; // (with its `export`)
    if (node.type === 'ExportNamedDeclaration' && node.declaration) node = node.declaration;
    const names =
      node.type === 'FunctionDeclaration' || node.type === 'ClassDeclaration'
        ? [node.id.name]
        : node.type === 'VariableDeclaration'
          ? node.declarations.flatMap((d) => (d.id.type === 'Identifier' ? [d.id.name] : []))
          : [];
    // (a marker right after it, "---- ends: ... ----", goes with it)
    const marker = src.slice(outer.end).match(/^\n\/\/ -{4} ends: [^\n]*/);
    const end = outer.end + (marker ? marker[0].length : 0);
    for (const name of names)
      module.tops.set(name, { name, file, node, outer, start: withComment(module, outer.start), end });
  }
  return module;
}

/** Where the comment right above a statement starts (or the statement, if it has none). */
function withComment(module, start) {
  let at = start;
  for (;;) {
    // (only space between its end and `at`, and no empty line)
    const comment = module.comments.find((c) => {
      const between = c.end <= at ? module.src.slice(c.end, at) : 'x';
      return !between.trim() && !/\n\s*\n/.test(between);
    });
    if (!comment) return at;
    const before = module.src.slice(module.src.lastIndexOf('\n', comment.start - 1) + 1, comment.start);
    if (before.trim()) return at; // (it's at the end of the line before, and about that)
    if (/^\/\/ (=|-){6}/.test(module.src.slice(comment.start, comment.end))) return at; // (a heading)
    at = comment.start;
  }
}

/** The names a piece of code uses that it doesn't make itself. */
function uses(node) {
  const asked = new Set();
  const own = new Set();
  /** The names a parameter or a `const { a, b } =` makes. */
  const made = (p) => {
    if (!p) return;
    if (p.type === 'Identifier') own.add(p.name);
    else if (p.type === 'ObjectPattern')
      p.properties.forEach((q) => made(q.type === 'RestElement' ? q.argument : q.value));
    else if (p.type === 'ArrayPattern') p.elements.forEach(made);
    else if (p.type === 'AssignmentPattern') {
      made(p.left);
      walk(p.right);
    } else if (p.type === 'RestElement') made(p.argument);
  };
  /** Go through a part of the tree. */
  const walk = (n) => {
    if (!n || typeof n !== 'object') return;
    if (Array.isArray(n)) return n.forEach(walk);
    if (typeof n.type !== 'string') return;
    switch (n.type) {
      case 'Identifier':
        asked.add(n.name);
        return;
      case 'MemberExpression':
      case 'OptionalMemberExpression':
        walk(n.object);
        if (n.computed) walk(n.property);
        return;
      case 'ObjectProperty':
        if (n.computed) walk(n.key);
        walk(n.value);
        return;
      case 'ObjectMethod':
      case 'ClassMethod':
        if (n.computed) walk(n.key);
        n.params.forEach(made);
        walk(n.body);
        return;
      case 'FunctionDeclaration':
      case 'FunctionExpression':
      case 'ArrowFunctionExpression':
        if (n.id) own.add(n.id.name);
        n.params.forEach(made);
        walk(n.body);
        return;
      case 'VariableDeclarator':
        made(n.id);
        walk(n.init);
        return;
      case 'CatchClause':
        made(n.param);
        walk(n.body);
        return;
    }
    for (const k in n) if (!['loc', 'start', 'end', 'comments', 'extra'].includes(k)) walk(n[k]);
  };
  walk(node);
  return [...asked].filter((name) => !own.has(name));
}

// ---------------- the theme: its design, its win, and all they use ----------------

const kit = load('bg-kit.js');
const backgroundFiles = fs.readdirSync(path.join(ROOT, 'js')).filter((f) => /^backgrounds.*\.js$/.test(f));
backgroundFiles.forEach(load);

/** A piece of a module's text. */
const textIn = (module, node) => module.src.slice(node.start, node.end);
/** A function's body as a block: `{ return ...; }` for one that's `=> ...`, with the comment before that. */
function blockOf(module, fn) {
  if (fn.body.type === 'BlockStatement') return textIn(module, fn.body);
  const after = fn.params.at(-1)?.end ?? fn.start;
  const said = module.comments.filter((c) => c.start >= after && c.end <= fn.body.start);
  return `{\n${said.map((c) => `  ${textIn(module, c)}\n`).join('')}  return ${textIn(module, fn.body)};\n}`;
}
/** The name of an entry in a table. */
const keyOf = (p) => p.key?.name ?? p.key?.value;
/** This theme's entry in any of the tables whose names end so (…DESIGNS, …WINS, …SEEDS). */
function entry(ending) {
  for (const file of backgroundFiles)
    for (const top of load(file).tops.values()) {
      const table = top.name.endsWith(ending) && top.node.declarations?.[0].init;
      const found = table?.type === 'ObjectExpression' && table.properties.find((p) => keyOf(p) === id);
      if (found) return { found, module: load(file) };
    }
}
const painted = recipe.painted !== undefined; // (a script paints it: see @@painted)
const design = entry('DESIGNS');
const win = painted ? null : entry('WINS');
const seed = entry('SEEDS');
if (!design) throw new Error(`The game has no background called "${id}"`);

const pieces = new Map(); // 'file:name' -> a statement of the game's that comes along
const unwanted = new Set((recipe.skip ?? '').split(/\s+/));
/** Take a name that's used in a module, and everything that uses in its turn. */
function take(module, name) {
  if (unwanted.has(name)) return;
  if (module.tops.has(name)) {
    const key = `${module.file}:${name}`;
    if (pieces.has(key)) return;
    pieces.set(key, module.tops.get(name));
    uses(module.tops.get(name).node).forEach((n) => take(module, n));
  } else if (module.imports.has(name)) {
    const from = module.imports.get(name);
    if (fs.existsSync(path.join(ROOT, 'js', from.file))) take(load(from.file), from.name);
  }
}

/** The function that an entry in a table stands for: { params, body, comment }. */
function functionOf(p, module) {
  const start = withComment(module, p.start);
  let comment = start < p.start ? module.src.slice(start, p.start).trim() : '';
  let node = p.type === 'ObjectMethod' ? p : p.value;
  if (node.type === 'Identifier') {
    // (the table only names it)
    const top = module.tops.get(node.name) ?? load(module.imports.get(node.name).file).tops.get(node.name);
    module = load(top.file);
    comment = module.src.slice(top.start, top.outer.start).trim();
    node = top.node;
  }
  const fn = node.type === 'VariableDeclaration' ? node.declarations[0].init : node;
  uses(node).forEach((n) => take(module, n));
  const params = fn.params.map((q) => textIn(module, q)).join(', ');
  return { params, comment, body: blockOf(module, fn) };
}

/** The same, for a scene or a win in the recipe: its comment, and then the body in { }. */
function functionInRecipe(text) {
  const [, comment, body] = text.match(/^([\s\S]*?)\n(\{[\s\S]*\})$/);
  uses(parse(`function it(r, W, H) ${body}`).program.body[0]).forEach((n) => take(design.module, n));
  return { params: 'r, W, H', comment, body };
}

const scene = painted
  ? { params: 'r, W, H', comment: '', body: '' }
  : recipe.scene
    ? functionInRecipe(recipe.scene)
    : functionOf(design.found, design.module);
// Does a script move something in the scene? Then the design gives { html, after }: `after` starts it, once the
// scene is on the page. Here background() gives the html, and begin() does what `after` does.
let starter = null;
scene.body = scene.body.replace(/return \{ html: (\w+), after: (\w+) \};/, (_, html, after) => {
  // (only the html is left here to return)
  starter = after;
  return `return ${html};`;
});
let winner = null; // the win's drawing
let speed = 1; // how fast the scene's own animations go while it plays
let into = []; // where its pieces go in the scene, if not on top of it all
if (win) {
  // (the table has the win itself, or only names it)
  const named = win.found.value.type === 'Identifier' && win.module.tops.get(win.found.value.name);
  for (const p of (named ? named.node.declarations[0].init : win.found.value).properties) {
    const key = keyOf(p);
    if (key === 'speed') speed = textIn(win.module, p.value);
    else if (key === 'into')
      into = p.value.type === 'ArrayExpression' ? p.value.elements.map((e) => e.value) : [p.value.value];
    else if (key === 'draw')
      winner = recipe.winner ? functionInRecipe(recipe.winner) : functionOf(p, win.module);
  }
  if (winner && !winner.comment) {
    const start = withComment(win.module, win.found.start);
    winner.comment = win.module.src.slice(start, win.found.start).trim();
  }
}
// Does the win come in lots: [what goes behind things in the scene, ..., what goes on top]?
const inLots = into.length > 0 && /\n\s*return \[[^;]*\];\s*\}\s*$/.test(winner?.body ?? '');

for (const name of ['seeded', 'fx']) take(kit, name); // (background() and box() use them)
// (a painted theme: what plays it, and what of the game's that needs)
let player = '';
if (painted) {
  player = fs.readFileSync(path.join(ROOT, 'tools/claude/gallery-painted.js'), 'utf8');
  player = player.slice(player.indexOf('// ---------------- showing')).replaceAll('THEME', id).trim();
  // (what's only for 3D scenes comes along if there are any)
  const in3D = /\b(wholeScene|turning)\(/.test(recipe.painted);
  player = in3D
    ? player.replace(/\/\/ ---- (only for 3D|\(to here\)) ----\n/g, '')
    : player.replace(/\/\/ ---- only for 3D ----\n[\s\S]*?\/\/ ---- \(to here\) ----\n/, '');
  // (and so does what's for things by themselves)
  player = /\bbare\(/.test(recipe.painted)
    ? player.replace(/\/\/ ---- (only for things by themselves|\(to here, too\)) ----\n/g, '')
    : player.replace(
        /\/\/ ---- only for things by themselves ----\n[\s\S]*?\/\/ ---- \(to here, too\) ----\n/,
        ''
      );
  recipe.use = `pixel-stage.js sketch LINES
${in3D ? 'lowpoly.js Shapes camera blank paint clamp\nretro-scenes.js layout frameAt\nbackgrounds-retro.js sceneDrawer TAU' : 'pixel-paint.js clamp'}
${recipe.use ?? ''}`;
}
if (recipe.player) {
  player = fs.readFileSync(path.join(ROOT, 'tools/claude', recipe.player), 'utf8');
  player = player.slice(player.indexOf('// ---------------- painting')).replaceAll('THEME', id).trim();
}
// (the game's helpers that the recipe uses)
const byHand = ['things', 'drawn', 'painted', 'extras', 'items']
  .map((part) => recipe[part] ?? '')
  .concat(player)
  .join('')
  .replaceAll('...', ' ');
for (const name of kit.tops.keys())
  if (new RegExp(`(?<![-.\\w'])${name}\\(`).test(byHand))
    // (the one that the theme's own file means by that name, if it has one)
    take(design.module.tops.has(name) || design.module.imports.has(name) ? design.module : kit, name);
for (const key of [...pieces.keys()]) if (key.endsWith(':view')) pieces.delete(key); // (the window's size: not asked for here)
for (const line of (recipe.use ?? '').split('\n').filter(Boolean)) {
  const [file, ...names] = line.split(/\s+/);
  for (const name of names) take(load(file), name);
}

// ---------------- the changes that make it stand by itself ----------------

const gameName = new Map(); // a class or id here -> what the game calls it
const newName = new Map(); // and the other way round
/** The new name of one of the game's classes, animations or ids (bn-sun -> dunes-sun). */
function rename(old) {
  if (newName.has(old)) return newName.get(old);
  let name = `${id}-${old.slice(3)}`;
  if (gameName.has(name)) {
    // (bn-sun and bx-sun, both used here)
    name = `${id}-${old.slice(1, 2)}${old.slice(3)}`;
    notes.push(`two names met: ${old} is now ${name}`);
  }
  gameName.set(name, old);
  newName.set(old, name);
  return name;
}
// The game's names for its backgrounds' classes, animations and ids: b, a letter for the file, -name. (Those letters have run out:
// Bamboo's begin with gv-, and Nautilus' with nt-. A new file has two letters of its own, added here, below, and in clashes.py and unused.py.)
const NAMES = /(?<![\w/-])(?:b[a-z]|gv|nt)-(?!kit\b)([A-Za-z][\w]*(?:-[\w]+)*)/g;
// (the classes that the recipe has a style of its own for, by themselves: checked below against the game's)
const ownClasses = new Set(
  [
    ...`${recipe.css ?? ''}\n${recipe.extrascss ?? ''}`.matchAll(
      new RegExp(`^\\.(${id}-[\\w-]+)(?=\\s*[,{])`, 'gm')
    ),
  ].map((m) => m[1])
);
for (const part of ['things', 'drawn', 'painted', 'extras', 'helpers', 'items', 'css', 'extrascss'])
  if (recipe[part]) recipe[part] = recipe[part].replace(NAMES, rename);

/** Is this statement a function? */
const isFunction = (top) =>
  top.node.type === 'FunctionDeclaration' || /Function/.test(top.node.declarations?.[0].init?.type ?? '');
let askers = null;
/** The names of the functions here (not the design) that ask for the window's size: they're given W, H first. */
function sizeAskers() {
  askers ??= [...pieces.values()]
    .filter((top) => top.file !== 'bg-kit.js' && isFunction(top))
    .filter((top) => /\bview\(\)/.test(load(top.file).src.slice(top.outer.start, top.end)))
    .map((top) => top.name);
  return askers;
}

// (what two of the game's files call the same, and the recipe gives another name: 'file:name' -> that one)
const apart = new Map();
for (const line of (recipe.rename ?? '').split('\n').filter(Boolean)) {
  const [old, name, file] = line.trim().split(/\s+/);
  if (file) apart.set(`${file}:${old}`, name);
}
/** Code from one of the game's files, with the names it goes by here for what it has, or imports, under another one. */
function settled(code, module) {
  // [what it's called in that file, what it's called here]
  const names = [...module.imports].map(([local, from]) => [
    local,
    apart.get(`${from.file}:${from.name}`) ?? from.name,
  ]);
  for (const name of module.tops.keys()) names.push([name, apart.get(`${module.file}:${name}`) ?? name]);
  for (const [local, name] of names)
    if (local !== name)
      code = code.replace(new RegExp(`(?<![\\w.'"\`-])${local}\\b(?![\\w-]*['"\`:])`, 'g'), name);
  return code;
}

/** The game's code, changed to stand by itself. */
function change(code) {
  if (painted || recipe.player)
    code = code.replace(
      / ?\(?js\/(retro-scenes|night-walk|station|after-rain|alley|alley-cats|sky-whales|whale|tea-hills|red-panda|frosted|cardinals|round-parts|ink|bamboo|nautilus|pixel-paint|pixel-water|lowpoly|painting|pixel-stage|backgrounds-(retro|night-walk|station|after-rain|alley|sky-whales|tea-hills|frosted|bamboo|nautilus))\.js\)?/g,
      ''
    ); // (it's all in one file here)
  for (const line of (recipe.rename ?? '').split('\n').filter(Boolean)) {
    const [old, name, file] = line.trim().split(/\s+/);
    if (file) continue; // (see `apart`)
    code = code.replace(new RegExp(`(?<![\\w.'"-])${old}\\b(?=\\(| = \\()`, 'g'), name);
  }
  for (const name of sizeAskers())
    code = code
      .replace(new RegExp(`(?<![\\w.])${name}\\(`, 'g'), `${name}(W, H, `)
      .replaceAll(`${name}(W, H, )`, `${name}(W, H)`);
  return code
    .replace(/^export /gm, '')
    .replace(NAMES, rename)
    .replace(/(?<=[\d})])v(min|max|w|h)\b/g, 'cq$1')
    .replace(/(?<!function |\.|\w)(strip|band)\(/g, '$1(W, H, ')
    .replace(/css\/backgrounds(-\w+)*\.css/g, `${id}.css`)
    .replace(/js\/bg-kit\.js: (\w+)/g, `see ${id}.js: $1`)
    .replace(/js\/bg-kit\.js/g, `${id}.js`)
    .replace(/window\.innerWidth/g, 'W')
    .replace(/window\.innerHeight/g, 'H');
}

/** `const { W, H, M, wide } = view();` without W and H, which are given: only the two worked out from them. */
const measured = (code) =>
  code.replace(/\n(\s*)const \{ ([^}]*) \} = view\(\);/, (_, indent, list) => {
    // (and only if the code asked for them)
    const names = list.split(',').map((name) => name.trim());
    return (
      (names.includes('M') ? `\n${indent}const M = Math.min(W, H);` : '') +
      (names.includes('wide') ? `\n${indent}const wide = W > H * 1.15;` : '')
    );
  });

/** The body of the design or the win, which are given W and H. */
function sized({ body, params }) {
  const code = change(body);
  if (params.split(',').some((p) => p.trim() === 'W')) return code;
  return measured(
    code
      .replace(/\n\s*const W = W;/, '')
      .replace(/\n\s*const H = H;/, '')
      .replace(/const \{\s*W,\s*H,\s*([^}]*\} = \w+;)/, 'const { $1') // (a plan's own copies of them)
  );
}

/** PAINT (all of a room's gradients, added up) without the ones that nothing here is painted with. */
function gradientsUsed(top) {
  const src = load(top.file).src;
  const code = [...pieces.values()]
    .filter((other) => other !== top)
    .map((other) => load(other.file).src.slice(other.start, other.end));
  const everything =
    code.join('\n') +
    scene.body +
    (winner?.body ?? '') +
    Object.values(recipe).join('\n').replaceAll(`url(#${id}-`, 'url(#br-');
  const calls = [];
  /** a + b + c, as a list. */
  const split = (n) => (n.type === 'BinaryExpression' ? (split(n.left), split(n.right)) : calls.push(n));
  split(top.node.declarations[0].init);
  // (used by something drawn, or by another one that borrows its colours)
  const kept = calls.filter(({ arguments: [{ value }] }) =>
    [`url(#${value})`, `href="#${value}"`].some((use) => everything.includes(use))
  );
  const sum = kept.map((n) => src.slice(n.start, n.end)).join(' +\n');
  return change(`${src.slice(top.start, top.outer.start)}const ${top.name} =\n${sum};`);
}

// ---------------- the helpers, some of them put in simpler words than the game's ----------------

const HELPERS = {
  layout: `// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};`,
  between: `/** A random number from a to b. */
const between = (r, a, b) => a + r() * (b - a);`,
  pick: `/** One of a list, at random. */
const pick = (r, list) => list[Math.floor(r() * list.length)];`,
  deg: `/** An angle for CSS: 12.345 -> "12.35deg". */
const deg = (d) => \`\${fx(d)}deg\`;`,
  fx: `/** A number cut to 2 decimals, to keep the HTML short. */
const fx = (n) => Math.round(n * 100) / 100;`,
  tint: `/** One of the theme's colours, this much of it (in %) and the rest see-through: tint('accent', 12) */
const tint = (name, pct) => \`color-mix(in srgb, var(--\${name}) \${pct}%, transparent)\`;`,
  seeded: `/** Random numbers (0 to 1) from a seed: the same seed always gives the same ones. */
function seeded(seed) {
  let a = seed;
  return () => {
    // the next number (this way of making them is called mulberry32)
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}`,
  strip: `/** An SVG in the scene's own pixels, but only its part from \`top\` down to \`bottom\`: the phone needn't keep a picture of the rest. */
const strip = (W, H, inner, top, bottom = H) => {
  const y = Math.max(0, Math.floor(top));
  const h = Math.ceil(bottom) - y;
  return \`<svg style="position:absolute;left:0;top:\${y}px;width:100%;height:\${h}px" viewBox="0 \${y} \${fx(W)} \${h}" preserveAspectRatio="none">\${inner}</svg>\`;
};`,
  band: `/** A part of the scene that moves or fades: an SVG in the scene's own pixels, no bigger than from \`top\` down to \`bottom\`. */
function band(W, H, cls, vars, inner, top, bottom = H) {
  const y = Math.max(0, Math.floor(top));
  const h = Math.ceil(bottom) - y;
  return sprite(cls, 0, y, W, h, \`0 \${y} \${fx(W)} \${h}\`, inner, vars);
}`,
  screen: `/** An SVG as big as the scene, drawn in its pixels. */
const screen = (inner, cls = '${rename('bg-full')}') => \`<svg class="\${cls}" width="100%" height="100%">\${inner}</svg>\`;`,
};
/** Is it one of the small helpers, which go at the end of the file? */
const isHelper = (top) => top.file === 'bg-kit.js' || ['pick', 'between', 'deg', 'screen'].includes(top.name);

let order = [...pieces.values()].sort((a, b) =>
  a.file === b.file ? a.start - b.start : a.file < b.file ? -1 : 1
);
// (some files have a copy of a helper of their own: only one of each comes along, bg-kit.js's if it's there)
const helpers = new Map();
for (const top of order)
  if (isHelper(top) && (!helpers.has(top.name) || top.file === 'bg-kit.js')) helpers.set(top.name, top);
order = order.filter((top) => !isHelper(top) || helpers.get(top.name) === top);
for (const top of order) {
  /** What it's called here. */
  const nameOf = (one) => apart.get(`${one.file}:${one.name}`) ?? one.name;
  const twins = order.filter((other) => nameOf(other) === nameOf(top));
  if (twins.length > 1 && twins[0] === top)
    notes.push(`"${top.name}" comes from ${twins.map((t) => t.file).join(' and ')}`);
}

// A constant that calls a helper while the file is being read needs one that's there from the start: a
// function declaration, not a const further down.
const early = new Set();
/** Note the names that are needed early by something in `file`, with what they need in their turn. */
function needEarly(names, file) {
  for (const local of names) {
    const name = load(file).imports.get(local)?.name ?? local; // (it may have another name there)
    const tops = order.filter((t) => t.name === name);
    if (!tops.length || early.has(name)) continue;
    early.add(name);
    tops.forEach((top) => needEarly(uses(top.node), top.file));
  }
}
order.filter((top) => !isFunction(top)).forEach((top) => needEarly(uses(top.node), top.file));

/** The files whose lists and drawings are needed, while the file is being read, by something in `file` that `node` is part of. */
function filesNeeded(node, file, seen = new Set()) {
  for (const local of uses(node)) {
    const from = load(file).imports.get(local);
    const top = order.find((t) => t.name === (from?.name ?? local) && t.file === (from?.file ?? file));
    if (!top || seen.has(top)) continue;
    seen.add(top);
    filesNeeded(top.node, top.file, seen);
  }
  return new Set([...seen].filter((top) => !isFunction(top) && !isHelper(top)).map((top) => top.file));
}
// (one that's needed like that goes before the file that needs it)
for (const file of [...new Set(order.map((top) => top.file))])
  for (const top of order.filter((one) => one.file === file && !isFunction(one)))
    for (const needed of filesNeeded(top.node, file)) {
      const first = order.findIndex((one) => one.file === file);
      if (needed === file || order.findIndex((one) => one.file === needed) < first) continue;
      const theirs = order.filter((one) => one.file === needed);
      order = order.filter((one) => one.file !== needed);
      order.splice(first, 0, ...theirs);
    }

/** Is it a list of the helpers' (LETTERS) that a drawing is made with while the file is being read? It goes before the drawings. */
const isEarlyList = (top) => isHelper(top) && !isFunction(top) && early.has(top.name);

/** A statement of the game's, changed; `const f = (a) => b` as a function declaration where it's needed early. */
function plain(top) {
  const src = load(top.file).src;
  const arrow = top.node.declarations?.[0].init;
  if (!early.has(top.name) || arrow?.type !== 'ArrowFunctionExpression')
    return change(src.slice(top.start, top.end));
  const params = arrow.params.map((p) => src.slice(p.start, p.end)).join(', ');
  const block = blockOf(load(top.file), arrow);
  return change(`${src.slice(top.start, top.outer.start)}function ${top.name}(${params}) ${block}`);
}
/** A helper from HELPERS, also as a function declaration where it's needed early. */
function helperText(name) {
  const arrow = HELPERS[name].match(/^(\/\*\*[\s\S]*?\*\/)\nconst (\w+) = \(([^)]*)\) => ([\s\S]*);$/);
  if (!early.has(name) || !arrow || arrow[4].startsWith('{')) return HELPERS[name];
  return `${arrow[1]}\nfunction ${arrow[2]}(${arrow[3]}) {\n  return ${arrow[4]};\n}`;
}
/** Is it a room's gradients: PAINT, a sum of calls that each make one? */
const isPaint = (top) => top.name === 'PAINT' && top.node.declarations?.[0].init?.type === 'BinaryExpression';
/** A statement as it goes in the file. */
function textOf(top) {
  if (isPaint(top)) return gradientsUsed(top);
  const text = measured(
    HELPERS[top.name] && (isHelper(top) || (top.name === 'layout' && !isFunction(top)))
      ? helperText(top.name)
      : plain(top)
  );
  return settled(text, load(top.file));
}

// ---------------- the .js ----------------

// (a name with an apostrophe is in double quotes)
const [, , title, , colours] = read('js', 'themes.js').match(
  new RegExp(`theme\\('${id}', (['"])(.+?)\\1, '([^']+)', \\{([\\s\\S]*?)\\n  \\}\\)`)
);
const colour = Object.fromEntries([...colours.matchAll(/(\w+): '([^']+)'/g)].map((m) => [m[1], m[2]]));
// the game's CSS variables for the theme's colours
const VARIABLES = {
  bg: colour.bg,
  surface: colour.surface,
  'surface-2': colour.surface2,
  text: colour.text,
  muted: colour.muted,
  accent: colour.accent,
  'accent-text': colour.accentText,
  'accent-2': colour.accent2,
  'cell-empty': colour.cellEmpty ?? colour.surface2,
  'cell-filled': colour.cellFilled ?? colour.accent,
  'cell-text': colour.cellText ?? colour.accentText,
  'wheel-bg': colour.wheelBg ?? colour.surface,
  'wheel-letter': colour.wheelLetter ?? colour.text,
  'shadow-color': colour.shadow ?? '0, 0, 0',
};
const LICENSE = `/*! ${title}, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */`;

const drawScene = `${change(scene.comment)}\nfunction drawScene(r, W, H) ${settled(sized(scene), design.module)}`;
const drawWin =
  winner &&
  `${change(winner.comment)}\nfunction drawWin(r, W, H) ${settled(sized(winner), (win ?? design).module)}`;
// (does the win ask where things are in the scene? Then the scene keeps a note of it)
const usesLayout = /\blayout\./.test(drawWin ?? '');
const readLayout = usesLayout
  ? '  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)\n'
  : '';
const inHere = into.filter(Boolean).map((place) => place.replace(NAMES, rename));

// how the win's pieces are put in the scene: in lots, in one place, or on top of it all
const playInLots = `${readLayout}  // The win's pieces come in lots, as some go behind things in the scene. These
  // are the places of the first ones; what's left goes on top of it all.
  const places = [${inHere.map((place) => `'${place}'`).join(', ')}];
  const layers = drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight).map((lot, i) => {
    // (one lot, in a layer of its own at its place)
    const layer = document.createElement('div');
    layer.className = '${id}-win';
    layer.innerHTML = own(lot, scene.dataset.n);
    (places[i] ? scene.querySelector(places[i]) : scene).append(layer);
    onTheBeat(layer.getAnimations({ subtree: true }));
    return layer;
  });
  setTimeout(() => {
    // (over: the pieces come off, and the scene can play its win again)
    layers.forEach((layer) => layer.remove());
    delete scene.dataset.win;
  }, WIN_MS + 100);
  return true;`;
const playInOne = `  const layer = document.createElement('div');
  layer.className = '${id}-win';
${readLayout}  layer.innerHTML = own(drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight), scene.dataset.n);
  ${inHere.length ? `scene.querySelector('${inHere[0]}').append(layer);` : 'scene.append(layer);'}
  onTheBeat(layer.getAnimations({ subtree: true }));
  setTimeout(() => {
    // (over: the pieces come off, and the scene can play its win again)
    layer.remove();
    delete scene.dataset.win;
  }, WIN_MS + 100);
  return true;`;

const winHead = `// ---------------- the win ----------------

/**
${wrap(`Play the win: what the game does when a level is finished. ${recipe.win ?? ''}`, ' * ')}
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
@@BODY
}

const WIN_MS = 4000;

/** Does the device, or the page, ask for less motion? */
const still = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches || !!document.querySelector('.reduce-motion');`;
/** The win's part of the .js for a theme that a script paints: the scene's own element plays it. */
const paintedWin = () =>
  winHead.replace('@@BODY', `  return place.querySelector('${id}-view')?.celebrate() ?? false;`);
/**
 * The win's part of the .js for any other theme: win(), which puts the win's pieces in the scene
 * and takes them away again, and what makes them and the scene's own animations keep time.
 */
const winPart = () => `${winHead.replace(
  '@@BODY',
  () => `  const scene = place.querySelector('.${id}-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), ${speed});
${inLots ? playInLots : playInOne}`
)}

/** Speed the scene's own animations up to \`peak\` times as fast, and back to normal, in small steps over the win. */
function hurry(animations, peak) {
  const ease = (x) => x * x * (3 - 2 * x); // (gentle at both ends)
  /** At \`t\` of the way through, go at this much of the peak (0 to 1). */
  const at = (t, much) =>
    setTimeout(() => {
      for (const a of animations) a.updatePlaybackRate(1 + (peak - 1) * ease(much));
    }, t * WIN_MS);
  for (let i = 1; i <= 6; i++) {
    at(i / 24, i / 6); // up, over the first quarter
    at(0.7 + i / 20, 1 - i / 6); // down again, over the last 30%
  }
}

/**
 * Move when each piece of the win starts and ends to the nearest beat (an
 * eighth and a quarter of a second): pieces that start and stop at the same
 * moments are much less work for a phone.
 */
function onTheBeat(animations) {
  for (const { effect } of animations) {
    const { delay, duration, iterations } = effect.getComputedTiming();
    if (!Number.isFinite(duration * iterations)) continue; // (one that never ends)
    const start = Math.round(delay / 125) * 125;
    const end = Math.max(start + 250, Math.round((delay + duration * iterations) / 250) * 250);
    effect.updateTiming({ delay: start, duration: (end - start) / iterations });
  }
}

${drawWin}`;

const beginPart = `/**
 * Start what a script moves in the scene, once it's on the page (nothing,
 * where less motion is asked for). place: the element background() was put
 * in. Returns a function that stops it: call that before you take the scene
 * away, or put another in its place.
 */
export function begin(place) {
  return (!still() && ${starter}(place)) || (() => {});
}`;

const backgroundPart = `/** The whole scene, \`W\` x \`H\` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(${seed ? textIn(seed.module, seed.found.value) : 1}), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see \`own\`)
  return own(\`<div class="${id} ${id}-scene" data-n="\${n}" style="width:\${fx(W)}px;height:\${fx(H)}px"${usesLayout ? " data-places='${JSON.stringify(layout)}'" : ''}>\${drawing}</div>\`, n);
}

${starter ? beginPart : ''}

${drawScene}

${win ? winPart() : ''}`;
const paintedBackground = `/** The whole scene, \`W\` x \`H\` px. (Put on a page, it's painted and then played: see <${id}-view> below.) */
export const background = (W, H) =>
  \`<div class="${id} ${id}-scene" style="width:\${fx(W)}px;height:\${fx(H)}px">\${view('scene', W, H, clamp(Math.round(H / LINES), 2, 8))}</div>\`;

${paintedWin()}`;

let js = `${LICENSE}
//
${wrap(recipe.about ?? '', '// ')}
//
// To use it in a project of your own, copy this file and ${id}.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="${id}.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, ${starter ? 'begin, ' : ''}win, ${recipe.one ?? ''} } from './${id}.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
${starter ? '//     const stop = begin(scene); // starts what a script moves in it (and stop() stops it)\n' : ''}\
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = ${recipe.call ?? ''}; // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// @@CONTENTS

// ---------------- the whole background ----------------

${painted ? paintedBackground : backgroundPart}

// ---------------- one thing at a time ----------------

${recipe.things ?? ''}

// ---------------- how they're drawn ----------------

${[...order.filter(isEarlyList), ...order.filter((top) => !isHelper(top))].map(textOf).join('\n\n')}

${recipe.drawn ?? ''}

${painted ? `// ---------------- what there is to show ----------------\n\n${recipe.painted}` : ''}

// ---------------- small helpers ----------------

let drawings = 0;
/** Give what's in a drawing (its gradients and clip paths) ids that no other drawing on the page has: they end in its number. */
function own(html, n = ++drawings) {
  return html.replace(/( id="|url\\(#|href="#)([\\w-]+)/g, \`$1$2-\${n}\`);
}

${order
  .filter((top) => isHelper(top) && !isEarlyList(top))
  .map(textOf)
  .join('\n')}

${recipe.helpers ?? ''}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(\`<div class="${id} \${cls}" style="width:\${fx(w)}px;height:\${fx(h)}px">\${inside}</div>\`);

${player}

${
  recipe.extras
    ? `// ---------------- extras ----------------
// (These aren't in the scene, and nothing above needs them. To do without them, delete this part, the
// one at the end of ${id}.css, and their lines in the list of items below.)

${recipe.extras}

`
    : ''
}// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = '${recipe.paper ?? ''}';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, \`size\` px across. fills: it's drawn edge to edge instead, \`w\` x \`h\` px; wide: its tile is two wide${/\bstill:/.test(recipe.items ?? '') ? "; still: what draws it in its tile, where it doesn't move" : ''}. */
export const items = [
${recipe.items ?? ''}
];
`;
js = edited(js, 'js');
{
  const given = [...js.matchAll(/^export (?:const|function) (\w+)/gm)].map((m) => m[1]);
  const names = given.filter((name) => name !== 'paper' && name !== 'items');
  // (what a style with `--dots` in it is for)
  const dots =
    "\n//\n// (Where a style has `--dots` in it, that does nothing by itself. It tells js/slim.js, in Lettersphere's\n// repo, what it can make smaller for a phone with little memory.)";
  js = js.replace(
    '// @@CONTENTS',
    () => wrap(`What's in it: ${names.join(', ')}.`, '// ') + (js.includes("'--dots'") ? dots : '')
  );
}
js = js.replace(/\n{3,}/g, '\n\n');

/** The finished text of the theme's file (`kind`: 'js' or 'css') with the recipe's changes made to it. */
function edited(code, kind) {
  for (const [from, to] of edits[kind]) {
    const times = code.split(from).length - 1;
    if (times !== 1) notes.push(`an edit's text is there ${times} times, not once: ${from.slice(0, 70)}`);
    code = code.replace(from, () => to);
  }
  return code;
}

// ---------------- the .css ----------------

/** A stylesheet as a list of { comment, head, body, file }, one for each rule. */
function rulesOf(src, file) {
  const list = [];
  let comment = '';
  let i = 0;
  while (i < src.length) {
    const space = src.slice(i).match(/^\s+/)?.[0] ?? '';
    if (/\n\s*\n/.test(space)) comment = ''; // (a comment with an empty line after it isn't about the next rule)
    i += space.length;
    if (i >= src.length) break;
    if (src.startsWith('/*', i)) {
      const end = src.indexOf('*/', i) + 2;
      const text = src.slice(i, end);
      if (!/^\/\* -{5}/.test(text)) comment += (comment ? '\n' : '') + text;
      i = end;
      continue;
    }
    const open = src.indexOf('{', i);
    if (open < 0) break;
    let depth = 1;
    let end = open + 1;
    while (depth) {
      const c = src[end++];
      if (c === '{') depth++;
      else if (c === '}') depth--;
    }
    list.push({ comment, head: src.slice(i, open).trim(), body: src.slice(open + 1, end - 1), file });
    comment = '';
    i = end;
  }
  return list;
}

// (in the page's order: a later rule wins)
const sheets = [...read('index.html').matchAll(/href="css\/(backgrounds[\w-]*\.css)/g)].flatMap((m) =>
  rulesOf(read('css', m[1]), m[1])
);
/** The game's names of the classes that some code uses (ids of gradients are among them: no rule has those). */
const classesUsed = (code) =>
  new Set(
    [...code.matchAll(new RegExp(`(?<![\\w-])${id}-[\\w-]+`, 'g'))]
      .map((m) => gameName.get(m[0]))
      .filter(Boolean)
  );
/** The classes in a selector. */
const classesIn = (selector) => [...selector.matchAll(/\.([a-zA-Z][\w-]*)/g)].map((m) => m[1]);
const used = classesUsed(js);
if (win) used.add('bg-win');

const always = []; // rules for all of a file's classes ([class*=' bn-'])
const normal = [];
const reduced = []; // rules for when less motion is asked for
const animations = new Set(); // the names of the ones used
for (const rule of sheets) {
  if (rule.head.startsWith('@keyframes')) continue;
  if (/^@(media|container|supports)/.test(rule.head)) {
    const inside = rulesOf(rule.body, rule.file).filter((q) => classesIn(q.head).some((c) => used.has(c)));
    if (inside.length)
      notes.push(`left out, from ${rule.file}: ${rule.head} { ${inside.map((q) => q.head).join(' | ')} }`);
    continue;
  }
  if (/\[class/.test(rule.head)) {
    const file = rule.head.match(/class[\^*]='\s*(b[a-z]|gv|nt)-/)?.[1];
    if (file && [...used].some((c) => c.startsWith(`${file}-`))) always.push(rule);
    continue;
  }
  const selectors = rule.head.split(/,(?![^()]*\))/).map((s) => s.trim());
  const kept = selectors.filter((s) => {
    // (all of its classes are used here)
    const classes = classesIn(s).filter((c) => c !== 'reduce-motion');
    return classes.length && classes.every((c) => used.has(c));
  });
  if (!kept.length) continue;
  (/reduce-motion/.test(rule.head) ? reduced : normal).push({ ...rule, selectors: kept });
  for (const line of rule.body.matchAll(/animation(?:-name)?:([^;]*)/g))
    for (const name of line[1].matchAll(/(?<![\w-])(?:b[a-z]|gv|nt)-[\w-]+/g)) animations.add(name[0]);
}
const keyframes = sheets.filter(
  (rule) => rule.head.startsWith('@keyframes') && animations.has(rule.head.split(/\s+/)[1])
);

/** Some of the game's CSS, changed to stand by itself. */
const changeCss = (css) =>
  css
    .replace(/js\/bg-kit\.js: (\w+)/g, `$1 in ${id}.js`)
    .replace(/js\/bg-kit\.js/g, `${id}.js`)
    .replace(/ \(There used to be an outer[\s\S]*?needed\.\)/, '')
    .replace(NAMES, rename)
    .replace(/(?<=[\d)])v(min|max|w|h)\b/g, 'cq$1');
/** A selector, changed the same way (#bg is the theme's own box here). */
const changeSelector = (s) =>
  changeCss(s.replace(/:root\.reduce-motion\s+/, '').replace(/#bg\s+/, `.${id} `));

const written = new Set(); // the animations that are in already
/** A rule as text, with the animations it's the first to use after it. */
function ruleText(rule) {
  const comment = rule.comment ? changeCss(rule.comment) + '\n' : '';
  let css = `${comment}${rule.selectors.map(changeSelector).join(',\n')} {${changeCss(rule.body)}}\n`;
  for (const frames of keyframes) {
    const name = frames.head.split(/\s+/)[1];
    if (written.has(name) || !new RegExp(`animation[^;]*\\b${name}\\b`).test(rule.body)) continue;
    written.add(name);
    css += `${frames.comment ? changeCss(frames.comment) + '\n' : ''}@keyframes ${rename(name)} {${changeCss(frames.body)}}\n`;
  }
  return css + '\n';
}

// (the win's own classes come after the rest)
const inWin = classesUsed(winner ? change(winner.body) : '');
const inScene = classesUsed(change(scene.body) + order.map(textOf).join('\n'));
/** Is a rule only for the win? */
const onlyForWin = (rule) =>
  rule.selectors.every((s) => classesIn(s).every((c) => c === 'bg-win' || (inWin.has(c) && !inScene.has(c))));
/** Is it the rule for the win as a whole? (It's written out below instead.) */
const forWinItself = (rule) => rule.selectors.length === 1 && rule.selectors[0] === '.bg-win';
const sceneCss =
  always
    .map((rule) => `.${id} [class*='${id}-']${/> svg/.test(rule.head) ? ' > svg' : ''} {${rule.body}}\n\n`)
    .join('') +
  normal
    .filter((rule) => !onlyForWin(rule))
    .map(ruleText)
    .join('');
const winCss = normal
  .filter((rule) => onlyForWin(rule) && !forWinItself(rule))
  .map(ruleText)
  .join('');

/** Is one of the theme's colours used? */
const usesColour = (name) =>
  new RegExp(`var\\(--${name}\\)`).test(js + sceneCss + winCss) ||
  (/\btint\(/.test(js) && js.includes(`'${name}'`));
const colourLines = Object.keys(VARIABLES)
  .filter(usesColour)
  .map((name) => `  --${name}: ${VARIABLES[name]};`);
// (the rules for less motion, changed like the rest)
const stillRules = reduced.map((rule) => ({
  selectors: rule.selectors.map(changeSelector),
  body: changeCss(rule.body),
}));
const hasBorders = /\bborder(-width)?:/.test(
  sceneCss + winCss + (recipe.css ?? '') + (recipe.extrascss ?? '')
);

// what shows a painted theme's pictures: painted small and shown big, with every dot sharp
const paintedCss = `/* what shows its pictures: they're small, and shown big, with every dot sharp */
${id}-view {
  top: 0;
  opacity: 0; /* (until it's painted) */
  transition: opacity 0.35s ease;
}
${id}-view.${id}-on {
  opacity: 1;
}
${id}-view canvas {
  display: block;
  width: 100%;
  height: 100%;
  image-rendering: pixelated;
}
`;

let css = `${LICENSE}
/* The styles for ${id}.js, which says how to use them. Only transform and
   opacity are animated, which phones can do smoothly. */

/* the box the scene, or one thing from it, comes in */
.${id} {
  position: relative;${colourLines.length ? `\n  /* the theme's colours */\n${colourLines.join('\n')}` : ''}
}
.${id}-scene,
.${id}-cut {
  overflow: hidden; /* (cut off at its edges) */
  container-type: size; /* (cqmin, cqw and cqh below: hundredths of its size) */
}
.${id}-scene {
  background: ${VARIABLES.bg};
}
.${id} > * {
  position: absolute;
}
${painted ? paintedCss : ''}${hasBorders ? `.${id} * {\n  box-sizing: border-box; /* (sizes include the border) */\n}\n` : ''}.${id} svg {
  display: block;
  overflow: visible;
  fill: none;
  stroke: none;
  stroke-width: 1;
  stroke-linecap: round;
  stroke-linejoin: round;
}

${sceneCss}
/* ---------- the win ---------- */
/* its own layer, which fades in and out as a whole over the 4 seconds */
.${id}-win {
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  animation: ${id}-win 4s ease-in-out both;
}
@keyframes ${id}-win {
  0%,
  100% {
    opacity: 0;
  }
  15%,
  75% {
    opacity: 1;
  }
}
${winCss}${recipe.css ? `/* ---------- one thing by itself ---------- */\n${recipe.css}\n\n` : ''}
/* for anyone whose device asks for less motion, it stays still
   (.reduce-motion on <html> does the same: Lettersphere's own switch) */
@media (prefers-reduced-motion: reduce) {
  .${id} * {
    animation: none !important;
  }
${stillRules.map((rule) => `  ${rule.selectors.join(',\n  ')} {${rule.body}}`).join('\n')}
}
.reduce-motion .${id} * {
  animation: none !important;
}
${stillRules.map((rule) => `${rule.selectors.map((s) => `.reduce-motion ${s}`).join(',\n')} {${rule.body}}`).join('\n')}
`;
if (recipe.extrascss)
  css += `
/* ---------- extras: things that aren't in the scene (see the end of ${id}.js) ---------- */
${recipe.extrascss}
`;
if (!/\bcq/.test(js + sceneCss + winCss)) css = css.replace(/\n  container-type: size;[^\n]*/, '');
if (painted)
  css = css
    .replace(/\n\.[\w-]+ svg \{[^}]*\}\n/, '\n')
    .replace(/\/\* -+ the win -+ \*\/[\s\S]*?@keyframes [\w-]+ \{[\s\S]*?\n\}\n/, '')
    .replace(/\/\* for anyone whose device asks for less motion[\s\S]*$/, '')
    .replace(
      'Only transform and\n   opacity are animated, which phones can do smoothly.',
      'What moves is drawn on\n   small canvases by the script.'
    );
css = edited(css, 'css');

// ---------------- what may need a hand ----------------

const SIGNS = {
  'asks for the window or the page': /window\.|document\.(?!createElement|querySelector)/,
  'still asks for the window’s size': /\bview\(\)/,
  'reads colours off the page': /getComputedStyle/,
};
js.split('\n').forEach((line, i) => {
  // a line of the finished script: does it name one of the game's files, or show one of these signs?
  if (i > 30 && /\bjs\/|css\//.test(line))
    notes.push(`names a file of the game's: ${line.trim().slice(0, 110)}`);
  if (/matchMedia|^\/\//.test(line)) return;
  for (const [what, sign] of Object.entries(SIGNS))
    if (sign.test(line)) notes.push(`${what}: ${line.trim().slice(0, 110)}`);
});
{
  // (a name that the theme's code and the player of its pictures both have: the file wouldn't start at all)
  const seen = new Set();
  for (const [, name] of js.matchAll(/^(?:export )?(?:const|let|class|(?:async )?function\*?) (\w+)/gm)) {
    if (seen.has(name)) notes.push(`"${name}" is there twice: give one of them another name`);
    seen.add(name);
  }
}
{
  // (a gradient that the win's pieces are painted with and don't bring: the scene has to have it)
  const code = winner ? change(winner.body) : '';
  const brought = new Set([...code.matchAll(/(?:id="|(?:lin|rad)\(\s*')([\w-]+)/g)].map((m) => m[1]));
  const asked = new Set(
    [...code.matchAll(/url\(#([\w-]+)/g)].map((m) => m[1]).filter((name) => !brought.has(name))
  );
  if (asked.size) notes.push(`the win is painted with the scene's ${[...asked].join(', ')}`);
}

// ---------------- write them ----------------

const rules = JSON.parse(read('.prettierrc.json'));
const files = { js, css };
for (const kind of ['js', 'css'])
  try {
    // (twice: now and then Prettier changes its mind about a line it has just broken)
    for (let i = 0; i < 2; i++)
      files[kind] = await prettier.format(files[kind], { ...rules, parser: kind === 'js' ? 'babel' : 'css' });
  } catch (e) {
    notes.push(`this .${kind} is broken: ${e.message.split('\n')[0]}`);
  }

if (checking) {
  const old = ['js', 'css'].filter((kind) => {
    // (a file that isn't there, or isn't what's made now)
    const file = path.join(THEMES, `${id}.${kind}`);
    return !fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== files[kind];
  });
  console.log(
    old.length ? `✗ ${id}: ${old.map((kind) => `${id}.${kind}`).join(' and ')} would change` : `✓ ${id}`
  );
  process.exit(old.length ? 1 : 0);
}
const folder = toFolder ? path.resolve(toFolder.replace(/^~/, os.homedir())) : THEMES;
fs.mkdirSync(folder, { recursive: true });
for (const kind of ['js', 'css']) fs.writeFileSync(path.join(folder, `${id}.${kind}`), files[kind]);
console.log(`${id}: ${files.js.split('\n').length} lines of js, ${files.css.split('\n').length} of css`);
if (!read('gallery', 'gallery.js').includes(`'${id}'`))
  notes.push(`"${id}" isn't in READY in gallery/gallery.js yet`);
for (const name of ownClasses)
  if (gameName.has(name))
    notes.push(
      `.${name} in @@css is also the new name of the game's .${gameName.get(name)}: call it something else`
    );
for (const note of notes) console.log(`  - ${note}`);
