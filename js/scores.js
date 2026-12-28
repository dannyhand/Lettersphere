// Local scores, kept per level:
//   { "12": [ {name, timeMs, hints, freeHints, bonus, stars, date}, ... ] }
import { Store } from './storage.js';
import { Leaderboard } from './leaderboard.js';

const KEY = 'scores';
const MAX_PER_LEVEL = 25;

// Most stars first, then fewest hints (free ones too), then fastest: the
// online leaderboard's order (api/leaderboard.php ORDER). A dead heat goes to
// the one with more bonus words here (the server takes the one sent first).

/** All the hints that a score took, free ones too. */
const allHints = (s) => (s.hints || 0) + (s.freeHints || 0);
/**
 * Sort order for two scores of a level, best first (see the lines above). A
 * score saved before stars existed has none and sorts last.
 */
const compare = (a, b) =>
  (b.stars ?? -1) - (a.stars ?? -1) || allHints(a) - allHints(b) || a.timeMs - b.timeMs || b.bonus - a.bonus;

// Kept in memory: Level Select, Stats and the menu ask for every level's best
// stars, and re-reading the whole list from storage each time got slow (seconds
// on a phone) once a player had hundreds of levels done. Only add() changes it
// (an import or reset reloads the page), and a second tab with the game: then
// the list here is out of date, and is read again.
let cache = null;
let cachedText = null; // the saved text it's the same as
Store.onOtherTab((key) => {
  if (key === null || key === KEY) cache = null;
});

/** Saved scores, skipping anything damaged (e.g. from a hand-edited backup). */
function load() {
  cachedText = Store.raw(KEY);
  const raw = Store.get(KEY, {});
  const out = {};
  for (const [k, list] of Object.entries(raw)) {
    if (!Array.isArray(list)) continue;
    const ok = list.filter((s) => s && typeof s === 'object' && Number.isFinite(s.timeMs));
    if (ok.length) out[k] = ok;
  }
  return out;
}

export const Scores = {
  /** Every level's scores: { [level key]: [entry] } (read once, then kept in memory). */
  all() {
    return (cache ||= load());
  },

  /** One level's scores, best first (a copy). */
  forLevel(level) {
    return (this.all()[level] || []).slice().sort(compare);
  },

  /** The best score on a level, or null. */
  best(level) {
    return this.forLevel(level)[0] || null;
  },

  /** The most stars ever got on a level, or null if never beaten. */
  bestStars(level) {
    const list = this.all()[level];
    return list?.length ? Math.max(...list.map((s) => s.stars ?? 0)) : null;
  },

  /** The fastest time (ms) on a level, or null (not always the best score: hints cost stars). */
  fastest(level) {
    const list = this.all()[level];
    return list?.length ? Math.min(...list.map((s) => s.timeMs)) : null;
  },

  /**
   * Save a win: kept with the level's best MAX_PER_LEVEL, and sent to the
   * online leaderboard. Returns its place among this device's kept scores
   * (0 = best; -1 if it isn't good enough to be kept).
   */
  add(level, entry) {
    // (scores saved by another tab since: this tab may have been asleep when it
    // was told, and saving its old list over them would lose them)
    if (Store.raw(KEY) !== cachedText) cache = null;
    const all = this.all();
    const list = (all[level] || []).concat(entry).sort(compare).slice(0, MAX_PER_LEVEL);
    all[level] = list;
    cache = all;
    Store.set(KEY, all);
    cachedText = Store.raw(KEY);
    // online only; local scores are kept either way
    Leaderboard.submit(level, entry, {
      stars: this.totalStars(),
      levels: this.levelsDone(),
      highest: this.highestLevel(),
    });
    return list.indexOf(entry); // 0 = new best
  },

  /** Score keys, numeric levels first in order, then daily puzzles. */
  levels() {
    return Object.keys(this.all()).sort((a, b) => {
      const na = Number(a),
        nb = Number(b);
      if (Number.isNaN(na) && Number.isNaN(nb)) return String(a).localeCompare(String(b));
      if (Number.isNaN(na)) return 1;
      if (Number.isNaN(nb)) return -1;
      return na - nb;
    });
  },

  /** How many numbered levels have a score. */
  levelsDone() {
    return Object.keys(this.all()).filter((k) => !Number.isNaN(Number(k))).length;
  },

  /** The highest numbered level with a score (0 if none). */
  highestLevel() {
    return Math.max(0, ...Object.keys(this.all()).map(Number).filter(Number.isInteger));
  },

  /** Sum of each numbered level's best stars. */
  totalStars() {
    let total = 0;
    for (const k of Object.keys(this.all())) if (!Number.isNaN(Number(k))) total += this.bestStars(k) || 0;
    return total;
  },
};

/** "1:05", or "1:02:09" past an hour. */
export function formatTime(ms) {
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600),
    m = Math.floor((s % 3600) / 60),
    sec = s % 60;
  // two digits: 7 -> "07"
  const p = (n) => String(n).padStart(2, '0');
  return h ? `${h}:${p(m)}:${p(sec)}` : `${m}:${p(sec)}`;
}
