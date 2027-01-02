// Painting with a brush and ink on rice paper, dot by dot (Bamboo's background). Ink is see-through: where two strokes
// cross, it's darker. A stroke is made the way a brush makes one: wide where it's pressed down, streaked by its hairs,
// with gaps where it runs dry, and a little more ink along its edges, where a wet stroke dries last.
//
// What's painted on is a sheet, { w, h, x, y, c, m }. All places and sizes are in dots of the whole picture, and a sheet
// may be just a part of that: x and y are where its top left corner is. So everything that moves by itself (a stalk, a
// panda's head) is painted on a small sheet of its own, with the same places as the rest.
//   c   the colour of each dot as red, green and blue, 0 to 1
//   m   only for a see-through sheet (film): how much of what's behind it still shows, for each of those three, 0 to 1.
//       (Its c is then what it adds to that.)
//
// This runs in a worker (js/painting.js). There are millions of dots in a picture, so the loops that go over them keep to
// plain numbers, without little arrays.

/** `n`, but no less than `a` and no more than `b`. */
export const clamp = (n, a = 0, b = 1) => (n < a ? a : n > b ? b : n);

/** From 0 to 1 as n goes from a to b, with a soft start and end. */
export const ease = (a, b, n) => {
  const t = clamp((n - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Chance numbers from a seed: a function that gives the next one, 0 up to 1. */
export function dice(seed) {
  let n = seed >>> 0;
  /** The next one. */
  return () => {
    n = (n + 0x6d2b79f5) >>> 0;
    let t = Math.imul(n ^ (n >>> 15), 1 | n);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------- noise ----------------

const CHANCE = Float32Array.from({ length: 65536 }, dice(77)); // a field of 256 x 256 chance numbers, that comes round again

/** Smooth noise, 0 to 1: one hill or hollow for each step of x and y. Another seed is another part of the field. */
export function noise(x, y, seed = 1) {
  const i = Math.floor(x);
  const j = Math.floor(y);
  let u = x - i;
  let v = y - j;
  u *= u * (3 - 2 * u);
  v *= v * (3 - 2 * v);
  const a = (i + seed * 57) & 255;
  const b = (a + 1) & 255;
  const top = ((j + seed * 131) & 255) << 8;
  const low = (top + 256) & 65535;
  const over = CHANCE[top + a] + (CHANCE[top + b] - CHANCE[top + a]) * u;
  const under = CHANCE[low + a] + (CHANCE[low + b] - CHANCE[low + a]) * u;
  return over + (under - over) * v;
}

/** Cloudy noise, 0 to 1: three layers of it, each finer than the last. */
export const cloudy = (x, y, seed = 1) =>
  (noise(x, y, seed) * 4 + noise(x * 2.1, y * 2.1, seed + 1) * 2 + noise(x * 4.3, y * 4.3, seed + 2)) / 7;

const GRAIN = Float32Array.from({ length: 65536 }, (_, k) => noise((k & 255) / 1.7, (k >> 8) / 1.7, 77)); // the paper's grain, for 256 x 256 dots
/** The paper's grain at a dot, 0 to 1. */
const grainAt = (x, y) => GRAIN[((y & 255) << 8) | (x & 255)];

// ---------------- inks and sheets ----------------

/** '#rrggbb' as red, green and blue, 0 to 1. */
export const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255);

const LEVELS = 512; // how many amounts of ink there are, from none to FULL
const FULL = 2.2; // (1 is a full brush; where strokes' edges gather ink, it's more)
/** An ink that leaves this colour ('#rrggbb') on white paper: for each amount of it, how much of the red, green and blue light still gets through. */
export function inkOf(colour) {
  const takes = rgb(colour).map((n) => Math.log(Math.max(n, 0.012)));
  const ink = new Float32Array(LEVELS * 3);
  for (let i = 0; i < LEVELS * 3; i++)
    ink[i] = Math.exp((takes[i % 3] * Math.floor(i / 3) * FULL) / (LEVELS - 1));
  return ink;
}

/** A sheet of rice paper of this colour, with its fibres and a faint grain. */
export function paper(w, h, colour, seed = 5) {
  const c = new Float32Array(w * h * 3);
  const [red, green, blue] = rgb(colour);
  for (let y = 0, k = 0; y < h; y++)
    for (let x = 0; x < w; x++, k += 3) {
      const n = 1 + (grainAt(x, y) - 0.5) * 0.02 + (noise(x / 90, y / 3, seed + 1) - 0.5) * 0.012;
      c[k] = red * n;
      c[k + 1] = green * n;
      c[k + 2] = blue * n;
    }
  const r = dice(seed);
  for (let i = 0; i < (w * h) / 9000; i++) {
    // a fibre: a hair of light or shade, lying any way
    let [px, py, a] = [r() * w, r() * h, r() * 6.28];
    const long = 8 + r() * 26;
    const bend = (r() - 0.5) * 0.08;
    const light = r() < 0.6 ? 1.02 : 0.965;
    for (let t = 0; t < long; t++, a += bend) {
      px += Math.cos(a);
      py += Math.sin(a);
      const [ix, iy] = [Math.round(px), Math.round(py)];
      if (ix < 0 || iy < 0 || ix >= w || iy >= h) break;
      for (let q = 0; q < 3; q++) c[(iy * w + ix) * 3 + q] *= light;
    }
  }
  return { w, h, x: 0, y: 0, c };
}

/** A see-through sheet, for something that's put over the rest: the part of the picture from (x0, y0) to (x1, y1). */
export function film([x0, y0, x1, y1]) {
  const [x, y] = [Math.floor(x0), Math.floor(y0)];
  const [w, h] = [Math.max(1, Math.ceil(x1) - x), Math.max(1, Math.ceil(y1) - y)];
  return { w, h, x, y, c: new Float32Array(w * h * 3), m: new Float32Array(w * h * 3).fill(1) };
}

/** Lay ink on the dot whose colour begins at `k`: as much as `amount` (1: a full brush). */
function lay(s, k, ink, amount) {
  const n = (amount >= FULL ? LEVELS - 1 : Math.round((amount / FULL) * (LEVELS - 1))) * 3;
  const [c, m] = [s.c, s.m];
  c[k] *= ink[n];
  c[k + 1] *= ink[n + 1];
  c[k + 2] *= ink[n + 2];
  if (!m) return;
  m[k] *= ink[n];
  m[k + 1] *= ink[n + 1];
  m[k + 2] *= ink[n + 2];
}
/** Put paint that covers (not ink) on the dot whose colour begins at `k`: `n` of it, 0 to 1. */
function hide(s, k, colour, n) {
  const [c, m] = [s.c, s.m];
  c[k] += (colour[0] - c[k]) * n;
  c[k + 1] += (colour[1] - c[k + 1]) * n;
  c[k + 2] += (colour[2] - c[k + 2]) * n;
  if (!m) return;
  m[k] *= 1 - n;
  m[k + 1] *= 1 - n;
  m[k + 2] *= 1 - n;
}

/**
 * Go over a part of the sheet: amount(x, y) says how much of the ink each dot gets, and with `white` (a colour that covers,
 * in place of ink), how much it's covered. every: it's only asked for every so many dots, and is even in between (for a soft wash,
 * which is much quicker that way).
 */
export function wash(s, [x0, y0, x1, y1], ink, amount, { white, every = 1 } = {}) {
  const [a, b] = [Math.max(s.x, Math.floor(x0)), Math.min(s.x + s.w, Math.ceil(x1))];
  const [top, low] = [Math.max(s.y, Math.floor(y0)), Math.min(s.y + s.h, Math.ceil(y1))];
  const many = Math.ceil((b - a) / every) + 1;
  if (b <= a) return;
  /** The amounts along one row, a step apart. */
  const row = (y) => Float32Array.from({ length: many }, (_, i) => amount(a + i * every, y));
  let [at, above, below] = [-1, null, null]; // (the two rows that were asked for, around the one we're on)
  for (let y = top; y < low; y++) {
    const j = Math.floor((y - top) / every);
    if (j !== at) {
      above = every > 1 && below ? below : row(top + j * every);
      below = every > 1 ? row(top + (j + 1) * every) : above;
      at = j;
    }
    const v = (y - top) / every - j;
    for (let x = a, k = ((y - s.y) * s.w + a - s.x) * 3; x < b; x++, k += 3) {
      const i = Math.floor((x - a) / every);
      const u = (x - a) / every - i;
      const over = above[i] + (above[i + 1] - above[i]) * u;
      const n = over + (below[i] + (below[i + 1] - below[i]) * u - over) * v;
      if (n <= 0.003) continue;
      if (white) hide(s, k, white, n > 1 ? 1 : n);
      else lay(s, k, ink, n);
    }
  }
}

/** Make what's on a see-through sheet fainter: share(x, y) says how much of it is left, 0 to 1. */
export function fade(s, share) {
  for (let y = 0, k = 0; y < s.h; y++)
    for (let x = 0; x < s.w; x++) {
      const n = share(s.x + x, s.y + y);
      for (let i = 0; i < 3; i++, k++) {
        s.c[k] *= n;
        s.m[k] = 1 - (1 - s.m[k]) * n;
      }
    }
}

// ---------------- strokes ----------------

/** A smooth line through these points ([x, y, half its width]), as many short pieces: `round` closes it. */
export function smooth(pts, step = 4, round = false) {
  const out = [];
  const n = pts.length;
  /** The point with this number: past an end, the last one again (or the first ones, for a closed line). */
  const at = (i) => (round ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)]);
  for (let i = 0; i < (round ? n : n - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const many = Math.max(1, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    for (let k = 0; k < many; k++) {
      const t = k / many;
      out.push(
        // (a curve that goes through all the points: for across, for down, and for how wide it is)
        b.map(
          (_, q) =>
            0.5 *
            (2 * b[q] +
              (c[q] - a[q]) * t +
              (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t +
              (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t)
        )
      );
    }
  }
  if (!round) out.push(pts[n - 1]);
  return out;
}

// room to work in, used again for each stroke and patch: how far outside it a dot is, how far along, how far across
let OFF = new Float32Array(0);
let ALONG = new Float32Array(0);
let ACROSS = new Float32Array(0);
/** Make that room big enough for `n` dots, all of them far outside. */
function room(n) {
  if (OFF.length < n) [OFF, ALONG, ACROSS] = [0, 0, 0].map(() => new Float32Array(Math.ceil(n * 1.3)));
  OFF.fill(1e9, 0, n);
}

/**
 * One stroke of the brush through these points: [x, y, half its width there].
 *   ink      what it leaves (inkOf)
 *   load     how much of it at the start, and at the end: [1, 0.7]
 *   dry      how dry the brush is, 0 to 1: its hairs leave gaps, more of them towards the end
 *   lean     -1 to 1: more ink on its one side than on the other (a brush dipped in two shades)
 *   middle   how much lighter its middle is than its sides, 0 to 1
 *   rim      how much ink gathers along its edges
 *   soft     how soft its edge is, in dots (several: on wet paper)
 *   rough    how ragged its edge is, in dots
 *   hairs    how many streaks there are across it
 *   flat     its ends are cut off straight (a joint of bamboo), not round
 *   white    a colour to cover with, in place of ink
 *   step     how long the pieces are that it's worked out in, in dots
 */
export function stroke(s, pts, opts = {}) {
  const { ink, load = [1, 0.85], dry = 0, lean = 0, middle = 0, rim = 0.2, soft = 0.8 } = opts;
  const { hairs = 9, rough = 0.5, seed = 1, flat = false, white } = opts;
  const line = smooth(pts, opts.step ?? 5);
  const pad = soft + rough + 1;
  let [x0, y0, x1, y1, widest] = [Infinity, Infinity, -Infinity, -Infinity, 0];
  for (const p of line) {
    x0 = Math.min(x0, p[0] - p[2]);
    y0 = Math.min(y0, p[1] - p[2]);
    x1 = Math.max(x1, p[0] + p[2]);
    y1 = Math.max(y1, p[1] + p[2]);
    widest = Math.max(widest, p[2]);
  }
  x0 = Math.max(s.x, Math.floor(x0 - pad));
  y0 = Math.max(s.y, Math.floor(y0 - pad));
  x1 = Math.min(s.x + s.w, Math.ceil(x1 + pad));
  y1 = Math.min(s.y + s.h, Math.ceil(y1 + pad));
  const w = x1 - x0;
  const h = y1 - y0;
  if (w <= 0 || h <= 0) return;
  // for each dot: how far outside the stroke it is, how far along it, and how far across (-1 to 1)
  room(w * h);
  let gone = 0;
  for (let n = 1; n < line.length; n++) {
    const ax = line[n - 1][0];
    const ay = line[n - 1][1];
    const aq = line[n - 1][2];
    const bq = line[n][2];
    const dx = line[n][0] - ax;
    const dy = line[n][1] - ay;
    const long = Math.sqrt(dx * dx + dy * dy) || 1e-6;
    const far = Math.max(aq, bq) + pad;
    const top = Math.max(y0, Math.floor(Math.min(ay, ay + dy) - far));
    const low = Math.min(y1, Math.ceil(Math.max(ay, ay + dy) + far));
    const left = Math.max(x0, Math.floor(Math.min(ax, ax + dx) - far));
    const right = Math.min(x1, Math.ceil(Math.max(ax, ax + dx) + far));
    const first = flat && n === 1;
    const last = flat && n === line.length - 1;
    for (let y = top; y < low; y++) {
      const py = y + 0.5 - ay;
      for (let x = left, k = (y - y0) * w + left - x0; x < right; x++, k++) {
        const px = x + 0.5 - ax;
        const free = (px * dx + py * dy) / (long * long);
        const t = free < 0 ? 0 : free > 1 ? 1 : free;
        // (past an end that's cut off: straight on, not round it)
        const past = (first && free < 0) || (last && free > 1);
        const along = past ? free : t;
        const ex = px - dx * along;
        const ey = py - dy * along;
        const q = aq + (bq - aq) * t;
        const out = Math.sqrt(ex * ex + ey * ey);
        let d = out - q;
        if (past) d = Math.max(d, Math.abs(free - t) * long);
        if (d >= OFF[k]) continue;
        OFF[k] = d;
        ALONG[k] = gone + t * long;
        ACROSS[k] = (dx * ey - dy * ex > 0 ? out : -out) / (q < 0.4 ? 0.4 : q);
      }
    }
    gone += long;
  }
  const [tracks, fine] = [1 / (widest * 9 + 30), 1 / (widest * 5 + 20)];
  for (let y = y0, k = 0; y < y1; y++)
    for (let x = x0; x < x1; x++, k++) {
      if (OFF[k] > pad) continue;
      const grain = grainAt(x, y);
      const d = OFF[k] + (grain - 0.5) * 2 * rough;
      const edge = 1 - ease(-soft, soft, d);
      if (edge <= 0) continue;
      const u = ALONG[k] / gone;
      const v = clamp(ACROSS[k], -1, 1);
      // the hairs' tracks: long streaks along the stroke
      const hair =
        noise((v + 1) * hairs * 0.5 + 9, ALONG[k] * tracks, seed) * 0.7 +
        noise((v + 1) * hairs * 1.6 + 30, ALONG[k] * fine, seed + 3) * 0.3;
      let n = (load[0] + (load[1] - load[0]) * u) * (0.8 + 0.4 * hair) * (1 + lean * v * 0.75);
      if (dry) {
        const gap = dry * (0.55 + 0.6 * u) * (0.75 + 0.5 * Math.abs(v));
        n *= ease(gap - 0.16, gap + 0.1, hair * 0.72 + grain * 0.28);
      }
      if (middle) n *= 1 - middle * (1 - v * v);
      if (rim && d > -2.6 * (1.1 + soft))
        n *= 1 + rim * Math.exp(-((d / (1.1 + soft)) ** 2)) * (OFF[k] < 0 ? 1 : 0.6);
      n *= edge;
      if (n <= 0.002) continue;
      const at = ((y - s.y) * s.w + x - s.x) * 3;
      if (white) hide(s, at, white, n > 1 ? 1 : n);
      else lay(s, at, ink, n);
    }
}

/**
 * One hair, or a thin blade: from (x, y), `long` dots this way (`turn`, in radians), as good as straight, `half` its width at its
 * root, and ending in a point. load: how much ink, or with `white` (a colour that covers) how much of that. (There are
 * thousands in a panda's fur, so this is as plain as can be.)
 */
export function hair(s, x, y, turn, long, half, { ink, white, load = 0.9, soft = 0.7 }) {
  const dx = Math.cos(turn);
  const dy = Math.sin(turn);
  const pad = half + soft + 0.5;
  const x0 = Math.max(s.x, Math.floor(Math.min(x, x + dx * long) - pad));
  const x1 = Math.min(s.x + s.w, Math.ceil(Math.max(x, x + dx * long) + pad));
  const y0 = Math.max(s.y, Math.floor(Math.min(y, y + dy * long) - pad));
  const y1 = Math.min(s.y + s.h, Math.ceil(Math.max(y, y + dy * long) + pad));
  for (let j = y0; j < y1; j++) {
    const py = j + 0.5 - y;
    for (let i = x0, k = ((j - s.y) * s.w + x0 - s.x) * 3; i < x1; i++, k += 3) {
      const px = i + 0.5 - x;
      const free = (px * dx + py * dy) / long;
      const t = free < 0 ? 0 : free > 1 ? 1 : free;
      const ex = px - dx * long * t;
      const ey = py - dy * long * t;
      const d = Math.sqrt(ex * ex + ey * ey) - half * (1 - t * t);
      if (d >= soft) continue;
      const n = (1 - ease(-soft, soft, d)) * load * (1 - 0.3 * t);
      if (n <= 0.003) continue;
      if (white) hide(s, k, white, n > 1 ? 1 : n);
      else lay(s, k, ink, n);
    }
  }
}

// ---------------- patches ----------------

/**
 * A patch of ink in a closed shape, its corners rounded off (points [x, y]).
 *   load    how much ink, or a function of the spot
 *   soft    how soft its edge is, in dots
 *   rough   how ragged its edge is, in dots, and `lump` how long those bits are
 *   rim     how much ink gathers along its edge
 *   mottle  how uneven it dried, 0 to 1, in spots of `cloud` dots
 *   white   a colour to cover with, in place of ink
 *   step    how long the pieces are that its edge is worked out in, in dots
 */
export function patch(s, pts, opts = {}) {
  const { ink, load = 1, soft = 0.9, rough = 0.6, lump = 3, rim = 0.15, mottle = 0.25, seed = 1 } = opts;
  const { white, cloud = 26, step = 5 } = opts;
  const line = smooth(pts, step, true);
  const pad = Math.ceil(soft + rough + 1);
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const p of line) {
    x0 = Math.min(x0, p[0]);
    y0 = Math.min(y0, p[1]);
    x1 = Math.max(x1, p[0]);
    y1 = Math.max(y1, p[1]);
  }
  x0 = Math.max(s.x, Math.floor(x0 - pad));
  y0 = Math.max(s.y, Math.floor(y0 - pad));
  x1 = Math.min(s.x + s.w, Math.ceil(x1 + pad));
  y1 = Math.min(s.y + s.h, Math.ceil(y1 + pad));
  const w = x1 - x0;
  const h = y1 - y0;
  if (w <= 0 || h <= 0) return;
  // how far each dot near the edge is from it (squared). Further in, it makes no difference how far.
  const reach = Math.max(pad, rim ? (1.3 + soft) * 2.6 + rough : 0);
  room(w * h);
  for (let a = line.length - 1, b = 0; b < line.length; a = b++) {
    const ax = line[a][0];
    const ay = line[a][1];
    const dx = line[b][0] - ax;
    const dy = line[b][1] - ay;
    const long = dx * dx + dy * dy || 1;
    const top = Math.max(y0, Math.floor(Math.min(ay, ay + dy) - reach));
    const low = Math.min(y1, Math.ceil(Math.max(ay, ay + dy) + reach));
    const left = Math.max(x0, Math.floor(Math.min(ax, ax + dx) - reach));
    const right = Math.min(x1, Math.ceil(Math.max(ax, ax + dx) + reach));
    for (let y = top; y < low; y++) {
      const py = y + 0.5 - ay;
      for (let x = left, k = (y - y0) * w + left - x0; x < right; x++, k++) {
        const px = x + 0.5 - ax;
        const t = clamp((px * dx + py * dy) / long);
        const ex = px - dx * t;
        const ey = py - dy * t;
        const d = ex * ex + ey * ey;
        if (d < OFF[k]) OFF[k] = d;
      }
    }
  }
  const crossings = [];
  for (let y = y0; y < y1; y++) {
    // where its edge crosses this row: between one and the next, it's inside
    crossings.length = 0;
    for (let a = line.length - 1, b = 0; b < line.length; a = b++) {
      const [ay, by] = [line[a][1], line[b][1]];
      if (ay > y + 0.5 === by > y + 0.5) continue;
      crossings.push(line[a][0] + ((y + 0.5 - ay) * (line[b][0] - line[a][0])) / (by - ay));
    }
    crossings.sort((a, b) => a - b);
    let n0 = 0;
    for (let x = x0, k = (y - y0) * w; x < x1; x++, k++) {
      while (n0 < crossings.length && crossings[n0] < x + 0.5) n0++;
      const inside = n0 & 1;
      const far = OFF[k] > 1e8 ? 1e4 : Math.sqrt(OFF[k]);
      if (!inside && far > pad) continue;
      const d = (inside ? -far : far) + (rough ? (noise(x / lump, y / lump, seed + 5) - 0.5) * 2 * rough : 0);
      const edge = 1 - ease(-soft, soft, d);
      if (edge <= 0) continue;
      let n = typeof load === 'function' ? load(x, y) : load;
      if (mottle) n *= 1 + (cloudy(x / cloud, y / cloud, seed) - 0.5) * 2 * mottle;
      if (rim && d > -2.6 * (1.3 + soft)) n *= 1 + rim * Math.exp(-((d / (1.3 + soft)) ** 2));
      n *= edge;
      if (n <= 0.002) continue;
      const at = ((y - s.y) * s.w + x - s.x) * 3;
      if (white) hide(s, at, white, n > 1 ? 1 : n);
      else lay(s, at, ink, n);
    }
  }
}

/** An oval as points for patch(). */
export function oval(cx, cy, rx, ry, turn = 0, many = 12) {
  const [c, q] = [Math.cos(turn), Math.sin(turn)];
  // (evenly round it)
  return Array.from({ length: many }, (_, i) => {
    const a = (i / many) * Math.PI * 2;
    const [x, y] = [Math.cos(a) * rx, Math.sin(a) * ry];
    return [cx + x * c - y * q, cy + x * q + y * c];
  });
}

// ---------------- from a sheet to a picture ----------------

/**
 * The sheet as a picture, { w, h, dots }: red, green, blue, and how solid it is, for each dot. A see-through sheet
 * can't be quite right in one (ink takes more from one colour of light than from another), so it's made to be right over
 * a background of the colour `behind` ('#rrggbb'), which is about what it's put over.
 */
export function dry(s, behind = '#ffffff') {
  const { w, h, c, m } = s;
  const dots = new Uint8ClampedArray(w * h * 4);
  const back = rgb(behind);
  for (let k = 0, i = 0; k < c.length; k += 3, i += 4) {
    if (!m) {
      dots[i] = c[k] * 255;
      dots[i + 1] = c[k + 1] * 255;
      dots[i + 2] = c[k + 2] * 255;
      dots[i + 3] = 255;
      continue;
    }
    const through = Math.min(m[k], m[k + 1], m[k + 2]);
    const solid = 1 - through;
    if (solid < 0.004) continue;
    dots[i] = ((c[k] + back[0] * (m[k] - through)) / solid) * 255;
    dots[i + 1] = ((c[k + 1] + back[1] * (m[k + 1] - through)) / solid) * 255;
    dots[i + 2] = ((c[k + 2] + back[2] * (m[k + 2] - through)) / solid) * 255;
    dots[i + 3] = solid * 255;
  }
  return { w, h, dots };
}
