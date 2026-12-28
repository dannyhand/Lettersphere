#!/usr/bin/env node
// Sanity checks for every level pack. Run after generating:  node tools/check-levels.mjs
// Fails (exit 1) on: duplicate letter sets or word lists, answers that can't be
// made from the letters, grid clashes/out-of-bounds, gaps in numbering, missing
// full-length word, challenge flags that don't match js/config.js, or answers
// that aren't in the dictionary, have no definition (there'd be no clue), or are
// on a keep-out list (bonus-only words, proper words, words added by hand,
// tools/answer-blocklist.txt).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CONFIG, letterCountForLevel, challengeBump, tierForLevel } from '../js/config.js';
import { wordList, BONUS_ONLY_LISTS } from './word-lists.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIR = path.join(ROOT, 'data', 'levels');
const index = JSON.parse(fs.readFileSync(path.join(DIR, 'index.json'), 'utf8'));
const dict = new Set();
for (const f of fs.readdirSync(path.join(ROOT, 'data', 'words'))) {
  for (const w of fs.readFileSync(path.join(ROOT, 'data', 'words', f), 'utf8').split('\n'))
    if (w) dict.add(w);
}

const definitions = {}; // "ca" -> data/definitions/ca.json
/** Has this word a definition? It's shown on a tap, and makes the clue (js/clues.js) while the word isn't found. */
const isDefined = (word) => {
  const key = word.slice(0, 2);
  definitions[key] ??= JSON.parse(
    fs.readFileSync(path.join(ROOT, 'data', 'definitions', `${key}.json`), 'utf8')
  );
  return Object.hasOwn(definitions[key], word);
};

// Bonus words that are never answers: slang, jargon, countries and peoples, words added by hand.
const BONUS_ONLY = new Set(BONUS_ONLY_LISTS.flatMap((name) => wordList(name)));
// Words kept out of every crossword by hand.
const BLOCKED = new Set(wordList('answer-blocklist.txt'));
const problems = [];
/** Does a puzzle get its first light bulb? (The rule in js/game.js.) */
const hasBulb = (letters, level) =>
  letters >= CONFIG.BULB_MIN_LETTERS || (letters === 5 && level >= CONFIG.BULB_5_FROM_LEVEL);
/** Note a problem with a level (they're all printed at the end). */
const bad = (lvl, msg) => problems.push(`level ${lvl.level}: ${msg}`);
const levels = index.packs.flatMap((p) => JSON.parse(fs.readFileSync(path.join(DIR, p.file), 'utf8')).levels);
const letterKeys = new Map();
const wordKeys = new Map();

levels.forEach((lvl, i) => {
  // a level: is it in its place, is it like no other, and does it keep the rules for its number? Then
  // each of its words: can it be an answer, can it be spelled, and does it fit in the crossword?
  if (lvl.level !== i + 1) bad(lvl, `expected level number ${i + 1}`);
  const key = [...lvl.letters].sort().join('');
  if (letterKeys.has(key)) bad(lvl, `same letters as level ${letterKeys.get(key)}`);
  letterKeys.set(key, lvl.level);
  const wk = lvl.words
    .map((w) => w.word)
    .sort()
    .join(',');
  if (wordKeys.has(wk)) bad(lvl, `same words as level ${wordKeys.get(wk)}`);
  wordKeys.set(wk, lvl.level);

  const expected = letterCountForLevel(lvl.level) + challengeBump(lvl.level);
  if (lvl.letters.length !== expected) bad(lvl, `has ${lvl.letters.length} letters, expected ${expected}`);
  if (!!lvl.challenge !== challengeBump(lvl.level) > 0) bad(lvl, 'challenge flag mismatch');
  // a challenge level has more letters than any other level in its range (or as many as there can be)
  const most = Math.min(tierForLevel(lvl.level).letters + 1, CONFIG.MAX_LEVEL_LETTERS);
  if (lvl.challenge && lvl.letters.length < most)
    bad(lvl, `a challenge level with only ${lvl.letters.length} letters`);
  if (!lvl.words.some((w) => w.word.length === lvl.letters.length)) bad(lvl, 'no word uses every letter');
  // Help tells players "from level 15, every puzzle has a light bulb" (help.bulbs.1):
  // the letter rule in js/game.js must still work out that way
  if (hasBulb(lvl.letters.length, lvl.level) !== lvl.level >= CONFIG.BULB_5_FROM_LEVEL)
    bad(lvl, `${hasBulb(lvl.letters.length, lvl.level) ? 'has' : 'has no'} light bulb: Help says otherwise`);

  const pool = {};
  for (const c of lvl.letters.toLowerCase()) pool[c] = (pool[c] || 0) + 1;
  const grid = {};
  for (const w of lvl.words) {
    if (!dict.has(w.word)) bad(lvl, `"${w.word}" not in dictionary`);
    else if (!isDefined(w.word)) bad(lvl, `"${w.word}" has no definition, so no clue`);
    if (BONUS_ONLY.has(w.word))
      bad(lvl, `"${w.word}" is bonus-only (slang, jargon, a proper noun or added by hand), not an answer`);
    if (BLOCKED.has(w.word))
      bad(lvl, `"${w.word}" is on tools/answer-blocklist.txt: rebuild with generate-levels.mjs --remix`);
    const left = { ...pool };
    for (const ch of w.word) if (!left[ch]--) bad(lvl, `"${w.word}" can't be made from ${lvl.letters}`);
    for (let k = 0; k < w.word.length; k++) {
      const r = w.row + (w.dir === 'down' ? k : 0);
      const c = w.col + (w.dir === 'across' ? k : 0);
      if (r >= lvl.rows || c >= lvl.cols || r < 0 || c < 0) bad(lvl, `"${w.word}" runs off the grid`);
      const cell = `${r},${c}`;
      if (grid[cell] && grid[cell] !== w.word[k]) bad(lvl, `clash at ${cell}`);
      grid[cell] = w.word[k];
    }
  }
});

// ---- Puzzle of the Day (data/daily/daily.json) ----
const dailyPath = path.join(ROOT, 'data', 'daily', 'daily.json');
let dailyCount = 0;
if (fs.existsSync(dailyPath)) {
  const daily = JSON.parse(fs.readFileSync(dailyPath, 'utf8'));
  // note a problem with a Daily Puzzle
  const bad2 = (p, msg) => problems.push(`daily ${p.day}: ${msg}`);
  // Help: Daily Puzzles have light bulbs too
  if (!hasBulb(daily.letters, 0)) problems.push('daily: no light bulbs, but Help says they have them');
  daily.puzzles.forEach((p, i) => {
    // the same questions for a Daily Puzzle, and are its words long enough?
    dailyCount++;
    if (p.day !== i + 1) bad2(p, `expected day ${i + 1}`);
    if (p.letters.length !== daily.letters) bad2(p, `${p.letters.length} letters, expected ${daily.letters}`);
    const key = [...p.letters].sort().join('');
    if (letterKeys.has(key)) bad2(p, `same letters as level/day ${letterKeys.get(key)}`);
    letterKeys.set(key, `day ${p.day}`);
    const pool = {};
    for (const c of p.letters.toLowerCase()) pool[c] = (pool[c] || 0) + 1;
    const grid = {};
    for (const w of p.words) {
      if (w.word.length < daily.minWordLength) bad2(p, `"${w.word}" is shorter than ${daily.minWordLength}`);
      if (!dict.has(w.word)) bad2(p, `"${w.word}" not in dictionary`);
      else if (!isDefined(w.word)) bad2(p, `"${w.word}" has no definition, so no clue`);
      if (BONUS_ONLY.has(w.word))
        bad2(p, `"${w.word}" is bonus-only (slang, jargon, a proper noun or added by hand), not an answer`);
      if (BLOCKED.has(w.word))
        bad2(p, `"${w.word}" is on tools/answer-blocklist.txt: rebuild with generate-levels.mjs --daily-fix`);
      const left = { ...pool };
      for (const ch of w.word) if (!left[ch]--) bad2(p, `"${w.word}" can't be made from ${p.letters}`);
      for (let k = 0; k < w.word.length; k++) {
        const r = w.row + (w.dir === 'down' ? k : 0);
        const c = w.col + (w.dir === 'across' ? k : 0);
        if (r >= p.rows || c >= p.cols) bad2(p, `"${w.word}" runs off the grid`);
        const cell = `${r},${c}`;
        if (grid[cell] && grid[cell] !== w.word[k]) bad2(p, `clash at ${cell}`);
        grid[cell] = w.word[k];
      }
    }
  });
  if (dailyCount !== daily.days) problems.push(`daily: ${dailyCount} puzzles, expected ${daily.days}`);
}

const challenges = levels.filter((l) => l.challenge).length;
console.log(
  `${levels.length} levels, ${challenges} challenge levels, ${dailyCount} daily puzzles, ${problems.length} problem(s)`
);
problems.forEach((p) => console.log('  ' + p));
process.exit(problems.length ? 1 : 0);
