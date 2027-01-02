// Solid things for the scenes in pixel art that flat panels (js/pixel-paint.js) can't make: rocks out of facets, and
// round bodies such as a balloon or a boat's hull. Sky Harbor's islands and airships are made with these, and After
// Hours' floats.
//
// Places are in metres, seen through the scene's camera, like everything else there; whatever is nearest is
// what's seen. This file is for the painter's thread too, so nothing here may use the page.
import { clamp } from './pixel-paint.js';

// ---------------- sums with points ([x, y, z]) ----------------

/** From b to a. */
export const less = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
/** How far one goes along the other. */
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** Square to both. */
export const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
/** The same way, 1 long. */
export function unit(a) {
  const long = Math.hypot(...a) || 1;
  return [a[0] / long, a[1] / long, a[2] / long];
}

// ---------------- facets ----------------

/**
 * Paint a flat triangle with its corners at a, b and c. look(p, i, j, n) gives its colours (see `put` in js/pixel-paint.js) at a
 * point p; n: the way it faces, towards us. null: nothing's there.
 */
export function facet(s, v, a, b, c, what, look) {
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

// ---------------- round bodies ----------------

/** A body's own directions: it's turned by `yaw` (0: its bow is to the right, more: towards us), and its bow is up by `tilt`. Gives { out, into }: from its own places to the scene's, and back (ways only, not places). */
export function turned(yaw, tilt = 0) {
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
export function carve(s, v, { at, frame, reach }, what, f, look) {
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
/** About how far a point is from an egg with its middle at 0, `a` long (half), `b` high and `c` wide. */
export function egg(x, y, z, a, b, c) {
  const near = Math.hypot(x / a, y / b, z / c);
  if (near < 1e-6) return -Math.min(a, b, c);
  return (near * (near - 1)) / Math.hypot(x / (a * a), y / (b * b), z / (c * c));
}

/** Paint a cord from a to b ([x, y, z] each), hanging `sag` metres lower between them. thick: in metres (one dot at least). */
export function cord(s, v, a, b, what, colour, { sag = 0, thick = 0 } = {}) {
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

/** How light a surface is that faces n, in the light from `lights`: [way to it, how strong] each, over `least`. */
export const lightOn = (n, lights, least = 0) =>
  lights.reduce((sum, [way, strong]) => sum + clamp(dot(n, way)) * strong, least);
