// Lettersphere service worker — makes the game installable and playable offline.
//
// It is registered as "sw.js?v=<version>" (see js/app.js), so each release
// installs a fresh worker with its own cache, and old caches are deleted.
//
// What gets cached:
//   install   app shell (HTML, CSS, JS, icons), the level index, every level
//             pack, and the 3-7 letter word lists (~0.3 MB gzipped) — enough to
//             play levels 1-100 offline straight away.
//   "warm"    the page asks for the 8-12 letter word lists after it loads, in
//             the background, so the big levels and the Dictionary work offline too.
//   on use    anything else the game fetches (word definitions, a few KB per lookup).
//
// Strategies:
//   pages, code (JS/CSS), manifest, level index
//                        network first (so the page and its code always match
//                        after an upload, even before the version is bumped),
//                        cache if offline
//   data files           cache first (fast, works offline), network if missing;
//                        they're requested with ?v=<version>, so a new release
//                        never gets old ones

const VERSION = new URL(self.location).searchParams.get('v') || 'dev';
const CACHE = `lettersphere-${VERSION}`;
const v = (path) => `${path}?v=${VERSION}`; // data files are requested with ?v=, match exactly

// When you add a file the game needs offline, list it here.
const SHELL = [
  'index.html',
  'manifest.webmanifest',
  'css/style.css',
  'css/backgrounds.css',
  'css/backgrounds-extra.css',
  'icon.svg',
  'favicon.ico',
  'icons/favicon-32.png',
  'icons/apple-touch-icon.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-192.png',
  'icons/icon-maskable-512.png',
  ...[
    'app',
    'audio',
    'backgrounds',
    'backgrounds-extra',
    'bg-kit',
    'board',
    'config',
    'daily',
    'definitions',
    'dictionary',
    'game',
    'leaderboard',
    'levels',
    'motion',
    'name-filter',
    'name-filter-data',
    'native',
    'progress',
    'scores',
    'storage',
    'themes',
    'unlocks',
    'updates',
    'wheel',
  ].map((f) => `js/${f}.js`),
  'data/levels/index.json',
  'solutions/index.html',
  'solutions/solutions.js',
];
const SMALL_WORDS = [3, 4, 5, 6, 7].map((n) => v(`data/words/words-${String(n).padStart(2, '0')}.txt`));
const BIG_WORDS = [8, 9, 10, 11, 12].map((n) => v(`data/words/words-${String(n).padStart(2, '0')}.txt`));

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      // cache: 'reload' skips the browser's HTTP cache so a new release never
      // stores an old copy of a file.
      const add = (urls) => cache.addAll(urls.map((u) => new Request(u, { cache: 'reload' })));
      await add([...SHELL, ...SMALL_WORDS, v('data/daily/daily.json')]);
      // every level pack named in the index
      const index = await (await cache.match('data/levels/index.json')).json();
      await add(index.packs.map((p) => v(`data/levels/${p.file}`)));
      await self.skipWaiting(); // take over right away; the page reloads itself at a safe moment
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key.startsWith('lettersphere-') && key !== CACHE) await caches.delete(key);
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

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // e.g. Wiktionary links

  const networkFirst =
    req.mode === 'navigate' ||
    url.pathname.endsWith('/data/levels/index.json') ||
    /\.(html|js|css|webmanifest)$/.test(url.pathname);
  event.respondWith(networkFirst ? fromNetwork(req) : fromCache(req));
});

async function fromNetwork(req) {
  const cache = await caches.open(CACHE);
  const url = new URL(req.url);
  try {
    // no-cache: check with the server (a quick "not modified" if unchanged)
    // instead of trusting the browser's own cache. Page loads can't take options.
    const res = await (req.mode === 'navigate' ? fetch(req) : fetch(req, { cache: 'no-cache' }));
    if (res.ok) cache.put(req, res.clone());
    return res;
  } catch {
    // Offline. ignoreSearch so "index.html#/play" or "?utm=..." still match.
    // A folder address ("/lettersphere/", "/solutions/") is its index.html.
    const asFile = url.pathname.endsWith('/') ? new URL('index.html', url) : url;
    return (
      (await cache.match(asFile.href, { ignoreSearch: true })) ||
      (req.mode === 'navigate' ? await cache.match('index.html') : undefined) ||
      Response.error()
    );
  }
}

async function fromCache(req) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(req);
  if (hit) return hit;
  try {
    const res = await fetch(req);
    if (res.ok) cache.put(req, res.clone());
    return res;
  } catch {
    return Response.error();
  }
}
