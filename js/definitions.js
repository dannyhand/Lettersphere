// Word definitions from Wiktionary (CC BY-SA 4.0), built by tools/build-definitions.py.
//
// data/definitions/<first two letters>.json, e.g. ca.json:
//   { "cat": ["noun|A mammal of the family Felidae.", "noun|A carnivorous, …"] }
// Files are fetched only when a word is looked up, then kept in memory.
// Words added on the moderation page aren't in them: the server looks those up
// on Wiktionary and sends their definitions with the word list (js/dictionary.js).
// data/definitions/titles.json lists the words whose Wiktionary page isn't
// the word itself: proper words like "afghanistan" -> "Afghanistan".
import { CONFIG } from './config.js';
import { Dictionary } from './dictionary.js';
import { OfflineDictionary } from './offline-dictionary.js';

const files = new Map(); // "ca" -> Promise<object>

/** One definitions file (e.g. "ca" for words starting "ca"), fetched once; {} if it's missing. */
function fetchShard(key) {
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

/**
 * One definitions file, and `word` from it: the Offline dictionary's saved
 * copy first (works offline), else (not saved, or saved before a release that
 * added the word) the game's own file.
 */
async function lookUp(key, word) {
  const saved = await OfflineDictionary.read(key);
  if (saved?.[word]) return saved[word];
  return (await fetchShard(key))[word];
}

export const Definitions = {
  base: '',

  /** The Wiktionary page for a word: "Afghanistan" for "afghanistan", else the word (or an added word's page). */
  async title(word) {
    const w = word.toLowerCase();
    // (data/definitions/titles.json)
    return (await lookUp('titles', w)) || Dictionary.wiktionaryTitle(w);
  },

  /** [{ pos: 'noun', text: 'A mammal…' }, …] or null if there's none. */
  async get(word) {
    if (!CONFIG.FEATURES.definitions || !word || word.length < 2) return null;
    const w = word.toLowerCase();
    // (a word added on the moderation page isn't in the files: its definition comes from the server)
    const list = (await lookUp(w.slice(0, 2), w)) || Dictionary.addedDefinitions(w);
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
