// The word list: every accepted word, split by length into data/words/words-NN.txt.
// Gameplay only loads the lengths it needs (a 6-letter level loads 3-6 letter words).
// The Dictionary page loads everything on demand.
//
// The moderation page's Words tab can take words out or add new ones; those
// changes come from the server (Leaderboard.wordChanges(), set with
// Dictionary.setChanges) and are kept here for offline play. They're applied
// on top of the downloaded files, which each release replaces. Added words
// come with their definitions (looked up on Wiktionary by the server, as the
// release's data/definitions/ doesn't have them: js/definitions.js asks here).

import { CONFIG } from './config.js';
import { Store } from './storage.js';

const byLength = new Map(); // length -> Promise<string[]> (changes applied)
const raw = new Map(); // length -> string[], as downloaded
const sets = new Map(); // length -> Set<string>
let merged = null;

const WORD = /^[a-z]+$/;
const MEANING = /^[a-z ]{1,20}\|.{1,200}$/; // "noun|A …", as in data/definitions/
/**
 * { remove: Set, add: Set, defs: Map, titles: Map } from a stored or
 * downloaded { remove: [], add: [], defs: { word: ["noun|…"] }, titles: { word: "Norse" } }.
 */
function readChanges(c) {
  // the words of a list that could be real words (a-z, 3 to 12 letters)
  const list = (v) =>
    Array.isArray(v)
      ? v.filter(
          (w) =>
            typeof w === 'string' &&
            WORD.test(w) &&
            w.length >= CONFIG.MIN_WORD_LENGTH &&
            w.length <= CONFIG.MAX_LETTERS
        )
      : [];
  const add = new Set(list(c?.add));
  // an added word's definitions (up to 3 meanings), and the Wiktionary page
  // they're on when it isn't the word itself ("Norse" for "norse")
  const defs = new Map();
  for (const [w, v] of Object.entries(c?.defs && typeof c.defs === 'object' ? c.defs : {})) {
    const ok = Array.isArray(v) ? v.filter((s) => typeof s === 'string' && MEANING.test(s)).slice(0, 3) : [];
    if (add.has(w) && ok.length) defs.set(w, ok);
  }
  const titles = new Map();
  for (const [w, t] of Object.entries(c?.titles && typeof c.titles === 'object' ? c.titles : {}))
    if (add.has(w) && typeof t === 'string' && t.toLowerCase() === w) titles.set(w, t);
  return { remove: new Set(list(c?.remove)), add, defs, titles };
}
let changes = readChanges(Store.get('wordChanges', null));

/** One length's words with the changes applied (sorted). */
function applyChanges(n, list) {
  const extra = [...changes.add].filter((w) => w.length === n && !changes.remove.has(w));
  let out = changes.remove.size ? list.filter((w) => !changes.remove.has(w)) : list;
  if (extra.length) out = [...new Set([...out, ...extra])].sort();
  sets.set(n, new Set(out));
  return out;
}

const pad = (n) => String(n).padStart(2, '0'); // 4 -> "04" (the files' names)

/**
 * Download one length's word file (once). On a network error the result is an
 * empty list for now, and the next call tries again.
 */
function loadLength(n) {
  if (!byLength.has(n)) {
    const job = fetch(`${Dictionary.base}data/words/words-${pad(n)}.txt?v=${CONFIG.VERSION}`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.text();
      })
      .then((t) => {
        const list = t.split('\n').filter(Boolean);
        raw.set(n, list);
        return applyChanges(n, list);
      })
      .catch(() => {
        byLength.delete(n); // retry next time
        return [];
      });
    byLength.set(n, job);
  }
  return byLength.get(n);
}

export const Dictionary = {
  base: '',

  /**
   * The server's changes to the word list ({ remove: [...], add: [...] }):
   * kept for next time and applied to the lists already loaded.
   */
  setChanges(c) {
    const next = readChanges(c);
    // (nothing changed: nothing to do)
    const same = (a, b) => a.size === b.size && [...a].every((w) => b.has(w));
    const sameMap = (a, b) => JSON.stringify([...a]) === JSON.stringify([...b]);
    const listsSame = same(next.remove, changes.remove) && same(next.add, changes.add);
    if (listsSame && sameMap(next.defs, changes.defs) && sameMap(next.titles, changes.titles)) return false;
    changes = next;
    Store.set('wordChanges', {
      remove: [...next.remove],
      add: [...next.add],
      defs: Object.fromEntries(next.defs),
      titles: Object.fromEntries(next.titles),
    });
    if (listsSame) return false; // (only definitions changed: the word lists stay as they are)
    for (const [n, list] of raw) byLength.set(n, Promise.resolve(applyChanges(n, list)));
    merged = null;
    return true;
  },

  /** An added word's definitions (["noun|…"], from the server), or null. */
  addedDefinitions(word) {
    return changes.remove.has(word) ? null : changes.defs.get(word) || null;
  },

  /** The Wiktionary page for a word: itself, or the one its definition came from ("Norse" for "norse"). */
  wiktionaryTitle(word) {
    return changes.titles.get(word) || word;
  },

  /** True once every length up to maxLen is in memory. */
  ready(maxLen) {
    for (let n = CONFIG.MIN_WORD_LENGTH; n <= Math.min(maxLen, CONFIG.MAX_LETTERS); n++)
      if (!sets.has(n)) return false;
    return true;
  },

  /** Make sure every word length up to maxLen is loaded. */
  async ensure(maxLen) {
    const jobs = [];
    for (let n = CONFIG.MIN_WORD_LENGTH; n <= Math.min(maxLen, CONFIG.MAX_LETTERS); n++)
      jobs.push(loadLength(n));
    await Promise.all(jobs);
  },

  /** Is it a word? (false for a length not loaded yet: check ready() first) */
  has(word) {
    return !!sets.get(word.length)?.has(word.toLowerCase());
  },

  /**
   * Every word that can be made from `letters` (each used at most as often as
   * it appears), `minLen` letters or longer. Loads what it needs first.
   */
  async formable(letters, minLen) {
    const have = {};
    for (const ch of letters.toLowerCase()) have[ch] = (have[ch] || 0) + 1;
    const out = [];
    for (
      let n = Math.max(minLen, CONFIG.MIN_WORD_LENGTH);
      n <= Math.min(letters.length, CONFIG.MAX_LETTERS);
      n++
    ) {
      for (const w of await loadLength(n)) {
        const need = {};
        let ok = true;
        for (const ch of w) {
          need[ch] = (need[ch] || 0) + 1;
          if (need[ch] > (have[ch] || 0)) {
            ok = false;
            break;
          }
        }
        if (ok) out.push(w);
      }
    }
    return out;
  },

  /** All words of one length, sorted. */
  async listLength(n) {
    return loadLength(n);
  },

  /** Every word, alphabetically (loads all files once). */
  async all(onProgress) {
    if (merged) return merged;
    let done = 0;
    const total = CONFIG.MAX_LETTERS - CONFIG.MIN_WORD_LENGTH + 1;
    const lists = await Promise.all(
      Array.from({ length: total }, (_, i) =>
        loadLength(i + CONFIG.MIN_WORD_LENGTH).then((l) => {
          onProgress?.(++done / total);
          return l;
        })
      )
    );
    const all = lists.flat().sort();
    // only keep the merged list if every file arrived
    if (lists.every((l) => l.length)) merged = all;
    return all;
  },
};

/** First index in a sorted array whose value is >= key. */
export function lowerBound(arr, key) {
  let lo = 0,
    hi = arr.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (arr[mid] < key) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}
