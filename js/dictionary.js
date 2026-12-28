// The word list: every accepted word, split by length into data/words/words-NN.txt.
// Gameplay only loads the lengths it needs (a 6-letter level loads 3-6 letter words).
// The Dictionary page loads everything on demand.
//
// How the words are kept: each file stays the text it was downloaded as. A
// file has one word per line, in alphabetical order, and every word in it has
// the same number of letters, so word i of the n-letter file starts at
// character i * (n + 1) and nothing has to be split up: a word is looked up
// by binary search straight in the text (has), words that can be spelled from
// some letters are found by reading along it (formable), and the Dictionary
// page takes the words it shows, a page at a time, from where they are
// (range). Before, every file was split into a list and copied into a Set:
// over 450,000 strings twice over for a 12-letter level. That took a slow phone
// most of a second, in several long stops, just as a level started.
//
// The moderation page's Words tab can take words out or add new ones; those
// changes come from the server (Leaderboard.wordChanges(), set with
// Dictionary.setChanges) and are kept here for offline play. They're applied
// on top of the downloaded files, which each release replaces: a word taken
// out is skipped wherever the files are read, and the added ones (few) are
// kept as a list beside them. Added words come with their definitions (looked
// up on Wiktionary by the server, as the release's data/definitions/ doesn't
// have them: js/definitions.js asks here).

import { CONFIG } from './config.js';
import { Store } from './storage.js';

const texts = new Map(); // length -> that file's text (only once it has arrived)
const loading = new Map(); // length -> Promise<boolean>: its download (true once the text is in `texts`)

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

const pad = (n) => String(n).padStart(2, '0'); // 4 -> "04" (the files' names)

/**
 * A downloaded file's text in the shape every lookup here counts on: n
 * letters and a line break for each word, in alphabetical order, no word
 * twice. The files a release makes (tools/build-wordlist.sh) are already like
 * that and come back untouched, after one quick pass that checks where each
 * line ends and that each word comes after the one before. Anything else (a
 * copy with Windows line endings, blank lines, a stray word of another
 * length, words out of order) is rebuilt from its lines, so a damaged copy
 * costs a moment instead of making its words "not a word".
 */
function tidy(n, text) {
  const step = n + 1;
  let ok = text.length % step === 0;
  for (let p = 0; ok && p < text.length; p += step) {
    if (text.charCodeAt(p + n) !== 10) ok = false;
    else if (p) {
      // after the word before it? (their first different letter decides)
      let k = 0;
      while (k < n && text.charCodeAt(p + k) === text.charCodeAt(p - step + k)) k++;
      ok = k < n && text.charCodeAt(p + k) > text.charCodeAt(p - step + k);
    }
  }
  if (ok) return text;
  const words = text
    .split('\n')
    .map((w) => w.trim())
    .filter((w) => w.length === n && WORD.test(w));
  return [...new Set(words)]
    .sort()
    .map((w) => w + '\n')
    .join('');
}

/** How many words the n-letter file holds (0 if it isn't loaded). */
const countOf = (n) => (texts.has(n) ? texts.get(n).length / (n + 1) : 0);

/**
 * The index of the first word in the n-letter file that is `key` or comes
 * after it alphabetically (the file's word count if none does). `key` can be
 * any length: "ab" finds where the words starting with ab begin.
 */
function lowerBoundIn(n, key) {
  const text = texts.get(n);
  const step = n + 1;
  let lo = 0;
  let hi = countOf(n);
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (text.slice(mid * step, mid * step + n) < key) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/** Is `word` in the file for its length, as downloaded (the server's changes not counted)? */
function inFile(word) {
  const n = word.length;
  if (!texts.has(n)) return false;
  const i = lowerBoundIn(n, word);
  return i < countOf(n) && texts.get(n).startsWith(word, i * (n + 1));
}

/**
 * Download one length's word file (once). Resolves true when its text is in
 * `texts`. On a network error it resolves false and the next call tries again.
 */
function loadLength(n) {
  if (!loading.has(n)) {
    const job = fetch(`${Dictionary.base}data/words/words-${pad(n)}.txt?v=${CONFIG.VERSION}`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.text();
      })
      .then((t) => {
        const text = tidy(n, t);
        // not a word list at all (a Wi-Fi sign-in page, say): count it as not downloaded
        if (!text) throw new Error('no words');
        texts.set(n, text);
        return true;
      })
      .catch(() => {
        loading.delete(n); // retry next time
        return false;
      });
    loading.set(n, job);
  }
  return loading.get(n);
}

/** Let the browser draw a frame and take touches before carrying on (for work too long to do in one go). */
const breather = () => new Promise((done) => setTimeout(done, 0));

// formable()'s counters, kept between calls so they aren't made again each time:
// how many of each letter (a = 0 ... z = 25) the wheel has, and how many the
// word being checked has used so far.
const have = new Int8Array(26);
const used = new Int8Array(26);

/**
 * Read along the n-letter file's text and add to `out` every word that can be
 * spelled with the letters counted in `have`. Most words go out on their
 * first letter or two (a letter the wheel doesn't have at all), which is what
 * makes this quick: no list, no per-word bookkeeping, only character codes.
 */
function spellable(text, n, out) {
  const step = n + 1;
  const end = text.length - n;
  outer: for (let p = 0; p < end; p += step) {
    // a letter the wheel doesn't have at all (or something that isn't a-z): not this word
    for (let k = 0; k < n; k++) if (!(have[text.charCodeAt(p + k) - 97] > 0)) continue outer;
    // every letter is on the wheel: are there enough of each?
    used.fill(0);
    for (let k = 0; k < n; k++) {
      const c = text.charCodeAt(p + k) - 97;
      if (++used[c] > have[c]) continue outer;
    }
    out.push(text.slice(p, p + n));
  }
}

/** Can `word` (a-z) be spelled with the letters counted in `have`? (for the few words the server added) */
function fits(word) {
  used.fill(0);
  for (let k = 0; k < word.length; k++) {
    const c = word.charCodeAt(k) - 97;
    if (++used[c] > have[c]) return false;
  }
  return true;
}

export const Dictionary = {
  base: '',

  /**
   * The server's changes to the word list ({ remove: [...], add: [...] }):
   * kept for next time, and counted from now on wherever the lists are read.
   * Returns true if the words themselves changed (not only definitions), so
   * the caller can count or list them again.
   */
  setChanges(c) {
    const next = readChanges(c);
    // (nothing changed: nothing to do)
    const same = (a, b) => a.size === b.size && [...a].every((w) => b.has(w));
    // two Maps with the same entries in the same order? (same: two Sets with
    // the same words?)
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
    return !listsSame; // (only definitions changed: the word lists stay as they are)
  },

  /** Was this word taken out on the moderation page? */
  takenOut(word) {
    return changes.remove.has(word);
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
      if (!texts.has(n)) return false;
    return true;
  },

  /** Make sure every word length up to maxLen is loaded (or has been tried: check ready() for whether they all arrived). */
  async ensure(maxLen) {
    const jobs = [];
    for (let n = CONFIG.MIN_WORD_LENGTH; n <= Math.min(maxLen, CONFIG.MAX_LETTERS); n++)
      jobs.push(loadLength(n));
    await Promise.all(jobs);
  },

  /**
   * Every length, for the Dictionary screen; onProgress(0..1) as each file
   * arrives. Resolves true if they all did.
   */
  async loadAll(onProgress) {
    let done = 0;
    const total = CONFIG.MAX_LETTERS - CONFIG.MIN_WORD_LENGTH + 1;
    const got = await Promise.all(
      Array.from({ length: total }, (_, i) =>
        loadLength(i + CONFIG.MIN_WORD_LENGTH).then((ok) => {
          onProgress?.(++done / total);
          return ok;
        })
      )
    );
    return got.every(Boolean);
  },

  /** Is it a word? (false for a length not loaded yet: check ready() first) */
  has(word) {
    const w = word.toLowerCase();
    if (!texts.has(w.length) || changes.remove.has(w)) return false;
    return changes.add.has(w) || inFile(w);
  },

  /**
   * Every word that can be made from `letters` (each used at most as often as
   * it appears), `minLen` letters or longer. Loads what it needs first. On a
   * long wheel this reads through hundreds of thousands of words, so it stops
   * for a breather between files once it has run for a few milliseconds: the
   * game stays smooth while it works (it's used as a level is won, and when
   * the bonus list opens).
   */
  async formable(letters, minLen) {
    const lower = letters.toLowerCase();
    // (set again after every wait: another call may have counted its own letters meanwhile)
    const count = () => {
      have.fill(0);
      for (let k = 0; k < lower.length; k++) {
        const c = lower.charCodeAt(k) - 97;
        if (c >= 0 && c < 26) have[c]++;
      }
    };
    const out = [];
    let since = performance.now();
    for (
      let n = Math.max(minLen, CONFIG.MIN_WORD_LENGTH);
      n <= Math.min(lower.length, CONFIG.MAX_LETTERS);
      n++
    ) {
      await loadLength(n);
      if (performance.now() - since > 6) {
        await breather();
        since = performance.now();
      }
      const text = texts.get(n);
      if (!text) continue; // (didn't arrive: callers check ready())
      count();
      const from = out.length;
      spellable(text, n, out);
      // the server's changes: its added words that fit, in their alphabetical places
      let added = false;
      for (const w of changes.add) {
        if (w.length === n && fits(w) && !inFile(w)) {
          out.push(w);
          added = true;
        }
      }
      if (added) out.push(...out.splice(from).sort());
    }
    return changes.remove.size ? out.filter((w) => !changes.remove.has(w)) : out;
  },

  /**
   * The words that start with `prefix` ('' for all), of one length or of
   * every length (`length` 0), in alphabetical order, read from where they
   * are: { total: how many, next(count): the next `count` of them (fewer at
   * the end) }. Only the lengths already loaded are looked at (loadAll first).
   * Each file's matches are one run, found by binary search; next() takes the
   * smallest word at the front of those runs each time, so a list of all the
   * words in one order (over 450,000) never has to be built.
   */
  range(prefix = '', length = 0) {
    // is this word of the length asked for? (every word is, when no length was
    // picked)
    const fitsLength = (w) => (length ? w.length === length : true);
    // one run per file: the words from index i up to (not including) hi
    const runs = [];
    for (let n = CONFIG.MIN_WORD_LENGTH; n <= CONFIG.MAX_LETTERS; n++) {
      if ((length && n !== length) || !texts.has(n)) continue;
      const i = prefix ? lowerBoundIn(n, prefix) : 0;
      const hi = prefix ? lowerBoundIn(n, prefix + '{') : countOf(n); // '{' sorts right after 'z'
      if (hi > i) runs.push({ n, i, hi, text: texts.get(n), head: null });
    }
    // the server's changes inside this range
    const removed = [...changes.remove].filter((w) => fitsLength(w) && w.startsWith(prefix) && inFile(w));
    const added = [...changes.add]
      .filter((w) => fitsLength(w) && w.startsWith(prefix) && !changes.remove.has(w) && !inFile(w))
      .sort();
    let a = 0; // how many of `added` have been given out
    const total = runs.reduce((sum, r) => sum + r.hi - r.i, 0) - removed.length + added.length;
    /** The word at the front of a run (null once it's used up), skipping words that were taken out. */
    const front = (r) => {
      while (r.head === null && r.i < r.hi) {
        const w = r.text.slice(r.i * (r.n + 1), r.i * (r.n + 1) + r.n);
        if (changes.remove.has(w)) r.i++;
        else r.head = w;
      }
      return r.head;
    };
    return {
      total,
      /**
       * The next `count` words of the range in alphabetical order (fewer at
       * its end, none after it): each time, the smallest word at the front of
       * any file's run or of the added words.
       */
      next(count) {
        const out = [];
        while (out.length < count) {
          // the smallest word at the front of any run, or of the added words
          let best = null;
          let from = null;
          for (const r of runs) {
            const w = front(r);
            if (w !== null && (best === null || w < best)) {
              best = w;
              from = r;
            }
          }
          if (a < added.length && (best === null || added[a] < best)) {
            out.push(added[a++]);
            continue;
          }
          if (best === null) break;
          out.push(best);
          from.head = null;
          from.i++;
        }
        return out;
      },
    };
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
