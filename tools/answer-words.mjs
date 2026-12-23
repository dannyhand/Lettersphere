#!/usr/bin/env node
// Which words are answers in the most puzzles: the same ranking as the
// solutions page's Answer words page (solutions/words.html), in the terminal.
// For finding overused words to swap out of the puzzles.
//
//   node tools/answer-words.mjs                       top 30 over all levels
//   node tools/answer-words.mjs --top 100             more (or --top 0 for every word)
//   node tools/answer-words.mjs --ranges 15-50,401-2000
//   node tools/answer-words.mjs --scope daily         Daily Puzzles (or "all" for both)
//   node tools/answer-words.mjs --length 5            one word length
//   node tools/answer-words.mjs --where gin           the puzzles one word is in
//   node tools/answer-words.mjs --csv > words.csv     every word, for a spreadsheet
//
// --ranges takes level ranges like the page's checkboxes ("401-" runs to the
// last level); percentages are of the puzzles counted.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
/** Read a JSON file of the repo: read('data', 'daily', 'daily.json'). */
const read = (...p) => JSON.parse(fs.readFileSync(path.join(ROOT, ...p), 'utf8'));

// ---- options ----
const args = process.argv.slice(2);
/**
 * The value typed after --name on the command line, or `fallback` when the
 * option wasn't given.
 */
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i < 0 ? fallback : args[i + 1];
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
const scope = opt('scope', 'levels');
if (!['levels', 'daily', 'all'].includes(scope)) {
  console.error('--scope is levels, daily or all');
  process.exit(1);
}
const top = Number(opt('top', 30));
const length = Number(opt('length', 0));
const only = opt('where', null)?.toLowerCase();
const csv = args.includes('--csv');
const ranges = opt('ranges', '')
  .split(',')
  .filter(Boolean)
  .map((r) => {
    const m = r.trim().match(/^(\d+)-(\d*)$/);
    if (!m) {
      console.error(`Bad range "${r}": use 15-50, or 401- for "401 to the end"`);
      process.exit(1);
    }
    return [Number(m[1]), m[2] ? Number(m[2]) : Infinity];
  });
/**
 * Is level n in one of the --ranges? (every level is, when no ranges were
 * given)
 */
const inRanges = (n) => !ranges.length || ranges.some(([a, b]) => n >= a && n <= b);

// ---- count ----
const uses = new Map(); // word -> { levels: [n], daily: [day] }
/**
 * Note each answer of one puzzle in `uses`: `kind` is 'levels' or 'daily', `n`
 * the level's number or the day.
 */
const note = (puzzle, kind, n) => {
  for (const { word } of puzzle.words) {
    if (!uses.has(word)) uses.set(word, { levels: [], daily: [] });
    uses.get(word)[kind].push(n);
  }
};
let puzzles = 0;
if (scope !== 'daily') {
  for (const pack of read('data', 'levels', 'index.json').packs) {
    for (const l of read('data', 'levels', pack.file).levels) {
      if (!inRanges(l.level)) continue;
      note(l, 'levels', l.level);
      puzzles++;
    }
  }
}
if (scope !== 'levels') {
  for (const p of read('data', 'daily', 'daily.json').puzzles) {
    note(p, 'daily', p.day);
    puzzles++;
  }
}
const list = [...uses]
  .map(([word, u]) => ({ word, u, n: u.levels.length + u.daily.length }))
  .filter((r) => !length || r.word.length === length)
  // most used first; ties A–Z (the same order as the page)
  .sort((a, b) => b.n - a.n || a.word.localeCompare(b.word));
list.forEach((r, i) => (r.rank = i + 1));
/** n as a share of the puzzles counted: "12.5%". */
const pct = (n) => (puzzles ? ((n / puzzles) * 100).toFixed(1) : '0.0') + '%';
/** The puzzles a word is in, as names: "12", "340", "daily 7". */
const puzzlesOf = (u) => [...u.levels.map(String), ...u.daily.map((d) => `daily ${d}`)];

// ---- print ----
const what =
  (scope === 'daily' ? 'Daily Puzzles' : scope === 'all' ? 'puzzles' : 'levels') +
  (ranges.length ? ` in ${ranges.map(([a, b]) => (b === Infinity ? `${a}+` : `${a}-${b}`)).join(', ')}` : '');

if (csv) {
  console.log('rank,word,puzzles,percent,where');
  for (const r of list) console.log(`${r.rank},${r.word},${r.n},${pct(r.n)},"${puzzlesOf(r.u).join(' ')}"`);
} else if (only) {
  const r = list.find((x) => x.word === only);
  if (!r) console.log(`"${only}" isn't an answer in these ${what}.`);
  else {
    console.log(`${r.word}: #${r.rank}, in ${r.n} of ${puzzles} ${what} (${pct(r.n)})`);
    console.log(puzzlesOf(r.u).join(', '));
  }
} else {
  console.log(
    `${puzzles} ${what} · ${list.length} different answer words${length ? ` of ${length} letters` : ''}\n`
  );
  const rows = top > 0 ? list.slice(0, top) : list;
  const w = Math.max(4, ...rows.map((r) => r.word.length));
  console.log(`${'#'.padStart(5)}  ${'word'.padEnd(w)}  puzzles      %`);
  for (const r of rows)
    console.log(
      `${String(r.rank).padStart(5)}  ${r.word.padEnd(w)}  ${String(r.n).padStart(7)}  ${pct(r.n).padStart(6)}`
    );
  if (rows.length < list.length)
    console.log(`\n(${list.length - rows.length} more: --top 0 for all, --csv for a spreadsheet)`);
}
