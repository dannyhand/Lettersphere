// Reduced motion: on when the player turns it on in Options, or when the
// device asks for it (prefers-reduced-motion). CSS keys off the
// `reduce-motion` class on <html>; scripts ask Motion.reduced.

import { Settings } from './storage.js';

const query = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;

export const Motion = {
  /** The device's own setting asks for less motion. */
  get system() {
    return !!query?.matches;
  },
  /** Less motion, for any reason. */
  get reduced() {
    return this.system || Settings.get('reduceMotion') === true;
  },
  /** Mirror the current state onto <html> (call after changing the setting). */
  apply() {
    document.documentElement.classList.toggle('reduce-motion', this.reduced);
  },
  /** Run fn when the device setting changes. */
  onSystemChange(fn) {
    query?.addEventListener?.('change', fn);
  },
};

Motion.apply();
