#!/usr/bin/env node
// The numbers of themes, tokens, Swipe Trails looks and pets that README.md, FEATURES.md and a few comments
// give, checked against the game's own code. They're all over the place, and every new theme or pet changes
// them.
//
//   node tools/claude/counts.mjs           what the code says, and each line that says otherwise
//   node tools/claude/counts.mjs --fix     and puts the right numbers in those lines
//
// Run it after adding a theme, a perk or a pet, or taking one away, and after merging someone else's.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const fix = process.argv.includes('--fix');

// The game's files expect a browser: this stands in for one, as far as they ask for it while they load.
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} }; // (nothing is saved)
globalThis.document = { documentElement: { dataset: {}, style: {} }, addEventListener() {} }; // (an empty page)
globalThis.addEventListener = () => {}; // (a window where nothing happens)
/** One of the game's modules. */
const load = (file) => import(pathToFileURL(path.join(ROOT, 'js', file)));

const { THEMES } = await load('themes.js');
const { PERKS } = await load('unlocks.js');
const { CONFIG } = await load('config.js');
const { PETS } = await load('pets.js');
const { TRICKS } = await load('pet-tricks.js');
/** How many themes a group has: all of them, or only the free ones or the ones that cost a token. */
const inGroup = (mode, premium) =>
  THEMES.filter((t) => (!mode || t.mode === mode) && (premium === undefined || t.premium === premium)).length;
const [light, semi, dark, special] = ['light', 'semi', 'dark', 'special'].map((mode) => inGroup(mode));
const themes = THEMES.length;
const paid = inGroup(null, true);
const perks = Object.values(PERKS).reduce((sum, perk) => sum + (perk.cost ?? 0), 0);
const tokens = CONFIG.TOKEN_LEVELS.length;
const spare = tokens - paid - perks;
const pets = Object.keys(PETS).length;
const tricks = Object.values(TRICKS).flat().length; // (the ones they learn)
// (the looks aren't exported: they're the entries of a table in the file)
const trails = fs.readFileSync(path.join(ROOT, 'js/trails.js'), 'utf8');
const table = trails.slice(trails.indexOf('const FAMILIES = {'));
const looks = table.slice(0, table.indexOf('\n};')).match(/^ {2}\w+: \{$/gm).length;
// (the themes with no scene, which have only their cards in the Gallery)
const backgrounds = fs.readFileSync(path.join(ROOT, 'js/backgrounds.js'), 'utf8');
const bare = new Set(
  [...backgrounds.match(/const NONE = new Set\(\[([^\]]*)/)[1].matchAll(/'([\w-]+)'/g)].map((m) => m[1])
);
const plain = THEMES.filter((t) => bare.has(t.id) || t.id === 'color-safe').length;

console.log(
  `${themes} themes: ${light} light, ${semi} semi-dark, ${dark} dark, ${special} special; ${paid} cost a token\n` +
    `${tokens} tokens: ${paid} for the themes and ${perks} for the perks, ${spare} to spare\n${looks} looks of Swipe Trails\n` +
    `${pets} pets, with ${tricks} tricks to learn\n`
);

/** A row of README.md's table of themes. */
const row = (name, mode) => [
  new RegExp(`^\\| ${name} +\\| (\\d+) +\\| (\\d+) +\\| (\\d+) +\\|$`, 'm'),
  inGroup(mode),
  inGroup(mode, false),
  inGroup(mode, true),
];
// Where the numbers are: [file, [a pattern with a group for each number, the numbers it should have], ...]
const PLACES = [
  [
    'README.md',
    [/\*\*(\d+) themes\*\* \(`js\/themes\.js`\)/, themes],
    row('Light', 'light'),
    row('Semi-dark', 'semi'),
    row('Dark', 'dark'),
    row('Special', 'special'),
    [/^\| \*\*All\*\* +\| \*\*(\d+)\*\* \| \*\*(\d+)\*\* \| \*\*(\d+)\*\*/m, themes, themes - paid, paid],
    [
      /(\d+) themes \+ (\d+) for the perks = \*\*(\d+) tokens\*\*, so earning all (\d+) leaves (\d+) spare/,
      paid,
      perks,
      paid + perks,
      tokens,
      spare,
    ],
    [/themes\.js +the (\d+) themes/, themes],
    [/`js\/unlocks\.js`\): \*\*(\d+)\*\* in all/, tokens],
    [/can turn up one of (\d+) animals/, pets],
  ],
  [
    'FEATURES.md',
    [
      /^- (\d+) themes: (\d+) light, (\d+) semi-dark, (\d+) dark and (\d+) special/m,
      themes,
      light,
      semi,
      dark,
      special,
    ],
    [
      /has a scene is there: (\d+) light,\s+(\d+) semi-dark, (\d+) dark and (\d+) special/,
      light,
      semi,
      dark,
      special - plain,
    ],
    [/(\d+) themes cost 1 token each/, paid],
    [/Special tokens: (\d+) earned/, tokens],
    [/(\d+) looks shared by the (\d+) themes/, looks, themes],
    [/\(`js\/pets\.js`\): (\d+) animals found by winning/, pets],
    [/scarves and special items \((\d+) of each/, pets],
    [/The (\d+)\s+tricks \(`js\/pet-tricks\.js`\)/, tricks],
  ],
  [
    'js/config.js',
    [/\((\d+) in all: 3, then every/, tokens],
    [/and perks: (\d+) \+ (\d+) = (\d+) \(Theme/, paid, perks, paid + perks],
    [/earns them all has (\d+) spare/, spare],
  ],
  [
    'js/unlocks.js',
    [/2000: (\d+) in all\)/, tokens],
    [/(\d+) themes \+ (\d+) for the perks = (\d+) tokens/, paid, perks, paid + perks],
  ],
  ['desktop/src-tauri/tauri.conf.json', [/Daily Puzzle, (\d+) themes/, themes]],
];

let wrong = 0;
for (const [file, ...lines] of PLACES) {
  const where = path.join(ROOT, file);
  let text = fs.readFileSync(where, 'utf8');
  for (const [pattern, ...right] of lines) {
    const found = text.match(pattern);
    if (!found) {
      wrong++;
      console.log(
        `✗ ${file}: nothing there looks like ${pattern} any more: look for it by hand, and change the pattern here`
      );
      continue;
    }
    if (right.every((n, i) => Number(found[i + 1]) === n)) continue;
    wrong++;
    let nth = 0;
    const now = found[0].replace(/\d+/g, (n) => {
      // (each number in turn, but not one that isn't in a group: "3, then every")
      if (n !== found[nth + 1]) return n;
      return right[nth++];
    });
    const line = text.slice(0, found.index).split('\n').length;
    console.log(
      `${fix ? 'fixed' : '✗'} ${file}:${line}: ${found[0].replace(/\s+/g, ' ')}\n    ${fix ? 'now' : 'should be'}: ${now.replace(/\s+/g, ' ')}`
    );
    text = text.replace(found[0], () => now);
  }
  if (fix) fs.writeFileSync(where, text);
}
console.log(
  wrong ? `${wrong} ${fix ? 'put right' : 'wrong (--fix puts them right)'}` : 'Every number is right'
);
process.exit(wrong && !fix ? 1 : 0);
