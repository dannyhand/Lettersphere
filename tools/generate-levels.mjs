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
 * Limiting how many levels share an answer (so words like "gin" don't keep
 * coming back):
 *   --max-uses 30    with any of the above: new or rebuilt levels don't use a
 *                    word that's already an answer in 30 other levels
 *   node generate-levels.mjs --reroll --max-uses 30
 *                    rebuild just enough levels to bring every answer down to
 *                    30 levels, taking the levels where the word comes up most
 *                    closely together first
 *   node generate-levels.mjs --reroll --max-uses 20 --word gin,into
 *                    the same for only those words
 *   node generate-levels.mjs --reroll --levels 22,33 [--word gin]
 *                    rebuild these levels (without those words)
 *   with --reroll:   --from 15 --to 400  only rebuild levels in this range
 *                    --keep-letters      try each level's own letters first
 *                    --dry-run           show what would change, write nothing
 * A rebuilt level keeps its number, letter count and challenge flag, and gets
 * new letters (or, with --keep-letters, its letters in a new order, which
 * makes the game start that level fresh for anyone partway through it).
 * Scores and stars already earned are kept. See tools/answer-words.mjs for
 * which words are used most, and tools/similar-levels.mjs for near-duplicates.
 *
 * Challenge levels (1-2 letters more than the most in their tier, up to 12) are
 * picked by challengeBump() in js/config.js and built automatically in every pack.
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
const MAX_USES = args['max-uses'] === undefined ? Infinity : Number(args['max-uses']);
if (!(MAX_USES >= 1) || (MAX_USES !== Infinity && !Number.isInteger(MAX_USES))) {
  console.error('--max-uses needs a whole number, 1 or more');
  process.exit(1);
}
/**
 * A comma-separated option as a list: "Gin, into" -> ['gin', 'into'] ([] when
 * the option wasn't given).
 */
const listArg = (a) =>
  typeof a === 'string'
    ? a
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean)
    : [];

// ---------- rng ----------
/**
 * A small seeded random generator (mulberry32): a function that returns the
 * next number from 0 up to 1. The same seed always gives the same run of
 * numbers, which is what makes the same level come out every time.
 */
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
/** One item of a list, chosen by the seeded generator. */
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
/**
 * A copy of a list in a random order (Fisher-Yates, with the seeded
 * generator).
 */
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
/**
 * The words of a list that can be crossword answers: plain lower-case letters,
 * in the game's dictionary, and not on a keep-out list (answer-blocklist.txt,
 * bonus-only.txt, proper-words.txt).
 */
const clean = (list) => list.filter((w) => /^[a-z]+$/.test(w) && dict.has(w) && !BLOCK.has(w));
const tierEasy = new Set(clean([...wordlist['english/10'], ...wordlist['english/20']]));
const tierAll = new Set([...tierEasy, ...clean(wordlist['english/35'])]);

/** How many of each letter a word has: "meet" -> { m: 1, e: 2, t: 1 }. */
const counts = (w) => {
  const c = {};
  for (const ch of w) c[ch] = (c[ch] || 0) + 1;
  return c;
};
/**
 * Can `word` be spelled from the letters in `pool` (letter counts, from
 * counts()), using each no more often than it's there?
 */
function canMake(word, pool) {
  const c = { ...pool };
  for (const ch of word) {
    if (!c[ch]) return false;
    c[ch]--;
  }
  return true;
}
/**
 * A word's letters in A-Z order ("meet" -> "eemt"): the same for any two sets
 * of letters that are anagrams of each other, so no two levels get the same
 * wheel.
 */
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
/**
 * Lay words out as a crossword: the first word is put in first, then each of
 * the others wherever it crosses a word already there (in the tightest,
 * squarest place found), until `want` words are in or nothing more fits. No
 * side of the grid may pass `limit` squares. Returns { rows, cols, words: [{
 * word, row, col, dir }] } with the top-left corner at 0, 0; fewer words than
 * wanted if they wouldn't fit.
 */
function tryLayout(words, want, limit) {
  // grid: Map "r,c" -> { ch, a: bool (across word here), d: bool }
  const grid = new Map();
  const placed = [];
  // a square's name in the grid: "row,col"
  const key = (r, c) => r + ',' + c;
  // the square at (r, c), or undefined if it's empty
  const get = (r, c) => grid.get(key(r, c));

  // write a word into the grid from (r, c), across or down, and note it in
  // `placed`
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

  // Can the word go here? Both ends must be free, every square it shares must
  // already hold the same letter (and not belong to another word running the
  // same way), a new square mustn't touch a word alongside, and it must cross
  // at least one word without lying wholly on top of one.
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

  // the grid's extent ({ r0, r1, c0, c1, rows, cols }), as it is or as it
  // would be with one more word (`extra`) placed
  function bounds(extra) {
    let r0 = Infinity,
      r1 = -Infinity,
      c0 = Infinity,
      c1 = -Infinity;
    // stretch the extent to take in the square (r, c)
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
 * opts.first: base words to try before the others (--keep-letters)
 * opts.avoid: a Set of words that mustn't be answers (--max-uses, --word)
 */
function buildLevel(level, n, usedKeys, opts = {}) {
  const [minW, maxW] = opts.words || targetWords(level, n);
  const minLen = opts.minLen || CONFIG.MIN_WORD_LENGTH;
  const tier = n <= 9 ? tierEasy : tierAll;
  const avoid = opts.avoid || new Set();
  const bases = [
    ...(opts.first || []),
    ...(opts.bases || shuffle([...tier].filter((w) => w.length === n))),
  ].filter((w) => !usedKeys.has(sortKey(w)));

  for (const base of bases) {
    const pool = counts(base);
    const subs = [...tierEasy].filter(
      (w) => w.length >= minLen && w.length <= n && canMake(w, pool) && !avoid.has(w)
    );
    if (!subs.includes(base) && !avoid.has(base)) subs.push(base);
    if (subs.length < minW) continue;
    // Too many easy-looking answers left out of the grid feels unfair; keep base words with a healthy mix.
    const fullLength = subs.filter((w) => w.length === n);
    if (!fullLength.length) continue; // every full-length word is one to avoid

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

/** One pack file of levels (data/levels/pack-001.json...), read and parsed. */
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

/**
 * Print one level on a line: its number, letters, size and answers (and, for a
 * challenge level, how many letters it has on top of what the mix would give it).
 */
function logLevel(lvl) {
  const tag = lvl.challenge ? ` (challenge +${lvl.letters.length - letterCountForLevel(lvl.level)})` : '';
  console.log(
    `L${String(lvl.level).padStart(4)}  ${lvl.letters.padEnd(12)} ${lvl.rows}x${lvl.cols}  ` +
      lvl.words.map((w) => w.word).join(', ') +
      tag
  );
}

// Base words by how common they are (SCOWL size 10 = most common).
const byTier = (t) => clean(wordlist['english/' + t]);
const COMMON_TIERS = [byTier('10'), byTier('20'), byTier('35')];

/**
 * Build one level number, with the same random seed every run.
 * extra: { avoid, first } are passed on to buildLevel().
 */
function makeLevel(level, usedKeys, extra = {}) {
  rand = mulberry32(SEED * 31 + level);
  const bump = challengeBump(level);
  const n = letterCountForLevel(level) + bump;
  // In the mixed tier (401+), take the most common base words first: every
  // size-10 word, then size 20, then size 35 (shuffled within each group).
  const opts = tierForLevel(level).mix
    ? { bases: COMMON_TIERS.flatMap((tier) => shuffle(tier.filter((w) => w.length === n))) }
    : {};
  const lvl = buildLevel(level, n, usedKeys, { ...opts, ...extra });
  if (bump) lvl.challenge = true;
  return lvl;
}

// ---------- how many levels use each answer (--max-uses) ----------
const uses = new Map(); // word -> number of levels it's an answer in
/** Add `d` (1 or -1) to the count of levels each of this level's answers is in. */
const countUses = (lvl, d) => {
  for (const { word } of lvl.words) uses.set(word, (uses.get(word) || 0) + d);
};
/** Words a new or rebuilt level mustn't use: they're answers in MAX_USES other levels already. */
function overLimit(old) {
  const out = new Set();
  if (MAX_USES === Infinity) return out;
  for (const [w, n] of uses) {
    const own = old && old.words.some((x) => x.word === w) ? 1 : 0;
    if (n - own >= MAX_USES) out.add(w);
  }
  return out;
}
/**
 * The letters of every Daily Puzzle, as sortKey()s: a level mustn't use the
 * same letters as one of them ([] if there are no Daily Puzzles yet).
 */
const dailyLetterKeys = () => {
  const f = path.join(ROOT, 'data', 'daily', 'daily.json');
  return fs.existsSync(f)
    ? JSON.parse(fs.readFileSync(f, 'utf8')).puzzles.map((p) => sortKey(p.letters.toLowerCase()))
    : [];
};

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
      if (w.length === DAILY_LETTERS && !familiar.includes(w)) familiar.push(w);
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
} else if (args.reroll) {
  // Rebuild chosen levels: the ones named with --levels, or just enough to
  // bring answers used in more than --max-uses levels down to that many.
  const packs = index.packs.map((p) => ({ ...p, data: readPack(p.file) }));
  const byNumber = new Map();
  for (const p of packs) for (const l of p.data.levels) byNumber.set(l.level, l);
  for (const l of byNumber.values()) countUses(l, 1);
  const dailyKeys = new Set(dailyLetterKeys());
  const lo = args.from === undefined ? 1 : FROM;
  const hi = args.to === undefined ? Infinity : TO;
  // is level n between --from and --to? (every level is, without them)
  const inRange = (n) => n >= lo && n <= hi;
  const words = listArg(args.word); // only these words (with --max-uses), or words to leave out (with --levels)
  const named = listArg(args.levels).map(Number);
  if (named.some((n) => !byNumber.has(n))) {
    console.error(`No such level: ${named.filter((n) => !byNumber.has(n)).join(', ')}`);
    process.exit(1);
  }
  if (!named.length && MAX_USES === Infinity) {
    console.error(
      'Say which levels to rebuild: --levels 22,33, or --max-uses N to bring every answer down to N levels.\n' +
        '(To keep a word out of every level, add it to tools/answer-blocklist.txt and run --remix.)'
    );
    process.exit(1);
  }

  const changed = new Set(); // level numbers rebuilt
  const failed = new Set(); // level numbers that couldn't be rebuilt without the words to avoid
  // Build level `old` again without the words to avoid (those over --max-uses,
  // and --word's), and put the new one in its place in `byNumber`. Its letters
  // are always different from before, or at least in a different order. A
  // level that can't be built that way is noted in `failed` and left as it is.
  // `reason` is only for the line printed.
  function rebuild(old, reason) {
    const usedKeys = new Set(dailyKeys);
    for (const l of byNumber.values())
      if (l.level !== old.level) usedKeys.add(sortKey(l.letters.toLowerCase()));
    const avoid = overLimit(old);
    for (const w of words) avoid.add(w);
    const extra = { avoid };
    if (args['keep-letters']) {
      // its own letters first (as a full-length answer, so they're a known word)
      extra.first = old.words.filter((w) => w.word.length === old.letters.length).map((w) => w.word);
    } else usedKeys.add(sortKey(old.letters.toLowerCase())); // new letters
    let lvl;
    try {
      lvl = makeLevel(old.level, usedKeys, extra);
    } catch {
      failed.add(old.level);
      console.log(`L${String(old.level).padStart(4)}  couldn't be rebuilt without ${reason}`);
      return;
    }
    // The same letters in the same order would resume old saved progress, whose
    // word numbers no longer match: always change the order.
    for (let i = 0; i < 50 && lvl.letters === old.letters; i++)
      lvl.letters = shuffle([...lvl.letters]).join('');
    if (lvl.letters === old.letters) {
      failed.add(old.level);
      return;
    }
    countUses(old, -1);
    countUses(lvl, 1);
    byNumber.set(old.level, lvl);
    changed.add(old.level);
    console.log(`L${String(old.level).padStart(4)}  ${old.letters} (${reason}) →`);
    logLevel(lvl);
  }

  if (named.length) {
    for (const n of named) rebuild(byNumber.get(n), words.length ? words.join(', ') : 'asked for');
  } else {
    // Over and over: take the most used answer still over the limit, and
    // rebuild the level where it comes closest to another level with it
    // (a later level on a tie, since fewer players have reached it).
    const stuck = new Set();
    for (;;) {
      const over = [...uses]
        .filter(([w, n]) => n > MAX_USES && !stuck.has(w) && (!words.length || words.includes(w)))
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
      if (!over.length) break;
      const [w] = over[0];
      const all = [...byNumber.values()]
        .filter((l) => l.words.some((x) => x.word === w))
        .map((l) => l.level)
        .sort((a, b) => a - b);
      // how close the i-th level with this word is to the nearest other level
      // with it (in levels)
      const gap = (i) =>
        Math.min(i > 0 ? all[i] - all[i - 1] : Infinity, i < all.length - 1 ? all[i + 1] - all[i] : Infinity);
      const choices = all
        .map((n, i) => ({ n, gap: gap(i) }))
        .filter((c) => inRange(c.n) && !failed.has(c.n))
        .sort((a, b) => a.gap - b.gap || b.n - a.n);
      if (!choices.length) {
        stuck.add(w);
        continue;
      }
      rebuild(byNumber.get(choices[0].n), `${w}: ${uses.get(w)} levels`);
    }
  }

  const still = [...uses].filter(([w, n]) => n > MAX_USES && (!words.length || words.includes(w)));
  console.log(`\n${args['dry-run'] ? 'Would rebuild' : 'Rebuilt'} ${changed.size} level(s).`);
  if (failed.size) console.log(`Couldn't rebuild: ${[...failed].sort((a, b) => a - b).join(', ')}`);
  if (MAX_USES !== Infinity && !named.length)
    console.log(
      still.length
        ? `Still in more than ${MAX_USES} levels (no level left in range to rebuild): ` +
            still.map(([w, n]) => `${w} ${n}`).join(', ')
        : `Every answer${words.length ? ' asked about' : ''} is now in ${MAX_USES} levels or fewer.`
    );
  if (!args['dry-run'] && changed.size) {
    for (const p of packs) {
      if (!p.data.levels.some((l) => changed.has(l.level))) continue;
      writePack(
        p.file,
        p.first,
        p.last,
        p.data.levels.map((l) => byNumber.get(l.level))
      );
    }
    console.log('Now run: node tools/check-levels.mjs');
  }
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
  for (const l of all) countUses(l, 1);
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
      const lvl = makeLevel(old.level, usedKeys, { avoid: overLimit(old) });
      countUses(old, -1);
      countUses(lvl, 1);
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
    for (const l of readPack(p.file).levels) {
      usedKeys.add(sortKey(l.letters.toLowerCase()));
      countUses(l, 1);
    }
  }
  const dailyFile = path.join(ROOT, 'data', 'daily', 'daily.json');
  if (fs.existsSync(dailyFile)) {
    for (const p of JSON.parse(fs.readFileSync(dailyFile, 'utf8')).puzzles)
      usedKeys.add(sortKey(p.letters.toLowerCase()));
  }

  const levels = [];
  for (let level = FROM; level <= TO; level++) {
    const lvl = makeLevel(level, usedKeys, { avoid: overLimit(null) });
    countUses(lvl, 1);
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
