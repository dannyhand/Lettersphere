/*! Clay, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A little world made of modelling clay: a rainbow rolled in coils, a sun,
// clouds, trees, flowers and a snail, all moving a step at a time like a
// stop-motion film. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and clay.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="clay.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, clayFlowerAt } from './clay.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = clayFlowerAt(180); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, snail, rainbow, sun, cloud, clayFlowerAt,
// tree, cactusAt, flowerBed, hills, hoppingBalls, coilOfClay, fingerprint.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(16), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="clay clay-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Clay: a little world made of modelling clay: a rainbow rolled in coils, a
 * sun, clouds, hills with trees and cactuses on them, flowers in front and a
 * snail going past, all moving a step at a time like a stop-motion film.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const C = CLAY;
  let h = CLAY_PAINT + el('clay-glow', { background: 'linear-gradient(#4b3734, #5f4843 45%, #7a5a50)' });
  // the rainbow, rolled in coils, standing behind the hills, with thumbprints on the wall behind
  const [cx, cy] = wide ? [W * 0.5, H * 1.02] : [W * 0.5, H * 0.79];
  // (in a window about as wide as it's tall, it leaves room for the sun)
  const w = wide ? H * 0.075 : Math.min(W * 0.066, H * 0.052);
  const R0 = wide ? H * 0.52 : Math.min(W * 0.42, H * 0.36);
  let back = '';
  for (let i = 0; i < 11; i++)
    back += thumb(r() * W, r() * H * 0.5, M * between(r, 0.045, 0.065), between(r, -50, 50));
  back += clayRainbow(cx, cy, R0, w, H * 1.05);
  layout.clay = { cx, cy, R: R0 + w * 5.1 };
  h += screen(back);
  // the sun, turning
  const [sx, sy, sr] = wide ? [W * 0.92, H * 0.18, M * 0.1] : [W * 0.17, H * 0.105, M * 0.105];
  const S = sr * 2.05;
  h += sprite(
    'clay-stepspin',
    sx - S,
    sy - S,
    S * 2,
    S * 2,
    `${fx(-S)} ${fx(-S)} ${fx(S * 2)} ${fx(S * 2)}`,
    claySun(sr)
  );
  // clouds: [x, y, size, colour]
  const clouds = wide
    ? [
        [0.12, 0.26, 0.13, C.cream],
        [0.3, 0.14, 0.09, C.cream],
        [0.67, 0.13, 0.1, '#f3cdb8'],
      ]
    : [
        [0.86, 0.17, 0.13, C.cream],
        [0.62, 0.05, 0.085, '#f3cdb8'],
        [0.1, 0.505, 0.1, C.cream],
      ];
  for (const [x, y, s, c] of clouds) {
    const q = M * s;
    h += sprite(
      'clay-float clay-steps',
      W * x - q * 1.1,
      H * y - q * 0.7,
      q * 2.2,
      q * 1.4,
      `${fx(-q * 1.1)} ${fx(-q * 0.7)} ${fx(q * 2.2)} ${fx(q * 1.4)}`,
      clayCloud(q, c),
      {
        '--dx': `${fx(M * between(r, 0.08, 0.13))}px`,
        '--dy': `${fx(-M * 0.012)}px`,
        '--n': 18,
        ...timing(r, 7, 10),
      }
    );
  }
  /**
   * One of the hills, a slab of clay: where its top is (px), how high its lumps are (of M), how
   * many, where in a wave they start, and its colour.
   */
  const slab = (base, amp, n, ph, c) => claySlab(W, H, base, M * amp, n, ph, c, M * 0.012);
  h += strip(W, H, slab(H * 0.845, 0.055, 4, 0.6, C.teal), H * 0.845 - M * 0.08);
  // trees, rocking on the spot, with cactuses between them (below): the same few again and again, side by
  // side, as often as they fit
  const spots = Math.max(1, Math.round(W / M));
  const part = W / spots;
  /** Where the top of that hill is, `x` px from the left. */
  const hill = (x) => H * 0.845 + M * 0.055 * Math.sin((x / W) * 4 * 1.9 + 0.6);
  // a tree or a flower standing at (x, y), rocking `turn` degrees; box: how
  // far its drawing reaches: [left, up, right, down], in parts of s
  const rock = (x, y, s, box, inner, turn) => {
    const [l, u, rt, d] = box.map((k) => k * s);
    return sprite(
      'clay-rock',
      x - l,
      y - u,
      l + rt,
      u + d,
      `${fx(-l)} ${fx(-u)} ${fx(l + rt)} ${fx(u + d)}`,
      inner,
      {
        'transform-origin': `${fx(l)}px ${fx(u)}px`,
        '--turn': deg(turn),
        '--d': `${fx(pick(r, [0.9, 1.2, 1.5]))}s`,
        '--delay': `${fx(-r() * 2)}s`,
      }
    );
  };
  for (let k = 0; k < spots; k++) {
    // [where it stands (of its part of the window), size, colour]; the first one further from the edge
    // when there are others next to it
    for (const [at, s, c] of [
      [k ? 0.32 : 0.07, 0.2, C.coral],
      [0.92, 0.23, C.rose],
      [0.79, 0.14, C.sand],
    ]) {
      const q = M * s;
      const x = part * (k + at);
      h += rock(x, hill(x) + M * 0.006, q, [0.5, 1.2, 0.5, 0.1], clayTree(q, c), 1.6);
    }
  }
  let front = slab(H * 0.915, 0.04, 5, 2.4, C.terra);
  // (fingerprints on that slab, half under the next one)
  for (let i = 0; i < 6; i++)
    front += thumb(r() * W, H * between(r, 0.95, 0.965), M * 0.045, between(r, -60, 60));
  for (let k = 0; k < spots; k++)
    front += cactus(part * (k + 0.2), H * 0.925, M * 0.13) + cactus(part * (k + 0.6), H * 0.92, M * 0.09);
  front += slab(H * 0.965, 0.022, 6, 0.9, C.sand);
  h += strip(W, H, front, H * 0.915 - M * 0.18);
  for (let i = 0; i < Math.round((W / M) * 8); i++) {
    const s = M * between(r, 0.09, 0.13);
    h += rock(
      M * 0.125 * (i + between(r, 0.25, 0.75)),
      H * 0.99 + M * between(r, -0.015, 0.015),
      s,
      [0.45, 1.3, 0.45, 0.06],
      clayFlower(s, pick(r, [C.coral, C.cream, C.mint, C.rose])),
      5
    );
  }
  // a snail crawling along the sand, in front of the flowers
  const q = M * 0.085;
  h += sprite(
    'clay-crawl',
    -q * 1.4,
    H * 0.994 - q,
    q * 1.6,
    q * 1.2,
    `${fx(-q * 0.8)} ${fx(-q)} ${fx(q * 1.6)} ${fx(q * 1.2)}`,
    claySnail(q),
    { '--to': `${fx(W + q * 3)}px` }
  );
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. Great clay flowers
 * pop up out of the ground, and balls of clay burst out all along the rainbow.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.clay-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 3);
  const layer = document.createElement('div');
  layer.className = 'clay-win';
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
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
 * Win: great clay flowers pop up out of the ground, and balls of clay burst out
 * all along the rainbow, a step at a time.
 */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  const C = CLAY;
  const { cx, cy, R } = layout.clay;
  const cols = [C.coral, C.cream, C.mint, C.rose, C.sand];
  let h = '';
  const n = 14;
  for (let i = 0; i < n; i++) {
    const [x, y] = go(cx, cy, -84 + (168 * i) / (n - 1), R + M * between(r, 0, 0.09));
    const s = M * between(r, 0.05, 0.085);
    const [dx, dy] = go(0, 0, -84 + (168 * i) / (n - 1), M * between(r, 0.08, 0.2));
    h += sprite(
      'clay-burst',
      x - s,
      y - s,
      s * 2,
      s * 2,
      `${fx(-s)} ${fx(-s)} ${fx(s * 2)} ${fx(s * 2)}`,
      ball(0, 0, s * 0.8, cols[i % 5]),
      {
        '--dx': `${fx(dx)}px`,
        '--dy': `${fx(dy)}px`,
        '--t': `${fx(0.1 + i * 0.12)}s`,
      }
    );
  }
  const m = Math.max(5, Math.min(9, Math.round((W / M) * 5)));
  for (let i = 0; i < m; i++) {
    const s = M * between(r, 0.3, 0.46);
    const x = (W * (i + between(r, 0.3, 0.7))) / m;
    h += sprite(
      'clay-pop',
      x - s * 0.45,
      H * 1.01 - s * 1.3,
      s * 0.9,
      s * 1.36,
      `${fx(-s * 0.45)} ${fx(-s * 1.3)} ${fx(s * 0.9)} ${fx(s * 1.36)}`,
      clayFlower(s, cols[(i * 2) % 5]),
      {
        '--t': `${fx(0.15 + ((i * 3) % m) * 0.16)}s`,
      }
    );
  }
  return h;
}

// ---------------- one thing at a time ----------------

/** The snail, `size` px across, crawling on the spot. */
export const snail = (size) =>
  box(size, size, CLAY_PAINT + sprite('clay-inch', 0, 0, size, size, '-9.4 -14.5 20 20', claySnail(12)));

/** A rainbow rolled in coils, `size` px across. */
export const rainbow = (size) =>
  box(
    size,
    size,
    CLAY_PAINT + screen(clayRainbow(size / 2, size * 0.62, size * 0.13, size * 0.066, size * 0.78))
  );

/** The sun, `size` px across, turning a step at a time. */
export const sun = (size) =>
  box(size, size, CLAY_PAINT + sprite('clay-stepspin', 0, 0, size, size, '-20 -20 40 40', claySun(10.4)));

/** A cloud, `size` px across, drifting to and fro. */
export const cloud = (size, colour = CLAY.cream) =>
  box(
    size,
    size,
    CLAY_PAINT + sprite('clay-drift', 0, 0, size, size, '-10.2 -10.2 20.4 20.4', clayCloud(9.6, colour))
  );

/** A flower, `size` px tall, rocking. colour: its petals. */
export const clayFlowerAt = (size, colour = CLAY.coral) =>
  box(size, size, CLAY_PAINT + rocking(size, clayFlower(size * 0.78, colour), 4, 1.2));

/** A tree, `size` px tall, rocking. colour: its leaves. */
export const tree = (size, colour = CLAY.coral) =>
  box(size, size, CLAY_PAINT + rocking(size, clayTree(size * 0.82, colour), 1.6, 1.5));

/** A cactus in flower, `size` px tall. */
export const cactusAt = (size) =>
  box(size, size, CLAY_PAINT + screen(cactus(size * 0.5, size * 0.94, size * 0.7)));

/** Flowers in a row, rocking, along the bottom of a box of `w` x `h` px. */
export function flowerBed(w, h) {
  const r = seeded(4);
  const foot = h * (h > w ? 0.84 : 0.95); // the ground
  const tall = Math.min(h * 0.72, w * 0.72);
  const n = Math.max(3, Math.round(w / (tall * 0.52)));
  let out = '';
  for (let i = 0; i < n; i++) {
    const s = tall * between(r, 0.72, 1);
    const wide = s * 0.9;
    out += sprite(
      'clay-rock',
      (w * (i + between(r, 0.35, 0.65))) / n - wide / 2,
      foot + h * 0.05 - s * 1.18,
      wide,
      s * 1.26,
      `${fx(-wide / 2)} ${fx(-s * 1.2)} ${fx(wide)} ${fx(s * 1.26)}`,
      clayFlower(s, [CLAY.coral, CLAY.cream, CLAY.mint, CLAY.rose][i % 4]),
      {
        'transform-origin': '50% 96%',
        '--turn': '5deg',
        '--d': `${fx(pick(r, [0.9, 1.2, 1.5]))}s`,
        '--delay': `${fx(-r() * 2)}s`,
      }
    );
  }
  return box(
    w,
    h,
    CLAY_PAINT + out + screen(claySlab(w, h, foot, Math.min(w, h) * 0.015, 5, 0.9, CLAY.sand, 3)),
    'clay-cut'
  );
}

/** Hills of clay with cacti and trees on them, filling a box of `w` x `h` px. */
export function hills(w, h) {
  const m = Math.min(w, h);
  const y = h > w ? h * 0.52 : 0; // (a tall box has more sky)
  /** So much of the way from the horizon to the bottom. */
  const at = (k) => y + (h - y) * k;
  const u = Math.min(m * 0.42, (h - y) * 0.42);
  return box(
    w,
    h,
    CLAY_PAINT +
      screen(
        claySlab(w, h, at(0.52), u * 0.2, 4, 0.6, CLAY.teal, m * 0.02) +
          put(clayTree(u, CLAY.coral), w * 0.17, at(0.66), 1) +
          put(clayTree(u * 1.15, CLAY.rose), w * 0.86, at(0.62), 1) +
          claySlab(w, h, at(0.76), u * 0.14, 5, 2.4, CLAY.terra, m * 0.02) +
          cactus(w * 0.4, at(0.84), u * 0.62) +
          cactus(w * 0.68, at(0.83), u * 0.42) +
          claySlab(w, h, at(0.93), u * 0.08, 6, 0.9, CLAY.sand, m * 0.02)
      ),
    'clay-cut'
  );
}

/** Balls of clay hopping up and down, a step at a time, in a box of `w` x `h` px. */
export function hoppingBalls(w, h) {
  const r = seeded(2);
  const m = Math.min(w, h);
  const cols = [CLAY.coral, CLAY.cream, CLAY.mint, CLAY.rose, CLAY.sand, CLAY.teal];
  const foot = h * (h > w ? 0.84 : 0.94); // the ground
  const n = Math.max(4, Math.round(w / (m * 0.3)));
  let out = '';
  for (let i = 0; i < n; i++) {
    const s = Math.min(m * 0.11, w / n / 2.4) * between(r, 0.85, 1.1);
    out += sprite(
      'clay-hop',
      (w * (i + 0.5)) / n - s * 1.3,
      foot - s * 2.4,
      s * 2.6,
      s * 2.6,
      `${fx(-s * 1.3)} ${fx(-s * 1.4)} ${fx(s * 2.6)} ${fx(s * 2.6)}`,
      ball(0, 0, s, cols[i % 6]),
      {
        '--up': `${fx(-m * between(r, 0.4, 0.62) * (h > w ? 1.7 : 1))}px`,
        '--delay': `${fx(-(i * 0.618 * 1.4) % 1.4)}s`,
      }
    );
  }
  return box(w, h, CLAY_PAINT + screen(claySlab(w, h, foot, 0, 4, 0, CLAY.brown, 3)) + out, 'clay-cut');
}

/** A coil of clay wound up, `size` px across. */
export function coilOfClay(size, colour = CLAY.mint) {
  let d = '';
  for (let k = 0; k <= 128; k++) {
    const [x, y] = go(size * 0.5, size * 0.5, k * 9, size * (0.03 + 0.0029 * k));
    d += `${k ? 'L' : 'M'}${fx(x)} ${fx(y)}`;
  }
  return box(size, size, CLAY_PAINT + screen(coil(d, size * 0.088, colour)));
}

/** A fingerprint pressed into the clay, `size` px across. */
export const fingerprint = (size) =>
  box(size, size, screen(`<g class="clay-print">${thumb(size / 2, size * 0.48, size * 0.5, 12)}</g>`));

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

const UNDER = '#2b1512';

const CLAY = {
  terra: '#c8694c',
  coral: '#ff9d82',
  cream: '#f6dcc3',
  mint: '#8fd3c7',
  rose: '#d98a94',
  brown: '#7c5148',
  sand: '#e3a873',
  teal: '#4f9c92',
  leaf: '#6fb39f',
};

/**
 * A piece of modelling clay in the shape `d`: a soft shadow under it, light
 * along its upper left and shade along its lower right. t: how thick it looks.
 */
const lump = (d, colour, t = 3) =>
  `<path d="${d}" transform="translate(${fx(t * 0.7)} ${fx(t * 1.1)})" style="fill:${UNDER};fill-opacity:.32"/>` +
  `<path d="${d}" style="fill:${colour};stroke:${mix(colour, UNDER, 0.28)};stroke-width:${fx(t * 0.8)};stroke-linejoin:round"/>` +
  `<path d="${d}" transform="translate(${fx(-t * 0.16)} ${fx(-t * 0.2)})" style="fill:${colour}"/><path d="${d}" style="fill:url(#clay-clay)"/>`;

/** A ball of clay pressed a little flat. */
const ball = (x, y, R, colour) => lump(`${ring(x, y, R)}Z`, colour, R * 0.16);

/**
 * A rolled coil of clay along the path `d`, w thick: its shadow, side, body,
 * the light along its top, and the dents left by the fingers that rolled it.
 */
function coil(d, w, colour) {
  // the same line again: its colour, width, strength, how far it's shifted, and its dashes (none: a
  // whole line)
  const line = (c, k, o = 1, dx = 0, dy = 0, dash = '') =>
    `<path d="${d}" transform="translate(${fx(dx)} ${fx(dy)})" style="fill:none;stroke:${c};stroke-opacity:${o};stroke-width:${fx(k)};stroke-linecap:round;stroke-linejoin:round${dash && `;stroke-dasharray:${dash}`}"/>`;
  return (
    line(UNDER, w, 0.34, w * 0.1, w * 0.16) +
    line(mix(colour, UNDER, 0.26), w) +
    line(colour, w * 0.82, 1, -w * 0.05, -w * 0.06) +
    line(
      mix(colour, '#ffffff', 0.35),
      w * 0.2,
      0.75,
      -w * 0.17,
      -w * 0.2,
      [1.7, 0.8, 0.5, 0.7].map((k) => fx(w * k)).join(' ')
    ) +
    line(UNDER, w * 0.5, 0.1, w * 0.1, w * 0.1, `${fx(w * 0.2)} ${fx(w * 1.3)}`)
  );
}

/** A fingerprint pressed into the clay at (x, y), s across, turned `a` degrees. */
const thumb = (x, y, s, a) =>
  `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(a)}) scale(${fx(s / 20)})" style="fill:none;stroke:#fff;stroke-opacity:.11;stroke-width:1.3">${[
    3, 6, 9, 12, 15,
  ]
    .map(
      (k) =>
        `<path d="M${fx(-k * 0.72)} ${fx(k * 0.9)}V${fx(-k * 0.2)}A${fx(k * 0.72)} ${fx(k * 0.9)} 0 0 1 ${fx(k * 0.72)} ${fx(-k * 0.2)}V${k}"/>`
    )
    .join('')}</g>`;

/** A clay flower standing on (0, 0), s tall: a coil for its stem, five balls for petals. */
function clayFlower(s, c) {
  let h = coil(`M0 0q${fx(s * 0.08)} ${fx(-s * 0.4)} 0 ${fx(-s * 0.8)}`, s * 0.09, '#5fa58f');
  for (const a of [0, 72, 144, 216, 288]) h += ball(...go(0, -s * 0.86, a, s * 0.2), s * 0.15, c);
  return h + ball(0, -s * 0.86, s * 0.12, '#ffd08a');
}

// The light on every piece of clay: brighter at its upper left, darker at its lower right.
const CLAY_PAINT = defs(
  lin(
    'clay-clay',
    [
      [0, '#ffffff', 0.26],
      [0.42, '#ffffff', 0],
      [0.62, UNDER, 0],
      [1, UNDER, 0.24],
    ],
    [0.1, 0, 0.75, 1]
  )
);

/** Clay's sun about (0, 0), sr from its middle to its edge: a flat ball with a coil wound on it and pegs all round. */
function claySun(sr) {
  let sun = '';
  for (let i = 0; i < 12; i++) {
    const [x0, y0] = go(0, 0, i * 30, sr * 1.28);
    const [x1, y1] = go(0, 0, i * 30, sr * (i % 2 ? 1.62 : 1.8));
    sun += coil(`M${fx(x0)} ${fx(y0)}L${fx(x1)} ${fx(y1)}`, sr * 0.2, CLAY.sand);
  }
  let spiral = '';
  for (let k = 0; k <= 120; k++) {
    const [x, y] = go(0, 0, k * 8.5, sr * 0.0065 * k);
    spiral += `${k ? 'L' : 'M'}${fx(x)} ${fx(y)}`;
  }
  return `${sun}${ball(0, 0, sr, '#ffb98f')}<path d="${spiral}" transform="translate(0 ${fx(sr * 0.03)})" style="fill:none;stroke:${UNDER};stroke-opacity:.2;stroke-width:${fx(sr * 0.1)};stroke-linecap:round;stroke-linejoin:round"/><path d="${spiral}" style="fill:none;stroke:#ffd9bd;stroke-opacity:.75;stroke-width:${fx(sr * 0.06)};stroke-linecap:round;stroke-linejoin:round"/>`;
}

/** A clay cloud about (0, 0), q wide: balls pressed together. */
const clayCloud = (q, c) =>
  [
    [-0.62, 0.06, 0.34],
    [0.6, 0.08, 0.32],
    [-0.2, -0.14, 0.44],
    [0.26, -0.06, 0.4],
    [0, 0.16, 0.36],
  ]
    .map(([a, b, k]) => ball(a * q, b * q, k * q, c))
    .join('');

/** A clay tree standing on (0, 0), q tall: balls on a peg. */
const clayTree = (q, c) =>
  coil(`M0 0V${fx(-q * 0.6)}`, q * 0.13, CLAY.brown) +
  ball(0, -q * 0.82, q * 0.32, c) +
  ball(-q * 0.2, -q * 0.62, q * 0.2, c) +
  ball(q * 0.22, -q * 0.64, q * 0.19, c);

/** A clay cactus standing on (x, y), s tall: coils with arms, and a flower on top. */
const cactus = (x, y, s) =>
  coil(`M${fx(x)} ${fx(y)}V${fx(y - s)}`, s * 0.24, CLAY.leaf) +
  coil(`M${fx(x - s * 0.06)} ${fx(y - s * 0.42)}h${fx(-s * 0.22)}v${fx(-s * 0.24)}`, s * 0.15, CLAY.leaf) +
  coil(`M${fx(x + s * 0.06)} ${fx(y - s * 0.32)}h${fx(s * 0.22)}v${fx(-s * 0.3)}`, s * 0.15, CLAY.leaf) +
  ball(x, y - s * 1.14, s * 0.09, CLAY.rose);

/** A clay snail crawling to the right on (0, 0), q long. */
function claySnail(q) {
  let shell = '';
  for (let k = 0; k <= 80; k++) {
    const [x, y] = go(q * 0.05, -q * 0.42, k * 11, q * 0.00375 * k);
    shell += `${k ? 'L' : 'M'}${fx(x)} ${fx(y)}`;
  }
  return (
    coil(
      `M${fx(-q * 0.5)} ${fx(-q * 0.08)}H${fx(q * 0.5)}Q${fx(q * 0.62)} ${fx(-q * 0.12)} ${fx(q * 0.6)} ${fx(-q * 0.42)}`,
      q * 0.17,
      CLAY.cream
    ) +
    coil(`M${fx(q * 0.54)} ${fx(-q * 0.48)}l${fx(-q * 0.03)} ${fx(-q * 0.2)}`, q * 0.05, CLAY.cream) +
    coil(`M${fx(q * 0.62)} ${fx(-q * 0.48)}l${fx(q * 0.1)} ${fx(-q * 0.2)}`, q * 0.05, CLAY.cream) +
    ball(q * 0.05, -q * 0.42, q * 0.36, CLAY.rose) +
    `<path d="${shell}" style="fill:none;stroke:#fbe3d8;stroke-opacity:.8;stroke-width:${fx(q * 0.06)};stroke-linecap:round"/><circle cx="${fx(q * 0.66)}" cy="${fx(-q * 0.4)}" r="${fx(q * 0.035)}" style="fill:${UNDER}"/>`
  );
}

/** A slab of clay across a picture W x H px, from about `base` down: n lumps along its top, amp high. t: how thick it looks. */
function claySlab(W, H, base, amp, n, ph, c, t) {
  const pts = Array.from({ length: n + 1 }, (_, i) => [(W * i) / n, base + amp * Math.sin(i * 1.9 + ph)]);
  return lump(
    `${lumps([[-W * 0.1, pts[0][1]], ...pts, [W * 1.1, pts[n][1]]])}V${fx(H * 1.1)}H${fx(-W * 0.1)}Z`,
    c,
    t
  );
}

/** A rainbow rolled in coils w thick: arches about (cx, cy), the first R0 out, their ends going down to `foot`. */
const clayRainbow = (cx, cy, R0, w, foot) =>
  [CLAY.mint, CLAY.cream, CLAY.rose, CLAY.coral, CLAY.terra]
    .map((c, i) => {
      const R = R0 + w * 1.02 * (i + 0.5);
      return coil(
        `M${fx(cx - R)} ${fx(foot)}V${fx(cy)}A${fx(R)} ${fx(R)} 0 0 1 ${fx(cx + R)} ${fx(cy)}V${fx(foot)}`,
        w,
        c
      );
    })
    .join('');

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
 * A <div> of a scene, as HTML (clay.css places it absolutely). `cls`: its classes;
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
const screen = (inner, cls = 'clay-full') => `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;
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
/** A circle as path commands, so many can share one <path>. */
const ring = (x, y, q) =>
  `M${fx(x - q)} ${fx(y)}a${fx(q)} ${fx(q)} 0 1 1 ${fx(q * 2)} 0a${fx(q)} ${fx(q)} 0 1 1 ${fx(-q * 2)} 0`;
/** An SVG in the scene's own pixels, but only its part from `top` down to `bottom`: the phone needn't keep a picture of the rest. */
const strip = (W, H, inner, top, bottom = H) => {
  const y = Math.max(0, Math.floor(top));
  const h = Math.ceil(bottom) - y;
  return `<svg style="position:absolute;left:0;top:${y}px;width:100%;height:${h}px" viewBox="0 ${y} ${fx(W)} ${h}" preserveAspectRatio="none">${inner}</svg>`;
};
/** A point `d` away from (x, y) in direction `a` (degrees, 0 is up, clockwise). */
const go = (x, y, a, d) => [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];

/** Something standing on (0, 0) and rocking a step at a time, in the middle of a box `size` px across. */
const rocking = (size, inner, turn, secs) =>
  sprite(
    'clay-rock',
    0,
    0,
    size,
    size,
    `${fx(-size / 2)} ${fx(-size * 0.94)} ${fx(size)} ${fx(size)}`,
    inner,
    {
      'transform-origin': '50% 94%',
      '--turn': deg(turn),
      '--d': `${secs}s`,
      '--delay': '0s',
    }
  );

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="clay ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#5a433e, #7a5a50)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'flower', name: { en: 'Flower', es: 'Flor' }, draw: (s) => clayFlowerAt(s) },
  { id: 'snail', name: { en: 'Snail', es: 'Caracol' }, draw: (s) => snail(s) },
  { id: 'hills', name: { en: 'Hills', es: 'Colinas' }, fills: true, wide: true, draw: (w, h) => hills(w, h) },
  { id: 'rainbow', name: { en: 'Rainbow', es: 'Arcoíris' }, draw: (s) => rainbow(s) },
  { id: 'sun', name: { en: 'Sun', es: 'Sol' }, draw: (s) => sun(s) },
  { id: 'cloud', name: { en: 'Cloud', es: 'Nube' }, draw: (s) => cloud(s) },
  {
    id: 'flowers',
    name: { en: 'Row of flowers', es: 'Hilera de flores' },
    fills: true,
    wide: true,
    draw: (w, h) => flowerBed(w, h),
  },
  { id: 'tree', name: { en: 'Tree', es: 'Árbol' }, draw: (s) => tree(s) },
  { id: 'cactus', name: { en: 'Cactus', es: 'Cactus' }, draw: (s) => cactusAt(s) },
  {
    id: 'mint-flower',
    name: { en: 'Mint flower', es: 'Flor menta' },
    draw: (s) => clayFlowerAt(s, CLAY.mint),
  },
  {
    id: 'balls',
    name: { en: 'Hopping balls', es: 'Bolas saltarinas' },
    fills: true,
    draw: (w, h) => hoppingBalls(w, h),
  },
  { id: 'pink-tree', name: { en: 'Pink tree', es: 'Árbol rosa' }, draw: (s) => tree(s, CLAY.rose) },
  { id: 'coil', name: { en: 'Coil of clay', es: 'Rollo de arcilla' }, draw: (s) => coilOfClay(s) },
  {
    id: 'cream-flower',
    name: { en: 'Cream flower', es: 'Flor crema' },
    draw: (s) => clayFlowerAt(s, CLAY.cream),
  },
  { id: 'fingerprint', name: { en: 'Fingerprint', es: 'Huella dactilar' }, draw: (s) => fingerprint(s) },
];
