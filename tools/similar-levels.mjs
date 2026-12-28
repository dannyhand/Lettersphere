#!/usr/bin/env node
// Levels that feel like repeats of each other, which check-levels.mjs (exact
// repeats only) doesn't catch:
//
//   1. Most answers shared: two levels sharing at least 60% of the answers of
//      the smaller one (and at least 3 words), e.g. a level whose letters are
//      all inside a bigger level's letters.
//   2. Letters one apart: the same number of letters with just one different
//      (TINE / TONE), within 100 levels of each other, where a player is most
//      likely to notice.
//
//   node tools/similar-levels.mjs
//   node tools/similar-levels.mjs --share 0.8      only pairs sharing 80% or more
//   node tools/similar-levels.mjs --gap 300        letters one apart within 300 levels
//   node tools/similar-levels.mjs --daily          compare Daily Puzzles too
//   node tools/similar-levels.mjs --top 0          every pair (default: 40 of each)
//
// A pair can be rebuilt with:  node tools/generate-levels.mjs --reroll --levels N
// (the later level is usually the better one to change: fewer players have reached it).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
/** Read a JSON file of the repo: read('data', 'daily', 'daily.json'). */
const read = (...p) => JSON.parse(fs.readFileSync(path.join(ROOT, ...p), 'utf8'));

const args = process.argv.slice(2);
/**
 * The number typed after --name on the command line, or `fallback` when the
 * option wasn't given.
 */
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i < 0 ? fallback : Number(args[i + 1]);
};
if (args.includes('--help') || args.includes('-h')) {
  console.log(
    fs
      .readFileSync(fileURLToPath(import.meta.url), 'utf8')
      .split('\nimport')[0]
      .replace(/^#!.*\n/, '')
  );
  process.exit(0);
}
const SHARE = opt('share', 0.6);
const GAP = opt('gap', 100);
const TOP = opt('top', 40);
const MIN_SHARED = 3;
if (!(SHARE > 0 && SHARE <= 1) || !(GAP >= 1) || !(TOP >= 0)) {
  console.error('--share is between 0 and 1 (0.6 = 60%); --gap and --top are whole numbers');
  process.exit(1);
}

// ---- puzzles: { id, label, order (for the gap), letters, words: Set } ----
const puzzles = [];
for (const pack of read('data', 'levels', 'index.json').packs)
  for (const l of read('data', 'levels', pack.file).levels)
    puzzles.push({
      label: String(l.level),
      order: l.level,
      letters: l.letters,
      words: new Set(l.words.map((w) => w.word)),
    });
if (args.includes('--daily'))
  for (const p of read('data', 'daily', 'daily.json').puzzles)
    // Daily Puzzles are played by date, not after the levels: no gap applies
    puzzles.push({
      label: `Daily ${p.day}`,
      order: null,
      letters: p.letters,
      words: new Set(p.words.map((w) => w.word)),
    });

// ---- 1. most answers shared ----
// Count shared answers through an index of word -> puzzles, not every pair.
const byWord = new Map();
puzzles.forEach((p, i) => {
  for (const w of p.words) {
    if (!byWord.has(w)) byWord.set(w, []);
    byWord.get(w).push(i);
  }
});
const shared = new Map(); // "i,j" -> number of answers both have
for (const list of byWord.values())
  for (let a = 0; a < list.length; a++)
    for (let b = a + 1; b < list.length; b++) {
      const k = list[a] + ',' + list[b];
      shared.set(k, (shared.get(k) || 0) + 1);
    }
/**
 * How many levels apart two puzzles are (null if either is a Daily Puzzle,
 * which has no place in the order).
 */
const gapOf = (p, q) => (p.order === null || q.order === null ? null : Math.abs(p.order - q.order));
const sharing = [];
for (const [k, n] of shared) {
  const [p, q] = k.split(',').map((i) => puzzles[i]);
  const share = n / Math.min(p.words.size, q.words.size);
  if (n >= MIN_SHARED && share >= SHARE) sharing.push({ p, q, n, share, gap: gapOf(p, q) });
}
// most shared first, then the closest together
sharing.sort((a, b) => b.share - a.share || b.n - a.n || (a.gap ?? 1e9) - (b.gap ?? 1e9));
const listed = new Set(sharing.map(({ p, q }) => p.label + '|' + q.label));

// ---- 2. letters one apart ----
// Same length, and taking one letter away from each leaves the same letters.
const sorted = (s) => [...s.toLowerCase()].sort().join('');
const minusOne = new Map(); // letters with one taken out -> puzzles
puzzles.forEach((p, i) => {
  const s = sorted(p.letters);
  const seen = new Set();
  for (let j = 0; j < s.length; j++) {
    const key = s.length + ':' + s.slice(0, j) + s.slice(j + 1);
    if (seen.has(key)) continue; // a doubled letter gives the same key twice
    seen.add(key);
    if (!minusOne.has(key)) minusOne.set(key, []);
    minusOne.get(key).push(i);
  }
});
const pairs = new Set();
const apart = [];
for (const list of minusOne.values())
  for (let a = 0; a < list.length; a++)
    for (let b = a + 1; b < list.length; b++) {
      const [p, q] = [puzzles[list[a]], puzzles[list[b]]];
      const k = p.label + '|' + q.label;
      if (pairs.has(k) || listed.has(k) || sorted(p.letters) === sorted(q.letters)) continue;
      pairs.add(k);
      const gap = gapOf(p, q);
      if (gap !== null && gap > GAP) continue;
      const n = [...p.words].filter((w) => q.words.has(w)).length;
      apart.push({ p, q, n, gap });
    }
apart.sort((a, b) => (a.gap ?? 1e9) - (b.gap ?? 1e9) || b.n - a.n);

// ---- print ----
/** A puzzle's name for the report: "Level 12", or "Daily 7" as it is. */
const name = (p) => (p.order === null ? p.label : `Level ${p.label}`);
/** The first --top entries of a list (all of them with --top 0). */
const cut = (list) => (TOP > 0 ? list.slice(0, TOP) : list);
/** The line that says how many entries were left out ("" when none were). */
const more = (list) =>
  TOP > 0 && list.length > TOP ? `  …and ${list.length - TOP} more (--top 0 for all)\n` : '';
// The letters that make the difference between two puzzles' letters, for the report: "I→O" for TINE
// and TONE.
function swap(a, b) {
  const left = [...sorted(b)];
  const onlyA = [];
  for (const ch of sorted(a)) {
    const i = left.indexOf(ch);
    if (i < 0) onlyA.push(ch);
    else left.splice(i, 1);
  }
  return `${onlyA.join('').toUpperCase()}→${left.join('').toUpperCase()}`;
}

console.log(
  `Most answers shared (${Math.round(SHARE * 100)}% or more of the smaller level's): ${sharing.length} pairs\n`
);
for (const { p, q, n, share, gap } of cut(sharing)) {
  const small = Math.min(p.words.size, q.words.size);
  console.log(
    `  ${name(p)} & ${name(q)}: ${n} of ${small} answers shared (${Math.round(share * 100)}%)` +
      `${gap === null ? '' : `, ${gap} levels apart`}\n` +
      `    ${p.letters}: ${[...p.words].join(', ')}\n    ${q.letters}: ${[...q.words].join(', ')}`
  );
}
process.stdout.write(more(sharing));
console.log(`\nLetters one apart (levels within ${GAP} of each other): ${apart.length} pairs\n`);
for (const { p, q, n, gap } of cut(apart))
  console.log(
    `  ${name(p)} & ${name(q)}: ${p.letters} / ${q.letters} (${swap(p.letters, q.letters)})` +
      `${gap === null ? '' : `, ${gap} levels apart`}, ${n} answer${n === 1 ? '' : 's'} shared`
  );
process.stdout.write(more(apart));
