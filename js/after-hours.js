// After Hours' scene, painted dot by dot: a hotel's swimming pool at dusk, once the guests have gone to bed and the animals
// have it to themselves. You're looking along the pool from its near end: lamps in its walls light up the water, palms and
// strings of lights stand round it, and the hotel is behind. js/backgrounds-after-hours.js plays it.
//
// Its places are in metres (js/pixel-paint.js): x to the right of the pool's middle, y up from the water, z ahead of us. It's painted twice
// at once: as it is, and with all of its lights on, for the win. The water itself is put together when it's played, dot by dot; what's
// under each dot of it is worked out here, from the line of sight, which bends as it goes in.
//
// This is done in a worker (js/painting.js), so nothing here may use the page.
import {
  block,
  chance,
  clamp,
  cloudy,
  colours,
  dice,
  eased,
  leafy,
  mix,
  noise,
  panel,
  plate,
  shade,
  steps,
  viewer,
} from './pixel-paint.js';
import { carve, cord, facet, turned, unit } from './pixel-solid.js';
import { LAND, PUDDLE, mirrored, waterIn } from './pixel-water.js';
import { cutOut } from './pixel-sprites.js';

// ---------------- colours ----------------
// each from dark to light (the sky: from its top to the horizon)
export const SKY = colours(
  '#0f4458 #125064 #175e70 #1f6d7c #2c7e88 #418f93 #629f9b #8dae9f #b9b79e #dcb896 #f0b08a #f8a886 #ffc09a'
);
const DECK = colours('#123442 #1a4753 #285d66 #3e757a #5f9090 #8caca2 #bccab8');
const RIM = colours('#1d5560 #34777e #5b9d9d #92c3ba #cbe3d6 #f2f7ea'); // the pool's edge
const PLASTER = colours('#15424f #1f5a65 #33757c #57938f #86b0a2 #b9cbb5 #e6e0c8');
const TRIM = colours('#2a5f68 #4f8d8f #86b8ae #bfdccb #f0f0dc');
const PALM = colours('#08303a #0d4349 #145a58 #23756a #45937a #7eb58c');
const BARK = colours('#173a44 #2b5055 #4b6a65 #77867a #a7a48c');
const HEDGE = colours('#0a343c #0f4a4c #1a6460 #2f8172 #5aa285 #97c29b');
const WOOD = colours('#3a2f3c #5f4647 #8d6550 #bd8c66 #e6bd90');
const METAL = colours('#37646d #6f9a9c #b2d0c8 #eef6ea');
export const LAMPS = colours('#f2995a #ffc478 #ffe2a4 #fff8df');
const PEACH = [255, 190, 150]; // the sunset's light
const AQUA = [110, 236, 218]; // ...and the pool's
const STRIPES = [colours('#9a4450 #d86a62 #f79a80 #ffc9a8'), colours('#8d9a94 #bccabd #e6ead6 #fffbe8')];
const TOWEL = [colours('#1d6c78 #2f9a9f #5cc6bd #a4e8d8'), colours('#a8505a #e07a6c #fba68c #ffd3b4'), colours('#a87a3c #dca955 #f6cf7e #ffeab4')]; // prettier-ignore

// ---------------- the place ----------------
/** The pool of a view: half its width, where it begins and ends, and how deep it is at both ends. */
export const poolIn = (v) =>
  v.wide
    ? { half: 5.4, near: 4.1, end: 24, shallow: 1.25, deep: 3.1 }
    : { half: 3.9, near: 3.3, end: 24, shallow: 1.25, deep: 3.1 };
const EDGE = 0.17; // how far its edge and the deck are over the water

/** How the scene is seen on a picture w by h dots (see `viewer` in js/pixel-paint.js). over: what's different, for a look from another spot. */
export function poolView(w, h, over) {
  const wide = w > h;
  return viewer({
    w,
    h,
    wide,
    far: wide ? Math.min(w * 0.62, h * 0.92) : h * 0.57,
    line: Math.round(h * (wide ? 0.37 : 0.35)),
    mid: w * 0.5,
    eye: { x: 0, y: 3.5 },
    ...over,
  });
}

// ---------------- light ----------------
const DUSK = unit([-0.35, 0.8, -0.5]); // what's left of the day, from over our left shoulder
const SUNSET = unit([0.75, 0.15, 0.6]); // and the sky's edge, where the sun went down
/**
 * The colours of something at p that faces n: as it is, and with every light on. more: lighter than its light says. The pool lights up whatever is near
 * its edge, from below.
 */
function seen(v, list, n, p, i, j, more = 0) {
  const pool = poolIn(v);
  const [dx, dz] = [Math.max(0, Math.abs(p[0]) - pool.half), Math.max(0, p[2] - pool.end, pool.near - p[2])];
  const by = Math.exp(-(dx + dz) / 2.4) * clamp(1 - p[1] / 7);
  const day = clamp(n[0] * DUSK[0] + n[1] * DUSK[1] + n[2] * DUSK[2]);
  const from = clamp(0.5 - n[0] * Math.sign(p[0]) * 0.5 - n[1] * 0.1);
  const light = 0.14 + day * 0.42 + by * from * 0.24 + more;
  const edge = clamp((n[0] * SUNSET[0] + n[1] * SUNSET[1] + n[2] * SUNSET[2]) * 1.7 - 0.5);
  let c = shade(list, light, i, j, 0.75);
  const glow = steps(by * from * 0.34, i, j);
  if (glow) c = mix(c, AQUA, glow);
  if (edge > 0) c = mix(c, PEACH, steps(edge * 0.7, i, j));
  return [c, mix(c, LAMPS[1], 0.05 + steps(by * 0.08, i, j))];
}
const WAYS = { front: [0, 0, -1], top: [0, 1, 0], under: [0, -1, 0], left: [-1, 0, 0], right: [1, 0, 0] };
/** Paint a box in a list of shades. more: a number, or a function of (face, x, y, z) that gives one. */
const box = (s, v, where, list, more = 0) =>
  block(s, v, where, LAND, (face, x, y, z, i, j) =>
    seen(v, list, WAYS[face], [x, y, z], i, j, typeof more === 'function' ? more(face, x, y, z) : more)
  );

// ---------------- the pool, and what it's in ----------------

/** Paint the deck, the pool's edge, and the water (which only has to be known for what it is: see js/backgrounds-after-hours.js). */
function ground(s, v) {
  const { half, near, end } = poolIn(v);
  const back = end + 11;
  panel(s, v, [-40, EDGE, 0.5], [80, 0, 0], [0, 0, back - 0.5], LAND, (f, g, i, j, z) => {
    // (by how far out of the pool a dot is)
    const x = -40 + f * 80;
    const [dx, dz] = [Math.abs(x) - half, Math.max(near - z, z - end)];
    const out = Math.max(dx, dz);
    if (out < 0) return null; // (the pool: below)
    const one = v.far / z;
    const up = (one * (v.eye.y - EDGE)) / z; // rows to a metre
    if (out < 0.42) {
      // the edge: pale stones, rounded, with a dark line behind them
      const along = dx > dz ? z : x;
      const gap = ((along * 1.25 + 60) % 1) * 0.8 * (dx > dz ? up : one) < 1;
      return seen(v, RIM, [0, 1, 0], [x, 0, z], i, j, (out > 0.36 ? -0.3 : 0.16) - (gap ? 0.22 : 0) + (chance(Math.floor(along * 1.25 + 60), dx > dz ? 1 : 2, 5) - 0.5) * 0.08); // prettier-ignore
    }
    const [a, b] = [x * 0.9 + 60, z * 0.9];
    const line = (a % 1) * one * 1.1 < 1 || (b % 1) * up * 1.1 < 1;
    const own = (chance(Math.floor(a), Math.floor(b), 3) - 0.5) * 0.13;
    const wet = clamp(noise(x * 0.8 + 9, z * 0.7, 4) * 1.6 - 0.75) * Math.exp(-out / 2.2); // splashed water
    return seen(v, DECK, [0, 1, 0], [x, 0, z], i, j, own + (line && z < 26 ? -0.15 : 0) + (cloudy(x * 0.4, z * 0.4, 6) - 0.5) * 0.14 - wet * 0.3); // prettier-ignore
  });
  // the inner side of its far edge, over the water
  panel(s, v, [-half, 0, end], [half * 2, 0, 0], [0, EDGE, 0], LAND, (f, g, i, j) =>
    seen(v, RIM, [0, 0, -1], [0, 0, end], i, j, 0.06)
  );
  for (const x of [-half, half])
    panel(s, v, [x, 0, near], [0, 0, end - near], [0, EDGE, 0], LAND, (f, g, i, j, z) =>
      seen(v, RIM, [-Math.sign(x), 0, 0], [x, 0, z], i, j, 0)
    );
  panel(s, v, [-half - 0.1, 0, near - 0.1], [half * 2 + 0.2, 0, 0], [0, 0, end - near + 0.2], PUDDLE, () => [WATER[4], WATER[4]]); // prettier-ignore
  // a ladder at the far right
  for (const z of [end - 5, end - 4.3]) ladder(s, v, half, z);
}
// The water's shades, from deep to where a lamp shines on it.
export const WATER = colours(
  '#0b4a58 #0e5f6b #12757e #178b90 #1fa1a0 #30b6ae #4bcabb #74dbc8 #a2ebd8 #d2f8ea #f6fffb'
);

// ...and how it looks round its lamps when they change colour, for the win: rose on one side, violet on the other.
export const ROSY = colours(
  '#3b3a6c #5a3f80 #84488f #b2579c #d96fa4 #f089ac #ffa6b6 #ffc4c4 #ffdcd4 #ffeee6 #fffaf6'
);
export const VIOLET = colours(
  '#253c78 #2f4590 #4351ab #5c61c4 #7a78d8 #9a92e6 #b8adf0 #d2c8f7 #e6dffb #f4f0fe #ffffff'
);

// The blue tiles in the pool's floor: what the water looks like over those.
export const COBALT = colours(
  '#0c2f5e #113a72 #174886 #1d579a #2668ac #357cbc #5196cc #7db4dc #aad1ea #d6e9f5 #f5fbfd'
);

/** Paint one side of a ladder on the pool's side wall at x. */
function ladder(s, v, x, z) {
  const c = seen(v, METAL, [-0.5, 0.6, -0.5], [x, 0.5, z], 1, 1, 0.2);
  const way = Math.sign(x);
  cord(s, v, [x + way * 0.5, EDGE, z], [x + way * 0.4, 0.95, z], LAND, c, { thick: 0.06 });
  cord(s, v, [x + way * 0.4, 0.95, z], [x - way * 0.12, 0.95, z], LAND, c, { thick: 0.06 });
  cord(s, v, [x - way * 0.12, 0.95, z], [x - way * 0.16, 0, z], LAND, c, { thick: 0.06 });
}

// ---------------- the hotel ----------------
/** Paint the hotel behind the pool: four floors with rounded balconies, a tower in the middle with bands of neon, a lit lobby. */
function hotel(s, v) {
  const { end } = poolIn(v);
  const z = end + 11;
  const [side, floor] = [15, 3.1];
  const base = 0.2;
  const one = v.far / z;
  /** A wall with rooms in it, from x0 to x1, `floors` high: windows (some are lit), and a slab of balcony along each floor. */
  const wing = (x0, x1, floors, zz) => {
    const tall = floors * floor + 1;
    block(s, v, [x0, x1, base, base + tall, zz, zz + 6], LAND, (face, x, y, z2, i, j) => {
      // (k: which floor a dot is on, g: how far up on that, u: which room, f: how far into it)
      const p = [x, y, zz];
      if (face !== 'front') return seen(v, PLASTER, WAYS[face], p, i, j, 0.05);
      const k = Math.floor((y - base) / floor);
      const g = ((y - base) % floor) / floor;
      if (k >= floors) return seen(v, TRIM, WAYS.front, p, i, j, g * floor > 0.7 ? 0.22 : 0.02);
      const u = (x - x0) / 2.5;
      const f = u - Math.floor(u);
      if (k === 0) {
        // the lobby: tall panes of glass, full of light
        if (f < 0.06 || f > 0.94 || g > 0.86) return seen(v, TRIM, WAYS.front, p, i, j, -0.02);
        const far = chance(Math.floor(u), 3, 31) > 0.6 && g < 0.34 ? 0 : 1; // (chairs and plants in it)
        return [LAMPS[far ? (g > 0.5 ? 1 : 2) : 0], LAMPS[far ? (g > 0.5 ? 2 : 3) : 1]];
      }
      if (g > 0.3 && g < 0.84 && f > 0.14 && f < 0.86) {
        if (Math.abs(f - 0.5) < 0.5 / (one * 2.5)) return seen(v, TRIM, WAYS.front, p, i, j, -0.1);
        const room = chance(Math.floor(u) + k * 13, Math.round(x0), 32);
        const curtain = f < 0.28 || f > 0.72;
        if (room > 0.62) return [LAMPS[curtain ? 0 : 1], LAMPS[curtain ? 1 : 3]];
        return [PLASTER[curtain ? 1 : 0], room > 0.3 ? LAMPS[curtain ? 0 : 2] : PLASTER[curtain ? 2 : 1]];
      }
      return seen(v, PLASTER, WAYS.front, p, i, j, g < 0.3 ? 0.0 : 0.135);
    });
    // the balconies, one over the other
    for (let k = 1; k < floors; k++) {
      const y = base + k * floor;
      box(s, v, [x0 - 0.5, x1 + 0.5, y - 0.16, y + 0.12, zz - 1.4, zz], TRIM, (face) => (face === 'front' ? 0.2 : face === 'under' ? -0.06 : 0.1)); // prettier-ignore
      // (its railing: thin bars, which you can see through)
      panel(s, v, [x0 - 0.5, y + 0.12, zz - 1.36], [x1 - x0 + 1, 0, 0], [0, 0.9, 0], LAND, (f, g, i, j) =>
        g > 0.84 || (i % 2 === 0 && one > 3) ? seen(v, TRIM, WAYS.front, [x0, y, zz], i, j, g > 0.84 ? 0.12 : -0.2) : null
      ); // prettier-ignore
    }
    box(s, v, [x0 - 0.4, x1 + 0.4, base + tall, base + tall + 0.35, zz - 0.5, zz + 6], TRIM, 0.16);
  };
  wing(-side, -2.6, 4, z);
  wing(2.6, side, 4, z);
  // the tower: three steps of it, each narrower, with lines of neon up its front
  for (const [half, top, zz] of [
    [2.9, 14, z - 1],
    [2.1, 15.3, z - 1.1],
    [1.25, 16.4, z - 1.2],
  ])
    // prettier-ignore
    block(s, v, [-half, half, base, top, zz, z + 4], LAND, (face, x, y, z2, i, j) => {
      const p = [x, y, zz];
      if (face !== 'front') return seen(v, PLASTER, WAYS[face], p, i, j, 0.1);
      if (y > top - 0.4) return seen(v, TRIM, WAYS.front, p, i, j, 0.3);
      return seen(v, PLASTER, WAYS.front, p, i, j, 0.17 - Math.abs(x) * 0.02 + (y < 4 ? -0.1 : 0));
    });
  for (const x of [-2.5, -1.7, 1.7, 2.5])
    for (let y = 5; y < (Math.abs(x) < 2 ? 14.7 : 13.4); y += 0.5 / one)
      s.put(Math.round(v.sx(x, z - 1.3)), Math.round(v.sy(y, z - 1.3)), z - 1.3, LAND, NEON[1], NEON[2]);
  sign(s, v, 0, 12, z - 1.4);
  // its entrance: a door under a canopy
  box(s, v, [-3.4, 3.4, 3.1, 3.5, z - 4, z], TRIM, (face) => (face === 'under' ? 0.34 : 0.24));
  panel(s, v, [-1.9, base, z - 1.25], [3.8, 0, 0], [0, 2.9, 0], LAND, (f, g, i, j) =>
    Math.abs(f - 0.5) < 0.02 || f < 0.04 || f > 0.96 || g > 0.95 ? seen(v, WOOD, WAYS.front, [0, 1, z], i, j) : [LAMPS[g > 0.5 ? 1 : 2], LAMPS[g > 0.5 ? 2 : 3]]
  ); // prettier-ignore
  for (const x of [-3.1, 3.1]) box(s, v, [x - 0.12, x + 0.12, base, 3.1, z - 3.9, z - 3.7], TRIM, 0.1);
}
export const NEON = colours('#c65a6a #ff8f86 #ffc4ae #fff0e4');
/** Paint the sign on the tower: a palm, a sun and three waves, in neon, its middle at [x, y, z]. */
function sign(s, v, x, y, z) {
  const one = v.far / z;
  const q = 2.2;
  /** Paint a line through points, in parts of the sign's size. */
  const line = (points, c, lit) => {
    for (let n = 1; n < points.length; n++)
      cord(s, v, [x + points[n - 1][0] * q, y + points[n - 1][1] * q, z], [x + points[n][0] * q, y + points[n][1] * q, z], LAND, [c, lit]); // prettier-ignore
  };
  const round = Array.from({ length: 15 }, (_, n) => [Math.cos((n / 14) * Math.PI) * 0.62, Math.sin((n / 14) * Math.PI) * 0.62 - 0.05]); // prettier-ignore
  line(round, NEON[1], NEON[2]);
  for (const [k, c] of [[0, WATER[6]], [1, WATER[5]], [2, WATER[4]]]) // prettier-ignore
    line(Array.from({ length: 17 }, (_, n) => [(n / 16) * 1.5 - 0.75, -0.24 - k * 0.24 + Math.sin((n / 16) * Math.PI * 4 + k) * 0.06]), c, WATER[8 - k]); // prettier-ignore
  if (one > 4) {
    line([[-0.02, -0.05], [0.02, 0.2], [0.08, 0.36]], WATER[6], WATER[9]); // prettier-ignore
    for (const [a, b] of [[-0.24, 0.3], [-0.14, 0.46], [0.28, 0.46], [0.36, 0.28]]) line([[0.08, 0.36], [(0.08 + a) / 2, Math.max(0.36, b) + 0.06], [a, b]], WATER[6], WATER[9]); // prettier-ignore
  }
}

// ---------------- plants ----------------
/**
 * Paint a palm by itself: its foot at [x, y, z], `high` metres high, leaning `lean` metres to the right at its top. r: random numbers.
 */
function palm(s, v, r, [x, y, z], high, lean) {
  const one = v.far / z;
  // its trunk, in rings
  const many = Math.ceil(high * one * 1.3);
  for (let n = 0; n <= many; n++) {
    const u = n / many;
    const [cx, cy] = [v.sx(x + lean * u * u, z), v.sy(y + high * u, z)];
    const q = Math.max(0.5, (0.2 - 0.09 * u + 0.1 * Math.exp(-u * 14)) * one);
    const ring = Math.floor(u * high * 3.2) % 2;
    for (let i = Math.round(cx - q); i < Math.round(cx + q); i++) {
      const a = (i + 0.5 - cx) / q;
      s.put(i, Math.round(cy), z, LAND, ...seen(v, BARK, [a, 0.2, -Math.sqrt(Math.max(0, 1 - a * a))], [x, y + high * u, z], i, Math.round(cy), ring ? 0.08 : -0.08)); // prettier-ignore
    }
  }
  const [tx, ty] = [v.sx(x + lean, z), v.sy(y + high, z)];
  // its leaves: the far ones first, then those that come towards us
  const fronds = 15;
  for (let n = 0; n < fronds; n++) {
    const a = ((n * 7) % fronds) / fronds;
    const way = Math.cos(a * Math.PI * 2 + 0.4); // to the side
    const to = Math.sin(a * Math.PI * 2 + 0.4); // towards us
    const long = (2.9 + r() * 0.7) * one;
    const rise = 0.5 + r() * 0.5 - Math.abs(way) * 0.12;
    const droop = 1.05 + r() * 0.3;
    /** A point of it, t of the way along. */
    const at = (t) => [
      tx + way * long * t * (1 - 0.16 * t),
      ty - (rise * t - droop * t * t) * long * 0.72 + to * t * long * 0.1,
    ];
    const len = Math.ceil(long * 1.5);
    for (let m = 0; m <= len; m++) {
      const t = m / len;
      const [px, py] = at(t);
      const [qx, qy] = at(Math.min(1, t + 0.03));
      const slope = Math.atan2(qy - py, qx - px);
      const leaf = one * 0.78 * Math.sin(Math.PI * clamp(0.1 + t * 0.86)) ** 0.7;
      const near = z - to * 0.5 - 0.05;
      for (const wing of [-1, 1]) {
        if (m % 2 && one > 7 && wing > 0) continue; // (there's air between its strips)
        for (let k = 0; k < leaf; k += 0.7) {
          // (each strip points on along the leaf, and hangs)
          const b = slope + wing * 1.05;
          const [i, j] = [Math.round(px + Math.cos(b) * k * 0.9), Math.round(py + Math.sin(b) * k * 0.55 + (k * k) / (leaf * 2.4))]; // prettier-ignore
          const up = Math.sin(b) < 0;
          const light =
            0.34 + (up ? 0.2 : -0.06) + to * 0.14 - t * 0.06 + (chance(n, m >> 1, 41) - 0.5) * 0.16;
          const c = shade(PALM, light, i, j, 0.5);
          const edge = way > 0.2 && up && k > leaf - 1.4 ? 0.3 : 0;
          const c1 = edge ? mix(c, PEACH, edge) : c;
          s.put(i, j, near, LAND, c1, mix(c1, LAMPS[0], 0.1));
        }
      }
      s.put(Math.round(px), Math.round(py), near - 0.02, LAND, PALM[to > 0 ? 4 : 2], PALM[to > 0 ? 5 : 3]);
    }
  }
}
/** Paint a clump of leaves [x, y, z], rx by ry metres. */
function bush(s, v, x, y, z, rx, ry, own, list = HEDGE, dim = 0) {
  const one = v.far / z;
  const lit = list.map((c, n) => mix(list[Math.min(list.length - 1, n + 1)], LAMPS[0], 0.06));
  leafy(s, v.sx(x, z), v.sy(y, z), rx * one, ry * one, z, LAND, [list, lit], own, { dim });
}
/** Paint a big pot with broad leaves standing out of it, `high` metres high. */
function pot(s, v, r, [x, y, z], high) {
  const one = v.far / z;
  const q = high * 0.17;
  carve(s, v, { at: [x, y + q, z], frame: turned(0), reach: q * 1.9 }, LAND, (a, b, c) => Math.max(Math.hypot(a, c) - q * (1 + b / q * 0.22), Math.abs(b) - q), (p, n, i, j) => seen(v, p[1] > q * 0.7 ? STRIPES[1] : STRIPES[0], n, [x + p[0], y + p[1], z], i, j, -0.05)); // prettier-ignore
  const [x0, y0] = [v.sx(x, z), v.sy(y + q * 2, z)];
  const many = 11;
  for (let n = 0; n < many; n++) {
    // its leaves, from those at the back to those in front: each on a stem that leans, bends over, and ends in a blade
    const front = n / (many - 1);
    const way = (((n * 4) % many) / (many - 1)) * 2 - 1 + (r() - 0.5) * 0.14;
    const long = high * (0.92 - front * 0.34 - Math.abs(way) * 0.12 + r() * 0.1) * one;
    const broad = high * one * (0.1 + 0.035 * r());
    /** A point of its middle line, t of the way along. */
    const at = (t) => [
      x0 + way * long * (0.5 * t + 0.42 * t * t),
      y0 - long * (1.12 * t - (0.16 + Math.abs(way) * 0.62) * t * t),
    ];
    const len = Math.ceil(long * 1.5);
    for (let m = 0; m <= len; m++) {
      const t = m / len;
      const [[px, py], [qx, qy]] = [at(t), at(Math.min(1, t + 0.02))];
      const slope = Math.atan2(qy - py, qx - px) + Math.PI / 2;
      const blade = clamp((t - 0.3) / 0.7);
      const wide = blade > 0 ? broad * Math.sin(Math.PI * blade ** 0.8) ** 0.75 : 0;
      for (let k = -wide; k <= wide; k += 0.7) {
        // (the wind has torn its edge here and there)
        if (one > 9 && Math.abs(k) > wide * 0.45 && (t * 9 + Math.abs(k) / broad + n * 0.3) % 1 < 0.16)
          continue;
        const [i, j] = [Math.round(px + Math.cos(slope) * k), Math.round(py + Math.sin(slope) * k)];
        const up = Math.cos(slope) * k * -Math.sign(way || 1) > 0;
        const light =
          0.24 +
          front * 0.26 +
          (up ? 0.16 : -0.08) +
          (Math.abs(k) < 0.5 ? 0.18 : 0) -
          (Math.abs(k) > wide - 0.9 ? 0.12 : 0);
        const c = shade(PALM, light, i, j, 0.5);
        s.put(i, j, z - 0.1 - front * 0.3, LAND, c, mix(c, LAMPS[0], 0.08));
      }
      if (!wide) s.put(Math.round(px), Math.round(py), z - 0.1 - front * 0.3, LAND, PALM[2], PALM[3]);
    }
  }
}

// ---------------- round the pool ----------------
/** Paint a lounger by the pool, its foot towards the water: [x, z] its middle; side: 1 on the right of the pool, -1 on the left. which: its towel. */
function lounger(s, v, x, z, side, which) {
  const list = TOWEL[which];
  const [foot, head] = [x - side * 0.95, x + side * 0.5];
  const y = EDGE + 0.36;
  const wide = 0.72;
  /** Its stripes: a towel over white straps. */
  const cloth = (n) => (p, i, j) => {
    const a = ((p[2] - z) / wide) * 5 + 0.01;
    return seen(v, Math.floor(a) % 2 ? STRIPES[1] : list, n, p, i, j, 0.14);
  };
  const [a, b, c, d] = [[foot, y, z], [head, y, z], [head, y, z + wide], [foot, y, z + wide]]; // prettier-ignore
  facet(s, v, a, b, c, LAND, cloth([0, 1, 0]));
  facet(s, v, a, c, d, LAND, cloth([0, 1, 0]));
  const top = [x + side * 1.1, y + 0.72];
  const n = unit([-side * 0.72, 0.6, 0]);
  facet(s, v, b, [...top, z], [...top, z + wide], LAND, cloth(n));
  facet(s, v, b, [...top, z + wide], c, LAND, cloth(n));
  box(s, v, [Math.min(foot, head), Math.max(foot, head), y - 0.08, y, z - 0.04, z], STRIPES[1], 0.1);
  for (const lx of [foot + side * 0.12, head])
    box(s, v, [lx - 0.04, lx + 0.04, EDGE, y, z, z + 0.06], METAL, 0);
}
/** Paint a parasol: its pole's foot at [x, z], `high` metres high, its cloth r metres wide (half), in stripes. */
function parasol(s, v, x, z, high, r) {
  box(s, v, [x - 0.05, x + 0.05, EDGE, high, z, z + 0.08], TRIM, 0.1);
  const many = 12;
  const top = [x, high + r * 0.34, z];
  /** A corner of its edge. */
  const at = (n) => {
    const a = (n / many) * Math.PI * 2;
    return [x + Math.cos(a) * r, high - r * 0.1, z + Math.sin(a) * r];
  };
  for (let n = 0; n < many; n++) {
    const a = ((n + 0.5) / many) * Math.PI * 2;
    const way = unit([Math.cos(a) * 0.4, 1, Math.sin(a) * 0.4]);
    const under = v.eye.y < high;
    facet(s, v, top, at(n), at(n + 1), LAND, (p, i, j) => seen(v, STRIPES[n % 2], under && a < Math.PI ? [0, -1, 0] : way, p, i, j, under && a < Math.PI ? -0.02 : 0.08)); // prettier-ignore
    // (its edge hangs down in scallops)
    const [p, q] = [at(n), at(n + 1)];
    facet(s, v, p, q, [(p[0] + q[0]) / 2, p[1] - r * 0.16, (p[2] + q[2]) / 2], LAND, (e, i, j) => seen(v, STRIPES[n % 2], [0, 0, -1], e, i, j, 0.02)); // prettier-ignore
  }
  box(s, v, [x - 0.06, x + 0.06, high + r * 0.34, high + r * 0.34 + 0.16, z - 0.05, z], STRIPES[0], 0.2);
}
/** Paint a small round table with things to drink on it: [x, z]. */
function table(s, v, x, z) {
  box(s, v, [x - 0.04, x + 0.04, EDGE, EDGE + 0.5, z, z + 0.06], METAL, 0);
  carve(s, v, { at: [x, EDGE + 0.53, z], frame: turned(0), reach: 0.5 }, LAND, (a, b, c) => Math.max(Math.hypot(a, c) - 0.34, Math.abs(b) - 0.03), (p, n, i, j) => seen(v, STRIPES[1], n, [x, 0.6, z], i, j, 0.12)); // prettier-ignore
  // a coconut with a straw, and a glass of something orange
  carve(s, v, { at: [x - 0.12, EDGE + 0.66, z - 0.02], frame: turned(0), reach: 0.16 }, LAND, (a, b, c) => Math.max(Math.hypot(a, b, c) - 0.11, b - 0.06), (p, n, i, j) => seen(v, n[1] > 0.8 ? STRIPES[1] : WOOD, n, [x, 0.7, z], i, j, 0.1)); // prettier-ignore
  cord(s, v, [x - 0.1, EDGE + 0.7, z - 0.03], [x - 0.02, EDGE + 0.94, z - 0.03], LAND, [NEON[1], NEON[2]]);
  box(s, v, [x + 0.08, x + 0.18, EDGE + 0.56, EDGE + 0.78, z - 0.1, z - 0.02], [LAMPS[0], LAMPS[0], LAMPS[1], LAMPS[1], LAMPS[2]], 0.2); // prettier-ignore
}

/**
 * Where the diving tower is in a view: on the deck to the right of the pool, its board out over the water. { x: where whoever jumps stands,
 * z: how far off its front is, high: how high the board is over the water, foot: the middle of its ladder }.
 */
export const towerIn = (v) => {
  const { half } = poolIn(v);
  return { x: half - 0.72, z: v.wide ? 12.6 : 13.6, high: 4.5, foot: half + 1.05 };
};
const DEEP = 1.9; // metres: how deep the tower is, from its front to its back
/** Paint the diving tower: four legs with a ladder between the two in front, a platform with a railing, and its board. */
function tower(s, v) {
  const { half } = poolIn(v);
  const { z, high } = towerIn(v);
  const [x0, x1] = [half + 0.35, half + 1.75];
  for (const x of [x0, x1])
    for (const zz of [z + DEEP - 0.2, z])
      box(s, v, [x - 0.1, x + 0.1, EDGE, high, zz, zz + 0.2], TRIM, zz > z ? -0.1 : 0.12);
  for (let y = 0.5; y < high - 0.3; y += 0.5)
    box(s, v, [x0, x1, y, y + 0.09, z + 0.02, z + 0.12], METAL, 0.14);
  // the platform, and the board: thinner, out over the water
  box(s, v, [x0 - 0.35, x1 + 0.25, high - 0.2, high, z - 0.15, z + DEEP + 0.1], TRIM, (face) => (face === 'front' ? 0.24 : face === 'under' ? -0.04 : 0.2)); // prettier-ignore
  box(s, v, [half - 1.35, x0, high - 0.1, high, z + 0.2, z + 1.3], STRIPES[1], (face) => (face === 'front' ? 0.16 : face === 'under' ? -0.1 : 0.2)); // prettier-ignore
  // (the railing: round its back and its right end)
  const rail = seen(v, METAL, [0, 1, -0.4], [x1, high, z], 1, 1, 0.2);
  const [a, b, c] = [[x0 - 0.3, z + DEEP], [x1 + 0.2, z + DEEP], [x1 + 0.2, z - 0.1]]; // prettier-ignore
  for (const [x, zz] of [a, [(a[0] + b[0]) / 2, a[1]], b, c]) box(s, v, [x - 0.035, x + 0.035, high, high + 0.95, zz, zz + 0.06], METAL, 0.12); // prettier-ignore
  for (const up of [0.5, 0.95])
    for (const [p, q] of [
      [a, b],
      [b, c],
    ])
      // prettier-ignore
      cord(s, v, [p[0], high + up, p[1]], [q[0], high + up, q[1]], LAND, rail, { thick: 0.06 });
}

/** The strings of lights over the pool: each from one point to another ([x, y, z]), and how far it hangs. */
export const stringsIn = (v) => {
  const { half, end } = poolIn(v);
  const a = half + 2.6;
  return [
    [[-a, 12.8, end + 3], [a * 0.9, 8.1, 11], 1],
    [[a, 12.8, end + 3], [-a * 0.9, 8.1, 11], 1],
    [[-a * 0.9, 8.1, 11], [a * 0.5, 7.4, 2.4], 1.2],
    [[a * 0.9, 8.1, 11], [-a * 0.5, 7.4, 2.4], 1.2],
  ]; // prettier-ignore
};

/** Paint what stands round the pool: hedges, loungers, parasols, tables, pots, the lifeguard's chair. */
function furniture(s, v) {
  const r = dice(5);
  const { half, end } = poolIn(v);
  // hedges in front of the hotel, with a gap at its door
  for (let x = -17; x < 17; x += 0.8) {
    if (Math.abs(x) < 4.4) continue;
    bush(s, v, x, 0.7 + r() * 0.25, end + 8.6 + r() * 0.4, 0.75, 0.75, Math.floor(r() * 999));
  }
  // (and along both sides)
  for (const side of [-1, 1])
    for (let z = end + 8; z > 9; z -= 0.7)
      bush(
        s,
        v,
        side * (half + 6.6 + r() * 0.5),
        0.9 + r() * 0.4,
        z,
        0.9,
        1,
        Math.floor(r() * 999),
        HEDGE,
        0.06
      );
  const d = half + 1.9;
  // loungers, parasols and tables on both sides, where there's room for them
  for (const [x, z, side, which] of v.wide
    ? [
        [-d, 10.6, -1, 2],
        [d, 20.4, 1, 1],
        [d, 9.9, 1, 0],
      ]
    : [])
    // prettier-ignore
    lounger(s, v, x, z, side, which);
  if (v.wide) {
    parasol(s, v, d + 1.4, 11.5, 3.1, 1.6);
    parasol(s, v, -d - 1.2, 9.4, 3, 1.6);
    table(s, v, d + 0.5, 11.2);
  }
  for (const [x, z, high] of [
    [-half - 1, end + 2.2, 1.9],
    [half + 1, end + 2.2, 1.9],
    ...(v.wide
      ? [
          [-half - 1.5, 7.6, 1.8],
          [half + 2.6, 8, 2],
        ]
      : []),
  ])
    // prettier-ignore
    pot(s, v, r, [x, EDGE, z], high);
  // the lifeguard's high chair
  const [cx, cz] = chairIn(v);
  for (const a of [-0.45, 0.45]) {
    cord(s, v, [cx + a * 1.5, EDGE, cz], [cx + a, 1.95, cz + 0.3], LAND, seen(v, STRIPES[1], [-0.3, 0.4, -0.8], [cx, 1, cz], 1, 2, 0.1), { thick: 0.1 }); // prettier-ignore
    cord(s, v, [cx + a * 1.5, EDGE, cz + 1.2], [cx + a, 1.95, cz + 0.8], LAND, seen(v, STRIPES[1], [0, 0.2, -0.8], [cx, 1, cz], 1, 2, -0.1), { thick: 0.1 }); // prettier-ignore
  }
  for (let y = 0.5; y < 1.9; y += 0.42) box(s, v, [cx - 0.6 + y * 0.07, cx + 0.6 - y * 0.07, y, y + 0.08, cz + y * 0.13, cz + y * 0.13 + 0.06], STRIPES[1], 0.05); // prettier-ignore
  box(s, v, [cx - 0.55, cx + 0.55, 1.95, 2.06, cz + 0.1, cz + 1], STRIPES[0], 0.1);
  box(s, v, [cx - 0.55, cx + 0.55, 2.06, 3, cz + 0.9, cz + 1], STRIPES[0], 0.02);
}
/** Where the lifeguard's chair is: [x, z]. */
export const chairIn = (v) => {
  const { half } = poolIn(v);
  return [-half - 1.1, v.wide ? 14.8 : 14.6];
};
/** The palms: each { at: its foot, high, lean }. They're painted by themselves, as they sway. */
export function palmsIn(v) {
  const { half, end } = poolIn(v);
  return [
    { at: [-half - 4.4, EDGE, end + 4.5], high: 11.5, lean: 0.9 },
    { at: [half + 4.6, EDGE, end + 3.6], high: 10.6, lean: -1.1 },
    { at: [-half - 4, EDGE, 14.6], high: 9.6, lean: 1.1 },
    { at: [half + (v.wide ? 5.8 : 4.3), EDGE, 15.8], high: 10.4, lean: -0.9 },
  ];
}

// ---------------- the sky ----------------
/** Paint the sky, and the few clouds that the sunset still catches. */
function sky(v) {
  const h = clamp(v.line + 30, 1, v.h); // (of a view from nearby the horizon may be above the picture)
  const dots = new Uint8ClampedArray(v.w * h * 4);
  for (let j = 0, k = 0; j < h; j++)
    for (let i = 0; i < v.w; i++, k += 4) {
      const down = clamp(j / v.line);
      const side = clamp(0.5 + (i - v.mid) / v.w) * 0.1 * down;
      const cloud = clamp(cloudy(i / 46 + 7, j / 5.5, 60) - 0.54) * 1.5 * swellAt(down);
      dots.set([...shade(SKY, 0.02 + 0.86 * down ** 1.7 + side + cloud * 0.55, i, j, 1), 255], k);
    }
  return { w: v.w, h, dots };
}
/** How many clouds there are at a height: most of them over the horizon. */
const swellAt = (down) => clamp(down * 1.8 - 0.5);

// ---------------- what the water does ----------------
export const RIPPLE = 96; // how many dots across the pattern of light on the pool's floor is, before it comes round again
export const BEATS = 24; // and how many pictures it has
/**
 * The net of light on the floor of a pool: BEATS pictures of RIPPLE by RIPPLE dots, one below the other, that come round again in every
 * direction, and in time. Each dot's red is how bright it is, its green and blue how the surface leans there (128: it's level).
 *
 * The surface is a sum of waves. Light that goes in where it's hollow is spread, and where it's round it's gathered: how
 * much is worked out from how the surface curves.
 */
export function caustics() {
  const r = dice(33);
  const waves = [];
  for (const [kx, ky, m] of [
    [2, 1, 1],
    [-1, 3, 1],
    [3, -2, -1],
    [-3, -3, 1],
    [4, 2, -1],
    [1, -5, 1],
    [-5, 1, -1],
    [5, 4, 1],
    [-2, 6, -1],
  ])
    // prettier-ignore
    waves.push([kx, ky, m, r() * 6.283, 1 / (kx * kx + ky * ky) ** 0.72]);
  const dots = new Uint8ClampedArray(RIPPLE * RIPPLE * BEATS * 4);
  for (let b = 0, k = 0; b < BEATS; b++)
    for (let y = 0; y < RIPPLE; y++)
      for (let x = 0; x < RIPPLE; x++, k += 4) {
        let [sx, sy, xx, yy, xy] = [0, 0, 0, 0, 0]; // how it leans, and how it curves
        for (const [kx, ky, m, at, a] of waves) {
          const p = ((kx * x + ky * y) / RIPPLE + (m * b) / BEATS) * 6.283 + at;
          const [s, c] = [Math.sin(p) * a, Math.cos(p) * a];
          sx += kx * c;
          sy += ky * c;
          xx -= kx * kx * s;
          yy -= ky * ky * s;
          xy -= kx * ky * s;
        }
        const q = 0.145;
        const gathered = 1 / (0.16 + Math.abs((1 + q * xx) * (1 + q * yy) - q * q * xy * xy));
        dots[k] = clamp((gathered - 0.45) / 3.4) ** 0.8 * 255;
        dots[k + 1] = 128 + sx * 26;
        dots[k + 2] = 128 + sy * 26;
        dots[k + 3] = 255;
      }
  return { w: RIPPLE, h: RIPPLE * BEATS, dots };
}

// ---------------- the pool under its water ----------------
/**
 * What's known of each dot of the pool's water, worked out once: where on its floor (or its wall) the line of sight ends up, how light it
 * is there, and how far a ripple shifts it. lamps: where the lamps in its walls are, each { x, y, z, i, j } (i, j: where they're seen).
 */
function depths(v, water) {
  const { half, near, end, shallow, deep } = poolIn(v);
  const { n } = water;
  const it = {
    u: new Float32Array(n), // across the floor, in metres
    w: new Float32Array(n), // along it
    x: new Float32Array(n), // and where the surface is that it's seen through
    z: new Float32Array(n),
    light: new Float32Array(n),
    shift: new Float32Array(n), // how far the surface's lean moves what's seen, in metres
    line: new Float32Array(n), // how wide a line between two tiles is, in parts of a tile (0: too far off to see)
    lamp: new Float32Array(n), // how much of the lamps' own light there is
  };
  const lamps = [];
  const every = (end - near - 3) / 3;
  for (const side of [-1, 1]) for (let k = 0; k < 4; k++) lamps.push({ x: side * half, y: -0.5, z: near + 2.4 + k * every }); // prettier-ignore
  for (const x of [-half * 0.5, half * 0.5]) lamps.push({ x, y: -0.55, z: end });
  /** How deep the pool is, z metres on. */
  const bottom = (z) => shallow + (deep - shallow) * eased(clamp((z - near - 5) / 9));
  for (let m = 0; m < n; m++) {
    const [dx, dy] = [(water.i[m] + 0.5 - v.mid) / v.far, (water.j[m] + 0.5 - v.line) / v.far];
    const z = v.eye.y / dy;
    const x = dx * z;
    // the line of sight bends down as it goes in
    const long = Math.hypot(dx, dy, 1);
    const [hx, hz] = [dx / long / 1.33, 1 / long / 1.33];
    const down = Math.sqrt(1 - hx * hx - hz * hz);
    let t = bottom(z) / down;
    for (let k = 0; k < 2; k++) t = bottom(z + hz * t) / down;
    let [u, w] = [x + hx * t, z + hz * t];
    let wall = 0;
    // (or it comes to a wall first)
    if (Math.abs(u) > half) {
      const s = (Math.sign(u) * half - x) / hx;
      wall = 1;
      w = z + hz * s;
      u = Math.sign(u) * (half + down * s);
      t = s;
    }
    if (w > end) {
      const s = (end - z) / hz;
      if (s < t) {
        wall = 2;
        u = x + hx * s;
        w = end + down * s;
        t = s;
      }
    }
    it.u[m] = u;
    it.w[m] = w;
    it.x[m] = x;
    it.z[m] = z;
    it.shift[m] = 0.02 + t * 0.036;
    const one = v.far / z;
    const flat = (one * v.eye.y) / z; // rows to a metre
    it.line[m] = flat * 0.5 < 2.2 ? 0 : clamp(0.9 / (flat * 0.5), 0.06, 0.34);
    // how light it is: from the lamps, and less at the deep end
    let glow = 0;
    const [px, pz] = [wall === 1 ? Math.sign(u) * half : u, wall === 2 ? end : w];
    for (const l of lamps) {
      const d = Math.hypot(px - l.x * 0.72, (pz - Math.min(l.z, end - 1.2)) * 0.8);
      glow += 0.5 / (1 + (d / 1.5) ** 2.4);
    }
    it.lamp[m] = clamp(glow);
    it.light[m] = 0.2 + clamp(glow) * 0.34 - clamp((z - 14) / 14) * 0.05 + (wall ? 0.05 : 0) - (wall && Math.abs(t * down) < 0.16 ? 0.16 : 0); // prettier-ignore
  }
  // where the lamps are seen: as if the pool were a quarter less deep
  for (const l of lamps) {
    l.i = v.sx(l.x * (Math.abs(l.x) === half ? 0.985 : 1), l.z);
    l.j = v.sy(l.y * 0.75, l.z);
  }
  return { ...it, lamps: lamps.filter(({ i, j }) => i > -6 && i < v.w + 6 && j < v.h) };
}
export const FINE = 16; // dots to a metre on the map below
/**
 * The pool's floor as a map: where there are blue tiles and not pale ones, for its lanes and for a mosaic of an octopus. Gives { at, across,
 * along, x0, z0 }: 1 or 0 for each of its dots, how many there are across and along, and where its corner is.
 */
function floorOf({ half, near, end }) {
  const [x0, z0] = [-half - 5, near - 4];
  const [across, along] = [Math.ceil((half * 2 + 10) * FINE), Math.ceil((end - near + 10) * FINE)];
  const at = new Uint8Array(across * along);
  for (let b = 0, k = 0; b < along; b++)
    for (let a = 0; a < across; a++, k++) {
      const [u, w] = [x0 + (a + 0.5) / FINE, z0 + (b + 0.5) / FINE];
      const lane = Math.abs(Math.abs(u) - half * 0.72);
      const ends = Math.min(Math.abs(w - near - 1.6), Math.abs(w - end + 1.6)) < 0.15 && lane < 0.6;
      if (Math.abs(u) < half && w < end && (ends || (lane < 0.15 && w > near + 1.6 && w < end - 1.6)))
        at[k] = 1;
    }
  // the octopus: its head away from us. It's drawn longer than it is wide, as we look along it
  const [size, long, mid] = [half * 0.27, half * 0.27 * 1.75, near + 4.6];
  /** A round patch of tiles at (x, y), r across (in parts of its size): blue ones, or pale ones again. */
  const dab = (x, y, r, blue = 1) => {
    const [cx, cz] = [(x * size - x0) * FINE, (mid + y * long - z0) * FINE];
    const [rx, rz] = [r * size * FINE, r * long * FINE];
    for (let b = Math.ceil(cz - rz); b <= cz + rz; b++)
      for (let a = Math.ceil(cx - rx); a <= cx + rx; a++)
        if (((a - cx) / rx) ** 2 + ((b - cz) / rz) ** 2 <= 1) at[b * across + a] = blue;
  };
  for (let n = 0; n < 8; n++) {
    // (an arm goes out from under its head, and curls at its end)
    const side = n < 4 ? -1 : 1;
    const own = n < 4 ? 3 - n : n - 4; // 0: the innermost one
    let [x, y, way] = [side * (0.1 + own * 0.17), 0.42 + own * 0.08, [-1.5, -1.15, -0.72, -0.05][own]];
    const curl = [1.5, 2.5, 3.1, 3.9][own] * (own === 3 ? 1 : -1);
    for (let t = 0; t < 1; t += 0.012) {
      dab(x, y, 0.2 * (1 - t * 0.72));
      way += (t < 0.45 ? 0.35 : 1.5) * curl * 0.012;
      x += Math.cos(way) * side * 0.03;
      y += Math.sin(way) * 0.03;
    }
  }
  for (let t = 0; t <= 1; t += 0.05) dab(0, 0.62 + t * 1.02, 0.58 + 0.3 * Math.sin(t * 2.4));
  for (const x of [-0.34, 0.34]) {
    dab(x, 0.98, 0.21, 0);
    dab(x * 0.9, 0.93, 0.1);
  }
  return { at, across, along, x0, z0 };
}

/** How much of what's above is seen in the water, z metres off: more, the flatter we look over it. */
const mirrors = (v) => (what, z) => {
  const up = v.eye.y / Math.hypot(v.eye.y, z);
  return clamp(0.02 + 0.98 * (1 - up) ** 5 * 0.95, 0, 0.62);
};

// ---------------- what floats ----------------
/** What floats on the pool in a view, and how: { kind, at: [x, z], size (metres, half), yaw }. */
export function floatsIn(v) {
  return v.wide
    ? [
        { kind: 'ring', at: [-3.5, 6.9], size: 1.02, yaw: 0.3 },
        { kind: 'mat', at: [1.2, 14.6], size: 1.5, yaw: 0.3 },
      ]
    : [
        { kind: 'ring', at: [1.4, 10.8], size: 1.02, yaw: 0.3 },
        { kind: 'mat', at: [-1.95, 15.6], size: 1.5, yaw: 0.28 },
      ];
}
const ICING = colours('#b04a6e #e07494 #ffa2b4 #ffd0d0');
const DOUGH = colours('#8a5240 #c07f54 #eab079 #ffd9a8');
const SPRINKLES = [[255, 250, 230], [120, 236, 214], [255, 214, 110], [255, 130, 120]]; // prettier-ignore
/** Paint something that floats: a swimming ring that looks like a doughnut, or an air bed in stripes. */
function floating(s, v, { kind, at: [x, z], size, yaw }) {
  const frame = turned(yaw);
  if (kind === 'ring') {
    const [big, thick] = [size * 0.68, size * 0.33];
    carve(s, v, { at: [x, thick * 0.55, z], frame, reach: size * 1.1 }, LAND, (a, b, c) => Math.hypot(Math.hypot(a, c) - big, b) - thick, (p, n, i, j) => {
      // (icing on top, that runs down in drips, with sprinkles on it)
      const round = Math.atan2(p[2], p[0]);
      const out = Math.hypot(p[0], p[2]) - big;
      const iced = p[1] > thick * (0.05 + 0.3 * Math.sin(round * 7) * 0.5 + (out > 0 ? -0.1 : 0));
      const way = frame.out(n);
      const bit = chance(Math.floor(round * 7), Math.floor(out * 14), 51);
      if (iced && p[1] > thick * 0.45 && bit > 0.74) return [SPRINKLES[Math.floor(bit * 97) % 4], SPRINKLES[Math.floor(bit * 97) % 4]];
      return seen(v, iced ? ICING : DOUGH, way, [x, 0.4, z], i, j, 0.16);
    }); // prettier-ignore
    return;
  }
  // an air bed: five tubes side by side, and a pillow
  const [long, wide] = [size, size * 0.42];
  carve(s, v, { at: [x, 0.1, z], frame, reach: size * 1.15 }, LAND, (a, b, c) => {
    // (how far a point is from the nearest of them)
    const tube = wide / 2.5;
    const near = clamp(Math.round(c / tube), -2, 2) * tube;
    const bed = Math.hypot(Math.max(0, Math.abs(a) - long + tube / 2), b, c - near) - tube / 2;
    const pillow = Math.hypot(Math.max(0, Math.abs(a + long * 0.82) - 0.09), b - 0.1, Math.max(0, Math.abs(c) - wide + 0.16)) - 0.13; // prettier-ignore
    return Math.min(bed, pillow);
  }, (p, n, i, j) => {
    // (each tube in one of two colours)
    const k = clamp(Math.round(p[2] / (wide / 2.5)), -2, 2) + 2;
    return seen(v, p[0] < -long * 0.68 ? STRIPES[0] : k % 2 ? STRIPES[0] : STRIPES[1], frame.out(n), [x, 0.3, z], i, j, 0.2);
  }); // prettier-ignore
}

// ---------------- all of it ----------------
/**
 * After Hours' pictures, w by h dots, each { w, h, dots }: the sky; the scene without the sky and the palms, as it is and with all its lights
 * on; its map (see js/pixel-water.js); the net of light on the pool's floor, and with that all that's known of its water, which takes too long for the game's own
 * thread (water: see waterIn, deep: see depths, floor: see floorOf); and then cut-outs (see js/pixel-sprites.js), each twice as well: the four palms, and what
 * floats. (over: see poolView)
 */
export function* poolPictures(w, h, over) {
  const v = poolView(w, h, over);
  yield sky(v);
  const s = plate(w, h, 2);
  hotel(s, v);
  ground(s, v);
  furniture(s, v);
  tower(s, v);
  // (worked out before they're handed over: a picture that's on its way to the game's thread is gone from here)
  const map = s.pictures[2].dots;
  const mirror = mirrored(s, v, map);
  const water = waterIn(v, map, mirror.dots, mirrors(v));
  yield* s.pictures;
  yield { ...caustics(), water, deep: depths(v, water), floor: floorOf(poolIn(v)) };
  const r = dice(21);
  for (const { at, high, lean } of palmsIn(v)) {
    const own = plate(w, h, 2);
    palm(own, v, r, at, high, lean);
    yield* cutOut(own);
  }
  for (const it of floatsIn(v)) {
    const own = plate(w, h, 2);
    floating(own, v, it);
    yield* cutOut(own);
  }
}
