/*! Sage, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A honeycomb full of honey, sage in flower beside it, and bees going back and
// forth between the two. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and sage.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="sage.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, beeAt } from './sage.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = beeAt(160); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, beeAt, flowerSprig, sagePlant, leaf, cell,
// honeycomb, pieceOfComb, honeyDrop, swarm, glowingComb.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(15), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="sage sage-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Sage: a honeycomb full of honey along the bottom and in a corner, sage in
 * flower beside it, and bees going back and forth between the two.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const cs = M * (wide ? 0.05 : 0.062);
  let h =
    COMB_PAINTS +
    el('sage-glow', {
      background:
        'radial-gradient(circle at 50% 108%, rgba(246, 194, 107, 0.42), transparent 58%), linear-gradient(#36483f, #44594e 55%, #4d6353)',
    });
  /** Is this cell's middle in the window? (A glow that nobody can see makes every frame of a swipe or a win more work.) */
  const seen = ([x, y]) => x < W && y < H;
  // the faint comb behind everything, a few of its cells glowing in turn
  const s = M * 0.075;
  let faint = '';
  const spots = [];
  // (one cell: the three of its sides that no other cell draws, and is it one of those that glow?)
  eachCell(W, 0, H, s, (x, y) => {
    faint += `M${hexagon(x, y, s)
      .slice(0, 4)
      .map(([px, py]) => `${fx(px)} ${fx(py)}`)
      .join('L')}`;
    if (r() < 0.12 && seen([x, y])) spots.push([x, y]);
  });
  h += screen(`<path d="${faint}" style="fill:none;stroke:#dff0e4;stroke-opacity:.1;stroke-width:1.2"/>`);
  // a cell lit up: honey-coloured light in the shape of it, which swells to the opacity `o` and
  // fades again, once in `min` to `max` seconds
  const lit = ([x, y], size, o, colour, min, max) =>
    sprite(
      'sage-pulse',
      x - size,
      y - size,
      size * 2,
      size * 2,
      '-1 -1 2 2',
      poly(hexagon(0, 0, 0.93), `fill:${colour}`),
      {
        '--o': o,
        '--rs': fx(r()),
        ...timing(r, min, max),
      }
    );
  for (let i = 0; i < 9 && spots.length; i++)
    h += lit(spots.splice(Math.floor(r() * spots.length), 1)[0], s, 0.2, '#f6c26b', 6, 11);
  h += '<div class="sage-full sage-behindcomb"></div>'; // (the win lights that faint comb here)
  // the comb: along the bottom, climbing the left side, and a piece in the top right corner
  /** How far down its upper edge is at x (px): it waves a little, and goes up at the left. */
  const top = (x) =>
    H * (wide ? 0.86 : 0.845) +
    M * (0.05 * Math.sin((x / M) * 5.2 + 0.6) + 0.03 * Math.sin((x / M) * 11 + 2)) -
    M * (wide ? 0.42 : 0.3) * Math.exp(-x / (M * (wide ? 0.3 : 0.16)));
  const full = [];
  const y0 = Math.max(0, H * 0.84 - M * 0.5);
  h += stays(
    strip(
      W,
      H,
      comb(r, W, y0, H, cs, (x, y) => (y - top(x)) / (M * 0.2), full),
      y0
    )
  );
  const honey = [...full]; // (for the win)
  const glowing = full.filter(seen);
  for (let i = 0; i < 6 && glowing.length; i++)
    h += lit(glowing.splice(Math.floor(r() * glowing.length), 1)[0], cs * 0.92, 0.75, '#fff0b0', 5, 9);
  const [cw, ch] = [M * 0.62, M * 0.5];
  // how deep a place is inside the corner piece: 0 its edge, more further in
  const hang = (x, y) =>
    (M * 0.34 - Math.hypot((x - W * (wide ? 1 : 1.02)) * 0.8, y * 1.05) + M * 0.03 * Math.sin(x * 0.07)) /
    (M * 0.16);
  const corner = [];
  h += stays(
    `<svg style="position:absolute;right:0;top:0;width:${fx(cw)}px;height:${fx(ch)}px" viewBox="${fx(W - cw)} 0 ${fx(cw)} ${fx(ch)}">${comb(r, W, 0, M * 0.45, cs, hang, corner)}</svg>`
  );
  h += '<div class="sage-full sage-oncomb"></div>'; // (and the honey in the comb here, behind the flowers)
  layout.sage = { s, cs, honey: [...honey, ...corner].map((at) => at.map(fx)) };
  // honey gathering at the foot of that piece's lowest cell of light honey, and falling
  const [dx, dy] = corner
    .filter(([x]) => x < W - cs)
    .reduce((low, at) => (at[1] > low[1] ? at : low), [W - cs, 0]);
  const drop = M * 0.03;
  h += sprite('sage-drip', dx - drop / 2, dy + cs * 0.98, drop, drop * 1.6, '-10 -20 20 32', HONEY_DROP, {
    '--fall': `${fx(H * 0.62)}px`,
  });
  // sage in flower: [x, y, size, lean, bend], the tallest one first. That one ends below the piece of
  // comb over it, and the others stay shorter than it is
  const under = (x) =>
    Math.sqrt(Math.max(0, (M * 0.37) ** 2 - ((x - W * (wide ? 1 : 1.02)) * 0.8) ** 2)) / 1.05 + cs;
  const [sx, tallest] = wide ? [W * 0.95 - M * 0.17, M * 0.7] : [W * 0.93 - M * 0.16, M * 0.98];
  const tall = Math.min(tallest, H * 1.01 - under(sx) - M * 0.05);
  const sprigs = wide
    ? [
        [0.95, 1.02, 0.7, -9, -0.1],
        [0.88, 1.03, 0.52, -24, -0.06],
        [1, 1, 0.5, 6, 0.04],
        [0.2, 1.03, 0.46, 12, 0.08],
      ]
    : [
        [0.93, 1.01, 0.98, -5, -0.08],
        [0.72, 1.03, 0.56, -20, -0.05],
        [1.03, 0.99, 0.72, 3, 0.03],
        [0.16, 1.03, 0.5, 12, 0.08],
      ];
  for (const [x, y, k, a, b] of sprigs) {
    const S = Math.min(M * k, k * M === tallest ? tall : tall * 0.76);
    const lean = ((a + b * 60) * Math.PI) / 180;
    h += rocker(
      W * x,
      H * y,
      // (how far it reaches each way: its leaves, and its flowers when it leans)
      [
        S * (a < 0 ? 0.24 + Math.sin(-lean) : 0.4),
        S * 1.03,
        S * (a > 0 ? 0.24 + Math.sin(lean) : 0.4),
        S * 0.08,
      ],
      `<g transform="rotate(${a})">${sageSprig(r, S, b)}</g>`,
      {
        turn: 1.6,
        secs: between(r, 5, 8),
        delay: r() * 8,
      }
    );
  }
  // the bees: [from x, y, to x, y, size]
  const trips = wide
    ? [
        [0.76, 0.86, 0.93, 0.42, 0.075],
        [0.1, 0.62, 0.21, 0.62, 0.065],
        [0.78, 0.2, 0.97, 0.36, 0.055],
        [0.58, 0.36, 0.7, 0.8, 0.05],
      ]
    : [
        [0.3, 0.8, 0.8, 0.56, 0.105],
        [0.18, 0.62, 0.4, 0.545, 0.08],
        [0.2, 0.09, 0.72, 0.13, 0.095],
        [0.62, 0.9, 0.9, 0.67, 0.075],
      ];
  for (const [x, y, x1, y1, k] of trips)
    h += bee('sage-bee', W * x, H * y, M * k, {
      '--dx': `${fx(W * (x1 - x))}px`,
      '--dy': `${fx(H * (y1 - y))}px`,
      ...timing(r, 13, 19),
    });
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The whole comb
 * fills with light from the bottom up, its honey shines, and a swarm goes over.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.sage-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 2.5);
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
  // The win's pieces come in lots, as some go behind things in the scene. These
  // are the places of the first ones; what's left goes on top of it all.
  const places = ['.sage-behindcomb', '.sage-oncomb'];
  const layers = drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight).map((lot, i) => {
    // (one lot, in a layer of its own at its place)
    const layer = document.createElement('div');
    layer.className = 'sage-win';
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

/** Win: the whole comb fills with light from the bottom up, its honey shines, and a swarm goes over. */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  const { s, cs, honey } = layout.sage;
  const cells = [];
  eachCell(W, 0, H, s, (x, y) =>
    cells.push([
      hexagon(x, y, s * 0.92),
      1 - y / H + 0.08 * Math.sin(x / s),
      pick(r, ['#ffd67c', '#f9bf5a', '#f4b047']),
    ])
  );
  const shining = honey.map(([x, y]) => [hexagon(x, y, cs * 0.86), 1 - y / H, '#fff0b0']);
  let swarm = '';
  for (let i = 0; i < 12; i++) {
    const S = M * between(r, 0.07, 0.13);
    swarm += bee('sage-swarm', -S, H * between(r, 0.25, 0.95), S, {
      '--dx': `${fx(W + S * 3)}px`,
      '--dy': `${fx(-H * between(r, 0.1, 0.35))}px`,
      '--d': `${fx(between(r, 1.4, 2.1))}s`,
      '--t': `${fx(0.2 + i * 0.15)}s`,
    });
  }
  return [
    litShapes(cells, W, H, { secs: 2.1, o: 0.6, dur: 1.2 }),
    litShapes(shining, W, H, { secs: 2.1, o: 0.75, dur: 1.2 }),
    swarm,
  ];
}

// ---------------- one thing at a time ----------------

/** A bee, `size` px across, bobbing in the air. */
export const beeAt = (size) => box(size, size, bee('sage-hover', size * 0.5, size * 0.52, size * 0.96, {}));

/** A sprig of sage in flower, `size` px tall, swaying. Another `seed` grows it another way. */
export const flowerSprig = (size, seed = 4) =>
  box(size, size, swaying(size, 0.98, sageSprig(seeded(seed), size * 0.9, 0.06), 5));

/** Sage growing, `size` px across: a few sprigs of it. */
export const sagePlant = (size) => {
  const r = seeded(12);
  // [how far it leans (degrees), how tall it is], from the back to the front
  const sprigs = [
    [-24, 0.72],
    [26, 0.7],
    [2, 0.9],
    [-44, 0.5],
    [44, 0.5],
  ];
  return box(
    size,
    size,
    sprigs
      .map(([a, tall], i) =>
        swaying(
          size,
          0.98,
          `<g transform="rotate(${a})">${sageSprig(r, size * tall, a / 500)}</g>`,
          5 + (i % 3)
        )
      )
      .join('')
  );
};

/** A leaf of sage, `size` px tall. kind: 0, 1 or 2, for its shade of green. */
export const leaf = (size, kind = 0) =>
  box(
    size,
    size,
    screen(
      `<g transform="translate(${fx(size * 0.3)} ${fx(size * 0.92)}) rotate(24)">` +
        `<path d="M0 0V${fx(size * 0.06)}" style="stroke:#6d8f74;stroke-width:${fx(size * 0.022)};stroke-linecap:round"/>` +
        `${sageLeaf(size * 0.94, SAGE_LEAVES[kind % 3])}</g>`
    )
  );

/** One cell of the comb, `size` px across. kind: 'honey', 'deep' (dark honey), 'cap' (closed with wax) or 'empty'. */
export function cell(size, kind = 'honey') {
  const [c, s] = [size / 2, size * 0.45];
  const stroke = `fill:none;stroke:#fff6d2;stroke-width:${fx(s * 0.11)};stroke-linecap:round;stroke-linejoin:round`;
  const light =
    kind === 'honey' || kind === 'deep'
      ? `<path d="M${fx(c - s * 0.52)} ${fx(c + s * 0.12)}V${fx(c - s * 0.3)}L${fx(c - s * 0.12)} ${fx(c - s * 0.55)}" style="${stroke};stroke-opacity:.8"/>`
      : kind === 'cap'
        ? `<path d="M${fx(c - s * 0.4)} ${fx(c - s * 0.1)}q${fx(s * 0.4)} ${fx(-s * 0.34)} ${fx(s * 0.8)} 0" style="${stroke};stroke-opacity:.55"/>`
        : '';
  return box(
    size,
    size,
    COMB_PAINTS +
      screen(
        poly(hexagon(c, c, s * 1.09), 'fill:url(#sage-wax)') +
          poly(hexagon(c, c, s * 0.86), `fill:url(#sage-${kind})`) +
          light
      )
  );
}

/** Honeycomb, filling a box of `w` x `h` px, some of its cells shining in turn. */
export function honeycomb(w, h) {
  const r = seeded(7);
  const m = Math.min(w, h);
  const cs = m * (h > w ? 0.09 : 0.13);
  const honey = [];
  const wax = comb(r, w + cs * 2, 0, h + cs, cs, () => 0.5, honey);
  const shining = Array.from({ length: Math.min(9, honey.length) }, () =>
    shiningCell(honey.splice(Math.floor(r() * honey.length), 1)[0], cs * 0.92, 0.8, '#fff0b0', r)
  );
  return box(w, h, COMB_PAINTS + screen(wax) + shining.join(''), 'sage-cut');
}

/** A piece of comb with a drop of honey falling from it, `size` px across. */
export function pieceOfComb(size) {
  const cs = size * 0.105;
  const honey = [];
  /** How deep in the piece a place is: 0 at its edge. */
  const depth = (x, y) =>
    (size * 0.38 - Math.hypot(x - size * 0.46, (y - size * 0.38) * 1.15)) / (size * 0.2);
  const wax = comb(seeded(11), size, cs * 0.55, size * 0.8, cs, depth, honey);
  const [x, y] = honey.reduce((low, at) => (at[1] > low[1] ? at : low));
  return box(
    size,
    size,
    COMB_PAINTS + screen(wax) + falling(x, y + cs * 0.98, size * 0.075, size * 0.98 - y - cs)
  );
}

/** A drop of honey, `size` px tall. */
export const honeyDrop = (size) =>
  box(
    size,
    size,
    sprite('sage-swell', size * 0.22, size * 0.05, size * 0.56, size * 0.9, '-10 -20 20 32', HONEY_DROP)
  );

/** A swarm of bees going over, across a box of `w` x `h` px. */
export function swarm(w, h) {
  const r = seeded(8);
  const m = Math.min(w, h);
  const n = Math.round(6 + (3 * Math.max(w, h)) / m);
  let out = '';
  for (let i = 0; i < n; i++) {
    const S = m * between(r, 0.12, 0.24);
    const d = between(r, 4, 6.5);
    out += bee('sage-over', -S, h * between(r, 0.2, 1), S, {
      '--dx': `${fx(w + S * 2)}px`,
      '--dy': `${fx(-h * between(r, 0.05, 0.3))}px`,
      '--d': `${fx(d)}s`,
      '--delay': `${fx(-((i * 0.618) % 1) * d)}s`,
    });
  }
  return box(w, h, out, 'sage-cut');
}

/** A faint comb with its cells lighting up in turn, filling a box of `w` x `h` px. */
export function glowingComb(w, h) {
  const r = seeded(3);
  const s = Math.min(w, h) * (h > w ? 0.11 : 0.15);
  const cells = [];
  let lines = '';
  eachCell(w, 0, h, s, (x, y) => {
    lines += `M${hexagon(x, y, s)
      .slice(0, 4)
      .map(([px, py]) => `${fx(px)} ${fx(py)}`)
      .join('L')}`;
    cells.push([x, y]);
  });
  const lit = Array.from({ length: Math.min(18, cells.length) }, () =>
    shiningCell(
      cells.splice(Math.floor(r() * cells.length), 1)[0],
      s,
      0.62,
      pick(r, ['#ffd67c', '#f9bf5a', '#f4b047']),
      r
    )
  );
  return box(
    w,
    h,
    screen(`<path d="${lines}" style="fill:none;stroke:#dff0e4;stroke-opacity:.22;stroke-width:1.4"/>`) +
      lit.join(''),
    'sage-cut'
  );
}

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

/** The corners of a six-sided cell round (cx, cy), s from its middle to a corner (one corner at the top). */
const hexagon = (cx, cy, s) => Array.from({ length: 6 }, (_, k) => go(cx, cy, k * 60, s));

// The paints of a comb: its wax walls, light and dark honey, a cell closed with
// wax, and an empty one.
const COMB_PAINTS = defs(
  lin('sage-wax', [
    [0, '#e9bd6a'],
    [1, '#a87327'],
  ]) +
    lin('sage-honey', [
      [0, '#b9701a'],
      [0.55, '#eba236'],
      [1, '#ffd06a'],
    ]) +
    lin('sage-deep', [
      [0, '#8a4c10'],
      [0.6, '#c57a1f'],
      [1, '#e9a23b'],
    ]) +
    lin('sage-cap', [
      [0, '#e6c07d'],
      [1, '#c89850'],
    ]) +
    lin('sage-empty', [
      [0, '#4b2f12'],
      [1, '#7d5321'],
    ])
);

/** Calls each(x, y) for every cell of a honeycomb over 0..W, y0..y1: cells s from middle to corner. */
function eachCell(W, y0, y1, s, each) {
  const dx = s * Math.sqrt(3);
  for (let j = 0, y = y0; y < y1 + s; j++, y += s * 1.5)
    for (let x = j % 2 ? dx / 2 : 0; x < W + dx; x += dx) each(x, y);
}

/**
 * A piece of honeycomb: every cell (cs from its middle to a corner) where
 * depth(x, y) is above 0. Near the edge many are empty; deeper in they're full
 * of honey, or closed with wax. Cells of light honey are added to `full`.
 */
function comb(r, W, y0, y1, cs, depth, full = []) {
  let wax = '';
  let cells = '';
  let shine = '';
  let lids = '';
  eachCell(W, y0, y1, cs, (x, y) => {
    const d = depth(x, y);
    if (d <= 0) return;
    wax += poly(hexagon(x, y, cs * 1.09), 'fill:url(#sage-wax)');
    const roll = r();
    let kind = 'deep';
    if (d < 0.35) kind = roll < 0.55 ? 'empty' : 'honey';
    else if (roll < 0.16) kind = 'cap';
    else if (roll < 0.24) kind = 'empty';
    else if (roll < 0.62) kind = 'honey';
    cells += poly(hexagon(x, y, cs * 0.86), `fill:url(#sage-${kind})`);
    if (kind === 'honey') full.push([x, y]);
    if (kind === 'honey' || kind === 'deep')
      shine += `M${fx(x - cs * 0.52)} ${fx(y + cs * 0.12)}V${fx(y - cs * 0.3)}L${fx(x - cs * 0.12)} ${fx(y - cs * 0.55)}`;
    if (kind === 'cap')
      lids += `M${fx(x - cs * 0.4)} ${fx(y - cs * 0.1)}q${fx(cs * 0.4)} ${fx(-cs * 0.34)} ${fx(cs * 0.8)} 0`;
  });
  const stroke = `fill:none;stroke:#fff6d2;stroke-width:${fx(cs * 0.11)};stroke-linecap:round;stroke-linejoin:round`;
  return `${wax}${cells}<path d="${shine}" style="${stroke};stroke-opacity:.8"/><path d="${lids}" style="${stroke};stroke-opacity:.55"/>`;
}

// A drop of honey, in a 20 x 32 box about (0, 0): its darker side, and a shine.
const HONEY_DROP =
  '<path d="M0 -19C2 -10 9 -4 9 3A9 9 0 0 1 -9 3C-9 -4 -2 -10 0 -19Z" style="fill:#f3b144"/><path d="M0 -19C2 -10 9 -4 9 3A9 9 0 0 1 -1 11.9C6 8 6.5 0 3.5 -6C1.6 -10 .4 -14 0 -19Z" style="fill:#d98a1f"/><path d="M-5.4 2.4A5.4 5.4 0 0 0 -1.4 8" style="fill:none;stroke:#fff3cf;stroke-width:2;stroke-linecap:round"/>';

/**
 * A long soft sage leaf growing up from (0, 0), L long, in three colours: its light half, its dark
 * half, its veins.
 */
function sageLeaf(L, [light, dark, vein]) {
  let veins = `M0 0V${fx(-L * 0.93)}`;
  for (const t of [0.2, 0.36, 0.52, 0.68])
    veins += `M${fx(-L * 0.09)} ${fx(-L * (t + 0.08))}L0 ${fx(-L * t)}L${fx(L * 0.09)} ${fx(-L * (t + 0.08))}`;
  return (
    `<path d="M0 0C${fx(-L * 0.2)} ${fx(-L * 0.2)} ${fx(-L * 0.17)} ${fx(-L * 0.72)} 0 ${fx(-L)}Z" style="fill:${light}"/>` +
    `<path d="M0 0C${fx(L * 0.2)} ${fx(-L * 0.2)} ${fx(L * 0.17)} ${fx(-L * 0.72)} 0 ${fx(-L)}Z" style="fill:${dark}"/>` +
    `<path d="${veins}" style="fill:none;stroke:${vein};stroke-width:${fx(Math.max(0.6, L * 0.016))};stroke-linecap:round"/>`
  );
}

const SAGE_LEAVES = [
  ['#a9c9ae', '#86ab8f', '#d3e6d3'],
  ['#98bca1', '#769c82', '#c4dcc7'],
  ['#b8d4b8', '#93b699', '#dcecd9'],
];

/**
 * A sprig of sage in flower growing up from (0, 0), S tall and bending to one
 * side: leaves in pairs, then rings of violet flowers to the tip.
 */
function sageSprig(r, S, bend) {
  const at = (t) => [S * bend * t * t, -S * t]; // the stem, `t` of the way up
  const [mx, my] = at(0.55);
  const [tx, ty] = at(1);
  let h = `<path d="M0 0Q${fx(mx * 0.7)} ${fx(my)} ${fx(tx)} ${fx(ty)}" style="fill:none;stroke:#6d8f74;stroke-width:${fx(S * 0.016)};stroke-linecap:round"/>`;
  for (let i = 0; i < 5; i++) {
    const [x, y] = at(0.04 + i * 0.115);
    for (const side of [-1, 1])
      h += `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(side * (62 - i * 6 + between(r, -8, 8)))})">${sageLeaf(S * (0.34 - i * 0.04), pick(r, SAGE_LEAVES))}</g>`;
  }
  for (let i = 0; i < 9; i++) {
    const [x, y] = at(0.56 + i * 0.05);
    const s = S * 0.052 * (1 - i * 0.07);
    h += `<ellipse cx="${fx(x)}" cy="${fx(y)}" rx="${fx(s * 0.8)}" ry="${fx(s * 0.5)}" style="fill:#5d5a8c"/>`;
    for (const a of [-64, 64, -30, 30])
      h += `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(a + between(r, -8, 8))}) scale(${fx(s / 10)})"><path d="M-2 0C-5 -8 -6 -15 0 -19C6 -15 5 -8 2 0Z" style="fill:${pick(r, ['#a79cf5', '#8f86e6', '#bdb2ff'])}"/><path d="M-3 -14Q0 -9 3 -14L6 -17Q0 -24 -6 -17Z" style="fill:#d9d2ff"/></g>`;
  }
  return h;
}

// A honeybee flying to the right, in a 40 x 30 box about (0, 0).
const BEE =
  `<ellipse cx="-3" cy="-9" rx="5.4" ry="10" transform="rotate(-24 -3 -9)" style="fill:#f4fbff;fill-opacity:.75"/><ellipse cx="4" cy="-9" rx="5" ry="9.4" transform="rotate(16 4 -9)" style="fill:#fff;fill-opacity:.85"/>` +
  `<ellipse cx="-3" cy="2" rx="13" ry="8" style="fill:#f7b733"/><path d="M-9 -5.1Q-6.4 2 -9 9.1A13 8 0 0 1 -12.6 7.4Q-15 2 -12.6 -3.4A13 8 0 0 1 -9 -5.1ZM-1.4 -5.94Q1.4 2 -1.4 9.94A13 8 0 0 1 -5.2 9.88Q-2.8 2 -5.2 -5.88A13 8 0 0 1 -1.4 -5.94Z" style="fill:#3a2413"/>` +
  `<circle cx="10" cy="1" r="6.4" style="fill:#5a3a1c"/><circle cx="12.4" cy="-.4" r="1.7" style="fill:#120a04"/><circle cx="13" cy="-1" r=".6" style="fill:#fff"/><path d="M12 -4.6Q14 -9 17.4 -9.4M9.6 -5Q10.4 -9.4 13.4 -11" style="fill:none;stroke:#3a2413;stroke-width:1.1;stroke-linecap:round"/><path d="M-15.8 .8L-19.8 2.6L-15.8 3.6Z" style="fill:#3a2413"/>`;

/** A bee S across at (x, y): `cls` and `vars` say where it flies, and it bobs as it goes. */
const bee = (cls, x, y, S, vars) =>
  el(
    cls,
    {
      left: `${fx(x - S / 2)}px`,
      top: `${fx(y - S * 0.4)}px`,
      width: `${fx(S)}px`,
      height: `${fx(S * 0.75)}px`,
      ...vars,
    },
    `<div class="sage-buzz"><svg viewBox="-20 -18 40 30"><g transform="rotate(-8)">${BEE}</g></svg></div>`
  );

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
const fx = (n) => Math.round(n * 100) / 100;
/**
 * A <div> of a scene, as HTML (sage.css places it absolutely). `cls`: its classes;
 * `vars`: what goes in its style attribute, CSS properties (left, width...) and the variables its
 * animation reads (--d, --delay...); `inner`: what's in it.
 */
function el(cls, vars, inner = '') {
  const style = Object.entries(vars)
    .map(([k, v]) => `${k}:${v}`)
    .join(';');
  return `<div class="${cls}" style="${style}">${inner}</div>`;
}
/**
 * Timing variables: a duration of `min` to `max` seconds, and a negative delay so elements start
 * out of step.
 */
function timing(rand, min, max) {
  const d = min + rand() * (max - min);
  return { '--d': `${fx(d)}s`, '--delay': `${fx(-rand() * d)}s` };
}
/** A random number from a to b. */
const between = (r, a, b) => a + r() * (b - a);
/** An angle for CSS: 12.345 -> "12.35deg". */
const deg = (d) => `${fx(d)}deg`;
/** One of a list, at random. */
const pick = (r, list) => list[Math.floor(r() * list.length)];
/** An SVG as big as the scene, drawn in its pixels. */
const screen = (inner, cls = 'sage-full') => `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;
/** A small picture as its own element: its top left at (x, y), w wide and h tall, the SVG in a `box` viewBox. */
const sprite = (cls, x, y, w, h, box, inner, vars = {}) =>
  el(
    cls,
    { left: `${fx(x)}px`, top: `${fx(y)}px`, width: `${fx(w)}px`, height: `${fx(h)}px`, ...vars },
    `<svg viewBox="${box}" style="width:100%;height:100%">${inner}</svg>`
  );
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
function defs(inner) {
  return `<svg style="position:absolute;width:0;height:0"><defs>${inner}</defs></svg>`;
}
/** A closed shape through `pts` ([x, y] each), as an SVG polygon. */
const poly = (pts, style) =>
  `<polygon points="${pts.map(([x, y]) => `${fx(x)},${fx(y)}`).join(' ')}" style="${style}"/>`;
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
    (_, tag, cls) => `<${tag} class="${cls ? `${cls} ` : ''}sage-stays"`
  );
/** A point `d` away from (x, y) in direction `a` (degrees, 0 is up, clockwise). */
const go = (x, y, a, d) => [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];
/**
 * A picture that rocks about its foot (sage-sway): `inner` is drawn about (0, 0),
 * the foot, which goes at (x, y); `box` is how far the drawing reaches from
 * there: [left, up, right, down] in px. `turn`: how many degrees it rocks.
 * `secs`: how long one swing takes; `delay`: how many seconds into it this one
 * is.
 */
function rocker(x, y, box, inner, { turn = 1.2, secs = 7, delay = 0 } = {}) {
  const [l, u, rt, d] = box;
  const w = l + rt;
  const h = u + d;
  return sprite('sage-sway', x - l, y - u, w, h, `${fx(-l)} ${fx(-u)} ${fx(w)} ${fx(h)}`, inner, {
    'transform-origin': `${fx(l)}px ${fx(u)}px`,
    '--turn': deg(turn),
    '--d': `${fx(secs)}s`,
    '--delay': `${fx(-delay)}s`,
  });
}
/**
 * As litWave, for shapes that aren't boxes. Each is [its corners ([x, y] in
 * px), f (0..1, how far along the wave it lights), its colour]. (Boxes cut to
 * shape with clip-path came up at full strength in Safari's engine, however
 * faint their layer was.) Shapes that are wholly outside the window (W x H)
 * are left out: to the browser, a layer with nothing but those isn't one, and it
 * then looks at all the others again in every frame of the win.
 */
function litShapes(shapes, W, H, { secs = 2, o = 0.5, dur = 1.3 } = {}) {
  const STEPS = 30;
  const steps = new Map(); // step -> { d: colour -> path, box: [left, top, right, bottom] }
  for (const [pts, f, colour] of shapes) {
    const [xs, ys] = [0, 1].map((i) => pts.map((at) => at[i]));
    if (Math.max(...xs) <= 0 || Math.min(...xs) >= W || Math.max(...ys) <= 0 || Math.min(...ys) >= H)
      continue;
    const step = Math.round(Math.min(Math.max(f, 0), 1) * STEPS);
    if (!steps.has(step)) steps.set(step, { d: {}, box: [Infinity, Infinity, -Infinity, -Infinity] });
    const { d, box } = steps.get(step);
    d[colour] = `${d[colour] || ''}M${pts.map(([x, y]) => `${fx(x)} ${fx(y)}`).join('L')}Z`;
    for (const [x, y] of pts) {
      box[0] = Math.min(box[0], x);
      box[1] = Math.min(box[1], y);
      box[2] = Math.max(box[2], x);
      box[3] = Math.max(box[3], y);
    }
  }
  let h = '';
  for (const [step, { d, box }] of steps) {
    const [x, y, w, tall] = [box[0], box[1], box[2] - box[0], box[3] - box[1]];
    h += sprite(
      'sage-lit',
      x,
      y,
      w,
      tall,
      [x, y, w, tall].map(fx).join(' '),
      Object.entries(d)
        .map(([colour, path]) => `<path d="${path}" style="fill:${colour}"/>`)
        .join(''),
      { '--t': `${fx(0.25 + (step / STEPS) * secs)}s`, '--o': o, '--dur': `${dur}s` }
    );
  }
  return h;
}

/** Something growing from (0, 0) and swaying from there: `down` of the way down the middle of a box `size` px across. */
const swaying = (size, down, inner, secs) =>
  sprite(
    'sage-rock',
    0,
    0,
    size,
    size,
    `${fx(-size / 2)} ${fx(-size * down)} ${fx(size)} ${fx(size)}`,
    inner,
    { 'transform-origin': `50% ${fx(down * 100)}%`, '--d': `${secs}s` }
  );

/** A cell of comb about [x, y], `s` px from its middle to a corner, lighting up now and then. */
const shiningCell = ([x, y], s, o, colour, r) =>
  sprite('sage-pulse', x - s, y - s, s * 2, s * 2, '-1 -1 2 2', poly(hexagon(0, 0, 0.93), `fill:${colour}`), {
    '--o': o,
    '--rs': fx(r()),
    ...timing(r, 4, 8),
  });

/** Honey dripping from (x, y): it swells, and falls `far` px. */
const falling = (x, y, size, far) =>
  sprite('sage-drip', x - size / 2, y, size, size * 1.6, '-10 -20 20 32', HONEY_DROP, {
    '--fall': `${fx(far)}px`,
    'animation-duration': '5s',
  });

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="sage ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper =
  'radial-gradient(circle at 50% 112%, rgba(246, 194, 107, 0.45), transparent 65%), linear-gradient(#3b5046, #4d6353)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'bee', name: { en: 'Bee', es: 'Abeja' }, draw: (s) => beeAt(s) },
  { id: 'sprig', name: { en: 'Sage flower', es: 'Flor de salvia' }, draw: (s) => flowerSprig(s) },
  {
    id: 'honeycomb',
    name: { en: 'Honeycomb', es: 'Panal' },
    fills: true,
    wide: true,
    draw: (w, h) => honeycomb(w, h),
  },
  { id: 'cell', name: { en: 'Cell of honey', es: 'Celda con miel' }, draw: (s) => cell(s, 'honey') },
  { id: 'dripping', name: { en: 'Dripping honey', es: 'Miel goteando' }, draw: (s) => pieceOfComb(s) },
  { id: 'plant', name: { en: 'Sage plant', es: 'Planta de salvia' }, draw: (s) => sagePlant(s) },
  {
    id: 'swarm',
    name: { en: 'Swarm of bees', es: 'Enjambre de abejas' },
    fills: true,
    wide: true,
    draw: (w, h) => swarm(w, h),
  },
  { id: 'drop', name: { en: 'Drop of honey', es: 'Gota de miel' }, draw: (s) => honeyDrop(s) },
  {
    id: 'wax',
    name: { en: 'Cell closed with wax', es: 'Celda sellada con cera' },
    draw: (s) => cell(s, 'cap'),
  },
  { id: 'leaf', name: { en: 'Sage leaf', es: 'Hoja de salvia' }, draw: (s) => leaf(s) },
  { id: 'dark-honey', name: { en: 'Dark honey', es: 'Miel oscura' }, draw: (s) => cell(s, 'deep') },
  { id: 'empty', name: { en: 'Empty cell', es: 'Celda vacía' }, draw: (s) => cell(s, 'empty') },
  {
    id: 'glowing-comb',
    name: { en: 'Glowing comb', es: 'Panal brillante' },
    fills: true,
    draw: (w, h) => glowingComb(w, h),
  },
];
