#!/usr/bin/env node
// The clues that a tap on an empty square gives (js/clues.js), as text: ___ is a word that's left out.
//
//   node tools/claude/clues.mjs teacher paper     the clues to these words
//   node tools/claude/clues.mjs --level 188       to a level's words (--day 12: a Daily Puzzle's)
//   node tools/claude/clues.mjs --weak 1          the ones that say least: this many telling words at most
//   node tools/claude/clues.mjs --all clues.txt   every one, in a file
//
// A misleading one can get better meanings in tools/plain-meanings.txt.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
/** A file of the game's data, read. */
const data = (file) => JSON.parse(fs.readFileSync(path.join(ROOT, 'data', file), 'utf8'));

// The game's own code gets the definitions with fetch(), and expects a page round it: just enough of one.
globalThis.window = globalThis;
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} }; // (nothing is saved)
globalThis.document = { documentElement: { dataset: {} }, addEventListener() {} }; // (an empty page)
globalThis.addEventListener = () => {}; // (a window where nothing happens)
/** Get one of the game's files from the folder instead of the website. */
globalThis.fetch = async (url) => {
  // (its address on the website is its place in the folder)
  const file = path.join(ROOT, url.split('?')[0]);
  // as much of an answer as the game asks for: is it there, and what's in it?
  return { ok: fs.existsSync(file), json: async () => JSON.parse(fs.readFileSync(file, 'utf8')) };
};
const { clueTo, weight } = await import('../../js/clues.js');

/** A clue's line as text, with the ones under it: "[noun] plural of ___ { [noun] A small pet. }". */
const text = ({ pos, parts, below }) =>
  `[${pos}] ${parts.map((part) => part ?? '___').join('')}` +
  (below.length ? ` { ${below.map(text).join(' / ')} }` : '');
/** How many words of a clue's line say something. (What a word's a form of doesn't count: "plural of ___".) */
const says = ({ parts, below }) =>
  below.length ? below.reduce((n, line) => n + says(line), 0) : weight(parts);

const levels = data('levels/index.json').packs.flatMap((pack) => data(`levels/${pack.file}`).levels);
const days = data('daily/daily.json').puzzles;
/** The answers of these puzzles, each once. */
const answers = (puzzles) => [...new Set(puzzles.flatMap((puzzle) => puzzle.words.map((w) => w.word)))];

const [what, value] = process.argv.slice(2);
if (!what) throw new Error('Which words? See the top of this file.');
let words = process.argv.slice(2);
if (what === '--level') words = answers(levels.filter((level) => level.level === +value));
if (what === '--day') words = answers(days.filter((day) => day.day === +value));
if (what === '--weak' || what === '--all') words = answers([...levels, ...days]).sort();

const lines = [];
for (const word of words) {
  const clue = await clueTo(word);
  if (what === '--weak' && clue && clue.reduce((n, line) => n + says(line), 0) > +value) continue;
  lines.push(`${word}: ${clue ? clue.map(text).join(' / ') : 'no definition'}`);
}
if (what === '--all') fs.writeFileSync(value, lines.join('\n') + '\n');
else console.log(lines.join('\n'));
if (what.startsWith('--')) console.log(`${lines.length} clues`);
