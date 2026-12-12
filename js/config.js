// Lettersphere — game configuration.
// Shared by the game (browser) and tools/generate-levels.mjs (Node), so keep it
// free of browser-only globals.

export const CONFIG = {
  VERSION: '0.2.0',

  // Shortest word the game accepts (crossword answers and bonus words).
  MIN_WORD_LENGTH: 3,

  // Planned: raise the minimum word length on later levels.
  // Each entry applies from `fromLevel` onward. Not enforced in gameplay yet —
  // flip FEATURES.levelMinWordLength to true to turn it on.
  MIN_WORD_LENGTH_SCHEDULE: [
    { fromLevel: 1, min: 3 },
    // { fromLevel: 200, min: 4 },
  ],

  // How many letters are in the circle, by level.
  // Levels 1-500 are built. To add levels past the last built one, extend the
  // last entry or add new ones, then run tools/generate-levels.mjs.
  LETTER_SCHEDULE: [
    { fromLevel: 1, letters: 4 },
    { fromLevel: 5, letters: 5 },
    { fromLevel: 15, letters: 6 },
    { fromLevel: 51, letters: 7 },
    { fromLevel: 101, letters: 8 },
    { fromLevel: 161, letters: 9 },
    { fromLevel: 231, letters: 10 },
    { fromLevel: 311, letters: 11 },
    { fromLevel: 401, letters: 12 },
  ],

  MAX_LETTERS: 12,

  // ---- Stars ----
  // A level is worth up to 12 stars. Time sets the starting stars, then each
  // (non-free) hint takes one away.
  STARS: {
    MAX: 12,
    MIN: 0,
    HINT_PENALTY: 1,
    // Seconds for a 4-word level: under TIME_TIERS[0] = 12 stars, under
    // TIME_TIERS[1] = 11 stars ... under the last = 2 stars, slower = 1 star.
    // Levels with more words get proportionally more time (x words / 4),
    // rounded to 5 seconds.
    TIME_TIERS: [15, 20, 25, 30, 40, 50, 60, 75, 90, 120, 150],
    TIER_BASE_WORDS: 4,
  },

  // ---- Bonus word points ----
  // Each new bonus word = 1 point. This many points = 1 free hint
  // (a free hint costs no stars).
  POINTS_PER_FREE_HINT: 10,

  // Feature switches for things that have structure in place but aren't live yet.
  FEATURES: {
    audio: false,              // js/audio.js — plays audio/*.wav
    definitions: false,        // js/definitions.js — data/definitions/*.json
    dailyPuzzle: false,        // js/daily.js — data/daily/
    onlineLeaderboard: false,  // js/leaderboard.js
    levelMinWordLength: false, // MIN_WORD_LENGTH_SCHEDULE above
  },

  WIKTIONARY_URL: (word) => `https://en.wiktionary.org/wiki/${encodeURIComponent(word)}#English`,
};

export function letterCountForLevel(level) {
  let n = CONFIG.LETTER_SCHEDULE[0].letters;
  for (const s of CONFIG.LETTER_SCHEDULE) if (level >= s.fromLevel) n = s.letters;
  return n;
}

export function minWordLengthForLevel(level) {
  if (!CONFIG.FEATURES.levelMinWordLength) return CONFIG.MIN_WORD_LENGTH;
  let n = CONFIG.MIN_WORD_LENGTH;
  for (const s of CONFIG.MIN_WORD_LENGTH_SCHEDULE) if (level >= s.fromLevel) n = s.min;
  return n;
}

/** Time thresholds (ms) for a level, index 0 = max stars. */
export function starTiers(level) {
  const words = level?.words?.length || CONFIG.STARS.TIER_BASE_WORDS;
  const factor = Math.max(1, words / CONFIG.STARS.TIER_BASE_WORDS);
  return CONFIG.STARS.TIME_TIERS.map((s) => Math.max(5, Math.round((s * factor) / 5) * 5) * 1000);
}

/** Stars from time alone (before hint penalty). */
export function timeStars(level, timeMs) {
  const tiers = starTiers(level);
  const i = tiers.findIndex((t) => timeMs < t);
  return i === -1 ? CONFIG.STARS.MAX - tiers.length : CONFIG.STARS.MAX - i;
}

export function starsFor(level, timeMs, hints) {
  const S = CONFIG.STARS;
  return Math.max(S.MIN, timeStars(level, timeMs) - hints * S.HINT_PENALTY);
}
