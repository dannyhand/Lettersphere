// Backgrounds and win effects for five token themes: Glacier, Sunflower,
// Storm, Lantern and Temple. Same rules as the other background files
// (js/backgrounds.js explains them): only transform and opacity animate, and
// layouts come from a seeded random generator, so a theme always looks the
// same. Styles: css/backgrounds-grand.css (classes start with bd-).
//
// Each theme here is a design function (`name(r)`, r: the theme's seeded
// random numbers) returning the background's HTML, and a win effect
// (`nameWin(r, W, H)`: W and H the window in px) returning the extra layer's
// HTML. They're exported at the bottom and joined to the rest in
// js/backgrounds.js.

import {
  fx,
  el,
  between,
  deg,
  pick,
  screen,
  put,
  sprite,
  cluster,
  dot,
  mix,
  timing,
  view,
  strip,
  band,
  land,
  go,
  lin,
  rad,
  defs,
  poly,
  ring,
  oval,
  rainSheet,
  stays,
} from './bg-kit.js';
import { drifter } from './backgrounds-extra.js';

// Where things the win effects start from were drawn (set by the designs:
// a win only plays over its own theme's background, so the design ran first).
const layout = {};

/** A number cut to one decimal: enough for small shapes there are hundreds of, and half the text. */
const tenth = (n) => Math.round(n * 10) / 10;

// ======================================================================
// Glacier
// ======================================================================
/**
 * Cut ice: `rows` are lines of points ([x, y]...), top to bottom; each line is
 * joined to the next with triangles. shade(x, y): the colour of the facet
 * whose middle is there.
 */
function facets(rows, shade) {
  let s = '';
  for (let j = 0; j < rows.length - 1; j++) {
    const [A, B] = [rows[j], rows[j + 1]];
    let a = 0;
    let b = 0;
    while (a < A.length - 1 || b < B.length - 1) {
      // step along whichever line is behind
      const upper = b >= B.length - 1 || (a < A.length - 1 && (a + 1) / A.length <= (b + 1) / B.length);
      const tri = upper ? [A[a], A[a + 1], B[b]] : [A[a], B[b + 1], B[b]];
      if (upper) a++;
      else b++;
      const c = shade((tri[0][0] + tri[1][0] + tri[2][0]) / 3, (tri[0][1] + tri[1][1] + tri[2][1]) / 3);
      s += poly(tri, `fill:${c};stroke:${c};stroke-width:.7`); // (a thin edge, so no gap shows between two)
    }
  }
  return s;
}
// An emperor penguin standing on (0, 0), 40 tall.
const PENGUIN =
  '<path d="M-10 -25C-15.500 -19 -17.500 -11 -15.500 -5C-12.500 -8 -10.500 -15 -8.500 -22ZM10 -25C15.500 -19 17.500 -11 15.500 -5C12.500 -8 10.500 -15 8.500 -22Z" style="fill:#1a2a42"/><path d="M0 -40C8.500 -40 11.500 -33.500 10.500 -26.500C15 -18 15 -6 8.500 0H-8.500C-15 -6 -15 -18 -10.500 -26.500C-11.500 -33.500 -8.500 -40 0 -40Z" style="fill:#22354f"/><path d="M0 -27C8 -27 10 -14 6 -2H-6C-10 -14 -8 -27 0 -27Z" style="fill:#fff"/><path d="M0 -27C4.500 -27 7 -23 7.600 -18C3 -15.500 -3 -15.500 -7.600 -18C-7 -23 -4.500 -27 0 -27Z" style="fill:#ffe49a;fill-opacity:.75"/><path d="M-9.800 -31C-6 -31.500 -5 -28 -6.500 -24.500C-9 -25 -10.300 -28 -9.800 -31ZM9.800 -31C6 -31.500 5 -28 6.500 -24.500C9 -25 10.300 -28 9.800 -31Z" style="fill:#ffb938"/><path d="M1 -34.500L10 -32.200L1 -30.500Z" style="fill:#ffb020"/><circle cx="-1.200" cy="-34.600" r="1.300" style="fill:#fff"/><path d="M-9 0h7v2.6h-8ZM2 0h7l1 2.6H2Z" style="fill:#ffb020"/>';
// Its chick, in grey down, 21 tall.
const CHICK =
  '<path d="M0 -21C6.500 -21 8.500 -16 7.800 -12C11 -7.500 10 -1 6 0H-6C-10 -1 -11 -7.500 -7.800 -12C-8.500 -16 -6.500 -21 0 -21Z" style="fill:#a9b7c8"/><ellipse cy="-6.200" rx="5.200" ry="5.600" style="fill:#d3dce6"/><path d="M-8.400 -10.500C-11.500 -8 -12 -4.500 -10.600 -2.500C-9 -4 -8 -7 -7.400 -9.500ZM8.400 -10.500C11.500 -8 12 -4.500 10.600 -2.500C9 -4 8 -7 7.400 -9.500Z" style="fill:#93a4b8"/><path d="M0 -21C6.500 -21 8.300 -16.500 7.600 -13C3 -11 -3 -11 -7.600 -13C-8.300 -16.500 -6.500 -21 0 -21Z" style="fill:#2b3b54"/><path d="M-3 -18.600C-5.500 -18.600 -6.300 -15.500 -5.600 -13.500C-4 -12.300 -1 -12 0 -12.200C1 -12 4 -12.300 5.600 -13.500C6.300 -15.500 5.500 -18.600 3 -18.600C1.500 -18.600 .6 -17.600 0 -16.600C-.6 -17.600 -1.500 -18.600 -3 -18.600Z" style="fill:#fff"/><circle cx="-2.800" cy="-15.600" r=".95" style="fill:#1a2a42"/><circle cx="2.800" cy="-15.600" r=".95" style="fill:#1a2a42"/><path d="M-1.200 -14.800H1.200L0 -12.600Z" style="fill:#3b4558"/><path d="M-6 0h5v1.800h-5.600ZM1 0h5l.6 1.800H1Z" style="fill:#5a667a"/>';
// A penguin under water, "flying" to the right, 55 long.
const DIVER =
  '<path d="M-17 -1L-26 -5L-23 1L-26 5L-16 3Z" style="fill:#ffb020"/><path d="M23 -1C21 -5.500 15 -7.500 10 -6.500C0 -9.500 -12 -7 -20 0C-12 7.500 2 9 11 5C16 5.500 20 3.500 23 -1Z" style="fill:#22354f"/><path d="M12 5C2 9 -12 7.500 -19 .5C-10 3 2 2.500 11 -.5C13 1.500 13.500 3.500 12 5Z" style="fill:#fff"/><path d="M12 -2.500C15 -2 15.500 1 13.500 3.500C11.500 2.500 10.500 -.5 12 -2.500Z" style="fill:#ffb938"/><path d="M21.500 -2.800L29 -.6L21.500 .8Z" style="fill:#ffb020"/><circle cx="17.800" cy="-3" r="1.100" style="fill:#fff"/><path d="M5 -1C0 -2 -8 4 -12 13C-5 11 4 6 8 1Z" style="fill:#1a2a42"/>';
// The bubbles behind it, back to -120.
const WAKE = `<path d="${[
  [-31, -2, 2.4],
  [-36, 4, 1.6],
  [-42, -4, 2.1],
  [-48, 2, 2.8],
  [-57, -3, 1.7],
  [-63, 4, 2.2],
  [-73, 0, 1.6],
  [-82, -4, 2],
  [-92, 3, 1.4],
  [-104, -1, 1.7],
  [-116, 2, 1.2],
]
  .map(([x, y, q]) => ring(x, y, q))
  .join('')}" style="fill:#fff;fill-opacity:.55"/>`;

// A humpback whale swimming to the right, 218 long with its tail (two parts, so that each can move), and her fin.
const WHALE_TAIL =
  '<path d="M-52 -8C-64 -7 -78 -3.500 -90 -3C-95 -11 -104 -19 -119 -22C-118 -13 -111 -4 -101 0C-108 5 -114 13 -114 22C-102 20 -93 12 -89 4C-78 6 -64 11.500 -52 13A10.500 10.500 0 0 0 -52 -8Z" style="fill:#41658f"/><path d="M-90 -3C-95 -11 -104 -19 -119 -22C-112 -15 -104 -7 -96 -1ZM-89 4C-93 12 -102 20 -114 22C-106 17 -99 10 -95 3Z" style="fill:#5c82ad"/>';
const WHALE =
  '<path d="M-52 -8C-44 -10.500 -36 -13 -27 -15.500C-25 -20 -21 -23.500 -16 -23C-17 -20 -15 -18 -10 -18C12 -23 38 -24 60 -17C76 -12 90 -6 99 1.500C100 4 98 5.500 95 6C88 14 64 25 38 25C8 25 -28 18.500 -52 13A10.500 10.500 0 0 1 -52 -8Z" style="fill:#41658f"/><path d="M-10 -18C12 -23 38 -24 60 -17C76 -12 88 -6.500 96 -.5C78 -6 60 -10 38 -11C16 -12 -10 -9 -34 -13C-30 -14.500 -18 -17 -10 -18Z" style="fill:#5c82ad"/><path d="M95 6C88 14 64 25 38 25C16 25 -12 20.500 -34 15.500C-16 17 2 15.500 18 13.500C34 11.500 48 13 60 9.500C74 6 84 6 95 6Z" style="fill:#e4eef7"/><path d="M91 9C78 13 58 17 28 16.500M84 13C70 18 50 21 24 20M74 17.500C60 21.500 44 23.500 22 23" style="fill:none;stroke:#a9c1da;stroke-width:1.100;stroke-linecap:round"/><path d="M97 4.500C84 5.500 74 5.500 64 9.500C60 11 57.500 9 56 5.500" style="fill:none;stroke:#274566;stroke-width:1.300;stroke-linecap:round"/><ellipse cx="55" cy="1.500" rx="3.200" ry="2.600" style="fill:#7f9fc3"/><circle cx="55.200" cy="1.600" r="1.700" style="fill:#14283f"/><circle cx="55.800" cy="1" r=".55" style="fill:#fff"/>' +
  `<path d="${[
    [68, -10.5],
    [76, -7.5],
    [84, -4],
    [90, -0.5],
    [74, -2.5],
    [82, 0.8],
    [66, -4.5],
    [92, 3],
  ]
    .map(([x, y]) => ring(x, y, 1.15))
    .join('')}" style="fill:#9db8d6"/>`;
const WHALE_FIN =
  '<path d="M41 13C40 22 34 32 25 40C19 46 11 51 6 50C2 49 4 43 9 37C15 29 20 21 26 13Z" style="fill:#e4eef7"/><path d="M26 13C20 21 15 29 9 37C4 43 2 49 6 50C8 44 15 35 21 28C27 21 32 17 34 13Z" style="fill:#b9cfe4"/>';

/** The humpback, `s` px long, in a box s * 0.44 high, her tail beating and her fin rowing. */
const humpback = (s) => {
  /** One of the parts laid over each other, all in the same frame. */
  const part = (cls, inner) => `<svg class="${cls}" viewBox="-120 -42 220 96.800">${inner}</svg>`;
  return `<div class="bd-whale" style="width:${fx(s)}px;height:${fx(s * 0.44)}px">${part('bd-fluke', WHALE_TAIL)}${part('bd-hull', WHALE)}${part('bd-oar', WHALE_FIN)}</div>`;
};

// A seal lying on the ice, looking to the left, its middle on (0, 0): its body, and its head, which it lifts.
const SEAL =
  '<path d="M27 -5C33 -8 39 -13 45 -13C46 -9 43 -5 39 -3C43 -2 46 0 45 2C39 3 32 1 26 -1Z" style="fill:#7489a3"/><path d="M-25 0C-30 -6 -27 -14 -18 -17C-4 -21 16 -17 30 -6C33 -3 32 1 28 1.500C10 2.500 -14 2.500 -25 0Z" style="fill:#8b9fb8"/><path d="M-25 0C-27 -3 -27 -6 -25 -9C-14 -4 8 -3 31 -3C32 0 31 1.300 28 1.500C10 2.500 -14 2.500 -25 0Z" style="fill:#c5d1de"/>' +
  `<path d="${[
    [-6, -14, 2.2, 1.3, 10],
    [3, -11.5, 1.7, 1, 20],
    [8, -14, 2, 1.2, 20],
    [15, -9.5, 1.8, 1, 30],
    [-1, -9, 1.3, 0.8, 0],
    [-13, -13, 1.5, 1, 0],
    [21, -7, 1.3, 0.8, 30],
  ]
    .map((o) => oval(...o))
    .join('')}" style="fill:#6e829c"/>`;
const SEAL_HEAD =
  '<path d="M-14 -9C-13 -18 -18 -27 -27 -27.500C-34 -28 -37.500 -23 -36.500 -18C-36 -14.500 -33 -12.500 -30 -12C-28 -6 -20 -3 -14 -9Z" style="fill:#8b9fb8"/><path d="M-37 -20C-39 -19 -39.500 -15.500 -37 -14C-34 -12.500 -30 -13 -29 -15.500C-28.500 -18.500 -33 -21 -37 -20Z" style="fill:#c5d1de"/><ellipse cx="-37.800" cy="-18.800" rx="1.700" ry="1.200" style="fill:#2a3a50"/><path d="M-37 -17.500C-36 -15.500 -34 -15 -32 -15.500" style="fill:none;stroke:#2a3a50;stroke-width:.7;stroke-linecap:round"/><circle cx="-31" cy="-21.500" r="1.900" style="fill:#1d2b3f"/><circle cx="-31.600" cy="-22.200" r=".65" style="fill:#fff"/><path d="M-34 -16.500L-28 -17.500M-34 -15.700L-28.500 -14.700" style="stroke:#fff;stroke-width:.5;stroke-opacity:.9"/>';
const SEAL_FLIPPER = '<path d="M-10 -7C-13 -1 -18 3 -25 3.500C-26 1 -21 -5 -16 -9Z" style="fill:#7489a3"/>';
/** The seal, `s` px long with its flippers, in a box s * 0.42 high: it lifts its head to look about. */
const sealOnIce = (s) => {
  /** One of the parts laid over each other, all in the same frame. */
  const part = (cls, inner) => `<svg class="${cls}" viewBox="-42 -31 90 37.800">${inner}</svg>`;
  return `<div class="bd-whale" style="width:${fx(s)}px;height:${fx(s * 0.42)}px">${part('bd-hull', SEAL)}${part('bd-look', SEAL_HEAD)}${part('bd-hull', SEAL_FLIPPER)}</div>`;
};

/** A floe on the water, w across, its middle at (0, 0) on the waterline. */
const floe = (w) =>
  poly(
    [
      [-0.5, -0.05],
      [-0.36, -0.12],
      [0.4, -0.12],
      [0.5, -0.04],
      [0.42, 0],
      [-0.44, 0],
    ].map(([x, y]) => [x * w, y * w]),
    'fill:#fff'
  ) +
  poly(
    [
      [-0.44, 0],
      [0.42, 0],
      [0.28, 0.13],
      [-0.1, 0.18],
      [-0.3, 0.1],
    ].map(([x, y]) => [x * w, y * w]),
    'fill:#b5e0f3;fill-opacity:.9'
  );

/**
 * A snowy mountain cut in facets, its top at (x, foot - t) and `w` px wide on
 * each side of it: white on the left, where the sun is, and blue on the right.
 * haze: how far off it looks, 0 to 1.
 */
function snowyPeak(r, x, foot, w, t, haze = 0) {
  const n = 5;

  const left = [[[x, foot - t]]];
  const right = [[[x, foot - t]]];
  let ridge = x;
  for (let j = 1; j <= n; j++) {
    const q = j / n;
    const y = foot - t * (1 - q);
    // the ridge between the two sides comes down in a zigzag
    ridge += w * 0.1 * (j % 2 ? between(r, 0.7, 1.4) : -between(r, 0.2, 0.7));
    /** Points across one side, from `a` to `b`: the ones between the ends are out of line, which is what cuts the facets. */
    const across = (a, b) =>
      Array.from({ length: j + 1 }, (_, i) => {
        const inside = i > 0 && i < j;
        return [
          a + ((b - a) * i) / j + (inside ? between(r, -0.3, 0.3) * (w / n) : 0),
          y + (j < n ? between(r, -0.16, 0.16) * (t / n) * (inside ? 2 : 1) : 0),
        ];
      });
    const out = q ** 1.08 * w; // (a little steeper at the top)
    const from = across(x - out * between(r, 0.93, 1.04), ridge);
    left.push(from);
    const to = across(ridge, x + out * between(r, 0.93, 1.04));
    to[0] = from[j]; // (they share the ridge)
    right.push(to);
  }
  /** The colour of a facet at height y: `snow`'s near the top and `low`'s below it, paler near the foot, where the mist is. */
  const shade = (snow, low) => (_, y) => {
    const q = (foot - y) / t;
    return mix(pick(r, q > 0.52 ? snow : low), '#dceaf7', Math.min(1, haze + 0.5 * Math.max(0, 1 - q / 0.4)));
  };
  return (
    facets(left, shade(['#ffffff', '#f8fcff', '#f1f8fe'], ['#d5e4f4', '#c6d9ee', '#e0ecf8', '#cddff1'])) +
    facets(right, shade(['#b9d0ea', '#a9c4e3', '#c6d9ef'], ['#8faed3', '#9ebadb', '#84a5cc', '#a9c2e0']))
  );
}

/** The wall of ice where a glacier comes down to the sea: right across `W` px, its foot at `wy`. M: what its height is a part of. */
function iceWall(r, W, wy, M) {
  const wall = [[], [], []];
  const step = M * 0.075;
  for (let x = -step; x <= W + step; x += step) {
    wall[0].push([x + between(r, -8, 8), wy - M * between(r, 0.075, 0.115)]);
    wall[1].push([x + step / 2 + between(r, -6, 6), wy - M * between(r, 0.035, 0.055)]);
    wall[2].push([x, wy + 2]);
  }
  return facets(wall, (x, y) =>
    pick(
      r,
      y < wy - M * 0.06 ? ['#ffffff', '#f3faff', '#e4f2fc'] : ['#bfe0f5', '#a5d2ef', '#d3eafa', '#8fc4e8']
    )
  );
}

/**
 * An iceberg with its middle at x = bx: a white peak `up` px high above the
 * waterline (wy), and nine tenths of it below, `deep` px down. bw: half as
 * wide as it is; rough: how uneven its ice is (px).
 */
function berg(r, bx, wy, bw, up, deep, rough) {
  // n points across it at height y, from x0 to x1 (in parts of bw from its middle)
  const line = (y, x0, x1, n) =>
    Array.from({ length: n }, (_, i) => {
      const gap = (x1 - x0) / (n - 1);
      if (i === 0 || i === n - 1) return [bx + bw * (x0 + gap * i), y];
      return [bx + bw * (x0 + gap * i + between(r, -gap, gap) * 0.35), y + between(r, -1, 1) * rough];
    });
  const peak = [
    [-0.34, 0.62],
    [-0.16, 1.12],
    [0.02, 0.84],
    [0.2, 0.96],
    [0.42, 0.5],
  ].map(([x, y]) => [bx + bw * x, wy - up * y]);
  const above = facets([peak, line(wy - up * 0.42, -0.52, 0.6, 7), line(wy, -0.72, 0.76, 8)], (x) =>
    pick(r, x < bx - bw * 0.02 ? ['#ffffff', '#f8fcff', '#e6f3fd'] : ['#a9d3f2', '#8cc1ea', '#c6e2f7'])
  );
  const under = facets(
    [
      line(wy, -0.74, 0.78, 9),
      line(wy + deep * 0.2, -1.02, 1, 9),
      line(wy + deep * 0.46, -1.08, 1.1, 9),
      line(wy + deep * 0.72, -0.8, 0.86, 7),
      line(wy + deep * 0.9, -0.36, 0.5, 5),
      [
        [bx - bw * 0.02, wy + deep],
        [bx + bw * 0.16, wy + deep * 0.98],
      ],
    ],
    (x, y) =>
      mix(
        mix('#d9f3fc', '#4a92cf', Math.min(1, ((y - wy) / deep) * 1.05)),
        x < bx ? '#ffffff' : '#2c6db3',
        between(r, 0.02, 0.3)
      )
  );
  return `${above}<g style="opacity:.9">${under}</g>`;
}

/** Nine little fish swimming together, in a box M * 0.27 wide and M * 0.14 high, clear of each other. */
function smallShoal(r, M) {
  let fish = '';
  for (const [x, y] of [
    [0.1, 0.5],
    [0.28, 0.26],
    [0.31, 0.74],
    [0.47, 0.5],
    [0.54, 0.14],
    [0.6, 0.86],
    [0.7, 0.34],
    [0.76, 0.65],
    [0.92, 0.48],
  ])
    fish += put(
      '<path d="M-9 0C-4 -5 5 -4 9 0C5 4 -4 5 -9 0ZM-8 0L-14 -4V4Z"/>',
      M * (0.27 * x + between(r, -0.006, 0.006)),
      M * (0.14 * y + between(r, -0.005, 0.005)),
      (M * 0.034) / 20
    );
  return `<g style="fill:#e9f7ff;fill-opacity:.8">${fish}</g>`;
}

/** The water's edge: ripples `wave` px long across `W` px and one more, so that it can slide along by one. M: what their height is a part of; under: what's just under it. */
function waterline(W, wy, wave, M, under = 'fill:#fff;fill-opacity:.32') {
  let edge = 'M0 5';
  const waves = Math.ceil(W / wave) + 2;
  for (let i = 0; i < waves; i++)
    edge += `q${fx(wave / 4)} ${fx(-M * 0.009)} ${fx(wave / 2)} 0t${fx(wave / 2)} 0`;
  return sprite(
    'bd-ripple',
    -wave,
    wy - 5,
    waves * wave,
    14,
    `0 0 ${fx(waves * wave)} 14`,
    `<path d="${edge}V11H0Z" style="${under}"/><path d="${edge}" style="fill:none;stroke:#fff;stroke-opacity:.95;stroke-width:2"/>`,
    { '--by': `${fx(wave)}px` }
  );
}

/** A snowflake with six arms, `q` px from its middle to their tips, as path data for a line. */
function flake(x, y, q, turn) {
  let d = '';
  for (let k = 0; k < 6; k++) {
    const a = turn + k * 60;
    d += `M${fx(x)} ${fx(y)}L${go(x, y, a, q).map(fx).join(' ')}`;
    const [bx, by] = go(x, y, a, q * 0.55);
    for (const side of [-52, 52])
      d += `M${fx(bx)} ${fx(by)}L${go(bx, by, a + side, q * 0.34)
        .map(fx)
        .join(' ')}`;
  }
  return d;
}

/** Snow in the air over a box `w` x `h` px: `n` lots of a few flakes each, which sway as they fall and stop at the bottom. M: what their size is a part of. */
function snowfall(r, w, h, n, M) {
  let out = '';
  for (let i = 0; i < n; i++) {
    const s = M * between(r, 0.44, 0.6);
    let [white, blue, arms] = ['', '', ''];
    for (let k = 0; k < 6; k++) {
      const [x, y] = [
        s * (0.08 + ((k * 0.618 + r() * 0.12) % 1) * 0.84),
        s * (0.08 + ((k + r() * 0.8) / 6) * 0.84),
      ];
      if (k === 1 || k === 4) arms += flake(x, y, M * between(r, 0.014, 0.021), r() * 60);
      else if (k % 2) blue += ring(x, y, M * between(r, 0.004, 0.0065));
      else white += ring(x, y, M * between(r, 0.005, 0.009));
    }
    out += el(
      'bd-snow',
      {
        left: `${fx(w * (((i + 0.5) / n + 0.02) % 1) - s / 2)}px`,
        top: `${fx(-s)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        '--dy': `${fx(h + s)}px`,
        '--dx': `${fx(M * between(r, -0.1, 0.1))}px`,
        ...timing(r, 13, 19),
      },
      `<svg viewBox="0 0 ${fx(s)} ${fx(s)}"><path d="${blue}" style="fill:#9cc4e8"/><path d="${white}" style="fill:#fff"/><path d="${arms}" style="fill:none;stroke:#8dbbe4;stroke-width:${fx(M * 0.0032)};stroke-linecap:round"/></svg>`
    );
  }
  return out;
}

/**
 * A floe `fw` px across riding the swell, its middle at (x, wy) on the
 * waterline. birds: the penguins on it, hopping: [where (in parts of its width
 * from the middle), how tall a grown one would be (px), which way it faces
 * (1 or -1), seconds, and true for a chick]. seal: how long a seal on it is
 * (px), if there is one.
 */
function floeAt(r, x, wy, fw, birds, seal = 0) {
  let inner = `<svg viewBox="${fx(-fw * 0.55)} ${fx(-fw * 0.6)} ${fx(fw * 1.1)} ${fx(fw * 0.85)}">${floe(fw)}</svg>`;
  if (seal)
    inner += `<div class="bd-seal" style="left:${fx(fw * 0.55 - seal * 0.48)}px;top:${fx(fw * 0.5 - seal * 0.355)}px">${sealOnIce(seal)}</div>`;
  for (const [at, S, way, secs, chick] of birds)
    inner += sprite(
      'bd-hop',
      fw * (0.55 + at) - S * 0.5,
      fw * 0.49 - S,
      S,
      S * 1.08,
      '-20 -40 40 43.2',
      put(chick ? CHICK : PENGUIN, 0, 0, way, 1),
      { '--d': `${secs}s`, '--delay': `${-secs * r()}s` }
    );
  return el(
    'bd-bob',
    {
      left: `${fx(x - fw * 0.55)}px`,
      top: `${fx(wy - fw * 0.6)}px`,
      width: `${fx(fw * 1.1)}px`,
      height: `${fx(fw * 0.85)}px`,
      '--delay': `${fx(-r() * 5)}s`,
    },
    inner
  );
}

/**
 * Glacier: an iceberg seen above and below the water, a glacier's wall and
 * mountains behind it, a family of penguins on one floe and a seal on
 * another, a humpback and her calf passing, a penguin diving, snow, and a
 * low sun with a ring round it.
 */
function glacier(r) {
  const { W, H, M, wide } = view();
  const wy = H * (wide ? 0.5 : 0.575); // the waterline
  const down = (y) => fx((wy / H) * 100 * y); // a height in the sky as a % of the window: 1 is the waterline
  const [sx, sy] = [W * (wide ? 0.27 : 0.25), wy * (wide ? 0.27 : 0.3)]; // the sun, and how big it is and the ring round it
  const halo = M * (wide ? 0.2 : 0.22);
  /** A round of light about the sun: its colours, each with how far out it goes (px). */
  const about = (...stops) =>
    `radial-gradient(circle at ${fx(sx)}px ${fx(sy)}px, ${stops.map(([c, q]) => `${c} ${fx(q)}px`).join(', ')})`;
  let h =
    defs(
      lin('bd-sea', [
        [0, '#9fd9ee'],
        [0.18, '#6fbfe3'],
        [0.55, '#3f8fcb'],
        [1, '#2a62a8'],
      ]) +
        lin('bd-shaft', [
          [0, '#ffffff', 0.17],
          [1, '#ffffff', 0],
        ])
    ) +
    el('bg-glow', {
      background: [
        about(
          ['#fffef6', 0],
          ['#fffef6', M * 0.042],
          ['rgba(255, 250, 226, 0.8)', M * 0.05],
          ['rgba(255, 246, 214, 0.45)', M * 0.12],
          ['rgba(255, 246, 214, 0)', M * 0.5]
        ),
        about(
          ['transparent', halo * 0.86],
          ['rgba(255, 244, 228, 0.3)', halo * 0.95],
          ['rgba(255, 255, 255, 0.5)', halo],
          ['transparent', halo * 1.14]
        ),
        `linear-gradient(#b5d7f2, #d3e7f7 ${down(0.5)}%, #f3f3f1 ${down(0.95)}%, #f3f3f1)`,
      ].join(', '),
    });
  // mountains, far ones first: [x, half as wide as this, height (of M), haze]
  let far = '';
  for (const [x, w, t, haze] of wide
    ? [
        [0.19, 0.4, 0.31, 0.5],
        [0.52, 0.42, 0.36, 0.5],
        [0.84, 0.36, 0.3, 0.5],
        [0.05, 0.4, 0.42, 0.08],
        [0.31, 0.26, 0.24, 0.16],
        [0.72, 0.32, 0.32, 0.12],
        [0.96, 0.42, 0.44, 0.05],
      ]
    : [
        [0.2, 0.36, 0.33, 0.5],
        [0.6, 0.4, 0.38, 0.5],
        [0, 0.4, 0.42, 0.08],
        [0.36, 0.26, 0.23, 0.16],
        [0.78, 0.3, 0.29, 0.12],
        [1.02, 0.36, 0.44, 0.05],
      ])
    far += snowyPeak(r, W * x, wy, M * w, M * t, haze);
  // the glacier's wall, coming down to the sea between them
  far += iceWall(r, W, wy, M);
  // the sea, seen from the side
  far += `<rect x="0" y="${fx(wy)}" width="${fx(W)}" height="${fx(H - wy)}" style="fill:url(#bd-sea)"/>`;
  h += strip(far, wy - M * 0.48);
  // light from the sun going down into the blue, in two sets that brighten in turn
  const shafts = ['', ''];
  [
    [0.04, 0.09, 0.16],
    [0.3, 0.07, 0.17],
    [0.74, 0.11, 0.18],
    [0.94, 0.07, 0.2],
  ].forEach(([x, w, t], i) => {
    // (each one is four, one inside the other, so that its edges are soft)
    for (const k of [1.25, 0.95, 0.65, 0.35])
      shafts[i % 2] += poly(
        [
          [W * x - M * w * 0.4 * k, wy],
          [W * x + M * w * 0.4 * k, wy],
          [W * x + M * (t + w * k), H],
          [W * x + M * (t - w * k), H],
        ],
        'fill:url(#bd-shaft)'
      );
  });
  shafts.forEach((s, i) => {
    h += band('bg-pulse', { '--o': 1, '--rs': 0.8, '--d': '9s', '--delay': `${-i * 4.5}s` }, s, wy);
  });
  // the iceberg: a white peak above, and nine tenths of it below
  const bx = W * 0.5;
  const bw = wide ? H * 0.52 : W * 0.44;
  const up = M * (wide ? 0.27 : 0.25);
  const deep = (H - wy) * (wide ? 0.86 : 0.9);
  h += strip(berg(r, bx, wy, bw, up, deep, M * 0.012), wy - up * 1.2);
  layout.glacier = { wy, up, bx, bw };
  // the humpback and her calf, crossing under the ice now and then, and a shoal
  // (smaller on a tablet and in a square window, where the water's less deep, to keep them all apart)
  const fit = wide ? 1 : Math.max(0.7, Math.min(1, H / W / 1.6));
  const ns = M * (wide ? 0.4 : 0.42 * fit);
  h += el(
    'bd-pass',
    {
      top: `${fx(H * (wide ? 0.82 : 0.87) - ns * 0.22)}px`,
      width: `${fx(ns)}px`,
      height: `${fx(ns * 0.44)}px`,
      '--from': `${fx(-ns * 1.3)}px`,
      '--to': `${fx(W + ns * 0.4)}px`,
      '--d': `${fx(20 + (W / M) * 8)}s`,
      '--delay': `${wide ? -19 : -13}s`,
    },
    humpback(ns) +
      `<div class="bd-calf" style="left:${fx(-ns * 0.09)}px;top:${fx(-ns * 0.1)}px">${humpback(ns * 0.42)}</div>`
  );
  h += sprite(
    'bg-float',
    W * 0.01,
    H * (wide ? 0.585 : 0.69),
    M * 0.27 * fit,
    M * 0.14 * fit,
    `0 0 ${fx(M * 0.27)} ${fx(M * 0.14)}`,
    smallShoal(r, M),
    {
      '--dx': `${fx(M * 0.13)}px`,
      '--dy': `${fx(M * 0.03)}px`,
      '--d': '7s',
      '--delay': '-2s',
    }
  );
  // a penguin that comes through after the fish now and then
  const ds = M * 0.36 * fit;
  h += sprite(
    'bd-dive',
    0,
    wy + (H - wy) * (wide ? 0.2 : 0.24),
    ds,
    ds * 0.2,
    '-120 -15 150 30',
    WAKE + DIVER,
    {
      '--from': `${fx(-ds * 1.1)}px`,
      '--span': `${fx(W + ds * 1.2)}px`,
      '--dy': `${fx(M * 0.05)}px`,
      '--d': `${fx(11 + (W / M) * 4)}s`,
    }
  );
  // bubbles on their way up
  for (let i = 0; i < 5; i++) {
    const s = M * between(r, 0.01, 0.026);
    h += el('bv-bubble bd-bubble', {
      left: `${fx(r() * W)}px`,
      top: `${fx(between(r, wy + (H - wy) * 0.6, H))}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--dx': `${fx(M * between(r, -0.04, 0.04))}px`,
      '--up': `${fx(-(H - wy) * between(r, 0.4, 0.58))}px`,
      ...timing(r, 6, 11),
    });
  }
  h += waterline(W, wy, M * 0.08, M);
  // the floes, riding the swell
  h += floeAt(r, W * (wide ? 0.17 : 0.16), wy, M * (wide ? 0.29 : 0.27), [
    [-0.24, M * 0.09, 1, 5.5],
    [0.02, M * 0.088, 1, 3.6, true],
    [0.24, M * 0.082, -1, 4.6],
  ]);
  h += floeAt(r, W * (wide ? 0.88 : 0.89), wy, M * 0.21, [], M * 0.17);
  // snow, which stops at the water
  return `${h}<div class="bd-above" style="height:${fx(wy)}px">${snowfall(r, W, wy, wide ? 7 : 5, M)}</div>`;
}

/** Water thrown up from (x, y), `q` px high at the most: drops flying out, each with its tail behind it. */
function splash(r, x, y, q, vars) {
  const drops = { '#86c8ee': '', '#c9e8f9': '', '#ffffff': '' };
  const colours = Object.keys(drops);
  for (let k = 0; k < 30; k++) {
    const a = between(r, -72, 72);
    const from = q * between(r, 0.1, 0.72) * (1 - Math.abs(a) / 170);
    const wide = q * between(r, 0.014, 0.036);
    const tail = go(q, q, a, from);
    const head = go(q, q, a, from + q * between(r, 0.08, 0.22));
    drops[colours[k % 3]] += `M${tail.map(fx).join(' ')}L${go(...head, a - 90, wide)
      .map(fx)
      .join(' ')}A${fx(wide)} ${fx(wide)} 0 0 1 ${go(...head, a + 90, wide)
      .map(fx)
      .join(' ')}Z`;
  }
  return sprite(
    'bv-puff',
    x - q,
    y - q,
    q * 2,
    q,
    `0 0 ${fx(q * 2)} ${fx(q)}`,
    Object.entries(drops)
      .map(([c, d]) => `<path d="${d}" style="fill:${c}"/>`)
      .join(''),
    { 'transform-origin': '50% 100%', '--s': 1, '--turn': deg(between(r, -5, 5)), ...vars }
  );
}

/**
 * Win: the iceberg calves: great pieces break off and plunge into the sea,
 * throwing up spray and a rush of bubbles, and the humpback leaps clean out of
 * the water.
 */
function glacierWin(r, W, H) {
  const M = Math.min(W, H);
  const { wy, up, bx, bw } = layout.glacier;
  let h = '';
  const n = 8;
  for (let i = 0; i < n; i++) {
    const s = M * between(r, 0.14, 0.25);
    const x = bx + bw * (((i * 0.618) % 1) * 1.02 - 0.42); // (clear of the animals on the floes)
    // a lump of ice: six corners round a middle one
    const rim = Array.from({ length: 6 }, (_, k) =>
      go(0, 0, k * 60 + between(r, -14, 14), between(r, 32, 48))
    );
    const mid = [between(r, -10, 10), between(r, -14, 4)];
    let ice = '';
    rim.forEach((p, k) => {
      const c = pick(
        r,
        k > 0 && k < 4 ? ['#5aa6de', '#7fbbe8', '#9ccdf0'] : ['#ffffff', '#eef7fe', '#d3eafa']
      );
      ice += poly([p, rim[(k + 1) % 6], mid], `fill:${c};stroke:${c};stroke-width:.7`);
    });
    const t = 0.05 + i * 0.29;
    h += sprite('bd-plunge', x - s / 2, wy - up * between(r, 0.7, 1) - s / 2, s, s, '-50 -50 100 100', ice, {
      '--dy': `${fx(up)}px`,
      '--deep': `${fx(up + (H - wy) * between(r, 0.45, 0.8))}px`,
      '--dx': `${fx(M * between(r, -0.1, 0.1))}px`,
      '--spin': deg(between(r, -150, 150)),
      '--t': `${fx(t)}s`,
    });
    // the splash where it goes in, and the bubbles under it
    h += splash(r, x, wy, M * between(r, 0.24, 0.34), { '--d': '1.15s', '--t': `${fx(t + 0.42)}s` });
    if (i % 2) continue;
    const foam = [];
    for (let k = 0; k < 14; k++)
      foam.push([
        M * between(r, -0.09, 0.09),
        M * between(r, -0.13, 0.13),
        M * between(r, 0.012, 0.03),
        dot('rgba(255, 255, 255, 0.85)', '224, 246, 255', 0.5),
      ]);
    h += cluster('bv-gush', x, wy + (H - wy) * 0.6, foam, {
      '--up': `${fx(-(H - wy) * 0.4)}px`,
      '--d': '1.75s',
      '--t': `${fx(t + 0.6)}s`,
    });
  }
  // the humpback leaps, clear of the floes, and the splash where she comes down
  const ns = M * 0.56;
  const [x0, dx] = [W * 0.5 - M * 0.1 - ns * 0.5, M * 0.34];
  h += el(
    'bv-leap',
    {
      left: `${fx(x0)}px`,
      top: `${fx(wy - ns * 0.1)}px`,
      width: `${fx(ns)}px`,
      height: `${fx(ns * 0.44)}px`,
      '--dx': `${fx(dx)}px`,
      '--up': `${fx(-M * 0.46)}px`,
      '--r0': '-68deg',
      '--r1': '64deg',
      '--d': '1.8s',
      '--t': '1.2s',
    },
    humpback(ns)
  );
  h += splash(r, x0 + ns * 0.5, wy, M * 0.36, { '--d': '1.2s', '--t': '1.3s' });
  h += splash(r, x0 + dx + ns * 0.55, wy, M * 0.5, { '--d': '1.25s', '--t': '2.7s' });
  return h;
}

// ======================================================================
// Sunflower
// ======================================================================
/**
 * A sunflower's face about (0, 0), R from its middle to its petals' tips: two
 * rings of petals, and its seeds, set in spirals as real ones are.
 */
function sunHead(r, R) {
  const Rs = R * 0.5; // the seeds' disc
  let s = '';
  // the rings of petals: [how many, half a step round or not, length, half their width, colours, the crease's colour]
  for (const [n, off, length, w, cols, crease] of [
    [19, 0.5, 0.5, 0.115, ['#e88d08', '#dd7d06', '#f09a12'], null],
    [21, 0, 0.47, 0.115, ['#ffc21f', '#ffb60f', '#ffcf3f'], '#d97f05'],
  ]) {
    for (let k = 0; k < n; k++) {
      const len = R * length * between(r, 0.86, 1);
      const b = R * w;
      s +=
        `<g transform="rotate(${fx(((k + off) * 360) / n + between(r, -4, 4))})"><path d="M0 ${fx(-Rs * 0.8)}C${fx(-b)} ${fx(-Rs - len * 0.25)} ${fx(-b * 0.8)} ${fx(-Rs - len * 0.72)} 0 ${fx(-Rs - len)}C${fx(b * 0.8)} ${fx(-Rs - len * 0.72)} ${fx(b)} ${fx(-Rs - len * 0.25)} 0 ${fx(-Rs * 0.8)}Z" style="fill:${pick(r, cols)}"/>` +
        (crease
          ? `<path d="M0 ${fx(-Rs)}V${fx(-Rs - len * 0.8)}" style="stroke:${crease};stroke-opacity:.5;stroke-width:${fx(R * 0.008)}"/>`
          : '') +
        '</g>';
    }
  }
  s += `<circle r="${fx(Rs * 1.04)}" style="fill:#4a2708"/><circle r="${fx(Rs)}" style="fill:url(#bd-seeds)"/>`;
  const SEEDS = 210;
  const kinds = { '#a8a03a': '', '#8a4d14': '', '#e39a0c': '' }; // green in the middle, brown, gold at the rim
  for (let k = 1; k <= SEEDS; k++) {
    const q = Math.sqrt(k / SEEDS);
    const a = k * 2.39996; // the golden angle, in radians
    kinds[q > 0.72 ? '#e39a0c' : q > 0.36 ? '#8a4d14' : '#a8a03a'] += ring(
      Math.cos(a) * Rs * q * 0.97,
      Math.sin(a) * Rs * q * 0.97,
      (Rs / Math.sqrt(SEEDS)) * (0.5 + q * 0.42)
    );
  }
  for (const [c, d] of Object.entries(kinds)) s += `<path d="${d}" style="fill:${c}"/>`;
  return s;
}
/** A big heart-shaped leaf growing up from (0, 0), L long. */
const sunLeaf = (L) =>
  `<path d="M0 0C${fx(-L * 0.5)} ${fx(-L * 0.06)} ${fx(-L * 0.44)} ${fx(-L * 0.6)} 0 ${fx(-L)}Z" style="fill:#6fae3c"/><path d="M0 0C${fx(L * 0.5)} ${fx(-L * 0.06)} ${fx(L * 0.44)} ${fx(-L * 0.6)} 0 ${fx(-L)}Z" style="fill:#4f8f2b"/><path d="M0 0V${fx(-L * 0.94)}M${fx(-L * 0.28)} ${fx(-L * 0.42)}L0 ${fx(-L * 0.12)}L${fx(L * 0.28)} ${fx(-L * 0.42)}M${fx(-L * 0.2)} ${fx(-L * 0.64)}L0 ${fx(-L * 0.4)}L${fx(L * 0.2)} ${fx(-L * 0.64)}" style="fill:none;stroke:#a9d672;stroke-width:${fx(L * 0.018)};stroke-linecap:round"/>`;
const PETAL = 'M0 10C-7 3 -5 -6 0 -10C5 -6 7 3 0 10Z'; // a loose petal, 20 long

/** What the seeds and the sun are painted with. */
const SUNNY = defs(
  rad('bd-seeds', [
    [0, '#7d7a22'],
    [0.35, '#6b4413'],
    [0.7, '#4a2708'],
    [1, '#5a3410'],
  ]) +
    rad('bd-sunny', [
      [0, '#fffdf0'],
      [0.5, '#fff0b8'],
      [1, '#ffd766'],
    ])
);
// The sun, 20 across, and the light round it, 46 across, both about (0, 0).
const SUN = '<circle r="10" style="fill:url(#bd-sunny)"/>';
const SUNLIGHT =
  '<circle r="23" style="fill:#fff4c9;fill-opacity:.32"/><circle r="17.5" style="fill:#fff4c9;fill-opacity:.4"/>';

/** The farm on the horizon, standing on (0, 0), about 132 across and 56 high: a white house, a red barn, a silo, bales of hay and trees. (Its wind pump is apart: its wheel turns.) */
const FARM = (() => {
  /** A round tree with its foot at (x, 0). */
  const tree = (x, s) =>
    `<path d="M${x - s * 0.05} 0V${fx(-s * 0.4)}H${x + s * 0.05}V0Z" style="fill:#8a6a4a"/><path d="${ring(x, -s * 0.66, s * 0.36)}${ring(x - s * 0.24, -s * 0.5, s * 0.25)}${ring(x + s * 0.25, -s * 0.5, s * 0.25)}" style="fill:#7f9b46"/><path d="${ring(x - s * 0.07, -s * 0.72, s * 0.27)}${ring(x - s * 0.27, -s * 0.55, s * 0.17)}" style="fill:#9db95c"/>`;
  let planks = '';
  for (let x = -14; x <= 14; x += 3.5) planks += `M${x}-1.500V-20`;
  let slates = '';
  for (let k = 0; k < 4; k++) slates += `M${-20.5 + k * 1.7} ${-21 - k * 3}H${-20.5 + k * 1.7 + 2.4}`;
  /** A round bale with its foot at (x, y). */
  const bale = (x, y) =>
    `<circle cx="${x}" cy="${y - 3.4}" r="3.400" style="fill:#e3b04e"/><path d="M${x} ${y - 3.4}m-2.300 0a2.300 2.300 0 1 1 2.300 2.300a1.500 1.500 0 1 1-1.200-2.400" style="fill:none;stroke:#b9832b;stroke-width:.6"/>`;
  return (
    `${tree(-66, 22)}${tree(-52, 27)}${tree(33, 24)}${tree(64, 20)}` +
    // the house
    '<path d="M-49-24H-46V-31H-42V-22Z" style="fill:#b5533c"/><path d="M-60 0V-17H-32V0Z" style="fill:#fffaf0"/><path d="M-40 0V-17H-32V0Z" style="fill:#ece0cc"/><path d="M-63-16L-46-28L-29-16Z" style="fill:#8b7a86"/><path d="M-46-28L-29-16H-37Z" style="fill:#73636f"/><path d="M-57-13h4.500v5h-4.500ZM-39-13h4.500v5h-4.500ZM-48.500-23h4v3.800h-4Z" style="fill:#ffd98a;stroke:#c9b79a;stroke-width:.6"/><path d="M-50 0V-10H-44V0Z" style="fill:#7a9aa8"/><path d="M-63-6H-52M-42-6H-29M-62 0V-6M-58.500 0V-6M-55 0V-6M-38.500 0V-6M-35 0V-6M-31 0V-6" style="stroke:#fff;stroke-width:.9"/>' +
    // the barn: its sides, its roof in two slopes, the loft door with its beam, the big doors with hay behind
    '<path d="M-21 0V-21L-13.500-31.500H13.500L21-21V0Z" style="fill:#c8452f"/><path d="M10 0V-31.500H13.500L21-21V0Z" style="fill:#a93622"/>' +
    `<path d="${planks}" style="stroke:#8f2c1b;stroke-opacity:.35;stroke-width:.5"/><path d="M-21 0V-2H21V0Z" style="fill:#b9a893"/>` +
    '<path d="M-24.500-19.500L-15-33.500H15L24.500-19.500L20.500-18.500L12.500-30H-12.500L-20.500-18.500Z" style="fill:#7a6a70"/><path d="M-15-33.500H15L16.500-31.300H-16.500Z" style="fill:#988890"/><path d="M15-33.500L24.500-19.500L20.500-18.500L12.500-30Z" style="fill:#645459"/>' +
    '<path d="M0-30.500V-33M-3.500-30.500H4" style="stroke:#5a3a2a;stroke-width:1.100"/><path d="M-3.600-20.500V-27.500H3.600V-20.500Z" style="fill:#5a2416;stroke:#fff3e0;stroke-width:1"/><path d="M-3.100-21V-23.500Q0-25.500 3.100-23.500V-21Z" style="fill:#e3b04e"/>' +
    '<path d="M-8.500-.500V-14.500H8.500V-.500Z" style="fill:#4f2012"/><path d="M-6-.500Q-6-7 0-7.500Q6-7 6-.500Z" style="fill:#e3b04e"/><path d="M-8.500-.500V-14.500H-3V-.500ZM8.500-.500V-14.500H3V-.500Z" style="fill:#b93c28;stroke:#fff3e0;stroke-width:.9"/><path d="M-8.300-1L-3.200-14M-3.200-1L-8.300-14M8.300-1L3.200-14M3.200-1L8.300-14" style="stroke:#fff3e0;stroke-width:.8"/><path d="M-18-6V-13H-12.500V-6ZM12.500-6V-13H18V-6Z" style="fill:#ffd98a;stroke:#fff3e0;stroke-width:.9"/>' +
    // the silo
    '<path d="M24 0V-36H33.500V0Z" style="fill:#e9e2d4"/><path d="M30 0V-36H33.500V0Z" style="fill:#cdc3b1"/><path d="M24-36C24-43 33.500-43 33.500-36Z" style="fill:#a5b0b8"/><path d="M29-41.200C32-41 33.500-39 33.500-36H30Z" style="fill:#8794a0"/><path d="M24-29H33.500M24-22H33.500M24-15H33.500M24-8H33.500" style="stroke:#b9ae9a;stroke-width:.6"/><path d="M26 0V-35M27.800 0V-35" style="stroke:#a59a86;stroke-width:.4"/>' +
    `${bale(-27, 1)}${bale(39, 1)}${bale(45.5, 1.5)}` +
    // a rail fence
    '<path d="M47-4.500H74M47-2H74M48 0V-6M54.500 0V-6M61 0V-6M67.500 0V-6M74 0V-6M-86-4.500H-64M-86-2H-64M-85 0V-6M-78.500 0V-6M-72 0V-6M-65.500 0V-6" style="stroke:#fff6e6;stroke-width:1"/>'
  );
})();
/** The tower of the farm's wind pump, standing on (0, 0), 44 high, and its tail. */
const PUMP_TOWER =
  '<path d="M-6 0L-1-42M6 0L1-42M-5-8H5M-3.900-17H3.900M-2.900-26H2.900M-2-34H2M-5-8L3.900-17M5-8L-3.900-17M-3.900-17L2.900-26M3.900-17L-2.900-26M-2.900-26L2-34M2.900-26L-2-34" style="fill:none;stroke:#8d8a86;stroke-width:.9;stroke-linecap:round"/><path d="M1-43L11-46V-39L2-42Z" style="fill:#c8452f"/><path d="M-1-42.500H11" style="stroke:#8d8a86;stroke-width:1"/>';
/** Its wheel, about (0, 0), 20 across. */
const PUMP_WHEEL = (() => {
  let vanes = '';
  for (let i = 0; i < 12; i++)
    vanes += `<path d="M-.7-3.200L-2-9.600Q0-10.600 2-9.600L.7-3.200Z" transform="rotate(${i * 30})"/>`;
  return `<g style="fill:#f3efe6;stroke:#a59f94;stroke-width:.35">${vanes}</g><circle r="6.500" style="fill:none;stroke:#a59f94;stroke-width:.5"/><circle r="1.500" style="fill:#8d8a86"/>`;
})();

/** A morning cloud in a 100 x 40 box: heaped on top, flat underneath, its foot warmed by the sun. */
function sunriseCloud(r) {
  const foot = 34;
  const heaps = [];
  for (let i = 0; i < 7; i++) {
    const t = (i + 0.5) / 7;
    const q = 6 + Math.sin(t * Math.PI) * (8 + r() * 6);
    // (the ones at its ends stand on its foot, the others are cut off by it)
    heaps.push([8 + t * 84, i % 6 ? 30 - q * 0.55 : foot - q, q]);
  }
  /** Heaps in one shape, with what's between them filled in, flat underneath. */
  const row = (list) => {
    const [first, last] = [list[0], list[list.length - 1]];
    let d = `M${fx(first[0])} ${fx(first[1])}H${fx(last[0])}V${foot}H${fx(first[0])}Z`;
    for (const [x, y, q] of list) {
      const half = Math.sqrt(Math.max(0, q * q - (foot - y) ** 2)); // (half of where it's cut off)
      d +=
        half > 0.1
          ? `M${fx(x - half)} ${foot}A${fx(q)} ${fx(q)} 0 1 1 ${fx(x + half)} ${foot}Z`
          : ring(x, y, q);
    }
    return d;
  };
  /** Lower heaps in front of those, about k of their size, one in each gap; from the `from`th on, but for as many at the end. */
  const lower = (from, k) =>
    heaps.slice(from, 6 - from).map(([x, , q], i) => {
      // (as big as the smaller of the two it's between)
      const small = Math.min(q, heaps[from + i + 1][2]) * k;
      return [x + 6 + (i % 2) * 1.6, foot - small * 0.62, small];
    });
  return `<svg viewBox="0 0 100 40"><path d="${row(heaps)}" style="fill:#fffdf6"/><path d="${row(lower(0, 0.74))}" style="fill:#fff0d2"/><path d="${row(lower(1, 0.42))}" style="fill:#ffdfae"/></svg>`;
}

/** A sunflower of the field, its head about (0, 0) and 12.8 q from its middle to its petals' tips: two rings of petals, its seeds and their green heart. */
function fieldFlower(r, q) {
  let [back, front] = ['', ''];
  for (let i = 0; i < 13; i++) {
    /** One petal pointing the way a, `long` q out. */
    const petal = (a, long) => {
      const [x, y] = go(0, 0, a, q * long);
      const [lx, ly] = go(0, 0, a - 17, q * long * 0.7);
      const [rx, ry] = go(0, 0, a + 17, q * long * 0.7);
      return `M0 0L${tenth(lx)} ${tenth(ly)}Q${tenth((lx + x) / 2 + (lx - rx) * 0.12)} ${tenth((ly + y) / 2 + (ly - ry) * 0.12)} ${tenth(x)} ${tenth(y)}Q${tenth((rx + x) / 2 + (rx - lx) * 0.12)} ${tenth((ry + y) / 2 + (ry - ly) * 0.12)} ${tenth(rx)} ${tenth(ry)}Z`;
    };
    const a = (i * 360) / 13;
    back += petal(a + 14 + between(r, -4, 4), between(r, 11.8, 12.8));
    front += petal(a + between(r, -4, 4), between(r, 10.6, 11.8));
  }
  return `<path d="${back}" style="fill:#e8930c"/><path d="${front}" style="fill:#ffc524"/><circle r="${tenth(q * 5.7)}" style="fill:#4a2708"/><circle r="${tenth(q * 4.7)}" style="fill:#7d4a16"/><circle r="${tenth(q * 2.5)}" style="fill:#8c8430"/>`;
}

/**
 * A field of sunflowers from the horizon (hy) down, W px across: rows of them,
 * small and pale far off, bigger as they come, and the leaves of the nearest.
 * Returns { still: a drawing of the far rows, moving: the three nearest rows,
 * each [y, flower size, drawing], leaves: what's in front of those, from: how
 * far down that starts }. M: what the sizes are parts of.
 */
function sunField(r, W, H, hy, M) {
  // each row is a bit further down than the last, and its flowers a bit bigger
  const places = [];
  for (let d = M * 0.01; hy + d < H * 0.93 && places.length < 16;) {
    const s = M * 0.017 + d * 0.24;
    places.push([hy + d, s]);
    d += s * 1.14;
  }
  const last = places.length - 1;
  const rows = [];
  /** One row: its ground, its stalks and its flowers, paler the further off it is. */
  places.forEach(([y, s], j) => {
    const t = Math.min(1, j / last);
    let [stalks, petals, faces, near] = ['', '', '', ''];
    const real = s > 15; // (near enough for their petals to be seen)
    // (the last of the pale rows are nearly as bright as the first of those)
    const bright = Math.min(1, j / Math.max(1, places.findIndex((p) => p[1] > 15) - 0.5));
    let looks = '';
    // three flowers for the row, each turned its own way, used over and over
    // (their outlines are measured from point to point, so they can go anywhere)
    const kinds = [0.94, 1, 1.07].map((k, v) => {
      const q = (s * k) / 20;
      const star = Array.from({ length: 16 }, (_, i) => go(0, 0, v * 9 + i * 22.5, q * (i % 2 ? 9 : 12.8)));
      const [first, ...rest] = star;
      let [ax, ay] = first;
      let outline = '';
      for (const [x, y1] of rest) {
        outline += `l${tenth(x - ax)} ${tenth(y1 - ay)}`;
        [ax, ay] = [ax + tenth(x - ax), ay + tenth(y1 - ay)];
      }
      const id = `sun-row${j}-${v}`;
      if (real) looks += `<g id="${id}" transform="rotate(${v * 9 - 9})">${fieldFlower(r, q)}</g>`;
      const leaf = [-9, -8, -14, 1, 8, 6, 14, 3, 6, 3, 14, -3, -5, -9, -14, -1].map((n) => tenth(n * q));
      return {
        // its petals, with the flower's middle at that place...
        star: ([x, y1]) => `M${tenth(x + first[0])} ${tenth(y1 + first[1])}${outline}Z`,
        // ...its stalk and leaves...
        stalk: ([x, y1]) =>
          `M${tenth(x - q * 1.5)} ${tenth(y1)}h${tenth(q * 3)}v${tenth(q * 26)}h${tenth(-q * 3)}ZM${tenth(x)} ${tenth(y1 + q * 16)}q${leaf.join(' ')}Z`,
        // ...and its dark middle; or, near by, all of its head at once
        face: ([x, y1]) => ring(tenth(x), tenth(y1), tenth(q * 5.4)),
        /** The whole head, with its middle at that place. */
        head: ([x, y1]) => `<use href="#${id}" x="${tenth(x)}" y="${tenth(y1)}"/>`,
      };
    });
    for (let x = -s + (j % 2) * s * 0.62; x < W + s * 2; x += s * 1.24) {
      const at = [x + between(r, -s, s) * 0.09, y - s * 0.3 + between(r, -s, s) * 0.08];
      const { star, stalk, face, head } = pick(r, kinds);
      stalks += stalk(at);
      if (real) near += head(at);
      else {
        petals += star(at);
        faces += face(at);
      }
    }
    const ground = `<rect x="${fx(-s)}" y="${fx(y)}" width="${fx(W + s * 2)}" height="${fx(H - y)}" style="fill:${mix('#8aa844', '#4d7a28', t)}"/>`;
    const flowers = real
      ? `<defs>${looks}</defs>${near}`
      : `<path d="${petals}" style="fill:${mix('#ffdc78', '#fcb81c', bright)}"/><path d="${faces}" style="fill:${mix('#b08646', '#5c370f', bright)}"/>`;
    rows.push([
      y,
      s,
      `${j > last - 3 ? '' : ground}<path d="${stalks}" style="fill:${mix('#7d9c3e', '#41701f', t)}"/>${flowers}`,
    ]);
  });
  const near = rows.splice(rows.length - 3);
  const still = `${rows.map((row) => row[2]).join('')}<path d="M0 ${fx(near[0][0])}H${fx(W)}V${fx(H)}H0Z" style="fill:${mix('#8aa844', '#4d7a28', 0.8)}"/>`;
  // the leaves of the nearest row, over the foot of its stalks and down to the bottom
  const [y, s] = near[2];
  const from = y + s * 0.5;
  let leaves = '';
  for (let j = 0, at = from + s * 0.5; at < H + s; j++, at += s * 0.42) {
    let [d, veins] = ['', ''];
    for (let x = ((j % 3) * s) / 3 - s; x < W + s; x += s) {
      d += `M${tenth(x)} ${tenth(at)}q${[-0.62, -0.02, -0.72, -0.52, 0.62, 0, 0.72, 0.52, 0, -0.5, 0.66, -0.56, 0.02, 0.56, -0.66, 0.56].map((n) => tenth(n * s)).join(' ')}Z`;
      veins += `M${tenth(x)} ${tenth(at)}q${[-0.3, -0.14, -0.58, -0.44, 0.58, 0.44, 0.58, 0.44, 0.28, -0.16, 0.54, -0.47].map((n) => tenth(n * s)).join(' ')}`;
    }
    leaves += `<path d="${d}" style="fill:${['#3f6d1e', '#4b7d27', '#456f22'][j % 3]}"/><path d="${veins}" style="fill:none;stroke:#7ba845;stroke-opacity:.45;stroke-width:${tenth(Math.max(0.8, s * 0.014))}"/>`;
  }
  return { still, moving: near, leaves, from };
}

/** A goldfinch perched, facing right, its feet on (0, 0), in a box from (-28, -38) 58 x 42. */
const FINCH_BOX = '-28 -38 58 42';
const FINCH =
  '<path d="M-6 0V-6M0 0V-6" style="stroke:#b9783c;stroke-width:1.300;stroke-linecap:round"/><path d="M-10-9L-26 2L-22 4L-3-6Z" style="fill:#2b2b36"/><path d="M-23 1.500L-9-6.500" style="stroke:#fff;stroke-width:1"/>' +
  '<path d="M-15-14C-15-24-5-31 5-29C13-27 17-19 14-12C11-4 1-1-7-4C-12-6-15-9-15-14Z" style="fill:#ffd23e"/><path d="M14-12C11-4 1-1-7-4C2-5 9-10 12-19C15-17 15-14 14-12Z" style="fill:#fff0c0"/>' +
  '<path d="M-9-19C-2-23 7-20 8-14C4-7-8-4-19-2C-15-7-13-14-9-19Z" style="fill:#2b2b36"/><path d="M-6-13.500L4-16M-10-8.500L1-10.500" style="stroke:#fff;stroke-width:1.700;stroke-linecap:round"/>' +
  '<circle cx="12" cy="-26" r="8.500" style="fill:#ffd23e"/><path d="M5-31C8-37 17-37 20-28C16-31 10-31 5-31Z" style="fill:#2b2b36"/><path d="M19.500-28L28-24.500L19.500-22Z" style="fill:#f08a3c"/><circle cx="15.200" cy="-26.500" r="1.500" style="fill:#2b2b36"/><circle cx="14.800" cy="-27" r=".5" style="fill:#fff"/>';
/** One flying to the right, in a box 64 x 40 about (0, 0): its body, and its wing (which beats about its shoulder). */
const FINCH_FLYING =
  '<path d="M-14 1L-30 4L-28 8L-9 6Z" style="fill:#2b2b36"/><path d="M-16 3C-12-6 2-9 12-6C18-4 19 3 13 7C4 12-10 10-16 3Z" style="fill:#ffd23e"/><path d="M13 7C4 12-10 10-16 3C-6 7 6 6 16 0C17 3 16 5 13 7Z" style="fill:#fff0c0"/><circle cx="16" cy="-4" r="7" style="fill:#ffd23e"/><path d="M10-8C13-13 21-12 23-5C19-8 14-8 10-8Z" style="fill:#2b2b36"/><path d="M22-5.500L30-2.500L22-.5Z" style="fill:#f08a3c"/><circle cx="18.500" cy="-4.500" r="1.200" style="fill:#2b2b36"/>';
const FINCH_WING =
  '<path d="M7 0C5-10-3-22-17-28C-17-22-16-17-13-12C-15-12-17-12-19-11C-15-4-5 2 2 3C5 3 7 2 7 0Z" style="fill:#2b2b36"/><path d="M-9-12C-5-8-1-4 3-2" style="stroke:#fff;stroke-width:2;stroke-linecap:round;fill:none"/><path d="M7 0C6-5 3-10-1-14C1-8 0-2 2 3C5 3 7 2 7 0Z" style="fill:#ffd23e"/>';

/** A bee in a box from (-20, -18) 40 x 30, flying to the right: its body, and its wings (which beat). */
const BEE =
  '<path d="M-13 1C-13-7-4-10 4-8C11-6 14-1 12 4C9 10-3 11-9 8C-12 6-13 4-13 1Z" style="fill:#ffc21f"/><path d="M-7-6.500C-9-1-9 4-6 9C-4 9.500-2 9.800-.5 9.800C-3 4-3-3-1-8.600C-3-8.300-5-7.600-7-6.500ZM4-8C2-2 2 5 4.500 9.300C6.500 8.800 8.200 8 9.500 7C7.500 2 7.500-3 9-6.200C7.500-7.100 6-7.700 4-8Z" style="fill:#4a2f18"/><path d="M-13 1L-17 2L-12.500 3.500Z" style="fill:#4a2f18"/><circle cx="12.500" cy="0" r="4.800" style="fill:#4a2f18"/><circle cx="14" cy="-1" r="1.200" style="fill:#fff"/><path d="M13.500-4.500Q15-8 18-8.500M11.500-4.800Q12-8.500 14.500-10" style="fill:none;stroke:#4a2f18;stroke-width:.9;stroke-linecap:round"/>';
const BEE_WINGS =
  '<path d="M0-8C-9-20-17-17-14-10C-12-6-5-6 0-8ZM3-8C1-21 9-23 10-15C10-11 7-8 3-8Z" style="fill:#fff;fill-opacity:.8;stroke:#d9cfb4;stroke-width:.6"/>';
/** A bee `size` px long wandering about (x, y), as far as (dx, dy) px. */
const bee = (r, x, y, size, [dx, dy]) =>
  el(
    'bg-shape bg-float',
    {
      left: `${fx(x)}px`,
      top: `${fx(y)}px`,
      width: `${fx(size)}px`,
      height: `${fx(size * 0.75)}px`,
      '--dx': `${fx(dx)}px`,
      '--dy': `${fx(dy)}px`,
      ...timing(r, 5, 8),
    },
    `<div class="bd-buzz"><svg viewBox="-20 -18 40 30">${BEE_WINGS}</svg></div><svg viewBox="-20 -18 40 30" style="position:absolute;inset:0">${BEE}</svg>`
  );

/** A great sunflower turned our way, its head about (0, 0) and R from its middle to its petals' tips, on a stalk with two leaves. */
const sunPlant = (r, R) =>
  `<path d="M0 0Q${fx(R * 0.1)} ${fx(R)} ${fx(-R * 0.05)} ${fx(R * 2.4)}" style="fill:none;stroke:#4f8f2b;stroke-width:${fx(R * 0.12)}"/><g transform="translate(0 ${fx(R * 1.25)}) rotate(-62)">${sunLeaf(R * 1.05)}</g><g transform="translate(0 ${fx(R * 1.45)}) rotate(66)">${sunLeaf(R * 0.95)}</g>${sunHead(r, R)}`;

/**
 * Sunflower: a field of sunflowers running back to a farm on the horizon at
 * sunrise, the rows moving in the wind, and great ones nodding close by, with
 * bees about them and a goldfinch at the seeds.
 */
function sunflower(r) {
  const { W, H, M, wide } = view();
  const hy = H * (wide ? 0.58 : 0.565); // the horizon
  const up = (y) => fx((hy / H) * 100 * y); // a height in the sky as a % of the window: 1 is the horizon
  let h =
    SUNNY +
    el('bg-glow', {
      background: `radial-gradient(circle at 66% ${up(0.8)}%, rgba(255, 236, 170, 0.95), rgba(255, 210, 120, 0.45) 26%, transparent 54%), linear-gradient(#b4dcf3, #dff0ec ${up(0.42)}%, #fff0c6 ${up(0.8)}%, #ffd592 ${up(1)}%)`,
    });
  // the sun, its light swelling round it
  const [sx, sy, sr] = [W * 0.66, hy * 0.87, M * 0.08];
  h += sprite('bd-sunlight', sx - sr * 2.4, sy - sr * 2.4, sr * 4.8, sr * 4.8, '-24 -24 48 48', SUNLIGHT);
  h += sprite('', sx - sr, sy - sr, sr * 2, sr * 2, '-10 -10 20 20', SUN);
  // clouds going by: [x, y (of the sky), length]
  for (const [x, y, w] of [
    [0.2, 0.22, 0.42],
    [0.88, 0.36, 0.36],
    [0.32, 0.6, 0.28],
    [0.66, 0.12, 0.3],
  ]) {
    const cw = M * w;
    h += el(
      'bg-shape bg-float',
      {
        left: `${fx(W * x - cw / 2)}px`,
        top: `${fx(hy * y - cw * 0.3)}px`,
        width: `${fx(cw)}px`,
        height: `${fx(cw * 0.4)}px`,
        '--dx': `${fx(M * between(r, 0.1, 0.18))}px`,
        '--dy': '0px',
        ...timing(r, 22, 32),
      },
      sunriseCloud(r)
    );
  }
  // geese in a V, a long way off
  const flock = M * 0.16;
  let geese = '';
  for (let i = -3; i <= 3; i++)
    geese += put(
      '<path d="M-9-3Q-4-6 0 0Q4-6 9-3Q4-2.500 0 2.500Q-4-2.500-9-3Z"/>',
      50 - Math.abs(i) * 14,
      24 + i * 6.5,
      0.62
    );
  h += sprite(
    'bd-vee',
    -flock * 1.2,
    hy * (wide ? 0.42 : 0.44),
    flock,
    flock * 0.5,
    '0 0 100 50',
    `<g style="fill:#8a6a5a">${geese}</g>`,
    { '--far': `${fx(W + flock * 2.4)}px`, '--dy': `${fx(-hy * 0.16)}px`, '--d': '56s', '--delay': '-21s' }
  );

  // hills with fields and trees, and the farm
  /** Round trees along a ridge from x0 to x1 at height y, about `size` px each. */
  const trees = (x0, x1, y, size, dark, light) => {
    let [a, b] = ['', ''];
    for (let x = x0; x < x1; x += size * between(r, 0.8, 1.9)) {
      const q = size * between(r, 0.4, 0.75);
      a += ring(x, y - q * 0.5, q);
      b += ring(x - q * 0.2, y - q * 0.75, q * 0.62);
    }
    return `<path d="${a}" style="fill:${dark}"/><path d="${b}" style="fill:${light}"/>`;
  };
  const farm = [W * (wide ? 0.35 : 0.27), hy - M * 0.012, (M * (wide ? 0.4 : 0.44)) / 132];
  let back =
    land(
      [
        [0, hy - M * 0.055],
        [W * 0.2, hy - M * 0.1],
        [W * 0.5, hy - M * 0.05],
        [W * 0.8, hy - M * 0.09],
        [W, hy - M * 0.05],
      ],
      W,
      H,
      '#d5d59c'
    ) +
    trees(W * 0.06, W * 0.3, hy - M * 0.078, M * 0.016, '#bcc17c', '#ccd08e') +
    trees(W * 0.7, W * 0.92, hy - M * 0.072, M * 0.016, '#bcc17c', '#ccd08e') +
    land(
      [
        [0, hy - M * 0.03],
        [W * 0.35, hy - M * 0.055],
        [W * 0.7, hy - M * 0.03],
        [W, hy - M * 0.05],
      ],
      W,
      H,
      '#c3cb7c'
    ) +
    trees(W * 0.55, W * 1.02, hy - M * 0.026, M * 0.022, '#93a952', '#a9bb66') +
    trees(-M * 0.02, W * 0.09, hy - M * 0.026, M * 0.022, '#93a952', '#a9bb66') +
    land(
      [
        [0, hy - M * 0.012],
        [W * 0.4, hy - M * 0.024],
        [W, hy - M * 0.008],
      ],
      W,
      H,
      '#a9bb5a'
    ) +
    put(FARM, ...farm);
  const pump = [farm[0] + farm[2] * 57, farm[1], farm[2]];
  back += put(PUMP_TOWER, ...pump);
  // the field, its nearest rows moving in the wind
  const field = sunField(r, W, H, hy, M);
  h += strip(back + field.still, hy - M * 0.19);
  h += sprite(
    'bd-fan',
    pump[0] - 10.6 * farm[2],
    pump[1] - 53.1 * farm[2],
    21.2 * farm[2],
    21.2 * farm[2],
    '-10.6 -10.6 21.2 21.2',
    PUMP_WHEEL
  );
  // (the moving rows are a little wider than the window, so no edge shows)
  field.moving.forEach(([y, s, art], i) => {
    const top = y - s * 1.1;
    const tall = s * 2.4;
    h += sprite(
      'bd-row',
      -s,
      top,
      W + s * 2,
      tall,
      `${fx(-s)} ${fx(top)} ${fx(W + s * 2)} ${fx(tall)}`,
      art,
      { '--by': `${fx(s * 0.12)}px`, '--delay': `${fx(-i * 0.7)}s` }
    );
  });
  h += strip(field.leaves, field.from);
  // the near ones, turned our way: [x, y, size, lean] (smaller on a tablet and in a square window,
  // where they'd hide the farm)
  const fit = Math.max(0.72, Math.min(1, H / W / 1.55));
  const near = wide
    ? [
        [0.06, 0.62, 0.24, 8],
        [0.95, 0.66, 0.26, -8],
        [0.2, 0.9, 0.2, 4],
        [0.82, 0.93, 0.19, -4],
      ]
    : [
        [0.05, 0.74 + (1 - fit) * 0.17, 0.27 * fit, 10],
        [0.99, 0.685, 0.24 * fit, -8],
        [0.88, 0.935, 0.25 * fit, -6],
        [0.2, 0.965, 0.22 * fit, 4],
      ];
  layout.sunflower = { hy, sun: [sx, sy, sr], heads: near.map(([x, y, k]) => [W * x, H * y, M * k]) };
  /** One of them on its stalk, swaying; the goldfinch is on the first. */
  near.forEach(([x, y, k, a], i) => {
    const R = M * k;
    // (the stalk and leaves only as far as the window goes)
    const below = Math.min(R * 2.4, Math.max(R * 1.1, H - H * y + 6));
    // it nods about a point down its stalk
    const [wide2, tall] = [R * 2.2, R * 1.1 + below];
    let more = '';
    if (i === 0) {
      // the goldfinch, holding on by its seeds
      const f = M * (wide ? 0.13 : 0.145 * fit);
      more = sprite(
        'bd-peck',
        R * 1.47 - (f * 28) / 58,
        R * 0.62 - (f * 38) / 58,
        f,
        (f * 42) / 58,
        FINCH_BOX,
        FINCH,
        { 'transform-origin': '48% 90%' }
      );
    }
    h += el(
      'bv-sway',
      {
        left: `${fx(W * x - R * 1.1)}px`,
        top: `${fx(H * y - R * 1.1)}px`,
        width: `${fx(wide2)}px`,
        height: `${fx(tall)}px`,
        'transform-origin': `${fx(R * 1.1)}px ${fx(R * 3)}px`,
        '--turn': '2.6deg',
        '--d': `${fx(between(r, 3.4, 5))}s`,
        '--delay': `${fx(-r() * 6)}s`,
      },
      `<svg viewBox="${fx(-R * 1.1)} ${fx(-R * 1.1)} ${fx(wide2)} ${fx(tall)}" style="width:100%;height:100%"><g transform="rotate(${a})">${sunPlant(r, R)}</g></svg>${more}`
    );
  });
  // bees going from flower to flower
  h += bee(r, W * (wide ? 0.17 : 0.3), H * (wide ? 0.5 : 0.66), M * 0.062, [M * 0.16, -M * 0.1]);
  h += bee(r, W * (wide ? 0.83 : 0.72), H * (wide ? 0.62 : 0.83), M * 0.07, [-M * 0.18, M * 0.08]);
  // petals on the wind
  for (let i = 0; i < 5; i++)
    h += drifter(
      r,
      {
        x: between(r, 4, 94),
        size: between(r, 2.6, 3.8),
        fall: [12, 20],
        sway: [3, 5],
        swayX: between(r, 3, 7),
        turn: [between(r, -60, 0), between(r, 40, 120)],
        inner: 'bx-tumble',
      },
      `<svg viewBox="-10 -10 20 20"><path d="${PETAL}" style="fill:${pick(r, ['#ffc21f', '#f0a012'])}"/></svg>`
    );
  return h;
}

/** Win: the sun flares, every big flower throws its petals out in a ring, a charm of goldfinches flies up out of the field, and more petals stream by on the wind. */
function sunflowerWin(r, W, H) {
  const M = Math.min(W, H);
  const { hy, sun, heads } = layout.sunflower;
  const S = sun[2] * 13;
  let h = el('bd-flare', {
    left: `${fx(sun[0] - S / 2)}px`,
    top: `${fx(sun[1] - S / 2)}px`,
    width: `${fx(S)}px`,
    height: `${fx(S)}px`,
  });
  heads.forEach(([x, y, R], i) => {
    // two rings of petals from each flower, as one turning picture apiece
    for (let k = 0; k < 2; k++) {
      const Q = R * (1.75 + k * 0.35);
      let petals = '';
      const n = 14;
      for (let j = 0; j < n; j++) {
        const [px, py] = go(0, 0, (j * 360) / n + between(r, -7, 7), Q * between(r, 0.72, 0.9));
        petals += `<path d="${PETAL}" transform="translate(${fx(px)} ${fx(py)}) rotate(${fx((j * 360) / n + between(r, -40, 40))}) scale(${fx((R * between(r, 0.3, 0.44)) / 20)})" style="fill:${pick(r, ['#ffd84d', '#ff9a1f', '#ffe98f', '#f2711c'])}"/>`;
      }
      h += sprite(
        'bd-bloom',
        x - Q,
        y - Q,
        Q * 2,
        Q * 2,
        `${fx(-Q)} ${fx(-Q)} ${fx(Q * 2)} ${fx(Q * 2)}`,
        petals,
        {
          '--spin': deg(k ? -80 : 80),
          '--t': `${fx(0.1 + i * 0.22 + k * 0.85)}s`,
          '--dots': 1.8,
        }
      );
    }
  });
  // the finches, up and away to both sides
  for (let i = 0; i < 7; i++) {
    const s = M * between(r, 0.11, 0.17);
    const way = i % 3 === 2 ? -1 : 1;
    h += el(
      'bd-flee',
      {
        left: `${fx(W * (0.14 + ((i * 0.618) % 1) * 0.66) - s / 2)}px`,
        top: `${fx(hy + (H - hy) * between(r, 0.18, 0.62))}px`,
        width: `${fx(s)}px`,
        height: `${fx((s * 40) / 64)}px`,
        '--dx': `${fx(way * W * between(r, 0.3, 0.7))}px`,
        '--up': `${fx(-H * between(r, 0.5, 0.8))}px`,
        '--way': way,
        '--tilt': deg(-between(r, 18, 34)),
        '--d': `${fx(between(r, 2.2, 2.9))}s`,
        '--t': `${fx(0.35 + ((i * 3) % 7) * 0.13)}s`,
      },
      `<svg viewBox="-32 -22 64 40">${FINCH_FLYING}</svg><div class="bd-wings" style="--d:${fx(between(r, 0.16, 0.22))}s"><svg viewBox="-32 -22 64 40">${FINCH_WING}</svg></div>`
    );
  }
  // petals on the wind, a few to a piece
  for (let i = 0; i < 8; i++) {
    const w = M * 0.31;
    let lot = '';
    for (let k = 0; k < 4; k++) {
      const s = M * between(r, 0.05, 0.08);
      lot += `<path d="${PETAL}" transform="translate(${fx(w * (0.14 + ((k * 0.618 + r() * 0.1) % 1) * 0.72))} ${fx(w * between(r, 0.14, 0.86))}) rotate(${fx(r() * 360)}) scale(${fx(s / 20)})" style="fill:${pick(r, ['#ffc21f', '#ff9a1f', '#f2711c'])}"/>`;
    }
    h += sprite('bv-gust', -w, H * (0.04 + ((i * 0.618) % 1) * 0.8), w, w, `0 0 ${fx(w)} ${fx(w)}`, lot, {
      '--dx': `${fx(W + w)}px`,
      '--dy': `${fx(-H * between(r, 0.05, 0.25))}px`,
      '--spin': deg(between(r, 120, 260)),
      '--d': `${fx(between(r, 1.4, 2))}s`,
      '--t': `${fx(0.1 + i * 0.21)}s`,
    });
  }
  return h;
}

// ======================================================================
// Storm
// ======================================================================
/**
 * Lightning from (x, y) down to y1: a jagged trunk and the arms that leave it,
 * as paths, and where it lands: [trunk, arms, x at the ground].
 */
function lightning(r, x, y, y1, M) {
  const seg = M * 0.045;
  const lean = between(r, -0.3, 0.3);
  let trunk = `M${fx(x)} ${fx(y)}`;
  let arms = '';
  let [px, py] = [x, y];
  while (py < y1) {
    px += seg * (lean + between(r, -0.85, 0.85));
    py = Math.min(y1, py + seg * between(r, 0.6, 1.15));
    trunk += `L${fx(px)} ${fx(py)}`;
    if (r() > 0.34) continue;
    const side = r() < 0.5 ? -1 : 1;
    let [ax, ay] = [px, py];
    arms += `M${fx(ax)} ${fx(ay)}`;
    for (let k = 0; k < 3 + r() * 4; k++) {
      ax += side * seg * between(r, 0.3, 1.1);
      ay += seg * between(r, 0.2, 0.9);
      if (ay > y1) break;
      arms += `L${fx(ax)} ${fx(ay)}`;
    }
  }
  return [trunk, arms, px];
}
/**
 * A strike as one piece that flashes (cls, vars: when): the bolt, its light in
 * the cloud it comes from, and where it hits. (`--dots`: with its light it's half as big as the window,
 * and a win has six more of them, so a phone gets them a little less sharp.)
 */
function strike(r, x, y, y1, M, cls, vars) {
  const [trunk, arms, foot] = lightning(r, x, y, y1, M);
  const [x0, w] = [x - M * 0.5, M];
  const y0 = y - M * 0.26;
  const h = y1 + M * 0.05 - y0;
  return sprite(
    cls,
    x0,
    y0,
    w,
    h,
    `${fx(x0)} ${fx(y0)} ${fx(w)} ${fx(h)}`,
    `<ellipse cx="${fx(x)}" cy="${fx(y + M * 0.03)}" rx="${fx(M * 0.42)}" ry="${fx(M * 0.24)}" style="fill:url(#bd-flash)"/><path d="${trunk}" style="fill:none;stroke:#8fc0ff;stroke-opacity:.35;stroke-width:${fx(M * 0.034)};stroke-linejoin:round"/><path d="${arms}" style="fill:none;stroke:#bcd9ff;stroke-opacity:.8;stroke-width:${fx(M * 0.0045)};stroke-linejoin:round"/><path d="${trunk}" style="fill:none;stroke:#fff8dc;stroke-width:${fx(M * 0.011)};stroke-linejoin:round"/><ellipse cx="${fx(foot)}" cy="${fx(y1)}" rx="${fx(M * 0.14)}" ry="${fx(M * 0.035)}" style="fill:url(#bd-flash)"/>`,
    { ...vars, '--dots': 1.8 }
  );
}

// The paints of Storm's drawings: four shades of cloud, rain far off, a flash of
// light, and the wheat close by.
const STORM_PAINT = defs(
  lin('bd-c1', [
    [0, '#566276'],
    [0.55, '#3f4959'],
    [1, '#2b323f'],
  ]) +
    lin('bd-c2', [
      [0, '#6b788d'],
      [0.5, '#4b5669'],
      [1, '#323a49'],
    ]) +
    lin('bd-c3', [
      [0, '#465062'],
      [0.7, '#2f3745'],
      [1, '#262c38'],
    ]) +
    lin('bd-c4', [
      [0, '#3f4959'],
      [0.6, '#39424f'],
      [1, '#5b6674'],
    ]) +
    lin('bd-rain', [
      [0, '#a9b6c9', 0.42],
      [0.8, '#a9b6c9', 0.14],
      [1, '#a9b6c9', 0],
    ]) +
    rad('bd-flash', [
      [0, '#f5f7ff', 0.9],
      [0.35, '#cfe2ff', 0.42],
      [1, '#9fc4ff', 0],
    ]) +
    lin('bd-wheat', [
      [0, '#c9a94f', 0],
      [0.45, '#b3954a', 0.85],
      [1, '#5f4f2a'],
    ])
);
/** A bank of cloud along `y`, W long, its lumps about `s` (of M) across, painted with the gradient `id`. */
function cloudBank(r, W, M, y, s, id) {
  let lumps = '';
  const n = Math.max(12, Math.round((W / M) * 9));
  for (let k = -1; k <= n + 1; k++) {
    const R = M * s * between(r, 0.7, 1.25);
    lumps += `<ellipse cx="${fx((W * k) / n + between(r, -1, 1) * M * 0.05)}" cy="${fx(y + between(r, -1, 1) * M * 0.035)}" rx="${fx(R * 1.35)}" ry="${fx(R * 0.8)}" style="fill:url(#${id})"/>`;
  }
  return lumps;
}
/** Poles with two wires along them, from the far one to the near one: [x, y, height] each. */
function powerLine(poles) {
  let h = '';
  let wires = '';
  poles.forEach(([x, y, s], i) => {
    h += `<path d="M${fx(x)} ${fx(y)}V${fx(y - s)}M${fx(x - s * 0.14)} ${fx(y - s * 0.9)}h${fx(s * 0.28)}M${fx(x - s * 0.1)} ${fx(y - s * 0.78)}h${fx(s * 0.2)}" style="stroke:#1d222b;stroke-width:${fx(Math.max(1, s * 0.03))};stroke-linecap:round;fill:none"/>`;
    if (!i) return;
    const [x0, y0, s0] = poles[i - 1];
    for (const q of [-0.13, 0.13])
      wires += `M${fx(x0 + s0 * q)} ${fx(y0 - s0 * 0.9)}Q${fx((x0 + x) / 2)} ${fx((y0 - s0 * 0.9 + y - s * 0.9) / 2 + s * 0.12)} ${fx(x + s * q)} ${fx(y - s * 0.9)}`;
  });
  return `${h}<path d="${wires}" style="fill:none;stroke:#1d222b;stroke-width:.9"/>`;
}
// A farmhouse with its lights on, standing on (0, 0), 48 across.
const FARMHOUSE =
  '<path d="M-20 0V-15H12V0Z" style="fill:#2a303b"/><path d="M-24 -14L-4 -27L16 -14Z" style="fill:#1b2029"/><path d="M-14 -11h6v6h-6ZM0 -11h6v6h-6Z" style="fill:#ffd84d"/><path d="M12 0V-9H24V0Z" style="fill:#232933"/>';
/**
 * The wind pump's tower, standing on two blocks of stone at (wx, foot) with its top at `top`, and the
 * tail that turns it to the wind.
 */
function pumpTower(wx, foot, top, M) {
  const hw = M * 0.05; // (half its width at the foot)
  const STAGES = 6;
  let tower = `M${fx(wx - hw)} ${fx(foot)}L${fx(wx - 2)} ${fx(top)}M${fx(wx + hw)} ${fx(foot)}L${fx(wx + 2)} ${fx(top)}`;
  /** A point on one leg (side: -1 left, 1 right), t of the way up. */
  const leg = (t, side) => `${fx(wx + side * hw * (1 - t))} ${fx(foot + (top - foot) * t)}`;
  for (let k = 0; k < STAGES; k++) {
    const [a, b] = [k / STAGES, (k + 1) / STAGES];
    tower += `M${leg(a, -1)}L${leg(b, 1)}M${leg(a, 1)}L${leg(b, -1)}M${leg(b, -1)}L${leg(b, 1)}`;
  }
  // (its tail streams out to the left: the wind comes from the right)
  /** A block of stone under one leg. */
  const block = (side) =>
    `M${fx(wx + side * hw - M * 0.011)} ${fx(foot + M * 0.008)}v${fx(-M * 0.013)}h${fx(M * 0.022)}v${fx(M * 0.013)}Z`;
  return `<path d="${block(-1)}${block(1)}" style="fill:#59594e"/><path d="${tower}" style="fill:none;stroke:#171b22;stroke-width:${fx(M * 0.006)}"/><path d="M${fx(wx)} ${fx(top)}l${fx(-M * 0.12)} ${fx(-M * 0.012)}l${fx(-M * 0.055)} ${fx(-M * 0.03)}v${fx(M * 0.075)}l${fx(M * 0.055)} ${fx(-M * 0.026)}" style="fill:#c4473a;stroke:#171b22;stroke-width:1.4"/>`;
}
// The wind pump's fan about (0, 0), 104 across.
const PUMP_FAN = (() => {
  let fan = '<circle r="46" style="fill:none;stroke:#171b22;stroke-width:3"/>';
  for (let i = 0; i < 12; i++)
    fan += `<path d="M-2.4 -12L-8 -45Q0 -50 8 -45L2.4 -12Z" transform="rotate(${i * 30})" style="fill:${i % 2 ? '#aeb9c8' : '#8895a8'};stroke:#171b22;stroke-width:1"/>`;
  return `${fan}<circle r="9" style="fill:#171b22"/>`;
})();
/** A row of wheat W long, standing on `y` and leaning with the wind, in one colour. */
function wheatRow(r, W, y, M, c) {
  let stalks = '';
  let ears = '';
  let beards = '';
  for (let x = -M * 0.05; x < W + M * 0.12; x += M * between(r, 0.011, 0.018)) {
    const s = M * between(r, 0.12, 0.17);
    const lean = -s * between(r, 0.24, 0.42);
    stalks += `M${fx(x)} ${fx(y)}q${fx(-s * 0.02)} ${fx(-s * 0.6)} ${fx(lean)} ${fx(-s)}`;
    ears += `M${fx(x + lean)} ${fx(y - s)}q${fx(-s * 0.08)} ${fx(-s * 0.13)} ${fx(-s * 0.2)} ${fx(-s * 0.17)}`;
    beards += `M${fx(x + lean - s * 0.06)} ${fx(y - s * 1.08)}l${fx(-s * 0.24)} ${fx(-s * 0.1)}m${fx(s * 0.2)} ${fx(-s * 0.02)}l${fx(-s * 0.18)} ${fx(-s * 0.13)}`;
  }
  const w = M * 0.0125;
  const light = mix(c, '#ffe9a8', 0.3);
  // (an ear: dots in a line, close enough to touch, for its grains)
  return (
    `<path d="${stalks}" style="fill:none;stroke:${c};stroke-width:1.5"/><path d="${beards}" style="fill:none;stroke:${light};stroke-opacity:.7;stroke-width:${fx(Math.max(0.7, M * 0.0016))}"/>` +
    `<path d="${ears}" style="fill:none;stroke:${light};stroke-width:${fx(w)};stroke-linecap:round;stroke-dasharray:0 ${fx(w * 0.62)}"/><path d="${ears}" style="fill:none;stroke:${mix(c, '#5f4a1c', 0.35)};stroke-opacity:.55;stroke-width:${fx(w * 0.22)};stroke-linecap:round"/>`
  );
}

/**
 * Storm: a thunderstorm crossing the plains: banks of cloud rolling over,
 * lightning, rain, a wind pump spinning, wheat bending and a farmhouse with its
 * lights on.
 */
function storm(r) {
  const { W, H, M, wide } = view();
  const hy = H * 0.8; // the plain's edge
  const base = H * (wide ? 0.42 : 0.5); // the underside of the cloud
  const at = (y) => fx((y / H) * 100); // a height as a % of the window
  let h =
    STORM_PAINT +
    el('bg-glow', {
      background: `linear-gradient(#262c38, #333b49 ${at(base * 0.8)}%, #4d5a68 ${at(base * 1.04)}%, #8d9a96 ${at(hy * 0.88)}%, #d8cb9a ${at(hy * 0.97)}%, #e9d69a ${at(hy)}%)`,
    });
  // rain coming down far off, in curtains: [x, width, how far the wind carries it]. Each is eight thin
  // ones, one narrower than the other, so that it has soft sides
  let curtains = '';
  for (const [x, w, s] of [
    [0.02, 0.34, 0.1],
    [0.24, 0.24, 0.08],
    [0.93, 0.26, 0.09],
  ])
    for (let k = 0; k < 8; k++) {
      const half = w * (0.5 - k * 0.052);
      const mid = W * x + M * w * 0.035 * Math.sin(k * 2.4);
      curtains += poly(
        [
          [mid - M * half, base],
          [mid + M * half, base],
          [mid + M * (half * 1.12 - s), hy],
          [mid - M * (half * 1.12 + s), hy],
        ],
        'fill:url(#bd-rain);fill-opacity:.17'
      );
    }
  h += strip(curtains, base - 2, hy);
  // two bolts, taking turns, and the light of the first inside the cloud above it
  const bx = W * 0.7;
  layout.storm = { base, hy };
  h += strike(r, bx, base + M * 0.03, hy, M, 'bd-bolt', { '--d': '11s', '--delay': '-0.6s' });
  h += strike(r, W * (wide ? 0.56 : 0.3), base + M * 0.03, hy, M, 'bd-bolt bd-second', {
    '--d': '11s',
    '--delay': '-6.1s',
  });
  h += '<div class="bg-full bd-behindcloud"></div>'; // (the win's bolts go here, coming out from behind the cloud)
  // the thunderhead: bank on bank of cloud, each drifting. A bank along `y`,
  // its lumps about `s` (of M) across, painted with the gradient `id`:
  const bank = (y, s, id, i) => {
    const [x0, y0, tall] = [-M * 0.12, Math.max(-M * 0.02, y - M * s * 1.05), M * s * 2.1];
    return sprite(
      'bg-float',
      x0,
      y0,
      W + M * 0.24,
      tall,
      `${fx(x0)} ${fx(y0)} ${fx(W + M * 0.24)} ${fx(tall)}`,
      cloudBank(r, W, M, y, s, id),
      {
        '--dx': `${fx(M * 0.1 * (i % 2 ? 1 : -1))}px`,
        '--dy': '0px',
        '--d': `${13 + i * 3}s`,
        '--delay': `${-i * 5}s`,
      }
    );
  };
  h += bank(H * 0.02, 0.2, 'bd-c3', 0) + bank(base * 0.3, 0.19, 'bd-c1', 1);
  const g = M * 0.95;
  h += el('bd-cloudlight', {
    left: `${fx(bx - M * 0.05 - g / 2)}px`,
    top: `${fx(base * 0.55 - g * 0.34)}px`,
    width: `${fx(g)}px`,
    height: `${fx(g * 0.68)}px`,
  });
  h += bank(base * 0.56, 0.17, 'bd-c2', 2) + bank(base * 0.78, 0.15, 'bd-c1', 3);
  // the shelf along its front: long smooth steps, with a ragged lower edge
  let shelf = '';
  for (const [k, c] of [
    [0, '#3f4959'],
    [0.04, '#434d5f'],
    [0.075, '#39424f'],
  ])
    shelf += `<path d="M${fx(-W * 0.05)} ${fx(base + M * (k - 0.12))}Q${fx(W * 0.45)} ${fx(base + M * (k + 0.03))} ${fx(W * 1.05)} ${fx(base + M * (k - 0.09))}V${fx(base + M * (k - 0.02))}Q${fx(W * 0.45)} ${fx(base + M * (k + 0.1))} ${fx(-W * 0.05)} ${fx(base + M * (k - 0.045))}Z" style="fill:${c}"/>`;
  const tatters = Math.max(22, Math.round((W / M) * 16));
  for (let i = 0; i <= tatters; i++) {
    const x = (W * (i + between(r, -0.3, 0.3))) / tatters;
    shelf += `<ellipse cx="${fx(x)}" cy="${fx(base + M * (0.062 - (x / W - 0.46) ** 2 * 0.36))}" rx="${fx(M * between(r, 0.05, 0.085))}" ry="${fx(M * between(r, 0.022, 0.045))}" style="fill:url(#bd-c4)"/>`;
  }
  h += strip(shelf, base - M * 0.16, base + M * 0.14);
  h += '<div class="bg-full bd-lightsky"></div>'; // (and the light they throw on it here)
  // the plain: a line of poles, a farmhouse, the wind pump's tower
  let plain =
    land(
      [
        [0, hy - M * 0.012],
        [W * 0.3, hy - M * 0.03],
        [W * 0.65, hy - M * 0.008],
        [W, hy - M * 0.02],
      ],
      W,
      H,
      '#4e5648'
    ) +
    land(
      [
        [0, hy + M * 0.02],
        [W * 0.5, hy + M * 0.005],
        [W, hy + M * 0.025],
      ],
      W,
      H,
      '#6d673f'
    );
  // the poles, far to near: [x, y below the horizon (of M), height (of M)]
  const poles = (
    wide
      ? [
          [0.36, 0, 0.09],
          [0.29, 0.012, 0.13],
          [0.19, 0.03, 0.19],
          [0.04, 0.06, 0.28],
        ]
      : [
          [0.5, 0, 0.08],
          [0.4, 0.012, 0.115],
          [0.26, 0.03, 0.17],
          [0.05, 0.065, 0.25],
        ]
  ).map(([x, y, s]) => [W * x, hy + M * y, M * s]);
  plain += powerLine(poles);
  plain += put(FARMHOUSE, W * (wide ? 0.55 : 0.6), hy + M * 0.015, (M * 0.13) / 40);
  // (it stands just behind where the wheat begins: between the stalks its legs would only be seen in pieces)
  const [wx, foot] = [W * (wide ? 0.94 : 0.885), H * (wide ? 0.95 : 0.93) - M * 0.14];
  const top = Math.min(H * (wide ? 0.53 : 0.64), foot - M * 0.27); // (never a stump: in a window that's nearly square, it reaches up before the cloud)
  plain += pumpTower(wx, foot, top, M);
  plain += `<rect x="0" y="${fx(H * 0.935)}" width="${fx(W)}" height="${fx(H * 0.07)}" style="fill:url(#bd-wheat);fill-opacity:.8"/>`;
  h += stays(strip(plain, Math.min(hy - M * 0.3, top - M * 0.08)));
  const fs = M * 0.17;
  h += sprite('bg-spin', wx - fs / 2, top - fs / 2, fs, fs, '-52 -52 104 104', PUMP_FAN, { '--d': '2.6s' });
  // wheat, three rows of it, leaning with the wind
  for (let j = 0; j < 3; j++) {
    const y = H * (wide ? 0.95 : 0.93) + (j * H * 0.07) / 2 + M * 0.05;
    const c = ['#7d7040', '#a08a45', '#c4a54e'][j];
    const [y0, tall] = [y - M * 0.205, M * 0.21];
    h += sprite(
      'bd-wheat',
      -M * 0.06,
      y0,
      W + M * 0.12,
      tall,
      `${fx(-M * 0.06)} ${fx(y0)} ${fx(W + M * 0.12)} ${fx(tall)}`,
      wheatRow(r, W, y, M, c),
      {
        '--d': `${fx(1.7 + j * 0.25)}s`,
        '--delay': `${fx(-j * 0.6)}s`,
      }
    );
  }
  // the rain near us, driven sideways: a sheet of it, turned, big enough to cover the corners
  const [rw, rh] = [W + H * 0.2, H + W * 0.2];
  h += `<div class="bd-squall" style="left:${fx((W - rw) / 2)}px;top:${fx((H - rh) / 2)}px;width:${fx(rw)}px;height:${fx(rh)}px">${rainSheet(r, rw, rh, M * 0.075, 3300, 'stroke:#dfe9f7;stroke-opacity:.3;stroke-width:1.2', 0.42)}</div>`;
  return h;
}

/** Win: the storm breaks: bolt after bolt right across the plain, the whole sky lit by each. */
function stormWin(r, W, H) {
  const M = Math.min(W, H);
  const { base, hy } = layout.storm;
  let bolts = '';
  let light = '';
  // (two a second, and the theme's own bolt makes three at the very most: more
  // flashes than that in a second can harm people with epilepsy)
  [0.2, 0.62, 0.38, 0.84, 0.12, 0.54].forEach((k, i) => {
    const t = { '--t': `${fx(0.1 + i * 0.5)}s` };
    const x = W * (k + between(r, -0.04, 0.04));
    bolts += strike(r, x, base - M * 0.04, hy + M * between(r, 0, 0.03), M, 'bd-strike', t);
    // (the whole sky lights up for one, and the cloud above it for the next)
    const [w, y, tall] = i % 2 ? [M * 1.1, base - M * 0.42, M * 0.6] : [W * 1.5, 0, hy];
    light += el('bd-skylight', {
      left: `${fx(x - w / 2)}px`,
      top: `${fx(y)}px`,
      width: `${fx(w)}px`,
      height: `${fx(tall)}px`,
      ...t,
    });
  });
  return [bolts, light];
}

// ======================================================================
// Lantern
// ======================================================================
// A sky lantern, paper round a flame, about 50 x 72 on (0, 0): bright low down
// where the flame is, its ribs showing through. Then the light round it.
const PAPER =
  '<path d="M-20 -36C-10 -43 10 -43 20 -36C28 -14 25 14 17 32H-17C-25 14 -28 -14 -20 -36Z" style="fill:url(#bd-paper)"/><path d="M-20 -36C-10 -43 10 -43 20 -36C10 -31 -10 -31 -20 -36Z" style="fill:#ffb45c;fill-opacity:.75"/><path d="M-9 -33C-14 -10 -12 14 -8 32M9 -33C14 -10 12 14 8 32M-24.6 -8Q0 0 24.6 -8M-23 12Q0 20 23 12" style="fill:none;stroke:#c9581e;stroke-opacity:.38;stroke-width:1.3"/><ellipse cx="0" cy="32" rx="17" ry="4.6" style="fill:#8a3512"/><ellipse cx="0" cy="31.4" rx="14" ry="3.2" style="fill:#fff3c4"/><path d="M0 18C6 25 5 31 0 32C-5 31 -6 25 0 18Z" style="fill:#fffbe6"/>';
const HALO = '<ellipse cx="0" cy="6" rx="50" ry="50" style="fill:url(#bd-halo)"/>';
/** A small lantern far off at (x, y), s tall: just its shape and its light. */
const farLantern = (x, y, s) =>
  `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(s * 1.5)}" style="fill:url(#bd-halo)"/><path d="M${fx(x - s * 0.36)} ${fx(y - s * 0.5)}h${fx(s * 0.72)}l${fx(-s * 0.08)} ${fx(s)}h${fx(-s * 0.56)}Z" style="fill:url(#bd-paper)"/>`;
// A lantern let go on the water, on (0, 0): a lit paper box on a lotus, 60 across.
const LOTUS =
  '<path d="M-13 -26H13L15 0H-15Z" style="fill:url(#bd-paper)"/><path d="M-4.4 -26L-5 0M4.4 -26L5 0M-13.6 -17H13.6" style="stroke:#c9581e;stroke-opacity:.4;stroke-width:1.1"/><path d="M-30 0Q-22 -10 -14 0Q-8 -12 0 0Q8 -12 14 0Q22 -10 30 0Q20 11 0 11T-30 0Z" style="fill:#f08fb0"/><path d="M-22 2Q-14 -5 -8 3Q0 -6 8 3Q14 -5 22 2Q14 10 0 10T-22 2Z" style="fill:#ffb9cf"/>';
/** A pagoda with `n` roofs standing on (0, 0), about 1.25 w across at the lowest, lit from inside. */
function pagoda(n, w) {
  let s = '';
  let y = 0;
  for (let k = 0; k < n; k++) {
    const q = w * (1 - k * 0.15);
    const t = 15 - k * 0.6; // how high this floor's room is
    const eaves = `M${fx(-q * 0.62)} ${fx(y - t + 1)}`;
    const posts = [-0.34, -0.17, 0, 0.17, 0.34].map((p) => `M${fx(q * p)} ${fx(y)}V${fx(y - t)}`).join('');
    s +=
      `<path d="M${fx(-q * 0.34)} ${fx(y)}V${fx(y - t)}H${fx(q * 0.34)}V${fx(y)}Z" style="fill:#ffb45c"/><path d="${posts}" style="stroke:#38213f;stroke-width:2.4"/>` +
      `<path d="${eaves}Q${fx(-q * 0.42)} ${fx(y - t - 2)} ${fx(-q * 0.28)} ${fx(y - t - 9)}H${fx(q * 0.28)}Q${fx(q * 0.42)} ${fx(y - t - 2)} ${fx(q * 0.62)} ${fx(y - t + 1)}Q${fx(q * 0.3)} ${fx(y - t + 3)} 0 ${fx(y - t + 3)}T${fx(-q * 0.62)} ${fx(y - t + 1)}Z" style="fill:#2c1a35"/>` +
      `<path d="${eaves}Q${fx(-q * 0.3)} ${fx(y - t + 3)} 0 ${fx(y - t + 3)}T${fx(q * 0.62)} ${fx(y - t + 1)}" style="fill:none;stroke:#ff9f43;stroke-opacity:.7;stroke-width:1"/>`;
    y -= t + 9;
  }
  return `${s}<path d="M0 ${fx(y)}V${fx(y - 16)}M-3 ${fx(y - 6)}H3M-2 ${fx(y - 10)}H2" style="stroke:#2c1a35;stroke-width:2"/>`;
}
// The fox in the boat, facing us, sitting at (0, 9.6): its tail behind it, then its robe, a paw and its head.
const BOAT_FOX =
  '<path d="M5 9Q19.6 9 20.6 -4Q21 -11 16 -15Q9.8 -10.4 10.8 -3Q10.8 3 4 4Z" style="fill:#ea7a34"/><path d="M16 -15Q10.6 -11 10.5 -5.4L14.6 -7.6L16.6 -5.2L20.7 -7.2Q20 -12 16 -15Z" style="fill:#ffe9d2"/>' +
  '<path d="M-8.4 9.6Q-8.4 -5 -4 -11.4H4Q8.4 -5 8.4 9.6Z" style="fill:#5d3a6b"/><path d="M-4.4 -10L0 -1.6L4.4 -10" style="fill:none;stroke:#c9a0c4;stroke-width:1.3"/><path d="M-5.6 -8Q-11 -4.6 -16.6 -3.6L-15 -.2Q-8 -2 -5 -4Z" style="fill:#4d2f5a"/>' +
  '<g transform="translate(0 -16) scale(1.12)"><path d="M-7.6 -2.4L-8.4 -11.6L-1.8 -6.6H1.8L8.4 -11.6L7.6 -2.4Q7.4 1.6 0 7Q-7.4 1.6 -7.6 -2.4Z" style="fill:#ea7a34"/><path d="M-6.9 -8.6L-6.3 -5L-4 -6.4ZM6.9 -8.6L6.3 -5L4 -6.4Z" style="fill:#2c1a35"/>' +
  '<path d="M-7.5 -.9Q-3 -1.2 0 3.4Q3 -1.2 7.5 -.9Q6.4 2.6 0 7Q-6.4 2.6 -7.5 -.9Z" style="fill:#ffe9d2"/><path d="M-3.4 -1.8h.01M3.4 -1.8h.01" style="stroke:#2c1a35;stroke-width:2.1;stroke-linecap:round"/><circle cx="0" cy="5.4" r="1.5" style="fill:#2c1a35"/></g>';
// A boat with an awning, 130 long on (0, 0): a fox in a robe with an oar, and a pole for a lantern.
const BOAT =
  '<ellipse cx="0" cy="18" rx="46" ry="3.4" style="fill:#160d22;fill-opacity:.4"/><path d="M-60 -6Q-40 10 0 10T60 -8Q50 16 30 18H-32Q-52 16 -60 -6Z" style="fill:#241531"/><path d="M-50 6Q-30 14 0 14T50 4" style="fill:none;stroke:#4d2f5a;stroke-width:1.4"/><path d="M-60 -6Q-40 10 0 10T60 -8" style="fill:none;stroke:#ff9f43;stroke-opacity:.6;stroke-width:1.6"/>' +
  '<path d="M-26 8V-28M26 8V-28" style="stroke:#241531;stroke-width:3"/><path d="M40 4V-30" style="stroke:#241531;stroke-width:2"/>' +
  BOAT_FOX +
  '<path d="M-10 -4.8L-58 14.6" style="stroke:#3a2146;stroke-width:1.9;stroke-linecap:round"/><path d="M-55 11.4Q-66 14 -72 21.4Q-62 22 -53.6 16Z" style="fill:#3a2146"/><circle cx="-16" cy="-2.2" r="2.1" style="fill:#2c1a35"/>' +
  '<path d="M-36 -26Q0 -52 36 -26Q0 -34 -36 -26Z" style="fill:#3a2146"/>';

// The paints of Lantern's drawings: lit paper, the light round it, the shore's shade on the water, and the lake.
const LANTERN_PAINT = defs(
  lin('bd-paper', [
    [0, '#e8762c'],
    [0.45, '#ff9f43'],
    [0.8, '#ffd27a'],
    [1, '#fff0bd'],
  ]) +
    rad('bd-halo', [
      [0, '#ffb45c', 0.55],
      [0.5, '#ff8f3c', 0.2],
      [1, '#ff8f3c', 0],
    ]) +
    lin('bd-shade', [
      [0, '#2c1a35', 0.8],
      [1, '#2c1a35', 0],
    ]) +
    lin('bd-lake', [
      [0, '#d58a6a'],
      [0.12, '#8d5f7c'],
      [0.5, '#4a3a66'],
      [1, '#2a2142'],
    ])
);
/** The tops of a line of hills along `base`, up to `amp` high and about `step` apart. */
function rollingHills(r, W, base, amp, step) {
  const pts = [];
  for (let x = 0; x < W; x += step * between(r, 0.6, 1.3)) pts.push([x, base - amp * between(r, 0.15, 1)]);
  // (a top close to the window's edge goes all the way to it: there's no room to come down)
  const last = pts[pts.length - 1];
  if (W - last[0] < step * 0.7) last[0] = W;
  else pts.push([W, base - amp * 0.4]);
  return pts;
}

/**
 * Lantern: a festival by a lake at nightfall: lanterns rising into the sky and
 * floating on the water, every light doubled in it, pagodas on the far shore
 * and a fox going by in a boat.
 */
function lantern(r) {
  const { W, H, M, wide } = view();
  const wy = H * (wide ? 0.72 : 0.7); // the lake's far shore
  const at = (y) => fx((wy / H) * 100 * y); // a height in the sky as a % of the window: 1 is the shore
  let h =
    LANTERN_PAINT +
    el('bg-glow', {
      background: `linear-gradient(#231b3d, #3e3058 ${at(0.34)}%, #6d4a78 ${at(0.66)}%, #b96a72 ${at(0.87)}%, #f0a067 ${at(1)}%)`,
    });
  let sky = '';
  for (let i = 0; i < 90; i++) {
    const y = r() * wy * 0.75;
    sky += `<circle cx="${fx(r() * W)}" cy="${fx(y)}" r="${fx(between(r, 0.5, 1.4))}" style="fill:#fff3e0;fill-opacity:${fx(between(r, 0.2, 0.75) * (1 - y / wy))}"/>`;
  }
  sky +=
    land(rollingHills(r, W, wy - M * 0.05, M * 0.2, M * 0.2), W, H, '#8a5672') +
    land(rollingHills(r, W, wy - M * 0.02, M * 0.12, M * 0.16), W, H, '#5f3f63');
  h += screen(sky) + '<div class="bg-full bd-nightfall"></div>'; // (the win warms the sky here, behind the shore)
  sky = '';
  // lanterns far off, behind the shore, that stay where they are (others climb, below)
  for (let i = 0; i < Math.round(wide ? 26 : 16); i++) {
    const y = r() ** 0.8;
    sky += farLantern(r() * W, wy * (0.04 + y * 0.8), M * (0.012 + 0.03 * r() * (1 - y * 0.5)));
  }
  // pagodas and houses on the shore: [x, roofs, width, size]. The tall one comes first
  let shore = '';
  const tall = wide ? 0.58 : 0.24;
  for (const [x, n, w, s] of wide
    ? [
        [tall, 5, 64, 0.36],
        [tall + (M / W) * 0.17, 1, 60, 0.24],
        [0.97, 2, 50, 0.27],
        [0.12, 2, 50, 0.24],
        [0.3, 1, 60, 0.2],
      ]
    : [
        [tall, 5, 64, 0.36],
        [0.41, 1, 60, 0.24],
        [0.86, 2, 50, 0.27],
        [0.72, 1, 60, 0.2],
      ])
    shore += put(pagoda(n, w), W * x, wy, (M * s) / 140);
  sky += shore;
  sky += land(
    [
      [0, wy - M * 0.012],
      [W * 0.4, wy - M * 0.004],
      [W * 0.62, wy - 1],
      [W, wy - M * 0.014],
    ],
    W,
    H,
    '#2c1a35'
  );
  // the lanterns near enough to see well: [x, y, size]
  const big = wide
    ? [
        [0.08, 0.3, 0.2],
        [0.9, 0.22, 0.17],
        [0.96, 0.5, 0.12],
        [0.3, 0.14, 0.1],
        [0.45, 0.34, 0.1],
      ]
    : [
        [0.13, 0.13, 0.2],
        [0.89, 0.24, 0.15],
        [0.62, 0.535, 0.13],
        [0.9, 0.5, 0.1],
        [0.42, 0.6, 0.075],
        [0.07, 0.42, 0.1],
      ];
  // the lake over the foot of all that, with the shore upside down in it, and every light: two sets of
  // glints taking turns
  sky +=
    `<rect x="0" y="${fx(wy)}" width="${fx(W)}" height="${fx(H - wy)}" style="fill:url(#bd-lake)"/>` +
    `<g transform="translate(0 ${fx(wy * 1.62)}) scale(1 -.62)" style="opacity:.34">${shore}</g>` +
    `<rect x="0" y="${fx(wy)}" width="${fx(W)}" height="${fx(M * 0.05)}" style="fill:url(#bd-shade)"/>`;
  const lights = big.map(([x, , s]) => [W * x, s]);
  for (let i = 0; i < 26; i++) lights.push([r() * W, between(r, 0.02, 0.07)]);
  const glints = ['', '', '']; // (the third set stays as it is)
  for (const [x, s] of lights) {
    for (let k = 0; k < 7; k++) {
      const w = M * s * between(r, 0.25, 0.8);
      const y = wy + M * 0.03 + (H - wy) * between(r, 0, 0.9);
      glints[k % 3] +=
        `<path d="M${fx(x - w / 2 + between(r, -4, 4))} ${fx(y)}h${fx(w)}" style="stroke:${pick(r, ['#ffb45c', '#ffd27a', '#ff9f43'])};stroke-opacity:${fx(between(r, 0.3, 0.75))};stroke-width:${fx(M * between(r, 0.003, 0.007))};stroke-linecap:round"/>`;
    }
  }
  h += stays(screen(sky + glints[2])) + '<div class="bg-full bd-onlake"></div>'; // (and the lake here, behind the boat)
  for (let k = 0; k < 2; k++) h += band('bv-shimmer', { '--delay': `${-k * 1.7}s` }, glints[k], wy);
  // small ones climbing from the far shore, on either side of the tall pagoda
  const clear = (M / W) * 12 + 3; // (how far from it, in % of the window)
  for (let i = 0; i < 9; i++) {
    const s = between(r, 5, 9);
    const x = between(r, 2, 94);
    const away = x + 1 - tall * 100;
    h += drifter(
      r,
      {
        x: Math.abs(away) < clear ? x - away + (away < 0 ? -clear : clear) : x,
        size: s,
        y0: `${fx(wy - M * 0.06)}px`,
        y1: '-14vh',
        fall: [34, 52],
        sway: [4, 7],
        swayX: between(r, 1, 3),
        turn: [-4, 4],
      },
      `<svg viewBox="-20 -20 40 40">${farLantern(0, 0, 13)}</svg>`
    );
  }
  for (const [x, y, k] of big) {
    const S = M * k * 1.6;
    h += sprite(
      'bg-float',
      W * x - S / 2,
      H * y - S / 2,
      S,
      S,
      '-52 -48 104 104',
      `<g transform="rotate(${fx(between(r, -7, 7))})">${HALO}${PAPER}</g>`,
      {
        '--dx': `${fx(M * between(r, -0.04, 0.04))}px`,
        '--dy': `${fx(-M * between(r, 0.05, 0.08))}px`,
        ...timing(r, 5, 8),
      }
    );
  }
  // the boat, and the lanterns let go on the water, each with its reflection
  const boat = `${BOAT}${put(PAPER, 40, -40, 0.32)}`;
  h += sprite(
    'bg-float',
    W * (wide ? 0.52 : 0.4) - M * 0.152,
    wy + M * (wide ? 0.05 : 0.012),
    M * 0.282,
    M * 0.22,
    '-76 -55 141 110',
    `<g transform="translate(0 27) scale(1 -.5)" style="opacity:.3">${boat}</g>${boat}`,
    {
      '--dx': `${fx(M * 0.16)}px`,
      '--dy': `${fx(M * 0.004)}px`,
      '--d': '19s',
      '--delay': '-8s',
    }
  );
  const afloat = wide
    ? [
        [0.08, 0.9, 0.15],
        [0.2, 0.96, 0.18],
        [0.92, 0.93, 0.18],
        [0.8, 0.86, 0.12],
        [0.7, 0.96, 0.13],
        [0.36, 0.89, 0.12],
      ]
    : [
        [0.05, 0.8, 0.13],
        [0.95, 0.775, 0.11],
        [0.93, 0.875, 0.16],
        [0.11, 0.905, 0.14],
        [0.36, 0.962, 0.2],
        [0.66, 0.975, 0.17],
      ];
  for (const [x, y, k] of afloat) {
    const S = M * k * 1.3;
    h += sprite(
      'bg-float',
      W * x - S / 2,
      H * y - S * 0.4,
      S,
      S * 0.75,
      '-45 -32 90 68',
      `<ellipse cx="0" cy="6" rx="44" ry="13" style="fill:url(#bd-halo)"/><g transform="translate(0 14) scale(1 -.5)" style="opacity:.35">${LOTUS}</g>${LOTUS}`,
      {
        '--dx': `${fx(M * between(r, 0.02, 0.05) * (r() < 0.5 ? -1 : 1))}px`,
        '--dy': `${fx(M * 0.012)}px`,
        ...timing(r, 3.6, 6),
      }
    );
  }
  layout.lantern = { wy };
  return h;
}

/**
 * Win: everyone lets go at once: lanterns by the dozen climb from beyond the
 * shore and from our side, and the sky and the lake warm with their light.
 */
function lanternWin(r, W, H) {
  const M = Math.min(W, H);
  const { wy } = layout.lantern;
  let far = el('bd-warmth', {});
  // far ones in handfuls, each handful one piece
  for (let i = 0; i < 9; i++) {
    const [w, t] = [M * 0.5, M * 0.36];
    let few = '';
    for (let k = 0; k < 6; k++) few += farLantern(between(r, 6, 94), between(r, 10, 62), between(r, 5, 10));
    far += sprite(
      'bd-lift',
      W * between(r, 0, 1) - w / 2,
      wy + M * between(r, -0.05, 0.1),
      w,
      t,
      '0 0 100 72',
      few,
      {
        '--up': `${fx(-wy * between(r, 0.75, 1.15))}px`,
        '--dx': `${fx(M * between(r, -0.08, 0.08))}px`,
        '--d': `${fx(between(r, 2.8, 3.3))}s`,
        '--t': `${fx(i * 0.08)}s`,
      }
    );
  }
  let near = '';
  for (let i = 0; i < 9; i++) {
    const S = M * between(r, 0.2, 0.34);
    near += sprite(
      'bd-lift',
      W * (((i * 0.618 + r() * 0.08) % 1) * 1.04 - 0.02) - S / 2,
      H + S * 0.1,
      S,
      S,
      '-52 -48 104 104',
      `<g transform="rotate(${fx(between(r, -8, 8))})">${HALO}${PAPER}</g>`,
      {
        '--up': `${fx(-H * between(r, 1.05, 1.3) - S)}px`,
        '--dx': `${fx(M * between(r, -0.14, 0.14))}px`,
        '--d': `${fx(between(r, 2.5, 3))}s`,
        '--t': `${fx(0.1 + i * 0.12)}s`,
      }
    );
  }
  const lake = el('bd-lakewarmth', { top: `${fx(wy)}px`, height: `${fx((H - wy) * 0.9)}px` });
  return [far, lake, near];
}

// ======================================================================
// Temple
// ======================================================================
// The glass: deep blues and rubies most of all, as in the great old windows,
// with gold, green, violet and white among them.
const G = {
  cobalt: '#1f3fae',
  blue: '#2f63d8',
  sky: '#6fb1f3',
  ruby: '#c21f3c',
  rose: '#ea5a6c',
  gold: '#f0b02e',
  straw: '#f8dd8c',
  green: '#1f9b6c',
  violet: '#7044c9',
  white: '#e6efff',
};
const CAME = '#0c0a1a'; // the lead between the pieces
/**
 * Pieces of coloured glass held in lead. piece(d, colour) adds one, in the
 * shape `d`: no two pieces of one colour come out quite alike, as in real old
 * glass. done(w) gives the lot, gathered by colour so that hundreds of pieces
 * are a few dozen shapes, with leads w wide between them. A piece that lies
 * over others (a flower on its ground) is on a higher `level`, 0 to 4.
 */
function glazing(r) {
  const levels = Array.from({ length: 5 }, () => new Map()); // each: colour -> its pieces, in one path
  return {
    // Add a piece of glass, the path d, a little lighter or darker than its colour. level: which of
    // the window's layers it goes in.
    piece(d, colour, level = 0) {
      const [to, k] = pick(r, [
        ['#ffffff', 0.34],
        ['#ffffff', 0.16],
        ['#ffffff', 0],
        [CAME, 0.18],
        [CAME, 0.36],
      ]);
      const c = mix(colour, to, k);
      const panes = levels[level];
      panes.set(c, (panes.get(c) || '') + d);
    },
    // the window, once all its pieces are in: a path for each colour on each layer, leaded with lines `w` thick
    done(w) {
      let s = '';
      for (const panes of levels) for (const [c, d] of panes) s += `<path d="${d}" style="fill:${c}"/>`;
      return `<g style="stroke:${CAME};stroke-width:${w};stroke-linejoin:round">${s}</g>`;
    },
  };
}
/** A closed shape through points, as path commands. */
const shape = (pts) => `M${pts.map(([x, y]) => `${tenth(x)} ${tenth(y)}`).join('L')}Z`;
/** A round piece of glass. */
const round = (x, y, q) => ring(tenth(x), tenth(y), tenth(q));
/** A piece of a ring: from angle a0 to a1 (degrees) and d0 to d1 from the middle. */
const wedge = (a0, a1, d0, d1) => {
  const mid = (a0 + a1) / 2;
  return shape([
    go(0, 0, a0, d0),
    go(0, 0, a0, d1),
    go(0, 0, mid, d1),
    go(0, 0, a1, d1),
    go(0, 0, a1, d0),
    go(0, 0, mid, d0),
  ]);
};
/**
 * Four round petals about (x, y), as one shape: each 0.62 q in radius, and that far out. turn: how
 * far round they're turned (degrees).
 */
const quatrefoil = (x, y, q, turn = 0) =>
  [0, 90, 180, 270].map((a) => ring(...go(x, y, a + turn, q * 0.62), q * 0.62)).join('');

/**
 * A medallion of glass about (x, y), q from its middle to its edge, turned `a` degrees: a ring of
 * small pieces (`rim`: their colours, by turns), a ground (`field`: its colour), and a flower
 * (`flower`: its colour). piece: from glazing().
 */
function medallion(piece, x, y, a, q, rim, field, flower) {
  /** A place on it: t degrees round, k (of q) from its middle. */
  const at = (t, k) => go(x, y, a + t, q * k);
  const n = 8;
  for (let i = 0; i < n; i++)
    piece(
      shape([
        at((i * 360) / n, 0.7),
        at((i * 360) / n, 1),
        at(((i + 0.5) * 360) / n, 1.04),
        at(((i + 1) * 360) / n, 1),
        at(((i + 1) * 360) / n, 0.7),
      ]),
      rim[i % rim.length],
      1
    );
  piece(round(x, y, q * 0.72), field, 2);
  for (let i = 0; i < 4; i++) piece(round(...at(i * 90 + 45, 0.36), q * 0.25), flower, 3);
  piece(round(x, y, q * 0.2), G.white, 4);
}
/**
 * A rose window, 100 from its middle to its rim, as two pictures: its glass,
 * and the stone tracery that goes over it. Twelve lights round an eye, twelve
 * more outside them, and a ring of small round ones at the rim, every one
 * filled with small leaded pieces: a border, a blue ground, and medallions.
 */
function roseWindow(r) {
  const { piece, done } = glazing(r);
  const blues = [G.cobalt, G.cobalt, G.blue, G.blue, G.sky];
  // the eye
  for (let i = 0; i < 8; i++) {
    piece(wedge(i * 45, i * 45 + 45, 4.4, 9.4), i % 2 ? G.ruby : G.blue);
    for (let k = 0; k < 2; k++)
      piece(wedge(i * 45 + k * 22.5, i * 45 + k * 22.5 + 22.5, 9.4, 13.2), (i + k) % 2 ? G.gold : G.green);
  }
  piece(round(0, 0, 4.4), G.straw, 1);
  // a light's glass, from d0 to d1 out: borders down its two sides in small
  // pieces (`borders`: their colours, by turns), a blue ground between them. In
  // degrees: mid, the angle of its middle; half, half its width; edge, half the
  // width of the ground
  const ground = (mid, half, edge, d0, d1, borders) => {
    let k = 0;
    for (let d = d0; d < d1; d += 4.6, k++)
      for (const side of [-1, 1])
        piece(
          wedge(mid + side * edge, mid + side * half, d, Math.min(d1, d + 4.6)),
          borders[k % borders.length]
        );
    for (const [a0, a1] of [
      [-edge, 0],
      [0, edge],
    ])
      for (let d = d0; d < d1;) {
        const next = d1 - d < 9 ? d1 : d + between(r, 4.5, 7.5);
        piece(wedge(mid + a0, mid + a1, d, next), pick(r, blues));
        d = next;
      }
  };
  for (let i = 0; i < 12; i++) {
    const a = i * 30;
    ground(a, 15, 7.4, 13.5, 47, [G.ruby, G.straw, G.ruby, G.green]);
    medallion(
      piece,
      ...go(0, 0, a, 37.4),
      a,
      6.2,
      [G.gold, G.ruby],
      i % 2 ? G.violet : G.ruby,
      i % 2 ? G.straw : G.sky
    );
    const [x, y] = go(0, 0, a, 25.5);
    piece(
      shape([go(x, y, a, 4.2), go(x, y, a + 90, 2.4), go(x, y, a + 180, 4.2), go(x, y, a - 90, 2.4)]),
      G.gold,
      2
    );
    const b = a + 15;
    ground(b, 15, 9.6, 47, 82, [G.ruby, G.white, G.green, G.gold]);
    medallion(
      piece,
      ...go(0, 0, b, 67.5),
      b,
      9,
      [G.gold, G.cobalt, G.ruby, G.cobalt],
      i % 2 ? G.green : G.ruby,
      i % 2 ? G.rose : G.gold
    );
    for (const d of [54, 78.6]) {
      const [px, py] = go(0, 0, b, d);
      const q = d > 60 ? 2.5 : 3.6;
      piece(
        shape([
          go(px, py, b, q * 1.2),
          go(px, py, b + 90, q),
          go(px, py, b + 180, q * 1.2),
          go(px, py, b - 90, q),
        ]),
        d > 60 ? G.straw : G.rose,
        2
      );
    }
  }
  for (let i = 0; i < 24; i++) {
    const a = i * 15 + 7.5;
    for (const [a0, a1] of [
      [-7.5, 0],
      [0, 7.5],
    ])
      piece(wedge(a + a0, a + a1, 82, 98), pick(r, blues));
    const [x, y] = go(0, 0, a, 91);
    for (let k = 0; k < 4; k++) piece(round(...go(x, y, a + k * 90, 3.5), 3), i % 2 ? G.ruby : G.gold, 1);
    piece(round(x, y, 1.9), i % 2 ? G.straw : G.white, 2);
  }
  const glass = `<circle r="99" style="fill:${G.cobalt}"/>${done(0.75)}<circle r="99" style="fill:url(#bd-shine)"/>`;
  // the stone: a disc with a hole for each light
  let holes = ring(0, 0, 12.4);
  for (let i = 0; i < 12; i++) {
    const a = i * 30;
    // a point t degrees from the light's middle, d from the window's
    const p = (t, d) =>
      go(0, 0, a + t, d)
        .map(fx)
        .join(' ');
    holes += `M${p(-7.4, 15.4)}L${p(-12.7, 38)}A8.5 8.5 0 0 1 ${p(12.7, 38)}L${p(7.4, 15.4)}Z`;
    const b = 15;
    holes += `M${p(b - 6.2, 50.4)}Q${p(b - 12.4, 57)} ${p(b - 13.3, 66.5)}A15.4 15.4 0 0 1 ${p(b + 13.3, 66.5)}Q${p(b + 12.4, 57)} ${p(b + 6.2, 50.4)}Q${p(b, 48.6)} ${p(b - 6.2, 50.4)}Z`;
    holes += ring(...go(0, 0, a, 54.2), 4.3) + ring(...go(0, 0, a, 80), 4);
  }
  for (let i = 0; i < 24; i++) holes += quatrefoil(...go(0, 0, i * 15 + 7.5, 91), 5.7, i * 15 + 7.5);
  const stone =
    `<path d="${ring(0, 0, 106)}${holes}" style="fill:#2a2450;fill-rule:evenodd"/><path d="${holes}" transform="translate(.5 .7)" style="fill:none;stroke:#7a70b8;stroke-opacity:.75;stroke-width:.8"/><path d="${holes}" style="fill:none;stroke:#0d0a20;stroke-width:.9"/>` +
    `<circle r="100.6" style="fill:none;stroke:#7a70b8;stroke-opacity:.55;stroke-width:1"/><circle r="105.6" style="fill:none;stroke:#8f86cc;stroke-opacity:.8;stroke-width:1.4"/>`;
  return [glass, stone];
}
/**
 * A tall pointed window, 40 wide and 200 high, its foot at (0, 0): borders in
 * small pieces, a blue diamond ground, three medallions and a roundel. alt:
 * which of two sets of colours.
 */
function lancet(r, alt) {
  const { piece, done } = glazing(r);
  for (let y = 0, k = 0; y > -196; y -= 7, k++)
    for (const side of [-1, 1])
      piece(
        shape([
          [side * 18, y],
          [side * 13.4, y],
          [side * 13.4, y - 7],
          [side * 18, y - 7],
        ]),
        [G.ruby, G.straw, alt ? G.green : G.blue, G.gold][k % 4]
      );
  // diamonds, blue, with a gold or red one here and there where the lines cross
  for (let j = 0, y = -5; y > -200; j++, y -= 5.5)
    for (let x = j % 2 ? -6.7 : -13.4; x < 14; x += 13.4) {
      const c =
        (j * 7 + Math.round(x)) % 9 === 0
          ? pick(r, [G.gold, G.rose])
          : pick(r, [G.cobalt, G.cobalt, G.blue, G.blue, G.sky, alt ? G.violet : G.blue]);
      piece(
        shape([
          [x, y - 5.5],
          [Math.min(13.4, x + 6.7), y],
          [x, y + 5.5],
          [Math.max(-13.4, x - 6.7), y],
        ]),
        c
      );
    }
  const fields = alt ? [G.green, G.ruby, G.violet] : [G.ruby, G.violet, G.ruby];
  fields.forEach((field, i) => {
    const y = -28 - i * 46;
    for (let k = 0; k < 12; k++)
      piece(
        shape([
          go(0, y, k * 30, 9.4),
          go(0, y, k * 30, 12.8),
          go(0, y, k * 30 + 30, 12.8),
          go(0, y, k * 30 + 30, 9.4),
        ]),
        k % 2 ? G.gold : G.cobalt,
        1
      );
    piece(round(0, y, 9.4), field, 2);
    for (let k = 0; k < 4; k++)
      piece(round(...go(0, y, k * 90, 4.6), 3.7), [G.straw, G.sky][(i + alt) % 2], 3);
    piece(round(0, y, 2.6), G.white, 4);
  });
  for (let k = 0; k < 8; k++)
    piece(
      shape([
        go(0, -167, k * 45, 3.4),
        go(0, -167, k * 45, 9.6),
        go(0, -167, k * 45 + 45, 9.6),
        go(0, -167, k * 45 + 45, 3.4),
      ]),
      k % 2 ? G.rose : G.gold,
      1
    );
  piece(round(0, -167, 3.4), G.white, 2);
  const opening = 'M-18 0V-160Q-18 -184 0 -200Q18 -184 18 -160V0Z';
  return `<clipPath id="bd-lancet"><path d="${opening}"/></clipPath><g clip-path="url(#bd-lancet)">${done(0.9)}<path d="M-18 -51H18M-18 -97H18M-18 -143H18" style="stroke:${CAME};stroke-width:2"/></g><path d="M-19 0V-160Q-19 -185 0 -202Q19 -185 19 -160V0Z" style="fill:none;stroke:#4d4580;stroke-width:4"/><path d="M-21.4 0V-160Q-21.4 -187 0 -205Q21.4 -187 21.4 -160V0" style="fill:none;stroke:#8077bd;stroke-opacity:.6;stroke-width:1"/>`;
}
const BEAMS = [G.ruby, G.gold, '#3f8df2', G.violet, '#e05fb2', '#4fc7e8']; // the colours of the light coming through

// The paints of Temple's drawings: a pillar, the shine on the rose window and its
// light on the wall, the floor, and the coloured light: a shaft and a spot of each.
const TEMPLE_PAINT = defs(
  lin(
    'bd-pillar',
    [
      [0, '#17132f'],
      [0.28, '#4a4279'],
      [0.5, '#6a61a3'],
      [0.72, '#3a3364'],
      [1, '#141029'],
    ],
    [0, 0, 1, 0]
  ) +
    rad('bd-shine', [
      [0, '#ffffff', 0.3],
      [0.55, '#ffffff', 0.06],
      [1, '#0a0820', 0.32],
    ]) +
    rad('bd-roseglow', [
      [0, '#9fb8ff', 0.5],
      [0.5, '#c77df0', 0.22],
      [1, '#c77df0', 0],
    ]) +
    lin('bd-floor', [
      [0, '#332b5e'],
      [1, '#181433'],
    ]) +
    BEAMS.map(
      (c, i) =>
        lin(`bd-ray${i}`, [
          [0, c, 0],
          [0.07, c, 0.48],
          [0.6, c, 0.2],
          [1, c, 0.05],
        ]) +
        rad(`bd-spot${i}`, [
          [0, c, 0.8],
          [0.6, c, 0.36],
          [1, c, 0],
        ])
    ).join('')
);
/** A bundle of three pillars about `px`, from `top` down to its base at `by`, which goes on to `foot`. pw: the middle one's width. */
function pillar(px, top, by, foot, pw) {
  let h = '';
  for (const [d, k] of [
    [-0.62, 0.55],
    [0.62, 0.55],
    [0, 1],
  ])
    h += `<rect x="${fx(px + d * pw - (pw * k) / 2)}" y="${fx(top)}" width="${fx(pw * k)}" height="${fx(foot - top)}" style="fill:url(#bd-pillar)"/>`;
  return `${h}<path d="M${fx(px - pw * 1.05)} ${fx(by)}H${fx(px + pw * 1.05)}L${fx(px + pw * 1.25)} ${fx(by + pw * 0.4)}V${fx(foot)}H${fx(px - pw * 1.25)}V${fx(by + pw * 0.4)}Z" style="fill:#3a3364"/><path d="M${fx(px - pw * 1.05)} ${fx(by)}H${fx(px + pw * 1.05)}" style="stroke:#8077bd;stroke-opacity:.7;stroke-width:1.6"/>`;
}
/** A candle standing on (x, y), its top at `tip`, w wide. */
const waxCandle = (x, y, tip, w) =>
  `<path d="M${fx(x - w / 2)} ${fx(y)}V${fx(tip)}Q${fx(x)} ${fx(tip - w * 0.3)} ${fx(x + w / 2)} ${fx(tip)}V${fx(y)}Z" style="fill:#efe4cf"/>` +
  // its far side in shade, the glow of the flame in the wax, the wax that ran down it, the wick
  `<path d="M${fx(x + w * 0.1)} ${fx(y)}V${fx(tip - w * 0.1)}L${fx(x + w / 2)} ${fx(tip)}V${fx(y)}Z" style="fill:#b9a7b8;fill-opacity:.7"/>` +
  `<path d="M${fx(x - w * 0.5)} ${fx(tip + w)}V${fx(tip)}Q${fx(x)} ${fx(tip - w * 0.3)} ${fx(x + w * 0.5)} ${fx(tip)}V${fx(tip + w * 0.7)}Q${fx(x)} ${fx(tip + w * 1.7)} ${fx(x - w * 0.5)} ${fx(tip + w)}Z" style="fill:#ffd9a0;fill-opacity:.75"/>` +
  `<path d="M${fx(x - w * 0.58)} ${fx(tip + w * 0.02)}Q${fx(x)} ${fx(tip - w * 0.36)} ${fx(x + w * 0.58)} ${fx(tip + w * 0.02)}Q${fx(x + w * 0.62)} ${fx(tip + w * 0.3)} ${fx(x + w * 0.44)} ${fx(tip + w * 0.26)}V${fx(tip + w * 0.92)}a${fx(w * 0.09)} ${fx(w * 0.11)} 0 0 1 ${fx(-w * 0.18)} 0V${fx(tip + w * 0.3)}Q${fx(x)} ${fx(tip + w * 0.42)} ${fx(x - w * 0.16)} ${fx(tip + w * 0.3)}V${fx(tip + w * 1.5)}a${fx(w * 0.1)} ${fx(w * 0.13)} 0 0 1 ${fx(-w * 0.2)} 0V${fx(tip + w * 0.28)}Q${fx(x - w * 0.64)} ${fx(tip + w * 0.32)} ${fx(x - w * 0.58)} ${fx(tip + w * 0.02)}Z" style="fill:#fff6e2"/>` +
  `<path d="M${fx(x)} ${fx(tip - w * 0.08)}v${fx(-w * 0.3)}" style="stroke:#3a2a30;stroke-width:${fx(w * 0.09)};stroke-linecap:round"/>`;
/** The flame of a candle w wide with its top at (x, y), and its light, flickering: once in so many seconds, that far into it. */
const candleFlame = (x, y, w, secs, into) =>
  el(
    'bd-candle',
    {
      left: `${fx(x - w * 3.3)}px`,
      top: `${fx(y - w * 4.2)}px`,
      width: `${fx(w * 6.6)}px`,
      height: `${fx(w * 6.6)}px`,
      '--d': `${fx(secs)}s`,
      '--delay': `${fx(-into)}s`,
    },
    `<svg viewBox="-33 -33 66 66"><path d="M0 -11C6 -2 4.5 7 0 7.5C-4.5 7 -6 -2 0 -11Z" style="fill:#ffd27a"/><path d="M0 -4q3 6 0 11q-3 -5 0 -11Z" style="fill:#fffbe6"/></svg>`
  );

/**
 * Temple: inside a great stone hall at twilight: a rose window high up and a
 * row of tall ones under it, their colours falling in shafts and lying on the
 * floor, pillars, and candles burning.
 */
function temple(r) {
  const { W, H, M, wide } = view();
  const fy = H * (wide ? 0.8 : 0.76); // where the floor meets the far wall
  const vx = W / 2;
  let h = TEMPLE_PAINT + el('bg-glow', { background: 'linear-gradient(#141030, #241e4a 60%, #2f2859)' });
  // the far wall's stones
  let joints = '';
  const bh = M * 0.075;
  for (let j = 0, y = 0; y < fy; j++, y += bh) {
    joints += `M0 ${fx(y)}H${fx(W)}`;
    for (let x = (j % 2) * bh; x < W; x += bh * 2) joints += `M${fx(x)} ${fx(y)}v${fx(bh)}`;
  }
  let wall = `<path d="${joints}" style="fill:none;stroke:#0d0a22;stroke-opacity:.35;stroke-width:1.2"/>`;
  // the windows. The tall ones, in two sets of colours, are drawn once each and used again: [x, height]
  // (the rose stays clear of the arch overhead: in a wider window it's no bigger than that leaves)
  const [rx, ry, rr] = wide ? [vx, H * 0.27, H * 0.24] : [vx, H * 0.2, Math.min(W * 0.335, H * 0.185)];
  wall += `<circle cx="${fx(rx)}" cy="${fx(ry)}" r="${fx(rr * 1.7)}" style="fill:url(#bd-roseglow)"/>`;
  const tall = wide
    ? [
        [-0.585, 0.36],
        [-0.39, 0.42],
        [-0.13, 0.22],
        [0, 0.25],
        [0.13, 0.22],
        [0.39, 0.42],
        [0.585, 0.36],
      ].filter(([x]) => W / 2 - H * (Math.abs(x) + 0.04) > W * 0.045 + M * 0.08) // (none half behind a pillar)
    : [
        [-0.28, 0.19],
        [-0.14, 0.215],
        [0, 0.225],
        [0.14, 0.215],
        [0.28, 0.19],
      ];
  tall.forEach(([x, t], i) => {
    const S = (H * t) / 205;
    const [X, Y] = [vx + (wide ? H : W) * x, fy - H * 0.035];
    const drawing =
      i < 2
        ? `<g id="bd-tall${i}">${lancet(r, i).replaceAll('bd-lancet', `bd-lancet${i}`)}</g>`
        : `<use href="#bd-tall${i % 2}"/>`;
    wall += put(drawing, X, Y, S, S);
  });
  h += strip(wall, 0, fy) + '<div class="bg-full bd-onwall"></div>'; // (the win lights the wall here)
  // the rose window: its glass, light moving behind it, and the stone in front
  const [glass, stone] = roseWindow(r);
  const Q = rr * 1.06;
  const spot = [rx - Q, ry - Q, Q * 2, Q * 2, '-106 -106 212 212'];
  h += stays(sprite('', ...spot, glass));
  h += el(
    'bd-behind',
    {
      left: `${fx(rx - rr)}px`,
      top: `${fx(ry - rr)}px`,
      width: `${fx(rr * 2)}px`,
      height: `${fx(rr * 2)}px`,
    },
    '<div class="bd-sheen"></div><div class="bd-sheen bd-sheen-b"></div>'
  );
  h += sprite('', ...spot, stone);
  // the floor, running toward us in squares
  const deep = H - fy;
  let floor = `<rect x="0" y="${fx(fy)}" width="${fx(W)}" height="${fx(deep)}" style="fill:url(#bd-floor)"/>`;
  const lines = [0, 0.06, 0.14, 0.25, 0.4, 0.6, 0.85, 1.15]; // the rows of squares, far to near
  const size = (t) => M * 0.11 * (1 + t * 1.5); // a square's width there
  const cols = Math.ceil(W / (M * 0.22)) + 1;
  const squares = []; // for the win: [row, its corners]
  for (let j = 0; j < lines.length - 1; j++) {
    const [w0, w1] = [size(lines[j]), size(lines[j + 1])];
    let dark = '';
    for (let i = -cols; i < cols; i++) {
      if (vx + i * w0 > W + w0 || vx + (i + 1) * w0 < -w0) continue;
      const [y0, y1] = [fy + deep * lines[j], fy + deep * lines[j + 1]];
      const corners = [
        [vx + i * w0, y0],
        [vx + (i + 1) * w0, y0],
        [vx + (i + 1) * w1, y1],
        [vx + i * w1, y1],
      ].map((p) => p.map(fx));
      squares.push([j, corners]);
      if ((i + j) % 2 === 0) dark += shape(corners);
    }
    floor += `<path d="${dark}" style="fill:#4a417d;fill-opacity:.55"/>`;
  }
  floor += `<path d="M0 ${fx(fy)}H${fx(W)}" style="stroke:#0d0a22;stroke-width:3"/><path d="M0 ${fx(fy + 2)}H${fx(W)}" style="stroke:#8077bd;stroke-opacity:.4"/>`;
  h += stays(strip(floor, fy - 4)) + '<div class="bg-full bd-onfloor"></div>'; // (and the floor here)
  layout.temple = { rose: [rx, ry, rr], squares, fy };
  // the shafts of light from the rose and the colours they leave on the floor,
  // in two sets that brighten in turn: [x (of its half), colour]
  const light = ['', ''];
  [-0.36, -0.2, -0.05, 0.1, 0.24, 0.4].forEach((x, c) => {
    light[c % 2] += poly(
      [
        [rx + rr * (x * 0.8 - 0.1), ry + rr * 0.97],
        [rx + rr * (x * 0.8 + 0.1), ry + rr * 0.97],
        [vx + M * (x * 1.1 + 0.1), H * 0.97],
        [vx + M * (x * 1.1 - 0.1), H * 0.97],
      ],
      `fill:url(#bd-ray${c})`
    );
  });
  [
    [-0.3, 0.3, 0],
    [-0.16, 0.62, 1],
    [0.02, 0.34, 2],
    [0.19, 0.66, 4],
    [0.33, 0.34, 5],
    [0, 0.86, 3],
    [-0.36, 0.8, 5],
    [0.38, 0.86, 0],
  ].forEach(([x, y, c]) => {
    light[c % 2] +=
      `<ellipse cx="${fx(vx + M * x)}" cy="${fx(fy + deep * y)}" rx="${fx(M * (0.08 + y * 0.07))}" ry="${fx(M * (0.022 + y * 0.03))}" style="fill:url(#bd-spot${c})"/>`;
  });
  light.forEach((l, i) => {
    h += band('bd-light', { '--delay': `${-i * 4.5}s`, '--dots': 2 }, l, ry + rr * 0.97);
  });
  // pillars at the two sides, their arches springing overhead, and candles at their feet
  const pw = M * (wide ? 0.085 : 0.062);
  const [by, foot] = [H * (wide ? 0.875 : 0.9), H * (wide ? 0.95 : 0.942)]; // the top and the foot of the pillars' bases
  let frame = '';
  for (const s of [-1, 1]) {
    const from = s < 0 ? 0 : W;
    const x = (t) => fx(from - s * M * t); // t (of M) in from that side
    const reach = wide ? 0.42 : 0.4;
    frame += `<path d="M${x(0)} 0V${fx(H * 0.3)}Q${x(0.02)} ${fx(H * 0.1)} ${x(reach)} 0Z" style="fill:#18142f"/><path d="M${x(0.05)} ${fx(H * 0.32)}Q${x(0.06)} ${fx(H * 0.1)} ${x(reach + 0.02)} -4" style="fill:none;stroke:#5a5190;stroke-width:${fx(M * 0.018)}"/><path d="M${x(0.056)} ${fx(H * 0.32)}Q${x(0.066)} ${fx(H * 0.1)} ${x(reach + 0.026)} -4" style="fill:none;stroke:#8f86cc;stroke-opacity:.7;stroke-width:1.4"/>`;
    const px = from - s * W * (wide ? 0.045 : 0.03);
    frame += pillar(px, 0, by, foot, pw);
  }
  // the candles, on the floor in front of them: [in from the side (of M), height, width]
  const flames = [];
  for (const s of [-1, 1]) {
    for (const [i, [d, t, k]] of [
      [0.05, 0.13, 0.03],
      [0.105, 0.09, 0.026],
      [0.155, 0.055, 0.028],
    ].entries()) {
      const [x, y, w] = [(s < 0 ? 0 : W) - s * M * d, H * 0.995 - M * 0.01 * i, M * k];
      const tip = y - M * (t + (s > 0 ? 0.02 * ((i + 1) % 2) : 0));
      frame +=
        `<ellipse cx="${fx(x + w * 0.15)}" cy="${fx(y - w * 0.02)}" rx="${fx(w * 1.05)}" ry="${fx(w * 0.24)}" style="fill:#0d0a22;fill-opacity:.55"/>` +
        waxCandle(x, y, tip, w);
      flames.push([x, tip, w]);
    }
  }
  h += screen(frame);
  for (const [x, y, w] of flames) h += candleFlame(x, y, w, between(r, 1.3, 2.2), r() * 2);
  // dust in the light
  for (let i = 0; i < 12; i++)
    h += el('bg-shape bg-float bd-mote', {
      left: `${fx(between(r, 18, 82))}%`,
      top: `${fx(between(r, 40, 92))}%`,
      opacity: fx(between(r, 0.4, 0.9)),
      '--dx': `${fx(between(r, -4, 4))}vmin`,
      '--dy': `${fx(between(r, -8, -3))}vmin`,
      ...timing(r, 5, 9),
    });
  return h;
}

/**
 * Win: the sun comes through: the rose window blazes behind its stone, its
 * colours run over the hall's floor square by square, and light fills the air.
 */
function templeWin(r, W, H) {
  const M = Math.min(W, H);
  const { rose, squares, fy } = layout.temple;
  const [rx, ry, rr] = rose;
  const S = rr * 4.4;
  const wall = el('bd-flare bd-blaze', {
    left: `${fx(rx - S / 2)}px`,
    top: `${fx(ry - S / 2)}px`,
    width: `${fx(S)}px`,
    height: `${fx(S)}px`,
  });
  const glass = '<div class="bd-sunlit"></div>';
  // the floor, a row at a time from the wall to us, over and over in new colours
  let floor = '';
  const rows = Math.max(...squares.map((q) => q[0])) + 1;
  for (let pass = 0; pass < 2; pass++)
    for (let j = 0; j < rows; j++) {
      const row = squares.filter((q) => q[0] === j);
      let lit = '';
      for (const [, corners] of row) if (r() < 0.62) lit += poly(corners, `fill:${pick(r, BEAMS)}`);
      const ys = row[0][1].map((p) => p[1]);
      floor += band(
        'bd-square',
        { '--t': `${fx(0.15 + pass * 1.05 + j * 0.16)}s` },
        lit,
        Math.min(...ys),
        Math.max(...ys)
      );
    }
  // specks of coloured light coming down from the window
  let specks = '';
  for (let i = 0; i < 6; i++) {
    const bits = [];
    for (let k = 0; k < 16; k++) {
      const c = pick(r, BEAMS);
      bits.push([
        M * between(r, -0.17, 0.17),
        M * between(r, -0.17, 0.17),
        M * between(r, 0.012, 0.034),
        `radial-gradient(closest-side, #fff, ${c} 45%, transparent)`,
      ]);
    }
    specks += cluster('bd-shed', rx + rr * between(r, -0.6, 0.6), ry + rr * 0.4, bits, {
      '--dx': `${fx(M * (i / 5 - 0.5) * 0.9)}px`,
      '--dy': `${fx((fy - ry) * between(r, 0.8, 1.15))}px`,
      '--d': `${fx(between(r, 2, 2.6))}s`,
      '--t': `${fx(0.1 + i * 0.2)}s`,
    });
  }
  return [wall, glass, floor, specks];
}

export const GRAND_DESIGNS = { glacier, sunflower, storm, lantern, temple };

export const GRAND_WINS = {
  // (speed: the theme's own motion runs this much faster while the win plays)
  glacier: { speed: 2, draw: glacierWin },
  sunflower: { speed: 2.5, draw: sunflowerWin },
  storm: { speed: 1.6, draw: stormWin, into: ['.bd-behindcloud', '.bd-lightsky'] },
  lantern: { speed: 2.5, draw: lanternWin, into: ['.bd-nightfall', '.bd-onlake'] },
  temple: { speed: 2.5, draw: templeWin, into: ['.bd-onwall', '.bd-behind', '.bd-onfloor'] },
};

export const GRAND_SEEDS = { glacier: 28, sunflower: 29, storm: 31, lantern: 32, temple: 40 };
