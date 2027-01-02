// Bamboo's background: a sunlit grove with a family of pandas, painted in ink and a few colours on rice paper
// (js/ink.js is the brush). Everything that moves by itself is a picture of its own, see-through round its edges: a part of
// a stalk, a panda's head, the tube of the fountain. grovePlan() says what the pictures are and where they go; the page
// (js/backgrounds-bamboo.js) puts them there and moves them, and grovePictures() paints them, in a worker (js/painting.js).
//
// Places and sizes are in px of the window, and the animals' in units of their own (see frame).
import {
  cloudy,
  clamp,
  dice,
  dry,
  ease,
  fade,
  film,
  hair,
  inkOf,
  noise,
  oval,
  paper,
  patch,
  rgb,
  stroke,
  wash,
} from './ink.js';
import { roomBeside } from './pixel-paint.js';

// the inks: what a full brush of each leaves on white paper
const INK = inkOf('#171b12');
const SOOT = inkOf('#3d4434'); // thinned
const PINE = inkOf('#2f4d1d');
const LEAF = inkOf('#587f1e');
const PERIDOT = inkOf('#94b524');
const LIME = inkOf('#bcd03c');
const JADE = inkOf('#8fb88c'); // far off
const GOLD = inkOf('#c9a02c');
const STONE = inkOf('#7c8674');
const WATER = inkOf('#8fc3bb');
// what covers
const PAPER = rgb('#f4f5d6');
const SEAL = rgb('#c8402e');
const WHITE = rgb('#fffef6');
const SUN = rgb('#fffbd2');
const MIST = rgb('#fdfcec');
const BLACK = rgb('#23271d'); // the pandas' (it covers, so that one leg over another is no darker)
const GLEAM = rgb('#5d6350'); // light on their black fur
const SOLE = rgb('#6a6558');
// about what the pieces are put over (see dry)
const AIR = '#e8edab';
const GREEN = '#cbd96a';

/** What's needed to paint with `k` dots to a px: places and widths in px, as dots. */
const at = (k) => (pts) => pts.map((p) => p.map((n) => n * k));

// ---------------- bamboo ----------------

/**
 * The joints of a stalk, from its foot up: [x, y, half as wide as it is there] each. x and low: where it stands; top: how high it
 * goes; tilt: how far it leans, in px for each px up; half: half as wide as it is; long: how long a piece is.
 */
function jointsOf({ x, low, top, tilt = 0, half, long, seed }) {
  const r = dice(seed);
  /** Where its middle is at this height. */
  const mid = (y) => x + (low - y) * tilt + Math.sin((y + seed * 40) / 260) * half * 0.35;
  const joints = [[mid(low), low, half]];
  for (let y = low, n = 0; y > top; n++) {
    y -= long * (0.82 + r() * 0.3) * clamp(0.62 + n * 0.16, 0.62, 1.1);
    joints.push([mid(y), y, half * clamp(1.04 - n * 0.025, 0.72, 1)]);
  }
  return joints;
}

/**
 * Paint a stalk from one of its joints up to another: a stroke for each piece, and a dark ring at each joint but its foot. look: ink,
 * load and the rest of the brush (stroke()); solid: how much it covers what's behind it, 0 to 1; rings: how dark those are.
 */
function stalk(s, k, joints, from, to, seed, { ink, load, rings = 0, solid = 0, ...brush }) {
  const r = dice(seed + from * 7);
  const P = at(k);
  for (let n = from; n < to; n++) {
    const [[x0, y0], [x1, y1, q]] = [joints[n], joints[n + 1]];
    /** The middle, this far up this piece. */
    const mid = (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t];
    const pts = P([
      [...mid(0), q * 1.07],
      [...mid(0.08), q * 0.98],
      [...mid(0.5), q * 0.93],
      [...mid(0.92), q * 0.99],
      [x1, y1 + q * 0.16, q * 1.08],
    ]);
    if (solid)
      stroke(s, pts, { white: PAPER, load: [solid, solid], flat: true, rim: 0, step: 9 * k, rough: 0.2 });
    const n0 = load * (0.86 + r() * 0.28);
    stroke(s, pts, { ink, load: [n0, n0 * 0.92], flat: true, seed: seed * 31 + n, step: 9 * k, ...brush });
  }
  if (!rings) return;
  for (let n = Math.max(1, from); n < to; n++) {
    // the ring at a joint: one quick dark stroke, pressed down at both ends
    const [x, y] = joints[n];
    const q = joints[n][2] * (n > from ? 1 : 1.02);
    const lift = q * 0.22;
    stroke(
      s,
      P([
        [x - q * 1.16, y - lift, q * 0.1],
        [x - q * 0.8, y + lift * 0.5, q * 0.17],
        [x, y + lift * 1.1, q * 0.09],
        [x + q * 0.8, y + lift * 0.4, q * 0.18],
        [x + q * 1.2, y - lift * 1.3, q * 0.08],
      ]),
      { ink: INK, load: [rings, rings], dry: 0.18, hairs: 4, seed: seed + n, step: 3 * k, rough: 0.4 }
    );
  }
}

/** One leaf, hanging from (x, y) this way (`turn`: 0 is right, a quarter turn is down), `long` px. */
function leaf(s, k, x, y, turn, long, ink, load, seed, { soft = 0.7, slim = 0.082, dryness = 0.16 } = {}) {
  const r = dice(seed);
  const bend = (r() - 0.5) * long * 0.17;
  const half = long * slim * (0.85 + r() * 0.3);
  const [c, q] = [Math.cos(turn), Math.sin(turn)];
  /** A point of it: how far down it, and how far to the side. */
  const p = (t, b, w) => [(x + c * long * t - q * b) * k, (y + q * long * t + c * b) * k, w * k];
  stroke(
    s,
    [
      p(0, 0, 0.45),
      p(0.1, bend * 0.15, half * 0.34),
      p(0.3, bend * 0.6, half * 0.95),
      p(0.5, bend, half * 0.92),
      p(0.74, bend * 0.9, half * 0.5),
      p(0.9, bend * 0.5, half * 0.18),
      p(1, 0, 0.12),
    ],
    {
      ink,
      load: [load, load * 0.78],
      dry: dryness * (0.4 + r()),
      lean: r() < 0.5 ? 0.35 : -0.35,
      hairs: 6,
      seed,
      step: 4 * k,
      soft: soft * Math.max(1, k * 0.6),
      rough: 0.35 * k,
    }
  );
}

/** A tuft of leaves that hang from one spot, like a hand with its fingers spread: turn: which way its middle one points. */
function tuft(s, k, x, y, turn, long, many, ink, load, seed, look) {
  const r = dice(seed);
  const spread = 0.34 + 0.09 * many;
  for (let i = 0; i < many; i++) {
    const t = many === 1 ? 0 : (i / (many - 1)) * 2 - 1;
    const own = long * (1 - Math.abs(t) * 0.34) * (0.82 + r() * 0.36);
    const [a, b] = [x + (r() - 0.5) * long * 0.08, y + (r() - 0.5) * long * 0.06];
    const way = turn + t * spread + (r() - 0.5) * 0.2;
    leaf(s, k, a, b, way, own, ink, load * (0.8 + r() * 0.35), seed * 13 + i, look);
  }
}

/** A thin twig through these points, and tufts of leaves along it: `down`: which way those hang. */
function bough(s, k, pts, { half = 1.5, long = 54, ink, load = 0.9, seed, tufts = 5, down = 1.5 }) {
  const r = dice(seed);
  stroke(s, at(k)(pts.map(([x, y], i) => [x, y, half * (1 - (i / (pts.length - 1)) * 0.7)])), {
    ink,
    load: [load, load * 0.8],
    dry: 0.25,
    hairs: 3,
    seed,
    step: 5 * k,
    rough: 0.4 * k,
  });
  for (let i = 0; i < tufts; i++) {
    const t = ((i + 0.6 + r() * 0.4) / tufts) * (pts.length - 1);
    const n = Math.min(pts.length - 2, Math.floor(t));
    const [a, b] = [pts[n], pts[n + 1]];
    const way = Math.atan2(b[1] - a[1], b[0] - a[0]);
    tuft(
      s,
      k,
      a[0] + (b[0] - a[0]) * (t - n),
      a[1] + (b[1] - a[1]) * (t - n),
      down * 0.62 + way * 0.38 + (r() - 0.5) * 0.7,
      long * (0.75 + r() * 0.4),
      3 + Math.floor(r() * 3),
      ink,
      load,
      seed * 7 + i
    );
  }
}

// ---------------- pandas ----------------

/**
 * Turns places in an animal's (or a thing's) own units into px: its (0, 0) is at (x, y), a unit is `size` px, it's turned by `turn`
 * (radians), and with flip: -1 it looks the other way. A third number of a point is a width, and stays one.
 */
function frame(x, y, size, turn = 0, flip = 1) {
  const [c, q] = [Math.cos(turn), Math.sin(turn)];
  /** Places in its own units, put where it is. */
  return (pts) =>
    // (mirrored if it's asked for, and turned; a width grows along)
    pts.map(([a, b, w]) => [
      x + (a * flip * c - b * q) * size,
      y + (a * flip * q + b * c) * size,
      ...(w === undefined ? [] : [w * size]),
    ]);
}
/** The box (whole px) that holds this part of a frame: its left, top, right and bottom in units. */
function boxIn(F, [x0, y0, x1, y1]) {
  const pts = F([
    [x0, y0],
    [x1, y0],
    [x0, y1],
    [x1, y1],
  ]);
  const [xs, ys] = [0, 1].map((i) => pts.map((p) => p[i]));
  return [
    Math.floor(Math.min(...xs)),
    Math.floor(Math.min(...ys)),
    Math.ceil(Math.max(...xs)),
    Math.ceil(Math.max(...ys)),
  ];
}

/**
 * Soft fur along the edge of a closed shape (px): short hairs, lying nearly flat, all combed the same way.
 * white: a colour that covers, in place of ink; every: how far apart they are; from, to: which part of the edge, 0 to 1.
 */
function fur(
  s,
  k,
  pts,
  { ink, white, load = 0.8, long = 5, every = 1.5, thick = 0.6, seed = 1, from = 0, to = 1 }
) {
  const r = dice(seed);
  const n = pts.length;
  const [cx, cy] = [pts.reduce((q, p) => q + p[0], 0) / n, pts.reduce((q, p) => q + p[1], 0) / n];
  for (let i = 0; i < n; i++) {
    if (i / n < from || i / n >= to) continue;
    const [a, b, c, d] = [pts[(i + n - 1) % n], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]];
    const many = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / every));
    for (let j = 0; j < many; j++) {
      const t = (j + r()) / many;
      /** The edge itself, as smooth as patch() has it. */
      const on = (q) =>
        0.5 *
        (2 * b[q] +
          (c[q] - a[q]) * t +
          (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t +
          (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t);
      const [x, y] = [on(0), on(1)];
      const out = Math.atan2(y - cy, x - cx);
      // (combed down: to the right on the right side, to the left on the left)
      const way = out + Math.sign(Math.cos(out)) * (0.75 + (r() - 0.5) * 0.5);
      const own = long * (0.55 + r() * 0.75);
      const [px, py] = [
        x - Math.cos(way) * own * 0.55 - Math.cos(out) * thick,
        y - Math.sin(way) * own * 0.55 - Math.sin(out) * thick,
      ];
      hair(s, px * k, py * k, way, own * 1.1 * k, thick * k, { ink, white, load, soft: 0.6 * k });
    }
  }
}

/** A shape with one even colour that covers: points in px. Most of a panda is made of these. */
const plain = (s, k, pts, white, { soft = 0.8, rough = 0.5, load = 1, ...more } = {}) =>
  patch(s, at(k)(pts), { white, load, soft: soft * k, rough: rough * k, rim: 0, mottle: 0, ...more });

/** The black patches round a panda's eyes, drooping to the sides, and the eyes in them: open, or shut (two little arches: it's enjoying this). */
function eyes(s, k, F, seed, shut) {
  for (const side of [-1, 1]) {
    /** An oval of its eye, this far from the patch's place. */
    const round = (a, b, rx, ry) => F(oval(side * 18.5 + a, b, rx, ry));
    plain(s, k, F(oval(side * 22, 1, 10.5, 15, side * -0.62)), BLACK, {
      rough: 0.4,
      lump: 2 * k,
      seed: seed + side,
    });
    if (shut) {
      const lid = F([
        [side * 20 - 6, 1.5, 0.7],
        [side * 20 - 3.4, -2.6, 1.25],
        [side * 20, -4, 1.4],
        [side * 20 + 3.4, -2.6, 1.25],
        [side * 20 + 6, 1.5, 0.7],
      ]);
      stroke(s, at(k)(lid), {
        white: WHITE,
        load: [0.95, 0.95],
        hairs: 2,
        rim: 0,
        step: 2 * k,
        soft: 0.5 * k,
        rough: 0,
      });
      continue;
    }
    plain(s, k, round(0.6, -2.6, 4.9, 5.2), rgb('#9d8f6c'), { load: 0.85, soft: 0.6, rough: 0 });
    plain(s, k, round(0.6, -2.9, 3.9, 4.2), rgb('#0c0e09'), { soft: 0.5, rough: 0 });
    plain(s, k, round(2.1, -4.7, 1.75, 1.75), WHITE, { soft: 0.35, rough: 0 });
    plain(s, k, round(-1.1, -0.9, 0.8, 0.8), WHITE, { load: 0.8, soft: 0.35, rough: 0 });
  }
}

/** A panda's head, its middle at (0, 0) of `F` (about 104 x 88 in its units), `q` px to a unit. shut: its eyes are. */
function head(s, k, F, q, seed, shut = false) {
  /** Places on it, in dots of the sheet. */
  const P = (pts) => at(k)(F(pts));
  for (const side of [-1, 1]) {
    const ear = F(oval(side * 39, -36, 15.5, 14.5, side * 0.5));
    plain(s, k, ear, BLACK, { soft: 0.9, rough: 0.6, lump: 2.6 * k, seed: seed + side });
    fur(s, k, ear, { white: BLACK, load: 0.9, long: 7 * q, thick: 0.9 * q + 0.2, seed: seed + 9 + side });
    plain(s, k, F(oval(side * 39, -35, 7.5, 7, side * 0.5)), GLEAM, { load: 0.45, soft: 3 * q, rough: 0 });
  }
  const face = F([
    [0, -42],
    [26, -39],
    [45, -22],
    [54, 2],
    [47, 24],
    [27, 38],
    [0, 42],
    [-27, 38],
    [-47, 24],
    [-54, 2],
    [-45, -22],
    [-26, -39],
  ]);
  const shade = [
    [20, 38],
    [44, 26],
    [54, 4],
    [46, -18],
    [44, 6],
    [30, 24],
    [4, 34],
    [-16, 36],
    [0, 42],
  ];
  plain(s, k, face, WHITE);
  patch(s, P(shade), { ink: STONE, load: 0.2, soft: 3.5 * k * q, rough: 0.5, rim: 0, seed });
  fur(s, k, face, { white: WHITE, load: 1, long: 8 * q, thick: q + 0.2, seed: seed + 2 });
  fur(s, k, face, {
    ink: SOOT,
    load: 0.34,
    long: 7.5 * q,
    every: 1.9,
    thick: 0.4 * q + 0.15,
    seed: seed + 3,
  });
  eyes(s, k, F, seed + 20, shut);
  // nose and mouth
  const nose = [
    [-7.5, 12],
    [0, 10],
    [7.5, 12],
    [4, 18],
    [0, 20],
    [-4, 18],
  ];
  plain(s, k, F(nose), BLACK, { soft: 0.5, rough: 0.1, step: 2 * k });
  for (const line of [
    [
      [0, 19, 0.9],
      [0, 24, 0.9],
    ],
    [
      [-10, 24, 0.5],
      [-6, 27.5, 1.1],
      [0, 24, 0.9],
      [6, 27.5, 1.1],
      [10, 24, 0.5],
    ],
  ])
    stroke(s, P(line), { ink: INK, load: [0.88, 0.88], rim: 0, step: 2 * k, soft: 0.5 * k });
}

/** A black arm or leg through these points (in the panda's units): furry at its edges, with a little light along its top. */
function limb(s, k, F, pts, seed, light = 0.5) {
  const line = at(k)(F(pts));
  stroke(s, line, {
    white: BLACK,
    load: [1.2, 1.2],
    hairs: 14,
    rim: 0,
    soft: k,
    rough: 0.7 * k,
    seed,
    step: 4 * k,
  });
  const r = dice(seed + 5);
  /** A hair in its fur, whose middle is at (x, y), lying this way: `own` units long. */
  const lay = (x, y, way, own, thick, white, load) => {
    const [[ax, ay], [bx, by]] = F([
      [x - Math.cos(way) * own * 0.5, y - Math.sin(way) * own * 0.5],
      [x + Math.cos(way) * own * 0.55, y + Math.sin(way) * own * 0.55],
    ]);
    const [, , half] = F([[0, 0, thick]])[0];
    const [dx, dy] = [bx - ax, by - ay];
    hair(s, ax * k, ay * k, Math.atan2(dy, dx), Math.hypot(dx, dy) * k, half * k, {
      white,
      load,
      soft: 0.6 * k,
    });
  };
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b] = [pts[i], pts[i + 1]];
    const way = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const many = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.7);
    /** A spot this far along, and this far out towards `e`. */
    const spot = (t, e, d) => [
      a[0] + (b[0] - a[0]) * t + Math.cos(e) * d,
      a[1] + (b[1] - a[1]) * t + Math.sin(e) * d,
    ];
    for (let j = 0; j < many; j++) {
      const t = ((j + r()) / many) * (light ? 0.86 : 1);
      const w = a[2] + (b[2] - a[2]) * t;
      for (const side of [-1, 1])
        lay(
          ...spot(t, way + side * 1.571, w * 0.97),
          way + side * (0.45 + r() * 0.4),
          7 + r() * 5,
          1.1,
          BLACK,
          0.95
        );
      // the light on it, from above
      const e = way + (Math.sin(way + 1.571) < 0 ? 1.571 : -1.571);
      if (light && r() < 0.8)
        lay(
          ...spot(t, e, w * (0.35 + r() * 0.5)),
          way + (r() - 0.5) * 0.2,
          6 + r() * 5,
          0.8,
          GLEAM,
          light * (0.25 + r() * 0.4)
        );
    }
  }
}

/** A panda's white body: a closed shape (px), with a little shade on it (`shade`: another shape, px, and how soft). */
function torso(s, k, pts, q, seed, shade, soft, { to = 1 } = {}) {
  plain(s, k, pts, WHITE, { soft: 0.85 });
  patch(s, at(k)(shade), { ink: STONE, load: 0.29, soft: soft * k, rough: 0.8, rim: 0, seed });
  fur(s, k, pts, { white: WHITE, load: 1, long: 9.5 * q, thick: q + 0.2, seed: seed + 4, to });
  fur(s, k, pts, {
    ink: SOOT,
    load: 0.34,
    long: 8.5 * q,
    every: 1.9,
    thick: 0.4 * q + 0.15,
    seed: seed + 5,
    to,
  });
}
/** The shade that an animal throws on the moss: an oval of its frame. */
const shadow = (s, k, F, q, oval, seed) =>
  patch(s, at(k)(F(oval)), {
    ink: PINE,
    load: 0.5,
    soft: 10 * k * q,
    rough: 2 * k * q,
    lump: 12 * k * q,
    rim: 0,
    seed,
  });
/** The sole of a foot, and its toes: [x, y, rx, ry, turn] each, in units. */
const sole = (s, k, F, ovals) =>
  ovals.forEach(([x, y, rx, ry, turn = 0]) =>
    plain(s, k, F(oval(x, y, rx, ry, turn)), SOLE, { load: 0.73, soft: 0.8, rough: 0.2 })
  );

/** The mother, sitting, but for her head and arms: her seat is at (0, 0) of F, and she's about 205 units tall. */
function seat(s, k, F, q) {
  shadow(s, k, F, q, oval(4, -2, 92, 15), 4);
  const body = [
    [-30, -128],
    [0, -134],
    [32, -128],
    [58, -96],
    [68, -56],
    [58, -18],
    [30, -2],
    [0, 2],
    [-32, -2],
    [-60, -18],
    [-69, -56],
    [-57, -96],
  ];
  const shade = [
    [30, -110],
    [56, -94],
    [66, -56],
    [56, -18],
    [26, -4],
    [-20, -4],
    [10, -16],
    [34, -34],
    [42, -66],
  ];
  torso(s, k, F(body), q, 9, F(shade), 8 * q);
  // the black across her shoulders
  const shoulders = [
    [-58, -98],
    [-50, -122],
    [-22, -134],
    [0, -136],
    [22, -134],
    [50, -122],
    [58, -98],
    [40, -94],
    [20, -106],
    [0, -110],
    [-20, -106],
    [-40, -94],
  ];
  plain(s, k, F(shoulders), BLACK, { soft: 1.2, rough: 1, seed: 13 });
  // her legs, and the soles of her feet
  for (const side of [-1, 1]) {
    const leg = [
      [side * 54, -26, 20],
      [side * 66, -20, 21],
      [side * 74, -20, 22],
    ];
    limb(s, k, F, leg, 34 + side * 3);
  }
  for (const side of [-1, 1]) {
    const foot = F(oval(side * 73, -26, 21, 26, side * 0.18));
    plain(s, k, foot, BLACK, { soft: 1, rough: 0.6, seed: 17 + side });
    fur(s, k, foot, { white: BLACK, load: 0.95, long: 8 * q, thick: q + 0.2, seed: 70 + side });
    const toes = [
      [-11, -36],
      [-3.5, -41],
      [5, -40],
      [12, -34],
    ].map(([a, b]) => [side * 74 + a, b, 3.4, 3.8]);
    sole(s, k, F, [[side * 74, -18, 10.5, 8.5], ...toes]);
  }
}
const NECK = [0, -168]; // where the mother's head is
/** The mother's head, with a leaf in her mouth. */
function munching(s, k, F, q, flip) {
  const [[x, y]] = F([NECK]);
  const HF = frame(x, y, q, 0.05 * flip, flip);
  head(s, k, HF, q, 51, true);
  const [[mx, my]] = HF([[7, 26]]);
  leaf(s, k, mx, my, flip > 0 ? 0.55 : Math.PI - 0.55, 30 * q, LEAF, 1.1, 88, { slim: 0.13 });
}
/** The stem she's eating, its leaves beside her cheek, and her arms round it: one paw holds it below, the other up by her cheek. */
function stem(s, k, F, q, flip) {
  const pts = at(k)(
    F([
      [-36, -62, 3.2],
      [-14, -88, 3.2],
      [22, -116, 2.9],
      [62, -140, 2.2],
      [84, -150, 1.4],
    ])
  );
  stroke(s, pts, { white: rgb('#e9efc4'), load: [1, 1], rim: 0, step: 4 * k });
  stroke(s, pts, { ink: LEAF, load: [1.1, 1], lean: 0.4, middle: 0.3, hairs: 5, seed: 5, step: 4 * k });
  for (const [a, b, turn, long, ink] of [
    [60, -139, -1.25, 48, PERIDOT],
    [70, -144, -0.75, 54, LEAF],
    [83, -150, -0.1, 52, PINE],
    [74, -146, 0.55, 50, PERIDOT],
    [62, -140, 1.05, 40, LEAF],
  ]) {
    const [[px, py]] = F([[a, b]]);
    leaf(s, k, px, py, flip > 0 ? turn : Math.PI - turn, long * q, ink, 1, 61 + long, { slim: 0.1 });
  }
  const arms = [
    [
      [-50, -108, 17],
      [-57, -84, 17],
      [-38, -66, 16],
      [-22, -78, 14],
    ],
    [
      [50, -106, 17],
      [60, -88, 17],
      [44, -84, 16],
      [26, -108, 14],
    ],
  ];
  arms.forEach((arm, i) => limb(s, k, F, arm, 41 + i * 2));
}

/** A cub that hugs a stalk (whose middle is at x = 0 of F, and g wide each way, in units), but for its head: its seat is at y = 0. */
function clinging(s, k, F, q, g) {
  // the paws that come round from behind the stalk
  for (const [b, w] of [
    [-74, 9],
    [-31, 9.5],
  ]) {
    const paw = F([
      [g - 2, b - w],
      [g + 6, b - w * 0.8],
      [g + 9.5, b],
      [g + 6, b + w * 0.8],
      [g - 2, b + w],
    ]);
    plain(s, k, paw, BLACK, { soft: 0.9, step: 3 * k });
    fur(s, k, paw, { white: BLACK, load: 0.9, long: 6 * q, thick: 0.9 * q, seed: -b, to: 0.8 });
  }
  const body = [
    [-g - 4, -76],
    [-g - 24, -80],
    [-g - 45, -66],
    [-g - 54, -40],
    [-g - 46, -14],
    [-g - 26, -4],
    [-g - 4, -10],
    [-g + 1, -40],
  ];
  const shade = [
    [-g - 52, -46],
    [-g - 46, -14],
    [-g - 26, -4],
    [-g - 4, -10],
    [-g - 22, -18],
    [-g - 38, -32],
  ];
  torso(s, k, F(body), q, 10, F(shade), 4 * q, { to: 0.8 });
  // tail, legs and arms round the stalk
  plain(s, k, F(oval(-g - 50, -14, 7, 6)), WHITE, { rough: 0.6 });
  const limbs = [
    [
      [-g - 32, -16, 13],
      [-g - 12, -23, 12],
      [g - 3, -17, 10.5],
    ],
    [
      [-g - 34, -70, 12],
      [-g - 14, -65, 11],
      [g - 3, -60, 9.5],
    ],
  ];
  limbs.forEach((pts, i) => limb(s, k, F, pts, 71 + i * 2));
}

// the cub that lies on its back, its paws in the air: each of its arms and legs, from where it begins ([x, y, half its width] each)
const PAWS = {
  farLeg: [
    [30, -48, 11],
    [44, -66, 11],
    [52, -78, 11],
  ],
  farArm: [
    [-16, -56, 10],
    [-12, -74, 10],
    [-16, -86, 9.5],
  ],
  nearLeg: [
    [32, -30, 13],
    [52, -42, 13],
    [64, -56, 13],
  ],
  nearArm: [
    [-22, -46, 11],
    [-2, -62, 11],
    [6, -76, 10.5],
  ],
};
/** Its body: it's on the ground at (0, 0) of F, and about 110 units across. */
function onItsBack(s, k, F, q) {
  const body = [
    [-34, -50],
    [-8, -62],
    [22, -58],
    [44, -40],
    [46, -18],
    [28, -3],
    [0, 0],
    [-28, -4],
    [-40, -24],
  ];
  const shade = [
    [46, -28],
    [44, -14],
    [28, -3],
    [0, 0],
    [-26, -4],
    [0, -12],
    [26, -16],
  ];
  torso(s, k, F(body), q, 14, F(shade), 4 * q);
}

/** A cub curled up into a ball, to roll: its middle at (0, 0) of F, about 46 units each way, and its ears stick out. */
function curled(s, k, F, q) {
  const shade = [
    [10, 42],
    [34, 30],
    [45, 4],
    [38, -20],
    [36, 6],
    [22, 26],
    [-10, 38],
  ];
  torso(s, k, F(oval(0, 0, 45, 45, 0, 14)), q, 24, F(shade), 4 * q);
  for (const side of [-1, 1]) {
    // its legs are drawn up, soles to the front
    limb(
      s,
      k,
      F,
      [
        [side * 36, 16, 12],
        [side * 32, 30, 13],
        [side * 21, 35, 13],
      ],
      101 + side,
      0.3
    );
    const foot = F(oval(side * 20, 35, 13.5, 11.5, side * -0.3));
    plain(s, k, foot, BLACK, { rough: 0.6 });
    sole(s, k, F, [
      [side * 19, 38, 6.4, 4.6, side * -0.3],
      ...[-7, -1, 5].map((a) => [side * 19 + a * side, 30.5 - Math.abs(a + 1) * 0.2, 2.1, 2.3]),
    ]);
  }
  const [[x, y]] = F([[0, -13]]);
  head(s, k, frame(x, y, q * 0.7), q * 0.7, 111, true);
  // and its arms are round its knees
  for (const side of [-1, 1])
    limb(
      s,
      k,
      F,
      [
        [side * 40, -2, 10],
        [side * 36, 14, 10],
        [side * 17, 20, 9],
      ],
      105 + side,
      0.5
    );
}

// ---------------- the ground, and what's on it ----------------

/** A stone of these points (px): a wash, and brushed edges. */
function stone(s, k, pts, seed, load = 0.55) {
  plain(s, k, pts, rgb('#eef0dd'), { rough: 1, lump: 5 * k, seed });
  const [xs, ys] = [0, 1].map((i) => pts.map((p) => p[i]));
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  patch(s, at(k)(pts), {
    ink: STONE,
    // (darker towards its foot, and on the side that's away from the sun)
    load: (x, y) =>
      load * (0.35 + 0.9 * clamp((y / k - y0) / (y1 - y0)) + 0.25 * clamp((x / k - x0) / (x1 - x0))),
    soft: 0.9 * k,
    rough: k,
    lump: 5 * k,
    rim: 0.5,
    mottle: 0.5,
    cloud: 12 * k,
    seed,
  });
}

/** Dots of moss: many little dabs round a spot (px), `wide` and `tall`. */
function moss(s, k, x, y, wide, tall, many, seed) {
  const r = dice(seed);
  for (let i = 0; i < many; i++) {
    const [a, d] = [r() * 6.28, Math.sqrt(r())];
    const q = 0.8 + r() * 1.9;
    patch(s, at(k)(oval(x + Math.cos(a) * d * wide, y + Math.sin(a) * d * tall, q * 1.25, q, r() * 3, 7)), {
      ink: [PINE, LEAF, INK][Math.floor(r() * 3)],
      load: 0.5 + r() * 0.5,
      soft: 0.6 * k,
      rough: 0.3 * k,
      rim: 0,
      mottle: 0,
      seed: seed + i,
      step: 2 * k,
    });
  }
}

/** Blades of grass from a spot (px). */
function grass(s, k, x, y, wide, tall, many, seed, inks = [LEAF, PINE, PERIDOT]) {
  const r = dice(seed);
  for (let i = 0; i < many; i++) {
    const t = r() * 2 - 1;
    const own = tall * (0.5 + r() * 0.6) * (1 - Math.abs(t) * 0.3);
    const lean = t * 0.7 + (r() - 0.5) * 0.5;
    const px = x + t * wide;
    stroke(
      s,
      at(k)([
        [px, y + r() * 3, 0.9],
        [px + lean * own * 0.35, y - own * 0.55, 0.8],
        [px + lean * own * 0.95, y - own, 0.15],
      ]),
      {
        ink: inks[Math.floor(r() * inks.length)],
        load: [0.85, 0.6],
        hairs: 2,
        dry: 0.15,
        seed: seed + i,
        step: 4 * k,
        rough: 0.25 * k,
        rim: 0,
      }
    );
  }
}

// the fountain's tube, in its units: what it turns on, its mouth, and how far it tips (degrees)
const AXLE = [-3, -65.5];
const MOUTH = [28.5, -78.2];
export const TIP = 46;
/** Where its mouth is when it has tipped over. */
const LOW = (() => {
  const a = (TIP * Math.PI) / 180;
  const [x, y] = [MOUTH[0] - AXLE[0], MOUTH[1] - AXLE[1]];
  return [AXLE[0] + x * Math.cos(a) - y * Math.sin(a), AXLE[1] + x * Math.sin(a) + y * Math.cos(a)];
})();
/** How a piece of the fountain is painted: bamboo that covers what's behind it. */
const pipe = (s, k, F) => (pts, ink, load, seed) => {
  const line = at(k)(F(pts));
  stroke(s, line, { white: PAPER, load: [1, 1], flat: true, step: 6 * k, rim: 0 });
  stroke(s, line, {
    ink,
    load,
    seed,
    hairs: 9,
    lean: 0.35,
    middle: 0.4,
    rim: 0.35,
    flat: true,
    dry: 0.08,
    step: 6 * k,
  });
};
/**
 * The bamboo fountain, but for its tube: water runs from a spout into the tube, which tips over when it's full, and then
 * knocks on a stone. Its foot is at (0, 0) of F, and it's about 120 x 150 units.
 */
function fountain(s, k, F, q) {
  /** Places on it, in dots of the sheet. */
  const P = (pts) => at(k)(F(pts));
  const piece = pipe(s, k, F);
  // the dark of the moss behind it, so that it stands out
  for (let i = 0; i < 7; i++) {
    const b = -8 - i * 11;
    const dark = [
      [-84 + i * 9, b + 4, 3],
      [-40 + i * 5, b - 2, 8],
      [30, b - 3, 9],
      [92 - i * 5, b + 4, 2],
    ];
    stroke(s, P(dark), {
      ink: PINE,
      load: [0.55, 0.45],
      dry: 0.5,
      hairs: 14,
      seed: 30 + i,
      step: 8 * k,
      rim: 0,
    });
  }
  // the spout: a post, and a pipe that comes out of it
  const post = [
    [64, 4, 7],
    [64, -60, 6.6],
    [64, -132, 6.8],
  ];
  const spout = [
    [78, -114, 5.2],
    [56, -108, 5],
    [31, -101, 5.2],
  ];
  piece(post, LEAF, [0.9, 0.85], 3);
  piece(spout, PERIDOT, [1.05, 1], 4);
  for (const b of [-36, -82, -124]) {
    const joint = [
      [56.5, b - 1, 0.8],
      [64, b + 1.4, 1.3],
      [71.5, b - 1.4, 0.8],
    ];
    stroke(s, P(joint), { ink: INK, load: [0.9, 0.9], hairs: 2, rim: 0, step: 3 * k });
  }
  // the stone that the tube's heel knocks on, and the post of its axle
  const knock = [
    [-70, -4],
    [-72, -24],
    [-62, -37],
    [-46, -38],
    [-34, -28],
    [-32, -4],
    [-50, 2],
  ];
  const axle = [
    [-3, -10, 4.2],
    [-3, -66, 4.2],
  ];
  stone(s, k, F(knock), 23, 0.9);
  piece(axle, LEAF, [0.9, 0.9], 6);
  // the basin: a round stone with a hollow full of water
  const bowl = [
    [-42, -24],
    [-32, -31],
    [8, -34],
    [46, -31],
    [56, -23],
    [52, -6],
    [34, 4],
    [4, 7],
    [-26, 3],
    [-40, -8],
  ];
  stone(s, k, F(bowl), 21, 0.85);
  const pool = F(oval(8, -23, 41, 8));
  plain(s, k, pool, rgb('#e9f4ea'), { soft: 0.7, rough: 0.3 });
  patch(s, at(k)(pool), {
    ink: WATER,
    load: 0.85,
    soft: 0.7 * k,
    rough: 0.3,
    rim: 0.7,
    mottle: 0.5,
    cloud: 9 * k,
    seed: 4,
  });
  moss(s, k, ...F([[38, 3]])[0], 22 * q, 4 * q, 18, 77);
  moss(s, k, ...F([[-54, 0]])[0], 20 * q, 4 * q, 16, 79);
}
/** The tube that tips, as it is while it fills: its mouth up under the spout, its heel down on the stone. */
function tube(s, k, F) {
  /** Places on it, in dots of the sheet. */
  const P = (pts) => at(k)(F(pts));
  const long = [
    [-52, -45, 7.8],
    [-6, -64, 7.6],
    [28, -78, 8],
  ];
  const joint = [
    [-24, -66, 0.8],
    [-20, -57, 1.4],
    [-26, -48, 0.8],
  ];
  pipe(s, k, F)(long, PERIDOT, [1.1, 1], 7);
  stroke(s, P(joint), { ink: INK, load: [0.9, 0.9], hairs: 2, rim: 0, step: 3 * k });
  patch(s, P(oval(...MOUTH, 4.2, 7.8, -0.4)), { ink: PINE, load: 1, soft: 0.6 * k, rough: 0.3, rim: 0.3 });
  patch(s, P(oval(...AXLE, 2.6, 2.6)), { ink: INK, load: 0.9, soft: 0.6 * k, rough: 0, rim: 0 });
}
/** Running water, through these points (in the fountain's units). */
const water = (s, k, F, pts) =>
  stroke(s, at(k)(F(pts)), { white: WHITE, load: [1, 0.92], hairs: 3, rim: 0, step: 3 * k });

// the seal's letters, in dots: 3 x 4 each
const LETTERS = {
  L: '100100100111',
  E: '111100110111',
  T: '111010010010',
  R: '110101110101',
  S: '111100011111',
  P: '111101111100',
  H: '101101111101',
};
/** The artist's seal: a red square with the game's name cut out of it, three rows of four letters, or if that's too small to read, just its first. (x, y): its middle; px. */
function seal(s, k, x, y, size) {
  const q = size / 2;
  const u = size / 20; // (a dot of its letters)
  const square = [
    [-q, -q],
    [-q * 0.3, -q * 1.02],
    [q * 0.5, -q * 0.98],
    [q, -q],
    [q * 1.02, 0],
    [q, q],
    [0, q * 1.01],
    [-q, q],
    [-q * 1.02, q * 0.2],
  ].map(([a, b]) => [x + a, y + b]);
  plain(s, k, square, SEAL, {
    load: 0.97,
    soft: 0.6,
    rough: 0.7,
    lump: 3 * k,
    mottle: 0.06,
    cloud: 6 * k,
    step: 99 * k,
  });
  const rows = size * k < 36 ? ['L'] : ['LETT', 'ERSP', 'HERE'];
  const dot = rows[1] ? u * 1.25 : u * 3.6;
  // (row by row, cut out in white)
  rows.forEach((row, j) =>
    // (letter by letter)
    [...row].forEach((c, i) =>
      // (and dot by dot)
      [...LETTERS[c]].forEach((on, n) => {
        if (on === '0') return;
        const a = rows[1] ? x - q + (1.55 + i * 4.35) * u : x - dot * 1.5;
        const b = rows[1] ? y - q + (1.35 + j * 6.05) * u : y - dot * 2;
        const [down, right] = [Math.floor(n / 3), n % 3];
        const spot = [a + right * dot, b + down * dot, a + (right + 1) * dot, b + (down + 1) * dot];
        wash(
          s,
          spot.map((side) => Math.round(side * k)),
          null,
          () => 0.95,
          { white: rgb('#fdf6e2') }
        );
      })
    )
  );
}

// ---------------- where things are ----------------

/**
 * Where things are in a window of W x H px, whose letter wheel has its middle at (cx, cy) and is q px each way. Nobody's face may be behind
 * the puzzle or a button: the mother's is in the strip between the crossword and the wheel (beside the wheel in a wide window), and the
 * cubs are in the corners.
 *   unit     how many px there are to one on a phone, or in a wide window that's 800 px high
 *   floor    how high the ground is at x: a slope, with a knoll for the mother to sit on in a wide window
 *   mother, climber, roller, fountain   where each sits, lies or stands: [x, y]
 *   mark     the artist's seal: [x, y, how big]
 */
function lay(W, H, [cx, cy, q]) {
  const wide = W > H * 1.2;
  const unit = wide ? H / 800 : clamp(W / 412, 0.7, 1.7);
  const all = { W, H, wide, unit };
  if (!wide) {
    const [top, low] = [cy - q, cy + q]; // (of the wheel)
    const { small, end } = roomBeside([cx, cy, q, 1], H);
    const aside = small || H > W * 1.9 ? 0.235 : W > H * 0.9 ? 0.2 : 0.14;
    return {
      ...all,
      /** A gentle slope, down to the right. */
      floor: (x) => H * (0.63 + 0.05 * ease(W * 0.2, W, x)) + Math.sin(x / 60) * 3,
      // (the top of her face is 105 units above where she sits, and the climber's 73 above him: both just under the crossword)
      mother: [W * aside, Math.max(Math.min(top + 57 * unit, H * 0.68), end + 105 * unit)],
      // (on a short phone the hint button is right there, so he's below that; on a narrow one, where the wheel nearly reaches the
      // window's edges, his stalk is closer to the edge)
      climber: [
        W * (small && W < H / 2 ? 0.965 : 0.925),
        small ? top + 44 + 75 * unit : Math.max(top + 4 * unit, end + 73 * unit),
      ],
      roller: [W * 0.118, low - (small ? 60 : 53) * unit],
      fountain: [W * 0.885, low - 57 * unit],
      mark: [W * 0.06, H * 0.735, 28 * unit],
    };
  }
  const phone = H <= 500; // (on its side: the buttons are in a row between the crossword and the wheel, which reaches the window's edge)
  // (between the crossword and the buttons, or as near to those as her face allows)
  const x = phone ? Math.min(W * 0.23 + (cx - q) / 2 - 13, cx - q - 46 - 34 * unit) : cx - q - 62;
  return {
    ...all,
    /** Nearly level, with a knoll under the mother. */
    floor: (at) =>
      H *
        (0.745 -
          0.06 * ease(x - W * 0.145, x - W * 0.015, at) * (1 - ease(x + W * 0.025, x + W * 0.315, at))) +
      Math.sin(at / 170) * 7 * unit,
    mother: [x, H * 0.755],
    climber: [W - 28 * unit, H * (phone ? 0.36 : 0.66)],
    roller: [phone ? x + 12 : W * 0.66, H * 0.962],
    fountain: [W * 0.865, H * 0.965],
    mark: phone ? [W * 0.07, H * 0.93, 36 * unit] : [x - 24 * unit, H * 0.945, 36 * unit],
  };
}

/** The sun through the leaves, and the beams that fall between them: how much light falls on a spot (px), 0 to 1. */
function beamsOf({ W, H, wide }) {
  const sun = wide ? [W * 0.7, -H * 0.05] : [W * 0.74, -H * 0.03];
  return {
    sun,
    /** How much light falls here. */
    beam: (x, y) => {
      const way = Math.atan2(x - sun[0], y - sun[1] + Math.min(W, H) * 0.5);
      const n = noise(way * 13 + 40, 2.5, 8) * 0.7 + noise(way * 31 + 9, 7.5, 9) * 0.3;
      return ease(0.46, 0.7, n) * (1 - ease(H * 0.3, H * 0.72, y)) * ease(0, H * 0.07, y);
    },
  };
}

/** Paint all that's still, on a sheet of paper: the light, the mist, the ground with its moss, and the artist's seal. */
function backdrop(s, k, v, mark) {
  const { W, H, wide, unit, floor } = v;
  const M = Math.min(W, H);
  const all = [0, 0, s.w, s.h];
  const r = dice(23);
  const { sun, beam } = beamsOf(v);
  const soft = { every: Math.round(6 * k) };
  /** How far a spot is from the sun (px). */
  const far = (x, y) => Math.hypot(x / k - sun[0], y / k - sun[1]);
  // the green of the air, with the beams left out of it
  const air = (x, y) =>
    (0.62 - 0.44 * ease(0, H * 0.6, y / k)) *
    (1 - 0.86 * beam(x / k, y / k)) *
    (0.72 + 0.56 * cloudy(x / k / (150 * unit), y / k / (210 * unit), 3));
  wash(s, all, inkOf('#cfdc62'), air, { every: Math.round(4 * k) });
  wash(s, all, inkOf('#f6dc78'), (x, y) => 0.5 * (1 - ease(0, H * 0.55, far(x, y))), soft);
  wash(s, all, null, (x, y) => 0.96 * (1 - ease(0, M * 0.5, far(x, y))), { white: SUN, ...soft });
  // the farthest stalks, as good as gone in the light
  const many = Math.round(W / (wide ? 34 : 26));
  for (let i = 0; i < many; i++) {
    const x = ((i + 0.2 + r() * 0.6) / many) * W;
    const joints = jointsOf({
      x,
      low: floor(x),
      top: -20,
      tilt: (r() - 0.5) * 0.04,
      half: (1.4 + r() * 2.2) * unit,
      long: 56 * unit,
      seed: 900 + i,
    });
    stalk(s, k, joints, 0, joints.length - 1, 900 + i, {
      ink: r() < 0.5 ? JADE : PERIDOT,
      load: 0.1 + r() * 0.1,
      soft: 2.6 * k,
      rough: 0.3 * k,
      rim: 0,
      hairs: 3,
    });
  }
  // mist at their feet
  const mist = (x, y) => {
    const d = (y / k - floor(x / k)) / (H * 0.15);
    return 0.72 * Math.exp(-((d + 0.5) ** 2) * 3.4) * (0.55 + 0.9 * cloudy(x / (120 * k), y / (32 * k), 12));
  };
  wash(s, all, null, mist, { white: MIST, ...soft });

  // the ground: a pale wash, and over it broad strokes of moss that follow the slope, with paper left between them
  wash(
    s,
    [0, s.h * 0.4, s.w, s.h],
    LIME,
    (x, y) => {
      const [px, py] = [x / k, y / k];
      const top = floor(px) + (cloudy(px / (40 * unit), 2, 41) - 0.5) * 22 * unit;
      const n = ease(-3, 6, py - top);
      return (
        n &&
        n *
          0.5 *
          (0.45 + 1.1 * cloudy(px / (70 * unit), py / (22 * unit), 41)) *
          (1 + 0.5 * Math.exp(-(((py - top) / (5 * unit)) ** 2)))
      );
    },
    { every: Math.max(1, Math.round(2 * k)) }
  );
  const deep = H - floor(W / 2);
  const strokes = wide ? 120 : 64;
  for (let i = 0; i < strokes; i++) {
    const t = (i + r()) / strokes; // (the far ones first: they're thinner, and closer together)
    const d = 4 + t ** 1.35 * deep * 1.05;
    const fat = (2.5 + t * 11) * (0.6 + r() * 0.8) * unit;
    const long = (70 + t * 130 + r() * 110) * unit;
    const x = r() * (W + long) - long * 0.75;
    /** How high it is, this far along. */
    const y = (n) => floor(n) + d + Math.sin(n / 60 + i * 1.7) * 5 * t;
    const pts = [
      [x, y(x), fat * 0.4],
      [x + long * 0.15, y(x + long * 0.15) - fat * 0.15, fat],
      [x + long * 0.6, y(x + long * 0.6) - fat * 0.1, fat * 0.85],
      [x + long, y(x + long) + 1, fat * 0.25],
    ];
    if (r() < 0.5) pts.reverse();
    stroke(s, at(k)(pts), {
      ink: [PERIDOT, LEAF, PERIDOT, LIME, LEAF, PINE][i % 6],
      load: [0.52, 0.3],
      dry: 0.6 + r() * 0.2,
      hairs: 8 + Math.round(fat / unit),
      seed: 600 + i,
      step: 8 * k,
      rim: 0.1,
      soft: 0.9 * k,
    });
  }
  // moss, grass and fallen leaves on it
  for (let i = 0; i < (wide ? 20 : 11); i++) {
    const t = r();
    const x = r() * W;
    const y = floor(x) + 10 + t * deep * 0.95;
    moss(s, k, x, y, (14 + t * 18) * unit, (3 + t * 4) * unit, 9 + Math.floor(r() * 9), 700 + i * 31);
    if (r() < 0.6)
      grass(s, k, x + (r() - 0.5) * 50 * unit, y + 2, (8 + t * 8) * unit, (12 + t * 14) * unit, 9, 760 + i);
    const [lx, ly, turn] = [x + (r() - 0.5) * 90 * unit, y + (r() - 0.3) * 24 * unit, r() * 6.28];
    leaf(s, k, lx, ly, turn, (15 + t * 14) * unit, r() < 0.5 ? GOLD : LEAF, 0.85, 800 + i, { slim: 0.11 });
  }
  seal(s, k, ...mark);
}

/** Paint the pale stalks behind the others, every second one of them (`half`: 0 or 1), and their leaves that hang in at the top. Their feet are lost in the mist. */
function farStalks(s, k, { W, H, wide, unit, floor }, half) {
  const many = Math.round(W / (wide ? 34 : 24));
  for (let i = half; i < many; i += 2) {
    const r = dice(100 + i);
    const x = ((i + 0.2 + r() * 0.6) / many) * W;
    const open = wide ? 1 : 0.5 + 0.5 * Math.abs(x / W - 0.5) * 2; // (fewer of them in the middle)
    const joints = jointsOf({
      x,
      low: floor(x) + 14,
      top: -30,
      tilt: (r() - 0.5) * 0.05,
      half: (2 + r() * 3.4) * unit,
      long: 62 * unit,
      seed: 100 + i,
    });
    stalk(s, k, joints, 0, joints.length - 1, 100 + i, {
      ink: r() < 0.45 ? JADE : PERIDOT,
      load: (0.24 + r() * 0.22) * open,
      soft: 2 * k,
      rough: 0.4 * k,
      middle: 0.2,
      rim: 0,
      hairs: 4,
    });
  }
  const r = dice(400 + half);
  for (let i = 0; i < (wide ? 22 : 10); i++) {
    const [x, y] = [r() * W, r() ** 1.5 * H * 0.3 - 10];
    const look = { soft: 1.9, slim: 0.1 };
    const [long, ink] = [(34 + r() * 26) * unit, r() < 0.5 ? LIME : PERIDOT];
    tuft(
      s,
      k,
      x,
      y,
      1.1 + r() * 0.9,
      long,
      3 + Math.floor(r() * 3),
      ink,
      0.24 + r() * 0.16,
      400 + half * 50 + i,
      look
    );
  }
  fade(s, (x, y) => 1 - ease(-60 * unit, 8 * unit, y / k - floor(x / k)));
}

/**
 * All the pictures of the grove, for a window of W x H px with its letter wheel there (letterSpot in js/bg-kit.js), and how they hang together. Each picture (they're all in
 * `parts`, in the order in which they're painted) is:
 *   n        its number in that order
 *   box      the part of the window it covers: [left, top, right, bottom], in whole px
 *   fine     how sharp it is: 1 for as sharp as the screen, less for what's soft anyway
 *   paint    paints it on a sheet, with `k` dots to a px
 *   behind   about what colour it's put over (see dry); null: nothing, as it's all there is
 * `pivot` is always the spot (px) that something turns about.
 *   stalks   from the back to the front: { x, near, parts } each. Its parts stand on one another: { pic, pivot, boughs }.
 *   mother   { seat, head, eyes (open ones, to put over the shut ones), arms }, each { pic, pivot }
 *   climber  the cub on the stalk: { body, head, lids (shut eyes), on: which part of the last stalk, foot: how far down he can slide, px }
 *   roller   the cub on its back: { body, head, lids, farLeg, farArm, nearLeg, nearArm, at: where it lies }
 *   ball     a cub that's curled up, its middle at (0, 0); `round` is half as wide as it is
 *   fountain { still, tube, drip, fall, pour (the water), pool: [x, y, half as wide as its water is] }
 *   hill     how high the ground is where the cubs roll, at x
 */
export function grovePlan(W, H, wheel) {
  const v = lay(W, H, wheel);
  const { wide, unit, floor } = v;
  const parts = [];
  /** One more picture. */
  const add = (box, paint, { fine = 1, behind = GREEN } = {}) => {
    const [x0, y0, x1, y1] = box;
    const whole = [Math.floor(x0), Math.floor(y0), Math.ceil(x1), Math.ceil(y1)];
    const pic = { n: parts.length, box: whole, paint, fine, behind };
    parts.push(pic);
    return pic;
  };
  const back = add([0, 0, W, H], (s, k) => backdrop(s, k, v, v.mark), { fine: 0.75, behind: null });

  // ---- the mother
  const mother = (() => {
    const [[x, y], q] = [v.mother, (wide ? 0.76 : 0.56) * unit];
    const F = frame(x, y, q);
    const [[hx, hy]] = F([NECK]);
    const HF = frame(hx, hy, q, 0.05);
    const [[, neck], [px, py]] = F([
      [0, -128],
      [0, -96],
    ]);
    return {
      q,
      seat: { pic: add(boxIn(F, [-103, -142, 103, 18]), (s, k) => seat(s, k, F, q)), pivot: [x, y] },
      head: { pic: add(boxIn(HF, [-66, -64, 66, 58]), (s, k) => munching(s, k, F, q, 1)), pivot: [hx, neck] },
      eyes: { pic: add(boxIn(HF, [-40, -20, 40, 22]), (s, k) => eyes(s, k, HF, 71, false)) },
      arms: { pic: add(boxIn(F, [-82, -198, 142, -42]), (s, k) => stem(s, k, F, q, 1)), pivot: [px, py] },
    };
  })();

  // ---- the cub on its back
  const roller = (() => {
    const [[x, y], q] = [v.roller, (wide ? 0.86 : 0.48) * unit];
    const F = frame(x, y, q);
    const [[hx, hy], neck] = F([
      [-46, -28],
      [-30, -34],
    ]);
    const HF = frame(hx, hy, q * 0.74, -1.02);
    /** One of its arms or legs. */
    const paw = (name, seed, light, foot) => {
      const [xs, ys] = [0, 1].map((i) => PAWS[name].map((p) => p[i]));
      const box = [Math.min(...xs) - 20, Math.min(...ys) - 20, Math.max(...xs) + 20, Math.max(...ys) + 20];
      /** Paint it, and for a leg that's seen from below, its foot. */
      const draw = (s, k) => {
        limb(s, k, F, PAWS[name], seed, light);
        if (foot) sole(s, k, F, [foot]);
      };
      return { pic: add(boxIn(F, box), draw), pivot: F([PAWS[name][0]])[0] };
    };
    return {
      q,
      at: [x, y],
      shade: {
        pic: add(boxIn(F, [-80, -24, 80, 20]), (s, k) => shadow(s, k, F, q, oval(0, -1, 62, 9), 8), {
          fine: 0.5,
        }),
      },
      farLeg: paw('farLeg', 91, 0.2),
      farArm: paw('farArm', 93, 0.2),
      body: { pic: add(boxIn(F, [-52, -74, 58, 12]), (s, k) => onItsBack(s, k, F, q)), pivot: [x, y] },
      nearLeg: paw('nearLeg', 95, 0.5, [67, -60, 7, 5.5, -0.8]),
      nearArm: paw('nearArm', 97, 0.5),
      head: { pic: add(boxIn(HF, [-66, -64, 66, 56]), (s, k) => head(s, k, HF, q * 0.74, 99)), pivot: neck },
      lids: { pic: add(boxIn(HF, [-40, -20, 40, 22]), (s, k) => eyes(s, k, HF, 119, true)) },
    };
  })();

  // ---- the stalks. The two near ones come first here, as the other cub sits on one of them
  /**
   * A stalk in three parts, cut at its joints. spec: see jointsOf; look: see stalk(). boughs: [joint, which side (-1 or 1), how
   * long, px] each; grassy: how long the grass round its foot is.
   */
  const stalkOf = (spec, look, { boughs = [], grassy = 0, fine = 1, near = false } = {}) => {
    const joints = jointsOf(spec);
    const last = joints.length - 1;
    const cuts = [0, Math.round(last * 0.36), Math.round(last * 0.66), last];
    // (each of its parts: how big a picture it needs, and what paints that)
    const own = [0, 1, 2].map((i) => {
      const [from, to] = [cuts[i], cuts[i + 1]];
      const mine = boughs.filter(([joint]) => joint >= from && joint < to);
      const xs = joints.slice(from, to + 1).map(([x]) => x);
      const wider = spec.half * 1.6 + 3;
      const box = [
        Math.min(...xs) - wider,
        joints[to][1] - wider,
        Math.max(...xs) + wider,
        joints[from][1] + wider,
      ];
      for (const [joint, side, long] of mine) {
        const reach = long * 1.2 + 44 * unit;
        const [x, y] = joints[joint];
        if (side < 0) box[0] = Math.min(box[0], x - reach);
        else box[2] = Math.max(box[2], x + reach);
        box[1] = Math.min(box[1], y - long * 0.34 - 30 * unit);
        box[3] = Math.max(box[3], y + 40 * unit);
      }
      if (grassy && !i) {
        box[0] -= spec.half * 1.4 + grassy;
        box[2] += spec.half * 1.4 + grassy;
      }
      /** Paint this part of it, the grass round its foot, and its twigs. */
      const draw = (s, k) => {
        stalk(s, k, joints, from, to, spec.seed, { ...look, soft: 0.9 * k });
        if (grassy && !i)
          grass(s, k, joints[0][0], spec.low + 2, spec.half * 2.2, grassy, 9, spec.seed + 40, [
            LEAF,
            PERIDOT,
          ]);
        for (const [joint, side, long] of mine) {
          const [x, y] = joints[joint];
          const twig = [
            [x, y],
            [x + side * long * 0.6, y - long * 0.34],
            [x + side * long * 1.2, y - long * 0.3],
          ];
          bough(s, k, twig, {
            half: 0.9 * unit,
            long: 36 * unit,
            ink: (joint + spec.seed) % 2 ? LEAF : PERIDOT,
            load: 0.5,
            seed: spec.seed * 9 + joint,
            tufts: 3,
            down: side > 0 ? 1.1 : 2.05,
          });
        }
      };
      return {
        pic: add(box, draw, { fine, behind: AIR }),
        pivot: joints[from].slice(0, 2),
        to: joints[to][1],
        boughs: [],
      };
    });
    return { x: spec.x, near, parts: own };
  };
  /** One of the two close by. */
  const nearby = (x, half, tilt, seed, low) =>
    stalkOf(
      { x, low, top: -H * 0.1, tilt, half: half * unit, long: 118 * unit, seed },
      {
        ink: seed % 2 ? PINE : LEAF,
        load: 1,
        lean: 0.4,
        middle: 0.5,
        rim: 0.35,
        dry: 0.26,
        hairs: 15,
        rings: 1,
        solid: 1,
      },
      { near: true }
    );
  const jx = v.climber[0];
  const foot = v.fountain[1] - 32 * unit; // (where the one on the right stands on a phone: behind the fountain)
  const nears = wide
    ? [nearby(W * 0.014, 15, 0.01, 301, H + 40), nearby(jx, 15, 0, 304, H + 40)]
    : [nearby(W * 0.008, 10, 0.006, 301, H + 40), nearby(jx, 11, 0, 304, foot)];
  /** Which part of a stalk is at this height. */
  const partAt = (one, y) =>
    Math.max(
      0,
      one.parts.findIndex((p) => y > p.to)
    );

  // ---- the cub that hugs the one on the right
  const climber = (() => {
    const [q, half] = wide ? [0.84 * unit, 15 * unit] : [0.53 * unit, 11 * unit];
    const y = v.climber[1];
    const F = frame(jx + (wide ? 1 : 0), y, q);
    const g = half / q; // (half the stalk, in its units)
    const [[hx, hy], neck] = F([
      [-g - 30, -104],
      [-g - 26, -78],
    ]);
    const HF = frame(hx, hy, q * 0.72, -0.16);
    return {
      q,
      body: {
        pic: add(boxIn(F, [-g - 68, -94, g + 18, 6]), (s, k) => clinging(s, k, F, q, g)),
        pivot: [jx, y],
      },
      head: { pic: add(boxIn(HF, [-66, -64, 66, 56]), (s, k) => head(s, k, HF, q * 0.72, 81)), pivot: neck },
      lids: { pic: add(boxIn(HF, [-40, -20, 40, 22]), (s, k) => eyes(s, k, HF, 101, true)) },
      on: partAt(nears[1], y - 40 * q),
      foot: (wide ? H + 100 * q : foot) - y,
    };
  })();

  // ---- the fountain
  const fount = (() => {
    const [[x, y], q] = [v.fountain, (wide ? 0.92 : 0.55) * unit];
    const F = frame(x, y, q);
    /** Water that falls from one spot to another (units), this wide. */
    const falls = ([ax, ay], [bx, by], w) => {
      const pts = [
        [ax, ay, w],
        [(ax + bx) / 2 + 0.6, (ay + by) / 2, w * 0.9],
        [bx, by, w * 1.1],
      ];
      return {
        pic: add(boxIn(F, [Math.min(ax, bx) - 5, ay - 3, Math.max(ax, bx) + 5, by + 3]), (s, k) =>
          water(s, k, F, pts)
        ),
      };
    };
    return {
      still: { pic: add(boxIn(F, [-92, -142, 98, 14]), (s, k) => fountain(s, k, F, q)) },
      fall: falls([31, -98], [31.5, -23], 1.7),
      drip: falls([31, -98], [28.5, -79], 1.9),
      pour: falls(LOW, [LOW[0] + 3, -22], 2.8),
      tube: { pic: add(boxIn(F, [-66, -92, 42, -32]), (s, k) => tube(s, k, F)), pivot: F([AXLE])[0] },
      pool: [...F([[31, -23.5]])[0], 24 * q],
    };
  })();

  // ---- what's farther off: pale stalks in two lots, the fresh green ones, and mist and light
  const far = [0, 1].map((half) =>
    add([-W * 0.02, 0, W * 1.02, H * (wide ? 0.78 : 0.7)], (s, k) => farStalks(s, k, v, half), {
      fine: 0.5,
      behind: AIR,
    })
  );
  const places = wide
    ? [
        [0.035, 9],
        [0.12, 8],
        [0.235, 7],
        [0.345, 8],
        [0.46, 7],
        [0.605, 8],
        [0.685, 7],
        [0.775, 8],
        [0.855, 7],
        [0.925, 9],
      ]
    : [
        [0.05, 6],
        [0.375, 5],
        [0.53, 4.5],
        [0.7, 5],
        [0.99, 6],
      ];
  // (each leans its own way, and has twigs where chance puts them)
  const mids = places.map(([x, half], i) => {
    const r = dice(240 + i * 17);
    const low = floor(x * W) + (6 + r() * 14) * unit;
    const spec = {
      x: x * W,
      low,
      top: -H * 0.14,
      tilt: (r() - 0.5) * 0.06,
      half: half * unit,
      long: 88 * unit,
      seed: 200 + i,
    };
    const look = {
      ink: i % 3 === 1 ? LEAF : PERIDOT,
      load: 0.5 + r() * 0.16,
      lean: 0.35,
      middle: 0.45,
      rim: 0.3,
      dry: 0.12,
      hairs: 9,
      rings: 0.34,
      solid: 0.5,
    };
    const boughs = [];
    for (let j = wide ? 2 : 3; j < 7; j++)
      if (r() < 0.5) boughs.push([j, r() < 0.5 ? -1 : 1, (26 + r() * 30) * unit]);
    return stalkOf(spec, look, { boughs, grassy: 13 * unit, fine: 0.9 });
  });
  const { beam } = beamsOf(v);
  /** The beams of light that fall between the stalks. */
  const light = (s, k) =>
    wash(s, [s.x, s.y, s.x + s.w, s.y + s.h], null, (x, y) => 0.75 * beam(x / k, y / k), { white: SUN });
  const shine = add([0, 0, W, H * 0.74], light, { fine: 0.25, behind: AIR });
  /** Mist, in a strip that's wider than the window. */
  const veil = (s, k) => {
    const middle = (s.y + s.h * 0.5) / k;
    /** How thick it is at a spot: most along its middle, in wisps, and nothing at its two ends. */
    const thick = (x, y) =>
      0.8 *
      Math.exp(-(((y / k - middle) / (H * 0.045)) ** 2)) *
      ease(0.3, 0.75, cloudy(x / k / (110 * unit), y / k / (26 * unit), 12)) *
      ease(0, 0.12, Math.min(x - s.x, s.x + s.w - x) / s.w);
    wash(s, [s.x, s.y, s.x + s.w, s.y + s.h], null, thick, { white: MIST });
  };
  const level = floor(W * 0.4) - H * 0.02;
  const mist = add([-W * 0.25, level - H * 0.1, W * 1.25, level + H * 0.1], veil, {
    fine: 0.25,
    behind: AIR,
  });

  // ---- leaves in black ink that hang in from the sides, each on a stalk close by: [which stalk, its points, how long its leaves are, tufts, seed, which way they hang, ink]
  const hang = wide
    ? [
        [
          0,
          [
            [W * 0.02, H * 0.2],
            [W * 0.05, H * 0.17],
            [W * 0.1, H * 0.2],
          ],
          62,
          4,
          311,
          1.35,
          INK,
        ],
        [
          0,
          [
            [W * 0.018, H * 0.5],
            [W * 0.045, H * 0.49],
            [W * 0.07, H * 0.53],
          ],
          50,
          3,
          312,
          1.3,
          PINE,
        ],
        [
          1,
          [
            [W - 20, H * 0.2],
            [W * 0.93, H * 0.14],
            [W * 0.84, H * 0.15],
            [W * 0.77, H * 0.2],
          ],
          66,
          7,
          313,
          1.75,
          INK,
        ],
      ]
    : [
        [
          0,
          [
            [-6, H * 0.235],
            [18, H * 0.205],
            [46, H * 0.225],
          ],
          52,
          3,
          311,
          1.4,
          INK,
        ],
        [
          1,
          [
            [W + 8, H * 0.15],
            [W - 22, H * 0.135],
            [W - 62, H * 0.155],
          ],
          54,
          4,
          313,
          1.75,
          INK,
        ],
        [
          1,
          [
            [W + 8, H * 0.375],
            [W - 14, H * 0.365],
            [W - 40, H * 0.385],
          ],
          46,
          3,
          315,
          1.8,
          PINE,
        ],
      ];
  for (const [which, pts, long, tufts, seed, down, ink] of hang) {
    const reach = long * 1.3 * unit;
    const [xs, ys] = [0, 1].map((i) => pts.map((p) => p[i]));
    const box = [
      Math.min(...xs) - reach,
      Math.min(...ys) - reach * 0.5,
      Math.max(...xs) + reach,
      Math.max(...ys) + reach,
    ];
    /** Paint it. */
    const draw = (s, k) =>
      bough(s, k, pts, { half: 1.5 * unit, long: long * unit, ink, load: 0.95, seed, tufts, down });
    const one = nears[which];
    one.parts[partAt(one, pts[0][1])].boughs.push({
      pic: add(box, draw, { behind: AIR }),
      pivot: pts[0],
      side: which ? -1 : 1,
    });
  }

  // ---- what's loose: falling leaves, a cub curled up into a ball, and the wind itself (white strokes that end in a curl)
  const leaves = [
    [LEAF, 0.09],
    [PERIDOT, 0.11],
    [GOLD, 0.1],
  ].map(([ink, slim], i) =>
    add(
      [0, 0, 40 * unit, 13 * unit],
      (s, k) => leaf(s, k, 2 * unit, 6.5 * unit, 0, 36 * unit, ink, 1, 820 + i, { slim }),
      { behind: AIR }
    )
  );
  const ballSize = roller.q * 1.04;
  const ball = add(boxIn(frame(0, 0, ballSize), [-62, -62, 62, 62]), (s, k) =>
    curled(s, k, frame(0, 0, ballSize), ballSize)
  );
  const gust = add([0, 0, 330 * unit, 96 * unit], (s, k) => windy(s, k, unit), { fine: 0.6, behind: AIR });

  return {
    ...v,
    parts,
    back,
    far,
    stalks: [...mids, ...nears],
    near: mids.length, // (the number of the first one close by)
    mother,
    climber,
    roller,
    fountain: fount,
    shine,
    mist,
    leaves,
    ball,
    round: 46 * ballSize,
    gust,
    /** How high the ground is where the cubs roll. */
    hill: (x) =>
      wide ? H * (0.885 + 0.085 * clamp(x / W, -0.1, 1.1)) : H * (0.765 + 0.125 * clamp(x / W, -0.1, 1.1)),
  };
}

/** A gust of wind, as a brush shows it: long white strokes, nearly dry, and one of them ends in a curl. About 330 x 96 units. */
function windy(s, k, unit) {
  /** Its points, in dots. */
  const P = (pts) => pts.map(([x, y, q]) => [x * unit * k, y * unit * k, q * unit * k]);
  const curl = [
    [6, 58, 0.6],
    [60, 46, 2.6],
    [130, 50, 3.4],
    [200, 60, 3.2],
    [262, 54, 2.8],
    [292, 34, 2.4],
    [276, 16, 2],
    [254, 24, 1.6],
    [262, 38, 1.1],
    [274, 34, 0.4],
  ];
  const below = [
    [40, 76, 0.4],
    [110, 68, 2],
    [190, 78, 2.4],
    [280, 76, 0.5],
  ];
  const above = [
    [90, 30, 0.3],
    [150, 32, 1.6],
    [226, 42, 0.4],
  ];
  for (const [i, pts] of [curl, below, above].entries())
    stroke(s, P(pts), {
      white: WHITE,
      load: [0.95, 0.9],
      dry: 0.42,
      hairs: 5,
      rim: 0,
      seed: 60 + i,
      step: 4 * k,
      soft: 0.9 * k,
    });
}

/** Paint all of them, one after another: { w, h, dots } each. k: how many dots a px has on this screen (2 is enough). */
export function* grovePictures({ W, H, wheel, k }) {
  for (const { box, paint, fine, behind } of grovePlan(W, H, wheel).parts) {
    const dots = Math.max(0.2, k * fine);
    const sheet = behind
      ? film(box.map((n) => n * dots))
      : paper(Math.round(box[2] * dots), Math.round(box[3] * dots), '#f8f7e0');
    paint(sheet, dots);
    yield dry(sheet, behind ?? undefined);
  }
}
