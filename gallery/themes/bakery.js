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
//     import { background, begin, win, turningCakeOf } from './bakery.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     const stop = begin(scene); // starts what a script moves in it (and stop() stops it)
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = turningCakeOf(320, 'strawberry'); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, begin, win, turningCakeOf, pipedCake, bakerMouse,
// shopAwning, tallCake, stackAgain, cupcakeOf, macaronTower, croissant,
// sparrow, loaf, breadBasket, sweetJar, shopShelf, rosettes.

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

/**
 * Start what a script moves in the scene, once it's on the page (nothing,
 * where less motion is asked for). place: the element background() was put
 * in. Returns a function that stops it: call that before you take the scene
 * away, or put another in its place.
 */
export function begin(place) {
  return (!still() && pipe(place)) || (() => {});
}

/**
 * Bakery: a baker's window on a spring morning: cakes turning on their stands under the awning, and in
 * front the biggest cake of all, seen from above, with a mouse that pipes rosettes round its edge.
 */
function drawScene(r, W, H) {
  const p = bakeryPlan(W, H);
  layout.bakery = p;
  const { M, wide, cx, cy, q, R, awn, boards, table } = p;
  // [what, where across, which shelf, how big]. The cakes on stands are for turningCake.
  const u = (wide ? (boards[1] - boards[0]) * 0.8 : (boards[1] - boards[0]) * 0.83) / 100;
  const goods = wide
    ? [
        ['strawberry', 0.085, 0, u],
        ['jar1', 0.163, 0, u],
        ['jar2', 0.208, 0, u * 0.9],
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
    .map(([what, x, shelf, k]) => turningCake(what, x * W, boards[shelf], k, TURNS[what] ?? 0));
  h += strip(W, H, shopWall(p, goods) + cakes.map(([still]) => still).join(''), 0, table + 4);
  h += cakes.map(([, moving]) => moving).join('');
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
  // [what, where across, how far down, how big, how far its foot reaches]
  const on = wide
    ? [
        [MACARON_TOWER, 0.09, 0.8, 1.6, 34],
        [CROISSANT, 0.215, 0.79, 1.7, 28],
        [cupcake('#ffd3de', PISTACHIO), 0.31, 0.775, 1.6, 9],
        [cupcake('#d9ebb8', LEMON), 0.42, 0.775, 1.6, 9],
        [LOAF, 0.5, 0.81, 1.5, 27],
        [cupcake('#fffaf0', PINK, STRAWBERRY), 0.365, 0.82, 1.7, 9],
        [CROISSANT, 0.14, 0.94, 1.9, 28],
        [
          macaron(PINK, -16, 0) + macaron(PISTACHIO, 14, 0) + macaron(LEMON, 0, -13.5, -4),
          0.355,
          0.945,
          1.8,
          28,
        ],
        [CROISSANT, 0.485, 0.955, 1.8, 28],
      ]
    : [
        [cupcake('#d9ebb8', LEMON), 0.175, 0.573, 0.95, 9],
        [cupcake('#ffd3de', PISTACHIO), 0.075, 0.592, 1.05, 9],
        [macaron(PINK, -14, 0) + macaron(LEMON, 14, 0) + macaron(BLUE, 1, -13.5, -4), 0.83, 0.572, 0.95, 26],
        [CROISSANT, 0.945, 0.605, 1, 28],
      ];
  front += shadows(
    on.map(([, x, y, k, foot]) => [x * W, y * H, foot, k * tk]),
    false
  );
  for (const [art, x, y, k] of on) front += put(art, x * W, y * H, tk * k);
  front += bigCake(p);
  h += stays(strip(W, H, front, awn * 0.5, H + 4));
  // a sparrow at the crumbs
  const [sx, sy, sk] = wide ? [W * 0.264, H * 0.968, tk * 1.5] : [W * 0.265, H * 0.567, tk * 1.05];
  h += sprite(
    '',
    sx - 38 * sk,
    sy - 8 * sk,
    64 * sk,
    16 * sk,
    '-38 -8 64 16',
    oval(3, 1.6, 15, '#5a4a3a', 2.6, 0.2) +
      line('M-22 2h.01M-28 0h.01M-17 4.500h.01M-33 3.500h.01M-25 5h.01', '#d99a4e', 2.2) +
      line('M-19 .5h.01M-30 5.500h.01', '#b87430', 1.6)
  );
  h += sprite('bakery-kpecks', sx - 30 * sk, sy - 38 * sk, 64 * sk, 42 * sk, '-30 -38 64 42', SPARROW, {
    '--hop': `${fx(5 * sk)}px`,
  });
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
  const [still, moving] = turningCake(kind, size / 2, size * 0.955, size / 104, 14);
  return painted(size, size, screen(still) + moving);
}

/** The big cake, `size` px across, with the mouse going round it and piping its rosettes. */
export function pipedCake(size) {
  const q = size * 0.31;
  const [cx, cy, R] = [size / 2, size * 0.47, q * 1.24];
  return painted(
    size,
    size,
    screen(bigCake({ cx, cy, R, M: size })) + pipedRing({ cx, cy, q, wide: false }),
    'bakery-cut bakery-piping'
  );
}

/** The baker, `size` px tall, piping. */
export const bakerMouse = (size) =>
  painted(size, size, sprite('bakery-kpipes', 0, 0, size, size, '-18 -43 47 47', PIPER));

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

/** A sparrow, `size` px across, pecking at crumbs. */
export function sparrow(size) {
  const k = size / 76;
  const [x, y] = [size * 0.49, size * 0.74];
  return painted(
    size,
    size,
    screen(
      oval(x + 3 * k, y + 1.6 * k, 15 * k, '#5a4a3a', 2.6 * k, 0.2) +
        put(line('M-22 2h.01M-28 0h.01M-17 4.500h.01M-33 3.500h.01M-25 5h.01', '#d99a4e', 2.2), x, y, k)
    ) +
      sprite('bakery-kpecks', x - 30 * k, y - 38 * k, 64 * k, 42 * k, '-30 -38 64 42', SPARROW, {
        '--hop': `${fx(5 * k)}px`,
      })
  );
}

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

const LEMON = '#ffd87a';

const BLUE = '#8a97dc';

/**
 * The shadows of all that stands on something: [x, y, how far its foot reaches to each side, px to a unit] each. The light
 * comes from the left. They're one shape, so that it's no darker where two of them meet, and they go
 * under everything. `flat`: on a shelf, which is seen from the front, only the near half of each shows.
 */
const shadows = (list, flat) =>
  area(
    list
      .map(([x, y, foot, k]) => {
        // (one shadow: it reaches a little farther to the right)
        const [cx, rx] = [x + foot * 0.16 * k, (foot * 1.1 + 1.5) * k];
        const ry = (flat ? 2.2 : 1.6 + foot * 0.13) * k;
        const near = `M${fx(cx - rx)} ${fx(y)}A${fx(rx)} ${fx(ry)} 0 0 0 ${fx(cx + rx)} ${fx(y)}`;
        return flat ? `${near}Z` : `${near}A${fx(rx)} ${fx(ry)} 0 0 0 ${fx(cx - rx)} ${fx(y)}Z`;
      })
      .join(''),
    '#5a4a3a',
    flat ? 0.24 : 0.26
  );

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

/** A sparrow that came in for the crumbs, looking left, its feet at (0, 0) and 27 or so tall. */
const SPARROW =
  line('M-1-3V1M4-3V1M-3 1H0M2 1H5', '#b5673f', 1.3) +
  area('M12-15L29-19L30-15L15-7Z', '#6f4a35') +
  area('M14-13L29-17L29.500-15.500L16-9Z', '#8f6444') +
  area('M-12-17Q-14-7-5-3Q6 0 14-7Q18-13 12-18Q4-24-3-23Q-11-23-12-17Z', '#fbeeda') +
  area('M-3-23Q5-25 12-19Q19-14 15-8Q9-5 3-8Q-3-13-3-23Z', '#a8744c') +
  area('M1-19Q9-20 14-15Q17-11 14-8.500Q8-7 4-10Q0-14 1-19Z', '#8a5a3c') +
  line('M4-15Q8-15.500 11-13M5-11.500Q8-11.500 11-10', '#fbeeda', 1.2, 0.9) +
  area('M-19-24Q-19-34-9-34T1-25Q1-17-7-16Q-18-15-19-24Z', '#fbeeda') +
  area('M-18.500-27Q-17.500-35-9-35Q0-35 1.500-25Q0-20-3-19Q-3-27-9-28Q-14-29-18.500-27Z', '#a45f3c') +
  area('M-18-20.500Q-13-20-10.500-17Q-12-14-14-15.500Q-17.500-17.500-18-20.500Z', '#4a3a3c') +
  area('M-18.500-25.500L-25-22.500L-18.300-20.800Z', '#f0a33c') +
  area('M-18.400-22.500L-25-22.500L-18.300-20.800Z', '#c97d22') +
  oval(-13, -25, 1.7, '#2b2430', 1.9) +
  oval(-13.6, -25.7, 0.6, '#fff') +
  oval(-8, -21.5, 2.4, '#f6b0a0', 1.6, 0.8);

/** A card on the edge of a shelf that says what's on it, 18 wide with the middle of its top at (0, 0). */
const TAG =
  block(-8.5, 0.7, 18, 11, '#8a6a4a', 2, 0.22) +
  block(-9, 0, 18, 11, '#f5b3c3', 2) +
  block(-8.1, 0.9, 16.2, 9.2, '#fffdf6', 1.4) +
  area(
    'M-4 7.500C-6.500 5.800-6.500 3.300-5 3.300Q-4.200 3.300-4 4.300Q-3.800 3.300-3 3.300C-1.500 3.300-1.500 5.800-4 7.500Z',
    BERRY
  ) +
  line('M0 4.300H5.500M0 7H4', '#b59a86', 1);

/** A rosette of frosting from above, 24 across about (0, 0): folds that turn into the middle. */
const ROSETTE = (pale, mid, dark) => {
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
};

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

// A cake is R wide to each side and TALL, and seen a little from above: its rim is an oval RIM high.
// It stands on a plate LOW up.
const R0 = 36;

const RIM = 8.5;

const TALL = 37;

const LOW = 25;

// (whole names, so that the Gallery's maker finds them)
const SLICES = ['bakery-kslice0', 'bakery-kslice1', 'bakery-kslice2', 'bakery-kslice3'];

const RINGS = [
  'bakery-kring0',
  'bakery-kring1',
  'bakery-kring2',
  'bakery-kring3',
  'bakery-kring4',
  'bakery-kring5',
];

/** A blueberry, 10 across about (0, 0). */
const BLUEBERRY =
  oval(0, 0, 5, '#6674c4') +
  oval(1.3, 1.2, 3.6, '#46529c', 3.6, 0.45) +
  oval(-1.6, -1.7, 1.4, '#c3cbf4') +
  area(
    'M-1.600-3.600L0-2.600L1.600-3.600L1.200-1.600L2.400-.4L.6-.2L0 1.200L-.6-.2L-2.400-.4L-1.200-1.600Z',
    '#46529c',
    0.8
  );

const HEART = 'M0 5C-5 1-6-1.500-6-3.500C-6-7-1.500-7.500 0-4.500C1.500-7.500 6-7 6-3.500C6-1.500 5 1 0 5Z';

const STAR = 'M0-6L1.700-2L6-1.700L2.700 1L3.800 5.200L0 2.900L-3.800 5.200L-2.700 1L-6-1.700L-1.700-2Z';

/** A dollop of cream from the side, 15 wide and 12 tall on (0, 0). */
function dollop(c, fold) {
  return (
    area(
      'M-7-.6Q-8.500-4-4.800-4.600Q-5.400-7.600-2.200-7.900Q-1.600-10.800 .4-11.600Q1.800-10 2-8Q5.200-7.600 4.700-4.700Q8.400-4 7-.6Q0 1.600-7-.6Z',
      c
    ) +
    line('M-5.600-2Q0 0 6-2.700M-3.600-5.400Q0-3.900 4-6', fold, 0.9, 0.8) +
    line('M-4.600-3.400Q-4.300-4-3.600-4', '#fff', 0.9, 0.9)
  );
}

// The side of a cake is made of eight slices like these, each 28 wide with its foot on y = 0:
/** Piped shells along its foot. */
function shells(c, fold) {
  return [-9.2, 0, 9.2]
    .map(
      // (one shell)
      (x) =>
        area(
          `M${x - 4.9} 1.200Q${x - 5.4}-4.800 ${x - 0.6}-5.200Q${x + 4.8}-5 ${x + 4.9} 1.200Q${x} 2.600 ${x - 4.9} 1.200Z`,
          c
        ) +
        line(
          `M${x - 1.8}-3.900Q${x - 2.6}-1.200 ${x - 1.6} 1M${x + 1.6}-4Q${x + 1.6}-1.400 ${x + 2} .9`,
          fold,
          0.7,
          0.8
        )
    )
    .join('');
}

/** Icing that has run down from its rim in three tongues: a, b and d say how long each is. */
function runs(c, a, b, d) {
  return area(
    `M-14.200-35V${-31 + a}C-14.200 ${-24 + a}-7 ${-24 + a}-6.600-31C-6.200-33-4.600-33-4.200-31C-4 ${-22 + b} 3.800 ${-22 + b} 4-31C4.200-33 6-33 6.400-31C6.800 ${-26 + d} 14.200 ${-26 + d} 14.200 ${-31 + a}V-35Z`,
    c
  );
}

// Each cake: the colour of its side and its icing, one of its slices, one of the six things on its rim, and
// what turns on a stick in its middle (about (0, 0)).
const CAKES = {
  strawberry: {
    side: CREAM,
    icing: PINK,
    slice: runs(PINK, 0, 4, 0) + put(STRAWBERRY, 0, -11.5, 0.78) + shells('#ffffff', '#e8cfc6'),
    piece: dollop('#fff', '#ecc9cf') + put(STRAWBERRY, 0, -14.5, 0.74),
    topper: area(HEART, BERRY) + put(area(HEART, '#f7a3b9'), 0, -0.3, 0.72),
  },
  pistachio: {
    side: PISTACHIO,
    icing: CREAM,
    slice:
      runs(CREAM, 1, 0, 3) +
      put(area(HEART, BERRY) + oval(-3, -3.6, 1.2, '#f7a3b9', 0.9), 0, -13, 0.95) +
      shells(CREAM, '#d9c8a6'),
    piece: dollop('#e3f0c8', '#a9c47c') + put(CHERRY, 0, -14, 0.72),
    topper:
      [0, 72, 144, 216, 288]
        .map((a) => `<g transform="rotate(${a})">${oval(0, -4, 2.7, '#fffdf6', 3.2)}</g>`)
        .join('') + oval(0, 0, 2.4, '#f2b93a'),
  },
  chocolate: {
    side: '#8f5a40',
    icing: '#55301f',
    slice: runs('#55301f', 2, 3, -1) + put(area(STAR, LEMON), 0, -12.5, 0.95) + shells('#f3d9b4', '#c79a6a'),
    piece: dollop('#fff3e0', '#d8b48e') + put(BLUEBERRY, 0, -13.5, 0.85),
    topper: area(STAR, '#f2b93a') + put(area(STAR, '#ffe39a'), 0, -0.3, 0.6),
  },
  lemon: {
    side: '#fff0c2',
    icing: LEMON,
    slice:
      runs(LEMON, 0, 1, 4) +
      put(BLUEBERRY, -4.5, -12, 0.75) +
      put(BLUEBERRY, 4.5, -12, 0.75) +
      area('M0-12Q-3.500-15-1.200-18.500Q2.600-16.500 0-12Z', LEAF) +
      shells('#fffdf6', '#e6d29a'),
    piece:
      dollop('#fffdf6', '#e6d29a') +
      `<g transform="translate(0 -13.500) rotate(-18)">${
        area('M-6.500 2A6.500 6.500 0 0 1 6.500 2Z', '#f2b93a') +
        area('M-5.200 1.300A5.200 5.200 0 0 1 5.200 1.300Z', '#fff6d6') +
        line('M0 1.200V-3.400M0 1.200L-3.400-1.600M0 1.200L3.400-1.600', '#f2b93a', 0.9)
      }</g>`,
    topper:
      oval(0, 0, 6.5, '#f2b93a') +
      oval(0, 0, 5.3, '#fff6d6') +
      line('M0-4.200V4.200M-3.600-2.100L3.600 2.100M-3.600 2.100L3.600-2.100', '#f2b93a', 1.1),
  },
};

// How long once round takes, for those that turn in the window (s; less than 0: the other way). The others stand still:
// all four turning took a phone as much work as all the rest of the scene.
const TURNS = { strawberry: 16, chocolate: -20 };

/**
 * A cake that turns on its stand, its foot at (x, y), `k` px to a unit: 94 units wide and 94 tall. secs: how
 * long once round takes, less than 0 for the other way, and 0 to stand still. Returns [what never moves, what does].
 *
 * Nothing goes all the way round. The slices of its side are all the same, so each moves only as far as where the
 * next one was, and jumps back there: that can't be seen, and only the four in front have to exist. The things on its
 * rim do the same. (Where they go is in bakery.css, with this cake's measures in it.)
 */
function turningCake(kind, x, y, k, secs) {
  const c = CAKES[kind];
  const side = `M${-R0} ${-TALL}V0A${R0} ${RIM} 0 0 0 ${R0} 0V${-TALL}Z`;
  const still =
    // the stand
    area(
      'M-4.500-22H4.500Q5-9 16-2Q17 1 14 1.600Q0 4-14 1.600Q-17 1-16-2Q-5-9-4.500-22Z',
      'url(#bakery-kplate)'
    ) +
    area('M1-22H4.500Q5-9 16-2Q17 1 14 1.600Q9 2.600 5 2.800Q3-8 1-22Z', '#9fc0c4', 0.6) +
    oval(0, 1.5 - LOW, 47, '#9fc0c4', 11.5) +
    oval(0, -LOW, 47, 'url(#bakery-kplate)', 11.2) +
    oval(0, -LOW, 43, '#cfe2e4', 9.9, 0.7) +
    oval(0, -LOW, 42, '#f7fdfd', 9.5) +
    oval(3, 1.2 - LOW, R0 + 3, '#6f8f94', RIM + 1.3, 0.4) +
    // the cake, with a collar of icing round its rim
    put(
      area(side, c.side) +
        area(
          `M${-R0} ${-TALL}v5A${R0} ${RIM} 0 0 0 ${R0} ${5 - TALL}v-5A${R0} ${RIM} 0 0 1 ${-R0} ${-TALL}Z`,
          c.icing
        ),
      0,
      -LOW,
      1
    );
  /** Something of it, in its own box: [left, top, wide, tall] in units from the foot of the stand; (0, `foot`) of the drawing is at the box's (0, 0). */
  const part = (cls, [a, b, w, h], foot, art) =>
    sprite(cls, a * k, (b + foot) * k, w * k, h * k, `${a} ${b} ${w} ${h}`, art);
  const top = -LOW - TALL;
  /** One of the things on its rim. */
  const piece = (i) => part(`bakery-kgoes bakery-krim ${RINGS[i]}`, [-10, -30, 20, 34], top, c.piece);
  const moving =
    SLICES.map((cls) => part(`bakery-kgoes ${cls}`, [-17, -40, 34, 46], -LOW, c.slice)).join('') +
    // (how round it is, and its top)
    part(
      '',
      [-38, -TALL - 10, 76, TALL + 20],
      -LOW,
      area(side, 'url(#bakery-kround)') +
        oval(0, -TALL, R0, c.icing, RIM) +
        oval(0, -TALL - 0.5, R0 - 1.5, mix(c.icing, '#ffffff', 0.22), RIM - 1)
    ) +
    [3, 2, 4].map(piece).join('') +
    part('', [-2, -18, 4, 20], top, line('M0 0V-16', '#d9b98a', 1.6)) +
    part('bakery-kspins', [-10, -10, 20, 20], top - 22, put(c.topper, 0, 0, 1.35)) +
    [1, 5, 0].map(piece).join('');
  return [
    put(still, x, y, k),
    el(
      secs ? 'bakery-kcake' : 'bakery-kcake bakery-kstill',
      {
        left: `${fx(x)}px`,
        top: `${fx(y)}px`,
        '--k': `${fx(k)}px`,
        '--turn': `${Math.abs(secs)}s`,
        '--way': secs < 0 ? 'reverse' : 'normal',
      },
      moving
    ),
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

// how far the foot of each thing on the shelves reaches to each side (a cake's stand: 14)
const FEET = { loaf: 27, baguettes: 21, macarons: 9, jar: 19, cup: 9, croissant: 28 };

/**
 * The shop behind the glass: its wall, the shelves, what stands on them that doesn't move, and a card in
 * front of each of the bigger things. `goods`: [what, where across, which shelf, how big].
 */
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
  h += shadows(
    goods.map(([what, x, shelf, k]) => [x * W, boards[shelf], FEET[what.replace(/\d/, '')] ?? 14, k]),
    true
  );
  for (const [what, x, shelf, k] of goods) if (ART[what]) h += put(ART[what], x * W, boards[shelf], k);
  // cards for the bigger things
  for (const [what, x, shelf] of goods)
    if (!/jar|cup/.test(what))
      h += put(TAG, x * W, boards[shelf] + t * 0.25, (M * (wide ? 0.034 : 0.043)) / 18);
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

/** `n` of a drawing in a ring round (0, 0), from the top on: art(i) is number i, as it is at the top. from: how much of a step further the first is. */
function ringOf(n, art, from = 0) {
  return Array.from(
    { length: n },
    // (one of them)
    (_, i) => `<g transform="rotate(${fx(((i + from) / n) * 360)})">${art(i)}</g>`
  ).join('');
}

/** Half a strawberry with its cut side up, its tip 68 from the middle of the cake. */
const HALF_BERRY =
  oval(0.8, -54, 9.4, '#c94f76', 11, 0.22) +
  area('M0-68C8-64 10-55 8.500-48Q4.500-43.500 0-43.500T-8.500-48C-10-55-8-64 0-68Z', '#e2374f') +
  area(
    'M0-64.500C5.500-61 7-54.500 5.800-49.500Q3-46.500 0-46.500T-5.800-49.500C-7-54.500-5.500-61 0-64.500Z',
    '#ff8f98'
  ) +
  area(
    'M0-60.500C2.600-58 3.200-54 2.600-50.500Q1.200-49 0-49T-2.600-50.500C-3.200-54-2.600-58 0-60.500Z',
    '#fff1ea'
  );

// What's piped on the big cake, 164 across about (0, 0): garlands from berry to berry, two rings of petals with halves
// of strawberries round them, and a whole one in the middle.
const CAKE_TOP =
  ringOf(
    12,
    // (a garland, with its shadow)
    () =>
      line('M-20.700-74.800Q0-58 20.700-74.800', '#e99db1', 3.4, 0.5) +
      line('M-20.700-76Q0-59.500 20.700-76', '#fff', 3)
  ) +
  ringOf(
    12,
    // (a sugar pearl)
    (i) =>
      oval(0, -78, 4.3, '#c94f76', 4.3, 0.3) +
      oval(0, -78.6, 3.7, i % 2 ? '#8fb75f' : BERRY) +
      oval(-1, -79.8, 1.1, '#fff', 1, 0.8),
    0.5
  ) +
  ringOf(8, () => area('M0-6C-17-20-15-44 0-54C15-44 17-20 0-6Z', '#f3a7ba', 0.55), 0.5) +
  ringOf(
    8,
    // (a petal of the ring behind)
    () =>
      area('M0-7C-15-20-13.500-42.500 0-52C13.500-42.500 15-20 0-7Z', '#ffc9d6') +
      line('M0-14V-41M0-22Q-5-27-6-33M0-22Q5-27 6-33', PINK, 1.3, 0.7),
    0.5
  ) +
  ringOf(8, () => HALF_BERRY) +
  ringOf(
    8,
    // (and one of the ring in front)
    () =>
      area('M0-4C-12.500-14-11.500-30 0-39C11.500-30 12.500-14 0-4Z', '#e99db1', 0.6) +
      area('M0-5C-11-14-10.300-29 0-37C10.300-29 11-14 0-5Z', '#fffaf5') +
      line('M0-10V-28', '#f7c3cf', 1.2)
  ) +
  oval(0.6, 1.2, 12.5, '#e99db1', 12.5, 0.6) +
  ringOf(12, () => oval(0, -9.5, 3.5, '#fffdf9')) +
  oval(0, 0, 9.5, '#fffdf9') +
  put(STRAWBERRY, 0, 0, 0.9);

/** The big cake from above, without its rosettes: its plate, a side with icing running down, and its top with a pattern in it. */
function bigCake({ cx, cy, R, M }) {
  const deep = R * 0.2; // how much of its side shows
  let h = oval(cx + R * 0.05, cy + deep * 1.4, R * 1.13, '#5a4a3a', R * 1.07, 0.22);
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
  h += `<circle cx="${fx(cx)}" cy="${fx(cy)}" r="${fx(R * 0.84)}" style="stroke:#fff;stroke-width:${fx(R * 0.03)};stroke-opacity:.5"/>`;
  h += put(CAKE_TOP, cx, cy, R * 0.0092);
  return h;
}

// what the mouse has on, and its paws: each with its shadow
const COAT = '#6f86d6';

const FOLD = '#4a5cab';

const PAW = '#eaa3a0';

const NAIL = '#c97877';

/** The mouse that pipes, 42 tall with its feet at (0, 0), walking to the right: one paw squeezes the top of its bag, and the other holds the bottom of it. */
const PIPER =
  oval(3, 0.8, 11, '#8a2f55', 2.2, 0.28) +
  line('M-7-5C-15-4-16-12-13-14', '#d98f92', 1.8) +
  // coat and apron
  area('M-8 0Q-10-14-5-19H4Q9-14 8 0Q0 2-8 0Z', COAT) +
  area('M1-19H4Q9-14 8 0Q6 .8 4 1Q6-9 1-19Z', FOLD, 0.6) +
  area('M-5-15H5L6-.6Q0 .8-6-.6Z', '#fffdf6') +
  area('M3-15H5L6-.6L3.800-.2Q4.200-8 3-15Z', '#e2cfc4', 0.7) +
  area('M-3-7H3V-3.600Q0-2-3-3.600Z', '#ffd3de') +
  line('M-5-15L-3.200-18.500M5-15L3.200-18.500', '#fffdf6', 0.9) +
  oval(-4, 0.5, 3.6, PAW, 1.8) +
  oval(4, 0.5, 3.6, PAW, 1.8) +
  line('M-6.200 .9L-6 1.500M-4 1.300V2M3.400 1.300V2M5.600 .9L5.800 1.500', NAIL, 0.5) +
  // the bag: full, twisted shut at the top, its nozzle down
  area('M10.800-4.500L12.600 2.500H14.200L15-4.500Z', '#8fa3ad') +
  area('M13.200-4.500L13.700 2.500H14.200L15-4.500Z', '#5c747e', 0.7) +
  area(
    'M9.600-4Q6.600-10 8.600-15Q10-18.600 14.800-19Q19.800-18.600 20.200-14Q20-8 16-4Q12.800-2.800 9.600-4Z',
    '#fffdf6'
  ) +
  area(
    'M16.500-18.800Q19.900-18 20.200-14Q20-8 16-4Q14.600-3.400 13.400-3.400Q18.400-10 16.500-18.800Z',
    '#e2cfc4'
  ) +
  area('M9.400-6.500Q13-4.800 17.400-6.400L16-4Q12.800-2.800 9.600-4Z', PINK) +
  line('M11-15.500Q10-12.500 10.600-9.500', '#ffffff', 1.1) +
  area(
    'M13.400-18.600Q12-21.500 13.600-24Q15 -22.800 15.400-24.600Q17.200-23.600 18.600-24.400Q18.800-21.600 16.600-18.700Z',
    '#fffdf6'
  ) +
  line('M13.600-19.200Q15-18.500 16.600-19.200', BERRY, 1.3) +
  // the near arm: across its front, a paw under the bag
  area(limb([-5, -14.6], [-5.6, -6.5], [3.5, -6.6], 4.9, 3.5), COAT) +
  line('M-7-12Q-6.400-5.600 2.600-5.100', FOLD, 0.8, 0.7) +
  line('M3.300-8.200L3.700-5.100', '#fffdf6', 1.3) +
  area(limb([4.6, -6.7], [6, -6.9], [8, -7], 2.7, 2.6), PAW) +
  oval(9.6, -7.2, 2.3, PAW, 2.1) +
  line('M10-8.700L11.700-8.500M10.300-7.200H12M10-5.800L11.600-6', NAIL, 0.55) +
  // the other: up, and a paw squeezing the top
  area(limb([5, -15.2], [8.5, -11.5], [12.2, -15.5], 4.7, 3.3), COAT) +
  line('M4.600-13.200Q8.700-9.600 12.800-13.900', FOLD, 0.8, 0.7) +
  line('M10.900-16.700L13.500-14.500', '#fffdf6', 1.3) +
  oval(14.6, -17.6, 2.4, PAW, 2.2) +
  line('M14.200-19.300L15.800-19.600M15.100-18L16.900-18M14.900-16.600L16.500-16.200', NAIL, 0.55) +
  put(HEADS.mouse, 0, -18, 1.35) +
  area(
    'M-5.800-27.500Q-11-35-4.500-37.500Q0-43 5-38.500Q12-37 6.500-27.500Q0-29.500-5.800-27.500Z',
    '#e2cfc4'
  ) +
  area('M-5.500-28Q-10-34.500-4-36.500Q0-41.500 4-37.500Q9.500-36.500 5-28.500Q0-30-5.500-28Z', '#fffdf6') +
  line('M-5.300-27.600Q0-29.600 6-27.600', BERRY, 2.2);

const ROUND = 48;

const START = 0.31;

const ROSES = 26;

/**
 * The big cake's ring of rosettes: pink ones, and white ones that the mouse pipes over them, and that go again
 * in the next round. The mouse goes round with its bag. (cx, cy) is the cake's middle, q the letter wheel's radius.
 */
function pipedRing({ cx, cy, q, wide }) {
  let h = '';
  const n = ROSES;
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
  for (let i = 0; i < n; i++) {
    const [x, y] = spot(i);
    // (in the first of its two rounds the mouse makes it, and in the second it's gone when it gets there)
    const since = (START - i / n + 2) % 2;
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
      '--delay': `${fx(-START * ROUND)}s`,
      '--rest': deg(START * 360),
    },
    el(
      'bakery-kupright',
      {
        left: `${fx(mx - cx)}px`,
        top: `${fx(my - cy)}px`,
        '--d': `${ROUND}s`,
        '--delay': `${fx(-START * ROUND)}s`,
        '--rest': deg(-START * 360),
      },
      el(
        'bakery-kfaces',
        { '--d': `${ROUND}s`, '--delay': `${fx(-START * ROUND)}s` },
        sprite('bakery-kpipes', -24 * mk, -44 * mk, 48 * mk, 50 * mk, '-24 -44 48 50', PIPER)
      )
    )
  );
  return h;
}

/** Has each rosette piped as the mouse gets there, and in the next round gone again. Returns what stops it. (A timer: as 26 animations they'd be work for a phone all the time, for one that changes every two seconds.) */
function pipe(box) {
  const mouse = box.querySelector('.bakery-kround');
  const roses = [...box.querySelectorAll('.bakery-kpiped')];
  let timer;
  /** Which of them are there now? Then wait until the mouse is at the next one. */
  const look = () => {
    const rounds = START + (mouse.getAnimations()[0]?.currentTime ?? 0) / 1000 / ROUND + 0.0005;
    roses.forEach((rose, i) => rose.classList.toggle('bakery-kmade', (rounds - i / ROSES + 2) % 2 < 1));
    timer = setTimeout(look, ((1 - ((rounds * ROSES) % 1)) / ROSES) * ROUND * 1000);
  };
  look();
  // (what stops it)
  return () => clearTimeout(timer);
}

/** One layer of the tower, `w` wide and `t` thick on (0, 0), seen a little from above: icing runs down it, and there's cream in its middle. */
const tier = (w, t, cake, icing, dots) => {
  const q = w / 2;
  const rim = 5.5;
  /** How much lower the near side is than the ends, at x. */
  const low = (x) => rim * Math.sqrt(Math.max(0, 1 - (x / q) ** 2));
  /** A band round it, from y0 down to y1. */
  const round = (y0, y1) =>
    `M${fx(-q)} ${fx(y0)}V${fx(y1)}A${fx(q)} ${rim} 0 0 0 ${fx(q)} ${fx(y1)}V${fx(y0)}A${fx(q)} ${rim} 0 0 1 ${fx(-q)} ${fx(y0)}Z`;
  const n = Math.max(5, Math.round(w / 15));
  const step = w / n;
  let run = `M${fx(-q)} ${fx(-t)}`;
  let pearls = '';
  for (let i = 0; i < n; i++) {
    const [x0, x1] = [-q + i * step, -q + (i + 1) * step];
    const long = t * [0.34, 0.58, 0.26, 0.46][i % 4];
    const [y0, y1] = [low(x0) - t * 0.86, low(x1) - t * 0.86];
    run += `L${fx(x0)} ${fx(y0)}C${fx(x0 + step * 0.1)} ${fx(y0 + long * 1.3)} ${fx(x1 - step * 0.1)} ${fx(y1 + long * 1.3)} ${fx(x1)} ${fx(y1)}`;
    pearls += `M${fx((x0 + x1) / 2)} ${fx(low((x0 + x1) / 2) - t * 0.13)}h.01`;
  }
  const side = `M${fx(-q)} ${fx(-t)}V0A${fx(q)} ${rim} 0 0 0 ${fx(q)} 0V${fx(-t)}Z`;
  return (
    area(side, cake) +
    area(round(-t * 0.42, -t * 0.29), CREAM, 0.9) +
    line(pearls, dots, t * 0.15) +
    area(`${run}L${fx(q)} ${fx(-t)}Z`, icing) +
    area(side, 'url(#bakery-kround)') +
    oval(0, -t, q, icing, rim) +
    oval(0, -t - 0.4, q - 2, mix(icing, '#ffffff', 0.25), rim - 0.9)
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
    const [wide, tall] = [(w + 16) * k, (t + 18) * k];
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
        `${fx(-w / 2 - 8)} ${fx(-t - 10)} ${fx(w + 16)} ${fx(t + 18)}`,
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
  lin('bakery-kplate', [
    [0, '#ffffff'],
    [1, '#dcebec'],
  ]) +
  // what makes a cake look round
  lin(
    'bakery-kround',
    [
      [0, '#6a2f3f', 0.3],
      [0.14, '#6a2f3f', 0.08],
      [0.3, '#fff', 0.28],
      [0.46, '#fff', 0],
      [0.72, '#6a2f3f', 0.04],
      [1, '#6a2f3f', 0.38],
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
 * An arm or a leg as path data: a smooth curve from `a`, bent toward `b`, to `c`, `w0` thick where it starts
 * and `w1` where it ends, with round ends.
 */
function limb(a, b, c, w0, w1) {
  const steps = 10;
  const [left, right] = [[], []]; // (its two edges)
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const [x, y] = [0, 1].map((k) => (1 - t) ** 2 * a[k] + 2 * t * (1 - t) * b[k] + t * t * c[k]);
    const [dx, dy] = [0, 1].map((k) => (1 - t) * (b[k] - a[k]) + t * (c[k] - b[k]));
    const q = (w0 + (w1 - w0) * t) / 2 / Math.hypot(dx, dy);
    left.push(`${fx(x - dy * q)} ${fx(y + dx * q)}`);
    right.unshift(`${fx(x + dy * q)} ${fx(y - dx * q)}`);
  }
  return `M${left.join('L')}A${fx(w1 / 2)} ${fx(w1 / 2)} 0 0 0 ${right.join('L')}A${fx(w0 / 2)} ${fx(w0 / 2)} 0 0 0 ${left[0]}Z`;
}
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
  { id: 'sparrow', name: { en: 'Sparrow', es: 'Gorrión' }, draw: (s) => sparrow(s) },
  { id: 'loaf', name: { en: 'Round loaf', es: 'Hogaza' }, draw: (s) => loaf(s) },
  { id: 'jar', name: { en: 'Jar of sweets', es: 'Frasco de dulces' }, draw: (s) => sweetJar(s) },
  { id: 'rosettes', name: { en: 'Rosettes', es: 'Rosetas' }, draw: (s) => rosettes(s) },
];
