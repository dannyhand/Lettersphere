// Tea Hills' scene, painted dot by dot: green hills with rows of tea round them, in the mist of an early morning. Red
// pandas pick the young leaves, and a little red train crosses a viaduct. js/backgrounds-tea-hills.js plays it.
//
// The hills are real ones: rounded heaps, each with hedges round it, one behind the other, and for every column of dots
// we walk away from ourselves over them and paint what comes into sight. Places are given in dots of the picture (where a
// hill's top is seen), and worked back from there. The sun is up on the left, a little ahead of us, so the tops of the
// hedges glow. All of it is painted twice: in the mist, and as it is when the mist has lifted (in a win).
//
// This is done in a worker (js/painting.js), so nothing here may use the page.
import {
  chance,
  clamp,
  cloudy,
  colours,
  dice,
  leafy,
  mix,
  noise,
  plate,
  roomBeside,
  shade,
  wheelIn,
} from './pixel-paint.js';
import { pandaDots } from './red-panda.js';

// ---------------- colours ----------------
// each from dark to light
const SKY = colours('#bfe0c4 #cbe7c6 #d8edc6 #e5f2c8 #f0f5cc #f8f6d2 #fdf6d8 #fffbe6');
const BLUE = colours('#86cbd2 #98d4d6 #addcd6 #c3e5d6 #daeed6 #eef5d6 #fbf7d8 #fffbe6'); // (without the mist)
const TEA = colours('#234d1c #37691d #4f8420 #6da024 #8fba2a #b0d03a #d0e35c #ecf394');
const PEAK = colours('#86bda6 #9bccae #b1d9b6 #c7e5bf #dcefc9');
const ROCK = colours('#4f8f8c #64a294 #80b69c #a3caa8 #cadfbd'); // (the same mountains, without the mist)
export const MIST = [250, 249, 226];
const SUN = [255, 253, 236];
export const LAND = 1;
export const HEDGE = 2; // (tea that's close by, where the dew is seen to glitter)

// ---------------- where things are ----------------
// How far off something is, is in steps of two metres (so that the map has room for it: see `packed`).

/** How far off the viaduct is, in a wide window and in a tall one. */
const AWAY = [41, 26];
/**
 * Where things are, on a picture w by h dots: the railway's row (`rail`, see railAt), the sun, the strips of mist (see mistStrip), and
 * the red pandas close by (`pickers`: where each one's head is, and how it looks: see picker). Their faces, and in a tall window the
 * train, are where the puzzle leaves room: that goes by the letter wheel ([column, row, half its width], see wheelIn). look: what's
 * different, for another view of it.
 */
export function teaView(w, h, wheel = wheelIn(w, h), look = {}) {
  const wide = wheel[0] > w * 0.53;
  const size = wide ? h / 267 : Math.min(w / 138, h / 270);
  const z = AWAY[wide ? 0 : 1];
  const [cx, cy, q, px = 3] = wheel;
  const [left, top, low] = [cx - q, cy - q, cy + q]; // (of the wheel)
  const sideways = wide && cx + q > w - 12; // (a phone on its side: the wheel is at the window's edge, and the buttons are in a row beside it)
  const { small, end } = roomBeside(wheel, h);
  const aside = small || h > w * 1.9 ? (small && w < h / 2 ? 0.24 : 0.225) : w > h * 0.9 ? 0.2 : 0.15;
  const pickers = wide
    ? [
        // (on its side, a phone has little room between the crossword and the buttons)
        [
          sideways ? Math.min(w * 0.23 + left / 2 - 7, left - 47 / px - 12.6 * size - 1) : left - q * 0.33,
          h * 0.575,
          12.6 * size,
          {},
        ],
        [sideways ? cx - q * 0.83 : w * 0.69, h * 0.905, 11.4 * size, { seed: 7 }],
        [w * (sideways ? 0.955 : 0.905), h * 0.875, 11.4 * size, { seed: 4 }],
      ]
    : [
        [w * aside, Math.max(top - 8.3 * size, end + 10.5 * size), 11.3 * size, {}],
        // (this one only looks over its hedge: there's no more room beside the letter wheel)
        [
          clamp(cx + Math.sqrt(q * q - (q - 37 * size) ** 2) + 8.6 * size, w * 0.91, w * 0.945),
          low - 30 * size,
          9.4 * size,
          { flip: true, seed: 4, tail: false, deep: 1.9 },
        ],
      ];
  /** A strip of mist: the row where it's thickest (a part of the window), how far up and down it goes, how thick it is, and what it's in front of. */
  const veil = (row, tall, much, far, seed, speed) => ({
    row: row * h,
    tall: tall * size,
    much,
    z: far,
    seed,
    speed,
  });
  return {
    w,
    h,
    wide,
    size,
    z,
    pickers,
    rail: Math.round(wide ? h * 0.283 : clamp(top - 14 * size, h * 0.53, h * 0.61)),
    bend: 2,
    climb: wide ? -7 : -4,
    shift: wide ? 4 : 9,
    mid: w / 2,
    far: 190 * size,
    line: Math.round(h * (wide ? 0.2 : 0.3)),
    sun: wide ? [w * 0.545, h * 0.13] : [w * 0.3, h * 0.17],
    across: Math.max(200, Math.round(w * 1.4)), // (after how many dots a strip of mist comes round again)
    mists: wide
      ? [
          veil(0.33, 15, 0.95, 80, 5, 1.1),
          veil(0.42, 19, 1, 50, 15, -0.8),
          veil(0.5, 27, 1.15, z - 1, 25, 1.5),
        ]
      : [
          veil(0.43, 15, 0.95, 75, 5, 0.9),
          veil(0.505, 14, 1, 45, 15, -0.7),
          veil(0.625, 18, 1.15, z - 1, 25, 1.2),
        ],
    ...look,
  };
}

// ---------------- the sky and the mountains ----------------

/** Paint the sky, the sun in the haze, and ridge behind ridge of mountains. */
function sky(s, v) {
  const [sx, sy] = v.sun;
  const q = 7 * v.size;
  for (let j = 0; j < v.h; j++)
    for (let i = 0; i < v.w; i++) {
      const d = Math.hypot(i - sx, (j - sy) * 1.15);
      const near = clamp(1 - d / (v.size * 120));
      const n = 0.1 + clamp(j / (v.line * 1.5)) * 0.52 + near * 0.5;
      // (its colour here through the mist, and without it)
      const both = [SKY, BLUE].map((list, k) => {
        const c = shade(list, n - k * 0.06, i, j, 1);
        return d < q ? SUN : d < q * 1.45 ? mix(c, SUN, 0.6) : c;
      });
      s.put(i, j, 1e6, 0, ...both);
    }
}
/** A ridge of mountains far off. line: the row it stands round; tall: how high its peaks are, in dots; haze: how far it's gone in the mist. */
function ridge(s, v, { line, tall, long, seed, z, haze }) {
  const lists = [PEAK.map((c) => mix(c, MIST, haze)), ROCK.map((c) => mix(c, MIST, haze * 0.5))];
  /** How high it is in this column. */
  const up = (i) => {
    const a = noise(i / long + 20, 0.5, seed);
    const b = noise(i / (long * 0.37) + 50, 0.5, seed + 1);
    const c = noise(i / (long * 0.13) + 9, 0.5, seed + 2);
    return tall * (a ** 1.5 * 0.86 + b * 0.25 + c * 0.1);
  };
  for (let i = 0; i < v.w; i++) {
    const top = line - up(i);
    const slope = up(i + 1.5) - up(i - 1.5);
    for (let j = Math.max(0, Math.round(top)); j < v.h; j++) {
      const down = (j - top) / (tall * 0.95);
      const folds = noise(i / 7 + j / 9, j / 15, seed + 7) - 0.5;
      const n = 0.14 + down * 0.9 + clamp(slope * 0.16, -0.2, 0.2) + folds * 0.3 * (1 - clamp(down));
      s.put(i, j, z, LAND, shade(lists[0], n, i, j, 1), shade(lists[1], Math.min(n * 0.84, 0.72), i, j, 1));
    }
  }
}

// ---------------- the hills ----------------

/**
 * The hills. Each: [the column and row where its top is seen (parts of the window), how far off it is, half how wide it
 * is (dots on a phone), how steep, dots from one hedge to the next, how hazy (0 to 1), its own noise, and what its
 * hedges go round: how far to the side of its top that is, and how far behind it (in halves of its width)]
 */
const HILLS = {
  tall: [
    [0.86, 0.385, 75, 70, 0.62, 4.4, 0.6, 3, 0.5, 0.5],
    [0.2, 0.425, 60, 76, 0.55, 4.8, 0.48, 11, -0.6, 0.6],
    [1.04, 0.475, 42, 80, 0.62, 5.4, 0.32, 17, 0.2, 0.9],
    [-0.02, 0.53, 32, 84, 0.6, 6, 0.2, 23, -0.3, 0.8],
    [0.8, 0.745, 15, 120, 0.42, 8.5, 0.06, 31, 1.1, 1.3],
    [0.02, 0.7, 10, 104, 0.5, 10, 0.02, 37, -1, 1.2],
    [1.12, 0.865, 7, 130, 0.5, 12, 0, 41, 0.8, 1.2],
  ],
  wide: [
    [0.17, 0.215, 85, 110, 0.5, 4.4, 0.6, 3, -0.5, 0.5],
    [0.74, 0.265, 75, 84, 0.5, 4.4, 0.56, 5, 0.7, 0.6],
    [1, 0.25, 60, 96, 0.6, 4.8, 0.42, 11, 0.2, 0.9],
    [0.43, 0.335, 50, 112, 0.55, 5.2, 0.38, 17, -0.7, 0.8],
    [0.02, 0.4, 33, 120, 0.6, 6, 0.24, 23, -0.3, 0.9],
    [0.7, 0.54, 22, 140, 0.45, 7.5, 0.12, 27, 1.1, 1],
    [0.25, 0.62, 14.5, 160, 0.45, 9, 0.05, 31, -0.9, 1.2],
    [1.05, 0.66, 12, 140, 0.5, 9.5, 0.02, 37, 0.7, 1.2],
    [0.57, 0.845, 7, 200, 0.4, 12.5, 0, 41, -1.1, 1.3],
  ],
};

/** The hills as they're used: where each top is from our eyes, and the shades it has in the haze, and without it. */
function hillsOf(v) {
  // (a hill's numbers are shares of the picture, and how far off it is)
  return HILLS[v.wide ? 'wide' : 'tall'].map(([col, row, z, half, steep, gap, haze, seed, aside, behind]) => {
    const q = z / v.far; // (how wide a dot is, there)
    return {
      x: (col * v.w - v.mid) * q,
      y: -(row * v.h - v.line) * q,
      z,
      half: half * v.size * q,
      steep,
      gap: gap * v.size * q * 1.5,
      seed,
      haze,
      aside,
      behind,
      lists: [haze, haze * 0.34].map((n) => TEA.map((c) => mix(c, MIST, n))),
    };
  });
}

/** A hedge cut through: how high it is from 0 (one path) to 1 (the next): rounded, with a narrow path between. */
const hedge = (t) => {
  const a = Math.abs(t - 0.5) * 2;
  return a > 0.86 ? 0 : Math.sqrt(1 - (a / 0.86) ** 2);
};

/** One hill at the spot (x, z): { y: how high the ground is, ring: how many hedges down from its top }. */
function onHill(m, x, z) {
  const lump = (noise(x / (m.half * 0.55) + 30, z / (m.half * 0.55) + 30, m.seed) - 0.5) * 2;
  const e = Math.max(0, Math.hypot(x - m.x, (z - m.z) * 0.8) / m.half + lump * 0.16);
  const round = Math.max(
    0,
    Math.hypot(x - m.x - m.aside * m.half, (z - m.z - m.behind * m.half) * 0.9) / m.half + lump * 0.2
  );
  return {
    y: m.y - m.half * m.steep * (Math.sqrt(0.06 + e * e * 1.25) - 0.245) * (0.75 + e * 0.4),
    ring: (round * m.half) / m.gap,
  };
}
/** How high the hill is with its hedges on. */
function withTea(m, x, z) {
  const { y, ring } = onHill(m, x, z);
  return y + hedge(ring - Math.floor(ring)) * m.gap * 0.42;
}

/** Paint the hills: for every column, out over them. */
function hills(s, v, list) {
  for (let i = 0; i < v.w; i++)
    for (const m of list) {
      // (each hill by itself: it's a heap, seen from nearby to just past its top)
      const way = (i + 0.5 - v.mid) / v.far;
      let last = null;
      let low = v.h + 8; // the lowest row of it that's still to paint
      const from = Math.max(1.25, m.z - m.half * 2.6);
      for (let z = from; z < Math.min(130, m.z + m.half * 0.9); z += Math.max(0.01, z * 0.0035)) {
        const row = v.line - (withTea(m, way * z, z) * v.far) / z;
        if (row < low) {
          const a = Math.max(0, Math.ceil(row));
          for (let j = Math.min(v.h - 1, Math.ceil(low) - 1); j >= a; j--) {
            const t = last && last.row > row ? clamp((last.row - j) / (last.row - row)) : 1;
            const pz = last ? last.z + (z - last.z) * t : z;
            paintTea(s, v, m, way * pz, pz, i, j);
          }
          low = Math.min(low, row);
        }
        last = { row, z };
      }
    }
}
/** One dot of a hill. The light comes from the left, above, and ahead. */
function paintTea(s, v, m, x, z, i, j) {
  if (s.at(i, j) < z) return;
  const e = m.gap * 0.07;
  const y = withTea(m, x, z);
  const dx = (withTea(m, x + e, z) - withTea(m, x - e, z)) / (2 * e);
  const dz = (withTea(m, x, z + e) - withTea(m, x, z - e)) / (2 * e);
  const light = (dx * 0.52 + 0.66 - dz * 0.42) / Math.hypot(dx, 1, dz);
  const { ring } = onHill(m, x, z);
  const top = hedge(ring - Math.floor(ring));
  const dot = z / v.far;
  const leaves = noise(x / (dot * 1.6), (y * 1.4 + z * 0.3) / (dot * 1.5), m.seed + 5) - 0.5;
  const big = cloudy(x / (m.half * 0.5) + 9, z / (m.half * 0.5) + 9, m.seed + 8) - 0.5;
  /** How light it is: `more` for when the sun is on it. */
  const n = (more) =>
    (0.1 + clamp(light, -0.1, 1) * (0.62 + more) + top * 0.24 + leaves * 0.26 * (1 - m.haze) + big * 0.24) *
    (top ? 1 : 0.45);
  const glitters = m.z < AWAY[1] && top > 0.75 && light > 0.55;
  s.put(
    i,
    j,
    z,
    glitters ? HEDGE : LAND,
    shade(m.lists[0], n(0), i, j, 0.9),
    shade(m.lists[1], n(0.1), i, j, 0.9)
  );
}

/**
 * A strip of mist that drifts through a valley, and comes round again: { w, h, dots: how thick it is at each dot (0 to 255), top: the row
 * that it begins on }.
 */
function mistStrip(v, { row, tall, much, seed }) {
  const w = v.across;
  const up = Math.ceil(tall * 2);
  const h = up * 2;
  const dots = new Uint8Array(w * h);
  /** Cloudy noise that joins up where the strip comes round again. */
  const soft = (i, j, a, b, own) => {
    const f = clamp((i - w + 50) / 50);
    const n = cloudy(i / a, j / b, own);
    return f ? n * (1 - f) + cloudy((i - w) / a, j / b, own) * f : n;
  };
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const d = (j - up + (soft(i, j, 34, 16, seed) - 0.5) * tall * 1.5) / tall;
      const n = much * Math.exp(-d * d * 1.5) * (0.5 + soft(i, j + 40, 26, 8, seed + 3));
      dots[j * w + i] = Math.min(0.94, n) * 255;
    }
  return { w, h, dots, top: Math.round(row) - up };
}

// ---------------- the railway ----------------

const STONE = colours('#6e6a4a #8f8a60 #b0a878 #cec594 #e6dfb6 #f8f3d6');

/** The rails' row in a column: a long, gentle bend. */
export const railAt = (v, i) =>
  Math.round(v.rail + v.bend * ((i - v.mid) / v.w) ** 2 * 4 + v.climb * ((i - v.mid) / v.w));

/** The viaduct: a row of arches on high piers, right across the valley. */
function viaduct(s, v) {
  const long = Math.round(17 * v.size); // (from one pier to the next)
  const pier = Math.round(4.6 * v.size);
  const open = long - pier; // (an arch)
  const over = Math.round(4 * v.size); // (the wall over its top)
  const lists = [0.18, 0.04].map((haze) => STONE.map((c) => mix(c, MIST, haze)));
  const shadows = lists.map((list) => list.map((c) => mix(c, [60, 92, 70], 0.42)));
  const mid = open / 2;
  /** A dot of it in both pictures: of what's in the light, or in the shade. */
  const put = (i, j, z, from, n, soft) =>
    s.put(i, j, z, LAND, ...from.map((list) => shade(list, n, i, j, soft)));
  for (let i = 0; i < v.w; i++) {
    const top = railAt(v, i);
    const u = (((i + v.shift) % long) + long) % long; // (0 to `open`: in the arch)
    /** How far down an arch's edge is, this far across it. */
    const edge = (x) => over + mid * (1 - Math.sqrt(Math.max(0, 1 - ((x + 0.5 - mid) / mid) ** 2)));
    const arch = edge(u);
    for (let j = top; j < v.h; j++) {
      const down = j - top;
      const stones = (chance(Math.floor((i + ((j >> 1) & 1) * 2) / 4), j >> 1, 5) - 0.5) * 0.3;
      if (u < open && down >= arch) {
        // the far side of the arch is in the shade, and only shows at the right of it
        const deep = u + 2.4 * v.size;
        if (deep + 0.5 > open || down < edge(deep)) put(i, j, v.z + 0.5, shadows, 0.34 + stones * 0.5, 0.7);
        continue;
      }
      const joint = (j & 1) === 0 && chance(i >> 2, j >> 1, 8) < 0.3 ? -0.14 : 0;
      let n = 0.62 + stones + joint - (u >= open ? ((u - open) / pier) * 0.34 - 0.08 : 0);
      if (down < 3) n = [0.98, 0.8, 0.22][down];
      else if (u < open && down - arch > -1.3) n += 0.16;
      put(i, j, v.z, lists, n, 0.5);
    }
  }
}

export const KINDS = 9; // how many sizes of steam there are
/** How big a puff is, of kind n (half as wide, in dots on a phone). */
export const puffSize = (n) => 1.6 + n * 1.05;
/** Puffs of steam, in KINDS sizes (each the same one as the last, but larger): on a sheet, `side` dots each. See drawSteam. */
function puffs(v) {
  const side = Math.ceil(puffSize(KINDS - 1) * 2 * v.size) + 2;
  const list = colours('#c3cfb2 #d6debf #e7ebd0 #f5f6e2 #fffef6');
  const w = side * KINDS;
  const h = side * 2; // (two sorts)
  const dots = new Uint8ClampedArray(w * h * 4);
  for (let n = 0; n < KINDS * 2; n++) {
    const q = puffSize(n % KINDS) * v.size;
    const [x0, y0] = [(n % KINDS) * side, n < KINDS ? 0 : side];
    for (let j = 0; j < side; j++)
      for (let i = 0; i < side; i++) {
        const [a, b] = [(i + 0.5 - side / 2) / q, (j + 0.5 - side / 2) / (q * 0.88)];
        const d = Math.hypot(a, b) + (noise(i / 2.4 + n * 7, j / 2.4, 60 + n) - 0.5) * 0.55;
        if (d > 1) continue;
        const k = ((y0 + j) * w + x0 + i) * 4;
        dots.set(shade(list, 0.62 - a * 0.22 - b * 0.44, i, j, 0.8), k);
        dots[k + 3] = 255;
      }
  }
  return { w, h, dots, side };
}

// ---------------- what grows, and who picks it ----------------

/** The row where a hill's top edge is, in a column. */
function crest(v, m, i) {
  const way = (i + 0.5 - v.mid) / v.far;
  let best = v.h;
  for (let z = Math.max(1.25, m.z - m.half * 2); z < m.z + m.half * 0.9; z *= 1.01)
    best = Math.min(best, v.line - (onHill(m, way * z, z).y * v.far) / z);
  return best;
}

/** A tree for shade among the tea, its foot at the dot (x, y), `tall` dots high. */
function tree(s, x, y, tall, z, haze, seed) {
  const [crown, trunk] = [
    colours('#1f4a34 #2f6a3c #4a8a42 #74ab48 #a7ca5e #d6e894'),
    colours('#4a3a26 #7d6540'),
  ].map((list) => [haze, haze * 0.34].map((n) => list.map((c) => mix(c, MIST, n))));
  for (let j = 0; j < tall * 0.5; j++)
    for (let i = 0; i < (tall > 11 ? 2 : 1); i++)
      s.put(Math.round(x) + i, Math.round(y) - j, z, LAND, trunk[0][i ? 1 : 0], trunk[1][i ? 1 : 0]);
  const r = dice(seed);
  for (let n = 0; n < 4; n++) {
    const [cx, cy] = [x + (r() - 0.5) * tall * 0.5, y - tall * (0.5 + n * 0.13)];
    leafy(s, cx, cy, tall * (0.34 - n * 0.045), tall * 0.2, z - n * 0.005, LAND, crown, seed + n);
  }
}

// how a red panda can look (see pandaDots). The first ones are for picking, and the last three for a win: POSE says which is which
const POSES = [
  {},
  { shut: true },
  { wag: 0.9 },
  { wag: -0.9 },
  { reach: 0.5 },
  { reach: 1 },
  { turn: -0.35 },
  { turn: 0.05 },
  { cheer: 0.5 },
  { cheer: 1, shut: true },
  { cheer: 1, shut: true, wag: 0.9 },
];
export const POSE = {
  still: 0,
  shut: 1,
  wag: 2,
  back: 3,
  lift: 4,
  up: 5,
  away: 6,
  ahead: 7,
  throws: 8,
  cheers: 9,
  sways: 10,
};
/**
 * A red panda that picks tea, its head's middle at the dot (x, y), in all its poses next to each other: { w, h, dots, one (how wide
 * each is), x, y (where its left top corner goes), z }. It stands on the hill there, so the hedges in front of it hide it from
 * the waist down. q, more: see pandaDots; deep: how far below its head its waist is.
 */
function picker(s, x, y, q, { deep = 2.45, ...more }) {
  const poses = POSES.map((pose) => pandaDots(q, { ...more, ...pose, turn: pose.turn ?? 0.5 }));
  let [x0, y0, x1, y1] = [0, 0, 0, 0];
  for (const dots of poses)
    for (const [i, j] of dots)
      [x0, y0, x1, y1] = [Math.min(x0, i), Math.min(y0, j), Math.max(x1, i), Math.max(y1, j)];
  const [one, h] = [x1 - x0 + 1, y1 - y0 + 1];
  const w = one * poses.length;
  const dots = new Uint8ClampedArray(w * h * 4);
  // (one beside the other)
  poses.forEach((list, n) => {
    for (const [i, j, c] of list) {
      const k = ((j - y0) * w + n * one + i - x0) * 4;
      dots.set(c, k);
      dots[k + 3] = 255;
    }
  });
  const [a, b] = [Math.round(x), Math.round(y)];
  return { w, h, dots, one, x: a + x0, y: b + y0, z: s.at(a, b + Math.round(q * deep)), q };
}

/** How many pieces teaPictures gives. */
export const PARTS = 10;
/**
 * Paint the scene, in pieces: it in the mist, and without it; the map of what's where (see `plate`), with the places of those far off who pick
 * there too (`small`: [x, y, z, haze, flip] each) and of the letter wheel; three strips of mist; the steam; and the red pandas (`null`s where a phone has one less).
 */
export function* teaPictures(w, h, wheel = wheelIn(w, h), look = {}) {
  const v = teaView(w, h, wheel, look);
  const s = plate(w, h, 2);
  const q = v.size;
  sky(s, v);
  const peaks = v.wide
    ? [
        [0.25, 50, 64],
        [0.3, 42, 50],
        [0.34, 32, 38],
      ]
    : [
        [0.335, 62, 44],
        [0.375, 50, 36],
        [0.41, 36, 28],
      ];
  // (the one farthest off first)
  peaks.forEach(([row, tall, long], n) =>
    ridge(s, v, {
      line: h * row,
      tall: tall * q,
      long: long * q,
      seed: [4, 12, 21][n],
      z: 900 - n * 100,
      haze: [0.56, 0.34, 0.12][n],
    })
  );
  const list = hillsOf(v);
  hills(s, v, list);
  viaduct(s, v);
  const trees = v.wide
    ? [
        [3, 0.44, 13, 11],
        [3, 0.415, 10, 13],
        [5, 0.775, 15, 15],
        [5, 0.735, 12, 17],
        [7, 0.965, 20, 19],
      ]
    : [
        [1, 0.1, 10, 7],
        [1, 0.045, 7, 9],
        [2, 0.95, 13, 11],
        [4, 0.93, 15, 13],
      ];
  for (const [n, col, tall, seed] of trees)
    tree(s, col * w, crest(v, list[n], col * w) + 1, tall * q, list[n].z * 0.99, list[n].haze, seed);
  const small = v.wide
    ? [[0.1 * w, crest(v, list[4], 0.1 * w) + 16 * q, 25, 0.16, false]]
    : [
        [0.035 * w, crest(v, list[3], 0.035 * w) + 9 * q, 27.5, 0.14, false],
        [0.9 * w - 4, crest(v, list[2], 0.9 * w) + 12 * q, 35, 0.24, true],
      ];
  const [misty, clear, map] = s.pictures;
  const sheets = v.pickers.map((one) => picker(s, ...one));
  yield misty;
  yield clear;
  yield { ...map, small, wheel };
  for (const one of v.mists) yield mistStrip(v, one);
  yield puffs(v);
  for (let n = 0; n < 3; n++) yield sheets[n] ?? { w: 0, h: 0, dots: new Uint8ClampedArray(0) };
}
