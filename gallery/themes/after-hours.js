/*! After Hours, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A hotel's swimming pool at dusk, in pixel art, once the guests have gone to
// bed and the animals have it to themselves. Lamps in its walls light up the
// water, and each dot of that is worked out from how the ripples bend what's
// under it. It's painted by a script, on small canvases.
//
// To use it in a project of your own, copy this file and after-hours.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="after-hours.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, hippo } from './after-hours.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = hippo(220); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, hippo, mosaic, otter, ducks, capybara,
// crocodile, hotelAtDusk, lifeguard, giraffe, palm, raccoon, cat.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. (Put on a page, it's painted and then played: see <after-hours-view> below.) */
export const background = (W, H) =>
  `<div class="after-hours after-hours-scene" style="width:${fx(W)}px;height:${fx(H)}px">${view('scene', W, H, clamp(Math.round(H / LINES), 2, 8))}</div>`;

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The hippo jumps
 * off the diving board: a great splash, waves that toss everybody about, lamps
 * that turn violet and rose, and then it comes up with the ducks on its head.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  return place.querySelector('after-hours-view')?.celebrate() ?? false;
}

const WIN_MS = 4000;

/** Does the device, or the page, ask for less motion? */
const still = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches || !!document.querySelector('.reduce-motion');

// ---------------- one thing at a time ----------------

/** The hippo on its diving board, `size` px across: it warms up. Its own win: it jumps in, and comes up with its mouth open. */
export const hippo = (size) => model('hippo', size);
/** The pool's water, with the octopus in blue tiles on its floor, filling a box of `w` x `h` px. Its own win, like that of everything below but the palm: the hippo jumps, and the lamps change colour. */
export const mosaic = (w, h) => filling('mosaic', w, h, 120);
/** An otter asleep on a doughnut, drifting, filling a box of `w` x `h` px. */
export const otter = (w, h) => filling('otter', w, h, 100);
/** A duck and her four little ones, filling a box of `w` x `h` px. Their own win: the hippo comes up under them. */
export const ducks = (w, h) => filling('ducks', w, h, 90);
/** A capybara in the water with an orange on its head, filling a box of `w` x `h` px. */
export const capybara = (w, h) => filling('capybara', w, h, 90);
/** A crocodile on an air bed, reading, filling a box of `w` x `h` px. */
export const crocodile = (w, h) => filling('crocodile', w, h, 90);
/** The hotel, with its neon sign and a few lit windows, filling a box of `w` x `h` px. */
export const hotelAtDusk = (w, h) => filling('hotel', w, h, 130);
/** The lifeguard on its high chair: a penguin with a cap, filling a box of `w` x `h` px. */
export const lifeguard = (w, h) => filling('lifeguard', w, h, 100);
/** A giraffe with a float round its neck and more further down, filling a box of `w` x `h` px. */
export const giraffe = (w, h) => filling('giraffe', w, h, 100);
/** A palm by itself, `size` px across, swaying. */
export const palm = (size) => model('palm', size);
/** A raccoon at a table with a glass of juice, filling a box of `w` x `h` px. */
export const raccoon = (w, h) => filling('raccoon', w, h, 90);
/** A cat asleep on a lounger, filling a box of `w` x `h` px. */
export const cat = (w, h) => filling('cat', w, h, 90);

// ---------------- how they're drawn ----------------

// each from dark to light (the sky: from its top to the horizon)
const SKY = colours(
  '#0f4458 #125064 #175e70 #1f6d7c #2c7e88 #418f93 #629f9b #8dae9f #b9b79e #dcb896 #f0b08a #f8a886 #ffc09a'
);

const DECK = colours('#123442 #1a4753 #285d66 #3e757a #5f9090 #8caca2 #bccab8');

const RIM = colours('#1d5560 #34777e #5b9d9d #92c3ba #cbe3d6 #f2f7ea');

const PLASTER = colours('#15424f #1f5a65 #33757c #57938f #86b0a2 #b9cbb5 #e6e0c8');

const TRIM = colours('#2a5f68 #4f8d8f #86b8ae #bfdccb #f0f0dc');

const PALM = colours('#08303a #0d4349 #145a58 #23756a #45937a #7eb58c');

const BARK = colours('#173a44 #2b5055 #4b6a65 #77867a #a7a48c');

const HEDGE = colours('#0a343c #0f4a4c #1a6460 #2f8172 #5aa285 #97c29b');

const WOOD = colours('#3a2f3c #5f4647 #8d6550 #bd8c66 #e6bd90');

const METAL = colours('#37646d #6f9a9c #b2d0c8 #eef6ea');

const LAMPS = colours('#f2995a #ffc478 #ffe2a4 #fff8df');

const PEACH = [255, 190, 150];

const AQUA = [110, 236, 218];

const STRIPES = [colours('#9a4450 #d86a62 #f79a80 #ffc9a8'), colours('#8d9a94 #bccabd #e6ead6 #fffbe8')];

const TOWEL = [
  colours('#1d6c78 #2f9a9f #5cc6bd #a4e8d8'),
  colours('#a8505a #e07a6c #fba68c #ffd3b4'),
  colours('#a87a3c #dca955 #f6cf7e #ffeab4'),
];

/** The pool of a view: half its width, where it begins and ends, and how deep it is at both ends. */
const poolIn = (v) =>
  v.wide
    ? { half: 5.4, near: 4.1, end: 24, shallow: 1.25, deep: 3.1 }
    : { half: 3.9, near: 3.3, end: 24, shallow: 1.25, deep: 3.1 };

const EDGE = 0.17;

/** How the scene is seen on a picture w by h dots (see `viewer`). over: what's different, for a look from another spot. */
function poolView(w, h, over) {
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

const DUSK = unit([-0.35, 0.8, -0.5]);

const SUNSET = unit([0.75, 0.15, 0.6]);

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

/** Paint a crate in a list of shades. more: a number, or a function of (face, x, y, z) that gives one. */
const crate = (s, v, where, list, more = 0) =>
  block(s, v, where, LAND, (face, x, y, z, i, j) =>
    seen(v, list, WAYS[face], [x, y, z], i, j, typeof more === 'function' ? more(face, x, y, z) : more)
  );

/** Paint the deck, the pool's edge, and the water (which only has to be known for what it is). */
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
const WATER = colours(
  '#0b4a58 #0e5f6b #12757e #178b90 #1fa1a0 #30b6ae #4bcabb #74dbc8 #a2ebd8 #d2f8ea #f6fffb'
);

// ...and how it looks round its lamps when they change colour, for the win: rose on one side, violet on the other.
const ROSY = colours(
  '#3b3a6c #5a3f80 #84488f #b2579c #d96fa4 #f089ac #ffa6b6 #ffc4c4 #ffdcd4 #ffeee6 #fffaf6'
);

const VIOLET = colours(
  '#253c78 #2f4590 #4351ab #5c61c4 #7a78d8 #9a92e6 #b8adf0 #d2c8f7 #e6dffb #f4f0fe #ffffff'
);

// The blue tiles in the pool's floor: what the water looks like over those.
const COBALT = colours(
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

/** Paint the paintHotel behind the pool: four floors with rounded balconies, a tower in the middle with bands of neon, a lit lobby. */
function paintHotel(s, v) {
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
      crate(s, v, [x0 - 0.5, x1 + 0.5, y - 0.16, y + 0.12, zz - 1.4, zz], TRIM, (face) => (face === 'front' ? 0.2 : face === 'under' ? -0.06 : 0.1)); // prettier-ignore
      // (its railing: thin bars, which you can see through)
      panel(s, v, [x0 - 0.5, y + 0.12, zz - 1.36], [x1 - x0 + 1, 0, 0], [0, 0.9, 0], LAND, (f, g, i, j) =>
        g > 0.84 || (i % 2 === 0 && one > 3) ? seen(v, TRIM, WAYS.front, [x0, y, zz], i, j, g > 0.84 ? 0.12 : -0.2) : null
      ); // prettier-ignore
    }
    crate(s, v, [x0 - 0.4, x1 + 0.4, base + tall, base + tall + 0.35, zz - 0.5, zz + 6], TRIM, 0.16);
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
  crate(s, v, [-3.4, 3.4, 3.1, 3.5, z - 4, z], TRIM, (face) => (face === 'under' ? 0.34 : 0.24));
  panel(s, v, [-1.9, base, z - 1.25], [3.8, 0, 0], [0, 2.9, 0], LAND, (f, g, i, j) =>
    Math.abs(f - 0.5) < 0.02 || f < 0.04 || f > 0.96 || g > 0.95 ? seen(v, WOOD, WAYS.front, [0, 1, z], i, j) : [LAMPS[g > 0.5 ? 1 : 2], LAMPS[g > 0.5 ? 2 : 3]]
  ); // prettier-ignore
  for (const x of [-3.1, 3.1]) crate(s, v, [x - 0.12, x + 0.12, base, 3.1, z - 3.9, z - 3.7], TRIM, 0.1);
}

const NEON = colours('#c65a6a #ff8f86 #ffc4ae #fff0e4');

/** Paint the sign on the tower: a paintPalm, a sun and three waves, in neon, its middle at [x, y, z]. */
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

/**
 * Paint a paintPalm by itself: its foot at [x, y, z], `high` metres high, leaning `lean` metres to the right at its top. r: random numbers.
 */
function paintPalm(s, v, r, [x, y, z], high, lean) {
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
  crate(s, v, [Math.min(foot, head), Math.max(foot, head), y - 0.08, y, z - 0.04, z], STRIPES[1], 0.1);
  for (const lx of [foot + side * 0.12, head])
    crate(s, v, [lx - 0.04, lx + 0.04, EDGE, y, z, z + 0.06], METAL, 0);
}

/** Paint a parasol: its pole's foot at [x, z], `high` metres high, its cloth r metres wide (half), in stripes. */
function parasol(s, v, x, z, high, r) {
  crate(s, v, [x - 0.05, x + 0.05, EDGE, high, z, z + 0.08], TRIM, 0.1);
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
  crate(s, v, [x - 0.06, x + 0.06, high + r * 0.34, high + r * 0.34 + 0.16, z - 0.05, z], STRIPES[0], 0.2);
}

/** Paint a small round table with things to drink on it: [x, z]. */
function table(s, v, x, z) {
  crate(s, v, [x - 0.04, x + 0.04, EDGE, EDGE + 0.5, z, z + 0.06], METAL, 0);
  carve(s, v, { at: [x, EDGE + 0.53, z], frame: turned(0), reach: 0.5 }, LAND, (a, b, c) => Math.max(Math.hypot(a, c) - 0.34, Math.abs(b) - 0.03), (p, n, i, j) => seen(v, STRIPES[1], n, [x, 0.6, z], i, j, 0.12)); // prettier-ignore
  // a coconut with a straw, and a glass of something orange
  carve(s, v, { at: [x - 0.12, EDGE + 0.66, z - 0.02], frame: turned(0), reach: 0.16 }, LAND, (a, b, c) => Math.max(Math.hypot(a, b, c) - 0.11, b - 0.06), (p, n, i, j) => seen(v, n[1] > 0.8 ? STRIPES[1] : WOOD, n, [x, 0.7, z], i, j, 0.1)); // prettier-ignore
  cord(s, v, [x - 0.1, EDGE + 0.7, z - 0.03], [x - 0.02, EDGE + 0.94, z - 0.03], LAND, [NEON[1], NEON[2]]);
  crate(s, v, [x + 0.08, x + 0.18, EDGE + 0.56, EDGE + 0.78, z - 0.1, z - 0.02], [LAMPS[0], LAMPS[0], LAMPS[1], LAMPS[1], LAMPS[2]], 0.2); // prettier-ignore
}

/**
 * Where the diving tower is in a view: on the deck to the right of the pool, its board out over the water. { x: where whoever jumps stands,
 * z: how far off its front is, high: how high the board is over the water, foot: the middle of its ladder }.
 */
const towerIn = (v) => {
  const { half } = poolIn(v);
  return { x: half - 0.72, z: v.wide ? 12.6 : 13.6, high: 4.5, foot: half + 1.05 };
};

const DEEP = 1.9;

/** Paint the diving tower: four legs with a ladder between the two in front, a platform with a railing, and its board. */
function tower(s, v) {
  const { half } = poolIn(v);
  const { z, high } = towerIn(v);
  const [x0, x1] = [half + 0.35, half + 1.75];
  for (const x of [x0, x1])
    for (const zz of [z + DEEP - 0.2, z])
      crate(s, v, [x - 0.1, x + 0.1, EDGE, high, zz, zz + 0.2], TRIM, zz > z ? -0.1 : 0.12);
  for (let y = 0.5; y < high - 0.3; y += 0.5)
    crate(s, v, [x0, x1, y, y + 0.09, z + 0.02, z + 0.12], METAL, 0.14);
  // the platform, and the board: thinner, out over the water
  crate(s, v, [x0 - 0.35, x1 + 0.25, high - 0.2, high, z - 0.15, z + DEEP + 0.1], TRIM, (face) => (face === 'front' ? 0.24 : face === 'under' ? -0.04 : 0.2)); // prettier-ignore
  crate(s, v, [half - 1.35, x0, high - 0.1, high, z + 0.2, z + 1.3], STRIPES[1], (face) => (face === 'front' ? 0.16 : face === 'under' ? -0.1 : 0.2)); // prettier-ignore
  // (the railing: round its back and its right end)
  const rail = seen(v, METAL, [0, 1, -0.4], [x1, high, z], 1, 1, 0.2);
  const [a, b, c] = [[x0 - 0.3, z + DEEP], [x1 + 0.2, z + DEEP], [x1 + 0.2, z - 0.1]]; // prettier-ignore
  for (const [x, zz] of [a, [(a[0] + b[0]) / 2, a[1]], b, c]) crate(s, v, [x - 0.035, x + 0.035, high, high + 0.95, zz, zz + 0.06], METAL, 0.12); // prettier-ignore
  for (const up of [0.5, 0.95])
    for (const [p, q] of [
      [a, b],
      [b, c],
    ])
      // prettier-ignore
      cord(s, v, [p[0], high + up, p[1]], [q[0], high + up, q[1]], LAND, rail, { thick: 0.06 });
}

/** The strings of lights over the pool: each from one point to another ([x, y, z]), and how far it hangs. */
const stringsIn = (v) => {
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
  // hedges in front of the paintHotel, with a gap at its door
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
  for (let y = 0.5; y < 1.9; y += 0.42) crate(s, v, [cx - 0.6 + y * 0.07, cx + 0.6 - y * 0.07, y, y + 0.08, cz + y * 0.13, cz + y * 0.13 + 0.06], STRIPES[1], 0.05); // prettier-ignore
  crate(s, v, [cx - 0.55, cx + 0.55, 1.95, 2.06, cz + 0.1, cz + 1], STRIPES[0], 0.1);
  crate(s, v, [cx - 0.55, cx + 0.55, 2.06, 3, cz + 0.9, cz + 1], STRIPES[0], 0.02);
}

/** Where the lifeguard's chair is: [x, z]. */
const chairIn = (v) => {
  const { half } = poolIn(v);
  return [-half - 1.1, v.wide ? 14.8 : 14.6];
};

/** The palms: each { at: its foot, high, lean }. They're painted by themselves, as they sway. */
function palmsIn(v) {
  const { half, end } = poolIn(v);
  return [
    { at: [-half - 4.4, EDGE, end + 4.5], high: 11.5, lean: 0.9 },
    { at: [half + 4.6, EDGE, end + 3.6], high: 10.6, lean: -1.1 },
    { at: [-half - 4, EDGE, 14.6], high: 9.6, lean: 1.1 },
    { at: [half + (v.wide ? 5.8 : 4.3), EDGE, 15.8], high: 10.4, lean: -0.9 },
  ];
}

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

const RIPPLE = 96;

const BEATS = 24;

/**
 * The net of light on the floor of a pool: BEATS pictures of RIPPLE by RIPPLE dots, one below the other, that come round again in every
 * direction, and in time. Each dot's red is how bright it is, its green and blue how the surface leans there (128: it's level).
 *
 * The surface is a sum of waves. Light that goes in where it's hollow is spread, and where it's round it's gathered: how
 * much is worked out from how the surface curves.
 */
function caustics() {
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

const FINE = 16;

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

/** What floats on the pool in a view, and how: { kind, at: [x, z], size (metres, half), yaw }. */
function floatsIn(v) {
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

const SPRINKLES = [
  [255, 250, 230],
  [120, 236, 214],
  [255, 214, 110],
  [255, 130, 120],
];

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

/**
 * After Hours' pictures, w by h dots, each { w, h, dots }: the sky; the scene without the sky and the palms, as it is and with all its lights
 * on; its map; the net of light on the pool's floor, and with that all that's known of its water, which takes too long for the game's own
 * thread (water: see waterIn, deep: see depths, floor: see floorOf); and then cut-outs, each twice as well: the four palms, and what
 * floats. (over: see poolView)
 */
function* poolPictures(w, h, over) {
  const v = poolView(w, h, over);
  yield sky(v);
  const s = plate(w, h, 2);
  paintHotel(s, v);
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
    paintPalm(own, v, r, at, high, lean);
    yield* cutOut(own);
  }
  for (const it of floatsIn(v)) {
    const own = plate(w, h, 2);
    floating(own, v, it);
    yield* cutOut(own);
  }
}

// fur, and what's white on them: each from dark to light. stripes: how much darker those are. eyes: light and dark.
const CAT_WHITE = colours('#6c6688 #9d98b6 #cbc7da #ece9f1 #ffffff');

const EYES = {
  green: colours('#5f9c2e #b6ef5a'),
  gold: colours('#b8741a #ffce4a'),
  blue: colours('#3f86c0 #a5e4ff'),
  copper: colours('#a8481c #ff9a4a'),
};

// prettier-ignore
const COATS = {
  ginger: { fur: colours('#572315 #94421c #cd6a29 #f19544 #ffc680'), white: CAT_WHITE, stripes: 0.26, eyes: EYES.green, bib: true },
  grey: { fur: colours('#262a36 #434a5c #677084 #929bb0 #c2cad9'), white: CAT_WHITE, stripes: 0.24, eyes: EYES.gold, bib: false },
  black: { fur: colours('#0d0c16 #181724 #282638 #423f5c #6b6790'), white: null, stripes: 0, eyes: EYES.green, bib: false },
  tuxedo: { fur: colours('#0e0d18 #1a1926 #2a293b #454360 #6f6c95'), white: CAT_WHITE, stripes: 0, eyes: EYES.blue, bib: true },
  cream: { fur: colours('#77625f #ab917f #d9c1a2 #f3e2c4 #fff8e6'), white: CAT_WHITE, stripes: 0.08, eyes: EYES.blue, bib: false },
  tabby: { fur: colours('#2d1b18 #543524 #835a38 #b08553 #dcb684'), white: colours('#6c5a50 #9d8671 #ccb598 #ead9bf #fff4e0'), stripes: 0.3, eyes: EYES.copper, bib: true },
  calico: { fur: colours('#7a7088 #a8a0b6 #d3cedc #efecf1 #ffffff'), white: CAT_WHITE, stripes: 0, eyes: EYES.gold, bib: false, patches: [colours('#572315 #94421c #cd6a29 #f19544 #ffc680'), colours('#12111d #201f2d #33314a #504d6c #77749a')] },
};

const NOSE = [238, 132, 150];

const INNER = [201, 112, 132];

const CAT_INK = [22, 18, 32];

const GLINT = [255, 255, 255];

/** A round part: its middle, half its width and height, how near it is (z). white: is it one that can be white? flat: it has no stripes. */
function catBall(x, y, rx, ry, z, more = {}) {
  return { x, y, rx, ry, z, ...more };
}

/** Round parts along a curve through points ([x, y] each), from r0 to r1 thick: a tail, or a leg. */
function along(points, r0, r1, z, more = {}) {
  const parts = [];
  const last = points.length - 1;
  const many = last * 7;
  for (let n = 0; n <= many; n++) {
    const t = (n / many) * last;
    const k = Math.min(last - 1, Math.floor(t));
    const f = t - k;
    // (a smooth curve through them: the points before and after it bend it)
    const [p0, p1, p2, p3] = [k - 1, k, k + 1, k + 2].map((m) => points[clamp(m, 0, last)]);
    // (the curve's x, then its y, at f of the way from p1 to p2)
    const [x, y] = [0, 1].map(
      (c) =>
        0.5 *
        (2 * p1[c] +
          (p2[c] - p0[c]) * f +
          (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * f * f +
          (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * f * f * f)
    );
    const r = r0 + (r1 - r0) * (n / many);
    parts.push(catBall(x, y, r, r, z, { ...more, tip: n / many }));
  }
  return parts;
}

/** A cat's head with its middle at (x, y), q its size. turn: where it looks, from -1 (left) to 1. ears: how far they're laid back (0 to 1). */
function head(x, y, q, { turn = 0, ears = 0, tilt = 0 } = {}) {
  const side = turn * 0.05 * q;
  return {
    face: { x: x + side * 1.5, y, q, turn },
    parts: [
      catBall(x, y, 0.29 * q, 0.225 * q, 1),
      catBall(x - 0.165 * q + side, y - 0.07 * q, 0.145 * q, 0.135 * q, 1.02), // its cheeks
      catBall(x + 0.165 * q + side, y - 0.07 * q, 0.145 * q, 0.135 * q, 1.02),
      catBall(x - 0.05 * q + side * 2, y - 0.1 * q, 0.085 * q, 0.07 * q, 1.2, { white: true, flat: true }), // its muzzle
      catBall(x + 0.05 * q + side * 2, y - 0.1 * q, 0.085 * q, 0.07 * q, 1.2, { white: true, flat: true }),
    ],
    // (each as its three corners: outer foot, tip, inner foot)
    ears: [-1, 1].map((way) => {
      const up = 0.2 * q * (1 - ears * 0.45) + way * tilt;
      return [
        [x + way * 0.285 * q + side * 0.5, y + 0.06 * q],
        [x + way * (0.245 + ears * 0.1) * q + side * 0.5, y + 0.15 * q + up],
        [x + way * 0.06 * q + side * 0.5, y + 0.18 * q],
      ];
    }),
  };
}

const TAU = Math.PI * 2;

/**
 * What a cat is made of in each pose, { parts, face, ears }. o: turn and ears (see `head`), tail: where its tail's tip is
 * in its swing (0 to 1, round and round), step: how far through a stride (0 to 1), breath: 0 or 1, paw: how high it
 * lifts one (0 to 1).
 */
const POSES = {
  /** Sitting, its front to us. */
  sit(o) {
    const swing = Math.sin(o.tail * TAU);
    const h = head(-0.02 + o.turn * 0.02, 0.7 + o.breath * 0.012, 1, o);
    const lift = o.paw ?? 0;
    return {
      ...h,
      parts: [
        ...along(
          [
            [0.16, 0.07],
            [0.34, 0.05],
            [0.44 + swing * 0.02, 0.12],
            [0.45 + swing * 0.06, 0.26],
            [0.41 + swing * 0.12, 0.36],
          ],
          0.055,
          0.04,
          -0.4,
          { ringed: true }
        ),
        catBall(0.03, 0.3, 0.235, 0.29, 0),
        catBall(0.18, 0.16, 0.17, 0.165, 0.1),
        catBall(-0.15, 0.15, 0.14, 0.15, 0.05),
        catBall(-0.02, 0.4, 0.13, 0.17, 0.35, { white: true, flat: true }), // its bib
        ...along(
          [
            [-0.08, 0.34],
            [-0.1, 0.17],
            [-0.1, 0.035],
          ],
          0.055,
          0.05,
          0.45,
          { flat: true, socks: true }
        ),
        ...(lift
          ? along(
              [
                [0.07, 0.36],
                [0.2, 0.36 + lift * 0.14],
                [0.26, 0.42 + lift * 0.34],
              ],
              0.055,
              0.06,
              1.4,
              { flat: true, socks: true }
            )
          : along(
              [
                [0.07, 0.34],
                [0.07, 0.17],
                [0.07, 0.035],
              ],
              0.055,
              0.05,
              0.45,
              { flat: true, socks: true }
            )),
        catBall(-0.11, 0.03, 0.065, 0.035, 0.6, { white: true, flat: true }),
        ...(lift ? [] : [catBall(0.075, 0.03, 0.065, 0.035, 0.6, { white: true, flat: true })]),
        ...h.parts,
      ],
    };
  },
  /** Lying with its paws tucked in, its head to the left. */
  loaf(o) {
    const h = head(-0.3 + o.turn * 0.02, 0.36 + (o.up ?? 0) * 0.14 + o.breath * 0.008, 0.95, o);
    const swing = Math.sin(o.tail * TAU);
    return {
      ...h,
      parts: [
        catBall(0.12, 0.2 + o.breath * 0.006, 0.44, 0.2 + o.breath * 0.008, 0),
        catBall(0.36, 0.17, 0.2, 0.175, 0.12),
        catBall(-0.2, 0.15, 0.2, 0.15, 0.2),
        catBall(-0.27, 0.13, 0.14, 0.11, 0.42, { white: true, flat: true }),
        catBall(-0.34, 0.035, 0.07, 0.036, 0.6, { white: true, flat: true }),
        catBall(-0.2, 0.035, 0.07, 0.036, 0.6, { white: true, flat: true }),
        ...along(
          [
            [0.5, 0.1],
            [0.36, 0.045],
            [0.18, 0.045],
            [0.06 + swing * 0.03, 0.06 + Math.max(0, swing) * 0.05],
          ],
          0.05,
          0.042,
          0.6,
          { ringed: true }
        ),
        ...h.parts,
      ],
    };
  },
  /** Asleep, curled up, its tail round its nose. */
  sleep(o) {
    const h = head(-0.25, 0.2, 0.92, { turn: -0.2, ears: 0.2 });
    const b = o.breath;
    return {
      ...h,
      shut: true,
      parts: [
        catBall(0.08, 0.22 + b * 0.008, 0.42, 0.22 + b * 0.012, 0),
        catBall(0.27, 0.2 + b * 0.006, 0.26, 0.2 + b * 0.01, 0.1),
        ...along(
          [
            [0.5, 0.13],
            [0.42, 0.045],
            [0.2, 0.035],
            [-0.05, 0.045],
            [-0.2, 0.05],
          ],
          0.06,
          0.045,
          1.3,
          { ringed: true }
        ),
        ...h.parts,
      ],
    };
  },
  /** Walking to the right, seen from the side, its head a little towards us: with one eye to see, it seemed to have lost the other. */
  walk(o) {
    const s = o.step * TAU;
    const bob = Math.abs(Math.sin(s)) * 0.012;
    const h = head(0.49, 0.55 + bob, 0.88, { turn: 0.6, ears: o.ears });
    /** A leg from a hip: its foot goes round, `at` of a stride behind. far: the one on the other side. */
    const leg = (x, at, far) => {
      const a = s + at * TAU;
      const [fx, fy] = [x + Math.cos(a) * 0.105, 0.03 + Math.max(0, Math.sin(a)) * 0.075];
      return [
        ...along(
          [
            [x, 0.27],
            [x + (fx - x) * 0.35 + 0.015, 0.15],
            [fx, fy],
          ],
          0.078,
          0.052,
          far ? -0.5 : 0.4,
          { flat: true, socks: true, dim: far ? 0.2 : 0 }
        ),
        catBall(fx + 0.02, fy + 0.002, 0.062, 0.036, far ? -0.45 : 0.45, {
          white: true,
          flat: true,
          dim: far ? 0.2 : 0,
        }),
      ];
    };
    const swing = Math.sin(o.tail * TAU) * 0.05;
    return {
      ...h,
      parts: [
        ...along(
          [
            [-0.46, 0.34],
            [-0.62, 0.42],
            [-0.68 + swing, 0.58],
            [-0.62 + swing * 2, 0.74],
            [-0.52 + swing * 3, 0.78],
          ],
          0.05,
          0.042,
          -0.3,
          { ringed: true }
        ),
        ...leg(0.22, 0.5, true),
        ...leg(-0.34, 0.25, true),
        catBall(-0.06, 0.34 + bob, 0.43, 0.165, 0),
        catBall(-0.32, 0.33 + bob, 0.19, 0.185, 0.1),
        catBall(0.24, 0.36 + bob, 0.19, 0.17, 0.1),
        catBall(0.37, 0.42 + bob, 0.13, 0.13, 0.2, { white: true, flat: true }),
        ...leg(0.28, 0, false),
        ...leg(-0.28, 0.75, false),
        ...h.parts,
      ],
    };
  },
  /** A kitten looking over the edge of something: its head, and two paws. */
  peek(o) {
    const h = head(o.turn * 0.02, 0.24 + (o.up ?? 0) * 0.06, 1.05, o);
    return {
      ...h,
      parts: [
        catBall(0, 0.0, 0.2, 0.18, 0),
        ...h.parts,
        catBall(-0.2, 0.02, 0.07, 0.05, 1.6, { white: true, flat: true }),
        catBall(0.2, 0.02, 0.07, 0.05, 1.6, { white: true, flat: true }),
      ],
    };
  },
};

// Eyes, in dots, for heads of three sizes: l light, d dark, i the pupil, w a glint, s the line of a shut one.
const LOOKS = [
  [17, ['.ll.', 'lwil', 'liil', '.di.'], ['....', '....', 's..s', '.ss.']],
  [9, ['lll', 'wil', 'dil'], ['...', 's.s', '.s.']],
  [6, ['li', 'di'], ['..', 'ss']],
  [0, ['l'], ['s']],
];

/** Is the point (x, y) in the triangle with these corners? */
function insideCorners(x, y, [a, b, c]) {
  /** On which side of the line from p to q it is. */
  const side = (p, q) => (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]);
  const [d, e, f] = [side(a, b), side(b, c), side(c, a)];
  return (d >= 0 && e >= 0 && f >= 0) || (d <= 0 && e <= 0 && f <= 0);
}

const drawn = new Map();

/**
 * A cat as dots: a list of [column, row, colour], from the dot on the ground under its middle (rows go down).
 *   pose, coat   one of POSES and of COATS
 *   tall         how many dots high it would be if it sat
 *   o            what it's doing (see POSES), and blink: are its eyes shut?
 *   light        the light on its edges: [from the left, from the right] (a colour each, or null)
 *   flip         it's the other way round
 */
function catDots(pose, coat, tall, o = {}, light = [null, null], flip = false) {
  const how = { turn: 0, tail: 0, step: 0, breath: 0, ears: 0, ...o };
  for (const k of ['tail', 'step']) how[k] = Math.round(how[k] * 12) / 12;
  for (const k of ['turn', 'ears', 'up', 'paw']) if (how[k]) how[k] = Math.round(how[k] * 5) / 5;
  const key = JSON.stringify([pose, coat, Math.round(tall * 4), how, light, flip]);
  let dots = drawn.get(key);
  if (!dots) {
    if (drawn.size > 600) drawn.clear();
    dots = make(POSES[pose](how), COATS[coat], tall, how, flip ? [light[1], light[0]] : light);
    if (flip) dots = dots.map(([i, j, c]) => [-1 - i, j, c]);
    drawn.set(key, dots);
  }
  return dots;
}

/** Work those dots out. */
function make({ parts, face, ears, shut }, coat, tall, { blink }, light) {
  // a sheet of dots that it fits on: column 0 is `left` of its middle, row 0 is at its top
  const left = Math.ceil(0.86 * tall);
  const [w, top] = [left * 2, Math.ceil(1.24 * tall)];
  const h = top + 3;
  const near = new Float32Array(w * h).fill(-1e9); // what's nearest to us at each dot...
  const which = new Int16Array(w * h).fill(-1); // ...and which part that is (-2: an ear, -3: the insideCorners of one)
  /** Go through the dots of the sheet between these places: each(k, x, y). */
  const over = (x0, x1, y0, y1, each) => {
    const [i0, i1] = [
      Math.max(0, Math.floor(x0 * tall) + left),
      Math.min(w - 1, Math.ceil(x1 * tall) + left),
    ];
    const [j0, j1] = [Math.max(0, top - Math.ceil(y1 * tall)), Math.min(h - 1, top - Math.floor(y0 * tall))];
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++) each(j * w + i, (i - left + 0.5) / tall, (top - j - 0.5) / tall);
  };
  // (each part in its turn: n is its number, and the nearest one at a dot wins)
  parts.forEach((p, n) =>
    // (d: 0 in its middle, 1 at its edge; front: how near to us it is there)
    over(p.x - p.rx, p.x + p.rx, p.y - p.ry, p.y + p.ry, (k, x, y) => {
      const [a, b] = [(x - p.x) / p.rx, (y - p.y) / p.ry];
      const d = a * a + b * b;
      if (d > 1) return;
      const front = p.z + Math.sqrt(1 - d) * 0.3;
      if (front <= near[k]) return;
      near[k] = front;
      which[k] = n;
    })
  );
  for (const ear of ears) {
    const mid = [0, 1].map((c) => (ear[0][c] + ear[1][c] + ear[2][c]) / 3);
    const small = ear.map((p) => p.map((c, k) => mid[k] + (c - mid[k]) * 0.5 - (k ? 0.01 : 0)));
    const [xs, ys] = [0, 1].map((c) => ear.map((p) => p[c]));
    // (an ear's dots: fur, with the insideCorners of the ear in the middle where it's big enough to show)
    over(Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys), (k, x, y) => {
      if (near[k] >= 1.05 || !insideCorners(x, y, ear)) return;
      which[k] = tall > 13 && insideCorners(x, y, small) ? -3 : -2;
    });
  }

  // its fur
  const fur = new Array(w * h).fill(null);
  // (each dot's shade: by how the part it's on is turned to the light, and then the coat's markings)
  over(-1, 1, -1, 2, (k, x, y) => {
    const n = which[k];
    if (n === -1) return;
    const [i, j] = [k % w, Math.floor(k / w)];
    if (n < -1) {
      fur[k] = n === -3 ? INNER : catTone(coat.fur, 0.5, i, j);
      return;
    }
    const p = parts[n];
    const [a, b] = [(x - p.x) / p.rx, (y - p.y) / p.ry];
    const c = Math.sqrt(Math.max(0, 1 - a * a - b * b));
    let v = 0.47 - a * 0.17 + b * 0.27 + c * 0.1 - (p.dim ?? 0) - clamp(0.16 - y) * 0.9;
    const white = coat.white && coat.bib && (p.white || (p.socks && y < 0.13));
    let list = white ? coat.white : coat.fur;
    if (coat.patches && !p.white) {
      const patch = noise(x * 3.4 + 7, y * 3.4 + 3, 5);
      if (patch > 0.58) list = coat.patches[0];
      else if (patch < 0.33) list = coat.patches[1];
    }
    if (white) v += 0.16;
    else if (coat.stripes) {
      // over its back, round its tail, and on its forehead
      const wave = p.ringed
        ? (p.tip * 5) % 1 > 0.55
        : !p.flat && Math.sin(x * 46 + Math.sin(y * 17) * 1.5) > 0.35 && (p.z < 0.9 ? b > -0.35 : b > 0.3);
      if (wave) v -= coat.stripes;
    }
    fur[k] = catTone(list, v, i, j);
  });

  // its edges: dark below, and with the light of a sign on them
  const lit = fur.slice();
  /** Is a part of it there, this far from a dot in column i? */
  const has = (k, i, aside) => i + aside >= 0 && i + aside < w && fur[k + aside] !== null;
  for (let k = 0; k < w * h; k++) {
    const c = fur[k];
    if (!c) continue;
    const i = k % w;
    const [l, r] = [has(k, i, -1), has(k, i, 1)];
    const thin = (!l && !has(k, i, 2)) || (!r && !has(k, i, -2)); // (a tail or a leg would be nothing but light)
    if (!l && light[0]) lit[k] = mix(c, light[0], thin ? 0.3 : 0.58);
    else if (!r && light[1]) lit[k] = mix(c, light[1], thin ? 0.3 : 0.58);
    else if (k < w || !fur[k - w]) lit[k] = mix(c, [205, 205, 240], 0.2);
    else if (k + w >= w * h || !fur[k + w]) lit[k] = mix(c, CAT_INK, 0.45);
  }

  // its face
  /** Put a colour on a dot: i to the right of its middle, j rows below the ground's. */
  const put = (i, j, c) => {
    if (i + left >= 0 && i + left < w && j + top >= 0 && j + top < h) lit[(j + top) * w + i + left] = c;
  };
  const wide = face.q * 0.54 * tall; // its head, in dots
  const [, open, closed] = LOOKS.find(([from]) => wide >= from);
  const look = blink || shut ? closed : open;
  const size = look[0].length;
  for (const way of [-1, 1]) {
    const apart = face.q * (0.138 - Math.abs(face.turn) * 0.018);
    const i0 = Math.round((face.x + way * apart) * tall - size / 2);
    const j0 = -Math.round((face.y + face.q * 0.02) * tall) - Math.ceil(look.length / 2);
    for (let y = 0; y < look.length; y++)
      for (let x = 0; x < size; x++) {
        const what = look[y][x];
        if (what === '.') continue;
        put(
          i0 + x,
          j0 + y,
          what === 'l' ? coat.eyes[1] : what === 'd' ? coat.eyes[0] : what === 'w' ? GLINT : CAT_INK
        );
      }
  }
  const nx = Math.round((face.x + face.turn * 0.03) * tall - 0.5);
  const ny = -Math.round((face.y - face.q * 0.075) * tall);
  put(nx, ny, NOSE);
  if (wide > 11) put(nx - 1, ny, NOSE);
  if (wide > 8.5) {
    put(nx, ny + 1, mix(CAT_INK, NOSE, 0.3));
    for (const way of [-1, 1]) put(nx + way, ny + 2, mix(CAT_INK, NOSE, 0.2));
  }

  const dots = [];
  for (let k = 0; k < w * h; k++) if (lit[k]) dots.push([(k % w) - left, Math.floor(k / w) - top, lit[k]]);
  return dots;
}

/** One of a list of shades for v (0 to 1), with a little of the pattern where two meet. */
function catTone(list, v, i, j) {
  return list[
    clamp(Math.floor(clamp(v) * (list.length - 1) + 0.5 + (grain(i, j) - 0.5) * 0.35), 0, list.length - 1)
  ];
}

const LANDS = 1.2;

/** Where it lands in a view: [x, z]. */
const landing = (v) => (v.wide ? [3.3, 10.6] : [2, 12.4]);

/** Where it comes up again, near us, and how big it's drawn there: [x, z, how big]. (On a phone that's under the win's card.) */
const comesUp = (v) => (v.wide ? [3.4, 6.2, 1.25] : [0.5, 3.62, 0.64]);

/** The hippo during a win: { pose, x, y (its feet), z, ... }, or null: it's out of sight. */
function jumpAt(v, win) {
  const { x: x0, z, high } = towerIn(v);
  const z0 = z + 0.6;
  const [x1, z1] = landing(v);
  const off = 0.3;
  if (win < off) return { pose: 'stands', x: x0, y: high, z: z0, crouch: Math.sin((win / off) * Math.PI) };
  if (win < LANDS) {
    const t = (win - off) / (LANDS - off);
    // up first, and then down, faster and faster
    const y = high + 2.3 * 4 * t * (1 - t) * 0.86 - high * t * t - t * 0.9;
    return { pose: t < 0.2 ? 'leaps' : 'tucks', x: x0 + (x1 - x0) * t, y, z: z0 + (z1 - z0) * t, turn: clamp((t - 0.2) / 0.8) }; // prettier-ignore
  }
  const [x2, z2] = comesUp(v);
  if (win < 2.2) {
    // it swims towards us along the floor
    const t = eased(clamp((win - LANDS - 0.1) / 0.85));
    return { pose: 'dives', x: x1 + (x2 - x1) * t, y: 0, z: z1 + (z2 - z1) * t };
  }
  if (win > 3.76) return null;
  const up = swell(win, 2.2, 2.42, 3.48, 3.76);
  return { pose: 'swims', x: x2, y: up - 1, z: z2, open: win > 2.4 && win < 3.44 ? 1 : 0 };
}

/** After a win it climbs up to its board again: how it does, `since` seconds after the win (as from jumpAt). */
function climbAt(v, since) {
  const { x, z, high, foot } = towerIn(v);
  const [from, long, rungs] = [0.5, 4, 9];
  if (since < from) return null;
  const k = ((since - from) / long) * rungs;
  if (k < rungs) {
    const rung = Math.floor(k);
    return { pose: 'climbs', x: foot, y: 0.2 + ((high - 0.2) * (rung + eased(clamp((k - rung) * 1.6)))) / rungs, z: z + 0.6, hand: rung % 2 ? 1 : -1 }; // prettier-ignore
  }
  // (up there it walks out along the board, and cheers)
  const on = clamp((since - from - long) / 1.1);
  return { pose: 'stands', x: foot + (x - foot) * on, y: high, z: z + 0.6, crouch: on < 1 ? 0.5 + 0.5 * Math.sin(since * 16) : 0, cheers: on === 1 }; // prettier-ignore
}

const BACK = 7;

const FOAM = [
  [255, 255, 255],
  [214, 250, 240],
  [150, 234, 220],
];

const SHADED = [84, 190, 190];

const SOAKED = [86, 58, 66];

/** The water that goes up where the hippo went in: a crown, and then a column in its middle. */
function drawPlume(pic, v, win) {
  const age = win - LANDS;
  if (age < 0 || age > 1.25) return;
  const [x, z] = landing(v);
  const one = v.far / z;
  const [i0, j0] = [v.sx(x, z), v.sy(0, z)];
  for (const [wide, tall, from, long, own] of [
    [2.5, 3.1, 0, 0.72, 1],
    [1.15, 6.4, 0.12, 1.05, 2],
  ]) {
    const u = (age - from) / long;
    if (u <= 0 || u >= 1) continue;
    const high = tall * 4 * u * (1 - u) * one;
    const foot = wide * (0.55 + u * 0.75) * one;
    for (let j = 0; j < high; j++) {
      const f = j / high;
      // (the crown opens outwards, the column narrows, and both are ragged at the top)
      const q = own === 1 ? foot * (0.72 + f * 0.5) : foot * (0.7 - f * 0.34);
      for (let i = Math.floor(-q); i <= q; i++) {
        const side = Math.abs(i) / q;
        const rough = noise((i + 50) / 2.2, (j + age * 60) / 3.4, 7 + own);
        if (rough < 0.18 + f * 0.5 + side * side * 0.22 + u * 0.24) continue;
        if (own === 1 && f > 0.35 && side < 0.5 * f) continue; // (it's hollow)
        pic.put(Math.round(i0 + i), Math.round(j0 - j), z - 0.4, FOAM[rough > 0.66 ? 0 : rough > 0.45 ? 1 : 2], 0.95); // prettier-ignore
      }
    }
  }
}

/** The drops that fly off it, all over the pool, and towards us. */
function drawDrops(pic, v, win) {
  const age = win - LANDS;
  if (age < 0 || age > 2.1) return;
  const [x0, z0] = landing(v);
  const r = seeded(77);
  for (let n = 0; n < 150; n++) {
    const [a, out, up, late, big] = [r() * 6.283, 1.2 + r() * 5.4, 5 + r() * 6.5, r() * 0.14, r()];
    const s = age - late;
    const y = up * s - 4.9 * s * s;
    if (s < 0 || y < 0) continue;
    const z = z0 + Math.sin(a) * out * s * (Math.sin(a) < 0 ? 2.3 : 0.9);
    if (z < 1) continue;
    const one = v.far / z;
    const [i, j] = [Math.round(v.sx(x0 + Math.cos(a) * out * s, z)), Math.round(v.sy(y, z))];
    drop(pic, i, j, z, Math.min(one * (0.04 + big * 0.07), v.h * 0.024), Math.abs(up - 9.8 * s) > 3, FOAM[n % 2 ? 1 : 2]); // prettier-ignore
  }
}

/** A drop in the air at (i, j), z metres off and q dots across: a near one is round, with light on its upper side. fast: it's longer then; c: its colour. */
function drop(pic, i, j, z, q, fast, c) {
  if (q < 2.5) {
    const size = Math.max(1, Math.round(q));
    for (let b = 0; b < size + (fast ? 1 : 0); b++)
      for (let a = 0; a < size; a++) pic.put(i + a, j + b, z, a + b === 0 ? FOAM[0] : c, 0.95);
    return;
  }
  const [wide, tall] = [q * 0.55, q * (fast ? 0.74 : 0.58)];
  for (let b = Math.ceil(-tall); b <= tall; b++)
    for (let a = Math.ceil(-wide); a <= wide; a++) {
      const [e, f] = [a / wide, b / tall];
      const d = e * e + f * f;
      if (d > 1) continue;
      const lit = e * 0.5 + f * 0.8; // (under 0: on the side of the light)
      pic.put(i + a, j + b, z, lit < -0.42 ? FOAM[0] : d > 0.5 && lit > 0.3 ? SHADED : c, 0.95);
    }
}

/**
 * The drops that land on us, as on a window: each shows what's behind it upside down; they run down, and are gone. Worked out from `pic` as it is.
 */
function drawOnUs(pic, win, size) {
  const age = win - LANDS - 0.34;
  if (age < 0 || age > 2.2) return;
  const r = seeded(31);
  const { w, h, dots } = pic;
  for (let n = 0; n < 26; n++) {
    const [x, y, big, late, slow] = [r() * w, (0.03 + r() * 0.85) * h, r(), r() * 0.45, r()];
    const s = age - late;
    const a = clamp((1.75 - s) / 0.35);
    if (s < 0 || a <= 0) continue;
    const q = (0.006 + 0.026 * big ** 3) * size + 0.8;
    const run = big > 0.45 ? Math.max(0, s - 0.25 - slow * 0.5) ** 1.7 * h * (0.07 + slow * 0.1) : 0;
    const cy = y + run;
    const under = [];
    // the drop itself, a bit longer below
    for (let j = Math.ceil(cy - q); j <= cy + q * 1.3; j++)
      for (let i = Math.ceil(x - q); i <= x + q; i++) {
        const [b, c] = [(i - x) / q, (j - cy) / (j > cy ? q * 1.3 : q)];
        const d = b * b + c * c;
        if (d > 1) continue;
        const from = (clamp(Math.round(cy - c * q * 2.4), 0, h - 1) * w + clamp(Math.round(x - b * q * 2.4), 0, w - 1)) * 4; // prettier-ignore
        const c0 = [dots[from], dots[from + 1], dots[from + 2]];
        under.push([i, j, d > 0.55 && c < -0.1 ? mix(c0, [16, 62, 74], 0.4) : d > 0.5 && c > 0.3 ? mix(c0, FOAM[0], 0.55) : mix(c0, FOAM[1], 0.14)]); // prettier-ignore
      }
    for (const [i, j, c] of under) pic.put(i, j, 0, c, steps(a, i, j));
    if (q > 2) pic.put(Math.round(x - q * 0.4), Math.round(cy - q * 0.4), 0, FOAM[0], a);
    // and the wet line it leaves
    for (let k = 1; k < run - q; k++) {
      const j = Math.round(cy - q - k);
      pic.put(
        Math.round(x + Math.sin(k * 0.3 + n) * 0.6),
        j,
        0,
        FOAM[1],
        steps(0.34 * a * (1 - k / run), Math.round(x), j)
      );
    }
  }
}

/** The lamps on the strings over the pool: [column, row, how big, which], from the far ones to the near ones. */
function bulbsIn(v) {
  const found = [];
  const cords = [];
  for (const [k, [a, b, sag]] of stringsIn(v).entries()) {
    const many = Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.95);
    for (let n = 0; n <= many * 10; n++) {
      const t = n / (many * 10);
      const [x, y, z] = [0, 1, 2].map((c) => a[c] + (b[c] - a[c]) * t);
      const [i, j] = [v.sx(x, z), v.sy(y - sag * 4 * t * (1 - t), z)];
      cords.push([Math.round(i), Math.round(j), z]);
      if (n % 10 === 5) found.push([Math.round(i), Math.round(j) + 1, v.far / z, k * 40 + n / 10, z]);
    }
  }
  return { bulbs: found.sort((p, q) => q[4] - p[4]), cords };
}

const PARTY = [LAMPS[2], [255, 150, 150], [140, 244, 224], [255, 214, 110]];

/** Those lamps on a picture: they glow, and in a win they take turns. */
function drawBulbs(pic, { bulbs, cords }, t, win, on) {
  for (const [i, j] of cords) pic.put(i, j, 0, [22, 62, 74]);
  for (const [i, j, one, n] of bulbs) {
    const beat = win == null ? 0 : Math.sin(win * 9 - n * 0.9);
    const c = on > 0.3 ? PARTY[Math.floor(n + Math.floor((win ?? 0) * 3)) % 4] : LAMPS[2];
    const q = one > 30 ? 2 : one > 13 ? 1 : 0;
    halo(
      pic,
      i + 0.5,
      j + 0.5,
      2.5 + one * 0.16,
      c,
      0.42 + on * (0.2 + beat * 0.16) + Math.sin(t * 1.3 + n) * 0.04
    );
    for (let b = 0; b <= q; b++) for (let a = -Math.floor(q / 2); a <= Math.ceil(q / 2); a++) pic.put(i + a, j + b, 0, b ? c : LAMPS[3]); // prettier-ignore
    if (!q) pic.put(i, j, 0, LAMPS[3]);
  }
}

/** Something in the water, drawn down to where the water is: what's under it is left out, and a bright line goes round it. */
function wade(pic, v, map, dots, x, z, sink, t, { flip = false, ring = 0.5, mirror = true } = {}) {
  const [i0, j0] = [Math.round(v.sx(x, z)), Math.round(v.sy(0, z))];
  const one = v.far / z;
  for (const [a, b, c] of dots) {
    const i = i0 + (flip ? -1 - a : a);
    const j = j0 + b + sink;
    if (j < j0) pic.put(i, j, z, c);
    else if (mirror && j < j0 + one * 0.9) {
      // (what's under water, pale and broken up)
      const aside = Math.round(Math.sin(j * 1.7 + t * 3) * 0.8);
      pic.put(i + aside, j, z, mix(c, WATER[4], 0.55), steps(0.55 - (j - j0) / (one * 1.7), i, j));
    }
  }
  const q = ring * one;
  for (let n = 0; n < q * 5; n++) {
    const a = (n / (q * 5)) * 6.283;
    const [i, j] = [
      Math.round(i0 + Math.cos(a) * q * (1 + 0.06 * Math.sin(t * 2 + a * 3))),
      Math.round(j0 + Math.sin(a) * q * 0.3),
    ];
    if (Math.sin(a) > -0.2 && map[(j * pic.w + i) * 4 + 1] === PUDDLE) pic.put(i, j, z, WATER[Math.sin(t * 2.2 + a * 2) > 0 ? 9 : 7], 0.75); // prettier-ignore
  }
}

const HOPS = [1.98, 2.46, 3.42, 3.88];

// where on the hippo each of them sits: metres aside and up from the water under its middle (the last two go to either side of it)
const SEATS = [
  [0, 1],
  [-0.66, 0.24],
  [0.66, 0.24],
  [-1.1, 0],
  [1.1, 0],
];

/**
 * The ducks: a mother and her little ones behind her, going to and fro across the pool; in a win the wave throws them up, and the hippo comes up
 * under them. Gives where each is: { x, y, z, way (1: it swims to the right, -1: to the left), big }.
 */
function ducksAt(v, t, win) {
  // (how far they go, to each side; how far off; how far it is from one to the next)
  const [left, far, off, gap] = v.wide ? [0.7, 4.7, 6.5, 0.42] : [-0.95, 1.05, 3.72, 0.27];
  const mid = (left + far) / 2;
  const reach = far - mid;
  const [x2, z2, big] = comesUp(v);
  const [a0, a1, b0, b1] = HOPS;
  const on = win == null ? 0 : clamp((win - a0) / (a1 - a0)) - clamp((win - b0) / (b1 - b0)); // how far onto the hippo
  const found = [];
  for (let n = 0; n < 5; n++) {
    const s = t * (v.wide ? 0.36 : 0.22) - (n ? gap * (0.5 + n) : 0);
    const a = (((s / (reach * 2)) % 2) + 2) % 2; // 0 to 1: to the right, 1 to 2: back
    const turn = Math.sin(a * Math.PI) * 0.5; // (they come round in a loop)
    const x = mid + (a < 1 ? a * 2 - 1 : 3 - a * 2) * reach;
    const z = off + turn * off * 0.07 + Math.sin(s * 3) * 0.04;
    const [sx, sy] = SEATS[n];
    found.push({
      x: x + (x2 + sx * big - x) * on,
      y: sy * big * on + (1.3 + n * 0.16) * big * 4 * on * (1 - on),
      z: z + (z2 - 0.06 - z) * on,
      way: a < 1 ? 1 : -1,
      big: v.wide ? 1 : 0.64,
    });
  }
  return found;
}

/** Those ducks on a picture, the last one first. scared: they've been splashed (0 to 1). */
function drawDucks(pic, v, ducks, t, scared) {
  for (let n = ducks.length - 1; n >= 0; n--) {
    const { x, y, z, way, big } = ducks[n];
    const one = v.far / z;
    const inIt = y < 0.1; // (in the water)
    const hop = inIt ? Math.round(Math.abs(Math.sin(t * 12 + n)) * scared * one * 0.08) : 0;
    const [i, j] = [Math.round(v.sx(x, z)), Math.round(v.sy(y, z))];
    const down = (inIt && Math.sin(t * 2 + n * 1.3) > 0.2 ? 1 : 0) - hop;
    const dots = (n ? ducklingSwims : duckSwims)(Math.round(one * big), Math.round(Math.sin(t * 7 + n)));
    for (const [a, b, c] of dots) {
      const at = i + (way > 0 ? a : -1 - a);
      if (b < 0 || !inIt) pic.put(at, j + b + down, 0, c);
      if (inIt && b < 0 && b > -one * big * 0.2) pic.put(at, j - b - 1, 0, c, 0.22); // (and mirrored in the water)
    }
  }
}

/** A list of colours as one row of numbers: red, green, blue of the first, and so on. */
function flat(list) {
  return Float32Array.from(list.flat());
}

const PLAIN = flat(WATER);

const PINK = flat(ROSY);

const MAUVE = flat(VIOLET);

const BLUE = flat(COBALT);

/**
 * Put the water on a picture: each dot of it is the pool's floor as it's seen through the ripples, with the net of light on it (light: its
 * pictures, see `caustics`), and what's `above` mirrored in it. water and deep: what's known of each dot (see waterIn
 * and depths), floor: see floorOf (all). The rest: t, the time; on, how far the lamps have changed colour (0 to 1); splash, how many seconds ago the
 * hippo went in, at lx, lz; and for each dot how far rings shift it (off), how they shine (shines), and the shadow on it (dark).
 */
function flood(pic, water, deep, floor, light, above, { t, on, splash, off, shines, dark, lx, lz }) {
  const { w, dots } = pic;
  const { n, k: place, i: column, j: line, from: source, strong: mirror } = water;
  const { u: U, w: W, x: X, z: Z, shift, line: lines, light: base, lamp } = deep;
  // (the net and the ripples are two layers of the same pattern, in which time goes round in BEATS pictures)
  const net1 = (Math.floor(t * 7.5) % BEATS) * RIPPLE * RIPPLE;
  const net2 = ((Math.floor(t * 5.5) + 9) % BEATS) * RIPPLE * RIPPLE;
  const waves = [0, 0.45, 0.95].filter((late) => splash > late);
  for (let m = 0; m < n; m++) {
    const x = X[m];
    const z = Z[m];
    // how the surface leans here
    const q = (net1 + (((z * 23 + 400) | 0) % RIPPLE) * RIPPLE + (((x * 23 + 960) | 0) % RIPPLE)) * 4;
    let sx = (light[q + 1] - 128) / 60;
    let sy = (light[q + 2] - 128) / 60;
    let crest = 0;
    if (waves.length) {
      // the big waves that go out from the jump
      const a = x - lx;
      const b = z - lz;
      const d = Math.sqrt(a * a + b * b) + 0.01;
      for (const late of waves) {
        const p = (d - (splash - late) * 7.2) / 0.85;
        if (p > 1.6 || p < -1.6) continue;
        const wave = Math.cos(p * 1.96) * (1 - late * 0.6) * Math.max(0, 1.25 - splash / 2.4) * 9;
        sx += (a / d) * wave;
        sy += (b / d) * wave;
        // (its crest is white, but broken)
        const thin = 1 - Math.abs(p - 0.1) / 0.34;
        if (thin > 0)
          crest = Math.max(
            crest,
            thin * (1 - late * 0.6) * Math.min(1, 1.15 - splash / 2.2) * (light[q] > 70 ? 1.25 : 0.5)
          );
      }
    }
    const u = U[m] + sx * shift[m];
    const along = W[m] + sy * shift[m] + off[m] * 0.05;
    const e = (net2 + (((along * 21 + 2000) | 0) % RIPPLE) * RIPPLE + (((u * 21 + 2000) | 0) % RIPPLE)) * 4;
    const e2 = (net1 + (((along * 13 + 2030) | 0) % RIPPLE) * RIPPLE + (((u * 13 + 2050) | 0) % RIPPLE)) * 4;
    const web = (light[e] * 0.62 + light[e2] * 0.5) / 255;
    let bright = base[m] + web * (0.34 + lamp[m] * 0.24) - dark[m];
    const wide = lines[m];
    if (wide) {
      // the lines between the tiles, half a metre apart
      const a = u * 2 + 400;
      const b = along * 2 + 400;
      if (a - (a | 0) < wide * 0.6 || b - (b | 0) < wide) bright -= 0.075;
    }
    const a = ((u - floor.x0) * FINE) | 0;
    const b = ((along - floor.z0) * FINE) | 0;
    const tiles =
      a >= 0 && a < floor.across && b >= 0 && b < floor.along ? floor.at[b * floor.across + a] : 0;
    const i = column[m];
    const j = line[m];
    const g0 = grain(i, j);
    const c = Math.max(0, Math.min(10, ((bright < 0 ? 0 : bright) * 10 + (g0 - 0.5) * 0.75 + 0.5) | 0)) * 3;
    let red = PLAIN[c];
    let green = PLAIN[c + 1];
    let blue = PLAIN[c + 2];
    if (tiles) {
      red += (BLUE[c] - red) * 0.72;
      green += (BLUE[c + 1] - green) * 0.72;
      blue += (BLUE[c + 2] - blue) * 0.72;
    }
    if (on > 0) {
      // the lamps change colour: to violet, and on the left on from there to rose
      const turned = Math.min(1, lamp[m] * 1.5) * on;
      const side = u < -2 ? 1 : u > 2 ? 0 : 0.5 - u * 0.25;
      const q1 = (((turned * (1 + side) > 1 ? 1 : turned * (1 + side)) * 6 + g0 * 0.8) | 0) / 6;
      const q2 = ((Math.max(0, turned * 2 - 1) * side * 6 + g0 * 0.8) | 0) / 6;
      red += (MAUVE[c] - red) * q1;
      green += (MAUVE[c + 1] - green) * q1;
      blue += (MAUVE[c + 2] - blue) * q1;
      red += (PINK[c] - red) * q2;
      green += (PINK[c + 1] - green) * q2;
      blue += (PINK[c + 2] - blue) * q2;
    }
    // what's mirrored in it, broken up by the ripples
    const strong = mirror[m];
    if (strong > 0.05 && source[m] >= 0) {
      const to = source[m] + (Math.round(sy * 1.5 + off[m]) * w + Math.round(sx * 1.1)) * 4;
      const at = to >= 0 && to < above.length ? to : source[m];
      red += (above[at] - red) * strong;
      green += (above[at + 1] - green) * strong;
      blue += (above[at + 2] - blue) * strong;
    }
    // where a ripple catches the light of the sky
    const glint = Math.min(1, Math.max(shines[m] * 0.7, crest, sy > 1.25 && strong > 0.03 ? 0.3 : 0));
    if (glint) {
      red += (255 - red) * glint;
      green += (255 - green) * glint;
      blue += (250 - blue) * glint;
    }
    const k = place[m];
    dots[k] = red;
    dots[k + 1] = green;
    dots[k + 2] = blue;
  }
}

/** Put a palm (a cut-out) on a picture w by h dots (all: its dots as whole numbers): it sways, its top the most. n: which one it is; on: how far the lights are on. */
function sway(all, w, h, it, n, t, on) {
  const { now: a, bright: b } = it;
  for (const [j, from, to] of it.runs) {
    const row = it.y + j;
    if (row < 0 || row >= h) continue;
    const aside = Math.round(Math.sin(t * 0.8 + n * 1.7 + j * 0.01) * (1 - j / it.h) ** 1.5 * 1.7);
    for (let i = Math.max(from, -it.x - aside); i < Math.min(to, w - it.x - aside); i++)
      all[row * w + it.x + aside + i] = (grain(i, j) < on ? b : a)[j * it.w + i];
  }
}

/** After Hours from its painted pictures (poolPictures), w by h dots: returns draw(ctx, t, win). over: see poolView. */
function poolPlay(w, h, pics, over) {
  const v = poolView(w, h, over);
  const [sky, now, party, { dots: map }, net, ...cuts] = pics;
  const { water, deep, floor } = net; // (what's known of each dot of water, and the pool's floor)
  const pic = picture(w, h, map);
  const { dots } = pic;
  const all = new Uint32Array(dots.buffer, dots.byteOffset, dots.length / 4);
  // the scene with the sky in it, as it is and with every light on
  const [calm, bright] = [now, party].map((scene) => {
    const full = new Uint32Array(w * h);
    const [from, over2] = [scene, sky].map(
      ({ dots: d }) => new Uint32Array(d.buffer, d.byteOffset, d.length / 4)
    );
    for (let k = 0; k < full.length; k++) full[k] = map[k * 4] ? from[k] : over2[Math.min(k, over2.length - w + (k % w))]; // prettier-ignore
    return full;
  });
  const pool = poolIn(v);
  const palms = [0, 1, 2, 3].map((n) => ready(cuts[n * 2], cuts[n * 2 + 1]));
  const floats = floatsIn(v).map((it, n) => ({ ...it, cut: ready(cuts[8 + n * 2], cuts[9 + n * 2]) }));
  const [ring, mat] = floats;
  const strings = bulbsIn(v);
  const [off, shines, dark] = [0, 1, 2].map(() => new Float32Array(water.n));
  const above = new Uint8ClampedArray(dots.length); // what the water mirrors
  const [cx, cz] = chairIn(v);
  const tower = towerIn(v);
  const [lx, lz] = landing(v);

  /** Darken the pool's floor under something that floats at (x, z), a by b metres: its shadow. */
  const shadow = (x, z, a, b, strong) => {
    const j0 = Math.max(v.line, Math.floor(v.sy(0, z + b + 2)));
    const j1 = Math.min(h - 1, Math.ceil(v.sy(0, Math.max(pool.near, z - b - 1.6))));
    const q = ((a + 1) * v.far) / Math.max(2, z - b - 1.6);
    const i1 = Math.min(w - 1, v.sx(x, z) + q);
    for (let j = j0; j <= j1; j++)
      for (let i = Math.max(0, Math.floor(v.sx(x, z) - q)); i <= i1; i++) {
        const m = water.at[j * w + i];
        if (m < 0) continue;
        const d = Math.hypot((deep.u[m] - x) / a, (deep.w[m] - z) / b);
        if (d < 1) dark[m] = Math.max(dark[m], strong * (1 - d * d * 0.5));
      }
  };

  let won = -1e9; // when the last win was
  /** Put it all together for a moment. */
  return (ctx, t, win) => {
    if (win != null) won = t;
    const since = t - won;
    const on = win == null ? 0 : eased(swell(win, LANDS - 0.1, LANDS + 0.35, 3.3, 3.9));
    if (on <= 0) all.set(calm);
    else for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k++) all[k] = (grain(i, j) < on ? bright : calm)[k]; // prettier-ignore
    for (const n of [0, 1]) sway(all, w, h, palms[n], n, t, on);
    drawNeon(pic, v, t, win);
    const waits = { pose: 'stands', x: tower.x, y: tower.high, z: tower.z + 0.6, crouch: 0 };
    const hippo = win != null ? jumpAt(v, win) : since > 0 && since < BACK ? climbAt(v, since) : waits;
    if (hippo?.pose === 'stands' || hippo?.pose === 'climbs') drawHippo(pic, v, hippo, t, win);
    drawBulbs(pic, strings, t, win, on);

    // ---- the water
    above.set(dots);
    off.fill(0);
    shines.fill(0);
    dark.fill(0);
    const ducks = ducksAt(v, t, win);
    /** Something that goes from -1 to 1 and back in `secs` seconds. when: where in that it is at first. */
    const drift = (secs, when) => Math.sin((t / secs) * 6.283 + when);
    // (the wave pushes the ring aside)
    const aside = win == null ? 0 : swell(win, LANDS + 0.8, LANDS + 1.3, 3.1, 3.95) * (v.wide ? -0.5 : 0.5);
    const [rx, mx] = [
      ring.at[0] + drift(23, 0) * (v.wide ? 0.5 : 0.35) + aside,
      mat.at[0] + drift(31, 2) * 0.45,
    ];
    shadow(rx, ring.at[1], ring.size, ring.size, 0.2);
    shadow(mx, mat.at[1], mat.size, mat.size * 0.5, 0.2);
    if (hippo?.pose === 'dives') shadow(hippo.x, hippo.z + 0.5, v.wide ? 1 : 0.7, v.wide ? 1.5 : 1, 0.42);
    // rings on the water: from the ducks, a drip from the ladder, and what falls in
    for (const [n, d] of ducks.entries())
      for (let k = 0; k < 2 && d.y < 0.1; k++) {
        const age = ((t * 0.9 + n * 0.23 + k * 0.5) % 1) * 1.1;
        ringsOn(v, water, off, shines, {
          x: d.x - d.way * age * 0.3,
          z: d.z,
          age: age * (v.wide ? 1 : 0.8),
          big: v.wide ? 0.42 : 0.15,
        });
      }
    const drip = (t * 0.7) % 3;
    if (drip < 1.1)
      ringsOn(v, water, off, shines, { x: pool.half - 0.35, z: pool.end - 5, age: drip, big: 0.5 });
    const splash = win == null ? -1 : win - LANDS;
    if (splash > 0.25)
      for (let n = 0; n < 16; n++) {
        const [a, b, c] = [chance(n, 1, 5), chance(n, 2, 5), chance(n, 3, 5)];
        const age = splash - 0.35 - c * 1.2;
        if (age > 0 && age < 1.1) ringsOn(v, water, off, shines, { x: (a * 2 - 1) * (pool.half - 0.5), z: pool.near + 1 + b * (pool.end - pool.near - 2), age, big: 0.6 }); // prettier-ignore
      }
    flood(pic, water, deep, floor, net.dots, above, { t, on, splash, off, shines, dark, lx, lz });
    for (const l of deep.lamps) {
      // (those in the side walls are seen from the side: they're narrow)
      const q = Math.max(1, (v.far / l.z) * 0.12);
      const narrow = Math.abs(l.x) === pool.half ? 0.55 : 1;
      halo(pic, l.i, l.j, q * 4, on > 0.5 ? (l.x < 0 ? ROSY : VIOLET)[8] : WATER[9], 0.6);
      for (let b = Math.floor(-q * 0.6); b <= q * 0.6; b++)
        for (let a = Math.floor(-q * narrow); a <= q * narrow; a++)
          if (Math.hypot(a / (q * narrow + 0.3), b / (q * 0.6 + 0.3)) <= 1)
            pic.put(Math.round(l.i + Math.sin(t * 2.3 + b * 1.4 + l.z) * q * 0.12) + a, Math.round(l.j) + b, 0, WATER[Math.hypot(a, b) < q * 0.4 ? 10 : 9]); // prettier-ignore
    }

    // ---- who's in it, from the far end to us
    const wet = win == null ? 0 : swell(win, LANDS + 0.2, LANDS + 0.35, 2.9, 3.6); // (they've been splashed)
    const shut = win != null && win > LANDS + 0.1 && win < LANDS + 0.9;
    /** How high the wave lifts whoever floats d metres from where the hippo went in. */
    const toss = (d) => (win == null ? 0 : throwUp(win - LANDS - d / 7.2));
    /** Does somebody blink just now? when: so that they don't all do it at once. */
    const blink = (when) => (t + when) % 4.7 < 0.16;
    const [gx, gz] = v.wide ? [3.3, 20.6] : [1.4, 20.4];
    wade(pic, v, map, giraffeStands(v.far / gz, shut ? -1 : turnOf(t, 13, 0), shut || blink(1), Math.sin(t * 3) > 0 && t % 9 < 5 ? 1 : 0), gx, gz, 1, t, { ring: 0.5 }); // prettier-ignore
    drawPlume(pic, v, win ?? -1);
    {
      const [i, j, one] = afloat(pic, v, all, mat, mx, t, toss(3.4), on);
      const looks = shut || (t % 21 > 12 && t % 21 < 15) ? 1 : 0;
      putBeast(pic, crocodileReads(Math.round(one), t % 9 < 0.3 ? 1 : 0, Math.round(drift(5, 0) * 2) / 2, looks), i, j - Math.round(one * 0.08)); // prettier-ignore
    }
    {
      const [i, j, one] = afloat(pic, v, all, ring, rx, t, toss(7), on);
      const awake = win != null && win > LANDS + 0.5 && win < 3.7;
      putBeast(pic, otterDozes(Math.round(one), Math.sin(t * 1.5) > 0 ? 1 : 0, Math.round(drift(4, 1) * 2) / 2, awake), i, j); // prettier-ignore
      if (!awake) drawSnores(pic, i - one * 0.5, j - one * 0.9, t, one);
    }
    if (win == null) drawDucks(pic, v, ducks, t, 0);
    const [ax, az] = v.wide ? [-3.9, 9.9] : [-2.35, 8.6];
    wade(pic, v, map, capybaraSoaks(Math.round((v.far / az) * 1.25), win != null && win > LANDS && win < 3.4, t % 6 < 0.3 ? 1 : 0), ax, az, 1 + (Math.sin(t * 0.9) > 0 ? 1 : 0), t, { ring: 0.62 }); // prettier-ignore

    if (hippo?.pose === 'swims') {
      const big = comesUp(v)[2];
      const one = (v.far / hippo.z) * big;
      wade(pic, v, map, hippoSwims(Math.round(one), hippo.open, hippo.open > 0), hippo.x, hippo.z, -Math.round(hippo.y * one), t, { ring: big }); // prettier-ignore
      if (hippo.open) drawSnort(pic, v, hippo, win);
    }
    if (win != null) drawDucks(pic, v, ducks, t, wet);

    // ---- who's round it
    const one = v.far / cz;
    const jumpy = win != null && win > 0.25 && win < 3.5;
    putBeast(pic, penguinSits(Math.round(one * 1.15), jumpy ? (Math.sin(win * 14) > 0 ? 1 : 0.6) : 0, jumpy ? 0 : turnOf(t, 9, 1), jumpy, shut || blink(2)), Math.round(v.sx(cx, cz)), Math.round(v.sy(2.08, cz))); // prettier-ignore
    drawDryOnes(pic, v, t, win, { shut, wet, blink, ducks });
    for (const n of [2, 3]) sway(all, w, h, palms[n], n, t, on);
    if (hippo?.pose === 'leaps' || hippo?.pose === 'tucks') drawHippo(pic, v, hippo, t, win);
    if (win != null) {
      drawDrops(pic, v, win);
      drawOnUs(pic, win, Math.min(w, h * 1.3));
    }
    pic.show(ctx);
  };
}

/** How high the wave lifts something, `age` seconds after it gets there (0 to 1). */
const throwUp = (age) => (age < 0 || age > 1.6 ? 0 : Math.abs(Math.sin(age * 3.9)) * (1 - age / 1.6) ** 1.4);

/** Which way somebody looks, in whole steps: -1, 0 or 1. */
const turnOf = (t, secs, when) => Math.round(Math.sin((t / secs) * 6.283 + when) * 1.3);

/** The neon on the hotel's tower: it buzzes now and then, and blinks in a win. */
function drawNeon(pic, v, t, win) {
  const z = poolIn(v).end + 9.6;
  const a = win == null ? (t % 11 < 0.25 ? 0.1 : 0.3) : 0.3 + 0.25 * Math.sin(win * 10);
  halo(pic, v.sx(0, z), v.sy(11.7, z), (3.6 * v.far) / z, NEON[1], a);
}

/** The hippo on its board, on its way up there, or in the air. */
function drawHippo(pic, v, { pose, x, y, z, crouch = 0, turn = 0, hand = 0, cheers }, t, win) {
  const one = Math.round((v.far / z) * 1.25);
  const [i, j] = [Math.round(v.sx(x, z)), Math.round(v.sy(y, z))];
  if (pose === 'tucks') return putBeast(pic, hippoTucks(one, Math.round(turn * 8) / 8), i, j);
  if (pose === 'climbs') return putBeast(pic, hippoStands(one, 0, 0, 0, false, hand), i + hand, j, z);
  const calm = win == null;
  // (it looks down, and round, and warms up with its arms)
  const warm = calm && !cheers && t % 12 > 8 ? Math.round((Math.sin(t * 5) * 0.5 + 0.5) * 3) / 3 : 0;
  const bend = calm && t % 12 > 4 && t % 12 < 7 ? Math.round((Math.sin(t * 3) * 0.5 + 0.5) * 2) / 4 : Math.round(crouch * 4) / 4; // prettier-ignore
  putBeast(pic, hippoStands(one, bend, pose === 'leaps' || cheers ? 1 : warm, calm && !cheers ? turnOf(t, 7, 0) : 0, t % 3.9 < 0.15), i, j, z); // prettier-ignore
}

/** Water that the hippo snorts out of its nose, to both sides, once it's had its jump. */
function drawSnort(pic, v, { x, z }, win) {
  const big = comesUp(v)[2] * 0.8;
  for (let n = 0; n < 36; n++) {
    const s = (win * 1.7 + n / 18) % 1;
    const way = n % 2 ? 1 : -1;
    const own = ((n * 7) % 11) / 11;
    const y = 0.5 + 1.9 * s * (0.8 + own * 0.4) - 2.6 * s * s;
    if (y < 0) continue;
    const [i, j] = [Math.round(v.sx(x + way * (0.2 + (1 + own * 0.5) * s) * big, z)), Math.round(v.sy(y * big, z))]; // prettier-ignore
    pic.put(i, j, 0, FOAM[n % 3], 0.95);
    pic.put(i, j + 1, 0, FOAM[1 + ((n >> 1) % 2)], 0.9);
  }
}

/**
 * Something that floats (see floatsIn) on the picture (all: its dots as whole numbers), now at x, `lift` metres up on a wave; on: how far the
 * lights are on. Gives where whoever is on it goes: the column and the row of the water under its middle, and how many dots are a metre.
 */
function afloat(pic, v, all, it, x, t, lift, on) {
  const z = it.at[1];
  const one = v.far / z;
  const aside = Math.round(v.sx(x, z)) - Math.round(v.sx(it.at[0], z));
  const down = (Math.sin(t * 1.1 + z) > 0 ? 0 : 1) - Math.round(lift * one * 0.9);
  const [i, j] = [Math.round(v.sx(x, z)), Math.round(v.sy(0, z))];
  // a bright line where the water touches it
  const [a, b] = [it.size * one * 1.06, it.size * one * (it.kind === 'ring' ? 0.36 : 0.16)];
  for (let n = 0; n < a * 4; n++) {
    const q = (n / (a * 4)) * Math.PI;
    pic.put(Math.round(i + Math.cos(q) * a), Math.round(j + Math.sin(q) * b), z, WATER[Math.sin(t * 2 + q * 5) > 0.2 ? 9 : 7], 0.7); // prettier-ignore
  }
  putOn(all, pic.w, pic.h, it.cut, aside, down, on);
  return [i, j + down, one];
}

/** Zs that go up from a sleeper. */
function drawSnores(pic, i, j, t, one) {
  const rows = one > 18 ? ['xxx', '.x.', 'xxx'] : ['xx', 'xx'];
  for (const n of [0, 1]) {
    const age = (t * 0.3 + n * 0.5) % 1;
    const [a, b] = [
      Math.round(i - age * one * 0.3 + Math.sin(age * 6) * 1.4),
      Math.round(j - age * one * 0.7),
    ];
    rows.forEach((row, y) => [...row].forEach((c, x) => c === 'x' && pic.put(a + x, b + y, 0, WATER[9], swell(age, 0, 0.15, 0.6, 1)))); // prettier-ignore
  }
}

/**
 * The cat, and (in a wide window) the raccoon at the table. The cat is asleep on a lounger there; in an upright window it sits at the near
 * edge, and looks at the ducks. wet: how wet they are (0 to 1), shut: are their eyes shut?
 */
function drawDryOnes(pic, v, t, win, { wet, shut, blink, ducks }) {
  const d = poolIn(v).half + 1.9;
  const [x, y, z, big] = v.wide ? [-d + 0.25, 0.55, 10.9, 0.66] : [-1.04, 0.17, 3.12, 0.6];
  const one = v.far / z;
  const up = win != null && win > LANDS + 0.15 && win < 3.75;
  const shakes = up && win > 3 && win < 3.6;
  const tall = one * big;
  // (up there its head goes from side to side, or after the mother duck)
  const turn = shakes
    ? Math.sin(win * 40) * 0.8
    : v.wide || up
      ? 0.4
      : clamp((ducks[0].x - x) * 0.5, -0.2, 1);
  const how = { tail: (t * (up ? 2 : 0.3)) % 1, breath: Math.sin(t * 1.4) > 0 ? 1 : 0, turn: Math.round(turn * 5) / 5, ears: up && !shakes ? 1 : 0, blink: shut || (!v.wide && blink(0.7)) }; // prettier-ignore
  const light = [null, [255, 196, 156]];
  const cat = catDots(up || !v.wide ? 'sit' : 'sleep', 'cream', tall, how, light);
  const [i, j] = [Math.round(v.sx(x, z)) + (shakes ? Math.round(Math.sin(win * 60)) : 0), Math.round(v.sy(y, z))]; // prettier-ignore
  for (const [a, b, c] of cat)
    pic.put(i + a, j + b, v.wide ? z - 0.4 : 0, wet ? mix(c, SOAKED, 0.38 * wet) : c);
  if (wet > 0)
    for (let n = 0; n < 16; n++) {
      // (it drips, and then it shakes itself)
      const s = (win * 1.9 + n * 0.21) % 1;
      const way = ((n * 5) % 16) / 8 - 1;
      const a = shakes ? i + way * tall * (0.5 + s * 1.3) : i + way * tall * 0.4;
      const b = shakes
        ? j - tall * (0.7 + Math.sin(s * 3.1) * 0.5 - s * 0.6)
        : j - tall * 0.5 + s * tall * 0.6;
      pic.put(Math.round(a), Math.round(b), 0, FOAM[n % 3], wet);
    }
  if (!v.wide) return;
  const rz = 10.9;
  const sips = win == null && t % 8 > 5.4 && t % 8 < 7.2 ? 1 : 0;
  const raccoon = raccoonSips(Math.round((v.far / rz) * 1.05), sips, sips ? 0 : up ? -1 : turnOf(t, 11, 2), Math.round(Math.sin(t * 1.9) * 2) / 2, shut || blink(3)); // prettier-ignore
  const at = [Math.round(v.sx(d - 0.35, rz)), Math.round(v.sy(0.17, rz))];
  for (const [a, b, c] of raccoon) pic.put(at[0] + a, at[1] + b, rz, wet ? mix(c, SOAKED, 0.34 * wet) : c);
}

/**
 * A round part: its middle, half its width and height, how near it is (z: the higher, the nearer), and its shades, from dark to light. more:
 * turn (it leans to the left by so much of a full turn), dim (how much darker it is), flat (how little it's rounded: 0 to 1), edge (no
 * light on its edge: false).
 */
function ball(x, y, rx, ry, z, list, more = {}) {
  return { x, y, rx, ry, z, list, ...more };
}

/** A pointed part: its three corners ([x, y] each), for ears and beaks. */
function point(corners, z, list, more = {}) {
  return { corners, z, list, ...more };
}

/** Round parts along a smooth curve through points ([x, y] each), from r0 to r1 thick: a tail, an arm or a neck. colour(f): its shades at f of the way (or one list). */
function limb(points, r0, r1, z, colour, more = {}) {
  const parts = [];
  const last = points.length - 1;
  const many = last * 8;
  for (let n = 0; n <= many; n++) {
    const t = (n / many) * last;
    const k = Math.min(last - 1, Math.floor(t));
    const f = t - k;
    // (the points before and after this stretch bend it)
    const [p0, p1, p2, p3] = [k - 1, k, k + 1, k + 2].map((m) => points[clamp(m, 0, last)]);
    /** One of its two places at f of the way from p1 to p2. */
    const at = (c) =>
      0.5 * (2 * p1[c] + (p2[c] - p0[c]) * f + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * f * f + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * f * f * f); // prettier-ignore
    const r = typeof r1 === 'function' ? r1(n / many) * r0 : r0 + (r1 - r0) * (n / many);
    parts.push(ball(at(0), at(1), r, r, z + n * 0.0004, typeof colour === 'function' ? colour(n / many) : colour, more)); // prettier-ignore
  }
  return parts;
}

/** Is the point (x, y) in the triangle with these corners? */
function inside(x, y, [a, b, c]) {
  /** On which side of the line from p to q it is. */
  const side = (p, q) => (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]);
  const [d, e, f] = [side(a, b), side(b, c), side(c, a)];
  return (d >= 0 && e >= 0 && f >= 0) || (d <= 0 && e <= 0 && f <= 0);
}

/** One of a list of shades for v (0 to 1), with a little of the pattern where two meet. */
function tone(list, v, i, j) {
  return list[
    clamp(Math.floor(clamp(v) * (list.length - 1) + 0.5 + (grain(i, j) - 0.5) * 0.4), 0, list.length - 1)
  ];
}

/**
 * An animal as dots: a list of [column, row, colour], from the dot on the ground under its middle (rows go down).
 *   parts   round and pointed ones (see `ball`, `point` and `limb`)
 *   tall    how many dots high it is, if it's 1 high
 *   marks   its eyes, nose and so on: { x, y, rows, ink } each: rows of letters, with their middle at (x, y), and the colour of each letter
 *           (small: other rows for when it's under `from` dots high)
 *   light   the light on its edges: { left, right, top } (a colour each, or none), and how strong
 *   sun     where the light on all of it comes from: [x, y, how strong]
 */
function beastDots(parts, tall, { marks = [], light = {}, sun = [-0.16, 0.28], ink = [24, 18, 40] } = {}) {
  let [x0, x1, y0, y1] = [0, 0, 0, 0];
  for (const p of parts) {
    const q = p.corners ? 0 : Math.max(p.rx, p.ry);
    for (const [x, y] of p.corners ?? [
      [p.x - q, p.y - q],
      [p.x + q, p.y + q],
    ]) {
      // prettier-ignore
      [x0, x1] = [Math.min(x0, x), Math.max(x1, x)];
      [y0, y1] = [Math.min(y0, y), Math.max(y1, y)];
    }
  }
  const left = Math.ceil(-x0 * tall) + 2;
  const top = Math.ceil(y1 * tall) + 2;
  const w = left + Math.ceil(x1 * tall) + 2;
  const h = top + Math.ceil(-y0 * tall) + 2;
  const near = new Float32Array(w * h).fill(-1e9);
  const coat = new Array(w * h).fill(null);
  const soft = new Uint8Array(w * h); // (1: no light on its edge)
  for (const p of parts) {
    const q = p.corners ? 0 : Math.max(p.rx, p.ry);
    const xs = p.corners ? p.corners.map((c) => c[0]) : [p.x - q, p.x + q];
    const ys = p.corners ? p.corners.map((c) => c[1]) : [p.y - q, p.y + q];
    const [i0, i1] = [Math.floor(Math.min(...xs) * tall) + left, Math.ceil(Math.max(...xs) * tall) + left];
    const [j0, j1] = [top - Math.ceil(Math.max(...ys) * tall), top - Math.floor(Math.min(...ys) * tall)];
    const [c, s] = p.turn ? [Math.cos(p.turn * Math.PI * 2), Math.sin(p.turn * Math.PI * 2)] : [1, 0];
    for (let j = Math.max(0, j0); j <= Math.min(h - 1, j1); j++)
      for (let i = Math.max(0, i0); i <= Math.min(w - 1, i1); i++) {
        const [x, y] = [(i - left + 0.5) / tall, (top - j - 0.5) / tall];
        const k = j * w + i;
        if (p.corners) {
          if (p.z <= near[k] || !inside(x, y, p.corners)) continue;
          near[k] = p.z;
          coat[k] = tone(p.list, 0.55 + (p.more ?? 0) - (p.dim ?? 0), i, j);
          soft[k] = p.edge === false ? 1 : 0;
          continue;
        }
        const [a, b] = [((x - p.x) * c + (y - p.y) * s) / p.rx, ((y - p.y) * c - (x - p.x) * s) / p.ry];
        const d = a * a + b * b;
        if (d > 1) continue;
        const up = Math.sqrt(1 - d);
        const front = p.z + up * 0.3;
        if (front <= near[k]) continue;
        near[k] = front;
        // (the way it faces there, in the scene, if it leans)
        const [nx, ny] = [a * c - b * s, a * s + b * c];
        const round = 1 - (p.flat ?? 0);
        coat[k] = tone(p.list, 0.48 + (nx * sun[0] + ny * sun[1]) * 1.1 * round + (up - 0.5) * 0.16 * round - (p.dim ?? 0), i, j); // prettier-ignore
        soft[k] = p.edge === false ? 1 : 0;
      }
  }
  // its edges
  const lit = coat.slice();
  /** Is it there, `aside` dots from a dot in column i? */
  const has = (k, i, aside) => i + aside >= 0 && i + aside < w && coat[k + aside] !== null;
  for (let k = 0; k < w * h; k++) {
    const c = coat[k];
    if (!c || soft[k]) continue;
    const i = k % w;
    const [l, r] = [has(k, i, -1), has(k, i, 1)];
    const over = k >= w && coat[k - w];
    const under = k + w < w * h && coat[k + w];
    const thin = (!l && !has(k, i, 2)) || (!r && !has(k, i, -2)); // (a leg would be nothing but light)
    const q = (light.strong ?? 0.6) * (thin ? 0.55 : 1);
    if (!l && light.left) lit[k] = mix(c, light.left, q);
    else if (!r && light.right) lit[k] = mix(c, light.right, q);
    else if (!over && light.top) lit[k] = mix(c, light.top, q);
    else if (!under) lit[k] = mix(c, ink, 0.4);
  }
  // its face
  for (const m of marks) {
    const rows = m.small && tall < m.from ? m.small : m.rows;
    const i0 = Math.round(m.x * tall - rows[0].length / 2) + left;
    const j0 = top - Math.round(m.y * tall + rows.length / 2);
    // (its rows of letters, each letter a dot)
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const c = m.ink[row[x]];
        const k = (j0 + y) * w + i0 + x;
        if (c && i0 + x >= 0 && i0 + x < w && j0 + y >= 0 && j0 + y < h) lit[k] = c;
      }
    });
  }
  const dots = [];
  for (let k = 0; k < w * h; k++) if (lit[k]) dots.push([(k % w) - left, Math.floor(k / w) - top, lit[k]]);
  return dots;
}

/** Keeps what's been worked out for an animal: the same few pictures come back again and again. make(how): its dots, for what it's doing (a list of numbers and words). */
function keeper(make, most = 400) {
  const kept = new Map();
  /** Its dots, worked out now or before. */
  return (...how) => {
    const key = how.join();
    let dots = kept.get(key);
    if (!dots) {
      if (kept.size > most) kept.clear();
      kept.set(key, (dots = make(...how)));
    }
    return dots;
  };
}

/** Put an animal on a picture, (i, j): the dot on the ground under its middle. flip: the other way round. a: how strong (left out: all of it). */
function putBeast(pic, dots, i, j, z = 0, { flip = false, a = 1 } = {}) {
  for (const [x, y, c] of dots) {
    const at = i + (flip ? -1 - x : x);
    const s = a < 1 ? steps(a, at, j + y) : 1;
    if (s) pic.put(at, j + y, z, c, s);
  }
}

/** Random numbers from 0 to 1, always the same ones. */
function dice(seed) {
  let n = seed;
  /** The next one. */
  return () => {
    n = (n * 1664525 + 1013904223) >>> 0;
    return n / 4294967296;
  };
}

/** A number from 0 to 1 that belongs to the place (x, y), in whole numbers. s: another set of them. */
function chance(x, y, s = 0) {
  let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s + 11, 2146249080);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

/** From 0 to 1, but gentle at both ends. */
const eased = (t) => t * t * (3 - 2 * t);

/** Soft noise from 0 to 1: hills and dips about 1 wide. across: after how many it comes round again. */
function noise(x, y, s = 0, across = 0) {
  const X = Math.floor(x);
  const Y = Math.floor(y);
  const u = eased(x - X);
  const v = eased(y - Y);
  const [a, b] = across ? [X % across, (X + 1) % across] : [X, X + 1];
  return (
    (chance(a, Y, s) * (1 - u) + chance(b, Y, s) * u) * (1 - v) +
    (chance(a, Y + 1, s) * (1 - u) + chance(b, Y + 1, s) * u) * v
  );
}

/** The same with finer noise on top of it, for clouds, stains and the like. */
const cloudy = (x, y, s) =>
  noise(x, y, s) * 0.55 + noise(x * 2.1, y * 2.1, s + 1) * 0.3 + noise(x * 4.3, y * 4.3, s + 2) * 0.15;

/** A number, kept between two others. */
function clamp(v, low = 0, high = 1) {
  return Math.max(low, Math.min(high, v));
}

/** Up from 0 to 1 between a and b, and down again between c and d. */
const swell = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));

/** Colours as [red, green, blue], from "#0a1b2c #..." */
function colours(list) {
  return list.split(' ').map((c) => [1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16)));
}

/** A colour between two: t of the way from a to b. */
function mix(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

// How much light a dot needs to go up a shade: in a fixed pattern of 4 by 4, so that shades run into
// each other in dots.
const PATTERN = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

/** That much, for the dot (i, j): 0 to 1. */
function grain(i, j) {
  return PATTERN[(j & 3) * 4 + (i & 3)];
}

/** One of a list of shades: v from 0 to 1. soft: how far they run into each other. */
function shade(list, v, i, j, soft = 1) {
  const last = list.length - 1;
  return list[clamp(Math.floor(clamp(v) * last + (grain(i, j) - 0.5) * soft * 0.8 + 0.5), 0, last)];
}

/** How strong something see-through is at a dot (a: 0 to 1): in seven even steps. */
const steps = (a, i, j) => Math.floor(clamp(a) * 7 + grain(i, j) * 0.8) / 7;

/** How far off a dot is, as a map has it: 1 to 255, finer nearby. */
const packed = (z) => clamp(Math.round(Math.sqrt(z / 110) * 255), 1, 255);

/** And back: in metres. */
const unpacked = (n) => (n / 255) ** 2 * 110;

/**
 * A picture w by h dots: { dots: red, green, blue and 255 for each, w, h }, with
 *   put(i, j, z, colour, a)   a colour on a dot, unless something nearer than z metres is there (map: see
 *                             `plate`; none: nothing is). a: how strong (left out: all of it)
 *   show(ctx)                 onto the canvas
 */
function picture(w, h, map) {
  const paper = new ImageData(w, h);
  const dots = paper.data.fill(255);
  return {
    w,
    h,
    dots,
    /** Paint a dot (see above). */
    put(i, j, z, colour, a = 1) {
      if (i < 0 || j < 0 || i >= w || j >= h || a <= 0) return;
      const k = (j * w + i) * 4;
      if (map?.[k] && unpacked(map[k]) < z) return;
      for (let n = 0; n < 3; n++) dots[k + n] += (colour[n] - dots[k + n]) * a;
    },
    /** Put it on the canvas. */
    show: (ctx) => ctx.putImageData(paper, 0, 0),
  };
}

/**
 * How a scene is seen: what's given (w and h, the picture's size in dots; far, dots to a metre one
 * metre away; line and mid, the row of the horizon and the column straight ahead; eye, where we
 * are), and where a point is on it.
 */
const viewer = (v) => ({
  ...v,
  /** The column of a point x to the right, z metres on. */
  sx: (x, z) => v.mid + ((x - v.eye.x) * v.far) / z,
  /** The row of a point y up, z metres on. */
  sy: (y, z) => v.line + ((v.eye.y - y) * v.far) / z,
});

/**
 * What a scene is painted on, w by h dots: `many` pictures of it (in other light, say), and a map with
 * how far off each dot is (red: see `packed`; 0: the sky) and what it is (green). Whatever is nearest
 * is what's seen, in any order they're painted.
 */
function plate(w, h, many = 1) {
  const all = Array.from({ length: many + 1 }, () => new Uint8ClampedArray(w * h * 4));
  const map = all[many];
  const deep = new Float32Array(w * h).fill(1e9);
  return {
    w,
    h,
    pictures: all.map((dots) => ({ w, h, dots })),
    /** How far off is what's at a dot? */
    at: (i, j) => (i < 0 || j < 0 || i >= w || j >= h ? 0 : deep[j * w + i]),
    /** Paint a dot of something z metres off: its colour in each picture (or the same in all). */
    put(i, j, z, what, ...colour) {
      if (i < 0 || j < 0 || i >= w || j >= h) return;
      const n = j * w + i;
      if (z > deep[n]) return;
      deep[n] = z;
      for (let p = 0; p < many; p++) {
        all[p].set(colour[p] ?? colour[0], n * 4);
        all[p][n * 4 + 3] = 255;
      }
      map[n * 4] = packed(z);
      map[n * 4 + 1] = what;
      map[n * 4 + 3] = 255;
    },
    /** Lay a see-through colour over a dot, in every picture. */
    veil(i, j, colour, a) {
      if (i < 0 || j < 0 || i >= w || j >= h || a <= 0) return;
      const k = (j * w + i) * 4;
      for (let p = 0; p < many; p++)
        for (let c = 0; c < 3; c++) all[p][k + c] += (colour[c] - all[p][k + c]) * a;
    },
  };
}

/**
 * Paint something flat: p is one corner, a and b its two sides from there ([x, y, z] each, in metres,
 * square to each other). look(u, v, i, j, z) gives its colours at a point: u and v from 0 to 1 along the
 * two sides (null: nothing's there).
 */
function panel(s, v, p, a, b, what, look) {
  const n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const from = [p[0] - v.eye.x, p[1] - v.eye.y, p[2]];
  const top = from[0] * n[0] + from[1] * n[1] + from[2] * n[2];
  const [aa, bb] = [a, b].map((e) => e[0] ** 2 + e[1] ** 2 + e[2] ** 2);
  const corners = [
    [0, 0],
    [1, 0],
    [0, 1],
    [1, 1],
  ].map(([f, g]) => [0, 1, 2].map((k) => p[k] + a[k] * f + b[k] * g));
  let [i0, i1, j0, j1] = [0, s.w - 1, 0, s.h - 1];
  if (corners.every((c) => c[2] > 0.4)) {
    const [is, js] = [corners.map((c) => v.sx(c[0], c[2])), corners.map((c) => v.sy(c[1], c[2]))];
    i0 = Math.max(0, Math.floor(Math.min(...is)));
    i1 = Math.min(i1, Math.ceil(Math.max(...is)));
    j0 = Math.max(0, Math.floor(Math.min(...js)));
    j1 = Math.min(j1, Math.ceil(Math.max(...js)));
  }
  for (let j = j0; j <= j1; j++)
    for (let i = i0; i <= i1; i++) {
      const [dx, dy] = [(i + 0.5 - v.mid) / v.far, (v.line - j - 0.5) / v.far];
      const under = dx * n[0] + dy * n[1] + n[2];
      if (!under) continue;
      const z = top / under;
      if (z < 0.4 || z > s.at(i, j)) continue;
      const q = [dx * z - from[0], dy * z - from[1], z - from[2]];
      const f = (q[0] * a[0] + q[1] * a[1] + q[2] * a[2]) / aa;
      const g = (q[0] * b[0] + q[1] * b[1] + q[2] * b[2]) / bb;
      if (f < 0 || g < 0 || f > 1 || g > 1) continue;
      const c = look(f, g, i, j, z);
      if (c) s.put(i, j, z, what, ...(Array.isArray(c[0]) ? c : [c]));
    }
}

/**
 * Paint a box ([x from, to, y from, to, z from, to]), the faces of it that we see. look(face, x, y, z, i, j)
 * gives its colours: face is 'front' (to us), 'top', 'under', 'left' or 'right' (the way it looks).
 */
function block(s, v, [x0, x1, y0, y1, z0, z1], what, look) {
  const [X, Y, Z] = [x1 - x0, y1 - y0, z1 - z0];
  if (z0 > 0.4)
    panel(s, v, [x0, y0, z0], [X, 0, 0], [0, Y, 0], what, (f, g, i, j) =>
      look('front', x0 + f * X, y0 + g * Y, z0, i, j)
    );
  if (v.eye.y > y1 || v.eye.y < y0) {
    const [y, face] = v.eye.y > y1 ? [y1, 'top'] : [y0, 'under'];
    panel(s, v, [x0, y, z0], [X, 0, 0], [0, 0, Z], what, (f, g, i, j) =>
      look(face, x0 + f * X, y, z0 + g * Z, i, j)
    );
  }
  if (v.eye.x < x0 || v.eye.x > x1) {
    const [x, face] = v.eye.x < x0 ? [x0, 'left'] : [x1, 'right'];
    panel(s, v, [x, y0, z0], [0, 0, Z], [0, Y, 0], what, (f, g, i, j) =>
      look(face, x, y0 + g * Y, z0 + f * Z, i, j)
    );
  }
}

/**
 * Leaves in a clump round the dot (x, y), rx by ry dots, z metres off: dark below, bright on the sun's side
 * (up on the left). lists: their shades, a list for each picture of the plate. own: its own noise. flowers: the
 * same for the flowers in it (left out: none). dim: how much darker it is than usual.
 */
function leafy(s, x, y, rx, ry, z, what, lists, own, { flowers = null, dim = 0 } = {}) {
  const [i0, i1] = [Math.max(0, Math.round(x - rx * 1.2)), Math.min(s.w - 1, Math.round(x + rx * 1.2))];
  const [j0, j1] = [Math.max(0, Math.round(y - ry * 1.2)), Math.min(s.h - 1, Math.round(y + ry * 1.2))];
  for (let j = j0; j <= j1; j++)
    for (let i = i0; i <= i1; i++) {
      if (s.at(i, j) < z) continue; // (something's in front of it)
      const [a, b] = [(i - x) / rx, (j - y) / ry];
      const out = Math.sqrt(a * a + b * b);
      if (out > 1.28 || out + (noise(i / 1.8, j / 1.5, own) - 0.5) * 0.55 > 1) continue;
      const v = 0.5 - a * 0.2 - b * 0.36 + (noise(i / 1.9, j / 1.3, own + 9) - 0.5) * 0.55 - dim;
      const bloom = flowers && out < 0.92 && noise(i / 2.2, j / 2, own + 21) > 0.62;
      const from = bloom ? flowers : lists;
      s.put(i, j, z, what, ...from.map((list) => shade(list, bloom ? v + 0.12 : v, i, j, bloom ? 0.6 : 0.7)));
    }
}

/** From b to a. */
const less = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

/** How far one goes along the other. */
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Square to both. */
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** The same way, 1 long. */
function unit(a) {
  const long = Math.hypot(...a) || 1;
  return [a[0] / long, a[1] / long, a[2] / long];
}

/**
 * Paint a flat triangle with its corners at a, b and c. look(p, i, j, n) gives its colours (see `put`) at a
 * point p; n: the way it faces, towards us. null: nothing's there.
 */
function facet(s, v, a, b, c, what, look) {
  let n = unit(cross(less(b, a), less(c, a)));
  const eye = [v.eye.x, v.eye.y, 0];
  const from = less(a, eye);
  if (dot(n, from) > 0) n = [-n[0], -n[1], -n[2]];
  const top = dot(n, from);
  const corners = [a, b, c];
  if (corners.some((p) => p[2] < 0.3)) return;
  const flat = corners.map((p) => [v.sx(p[0], p[2]), v.sy(p[1], p[2])]);
  const [is, js] = [flat.map((p) => p[0]), flat.map((p) => p[1])];
  const [i0, i1] = [Math.max(0, Math.floor(Math.min(...is))), Math.min(s.w - 1, Math.ceil(Math.max(...is)))];
  const [j0, j1] = [Math.max(0, Math.floor(Math.min(...js))), Math.min(s.h - 1, Math.ceil(Math.max(...js)))];
  /** On which side of the line from corner k to the next a dot is. */
  const side = (k, i, j) => {
    const [p, q] = [flat[k], flat[(k + 1) % 3]];
    return (q[0] - p[0]) * (j - p[1]) - (q[1] - p[1]) * (i - p[0]);
  };
  for (let j = j0; j <= j1; j++)
    for (let i = i0; i <= i1; i++) {
      const [d, e, f] = [side(0, i + 0.5, j + 0.5), side(1, i + 0.5, j + 0.5), side(2, i + 0.5, j + 0.5)];
      if (!((d >= 0 && e >= 0 && f >= 0) || (d <= 0 && e <= 0 && f <= 0))) continue;
      const ray = [(i + 0.5 - v.mid) / v.far, (v.line - j - 0.5) / v.far, 1];
      const z = top / dot(n, ray);
      if (!(z > 0.3) || z > s.at(i, j)) continue;
      const c2 = look([eye[0] + ray[0] * z, eye[1] + ray[1] * z, z], i, j, n);
      if (c2) s.put(i, j, z, what, ...(Array.isArray(c2[0]) ? c2 : [c2]));
    }
}

/** A body's own directions: it's turned by `yaw` (0: its bow is to the right, more: towards us), and its bow is up by `tilt`. Gives { out, into }: from its own places to the scene's, and back (ways only, not places). */
function turned(yaw, tilt = 0) {
  const [c, s, ct, st] = [Math.cos(yaw), Math.sin(yaw), Math.cos(tilt), Math.sin(tilt)];
  // its bow, its top and its far side, as the scene has them
  const [bow, up, far] = [
    [c * ct, st, -s * ct],
    [-c * st, ct, s * st],
    [s, 0, c],
  ];
  return {
    /** From its own way to the scene's. */
    out: ([x, y, z]) => [0, 1, 2].map((k) => bow[k] * x + up[k] * y + far[k] * z),
    /** And back. */
    into: (p) => [dot(p, bow), dot(p, up), dot(p, far)],
  };
}

/**
 * Paint a round body: f(x, y, z) says how far a point is from its surface at least (under 0: inside it). Its own places are
 * measured from `at`, `frame` is how it's turned (see `turned`), and nothing of it is further than `reach` from there.
 * look(p, n, i, j, z) gives its colours: p the place on it, n the way the surface faces there, in its own directions.
 */
function carve(s, v, { at, frame, reach }, what, f, look) {
  if (at[2] - reach < 0.5) return;
  // (the dots it can be on: round its middle, as far as its nearest side would reach)
  const [cx, cy, q] = [v.sx(at[0], at[2]), v.sy(at[1], at[2]), (reach * v.far) / (at[2] - reach)];
  const from = frame.into(less([v.eye.x, v.eye.y, 0], at));
  const tiny = 0.25 / (v.far / at[2]); // a quarter of a dot
  for (let j = Math.max(0, Math.floor(cy - q)); j <= Math.min(s.h - 1, cy + q); j++)
    for (let i = Math.max(0, Math.floor(cx - q)); i <= Math.min(s.w - 1, cx + q); i++) {
      const ray = [(i + 0.5 - v.mid) / v.far, (v.line - j - 0.5) / v.far, 1];
      const long = Math.hypot(...ray);
      const way = frame.into(ray).map((c) => c / long);
      // (from where the line of sight comes near it to where it has passed it)
      const mid = -dot(from, way);
      const miss = dot(from, from) - mid * mid;
      if (miss > reach * reach) continue;
      const half = Math.sqrt(reach * reach - miss);
      let t = mid - half;
      let hit = false;
      for (let n = 0; n < 60 && t < mid + half; n++) {
        const d = f(from[0] + way[0] * t, from[1] + way[1] * t, from[2] + way[2] * t);
        if (d < tiny) {
          hit = true;
          break;
        }
        t += Math.max(d, tiny);
      }
      if (!hit) continue;
      const z = t / long;
      if (z > s.at(i, j)) continue;
      const p = [0, 1, 2].map((k) => from[k] + way[k] * t);
      const e = tiny;
      const n = unit([
        f(p[0] + e, p[1], p[2]) - f(p[0] - e, p[1], p[2]),
        f(p[0], p[1] + e, p[2]) - f(p[0], p[1] - e, p[2]),
        f(p[0], p[1], p[2] + e) - f(p[0], p[1], p[2] - e),
      ]);
      const c = look(p, n, i, j, z);
      if (c) s.put(i, j, z, what, ...(Array.isArray(c[0]) ? c : [c]));
    }
}

/** Paint a cord from a to b ([x, y, z] each), hanging `sag` metres lower between them. thick: in metres (one dot at least). */
function cord(s, v, a, b, what, colour, { sag = 0, thick = 0 } = {}) {
  const [p, q] = [a, b].map(([x, y, z]) => [v.sx(x, z), v.sy(y, z)]);
  const many = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) * (sag ? 1.6 : 1.2)) + 1;
  for (let n = 0; n <= many; n++) {
    const t = n / many;
    const z = a[2] + (b[2] - a[2]) * t;
    const y = a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t);
    const [i, j] = [v.sx(a[0] + (b[0] - a[0]) * t, z), v.sy(y, z)];
    const wide = Math.max(1, Math.round((thick * v.far) / z));
    for (let m = 0; m < wide; m++)
      s.put(Math.floor(i - wide / 2 + m + 0.5), Math.floor(j), z - 0.02, what, ...(Array.isArray(colour[0]) ? colour : [colour])); // prettier-ignore
  }
}

/** What's been painted on a plate, cut out: a cut-out for each of its pictures. nothing: null. */
function cutOut(s) {
  const map = s.pictures.at(-1).dots;
  let [i0, i1, j0, j1] = [s.w, -1, s.h, -1];
  for (let j = 0, k = 3; j < s.h; j++)
    for (let i = 0; i < s.w; i++, k += 4) {
      if (!map[k]) continue;
      [i0, i1] = [Math.min(i0, i), Math.max(i1, i)];
      [j0, j1] = [Math.min(j0, j), Math.max(j1, j)];
    }
  if (i1 < 0) [i0, i1, j0, j1] = [0, 0, 0, 0];
  const [w, h] = [i1 - i0 + 1, j1 - j0 + 1];
  // (the same piece of each of its pictures)
  return s.pictures.slice(0, -1).map(({ dots }) => {
    const cut = new Uint8ClampedArray(w * h * 4);
    for (let j = 0; j < h; j++) {
      const from = ((j + j0) * s.w + i0) * 4;
      cut.set(dots.subarray(from, from + w * 4), j * w * 4);
    }
    return { w, h, dots: cut, x: i0, y: j0 };
  });
}

/** A cut-out made ready to be put on pictures often: its dots as whole numbers, and where on each row there are any. lit: the same thing with its lights on (or left out). */
function ready(pic, lit = pic) {
  const [now, bright] = [pic, lit].map(
    ({ dots }) => new Uint32Array(dots.buffer, dots.byteOffset, dots.length / 4)
  );
  const runs = []; // [row, from, to] of each row of dots without a gap
  for (let j = 0; j < pic.h; j++)
    for (let i = 0; i < pic.w; i++) {
      if (!now[j * pic.w + i]) continue;
      const from = i;
      while (i < pic.w && now[j * pic.w + i]) i++;
      runs.push([j, from, i]);
    }
  return { ...pic, now, bright, runs };
}

/**
 * Put one on a picture w by h dots (all: its dots as whole numbers), (aside, down) dots from where it was painted. on: how far its lights
 * are on (0 to 1): more and more of its dots are lit ones. there: how much of it is there (0 to 1), for something that comes or goes.
 */
function putOn(all, w, h, it, aside, down, on = 0, there = 1) {
  if (there <= 0) return;
  const [x, y] = [it.x + aside, it.y + down];
  const { now, bright } = it;
  for (const [j, from, to] of it.runs) {
    const row = y + j;
    if (row < 0 || row >= h) continue;
    const i0 = Math.max(from, -x);
    const i1 = Math.min(to, w - x);
    if (i1 <= i0) continue;
    const own = j * it.w;
    const to0 = row * w + x;
    if (there >= 1 && (on <= 0 || on >= 1)) {
      const all2 = on <= 0 ? now : bright;
      for (let i = i0; i < i1; i++) all[to0 + i] = all2[own + i];
    } else
      for (let i = i0; i < i1; i++) {
        const g = grain(i, j);
        if (1 - g < there || there >= 1) all[to0 + i] = (g < on ? bright : now)[own + i];
      }
  }
}

/** Lay a soft round light over a picture (see `picture`): its middle at (x, y), q dots across (half), a: how strong it is there. */
function halo(pic, x, y, q, colour, a, z = 0) {
  for (let j = Math.max(0, Math.floor(y - q)); j <= Math.min(pic.h - 1, y + q); j++)
    for (let i = Math.max(0, Math.floor(x - q)); i <= Math.min(pic.w - 1, x + q); i++) {
      const d = 1 - Math.hypot(i + 0.5 - x, j + 0.5 - y) / q;
      if (d <= 0) continue;
      const s = Math.floor(clamp(d * d * a) * 7 + grain(i, j) * 0.8) / 7;
      if (s) pic.put(i, j, z, colour, s);
    }
}

const LINES = 280;

/** A new canvas w by h dots, and something drawn on it: draw(ctx). */
function sketch(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'));
  return c;
}

// What a dot of the map can be:
const LAND = 1;

const PUDDLE = 2;

const FIELD = 3;

const WET = 4;

/**
 * What the water mirrors, as a picture: each dot of it (see PUDDLE, FIELD and WET) has the number of the dot that's seen
 * in it, and 1, in its red, green and blue (a byte each, the lowest first; 0: nothing that's in the picture).
 * The line of sight goes on from the water, up. What's z metres off is seen in it as far below the horizon as it's
 * above, less twice our height there; so the search is from the nearest down to the sky. map: the plate's map; low: how high
 * the water in FIELD is (the rest: 0).
 */
function mirrored(s, v, map, low = 0) {
  const { w, h, line, far, eye } = v;
  const dots = new Uint8ClampedArray(w * h * 4);
  for (let j = line; j < h; j++)
    for (let i = 0; i < w; i++) {
      const k = (j * w + i) * 4;
      const what = map[k + 1];
      if (what !== PUDDLE && what !== FIELD && what !== WET) continue;
      const own = s.at(i, j);
      const sky = 2 * line - j - 1; // the row that's as far above the horizon
      const tall = 2 * (eye.y - (what === FIELD ? low : 0)) * far;
      let row = sky;
      for (let shift = Math.min(h - 1 - sky, Math.ceil(tall / own)); shift > 0; shift--) {
        if (sky + shift < 0) break;
        const n = ((sky + shift) * w + i) * 4;
        const z = map[n] && map[n + 1] === LAND ? s.at(i, sky + shift) : 0;
        // (dots are coarse, so nearly as far down as it should be is enough)
        if (z > own * 1.01 && Math.abs(tall / z - shift) < 0.8) {
          row = sky + shift;
          break;
        }
      }
      if (row < 0) continue;
      const n = row * w + i + 1;
      dots.set([n & 255, (n >> 8) & 255, n >> 16, 255], k);
    }
  return { w, h, dots };
}

/**
 * The water of a view: for each dot of it its place (k), the place it mirrors (from; -4: nothing in the picture), its
 * column and row, what it is, and how strong a mirror. mirror: the picture that says so (see `mirrored`); mirrors(what, z): how strong one z metres off is.
 */
function waterIn(v, map, mirror, mirrors) {
  const places = [];
  for (let k = 0; k < map.length; k += 4) if ([PUDDLE, FIELD, WET].includes(map[k + 1])) places.push(k);
  const n = places.length;
  const water = {
    n,
    k: Int32Array.from(places),
    from: new Int32Array(n),
    i: new Int16Array(n),
    j: new Int16Array(n),
    what: new Uint8Array(n),
    strong: new Float32Array(n),
    at: new Int32Array(map.length / 4).fill(-1), // the number that a dot of the picture has here
  };
  // what's known of each dot
  places.forEach((k, m) => {
    water.from[m] = (mirror[k] + mirror[k + 1] * 256 + mirror[k + 2] * 65536 - 1) * 4;
    water.what[m] = map[k + 1];
    water.strong[m] = mirrors(map[k + 1], unpacked(map[k]));
    water.i[m] = (k / 4) % v.w;
    water.j[m] = Math.floor(k / 4 / v.w);
    water.at[k / 4] = m;
  });
  return water;
}

/**
 * Rings on the water, from what fell in at (x, z) `age` seconds ago: bend is where each dot of water looks a bit
 * to the side (rows), bright where a ring catches the light. big: how far they go, in metres.
 */
function ringsOn(v, water, off, bright, { x, z, age, big = 0.5, level = 0 }) {
  const out = 0.06 + big * Math.min(1, age / 1.1) ** 0.75;
  const fades = clamp(1 - age / 1.15);
  if (!fades || z < 1.2) return;
  const one = v.far / z;
  const flat = ((v.eye.y - level) * v.far) / (z * z); // rows to a metre of z
  const [i0, j0] = [v.sx(x, z), v.sy(level, z)];
  const [rx, ry] = [out * one + 1, out * flat + 1];
  const wide = Math.max(0.035, 0.6 / one, 0.5 / flat);
  const [i1, i2] = [Math.max(0, Math.floor(i0 - rx)), Math.min(v.w - 1, i0 + rx)];
  const last = Math.min(v.h - 1, j0 + ry);
  // (most dots are on neither of its two rings: they're passed over with the least work)
  const [out2, half] = [(out + wide) ** 2, out * 0.55];
  const [gap0, gap1] = [(half + wide) ** 2, Math.max(0, out - wide) ** 2];
  const hole = Math.max(0, half - wide) ** 2;
  for (let j = Math.max(0, Math.floor(j0 - ry)); j <= last; j++) {
    const b = (j + 0.5 - j0) / flat;
    for (let i = i1; i <= i2; i++) {
      const a = (i + 0.5 - i0) / one;
      const d2 = a * a + b * b;
      if (d2 > out2 || d2 < hole || (d2 > gap0 && d2 < gap1)) continue;
      const m = water.at[j * v.w + i];
      if (m < 0) continue;
      const d = Math.sqrt(d2);
      const most = water.what[m] === WET ? 0.35 : 0.75;
      for (let n = 0; n < 2; n++) {
        const ring = n ? half : out;
        const near = 1 - Math.abs(d - ring) / wide;
        if (near <= 0) continue;
        const part = n ? 0.6 : 1;
        off[m] += (d < ring ? 2 : -2) * fades * part;
        bright[m] = Math.max(bright[m], near * fades * part * most);
      }
    }
  }
}

// each from dark to light, as they are at dusk by the light of the pool
const HIDE = colours('#4b3a58 #735873 #9c7a8e #c29fa6 #e3c8c0');

const SNOUT = colours('#8a6078 #b58690 #dcaca8 #f6d2c6');

const BROWN = colours('#33293a #55403f #7f5b48 #a97e5c #d3a97e');

const CREAM = colours('#857a78 #b3a594 #dccdaf #f6ead0 #fffaec');

const TAWNY = colours('#3d3038 #6a4c40 #98704f #c0956a #e2c08f');

const GREEN = colours('#173f34 #2a6138 #4a8a40 #7cb54e #b6da7c');

const BELLY = colours('#7f8a70 #b4b887 #e0dda4 #f8f4cc');

const GOLDEN = colours('#7a4f38 #b27a40 #e0a850 #f8cf78 #ffeaa8');

const PATCH = colours('#5a3434 #8a4f38 #b06c42 #cc8a54');

const INKY = colours('#101a2c #1c2b40 #30465a #50697a');

const WHITE = colours('#6d9098 #a3c0be #d6e6dc #f8fbf0 #ffffff');

const ORANGE = colours('#a8502c #dd7a30 #ffa242 #ffcb78');

const LEAF = colours('#1d6a4a #3f9c5e #7fd088');

const CORAL = colours('#a8444c #dc6a62 #ff9a84 #ffcbb0');

const SUNNY = colours('#b07a2c #e6ac3c #ffd75e #fff0a4');

const GLEAM = colours('#1a7680 #2ba6a4 #58d0c4 #a8f0e0');

const GREY = colours('#2a3444 #46566a #6d8094 #9eb0ba #d0dad8');

const GLOW = [255, 196, 156];

const POOL = [126, 240, 222];

const INK = {
  k: [20, 20, 38],
  w: [255, 255, 255],
  p: [240, 140, 150],
  t: [255, 248, 226],
  o: [255, 150, 70],
  g: [30, 60, 74],
  a: [120, 226, 214],
  r: [226, 88, 84],
  y: [255, 214, 104],
};

const LIGHT = { left: POOL, right: GLOW, top: GLOW, strong: 0.34 };

/** An animal's dots, `one` dots to a metre. */
function made(parts, one, marks = []) {
  return beastDots(parts, one, { light: LIGHT, marks, ink: [12, 40, 52] });
}

/** Two parts, on the left and on the right: part(-1) and part(1). */
function both(part) {
  return [part(-1), part(1)].flat();
}

const GUMS = colours('#6a2440 #a04058 #d06a78 #f09a9c');

/** Its head, its middle at (x, y). open: how far its mouth is open (0 to 1); shut: are its eyes shut? Gives { parts, marks }. */
function hippoHead(x, y, open, shut) {
  const wide = open > 0.3;
  return {
    parts: [
      ball(x, y + 0.14, 0.34, 0.27, 1, HIDE),
      ...both((s) => ball(x + s * 0.31, y + 0.35, 0.075, 0.085, 0.8, HIDE)),
      ...both((s) => ball(x + s * 0.17, y + 0.33, 0.1, 0.1, 1.3, HIDE)),
      ball(x, y - 0.06 + open * 0.05, 0.44, 0.21, 1.9, SNOUT),
      ...(wide
        ? [
            // (the inside of its mouth, its tongue, and its lower jaw)
            ball(x, y - 0.3, 0.37, 0.22, 1.5, GUMS, { flat: 0.9, dim: 0.34, edge: false }),
            ball(x, y - 0.4, 0.24, 0.12, 1.7, GUMS, { flat: 0.5, dim: -0.2, edge: false }),
            ball(x, y - 0.56, 0.4, 0.13, 1.8, SNOUT),
          ]
        : []),
    ],
    marks: [
      ...both((s) => ({ x: x + s * 0.17, y: y + 0.34, rows: shut ? (wide ? ['.kk.', 'k..k'] : ['kkk']) : ['wk', 'kk'], small: shut ? ['kk'] : ['k'], from: wide ? 24 : 12, ink: INK })), // prettier-ignore
      ...both((s) => ({ x: x + s * 0.16, y: y + 0.03 + open * 0.05, rows: ['kk'], small: ['k'], from: 12, ink: INK })), // prettier-ignore
      ...(wide
        ? // (its tusks, or a smile)
          both((s) => ({ x: x + s * 0.25, y: y - 0.45, rows: ['ttt', 'ttt', 'ttt'], small: ['tt', 'tt'], from: 30, ink: INK })) // prettier-ignore
        : [{ x, y: y - 0.16, rows: ['k.....k', '.kkkkk.'], small: ['kkk'], from: 12, ink: INK }]),
    ],
  };
}

/**
 * The hippo on the diving board, in swimming trunks and armbands. crouch: 0 to 1, arms: how high it holds them (0: at its sides, 1: up),
 * look: -1 to 1. climbs: which hand is up, if it's on a ladder (-1 or 1; 0: it isn't).
 */
const hippoStands = keeper((one, crouch, arms, look, shut, climbs = 0) => {
  const y = -crouch * 0.22;
  /** How high it holds the arm on side s. */
  const held = (s) => (climbs ? (s === climbs ? 1 : 0.55) : arms);
  /** ...and the foot there, in metres. */
  const foot = (s) => (climbs ? (s === climbs ? 0 : 0.2) : 0);
  const head = hippoHead(look * 0.05, 1.5 + y, 0, shut);
  return made(
    [
      ...both((s) => ball(s * 0.25, 0.2 + foot(s), 0.2, 0.22, 0, HIDE)),
      ...both((s) => ball(s * 0.27, 0.06 + foot(s), 0.2, 0.08, 0.3, HIDE)),
      ball(0, 0.78 + y * 0.6, 0.58, 0.56, 0.2, HIDE),
      ball(0, 0.84 + y * 0.6, 0.44, 0.44, 0.4, SNOUT),
      ball(0, 0.47 + y * 0.5, 0.54, 0.26, 0.6, SUNNY),
      ball(0, 0.64 + y * 0.5, 0.52, 0.06, 0.72, CORAL, { flat: 0.6 }),
      ...both((s) =>
        limb([[s * 0.48, 1.08 + y], [s * (0.66 + held(s) * 0.1), 0.86 + y + held(s) * 0.5], [s * (0.6 + held(s) * 0.16), 0.6 + y + held(s) * 1.1]], 0.14, 0.12, 0.8, HIDE)), // prettier-ignore
      ...both((s) => ball(s * (0.64 + held(s) * 0.06), 0.9 + y + held(s) * 0.38, 0.19, 0.15, 1.2, CORAL)),
      ...head.parts,
    ],
    one,
    head.marks
  );
});

/** The hippo in the air: curled up into a ball, its arms round its knees. turn: how far round it has gone (0 to 1). */
const hippoTucks = keeper((one, turn) => {
  const [c, s] = [Math.cos(turn * 6.283), Math.sin(turn * 6.283)];
  /** Turn a place round the middle of the ball. */
  const at = (x, y) => [x * c - y * s, 0.62 + x * s + y * c];
  const [hx, hy] = at(0, 0.3);
  const head = hippoHead(hx, hy - 0.12, 0, true);
  return made(
    [
      ball(0, 0.62, 0.62, 0.6, 0, HIDE),
      ball(...at(0, -0.34), 0.42, 0.26, 0.3, SUNNY),
      ...both((w) => ball(...at(w * 0.24, -0.16), 0.2, 0.22, 0.6, HIDE)),
      ...both((w) =>
        limb([at(w * 0.5, 0.16), at(w * 0.46, -0.1), at(w * 0.14, -0.2)], 0.13, 0.11, 1.9, HIDE)
      ),
      ...both((w) => ball(...at(w * 0.52, 0.06), 0.17, 0.15, 2.3, CORAL)),
      ...head.parts,
    ],
    one,
    head.marks
  );
});

/** The hippo in the water after its jump: its head, and its armbands. open: how wide its mouth is. */
const hippoSwims = keeper((one, open, shut) => {
  const head = hippoHead(0, 0.34 + open * 0.2, open, shut);
  return made([...both((s) => ball(s * 0.66, 0.08, 0.2, 0.17, 0.5, CORAL)), ...both((s) => ball(s * 0.5, 0.02, 0.2, 0.14, 0.2, HIDE)), ...head.parts], one, head.marks); // prettier-ignore
});

/** The otter on its back in the swimming ring, its head on the left. breath: 0 or 1, tail: -1 to 1, awake: is it? */
const otterDozes = keeper((one, breath, tail, awake) => {
  const b = breath * 0.02;
  return made(
    [
      ...limb([[0.5, 0.34], [0.78, 0.3], [0.98, 0.1], [1.08, -0.04 + tail * 0.05]], 0.12, 0.05, 0, BROWN), // prettier-ignore
      ball(0.08, 0.4 + b, 0.52, 0.19 + b, 0.3, BROWN),
      ball(0.06, 0.47 + b, 0.42, 0.13 + b, 0.6, TAWNY),
      ...both((s) => ball(0.6 + s * 0.05, 0.55 - s * 0.07, 0.09, 0.08, 0.9 - s * 0.1, BROWN)),
      ...both((s) => ball(-0.5 + s * 0.17, 0.74, 0.055, 0.055, 0.5, BROWN)),
      ball(-0.5, 0.6, 0.22, 0.19, 1, BROWN),
      ball(-0.5, 0.53, 0.13, 0.095, 1.3, CREAM),
      // a coconut on its tummy, and its paws round that
      ball(0.1, 0.66 + b, 0.12, 0.11, 1.1, BROWN),
      ball(0.1, 0.72 + b, 0.095, 0.04, 1.3, WHITE, { flat: 0.6 }),
      ...limb([[-0.26, 0.52 + b], [-0.1, 0.64 + b], [0.02, 0.63 + b]], 0.07, 0.06, 1.4, BROWN), // prettier-ignore
      ...limb([[0.12, 0.74 + b], [0.17, 0.92 + b]], 0.02, 0.02, 1.5, CORAL), // prettier-ignore
    ],
    one,
    [
      ...(awake
        ? both((s) => ({ x: -0.5 + s * 0.09, y: 0.65, rows: ['wk', 'kk'], small: ['k'], from: 14, ink: INK }))
        : [
            {
              x: -0.5,
              y: 0.645,
              rows: ['kkkkkkk', 'kakkkak', '.kk.kk.'],
              small: ['kkkk'],
              from: 17,
              ink: INK,
            },
          ]), // (sunglasses)
      { x: -0.5, y: 0.57, rows: ['kk'], small: ['k'], from: 14, ink: INK },
    ]
  );
});

/** The crocodile on its back on the air bed, its head on the left, reading. page: is it turning one? tail: -1 to 1. */
const crocodileReads = keeper((one, page, tail, up) => {
  const y = up * 0.1;
  return made(
    [
      ...limb([[0.5, 0.3], [0.9, 0.26], [1.25, 0.12], [1.5, -0.02 + tail * 0.06]], 0.15, 0.04, 0, GREEN), // prettier-ignore
      ball(0.06, 0.3, 0.6, 0.18, 0.2, GREEN),
      ball(0.06, 0.37, 0.52, 0.13, 0.5, BELLY),
      ...limb([[0.42, 0.38], [0.62, 0.66], [0.86, 0.5]], 0.09, 0.08, 0.6, GREEN), // prettier-ignore
      ...limb([[0.36, 0.34], [0.64, 0.5], [0.92, 0.66]], 0.09, 0.085, 0.9, GREEN), // prettier-ignore
      ball(-0.6, 0.46 + y, 0.2, 0.16, 0.8, GREEN),
      ...limb([[-0.66, 0.5 + y], [-0.9, 0.56 + y], [-1.14, 0.56 + y]], 0.115, 0.08, 0.9, GREEN), // prettier-ignore
      ...limb([[-0.68, 0.43 + y], [-0.9, 0.48 + y], [-1.1, 0.49 + y]], 0.075, 0.05, 1, BELLY), // prettier-ignore
      ball(-0.54, 0.64 + y, 0.075, 0.07, 1.1, GREEN),
      ...limb([[-0.26, 0.4], [-0.2, 0.62], [-0.24, 0.8]], 0.06, 0.055, 1.6, GREEN), // prettier-ignore
      // its book
      point(
        [
          [-0.42, 0.72],
          [-0.34, 1.06],
          [-0.16, 0.74],
        ],
        1.4,
        CORAL
      ),
      point(
        [
          [-0.34, 1.06],
          [-0.08, 1.06],
          [-0.16, 0.74],
        ],
        1.4,
        CORAL
      ),
      point(
        [
          [-0.38, 0.76],
          [-0.31, 1.03],
          [-0.25, 0.76],
        ],
        1.45,
        WHITE
      ),
      ...(page
        ? [
            point(
              [
                [-0.25, 0.76],
                [-0.36, 1.1],
                [-0.2, 1.08],
              ],
              1.5,
              WHITE
            ),
          ]
        : []),
    ],
    one,
    [
      { x: -0.55, y: 0.66 + y, rows: ['wk', 'kk'], small: ['k'], from: 14, ink: INK },
      { x: -1.14, y: 0.62 + y, rows: ['k'], ink: INK },
    ]
  );
});

/** The capybara in the water up to its chin, an orange on its head. bob: 0 or 1, open: is an eye open? ear: 0 or 1. */
const capybaraSoaks = keeper((one, open, ear) =>
  made(
    [
      ball(0.36, -0.02, 0.42, 0.25, 0, TAWNY),
      ball(0.02, 0.05, 0.3, 0.25, 0.2, TAWNY),
      ball(-0.06, 0.28, 0.24, 0.19, 0.6, TAWNY),
      // (its muzzle is long, high and blunt)
      ball(-0.24, 0.27, 0.2, 0.165, 0.7, TAWNY),
      ball(-0.37, 0.25, 0.15, 0.165, 0.8, TAWNY),
      ball(-0.47, 0.27, 0.06, 0.115, 1, BROWN),
      ball(0.1, 0.45 + ear * 0.02, 0.05, 0.05, 1, BROWN),
      ball(0.0, 0.47, 0.045, 0.04, 0.5, BROWN),
      ball(-0.08, 0.55, 0.115, 0.105, 0.9, ORANGE),
      ball(-0.02, 0.67, 0.055, 0.025, 1, LEAF, { turn: 0.06 }),
    ],
    one,
    [
      {
        x: -0.15,
        y: 0.35,
        rows: open ? ['kw', 'kk'] : ['k..k', '.kk.'],
        small: open ? ['k'] : ['kk'],
        from: 20,
        ink: INK,
      },
      { x: -0.48, y: 0.31, rows: ['k'], ink: INK },
      { x: -0.4, y: 0.15, rows: ['kkk'], small: ['k'], from: 20, ink: INK },
    ]
  )
);

/** The giraffe in the deep end, three swimming rings up its neck. look: -1 to 1, shut: are its eyes shut? chew: 0 or 1. */
const giraffeStands = keeper((one, look, shut, chew) => {
  const lean = look * 0.12;
  const [hx, hy] = [0.02 + lean, 2.62];
  /** A point of its neck, u of the way up. */
  const neck = (u) => [0.06 * Math.sin(u * 2) + lean * u * u, u * 2.5];
  /** A swimming ring round its neck at u, in two colours. */
  const ring = (u, a, b) => {
    const [x, y] = neck(u);
    // (the half of it that's in front: seven round pieces, from left to right)
    return Array.from({ length: 7 }, (_, n) => {
      const t = (n / 6) * 2 - 1;
      return ball(
        x + t * 0.38,
        y - Math.sqrt(1 - t * t * 0.95) * 0.1,
        0.13,
        0.13,
        1.5 + Math.sqrt(1 - t * t * 0.95),
        n % 2 ? a : b
      );
    });
  };
  return made(
    [
      ...limb([0, 0.25, 0.5, 0.75, 1].map(neck), 0.27, 0.17, 0, GOLDEN), // prettier-ignore
      // its patches: how far up each is, and how far aside
      ...[[0.1, -0.1], [0.3, 0.12], [0.44, -0.1], [0.6, 0.06], [0.72, -0.08], [0.84, 0.07], [0.93, -0.05]].map(([u, a]) => {
        const [x, y] = neck(u);
        return ball(x + a, y, 0.075, 0.085, 0.9, PATCH, { flat: 0.5 });
      }), // prettier-ignore
      ...limb(
        [
          [0.14, 0.4],
          [0.3 + lean * 0.3, 1.3],
          [0.24 + lean * 0.9, 2.3],
        ],
        0.05,
        0.05,
        -0.2,
        PATCH
      ), // (its mane) prettier-ignore
      ...ring(0.24, CORAL, WHITE),
      ...ring(0.42, GLEAM, WHITE),
      ...ring(0.59, SUNNY, CORAL),
      ball(hx, hy, 0.22, 0.19, 1, GOLDEN),
      ball(hx - 0.2 - chew * 0.01, hy - 0.11 - chew * 0.02, 0.2, 0.125, 1.2, CREAM),
      ...limb([[hx + 0.02, hy + 0.14], [hx + 0.04, hy + 0.34]], 0.035, 0.035, 0.9, (f) => (f > 0.6 ? BROWN : GOLDEN)), // prettier-ignore
      ...limb([[hx + 0.15, hy + 0.12], [hx + 0.19, hy + 0.31]], 0.035, 0.035, 0.8, (f) => (f > 0.6 ? BROWN : GOLDEN)), // prettier-ignore
      point(
        [
          [hx + 0.16, hy + 0.06],
          [hx + 0.46, hy + 0.13],
          [hx + 0.2, hy - 0.04],
        ],
        1.1,
        GOLDEN
      ),
    ],
    one,
    [
      { x: hx - 0.05, y: hy + 0.03, rows: shut ? ['kkk'] : ['kk', 'kk'], small: ['k'], from: 11, ink: INK },
      { x: hx - 0.33, y: hy - 0.07, rows: ['k'], ink: INK },
    ]
  );
});

/** The penguin, sitting, in a lifeguard's cap with a whistle. flap: how high its flippers are (0 to 1), look: -1 to 1, blows: does it blow its whistle? */
const penguinSits = keeper((one, flap, look, blows, shut) => {
  const x = look * 0.05;
  return made(
    [
      ...both((s) => ball(s * 0.13, 0.05, 0.11, 0.05, 1, ORANGE)),
      ball(0, 0.38, 0.27, 0.36, 0, INKY),
      ball(0, 0.34, 0.2, 0.3, 0.4, WHITE),
      ...both((s) => limb([[s * 0.24, 0.58], [s * (0.32 + flap * 0.1), 0.42 + flap * 0.28], [s * (0.3 + flap * 0.16), 0.22 + flap * 0.72]], 0.07, 0.05, 0.6, INKY)), // prettier-ignore
      ball(x, 0.8, 0.21, 0.18, 1, INKY),
      ...both((s) => ball(x + s * 0.08, 0.78, 0.085, 0.1, 1.2, WHITE)),
      point(
        [
          [x - 0.06, 0.76],
          [x + 0.06, 0.76],
          [x + look * 0.06, 0.66],
        ],
        2,
        ORANGE
      ),
      ball(x, 0.92, 0.2, 0.09, 1.4, CORAL),
      ball(x + look * 0.05, 0.885, 0.23, 0.035, 1.6, CORAL, { flat: 0.5 }),
      ball(0.02, 0.5, 0.045, 0.04, 1.3, SUNNY),
    ],
    one,
    both((s) => ({ x: x + s * 0.08, y: 0.8, rows: shut ? ['k'] : ['k', 'k'], small: ['k'], from: 14, ink: INK })) // prettier-ignore
      .concat(blows ? [{ x: x + 0.02, y: 0.68, rows: ['yy'], small: ['y'], from: 14, ink: INK }] : [])
  );
});

/** The raccoon, standing, with a glass that isn't its own. sip: 0 or 1, look: -1 to 1, tail: -1 to 1, wet: did it get splashed? */
const raccoonSips = keeper((one, sip, look, tail, shut) => {
  const x = look * 0.04;
  return made(
    [
      ...limb([[0.16, 0.16], [0.4, 0.12], [0.58, 0.28 + tail * 0.03], [0.6 + tail * 0.04, 0.5]], 0.1, 0.085, -0.4, (f) => (Math.floor(f * 6) % 2 ? INKY : GREY)), // prettier-ignore
      ...both((s) => ball(s * 0.11, 0.06, 0.1, 0.06, 0.4, INKY)),
      ball(0, 0.32, 0.22, 0.28, 0, GREY),
      ball(0, 0.3, 0.14, 0.2, 0.3, CREAM),
      ...limb([[0.16, 0.44], [0.26, 0.32], [0.24, 0.2]], 0.055, 0.05, 0.5, GREY), // prettier-ignore
      ...limb([[-0.16, 0.44], [-0.27, 0.36 + sip * 0.06], [-0.2 + sip * 0.06, 0.4 + sip * 0.12]], 0.055, 0.055, 1.6, GREY), // prettier-ignore
      ball(x, 0.7, 0.24, 0.18, 1, GREY),
      ...both((s) => point([[x + s * 0.21, 0.74], [x + s * 0.2, 0.96], [x + s * 0.06, 0.84]], 0.95, GREY)), // prettier-ignore
      ...both((s) => ball(x + s * 0.1, 0.7, 0.085, 0.065, 1.3, INKY, { flat: 0.6 })),
      ball(x, 0.62, 0.1, 0.07, 1.4, CREAM),
      // the glass
      point([[-0.26 + sip * 0.07, 0.42 + sip * 0.12], [-0.28 + sip * 0.07, 0.58 + sip * 0.12], [-0.12 + sip * 0.07, 0.58 + sip * 0.12]], 2, ORANGE), // prettier-ignore
      point([[-0.26 + sip * 0.07, 0.42 + sip * 0.12], [-0.12 + sip * 0.07, 0.58 + sip * 0.12], [-0.14 + sip * 0.07, 0.42 + sip * 0.12]], 2, ORANGE), // prettier-ignore
    ],
    one,
    [
      ...both((s) => ({ x: x + s * 0.1, y: 0.71, rows: shut ? ['kk'] : ['w'], ink: INK })),
      { x, y: 0.65, rows: ['k'], ink: INK },
    ]
  );
});

/** The mother duck, swimming to the right. wag: -1 to 1. */
const duckSwims = keeper((one, wag) =>
  made(
    [
      ball(0, 0.1, 0.23, 0.13, 0, WHITE),
      point([[-0.18, 0.14], [-0.33 - wag * 0.01, 0.27 + wag * 0.02], [-0.14, 0.22]], 0.1, WHITE), // prettier-ignore
      ball(-0.03, 0.14, 0.15, 0.085, 0.5, WHITE, { dim: 0.14, turn: 0.03 }),
      ...limb([[0.13, 0.16], [0.18, 0.28], [0.17, 0.38]], 0.07, 0.055, 0.4, WHITE), // prettier-ignore
      ball(0.18, 0.41, 0.085, 0.075, 0.8, WHITE),
      point([[0.24, 0.44], [0.36, 0.39], [0.24, 0.37]], 1, ORANGE), // prettier-ignore
    ],
    one,
    [{ x: 0.2, y: 0.43, rows: ['k'], ink: INK }]
  )
);

/** One of her little ones. */
const ducklingSwims = keeper((one, wag) =>
  made(
    [
      ball(0, 0.06, 0.125, 0.085, 0, SUNNY),
      point([[-0.09, 0.09], [-0.17, 0.15 + wag * 0.01], [-0.07, 0.13]], 0.1, SUNNY), // prettier-ignore
      ball(0.075, 0.18, 0.075, 0.07, 0.6, SUNNY),
      point([[0.13, 0.2], [0.2, 0.17], [0.13, 0.15]], 0.9, ORANGE), // prettier-ignore
    ],
    one,
    [{ x: 0.095, y: 0.195, rows: ['k'], ink: INK }]
  )
);

// ---------------- what there is to show ----------------

/** A picture w by h dots with nothing on it: what's put on it is all that's seen. (Like `picture`, and clear() wipes it.) all: its dots as whole numbers. */
function onNothing(w, h) {
  const paper = new ImageData(w, h);
  const { data } = paper;
  return {
    w,
    h,
    all: new Uint32Array(data.buffer),
    /** Paint a dot (z isn't used here: what's painted last is in front). */
    put(i, j, z, colour, a = 1) {
      if (i < 0 || j < 0 || i >= w || j >= h || a <= 0) return;
      const k = (j * w + i) * 4;
      const there = data[k + 3];
      for (let n = 0; n < 3; n++)
        data[k + n] = there ? data[k + n] + (colour[n] - data[k + n]) * a : colour[n];
      data[k + 3] = Math.max(there, a * 255);
    },
    /** Wipe it. */
    clear: () => data.fill(0),
    /** Put it on the canvas. */
    show: (ctx) => ctx.putImageData(paper, 0, 0),
  };
}
/** For SHOWS: the scene as it is in a wide window, seen up close. at: the place that's in the middle ([x, y, z], metres); tall: how many metres of it fit in the height; up: how high over the water we are. */
function close([x, y, z], tall, up = 3.5) {
  /** How it's looked at. */
  const aim = (w, h) => {
    const one = h / tall; // dots to a metre there
    return {
      far: one * z,
      line: Math.round(h / 2 - (up - y) * one),
      mid: w / 2 - x * one,
      eye: { x: 0, y: up },
      wide: true,
    };
  };
  return {
    /** Its pictures. */
    paint: (w, h) => poolPictures(w, h, aim(w, h)),
    /** Plays it. */
    play: (w, h, pics) => poolPlay(w, h, pics, aim(w, h)),
  };
}
const BOARD = [[242, 247, 234], [196, 218, 206], [92, 142, 148]]; // prettier-ignore
const SHOWS = {
  scene: { paint: poolPictures, play: poolPlay },
  hippo: {
    /** It stands on the end of its board; for its win it jumps, and the water is where the picture ends. */
    play(w, h) {
      const pic = onNothing(w, h);
      const one = Math.round(h / 2.5);
      const foot = Math.round(h * 0.9);
      // (a view in which the place where it goes in is at the foot of the picture: see `landing`)
      const k = one * 0.5;
      const v = viewer({
        w,
        h,
        wide: true,
        far: k * 10.6,
        line: h * 1.02 - 3.5 * k,
        mid: w / 2 - 3.3 * k,
        eye: { x: 0, y: 3.5 },
      });
      /** The board, `down` dots lower at its end. */
      const board = (down) => {
        for (let i = Math.round(w * 0.24); i < w; i++)
          for (let b = 0; b < 4; b++)
            pic.put(i, foot + b + Math.round(down * (1 - i / w) ** 1.5), 0, BOARD[b ? (b > 2 ? 2 : 1) : 0]);
      };
      /** Draw it for a moment. */
      return (ctx, t, win) => {
        pic.clear();
        const i = Math.round(w / 2);
        if (win == null) {
          const s = t % 10;
          const arms = s > 6 && s < 9 ? Math.round((Math.sin(t * 5) * 0.5 + 0.5) * 3) / 3 : 0;
          const bend = s > 2 && s < 5 ? Math.round((Math.sin(t * 3) * 0.5 + 0.5) * 2) / 4 : 0;
          board(bend * 5);
          putBeast(
            pic,
            hippoStands(one, bend, arms, Math.round(Math.sin(t * 0.8) * 1.3), t % 3.9 < 0.15),
            i,
            foot + Math.round(bend * 2)
          );
        } else {
          board(win < 0.3 ? Math.sin((win / 0.3) * Math.PI) * 5 : Math.sin(win * 30) * 4 * clamp(1 - win));
          if (win < 0.3)
            putBeast(
              pic,
              hippoStands(one, Math.round(Math.sin((win / 0.3) * Math.PI) * 4) / 4, 0, 0, false),
              i,
              foot + 2
            );
          else if (win < LANDS) {
            const s = (win - 0.3) / (LANDS - 0.3);
            putBeast(
              pic,
              hippoTucks(one, Math.round(s * 8) / 8),
              i - Math.round(w * 0.1 * s),
              Math.round(foot - h * (1.7 * s * (1 - s) * 2 - 0.5 * s * s))
            );
          } else if (win > 2 && win < 3.5) {
            const rises = swell(win, 2, 2.25, 3.25, 3.5);
            putBeast(
              pic,
              hippoSwims(one, win > 2.2 && win < 3.2 ? 1 : 0, win > 2.2),
              i,
              Math.round(h + one * (1 - rises))
            );
          } else if (win > 3.5)
            putBeast(
              pic,
              hippoStands(one, win > 3.9 ? 0.25 : 0, 1, 0, false),
              i,
              Math.round(foot - h * (1 - clamp((win - 3.5) / 0.4) ** 2))
            ); // (and there it is again)
          drawPlume(pic, v, win);
          drawDrops(pic, v, win);
        }
        pic.show(ctx);
      };
    },
  },
  palm: {
    /** It, as it is and with the lights on. */
    paint(w, h) {
      const s = plate(w, h, 2);
      const one = Math.min(w / 8.4, h / 10.4); // dots to a metre
      const v = viewer({
        w,
        h,
        wide: true,
        far: one * 14.6,
        line: h * 0.96 - 3.5 * one,
        mid: w * 0.44 + 9 * one,
        eye: { x: 0, y: 3.5 },
      });
      paintPalm(s, v, dice(21), [-9, 0, 14.6], 7.6, 1);
      return cutOut(s);
    },
    /** It sways; for its win the lights come on. */
    play(w, h, pics) {
      const pic = onNothing(w, h);
      const it = ready(...pics);
      /** Draw it for a moment. */
      return (ctx, t, win) => {
        pic.clear();
        sway(
          pic.all,
          w,
          h,
          it,
          0,
          t * (win == null ? 1 : 1.6),
          win == null ? 0 : eased(swell(win, 0.1, 0.8, 3.2, 3.9))
        );
        pic.show(ctx);
      };
    },
  },
  mosaic: close([0, 0, 9.6], 8.4, 8),
  otter: close([-3.5, 0.3, 6.9], 2.7),
  ducks: close([2.7, 0.14, 6.5], 2.2),
  capybara: close([-3.9, 0.36, 9.9], 2),
  crocodile: close([1.2, 0.4, 14.6], 3.3),
  giraffe: close([3.3, 1.3, 20.6], 4.2),
  hotel: close([0, 8.3, 35], 19),
  lifeguard: close([-6.5, 1.75, 14.8], 4),
  raccoon: close([7.5, 0.72, 10.9], 2.1),
  cat: close([-7.3, 0.72, 10.8], 2.2),
};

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
/** SVG drawn in its own units, put at (x, y) and scaled by s (sx, sy to stretch or flip). */
const put = (inner, x, y, sx, sy = sx) =>
  `<g transform="translate(${fx(x)} ${fx(y)}) scale(${+sx.toFixed(4)} ${+sy.toFixed(4)})">${inner}</g>`;

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="after-hours ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- showing them ----------------
// Every picture here is painted by the code above, a few hundred dots across at most, and shown
// big. That's done once, in a worker (a thread of its own, running this same file), so the page
// never waits for it. An element of this file's own, <after-hours-view>, then plays it for as long as it's
// on a page: a dozen times a second it puts together the pictures that were painted, and draws
// smoke, sparks and the like dot by dot. It rests while it's out of sight.

/** The HTML for something in SHOWS, `w` x `h` px, each of its dots `dot` px big. */
function view(what, w, h, dot) {
  const [across, down] = [Math.ceil(w / dot), Math.ceil(h / dot)];
  return `<after-hours-view data-shows="${what}" data-across="${across}" data-down="${down}" data-place="${fx(w)} ${fx(h)} ${dot}" style="left:${fx((w - across * dot) / 2)}px;width:${across * dot}px;height:${down * dot}px"></after-hours-view>`;
}
/** One thing from the scene, `size` px across. */
const model = (what, size) => box(size, size, view(what, size, size, clamp(Math.round(size / 90), 2, 6)));
/** Something that fills a box of `w` x `h` px, painted about `rows` dots high (more where it's upright). */
const filling = (what, w, h, rows = LINES) =>
  box(w, h, view(what, w, h, clamp(Math.round(Math.min(h, w / 1.33) / rows), 2, 8)), 'after-hours-cut');

/** A painted picture, as a canvas. */
const canvasOf = ({ w, h, dots }) => sketch(w, h, (ctx) => ctx.putImageData(new ImageData(dots, w, h), 0, 0));

const waiting = new Map(); // what's to be painted: its number -> { what, w, h, place, done }
let asked = 0; // how many things have been, so far
let busy = 0; // the number of the one that's being painted
let worker = null; // the thread that paints them, while there are any
let alone = false; // has it failed? Then they're painted on the page, a picture at a time
let idle = 0; // the timer that ends it

/** Have the pictures of something in SHOWS painted, w by h dots, and given to done(pics). Returns a function that calls it off. */
function havePainted(what, w, h, place, done) {
  if (!SHOWS[what].paint) {
    done([]);
    return () => {}; // (there's nothing to call off)
  }
  const n = ++asked;
  waiting.set(n, { what, w, h, place, done });
  paintNext();
  return () => waiting.delete(n); // (it's passed over, if it isn't being painted yet)
}
/** Start painting the next thing, if none is being painted. */
function paintNext() {
  if (busy) return;
  clearTimeout(idle);
  const [first] = waiting;
  if (!first) {
    idle = setTimeout(endWorker, 4000); // (its thread and memory are given back)
    return;
  }
  const [n, { what, w, h, place }] = first;
  busy = n;
  if (!worker && !alone)
    try {
      worker = new Worker(import.meta.url, { type: 'module' });
      worker.onmessage = ({ data }) => painted(data.n, data.pics); // (it has painted something)
      worker.onerror = noWorker; // (it couldn't be loaded, or doesn't know modules)
    } catch {
      alone = true; // (no workers here, or this file is from another site)
    }
  if (worker) worker.postMessage({ n, what, w, h, place });
  else paintHere(n, what, w, h, place);
}
/** Something has been painted: give it to whoever still wants it, and go on. */
function painted(n, pics) {
  const job = waiting.get(n);
  waiting.delete(n);
  busy = 0;
  job?.done(pics);
  paintNext();
}
/** End the worker. */
function endWorker() {
  worker?.terminate();
  worker = null;
}
/** Do without a worker from now on. */
function noWorker() {
  endWorker();
  alone = true;
  busy = 0;
  paintNext();
}
/** Paint something on the page, with a pause after each picture. */
async function paintHere(n, what, w, h, place) {
  const pics = [];
  for (const pic of SHOWS[what].paint(w, h, place)) {
    pics.push(pic);
    await new Promise((on) => setTimeout(on));
    if (!waiting.has(n)) break; // (it isn't wanted any more)
  }
  painted(n, pics);
}

const live = new Set(); // the views that are being played
let clock = 0; // the timer of the next picture
/** Draw each view for now, and see to the next time: sooner while a win plays. */
function tick() {
  let quick = false;
  for (const one of live) quick = one.step(performance.now()) || quick;
  clock = live.size ? setTimeout(tick, 1000 / (quick ? 24 : 12)) : 0;
}

if (typeof customElements !== 'undefined' && !customElements.get('after-hours-view'))
  customElements.define(
    'after-hours-view',
    class extends HTMLElement {
      /** It's on a page: have what it shows painted, then play it. */
      connectedCallback() {
        const { shows, across, down } = this.dataset;
        const canvas = sketch(+across, +down, (ctx) => (this.ctx = ctx));
        this.replaceChildren(canvas);
        const [W, H, dot] = this.dataset.place.split(' ').map(Number);
        // (when it's painted: show it, and have it played)
        this.callOff = havePainted(shows, +across, +down, { W, H, dot }, (pics) => {
          this.draw = SHOWS[shows].play(+across, +down, pics);
          this.draw(this.ctx, 1, null);
          this.classList.add('after-hours-on');
          if (still()) return; // (it stays as it is)
          this.began = performance.now();
          this.eye = new IntersectionObserver((seen) => (this.inSight = seen.at(-1).isIntersecting));
          this.eye.observe(this);
          live.add(this);
          if (!clock) tick();
        });
      }
      /** It's gone: stop. */
      disconnectedCallback() {
        this.callOff?.();
        this.eye?.disconnect();
        live.delete(this);
      }
      /** Draw what it shows at this moment, if it can be seen. Returns whether its win is playing. */
      step(now) {
        const win = 'win' in this.dataset ? (now - this.dataset.win) / WIN_MS : null;
        if (win > 1) delete this.dataset.win;
        const hidden = document.hidden || getComputedStyle(this).visibility === 'hidden';
        if (this.inSight && !hidden)
          this.draw(this.ctx, (now - this.began) / 1000 + 1, win > 1 ? null : win && (win * WIN_MS) / 1000);
        return win != null;
      }
      /** Play its win. Returns whether it started. */
      celebrate() {
        if (!live.has(this) || 'win' in this.dataset) return false;
        this.dataset.win = performance.now();
        clearTimeout(clock);
        tick();
        return true;
      }
    }
  );

// In the worker, this file paints what it's asked for.
if (typeof WorkerGlobalScope !== 'undefined' && globalThis instanceof WorkerGlobalScope)
  /** Paint the pictures of `what` at w by h dots, and send them back as the n-th answer. */
  globalThis.onmessage = ({ data: { n, what, w, h, place } }) => {
    // (all of each, but for how far off its dots are, which only the painter needs)
    const pics = Array.from(SHOWS[what].paint(w, h, place), ({ far, ...pic }) => pic);
    postMessage({ n, pics }, [...new Set(pics.map(({ dots }) => dots.buffer))]); // (two can have the same dots)
  };

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#125064, #2c7e88)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  {
    id: 'hippo',
    name: { en: 'Hippo on the board', es: 'Hipopótamo en el trampolín' },
    draw: (s) => hippo(s),
    win,
  },
  {
    id: 'mosaic',
    name: { en: 'Octopus mosaic', es: 'Mosaico de pulpo' },
    fills: true,
    wide: true,
    draw: (w, h) => mosaic(w, h),
    win,
  },
  {
    id: 'otter',
    name: { en: 'Otter on a doughnut', es: 'Nutria en una rosquilla' },
    fills: true,
    draw: (w, h) => otter(w, h),
    win,
  },
  {
    id: 'capybara',
    name: { en: 'Capybara', es: 'Capibara' },
    fills: true,
    draw: (w, h) => capybara(w, h),
    win,
  },
  {
    id: 'ducks',
    name: { en: 'Duck family', es: 'Familia de patos' },
    fills: true,
    wide: true,
    draw: (w, h) => ducks(w, h),
    win,
  },
  {
    id: 'lifeguard',
    name: { en: 'Lifeguard', es: 'Socorrista' },
    fills: true,
    draw: (w, h) => lifeguard(w, h),
    win,
  },
  {
    id: 'hotel',
    name: { en: 'Hotel at dusk', es: 'Hotel al anochecer' },
    fills: true,
    wide: true,
    draw: (w, h) => hotelAtDusk(w, h),
    win,
  },
  {
    id: 'crocodile',
    name: { en: 'Crocodile on an air bed', es: 'Cocodrilo en una colchoneta' },
    fills: true,
    draw: (w, h) => crocodile(w, h),
    win,
  },
  {
    id: 'raccoon',
    name: { en: 'Raccoon with a drink', es: 'Mapache con una bebida' },
    fills: true,
    draw: (w, h) => raccoon(w, h),
    win,
  },
  {
    id: 'giraffe',
    name: { en: 'Giraffe with floats', es: 'Jirafa con flotadores' },
    fills: true,
    draw: (w, h) => giraffe(w, h),
    win,
  },
  {
    id: 'cat',
    name: { en: 'Cat on a lounger', es: 'Gato en una tumbona' },
    fills: true,
    draw: (w, h) => cat(w, h),
    win,
  },
  { id: 'palm', name: { en: 'Palm tree', es: 'Palmera' }, draw: (s) => palm(s), win },
];
