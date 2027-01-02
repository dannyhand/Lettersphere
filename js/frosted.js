// Frosted Window's scene, painted dot by dot: a garden under snow at sunrise, seen through a window, with ferns of ice on
// the glass that shimmer like opals, and two cardinals on a branch close by. js/backgrounds-frosted.js plays it.
//
// Places are in dots of the picture, and what's nearer goes over what's further off (z, as in js/pixel-paint.js). The garden is
// painted twice: at dawn, with the sun just coming up, and in the full light of the morning (in a win). The ice isn't on those
// pictures: it's a list of dots, each with what it does to what's behind it, and when it freezes, and melts again.
//
// This is done in a worker (js/painting.js), so nothing here may use the page.
import {
  chance,
  clamp,
  cloudy,
  colours,
  dice,
  mix,
  noise,
  plate,
  roomBeside,
  shade,
  steps,
  wheelIn,
} from './pixel-paint.js';
import { cardinalDots, flyingDots } from './cardinals.js';

// ---------------- colours ----------------
// each from dark to light, at dawn and in the morning
const SKY = [
  colours('#6fa2dd #8ab4e6 #a7c1ec #c2c5ef #ddc2ea #f4bfd9 #ffc8bf #ffdab0 #ffeec6'),
  colours('#4f9fe6 #6fb4ee #92c8f3 #b4daf6 #d2e8f7 #eeeee4 #ffebbe #ffeab0 #fff2c6'),
];
const SNOW = [
  colours('#7d8ccb #94a3d9 #acb9e5 #c4ceef #dbdff7 #f0ecfb #fffaf6'),
  colours('#86ade6 #a3c3f0 #c0d8f7 #d8e8fc #ecf4fe #fbfaf6 #ffffff'),
];
const FARTREE = [
  colours('#9db4dd #aebfe5 #c2cdee #d8daf5 #eee5f8'),
  colours('#9fc2ea #b6d2f2 #cfe2f8 #e6f0fb #fffdf4'),
];
const FIR = [colours('#4d6f95 #5f87a6 #79a2b6 #9abfc6'), colours('#3c7c84 #4f9692 #6db2a6 #96cfbe')];
const WOOD = [colours('#6c5f86 #87779c #a592b0 #c5b2c6'), colours('#8a6a78 #a98690 #c9a9a6 #e8d2c4')];
const BARK = [colours('#4b3c5c #66526f #846c82 #a68c97'), colours('#5a4250 #7a5a62 #9f7a78 #c9a696')];
const CLAY = [colours('#8d7ba6 #a894ba #c6b2cd #e0cfdd'), colours('#b48a92 #d0a6a4 #e6c4b8 #f8e2d0')];
const WARM = [colours('#f0955a #ffb866 #ffd98a #fff3c0'), colours('#9cc4e0 #b9d8ea #d8ecf4 #f4fbff')]; // (its windows: lamps, and then daylight)
const FRAME = colours('#a9a6d0 #c1bfe2 #d8d6ef #eceaf8 #fbf9ff');
const SUN = [255, 250, 226];
const LAND = 1;
const GLASS = 2; // (the window's frame)

// ---------------- where things are ----------------

/**
 * Where the two cardinals have their feet ([column, row] each) so that nothing is in front of their faces, at any size of window. On a wide one that's
 * above the letter wheel, where there's nothing else. On a phone on its side, and on a small one, they're at the wheel's shoulders: there the
 * crossword comes down to the wheel, but the wheel's round. And on other tall windows there's a strip between the two.
 * size: how big the scene is drawn (1: for a phone of 412x883 px).
 */
function perches(w, h, wheel, size, wide, sideways) {
  if (wide && !sideways)
    return [
      [w * 0.708, h * 0.246],
      [w * 0.9, h * 0.236],
    ];
  const [cx, cy, q] = wheel;
  const { small, end, low } = roomBeside(wheel, h);
  if (sideways) return [-1, 1].map((side) => [cx + side * q * 0.84, low(q * 0.84, 6 * size) - 1.5]);
  const aside = small ? (w < h / 2 ? 0.24 : 0.225) : w > h * 0.9 ? 0.16 : w > h * 0.6 ? 0.14 : 0.2;
  // (a cardinal is 21 dots tall, with its crest)
  const y = Math.min(
    low(w * (0.5 - aside), 6 * size) - 1.5,
    Math.max(cy - q - 3.5 * size, end + 21.4 * size)
  );
  return [
    [w * aside, y],
    [w * (1 - aside), y - 0.6 * size],
  ];
}
/** The branches they sit on, each as [its points ([x, y, half how thick]), its depth, and a number of its own]. */
function branchesFor(w, h, size, birds, wide, sideways, from) {
  if (wide && !sideways)
    return [
      [
        [
          [w + 4, h * 0.245, 3.4 * size],
          [w * 0.9, h * 0.262, 2.7 * size],
          [w * 0.77, h * 0.25, 2 * size],
          [w * 0.66, h * 0.272, 1.3 * size],
          [w * 0.6, h * 0.262, 0.6 * size],
        ],
        12,
        5,
      ],
      [
        [
          [w * 0.86, h * 0.258, 1.6 * size],
          [w * 0.8, h * 0.19, 1.1 * size],
          [w * 0.76, h * 0.165, 0.5 * size],
        ],
        12.5,
        7,
      ],
      [
        [
          [w * 0.74, h * 0.252, 1.3 * size],
          [w * 0.69, h * 0.33, 0.8 * size],
          [w * 0.665, h * 0.36, 0.4 * size],
        ],
        12.5,
        9,
      ],
    ];
  const [[xl, y], [xr]] = birds;
  const long = sideways || y > h * 0.64 ? 0.62 : 1; // (shorter where the wheel is right beside them)
  /** A spot on a branch: this far from the bird on it and below its feet, in the scene's own size. */
  const at = (x, i, j, thick) => [x + i * size, y + j * size, thick * size];
  const right = [
    [w + 3, y, 2.8 * size],
    at(xr, 8.3, 3, 2.2),
    at(xr, -16.5 * long, 0.6, 1.5),
    at(xr, -33 * long * long, 4, 0.7),
  ];
  const left = [
    [from, y + (sideways ? 15 : 3.5) * size, 2.4 * size],
    at(xl, -8.3, 1.2, 1.8),
    at(xl, 13.8 * long, 3.5, 1),
    at(xl, 22 * long, 1.8, 0.5),
  ];
  if (!sideways)
    return [
      [right, 12, 5],
      [left, 12, 8],
    ];
  // (it has a longer way to go here: from the post in the middle of the window, with a bend in it, and a twig)
  const far = xl - 8.3 * size - from;
  left.splice(
    1,
    0,
    [from + far * 0.3, y + 9 * size, 2.3 * size],
    [from + far * 0.66, y + 6.5 * size, 2 * size]
  );
  const twig = [
    [from + far * 0.36, y + 8.5 * size, 1.4 * size],
    [from + far * 0.56, y - 2 * size, size],
    [from + far * 0.62, y - 9 * size, 0.5 * size],
  ];
  return [
    [right, 12, 5],
    [left, 12, 8],
    [twig, 12.5, 11],
  ];
}
/**
 * Where things are, on a picture w by h dots: where the garden ends and the sky begins (`line`), the sun (at dawn, and later), the cardinals (`birds`:
 * the spot each has its feet on, how big it is, and how it looks: see cardinalDots) and their branches, the house, the window's panes and bars, and the
 * spots on the glass that stay clear (`clear`: [x, y, half how wide, half how tall]). wheel: where the letter wheel is, in dots, and how many px a dot
 * is: [column, row, half its width, px]. look: what's different, for another view of it (glass: false: without the window).
 */
export function frostView(w, h, wheel = wheelIn(w, h), look = {}) {
  const wide = wheel[0] > w * 0.53;
  const sideways = wide && wheel[0] + wheel[2] > w - 12; // (a phone on its side: the wheel is at the window's edge)
  const size = wide ? h / 267 : Math.min(w / 138, h / 270);
  const line = Math.round(h * (wide ? 0.46 : 0.5));
  const [cock, hen] = perches(w, h, wheel, size, wide, sideways);
  const birds = [
    [...cock, (wide ? 9.5 : 8) * size, { flip: true }],
    [...hen, (wide ? 9 : 7.6) * size, { hen: true }],
  ];
  const thick = Math.round(4 * size);
  const half = Math.round(2.4 * size);
  const post = Math.round(w * 0.487);
  const rail = Math.round(cock[1] + (cock[1] > h * 0.64 ? 13 : 17) * size);
  return {
    w,
    h,
    wide,
    size,
    line,
    birds,
    branches: branchesFor(w, h, size, birds, wide, sideways, wide ? post : -3),
    thick,
    bar: wide ? [post - half, 0, post + half + 1, h] : [0, rail - half, w, rail + half + 1],
    panes: wide
      ? [
          [thick, thick, post - half, h - thick],
          [post + half, thick, w - thick, h - thick],
        ]
      : [
          [thick, thick, w - thick, rail - half],
          [thick, rail + half, w - thick, h - thick],
        ],
    clear: [
      ...birds.map(([x, y, q]) => [x, y - q, 19 * size, 16 * size]),
      ...(wide
        ? [
            [w * 0.553, h * 0.47, 21 * size, 20 * size],
            [w * 0.537, line - 24 * size, 15 * size, 14 * size],
          ]
        : [[w * 0.5, cock[1] - size, 40 * size, 12 * size]]),
    ],
    house: wide
      ? [Math.round(w * 0.553), Math.round(h * 0.505)]
      : [Math.round(w * 0.27), Math.round(h * 0.532)],
    suns: wide
      ? [
          [w * 0.535, line - 24 * size],
          [w * 0.6, line - 62 * size],
        ]
      : [
          [w * 0.76, line - 14 * size],
          [w * 0.7, line - 60 * size],
        ],
    glass: true,
    ...look,
  };
}
/** Where the chimney's top is: its middle. */
export const chimneyOf = ({ house: [x, y], size: q }) => [
  x + Math.round(Math.round(13 * q) * 0.55) + 2 * q,
  y - Math.round(10 * q) - Math.round(5 * q) - 9 * q,
];

// ---------------- the garden ----------------

/** The sky, and the sun: at dawn and in the morning. */
function sky(s, v) {
  const q = 7.5 * v.size;
  for (let j = 0; j < v.h; j++)
    for (let i = 0; i < v.w; i++) {
      const long = noise(i / (46 * v.size), j / (5.5 * v.size), 7);
      const streak = clamp((long - 0.56) * 3.4) * clamp(1 - Math.abs(j / v.line - 0.55) * 1.7); // (a few long thin clouds, lit from below)
      // (its colour here at dawn, and once the sun is up)
      const both = v.suns.map(([sx, sy], n) => {
        const d = Math.hypot(i - sx, (j - sy) * (n ? 1 : 1.25));
        const near = clamp(1 - d / (v.size * (v.wide ? 170 : 105)));
        const light =
          clamp(j / v.line) ** 1.2 * (n ? 0.5 : 0.62) +
          near ** 1.3 * (n ? 0.55 : 0.42) +
          streak * (n ? 0.3 : 0.17);
        const c = shade(SKY[n], light, i, j, 1);
        const big = q * (n ? 1.15 : 1);
        return d < big ? SUN : d < big * 1.5 ? mix(c, SUN, 0.55) : c;
      });
      s.put(i, j, 1e6, 0, ...both);
    }
}

/** A rounded tree far off, white with frost: its foot at (x, y). */
function farTree(s, x, y, rx, ry, z, own) {
  for (let j = Math.floor(y - ry * 2.1); j <= y; j++)
    for (let i = Math.floor(x - rx * 1.15); i <= x + rx * 1.15; i++) {
      const [a, b] = [(i - x) / rx, (j - (y - ry)) / ry];
      if (Math.hypot(a, b) + (noise(i / 2.1, j / 2.1, own) - 0.5) * 0.42 > 1) continue;
      const n = 0.52 + a * 0.16 - b * 0.3 + (noise(i / 1.7, j / 1.5, own + 3) - 0.5) * 0.5;
      s.put(i, j, z, LAND, ...FARTREE.map((list) => shade(list, n, i, j, 0.8)));
    }
}

/** A fir with snow on its boughs: its foot at (x, y), `tall` dots high. */
function fir(s, x, y, tall, z, own) {
  const tiers = Math.max(3, Math.round(tall / 7));
  for (let n = 0; n < tiers; n++) {
    const t = n / tiers; // (0: the lowest)
    const foot = y - tall * (0.08 + t * 0.84);
    const top = foot - (tall / tiers) * 1.75;
    const half = tall * 0.31 * (1 - t * 0.82) || 1;
    for (let j = Math.floor(top); j <= foot; j++) {
      const d = (j - top) / (foot - top);
      const wide = half * d ** 0.85;
      for (let i = Math.floor(x - wide); i <= x + wide; i++) {
        const side = (i - x) / half;
        if (j > foot - Math.abs(side) * 1.6 + (noise(i / 1.5, n, own) - 0.5) * 2.4) continue;
        const snow = d < 0.55 + (noise(i / 2, j / 2 + n * 9, own + 1) - 0.5) * 0.7;
        const both = [0, 1].map((k) =>
          snow ? shade(SNOW[k], 0.66 + side * 0.3, i, j, 0.7) : shade(FIR[k], 0.35 + side * 0.3, i, j, 0.7)
        );
        s.put(i, j, z - n * 0.001, LAND, ...both);
      }
    }
  }
  for (let j = Math.floor(y - tall * 0.1); j <= y; j++)
    for (let i = -1; i <= 0; i++) s.put(Math.round(x) + i, j, z, LAND, BARK[0][1], BARK[1][1]);
}

/** How high the snow lies in a column, for one of the garden's banks: its row, how much that goes up and down, and its own noise. */
const bank = (v, i, row, big, own) => row + (noise(i / (34 * v.size), 1.5, own) - 0.5) * big * 2;

/** The snow: bank behind bank, blue in the shade, warm where the sun comes over their tops. */
function snowfield(s, v) {
  const rows = v.wide
    ? [
        [0.47, 5, 109, 3],
        [0.53, 8, 90, 5],
        [0.64, 12, 40, 8],
        [0.8, 14, 18, 13],
      ]
    : [
        [0.505, 4, 109, 3],
        [0.55, 6, 90, 5],
        [0.635, 9, 40, 8],
        [0.79, 12, 18, 13],
      ];
  for (const [row, big, z, own] of rows)
    for (let i = 0; i < v.w; i++) {
      /** How high it lies, this many columns on. */
      const up = (n) => bank(v, i + n, row * v.h, big * v.size, own);
      const y = up(0);
      const slope = up(2) - up(-2);
      for (let j = Math.max(0, Math.round(y)); j < v.h; j++) {
        const drift = cloudy(i / (22 * v.size), j / (7 * v.size), own) - 0.5;
        const sparkle = chance(i, j, own + 40) > 0.9965;
        // (the same for the snow)
        const both = v.suns.map(([sx], k) => {
          if (sparkle) return [255, 255, 255];
          const toSun = clamp(1 - Math.abs(i - sx) / (v.w * 0.55));
          const down = Math.min(0.42, ((j - y) / (26 * v.size)) * 0.4);
          const n = j - y < 1.5 ? 1 : 0.84 - down - slope * 0.1 + drift * 0.34 + toSun * 0.1;
          const c = shade(SNOW[k], n, i, j, 0.9);
          // (the sun's warmth on the edges of the banks)
          if (j - y >= 3.5 * v.size || toSun <= 0.1) return c;
          return mix(c, [255, 222, 190], steps(toSun * (1 - (j - y) / (4 * v.size)) * (k ? 0.5 : 0.8), i, j));
        });
        s.put(i, j, z, LAND, ...both);
      }
    }
}

/** A picket fence with snow on it, along the row `at(i)`, from one column to another. */
function fence(s, v, x0, x1, at, z) {
  const tall = Math.round(11 * v.size);
  for (let i = Math.round(x0); i <= x1; i++) {
    const y = Math.round(at(i));
    const m = (((i - Math.round(x0)) % 5) + 5) % 5;
    for (const rail of [0.34, 0.72])
      for (let j = 0; j < 2; j++)
        s.put(i, y - Math.round(tall * rail) + j, z + 0.1, LAND, WOOD[0][j ? 0 : 2], WOOD[1][j ? 0 : 2]);
    if (m > 2) continue;
    const top = y - tall + (m === 1 ? 0 : 1);
    const own = m === 2 ? 3 : m ? 2 : 1;
    for (let j = top; j <= y + 2; j++)
      s.put(i, j, z, LAND, ...[0, 1].map((k) => (j < top + 2 ? SNOW[k][6] : WOOD[k][own])));
  }
}

/** A cottage at the end of the garden, with its lamps still on: its foot in the middle at (x, y). */
function cottage(s, v, [x, y], z) {
  const q = v.size;
  const [half, wall] = [Math.round(13 * q), Math.round(10 * q)];
  /** A dot of it in both lights: of these shades (two lists), n light, or if `one` is given that one of them. */
  const put = (i, j, far, lists, n, one) =>
    s.put(
      x + i,
      y - j,
      far,
      LAND,
      ...lists.map((list) => (one === undefined ? shade(list, n, x + i, y - j, 0.6) : list[one]))
    );
  for (let i = -half; i <= half; i++) {
    for (let j = 0; j < wall; j++) put(i, j, z, CLAY, 0.62 + (i / half) * 0.28 - (1 - j / wall) * 0.1);
    // the roof, thick with snow, its eaves over the walls
    const rise = Math.round((1 - Math.abs(i) / (half + 3 * q)) * 11 * q);
    for (let j = 0; j <= rise; j++)
      put(i, wall + j, z - 0.3, SNOW, (j ? 0.64 : 0.2) + (i / half) * 0.34 + (j / (rise || 1)) * 0.2);
  }
  for (const side of [-1, 1])
    for (let n = 1; n <= 3; n++)
      for (let j = 0; j < 2; j++)
        put(side * (half + n), wall + j, z - 0.3, SNOW, 0, j ? (side < 0 ? 4 : 6) : side < 0 ? 1 : 3);
  // windows and a door
  const pane = Math.round(5 * q);
  for (const a of [-0.62, 0.34])
    for (let j = 0; j < pane; j++)
      for (let i = 0; i < pane; i++) {
        const bar = i === Math.floor((5 * q) / 2) || j === Math.floor((5 * q) / 2);
        put(
          Math.round(a * half) + i,
          Math.round(0.28 * wall) + j,
          z - 0.6,
          bar ? WOOD : WARM,
          0,
          bar ? 1 : j > 2.5 * q ? 3 : 2
        );
      }
  for (let j = 0; j < Math.round(7 * q); j++)
    for (let i = 0; i < Math.round(4 * q); i++) put(i - Math.round(2 * q), j, z - 0.6, WOOD, 0, i ? 1 : 0);
  // the chimney
  const [cx, cy] = [Math.round(half * 0.55), wall + Math.round(5 * q)];
  for (let j = 0; j < Math.round(8 * q); j++)
    for (let i = 0; i < Math.round(4 * q); i++)
      put(cx + i, cy + j, z - 0.6, j > 6 * q ? SNOW : CLAY, 0, j > 6 * q ? 6 : i ? 1 : 0);
}

/** A bare branch with snow lying on it, through these points ([x, y, half how thick]). */
function branch(s, pts, z, own) {
  for (let n = 1; n < pts.length; n++) {
    const [a, b] = [pts[n - 1], pts[n]];
    const many = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2);
    for (let m = 0; m <= many; m++) {
      const [x, y, q] = [0, 1, 2].map((c) => a[c] + ((b[c] - a[c]) * m) / many);
      const reach = Math.ceil(q);
      for (let j = -reach; j <= reach; j++)
        for (let i = -reach; i <= reach; i++) {
          if (Math.hypot(i, j) > q) continue;
          const [px, py] = [Math.round(x + i), Math.round(y + j)];
          s.put(
            px,
            py,
            z,
            LAND,
            ...BARK.map((list) => shade(list, 0.42 - (j / (q || 1)) * 0.34, px, py, 0.6))
          );
        }
      const snow = q * 0.7 + 0.8 + noise(x / 3.4, n, own) * 2.3 * Math.min(1, q);
      if (q <= 0.5 || noise(x / 7, n + 4, own + 2) <= 0.2) continue;
      for (let j = 0; j < snow; j++) {
        const light = j > snow - 1.6 ? 6 : 4;
        s.put(Math.round(x), Math.round(y - q - j), z - 0.1, LAND, SNOW[0][light], SNOW[1][light]);
      }
    }
  }
}

/** A bar of the window's frame, painted white: from one corner to the other. */
function bar(s, x0, y0, x1, y1) {
  const upright = y1 - y0 > x1 - x0;
  for (let j = Math.max(0, Math.round(y0)); j < Math.min(s.h, y1); j++)
    for (let i = Math.max(0, Math.round(x0)); i < Math.min(s.w, x1); i++) {
      const t = upright ? (i - x0) / (x1 - x0) : (j - y0) / (y1 - y0);
      const grainy = (noise(i / (upright ? 2 : 16), j / (upright ? 16 : 2), 6) - 0.5) * 0.14;
      s.put(i, j, 2, GLASS, shade(FRAME, (t < 0.2 ? 0.95 : t > 0.78 ? 0.16 : 0.66) + grainy, i, j, 0.5));
    }
}

// ---------------- the ice ----------------

/**
 * An ice fern. grid: how much ice each dot has (0 to 1); `when`: when it gets there (in dots grown).
 * It grows from (x, y) this way, `long` dots, curling by `curl` (radians in all). Its fronds stand off its stem like the
 * barbs of a feather, with clear glass between them, and the big ones have little barbs of their own.
 */
function fern({ w, h, grid, when }, x, y, way, long, curl, r, from = 0) {
  /** Ice on a dot. */
  const put = (px, py, much, t) => {
    const [i, j] = [Math.round(px), Math.round(py)];
    if (i < 0 || j < 0 || i >= w || j >= h) return;
    const k = j * w + i;
    if (much > grid[k]) grid[k] = much;
    if (t < when[k]) when[k] = t;
  };
  let [px, py, a] = [x, y, way];
  const gap = long > 34 ? 4 : 3;
  for (let n = 0; n < long; n++) {
    const t = n / long;
    a += (curl / long) * (0.3 + t * 1.7);
    px += Math.cos(a);
    py += Math.sin(a);
    put(px, py, 1, from + n);
    if (t < 0.4 && long > 24) put(px + Math.cos(a + 1.57) * 0.9, py + Math.sin(a + 1.57) * 0.9, 1, from + n);
    if (n % gap) continue;
    for (const side of [-1, 1]) {
      const own = long * 0.4 * Math.sin(Math.PI * Math.min(1, 0.2 + t * 0.8)) * (0.82 + r() * 0.3);
      let [fx, fy, b] = [px, py, a + side * 0.92];
      for (let m = 0; m < own; m++) {
        b -= side * 0.03;
        fx += Math.cos(b);
        fy += Math.sin(b);
        put(fx, fy, m / own < 0.6 ? 0.8 : 0.55, from + n + m);
        if (gap > 3 && m > 1 && m % 3 === 2 && m < own * 0.8)
          put(fx + Math.cos(a) * 1.1, fy + Math.sin(a) * 1.1, 0.5, from + n + m + 1);
      }
    }
  }
}

/** How far a spot is from the nearest edge of the pane it's in (less than 0: it's on the frame), in dots. */
function fromEdge(v, i, j) {
  let best = -1;
  for (const [x0, y0, x1, y1] of v.panes) best = Math.max(best, Math.min(i - x0, x1 - i, j - y0, y1 - j));
  return best;
}

/**
 * The ice on the glass: `grid`: how much each dot has, `when`: when it gets there, and `rim`: how thick the breath is that lies round it.
 * full: in a win, all over the panes. Otherwise it's big ferns in the corners, smaller ones along the edges, and clear in the middle and round the spots
 * that stay so (see frostView).
 */
function freeze(v, full) {
  const { w, h, size: q } = v;
  const ice = {
    w,
    h,
    grid: new Float32Array(w * h),
    when: new Float32Array(w * h).fill(1e9),
    rim: new Float32Array(w * h),
  };
  const r = dice(full ? 77 : 23);
  const more = full ? 1.9 : 1;
  for (const [x0, y0, x1, y1] of v.panes) {
    /** Ferns along one side of a pane, leaning away from its corners. */
    const along = (ax, ay, bx, by, way, long, lean) => {
      const far = Math.hypot(bx - ax, by - ay);
      const many = Math.max(2, Math.round(far / ((full ? 21 : 17) * q)));
      for (let n = 0; n <= many; n++) {
        const t = clamp((n + (r() - 0.5) * 0.6) / many, 0.015, 0.985);
        const corner = Math.abs(t - 0.5) * 2; // (1 in a corner)
        const own = long * more * (0.42 + corner ** 2.4 * 0.75) * (0.7 + r() * 0.55);
        const turn = (0.5 - t) * lean + (r() - 0.5) * 0.5;
        fern(
          ice,
          ax + (bx - ax) * t,
          ay + (by - ay) * t,
          way + turn,
          own,
          (turn > 0 ? -1 : 1) * (0.5 + r() * 1.5),
          r,
          r() * 6
        );
      }
    };
    const reach = Math.min(x1 - x0, y1 - y0);
    along(x0, y0, x0, y1, 0, reach * 0.27, 1.1);
    along(x1, y0, x1, y1, Math.PI, reach * 0.27, -1.1);
    along(x0, y1, x1, y1, -Math.PI / 2, reach * 0.3, -1.1);
    along(x0, y0, x1, y0, Math.PI / 2, reach * 0.2, 1.1);
    if (full)
      // and in between, ever further from the edges
      for (let n = 0; n < ((x1 - x0) * (y1 - y0)) / (150 * q * q); n++) {
        const [x, y] = [x0 + r() * (x1 - x0), y0 + r() * (y1 - y0)];
        const far = fromEdge(v, x, y);
        const way = Math.atan2((y0 + y1) / 2 - y, (x0 + x1) / 2 - x) + (r() - 0.5) * 2;
        fern(ice, x, y, way, (12 + r() * 18) * q, (r() - 0.5) * 3, r, far * 0.95);
      }
  }
  // the breath on the glass: a rim along the frame, or all of it
  for (let j = 0, k = 0; j < h; j++)
    for (let i = 0; i < w; i++, k++) {
      const far = fromEdge(v, i, j);
      if (far < 0) continue;
      const lump = (noise(i / 5, j / 5, 17) - 0.5) * 7;
      if (full) {
        ice.rim[k] = 1.25 + (cloudy(i / 9, j / 9, 61) - 0.5) * 0.5;
        ice.when[k] = Math.min(ice.when[k], far * 1.05 + lump * 1.5 + 8);
      } else ice.rim[k] = clamp(1 - (far / q + lump) / 9);
    }
  if (full) return ice;
  for (const [cx, cy, rx, ry] of v.clear)
    for (let j = Math.max(0, Math.floor(cy - ry * 1.5)); j < Math.min(h, cy + ry * 1.5); j++)
      for (let i = Math.max(0, Math.floor(cx - rx * 1.5)); i < Math.min(w, cx + rx * 1.5); i++) {
        const d = Math.hypot((i - cx) / rx, (j - cy) / ry) + (noise(i / 4, j / 4, 51) - 0.5) * 0.5;
        if (d > 1.25) continue;
        const k = j * w + i;
        ice.rim[k] *= clamp((d - 0.9) * 2.8);
        if (d < 1) ice.grid[k] = 0;
      }
  return ice;
}

/** How much ice there is round each dot: the mean of the dots up to `far` away. */
function spread(grid, w, h, far) {
  const [rows, out] = [new Float32Array(w * h), new Float32Array(w * h)];
  const many = far * 2 + 1;
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      let n = 0;
      for (let a = -far; a <= far; a++) n += grid[j * w + clamp(i + a, 0, w - 1)];
      rows[j * w + i] = n / many;
    }
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      let n = 0;
      for (let a = -far; a <= far; a++) n += rows[clamp(j + a, 0, h - 1) * w + i];
      out[j * w + i] = n / many;
    }
  return out;
}

export const PARTS_OF_ICE = 9; // how many numbers each dot of ice has: see `glaze`
export const ROUND = 1024; // how finely it's said where a dot is in the row of an opal's colours
/**
 * The ice as a list, { w (how many dots), h: 1, dots }: for each dot PARTS_OF_ICE numbers. Which dot it is (times 4); how much is left of what's behind
 * it; how much it has of its own colour in the row of an opal's, and where in that row it is (0 to ROUND); what white (red, green, blue) comes on
 * top of that; when it freezes; and when it has melted again (both 0 to 1). warm: how far the sun gets, for its light on the ice.
 */
function glaze(v, ice, full) {
  const { w, h, grid, rim, when } = ice;
  const soft = spread(grid, w, h, Math.round(3.4 * v.size));
  const [sx, sy] = v.suns[full ? 1 : 0];
  const last = full ? Math.min(w, h) * 0.56 + 14 : 1;
  const runs = full ? runsIn(v) : [];
  const out = [];
  for (let j = 0, k = 0; j < h; j++)
    for (let i = 0; i < w; i++, k++) {
      if (fromEdge(v, i, j) < 0) continue;
      const breath = steps(clamp((soft[k] - 0.05) * 0.95) * 0.5 + rim[k] * 0.62, i, j);
      const thin = Math.min(0.97, breath); // (how much of what's behind it the breath on the glass hides)
      const much = grid[k] ? (grid[k] > 0.7 ? 0.96 : 0.74) : 0; // (and the fern on top of that)
      // (a fine blue line under the thickest stems, so that they stand off the snow)
      const under = j && !grid[k] && grid[k - w] > 0.7 ? (grid[k - w] > 0.9 ? 0.4 : 0.22) : 0;
      if (thin < 0.02 && !much && !under) continue;
      const near = clamp(1 - Math.hypot(i - sx, j - sy) / (120 * v.size)) * 0.34;
      const white = grid[k] > 0.9 ? 0.72 : grid[k] > 0.7 ? 0.3 : 0.1;
      const left = (1 - thin) * (1 - much) * (1 - under);
      const film = (0.84 * thin * (1 - much) + (1 - white) * (1 - near) * much) * (1 - under);
      const pale = (0.16 * thin * (1 - much) + white * (1 - near) * much) * (1 - under) * 255;
      const warm = near * much * (1 - under);
      const at = (i * 0.7 + j) / (76 * v.size) + (cloudy(i / 30, j / 30, 5) - 0.5) * 1.3;
      let melts = 1;
      if (full) {
        // it melts from where the sun stands, and round the (warm) birds; and drops that run down take the ice on their way with them
        let far = Math.hypot(i - sx, (j - sy) * 0.8) / (Math.max(w, h) * 0.8);
        for (const [x, y, big] of v.birds)
          far = Math.min(far, Math.max(0, Math.hypot(i - x, (j - y + big) * 1.1) / big - 2) / 9 + 0.1);
        melts = clamp(far + (cloudy(i / 11, j / 15, 71) - 0.5) * (far < 0.16 ? 0.16 : 0.5));
        for (const [x, y, from, fast] of runs)
          if (Math.abs(i - x - Math.round(Math.sin(j / 9 + x) * 1.2)) < 1.6 && j > y)
            melts = Math.min(melts, from + (j - y) / fast);
      }
      out.push(
        k * 4,
        left,
        film,
        (((at % 1) + 1) % 1) * ROUND,
        pale + warm * 255 + under * 112,
        pale + warm * 244 + under * 126,
        pale + warm * 222 + under * 200,
        full ? clamp(when[k] / last) : 0,
        melts
      );
    }
  return { w: out.length / PARTS_OF_ICE, h: 1, dots: Float32Array.from(out) };
}
/** The drops that run down the glass as the ice melts: [column, the row each begins at, when (0 to 1), and how many rows it goes in all that time]. */
export function runsIn(v) {
  const r = dice(91);
  const many = Math.round(v.w / (11 * v.size));
  // (spread out evenly, each a little to the side of its place)
  return Array.from({ length: many }, (_, n) => {
    const x = Math.round(((n + 0.2 + r() * 0.6) / many) * v.w);
    return [x, Math.round(v.h * (0.04 + r() * 0.5)), 0.05 + r() * 0.45, v.h * (1.3 + r() * 1.2)];
  });
}
/** Where the ice glitters: spots on its thickest stems, [column, row] each. */
function glintsIn(v, ice, many) {
  const r = dice(31);
  const found = [];
  for (let n = 0; n < 9000 && found.length < many; n++) {
    const [i, j] = [Math.floor(r() * v.w), Math.floor(r() * v.h)];
    if (ice.grid[j * v.w + i] > 0.75 && fromEdge(v, i, j) > 1) found.push([i, j]);
  }
  return found;
}

// ---------------- the cardinals ----------------

// how one can look while it sits (see cardinalDots), and where its wings are when it flies: POSE says which is which
const POSES = [
  {},
  { shut: true },
  { look: 1 },
  { look: -0.6 },
  { sing: true },
  { sing: true, shut: true, flick: 1 },
  { flick: 1 },
];
export const POSE = { still: 0, shut: 1, away: 2, ahead: 3, sings: 4, calls: 5, flicks: 6 };
export const BEATS = [1, 0.45, -0.3, -0.9, -0.2, 0.5]; // (a wing, up and down again)
/** Pictures of a bird next to each other, from their dots: { w, h, dots, one (how wide each is), x, y (where its left top corner goes, from its middle) }. */
function sheetOf(poses) {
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
  return { w, h, dots, one, x: x0, y: y0 };
}

/** Paint the garden: the sky, the trees far off, the snow, the cottage, the firs and the fence. */
function garden(s, v) {
  const { w, h, size: q } = v;
  sky(s, v);
  const r = dice(12);
  // far trees, in two rows, and the snow
  const rows = v.wide
    ? [
        [26, 0.462, 15, 400, 3],
        [17, 0.478, 19, 350, 5],
      ]
    : [
        [12, 0.5, 12, 400, 3],
        [8, 0.515, 15, 350, 5],
      ];
  for (const [many, row, big, z, own] of rows)
    for (let n = 0; n < many; n++) {
      const x = ((n + 0.5 + (r() - 0.5) * 0.9) / many) * w;
      const reach = big * (0.6 + r() * 0.6) * q;
      farTree(s, x, h * row + 3, reach * 0.62, reach * 0.72, z - r(), own * 20 + n);
    }
  snowfield(s, v);
  cottage(s, v, v.house, 100);
  const firs = v.wide
    ? [
        [0.628, 0.52, 44, 3],
        [0.665, 0.53, 28, 5],
        [0.8, 0.51, 46, 7],
        [0.84, 0.53, 32, 9],
        [0.06, 0.53, 50, 11],
        [0.115, 0.55, 34, 13],
        [0.93, 0.56, 62, 15],
        [0.38, 0.515, 36, 17],
      ]
    : [
        [0.045, 0.545, 34, 3],
        [0.53, 0.54, 26, 5],
        [0.95, 0.56, 42, 7],
      ];
  for (const [x, y, tall, n] of firs) fir(s, x * w, y * h, tall * q, 85 - n * 0.1, n);
  if (v.wide)
    for (const [a, b] of [
      [0.02, 0.5],
      [0.5, 0.99],
    ])
      fence(s, v, w * a, w * b, (i) => bank(v, i, 0.6 * h, 5 * q, 5), 60);
}

/** How many pieces frostPictures gives. */
export const PARTS = 9;
/**
 * Paint the scene, in pieces: the garden at dawn, and in the morning; the map of what's where (see `plate`), with the letter wheel's place and where the ice
 * glitters; the ice that's always there; the ice of a win; and the cardinals: the two on their branches, and two that fly.
 */
export function* frostPictures(w, h, wheel = wheelIn(w, h), look = {}) {
  const v = frostView(w, h, wheel, look);
  const s = plate(w, h, 2);
  garden(s, v);
  for (const one of v.branches) branch(s, ...one);
  if (v.glass)
    for (const one of [
      v.bar,
      [0, 0, w, v.thick],
      [0, h - v.thick, w, h],
      [0, 0, v.thick, h],
      [w - v.thick, 0, w, h],
    ])
      bar(s, ...one);
  const [dawn, morning, map] = s.pictures;
  const [usual, full] = v.glass ? [freeze(v, false), freeze(v, true)] : [];
  yield dawn;
  yield morning;
  yield {
    ...map,
    wheel,
    glints: usual ? glintsIn(v, usual, v.wide ? 60 : 30) : [],
    glitter: full ? glintsIn(v, full, v.wide ? 150 : 70) : [],
  };
  const none = { w: 0, h: 1, dots: new Float32Array(0) };
  yield usual ? glaze(v, usual, false) : none;
  yield full ? glaze(v, full, true) : none;
  for (const [, , size, look] of v.birds)
    yield sheetOf(POSES.map((pose) => cardinalDots(size, { ...look, ...pose })));
  for (const hen of [false, true])
    yield sheetOf(BEATS.map((beat) => flyingDots((v.wide ? 6 : 5) * v.size, beat, { hen, flip: true })));
}
