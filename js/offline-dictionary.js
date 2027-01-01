// The Offline dictionary (Options, website only): every word's definition
// saved on this device, so tapping a word works without a connection.
//
// The apps don't need it: their definitions are built in. On the website the
// game normally keeps only the definitions already looked up. This downloads
// every file data/definitions/manifest.json lists (about 31 MB) into a cache
// of its own, "lettersphere-dictionary-<version>", which sw.js keeps across
// releases (its own cache is replaced by each one). The version changes only
// when the definitions do (tools/definitions-manifest.mjs), and then Options
// offers an update. js/definitions.js reads the saved copy first.
//
// The browser may still clear it (the player clearing site data, or Safari
// after a week unused, unless the game is on the home screen); asking for
// persistent storage helps where browsers allow it.
import { CONFIG } from './config.js';
import { Native } from './native.js';

// (the beta, in a folder of the same website, has copies of its own: see sw.js, which names its caches like this too)
const FOLDER = new URL('..', import.meta.url).pathname;
const PREFIX = `lettersphere${FOLDER === '/' ? '-' : FOLDER}dictionary-`;
const DONE = 'offline-dictionary-complete'; // saved last: a copy without it is half downloaded
const file = (name) => `data/definitions/${name}.json`; // (the saved copy's key for a file)

let saved = null; // Promise<Cache|null>: the complete saved copy, looked up once
const parsed = new Map(); // "ca" -> Promise<object|null>: files read from it, kept in memory

/** The complete saved copy (a Cache), or null. */
function savedCopy() {
  if (!saved)
    saved = (async () => {
      if (!OfflineDictionary.available) return null;
      for (const key of await caches.keys()) {
        if (!key.startsWith(PREFIX)) continue;
        const cache = await caches.open(key);
        if (await cache.match(DONE)) return Object.assign(cache, { version: key.slice(PREFIX.length) });
      }
      return null;
    })().catch(() => null);
  return saved;
}

export const OfflineDictionary = {
  /** Offered on the website, where the browser can store it (not in the apps: theirs is built in). */
  get available() {
    return !Native.isApp && typeof caches !== 'undefined';
  },

  /** The current definitions: { version, bytes, files }. Throws when offline. */
  async manifest() {
    const r = await fetch(`${file('manifest')}?v=${CONFIG.VERSION}`, { cache: 'no-cache' });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json();
  },

  /** The version saved on this device, or null. */
  async savedVersion() {
    return (await savedCopy())?.version ?? null;
  },

  /** One definitions file ("ca", "titles") from the saved copy, or null (not saved). */
  read(name) {
    if (!parsed.has(name))
      parsed.set(
        name,
        savedCopy()
          .then(async (cache) => {
            const hit = cache && (await cache.match(file(name)));
            return hit ? hit.json() : null;
          })
          .catch(() => null)
      );
    return parsed.get(name);
  },

  /**
   * Download every file (a few at a time; onProgress(0..1)), then remove any
   * older copy. A stopped download picks up where it left off next time.
   */
  async download(onProgress) {
    const m = await this.manifest();
    navigator.storage?.persist?.().catch(() => {}); // (ask the browser not to clear it)
    const cache = await caches.open(PREFIX + m.version);
    const queue = [...m.files];
    let done = 0;
    // One of six downloads running side by side: take the next file name off
    // the queue, fetch it unless the cache already has it (a download that was
    // stopped part-way), store it, report progress; until the queue is empty.
    // A file that fails stops the whole download with an error.
    const worker = async () => {
      while (queue.length) {
        const name = queue.shift();
        if (!(await cache.match(file(name)))) {
          // ("offline-dictionary": sw.js leaves these to the page, so they're stored once)
          const r = await fetch(`${file(name)}?v=${m.version}&offline-dictionary`);
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          await cache.put(file(name), r);
        }
        onProgress?.(++done / m.files.length);
      }
    };
    await Promise.all(Array.from({ length: 6 }, worker));
    await cache.put(DONE, new Response(String(Date.now())));
    for (const key of await caches.keys())
      if (key.startsWith(PREFIX) && key !== PREFIX + m.version) await caches.delete(key);
    saved = null; // (looked up again)
    parsed.clear();
    return m;
  },

  /** Delete the saved copy (and any half-downloaded one). */
  async remove() {
    for (const key of await caches.keys()) if (key.startsWith(PREFIX)) await caches.delete(key);
    saved = null;
    parsed.clear();
  },
};
