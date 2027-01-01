#!/usr/bin/env node
// Checks the Gallery's themes (gallery/themes/). Run:  node tools/check-gallery.mjs [mint coral ...]
//
// Each theme's art must work in anyone's project from its two files alone, and
// be complete for the Gallery page:
//   - its three files are there (<id>.js, <id>.css, and <id>.webp, its picture
//     on the first page), and it's in READY in gallery/gallery.js;
//   - the .js imports nothing and the .css loads nothing;
//   - it has background(), win(), paper and items, and every item has an id of
//     its own and a name in each of the game's languages;
//   - what it draws, at several sizes, has no broken numbers, and asks for no
//     class that its .css doesn't have;
//   - its classes and animations all start with its id, so they can't touch
//     the page they're put in, or another theme's art on the same page;
//   - two drawings on one page don't use the same id="".
//   - its cards (gallery/cards/<id>-cards.js) are there and work by themselves too, unless
//     it's in WITHOUT_CARDS in js/themes.js. (A theme in ONLY_CARDS there has just those and its picture.)
// Exit code 1 if anything is wrong, so the release can run it.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const THEMES = path.join(ROOT, 'gallery', 'themes');
const CARDS = path.join(ROOT, 'gallery', 'cards');
const problems = new Set();
/** Print something that's wrong (once), and remember it. */
function bad(id, msg) {
  const line = `  ✗ ${id}: ${msg}`;
  if (!problems.has(line)) console.log(line);
  problems.add(line);
}

// window sizes to draw whole backgrounds (and things that fill a space) at, and
// sizes for one thing at a time, from a small tile to a big screen
const WINDOWS = [
  [150, 72],
  [256, 560],
  [412, 883],
  [740, 360],
  [1280, 800],
  [3440, 1440],
];
const SIZES = [40, 172, 760];

// the names of the themes' items: one for each language the game is in (js/i18n/es.js -> 'es').
// English and Spanish ones are in the item itself, the others in gallery/names/<language>.js, by
// the English name
const languages = fs
  .readdirSync(path.join(ROOT, 'js', 'i18n'))
  .filter((f) => f.endsWith('.js'))
  .map((f) => f.replace(/\.js$/, '').split('-')[0]);
const NAMES = path.join(ROOT, 'gallery', 'names');
const names = {};
for (const f of fs.readdirSync(NAMES))
  names[f.replace(/\.js$/, '')] = (await import(pathToFileURL(path.join(NAMES, f)).href)).default;
const usedNames = new Set(); // the English names of all items, to find names nothing has any more

/** Check that an item (a thing or a card of a theme's) has a name in every language. */
function checkNames(id, item) {
  usedNames.add(item.name?.en);
  for (const lang of languages)
    if (!item.name?.[lang] && !names[lang]?.[item.name?.en])
      bad(
        id,
        `"${item.id}" (${item.name?.en}) has no name in "${lang}"${names[lang] ? `: add it to gallery/names/${lang}.js` : ''}`
      );
}

/** A file of a theme's, as text, without its comments ('' if it isn't there). */
function source(file) {
  if (!fs.existsSync(path.join(THEMES, file))) return '';
  return fs
    .readFileSync(path.join(THEMES, file), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '');
}

/**
 * Check something drawn at each of these sizes, up to the first that goes wrong.
 * what: its name, for the messages; draw: draws it at one size, as HTML;
 * styled: the classes its .css has; taken: the ids used so far on the page,
 * which its own are added to.
 */
function checkDrawings(id, what, sizes, draw, styled, taken) {
  for (const size of sizes) {
    const before = problems.size;
    checkDrawing(id, `${what} at ${size.join(' x ')}`, draw(...size), styled, taken);
    if (problems.size > before) return;
  }
}

/**
 * Check one drawing (`html`): its numbers, its classes, and its ids. (what, styled, taken: see
 * checkDrawings.)
 */
function checkDrawing(id, what, html, styled, taken) {
  if (typeof html !== 'string' || !html) return bad(id, `${what} drew nothing`);
  const broken = html.match(/.{0,40}(NaN|undefined|Infinity|null|\[object).{0,20}/);
  if (broken) bad(id, `${what} has a broken value: ...${broken[0]}...`);
  for (const [, list] of html.matchAll(/class="([^"]*)"/g))
    for (const name of list.split(/\s+/).filter(Boolean))
      if (!styled.has(name)) bad(id, `${what} uses the class "${name}", which isn't in ${id}.css`);
  const ids = [...html.matchAll(/ id="([^"]*)"/g)].map((m) => m[1]);
  for (const one of ids) {
    if (taken.has(one)) bad(id, `${what} uses the id "${one}" again: two drawings on one page would clash`);
    taken.add(one);
  }
  for (const [, one] of html.matchAll(/url\(#([^)]*)\)/g))
    if (!ids.includes(one)) bad(id, `${what} is painted with "${one}", which isn't in it`);
}

/** Check a theme that has nothing but cards. */
async function checkOnlyCards(id) {
  const before = problems.size;
  if (!known.has(id)) bad(id, "isn't one of the game's themes (js/themes.js)");
  if (ready.includes(id)) bad(id, 'is both in READY and in ONLY_CARDS in gallery/gallery.js');
  if (!fs.existsSync(path.join(THEMES, `${id}.webp`)))
    bad(id, `no gallery/themes/${id}.webp (tools/gallery-previews.py makes it)`);
  const cards = await checkCards(id, new Set(), new Set());
  if (problems.size === before) console.log(`  ✓ ${id}: ${cards} cards`);
}

/** Check a theme's three files. */
async function checkTheme(id) {
  if (onlyCards.includes(id)) return checkOnlyCards(id);
  const before = problems.size;
  for (const type of ['js', 'css', 'webp'])
    if (!fs.existsSync(path.join(THEMES, `${id}.${type}`)))
      bad(
        id,
        `no gallery/themes/${id}.${type}${type === 'webp' ? ' (tools/gallery-previews.py makes it)' : ''}`
      );
  if (!ready.includes(id)) bad(id, "isn't in READY in gallery/gallery.js, so the Gallery doesn't show it");
  if (!known.has(id)) bad(id, "isn't one of the game's themes (js/themes.js)");
  const [js, css] = [source(`${id}.js`), source(`${id}.css`)];
  if (!js || !css) return;

  // the two files stand alone
  if (/^\s*import\b|\bimport\s*\(/m.test(js)) bad(id, `${id}.js imports something`);
  if (/@import|url\(/.test(css)) bad(id, `${id}.css loads something`);
  for (const file of ['js', 'css'])
    if (!/MIT License\. Copyright/.test(fs.readFileSync(path.join(THEMES, `${id}.${file}`), 'utf8')))
      bad(id, `${id}.${file} doesn't start with its license`);

  // its styles keep to themselves
  const styled = new Set([...css.matchAll(/\.([a-zA-Z][\w-]*)/g)].map((m) => m[1]));
  styled.delete('reduce-motion'); // (Lettersphere's own switch, on <html>)
  // (a place that the win only looks for, to put its pieces there, needs no style)
  for (const [, name] of js.matchAll(/'\.([\w-]+)'/g))
    if (name.startsWith(`${id}-`) && name !== `${id}-scene`) styled.add(name);
  /** Is this name the theme's own: its id, or something that starts with it? */
  const own = (name) => name === id || name.startsWith(`${id}-`);
  for (const name of styled) if (!own(name)) bad(id, `the class "${name}" doesn't start with "${id}-"`);
  const moves = [...css.matchAll(/@keyframes\s+([\w-]+)/g)].map((m) => m[1]);
  for (const [i, name] of moves.entries()) {
    if (!own(name)) bad(id, `the animation "${name}" doesn't start with "${id}-"`);
    if (moves.indexOf(name) < i)
      bad(id, `the animation "${name}" is there twice: the second replaces the first`);
  }
  // (the win isn't drawn here, as that takes a browser: its class names are
  // looked for in the code, where the ids of gradients and such look the same)
  const ids = new Set(
    // (the start of one whose end is worked out too: id="dusk-lamp-${n}"; and an
    // element of the theme's own, which is named the same way)
    [
      ...js.matchAll(
        / id="([\w-]+)"| id="([\w-]+?)-?\$\{|#([\w-]+)|\b(?:lin|rad|outOfFocus|customElements\.define)\(\s*'([\w-]+)'/g
      ),
    ].flatMap((m) => m.slice(1))
  );
  for (const [, name] of js.matchAll(new RegExp(`['"\` .](${id}-[a-z-]*[a-z])\\b(?!\\$\\{)`, 'g')))
    if (!styled.has(name) && !ids.has(name))
      bad(id, `${id}.js names the class "${name}", which isn't in ${id}.css`);

  // what it gives, and what that draws
  const art = await import(pathToFileURL(path.join(THEMES, `${id}.js`)).href);
  for (const name of ['background', 'win'])
    if (typeof art[name] !== 'function') return bad(id, `no ${name}()`);
  if (typeof art.paper !== 'string') bad(id, 'no paper (the colours behind its things)');
  if (!Array.isArray(art.items) || !art.items.length) return bad(id, 'no items');
  const taken = new Set();
  // (the win reads where things are from the page, where they're kept as JSON: a function would be lost)
  const asText = JSON.stringify;
  /** The same as ever, but it complains when there's a function in what it's given. */
  JSON.stringify = (value) =>
    asText(value, (key, one) => {
      if (typeof one === 'function')
        bad(id, `the win needs "${key}", which is a function: only numbers and words last in the page`);
      return one;
    });
  checkDrawings(id, 'the background', WINDOWS, art.background, styled, taken);
  JSON.stringify = asText;
  if (!art.background(400, 300).includes(`${id}-scene`))
    bad(id, `the background isn't in a .${id}-scene, which win() looks for`);
  const seen = new Set();
  for (const item of art.items) {
    if (!/^[a-z][a-z0-9-]*$/.test(item.id)) bad(id, `"${item.id}" can't be part of an address`);
    if (seen.has(item.id)) bad(id, `two items are called "${item.id}"`);
    seen.add(item.id);
    checkNames(id, item);
    const sizes = item.fills ? WINDOWS : SIZES.map((size) => [size]);
    checkDrawings(id, `"${item.id}"`, sizes, item.draw, styled, taken);
    if (item.still) checkDrawings(id, `"${item.id}", standing still,`, sizes, item.still, styled, taken);
  }
  const cards = await checkCards(id, seen, taken);
  if (problems.size === before)
    console.log(`  ✓ ${id}: ${art.items.length} things, ${cards} cards, and the whole background`);
}

/**
 * Check a theme's cards, which come from Atmospheric Solitaire. seen: the ids of its things, taken: the ids
 * in its drawings (the cards are on the same page). Gives how many cards there are.
 */
async function checkCards(id, seen, taken) {
  const name = `${id}-cards.js`;
  const file = path.join(CARDS, name);
  if (withoutCards.includes(id)) {
    if (fs.existsSync(file)) bad(id, 'has cards, so it can go from WITHOUT_CARDS in js/themes.js');
    return 0;
  }
  if (!fs.existsSync(file)) {
    bad(
      id,
      `no gallery/cards/${name}: make it (TOOLS.md), or add the theme to WITHOUT_CARDS in js/themes.js`
    );
    return 0;
  }
  const text = fs.readFileSync(file, 'utf8');
  if (/^\s*import\b|\bimport\s*\(/m.test(text.replace(/^\s*\/\/.*$/gm, '')))
    bad(id, `${name} imports something`);
  if (!/MIT License\. Copyright/.test(text)) bad(id, `${name} doesn't start with its license`);
  const { items } = await import(pathToFileURL(file).href);
  for (const item of items) {
    if (seen.has(item.id)) bad(id, `a card and a thing are both called "${item.id}"`);
    checkNames(id, item);
    // (no class is known: a card has no stylesheet)
    for (const suit of item.suit ? ['spades', 'hearts', 'clubs', 'diamonds'] : [undefined])
      checkDrawings(id, `"${item.id}"`, [[172], [760]], (size) => item.draw(size, suit), new Set(), taken);
  }
  return items.length;
}

const page = fs.readFileSync(path.join(ROOT, 'gallery', 'gallery.js'), 'utf8');
const game = fs.readFileSync(path.join(ROOT, 'js', 'themes.js'), 'utf8');
const [ready, withoutCards, onlyCards] = [
  ['READY', page],
  ['WITHOUT_CARDS', game],
  ['ONLY_CARDS', page],
]
  // (one of the lists of ids, from the file that has it)
  .map(([name, code]) =>
    [...code.match(new RegExp(`const ${name} = \\[([^\\]]*)\\]`))[1].matchAll(/'([^']+)'/g)].map((m) => m[1])
  );
const known = new Set([...game.matchAll(/\btheme\(\s*'([^']+)'/g)].map((m) => m[1]));
const inFolder = fs.readdirSync(THEMES).map((f) => f.replace(/\.\w+$/, ''));
const ids =
  process.argv.length > 2 ? process.argv.slice(2) : [...new Set([...ready, ...onlyCards, ...inFolder])];
for (const id of ids) await checkTheme(id);
// names for things that aren't there any more (only when every theme was looked at)
if (process.argv.length <= 2)
  for (const [lang, list] of Object.entries(names)) {
    if (!languages.includes(lang)) bad(`names/${lang}.js`, `the game isn't in "${lang}" (js/i18n/)`);
    for (const name of Object.keys(list))
      if (!usedNames.has(name)) bad(`names/${lang}.js`, `nothing is called "${name}" any more`);
  }
console.log(problems.size ? `${problems.size} problem(s)` : `OK: ${ids.length} theme(s)`);
process.exit(problems.size ? 1 : 0);
