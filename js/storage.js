// Small localStorage wrapper. Every key is prefixed so it never collides with
// other apps hosted on the same domain.
const PREFIX = 'lettersphere:';
/** A value's JSON kind ('array', 'null', 'object', 'number'...): a saved value of the wrong kind reads as the fallback. */
const kind = (x) => (Array.isArray(x) ? 'array' : x === null ? 'null' : typeof x);

// Called with the key after every set() and remove() (cloud save listens).
const listeners = [];

// What the browser wouldn't save (storage full, or blocked for this site): key
// -> its JSON text. It counts as saved until the game is closed, so the game can
// be played to the end of the visit; a later set() that works takes it out again.
const unsaved = new Map();
let onUnsaved = null; // (see Store.onUnsaved)

/** The text saved under `key`, or null: what storage has, or what it wouldn't take. */
function read(key) {
  if (unsaved.has(key)) return unsaved.get(key);
  try {
    return localStorage.getItem(PREFIX + key);
  } catch {
    return null; // blocked
  }
}

export const Store = {
  /** Call fn(key) whenever a saved value changes. */
  onChange(fn) {
    listeners.push(fn);
  },

  /**
   * Call fn(key) when another tab with the game changes a saved value (null:
   * it cleared them all). For what's kept in memory: it's out of date then.
   */
  onOtherTab(fn) {
    addEventListener('storage', ({ key }) => {
      if (key === null || key.startsWith(PREFIX)) fn(key && key.slice(PREFIX.length));
    });
  },

  /** Call fn(), once, when the browser won't save something (what the player does from now on is lost when the game is closed). */
  onUnsaved(fn) {
    onUnsaved = fn;
    if (unsaved.size) toldUnsaved();
  },

  /**
   * A saved value, or `fallback`. If a fallback is given, a saved value of a
   * different kind (damaged, or a hand-edited backup) is ignored, so one bad
   * value can't stop the game from starting.
   */
  get(key, fallback = null) {
    const v = read(key);
    if (v == null) return fallback;
    try {
      const value = JSON.parse(v);
      return fallback !== null && kind(value) !== kind(fallback) ? fallback : value;
    } catch {
      return fallback;
    }
  },
  /**
   * A saved value just as it's stored: its JSON text (null if there's none).
   * For passing big values on without reading them into objects first
   * (Backup.text in js/progress.js), and for telling quickly whether one is
   * still the same (js/scores.js).
   */
  raw(key) {
    return read(key);
  },
  /** Save `value` (anything JSON can hold) under `key`. Where the browser won't save it, it's kept until the game is closed. */
  set(key, value) {
    const text = JSON.stringify(value);
    try {
      localStorage.setItem(PREFIX + key, text);
      unsaved.delete(key);
    } catch {
      unsaved.set(key, text); // storage full or blocked
      toldUnsaved();
    }
    changed(key);
  },
  /** Delete `key`. */
  remove(key) {
    unsaved.delete(key);
    try {
      localStorage.removeItem(PREFIX + key);
    } catch {
      /* ignore */
    }
    changed(key);
  },
  /** Delete every Lettersphere key (Reset everything: js/app.js puts back what it keeps). Other sites' keys are left alone. */
  clearAll() {
    unsaved.clear();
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

/** The browser wouldn't save something: tell whoever asked to know (js/app.js, which tells the player), once. */
function toldUnsaved() {
  const tell = onUnsaved;
  onUnsaved = null;
  tell?.();
}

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
