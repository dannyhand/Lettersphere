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

function normalise(s) {
  return s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '') // accents
    .replace(/[4@31!05$789]/g, (c) => LEET[c])
    .replace(/(.)\1+/g, '$1'); // squeeze repeats
}

let terms = null; // { words: Set, long: string[] } — built on first use
function load() {
  if (terms) return terms;
  const bytes = Uint8Array.from(atob(BLOCKED_B64), (c) => c.charCodeAt(0));
  const list = new TextDecoder().decode(bytes).split('\n').filter(Boolean);
  const words = new Set();
  const long = [];
  for (const raw of list) {
    const t = normalise(raw);
    const squashed = t.replace(/[^a-z]/g, '');
    if (!squashed) continue;
    words.add(t.includes(' ') ? squashed : t);
    if (squashed.length >= 5) long.push(squashed);
  }
  terms = { words, long };
  return terms;
}

/** True if the name contains a blocked word. */
export function isNameBlocked(name) {
  const { words, long } = load();
  const n = normalise(String(name || ''));
  const squashed = n.replace(/[^a-z]/g, '');
  if (!squashed) return false;
  if (words.has(squashed)) return true;
  for (const token of n.split(/[^a-z]+/)) if (token && words.has(token)) return true;
  return long.some((t) => squashed.includes(t));
}
