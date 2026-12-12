// Level loading. Levels live in data/levels/pack-NNN.json, listed in
// data/levels/index.json. Add more levels by generating a new pack
// (tools/generate-levels.mjs) — the game picks it up from the index.
//
// Level shape:
//   { level, letters: "TEFA", rows, cols,
//     words: [{ word: "fate", row: 0, col: 1, dir: "across" | "down" }, ...] }
const packs = new Map(); // file -> Promise<pack>
let index = null;

export const Levels = {
  base: '', // path prefix to the site root (solutions/ sets '../')

  async init() {
    if (!index) {
      const r = await fetch(this.base + 'data/levels/index.json', { cache: 'no-cache' });
      index = await r.json();
    }
    return index;
  },

  total() {
    return index ? Math.max(0, ...index.packs.map((p) => p.last)) : 0;
  },

  /** Letter count of a level number from the index (no pack download). */
  packFor(n) { return index?.packs.find((p) => n >= p.first && n <= p.last) || null; },

  /** Start downloading the pack that holds level n (used to make Next instant). */
  prefetch(n) { if (this.packFor(n)) this.get(n); },

  async get(n) {
    await this.init();
    const pack = index.packs.find((p) => n >= p.first && n <= p.last);
    if (!pack) return null;
    if (!packs.has(pack.file)) {
      packs.set(pack.file, fetch(`${this.base}data/levels/${pack.file}`).then((r) => r.json()));
    }
    const data = await packs.get(pack.file);
    return data.levels.find((l) => l.level === n) || null;
  },
};
