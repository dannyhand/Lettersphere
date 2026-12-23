// Player name filter: blocks hateful, racist, discriminatory and obscene words.
//
// Names are normalised before checking so simple tricks don't slip through:
// lower case, accents removed, look-alike digits/symbols mapped to letters
// (4→a, 3→e, 1→i, 0→o, 5→s, 7→t, @→a, $→s), and repeated letters squeezed
// ("niiice" → "nice"). Then:
//   - each word of the name is checked against the whole list, and
//   - the name with spaces/punctuation removed is checked for any listed word
//     of 5+ letters inside it (catches "X_slur_X"), while shorter entries only
//     match whole words so ordinary names like "Cassandra" aren't blocked.
//     An entry written "=word" also only matches whole words, however long:
//     for words hidden in real names or ordinary words ("Pakistan", "Stoker").
// The list itself is in name-filter-data.js (built by tools/build-name-filter.mjs).
import { BLOCKED_B64, ALLOWED_NAMES } from './name-filter-data.js';

const LEET = { 4: 'a', '@': 'a', 3: 'e', 1: 'i', '!': 'i', 0: 'o', 5: 's', $: 's', 7: 't', 8: 'b', 9: 'g' };

// Real names (and ordinary words) allowed exactly as written even though a
// blocked word hides in them: "Corina", "Mari Carmen", "Bob" (see
// tools/name-allowed-names.txt). The leaderboard server reads the same list.
let allow = null; // the allowed names, made plain (built on first use)
/** Is this name (letters only, made plain) one of the allowed ones? */
const allowed = (letters) =>
  (allow ||= new Set(ALLOWED_NAMES.map((n) => plain(n).replace(/[^a-z]/g, '')))).has(letters);

/** Lower case, no accents, look-alikes mapped to letters (repeats kept). */
function plain(s) {
  return s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '') // accents
    .replace(/[4@31!05$789]/g, (c) => LEET[c]);
}
const squeeze = (s) => s.replace(/(.)\1+/g, '$1'); // "niiice" -> "nice"
// both: how every word of the blocked list is stored, and how a name is
// compared with it
const normalise = (s) => squeeze(plain(s));

let terms = null; // { words: Set, long: string[] } — built on first use
/** Decode the blocked list (base64 in name-filter-data.js) into whole words and longer terms. */
function load() {
  if (terms) return terms;
  const bytes = Uint8Array.from(atob(BLOCKED_B64), (c) => c.charCodeAt(0));
  const list = new TextDecoder().decode(bytes).split('\n').filter(Boolean);
  const words = new Set();
  const long = [];
  const symbols = []; // entries with no letters at all (an emoji): matched as they are
  for (const entry of list) {
    const whole = entry.startsWith('='); // "=word": whole words only (see the top)
    const raw = whole ? entry.slice(1) : entry;
    const t = normalise(raw);
    const squashed = squeeze(t.replace(/[^a-z]/g, '')); // as names are checked
    if (!squashed) {
      if (!/[a-z0-9]/i.test(raw)) symbols.push(raw);
      continue;
    }
    words.add(t.includes(' ') ? squashed : t);
    if (squashed.length >= 5 && !whole) long.push(squashed);
  }
  terms = { words, long, symbols };
  return terms;
}

/** True if the name contains a blocked word. */
export function isNameBlocked(name) {
  const { words, long, symbols } = load();
  if (symbols.some((sym) => String(name || '').includes(sym))) return true;
  const raw = plain(String(name || ''));
  const letters = raw.replace(/[^a-z]/g, '');
  const squashed = squeeze(letters);
  if (!squashed || allowed(letters)) return false;
  if (words.has(squashed)) return true;
  // drop allowed names, one word ("Corina") or two ("Mari Carmen")
  const tokens = [];
  for (const t of raw.split(/[^a-z]+/).filter(Boolean)) {
    if (allowed(t)) continue;
    if (tokens.length && allowed(tokens.at(-1) + t)) tokens.pop();
    else tokens.push(t);
  }
  if (tokens.some((t) => words.has(squeeze(t)))) return true;
  const rest = squeeze(tokens.join('')); // long words hidden across the name
  return long.some((t) => rest.includes(t));
}
