// Water that mirrors what stands round it, in the scenes in pixel art: After the Rain's puddles and rice
// fields, and the wet stones of Alleycat.
//
// Which dot is seen in each dot of water is worked out once, where the scene is painted (`mirrored`). When
// it's played, each dot of water gets the colour of that one, so whatever moves is mirrored too; and where a drop
// falls in, rings go over it (`ringsOn`).
//
// This file is for the painter's thread and the game's own (see js/pixel-paint.js), so nothing here may use the page.
import { clamp, unpacked } from './pixel-paint.js';

// What a dot of the map can be:
export const LAND = 1;
export const PUDDLE = 2; // water on the road
export const FIELD = 3; // ...and in the rice fields
export const WET = 4; // a wet road, which mirrors a little

// ---------------- mirrors ----------------

/**
 * What the water mirrors, as a picture: each dot of it (see PUDDLE, FIELD and WET) has the number of the dot that's seen
 * in it, and 1, in its red, green and blue (a byte each, the lowest first; 0: nothing that's in the picture).
 * The line of sight goes on from the water, up. What's z metres off is seen in it as far below the horizon as it's
 * above, less twice our height there; so the search is from the nearest down to the sky. map: the plate's map; low: how high
 * the water in FIELD is (the rest: 0).
 */
export function mirrored(s, v, map, low = 0) {
  const { w, h, line, far, eye } = v;
  const dots = new Uint8ClampedArray(w * h * 4);
  for (let j = line; j < h; j++)
    for (let i = 0; i < w; i++) {
      const k = (j * w + i) * 4;
      const what = map[k + 1];
      if (what !== PUDDLE && what !== FIELD && what !== WET) continue;
      const own = s.at(i, j);
      const sky = 2 * line - j - 1; // the row that's as far above the horizon
      const tall = 2 * (eye.y - (what === FIELD ? low : 0)) * far;
      let row = sky;
      for (let shift = Math.min(h - 1 - sky, Math.ceil(tall / own)); shift > 0; shift--) {
        if (sky + shift < 0) break;
        const n = ((sky + shift) * w + i) * 4;
        const z = map[n] && map[n + 1] === LAND ? s.at(i, sky + shift) : 0;
        // (dots are coarse, so nearly as far down as it should be is enough)
        if (z > own * 1.01 && Math.abs(tall / z - shift) < 0.8) {
          row = sky + shift;
          break;
        }
      }
      if (row < 0) continue;
      const n = row * w + i + 1;
      dots.set([n & 255, (n >> 8) & 255, n >> 16, 255], k);
    }
  return { w, h, dots };
}

// ---------------- playing it ----------------

/**
 * The water of a view: for each dot of it its place (k), the place it mirrors (from; -4: nothing in the picture), its
 * column and row, what it is, and how strong a mirror. mirror: the picture that says so (see `mirrored`); mirrors(what, z): how strong one z metres off is.
 */
export function waterIn(v, map, mirror, mirrors) {
  const places = [];
  for (let k = 0; k < map.length; k += 4) if ([PUDDLE, FIELD, WET].includes(map[k + 1])) places.push(k);
  const n = places.length;
  const water = {
    n,
    k: Int32Array.from(places),
    from: new Int32Array(n),
    i: new Int16Array(n),
    j: new Int16Array(n),
    what: new Uint8Array(n),
    strong: new Float32Array(n),
    at: new Int32Array(map.length / 4).fill(-1), // the number that a dot of the picture has here
  };
  // what's known of each dot
  places.forEach((k, m) => {
    water.from[m] = (mirror[k] + mirror[k + 1] * 256 + mirror[k + 2] * 65536 - 1) * 4;
    water.what[m] = map[k + 1];
    water.strong[m] = mirrors(map[k + 1], unpacked(map[k]));
    water.i[m] = (k / 4) % v.w;
    water.j[m] = Math.floor(k / 4 / v.w);
    water.at[k / 4] = m;
  });
  return water;
}

/**
 * Rings on the water, from what fell in at (x, z) `age` seconds ago: bend is where each dot of water looks a bit
 * to the side (rows), bright where a ring catches the light. big: how far they go, in metres.
 */
export function ringsOn(v, water, off, bright, { x, z, age, big = 0.5, level = 0 }) {
  const out = 0.06 + big * Math.min(1, age / 1.1) ** 0.75;
  const fades = clamp(1 - age / 1.15);
  if (!fades || z < 1.2) return;
  const one = v.far / z;
  const flat = ((v.eye.y - level) * v.far) / (z * z); // rows to a metre of z
  const [i0, j0] = [v.sx(x, z), v.sy(level, z)];
  const [rx, ry] = [out * one + 1, out * flat + 1];
  const wide = Math.max(0.035, 0.6 / one, 0.5 / flat);
  const [i1, i2] = [Math.max(0, Math.floor(i0 - rx)), Math.min(v.w - 1, i0 + rx)];
  const last = Math.min(v.h - 1, j0 + ry);
  // (most dots are on neither of its two rings: they're passed over with the least work)
  const [out2, half] = [(out + wide) ** 2, out * 0.55];
  const [gap0, gap1] = [(half + wide) ** 2, Math.max(0, out - wide) ** 2];
  const hole = Math.max(0, half - wide) ** 2;
  for (let j = Math.max(0, Math.floor(j0 - ry)); j <= last; j++) {
    const b = (j + 0.5 - j0) / flat;
    for (let i = i1; i <= i2; i++) {
      const a = (i + 0.5 - i0) / one;
      const d2 = a * a + b * b;
      if (d2 > out2 || d2 < hole || (d2 > gap0 && d2 < gap1)) continue;
      const m = water.at[j * v.w + i];
      if (m < 0) continue;
      const d = Math.sqrt(d2);
      const most = water.what[m] === WET ? 0.35 : 0.75;
      for (let n = 0; n < 2; n++) {
        const ring = n ? half : out;
        const near = 1 - Math.abs(d - ring) / wide;
        if (near <= 0) continue;
        const part = n ? 0.6 : 1;
        off[m] += (d < ring ? 2 : -2) * fades * part;
        bright[m] = Math.max(bright[m], near * fades * part * most);
      }
    }
  }
}
