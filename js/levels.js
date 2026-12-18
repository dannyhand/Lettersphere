// Level loading. Levels live in data/levels/pack-NNN.json, listed in
// data/levels/index.json. Add more levels by generating a new pack
// (tools/generate-levels.mjs) — the game picks it up from the index.
//
// Level shape:
//   { level, letters: "TEFA", rows, cols, challenge?: true,
//     words: [{ word: "fate", row: 0, col: 1, dir: "across" | "down" }, ...] }
//
// The letters string is stored already scrambled, and the wheel shows it in
// that exact order, so every player sees the same wheel and the same answers.
import { CONFIG } from './config.js';

const packs = new Map(); // file -> Promise<pack>
let index = null;

/** Fetch and parse a JSON file (throws on an HTTP error). */
async function getJSON(url, options) {
  const r = await fetch(url, options);
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  return r.json();
}

export const Levels = {
  base: '', // path prefix to the site root (solutions/ sets '../')

  /** Load the pack list. Throws if it can't be fetched (the caller shows a message). */
  async init() {
    if (!index) {
      // no-cache: always check for new packs, so added levels show up right away
      index = await getJSON(this.base + 'data/levels/index.json', { cache: 'no-cache' });
    }
    return index;
  },

  /** Highest level number that exists (0 before init). */
  total() {
    return index ? Math.max(0, ...index.packs.map((p) => p.last)) : 0;
  },

  /** The index entry ({ file, first, last }) of the pack holding level n, or null. */
  packFor(n) {
    return index?.packs.find((p) => n >= p.first && n <= p.last) || null;
  },

  /** Start downloading the pack that holds level n (makes Next instant). */
  prefetch(n) {
    if (this.packFor(n)) this.get(n).catch(() => {});
  },

  /** The level object for number n, or null if no pack holds it. */
  async get(n) {
    await this.init();
    const pack = this.packFor(n);
    if (!pack) return null;
    if (!packs.has(pack.file)) {
      // ?v= makes browsers fetch the new pack after an update instead of an
      // old cached copy, so every player has the same puzzles.
      const job = getJSON(`${this.base}data/levels/${pack.file}?v=${CONFIG.VERSION}`);
      job.catch(() => packs.delete(pack.file)); // allow a retry after a network error
      packs.set(pack.file, job);
    }
    const data = await packs.get(pack.file);
    return data.levels.find((l) => l.level === n) || null;
  },
};
