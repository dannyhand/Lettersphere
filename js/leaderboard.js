// Online leaderboard — structure only.
//
// Turn on with CONFIG.FEATURES.onlineLeaderboard and set ENDPOINT to a small
// API (for example a PHP or Node script on dannyhand.us) that supports:
//   POST {ENDPOINT}/scores        body: { level, name, timeMs, hints, bonus, date, clientId }
//   GET  {ENDPOINT}/scores?level=N&limit=20   -> [{ name, timeMs, hints, bonus, date }]
// Scores are always saved locally first; online submission is best-effort.
import { CONFIG } from './config.js';
import { Store } from './storage.js';

const ENDPOINT = ''; // e.g. 'https://dannyhand.us/lettersphere/api'

function clientId() {
  let id = Store.get('clientId');
  if (!id) {
    id = crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2);
    Store.set('clientId', id);
  }
  return id;
}

export const Leaderboard = {
  get enabled() {
    return CONFIG.FEATURES.onlineLeaderboard && !!ENDPOINT;
  },

  async submit(entry) {
    if (!this.enabled) return false;
    try {
      const r = await fetch(`${ENDPOINT}/scores`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...entry, clientId: clientId() }),
      });
      return r.ok;
    } catch {
      return false;
    }
  },

  async top(level, limit = 20) {
    if (!this.enabled) return [];
    try {
      const r = await fetch(`${ENDPOINT}/scores?level=${level}&limit=${limit}`);
      return r.ok ? await r.json() : [];
    } catch {
      return [];
    }
  },
};
