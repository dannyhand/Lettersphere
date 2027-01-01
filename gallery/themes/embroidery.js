/*! Embroidery, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// Folk-art flowers and birds sewn in silk on black cloth, and a needle that
// sews a border across it, a stitch at a time. Nothing in it is a flat shape:
// each is filled with rows of stitches in four tones of its silk. It's all SVG,
// moved by CSS.
//
// To use it in a project of your own, copy this file and embroidery.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="embroidery.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, flower } from './embroidery.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = flower(240, 'rose'); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, peacockShow, sewAgain, folkBird, sing, flower,
// small, sprig, sewnHeart, sewing, flowerTree, flowerGarland, peacockFeather.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(97), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="embroidery embroidery-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/** Folk-art flowers and birds in silk on black cloth, and a needle that sews a border across it. */
function drawScene(r, W, H) {
  const p = clothPlan(W, H);
  layout.thread = p;
  const { wide, u, U, V, row, foot } = p;
  const mid = U / 2;
  /** `inner` drawn in units, `k` times its size, measured from (x, y). */
  const at = (x, y, inner, k = 1) => put(inner, x * u, y * u, u * k);
  // where the quilting has to leave room: [x, y, [how far across, how far down]]
  const taken = [[mid, row, [U, 34]]];
  let art = '';
  if (wide) {
    const { x, k } = p.tree;
    for (const s of [-1, 1]) {
      art += at(mid + s * x, row - 26, tree(), k);
      taken.push([mid + s * x, row - 26 - 250 * k, [172 * k, 290 * k]]);
    }
    taken.push([mid, foot - 50, [190, 110]]);
  } else {
    art += at(mid, 0, garland()) + at(mid, 0, vines(mid - 15, 96, row - 40));
    taken.push(
      [mid, 0, [mid * 1.3, 112]],
      [mid, foot, [mid * 1.4, 205]],
      [0, V * 0.3, [36, V]],
      [U, V * 0.3, [36, V]]
    );
    // (where the border comes near the birds, as on a tablet, there's no room for quilting between them)
    if (foot - row < 340) taken.push([mid, (row + foot) / 2, [U * 3, (foot - row) / 2]]);
  }
  let h =
    defs(patterns()) +
    '<div class="embroidery-cloth"></div>' +
    screen(put(quilting(U, V, taken), 0, 0, u) + art);
  // the big flowers turn a little, their hearts the other way
  const turning = wide
    ? [-1, 1].map((s) => ['rose', mid + s * p.tree.x, row - 26 - 432 * p.tree.k, 1.12 * p.tree.k])
    : [['rose', mid, 46, 0.84]];
  h += turning.map(([name, x, y, k]) => rosette(name, x * u, y * u, k * u)).join('');
  h += needlework(p);
  // the silk catches the light here and there: [x, y] each
  const spots = wide
    ? // (the same five in the tree on the left and in the one on the right, mirrored)
      [-1, 1].flatMap((s) =>
        [
          [0, -432],
          [116 * s, -270],
          [-116 * s, -112],
          [86 * s, -390],
          [0, -298],
        ].map(([x, y]) => [mid + s * p.tree.x + x * p.tree.k, row - 26 + y * p.tree.k])
      )
    : [
        [mid - 14, 34],
        [mid - 128, 34],
        [mid + 116, 46],
        [mid + 74, 56],
        [mid - 196, 22],
        [mid + 192, 26],
        [mid - 191, V * 0.31],
        [mid + 191, V * 0.47],
      ];
  shuffled(r, spots).forEach(([x, y], i) => {
    // a glint that comes and goes, each at another time
    const s = (wide ? 30 : 24) * u * between(r, 0.8, 1.2);
    h += sprite('embroidery-twinkle', x * u - s / 2, y * u - s / 2, s, s, '-20 -20 40 40', GLINT, {
      '--d': '7s',
      '--delay': `${fx(-i * 1.7)}s`,
    });
  });
  // (the win's first pieces go here, over all of that: while there are any, the birds sing)
  h += '<div class="embroidery-behind"></div>';
  // the flowers in front
  const [bw, bh] = [Math.min(U, 440), 100];
  h += stays(
    sprite(
      'embroidery-still',
      (mid - bw / 2) * u,
      (foot - bh + 5) * u,
      bw * u,
      bh * u,
      `${fx(-bw / 2)} ${5 - bh} ${fx(bw)} ${bh}`,
      bouquet(wide)
    )
  );
  // the pair of birds, on a rose each, a heart and a tulip between them
  const pair = wide ? { x: 106, y: 0, k: 0.82 } : { x: 110, y: 84, k: 0.72 };
  if (!wide)
    h += [-1, 1].map((s) => rosette('pink', (mid + s * pair.x) * u, (foot - 45) * u, 0.8 * u)).join('');
  const parts = bird([SILK.red, SILK.orange, SILK.teal, SILK.blue, SILK.teal, SILK.green]);
  h +=
    perched(parts, (mid - pair.x) * u, (foot - pair.y) * u, pair.k * u, 1, 0) +
    perched(parts, (mid + pair.x) * u, (foot - pair.y) * u, pair.k * u, -1, -4.3);
  const hk = (wide ? 0.72 : 0.8) * u;
  h += sprite(
    wide ? 'embroidery-tulip' : 'embroidery-tulip embroidery-gives-way', // (on a phone the win's peacock stands there)
    mid * u - 40 * u,
    (foot - 136) * u,
    80 * u,
    82 * u,
    '-40 -84 80 82',
    sewn('leaf', -2, -4, -52, 0.8) +
      sewn('leaf', 2, -4, 52, 0.8) +
      stem('M0 0V-22', SILK.green, 3.2) +
      sewn('tulip-teal', 0, -18, 0, 1)
  );
  h += sprite(
    'embroidery-heart',
    mid * u - 44 * hk,
    foot * u - 75 * hk,
    88 * hk,
    79 * hk,
    '-44 -75 88 79',
    heart(SILK.red, SILK.gold, SILK.teal)
  );
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. A peacock is sewn
 * in a second (two, on a wide screen) and fans out its tail, while the birds
 * sing.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.embroidery-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 1);
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
  // The win's pieces come in lots, as some go behind things in the scene. These
  // are the places of the first ones; what's left goes on top of it all.
  const places = ['.embroidery-behind'];
  const layers = drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight).map((lot, i) => {
    // (one lot, in a layer of its own at its place)
    const layer = document.createElement('div');
    layer.className = 'embroidery-win';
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

/** The win: a peacock is sewn in a second (two, on a wide screen: one either side of the Level Complete card) and fans out its tail. */
function drawWin(r, W, H) {
  const p = layout.thread;
  if (!p) return '';
  const { u, U, V, wide, row, foot, tree: side } = p;
  // (how far a tail can reach to the side, on a wide screen)
  const reach = wide && Math.min(U / 2 - side.x - 5, 230);
  const stages = wide
    ? // a peacock at the foot of each tree, looking to the middle
      [-1, 1].map((s) => ({
        x: U / 2 + s * side.x,
        y: row - 24,
        k: 0.92,
        a: reach,
        b: Math.min(V * 0.8, reach * 2.4),
        to: 92,
        eyes: 0.95,
        inner: 0.66,
        fewer: 5,
        way: -s,
      }))
    : [
        {
          x: U / 2,
          y: foot - 52,
          k: 0.86,
          a: U / 2 - 8,
          b: foot - 90 - V * 0.055,
          to: 79,
          eyes: 1.12,
          inner: 0.52,
          fewer: 9,
        },
      ];
  const shows = stages.map((stage) => showOff(stage, u));
  // the other flowers go dark, so that the tail stands out
  const behind = el('embroidery-dusk', { inset: 0 }) + shows.map(([bird]) => bird).join('');
  const front = shows.map(([, glints]) => glints).join('');
  return [behind, front];
}

// ---------------- one thing at a time ----------------

/** A peacock, `size` px across: it's sewn in a second, and fans out its tail. (`sewAgain` does it once more.) */
export function peacockShow(size) {
  const show = showOff(
    { x: 190, y: 366, k: 1.12, a: 186, b: 312, to: 92, eyes: 0.94, inner: 0.64, fewer: 4 },
    size / 380
  );
  return cloth(size, size, ['eye'], show.join(''), 'embroidery-show');
}
/** Sew a peacock again from the start: place is the element it was put in. */
export function sewAgain(place) {
  const show = place.querySelector('.embroidery-show');
  if (!show || still()) return;
  const copy = show.cloneNode(true); // (a copy starts from the beginning)
  copy.dataset.times = 1 + Number(show.dataset.times ?? 1);
  show.replaceWith(copy);
}

/** A folk-art bird, `size` px across, that looks round and stretches its wing now and then. (`sing` makes it sing.) */
export function folkBird(size) {
  const k = (size * 0.94) / 178;
  const silks = [SILK.red, SILK.orange, SILK.teal, SILK.blue, SILK.teal, SILK.green];
  return cloth(
    size,
    size,
    [],
    '<div class="embroidery-behind"></div>' + perched(bird(silks), size * 0.57, size * 0.82, k, 1, 0)
  );
}
/** A bird hops and sings for four seconds: place is the element it was put in. */
export function sing(place) {
  const behind = place.querySelector('.embroidery-behind');
  if (!behind || behind.firstChild || still()) return;
  behind.innerHTML = '<i></i>'; // (it sings while there's anything in it)
  setTimeout(() => (behind.innerHTML = ''), 4000);
}

/** A big round flower, `size` px across, its rings turning a little: 'rose', 'sea' or 'pink'. */
export const flower = (size, name = 'rose') =>
  cloth(size, size, [`${name}-ring`, `${name}-heart`], rosette(name, size / 2, size / 2, size / 114));

/** One of the smaller patterns, `size` px across: 'daisy', 'daisy-blue', 'tulip', 'tulip-teal', 'carnation' or 'carnation-red'. */
export function small(size, name = 'daisy') {
  const [x, y, k] = name.startsWith('daisy')
    ? [0, 0, 1.36]
    : name.startsWith('tulip')
      ? [0, 44, 1.5]
      : [0, 40, 1.24];
  return cloth(size, size, [name], whole('-50 -50 100 100', sewn(name, x, y, 0, k)));
}

/** Berries and leaves on a stem, `size` px across. */
export const sprig = (size) =>
  cloth(
    size,
    size,
    ['leaf', 'leaf-teal', 'frond', 'berries', 'berries-gold'],
    whole(
      '-52 -98 104 104',
      stem('M0 2C-8-20 8-40 0-60', SILK.green, 3.4) +
        sewn('leaf', -2, -14, -58, 1) +
        sewn('leaf-teal', 1, -22, 52, 1) +
        sewn('frond', 3, -42, 64, 1) +
        sewn('berries-gold', -2, -38, -46, 1) +
        sewn('berries', 0, -58, 0, 1.24)
    )
  );

/** A heart with a smaller one in it, `size` px across, beating. */
export function sewnHeart(size) {
  const k = (size * 0.9) / 88;
  return cloth(
    size,
    size,
    [],
    sprite(
      'embroidery-heart',
      size / 2 - 44 * k,
      size * 0.06,
      88 * k,
      79 * k,
      '-44 -75 88 79',
      heart(SILK.red, SILK.gold, SILK.teal)
    )
  );
}

/** A needle sewing a border across a box of `w` x `h` px, a stitch at a time. */
export function sewing(w, h) {
  const u = Math.min(h / 96, w / 150);
  return cloth(
    w,
    h,
    ['daisy', 'daisy-blue', 'berries', 'berries-gold', 'frond'],
    needlework({ W: w, u, U: w / u, row: h / 2 / u + 3 }),
    'embroidery-cut'
  );
}

/** A tree of flowers, `size` px tall. */
export const flowerTree = (size) =>
  cloth(
    size,
    size,
    [
      'rose-ring',
      'rose-heart',
      'sea-ring',
      'sea-heart',
      'pink-ring',
      'pink-heart',
      'daisy',
      'daisy-blue',
      'tulip',
      'carnation',
      'leaf',
      'leaf-teal',
      'berries',
      'berries-gold',
    ],
    whole('-255 -503 510 510', tree() + bloom('rose', 0, -432, 1.12))
  );

/** A garland of flowers, across a box of `w` x `h` px. */
export function flowerGarland(w, h) {
  const k = Math.min(w / 412, h / 116);
  return cloth(
    w,
    h,
    [
      'rose-ring',
      'rose-heart',
      'sea-ring',
      'sea-heart',
      'daisy',
      'carnation',
      'leaf',
      'leaf-teal',
      'frond',
      'berries',
      'berries-gold',
    ],
    screen(put(garland(), w / 2, h / 2 - 50 * k, k)),
    'embroidery-cut'
  );
}

/** One of a peacock's feathers, `size` px across. */
export const peacockFeather = (size) =>
  cloth(
    size,
    size,
    ['eye'],
    whole('-16 -270 282 282', `<g transform="translate(6 2) rotate(42)">${feather(330, 1.12)}</g>`)
  );

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

// The silks: in shade, as it is, in the light, and its shine.
const SILK = {
  red: ['#9c0f1b', '#d4242a', '#f94f41', '#ffb4a0'],
  pink: ['#a01f58', '#e24584', '#ff86b0', '#ffd6e4'],
  orange: ['#b04610', '#ec7322', '#ffa14c', '#ffdfb4'],
  gold: ['#a5660f', '#e6a126', '#ffcd55', '#fff3c4'],
  cream: ['#ab9a7c', '#e2d3b2', '#fff4dc', '#ffffff'],
  green: ['#145a2c', '#2b9447', '#66c465', '#c9f5b4'],
  moss: ['#405c18', '#708f28', '#a4c34c', '#e6f5ac'],
  teal: ['#0a686e', '#149f9b', '#46d6c6', '#c2fff4'],
  blue: ['#1c3088', '#3458cd', '#6f92ff', '#d2deff'],
  plum: ['#4c1b6d', '#7c39ab', '#b073db', '#ecd4fb'],
};

const CLOTH = '#120d0e';

/** A little more or less (-1 to 1), always the same for the same `i`: nobody sews quite evenly. */
function uneven(i) {
  return Math.sin(i * 12.9 + 1.3) * Math.cos(i * 4.7);
}

/** `stitches` turned by `a` degrees about (0, 0), made `k` times as big, and moved to (x, y). */
function turned(stitches, a, x = 0, y = 0, k = 1) {
  const [c, s] = [Math.cos((a * Math.PI) / 180) * k, Math.sin((a * Math.PI) / 180) * k];
  // both ends of each stitch, turned and moved
  return stitches.map(([x0, y0, x1, y1]) => [
    x0 * c - y0 * s + x,
    x0 * s + y0 * c + y,
    x1 * c - y1 * s + x,
    x1 * s + y1 * c + y,
  ]);
}

/** `stitches` the other way round, left for right. */
function mirrored(stitches) {
  return stitches.map(([x0, y0, x1, y1]) => [-x0, y0, -x1, y1]);
}

/** A number cut to 1 decimal: there are thousands of stitches, and that's near enough for one. */
function f1(n) {
  return Math.round(n * 10) / 10;
}

// Which tone each stitch of a shape is in, by turns: 0 in shade, 1 as it is, 2 in the light.
const TONES = [1, 2, 1, 0, 2, 1, 1, 0];

/** `stitches` drawn, `w` thick, in a silk (one of SILK); the shine is between `from` and `to` (parts of a stitch's length). */
function sew(stitches, silk, w = 2.4, from = 0.36, to = 0.66) {
  const d = ['', '', '', ''];
  stitches.forEach(([x0, y0, x1, y1], i) => {
    // a stitch goes with the others of its tone, and its shine (the last of `d`) with the other
    // shines
    const [dx, dy] = [x1 - x0, y1 - y0];
    d[TONES[i % 8]] += `M${f1(x0)} ${f1(y0)}l${f1(dx)} ${f1(dy)}`;
    const [p, q] = [from + uneven(i) * 0.06, to + uneven(i + 3) * 0.06];
    d[3] += `M${f1(x0 + dx * p)} ${f1(y0 + dy * p)}l${f1(dx * (q - p))} ${f1(dy * (q - p))}`;
  });
  return inTones(d, silk, w);
}

/** Something sewn, `w` thick: `d` is four paths, one for each tone of its silk, the shine last. */
function inTones(d, silk, w) {
  return (
    line(d[0], silk[0], w) +
    line(d[1], silk[1], w) +
    line(d[2], silk[2], w) +
    line(d[3], silk[3], w * 0.36, 0.72)
  );
}

/** The outline of a smooth closed shape through `pts` ([x, y] each; one given twice is a corner), as many short sides. */
function smooth(pts, sides = 6) {
  const n = pts.length;
  const out = [];
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [pts[(i + n - 1) % n], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]];
    for (let j = 0; j < sides; j++) {
      const t = j / sides;
      out.push(
        [0, 1].map(
          // (k: 0 for x, 1 for y. This is the curve that goes through all the points, a Catmull-Rom
          // spline)
          (k) =>
            0.5 *
            (2 * b[k] +
              (c[k] - a[k]) * t +
              (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
              (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)
        )
      );
    }
  }
  return out;
}

/** The stitches that fill an outline: side by side, `gap` apart, running towards `a` (degrees, 0 is up). */
function filled(outline, a, gap = 2) {
  // (the outline is turned so that the stitches lie level, which makes them easy to find, and they're turned back)
  const [c, s] = [Math.sin((a * Math.PI) / 180), -Math.cos((a * Math.PI) / 180)];
  const pts = outline.map(([x, y]) => [x * c + y * s, y * c - x * s]);
  const ys = pts.map(([, y]) => y);
  const out = [];
  for (let y = Math.min(...ys) + gap * 0.6, i = 0; y < Math.max(...ys) - gap * 0.3; y += gap, i++) {
    const xs = [];
    pts.forEach(([x0, y0], j) => {
      // where the edge from this corner to the next one crosses the line at y
      const [x1, y1] = pts[(j + 1) % pts.length];
      if (y0 <= y !== y1 <= y) xs.push(x0 + ((y - y0) * (x1 - x0)) / (y1 - y0));
    });
    xs.sort((m, n) => m - n);
    for (let j = 0; j + 1 < xs.length; j += 2) {
      const [m, n] = [xs[j] + uneven(i) * gap * 0.22, xs[j + 1] + uneven(i + 5) * gap * 0.22];
      if (n - m > gap * 0.4) out.push([m * c - y * s, m * s + y * c, n * c - y * s, n * s + y * c]);
    }
  }
  return out;
}

/** A petal that points up from (0, 0): `n` stitches that fan out from `foot` wide, `from` away, to `wide` wide, `to` away. Its end is round by `dome`; every other stitch stops short of it by `nick`, so that two colours run into each other. */
function petal(n, from, to, foot, wide, dome = 0, nick = 0) {
  return Array.from({ length: n }, (_, i) => {
    // one stitch: it leans out more, the further it is from the petal's middle
    const t = ((i + 0.5) / n) * 2 - 1;
    const end = to - dome * t * t - (i % 2 ? nick : 0) + uneven(i) * 0.7;
    return [(t * foot) / 2, -from, (t * wide) / 2, -end];
  });
}

/** The same stitches `m` times, all the way round (0, 0). */
function around(m, stitches, turn = 0) {
  return Array.from({ length: m }, (_, i) => turned(stitches, (360 / m) * i + turn)).flat();
}

/** A knot of silk, or many: little round ones, `q` from their middle to their edge, at each of `spots` ([x, y]). */
function knots(spots, q, silk) {
  return (
    area(spots.map(([x, y]) => ring(x, y, q)).join(''), silk[1]) +
    area(spots.map(([x, y]) => ring(x - q * 0.14, y - q * 0.18, q * 0.68)).join(''), silk[2]) +
    area(spots.map(([x, y]) => ring(x - q * 0.3, y - q * 0.36, q * 0.26)).join(''), silk[3])
  );
}

/** Where `m` things go, evenly, `q` from (x, y). */
function circle(m, q, x = 0, y = 0, turn = 0) {
  return Array.from({ length: m }, (_, i) => go(x, y, (360 / m) * i + turn, q));
}

/** A stem along the path `d`, `w` thick, in stem stitch: a cord of short stitches in a silk. */
const stem = (d, silk, w = 3.6) =>
  line(d, silk[0], w) +
  `<path d="${d}" style="stroke:${silk[2]};stroke-width:${fx(w * 0.62)};stroke-dasharray:${fx(w * 1.15)} ${fx(w * 0.62)};stroke-linecap:butt"/>`;

/** A big round flower, 104 across, sewn in rings: its outer petals in `a`, darker inside in `b`; a ring of little ones in `c`; its heart in `d`. */
const ROSE = {
  /** Its outer ring: `m` petals, in the silks `a` and `b`. */
  outside: (a, b, m = 8) => {
    const at = (q) => 2 * q * Math.tan(Math.PI / m); // how wide a petal can be, `q` from the middle
    return (
      sew(around(m, petal(11, 30, 54, at(30) - 2.5, at(43) - 2.5, 11)), a) +
      sew(around(m, petal(9, 23, 39, at(23) - 2.5, at(36) - 3, 4, 5)), b, 2.4, 0.2, 0.5)
    );
  },
  /** What's inside a ring of `m`: little petals in the silk `c`, a heart in `d`. */
  inside: (c, d, m = 8) =>
    sew(around(m, petal(5, 12.5, 21, 6, 12, 3), 180 / m), c) +
    sew(filled(smooth(circle(8, 8)), 60, 1.9), d) +
    knots(circle(m, 12.5), 1.7, SILK.cream),
};

/** A daisy, 66 across: `m` narrow petals in the silk `a` and a round heart in `b`. */
function daisy(a, b, m = 12) {
  return (
    sew(around(m, petal(4, 11, 33, 4, 10.5, 4)), a) +
    sew(filled(smooth(circle(8, 8.5)), 30, 1.9), b) +
    knots(circle(9, 5.6), 1.1, SILK.orange)
  );
}

/** A tulip from the side, 48 wide and 60 tall, its foot at (0, 0): two outer petals in the silk `a`, one between them in `b`, and a little of `c`. */
function tulip(a, b, c = SILK.gold) {
  const side = filled(
    smooth([
      [0, 0],
      [0, 0],
      [-15, -7],
      [-23, -26],
      [-21, -50],
      [-21, -50],
      [-11, -36],
      [-5, -20],
    ]),
    8,
    2
  );
  const middle = filled(
    smooth([
      [0, -8],
      [0, -8],
      [-8, -24],
      [-8, -38],
      [0, -56],
      [0, -56],
      [8, -38],
      [8, -24],
    ]),
    0,
    2
  );
  return (
    sew(middle, b) +
    sew([...side, ...mirrored(side)], a) +
    sew(
      filled(
        smooth([
          [0, -18],
          [0, -18],
          [-3.6, -28],
          [0, -40],
          [0, -40],
          [3.6, -28],
        ]),
        90,
        1.9
      ),
      c
    )
  );
}

/** A carnation from the side, 70 wide and 58 tall, its foot at (0, 0): a cup, and a fan of toothed petals in the silk `a`, the inner ones in `b`. */
function carnation(a, b, cup = SILK.green) {
  /** `m` petals in a fan `spread` degrees wide, from `from` to `to` away; `n` stitches each. */
  const fan = (m, from, to, spread, n) =>
    // petal number `i`, turned to its place in the fan
    Array.from({ length: m }, (_, i) =>
      turned(
        petal(
          n,
          from,
          to,
          (from * spread * Math.PI) / 180 / m - 1,
          (to * spread * Math.PI) / 180 / m - 1.8,
          3
        ),
        ((i + 0.5) / m - 0.5) * spread,
        0,
        -6
      )
    ).flat();
  return (
    sew(fan(7, 27, 48, 136, 7), a) +
    sew(fan(5, 15, 31, 112, 7), b, 2.4, 0.2, 0.5) +
    sew(
      filled(
        smooth([
          [0, 2],
          [0, 2],
          [-9, -8],
          [-11, -21],
          [-11, -21],
          [0, -17],
          [11, -21],
          [11, -21],
          [9, -8],
        ]),
        0,
        2
      ),
      cup
    )
  );
}

/** A leaf, `l` long and `w` wide, pointing up from (0, 0): sewn from its middle out, its left side in the silk `a` and its right in `b`. */
function leaf(l, w, a, b = a) {
  const n = Math.max(5, Math.round(l / 2.5));
  const half = Array.from({ length: n }, (_, i) => {
    // a stitch from the leaf's middle up and out to its edge, which is widest near its foot
    const t = (i + 0.3) / n;
    const out = Math.sin(Math.PI * Math.min(1, t * 1.04) ** 0.8) * (w / 2);
    return [-0.7, -t * l * 0.94, -out - 0.8, -t * l * 0.94 - Math.min(out * 0.85, l * 0.2 + 1)];
  });
  return sew(half, a, 2.3) + sew(mirrored(half), b, 2.3, 0.2, 0.5);
}

/** Stitches from `q0` to `q1` away from (0, 0), all the way round: `n` of them. */
function rays(n, q0, q1) {
  // ray number `i`: where it starts, and where it ends
  return Array.from({ length: n }, (_, i) => [
    ...go(0, 0, (360 / n) * i, q0),
    ...go(0, 0, (360 / n) * i, q1 + uneven(i) * 0.7),
  ]);
}

/** Berries in a silk, on little stalks of another, from (0, 0) up: `spots` are where ([x, y]). */
function berries(spots, silk, stalk = SILK.moss) {
  return (
    line(
      spots.map(([x, y]) => `M0 0Q${fx(x * 0.2)} ${fx(y * 0.7)} ${fx(x)} ${fx(y)}`).join(''),
      stalk[1],
      1.8
    ) +
    spots
      .map(([x, y]) => put(sew(rays(12, 0.6, 5), silk, 2.5) + knots([[0, 0]], 1.2, silk), x, y, 1))
      .join('')
  );
}

/** A heart in the silk `a`, 80 wide and 74 tall, its point at (0, 0), with a smaller one inside it in `b`, and knots in `c`. */
function heart(a, b, c) {
  /** Its outline, `k` times as big and moved down by `y`. */
  const at = (k, y) =>
    smooth(
      [
        [0, 0],
        [0, 0],
        [-18, -17],
        [-37, -40],
        [-34, -62],
        [-18, -69],
        [0, -54],
        [0, -54],
        [18, -69],
        [34, -62],
        [37, -40],
        [18, -17],
      ].map(([x, v]) => [x * k, v * k + y])
    );
  /** The left half of an outline (`o`). */
  const half = (o) => o.map(([x, y]) => [Math.min(x, 0), y]);
  const big = filled(half(at(1, 0)), 62, 2.1);
  const small = filled(half(at(0.52, -16)), 62, 2.1);
  return (
    sew([...big, ...mirrored(big)], a) +
    area(
      `M${at(0.6, -13.2)
        .map(([x, y]) => `${fx(x)} ${fx(y)}`)
        .join('L')}Z`,
      CLOTH
    ) +
    sew([...small, ...mirrored(small)], b) +
    knots(circle(6, 5.2, 0, -36), 1.7, c) +
    knots([[0, -36]], 2.4, c)
  );
}

/** The eye of a bird, `q` across to each side, at (x, y): a cream ring round a black knot. */
const eye = (x, y, q) =>
  oval(x, y, q, SILK.cream[2]) +
  oval(x, y, q * 0.62, '#16100f') +
  oval(x - q * 0.2, y - q * 0.24, q * 0.2, '#fff');

/** Little stitches scattered in rows, like a bird's small feathers: at each of `spots` ([x, y]), a V, `q` big, in a colour. */
const ticks = (spots, q, colour) =>
  line(
    spots
      .map(([x, y]) => `M${fx(x - q)} ${fx(y - q * 0.8)}L${fx(x)} ${fx(y)}L${fx(x + q)} ${fx(y - q * 0.8)}`)
      .join(''),
    colour,
    1.5
  );

/**
 * A folk-art bird that looks to the right, about 130 wide and 100 tall,
 * standing on (0, 0). In three parts, so that they can move: { body, wing,
 * head }. The wing turns about (12, -56), the head about (30, -62). Its
 * silks: body, breast, wing, wing tips, tail, the tail's other side.
 */
function bird([a, b, c, d, e, f]) {
  const outline = smooth([
    [-36, -36],
    [-36, -36],
    [-14, -22],
    [10, -18],
    [29, -30],
    [37, -50],
    [40, -70],
    [28, -76],
    [18, -64],
    [2, -58],
    [-18, -50],
  ]);
  const breast = smooth([
    [8, -21],
    [24, -28],
    [33, -46],
    [36, -62],
    [28, -60],
    [22, -44],
    [10, -32],
  ]);
  // the tail: long feathers, each with a berry at its end
  const tail = [-104, -88, -72, -56, -40]
    .map((t, i) => {
      // a feather, its two colours changing sides from one to the next, and the berry at its tip
      const l = [46, 58, 64, 60, 50][i];
      const [x, y] = go(-30, -36, t, l + 2.5);
      return (
        `<g transform="translate(-30 -36) rotate(${t})">${leaf(l, 17, i % 2 ? e : f, i % 2 ? f : e)}</g>` +
        knots([[x, y]], 4.4, i % 2 ? c : a)
      );
    })
    .join('');
  const body =
    line('M2-20L-1-3M14-20L15-3M-9-1L-1-3L4 0M7-1L15-3L20 0', SILK.gold[1], 2.6) +
    tail +
    sew(filled(outline, 68, 2), a) +
    sew(filled(breast, 20, 2), b) +
    ticks(
      [
        [-20, -38],
        [-8, -32],
        [-6, -44],
        [6, -28],
      ],
      3.4,
      SILK.cream[2]
    );
  // the wing: its top, a row of dots, and long feathers
  const top = smooth([
    [16, -56],
    [10, -65],
    [-4, -64],
    [-14, -54],
    [-8, -45],
    [6, -44],
  ]);
  const feathers = [-66, -80, -94, -108]
    .map((t, i) => turned(petal(6, 0, [38, 45, 46, 38][i], 6, 12.5, 5), t, -4 + i * 2.4, -61 + i * 4.6))
    .flat();
  const wing =
    sew(feathers, d) +
    sew(filled(top, 40, 2), c) +
    knots(
      [
        [-9, -58],
        [-13, -52],
        [-8, -47],
        [-1, -46],
      ],
      1.8,
      SILK.cream
    );
  const head =
    // a crest, the head, a beak, the eye
    line('M34-86Q32-96 26-100M38-87Q39-98 37-104M42-86Q47-95 49-100', SILK.gold[1], 1.8) +
    knots(
      [
        [26, -101],
        [37, -105],
        [49, -101],
      ],
      2.8,
      b
    ) +
    sew(
      filled(
        smooth([
          [50, -81],
          [50, -69],
          [68, -72],
          [68, -72],
        ]),
        90,
        1.5
      ),
      SILK.gold,
      2
    ) +
    sew(
      filled(
        smooth([
          [24, -72],
          [28, -85],
          [40, -89],
          [52, -82],
          [54, -72],
          [44, -62],
          [30, -60],
        ]),
        30,
        2
      ),
      a
    ) +
    eye(42, -76, 5);
  return { body, wing, head };
}

/** A peacock from the front, its head turned to the right, 100 wide and 188 tall, standing on (0, 0): { body, head }. The head turns about (0, -132). */
function peacock() {
  const S = SILK;
  /** Both halves of something, sewn from the middle out: `half` is its left one (as for `smooth`), `a` and `gap` as for `filled`. */
  const both = (half, a, gap = 2) => {
    const list = filled(smooth(half), a, gap);
    return [...list, ...mirrored(list)];
  };
  /** Cloth left bare round something (given as half its outline), `w` / 2 wide, so that it stands out from its tail. */
  const bare = (half, w = 9) => {
    const pts = smooth(half);
    /** The half as it is (`s` = 1), or the other one (-1). */
    const d = (s) => `M${pts.map(([x, y]) => `${fx(x * s)} ${fx(y)}`).join('L')}Z`;
    return `<path d="${d(1)}${d(-1)}" style="fill:${CLOTH};stroke:${CLOTH};stroke-width:${w};stroke-linejoin:round"/>`;
  };
  const wing = [
    [-20, -92],
    [-34, -84],
    [-42, -62],
    [-38, -38],
    [-26, -20],
    [-26, -20],
    [-24, -50],
  ];
  const neck = [
    [0, -140],
    [-8, -139],
    [-10, -122],
    [-15, -104],
    [-26, -84],
    [-29, -62],
    [-20, -44],
    [0, -36],
  ];
  const stalks = [-34, -17, 0, 17, 34];
  const skull = [
    [-9, -132],
    [-13, -146],
    [-7, -158],
    [5, -160],
    [14, -152],
    [14, -142],
    [8, -132],
  ];
  const body =
    bare(wing) +
    bare(neck, 10) +
    line('M-13-26L-15-4M13-26L15-4M-25-1L-15-4L-15 0L-15-4L-7-1M7-1L15-4L15 0L15-4L25-1', S.gold[1], 3) +
    // folded wings at its sides
    sew(both(wing, 12), S.orange) +
    sew(
      both(
        [
          [-34, -76],
          [-41, -60],
          [-37, -40],
          [-30, -30],
          [-32, -54],
        ],
        12
      ),
      S.gold
    ) +
    // the neck and breast, then the belly
    sew(both(neck, 58), S.blue) +
    sew(
      both(
        [
          [0, -62],
          [-26, -66],
          [-26, -46],
          [-15, -27],
          [0, -20],
        ],
        60
      ),
      S.teal
    ) +
    // its small feathers, in rows, and a necklace
    ticks(
      [
        [-9, -88],
        [9, -88],
        [0, -80],
        [-17, -79],
        [17, -79],
        [-9, -71],
        [9, -71],
        [0, -96],
        [0, -63],
      ],
      4.6,
      S.gold[2]
    ) +
    ticks(
      [
        [-9, -52],
        [9, -52],
        [0, -44],
        [-9, -36],
        [9, -36],
        [0, -28],
      ],
      4.2,
      S.cream[2]
    ) +
    knots(
      [
        [-13, -108],
        [-8, -104],
        [0, -102.5],
        [8, -104],
        [13, -108],
      ],
      2.4,
      S.gold
    );
  const head =
    line(stalks.map((a) => `M0-150L${go(0, -152, a, 32).map(fx).join(' ')}`).join(''), CLOTH, 12) +
    `<path d="M${smooth(skull)
      .map(([x, y]) => `${fx(x)} ${fx(y)}`)
      .join('L')}Z" style="fill:${CLOTH};stroke:${CLOTH};stroke-width:9"/>` +
    line('M14-148L30-145', CLOTH, 16) +
    // its crest: stalks with a knot on each
    line(stalks.map((a) => `M0-156L${go(0, -152, a, 30).map(fx).join(' ')}`).join(''), S.gold[1], 1.9) +
    knots(
      stalks.map((a) => go(0, -152, a, 32)),
      3.8,
      S.pink
    ) +
    sew(
      filled(
        smooth([
          [12, -153],
          [12, -143],
          [29, -145],
          [29, -145],
        ]),
        90,
        1.8
      ),
      S.gold,
      2
    ) +
    sew(filled(smooth(skull), 30, 2), S.blue) +
    line('M-4-153Q4-158 11-152M-3-140Q5-135 11-141', S.cream[2], 2.4) +
    eye(4, -147, 4.4);
  return { body, head };
}

/** The eye of a peacock's feather, 72 wide and 84 tall about (0, 0). */
function featherEye() {
  const S = SILK;
  // fronds, and rings inside them, each a colour of its own
  const list =
    sew(rays(36, 25, 35), S.moss, 2.6) +
    sew(rays(44, 17, 27), S.gold, 2.6) +
    sew(rays(30, 9, 18), S.teal, 2.6) +
    sew(
      filled(
        smooth([
          [0, 9],
          [-8, 4],
          [-9, -4],
          [-4, -8],
          [0, -5],
          [4, -8],
          [9, -4],
          [8, 4],
        ]),
        40,
        1.8
      ),
      S.plum,
      2.2
    );
  return put(list, 0, 0, 1, 1.17);
}

/**
 * A feather `l` long that points up from (0, 0), its eye `k` times its usual
 * size: a shaft, with fronds down both sides, and the eye at its end. (Its
 * fronds aren't drawn with `sew`: a tail has thousands of them. They're nearly
 * all alike, and both sides are the same but for the silk.)
 */
function feather(l, k) {
  const end = l - 46 * k; // the middle of the eye
  const d = ['', '', '', ''];
  let [frond, shine, x, up] = ['', '', 0, 0];
  for (let y = 34, i = 0; y < end - 34 * k; y += 6, i++) {
    if (y < 206) {
      // (they get longer, up to here)
      const w = (5 + 14 * Math.min(1, (y - 30) / 170)) * k;
      frond = `l-${f1(w)}-${f1(w * 0.95)}`;
      shine = `l-${f1(w * 0.3)}-${f1(w * 0.28)}`;
      [x, up] = [f1(w * 0.36), w * 0.34];
    }
    d[TONES[i % 8]] += `M0-${y}${frond}`;
    d[3] += `M-${x}-${f1(y + up)}${shine}`;
  }
  return (
    inTones(d, SILK.green, 2.7) +
    `<g transform="scale(-1 1)">${inTones(d, SILK.teal, 2.7)}</g>` +
    line(`M0-4V${fx(-end)}`, SILK.gold[1], 2.6) +
    sewn('eye', 0, -end, 0, k)
  );
}

// The way a loop of thread hangs from the needle's eye, to the last stitch.
const THREAD = 'M-20 3C-40 26-104 6-102-28S-84-52-75-36';

// The needle, 92 long, lying along the x axis with its point at (0, 0); its eye is at (-84, 0).
const NEEDLE =
  area('M0 0Q-10-2.6-30-3H-82Q-92-3-92 0Q-92 3-82 3H-30Q-10 2.6 0 0Z', '#9aa6b4') +
  area('M0 0Q-10-2.6-30-3H-82Q-92-3-92 0Q-60-.8 0 0Z', '#f4f8ff') +
  area('M-87 0Q-87-1.5-84-1.5H-75Q-73-1.5-73 0Q-73 1.5-75 1.5H-84Q-87 1.5-87 0Z', '#17110f');

// Every flower and leaf the design has, and how it's sewn.
const PATTERNS = {
  'rose-ring': () => ROSE.outside(SILK.red, SILK.orange), // the red rose: its outer petals
  'rose-heart': () => ROSE.inside(SILK.cream, SILK.gold), // the red rose: what's inside them
  'sea-ring': () => ROSE.outside(SILK.teal, SILK.blue, 7), // the teal rose, with seven petals
  'sea-heart': () => ROSE.inside(SILK.gold, SILK.red, 7), // the teal rose: what's inside them
  'pink-ring': () => ROSE.outside(SILK.pink, SILK.red, 7), // the pink rose, with seven petals too
  'pink-heart': () => ROSE.inside(SILK.cream, SILK.teal, 7), // the pink rose: what's inside them
  daisy: () => daisy(SILK.cream, SILK.gold), // a white daisy
  'daisy-blue': () => daisy(SILK.blue, SILK.gold, 10), // a blue daisy, with ten petals
  tulip: () => tulip(SILK.orange, SILK.red), // an orange tulip
  'tulip-teal': () => tulip(SILK.teal, SILK.cream, SILK.red), // a teal tulip
  carnation: () => carnation(SILK.pink, SILK.red), // a pink carnation
  'carnation-red': () => carnation(SILK.red, SILK.gold), // a red carnation
  leaf: () => leaf(40, 17, SILK.green, SILK.moss), // a green leaf
  'leaf-teal': () => leaf(40, 15, SILK.teal, SILK.green), // a slimmer leaf, in teal
  frond: () => leaf(28, 10, SILK.moss), // one of the small leaves along a frond
  // three red berries on a sprig
  berries: () =>
    berries(
      [
        [-13, -17],
        [0, -28],
        [13, -17],
      ],
      SILK.red
    ),
  // three gold berries, a little closer together
  'berries-gold': () =>
    berries(
      [
        [-12, -16],
        [0, -26],
        [12, -16],
      ],
      SILK.gold
    ),
  eye: () => featherEye(), // the eye at the end of a peacock's feather
};

/** The patterns, or some of them, for a drawing's <defs>: each is sewn once there, and `sewn` puts it wherever it's wanted. */
const patterns = (names = Object.keys(PATTERNS)) =>
  names.map((name) => `<g id="embroidery-${name}">${PATTERNS[name]()}</g>`).join('');

/** One of the patterns, its foot (or its middle) at (x, y), turned by `a` degrees, `k` times its size. */
const sewn = (name, x, y, a = 0, k = 1) =>
  `<use href="#embroidery-${name}" transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(a)}) scale(${+k.toFixed(3)})"/>`;

/** A whole big flower ('rose', 'sea' or 'pink'), `k` times its size, its middle at (x, y): its ring of petals and its heart. */
const bloom = (name, x, y, k = 1) => sewn(`${name}-ring`, x, y, 0, k) + sewn(`${name}-heart`, x, y, 0, k);

/** `half` a design and the same again the other way round, either side of x = 0. */
const twice = (half) => half + `<g transform="scale(-1 1)">${half}</g>`;

/** Where the parts of the design go, in a window of this shape. All in units, `u` px each: { U, V: the window in units, wide, u, row: the needle's border }. */
function clothPlan(W, H) {
  const wide = W > H * 1.15;
  const u = wide ? H / 620 : W / 412;
  const [U, V] = [W / u, H / u];
  return {
    W,
    H,
    wide,
    u,
    U,
    V,
    row: wide ? V - 25 : Math.min(V * 0.565, V - 198), // the middle of the border (clear of the birds' crests)
    foot: wide ? V - 52 : V - 5, // where the birds' heart stands
    // a tree of flowers either side of a wide screen: how far from the middle, and how big
    tree: wide && { x: Math.max(U * 0.315, U / 2 - 235), k: Math.min(1.12, (U / 2 - 142) / 330) },
  };
}

/** The top of a phone's design: a garland from corner to corner, about x = 0. */
const garland = () =>
  twice(
    stem('M30 60C62 88 88 74 112 48S160 10 214 34', SILK.green) +
      stem('M112 48C122 74 140 82 158 76', SILK.green, 2.8) +
      sewn('leaf', 40, 68, 150, 0.8) +
      sewn('leaf-teal', 52, 72, 40, 0.72) +
      sewn('leaf', 92, 68, 170, 0.72) +
      sewn('leaf-teal', 150, 22, 10, 0.62) +
      sewn('frond', 172, 18, 150, 0.8) +
      sewn('berries', 158, 76, 128, 0.7) +
      sewn('berries-gold', 66, 80, 176, 0.72) +
      sewn('daisy', 76, 52, 0, 0.74) +
      bloom('sea', 122, 40, 0.62) +
      sewn('carnation', 194, 32, 222, 0.78)
  ) + bloom('rose', 0, 46, 0.84);

/** A vine down each side of a phone, from `y0` to `y1`, `x` from the middle. */
function vines(x, y0, y1) {
  const n = Math.max(1, Math.round((y1 - y0) / 78));
  const l = (y1 - y0) / n;
  let d = `M${fx(x)} ${fx(y0)}`;
  let out = '';
  for (let i = 0; i < n; i++) {
    const y = y0 + i * l;
    d += `q${fx(-9)} ${fx(l * 0.25)} 0 ${fx(l * 0.5)}t0 ${fx(l * 0.5)}`;
    out += sewn('frond', x - 4, y + l * 0.2, -62, 0.8) + sewn('frond', x + 4, y + l * 0.7, 62, 0.8);
    out += [
      sewn('daisy', x + 2, y + l * 0.46, 0, 0.42),
      sewn('berries', x - 2, y + l * 0.62, -40, 0.62),
      sewn('daisy-blue', x - 2, y + l * 0.46, 0, 0.44),
      sewn('berries-gold', x - 2, y + l * 0.62, -40, 0.62),
    ][i % 4];
  }
  return twice(stem(d, SILK.green, 2.8) + out);
}

/** The flowers round the birds' feet, about x = 0 and up from y = 0. `wide`: for a wide screen, where it's a bit narrower. */
const bouquet = (wide) =>
  twice(
    stem('M14-16C36-4 50-14 66-26', SILK.green, 3.2) +
      stem('M120-20C150-12 168-22 180-44', SILK.green, 3.2) +
      sewn('leaf', 40, -12, 28, 0.8) +
      sewn('leaf-teal', 76, -34, -12, 0.72) +
      sewn('leaf', 150, -34, 14, 0.84) +
      sewn('leaf-teal', 156, -18, 118, 0.7) +
      sewn('frond', 88, -14, 140, 0.8) +
      sewn('daisy', 62, -22, 0, 0.62) +
      sewn('berries-gold', 146, -20, 160, 0.66) +
      (wide
        ? sewn('daisy-blue', 152, -22, 0, 0.62)
        : sewn('carnation-red', 178, -36, 14, 0.74) + sewn('daisy-blue', 168, -14, 0, 0.52))
  );

/** A tree of flowers for the side of a wide screen, about x = 0 and up from y = 0: 330 wide and 520 tall. */
const tree = () =>
  // the trunk, then its branches: each half the same
  stem('M0 0C-14-70 12-130 0-200S-10-330 0-410', SILK.green, 4.4) +
  twice(
    stem('M-2-44C40-60 74-44 104-92', SILK.green) +
      stem('M4-160C48-168 92-176 116-232', SILK.green) +
      stem('M0-300C34-306 70-318 84-356', SILK.green) +
      stem('M60-172C64-196 58-208 44-222', SILK.green, 2.8) +
      stem('M62-326C92-322 112-318 124-334', SILK.green, 2.6) +
      stem('M70-52C94-34 112-38 128-28', SILK.green, 2.6) +
      sewn('leaf', 26, -54, 20, 0.95) +
      sewn('leaf-teal', 56, -58, 128, 0.9) +
      sewn('leaf', 30, -166, 128, 0.95) +
      sewn('leaf-teal', 88, -184, 142, 0.95) +
      sewn('leaf', 98, -192, -22, 0.8) +
      sewn('leaf-teal', 26, -304, 134, 0.9) +
      sewn('leaf', 48, -312, -4, 0.85) +
      sewn('leaf', 14, -372, 48, 0.9) +
      sewn('leaf-teal', 10, -248, 58, 0.8) +
      sewn('berries', 44, -222, -24, 0.9) +
      sewn('berries-gold', 128, -28, 76, 0.9) +
      sewn('daisy', 36, -108, 0, 0.7) +
      bloom('sea', 116, -112, 0.82) +
      sewn('carnation', 116, -230, 24, 1.05) +
      sewn('tulip', 86, -352, 22, 0.98) +
      sewn('daisy-blue', 66, -272, 0, 0.62) +
      sewn('berries', 124, -333, 26, 0.86)
  ) +
  sewn('daisy', 0, -196, 0, 0.86) +
  bloom('pink', 0, -298, 0.66);

/** Little stitches all over the cloth, `U` x `V` units, very faint: lines of running stitch that cross, and a small flower where they do. Not where `taken` ([x, y, [how far across, how far down]] each) says there's something. */
function quilting(U, V, taken) {
  const step = 62;
  /** Is there nothing at (x, y), nor within `q` more of it? */
  const free = (x, y, q = 0) =>
    !taken.some(([a, b, far]) => Math.hypot((x - a) / far[0], (y - b) / far[1]) < 1 + q);
  let [lines, flowers, hearts] = ['', '', ''];
  for (let j = 0; j * step * 0.75 < V + step; j++)
    for (let i = -1; i * step < U + step; i++) {
      const [x, y] = [(i + (j % 2) / 2) * step + ((U / 2) % step), j * step * 0.75];
      // (each line from one flower to the next down on each side is in two halves, so that it can stop half way)
      for (const side of [-1, 1])
        for (const t of [0.17, 0.52]) {
          const [a, b] = [x + (side * step * t) / 2, y + step * 0.75 * t];
          const [dx, dy] = [side * step * 0.155, step * 0.2325];
          if (free(a, b) && free(a + dx, b + dy)) lines += `M${f1(a)} ${f1(b)}l${f1(dx)} ${f1(dy)}`;
        }
      if (!free(x, y, 0.06)) continue;
      flowers += circle(4, 4.6, x, y)
        .map(([a, b]) => `M${f1(x + (a - x) * 0.45)} ${f1(y + (b - y) * 0.45)}L${f1(a)} ${f1(b)}`)
        .join('');
      hearts += ring(x, y, 1.1);
    }
  return (
    `<path d="${lines}" style="stroke:#8d5a48;stroke-width:1.5;stroke-opacity:.5;stroke-dasharray:4.4 4.6"/>` +
    line(flowers, '#a8453a', 2.8, 0.62) +
    area(hearts, '#d9a64a', 0.8)
  );
}

const REPEAT = 64;

/** The border the needle sews, `n` patterns long about y = 0: a stem in waves, with a flower or berries in every bend, between two gold lines. */
function border(n) {
  let d = 'M-64 0';
  let out = '';
  for (let i = -1; i <= n; i++) {
    const x = i * REPEAT;
    d += `q16-19 32 0t32 0`;
    out +=
      sewn('frond', x + 6, 1, 118, 0.5) +
      sewn('frond', x + 27, -1, 62, 0.46) +
      sewn('frond', x + 38, -1, 62, 0.5) +
      sewn('frond', x + 59, 1, 118, 0.46) +
      sewn(i % 2 ? 'daisy' : 'daisy-blue', x + 16, 5, 0, 0.36) +
      (i % 2 ? sewn('berries-gold', x + 48, 8, 0, 0.62) : sewn('berries', x + 48, 8, 0, 0.62));
  }
  const l = (n + 2) * REPEAT;
  return (
    line(`M${-REPEAT} -21.5h${l}M${-REPEAT} 21.5h${l}`, CLOTH, 5) +
    `<path d="M${-REPEAT} -21.5h${l}M${-REPEAT} 21.5h${l}" style="stroke:${SILK.gold[1]};stroke-width:2.4;stroke-dasharray:5.5 2.5;stroke-linecap:butt"/>` +
    `<path d="M${-REPEAT} -22h${l}M${-REPEAT} 21h${l}" style="stroke:${SILK.gold[2]};stroke-width:.9;stroke-dasharray:3 5;stroke-dashoffset:-1.2"/>` +
    stem(d, SILK.red, 3) +
    out
  );
}

/** The border being sewn, and the needle that sews it: across `W` px, which are `U` units of `u` px, its middle `row` units down. */
function needlework({ W, u, U, row }) {
  // the border: a window that slides open over it, a stitch at a time, and
  // the border sliding the other way, so that it stays where it is
  const stitch = 16; // units
  const n = Math.ceil(U / stitch);
  const [top, tall] = [(row - 26) * u, 52 * u];
  const secs = { '--d': `${fx(n * 0.7)}s`, 'animation-timing-function': `steps(${n}, end)` }; // (--d: how long it takes to sew)
  const sewnRow = el(
    'embroidery-row',
    { left: '0', top: `${fx(top)}px`, width: '100%', height: `${fx(tall)}px`, ...secs },
    sprite('embroidery-row-in', 0, 0, W, tall, `0 -26 ${fx(U)} 52`, border(Math.ceil(U / REPEAT)), secs)
  );
  // the needle, its point where the next stitch goes in
  return (
    sewnRow +
    el(
      'embroidery-hand',
      { left: '0', top: `${fx(row * u)}px`, '--w': `${fx(W)}px`, '--d': secs['--d'] },
      threaded('embroidery-needle', 0.72 * u, SILK.red)
    )
  );
}

/** A needle with a loop of thread (a silk) in its eye, its point at (0, 0), `k` px a unit. `cls`: the class that moves it. */
const threaded = (cls, k, silk) =>
  sprite(
    cls,
    -112 * k,
    -66 * k,
    120 * k,
    74 * k,
    '-112 -66 120 74',
    line(THREAD, silk[0], 3.4) + line(THREAD, silk[2], 1.6) + `<g transform="rotate(26)">${NEEDLE}</g>`
  );

/** One of the pair of birds, looking to the right (or the left: `way` = -1), standing at (x, y) px; `k` px a unit. `parts`: what `bird` gives; `delay`: when it starts to look round, in s (less than 0: it's part way through already). */
function perched(parts, x, y, k, way, delay) {
  /** One of its parts (`art`), with a class: cut out of the drawing at [a, b], `w` x `h`, turning about (px, py). */
  const part = (cls, art, [a, b, w, h], [px, py] = [0, 0]) =>
    sprite(cls, (a + 100) * k, (b + 114) * k, w * k, h * k, `${a} ${b} ${w} ${h}`, art, {
      'transform-origin': `${fx((px - a) * k)}px ${fx((py - b) * k)}px`,
      '--delay': `${delay}s`,
    });
  return el(
    'embroidery-perch',
    {
      left: `${fx(x - 100 * k)}px`,
      top: `${fx(y - 114 * k)}px`,
      width: `${fx(200 * k)}px`,
      height: `${fx(118 * k)}px`,
      transform: `scaleX(${way})`,
    },
    el(
      'embroidery-bird',
      { '--delay': `${delay}s` },
      part('embroidery-still', parts.body, [-100, -92, 146, 96]) +
        part('embroidery-wing', parts.wing, [-58, -72, 80, 44], [12, -56]) +
        part('embroidery-head', parts.head, [18, -112, 56, 58], [30, -62])
    )
  );
}

/** A big flower that turns, its middle at (x, y) px and `k` px a unit: its ring one way and its heart the other. */
const rosette = (name, x, y, k) =>
  sprite(
    'embroidery-ring',
    x - 56 * k,
    y - 56 * k,
    112 * k,
    112 * k,
    '-56 -56 112 112',
    sewn(`${name}-ring`, 0, 0)
  ) +
  sprite(
    'embroidery-ring embroidery-eye',
    x - 23 * k,
    y - 23 * k,
    46 * k,
    46 * k,
    '-23 -23 46 46',
    sewn(`${name}-heart`, 0, 0)
  );

/** `m` places along an oval's edge, evenly: `a` across and `b` up from (0, 0), from `-to` round over the top to `to` (degrees, 0 is up). [x, y] each. */
function alongOval(m, a, b, to) {
  const pts = [];
  let far = 0;
  for (let i = 0; i <= 240; i++) {
    const t = (((i / 240) * 2 - 1) * to * Math.PI) / 180;
    const [x, y] = [a * Math.sin(t), -b * Math.cos(t)];
    if (i) far += Math.hypot(x - pts[i - 1][0], y - pts[i - 1][1]);
    pts.push([x, y, far]);
  }
  return Array.from({ length: m }, (_, i) => pts.find((p) => p[2] >= (far * i) / (m - 1) - 0.001));
}

/**
 * A peacock that's sewn in a second and then fans out its tail. It stands at
 * (x, y) and is `k` times its usual size; its tail reaches `a` to each side
 * and `b` up, round to `to` degrees; its feathers' eyes are `eyes` times
 * their usual size, and there's a shorter row of them, `inner` times as long
 * and with `fewer` in it. `way`: -1 if it looks to the left. All in units, `u`
 * px each. Returns [the peacock, the glints on its feathers].
 */
function showOff({ x, y, k, a, b, to, eyes, inner, fewer, way = 1 }, u) {
  const [ox, oy] = [x * u, (y - 44 * k) * u]; // where its tail grows from
  let [out, glints] = ['', ''];
  // the tail: long feathers whose eyes are on an oval, and shorter ones between them
  const round = Math.PI * Math.sqrt((a * a + b * b) / 2) * (to / 90); // (how long that oval's edge is, about)
  const most = Math.round(round / (88 * eyes) / 2) * 2 + 1;
  const rows = [
    [most, 1, eyes],
    [most - fewer, inner, eyes * 0.86],
  ];
  rows.forEach(([count, part, q], tier) => {
    /** How far feather number `i` is from the middle one. */
    const aside = (i) => Math.abs(i - (count - 1) / 2);
    alongOval(count, a * part, b * part, to)
      .map(([fxx, fy], i) => [fxx, fy, i])
      // (the ones at the sides first, so that those in the middle are on top)
      .sort((m, n) => aside(n[2]) - aside(m[2]))
      .forEach(([fxx, fy, i]) => {
        // one feather: it opens out to its place, the middle ones first
        const l = Math.hypot(fxx, fy) + 5;
        const w = 78 * q;
        out += sprite(
          'embroidery-feather',
          ox - (w / 2) * u,
          oy - l * u,
          w * u,
          l * u,
          `${fx(-w / 2)} ${fx(-l)} ${fx(w)} ${fx(l)}`,
          feather(l, q),
          {
            '--a': deg((Math.atan2(fxx, -fy) * 180) / Math.PI),
            '--t': `${fx(1 + tier * 0.16 + aside(i) * 0.012)}s`,
          }
        );
        if (tier) return;
        // a glint on every eye, one after another
        const s = 34 * u;
        const at = 1 - 41 / l;
        glints += sprite(
          'embroidery-glint',
          ox + fxx * at * u - s / 2,
          oy + fy * at * u - s / 2,
          s,
          s,
          '-20 -20 40 40',
          GLINT,
          { '--t': `${fx(1.95 + ((i * 7) % count) * (0.9 / count))}s` }
        );
      });
  });
  // the bird, sewn from its feet up: a window that slides up over it, and it the other way, so that it stays where it is
  const { body, head } = peacock();
  const [bw, bh] = [120 * k * u, 192 * k * u];
  /** A part of it (`art`), with a class: cut out of the drawing at [l, t], `w` x `h`. */
  const part = (cls, art, [l, t, w, h]) =>
    sprite(cls, (l + 60) * k * u, (t + 190) * k * u, w * k * u, h * k * u, `${l} ${t} ${w} ${h}`, art);
  out += el(
    'embroidery-made',
    {
      left: `${fx(ox - bw / 2)}px`,
      top: `${fx(y * u - bh + 2 * k * u)}px`,
      width: `${fx(bw)}px`,
      height: `${fx(bh)}px`,
    },
    el(
      'embroidery-made-in',
      { inset: 0 },
      el(
        'embroidery-peacock',
        { inset: 0, transform: `scaleX(${way})` },
        part('embroidery-still', body, [-60, -146, 120, 148]) +
          part('embroidery-crown', head, [-24, -190, 60, 66])
      )
    )
  );
  // and the needle that sews it, to and fro, up and up
  const n = 0.62 * k * u;
  out += el(
    'embroidery-dart',
    { left: `${fx(ox)}px`, top: `${fx(y * u)}px`, '--up': `${fx(-bh)}px` },
    el(
      'embroidery-to-and-fro',
      { '--x': `${fx(40 * k * u)}px` },
      threaded('embroidery-dart-in', n, SILK.gold)
    )
  );
  return [out, glints];
}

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

/** An oval (a circle if `ry` is left out). o: how strong. */
const oval = (x, y, rx, colour, ry = rx, o = 1) =>
  `<ellipse cx="${fx(x)}" cy="${fx(y)}" rx="${fx(rx)}" ry="${fx(ry)}" style="fill:${colour}${see('fill', o)}"/>`;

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
/** A list's things in another order, chosen by `r` (the list itself stays as it was). Sorting by random numbers would come out differently in each browser. */
function shuffled(r, list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
/** A number cut to 2 decimals, to keep the HTML short. */
function fx(n) {
  return Math.round(n * 100) / 100;
}
/**
 * A <div> of a scene, as HTML (embroidery.css places it absolutely). `cls`: its classes;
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
const screen = (inner, cls = 'embroidery-full') =>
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
/** An SVG that shows nothing itself: it holds the gradients (and clip paths) a design's other pictures use. */
const defs = (inner) => `<svg style="position:absolute;width:0;height:0"><defs>${inner}</defs></svg>`;
/** A circle as path commands, so many can share one <path>. */
function ring(x, y, q) {
  return `M${fx(x - q)} ${fx(y)}a${fx(q)} ${fx(q)} 0 1 1 ${fx(q * 2)} 0a${fx(q)} ${fx(q)} 0 1 1 ${fx(-q * 2)} 0`;
}
/**
 * A still part of a scene (one element, such as `strip` and `screen` give), in a layer of its own from the
 * start: for the first one after a place where a win puts its pieces. Otherwise it shares a layer with what's under it, until those pieces
 * come between them: then it gets a new one, and a phone may show a frame before it has painted that, with
 * the part gone.
 */
const stays = (part) =>
  part.replace(
    /^<(\w+)(?: class="([^"]*)")?/,
    (_, tag, cls) => `<${tag} class="${cls ? `${cls} ` : ''}embroidery-stays"`
  );
/** A point `d` away from (x, y) in direction `a` (degrees, 0 is up, clockwise). */
function go(x, y, a, d) {
  return [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];
}
/** A star that shines: four thin rays and a round heart, in a 40 x 40 box about (0, 0). */
const GLINT =
  '<path d="M0-20C.9-4 4-.9 20 0C4 .9 .9 4 0 20C-.9 4-4 .9-20 0C-4-.9-.9-4 0-20Z" style="fill:#fff"/>' +
  '<circle r="7" style="fill:#cfe0ff;fill-opacity:.35"/>';

/** A box with the patterns that the drawing in it is made of. */
const cloth = (w, h, names, inside, cls) => box(w, h, defs(patterns(names)) + inside, cls);
/** A drawing that fills its box: `frame` is the part of it to show. */
const whole = (frame, inner) => `<svg class="embroidery-whole" viewBox="${frame}">${inner}</svg>`;

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="embroidery ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#332627, #191213)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'peacock', name: { en: 'Peacock', es: 'Pavo real' }, draw: (s) => peacockShow(s), win: sewAgain },
  { id: 'bird', name: { en: 'Folk bird', es: 'Pájaro folclórico' }, draw: (s) => folkBird(s), win: sing },
  {
    id: 'needle',
    name: { en: 'Needle at work', es: 'Aguja cosiendo' },
    fills: true,
    wide: true,
    draw: (w, h) => sewing(w, h),
  },
  { id: 'poppy', name: { en: 'Red flower', es: 'Flor roja' }, draw: (s) => flower(s, 'rose') },
  { id: 'blue-flower', name: { en: 'Blue flower', es: 'Flor azul' }, draw: (s) => flower(s, 'sea') },
  { id: 'pink-flower', name: { en: 'Pink flower', es: 'Flor rosa' }, draw: (s) => flower(s, 'pink') },
  {
    id: 'garland',
    name: { en: 'Garland', es: 'Guirnalda' },
    fills: true,
    wide: true,
    draw: (w, h) => flowerGarland(w, h),
  },
  { id: 'tree', name: { en: 'Tree of flowers', es: 'Árbol de flores' }, draw: (s) => flowerTree(s) },
  { id: 'heart', name: { en: 'Heart', es: 'Corazón' }, draw: (s) => sewnHeart(s) },
  { id: 'daisy', name: { en: 'Daisy', es: 'Margarita' }, draw: (s) => small(s, 'daisy') },
  { id: 'cornflower', name: { en: 'Cornflower', es: 'Aciano' }, draw: (s) => small(s, 'daisy-blue') },
  { id: 'tulip', name: { en: 'Tulip', es: 'Tulipán' }, draw: (s) => small(s, 'tulip') },
  { id: 'carnation', name: { en: 'Carnation', es: 'Clavel' }, draw: (s) => small(s, 'carnation') },
  {
    id: 'feather',
    name: { en: 'Peacock feather', es: 'Pluma de pavo real' },
    draw: (s) => peacockFeather(s),
  },
  { id: 'berries', name: { en: 'Berries', es: 'Bayas' }, draw: (s) => sprig(s) },
];
