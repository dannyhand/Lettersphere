// Small localStorage wrapper. Every key is prefixed so it never collides with
// other apps hosted on the same domain.
const PREFIX = 'lettersphere:';
const kind = (x) => (Array.isArray(x) ? 'array' : x === null ? 'null' : typeof x);

export const Store = {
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
  set(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
      /* storage full or blocked */
    }
  },
  remove(key) {
    try {
      localStorage.removeItem(PREFIX + key);
    } catch {
      /* ignore */
    }
  },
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
const DEFAULT_SETTINGS = { theme: 'midnight', backgrounds: true, shadows: true, sound: false };
export const Settings = {
  all() {
    return { ...DEFAULT_SETTINGS, ...Store.get('settings', {}) };
  },
  get(k) {
    return this.all()[k];
  },
  set(k, v) {
    Store.set('settings', { ...this.all(), [k]: v });
  },
};
