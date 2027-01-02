// The Gallery: each theme's art by itself, to look at up close.
//
// Three kinds of page, all drawn here in <main>, each with an address of its own:
//   #/               every theme, to pick one from (the game's, then the extras, which only
//                    this page has: EXTRAS in js/themes.js)
//   #/daylight       a theme: its whole background (tapping it plays its win), then a grid
//                    of the things in it, and one of its playing cards
//   #/daylight/sun   one of those things, filling the window (a card can change its suit there)
//
// A theme's art is in two files of its own, themes/<id>.js and .css. They're
// loaded when the theme is opened, not before, and they use nothing from the
// game or from this page, so anyone can copy the two into a project of theirs.
// (So the art is there twice: the game has its own copy in js/backgrounds-*.js.
// A change to one belongs in the other as well. An extra's is only here.)
//
// A theme's cards are those of Atmospheric Solitaire, Danny's other game with these
// themes, and are in a file of their own, cards/<id>-cards.js. A tool in that game's
// repository makes them (tools/export-cards.mjs): they aren't changed here.
//
// The Gallery button in the game's Themes & Perks opens this page. In the apps
// it's in a frame inside the game's page, which stays loaded behind it (js/app.js
// openGallery), and the links that download a theme's two files are left out.
//
// Adding a theme: its two files (themes/daylight.js shows what they have to
// give), its picture for the first page (tools/gallery-previews.py), and its id
// in READY below. node tools/check-gallery.mjs checks them. (Until it has cards, its
// id goes in WITHOUT_CARDS in js/themes.js too.)

import { Settings, Store } from '../js/storage.js';
import { applyTheme, getTheme, THEMES, EXTRAS, MODES, WITHOUT_CARDS } from '../js/themes.js';
import { tr, language, loadLanguage, pickLanguage } from '../js/i18n.js';
import { Motion } from '../js/motion.js';
import { Native } from '../js/native.js';
import { slim } from '../js/slim.js';

/** The themes that are in the Gallery so far. */
const READY = [
  'daylight',
  'mint',
  'coral',
  'blossom',
  'glacier',
  'seaside',
  'meadow',
  'watercolor',
  'porcelain',
  'sunflower',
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
  'starboard',
  'seaside-station',
  'after-the-rain',
  'balloons',
  'popup',
  'bakery',
  'sky-whales',
  'bamboo',
  'tea-hills',
  'nautilus',
  'frosted-window',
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
  'kayak',
  'portbound',
  'diner',
  'sky-harbor',
  'after-hours',
  'silk-yard',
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
  'night-walk',
  'chart-table',
  'drive-in',
  'neon',
  'neon-blue',
  'neon-orange',
  'neon-yellow',
  'newspaper',
  'blueprint',
  'prism',
  'winter-lights',
  'mardi-gras',
  'emerald-jig',
  'bluegrass',
  'valentine',
  'night-red',
  'castle',
  'treasure',
  // extras
  'codebreaker',
];

/** Themes that have nothing but cards here: the game shows them without a scene, to keep it clear. */
const ONLY_CARDS = ['contrast', 'mono', 'color-safe'];
/** Has the Gallery a page for this theme? */
const hasPage = (id) => READY.includes(id) || ONLY_CARDS.includes(id);

const main = document.getElementById('gallery');
const frame = window.frameElement; // the frame this page is in, in the apps; else null
const CHEVRON = '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" /></svg>';
const FORWARD = '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" /></svg>';

// the suits, in the order of their buttons, each with its symbol, 32 x 32
const SUITS = {
  spades:
    'M16 2C19 8 29 13 29 20.5C29 25 26 27 23 27C21 27 19 26 17.7 24.2C18 27 19 29 21 30H11C13 29 14 27 14.3 24.2C13 26 11 27 9 27C6 27 3 25 3 20.5C3 13 13 8 16 2Z',
  hearts:
    'M16 29.5C12 25 2.5 19 2.5 11C2.5 6 6 3 9.5 3C12.6 3 14.8 5 16 7.6C17.2 5 19.4 3 22.5 3C26 3 29.5 6 29.5 11C29.5 19 20 25 16 29.5Z',
  clubs:
    'M16 2A6.6 6.6 0 0 1 21.2 12.7A6.6 6.6 0 1 1 17.7 22.3C18 26 19 28.6 21.2 30H10.8C13 28.6 14 26 14.3 22.3A6.6 6.6 0 1 1 10.8 12.7A6.6 6.6 0 0 1 16 2Z',
  diamonds: 'M16 1.5C19 7 23 12 27.5 16C23 20 19 25 16 30.5C13 25 9 20 4.5 16C9 12 13 7 16 1.5Z',
};
const CARD = 88 / 128; // how wide a card is, for its height

// ---------------- the pages ----------------

/** The first page's theme: the one that the game had when it opened this page, else the player's own. */
const gameTheme = () => Store.get('galleryTheme') ?? Settings.get('theme');

/** A theme by id: one of the game's, or an extra. */
const themeOf = (id) => EXTRAS.find((t) => t.id === id) ?? getTheme(id);

/** Some themes on the first page: a heading, a line about them if there's one, and a picture of each. (Nothing if there are none.) */
function groupOf(themes, heading, about = '') {
  const cards = themes
    .filter((t) => hasPage(t.id))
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

/** A theme's page: its whole background with nothing on it but the way back, and below it a grid of the things in it, and its cards. (Or only the cards, in a theme with no scene.) */
function showTheme(id, art) {
  const { name } = applyTheme(themeOf(id)); // (the page takes the theme's colours)
  document.title = `${name} · ${tr('gallery.title')}`;
  /** A thing or a card, as a tile that leads to the big view of it. */
  const tile = (it) =>
    `<li${it.wide ? ' class="g-wide"' : ''}><a href="#/${id}/${it.id}" data-item="${it.id}">` +
    `<span class="g-art" style="background:${art.paper}"></span><span class="g-name">${nameOf(it)}</span></a></li>`;
  // (the other game's name leads there, but not in the apps: this page is in a frame there)
  const solitaire = Native.isApp
    ? 'Atmospheric Solitaire'
    : '<a href="https://atmosolitaire.com" target="_blank" rel="noopener">Atmospheric Solitaire</a>';
  const cards = art.cards.length
    ? `<h2 class="label">${tr('gallery.cards')}</h2><p class="g-note">${tr('gallery.cardsAbout', { game: solitaire })}</p>` +
      `<ul class="g-grid g-cards">${art.cards.map(tile).join('')}</ul>`
    : '';
  // (the files to download are for people who make websites: the apps' players would only wonder what they are)
  const files = [
    ...(art.background ? [`themes/${id}.js`, `themes/${id}.css`] : []),
    ...(art.cards.length ? [`cards/${id}-cards.js`] : []),
  ];
  const links = files.map((file) => `<a href="${file}" download>${file.split('/')[1]}</a>`).join(' ');
  const use = Native.isApp ? '' : `<p class="g-use">${tr('gallery.use')} ${links}</p>`;
  main.innerHTML =
    `<header class="g-bar"><a class="back-btn g-back" href="#/" aria-label="${tr('gallery.backToGallery')}">${CHEVRON}<span>${tr('gallery.title')}</span></a><h1>${name}</h1></header>` +
    (art.background
      ? `<div class="g-scene" role="button" tabindex="0" aria-label="${tr('gallery.whole', { theme: name })}"></div>` +
        `<section class="g-sheet"><ul class="g-grid">${art.items.map(tile).join('')}</ul>${cards}${use}</section>`
      : `<section class="g-sheet g-only">${cards}${use}</section>`);
  chosen = null;
  watch(art);
}

/** One thing from a theme, filling the window, over the theme's page; the arrows go to the next one. */
function showItem(id, art, item) {
  const items = [...art.items, ...art.cards];
  const at = items.indexOf(item);
  const { name } = themeOf(id);
  // (a thing can have a win of its own, played with a tap as the whole background's is; a card changes its suit)
  const does = item.win ? 'gallery.whole' : item.suit ? 'gallery.nextSuit' : null;
  const tap = does ? ` role="button" tabindex="0" aria-label="${tr(does, { theme: nameOf(item) })}"` : '';
  const suits = Object.entries(SUITS).map(
    ([suit, d]) =>
      `<button class="icon-btn" data-suit="${suit}" aria-label="${tr(`gallery.${suit}`)}"><svg viewBox="0 0 32 32"><path d="${d}" /></svg></button>`
  );
  const choice = item.suit ? `<div class="g-suits">${suits.join('')}</div>` : '';
  document.title = `${nameOf(item)} · ${name}`;
  // the way to the thing `step` places on, round and round
  const arrow = (step, label, icon) =>
    `<a class="icon-btn" data-step="${step}" href="#/${id}/${items[(at + step + items.length) % items.length].id}" aria-label="${label}">${icon}</a>`;
  closeItem();
  main.classList.add('g-behind'); // (what's behind it stops moving, and can't be reached with the keyboard)
  for (const el of main.children) el.inert = true;
  main.insertAdjacentHTML(
    'beforeend',
    `<section class="g-look${item.suit ? ' g-suited' : ''}" style="background:${art.paper}"><div class="g-one"${tap}></div>` +
      `<header class="g-bar"><a class="back-btn g-back" href="#/${id}">${CHEVRON}<span>${name}</span></a></header>` +
      `<div class="g-caption">${arrow(-1, tr('gallery.previous'), CHEVRON)}<h1>${nameOf(item)}</h1>${arrow(1, tr('gallery.next'), FORWARD)}</div>${choice}</section>`
  );
  drawItem();
  const place = main.querySelector('.g-one');
  if (item.win) playOnTap(place, item.win);
  if (!item.suit) return;
  const all = Object.keys(SUITS);
  playOnTap(place, () => changeSuit(item, all[(all.indexOf(chosen ?? item.suit) + 1) % all.length]));
  for (const button of main.querySelectorAll('.g-suits button'))
    button.addEventListener('click', () => changeSuit(item, button.dataset.suit));
}

// The suit that was chosen for the open theme's cards, or null: then each has the one it began with.
let chosen = null;

/** Show the card in the big view in another suit, and the theme's other cards with it. */
function changeSuit(item, suit) {
  // (a swipe with a mouse ends in a click as well, when the next thing is on its way already)
  if (suit === (chosen ?? item.suit) || parse().item !== item) return;
  chosen = suit;
  drawItem();
  for (const tile of main.querySelectorAll('.g-cards .g-art')) if (tile.firstChild) drawTile(tile, open.art);
  if (Motion.reduced) return;
  // (it turns over: the new one comes round from its edge)
  main
    .querySelector('.g-one svg')
    .animate(
      [
        { transform: 'perspective(1200px) rotateY(-90deg)' },
        { transform: 'perspective(1200px) rotateY(0deg)' },
      ],
      {
        duration: 260,
        easing: 'ease-out',
      }
    );
}

/** Take the big view of a thing away, back to the theme's page behind it. */
function closeItem() {
  main.querySelector('.g-look')?.remove();
  main.classList.remove('g-behind');
  for (const el of main.children) el.inert = false;
}

// The things' names in the language in use, by their English ones, when the art itself hasn't
// got them (it has English and Spanish): gallery/names/<tag>.js.
let names = {};

/** Fetch the names for the language in use, if they're in a file of their own (else, or if it can't be had, they're in English). */
async function loadNames() {
  const tag = language();
  if (['en-US', 'es'].includes(tag)) return;
  try {
    names = (await import(`./names/${tag}.js`)).default;
  } catch {}
}

/** A thing's name, in the language in use. */
const nameOf = (item) => names[item.name.en] ?? item.name[language().split('-')[0]] ?? item.name.en;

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
  if (scene) {
    drawScene(scene, art);
    setColumns(art);
    playOnTap(scene, art.win);
  }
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
    scene?.classList.toggle('g-asleep', top <= 0);
    // (further down it isn't kept at all, and it's back in time on the way up)
    scene?.classList.toggle('g-away', top < -innerHeight * 0.4);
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
  /** Its win, made small enough for a phone (js/slim.js). */
  const plays = () => win(place) && slim(place);
  place.addEventListener('click', plays);
  place.addEventListener('keydown', (e) => {
    // (these two do what a tap does)
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault(); // (the space bar would scroll the page)
    plays();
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
  slim(scene);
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

/** A thing or a card in its tile. (A few have a `still` picture for it, and move only in the big view.) */
function drawTile(tile, art) {
  const item = find(art, tile.parentElement.dataset.item);
  const [w, h] = sizeOf(tile);
  tile.innerHTML = item.fills ? (item.still ?? item.draw)(w, h) : drawOne(art, item, w * 0.9, h * 0.9);
  slim(tile);
}

/** A thing or a card of a theme, by its id. */
const find = (art, id) => [...art.items, ...art.cards].find((it) => it.id === id);

/** A thing that has no size of its own, as big as fits: things are as wide as they're high, but not cards. */
function drawOne(art, item, w, h) {
  if (!art.cards.includes(item)) return item.draw(Math.min(w, h));
  return item.draw(Math.floor(Math.min(w / CARD, h)), item.suit && (chosen ?? item.suit));
}

/**
 * The thing or card in the big view, as big as fits between the bar and its name
 * (or edge to edge), and which of a card's suits is shown.
 */
function drawItem() {
  const place = main.querySelector('.g-one');
  const { item, art } = parse();
  if (!place || !art || !item) return;
  const [w, h] = [place.clientWidth, place.clientHeight];
  place.innerHTML = item.fills
    ? item.draw(innerWidth, innerHeight)
    : drawOne(art, item, Math.min(w * 0.94, 760), Math.min(h * 0.94, 760));
  slim(place);
  place.classList.toggle('g-edges', !!item.fills);
  for (const button of main.querySelectorAll('.g-suits button'))
    button.setAttribute('aria-pressed', button.dataset.suit === (chosen ?? item.suit));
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
    if (open.art.background) {
      drawScene(main.querySelector('.g-scene'), open.art);
      setColumns(open.art);
    }
    for (const tile of main.querySelectorAll('.g-art')) if (tile.firstChild) drawTile(tile, open.art);
    drawItem();
  }, 200);
});

// ---------------- a theme's files ----------------

const files = new Map(); // theme id -> { art: its module once it's here, wait: the promise of it }
let tries = 0;

/**
 * Load a theme's two files, and its cards (once). Resolves to what they give:
 * { background, win, items, paper..., cards }. (Of a theme in ONLY_CARDS, the cards are all there is.)
 */
function load(id) {
  if (!files.has(id)) {
    // (a file that failed is asked for by another address next time: some
    // browsers remember that a script failed, and don't try again)
    const again = tries ? `?try=${tries}` : '';
    const css = `themes/${id}.css${again}`;
    const entry = {};
    // (a theme can do without its cards, if only they don't come)
    const cards = WITHOUT_CARDS.includes(id) ? null : import(`./cards/${id}-cards.js${again}`);
    entry.wait = ONLY_CARDS.includes(id)
      ? cards.then(({ items }) => (entry.art = { paper: 'var(--bg)', items: [], cards: items }))
      : Promise.all([import(`./themes/${id}.js${again}`), cards?.catch(() => null), addStyles(css)]).then(
          ([art, cards]) => (entry.art = { ...art, cards: cards?.items ?? [] })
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

/**
 * What the address asks for: { id, thing, art, item }, as far as they exist
 * and are loaded. (`thing`: the item's id, as it stands in the address.)
 */
function parse() {
  const [id, thing] = location.hash.replace(/^#\/?/, '').split('/');
  if (!hasPage(id)) return {};
  const art = files.get(id)?.art;
  return { id, thing, art, item: art && find(art, thing) };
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
    /** A theme's background, on its page (or its first card); the way on, in the big view. (On the first page: the first theme.) */
    first: () => main.querySelector('.g-look [data-step="1"]') ?? main.querySelector('.g-scene, [data-item]'),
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
await loadNames();
document.documentElement.lang = language();
if (!parse().id) showThemes();
else await show();
frame?.dispatchEvent(new Event('ready')); // (the game shows the frame now)
