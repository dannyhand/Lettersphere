// Puzzle of the Day + daily streaks.
//
// data/daily/daily.json holds 366 puzzles (10 letters, answers of 5+ letters).
// Day N of the year plays puzzle N, so everyone gets the same puzzle on the
// same date; puzzle 366 is only reached on 31 December of a leap year.
// Dates are the player's local date.
import { CONFIG } from './config.js';
import { Store } from './storage.js';
import { Unlocks } from './unlocks.js';

let pack = null;

/** A day as "YYYY-MM-DD" on the player's own clock (today by default): the Daily Puzzle's key. */
export function todayKey(d = new Date()) {
  // two digits: 7 -> "07"
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** 1 for 1 January … 366 for 31 December in a leap year. */
export function dayOfYear(key) {
  const [y, m, d] = key.split('-').map(Number);
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 1)) / 86400000) + 1;
}

/** The day `n` days before `key`, as a date key (negative n: after). */
export function daysBefore(key, n) {
  const [y, m, d] = key.split('-').map(Number);
  return todayKey(new Date(y, m - 1, d - n));
}

/**
 * First day that can be picked in the calendar: January 1st of this year.
 * The 366 puzzles go by day of the year, so a day from last year would be a
 * puzzle that comes round again later this year.
 */
export function firstDay(today = todayKey()) {
  return `${today.slice(0, 4)}-01-01`;
}

/** Can this day's puzzle be played (from Jan 1st this year up to today)? */
export function isPlayable(key, today = todayKey()) {
  return /^\d{4}-\d\d-\d\d$/.test(key) && key >= firstDay(today) && key <= today;
}

export const Daily = {
  base: '',
  /** Is the Daily Puzzle in this build (CONFIG.FEATURES.dailyPuzzle)? */
  get enabled() {
    return CONFIG.FEATURES.dailyPuzzle;
  },

  /** Where a day's scores and progress are kept: "daily-YYYY-MM-DD". */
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

  /**
   * The days whose Daily Puzzle was finished on the day itself, as a sorted list of date keys
   * (Store 'dailyDone'): what the streak is counted from.
   */
  done() {
    return Store.get('dailyDone', []);
  },

  /** Was this day's puzzle (today's by default) finished on the day itself? */
  isDone(key = todayKey()) {
    return this.done().includes(key);
  },

  /** Solved at any time (today, or later from the calendar)? Uses the score list. */
  solved(key, scores) {
    return this.isDone(key) || !!scores?.[`daily-${key}`]?.length;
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
   * the streak still counts from yesterday (it's only lost once a day is
   * missed; with the Streak Shield perk, once a second one is, within a week).
   */
  streak() {
    const done = new Set(this.done());
    // Streak Shield perk: a single missed day doesn't end the streak, at most
    // one covered day in any 7 (it "recharges" after a week). Covered days
    // don't add to the count.
    const shield = Unlocks.perkOn('streakShield');
    let key = todayKey();
    if (!done.has(key)) key = daysBefore(key, 1);
    let n = 0;
    let back = 0; // days before the start of the count
    let covered = -Infinity; // `back` of the last covered day
    for (;;) {
      if (done.has(key)) n++;
      else if (shield && back - covered >= 7 && done.has(daysBefore(key, 1))) covered = back;
      else break;
      key = daysBefore(key, 1);
      back++;
    }
    return n;
  },

  /** The longest streak ever ('dailyBest', raised by markDone; or the current one, if longer). */
  best() {
    return Math.max(Store.get('dailyBest', 0) || 0, this.streak());
  },
};
