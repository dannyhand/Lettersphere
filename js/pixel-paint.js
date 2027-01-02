// What the scenes in pixel art are painted with: Night Walk's (js/night-walk.js), Seaside
// Station's (js/station.js), After the Rain's (js/after-rain.js), Alleycat's (js/alley.js), Sky
// Harbor's (js/sky-harbor.js), After Hours' (js/after-hours.js) and Silk Yard's (js/silk.js).
// Their places are in metres, seen from a point through a camera (viewer): x to the right, y up, z ahead of us. So everything
// is in true perspective in any window.
//
// A scene is painted once, in a worker (js/painting.js), and then put together again and again on
// the game's own thread (js/backgrounds-*.js, played by js/pixel-stage.js). This file is for both,
// so nothing here may use the page.

// ---------------- chance ----------------

/** Random numbers from 0 to 1, always the same ones. */
export function dice(seed) {
  let n = seed;
  /** The next one. */
  return () => {
    n = (n * 1664525 + 1013904223) >>> 0;
    return n / 4294967296;
  };
}
/** A number from 0 to 1 that belongs to the place (x, y), in whole numbers. s: another set of them. */
export function chance(x, y, s = 0) {
  let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s + 11, 2146249080);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
/** From 0 to 1, but gentle at both ends. */
export const eased = (t) => t * t * (3 - 2 * t);
/** Soft noise from 0 to 1: hills and dips about 1 wide. across: after how many it comes round again. */
export function noise(x, y, s = 0, across = 0) {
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
export const cloudy = (x, y, s) =>
  noise(x, y, s) * 0.55 + noise(x * 2.1, y * 2.1, s + 1) * 0.3 + noise(x * 4.3, y * 4.3, s + 2) * 0.15;

// ---------------- colours ----------------

/** A number, kept between two others. */
export const clamp = (v, low = 0, high = 1) => Math.max(low, Math.min(high, v));
/** Up from 0 to 1 between a and b, and down again between c and d. */
export const swell = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));
/** Colours as [red, green, blue], from "#0a1b2c #..." */
export const colours = (list) =>
  list.split(' ').map((c) => [1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16)));
/** A colour between two: t of the way from a to b. */
export const mix = (a, b, t) => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

// How much light a dot needs to go up a shade: in a fixed pattern of 4 by 4, so that shades run into
// each other in dots.
const PATTERN = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
/** That much, for the dot (i, j): 0 to 1. */
export const grain = (i, j) => PATTERN[(j & 3) * 4 + (i & 3)];
/** One of a list of shades: v from 0 to 1. soft: how far they run into each other. */
export function shade(list, v, i, j, soft = 1) {
  const last = list.length - 1;
  return list[clamp(Math.floor(clamp(v) * last + (grain(i, j) - 0.5) * soft * 0.8 + 0.5), 0, last)];
}
/** How strong something see-through is at a dot (a: 0 to 1): in seven even steps. */
export const steps = (a, i, j) => Math.floor(clamp(a) * 7 + grain(i, j) * 0.8) / 7;

// ---------------- how far off ----------------

/** How far off a dot is, as a map has it: 1 to 255, finer nearby. */
export const packed = (z) => clamp(Math.round(Math.sqrt(z / 110) * 255), 1, 255);
/** And back: in metres. */
export const unpacked = (n) => (n / 255) ** 2 * 110;

/** The nearest of some boxes ([x from, to, y from, to, z from, to, ...]) along a line from `o` in direction `d`: [how far, which face (0: x, 1: y, 2: z), the box], or null. */
export function nearest(o, d, boxes) {
  let best = null;
  for (const b of boxes) {
    let into = 1e-3;
    let out = 1e9;
    let face = -1;
    for (let k = 0; k < 3; k++) {
      if (Math.abs(d[k]) < 1e-9) {
        if (o[k] < b[k * 2] || o[k] > b[k * 2 + 1]) into = 2e9;
        continue;
      }
      const a = (b[k * 2] - o[k]) / d[k];
      const c = (b[k * 2 + 1] - o[k]) / d[k];
      if (Math.min(a, c) > into) {
        into = Math.min(a, c);
        face = k;
      }
      out = Math.min(out, Math.max(a, c));
    }
    if (into <= out && face >= 0 && (!best || into < best[0])) best = [into, face, b];
  }
  return best;
}

// ---------------- a picture that's being put together ----------------

/**
 * A picture w by h dots: { dots: red, green, blue and 255 for each, w, h }, with
 *   put(i, j, z, colour, a)   a colour on a dot, unless something nearer than z metres is there (map: see
 *                             `plate`; none: nothing is). a: how strong (left out: all of it)
 *   show(ctx)                 onto the canvas
 */
export function picture(w, h, map) {
  const paper = new ImageData(w, h);
  const dots = paper.data.fill(255);
  return {
    w,
    h,
    dots,
    /** Paint a dot (see above). */
    put(i, j, z, colour, a = 1) {
      if (i < 0 || j < 0 || i >= w || j >= h || a <= 0) return;
      const k = (j * w + i) * 4;
      if (map?.[k] && unpacked(map[k]) < z) return;
      for (let n = 0; n < 3; n++) dots[k + n] += (colour[n] - dots[k + n]) * a;
    },
    /** Put it on the canvas. */
    show: (ctx) => ctx.putImageData(paper, 0, 0),
  };
}

// ---------------- by day ----------------
// The rest is for Seaside Station, After the Rain and (at night) Alleycat.

/**
 * How a scene is seen: what's given (w and h, the picture's size in dots; far, dots to a metre one
 * metre away; line and mid, the row of the horizon and the column straight ahead; eye, where we
 * are), and where a point is on it.
 */
export const viewer = (v) => ({
  ...v,
  /** The column of a point x to the right, z metres on. */
  sx: (x, z) => v.mid + ((x - v.eye.x) * v.far) / z,
  /** The row of a point y up, z metres on. */
  sy: (y, z) => v.line + ((v.eye.y - y) * v.far) / z,
});

/**
 * What a scene is painted on, w by h dots: `many` pictures of it (in other light, say), and a map with
 * how far off each dot is (red: see `packed`; 0: the sky) and what it is (green). Whatever is nearest
 * is what's seen, in any order they're painted.
 */
export function plate(w, h, many = 1) {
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

/**
 * Paint something flat: p is one corner, a and b its two sides from there ([x, y, z] each, in metres,
 * square to each other). look(u, v, i, j, z) gives its colours at a point: u and v from 0 to 1 along the
 * two sides (null: nothing's there).
 */
export function panel(s, v, p, a, b, what, look) {
  const n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const from = [p[0] - v.eye.x, p[1] - v.eye.y, p[2]];
  const top = from[0] * n[0] + from[1] * n[1] + from[2] * n[2];
  const [aa, bb] = [a, b].map((e) => e[0] ** 2 + e[1] ** 2 + e[2] ** 2);
  const corners = [
    [0, 0],
    [1, 0],
    [0, 1],
    [1, 1],
  ].map(([f, g]) => [0, 1, 2].map((k) => p[k] + a[k] * f + b[k] * g));
  let [i0, i1, j0, j1] = [0, s.w - 1, 0, s.h - 1];
  if (corners.every((c) => c[2] > 0.4)) {
    const [is, js] = [corners.map((c) => v.sx(c[0], c[2])), corners.map((c) => v.sy(c[1], c[2]))];
    i0 = Math.max(0, Math.floor(Math.min(...is)));
    i1 = Math.min(i1, Math.ceil(Math.max(...is)));
    j0 = Math.max(0, Math.floor(Math.min(...js)));
    j1 = Math.min(j1, Math.ceil(Math.max(...js)));
  }
  for (let j = j0; j <= j1; j++)
    for (let i = i0; i <= i1; i++) {
      const [dx, dy] = [(i + 0.5 - v.mid) / v.far, (v.line - j - 0.5) / v.far];
      const under = dx * n[0] + dy * n[1] + n[2];
      if (!under) continue;
      const z = top / under;
      if (z < 0.4 || z > s.at(i, j)) continue;
      const q = [dx * z - from[0], dy * z - from[1], z - from[2]];
      const f = (q[0] * a[0] + q[1] * a[1] + q[2] * a[2]) / aa;
      const g = (q[0] * b[0] + q[1] * b[1] + q[2] * b[2]) / bb;
      if (f < 0 || g < 0 || f > 1 || g > 1) continue;
      const c = look(f, g, i, j, z);
      if (c) s.put(i, j, z, what, ...(Array.isArray(c[0]) ? c : [c]));
    }
}
/**
 * Paint a box ([x from, to, y from, to, z from, to]), the faces of it that we see. look(face, x, y, z, i, j)
 * gives its colours: face is 'front' (to us), 'top', 'under', 'left' or 'right' (the way it looks).
 */
export function block(s, v, [x0, x1, y0, y1, z0, z1], what, look) {
  const [X, Y, Z] = [x1 - x0, y1 - y0, z1 - z0];
  if (z0 > 0.4)
    panel(s, v, [x0, y0, z0], [X, 0, 0], [0, Y, 0], what, (f, g, i, j) =>
      look('front', x0 + f * X, y0 + g * Y, z0, i, j)
    );
  if (v.eye.y > y1 || v.eye.y < y0) {
    const [y, face] = v.eye.y > y1 ? [y1, 'top'] : [y0, 'under'];
    panel(s, v, [x0, y, z0], [X, 0, 0], [0, 0, Z], what, (f, g, i, j) =>
      look(face, x0 + f * X, y, z0 + g * Z, i, j)
    );
  }
  if (v.eye.x < x0 || v.eye.x > x1) {
    const [x, face] = v.eye.x < x0 ? [x0, 'left'] : [x1, 'right'];
    panel(s, v, [x, y0, z0], [0, 0, Z], [0, Y, 0], what, (f, g, i, j) =>
      look(face, x, y0 + g * Y, z0 + f * Z, i, j)
    );
  }
}

export const DRIFT = 800; // how many dots wide the clouds are, before they come round again

/**
 * Heaped clouds as a picture DRIFT dots wide and h high, that comes round again: each of `clouds` is { x, base,
 * wide, tall }, its middle, the row of its flat underside, and its size in dots. list: their shades, from dark
 * to light. The sun is up on the left. (Where there's no cloud, nothing is.) split: how much smaller the heaps of
 * a big one are, for its size, and so how many more it has (0 to 0.6). across: another width than DRIFT. A small
 * cloud can be `whole`: of more heaps and with a smoother edge, as it would have gaps in it otherwise.
 */
export function heaped(h, clouds, list, seed = 3, split = 0, across = DRIFT) {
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
export function leafy(s, x, y, rx, ry, z, what, lists, own, { flowers = null, dim = 0 } = {}) {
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
export const wheelIn = (w, h) =>
  w > h * 1.15 ? [w * 0.772, h * 0.583, h * 0.262] : [w / 2, h * 0.787, w * 0.4];

/**
 * Where there's room for a face in a tall window, however big a level's crossword is (tools/claude/room.py shows it). wheel: where the letter
 * wheel is, [column, row, half its width, px to a dot]; h: how many rows the window has. Gives { small: a short phone?, end: the row that the
 * crossword comes down to at most, low(off, half): the lowest row to stand on beside the wheel, clear of it, `off` to the side of its
 * middle, for something that reaches `half` towards it }.
 */
export function roomBeside([, cy, q, px = 3], h) {
  const small = h * px <= 700; // (in a taller window there's a strip of 66 px between the crossword and the wheel; here it's 19)
  return {
    small,
    end: cy - q - (small ? 19 : 66) / px,
    /** How low something can stand beside the wheel: on its round edge, there. */
    low: (off, half) => cy - Math.sqrt(Math.max(0, q * q - Math.max(0, off - half) ** 2)),
  };
}
