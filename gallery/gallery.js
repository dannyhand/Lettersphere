// The Gallery: each theme's art by itself, to look at up close.
//
// Three kinds of page, all drawn here in <main>, each with an address of its own:
//   #/               every theme, to pick one from (the game's, then the extras, which only
//                    this page has: EXTRAS in js/themes.js)
//   #/daylight       a theme: its whole background (tapping it plays its win), then a grid
//                    of the things in it
//   #/daylight/sun   one of those things, filling the window
//
// A theme's art is in two files of its own, themes/<id>.js and .css. They're
// loaded when the theme is opened, not before, and they use nothing from the
// game or from this page, so anyone can copy the two into a project of theirs.
// (So the art is there twice: the game has its own copy in js/backgrounds-*.js.
// A change to one belongs in the other as well. An extra's is only here.)
//
// The Gallery button in the game's Themes & Perks opens this page. In the apps
// it's in a frame inside the game's page, which stays loaded behind it (js/app.js
// openGallery), and the links that download a theme's two files are left out.
//
// Adding a theme: its two files (themes/daylight.js shows what they have to
// give), its picture for the first page (tools/gallery-previews.py), and its id
// in READY below. node tools/check-gallery.mjs checks them.

import { Settings, Store } from '../js/storage.js';
import { applyTheme, getTheme, THEMES, EXTRAS, MODES } from '../js/themes.js';
import { tr, language, loadLanguage, pickLanguage } from '../js/i18n.js';
import { Motion } from '../js/motion.js';
import { Native } from '../js/native.js';

/** The themes that are in the Gallery so far. */
const READY = [
  'daylight',
  'mint',
  'coral',
  'blossom',
  'glacier',
  'sunflower',
  'meadow',
  'watercolor',
  'porcelain',
  'seaside',
  'notebook',
  'lavender',
  'dunes',
  'citrus',
  'origami',
  'greenhouse',
  'fairground',
  'picnic',
  'airmail',
  'prehistoric',
  'sonata',
  'dusk',
  'sage',
  'clay',
  'stone',
  'lilac',
  'lagoon',
  'aurora',
  'storm',
  'lantern',
  'swamp',
  'plumage',
  'autumn',
  'library',
  'canyon',
  'reef',
  'clockwork',
  'volcano',
  'tavern',
  'theater',
  'potion-shop',
  'burrow',
  'needlework',
  'shortwave',
  'lava-lamp',
  'midnight',
  'graphite',
  'plum',
  'forest',
  'ember',
  'noir',
  'cosmos',
  'deep-sea',
  'circuit',
  'ringworld',
  'alleycat',
  'rainy-window',
  'lighthouse',
  'glowshrooms',
  'constellations',
  'campfire',
  'fireworks',
  'crystal-cave',
  'temple',
  'museum',
  'embroidery',
  'pharaoh',
  'blanket-fort',
  'haunted',
  'neon',
  'neon-blue',
  'neon-orange',
  'neon-yellow',
  'newspaper',
  'blueprint',
  'prism',
  'winter-lights',
  'mardi-gras',
  'night-red',
  'castle',
  'treasure',
  // extras
  'codebreaker',
];

const main = document.getElementById('gallery');
const frame = window.frameElement; // the frame this page is in, in the apps; else null
const CHEVRON = '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" /></svg>';
const FORWARD = '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" /></svg>';

// ---------------- the pages ----------------

/** The first page's theme: the one that the game had when it opened this page, else the player's own. */
const gameTheme = () => Store.get('galleryTheme') ?? Settings.get('theme');

/** A theme by id: one of the game's, or an extra. */
const themeOf = (id) => EXTRAS.find((t) => t.id === id) ?? getTheme(id);

/** Some themes on the first page: a heading, a line about them if there's one, and a picture of each. (Nothing if there are none.) */
function groupOf(themes, heading, about = '') {
  const cards = themes
    .filter((t) => READY.includes(t.id))
    .map(
      ({ id, name, vars }) =>
        `<a class="g-theme" data-id="${id}" href="#/${id}" style="background:${vars.bg};color:${vars.text}">` +
        `<img src="themes/${id}.webp" width="640" height="480" alt="" loading="lazy" /><span>${name}</span></a>`
    );
  if (!cards.length) return '';
  const note = about && `<p class="g-note">${about}</p>`;
  return `<h2 class="label">${heading}</h2>${note}<div class="g-themes">${cards.join('')}</div>`;
}

/** The first page: a picture of every theme, in the same groups as Themes & Perks, and then the extras. */
function showThemes() {
  applyTheme(gameTheme());
  document.title = `${tr('gallery.title')} · Lettersphere`;
  // (light, semi-dark, …: each with its themes)
  const groups = MODES.map((mode) =>
    groupOf(
      THEMES.filter((t) => t.mode === mode.id),
      mode.label
    )
  );
  groups.push(groupOf(EXTRAS, tr('gallery.extras'), tr('gallery.extrasAbout')));
  main.innerHTML =
    `<header class="topbar g-top"><a class="back-btn g-leave" href="../#/themes" aria-label="${tr('gallery.backToThemes')}">${CHEVRON}<span>${tr('themes.themes')}</span></a>` +
    `<h1>${tr('gallery.title')}</h1><span class="topbar-spacer"></span></header>` +
    `<div class="g-home"><p class="g-intro">${tr('gallery.intro')}</p><p class="g-problem" role="alert"></p>${groups.join('')}</div>`;
}

// A picture that doesn't come (there's no connection, say): its card stays plain, without the browser's torn picture.
main.addEventListener(
  'error',
  (e) => e.target.matches('.g-theme img') && (e.target.style.visibility = 'hidden'),
  true
);

/** On the first page the bar gets its own colour, so that the cards can slide up under it. */
const colorTop = () => main.querySelector('.g-top')?.classList.toggle('g-solid', scrollY > 6);
addEventListener('scroll', colorTop, { passive: true });

/** A theme's page: its whole background with nothing on it but the way back, and below it a grid of the things in it. */
function showTheme(id, art) {
  const { name } = applyTheme(themeOf(id)); // (the page takes the theme's colours)
  document.title = `${name} · ${tr('gallery.title')}`;
  const tiles = art.items.map(
    (it) =>
      `<li${it.wide ? ' class="g-wide"' : ''}><a href="#/${id}/${it.id}" data-item="${it.id}">` +
      `<span class="g-art" style="background:${art.paper}"></span><span class="g-name">${nameOf(it)}</span></a></li>`
  );
  // (the files to download are for people who make websites: the apps' players would only wonder what they are)
  const files = Native.isApp
    ? ''
    : `<p class="g-use">${tr('gallery.use')} <a href="themes/${id}.js" download>${id}.js</a> <a href="themes/${id}.css" download>${id}.css</a></p>`;
  main.innerHTML =
    `<header class="g-bar"><a class="back-btn g-back" href="#/" aria-label="${tr('gallery.backToGallery')}">${CHEVRON}<span>${tr('gallery.title')}</span></a><h1>${name}</h1></header>` +
    `<div class="g-scene" role="button" tabindex="0" aria-label="${tr('gallery.whole', { theme: name })}"></div>` +
    `<section class="g-sheet"><ul class="g-grid">${tiles.join('')}</ul>${files}</section>`;
  watch(art);
}

/** One thing from a theme, filling the window, over the theme's page; the arrows go to the next one. */
function showItem(id, art, item) {
  const { items } = art;
  const at = items.indexOf(item);
  const { name } = themeOf(id);
  // (a thing can have a win of its own, played with a tap as the whole background's is)
  const tap = item.win
    ? ` role="button" tabindex="0" aria-label="${tr('gallery.whole', { theme: nameOf(item) })}"`
    : '';
  document.title = `${nameOf(item)} · ${name}`;
  // the way to the thing `step` places on, round and round
  const arrow = (step, label, icon) =>
    `<a class="icon-btn" data-step="${step}" href="#/${id}/${items[(at + step + items.length) % items.length].id}" aria-label="${label}">${icon}</a>`;
  closeItem();
  main.classList.add('g-behind'); // (what's behind it stops moving, and can't be reached with the keyboard)
  for (const el of main.children) el.inert = true;
  main.insertAdjacentHTML(
    'beforeend',
    `<section class="g-look" style="background:${art.paper}"><div class="g-one"${tap}></div>` +
      `<header class="g-bar"><a class="back-btn g-back" href="#/${id}">${CHEVRON}<span>${name}</span></a></header>` +
      `<div class="g-caption">${arrow(-1, tr('gallery.previous'), CHEVRON)}<h1>${nameOf(item)}</h1>${arrow(1, tr('gallery.next'), FORWARD)}</div></section>`
  );
  drawItem();
  if (item.win) playOnTap(main.querySelector('.g-one'), item.win);
}

/** Take the big view of a thing away, back to the theme's page behind it. */
function closeItem() {
  main.querySelector('.g-look')?.remove();
  main.classList.remove('g-behind');
  for (const el of main.children) el.inert = false;
}

/** A thing's name, in the language in use. */
const nameOf = (item) => item.name[language().split('-')[0]] ?? item.name.en;

// ---------------- drawing ----------------

// The theme page that's open: { art: the theme's module, eyes: its observers }, or null.
let open = null;

/**
 * Draw the open theme's background, and each thing when it's nearly in view.
 * What's out of sight stops moving (g-asleep), so a phone has less to do.
 */
function watch(art) {
  const bar = main.querySelector('.g-bar');
  const scene = main.querySelector('.g-scene');
  const sheet = main.querySelector('.g-sheet');
  drawScene(scene, art);
  setColumns(art);
  playOnTap(scene, art.win);
  const tiles = new IntersectionObserver(
    (seen) => {
      // a tile is drawn when it first comes near the window, and stands still while it's away from it
      for (const { target, isIntersecting } of seen) {
        if (isIntersecting && !target.firstChild) drawTile(target, art);
        target.classList.toggle('g-asleep', !isIntersecting);
      }
    },
    { rootMargin: '160px' }
  );
  for (const tile of main.querySelectorAll('.g-art')) tiles.observe(tile);
  // the things' sheet slides up over the background: near the top, the bar gets
  // its own colour and the theme's name, and the background behind it can rest
  const slide = () => {
    const top = sheet.getBoundingClientRect().top;
    bar.classList.toggle('g-solid', top < bar.offsetHeight);
    scene.classList.toggle('g-asleep', top <= 0);
  };
  addEventListener('scroll', slide, { passive: true });
  open = {
    art,
    /** Stop watching (another page takes this one's place). */
    stop() {
      stopScene?.();
      stopScene = null;
      tiles.disconnect();
      removeEventListener('scroll', slide);
    },
  };
  slide();
}

/** A tap on a place, or Enter or the space bar, plays the win of what's drawn there (`win` ignores one while it's playing). */
function playOnTap(place, win) {
  place.addEventListener('click', () => win(place));
  place.addEventListener('keydown', (e) => {
    // (these two do what a tap does)
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault(); // (the space bar would scroll the page)
    win(place);
  });
}

/** An element's size in whole pixels, rounded up: a drawing a part of a pixel too small leaves a line along the edge. */
function sizeOf(el) {
  const { width, height } = el.getBoundingClientRect();
  return [Math.ceil(width), Math.ceil(height)];
}

// Stops what a script moves in the open theme's background (in the few that have some), or null.
let stopScene = null;

/** The whole background, as big as its place. */
function drawScene(scene, art) {
  stopScene?.();
  scene.innerHTML = art.background(...sizeOf(scene));
  stopScene = art.begin?.(scene) ?? null;
}

/**
 * How many columns the grid has: as many as fit, or one or two fewer where that
 * leaves less of its last row empty (but no tile over half the window's height).
 */
function setColumns({ items }) {
  const grid = main.querySelector('.g-grid');
  const width = grid.clientWidth + 12; // (12: the gap; a tile is at least 172 px)
  const most = Math.max(2, Math.floor(width / 184));
  /** Would the tiles be a good size in this many columns? */
  const fits = (columns) => columns > 1 && width / columns < innerHeight / 2;
  const cells = items.reduce((n, it) => n + (it.wide ? 2 : 1), 0);
  /** How many tiles short its last row would be. */
  const empty = (columns) => (columns - (cells % columns)) % columns;
  let best = most;
  for (const fewer of [most - 1, most - 2]) if (fits(fewer) && empty(fewer) < empty(best)) best = fewer;
  grid.style.setProperty('--columns', best);
}

/** A thing in its tile. */
function drawTile(tile, art) {
  const item = art.items.find((it) => it.id === tile.parentElement.dataset.item);
  const [w, h] = sizeOf(tile);
  tile.innerHTML = item.fills ? item.draw(w, h) : item.draw(Math.min(w, h) * 0.9);
}

/** The thing in the big view, as big as fits between the bar and its name (or edge to edge). */
function drawItem() {
  const place = main.querySelector('.g-one');
  const { item, art } = parse();
  if (!place || !art || !item) return;
  const [w, h] = [place.clientWidth, place.clientHeight];
  place.innerHTML = item.fills
    ? item.draw(innerWidth, innerHeight)
    : item.draw(Math.min(w * 0.94, h * 0.94, 760));
  place.classList.toggle('g-edges', !!item.fills);
}

// Turning a phone, or changing the window's size: everything is drawn again to fit.
let sized = [innerWidth, innerHeight];
let waiting = 0;
addEventListener('resize', () => {
  // (not at every step of the way: once the size has stayed the same for a moment)
  clearTimeout(waiting);
  waiting = setTimeout(() => {
    // the scene, the tiles that were drawn already, and the big view
    if (!open || (innerWidth === sized[0] && innerHeight === sized[1])) return;
    sized = [innerWidth, innerHeight];
    drawScene(main.querySelector('.g-scene'), open.art);
    setColumns(open.art);
    for (const tile of main.querySelectorAll('.g-art')) if (tile.firstChild) drawTile(tile, open.art);
    drawItem();
  }, 200);
});

// ---------------- a theme's files ----------------

const files = new Map(); // theme id -> { art: its module once it's here, wait: the promise of it }
let tries = 0;

/** Load a theme's two files (once). Resolves to its module: { background, win, items, paper... }. */
function load(id) {
  if (!files.has(id)) {
    // (a file that failed is asked for by another address next time: some
    // browsers remember that a script failed, and don't try again)
    const again = tries ? `?try=${tries}` : '';
    const css = `themes/${id}.css${again}`;
    const entry = {};
    entry.wait = Promise.all([import(`./themes/${id}.js${again}`), addStyles(css)]).then(
      ([art]) => (entry.art = art)
    );
    entry.wait.catch(() => {
      // (it didn't come: forget it, so that it's asked for again next time)
      files.delete(id);
      tries++;
      document.querySelector(`link[href="${css}"]`)?.remove(); // (the next try brings it again)
    });
    files.set(id, entry);
  }
  return files.get(id).wait;
}

/** Add a stylesheet to the page. Resolves when it's ready. */
function addStyles(href) {
  return new Promise((done, failed) => {
    // (the browser calls one of the two: when the styles are here, or when they can't be had)
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.onload = done;
    // (it didn't come: this link goes, and the caller hears of it)
    link.onerror = () => {
      link.remove();
      failed(new Error(`${href} didn't load`));
    };
    document.head.append(link);
  });
}

// ---------------- going from page to page ----------------

/** What the address asks for: { id, art, item }, as far as they exist and are loaded. */
function parse() {
  const [id, thing] = location.hash.replace(/^#\/?/, '').split('/');
  if (!READY.includes(id)) return {};
  const art = files.get(id)?.art;
  return { id, thing, art, item: art?.items.find((it) => it.id === thing) };
}

let shown = {}; // what's on the page now: { id, item }
let homeScroll = 0; // how far down the first page was, for coming back to it

/** Show the page the address asks for. */
async function show() {
  const { id } = parse();
  if (id && !files.get(id)?.art) {
    const card = main.querySelector(`.g-theme[data-id="${id}"]`);
    card?.classList.add('g-loading');
    try {
      await load(id);
    } catch {
      card?.classList.remove('g-loading');
      failed(id);
      return;
    }
    card?.classList.remove('g-loading');
    if (parse().id !== id) return; // (somewhere else was asked for meanwhile)
  }
  await turn(change);
}

/** Put the page the address asks for in place of the one that's there. */
function change() {
  const { id, art, item } = parse();
  const was = shown;
  shown = { id, item };
  if (!id) {
    leave();
    showThemes();
    scrollTo(0, homeScroll);
    colorTop();
    const card = main.querySelector(`.g-theme[data-id="${was.id}"]`);
    card?.focus({ preventScroll: true });
    card?.scrollIntoView({ block: 'nearest' }); // (it's there already, unless the phone was turned or the theme's page came first)
    return;
  }
  if (was.id !== id || !open) {
    if (!was.id) homeScroll = scrollY;
    leave();
    showTheme(id, art);
    scrollTo(0, 0);
  }
  if (item) showItem(id, art, item);
  else if (was.item) {
    closeItem();
    const tile = main.querySelector(`[data-item="${was.item.id}"]`);
    tile?.focus({ preventScroll: true });
    tile?.scrollIntoView({ block: 'nearest' });
    document.title = `${themeOf(id).name} · ${tr('gallery.title')}`;
  }
}

/** Stop what the open theme page was doing, before another takes its place. */
function leave() {
  open?.stop();
  open = null;
  main.classList.remove('g-behind');
}

/**
 * Change the page. Where the browser can, the picture that was tapped grows
 * into the page it opens, and shrinks back on the way out; with less motion
 * asked for, the page just changes. So it does in the Linux app: WebKit there
 * stops the whole app at this when its faster drawing has been switched off,
 * as some people have to do to see anything in the window.
 */
async function turn(change) {
  if (!document.startViewTransition || Motion.reduced || Native.platform === 'linux') return change();
  const ways = [shown, parse()];
  let twin = picture(...ways);
  twin?.classList.add('g-twin');
  const move = document.startViewTransition(() => {
    // (the browser has its picture of the page as it was) the new page, with the same thing marked on it
    twin?.classList.remove('g-twin');
    change();
    twin = picture(...ways);
    twin?.classList.add('g-twin');
  });
  move.ready.catch(() => {}); // (skipped: another page was asked for, or the tab is hidden)
  move.finished.finally(() => twin?.classList.remove('g-twin'));
  await move.updateCallbackDone;
}

/**
 * The picture that two pages have in common, on the one that's showing: a
 * theme's card and its whole background, or a thing's tile and the big view of
 * it. Null for any other two pages, and once the things have slid up over the
 * background (it would jump out from under them).
 */
function picture(a, b) {
  const [outer, inner] = a.item || (a.id && !b.id) ? [b, a] : [a, b];
  if (!outer.id && inner.id && !inner.item) {
    const scene = main.querySelector('.g-scene');
    if (scene) return scrollY < 40 ? scene : null;
    return main.querySelector(`.g-theme[data-id="${inner.id}"] img`);
  }
  if (outer.id === inner.id && !outer.item && inner.item)
    return main.querySelector('.g-one') || main.querySelector(`[data-item="${inner.item.id}"] .g-art`);
  return null;
}

/** A theme's files wouldn't load: say so on the first page. */
function failed(id) {
  history.replaceState(history.state, '', '#/');
  if (shown.id || !main.firstChild) {
    shown = {};
    leave();
    showThemes();
  }
  const problem = main.querySelector('.g-problem');
  problem.textContent = tr('gallery.failed', { theme: themeOf(id).name });
  problem.scrollIntoView({ block: 'center' }); // (the card that was tapped may be far down the page)
}

/** Go to another page of the Gallery. swap: in place of this one, so that Back skips it. */
function go(href, swap = false) {
  if (swap) history.replaceState(history.state, '', href);
  else history.pushState({ inside: true }, '', href);
  show();
}

// Links between the Gallery's pages. Going back up goes back in the browser's
// history when that's where the page was opened from, so its Back button never
// goes through the same pages twice.
main.addEventListener('click', (e) => {
  const link = e.target.closest('a[href^="#/"], .g-leave');
  if (!link || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  if (link.matches('.g-leave')) return toGame(e);
  e.preventDefault();
  if (link.matches('.g-back')) back(link.getAttribute('href'));
  else go(link.getAttribute('href'), 'step' in link.dataset);
});

/** Up one page, to `href`. */
function back(href) {
  if (history.state?.inside) history.back();
  else go(href, true);
}

/**
 * The way back to the game was tapped (`e`). In the apps the game takes this
 * page's frame away. On the website the browser goes back, if the game is where
 * this page was opened from: it has kept it as it was. If it isn't, the link
 * opens it, at Themes & Perks.
 */
function toGame(e) {
  if (frame) frame.dispatchEvent(new Event('leave'));
  else if (history.state?.game) history.back();
  else return;
  e.preventDefault();
}

addEventListener('popstate', show);

// In the big view: Escape closes it, and the arrow keys, or a swipe, go to the next thing.
addEventListener('keydown', (e) => {
  const look = main.querySelector('.g-look');
  if (!look || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'Escape') back(look.querySelector('.g-back').getAttribute('href'));
  const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (step) look.querySelector(`[data-step="${step}"]`).click();
});
let touch = null; // where a finger went down in the big view
main.addEventListener('pointerdown', (e) => {
  touch = e.isPrimary && e.target.closest('.g-look') ? [e.clientX, e.clientY] : null;
});
main.addEventListener('pointerup', (e) => {
  // a swipe to the left goes to the next thing, one to the right to the thing before
  if (!touch) return;
  const [dx, dy] = [e.clientX - touch[0], e.clientY - touch[1]];
  touch = null;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.6)
    main.querySelector(`.g-look [data-step="${dx < 0 ? 1 : -1}"]`)?.click();
});

// ---------------- a controller ----------------
// (js/controller.js says what its buttons do. In the apps the game's page leaves it
// to this one while the Gallery is open.)
let controlled = false; // is js/controller.js here, or on its way?
addEventListener('gamepadconnected', async () => {
  // the first controller: get what reads it, and tell it what its buttons do here
  if (controlled) return;
  controlled = true;
  const { startController } = await import('../js/controller.js').catch(() => ({}));
  if (!startController) return void (controlled = false); // (no connection: the next time)
  startController({
    /** The big view, or the page. (Nothing yet while the frame is still hidden, in the apps.) */
    place: () => (frame && !frame.getClientRects().length ? null : (main.querySelector('.g-look') ?? main)),
    /** A theme's background, on its page; the way on, in the big view. (On the first page: the first theme.) */
    first: () => main.querySelector('.g-look [data-step="1"]') ?? main.querySelector('.g-scene'),
    /** The back button of what's on top. */
    back: () => [...main.querySelectorAll('.back-btn')].at(-1).click(),
    /** There's no letter wheel here. */
    wheel: () => null,
    /** In the big view, left and right go to the next thing, as the arrow keys do. */
    turn(way) {
      const step = { left: -1, right: 1 }[way];
      const arrow = step && main.querySelector(`.g-look [data-step="${step}"]`);
      arrow?.click();
      return !!arrow;
    },
  });
});

// ---------------- start ----------------

/**
 * How far to keep clear of a phone's notch and bars, in a frame: CSS doesn't
 * know there (its env() is 0). The game's page does, and every screen in it
 * keeps clear with its padding, the one that holds the frame too.
 */
function keepClear() {
  const around = parent.getComputedStyle(frame.parentElement);
  for (const side of ['top', 'right', 'bottom', 'left'])
    document.documentElement.style.setProperty(`--clear-${side}`, around.getPropertyValue(`padding-${side}`));
}
if (frame) {
  keepClear();
  // (turning the phone changes that padding, a moment after the window's size)
  const watch = new ResizeObserver(keepClear);
  watch.observe(frame.parentElement);
  addEventListener('pagehide', () => watch.disconnect());
}

// Opened from the game, in the same tab: noted with this place in the browser's
// history, for toGame (a tab of its own has nothing to go back to).
const from = document.referrer.split('?')[0].replace(/index\.html$/, '');
if (!frame && !history.state && history.length > 1 && from === new URL('../', location).href)
  history.replaceState({ game: true }, '');

history.scrollRestoration = 'manual'; // (the pages are put back where they were here)
applyTheme(gameTheme()); // (before the text is here, so that the empty page has its colours already)
await loadLanguage(pickLanguage(Settings.get('language')));
document.documentElement.lang = language();
if (!parse().id) showThemes();
else await show();
frame?.dispatchEvent(new Event('ready')); // (the game shows the frame now)
