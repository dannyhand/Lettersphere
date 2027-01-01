// The cats of Alleycat (js/backgrounds-alley.js puts them in the alley). Each is made of round parts,
// shaded like real ones, in big dots: so the same cat can be drawn in any size, turn its head, blink, swish its tail,
// and have the light of a neon sign along its edge.
//
// A cat's places are measured from the ground under its middle, in heights of a sitting cat: x to the right, y up.
import { clamp, colours, grain, mix, noise } from './pixel-paint.js';

// ---------------- their coats ----------------
// fur, and what's white on them: each from dark to light. stripes: how much darker those are. eyes: light and dark.
const WHITE = colours('#6c6688 #9d98b6 #cbc7da #ece9f1 #ffffff');
const EYES = {
  green: colours('#5f9c2e #b6ef5a'),
  gold: colours('#b8741a #ffce4a'),
  blue: colours('#3f86c0 #a5e4ff'),
  copper: colours('#a8481c #ff9a4a'),
};
// prettier-ignore
export const COATS = {
  ginger: { fur: colours('#572315 #94421c #cd6a29 #f19544 #ffc680'), white: WHITE, stripes: 0.26, eyes: EYES.green, bib: true },
  grey: { fur: colours('#262a36 #434a5c #677084 #929bb0 #c2cad9'), white: WHITE, stripes: 0.24, eyes: EYES.gold, bib: false },
  black: { fur: colours('#0d0c16 #181724 #282638 #423f5c #6b6790'), white: null, stripes: 0, eyes: EYES.green, bib: false },
  tuxedo: { fur: colours('#0e0d18 #1a1926 #2a293b #454360 #6f6c95'), white: WHITE, stripes: 0, eyes: EYES.blue, bib: true },
  cream: { fur: colours('#77625f #ab917f #d9c1a2 #f3e2c4 #fff8e6'), white: WHITE, stripes: 0.08, eyes: EYES.blue, bib: false },
  tabby: { fur: colours('#2d1b18 #543524 #835a38 #b08553 #dcb684'), white: colours('#6c5a50 #9d8671 #ccb598 #ead9bf #fff4e0'), stripes: 0.3, eyes: EYES.copper, bib: true },
  calico: { fur: colours('#7a7088 #a8a0b6 #d3cedc #efecf1 #ffffff'), white: WHITE, stripes: 0, eyes: EYES.gold, bib: false, patches: [colours('#572315 #94421c #cd6a29 #f19544 #ffc680'), colours('#12111d #201f2d #33314a #504d6c #77749a')] },
};
const NOSE = [238, 132, 150];
const INNER = [201, 112, 132]; // of an ear
const INK = [22, 18, 32];
const GLINT = [255, 255, 255];

// ---------------- how one is put together ----------------

/** A round part: its middle, half its width and height, how near it is (z). white: is it one that can be white? flat: it has no stripes. */
const ball = (x, y, rx, ry, z, more = {}) => ({ x, y, rx, ry, z, ...more });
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
    parts.push(ball(x, y, r, r, z, { ...more, tip: n / many }));
  }
  return parts;
}

/** A cat's head with its middle at (x, y), q its size. turn: where it looks, from -1 (left) to 1. ears: how far they're laid back (0 to 1). */
function head(x, y, q, { turn = 0, ears = 0, tilt = 0 } = {}) {
  const side = turn * 0.05 * q;
  return {
    face: { x: x + side * 1.5, y, q, turn },
    parts: [
      ball(x, y, 0.29 * q, 0.225 * q, 1),
      ball(x - 0.165 * q + side, y - 0.07 * q, 0.145 * q, 0.135 * q, 1.02), // its cheeks
      ball(x + 0.165 * q + side, y - 0.07 * q, 0.145 * q, 0.135 * q, 1.02),
      ball(x - 0.05 * q + side * 2, y - 0.1 * q, 0.085 * q, 0.07 * q, 1.2, { white: true, flat: true }), // its muzzle
      ball(x + 0.05 * q + side * 2, y - 0.1 * q, 0.085 * q, 0.07 * q, 1.2, { white: true, flat: true }),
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
        ball(0.03, 0.3, 0.235, 0.29, 0),
        ball(0.18, 0.16, 0.17, 0.165, 0.1),
        ball(-0.15, 0.15, 0.14, 0.15, 0.05),
        ball(-0.02, 0.4, 0.13, 0.17, 0.35, { white: true, flat: true }), // its bib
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
        ball(-0.11, 0.03, 0.065, 0.035, 0.6, { white: true, flat: true }),
        ...(lift ? [] : [ball(0.075, 0.03, 0.065, 0.035, 0.6, { white: true, flat: true })]),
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
        ball(0.12, 0.2 + o.breath * 0.006, 0.44, 0.2 + o.breath * 0.008, 0),
        ball(0.36, 0.17, 0.2, 0.175, 0.12),
        ball(-0.2, 0.15, 0.2, 0.15, 0.2),
        ball(-0.27, 0.13, 0.14, 0.11, 0.42, { white: true, flat: true }),
        ball(-0.34, 0.035, 0.07, 0.036, 0.6, { white: true, flat: true }),
        ball(-0.2, 0.035, 0.07, 0.036, 0.6, { white: true, flat: true }),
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
        ball(0.08, 0.22 + b * 0.008, 0.42, 0.22 + b * 0.012, 0),
        ball(0.27, 0.2 + b * 0.006, 0.26, 0.2 + b * 0.01, 0.1),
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
        ball(fx + 0.02, fy + 0.002, 0.062, 0.036, far ? -0.45 : 0.45, {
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
        ball(-0.06, 0.34 + bob, 0.43, 0.165, 0),
        ball(-0.32, 0.33 + bob, 0.19, 0.185, 0.1),
        ball(0.24, 0.36 + bob, 0.19, 0.17, 0.1),
        ball(0.37, 0.42 + bob, 0.13, 0.13, 0.2, { white: true, flat: true }),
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
        ball(0, 0.0, 0.2, 0.18, 0),
        ...h.parts,
        ball(-0.2, 0.02, 0.07, 0.05, 1.6, { white: true, flat: true }),
        ball(0.2, 0.02, 0.07, 0.05, 1.6, { white: true, flat: true }),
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
function inside(x, y, [a, b, c]) {
  /** On which side of the line from p to q it is. */
  const side = (p, q) => (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]);
  const [d, e, f] = [side(a, b), side(b, c), side(c, a)];
  return (d >= 0 && e >= 0 && f >= 0) || (d <= 0 && e <= 0 && f <= 0);
}

const drawn = new Map(); // what it looks like -> its dots: the same few pictures come back again and again
/**
 * A cat as dots: a list of [column, row, colour], from the dot on the ground under its middle (rows go down).
 *   pose, coat   one of POSES and of COATS
 *   tall         how many dots high it would be if it sat
 *   o            what it's doing (see POSES), and blink: are its eyes shut?
 *   light        the light on its edges: [from the left, from the right] (a colour each, or null)
 *   flip         it's the other way round
 */
export function catDots(pose, coat, tall, o = {}, light = [null, null], flip = false) {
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
  const which = new Int16Array(w * h).fill(-1); // ...and which part that is (-2: an ear, -3: the inside of one)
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
    // (an ear's dots: fur, with the inside of the ear in the middle where it's big enough to show)
    over(Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys), (k, x, y) => {
      if (near[k] >= 1.05 || !inside(x, y, ear)) return;
      which[k] = tall > 13 && inside(x, y, small) ? -3 : -2;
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
      fur[k] = n === -3 ? INNER : tone(coat.fur, 0.5, i, j);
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
    fur[k] = tone(list, v, i, j);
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
    else if (k + w >= w * h || !fur[k + w]) lit[k] = mix(c, INK, 0.45);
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
          what === 'l' ? coat.eyes[1] : what === 'd' ? coat.eyes[0] : what === 'w' ? GLINT : INK
        );
      }
  }
  const nx = Math.round((face.x + face.turn * 0.03) * tall - 0.5);
  const ny = -Math.round((face.y - face.q * 0.075) * tall);
  put(nx, ny, NOSE);
  if (wide > 11) put(nx - 1, ny, NOSE);
  if (wide > 8.5) {
    put(nx, ny + 1, mix(INK, NOSE, 0.3));
    for (const way of [-1, 1]) put(nx + way, ny + 2, mix(INK, NOSE, 0.2));
  }

  const dots = [];
  for (let k = 0; k < w * h; k++) if (lit[k]) dots.push([(k % w) - left, Math.floor(k / w) - top, lit[k]]);
  return dots;
}
/** One of a list of shades for v (0 to 1), with a little of the pattern where two meet. */
const tone = (list, v, i, j) =>
  list[
    clamp(Math.floor(clamp(v) * (list.length - 1) + 0.5 + (grain(i, j) - 0.5) * 0.35), 0, list.length - 1)
  ];
