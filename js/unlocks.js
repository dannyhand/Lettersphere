// Theme tokens: the extra color schemes (PREMIUM in js/themes.js) are unlocked
// one at a time with tokens earned by completing levels: the first after
// CONFIG.THEME_TOKENS.FIRST levels (10), then one every EVERY levels (30, 50,
// 70...), one per extra theme. The player picks which theme each token opens.
//
// Saved under 'themeTokens' as { earned, unlocked: [ids] }: `earned` only ever
// goes up (a reset or a lost score doesn't take a token back, and replaying
// after a reset doesn't pay twice); tokens left = earned - unlocked.length.
// It's part of backups (so is everything else, so it can be edited; that's fine).
//
// Debug mode (CONFIG.DEBUG_CODE typed into the Player ID box in Options) adds
// 1000 tokens for testing. Themes unlocked in debug mode are kept apart and go
// away when it's turned off. It isn't part of backups.

import { CONFIG } from './config.js';
import { Store } from './storage.js';
import { Scores } from './scores.js';
import { PREMIUM } from './themes.js';

const DEBUG_TOKENS = 1000;

function load() {
  const s = Store.get('themeTokens', {});
  const earned = Number.isInteger(s.earned) && s.earned > 0 ? s.earned : 0;
  const unlocked = Array.isArray(s.unlocked) ? s.unlocked.filter((id) => PREMIUM.includes(id)) : [];
  return { earned, unlocked: [...new Set(unlocked)] };
}

export const ThemeUnlocks = {
  /** Tokens earned for completing `done` levels. */
  earnedFor(done) {
    const { FIRST, EVERY } = CONFIG.THEME_TOKENS;
    if (done < FIRST) return 0;
    return Math.min(PREMIUM.length, 1 + Math.floor((done - FIRST) / EVERY));
  },

  /** How many completed levels the next token needs (null when all are earned). */
  nextAt() {
    const { FIRST, EVERY } = CONFIG.THEME_TOKENS;
    const n = load().earned;
    return n >= PREMIUM.length ? null : FIRST + n * EVERY;
  },

  /**
   * Credit tokens for levels completed so far. Returns how many are new (to
   * tell the player).
   */
  sync() {
    const s = load();
    const now = this.earnedFor(Scores.levelsDone());
    if (now <= s.earned) return 0;
    Store.set('themeTokens', { ...s, earned: now });
    return now - s.earned;
  },

  get debug() {
    return Store.get('themeDebug', false) === true;
  },

  /** Debug mode on/off (see the top of this file). Returns the new state. */
  toggleDebug() {
    if (this.debug) Store.remove('themeDebug');
    else Store.set('themeDebug', true);
    Store.remove('themeDebugUnlocked');
    return this.debug;
  },

  /** Tokens left to spend. */
  tokens() {
    const s = load();
    if (this.debug) return DEBUG_TOKENS - Store.get('themeDebugUnlocked', []).length;
    return Math.max(0, s.earned - s.unlocked.length);
  },

  /** Unlocked extra themes. */
  unlocked() {
    const own = load().unlocked;
    return this.debug ? [...new Set([...own, ...Store.get('themeDebugUnlocked', [])])] : own;
  },

  /** Can this theme be used? (every theme that isn't one of the extra ones can) */
  isUnlocked(id) {
    return !PREMIUM.includes(id) || this.unlocked().includes(id);
  },

  /** Spend a token on a theme. Returns false if there's no token left (or it's already open). */
  unlock(id) {
    if (!PREMIUM.includes(id) || this.isUnlocked(id) || this.tokens() < 1) return false;
    if (this.debug) {
      Store.set('themeDebugUnlocked', [...Store.get('themeDebugUnlocked', []), id]);
    } else {
      const s = load();
      Store.set('themeTokens', { ...s, unlocked: [...s.unlocked, id] });
    }
    return true;
  },

  /** All extra themes unlocked? */
  allUnlocked() {
    return PREMIUM.every((id) => this.isUnlocked(id));
  },
};
