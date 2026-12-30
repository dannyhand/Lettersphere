// Night Walk's scene, painted dot by dot: you're standing on a small bridge at
// night, looking along the road to where it bends off into the trees, under a
// street lamp. js/backgrounds-night-walk.js plays it.
//
// The places in it are in metres, seen through a camera (nightView): x to the
// right of the road's middle, y up from the bridge, z ahead of us. So the rails,
// the lines on the road and the bend are in true perspective in any window.
//
// It's painted four times at once (see `sheet`): as it is, as it is with the
// lamp off (for its flicker), as it is in a car's headlights (for the win), and
// as a map of how far off each dot is. With the map, what moves goes behind and in
// front of the right things: mist, the deer, the car, the fireflies.
//
// This is done in a worker (js/painting.js), so nothing here may use the page.

// ---------------- chance ----------------

/** Random numbers from 0 to 1, always the same ones. (It has its own, as the woods were picked with these.) */
function dice(seed) {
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
const eased = (t) => t * t * (3 - 2 * t);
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
const cloudy = (x, y, s) =>
  noise(x, y, s) * 0.55 + noise(x * 2.1, y * 2.1, s + 1) * 0.3 + noise(x * 4.3, y * 4.3, s + 2) * 0.15;

// ---------------- colours ----------------

/** A number, kept between two others. */
export const clamp = (v, low = 0, high = 1) => Math.max(low, Math.min(high, v));
/** Colours as [red, green, blue], from "#0a1b2c #..." */
const colours = (list) => list.split(' ').map((c) => [1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16)));
/** A colour between two: t of the way from a to b. */
export const mix = (a, b, t) => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

// each from dark to light
export const SKY = colours(
  '#040a1a #071126 #0a1a35 #0d2645 #113556 #164a68 #1e6479 #2a8090 #42a0a6 #74c6c2 #b8ebe4'
);
const GRASS = colours('#030a15 #05121f #071b2b #0a2838 #0e3847 #155058 #207069 #35957f #63bd9d #a4e3c4');
const ROAD = colours('#070d1b #0b1426 #101c32 #17273f #20354f #2c4862 #3d6177 #56818f #7eaaaf #b4d8d0');
const STONE = colours('#0a1224 #111d33 #1a2b45 #263d59 #37546f #4d7088 #6b91a2 #90b3ba #bddad6 #e4f6ec');
const WATER = colours('#040c1b #071629 #0b2239 #10334d #174a62 #21677a #349091 #66bfb3 #aee8d6');
const YELLOW = colours('#141f2e #22323f #38505a #56726f #7d9d8c #b0cfae #def2d2'); // the lines in the middle
const WHITE = colours('#14213a #223651 #35526b #51788c #7aa5ae #a9d0cc #d9f3e8'); // and at the edges
// A tree has four shades: shadow, leaves, light, edge. They go over to the mist's the further off it is...
export const NEAR = colours('#030913 #06141f #0b2430 #14404a');
export const HAZY = colours('#14425a #194f66 #216375 #2f7f88');
export const LIT = colours('#0f566a #1a7583 #3ba3a8 #97e2dc'); // ...these are the lamp's...
export const BEAM = colours('#2a565f #5b9490 #a9d8c6 #f0fff0'); // ...and these the headlights'
export const LAMPLIGHT = [242, 255, 246];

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

// ---------------- the place ----------------

const END = 17; // where the bridge ends
const HALF = 3; // half its width
const TURN = 22; // the bend's radius: the road beyond turns right...
const STARTS = END + 1.5; // ...from here on...
const SLOPE = 0.08; // ...and climbs a little
export const CREEK = -3.6; // the water under the bridge
export const LAMP = { x: 0.2, z: 35, y: 7.6 };
export const DEER_AT = { x: 3.1, z: 31 }; // where the deer stands

/** How high the ground is, z metres on. */
export const rise = (z) => Math.max(0, Math.min(z, 70) - END) * SLOPE;
/** How far a point is from the road's middle (to the right of it), and how far along the road it is. */
export function along(x, z) {
  const on = z - STARTS;
  if (on <= 0) return [x, z];
  return [TURN - Math.hypot(x - TURN, on), STARTS + TURN * Math.atan2(on, TURN - x)];
}
/** The other way round: the point `off` metres to the right of the road's middle, s metres along it, and the way back. */
export function onTheRoad(off, s) {
  if (s <= STARTS) return { x: off, z: s, way: [0, -1] };
  const a = (s - STARTS) / TURN;
  const d = TURN - off;
  return { x: TURN - d * Math.cos(a), z: STARTS + d * Math.sin(a), way: [-Math.sin(a), -Math.cos(a)] };
}

/**
 * How the scene is seen on a picture w by h dots:
 *   far         dots to a metre, one metre away
 *   line, mid   the row of the horizon, and the middle column
 *   eye         where we are
 *   sx, sy      the column of a point x, and the row of a point y, z metres on
 *   moon        its middle and its size: [i, j, q]
 *   lamp        the dot where the street lamp's light is: [i, j]
 *   glow(i, j)  how much of the lamp's glow is in the mist at a dot (0 to 1)
 */
export function nightView(w, h) {
  const wide = w > h;
  const far = wide ? Math.min(w * 0.62, h * 0.92) : h * 0.57;
  const line = Math.round(h * (wide ? 0.47 : 0.537));
  const mid = w / 2;
  const eye = { x: 0.55, y: 1.95 };
  /** The column of a point x to the right, z metres on. */
  const sx = (x, z) => mid + ((x - eye.x) * far) / z;
  /** The row of a point y up, z metres on. */
  const sy = (y, z) => line + ((eye.y - y) * far) / z;
  const lamp = [sx(LAMP.x + 1.5, LAMP.z), sy(LAMP.y + rise(LAMP.z), LAMP.z)];
  return {
    w,
    h,
    wide,
    far,
    line,
    mid,
    eye,
    sx,
    sy,
    lamp,
    moon: [
      Math.round(w * 0.2),
      Math.round(h * (wide ? 0.17 : 0.135)),
      Math.round(Math.min(w * 0.085, h * 0.055)),
    ],
    /** How much of the lamp's glow is at a dot; size: how far it reaches, as a share of the usual. */
    glow(i, j, size = 1) {
      const u = (i - lamp[0]) / (far * 0.3 * size);
      const v = (j - lamp[1] - far * 0.04) / (far * 0.3 * size);
      return 1 / (1 + (u * u + v * v) * 3);
    },
  };
}

// ---------------- the sheet that's painted on ----------------
// What a dot of the map says: how far off it is, what it is, and which way it faces.
export const LAND = 1; // (leaves, the road, posts)
export const CREEKS = 2;
export const ANY = 0;
export const TO_US = 1;
export const TO_RIGHT = 2;
export const TO_LEFT = 3;
export const UP = 4;
/** How far off a dot is, as the map has it: 1 to 255, finer nearby. */
const packed = (z) => clamp(Math.round(Math.sqrt(z / 110) * 255), 1, 255);
/** And back: in metres. */
export const unpacked = (n) => (n / 255) ** 2 * 110;

/**
 * A sheet w by h dots, with four pictures on it (red, green, blue, and whether anything is there):
 *   now, off, beam    as it is, with the lamp off, and in a car's headlights
 *   map               how far off (0: the sky), what, which way it faces
 */
function sheet(w, h) {
  const [now, off, beam, map] = [0, 1, 2, 3].map(() => new Uint8ClampedArray(w * h * 4));
  let [z, what] = [1, LAND];
  return {
    w,
    h,
    pictures: [now, off, beam, map].map((dots) => ({ w, h, dots })),
    /** What's painted from now on is this far off, and is this. */
    at(far, is = LAND) {
      z = packed(far);
      what = is;
    },
    /** Paint a dot: its colour now, with the lamp off, and in headlights. */
    put(i, j, a, b = a, c = a, faces = ANY) {
      if (i < 0 || j < 0 || i >= w || j >= h) return;
      const k = (j * w + i) * 4;
      now.set(a, k);
      off.set(b, k);
      beam.set(c, k);
      now[k + 3] = off[k + 3] = beam[k + 3] = map[k + 3] = 255;
      map[k] = z;
      map[k + 1] = what;
      map[k + 2] = faces;
    },
    /** Lay a see-through colour of the lamp's over a dot. (Not with the lamp off.) */
    veil(i, j, colour, a) {
      const k = (j * w + i) * 4;
      const strong = steps(a, i, j);
      if (i < 0 || j < 0 || i >= w || j >= h || !strong || !now[k + 3]) return;
      for (const dots of [now, beam])
        for (let n = 0; n < 3; n++) dots[k + n] += (colour[n] - dots[k + n]) * strong;
    },
  };
}

// ---------------- trees ----------------
// Each is painted on a sheet with its foot at (x, base), in dots. air: how hazy it is (0 to 1), lit: how
// much of the lamp it gets, glow: see nightView.

/** Paints a tree's leaves: leaf(i, j, n, low), n its shade (0 to 3), low: 0 at the tree's top, 1 at its foot, in the mist. */
function leaves(s, { air = 0, lit = 0, glow = () => 0 }) {
  /** Paint one dot of it. */
  return (x, y, n, low = 0) => {
    const [i, j] = [Math.round(x), Math.round(y)];
    if (i < 0 || j < 0 || i >= s.w || j >= s.h) return;
    const mist = Math.floor(clamp(air + low ** 3 * 0.2) * 12 + grain(i, j) * 0.5) / 12;
    const lamp = Math.floor(clamp(glow(i, j) * lit * 1.5 - 0.12) * 6 + grain(i, j) * 0.9) / 6;
    const dark = mix(NEAR[n], HAZY[n], mist);
    s.put(i, j, mix(dark, LIT[n], lamp), dark, mix(BEAM[n], LIT[n], mist * 0.4));
  };
}

/** A fir: skirts of drooping branches, one over the other, ragged below. half: half its width. */
export function fir(s, r, x, base, tall, half, light) {
  const leaf = leaves(s, light);
  const own = Math.floor(r() * 999);
  const many = Math.max(5, Math.round(7 + r() * 3));
  const top = base - tall;
  const each = (tall * 0.93) / many;
  for (let y = 0; y < tall * 0.12; y++)
    // its trunk
    for (let k = 0; k < Math.max(1, tall * 0.035); k++) leaf(x + k - tall * 0.017, base - y, 0, 1);
  for (let n = many - 1; n >= 0; n--) {
    const reach = Math.max(1, half * ((n + 0.75) / many) ** 0.85 * (0.88 + r() * 0.22));
    const y0 = top + n * each;
    const hang = each * (1.35 + r() * 0.25);
    const aside = (r() * 0.12 - 0.06) * reach;
    for (let k = -Math.ceil(reach); k <= reach; k++) {
      const out = Math.abs(k) / reach; // 0 at the trunk, 1 at the tip
      const from = y0 + out ** 1.15 * hang * 0.8;
      const ragged = (noise(k / 1.7, n * 7, own) - 0.35) * each * 0.75 * (0.5 + out);
      const to = y0 + hang * (0.82 + 0.16 * out) + ragged;
      for (let y = Math.floor(from); y <= to; y++) {
        const deep = y - from;
        let shaded = deep / Math.max(1, to - from) > 0.62 ? 0 : 1;
        // the edge that the moon is on
        if (deep < (k < 0 ? 2.1 : 0.9) && out > 0.12 && noise(k / 2, n, own + 5) > 0.3)
          shaded = k < 0 && noise(k / 2.4, n, own + 6) > 0.56 ? 3 : 2;
        else if (deep < 4 && k < reach * 0.3 && noise(k / 1.6, y / 1.3, own + 2) > 0.55) shaded = 2;
        leaf(x + aside + k, y, shaded, (y - top) / tall);
      }
    }
  }
}

/** A clump of leaves round (x, y), rx by ry: dark below, with dabs of light on the moon's side. own: its own noise. */
export function clump(s, x, y, rx, ry, light, own, low = 0.6) {
  const leaf = leaves(s, light);
  for (let b = -Math.ceil(ry * 1.2); b <= ry * 1.2; b++)
    for (let a = -Math.ceil(rx * 1.2); a <= rx * 1.2; a++) {
      const out =
        Math.sqrt((a / rx) ** 2 + (b / ry) ** 2) + (noise((x + a) / 1.7, (y + b) / 1.4, own) - 0.5) * 0.55;
      if (out > 1) continue;
      const up = (-a / rx) * 0.4 - (b / ry) * 0.85; // how far this side of it faces the moon
      const bright = up + (noise((x + a) / 1.9, (y + b) / 1.2, own + 9) - 0.5) * 1.1;
      leaf(x + a, y + b, bright > 0.86 && out > 0.5 ? 3 : bright > 0.42 ? 2 : bright > -0.35 ? 1 : 0, low);
    }
}

/** A leafy tree; or, for `pine`, a tall bare trunk with a few flat clumps at the top. half: half its width. */
export function leafy(s, r, x, base, tall, half, light, pine = false) {
  const leaf = leaves(s, light);
  const own = Math.floor(r() * 999);
  const crown = pine ? 0.5 : 0.74; // the share of its height that has leaves
  const thick = Math.max(1, tall * (pine ? 0.026 : 0.045));
  const lean = (r() * 0.1 - 0.05) * tall;
  for (let y = 0; y < tall * 0.85; y++) {
    const across = thick * (1.15 - (y / tall) * 0.7);
    for (let k = 0; k < across; k++)
      leaf(x + k - across / 2 + lean * (y / tall), base - y, k < 1 ? 2 : 0, 1 - y / tall);
  }
  const many = pine ? 8 : 15;
  const clumps = [];
  for (let n = 0; n < many; n++) {
    const t = n / (many - 1); // from the bottom of the crown to its top
    const reach = half * Math.sin(Math.PI * (0.22 + 0.7 * t));
    const rx = half * (0.36 + r() * 0.2) * (pine ? 0.95 : 1) * (1 - t * 0.25);
    const aside = n === many - 1 ? 0 : (n % 2 ? 1 : -1) * r() * reach * 0.85;
    clumps.push([x + lean * 0.8 + aside, base - tall * (1 - crown) - tall * crown * t * 0.9, rx, t]);
  }
  clumps.forEach(([i, j, rx, t], n) =>
    clump(s, Math.round(i), Math.round(j), rx, rx * (pine ? 0.4 : 0.66), light, own + n, 0.5 - t * 0.4)
  );
}

const KINDS = ['fir', 'fir', 'pine', 'leafy'];
/** Any of those trees. `under(x, base, tall, half)` may make it smaller, so that it isn't in front of the moon. */
function tree(s, r, kind, x, base, tall, light, under) {
  tall = under(x, base, tall, tall * 0.25);
  if (x < -tall * 0.5 || x > s.w + tall * 0.5 || tall < 4) return;
  if (kind === 'fir') fir(s, r, x, base, tall, tall * (0.17 + r() * 0.05), light);
  else leafy(s, r, x, base, tall, tall * (kind === 'pine' ? 0.2 : 0.3), light, kind === 'pine');
}

// ---------------- the bridge ----------------

/** The guard rails: boxes of concrete, each [x from, to, y from, to, z from, to, which part]. */
function guardRails() {
  const boxes = [];
  for (const side of [-1, 1]) {
    /** A box a to c metres from the road's middle, on this side. */
    const block = (a, c, ...more) => boxes.push([...(side < 0 ? [-c, -a] : [a, c]), ...more]);
    block(HALF - 0.28, HALF + 0.42, 0, 0.2, 0.2, END, 'kerb');
    block(HALF + 0.02, HALF + 0.34, 0.86, 1.12, 0.2, END, 'rail');
    block(HALF + 0.08, HALF + 0.28, 0.2, 0.32, 0.2, END, 'foot');
    for (let z = END - 1.7; z > 0.4; z -= 1.62)
      block(HALF + 0.06, HALF + 0.3, 0.3, 0.88, z - 0.2, z + 0.2, 'post');
    block(HALF - 0.12, HALF + 0.46, 0, 1.36, END - 0.35, END + 0.35, 'end');
    block(HALF - 0.18, HALF + 0.52, 1.36, 1.46, END - 0.42, END + 0.42, 'end');
  }
  return boxes;
}

/** The nearest of some boxes along a line from `o` in direction `d`: [how far, which face (0: x, 1: y, 2: z), the box], or null. */
function nearest(o, d, boxes) {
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
const TO_MOON = [-0.62, 0.8, 0.62]; // (it's higher up than it looks, so the rails' shadows fall on the road)

/** The street lamp's light on the ground at a point. */
const lampOn = (x, z) => 1 / (1 + ((x - LAMP.x - 2.6) ** 2 + (z - LAMP.z) ** 2) / 34);

/** Cracks in the bridge's asphalt, each a line of points. */
function crackLines(r) {
  const cracks = [];
  for (let n = 0; n < 7; n++) {
    let x = r() * 5.2 - 2.6;
    let z = 1.5 + r() * 12.5;
    let a = r() * 6.3;
    const line = [[x, z]];
    for (let k = 0; k < 9; k++) {
      a += r() * 1.4 - 0.7;
      x += Math.cos(a) * 0.34;
      z += Math.sin(a) * 0.5;
      line.push([x, z]);
    }
    cracks.push(line);
  }
  return cracks;
}
/** Is a point in one of them? */
function inCrack(cracks, x, z) {
  const wide = 0.012 + z * 0.0022;
  for (const line of cracks)
    for (let k = 1; k < line.length; k++) {
      const [x0, z0] = line[k - 1];
      const [dx, dz] = [line[k][0] - x0, line[k][1] - z0];
      const u = clamp(((x - x0) * dx + (z - z0) * dz) / (dx * dx + dz * dz));
      if (Math.hypot(x - x0 - u * dx, z - z0 - u * dz) < wide) return true;
    }
  return false;
}

/**
 * The creek's colour at a dot in column i, where the water is x across and z on. t: the time in seconds
 * (it ripples). sheen: the moon's light on it.
 */
export function creekAt(v, i, j, x, z, t) {
  const ripple = noise(x * 0.9 + t * 0.35, z * 5 - t * 0.9, 91);
  const sheen = Math.exp(-(((i - v.moon[0]) / (v.w * (v.wide ? 0.1 : 0.2))) ** 2));
  const light = 0.1 + 0.16 * (z / END) + (ripple > 0.62 ? 0.14 : 0) + sheen * (ripple > 0.5 ? 0.5 : 0.08);
  return shade(WATER, light, i, j, 0.8);
}

/** Paint the road, its verges, the bridge's deck and what's below it. */
function ground(s, v, rails, cracks) {
  const { w, h, far, line, mid, eye, lamp } = v;
  /** Does a rail stand between a point and the moon? */
  const shadow = (x, y, z) => nearest([x, y, z], TO_MOON, rails) !== null;
  /** The asphalt and its lines at the dot (i, j), which is the point (x, z). */
  const asphalt = (i, j, x, z) => {
    const [off, s1] = along(x, z);
    const onBridge = z < END;
    const dark = onBridge && shadow(x, 0.001, z);
    const lit = lampOn(x, z);
    // damp: the lamp's light runs along the road towards us
    const low = (j - line) / far;
    const run = Math.exp(-(((i - lamp[0]) / (far * (0.035 + 0.02 * low))) ** 2)) * clamp(1.25 - low / 0.8);
    const damp = clamp(cloudy(x * 0.9, z * 0.35, 51) * 2.2 - 0.75);
    let base = 0.24 + (cloudy(x * 1.3 + 40, z * 0.8, 31) - 0.5) * 0.16 * (1 - clamp(z / 40) * 0.6);
    base += dark ? -0.1 : 0.06;
    if (z < 9) {
      // the stones in it
      const stone = chance(Math.floor(x * 26), Math.floor(z * 14), 61);
      base += stone > 0.93 ? 0.08 : stone < 0.08 ? -0.07 : 0;
    }
    /** Paint it in these shades: v0 as it is without the lamp, more: what the lamp adds. */
    const paint = (list, v0, more, soft, beam = 0.42) =>
      s.put(
        i,
        j,
        shade(list, v0 + more, i, j, soft),
        shade(list, v0, i, j, soft),
        shade(list, v0 + more + beam, i, j, soft)
      );
    const shine = lit * 0.62 + run * damp * 0.3;
    if (onBridge && inCrack(cracks, x, z)) return paint(ROAD, base - 0.16, shine, 0.4);
    if (Math.abs(z - END + 0.5) < 0.16) return paint(ROAD, 0.08, 0, 0.3); // the joint at the bridge's end
    base -= 0.035 * Math.exp(-(((Math.abs(off) - 1.45) / 0.4) ** 2)); // where wheels go
    const worn = cloudy(x * 5, s1 * 2.2, 71);
    const thin = Math.max(0.055, (z / far) * 0.55); // (never thinner than half a dot)
    if (Math.abs(Math.abs(off) - 0.13) < thin && (z > 14 || Math.abs(off) > 0.055) && worn > 0.36)
      return paint(YELLOW, 0.34 + (dark ? -0.13 : 0.12) + (worn - 0.5) * 0.2, lit * 0.6 + run * 0.12, 0.35);
    if (Math.abs(Math.abs(off) - 2.55) < thin * 1.05 && worn > 0.33)
      return paint(WHITE, 0.42 + (dark ? -0.14 : 0.08), lit * 0.6, 0.7);
    return paint(ROAD, base, shine, 0.9);
  };

  for (let j = line - Math.round(far * 0.06); j < h; j++)
    for (let i = 0; i < w; i++) {
      const across = (i + 0.5 - mid) / far;
      const down = (j + 0.5 - line) / far;
      // where we see the ground through this dot: on the level, or on the climb beyond the bridge
      let z = down > 0 ? eye.y / down : 1e9;
      if (z > END) z = down + SLOPE > 0 ? (eye.y + END * SLOPE) / (down + SLOPE) : 1e9;
      if (z > 66) continue;
      const x = eye.x + across * z;
      if (z < END && Math.abs(x) > HALF + 0.3) {
        // over the side: the creek, or its far bank
        const zw = (eye.y - CREEK) / down;
        const xw = eye.x + across * zw;
        const bank = END - 1 + 2 * noise(xw * 0.4, 2, 81);
        if (zw < bank) {
          s.at(zw, CREEKS);
          const water = creekAt(v, i, j, xw, zw, 0);
          s.put(i, j, water, water, mix(water, BEAM[1], 0.35));
        } else {
          s.at(Math.min(zw, 24));
          const bright = 0.05 + cloudy(i / 5, j / 3, 95) * 0.16 + clamp((zw - bank) / 16) ** 1.5 * 0.13;
          const grass = shade(GRASS, bright, i, j, 0.8);
          s.put(i, j, grass, grass, shade(GRASS, bright + 0.4, i, j, 0.8));
        }
        continue;
      }
      s.at(z);
      const off = Math.abs(along(x, z)[0]);
      const lit = lampOn(x, z);
      /** Paint it in these shades, with the lamp and without it, and in headlights. */
      const paint = (list, v0, more, soft) =>
        s.put(
          i,
          j,
          shade(list, v0 + more, i, j, soft),
          shade(list, v0, i, j, soft),
          shade(list, v0 + more + 0.4, i, j, soft)
        );
      if (z < END || off < 2.95 + 0.2 * noise(x * 2, z * 2, 7)) asphalt(i, j, x, z);
      else if (off < 3.8 + 0.5 * noise(x, z, 8))
        paint(STONE, 0.2 + (chance(i, j, 4) - 0.5) * 0.14, lit * 0.5, 1); // gravel
      else paint(GRASS, 0.1 + chance(i, j, 17) * 0.1 + noise(i / 2.5, j, 18) * 0.1, lit * 0.62, 0.8);
    }
}

/** Paint the guard rails. */
function railings(s, v, rails) {
  const { w, h, far, line, mid, eye } = v;
  for (let j = line - Math.round(far * 0.05); j < h; j++)
    for (let i = 0; i < w; i++) {
      const d = [(i + 0.5 - mid) / far, -(j + 0.5 - line) / far, 1];
      const found = nearest([eye.x, eye.y, 0], d, rails);
      if (!found || found[0] < 0.35) continue;
      const [z, face, box] = found;
      const [x, y] = [eye.x + d[0] * z, eye.y + d[1] * z];
      const right = box[0] > 0;
      const part = box[6];
      // the tops shine, and the right-hand rail faces the moon
      let light = face === 1 ? 0.66 : face === 2 ? 0.3 : right ? 0.5 : 0.2;
      if (face === 0 && right && nearest([x - 0.01, y, z], TO_MOON, rails)) light -= 0.2;
      if (face === 1 && part !== 'rail' && part !== 'end' && nearest([x, y + 0.01, z], TO_MOON, rails))
        light -= 0.3;
      light += (cloudy(z * 2.4 + (right ? 9 : 0), y * 5, 101) - 0.5) * 0.22; // stains
      if (face !== 1) {
        if (noise(z * 6, 1, 103) > 0.72) light -= 0.09 * clamp(1.3 - y); // where water ran down
        if (y < 0.1) light -= 0.08;
        if (part === 'rail' && y > 1.06) light += 0.1; // its worn edge
      }
      light -= z / 90;
      const lit = face === 2 ? 0 : lampOn(x, z) * 0.5;
      s.at(z);
      s.put(
        i,
        j,
        shade(STONE, light + lit, i, j, 0.8),
        shade(STONE, light, i, j, 0.8),
        shade(STONE, light + lit + 0.4, i, j, 0.8),
        face === 1 ? UP : face === 2 ? TO_US : right ? TO_LEFT : TO_RIGHT
      );
    }
}

// ---------------- the lamp and the posts ----------------

/** The street lamp: a pole at column `at` from row `top` to row `low`, an arm to its light at (lx, ly). reach: how far it shines, in dots. */
export function streetLamp(s, at, top, low, lx, ly, reach) {
  // its halo, and its light in the mist below it
  for (let j = Math.round(ly - reach); j < ly + reach; j++)
    for (let i = Math.round(lx - reach); i < lx + reach; i++) {
      const d = Math.hypot(i - lx, j - ly) / reach;
      s.veil(i, j, LIT[2], 0.5 / (1 + (d / 0.117) ** 2) - 0.03);
    }
  const foot = low + reach * 0.1;
  for (let j = ly; j < foot; j++) {
    const t = (j - ly) / (foot - ly);
    const half = 1 + t * reach * 0.383;
    for (let i = Math.floor(lx - half); i <= lx + half; i++)
      s.veil(i, j, SKY[9], (1 - t * 0.8) * 0.62 * (1 - (Math.abs(i - lx) / half) ** 3));
  }
  for (let j = top; j <= low; j++) {
    s.put(at, j, NEAR[0], NEAR[0], BEAM[0]);
    s.put(at - 1, j, LIT[1], NEAR[2], BEAM[2]);
  }
  for (let i = at - 3; i < at + 4; i++) s.put(i, top + 2, NEAR[1], NEAR[1], BEAM[0]); // the wires' cross-arm
  for (let i = at; i <= lx + 1; i++)
    s.put(i, Math.round(ly - 2 - (i - at) / (lx - at)), NEAR[1], NEAR[1], BEAM[0]);
  for (let k = -2; k < 3; k++) {
    s.put(lx + k, ly - 1, NEAR[0], NEAR[0], BEAM[0]);
    s.put(lx + k, ly, LAMPLIGHT, HAZY[2], LAMPLIGHT);
  }
  s.put(lx, ly + 1, SKY[10], HAZY[1], SKY[10]);
}

/** A little post with a reflector on it, `thick` dots wide, from row `top` to row `low`. */
export function reflector(s, at, top, low, thick) {
  for (let k = 0; k < thick; k++)
    for (let j = top; j <= low; j++) {
      const c = STONE[k ? 4 : 6];
      s.put(at + k, j, c, mix(c, STONE[3], 0.4), STONE[8]);
    }
  for (let k = 0; k < thick; k++) s.put(at + k, top + 1, LAMPLIGHT, STONE[7], [255, 255, 255]);
}

/** The wires from the lamp's pole to one that's out of sight, over our heads. */
function wires(s, v) {
  for (const side of [-0.72, 0.72]) {
    let last = [];
    for (let t = 0; t <= 1; t += 0.0008) {
      const z = LAMP.z + (3 - LAMP.z) * t;
      const x = LAMP.x + side + (-7.5 - LAMP.x) * t;
      const y = rise(LAMP.z) * (1 - t) + LAMP.y + 1.3 - Math.sin(Math.PI * t) * 1.1;
      const [i, j] = [Math.round(v.sx(x, z)), Math.round(v.sy(y, z))];
      if (i === last[0] && j === last[1]) continue;
      s.at(z);
      s.put(i, j, NEAR[0]);
      last = [i, j];
    }
  }
}

// ---------------- all of it ----------------

/** How far to each side the woods z metres off have to go, to fill the picture. */
const reach = (v, z) => (v.w / 2 / v.far) * z + 4;

/** Everything that stands beyond the bridge: a list of [how far off, a function that paints it]. */
function standing(s, v, r, under) {
  const things = [];
  /** Is a point on the road, or this near its middle? */
  const nearRoad = (x, z, room) => Math.abs(along(x, z)[0]) < room;
  // the trees: how far off, how far apart, how tall (metres), how hazy
  for (const [far, apart, [least, most], air] of [
    [57, 4.6, [12, 21], 0.5],
    [47, 4.6, [10, 19], 0.32],
    [38, 4.6, [9, 17], 0.17],
    [30, 4.6, [8, 14], 0.06],
    [24, 4.6, [6, 11], 0],
  ]) {
    const side = reach(v, far) + 2;
    for (let x = -side; x < side; x += apart * (0.65 + r() * 0.6)) {
      const z = far + r() * 6 - 3;
      // room for the road, and so that the lamp can be seen past them
      if (nearRoad(x, z, 6.2)) continue;
      if (z < 45 && z > END && x > -5.5 - (45 - z) * 0.06 && x < 3 && along(x, z)[0] < 0) continue;
      const kind = KINDS[Math.floor(r() * 4)];
      const tall = ((least + r() * (most - least)) * v.far) / z;
      const light = { air, lit: 0.6, glow: v.glow };
      /** Paints this tree. */
      const paint = () => tree(s, r, kind, v.sx(x, z), v.sy(rise(z) - 0.2, z), tall, light, under);
      things.push([z, paint]);
    }
    for (let x = -side; x < side; x += 1.5) {
      const z = far + r() * 4 - 2;
      if (nearRoad(x, z, 5)) continue;
      const own = Math.floor(r() * 999);
      const q = (1.05 * (0.7 + r() * 0.6) * v.far) / z;
      const light = { air, lit: 0.5, glow: v.glow };
      const [i, j] = [Math.round(v.sx(x, z)), Math.round(v.sy(rise(z), z) - q * 0.3)];
      /** Paints this bush. */
      const paint = () => clump(s, i, j, q, q * 0.62, light, own, 0.5);
      things.push([z + 0.1, paint]);
    }
  }
  // the posts round the outside of the bend
  for (let n = 0; n < 9; n++) {
    const { x, z } = onTheRoad(-3.5, STARTS + (0.12 + n * 0.15) * TURN);
    const [i, top, low] = [v.sx(x, z), v.sy(rise(z) + 0.95, z), v.sy(rise(z), z)].map(Math.round);
    const thick = Math.max(1, Math.round((0.13 * v.far) / z));
    things.push([z - 0.5, () => reflector(s, i, top, low, thick)]);
  }
  const [lx, ly] = v.lamp.map(Math.round);
  const up = rise(LAMP.z);
  const pole = [v.sx(LAMP.x, LAMP.z), v.sy(up + LAMP.y + 1.6, LAMP.z), v.sy(up, LAMP.z)].map(Math.round);
  things.push([LAMP.z, () => streetLamp(s, ...pole, lx, ly, v.far * 0.3)]);
  return things;
}

/** The far woods, pale in the mist: two rows of trees, with bushes at their feet. */
function farWoods(s, v, r, under) {
  for (const [z, apart, [least, most], air, lit, kinds] of [
    [100, 4.6, [17, 27], 1, 0.25, ['fir', 'pine', 'leafy']],
    [74, 5, [14, 24], 0.74, 0.3, KINDS],
  ]) {
    const light = { air, lit, glow: v.glow };
    s.at(z);
    for (let x = -reach(v, z); x < reach(v, z); x += apart * (0.7 + r() * 0.6)) {
      const kind = kinds[Math.floor(r() * kinds.length)];
      tree(
        s,
        r,
        kind,
        v.sx(x, z),
        v.sy(rise(z) - 0.4, z),
        ((least + r() * (most - least)) * v.far) / z,
        light,
        under
      );
    }
    const [near, tall] = z === 100 ? [97, 4] : [70, 3.4];
    s.at(near);
    for (let x = -reach(v, near); x < reach(v, near); x += tall * 0.7) {
      const q = ((tall * v.far) / near) * (0.6 + r() * 0.5);
      const [i, j] = [Math.round(v.sx(x, near)), Math.round(v.sy(rise(near), near) - q * 0.35)];
      clump(s, i, j, q, q * 0.7, { ...light, air: air - 0.03 }, Math.floor(r() * 999), 0.9);
    }
  }
}

/** A branch that hangs into the picture from (x, y), dark and close, `long` dots to one side (dir: -1 or 1). */
export function bough(s, r, x, y, dir, long) {
  for (let n = 0; n < 26; n++) {
    const t = n / 25;
    const q = ((6 + 9 * Math.sin(Math.PI * Math.min(1, t * 1.1))) * long) / 60;
    const [i, j] = [x + dir * t * long + r() * 6 - 3, y + t * t * long * 0.34 + r() * 8 - 4];
    clump(s, Math.round(i), Math.round(j), q, q * 0.55, {}, 300 + n, 0);
  }
}

export const DRIFT = 800; // how many dots wide the clouds and the mist are, before they come round again
/**
 * What drifts, as a picture DRIFT dots wide: the clouds in its red, and three lots of mist in the others,
 * from 0 (none) to 255.
 */
function drifting(h) {
  const dots = new Uint8ClampedArray(DRIFT * h * 4);
  /** Noise with finer noise on it, as `cloudy`, that comes round again after DRIFT dots. */
  const round = (i, y, s, many) => {
    const x = (i / DRIFT) * many;
    return (
      noise(x, y, s, many) * 0.55 +
      noise(x * 2, y * 2.1, s + 1, many * 2) * 0.3 +
      noise(x * 4, y * 4.3, s + 2, many * 4) * 0.15
    );
  };
  for (let j = 0; j < h; j++)
    for (let i = 0; i < DRIFT; i++) {
      const k = (j * DRIFT + i) * 4;
      dots[k] = 255 * round(i, (j * 3) / 34, 5, 16);
      if (j >= MISTY) continue;
      for (let n = 0; n < 3; n++) dots[k + 1 + n] = 255 * round(i, j / 5, 21 + n * 4, 22);
    }
  return { w: DRIFT, h, dots };
}
export const MISTY = 64; // how many rows of mist there are

/**
 * Night Walk's pictures, w by h dots, each { w, h, dots }: the four of its sheet (as it is, with the lamp
 * off, in headlights, and the map), the branches near us (apart, as they sway), and what drifts.
 */
export function nightPictures(w, h) {
  const v = nightView(w, h);
  const s = sheet(w, h);
  const r = dice(7);
  const [mx, my, mq] = v.moon;
  /** No tree stands in front of the moon: how tall one at (x, base) may be, of the `tall` it would like. */
  const under = (x, base, tall, half) =>
    Math.abs(x - mx) < half + mq * 1.5 ? Math.min(tall, base - my - mq * (1.5 + r() * 0.8)) : tall;
  for (let n = 0; n < Math.round((w * v.line) / 211) * 3; n++) r(); // (a head start, which makes better woods)

  farWoods(s, v, r, under);
  const rails = guardRails();
  ground(s, v, rails, crackLines(r));
  const things = standing(s, v, r, under).sort((a, b) => b[0] - a[0]); // (the far ones first)
  for (const [z, paint] of things) {
    s.at(z);
    paint();
  }
  wires(s, v);
  railings(s, v, rails);

  const near = sheet(w, h);
  near.at(1.5);
  if (v.wide) {
    bough(near, r, w + 4, -2, -1, w * 0.2);
    bough(near, r, -6, h * 0.02, 1, w * 0.1);
  } else bough(near, r, w + 5, h * 0.012, -1, w * 0.42);
  return [...s.pictures, near.pictures[0], drifting(Math.max(v.line, MISTY))];
}
