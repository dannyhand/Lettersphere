// Word definitions from Wiktionary (CC BY-SA 4.0), built by tools/build-definitions.py.
//
// data/definitions/<first two letters>.json, e.g. ca.json:
//   { "cat": ["noun|A mammal of the family Felidae.", "noun|A carnivorous, …"] }
// Files are fetched only when a word is looked up, then kept in memory.
import { CONFIG } from './config.js';

const files = new Map(); // "ca" -> Promise<object>

/** One definitions file (e.g. "ca" for words starting "ca"), fetched once; {} if it's missing. */
function loadShard(key) {
  if (!files.has(key)) {
    const job = fetch(`${Definitions.base}data/definitions/${key}.json?v=${CONFIG.VERSION}`)
      .then((r) => (r.ok ? r.json() : {}))
      .catch(() => {
        files.delete(key); // offline: try again next time
        return {};
      });
    files.set(key, job);
  }
  return files.get(key);
}

export const Definitions = {
  base: '',

  /** [{ pos: 'noun', text: 'A mammal…' }, …] or null if there's none. */
  async get(word) {
    if (!CONFIG.FEATURES.definitions || !word || word.length < 2) return null;
    const w = word.toLowerCase();
    const table = await loadShard(w.slice(0, 2));
    const list = table[w];
    if (!list?.length) return null;
    return list.map((s) => {
      const bar = s.indexOf('|');
      return { pos: s.slice(0, bar), text: s.slice(bar + 1) };
    });
  },
};

/** Kept for the Dictionary page: just the meaning strings. */
export async function getDefinitions(word) {
  const defs = await Definitions.get(word);
  return defs ? defs.map((d) => `(${d.pos}) ${d.text}`) : null;
}
