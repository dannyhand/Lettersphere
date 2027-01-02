// The red pandas of Tea Hills: one that picks tea, seen from the front down to its waist (the rest is behind a hedge),
// with a basket of leaves on its back. Made of round parts, shaded like real ones, in big dots, so it can be drawn in
// any size, look another way, and move its paws.
//
// Places are measured from the middle of its head, in halves of its head's width: x to the right, y up.
import { clamp, colours, grain, mix, noise, shade } from './pixel-paint.js';

// each from dark to light
const RUST = colours('#64200f #942f14 #bf4a1e #e06f2c #f59c50 #ffc684');
const DARK = colours('#1d1010 #2c1c19 #3b2823 #4d352d');
const ARMS = colours('#26160f #4a2e25 #6e4838 #93664e #b98a69');
const CREAM = colours('#b08f74 #d6bd9c #f1e1c4 #fffaec #ffffff');
const CANE = colours('#64431f #8d632d #b98a43 #deb66e #f6dca0');
const YOUNG = colours('#5d8f1f #86b82a #b4d943 #dcf07c #f6fbc0');
const INK = [24, 14, 14];
const GLINT = [255, 255, 255];
const GOLD = [255, 238, 178];

// its eye, in dots, for heads of two sizes: i dark, w a glint; and shut
const EYES = [
  [9, ['iwi', 'iii', 'iii'], ['...', 'i.i', '.i.']],
  [0, ['wi', 'ii'], ['..', 'ii']],
];

/** How far (x, y) is from the line from a to b, and how far along that line: [far, 0 to 1]. */
function toLine(x, y, [ax, ay], [bx, by]) {
  const [dx, dy] = [bx - ax, by - ay];
  const t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1));
  return [Math.hypot(x - ax - dx * t, y - ay - dy * t), t];
}

/**
 * A red panda as dots: a list of [column, row, colour] from the middle of its head (rows go down).
 *   q      half its head's width, in dots
 *   turn   where it looks: -1 (left) to 1
 *   reach  how far its paws are up, 0 to 1
 *   cheer  how far it has thrown its arms up over its head, 0 to 1 (what it had picked is in the air then)
 *   wag    which way its tail swings, -1 to 1
 *   flip   it's the other way round
 *   shut   are its eyes shut?
 *   tail   does its tail show beside it?
 */
export function pandaDots(
  q,
  { turn = 0.5, reach = 0, cheer = 0, wag = 0, flip = false, shut = false, tail = true, seed = 1 } = {}
) {
  const left = Math.ceil(q * 2.7);
  const up = Math.ceil(q * (1.3 + cheer * 0.5));
  const [w, h] = [left * 2 + 1, up + Math.ceil(q * 3.4)];
  const dots = new Array(w * h).fill(null);
  /** Go over the dots between these places: each(k, x, y, i, j). */
  const over = (x0, x1, y0, y1, each) => {
    for (let j = Math.max(0, Math.floor(up - y1 * q)); j <= Math.min(h - 1, Math.ceil(up - y0 * q)); j++)
      for (
        let i = Math.max(0, Math.floor(left + x0 * q));
        i <= Math.min(w - 1, Math.ceil(left + x1 * q));
        i++
      )
        each(j * w + i, (i - left) / q, (up - j) / q, i, j);
  };
  /** A round part in these shades, lit from the left above. dim: darker by that much; rough: how ragged its edge is. */
  const ball = (cx, cy, rx, ry, list, { dim = 0, rough = 0, turned = 0 } = {}) => {
    const [c, s] = [Math.cos(turned), Math.sin(turned)];
    const r = Math.max(rx, ry) * (1 + rough);
    over(cx - r, cx + r, cy - r, cy + r, (k, x, y, i, j) => {
      const [dx, dy] = [x - cx, y - cy];
      const [a, b] = [(dx * c + dy * s) / rx, (dy * c - dx * s) / ry];
      const d = Math.hypot(a, b) + (rough ? (noise(i / 1.3, j / 1.3, seed) - 0.5) * rough : 0);
      if (d > 1) return;
      const deep = Math.sqrt(Math.max(0, 1 - d * d));
      dots[k] = shade(list, 0.46 - (dx / rx) * 0.2 + (dy / ry) * 0.24 + deep * 0.12 - dim, i, j, 0.55);
    });
  };
  /** A limb along these points, from r0 to r1 thick. */
  const limb = (pts, r0, r1, list, dim = 0) => {
    for (let n = 1; n < pts.length; n++) {
      const [a, b] = [pts[n - 1], pts[n]];
      const r = Math.max(r0, r1);
      over(
        Math.min(a[0], b[0]) - r,
        Math.max(a[0], b[0]) + r,
        Math.min(a[1], b[1]) - r,
        Math.max(a[1], b[1]) + r,
        (k, x, y, i, j) => {
          const [d, t] = toLine(x, y, a, b);
          const own = r0 + (r1 - r0) * ((n - 1 + t) / (pts.length - 1));
          if (d > own) return;
          const at = a[1] + (b[1] - a[1]) * t;
          const mid = a[0] + (b[0] - a[0]) * t;
          dots[k] = shade(list, 0.42 + ((y - at) / own) * 0.3 - ((x - mid) / own) * 0.16 - dim, i, j, 0.5);
        }
      );
    }
  };

  // ---------------- behind it: its tail, and the basket ----------------
  if (tail) {
    const curl = [
      [0.7, -2.9],
      [1.5, -2.75],
      [2.02, -2.2],
      [2.1, -1.5],
      [1.82, -0.95],
    ].map(([x, y], n) => [x + wag * n * 0.045, y - Math.abs(wag) * n * 0.02]);
    const many = 46;
    for (let n = 0; n <= many; n++) {
      const t = (n / many) * (curl.length - 1);
      const a = Math.min(curl.length - 2, Math.floor(t));
      const f = t - a;
      const [x, y] = [0, 1].map((c) => curl[a][c] + (curl[a + 1][c] - curl[a][c]) * f);
      const ring = Math.floor((n / many) * 9) % 2;
      const r = 0.3 + Math.sin((n / many) * Math.PI) * 0.1;
      ball(x, y, r, r, ring ? CREAM : RUST, { dim: ring ? 0.16 : 0.05 });
    }
  }
  const [bx, by] = [-1.08, -1.5];
  over(bx - 0.8, bx + 0.8, by - 1.1, by + 0.75, (k, x, y, i, j) => {
    const t = (y - by + 1.1) / 1.85; // (0 at its foot, 1 at its rim)
    const half = 0.5 + t * 0.2;
    const a = (x - bx) / half;
    if (Math.abs(a) > 1) return;
    const rim = y > by + 0.56;
    const weave = ((i + (Math.floor(j / 2) % 2) * 2) >> 1) % 2 ? 0.1 : -0.12;
    dots[k] = shade(CANE, 0.5 - a * 0.26 + (rim ? 0.26 : weave - (j % 2 ? 0.1 : 0)), i, j, 0.4);
  });
  // (the leaves in it)
  for (let n = 0; n < 19; n++) {
    const back = n < 8; // (a second layer, heaped on the first)
    const t = back ? n / 7 : (n - 8) / 10;
    const x = bx + (t - 0.5) * (back ? 0.85 : 1.2);
    const y = by + (back ? 1.02 : 0.8) + Math.sin(t * Math.PI) * 0.2 + ((n * 7) % 3) * 0.05;
    ball(x, y, 0.21, 0.125, YOUNG, { dim: (n % 3) * 0.13 - 0.12, turned: (n % 2 ? 1 : -1) * 0.7 });
  }

  // ---------------- its body ----------------
  ball(0, -1.9, 0.92, 1.25, RUST, { dim: 0.08 });
  ball(0.14, -1.72, 0.56, 1, DARK, { dim: 0.05 });
  // (the strap of the basket)
  over(-0.9, 0.2, -2.6, -0.7, (k, x, y) => {
    const [d] = toLine(x, y, [-0.42, -0.75], [-0.56, -2.3]);
    if (d < 0.085 && dots[k]) dots[k] = CANE[3];
  });
  // its arms, and between its paws what it has just picked: two leaves and a bud
  const [px, py] = [0.3, -1.62 + reach * 0.16];
  /** An arm through these points. */
  const arm = (...pts) => limb(pts, 0.25, 0.21, ARMS, 0.02);
  if (!cheer) {
    const up = reach * 0.16;
    arm([-0.7, -1.2], [-0.84, -1.78], [-0.34, -2.02], [0.1, -1.86 + up]);
    arm([0.76, -1.2], [1.06, -1.74], [0.86, -2.02], [0.5, -1.86 + up]);
    // (its stalk)
    const stalk = [
      [px, py - 0.22],
      [px + 0.02, py + 0.2],
    ];
    limb(stalk, 0.055, 0.055, YOUNG, -0.1);
    ball(px - 0.27, py + 0.24, 0.34, 0.15, YOUNG, { turned: -0.62, dim: -0.16 });
    ball(px + 0.32, py + 0.26, 0.36, 0.15, YOUNG, { turned: 0.58, dim: -0.06 });
    ball(px + 0.03, py + 0.46, 0.1, 0.25, YOUNG, { dim: -0.36 });
    ball(0.16, -1.84 + up, 0.2, 0.19, ARMS, { dim: -0.14 });
    ball(0.46, -1.86 + up, 0.2, 0.19, ARMS, { dim: -0.08 });
  } else
    for (const side of [-1, 1]) {
      const [x, y] = [side * (1.15 + cheer * 0.42), -0.9 + cheer * 1.35]; // (its paw)
      arm([side * 0.7, -1.25], [side * 1.28, -1.25 + cheer * 0.42], [x, y]);
      ball(x, y + 0.05, 0.25, 0.24, ARMS, { dim: -0.12 });
    }

  // ---------------- its head ----------------
  const t = turn * 0.16;
  for (const side of [-1, 1]) {
    ball(side * 0.8 + t * 0.3, 0.6, 0.4, 0.46, CREAM, { dim: -0.04, turned: side * -0.62, rough: 0.1 });
    ball(side * 0.76 + t * 0.3, 0.52, 0.24, 0.3, RUST, { dim: 0.3, turned: side * -0.62 });
  }
  const skull = [0, 0, 1.02, 0.77];
  const cheeks = [-1, 1].map((side) => [side * 0.68, -0.22, 0.5, 0.42]);
  over(-1.25, 1.25, -0.95, 0.95, (k, x, y, i, j) => {
    const near =
      Math.min(...[skull, ...cheeks].map(([cx, cy, rx, ry]) => Math.hypot((x - cx) / rx, (y - cy) / ry))) +
      (noise(i / 1.2, j / 1.2, seed + 4) - 0.5) * 0.12;
    if (near > 1) return;
    const [a, b] = [x, y / 0.79];
    const deep = Math.sqrt(Math.max(0, 1 - Math.min(1, a * a + b * b)));
    const light = 0.44 - a * 0.16 + b * 0.24 + deep * 0.16;
    /** Is this spot in an oval? */
    const inOval = (cx, cy, rx, ry, turned = 0) => {
      const [c, s] = [Math.cos(turned), Math.sin(turned)];
      return Math.hypot(((x - cx) * c + (y - cy) * s) / rx, ((y - cy) * c - (x - cx) * s) / ry) < 1;
    };
    let white = inOval(t * 1.3, -0.42, 0.45, 0.29) || inOval(t * 1.25, -0.14, 0.14, 0.24);
    for (const side of [-1, 1]) {
      white ||= inOval(t + side * 0.46, 0.37, 0.17, 0.105, side * -0.2); // (over its eyes)
      white ||= inOval(t * 0.6 + side * 0.93, -0.14, 0.27, 0.29, side * 0.25); // (its cheeks)
    }
    let list = white ? CREAM : RUST;
    let n = light + (white ? 0.2 : 0);
    // the dark stripe from each eye to the corner of its jaw
    for (const side of [-1, 1]) {
      const [d] = toLine(x, y, [t + side * 0.5, -0.05], [t * 0.8 + side * 0.64, -0.6]);
      if (d < 0.11) {
        list = RUST;
        n = light - 0.16;
      }
    }
    if (inOval(0, 0.66, 0.5, 0.2)) n += 0.1;
    dots[k] = shade(list, n, i, j, 0.5);
  });

  // ---------------- light and shade at its edges ----------------
  const edged = dots.slice();
  for (let k = 0; k < w * h; k++) {
    if (!dots[k]) continue;
    const i = k % w;
    const l = i > 0 && dots[k - 1];
    const r = i < w - 1 && dots[k + 1];
    const a = k >= w && dots[k - w];
    const b = k + w < w * h && dots[k + w];
    if (!l || !a) edged[k] = mix(dots[k], GOLD, 0.42);
    else if (!r || !b) edged[k] = mix(dots[k], INK, 0.38);
  }

  // ---------------- its face ----------------
  /** A colour on a dot, from the middle of its head. */
  const put = (i, j, c) => {
    const k = (j + up) * w + i + left;
    if (i + left >= 0 && i + left < w && k >= 0 && k < w * h) edged[k] = c;
  };
  const [, open, closed] = EYES.find(([from]) => q >= from);
  const look = shut ? closed : open;
  const size = look[0].length;
  for (const side of [-1, 1]) {
    const i0 = Math.round((t + side * 0.43) * q - (size - 1) / 2);
    look.forEach((line, b) =>
      [...line].forEach((c, a) => {
        if (c !== '.')
          put(i0 + a, b - 1 - Math.round(0.02 * q) + (size < 3 ? 1 : 0), c === 'w' ? GLINT : INK);
      })
    );
  }
  const nx = Math.round(t * 1.7 * q);
  const ny = Math.round(0.2 * q);
  for (const a of [-1, 0, 1]) put(nx + a, ny, INK);
  put(nx, ny + 1, INK);
  if (q > 11) put(nx - 1, ny, mix(INK, GLINT, 0.35));
  const my = ny + Math.round(0.2 * q);
  const line = mix(INK, RUST[1], 0.3);
  put(nx, my, line);
  for (const side of [-1, 1]) {
    put(nx + side, my + 1, line);
    if (q > 11) put(nx + side * 2, my + 1, line);
    if (q > 11) put(nx + side * 3, my, line);
    else put(nx + side * 2, my, line);
  }

  const out = [];
  for (let k = 0; k < w * h; k++)
    if (edged[k]) out.push([(flip ? -1 : 1) * ((k % w) - left), Math.floor(k / w) - up, edged[k]]);
  return out;
}
