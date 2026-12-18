// Online leaderboard (api/leaderboard.php on the server).
//
// - A finished level is sent straight away, only if the game is online then:
//   nothing is saved up to send later. Local scores are always kept anyway.
// - Scores belong to the player ID (Options), but only names are ever shown.
//   The server never sends IDs back; the player's own rows come marked "me".
// - The websites call their own copy of the script (api/leaderboard.php next
//   to index.html), so dannyhand.us/lettersphere and lettersphere.net both work
//   without any address in the code. The Android app has no server of its own,
//   so it calls CONFIG.LEADERBOARD_APP_URL.
import { CONFIG } from './config.js';
import { Store } from './storage.js';
import { Native } from './native.js';
import { playerId } from './progress.js';
import { isNameBlocked } from './name-filter.js';
import { themeCode } from './themes.js';
import { Shuffle } from './shuffle.js';

const URL_ = Native.isApp ? CONFIG.LEADERBOARD_APP_URL : 'api/leaderboard.php';

const TIMEOUT_MS = 8000;
const MAX_TIME_MS = 30 * 24 * 3600 * 1000; // the server's limit

/** The name shown on the leaderboard (same rules as the menu: 12 characters, filtered). */
function shownName() {
  const name = Store.get('playerName', '')
    .trim()
    .slice(0, CONFIG.MAX_NAME)
    // an emoji cut in half at the 12th character would make the request invalid
    .replace(/[\uD800-\uDBFF]$/, '');
  return name && !isNameBlocked(name) ? name : 'Player';
}

/** POST `body` (plus this device's player ID) to the leaderboard; the reply's JSON, or throws (offline, a timeout, an error from the server). */
async function call(body) {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), TIMEOUT_MS);
  try {
    // Sent as text/plain: a "simple" request, so the app doesn't need a CORS preflight.
    const r = await fetch(URL_, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify({ ...body, id: playerId() }),
      cache: 'no-store',
      signal: stop.signal,
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(data.error || `HTTP ${r.status}`);
    return data;
  } finally {
    clearTimeout(timer);
  }
}

// The last score being sent: opening the Scores page right after a win waits
// for it, so the new score is already in the list.
let sending = Promise.resolve();

/** A real leaderboard reply (a server without PHP sends the script back as text). */
function checked(data) {
  if (!Array.isArray(data.top) || !Array.isArray(data.mine)) throw new Error('bad reply');
  return data;
}

export const Leaderboard = {
  /** Is the online leaderboard in this build (CONFIG.FEATURES.onlineLeaderboard)? Everything here does nothing (or throws 'off') without it. */
  get enabled() {
    return CONFIG.FEATURES.onlineLeaderboard;
  },

  /**
   * Send a finished level (level key: "12" or "daily-2026-12-13") and the
   * player's totals ({ stars, levels, highest }). Online only, no retry.
   */
  async submit(level, entry, totals = null) {
    if (!this.enabled || navigator.onLine === false) return false;
    const sent = call({
      action: 'submit',
      level: String(level),
      name: shownName(),
      stars: entry.stars ?? 0,
      timeMs: Math.min(Math.max(0, Math.round(entry.timeMs) || 0), MAX_TIME_MS),
      // all hints used, free ones too: they count for the leaderboard's order
      // (stars, then time, then hints), though only paid ones cost stars
      hints: (entry.hints || 0) + (entry.freeHints || 0),
      freeHints: entry.freeHints || 0, // the free ones among them (Global Stats counts them apart)
      // rockets found, bought and used on this play (Global Stats); rockets used are among the hints
      freeHintsFound: entry.freeHintsFound || 0, // earned on this play (bulbs, bonus points)
      rocketsFound: entry.rocketsFound || 0,
      rocketsBought: entry.rocketsBought || 0,
      rocketsUsed: entry.rocketsUsed || 0,
      megaRocketsUsed: entry.megaRocketsUsed || 0, // among them: with the Mega Rockets perk
      bonus: entry.bonus || 0,
      theme: themeCode(Shuffle.active()), // the theme on screen (Theme Shuffle's, if on); kept with the score, not shown
      // the Stars leaderboard: this device's stars and levels on the numbered levels
      ...(totals && { totalStars: totals.stars, levelsDone: totals.levels, highestLevel: totals.highest }),
    }).then(
      () => true,
      () => false
    );
    sending = sent;
    return sent;
  },

  /**
   * The level's top 25 (one score per player) and this player's own score and
   * rank, for `period`: "day" (today, UTC), "week" (from Monday, UTC) or "all".
   * Resolves to { top, mine, players }; rejects when offline or unreachable.
   */
  async top(level, period = 'all') {
    if (!this.enabled) throw new Error('off');
    if (navigator.onLine === false) throw new Error('offline');
    await sending;
    // the name goes along so a rename shows straight away, without a new win
    return checked(await call({ action: 'top', level: String(level), period, name: shownName() }));
  },

  /**
   * Show the player's current name on the leaderboards now (after a rename),
   * not only at their next win or visit to Scores. Fire and forget: the server
   * renames a player it already knows whenever a read carries the name.
   */
  rename() {
    if (!this.enabled || navigator.onLine === false) return;
    sending.then(() => call({ action: 'stars', offset: 0, name: shownName() })).catch(() => {});
  },

  /**
   * Global Stats: { periods: { day, week, month, all: { players, nameless, beaten,
   * scores, perfect, hints, free_hints, tokens, theme } }, themes: { code:
   * scores }, at }. Rejects when offline or unreachable.
   */
  /**
   * { events, boosts }: the events on today (the server's date) this player
   * hasn't had yet ([{ id, message, icon, freeHints, rockets, theme, ... }]),
   * and what every event on today does to play (js/boosts.js). Rejects when
   * offline or unreachable.
   */
  async events() {
    if (!this.enabled) throw new Error('off');
    if (navigator.onLine === false) throw new Error('offline');
    const data = await call({ action: 'events' });
    if (!Array.isArray(data.events)) throw new Error('bad reply');
    return { events: data.events, boosts: Array.isArray(data.boosts) ? data.boosts : [] };
  },

  /**
   * The moderation page's changes to the word list: { remove: [...], add: [...] }.
   * Rejects when offline or unreachable.
   */
  async wordChanges() {
    if (!this.enabled) throw new Error('off');
    if (navigator.onLine === false) throw new Error('offline');
    const data = await call({ action: 'words' });
    if (!Array.isArray(data.remove) || !Array.isArray(data.add)) throw new Error('bad reply');
    return data;
  },

  /** Tell the server an event was shown (and its gift given), so it isn't sent again. */
  async claimEvent(id) {
    if (!this.enabled || navigator.onLine === false) return false;
    return call({ action: 'claim', event: id }).then(
      () => true,
      () => false
    );
  },

  async global() {
    if (!this.enabled) throw new Error('off');
    if (navigator.onLine === false) throw new Error('offline');
    await sending;
    const data = await call({ action: 'global' });
    if (!data.periods?.all || typeof data.themes !== 'object') throw new Error('bad reply');
    return data;
  },

  /** Most stars on the numbered levels (in `period`, as for top()): 25 places from `offset` (up to 500), plus this player's. */
  async stars(offset = 0, period = 'all') {
    if (!this.enabled) throw new Error('off');
    if (navigator.onLine === false) throw new Error('offline');
    await sending;
    return checked(await call({ action: 'stars', offset, period, name: shownName() }));
  },
};
