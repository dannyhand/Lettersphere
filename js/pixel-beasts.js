// Animals for the scenes in pixel art, made of round parts that are shaded like real ones, in big dots: so the same animal can be
// drawn in any size, and its parts can move. Sky Harbor's fox and rabbit are, and the guests of After Hours.
// (Alleycat's cats have a file of their own: js/alley-cats.js.)
//
// An animal's places are measured from the ground under its middle, in heights of its own: x to the right, y up.
import { clamp, grain, mix, steps } from './pixel-paint.js';

// ---------------- what they're made of ----------------

/**
 * A round part: its middle, half its width and height, how near it is (z: the higher, the nearer), and its shades, from dark to light. more:
 * turn (it leans to the left by so much of a full turn), dim (how much darker it is), flat (how little it's rounded: 0 to 1), edge (no
 * light on its edge: false).
 */
export const ball = (x, y, rx, ry, z, list, more = {}) => ({ x, y, rx, ry, z, list, ...more });
/** A pointed part: its three corners ([x, y] each), for ears and beaks. */
export const point = (corners, z, list, more = {}) => ({ corners, z, list, ...more });
/** Round parts along a smooth curve through points ([x, y] each), from r0 to r1 thick: a tail, an arm or a neck. colour(f): its shades at f of the way (or one list). */
export function limb(points, r0, r1, z, colour, more = {}) {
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
const tone = (list, v, i, j) =>
  list[clamp(Math.floor(clamp(v) * (list.length - 1) + 0.5 + (grain(i, j) - 0.5) * 0.4), 0, list.length - 1)];

/**
 * An animal as dots: a list of [column, row, colour], from the dot on the ground under its middle (rows go down).
 *   parts   round and pointed ones (see `ball`, `point` and `limb`)
 *   tall    how many dots high it is, if it's 1 high
 *   marks   its eyes, nose and so on: { x, y, rows, ink } each: rows of letters, with their middle at (x, y), and the colour of each letter
 *           (small: other rows for when it's under `from` dots high)
 *   light   the light on its edges: { left, right, top } (a colour each, or none), and how strong
 *   sun     where the light on all of it comes from: [x, y, how strong]
 */
export function beastDots(
  parts,
  tall,
  { marks = [], light = {}, sun = [-0.16, 0.28], ink = [24, 18, 40] } = {}
) {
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
export function keeper(make, most = 400) {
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
export function putBeast(pic, dots, i, j, z = 0, { flip = false, a = 1 } = {}) {
  for (const [x, y, c] of dots) {
    const at = i + (flip ? -1 - x : x);
    const s = a < 1 ? steps(a, at, j + y) : 1;
    if (s) pic.put(at, j + y, z, c, s);
  }
}
