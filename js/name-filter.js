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
// The list itself is in name-filter-data.js (built by tools/build-name-filter.mjs).
import { BLOCKED_B64 } from './name-filter-data.js';

const LEET = { 4: 'a', '@': 'a', 3: 'e', 1: 'i', '!': 'i', 0: 'o', 5: 's', $: 's', 7: 't', 8: 'b', 9: 'g' };

// Ordinary words and names that only match a listed word once repeats are
// squeezed ("bob" / "boob", "but" / "butt", "as", "con", "jugs"...): allowed when
// written with single letters, still blocked when the letters are doubled.
// (The same list is in api/leaderboard.php.)
const ALLOW = new Set(['as', 'bob', 'bobs', 'but', 'buts', 'con', 'cons', 'domes', 'jugs', 'pon', 'x', 'bw']);

/** Lower case, no accents, look-alikes mapped to letters (repeats kept). */
function plain(s) {
  return s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '') // accents
    .replace(/[4@31!05$789]/g, (c) => LEET[c]);
}
const squeeze = (s) => s.replace(/(.)\1+/g, '$1'); // "niiice" -> "nice"
const normalise = (s) => squeeze(plain(s));

let terms = null; // { words: Set, long: string[] } — built on first use
function load() {
  if (terms) return terms;
  const bytes = Uint8Array.from(atob(BLOCKED_B64), (c) => c.charCodeAt(0));
  const list = new TextDecoder().decode(bytes).split('\n').filter(Boolean);
  const words = new Set();
  const long = [];
  const symbols = []; // entries with no letters at all (an emoji): matched as they are
  for (const raw of list) {
    const t = normalise(raw);
    const squashed = squeeze(t.replace(/[^a-z]/g, '')); // as names are checked
    if (!squashed) {
      if (!/[a-z0-9]/i.test(raw)) symbols.push(raw);
      continue;
    }
    words.add(t.includes(' ') ? squashed : t);
    if (squashed.length >= 5) long.push(squashed);
  }
  terms = { words, long, symbols };
  return terms;
}

/** True if the name contains a blocked word. */
export function isNameBlocked(name) {
  const { words, long, symbols } = load();
  if (symbols.some((sym) => String(name || '').includes(sym))) return true;
  const raw = plain(String(name || ''));
  const squashed = squeeze(raw.replace(/[^a-z]/g, ''));
  if (!squashed) return false;
  if (words.has(squashed) && !ALLOW.has(raw.replace(/[^a-z]/g, ''))) return true;
  const tokens = raw.split(/[^a-z]+/).filter((t) => t && !ALLOW.has(t));
  if (tokens.some((t) => words.has(squeeze(t)))) return true;
  const rest = squeeze(tokens.join('')); // long words hidden across the name
  return long.some((t) => rest.includes(t));
}
