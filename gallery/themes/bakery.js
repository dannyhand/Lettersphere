/*! Bakery, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A baker's window under a striped awning. Cakes turn on their stands among
// loaves, macarons and jars of sweets, the bread steams, and on the table in
// front a mouse walks round a big pink cake and pipes a ring of rosettes on it.
//
// To use it in a project of your own, copy this file and bakery.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="bakery.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, turningCakeOf } from './bakery.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = turningCakeOf(320, 'strawberry'); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, turningCakeOf, pipedCake, bakerMouse,
// shopAwning, tallCake, stackAgain, cupcakeOf, macaronTower, croissant, loaf,
// breadBasket, sweetJar, shopShelf, rosettes.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(114), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="bakery bakery-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/** The bakery. */
function drawScene(r, W, H) {
  const p = bakeryPlan(W, H);
  layout.bakery = p;
  const { M, wide, cx, cy, q, R, awn, boards, table } = p;
  // [what, where across, which shelf, how big]. The cakes on stands turn.
  const u = (wide ? (boards[1] - boards[0]) * 0.86 : (boards[1] - boards[0]) * 0.83) / 100;
  const goods = wide
    ? [
        ['strawberry', 0.085, 0, u],
        ['jar1', 0.165, 0, u],
        ['jar2', 0.2, 0, u * 0.9],
        ['pistachio', 0.285, 0, u],
        ['loaf', 0.385, 0, u],
        ['chocolate', 0.485, 0, u],
        ['baguettes', 0.075, 1, u],
        ['cup1', 0.14, 1, u],
        ['cup2', 0.17, 1, u],
        ['cup4', 0.2, 1, u],
        ['lemon', 0.28, 1, u],
        ['macarons', 0.385, 1, u],
        ['croissant', 0.475, 1, u * 0.95],
        ['cup3', 0.53, 1, u],
        ['cup2', 0.56, 1, u],
        ['jar2', 0.95, 0, u],
        ['baguettes', 0.94, 1, u],
      ]
    : [
        ['strawberry', 0.18, 0, u],
        ['jar1', 0.405, 0, u],
        ['pistachio', 0.63, 0, u],
        ['loaf', 0.875, 0, u * 0.9],
        ['baguettes', 0.115, 1, u],
        ['cup2', 0.265, 1, u],
        ['cup3', 0.35, 1, u],
        ['macarons', 0.56, 1, u * 0.98],
        ['chocolate', 0.835, 1, u],
        ['lemon', 0.17, 2, u],
        ['croissant', 0.42, 2, u * 0.95],
        ['jar2', 0.585, 2, u],
        ['cup1', 0.72, 2, u],
        ['cup4', 0.81, 2, u],
        ['cup2', 0.9, 2, u],
      ];
  p.goods = goods;
  let h = defs(BAKERY_PAINT);
  // ---- the shop, and the cakes that turn in it
  const cakes = goods
    .filter(([what]) => CAKES[what])
    .map(([what, x, shelf, k], i) => turningCake(what, x * W, boards[shelf], k, 13 + i * 2));
  h += strip(W, H, shopWall(p, goods) + cakes.map(([back]) => back).join(''), 0, table + 4);
  h += cakes.map(([, side, front]) => side + front).join('');
  // steam from the bread that's just out of the oven
  for (const [what, x, shelf, k] of goods)
    if (what === 'loaf' || what === 'croissant')
      for (let i = 0; i < 2; i++)
        h += sprite(
          'bakery-steam',
          x * W - 16 * k,
          boards[shelf] - 84 * k,
          32 * k,
          50 * k,
          '-14 -44 28 44',
          line('M-5 0Q-11-10-5-20T-5-40M6 0Q0-10 6-20T6-40', '#ffffff', 3, 0.85),
          { '--delay': `${-i * 2.4 - x * 3}s` }
        );
  h += '<div class="bakery-kbehind bakery-full"></div>';
  // ---- the table, the window's frame, and what's on the table
  let front = tableTop(p) + windowFrame(p);
  const tk = M * (wide ? 0.0021 : 0.0022);
  const on = wide
    ? [
        [MACARON_TOWER, 0.09, 0.8, 1.6],
        [CROISSANT, 0.215, 0.79, 1.7],
        [cupcake('#ffd3de', PISTACHIO), 0.31, 0.775, 1.6],
        [cupcake('#fffaf0', PINK, STRAWBERRY), 0.365, 0.82, 1.7],
        [cupcake('#d9ebb8', LEMON), 0.42, 0.775, 1.6],
        [LOAF, 0.5, 0.81, 1.5],
        [CROISSANT, 0.14, 0.94, 1.9],
        [macaron(PINK, -16, 0) + macaron(PISTACHIO, 14, 2, 6) + macaron(LEMON, 0, -13, -4), 0.29, 0.945, 1.8],
        [CROISSANT, 0.45, 0.955, 1.8],
      ]
    : [
        [cupcake('#ffd3de', PISTACHIO), 0.075, 0.592, 1.05],
        [cupcake('#d9ebb8', LEMON), 0.175, 0.573, 0.95],
        [macaron(PINK, -11, 0) + macaron(LEMON, 13, 1, 5) + macaron(BLUE, 1, -13, -4), 0.83, 0.572, 0.95],
        [CROISSANT, 0.945, 0.605, 1],
      ];
  for (const [art, x, y, k] of on)
    front += oval(x * W, y * H, 28 * k * tk, '#6a5a3a', 5 * k * tk, 0.2) + put(art, x * W, y * H, tk * k);
  front += bigCake(p);
  h += stays(strip(W, H, front, awn * 0.5, H + 4));
  h += pipedRing(p);
  h += '<div class="bakery-kfront bakery-full"></div>';
  // ---- the awning over it all
  h += stays(strip(W, H, awning(p), 0, awn * 2.2));
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. Layer after layer
 * drops onto the big cake and makes a tall, wobbly tower with a cherry on top,
 * while sprinkles rain down.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.bakery-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 1.6);
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
  // The win's pieces come in lots, as some go behind things in the scene. These
  // are the places of the first ones; what's left goes on top of it all.
  const places = ['.bakery-kbehind', '.bakery-kfront'];
  const layers = drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight).map((lot, i) => {
    // (one lot, in a layer of its own at its place)
    const layer = document.createElement('div');
    layer.className = 'bakery-win';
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

/** The win: layer after layer drops onto the big cake, until there's a wobbly tower with a cherry on top. Sprinkles rain. */
function drawWin(r, W, H) {
  const p = layout.bakery;
  if (!p) return '';
  const { M, wide, cx, cy, q, awn } = p;
  const foot = cy + q * 0.62;
  const tall = (foot - awn * 1.5) * (wide ? 0.94 : 0.9);
  const k = tall / 250; // (the tower is 250 tall: its layers, and the cherry)
  let h = sprite(
    'bakery-kshade',
    cx - q * 1.05,
    foot - q * 0.12,
    q * 2.1,
    q * 0.3,
    '-100 -15 200 30',
    oval(0, 0, 96, '#a8506a', 12, 0.35)
  );
  h += cakeTower(cx, foot, k, M);
  // ---- bits of cream that fly up where a layer lands
  let back = '';
  const COLOURS = [BERRY, LEMON, '#7fc7a0', BLUE, PINK, '#ffffff', '#f09a5a', '#a97fd6'];
  for (let i = 0; i < (wide ? 64 : 46); i++) {
    const w = M * between(r, 0.011, 0.016) * (wide ? 0.8 : 1);
    const secs = between(r, 1.5, 2.1);
    const one = el('bakery-ksprinkle', {
      left: `${fx(W * between(r, 0, 1))}px`,
      top: `${fx(-M * 0.06)}px`,
      width: `${fx(w)}px`,
      height: `${fx(w * 3.4)}px`,
      background: COLOURS[i % COLOURS.length],
      '--dx': `${fx(M * between(r, -0.12, 0.12))}px`,
      '--dy': `${fx(H * 1.1)}px`,
      '--a': deg(between(r, 0, 180)),
      '--spin': deg(between(r, -520, 520)),
      '--d': `${fx(secs)}s`,
      '--t': `${fx((i % 16) * 0.12)}s`,
    });
    if (i % 2) back += one;
    else h += one;
  }
  for (let i = 0; i < 12; i++) {
    const s = q * between(r, 0.16, 0.26);
    const side = i % 2 ? 1 : -1;
    h += sprite(
      'bakery-kpops',
      cx + side * q * between(r, 0.4, 0.8) - s / 2,
      foot - q * between(r, 0, 0.9) - s / 2,
      s,
      s,
      '-13.400 -13.400 26.900 26.900',
      i % 3 ? ROSETTE('#ffffff', '#fff3e6', '#dcb9a4') : put(STRAWBERRY, 0, 0, 1.2),
      {
        '--dx': `${fx(side * M * between(r, 0.12, 0.4))}px`,
        '--up': `${fx(-H * between(r, 0.1, 0.3))}px`,
        '--down': `${fx(H * 0.4)}px`,
        '--turn': deg(side * between(r, 160, 420)),
        '--t': `${fx(0.5 + i * 0.15)}s`,
      }
    );
  }
  return [back, h];
}

// ---------------- one thing at a time ----------------

/** A cake turning on its stand, `size` px across: 'strawberry', 'pistachio', 'chocolate' or 'lemon'. */
export function turningCakeOf(size, kind = 'strawberry') {
  const [back, side, front] = turningCake(kind, size / 2, size * 0.94, size / 104, 12);
  return painted(size, size, screen(back) + side + front);
}

/** The big cake, `size` px across, with the mouse going round it and piping its rosettes. */
export function pipedCake(size) {
  const q = size * 0.31;
  const [cx, cy, R] = [size / 2, size * 0.47, q * 1.24];
  return painted(
    size,
    size,
    screen(bigCake({ cx, cy, R, M: size })) + pipedRing({ cx, cy, q, wide: false }),
    'bakery-cut'
  );
}

/** The baker, `size` px tall, piping. */
export const bakerMouse = (size) =>
  painted(size, size, sprite('bakery-kpipes', 0, 0, size, size, '-19 -43 46 46', PIPER));

/** The striped awning, in a box of `w` x `h` px, with a letter on each scallop. */
export const shopAwning = (w, h) =>
  painted(
    w,
    h,
    screen(
      block(0, 0, w, h, 'url(#bakery-kwall)') + awning({ W: w, H: h, M: Math.min(w, h) * 2, awn: h * 0.62 })
    ),
    'bakery-cut'
  );

/** The tall cake of the win, `size` px tall, swaying. (`stackAgain` drops its layers again.) */
export const tallCake = (size) =>
  painted(
    size,
    size,
    `<div class="bakery-tower">${sprite('', size * 0.12, size * 0.9, size * 0.76, size * 0.1, '-100 -13 200 26', oval(0, 0, 98, '#a8506a', 11, 0.3))}${cakeTower(size / 2, size * 0.95, (size * 0.9) / 262, size)}</div>`,
    'bakery-cut'
  );

/** The tall cake's layers drop again, in a rain of sprinkles: place is the element it was put in. */
export function stackAgain(place) {
  const tower = place.querySelector('.bakery-tower');
  const size = place.querySelector('.bakery')?.clientWidth;
  if (!tower || !size || place.querySelector('.bakery-win') || still()) return;
  // (taken out and put back, its animations begin again)
  tower.replaceWith(tower.cloneNode(true));
  party(place, sprinkles(size, size, 34));
}

/** A cupcake, `size` px tall. frost and cup: their colours. */
export const cupcakeOf = (size, frost = '#ffd3de', cup = PISTACHIO) =>
  onItsOwn(size, cupcake(frost, cup), [40, 52]);

/** The stand with a pyramid of macarons, `size` px across. */
export const macaronTower = (size) => onItsOwn(size, MACARON_TOWER, [88, 98]);

/** A croissant, `size` px across, just out of the oven. */
export const croissant = (size) => onItsOwn(size, CROISSANT, [68, 60], 0.78, steamOver(size));

/** A round loaf, `size` px across, steaming. */
export const loaf = (size) => onItsOwn(size, LOAF, [66, 62], 0.8, steamOver(size));

/** A basket of long loaves, `size` px tall. */
export const breadBasket = (size) => onItsOwn(size, BAGUETTES, [70, 96]);

/** A glass jar of sweets, `size` px tall. colours: the sweets'. */
export const sweetJar = (size, colours = [LEMON, BLUE, PISTACHIO, PINK]) =>
  onItsOwn(size, jarOf(colours), [56, 76]);

/** A shelf of the shop with sweet things on it, in a box of `w` x `h` px. */
export function shopShelf(w, h) {
  const M = Math.min(w, h) * 1.9;
  const y = h * 0.86;
  const k = (h * 0.72) / 100;
  const n = Math.max(3, Math.floor(w / (86 * k)));
  // (what stands on it, one thing after the other)
  const goods = Array.from({ length: n }, (_, i) => [
    ['jar1', 'macarons', 'cup2', 'baguettes', 'jar2', 'cup3', 'loaf'][i % 7],
    (i + 0.5) / n,
    0,
    k,
  ]);
  return painted(
    w,
    h,
    screen(shopWall({ W: w, H: h, M, wide: false, boards: [y], table: h, awn: 0 }, goods)),
    'bakery-cut'
  );
}

/** Rosettes of frosting, `size` px across, in three colours. */
export const rosettes = (size) =>
  painted(
    size,
    size,
    screen(
      [
        [0.31, 0.33, ROSETTE('#ffc0d0', '#f58ca8', '#c94f76')],
        [0.69, 0.4, ROSETTE('#ffffff', '#fff3e6', '#dcb9a4')],
        [0.44, 0.71, ROSETTE('#eaf5d3', '#cfe3a8', '#8fb35f')],
      ]
        .map(([x, y, art]) => put(art, x * size, y * size, (size * 0.34) / 24))
        .join('')
    )
  );

// ---------------- how they're drawn ----------------

// The fair's paint: bright, but a little chalky, so the game's dark text reads over it.
const FAIR = ['#ec6a5e', '#3bb8b6', '#f48aa6', '#f6c955', '#ab93e8'];

const MILK = '#fff8ec';

// Animals, all of them. Each is drawn from the front as a head about 8 units across (its ears
// stick out from that), with its chin at about (0, 0).
const DARK = '#3a2430';

/** Half of something, and its mirror image: an ear, a cheek or a paw on each side. */
function both(half) {
  return `${half}<g transform="scale(-1 1)">${half}</g>`;
}

/** Two eyes with a glint in each, at the height `y` and `x` out from the middle. q: how big. */
function eyes(x, y, q = 0.62) {
  return (
    area(ring(-x, y, q, q * 1.15) + ring(x, y, q, q * 1.15), DARK) +
    area([-x, x].map((at) => ring(at - q * 0.25, y - q * 0.4, q * 0.32, q * 0.32)).join(''), '#fff')
  );
}

/** A nose at the height `y`, `w` from its middle to its side, with a smile under it. */
function nose(y, w, colour = DARK) {
  return (
    line(
      `M0 ${fx(y)}V${fx(y + 1)}M-1.2 ${fx(y + 0.9)}Q-.6 ${fx(y + 1.6)} 0 ${fx(y + 1)}Q.6 ${fx(y + 1.6)} 1.2 ${fx(y + 0.9)}`,
      DARK,
      0.36
    ) + area(ring(0, y, w, w * 0.72), colour)
  );
}

/** Whiskers on both sides of a nose at the height `y`. */
function whiskers(y, colour) {
  return both(
    line(`M-2 ${fx(y + 0.2)}L-5 ${fx(y - 0.4)}M-2 ${fx(y + 0.7)}L-4.900 ${fx(y + 1)}`, colour, 0.26)
  );
}

/** Eyes with some white round them, for a face so dark that eyes alone wouldn't show. */
function brightEyes(x, y) {
  return (
    area(ring(-x, y, 0.62, 0.7) + ring(x, y, 0.62, 0.7), '#fff') +
    area(ring(0.1 - x, y, 0.36, 0.44) + ring(x - 0.1, y, 0.36, 0.44), DARK)
  );
}

// a lion's mane: a ring of tufts
const MANE = Array.from({ length: 11 }, (_, i) => {
  // (a tuft)
  const a = (i / 11) * Math.PI * 2;
  return ring(Math.sin(a) * 3.9, -3.7 - Math.cos(a) * 3.8, 1.9, 1.9);
}).join('');

// a sheep's wool: a heap of puffs, as candy floss is
const WOOL = [
  [-3.6, -5.6],
  [-1.9, -7.3],
  [0.3, -7.9],
  [2.4, -7],
  [3.8, -5.2],
  [4.3, -3],
  [-4.2, -3.3],
  [-3.5, -1.2],
  [3.5, -1],
]
  .map(([x, y]) => ring(x, y, 1.9, 1.8))
  .join('');

const HEADS = {
  lion:
    area(MANE + ring(0, -3.7, 4.4, 4.3), '#b9662c') +
    both(area(ring(-2.9, -6.6, 1.15, 1.1), '#f3bd5f')) +
    area(ring(0, -3.4, 3.7, 3.5), '#f8cb74') +
    area(ring(-0.95, -1.8, 1.15, 1) + ring(0.95, -1.8, 1.15, 1), '#fff1d2') +
    eyes(1.6, -4) +
    nose(-2.6, 0.85, '#8a4030'),
  cat:
    both(area('M-4.1-4.4L-4-9.8L-.6-7Z', '#f0a04d') + area('M-3.5-5.9L-3.5-8.4L-1.6-6.9Z', '#f8b9b0')) +
    area(ring(0, -3.4, 4.2, 3.6), '#f0a04d') +
    line('M0-6.8V-5.5M-1.4-6.6L-1.1-5.5M1.4-6.6L1.1-5.5M-4-3.7L-3-3.5M4-3.7L3-3.5', '#c86d2a', 0.55) +
    area(ring(-0.9, -1.7, 1.2, 1) + ring(0.9, -1.7, 1.2, 1), '#fff6e8') +
    whiskers(-1.9, '#9a5a2c') +
    eyes(1.8, -3.9, 0.66) +
    nose(-2.3, 0.55, '#e0697a'),
  mouse:
    both(area(ring(-3.6, -6.7, 2.7, 2.7), '#a3a8bb') + area(ring(-3.6, -6.6, 1.8, 1.8), '#f6b6c0')) +
    area('M-3.7-3.6C-3.7-6-2-6.9 0-6.9S3.7-6 3.7-3.6C3.7-1.4 1.5 .3 0 .3S-3.7-1.4-3.7-3.6Z', '#b9bdcd') +
    whiskers(-1.6, '#7d8398') +
    eyes(1.45, -3.7, 0.6) +
    nose(-1.5, 0.65, '#ea7f93'),
  panda:
    both(area(ring(-3.2, -6.6, 1.6, 1.6), '#43394a')) +
    area(ring(0, -3.5, 4.2, 3.7), '#fffaf2') +
    area(ring(-1.8, -3.7, 1.15, 1.45, 24) + ring(1.8, -3.7, 1.15, 1.45, -24), '#43394a') +
    area(ring(-1.65, -3.8, 0.5, 0.55) + ring(1.65, -3.8, 0.5, 0.55), '#fff') +
    nose(-2, 0.75),
  koala:
    both(area(ring(-4.3, -5.6, 2.5, 2.3), '#94a1b6') + area(ring(-4.2, -5.4, 1.5, 1.35), '#f1e4ea')) +
    area(ring(0, -3.4, 3.9, 3.7), '#a9b5c8') +
    eyes(1.95, -3.9, 0.55) +
    line('M-1-.6Q0 0 1-.6', DARK, 0.36) +
    area(ring(0, -2.7, 0.95, 1.5), '#4a3f50'),
  bear:
    both(area(ring(-3.1, -6.7, 1.7, 1.7), '#9a6540') + area(ring(-3.1, -6.6, 0.95, 0.95), '#d9a27a')) +
    area(ring(0, -3.5, 4.2, 3.8), '#a8714a') +
    area(ring(0, -1.8, 2.15, 1.55), '#efcfa6') +
    eyes(1.8, -4.1) +
    nose(-2.5, 0.9),
  fox:
    both(
      area('M-4.4-4.2L-4.7-10L-.7-7Z', '#e06a38') +
        area('M-4.6-8.2L-4.7-10L-3.3-9Z', '#4a3038') +
        area('M-3.9-5.7L-4.1-8L-1.8-6.6Z', '#ffd9c2')
    ) +
    area(
      'M-4.5-4.5C-4.5-6.9-2.3-7.5 0-7.5S4.5-6.9 4.5-4.5C4.5-2.4 1.6 .4 0 .4S-4.5-2.4-4.5-4.5Z',
      '#e9753f'
    ) +
    area(
      'M-4.4-3.9C-2.7-4.3-.9-3.3 0-1.7C.9-3.3 2.7-4.3 4.4-3.9C3.8-1.8 1.4 .4 0 .4S-3.8-1.8-4.4-3.9Z',
      '#fff6ea'
    ) +
    eyes(1.85, -4.1) +
    area(ring(0, -0.9, 0.85, 0.65), DARK),
  // (one ear up, and one folded over)
  rabbit:
    area('M-2.9-5.8C-4.3-8.2-3.8-11.8-2.4-11.8S-.4-8.4-.9-6Z', '#c39a7a') +
    area('M-2.5-6.6C-3.3-8.4-3-10.7-2.3-10.7S-1.2-8.4-1.5-6.6Z', '#f7c3c4') +
    area(
      'M.9-6C.7-8 1.5-10 3-10.3C4.7-10.5 6.4-8.7 6.7-6.7C5.3-7 4.3-7.6 3.5-7.5C3-6.9 2.9-6.2 2.7-5.7Z',
      '#c39a7a'
    ) +
    area('M3.5-7.5C3.9-8.6 5.6-8.1 6.7-6.7C5.3-7 4.3-7.6 3.5-7.5Z', '#9f785a') +
    area(ring(0, -3.2, 3.9, 3.6), '#d2ab8b') +
    area(ring(-0.95, -1.6, 1.25, 1.05) + ring(0.95, -1.6, 1.25, 1.05), '#fff4e6') +
    line('M0-1.1V-.2M-.7-.9V0Q0 .3 .7 0V-.9', '#fff', 0.5) +
    eyes(1.65, -3.7) +
    nose(-2.1, 0.55, '#e97f8f'),
  pig:
    both(area('M-4-4.9C-4.9-6.9-4.6-8.5-4.3-9.2C-2.7-8.9-1.4-8-.9-6.8Z', '#f08ba2')) +
    area(ring(0, -3.4, 4.2, 3.7), '#fbb8c5') +
    line('M-1.3-.7Q0 .2 1.3-.7', '#a34a60', 0.4) +
    area(ring(-3, -2, 0.8, 0.55) + ring(3, -2, 0.8, 0.55), '#f59bb0') +
    area(ring(0, -2.3, 1.75, 1.25), '#ef8ba3') +
    area(ring(-0.65, -2.3, 0.35, 0.5) + ring(0.65, -2.3, 0.35, 0.5), '#a34a60') +
    eyes(1.95, -4.4, 0.58),
  frog:
    area(ring(-2.5, -6.3, 1.9, 1.8) + ring(2.5, -6.3, 1.9, 1.8), '#6db552') +
    area('M-4.8-2.7C-4.8-5.5-2.6-6.6 0-6.6S4.8-5.5 4.8-2.7C4.8-.6 2.7 .4 0 .4S-4.8-.6-4.8-2.7Z', '#7fc65f') +
    area(ring(0, -0.6, 3, 0.95), '#c9e8a0') +
    area(ring(-2.5, -6.4, 1.3, 1.3) + ring(2.5, -6.4, 1.3, 1.3), '#fff') +
    area(ring(-2.3, -6.3, 0.65, 0.75) + ring(2.3, -6.3, 0.65, 0.75), DARK) +
    line('M-3.3-2.8Q0-.1 3.3-2.8', '#3f7a35', 0.5) +
    area(ring(-3.7, -2.9, 0.65, 0.45) + ring(3.7, -2.9, 0.65, 0.45), '#f6a08c'),
  dog:
    area(ring(0, -3.5, 4, 3.7), '#f5e0c0') +
    area('M.5-7.1C2.8-7.1 4-5.5 4-3.7C4-2.6 2.9-2.3 2-2.6C.8-3 .3-4.5 .5-7.1Z', '#b5743f') +
    both(area('M-3-6.6C-5-7-5.9-4.8-5.6-2.4C-5.4-.9-4.2-.6-3.7-1.7C-3.2-3-3.3-5-3-6.6Z', '#93582f')) +
    area(ring(0, -1.7, 1.9, 1.3), '#fff8ec') +
    area('M-.75-.9H.75V.2A.75 .75 0 0 1 -.75 .2Z', '#ee7a8c') +
    eyes(1.65, -4) +
    nose(-2.4, 0.95),
  raccoon:
    both(
      area('M-4.3-4.6C-4.7-7.2-4-9-3.3-9S-1.2-7.9-.7-6.7Z', '#8f8a99') +
        area('M-3.7-5.6C-3.9-7.2-3.6-8-3.2-8S-2-7.3-1.7-6.5Z', '#e9e4ea')
    ) +
    area('M-4.5-3.9C-4.5-6.5-2.4-7.2 0-7.2S4.5-6.5 4.5-3.9C4.5-2 1.8 .3 0 .3S-4.5-2-4.5-3.9Z', '#a39eac') +
    area(
      'M-4.5-4.2C-3-5.7-1.1-5.3 0-4C1.1-5.3 3-5.7 4.5-4.2C4.5-2.4 3.1-1.5 1.9-1.9C1-2.2 .5-2.7 0-3.2C-.5-2.7-1-2.2-1.9-1.9C-3.1-1.5-4.5-2.4-4.5-4.2Z',
      '#4c4353'
    ) +
    both(line('M-4-5C-2.9-6.1-1.5-5.9-.6-5', '#f7f2ee', 0.7)) +
    area(ring(0, -1.2, 1.7, 1.25), '#f7f2ee') +
    brightEyes(1.9, -3.5) +
    nose(-1.9, 0.75),
  wolf:
    both(area('M-4.2-4.4L-4.3-10L-.8-7Z', '#6b7690') + area('M-3.6-6L-3.7-8.3L-1.8-6.8Z', '#c9cfdd')) +
    area('M-4.5-4.2C-4.5-6.7-2.3-7.4 0-7.4S4.5-6.7 4.5-4.2C4.5-2 1.6 .4 0 .4S-4.5-2-4.5-4.2Z', '#7f8aa6') +
    area(
      'M-4.3-3.2C-2.9-3.5-1.5-3.5-.7-5.2H.7C1.5-3.5 2.9-3.5 4.3-3.2C3.6-1.3 1.3 .4 0 .4S-3.6-1.3-4.3-3.2Z',
      '#e6e9f1'
    ) +
    eyes(1.8, -4.1) +
    nose(-1.9, 0.9),
  sheep:
    area(WOOL + ring(0, -4, 4, 3.8), '#f3dfc0') +
    both(area('M-2.7-3.9C-4.2-4.9-5.9-4.4-6.2-3.4C-5.3-2.3-3.7-2.3-2.6-2.9Z', '#7d6273')) +
    area(
      'M-2.9-3.7C-2.9-5.2-1.6-5.6 0-5.6S2.9-5.2 2.9-3.7C2.9-1.3 1.5 .5 0 .5S-2.9-1.3-2.9-3.7Z',
      '#8d7182'
    ) +
    area(ring(-1.3, -6, 1.3, 1.1) + ring(0.6, -6.3, 1.5, 1.2) + ring(1.9, -5.6, 1, 0.9), '#fbf0dc') +
    brightEyes(1.25, -3.4) +
    nose(-1.5, 0.6, '#4a3444'),
  cow:
    both(
      area('M-2.3-6.6C-3-7.7-3-8.9-2.7-9.7C-1.9-9.3-1.3-8.2-1.3-7Z', '#e8d3a8') +
        area('M-3.4-5.2C-5.2-6.4-6.7-5.9-7-4.9C-6-3.6-4.3-3.7-3.3-4.2Z', '#8a5a44')
    ) +
    area(
      'M-3.9-4.2C-3.9-6.6-2.2-7.4 0-7.4S3.9-6.6 3.9-4.2C3.9-1.6 2.6 .3 0 .3S-3.9-1.6-3.9-4.2Z',
      '#fff8ee'
    ) +
    area('M.8-7.3C2.8-7 3.9-6 3.9-4.2C3.9-3.3 3.7-2.7 2.9-2.7C1.3-2.7 .2-4.6 .8-7.3Z', '#8a5a44') +
    area(ring(0, -1.2, 2.7, 1.6), '#f7b3ba') +
    area(ring(-1, -1.5, 0.4, 0.5) + ring(1, -1.5, 0.4, 0.5), '#a3525e') +
    line('M-1.1-.4Q0 .2 1.1-.4', '#a3525e', 0.36) +
    eyes(1.7, -4.3, 0.6),
  // (in the paper cap of someone who sells popcorn)
  elephant:
    both(
      area('M-3-6.7C-5.2-9-9-7.9-9.1-4.3C-9.2-1.3-7 .6-5.2-.3C-4.2-.8-3.6-1.7-3-2.5Z', '#8e9db6') +
        area('M-3.4-5.7C-5-7.3-7.9-6.6-8-4.1C-8.1-1.9-6.5-.6-5.3-1.2C-4.4-1.7-3.9-2.4-3.4-3.1Z', '#e6b7c2')
    ) +
    area(ring(0, -4.3, 4, 3.9), '#a6b4cb') +
    area('M-2.900-7.300L-2.500-9.800Q0-10.900 2.500-9.800L2.900-7.300Q0-8.400-2.900-7.300Z', MILK) +
    line('M-2.800-7.700Q0-8.800 2.800-7.700', FAIR[0], 0.8) +
    eyes(1.9, -4.6, 0.6) +
    both(area('M-1.5-1.7C-2.2-.9-2.4 .3-2.3 1.1C-1.5 .8-.9-.2-.8-1.3Z', '#fff6e6')) +
    line('M0-3.3C-.1-.8-.6 1.6 1 2.6C2.3 3.4 3.9 2.6 3.7 1', '#a6b4cb', 2.3) +
    line('M-.9-2H.9M-1-.6H.8M-.9 .9H.7M.3 2.3L1.6 1.5', '#8595b0', 0.3),
  giraffe: '', // (its head isn't in the car: see TALL)
};

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

const CREAM = '#fff6e8';

const PINK = '#f58ca8';

const BERRY = '#d13a6c';

const PISTACHIO = '#b5d28b';

const LEAF = '#6f9f55';

const COCOA = '#7a4a35';

const LEMON = '#ffd87a';

const BLUE = '#8a97dc';

/** A strawberry, 16 wide and 19 tall, its middle at (0, 0). */
const STRAWBERRY =
  area('M0 10C-9 4-10-5-5-7Q0-9 5-7C10-5 9 4 0 10Z', '#e2374f') +
  area('M2-8Q9-7 8 0Q6 6 0 10Q5 1 2-8Z', '#a81f3c', 0.5) +
  line('M-4-3h.01M0-1h.01M4-3h.01M-2 2h.01M2 3h.01M0 6h.01', '#ffd87a', 1.1) +
  area('M0-7L-6-9L-3-10.500L-4-13L0-10.500L4-13L3-10.500L6-9Z', LEAF);

const CHERRY =
  line('M0-6Q2-14 8-16', LEAF, 1.3) +
  oval(0, 0, 6.5, '#d3233f') +
  oval(2, 1.5, 4.2, '#9a1230', 4, 0.35) +
  oval(-2.3, -2.5, 1.9, '#ffb3bd');

/** A rosette of frosting from above, 24 across about (0, 0): folds that turn into the middle. */
function ROSETTE(pale, mid, dark) {
  let h = oval(0.8, 1.6, 12, dark, 11.5, 0.4);
  // an outer ring of folds and an inner one, and the way the frosting was turned
  for (const [n, d, q, turn, c, e] of [
    [9, 7.6, 4.5, 0, mid, dark],
    [6, 4, 3.9, 0.4, pale, mid],
  ]) {
    let folds = ''; // (round dots, all in one line)
    let creases = ''; // (beside each, curving in to the middle)
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + turn;
      folds += `M${fx(Math.cos(a) * d)} ${fx(Math.sin(a) * d)}h.01`;
      const [b, z] = [a + Math.PI / n, d + q * 0.62];
      creases += `M${fx(Math.cos(b) * z)} ${fx(Math.sin(b) * z)}Q${fx(Math.cos(b + 0.55) * z * 0.72)} ${fx(Math.sin(b + 0.55) * z * 0.72)} ${fx(Math.cos(b + 0.9) * d * 0.5)} ${fx(Math.sin(b + 0.9) * d * 0.5)}`;
    }
    h += oval(0, 0, d + 1.5, c) + line(folds, c, q * 2) + line(creases, e, 0.8, 0.5);
  }
  return h + oval(0, 0, 3, pale) + oval(-0.7, -0.8, 1.3, '#fff');
}

/** A macaron from the side, 26 wide and 15 tall on (0, 0). */
function macaron(c, x = 0, y = 0, a = 0) {
  return `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${a})">${area('M-13-9Q-13-15-4-15H4Q13-15 13-9Z', c)}${area('M4-15Q13-15 13-9H7Q8-13 4-15Z', mix(c, '#6a2f3f', 0.35), 0.5)}${line('M-12.500-8.600h.01M-9.500-8.300h.01M-6.500-8.600h.01M-3.500-8.300h.01M-.5-8.600h.01M2.500-8.300h.01M5.500-8.600h.01M8.500-8.300h.01M11.500-8.600h.01', mix(c, '#ffffff', 0.3), 2.2)}${block(-11.5, -8, 23, 3, CREAM, 1.5)}${line('M-12.500-4.700h.01M-9.500-4.400h.01M-6.500-4.700h.01M-3.500-4.400h.01M-.5-4.700h.01M2.500-4.400h.01M5.500-4.700h.01M8.500-4.400h.01M11.500-4.700h.01', mix(c, '#ffffff', 0.3), 2.2)}${area('M-13-4.500H13Q13 0 6 0H-6Q-13 0-13-4.500Z', mix(c, '#6a2f3f', 0.12))}${line('M-8-12.600Q-4-13.600 1-13.400', '#fff', 1.3, 0.65)}</g>`;
}

/** A cupcake, 34 wide and 44 tall on (0, 0). */
const cupcake = (frost, cup, top = CHERRY) =>
  area('M-13-18H13L9 0H-9Z', cup) +
  line('M-9-18L-6.500 0M-3-18L-2 0M3-18L2 0M9-18L6.500 0', mix(cup, '#4a2433', 0.28), 1.2) +
  area(
    'M-17-19Q-18-26-11-26Q-12-32-5-32.500Q-4-38 0-39Q5-37 5-32.500Q12-32 11-26Q18-26 17-19Q8-15 0-15T-17-19Z',
    frost
  ) +
  line('M-14-21Q-2-17 13-23M-9-27.500Q0-24 9-29.500', mix(frost, '#6a2f3f', 0.25), 1.3, 0.7) +
  line('M-9-29Q-6-31-3-31M-14-23.500Q-13-25-11-25', '#fff', 1.4, 0.7) +
  put(top, 0, -41, 0.72);

/** A croissant, 58 wide and 30 tall on (0, 0). */
const CROISSANT =
  oval(0, 0, 29, '#5a3a24', 3, 0.22) +
  area(
    'M-31-3Q-33-13-21-20Q-10-29 0-29T21-20Q33-13 31-3Q29 1 22 0Q17-4 9-4.500Q0-5-9-4.500Q-17-4-22 0Q-29 1-31-3Z',
    '#d98a3a'
  ) +
  area(
    'M-22 0Q-25-11-19-21.500L-11-25.500Q-14-14-9-4.500Q-17-4-22 0ZM-5-28.500Q-7.500-15-4-4.800Q0-5 4-4.800Q7.500-15 5-28.500Q0-29.500-5-28.500ZM22 0Q25-11 19-21.500L11-25.500Q14-14 9-4.500Q17-4 22 0Z',
    '#f0b061'
  ) +
  line(
    'M-26-12.500Q-24-17-21-19M-9-24.500Q-5-26.500-2-26.800M11-23.500Q15-22 17-20.500',
    '#ffe0a3',
    1.8,
    0.85
  ) +
  line(
    'M-22 0Q-25-11-19-21.500M-9-4.500Q-14-14-11-25.500M9-4.500Q14-14 11-25.500M22 0Q25-11 19-21.500',
    '#a85f22',
    1,
    0.6
  );

/** A round loaf, 60 wide and 34 tall on (0, 0). */
const LOAF =
  area('M-30-6Q-31-32 0-34Q31-32 30-6Q30 0 24 0H-24Q-30 0-30-6Z', '#cf8a45') +
  area('M8-33.500Q31-31 30-6Q30 0 24 0H14Q26-12 8-33.500Z', '#9a5c26', 0.4) +
  line('M-16-27Q-10-18-15-8M-3-31Q4-20 0-7M11-30Q19-20 15-8', '#f8dca8', 4, 0.9) +
  line('M-24-14Q-22-21-18-24', '#ffe9c4', 2, 0.7);

/** A basket with long loaves in it, 60 wide and 92 tall on (0, 0). */
const BAGUETTES =
  [
    [-14, -13, 0],
    [0, 3, 6],
    [13, 14, 2],
  ]
    .map(
      ([x, a, y]) =>
        `<g transform="translate(${x} ${-24 - y}) rotate(${a})">${area('M-7 10V-52Q-7-62 0-62T7-52V10Z', '#d9964d')}${area('M2-62Q7-61 7-52V10H3Z', '#a8662b', 0.5)}${line('M-5-44L5-50M-5-32L5-38M-5-20L5-26M-5-8L5-14', '#f8dca8', 2.8)}</g>`
    )
    .join('') +
  area('M-26-34H26L21 0H-21Z', '#d9a861') +
  line('M-25-26H25M-24-18H24M-23-10H23', '#a87434', 1.6) +
  line('M-18-33L-15-1M-9-33L-7.500-1M0-33V-1M9-33L7.500-1M18-33L15-1', '#f0cf94', 1.6) +
  line('M-27-34H27', '#8f5f28', 4);

/** A glass jar of sweets, 44 wide and 74 tall on (0, 0). */
const jarOf = (colours) => {
  let balls = '';
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 4 - (j % 2) + 0; i++)
      balls +=
        oval(-13.5 + i * 9 + (j % 2) * 4.5, -7 - j * 8, 5, colours[(i * 2 + j) % colours.length]) +
        oval(-15 + i * 9 + (j % 2) * 4.5, -9 - j * 8, 1.3, '#fff', 1.3, 0.7);
  return (
    area('M-20-4V-46Q-20-54-12-56H12Q20-54 20-46V-4Q20 0 15 0H-15Q-20 0-20-4Z', '#ffffff', 0.55) +
    balls +
    area('M-16-10V-46Q-16-50-12-52H-9V-10Z', '#fff', 0.45) +
    `<path d="M-20-4V-46Q-20-54-12-56H12Q20-54 20-46V-4Q20 0 15 0H-15Q-20 0-20-4Z" style="stroke:#a9c9c2;stroke-width:1.600"/>` +
    block(-14, -63, 28, 8, BERRY, 2) +
    block(-14, -63, 28, 3, '#f7a3b9', 1.5) +
    oval(0, -66, 4.5, BERRY, 3.5)
  );
};

/** A pyramid of macarons on a stand, 84 wide and 92 tall on (0, 0). */
const MACARON_TOWER = (() => {
  const tones = [PINK, PISTACHIO, LEMON, BLUE, '#f3b48a', '#c9a2e0'];
  let h =
    area('M-4-10H4L9 0H-9Z', '#dfeef0') +
    oval(0, -11, 41, '#f7fdfd', 5) +
    oval(0, -10, 41, '#b9d3d3', 4, 0.5);
  let n = 0;
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 5 - j; i++) {
      // (they lean on each other)
      h += macaron(
        tones[(n * 5 + j) % 6],
        (i - (4 - j) / 2) * 15.5,
        -12 - j * 12.5,
        ((i * 7 + j * 3) % 5) - 2
      );
      n++;
    }
  return h + put(STRAWBERRY, 0, -84, 0.8);
})();

// Each: what its side is like (a strip 60 long that repeats, 40 tall, its bottom at y = 0), its icing, and what's on top.
function drips(c, y, n = 4) {
  // icing that has run down, over a strip 60 long
  const s = 60 / n;
  let d = `M-60 ${y - 6}V${y}`;
  for (let i = 0; i < n * 3; i++) {
    const long = [9, 15, 6, 12][(i % 4) % n];
    d += `q0 ${long} ${fx(s * 0.3)} ${long}t${fx(s * 0.3)} ${-long}q${fx(s * 0.2)} -4 ${fx(s * 0.4)} 0`;
  }
  return area(`${d}V${y - 6}Z`, c);
}

/** The same thing at each of the places in `list` ([x, y, size]), three times over, 60 apart, so that a strip of it repeats. */
function round60(art, list) {
  return [-60, 0, 60].map((far) => list.map(([x, y, k]) => put(art, x + far, y, k)).join('')).join('');
}

const CAKES = {
  strawberry: {
    side: CREAM,
    band1:
      block(-60, -23, 180, 6, PINK) +
      drips(PINK, -36) +
      round60(STRAWBERRY, [
        [7, -9, 0.62],
        [27, -9, 0.62],
        [47, -9, 0.62],
      ]),
    icing: PINK,
    top:
      [-26, -9, 9, 26]
        .map((x, i) => put(ROSETTE('#fff', '#ffe9ee', '#e5a5b5'), x, i % 3 ? -45 : -42, 0.62))
        .join('') +
      put(STRAWBERRY, -17, -51, 1) +
      put(STRAWBERRY, 0, -54, 1.15) +
      put(STRAWBERRY, 18, -51, 1),
  },
  pistachio: {
    side: PISTACHIO,
    band1:
      round60(oval(0, 0, 5, CREAM), [
        [0, -4, 1],
        [10, -4, 1],
        [20, -4, 1],
        [30, -4, 1],
        [40, -4, 1],
        [50, -4, 1],
      ]) +
      drips(CREAM, -36) +
      round60(
        area(
          'M0 5C-5 1-6-1.500-6-3.500C-6-7-1.500-7.500 0-4.500C1.500-7.500 6-7 6-3.500C6-1.500 5 1 0 5Z',
          BERRY
        ),
        [
          [15, -15, 0.8],
          [45, -15, 0.8],
        ]
      ),
    icing: CREAM,
    top:
      [-24, -8, 8, 24]
        .map((x, i) => put(ROSETTE('#eaf5d3', '#cfe3a8', '#8fb35f'), x, i % 3 ? -46 : -42, 0.66))
        .join('') +
      put(CHERRY, -16, -53, 0.9) +
      put(CHERRY, 0, -56, 1) +
      put(CHERRY, 16, -53, 0.9),
  },
  chocolate: {
    side: '#8f5a40',
    band1:
      block(-60, -22, 180, 5, '#f3d9b4') +
      drips('#5a3224', -36) +
      round60(line('M0-6V6M-6 0H6', LEMON, 2.6), [
        [10, -9, 0.7],
        [30, -9, 0.7],
        [50, -9, 0.7],
      ]),
    icing: '#5a3224',
    top:
      [-24, 0, 24].map((x) => put(ROSETTE('#fff', '#f6e4cf', '#c9a584'), x, -44, 0.72)).join('') +
      line('M-14-52L-8-66M10-50L16-68', '#f3d9b4', 3.4) +
      line('M-13.500-54L-12-57.500M-10.500-60L-9-64M10.800-53L12-57M13.800-61.500L15-65.500', COCOA, 3.4) +
      put(oval(0, 0, 6, BLUE) + oval(-2, -2, 1.7, '#fff', 1.7, 0.7), 0, -53, 1),
  },
  lemon: {
    side: '#fff0c2',
    band1:
      drips(LEMON, -36) +
      round60(oval(0, 0, 4.2, BLUE) + oval(-1.3, -1.4, 1.2, '#fff', 1.2, 0.7), [
        [6, -7, 1],
        [17, -11, 0.85],
        [28, -7, 1],
        [39, -11, 0.85],
        [50, -7, 1],
      ]),
    icing: LEMON,
    top:
      [-25, -8, 9, 25]
        .map((x, i) => put(ROSETTE('#fff', '#fff3d0', '#e0bd6a'), x, i % 3 ? -45 : -42, 0.62))
        .join('') +
      put(
        oval(0, 0, 10, '#f2b93a') +
          oval(0, 0, 8.3, '#fff6d6') +
          line('M0 0V-7M0 0L6-3.500M0 0L6 3.500M0 0V7M0 0L-6 3.500M0 0L-6-3.500', '#f2b93a', 1.5),
        1,
        -55,
        0.95
      ),
  },
};

/** A cake that turns on its stand, its foot at (x, y), `k` px to a unit: 92 units wide and 110 tall. Returns [what's behind its side, its side, what's in front]. */
function turningCake(kind, x, y, k, secs) {
  const c = CAKES[kind];
  const low = 26; // how high the stand's plate is
  const back =
    area('M-5-22H5L7-6L16 0H-16L-7-6Z', '#eef8f8') +
    area('M1-22H5L7-6L16 0H6Q4-8 1-22Z', '#a9c6c9', 0.6) +
    oval(0, -low, 46, '#a9c6c9', 6) +
    oval(0, -low - 1.5, 46, '#f7fdfd', 5.5) +
    oval(0, -low - 1, 35, '#8fb0b4', 4, 0.4);
  const W1 = 68;
  const side = `<div class="bakery-kside" style="left:${fx(x - (W1 / 2) * k)}px;top:${fx(y - (low + 41) * k)}px;width:${fx(W1 * k)}px;height:${fx(43 * k)}px;background:${c.side}">${sprite('bakery-kturns', 0, 0, W1 * k, 43 * k, `-4 -41 ${W1} 43`, c.band1, { '--dx': `${fx(-60 * k)}px`, '--d': `${secs}s` })}</div>`;
  const front = `<g transform="translate(0 ${-low})">${block(-W1 / 2, -41, W1, 43, 'url(#bakery-kround)')}${oval(0, -41, W1 / 2, c.icing, 6.5)}${oval(-4, -42.5, W1 / 2 - 8, '#fff', 3.5, 0.22)}${c.top}</g>`;
  return [
    put(back, x, y, k),
    side,
    sprite('', x - 50 * k, y - 112 * k, 100 * k, 116 * k, '-50 -112 100 116', front),
  ];
}

/** Where things are: `awn`, how far down the awning comes; `boards`, the shelves; `table`, the edge of the table; and the big cake: its middle and radius. */
function bakeryPlan(W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const [cx, cy, q] = letterSpot(W, H);
  const boards = (wide ? [0.345, 0.56] : [0.247, 0.362, 0.478]).map((y) => y * H);
  return {
    W,
    H,
    M,
    wide,
    cx,
    cy,
    q,
    R: q * 1.24,
    awn: H * (wide ? 0.125 : 0.098),
    boards,
    table: H * (wide ? 0.665 : 0.545),
  };
}

/** The awning: stripes, a shadow under it, and scallops along its edge, 12 of them with a letter each. */
function awning({ W, H, M, awn }) {
  const n = 12;
  const w = W / n;
  const drop = Math.min(w * 0.95, awn * 0.62);
  const y0 = awn - drop * 0.35;
  let h = area(`M0 ${fx(y0)}H${W}V${fx(awn + drop * 1.4)}H0Z`, 'url(#bakery-kunder)');
  h += block(0, 0, W, y0, '#7fae6f');
  for (let i = 0; i < n; i++) {
    const c = i % 2 ? CREAM : '#ee6f92';
    const out = (x) => W / 2 + (x - W / 2) * 0.9; // (it slopes away from us toward the wall)
    h += area(
      `M${fx(out(i * w))} -4L${fx(i * w)} ${fx(y0)}H${fx((i + 1) * w + 0.6)}L${fx(out((i + 1) * w) + 0.6)} -4Z`,
      c
    );
  }
  h += block(0, 0, W, y0, 'url(#bakery-kawn)');
  for (let i = 0; i < n; i++) {
    const [c, ink] = i % 2 ? ['#fffdf6', BERRY] : ['#e55a82', '#fffdf6'];
    h += area(
      `M${fx(i * w)} ${fx(y0)}H${fx((i + 1) * w)}V${fx(y0 + drop * 0.42)}A${fx(w / 2)} ${fx(drop * 0.58)} 0 0 1 ${fx(i * w)} ${fx(y0 + drop * 0.42)}Z`,
      c
    );
    h += line(
      `M${fx(i * w)} ${fx(y0 + drop * 0.42)}A${fx(w / 2)} ${fx(drop * 0.58)} 0 0 0 ${fx((i + 1) * w)} ${fx(y0 + drop * 0.42)}`,
      mix(c, '#7a2f48', 0.3),
      Math.max(1, M * 0.003)
    );
    h += put(
      line(LETTERS['LETTERSPHERE'[i]], ink, 4.4),
      (i + 0.5) * w,
      y0 + drop * 0.42,
      Math.min(w, drop) / 46
    );
  }
  return h + block(0, y0 - 1.5, W, 3, '#b83a60', 0, 0.55);
}

/** The shop behind the glass: its wall, the shelves, and what stands on them that doesn't move. `goods`: [what, where across, which shelf, how big]. */
function shopWall(p, goods) {
  const { W, H, M, wide, boards, table, awn } = p;
  let h = block(0, 0, W, table + 4, 'url(#bakery-kwall)');
  // paper with a small pattern, and light from the left
  const step = M * 0.085;
  let dots = '';
  let sprigs = '';
  for (let j = 0; j * step * 0.6 < table; j++)
    for (let i = 0; i * step < W + step; i++) {
      const [x, y] = [(i + (j % 2) / 2) * step, j * step * 0.6];
      if ((i + j) % 2) dots += `M${fx(x)} ${fx(y)}h.01`;
      else
        sprigs += `M${fx(x)} ${fx(y + step * 0.08)}v${fx(-step * 0.14)}m0 ${fx(step * 0.07)}l${fx(-step * 0.06)} ${fx(-step * 0.06)}m${fx(step * 0.06)} ${fx(step * 0.06)}l${fx(step * 0.06)} ${fx(-step * 0.06)}`;
    }
  h += line(dots, '#f5b3c3', step * 0.075, 0.8) + line(sprigs, '#a9cf8f', step * 0.028, 0.9);
  // the shelves: painted boards on brackets, each with its shadow and a paper lace edge
  const t = M * 0.022;
  for (const y of boards) {
    h +=
      block(0, y + t, W, M * 0.05, 'url(#bakery-kshelf)') +
      block(0, y, W, t, '#fffdf6') +
      block(0, y + t * 0.72, W, t * 0.36, '#c9d9b0');
    const n = Math.round(W / (M * 0.07));
    let lace = `M0 ${fx(y + t)}`;
    for (let i = 0; i < n; i++) lace += `a${fx(W / n / 2)} ${fx(M * 0.026)} 0 0 0 ${fx(W / n)} 0`;
    h +=
      area(`${lace}Z`, '#fffdf6') +
      line(
        Array.from({ length: n }, (_, i) => `M${fx(((i + 0.5) * W) / n)} ${fx(y + t + M * 0.011)}h.01`).join(
          ''
        ),
        '#f5b3c3',
        M * 0.008
      );
  }
  const ART = {
    loaf: LOAF,
    baguettes: BAGUETTES,
    macarons: MACARON_TOWER,
    jar1: jarOf([PINK, '#fff', BERRY]),
    jar2: jarOf([LEMON, BLUE, PISTACHIO, PINK]),
    cup1: cupcake('#ffd3de', PISTACHIO),
    cup2: cupcake('#fffaf0', PINK, STRAWBERRY),
    cup3: cupcake('#d9ebb8', LEMON),
    cup4: cupcake('#7a4a35', '#f3d9b4'),
    croissant: CROISSANT,
  };
  for (const [what, x, shelf, k] of goods)
    if (ART[what])
      h +=
        oval(x * W, boards[shelf], 30 * k, '#5a4a3a', 3 * k, 0.16) + put(ART[what], x * W, boards[shelf], k);
  return h;
}

/** The painted frame of the window, and light that slides over the glass. */
function windowFrame({ W, H, M, wide, awn, table }) {
  const w = M * (wide ? 0.03 : 0.028);
  let h = '';
  for (const x of [0, W]) {
    const a = x ? W - w : 0;
    h +=
      block(a, awn * 0.6, w, table - awn * 0.6, '#8fbf7f') +
      block(x ? a : a + w * 0.72, awn * 0.6, w * 0.28, table - awn * 0.6, '#5f8f55') +
      block(x ? a + w * 0.72 : a, awn * 0.6, w * 0.2, table - awn * 0.6, '#c3e0b3');
  }
  for (const [x, k] of wide
    ? [
        [0.1, 1],
        [0.16, 0.35],
        [0.5, 0.8],
        [0.545, 0.3],
      ]
    : [
        [0.3, 1],
        [0.44, 0.34],
      ])
    h += poly(
      [
        [W * x + H * 0.12, awn],
        [W * x + H * (0.12 + 0.06 * k), awn],
        [W * x + H * (-0.08 + 0.06 * k), table],
        [W * x - H * 0.08, table],
      ],
      'fill:#fff;fill-opacity:.2'
    );
  return h;
}

/** The table: a cloth with a check, seen from above more the nearer it is, and its lace edge at the back. */
function tableTop({ W, H, M, table }) {
  let h = block(0, table, W, H - table, '#fffaf0');
  const eye = table - (H - table) * 0.9; // where its lines run to
  const rows = 9;
  /** How far down the edge between two rows of the check is. */
  const rowAt = (i) => eye + (table - eye) / (1 - (i / rows) * (1 - (table - eye) / (H - eye)));
  const across = M * 0.16;
  let bands = '';
  for (let i = 0; i < rows; i += 2) bands += `M0 ${fx(rowAt(i))}H${W}V${fx(rowAt(i + 1))}H0Z`;
  let ways = '';
  const [k0, k1] = [(table - eye) / (H - eye), 1];
  const n = Math.ceil(W / 2 / (across * k0)) + 1;
  for (let j = -n; j < n; j++)
    if (j & 1)
      ways += `M${fx(W / 2 + j * across * k0)} ${fx(table)}H${fx(W / 2 + (j + 1) * across * k0)}L${fx(W / 2 + (j + 1) * across * k1)} ${H}H${fx(W / 2 + j * across * k1)}Z`;
  h += area(bands, '#bcd89a', 0.5) + area(ways, '#bcd89a', 0.5);
  h += block(0, table, W, H * 0.012, 'url(#bakery-kshelf)');
  return (
    h +
    block(0, table - M * 0.012, W, M * 0.016, '#fffdf6') +
    block(0, table + M * 0.003, W, M * 0.004, '#c9b79a', 0, 0.6)
  );
}

/** The big cake from above, without its rosettes: its plate, a side with icing running down, and its top with a pattern in it. */
function bigCake({ cx, cy, R, M }) {
  const deep = R * 0.2; // how much of its side shows
  let h = oval(cx, cy + deep * 1.35, R * 1.13, '#6a5a3a', R * 1.08, 0.2);
  h +=
    oval(cx, cy + deep * 1.15, R * 1.1, '#a9c6c9', R * 1.05) +
    oval(cx, cy + deep, R * 1.1, '#f7fdfd', R * 1.05) +
    oval(cx, cy + deep, R * 1.05, '#d9e9ea', R);
  // its side
  h += area(
    `M${fx(cx - R)} ${fx(cy)}V${fx(cy + deep * 0.9)}A${fx(R)} ${fx(R * 0.97)} 0 0 0 ${fx(cx + R)} ${fx(cy + deep * 0.9)}V${fx(cy)}Z`,
    '#fff0dc'
  );
  h += line(
    `M${fx(cx - R)} ${fx(cy + deep * 0.5)}A${fx(R)} ${fx(R * 0.97)} 0 0 0 ${fx(cx + R)} ${fx(cy + deep * 0.5)}`,
    BERRY,
    deep * 0.17,
    0.8
  );
  // icing that ran over its edge
  let run = `M${fx(cx - R)} ${fx(cy)}`;
  const n = 30;
  for (let i = 0; i <= n; i++) {
    const a = Math.PI - (i / n) * Math.PI;
    const long = deep * [0.3, 0.62, 0.42, 0.75, 0.34, 0.55][i % 6];
    const [x, y] = [cx + Math.cos(a) * R, cy + Math.sin(a) * R * 0.97];
    const b = Math.PI - ((i + 0.5) / n) * Math.PI;
    const [x1, y1] = [cx + Math.cos(b) * R, cy + Math.sin(b) * R * 0.97];
    if (i === n) break;
    const s = (R * Math.PI) / n;
    run += `L${fx(x)} ${fx(y + deep * 0.1)}C${fx(x)} ${fx(y1 + long)} ${fx(x1 - s * 0.05)} ${fx(y1 + long * 1.25)} ${fx(x1 + s * 0.12)} ${fx(y1 + long * 0.8)}`;
  }
  h += area(`${run}L${fx(cx + R)} ${fx(cy)}Z`, '#ffc3d1');
  // its top: pink icing, smoothed round and round
  h += oval(cx, cy, R, '#ffd3de', R * 0.99) + oval(cx, cy, R * 0.985, '#ffdfe7', R * 0.975);
  for (const [k, o] of [
    [0.8, 0.5],
    [0.66, 0.4],
    [0.52, 0.5],
    [0.38, 0.4],
    [0.24, 0.5],
  ])
    h += `<circle cx="${fx(cx)}" cy="${fx(cy)}" r="${fx(R * k)}" style="stroke:#fff;stroke-width:${fx(R * 0.03)};stroke-opacity:${o}"/><circle cx="${fx(cx)}" cy="${fx(cy + R * 0.018)}" r="${fx(R * k)}" style="stroke:#f3a7ba;stroke-width:${fx(R * 0.01)};stroke-opacity:${o}"/>`;
  // a flower of piped lines in the middle
  h += put(
    Array.from(
      { length: 8 },
      (_, i) =>
        `<g transform="rotate(${i * 45})">${line('M0-8C-14-20-12-40 0-48C12-40 14-20 0-8Z', '#fff', 4) + oval(0, -58, 3.6, i % 2 ? PISTACHIO : BERRY)}</g>`
    ).join('') + put(STRAWBERRY, 0, 0, 1.05),
    cx,
    cy,
    (R * 0.55) / 60
  );
  return h;
}

/** The mouse that pipes, 40 tall with its feet at (0, 0), walking to the right; it holds the bag in front of it, the nozzle down. */
const PIPER =
  line('M-7-5C-15-4-16-12-13-14', '#d98f92', 1.8) +
  area('M-8 0Q-10-14-5-19H4Q9-14 8 0Q0 2-8 0Z', '#6f86d6') +
  area('M1-19H4Q9-14 8 0Q6 .8 4 1Q6-9 1-19Z', '#4a5cab', 0.6) +
  area('M-5-15H5L6-1H-6Z', '#fffdf6') +
  area('M-3-8H3V-4Q0-2.500-3-4Z', '#ffd3de') +
  oval(-4, 0.5, 3.6, '#e59a9a', 1.8) +
  oval(4, 0.5, 3.6, '#e59a9a', 1.8) +
  // the bag, with a nozzle
  area('M6-19Q15-24 21-16Q19-8 13.500-1H10.500Q8-10 6-19Z', '#fffdf6') +
  area('M15-21Q19-20 21-16Q19-8 13.500-1H12Q17-11 15-21Z', '#e2cfc4') +
  area('M6-19Q15-24 21-16L19-13Q13-19 7.300-14.500Z', BERRY) +
  area('M10.200-3H14L13 2H11.200Z', '#7f97a1') +
  line('M2-14Q8-8 11-11M5-16Q11-19 15-14', '#6f86d6', 3.6) +
  oval(11.7, -10.7, 2.3, '#e59a9a') +
  oval(15.6, -13.7, 2.3, '#e59a9a') +
  put(HEADS.mouse, 0, -18, 1.35) +
  // a tall hat
  area(
    'M-5.800-27.500Q-11-35-4.500-37.500Q0-43 5-38.500Q12-37 6.500-27.500Q0-29.500-5.800-27.500Z',
    '#e2cfc4'
  ) +
  area('M-5.500-28Q-10-34.500-4-36.500Q0-41.500 4-37.500Q9.500-36.500 5-28.500Q0-30-5.500-28Z', '#fffdf6') +
  line('M-5.300-27.600Q0-29.600 6-27.600', BERRY, 2.2);

const ROUND = 48;

/**
 * The big cake's ring of rosettes: pink ones, and white ones that the mouse pipes over them, and that go again
 * in the next round. The mouse goes round with its bag. (cx, cy) is the cake's middle, q the letter wheel's radius.
 */
function pipedRing({ cx, cy, q, wide }) {
  let h = '';
  const n = 26;
  const far = q * 1.125;
  const size = ((Math.PI * 2 * far) / n) * 1.12;
  /** Where rosette `i` is, starting at the top and going round clockwise. */
  const spot = (i) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    return [cx + Math.cos(a) * far, cy + Math.sin(a) * far];
  };
  let ring1 = '';
  for (let i = 0; i < n; i++) ring1 += put(ROSETTE('#ffc0d0', '#f58ca8', '#c94f76'), ...spot(i), size / 24);
  const box1 = [cx - far - size, cy - far - size, (far + size) * 2, (far + size) * 2];
  h += sprite('', ...box1, box1.map(fx).join(' '), ring1);
  const at0 = 0.31; // how far round the mouse is when the scene begins
  for (let i = 0; i < n; i++) {
    const [x, y] = spot(i);
    // (in the first of its two rounds the mouse makes it, and in the second it's gone when it gets there)
    const since = (at0 - i / n + 2) % 2;
    h += sprite(
      `bakery-kpiped${since < 1 ? ' bakery-kmade' : ''}`,
      x - size * 0.56,
      y - size * 0.56,
      size * 1.12,
      size * 1.12,
      '-13.400 -13.400 26.900 26.900',
      ROSETTE('#ffffff', '#fff3e6', '#dcb9a4'),
      { '--d': `${ROUND * 2}s`, '--delay': `${fx(-since * ROUND)}s` }
    );
  }
  // ---- the mouse goes round, always upright
  const mk = (q * (wide ? 0.44 : 0.5)) / 40;
  const [mx, my] = [cx, cy - far];
  h += el(
    'bakery-kround',
    {
      left: `${fx(cx)}px`,
      top: `${fx(cy)}px`,
      '--d': `${ROUND}s`,
      '--delay': `${fx(-at0 * ROUND)}s`,
      '--rest': deg(at0 * 360),
    },
    el(
      'bakery-kupright',
      {
        left: `${fx(mx - cx)}px`,
        top: `${fx(my - cy)}px`,
        '--d': `${ROUND}s`,
        '--delay': `${fx(-at0 * ROUND)}s`,
        '--rest': deg(-at0 * 360),
      },
      el(
        'bakery-kfaces',
        { '--d': `${ROUND}s`, '--delay': `${fx(-at0 * ROUND)}s` },
        sprite('bakery-kpipes', -24 * mk, -44 * mk, 48 * mk, 48 * mk, '-24 -44 48 48', PIPER)
      )
    )
  );
  return h;
}

/** One layer of the tower, `w` wide and `t` thick on (0, 0), with cream that comes out under it. */
const tier = (w, t, cake, icing, dots) => {
  let run = `M${fx(-w / 2 - 1)} ${fx(-t)}`;
  const n = Math.max(5, Math.round(w / 15));
  const s = (w + 2) / n;
  for (let i = 0; i < n; i++)
    run += `v${fx(t * 0.1)}q0 ${fx(t * [0.3, 0.52, 0.22, 0.42][i % 4])} ${fx(s / 2)} ${fx(t * [0.3, 0.52, 0.22, 0.42][i % 4])}t${fx(s / 2)} ${fx(-t * [0.3, 0.52, 0.22, 0.42][i % 4])}v${fx(-t * 0.1)}`;
  return (
    block(-w / 2, -t, w, t, cake, 5) +
    block(-w / 2, -t * 0.42, w, t * 0.13, CREAM, 0, 0.9) +
    block(-w / 2, -t, w, t, 'url(#bakery-kround)', 5) +
    area(`${run}Z`, icing) +
    line(
      Array.from({ length: n }, (_, i) => `M${fx(-w / 2 + (i + 0.5) * s)} ${fx(-t * 0.16)}h.01`).join(''),
      dots,
      t * 0.15
    ) +
    oval(0, -t, w / 2 + 1, icing, 5) +
    oval(-w * 0.08, -t - 1.2, w * 0.36, '#fff', 2.4, 0.35)
  );
};

// the tower's layers, from the lowest up: [cake, icing, dots]
const TIERS = [
  [PINK, CREAM, BERRY],
  ['#8f5a40', '#ffc3d1', '#fff'],
  [PISTACHIO, CREAM, BERRY],
  ['#fff0c2', LEMON, BLUE],
  [PINK, '#7a4a35', LEMON],
  [BLUE, CREAM, PINK],
  ['#fff0dc', '#ee6f92', '#fff'],
];

/** The tower, its foot at (cx, foot), `k` px to a unit (it's 150 wide and 250 tall): its layers drop one after the other, and it sways. M sets how far. */
function cakeTower(cx, foot, k, M) {
  let h = '';
  let y = foot;
  TIERS.forEach(([cake, icing, dots], i) => {
    // (one layer)
    const [w, t] = [150 - i * 15, 31 - i * 0.8];
    const at = 0.25 + i * 0.24;
    // (it's moved about the tower's foot, but its box is no bigger than it is, for the phone's sake)
    const [wide, tall] = [(w + 16) * k, (t + 12) * k];
    const top = y - (t + 10) * k;
    h += el(
      'bakery-ksways',
      {
        left: `${fx(cx - wide / 2)}px`,
        top: `${fx(top)}px`,
        width: `${fx(wide)}px`,
        height: `${fx(tall)}px`,
        'transform-origin': `50% ${fx(foot - top)}px`,
        '--sway': `${fx(M * 0.0011 * i ** 1.9)}px`,
        '--tilt': deg(0.32 * i),
      },
      sprite(
        'bakery-kdrops',
        0,
        0,
        wide,
        tall,
        `${fx(-w / 2 - 8)} ${fx(-t - 10)} ${fx(w + 16)} ${fx(t + 12)}`,
        tier(w, t, cake, icing, dots),
        { '--from': `${fx(-(y + 40 * k))}px`, '--t': `${fx(at)}s` }
      )
    );
    y -= t * k;
  });
  h += el(
    'bakery-ksways',
    {
      left: `${fx(cx - 24 * k)}px`,
      top: `${fx(y - 38 * k)}px`,
      width: `${fx(48 * k)}px`,
      height: `${fx(44 * k)}px`,
      'transform-origin': `50% ${fx(foot - y + 38 * k)}px`,
      '--sway': `${fx(M * 0.0011 * 7 ** 1.9)}px`,
      '--tilt': deg(2.4),
    },
    sprite(
      'bakery-kdrops',
      0,
      0,
      48 * k,
      44 * k,
      '-24 -38 48 44',
      put(ROSETTE('#fff', '#fff3e6', '#dcb9a4'), 0, -4, 1.3) + put(CHERRY, 0, -17, 1.8),
      { '--from': `${fx(-(y + 60 * k))}px`, '--t': '2.05s' }
    )
  );
  return h;
}

const BAKERY_PAINT =
  lin('bakery-kwall', [
    [0, '#e4f0d4'],
    [1, '#f8f8e6'],
  ]) +
  lin('bakery-kshelf', [
    [0, '#5a6a3a', 0.24],
    [1, '#5a6a3a', 0],
  ]) +
  lin('bakery-kunder', [
    [0, '#5a4a3a', 0.3],
    [1, '#5a4a3a', 0],
  ]) +
  lin('bakery-kawn', [
    [0, '#7a2f48', 0.2],
    [0.7, '#7a2f48', 0],
  ]) +
  // what makes a cake look round
  lin(
    'bakery-kround',
    [
      [0, '#6a2f3f', 0.34],
      [0.16, '#6a2f3f', 0.06],
      [0.3, '#fff', 0.2],
      [0.46, '#fff', 0],
      [0.7, '#6a2f3f', 0.03],
      [1, '#6a2f3f', 0.42],
    ],
    [0, 0, 1, 0]
  );

/** How solid a shape is, as a bit of CSS (nothing when it's fully solid). */
function see(name, o) {
  return o < 1 ? `;${name}-opacity:${o}` : '';
}

/** A filled shape. `o`: how solid (0 to 1). */
function area(d, colour, o = 1) {
  return `<path d="${d}" style="fill:${colour}${see('fill', o)}"/>`;
}

/** A line `w` thick, round at its ends. o: how strong. */
function line(d, colour, w, o = 1) {
  return `<path d="${d}" style="stroke:${colour};stroke-width:${fx(w)};stroke-linecap:round;stroke-linejoin:round${see('stroke', o)}"/>`;
}

/** A box, its corners rounded by `q`. o: how strong. */
function block(x, y, w, h, colour, q = 0, o = 1) {
  return `<rect x="${fx(x)}" y="${fx(y)}" width="${fx(w)}" height="${fx(h)}"${q ? ` rx="${fx(q)}"` : ''} style="fill:${colour}${see('fill', o)}"/>`;
}

/** An oval (a circle if `ry` is left out). o: how strong. */
function oval(x, y, rx, colour, ry = rx, o = 1) {
  return `<ellipse cx="${fx(x)}" cy="${fx(y)}" rx="${fx(rx)}" ry="${fx(ry)}" style="fill:${colour}${see('fill', o)}"/>`;
}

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
function ring(cx, cy, rx, ry, turn = 0) {
  const x = rx * Math.cos((turn * Math.PI) / 180);
  const y = rx * Math.sin((turn * Math.PI) / 180);
  const arc = `A${fx(rx)} ${fx(ry)} ${fx(turn)} 1 1 `;
  return `M${fx(cx - x)} ${fx(cy - y)}${arc}${fx(cx + x)} ${fx(cy + y)}${arc}${fx(cx - x)} ${fx(cy - y)}Z`;
}
/**
 * A <div> of a scene, as HTML (bakery.css places it absolutely). `cls`: its classes;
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
const screen = (inner, cls = 'bakery-full') =>
  `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;
/** SVG drawn in its own units, put at (x, y) and scaled by s (sx, sy to stretch or flip). */
function put(inner, x, y, sx, sy = sx) {
  return `<g transform="translate(${fx(x)} ${fx(y)}) scale(${+sx.toFixed(4)} ${+sy.toFixed(4)})">${inner}</g>`;
}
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
/**
 * The letters of the game's name, each a line about the middle of its place, 16 wide and 22 tall: for
 * a scene that has LETTERSPHERE on something (an arch, a lamp).
 */
const LETTERS = {
  L: 'M-5-10V10H6',
  E: 'M6-10H-5V10H6M-5 0H4',
  T: 'M-7-10H7M0-10V10',
  R: 'M-5 10V-10H1A5.6 5.6 0 0 1 1 1.2H-5M1 1.2L7 10',
  S: 'M6-7C4-11.6-6-11.6-6-5C-6 1 6-1 6 5.4C6 11.6-5 11.6-7 6.4',
  P: 'M-5 10V-10H1.6A6 6 0 0 1 1.6 2H-5',
  H: 'M-6-10V10M6-10V10M-6 0H6',
};
/**
 * A colour gradient for <defs>, from (x1, y1) to (x2, y2) in parts of the
 * shape: straight down it, unless told otherwise. stops: [offset 0-1, colour,
 * opacity (1 if left out)] each.
 */
function lin(id, stops, [x1, y1, x2, y2] = [0, 0, 0, 1]) {
  return `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${gradientStops(stops)}</linearGradient>`;
}
/** The stops of a gradient: [offset, colour, opacity] each. */
function gradientStops(stops) {
  return stops
    .map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}"${a < 1 ? ` stop-opacity="${a}"` : ''}/>`)
    .join('');
}
/** An SVG that shows nothing itself: it holds the gradients (and clip paths) a design's other pictures use. */
const defs = (inner) => `<svg style="position:absolute;width:0;height:0"><defs>${inner}</defs></svg>`;
/** A closed shape through `pts` ([x, y] each), as an SVG polygon. */
const poly = (pts, style) =>
  `<polygon points="${pts.map(([x, y]) => `${fx(x)},${fx(y)}`).join(' ')}" style="${style}"/>`;
/**
 * Where the letter wheel is in a level, near enough (the game's --wheel says how big it is), for a scene
 * that has something round it: [the middle of it, across and down, and half as wide as it is].
 */
function letterSpot(W, H) {
  /** `n`, but no less than `a` and no more than `b`. */
  const clamp = (a, n, b) => Math.min(Math.max(a, n), b);
  if (W < H * 1.2) {
    const q = clamp(140, Math.min(W * 0.8, H * (H > 700 ? 0.38 : 0.36)), 380) / 2;
    return [W / 2, H - (H > 700 ? 22 : 17) - q, q];
  }
  if (H <= 500) {
    const q = clamp(130, Math.min(W * 0.46, H - 120), 460) / 2;
    return [W - 14 - q, H - 19 - q, q];
  }
  const q = clamp(140, Math.min(W * 0.4, H - 190), 420) / 2;
  return [(W + Math.min(W, 1280)) / 2 - q - 82, H / 2 + 66, q];
}
/** An SVG in the scene's own pixels, but only its part from `top` down to `bottom`: the phone needn't keep a picture of the rest. */
const strip = (W, H, inner, top, bottom = H) => {
  const y = Math.max(0, Math.floor(top));
  const h = Math.ceil(bottom) - y;
  return `<svg style="position:absolute;left:0;top:${y}px;width:100%;height:${h}px" viewBox="0 ${y} ${fx(W)} ${h}" preserveAspectRatio="none">${inner}</svg>`;
};
/**
 * A still part of a scene (one element, such as `strip` and `screen` give), in a layer of its own from the
 * start: for the first one after a place where a win puts its pieces. Otherwise it shares a layer with what's under it, until those pieces
 * come between them: then it gets a new one, and a phone may show a frame before it has painted that, with
 * the part gone.
 */
const stays = (part) =>
  part.replace(
    /^<(\w+)(?: class="([^"]*)")?/,
    (_, tag, cls) => `<${tag} class="${cls ? `${cls} ` : ''}bakery-stays"`
  );

/** A box with the colours that shade the drawings in it. */
const painted = (w, h, inside, cls) => box(w, h, defs(BAKERY_PAINT) + inside, cls);
/** Something that doesn't move, drawn on (0, 0) and `wide` x `tall` units with some room, standing `foot` of the way down a box `size` px across, with `more` over it. */
function onItsOwn(size, art, [wide, tall], foot = 0.94, more = '') {
  const k = (size * 0.94) / Math.max(wide, tall);
  return painted(
    size,
    size,
    screen(
      oval(size / 2, size * foot, wide * 0.4 * k, '#5a4a3a', 3.4 * k, 0.16) +
        put(art, size / 2, size * foot, k)
    ) + more
  );
}
/** Wisps of steam over something `size` px across. */
const steamOver = (size) =>
  [0, 1]
    // (one wisp)
    .map((i) =>
      sprite(
        'bakery-steam',
        size * 0.3,
        size * 0.02,
        size * 0.4,
        size * 0.4,
        '-14 -44 28 44',
        line('M-5 0Q-11-10-5-20T-5-40M6 0Q0-10 6-20T6-40', '#ffffff', 3, 0.95),
        { '--delay': `${-i * 2.4}s` }
      )
    )
    .join('');
/** `n` sprinkles that rain over a box of `w` x `h` px. */
function sprinkles(w, h, n) {
  const r = seeded(Math.floor(Math.random() * 1e9));
  const colours = [BERRY, LEMON, '#7fc7a0', BLUE, PINK, '#ffffff', '#f09a5a', '#a97fd6'];
  let html = '';
  for (let i = 0; i < n; i++) {
    const q = Math.min(w, h) * between(r, 0.018, 0.026);
    html += el('bakery-ksprinkle', {
      left: `${fx(w * r())}px`,
      top: `${fx(-h * 0.1)}px`,
      width: `${fx(q)}px`,
      height: `${fx(q * 3.4)}px`,
      background: colours[i % colours.length],
      '--dx': `${fx(w * between(r, -0.12, 0.12))}px`,
      '--dy': `${fx(h * 1.2)}px`,
      '--a': deg(between(r, 0, 180)),
      '--spin': deg(between(r, -520, 520)),
      '--d': `${fx(between(r, 1.5, 2.1))}s`,
      '--t': `${fx((i % 16) * 0.12)}s`,
    });
  }
  return html;
}
/** For four seconds, put `html` in a layer over a thing. */
function party(place, html) {
  const spot = place.querySelector('.bakery');
  if (!spot) return;
  spot.insertAdjacentHTML('beforeend', `<div class="bakery-win bakery-party">${html}</div>`);
  setTimeout(() => spot.querySelector('.bakery-win')?.remove(), WIN_MS + 100);
}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="bakery ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#f3f7e4, #dcebc8)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  {
    id: 'cake',
    name: { en: 'Strawberry cake', es: 'Pastel de fresa' },
    draw: (s) => turningCakeOf(s, 'strawberry'),
  },
  { id: 'mouse', name: { en: 'Piping mouse', es: 'Ratón pastelero' }, draw: (s) => bakerMouse(s) },
  {
    id: 'awning',
    name: { en: 'Awning', es: 'Toldo' },
    fills: true,
    wide: true,
    draw: (w, h) => shopAwning(w, h),
  },
  { id: 'piped', name: { en: 'The big cake', es: 'El gran pastel' }, draw: (s) => pipedCake(s) },
  { id: 'tall', name: { en: 'Tall cake', es: 'Pastel alto' }, draw: (s) => tallCake(s), win: stackAgain },
  { id: 'macarons', name: { en: 'Macarons', es: 'Macarons' }, draw: (s) => macaronTower(s) },
  { id: 'lemon', name: { en: 'Lemon cake', es: 'Pastel de limón' }, draw: (s) => turningCakeOf(s, 'lemon') },
  { id: 'croissant', name: { en: 'Croissant', es: 'Cruasán' }, draw: (s) => croissant(s) },
  {
    id: 'shelf',
    name: { en: 'Shop shelf', es: 'Estante de la tienda' },
    fills: true,
    wide: true,
    draw: (w, h) => shopShelf(w, h),
  },
  { id: 'cupcake', name: { en: 'Cupcake', es: 'Cupcake' }, draw: (s) => cupcakeOf(s) },
  {
    id: 'chocolate',
    name: { en: 'Chocolate cake', es: 'Pastel de chocolate' },
    draw: (s) => turningCakeOf(s, 'chocolate'),
  },
  {
    id: 'pistachio',
    name: { en: 'Pistachio cake', es: 'Pastel de pistacho' },
    draw: (s) => turningCakeOf(s, 'pistachio'),
  },
  { id: 'bread', name: { en: 'Bread basket', es: 'Cesta de pan' }, draw: (s) => breadBasket(s) },
  { id: 'loaf', name: { en: 'Round loaf', es: 'Hogaza' }, draw: (s) => loaf(s) },
  { id: 'jar', name: { en: 'Jar of sweets', es: 'Frasco de dulces' }, draw: (s) => sweetJar(s) },
  { id: 'rosettes', name: { en: 'Rosettes', es: 'Rosetas' }, draw: (s) => rosettes(s) },
];
