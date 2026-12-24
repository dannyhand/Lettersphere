// A pet on the page: its picture, and the timers that keep it lively.
//
//   const pet = new Pet('owl');
//   box.append(pet.el);
//   pet.start();      it breathes, fidgets and does its tricks by itself
//   pet.play('hoot'); one trick now (or 'cheer' or 'heart', which all can do)
//   pet.pat();        the player tapped it
//   pet.stop();       still, with no timers running
//
// Where a pet stands is js/pet-places.js's job, and which ones are out js/pets.js's;
// this file knows nothing about the game. The drawings are js/pet-art.js, the
// moves js/pet-moves.js, and the colours a few themes give them js/pet-colours.js.
import { ART } from './pet-art.js';
import { MOVES, SHARED } from './pet-moves.js';
import { Motion } from './motion.js';
import { recolour, petPalette } from './pet-colours.js';

export { petPalette }; // (js/pet-places.js: were these made for the theme showing now?)

const SVG = 'http://www.w3.org/2000/svg';

/** Counts the pictures made, so every one has its own ids (see js/pet-art.js). */
let copies = 0;

/**
 * One pet's picture, a new <svg>, in the colours the theme showing gives it.
 * `shadow`: its shape only, in the text colour of wherever it's put.
 */
export function petSvg(id, shadow = false) {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', '0 0 128 128');
  svg.setAttribute('class', 'pet-svg');
  svg.setAttribute('aria-hidden', 'true');
  const art = shadow
    ? ART[id].svg.replace(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/gi, 'currentColor')
    : recolour(id, ART[id].svg, petPalette());
  svg.innerHTML = art.replaceAll('~', `pet${++copies}-`);
  return svg;
}

/** How far down its square a pet's feet are, from 0 to 1. */
export const petFoot = (id) => ART[id].foot / 128;

/**
 * Starts a move on a picture; returns its animations (one for each part).
 * A part the pet doesn't have is left out, so shared moves suit every pet.
 */
export function animateMove(svg, move) {
  const out = [];
  for (const [part, steps] of Object.entries(move.parts)) {
    const frames = steps.map(([offset, transform, opacity]) => ({
      offset,
      transform,
      easing: 'ease-in-out',
      ...(opacity === undefined ? null : { opacity }),
    }));
    // (a part can be in two pieces with another between them, like the penguin's head)
    for (const el of svg.querySelectorAll(`.p-${part}`)) out.push(el.animate(frames, { duration: move.ms }));
  }
  return out;
}

/** A random whole number of milliseconds from `a` to `b`. */
const between = (a, b) => a + Math.random() * (b - a);

export class Pet {
  /** `id`: which animal, a key of ART. It stays still until start(). */
  constructor(id) {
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
    this.playing = []; // the animations of the move being played
    this.bag = []; // the acts still to come before any is repeated
    this.last = null;
    this.timer = 0;
    this.nextAct = 0;
    this.busyUntil = 0; // when the move being played ends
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
    for (const a of this.playing) a.cancel();
    this.playing = [];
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

  /**
   * The next act: they're played in a shuffled order, and none comes round
   * again until all have been seen.
   */
  pick() {
    if (!this.bag.length) {
      this.bag = Object.keys(MOVES[this.id].acts);
      for (let i = this.bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [this.bag[i], this.bag[j]] = [this.bag[j], this.bag[i]];
      }
      // not the same one twice in a row where two shuffles meet
      if (this.bag.at(-1) === this.last) this.bag.unshift(this.bag.pop());
    }
    return this.bag.pop();
  }

  /** Plays one act or shared move by name; returns how long it takes (0 when it stays still). */
  play(name) {
    const act = MOVES[this.id].acts[name];
    if (act) this.last = name;
    this.nextAct = performance.now() + between(9000, 15000);
    return this.run(act || SHARED[name]);
  }

  /** The player tapped it: a heart, and one of its tricks. */
  pat() {
    const act = MOVES[this.id].acts[this.pick()];
    this.nextAct = performance.now() + between(9000, 15000);
    const heart = SHARED.heart.parts.heart.map(([t, ...rest]) => [
      Math.min(1, (t * SHARED.heart.ms) / act.ms),
      ...rest,
    ]);
    return this.run({ ms: act.ms, parts: { ...act.parts, heart } });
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
    this.playing = animateMove(this.svg, move);
    this.busyUntil = performance.now() + move.ms;
    return move.ms;
  }
}
