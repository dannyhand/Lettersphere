// Puzzle of the Day — structure only.
//
// Turn on with CONFIG.FEATURES.dailyPuzzle. A day's puzzle is read from
// data/daily/YYYY-MM-DD.json (same shape as one level in a level pack, with
// "level" set to the date string). If no file exists for today, a puzzle is
// picked from the built levels using the date as a seed, so every player gets
// the same one. Daily scores are stored separately from level scores.
import { CONFIG } from './config.js';
import { Levels } from './levels.js';

export function todayKey(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function hash(str) {
  let h = 2166136261;
  for (const ch of str) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}

export const Daily = {
  get enabled() {
    return CONFIG.FEATURES.dailyPuzzle;
  },

  async getPuzzle(key = todayKey()) {
    try {
      const r = await fetch(`data/daily/${key}.json`);
      if (r.ok) return { ...(await r.json()), daily: key };
    } catch {
      /* fall through */
    }
    const total = Levels.total();
    const n = (hash(key) % total) + 1;
    const lvl = await Levels.get(n);
    return { ...lvl, daily: key };
  },

  scoreKey(key = todayKey()) {
    return `daily-${key}`;
  },
};
