// Small localStorage wrapper. Every key is prefixed so it never collides with
// other apps hosted on the same domain.
const PREFIX = 'lettersphere:';

export const Store = {
  get(key, fallback = null) {
    try {
      const v = localStorage.getItem(PREFIX + key);
      return v == null ? fallback : JSON.parse(v);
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
const DEFAULT_SETTINGS = { theme: 'daylight', backgrounds: true, shadows: true, sound: false };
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
