#!/usr/bin/env node
/*
 * Lettersphere level generator.
 *
 * Builds crossword puzzles from the word lists and writes a level pack.
 *
 *   cd tools && npm install
 *   node generate-levels.mjs --from 1 --to 50 --pack pack-001.json
 *   node generate-levels.mjs --from 51 --to 100 --pack pack-002.json
 *   node generate-levels.mjs --remix          (after changing LETTER_SCHEDULE or CHALLENGE:
 *                                              rebuild only the levels whose letter count is now wrong)
 *   node generate-levels.mjs --challenges     (the same; its older name)
 *
 * Challenge levels (1-2 letters more than their tier) are picked by
 * challengeBump() in js/config.js and built automatically in every pack.
 *
 * Crossword answers come from a "common words" list (SCOWL sizes 10-35 via the
 * wordlist-english package) so puzzles use familiar words. Any other word in
 * data/words/ still counts in game as a bonus word.
 *
 * Letter counts per level come from js/config.js (LETTER_SCHEDULE), so the
 * generator and the game always agree.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { CONFIG, letterCountForLevel, challengeBump, tierForLevel } from '../js/config.js';

const require = createRequire(import.meta.url);
const wordlist = require('wordlist-english');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const LEVEL_DIR = path.join(ROOT, 'data', 'levels');

// ---------- args ----------
const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, arr) => {
    if (a.startsWith('--'))
      acc.push([a.slice(2), arr[i + 1]?.startsWith('--') ? true : (arr[i + 1] ?? true)]);
    return acc;
  }, [])
);
const FROM = parseInt(args.from ?? '1', 10);
const TO = parseInt(args.to ?? '50', 10);
const PACK = args.pack ?? `pack-${String(Math.ceil(FROM / 50)).padStart(3, '0')}.json`;
const SEED = parseInt(args.seed ?? '20261212', 10);
const DAILY_LETTERS = 10; // letters in each Puzzle of the Day

// ---------- rng ----------
function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
let rand = mulberry32(SEED + FROM);
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------- words ----------
const dict = new Set();
for (const f of fs.readdirSync(path.join(ROOT, 'data', 'words'))) {
  if (!f.endsWith('.txt')) continue;
  for (const w of fs.readFileSync(path.join(ROOT, 'data', 'words', f), 'utf8').split('\n'))
    if (w) dict.add(w);
}

// Words kept out of crossword answers (still allowed as bonus words if in the dictionary).
const BLOCK = new Set(
  fs
    .readFileSync(path.join(__dirname, 'answer-blocklist.txt'), 'utf8')
    .split('\n')
    .map((s) => s.trim())
    .filter((s) => s && !s.startsWith('#'))
);

// Slang/jargon words count as bonus words but are never crossword answers.
const BONUS_ONLY = new Set(
  fs
    .readFileSync(path.join(__dirname, 'bonus-only.txt'), 'utf8')
    .split('\n')
    .map((s) => s.trim())
    .filter((s) => s && !s.startsWith('#'))
);
for (const w of BONUS_ONLY) BLOCK.add(w);
// Proper nouns and adjectives (countries, peoples) are bonus words only, too.
for (const w of fs.readFileSync(path.join(__dirname, 'proper-words.txt'), 'utf8').split('\n'))
  if (w.trim() && !w.startsWith('#')) BLOCK.add(w.trim());
const clean = (list) => list.filter((w) => /^[a-z]+$/.test(w) && dict.has(w) && !BLOCK.has(w));
const tierEasy = new Set(clean([...wordlist['english/10'], ...wordlist['english/20']]));
const tierAll = new Set([...tierEasy, ...clean(wordlist['english/35'])]);

const counts = (w) => {
  const c = {};
  for (const ch of w) c[ch] = (c[ch] || 0) + 1;
  return c;
};
function canMake(word, pool) {
  const c = { ...pool };
  for (const ch of word) {
    if (!c[ch]) return false;
    c[ch]--;
  }
  return true;
}
const sortKey = (w) => [...w].sort().join('');

// ---------- difficulty ----------
// How many words each level's crossword should hold.
function targetWords(level, n) {
  if (n === 4) return [3, 4];
  if (n === 5) return level < 10 ? [4, 5] : [5, 6];
  if (n === 6) return level < 30 ? [5, 7] : [6, 8];
  if (n === 7) return [7, 9];
  if (n === 8) return [8, 10];
  if (n === 9) return [9, 11];
  if (n === 10) return [10, 12];
  if (n === 11) return [10, 13];
  return [11, 14];
}
// Largest grid side, so big levels still fit a phone screen.
const maxDim = (n) => (n <= 6 ? 8 : n <= 8 ? n + 2 : Math.max(n, 11));

// ---------- crossword layout ----------
function tryLayout(words, want, limit) {
  // grid: Map "r,c" -> { ch, a: bool (across word here), d: bool }
  const grid = new Map();
  const placed = [];
  const key = (r, c) => r + ',' + c;
  const get = (r, c) => grid.get(key(r, c));

  function place(word, r, c, dir) {
    const dr = dir === 'down' ? 1 : 0,
      dc = dir === 'across' ? 1 : 0;
    for (let i = 0; i < word.length; i++) {
      const k = key(r + dr * i, c + dc * i);
      const cell = grid.get(k) || { ch: word[i], a: false, d: false };
      if (dir === 'across') cell.a = true;
      else cell.d = true;
      grid.set(k, cell);
    }
    placed.push({ word, row: r, col: c, dir });
  }

  function valid(word, r, c, dir) {
    const dr = dir === 'down' ? 1 : 0,
      dc = dir === 'across' ? 1 : 0;
    // ends must be free
    if (get(r - dr, c - dc) || get(r + dr * word.length, c + dc * word.length)) return false;
    let crossings = 0;
    for (let i = 0; i < word.length; i++) {
      const rr = r + dr * i,
        cc = c + dc * i;
      const cell = get(rr, cc);
      if (cell) {
        if (cell.ch !== word[i]) return false;
        if (dir === 'across' ? cell.a : cell.d) return false;
        crossings++;
      } else {
        // perpendicular neighbours of a new cell must be empty
        if (dir === 'across' && (get(rr - 1, cc) || get(rr + 1, cc))) return false;
        if (dir === 'down' && (get(rr, cc - 1) || get(rr, cc + 1))) return false;
      }
    }
    return crossings > 0 && crossings < word.length;
  }

  function bounds(extra) {
    let r0 = Infinity,
      r1 = -Infinity,
      c0 = Infinity,
      c1 = -Infinity;
    const add = (r, c) => {
      r0 = Math.min(r0, r);
      r1 = Math.max(r1, r);
      c0 = Math.min(c0, c);
      c1 = Math.max(c1, c);
    };
    for (const k of grid.keys()) {
      const [r, c] = k.split(',').map(Number);
      add(r, c);
    }
    if (extra) {
      const { word, r, c, dir } = extra;
      add(r, c);
      add(r + (dir === 'down' ? word.length - 1 : 0), c + (dir === 'across' ? word.length - 1 : 0));
    }
    return { r0, r1, c0, c1, rows: r1 - r0 + 1, cols: c1 - c0 + 1 };
  }

  const [first, ...rest] = words;
  place(first, 0, 0, rand() < 0.75 ? 'across' : 'down');

  let pending = rest.slice();
  let progress = true;
  while (placed.length < want && pending.length && progress) {
    progress = false;
    for (const word of pending.slice()) {
      if (placed.length >= want) break;
      const options = [];
      for (const [k, cell] of grid) {
        const [r, c] = k.split(',').map(Number);
        for (let i = 0; i < word.length; i++) {
          if (word[i] !== cell.ch) continue;
          for (const dir of ['across', 'down']) {
            const sr = dir === 'down' ? r - i : r,
              sc = dir === 'across' ? c - i : c;
            if (!valid(word, sr, sc, dir)) continue;
            const b = bounds({ word, r: sr, c: sc, dir });
            if (b.rows > limit || b.cols > limit) continue;
            const area = b.rows * b.cols;
            const squareness = Math.abs(b.rows - b.cols * 0.9);
            options.push({ r: sr, c: sc, dir, score: area + squareness * 2 + rand() * 6 });
          }
        }
      }
      if (options.length) {
        options.sort((a, b) => a.score - b.score);
        const o = options[0];
        place(word, o.r, o.c, o.dir);
        pending = pending.filter((w) => w !== word);
        progress = true;
      }
    }
  }

  const b = bounds();
  return {
    rows: b.rows,
    cols: b.cols,
    words: placed.map((p) => ({ word: p.word, row: p.row - b.r0, col: p.col - b.c0, dir: p.dir })),
  };
}

/**
 * Build one crossword with n letters.
 * opts (daily puzzles): { bases: [...], minLen, words: [min, max], dim }
 */
function buildLevel(level, n, usedKeys, opts = {}) {
  const [minW, maxW] = opts.words || targetWords(level, n);
  const minLen = opts.minLen || CONFIG.MIN_WORD_LENGTH;
  const tier = n <= 9 ? tierEasy : tierAll;
  const bases = (opts.bases || shuffle([...tier].filter((w) => w.length === n))).filter(
    (w) => !usedKeys.has(sortKey(w))
  );

  for (const base of bases) {
    const pool = counts(base);
    const subs = [...tierEasy].filter((w) => w.length >= minLen && w.length <= n && canMake(w, pool));
    if (!subs.includes(base)) subs.push(base);
    if (subs.length < minW) continue;
    // Too many easy-looking answers left out of the grid feels unfair; keep base words with a healthy mix.
    const fullLength = subs.filter((w) => w.length === n);

    let best = null;
    for (let attempt = 0; attempt < (n <= 8 ? 250 : 120); attempt++) {
      const first = pick(fullLength);
      // longer words first, with some randomness
      const others = shuffle(subs.filter((w) => w !== first)).sort(
        (a, b) => b.length - a.length + (rand() - 0.5) * 2.2
      );
      const want = minW + Math.floor(rand() * (maxW - minW + 1));
      const lay = tryLayout([first, ...others], want, opts.dim || maxDim(n));
      if (lay.words.length < minW) continue;
      const score = lay.words.length * 100 - lay.rows * lay.cols - Math.abs(lay.rows - lay.cols) * 3;
      if (!best || score > best.score) best = { ...lay, score };
    }
    if (!best) continue;

    usedKeys.add(sortKey(base));
    let letters = shuffle([...base]).join('');
    for (let i = 0; i < 10 && letters === base; i++) letters = shuffle([...base]).join('');
    const words = best.words.sort((a, b) => a.word.length - b.word.length || a.word.localeCompare(b.word));
    return {
      level,
      letters: letters.toUpperCase(),
      rows: best.rows,
      cols: best.cols,
      words,
    };
  }
  throw new Error(`Could not build level ${level} with ${n} letters`);
}

// ---------- main ----------
const indexPath = path.join(LEVEL_DIR, 'index.json');
const index = fs.existsSync(indexPath)
  ? JSON.parse(fs.readFileSync(indexPath, 'utf8'))
  : { version: 1, packs: [] };

const readPack = (file) => JSON.parse(fs.readFileSync(path.join(LEVEL_DIR, file), 'utf8'));

// One level per line keeps the pack readable and easy to hand-edit.
function writePack(file, first, last, levels) {
  fs.writeFileSync(
    path.join(LEVEL_DIR, file),
    `{"first": ${first}, "last": ${last}, "levels": [\n` +
      levels.map((l) => '  ' + JSON.stringify(l)).join(',\n') +
      '\n]}\n'
  );
}

function logLevel(lvl) {
  const tag = lvl.challenge ? ` (challenge +${lvl.letters.length - letterCountForLevel(lvl.level)})` : '';
  console.log(
    `L${String(lvl.level).padStart(3)}  ${lvl.letters.padEnd(12)} ${lvl.rows}x${lvl.cols}  ` +
      lvl.words.map((w) => w.word).join(', ') +
      tag
  );
}

// Base words by how common they are (SCOWL size 10 = most common).
const byTier = (t) => clean(wordlist['english/' + t]);
const COMMON_TIERS = [byTier('10'), byTier('20'), byTier('35')];

/** Build one level number, with the same random seed every run. */
function makeLevel(level, usedKeys) {
  rand = mulberry32(SEED * 31 + level);
  const bump = challengeBump(level);
  const n = letterCountForLevel(level) + bump;
  // In the mixed tier (401+), take the most common base words first: every
  // size-10 word, then size 20, then size 35 (shuffled within each group).
  const opts = tierForLevel(level).mix
    ? { bases: COMMON_TIERS.flatMap((tier) => shuffle(tier.filter((w) => w.length === n))) }
    : {};
  const lvl = buildLevel(level, n, usedKeys, opts);
  if (bump) lvl.challenge = true;
  return lvl;
}

if (args['daily-fix']) {
  // Rebuild only the daily puzzles that use a blocked or removed word, keeping
  // every other day exactly as it is.
  const file = path.join(ROOT, 'data', 'daily', 'daily.json');
  const daily = JSON.parse(fs.readFileSync(file, 'utf8'));
  const usedKeys = new Set();
  for (const p of index.packs)
    for (const l of readPack(p.file).levels) usedKeys.add(sortKey(l.letters.toLowerCase()));
  for (const p of daily.puzzles) usedKeys.add(sortKey(p.letters.toLowerCase()));
  const familiar = [];
  for (const t of ['10', '20', '35', '40', '50', '55']) {
    for (const w of clean(wordlist['english/' + t]))
      if (w.length === 15 && !familiar.includes(w)) familiar.push(w);
  }
  let fixed = 0;
  daily.puzzles = daily.puzzles.map((p) => {
    if (!p.words.some((w) => BLOCK.has(w.word) || !dict.has(w.word))) return p;
    rand = mulberry32(SEED * 7 + p.day * 101 + 9);
    const lvl = buildLevel(p.day, DAILY_LETTERS, usedKeys, {
      bases: familiar,
      minLen: 5,
      words: [8, 11],
      dim: DAILY_LETTERS + 1,
    });
    delete lvl.level;
    fixed++;
    console.log(`D${p.day}  ${lvl.letters}  ${lvl.words.map((w) => w.word).join(', ')}`);
    return { day: p.day, ...lvl };
  });
  fs.writeFileSync(
    file,
    `{"days": ${daily.days}, "letters": ${daily.letters}, "minWordLength": ${daily.minWordLength}, "puzzles": [\n` +
      daily.puzzles.map((p) => '  ' + JSON.stringify(p)).join(',\n') +
      '\n]}\n'
  );
  console.log(`Rebuilt ${fixed} daily puzzle(s).`);
} else if (args.daily) {
  // ---------------- Puzzle of the Day: 366 puzzles, 10 letters, words of 5+ letters ----------------
  // Day N of the year plays puzzle N (366 = 31 December in a leap year). The
  // 10-letter word is from the familiar SCOWL tiers (most familiar first);
  // every other answer is a common word, so they're hard but fair.
  const DAYS = 366;
  const N = DAILY_LETTERS;
  const usedKeys = new Set();
  for (const p of index.packs) {
    for (const l of readPack(p.file).levels) usedKeys.add(sortKey(l.letters.toLowerCase()));
  }
  const familiar = [];
  for (const t of ['10', '20', '35', '40', '50', '55']) {
    for (const w of clean(wordlist['english/' + t]))
      if (w.length === N && !familiar.includes(w)) familiar.push(w);
  }
  rand = mulberry32(SEED + 366);
  const bases = familiar.slice(); // most familiar first; fall back to later tiers only if needed
  const puzzles = [];
  for (let day = 1; day <= DAYS; day++) {
    rand = mulberry32(SEED * 7 + day * 101);
    const lvl = buildLevel(day, N, usedKeys, { bases, minLen: 5, words: [8, 11], dim: N + 1 });
    // remove the used base so the next day can't take it
    const used = bases.findIndex((w) => sortKey(w) === sortKey(lvl.letters.toLowerCase()));
    if (used >= 0) bases.splice(used, 1);
    delete lvl.level;
    puzzles.push({ day, ...lvl });
    console.log(
      `D${String(day).padStart(3)}  ${lvl.letters}  ${lvl.rows}x${lvl.cols}  ${lvl.words.map((w) => w.word).join(', ')}`
    );
  }
  // Mix easier and harder words through the year (same order every run).
  rand = mulberry32(SEED + 1);
  const order = shuffle(puzzles.map((p) => ({ ...p })));
  order.forEach((p, i) => (p.day = i + 1));
  const out = path.join(ROOT, 'data', 'daily', 'daily.json');
  fs.writeFileSync(
    out,
    `{"days": ${DAYS}, "letters": ${N}, "minWordLength": 5, "puzzles": [\n` +
      order.map((p) => '  ' + JSON.stringify(p)).join(',\n') +
      '\n]}\n'
  );
  console.log(`Wrote data/daily/daily.json (${order.length} puzzles)`);
} else if (args.challenges || args.remix) {
  // Rebuild just the levels that no longer match js/config.js (their letter
  // count, with any challenge letters), and any level whose answers hit the
  // blocklist, inside the packs that already exist. A level whose letter
  // count is still right is kept as it is (only its challenge flag is
  // updated), so players' puzzles change as little as possible.
  const packs = index.packs.map((p) => ({ ...p, data: readPack(p.file) }));
  const all = packs.flatMap((p) => p.data.levels);
  // daily puzzles' letter sets are off-limits too
  const dailyFile = path.join(ROOT, 'data', 'daily', 'daily.json');
  const dailyKeys = new Set(
    fs.existsSync(dailyFile)
      ? JSON.parse(fs.readFileSync(dailyFile, 'utf8')).puzzles.map((p) => sortKey(p.letters.toLowerCase()))
      : []
  );
  let changed = 0;
  let flagged = 0;
  for (const p of packs) {
    p.data.levels = p.data.levels.map((old) => {
      const wantBump = challengeBump(old.level);
      const isRight =
        old.letters.length === letterCountForLevel(old.level) + wantBump &&
        // also replace levels with a blocklisted answer or one no longer in the dictionary
        !old.words.some((w) => BLOCK.has(w.word) || !dict.has(w.word)) &&
        !dailyKeys.has(sortKey(old.letters.toLowerCase()));
      if (isRight) {
        if (!!old.challenge === wantBump > 0) return old;
        // the right size already: only whether it counts as a challenge changed
        flagged++;
        const { challenge, ...rest } = old;
        return wantBump ? { ...rest, challenge: true } : rest;
      }
      // every other level's letters stay off-limits
      const usedKeys = new Set(
        all.filter((l) => l.level !== old.level).map((l) => sortKey(l.letters.toLowerCase()))
      );
      for (const k of dailyKeys) usedKeys.add(k);
      const lvl = makeLevel(old.level, usedKeys);
      all[all.indexOf(old)] = lvl;
      logLevel(lvl);
      changed++;
      return lvl;
    });
    writePack(p.file, p.first, p.last, p.data.levels);
  }
  console.log(`Rebuilt ${changed} level(s); ${flagged} kept with their challenge flag changed.`);
} else {
  // Avoid repeating a letter set that another pack (or a daily puzzle) already uses.
  const usedKeys = new Set();
  for (const p of index.packs) {
    if (p.file === PACK) continue;
    for (const l of readPack(p.file).levels) usedKeys.add(sortKey(l.letters.toLowerCase()));
  }
  const dailyFile = path.join(ROOT, 'data', 'daily', 'daily.json');
  if (fs.existsSync(dailyFile)) {
    for (const p of JSON.parse(fs.readFileSync(dailyFile, 'utf8')).puzzles)
      usedKeys.add(sortKey(p.letters.toLowerCase()));
  }

  const levels = [];
  for (let level = FROM; level <= TO; level++) {
    const lvl = makeLevel(level, usedKeys);
    levels.push(lvl);
    logLevel(lvl);
  }

  fs.mkdirSync(LEVEL_DIR, { recursive: true });
  writePack(PACK, FROM, TO, levels);
  index.packs = index.packs.filter((p) => p.file !== PACK);
  index.packs.push({ file: PACK, first: FROM, last: TO });
  index.packs.sort((a, b) => a.first - b.first);
  fs.writeFileSync(indexPath, JSON.stringify(index, null, 2) + '\n');
  console.log(`Wrote ${PACK} (${levels.length} levels) and updated index.json`);
}
