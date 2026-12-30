// The first steps: what a brand-new player is shown on Level 1, in the row
// between the crossword and the wheel. One at a time:
//   swipe  "Swipe across the letters...", while a finger spells one of the
//          level's words on the wheel, again and again (js/wheel.js ghost)
//   fill   after their first word, what wins the level
//   hint   after the next one, or a while without: the light bulb, which pulses
// Each goes by itself, and none of it has to be closed. The clock only starts
// with the first word, so reading costs no stars.
//
// Nothing is saved for it: it's for someone who has never found a word or won
// a level, so it's there again after "Reset everything", and never otherwise.
import { Motion } from './motion.js';
import { tr } from './i18n.js';
import { Found, Wallet, levelReached } from './progress.js';
import { Scores } from './scores.js';

const FILL_MS = 9000; // without another word for this long, on to the light bulb...
const HINT_MS = 14000; // ...which has had its say after this long

/** The first step's words, for how this player spells: a controller's stick, a mouse and keys, or a finger. */
function howToSwipe() {
  if (document.documentElement.classList.contains('controller')) return 'steps.stick';
  return matchMedia('(hover: hover) and (pointer: fine)').matches ? 'steps.drag' : 'steps.swipe';
}

export class FirstSteps {
  /** `wheel`: the LetterWheel that shows how it's done. */
  constructor(wheel) {
    this.wheel = wheel;
    this.screen = document.querySelector('[data-screen="play"]');
    this.tip = document.getElementById('first-step');
    this.bulb = document.getElementById('btn-hint');
    this.step = null; // 'swipe', 'fill' or 'hint' (null: nothing to show)
    this.ms = 0; // how long this one has been up while the player could play
  }

  /** A level was put up: the first step if it's Level 1 and they're new, else nothing. */
  begin(level) {
    const isNew = levelReached() === 1 && !Found.set().size && !Object.keys(Scores.all()).length;
    const on = level.level === 1 && !level.daily && isNew;
    // (the row keeps the room it was given for the words until the next level, so
    // the crossword doesn't change its size when they go: css/style.css)
    this.screen.classList.toggle('first-steps', on);
    this.knowsHint = false;
    this.go(on ? 'swipe' : null);
  }

  /** On to this step (null: that was all). */
  go(step) {
    if (step === 'hint' && (this.knowsHint || Wallet.get().freeHints <= 0)) step = null;
    if (this.step === 'swipe' && step !== 'swipe') this.wheel.cancelGhost();
    this.step = step;
    this.ms = 0;
    this.bulb.classList.toggle('look', step === 'hint');
    this.tip.hidden = !step;
    this.say();
  }

  /** Put this step's words up (again and again: a controller may be picked up meanwhile, or put down). */
  say() {
    if (!this.step) return;
    const words = tr(this.step === 'swipe' ? howToSwipe() : `steps.${this.step}`);
    if (this.tip.textContent !== words) this.tip.textContent = words;
  }

  /** They found a word: one of the crossword's (`onBoard`), or a bonus word, which only counts as having learned to swipe. */
  found(onBoard) {
    if (this.step === 'swipe') this.go('fill');
    else if (this.step && onBoard) this.go(this.step === 'fill' ? 'hint' : null);
  }

  /** They used a hint: no need to be told about it. */
  hinted() {
    this.knowsHint = true;
    if (this.step === 'hint') this.go(null);
  }

  /**
   * Every half second (js/game.js idleTick), `dt` ms after the last time. `shown`: the level is on
   * the screen with nothing over it; `spelling`: in the middle of a word; `left`: the words still to
   * find. Returns whether the wheel is showing how to swipe (so no nudge is needed).
   */
  tick(dt, { shown, spelling, left }) {
    if (!this.step) return false;
    this.say();
    if (this.step === 'swipe') {
      if (!shown) this.wheel.cancelGhost();
      else if (!this.wheel.ghosting) {
        // the shortest of its words: the whole of it, as doing just the same has to work
        const word = left.reduce((a, b) => (b.length < a.length ? b : a));
        this.wheel.ghost(word, { reduced: Motion.reduced, finger: true });
      }
      return true;
    }
    if (shown && !spelling) this.ms += dt;
    if (this.step === 'fill' && this.ms >= FILL_MS) this.go('hint');
    else if (this.step === 'hint' && this.ms >= HINT_MS) this.go(null);
    return false;
  }
}
