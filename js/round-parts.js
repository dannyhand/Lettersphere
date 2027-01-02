// Little animals in pixel art that are made of round parts, each shaded like a real ball: so the same one can be drawn in
// any size, turn its head, and move its paws or wings. (Frosted Window's cardinals, for one.)
//
// An animal's places are measured from a point of its own (the middle of its head, say) in a size of its own (half its
// head's width): x to the right, y up.
import { clamp, mix, noise, shade } from './pixel-paint.js';

/** How far (x, y) is from the line from a to b, and how far along that line: [far, 0 to 1]. */
export function toLine(x, y, [ax, ay], [bx, by]) {
  const [dx, dy] = [bx - ax, by - ay];
  const t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1));
  return [Math.hypot(x - ax - dx * t, y - ay - dy * t), t];
}

/**
 * A sheet to put an animal together on. q: how many dots to one of its sizes; left and up: how far it reaches from its
 * point to either side and upwards (in those sizes), down: and downwards. light: -1 for light from the left, 1 from the right.
 */
export function partsSheet(q, { left, up, down, seed = 1, light = -1 }) {
  const [l, u] = [Math.ceil(q * left), Math.ceil(q * up)];
  const [w, h] = [l * 2 + 1, u + Math.ceil(q * down)];
  const dots = new Array(w * h).fill(null);
  const sheet = {
    dots,
    /** Go over the dots between these places: each(k, x, y, i, j). */
    over(x0, x1, y0, y1, each) {
      for (let j = Math.max(0, Math.floor(u - y1 * q)); j <= Math.min(h - 1, Math.ceil(u - y0 * q)); j++)
        for (let i = Math.max(0, Math.floor(l + x0 * q)); i <= Math.min(w - 1, Math.ceil(l + x1 * q)); i++)
          each(j * w + i, (i - l) / q, (u - j) / q, i, j);
    },
    /** A round part in these shades (dark to light). dim: darker by that much; rough: how ragged its edge is; turned: in radians. */
    ball(cx, cy, rx, ry, list, { dim = 0, rough = 0, turned = 0 } = {}) {
      const [c, s] = [Math.cos(turned), Math.sin(turned)];
      const r = Math.max(rx, ry) * (1 + rough);
      // (each dot that's in it)
      sheet.over(cx - r, cx + r, cy - r, cy + r, (k, x, y, i, j) => {
        const [dx, dy] = [x - cx, y - cy];
        const [a, b] = [(dx * c + dy * s) / rx, (dy * c - dx * s) / ry];
        const d = Math.hypot(a, b) + (rough ? (noise(i / 1.3, j / 1.3, seed) - 0.5) * rough : 0);
        if (d > 1) return;
        const deep = Math.sqrt(Math.max(0, 1 - d * d));
        dots[k] = shade(
          list,
          0.46 + (dx / rx) * 0.2 * light + (dy / ry) * 0.24 + deep * 0.12 - dim,
          i,
          j,
          0.55
        );
      });
    },
    /** A limb along these points, from r0 to r1 thick. */
    limb(pts, r0, r1, list, dim = 0) {
      const r = Math.max(r0, r1);
      for (let n = 1; n < pts.length; n++) {
        const [a, b] = [pts[n - 1], pts[n]];
        sheet.over(
          Math.min(a[0], b[0]) - r,
          Math.max(a[0], b[0]) + r,
          Math.min(a[1], b[1]) - r,
          Math.max(a[1], b[1]) + r,
          // (each dot that's near enough to the line)
          (k, x, y, i, j) => {
            const [d, t] = toLine(x, y, a, b);
            const own = r0 + (r1 - r0) * ((n - 1 + t) / (pts.length - 1));
            if (d > own) return;
            const [mx, my] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
            dots[k] = shade(
              list,
              0.42 + ((y - my) / own) * 0.3 + ((x - mx) / own) * 0.16 * light - dim,
              i,
              j,
              0.5
            );
          }
        );
      }
    },
    /** A flat three-cornered part: an ear, a beak, a crest. */
    corner([a, b, c], list, dim = 0) {
      const [xs, ys] = [0, 1].map((n) => [a[n], b[n], c[n]]);
      /** On which side of the line from p to e a place is. */
      const side = (p, e, x, y) => (e[0] - p[0]) * (y - p[1]) - (e[1] - p[1]) * (x - p[0]);
      // (each dot that's on the same side of all three)
      sheet.over(Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys), (k, x, y, i, j) => {
        const [d, e, f] = [side(a, b, x, y), side(b, c, x, y), side(c, a, x, y)];
        if (!((d >= 0 && e >= 0 && f >= 0) || (d <= 0 && e <= 0 && f <= 0))) return;
        const mid = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3];
        dots[k] = shade(list, 0.5 + (x - mid[0]) * 0.5 * light + (y - mid[1]) * 0.35 - dim, i, j, 0.5);
      });
    },
    /** Light on the edges that face it, and a dark line along those that don't: do this last, before the face. */
    edges(glow, dark, much = 0.42, deep = 0.38) {
      const was = dots.slice();
      for (let k = 0; k < w * h; k++) {
        if (!was[k]) continue;
        const i = k % w;
        const [a, b] = [i > 0 && was[k - 1], i < w - 1 && was[k + 1]];
        const [lit, unlit] = light < 0 ? [a, b] : [b, a];
        if (!lit || !(k >= w && was[k - w])) dots[k] = mix(was[k], glow, much);
        else if (!unlit || !(k + w < w * h && was[k + w])) dots[k] = mix(was[k], dark, deep);
      }
    },
    /** One dot, counted from the animal's point (rows go down). */
    put(i, j, c) {
      const k = (j + u) * w + i + l;
      if (i + l >= 0 && i + l < w && k >= 0 && k < w * h) dots[k] = c;
    },
    /** All of it, as [column, row, colour] from its point. flip: the other way round. */
    list(flip = false) {
      const out = [];
      for (let k = 0; k < w * h; k++)
        if (dots[k]) out.push([(flip ? -1 : 1) * ((k % w) - l), Math.floor(k / w) - u, dots[k]]);
      return out;
    },
  };
  return sheet;
}
