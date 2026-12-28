// Word definitions from Wiktionary (CC BY-SA 4.0), built by tools/build-definitions.py,
// and the game's own for the words added by hand (tools/dictionary-add.txt) and
// for everyday words that Wiktionary's don't suit (tools/plain-meanings.txt).
//
// data/definitions/<first two letters>.json, e.g. ca.json:
//   { "cat": ["noun|A mammal of the family Felidae.", "noun|A carnivorous, …"] }
// Files are fetched only when a word is looked up, then kept in memory.
// An entry like "desert verb" is there for other words: "deserting" is a form
// of the verb, and "desert" itself only has the dry land (see behind() below).
// Words added on the moderation page aren't in them: the server looks those up
// on Wiktionary and sends their definitions with the word list (js/dictionary.js).
// data/definitions/titles.json lists the words whose Wiktionary page isn't
// the word itself: proper words like "afghanistan" -> "Afghanistan", and null
// for a word whose definition is the game's own ("chocobo"): it has no page.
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
 * What a definitions file has for `word`, or undefined. Only what the file
 * itself lists: "constructor" is a word, and also something every object has.
 */
const entry = (file, word) => (Object.prototype.hasOwnProperty.call(file, word) ? file[word] : undefined);

/**
 * One definitions file, and `word` from it: the Offline dictionary's saved
 * copy first (works offline), else (not saved, or saved before a release that
 * added the word) the game's own file.
 */
async function lookUp(key, word) {
  const saved = await OfflineDictionary.read(key);
  const found = saved ? entry(saved, word) : undefined;
  return found === undefined ? entry(await fetchShard(key), word) : found;
}

// A definition that only points to another word: "plural of dog", "simple past
// of go", "Short for detail.", "comparative form of big: more big". The same
// rule as points_to() in tools/definition_rules.py.
const NOT = '(?!(?:an?|the|any|some|to|in|of|on|by|as|from|with|having|that|who)\\b)';
const POINTS = new RegExp(
  `^(?:${NOT}[a-z-]+,? )*?` +
    '(?:(?:plural|singular|past|present|participle|gerund|subjunctive|imperative|spelling|synonym|eggcorn' +
    '|misconstruction|diminutive|clipping|agent noun|(?:present|past) indicative' +
    `|${NOT}[a-z-]+ form|(?:comparative|superlative) degree|(?:fe)?male equivalent) of|short for)` +
    " (\\p{L}+(?:['’ -]\\p{L}+){0,5})\\.?(?:: (?:more|most) [^.;,()]+\\.?| \\(see [^()]+\\))?$",
  'iu'
);

/** { pos: 'noun', text: 'A mammal…' } from "noun|A mammal…". */
function split(s) {
  const bar = s.indexOf('|');
  return { pos: s.slice(0, bar), text: s.slice(bar + 1) };
}

/** The file a word's definitions are in: its first two letters, without accents ("ca" for "Café"). */
const fileOf = (word) =>
  word
    .normalize('NFD')
    .toLowerCase()
    .replace(/[^a-z]/g, '')
    .slice(0, 2);

/**
 * What `to` means, for a word whose definition points to it: its definitions
 * of the same part of speech (`pos`) if it has any, else the one kept for this
 * ("desert verb", "fig leaf noun", "café noun"), else all it has. Null if the
 * game has none, or was told to leave the word out.
 */
async function meaningBehind(to, pos) {
  const w = to.toLowerCase();
  if (Dictionary.takenOut(w)) return null;
  // the same word? ("Turkey" isn't "turkey": the files keep one of the two)
  const page = await Definitions.title(w);
  const all = page === null || page === to ? (await Definitions.get(w)) || [] : [];
  const same = all.filter((d) => d.pos === pos);
  // ("found" is first the past of "find": "founding" is from its other meaning)
  const own = same.filter((d) => !POINTS.test(d.text));
  if (own.length) return own;
  const kept = await lookUp(fileOf(to), `${to} ${pos}`);
  if (kept) return kept.map(split);
  return same.length ? same : all.length ? all : null;
}

export const Definitions = {
  base: '',

  /**
   * The Wiktionary page for a word: "Afghanistan" for "afghanistan", else the
   * word (or an added word's page). Null when there's no page to link to: the
   * definition is the game's own.
   */
  async title(word) {
    const w = word.toLowerCase();
    const page = await lookUp('titles', w); // (data/definitions/titles.json)
    return page === null ? null : page || Dictionary.wiktionaryTitle(w);
  },

  /** [{ pos: 'noun', text: 'A mammal…' }, …] or null if there's none. */
  async get(word) {
    if (!CONFIG.FEATURES.definitions || !word || word.length < 2) return null;
    const w = word.toLowerCase();
    // (a word added on the moderation page isn't in the files: its definition comes from the server)
    const list = (await lookUp(w.slice(0, 2), w)) || Dictionary.addedDefinitions(w);
    return list?.length ? list.map(split) : null;
  },

  /**
   * The words behind a word's definitions (from get()), when those only point
   * to them: for "dogs" ("plural of dog"), [{ word: 'dog', defs: [...] }]. If
   * that one points to another word too, it comes next, three steps at most.
   * `seen`: the words shown already (it adds to them), so none comes twice.
   */
  async behind(defs, seen) {
    const out = [];
    let from = defs || [];
    for (let step = 0; step < 3 && from.length; step++) {
      const next = [];
      for (const { pos, text } of from) {
        const to = POINTS.exec(text)?.[1];
        if (!to || seen.has(to)) continue; // ("lent" can point to "Lent")
        seen.add(to);
        const found = await meaningBehind(to, pos);
        if (!found) continue;
        out.push({ word: to, defs: found });
        next.push(...found);
      }
      from = next;
    }
    return out;
  },
};

/**
 * A word's definitions as plain text, for the Dictionary page: ["(noun) A mammal…", …], or null if
 * there are none.
 */
export async function getDefinitions(word) {
  const defs = await Definitions.get(word);
  return defs ? defs.map((d) => `(${d.pos}) ${d.text}`) : null;
}
