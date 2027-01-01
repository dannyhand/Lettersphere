// After the Rain's scene, painted dot by dot: you're standing on a country road just after a shower,
// between rice fields under water and bushes of hydrangeas, looking to where the road winds up into
// green hills. js/backgrounds-after-rain.js plays it.
//
// Its places are in metres (js/pixel-paint.js): x to the right of us, y up from the road, z ahead.
// It's painted twice at once: under the clouds, and in the sun that comes out for the win. The map
// that's painted with it says how far off each dot is, and which dots are water: those are mirrors,
// and are given the colours of what they mirror when the scene is played (see `mirrored`).
//
// This is done in a worker (js/painting.js), so nothing here may use the page.
import {
  DRIFT,
  block,
  chance,
  clamp,
  cloudy,
  colours,
  dice,
  eased,
  heaped,
  leafy,
  mix,
  noise,
  panel,
  plate,
  shade,
  viewer,
} from './pixel-paint.js';

// ---------------- colours ----------------
// each from dark to light
export const SKY = colours('#7fa9d6 #93b9df #a9cae6 #bfd9ec #d4e6ef #e6f0ee #f3f5ea'); // between the clouds
export const BLUE = colours('#4fa8e4 #66b8ea #82c8ef #a0d8f3 #bfe6f5 #dcf1f2 #f0f7ea'); // ...and when they've opened
export const CLOUD = colours('#a3aec6 #b5bed2 #c8cfde #dadfe9 #eaedf1 #f7f7f3');
const GREEN = colours('#1f5043 #2b6a4b #3f8854 #60a55c #8cc169 #bcd982 #e2efac');
const HILL = colours('#4f8f7c #63a383 #7cb78c #9acb9a #b9dcac');
const FAR = colours('#8fb0c9 #a3c1d2 #b8d1da #cde0e1');
const ROAD = colours('#4b5563 #5a6573 #6b7684 #7f8a95 #969fa6 #b0b6b8 #cbcec9');
const LINE = colours('#aab0ae #c8cbc4 #e2e2d6 #f5f3e6');
const WOOD = colours('#443733 #5f4d44 #7d6858 #9c866f #bba68c');
export const PETALS = [
  colours('#4a5fc0 #6f86dd #9db0f0 #cdd8fb'),
  colours('#7a55b8 #9d7ad4 #c2a6ea #e6d8f9'),
  colours('#b85a9a #d583b8 #edb0d3 #fadcec'),
];
const WALLS = colours('#a99a86 #cbbda5 #e6dcc6 #f7f1e0');
const TILES = colours('#8e3f35 #b2543f #cd7253 #e39a75');
export const SUN = [255, 244, 204];

// ---------------- the place ----------------

export const LAND = 1;
export const PUDDLE = 2; // water on the road
export const FIELD = 3; // ...and in the rice fields
export const WET = 4; // the wet road, which mirrors a little
const HALF = 2.15; // half the road's width
const CLIMBS = 36; // where it starts to climb
export const FIELDS = -0.42; // how far below the road the water in the fields is

/** How high the ground is, z metres on. */
export const rise = (z) => {
  const on = Math.max(0, z - CLIMBS);
  return on < 14 ? (on * on * 0.105) / 28 : 0.735 + (on - 14) * 0.105;
};
/** Where the middle of the road is, z metres on: it winds. */
export const bend = (z) =>
  -3.6 * eased(clamp((z - 9) / 19)) +
  11 * eased(clamp((z - 27) / 21)) -
  27 * eased(clamp((z - 47) / 26)) +
  22 * eased(clamp((z - 72) / 30));

/** How the scene is seen on a picture w by h dots (see `viewer` in js/pixel-paint.js). over: what's different, for a look from another spot. */
export function rainView(w, h, over) {
  const wide = w > h;
  return viewer({
    w,
    h,
    wide,
    far: wide ? Math.min(w * 0.62, h * 0.92) : h * 0.57,
    line: Math.round(h * (wide ? 0.49 : 0.545)),
    mid: w * 0.5,
    eye: { x: 0.35, y: 1.62 },
    ...over,
  });
}

/** The colour of something in both lights: shades of a list, under the clouds and in the sun. */
const both = (list, v0, i, j, soft = 0.8, sun = 0.16) => {
  const c = shade(list, v0, i, j, soft);
  return [c, mix(shade(list, v0 + sun, i, j, soft), SUN, 0.1)];
};

// The puddles: x and z of each one's middle, half its width and half its length.
const PUDDLES = [
  [-0.95, 2.75, 0.85, 0.5],
  [1.0, 3.7, 0.78, 0.62],
  [-0.5, 5.4, 1.15, 0.8],
  [1.05, 7.4, 0.8, 0.95],
  [-1.2, 9.3, 0.75, 1.3],
  [0.45, 12.2, 1.2, 1.5],
  [-1.0, 16.8, 0.9, 1.9],
  [0.7, 22, 1, 2.4],
];
/** How deep in a puddle a point of the road is: over 0 it's in one. off: how far from the road's middle. */
export function puddleAt(off, z) {
  let deep = -1;
  for (const [x, z0, a, b] of PUDDLES) {
    const near = 1 - Math.hypot((off - x) / a, (z - z0) / b);
    if (near > -0.6) deep = Math.max(deep, near + (noise(off * 2.3, z * 1.7, 11) - 0.5) * 0.75);
  }
  return deep;
}

/** Paint the road, the grass at its sides, the rice fields and the meadow. */
function ground(s, v) {
  // which z is seen on each row: the ground is level, and then climbs. (The nearest that's met on a line of sight.)
  const seen = [];
  for (let j = 0; j < s.h; j++) {
    const down = (j + 0.5 - v.line) / v.far;
    let z = down > 0 ? v.eye.y / down : 1e9;
    if (z > CLIMBS) {
      z = 1e9;
      for (let on = CLIMBS; on < 104; on += 0.25)
        if (v.eye.y - down * on <= rise(on)) {
          z = on;
          break;
        }
    }
    seen.push(z);
  }
  for (let j = Math.max(0, v.line - Math.round(v.far * 0.12)); j < s.h; j++) {
    const z = seen[j];
    if (z > 103) continue;
    const down = (j + 0.5 - v.line) / v.far;
    for (let i = 0; i < s.w; i++) {
      const across = (i + 0.5 - v.mid) / v.far;
      const x = v.eye.x + across * z;
      const off = x - bend(z);
      const edge = HALF + (noise(z * 1.4, off > 0 ? 1 : 2, 21) - 0.5) * 0.3 * clamp(12 / z);
      if (Math.abs(off) < edge) {
        // the road: wet, with puddles, and a white line along each side
        const deep = z < 27 ? puddleAt(off, z) : -1;
        const thin = Math.max(0.05, (z / v.far) * 0.6);
        const worn = cloudy(off * 3, z * 1.3, 22);
        const line = Math.abs(Math.abs(off) - HALF + 0.32) < thin && worn > 0.34;
        let light =
          0.5 +
          (cloudy(off * 1.1, z * 0.6, 23) - 0.5) * 0.3 +
          (z < 10 ? (chance(Math.floor(x * 24), Math.floor(z * 12), 24) - 0.5) * 0.14 : 0);
        light -= clamp(0.4 + deep * 1.6) * 0.22; // (darker round the puddles)
        if (deep > 0.16) s.put(i, j, z, PUDDLE, ...both(ROAD, light - 0.12, i, j, 0.7));
        else
          s.put(
            i,
            j,
            z,
            z < 40 ? WET : LAND,
            ...(line ? both(LINE, 0.55 + (worn - 0.5) * 0.4, i, j, 0.6) : both(ROAD, light, i, j, 0.8))
          );
        continue;
      }
      const grass = Math.abs(off) - edge;
      if (off < 0 && grass > 0.75 + noise(z * 0.5, 4, 25) * 0.5 && z < CLIMBS + 2) {
        // the rice fields, lower than the road; banks of grass run between them
        const zf = (v.eye.y - FIELDS) / down;
        const xf = v.eye.x + across * zf;
        const inField = zf < CLIMBS + 1 && down > 0;
        const bank =
          Math.abs(((zf - 4.5 + xf * 0.06) % 11.5) - 0.4) < 0.42 || Math.abs(((xf + 40) % 13) - 0.35) < 0.35;
        if (inField && !bank) {
          s.put(i, j, zf, FIELD, SKY[4]);
          continue;
        }
        s.put(
          i,
          j,
          Math.min(zf > 0 ? zf : z, z + 3),
          LAND,
          ...both(GREEN, 0.5 + (cloudy(xf, zf, 26) - 0.5) * 0.4, i, j)
        );
        continue;
      }
      const tone =
        0.52 +
        (cloudy(x * 0.9, z * 0.6, 27) - 0.5) * 0.5 +
        (chance(i, j, 28) - 0.5) * 0.12 -
        (grass < 0.25 ? 0.14 : 0) +
        clamp((z - 30) / 80) * 0.18;
      const flower = z < 40 && noise(x * 1.7, z * 1.1, 29) > 0.66 && chance(i, j, 30) > 0.88;
      s.put(i, j, z, LAND, ...(flower ? [LINE[3], [255, 255, 250]] : both(GREEN, tone, i, j)));
    }
  }
}

/** Paint the far mountains, the hills, and the trees on them. */
export function hills(s, v, r) {
  for (const [z, tone, high, slow, own] of [
    [900, 0.35, 0.12, 34, 41],
    [700, 0.7, 0.085, 21, 42],
  ])
    for (let i = 0; i < s.w; i++) {
      const u = (i - v.mid) / v.far;
      const top =
        v.far *
        (high * (0.45 + 0.75 * noise(u * 5.2 + 3, 1, own)) + (noise((i / slow) * 6, 2, own) - 0.5) * 0.012);
      for (let j = Math.round(v.line - top); j < v.line + 4; j++)
        s.put(i, j, z, LAND, ...both(FAR, tone - ((v.line - j) / top) * 0.35, i, j, 0.9, 0.1));
    }
  // hills covered in trees: row after row of clumps, the lower ones nearer
  /** How high the hill at a distance is, x metres to the right. */
  const tops = {
    // (the far one: the valley is open on the left, so that the fields there mirror the sky)
    150: (x) => 7 + 16 * clamp((x + 30) / 50) * clamp((95 - x) / 90) + noise(x / 15, 1, 43) * 5,
    // (the near one, higher on the right of the road)
    106: (x) => 5.8 + 18 * clamp((x - 2) / 40) + noise(x / 9, 2, 44) * (x < -6 ? 2.6 : 6),
  };
  for (const [z, list, size] of [
    [150, HILL, 5.4],
    [106, GREEN, 4.2],
  ]) {
    const side = (Math.max(v.mid, s.w - v.mid) / v.far) * z + 8;
    for (let x = -side; x < side; x += size * 0.55) {
      const top = tops[z](x);
      for (let y = top; y > (z === 106 ? 5.6 : 0); y -= size * 0.55) {
        const [i, j] = [v.sx(x + r() * size * 0.5, z), v.sy(y - size * 0.4 + r() * size * 0.3, z)];
        const q = ((size * v.far) / z) * (0.6 + r() * 0.5);
        trees(s, i, j, q, q * 0.78, z - (top - y) * 0.3, list, Math.floor(r() * 999), { dim: 0.02 });
      }
    }
  }
}
const inSun = new Map(); // a list of shades -> the same in the sun
/** A list of shades as it is, and as it is in the sun. */
function lit(list) {
  if (!inSun.has(list))
    inSun.set(
      list,
      list.map((c, n) => mix(list[Math.min(list.length - 1, n + 1)], mix(c, SUN, 0.16), 0.5))
    );
  return [list, inSun.get(list)];
}
/** A clump of leaves in both lights (see `leafy` in js/pixel-paint.js). */
const trees = (s, x, y, rx, ry, z, list, own, { flowers = null, dim = 0 } = {}) =>
  leafy(s, x, y, rx, ry, z, LAND, lit(list), own, { flowers: flowers && lit(flowers), dim });

/** Paint a farmhouse far off among the fields, with a red roof. */
export function farm(s, v, r) {
  const [x0, x1, z] = [-17.5, -11.5, 47];
  const y0 = rise(z) - 0.4;
  // its walls, with windows on our side
  block(s, v, [x0, x1, y0, y0 + 2.7, z, z + 6], LAND, (face, x, y, z2, i, j) => {
    const [f, g] = [(x - x0) / (x1 - x0), (y - y0) / 2.7];
    if (face === 'front' && g > 0.35 && g < 0.75 && (f * 4) % 1 > 0.3 && (f * 4) % 1 < 0.7)
      return [
        [92, 116, 140],
        [130, 160, 180],
      ];
    return both(WALLS, face === 'front' ? 0.62 : 0.4, i, j, 0.6);
  });
  panel(s, v, [x0 - 0.6, y0 + 2.6, z - 0.6], [x1 - x0 + 1.2, 0, 0], [0, 2.3, 3.4], LAND, (f, g, i, j) =>
    both(TILES, (g * 5) % 1 < 0.25 ? 0.3 : 0.62, i, j, 0.7)
  );
  for (let n = 0; n < 7; n++) {
    const q = (1.6 * v.far) / 50;
    trees(
      s,
      v.sx(x0 - 2.5 + (n % 2 ? 9.6 : 0) + r() * 2, 50),
      v.sy(y0 + 1 + r() * 2.4, 50),
      q,
      q,
      50,
      GREEN,
      800 + n
    );
  }
}

// The poles along the road: x to the right of its middle, and z.
export const POLES = [7.5, 20, 33, 47, 62, 78].map((z) => ({
  x: bend(z) - HALF - 0.75,
  z,
  y: rise(z),
  top: rise(z) + 7.2,
}));
const FIRST = { x: 5.2, z: -2.5, top: 7.4 }; // the one behind us, on the other side: its wires cross the road
/** The four wires between two poles: where one is, t (0 to 1) of the way. n: which. */
export function wireAt(a, b, n, t) {
  const side = n % 2 ? 0.66 : -0.66;
  return [
    a.x + (b.x - a.x) * t + side,
    a.top + (b.top - a.top) * t - (n > 1 ? 0.95 : 0.12) - Math.sin(Math.PI * t) * 0.75,
    a.z + (b.z - a.z) * t,
  ];
}
export const SPANS = [[FIRST, POLES[0]], ...POLES.slice(1).map((p, n) => [POLES[n], p])];

/** Paint the poles, and the wires on them. */
function poles(s, v) {
  for (const { x, z, y, top } of POLES) {
    // the pole itself, then its arms
    block(s, v, [x - 0.12, x + 0.12, y - 0.3, top, z, z + 0.2], LAND, (face, x1, y1, z1, i, j) => {
      const up = y1 - y;
      if (z < 25 && up > 1.5 && up < 1.72) return both(LINE, face === 'front' ? 0.4 : 0.8, i, j, 0.4); // a band with its number
      const split = (chance(i, Math.floor(up * 1.3), 61) - 0.5) * 0.2;
      return both(WOOD, (face === 'front' ? 0.5 : 0.74) + split, i, j, 0.4);
    });
    for (const y1 of [top - 0.3, top - 1.13])
      block(s, v, [x - 0.8, x + 0.8, y1, y1 + 0.13, z - 0.05, z + 0.05], LAND, () => [WOOD[0], WOOD[1]]);
    for (const n of [-0.66, 0.66])
      block(s, v, [x + n - 0.06, x + n + 0.06, top - 0.18, top, z, z + 0.05], LAND, () => LINE[3]);
  }
  for (const [a, b] of SPANS)
    for (let n = 0; n < 4; n++) {
      let last = [];
      for (let t = 0; t <= 1; t += 0.0009) {
        const [x, y, z] = wireAt(a, b, n, t);
        if (z < 0.7) continue;
        const [i, j] = [Math.round(v.sx(x, z)), Math.round(v.sy(y, z))];
        if (i === last[0] && j === last[1]) continue;
        s.put(i, j, z, LAND, mix(ROAD[0], SKY[4], clamp(z / 90)));
        last = [i, j];
      }
    }
}

/** A bush of hydrangeas round the dot (x, y), rx by ry dots, z metres off: leaves, and round heads of small flowers. one: dots to a metre there. */
export function hydrangeas(s, r, x, y, rx, ry, z, one, list) {
  trees(s, x, y, rx, ry, z, GREEN, Math.floor(r() * 999), { dim: 0.13 });
  const q = Math.max(1.1, 0.115 * one); // the size of a head
  const many = Math.round(clamp((rx * ry) / (q * q) / 1.7, 2, 30));
  for (let n = 0; n < many; n++) {
    const a = r() * 6.3;
    const out = Math.sqrt(r()) * 0.86;
    const [cx, cy] = [x + Math.cos(a) * out * rx, y + Math.sin(a) * out * ry * 0.9 - ry * 0.08];
    const big = q * (0.78 + r() * 0.45);
    const tone = r() * 0.16 - 0.06 - ((cy - y) / ry) * 0.1;
    for (let j = Math.floor(cy - big); j <= cy + big; j++)
      for (let i = Math.floor(cx - big); i <= cx + big; i++) {
        const [u, w] = [(i + 0.5 - cx) / big, (j + 0.5 - cy) / big];
        if (u * u + w * w > 1) continue;
        const petals = big > 2.4 ? (chance(i, j, n + 60) - 0.5) * 0.34 : 0;
        s.put(
          i,
          j,
          z - 0.01 - n * 0.0002,
          LAND,
          ...both(list, 0.56 - u * 0.24 - w * 0.36 + tone + petals, i, j, 0.4, 0.12)
        );
      }
  }
}
/** Paint the hydrangeas along the right of the road, and the bushes by the fields. */
function flowers(s, v, r) {
  for (let z = 31; z > 2.2; z -= 0.62 + z * 0.014) {
    const x = bend(z) + HALF + 1.15 + r() * 0.5 + (z < 8 ? (8 - z) * 0.07 : 0);
    const q = 0.62 + r() * 0.24;
    const kind = Math.floor(noise(z * 0.3, 3, 51) * 2.99);
    for (const [aside, up, back, n] of [
      [2.5, 1.25, 1.1, 2],
      [1.15, 0.92, 0.5, 1],
      [0, 0.46, 0, 0],
    ]) {
      const z1 = z + back;
      const one = v.far / z1;
      const [i, j] = [v.sx(x + aside + (n ? r() * 0.6 : 0), z1), v.sy(up + r() * 0.2, z1)];
      hydrangeas(
        s,
        r,
        i,
        j,
        q * one * (1 + n * 0.12),
        q * one * 0.82,
        z1,
        one,
        PETALS[(kind + (r() > 0.72 ? 1 : 0) + n) % 3]
      );
    }
  }
  for (let z = 34; z > 26; z -= 1.1) {
    const q = (0.7 * v.far) / z;
    trees(s, v.sx(bend(z) - HALF - 1.7 - r(), z), v.sy(0.3, z), q, q * 0.8, z, GREEN, Math.floor(r() * 999));
  }
  // trees in the meadow on the right
  for (const [x, z, high] of [
    [13, 33, 6],
    [19, 40, 7.5],
    [25, 36, 6.5],
    [11, 52, 6],
    [33, 46, 8],
    [-44, 52, 6],
  ]) {
    const y = rise(z);
    block(s, v, [x - 0.2, x + 0.2, y, y + high * 0.5, z, z + 0.3], LAND, (face, x1, y1, z1, i, j) =>
      both(WOOD, 0.3, i, j, 0.5)
    );
    for (let n = 0; n < 11; n++) {
      const up = n / 10;
      const q = (high * (0.24 + 0.1 * Math.sin(Math.PI * up)) * v.far) / z;
      trees(
        s,
        v.sx(x + (r() - 0.5) * high * 0.62 * Math.sin(Math.PI * (0.25 + 0.65 * up)), z),
        v.sy(y + high * (0.36 + 0.55 * up), z),
        q,
        q * 0.8,
        z - 0.3 + r() * 0.2,
        GREEN,
        Math.floor(r() * 999),
        { dim: 0.06 - up * 0.08 }
      );
    }
  }
}

// ---------------- mirrors ----------------

/**
 * What the water mirrors, as a picture: each dot of the puddles, the fields and the wet road has the number of the
 * dot that's seen in it, and 1, in its red, green and blue (a byte each, the lowest first; 0: nothing that's in the picture).
 * The line of sight goes on from the water, up. What's z metres off is seen in it as far below the horizon as it's
 * above, less twice our height there; so the search is from the nearest down to the sky.
 */
function mirrored(s, v, map) {
  const { w, h, line, far, eye } = v;
  const dots = new Uint8ClampedArray(w * h * 4);
  for (let j = line; j < h; j++)
    for (let i = 0; i < w; i++) {
      const k = (j * w + i) * 4;
      const what = map[k + 1];
      if (what !== PUDDLE && what !== FIELD && what !== WET) continue;
      const own = s.at(i, j);
      const sky = 2 * line - j - 1; // the row that's as far above the horizon
      const tall = 2 * (eye.y - (what === FIELD ? FIELDS : 0)) * far;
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

// ---------------- all of it ----------------

/** The clouds: a sky full of soft heaps with gaps between them; and the few that are left when they open. */
export function skies(v) {
  const r = dice(17);
  const h = v.line;
  const [full, few] = [[], []];
  for (let n = 0; n < 5; n++)
    for (let x = r() * 60; x < DRIFT - 20; x += 62 + r() * 58) {
      const wide = h * (0.95 - n * 0.14) * (0.6 + r() * 0.6);
      full.push({ x, base: h * (0.24 + n * 0.18 + r() * 0.08), wide, tall: wide * (0.26 + r() * 0.12) });
    }
  for (let x = 30; x < DRIFT - 30; x += 100 + r() * 80) {
    const wide = h * (0.3 + r() * 0.36);
    few.push({ x, base: h * (0.4 + r() * 0.5), wide, tall: wide * (0.34 + r() * 0.2) });
  }
  return [
    heaped(h, full, CLOUD, 4),
    heaped(
      h,
      few,
      CLOUD.map((c) => mix(c, [255, 255, 255], 0.45)),
      9
    ),
  ];
}

/** After the Rain's pictures, w by h dots, each { w, h, dots }: the scene under the clouds, in the sun, its map, what its water mirrors, and the clouds, many and few. (over: see rainView) */
export function rainPictures(w, h, over) {
  const v = rainView(w, h, over);
  const s = plate(w, h, 2);
  const r = dice(7);
  ground(s, v);
  hills(s, v, r);
  farm(s, v, r);
  flowers(s, v, r);
  poles(s, v);
  return [...s.pictures, mirrored(s, v, s.pictures[2].dots), ...skies(v)];
}
