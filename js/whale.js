// The whale of Sky Whales, painted dot by dot: a humpback, as a little model of its body, fins and tail, seen from any
// side and at any moment of a stroke of its tail.
//
// Its own places are in lengths of the whale: x along it, from its tail (-0.5) to its nose (0.5), y up, and z to its
// left. Each part of it is a sheet of points (its skin), which is turned to us and filled in triangle by triangle: the
// one that's nearest to us at a dot is what's seen there. Then every dot is shaded by the way the skin faces.
//
// This runs in a worker (js/painting.js), so nothing here may use the page.
import { chance, clamp, colours, eased, noise, shade } from './pixel-paint.js';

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

const [BODY, ARM, TAIL] = [1, 2, 3]; // its parts
const TIP = -0.5; // where its flukes are fixed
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
export function whalePicture(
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

/** Several pictures of a whale on one sheet, one below the other, for these moments (each as in whalePicture): { w, h: of one, dots, mid, many }. */
export function whaleSheet(long, moments) {
  const all = moments.map((m) => whalePicture(long, m));
  const { w, h, mid } = all[0];
  const dots = new Uint8ClampedArray(w * h * 4 * all.length);
  all.forEach((one, n) => dots.set(one.dots, n * w * h * 4));
  return { w, h, dots, mid, many: all.length };
}
