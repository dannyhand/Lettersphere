// Lettersphere — game configuration.
// Shared by the game (browser) and tools/generate-levels.mjs (Node), so keep it
// free of browser-only globals.

export const CONFIG = {
  // Bump on every release: it busts caches for data files and installs a new
  // service worker (offline copy) for everyone.
  VERSION: '1.0.10',

  // Shortest word the game accepts (crossword answers and bonus words).
  MIN_WORD_LENGTH: 3,

  // Each puzzle's shortest crossword answer sets its minimum word length:
  // if a puzzle has no 3-letter answers, 3-letter words are "locked" (shown
  // with a lock bubble and not accepted as bonus words), and so on. See
  // lockedLengths() below. Daily puzzles (10 letters) use 5+ letter words only.

  // How many letters are in the circle, by level.
  // Levels 1-2000 are built (the last range's mix carries on past 401). To add
  // levels past the last built one, add packs with tools/generate-levels.mjs
  // (--from, --to, --pack), and extend TOKEN_LEVELS below.
  LETTER_SCHEDULE: [
    { fromLevel: 1, letters: 4 },
    { fromLevel: 5, letters: 5 },
    // From 15 on, each range is a mix of letter counts: every block of 20
    // levels from the range's start (15-34, 35-54...) has exactly the counts
    // in `mix` (one per level: 20 entries, 5% each), in a shuffled order
    // that's fixed by the level number, the same for everyone. A range's
    // last block can be cut short by the next range. `letters` is the most.
    { fromLevel: 15, letters: 6, mix: mix({ 5: 30, 6: 70 }) },
    { fromLevel: 51, letters: 7, mix: mix({ 5: 30, 6: 40, 7: 30 }) },
    { fromLevel: 101, letters: 8, mix: mix({ 5: 20, 6: 25, 7: 35, 8: 20 }) },
    { fromLevel: 161, letters: 9, mix: mix({ 5: 10, 6: 15, 7: 25, 8: 30, 9: 20 }) },
    { fromLevel: 231, letters: 10, mix: mix({ 5: 5, 6: 10, 7: 15, 8: 25, 9: 25, 10: 20 }) },
    { fromLevel: 311, letters: 11, mix: mix({ 6: 5, 7: 10, 8: 15, 9: 25, 10: 25, 11: 20 }) },
    { fromLevel: 401, letters: 12, mix: mix({ 7: 5, 8: 10, 9: 15, 10: 25, 11: 25, 12: 20 }) },
  ],

  MAX_LETTERS: 12, // longest word-list file (no puzzle has more letters)
  MAX_LEVEL_LETTERS: 12, // most letters a numbered level (or challenge level) can have

  // ---- Challenge levels ----
  // Some levels are built with 1 or 2 letters more than the most their range
  // has, as a surprise: 10 or 11 in the range that goes to 9. (Never more than
  // MAX_LEVEL_LETTERS: from level 401 on, that's what they have.) Which levels
  // is fixed by the level number (see challengeBump below), so every player
  // gets the same ones and the generator can add them to future packs too.
  // None before FROM_LEVEL, and the first MIN_INTO_TIER levels of each range
  // are always regular.
  CHALLENGE: {
    CHANCE: 0.05, // about 1 level in 20 after the start of a range
    FROM_LEVEL: 15, // levels 1-14 never are
    MIN_INTO_TIER: 6, // levels at the start of each range that are never challenges
    TWO_UP_CHANCE: 0.35, // chance a challenge is 2 letters over its range's most instead of 1
    SEED: 15, // (changing it moves which levels are challenges: their puzzles would need building again)
  },

  // ---- Stars ----
  // A level is worth up to 12 stars. Finishing time sets the starting stars,
  // then each (non-free) hint takes one away.
  STARS: {
    MAX: 12,
    MIN: 0,
    HINT_PENALTY: 1,
    // Seconds for a 4-letter, 4-word level: under TIME_TIERS[0] = 12 stars,
    // under TIME_TIERS[1] = 11 stars ... under the last = 2 stars, slower = 1.
    // (In % of the first: 120, 140, 160, 200, 240, 280, 340, 400, 500 and 600.)
    TIME_TIERS: [20, 24, 28, 32, 40, 48, 56, 68, 80, 100, 120],
    // The times grow with the size of the level itself (not its position), so
    // an 11-letter challenge level in the range that goes to 9 gets 11-letter times:
    //   x (words / TIER_BASE_WORDS) — more words, more time
    //   x (1 + PER_EXTRA_LETTER * (letters - 4)) — longer words are harder to spot
    TIER_BASE_WORDS: 4,
    PER_EXTRA_LETTER: 0.08,
    // Bigger puzzles get extra time on top of that, per number of letters:
    //   x LETTER_TIME[letters]. 5-6 letters +30%; 7-12 letters are set so a
    //   typical (median) puzzle's 12 stars is under 2:00 (7), 3:20 (8), 3:55
    //   (9), 5:15 (10), 6:10 (11) and 6:50 (12). (It was more before
    //   there were clues, which make a puzzle easier.) Daily Puzzles (10 letters)
    //   use DAILY_TIME instead (kept separate so it can be tuned on its own),
    //   set to match 10 letters: 12 stars under 5:15 on a typical day.
    //   Every other star time scales with it.
    LETTER_TIME: { 5: 1.3, 6: 1.3, 7: 2.11, 8: 3.02, 9: 3.02, 10: 3.55, 11: 3.66, 12: 3.55 },
    DAILY_TIME: 3.87,
  },

  // ---- Nudges ----
  // Seconds on a level without a word landing on the board (bonus words don't
  // count; hints and rockets start it over) before the wheel draws the start of
  // a word as a see-through line, by letters on the wheel. Then again after the
  // same time, for a different word. Free; Options → Nudges turns them off.
  NUDGE: {
    SECONDS: { 4: 20, 5: 35, 6: 50, 7: 60, 8: 70, 9: 70, 10: 80, 11: 80, 12: 90 },
    LETTERS: 4, // drawn, but always at least one short of the whole word
  },

  // ---- Free hints, rockets and pets ----
  // (A free hint costs no stars. Bonus words earn them as well, with points:
  // POINTS_PER_FREE_HINT, further down.)
  // Puzzles with this many letters or more have one light-bulb word: finding it
  // gives a free hint (once per level).
  BULB_MIN_LETTERS: 6,
  // ...and from this level on, 5-letter levels have one too (the mixed ranges
  // have plenty of them, so the early game keeps its free hints).
  BULB_5_FROM_LEVEL: 15,
  // ...and puzzles with this many words or more have a second one.
  BULB2_MIN_WORDS: 9,

  // Rockets (js/game.js): an item that shows the first letter of half the
  // level's words (every word, with the Mega Rockets perk), at the cost of a
  // hint (one star, and a hint on the leaderboard). Some levels carry one on a
  // square of a long word, the same square for everyone; finding that word wins
  // it (on a replay, beating the level again does). [word length, % of levels,
  // letters on the wheel: from, to]
  ROCKETS: [
    [6, 25, 6, 6],
    [7, 33, 7, 7],
    [8, 33, 8, 8],
    [9, 33, 9, 9],
    [10, 33, 10, 99],
    [11, 40, 11, 12],
    [12, 50, 12, 12],
  ],
  // With none left, a rocket costs this many free hints.
  ROCKET_PRICE: 10,
  // Replays only: each rocket won at the end has this chance of being a dud
  // (no rocket), which the win card offers to repair for ROCKET_REPAIR_PRICE free hints.
  ROCKET_DUD_CHANCE: 0.75,
  ROCKET_REPAIR_PRICE: 5,
  // Letters a rocket showed stay on that level for good (restarts and replays
  // too). Each later attempt counts each rocket as a hint (a star) again,
  // unless the player trades this many free hints per rocket when it starts.
  ROCKET_CARRY_PRICE: 5,

  // Pets (js/pets.js). The chance that a win finds one, by the win's stars:
  // [at least this many stars, chance].
  PET_CHANCE: [
    [12, 0.1],
    [10, 0.07],
    [7, 0.05],
    [0, 0.03],
  ],
  // Each Star Rank earned makes that chance this much greater (12 stars: 10%
  // with no rank, 16.5% with all 13).
  PET_RANK_BONUS: 0.05,
  // A replay that beats the player's best stars counts like a new win. One
  // that doesn't has this chance, if it has at least this many stars; else none.
  PET_REPLAY_CHANCE: 0.005,
  PET_REPLAY_STARS: 7,
  // After this many wins in a row with no pet, the next one always finds one.
  PET_SURE_AFTER: 24,
  // Hearts: every pet that's out gets one for a win (replays as above: only the
  // ones that beat the player's best), and a pet found again gets this many.
  PET_AGAIN_HEARTS: 5,
  // What a pet earns with them: [hearts, what]. The hat, eyes (glasses), scarf
  // and ride can then be used by every pet; a trick is the pet's own.
  PET_REWARDS: [
    [5, 'hat'],
    [15, 'trick'],
    [30, 'eyes'],
    [45, 'trick'],
    [60, 'scarf'],
    [85, 'trick'],
    [100, 'ride'],
  ],

  // Google Play Games: the project ID from Play Console (Play Games Services →
  // Configuration), a number of about 12 digits. The Android build puts it in
  // the app; while it's empty, saves through Play Games stay off
  // (docs/game-saves.md).
  PLAY_GAMES_PROJECT_ID: '198572105140',

  // A brand-new player starts with these, to try them out (given once: `starter` in js/app.js).
  STARTER_FREE_HINTS: 5,
  STARTER_ROCKETS: 2,

  // Longest player name (characters). Longer saved names (from before, or a
  // backup) are cut to this wherever they're shown or saved with a score.
  MAX_NAME: 12,

  // Tokens (js/unlocks.js): one for completing each of these numbers of levels
  // (149 in all: 3, then every 5 up to 80, every 10 up to 200 and every 15 up to
  // 2000). They unlock the extra themes (1 each) and perks: 82 + 18 = 100 (Theme
  // Shuffle is free), so a player who earns them all has 49 spare for now.
  // Players who are already past a newly added number get its token the next
  // time the game starts (Unlocks.sync), and the leaderboard notices the change
  // by itself (syncTokenLevels). A number taken out takes no token back. (They're
  // written out one by one because the server reads them from this file.)
  TOKEN_LEVELS: [
    3, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 90, 100, 110, 120, 130, 140, 150, 160,
    170, 180, 190, 200, 215, 230, 245, 260, 275, 290, 305, 320, 335, 350, 365, 380, 395, 410, 425, 440, 455,
    470, 485, 500, 515, 530, 545, 560, 575, 590, 605, 620, 635, 650, 665, 680, 695, 710, 725, 740, 755, 770,
    785, 800, 815, 830, 845, 860, 875, 890, 905, 920, 935, 950, 965, 980, 995, 1010, 1025, 1040, 1055, 1070,
    1085, 1100, 1115, 1130, 1145, 1160, 1175, 1190, 1205, 1220, 1235, 1250, 1265, 1280, 1295, 1310, 1325,
    1340, 1355, 1370, 1385, 1400, 1415, 1430, 1445, 1460, 1475, 1490, 1505, 1520, 1535, 1550, 1565, 1580,
    1595, 1610, 1625, 1640, 1655, 1670, 1685, 1700, 1715, 1730, 1745, 1760, 1775, 1790, 1805, 1820, 1835,
    1850, 1865, 1880, 1895, 1910, 1925, 1940, 1955, 1970, 1985, 2000,
  ],
  // Typed into the Player ID box in Options, for testing: debug mode on/off
  // (1000 tokens), and pet debug mode on/off (every pet, with everything they
  // earn). Either can be on without the other. Not 10 digits, so they can never
  // be a real player ID.
  DEBUG_CODE: '8675309',
  PET_DEBUG_CODE: '937',

  // Points for a free hint: 10 until the player reaches level 15, then 25, on
  // levels (new or replayed); Daily Puzzles always take 25. On levels it
  // depends only on how far the player has got, never on the level, so moving
  // from a replay to a new level can't turn saved-up points into free hints at
  // once. See pointsPerFreeHint() below.
  POINTS_PER_FREE_HINT: 10,
  POINTS_PER_FREE_HINT_FROM_LEVEL: 15,
  POINTS_PER_FREE_HINT_LATER: 25,
  // A new bonus word is worth 1 point, or a quarter of one if it has only 3
  // letters (four make a point). On a replay of a puzzle already won, a longer
  // word is worth half a point (no farming old levels). See bonusPoints() below.
  BONUS_POINTS_SHORT: 0.25,
  BONUS_POINTS_REPLAY: 0.5,
  // The share of a puzzle's bonus words the Clean Sweep achievements ask for
  // (their texts in js/i18n/ say it too: achv.sweep.about, achv.sweep10.about).
  SWEEP_SHARE: 0.2,

  // Danny's other games: the small card on the main menu opens it (js/menu-card.js)
  GAMES_URL: 'https://atmos.cards/',
  // ...and in the store apps, where it can't: that page leads to others with donation links, which
  // Google Play doesn't allow. Empty = no card there. Once Atmospheric Solitaire is on Google Play,
  // its page there goes here (and the card needs a text of its own: menu.moreGames names atmos.cards).
  GAMES_URL_STORE: '',
  // Where players can write to (the feedback card in the game; the privacy policy has it too)
  EMAIL: 'Lettersphere@moist.biz',

  // Feature switches for things that have structure in place but aren't live yet.
  // Donations: buttons on the Support card in Options. Empty = no Support card.
  // The Google Play build must leave them out (Play doesn't allow payment links
  // outside its own billing), and sells in-app purchases instead: the release
  // workflow sets PLAY_STORE_BUILD to true for the .aab it makes for Play. An
  // iOS app is always a store build (Native.platform 'ios').
  PLAY_STORE_BUILD: false,
  // (two to a row, in this order)
  DONATE_LINKS: [
    { label: 'PayPal', url: 'https://paypal.me/dannyhand' },
    { label: 'Cash App', url: 'https://cash.app/$dannyhandjr' },
    { label: 'Ko-fi', url: 'https://ko-fi.com/dannyhand' },
    { label: 'GitHub Sponsors', url: 'https://github.com/sponsors/dannyhand' },
  ],

  // In-app purchases (js/purchases.js), sold only in the store apps (the
  // Google Play build and an iOS app). The ids are the product ids made in
  // Google Play Console and App Store Connect (docs/in-app-purchases.md);
  // prices are set there. `pack`: bought once, unlocks every token theme and
  // perk; the others give free hints and rockets each time. Each has a name
  // and a line of text (shop.name.<id>, shop.about.<id> in js/i18n/) and a
  // picture (SHOP_ART in js/app.js). The Shop works out the bigger pack's
  // "+25% BONUS!" from these amounts and the store's prices (packBonus() in
  // js/app.js), so it stays true when either changes. The amounts are also in
  // each product's description in the stores: change those too.
  STORE_PRODUCTS: {
    unlock_everything: { pack: true },
    hints_small: { freeHints: 200, rockets: 20 },
    hints_large: { freeHints: 500, rockets: 50 },
  },

  // Where a new version is got (js/updates.js updateStore): the GitHub
  // release page (the APK and web zip) for the website and this Android app;
  // Google Play for the Google Play build (PLAY_STORE_BUILD); the App Store
  // for an iOS app. Fill in APP_STORE_URL once there's an iOS version.
  PLAY_STORE_URL: 'https://play.google.com/store/apps/details?id=us.dannyhand.lettersphere',
  APP_STORE_URL: '',

  // The Android app's leaderboard server (the websites use their own api/ folder).
  LEADERBOARD_APP_URL: 'https://lettersphere.net/api/leaderboard.php',
  // ...and its cloud save (js/cloud.js)
  CLOUD_APP_URL: 'https://lettersphere.net/api/cloud.php',
  // The privacy policy (privacy/index.html); the app opens the website's copy
  PRIVACY_URL: 'https://lettersphere.net/privacy/',

  FEATURES: {
    audio: false, // js/audio.js — plays audio/*.wav
    definitions: true, // js/definitions.js — data/definitions/*.json
    dailyPuzzle: true, // js/daily.js — data/daily/daily.json
    onlineLeaderboard: true, // js/leaderboard.js + api/leaderboard.php on the server
    cloudSave: true, // js/cloud.js + api/cloud.php on the server
    gameSaves: true, // js/game-saves.js — Google Play Games / Game Center saves, in an app that has the GameSaves plugin (docs/game-saves.md)
  },

  // (a function: the word goes in the address, made safe for a URL; "#English"
  // jumps to that section of the page)
  WIKTIONARY_URL: (word) => `https://en.wiktionary.org/wiki/${encodeURIComponent(word)}#English`,
};

/**
 * A range's mix from percentages ({ 5: 30, 6: 70 }: 30% five-letter levels):
 * the 20 counts for one block of 20 levels (each 5%), smallest first.
 */
function mix(percent) {
  const out = [];
  for (const [n, pct] of Object.entries(percent)) for (let i = 0; i < pct / 5; i++) out.push(+n);
  if (out.length !== 20) throw new Error(`a mix must add up to 100%: ${JSON.stringify(percent)}`);
  return out;
}

/** The schedule entry (tier) a level belongs to. */
export function tierForLevel(level) {
  let tier = CONFIG.LETTER_SCHEDULE[0];
  for (const s of CONFIG.LETTER_SCHEDULE) if (level >= s.fromLevel) tier = s;
  return tier;
}

/**
 * How many letters a level has: its tier's count, or for a mixed tier, one from
 * the mix (shuffled per block, the same for everyone).
 */
export function letterCountForLevel(level) {
  const tier = tierForLevel(level);
  if (!tier.mix) return tier.letters;
  // Shuffle the mix once per block of mix.length levels (same result every
  // time; each range and block shuffled differently).
  const size = tier.mix.length;
  const block = Math.floor((level - tier.fromLevel) / size);
  const start = tier.fromLevel + block * size;
  // a range's last block, cut short by the next range: its counts in the
  // same proportions (largest remainders), so the range keeps its percentages
  const next = CONFIG.LETTER_SCHEDULE.find((s) => s.fromLevel > tier.fromLevel)?.fromLevel ?? Infinity;
  const order = next - start < size ? apportion(tier.mix, next - start) : tier.mix.slice();
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(hash01(block * 31 + i, 4242 + tier.fromLevel) * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order[level - start];
}

/** `k` of a mix's counts, each count in proportion to how often it's in the mix (largest remainder). */
function apportion(mixList, k) {
  const counts = {};
  for (const n of mixList) counts[n] = (counts[n] || 0) + 1;
  const shares = Object.entries(counts).map(([n, c]) => {
    const exact = (c * k) / mixList.length;
    return { n: +n, take: Math.floor(exact), rest: exact - Math.floor(exact) };
  });
  let left = k - shares.reduce((a, s) => a + s.take, 0);
  for (const s of [...shares].sort((a, b) => b.rest - a.rest || a.n - b.n)) if (left-- > 0) s.take++;
  return shares.flatMap((s) => Array(s.take).fill(s.n));
}

/** Shortest word that counts in this puzzle = its shortest crossword answer (at least 3). */
export function minWordLength(level) {
  const lengths = (level?.words || []).map((w) => w.word.length);
  return Math.max(CONFIG.MIN_WORD_LENGTH, lengths.length ? Math.min(...lengths) : CONFIG.MIN_WORD_LENGTH);
}

/** Word lengths that don't count in this puzzle, e.g. [3, 4] for a 5+ puzzle. */
export function lockedLengths(level) {
  const out = [];
  for (let n = CONFIG.MIN_WORD_LENGTH; n < minWordLength(level); n++) out.push(n);
  return out;
}

/**
 * Points a new bonus word is worth toward a free hint (it still counts as one
 * word everywhere else); `replay` = the puzzle has been won before.
 */
export function bonusPoints(word, replay = false) {
  if (word.length <= 3) return CONFIG.BONUS_POINTS_SHORT;
  return replay ? CONFIG.BONUS_POINTS_REPLAY : 1;
}

/**
 * Points per free hint: on a level, by the furthest level the player has
 * reached (levelReached() in js/progress.js), whichever level this is; on a
 * Daily Puzzle (`daily`), always the later number.
 */
export function pointsPerFreeHint(reached, daily = false) {
  return daily || reached >= CONFIG.POINTS_PER_FREE_HINT_FROM_LEVEL
    ? CONFIG.POINTS_PER_FREE_HINT_LATER
    : CONFIG.POINTS_PER_FREE_HINT;
}

/**
 * Time thresholds (ms) for a level, index 0 = max stars. Rounded to 5 s, and each at least 5 s after the one
 * before it: on the smallest levels two would be the same otherwise, and one count of stars out of reach.
 * (The server works them out the same way: timeStars() in api/leaderboard.php.)
 */
export function starTiers(level) {
  const S = CONFIG.STARS;
  const words = level?.words?.length || S.TIER_BASE_WORDS;
  const letters = level?.letters?.length || 4;
  const factor =
    Math.max(1, words / S.TIER_BASE_WORDS) *
    (1 + S.PER_EXTRA_LETTER * Math.max(0, letters - 4)) *
    (level?.daily ? S.DAILY_TIME : S.LETTER_TIME[letters] || 1);
  let before = 0;
  return S.TIME_TIERS.map((sec) => {
    // (this one's time, but never less than 5 s after the last)
    before = Math.max(before + 5, Math.round((sec * factor) / 5) * 5);
    return before * 1000;
  });
}

/**
 * How many letters a challenge level has on top of what its range's mix would
 * have given it (0: it isn't a challenge level). It has 1 or 2 more than the
 * most in its range, whatever its own share of the mix: when they were added
 * to that instead, a 5-letter level among 9-letter ones became a "challenge"
 * of 6. Pure function of the level number, so it never changes between players
 * or runs.
 */
export function challengeBump(level) {
  const C = CONFIG.CHALLENGE;
  if (level < C.FROM_LEVEL) return 0;
  const tier = tierForLevel(level);
  if (level - tier.fromLevel < C.MIN_INTO_TIER) return 0;
  // (one that already has the most letters there can be has nowhere to go)
  const n = letterCountForLevel(level);
  if (n >= CONFIG.MAX_LEVEL_LETTERS) return 0;
  // never two challenges in a row
  if (level > 1 && rollChallenge(level - 1)) return 0;
  if (!rollChallenge(level)) return 0;
  const over = hash01(level, C.SEED + 1) < C.TWO_UP_CHANCE ? 2 : 1;
  return Math.min(tier.letters + over, CONFIG.MAX_LEVEL_LETTERS) - n;
}

// A number from 0 to 1 (never 1 itself) worked out from a level number, always the same one (no
// Math.random). Another `salt` gives another, unrelated number for the same level.
function hash01(n, salt) {
  let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(salt, 0xc2b2ae35);
  h ^= h >>> 13;
  h = Math.imul(h, 0x27d4eb2f);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/**
 * Does this level's own draw (a fixed hash) make it a challenge? True for about
 * CONFIG.CHALLENGE.CHANCE of them; challengeBump, which asks, has the other rules a challenge level
 * must pass.
 */
function rollChallenge(level) {
  return hash01(level, CONFIG.CHALLENGE.SEED) < CONFIG.CHALLENGE.CHANCE;
}

/** Stars from time alone (before hint penalty). */
export function timeStars(level, timeMs) {
  const tiers = starTiers(level);
  const i = tiers.findIndex((t) => timeMs < t);
  return i === -1 ? CONFIG.STARS.MAX - tiers.length : CONFIG.STARS.MAX - i;
}

/** A level's stars: its time stars, minus HINT_PENALTY per hint (never under MIN). Free hints don't count. */
export function starsFor(level, timeMs, hints) {
  const S = CONFIG.STARS;
  return Math.max(S.MIN, timeStars(level, timeMs) - hints * S.HINT_PENALTY);
}
