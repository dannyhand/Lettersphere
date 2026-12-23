// Achievements: milestones earned by playing. Just for show (no tokens or
// hints). Most are worked out from what the game already keeps (scores, daily
// puzzles, stats, unlocked themes), so a player gets the ones they already
// deserve the first time this runs. A few depend on the puzzle itself at the
// moment it's won (every bonus word found, 12 stars on a big puzzle, a 12-letter
// level): those are recorded as they happen (Achievements.event).
//
// Saved under 'achievements' (in backups and cloud saves):
//   { earned: { id: ISO date }, events: { name: count } }

import { Store } from './storage.js';
import { Scores } from './scores.js';
import { Stats } from './progress.js';
import { Daily } from './daily.js';
import { Unlocks } from './unlocks.js';
import { PREMIUM } from './themes.js';
import { CONFIG } from './config.js';
import { tr } from './i18n.js';

// what each one measures, worked out once per check
function facts() {
  const all = Scores.all();
  let perfect = 0;
  let unaided = 0;
  for (const [key, list] of Object.entries(all)) {
    if (!Array.isArray(list) || !list.length) continue;
    if (Scores.bestStars(key) === CONFIG.STARS.MAX) perfect++;
    if (list.some((e) => !e.hints && !e.freeHints)) unaided++;
  }
  const s = Stats.get();
  const ev = state().events;
  return {
    levels: Scores.levelsDone(),
    stars: Scores.totalStars(),
    perfect,
    unaided,
    dailies: Daily.done().length,
    streak: Daily.best(),
    bonus: s.bonusFound,
    words: s.wordsFound,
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
  ['perfect1', 'star', 'perfect', 1],
  ['perfect25', 'star', 'perfect', 25],
  ['perfect100', 'star', 'perfect', 100],
  ['stars1000', 'stars', 'stars', 1000],
  ['stars5000', 'stars', 'stars', 5000],
  ['unaided10', 'nohint', 'unaided', 10],
  ['unaided50', 'nohint', 'unaided', 50],
  ['daily1', 'calendar', 'dailies', 1],
  ['streak7', 'flame', 'streak', 7],
  ['streak30', 'flame', 'streak', 30],
  ['streak100', 'flame', 'streak', 100],
  ['bonus100', 'search', 'bonus', 100],
  ['bonus1000', 'search', 'bonus', 1000],
  ['sweep', 'sweep', 'sweep', 1],
  ['words5000', 'book', 'words', 5000],
  ['lightning', 'bolt', 'lightning', 1],
  ['marathon', 'mountain', 'marathon', 1],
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
