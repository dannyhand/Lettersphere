// Online leaderboard (api/leaderboard.php on the server).
//
// - A finished level is sent straight away. If the game is offline (or the
//   server can't be reached), the score waits on this device (the "outbox")
//   and goes out, oldest first, once the game is back online: at start, when
//   the connection comes back, when the game is opened again, and before the
//   next score. Each one carries
//   when it was played, so it lands in the right Today / This week (or none,
//   once that's over). Local scores are always kept anyway.
// - Scores belong to the player ID (Options), but only names are ever shown.
//   The server never sends IDs back; the player's own rows come marked "me".
// - The websites call their own copy of the script (api/leaderboard.php next
//   to index.html), so the site and its beta both work without any address in
//   the code. The apps have no server of their own, so they call
//   CONFIG.LEADERBOARD_APP_URL.
import { CONFIG } from './config.js';
import { Store } from './storage.js';
import { Native, placeName } from './native.js';
import { playerId } from './progress.js';
import { isNameBlocked } from './name-filter.js';
import { themeCode } from './themes.js';
import { Shuffle } from './shuffle.js';

const URL_ = Native.isApp ? CONFIG.LEADERBOARD_APP_URL : 'api/leaderboard.php';

const TIMEOUT_MS = 8000;
const MAX_TIME_MS = 30 * 24 * 3600 * 1000; // the server's limit
const OUTBOX = 'scoreOutbox';
// Scores waiting to be sent, at most (the oldest go first). Not in backups or
// cloud saves (js/progress.js): they belong to this device, and sending them
// again from another would count the plays twice in Global Stats.
const OUTBOX_MAX = 300;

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
    if (!r.ok) throw Object.assign(new Error(data.error || `HTTP ${r.status}`), { status: r.status });
    return data;
  } finally {
    clearTimeout(timer);
  }
}

// The last score being sent: opening the Scores page right after a win waits
// for it (up to waitForSend()), so the new score is already in the list.
let sending = Promise.resolve();

/** Wait for the score being sent, but no longer than one request's timeout (a long backlog keeps going in the background). */
const waitForSend = () => Promise.race([sending, new Promise((ok) => setTimeout(ok, TIMEOUT_MS))]);

/**
 * Was a score turned down for good? The server said no (a bad score, or one
 * the cheat check stopped): sending it again won't change that. Anything else
 * (offline, a timeout, the server busy or down, too many at once) is worth
 * another try later.
 */
const refused = (err) => err?.status >= 400 && err.status < 500 && err.status !== 408 && err.status !== 429;

// ---------------- the outbox ----------------
// Saved in localStorage, so it survives closing the game.

/**
 * Does this look like a score waiting to be sent: an object with a level key
 * and the time it was played? (the outbox comes from storage, so it's checked)
 */
const isScore = (s) =>
  s && typeof s === 'object' && typeof s.level === 'string' && Number.isFinite(s.playedAt);

/** The scores waiting to be sent, oldest first. Anything that isn't a score is left out. */
const outbox = () => Store.get(OUTBOX, []).filter(isScore);

/** Keep the waiting list. */
const saveOutbox = (list) => Store.set(OUTBOX, list);

/** A name for one waiting score: its level and the moment it was played ("12@1766443200000"). */
const keyOf = (s) => `${s.level}@${s.playedAt}`;
// Scores submit() is waiting on (by keyOf), and which of them the server took.
const waitingOn = new Set();
const accepted = new Set();

// Sending the outbox: one run at a time in this page, and (with Web Locks)
// one at a time across pages, so two open tabs don't send the same score twice.
let flushing = null;
let retryTimer = 0;
// At most this many scores per run, then a pause: the server takes 120 per 10
// minutes from each address (RATE_LIMIT in api/leaderboard.php), and everyone
// on the same network (a school, a family) shares that.
const PER_RUN = 40;
const PAUSE_MS = 5 * 60 * 1000;

/** Send waiting scores, oldest first, until one can't get through. Resolves when done. */
async function sendWaiting() {
  for (let n = 0; n < PER_RUN; n++) {
    const score = outbox()[0];
    if (!score) return;
    if (navigator.onLine === false) return;
    try {
      // the name as it is now (a rename since is shown either way), and how long
      // ago it was played (in seconds: the server works out when, by its own
      // clock, so a phone with its clock set wrong doesn't matter)
      const { playedAt, ...rest } = score;
      await call({
        ...rest,
        action: 'submit',
        name: shownName(),
        playedAgo: Math.max(0, Math.round((Date.now() - playedAt) / 1000)),
      });
      if (waitingOn.has(keyOf(score))) accepted.add(keyOf(score));
    } catch (err) {
      if (!refused(err)) return; // try again later
    }
    // sent (or turned down for good): off the list. Read again, as a new score
    // may have been added (here or in another tab) while this one was on its way.
    saveOutbox(outbox().filter((s) => keyOf(s) !== keyOf(score)));
  }
  // more than one run's worth: the rest a little later
  clearTimeout(retryTimer);
  retryTimer = setTimeout(() => Leaderboard.flush(), PAUSE_MS);
}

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
   * player's totals ({ stars, levels, highest }). Offline, or if the server
   * can't be reached, it waits in the outbox to be sent later (flush()).
   * Resolves to true once it's on the leaderboard.
   */
  async submit(level, entry, totals = null) {
    if (!this.enabled) return false;
    const score = {
      level: String(level),
      playedAt: Date.now(), // when it was played: the server puts it in that day's and week's lists
      stars: entry.stars ?? 0,
      timeMs: Math.min(Math.max(0, Math.round(entry.timeMs) || 0), MAX_TIME_MS),
      // all hints used, free ones too: they count for the leaderboard's order
      // (stars, then hints, then time), though only paid ones cost stars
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
      device: placeName(), // the app or website it was played on (only the moderation page shows it)
      shuffle: !!Shuffle.shuffled(), // Theme Shuffle chose it: Theme Stats counts it as Theme Shuffle, not as that theme
      // the Stars leaderboard: this device's stars and levels on the numbered levels
      ...(totals && { totalStars: totals.stars, levelsDone: totals.levels, highestLevel: totals.highest }),
    };
    // after any older ones, so they go out in the order they were played
    saveOutbox([...outbox(), score].slice(-OUTBOX_MAX));
    waitingOn.add(keyOf(score));
    const sent = this.flush().then(() => {
      waitingOn.delete(keyOf(score));
      return accepted.delete(keyOf(score));
    });
    sending = sent;
    return sent;
  },

  /** How many scores are waiting on this device to be sent. */
  waiting() {
    return outbox().length;
  },

  /**
   * Send the scores waiting in the outbox, oldest first. Stops at the first
   * one that can't get through (it's tried again next time: at start, when
   * the connection comes back, the game is opened again, before the next
   * score). One run at a time, PER_RUN scores at most (then a pause).
   */
  flush() {
    if (!this.enabled || navigator.onLine === false || !outbox().length) return flushing || Promise.resolve();
    if (flushing) return flushing;
    // one run of sending; an error just ends it (what's left waits for the
    // next run)
    const run = () => sendWaiting().catch(() => {});
    flushing = (
      navigator.locks ? navigator.locks.request('lettersphere-score-outbox', run).catch(run) : run()
    ).finally(() => (flushing = null));
    return flushing;
  },

  /** Send waiting scores at start, whenever the connection comes back, and when the game is opened again (once, at boot). */
  start() {
    if (!this.enabled) return;
    addEventListener('online', () => this.flush());
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') this.flush();
    });
    this.flush();
  },

  /**
   * The level's top 25 (one score per player) and this player's own score and
   * rank, for `period`: "day" (today, UTC), "week" (from Monday, UTC) or "all".
   * Resolves to { top, mine, players }; rejects when offline or unreachable.
   */
  async top(level, period = 'all') {
    if (!this.enabled) throw new Error('off');
    if (navigator.onLine === false) throw new Error('offline');
    await waitForSend();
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
    waitForSend()
      .then(() => call({ action: 'stars', offset: 0, name: shownName() }))
      .catch(() => {});
  },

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
   * The moderation page's changes to the word list: { remove: [...], add: [...], defs, titles }:
   * the words taken out, the words put in, and what those mean (js/dictionary.js: readChanges).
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

  /**
   * Send a player's message, or their report of a word or clue (js/feedback.js has what's in it, and
   * keeps it until this resolves to true). True: the server has it, or has said that it never will
   * (422). False: worth another try later. (Any other no is that too: a server that's a version
   * behind doesn't know about feedback yet.)
   */
  async feedback(message) {
    if (!this.enabled || navigator.onLine === false) return false;
    return call({ ...message, action: 'feedback', name: shownName() }).then(
      () => true,
      (err) => err?.status === 422
    );
  },

  /**
   * Global Stats: { periods, themes, at }. periods: { day, week, month, all }, each with its
   * players, nameless, beaten, scores, perfect, hints, free_hints, tokens and theme (the code of
   * the most picked one), and the free hints and rockets found, bought and used. themes: the same
   * four, each with its scores per theme: { code: scores, shuffle: scores }. Waits first for a
   * score that's being sent (for one request's timeout at most), so a win a moment ago is counted.
   * Rejects when offline or unreachable.
   */
  async global() {
    if (!this.enabled) throw new Error('off');
    if (navigator.onLine === false) throw new Error('offline');
    await waitForSend();
    const data = await call({ action: 'global' });
    if (!data.periods?.all || typeof data.themes !== 'object') throw new Error('bad reply');
    return data;
  },

  /** Most stars on the numbered levels (in `period`, as for top()): 25 places from `offset` (up to 500), plus this player's. */
  async stars(offset = 0, period = 'all') {
    if (!this.enabled) throw new Error('off');
    if (navigator.onLine === false) throw new Error('offline');
    await waitForSend();
    return checked(await call({ action: 'stars', offset, period, name: shownName() }));
  },
};
