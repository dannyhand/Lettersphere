// Word definitions — structure only.
//
// When CONFIG.FEATURES.definitions is on, definitions are read from
// data/definitions/<first letter>.json, shaped like:
//   { "cat": ["A small domesticated carnivorous mammal."], "cats": ["plural of cat"] }
// One file per letter keeps each download small. The Dictionary page shows the
// first definition under each word automatically.
import { CONFIG } from './config.js';

const files = new Map(); // letter -> Promise<object>

function loadLetter(letter) {
  if (!files.has(letter)) {
    files.set(
      letter,
      fetch(`data/definitions/${letter}.json?v=${CONFIG.VERSION}`)
        .then((r) => (r.ok ? r.json() : {}))
        .catch(() => ({}))
    );
  }
  return files.get(letter);
}

export async function getDefinitions(word) {
  if (!CONFIG.FEATURES.definitions || !word) return null;
  const table = await loadLetter(word[0]);
  return table[word] || null;
}
