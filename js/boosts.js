// Event boosts: while an event set up on the moderation page is on, it can
//   - doubleHints:   every free hint earned (bonus words, light bulbs) counts
//                    double (with the Double Free Hints perk, four times)
//   - doubleRockets: rockets won on the board count double
//   - halfRockets:   buying a rocket costs half (CONFIG.ROCKET_PRICE / 2)
//   - halfRepairs:   repairing a replay's dud rocket costs half (rounded down)
// The server sends what's on with the events (js/events.js), each with the
// seconds it has left; they're kept here, so they hold offline until they run
// out, and dropped when the server no longer lists them.
import { CONFIG } from './config.js';
import { Store } from './storage.js';

export const BOOSTS = ['doubleHints', 'doubleRockets', 'halfRockets', 'halfRepairs'];
const DAY = 86400 * 1000;

/** The kept boosts (damaged ones dropped). */
function list() {
  const v = Store.get('eventBoosts', []);
  return Array.isArray(v) ? v.filter((b) => b && Number.isFinite(b.until)) : [];
}

export const Boosts = {
  /** What the server says is on: [{ id, endsIn (seconds), doubleHints, ... }]. */
  set(boosts) {
    const now = Date.now();
    const kept = (Array.isArray(boosts) ? boosts : [])
      .filter((b) => b && Number.isInteger(b.id) && Number.isFinite(b.endsIn) && b.endsIn > 0)
      .map((b) => ({
        id: b.id,
        // (at most a year: a wrong number can't switch one on for good)
        until: now + Math.min(b.endsIn * 1000, 366 * DAY),
        ...Object.fromEntries(BOOSTS.map((k) => [k, b[k] === true])),
      }));
    if (kept.length) Store.set('eventBoosts', kept);
    else Store.remove('eventBoosts');
  },

  /** Is a boost of this kind on right now? */
  on(kind) {
    const now = Date.now();
    return list().some((b) => b[kind] === true && b.until > now);
  },

  /** Free hints each earned one is worth, from events (2 during double free hints). */
  hintFactor() {
    return this.on('doubleHints') ? 2 : 1;
  },

  /** Rockets each one won on the board is worth (2 during double rockets). */
  rocketsPerWin() {
    return this.on('doubleRockets') ? 2 : 1;
  },

  /** Free hints a rocket costs now. */
  rocketPrice() {
    return this.on('halfRockets') ? Math.floor(CONFIG.ROCKET_PRICE / 2) : CONFIG.ROCKET_PRICE;
  },

  /** Free hints a dud's repair costs now. */
  repairPrice() {
    return this.on('halfRepairs') ? Math.floor(CONFIG.ROCKET_REPAIR_PRICE / 2) : CONFIG.ROCKET_REPAIR_PRICE;
  },
};
