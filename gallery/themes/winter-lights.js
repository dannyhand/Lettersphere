/*! Winter Lights, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A village on a snowy evening: lit windows, strings of coloured bulbs, a
// penguin and a cat skating on the pond, and a great fir tree waiting for its
// lights. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and winter-lights.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="winter-lights.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, house } from './winter-lights.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = house(200); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, tree, lightTree, house, lights, pond,
// skatingPenguin, skatingCat, snowyFir, snowmanAlone, gifts, lamp, snowCrystal,
// snow, childrenSkating.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(65), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="winter-lights winter-lights-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Winter Lights: a village on a snowy evening, its windows lit. Strings of
 * coloured lights twinkle overhead, a penguin and a cat are skating, and the
 * great tree waits for its lights.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const small = H < 500;
  const line = H * (wide ? 0.66 : 0.6); // (where the village stands)
  let h =
    defs(glowPaint()) +
    el('winter-lights-glow', {
      background: `linear-gradient(#0a1630, #14264a 45%, #2a4a82 ${wide ? 66 : 60}%, #3b5c94)`,
    });
  // the sky's stars, and mountains far off
  let far = '';
  let stars = '';
  for (let i = 0; i < 70; i++) stars += ring(r() * W, H * 0.5 * r() ** 1.2, between(r, 0.4, 1.2));
  far += `<path d="${stars}" style="fill:${SNOW};fill-opacity:.55"/>`;
  const reach = Math.min(W, H * 1.8);
  far += snowPeaks(
    r,
    (wide ? [0.03, 0.27, 0.53, 0.76, 0.99] : [0.02, 0.44, 0.9]).map((x, i) => [
      W * x,
      H * [0.17, 0.2, 0.15, 0.21, 0.16][i],
      reach * (wide ? 0.17 : 0.4),
    ]),
    line,
    '#24407a',
    '#7f9bd0'
  );
  far += snowPeaks(
    r,
    (wide ? [0.14, 0.4, 0.64, 0.88] : [0.2, 0.68]).map((x, i) => [
      W * x,
      H * [0.11, 0.13, 0.1, 0.12][i],
      reach * (wide ? 0.15 : 0.36),
    ]),
    line,
    '#2f4f8d',
    '#8fa9d9'
  );
  // the hill the village is on, firs behind it, and the houses
  far += land(
    [
      [0, line - H * 0.012],
      [W * 0.28, line - H * 0.004],
      [W * 0.6, line - H * 0.016],
      [W, line - H * 0.006],
    ],
    W,
    H,
    '#4d6ca8'
  );
  const hw = M * (wide ? 0.115 : 0.17);
  const firs = Math.round(W / (hw * 0.85));
  for (let i = 0; i < firs; i++)
    far += fir(
      r,
      (W * (i + between(r, 0.1, 0.9))) / firs,
      line + H * 0.004,
      hw * between(r, 0.8, 1.35),
      '#17383f',
      { n: 3 }
    );
  const WALLS = ['#9c4a3e', '#37607f', '#a97a45', '#6a5078', '#437056', '#a35f49'];
  // [x (a part of the window's width), kind, size (1 is the usual)]
  const street = wide
    ? [
        [0.045, 'gable', 1.05],
        [0.145, 'long', 1.35],
        [0.25, 'gable', 1.15],
        [0.355, 'hall', 1.7],
        [0.47, 'gable', 1],
        [0.565, 'long', 1.3],
        [0.665, 'gable', 1.15],
        [0.745, 'gable', 0.95],
      ]
    : [
        [0.1, 'gable', 1.1],
        [0.3, 'long', 1.4],
        [0.7, 'hall', 1.45],
        [0.92, 'gable', 1.15],
      ];
  const homes = street.map(([x, kind, k], i) => [W * x, line + H * (i % 2 ? 0.016 : 0.01), hw * k, kind]);
  homes.forEach(([x, y, w, kind], i) => (far += snowHouse(r, x, y, w, kind, WALLS[i % 6])));
  for (const x of wide ? [0.095, 0.2, 0.42, 0.52, 0.61] : [0.2, 0.825])
    far += streetLamp(W * x, line + H * 0.028, hw * 0.78);
  // nearer: the snowfield, and the pond with the village's lights on its ice
  const field = line + H * (wide ? 0.05 : 0.052);
  far += land(
    [
      [0, field],
      [W * 0.25, field + H * 0.016],
      [W * 0.55, field + H * 0.004],
      [W * 0.8, field + H * 0.018],
      [W, field + H * 0.006],
    ],
    W,
    H,
    '#6683bd'
  );
  const [px, py, pw, ph] = wide
    ? [W * 0.42, H * 0.855, W * 0.2, H * 0.05]
    : [W * 0.5, H * 0.725, W * 0.64, H * 0.032];
  far += frozenPond(px, py, pw, ph);
  h += screen(far) + '<div class="winter-lights-village"></div>';
  // smoke from two or three of the chimneys
  const fires = homes.filter(([, , , kind]) => kind !== 'hall').slice(0, wide ? 3 : 2);
  fires.forEach((home, i) => (h += chimneySmoke(home, i)));
  // the skaters: the penguin, and where there's room the cat, farther off
  const unit = (M * (wide ? 0.09 : 0.1) * 1.1) / 42;
  if (wide) h += skating(FIRST_TIMER, px, py - ph * 0.2, unit * 0.85, pw * 0.62, 23, -16, 0.6);
  h += skating(PENGUIN, px, py + ph * 0.4, unit, pw * 0.74, 17, -3, -0.45);

  // in front: firs, the great tree with its presents, and the snowman
  const [tx, ty, th] = wide
    ? [W * 0.875, H * 0.955, H * (small ? 0.64 : 0.62)]
    : [W * 0.5, H * 0.935, H * 0.36];
  const sides = wide
    ? [
        [0.022, 0.935, 0.36],
        [0.99, 0.925, 0.33],
        [0.72, 0.905, 0.2],
      ]
    : [
        [0.02, 0.9, 0.4],
        [0.985, 0.885, 0.46],
      ];
  let near = '';
  for (const [x, y, s] of sides) near += fir(r, W * x, H * y, M * s, '#1b463f', { fairy: true });
  near += land(
    [
      [0, H * (wide ? 0.93 : 0.895)],
      [W * 0.3, H * (wide ? 0.965 : 0.935)],
      [W * 0.62, H * (wide ? 0.955 : 0.925)],
      [W, H * (wide ? 0.92 : 0.88)],
    ],
    W,
    H,
    '#88a4d8'
  );
  near += `<path d="${oval(tx, ty + th * 0.005, th * 0.36, th * 0.045)}" style="fill:url(#winter-lights-shade)"/>${greatTree(r, tx, ty, th)}`;
  near += presents(tx - th * 0.03, ty + th * 0.02, th * 0.3);
  near += snowman(W * (wide ? 0.115 : 0.14), H * (wide ? 0.965 : 0.955), M * (wide ? 0.21 : 0.24));
  const [sy, star] = treeStar(ty, th);
  h += strip(
    W,
    H,
    near,
    Math.max(0, Math.min(sy - star * 12, ...sides.map(([, y, s]) => H * y - M * s * 1.02)))
  );
  h += sprite(
    'winter-lights-lights',
    tx - star * 30,
    sy - star * 30,
    star * 60,
    star * 60,
    '-30 -30 60 60',
    `<circle r="30" style="fill:${GLOWS[1]}"/>`,
    { '--d': '5s', '--delay': '0s' }
  );

  // strings of lights across the top: short swags, and a long one hanging lower
  const bulb = Math.max(3.4, M * (wide ? 0.0085 : 0.0105));
  const swags = wide ? 3 : 2;
  const strings = Array.from({ length: swags }, (_, i) => [
    -12 + ((W + 24) * i) / swags,
    -bulb,
    -12 + ((W + 24) * (i + 1)) / swags,
    -bulb,
    H * 0.045 + bulb,
    Math.max(4, Math.round(W / swags / (bulb * 9))),
  ]);
  strings.push([-12, H * 0.07, W + 12, H * 0.07, H * 0.048, Math.max(8, Math.round(W / (bulb * 9)))]);
  const zone = H * 0.12 + bulb * 8;
  const sets = ['', '', ''];
  let c = 0;
  for (const string of strings)
    for (const [x, y, a] of alongString(string)) sets[c % 3] += glassBulb(x, y, bulb, c++ % 4, a);
  h += strip(W, H, strings.map((s) => stringWire(s, bulb)).join(''), 0, zone);
  sets.forEach(
    (lot, k) =>
      (h += band(
        W,
        H,
        'winter-lights-lights',
        { '--d': '2.7s', '--delay': `${fx(-k * 0.9)}s` },
        lot,
        0,
        zone
      ))
  );

  h += snowfall(r, W, H, M);
  layout.winterLights = { M, line, tree: [tx, ty, th], bulb, strings, zone, homes };
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The lights come
 * on: they run along the strings, over the roofs and up the great tree to its
 * star, which blazes and throws out snow crystals.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.winter-lights-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 3);
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
  // The win's pieces come in lots, as some go behind things in the scene. These
  // are the places of the first ones; what's left goes on top of it all.
  const places = ['.winter-lights-village'];
  const layers = drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight).map((lot, i) => {
    // (one lot, in a layer of its own at its place)
    const layer = document.createElement('div');
    layer.className = 'winter-lights-win';
    layer.innerHTML = own(lot, scene.dataset.n);
    (places[i] ? scene.querySelector(places[i]) : scene).append(layer);
    onTheBeat(layer.getAnimations({ subtree: true }));
    return layer;
  });
  setTimeout(() => {
    // (over: the pieces come off, and the scene can play its win again)
    layers.forEach((layer) => layer.remove());
    delete scene.dataset.win;
  }, WIN_MS + 100);
  return true;
}

const WIN_MS = 4000;

/** Does the device, or the page, ask for less motion? */
const still = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches || !!document.querySelector('.reduce-motion');

/** Speed the scene's own animations up to `peak` times as fast, and back to normal, in small steps over the win. */
function hurry(animations, peak) {
  const ease = (x) => x * x * (3 - 2 * x); // (gentle at both ends)
  /** At `t` of the way through, go at this much of the peak (0 to 1). */
  const at = (t, much) =>
    setTimeout(() => {
      for (const a of animations) a.updatePlaybackRate(1 + (peak - 1) * ease(much));
    }, t * WIN_MS);
  for (let i = 1; i <= 6; i++) {
    at(i / 24, i / 6); // up, over the first quarter
    at(0.7 + i / 20, 1 - i / 6); // down again, over the last 30%
  }
}

/**
 * Move when each piece of the win starts and ends to the nearest beat (an
 * eighth and a quarter of a second): pieces that start and stop at the same
 * moments are much less work for a phone.
 */
function onTheBeat(animations) {
  for (const { effect } of animations) {
    const { delay, duration, iterations } = effect.getComputedTiming();
    if (!Number.isFinite(duration * iterations)) continue; // (one that never ends)
    const start = Math.round(delay / 125) * 125;
    const end = Math.max(start + 250, Math.round((delay + duration * iterations) / 250) * 250);
    effect.updateTiming({ delay: start, duration: (end - start) / iterations });
  }
}

/**
 * Winter Lights' win: the lights come on. They run along the strings, light up
 * the roofs one after another, and climb the great tree to its star, which
 * blazes and throws out snow crystals.
 */
function drawWin(r, W, H) {
  const { M, line, tree, bulb, strings, zone, homes } = layout.winterLights;
  // the village: a warm light over it, and bulbs along each roof
  let village = el('winter-lights-warm', { top: `${fx(line - M * 0.3)}px`, height: `${fx(M * 0.42)}px` });
  homes.forEach((home, i) => (village += roofLights(home, i, 0.25 + i * 0.125)));
  // the strings: every fourth bulb flashes together, so the light runs along them
  let h = '';
  const runs = ['', '', '', ''];
  let c = 0;
  for (const string of strings)
    for (const [x, y, a] of alongString(string)) {
      runs[c % 4] += glassBulb(x, y, bulb * 1.25, c % 4, a);
      c++;
    }
  runs.forEach(
    (lot, k) => (h += band(W, H, 'winter-lights-run', { '--t': `${fx(k * 0.125)}s` }, lot, 0, zone))
  );
  // the great tree
  const [tx, ty, th] = tree;
  h += treeLights(tx, ty, th, M * 1.15);
  // snow crystals thrown out of its star, turning as they fall
  const [sy] = treeStar(ty, th);
  for (let i = 0; i < 14; i++) {
    const s = M * between(r, 0.05, 0.1);
    const [x, y] = go(0, 0, (i / 14) * 360 + between(r, -10, 10), M * between(r, 0.3, 0.62));
    h += sprite('winter-lights-flurry', tx - s / 2, sy - s / 2, s, s, '-50 -50 100 100', CRYSTAL_FLAKE, {
      '--dx': `${fx(x)}px`,
      '--dy': `${fx(y)}px`,
      '--fall': `${fx(M * between(r, 0.12, 0.35))}px`,
      '--turn': deg(between(r, -260, 260)),
    });
  }
  return [village, h];
}

// ---------------- one thing at a time ----------------

/** The great tree, `size` px high, with its presents. */
export function tree(size) {
  const [x, y, h] = treePlace(size);
  const [sy, k] = treeStar(y, h);
  return box(
    size,
    size,
    defs(glowPaint()) +
      screen(
        `<path d="${oval(x, y + h * 0.005, h * 0.36, h * 0.045)}" style="fill:url(#winter-lights-shade)"/>${greatTree(seeded(8), x, y, h)}${presents(x - h * 0.03, y + h * 0.02, h * 0.3)}`
      ) +
      sprite(
        'winter-lights-lights',
        x - k * 30,
        sy - k * 30,
        k * 60,
        k * 60,
        '-30 -30 60 60',
        `<circle r="30" style="fill:${GLOWS[1]}"/>`,
        { '--d': '5s', '--delay': '0s' }
      )
  );
}
/** Where the great tree stands in its box: [the middle of its foot, across and down; how high it is]. */
const treePlace = (size) => [size / 2, size * 0.93, size * 0.82];

/** The tree's own win: its bulbs come on tier by tier, and then its star. */
export function lightTree(place) {
  const size = place.querySelector('.winter-lights')?.clientWidth;
  lightUp(place, () => treeLights(...treePlace(size), size * 1.1));
}

/** A house, `size` px across, with snow on its roof and smoke from its chimney. kind: 'gable', 'long' or 'hall' (with a clock tower, and no chimney). */
export function house(size, kind = 'gable', wall = '#9c4a3e') {
  const home = housePlace(size, kind);
  return box(
    size,
    size,
    defs(glowPaint()) +
      screen(snowHouse(seeded(3), ...home, wall)) +
      (kind === 'hall' ? '' : chimneySmoke(home, 0))
  );
}
/** Where a house stands in its box: [the middle of its foot, across and down; its width; its kind], as `snowHouse` takes it. */
const housePlace = (size, kind) => [
  size * 0.5,
  size * 0.88,
  size * { gable: 0.56, long: 0.74, hall: 0.55 }[kind],
  kind,
];

/** A house's own win: the string of lights along its roof comes on. */
const lightRoof = (kind) => (place) => {
  const size = place.querySelector('.winter-lights')?.clientWidth;
  lightUp(place, () => roofLights(housePlace(size, kind), 0, 0.125));
};

/** Lay something bright over a thing for as long as a win takes. html: a function that gives it. */
function lightUp(place, html) {
  const thing = place.querySelector('.winter-lights');
  if (!thing || 'win' in thing.dataset || still()) return;
  thing.dataset.win = ''; // (playing)
  const layer = document.createElement('div');
  layer.className = 'winter-lights-win';
  layer.innerHTML = own(defs(glowPaint()) + html());
  thing.append(layer);
  onTheBeat(layer.getAnimations({ subtree: true }));
  setTimeout(() => {
    layer.remove();
    delete thing.dataset.win;
  }, WIN_MS + 100);
}

/** Strings of coloured bulbs, filling a box of `w` x `h` px. */
export function lights(w, h) {
  const bulb = Math.max(4, Math.min(w, h) * 0.024);
  const rows = Math.max(2, Math.round(h / (bulb * 13)));
  const strings = Array.from({ length: rows }, (_, i) => {
    const y = (h * (i + 0.12)) / rows;
    const tilt = (i % 2 ? 1 : -1) * h * 0.02;
    return [-12, y - tilt, w + 12, y + tilt, (h / rows) * 0.36, Math.max(4, Math.round(w / (bulb * 8)))];
  });
  const sets = ['', '', ''];
  let c = 0;
  for (const string of strings) {
    for (const [x, y, a] of alongString(string)) sets[c % 3] += glassBulb(x, y, bulb, c++ % 4, a);
    c++;
  }
  return box(
    w,
    h,
    defs(glowPaint()) +
      el('winter-lights-glow', { background: 'linear-gradient(#0a1630, #1b3260)' }) +
      screen(strings.map((s) => stringWire(s, bulb)).join('')) +
      sets
        .map((lot, k) =>
          band(w, h, 'winter-lights-lights', { '--d': '2.7s', '--delay': `${fx(-k * 0.9)}s` }, lot, 0, h)
        )
        .join(''),
    'winter-lights-cut'
  );
}

/** A penguin and a cat skating on the frozen pond, filling a box of `w` x `h` px. */
export const pond = (w, h) => skatingPond(w, h, PENGUIN, FIRST_TIMER);

/** A penguin on skates, `size` px high. */
export const skatingPenguin = (size) => onSkates(size, PENGUIN, 0);

/** A cat on skates for the first time, `size` px high. */
export const skatingCat = (size) => onSkates(size, FIRST_TIMER, -1);

/** A fir with snow on its branches and small lights among them, `size` px high. */
export const snowyFir = (size) =>
  box(size, size, screen(fir(seeded(5), size / 2, size * 0.95, size * 0.9, '#1b463f', { fairy: true })));

/** A snowman, `size` px high. */
export const snowmanAlone = (size) =>
  box(size, size, defs(glowPaint()) + screen(snowman(size / 2, size * 0.93, size * 0.88)));

/** Three presents in the snow, `size` px across. */
export const gifts = (size) => box(size, size, screen(presents(size / 2, size * 0.72, size * 0.9)));

/** A street lamp with its light on, `size` px high. */
export const lamp = (size) =>
  box(size, size, defs(glowPaint()) + screen(streetLamp(size / 2, size * 0.92, size * 0.78)));

/** A snow crystal, `size` px across, slowly turning. */
export const snowCrystal = (size) =>
  box(
    size,
    size,
    sprite(
      'winter-lights-turning',
      size * 0.1,
      size * 0.1,
      size * 0.8,
      size * 0.8,
      '-50 -50 100 100',
      CRYSTAL_FLAKE
    )
  );

/** Snow falling at night, filling a box of `w` x `h` px. */
export const snow = (w, h) =>
  box(
    w,
    h,
    el('winter-lights-glow', { background: 'linear-gradient(#0a1630, #2a4a82)' }) +
      [6, 7].map((seed) => snowfall(seeded(seed), w, h, Math.max(w, h) * 0.7)).join(''),
    'winter-lights-cut'
  );

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

const INK = '#1c1b19';

const BULBS = ['#ff5a4f', '#ffcf5a', '#5fd08a', '#6db4ff'];

const SNOW = '#e9f0fd';

const SNOW_SHADE = '#b3c6e8';

/** What Winter Lights is painted with: the light round a bulb of each colour (and round a lamp or a window), a pool of light on the snow, a shadow, smoke, and ice. */
const glowPaint = () =>
  rad('winter-lights-glow0', [
    [0, BULBS[0], 0.75],
    [0.4, BULBS[0], 0.24],
    [1, BULBS[0], 0],
  ]) +
  rad('winter-lights-glow1', [
    [0, BULBS[1], 0.8],
    [0.4, BULBS[1], 0.26],
    [1, BULBS[1], 0],
  ]) +
  rad('winter-lights-glow2', [
    [0, BULBS[2], 0.75],
    [0.4, BULBS[2], 0.22],
    [1, BULBS[2], 0],
  ]) +
  rad('winter-lights-glow3', [
    [0, BULBS[3], 0.8],
    [0.4, BULBS[3], 0.26],
    [1, BULBS[3], 0],
  ]) +
  rad('winter-lights-pool', [
    [0, '#ffe6b0', 0.75],
    [0.5, '#ffe6b0', 0.34],
    [1, '#ffe6b0', 0],
  ]) +
  rad('winter-lights-shade', [
    [0, '#0c1a30', 0.5],
    [0.6, '#0c1a30', 0.28],
    [1, '#0c1a30', 0],
  ]) +
  lin('winter-lights-smoke1', [
    [0, '#c9d8ef', 0],
    [0.5, '#c9d8ef', 0.4],
    [1, '#c9d8ef', 0.75],
  ]) +
  lin('winter-lights-ice', [
    [0, '#5f86c4'],
    [0.35, '#2f5592'],
    [1, '#284a83'],
  ]);

const GLOWS = [
  'url(#winter-lights-glow0)',
  'url(#winter-lights-glow1)',
  'url(#winter-lights-glow2)',
  'url(#winter-lights-glow3)',
];

/** A glass bulb hanging from its wire at (x, y), q its size, c its colour (0 to 3, one of BULBS), turned by `a` degrees. */
const glassBulb = (x, y, q, c, a = 0) =>
  `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(a)}) scale(${fx(q)})"><circle cy="1.9" r="4.6" style="fill:${GLOWS[c]}"/><path d="M-.7.4Q-1.4 1.4-1.15 2.35Q-.7 3.5 0 4Q.7 3.5 1.15 2.35Q1.4 1.4.7.4Z" style="fill:${BULBS[c]}"/><path d="M-.55 1.5Q-.7 2.2-.35 2.8" style="fill:none;stroke:#ffffff;stroke-opacity:.85;stroke-width:.32;stroke-linecap:round"/></g>`;

/** The spots of the n bulbs on a string hung from (x0, y0) to (x1, y1), `sag` px deep in the middle: [x, y, how the bulb leans]. */
const alongString = ([x0, y0, x1, y1, sag, n]) =>
  Array.from({ length: n }, (_, i) => {
    const t = (i + 0.5) / n;
    return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + 4 * sag * t * (1 - t), i % 2 ? 7 : -7];
  });

/**
 * The wire of a string of lights (string: as for alongString), and the caps that its bulbs (of size
 * q) are screwed into.
 */
const stringWire = (string, q) => {
  const [x0, y0, x1, y1, sag] = string;
  let h = `<path d="M${fx(x0)} ${fx(y0)}Q${fx((x0 + x1) / 2)} ${fx((y0 + y1) / 2 + sag * 2)} ${fx(x1)} ${fx(y1)}" style="fill:none;stroke:#2c5e49;stroke-width:1.8"/>`;
  for (const [x, y, a] of alongString(string))
    h += `<path transform="translate(${fx(x)} ${fx(y)}) rotate(${a}) scale(${fx(q)})" d="M-.65-.3H.65V.55H-.65Z" style="fill:#2c5e49"/>`;
  return h;
};

/** Snow lying along the top of something from x0 to x1, its foot at the height y and `deep` px thick: a lumpy strip, as a path. */
function snowCap(r, x0, x1, y, deep) {
  const n = Math.max(3, Math.round((x1 - x0) / (deep * 2.6)));
  const step = (x1 - x0) / n;
  let d = `M${fx(x0)} ${fx(y)}Q${fx(x0)} ${fx(y - deep)} ${fx(x0 + deep)} ${fx(y - deep)}H${fx(x1 - deep)}Q${fx(x1)} ${fx(y - deep)} ${fx(x1)} ${fx(y)}`;
  for (let i = n; i > 0; i--) d += `q${fx(-step / 2)} ${fx(deep * between(r, 0.3, 0.9))} ${fx(-step)} 0`;
  return `${d}Z`;
}

/** The edges of a house's roof (its middle x, its foot y, its width and kind, as `snowHouse`): lines of [x, y] corners, for its string of lights. */
function roofEdges(x, y, w, kind) {
  if (kind === 'gable') return [[[x - w * 0.47, y - w * 0.56], [x, y - w * 1], [x + w * 0.47, y - w * 0.56]]]; // prettier-ignore
  if (kind === 'long') return [[[x - w * 0.5, y - w * 0.33], [x + w * 0.5, y - w * 0.33]]]; // prettier-ignore
  return [
    [[x - w * 0.2, y - w * 0.47], [x + w * 0.5, y - w * 0.47]], // prettier-ignore
    [[x - w * 0.45, y - w * 0.98], [x - w * 0.3, y - w * 1.46], [x - w * 0.15, y - w * 0.98]], // prettier-ignore
  ];
}

/**
 * A house on a winter's night, its foot's middle at (x, y) and w px wide: snow
 * on its roof, its windows lit. kind: 'gable' (its pointed end to us), 'long'
 * (its side to us) or 'hall', with a clock tower.
 */
function snowHouse(r, x, y, w, kind, wall) {
  const dark = mix(wall, '#0c1a30', 0.45);
  /** A lit window about (cx, cy), a wide and b high, with snow on its sill. */
  const lit = (cx, cy, a, b) =>
    `<circle cx="${fx(cx)}" cy="${fx(cy)}" r="${fx(b * 1.25)}" style="fill:${GLOWS[1]};fill-opacity:.55"/><path d="M${fx(cx - a / 2)} ${fx(cy - b / 2)}h${fx(a)}v${fx(b)}h${fx(-a)}Z" style="fill:#ffd873;stroke:#fff3cf;stroke-width:${fx(w * 0.012)}"/><path d="M${fx(cx)} ${fx(cy - b / 2)}v${fx(b)}M${fx(cx - a / 2)} ${fx(cy)}h${fx(a)}" style="fill:none;stroke:#b9772f;stroke-width:${fx(w * 0.016)}"/><path d="M${fx(cx - a * 0.62)} ${fx(cy + b / 2)}h${fx(a * 1.24)}v${fx(-w * 0.028)}h${fx(-a * 1.24)}Z" style="fill:${SNOW}"/>`;
  /** A chimney at cx, its top at the height t and its foot hidden behind the roof. */
  const chimney = (cx, t, foot) =>
    `<path d="M${fx(cx - w * 0.05)} ${fx(foot)}V${fx(t)}h${fx(w * 0.1)}V${fx(foot)}Z" style="fill:#6b3d3b"/><path d="M${fx(cx - w * 0.065)} ${fx(t)}q0 ${fx(-w * 0.05)} ${fx(w * 0.05)} ${fx(-w * 0.05)}h${fx(w * 0.03)}q${fx(w * 0.05)} 0 ${fx(w * 0.05)} ${fx(w * 0.05)}Z" style="fill:${SNOW}"/>`;
  let h = '';
  if (kind === 'gable') {
    const high = w * 0.62;
    const top = y - w * 1.12;
    h += chimney(x + w * 0.24, top + w * 0.04, y - high);
    h += `<path d="M${fx(x - w * 0.42)} ${fx(y)}V${fx(y - high)}L${fx(x)} ${fx(top + w * 0.06)}L${fx(x + w * 0.42)} ${fx(y - high)}V${fx(y)}Z" style="fill:${wall}"/><path d="M${fx(x + w * 0.1)} ${fx(y)}V${fx(top + w * 0.16)}L${fx(x + w * 0.42)} ${fx(y - high)}V${fx(y)}Z" style="fill:${dark};fill-opacity:.4"/>`;
    // the two sides of its roof, thick with snow
    h += `<path d="M${fx(x - w * 0.53)} ${fx(y - high + w * 0.1)}Q${fx(x - w * 0.56)} ${fx(y - high)} ${fx(x - w * 0.46)} ${fx(y - high - w * 0.06)}L${fx(x - w * 0.05)} ${fx(top)}Q${fx(x)} ${fx(top - w * 0.05)} ${fx(x + w * 0.05)} ${fx(top)}L${fx(x + w * 0.46)} ${fx(y - high - w * 0.06)}Q${fx(x + w * 0.56)} ${fx(y - high)} ${fx(x + w * 0.53)} ${fx(y - high + w * 0.1)}Q${fx(x + w * 0.47)} ${fx(y - high + w * 0.09)} ${fx(x + w * 0.42)} ${fx(y - high + w * 0.02)}L${fx(x)} ${fx(top + w * 0.14)}L${fx(x - w * 0.42)} ${fx(y - high + w * 0.02)}Q${fx(x - w * 0.47)} ${fx(y - high + w * 0.09)} ${fx(x - w * 0.53)} ${fx(y - high + w * 0.1)}Z" style="fill:${SNOW}"/><path d="M${fx(x - w * 0.42)} ${fx(y - high + w * 0.02)}L${fx(x)} ${fx(top + w * 0.14)}L${fx(x + w * 0.42)} ${fx(y - high + w * 0.02)}" style="fill:none;stroke:${SNOW_SHADE};stroke-width:${fx(w * 0.02)}"/>`;
    h +=
      lit(x - w * 0.2, y - w * 0.36, w * 0.19, w * 0.23) +
      lit(x + w * 0.21, y - w * 0.36, w * 0.19, w * 0.23) +
      lit(x, y - w * 0.72, w * 0.16, w * 0.17);
    h += `<path d="M${fx(x - w * 0.08)} ${fx(y)}V${fx(y - w * 0.3)}h${fx(w * 0.16)}V${fx(y)}Z" style="fill:#7a3b2c"/><circle cx="${fx(x)}" cy="${fx(y - w * 0.2)}" r="${fx(w * 0.045)}" style="fill:none;stroke:#5fd08a;stroke-width:${fx(w * 0.026)}"/>`;
  } else if (kind === 'long') {
    const high = w * 0.36;
    const roof = w * 0.27;
    h +=
      chimney(x - w * 0.24, y - high - roof - w * 0.1, y - high) +
      chimney(x + w * 0.3, y - high - roof - w * 0.06, y - high);
    h += `<path d="M${fx(x - w * 0.46)} ${fx(y)}V${fx(y - high)}H${fx(x + w * 0.46)}V${fx(y)}Z" style="fill:${wall}"/><path d="M${fx(x + w * 0.2)} ${fx(y)}V${fx(y - high)}H${fx(x + w * 0.46)}V${fx(y)}Z" style="fill:${dark};fill-opacity:.35"/>`;
    h += `<path d="M${fx(x - w * 0.52)} ${fx(y - high)}L${fx(x - w * 0.4)} ${fx(y - high - roof)}Q${fx(x - w * 0.38)} ${fx(y - high - roof - w * 0.03)} ${fx(x - w * 0.34)} ${fx(y - high - roof - w * 0.03)}H${fx(x + w * 0.34)}Q${fx(x + w * 0.38)} ${fx(y - high - roof - w * 0.03)} ${fx(x + w * 0.4)} ${fx(y - high - roof)}L${fx(x + w * 0.52)} ${fx(y - high)}Z" style="fill:${SNOW}"/><path d="M${fx(x + w * 0.1)} ${fx(y - high - roof - w * 0.03)}L${fx(x + w * 0.2)} ${fx(y - high)}H${fx(x + w * 0.52)}L${fx(x + w * 0.4)} ${fx(y - high - roof)}Q${fx(x + w * 0.38)} ${fx(y - high - roof - w * 0.03)} ${fx(x + w * 0.34)} ${fx(y - high - roof - w * 0.03)}Z" style="fill:${SNOW_SHADE};fill-opacity:.7"/><path d="${snowCap(r, x - w * 0.53, x + w * 0.53, y - high + w * 0.01, w * 0.035)}" style="fill:${SNOW}"/>`;
    for (const at of [-0.32, -0.14, 0.18, 0.34]) h += lit(x + w * at, y - w * 0.18, w * 0.11, w * 0.14);
    h += `<path d="M${fx(x - w * 0.05)} ${fx(y)}V${fx(y - w * 0.24)}h${fx(w * 0.12)}V${fx(y)}Z" style="fill:#2f5f8a"/>`;
  } else {
    const high = w * 0.5;
    const [tx, tw, tt] = [x - w * 0.3, w * 0.24, y - w * 0.98]; // (the tower: its middle, how wide, its top)
    h += `<path d="M${fx(x - w * 0.24)} ${fx(y)}V${fx(y - high)}H${fx(x + w * 0.46)}V${fx(y)}Z" style="fill:${wall}"/><path d="M${fx(x - w * 0.28)} ${fx(y - high)}L${fx(x - w * 0.2)} ${fx(y - high - w * 0.24)}H${fx(x + w * 0.38)}L${fx(x + w * 0.52)} ${fx(y - high)}Z" style="fill:${SNOW}"/><path d="M${fx(x + w * 0.16)} ${fx(y - high - w * 0.24)}H${fx(x + w * 0.38)}L${fx(x + w * 0.52)} ${fx(y - high)}H${fx(x + w * 0.24)}Z" style="fill:${SNOW_SHADE};fill-opacity:.7"/><path d="${snowCap(r, x - w * 0.22, x + w * 0.53, y - high + w * 0.01, w * 0.03)}" style="fill:${SNOW}"/>`;
    h += `<path d="M${fx(tx - tw / 2)} ${fx(y)}V${fx(tt)}h${fx(tw)}V${fx(y)}Z" style="fill:${mix(wall, '#ffffff', 0.12)}"/><path d="M${fx(tx + tw * 0.14)} ${fx(y)}V${fx(tt)}H${fx(tx + tw / 2)}V${fx(y)}Z" style="fill:${dark};fill-opacity:.35"/><path d="M${fx(tx - tw * 0.64)} ${fx(tt)}L${fx(tx)} ${fx(tt - w * 0.52)}L${fx(tx + tw * 0.64)} ${fx(tt)}Z" style="fill:${SNOW}"/><path d="M${fx(tx)} ${fx(tt - w * 0.52)}L${fx(tx + tw * 0.64)} ${fx(tt)}H${fx(tx + tw * 0.1)}Z" style="fill:${SNOW_SHADE}"/><path d="M${fx(tx)} ${fx(tt - w * 0.52)}v${fx(-w * 0.1)}" style="fill:none;stroke:#ffcf5a;stroke-width:${fx(w * 0.02)}"/><circle cx="${fx(tx)}" cy="${fx(tt - w * 0.64)}" r="${fx(w * 0.025)}" style="fill:#ffcf5a"/>`;
    // (its clock, and tall windows with round tops)
    h += `<circle cx="${fx(tx)}" cy="${fx(tt + w * 0.15)}" r="${fx(w * 0.075)}" style="fill:#fff3cf;stroke:#b9772f;stroke-width:${fx(w * 0.014)}"/><path d="M${fx(tx)} ${fx(tt + w * 0.1)}v${fx(w * 0.05)}h${fx(w * 0.035)}" style="fill:none;stroke:#5a3a1c;stroke-width:${fx(w * 0.014)};stroke-linecap:round"/>`;
    for (const at of [-0.06, 0.12, 0.3]) {
      const [a, b] = [w * 0.1, w * 0.26];
      h += `<circle cx="${fx(x + w * at)}" cy="${fx(y - w * 0.25)}" r="${fx(w * 0.2)}" style="fill:${GLOWS[1]};fill-opacity:.5"/><path d="M${fx(x + w * at - a / 2)} ${fx(y - w * 0.12)}v${fx(-b + a / 2)}a${fx(a / 2)} ${fx(a / 2)} 0 0 1 ${fx(a)} 0v${fx(b - a / 2)}Z" style="fill:#ffd873;stroke:#fff3cf;stroke-width:${fx(w * 0.012)}"/><path d="M${fx(x + w * at)} ${fx(y - w * 0.12)}v${fx(-b)}" style="fill:none;stroke:#b9772f;stroke-width:${fx(w * 0.014)}"/>`;
    }
    h += `<path d="M${fx(tx - w * 0.055)} ${fx(y)}v${fx(-w * 0.18)}a${fx(w * 0.055)} ${fx(w * 0.055)} 0 0 1 ${fx(w * 0.11)} 0v${fx(w * 0.18)}Z" style="fill:#7a3b2c"/>`;
  }
  // snow drifted against its walls, and the light it throws in front
  return `${h}<path d="${snowCap(r, x - w * 0.56, x + w * 0.56, y + w * 0.05, w * 0.06)}" style="fill:${SNOW_SHADE}"/><path d="${oval(x, y + w * 0.11, w * 0.72, w * 0.13)}" style="fill:url(#winter-lights-pool)"/>`;
}

/** A street lamp, its foot at (x, y), h px high, its light on. */
const streetLamp = (x, y, h) =>
  `<circle cx="${fx(x)}" cy="${fx(y - h * 0.86)}" r="${fx(h * 0.6)}" style="fill:${GLOWS[1]}"/><path d="${oval(x, y, h * 0.62, h * 0.12)}" style="fill:url(#winter-lights-pool)"/><path d="M${fx(x)} ${fx(y)}V${fx(y - h * 0.74)}" style="fill:none;stroke:#0c1a30;stroke-width:${fx(h * 0.05)}"/><path d="M${fx(x - h * 0.09)} ${fx(y - h * 0.75)}h${fx(h * 0.18)}l${fx(h * 0.035)} ${fx(-h * 0.19)}h${fx(-h * 0.25)}Z" style="fill:#fff0b8;stroke:#0c1a30;stroke-width:${fx(h * 0.025)}"/><path d="M${fx(x - h * 0.16)} ${fx(y - h * 0.94)}Q${fx(x)} ${fx(y - h * 1.12)} ${fx(x + h * 0.16)} ${fx(y - h * 0.94)}Z" style="fill:${SNOW}"/>`;

/** The measures of one tier of a fir (i of n, 0 the lowest) h px high whose foot is at the height y: [the height of its hem, half its width, how tall it is]. */
const firTier = (y, h, i, n) => {
  const t = i / (n - 1);
  return [y - h * (0.12 + t * 0.64), h * (0.33 - t * 0.2), h * (0.36 - t * 0.12)];
};

/**
 * A fir tree with snow on the ends of its branches, its foot at (x, y), h px
 * high. n: how many tiers it has. fairy: with small warm lights among them.
 */
function fir(r, x, y, h, green, { n = 5, fairy = false } = {}) {
  let body = `<path d="M${fx(x - h * 0.032)} ${fx(y)}V${fx(y - h * 0.2)}h${fx(h * 0.064)}V${fx(y)}Z" style="fill:#33251f"/>`;
  let dots = '';
  for (let i = 0; i < n; i++) {
    const [hem, half, tall] = firTier(y, h, i, n);
    const tips = 7 - Math.round((i * 3) / (n - 1)) - (n < 5 ? 2 : 0);
    /** Where tip k of this tier's branches is: the middle ones hang lower, as the tree is round. */
    const tip = (k) => {
      const u = 1 - (2 * k) / tips;
      return [x + half * u, hem + (1 - u * u) * h * 0.03];
    };
    let skirt = `M${fx(x)} ${fx(hem - tall)}Q${fx(x + half * 0.35)} ${fx(hem - tall * 0.36)} ${fx(x + half)} ${fx(hem)}`;
    const snow = ['', '']; // (on the side away from the lamps, and towards them)
    /** Snow on a branch: a leaf shape from its end p, `up` px towards the trunk's top, `wide` px across. */
    const leaf = (p, up, wide) => {
      const [vx, vy] = [(x - p[0]) * 0.52, -up];
      const long = between(r, 0.7, 1.15);
      const [bx, by] = [p[0] + vx * long, p[1] + vy * long];
      const a = Math.atan2(vy, vx) + Math.PI / 2;
      const [mx, my] = [p[0] + (bx - p[0]) * 0.3, p[1] + (by - p[1]) * 0.3];
      const [ox, oy] = [Math.cos(a) * wide * between(r, 0.55, 0.8), Math.sin(a) * wide * 0.7];
      return `M${fx(p[0])} ${fx(p[1])}Q${fx(mx + ox)} ${fx(my + oy)} ${fx(bx)} ${fx(by)}Q${fx(mx - ox)} ${fx(my - oy)} ${fx(p[0])} ${fx(p[1])}Z`;
    };
    for (let k = 0; k <= tips; k++) {
      const [tx, ty] = tip(k);
      if (k) {
        const [px, py] = tip(k - 1);
        skirt += `Q${fx((tx + px) / 2)} ${fx((ty + py) / 2 - h * 0.035)} ${fx(tx)} ${fx(ty)}`;
      }
      // the snow on this branch, and on one higher up between it and the next
      const lay = k * 2 > tips ? 0 : 1;
      snow[lay] += leaf([tx * 0.985 + x * 0.015, ty - h * 0.008], tall * 0.3, half / tips);
      if (k < tips) {
        const u = 1 - (2 * k + 1) / tips;
        snow[lay] += leaf(
          [x + half * 0.56 * u, hem - tall * 0.44 + (1 - u * u) * h * 0.02],
          tall * 0.2,
          (half / tips) * 0.6
        );
      }
      if (fairy && k < tips) {
        const [px, py] = tip(k + 1);
        dots += ring((tx + px) / 2, (ty + py) / 2 - h * between(r, 0.03, 0.06), Math.max(0.9, h * 0.0062));
      }
    }
    // (the shadow it casts on the tier below, then the tier)
    if (i)
      body += `<path transform="translate(0 ${fx(h * 0.022)})" d="${skirt}Z" style="fill:${mix(green, '#0c1a30', 0.5)}"/>`;
    body += `<path d="${skirt}Q${fx(x - half * 0.35)} ${fx(hem - tall * 0.36)} ${fx(x)} ${fx(hem - tall)}Z" style="fill:${mix(green, '#ffffff', 0.025 * i)}"/><path d="${snow[0]}" style="fill:${SNOW_SHADE}"/><path d="${snow[1]}" style="fill:${SNOW}"/>`;
  }
  return body + (dots ? `<path d="${dots}" style="fill:#ffe9a8"/>` : '');
}

/** The garlands on the great tree, its foot at (x, y) and h px high: the spots ([x, y]) of the bulbs on each of its 5 tiers, from the lowest up. */
const garlands = (x, y, h) =>
  Array.from({ length: 5 }, (_, i) => {
    const [hem, half, tall] = firTier(y, h, i, 5);
    const n = 8 - i;
    return Array.from({ length: n }, (__, k) => {
      const u = (k / (n - 1)) * 2 - 1;
      return [x + half * 0.67 * u, hem - tall * 0.2 + (1 - u * u) * tall * 0.13];
    });
  });

/** A five-pointed star about (0, 0), 20 across. */
const TREE_STAR = 'M0-10L2.9-3.3L10-3.1L4.3 1.5L6.2 8.7L0 4.6L-6.2 8.7L-4.3 1.5L-10-3.1L-2.9-3.3Z';

/** Where the star of the great tree goes (its foot at the height y, h px high), and how big: [the height of its middle, its scale]. */
const treeStar = (y, h) => [y - h * 1.029, h * 0.0058];

/** The great tree, its foot at (x, y) and h px high: coloured bulbs on its garlands, not lit yet, and a gold star on top. */
function greatTree(r, x, y, h) {
  let bulbs = '';
  garlands(x, y, h).forEach((row, i) =>
    row.forEach(
      ([bx, by], k) =>
        (bulbs += `<circle cx="${fx(bx)}" cy="${fx(by)}" r="${fx(h * 0.0095)}" style="fill:${mix(BULBS[(i + k) % 4], '#12283f', 0.35)}"/>`)
    )
  );
  const [sy, size] = treeStar(y, h);
  return `${fir(r, x, y, h, '#1f5448', { fairy: true })}${bulbs}<g transform="translate(${fx(x)} ${fx(sy)}) scale(${fx(size)})"><path d="${TREE_STAR}" style="fill:#e6c25a;stroke:#fff0b8;stroke-width:.900;stroke-linejoin:round"/></g>`;
}

/** A snowman, its foot at (x, y), h px high. */
const snowman = (x, y, h) =>
  `<g transform="translate(${fx(x)} ${fx(y)}) scale(${fx(h / 132)})"><ellipse cx="6" cy="1" rx="50" ry="9" style="fill:url(#winter-lights-shade)"/><path d="M-20-72L-52-92M-46-88l-9 1M-46-88l-1-9M20-70L52-86M46-83l9 3M46-83l2-9" style="fill:none;stroke:#4a3426;stroke-width:3;stroke-linecap:round"/><circle cy="-27" r="30" style="fill:${SNOW}"/><circle cy="-68" r="22" style="fill:${SNOW}"/><circle cy="-99" r="16" style="fill:${SNOW}"/><path d="M4 2.700A30 30 0 0 0 17-51.700A38 38 0 0 1 4 2.700ZM9-48A22 22 0 0 0 15-84A28 28 0 0 1 9-48ZM5-83.800A16 16 0 0 0 10-111.500A21 21 0 0 1 5-83.800Z" style="fill:${SNOW_SHADE}"/><path d="M-16-87Q0-79 16-87L17-80Q0-71-17-80Z" style="fill:#ff5a4f"/><path d="M8-80L18-56L9-53L2-77Z" style="fill:#e0443a"/><path d="M-11-112L-10-131H10L11-112Z" style="fill:#2b3f66"/><path d="M-11-119H11V-113H-11Z" style="fill:#ffcf5a"/><path d="M-18-111Q0-117 18-111L17-107Q0-112-17-107Z" style="fill:#1f2f4f"/><path d="M-7.500-102a1.900 1.900 0 1 0 3.800 0a1.900 1.900 0 1 0-3.800 0M3.700-102a1.900 1.900 0 1 0 3.800 0a1.900 1.900 0 1 0-3.800 0M-1.800-68a1.800 1.800 0 1 0 3.600 0a1.800 1.800 0 1 0-3.600 0M-1.800-58a1.800 1.800 0 1 0 3.600 0a1.800 1.800 0 1 0-3.600 0M-1.800-34a1.800 1.800 0 1 0 3.600 0a1.800 1.800 0 1 0-3.600 0" style="fill:#1f2f4f"/><path d="M0-98.500L18-95.500L0-93.500Z" style="fill:#ff9a3d"/><path d="M-6-90.500Q0-87 6-90.500" style="fill:none;stroke:#1f2f4f;stroke-width:1.600;stroke-linecap:round"/></g>`;

/** Presents in the snow, about (x, y) and w px from side to side. */
const presents = (x, y, w) =>
  `<g transform="translate(${fx(x)} ${fx(y)}) scale(${fx(w / 100)})"><path d="M-44 0V-26H-12V0Z" style="fill:#c8443c"/><path d="M-32 0V-26H-24V0Z" style="fill:#ffcf5a"/><path d="M-28-26Q-40-38-41-29Q-38-25-28-26Q-16-38-15-29Q-18-25-28-26Z" style="fill:#ffcf5a"/><path d="M14 0V-34H46V0Z" style="fill:#3f78bf"/><path d="M14-21H46V-13H14ZM26 0V-34H34V0Z" style="fill:${SNOW}"/><path d="M30-34Q18-47 17-37Q20-33 30-34Q42-47 43-37Q40-33 30-34Z" style="fill:${SNOW}"/><path d="M-14 0V-18H18V0Z" style="fill:#3f9a68"/><path d="M-2 0V-18H6V0Z" style="fill:#ff8a7a"/><path d="M2-18Q-9-29-10-20Q-7-17 2-18Q13-29 14-20Q11-17 2-18Z" style="fill:#ff8a7a"/><path d="M-52 3Q-40-6-26-2Q-12-7 2-2Q20-7 32-2Q46-6 54 3Z" style="fill:${SNOW}"/></g>`;

/** A piece of a skater: an area of one colour. */
function patch(d, colour) {
  return `<path d="${d}" style="fill:${colour}"/>`;
}

/** A piece of a skater: a line, w wide, with round ends. */
function stroke(d, colour, w) {
  return `<path d="${d}" style="fill:none;stroke:${colour};stroke-width:${w};stroke-linecap:round;stroke-linejoin:round"/>`;
}

/** A piece of a skater: an oval about (x, y), rx half as wide and ry half as high. */
function spot(x, y, rx, colour, ry = rx) {
  return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" style="fill:${colour}"/>`;
}

/** A boot on its blade, going right: the blade about (x, y), turned by `turn` degrees. k: its size (1 is the usual). */
function iceSkate(x, y, turn, boot, k = 1) {
  return `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${k})">${patch('M-3.6-6.5H1.4V-4Q5.4-3.6 5.4-1.4H-3.6Z', boot)}${stroke('M-2.5-1.4V0M3.5-1.4V0', '#e6eefb', 1)}${stroke('M-5 .3H5.5Q7.3 .2 7.4-1.4', '#e6eefb', 1.3)}</g>`;
}

// The skaters, seen from the side and going right, their skates at y = 0 and some 45 high:
// a penguin in a bobble hat, and a cat that's on the ice for the first time.
// [the drawing, half the width of its shadow, how far it rocks (degrees), and in how many seconds]
const PENGUIN = [
  stroke('M-3-9L-9-6', '#f59a3a', 3.2) +
    iceSkate(-12, -3.5, 30, '#f59a3a', 0.85) +
    patch('M-6-25Q-16-29-20-24.500Q-14-20-6-19Z', '#141d38') +
    stroke('M3-9V-5', '#f59a3a', 3.4) +
    iceSkate(3, 0, 0, '#f59a3a') +
    patch('M-9-14Q-11-34 1-38Q12-36 11.500-17Q10-6.500 1-6.500Q-7-7-9-14Z', '#1c2747') +
    patch('M4-29Q11.800-27 11.400-16Q10-7.500 3-7.500Q-3.500-9-3-18Q-2-27 4-29Z', '#f7faff') +
    patch('M8-24Q17-23 20-17Q13-15.500 7-18.500Z', '#1c2747') +
    spot(3, -35.5, 7.6, '#1c2747', 7.2) +
    patch('M4-32Q2.500-38.500 7-39.500Q11-38.500 10.300-33.500Q8-29.500 4-32Z', '#f7faff') +
    patch('M9.500-37L16.500-34.500L9.500-32.500Z', '#f59a3a') +
    spot(7.3, -36.2, 1, INK) +
    patch('M-4.800-37.500Q-5-46.500 3-46.500Q10.500-46 10.300-39.500Q2-42.500-4.800-37.500Z', '#e0453c') +
    stroke('M-4.700-38Q2-42.500 10-40', '#f7faff', 2.2) +
    spot(1.5, -48.3, 2.5, '#f7faff') +
    // its scarf, the end flying
    patch('M-3.5-29.5Q-10.5-33.5-17.5-30.5L-16.5-26.1Q-9.5-28.5-2.5-25.9Z', '#d9a030') +
    patch('M-4-30.3Q3-27.5 8.5-30.3L8.8-26.9Q3-24.1-4.3-26.7Z', '#ffcf5a'),
  12,
  2,
  1.7,
];

const FIRST_TIMER = [
  stroke('M-12-19Q-19-25-16-34Q-14.500-38.500-17.500-42', '#f0a24a', 5.6) +
    stroke('M-16-37Q-15.300-39.500-17.500-42', '#fff3e4', 5.4) +
    stroke('M-9-15L-13-6', '#c97a2c', 4.4) +
    iceSkate(-13.5, -1.5, 8, '#3f78bf', 0.9) +
    stroke('M5-14L9-6', '#c97a2c', 4.4) +
    iceSkate(9.5, -1.5, -8, '#3f78bf', 0.9) +
    patch('M-15-17Q-13-27-3-26.500Q8-26 10-17Q8-11.500-2-12Q-13-11.500-15-17Z', '#f0a24a') +
    patch('M-11-13.500Q-2-15.500 8-13.500Q4-11.300-2-12Q-8-11.500-11-13.500Z', '#fff3e4') +
    stroke(
      'M-9-25.300Q-8-22.500-9-20M-4.500-26.300Q-3.500-23-4.500-20.500M0-26.300Q1-23 0-20.500',
      '#c97a2c',
      1.9
    ) +
    stroke('M-12-16L-20-6', '#f0a24a', 5) +
    iceSkate(-21, 0, 14, '#3f78bf') +
    stroke('M8-16L17-6', '#f0a24a', 5) +
    iceSkate(18.5, 0, -14, '#3f78bf') +
    patch('M3-31L-2-39.500L8.500-36.500Z', '#f0a24a') +
    patch('M14-36.500L23-40L20-31Z', '#f0a24a') +
    patch('M3.300-33.500L.800-37.500L6-36.200Z', '#e98a8f') +
    patch('M16.500-36.200L21.300-37.800L19.700-33.300Z', '#e98a8f') +
    spot(11.5, -29, 9.3, '#f0a24a', 8) +
    stroke('M9.500-36.500V-34M11.500-36.800V-33.500M13.500-36.500V-34', '#c97a2c', 1.3) +
    spot(11.5, -25.3, 4.4, '#fff3e4', 3.2) +
    spot(7.5, -30, 2.9, '#ffffff') +
    spot(15.5, -30, 2.9, '#ffffff') +
    spot(8, -30, 1.2, INK) +
    spot(15, -30, 1.2, INK) +
    patch('M10.400-27.200H12.600L11.500-25.900Z', '#e98a8f') +
    spot(11.5, -23.9, 1.2, INK, 1.4),
  19,
  3,
  0.45,
];

/**
 * A skater (as PENGUIN) going to and fro over the ice: `far` px each way from (x, y), `k` px to a unit, there and
 * back in `secs` seconds. late: when it began (s); rest: where it stands with motion reduced (-1 to 1).
 */
const skating = ([art, shadow, turn, beat], x, y, k, far, secs, late, rest) =>
  el(
    'winter-lights-skate',
    {
      left: `${fx(x)}px`,
      top: `${fx(y)}px`,
      '--far': `${fx(far)}px`,
      '--d': `${secs}s`,
      '--delay': `${late}s`,
      '--rest': rest,
    },
    `<svg style="left:${fx(-20 * k)}px;top:${fx(-k)}px;width:${fx(40 * k)}px;height:${fx(4 * k)}px" viewBox="-20 -1 40 4">${spot(0, 1, shadow, 'rgb(12 26 48 / .3)', 1.8)}</svg>` +
      // (rocking about its skates; the shadow stays flat on the ice)
      sprite('winter-lights-sway', -30 * k, -54 * k, 60 * k, 58 * k, '-30 -54 60 58', art, {
        'transform-origin': `50% ${fx((54 / 58) * 100)}%`,
        '--turn': deg(turn),
        '--d': `${beat}s`,
      })
  );

/** Two curls of smoke from a chimney, rising from (0, 0), 110 high. */
const SMOKE = [
  'M0 0C-3-16-13-22-9-40C-5-58 13-60 12-80C11-94 4-98 8-110C19-100 24-92 24-79C24-58 5-54 4-39C3-24 5-14 4 0Z',
  'M0 0C2-18 14-24 11-42C8-58-10-62-9-80C-8-94 2-96 0-108C-14-102-21-92-21-79C-21-58-3-56-1-41C1-26-5-14-4 0Z',
].map((d) => `<path d="${d}" style="fill:url(#winter-lights-smoke1)"/>`);

/** Mountains with snow on their tops, standing on the line `foot`: `peaks` are [x, height, half their width]. */
function snowPeaks(r, peaks, foot, colour, snow) {
  let h = '';
  for (const [x, high, half] of peaks) {
    const y = foot - high;
    /** A point on its left (side -1) or right (1) edge, t of the way down. */
    const edge = (side, t) => `${fx(x + side * half * t)} ${fx(y + high * t)}`;
    h += `<path d="M${fx(x - half)} ${fx(foot + 4)}L${edge(-1, 0.55)}L${edge(-1, 0.5)}L${fx(x)} ${fx(y)}L${fx(x + half)} ${fx(foot + 4)}Z" style="fill:${colour}"/><path d="M${fx(x)} ${fx(y)}L${fx(x + half)} ${fx(foot + 4)}H${fx(x + half * 0.25)}Z" style="fill:#0c1a30;fill-opacity:.16"/><path d="M${fx(x)} ${fx(y)}L${edge(1, 0.34)}L${fx(x + half * 0.16)} ${fx(y + high * 0.27)}L${fx(x + half * 0.04)} ${fx(y + high * 0.42)}L${fx(x - half * 0.12)} ${fx(y + high * 0.25)}L${edge(-1, between(r, 0.3, 0.38))}Z" style="fill:${snow}"/>`;
  }
  return h;
}

/** The smoke from a house's chimney ([x, y, w, kind], as `snowHouse`; not a hall), the i-th of them: two curls that take turns. */
function chimneySmoke([x, y, w, kind], i) {
  const [cx, cy] = kind === 'gable' ? [x + w * 0.24, y - w * 1.13] : [x - w * 0.24, y - w * 0.78];
  return SMOKE.map((curl, k) =>
    sprite('winter-lights-chimney', cx - w * 0.3, cy - w * 1.15, w * 0.6, w * 1.15, '-30 -115 60 115', curl, {
      '--delay': `${fx(-k * 4.5 - i * 2.2)}s`,
    })
  ).join('');
}

/** Snow falling, a few flakes at a time, over a place W x H px. M: what its sizes are measured by. */
function snowfall(r, W, H, M) {
  let h = '';
  const lots = Math.round(Math.min(20, Math.max(12, (W * H) / 30000)));
  for (let i = 0; i < lots; i++) {
    const big = i % 3 === 0;
    const s = M * 0.2 + 20;
    let flakes = '';
    for (let k = 0; k < (big ? 3 : 5); k++)
      flakes += ring(r() * 90 + 5, r() * 90 + 5, big ? between(r, 1.8, 3) : between(r, 0.8, 1.7));
    h += sprite(
      'winter-lights-snow',
      r() * (W + s) - s,
      0,
      s,
      s,
      '0 0 100 100',
      `<path d="${flakes}" style="fill:${SNOW};fill-opacity:${big ? 0.95 : 0.7}"/>`,
      {
        '--from': `${fx(-s)}px`,
        '--to': `${fx(H)}px`,
        '--sway': `${fx(between(r, -30, 30))}px`,
        '--rest': fx(((i * 0.618) % 1) * 0.9), // where it hangs if motion is reduced
        '--d': `${fx(between(r, 13, 17) * (big ? 0.75 : 1.25))}s`,
        '--delay': `${fx(-r() * 20)}s`,
      }
    );
  }
  return h;
}

/** The frozen pond, its middle at (px, py), pw px each way across and ph px up and down: snow round it, the village's lights on the ice, and the marks of skates. */
function frozenPond(px, py, pw, ph) {
  let h = `<path d="${oval(px, py - ph * 0.06, pw * 1.05, ph * 1.24)}" style="fill:${SNOW_SHADE}"/><path d="${oval(px, py, pw, ph)}" style="fill:url(#winter-lights-ice)"/>`;
  for (const u of [-0.62, -0.38, -0.1, 0.12, 0.42, 0.66])
    h += `<path d="${oval(px + pw * u, py - ph * 0.1, pw * 0.05, ph * 0.72)}" style="fill:url(#winter-lights-pool);fill-opacity:.8"/>`;
  h += `<path d="M${fx(px - pw * 0.7)} ${fx(py - ph * 0.2)}Q${fx(px - pw * 0.2)} ${fx(py - ph * 0.62)} ${fx(px + pw * 0.3)} ${fx(py - ph * 0.3)}M${fx(px - pw * 0.4)} ${fx(py + ph * 0.45)}Q${fx(px + pw * 0.1)} ${fx(py + ph * 0.1)} ${fx(px + pw * 0.66)} ${fx(py + ph * 0.3)}M${fx(px - pw * 0.05)} ${fx(py - ph * 0.05)}Q${fx(px + pw * 0.3)} ${fx(py + ph * 0.1)} ${fx(px + pw * 0.6)} ${fx(py - ph * 0.25)}" style="fill:none;stroke:#cfe0fa;stroke-opacity:.45;stroke-width:1.5"/>`;
  return h;
}

/** A snow crystal: six arms with side branches, about (0, 0) and 92 across. */
const CRYSTAL_FLAKE = (() => {
  let d = '';
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    /** A point `rr` out along this arm, or `da` radians to one side of it. */
    const p = (rr, da = 0) => `${fx(Math.cos(a + da) * rr)} ${fx(Math.sin(a + da) * rr)}`;
    d += `M0 0L${p(46)}M${p(22)}L${p(33, 0.3)}M${p(22)}L${p(33, -0.3)}M${p(34)}L${p(42, 0.2)}M${p(34)}L${p(42, -0.2)}`;
  }
  return `<path d="${d}" style="fill:none;stroke:${SNOW};stroke-width:4;stroke-linecap:round"/>`;
})();

/** Rays of light about (0, 0), 100 across: long and short ones by turns. */
const STAR_RAYS = (() => {
  let d = '';
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8;
    const far = i % 2 ? 30 : 50;
    const da = i % 2 ? 0.05 : 0.06;
    d += `M${fx(Math.sin(a - da) * 5)} ${fx(-Math.cos(a - da) * 5)}L${fx(Math.sin(a) * far)} ${fx(-Math.cos(a) * far)}L${fx(Math.sin(a + da) * 5)} ${fx(-Math.cos(a + da) * 5)}Z`;
  }
  return d;
})();

/** The lights along the roof of a house ([x, y, w, kind], as `snowHouse`), coming on at `t` s; the i-th of them twinkles in its turn. */
function roofLights([x, y, w, kind], i, t) {
  const q = Math.max(1.5, w * 0.022);
  const lots = ['', '', '', ''];
  let n = i;
  for (const edge of roofEdges(x, y, w, kind))
    for (let k = 1; k < edge.length; k++) {
      const [[ax, ay], [bx, by]] = [edge[k - 1], edge[k]];
      const count = Math.max(2, Math.round(Math.hypot(bx - ax, by - ay) / (q * 5)));
      for (let j = 0; j < count; j++)
        lots[n++ % 4] += ring(ax + ((bx - ax) * (j + 0.5)) / count, ay + ((by - ay) * (j + 0.5)) / count, q);
    }
  const dots = lots
    .map(
      (d, c) =>
        `<path d="${d}" style="fill:${mix(BULBS[c], '#ffffff', 0.25)};stroke:${BULBS[c]};stroke-opacity:.4;stroke-width:${fx(q * 1.8)}"/>`
    )
    .join('');
  const [left, top] = [x - w * 0.62, y - w * 1.6];
  return sprite(
    'winter-lights-lit',
    left,
    top,
    w * 1.24,
    w * 1.7,
    `${fx(left)} ${fx(top)} ${fx(w * 1.24)} ${fx(w * 1.7)}`,
    dots,
    {
      '--t': `${fx(t)}s`,
      '--delay': `${fx((i % 4) * 0.125)}s`,
    }
  );
}

/** The great tree lighting up (its foot at (tx, ty), th px high): its bulbs tier by tier, then its star. reach: how far across the star's rays go. */
function treeLights(tx, ty, th, reach) {
  let h = '';
  garlands(tx, ty, th).forEach((row, i) => {
    const q = th * 0.0125;
    const [left, top] = [
      Math.min(...row.map(([x]) => x)) - q * 5,
      Math.min(...row.map(([, y]) => y)) - q * 5,
    ];
    const [across, high] = [(tx - left) * 2, Math.max(...row.map(([, y]) => y)) + q * 5 - top];
    const lit = row.map(
      ([x, y], k) =>
        `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(q * 4.4)}" style="fill:${GLOWS[(i + k) % 4]}"/><circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(q)}" style="fill:${mix(BULBS[(i + k) % 4], '#ffffff', 0.3)}"/>`
    );
    h += sprite(
      'winter-lights-lit',
      left,
      top,
      across,
      high,
      `${fx(left)} ${fx(top)} ${fx(across)} ${fx(high)}`,
      lit.join(''),
      {
        '--t': `${fx(0.375 + i * 0.25)}s`,
        '--delay': `${fx(i * 0.125)}s`,
      }
    );
  });
  const [sy, size] = treeStar(ty, th);
  return (
    h +
    sprite(
      'winter-lights-blaze',
      tx - reach / 2,
      sy - reach / 2,
      reach,
      reach,
      '-50 -50 100 100',
      `<circle r="50" style="fill:url(#winter-lights-pool);fill-opacity:.85"/><path d="${STAR_RAYS}" style="fill:#fff3cf;fill-opacity:.55"/>`
    ) +
    sprite(
      'winter-lights-starlit',
      tx - size * 16,
      sy - size * 16,
      size * 32,
      size * 32,
      '-16 -16 32 32',
      `<path d="${TREE_STAR}" style="fill:#ffe28a;stroke:#fffbe6;stroke-width:1.2;stroke-linejoin:round"/>`
    )
  );
}

/** Two skaters on the frozen pond, filling a box of `w` x `h` px: one nearer, and one farther off. */
function skatingPond(w, h, near, farther) {
  const [x, y] = [w / 2, h * 0.62];
  const across = Math.min(w * 0.42, h * 0.9);
  const deep = across * 0.3;
  const k = (across * 0.42 * 1.1) / 42;
  return box(
    w,
    h,
    defs(glowPaint()) +
      el('winter-lights-glow', { background: 'linear-gradient(#5b78b3, #88a4d8)' }) +
      screen(frozenPond(x, y, across, deep)) +
      skating(farther, x, y - deep * 0.2, k * 0.85, across * 0.6, 15, -10, 0.6) +
      skating(near, x, y + deep * 0.4, k, across * 0.7, 11, -2, -0.45),
    'winter-lights-cut'
  );
}
/** A skater alone, `size` px high, rocking where it is. dx: how far to the side it's put, in its own units. */
const onSkates = (size, [art, shadow, turn, beat], dx) => {
  const k = (size * 0.9) / 56;
  const x = size / 2 + dx * k;
  return box(
    size,
    size,
    screen(put(spot(0, 1, shadow, 'rgb(12 26 48 / .3)', 1.8), x, size * 0.04 + 54 * k, k)) +
      sprite('winter-lights-sway', x - 30 * k, size * 0.04, 60 * k, 58 * k, '-30 -54 60 58', art, {
        'transform-origin': `50% ${fx((54 / 58) * 100)}%`,
        '--turn': deg(turn),
        '--d': `${beat}s`,
      })
  );
};

// ---------------- small helpers ----------------

let drawings = 0;
/** Give what's in a drawing (its gradients and clip paths) ids that no other drawing on the page has: they end in its number. */
function own(html, n = ++drawings) {
  return html.replace(/( id="|url\(#|href="#)([\w-]+)/g, `$1$2-${n}`);
}

/** Random numbers (0 to 1) from a seed: the same seed always gives the same ones. */
function seeded(seed) {
  let a = seed;
  return () => {
    // the next number (this way of making them is called mulberry32)
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** A number cut to 2 decimals, to keep the HTML short. */
function fx(n) {
  return Math.round(n * 100) / 100;
}
/**
 * An ellipse as path data (its middle, its radii, and how far it's turned, in
 * degrees). Many of one colour can then be a single <path>, which a phone
 * shows much sooner than hundreds of little elements.
 */
function oval(cx, cy, rx, ry, turn = 0) {
  const x = rx * Math.cos((turn * Math.PI) / 180);
  const y = rx * Math.sin((turn * Math.PI) / 180);
  const arc = `A${fx(rx)} ${fx(ry)} ${fx(turn)} 1 1 `;
  return `M${fx(cx - x)} ${fx(cy - y)}${arc}${fx(cx + x)} ${fx(cy + y)}${arc}${fx(cx - x)} ${fx(cy - y)}Z`;
}
/**
 * A <div> of a scene, as HTML (winter-lights.css places it absolutely). `cls`: its classes;
 * `vars`: what goes in its style attribute, CSS properties (left, width...) and the variables its
 * animation reads (--d, --delay...); `inner`: what's in it.
 */
function el(cls, vars, inner = '') {
  const style = Object.entries(vars)
    .map(([k, v]) => `${k}:${v}`)
    .join(';');
  return `<div class="${cls}" style="${style}">${inner}</div>`;
}
/** A random number from a to b. */
const between = (r, a, b) => a + r() * (b - a);
/** An angle for CSS: 12.345 -> "12.35deg". */
const deg = (d) => `${fx(d)}deg`;
/** An SVG as big as the scene, drawn in its pixels. */
const screen = (inner, cls = 'winter-lights-full') =>
  `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;
/** SVG drawn in its own units, put at (x, y) and scaled by s (sx, sy to stretch or flip). */
const put = (inner, x, y, sx, sy = sx) =>
  `<g transform="translate(${fx(x)} ${fx(y)}) scale(${+sx.toFixed(4)} ${+sy.toFixed(4)})">${inner}</g>`;
/** A small picture as its own element: its top left at (x, y), w wide and h tall, the SVG in a `box` viewBox. */
const sprite = (cls, x, y, w, h, box, inner, vars = {}) =>
  el(
    cls,
    { left: `${fx(x)}px`, top: `${fx(y)}px`, width: `${fx(w)}px`, height: `${fx(h)}px`, ...vars },
    `<svg viewBox="${box}" style="width:100%;height:100%">${inner}</svg>`
  );
/** Two colours ('#rrggbb') mixed: t = 0 is all a, 1 all b. */
function mix(a, b, t) {
  const A = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const B = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `#${A.map((v, i) =>
    // (red, green or blue: part of the way from a's to b's, as two hex digits)
    Math.round(v + (B[i] - v) * t)
      .toString(16)
      .padStart(2, '0')
  ).join('')}`;
}
/** A lumpy line through points [[x, y]...]: smooth, passing between them. */
function lumps(pts) {
  let d = `M${fx(pts[0][0])} ${fx(pts[0][1])}`;
  for (let i = 1; i < pts.length - 1; i++) {
    d += `Q${fx(pts[i][0])} ${fx(pts[i][1])} ${fx((pts[i][0] + pts[i + 1][0]) / 2)} ${fx((pts[i][1] + pts[i + 1][1]) / 2)}`;
  }
  const last = pts[pts.length - 1];
  return `${d}L${fx(last[0])} ${fx(last[1])}`;
}
/**
 * A colour gradient for <defs>, from (x1, y1) to (x2, y2) in parts of the
 * shape: straight down it, unless told otherwise. stops: [offset 0-1, colour,
 * opacity (1 if left out)] each.
 */
const lin = (id, stops, [x1, y1, x2, y2] = [0, 0, 0, 1]) =>
  `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${gradientStops(stops)}</linearGradient>`;
/** A round colour gradient for <defs>: its middle at (cx, cy) and its reach r, in parts of the shape. */
const rad = (id, stops, cx = 0.5, cy = 0.5, r = 0.5) =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${gradientStops(stops)}</radialGradient>`;
/** The stops of a gradient: [offset, colour, opacity] each. */
const gradientStops = (stops) =>
  stops
    .map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}"${a < 1 ? ` stop-opacity="${a}"` : ''}/>`)
    .join('');
/** An SVG that shows nothing itself: it holds the gradients (and clip paths) a design's other pictures use. */
const defs = (inner) => `<svg style="position:absolute;width:0;height:0"><defs>${inner}</defs></svg>`;
/** A circle as path commands, so many can share one <path>. */
const ring = (x, y, q) =>
  `M${fx(x - q)} ${fx(y)}a${fx(q)} ${fx(q)} 0 1 1 ${fx(q * 2)} 0a${fx(q)} ${fx(q)} 0 1 1 ${fx(-q * 2)} 0`;
/** An SVG in the scene's own pixels, but only its part from `top` down to `bottom`: the phone needn't keep a picture of the rest. */
const strip = (W, H, inner, top, bottom = H) => {
  const y = Math.max(0, Math.floor(top));
  const h = Math.ceil(bottom) - y;
  return `<svg style="position:absolute;left:0;top:${y}px;width:100%;height:${h}px" viewBox="0 ${y} ${fx(W)} ${h}" preserveAspectRatio="none">${inner}</svg>`;
};
/** A part of the scene that moves or fades: an SVG in the scene's own pixels, no bigger than from `top` down to `bottom`. */
function band(W, H, cls, vars, inner, top, bottom = H) {
  const y = Math.max(0, Math.floor(top));
  const h = Math.ceil(bottom) - y;
  return sprite(cls, 0, y, W, h, `0 ${y} ${fx(W)} ${h}`, inner, vars);
}
/**
 * Ground right across the screen, W x H: a lumpy top edge through `pts`
 * ([x, y] from x = 0 to W), run on past both sides of the screen (or it would
 * curl down at the corners), and filled down to the bottom.
 */
function land(pts, W, H, colour) {
  const past = W * 0.15;
  const all = [[-past, pts[0][1]], ...pts, [W + past, pts[pts.length - 1][1]]];
  return `<path d="${lumps(all)}V${fx(H + 6)}H${fx(-past)}Z" style="fill:${colour}"/>`;
}
/** A point `d` away from (x, y) in direction `a` (degrees, 0 is up, clockwise). */
const go = (x, y, a, d) => [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="winter-lights ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- extras ----------------
// (These aren't in the scene, and nothing above needs them. To do without them, delete this part, the
// one at the end of winter-lights.css, and their lines in the list of items below.)

/** A child skating, seen from the side and going right, about (0, 0) on the ice and 40 high. coat, scarf and hat: their colours. */
const child = (coat, scarf, hat) =>
  `<path d="M-2-15L-9-6L-14-7M1-15L5-7L4-1" style="fill:none;stroke:#1f2f4f;stroke-width:4;stroke-linecap:round;stroke-linejoin:round"/><path d="M-18-5.500L-11-4M0 .500H9.500" style="fill:none;stroke:#e6eefb;stroke-width:1.400;stroke-linecap:round"/><path d="M-5-13Q-6-27 1-28Q8-28 7-14Q1-11-5-13Z" style="fill:${coat}"/><path d="M4-24L13-20M0-24L-9-22" style="fill:none;stroke:${coat};stroke-width:3.600;stroke-linecap:round"/><circle cx="14" cy="-19.500" r="2" style="fill:${scarf}"/><circle cx="3.500" cy="-33" r="5.200" style="fill:#f6cfae"/><path d="M-2-34Q-2-40.500 4-40.500Q9.500-40 9-34.500Q3-36.500-2-34Z" style="fill:${hat}"/><circle cx="3.500" cy="-41.500" r="2" style="fill:${SNOW}"/><path d="M-1-28.500Q3-26.500 8-28.500L8-26Q3-23.500-1-26Z" style="fill:${scarf}"/><path d="M-1-27.500L-12-29L-11-25L-1-25Z" style="fill:${scarf}"/><circle cx="6.200" cy="-33" r=".700" style="fill:#1f2f4f"/>`;

/** Two children skating on the frozen pond, filling a box of `w` x `h` px. */
export const childrenSkating = (w, h) =>
  skatingPond(
    w,
    h,
    [child('#d8514a', '#ffcf5a', '#5fd08a'), 12, 0, 1],
    [child('#5f9fe8', '#ff8a5a', '#ffcf5a'), 12, 0, 1]
  );

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#1b3260, #4d6ca8)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'tree', name: { en: 'Great tree', es: 'Gran abeto' }, draw: (s) => tree(s), win: lightTree },
  { id: 'cottage', name: { en: 'Cottage', es: 'Casita' }, draw: (s) => house(s), win: lightRoof('gable') },
  {
    id: 'lights',
    name: { en: 'Strings of lights', es: 'Guirnaldas de luces' },
    fills: true,
    wide: true,
    draw: (w, h) => lights(w, h),
  },
  { id: 'snowman', name: { en: 'Snowman', es: 'Muñeco de nieve' }, draw: (s) => snowmanAlone(s) },
  {
    id: 'hall',
    name: { en: 'Clock tower', es: 'Torre del reloj' },
    draw: (s) => house(s, 'hall', '#6a5078'),
    win: lightRoof('hall'),
  },
  {
    id: 'pond',
    name: { en: 'Skating pond', es: 'Patinaje en el estanque' },
    fills: true,
    wide: true,
    draw: (w, h) => pond(w, h),
  },
  {
    id: 'penguin',
    name: { en: 'Skating penguin', es: 'Pingüino patinador' },
    draw: (s) => skatingPenguin(s),
  },
  { id: 'cat', name: { en: 'Skating cat', es: 'Gato patinador' }, draw: (s) => skatingCat(s) },
  { id: 'fir', name: { en: 'Snowy fir', es: 'Abeto nevado' }, draw: (s) => snowyFir(s) },
  {
    id: 'long-house',
    name: { en: 'Long house', es: 'Casa larga' },
    draw: (s) => house(s, 'long', '#37607f'),
    win: lightRoof('long'),
  },
  { id: 'lamp', name: { en: 'Street lamp', es: 'Farola' }, draw: (s) => lamp(s) },
  { id: 'presents', name: { en: 'Presents', es: 'Regalos' }, draw: (s) => gifts(s) },
  { id: 'crystal', name: { en: 'Snow crystal', es: 'Cristal de nieve' }, draw: (s) => snowCrystal(s) },
  { id: 'snow', name: { en: 'Falling snow', es: 'Nieve cayendo' }, fills: true, draw: (w, h) => snow(w, h) },
  // (the extras: they aren't in the scene)
  {
    id: 'children',
    name: { en: 'Children skating', es: 'Niños patinando' },
    fills: true,
    wide: true,
    draw: (w, h) => childrenSkating(w, h),
  },
];
