// Seaside Station's scene, painted dot by dot: you're standing on the platform of a tiny station
// right beside the sea at midday, looking along the track to where it comes out of a tunnel under
// a green headland. js/backgrounds-station.js plays it.
//
// Its places are in metres (js/pixel-paint.js): x to the right of us, y up from the platform, z
// ahead. The map that's painted with it says how far off each dot is, so that the train passes
// behind the platform's edge, and the gulls behind the poles.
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
  heaped,
  leafy,
  mix,
  nearest,
  noise,
  panel,
  plate,
  shade,
  viewer,
} from './pixel-paint.js';

// ---------------- colours ----------------
// each from dark to light
export const SKY = colours('#58b2e6 #6cbdea #83c9ee #9cd5f1 #b6e0f3 #cfeaf4 #e4f4f3');
export const CLOUD = colours('#93b9d8 #aecbe3 #c9deed #e0edf5 #f3f9fc #ffffff');
const FARCLOUD = colours('#b3d3e8 #c4deed #d6e8f1 #e6f1f5 #f4f9f9');
export const SEA = colours('#3b93bd #4aa3c8 #5db3d1 #75c3d8 #92d2df #b9e4e8 #f4fffc');
const STONE = colours('#737f88 #8d979b #a7aeac #bfc2ba #d5d5c9 #e7e5d8 #f5f2e8');
const GRAVEL = colours('#65605f #7b7370 #938980 #aa9f92 #c0b5a5 #d5cbba');
const GREEN = colours('#1c5148 #266950 #37855a #549f5b #7dbb60 #afd673 #dcee9c');
const FAR = colours('#4f97a0 #62a79f #79b7a0 #95c7a5 #b2d7ae');
const FARCLIFF = colours('#8fb3bb #a5c3c6 #bdd3d1 #d3e1da');
const WOOD = colours('#46362f #614a3e #80634f #a08064 #bf9f7e #dabf9d');
const TILES = colours('#2b4a66 #396283 #4b7b9d #6797b4 #8db5c9');
const YELLOW = colours('#c98f1f #e2ae2e #f3c945 #fbdf77');
const RAIL = colours('#5a4d49 #7c6d66 #a9a09a #d8d8d4 #ffffff');
const DARK = colours('#10222e #1b3442 #2a4a59');
export const RED = colours('#8f2b2b #b43c33 #d2523f #e87558');
export const CREAM = colours('#b9ab8d #d6c8a6 #ebdfc0 #f8f0d9 #fffbee');

// ---------------- the place ----------------

export const EDGE = -0.85; // the platform's edge
const BACK = 4.6; // ...and its other side
const ENDS = 38; // how far it goes
export const BED = -1; // the track, below it
export const TRACK = -2.4; // its middle
export const MOUTH = 50; // the tunnel's mouth
export const WALL = -4.7; // the low wall between the track and the grass by the sea
export const LAND = 1;
export const SEAS = 2;
export const WATER = -5.5; // the sea, below the platform

/** How the scene is seen on a picture w by h dots (see `viewer` in js/pixel-paint.js). over: what's different, for a look from another spot. */
export function stationView(w, h, over) {
  const wide = w > h;
  return viewer({
    w,
    h,
    wide,
    far: wide ? Math.min(w * 0.62, h * 0.92) : h * 0.57,
    line: Math.round(h * (wide ? 0.47 : 0.535)),
    mid: w * (wide ? 0.54 : 0.655),
    eye: { x: 0, y: 1.6 },
    ...over,
  });
}

const TO_SUN = [-0.5, 1, -0.42];
/** What throws a shadow on the platform: boxes, as `nearest` takes them. */
const SHELTER = { x0: 1.9, x1: BACK, z0: 10.5, z1: 16.5, high: 2.35 };
const CASTS = [
  [SHELTER.x0 - 0.5, SHELTER.x1 + 0.5, 2.3, 2.5, SHELTER.z0 - 0.6, SHELTER.z1 + 0.6],
  [0.62, 1.62, 0.36, 0.44, 7.6, 9.4], // the bench
  [0.62, 1.62, 0.44, 0.9, 9.32, 9.4],
  [1.2, 2.2, 1.3, 1.95, 20.4, 20.5], // the sign
];
/** Does the sun reach a point? */
const sunny = (x, y, z) => !nearest([x, y, z], TO_SUN, CASTS);

/** Paint the platform. */
function platform(s, v) {
  for (let j = v.line; j < s.h; j++)
    for (let i = 0; i < s.w; i++) {
      const z = v.eye.y / ((j + 0.5 - v.line) / v.far);
      const x = v.eye.x + ((i + 0.5 - v.mid) / v.far) * z;
      if (z > ENDS || x < EDGE || x > BACK) continue;
      const thin = Math.max(0.018, (z / v.far) * 0.6);
      const lit = sunny(x, 0.001, z);
      const worn = cloudy(x * 0.9, z * 0.45, 11) - 0.5;
      let light =
        0.74 + worn * 0.32 + (chance(Math.floor(x * 30), Math.floor(z * 12), 12) > 0.93 ? -0.07 : 0);
      if (!lit) light -= 0.3;
      let list = STONE;
      if (x < EDGE + 0.14)
        light += 0.16; // its edge, painted white
      else if (x > EDGE + 0.52 && x < EDGE + 0.92) {
        // the yellow strip to stay behind, with its bumps
        list = YELLOW;
        light = (lit ? 0.72 : 0.3) + worn * 0.3;
        if (z < 14) {
          const [a, b] = [((x - EDGE - 0.52) / 0.1) % 1, (z / 0.16) % 1];
          if (Math.hypot(a - 0.5, b - 0.5) < 0.3) light += 0.22;
          else if (b < 0.16) light -= 0.12;
        }
      } else if (z % 2.4 < thin * 1.4 || Math.abs(x - 1.85) < thin * 0.6) light -= 0.2; // where its slabs meet
      s.put(i, j, z, LAND, shade(list, light, i, j, 0.7));
    }
}

/** Paint the track, and the grass beyond it down to the sea; and the sea. */
function below(s, v) {
  for (let j = v.line; j < s.h; j++)
    for (let i = 0; i < s.w; i++) {
      const down = (j + 0.5 - v.line) / v.far;
      const across = (i + 0.5 - v.mid) / v.far;
      // the track
      let z = (v.eye.y - BED) / down;
      let x = v.eye.x + across * z;
      if (x > WALL && z < MOUTH + 1) {
        const off = Math.abs(x - TRACK);
        const thin = Math.max(0.035, (z / v.far) * 0.55);
        const shaded = x > EDGE - 0.28; // (close under the platform)
        if (Math.abs(off - 0.55) < thin) {
          s.put(i, j, z, LAND, shade(RAIL, 0.78 + noise(z * 0.7, 2, 21) * 0.2, i, j, 0.5));
          continue;
        }
        if (off < 1.05 && (z / 0.72) % 1 < 0.42 && z < 34) {
          const grey =
            0.42 + (chance(Math.floor(z / 0.72), 3, 22) - 0.5) * 0.2 + (noise(x * 9, z * 9, 23) - 0.5) * 0.2;
          s.put(i, j, z, LAND, shade(WOOD, grey - (shaded ? 0.2 : 0), i, j, 0.6));
          continue;
        }
        const weeds = noise(x * 1.6, z * 0.8, 24) > 0.7 && off > 0.8;
        const stone =
          0.62 +
          (chance(Math.floor(x * 14), Math.floor(z * 7), 25) - 0.5) * 0.5 * clamp(16 / z) -
          (shaded ? 0.3 : 0);
        s.put(
          i,
          j,
          z,
          LAND,
          weeds ? shade(GREEN, 0.5 + (chance(i, j, 26) - 0.5) * 0.4, i, j) : shade(GRAVEL, stone, i, j, 0.8)
        );
        continue;
      }
      // the grass: level behind the wall, then falling to the sea
      const over = across < 0 ? (WALL - 3.2 - v.eye.x) / across : 1e9; // how far off its brink is on this line
      z = (v.eye.y - BED + 0.35) / down;
      x = v.eye.x + across * z;
      if (z < over && z < 74) {
        const v0 = 0.62 + (cloudy(x * 0.8, z * 0.5, 27) - 0.5) * 0.5 + (chance(i, j, 28) - 0.5) * 0.12;
        s.put(i, j, z, LAND, shade(GREEN, v0, i, j, 0.8));
        continue;
      }
      z = (v.eye.y - WATER) / down;
      s.put(i, j, Math.min(z, 400), SEAS, SEA[3]);
    }
  // the low wall along the track
  block(s, v, [WALL - 0.3, WALL, BED, BED + 0.55, 0.5, MOUTH], LAND, (face, x, y, z, i, j) =>
    shade(
      STONE,
      (face === 'top' ? 0.86 : 0.52) + (cloudy(z * 0.8, y * 2, 29) - 0.5) * 0.3 - (z % 3 < 0.05 ? 0.2 : 0),
      i,
      j,
      0.7
    )
  );
}

/** The sea's colour at a dot, where the water is x across and z on. t: the time in seconds. */
export function seaAt(v, i, j, z, t) {
  const deep = clamp((j - v.line) / (v.h * 0.2)); // 0 at the horizon
  const x = ((i + 0.5 - v.mid) / v.far) * z;
  const swell = noise(x * 0.16 + t * 0.12, z * 0.5 - t * 0.35, 41);
  const ripple = noise(x * 0.7 - t * 0.3, z * 1.7 + t * 0.5, 42);
  const light = 0.14 + deep * 0.34 + (swell - 0.5) * 0.3 + (ripple > 0.66 ? 0.12 : 0);
  return shade(SEA, Math.min(0.8, light), i, j, 0.9);
}

// ---------------- the headland ----------------

/** How high the headland is, x metres to the right (n: 0 its far part, 1 the near one). Below 0: it's sea there. */
const ridge = (x, n) =>
  n
    ? 19 * clamp((x + 10.5) / 15) ** 0.62 + 7 * clamp((x - 4) / 30) + noise(x / 5, 1, 51) * 3 - 2.2
    : 23 * clamp((x + 45) / 48) ** 0.85 + noise(x / 9, 2, 52) * 5 - 1.6;
const TIP = { x: -40, z: 118 }; // where the lighthouse stands

/** Paint islands, the headland with the tunnel in it, its trees, and the lighthouse on its tip. */
function headland(s, v, r) {
  // far islands, pale
  for (const [at, wide, tall, tone] of [
    [-0.63, 0.2, 0.05, 0.3],
    [-0.42, 0.08, 0.024, 0.6],
  ])
    for (let i = 0; i < s.w; i++) {
      const u = (i - v.mid) / v.far - at;
      const top = tall * Math.max(0, 1 - (u / wide) ** 2) * (0.7 + noise(i / 7, 1, 53) * 0.5) * v.far;
      for (let j = Math.round(v.line - top); j < v.line; j++)
        s.put(i, j, 900, LAND, shade(FAR, tone + (v.line - j) / top / 3, i, j, 0.8));
    }
  // two ridges, covered in trees: row after row of clumps, the lower ones nearer
  for (const [n, z, list, size] of [
    [0, 120, FAR, 4.2],
    [1, 62, GREEN, 2.7],
  ]) {
    const side = (Math.max(v.mid, s.w - v.mid) / v.far) * z + 6;
    for (let x = Math.max(-side, n ? -10 : -44); x < side; x += size * 0.55) {
      const top = ridge(x, n);
      for (let y = top; y > (n ? -2.5 : -4.6); y -= size * 0.55) {
        if (n && Math.abs(x - TRACK) < 4 && y < 6) continue;
        const [i, j] = [v.sx(x + r() * size * 0.5, z), v.sy(y - size * 0.4 + r() * size * 0.3, z)];
        const q = ((size * v.far) / z) * (0.6 + r() * 0.5);
        const near = z - (top - y) * 0.3; // (the lower ones stand in front)
        leafy(s, i, j, q, q * (n ? 0.72 : 0.8), near, LAND, [list], Math.floor(r() * 999), { dim: n * 0.06 });
      }
    }
  }
  // cliffs and rocks at their feet, in the sea
  for (let n = 0; n < 34; n++) {
    const far = n < 14;
    const z = far ? 113 : 58 - r() * 3;
    const x = far ? -45 + n * 2.2 : -13.5 + r() * 6;
    const q = ((far ? 1.5 : 0.7 + r() * 1.3) * v.far) / z;
    const up = far ? -5.3 : WATER + 0.5 + (x > -10.5 ? (x + 10.5) * 1.1 : 0);
    leafy(s, v.sx(x, z), v.sy(up, z), q, q * 0.75, z, LAND, [far ? FARCLIFF : STONE], n + 400);
  }
  const foot = ridge(TIP.x, 0) - 1.5;
  const places = [v.sx(TIP.x, TIP.z), v.sy(foot + 10, TIP.z), v.sy(foot, TIP.z)].map(Math.round);
  lighthouse(s, ...places, v.far / TIP.z);
}
/** Paint the lighthouse: its middle at column i0, from row j0 down to j1. one: dots to a metre there. */
export function lighthouse(s, i0, j0, j1, one) {
  for (let j = j0; j <= j1; j++) {
    const up = (j - j0) / (j1 - j0);
    const half = Math.max(1, Math.round(one * (0.75 + 0.55 * up)));
    for (let i = -half; i < half; i++) {
      const c =
        up < 0.1
          ? RED[2]
          : up < 0.22
            ? DARK[2]
            : up > 0.42 && up < 0.6
              ? RED[i < 0 ? 2 : 1]
              : CREAM[i < 0 ? 4 : 2];
      s.put(i0 + i, j, 100, LAND, c);
    }
  }
}

/** Paint the tunnel's mouth: a wall of cut stone with an arch in it. */
function tunnel(s, v) {
  const [half, high] = [4.1, 6.4];
  // (x and y: from the middle of its foot, in metres)
  panel(s, v, [TRACK - half, BED - 0.1, MOUTH], [half * 2, 0, 0], [0, high, 0], LAND, (f, g, i, j) => {
    const [x, y] = [(f - 0.5) * half * 2, g * high];
    const arch = y < 3 ? Math.abs(x) / 1.9 : Math.hypot(x, y - 3) / 1.9;
    if (arch < 1) return DARK[y < 0.8 + noise(x, 1, 54) ? 1 : 0];
    if (arch < 1.24) return shade(STONE, 0.86, i, j, 0.8); // the stones round it
    if (y > high - 0.7) return shade(STONE, 0.9, i, j, 0.6);
    const damp = noise(x * 1.1, y * 0.3, 55) > 0.62 ? 0.2 : 0;
    return shade(STONE, 0.5 + (cloudy(x * 1.3, y * 1.6, 56) - 0.5) * 0.5 - damp, i, j, 0.9);
  });
}

// ---------------- what stands on the platform ----------------

/** Paint the shelter: a little wooden house, open to the track, with a tiled roof. */
function shelter(s, v) {
  const { x0, x1, z0, z1, high } = SHELTER;
  /** Its boards. */
  const boards = (base, along, y, i, j) =>
    shade(
      WOOD,
      base +
        (chance(Math.floor(along / 0.2), 2, 61) - 0.5) * 0.22 -
        ((along / 0.2) % 1 < 0.14 ? 0.2 : 0) +
        (noise(along * 9, y * 1.4, 62) - 0.5) * 0.14,
      i,
      j,
      0.7
    );
  // the side towards us, with a window in it
  panel(s, v, [x0, 0, z0], [x1 - x0, 0, 0], [0, high, 0], LAND, (f, g, i, j) => {
    const [x, y] = [f * (x1 - x0), g * high];
    const [wx, wy] = [Math.abs(x - 1.35), Math.abs(y - 1.45)];
    if (wx < 0.62 && wy < 0.42) {
      if (wx > 0.53 || wy > 0.33 || wx < 0.045) return CREAM[3];
      return shade(SKY, 0.3 + (x + y) * 0.12, i, j, 0.8);
    }
    if (y < 0.5) return shade(STONE, 0.5 + (cloudy(x * 2, y * 3, 63) - 0.5) * 0.3, i, j, 0.7);
    return boards(0.66, x, y, i, j);
  });
  // the inside, seen through its open front: the far end, the back, and a bench along it
  panel(s, v, [x0, 0, z1], [x1 - x0, 0, 0], [0, high, 0], LAND, (f, g, i, j) =>
    boards(0.3, f * 2.7, g * high, i, j)
  );
  panel(s, v, [x1, 0, z0], [0, 0, z1 - z0], [0, high, 0], LAND, (f, g, i, j) =>
    boards(0.36, f * 6, g * high, i, j)
  );
  block(s, v, [x1 - 0.7, x1 - 0.1, 0.35, 0.46, z0 + 0.3, z1 - 0.3], LAND, (face, x, y, z, i, j) =>
    boards(face === 'top' ? 0.6 : 0.3, z, y, i, j)
  );
  // the posts of its front, and the beam over them
  for (const z of [z0, (z0 + z1) / 2, z1 - 0.14])
    block(s, v, [x0 - 0.02, x0 + 0.14, 0, high, z, z + 0.14], LAND, (face, x, y, z2, i, j) =>
      shade(WOOD, face === 'front' ? 0.74 : 0.62, i, j, 0.5)
    );
  // the roof: two slopes, and the gable towards us
  const [r0, r1] = [z0 - 0.6, z1 + 0.6];
  const [e0, e1, top] = [x0 - 0.5, x1 + 0.5, high + 1.15];
  const ridgeX = (e0 + e1) / 2;
  // the slope on the track's side, row by row of tiles
  panel(s, v, [e0, high, r0], [0, 0, r1 - r0], [ridgeX - e0, top - high, 0], LAND, (f, g, i, j) => {
    const row = (g * 7) % 1;
    return shade(
      TILES,
      0.62 +
        (row < 0.22 ? -0.26 : row > 0.75 ? 0.16 : 0) +
        (chance(Math.floor(f * 26 + Math.floor(g * 7) * 0.5), Math.floor(g * 7), 64) - 0.5) * 0.2,
      i,
      j,
      0.6
    );
  });
  // the gable, with the roof's edge along it
  panel(s, v, [e0, high - 0.12, r0 + 0.1], [e1 - e0, 0, 0], [0, top - high + 0.12, 0], LAND, (f, g, i, j) => {
    const slope = 1.09 - Math.abs(f - 0.5) * 2;
    if (g > slope) return null;
    if (g > slope - 0.17) return shade(TILES, 0.4, i, j, 0.5);
    return boards(0.52, f * 3.7, g, i, j);
  });
  panel(s, v, [e0, high - 0.12, r0], [0, 0, r1 - r0], [0, 0.14, 0], LAND, (f, g, i, j) =>
    shade(TILES, 0.12, i, j, 0.4)
  );
}

export const BENCH = { x0: 0.78, x1: 1.5, z0: 7.5, z1: 9.3, high: 0.45 };
/** Paint the bench that the cat sleeps on: planks on two feet, and a back. */
function bench(s, v) {
  const { x0, x1, z0, z1 } = BENCH;
  for (const z of [z0 + 0.2, z1 - 0.3])
    for (const x of [x0 + 0.06, x1 - 0.14])
      block(s, v, [x, x + 0.08, 0, 0.37, z, z + 0.08], LAND, (face) => DARK[face === 'front' ? 2 : 1]);
  block(s, v, [x0, x1, 0.37, 0.45, z0, z1], LAND, (face, x, y, z, i, j) =>
    shade(WOOD, face === 'top' ? (((x - x0) / 0.24) % 1 < 0.14 ? 0.35 : 0.84) : 0.52, i, j, 0.5)
  );
  for (const y of [0.55, 0.76])
    block(s, v, [x1 - 0.06, x1, y, y + 0.14, z0, z1], LAND, (face, x, y2, z, i, j) =>
      shade(WOOD, face === 'left' ? 0.8 : face === 'top' ? 0.95 : 0.6, i, j, 0.5)
    );
}

/** Paint the station's sign: a white board with a stripe, on two posts. */
export function sign(s, v) {
  const [x0, x1, z] = [1.25, 2.55, 20.4];
  for (const x of [x0 + 0.1, x1 - 0.2]) block(s, v, [x, x + 0.1, 0, 2, z, z + 0.1], LAND, () => TILES[1]);
  panel(s, v, [x0, 1.2, z - 0.05], [x1 - x0, 0, 0], [0, 0.8, 0], LAND, (f, g) =>
    g < 0.3 ? RED[2] : g > 0.52 && g < 0.76 && f > 0.2 && f < 0.8 ? DARK[2] : CREAM[4]
  );
}

/** Paint a drinks machine, its left side at x0, z metres on. */
export function drinksMachine(s, v, x0, z) {
  const [x1, y1] = [x0 + 0.95, 1.85];
  // (f and g: from 0 to 1 across its front, and up)
  block(s, v, [x0, x1, 0.05, y1, z, z + 0.7], LAND, (face, x, y, z1, i, j) => {
    if (face !== 'front') return shade(RED, face === 'left' ? 0.5 : 0.9, i, j, 0.5);
    const [f, g] = [(x - x0) / (x1 - x0), y / y1];
    if (f < 0.08 || f > 0.92 || g > 0.95 || g < 0.08) return RED[2];
    if (g > 0.5) {
      // its drinks, behind glass
      if (g > 0.9 || f > 0.86 || f < 0.14) return CREAM[4];
      const row = (g - 0.5) / 0.133;
      const col = (f - 0.14) / 0.12;
      if (row % 1 < 0.2) return CREAM[2];
      return row % 1 > 0.8 || col % 1 < 0.28
        ? CREAM[4]
        : [RED[3], SEA[1], YELLOW[2], GREEN[3], WOOD[3]][
            Math.floor(chance(Math.floor(col), Math.floor(row), 65) * 5)
          ];
    }
    if (g < 0.2 && f > 0.22 && f < 0.78) return DARK[1];
    return g > 0.3 && g < 0.42 && f > 0.68 && f < 0.82 ? DARK[2] : RED[1 + (f < 0.5)];
  });
}
const POTS = colours('#8a4b33 #b0633f #cd8155 #e2a577');
/** Paint a pot of flowers, its middle at x, z metres on. n: which of them (they're yellow and blue by turns). */
export function flowerPot(s, v, x, z, n) {
  block(s, v, [x - 0.24, x + 0.24, 0, 0.36, z, z + 0.48], LAND, (face, x1, y, z1, i, j) =>
    shade(POTS, face === 'left' ? 0.75 : 0.5, i, j, 0.6)
  );
  const q = (0.36 * v.far) / z;
  leafy(s, v.sx(x, z), v.sy(0.62, z), q, q * 0.95, z - 0.02, LAND, [GREEN], 700 + n, {
    flowers: [n % 2 ? colours('#5b6fd0 #8297ea #b9c6fb') : colours('#d9a12c #f3c945 #fff0a8')],
  });
}
/** Paint what else is on the platform: a drinks machine, pots of flowers, and a white fence behind it all. */
function extras(s, v) {
  drinksMachine(s, v, SHELTER.x1 - 1.05, SHELTER.z0 - 0.75);
  for (const [n, z] of [4.6, 5.7, 6.8].entries()) flowerPot(s, v, BACK - 0.55, z, n);
  for (let z3 = 1.4; z3 < ENDS; z3 += 0.3) {
    if (z3 > SHELTER.z0 - 0.2 && z3 < SHELTER.z1) continue;
    block(s, v, [BACK - 0.06, BACK, 0, 0.9, z3, z3 + 0.14], LAND, (face) => CREAM[face === 'left' ? 4 : 2]);
  }
  for (const y of [0.25, 0.62])
    for (const [a, b] of [
      [1.4, SHELTER.z0],
      [SHELTER.z1, ENDS],
    ])
      block(s, v, [BACK - 0.03, BACK + 0.02, y, y + 0.1, a, b], LAND, () => CREAM[3]);
}

// The poles by the track.
export const POLES = [9, 23, 37, 51].map((z) => ({ x: WALL - 0.75, z, top: BED + 7.6 }));
/** Paint them, and the wires on them. */
function poles(s, v) {
  for (const { x, z, top } of POLES) {
    block(s, v, [x - 0.11, x + 0.11, BED - 0.3, top, z, z + 0.2], LAND, (face, x1, y, z1, i, j) =>
      shade(WOOD, face === 'right' ? 0.36 : 0.62, i, j, 0.5)
    );
    for (const y of [top - 0.35, top - 1.15])
      block(s, v, [x - 0.8, x + 0.8, y, y + 0.13, z - 0.05, z + 0.05], LAND, () => WOOD[1]);
    for (const dx of [-0.68, 0.68])
      block(s, v, [x + dx - 0.06, x + dx + 0.06, top - 0.22, top - 0.02, z, z + 0.05], LAND, () => CREAM[4]);
  }
  const ends = [{ ...POLES[0], z: -5 }, ...POLES];
  for (let n = 1; n < ends.length; n++)
    for (const [dx, up] of [
      [-0.68, 0],
      [0.68, 0],
      [-0.68, -0.85],
      [0.68, -0.85],
    ]) {
      let last = [];
      for (let t = 0; t <= 1; t += 0.001) {
        const z = ends[n - 1].z + (ends[n].z - ends[n - 1].z) * t;
        if (z < 0.6) continue;
        const y = ends[n].top + up - Math.sin(Math.PI * t) * 0.55;
        const [i, j] = [Math.round(v.sx(ends[n].x + dx, z)), Math.round(v.sy(y, z))];
        if (i === last[0] && j === last[1]) continue;
        s.put(i, j, z, LAND, mix(DARK[2], SKY[3], clamp(z / 60)));
        last = [i, j];
      }
    }
}

/** Paint the hedge, the flowers and the trees behind the platform. */
function behind(s, v, r) {
  const FLOWERS = colours('#c74d7d #e77a9c #f7b0c0');
  for (let z = 34; z > 3; z -= 0.42) {
    const x = BACK + 0.55 + r() * 0.3;
    const q = (0.62 * v.far) / z;
    leafy(s, v.sx(x, z), v.sy(0.35 + r() * 0.2, z), q, q * 0.9, z, LAND, [GREEN], Math.floor(r() * 999), {
      flowers: r() > 0.45 ? [FLOWERS] : null,
    });
  }
  // the trees on the slope
  for (let n = 0; n < 40; n++) {
    const z = 44 - n * 0.95;
    const x = BACK + 3.4 + r() * 7;
    const high = 2.4 + r() * 3 + (x - BACK) * 0.35;
    for (let k = 0; k < 7; k++) {
      const q = ((1.1 + r() * 0.7) * v.far) / z;
      leafy(
        s,
        v.sx(x + r() * 2.6 - 1.3, z),
        v.sy(high - k * 0.75 + r() * 0.4, z),
        q,
        q * 0.75,
        z + 0.3,
        LAND,
        [GREEN],
        Math.floor(r() * 999),
        { dim: 0.04 + k * 0.03 }
      );
    }
  }
  // the bank between the hedge and the hill
  for (let j = v.line - Math.round(v.far * 0.2); j < s.h; j++)
    for (let i = Math.round(v.mid); i < s.w; i++) {
      const [across, down] = [(i + 0.5 - v.mid) / v.far, (j + 0.5 - v.line) / v.far];
      const z = (v.eye.y + BACK * 0.3) / (down + across * 0.3); // (it climbs 0.3 for each metre to the right)
      const x = across * z;
      if (z < 1 || z > 60 || x < BACK || down + across * 0.3 <= 0) continue;
      s.put(i, j, z + 0.6, LAND, shade(GREEN, 0.5 + (cloudy(x, z * 0.7, 71) - 0.5) * 0.5, i, j, 0.8));
    }
}

// ---------------- all of it ----------------

/** The clouds: big heaps over the sea, and a row of small far ones. */
export function skies(v) {
  const r = dice(23);
  const h = v.line;
  const big = [];
  for (let x = 20; x < DRIFT - 40; x += 92 + r() * 60) {
    const wide = h * (0.4 + r() * 0.5);
    big.push({ x, base: h * (0.52 + r() * 0.36), wide, tall: wide * (0.42 + r() * 0.34) });
  }
  const small = [];
  for (let x = 0; x < DRIFT - 10; x += 26 + r() * 30)
    small.push({ x, base: h * (0.93 + r() * 0.05), wide: 26 + r() * 40, tall: 9 + r() * 12 });
  return [heaped(h, small, FARCLOUD, 5), heaped(h, big, CLOUD, 8, 0.55)];
}

/** Seaside Station's pictures, w by h dots, each { w, h, dots }: the scene, its map, and the clouds, far and near. (over: see stationView) */
export function stationPictures(w, h, over) {
  const v = stationView(w, h, over);
  const s = plate(w, h);
  const r = dice(7);
  below(s, v);
  platform(s, v);
  headland(s, v, r);
  tunnel(s, v);
  behind(s, v, r);
  shelter(s, v);
  bench(s, v);
  sign(s, v);
  extras(s, v);
  poles(s, v);
  return [...s.pictures, ...skies(v)];
}
