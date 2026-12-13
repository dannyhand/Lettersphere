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

const URL_ = Native.isApp ? CONFIG.LEADERBOARD_APP_URL : 'api/leaderboard.php';

/** The name shown on the leaderboard (same rules as the menu: 12 characters, filtered). */
function shownName() {
  const name = Store.get('playerName', '').trim().slice(0, CONFIG.MAX_NAME);
  return name && !isNameBlocked(name) ? name : 'Player';
}

async function call(body) {
  // Sent as text/plain: a "simple" request, so the app doesn't need a CORS preflight.
  const r = await fetch(URL_, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain' },
    body: JSON.stringify({ ...body, id: playerId() }),
    cache: 'no-store',
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || `HTTP ${r.status}`);
  return data;
}

export const Leaderboard = {
  get enabled() {
    return CONFIG.FEATURES.onlineLeaderboard;
  },

  /** Send a finished level (level key: "12" or "daily-2026-12-13"). Online only, no retry. */
  async submit(level, entry) {
    if (!this.enabled || navigator.onLine === false) return false;
    try {
      await call({
        action: 'submit',
        level: String(level),
        name: shownName(),
        stars: entry.stars ?? 0,
        timeMs: Math.round(entry.timeMs),
        hints: entry.hints || 0, // hints that cost a star (free ones don't count)
        bonus: entry.bonus || 0,
      });
      return true;
    } catch {
      return false;
    }
  },

  /**
   * The level's top 10 (one score per player) and this player's own score and rank.
   * Resolves to { top, mine, players }; rejects when offline or unreachable.
   */
  async top(level) {
    if (!this.enabled) throw new Error('off');
    const data = await call({ action: 'top', level: String(level) });
    // e.g. a server without PHP sends the script back as text
    if (!Array.isArray(data.top) || !Array.isArray(data.mine)) throw new Error('bad reply');
    return data;
  },
};
