// Sky Whales' scene, painted dot by dot: a violet morning high above a sea of clouds. A whale and her calf swim
// through the air, past little islands that hang there, with a windmill and a cottage on them, and two rabbits watch
// from the grass. js/backgrounds-sky-whales.js puts it together and plays it.
//
// So that it can all move, it's painted in pieces: the sky; the sea of clouds in rows, one behind the other, each a strip
// that comes round again; the islands; the grass in the corner; and the whales, in every pose they'll need. Places are in
// dots of the picture. The sun is low on the right.
//
// This is done in a worker (js/painting.js), so nothing here may use the page.
import {
  chance,
  clamp,
  cloudy,
  colours,
  dice,
  grain,
  heaped,
  leafy,
  mix,
  noise,
  plate,
  roomBeside,
  shade,
  wheelIn,
} from './pixel-paint.js';
import { whalePicture } from './whale.js';

// ---------------- colours ----------------
// each from dark to light
export const SKY = colours('#9a7cd9 #a98ee2 #b9a1ea #cab5f0 #dac9f5 #ead9f6 #f7e4f0 #ffebe3 #fff3da');
const FARCLOUD = colours('#b39de2 #c3aeea #d3c1f1 #e3d3f6 #f2dff4 #fde9e9 #fff4e6');
const CLOUD = colours('#8169c5 #957dd1 #aa93dd #bfa9e8 #d4bff1 #e8d2f5 #f8e0ec #fff0e0');
export const NEAR = colours('#694eb2 #7c62c1 #9178cf #a78fdc #bea7e8 #d5bff1 #ebd2f1 #fee5e2');
const GRASS = colours('#3d7c86 #4f9690 #69b199 #8ecba5 #bbe2b6 #e6f6cf');
const LUSH = colours('#2f6475 #3f7d84 #54998f #78b79b #a8d6a9 #dcf2c0');
const ROCK = colours('#5b4790 #6f5aa4 #8872b8 #a48fcc #c3b0de #e6d4ec #fdeee6');
const BLOOM = colours('#8a4fb8 #a86bcd #c48bdd #deb0ea #f3d2f2 #ffeef4');
export const CREAM = colours('#a894c6 #c9b6d8 #e6d5e4 #f9ebe6 #fffaf0');
const ROOF = colours('#a8476b #cb5f72 #e97f76 #fba287 #ffc7a2');
export const WOOD = colours('#5e4273 #7d5a86 #a17b9a #c5a2b0');
export const WATER = colours('#a9a4ea #c7c6f6 #e4e6fd #ffffff');
const GLOW = [255, 226, 140];
const SUN = [255, 250, 226];
const LAND = 1;

// ---------------- where things are ----------------

/**
 * Where things are, on a picture w by h dots.
 *   line       the clouds' horizon
 *   rows       the rows of the sea of clouds, from far off to close by: how far below the line its feet are, how wide and
 *              how tall its clouds are, their shades, and how fast it drifts (dots a second)
 *   islands    each: its middle, the row of its top, how far it reaches to the sides and down, its own noise, how much
 *              of the morning is before it, and after which row of clouds it comes
 *   across     how many dots wide the strips of cloud are, before they come round again
 *   mother, calf   how long each is, and where its middle is
 *   leap       how long the two are in their leap, much closer by; and `foam`, the row where they break through the clouds
 *   rabbits    are they there, on their grass?
 * wheel: where the letter wheel is, in dots ([column, row, half its width, px to a dot]): the mother's face is above it.
 * look: what's different, for another view of it.
 */
export function whaleView(w, h, wheel = wheelIn(w, h), look = {}) {
  const wide = wheel[0] > w * 0.53;
  const line = Math.round(h * (wide ? 0.6 : 0.565));
  const size = wide ? h / 267 : Math.min(w / 138, h / 270);
  /** An island: places in parts of the window, sizes in dots on a phone. */
  const isle = (cx, top, half, deep, own, hazy, after) => ({
    cx: w * cx,
    top: Math.round(h * top),
    half: half * size,
    deep: deep * size,
    own,
    hazy,
    after,
  });
  return {
    w,
    h,
    wide,
    line,
    size,
    across: wide ? 800 : Math.max(400, Math.round(w * 1.5)),
    sun: wide ? [w * 0.91, line - 9] : [w * 0.84, line - 12],
    rows: (wide
      ? [
          [2, 30, 9, FARCLOUD, 0.25],
          [10, 46, 15, FARCLOUD, 0.4],
          [22, 74, 25, CLOUD, 0.7],
          [40, 104, 36, CLOUD, 1.1],
          [64, 140, 47, NEAR, 1.7],
          [98, 180, 58, NEAR, 2.5],
          [130, 190, 62, NEAR, 3.4],
        ]
      : [
          [2, 26, 8, FARCLOUD, 0.25],
          [11, 40, 15, FARCLOUD, 0.4],
          [25, 60, 25, CLOUD, 0.7],
          [45, 84, 38, CLOUD, 1.1],
          [73, 108, 50, NEAR, 1.7],
          [106, 130, 62, NEAR, 2.5],
          [142, 150, 66, NEAR, 3.4],
        ]
    )
      // (those numbers are for a phone: `size` makes them fit this window)
      .map(([down, long, tall, list, speed]) => ({
        base: line + Math.max(1, Math.round(down * size)),
        long: long * size,
        tall: tall * size,
        list,
        speed,
      })),
    // the windmill's, the cottage's and the one with trees
    islands: wide
      ? [
          isle(0.553, 0.655, 30, 38, 71, 0, 4),
          isle(0.13, 0.47, 40, 46, 81, 0.16, 1),
          isle(0.968, 0.56, 24, 30, 91, 0.1, 2),
        ]
      : [
          isle(0.86, 0.385, 30, 36, 71, 0, 2),
          isle(0.07, 0.31, 24, 30, 81, 0.14, 1),
          isle(0.94, 0.735, 19, 26, 91, 0, 4),
        ],
    mother: wide
      ? { long: Math.round(150 * size), x: w * 0.765, y: h * 0.235 }
      : {
          long: Math.round(108 * size),
          x: w * 0.555,
          y: Math.max(h * 0.572, roomBeside(wheel, h).end + 13 * size),
        },
    calf: wide
      ? { long: Math.round(62 * size), x: w * 0.54, y: h * 0.425 }
      : { long: Math.round(48 * size), x: w * 0.3, y: h * 0.445 },
    leap: (wide ? [225, 96] : [138, 62]).map((long) => Math.round(long * size)),
    foam: line + (wide ? 44 : 40) * size,
    // (two or three far off: how long, and where at first)
    far: wide
      ? [
          [34, 0.3, 0.43],
          [20, 0.255, 0.49],
          [26, 0.72, 0.5],
        ].map(([long, x, y]) => ({ long: Math.round(long * size), x: w * x, y: h * y }))
      : [
          [30, 0.5, 0.36],
          [18, 0.33, 0.395],
        ].map(([long, x, y]) => ({ long: Math.round(long * size), x: w * x, y: h * y })),
    rabbits: true,
    ...look,
  };
}

// ---------------- the sky ----------------

/** The sky's colour at a dot: violet above, peach round the sun. */
function skyAt(v, i, j) {
  const [sx, sy] = v.sun;
  const down = clamp(j / v.line);
  const near = clamp(1 - Math.hypot((i - sx) / (v.w * (v.wide ? 0.5 : 0.9)), (j - sy) / (v.line * 0.75)));
  return shade(SKY, down ** 1.25 * 0.74 + near * 0.34, i, j, 1);
}
/** Paint the sky, the sun, and the moon that's still up. */
function sky(s, v) {
  const [sx, sy] = v.sun;
  const q = Math.max(1, Math.round(8 * v.size));
  for (let j = 0; j < v.h; j++)
    for (let i = 0; i < v.w; i++) {
      const far = Math.hypot(i - sx, j - sy);
      s.put(i, j, 1e6, 0, far < q ? SUN : far < q * 1.5 ? mix(skyAt(v, i, j), SUN, 0.5) : skyAt(v, i, j));
    }
  // a thin moon
  const [mx, my, m] = v.wide
    ? [v.w * 0.62, v.h * 0.2, Math.max(1, Math.round(7 * v.size))]
    : [v.w * 0.24, v.h * 0.175, Math.max(1, Math.round(7 * v.size))];
  for (let j = -m; j <= m; j++)
    for (let i = -m; i <= m; i++)
      if (Math.hypot(i, j) < m && Math.hypot(i + m * 0.5, j + m * 0.34) > m * 0.98)
        s.put(
          Math.round(mx) + i,
          Math.round(my) + j,
          9e5,
          0,
          mix(skyAt(v, mx + i, my + j), [255, 252, 244], 0.8)
        );
}

// ---------------- clouds ----------------

/**
 * A row of the sea of clouds as a strip `across` dots wide, that comes round again: { w, h, dots, top }, top: the row of the
 * window that its first row of dots is on. Their tops are in the sun, and it gets darker down between them. Below their
 * feet it's nothing but cloud, `more` dots of it: as far as the next row.
 */
function cloudRow({ base, long, tall, list }, across, n, more) {
  const seed = 31 + n * 7;
  const r = dice(seed);
  if (n < 2) return lowStrip(base, tall, list, across, r, more);
  /** Cloudy noise that joins up where the strip comes round again. */
  const mist = (i, j) => {
    const f = clamp((i - across + 60) / 60);
    const own = cloudy(i / 14, j / 6, seed);
    return f ? own * (1 - f) + cloudy((i - across) / 14, j / 6, seed) * f : own;
  };
  const own = Math.ceil(tall * 1.8);
  const many = Math.max(4, Math.round(across / (long * 0.44)));
  // (heaps of cloud side by side, no two alike)
  const clouds = Array.from({ length: many }, (_, i) => {
    const wide = long * (0.7 + r() * 0.65);
    return {
      x: ((i + (r() - 0.5) * 0.6) / many) * across,
      base: own - 1,
      wide,
      tall: tall * (0.55 + r() * 0.55) * (0.6 + (wide / long) * 0.4),
    };
  });
  const heap = heaped(own, clouds, list, seed, 0, across);
  const shades = new Map(list.map((c, i) => [c.join(), i]));
  const h = own + more;
  const dots = new Uint8ClampedArray(across * h * 4);
  // (the sun is on the right here, and heaped() has it on the left: so it's turned round)
  const from = (i, j) => (j * across + across - 1 - i) * 4;
  // (the first dot of cloud in each column)
  const tops = Array.from({ length: across }, (_, i) => {
    let j = 0;
    while (j < own - 1 && !heap.dots[from(i, j) + 3]) j++;
    return j;
  });
  const reach = Math.round(long * 0.1);
  const valley = n < 2 ? 2 : 3.3; // (by how many shades it gets darker)
  for (let i = 0; i < across; i++) {
    // where the cloud begins here: as smooth as the heaps, not the puffs on them
    let sum = 0;
    for (let k = -reach; k <= reach; k++) sum += tops[(i + k + across) % across];
    const top = Math.min(tops[i], sum / (reach * 2 + 1));
    for (let j = tops[i]; j < h; j++) {
      const k = from(i, j);
      const solid = j < own && heap.dots[k + 3];
      const shadeOf = solid
        ? shades.get(`${heap.dots[k]},${heap.dots[k + 1]},${heap.dots[k + 2]}`)
        : 3 + (mist(i, j) - 0.5) * 3;
      const down = clamp((j - top) / (tall * 1.15)) ** 1.15;
      const c =
        list[clamp(Math.round(shadeOf - down * valley + (grain(i, j) - 0.5) * 0.9), 0, list.length - 1)];
      dots.set(c, (j * across + i) * 4);
      dots[(j * across + i) * 4 + 3] = 255;
    }
  }
  return { w: across, h, dots, top: base - own };
}
/** The same for a row that's far off, along the horizon: nothing but round tops, close together. */
function lowStrip(base, tall, list, across, r, more) {
  const own = Math.ceil(tall * 1.3);
  const up = new Float32Array(across).fill(1);
  const light = new Float32Array(across);
  for (let x = 0; x < across; x += tall * (0.25 + r() * 0.5)) {
    const q = tall * (0.3 + r() ** 2 * 0.75);
    for (let i = Math.ceil(x - q); i <= x + q; i++) {
      const a = (i - x) / q;
      const top = Math.sqrt(1 - a * a) * q * 0.95 + r() * 0.2;
      const k = (i + across) % across;
      if (top <= up[k]) continue;
      up[k] = top;
      light[k] = a;
    }
  }
  const h = own + more;
  const dots = new Uint8ClampedArray(across * h * 4);
  for (let i = 0; i < across; i++)
    for (let j = Math.round(own - up[i]); j < h; j++) {
      const down = (j - own + up[i]) / tall;
      const c = shade(list, 0.9 + light[i] * 0.14 - down * 0.62, i & 3, j, 1);
      dots.set(c, (j * across + i) * 4);
      dots[(j * across + i) * 4 + 3] = 255;
    }
  return { w: across, h, dots, top: base - own };
}
/** The clouds that are on their own up in the sky, in two layers that drift: [the strip, how fast, where it begins] each. */
function lonely(v) {
  const { w, h, size: q, line, across } = v;
  /** A strip of them: each [where its middle is, the row of its foot (parts of the window), how wide, how tall], and more of the same further on. */
  const layer = (list, shades, seed) => {
    const all = [];
    const turns = Math.max(1, Math.floor(across / (w * 1.3))); // (how often, before it comes round)
    for (let n = 0; n < turns; n++)
      for (const [x, y, wide, tall] of list)
        all.push({
          x: across - 1 - ((n * across) / turns + x * w),
          base: y * h,
          wide: wide * q,
          tall: tall * q,
          whole: tall * q < 25,
        });
    const heap = heaped(line, all, shades, seed, 0.3, across);
    const dots = new Uint8ClampedArray(heap.dots.length);
    for (let j = 0, k = 0; j < line; j++)
      for (let i = 0; i < across; i++, k += 4)
        for (let n = 0; n < 4; n++) dots[k + n] = heap.dots[(j * across + across - 1 - i) * 4 + n];
    return { w: across, h: line, dots, top: 0 };
  };
  return v.wide
    ? [
        layer(
          [
            [0.1, 0.3, 74, 26],
            [0.36, 0.2, 58, 18],
            [0.93, 0.13, 70, 20],
          ],
          FARCLOUD,
          51
        ),
        layer(
          [
            [0.47, 0.5, 96, 32],
            [0.02, 0.56, 110, 38],
          ],
          CLOUD,
          61
        ),
      ]
    : [
        layer(
          [
            [0.86, 0.13, 62, 20],
            [0.3, 0.27, 54, 17],
          ],
          FARCLOUD,
          51
        ),
        layer(
          [
            [0.98, 0.43, 64, 24],
            [0.02, 0.48, 52, 20],
          ],
          CLOUD,
          61
        ),
      ];
}

// ---------------- islands ----------------

/** What makes an island's things paler with the morning before it: through(colour). */
export const hazeOf =
  ({ hazy }) =>
  /** A colour, through it. */
  (c) =>
    hazy ? mix(c, SKY[6], hazy) : c;
/** The row that the grass of an island is on, x dots from the left. */
export const groundOf = ({ cx, top, half, own }, x) => {
  const f = clamp(Math.abs(x - cx) / half);
  return Math.round(top + f * f * f * half * 0.16 + (noise(x / 7, 1, own) - 0.5) * 2.4);
};
/** A spot on an island: f from -1 (its left end) to 1. */
export const spotOn = (isle, f) => [isle.cx + f * isle.half, groundOf(isle, isle.cx + f * isle.half) + 1];

/** An island that hangs in the air (see `islands` in whaleView). */
function island(s, isle) {
  const { cx, half, deep, own } = isle;
  const z = 9;
  const through = hazeOf(isle);
  for (let i = Math.floor(cx - half); i <= Math.ceil(cx + half); i++) {
    const f = (i - cx) / half;
    const y0 = groundOf(isle, i);
    // its underside: points of rock that hang down, longest in the middle
    const body = (1 - Math.abs(f) ** 1.7) ** 0.9;
    const teeth = 0.5 + 0.5 * noise(i / (half * 0.16), 2, own) + 0.22 * (noise(i / 2.4, 3, own) - 0.5);
    const y1 = y0 + Math.max(2, deep * body * teeth);
    const sod = 2 + noise(i / 2.1, 4, own) * half * 0.09 + noise(i / 9, 5, own) * 2; // how far the grass hangs over the edge
    for (let j = y0; j <= y1; j++) {
      const down = (j - y0) / deep;
      if (j - y0 < sod) {
        const v = 0.62 + f * 0.2 - ((j - y0) / sod) * 0.42 + (noise(i / 1.5, j / 1.3, own + 1) - 0.5) * 0.4;
        s.put(i, j, z, LAND, through(shade(GRASS, v, i, j, 0.7)));
        continue;
      }
      // rock: the sun on its right, in layers that lie a little aslant
      const layer = (j - y0 + i * 0.16 + noise(i / 9, j / 9, own + 2) * 5) / (half * 0.15 + 2);
      const crack = layer % 1 < 0.2 ? 0.2 : 0;
      const lump = (noise(i / (half * 0.12 + 1.4), j / (half * 0.15 + 1.6), own + 3) - 0.5) * 0.75;
      const v = 0.5 + f * 0.28 + lump - crack - down * 0.24 - (j - y0 < sod + 2 ? 0.2 : 0);
      s.put(i, j, z, LAND, through(shade(ROCK, v, i, j, 0.7)));
    }
  }
}
/** A list of shades with the haze before them. */
const hazyList = (list, through) => list.map(through);

/** A tree in flower on the spot (x, y), `tall` dots high. */
function tree(s, x, y, tall, z, own, through, list = BLOOM) {
  const q = tall * 0.34;
  for (let j = 0; j < tall * 0.55; j++)
    for (let i = 0; i < Math.max(1, Math.round(tall * 0.08)); i++)
      s.put(Math.round(x) + i, Math.round(y) - j, z, LAND, through(WOOD[i ? 2 : 1]));
  // (the clumps are made with the light on their left: so they're mirrored round the trunk by where they are)
  for (const [n, [dx, dy, size]] of [
    [-0.7, -0.52, 0.72],
    [0.66, -0.56, 0.74],
    [-0.1, -0.5, 0.8],
    [0.12, -0.86, 0.86],
  ].entries())
    leafy(
      s,
      x + dx * q,
      y + dy * tall,
      q * size,
      q * size * 0.84,
      z - 0.1 - n * 0.01,
      LAND,
      [hazyList(list, through)],
      own + n,
      { dim: -0.06 - dx * 0.1 }
    );
}

/** A windmill standing at (x, y), its tower `tall` dots high. (Its sails are put on as they turn: js/backgrounds-sky-whales.js.) */
function mill(s, x, y, tall, z, through) {
  const [x0, y0] = [Math.round(x), Math.round(y)];
  for (let j = 0; j <= tall; j++) {
    const half = tall * (0.235 - (j / tall) * 0.085);
    for (let i = Math.round(-half); i <= Math.round(half); i++) {
      const f = i / half;
      let c = shade(CREAM, 0.5 + f * 0.4 + (chance(i, j, 9) - 0.5) * 0.08, x0 + i, y0 - j, 0.7);
      if (Math.abs(j - tall * 0.52) < 1.1 && Math.abs(f + 0.05) < 0.3) c = GLOW; // a window with a lamp in it
      if (j < tall * 0.26 && Math.abs(f) < 0.3) c = WOOD[j < tall * 0.24 ? 1 : 2]; // the door
      if (Math.abs(j - tall * 0.36) < 0.6) c = WOOD[2]; // the gallery round it
      s.put(x0 + i, y0 - j, z, LAND, through(c));
    }
  }
  for (const i of [-1, 1])
    for (let n = 0; n < tall * 0.07 + 1; n++)
      s.put(
        x0 + i * Math.round(tall * 0.22 + 1),
        y0 - Math.round(tall * 0.36) - n,
        z,
        LAND,
        through(WOOD[1])
      );
  // its cap
  const q = tall * 0.2;
  for (let j = 0; j <= q * 1.15; j++)
    for (let i = Math.round(-q); i <= q; i++) {
      if ((i / q) ** 2 + (j / (q * 1.15)) ** 2 > 1.02) continue;
      s.put(
        x0 + i,
        y0 - Math.round(tall) - 1 - j,
        z,
        LAND,
        through(shade(ROOF, 0.45 + (i / q) * 0.34 + (j / q) * 0.12, x0 + i, y0 - j, 0.6))
      );
    }
}

/** A cottage standing at (x, y): `wide` dots wide, with a steep roof and a lamp in its window. */
function cottage(s, x, y, wide, z, through) {
  const [x0, y0] = [Math.round(x - wide / 2), Math.round(y)];
  const [wall, roof] = [Math.round(wide * 0.44), Math.round(wide * 0.52)];
  for (let j = 0; j < wall; j++)
    for (let i = 0; i < wide; i++) {
      const f = i / wide;
      let c = shade(CREAM, 0.55 + f * 0.35, x0 + i, y0 - j, 0.6);
      if (j > wall * 0.3 && j < wall * 0.8 && f > 0.6 && f < 0.82) c = GLOW;
      if (j < wall * 0.72 && f > 0.2 && f < 0.42) c = WOOD[1];
      s.put(x0 + i, y0 - j, z, LAND, through(c));
    }
  for (let j = 0; j < roof; j++) {
    const half = (wide / 2 + 1.5) * (1 - j / (roof * 1.12));
    for (let i = Math.round(-half); i <= half; i++)
      s.put(
        Math.round(x + i),
        y0 - wall - j,
        z - 0.1,
        LAND,
        through(shade(ROOF, 0.42 + (i / half) * 0.3 + (j % 3 === 0 ? -0.16 : 0.06), x0 + i, j, 0.5))
      );
  }
  // its chimney
  const [cx, cy] = chimneyOf(x, y, wide);
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 2; i++) s.put(cx + i, cy + 3 - j, z, LAND, through(CREAM[i ? 3 : 1]));
}
/** Where the smoke comes out of the chimney of a cottage at (x, y), `wide` dots wide: [column, row]. */
export const chimneyOf = (x, y, wide) => [
  Math.round(x + wide * 0.22),
  Math.round(y) - Math.round(wide * 0.44) - Math.round(Math.round(wide * 0.52) * 0.5) - 3,
];

// ---------------- the grass in the corner ----------------

/** The row where the grass begins in a column, in the corner where the rabbits sit. */
export const edgeOf = (v) =>
  v.wide
    ? (i) =>
        v.h * 0.895 + ((v.w - i) / v.w) ** 1.7 * v.h * 1.5 - 6 * v.size + (noise(i / 13, 2, 61) - 0.5) * 4
    : (i) => v.h * 0.728 + (i / v.w) ** 1.9 * v.h * 0.72 + (noise(i / 11, 2, 61) - 0.5) * 4;
/** That grass, with flowers in it. */
function ledge(s, v) {
  const r = dice(19);
  const edge = edgeOf(v);
  for (let i = 0; i < v.w; i++) {
    const y0 = Math.round(edge(i));
    for (let j = y0; j < v.h; j++) {
      const down = j - y0;
      const blade = noise(i / 1.1, j / 4.2 + i * 0.3, 62);
      const v0 =
        0.66 - clamp(down / 60) * 0.42 + (blade - 0.5) * 0.55 + (cloudy(i / 17, j / 10, 63) - 0.5) * 0.3;
      s.put(i, j, 9, LAND, shade(LUSH, v0, i, j, 0.6));
    }
    // blades along its edge, bent by the wind
    if (chance(i, 1, 64) > 0.25) {
      const tall = 2 + Math.round(chance(i, 2, 64) * 6 * v.size);
      for (let n = 0; n < tall; n++)
        s.put(
          i - Math.round((n / tall) ** 2 * 2.4),
          y0 - n,
          8.9,
          LAND,
          LUSH[clamp(2 + Math.round((n / tall) * 2.6), 0, 5)]
        );
    }
  }
  // flowers
  const many = Math.round(v.w * (v.wide ? 0.34 : 0.5));
  for (let n = 0; n < many; n++) {
    const i = Math.round(v.wide ? v.w * (0.68 + r() * 0.32) : v.w * r() ** 1.4 * 0.8);
    const y = edge(i) + 2 + r() ** 1.5 * (v.h - edge(i));
    if (y > v.h - 1) continue;
    const list = [BLOOM, BLOOM, ROOF, CREAM][Math.floor(r() * 4)];
    const near = y > v.h * 0.86 ? 1 : 0;
    const j = Math.round(y);
    for (const [dx, dy, c] of [
      [0, -1, 4],
      [-1, 0, 3],
      [1, 0, 4],
      [0, 1, 2],
      ...(near ? [[-1, -1, 4], [1, -1, 4], [-1, 1, 2], [1, 1, 3]] : []), // prettier-ignore
    ])
      s.put(i + dx, j + dy, 8.5, LAND, list[c]);
    s.put(i, j, 8.4, LAND, GLOW);
  }
}

// ---------------- the whales ----------------

const FROM_RIGHT = [0.5, 0.74, 0.42]; // (where they have their light from)
export const STROKE = 24; // how many pictures a stroke of a whale's tail has
/** Pictures of a whale `long` dots long, one for each of these moments (see whalePicture), cut to what's on them: { w, h, dots, list }, each of the list: where its dots begin, how wide and high it is, and where its corner is from the whale's middle. hazy: how much of the morning is before it. */
function poses(long, moments, hazy = 0) {
  const list = [];
  const parts = [];
  let at = 0;
  for (const moment of moments) {
    const { w, h, dots, mid } = whalePicture(long, { sun: FROM_RIGHT, ...moment });
    let [x0, y0, x1, y1] = [w, h, -1, -1];
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++)
        if (dots[(j * w + i) * 4 + 3]) {
          x0 = Math.min(x0, i);
          x1 = Math.max(x1, i);
          y0 = Math.min(y0, j);
          y1 = Math.max(y1, j);
        }
    const [cw, ch] = [x1 - x0 + 1, y1 - y0 + 1];
    const cut = new Uint8ClampedArray(cw * ch * 4);
    for (let j = 0; j < ch; j++)
      cut.set(dots.subarray(((y0 + j) * w + x0) * 4, ((y0 + j) * w + x0 + cw) * 4), j * cw * 4);
    list.push({ at, w: cw, h: ch, x: x0 - Math.round(mid[0]), y: y0 - Math.round(mid[1]) });
    if (hazy)
      for (let k = 0; k < cut.length; k += 4)
        if (cut[k + 3]) for (let n = 0; n < 3; n++) cut[k + n] += (SKY[5][n] - cut[k + n]) * hazy;
    parts.push(cut);
    at += cw * ch;
  }
  const dots = new Uint8ClampedArray(at * 4);
  parts.forEach((cut, n) => dots.set(cut, list[n].at * 4));
  return { w: at, h: 1, dots, list };
}
/** A whale that swims: a whole stroke of its tail. */
const swimming = (long, pose, many = STROKE, hazy = 0) =>
  poses(
    long,
    Array.from({ length: many }, (_, n) => ({ ...pose, stroke: n / many })),
    hazy
  );
/** How far a leaping whale's nose points up, `t` (0 to 1) of the way (radians). */
export const pitchAt = (t) => 1.18 * Math.cos(Math.PI * (0.06 + t * 0.9));
/** A whale that leaps, from one side to the other: nose up out of the clouds, over on its side, and nose down into them again. */
const leaping = (long, many, yaw) =>
  poses(
    long,
    // (moment by moment)
    Array.from({ length: many }, (_, n) => {
      const t = n / (many - 1);
      return {
        yaw,
        pitch: pitchAt(t),
        roll: 0.15 + 1.05 * Math.sin(Math.PI * Math.min(1, t * 1.15 + 0.08)),
        bend: 0.3 - t * 0.55,
        lift: 0.15 + 0.95 * Math.sin(Math.PI * clamp(t * 1.1)),
        stroke: 0.15 + t * 0.85,
        box: [1.42, 1.42, 0.71, 0.71],
      };
    })
  );
export const LEAPS = [30, 24]; // how many pictures the mother's leap has, and her calf's

// ---------------- all of it ----------------

/** What's on a plate, cut out: { w, h, dots, x, y }, its corner at (x, y). Where nothing was painted it's see-through. */
function cutOut(s) {
  const { dots } = s.pictures[0];
  let [x0, y0, x1, y1] = [s.w, s.h, -1, -1];
  for (let j = 0; j < s.h; j++)
    for (let i = 0; i < s.w; i++)
      if (dots[(j * s.w + i) * 4 + 3]) {
        x0 = Math.min(x0, i);
        x1 = Math.max(x1, i);
        y0 = Math.min(y0, j);
        y1 = Math.max(y1, j);
      }
  const [w, h] = [Math.max(1, x1 - x0 + 1), Math.max(1, y1 - y0 + 1)];
  const cut = new Uint8ClampedArray(w * h * 4);
  for (let j = 0; j < h; j++)
    cut.set(dots.subarray(((y0 + j) * s.w + x0) * 4, ((y0 + j) * s.w + x0 + w) * 4), j * w * 4);
  return { w, h, dots: cut, x: x0, y: y0 };
}

/**
 * Everything that Sky Whales is put together from, for a window of w by h dots, in this order: the sky; the two layers of
 * clouds in it; the rows of the sea of clouds (7); the islands (3); the grass; and the whales: the mother and her calf as
 * they swim, one far off, and the two as they leap.
 */
export function* whalePictures(w, h, wheel = wheelIn(w, h), look = {}) {
  const v = whaleView(w, h, wheel, look);
  const q = v.size;
  const s = plate(w, h);
  sky(s, v);
  yield { ...s.pictures[0], wheel };
  yield* lonely(v);
  for (const [n, row] of v.rows.entries())
    yield cloudRow(row, v.across, n, Math.max(4, (v.rows[n + 1]?.base ?? h + 40) - row.base));
  const [A, B, C] = v.islands;
  for (const [n, isle] of v.islands.entries()) {
    const one = plate(w, h);
    island(one, isle);
    const through = hazeOf(isle);
    /** A tree here: f: where it stands. */
    const grow = (f, tall, own) => tree(one, ...spotOn(isle, f), tall * q, 8, own, through);
    if (n === 0) {
      mill(one, ...spotOn(A, MILL(v)), 21 * q, 8, through);
      grow(-0.42, 15, 901);
      grow(-0.74, 10, 911);
      grow(0.72, 10, 921);
    } else if (n === 1) {
      cottage(one, ...spotOn(B, 0.1), Math.round(13 * q), 8, through);
      grow(-0.45, 14, 931);
      grow(0.62, 11, 941);
    } else {
      grow(-0.1, 17, 951);
      grow(0.5, 11, 961);
      grow(-0.6, 9, 971);
    }
    yield cutOut(one);
  }
  const grass = plate(w, h);
  if (v.rabbits) ledge(grass, v);
  yield cutOut(grass);
  yield swimming(v.mother.long, { yaw: 0.62, pitch: 0.11, roll: 0.3 });
  yield swimming(v.calf.long, { yaw: 0.6, pitch: 0.2, roll: 0.25 });
  yield swimming(v.far[0].long, { yaw: 0.3, pitch: 0.12, roll: 0.3 }, 12, 0.42);
  yield leaping(v.leap[0], LEAPS[0], 0.45);
  yield leaping(v.leap[1], LEAPS[1], 0.55);
}
/** Where the windmill stands on its island. */
export const MILL = (v) => (v.wide ? 0.12 : 0.22);
export const PARTS = 19; // how many pictures that makes
