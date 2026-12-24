// Pets: little animals found by winning levels.
//
// Every pet lives in one kind of place (its home), and every theme belongs to
// a home (PETS below): a win can turn up the pet of the theme being played.
// Found pets keep the player company on the crossword and the main menu, one
// at a time, or up to three with the Second Pet and Third Pet perks
// (js/unlocks.js). Pets are company only: they give no hints, rockets, points
// or stars, and change nothing on the leaderboards.
//
// Finding one (roll): the chance goes by the win's stars and grows with the
// player's Star Rank (CONFIG.PET_* in js/config.js). Finding a pet the player
// already has makes it a better friend: its friendship goes up by one.
//
// This file is the rules and the saved record. Who does what else:
//   js/pet-art.js     the drawings (made by tools/pet-art.mjs)
//   js/pet-moves.js   how each one moves
//   js/pet-colours.js their colours on the themes that have only a few
//   js/pet-show.js    one pet on the page: its picture and its timers
//   js/pet-places.js  where they stand, on the crossword and the menu
//   js/pet-page.js    the Pets page and the card for a new one
//   css/pets.css      their looks
//
// Saved as 'pets' (in backups and cloud saves, and kept through Reset):
//   have  { owl: { at: '2026-12-23T...', friend: 3 } }: the pets found, when,
//         and the friendship so far (1 when found)
//   out   ['owl']: the ones the player has chosen to have out, the longest
//         out first. As many as there's room for are shown (slots), the last
//         ones chosen.
//   dry   wins in a row that found nothing (replays that didn't count left out)
//   news  ['owl']: found, but the player hasn't been shown the card yet
//
// Adding a pet: a line in PETS (with its home's themes), its drawing and moves
// (js/pet-art.js, js/pet-moves.js), and its words in js/i18n/ (pet.<id>,
// pet.<id>.home). A new theme goes in the list of the home it suits.

import { CONFIG } from './config.js';
import { Store } from './storage.js';
import { Unlocks } from './unlocks.js';
import { Ranks } from './ranks.js';
import { MERGE_ON_RESTORE } from './progress.js';
import { tr } from './i18n.js';

const KEY = 'pets';

/** Each pet and the themes that are its home, in the order the Pets page shows them. */
export const PETS = {
  // the sea
  octopus: ['coral', 'seaside', 'deep-sea', 'reef', 'lighthouse'],
  // ice and snow
  penguin: ['glacier', 'aurora', 'winter-lights'],
  // the woods
  hedgehog: ['sage', 'forest', 'autumn', 'campfire'],
  // gardens and fields
  rabbit: [
    'daylight',
    'mint',
    'blossom',
    'sunflower',
    'meadow',
    'lavender',
    'lilac',
    'greenhouse',
    'picnic',
    'citrus',
  ],
  // ponds
  turtle: ['lagoon', 'swamp'],
  // rainy days
  snail: ['storm', 'rainy-window', 'watercolor'],
  // the desert
  snake: ['clay', 'dunes', 'canyon'],
  // fire, castles and caves of gold
  dragon: ['ember', 'lantern', 'volcano', 'castle', 'treasure'],
  // caves
  bat: ['plum', 'stone', 'glowshrooms', 'crystal-cave'],
  // the night sky
  owl: ['midnight', 'dusk', 'cosmos', 'noir', 'ringworld', 'constellations'],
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
  ],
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
const known = (list) => (Array.isArray(list) ? [...new Set(list)].filter((id) => id in PETS) : []);

/** A saved record, checked: unknown pets and damaged values are left out. */
function tidy(raw) {
  const s = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const have = {};
  for (const id of Object.keys(PETS)) {
    const p = s.have?.[id];
    if (!p || typeof p !== 'object') continue;
    const at = typeof p.at === 'string' && !Number.isNaN(Date.parse(p.at)) ? p.at : new Date().toISOString();
    have[id] = { at, friend: Math.max(1, whole(p.friend)) };
  }
  return {
    have,
    out: known(s.out).filter((id) => have[id]),
    dry: whole(s.dry),
    news: known(s.news).filter((id) => have[id]),
  };
}
/** The saved record. */
const saved = () => tidy(Store.get(KEY, {}));

export const Pets = {
  /** The pets found, in PETS order. */
  found() {
    return Object.keys(saved().have);
  },

  /** Has the player found this one? */
  has(id) {
    return id in saved().have;
  },

  /** A found pet's friendship (how many times it's been found; 0 if it hasn't). */
  friendship(id) {
    return saved().have[id]?.friend || 0;
  },

  /** A pet's name, and its home's, in the game's language. */
  name(id) {
    return tr(`pet.${id}`);
  },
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
    Store.set(KEY, { ...s, out });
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
   * A win: does a pet turn up? Returns { id, fresh (never found before),
   * friend (its friendship now) }, or null. After PET_SURE_AFTER wins in a row
   * with nothing, the next one always finds a pet. (Replays that don't beat
   * the player's best aren't counted, either way.)
   */
  roll({ stars, prevBest = null, theme }) {
    const s = saved();
    const counts = prevBest === null || stars > prevBest;
    const sure = counts && s.dry >= CONFIG.PET_SURE_AFTER;
    if (!sure && Math.random() >= this.chance(stars, prevBest)) {
      if (counts) Store.set(KEY, { ...s, dry: s.dry + 1 });
      return null;
    }
    const id = petOf(theme) || any(Object.keys(PETS));
    const fresh = !s.have[id];
    const friend = fresh ? 1 : s.have[id].friend + 1;
    s.have[id] = { at: fresh ? new Date().toISOString() : s.have[id].at, friend };
    if (fresh) {
      s.news.push(id);
      // it comes along straight away if there's room
      if (s.out.length < this.slots()) s.out.push(id);
    }
    Store.set(KEY, { ...s, dry: counts ? 0 : s.dry });
    return { id, fresh, friend };
  },

  /** The pets found that the player hasn't been shown yet, the first found first. */
  news() {
    return saved().news;
  },
  /** This one's card has been shown. */
  shown(id) {
    const s = saved();
    if (s.news.includes(id)) Store.set(KEY, { ...s, news: s.news.filter((p) => p !== id) });
  },

  /**
   * Fold a record from a backup or cloud save into the one here, so loading an
   * older save never loses a pet: every pet of both, with its earliest date
   * and its greater friendship. Who's out comes from the one being loaded.
   */
  merge(other) {
    const s = saved();
    const o = tidy(other);
    const have = {};
    for (const id of Object.keys(PETS)) {
      const both = [s.have[id], o.have[id]].filter(Boolean);
      if (!both.length) continue;
      have[id] = {
        at: both.map((p) => p.at).sort()[0],
        friend: Math.max(...both.map((p) => p.friend)),
      };
    }
    return {
      have,
      out: o.out.length ? o.out : s.out,
      dry: Math.max(s.dry, o.dry),
      news: [...new Set([...s.news, ...o.news])].filter((id) => s.news.includes(id) || !s.have[id]),
    };
  },
};

// a backup or cloud save being loaded: its pets are added to the ones here
MERGE_ON_RESTORE[KEY] = (loaded) => Pets.merge(loaded);
