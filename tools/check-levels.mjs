#!/usr/bin/env node
// Sanity checks for every level pack. Run after generating:  node tools/check-levels.mjs
// Fails (exit 1) on: duplicate letter sets or word lists, answers that can't be
// made from the letters, grid clashes/out-of-bounds, gaps in numbering, missing
// full-length word, challenge flags that don't match js/config.js, or answers
// that aren't in the dictionary.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { letterCountForLevel, challengeBump } from '../js/config.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIR = path.join(ROOT, 'data', 'levels');
const index = JSON.parse(fs.readFileSync(path.join(DIR, 'index.json'), 'utf8'));
const dict = new Set();
for (const f of fs.readdirSync(path.join(ROOT, 'data', 'words'))) {
  for (const w of fs.readFileSync(path.join(ROOT, 'data', 'words', f), 'utf8').split('\n'))
    if (w) dict.add(w);
}

const problems = [];
const bad = (lvl, msg) => problems.push(`level ${lvl.level}: ${msg}`);
const levels = index.packs.flatMap((p) => JSON.parse(fs.readFileSync(path.join(DIR, p.file), 'utf8')).levels);
const letterKeys = new Map();
const wordKeys = new Map();

levels.forEach((lvl, i) => {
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
  if (!lvl.words.some((w) => w.word.length === lvl.letters.length)) bad(lvl, 'no word uses every letter');

  const pool = {};
  for (const c of lvl.letters.toLowerCase()) pool[c] = (pool[c] || 0) + 1;
  const grid = {};
  for (const w of lvl.words) {
    if (!dict.has(w.word)) bad(lvl, `"${w.word}" not in dictionary`);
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

const challenges = levels.filter((l) => l.challenge).length;
console.log(`${levels.length} levels, ${challenges} challenge levels, ${problems.length} problem(s)`);
problems.forEach((p) => console.log('  ' + p));
process.exit(problems.length ? 1 : 0);
