// Small localStorage wrapper. Every key is prefixed so it never collides with
// other apps hosted on the same domain.
const PREFIX = 'lettersphere:';
/** A value's JSON kind ('array', 'null', 'object', 'number'...): a saved value of the wrong kind reads as the fallback. */
const kind = (x) => (Array.isArray(x) ? 'array' : x === null ? 'null' : typeof x);

// Called with the key after every set() and remove() (cloud save listens).
const listeners = [];

export const Store = {
  /** Call fn(key) whenever a saved value changes. */
  onChange(fn) {
    listeners.push(fn);
  },

  /**
   * A saved value, or `fallback`. If a fallback is given, a saved value of a
   * different kind (damaged, or a hand-edited backup) is ignored, so one bad
   * value can't stop the game from starting.
   */
  get(key, fallback = null) {
    try {
      const v = localStorage.getItem(PREFIX + key);
      if (v == null) return fallback;
      const value = JSON.parse(v);
      return fallback !== null && kind(value) !== kind(fallback) ? fallback : value;
    } catch {
      return fallback;
    }
  },
  /**
   * A saved value just as it's stored: its JSON text (null if there's none,
   * or storage is blocked). For passing big values on without reading them
   * into objects first (Backup.text in js/progress.js).
   */
  raw(key) {
    try {
      return localStorage.getItem(PREFIX + key);
    } catch {
      return null;
    }
  },
  /** Save `value` (anything JSON can hold) under `key`. Quietly does nothing if storage is full or blocked. */
  set(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
      /* storage full or blocked */
    }
    changed(key);
  },
  /** Delete `key`. */
  remove(key) {
    try {
      localStorage.removeItem(PREFIX + key);
    } catch {
      /* ignore */
    }
    changed(key);
  },
  /** Delete every Lettersphere key (Reset everything: js/app.js puts back what it keeps). Other sites' keys are left alone. */
  clearAll() {
    try {
      Object.keys(localStorage)
        .filter((k) => k.startsWith(PREFIX))
        .forEach((k) => localStorage.removeItem(k));
    } catch {
      /* ignore */
    }
  },
};

// Settings live under one key.
const DEFAULT_SETTINGS = { theme: 'midnight', sound: false };
// Animated backgrounds and shadows used to be options; they're always on now.
// Old saved values (or ones in an imported backup) are dropped, so a player
// who had them off gets them back.
const RETIRED_SETTINGS = ['backgrounds', 'shadows'];
export const Settings = {
  /** Every setting: the defaults, then what's saved (without retired ones). */
  all() {
    const all = { ...DEFAULT_SETTINGS, ...Store.get('settings', {}) };
    for (const k of RETIRED_SETTINGS) delete all[k];
    return all;
  },
  /** One setting (undefined if it's never been set and has no default: most switches treat that as on). */
  get(k) {
    return this.all()[k];
  },
  /** Change one setting (all of them are saved together, under 'settings'). */
  set(k, v) {
    Store.set('settings', { ...this.all(), [k]: v });
  },
};

/** Tell every onChange listener that `key` changed. */
function changed(key) {
  for (const fn of listeners) {
    try {
      fn(key);
    } catch {
      /* a listener's problem isn't the caller's */
    }
  }
}
