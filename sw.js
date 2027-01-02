// Lettersphere service worker — makes the game installable and playable offline.
//
// It is registered as "sw.js?v=<version>" (see js/app.js), so each release
// installs a fresh worker with its own cache, and old caches are deleted.
//
// What gets cached:
//   install   app shell (page, CSS, JS, images), the level index, every level
//             pack, and the 3-7 letter word lists (~0.3 MB gzipped) — enough to
//             play levels 1-100 offline straight away.
//   "warm"    the page asks for the 8-12 letter word lists after it loads, in
//             the background, so the big levels and the Dictionary work offline too.
//   on use    anything else the game fetches (word definitions, a few KB per lookup).
//   Options → Offline dictionary (js/offline-dictionary.js) saves every
//             definition in a cache of its own, "lettersphere-dictionary-<its
//             version>", which outlives releases: kept here, not deleted.
//
// Strategies:
//   pages, code (JS/CSS), manifest, level index
//                        network first (so the page and its code always match
//                        after an upload, even before the version is bumped),
//                        cache if offline
//   data files           cache first (fast, works offline), network if missing;
//                        they're requested with ?v=<version>, so a new release
//                        never gets old ones
//
// A new version comes when a page registers this file with its number: the page
// itself when it's loaded, or one that stayed open and found that there's a new
// one (js/app.js). The page decides when to load itself again.

const VERSION = new URL(self.location).searchParams.get('v') || 'dev';
// The browser keeps the caches of a whole website together, so those of a game in
// a folder (the beta, in /beta/) have the folder in their names: "lettersphere-1.0.9",
// and "lettersphere/beta/1.0.9". Each only ever deletes its own.
// (js/offline-dictionary.js does the same.)
const FOLDER = new URL('./', self.location).pathname;
const OURS = FOLDER === '/' ? 'lettersphere-' : `lettersphere${FOLDER}`;
const CACHE = OURS + VERSION;
const v = (path) => `${path}?v=${VERSION}`; // data files are requested with ?v=, match exactly
const DICTIONARY = `${OURS}dictionary-`; // the Offline dictionary's cache (js/offline-dictionary.js)

// When you add a file the game needs offline, list it here.
// Pages are cached by their folder address ('./', 'solutions/'): some servers
// redirect ".../index.html" to the folder, and a redirected copy can't be used
// to open a page offline.
const SHELL = [
  './',
  'manifest.webmanifest',
  'css/style.css',
  'css/backgrounds.css',
  'css/backgrounds-extra.css',
  'css/backgrounds-more.css',
  'css/backgrounds-special.css',
  'css/backgrounds-scenes.css',
  'css/backgrounds-wild.css',
  'css/backgrounds-fair.css',
  'css/backgrounds-earth.css',
  'css/backgrounds-nature.css',
  'css/backgrounds-classic.css',
  'css/backgrounds-grand.css',
  'css/backgrounds-neon.css',
  'css/backgrounds-pinball.css',
  'css/backgrounds-rooms.css',
  'css/backgrounds-bright.css',
  'css/backgrounds-cozy.css',
  'css/backgrounds-museum.css',
  'css/backgrounds-embroidery.css',
  'css/backgrounds-pharaoh.css',
  'css/backgrounds-fort.css',
  'css/backgrounds-haunted.css',
  'css/backgrounds-ship.css',
  'css/backgrounds-lava.css',
  'css/backgrounds-mardi-gras.css',
  'css/backgrounds-valentine.css',
  'css/backgrounds-emerald-jig.css',
  'css/backgrounds-bluegrass.css',
  'css/backgrounds-kayak.css',
  'css/backgrounds-roadside.css',
  'css/backgrounds-balloons.css',
  'css/backgrounds-popup.css',
  'css/backgrounds-bakery.css',
  'css/backgrounds-gems.css',
  'css/themes-special.css',
  'css/themes-retro.css',
  'css/ranks.css',
  'css/pets.css',
  'css/fonts/zen-tokyo-zoo-caps.woff2', // Golden Letters' lettering
  'css/fonts/retro-chat.ttf', // Castle's and Treasure's
  'css/fonts/vt323-latin.woff2', // (theirs in Vietnamese)
  'css/fonts/vt323-vietnamese.woff2',
  'favicon.svg',
  'favicon.ico',
  ...[
    'app',
    'audio',
    'backgrounds',
    'backgrounds-extra',
    'backgrounds-more',
    'backgrounds-special',
    'backgrounds-scenes',
    'backgrounds-wild',
    'backgrounds-fair',
    'backgrounds-earth',
    'backgrounds-nature',
    'backgrounds-classic',
    'backgrounds-grand',
    'backgrounds-neon',
    'backgrounds-pinball',
    'backgrounds-rooms',
    'backgrounds-bright',
    'backgrounds-cozy',
    'backgrounds-museum',
    'backgrounds-embroidery',
    'backgrounds-pharaoh',
    'backgrounds-fort',
    'backgrounds-haunted',
    'backgrounds-ship',
    'backgrounds-lava',
    'backgrounds-mardi-gras',
    'backgrounds-valentine',
    'backgrounds-emerald-jig',
    'backgrounds-bluegrass',
    'backgrounds-kayak',
    'backgrounds-roadside',
    'backgrounds-balloons',
    'backgrounds-popup',
    'backgrounds-bakery',
    'backgrounds-night-walk',
    'backgrounds-station',
    'backgrounds-after-rain',
    'backgrounds-alley',
    'backgrounds-sky-harbor',
    'backgrounds-after-hours',
    'backgrounds-silk-yard',
    'backgrounds-sky-whales',
    'backgrounds-bamboo',
    'backgrounds-tea-hills',
    'backgrounds-nautilus',
    'backgrounds-frosted',
    'backgrounds-retro',
    'pixel-stage',
    'retro-scenes',
    'night-walk',
    'pixel-paint',
    'station',
    'after-rain',
    'alley',
    'alley-cats',
    'sky-whales',
    'whale',
    'ink',
    'bamboo',
    'tea-hills',
    'red-panda',
    'nautilus',
    'frosted',
    'cardinals',
    'round-parts',
    'pixel-water',
    'pixel-solid',
    'pixel-sprites',
    'pixel-beasts',
    'airships',
    'sky-harbor',
    'sky-folk',
    'after-hours',
    'pool-guests',
    'silk',
    'silk-cloth',
    'silk-folk',
    'lowpoly',
    'painter',
    'painting',
    'paint-worker',
    'bg-kit',
    'slim',
    'board',
    'boosts',
    'config',
    'controller',
    'daily',
    'definitions',
    'clues',
    'offline-dictionary',
    'i18n',
    'i18n/en-US', // the game's text, in each language (js/i18n.js LANGUAGES)
    'i18n/es',
    'i18n/fil',
    'i18n/vi',
    'dictionary',
    'game',
    'help',
    'events',
    'feedback',
    'first-steps',
    'leaderboard',
    'levels',
    'menu-card',
    'motion',
    'name-filter',
    'name-filter-data',
    'native',
    'progress',
    'scores',
    'storage',
    'themes',
    'trails',
    'ranks',
    'pets',
    'pet-art',
    'pet-colours',
    'pet-moves',
    'pet-draw',
    'pet-wear',
    'pet-rides',
    'pet-tricks',
    'pet-show',
    'pet-places',
    'pet-page',
    'sky',
    'unlocks',
    'cloud',
    'game-saves',
    'purchases',
    'reminder',
    'shuffle',
    'achievements',
    'updates',
    'wheel',
  ].map((f) => `js/${f}.js`),
  'data/levels/index.json',
  'solutions/',
  'solutions/solutions.js',
  'solutions/words.html',
  'solutions/words.js',
];
// Nice to have offline, but a missing one mustn't stop the game being cached
// (images live in img/, not icons/: Apache serves its own icons at /icons/).
// The app's icons have the same "?2" here as in manifest.webmanifest. It goes up
// when the icon changes: browsers give an installed copy its new icon only when
// the address is new too.
const EXTRAS = [
  'gallery/', // (the page; each theme's art is saved when it's looked at)
  'gallery/gallery.css',
  'gallery/gallery.js',
  'privacy/',
  'img/favicon-32.png',
  'img/apple-touch-icon.png',
  'img/icon-192.png?2',
  'img/icon-512.png?2',
  'img/icon-maskable-192.png?2',
  'img/icon-maskable-512.png?2',
  'icon.svg?2',
];
const SMALL_WORDS = [3, 4, 5, 6, 7].map((n) => v(`data/words/words-${String(n).padStart(2, '0')}.txt`));
const BIG_WORDS = [8, 9, 10, 11, 12].map((n) => v(`data/words/words-${String(n).padStart(2, '0')}.txt`));

// A new version: save all that it needs to be played offline, then take over from the old one's worker.
self.addEventListener('install', (event) => {
  event.waitUntil(
    // (the saving: it throws when a file can't be had, and then the old version stays)
    (async () => {
      const cache = await caches.open(CACHE);
      // Fetch these files and keep them: every one, or it throws.
      // cache: 'reload' skips the browser's HTTP cache so a new release never
      // stores an old copy of a file.
      const add = (urls) =>
        Promise.all(
          urls.map(async (u) => {
            const res = await fetch(new Request(u, { cache: 'reload' }));
            if (!res.ok) throw new Error(`${u}: ${res.status}`);
            await cache.put(u, await clean(res));
          })
        );
      await add([...SHELL, ...SMALL_WORDS, v('data/daily/daily.json')]);
      await Promise.all(EXTRAS.map((u) => add([u]).catch(() => {})));
      // every level pack named in the index
      const index = await (await cache.match('data/levels/index.json')).json();
      await add(index.packs.map((p) => v(`data/levels/${p.file}`)));
      await self.skipWaiting(); // take over right away; the page reloads itself at a safe moment
    })().catch(async (error) => {
      // A file couldn't be had: half a copy is no use, so the next try starts afresh.
      // (In a private window of Safari's engine no later try worked otherwise: files
      // that were saved again still weren't there.) But not the copy that's in use,
      // when only this file changed and not the version.
      if (self.registration.active?.scriptURL !== self.location.href) await caches.delete(CACHE);
      throw error;
    })
  );
});

// This version takes over.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    // (clear away the older versions' copies, and look after the pages that are open)
    (async () => {
      for (const key of await caches.keys()) {
        if (key.startsWith(OURS) && key !== CACHE && !key.startsWith(DICTIONARY)) await caches.delete(key);
      }
      await self.clients.claim();
    })()
  );
});

// The page posts 'warm' once it's idle: download the big word lists for offline use.
self.addEventListener('message', (event) => {
  if (event.data !== 'warm') return;
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      for (const url of BIG_WORDS) {
        if (await cache.match(url)) continue;
        try {
          const res = await fetch(url);
          if (res.ok) await cache.put(url, res);
        } catch {
          return; // offline — try again next visit
        }
      }
    })()
  );
});

// A page asks for a file: from the server or from the copy, as it says at the top.
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // e.g. Wiktionary links
  if (url.pathname.includes('/admin/')) return; // the moderation page isn't part of the game
  // the beta, before its own worker is there: its files don't belong in the game's copy
  if (FOLDER === '/' && url.pathname.startsWith('/beta/')) return;
  // the Offline dictionary's download: saved by the page in its own cache, not here too
  if (url.searchParams.has('offline-dictionary')) return;
  // a page that looks for a new version (js/app.js): that one's files don't belong in this version's copy
  if (url.searchParams.has('newest')) return;

  const networkFirst =
    req.mode === 'navigate' ||
    url.pathname.endsWith('/data/levels/index.json') ||
    /\.(html|js|css|webmanifest)$/.test(url.pathname);
  event.respondWith(networkFirst ? fromNetwork(req) : fromCache(req));
});

/** Network first (pages, code, the level index): the newest copy, saved for offline; the saved one when offline. */
async function fromNetwork(req) {
  const cache = await caches.open(CACHE);
  const url = new URL(req.url);
  try {
    // no-cache: check with the server (a quick "not modified" if unchanged)
    // instead of trusting the browser's own cache. Page loads can't take options.
    const res = await (req.mode === 'navigate' ? fetch(req) : fetch(req, { cache: 'no-cache' }));
    if (res.ok) await cache.put(asFolder(url), await clean(res.clone()));
    return res;
  } catch {
    // Offline. ignoreSearch so "?utm=..." still matches.
    return (
      (await cache.match(asFolder(url), { ignoreSearch: true })) ||
      (req.mode === 'navigate' ? await cache.match('./') : undefined) ||
      Response.error()
    );
  }
}

/** ".../index.html" is kept under its folder address ".../" (see SHELL). */
function asFolder(url) {
  return url.pathname.endsWith('/index.html') ? new URL('./', url).href : url.href;
}

/**
 * A copy that's safe to keep: a response that came through a redirect can't be
 * used to open a page, so it's rebuilt as a plain one.
 */
async function clean(res) {
  if (!res.redirected) return res;
  return new Response(await res.blob(), {
    status: res.status,
    statusText: res.statusText,
    headers: res.headers,
  });
}

/**
 * Cache first (levels, word lists, definitions, images, sounds): the saved
 * copy, else fetched and saved. The game asks for data files with ?v=VERSION,
 * so a new release's files have new addresses and are fetched fresh.
 * Offline, a data file of another version will do: a tab that stayed open may
 * still play the last one, whose copy went when this one took over.
 */
async function fromCache(req) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(req);
  if (hit) return hit;
  try {
    const res = await fetch(req);
    if (res.ok) cache.put(req, await clean(res.clone()));
    return res;
  } catch {
    const other = req.url.includes('/data/') && (await cache.match(req, { ignoreSearch: true }));
    return other || Response.error();
  }
}
