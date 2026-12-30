// Cloud save (api/cloud.php on the server).
//
// - The player's progress (the same data as a backup file) is kept online
//   under a private 12-character code, shown in Options. Typing the code on
//   another device loads it there, player ID included, so the leaderboard
//   carries on too.
// - Saving is automatic: a little while after anything worth keeping changes
//   (and when the game goes to the background), only once the player has
//   finished at least one level or daily puzzle. Offline, it waits.
// - A device that's behind (less progress than the online copy, say an old
//   phone opened after moving to a new one) doesn't overwrite it: Options asks
//   which one to keep.
// - The websites call their own copy of the script; the Android app calls
//   CONFIG.CLOUD_APP_URL. Off in Options = nothing is sent, and the online copy
//   is taken down (the server keeps a copy for 30 days, then deletes it).
import { CONFIG } from './config.js';
import { Store, Settings } from './storage.js';
import { Native } from './native.js';
import { Backup, inBackup, levelReached } from './progress.js';
import { Scores } from './scores.js';
import { tr } from './i18n.js';

const URL_ = Native.isApp ? CONFIG.CLOUD_APP_URL : 'api/cloud.php';
// Where a save was made, noted with it (js/app.js describeSave shows it in the
// player's language): an app's name, or the website's address.
export const APP_NAMES = {
  android: 'Android app',
  ios: 'iOS app',
  windows: 'Windows app',
  macos: 'macOS app',
  linux: 'Linux app',
};
const TIMEOUT_MS = 15000;
const QUIET_MS = 15000; // save this long after the last change...
const MAX_WAIT_MS = 120000; // ...but no later than this after the first one
// Crockford's base 32: no I, L, O or U, so a code can't be misread
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
export const CODE = /^[0-9A-HJKMNP-TV-Z]{12}$/;

/** POST `body` to api/cloud.php (as text/plain, so the browser sends it straight away); the reply's JSON, or throws with a readable message. */
async function call(body) {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), TIMEOUT_MS);
  try {
    const r = await fetch(URL_, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' }, // no CORS preflight
      body: JSON.stringify(body),
      cache: 'no-store',
      signal: stop.signal,
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) {
      const err = new Error(data.error || `HTTP ${r.status}`);
      err.status = r.status;
      err.data = data;
      throw err;
    }
    return data;
  } finally {
    clearTimeout(timer);
  }
}

// ---- packing: gzip + base64 where the browser can, plain JSON where it can't ----
// (js/game-saves.js packs its saves the same way)
const GZIP_PIECE = 48 * 1024; // bytes compressed at a time
/**
 * Let the browser draw a frame and take touches before carrying on. Not when
 * the game is out of sight (the app put away, another tab): nothing is being
 * drawn then, timers are held back, and that's just when a save has to get
 * out quickly.
 */
const breather = () => (document.hidden ? Promise.resolve() : new Promise((done) => setTimeout(done, 0)));
/**
 * `backup` (an object, or its JSON text already: Backup.text) ready to send:
 * { enc: 'gzip', data: base64 }, or { enc: 'json', data: the text } where the
 * browser can't compress. The compressing is done on the game's own thread,
 * so the text goes in a piece at a time with a breather after each: all at
 * once, a big save stopped the game for a moment (a stutter, if it came
 * during a swipe).
 */
export async function pack(backup) {
  const json = typeof backup === 'string' ? backup : JSON.stringify(backup);
  if (typeof CompressionStream !== 'function') return { enc: 'json', data: json };
  const gz = new CompressionStream('gzip');
  const out = new Response(gz.readable).arrayBuffer(); // (collects what comes out, as it comes)
  const writer = gz.writable.getWriter();
  const text = new TextEncoder().encode(json);
  await breather();
  for (let i = 0; i < text.length; i += GZIP_PIECE) {
    await writer.write(text.subarray(i, i + GZIP_PIECE));
    await breather();
  }
  await writer.close();
  return { enc: 'gzip', data: base64(new Uint8Array(await out)) };
}

/** Bytes as base64 text. */
function base64(bytes) {
  if (typeof bytes.toBase64 === 'function') return bytes.toBase64(); // (newer browsers have it built in: much the fastest)
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x2000)
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x2000));
  return btoa(bin);
}

/** A save's backup object from the server's form: plain JSON ('json'), or gzip in base64 ('gzip'). */
export async function unpack(enc, data) {
  if (enc === 'json') return JSON.parse(data);
  if (typeof DecompressionStream !== 'function') throw new Error(tr('cloud.browserCant'));
  const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
  const json = await new Response(
    new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
  ).text();
  return JSON.parse(json);
}

/** Levels + daily puzzles finished: a device with less than the online copy is "behind". */
export function progress() {
  return Scores.levelsDone() + Store.get('dailyDone', []).length;
}

/** What a save is, in short (sent with it, so another device can show "level 131 · 1,204 stars" before loading it). */
export function summary() {
  return {
    name: Store.get('playerName', '').trim() || 'Player',
    level: levelReached(),
    stars: Scores.totalStars(),
    levels: Scores.levelsDone(),
    dailies: Store.get('dailyDone', []).length,
    // (shown in the player's language: js/app.js describeSave)
    device: Native.isApp ? APP_NAMES[Native.platform] || 'Android app' : location.host,
  };
}

let timer = null;
let firstChange = 0;
let saving = null;
// Counts changes to saved progress. A save notes it when it takes its copy:
// if it has moved on by the time the save is done, there's something newer
// still to send (the save takes a moment, and play goes on meanwhile).
let changes = 0;

export const Cloud = {
  /** Does this build have a cloud save (CONFIG.FEATURES.cloudSave)? */
  get available() {
    return CONFIG.FEATURES.cloudSave;
  },
  /** Saving online is on (the default). */
  get on() {
    return this.available && Settings.get('cloudSave') !== false;
  },

  /** This device's code, made the first time it's needed. */
  code() {
    let code = Store.get('cloudCode', '');
    if (!CODE.test(code)) {
      const bytes = crypto.getRandomValues(new Uint8Array(12));
      code = [...bytes].map((b) => ALPHABET[b & 31]).join('');
      Store.set('cloudCode', code);
    }
    return code;
  },

  /** "7K2Q-X9MB-RT4H" */
  pretty(code = this.code()) {
    return code.match(/.{4}/g).join('-');
  },

  /** What the player typed, as a code ("7k2q x9mb-rt4h", O for 0, I/L for 1), or null. */
  parse(text) {
    const code = String(text || '')
      .toUpperCase()
      .replace(/[\s-]/g, '')
      .replace(/O/g, '0')
      .replace(/[IL]/g, '1');
    return CODE.test(code) ? code : null;
  },

  /** { saved, error, behind: { summary, saved } } — what Options shows. */
  status() {
    return Store.get('cloudStatus', {});
  },

  /** Start watching for changes (once, at boot). */
  start() {
    if (!this.available) return;
    Store.onChange((key) => {
      if (inBackup(key) && this.on) {
        changes++;
        // (noted once: finding a word changes several saved values in a row)
        if (Store.get('cloudDirty', false) !== true) Store.set('cloudDirty', true);
        this.schedule();
      }
    });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') this.flush();
    });
    addEventListener('online', () => this.flush());
    if (Store.get('cloudDirty', false)) this.schedule();
  },

  /**
   * Save soon after a change: once things have been quiet for QUIET_MS, but
   * never later than MAX_WAIT_MS after the first change, so steady play still saves.
   */
  schedule() {
    const now = Date.now();
    if (!timer) firstChange = now;
    clearTimeout(timer);
    const wait = Math.max(0, Math.min(QUIET_MS, firstChange + MAX_WAIT_MS - now));
    timer = setTimeout(() => this.flush(), wait);
  },

  /** Save now if there's anything new (and it's allowed). */
  flush() {
    clearTimeout(timer);
    timer = null;
    if (!this.on || !Store.get('cloudDirty', false) || this.status().behind) return Promise.resolve(false);
    if (progress() === 0) return Promise.resolve(false); // nothing worth keeping yet
    return this.save();
  },

  /**
   * Send this device's progress. `force` overwrites an online copy that has more. Resolves true
   * once it's saved; false if it couldn't be sent (offline, or an error, which status() then has),
   * or if the online copy has more (status().behind says what it is: Options asks which to keep).
   */
  async save({ force = false } = {}) {
    if (!this.available || navigator.onLine === false) return false;
    if (saving) await saving.catch(() => {});
    saving = (async () => {
      const code = this.code();
      // (all taken at this moment, so the copy, its progress and its summary belong together)
      const upTo = changes;
      const about = { progress: progress(), summary: summary() };
      const copy = Backup.text();
      const { enc, data } = await pack(await copy);
      try {
        const r = await call({ action: 'put', code, data, enc, ...about, force });
        // (a server without PHP sends the script back as text: not a save)
        if (r.ok !== true) throw Object.assign(new Error(tr('cloud.notSetUp')), { status: 1 });
        Store.set('cloudStatus', { saved: r.saved });
        // nothing changed while it was being sent: all saved. Otherwise the rest goes next time.
        if (changes === upTo) Store.remove('cloudDirty');
        else this.schedule();
        return true;
      } catch (e) {
        if (e.status === 409 && e.data?.cloud) {
          Store.set('cloudStatus', { ...this.status(), behind: e.data.cloud });
        } else if (e.status) {
          Store.set('cloudStatus', { ...this.status(), error: e.message });
        }
        return false; // offline / unreachable: tried again at the next change or when back online
      }
    })();
    try {
      return await saving;
    } finally {
      saving = null;
    }
  },

  /** The online save for `code`: { backup, summary, saved }. Throws with a readable message. */
  async fetch(code) {
    if (navigator.onLine === false) throw new Error(tr('cloud.offline'));
    let r;
    try {
      r = await call({ action: 'get', code });
    } catch (e) {
      if (e.status === 404) throw new Error(tr('cloud.noSave'));
      if (e.status === 429) throw new Error(tr('cloud.tooMany'));
      throw new Error(tr('cloud.unreachable'));
    }
    if (typeof r.data !== 'string') throw new Error(tr('cloud.unreachable'));
    const backup = Backup.check(await unpack(r.enc, r.data));
    return { backup, summary: r.summary || {}, saved: r.saved };
  },

  /** Replace this device's progress with an online save (the caller reloads the page). */
  use(code, backup) {
    Backup.restore(backup); // (its player ID too: the same player on the leaderboard)
    Store.set('cloudCode', code);
    Store.set('cloudStatus', { saved: new Date().toISOString() });
    Store.remove('cloudDirty');
  },

  /** Stop saving online and take the online copy down (the server keeps a copy of it for 30 days: api/cloud.php). */
  async turnOff() {
    clearTimeout(timer);
    timer = null;
    const code = Store.get('cloudCode', '');
    if (CODE.test(code)) await call({ action: 'delete', code }); // throws if it can't
    Settings.set('cloudSave', false);
    Store.remove('cloudCode');
    Store.remove('cloudStatus');
    Store.remove('cloudDirty');
  },

  /** Switch saving online back on (Options), saving now. */
  turnOn() {
    Settings.set('cloudSave', true);
    Store.set('cloudDirty', true);
    return this.flush();
  },
};
