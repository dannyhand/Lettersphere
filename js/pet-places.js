// Where the player's pets stand: on the crossword while a level is played, and
// under the logo on the main menu. js/app.js says which screen is up
// (PetPlaces.show) and when something about the pets changed (refresh).
//
// On the crossword a pet stands on top of a letter square with nothing above
// it, and now and then hops to another. It never stands over a letter, and a
// tap on it goes to the pet, not to the squares.
//
// The drawings and moves (js/pet-show.js and what it loads) are only loaded
// once a pet is out, so they don't slow the start for a player with none.

import { Pets } from './pets.js';
import { Motion } from './motion.js';
import { tr } from './i18n.js';

let kit = null; // js/pet-show.js, once it's been asked for (a promise)
/**
 * Loads js/pet-show.js the first time it's needed; the same promise every time
 * after. If it couldn't be loaded, the next call tries again.
 */
export function petKit() {
  kit ??= import('./pet-show.js').catch((err) => {
    kit = null;
    throw err;
  });
  return kit;
}

let lastWord = ''; // the last word that went on the crossword, for the parrot to say
/** What a pet has on and knows, for js/pet-show.js: what's saved, and the word to say. */
export const petLook = (id) => ({ ...Pets.look(id), word: () => lastWord || tr('pets.hello') });

// ---------- on the crossword ----------
// A pet is this many squares wide: a little over one, or more where there's
// room around it (`roomy` spots, used when the crossword has enough of them),
// as squares are small on a big crossword.
const SIZE = 1.1;
const SIZE_ROOMY = 1.4;
const APART = 2.2; // squares kept between two pets
const SINK = 0.05; // how far into the square's top edge the feet go
const HOP_EVERY = [14000, 32000]; // ms between hops (one pet at a time)

let board = null; // the game's Board (js/board.js), given once by init
let onBoard = []; // [{ pet, spot }]
let size = SIZE;
let hopTimer = 0;
let screen = ''; // the screen that's up
let run = 0; // counts refreshes: an older one still loading gives way

/**
 * The squares a pet can stand on: { key, r, c, el, top (on the first row),
 * roomy, left and right (is there room beside it there?), floor ({ left, right }:
 * and a square to put something on, for the tricks that do) }.
 */
function spots() {
  /** Is there a letter square here? */
  const taken = (r, c) => board.cells.has(`${r},${c}`);
  const out = [];
  for (const [key, cell] of board.cells) {
    const [r, c] = key.split(',').map(Number);
    if (taken(r - 1, c)) continue;
    const roomy = !taken(r - 1, c - 1) && !taken(r - 1, c + 1) && !taken(r - 2, c);
    const left = c > 0 && !taken(r - 1, c - 1);
    const right = c < board.level.cols - 1 && !taken(r - 1, c + 1);
    const floor = { left: left && taken(r, c - 1), right: right && taken(r, c + 1) };
    out.push({ key, r, c, el: cell.el, top: r === 0, roomy, left, right, floor });
  }
  return out;
}

/** The spots to use for `n` pets, and how big the pets are on them. */
function choose(n) {
  const all = spots();
  // above the first row there's only what's left over around the crossword
  const cell = all[0]?.el.offsetWidth || 0;
  const above = board.el.offsetTop - board.area.offsetTop > cell * SIZE_ROOMY;
  const inside = all.filter((s) => !s.top || above);
  const roomy = inside.filter((s) => s.roomy);
  if (roomy.length >= n * 2 + 1) return { list: roomy, size: SIZE_ROOMY };
  return { list: inside.length >= n ? inside : all, size: SIZE };
}

/** How far apart two spots are, in squares. */
const apart = (a, b) => Math.hypot(a.r - b.r, a.c - b.c);

/** One of a list, at random. */
const any = (list) => list[Math.floor(Math.random() * list.length)];

/** Put a pet on its spot: its box is `size` squares wide, with its feet on the square's top edge. */
function stand(it) {
  const { el, floor } = it.spot;
  it.pet.floor = floor;
  const w = el.offsetWidth;
  const box = w * size;
  const s = it.pet.el.style;
  s.width = s.height = `${box.toFixed(1)}px`;
  s.left = `${(el.offsetLeft + w / 2 - box / 2).toFixed(1)}px`;
  s.top = `${(el.offsetTop + w * SINK - it.foot * box).toFixed(1)}px`;
}

/**
 * Turn a pet to the side where there's room, so what it throws, breathes or
 * opens in front of it is in nobody's way; with room on both (or neither),
 * toward the middle of the crossword.
 */
const faceIn = (it) => {
  const { left, right, c } = it.spot;
  it.pet.face(left === right ? c < (board.level.cols - 1) / 2 : right);
};

/** Take the pets off the crossword. */
function clearBoard() {
  clearTimeout(hopTimer);
  for (const { pet } of onBoard) {
    pet.stop();
    pet.el.remove();
  }
  onBoard = [];
}

/** Put the pets that are out on the crossword, each on a spot of its own. */
function fillBoard({ Pet, petFoot }, ids) {
  clearBoard();
  const { list, size: big } = choose(ids.length);
  size = big;
  for (const id of ids) {
    const free = list.filter((s) => !onBoard.some((o) => o.spot === s));
    if (!free.length) break;
    const far = free.filter((s) => onBoard.every((o) => apart(o.spot, s) >= APART));
    const it = { pet: new Pet(id, petLook(id)), spot: any(far.length ? far : free), foot: petFoot(id) };
    onBoard.push(it);
    stand(it);
    faceIn(it);
    it.pet.el.addEventListener('click', () => it.pet.pat());
    board.el.append(it.pet.el);
  }
}

/** Hops one pet to another square nearby, in an arc; then waits for the next time. */
function hopSoon() {
  clearTimeout(hopTimer);
  if (screen !== 'play' || !onBoard.length) return;
  hopTimer = setTimeout(
    () => {
      if (!document.hidden && !Motion.reduced && board.level) hop(any(onBoard));
      hopSoon();
    },
    HOP_EVERY[0] + Math.random() * (HOP_EVERY[1] - HOP_EVERY[0])
  );
}

/** One pet jumps from its square to another. */
function hop(it) {
  if (it.pet.busy) return; // (in the middle of a trick: next time)
  const { list } = choose(onBoard.length);
  const free = list
    .filter((s) => onBoard.every((o) => (o === it ? s.key !== it.spot.key : apart(o.spot, s) >= 1.5)))
    .sort((a, b) => apart(it.spot, a) - apart(it.spot, b));
  // one of the nearest few; or, for a trick that needs more floor than there is
  // here, the nearest two with a square on both sides
  const wide = it.pet.needsRoom ? free.filter((s) => s.floor.left && s.floor.right) : [];
  const to = any(wide.length ? wide.slice(0, 2) : free.slice(0, 4));
  if (!to) return;
  const { el } = it.pet;
  const from = { x: el.offsetLeft, y: el.offsetTop };
  const far = apart(it.spot, to);
  it.spot = to;
  stand(it);
  const dx = from.x - el.offsetLeft;
  const dy = from.y - el.offsetTop;
  const high = el.offsetHeight * (0.7 + far * 0.12); // the arc's height
  const steps = 10;
  const ms = Math.min(1000, 420 + far * 90);
  it.pet.face(dx < 0);
  it.pet.flyTo(
    Array.from({ length: steps + 1 }, (_, i) => {
      const t = i / steps;
      const y = dy * (1 - t) - 4 * high * t * (1 - t);
      return { transform: `translate(${(dx * (1 - t)).toFixed(1)}px,${y.toFixed(1)}px)` };
    }),
    ms
  );
  // landed: round to the side with room again
  setTimeout(() => onBoard.includes(it) && it.spot === to && faceIn(it), ms + 300);
}

// ---------- on the menu ----------
// The places under the logo, filled in this order: right of it, left of it,
// and in front of it. All of them stand on the game's name: the first two at its
// ends, so there's only floor on one side of them.
const MENU_SPOTS = ['right', 'left', 'middle'];
let onMenu = [];

/** Take the pets off the menu. */
function clearMenu() {
  for (const pet of onMenu) {
    pet.stop();
    pet.el.remove();
  }
  onMenu = [];
}

/** Put the pets that are out on the menu. */
function fillMenu({ Pet, petPalette }, ids) {
  // (the same pets are already there, in the right colours: they carry on)
  if (onMenu.map((p) => p.id).join() === ids.join() && onMenu.every((p) => p.palette === petPalette()))
    return;
  clearMenu();
  const box = document.getElementById('menu-pets');
  ids.forEach((id, i) => {
    // (each in a place of its own, turned toward the middle)
    const pet = new Pet(id, petLook(id));
    pet.el.classList.add(`at-${MENU_SPOTS[i]}`);
    pet.face(MENU_SPOTS[i] === 'left');
    pet.floor = { left: MENU_SPOTS[i] !== 'left', right: MENU_SPOTS[i] !== 'right' };
    pet.el.addEventListener('click', () => pet.pat());
    box.append(pet.el);
    onMenu.push(pet);
  });
}

/** Puts what each pet has on now on its picture, where that has changed. */
function dressAll() {
  for (const pet of [...onMenu, ...onBoard.map((it) => it.pet)]) {
    const look = petLook(pet.id);
    if (JSON.stringify(look) !== JSON.stringify(pet.look)) pet.dress(look);
  }
}

/** The pets on the screen that's up move; the others hold still, with no timers running. */
function wake() {
  for (const pet of onMenu) screen === 'menu' ? pet.start() : pet.stop();
  for (const { pet } of onBoard) screen === 'play' ? pet.start() : pet.stop();
  if (screen === 'play') hopSoon();
  else clearTimeout(hopTimer);
}

export const PetPlaces = {
  /** `b`: the game's Board. */
  init(b) {
    board = b;
    // the crossword was fitted to another size: everyone back onto their squares
    new ResizeObserver(() => {
      for (const it of onBoard) if (it.spot.el.isConnected) stand(it);
    }).observe(b.el);
  },

  /** A screen came up (js/app.js show). */
  show(name) {
    screen = name;
    if (name === 'menu' || name === 'play') this.refresh();
    else wake();
  },

  /**
   * Put the right pets in the right places: after a screen or a level came
   * up, or the player changed who's out or the theme. On the crossword, pets already
   * standing on this level's squares stay where they are.
   */
  async refresh() {
    const mine = ++run;
    const ids = Pets.out();
    if (!ids.length) {
      clearBoard();
      clearMenu();
      return;
    }
    let show;
    try {
      show = await petKit();
    } catch {
      return; // (offline, and never downloaded: no pets this time)
    }
    if (mine !== run) return;
    // (the pets already there keep their place; they may have other clothes on now)
    if (screen === 'menu') fillMenu(show, ids);
    if (screen === 'play' && board.level) {
      const same =
        onBoard.map((o) => o.pet.id).join() === ids.join() &&
        onBoard.every((o) => o.spot.el.isConnected && o.pet.palette === show.petPalette());
      if (!same) fillBoard(show, ids);
    }
    dressAll();
    wake();
  },

  /** A word went on the crossword. */
  heard(word) {
    lastWord = word.toUpperCase();
  },

  /**
   * A level was won: the pets on the crossword jump for joy, or go for a ride if
   * they have something to ride. `hearts`: the win gave each of them one (and
   * perhaps something new to wear).
   */
  cheer(hearts) {
    dressAll();
    onBoard.forEach(({ pet }, i) =>
      setTimeout(() => pet.play(pet.look.ride ? 'ride' : 'cheer', hearts), 250 + i * 160)
    );
  },
};
