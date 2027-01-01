/*! Stone, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A ruin of stone blocks round a sunken court with a pool in it, a gate full of
// golden light, carvings that glow in turn, and small islands of stone hanging
// in the air. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and stone.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="stone.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, floatingTree } from './stone.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = floatingTree(200); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, floatingTree, floatingStair, gate, stoneBlock,
// carvedBlock, pool, litFloor, ruin.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(19), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="stone stone-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Stone: a ruin of blocks round a sunken court, a gate with golden light in it,
 * carvings that glow in turn, and small islands of stone hanging in the air.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const u = M / (wide ? 13 : 11);
  const v = u * 0.577;
  const z = u * 0.86;
  const size = [u, v, z];
  let h =
    STONE_PAINT +
    el('stone-glow', {
      background: `radial-gradient(ellipse 80% 40% at 50% ${wide ? 60 : 56}%, rgba(242, 196, 109, 0.32), transparent 70%), linear-gradient(#34322f, #4a4743 40%, #6a6053 75%, #57514a)`,
    });
  // pale towers of blocks far behind
  let far = '';
  for (let i = 0; i < Math.round((W / M) * 7); i++) {
    const [x, y, k] = [W * r(), H * between(r, 0.5, 0.72), u * between(r, 0.5, 0.75)];
    far +=
      poly(
        [
          [x - k, y],
          [x, y - k * 0.577],
          [x + k, y],
          [x + k, H],
          [x - k, H],
        ],
        'fill:#6b645a;fill-opacity:.4'
      ) +
      poly(
        [
          [x, y + k * 0.577],
          [x + k, y],
          [x + k, H],
          [x, H],
        ],
        'fill:#3c3833;fill-opacity:.35'
      );
  }
  // the gate at the back of the court, golden light inside it, standing across its second row of stones
  const y0 = H * (wide ? 0.72 : 0.7) - v * 2; // where the court's floor begins
  const gx = W / 2;
  const gy = y0 + v;
  const [gw, gh, gd] = [u * 1.55, u * 3.74, v * 0.7]; // half its width, its height, how deep it looks
  // the ruin: columns of blocks, high at the two sides, low in the middle
  let near = '';
  let gate = ''; // (the gate, with the floor behind it)
  const glows = [];
  const tops = [];
  const pools = [];
  const rows = Math.ceil((H - y0 + z * 9) / v);
  const half = Math.ceil(W / (2 * u)) + 1;
  const heights = new Map(); // (worked out first: what a block shows depends on the ones in front of it)
  for (let j = 0; j < rows; j++)
    for (let i = -half; i <= half; i++) {
      if ((i + j) % 2) continue;
      const side = Math.abs(i * u) / (W / 2); // 0 the middle, 1 the edge of the window
      const climb = Math.max(0, side - (wide ? 0.5 : 0.55)) / (wide ? 0.5 : 0.45);
      heights.set(
        `${i} ${j}`,
        Math.round(climb * (wide ? 6.4 : 6) * (j < 11 ? 1 : 0.7)) + (climb > 0.1 && r() < 0.22 ? 1 : 0)
      );
    }
  /** How many blocks high the column at (i, j) is. */
  const height = (i, j) => heights.get(`${i} ${j}`) ?? 0;
  for (let j = 0; j < rows; j++) {
    if (j === 2) [gate, near] = [near + stoneGate(gx, gy, gw, gh, gd), ''];
    for (let i = -half; i <= half; i++) {
      if ((i + j) % 2) continue;
      const x = gx + i * u;
      const ground = y0 + j * v;
      const side = Math.abs(x - gx) / (W / 2);
      const high = height(i, j);
      const y = ground - high * z;
      if (y - v > H + 4) continue;
      // a pool in the middle of the court, its water a little lower than the stones round it
      if (
        !high &&
        side < (wide ? 0.3 : 0.42) &&
        Math.abs(ground - (wide ? H * 0.9 : H * 0.93)) / v + Math.abs(i) * 0.6 < 3.6
      ) {
        const water = y + z * 0.3;
        pools.push([x, water]);
        near += poly(rhombus(x, water, u, v), `fill:${pick(r, POOL)}`);
        continue;
      }
      const roll = r();
      // the columns in front of this one: to its left, to its right, and straight ahead
      const [left, right, ahead] = [height(i - 1, j + 1), height(i + 1, j + 1), height(i, j + 2)];
      // (a carving faces the court, and only where the whole of that side can be seen)
      const facing = x < gx ? 1 : -1;
      const carve = high && roll > 0.6 && Math.max(facing < 0 ? left : right, ahead) < high;
      near += block(r, size, x, y, Math.max(1, Math.min(high + 2, 12)), pick(r, ROCK), {
        moss: roll < 0.24,
        carving: carve ? Math.floor(r() * CARVINGS.length) : -1,
        side: facing,
        glows,
      });
      // for the win: the halves of its top that can be seen (1 the left, 2 the right, 3 both)
      const shows = ahead > high ? 0 : (left > high ? 0 : 1) + (right > high ? 0 : 2);
      if (shows && y > H * 0.3) tops.push([fx(x), fx(y), shows]);
    }
  }
  const from = Math.min(gy - gh * 1.4, y0 - z * 8.5);
  h += strip(W, H, far + gate + near, from);
  layout.stone = { u, v, tops, gate: [gx, gy - gh * 0.4, gw] };
  // the gate's light swelling
  h += el('stone-pulse stone-gatelight', {
    left: `${fx(gx - gw * 2.6)}px`,
    top: `${fx(gy - gh * 1.5)}px`,
    width: `${fx(gw * 5.2)}px`,
    height: `${fx(gh * 2.1)}px`,
    '--o': 0.95,
    '--rs': 0.7,
    '--d': '7s',
  });
  // the carvings glowing, each in its own time (a dozen of those in the window: the rest stay dim)
  const glowing = glows.filter(([x, y]) => x + u / 2 > 0 && x + u / 2 < W && y + v / 2 > 0 && y + v / 2 < H);
  for (let k = 0; k < 12 && glowing.length; k++) {
    const [x, y, art] = glowing.splice(Math.floor(r() * glowing.length), 1)[0];
    h += sprite('stone-pulse', x, y, u, v + z, `${fx(x)} ${fx(y)} ${fx(u)} ${fx(v + z)}`, art, {
      '--o': 1,
      '--rs': 0.7,
      ...timing(r, 5, 9),
    });
  }
  // light on the pool, two sets of glints taking turns
  if (pools.length) {
    const edge = [Math.min(...pools.map((p) => p[0])) - u, Math.min(...pools.map((p) => p[1])) - v];
    const span = [
      Math.max(...pools.map((p) => p[0])) + u - edge[0],
      Math.max(...pools.map((p) => p[1])) + v - edge[1],
    ];
    for (let k = 0; k < 2; k++) {
      let glints = '';
      for (const [x, y] of pools)
        glints += `M${fx(x + u * between(r, -0.45, 0))} ${fx(y + v * between(r, -0.35, 0.35))}h${fx(u * between(r, 0.25, 0.5))}`;
      h += sprite(
        'stone-shimmer',
        ...edge,
        ...span,
        `${fx(edge[0])} ${fx(edge[1])} ${fx(span[0])} ${fx(span[1])}`,
        `<path d="${glints}" style="stroke:#e6f2ff;stroke-width:1.5;stroke-linecap:round"/>`,
        { '--delay': `${-k * 1.7}s` }
      );
    }
  }
  h += '<div class="stone-full stone-ruin"></div>'; // (the win's light goes here: behind what hangs in the air)
  // blocks that hang in the air, rising and sinking: [x, y, size, kind]. (In a window about as wide as
  // it's tall, there's no room for the small one below the stair, and they keep clear of the gate)
  const islands = wide
    ? [
        [0.25, 0.24, 0.9, 'stair'],
        [0.78, 0.27, 0.85, 'tree'],
        [0.62, 0.16, 0.55, 'tree'],
      ]
    : [
        [H < W * 1.3 ? 0.11 : 0.16, 0.12, 0.85, 'stair'],
        [0.85, 0.2, 0.75, 'tree'],
        [...(H < W * 1.3 ? [0.55, 0.12] : [0.3, 0.37]), 0.55, 'tree'],
      ];
  for (const [x, y, k, kind] of islands) {
    const S = u * 4 * k;
    h += sprite(
      'stone-float',
      W * x - S,
      H * y - S,
      S * 2,
      S * 2,
      `${fx(-u * 4)} ${fx(-u * 4)} ${fx(u * 8)} ${fx(u * 8)}`,
      stoneIsland(r, size, kind),
      {
        '--dx': '0px',
        '--dy': `${fx(-M * 0.04)}px`,
        ...timing(r, 3.6, 5.5),
      }
    );
  }
  // dust in the light
  for (let i = 0; i < 9; i++)
    h += el('stone-shape stone-twinkle stone-mote', {
      left: `${fx(r() * 100)}%`,
      top: `${fx(between(r, 45, 92))}%`,
      ...timing(r, 3, 6),
    });
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. Light runs through
 * the ruin from the bottom up, block by block, and pours out of the gate.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.stone-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 3);
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
  // The win's pieces come in lots, as some go behind things in the scene. These
  // are the places of the first ones; what's left goes on top of it all.
  const places = ['.stone-ruin'];
  const layers = drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight).map((lot, i) => {
    // (one lot, in a layer of its own at its place)
    const layer = document.createElement('div');
    layer.className = 'stone-win';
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

/** Win: light runs through the ruin from the bottom up, block by block, and pours out of the gate. */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  const { u, v, tops, gate } = layout.stone;
  const S = gate[2] * 9;
  let light = el('stone-flare', {
    left: `${fx(gate[0] - S / 2)}px`,
    top: `${fx(gate[1] - S / 2)}px`,
    width: `${fx(S)}px`,
    height: `${fx(S)}px`,
  });
  const low = Math.min(...tops.map((t) => t[1]));
  light += litShapes(
    tops.map(([x, y, shows]) => [
      [[x, y - v], ...(shows & 2 ? [[x + u, y]] : []), [x, y + v], ...(shows & 1 ? [[x - u, y]] : [])],
      1 - (y - low) / (H - low),
      '#ffdb8f',
    ]),
    W,
    H,
    { secs: 2, o: 0.72, dur: 1.2 }
  );
  let sparks = '';
  for (let i = 0; i < 5; i++) {
    const bits = [];
    for (let k = 0; k < 16; k++)
      bits.push([
        between(r, -0.16, 0.16) * M,
        between(r, -0.2, 0.2) * M,
        M * between(r, 0.008, 0.02),
        dot('#fff6d8', '255, 210, 122'),
      ]);
    sparks += cluster('stone-gush', W * ((i + 0.5) / 5), H * between(r, 0.72, 0.9), bits, {
      '--up': `${fx(-H * between(r, 0.3, 0.55))}px`,
      '--d': `${fx(between(r, 2, 2.6))}s`,
      '--t': `${fx(0.3 + i * 0.22)}s`,
    });
  }
  return [light, sparks];
}

// ---------------- one thing at a time ----------------

/** A little island in the air with a tree on it, `size` px across, rising and sinking. */
export const floatingTree = (size) => hanging(size, 'tree', '-44 -39.5 88 88');

/** A stair hanging in the air, `size` px across, rising and sinking. */
export const floatingStair = (size) => hanging(size, 'stair', '-32 -49 104 104');

/** The gate, `size` px tall, its golden light swelling. */
export function gate(size) {
  const [gw, gh, gd] = [size * 0.34, size * 0.8, size * 0.08];
  const [x, y] = [size * 0.5, size * 0.95];
  return box(
    size,
    size,
    STONE_PAINT +
      screen(stoneGate(x, y, gw, gh, gd)) +
      el('stone-pulse stone-gatelight', {
        left: `${fx(x - size * 0.45)}px`,
        top: `${fx(y - gh * 0.85)}px`,
        width: `${fx(size * 0.9)}px`,
        height: `${fx(gh)}px`,
        '--o': 0.95,
        '--rs': 0.6,
        '--d': '5s',
      })
  );
}

/** A block of stone, `size` px across. moss: green on top. */
export const stoneBlock = (size, moss = false) =>
  box(
    size,
    size,
    screen(
      block(seeded(3), [size * 0.45, size * 0.26, size * 0.39], size / 2, size * 0.31, 1, ROCK[2], { moss })
    )
  );

/** A block with a carving in it that glows and dims, `size` px across. which: 0 an arrow, 1 a spiral, 2 a grid, 3 a triangle, 4 waves. */
export function carvedBlock(size, which = 0) {
  const dims = [size * 0.45, size * 0.26, size * 0.39];
  const glows = [];
  const art = block(seeded(3), dims, size / 2, size * 0.31, 1, ROCK[which % 4], { carving: which, glows });
  const [x, y, light] = glows[0];
  return box(
    size,
    size,
    screen(art) +
      sprite(
        'stone-pulse',
        x,
        y,
        dims[0],
        dims[1] + dims[2],
        `${fx(x)} ${fx(y)} ${fx(dims[0])} ${fx(dims[1] + dims[2])}`,
        light,
        {
          '--o': 1,
          '--rs': 0.5,
          '--d': '4s',
        }
      )
  );
}

/** The pool in its floor of stone, filling a box of `w` x `h` px, light playing on the water. */
export function pool(w, h) {
  const r = seeded(6);
  const u = Math.min(w, h) * 0.17;
  const v = u * 0.577;
  let floor = '';
  const glints = ['', ''];
  tiles(w, h, u, (x, y) => {
    const wet = Math.abs(x - w / 2) / (w * 0.4) + Math.abs(y - h / 2) / Math.min(h * 0.44, w * 0.55) < 1;
    const roll = r();
    floor += poly(
      rhombus(x, y, u, v),
      `fill:${wet ? pick(r, POOL) : roll < 0.2 ? '#8fa065' : pick(r, ROCK)}`
    );
    if (wet)
      for (const k of [0, 1])
        glints[k] +=
          `M${fx(x + u * between(r, -0.45, 0))} ${fx(y + v * between(r, -0.35, 0.35))}h${fx(u * between(r, 0.25, 0.5))}`;
  });
  return box(
    w,
    h,
    screen(floor) +
      glints
        .map((d, k) =>
          el(
            'stone-shimmer',
            { inset: '0', '--delay': `${-k * 1.7}s` },
            screen(
              `<path d="${d}" style="stroke:#e6f2ff;stroke-width:${fx(Math.max(1.5, u * 0.05))};stroke-linecap:round"/>`
            )
          )
        )
        .join(''),
    'stone-cut'
  );
}

/** A stone floor with light running over it in waves, filling a box of `w` x `h` px. */
export function litFloor(w, h) {
  const r = seeded(9);
  const u = Math.min(w, h) * 0.17;
  const v = u * 0.577;
  const steps = 12;
  let floor = '';
  const waves = Array(steps).fill('');
  tiles(w, h, u, (x, y) => {
    floor += poly(
      rhombus(x, y, u, v),
      `fill:${r() < 0.14 ? '#8fa065' : pick(r, ROCK)};stroke:#2e2a26;stroke-opacity:.25`
    );
    waves[Math.floor(((x / u + y / v) / 2 + 40) * 0.9) % steps] += poly(rhombus(x, y, u, v), 'fill:#ffdb8f');
  });
  return box(
    w,
    h,
    screen(floor) +
      waves
        .map((lit, i) =>
          el('stone-wave', { inset: '0', '--delay': `${fx((i / steps) * 4 - 4)}s` }, screen(lit))
        )
        .join(''),
    'stone-cut'
  );
}

/** Old walls of blocks, stepping up to both sides, filling a box of `w` x `h` px. */
export function ruin(w, h) {
  const r = seeded(21);
  const m = Math.min(w, h);
  const u = m * (h > w ? 0.19 : 0.15);
  const v = u * 0.577;
  const z = u * 0.86;
  const y0 = h > w ? h * 0.5 : h * 0.52;
  const half = Math.ceil(w / (2 * u)) + 1;
  let out = '';
  for (let j = 0; y0 + j * v - z * 5 < h; j++)
    for (let i = -half; i <= half; i++) {
      if ((i + j) % 2) continue;
      const side = Math.abs(i * u) / (w / 2);
      const high = Math.round(Math.max(0, side - 0.3) * 5) + (side > 0.4 && r() < 0.25 ? 1 : 0);
      out += block(r, [u, v, z], w / 2 + i * u, y0 + j * v - high * z, high + 1, pick(r, ROCK), {
        moss: r() < 0.24,
      });
    }
  return box(w, h, screen(out), 'stone-cut');
}

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

const ROCK = ['#a39c8e', '#998f80', '#aea698', '#938b7e'];

const POOL = ['#6f9fd0', '#7dacdb', '#6897c9'];

const GROUT = '#2e2a26';

// Carvings, each in a 20 x 20 square.
const CARVINGS = [
  'M10 4V16M5 9L10 4L15 9M6 16H14',
  'M10 4A6 6 0 1 1 4 10M10 8A2 2 0 1 1 8 10',
  'M5 5H15V15H5ZM10 5V15M5 10H15',
  'M4 14L10 4L16 14ZM10 9V14',
  'M4 8Q7 4 10 8T16 8M4 14Q7 10 10 14T16 14',
];

/** The four corners of a block's top, or a floor tile, about (x, y): u half its width, v half its depth. */
const rhombus = (x, y, u, v) => [
  [x, y - v],
  [x + u, y],
  [x, y + v],
  [x - u, y],
];

/** A carving holding a golden light: a soft glow with a bright line down the middle. */
const carved = (d, bright = 1) =>
  `<path d="${d}" style="fill:none;stroke:#f2c46d;stroke-opacity:${fx(0.32 * bright)};stroke-width:4.4;stroke-linecap:round;stroke-linejoin:round"/><path d="${d}" style="fill:none;stroke:#ffe2a0;stroke-opacity:${bright};stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round"/>`;

/**
 * A block of stone seen from above one corner, the middle of its top at (x, y)
 * and `tall` blocks high. size: [u, v, z], half its width, half the depth of
 * its top, and the height of one block. moss: green on top. carving: the number
 * of one cut into its left side (or its right side, with `side` 1); its light is
 * added to `glows` ([left, top, art]), and only a dim one is drawn here.
 */
function block(r, [u, v, z], x, y, tall, tone, { moss = false, carving = -1, side = -1, glows = null } = {}) {
  const d = z * tall;
  const rim = `M${fx(x - u)} ${fx(y)}L${fx(x)} ${fx(y + v)}L${fx(x + u)} ${fx(y)}`;
  let joints = '';
  for (let k = 1; k < tall; k++)
    joints += `M${fx(x - u)} ${fx(y + z * k)}L${fx(x)} ${fx(y + v + z * k)}L${fx(x + u)} ${fx(y + z * k)}`;
  let s =
    poly(
      [
        [x - u, y],
        [x, y + v],
        [x, y + v + d],
        [x - u, y + d],
      ],
      `fill:${mix(tone, GROUT, 0.34)}`
    ) +
    poly(
      [
        [x + u, y],
        [x, y + v],
        [x, y + v + d],
        [x + u, y + d],
      ],
      `fill:${mix(tone, GROUT, 0.6)}`
    ) +
    poly(rhombus(x, y, u, v), `fill:${moss ? pick(r, ['#8fa065', '#7f9159', '#9bab70']) : tone}`) +
    `<path d="${rim}" style="fill:none;stroke:#fff;stroke-opacity:.28;stroke-width:1"/>`;
  if (joints)
    s += `<path d="${joints}" style="fill:none;stroke:#26221e;stroke-opacity:.4;stroke-width:1.1"/>`;
  if (moss)
    s += `<path d="${rim}V${fx(y + z * 0.16)}L${fx(x + u * 0.7)} ${fx(y + v * 0.3 + z * 0.3)}L${fx(x + u * 0.4)} ${fx(y + v * 0.6 + z * 0.12)}L${fx(x)} ${fx(y + v + z * 0.26)}L${fx(x - u * 0.35)} ${fx(y + v * 0.65 + z * 0.12)}L${fx(x - u * 0.65)} ${fx(y + v * 0.35 + z * 0.3)}L${fx(x - u)} ${fx(y + z * 0.12)}Z" style="fill:#5f7043"/>`;
  if (carving >= 0) {
    const from = side < 0 ? x - u : x;
    /** Something drawn in a 20 x 20 square, laid on that side of the block. */
    const on = (inner) =>
      `<g transform="matrix(${fx(u / 20)} ${fx((-side * v) / 20)} 0 ${fx(z / 20)} ${fx(from)} ${fx(side < 0 ? y : y + v)})">${inner}</g>`;
    s += on(carved(CARVINGS[carving], glows ? 0.4 : 1));
    glows?.push([from, y, on(carved(CARVINGS[carving]))]);
  }
  return s;
}

// The golden light inside the gate.
const STONE_PAINT = defs(
  lin('stone-gold2', [
    [0, '#fff3cf'],
    [0.6, '#ffd27a'],
    [1, '#f2c46d'],
  ])
);

/**
 * The gate, standing on (gx, gy) with golden light in it: gw half its width, gh its height, gd how deep it
 * looks. It faces us squarely, so of the rest of it only its top can be seen, straight above its front
 * (the blocks stand with a corner towards us, and show two sides).
 */
function stoneGate(gx, gy, gw, gh, gd) {
  const [aw, spring] = [gw * 0.55, gy - gh * 0.42]; // the arch: half its width, and where it begins to bend
  const arch = `V${fx(spring)}A${fx(aw)} ${fx(gw * 0.6)} 0 0 0 ${fx(gx - aw)} ${fx(spring)}V${fx(gy)}`;
  // the joints between its stones: those round the arch point to its middle
  let joints = `M${fx(gx - gw * 0.76)} ${fx(spring)}A${fx(gw * 0.76)} ${fx(gw * 0.84)} 0 0 1 ${fx(gx + gw * 0.76)} ${fx(spring)}`;
  for (let i = 0; i <= 7; i++) {
    const a = (i / 7) * Math.PI;
    const [c, d] = [Math.cos(a), Math.sin(a)];
    joints += `M${fx(gx + c * aw)} ${fx(spring - d * gw * 0.6)}L${fx(gx + c * gw * 0.76)} ${fx(spring - d * gw * 0.84)}`;
  }
  // (the rest lie in rows, as far as the arch's own stones)
  for (const side of [-1, 1]) {
    joints += `M${fx(gx + side * gw)} ${fx(gy - gh * 0.21)}H${fx(gx + side * aw)}`;
    joints += `M${fx(gx + side * gw)} ${fx(spring)}H${fx(gx + side * gw * 0.76)}`;
    joints += `M${fx(gx + side * gw)} ${fx(gy - gh * 0.7)}H${fx(gx + side * gw * 0.42)}V${fx(gy - gh - gd)}`;
    joints += `M${fx(gx + side * gw * 0.78)} ${fx(gy - gh * 0.21)}V${fx(gy)}`;
  }
  return (
    `<path d="M${fx(gx - gw)} ${fx(gy - gh)}v${fx(-gd)}h${fx(gw * 2)}v${fx(gd)}Z" style="fill:#b8b0a1"/>` +
    `<path d="M${fx(gx - gw)} ${fx(gy)}V${fx(gy - gh)}H${fx(gx + gw)}V${fx(gy)}H${fx(gx + aw)}${arch}Z" style="fill:#8b8477"/><path d="M${fx(gx + aw)} ${fx(gy)}${arch}Z" style="fill:url(#stone-gold2)"/>` +
    // (the thickness of the wall inside the arch, catching the light)
    `<path d="M${fx(gx + aw)} ${fx(gy)}${arch}" style="fill:none;stroke:#fff3cf;stroke-opacity:.8;stroke-linecap:butt;stroke-width:${fx(Math.max(1.5, gw * 0.05))}"/>` +
    `<path d="${joints}" style="fill:none;stroke:#3a352f;stroke-opacity:.45;stroke-width:1.1"/>` +
    put(carved(CARVINGS[1]), gx - gw * 0.24, gy - gh * 0.97, (gw * 0.48) / 20)
  );
}

/** Blocks that hang in the air, their middle about (0, 0): a stair ('stair'), or one with a tree on it ('tree'). */
function stoneIsland(r, size, kind) {
  const [u, v, z] = size;
  if (kind === 'stair')
    return [0, 1, 2]
      .map((k) =>
        block(r, size, k * u, k * v - (2 - k) * z, 3 - k, ROCK[k], { carving: k ? -1 : 3, moss: k === 2 })
      )
      .join('');
  return `${block(r, size, 0, 0, 2, ROCK[0], { moss: true, carving: 0 })}<path d="M0 0V${fx(-z * 1.1)}" style="stroke:#5a4632;stroke-width:${fx(u * 0.14)}"/><circle cx="0" cy="${fx(-z * 1.5)}" r="${fx(u * 0.55)}" style="fill:#7f9159"/><circle cx="${fx(-u * 0.18)}" cy="${fx(-z * 1.64)}" r="${fx(u * 0.34)}" style="fill:#9bab70"/>`;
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
const fx = (n) => Math.round(n * 100) / 100;
/**
 * A <div> of a scene, as HTML (stone.css places it absolutely). `cls`: its classes;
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
/** One of a list, at random. */
const pick = (r, list) => list[Math.floor(r() * list.length)];
/** An SVG as big as the scene, drawn in its pixels. */
const screen = (inner, cls = 'stone-full') => `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;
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
// A win's clusters are laid out at this part of their full size and grown the
// rest of the way by their animation (--s), which quarters the memory each
// takes. They are small soft things, so it doesn't show.
const CLUSTER = 0.5;
/**
 * Many small things as ONE moving piece: `bits` are [x, y, size, paint],
 * measured from (cx, cy), where they are at full size; paint is a CSS image
 * that fills a bit's square (a gradient, say). The piece grows and turns
 * about (cx, cy). The bits are on a sheet inside the piece that moves, not on
 * the piece itself: the browser looks again at a moving piece's style every
 * frame, and a long list of bits is slow to look at.
 */
function cluster(cls, cx, cy, bits, vars = {}) {
  const k = CLUSTER;
  const x0 = Math.min(0, ...bits.map(([x, , s]) => x - s / 2));
  const y0 = Math.min(0, ...bits.map(([, y, s]) => y - s / 2));
  const x1 = Math.max(0, ...bits.map(([x, , s]) => x + s / 2));
  const y1 = Math.max(0, ...bits.map(([, y, s]) => y + s / 2));
  const sheet = bits
    .map(
      ([x, y, s, paint]) =>
        `${paint} ${fx((x - s / 2 - x0) * k)}px ${fx((y - s / 2 - y0) * k)}px / ${fx(s * k)}px ${fx(s * k)}px no-repeat`
    )
    .join(',');
  return el(
    `stone-cluster ${cls}`,
    {
      left: `${fx(cx + x0 * k)}px`,
      top: `${fx(cy + y0 * k)}px`,
      width: `${fx((x1 - x0) * k)}px`,
      height: `${fx((y1 - y0) * k)}px`,
      'transform-origin': `${fx(-x0 * k)}px ${fx(-y0 * k)}px`,
      '--s': fx(1 / k),
      ...vars,
    },
    `<i style="background:${sheet}"></i>`
  );
}
/**
 * A soft round dot of colour, for `cluster`: `core` (any CSS colour) in the middle, `rgb` ('r, g,
 * b') at the opacity `a` round that, gone at the edge.
 */
const dot = (core, rgb, a = 0.8) =>
  `radial-gradient(closest-side, ${core}, rgba(${rgb}, ${a}) 62%, transparent)`;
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
      'stone-lit',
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

/** An island of blocks in the air, `size` px across, seen through `view`. kind: 'tree' or 'stair'. */
const hanging = (size, kind, view) =>
  box(
    size,
    size,
    sprite('stone-hang', 0, 0, size, size, view, stoneIsland(seeded(5), [20, 11.54, 17.2], kind))
  );

/** Calls each(x, y) for every tile of a floor over a box of `w` x `h` px, u half the width of one. */
function tiles(w, h, u, each) {
  const v = u * 0.577;
  const half = Math.ceil(w / (2 * u)) + 1;
  for (let j = 0; j * v < h + v; j++)
    for (let i = -half; i <= half; i++) if (!((i + j) % 2)) each(w / 2 + i * u, j * v);
}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="stone ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper =
  'radial-gradient(ellipse 90% 60% at 50% 70%, rgba(242, 196, 109, 0.3), transparent 75%), linear-gradient(#3f3c38, #6a6053)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'tree-island', name: { en: 'Floating tree', es: 'Árbol flotante' }, draw: (s) => floatingTree(s) },
  { id: 'gate', name: { en: 'Gate of light', es: 'Portal de luz' }, draw: (s) => gate(s) },
  {
    id: 'ruin',
    name: { en: 'Old walls', es: 'Muros antiguos' },
    fills: true,
    wide: true,
    draw: (w, h) => ruin(w, h),
  },
  { id: 'spiral', name: { en: 'Spiral carving', es: 'Espiral tallada' }, draw: (s) => carvedBlock(s, 1) },
  { id: 'stair', name: { en: 'Floating stair', es: 'Escalera flotante' }, draw: (s) => floatingStair(s) },
  {
    id: 'mossy-block',
    name: { en: 'Mossy block', es: 'Bloque con musgo' },
    draw: (s) => stoneBlock(s, true),
  },
  { id: 'pool', name: { en: 'Pool', es: 'Estanque' }, fills: true, wide: true, draw: (w, h) => pool(w, h) },
  { id: 'waves', name: { en: 'Wave carving', es: 'Olas talladas' }, draw: (s) => carvedBlock(s, 4) },
  { id: 'arrow', name: { en: 'Arrow carving', es: 'Flecha tallada' }, draw: (s) => carvedBlock(s, 0) },
  {
    id: 'lit-floor',
    name: { en: 'Glowing floor', es: 'Suelo luminoso' },
    fills: true,
    draw: (w, h) => litFloor(w, h),
  },
  {
    id: 'triangle',
    name: { en: 'Triangle carving', es: 'Triángulo tallado' },
    draw: (s) => carvedBlock(s, 3),
  },
  { id: 'block', name: { en: 'Stone block', es: 'Bloque de piedra' }, draw: (s) => stoneBlock(s) },
  { id: 'grid', name: { en: 'Grid carving', es: 'Cuadrícula tallada' }, draw: (s) => carvedBlock(s, 2) },
];
