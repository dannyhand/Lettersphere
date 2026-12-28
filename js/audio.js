// Sound effects — structure only. Turn on with CONFIG.FEATURES.audio and drop
// .wav files into /audio using the names below. The game already calls
// Sound.play(...) at every event, so nothing else needs wiring.
import { CONFIG } from './config.js';
import { Settings } from './storage.js';

export const SOUND_FILES = {
  letter: 'letter.wav', // a letter is added while swiping
  word: 'word.wav', // crossword word found
  bonus: 'bonus.wav', // bonus word found
  repeat: 'repeat.wav', // word already found
  invalid: 'invalid.wav', // not a word
  hint: 'hint.wav', // hint used
  shuffle: 'shuffle.wav', // letters shuffled
  win: 'win.wav', // level complete
  tap: 'tap.wav', // menu button
};

const cache = new Map(); // name -> its loaded Audio (copied for each play, so sounds can overlap)

export const Sound = {
  /** Is sound in this build? (Options shows the switch only then) */
  get available() {
    return CONFIG.FEATURES.audio;
  },
  /** In this build and switched on in Options? */
  get enabled() {
    return CONFIG.FEATURES.audio && Settings.get('sound');
  },

  /** Start loading every sound (at start-up), so the first play has no delay. */
  preload() {
    if (!this.available) return;
    for (const [name, file] of Object.entries(SOUND_FILES)) {
      const a = new Audio(`audio/${file}`);
      a.preload = 'auto';
      cache.set(name, a);
    }
  },

  /**
   * Play a sound by its SOUND_FILES name, if sound is on. `pitch`: how many steps higher than it
   * was recorded.
   */
  play(name, { pitch = 0 } = {}) {
    if (!this.enabled) return;
    const base = cache.get(name);
    if (!base) return;
    const a = base.cloneNode();
    // `pitch` lets a later version raise the letter sound as the word grows.
    if (pitch) a.playbackRate = 1 + pitch * 0.06;
    a.play().catch(() => {});
  },
};
