// Local scores, kept per level: { "12": [ {name, timeMs, hints, bonus, date}, ... ] }
import { Store } from './storage.js';
import { Leaderboard } from './leaderboard.js';

const KEY = 'scores';
const MAX_PER_LEVEL = 25;

// Fastest first; ties go to fewer hints, then more bonus words.
const compare = (a, b) => a.timeMs - b.timeMs || a.hints - b.hints || b.bonus - a.bonus;

export const Scores = {
  all() { return Store.get(KEY, {}); },

  forLevel(level) {
    return (this.all()[level] || []).slice().sort(compare);
  },

  best(level) { return this.forLevel(level)[0] || null; },

  add(level, entry) {
    const all = this.all();
    const list = (all[level] || []).concat(entry).sort(compare).slice(0, MAX_PER_LEVEL);
    all[level] = list;
    Store.set(KEY, all);
    Leaderboard.submit({ level, ...entry });
    return list.indexOf(entry); // 0 = new best
  },

  levels() {
    return Object.keys(this.all()).sort((a, b) => {
      const na = Number(a), nb = Number(b);
      if (Number.isNaN(na) || Number.isNaN(nb)) return String(a).localeCompare(String(b));
      return na - nb;
    });
  },
};

export function formatTime(ms) {
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  const p = (n) => String(n).padStart(2, '0');
  return h ? `${h}:${p(m)}:${p(sec)}` : `${m}:${p(sec)}`;
}
