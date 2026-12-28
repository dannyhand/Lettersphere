/*! Watercolor, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A watercolor painting: washes of colour drifting and swelling over textured
// paper, their paints bleeding into each other and drying darker at the rim,
// sprays of leaves and flowers in two corners, a hummingbird on its way to one
// of them, and drops of paint landing and spreading. It's all SVG, moved by
// CSS.
//
// To use it in a project of your own, copy this file and watercolor.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="watercolor.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, flower } from './watercolor.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = flower(160, 'rose'); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, paintWash, flower, bird, leaf, spray,
// paintSplash, drops.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(45), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="watercolor watercolor-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px">${drawing}</div>`,
    n
  );
}

/**
 * Watercolor: washes of colour drifting and swelling over textured paper,
 * sprays of leaves and flowers stirring in two corners, a hummingbird at one
 * of them, and drops of paint landing and spreading.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  let h = el('watercolor-glow', { background: '#fbf7f1' }) + screen(paperGrain(W, H));
  // washes of colour drifting over one another, mostly towards the edges
  const per = 2 * (W + H); // spaced evenly round the edge of the screen, a little way in
  const t0 = r();
  WASH_COLORS.forEach((paints, i) => {
    const s = M * between(r, 0.6, 0.95) * TRIM;
    let d = ((t0 + (i + between(r, -0.2, 0.2)) / 8) % 1) * per;
    let x;
    let y;
    const inset = M * 0.06;
    if (d < W) [x, y] = [d, inset];
    else if ((d -= W) < H) [x, y] = [W - inset, d];
    else if ((d -= H) < W) [x, y] = [W - d, H - inset];
    else [x, y] = [inset, H - (d - W)];
    h += el(
      'watercolor-wash',
      {
        left: `${fx(x - s / 2)}px`,
        top: `${fx(y - s / 2)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        // (slower or shorter than this and it can't be seen moving on a phone)
        '--dx': `${fx((i % 2 ? 1 : -1) * between(r, 8, 15))}cqmin`,
        '--dy': `${fx((i % 4 < 2 ? 1 : -1) * between(r, 8, 15))}cqmin`,
        '--s1': fx(between(r, 1.1, 1.24)),
        '--r1': deg((i % 3 ? 1 : -1) * between(r, 10, 24)),
        '--d': `${fx(between(r, 11, 18))}s`,
        '--delay': `${fx(-r() * 18)}s`,
      },
      `<svg viewBox="${TRIMMED}">${wash(r, `watercolor-p${i}`, ...paints)}</svg>`
    );
  });
  // drops of paint that land and spread, one after another (over the washes, under the sprays)
  const wide = W > H * 1.15;
  const drops = wide
    ? [
        [0.1, 0.62],
        [0.9, 0.3],
        [0.24, 0.9],
        [0.7, 0.93],
      ]
    : [
        [0.2, 0.56],
        [0.84, 0.6],
        [0.1, 0.92],
        [0.6, 0.53],
      ];
  drops.forEach(([x, y], i) => {
    const s = M * between(r, 0.3, 0.42) * TRIM;
    h += el(
      'watercolor-bloom',
      {
        left: `${fx(W * x - s / 2)}px`,
        top: `${fx(H * y - s / 2)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        '--r': deg(r() * 360),
        '--d': `${drops.length * 3}s`,
        '--delay': `${i * 3 + 1}s`,
      },
      `<svg viewBox="${TRIMMED}">${splash(r, `watercolor-q${i}`, ...WASH_COLORS[(i * 2 + 1) % 8])}</svg>`
    );
  });
  // sprays of leaves and flowers in two corners, stirring about the corner
  // each grows from
  const ss = M * 0.78;
  const size = { width: `${fx(ss)}px`, height: `${fx(ss)}px` };
  /** Spray number `i`, growing out of the top left corner of its box (the second one's box is turned round). */
  const spray = (i) =>
    `<svg viewBox="0 0 ${fx(ss)} ${fx(ss)}">${flowerSpray(r, `watercolor-y${i}`, ss)}</svg>`;
  return (
    h +
    el('watercolor-spray', { left: '0', top: '0', ...size }, spray(0)) +
    el('watercolor-spray', { right: '0', bottom: '0', ...size, '--at': '180deg', '--d': '8.5s' }, spray(1)) +
    // the hummingbird, on its way to the flower nearest the tip
    hummingbird(...(wide ? [W * 0.275, H * 0.36] : [W * 0.6, H * 0.12]), M * (wide ? 0.2 : 0.23))
  );
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. Splashes of paint
 * bloom out across the paper, flicking drops as they go, and each one dries
 * into a flower. A hummingbird darts in, stops at one, and is off again.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.watercolor-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 4);
  const layer = document.createElement('div');
  layer.className = 'watercolor-win';
  layer.innerHTML = own(
    drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight),
    scene.dataset.n
  );
  scene.append(layer);
  onTheBeat(layer.getAnimations({ subtree: true }));
  setTimeout(() => {
    // (over: the pieces come off, and the scene can play its win again)
    layer.remove();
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
 * Win: splashes of paint bloom out across the paper, flicking drops as they
 * go, and each one dries into a flower. A hummingbird comes by to see.
 */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  let h = '';
  // [x, y (parts of the screen), how big the flower is (of M), its paint, what bleeds into it]
  const blooms = wide
    ? [
        [0.36, 0.26, 0.27, 'rose', 'lavender'],
        [0.62, 0.52, 0.31, 'lavender', 'blue'],
        [0.17, 0.72, 0.29, 'peach', 'rose'],
        [0.84, 0.24, 0.25, 'blue', 'lavender'],
        [0.4, 0.82, 0.24, 'ochre', 'peach'],
        [0.7, 0.86, 0.19, 'rose', 'peach'],
      ]
    : [
        [0.72, 0.2, 0.3, 'lavender', 'blue'],
        [0.2, 0.36, 0.32, 'rose', 'lavender'],
        [0.68, 0.47, 0.28, 'peach', 'rose'],
        [0.24, 0.62, 0.27, 'blue', 'lavender'],
        [0.8, 0.7, 0.24, 'ochre', 'peach'],
        [0.36, 0.85, 0.3, 'rose', 'peach'],
      ];
  blooms.forEach(([px, py, size, color, second], i) => {
    const t = i * 0.25;
    const [x, y] = [W * px, H * py];
    const s = M * size * 2.1 * TRIM;
    h += el(
      'watercolor-splash',
      {
        left: `${fx(x - s / 2)}px`,
        top: `${fx(y - s / 2)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        '--r': deg(r() * 360),
        '--t': `${fx(t)}s`,
      },
      `<svg viewBox="${TRIMMED}">${splash(r, `watercolor-z${i}`, color, second)}</svg>`
    );
    for (let k = 0; k < 3; k++) {
      const a = ((k + r()) / 3) * Math.PI * 2;
      const far = s * between(r, 0.5, 0.75);
      const d = M * between(r, 0.014, 0.032);
      h += el('watercolor-drop', {
        left: `${fx(x - d / 2)}px`,
        top: `${fx(y - d / 2)}px`,
        width: `${fx(d)}px`,
        height: `${fx(d)}px`,
        background: rgba(PAINT[color], 0.6),
        '--x': `${fx(Math.cos(a) * far)}px`,
        '--y': `${fx(Math.sin(a) * far)}px`,
        '--t': `${fx(t + 0.1)}s`,
      });
    }
    // the flower, on two leaves
    const q = M * size;
    const lean = r() * 360;
    h += el(
      'watercolor-flower',
      {
        left: `${fx(x - q / 2)}px`,
        top: `${fx(y - q / 2)}px`,
        width: `${fx(q)}px`,
        height: `${fx(q)}px`,
        '--r': deg((i % 2 ? 1 : -1) * between(r, 40, 80)),
        '--t': `${fx(t + 0.35)}s`,
      },
      `<svg viewBox="-125 -125 250 250">${leafPaint(`watercolor-u${i}`, i % 2 ? 'sap' : 'leaf')}<g transform="rotate(${fx(lean)})"><g transform="translate(0 -38) scale(.86)">${paintedLeaf(r, `watercolor-u${i}`, 'leaf')}</g><g transform="rotate(${fx(between(r, 130, 190))}) translate(0 -38) scale(.8)">${paintedLeaf(r, `watercolor-u${i}`, 'leaf')}</g></g><g transform="scale(.92)">${paintedFlower(r, `watercolor-v${i}`, color)}</g></svg>`
    );
  });
  // the hummingbird: it darts in, stops at a flower and is off again
  const [bx, by] = wide ? [0.665, 0.48] : [0.79, 0.455];
  h += el(
    'watercolor-visit',
    {
      left: `${fx(W * bx)}px`,
      top: `${fx(H * by)}px`,
      '--x0': `${fx(W * 0.7)}px`,
      '--y0': `${fx(-H * 0.3)}px`,
      '--x1': `${fx(-W * 1.1)}px`,
      '--y1': `${fx(-H * 0.45)}px`,
    },
    hummingbird(0, 0, M * 0.26)
  );
  return h;
}

// ---------------- one thing at a time ----------------

/** A wash of paint, `size` px across, swelling and turning a little. color, and second (what bleeds into it): 'rose', 'peach', 'lavender', 'teal', 'blue', 'sap', 'leaf' or 'ochre'. Another `seed` spreads it another way. */
export const paintWash = (size, color = 'rose', second = 'lavender', seed = 45) =>
  box(
    size,
    size,
    el(
      'watercolor-swell',
      whole(size),
      `<svg viewBox="${TRIMMED}">${wash(seeded(seed), 'watercolor-a0', color, second)}</svg>`
    )
  );

/** A flower, `size` px across, nodding. The same colours as paintWash(). */
export const flower = (size, color = 'rose', seed = 12) =>
  box(
    size,
    size,
    el(
      'watercolor-nod',
      whole(size),
      `<svg viewBox="-112 -112 224 224">${paintedFlower(seeded(seed), 'watercolor-b0', color)}</svg>`
    )
  );

/** A hummingbird hovering, its wings beating, in a box `size` px across. way: 1 to look left, -1 to look right. */
export const bird = (size, way = 1) =>
  box(size, size, hummingbird(size * (way > 0 ? 0.03 : 0.97), size * 0.54, size * 0.82, way));

/** A leaf, `size` px long, on its slant. */
export const leaf = (size, color = 'leaf', seed = 6) =>
  box(
    size,
    size,
    el(
      'watercolor-nod',
      whole(size),
      `<svg viewBox="-54 -104 108 108">${leafPaint('watercolor-c0', color)}<g transform="rotate(34 0 -50)">${paintedLeaf(seeded(seed), 'watercolor-c0', color)}</g></svg>`
    )
  );

/** A spray of leaves and flowers growing from the top left corner of a box `size` px across, stirring. Another `seed` arranges it another way. */
export const spray = (size, seed = 45) =>
  box(
    size,
    size,
    el(
      'watercolor-stir',
      whole(size),
      `<svg viewBox="0 0 400 400">${flowerSpray(seeded(seed), 'watercolor-d0', 500)}</svg>`
    )
  );

/** A drop of paint landing, spreading and drying away, over and over, in a box `size` px across. The same colours as paintWash(). */
export const paintSplash = (size, color = 'blue', second = 'lavender', seed = 9) =>
  box(
    size,
    size,
    el(
      'watercolor-land',
      whole(size),
      `<svg viewBox="6 6 88 88">${splash(seeded(seed), 'watercolor-e0', color, second)}</svg>`
    )
  );

/** Drops of paint flicked over a box of `w` x `h` px. Another `seed` flicks them another way. */
export function drops(w, h, seed = 7) {
  const r = seeded(seed);
  const M = Math.min(w, h);
  const n = Math.round(18 + (12 * Math.max(w, h)) / M);
  const spots = Array.from({ length: n }, (_, i) => [
    w * (0.05 + ((i * 0.618034) % 1) * 0.9),
    h * (0.04 + ((i + r()) / n) * 0.92),
    M * (i % 4 ? between(r, 0.012, 0.03) : between(r, 0.04, 0.075)),
  ]);
  const colors = ['rose', 'blue', 'peach', 'teal', 'lavender', 'ochre', 'sap'];
  return box(
    w,
    h,
    screen(spots.map((spot, i) => paintDrops(r, [spot], colors[i % colors.length])).join('')),
    'watercolor-cut'
  );
}

// ---------------- how they're drawn ----------------

// The paints, as [red, green, blue].
const PAINT = {
  rose: [226, 98, 128],
  peach: [242, 148, 92],
  lavender: [142, 122, 212],
  teal: [52, 160, 160],
  blue: [72, 118, 204],
  sap: [112, 164, 72],
  leaf: [58, 132, 100],
  ochre: [232, 180, 70],
};

/** A CSS colour from [r, g, b], at opacity a, darkened by `dark` (0-1). */
function rgba([r, g, b], a, dark = 0) {
  return `rgba(${Math.round(r * (1 - dark))},${Math.round(g * (1 - dark))},${Math.round(b * (1 - dark))},${a})`;
}

/** A stop of a gradient: how far along it (0-1), the paint, how dark and how strong. */
function stop(at, paint, dark, a) {
  return `<stop offset="${at}" stop-color="${rgba(paint, 1, dark)}" stop-opacity="${a}"/>`;
}

/** Textured paper: specks light and dark, in a tile repeated over a W x H px box. */
function paperGrain(W, H) {
  const r = seeded(91);
  const T = 160;
  let specks = '';
  for (const [c, a, w, n] of [
    ['#78604a', 0.1, 1, 130],
    ['#78604a', 0.07, 1.8, 90],
    ['#fff', 0.7, 1.2, 130],
    ['#fff', 0.5, 2.2, 90],
  ]) {
    let d = '';
    for (let i = 0; i < n; i++) d += `M${fx(r() * T)} ${fx(r() * T)}h.1`;
    specks += `<path d="${d}" style="stroke:${c};stroke-opacity:${a};stroke-width:${w};stroke-linecap:round"/>`;
  }
  return (
    `<defs><pattern id="watercolor-paper" width="${T}" height="${T}" patternUnits="userSpaceOnUse">${specks}</pattern></defs>` +
    `<rect width="${fx(W)}" height="${fx(H)}" style="fill:url(#watercolor-paper)"/>`
  );
}

/**
 * The outline of a pool of paint round (cx, cy), rx by ry: a few slow waves
 * make it uneven (`lumps`), and many small quick ones fray its edge (`frill`).
 */
function puddle(r, cx, cy, rx, ry, lumps, frill, n) {
  const waves = [];
  for (let k = 2; k <= 6; k++) waves.push([k, (lumps * between(r, 0.35, 1)) / Math.sqrt(k - 1), r() * 7]);
  for (const k of [9, 13, 18, 24, 31]) waves.push([k, frill * between(r, 0.4, 1), r() * 7]);
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    let k = 1;
    for (const [f, high, at] of waves) k += high * Math.sin(f * a + at);
    return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k];
  });
  /** The point halfway between point i and the next (the curve passes through these). */
  const mid = (i) =>
    `${fx((pts[i % n][0] + pts[(i + 1) % n][0]) / 2)} ${fx((pts[i % n][1] + pts[(i + 1) % n][1]) / 2)}`;
  let d = `M${mid(0)}`;
  for (let i = 1; i <= n; i++) d += `Q${fx(pts[i % n][0])} ${fx(pts[i % n][1])} ${mid(i)}`;
  return d + 'Z';
}

/**
 * A wash of paint in a 100 x 100 box, R or so from its middle to its edge, as
 * it dries: thin in the middle, deeper towards its rim, with a dark line where
 * the paint gathered; a second paint bleeding into it from one side, a deeper
 * pool, a glaze over part of it, and a bloom, where a drop of water pushed the
 * paint back. `id`: a name for its gradients, different for each wash.
 */
function wash(r, id, color, second, R = 38, lumps = 0.13) {
  const [c, b] = [PAINT[color], PAINT[second]];
  const turn = r() * 7;
  /** The point `out` of the way from the middle to the edge, `a` radians round from where the second paint comes in. */
  const at = (a, out) => [50 + Math.cos(turn + a) * R * out, 50 + Math.sin(turn + a) * R * out];
  /** A soft round spot: a gradient of these stops, `rad` in radius about a point. */
  const spot = (name, [x, y], rad, stops) =>
    `<radialGradient id="${id}${name}" gradientUnits="userSpaceOnUse" cx="${fx(x)}" cy="${fx(y)}" r="${fx(rad)}">${stops}</radialGradient>`;
  const shape = puddle(r, 50, 50, R * between(r, 0.96, 1.08), R * between(r, 0.8, 0.98), lumps, 0.012, 72);
  const glaze = puddle(r, ...at(between(r, 2, 4), 0.16), R * 0.6, R * 0.52, 0.14, 0.014, 36);
  const water = at(between(r, 2, 4.2), 0.4);
  const bloom = puddle(r, ...water, R * between(r, 0.2, 0.3), R * between(r, 0.18, 0.26), 0.14, 0.04, 48);
  /** One of those outlines filled with `paint`, with a line round it: `w` wide, `a` strong and so dark. */
  const layer = (what, paint, w, a, dark) =>
    `<use href="#${id}${what}" style="fill:${paint};stroke:${rgba(c, a, dark)};stroke-width:${w};stroke-linejoin:round"/>`;
  return (
    `<defs><path id="${id}s" d="${shape}"/><path id="${id}g" d="${glaze}"/><path id="${id}w" d="${bloom}"/>` +
    spot(
      'a',
      [50, 50],
      R * 1.12,
      stop(0, c, 0, 0.2) + stop(0.55, c, 0, 0.27) + stop(0.86, c, 0, 0.38) + stop(1, c, 0.08, 0.5)
    ) +
    spot('b', at(0, 0.86), R * 1.2, stop(0, b, 0, 0.55) + stop(0.45, b, 0, 0.3) + stop(1, b, 0, 0)) +
    spot('c', at(3.8, 0.55), R * 0.84, stop(0, c, 0.12, 0.34) + stop(0.5, c, 0.06, 0.16) + stop(1, c, 0, 0)) +
    spot(
      'd',
      water,
      R * 0.3,
      stop(0, [255, 255, 255], 0, 0.5) +
        stop(0.7, [255, 255, 255], 0, 0.28) +
        stop(1, [255, 255, 255], 0, 0.04)
    ) +
    '</defs>' +
    // (the widest line is the damp paper round it, tinted a little)
    layer('s', `url(#${id}a)`, 3.2, 0.07, 0) +
    layer('s', `url(#${id}b)`, 1.5, 0.13, 0.1) +
    layer('s', `url(#${id}c)`, 0.55, 0.42, 0.22) +
    layer('g', rgba(c, 0.1, 0.05), 0.5, 0.14, 0.15) +
    layer('w', `url(#${id}d)`, 1.4, 0.09, 0.1) +
    layer('w', 'none', 0.45, 0.24, 0.2)
  );
}

/** What paintedLeaf() paints a leaf of this colour with, darker at its foot. `id`: a name for it. */
const leafPaint = (id, color) =>
  `<defs><linearGradient id="${id}" x1="0" y1="1" x2="0" y2="0">${stop(0, PAINT[color], 0.25, 0.72)}${stop(0.5, PAINT[color], 0, 0.5)}${stop(1, PAINT.sap, 0, 0.42)}</linearGradient></defs>`;

/** A leaf from (0, 0) to its tip at (0, -100), in two halves with bare paper between them. `id`: the name its leafPaint() was given. */
function paintedLeaf(r, id, color) {
  const c = PAINT[color];
  /** How wide it is, t of the way to its tip (0 to 1, as a part of its widest). */
  const wide = (t) => Math.pow(Math.sin(Math.PI * Math.pow(Math.min(t, 1), 0.78)), 0.9);
  /** One half: s is 1 for the right, -1 for the left. */
  const half = (s) => {
    const w = between(r, 26, 33);
    const pts = Array.from({ length: 13 }, (_, i) => [
      s * (1.2 + wide(i / 12) * w + between(r, -1.1, 1.1)),
      (-100 * i) / 12,
    ]);
    let d = `M${s * 0.6} 0`;
    for (let i = 1; i < 12; i++)
      d += `Q${fx(pts[i][0])} ${fx(pts[i][1])} ${fx((pts[i][0] + pts[i + 1][0]) / 2)} ${fx((pts[i][1] + pts[i + 1][1]) / 2)}`;
    return d + `L0 -100Q${s * 1.6} -50 ${s * 0.6} 0Z`;
  };
  let veins = '';
  for (const s of [-1, 1])
    for (const t of [0.2, 0.36, 0.52, 0.67]) {
      const x = wide(t + 0.12) * 21; // (three quarters of the way to the edge)
      veins += `M${s} ${fx(-100 * t)}Q${fx(s * x * 0.5)} ${fx(-100 * t - 4)} ${fx(s * x)} ${fx(-100 * t - 12)}`;
    }
  const [left, right] = [half(-1), half(1)];
  return (
    // (paper left clean under it, so what's behind doesn't show through)
    `<path d="${left}${right}" style="fill:#fbf7f1;fill-opacity:.6"/>` +
    `<path d="${left}" style="fill:url(#${id})"/><path d="${right}" style="fill:url(#${id});fill-opacity:.8"/>` +
    `<path d="${left}${right}" style="fill:none;stroke:${rgba(c, 0.5, 0.3)};stroke-width:1.1;stroke-linejoin:round"/>` +
    `<path d="${veins}" style="fill:none;stroke:${rgba(c, 0.4, 0.35)};stroke-width:.9;stroke-linecap:round"/>`
  );
}

/** A flower round (0, 0), 100 or so from its middle to its edge: five loose petals, deep where they meet, and a ring of stamens. */
function paintedFlower(r, id, color) {
  const c = PAINT[color];
  let clean = '';
  let petals = '';
  let veins = '';
  const start = r() * 72;
  for (const i of [0, 2, 4, 1, 3]) {
    /** A little to one side or the other, so no two petals match. */
    const j = () => between(r, -4, 4);
    const w = between(r, 40, 48);
    const l = between(r, 92, 104);
    const turn = ((start + i * 72 + between(r, -5, 5)) * Math.PI) / 180;
    const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
    /** A point of the petal, drawn pointing up, once it's turned to its place. */
    const at = (x, y) => `${fx(x * cos - y * sin)} ${fx(x * sin + y * cos)}`;
    const d =
      `M0 0C${at(-16 + j(), -14)} ${at(-w - 6 + j(), -l * 0.5)} ${at(-w + j(), -l * 0.78)}` +
      `C${at(-w * 0.86, -l * 1.02 + j())} ${at(-w * 0.34, -l * 1.06 + j())} ${at(j(), -l * between(r, 0.88, 0.97))}` +
      `C${at(w * 0.34, -l * 1.06 + j())} ${at(w * 0.86, -l * 1.02 + j())} ${at(w + j(), -l * 0.78)}` +
      `C${at(w + 6 + j(), -l * 0.5)} ${at(16 + j(), -14)} 0 0Z`;
    for (const x of [-0.5, -0.2, 0.12, 0.42])
      veins += `M${at(x * 14, -20)}Q${at(x * w * 0.9, -l * 0.45)} ${at(x * w * 1.3, -l * between(r, 0.62, 0.8))}`;
    clean += d;
    petals += `<path d="${d}"/>`;
  }
  let stalks = '';
  let tips = '';
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2 + r() * 0.4;
    const l = between(r, 20, 32);
    stalks += `M0 0L${fx(Math.cos(a) * l)} ${fx(Math.sin(a) * l)}`;
    tips += `M${fx(Math.cos(a) * l)} ${fx(Math.sin(a) * l)}h.1`;
  }
  return (
    `<defs><radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="108">${stop(0, c, 0.22, 0.85)}${stop(0.3, c, 0.05, 0.5)}${stop(0.72, c, 0, 0.3)}${stop(1, c, 0, 0.5)}</radialGradient></defs>` +
    // (paper left clean under it, so what's behind doesn't show through)
    `<path d="${clean}" style="fill:#fbf7f1;fill-opacity:.92"/>` +
    `<g style="fill:url(#${id});stroke:${rgba(c, 0.5, 0.2)};stroke-width:1.6">${petals}</g>` +
    `<path d="${veins}" style="fill:none;stroke:${rgba(c, 0.2, 0.25)};stroke-width:1.4;stroke-linecap:round"/>` +
    `<path d="${stalks}" style="stroke:${rgba(PAINT.ochre, 0.7, 0.35)};stroke-width:1.5;stroke-linecap:round"/><path d="${tips}" style="stroke:${rgba(PAINT.ochre, 0.95, 0.2)};stroke-width:6;stroke-linecap:round"/>` +
    `<path d="${puddle(r, 0, 0, 13, 13, 0.12, 0.03, 28)}" style="fill:${rgba(PAINT.ochre, 0.9)};stroke:${rgba(PAINT.ochre, 0.8, 0.35)};stroke-width:1.4"/>`
  );
}

/** Drops of paint of one colour, dried dark at the rim, with a glint left in each: `list` gives each one's [x, y, how far it reaches]. */
function paintDrops(r, list, color) {
  let shapes = '';
  let glints = '';
  let sum = 0;
  for (const [x, y, s] of list) {
    shapes += puddle(r, x, y, s, s * between(r, 0.88, 1.08), 0.07, 0.02, 12);
    glints += oval(x - s * 0.3, y - s * 0.32, s * 0.2, s * 0.13, -35);
    sum += s;
  }
  return (
    `<path d="${shapes}" style="fill:${rgba(PAINT[color], 0.42)};stroke:${rgba(PAINT[color], 0.6, 0.2)};stroke-width:${fx((sum / list.length) * 0.13)}"/>` +
    `<path d="${glints}" style="fill:#fff;fill-opacity:.6"/>`
  );
}

/** A spray of leaves and flowers growing out of the top left corner of an s x s px box. */
function flowerSpray(r, id, s) {
  const lean = between(r, 0.62, 0.8);
  /** The point t of the way along the stem, which bows to one side. */
  const at = (t) => {
    const bow = Math.sin(t * Math.PI) * s * 0.13;
    const far = t * s * 0.86;
    return [Math.cos(lean) * far - Math.sin(lean) * bow, Math.sin(lean) * far + Math.cos(lean) * bow];
  };
  /** Something drawn about (0, 0) in hundredths, put at (x, y), turned, `size` px to a hundred. */
  const place = (inner, [x, y], turn, size) =>
    `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(turn)}) scale(${(size / 100).toFixed(4)})">${inner}</g>`;
  /** The turn, in degrees, that points something drawn upwards along the angle a (radians). */
  const pointing = (a) => (a * 180) / Math.PI + 90;
  const line =
    'M' +
    Array.from({ length: 13 }, (_, i) =>
      at(i / 12 - 0.04)
        .map(fx)
        .join(' ')
    ).join('L');
  let g =
    leafPaint(`${id}leaf`, 'leaf') +
    leafPaint(`${id}sap`, 'sap') +
    `<path d="${line}" style="fill:none;stroke:${rgba(PAINT.leaf, 0.35, 0.1)};stroke-width:${fx(s * 0.014)};stroke-linecap:round;stroke-linejoin:round"/>` +
    `<path d="${line}" style="fill:none;stroke:${rgba(PAINT.leaf, 0.5, 0.35)};stroke-width:${fx(s * 0.005)};stroke-linecap:round;stroke-linejoin:round"/>`;
  // leaves along it, to each side by turns, smaller towards the tip, and one at the end
  for (let i = 1; i < 11; i++) {
    const t = i / 11;
    const turn = pointing(lean + (i % 2 ? 1 : -1) * between(r, 0.75, 1.15));
    const green = r() < 0.62 ? 'leaf' : 'sap';
    g += place(
      paintedLeaf(r, id + green, green),
      at(t),
      turn,
      s * (0.25 - t * 0.11) * between(r, 0.88, 1.12)
    );
  }
  g += place(paintedLeaf(r, `${id}sap`, 'sap'), at(1), pointing(lean) - 12, s * 0.07);
  // three flowers on it: how far along, the paint, how big, how far to the side
  for (const [i, [t, color, size, off]] of [
    [0.74, 'peach', 0.1, 0.02],
    [0.18, 'lavender', 0.115, -0.02],
    [0.45, 'rose', 0.15, 0.03],
  ].entries()) {
    const [x, y] = at(t);
    const spot = [x - Math.sin(lean) * off * s, y + Math.cos(lean) * off * s];
    g += place(paintedFlower(r, `${id}f${i}`, color), spot, 0, s * size);
  }
  // loose drops of paint flicked round it
  for (const [k, color] of ['blue', 'lavender', 'rose', 'teal'].entries()) {
    const drops = [k, k + 1].map((i) => {
      const far = between(r, 0.66, 1.1) * s * 0.86;
      const a = lean + (i % 2 ? 1 : -1) * between(r, 0.44, 0.62); // (clear of the flowers)
      return [Math.cos(a) * far, Math.sin(a) * far, s * between(r, 0.007, 0.017)];
    });
    g += paintDrops(r, drops, color);
  }
  return g;
}

/** A splash of paint in a 100 x 100 box: a wash with longer lobes, and drops thrown out round it. */
function splash(r, id, color, second) {
  const drops = Array.from({ length: 9 }, (_, i) => {
    const a = (i / 9) * Math.PI * 2 + r() * 0.5;
    const far = between(r, 34, 43);
    return [50 + Math.cos(a) * far, 50 + Math.sin(a) * far, between(r, 0.8, 2.6)];
  });
  return wash(r, id, color, second, 27, 0.2) + paintDrops(r, drops, color);
}

// The hummingbird, looking left, its shoulder on (0, 0): 100 from the tip of its bill to its tail.
/** One of its shapes: paper left clean under it, the paint over that, darker where it dried at the rim. */
function birdWash(d, fill, rim) {
  return `<path d="${d}" style="fill:#fbf7f1"/><path d="${d}" style="fill:${fill};stroke:${rim};stroke-width:1.100;stroke-linejoin:round"/>`;
}

const HUMMINGBIRD = (() => {
  const { teal, sap, leaf, blue, rose, peach, lavender } = PAINT;
  const body =
    'M-27-14C-24-24-13-29-4-24C2-21 5-14 10-7C17 3 24 12 28 24C18 24 6 21-3 14C-11 8-16 2-18-4C-21-7-26-8-27-14Z';
  let feathers = '';
  for (const [x, y] of [
    [2, -14],
    [8, -5],
    [14, 4],
    [20, 13],
    [1, -4],
    [7, 5],
  ])
    feathers += `M${x - 3} ${y + 1}Q${x} ${y + 4.5} ${x + 4} ${y + 3}`;
  return (
    `<defs><linearGradient id="watercolor-back" x1="0" y1="0" x2="1" y2="1">${stop(0, sap, 0.05, 0.75)}${stop(0.45, teal, 0.05, 0.7)}${stop(1, leaf, 0.1, 0.8)}</linearGradient><linearGradient id="watercolor-tail" x1="0" y1="0" x2=".6" y2="1">${stop(0, blue, 0, 0.6)}${stop(1, blue, 0.35, 0.85)}</linearGradient></defs>` +
    // its tail, in three feathers
    birdWash('M17 12C24 20 28 32 28 47C21 41 14 30 11 19Z', 'url(#watercolor-tail)', rgba(blue, 0.6, 0.4)) +
    birdWash('M20 13C30 21 38 32 41 45C31 40 20 30 15 20Z', 'url(#watercolor-tail)', rgba(blue, 0.6, 0.4)) +
    birdWash('M22 12C34 18 45 26 51 38C39 35 26 28 18 20Z', 'url(#watercolor-tail)', rgba(blue, 0.6, 0.4)) +
    // its bill, its body, its pale front, and its throat
    `<path d="M-25-15C-36-16-46-14-56-9.500C-45-12-35-12.500-25-11.500Z" style="fill:${rgba(blue, 0.9, 0.62)}"/>` +
    birdWash(body, 'url(#watercolor-back)', rgba(leaf, 0.6, 0.35)) +
    birdWash(
      'M-19-5C-12-8-5-4 0 3C6 10 13 17 24 23C14 24 4 20-4 13.500C-11 8-16 2-19-5Z',
      rgba(peach, 0.3),
      rgba(peach, 0.4, 0.3)
    ) +
    birdWash(
      'M-26.500-12C-22-16-13-15-8-11C-7-5-10 0-14 1C-17-1-18.500-3-19.500-5.500C-23-7-26-9-26.500-12Z',
      rgba(rose, 0.72),
      rgba(rose, 0.7, 0.3)
    ) +
    `<path d="M-22-9.500q2 1.500 4 .3M-17-6q2 1.500 4 .3M-15-11q2 1.500 4 .3M-13.500-2.500q1.500 1 3 .2" style="fill:none;stroke:${rgba(rose, 0.8, 0.35)};stroke-width:.9;stroke-linecap:round"/><path d="${feathers}" style="fill:none;stroke:${rgba(leaf, 0.55, 0.35)};stroke-width:.9;stroke-linecap:round"/>` +
    '<circle cx="-16.500" cy="-18.500" r="2.500" style="fill:#26304a"/><circle cx="-17.300" cy="-19.300" r=".8" style="fill:#fff"/>' +
    `<path d="M-13-20.500Q-9-20-7-17.500" style="fill:none;stroke:${rgba(lavender, 0.5, 0.2)};stroke-width:1.200;stroke-linecap:round"/>`
  );
})();

/** One of its wings, growing up and back from (0, 0), as the light comes through it. */
const HUMMING_WING = (() => {
  const { lavender, blue } = PAINT;
  let quills = '';
  for (const [x, y] of [
    [42, -52],
    [44, -42],
    [40, -32],
    [33, -22],
    [24, -12],
  ])
    quills += `M4-3Q${fx(x * 0.4)} ${fx(y * 0.62)} ${x} ${y}`;
  return (
    `<path d="M-3 3C-2-14 14-44 47-60C52-50 50-38 45-32C46-24 38-17 32-17C30-9 20-3 12-4C8 2 1 6-3 3Z" style="fill:#fbf7f1;fill-opacity:.55"/>` +
    `<path d="M-3 3C-2-14 14-44 47-60C52-50 50-38 45-32C46-24 38-17 32-17C30-9 20-3 12-4C8 2 1 6-3 3Z" style="fill:${rgba(lavender, 0.34)};stroke:${rgba(blue, 0.45, 0.25)};stroke-width:1.100;stroke-linejoin:round"/>` +
    `<path d="${quills}" style="fill:none;stroke:${rgba(blue, 0.35, 0.2)};stroke-width:.9;stroke-linecap:round"/>`
  );
})();

/** The hummingbird, `size` px long, its bill's tip at (x, y), its wings beating. way: 1 to look left, -1 to look right. */
function hummingbird(x, y, size, way = 1) {
  const k = size / 100;
  /**
   * One of its wings, beating. cls: which one it is ('watercolor-farwing' lies behind the body), and how it
   * lies when it's up.
   */
  const beating = (cls) =>
    sprite(cls, 53 * k, 48 * k, 60 * k, 70 * k, '-6 -62 60 70', HUMMING_WING, {
      'transform-origin': `${fx(6 * k)}px ${fx(62 * k)}px`,
    });
  return el(
    'watercolor-hummer',
    {
      left: `${fx(x - (way > 0 ? 3 : 117) * k)}px`,
      top: `${fx(y - 100 * k)}px`,
      width: `${fx(120 * k)}px`,
      height: `${fx(170 * k)}px`,
      ...(way < 0 ? { scale: '-1 1' } : {}),
    },
    `${beating('watercolor-farwing')}<svg viewBox="-59 -110 120 170">${HUMMINGBIRD}</svg>${beating('watercolor-wing')}`
  );
}

// Paints that run into each other well: [the wash, what bleeds into it].
const WASH_COLORS = [
  ['rose', 'lavender'],
  ['blue', 'teal'],
  ['peach', 'rose'],
  ['lavender', 'blue'],
  ['teal', 'sap'],
  ['ochre', 'peach'],
  ['rose', 'peach'],
  ['blue', 'lavender'],
];

// The washes and splashes are shown without the empty margin of their box: that
// leaves a phone less to move about.
const TRIM = 0.84;

const TRIMMED = '8 8 84 84';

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
 * A <div> of a scene, as HTML (watercolor.css places it absolutely). `cls`: its classes;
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
const screen = (inner, cls = 'watercolor-full') =>
  `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;
/** A small picture as its own element: its top left at (x, y), w wide and h tall, the SVG in a `box` viewBox. */
const sprite = (cls, x, y, w, h, box, inner, vars = {}) =>
  el(
    cls,
    { left: `${fx(x)}px`, top: `${fx(y)}px`, width: `${fx(w)}px`, height: `${fx(h)}px`, ...vars },
    `<svg viewBox="${box}" style="width:100%;height:100%">${inner}</svg>`
  );

/** The whole of a box `size` px across, for el(). */
const whole = (size) => ({ left: '0', top: '0', width: `${fx(size)}px`, height: `${fx(size)}px` });

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="watercolor ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = '#fbf7f1';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'rose-flower', name: { en: 'Rose flower', es: 'Flor rosa' }, draw: (s) => flower(s) },
  { id: 'hummingbird', name: { en: 'Hummingbird', es: 'Colibrí' }, draw: (s) => bird(s) },
  {
    id: 'blue-wash',
    name: { en: 'Blue wash', es: 'Mancha azul' },
    draw: (s) => paintWash(s, 'blue', 'teal', 46),
  },
  { id: 'spray', name: { en: 'Spray of flowers', es: 'Ramillete de flores' }, draw: (s) => spray(s) },
  {
    id: 'peach-wash',
    name: { en: 'Peach wash', es: 'Mancha melocotón' },
    draw: (s) => paintWash(s, 'peach', 'rose', 47),
  },
  {
    id: 'splash',
    name: { en: 'Splash of paint', es: 'Salpicadura de pintura' },
    draw: (s) => paintSplash(s),
  },
  {
    id: 'peach-flower',
    name: { en: 'Peach flower', es: 'Flor melocotón' },
    draw: (s) => flower(s, 'peach', 21),
  },
  { id: 'rose-wash', name: { en: 'Rose wash', es: 'Mancha rosa' }, draw: (s) => paintWash(s) },
  { id: 'leaf', name: { en: 'Leaf', es: 'Hoja' }, draw: (s) => leaf(s) },
  {
    id: 'teal-wash',
    name: { en: 'Teal wash', es: 'Mancha turquesa' },
    draw: (s) => paintWash(s, 'teal', 'sap', 49),
  },
  {
    id: 'lavender-flower',
    name: { en: 'Lavender flower', es: 'Flor lavanda' },
    draw: (s) => flower(s, 'lavender', 33),
  },
  {
    id: 'lavender-wash',
    name: { en: 'Lavender wash', es: 'Mancha lavanda' },
    draw: (s) => paintWash(s, 'lavender', 'blue', 48),
  },
  {
    id: 'drops',
    name: { en: 'Drops of paint', es: 'Gotas de pintura' },
    fills: true,
    draw: (w, h) => drops(w, h),
  },
  {
    id: 'ochre-wash',
    name: { en: 'Yellow wash', es: 'Mancha amarilla' },
    draw: (s) => paintWash(s, 'ochre', 'peach', 52),
  },
  { id: 'blue-flower', name: { en: 'Blue flower', es: 'Flor azul' }, draw: (s) => flower(s, 'blue', 40) },
];
