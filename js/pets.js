// Pets: little animals found by winning levels.
//
// Every pet lives in one kind of place (its home), and every theme belongs to
// a home (PETS below): a win can turn up the pet of the theme being played.
// Found pets keep the player company on the crossword and the main menu, one
// at a time, or up to three with the Second Pet and Third Pet perks
// (js/unlocks.js). Pets are company only: they give no hints, rockets, points
// or stars, and change nothing on the leaderboards.
//
// Finding one (find): the chance goes by the win's stars and grows with the
// player's Star Rank (CONFIG.PET_* in js/config.js).
//
// Hearts: a win gives one to each pet that's out, and finding a pet the player
// already has gives that one more (PET_AGAIN_HEARTS). At 5, 15, 30, 45, 60, 85
// and 100 hearts (PET_REWARDS) a pet earns something: a hat, a trick, glasses, a
// trick, a scarf, its best trick and a special item to ride. The things to wear
// and ride are then shared: any pet can use what any other has earned. All of
// it is for looks, and none of it can be bought.
//
// This file is the rules and the saved record. Who does what else:
//   js/pet-art.js     the drawings (made by tools/pet-art.mjs)
//   js/pet-moves.js   how each one moves
//   js/pet-colours.js their colours on the themes that have only a few
//   js/pet-show.js    one pet on the page: its picture and its timers
//   js/pet-places.js  where they stand, on the crossword and the menu
//   js/pet-page.js    the Pets page, each pet's own page and the card for a new one
//   js/pet-wear.js    hats, glasses and scarves; js/pet-rides.js the special items
//   js/pet-tricks.js  the tricks they learn
//   css/pets.css      their looks
//
// Saved as 'pets' (in backups and cloud saves, and kept through Reset):
//   have  { owl: { at: '2026-12-23T...', hearts: 12, wear: { hat: 'rabbit' } } }:
//         the pets found, when, their hearts, and what each has on: hat, eyes
//         (glasses), scarf and ride, by the pet that earned it.
//         (Before there were hearts it was friend: 3, the times it was found.)
//   out   ['owl']: the ones the player has chosen to have out, the longest
//         out first. As many as there's room for are shown (slots), the last
//         ones chosen.
//   dry   wins in a row that found nothing (replays that didn't count left out)
//   news  ['owl']: found, but the player hasn't been shown the card yet
//   gifts ['owl:15']: earned at that many hearts, and the player hasn't opened
//         that pet's page since (a dot shows the way there)
//
// Pet debug mode (CONFIG.PET_DEBUG_CODE typed into the Player ID box in Options)
// has every pet, with everything they earn: a record of its own, 'petsDebug',
// which goes when it's switched off and isn't in backups. The player's own isn't
// touched by what's done to those pets. It only gets what the levels won
// meanwhile would have given it anyway. (The other debug mode, for tokens, is in
// js/unlocks.js. Neither knows about the other.)
//
// Adding a pet: "Adding a pet" in TOOLS.md lists all that it needs, step by step,
// and tools/check-pets.mjs says what's missing. A new theme goes in the list of the
// home it suits.

import { CONFIG } from './config.js';
import { Store } from './storage.js';
import { Unlocks } from './unlocks.js';
import { Ranks } from './ranks.js';
import { MERGE_ON_RESTORE } from './progress.js';
import { tr } from './i18n.js';

const KEY = 'pets';
const DEBUG_KEY = 'petsDebug'; // the pets of pet debug mode
const DEBUG_ON = 'petDebug'; // is pet debug mode on? (true, or not there)

/** Each pet and the themes that are its home, in the order the Pets page shows them. */
export const PETS = {
  // the sea
  octopus: ['coral', 'deep-sea', 'reef', 'seaside-station', 'nautilus'],
  // ice and snow
  penguin: ['glacier', 'aurora', 'winter-lights', 'frosted-window'],
  // the woods
  hedgehog: ['sage', 'forest', 'autumn', 'burrow', 'night-walk'],
  // gardens (and a grassy edge above the clouds, where two others sit)
  rabbit: ['daylight', 'mint', 'greenhouse', 'sky-whales'],
  // ponds (and the basin of a bamboo fountain)
  turtle: ['lagoon', 'swamp', 'prehistoric', 'bamboo'],
  // rainy days (and Airmail: snail mail)
  snail: ['storm', 'rainy-window', 'watercolor', 'airmail', 'after-the-rain'],
  // the desert
  snake: ['clay', 'dunes', 'canyon', 'pharaoh'],
  // fire (a hearth will do), castles and caves of gold
  dragon: ['ember', 'lantern', 'volcano', 'castle', 'treasure', 'tavern'],
  // caves, and a shop with a cauldron
  bat: ['plum', 'stone', 'glowshrooms', 'crystal-cave', 'potion-shop', 'haunted'],
  // the night sky, a harbor up in it, and a museum at night
  owl: [
    'midnight',
    'dusk',
    'cosmos',
    'noir',
    'ringworld',
    'constellations',
    'museum',
    'drive-in',
    'sky-harbor',
  ],
  // the town, and things people made
  mouse: [
    'graphite',
    'alleycat',
    'library',
    'clockwork',
    'notebook',
    'newspaper',
    'blueprint',
    'temple',
    'origami',
    'porcelain',
    'sonata',
    'needlework',
    'blanket-fort',
    'chart-table',
    'popup',
    'bakery',
  ],
  // bright lights and colours
  parrot: [
    'neon',
    'neon-blue',
    'neon-orange',
    'neon-yellow',
    'circuit',
    'fireworks',
    'fairground',
    'prism',
    'plumage',
    'theater',
    'shortwave',
    'embroidery',
    'lava-lamp',
    'mardi-gras',
    'diner',
    'balloons',
    'silk-yard',
  ],
  // the water's edge: a river, a beach, a harbor, a lake and a hotel's pool; and the deck of a ship
  otter: ['blossom', 'seaside', 'lighthouse', 'campfire', 'starboard', 'portbound', 'kayak', 'after-hours'],
  // sweet smells, for once (and roses)
  skunk: ['lilac', 'lavender', 'citrus', 'valentine'],
  // the farm (and somebody's picnic, a green coast, and a country evening)
  goat: ['sunflower', 'meadow', 'picnic', 'emerald-jig', 'bluegrass', 'tea-hills'],
};
// The themes in no list (High contrast, Monochrome, Color-safe, Night Red, and
// any new one not given a home yet) are home to all of them: a player who needs
// one of those to see the game well can find every pet without leaving it.

/** The pet that lives in a theme, or null where any of them can turn up. */
export function petOf(theme) {
  return Object.keys(PETS).find((id) => PETS[id].includes(theme)) || null;
}

/** One of a list, at random. */
const any = (list) => list[Math.floor(Math.random() * list.length)];
/** A whole number of zero or more (anything else reads as 0). */
const whole = (n) => (Number.isInteger(n) && n > 0 ? n : 0);
/** The pets in a list that exist, each once. */
const known = (list) =>
  Array.isArray(list) ? [...new Set(list)].filter((id) => Object.hasOwn(PETS, id)) : [];

/** What a pet can have on: things that are shared once a pet has earned them. */
export const KINDS = ['hat', 'eyes', 'scarf', 'ride'];
/** How many hearts a pet needs to earn its thing of this kind (its hat, say). */
const needed = (kind) => CONFIG.PET_REWARDS.find(([, what]) => what === kind)[0];

/** A saved record, checked: unknown pets and damaged values are left out. */
function tidy(raw) {
  const s = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const have = {};
  const gifts = Array.isArray(s.gifts) ? s.gifts.filter((g) => typeof g === 'string') : [];
  for (const id of Object.keys(PETS)) {
    const p = s.have?.[id];
    if (!p || typeof p !== 'object') continue;
    const at = typeof p.at === 'string' && !Number.isNaN(Date.parse(p.at)) ? p.at : new Date().toISOString();
    if (p.hearts !== undefined) {
      have[id] = { at, hearts: whole(p.hearts), wear: p.wear };
      continue;
    }
    // Saved before there were hearts: each time it was found again counts as it
    // would now, and it has on what it earned with that.
    const hearts = Math.max(0, whole(p.friend) - 1) * CONFIG.PET_AGAIN_HEARTS;
    const got = CONFIG.PET_REWARDS.filter(([n]) => hearts >= n);
    have[id] = { at, hearts, wear: Object.fromEntries(got.map(([, kind]) => [kind, id])) };
    gifts.push(...got.map(([n]) => `${id}:${n}`));
  }
  // what each has on: only things that some pet has earned
  for (const pet of Object.values(have)) {
    const wear = {};
    for (const kind of KINDS) {
      const from = pet.wear?.[kind];
      if (typeof from === 'string' && Object.hasOwn(have, from) && have[from].hearts >= needed(kind))
        wear[kind] = from;
    }
    pet.wear = wear;
  }
  return {
    have,
    out: known(s.out).filter((id) => have[id]),
    dry: whole(s.dry),
    news: known(s.news).filter((id) => have[id]),
    gifts: [...new Set(gifts)].filter((g) => {
      const [id, at] = g.split(':');
      return Object.hasOwn(have, id) && CONFIG.PET_REWARDS.some(([n]) => String(n) === at);
    }),
  };
}
/**
 * Gives a pet of record `s` some hearts. Returns what it earns with them, a
 * list of { id, kind, trick (which of its three, from 1, when it's a trick) }.
 * A pet with nothing of that kind on puts its new thing straight on.
 */
function addHearts(s, id, n) {
  const pet = s.have[id];
  const before = pet.hearts;
  pet.hearts += n;
  const earned = [];
  CONFIG.PET_REWARDS.forEach(([at, kind], i) => {
    if (before >= at || pet.hearts < at) return;
    if (kind === 'trick') {
      earned.push({
        id,
        kind,
        trick: CONFIG.PET_REWARDS.slice(0, i + 1).filter(([, k]) => k === kind).length,
      });
    } else {
      pet.wear[kind] ??= id;
      earned.push({ id, kind });
    }
    s.gifts.push(`${id}:${at}`);
  });
  return earned;
}
/** The player's own record. */
const own = () => tidy(Store.get(KEY, {}));
/**
 * Record `s` with every pet in it, and enough hearts on each for everything
 * they earn, with nothing left to tell the player about.
 */
function complete(s) {
  const all = CONFIG.PET_REWARDS.at(-1)[0];
  for (const id of Object.keys(PETS)) {
    s.have[id] ??= { at: new Date().toISOString(), hearts: 0, wear: {} };
    s.have[id].hearts = Math.max(s.have[id].hearts, all);
  }
  return { ...s, news: [], gifts: [] };
}
/** Is pet debug mode on? */
const debug = () => Store.get(DEBUG_ON, false) === true;
/** The record in use: the player's own or, in pet debug mode, that one's (made from the player's own at first). */
const saved = () => (debug() ? complete(tidy(Store.get(DEBUG_KEY) ?? Store.get(KEY, {}))) : own());
/** Saves the record in use. */
const save = (s) => Store.set(debug() ? DEBUG_KEY : KEY, s);

export const Pets = {
  /** Pet debug mode on or off (see the top of this file). Returns the new state. */
  toggleDebug() {
    if (debug()) Store.remove(DEBUG_ON);
    else Store.set(DEBUG_ON, true);
    Store.remove(DEBUG_KEY); // (a fresh start each time)
    return debug();
  },

  /** The pets found, in PETS order. */
  found() {
    return Object.keys(saved().have);
  },

  /** Has the player found this one? */
  has(id) {
    return Object.hasOwn(saved().have, id);
  },

  /** A pet's hearts (0 if it hasn't been found). */
  hearts(id) {
    return saved().have[id]?.hearts || 0;
  },

  /** Has pet `from` earned its thing of this kind ('hat', 'eyes', 'scarf' or 'ride')? */
  earned(kind, from) {
    return this.has(from) && this.hearts(from) >= needed(kind);
  },

  /**
   * What a pet has on and how many tricks it has learned: the `look` for
   * js/pet-show.js.
   */
  look(id) {
    const pet = saved().have[id];
    if (!pet) return {};
    const tricks = CONFIG.PET_REWARDS.filter(([at, kind]) => kind === 'trick' && pet.hearts >= at).length;
    return { ...pet.wear, tricks };
  },

  /** Puts something on a pet: the thing of `kind` that pet `from` earned, or nothing (null). */
  wear(id, kind, from) {
    const s = saved();
    if (!s.have[id] || (from && !this.earned(kind, from))) return;
    if (from) s.have[id].wear[kind] = from;
    else delete s.have[id].wear[kind];
    save(s);
  },

  /** The pets that have earned something since the player last opened their page. */
  gifts() {
    return [...new Set(saved().gifts.map((g) => g.split(':')[0]))];
  },
  /**
   * What this pet has earned that the player hasn't seen yet: a list of the
   * hearts each thing was earned at. It counts as seen from now on.
   */
  takeGifts(id) {
    const s = saved();
    const mine = s.gifts.filter((g) => g.startsWith(`${id}:`));
    if (mine.length) save({ ...s, gifts: s.gifts.filter((g) => !mine.includes(g)) });
    return mine.map((g) => Number(g.split(':')[1]));
  },

  /** A pet's name, in the game's language. */
  name(id) {
    return tr(`pet.${id}`);
  },
  /** The kind of place it lives in ("the sea"), in the game's language. */
  home(id) {
    return tr(`pet.${id}.home`);
  },

  /** How many can be out at once: one, and one more for each of the two perks that's on. */
  slots() {
    return 1 + Number(Unlocks.perkOn('secondPet')) + Number(Unlocks.perkOn('thirdPet'));
  },

  /** The pets that are out now: the last ones chosen, as many as there's room for. */
  out() {
    return saved().out.slice(-this.slots());
  },

  /**
   * Put a pet out, or away if it's out. With no room left it takes the place
   * of the one that's been out the longest. Returns true if it's out now.
   */
  toggle(id) {
    const s = saved();
    if (!s.have[id]) return false;
    const was = this.out();
    const out = was.includes(id) ? was.filter((p) => p !== id) : [...was, id].slice(-this.slots());
    save({ ...s, out });
    return out.includes(id);
  },

  /**
   * The chance (0 to 1) that a win finds a pet. `stars`: the win's. `prevBest`:
   * the best stars on this puzzle before it, null on a first win. A replay that
   * beats them counts as a new win; one that doesn't has a slight chance, with
   * enough stars, or none.
   */
  chance(stars, prevBest = null) {
    if (prevBest !== null && stars <= prevBest)
      return stars >= CONFIG.PET_REPLAY_STARS ? CONFIG.PET_REPLAY_CHANCE : 0;
    const [, base] = CONFIG.PET_CHANCE.find(([least]) => stars >= least);
    return base * (1 + CONFIG.PET_RANK_BONUS * (Ranks.index() + 1));
  },

  /**
   * A win. The pets that are out get a heart each, and another may turn up.
   * Returns { found, earned }: `found` is { id, fresh (never found before),
   * hearts (what it has now) } or null; `earned` a list of what any of them
   * earned (addHearts). A replay that doesn't beat the player's best gives no
   * hearts.
   */
  win(win) {
    // Pet debug mode: the player's own pets have the win too, or a level won for
    // the first time would be lost to them. (They tell the player afterwards.)
    if (debug()) {
      const mine = own();
      this.count(mine, win, Math.min(this.slots(), mine.out.length || 1));
      Store.set(KEY, mine);
    }
    const s = saved();
    const result = this.count(s, win);
    save(s);
    return result;
  },

  /** Counts a win in record `s`, where `room` pets can be out: see win, which saves it. */
  count(s, { stars, prevBest = null, theme }, room = this.slots()) {
    const counts = prevBest === null || stars > prevBest;
    const earned = counts ? s.out.slice(-room).flatMap((id) => addHearts(s, id, 1)) : [];
    const found = this.find(s, { stars, prevBest, counts, theme, room });
    if (found && !found.fresh) {
      earned.push(...addHearts(s, found.id, CONFIG.PET_AGAIN_HEARTS));
      found.hearts = s.have[found.id].hearts;
    }
    return { found, earned };
  },

  /**
   * Does a win find a pet? Puts it in record `s`, and returns { id, fresh,
   * hearts } or null. `counts`: it's a first win, or one that beats the
   * player's best. After PET_SURE_AFTER wins in a row with nothing, the next
   * one always finds a pet. (Replays that don't beat the player's best aren't
   * counted, either way.)
   */
  find(s, { stars, prevBest, counts, theme, room }) {
    const sure = counts && s.dry >= CONFIG.PET_SURE_AFTER;
    if (!sure && Math.random() >= this.chance(stars, prevBest)) {
      if (counts) s.dry++;
      return null;
    }
    if (counts) s.dry = 0;
    const id = petOf(theme) || any(Object.keys(PETS));
    const fresh = !s.have[id];
    if (fresh) {
      s.have[id] = { at: new Date().toISOString(), hearts: 0, wear: {} };
      s.news.push(id);
      // it comes along straight away if there's room
      if (s.out.length < room) s.out.push(id);
    }
    return { id, fresh, hearts: s.have[id].hearts };
  },

  /** The pets found that the player hasn't been shown yet, the first found first. */
  news() {
    return saved().news;
  },
  /** This one's card has been shown. */
  shown(id) {
    const s = saved();
    if (s.news.includes(id)) save({ ...s, news: s.news.filter((p) => p !== id) });
  },

  /**
   * Fold a record from a backup or cloud save into the one here, so loading an
   * older save never loses a pet or what it earned: every pet of both, with its
   * earliest date and the most hearts. Who's out, and what each has on, come
   * from the one being loaded. (Always the player's own, in pet debug mode too.)
   */
  merge(other) {
    const s = own();
    const o = tidy(other);
    const have = {};
    for (const id of Object.keys(PETS)) {
      const both = [s.have[id], o.have[id]].filter(Boolean);
      if (!both.length) continue;
      have[id] = {
        at: both.map((p) => p.at).sort()[0],
        hearts: Math.max(...both.map((p) => p.hearts)),
        // (a save from before there were hearts has no say in the clothes)
        wear: (s.have[id] && other?.have?.[id]?.hearts === undefined ? s : o).have[id].wear,
      };
    }
    return {
      have,
      out: o.out.length ? o.out : s.out,
      dry: Math.max(s.dry, o.dry),
      news: [...new Set([...s.news, ...o.news])].filter((id) => s.news.includes(id) || !s.have[id]),
      // (a dot for what's new here: the other save's, unless this one had earned it already)
      gifts: [...new Set([...s.gifts, ...o.gifts])].filter((g) => {
        const [id, at] = g.split(':');
        return s.gifts.includes(g) || (s.have[id]?.hearts || 0) < Number(at);
      }),
    };
  },
};

// a backup or cloud save being loaded: its pets are added to the ones here
MERGE_ON_RESTORE[KEY] = (loaded) => Pets.merge(loaded);
