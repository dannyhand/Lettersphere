// Sky Harbor's scene, painted dot by dot: you're standing on a pier over a sea of clouds, just after the sun has gone down.
// Islands float in the sky, with houses, trees and a lighthouse on them, and airships come and go between them
// (js/airships.js). js/backgrounds-sky-harbor.js plays it.
//
// Its places are in metres (js/pixel-paint.js): x to the right of us, y up from the pier, z ahead. Each island is painted by
// itself, so that it can float up and down a little, and twice: as it is, and with all of its lights on, for the win.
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
  grain,
  leafy,
  mix,
  noise,
  plate,
  shade,
  viewer,
} from './pixel-paint.js';
import { CANVAS, LAMPS, PLANKS, airship, atDusk, propOf } from './airships.js';
import { carve, cord, facet, turned, unit } from './pixel-solid.js';
import { cutOut } from './pixel-sprites.js';

// ---------------- colours ----------------
// each from dark to light (the sky: from its top to the horizon)
export const SKY = colours(
  '#272272 #2d277f #342e8c #3d3699 #4840a5 #564bae #685ab5 #7e69ba #987bba #b48fb7 #d0a4b2 #e7baaf #f8d0b0 #ffe3bd'
);
const CLOUD = colours('#241f6b #2b267b #352f8c #413a9d #5048ae #635bbd #7c74cb #9b93d8 #beb5e5');
const LINING = colours('#8a66b8 #b07fb8 #d699b2 #f3b9a8 #ffdab4'); // where the sunset catches a cloud
const ROCK = colours('#1c1850 #272163 #352e7a #48408f #6159a6 #807abd #a7a2d4');
const GRASS = colours('#1b2f5e #24476f #2f6280 #45808f #6aa39b #9dc4a8');
const LEAVES = colours('#182a58 #1f4068 #2a5a79 #3d7888 #5f9a95 #93bfa4');
const BLOOM = colours('#3f2366 #66348a #9350a6 #c077ba #e5a4c6 #fbd0cf');
const WALLS = colours('#3a357f #5650a0 #7b74bb #a59cd0 #cfc3df');
const ROOFS = [
  colours('#4a2266 #74377f #a2528e #cc7896 #efa59f'),
  colours('#221f6a #333192 #4b4ab4 #6b6bce #9693e2'),
];

// ---------------- the place ----------------

/** How the scene is seen on a picture w by h dots (see `viewer` in js/pixel-paint.js). over: what's different, for a look from another spot. */
export function harborView(w, h, over) {
  const wide = w > h;
  return viewer({
    w,
    h,
    wide,
    far: wide ? Math.min(w * 0.62, h * 0.92) : h * 0.57,
    line: Math.round(h * 0.56),
    mid: w * 0.5,
    eye: { x: -0.3, y: 1.6 },
    ...over,
  });
}

// ---------------- an island ----------------

/**
 * Paint a rock that hangs: its top is round [x, y, z], rx by rz metres (half), and it goes `deep` metres down to a point. grassy: how
 * thick the grass that hangs over its edge is (0: none).
 */
function rock(s, v, [x, y, z], rx, rz, deep, seed, grassy = 0) {
  const r = dice(seed);
  const around = Math.round(clamp(9 + rx * 0.5, 9, 18));
  const downs = [0, 0.09, 0.27, 0.5, 0.74, 1];
  // rings of corners, one under the other, each a bit out of place
  const lean = [(r() - 0.5) * 0.4, (r() - 0.5) * 0.3];
  const lobes = Array.from({ length: around }, () => 0.84 + r() * 0.3);
  const rings = downs.map((d, k) =>
    // (ring k, d of the way down: its corners)
    Array.from({ length: around }, (_, n) => {
      const a = ((n + (k % 2) * 0.5 + (k ? (r() - 0.5) * 0.5 : 0)) / around) * Math.PI * 2;
      const thin =
        k === downs.length - 1 ? 0 : (1 - d) ** 0.85 * (1 + 0.1 * Math.sin(d * 9 + n)) + (k === 1 ? 0.05 : 0);
      const q = thin * (k < 2 ? 1 : 0.8 + r() * 0.42) * lobes[n];
      return [
        x + Math.cos(a) * rx * q + lean[0] * d * rx,
        y - deep * d * (k && k < 5 ? 0.86 + r() * 0.28 : 1),
        z + Math.sin(a) * rz * q + lean[1] * d * rz,
      ];
    })
  );
  const one = v.far / z;
  /** Paint a facet of it, in a shade of its own. */
  const side = (a, b, c, own) =>
    facet(s, v, a, b, c, 1, (p, i, j, n) => {
      // (grass that hangs over the edge, and stone below it)
      const down = y - p[1];
      const along = Math.atan2(p[2] - z, p[0] - x) * 9;
      if (down < grassy * (0.35 + 0.9 * noise(along * 2.2, seed, 5)))
        return both(GRASS, [n[0] * 0.4, 0.75, n[2] * 0.4], i, j, 0.1 - (down / grassy) * 0.24);
      // (cracks, and layers of stone)
      const worn = cloudy(p[0] * 0.55 + seed, p[1] * 0.4, 6) - 0.5;
      const layer = one > 1.6 && noise(along * 0.5, p[1] * 1.5, seed + 3) > 0.71 ? -0.13 : 0;
      return both(
        ROCK,
        n,
        i,
        j,
        own + worn * 0.24 + layer - clamp(down / deep) * 0.1,
        0.14 * clamp(1 - down / (deep * 0.5))
      );
    });
  for (let k = 0; k < rings.length - 1; k++)
    for (let n = 0; n < around; n++) {
      const m = (n + 1) % around;
      const [a, b, c, d] = [rings[k][n], rings[k][m], rings[k + 1][n], rings[k + 1][m]];
      const own = (r() - 0.5) * 0.14;
      if (k % 2) {
        side(a, b, d, own);
        side(a, d, c, own + (r() - 0.5) * 0.1);
      } else {
        side(a, b, c, own);
        side(b, d, c, own + (r() - 0.5) * 0.1);
      }
    }
  return rings[0];
}
const LIGHT = [255, 190, 110]; // what the lamps on an island throw round
/** A colour for something that faces n, as it is, and with the island's lights on. */
function both(list, n, i, j, more = 0, lamps = 0.1) {
  const c = atDusk(list, unit(n), i, j, more);
  return [c, mix(c, LIGHT, lamps)];
}

/** Paint the top of an island whose edge has these corners: grass, a little higher in its middle, with a path. */
function meadow(s, v, edge, [x, y, z], high, seed) {
  for (let n = 0; n < edge.length; n++)
    facet(s, v, edge[n], edge[(n + 1) % edge.length], [x, y + high, z], 1, (p, i, j) => {
      // (worn in some places, with tufts in others)
      const worn = cloudy(p[0] * 0.3 + seed, p[2] * 0.3, 8);
      const tuft = chance(i, j, 9) > 0.9 ? 0.16 : 0;
      return both(GRASS, [-0.2, 1, -0.2], i, j, -0.14 + (worn - 0.5) * 0.5 + tuft);
    });
}

/** Paint a house: [x, y, z] the middle of its front's foot, wide by deep metres, its walls `tall`, its roof `roof` metres more. gable: does its gable look at us? */
function house(s, v, [x, y, z], { wide, deep, tall, roof, tiles = 0, gable = true, own = 0 }) {
  const one = v.far / z;
  const [x0, x1, z1] = [x - wide / 2, x + wide / 2, z + deep];
  const many = Math.max(1, Math.round(wide / 1.5));
  const floors = Math.max(1, Math.round(tall / 2.4));
  /** Its walls, with lit windows in them. */
  const wall = (n, u, up, i, j) => {
    const [f, g] = [(u * many) % 1, ((up / tall) * floors) % 1];
    const k = Math.floor(u * many) + Math.floor((up / tall) * floors) * 7 + own * 3;
    if (up < tall && g > 0.34 && g < 0.8 && f > 0.27 && f < 0.73) {
      const lit = chance(k, own, 71) > 0.35;
      return [lit ? LAMPS[g > 0.6 ? 1 : 2] : [44, 40, 104], LAMPS[g > 0.6 ? 2 : 3]];
    }
    const post = one > 2.4 && (u * wide < 0.24 || (1 - u) * wide < 0.24);
    return both(
      post ? PLANKS : WALLS,
      n,
      i,
      j,
      0.04 + (chance(Math.floor(up * 2), k, 72) - 0.5) * 0.06,
      0.13
    );
  };
  // (how far along a wall and how high up on it a dot is)
  block(s, v, [x0, x1, y, y + tall, z, z1], 1, (face, px, py, pz, i, j) =>
    face === 'front'
      ? wall([0, 0, -1], (px - x0) / wide, py - y, i, j)
      : wall([face === 'left' ? -1 : 1, 0, 0], (pz - z) / deep, py - y, i, j)
  );
  const top = y + tall;
  const out = 0.35;
  /** A slope of its roof: rows of tiles. */
  const slope = (n) => (p, i, j) => {
    const row = one > 2.2 && ((p[1] - top) * 2.6) % 1 < 0.3 ? -0.14 : 0;
    return both(ROOFS[tiles], n, i, j, 0.06 + row, 0.12);
  };
  const ridge = top + roof;
  if (gable) {
    const [a, b] = [[x0 - out, top - 0.15], [x1 + out, top - 0.15]]; // prettier-ignore
    facet(s, v, [x0, top, z], [x1, top, z], [x, ridge - 0.1, z], 1, (p, i, j) => wall([0, 0, -1], (p[0] - x0) / wide, p[1] - y, i, j)); // prettier-ignore
    for (const [[ex, ey], way] of [
      [a, -1],
      [b, 1],
    ]) {
      // prettier-ignore
      const n = unit([way * roof, wide / 2, 0]);
      facet(s, v, [ex, ey, z - out], [ex, ey, z1 + out], [x, ridge, z1 + out], 1, slope(n));
      facet(s, v, [ex, ey, z - out], [x, ridge, z1 + out], [x, ridge, z - out], 1, slope(n));
      cord(
        s,
        v,
        [ex, ey, z - out],
        [x, ridge, z - out],
        1,
        both(ROOFS[tiles], [way * 0.5, 0.6, -0.6], 0, 0, 0.2)
      );
    }
  } else {
    const mid = z + deep / 2;
    const n = unit([0, deep / 2, -roof]);
    const [a, b, c, d] = [[x0 - out, top - 0.15, z - out], [x1 + out, top - 0.15, z - out], [x1 + out - 0.3, ridge, mid], [x0 - out + 0.3, ridge, mid]]; // prettier-ignore
    facet(s, v, a, b, c, 1, slope(n));
    facet(s, v, a, c, d, 1, slope(n));
    for (const [ex, way] of [
      [x0, -1],
      [x1, 1],
    ])
      // prettier-ignore
      facet(s, v, [ex, top, z], [ex, top, z1], [ex, ridge, mid], 1, (p, i, j) => both(WALLS, [way, 0, 0], i, j));
  }
  // a chimney
  if (one > 1.6)
    block(s, v, [x + wide * 0.18, x + wide * 0.18 + 0.5, top + roof * 0.3, ridge + 0.5, z + deep * 0.4, z + deep * 0.4 + 0.5], 1, (face, a, b, c, i, j) => both(ROOFS[0], face === 'front' ? [0, 0, -1] : [-1, 0, 0], i, j, -0.1)); // prettier-ignore
}

/** Paint a round tree, its trunk's foot at [x, y, z], `high` metres high. list: its leaves. */
function tree(s, v, r, [x, y, z], high, list = LEAVES) {
  const one = v.far / z;
  const q = high * one;
  block(s, v, [x - high * 0.035, x + high * 0.035, y, y + high * 0.5, z, z + 0.2], 1, (face, a, b, c, i, j) => both(PLANKS, [0, 0, -1], i, j, -0.06)); // prettier-ignore
  const glowing = list.map((c, n) => mix(mix(c, list[Math.min(list.length - 1, n + 1)], 0.5), LIGHT, 0.08));
  const many = Math.round(clamp(3 + q / 5, 4, 9));
  for (let n = 0; n < many; n++) {
    const up = n / (many - 1);
    const out = 0.28 * Math.sin(Math.PI * (0.2 + up * 0.7));
    const size = high * (0.25 + 0.09 * Math.sin(Math.PI * up)) * one;
    leafy(s, v.sx(x + (r() - 0.5) * 2 * out * high, z), v.sy(y + high * (0.42 + 0.44 * up), z), size, size * 0.8, z - 0.2 + r() * 0.3, 1, [list, glowing], Math.floor(r() * 999), { dim: 0.05 - up * 0.12 }); // prettier-ignore
  }
}

// ---------------- the sea of clouds ----------------

/**
 * A row of clouds as a picture DRIFT dots wide and h high that comes round again: heaps of round puffs about q dots across,
 * pale along their tops, where the sunset catches them, and dark below. tall: how high its highest heaps stand over its lowest, in dots;
 * thin: how far off they are (0: near us, 1: at the horizon), where they're paler.
 */
export function billows(h, q, tall, seed, thin) {
  const dots = new Uint8ClampedArray(DRIFT * h * 4);
  const r = dice(seed);
  const near = new Float32Array(DRIFT * h).fill(-1e9);
  const turn = new Float32Array(DRIFT * h * 3); // which way the puff at each dot faces there
  /** Noise that comes round again after DRIFT dots: about `wide` dots to a hill. */
  const round = (x, wide, own) => {
    const many = Math.round(DRIFT / wide);
    return noise((x / DRIFT) * many, own, seed, many);
  };
  /** How high the heaps are at a column, 0 to 1. */
  const crest = (x) => clamp((round(x, q * 9, 1) - 0.3) * 1.7) * 0.72 + round(x, q * 3, 2) * 0.28;
  const puffs = [];
  for (let row = 0; row * q * 0.5 < h + q; row++)
    for (let x = r() * q; x < DRIFT; x += q * (0.42 + r() * 0.5)) {
      const foot = tall * (1 - crest(x)) + q * 0.75;
      const big = q * (row ? 0.75 + r() * 0.55 : 0.42 + r() * 0.5);
      puffs.push([x, foot + row * q * 0.5 + (r() - 0.5) * q * 0.4, big, row * q * 0.7 + r() * q * 0.5]);
    }
  for (const [x, y, big, ahead] of puffs)
    for (let j = Math.max(0, Math.floor(y - big)); j < Math.min(h, y + big); j++)
      for (let i = Math.floor(x - big); i <= x + big; i++) {
        const [a, b] = [(i + 0.5 - x) / big, (j + 0.5 - y) / big];
        const m = ((i % DRIFT) + DRIFT) % DRIFT;
        const rough = 1 + (noise(m / 2.3, j / 2.1, seed + 7) - 0.5) * Math.min(0.6, 3.4 / big);
        const d = (a * a + b * b) * rough;
        if (d > 1) continue;
        const c = Math.sqrt(1 - d);
        const n = j * DRIFT + m;
        const front = ahead + c * big * 0.8;
        if (front < near[n]) continue;
        near[n] = front;
        turn.set([a, b, c], n * 3);
      }
  // where the clouds begin in each column, and about where they do round there
  const top = Array.from({ length: DRIFT }, (_, i) => {
    let j = 0;
    while (j < h && near[j * DRIFT + i] < -1e8) j++;
    return j;
  });
  const over = Math.max(2, Math.round(q * 0.8));
  // (the mean of the columns round each)
  const about = top.map((_, i) => {
    let sum = 0;
    for (let m = -over; m <= over; m++) sum += top[(i + m + DRIFT) % DRIFT];
    return sum / (over * 2 + 1);
  });
  for (let j = 0; j < h; j++)
    for (let i = 0; i < DRIFT; i++) {
      const n = j * DRIFT + i;
      if (near[n] < -1e8) continue;
      const [a, b, c] = turn.subarray(n * 3, n * 3 + 3);
      const down = clamp((j - Math.min(about[i], top[i] + q)) / (q * 2.4 + tall * 0.5)); // 0 along the tops, 1 well below
      const shape = (-b * 0.42 - a * 0.16 + c * 0.1) * (1 - down * 0.5);
      const light = 0.56 - down * 0.5 + shape + thin * 0.24;
      const edge = clamp((-b * 0.95 + a * 0.4 - c * 0.75) * 1.5) * clamp(1.2 - down * 3.4) + thin * 0.16;
      const lined = edge > 0.2 + grain(i, j) * 0.25;
      const colour = lined ? shade(LINING, edge * 0.95, i, j, 0.8) : shade(CLOUD, light, i, j, 0.9);
      dots.set([...colour, 255], n * 4);
    }
  return { w: DRIFT, h, dots };
}

// ---------------- what else is on the islands ----------------

/** Paint a tower: round, its foot at [x, y, z], r metres across (half) and `tall` high. kind: 'light' (a lighthouse) or 'clock'. */
function tower(s, v, [x, y, z], r, tall, kind) {
  const one = v.far / z;
  const up = y + tall;
  /** Paint what goes round: its left and right edge at each height come from wide(u), u from 0 (its foot) to 1. look(a, u, i, j): its colours, a from -1 (left) to 1. */
  const turn = (from, to, wide, look) => {
    for (let j = Math.floor(v.sy(to, z)); j <= v.sy(from, z); j++) {
      const u = clamp((v.sy(from, z) - j) / Math.max(1, v.sy(from, z) - v.sy(to, z)));
      const q = wide(u) * one;
      for (let i = Math.round(v.sx(x, z) - q); i < Math.round(v.sx(x, z) + q); i++) {
        const c = look((i + 0.5 - v.sx(x, z)) / Math.max(q, 0.5), u, i, j);
        if (c) s.put(i, j, z, 1, ...(Array.isArray(c[0]) ? c : [c]));
      }
    }
  };
  /** The way a round wall faces, a from its left to its right edge. */
  const facing = (a) => [a, 0, -Math.sqrt(Math.max(0, 1 - a * a))];
  turn(y, up, (u) => r * (1 - u * (kind === 'light' ? 0.34 : 0.06)), (a, u, i, j) => {
    // (small windows one over the other, a clock, or red and white bands)
    const hole = Math.abs(a) < 0.3 && [0.16, 0.42, 0.68].some((at) => Math.abs(u - at) < 1.4 / (tall * one) + 0.022);
    if (hole) return [LAMPS[1], LAMPS[3]];
    if (kind === 'clock') {
      const face = Math.hypot(a * r, (u - 0.86) * tall) * one;
      if (face < r * one * 0.62) return face < 1.2 ? [CANVAS.indigo[0], CANVAS.indigo[0]] : [[238, 222, 214], LAMPS[3]];
      return both(WALLS, facing(a), i, j, 0.05 + (one > 2 && (u * tall) % 1.1 < 0.2 ? -0.1 : 0), 0.2);
    }
    const band = Math.floor(u * 5) % 2 === 1;
    return both(band ? ROOFS[0] : WALLS, facing(a), i, j, band ? 0 : 0.16, 0.16);
  }); // prettier-ignore
  if (kind === 'light') {
    // the gallery round its top, the lamp room, and its cap
    turn(up, up + tall * 0.03, () => r * 0.95, (a, u, i, j) => both(PLANKS, facing(a), i, j));
    turn(up + tall * 0.03, up + tall * 0.13, () => r * 0.55, (a) => (Math.abs(a) > 0.82 ? [PLANKS[1], PLANKS[2]] : [LAMPS[2], LAMPS[3]]));
    turn(up + tall * 0.13, up + tall * 0.22, (u) => r * 0.72 * (1 - u), (a, u, i, j) => both(ROOFS[0], facing(a), i, j, 0.05)); // prettier-ignore
  } else turn(up, up + tall * 0.42, (u) => r * 1.25 * (1 - u) ** 1.15, (a, u, i, j) => both(ROOFS[1], facing(a), i, j, 0.05 + (one > 2 && (u * tall) % 0.9 < 0.25 ? -0.12 : 0))); // prettier-ignore
}
/** Paint a wooden jetty that sticks out of an island: from [x, y, z], `long` metres to the right (or the left, under 0), on slanting beams. */
function jetty(s, v, [x, y, z], long) {
  const [x0, x1] = [Math.min(x, x + long), Math.max(x, x + long)];
  // (its planks lie across it)
  block(s, v, [x0, x1, y - 0.35, y, z, z + 2.4], 1, (face, a, b, c, i, j) => {
    const n = { front: [0, 0, -1], top: [0, 1, 0], under: [0, -1, 0], left: [-1, 0, 0], right: [1, 0, 0] }[
      face
    ];
    return both(PLANKS, n, i, j, ((a * 1.3 + 90) % 1 < 0.3 ? -0.12 : 0.04) + (face === 'top' ? 0.1 : 0), 0.3);
  });
  const many = Math.max(2, Math.round(Math.abs(long) / 2.6));
  for (let n = 1; n <= many; n++) {
    const at = x + (long * n) / many - Math.sign(long) * 0.2;
    block(s, v, [at - 0.12, at + 0.12, y, y + 1.1, z, z + 0.2], 1, (face, a, b, c, i, j) =>
      both(PLANKS, [-0.6, 0.4, -0.6], i, j, 0.1, 0.3)
    );
    cord(s, v, [at, y - 0.3, z + 0.1], [at - long * 0.34, y - 0.3 - Math.abs(long) * 0.34, z + 0.6], 1, both(PLANKS, [0, 0, -1], n, 1, -0.1), { thick: 0.16 }); // prettier-ignore
  }
  const end = x + long - Math.sign(long) * 0.2;
  lantern(s, v, [end, y + 1.1, z + 0.1], 2.1);
}
const BULBS = [LAMPS[2], [255, 150, 160], [150, 240, 214], LAMPS[3]]; // what colours the strings of lights have
/** Paint a string of small lamps from a to b ([x, y, z] each), hanging `sag` metres lower between them. */
function bulbs(s, v, a, b, sag) {
  const one = v.far / a[2];
  if (one < 3.4) return; // (on a phone there'd be more string than light)
  cord(s, v, a, b, 1, [WALLS[1], [140, 112, 150]], { sag });
  const many = Math.max(3, Math.round((Math.hypot(b[0] - a[0], b[1] - a[1]) * one) / 4.5));
  for (let n = 1; n < many; n++) {
    const t = n / many;
    const [x, y] = [0, 1].map((k) => a[k] + (b[k] - a[k]) * t);
    s.put(
      Math.round(v.sx(x, a[2])),
      Math.round(v.sy(y - sag * 4 * t * (1 - t), a[2])) + 1,
      a[2] - 0.1,
      1,
      LAMPS[n % 2],
      BULBS[n % 4]
    );
  }
}
/** Paint a lamp on a post `tall` metres high. Its light is put on when the scene is played. */
function lantern(s, v, [x, y, z], tall) {
  const one = v.far / z;
  const post = Math.max(0.07, 0.5 / one); // (never thinner than a dot)
  block(s, v, [x - post, x + post, y, y + tall, z, z + 0.1], 1, () => [PLANKS[0], PLANKS[1]]);
  const q = Math.max(0.2, 0.5 / one);
  block(s, v, [x - q, x + q, y + tall - 0.1, y + tall + q * 2.2, z - 0.1, z], 1, (face, a, b) => [b > y + tall + q ? LAMPS[2] : LAMPS[1], LAMPS[3]]); // prettier-ignore
  // (and a lid on it)
  block(s, v, [x - q * 1.4, x + q * 1.4, y + tall + q * 2.2, y + tall + q * 3, z - 0.1, z], 1, () => [
    PLANKS[0],
    PLANKS[1],
  ]);
}

// ---------------- the islands ----------------

/**
 * Where everything is in a view: the islands (at: the middle of its top; rx and rz: half its size across and ahead; deep: how far it
 * goes down), the ships, and the pier.
 */
export function placesOf(v) {
  return v.wide
    ? {
        home: { at: [34.5, -3, 62], rx: 21, rz: 14, deep: 27, falls: [-0.62, 1.7] },
        beacon: { at: [5, 4, 128], rx: 11.5, rz: 9, deep: 28, tall: 20 },
        aloft: { at: [40, 54, 112], rx: 11, rz: 8, deep: 21, falls: [-0.3, 1.5] },
        far: [
          [-52, 26, 300, 15],
          [-182, 14, 330, 23],
          [-96, 9, 420, 26],
          [70, 108, 520, 21],
          [118, 30, 560, 24],
        ],
        flagship: { at: [-14.6, 11.4, 34], yaw: 0.42, size: 1 },
      }
    : {
        home: { at: [-15.5, -2.4, 56], rx: 16, rz: 11, deep: 25, falls: [0.72, 1.5] },
        beacon: { at: [33, 5, 108], rx: 9.5, rz: 8, deep: 28, tall: 18 },
        aloft: { at: [-33, 80, 108], rx: 10, rz: 7.5, deep: 20, falls: [0.35, 1.5] },
        far: [
          [14, 30, 300, 15],
          [-52, 12, 330, 17],
          [95, 118, 420, 22],
          [-20, 14, 560, 24],
        ],
        flagship: { at: [2.4, 18.8, 34], yaw: 0.46, size: 1 },
      };
}

// The houses of the town: how far across and ahead of the island's middle each is, in parts of its size, how high it stands, and what it's like (see `house`).
// prettier-ignore
const TOWN = [
  [0.34, 0.3, 3, { wide: 5.4, deep: 4.5, tall: 5.2, roof: 3, tiles: 0, own: 4 }],
  [-0.24, 0.3, 3, { wide: 4.6, deep: 4.5, tall: 4.4, roof: 2.7, tiles: 1, own: 6 }],
  [-0.5, -0.36, 0.5, { wide: 5.2, deep: 4.4, tall: 4.6, roof: 2.7, tiles: 0, own: 1 }],
  [-0.2, -0.24, 0.6, { wide: 4.4, deep: 4.4, tall: 6.4, roof: 2.9, tiles: 1, own: 2 }],
  [0.14, -0.3, 0.6, { wide: 6.4, deep: 4.4, tall: 4.2, roof: 2.5, tiles: 0, gable: false, own: 3 }],
  [0.5, -0.3, 0.5, { wide: 4.2, deep: 4.2, tall: 5.4, roof: 2.6, tiles: 1, own: 8 }],
  [0.74, -0.1, 0.3, { wide: 3.4, deep: 3.6, tall: 2.9, roof: 2, tiles: 0, own: 5 }],
];
/** Where smoke comes out of the town's chimneys: [x, y, z] of two of them. */
export const chimneysOf = ({ home: { at: [x, y, z], rx, rz } }) =>
  // (each at the far end of its roof)
  [TOWN[2], TOWN[4]].map(([a, b, high, how]) => [x + a * rx + how.wide * (rx / 21) * 0.18 + 0.25, y + high + how.tall + how.roof + 0.6, z + b * rz + how.deep * 0.4]); // prettier-ignore
/** Paint the island with the town and its harbour on it. */
function homeIsland(s, v, { at, rx, rz, deep }) {
  const r = dice(4);
  const [x, y, z] = at;
  const edge = rock(s, v, at, rx, rz, deep, 3, 1.7);
  // (more rocks hang under it, each down to a point of its own)
  for (const [a, b, big, down, own] of [
    [-0.42, -0.35, 0.44, 0.92, 8],
    [0.36, -0.3, 0.36, 0.72, 9],
    [0.06, -0.55, 0.3, 0.5, 12],
    [-0.74, 0, 0.24, 0.42, 21],
    [0.74, 0, 0.2, 0.3, 22],
  ])
    // prettier-ignore
    rock(s, v, [x + a * rx, y - 1.6, z + b * rz], big * rx, big * rz, down * deep, own);
  meadow(s, v, edge, at, 1.2, 4);
  // a terrace behind the first houses
  const up = y + 3;
  block(s, v, [x - rx * 0.44, x + rx * 0.56, y, up, z + 1, z + rz * 0.72], 1, (face, a, b, c, i, j) => {
    // (grass hangs over its wall of blocks)
    if (b > up - 0.5 - noise(a * 1.3, 2, 6) * 0.9) return both(GRASS, [-0.1, 0.8, -0.3], i, j, 0.05);
    const stone = (Math.floor((b - y) * 1.5) % 2 ? 0.5 : 0) + a * 0.7;
    return both(ROCK, face === 'left' ? [-1, 0, 0] : [0, 0, -1], i, j, 0.14 + (chance(Math.floor(stone), Math.floor((b - y) * 1.5), 7) - 0.5) * 0.16);
  }); // prettier-ignore
  const big = rx / 21;
  for (const [a, b, high, how] of TOWN)
    house(s, v, [x + a * rx, y + high, z + b * rz], { ...how, wide: how.wide * big });
  tower(s, v, [x + 0.06 * rx, up, z + 0.42 * rz], 1.9 * big, 10.5, 'clock');
  for (const [a, b, high, list] of [
    [-0.78, -0.2, 6.4, BLOOM],
    [0.92, 0, 6, LEAVES],
    [-0.02, -0.6, 3.6, LEAVES],
    [0.34, -0.62, 3.2, BLOOM],
    [0.62, 0.45, 8.5, LEAVES],
    [-0.44, 0.5, 7.6, BLOOM],
    [-0.66, -0.55, 2.6, LEAVES],
  ])
    tree(s, v, r, [x + a * rx, y + (b > 0.3 ? 3 : 0.3), z + b * rz], high * (0.7 + 0.3 * big), list);
  for (const a of [-0.34, 0.24, 0.54]) lantern(s, v, [x + a * rx, y + 0.3, z - 0.72 * rz], 2);
  // strings of lights from roof to roof
  for (const [a, b, c, d, sag] of [
    [-0.5, 7.9, -0.2, 10.2, 1.5],
    [-0.2, 10.2, 0.14, 7.6, 1.6],
    [0.14, 7.6, 0.5, 8.8, 1.6],
    [0.5, 8.8, 0.74, 5.4, 0.9],
  ])
    bulbs(s, v, [x + a * rx, y + b, z - rz * 0.4], [x + c * rx, y + d, z - rz * 0.4], sag);
  // its harbour: jetties on the side that's open to us
  const side = v.wide ? -1 : 1;
  jetty(s, v, [x + side * rx * 0.8, y - 0.1, z - rz * 0.45], side * 7.5);
}
/** Paint the island with the lighthouse. */
function beaconIsland(s, v, { at, rx, rz, deep, tall }) {
  const r = dice(9);
  const [x, y, z] = at;
  const edge = rock(s, v, at, rx, rz, deep, 31, 1.9);
  rock(s, v, [x - rx * 0.4, y - 1.5, z - rz * 0.3], rx * 0.42, rz * 0.4, deep * 0.66, 33);
  rock(s, v, [x + rx * 0.45, y - 1.5, z - rz * 0.3], rx * 0.36, rz * 0.4, deep * 0.5, 34);
  meadow(s, v, edge, at, 1, 6);
  tower(s, v, [x + rx * 0.16, y + 0.7, z], 2.5, tall, 'light');
  house(s, v, [x - rx * 0.36, y + 0.5, z - 1], {
    wide: 5,
    deep: 4,
    tall: 3.2,
    roof: 2.4,
    tiles: 1,
    gable: false,
    own: 11,
  });
  tree(s, v, r, [x - rx * 0.76, y + 0.2, z], 5.5, LEAVES);
  tree(s, v, r, [x + rx * 0.66, y + 0.2, z - 2], 4.6, BLOOM);
}
/** Paint the small island high up: a windmill, and a great tree in blossom. */
function highIsland(s, v, { at, rx, rz, deep }) {
  const r = dice(12);
  const [x, y, z] = at;
  const edge = rock(s, v, at, rx, rz, deep, 41, 1.9);
  rock(s, v, [x + rx * 0.35, y - 1.5, z - rz * 0.35], rx * 0.5, rz * 0.45, deep * 0.72, 43);
  rock(s, v, [x - rx * 0.5, y - 1.5, z - rz * 0.25], rx * 0.34, rz * 0.4, deep * 0.5, 44);
  meadow(s, v, edge, at, 1, 8);
  const mill = millOf(v, { at, rx });
  tower(s, v, [mill.x, y + 0.4, z], 2, 8, 'mill');
  tree(s, v, r, [x + rx * 0.42, y + 0.3, z - 1], 9.5, BLOOM);
  tree(s, v, r, [x - rx * 0.82, y + 0.1, z], 4.2, LEAVES);
}
/** Where the windmill on that island has its sails: { x, y, z } of their middle, and how long they are. */
export const millOf = (v, { at: [x, y, z], rx }) => ({ x: x - rx * 0.32, y: y + 8.6, z, long: 5.6 });
/** Paint a far island, hazy: [x, y, z] the middle of its top, rx: half its size across. */
function farIsland(s, v, [x, y, z, rx], own) {
  const r = dice(60 + own);
  const edge = rock(s, v, [x, y, z], rx, rx * 0.6, rx * (1.3 + r() * 0.5), 50 + own, rx * 0.1);
  rock(s, v, [x + rx * 0.4, y - 1, z - rx * 0.3], rx * 0.45, rx * 0.4, rx * 0.8, 70 + own);
  meadow(s, v, edge, [x, y, z], rx * 0.1, own);
  for (let n = 0; n < 3; n++)
    house(s, v, [x + (n - 1 + r() * 0.5) * rx * 0.45, y, z - n], { wide: rx * 0.24, deep: 4, tall: rx * (0.24 + r() * 0.3), roof: rx * 0.16, tiles: n % 2, own: 20 + n + own }); // prettier-ignore
  tree(s, v, r, [x + rx * 0.72, y, z], rx * 0.4, own % 2 ? BLOOM : LEAVES);
  tree(s, v, r, [x - rx * 0.78, y, z], rx * 0.34, LEAVES);
}
/** The same picture as if it were further off: a good deal of the sky's colour in it. how: how much at the top and at the foot of it. */
function hazed(pics, v, how) {
  for (const { w, h, dots, y } of pics)
    for (let j = 0, k = 0; j < h; j++) {
      const air = skyAt(v, j + y);
      for (let i = 0; i < w; i++, k += 4)
        if (dots[k + 3]) for (let c = 0; c < 3; c++) dots[k + c] += (air[c] - dots[k + c]) * how;
    }
  return pics;
}

// ---------------- the sky ----------------

/** How light the sky is on row j: 0 at its top, 1 at the horizon. */
const skyLight = (v, j) => 0.03 + 0.72 * clamp(j / v.line) ** 2.1;
/** The colour of the sky on row j, without its pattern of dots. */
function skyAt(v, j) {
  const at = clamp(skyLight(v, j)) * (SKY.length - 1);
  const k = Math.min(SKY.length - 2, Math.floor(at));
  return mix(SKY[k], SKY[k + 1], at - k);
}
/** Paint the sky: from indigo down to the light that the sun has left behind, brightest where it went down. */
function heaven(v) {
  const h = clamp(v.line + 12, 1, v.h); // (of a view from nearby the horizon may be above the picture)
  const dots = new Uint8ClampedArray(v.w * h * 4);
  const sun = v.w * (v.wide ? 0.5 : 0.56);
  for (let j = 0, k = 0; j < h; j++)
    for (let i = 0; i < v.w; i++, k += 4) {
      const near = Math.exp(-(((i - sun) / (v.w * 0.5)) ** 2)) * clamp(j / v.line) ** 4 * 0.3;
      // (thin streaks of cloud, high up)
      const streak = clamp(cloudy(i / 70 + 3, j / 7, 90) - 0.56) * 1.5 * clamp(j / v.line) ** 0.7;
      dots.set([...shade(SKY, skyLight(v, j) + near + streak * 0.5, i, j, 1), 255], k);
    }
  return { w: v.w, h, dots };
}

// ---------------- the pier ----------------
export const PIER = { left: -1.45, right: 1.15, end: 9.4, posts: [2.5, 4.8, 7.1, 9.2] };
/** Paint the pier that we're standing on: planks, posts with a rope between them, and lamps. */
function pier(s, v) {
  const { left, right, end, posts } = PIER;
  block(s, v, [left, right, -0.28, 0, 0.5, end], 1, (face, x, y, z, i, j) => {
    // (planks across it, each with a grain and a shade of its own)
    if (face !== 'top') return both(PLANKS, [0, 0, -1], i, j, -0.1);
    const k = Math.floor(z / 0.27);
    const gap = (z / 0.27 - k) * 0.27 * (v.far / (z * z)) * 1.6 < 1; // (a dot of shadow between two planks)
    const u = z / 0.27 - k; // (from its near edge to its far one)
    const own = (chance(k, 1, 81) - 0.5) * 0.3;
    // (its grain runs along it, in long streaks; its near edge is worn bright)
    const grains = (noise(x * 1.1 + k * 7, u * 3.4 + k * 5, 82) - 0.5) * 0.34;
    const worn = u < 0.16 ? 0.13 : 0;
    const nail = Math.abs(Math.abs(x - (left + right) / 2) - 1.12) < 0.03 && Math.abs(u - 0.5) < 0.16;
    const v0 =
      0.44 + own + grains + worn - (gap ? 0.4 : 0) - (nail ? 0.3 : 0) - clamp(Math.abs(x + 0.15) - 0.9) * 0.3;
    const c = shade(PLANKS, v0, i, j, 0.4);
    return [c, mix(c, LIGHT, 0.24)];
  });
  for (const x of [left + 0.05, right - 0.05]) {
    let last = null;
    for (const [n, z] of posts.entries()) {
      const top = 1.02;
      block(s, v, [x - 0.1, x + 0.1, -0.2, top, z, z + 0.2], 1, (face, a, b, c, i, j) => {
        // (with a turn of rope round its top)
        const n2 = { front: [-0.2, 0.1, -1], top: [0, 1, 0], left: [-1, 0, 0], right: [1, 0, 0], under: [0, -1, 0] }[face];
        if (face === 'top') return both(PLANKS, n2, i, j, 0.2, 0.35);
        const bound = b > top - 0.3 && b < top - 0.12;
        return both(bound ? CANVAS.cream : PLANKS, n2, i, j, (chance(Math.floor(a * 30), n, 84) - 0.5) * 0.14 - (bound ? 0.2 : 0.02), 0.28);
      }); // prettier-ignore
      if (last) cord(s, v, last, [x, top - 0.2, z + 0.1], 1, [[172, 144, 164], [236, 186, 150]], { sag: 0.24, thick: 0.05 }); // prettier-ignore
      last = [x, top - 0.2, z + 0.1];
    }
  }
}
/** Where the luggage on the pier is in a view: [x, z] of the middle of the trunk's front, near us. */
export const luggageIn = (v) => (v.wide ? [0.62, 4] : [0.27, 2.17]);
export const TRUNK = { wide: 0.56, tall: 0.25, deep: 0.34 };
const LEATHER = colours('#2c1a50 #4c2a66 #7c3f70 #aa6076 #d89284');
const STICKERS = [CANVAS.teal[3], CANVAS.gold[3], CANVAS.cream[4], CANVAS.rose[3]];
/** Paint what somebody has put down on the pier: a travel trunk with brass corners and stickers on it, a small case beside it, and a coil of rope. */
function luggage(s, v) {
  const [x, z] = luggageIn(v);
  const way = { front: [0, 0.1, -1], top: [0, 1, 0], left: [-1, 0, 0], right: [1, 0, 0], under: [0, -1, 0] };
  /** Paint a case: its middle at x0, its front z0 metres off, in a palette, with straps in another. own: which stickers it has. */
  const box = (x0, z0, { wide, tall, deep }, list, strap, own) =>
    block(s, v, [x0 - wide / 2, x0 + wide / 2, 0, tall, z0, z0 + deep], 1, (face, a, b, c, i, j) => {
      // (u: across it, from -1 to 1; up: how high up it is, in parts of it)
      const [u, up] = [((a - x0) / wide) * 2, b / tall];
      const n = way[face];
      if (face === 'top') return both(Math.abs(Math.abs(u) - 0.5) < 0.1 ? strap : list, n, i, j, 0.16, 0.3);
      if (face !== 'front') return both(list, n, i, j, -0.05, 0.3);
      const corner = Math.abs(u) > 0.86 && (up < 0.2 || up > 0.84);
      if (corner) return both(CANVAS.gold, n, i, j, 0.18, 0.3);
      if (Math.abs(up - 0.68) < 0.035) return both(list, n, i, j, -0.3, 0.3); // (where it opens)
      if (Math.abs(Math.abs(u) - 0.5) < 0.1) return both(up > 0.5 && up < 0.66 ? CANVAS.gold : strap, n, i, j, up > 0.5 && up < 0.66 ? 0.2 : 0, 0.3);
      if (Math.abs(u) < 0.13 && up > 0.56 && up < 0.78) return both(CANVAS.gold, n, i, j, 0.24, 0.3); // (its lock)
      // stickers from where it has been
      for (const [k, [su, sup, q]] of [[-0.76, 0.34, 0.13], [-0.16, 0.24, 0.15], [0.26, 0.4, 0.13], [0.74, 0.44, 0.1]].entries()) { // prettier-ignore
        const d = Math.hypot((u - su) * (wide / tall) * 0.5, up - sup);
        if (d < q && (k + own) % 3) return [STICKERS[(k + own) % 4], mix(STICKERS[(k + own) % 4], LAMPS[2], 0.4)].map((c0) => (d < q * 0.4 ? mix(c0, [60, 40, 110], 0.5) : c0)); // prettier-ignore
      }
      return both(list, n, i, j, 0.02, 0.3);
    }); // prettier-ignore
  box(x, z, TRUNK, LEATHER, CANVAS.plum, 1);
  box(x - 0.48, z + 0.12, { wide: 0.34, tall: 0.2, deep: 0.13 }, CANVAS.teal, CANVAS.indigo, 2); // prettier-ignore
  // the rope: three turns of it, one on top of the other
  const [rx, rz] = v.wide ? [-1.02, 4.1] : [-0.86, 2.3];
  const at = [rx, 0.1, rz];
  carve(s, v, { at, frame: turned(0), reach: 0.34 }, 1, (a, b, c) =>
    Math.min(...[-0.065, 0, 0.065].map((y, k) => Math.hypot(Math.hypot(a, c) - 0.2 + k * 0.012, b - y) - 0.036)),
    (p, n, i, j) => both(CANVAS.cream, n, i, j, -0.24 + (Math.floor(Math.atan2(p[2], p[0]) * 9 + p[1] * 30) % 2 ? 0.1 : -0.06), 0.3)
  ); // prettier-ignore
}
/** Where the lamps on the pier are, each [x, y, z]: on top of every other post. */
export const LAMPPOSTS = [
  [PIER.left + 0.05, 1.02, PIER.posts[1] + 0.1],
  [PIER.right - 0.05, 1.02, PIER.posts[3] + 0.1],
];

// ---------------- the ships ----------------
// How the ships of the fleet look: what kind, and their colours. The first is the one that's moored near us.
export const FLEET = [
  { kind: 'clipper', canvas: ['cream', 'cream', 'indigo'], belt: 'gold', trim: 'rose' },
  { kind: 'tub', canvas: ['rose', 'cream'], belt: null, trim: 'gold' },
  { kind: 'liner', canvas: ['teal'], belt: 'cream', trim: 'gold' },
  { kind: 'tub', canvas: ['gold', 'cream'], belt: null, trim: 'teal' },
  { kind: 'clipper', canvas: ['plum', 'rose'], belt: 'cream', trim: 'gold' },
  { kind: 'liner', canvas: ['indigo', 'plum'], belt: 'gold', trim: 'cream' },
];
/** Paint ship n of the fleet by itself, `long` dots from end to end, seen from `yaw`, and a bit from below (or above, under 0): its cut-outs. */
function shipCut(n, long, yaw, below = 0.12) {
  const how = FLEET[n];
  const real = { clipper: 22, tub: 12.5, liner: 29 }[how.kind];
  const w = Math.ceil(long * 1.3) + 6;
  const h = Math.ceil((long * 17) / real) + 8;
  const s = plate(w, h, 2);
  const z = 200;
  const far = (long / real) * z;
  const v = viewer({ w, h, far, mid: w / 2, line: h * 0.36 + below * far, eye: { x: 0, y: 0 } });
  const { place, k } = airship(s, v, { ...how, at: [0, below * z, z], yaw });
  const prop = propOf(v, place, k);
  const [i, j] = [Math.round(w / 2), Math.round(h * 0.36)];
  prop.to = [prop.to[0] - i, prop.to[1] - j];
  return cutOut(s).map((pic) => ({ ...pic, x: pic.x - i, y: pic.y - j, prop }));
}

// ---------------- all of it ----------------

// The rows of clouds: how far below the horizon each begins, how big its puffs are and how high its heaps (in parts of what's below
// the horizon), and how far off it is (see `billows`).
export const ROWS = [
  [-0.035, 0.03, 0.05, 1],
  [0.0, 0.045, 0.085, 0.72],
  [0.06, 0.072, 0.14, 0.46],
  [0.17, 0.11, 0.2, 0.24],
  [0.34, 0.165, 0.28, 0.08],
  [0.6, 0.23, 0.36, 0],
];
/** Row n of a view's clouds, painted: how far down it begins, and its picture. */
function cloudRow(v, n) {
  const room = v.h - v.line;
  const [from, q, tall, thin] = ROWS[n];
  const next = ROWS[n + 1];
  const until = next ? next[0] + next[2] + next[1] * 1.6 : 1.02;
  return billows(
    Math.ceil((until - from) * room) + 2,
    Math.max(3.2, q * room),
    Math.max(4, tall * room),
    11 + n,
    thin
  );
}

/**
 * Sky Harbor's pictures, w by h dots, each { w, h, dots }: the sky, six rows of clouds, from the far one on, and then cut-outs (see
 * js/pixel-sprites.js), each as it is and with its lights on: the far islands, the lighthouse's, the one high up, the town's, the ship that's moored,
 * the pier, and the ships that sail by. (over: see harborView)
 */
export function* harborPictures(w, h, over) {
  const v = harborView(w, h, over);
  const places = placesOf(v);
  yield heaven(v);
  for (let n = 0; n < ROWS.length; n++) yield cloudRow(v, n);
  /** Paint something on a sheet of its own, and cut it out. */
  const alone = (draw) => {
    const s = plate(w, h, 2);
    draw(s);
    return cutOut(s);
  };
  yield* hazed(
    alone((s) => places.far.forEach((at, n) => farIsland(s, v, at, n))),
    v,
    0.5
  );
  yield* hazed(
    alone((s) => beaconIsland(s, v, places.beacon)),
    v,
    0.14
  );
  yield* hazed(
    alone((s) => highIsland(s, v, places.aloft)),
    v,
    0.14
  );
  yield* alone((s) => homeIsland(s, v, places.home));
  yield* alone((s) => airship(s, v, { ...FLEET[0], ...places.flagship }));
  // (the pier, with what's been put down on it)
  yield* alone((s) => {
    pier(s, v);
    luggage(s, v);
  });
  for (const [n, long, yaw, below] of SAILING) yield* shipCut(n, Math.max(8, long * v.far / 245), yaw, below); // prettier-ignore
}
// The ships that are painted to sail by, and for the win: which of the fleet, how long in dots (in a window where 245 dots are a metre, a metre off), from where it's seen.
export const SAILING = [
  [1, 46, 0.5, 0.1],
  [2, 54, 0.16, 0.06],
  [3, 30, -0.5, 0.05],
  [4, 40, 2.7, 0.08],
  [5, 34, 0.25, 0.05],
  [1, 22, 0.35, 0.05],
  [3, 16, 2.6, 0.05],
  [4, 15, 0.3, 0.04],
  [2, 20, 2.9, 0.04],
];
