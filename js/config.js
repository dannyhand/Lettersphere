// Lettersphere — game configuration.
// Shared by the game (browser) and tools/generate-levels.mjs (Node), so keep it
// free of browser-only globals.

export const CONFIG = {
  VERSION: '0.1.0',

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
  // Levels 1-50 are built (4, 5 and 6 letters). The 7-12 letter entries are the
  // plan for later packs; change `fromLevel` values freely before building them.
  LETTER_SCHEDULE: [
    { fromLevel: 1, letters: 4 },
    { fromLevel: 5, letters: 5 },
    { fromLevel: 15, letters: 6 },
    { fromLevel: 51, letters: 7 },
    { fromLevel: 81, letters: 8 },
    { fromLevel: 111, letters: 9 },
    { fromLevel: 141, letters: 10 },
    { fromLevel: 171, letters: 11 },
    { fromLevel: 201, letters: 12 },
  ],

  MAX_LETTERS: 12,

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
