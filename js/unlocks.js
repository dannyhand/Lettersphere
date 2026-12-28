// Tokens: earned by completing levels, spent on extras.
//
// One token for completing each number of levels in CONFIG.TOKEN_LEVELS (3,
// 5, 10, 15, 20, ... 2000: 93 in all). Tokens buy:
//   - the extra themes (PREMIUM in js/themes.js), 1 token each
//   - perks (PERKS below), 1-3 tokens each (Theme Shuffle is free for everyone)
// 49 themes + 18 for the perks = 67 tokens, so earning all leaves spares.
//
// Saved under 'themeTokens' (its name from before perks) as
//   { earned, unlocked: [theme ids], perks: [perk ids], free: [theme ids], vouchers: n }
// `earned` only ever goes up (a reset or a lost score doesn't take a token
// back, and replaying after a reset doesn't pay twice); tokens left = earned
// minus what was spent. `free` are themes events gave (js/events.js), and
// `vouchers` free themes of the player's choice an event gave and not yet
// picked: neither costs tokens, so refunding tokens leaves them. It's all part
// of backups and cloud saves (and can be edited there; fine).
// A perk's on/off switch is a setting (PERKS[id].setting), on once bought
// (Theme Shuffle's is on unless turned off).
//
// The store apps also sell everything at once as one in-app purchase
// (js/purchases.js): packOwned() is true once it's bought.
//
// Debug mode (CONFIG.DEBUG_CODE typed into the Player ID box in Options) adds
// 1000 tokens for testing. What's bought in debug mode is kept apart and goes
// away when it's turned off. It isn't part of backups. (The pets have a debug
// mode of their own: js/pets.js.)

import { CONFIG } from './config.js';
import { Store, Settings } from './storage.js';
import { Scores } from './scores.js';
import { PREMIUM } from './themes.js';
import { Boosts } from './boosts.js';
import { tr } from './i18n.js';

const DEBUG_TOKENS = 1000;

/**
 * What tokens buy besides themes, in the order the Special Tokens card in
 * Themes & Perks lists them. Each has an on/off setting (on once bought); where it
 * takes effect is noted.
 */
export const PERKS = {
  // js/shuffle.js (which theme when); js/app.js (shownTheme, the group switches).
  // Free (`free`): everyone has it, and it's on until turned off, so players
  // see the other themes (the locked ones too) and can try them.
  themeShuffle: {
    cost: 0,
    free: true,
    setting: 'themeShuffle',
  },
  // js/game.js (Wallet: bonus points, light-bulb words)
  doubleHints: {
    cost: 3,
    setting: 'doubleHints',
  },
  // js/daily.js (Daily.streak)
  streakShield: {
    cost: 2,
    setting: 'streakShield',
  },
  // js/game.js (pickBulbs)
  luckyBulbs: {
    cost: 3,
    setting: 'luckyBulbs',
  },
  // js/game.js (launchRocket)
  megaRockets: {
    cost: 2,
    setting: 'megaRockets',
  },
  // js/game.js (showBonus)
  bonusFinder: {
    cost: 1,
    setting: 'bonusFinder',
  },
  // js/game.js (paceNow, updatePace); js/app.js (the win card's note)
  bestTimePacer: {
    cost: 1,
    setting: 'bestTimePacer',
  },
  // js/trails.js (js/app.js applyPerks switches it)
  swipeTrails: {
    cost: 1,
    setting: 'swipeTrails',
  },
  // js/pets.js (Pets.slots): each makes room for one more pet
  secondPet: {
    cost: 1,
    setting: 'secondPet',
  },
  // `needs`: can't be unlocked until this perk is. (Either would make room for
  // one more; unlocked alone, "Third Pet" would only give two.)
  thirdPet: {
    cost: 1,
    setting: 'thirdPet',
    needs: 'secondPet',
  },
  // css/style.css (body.golden-letters)
  // `packOff`: when it comes with Unlock Everything it starts switched off
  // (it changes how the wheel looks, which not everyone who bought the pack
  // wants); the player turns it on in Themes & Perks. Bought with a token,
  // it starts on like the others.
  goldenLetters: {
    cost: 1,
    setting: 'goldenLetters',
    packOff: true,
  },
  // css/style.css (body.neon-everywhere)
  neonEverywhere: {
    cost: 2,
    setting: 'neonEverywhere',
    packOff: true, // (as Golden Letters: it changes the look of every theme)
  },
};
// Each perk's name (perk.<id>) and what it does (perk.<id>.about) are in
// js/i18n/en-US.js, looked up when shown so they follow the language.
for (const [id, perk] of Object.entries(PERKS)) {
  Object.defineProperty(perk, 'name', { get: () => tr(`perk.${id}`), enumerable: true });
  Object.defineProperty(perk, 'about', { get: () => tr(`perk.${id}.about`), enumerable: true });
}

/**
 * The saved 'themeTokens', checked: unknown themes and perks dropped, free
 * perks left out (they're owned by everyone), and a theme that's both given
 * and bought counted as given. Every change here goes through this.
 */
function load() {
  const s = Store.get('themeTokens', {});
  const earned = Number.isInteger(s.earned) && s.earned > 0 ? s.earned : 0;
  const unlocked = Array.isArray(s.unlocked) ? s.unlocked.filter((id) => PREMIUM.includes(id)) : [];
  const perks = Array.isArray(s.perks) ? s.perks.filter((id) => id in PERKS && !PERKS[id].free) : [];
  const free = Array.isArray(s.free) ? s.free.filter((id) => PREMIUM.includes(id)) : [];
  const vouchers = Number.isInteger(s.vouchers) && s.vouchers > 0 ? s.vouchers : 0;
  // (a theme given free isn't also counted as bought)
  const bought = [...new Set(unlocked)].filter((id) => !free.includes(id));
  return { earned, unlocked: bought, perks: [...new Set(perks)], free: [...new Set(free)], vouchers };
}

// How many tokens these perks (a list of ids) cost together.
const cost = (perks) => perks.reduce((sum, id) => sum + PERKS[id].cost, 0);
/** The themes unlocked with debug mode's test tokens (forgotten when debug mode is switched on or off). */
const debugThemes = () => Store.get('themeDebugUnlocked', []);
/** The perks bought with debug mode's test tokens (only ones that still exist). */
const debugPerks = () => Store.get('themeDebugPerks', []).filter((id) => id in PERKS);

export const Unlocks = {
  /** Tokens earned for completing `done` levels. */
  earnedFor(done) {
    return CONFIG.TOKEN_LEVELS.filter((n) => done >= n).length;
  },

  /** How many completed levels the next token needs (null when all are earned). */
  nextAt() {
    return CONFIG.TOKEN_LEVELS[load().earned] ?? null;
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

  /**
   * Theme Shuffle used to cost 2 tokens; it's free now. Takes it off the list
   * of perks bought (so those tokens come back) once. Returns the tokens given
   * back (0 if it wasn't bought), to tell the player.
   */
  freeShuffle() {
    const raw = Store.get('themeTokens', {});
    if (!Array.isArray(raw.perks) || !raw.perks.includes('themeShuffle')) return 0;
    Store.set('themeTokens', { ...load() }); // (load() leaves free perks out)
    return 2;
  },

  /**
   * The in-app purchase that unlocks everything (js/purchases.js): every
   * token theme and perk, including ones added later. Kept as 'storePack'.
   */
  packOwned() {
    return Store.get('storePack', false) === true;
  },

  /** Is debug mode on? */
  get debug() {
    return Store.get('themeDebug', false) === true;
  },

  /** Debug mode on/off (see the top of this file). Returns the new state. */
  toggleDebug() {
    if (this.debug) Store.remove('themeDebug');
    else Store.set('themeDebug', true);
    Store.remove('themeDebugUnlocked');
    Store.remove('themeDebugPerks');
    return this.debug;
  },

  /**
   * Tokens spent so far (themes + perks). None with Unlock Everything: the
   * purchase covers what tokens had bought, so those tokens count as held
   * again (what was saved isn't changed).
   */
  used() {
    if (this.packOwned()) return 0;
    if (this.debug) return debugThemes().length + cost(debugPerks());
    const s = load();
    return s.unlocked.length + cost(s.perks);
  },

  /** Levels still to complete for the next token (null when all are earned). */
  levelsToNext() {
    const at = this.nextAt();
    return at == null ? null : Math.max(1, at - Scores.levelsDone());
  },

  /** Tokens earned in all (in debug mode, the debug tokens). */
  earned() {
    return this.debug ? DEBUG_TOKENS : load().earned;
  },

  /** Tokens left to spend. */
  tokens() {
    if (this.packOwned()) return this.earned();
    if (this.debug) return DEBUG_TOKENS - debugThemes().length - cost(debugPerks());
    const s = load();
    return Math.max(0, s.earned - s.unlocked.length - cost(s.perks));
  },

  /**
   * Give back every token spent: the themes and perks bought with them lock
   * again (in debug mode, what was bought there), except any perks in `keep`
   * (e.g. ['streakShield']). What an event gave stays the player's. Returns how
   * many tokens came back.
   */
  refundAll(keep = []) {
    const before = this.used();
    if (this.debug) {
      Store.remove('themeDebugUnlocked');
      const kept = debugPerks().filter((id) => keep.includes(id));
      if (kept.length) Store.set('themeDebugPerks', kept);
      else Store.remove('themeDebugPerks');
    } else {
      const s = load();
      Store.set('themeTokens', { ...s, unlocked: [], perks: s.perks.filter((id) => keep.includes(id)) });
    }
    return before - this.used();
  },

  /** Tokens a refund would give back if the perks in `keep` stay. */
  refundable(keep = []) {
    return this.used() - cost(keep.filter((id) => this.ownsPerk(id)));
  },

  // ---------------- themes ----------------

  /**
   * Token themes really owned, for achievements: all of them with the theme
   * pack, never debug-mode ones.
   */
  ownedThemes() {
    const s = load();
    return this.packOwned() ? [...PREMIUM] : [...s.unlocked, ...s.free].filter((id) => PREMIUM.includes(id));
  },

  /** Unlocked extra themes: bought, given by events, and (in debug mode) the debug ones. */
  unlocked() {
    const s = load();
    const own = [...s.unlocked, ...s.free];
    return this.debug ? [...new Set([...own, ...debugThemes()])] : own;
  },

  // ---------------- free themes (events) ----------------

  /**
   * An event's theme, for good. If a token was spent on it, that token comes
   * back. Returns true if it's new (false: already given, or not an extra theme).
   */
  giveTheme(id) {
    const s = load();
    if (!PREMIUM.includes(id) || s.free.includes(id)) return false;
    Store.set('themeTokens', { ...s, free: [...s.free, id], unlocked: s.unlocked.filter((t) => t !== id) });
    return true;
  },

  /** Free themes of the player's choice still to pick. */
  vouchers() {
    return load().vouchers;
  },

  /** An event's free theme of the player's choice, or `n` of them (picked later, in Themes & Perks). */
  addVoucher(n = 1) {
    const s = load();
    Store.set('themeTokens', { ...s, vouchers: s.vouchers + n });
  },

  /** Pick a free theme with a voucher. Returns false if there's none (or it's already the player's). */
  useVoucher(id) {
    const s = load();
    if (s.vouchers < 1 || !PREMIUM.includes(id) || s.free.includes(id) || s.unlocked.includes(id))
      return false;
    Store.set('themeTokens', { ...s, free: [...s.free, id], vouchers: s.vouchers - 1 });
    return true;
  },

  /** Can this theme be used? (every theme that isn't one of the extra ones can) */
  isUnlocked(id) {
    return !PREMIUM.includes(id) || this.packOwned() || this.unlocked().includes(id);
  },

  /** Spend a token on a theme. Returns false if there's no token left (or it's already open). */
  unlock(id) {
    if (!PREMIUM.includes(id) || this.isUnlocked(id) || this.tokens() < 1) return false;
    if (this.debug) {
      Store.set('themeDebugUnlocked', [...debugThemes(), id]);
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

  // ---------------- perks ----------------

  /** Has the player got this perk (bought with tokens, in debug mode, or the pack)? */
  ownsPerk(id) {
    if (!(id in PERKS)) return false;
    if (PERKS[id].free) return true;
    return this.packOwned() || load().perks.includes(id) || (this.debug && debugPerks().includes(id));
  },

  /** The perk that has to be unlocked before this one (its id), or null if nothing's in the way. */
  perkNeeds(id) {
    const first = PERKS[id]?.needs;
    return first && !this.ownsPerk(first) ? first : null;
  },

  /** Spend PERKS[id].cost tokens on a perk. Returns false if not enough (or already owned, or another comes first). */
  buyPerk(id) {
    if (!(id in PERKS) || PERKS[id].free || this.ownsPerk(id) || this.tokens() < PERKS[id].cost) return false;
    if (this.perkNeeds(id)) return false;
    if (this.debug) {
      Store.set('themeDebugPerks', [...debugPerks(), id]);
    } else {
      const s = load();
      Store.set('themeTokens', { ...s, perks: [...s.perks, id] });
    }
    Settings.set(PERKS[id].setting, true); // on once bought
    return true;
  },

  /**
   * Give one perk back: it's locked again, and its tokens return. Returns how many (0 if it isn't
   * the player's to give back: not bought, free, or part of Unlock Everything).
   */
  refundPerk(id) {
    if (!this.ownsPerk(id) || this.packOwned() || PERKS[id].free) return 0;
    if (this.debug && debugPerks().includes(id)) {
      Store.set(
        'themeDebugPerks',
        debugPerks().filter((p) => p !== id)
      );
    } else {
      const s = load();
      Store.set('themeTokens', { ...s, perks: s.perks.filter((p) => p !== id) });
    }
    Settings.set(PERKS[id].setting, false);
    return PERKS[id].cost;
  },

  /** Owned and switched on? (on unless the player turned it off) */
  perkOn(id) {
    if (!this.ownsPerk(id)) return false;
    const set = Settings.get(PERKS[id].setting);
    // a `packOff` perk owned only through Unlock Everything: off until switched on
    if (PERKS[id].packOff && this.packOwned() && !load().perks.includes(id)) return set === true;
    return set !== false;
  },

  /** The on/off switch for an owned perk. */
  setPerk(id, on) {
    if (id in PERKS) Settings.set(PERKS[id].setting, !!on);
  },

  /**
   * Free hints each earned free hint is worth: 2 with Double Free Hints on, 2
   * during a double free hints event, 4 with both.
   */
  hintsPerEarn() {
    return (this.perkOn('doubleHints') ? 2 : 1) * Boosts.hintFactor();
  },
};
