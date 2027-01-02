/*! Sky Whales, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A violet morning above the clouds, in pixel art. A whale and her calf swim
// through the air, little islands hang there with a windmill, a cottage and
// waterfalls, the sea of clouds drifts by, and two rabbits watch from the
// grass. It's painted dot by dot, by a script, on small canvases.
//
// To use it in a project of your own, copy this file and sky-whales.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="sky-whales.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, whale } from './sky-whales.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = whale(240); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, whale, calf, leap, seaOfClouds,
// windmillIsland, cottageIsland, blossomIsland, rabbits, watching, moon,
// whaleTail, birds, cloud.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. (Put on a page, it's painted and then played: see <sky-whales-view> below.) */
export const background = (W, H) =>
  `<div class="sky-whales sky-whales-scene" style="width:${fx(W)}px;height:${fx(H)}px">${view('scene', W, H, clamp(Math.round(H / LINES), 2, 8))}</div>`;

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. Both whales dive
 * into the clouds, and burst out of them in a great leap, far bigger and close
 * by, while the clouds heave and a flock of birds flies up.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  return place.querySelector('sky-whales-view')?.celebrate() ?? false;
}

const WIN_MS = 4000;

/** Does the device, or the page, ask for less motion? */
const still = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches || !!document.querySelector('.reduce-motion');

// ---------------- one thing at a time ----------------

/** A whale, `size` px across, swimming on the spot: now and then she blows. Her own win: she dives, and leaps. */
export const whale = (size) => box(size, size, view('whale', size, size, clamp(Math.round(size / 84), 2, 8)));
/** Her calf, `size` px across. Its own win: it dives, and leaps. */
export const calf = (size) => box(size, size, view('calf', size, size, clamp(Math.round(size / 62), 2, 10)));
/** The two over the sea of clouds, filling a box of `w` x `h` px. Their own win: they leap out of it. */
export const leap = (w, h) => filling('leap', w, h);
/** The sea of clouds, filling a box of `w` x `h` px. Its own win: a wave runs through it, and birds fly up. */
export const seaOfClouds = (w, h) => filling('clouds', w, h);
/** An island in the air with a windmill, `size` px across. Its own win: a gust makes the sails spin. */
export const windmillIsland = (size) =>
  box(size, size, view('windmill', size, size, clamp(Math.round(size / 76), 2, 8)));
/** An island with a cottage, `size` px across. Its own win: somebody lights a big fire. */
export const cottageIsland = (size) =>
  box(size, size, view('cottage', size, size, clamp(Math.round(size / 62), 2, 10)));
/** An island with trees in flower, `size` px across. Its own win: the wind takes their petals. */
export const blossomIsland = (size) =>
  box(size, size, view('blossom', size, size, clamp(Math.round(size / 62), 2, 10)));
/** Two rabbits in scarves on an island of their own, `size` px across. Their own win: they hop for joy. */
export const rabbits = (size) =>
  box(size, size, view('rabbits', size, size, clamp(Math.round(size / 48), 2, 12)));
/** The rabbits who watch the whales go by, filling a box of `w` x `h` px. Their own win: the whales leap. */
export const watching = (w, h) => filling('watching', w, h);
/** A thin moon over the clouds, filling a box of `w` x `h` px. Its own win: the stars come out. */
export const moon = (w, h) => filling('moon', w, h);
/** A whale's tail over the clouds as she goes down, filling a box of `w` x `h` px. Its own win: it slaps down, and comes up again. */
export const whaleTail = (w, h) => filling('tail', w, h);
/** Birds who fly by over the clouds, filling a box of `w` x `h` px. Their own win: a great flock of them. */
export const birds = (w, h) => filling('birds', w, h);
/** A cloud, `size` px across. Its own win: it rains. */
export const cloud = (size) =>
  box(size, size, view('cloud', size, size, clamp(Math.round(size / 60), 2, 10)));

// ---------------- how they're drawn ----------------

// each from dark to light
const SKY = colours('#9a7cd9 #a98ee2 #b9a1ea #cab5f0 #dac9f5 #ead9f6 #f7e4f0 #ffebe3 #fff3da');

const FARCLOUD = colours('#b39de2 #c3aeea #d3c1f1 #e3d3f6 #f2dff4 #fde9e9 #fff4e6');

const CLOUD = colours('#8169c5 #957dd1 #aa93dd #bfa9e8 #d4bff1 #e8d2f5 #f8e0ec #fff0e0');

const NEAR = colours('#694eb2 #7c62c1 #9178cf #a78fdc #bea7e8 #d5bff1 #ebd2f1 #fee5e2');

const GRASS = colours('#3d7c86 #4f9690 #69b199 #8ecba5 #bbe2b6 #e6f6cf');

const LUSH = colours('#2f6475 #3f7d84 #54998f #78b79b #a8d6a9 #dcf2c0');

const ROCK = colours('#5b4790 #6f5aa4 #8872b8 #a48fcc #c3b0de #e6d4ec #fdeee6');

const BLOOM = colours('#8a4fb8 #a86bcd #c48bdd #deb0ea #f3d2f2 #ffeef4');

const CREAM = colours('#a894c6 #c9b6d8 #e6d5e4 #f9ebe6 #fffaf0');

const ROOF = colours('#a8476b #cb5f72 #e97f76 #fba287 #ffc7a2');

const WOOD = colours('#5e4273 #7d5a86 #a17b9a #c5a2b0');

const WATER = colours('#a9a4ea #c7c6f6 #e4e6fd #ffffff');

const GLOW = [255, 226, 140];

const SUN = [255, 250, 226];

const LAND = 1;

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
function whaleView(w, h, wheel = wheelIn(w, h), look = {}) {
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

/** What makes an island's things paler with the morning before it: through(colour). */
const hazeOf =
  ({ hazy }) =>
  /** A colour, through it. */
  (c) =>
    hazy ? mix(c, SKY[6], hazy) : c;

/** The row that the grass of an island is on, x dots from the left. */
const groundOf = ({ cx, top, half, own }, x) => {
  const f = clamp(Math.abs(x - cx) / half);
  return Math.round(top + f * f * f * half * 0.16 + (noise(x / 7, 1, own) - 0.5) * 2.4);
};

/** A spot on an island: f from -1 (its left end) to 1. */
const spotOn = (isle, f) => [isle.cx + f * isle.half, groundOf(isle, isle.cx + f * isle.half) + 1];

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

/** A windmill standing at (x, y), its tower `tall` dots high. (Its sails are put on as they turn.) */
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
const chimneyOf = (x, y, wide) => [
  Math.round(x + wide * 0.22),
  Math.round(y) - Math.round(wide * 0.44) - Math.round(Math.round(wide * 0.52) * 0.5) - 3,
];

/** The row where the grass begins in a column, in the corner where the rabbits sit. */
const edgeOf = (v) =>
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

const FROM_RIGHT = [0.5, 0.74, 0.42];

const STROKE = 24;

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
const pitchAt = (t) => 1.18 * Math.cos(Math.PI * (0.06 + t * 0.9));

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

const LEAPS = [30, 24];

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
function* whalePictures(w, h, wheel = wheelIn(w, h), look = {}) {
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
const MILL = (v) => (v.wide ? 0.12 : 0.22);

/** A colour ([red, green, blue]) as one number, as a picture's dots are kept here. */
function ink([r, g, b]) {
  return (255 << 24) | (b << 16) | (g << 8) | r;
}

/**
 * A sheet of w by h dots to put pieces on, each dot one number (see `ink`): { dots, show(ctx), put(i, j, c), lay(i, j, colour, a),
 * piece(pic, x, y), belt(pic, shift, heave) }.
 */
function table(w, h) {
  const paper = new ImageData(w, h);
  const dots = new Uint32Array(paper.data.buffer);
  const bytes = paper.data;
  return {
    dots,
    bytes,
    /** Put it on the canvas. */
    show: (ctx) => ctx.putImageData(paper, 0, 0),
    /** A dot. */
    put(i, j, c) {
      if (i >= 0 && j >= 0 && i < w && j < h) dots[j * w + i] = c;
    },
    /** A dot of a colour ([red, green, blue]) that lets some through: a: how much of it is there. */
    lay(i, j, colour, a) {
      if (i < 0 || j < 0 || i >= w || j >= h || a <= 0) return;
      const k = (j * w + i) * 4;
      for (let n = 0; n < 3; n++) bytes[k + n] += (colour[n] - bytes[k + n]) * a;
    },
    /** A piece with its corner at (x, y): { all: its dots as numbers, at: where they begin, w, h }. What's see-through in it stays as it was. */
    piece({ all, at = 0, w: pw, h: ph }, x, y) {
      const [i0, i1] = [Math.max(0, -x), Math.min(pw, w - x)];
      for (let j = Math.max(0, -y); j < ph && j + y < h; j++)
        for (let i = i0, from = at + j * pw + i0, to = (j + y) * w + x + i0; i < i1; i++, from++, to++)
          if (all[from]) dots[to] = all[from];
    },
    /** A strip that comes round again, `shift` dots along. heave: how many dots up it is in each column (left out: none). */
    belt({ all, w: across, h: tall, top, solid }, shift, heave) {
      const from = ((Math.floor(shift) % across) + across) % across;
      if (!heave) {
        for (let j = Math.max(solid, -top); j < tall && j + top < h; j++) {
          // (all of it is cloud here: copied in one go, or in two where it comes round)
          const one = Math.min(w, across - from);
          dots.set(all.subarray(j * across + from, j * across + from + one), (j + top) * w);
          if (one < w) dots.set(all.subarray(j * across, j * across + w - one), (j + top) * w + one);
        }
        for (let j = Math.max(0, -top); j < solid && j + top < h; j++)
          for (let i = 0, a = from, to = (j + top) * w; i < w; i++, to++) {
            const c = all[j * across + a];
            if (c) dots[to] = c;
            if (++a === across) a = 0;
          }
        return;
      }
      for (let i = 0, a = from; i < w; i++) {
        const up = top - heave[i];
        // (where it's lifted, what's under it goes on down to where it was)
        for (let j = Math.max(0, -up); j < tall + heave[i] && j + up < h; j++) {
          const c = all[Math.min(j, tall - 1) * across + a];
          if (c) dots[(j + up) * w + i] = c;
        }
        if (++a === across) a = 0;
      }
    },
  };
}

/** A painted picture with its dots as numbers, to put on a table. solid: from which row on nothing in it is see-through. */
function ready(pic) {
  const all = new Uint32Array(pic.dots.buffer, pic.dots.byteOffset, pic.dots.length / 4);
  let solid = pic.h;
  while (solid > 0 && all.subarray((solid - 1) * pic.w, solid * pic.w).every(Boolean)) solid--;
  return { ...pic, all, solid };
}

const SPAR = WOOD[1];

/** The sails of the windmill, turned this far (radians): their middle at (x, y), `long` dots each. */
function drawSails(on, x, y, long, wide, turn, through) {
  const [dark, pale, white] = [SPAR, CREAM[3], CREAM[4]].map((c) => ink(through(c)));
  for (let n = 0; n < 4; n++) {
    const [dx, dy] = [Math.cos(turn + (n * Math.PI) / 2), Math.sin(turn + (n * Math.PI) / 2)];
    for (const spar of [false, true])
      for (let t = 0; t <= long; t += 0.5)
        for (let u = spar ? 0 : 0.5; u <= (spar ? 0 : wide); u += 0.5) {
          if (!spar && t < long * 0.2) continue;
          on.put(
            Math.round(x + dx * t - dy * u),
            Math.round(y + dy * t + dx * u),
            spar ? dark : Math.round(t / 2.1) % 2 && u < wide - 0.5 ? pale : white
          );
        }
  }
  const hub = ink(through(WOOD[0]));
  for (let j = -1; j < 1; j++) for (let i = -1; i < 1; i++) on.put(x + i, y + j, hub);
}

/** Water that falls off an island's edge at (x, y), `long` dots down and `wide` across, and turns to mist. */
function drawFall(on, x, y, long, wide, t, through) {
  const list = WATER.map(through);
  const run = Math.floor(t * 17);
  for (let j = 0; j < long; j++) {
    const gone = clamp((j / long - 0.4) / 0.6);
    for (let i = 0; i < wide; i++) {
      // (each little length of it falls as one, in its own shade)
      const drop = (j - run + i * 5 + 4000) % 23;
      const c = list[clamp((drop < 3 ? 3 : drop < 9 ? 2 : drop < 16 ? 1 : 2) - (i === 0 ? 1 : 0), 0, 3)];
      on.lay(x + i, y + j, c, steps(1 - gone ** 1.5, x + i + run, y + j - run));
    }
  }
  // (and the mist it ends in)
  for (let n = 0; n < 7; n++) {
    const life = (t * 0.5 + n / 7) % 1;
    const a = Math.round(x + wide / 2 + Math.sin(n * 2.6) * (1 + life * 4));
    on.lay(a, y + Math.round(long * (0.72 + life * 0.35)), list[3], 0.7 * (1 - life));
  }
}

/** Smoke from a chimney whose top is at (x, y). */
function drawSmoke(on, x, y, t, through) {
  const c = through(CREAM[4]);
  for (let n = 0; n < 6; n++) {
    const life = (t * 0.17 + n / 6) % 1;
    const [cx, cy, q] = [
      x + 1 - life * 9 + Math.sin(t * 0.9 + n * 2) * life * 1.4,
      y - 2 - life * 17,
      0.8 + life * 1.9,
    ];
    for (let j = -3; j <= 3; j++)
      for (let i = -3; i <= 3; i++)
        if (Math.hypot(i, j) < q)
          on.lay(Math.round(cx) + i, Math.round(cy) + j, c, steps(0.95 - life * 0.95, i + n, j));
  }
}

// From behind, rows of dots: d, m and l are their fur, from dark to light, w the white of their tails, r and R a scarf.
const RABBIT = [
  '...ml....ml...',
  '..dml...dml...',
  '..dmml..dmml..',
  '..dmml..dmml..',
  '..dmml..dmml..',
  '...dml..dml...',
  '...dmm..dmm...',
  '...dmmmmmml...',
  '..dmmmmmmmml..',
  '..dmmmmmmmll..',
  '..dmmmmmmmll..',
  '...dmmmmmml...',
  '...rrRRRRR....',
  '..dmrrRRRmml..',
  '..dmmmmmmmml..',
  '.dmmmmmmmmmml.',
  '.dmmmmmmmmmll.',
  'dmmmmmwwwmmmll',
  'dmmmmwwwwwmmll',
  'dmmmmwwwwwmmml',
  'ddmmmmwwwmmmml',
  '.ddmmmmmmmmmm.',
  '..ddddmmmddd..',
];

// (a white one with a red scarf, and a brown one with a blue one)
const COATS = [
  {
    d: [166, 140, 196],
    m: [232, 218, 236],
    l: [255, 246, 238],
    w: [255, 255, 255],
    r: [203, 82, 104],
    R: [244, 128, 116],
  },
  {
    d: [120, 78, 118],
    m: [176, 122, 134],
    l: [224, 170, 156],
    w: [255, 248, 240],
    r: [96, 74, 170],
    R: [140, 116, 214],
  },
].map((coat) => Object.fromEntries(Object.entries(coat).map(([k, c]) => [k, ink(c)])));

/** One of them, its foot at (x, y). n: which; hop: how far up it is; it twitches an ear now and then, and its scarf flaps. */
function drawRabbit(on, x, y, n, t, hop) {
  const coat = COATS[n];
  const [left, foot] = [Math.round(x) - 7, Math.round(y) - Math.round(hop)];
  const beat = (t + n * 3.7) % 7.3;
  const ear = beat < 0.25 || (beat > 0.45 && beat < 0.65) ? 1 : 0; // (which one: each its own)
  const wag = (t + n * 2.1) % 5.9 < 0.8 ? Math.round(Math.sin(t * 22)) : 0;
  const top = foot - RABBIT.length + 1;
  /** A dot of it: this many to the right, and this many down. */
  const dot = (i, j, c) => on.put(left + i, top + j, coat[c]);
  // (line by line, with an ear that may have turned aside)
  RABBIT.forEach((line, j) => {
    for (let i = 0; i < 14; i++) {
      const c = line[i];
      if (c === '.') continue;
      const aside = j < 5 && ear && (n ? i > 6 : i < 6) ? (n ? 1 : -1) : 0;
      // (there's fur behind its tail, which is put on last, as it wags)
      dot(i + aside, j, c === 'w' ? 'm' : c);
      // (when it hops it's a row longer: its feet stay on the ground for a moment)
      if (hop > 1 && j > 20) dot(i, j + 1, c);
    }
  });
  RABBIT.forEach((line, j) => {
    for (let i = 0; i < 14; i++) if (line[i] === 'w') dot(i + wag, j, 'w');
  });
  for (let m = 0; m < 9; m++)
    for (let k = 0; k < 2; k++)
      on.put(
        left + 3 - m,
        foot - 10 + k - Math.round(Math.sin(m * 0.75 - t * 5.2) * (0.5 + m * 0.13) + m * 0.15),
        coat[m % 3 ? 'R' : 'r']
      );
}

/** How far down the two are in a win (0: where they swim, 1: deep in the clouds): they dive, and come up again at its end. */
const downAt = (win) =>
  win == null ? 0 : win < 0.62 ? eased(win / 0.62) : win < 3.02 ? 1 : 1 - eased(clamp((win - 3.02) / 0.93));

const LEAPING = [
  [0.6, 2.3],
  [0.95, 1.95],
];

/** Where each of the two is in its leap, for a moment of a win: 0 as it starts, deep in the clouds, to 1 as it's gone again (null: not now). */
const leapAt = (win, n) => {
  const t = (win - LEAPING[n][0]) / LEAPING[n][1];
  return t < 0 || t > 1 ? null : t;
};

/** The middle of a leaping whale, `t` of the way: [column, row]. At both ends all of it is under the clouds. */
function leapPath(v, t, n) {
  const from = v.foam + v.leap[n] * 0.5;
  const [x0, x1, top] = (
    v.wide
      ? [
          [0.36, 0.74, 0.3],
          [0.66, 0.9, 0.56],
        ]
      : [
          [0.3, 0.72, 0.36],
          [0.72, 0.98, 0.47],
        ]
  )[n];
  return [v.w * (x0 + (x1 - x0) * t), from - (from - top * v.h) * 4 * t * (1 - t)];
}

/** When a whale breaks through the clouds in a win, coming out (or going in again: back), and in which column: [seconds, column]. */
function breaksAt(v, n, back) {
  for (let t = back ? 0.5 : 0; t < 1; t += 0.005) {
    const [x, y] = leapPath(v, t, n);
    const [up, aside] = [Math.sin(pitchAt(t)), Math.cos(pitchAt(t))].map((part) => part * v.leap[n] * 0.47); // (to its nose)
    if (back ? y - up > v.foam : y - up < v.foam) return [LEAPING[n][0] + t * LEAPING[n][1], x + aside * 0.7];
  }
  return [9, 0];
}

/** The whale's breath: a plume of mist from the top of her head at (x, y), `age` seconds old. */
function drawBreath(on, x, y, age, size) {
  if (age < 0 || age > 2.7) return;
  const r = seeded(5);
  for (let n = 0; n < 40; n++) {
    const [side, fast, late] = [r() * 2 - 1, 0.5 + r() * 0.55, (n / 40) * 0.8];
    const t = age - late;
    if (t < 0 || t > 1.8) continue;
    // it shoots up, spreads like a bush, and drifts away behind her
    const up = 27 * fast * (1 - Math.exp(-t * 3.6)) - t * t * 2.2;
    const [cx, cy] = [x + (side * (0.5 + up * 0.32) - t * t * 4) * size, y - up * size];
    const q = (0.9 + Math.min(t, 0.9) * 2.6) * size;
    const a = Math.min(1, 1.9 - t * 1.05) * 0.95;
    for (let j = Math.floor(cy - q); j <= cy + q; j++)
      for (let i = Math.floor(cx - q); i <= cx + q; i++) {
        const [u, w] = [(i + 0.5 - cx) / q, (j + 0.5 - cy) / q];
        if (u * u + w * w < 1)
          on.lay(
            i,
            j,
            MIST[clamp(Math.round(1.6 + u * 0.9 - w * 1.3 + (grain(i & 3, j & 3) - 0.5) * 0.8), 0, 3)],
            steps(a, i, j)
          );
      }
  }
}

/** Puffs of cloud that are thrown up, each worked out beforehand: where it starts, how fast it goes, how big it is, and when. */
function burstsIn(v) {
  const r = seeded(33);
  const puffs = [];
  for (const [[when, x], strong, many] of [
    [breaksAt(v, 0), 1, 46],
    [breaksAt(v, 1), 0.6, 20],
    [breaksAt(v, 1, true), 0.62, 22],
    [breaksAt(v, 0, true), 1.1, 56],
  ])
    for (let n = 0; n < many; n++) {
      const a = (r() - 0.5) * 2;
      puffs.push({
        when: when - 0.04 + r() * 0.2,
        x: x + a * 17 * strong * v.size,
        y: v.foam + 6 * v.size + r() * 8,
        fast: [
          a * (26 + r() * 46) * strong * v.size,
          -(46 + r() * 88) * strong * (1 - Math.abs(a) * 0.35) * v.size,
        ],
        big: (1.6 + r() ** 2 * 6.4) * Math.sqrt(strong) * v.size,
        last: 0.95 + r() * 0.75,
        front: r() < 0.55,
      });
    }
  return puffs;
}

/** Those on the picture, this far into a win. front: the ones before the nearest clouds, or those behind them. */
function drawBursts(on, puffs, win, front) {
  for (const { when, x, y, fast, big, last, front: near } of puffs) {
    const t = win - when;
    if (near !== front || t < 0 || t > last) continue;
    const [cx, cy] = [x + fast[0] * t * (1 - t * 0.22), y + fast[1] * t + 74 * t * t];
    const q = big * Math.min(1, 0.45 + t * 3) * (1 - clamp((t - last * 0.45) / (last * 0.55)) ** 1.6);
    for (let j = Math.floor(cy - q); j <= cy + q; j++)
      for (let i = Math.floor(cx - q); i <= cx + q; i++) {
        const [a, b] = [(i + 0.5 - cx) / q, (j + 0.5 - cy) / q];
        const d = a * a + b * b;
        if (d > 1) continue;
        // (round, with the sun on their right)
        const n = 4.6 + a * 1.5 - b * 2.2 + Math.sqrt(1 - d) * 0.9 + (grain(i & 3, j & 3) - 0.5) * 0.9;
        on.put(i, j, PUFF[clamp(Math.round(n), 0, 7)]);
      }
  }
}

const PUFF = NEAR.map(ink);

const MIST = colours('#bda6ea #d9c8f6 #f6eefe #ffffff');

/** How far the clouds are lifted in each column, for a row of them: a wave that runs outwards from where the mother breaks through (`breaks`: when and where, twice). */
function heaveAt(v, win, heave, strong, breaks) {
  heave.fill(0);
  for (const [n, [when, x]] of breaks.entries()) {
    const high = 12 + n;
    const t = win - when;
    if (t < -0.3 || t > 1.7) continue;
    for (let i = 0; i < v.w; i++) {
      const far = Math.abs(i - x) / v.size;
      // first it bulges, then that runs off to both sides and dies down
      const wave =
        t < 0
          ? (1 + t / 0.3) * Math.exp(-((far / 22) ** 2))
          : Math.exp(-(((far - t * 96) / (20 + t * 18)) ** 2)) * Math.exp(-t * 1.5);
      heave[i] += wave * high * strong * v.size;
    }
  }
  for (let i = 0; i < v.w; i++) heave[i] = Math.round(heave[i]);
}

// Birds: rows of dots, wings up, level and down.
const BIRD = [
  ['x.....x', '.xx.xx.', '..xxx..', '...x...'],
  ['.......', 'xxx.xxx', '..xxx..', '...x...'],
  ['.......', '..xxx..', '.xxxxx.', 'x..x..x'],
];

/** The flock that flies up when the whale bursts out of the clouds: when that is, and in which column. */
function drawFlock(on, v, win, [when, x]) {
  const t = win - when;
  if (t < 0 || t > 3.1) return;
  const r = seeded(9);
  const left = clamp((3.1 - t) / 0.5); // (those that are still there at the end fade away)
  const [wing, body] = [
    [88, 64, 158],
    [122, 98, 190],
  ];
  for (let n = 0; n < (v.wide ? 22 : 13); n++) {
    const [a, late, high, beat] = [r() * 2 - 1, r() * 0.35, 0.7 + r() * 0.5, r() * 6];
    const s = t - late;
    if (s < 0) continue;
    const i = Math.round(x + a * (12 + s * (v.wide ? 74 : 34)) * v.size + Math.sin(s * 3 + beat) * 3);
    const j = Math.round(v.line + 30 * v.size - (s * 62 * high - s * s * 2.5) * v.size);
    if (j < -6) continue;
    const rows = BIRD[[0, 1, 2, 1][Math.floor(s * 11 + beat) & 3]];
    rows.forEach((row, y) => {
      for (let m = 0; m < 7; m++) if (row[m] === 'x') on.lay(i + m - 3, j + y, y > 1 ? body : wing, left);
    });
  }
}

const GOLD = [255, 226, 176];

const LIGHT = [255, 214, 190];

/** Glints that hang in the air in a win: four points of light, for a moment each. */
function drawGlints(on, v, win) {
  const r = seeded(71);
  for (let n = 0; n < (v.wide ? 46 : 26); n++) {
    const [x, y, when] = [r() * v.w, r() * v.h * 0.72, 0.85 + r() * 2.5];
    const a = swell(win, when, when + 0.18, when + 0.3, when + 0.62);
    if (!a) continue;
    const c = n % 3 ? [255, 255, 255] : GOLD;
    const [i, j] = [Math.round(x), Math.round(y - win * 4)];
    on.lay(i, j, c, a);
    const reach = n % 4 ? 1 : 2;
    for (let m = 1; m <= reach; m++) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) on.lay(i + dx * m, j + dy * m, c, a * (m > 1 ? 0.35 : 0.7)); // prettier-ignore
  }
}

/** Sky Whales from its painted pieces (whalePictures), w by h dots: returns draw(ctx, t, win). */
function whalesPlay(w, h, pieces, look = {}) {
  const v = whaleView(w, h, pieces[0].wheel, look);
  const q = v.size;
  const [sky, high, low, ...rest] = pieces.map(ready);
  const rows = rest.slice(0, v.rows.length);
  const [A, B, C, grass, mother, calf, other, leap, hop] = rest.slice(v.rows.length);
  const on = table(w, h);
  const edge = edgeOf(v);
  const puffs = burstsIn(v);
  const breaks = [breaksAt(v, 0), breaksAt(v, 0, true)];
  const heave = new Int16Array(w);
  const isles = [A, B, C].map((pic, n) => ({ pic, isle: v.islands[n], through: hazeOf(v.islands[n]) }));
  // the light of the sun in a win: how much of it each dot gets
  const warm = new Uint8Array(w * h);
  for (let j = 0, k = 0; j < h; j++)
    for (let i = 0; i < w; i++, k++)
      warm[k] = Math.round(
        255 *
          clamp(1 - Math.hypot((i - v.sun[0]) / (w * (v.wide ? 0.75 : 1.25)), (j - v.sun[1]) / (h * 0.62))) **
            1.4
      );

  /** An island with all that moves on it. */
  const drawIsle = (n, t, win) => {
    const { pic, isle, through } = isles[n];
    const bob = Math.round(Math.sin(t * 0.55 + n * 2.3) * 1.4);
    /** A spot on it, now. */
    const spot = (f) => {
      const [x, y] = spotOn(isle, f);
      return [Math.round(x), Math.round(y) + bob];
    };
    on.piece(pic, pic.x, pic.y + bob);
    if (n === 0) {
      drawFall(on, ...spot(-0.16), Math.round(46 * q), Math.max(2, Math.round(3 * q)), t, through);
      const tall = 21 * q;
      const [x, y] = spot(MILL(v));
      // (in a win the gust of it turns them faster)
      const gust = win == null ? 0 : win < 0.9 ? 0 : 5.5 * (1 - Math.exp(-(win - 0.9) * 1.2));
      drawSails(on, x, y - Math.round(tall * 1.07), tall * 0.92, tall * 0.15, 0.5 + t * 0.62 + gust, through);
    } else if (n === 1) {
      drawFall(on, ...spot(0.36), Math.round(38 * q), Math.max(1, Math.round(2 * q)), t, through);
      const [x, y] = spot(0.1);
      drawSmoke(on, ...chimneyOf(x, y, Math.round(13 * q)), t, through);
    }
  };
  /** A whale in one of its poses, its middle at (x, y). */
  const drawPose = (sheet, n, x, y) => {
    const one = sheet.list[n];
    on.piece(
      { all: sheet.all, at: one.at, w: one.w, h: one.h },
      Math.round(x) + one.x,
      Math.round(y) + one.y
    );
  };
  /** The two as they swim, `down` (0 to 1) into the clouds. */
  const drawPair = (t, down) => {
    const deep = down * (v.wide ? 190 : 95) * q;
    const [mx, my] = [v.mother.x + Math.sin(t * 0.21) * 4 * q, v.mother.y + Math.sin(t * 0.5) * 2 * q + deep];
    const [cx, cy] = [
      v.calf.x + Math.sin(t * 0.29 + 1) * 6 * q,
      v.calf.y + Math.sin(t * 0.7 + 2) * 2.6 * q + deep * 1.25,
    ];
    if (cy < h + 40) drawPose(calf, Math.floor(t * 7.4) % STROKE, cx, cy);
    if (my < h + 60) drawPose(mother, Math.floor(t * 4.6) % STROKE, mx, my);
    const age = (t % 13) - 4.5;
    if (!down) drawBreath(on, mx + v.mother.long * 0.2, my - v.mother.long * 0.13, age, q);
  };

  /** The rabbits on their grass: side by side, or one below the other on a phone, where the letter wheel leaves no more room beside it. */
  const drawRabbits = (t, win) => {
    on.piece(grass, grass.x, grass.y);
    const roomy = v.wide || w > h * 0.62;
    const [x1, x2] = v.wide ? [w * 0.868, w * 0.91] : roomy ? [11 * q, 28 * q] : [10 * q, 7 * q];
    /** How high rabbit n is off the ground: they hop for joy in a win, one after the other. */
    const jump = (n) =>
      win == null || win < 1 || win > 3.6
        ? 0
        : Math.abs(Math.sin((win - 1) * 5.4 + n * 1.5)) * 6 * Math.min(1, (3.6 - win) * 3, (win - 1) * 4);
    drawRabbit(on, x1, edge(x1) + (roomy ? 3 : 0), 1, t, jump(0));
    drawRabbit(on, x2, edge(x2) + (roomy ? 4 : 29 * q), 0, t, jump(1));
  };

  /** Put it all together for a moment. */
  return (ctx, t, win) => {
    on.dots.set(sky.all);
    on.belt(high, t * 0.5);
    for (const [n, { x, y, long }] of v.far.entries()) {
      // (they cross the sky, and come back from the other side)
      const across = w + long * 3;
      const i = ((((x + t * (1.1 + n * 0.25) + long * 1.5) % across) + across) % across) - long * 1.5;
      if (n !== 1 || long > 15)
        drawPose(other, Math.floor(t * 5 + n * 5) % 12, i, y + Math.sin(t * 0.4 + n) * 1.5);
    }
    const down = downAt(win);
    for (const [n, row] of rows.entries()) {
      if (n === 1) on.belt(low, t * 0.8);
      const moved = win != null && n > 2;
      if (moved) heaveAt(v, win, heave, 0.35 + (n - 3) * 0.25, breaks);
      on.belt(row, t * v.rows[n].speed, moved ? heave : undefined);
      v.islands.forEach((isle, m) => isle.after === n && drawIsle(m, t, win));
      if (n !== 4) continue;
      // the whales: in front of the far clouds, and behind the nearest
      if (down < 1) drawPair(t, down);
      if (win == null) continue;
      drawBursts(on, puffs, win, false);
      for (const [m, sheet] of [hop, leap].entries()) {
        const a = leapAt(win, 1 - m);
        if (a != null) drawPose(sheet, Math.round(a * (LEAPS[1 - m] - 1)), ...leapPath(v, a, 1 - m));
      }
    }
    if (win != null) {
      drawBursts(on, puffs, win, true);
      drawFlock(on, v, win, breaks[0]);
      const a = swell(win, 0.7, 1.5, 2.6, 3.9) * 0.3;
      for (let k = 0, j = 0; j < h; j++)
        for (let i = 0; i < w; i++, k++) {
          const s = warm[k] && steps((warm[k] / 255) * a, i, j);
          if (s) for (let n = 0; n < 3; n++) on.bytes[k * 4 + n] += (LIGHT[n] - on.bytes[k * 4 + n]) * s;
        }
      drawGlints(on, v, win);
    }
    if (v.rabbits) drawRabbits(t, win);
    on.show(ctx);
  };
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
const clamp = (v, low = 0, high = 1) => Math.max(low, Math.min(high, v));

/** Up from 0 to 1 between a and b, and down again between c and d. */
const swell = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));

/** Colours as [red, green, blue], from "#0a1b2c #..." */
function colours(list) {
  return list.split(' ').map((c) => [1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16)));
}

/** A colour between two: t of the way from a to b. */
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

// How much light a dot needs to go up a shade: in a fixed pattern of 4 by 4, so that shades run into
// each other in dots.
const PATTERN = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

/** That much, for the dot (i, j): 0 to 1. */
const grain = (i, j) => PATTERN[(j & 3) * 4 + (i & 3)];

/** One of a list of shades: v from 0 to 1. soft: how far they run into each other. */
function shade(list, v, i, j, soft = 1) {
  const last = list.length - 1;
  return list[clamp(Math.floor(clamp(v) * last + (grain(i, j) - 0.5) * soft * 0.8 + 0.5), 0, last)];
}

/** How strong something see-through is at a dot (a: 0 to 1): in seven even steps. */
const steps = (a, i, j) => Math.floor(clamp(a) * 7 + grain(i, j) * 0.8) / 7;

/** How far off a dot is, as a map has it: 1 to 255, finer nearby. */
const packed = (z) => clamp(Math.round(Math.sqrt(z / 110) * 255), 1, 255);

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

const DRIFT = 800;

/**
 * Heaped clouds as a picture DRIFT dots wide and h high, that comes round again: each of `clouds` is { x, base,
 * wide, tall }, its middle, the row of its flat underside, and its size in dots. list: their shades, from dark
 * to light. The sun is up on the left. (Where there's no cloud, nothing is.) split: how much smaller the heaps of
 * a big one are, for its size, and so how many more it has (0 to 0.6). across: another width than DRIFT. A small
 * cloud can be `whole`: of more heaps and with a smoother edge, as it would have gaps in it otherwise.
 */
function heaped(h, clouds, list, seed = 3, split = 0, across = DRIFT) {
  const dots = new Uint8ClampedArray(across * h * 4);
  const r = dice(seed);
  for (const { x, base, wide, tall, whole } of clouds) {
    // a cloud is a heap of balls: small ones along its foot, big ones above them, more on one side
    const balls = [];
    const fine = 1 - clamp((wide - 50) / 220) * split;
    const many = Math.round(((16 + wide / 5) / fine) * (whole ? 2 : 1));
    const ragged = whole ? 0.45 : 1;
    const peak = 0.3 + r() * 0.4;
    for (let n = 0; n < many; n++) {
      const low = split && n % 4 === 0; // (these stand along its foot, so that there's no gap in that)
      const at = low ? (n + r() * 4) / many : r();
      const room = Math.sin(
        Math.PI * clamp(at < peak ? (at / peak) * 0.5 : 0.5 + ((at - peak) / (1 - peak)) * 0.5)
      ); // how high it can be here
      const up = low ? 0 : r() ** 0.8 * room;
      const q =
        (0.1 + 0.13 * room * (1 - up * 0.45) + r() * 0.05) * Math.min(wide * 0.62, tall * 1.25) * fine;
      balls.push([
        x + (at - 0.5) * wide * 0.92,
        base - q * 0.35 - up * Math.max(0, tall - q * 1.3),
        q,
        r() * 6 - up * 9,
        40 + (n % 9),
      ]);
    }
    const [left, right] = [Math.floor(x - wide * 0.75), Math.ceil(x + wide * 0.75)];
    for (let i = left; i <= right; i++) {
      const near = balls.filter(([bx, , q]) => Math.abs(i - bx) < q + 3);
      if (!near.length) continue;
      for (let j = Math.max(0, Math.floor(base - tall * 1.25)); j < Math.min(h, base - 1.5); j++) {
        const rough =
          ((noise(i / 3.1, j / 2.6, 31) - 0.5) * 2.2 + (noise(i / 7, j / 6, 32) - 0.5) * 3) * ragged;
        let [front, light] = [-1e9, 0];
        for (const [bx, by, q, ahead, own] of near) {
          const [a, b] = [(i - bx) / q, (j - by) / q];
          const d = a * a + b * b;
          const edge = 1 - rough / q;
          if (edge <= 0 || d > edge * edge) continue;
          const c = Math.sqrt(Math.max(0, 1 - d));
          // (where two of them meet it would be a straight line, but for the noise)
          const depth = ahead + c * q + (noise(i / 5, j / 4.4, own) - 0.5) * q * 0.55;
          if (depth < front) continue;
          front = depth;
          light = 0.5 - a * 0.3 - b * 0.42 + c * 0.16;
        }
        if (front < -1e8 || j > base - 1.5 - noise(i / 6, 3, 33) * 3) continue;
        const low = (base - j) / tall; // its foot is in its own shade
        const v = light * 0.8 + 0.1 + clamp(low * 1.3) * 0.26 - 0.1 * clamp(0.35 - low) * 3;
        dots.set(
          [...shade(list, v, i & 3, j, 0.9), 255],
          (j * across + (((i % across) + across) % across)) * 4
        );
      }
    }
  }
  return { w: across, h, dots };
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

/** About where the letter wheel is on a picture of w by h dots, if nobody says (for trying a scene out): [column, row, half its width]. */
const wheelIn = (w, h) => (w > h * 1.15 ? [w * 0.772, h * 0.583, h * 0.262] : [w / 2, h * 0.787, w * 0.4]);

/**
 * Where there's room for a face in a tall window, however big a level's crossword is (tools/claude/room.py shows it). wheel: where the letter
 * wheel is, [column, row, half its width, px to a dot]; h: how many rows the window has. Gives { small: a short phone?, end: the row that the
 * crossword comes down to at most, low(off, half): the lowest row to stand on beside the wheel, clear of it, `off` to the side of its
 * middle, for something that reaches `half` towards it }.
 */
function roomBeside([, cy, q, px = 3], h) {
  const small = h * px <= 700; // (in a taller window there's a strip of 66 px between the crossword and the wheel; here it's 19)
  return {
    small,
    end: cy - q - (small ? 19 : 66) / px,
    /** How low something can stand beside the wheel: on its round edge, there. */
    low: (off, half) => cy - Math.sqrt(Math.max(0, q * q - Math.max(0, off - half) ** 2)),
  };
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

/**
 * Where the letter wheel is on a canvas that fills a window of W x H px, in its dots of `dot` px:
 * [column, row, half its width, px to a dot].
 */
function wheelOn(W, H, dot) {
  const [x, y, q] = letterSpot(W, H);
  return [(x - (W - Math.ceil(W / dot) * dot) / 2) / dot, y / dot, q / dot, dot];
}

// each from dark to light
const BACK = colours('#35246f #47348c #5a45a5 #7059bb #8a75cf #aa98e2 #d2c6f4');

const BELLY = colours('#8f7ccb #ab9adb #c8b9ea #e0d5f4 #f3ebfa #fffaf6');

const PLEAT = colours('#7d69bd #9482cd #ab9adb #c3b3e6 #d6c9ef #e6dcf6');

const EYE = [38, 24, 66];

/** A smooth line through points [x, y], the xs going up. */
function through(points) {
  const n = points.length;
  /** How steep it is at point i. */
  const slope = (i) => {
    const [a, b] = [points[Math.max(0, i - 1)], points[Math.min(n - 1, i + 1)]];
    return (b[1] - a[1]) / (b[0] - a[0]);
  };
  // (its height at x)
  return (x) => {
    if (x <= points[0][0]) return points[0][1];
    if (x >= points[n - 1][0]) return points[n - 1][1];
    let k = 0;
    while (points[k + 1][0] < x) k++;
    const [[x0, y0], [x1, y1]] = [points[k], points[k + 1]];
    const w = x1 - x0;
    const t = (x - x0) / w;
    const [t2, t3] = [t * t, t * t * t];
    return (
      (2 * t3 - 3 * t2 + 1) * y0 +
      (t3 - 2 * t2 + t) * w * slope(k) +
      (3 * t2 - 2 * t3) * y1 +
      (t3 - t2) * w * slope(k + 1)
    );
  };
}

// How far its body reaches from its middle line, all along it: up, down and to the sides.
// prettier-ignore
const UP = through([[-0.5, 0.013], [-0.42, 0.027], [-0.3, 0.057], [-0.15, 0.096], [0, 0.118], [0.15, 0.121], [0.28, 0.106], [0.38, 0.078], [0.46, 0.045], [0.5, 0.008]]);

// prettier-ignore
const DOWN = through([[-0.5, 0.013], [-0.42, 0.025], [-0.3, 0.05], [-0.15, 0.084], [0, 0.115], [0.12, 0.138], [0.24, 0.146], [0.35, 0.126], [0.44, 0.084], [0.5, 0.012]]);

// prettier-ignore
const ASIDE = through([[-0.5, 0.009], [-0.42, 0.018], [-0.3, 0.044], [-0.15, 0.088], [0, 0.126], [0.15, 0.141], [0.28, 0.133], [0.38, 0.104], [0.46, 0.062], [0.5, 0.012]]);

const BODY = 1;

const ARM = 2;

const TAIL = 3;

const TIP = -0.5;

// where along it the rings of its skin are: closer together at its ends, where it curves most
const RINGS = Array.from({ length: 47 }, (_, n) => {
  const t = n / 46;
  const x = -0.5 + t - Math.sin(t * Math.PI * 2) * 0.055;
  return [x, UP(x), DOWN(x), ASIDE(x)];
});

/**
 * How the whale holds itself. stroke: where its tail is in its stroke (0 to 1, and round again); bend: how far its back is
 * arched (more than 0: nose and tail up); lift: how far its two fins are lifted (radians). Gives wave(x), how far up its
 * middle line is, and sheets(): the points of its skin, part after part, each { what, rows, cols, at(a, b) } with a and b
 * from 0 to 1 over the part.
 */
function whalePose({ stroke = 0, lift = 0, bend = 0 } = {}) {
  const beat = stroke * Math.PI * 2;
  /** How far up its middle line is, all along it: the wave runs back through it, and grows towards its tail. */
  const wave = (x) => {
    const back = clamp((0.32 - x) / 0.85);
    return (
      Math.sin(beat - back * 2.5) * 0.062 * back ** 1.6 - Math.sin(beat) * 0.006 + bend * (x * x * 1.1 - 0.05)
    );
  };
  const tailAt = wave(TIP);
  const tilt = Math.atan((wave(-0.42) - wave(-0.52)) / 0.1) + Math.cos(beat - 2.5) * 0.3; // (the flukes trail after the tail)
  const [ct, st] = [Math.cos(tilt), Math.sin(tilt)];
  const swing = 0.14 * Math.sin(beat + 0.8) + lift;
  /** One of its fins: long, bent back a little, with knobs along its front edge. side: 1 its left one, -1 its right. */
  const arm = (side) => {
    const down = -0.62 + swing; // (an angle: below its side)
    const axis = [-0.42, Math.sin(down) * 0.9, Math.cos(down) * 0.9 * side];
    const long = Math.hypot(...axis);
    const a = axis.map((v) => v / long);
    // (across it: as nearly along the whale as can be, and through it)
    const c0 = [1 - a[0] * a[0], -a[1] * a[0], -a[2] * a[0]];
    const m = Math.hypot(...c0);
    const c = c0.map((v) => v / m);
    const n = [a[1] * c[2] - a[2] * c[1], a[2] * c[0] - a[0] * c[2], a[0] * c[1] - a[1] * c[0]];
    const from = [0.17, -0.062 + wave(0.17), 0.1 * side];
    return {
      what: ARM,
      rows: 22,
      cols: 12,
      /** A point of it: u along it, and v round it. */
      at(u, v) {
        const on = -0.04 + u * 0.39;
        const q = Math.sqrt(Math.max(0, 1 - ((on - 0.155) / 0.195) ** 2));
        const turn = v * Math.PI * 2;
        const wide = (0.05 - clamp(on, 0, 0.3) * 0.05) * q;
        const front = Math.cos(turn) > 0 ? 1 + Math.sin(on * 74) * 0.14 : 1;
        const across = Math.cos(turn) * wide * front - Math.max(0, on) ** 2 * 0.95;
        const thick = Math.sin(turn) * 0.016 * q;
        return [0, 1, 2].map((k) => from[k] + a[k] * on + c[k] * across + n[k] * thick);
      },
    };
  };
  const body = {
    what: BODY,
    rows: RINGS.length,
    cols: 26,
    /** A point of it: u along it, and v round it, from the top down its left side. */
    at(u, v) {
      const [x, above, below, aside] = RINGS[Math.round(u * (RINGS.length - 1))];
      const turn = v * Math.PI * 2;
      const up = Math.cos(turn);
      return [x, wave(x) + up * (up > 0 ? above : below), Math.sin(turn) * aside];
    },
  };
  /** One of its flukes: swept back, and curved at its hind edge. side: as above. */
  const fluke = (side) => ({
    what: TAIL,
    rows: 16,
    cols: 12,
    /** A point of it: u outwards, and v round it. */
    at(u, v) {
      const out = u * 0.229;
      const q = Math.sqrt(Math.max(0, 1 - ((out - 0.085) / 0.145) ** 2));
      const turn = v * Math.PI * 2;
      const hind = -0.05 - out * 0.52 + out * out * 0.9; // (the middle of it there)
      const on = Math.max(hind + Math.cos(turn) * 0.064 * q, -0.1 - out * 0.95);
      const thick = Math.sin(turn) * 0.013 * q + out * out * 0.5;
      return [TIP + on * ct - thick * st, tailAt + on * st + thick * ct, out * side];
    },
  });
  /** The little fin on its back. */
  const fin = {
    what: BODY,
    rows: 9,
    cols: 12,
    /** A point of it: u up it, and v round it. */
    at(u, v) {
      const up = -1 + u * 2;
      const q = Math.sqrt(Math.max(0, 1 - up * up));
      const turn = v * Math.PI * 2;
      const y = up * 0.046;
      const x = -0.145 - (y - 0.01) * 0.8 + Math.cos(turn) * 0.062 * q;
      return [x, wave(x) + 0.098 + y, Math.sin(turn) * 0.014 * q];
    },
  };
  // (wave: how it's bent, along its length; sheets: its parts, in the order in which they're drawn)
  return { wave, sheets: () => [body, fin, fluke(1), fluke(-1), arm(1), arm(-1)] };
}

/** How the whale is turned: the window's right, up and towards-us, each in the whale's own directions, and turned(d), any direction. Roll first, then pitch, then yaw. */
function turning(yaw, pitch, roll) {
  const [cy, sy, cp, sp, cr, sr] = [yaw, pitch, roll].flatMap((v) => [Math.cos(v), Math.sin(v)]);
  /** A direction in the window's space, turned into the whale's. */
  const turned = ([a, b, c]) => {
    const [a1, c1] = [a * cy + c * sy, -a * sy + c * cy]; // (yaw, about the window's up)
    const [a2, b2] = [a1 * cp + b * sp, -a1 * sp + b * cp]; // (pitch)
    return [a2, b2 * cr - c1 * sr, b2 * sr + c1 * cr]; // (roll, about the whale's length)
  };
  return { R: turned([1, 0, 0]), U: turned([0, 1, 0]), T: turned([0, 0, 1]), turned };
}

/**
 * A whale's picture: { w, h, dots, mid: [column, row] of its middle }, its length `long` dots if it were seen from the
 * side. yaw: how far it's turned to us (radians; its nose comes nearer), pitch: how far its nose is up, roll: how far
 * it leans over to show its belly. sun: where the light comes from ([right, up, to us]). box: how wide and how high the
 * picture is, and where its middle is in it, in parts of the whale's length. The rest: how it holds itself (see whalePose).
 */
function whalePicture(
  long,
  {
    yaw = 0.5,
    pitch = 0.1,
    roll = 0.2,
    sun = [-0.55, 0.72, 0.42],
    box = [1.3, 0.84, 0.728, 0.37],
    ...moment
  } = {}
) {
  const pose = whalePose(moment);
  const [w, h] = [Math.ceil(long * box[0]), Math.ceil(long * box[1])];
  const dots = new Uint8ClampedArray(w * h * 4);
  const [mx, my] = [long * box[2], long * box[3]];
  const { R, U, T, turned } = turning(yaw, pitch, roll);
  const light = turned(sun.map((v) => v / Math.hypot(...sun)));
  /** How far one direction goes along another. */
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

  // what's nearest to us at each dot: how near, which part it is, where on the whale it is, and which way it faces
  const near = new Float32Array(w * h).fill(-1e9);
  const which = new Uint8Array(w * h);
  const skin = new Float32Array(w * h * 6);
  for (const { what, rows, cols, at } of pose.sheets()) {
    // its points, 9 numbers each: where it is on the whale, the way its skin faces there, and column, row and nearness
    const m = rows * cols;
    const pts = new Float32Array(m * 9);
    for (let a = 0, n = 0; a < rows; a++)
      for (let b = 0; b < cols; b++, n += 9) {
        const p = at(a / (rows - 1), b / cols);
        pts[n] = p[0];
        pts[n + 1] = p[1];
        pts[n + 2] = p[2];
        pts[n + 6] = mx + dot(p, R) * long;
        pts[n + 7] = my - dot(p, U) * long;
        pts[n + 8] = dot(p, T);
      }
    for (let a = 0, n = 0; a < rows; a++)
      for (let b = 0; b < cols; b++, n += 9) {
        // (square to the line along its sheet and the line round it, and outwards: away from the other side of its ring)
        const [p0, p1] = [(Math.max(0, a - 1) * cols + b) * 9, (Math.min(rows - 1, a + 1) * cols + b) * 9];
        const [q0, q1] = [(a * cols + ((b + cols - 1) % cols)) * 9, (a * cols + ((b + 1) % cols)) * 9];
        const over = (a * cols + ((b + (cols >> 1)) % cols)) * 9;
        const [e0, e1, e2] = [pts[p1] - pts[p0], pts[p1 + 1] - pts[p0 + 1], pts[p1 + 2] - pts[p0 + 2]];
        const [f0, f1, f2] = [pts[q1] - pts[q0], pts[q1 + 1] - pts[q0 + 1], pts[q1 + 2] - pts[q0 + 2]];
        const [x, y, z] = [e1 * f2 - e2 * f1, e2 * f0 - e0 * f2, e0 * f1 - e1 * f0];
        const out =
          (pts[n] - pts[over]) * x + (pts[n + 1] - pts[over + 1]) * y + (pts[n + 2] - pts[over + 2]) * z;
        const size = (Math.sqrt(x * x + y * y + z * z) || 1) * (out < 0 ? -1 : 1);
        pts[n + 3] = x / size;
        pts[n + 4] = y / size;
        pts[n + 5] = z / size;
      }
    /** Fill in the triangle between three of them. */
    const fill = (A, B, C) => {
      const x0 = pts[A + 6];
      const y0 = pts[A + 7];
      const [ax, ay, bx, by] = [pts[B + 6] - x0, pts[B + 7] - y0, pts[C + 6] - x0, pts[C + 7] - y0];
      const size = ax * by - bx * ay;
      if (Math.abs(size) < 1e-6) return;
      const i0 = Math.max(0, Math.ceil(x0 + Math.min(0, ax, bx) - 0.5));
      const i1 = Math.min(w - 1, Math.floor(x0 + Math.max(0, ax, bx) - 0.5));
      const j1 = Math.min(h - 1, Math.floor(y0 + Math.max(0, ay, by) - 0.5));
      for (let j = Math.max(0, Math.ceil(y0 + Math.min(0, ay, by) - 0.5)); j <= j1; j++)
        for (let i = i0; i <= i1; i++) {
          const [x, y] = [i + 0.5 - x0, j + 0.5 - y0];
          const b = (x * by - bx * y) / size;
          const c = (ax * y - x * ay) / size;
          const a = 1 - b - c;
          if (a < -1e-4 || b < -1e-4 || c < -1e-4) continue;
          const k = j * w + i;
          const z = pts[A + 8] * a + pts[B + 8] * b + pts[C + 8] * c;
          if (z <= near[k]) continue;
          near[k] = z;
          which[k] = what;
          for (let o = 0; o < 6; o++) skin[k * 6 + o] = pts[A + o] * a + pts[B + o] * b + pts[C + o] * c;
        }
    };
    for (let a = 0; a < rows - 1; a++)
      for (let b = 0; b < cols; b++) {
        const c = (b + 1) % cols;
        const [A, B, C, D] = [
          (a * cols + b) * 9,
          (a * cols + c) * 9,
          ((a + 1) * cols + b) * 9,
          ((a + 1) * cols + c) * 9,
        ];
        fill(A, B, C);
        fill(B, D, C);
      }
  }

  for (let k = 0; k < w * h; k++) {
    if (!which[k]) continue;
    const [x, y, z] = [skin[k * 6], skin[k * 6 + 1], skin[k * 6 + 2]];
    const size = Math.hypot(skin[k * 6 + 3], skin[k * 6 + 4], skin[k * 6 + 5]) || 1;
    const n = [skin[k * 6 + 3] / size, skin[k * 6 + 4] / size, skin[k * 6 + 5] / size];
    const rim = (1 - clamp(dot(n, T))) ** 2.2; // (its edge catches the light of the sky)
    let v = 0.3 + dot(n, light) * 0.5 + rim * 0.2;
    const u = y - pose.wave(x);
    let list = BACK;
    let soft = 0.75;
    const patch = (noise(x * 17 + 3, z * 21 + 9, 4) - 0.5) * 0.9;
    if (which[k] === BODY) {
      const low = u < 0 ? -u / DOWN(x) : -1;
      // its pale throat and belly, and a little of it under its tail
      const pale = x > -0.02 ? 0.24 + patch * 0.1 : 0.24 + clamp((-0.02 - x) / 0.3) * 0.6 + patch * 0.16;
      // its mouth: it runs back from its nose, and up a little at the corner: it smiles
      const mouth =
        -0.012 -
        0.052 * Math.sin(clamp((0.5 - x) / 0.235) * Math.PI * 0.62) +
        0.012 * eased(clamp((0.285 - x) / 0.03));
      if (low > pale && u < mouth) {
        list = BELLY;
        v += 0.22;
        // the folds of its throat (0: its side, a quarter turn: right below)
        const turn = Math.atan2(-u / DOWN(x), Math.abs(z) / ASIDE(x));
        if (x > -0.06 && x < 0.47 && turn > 0.24) {
          const fold = Math.abs((((turn - 0.1) / (long > 90 ? 0.165 : 0.3)) % 1) - 0.5) * 2;
          if (fold < 0.36) {
            list = PLEAT;
            soft = 0.25;
          }
        }
      } else if (x > 0.262 && x < 0.5 && Math.abs(u - mouth) < 0.0075) v -= 0.34;
      // the knobs on its snout
      if (
        u > mouth &&
        x > 0.3 &&
        chance(Math.floor(x * 46), Math.floor(Math.atan2(u, Math.abs(z)) * 9), 5) > 0.8
      )
        v += 0.14;
    } else if (which[k] === ARM) {
      // dark on top and white below, as far as the patches go
      if (n[1] < 0.08 + patch * 0.3) {
        list = BELLY;
        v += 0.2;
      }
    } else if (n[1] < -0.1 && Math.abs(z) > 0.03 + patch * 0.03) list = BELLY;
    const c = shade(list, v, k % w, Math.floor(k / w), soft);
    for (let o = 0; o < 3; o++) dots[k * 4 + o] = c[o];
    dots[k * 4 + 3] = 255;
  }

  // its eye: dark, with a light in it, on the side of its head that we see
  const [ex, ey] = [0.302, -0.012];
  const at = [ex, ey + pose.wave(ex), ASIDE(ex) * Math.sqrt(1 - (ey / DOWN(ex)) ** 2) * (T[2] > 0 ? 1 : -1)];
  const [ei, ej] = [Math.round(mx + long * dot(at, R)), Math.round(my - long * dot(at, U))];
  /** One dot of its eye, if the whale is there. */
  const spot = (i, j, c) => {
    const k = j * w + i;
    if (i >= 0 && j >= 0 && i < w && j < h && which[k]) dots.set(c, k * 4);
  };
  // (3 dots across on a big one, 2 on a calf, and just one far off; on a huge one more)
  const size = long > 84 ? Math.max(2, Math.round(long / 62)) : long > 40 ? 1 : 0;
  for (let j = 0; j <= size; j++) for (let i = 0; i <= size; i++) spot(ei + i - 1, ej + j - 1, EYE);
  if (size > 1) {
    spot(ei - 1, ej - 1, [255, 255, 255]);
    if (size > 2) for (const [i, j] of [[0, -1], [-1, 0], [0, 0]]) spot(ei + i, ej + j, [255, 255, 255]); // prettier-ignore
    for (let i = -1; i < size; i++) spot(ei + i, ej + size, BACK[5]);
    for (let j = 0; j < size - 1; j++) spot(ei - 2, ej + j, BACK[5]);
  }
  return { w, h, dots, mid: [mx, my] };
}

// ---------------- what there is to show ----------------

/** A table (see `table`) with nothing on it, for something by itself: only what's put on it is seen. Call begin() first. */
function emptyTable(w, h) {
  const pic = bare(w, h);
  /** A dot's number (see `ink`) as [red, green, blue]. */
  const colour = (c) => [c & 255, (c >> 8) & 255, (c >> 16) & 255];
  const on = {
    begin: pic.begin,
    show: pic.show,
    /** A dot. */
    put: (i, j, c) => pic.put(i, j, 1, colour(c)),
    /** One that lets some through. */
    lay: (i, j, c, a) => pic.put(i, j, 1, c, a),
    /** A piece with its corner at (x, y). */
    piece({ all, at = 0, w: pw, h: ph }, x, y) {
      for (let j = 0; j < ph; j++)
        for (let i = 0; i < pw; i++) if (all[at + j * pw + i]) on.put(x + i, y + j, all[at + j * pw + i]);
    },
    /** One of a sheet's poses, its middle at (x, y). */
    pose(sheet, n, x, y) {
      const one = sheet.list[n];
      on.piece(
        { all: sheet.all, at: one.at, w: one.w, h: one.h },
        Math.round(x) + one.x,
        Math.round(y) + one.y
      );
    },
  };
  return on;
}
/** For SHOWS: a whale by itself. long: how long, as a share of the picture's width; swims: how it's seen; yaw: in its leap; beat: how fast its tail goes; blows: does it blow now and then? */
const byItself = (long, swims, yaw, beat, blows) => ({
  /** It as it swims, and as it leaps. */
  *paint(w) {
    yield swimming(Math.round(w * long), swims);
    yield leaping(Math.round(w * long * 0.98), LEAPS[1], yaw);
  },
  /** It swims on the spot; for its win it goes down, and comes up in a leap. */
  play(w, h, pics) {
    const on = emptyTable(w, h);
    const [one, leaps] = pics.map(ready);
    /** Draw it for a moment. */
    return (ctx, t, win) => {
      on.begin();
      const down =
        win == null ? 0 : win < 0.6 ? eased(win / 0.6) : win < 3 ? 1 : 1 - eased(clamp((win - 3) / 0.9));
      const [x, y] = [
        w * 0.51 + Math.sin(t * 0.4) * w * 0.012,
        h * 0.52 + Math.sin(t * 0.9) * h * 0.02 + down * h,
      ];
      if (down < 1) on.pose(one, Math.floor(t * beat) % STROKE, x, y);
      const a = win == null ? -1 : (win - 0.55) / 2.5;
      if (a > 0 && a < 1)
        on.pose(
          leaps,
          Math.round(a * (LEAPS[1] - 1)),
          w * (0.3 + a * 0.42),
          h * 1.55 - h * 1.06 * 4 * a * (1 - a)
        );
      if (blows && !down)
        drawBreath(on, x + w * long * 0.2, y - w * long * 0.13, ((t + 2) % 6) - 0.5, w / 96);
      on.show(ctx);
    };
  },
});
/** For SHOWS: an island by itself. isle(w, h): its place (see whaleView), grow(plate, isle, w): what's on it, over(table, isle, w, t, win): what moves. */
const aloft = (isle, grow, over) => ({
  /** The island. */
  paint(w, h) {
    const s = plate(w, h);
    const it = isle(w, h);
    island(s, it);
    grow(s, it, w);
    return [s.pictures[0]];
  },
  /** It bobs on the air. */
  play(w, h, pics) {
    const on = emptyTable(w, h);
    const pic = ready(pics[0]);
    /** Draw it for a moment. */
    return (ctx, t, win) => {
      on.begin();
      const bob = Math.round(Math.sin(t * 0.9) * h * 0.012);
      on.piece(pic, 0, bob);
      const it = isle(w, h);
      over(on, { ...it, top: it.top + bob }, w, t, win);
      on.show(ctx);
    };
  },
});
const clear = (c) => c; // (no haze before these)
const RAIN = [
  [104, 92, 204],
  [142, 132, 226],
];
/** Where an island is that's by itself: its grass on this row (a share of the height). */
const isleAt = (top, deep, own) => (w, h) => ({
  cx: w / 2,
  top: Math.round(h * top),
  half: w * 0.42,
  deep: h * deep,
  own,
  hazy: 0,
});
/** For SHOWS: a part of the scene. tall: how much higher it's painted than there's room for, from: where what's seen of it starts (a share of that), look(w, h): what's different in it (see whaleView). */
const part = (tall, from, look) => ({
  /** Its pictures. */
  paint: (w, h) => whalePictures(w, Math.round(h * tall), undefined, look(w, Math.round(h * tall))),
  /** Plays it, moved up by what isn't seen. */
  play(w, h, pics) {
    const high = Math.round(h * tall);
    const draw = whalesPlay(w, high, pics, look(w, high));
    /** Draw it for a moment. */
    return (ctx, t, win) =>
      draw({ putImageData: (paper) => ctx.putImageData(paper, 0, -Math.round(high * from)) }, t, win);
  },
});
/** The islands, out of sight. */
const noIslands = () =>
  [1, 2, 3].map((own) => ({ cx: -900, top: -900, half: 4, deep: 4, own, hazy: 0, after: 9 }));
/** The whales in a view of which one dot of the game is q dots. */
const whalesAt = (w, h, q, line) => ({
  line,
  islands: noIslands(),
  mother: { long: Math.round(96 * q), x: w * 0.56, y: line - 12 * q },
  calf: { long: Math.round(44 * q), x: w * 0.2, y: line - 30 * q },
  leap: [Math.round(112 * q), Math.round(54 * q)],
  foam: line + 40 * q,
});
const SHOWS = {
  // (all of it, as in the game: what's in it keeps clear of where the letter wheel would be)
  scene: {
    paint: (w, h, { W, H, dot }) => whalePictures(w, h, wheelOn(W, H, dot)),
    play: (w, h, pics) => whalesPlay(w, h, pics),
  },
  whale: byItself(0.93, { yaw: 0.62, pitch: 0.11, roll: 0.3 }, 0.45, 9, true),
  calf: byItself(0.84, { yaw: 0.6, pitch: 0.2, roll: 0.25 }, 0.55, 14, false),
  leap: part(1.3, 0.1, (w, h) => ({
    wide: true,
    size: h / 160,
    rabbits: false,
    ...whalesAt(w, h, h / 160, Math.round(h * 0.56)),
  })),
  watching: part(1.5, 0.27, (w, h) => ({
    wide: false,
    size: h / 168,
    ...whalesAt(w, h, h / 168, Math.round(h * 0.56)),
    mother: { long: Math.round((96 * h) / 168), x: w * 0.6, y: h * 0.5 },
    calf: { long: Math.round((44 * h) / 168), x: w * 0.16, y: h * 0.42 },
  })),
  clouds: {
    /** The sky, and the rows of clouds. */
    *paint(w, h) {
      const v = cloudView(w, h);
      const s = plate(w, h);
      sky(s, v);
      yield s.pictures[0];
      for (const [n, row] of v.rows.entries())
        yield cloudRow(row, v.across, n, Math.max(4, (v.rows[n + 1]?.base ?? h + 40) - row.base));
    },
    /** They drift; for their win a wave runs through them from two places. */
    play(w, h, pics) {
      const v = cloudView(w, h);
      const on = table(w, h);
      const [back, ...rows] = pics.map(ready);
      const heave = new Int16Array(w);
      const breaks = [
        [0.3, w * 0.3],
        [1.5, w * 0.72],
      ];
      /** Draw it for a moment. */
      return (ctx, t, win) => {
        on.dots.set(back.all);
        for (const [n, row] of rows.entries()) {
          const moved = win != null && n > 1;
          if (moved) heaveAt(v, win, heave, 0.3 + (n - 2) * 0.22, breaks);
          on.belt(row, t * v.rows[n].speed * 1.6, moved ? heave : undefined);
          if (n === 3 && win != null) drawFlock(on, v, win, breaks[0]);
        }
        on.show(ctx);
      };
    },
  },
  windmill: aloft(
    isleAt(0.56, 0.5, 71),
    (s, isle, w) => {
      const q = w / 68;
      mill(s, ...spotOn(isle, 0.16), 25 * q, 8, clear);
      for (const [f, tall, own] of [
        [-0.42, 17, 901],
        [-0.76, 11, 911],
        [0.74, 11, 921],
      ])
        tree(s, ...spotOn(isle, f), tall * q, 8, own, clear);
    },
    (on, isle, w, t, win) => {
      const q = w / 68;
      const [x, y] = spotOn(isle, 0.16).map(Math.round);
      drawFall(
        on,
        ...spotOn(isle, -0.18).map(Math.round),
        Math.round(30 * q),
        Math.max(2, Math.round(3 * q)),
        t,
        clear
      );
      // (a gust: fast at first, then ever less. It's a whole number of quarters in all, so they end where they'd be)
      const gust = win == null ? 0 : (1 - (1 - clamp(win / 3.9)) ** 3) * Math.PI * 7.5;
      drawSails(on, x, y - Math.round(25 * q * 1.07), 23 * q, 3.8 * q, 0.5 + t * 0.62 + gust, clear);
    }
  ),
  cottage: aloft(
    isleAt(0.56, 0.46, 81),
    (s, isle, w) => {
      const q = w / 54;
      cottage(s, ...spotOn(isle, 0.08), Math.round(17 * q), 8, clear);
      for (const [f, tall, own] of [
        [-0.5, 19, 931],
        [0.68, 14, 941],
      ])
        tree(s, ...spotOn(isle, f), tall * q, 8, own, clear);
    },
    (on, isle, w, t, win) => {
      const q = w / 54;
      drawFall(
        on,
        ...spotOn(isle, 0.42).map(Math.round),
        Math.round(24 * q),
        Math.max(1, Math.round(2 * q)),
        t,
        clear
      );
      const [x, y] = chimneyOf(...spotOn(isle, 0.08), Math.round(17 * q));
      drawSmoke(on, x, y, t, clear);
      // (a big fire: more smoke, and sparks)
      if (win == null) return;
      for (const more of [1.3, 2.9, 4.1])
        if (win > 0.2 && win < 3.5) drawSmoke(on, x, y, win * 3 + more, clear);
      const r = seeded(4);
      for (let n = 0; n < 26; n++) {
        const [late, side] = [r() * 2.9, r() - 0.5];
        const age = win - late;
        if (age > 0 && age < 1)
          on.lay(
            Math.round(x + side * age * 22 + 1),
            Math.round(y - age * w * 0.34),
            n % 2 ? [255, 226, 140] : [251, 162, 135],
            1 - age
          );
      }
    }
  ),
  blossom: aloft(
    isleAt(0.6, 0.42, 91),
    (s, isle, w) => {
      const q = w / 54;
      for (const [f, tall, own] of [
        [-0.06, 29, 951],
        [0.56, 19, 961],
        [-0.64, 16, 971],
      ])
        tree(s, ...spotOn(isle, f), tall * q, 8, own, clear);
    },
    (on, isle, w, t, win) => {
      const r = seeded(12);
      // petals: one now and then, and many in its win
      for (let n = 0; n < 110; n++) {
        const [x, y, late, fast] = [w * (0.16 + r() * 0.62), w * (0.12 + r() * 0.4), r(), 0.7 + r() * 0.5];
        const age = n < 3 ? ((t * 0.16 + late) % 1) * 2.4 : win == null ? -1 : win - late * 2;
        if (age < 0 || age > 2.4) continue;
        const a = Math.min(1, age * 5, (2.4 - age) * 3);
        const i = Math.round(x + age * w * 0.2 * fast * (n < 3 ? 0.5 : 1.3));
        const j = Math.round(y + age * w * 0.12 * fast + Math.sin(age * 5 + n) * 2);
        for (const [dx, dy, c] of [
          [0, 0, 5],
          [1, 0, 4],
          [0, 1, 3],
          [1, 1, 2],
        ])
          if (dy < 1 || n % 2) on.lay(i + dx, j + dy, BLOOM[c], a);
      }
    }
  ),
  rabbits: aloft(
    isleAt(0.66, 0.36, 75),
    () => {},
    (on, isle, w, t, win) => {
      /** How high rabbit n is off the ground. */
      const jump = (n) =>
        win == null || win > 3.6
          ? 0
          : Math.abs(Math.sin(win * 5.4 + n * 1.5)) * 8 * Math.min(1, win * 4, (3.6 - win) * 3);
      for (const [f, n] of [
        [-0.42, 1],
        [0.44, 0],
      ]) {
        const [x, y] = spotOn(isle, f);
        drawRabbit(on, x, y, n, t, jump(n));
      }
    }
  ),
  moon: {
    /** The sky with the moon in it, and some clouds. */
    *paint(w, h) {
      const v = moonView(w, h);
      const s = plate(w, h);
      sky(s, v);
      yield s.pictures[0];
      for (const [n, [x, y, wide, tall]] of [
        [w * 0.3, h * 1.02, w * 0.95, h * 0.34],
        [w * 1.3, h * 0.82, w * 0.7, h * 0.22],
      ].entries()) {
        const across = Math.round(w * 2);
        const heap = heaped(
          h,
          [{ x: across - x, base: y, wide, tall, whole: true }],
          n ? FARCLOUD : CLOUD,
          7 + n,
          0,
          across
        );
        const dots = new Uint8ClampedArray(heap.dots.length);
        for (let j = 0; j < h; j++)
          for (let i = 0; i < across; i++)
            for (let c = 0; c < 4; c++)
              dots[(j * across + i) * 4 + c] = heap.dots[(j * across + across - 1 - i) * 4 + c];
        yield { w: across, h, dots, top: 0 };
      }
    },
    /** They drift by; for its win the stars come out. */
    play(w, h, pics) {
      const on = table(w, h);
      const [back, near, far] = pics.map(ready);
      const r = seeded(21);
      const stars = Array.from({ length: Math.round((w * h) / 130) }, () => [
        Math.floor(r() * w),
        Math.floor(r() * h * 0.8),
        0.1 + r() * 1.4,
        r(),
      ]);
      /** Draw it for a moment. */
      return (ctx, t, win) => {
        on.dots.set(back.all);
        if (win != null)
          for (const [i, j, when, big] of stars) {
            const a =
              swell(win, when, when + 0.3, 3.1 + big * 0.5, 3.5 + big * 0.45) *
              (0.75 + 0.25 * Math.sin(win * 9 + big * 20));
            on.lay(i, j, [255, 250, 232], a);
            if (big > 0.72)
              for (const [x, y] of [
                [1, 0],
                [-1, 0],
                [0, 1],
                [0, -1],
              ])
                on.lay(i + x, j + y, [255, 244, 220], a * 0.6);
          }
        on.belt(far, t * 1.6);
        on.belt(near, t * 2.4 + w * 0.35);
        on.show(ctx);
      };
    },
  },
  tail: {
    /** The sky, the clouds, and the last part of a leap. */
    *paint(w, h) {
      const s = plate(w, h);
      sky(s, {
        ...whaleView(w, h, undefined, {
          wide: true,
          size: h / 74,
          line: Math.round(h * 0.8),
          sun: [w * 1.4, h * 0.7],
        }),
        h: h * 9,
      });
      yield s.pictures[0];
      for (const [n, [base, long, tall]] of [
        [0.84, 0.5, 0.2],
        [1.06, 0.66, 0.26],
      ].entries())
        yield cloudRow(
          { base: Math.round(h * base), long: h * long, tall: h * tall, list: n ? CLOUD : FARCLOUD },
          Math.round(w * 2),
          3 + n,
          Math.round(h * 0.25)
        );
      yield leaping(Math.round(Math.min(w, h) * 1.5), LEAPS[1], 0.45);
    },
    /** It sways; for its win it slaps the clouds, so that puffs of them fly up. */
    play(w, h, pics) {
      const on = table(w, h);
      const [back, far, near, sheet] = pics.map(ready);
      const m = Math.min(w, h);
      const [x, foot] = [w * 0.5 + m * 0.2, h * 0.86];
      const r = seeded(8);
      const puffs = Array.from({ length: 46 }, (_, n) => {
        const a = (r() - 0.5) * 2;
        return {
          when: 0.5 + r() * 0.16,
          x: x + a * m * 0.2,
          y: foot,
          fast: [a * m * (0.3 + r() * 0.5), -m * (0.7 + r() * 1.2) * (1 - Math.abs(a) * 0.35)],
          big: m * (0.02 + r() ** 2 * 0.06),
          last: 0.9 + r() * 0.7,
          front: n % 2 > 0,
        };
      });
      /** Draw it for a moment. */
      return (ctx, t, win) => {
        on.dots.set(back.all);
        on.belt(far, t * 1.2);
        const down =
          win == null
            ? 0
            : win < 0.5
              ? (win / 0.5) ** 2
              : win < 2.2
                ? 1
                : 1 - eased(clamp((win - 2.2) / 1.5));
        const one = sheet.list[20 + Math.round(down * 2 + 0.5 + Math.sin(t * 1.1) * 0.5)];
        on.piece(
          { all: sheet.all, at: one.at, w: one.w, h: one.h },
          Math.round(x + Math.sin(t * 0.7) * m * 0.02) + one.x,
          Math.round(h * 1.02 + down * h * 0.66 + Math.sin(t * 0.9) * h * 0.02) + one.y
        );
        if (win != null) drawBursts(on, puffs, win, false);
        on.belt(near, t * 2);
        if (win != null) drawBursts(on, puffs, win, true);
        on.show(ctx);
      };
    },
  },
  birds: {
    /** The morning sky, and the clouds under them. */
    *paint(w, h) {
      const v = whaleView(w, h, undefined, {
        wide: true,
        size: h / 74,
        line: Math.round(h * 0.86),
        sun: [w * 0.72, h * 0.66],
        rows: [],
      });
      const s = plate(w, h);
      sky(s, { ...v, h: h * 9 });
      yield s.pictures[0];
      yield cloudRow(
        { base: Math.round(h * 0.95), long: h * 0.5, tall: h * 0.2, list: FARCLOUD },
        Math.round(w * 2),
        3,
        Math.round(h * 0.1)
      );
    },
    /** A few at a time; for their win all of them. */
    play(w, h, pics) {
      const on = table(w, h);
      const [back, row] = pics.map(ready);
      const [wing, body] = [ink([88, 64, 158]), ink([122, 98, 190])];
      /** One of them, its middle at (x, y); beat: where its wings are. */
      const bird = (x, y, beat) =>
        BIRD[[0, 1, 2, 1][Math.floor(beat) & 3]].forEach((line, j) => {
          for (let i = 0; i < 7; i++)
            if (line[i] === 'x') on.put(Math.round(x) + i - 3, Math.round(y) + j, j > 1 ? body : wing);
        });
      /** Draw it for a moment. */
      return (ctx, t, win) => {
        on.dots.set(back.all);
        on.belt(row, t * 2);
        // (one in front, and the others behind it to both sides)
        const x = ((t * 15 + w * 0.5) % (w + 70)) - 10;
        for (let n = 0; n < 7; n++)
          bird(
            x - Math.ceil(n / 2) * 8,
            h * 0.36 + (n % 2 ? -1 : 1) * Math.ceil(n / 2) * 5 + Math.sin(t * 1.3) * 3,
            t * 9 + n * 1.3
          );
        if (win != null) {
          const r = seeded(6);
          for (let n = 0; n < 46; n++) {
            const [late, high, fast, beat] = [r() * 1.3, r(), 0.85 + r() * 0.4, r() * 4];
            bird(
              -12 + (win - late) * fast * (w + 24) * 0.46,
              h * (0.06 + high * 0.66) - Math.sin(win * 2 + n) * 3,
              win * 12 + beat
            );
          }
        }
        on.show(ctx);
      };
    },
  },
  cloud: {
    /** One heap of it. */
    paint(w, h) {
      const heap = heaped(
        h,
        [{ x: w * 0.5, base: h * 0.66, wide: w * 0.9, tall: h * 0.46, whole: true }],
        CLOUD,
        5,
        0,
        w
      );
      const dots = new Uint8ClampedArray(heap.dots.length);
      for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++)
          for (let c = 0; c < 4; c++) dots[(j * w + i) * 4 + c] = heap.dots[(j * w + w - 1 - i) * 4 + c];
      return [{ w, h, dots }];
    },
    /** It bobs; for its win a shower falls from it. */
    play(w, h, pics) {
      const on = emptyTable(w, h);
      const pic = ready(pics[0]);
      const r = seeded(3);
      const drops = Array.from({ length: 70 }, () => [w * (0.14 + r() * 0.72), r() * 2.6, 0.8 + r() * 0.5]);
      /** Draw it for a moment. */
      return (ctx, t, win) => {
        on.begin();
        if (win != null)
          for (const [x, when, fast] of drops) {
            const age = win - when;
            const j = Math.round(h * 0.6 + age * h * 0.62 * fast);
            if (age > 0)
              for (let n = 0; n < 4; n++)
                on.lay(Math.round(x), j - n, n ? RAIN[1] : RAIN[0], n > 2 ? 0.5 : 1);
          }
        on.piece(pic, Math.round(Math.sin(t * 0.5) * w * 0.02), Math.round(Math.sin(t * 0.9) * h * 0.02));
        on.show(ctx);
      };
    },
  },
};
/** How the scene lies where only its sea of clouds is shown. */
const cloudView = (w, h) =>
  whaleView(w, h, undefined, {
    wide: true,
    size: h / 120,
    line: Math.round(h * 0.3),
    rows: cloudRows(h, h / 120),
    across: Math.max(400, Math.round(w * 1.5)),
    sun: [w * 0.8, h * 0.24],
  });
/** And for the moon by itself: only the sky, and a small part of that. */
const moonView = (w, h) =>
  whaleView(w, Math.round(h * 2.4), undefined, {
    h,
    wide: true,
    size: h / 40,
    line: Math.round(h * 2),
    sun: [w * 2, h * 2],
  });
/** The rows of clouds for a picture h dots high whose horizon is nearly at its top. */
const cloudRows = (h, q) =>
  whaleView(300, 200, [200, 100, 50]).rows.map((row, n) => ({
    ...row,
    base: Math.round(h * 0.3 + [1, 7, 18, 34, 54, 78, 104][n] * q),
    long: [30, 46, 70, 92, 112, 132, 140][n] * q,
    tall: [8, 15, 24, 33, 42, 50, 54][n] * q,
  }));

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
/**
 * Where the letter wheel is in a level, near enough (the game's --wheel says how big it is), for a scene
 * that has something round it: [the middle of it, across and down, and half as wide as it is].
 */
function letterSpot(W, H) {
  /** `n`, but no less than `a` and no more than `b`. */
  const clamp = (a, n, b) => Math.min(Math.max(a, n), b);
  if (W < H * 1.2) {
    const q = clamp(140, Math.min(W * 0.8, H * (H > 700 ? 0.38 : 0.36)), 380) / 2;
    return [W / 2, H - (H > 700 ? 22 : 17) - q, q];
  }
  if (H <= 500) {
    const q = clamp(130, Math.min(W * 0.46, H - 120), 460) / 2;
    return [W - 14 - q, H - 19 - q, q];
  }
  const q = clamp(140, Math.min(W * 0.4, H - 190), 420) / 2;
  return [(W + Math.min(W, 1280)) / 2 - q - 82, H / 2 + 66, q];
}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="sky-whales ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- showing them ----------------
// Every picture here is painted by the code above, a few hundred dots across at most, and shown
// big. That's done once, in a worker (a thread of its own, running this same file), so the page
// never waits for it. An element of this file's own, <sky-whales-view>, then plays it for as long as it's
// on a page: a dozen times a second it puts together the pictures that were painted, and draws
// smoke, sparks and the like dot by dot. It rests while it's out of sight.

/** The HTML for something in SHOWS, `w` x `h` px, each of its dots `dot` px big. */
function view(what, w, h, dot) {
  const [across, down] = [Math.ceil(w / dot), Math.ceil(h / dot)];
  return `<sky-whales-view data-shows="${what}" data-across="${across}" data-down="${down}" data-place="${fx(w)} ${fx(h)} ${dot}" style="left:${fx((w - across * dot) / 2)}px;width:${across * dot}px;height:${down * dot}px"></sky-whales-view>`;
}
/** One thing from the scene, `size` px across. */
const model = (what, size) => box(size, size, view(what, size, size, clamp(Math.round(size / 90), 2, 6)));
/** Something that fills a box of `w` x `h` px. */
const filling = (what, w, h) =>
  box(w, h, view(what, w, h, clamp(Math.round(h / LINES), 2, 8)), 'sky-whales-cut');

/** A painted picture, as a canvas. */
const canvasOf = ({ w, h, dots }) => sketch(w, h, (ctx) => ctx.putImageData(new ImageData(dots, w, h), 0, 0));

/**
 * A picture w by h dots for something by itself: only what's put on it is seen, and the nearest is in front (z). begin(base)
 * wipes it, and puts on what's there from the start, if anything is (the dots of a picture: red, green, blue, alpha).
 */
function bare(w, h) {
  const paper = new ImageData(w, h);
  const { data } = paper;
  const near = new Float32Array(w * h);
  return {
    w,
    h,
    dots: data,
    /** Start with this. */
    begin(base) {
      if (base) data.set(base);
      else data.fill(0);
      near.fill(1e9);
    },
    /** Paint a dot, see-through if a is less than 1. */
    put(i, j, z, colour, a = 1) {
      if (i < 0 || j < 0 || i >= w || j >= h || a <= 0) return;
      const n = j * w + i;
      if (z > near[n]) return;
      if (a >= 1) near[n] = z;
      const there = data[n * 4 + 3] / 255;
      const all = there + (1 - there) * Math.min(1, a);
      for (let c = 0; c < 3; c++)
        data[n * 4 + c] = there ? data[n * 4 + c] + ((colour[c] - data[n * 4 + c]) * a) / all : colour[c];
      data[n * 4 + 3] = all * 255;
    },
    /** Put it on the canvas. */
    show: (ctx) => ctx.putImageData(paper, 0, 0),
  };
}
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

if (typeof customElements !== 'undefined' && !customElements.get('sky-whales-view'))
  customElements.define(
    'sky-whales-view',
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
          this.classList.add('sky-whales-on');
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
export const paper = 'linear-gradient(#b9a1ea, #f0dcf2)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'whale', name: { en: 'Sky whale', es: 'Ballena del cielo' }, draw: (s) => whale(s), win },
  {
    id: 'leap',
    name: { en: 'Whales over the clouds', es: 'Ballenas sobre las nubes' },
    fills: true,
    wide: true,
    draw: (w, h) => leap(w, h),
    win,
  },
  {
    id: 'windmill',
    name: { en: 'Windmill in the air', es: 'Molino en el aire' },
    draw: (s) => windmillIsland(s),
    win,
  },
  {
    id: 'rabbits',
    name: { en: 'Rabbits in scarves', es: 'Conejos con bufanda' },
    draw: (s) => rabbits(s),
    win,
  },
  { id: 'calf', name: { en: 'Whale calf', es: 'Cría de ballena' }, draw: (s) => calf(s), win },
  {
    id: 'clouds',
    name: { en: 'Sea of clouds', es: 'Mar de nubes' },
    fills: true,
    wide: true,
    draw: (w, h) => seaOfClouds(w, h),
    win,
  },
  {
    id: 'cottage',
    name: { en: 'Cottage in the air', es: 'Casita en el aire' },
    draw: (s) => cottageIsland(s),
    win,
  },
  {
    id: 'moon',
    name: { en: 'Morning moon', es: 'Luna de la mañana' },
    fills: true,
    wide: true,
    draw: (w, h) => moon(w, h),
    win,
  },
  {
    id: 'watching',
    name: { en: 'Watching the whales', es: 'Mirando las ballenas' },
    fills: true,
    wide: true,
    draw: (w, h) => watching(w, h),
    win,
  },
  { id: 'blossom', name: { en: 'Blossom island', es: 'Isla en flor' }, draw: (s) => blossomIsland(s), win },
  {
    id: 'tail',
    name: { en: 'Whale tail', es: 'Cola de ballena' },
    fills: true,
    draw: (w, h) => whaleTail(w, h),
    win,
  },
  {
    id: 'birds',
    name: { en: 'Birds over the clouds', es: 'Pájaros sobre las nubes' },
    fills: true,
    wide: true,
    draw: (w, h) => birds(w, h),
    win,
  },
  { id: 'cloud', name: { en: 'Rain cloud', es: 'Nube de lluvia' }, draw: (s) => cloud(s), win },
];
