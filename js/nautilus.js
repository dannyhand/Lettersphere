// Nautilus' background: the inside of a pearly shell, cut open. Its chambers go round and round the letter wheel, each
// bigger than the last, and pearls lie in some of them.
//
// It's a real spiral: at any angle the wall is a fixed number of times further out after each turn. For every dot we work
// out how deep the shell is there, and from the slopes of that how the light falls on it, and which colour mother-of-pearl
// shows at that angle.
//
// Those colours flow in the game, like oil on water, so the shell is painted in two layers: a map that says for each spot
// where it is in the row of colours (js/backgrounds-nautilus.js colours that in, again and again), and over it a see-through
// picture of all the rest: the walls, the light and the shade. The pearls are pictures of their own.
//
// This is done in a worker (js/painting.js), so nothing here may use the page (but shellOf and the like are for the page too).
import { clamp, cloudy, ease, noise, rgb } from './ink.js';

const TAU = Math.PI * 2;
const SHADE = rgb('#7f79bd'); // what the shadows lean to
const LIGHT = [-0.47, -0.62, 0.63]; // where the light comes from: the left, above, and towards us

// the colours mother-of-pearl goes through as it's turned to the light, round and round
const SHEEN = [
  '#ffd6e6',
  '#f1d3f6',
  '#d9d2fb',
  '#c3dffb',
  '#bfeef2',
  '#c9f5e0',
  '#eef8d6',
  '#fff0d2',
  '#ffdfd2',
].map(rgb);
/** The colour of mother-of-pearl at `n` (0 to 1 is once round), as [red, green, blue], 0 to 1. */
export function sheen(n) {
  const m = (n - Math.floor(n)) * SHEEN.length;
  const i = Math.floor(m);
  const f = m - i;
  const [a, b] = [SHEEN[i % SHEEN.length], SHEEN[(i + 1) % SHEEN.length]];
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
}

// ---------------- the spiral ----------------

const GROW = 2.75; // how many times further out a wall is after a turn
const B = Math.log(GROW) / TAU;
const STEP = TAU / 15; // (a turn has 15 chambers)
const PHASES = 1024; // how finely the map says which colour it is
/**
 * How the spiral lies in a window of W x H px: its middle (cx, cy) is that of the letter wheel, `q` is half as wide as that, r0 is how far
 * out the wall is at the angle where we begin to count (`from`), and far is how far the furthest corner of the window is. open: the
 * chamber that goes on and on, as the one that a nautilus lives in does (none, here: the window shows only the small ones).
 */
export function shellOf(W, H, [cx, cy, q]) {
  const wide = W > H * 1.2;
  const far = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy));
  return {
    W,
    H,
    cx,
    cy,
    q,
    wide,
    far,
    r0: q * (wide ? 0.44 : 0.47),
    from: wide ? 2.5 : 0.62,
    open: Infinity,
  };
}
/** The spot (px) on the spiral wall that is `n` chambers along, or `s` of the way across to the next turn of it. */
export function spotAt(v, n, s = 0) {
  const at = n * STEP;
  const r = v.r0 * Math.exp(B * at) * (1 + (GROW - 1) * s);
  return [v.cx + Math.cos(at + v.from) * r, v.cy + Math.sin(at + v.from) * r, r];
}
/** How many chambers along the wall is, when it's this far out (px). */
export const chambersAt = (v, r) => Math.log(r / v.r0) / B / STEP;
/** How much further out things get for a turn round the shell (a number for a style). */
export const TURN = GROW;

const here = { k: 0, t: 0, s: 0, d: 0, size: 0, thick: 0, bowl: 0 };
/**
 * Where a spot (px from the middle) is in the shell, in `here`: k: which chamber; t: how far along it (0 to 1); s: how far across
 * (0: its inner wall); d: px to the nearest wall (less than 0: on it); size: how big the chamber is there; thick: how thick the
 * walls are; bowl: how deep the chamber is there, 0 at its walls and 1 in its middle.
 */
function chamber(v, x, y) {
  const r = Math.max(6, Math.sqrt(x * x + y * y));
  let a = (Math.atan2(y, x) - v.from) % TAU;
  if (a < 0) a += TAU;
  const out = Math.log(r / v.r0) / B;
  const at = a + Math.floor((out - a) / TAU) * TAU;
  const inner = v.r0 * Math.exp(B * at);
  const wide = inner * (GROW - 1);
  const s = (r - inner) / wide;
  // the walls between two chambers bulge back towards the middle of the shell
  const n = at / STEP + 4 * s * (1 - s) * 0.85 + s * 0.5;
  const k = Math.min(v.open, Math.floor(n));
  const t = n - k;
  const [aside, across] = [1 / (STEP * r), (4 * (1 - 2 * s) * 0.85 + 0.5) / wide];
  const slope = Math.sqrt(aside * aside + across * across);
  const thick = 1.2 + r * 0.0075;
  const size = k === v.open ? wide : Math.min(STEP * r, wide);
  // (px to each of its four walls: the spiral's two, and those before and after it)
  const a1 = s * wide * 0.985 - thick * 1.5;
  const a2 = (1 - s) * wide * 0.985 - thick * 1.5;
  const b1 = t / slope - thick;
  const b2 = k === v.open ? Infinity : (1 - t) / slope - thick;
  here.k = k;
  here.t = t;
  here.s = s;
  here.d = Math.min(a1, a2, b1, b2);
  here.size = size;
  here.thick = thick;
  if (here.d <= 0) return;
  const q = -1 / (size * 0.15);
  here.bowl =
    (1 - Math.exp(a1 * q)) * (1 - Math.exp(a2 * q)) * (1 - Math.exp(b1 * q)) * (1 - Math.exp(b2 * q));
}

/** Paint the shell, `k` dots to a px: its two pictures (see `lit`), the second with `fine` dots to a px. */
function shell(v, k, fine) {
  const [w, h] = [Math.round(v.W * k), Math.round(v.H * k)];
  const high = new Float32Array(w * h);
  const own = new Float32Array(w * h); // (which chamber, and how far along it)
  const over = new Float32Array(w * h); // (how far across)
  const deep = new Float32Array(w * h);
  for (let j = 0, n = 0; j < h; j++)
    for (let i = 0; i < w; i++, n++) {
      chamber(v, (i + 0.5) / k - v.cx, (j + 0.5) / k - v.cy);
      const { d, size, thick } = here;
      own[n] = here.k + here.t;
      over[n] = here.s;
      deep[n] = d / size;
      // a bowl: steep at its walls, nearly flat at its bottom. The walls' tops are rounded
      high[n] =
        d > 0 ? -size * 0.19 * here.bowl : Math.sqrt(Math.max(0, 1 - (1 + d / thick) ** 2)) * thick * 0.5;
    }
  // (the first turn of it is smaller than a dot)
  return lit({ w, h, k, high, own, over, deep, low: chambersAt(v, 6) - 15, open: v.open }, fine);
}

/**
 * Put the light on something made of mother-of-pearl, w x h dots, `k` of them to a px. For each dot: high: how far it sticks out (px); own:
 * how far along it is, in chambers; over: how far across (0 to 1); deep: how far from a wall, for how big its chamber is (less than 0: on it).
 * open: see shellOf.
 *
 * Gives [the picture of its walls, light and shade, see-through where its colours show; the map for those, `fine` dots to a px]. The map is
 * { w, h, dots (which colour each dot is at, 0 to PHASES), pos (how far along it is, in parts of a chamber: `parts` of them), low (which
 * chamber that's counted from) }.
 */
function lit({ w, h, k, high, own, over, deep, low, open, parts = 3 }, fine) {
  /** How it slopes at dot n, in column i and row j: to the right, or down (`down`). */
  const slope = (n, i, j, down) =>
    down
      ? ((high[n + (j < h - 1 ? w : 0)] - high[n - (j > 0 ? w : 0)]) * k) / 2
      : ((high[n + (i < w - 1 ? 1 : 0)] - high[n - (i > 0 ? 1 : 0)]) * k) / 2;

  const dots = new Uint8ClampedArray(w * h * 4);
  for (let j = 0, n = 0; j < h; j++)
    for (let i = 0; i < w; i++, n++) {
      const [dx, dy] = [slope(n, i, j, false), slope(n, i, j, true)];
      const nz = 1 / Math.sqrt(dx * dx + dy * dy + 1);
      const [nx, ny] = [-dx * nz, -dy * nz];
      const light = nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2];
      const wall = deep[n] <= 0;
      // fine lines of growth, along the walls
      const lines = (noise(own[n] * 17 + over[n] * 2, over[n] * 5, 9) - 0.5) * 0.05;
      const shadow =
        0.6 *
        (clamp(0.98 - light * 0.98) * (wall ? 0.5 : 0.92) + (wall ? 0 : Math.exp(-deep[n] * 13) * 0.16));
      const gloss = Math.max(0, nx * -0.28 + ny * -0.37 + nz * 0.885);
      const g2 = gloss * gloss;
      const g8 = g2 * g2 * g2 * g2;
      const shine = g8 * g8 * g8 * g8 * g8 * g2 * g2 * g2 * 0.3 + g8 * g2 * 0.1;
      // (the colours that show through it are worth `much`; the rest is this picture's own)
      const much = (wall ? 0.3 : 0.86) * (1 - shadow) * (1 - shine);
      const white = (1 - (wall ? 0.3 : 0.86) + lines) * (1 - shadow) * (1 - shine) + shine;
      const dark = 0.94 * shadow * (1 - shine);
      const m = n * 4;
      for (let e = 0; e < 3; e++) dots[m + e] = ((white + SHADE[e] * dark) / (1 - much)) * 255;
      dots[m + 3] = (1 - much) * 255;
    }

  const [mw, mh] = [Math.round((w / k) * fine), Math.round((h / k) * fine)];
  const phases = new Uint16Array(mw * mh);
  const pos = new Uint8Array(mw * mh);
  for (let j = 0, n = 0; j < mh; j++)
    for (let i = 0; i < mw; i++, n++) {
      const [a, b] = [
        Math.min(w - 1, Math.floor(((i + 0.5) * w) / mw)),
        Math.min(h - 1, Math.floor(((j + 0.5) * h) / mh)),
      ];
      const m = b * w + a;
      const [dx, dy] = [slope(m, a, b, false), slope(m, a, b, true)];
      const nz = 1 / Math.sqrt(dx * dx + dy * dy + 1);
      const c = Math.min(open, Math.floor(own[m]));
      const cloud = cloudy(i / fine / 120, j / fine / 120, 4);
      const phase =
        -dx * nz * 0.55 + dy * nz * 0.42 + (own[m] - c) * 0.34 + over[m] * 0.3 + cloud * 0.9 + c * 0.13;
      phases[n] = Math.floor((phase - Math.floor(phase)) * PHASES);
      pos[n] = clamp((own[m] - low) * parts, 0, 255);
    }
  return [
    { w, h, dots },
    { w: mw, h: mh, dots: phases, pos, low },
  ];
}

// ---------------- pearls ----------------

// what the pearls are made of: their own colour, and how much of the sheen they have
const PEARLS = [
  ['#fffaf4', 0.6], // white
  ['#ffe0cc', 0.5], // peach
  ['#fbe6bd', 0.42], // gold
  ['#ffdbe2', 0.5], // rose
];
export const KINDS = PEARLS.length;
export const ROOM = 2.1; // how far a pearl's picture reaches from its middle, with its shade: times half the pearl

/** Where the pearls lie: [across, down, half as big (px), which kind]. They're put beside the letter wheel, where they can be seen. */
export function pearlsOf(v) {
  const { cx, cy, q, W, H } = v;
  /** One this far round (parts of a turn; 0 is right, a quarter is down) and this far out (times the wheel's size). */
  const at = (turn, out, big, kind) => [
    cx + Math.cos(turn * TAU) * out * q,
    cy + Math.sin(turn * TAU) * out * q,
    (big * q) / 210,
    kind,
  ];
  if (v.wide)
    return [
      at(0.53, 1.3, 21, 1),
      at(0.507, 1.39, 11, 0),
      at(0.64, 1.47, 15, 0),
      at(0.13, 1.33, 24, 2),
      at(0.098, 1.42, 12, 3),
      at(0.84, 1.45, 17, 3),
      at(0.34, 1.36, 16, 3),
      at(0.366, 1.43, 9, 0),
      at(0.975, 1.27, 12, 0),
      [W * 0.03, H * 0.93, (26 * q) / 210, 0],
      [W * 0.03 + q * 0.21, H * 0.93 + q * 0.095, (14 * q) / 210, 1],
    ];
  const u = Math.min(W / 412, 1.7);
  return [
    [0.1, 0.535, 15, 1],
    [0.175, 0.553, 8.5, 0],
    [0.055, 0.73, 12, 3],
    [0.955, 0.705, 13, 2],
    [0.915, 0.725, 7, 0],
    [0.62, 0.545, 10, 0],
    [0.935, 0.3, 11, 0],
    [0.045, 0.2, 13, 0],
    [0.2, 0.975, 11, 0],
    [0.8, 0.972, 12, 3],
  ].map(([x, y, big, kind]) => [W * x, H * y, big * u, kind]);
}

/** A pearl of this kind, `q` dots from its middle to its edge, with its shade on the shell beside it: { w, h, dots }. */
function pearl(kind, q) {
  const [own, film] = [rgb(PEARLS[kind][0]), PEARLS[kind][1]];
  const w = Math.ceil(q * ROOM * 2);
  const dots = new Uint8ClampedArray(w * w * 4);
  for (let j = 0, n = 0; j < w; j++)
    for (let i = 0; i < w; i++, n += 4) {
      const [dx, dy] = [(i + 0.5 - w / 2) / q, (j + 0.5 - w / 2) / q];
      const d = Math.hypot(dx, dy);
      // its shade, away from the light, and darkest where it touches
      const shade =
        (0.55 * (1 - ease(0.55, 1.5, Math.hypot(dx - 0.32, dy - 0.42))) + 0.25 * (1 - ease(0.9, 1.25, d))) *
        0.75;
      const edge = clamp((1 - d) * q + 0.5);
      const solid = edge + shade * (1 - edge);
      if (solid < 0.004) continue;
      const nz = Math.sqrt(Math.max(0, 1 - d * d));
      const light = dx * LIGHT[0] + dy * LIGHT[1] + nz * LIGHT[2];
      const rings = sheen(nz * 1.15 + dx * 0.25 + 0.1);
      const gloss = Math.max(0, dx * -0.3 + dy * -0.4 + nz * 0.86);
      // (the light that the shell throws back at it from below)
      const back = Math.max(0, dx * 0.45 + dy * 0.6 + nz * 0.1) ** 2.2 * 0.55;
      for (let e = 0; e < 3; e++) {
        let f = own[e] * (1 - film) + rings[e] * own[e] * film * 1.04;
        f *= 0.56 + 0.5 * clamp(light * 0.5 + 0.5);
        f += (SHADE[e] * 0.8 - f) * clamp(0.3 - light * 0.5) * 0.45;
        f += (1 - f) * (gloss ** 60 * 0.95 + gloss ** 9 * 0.22 + back * 0.5);
        dots[n + e] = (f * 255 * edge + SHADE[e] * 190 * shade * (1 - edge)) / solid;
      }
      dots[n + 3] = solid * 255;
    }
  return { w, h: w, dots };
}

/** Paint it all for a window of W x H px, one picture after another: the shell's two (see `shell`), and a pearl of each kind. k: how many dots a px has on this screen (2 is enough). */
export function* shellPictures({ W, H, k, spot }) {
  const v = shellOf(W, H, spot);
  const fine = Math.min(1, Math.sqrt(420000 / (W * H)));
  yield* shell(v, k, fine);
  for (let kind = 0; kind < KINDS; kind++) yield pearl(kind, 34 * k);
}
export { PHASES };
