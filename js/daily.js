// Puzzle of the Day + daily streaks.
//
// data/daily/daily.json holds 366 puzzles (15 letters, answers of 5+ letters).
// Day N of the year plays puzzle N, so everyone gets the same puzzle on the
// same date; puzzle 366 is only reached on 31 December of a leap year.
// Dates are the player's local date.
import { CONFIG } from './config.js';
import { Store } from './storage.js';

let pack = null;

export function todayKey(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** 1 for 1 January … 366 for 31 December in a leap year. */
export function dayOfYear(key) {
  const [y, m, d] = key.split('-').map(Number);
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 1)) / 86400000) + 1;
}

/** The date key n days before `key`. */
function daysBefore(key, n) {
  const [y, m, d] = key.split('-').map(Number);
  return todayKey(new Date(y, m - 1, d - n));
}

export const Daily = {
  base: '',
  get enabled() {
    return CONFIG.FEATURES.dailyPuzzle;
  },

  scoreKey(key = todayKey()) {
    return `daily-${key}`;
  },

  /** Today's (or the given date's) puzzle, shaped like a level, with `daily` = the date key. */
  async getPuzzle(key = todayKey()) {
    if (!pack) {
      const r = await fetch(`${this.base}data/daily/daily.json?v=${CONFIG.VERSION}`);
      if (!r.ok) throw new Error(`daily.json: HTTP ${r.status}`);
      pack = await r.json();
    }
    const n = dayOfYear(key);
    const p = pack.puzzles[(n - 1) % pack.puzzles.length];
    return { ...p, daily: key, dayNumber: n };
  },

  // ---------------- streaks ----------------
  // Store 'dailyDone' = sorted list of date keys whose daily puzzle was finished.

  done() {
    return Store.get('dailyDone', []);
  },

  isDone(key = todayKey()) {
    return this.done().includes(key);
  },

  /** Record a finished daily. Returns the new streak. */
  markDone(key = todayKey()) {
    const done = new Set(this.done());
    done.add(key);
    Store.set('dailyDone', [...done].sort());
    const streak = this.streak();
    if (streak > (Store.get('dailyBest', 0) || 0)) Store.set('dailyBest', streak);
    return streak;
  },

  /**
   * Days in a row finished, counting back from today. If today isn't done yet,
   * the streak still counts from yesterday (it's only lost once a day is missed).
   */
  streak() {
    const done = new Set(this.done());
    let key = todayKey();
    if (!done.has(key)) key = daysBefore(key, 1);
    let n = 0;
    while (done.has(key)) {
      n++;
      key = daysBefore(key, 1);
    }
    return n;
  },

  best() {
    return Math.max(Store.get('dailyBest', 0) || 0, this.streak());
  },
};
