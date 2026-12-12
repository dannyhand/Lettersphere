// Local scores, kept per level:
//   { "12": [ {name, timeMs, hints, freeHints, bonus, stars, date}, ... ] }
import { Store } from './storage.js';
import { Leaderboard } from './leaderboard.js';

const KEY = 'scores';
const MAX_PER_LEVEL = 25;

// Most stars first, then fastest, then fewer hints, then more bonus words.
const compare = (a, b) =>
  (b.stars ?? -1) - (a.stars ?? -1) || a.timeMs - b.timeMs || a.hints - b.hints || b.bonus - a.bonus;

export const Scores = {
  all() {
    return Store.get(KEY, {});
  },

  forLevel(level) {
    return (this.all()[level] || []).slice().sort(compare);
  },

  best(level) {
    return this.forLevel(level)[0] || null;
  },

  bestStars(level) {
    const list = this.all()[level];
    return list?.length ? Math.max(...list.map((s) => s.stars ?? 0)) : null;
  },

  fastest(level) {
    const list = this.all()[level];
    return list?.length ? Math.min(...list.map((s) => s.timeMs)) : null;
  },

  add(level, entry) {
    const all = this.all();
    const list = (all[level] || []).concat(entry).sort(compare).slice(0, MAX_PER_LEVEL);
    all[level] = list;
    Store.set(KEY, all);
    Leaderboard.submit({ level, ...entry });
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

  /** Sum of each numbered level's best stars. */
  totalStars() {
    let total = 0;
    for (const k of Object.keys(this.all())) if (!Number.isNaN(Number(k))) total += this.bestStars(k) || 0;
    return total;
  },
};

export function formatTime(ms) {
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600),
    m = Math.floor((s % 3600) / 60),
    sec = s % 60;
  const p = (n) => String(n).padStart(2, '0');
  return h ? `${h}:${p(m)}:${p(sec)}` : `${m}:${p(sec)}`;
}
