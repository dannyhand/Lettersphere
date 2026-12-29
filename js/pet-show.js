// A pet on the page: its picture, and the timers that keep it lively.
//
//   const pet = new Pet('owl', look);
//   box.append(pet.el);
//   pet.start();      it breathes, fidgets and does its tricks by itself
//   pet.play('hoot'); one trick now (or 'cheer' or 'heart', which all can do)
//   pet.pat();        the player tapped it
//   pet.dress(look);  other clothes, or a new trick
//   pet.stop();       still, with no timers running
//
// `look` is what it wears and knows: { hat, eyes, scarf, ride (each the pet
// that thing is from, or nothing), tricks (how many of its three to learn it
// has), word (a function: the word the parrot says) }.
//
// pet.floor says whether there's something to stand on beside it: { left, right }.
// Tricks that need more than there is wait until it stands somewhere wider. Without
// it (on the pet's own page) there's room for everything.
//
// Where a pet stands is js/pet-places.js's job, and which ones are out js/pets.js's;
// this file knows nothing about the game. The drawings are js/pet-art.js, the
// clothes js/pet-wear.js, the moves js/pet-moves.js, js/pet-tricks.js and
// js/pet-rides.js, and the colours a few themes give them js/pet-colours.js.
import { ART } from './pet-art.js';
import { MOVES, SHARED } from './pet-moves.js';
import { TRICKS } from './pet-tricks.js';
import { rideMove, rideItem } from './pet-rides.js';
import { clothes, item } from './pet-wear.js';
import { Motion } from './motion.js';
import { recolour, petPalette } from './pet-colours.js';

export { petPalette }; // (js/pet-places.js: were these made for the theme showing now?)

const SVG = 'http://www.w3.org/2000/svg';

/** Counts the pictures made, so every one has its own ids (see js/pet-art.js). */
let copies = 0;

/** SVG text ready for the page: its ids its own, and in the colours of the theme showing. */
const ready = (key, svg) => recolour(key, svg, petPalette()).replaceAll('~', `pet${++copies}-`);

/** A new, empty <svg> for a picture. */
function emptySvg(view) {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', view);
  svg.setAttribute('class', 'pet-svg');
  svg.setAttribute('aria-hidden', 'true');
  return svg;
}

/**
 * One pet's picture, a new <svg>, in the colours the theme showing gives it.
 * `shadow`: its shape only, in the text colour of wherever it's put.
 */
export function petSvg(id, shadow = false) {
  const svg = emptySvg('0 0 128 128');
  const art = shadow ? inShadow(ART[id].svg).replaceAll('~', `pet${++copies}-`) : ready(id, ART[id].svg);
  // (land: what a trick can sink into the ground, with everything else over it)
  svg.innerHTML = `<g class="land">${art}</g>`;
  svg.style.transformOrigin = `50% ${petFoot(id) * 100}%`;
  return svg;
}
/** Every colour of a drawing turned into the text's: only its shape is left. */
const inShadow = (svg) => svg.replace(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/gi, 'currentColor');

/**
 * Something a pet can wear or ride, by itself, as a new <svg>. `kind`: 'hat',
 * 'eyes', 'scarf' or 'ride'; `from`: the pet that earns it; `shadow`: as petSvg.
 */
export function itemSvg(kind, from, shadow = false) {
  const { view, svg: art } = kind === 'ride' ? rideItem(from) : item(kind, from);
  const svg = emptySvg(view);
  svg.innerHTML = shadow ? inShadow(art).replaceAll('~', `pet${++copies}-`) : ready(`${kind}/${from}`, art);
  return svg;
}

/** Puts the clothes of `look` on a picture of pet `id`, in place of any it had on. */
function putOn(svg, id, look) {
  for (const [kind, art] of Object.entries(clothes(id, look)))
    for (const el of svg.querySelectorAll(`.w-${kind}`))
      el.innerHTML = art && ready(`${kind}/${look[kind]}/${id}`, art);
  // the snail's two eyes keep together under a hat or behind glasses
  svg.classList.toggle('tied', id === 'snail' && Boolean(look.hat || look.eyes));
}

/** The names of every trick pet `id` can know: the four it's found with, then the three it learns. */
export const tricksOf = (id) => [...Object.keys(MOVES[id].acts), ...TRICKS[id].map((t) => t.name)];

/** How far down its square a pet's feet are, from 0 to 1. */
export const petFoot = (id) => ART[id].foot / 128;

/** A transform in the drawing's units (128 across), for the picture itself, whatever its size. */
const inPercent = (transform) =>
  transform.replace(/(-?[\d.]+)px/g, (_, v) => `${Math.round((v / 1.28) * 100) / 100}%`);

/**
 * Starts a move on a picture; returns its animations (one for each part).
 * A part the pet doesn't have is left out, so shared moves suit every pet.
 */
export function animateMove(svg, move) {
  const out = [];
  const parts = { ...move.parts };
  // `top` (a hat in front of the turtle's shell) goes with the head unless the move says otherwise
  if (parts.head) parts.top ??= parts.head;
  // the snail's eyes tied together (putOn): both go the way of one of them
  if (svg.classList.contains('tied') && (parts.stalkA || parts.stalkB)) {
    parts.stalks = parts.stalkA || parts.stalkB;
    delete parts.stalkA;
    delete parts.stalkB;
  }
  for (const [part, steps] of Object.entries(parts)) {
    const frames = steps.map(([offset, transform, opacity, easing = 'ease-in-out']) => ({
      offset,
      transform: part === 'trip' ? inPercent(transform) : transform,
      easing,
      ...(opacity === undefined ? null : { opacity }),
    }));
    // trip: the whole picture goes along, the pet and what it's riding. As an
    // ordinary element the browser can move it without drawing it again.
    if (part === 'trip') out.push(svg.animate(frames, { duration: move.ms }));
    // (a part can be in two pieces with another between them, like the penguin's head)
    for (const el of svg.querySelectorAll(`.p-${part}`)) out.push(el.animate(frames, { duration: move.ms }));
  }
  return out;
}

/**
 * Puts a move's props on a picture, hidden until the move shows them; returns
 * them, to be taken away after it. Each is [where, SVG text]: 'over' or 'under'
 * the pet, staying where they are when it jumps; 'front' or 'back', going with
 * it; or a part's name ('head'), going with that.
 */
function addProps(svg, { key, props, ground }) {
  const land = svg.querySelector('.land');
  const all = svg.querySelector('.p-all');
  // `ground`: below this height the pet is out of sight, down a hole or in a hat
  land.style.clipPath = ground ? `path('M-200-300H330V${ground}H-200Z')` : '';
  return props
    .filter(([, art]) => art)
    .map(([where, art], i) => {
      const g = document.createElementNS(SVG, 'g');
      g.innerHTML = ready(key && `${key}/${i}`, art);
      if (where === 'over') svg.append(g);
      else if (where === 'under') land.prepend(g);
      else if (where === 'back') all.prepend(g);
      else (where === 'front' ? all : svg.querySelector(`.p-${where}`)).append(g);
      return g;
    });
}

/** A move with a heart floating up as it starts. */
function withHeart(move) {
  const heart = SHARED.heart.parts.heart.map(([t, ...rest]) => [
    Math.min(1, (t * SHARED.heart.ms) / move.ms),
    ...rest,
  ]);
  return { ...move, parts: { ...move.parts, heart } };
}

/** A random number of milliseconds, `a` to `b`. */
const between = (a, b) => a + Math.random() * (b - a);

export class Pet {
  /** `id`: which animal, a key of ART; `look`: see the top. It stays still until start(). */
  constructor(id, look = {}) {
    this.id = id;
    this.el = document.createElement('span');
    this.el.className = `pet pet-${id}`;
    this.el.style.setProperty('--foot', `${petFoot(id) * 100}%`);
    this.el.style.setProperty('--foot-n', petFoot(id));
    // turned to face the other way, and breathing: two layers, as each has its own transform
    this.turn = document.createElement('span');
    this.turn.className = 'pet-turn';
    this.air = document.createElement('span');
    this.air.className = 'pet-air';
    this.svg = petSvg(id);
    this.palette = petPalette(); // whose colours it's in
    this.air.append(this.svg);
    this.turn.append(this.air);
    this.el.append(this.turn);
    this.dress(look);
    this.playing = []; // the animations of the move being played
    this.props = []; // and what was put in the picture for it
    this.floor = null; // is there floor to its left and right? (see the top of this file)
    this.bag = []; // the acts still to come before any is repeated
    this.last = null;
    this.timer = 0;
    this.nextAct = 0;
    this.busyUntil = 0; // when the move being played ends
  }

  /** Puts on what `look` says (see the top of this file), and learns or forgets tricks to match. */
  dress(look) {
    this.look = look;
    putOn(this.svg, this.id, look);
    this.bag = []; // (a new shuffle, with the new tricks in it)
  }

  /** Every trick it can do, by name: its own four, the ones it has learned, and a ride if it has one. */
  get acts() {
    const learned = TRICKS[this.id].slice(0, this.look.tricks || 0).map((t) => t.name);
    return [...Object.keys(MOVES[this.id].acts), ...learned, ...(this.look.ride ? ['ride'] : [])];
  }

  /**
   * One trick (or a shared move) by name, as a move ready to run; null for a
   * ride when it has none. `key` is what its props are called when they're
   * recoloured (js/pet-colours.js keeps them by that name).
   */
  find(name) {
    const { id, look } = this;
    if (name === 'ride') {
      if (!look.ride) return null;
      return { ...rideMove(id, ART[id].foot, look.ride), key: `ride/${look.ride}/${id}` };
    }
    const trick = TRICKS[id].find((t) => t.name === name);
    if (!trick) return MOVES[id].acts[name] || SHARED[name];
    // (props made for this moment, like the parrot's word, have no key: they aren't kept)
    const word = trick.says ? look.word?.() : '';
    return { ...trick, props: trick.props(word), key: trick.says ? '' : `${id}/${name}` };
  }

  /** Faces right (the drawings face left). */
  face(right) {
    this.turn.classList.toggle('right', right);
  }

  /** Starts breathing, fidgeting and doing tricks. */
  start() {
    if (this.running) return;
    this.running = true;
    this.el.classList.add('live');
    this.nextAct = performance.now() + between(4000, 9000);
    this.wait();
  }

  /** Holds still, and stops every timer. */
  stop() {
    this.running = false;
    this.el.classList.remove('live');
    clearTimeout(this.timer);
    this.halt();
  }

  /** Ends the move being played, back at rest. */
  halt() {
    clearTimeout(this.over);
    for (const a of this.playing) a.cancel();
    for (const el of this.props) el.remove();
    this.playing = [];
    this.props = [];
    this.busyUntil = 0;
  }

  /** Is a move being played? */
  get busy() {
    return performance.now() < (this.busyUntil || 0);
  }

  /** Waits a moment, then does the next small or big thing. */
  wait() {
    clearTimeout(this.timer);
    this.timer = setTimeout(
      () => {
        if (!this.running) return;
        const now = performance.now();
        if (!Motion.reduced && !document.hidden && !this.busy) {
          if (now >= this.nextAct) this.play(this.pick());
          else {
            const { fidgets } = MOVES[this.id];
            this.run(fidgets[Math.floor(Math.random() * fidgets.length)]);
          }
        }
        this.wait();
      },
      between(1800, 4200)
    );
  }

  /** Is there floor here for what an act puts on the ground? (`floor` in js/pet-tricks.js) */
  fits(name) {
    const need = TRICKS[this.id].find((t) => t.name === name)?.floor;
    if (!need || !this.floor) return true;
    const { left, right } = this.floor;
    const front = this.turn.classList.contains('right') ? right : left;
    return need === 'front' ? front : left && right;
  }

  /** Is the next act in line one that there's no floor for here? (It hops somewhere wider then.) */
  get needsRoom() {
    return this.bag.length > 0 && !this.fits(this.bag.at(-1));
  }

  /**
   * The next act: they're played in a shuffled order, and none comes round
   * again until all have been seen. One that there's no floor for here stays in
   * the bag, on top, for the first place that's wide enough.
   */
  pick() {
    if (!this.bag.some((name) => this.fits(name))) {
      const waiting = this.bag;
      const next = this.acts.filter((name) => !waiting.includes(name));
      for (let i = next.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [next[i], next[j]] = [next[j], next[i]];
      }
      this.bag = [...next, ...waiting];
    }
    const here = this.bag.filter((name) => this.fits(name));
    // (not the same one twice in a row, where two shuffles meet)
    const act = here.filter((name) => name !== this.last).at(-1) ?? here.at(-1);
    this.bag.splice(this.bag.indexOf(act), 1);
    return act;
  }

  /**
   * Plays one act or shared move by name; returns how long it takes (0 when it
   * stays still). `heart`: with a heart floating up from it.
   */
  play(name, heart = false) {
    let act = this.find(name);
    if (heart && act) act = withHeart(act);
    if (!Object.hasOwn(SHARED, name)) this.last = name;
    const ms = this.run(act);
    this.nextAct = performance.now() + ms + between(7000, 12000);
    return ms;
  }

  /** The player tapped it: a heart, and one of its tricks. */
  pat() {
    this.last = this.pick();
    const act = this.find(this.last);
    this.nextAct = performance.now() + act.ms + between(7000, 12000);
    return this.run(withHeart(act));
  }

  /**
   * Moves the whole pet along `frames` (keyframes that end where it now
   * stands) in `ms`, ready to jump at the start and landing with a bounce.
   */
  flyTo(frames, ms) {
    const leap = SHARED.leap(ms);
    this.run({ ms: leap.ms, parts: { ...leap.parts, ...MOVES[this.id].fly } });
    this.playing.push(this.el.animate(frames, { duration: ms }));
  }

  /** Runs a move, in place of any other that was playing. */
  run(move) {
    this.halt();
    if (!move || Motion.reduced) return 0;
    if (move.props) this.props = addProps(this.svg, move);
    this.playing = animateMove(this.svg, move);
    this.busyUntil = performance.now() + move.ms;
    // (the props are taken out again, so the picture is no more work than before)
    if (move.props) this.over = setTimeout(() => this.halt(), move.ms);
    return move.ms;
  }
}
