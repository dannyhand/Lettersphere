// Theme Shuffle (a free perk everyone has, on until turned off: js/unlocks.js):
// a different token theme every two levels, locked or not, and a different
// one each day for Daily Puzzles.
//
// - Levels 1-2 always get a starting theme, a free one: Midnight if Dark is
//   picked, else Seaside if Light is, else Sage if Semi-dark is, else Neon.
// - After that, blocks of two levels (3-4, 5-6, ...) go through the pool in
//   a shuffled order, every theme once before any comes back, never the same
//   theme twice in a row. The order depends only on the pool, so every player
//   with the same groups picked sees the same theme on the same level.
// - The first time through, the Special group's themes (Newspaper,
//   Blueprint...) wait until level 23: they change the whole look of the
//   game, which is jarring on a new player's third level.
// - Daily Puzzles get a theme per day the same way (in their own order).
// - The pool: the themes that cost a token (`premium` in js/themes.js),
//   unlocked or not (bought or given by an event), from the groups picked
//   under the perk (Light, Semi-dark, Dark, Neon, Special; all five at
//   first). Free themes are left out: the perk is there to show off the
//   others. The one exception is the free Neon, which takes its turn with
//   the three token Neons: a Neon group without the Neon itself looked like a
//   mistake. Every group has token themes. Special is the Special section's
//   token themes that aren't neon (Newspaper, Blueprint...); its free themes
//   (High contrast, Monochrome, Color-safe, Night Red) are never in it.
//
// The theme the player chose themselves (Settings 'theme') is left alone, so
// turning the perk off goes back to it; choosing a theme turns the perk off.
// What's shown follows where the player is (setContext): the level or daily
// being played, otherwise the level Play continues from.

import { THEMES } from './themes.js';
import { Settings } from './storage.js';
import { levelReached } from './progress.js';
import { Unlocks } from './unlocks.js';
import { tr } from './i18n.js';

// (labels: shuffle.group.<id> in js/i18n/en-US.js)
export const SHUFFLE_GROUPS = ['light', 'semi', 'dark', 'neon', 'special'].map((id) => ({
  id,
  // the group's name as shown on Theme Shuffle's chips (looked up when shown,
  // so it follows the language)
  get label() {
    return tr(`shuffle.group.${id}`);
  },
}));
const ALL = SHUFFLE_GROUPS.map((g) => g.id);

/** Levels per theme (after the starting theme, which has the first BLOCK levels). */
const BLOCK = 2;

/**
 * The first time through the levels' deck, no Special theme comes in the
 * first HOLD places (levels 3 to 2 + HOLD * BLOCK).
 */
const HOLD = 10;

/** The one free theme that Theme Shuffle shows: Neon, with the Neon group. */
const FREE_NEON = 'neon';

/**
 * A theme's group for the shuffle, one of ALL: as in Themes & Perks, but with the neon themes apart
 * from the other Special ones.
 */
const groupOf = (t) => (t.mode !== 'special' ? t.mode : t.id.startsWith('neon') ? 'neon' : 'special');

/** Random numbers from a seed (the same seed, the same numbers, on every device). */
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** A string's FNV-1a hash (a seed for `seeded`). */
const hash = (s) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
};

const byId = new Map(THEMES.map((t) => [t.id, t]));
/**
 * Is this theme (by id) one of the Special group: Newspaper and the like,
 * which restyle the whole board? round() keeps those out of the first places
 * of the first round of levels, so a new player meets them a little later.
 */
const isSpecial = (id) => groupOf(byId.get(id)) === 'special';

const decks = new Map(); // worked-out rounds of a deck: "pool|kind|round" -> theme ids

/**
 * Round `c` (from 0) of a deck: the pool (`ids`) in a shuffled order. kind:
 * which deck it is, 'levels' or 'daily'. Its first theme is never the one just
 * before it (the last of the round before, or `before`).
 */
function round(ids, kind, c, before) {
  const key = `${ids.join(',')}|${kind}|${c}|${before}`;
  if (decks.has(key)) return decks.get(key);
  const r = seeded(hash(`${kind}|${c}|${ids.join(',')}`));
  const order = [...ids];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  // A Special theme early in the first round of levels trades places with
  // the first ordinary theme after the held places (if there is one: a pool
  // that's small, or nearly all Special, is left as it fell).
  if (kind === 'levels' && c === 0) {
    for (let i = 0; i < Math.min(HOLD, order.length); i++) {
      if (!isSpecial(order[i])) continue;
      const j = order.findIndex((id, k) => k >= HOLD && !isSpecial(id));
      if (j < 0) break;
      [order[i], order[j]] = [order[j], order[i]];
    }
  }
  const prev = c > 0 ? round(ids, kind, c - 1, before).at(-1) : before;
  if (order.length > 1 && order[0] === prev) [order[0], order[1]] = [order[1], order[0]];
  decks.set(key, order);
  return order;
}

/** The i-th theme (from 0) of a deck that goes round and round (ids, kind, before: see round). */
const nth = (ids, kind, i, before = null) =>
  round(ids, kind, Math.floor(i / ids.length), before)[i % ids.length];

let context = null; // { level: n } or { daily: 'YYYY-MM-DD' } while one is being played

export const Shuffle = {
  /** Is Theme Shuffle on? (Everyone has it, and it's on until it's turned off.) */
  get on() {
    return Unlocks.perkOn('themeShuffle');
  },

  /** The groups picked (ids from SHUFFLE_GROUPS). */
  groups() {
    let g = Settings.get('shuffleGroups');
    // A list saved before the Special group existed: Special starts picked,
    // as every group does (once; after that the player's choice stands).
    if (Array.isArray(g) && !Settings.get('shuffleHasSpecial')) {
      g = [...g, 'special'];
      Settings.set('shuffleGroups', g);
      Settings.set('shuffleHasSpecial', true);
    }
    return Array.isArray(g) ? ALL.filter((id) => g.includes(id)) : [...ALL];
  },

  /** Pick or drop a group. Returns the groups now picked (empty: none left). */
  setGroup(id, on) {
    const now = new Set(this.groups());
    if (on) now.add(id);
    else now.delete(id);
    const list = ALL.filter((g) => now.has(g));
    Settings.set('shuffleGroups', list);
    Settings.set('shuffleHasSpecial', true);
    return list;
  },

  /** Pick every group again (so that Theme Shuffle has them all when it's turned back on). */
  resetGroups() {
    Settings.set('shuffleGroups', [...ALL]);
    Settings.set('shuffleHasSpecial', true);
  },

  /**
   * The themes in the pool: the token themes of the groups picked, and with
   * the Neon group the free Neon too. In THEMES order, so everyone's deck is
   * the same.
   */
  pool(groups = this.groups()) {
    return THEMES.filter((t) => (t.premium || t.id === FREE_NEON) && groups.includes(groupOf(t))).map(
      (t) => t.id
    );
  },

  /** The theme for levels 1-2. */
  first(groups = this.groups()) {
    if (groups.includes('dark')) return 'midnight';
    if (groups.includes('light')) return 'seaside';
    if (groups.includes('semi')) return 'sage';
    return 'neon';
  },

  /** The theme for level n (1, 2, 3...), or null with no group picked. */
  forLevel(n, groups = this.groups()) {
    const ids = this.pool(groups);
    if (!ids.length) return null;
    const block = Math.floor((Math.max(1, n) - 1) / BLOCK);
    const first = this.first(groups);
    return block === 0 ? first : nth(ids, 'levels', block - 1, first);
  },

  /** The theme for a day's Daily Puzzle ('YYYY-MM-DD'), or null with no group picked. */
  forDay(key, groups = this.groups()) {
    const ids = this.pool(groups);
    if (!ids.length) return null;
    const day = Math.round((Date.parse(`${key}T00:00:00Z`) - Date.UTC(2026, 0, 1)) / 86400000);
    if (!Number.isFinite(day)) return ids[0];
    // (days before 2026 count back from the end of a long run of rounds)
    return nth(ids, 'daily', ((day % (ids.length * 1000)) + ids.length * 1000) % (ids.length * 1000));
  },

  /** Where the player is: the level or daily being played, or null (the menu and other screens). */
  setContext(c) {
    context = c;
  },

  /** The theme to show (not counting a theme being tried in Themes & Perks). */
  active() {
    return this.shuffled() || Settings.get('theme');
  },

  /**
   * The theme Theme Shuffle puts here, or null when it's off (or has nothing
   * to pick from): then the player's own theme shows. Sent with each score,
   * so Theme Stats counts only the themes players pick.
   */
  shuffled() {
    if (!this.on) return null;
    return (
      (context?.daily ? this.forDay(context.daily) : this.forLevel(context?.level ?? levelReached())) || null
    );
  },
};
