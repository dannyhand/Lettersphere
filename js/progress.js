// Player progress that spans levels: bonus points & free hints, words found
// (for the Dictionary), lifetime stats, and backup export/import.
//
// Each part is a small object over one localStorage key (js/storage.js):
//   Bulbs 'bulbs'            light bulbs (and first-play rockets) already paid
//   playerId 'playerId'      this device's 10-digit player ID
//   Wallet 'wallet'          { points, freeHints, earned, rockets }
//   BonusSeen 'bonusSeen'    { [level key]: bonus words that already paid a point }
//   Found 'found'            every word ever found (the Dictionary's ticks)
//   Stats 'stats'            lifetime counts (Stats screen, achievements)
//   RocketLetters 'rocketLetters'  letters rockets showed, per level, for good
//   Pace 'pace'              when each word was found in a level's fastest run
//   Backup                   export/import of everything in BACKUP_KEYS
// Reading always copes with a missing or damaged value (an old version, a
// hand-edited backup): it falls back to empty or zero.
import { CONFIG } from './config.js';
import { Store } from './storage.js';
import { tr } from './i18n.js';

/**
 * The level Play continues from, which is also the highest one open: a whole
 * number from 1. (Anything else saved there, in a hand-edited backup say, reads
 * as 1.) One more than the last level there is when every level is done.
 */
export function levelReached() {
  const n = Store.get('currentLevel', 1);
  return Number.isInteger(n) && n >= 1 && n < 100000 ? n : 1;
}

// ---------------- bonus points -> free hints ----------------
/** Only the keys of `defaults`, each a finite number (anything damaged reads as the default). */
function numbers(saved, defaults) {
  const out = { ...defaults };
  for (const k of Object.keys(defaults)) if (Number.isFinite(saved[k])) out[k] = saved[k];
  return out;
}

/** Light-bulb words that have paid out their free hint (once each, ever):
 *  "120" = level 120's first bulb, "120#2" its second. Rockets found on a
 *  first play are kept here too: "120#rocket8" (the one on an 8-letter word). */
export const Bulbs = {
  /** Has this one (a key like "120" or "120#rocket8") paid out already? */
  claimed(levelKey) {
    return Store.get('bulbs', []).includes(String(levelKey));
  },
  /** Mark it paid (it won't show on the board again). */
  claim(levelKey) {
    const list = Store.get('bulbs', []);
    if (!list.includes(String(levelKey))) list.push(String(levelKey));
    Store.set('bulbs', list);
  },
  /** How many light bulbs have paid out (the rockets kept in the same list aren't light bulbs). */
  count() {
    return Store.get('bulbs', []).filter((id) => !String(id).includes('#rocket')).length;
  },
};

/**
 * A 10-digit player ID, made at random once per device and kept through name
 * changes and Reset. Players can type in their own (e.g. the one from another
 * device) in Options. Backups and cloud saves carry it, and importing one
 * (or loading a cloud save) brings its ID with it, so the player stays the
 * same player on the leaderboard. Meant for the online leaderboard, so two
 * players with the same name stay apart.
 */
export const PLAYER_ID = /^\d{10}$/;
/** This device's player ID (made the first time it's asked for). */
export function playerId() {
  let id = Store.get('playerId', '');
  if (!PLAYER_ID.test(id)) {
    const n = new Uint32Array(2);
    crypto.getRandomValues(n);
    // first digit 1-9, then 9 more digits
    id = String(1 + (n[0] % 9)) + String(n[1] % 1e9).padStart(9, '0');
    Store.set('playerId', id);
  }
  return id;
}

// The wallet: bonus points (toward the next free hint), free hints held,
// free hints `earned` in all (Stats; gifts don't count), and rockets held.
export const Wallet = {
  /** The wallet now ({ points, freeHints, earned, rockets }, every one a number). */
  get() {
    return numbers(Store.get('wallet', {}), { points: 0, freeHints: 0, earned: 0, rockets: 0 });
  },

  /**
   * Add `amount` points (1, or 0.25 for a 3-letter word: bonusPoints() in
   * js/config.js); `need` = points per free hint (10 or 25:
   * pointsPerFreeHint()), `per` = free hints each one is worth (2 with the
   * Double Free Hints perk). Returns how many free hints that made (0 if none).
   */
  addPoint(need = CONFIG.POINTS_PER_FREE_HINT, per = 1, amount = 1) {
    const w = this.get();
    w.points += amount;
    Store.set('wallet', w);
    return this.settle(need, per);
  },

  /**
   * Turn points into free hints while there are `need` or more. On levels the
   * number only goes up, once, at level 15; this does something at the start
   * of a puzzle only after a Daily Puzzle (25) for a player below level 15
   * (10), or for points saved before an update.
   * Returns how many free hints that made (`per` for each `need` points).
   */
  settle(need = CONFIG.POINTS_PER_FREE_HINT, per = 1) {
    const w = this.get();
    let made = 0;
    while (w.points >= need) {
      w.points -= need;
      w.freeHints += per;
      w.earned += per;
      made += per;
    }
    if (made) Store.set('wallet', w);
    return made;
  },

  /** Free hints straight away (a light-bulb word): `per` of them (2 with the perk). */
  addFreeHint(per = 1) {
    const w = this.get();
    w.freeHints += per;
    w.earned += per;
    Store.set('wallet', w);
    return per;
  },

  /** Put `n` more rockets in the wallet (found on the board, or paid out when a replay is won). */
  addRocket(n = 1) {
    const w = this.get();
    w.rockets += n;
    Store.set('wallet', w);
  },

  /** Take one rocket to launch. Returns false if there's none. */
  useRocket() {
    const w = this.get();
    if (w.rockets <= 0) return false;
    w.rockets--;
    Store.set('wallet', w);
    return true;
  },

  /**
   * Trade `price` free hints for a rocket, for a player who has none left. Returns false if there's
   * still one, or there aren't enough hints.
   */
  buyRocket(price) {
    const w = this.get();
    if (w.rockets > 0 || w.freeHints < price) return false;
    w.freeHints -= price;
    w.rockets += 1;
    Store.set('wallet', w);
    return true;
  },

  /**
   * Repair a dud rocket (a replay's win card): `price` free hints for `n`
   * rockets (2 during a double rockets event). Returns false if not enough.
   */
  repairRocket(price, n = 1) {
    const w = this.get();
    if (w.freeHints < price) return false;
    w.freeHints -= price;
    w.rockets += n;
    Store.set('wallet', w);
    return true;
  },

  /** An event's gift (js/events.js): free hints and rockets, not counted as earned in play. */
  gift(freeHints, rockets) {
    const w = this.get();
    w.freeHints += Math.max(0, freeHints | 0);
    w.rockets += Math.max(0, rockets | 0);
    Store.set('wallet', w);
  },

  /** Spend `n` free hints on something (not a hint). Returns false if there aren't enough. */
  spendFreeHints(n) {
    const w = this.get();
    if (n <= 0 || w.freeHints < n) return false;
    w.freeHints -= n;
    Store.set('wallet', w);
    return true;
  },

  /** Spend one free hint on a hint (no star lost). Returns false if there's none. */
  useFreeHint() {
    const w = this.get();
    if (w.freeHints <= 0) return false;
    w.freeHints--;
    Store.set('wallet', w);
    return true;
  },
};

// Bonus words that have already paid a point on each level (replays don't pay twice).
export const BonusSeen = {
  /** Has `word` already paid its point on this level? */
  has(levelKey, word) {
    const list = Store.get('bonusSeen', {})[levelKey];
    return Array.isArray(list) && list.includes(word);
  },
  /** The words that have already paid their point on this level (earlier plays included). */
  list(levelKey) {
    const list = Store.get('bonusSeen', {})[levelKey];
    return Array.isArray(list) ? list.filter((w) => typeof w === 'string') : [];
  },
  /** Note that `word` has paid its point on this level. */
  add(levelKey, word) {
    const all = Store.get('bonusSeen', {});
    if (!Array.isArray(all[levelKey])) all[levelKey] = [];
    all[levelKey].push(word);
    Store.set('bonusSeen', all);
  },
};

// ---------------- words found (Dictionary marks) ----------------
let foundSet = null; // read from Store once, then kept in memory
let foundText = null; // the saved text it's the same as
export const Found = {
  /** Every word ever found, board or bonus (a Set; don't change it, use add). */
  set() {
    if (!foundSet) {
      foundText = Store.raw('found');
      foundSet = new Set(Store.get('found', []));
    }
    return foundSet;
  },
  /** Found before? */
  has(word) {
    return this.set().has(word);
  },
  /** A word found (saved straight away). */
  add(word) {
    if (this.has(word)) return;
    // (another tab with the game has found words since: they'd be lost if this
    // one saved its old list over them)
    if (Store.raw('found') !== foundText) this.reset();
    Store.set('found', [...this.set().add(word)]);
    foundText = Store.raw('found');
  },
  /** Every found word, alphabetically (the Dictionary's "Found" list). */
  sorted() {
    return [...this.set()].sort();
  },
  /** Forget the copy in memory (after an import, or another tab, changed 'found' underneath). */
  reset() {
    foundSet = null;
  },
};
Store.onOtherTab((key) => {
  if (key === null || key === 'found') Found.reset();
});

// ---------------- lifetime stats ----------------
// Every count the Stats screen and the achievements read. A new one needs a
// line here (so old saves read it as 0) and a Stats.bump where it happens.
const STAT_DEFAULTS = {
  wordsFound: 0,
  bonusFound: 0,
  hintsUsed: 0,
  freeHintsUsed: 0,
  levelsCompleted: 0,
  playMs: 0,
  shuffles: 0,
  rocketsFound: 0, // on the board (first plays, and replays won)
  rocketsBought: 0, // with free hints (not counted in freeHintsUsed)
  rocketsRepaired: 0, // a replay's duds, repaired with free hints (nor these)
  rocketsUsed: 0, // also counted in hintsUsed
  megaRocketsUsed: 0, // among rocketsUsed: with the Mega Rockets perk on
};
export const Stats = {
  /** Every count (missing ones are 0). */
  get() {
    return numbers(Store.get('stats', {}), STAT_DEFAULTS);
  },
  /** Add `by` to one count. */
  bump(key, by = 1) {
    const s = this.get();
    s[key] = (s[key] || 0) + by;
    Store.set('stats', s);
  },
};

// ---------------- rocket letters ----------------
/** Is every square in `cells` the first square of one of the level's words? */
function onFirsts(cells, level) {
  const firsts = new Set((level.words || []).map((w) => `${w.row},${w.col}`));
  return cells.every((k) => firsts.has(k));
}

// What rockets have shown on each level, kept for good so a restart or a
// replay brings the letters back: { [level key]: { cells: ['r,c', ...],
// used: rockets launched there, mega: a Mega Rocket was one of them,
// letters: the level's letters then } }.
// After a Mega Rocket no more rockets can be used on that level.
// A level can be rebuilt by an update (a new letter mix): a record from its
// old puzzle doesn't count. `letters` tells; records from before it was kept
// count only if every square is still a word's first square (all a rocket shows).
export const RocketLetters = {
  /** Every level's record (damaged data reads as none). */
  all() {
    const v = Store.get('rocketLetters', {});
    return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  },
  /**
   * One level's { cells, used, mega }, or null if rockets showed nothing
   * there, or only on an older puzzle of that level (`level`: the puzzle now).
   */
  get(key, level) {
    const r = this.all()[key];
    if (!r || typeof r !== 'object' || !Array.isArray(r.cells)) return null;
    const cells = r.cells.filter((k) => typeof k === 'string' && /^\d+,\d+$/.test(k));
    const used = Number.isInteger(r.used) && r.used > 0 ? r.used : 0;
    if (!cells.length || !used) return null;
    if (level) {
      if (typeof r.letters === 'string' ? r.letters !== level.letters : !onFirsts(cells, level)) return null;
    }
    return { cells, used, mega: r.mega === true };
  },
  /**
   * A rocket launched on `level` (key `key`): the squares it showed (`cells`) are added, and one
   * more rocket counted. mega: it was a mega rocket.
   */
  add(key, cells, mega, level) {
    const all = this.all();
    const r = this.get(key, level) || { cells: [], used: 0, mega: false };
    all[key] = {
      cells: [...new Set([...r.cells, ...cells])],
      used: r.used + 1,
      mega: r.mega || !!mega,
      letters: level.letters,
    };
    Store.set('rocketLetters', all);
  },
};

// ---------------- the fastest run's pace (the Best-Time Pacer perk) ----------------
// When each word went onto the board in a level's fastest run, so that a
// later attempt can be told how far ahead of it or behind it is (js/game.js
// paceNow): 'pace' = { [level key]: [timeMs, t1, t2, ...] }. First the run's
// finishing time in ms, which ties the list to that score (if the fastest
// score is some other run, the list is ignored); then the time on the clock,
// in tenths of a second, when its 1st, 2nd, ... word was found.
// Kept for everyone, with the perk or without, so the perk has something to
// show on the day it's bought. Fastest runs from before this was kept have no
// list: the pacer then only shows the time to beat.
export const Pace = {
  /**
   * The fastest run's word times on a level, in ms ([t1, t2, ...]), or null
   * if there are none for a run that finished in `timeMs` with `words` words
   * (missing, damaged, or left from another run or an older puzzle).
   */
  get(key, timeMs, words) {
    const all = Store.get('pace', {});
    const list = all && typeof all === 'object' ? all[key] : null;
    if (!Array.isArray(list) || list.length !== words + 1 || list[0] !== timeMs) return null;
    const times = list.slice(1);
    // (whole numbers that never go down: anything else isn't a run's times)
    if (!times.every((t, i) => Number.isInteger(t) && t >= 0 && (i === 0 || t >= times[i - 1]))) return null;
    return times.map((t) => t * 100);
  },
  /** Keep a run as the level's fastest: `timeMs` its finishing time, `times` when each word was found (ms). */
  set(key, timeMs, times) {
    const stored = Store.get('pace', {});
    const all = stored && typeof stored === 'object' && !Array.isArray(stored) ? stored : {};
    all[key] = [timeMs, ...times.map((t) => Math.round(t / 100))];
    Store.set('pace', all);
  },
};

// ---------------- backup ----------------
export const BACKUP_KEYS = [
  'playerName',
  'currentLevel',
  'unlockAll',
  'scores',
  'progress',
  'wallet',
  'bulbs',
  'bonusSeen',
  'found',
  'stats',
  'settings',
  'dailyDone', // finished daily puzzles (streaks)
  'dailyBest',
  'themeTokens', // theme tokens earned and the themes unlocked with them
  'achievements', // when each was earned, and the win-time events some need
  'rocketLetters', // first letters rockets showed, per level (they stay)
  'pace', // when each word was found in each level's fastest run (the Best-Time Pacer)
  'eventsSeen', // events (js/events.js) already shown and given
  'storePack', // the in-app purchase that unlocks everything (js/purchases.js)
  'starRank', // the highest star total and the Star Ranks it earned (js/ranks.js)
  'pets', // the pets found, their hearts, what they wear and who's out (js/pets.js)
];
/** Does a backup or an online save carry this saved value? (Those keys, and the player ID, which goes beside them.) */
export const inBackup = (key) => key === 'playerId' || BACKUP_KEYS.includes(key);

// Saved values that are put together with a loaded save's, not replaced by
// it: key -> (the loaded value, or undefined) => the value to keep. Filled in
// by the file that owns the value (js/ranks.js: a Star Rank is never lost to
// an older save).
export const MERGE_ON_RESTORE = {};

/**
 * Let the browser draw a frame and take touches before carrying on (for work
 * too long to do in one go). Not when the game is out of sight: nothing is
 * being drawn then, timers are held back, and a save made as the app is put
 * away has to get out quickly.
 */
const breather = () => (document.hidden ? Promise.resolve() : new Promise((done) => setTimeout(done, 0)));

export const Backup = {
  /** The backup as an object: { app, version, exported, playerId, data: { key: value } }. */
  build() {
    const data = {};
    for (const k of BACKUP_KEYS) {
      const v = Store.get(k);
      if (v !== null) data[k] = v;
    }
    // (the player ID: restore() takes it, so the leaderboard knows the same player)
    return {
      app: 'lettersphere',
      version: 1,
      exported: new Date().toISOString(),
      playerId: playerId(),
      data,
    };
  },

  /**
   * The same backup as build()'s, as JSON text, for the saves made in the
   * background while the game is being played (the cloud save, a Play Games
   * save). build() reads every saved value into objects, and writing those
   * out as text again is as much work: with a thousand levels done, the two
   * stopped the game for a moment every time a save was made. Here the values
   * are taken as the text they're already stored as, all at one moment (so
   * they belong together), then each is checked, with a breather after the
   * big ones. A damaged value is left out, as build() leaves it out.
   */
  async text() {
    const head = {
      app: 'lettersphere',
      version: 1,
      exported: new Date().toISOString(),
      playerId: playerId(),
    };
    const raw = BACKUP_KEYS.map((k) => [k, Store.raw(k)]);
    const parts = [];
    for (const [k, text] of raw) {
      if (text == null) continue;
      try {
        if (JSON.parse(text) === null) continue;
      } catch {
        continue;
      }
      parts.push(`${JSON.stringify(k)}:${text}`);
      if (text.length > 20000) await breather();
    }
    return `${JSON.stringify(head).slice(0, -1)},"data":{${parts.join(',')}}}`;
  },

  /**
   * The backup as a File. For sharing it's a .txt (text/plain): Chrome, Brave
   * and Android only let web pages share certain file types, and .json isn't
   * one of them. The contents are the same JSON either way, and Import accepts both.
   */
  file({ forShare = false } = {}) {
    const json = JSON.stringify(this.build(), null, 1);
    // local date and time, e.g. lettersphere-backup-2026-12-13-085412, so backups
    // made the same day (say from the website and the Android app) don't clash
    const d = new Date();
    // two digits: 7 -> "07"
    const p2 = (n) => String(n).padStart(2, '0');
    const date = `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
    const time = `${p2(d.getHours())}${p2(d.getMinutes())}${p2(d.getSeconds())}`;
    const name = `lettersphere-backup-${date}-${time}`;
    return forShare
      ? new File([json], `${name}.txt`, { type: 'text/plain' })
      : new File([json], `${name}.json`, { type: 'application/json' });
  },

  /** Parse and check a backup file. Throws with a readable message if it isn't one. */
  async read(file) {
    let obj;
    try {
      obj = JSON.parse(await file.text());
    } catch {
      throw new Error(tr('backup.notBackup'));
    }
    return this.check(obj);
  },

  /** The backup, if it is one (else throws). Also used for cloud saves. */
  check(obj) {
    // data must be a plain object (null or a list would wipe everything on import)
    const data = obj?.data;
    if (obj?.app !== 'lettersphere' || !data || typeof data !== 'object' || Array.isArray(data))
      throw new Error(tr('backup.notBackup'));
    return obj;
  },

  /**
   * Replace this device's progress with a checked backup's (keys it doesn't
   * have are cleared), and take its player ID (if it has a valid one).
   */
  restore(obj) {
    for (const k of BACKUP_KEYS) {
      // something paid for is never taken away by loading an older save
      if (k === 'storePack' && Store.get(k, false) === true) continue;
      if (MERGE_ON_RESTORE[k]) {
        Store.set(k, MERGE_ON_RESTORE[k](obj.data[k]));
        continue;
      }
      if (k in obj.data) Store.set(k, obj.data[k]);
      else Store.remove(k);
    }
    if (PLAYER_ID.test(obj.playerId)) Store.set('playerId', obj.playerId);
    Found.reset();
  },
};
