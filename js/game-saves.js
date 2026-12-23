// Saves through the phone's own game service: Google Play Games (Saved Games)
// on Android, Game Center (iCloud) on iOS. It does nothing unless
// CONFIG.FEATURES.gameSaves is on AND the app has a native plugin named
// "GameSaves" that says the service is there: native/android/ (Play Games,
// built into the Android app; off until CONFIG.PLAY_GAMES_PROJECT_ID is set)
// and native/ios/ (Game Center, for a future iOS app). docs/game-saves.md has
// the plugin's methods and what to set up in Google Play Console / Xcode.
//
// What it adds next to cloud save (js/cloud.js), which keeps working as it is:
// on a new phone signed in to the same Google / Apple account, the game finds
// the progress by itself, with no code to type. It keeps one save, "progress":
// the same backup as cloud save (gzip + base64), how much progress it holds,
// a summary to show before loading it, and the cloud save code (so a phone
// that loads it carries on with the same online save).
//
// The rules follow cloud save's: write a little while after progress changes
// (and when the app goes to the background); never write over a save that has
// more progress until the player has chosen which to keep; offer to load a
// save that has more progress than this device.
import { CONFIG } from './config.js';
import { Store } from './storage.js';
import { Native } from './native.js';
import { Backup, BACKUP_KEYS } from './progress.js';
import { Cloud, CODE, pack, unpack, progress, summary } from './cloud.js';
import { tr, countOf } from './i18n.js';

const SAVE_NAME = 'progress'; // the one save slot (not shown to players)
const QUIET_MS = 20000; // write this long after the last change...
const MAX_WAIT_MS = 180000; // ...but no later than this after the first one
const FORMAT = 1; // bump if the save's layout changes (read() checks it)

let timer = null;
let firstChange = 0;
let writing = null;
let watching = false; // (the listeners in watch() are added once)
// Counts changes to saved progress: a write that finds it has moved on since
// it took its copy leaves the newer changes for the next write (as js/cloud.js does).
let changes = 0;

/**
 * The native plugin, or null on the website. In an app built without it,
 * Capacitor still hands back an object whose calls fail, so start() finds
 * nothing and everything stays off.
 */
function plugin() {
  if (!Native.isApp || !CONFIG.FEATURES.gameSaves) return null;
  const cap = window.Capacitor;
  // registerPlugin: how a plugin that lives in the app itself is reached
  // (native/ios/GameSavesPlugin.swift); there's no JS bundler to import it.
  return cap?.Plugins?.GameSaves || cap?.registerPlugin?.('GameSaves') || null;
}

/** A stored save (the plugin's string) as { backup, progress, summary, saved, cloudCode }, or null if it isn't one of ours. */
async function decode(text) {
  try {
    const s = JSON.parse(text);
    if (s?.format !== FORMAT || typeof s.data !== 'string') return null;
    return {
      backup: Backup.check(await unpack(s.enc, s.data)),
      progress: Number(s.progress) || 0,
      summary: s.summary || {},
      saved: s.saved,
      cloudCode: s.cloudCode || '',
    };
  } catch {
    return null; // damaged, or from a newer version of the game: leave it alone
  }
}

export const GameSaves = {
  /** 'play-games', 'game-center' or '' (none): which service this device saves to. */
  service: '',

  /** True when the app has the service (signed in or not): Options then says so. */
  available: false,

  /** True once the plugin says the service is there and the player is signed in. */
  ready: false,

  /** The service's own reason the last signIn() failed, if it gave one ("code 10: DEVELOPER_ERROR"). */
  lastError: '',

  /** Check for the service (once, at boot) and start watching for changes. */
  async start() {
    const p = plugin();
    if (!p) return;
    try {
      const st = await p.status();
      this.service = st?.service || '';
      this.available = !!st?.available;
      this.ready = !!(st?.available && st?.signedIn);
    } catch {
      this.ready = false;
    }
    if (this.ready) this.watch();
  },

  /**
   * Sign in to the service (Options), for a player who wasn't signed in when
   * the app started. Resolves true when signed in; the caller then looks for
   * a save to offer (offer()).
   */
  async signIn() {
    const p = plugin();
    if (!p || !this.available) return false;
    this.lastError = '';
    try {
      const r = await p.signIn();
      this.ready = !!r?.signedIn;
      this.lastError = r?.error || '';
    } catch (e) {
      this.ready = false;
      this.lastError = e?.message || String(e);
    }
    if (this.ready) {
      Store.set('gameSavesDirty', true); // (this device's progress hasn't been saved there yet)
      this.watch();
    }
    return this.ready;
  },

  /**
   * For finding out why sign-in fails (shown in debug mode: js/app.js): the
   * app's package, the keys it's signed with, and the service's own error.
   */
  async diagnose() {
    const p = plugin();
    if (!p?.diagnose) return null;
    try {
      return await p.diagnose();
    } catch (e) {
      return { error: e?.message || String(e) };
    }
  },

  /** Save after changes, and when the app goes to the background. */
  watch() {
    if (watching) return;
    watching = true;
    Store.onChange((key) => {
      if (BACKUP_KEYS.includes(key)) {
        changes++;
        // (noted once: finding a word changes several saved values in a row)
        if (Store.get('gameSavesDirty', false) !== true) Store.set('gameSavesDirty', true);
        this.schedule();
      }
    });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') this.flush();
    });
    if (Store.get('gameSavesDirty', false)) this.schedule();
  },

  /** Write soon after a change (the same timing idea as cloud save, a little slower). */
  schedule() {
    const now = Date.now();
    if (!timer) firstChange = now;
    clearTimeout(timer);
    timer = setTimeout(() => this.flush(), Math.max(0, Math.min(QUIET_MS, firstChange + MAX_WAIT_MS - now)));
  },

  /** Write now if there's anything new, and nothing with more progress would be lost. */
  async flush() {
    clearTimeout(timer);
    timer = null;
    if (!this.ready || !Store.get('gameSavesDirty', false) || progress() === 0) return false;
    if (Store.get('gameSavesBehind', false)) return false; // waiting for the player to choose (offer())
    return this.write();
  },

  /** Write this device's progress to the service. */
  async write() {
    const p = plugin();
    if (!p || !this.ready) return false;
    if (writing) await writing.catch(() => {});
    writing = (async () => {
      // (all taken at this moment, so the copy, its progress and its summary belong together)
      const upTo = changes;
      const sum = summary();
      const done = progress();
      const copy = Backup.text();
      const { enc, data } = await pack(await copy);
      const save = {
        format: FORMAT,
        enc,
        data,
        progress: done,
        summary: sum,
        saved: new Date().toISOString(),
        cloudCode: Cloud.on ? Cloud.code() : '',
      };
      try {
        await p.write({
          name: SAVE_NAME,
          data: JSON.stringify(save),
          // shown in the service's own list of saves (Play Games), and kept with
          // the save there: bigger progressValue = more progress
          description: `${tr('stats.levelN', { n: sum.level })} · ${countOf('count.star', sum.stars)}`,
          progressValue: save.progress,
        });
        // nothing changed while it was being written: all saved. Otherwise the rest goes next time.
        if (changes === upTo) Store.remove('gameSavesDirty');
        else this.schedule();
        return true;
      } catch {
        return false; // offline or signed out: tried again at the next change
      }
    })();
    try {
      return await writing;
    } finally {
      writing = null;
    }
  },

  /**
   * The service's save when it has more progress than this device (a new phone,
   * or one that's been away), as { backup, summary, saved, cloudCode }, or null.
   * While one is waiting, this device doesn't write over it: the player loads
   * it (use()) or keeps this device's progress (keepThisDevice()).
   */
  async offer() {
    const p = plugin();
    if (!p || !this.ready) return null;
    let found;
    try {
      const r = await p.read({ name: SAVE_NAME });
      // Usually one save. When the service has two that clash (two phones saved
      // while apart), the plugin returns both, and the one with more progress wins.
      const saves = (await Promise.all((r?.saves || []).map((s) => decode(s.data)))).filter(Boolean);
      found = saves.sort((a, b) => b.progress - a.progress)[0];
    } catch {
      return null;
    }
    if (!found || found.progress <= progress()) {
      Store.remove('gameSavesBehind');
      // nothing saved there yet, or less than this device has (the game was
      // played before this was switched on): save it soon
      if (progress() > (found?.progress || 0)) {
        Store.set('gameSavesDirty', true);
        this.schedule();
      }
      return null;
    }
    // asked already about this very save, and the player kept this device's
    if (Store.get('gameSavesKept', '') === found.saved) return null;
    Store.set('gameSavesBehind', true);
    return found;
  },

  /** Load a save from offer() (the caller reloads the page). */
  use(found) {
    // with its cloud save code: this phone carries on with the same online save
    if (CODE.test(found.cloudCode)) Cloud.use(found.cloudCode, found.backup);
    else Backup.restore(found.backup);
    Store.remove('gameSavesBehind');
    Store.remove('gameSavesDirty');
  },

  /** The player chose this device's progress over the service's save: write it there from now on. */
  keepThisDevice(found) {
    Store.set('gameSavesKept', found.saved);
    Store.remove('gameSavesBehind');
    Store.set('gameSavesDirty', true);
    return this.flush();
  },
};
