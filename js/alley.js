// Alleycat's scene, painted dot by dot: you're standing in a narrow alley on a rainy night, looking
// down it to a fish shop that's still open, with the city and the moon over its roof.
// js/backgrounds-alley.js plays it, and puts the cats in it.
//
// Its places are in metres (js/pixel-paint.js): x to the right of us, y up from the ground, z ahead.
// It's painted four times at once (see LIGHTS): with both neon signs off, with the pink one on, with
// the green one on, and with the big neon cat on the roof lit, as in the win. So each of them can
// flicker by itself. The map that's painted with them says how far off each dot is and which are wet:
// the whole ground mirrors what stands on it (js/pixel-water.js).
//
// This is done in a worker (js/painting.js), so nothing here may use the page.
import {
  block,
  chance,
  clamp,
  cloudy,
  colours,
  dice,
  grain,
  mix,
  noise,
  panel,
  plate,
  shade,
  steps,
  viewer,
} from './pixel-paint.js';
import { LAND, PUDDLE, WET, mirrored } from './pixel-water.js';
import { drifting } from './night-walk.js';

// ---------------- colours ----------------
// each from dark to light
export const CITY_SKY = colours(
  '#080816 #0d0c20 #14112e #1d173c #2a204e #3a2b60 #4f3b74 #6c5590 #9785b6 #cdc6e6 #f3f1fc'
);
const BRICK = colours('#100c1a #1b1325 #2a1b31 #3b263c #4e3247 #674253 #885a65 #b08383');
const PLASTER = colours('#0c0e1c #141929 #1e263b #2b354e #3b4865 #52617f #7485a1 #a0b2c8');
const STONE = colours('#090b17 #101424 #191f33 #242c44 #323c58 #46526f #62718f #8d9dba');
const IRON = colours('#07080f #0f111c #191d2c #272d40 #3a425a #566180 #808eac #b6c3da');
const WOOD = colours('#140e16 #231721 #36232d #4d3238 #6a4645 #8c6251 #b38969');
const GREEN = colours('#07110f #0c1d1e #122c2c #1a3f3c #26564f #3a7265 #619786');
const CARD = colours('#261719 #412824 #5f3e31 #805941 #a47755 #c99c72');
export const WARM = colours('#6b3026 #a5552c #dc8f3c #f7c262 #ffe398 #fff6d4'); // light in a window
const CLOTH = colours('#3a1420 #64203a #93304e #c04a66'); // curtains
const LEAF = colours('#0c1f1c #16382c #24553a #3c7a4a #67a45f');
const HAZE = [40, 34, 74]; // the air over the city

export const PINK = [255, 79, 154];
export const TEAL = [63, 224, 208];
const AMBER = [255, 180, 92];
const SHOPLIGHT = [255, 196, 110];
const LAMP = [255, 222, 168];

// ---------------- the place ----------------

/**
 * How the scene is seen on a picture w by h dots: `viewer` in js/pixel-paint.js, and
 *   left, right   where the walls on the two sides are. In a wide window the alley is wider
 *   moon          its middle and its size: [i, j, q]
 * over: what's different, for a look from another spot.
 */
export function alleyView(w, h, over) {
  const wide = w > h;
  const side = 2.1 + 1.33 * clamp(w / h - 0.467, 0, 1.6) ** 0.8;
  const v = viewer({
    w,
    h,
    wide,
    far: wide ? h * 0.74 : h * 0.55,
    line: Math.round(h * (wide ? 0.5 : 0.535)),
    mid: w / 2,
    eye: { x: 0, y: 1.55 },
    left: -side,
    right: side + 0.2,
    ...over,
  });
  return { ...v, moon: over?.moon ?? moonIn(v) };
}
/** Where the moon is in a view: in a wide window between the neon cat and the green sign, else beside the house on the right. */
function moonIn(v) {
  if (!v.wide) {
    const q = Math.round(Math.min(v.w * 0.08, v.h * 0.056));
    const house = v.mid + (v.right * v.far) / NEAR_RIGHT.z;
    return [Math.round(Math.min(v.w * 0.68, house - q * 0.9)), Math.round(v.h * 0.115), q];
  }
  const cat = neonCatIn(v);
  const [, sign] = signsOf(v);
  const [from, to] = [cat.i + cat.half * 0.78, v.sx(sign.x0, sign.z)];
  const q = Math.round(clamp((to - from) / 2 - 1, 5, v.h * 0.05));
  return [Math.round(to - q - 2), Math.round(v.h * 0.15), q];
}

const NEAR_LEFT = { z: 12, top: 10.5 }; // where the tall house on the left ends, and how high it is
const NEAR_RIGHT = { z: 10.5, top: 8.2 }; // ...and the one on the right
const LOW_LEFT = { z: 19, top: 5.2 }; // the lower ones behind them
const LOW_RIGHT = { z: 19, top: 4.2 };
const END = { z: 23.5, top: 7.4, half: 11 }; // the house with the shop, across the street at the alley's end

/** The two neon signs of a view: a board that sticks out of the wall, its side to us. */
export const signsOf = (v) => [
  { x0: v.left, x1: v.left + 0.86, y0: 3.75, y1: 6, z: 6.5, icons: ['paw', 'heart', 'paw'] },
  { x0: v.right - 0.92, x1: v.right, y0: 3.5, y1: 6.05, z: 9.3, icons: ['fish', 'bowl', 'fish'] },
];
/** Where things stand in the alley: what the cats sit on, and what steams or drips. */
export const spotsOf = (v) => ({
  dumpster: { x0: v.left + 0.08, x1: v.left + 1.25, y: 1.18, z0: 5.7, z1: 7.7 },
  bins: [
    { x: v.right - 0.74, z: 4.75, r: 0.31, y: 0.84 },
    { x: v.right - 0.46, z: 5.75, r: 0.31, y: 0.78 },
  ],
  box: { x0: v.left + 0.8, x1: v.left + 1.44, y: 0.4, z0: 3.5, z1: 4.05 },
  cooler: { x0: v.right - 0.66, x1: v.right, y0: 2.18, y1: 2.8, z0: 7.1, z1: 8 },
  landings: [
    { x1: v.left + 1.2, y: 3.15, z0: 8.3, z1: 11.5 },
    { x1: v.left + 1.2, y: 6.2, z0: 8.3, z1: 11.5 },
  ],
  drain: { x: v.left * 0.1 + 0.42, z: 6.9, r: 0.42 },
  door: { z0: 11.8, z1: 12.9, y: 2.2 },
});

// ---------------- light ----------------

/** What the four pictures of the scene are: with the signs off, and with one more light on in each. */
export const LIGHTS = ['off', 'pink', 'green', 'win'];
/**
 * The lights of a view, for each of those pictures (the first ones shine in all of them): where each is, its colour,
 * how strong it is, and how far it reaches (in metres).
 */
function lightsIn(v) {
  const [pink, green] = signsOf(v);
  /** A neon sign, as two lights over each other. */
  const sign = ({ x0, x1, y0, y1, z }, colour, strong) =>
    [0.28, 0.72].map((t) => [[(x0 + x1) / 2, y0 + (y1 - y0) * t, z - 0.5], colour, strong, 1.7]);
  return [
    [
      [[v.right - 0.4, 2.5, 12.35], AMBER, 1.5, 1.25], // over the back door
      [[0, 1.9, END.z - 1], SHOPLIGHT, 1.5, 3.2], // the shop
      [[-1.5, 4.1, 20.9], LAMP, 0.8, 2],
      [[0, 5.4, 9.9], AMBER, 0.34, 2.4], // the little lamps on a line
    ],
    sign(pink, PINK, 1.15),
    sign(green, TEAL, 1),
    [
      [[0, 9.6, END.z - 1.6], PINK, 2.3, 9],
      [[0, 7, 7], PINK, 0.5, 5],
      [[0, 5.2, 9.9], AMBER, 0.75, 3],
    ],
  ];
}
const FACES = {
  front: [0, 0, -1],
  top: [0, 1, 0],
  under: [0, -1, 0],
  left: [-1, 0, 0],
  right: [1, 0, 0],
};
const OPEN = { front: 0, top: 0.13, under: -0.15, left: 0.03, right: -0.02 }; // how much of the sky each gets

/**
 * The scene's light: gives lit(list, tone, [x, y, z], face, i, j, soft), the colours in each of the four pictures of
 * something made of these shades at a point: tone, 0 to 1, is how light it is by itself. face: one of FACES.
 */
function lighting(v) {
  const groups = lightsIn(v);
  /** All of a group's light on a point, as [red, green, blue]. */
  const falls = (group, [x, y, z], n) => {
    const sum = [0, 0, 0];
    for (const [at, colour, strong, reach] of group) {
      const [a, b, c] = [at[0] - x, at[1] - y, at[2] - z];
      const d2 = a * a + b * b + c * c;
      const facing = ((a * n[0] + b * n[1] + c * n[2]) / Math.sqrt(d2 + 0.01) + 0.4) / 1.4;
      if (facing <= 0) continue;
      const bright = (strong * facing) / (1 + d2 / (reach * reach));
      for (let k = 0; k < 3; k++) sum[k] += (colour[k] / 255) * bright;
    }
    return sum;
  };
  /** (See above.) */
  return (list, tone, at, face, i, j, soft = 0.5) => {
    const n = FACES[face];
    const own = shade(list, tone + OPEN[face], i, j, soft);
    const takes = list.at(-1).map((c) => 0.35 + (c / 255) * 0.65); // what it's made of colours the light too
    const far = clamp((at[2] - 9) / 55, 0, 0.5);
    /** A colour with a group's light on it. */
    const under = (c, group) => {
      const light = falls(group, at, n);
      const most = Math.max(...light);
      const a = softly(most * 0.95, i, j) * (0.42 + tone * 1.25);
      if (!a) return c;
      return c.map((x, k) => Math.min(255, x + (light[k] / most) * takes[k] * a * 190));
    };
    const first = mix(under(own, groups[0]), HAZE, far);
    return [first, ...groups.slice(1).map((group) => under(first, group))];
  };
}

/** How strong a light is at a dot: in fine steps that run into each other. */
const softly = (a, i, j) => Math.floor(clamp(a) * 15 + grain(i, j)) / 15;

/** Add a round glow to one of the pictures (n): round the dot (i0, j0), reaching so many dots. z: how far off it is (what's nearer isn't in it). */
function glow(s, n, i0, j0, reach, colour, strong, z = 0) {
  const { dots } = s.pictures[n];
  for (let j = Math.max(0, Math.floor(j0 - reach)); j < Math.min(s.h, j0 + reach); j++)
    for (let i = Math.max(0, Math.floor(i0 - reach)); i < Math.min(s.w, i0 + reach); i++) {
      if (s.at(i, j) < z - 1.5) continue;
      const a = steps((1 - Math.hypot(i - i0, j - j0) / reach) ** 1.6 * strong, i, j);
      const k = (j * s.w + i) * 4;
      if (a > 0) for (let c = 0; c < 3; c++) dots[k + c] += (colour[c] - dots[k + c]) * a;
    }
}

// ---------------- walls ----------------

/** What a wall is made of, at a point of it: u metres along it, y up, z off: how light it is there. */
const MADE = {
  /** Bricks, some of them paler, with damp running down. */
  bricks(u, y, z, own) {
    const row = Math.floor(y / 0.17);
    const along = u / 0.56 + (row % 2) * 0.5;
    const fine = clamp(1.45 - z / 15); // (far off they run into each other)
    let tone = 0.36 + (chance(Math.floor(along), row, own) - 0.5) * 0.3 * fine;
    if ((y / 0.17) % 1 < 0.24 || along % 1 < 0.09) tone -= 0.2 * fine;
    tone += (cloudy(u * 0.5, y * 0.45, own + 1) - 0.5) * 0.3;
    return tone - (noise(u * 2.6, y * 0.22, own + 2) > 0.68 ? 0.09 : 0);
  },
  /** Old plaster: stains, and cracks. */
  plaster(u, y, z, own) {
    const crack = Math.abs(noise(u * 1.3, y * 1.1, own + 3) - 0.5) < 0.016 ? 0.16 : 0;
    return (
      0.36 +
      (cloudy(u * 0.55, y * 0.6, own) - 0.5) * 0.42 -
      (noise(u * 2.2, y * 0.2, own + 1) > 0.64 ? 0.08 : 0) -
      crack
    );
  },
};

/** Paint the wall of a house on one side of the alley, from z0 to z1 and up to `top`, with a ledge along its foot and its roof. */
function wall(s, v, lit, x, [z0, z1], top, list, made, own) {
  const face = x < 0 ? 'right' : 'left';
  const way = x < 0 ? 1 : -1;
  // (f along the wall, g up it)
  panel(s, v, [x, 0, z0], [0, 0, z1 - z0], [0, top, 0], LAND, (f, g, i, j, z) => {
    const y = g * top;
    const low = y < 0.5 ? 0.1 : 0; // (dark and wet near the ground)
    return lit(list, MADE[made](z0 + f * (z1 - z0), y, z, own) - low, [x, y, z], face, i, j);
  });
  for (const [y, out, tone] of [
    [top - 0.1, 0.2, 0.56],
    [top - 0.42, 0.09, 0.44],
    [2.72, 0.07, 0.42],
  ])
    boxed(s, v, lit, out2(x, way, out), [y, y + 0.14], [z0, z1], list, () => tone);
}
/** From a wall at x, `out` metres out into the alley (way: 1 or -1): [x from, to]. */
const out2 = (x, way, out) => (way > 0 ? [x, x + out] : [x - out, x]);
/** Paint a box in these shades. tone(face, x, y, z, i, j): how light it is there (null: nothing's there). */
function boxed(s, v, lit, [x0, x1], [y0, y1], [z0, z1], list, tone, soft) {
  // (each point of its faces, in the shade that `tone` says)
  block(s, v, [x0, x1, y0, y1, z0, z1], LAND, (face, x, y, z, i, j) => {
    const t = tone(face, x, y, z, i, j);
    return t == null ? null : lit(list, t, [x, y, z], face, i, j, soft);
  });
}
/** Paint a thin bar of iron: never thinner than a dot, or it would come and go. */
function bar(s, v, lit, [x0, x1], [y0, y1], [z0, z1], tone = 0.5) {
  const thin = Math.max(0.045, (z0 / v.far) * 1.02);
  /** At least that thick. */
  const thick = (a, b) => (b - a < thin ? [(a + b - thin) / 2, (a + b + thin) / 2] : [a, b]);
  boxed(s, v, lit, thick(x0, x1), thick(y0, y1), [z0, Math.max(z1, z0 + 0.04)], IRON, () => tone, 0.4);
}

/** Is a point of a window (f across, g up, 0 to 1) part of the cat that sits in it? */
function catInWindow(f, g) {
  const head = Math.hypot((f - 0.47) / 0.21, (g - 0.42) / 0.12) < 1;
  const ears = g > 0.42 && g < 0.62 && Math.abs(Math.abs(f - 0.47) - 0.13) < (0.62 - g) * 0.52;
  return head || ears || Math.hypot((f - 0.52) / 0.3, (g - 0.12) / 0.26) < 1;
}
/** Paint a window in a wall on the side: its near corner at z, its foot at y. kind: 'lit', 'dark', 'cat', 'plant' or 'blind'. */
function pane(s, v, lit, x, z, y, kind, wide = 1.15, tall = 1.5) {
  const way = x < 0 ? 1 : -1;
  const face = x < 0 ? 'right' : 'left';
  const at = x + way * 0.03;
  // (f across the window, g up it: the frame round its edge and across it, and the glass)
  panel(s, v, [at, y, z], [0, 0, wide], [0, tall, 0], LAND, (f, g, i, j, far) => {
    const p = [at, y + g * tall, far];
    if (f < 0.1 || f > 0.9 || g < 0.05 || g > 0.95 || Math.abs(g - 0.54) < 0.02)
      return lit(IRON, 0.52, p, face, i, j, 0.4);
    /** What's seen of it when there's light in the room. */
    const room = () => {
      if (kind === 'cat' && catInWindow(f, g)) return WARM[0].map((c) => c * 0.3);
      if (kind === 'plant' && g < 0.16 && Math.abs(f - 0.5) < 0.2) return WARM[0];
      if (
        kind === 'plant' &&
        Math.hypot((f - 0.5) / 0.3, (g - 0.3) / 0.17) < 0.75 + noise(f * 9, g * 9, 3) * 0.5
      )
        return LEAF[1];
      if (kind === 'blind' && g > 0.34) return shade(WARM, (g * 13) % 1 < 0.4 ? 0.26 : 0.5, i, j, 0.5);
      const drawn = f < 0.27 - g * 0.06 || f > 0.73 + g * 0.06; // the curtains
      if (drawn && kind !== 'blind') return shade(CLOTH, 0.5 + ((f * 14) % 1 < 0.5 ? 0.35 : 0), i, j, 0.5);
      return shade(WARM, 0.46 + g * 0.42, i, j, 0.8);
    };
    const glint = Math.abs(((f + g * 1.3) % 0.9) - 0.45) < 0.07 ? 0.34 : 0.14;
    const dark = lit(PLASTER, glint, p, face, i, j, 0.5);
    if (kind === 'dark') return dark;
    if (kind.startsWith('late')) return [dark[0], dark[1], dark[2], shade(WARM, 0.42 + g * 0.4, i, j, 0.8)]; // (somebody wakes up in the win)
    return [room(), room(), room(), room()];
  });
  const shines = kind !== 'dark' && !kind.startsWith('late');
  boxed(
    s,
    v,
    lit,
    out2(x, way, 0.17),
    [y - 0.1, y],
    [z - 0.08, z + wide + 0.08],
    shines ? CARD : PLASTER,
    (face2) => (face2 === 'top' ? 0.8 : 0.5)
  );
}

// ---------------- what's on the walls ----------------

/** Paint a landing of the fire escape on the left: its floor, its railings, and the steps to the next one (up: its height; none: 0). */
function landing(s, v, lit, { x1, y, z0, z1 }, up) {
  const x0 = v.left;
  boxed(s, v, lit, [x0, x1], [y - 0.09, y], [z0, z1], IRON, (face, x, y2, z) =>
    face === 'under' ? ((z / 0.3) % 1 < 0.45 ? 0.12 : 0.4) : 0.66
  );
  // the railing: on our side, and along its edge
  for (const h of [0.5, 0.98]) {
    bar(s, v, lit, [x0, x1], [y + h, y + h], [z0, z0], h > 0.9 ? 0.72 : 0.44);
    bar(s, v, lit, [x1, x1], [y + h, y + h], [z0, z1], h > 0.9 ? 0.66 : 0.4);
  }
  for (let x = x0 + 0.1; x < x1 - 0.05; x += 0.2) bar(s, v, lit, [x, x], [y, y + 0.96], [z0, z0], 0.4);
  for (let z = z0; z <= z1; z += 0.34) bar(s, v, lit, [x1, x1], [y, y + 0.96], [z, z], 0.36);
  bar(s, v, lit, [x1, x1], [y, y + 1.02], [z0, z0], 0.74);
  // what holds it up
  bar(s, v, lit, [x0, x1 - 0.1], [y - 0.16, y - 0.1], [z0 + 0.06, z0 + 0.06], 0.3);
  for (let t = 0; t < 1; t += 0.04)
    bar(
      s,
      v,
      lit,
      [x0 + t * 0.8, x0 + t * 0.8 + 0.04],
      [y - 0.9 + t * 0.8, y - 0.86 + t * 0.8],
      [z0, z0],
      0.34
    );
  if (!up) return;
  const many = 14;
  for (let n = 0; n <= many; n++) {
    const t = n / many;
    const [h, z] = [y + t * (up - y), z1 - 0.3 - t * (z1 - z0 - 0.9)];
    bar(s, v, lit, [x0 + 0.12, x0 + 0.66], [h, h], [z, z + 0.16], 0.5);
    for (const x of [x0 + 0.12, x0 + 0.66]) bar(s, v, lit, [x, x], [h - 0.12, h + 0.14], [z, z], 0.34);
  }
}

/** Paint an air conditioner on the right-hand wall: a grille to us, a fan to the alley. */
function cooler(s, v, lit, { x0, x1, y0, y1, z0, z1 }) {
  // (the grille is on its front, the fan on the side to the alley)
  boxed(s, v, lit, [x0, x1], [y0, y1], [z0, z1], PLASTER, (face, x, y, z) => {
    const [f, g] = [(z - z0) / (z1 - z0), (y - y0) / (y1 - y0)];
    if (face === 'front') {
      const e = (x - x0) / (x1 - x0);
      if (e < 0.1 || e > 0.9 || g < 0.12 || g > 0.88) return 0.72;
      return (g * 6) % 1 < 0.5 ? 0.24 : 0.56;
    }
    if (face !== 'left') return face === 'top' ? 0.72 : 0.3;
    const d = Math.hypot((f - 0.5) * 1.4, g - 0.5);
    return d > 0.42 ? 0.62 : d < 0.1 ? 0.6 : 0.16 + (Math.abs((d * 9) % 1) < 0.4 ? 0.2 : 0);
  });
  for (const z of [z0 + 0.1, z1 - 0.16]) bar(s, v, lit, [x0 + 0.06, x1], [y0 - 0.07, y0 - 0.03], [z, z], 0.4);
}

/** Paint a poster on a side wall: one of SPRAYED printed on paper that's coming off at a corner. */
function poster(s, v, lit, x, z, y, icon, tone) {
  const face = x < 0 ? 'right' : 'left';
  // (f across the paper, g up it: null where a corner has come off)
  panel(s, v, [x - Math.sign(x) * 0.02, y, z], [0, 0, 0.75], [0, 1, 0], LAND, (f, g, i, j, far) => {
    if (f + g > 1.86 || (g < 0.1 && noise(f * 7, 2, 37) > 0.55)) return null;
    const p = [x, y + g, far];
    const ink = SPRAYED[icon]((f - 0.5) / 0.38, (g - 0.58) / 0.34) > 0;
    const words = g < 0.24 && g > 0.13 && f > 0.15 && f < 0.85;
    return lit(
      ink || words ? BRICK : CARD,
      ink ? 0.5 : words ? 0.44 : tone - noise(f * 5, g * 5, 38) * 0.14,
      p,
      face,
      i,
      j,
      0.4
    );
  });
}
// What's sprayed on the walls: how far inside its shape a point is (over 0: in it), u and y from -1 to 1.
const SPRAYED = {
  /** A paw. */
  paw: (u, y) =>
    Math.max(
      1 - Math.hypot(u / 0.56, (y + 0.4) / 0.46),
      ...[
        [-0.72, 0.1],
        [-0.27, 0.58],
        [0.27, 0.58],
        [0.72, 0.1],
      ].map(([a, b]) => 1 - Math.hypot((u - a) / 0.22, (y - b) / 0.32))
    ),
  /** The bones of a fish. */
  bones: (u, y) =>
    Math.max(
      u < -0.38
        ? 1 - Math.hypot((u + 0.62) / 0.36, y / 0.42) - (Math.hypot(u + 0.7, y - 0.1) < 0.09 ? 9 : 0)
        : -1,
      Math.abs(u) < 0.7 ? 1 - Math.abs(y) / 0.07 : -1,
      ...[-0.2, 0.06, 0.32].map((a) =>
        Math.abs(y) < 0.4 - a * 0.3 ? 1 - Math.abs(u - a - Math.abs(y) * 0.25) / 0.06 : -1
      ),
      u > 0.6 && u < 0.98 ? 1 - Math.abs(Math.abs(y) - (u - 0.56) * 0.95) / 0.1 : -1
    ),
};
/** Spray one of them on a side wall, its near end at z, `long` metres long and as high, its middle y metres up: soft at its edges, with drips. */
function sprayed(s, v, x, z, y, long, what, colour) {
  const at = x - Math.sign(x) * 0.01;
  const q = long / 2;
  // (u and w: where that is in the picture, from -1 to 1)
  panel(s, v, [at, y - q * 1.3, z], [0, 0, long], [0, q * 2.3, 0], LAND, (f, g, i, j, far) => {
    if (s.at(i, j) < far - 0.05) return null;
    const [u, w] = [f * 2 - 1, g * 2.3 - 1.3];
    const near = SPRAYED[what](u, w) + (noise(f * 22, g * 24, 39) - 0.5) * 0.12;
    const run = noise(f * 30, 3, 45) > 0.72 && SPRAYED[what](u, w + 0.3 * noise(f * 30, 5, 47)) > 0.05;
    if (near < 0 && !run) return null;
    const k = (j * s.w + i) * 4;
    const a = clamp(near * 6 + (run ? 0.5 : 0.3), 0, 1) * (0.42 + (noise(f * 7, g * 7, 46) - 0.5) * 0.3);
    return LIGHTS.map((_, n) => mix([...s.pictures[n].dots.subarray(k, k + 3)], colour, steps(a, i, j)));
  });
}

/** Paint a pipe down a side wall at z, from y1 down to y0, with its brackets. */
function pipe(s, v, lit, x, z, y0, y1, list = PLASTER) {
  const way = x < 0 ? 1 : -1;
  boxed(s, v, lit, out2(x + way * 0.05, way, 0.14), [y0, y1], [z, z + 0.14], list, (face) =>
    face === 'front' ? 0.5 : 0.62
  );
  for (let y = y0 + 0.6; y < y1; y += 1.7)
    boxed(s, v, lit, out2(x, way, 0.22), [y, y + 0.1], [z - 0.02, z + 0.18], IRON, () => 0.62);
}

/** Paint a line of cable from a to b ([x, y, z] each), hanging `sag` metres lower between them. */
function cable(s, a, b, sag) {
  let last = [];
  for (let t = 0; t <= 1; t += 0.002) {
    const p = onLine(a, b, sag, t);
    const [i, j] = [Math.round(s.v.sx(p[0], p[2])), Math.round(s.v.sy(p[1], p[2]))];
    if (i === last[0] && j === last[1]) continue;
    s.put(i, j, p[2], LAND, IRON[p[1] > 5.5 ? 3 : 1]);
    last = [i, j];
  }
}
/** The point t (0 to 1) of the way along such a line. */
export const onLine = (a, b, sag, t) => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t),
  a[2] + (b[2] - a[2]) * t,
];
/** The lines over the alley: for the cat that walks on one, for washing, and for the little lamps; each [from, to, how far it hangs]. */
export const linesOf = (v) => ({
  walk: v.wide
    ? [[v.left, 7.95, 11.4], [v.right, 7.75, 10.2], 0.3]
    : [[v.left, 7.1, 7.4], [v.right, 7.2, 7.4], 0.3],
  washing: [[v.left + 0.1, 5.1, 12.6], [v.right, 4.15, 12.6], 0.3],
  lamps: [[v.left, v.wide ? 5.7 : 8, 10.9], [v.right, v.wide ? 5.6 : 7.7, 10.2], v.wide ? 0.8 : 0.6],
});

// The pictures on the signs, 9 by 9 dots.
// prettier-ignore
const ICONS = {
  paw: ['..XX.XX..', '..XX.XX..', 'XX.....XX', 'XX.XXX.XX', '..XXXXX..', '.XXXXXXX.', '.XXXXXXX.', '.XXX.XXX.', '.........'],
  heart: ['.........', '.XX...XX.', 'XXXX.XXXX', 'XXXXXXXXX', 'XXXXXXXXX', '.XXXXXXX.', '..XXXXX..', '...XXX...', '....X....'],
  fish: ['.........', '.........', 'X..XXXX..', 'XXXXXX.X.', '.XXXXXXXX', 'XXXXXXXX.', 'X..XXXX..', '.........', '.........'],
  bowl: ['..X...X..', '...X...X.', '..X...X..', '.........', 'XXXXXXXXX', 'XXXXXXXXX', '.XXXXXXX.', '..XXXXX..', '.........'],
};
/** Paint a neon sign that sticks out of a wall: dark in every picture but n, where its tubes (in this colour) shine. */
function neonSign(s, v, lit, sign, colour, n) {
  const { x0, x1, y0, y1, z, icons } = sign;
  boxed(s, v, lit, [x0, x1], [y0, y1], [z, z + 0.24], IRON, () => 0.2, 0.3);
  for (const y of [y0 + 0.3, y1 - 0.3])
    bar(s, v, lit, x0 < 0 ? [x0 - 0.1, x0 + 0.1] : [x1 - 0.1, x1 + 0.1], [y, y], [z, z + 0.1], 0.6);
  const [i0, i1] = [Math.ceil(v.sx(x0, z)), Math.floor(v.sx(x1, z)) - 1];
  const [j0, j1] = [Math.ceil(v.sy(y1, z)), Math.floor(v.sy(y0, z)) - 1];
  const [off, on] = [mix(colour, IRON[2], 0.72), mix(colour, [255, 255, 255], 0.38)];
  /** A dot of a tube. */
  const tube = (i, j, hot) => {
    const c = Array(4).fill(off);
    c[n] = hot ? on : mix(colour, [255, 255, 255], 0.12);
    s.put(i, j, z - 0.01, LAND, ...c);
  };
  for (let i = i0 + 1; i < i1; i++) for (const j of [j0 + 1, j1 - 1]) tube(i, j, false);
  for (let j = j0 + 1; j < j1; j++) for (const i of [i0 + 1, i1 - 1]) tube(i, j, false);
  const big = Math.max(1, Math.floor((i1 - i0 - 3) / 9));
  const left = Math.round((i0 + i1 + 1 - 9 * big) / 2);
  const each = (j1 - j0 - 2) / icons.length;
  // (each icon in a place of its own, one above the other)
  icons.forEach((name, k) => {
    const top = Math.round(j0 + 1.5 + each * (k + 0.5) - 4.5 * big);
    for (let y = 0; y < 9 * big; y++)
      for (let x = 0; x < 9 * big; x++)
        if (ICONS[name][Math.floor(y / big)][Math.floor(x / big)] === 'X') tube(left + x, top + y, true);
  });
  const [mi, mj] = [(i0 + i1) / 2, (j0 + j1) / 2];
  for (const t of [-0.55, 0, 0.55])
    glow(s, n, mi, mj + (t * (j1 - j0)) / 2, (j1 - j0) * 0.62, colour, 0.3, z);
}

/** Paint the back door on the right: steps up to it, a lamp over it and a striped awning. */
function backDoor(s, v, lit, { z0, z1, y }) {
  const x = v.right;
  // (the door: its frame, the pane in it, and the wood)
  panel(s, v, [x - 0.03, 0.3, z0], [0, 0, z1 - z0], [0, y, 0], LAND, (f, g, i, j, z) => {
    const p = [x - 0.03, 0.3 + g * y, z];
    if (f < 0.1 || f > 0.9 || g > 0.95) return lit(PLASTER, 0.6, p, 'left', i, j, 0.4);
    if (g > 0.6 && g < 0.88 && Math.abs(f - 0.5) < 0.24) return WARM[3];
    return lit(GREEN, g > 0.5 && g < 0.55 ? 0.28 : 0.52, p, 'left', i, j, 0.5);
  });
  boxed(s, v, lit, [x - 0.55, x], [0, 0.17], [z0 - 0.2, z1 + 0.2], STONE, () => 0.6);
  boxed(s, v, lit, [x - 0.28, x], [0.17, 0.32], [z0 - 0.1, z1 + 0.1], STONE, () => 0.64);
  // (the top of the awning, in stripes)
  panel(
    s,
    v,
    [x - 0.95, y + 0.62, z0 - 0.35],
    [0, 0, z1 - z0 + 0.7],
    [0.95, 0.5, 0],
    LAND,
    (f, g, i, j, z) => {
      const striped = (f * 5) % 1 < 0.5;
      return lit(striped ? GREEN : PLASTER, striped ? 0.6 : 0.8, [x - 0.5, y + 0.8, z], 'top', i, j, 0.5);
    }
  );
  // its front, towards us: a triangle
  panel(s, v, [x - 0.95, y + 0.5, z0 - 0.35], [0.95, 0, 0], [0, 0.62, 0], LAND, (f, g, i, j, z) =>
    g < 0.2 + f * 0.8 ? lit(GREEN, 0.5, [x - 0.5, y + 0.7, z], 'front', i, j, 0.5) : null
  );
  const [i, j] = [Math.round(v.sx(x - 0.3, z0)), Math.round(v.sy(y + 0.42, z0))];
  for (let a = -1; a < 2; a++) s.put(i + a, j, z0 - 0.3, LAND, a ? WARM[4] : WARM[5]);
  for (const n of LIGHTS.keys()) glow(s, n, i, j, v.far * 0.085, AMBER, 0.55, z0);
}

// ---------------- the end of the alley ----------------

/** Paint the shop across the street, the house over it, and a street lamp. */
function shop(s, v, lit) {
  const { z, top, half } = END;
  /** A window of the house at a point: [f, g, which] (0 to 1 across it and up), or null. */
  const windowAt = (x, y) => {
    const [n, row] = [Math.floor((x + half) / 1.75), Math.floor((y - 4) / 1.9)];
    const [f, g] = [((x + half) / 1.75 - n - 0.22) / 0.56, ((y - 4) / 1.9 - row - 0.16) / 0.68];
    return y > 4 && y < top - 0.3 && f > 0 && f < 1 && g > 0 && g < 1 ? [f, g, n + row * 31] : null;
  };
  // (the wall, and the windows in it)
  panel(s, v, [-half, 0, z], [half * 2, 0, 0], [0, top, 0], LAND, (f, g, i, j) => {
    const [x, y] = [(f - 0.5) * half * 2, g * top];
    const p = [x, y, z];
    const pane = windowAt(x, y);
    if (pane) {
      const [a, b, n] = pane;
      if (a < 0.12 || a > 0.88 || b < 0.08) return lit(PLASTER, 0.66, p, 'front', i, j, 0.4);
      const late = lit(PLASTER, 0.16, p, 'front', i, j, 0.5);
      const warm = shade(WARM, 0.4 + b * 0.35 - (a < 0.35 ? 0.24 : 0), i, j, 0.7);
      return chance(n, 4, 71) > 0.66 ? [warm, warm, warm, warm] : [late[0], late[1], late[2], warm];
    }
    if (y > top - 0.34) return lit(PLASTER, 0.68, p, 'front', i, j, 0.5);
    if (y > 3.6 && y < 3.78) return lit(PLASTER, 0.62, p, 'front', i, j, 0.5);
    return lit(BRICK, MADE.bricks(x, y, 9, 72) + 0.06, p, 'front', i, j, 0.7);
  });
  // the shop: a wide window full of light with a counter in it, a door, and a board with a fish over them
  const wide = Math.min(3.1, v.right + 0.55);
  // (boards below, the window with its counter over them, a door beside that, and a green board over it all)
  panel(s, v, [-wide, 0, z - 0.02], [wide * 2, 0, 0], [0, 3.5, 0], LAND, (f, g, i, j) => {
    const [x, y] = [(f - 0.5) * wide * 2, g * 3.5];
    const p = [x, y, z];
    const frame = lit(WOOD, 0.62, p, 'front', i, j, 0.5);
    if (y < 0.55 && x < wide * 0.42)
      return lit(WOOD, (x * 1.8 + 9) % 1 < 0.16 ? 0.3 : 0.56, p, 'front', i, j, 0.5);
    if (y > 2.72) return lit(GREEN, 0.34, p, 'front', i, j, 0.4);
    const door = x > wide * 0.42 && x < wide * 0.84;
    if (door) {
      const a = (x - wide * 0.42) / (wide * 0.42);
      if (a < 0.14 || a > 0.86 || y > 2.45 || y < 0.3) return frame;
      return y < 1 ? frame : shade(WARM, 0.5 + (y - 1) * 0.2, i, j, 0.7);
    }
    if (Math.abs(x) > wide - 0.18 || x > wide * 0.84 || Math.abs(x + wide * 0.3) < 0.05) return frame;
    // in the window: fish on a line, jars, and the counter
    const hung =
      y > 1.55 &&
      y < 2.15 &&
      Math.abs(((x + 9) % 0.52) - 0.26) < 0.1 * Math.sin(((y - 1.5) / 0.7) * 3.1) + 0.02;
    if (hung) return WARM[1];
    if (y < 1.02) return shade(WARM, 0.12 + ((x * 2.9 + 20) % 1 > 0.5 ? 0.24 : 0), i, j, 0.6);
    return shade(WARM, 0.62 + (y - 1) * 0.22, i, j, 0.8);
  });
  // its awning
  panel(s, v, [-wide - 0.15, 2.5, z - 0.95], [wide * 2 + 0.3, 0, 0], [0, 0.55, 0.9], LAND, (f, g, i, j) => {
    const striped = Math.floor(f * 12) % 2;
    return lit(striped ? CLOTH : CARD, striped ? 0.9 : 0.95, [(f - 0.5) * 6, 2.7, z - 0.5], 'top', i, j, 0.4);
  });
  // (the edge of the awning that hangs down, with notches in it)
  panel(s, v, [-wide - 0.15, 2.34, z - 0.96], [wide * 2 + 0.3, 0, 0], [0, 0.18, 0], LAND, (f, g, i, j) =>
    g < 0.45 && (f * 24) % 1 < 0.3
      ? null
      : lit(Math.floor(f * 12) % 2 ? CLOTH : CARD, 0.6, [(f - 0.5) * 6, 2.5, z - 0.9], 'front', i, j, 0.4)
  );
  // a fish of light on its board
  const [i0, j0] = [Math.round(v.sx(0, z)) - 4, Math.round(v.sy(3.14, z)) - 4];
  ICONS.fish.forEach((row, y) =>
    // (each of its dots)
    [...row].forEach(
      (c, x) => c === 'X' && s.put(i0 + x, j0 + y, z - 0.1, LAND, mix(TEAL, [255, 255, 255], 0.25))
    )
  );
  for (const n of LIGHTS.keys()) {
    glow(s, n, v.sx(0, z), v.sy(1.5, z), (v.far * 4.6) / z, SHOPLIGHT, 0.36, z - 2);
    glow(s, n, v.sx(0, z), v.sy(3.1, z), (v.far * 1.5) / z, TEAL, 0.3, z);
  }
  // the lamp in the street
  const [lx, lz] = [v.left * 0.62, 20.9];
  bar(s, v, lit, [lx, lx], [0, 4.5], [lz, lz], 0.5);
  bar(s, v, lit, [lx, lx + 0.75], [4.5, 4.5], [lz, lz], 0.6);
  const [li, lj] = [Math.round(v.sx(lx + 0.72, lz)), Math.round(v.sy(4.4, lz))];
  for (let a = -1; a < 2; a++) s.put(li + a, lj, lz, LAND, WARM[5]);
  for (const n of LIGHTS.keys()) {
    glow(s, n, li, lj, v.far * 0.06, LAMP, 0.6, lz);
    const { dots } = s.pictures[n];
    const long = Math.round(v.sy(0, lz)) - lj;
    for (let d = 1; d < long; d++)
      for (let a = -Math.ceil(d * 0.3); a <= d * 0.3; a++) {
        if (s.at(li + a, lj + d) < lz - 0.2) continue;
        const strong = steps((1 - d / long) * 0.3, li + a, lj + d);
        const k = ((lj + d) * s.w + li + a) * 4;
        for (let c = 0; c < 3; c++) dots[k + c] += (LAMP[c] - dots[k + c]) * strong;
      }
  }
}

// The big neon cat on that house's roof, as lines: x from -1 to 1 across it, y up from 0 to 1. Each: [its colour, whether
// the line is closed, its points].
const YELLOW = [255, 216, 74];
// prettier-ignore
const NEON_CAT = [
  [PINK, true, [[-0.5, 0.06], [-0.68, 0.22], [-0.74, 0.44], [-0.72, 0.94], [-0.68, 0.96], [-0.4, 0.74], [-0.18, 0.78], [0.18, 0.78],
    [0.4, 0.74], [0.68, 0.96], [0.72, 0.94], [0.74, 0.44], [0.68, 0.22], [0.5, 0.06], [0.22, 0], [-0.22, 0]]],
  [PINK, false, [[-0.62, 0.66], [-0.6, 0.82], [-0.48, 0.71]]],
  [PINK, false, [[0.62, 0.66], [0.6, 0.82], [0.48, 0.71]]],
  [PINK, true, [[-0.06, 0.31], [0.06, 0.31], [0, 0.25]]],
  [PINK, false, [[-0.2, 0.18], [-0.1, 0.14], [0, 0.22], [0.1, 0.14], [0.2, 0.18]]],
  [YELLOW, false, [[-0.5, 0.3], [-0.98, 0.37]]],
  [YELLOW, false, [[-0.5, 0.22], [-0.98, 0.2]]],
  [YELLOW, false, [[0.5, 0.3], [0.98, 0.37]]],
  [YELLOW, false, [[0.5, 0.22], [0.98, 0.2]]],
];
/** Points round a circle, flattened to rx by ry, its middle at (0, y): an eye. */
const round = (y, rx, ry) =>
  // (twelve of them)
  Array.from({ length: 12 }, (_, n) => [
    Math.cos((n * Math.PI) / 6) * rx,
    y + Math.sin((n * Math.PI) / 6) * ry,
  ]);
const LOOKING = {
  open: [
    [TEAL, true, round(0.46, 0.13, 0.115)],
    [
      TEAL,
      false,
      [
        [0, 0.51],
        [0, 0.41],
      ],
    ],
  ],
  shut: [
    [
      TEAL,
      false,
      [
        [-0.14, 0.43],
        [-0.08, 0.49],
        [0, 0.515],
        [0.08, 0.49],
        [0.14, 0.43],
      ],
    ],
  ],
};
const CAT_UP = 2.1; // how high over the roof it stands
/** Where the neon cat is in a view: the column of its middle, the row of its foot, half its width and its height, in dots. */
export function neonCatIn(v) {
  const z = END.z - 0.6;
  const one = v.far / z;
  const half = Math.round(one * (v.wide ? 4.3 : 2.95));
  return {
    i: Math.round(v.mid + (v.wide ? 0 : v.w * 0.017)),
    j: Math.round(v.sy(END.top + (v.wide ? 1.5 : CAT_UP), z)),
    half,
    high: Math.round(half * 1.36),
    z,
  };
}
/** The dots of that cat: [column, row, colour] each. left, right: its eyes, 'open' or 'shut'; only: just those. */
export function neonDots(v, left, right, only = false) {
  const at = neonCatIn(v);
  const found = new Map();
  /** A line of them from one point to the next. dx: how far aside. */
  const line = (colour, closed, points, dx = 0) => {
    const list = closed ? [...points, points[0]] : points;
    for (let n = 1; n < list.length; n++) {
      const [a, b] = [list[n - 1], list[n]].map(([x, y]) => [at.i + (x + dx) * at.half, at.j - y * at.high]);
      const many = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1));
      for (let k = 0; k <= many; k++) {
        const [i, j] = [0, 1].map((m) => Math.round(a[m] + ((b[m] - a[m]) * k) / many));
        found.set(`${i},${j}`, [i, j, colour]);
        if (at.half > 28) found.set(`${i},${j + 1}`, [i, j + 1, colour]); // (thicker where it's big)
      }
    }
  };
  if (!only) for (const tube of NEON_CAT) line(...tube);
  for (const [dx, eye] of [
    [-0.36, left],
    [0.36, right],
  ])
    for (const tube of LOOKING[eye]) line(...tube, dx);
  return [...found.values()];
}
/** Paint it on its scaffold: dark, and shining in the last picture. */
function roofCat(s, v, lit) {
  const at = neonCatIn(v);
  const one = v.far / at.z;
  const middle = (at.i - v.mid) / one;
  const [half, foot, top] = [at.half / one, END.top, v.eye.y + (v.line - at.j + at.high * 0.8) / one];
  for (const f of [-0.8, -0.28, 0.28, 0.8])
    bar(s, v, lit, [middle + f * half, middle + f * half], [foot, top], [at.z + 0.3, at.z + 0.3], 0.16);
  for (const t of [0.12, 0.45, 0.78]) {
    const y = foot + (top - foot) * t;
    bar(s, v, lit, [middle - half * 0.9, middle + half * 0.9], [y, y], [at.z + 0.25, at.z + 0.25], 0.14);
  }
  for (const [i, j, colour] of neonDots(v, 'open', 'open')) {
    const off = mix(colour, IRON[3], 0.66);
    s.put(i, j, at.z, LAND, off, off, off, mix(colour, [255, 255, 255], 0.3));
  }
  glow(s, 3, at.i, at.j - at.high * 0.45, at.half * 2.3, PINK, 0.42, at.z);
  glow(s, 3, at.i, at.j - at.high * 0.45, at.half * 1.2, PINK, 0.24, at.z);
}

/** The towers of the city: [x from, to (dots), the row of its roof, how near (0 or 1), the row of its mast's tip or 0] each. */
export function towersOf(v) {
  const r = dice(12);
  const towers = [];
  const cat = neonCatIn(v);
  for (const [near, high, low] of [
    [0, 0.74, 0.48],
    [1, 0.56, 0.3],
  ])
    for (let i = -4 - Math.floor(r() * 6); i < v.w;) {
      const wide = Math.round((7 + r() * 11) * (v.h / 290) ** 0.5);
      const behind = Math.abs(i + wide / 2 - cat.i) < cat.half * 1.1; // (the neon cat has the sky behind it)
      const some = r();
      const top = behind
        ? Math.round(cat.j + 2 + some * 9 * (v.h / 290))
        : Math.max(
            // (and nor is the moon behind a roof)
            Math.abs(i + wide / 2 - v.moon[0]) < v.moon[2] + wide
              ? Math.round(v.moon[1] + v.moon[2] * 1.7)
              : 0,
            Math.round(v.line * (1 - low - (high - low) * some))
          );
      const mast = !behind && r() > 0.6 ? top - 4 - Math.floor(r() * 7) : 0;
      towers.push([i, i + wide, top, near, mast]);
      i += wide + (r() > 0.7 ? Math.floor(r() * 5) : 0);
    }
  return towers;
}
/** Paint them: dark against the sky, with lights in some of their windows, paler the further off. */
function city(s, v) {
  for (const [n, [i0, i1, top, near, mast]] of towersOf(v).entries()) {
    const wall = near ? mix(CITY_SKY[1], CITY_SKY[3], 0.55) : mix(CITY_SKY[3], CITY_SKY[4], 0.5);
    const z = near ? 90 : 105;
    for (let i = i0; i < i1; i++)
      for (let j = top; j < v.line; j++) {
        const low = clamp((j - top) / (v.line - top));
        let c = mix(wall, CITY_SKY[near ? 4 : 5], low * 0.5);
        if (i === i0 || j === top) c = mix(c, CITY_SKY[7], near ? 0.22 : 0.16);
        const [a, b] = [(i - i0 - 1) % 2, (j - top - 2) % 3];
        const lamp = chance(i, j, 80 + n);
        if (i > i0 && i < i1 - 1 && j > top + 1 && !a && !b && lamp > (near ? 0.84 : 0.9))
          c = mix(lamp > 0.975 ? TEAL : lamp > 0.95 ? PINK : WARM[3], c, near ? 0.25 : 0.5);
        const win = lamp > 0.5 && !a && !b && i > i0 && i < i1 - 1 && j > top + 1 ? mix(WARM[3], c, 0.35) : c;
        s.put(i, j, z, LAND, c, c, c, win);
      }
    if (mast) for (let j = mast; j < top; j++) s.put(Math.round((i0 + i1) / 2), j, z, LAND, wall);
  }
}

// ---------------- the ground ----------------

// The puddles: x and z of each one's middle, half its width and half its length.
const PUDDLES = [
  [0.55, 2.5, 0.85, 0.34],
  [-0.35, 3.9, 0.95, 0.5],
  [0.75, 5.6, 0.7, 0.75],
  [-0.1, 8, 0.85, 1.1],
  [0.5, 11.8, 0.9, 1.5],
  [-0.3, 16, 1, 1.9],
];
/** How deep in a puddle a point of the ground is: over 0 it's in one. */
function puddleAt(v, x, z) {
  const wide = v.right / 2.3;
  let deep = -1;
  for (const [x0, z0, a, b] of PUDDLES) {
    const near = 1 - Math.hypot((x - x0 * wide) / (a * (0.5 + wide / 2)), (z - z0) / b);
    if (near > -0.6) deep = Math.max(deep, near + (noise(x * 2.6, z * 1.9, 11) - 0.5) * 0.8);
  }
  return deep;
}
/** Paint the ground: worn stones in rows, wet all over, with puddles; and the street at the end. */
function ground(s, v, lit) {
  const { drain } = spotsOf(v);
  for (let j = v.line + 1; j < s.h; j++) {
    const z = (v.eye.y * v.far) / (j + 0.5 - v.line);
    if (z > 60) continue;
    for (let i = 0; i < s.w; i++) {
      const x = v.eye.x + ((i + 0.5 - v.mid) / v.far) * z;
      const p = [x, 0, z];
      if (z > LOW_LEFT.z + 0.4) {
        // the street, and the pavement in front of the shop
        const kerb = z < LOW_LEFT.z + 0.9 || z > END.z - 1.5;
        s.put(
          i,
          j,
          z,
          WET,
          ...lit(STONE, (kerb ? 0.5 : 0.2) + (chance(i, j, 21) - 0.5) * 0.1, p, 'top', i, j)
        );
        continue;
      }
      if (x < v.left || x > v.right) continue;
      const deep = z < 18 ? puddleAt(v, x, z) : -1;
      const fromDrain = Math.hypot(x - drain.x, z - drain.z) / drain.r;
      if (fromDrain < 1) {
        // the lid of a drain, with a pattern on it
        const ring = fromDrain > 0.86 ? 0.5 : (x * 9 + 40) % 1 < 0.5 === (z * 5) % 1 < 0.5 ? 0.42 : 0.16;
        s.put(i, j, z, WET, ...lit(IRON, ring, p, 'top', i, j, 0.5));
        continue;
      }
      if (deep > 0.13) {
        s.put(i, j, z, PUDDLE, ...lit(STONE, 0.02, p, 'top', i, j));
        continue;
      }
      const row = Math.floor(z / 0.3);
      const along = x / 0.44 + chance(row, 3, 22);
      const [f, g] = [((along % 1) + 1) % 1, (z / 0.3) % 1];
      const own = chance(Math.floor(along), row, 23); // (each stone has a tone of its own)
      const fine = clamp(1.5 - z / 9);
      let tone = 0.3 + (own - 0.5) * 0.26 * clamp(1.6 - z / 14) + (cloudy(x * 0.8, z * 0.5, 24) - 0.5) * 0.26;
      if (f < 0.07 + z * 0.006 || g < 0.14) tone -= 0.24 * fine;
      else if (g > 0.7 && f > 0.14 && f < 0.9) tone += 0.13 * fine; // (rounded, they shine on the far side)
      tone -= clamp(0.3 + deep * 1.5) * 0.16; // (darker round the puddles)
      tone -= clamp(1 - Math.min(x - v.left, v.right - x) / 0.5) * 0.16; // ...and at the foot of the walls
      if (Math.abs(x - v.left * 0.1) < 0.09 + z * 0.004) tone -= 0.15; // the gutter in the middle
      s.put(i, j, z, WET, ...lit(STONE, tone, p, 'top', i, j, 0.8));
    }
  }
}

// ---------------- what stands on it ----------------

/** Paint something round that stands at (x, z), r metres round its middle, from y0 to y1: tone(u, y) says how light it is, u from -1 to 1 across. */
function drum(s, v, lit, x, z, r, y0, y1, list, tone) {
  const near = z - r;
  for (let i = Math.floor(v.sx(x - r, z)); i <= v.sx(x + r, z); i++) {
    const u = ((((i + 0.5 - v.mid) / v.far) * z + v.eye.x - x) / r) * 1.02;
    if (Math.abs(u) > 1) continue;
    const z2 = z - r * Math.sqrt(1 - u * u);
    const face = u < -0.72 ? 'left' : u > 0.72 ? 'right' : 'front';
    for (let j = Math.round(v.sy(y1, z2)); j < v.sy(y0, z2); j++) {
      const y = v.eye.y - ((j + 0.5 - v.line) * z2) / v.far;
      s.put(i, j, Math.max(near, z2), LAND, ...lit(list, tone(u, y), [x + u * r, y, z2], face, i, j, 0.5));
    }
  }
}
/** Paint a round lid, flat, y metres up. */
function lid(s, v, lit, x, z, r, y, list, tone) {
  for (let j = Math.floor(v.sy(y, z + r)); j <= v.sy(y, z - r); j++) {
    const z2 = ((v.eye.y - y) * v.far) / (j + 0.5 - v.line);
    for (let i = Math.floor(v.sx(x - r, z)) - 2; i <= v.sx(x + r, z) + 2; i++) {
      const x2 = v.eye.x + ((i + 0.5 - v.mid) / v.far) * z2;
      const out = Math.hypot(x2 - x, z2 - z) / r;
      if (out <= 1) s.put(i, j, z2 - 0.02, LAND, ...lit(list, tone(out), [x2, y, z2], 'top', i, j, 0.5));
    }
  }
}

/** Paint the bins, the big green one, a box, crates, pots and some bottles. */
function clutter(s, v, lit) {
  const { dumpster: d, bins, box: b } = spotsOf(v);
  // the big one: ribs along it, a lid that slopes to the front, and two wheels
  boxed(s, v, lit, [d.x0, d.x1], [0.14, d.y - 0.08], [d.z0, d.z1], GREEN, (face, x, y, z) => {
    const along = face === 'front' ? (x - d.x0) / 0.3 : (z - d.z0) / 0.34;
    const rust = noise(x * 4 + z * 3, y * 3, 31) > 0.72 ? -0.14 : 0;
    const grime = (cloudy(x * 2 + z * 2, y * 2.4, 36) - 0.5) * 0.3 - clamp(0.5 - y) * 0.3;
    return (
      (along % 1 < 0.24 ? 0.2 : along % 1 < 0.34 ? 0.56 : 0.42) + rust + grime + (y > d.y - 0.2 ? 0.14 : 0)
    );
  });
  boxed(s, v, lit, [d.x0 - 0.04, d.x1 + 0.05], [d.y - 0.08, d.y], [d.z0 - 0.06, d.z1], GREEN, (face) =>
    face === 'top' ? 0.6 : 0.76
  );
  for (const x of [d.x0 + 0.1, d.x1 - 0.22])
    boxed(s, v, lit, [x, x + 0.12], [0, 0.14], [d.z0 + 0.1, d.z0 + 0.24], IRON, () => 0.3);
  // the round ones
  for (const { x, z, r, y } of bins) {
    // (u across it, h up it: ribs, and two bands)
    drum(s, v, lit, x, z, r, 0, y - 0.05, IRON, (u, h) => {
      const rib = Math.abs(((Math.asin(clamp(u, -1, 1)) * 5 + 10) % 1) - 0.5) < 0.2 ? -0.16 : 0;
      return (
        0.5 -
        Math.abs(u + 0.3) * 0.22 +
        rib +
        (Math.abs(h - y * 0.36) < 0.03 || Math.abs(h - y * 0.7) < 0.03 ? 0.2 : 0)
      );
    });
    drum(s, v, lit, x, z, r * 1.1, y - 0.07, y, IRON, (u) => 0.72 - Math.abs(u + 0.3) * 0.2);
    lid(s, v, lit, x, z, r * 1.1, y, IRON, (out) => (out > 0.86 ? 0.66 : out < 0.3 ? 0.6 : 0.46));
  }
  // the box that the kitten is in: open, with its flaps hanging out
  const { x0, x1, y, z0, z1 } = b;
  /** Is a point of its front part of the fish that's printed on it? */
  const printed = (f, g) => ICONS.fish[Math.floor((0.72 - g) * 17)]?.[Math.floor((f - 0.56) * 24)] === 'X';
  /** Its cardboard. */
  const card = (face, x, h) =>
    (face === 'front' ? 0.62 : face === 'right' ? 0.44 : 0.7) +
    (face === 'front' && Math.abs(x - (x0 + x1) / 2) < 0.045 ? 0.2 : 0) -
    (h < 0.07 ? 0.18 : 0) -
    (face === 'front' && printed((x - x0) / (x1 - x0), h / y) ? 0.36 : 0) +
    (noise(x * 9, h * 14, 35) - 0.5) * 0.16;
  boxed(s, v, lit, [x0, x1], [0, y], [z0, z0 + 0.03], CARD, card);
  boxed(s, v, lit, [x0, x0 + 0.03], [0, y], [z0, z1], CARD, () => 0.3);
  boxed(s, v, lit, [x1 - 0.03, x1], [0, y], [z0, z1], CARD, card);
  boxed(s, v, lit, [x0, x1], [0, y], [z1 - 0.03, z1], CARD, () => 0.22);
  panel(s, v, [x0, y - 0.15, z0 - 0.14], [x1 - x0, 0, 0], [0, 0.15, 0.13], LAND, (f, g, i, j) =>
    lit(CARD, 0.86, [x0, y, z0], 'front', i, j, 0.5)
  );
  panel(s, v, [x1, y, z0], [0, 0, z1 - z0], [0.17, -0.12, 0], LAND, (f, g, i, j) =>
    lit(CARD, 0.78, [x1, y, z0], 'right', i, j, 0.5)
  );
  // crates by the door, pots with something green in them, and milk bottles on the step
  const { door } = spotsOf(v);
  for (const [x, y0, z, q] of [
    [v.right - 0.62, 0, 8.7, 0.56],
    [v.right - 0.58, 0.4, 8.75, 0.52],
    [v.left + 0.1, 0, 9.7, 0.6],
  ])
    boxed(s, v, lit, [x, x + q], [y0, y0 + 0.4], [z, z + 0.56], WOOD, (face, x2, h) =>
      ((h - y0) / 0.135) % 1 < 0.24 ? 0.08 : face === 'top' ? 0.66 : 0.56
    );
  for (const n of [0, 1, 2])
    drum(s, v, lit, v.right - 0.45 + n * 0.14, door.z0 - 0.1, 0.05, 0.17, 0.42, PLASTER, () => 0.95);
  for (const [x, z, q] of [
    [v.left + 0.24, 11, 0.5],
    [v.right - 0.24, 14.2, 0.55],
    [v.left + 0.24, 15.5, 0.5],
  ]) {
    drum(s, v, lit, x, z, 0.19, 0, 0.3, BRICK, () => 0.72);
    leaves(s, v, lit, x, 0.3 + q * 0.6, z, q * 0.75, 40 + z);
  }
}
/** Paint a small bush round (x, y, z), q metres big: ragged leaves. */
function leaves(s, v, lit, x, y, z, q, own) {
  const one = v.far / z;
  const [i0, j0, r] = [v.sx(x, z), v.sy(y, z), q * one];
  for (let j = Math.floor(j0 - r); j <= j0 + r; j++)
    for (let i = Math.floor(i0 - r); i <= i0 + r; i++) {
      const [a, b] = [(i - i0) / r, (j - j0) / (r * 0.9)];
      if (Math.hypot(a, b) + (noise(i / 1.8, j / 1.6, own) - 0.5) * 0.9 > 0.8) continue;
      const tone = 0.48 - b * 0.34 + (noise(i / 1.7, j / 1.4, own + 5) - 0.5) * 0.6;
      s.put(i, j, z - 0.2, LAND, ...lit(LEAF, tone, [x + a * q, y - b * q, z - 0.3], 'front', i, j, 0.6));
    }
}

/** Paint what stands on the lower roofs, against the sky: a tank of water, an aerial, chimneys. */
function roofs(s, v, lit) {
  const [x, z, y] = [v.left - 1.3, 15, LOW_LEFT.top];
  for (const [dx, dz] of [
    [-0.6, -0.5],
    [0.6, -0.5],
    [-0.6, 0.5],
    [0.6, 0.5],
  ])
    bar(s, v, lit, [x + dx, x + dx], [y - 1, y + 1.1], [z + dz, z + dz], 0.3);
  drum(s, v, lit, x, z, 0.95, y + 1, y + 2.5, WOOD, (u, h) =>
    Math.abs(((h - y) * 1.9) % 1) < 0.14 ? 0.24 : ((u * 5 + 9) % 1 < 0.16 ? 0.3 : 0.5) - u * 0.14
  );
  // its roof: a cone
  for (let n = 0; n < 1; n += 0.02)
    for (const u of [-1, 1]) {
      const [i0, i1] = [v.sx(x, z), v.sx(x + u * (1 - n) * 1.1, z)].map(Math.round);
      const j = Math.round(v.sy(y + 2.5 + n * 0.75, z));
      for (let i = Math.min(i0, i1); i <= Math.max(i0, i1); i++)
        s.put(i, j, z - 1, LAND, ...lit(IRON, u < 0 ? 0.6 : 0.4, [x, y + 3, z], 'front', i, j, 0.4));
    }
  const chimney = { x: v.right + 0.5, z: 16, y: LOW_RIGHT.top };
  boxed(
    s,
    v,
    lit,
    [chimney.x, chimney.x + 0.8],
    [chimney.y - 1, chimney.y + 1.3],
    [chimney.z, chimney.z + 0.8],
    BRICK,
    (f, x2, h, z2) => MADE.bricks(x2 + z2, h, 9, 33) + 0.1
  );
  for (const d of [0.12, 0.46])
    boxed(
      s,
      v,
      lit,
      [chimney.x + d, chimney.x + d + 0.22],
      [chimney.y + 1.3, chimney.y + 1.75],
      [chimney.z + 0.2, chimney.z + 0.42],
      BRICK,
      () => 0.6
    );
  const aerial = [v.right + 0.35, LOW_RIGHT.top, 12];
  bar(s, v, lit, [aerial[0], aerial[0]], [aerial[1] - 0.3, aerial[1] + 2.3], [12, 12], 0.5);
  for (const [h, half] of [
    [2.2, 0.55],
    [1.9, 0.4],
    [1.6, 0.55],
  ])
    bar(s, v, lit, [aerial[0] - half, aerial[0] + half], [aerial[1] + h, aerial[1] + h], [12, 12], 0.5);
}

// ---------------- all of it ----------------

/** Paint the two sides of the alley. */
function sides(s, v, lit) {
  const { left, right } = v;
  const { landings, cooler: cool, door } = spotsOf(v);
  wall(s, v, lit, left, [0.5, NEAR_LEFT.z], NEAR_LEFT.top, BRICK, 'bricks', 41);
  wall(s, v, lit, left, [NEAR_LEFT.z, LOW_LEFT.z], LOW_LEFT.top, PLASTER, 'plaster', 42);
  wall(s, v, lit, right, [0.5, NEAR_RIGHT.z], NEAR_RIGHT.top, PLASTER, 'plaster', 43);
  wall(s, v, lit, right, [NEAR_RIGHT.z, LOW_RIGHT.z], LOW_RIGHT.top, BRICK, 'bricks', 44);
  // their windows
  for (const [x, z, y, kind, wide, tall] of [
    [left, 2.5, 3.9, 'plant', 1.3, 1.6],
    [left, 4.5, 3.9, 'late'],
    [left, 4.5, 6.9, 'lit'],
    [left, 9.1, 3.6, 'cat', 1.5, 1.6],
    [left, 9.1, 6.65, 'late', 1.5, 1.6],
    [left, 6.9, 1.9, 'lit', 1.2, 1.3],
    [left, 6.9, 6.9, 'blind', 1.1, 1.6],
    [left, 13.1, 3.2, 'lit', 1.2, 1.3],
    [left, 16, 3.2, 'late', 1.2, 1.3],
    [right, 2.4, 3.9, 'lit', 1.3, 1.6],
    [right, 5, 3.6, 'blind', 1.2, 1.6],
    [right, 5, 5.9, 'late', 1.2, 1.5],
    [right, 7.6, 5.4, 'lit', 1.1, 1.6],
    [right, 11.2, 2.85, 'late', 1, 0.9],
    [right, 14.6, 1.35, 'lit', 1.3, 1.3],
    [right, 16.9, 1.35, 'dark', 1.2, 1.3],
  ])
    pane(s, v, lit, x, z, y, kind, wide, tall);
  landing(s, v, lit, landings[0], landings[1].y);
  landing(s, v, lit, landings[1], 0);
  // the ladder that hangs from the lower one
  for (let y = 1.9; y < 3.1; y += 0.24) bar(s, v, lit, [left + 0.5, left + 0.9], [y, y], [8.5, 8.5], 0.5);
  for (const x of [left + 0.5, left + 0.9]) bar(s, v, lit, [x, x], [1.8, 3.15], [8.5, 8.5], 0.6);
  // paint and posters
  sprayed(s, v, left, 3.3, 1.75, 2.1, 'bones', TEAL);
  sprayed(s, v, right, 3.25, 1.75, 1.3, 'paw', PINK);
  for (const [x, z, y, icon, tone] of [
    [right, 5.2, 1.35, 'bones', 0.78],
    [right, 8.5, 1.3, 'paw', 0.7],
    [left, 5.95, 1.5, 'paw', 0.66],
  ])
    poster(s, v, lit, x, z, y, icon, tone);
  cooler(s, v, lit, cool);
  pipe(s, v, lit, left, 11.7, 0.2, NEAR_LEFT.top);
  pipe(s, v, lit, left, 5.75, 0.1, NEAR_LEFT.top, IRON);
  pipe(s, v, lit, right, 10.1, 0.2, NEAR_RIGHT.top, IRON);
  pipe(s, v, lit, right, 6.6, 0.1, NEAR_RIGHT.top);
  // a garage's shutter further on, on the left
  panel(s, v, [left + 0.03, 0, 14.2], [0, 0, 3], [0, 2.5, 0], LAND, (f, g, i, j, z) =>
    lit(PLASTER, (g * 13) % 1 < 0.35 ? 0.3 : 0.56, [left, g * 2.5, z], 'right', i, j, 0.5)
  );
  backDoor(s, v, lit, door);
}

/**
 * Alleycat's pictures, w by h dots, each { w, h, dots }: the scene in each of its LIGHTS, its map, what the wet ground
 * mirrors, and the clouds. (over: see alleyView)
 */
export function alleyPictures(w, h, over) {
  const v = alleyView(w, h, over);
  const s = plate(w, h, LIGHTS.length);
  s.v = v;
  const lit = lighting(v);
  city(s, v);
  ground(s, v, lit);
  shop(s, v, lit);
  sides(s, v, lit);
  roofs(s, v, lit);
  clutter(s, v, lit);
  const lines = linesOf(v);
  for (const line of Object.values(lines)) cable(s, ...line);
  // (one that never hangs in front of the cat that walks along its line: above it, or behind and below)
  if (v.wide) cable(s, [v.left, 7.9, 9], [v.right, 6.9, 5.5], 0.5);
  else cable(s, [v.left, 7.4, 9], [v.right, 6.9, 8.2], 0.35);
  cable(s, [v.left, 4.9, 16], [v.right, 4, 13.5], 0.25);
  const [pink, green] = signsOf(v);
  neonSign(s, v, lit, pink, PINK, 1);
  neonSign(s, v, lit, green, TEAL, 2);
  roofCat(s, v, lit);
  const map = s.pictures.at(-1);
  return [...s.pictures, mirrored(s, v, map.dots), drifting(Math.max(v.line, 64))];
}
