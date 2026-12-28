// Achievements: milestones earned by playing. Just for show (no tokens or
// hints). Most are worked out from what the game already keeps (scores, daily
// puzzles, stats, words found, light bulbs, unlocked themes), so a player gets
// the ones they already deserve the first time this runs (and a new one added
// in an update, the first time the game starts with it: quietly, js/app.js). A few depend on the puzzle itself at the
// moment it's won (a good share of the bonus words found, 12 stars on a big puzzle, a 12-letter
// level): those are recorded as they happen (Achievements.event).
//
// Saved under 'achievements' (in backups and cloud saves):
//   { earned: { id: ISO date }, events: { name: count } }

import { Store } from './storage.js';
import { Scores } from './scores.js';
import { Stats, Found, Bulbs } from './progress.js';
import { Daily } from './daily.js';
import { Unlocks } from './unlocks.js';
import { PREMIUM } from './themes.js';
import { CONFIG, challengeBump } from './config.js';
import { tr } from './i18n.js';

// Which levels are challenge levels never changes (it's worked out from the
// level number: config.js challengeBump), and it's asked for every level
// played at every win, so each answer is kept here once it's known.
const challengeLevels = new Map();
/** Is level `n` one of the challenge levels? */
function isChallenge(n) {
  let yes = challengeLevels.get(n);
  if (yes === undefined) challengeLevels.set(n, (yes = challengeBump(n) > 0));
  return yes;
}

// What the achievements go by, all worked out now from what the game keeps (scores, stats, words
// found, themes...): { levels: 131, stars: 1204, ... }. The names are the ones LIST uses below
// ("fact"). Worked out once per check, not once per achievement.
function facts() {
  const all = Scores.all();
  let perfect = 0;
  let unaided = 0;
  let dailies = 0;
  let dailyPerfect = 0;
  let challenges = 0;
  for (const [key, list] of Object.entries(all)) {
    if (!Array.isArray(list) || !list.length) continue;
    const best = Scores.bestStars(key) === CONFIG.STARS.MAX;
    if (best) perfect++;
    if (list.some((e) => !e.hints && !e.freeHints)) unaided++;
    if (key.startsWith('daily-')) {
      // (every Daily Puzzle finished: on its own day, or later from the calendar)
      dailies++;
      if (best) dailyPerfect = 1;
    } else {
      const n = Number(key);
      if (Number.isInteger(n) && n > 0 && isChallenge(n)) challenges++;
    }
  }
  const s = Stats.get();
  const ev = state().events;
  return {
    levels: Scores.levelsDone(),
    stars: Scores.totalStars(),
    perfect,
    unaided,
    challenges,
    dailies,
    dailyPerfect,
    streak: Daily.best(),
    bonus: s.bonusFound,
    // Different words, the number the Dictionary shows: the same word found
    // again on another level (or on a replay) doesn't count twice.
    words: Found.set().size,
    bulbs: Bulbs.count(), // light bulbs that paid a free hint
    rockets: s.rocketsFound || 0, // (found on the board: the Stats page's "Rockets found")
    hours: Math.floor((s.playMs || 0) / 3600000), // (the Stats page's "Time played": the time of every level finished)
    themes: Unlocks.ownedThemes().length,
    sweep: ev.sweep || 0,
    lightning: ev.lightning || 0,
    marathon: ev.marathon || 0,
  };
}

// [id, icon, fact, how many]. Each one's name is achv.<id> and what to do
// achv.<id>.about in js/i18n/en-US.js.
const LIST = [
  ['first', 'flag', 'levels', 1],
  ['levels10', 'flag', 'levels', 10],
  ['levels50', 'flag', 'levels', 50],
  ['levels100', 'flag', 'levels', 100],
  ['levels250', 'flag', 'levels', 250],
  ['levels500', 'flag', 'levels', 500],
  ['levels1000', 'crown', 'levels', 1000],
  ['levels2000', 'crown', 'levels', 2000],
  ['challenge10', 'diamond', 'challenges', 10],
  ['challenge50', 'diamond', 'challenges', 50],
  ['perfect1', 'star', 'perfect', 1],
  ['perfect25', 'star', 'perfect', 25],
  ['perfect100', 'star', 'perfect', 100],
  ['perfect500', 'star', 'perfect', 500],
  ['stars1000', 'stars', 'stars', 1000],
  ['stars5000', 'stars', 'stars', 5000],
  ['stars10000', 'stars', 'stars', 10000],
  ['unaided10', 'nohint', 'unaided', 10],
  ['unaided50', 'nohint', 'unaided', 50],
  ['unaided200', 'nohint', 'unaided', 200],
  ['daily1', 'calendar', 'dailies', 1],
  ['daily30', 'calendar', 'dailies', 30],
  ['daily100', 'calendar', 'dailies', 100],
  ['dailyPerfect', 'sun', 'dailyPerfect', 1],
  ['streak7', 'flame', 'streak', 7],
  ['streak30', 'flame', 'streak', 30],
  ['streak100', 'flame', 'streak', 100],
  ['streak365', 'flame', 'streak', 365],
  ['bonus100', 'search', 'bonus', 100],
  ['bonus1000', 'search', 'bonus', 1000],
  ['sweep', 'sweep', 'sweep', 1],
  ['sweep10', 'sweep', 'sweep', 10],
  ['words1000', 'book', 'words', 1000],
  ['words5000', 'book', 'words', 5000],
  ['bulbs100', 'bulb', 'bulbs', 100],
  ['rockets10', 'rocket', 'rockets', 10],
  ['rockets100', 'rocket', 'rockets', 100],
  ['lightning', 'bolt', 'lightning', 1],
  ['marathon', 'mountain', 'marathon', 1],
  ['hours10', 'clock', 'hours', 10],
  ['themes5', 'palette', 'themes', 5],
  ['themesAll', 'palette', 'themes', PREMIUM.length],
];

export const ACHIEVEMENTS = LIST.map(([id, icon, fact, need]) => ({
  id,
  // (looked up when shown, so they follow the language)
  get name() {
    return tr(`achv.${id}`);
  },
  /**
   * The line under the name saying how it's earned (looked up when shown, like
   * the name).
   */
  get about() {
    return tr(`achv.${id}.about`);
  },
  icon,
  fact,
  need,
}));

/**
 * The saved 'achievements', checked: { earned: { id: date earned }, events: {
 * name: count } } (events are things only a win can tell, like a 12-star
 * 8-letter level: Achievements.event).
 */
function state() {
  const s = Store.get('achievements', {});
  // v if it's a plain object, else an empty one (a damaged save can hold
  // anything)
  const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  // (anything damaged is dropped: an achievement is simply earned again)
  const earned = Object.fromEntries(
    Object.entries(obj(s?.earned)).filter(([, d]) => typeof d === 'string' && !Number.isNaN(Date.parse(d)))
  );
  const events = Object.fromEntries(
    Object.entries(obj(s?.events)).filter(([, n]) => Number.isFinite(n) && n > 0)
  );
  return { earned, events };
}

export const Achievements = {
  /** Earned ones: { id: ISO date }. */
  earned() {
    return state().earned;
  },

  /** [have, need] for each achievement id, for showing progress. */
  progress() {
    const f = facts();
    return Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, [Math.min(f[a.fact] || 0, a.need), a.need]]));
  },

  /** Note something that happened on a win (sweep, lightning, marathon). */
  event(name) {
    const s = state();
    s.events[name] = (s.events[name] || 0) + 1;
    Store.set('achievements', s);
  },

  /** Mark any newly reached; returns them (newest last), for the win card. */
  check() {
    const s = state();
    const f = facts();
    const now = new Date().toISOString();
    const fresh = [];
    for (const a of ACHIEVEMENTS) {
      if (s.earned[a.id] || (f[a.fact] || 0) < a.need) continue;
      s.earned[a.id] = now;
      fresh.push(a);
    }
    if (fresh.length) Store.set('achievements', s);
    return fresh;
  },
};
