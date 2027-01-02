// Silk Yard's scene, painted dot by dot: lengths of fresh-dyed silk hang up to dry in a dyer's yard, with the low sun behind
// them. Each dot of the silk is worked out from the way the cloth leans there: light that comes through at a slant goes through more
// of the dye, so a fold is dark and deep in colour on its steep sides, and bright where it's flat.
//
// So that it moves, each length is painted a number of times as the wind goes through it (PHASES), and js/backgrounds-silk-yard.js
// lets them run into each other. Unlike the scenes in pixel art its dots are fine: about one to a px.
//
// This is done in a worker (js/painting.js), so nothing here may use the page.
import { chance, clamp, cloudy, colours, dice, eased, mix, noise, viewer } from './pixel-paint.js';

// ---------------- the place ----------------
/** How the yard is seen on a picture w by h dots: in metres, as in js/pixel-paint.js. over: what's different, for a look from another spot. */
export function yardView(w, h, over) {
  const wide = w > h;
  return viewer({
    w,
    h,
    wide,
    far: h * (wide ? 0.95 : 0.75),
    line: h * (wide ? 0.55 : 0.56),
    mid: w / 2,
    eye: { x: 0, y: 1.6 },
    ...over,
  });
}
/** Where the sun is in a view: [column, row]. */
export const sunIn = (v) =>
  v.wide ? [v.w * 0.55, v.line - v.h * 0.075] : [v.w * 0.745, v.line - v.h * 0.07];

// How much of each colour of light a dye takes out of it: red, green, blue.
const DYES = {
  fuchsia: [0.3, 2.35, 0.72],
  magenta: [0.62, 2.9, 0.6],
  rose: [0.16, 1.55, 0.72],
  violet: [1.25, 2.5, 0.42],
  saffron: [0.06, 0.62, 2.7],
  coral: [0.1, 1.25, 1.3],
};
// The lengths of silk in a wide window and in an upright one, from the far ones to the near ones: x, the middle; z, how far off; wide; top and hem, how high up
// it goes and how far over the ground it ends (all in metres); dye; folds, about how many it has; thick; seed, for folds of its own; and shades: do we see the
// shadows on it of those behind it?
const WIDE = [
  { x: -4.7, z: 8.8, wide: 1.9, top: 4.3, hem: 0.5, dye: 'saffron', folds: 3.4, thick: 0.9, seed: 3 },
  { x: -2.9, z: 8.6, wide: 1.5, top: 4.3, hem: 0.62, dye: 'rose', folds: 2.7, thick: 1, seed: 9 },
  { x: 3, z: 8.6, wide: 1.7, top: 4.3, hem: 0.45, dye: 'violet', folds: 3, thick: 0.7, seed: 12 },
  { x: 5.1, z: 8.8, wide: 1.8, top: 4.3, hem: 0.55, dye: 'saffron', folds: 3.3, thick: 1, seed: 5 },
  { x: -1.28, z: 5.6, wide: 2, top: 4.16, hem: 0.34, dye: 'fuchsia', folds: 3.1, thick: 1, seed: 1, shades: true }, // prettier-ignore
  { x: 2.15, z: 5.5, wide: 2, top: 4.16, hem: 0.36, dye: 'magenta', folds: 3.3, thick: 0.8, seed: 8, shades: true }, // prettier-ignore
  { x: -2.75, z: 3.3, wide: 2.1, top: 4.6, hem: 0.3, dye: 'magenta', folds: 4, thick: 0.95, seed: 15 },
  { x: 2.85, z: 3.3, wide: 2, top: 4.6, hem: 0.3, dye: 'fuchsia', folds: 4, thick: 1.05, seed: 4 },
];
const UPRIGHT = [
  { x: -3.3, z: 8.2, wide: 1.6, top: 4.3, hem: 0.5, dye: 'saffron', folds: 3, thick: 1, seed: 5 },
  { x: -1.9, z: 8, wide: 1.5, top: 4.3, hem: 0.5, dye: 'violet', folds: 2.8, thick: 0.8, seed: 9 },
  { x: 2.45, z: 7.6, wide: 1.5, top: 4.3, hem: 0.5, dye: 'saffron', folds: 3, thick: 0.9, seed: 3 },
  { x: -2.3, z: 3.7, wide: 1.5, top: 4.6, hem: 0.32, dye: 'magenta', folds: 3.2, thick: 1.1, seed: 15 }, // (seen on a tablet)
  { x: 1.55, z: 3.6, wide: 1.5, top: 4.6, hem: 0.3, dye: 'magenta', folds: 3.2, thick: 0.9, seed: 4, shades: true }, // prettier-ignore
  { x: -0.47, z: 3, wide: 1.06, top: 4.6, hem: 0.27, dye: 'fuchsia', folds: 2.8, thick: 1, seed: 1, shades: true }, // prettier-ignore
];
/** The lengths of silk in a view (see above): those that can be seen. (v.silk: others, for a look at the yard without them.) */
export const sheetsIn = (v) =>
  (v.silk ?? (v.wide ? WIDE : UPRIGHT)).filter(
    ({ x, z, wide }) => v.sx(x + wide / 2, z) > 3 && v.sx(x - wide / 2, z) < v.w - 3
  );

// ---------------- the silk ----------------
export const PHASES = 10; // in how many pictures the wind goes through a length of silk, before it begins again
export const TAU = Math.PI * 2;
const TABLE = 65536;
const SINES = Float32Array.from({ length: TABLE }, (_, n) => Math.sin((n / TABLE) * TAU));
/** The sine of x full turns. (Out of a table: the silk takes millions of them.) */
const wave = (x) => SINES[((x + 64) * TABLE) & 65535];
/** How bright a dot is on the screen, for how much light there is: bright light is pressed together. */
const TONES = Uint8ClampedArray.from(
  { length: 1024 },
  (_, n) => 255 * (1 - Math.exp((-n / 256) * 1.5)) ** 0.76
);
const SUNLIGHT = [1.3, 0.94, 0.72];
const SHADE = [0.085, 0.03, 0.115]; // what light there is on our side of the cloth

/**
 * The folds of a length of silk at a moment (0 to 1): how far its dots stand out, in columns i0 to i1 (of the w that it has) and all h rows, with one more
 * on all sides.
 */
function foldsOf(w, h, i0, i1, { folds, seed }, moment, out) {
  const r = dice(seed * 7919);
  const own = Array.from({ length: 12 }, r);
  const cell = w / folds;
  const W = i1 - i0 + 3;
  const turn = wave(moment); // (so much of each of the folds' own little waves)
  for (let j = 0; j < h + 2; j++) {
    const v = (j - 1) / h;
    const down = clamp(v);
    const grow = (0.3 + 0.7 * down ** 0.55) * cell * 0.15;
    // (how far the folds lean aside at this height)
    const aside =
      (0.3 * wave(0.62 * v - moment + own[0]) + 0.17 * wave(1.35 * v + moment + own[1])) * down ** 0.8 +
      0.25 * wave(v * 0.33 + own[2]);
    const fine =
      0.7 * wave(0.9 * v - moment + own[3]) * v + own[4] + 0.35 * wave(v * 0.8 + own[7]) + turn * 0.03;
    const second = 0.18 + v * 0.27;
    const swing = w * 0.05 * clamp(v * 1.3);
    const [a, b, c] = [own[5] + v * 0.22, v * 0.48 + own[9], own[8] + moment - v * 0.95];
    for (let i = 0, k = j * W; i < W; i++, k++) {
      const u = (i + i0 - 1) / w;
      const p = u * folds + aside + 0.25 * wave(u * 1.43 + a);
      const pleat = wave(p) + 0.32 * wave(2 * p + second) + 0.12 * wave(3 * p + own[6]);
      const small = wave(u * folds * 2.37 + fine) * (0.5 + 0.5 * wave(u * 1.1 + b));
      out[k] = grow * (pleat + 0.24 * small) + swing * wave(u * 0.7 + c);
    }
  }
  return W;
}

/**
 * How a length of silk is painted: its size in dots (w, h), how much of it is in the window (columns i0 to i1), how much `room` there is round it for its
 * edges to move in, and where its picture's first dot goes, [x, y]. lean: how far to the side of it the sun is (-1 to 1); gx and gy: how bright that is behind
 * each of its columns and rows (the two multiplied).
 */
export function silkIn(v, sheet) {
  const one = v.far / sheet.z;
  const [w, h] = [Math.round(sheet.wide * one), Math.round((sheet.top - sheet.hem) * one)];
  const room = Math.ceil(one * 0.07);
  const [x0, y] = [Math.round(v.sx(sheet.x, sheet.z) - w / 2), Math.round(v.sy(sheet.top, sheet.z))];
  const i0 = Math.max(-room, -x0 - 2 - room);
  const i1 = Math.min(w + room, v.w - x0 + 2 + room);
  const [sx, sy] = sunIn(v);
  /** How bright the sun still is so many dots away from it. */
  const glow = (d) => Math.exp(-3.2 * (d / v.h) ** 2);
  return {
    w,
    h,
    room,
    i0,
    i1,
    x: x0 + i0,
    y,
    lean: clamp(((sx - x0 - w / 2) / v.h) * 1.6, -1, 1),
    gx: Float32Array.from({ length: i1 - i0 }, (_, i) => glow(x0 + i0 + i - sx)),
    gy: Float32Array.from({ length: h + room }, (_, j) => 1.15 * glow(y + j - sy)),
  };
}

const DEEP = new Float32Array(3e6); // (where the folds are worked out)
/** Paint a length of silk at a moment in the wind (0 to 1), as a picture of its own. plan: see silkIn. */
export function silk(sheet, plan, moment) {
  const { w, h, room, i0, i1, lean, gx, gy } = plan;
  const z = DEEP;
  const W = foldsOf(w, h, i0, i1, sheet, moment, z);
  const dye = DYES[sheet.dye];
  const size = Math.hypot(lean * 0.55, 0.22, 1);
  const [lx, ly, lz] = [(lean * 0.55) / size, -0.22 / size, 1 / size];
  // what comes through for each way the cloth can lean (from across the light to square to it)
  const through = new Float32Array(257 * 3);
  for (let n = 0; n <= 256; n++) {
    const e = n / 256;
    for (let c = 0; c < 3; c++)
      through[n * 3 + c] = e ** 1.4 * SUNLIGHT[c] * Math.exp((-dye[c] * sheet.thick) / Math.max(0.2, e));
  }
  const across = i1 - i0;
  const dots = new Uint8ClampedArray(across * (h + room) * 4);
  const own = sheet.seed * 0.37;
  // (threads that are a bit thicker than others)
  const r = dice(sheet.seed * 31);
  const threads = Float32Array.from({ length: across }, () => 0.96 + r() * 0.08);
  const last = h * W;
  for (let j = 0; j < h + room; j++) {
    const v = j / h;
    const row = (Math.min(j, h - 1) + 1) * W + 1;
    // its edges swing out and in
    const way = clamp(v) ** 1.2 * room * 0.8;
    const left = way * wave(0.7 * v - moment + own);
    const right = w + way * wave(0.7 * v - moment + own + 0.13);
    const wide = w / (right - left);
    const thread = 0.98 + r() * 0.04;
    const light = gy[j] * thread;
    const dim = 0.36 * thread;
    const top = v < 0.03 ? 0.45 + (v / 0.03) * 0.55 : 1; // (it goes over its pole there)
    const from = Math.max(i0, Math.floor(left));
    for (let i = from; i < Math.min(i1, right + 1); i++) {
      // the place in the cloth that's here, between two of its dots
      const u = (i + 0.5 - left) * wide - 0.5;
      const col = Math.min(i1 - 1, Math.max(i0, Math.floor(u)));
      const t = u - col;
      const k = row + col - i0;
      // (where the cloth ends: lower where a fold comes towards us)
      const over = h - room * 0.5 + z[last + col - i0 + 1] * 0.34 - j;
      const there = Math.min(1, over + 1, i + 1 - left, right - i);
      if (there <= 0) continue;
      const zx = ((z[k + 1] - z[k - 1]) * (1 - t) + (z[k + 2] - z[k]) * t) * 0.5;
      const zy = ((z[k + W] - z[k - W]) * (1 - t) + (z[k + W + 1] - z[k - W + 1]) * t) * 0.5;
      const bend = (z[k + 1] + z[k - 1] - 2 * z[k]) * (1 - t) + (z[k + 2] + z[k] - 2 * z[k + 1]) * t;
      const long = 1 / Math.sqrt(zx * zx + zy * zy + 1);
      const e = Math.abs((lz - zx * lx - zy * ly) * long);
      const round = bend > 0 ? 1 + Math.min(0.3, bend * 9) : 1 - Math.min(0.4, -bend * 14);
      const side = i - left < right - i ? i - left : right - i;
      const hemmed = side < 2.5 || over < room * 0.5 ? 0.72 : 1; // (its edges are turned over: twice as thick)
      const strong = (dim + light * gx[i - i0]) * round * hemmed * threads[i - i0] * top;
      // the sheen on our side of it
      const shine = (zy * 0.35 - zx * 0.25 + 0.9) * long;
      const s4 = shine * shine * shine * shine;
      const s16 = s4 * s4 * s4 * s4;
      const gloss = shine > 0 ? s16 * s16 * s4 * 0.12 : 0;
      const n = ((e < 1 ? e * 256 : 256) | 0) * 3;
      const at = (j * across + i - i0) * 4;
      dots[at] = TONES[Math.min(1023, (strong * through[n] + SHADE[0] + gloss) * 256) | 0];
      dots[at + 1] = TONES[Math.min(1023, (strong * through[n + 1] + SHADE[1] + gloss * 0.6) * 256) | 0];
      dots[at + 2] = TONES[Math.min(1023, (strong * through[n + 2] + SHADE[2] + gloss * 0.9) * 256) | 0];
      dots[at + 3] = there * 255;
    }
  }
  return { w: across, h: h + room, dots };
}

// ---------------- the yard ----------------
const WALL = 14; // metres: how far off the arcade at the yard's far end is
const ARCH = { every: 3.3, half: 1.08, spring: 2.15 }; // its arches: one in every so many metres, half as wide as that, and how high up they begin to curve
// What's seen, from dark to light or from high to low:
const SKY = colours('#34103f #4a1650 #6e2163 #9c3172 #cf4f78 #f27c6e #ffab6a #ffd28a');
const PLASTER = colours('#2c0f33 #47183f #672650 #8a3960 #b25a70 #dc8a7c #ffc592');
const STONE = colours('#341338 #4c1c47 #6a2a55 #8c4063 #b86a72 #eaa67e #ffdba0');
const GARDEN = colours('#8e2f64 #c94c6a #f58264 #ffb765 #ffe09a #fff4cf');
/** A colour from a list, v from 0 to 1, run together smoothly. */
function tint(list, v) {
  const at = clamp(v) * (list.length - 1);
  const n = Math.min(list.length - 2, Math.floor(at));
  return mix(list[n], list[n + 1], at - n);
}
/** How far a point of the arcade (x from an arch's middle, y up) is from the edge of the opening there, in metres: under 0, it's in it. */
function opening(x, y) {
  const a = Math.abs(x);
  if (y < ARCH.spring) return Math.max(a - ARCH.half, -y);
  // (it ends in a point, and its edge goes in and out in nine scallops)
  const turn = Math.atan2(y - ARCH.spring, a);
  const up = Math.sin(turn);
  const scallop = Math.abs(Math.sin(turn * 4.5 + Math.PI / 4.6)) ** 0.8;
  return Math.hypot(a, y - ARCH.spring) - ARCH.half * (0.9 + 0.13 * scallop + 0.3 * up ** 9);
}

/**
 * Paint the yard behind the silk: the arcade at its far end with the sun low in one of its arches, the sky over it, and its floor of stone, which has the
 * sunlight on it, and the silk's colours.
 */
function yard(v) {
  const { w, h, far, line, mid, eye } = v;
  const dots = new Uint8ClampedArray(w * h * 4);
  const [sx, sy] = sunIn(v);
  const q = WALL / far; // metres to a dot, on the arcade
  const sunX = (sx - mid) * q; // (one of its arches stands right before the sun)
  const [aside, up] = [(sx - mid) / far, (line - sy) / far]; // which way the sun is
  /** Which arch a point is nearest to, and how far it is from the middle of that. */
  const local = (x) => ((((x - sunX) / ARCH.every + 0.5) % 1) + 1) % 1 * ARCH.every - ARCH.every / 2; // prettier-ignore
  const sheets = sheetsIn(v);
  for (let j = 0, k = 0; j < h; j++)
    for (let i = 0; i < w; i++, k += 4) {
      const [a, b] = [(i + 0.5 - sx) / h, (j + 0.5 - sy) / h];
      const d2 = a * a + b * b;
      const halo = Math.exp(-d2 * 26) * 0.62 + Math.exp(-d2 * 4) * 0.34;
      let c;
      const y = eye.y - (j + 0.5 - line) * q;
      if (y > 0) {
        const x = (i + 0.5 - mid) * q;
        const lx = local(x);
        // (its top: a row of rounded battlements)
        const tooth = Math.abs((((x * 1.35 + 50) % 1) - 0.5) / 1.35);
        const top = 4.86 + (tooth < 0.25 ? 0.16 + 0.3 * Math.sqrt(1 - (tooth / 0.25) ** 2) : 0);
        // the sky, over it
        const high = clamp((line - j) / line);
        const cloud =
          clamp(cloudy(i / (h * 0.2) + 3, j / (h * 0.022), 5) - 0.5) * 2.4 * clamp(1.25 - high * 1.2);
        const above = mix(tint(SKY, 0.94 - high * 0.94 + cloud * 0.12 - Math.abs(a) * 0.14), [255, 190, 140], cloud * 0.4 * clamp(1 - Math.abs(a))); // prettier-ignore
        const over = clamp(0.5 + (y - top) / q);
        c = above;
        if (over < 1) {
          // the arcade: in the shade, but for the light that comes round the edges of its openings
          const d = opening(lx, y);
          const own = (cloudy(x * 1.7, y * 1.7, 8) - 0.5) * 0.12;
          let light = 0.24 + own + 0.1 * clamp(y / 5) + 0.34 * Math.exp(-Math.max(0, d) / 0.22);
          // (a band round each arch, a ledge over them, and a row of small lights in the wall)
          const band = Math.min(Math.abs(d - 0.2), Math.abs(d - 0.3));
          light += 0.13 * clamp(1 - band / 0.035) * (d > 0.05 ? 1 : 0);
          const ledge = y - 4.12;
          if (ledge > 0 && ledge < 0.3)
            light += ledge < 0.06 ? -0.14 : ledge > 0.22 ? 0.16 : 0.05 * ((x * 4 + 90) % 1 > 0.5 ? 1 : -1);
          const pane = Math.max(
            Math.abs((((x * 2.1 + 70) % 1) - 0.5) / 2.1) - 0.11,
            Math.abs(y - 4.62) - 0.12
          );
          light += 0.34 * clamp(0.5 - pane / q) * (0.5 + halo);
          const wall = tint(PLASTER, light);
          const open = clamp(0.5 - d / q);
          const hedge = 0.7 + 0.3 * noise(x * 1.9, 3, 4) + 0.1 * noise(x * 7, 5, 4);
          const beyond = tint(GARDEN, 0.26 + 0.2 * clamp(1 - y / 3.6) + halo * 0.72 - 0.24 * clamp(0.5 - (y - hedge) / q)); // prettier-ignore
          c = mix(mix(wall, beyond, open), above, over);
        }
      } else {
        // the floor: slabs of stone, smooth enough to shine
        const z = (eye.y * far) / (j + 0.5 - line);
        const x = ((i + 0.5 - mid) / far) * z;
        const one = far / z;
        const flat = (one * eye.y) / z; // dots to a metre, ahead
        const row = Math.floor(z / 0.9);
        const [f, g] = [(x / 1.2 + (row % 2) * 0.5 + 60) % 1, (z / 0.9) % 1];
        const joint = Math.min(1, clamp(1.1 - Math.min(f, 1 - f) * 1.2 * one) + clamp(1.1 - Math.min(g, 1 - g) * 0.9 * flat)) * clamp(flat / 14); // prettier-ignore
        const own = (chance(Math.floor(x / 1.2 + (row % 2) * 0.5 + 60), row, 3) - 0.5) * 0.09 + (cloudy(x * 1.3, z * 1.3, 11) - 0.5) * 0.14; // prettier-ignore
        // the sun comes in through the arches, in long bands
        const on = WALL - z;
        const beam = clamp(
          0.5 - opening(local(x + on * aside), Math.max(0.01, on * up)) / (0.05 + on * 0.028)
        );
        const shine = Math.exp(-((a * (1.6 + b * 1.2)) ** 2) * 30) * Math.exp(-b * 2.4); // (and it's mirrored, towards us)
        let light = 0.2 + own - joint * 0.16 + beam * (0.3 + 0.12 * clamp(1 - z / 14)) + shine * 0.3;
        // each length of silk takes some of it away, and gives it a colour of its own
        let [cr, cg, cb] = [0, 0, 0];
        for (const { x: mx, z: mz, wide, dye } of sheets) {
          const ahead = (mz - z) / 2.2;
          if (ahead < -0.25 || ahead > 1) continue;
          const within = clamp((wide / 2 + 0.14 - Math.abs(x - mx + (mz - z) * aside * 0.5)) / 0.3);
          const pool = within * eased(clamp(ahead * 4 + 1)) * (1 - ahead) ** 0.8 * 0.8;
          if (pool <= 0) continue;
          light -= pool * 0.1;
          const t = DYES[dye];
          cr += pool * Math.exp(-t[0] * 0.8);
          cg += pool * Math.exp(-t[1] * 0.8);
          cb += pool * Math.exp(-t[2] * 0.8);
        }
        c = tint(STONE, light);
        c = [c[0] + cr * 74, c[1] + cg * 60, c[2] + cb * 74];
      }
      // the sun itself, and the light that hangs round it
      const disc = clamp((0.034 - Math.sqrt(d2)) * h * 0.5);
      const near = 1 - clamp(halo) * 0.5;
      dots[k] = 255 - (255 - c[0]) * near * (1 - disc) * (1 - halo * 0.3);
      dots[k + 1] = Math.max(c[1], c[1] * near + halo * 102) * (1 - disc) + 250 * disc;
      dots[k + 2] = Math.max(c[2], c[2] * near + halo * 58) * (1 - disc) + 226 * disc;
      dots[k + 3] = 255;
    }
  return { w, h, dots };
}

// ---------------- what stands in it ----------------
/** A canvas w by h dots, wherever this runs: one without a page in a worker, an ordinary one on the page. */
const paper = (w, h) =>
  typeof document === 'undefined'
    ? new OffscreenCanvas(w, h)
    : Object.assign(document.createElement('canvas'), { width: w, height: h });
/**
 * Something drawn by itself, as dots: draw(ctx) draws it in the scene's own places, of which the box from (x0, y0) to (x1, y1) is kept, as far as it's in
 * the picture. Gives { w, h, dots, x, y }: x and y say where it goes.
 */
function drawn(v, [x0, y0, x1, y1], draw) {
  const [x, y] = [Math.max(0, Math.floor(x0)), Math.max(0, Math.floor(y0))];
  const w = Math.max(1, Math.min(v.w, Math.ceil(x1)) - x);
  const h = Math.max(1, Math.min(v.h, Math.ceil(y1)) - y);
  const ctx = paper(w, h).getContext('2d', { willReadFrequently: true });
  ctx.translate(-x, -y);
  ctx.lineCap = ctx.lineJoin = 'round';
  draw(ctx);
  return { w, h, dots: ctx.getImageData(0, 0, w, h).data, x, y };
}
/** A gradient from (x0, y0) to (x1, y1): its colours, evenly spread, or [how far along, colour] each. */
function run(ctx, x0, y0, x1, y1, list) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  list.forEach((c, n) =>
    Array.isArray(c) ? g.addColorStop(...c) : g.addColorStop(n / (list.length - 1), c)
  );
  return g;
}
/** A round one: from its middle (x, y) out to q dots. */
function rounded(ctx, x, y, q, list) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, q);
  list.forEach((c, n) =>
    Array.isArray(c) ? g.addColorStop(...c) : g.addColorStop(n / (list.length - 1), c)
  );
  return g;
}
/** Draw a marigold, its middle at (x, y), q dots across (half). r: random numbers. */
function marigold(ctx, r, x, y, q) {
  const warm = r() * 0.5;
  ctx.fillStyle = rounded(ctx, x - q * 0.2, y - q * 0.3, q * 1.25, ['#c4481c', warm > 0.25 ? '#f47a1c' : '#ffa01f', '#ffce5a']); // prettier-ignore
  ctx.beginPath();
  const petals = Math.max(7, Math.round(q * 1.3));
  for (let n = 0; n <= petals * 2; n++) {
    const a = (n / (petals * 2)) * TAU + warm;
    const d = q * (n % 2 ? 0.84 : 1);
    ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
  }
  ctx.fill();
  if (q < 4) return;
  // (rings of petals in it, each with a dark side)
  ctx.lineWidth = Math.max(0.6, q * 0.09);
  for (const [d, c] of [
    [0.72, 'rgba(150, 40, 20, 0.4)'],
    [0.46, 'rgba(140, 34, 20, 0.5)'],
    [0.62, 'rgba(255, 224, 130, 0.5)'],
    [0.34, 'rgba(255, 214, 120, 0.45)'],
  ]) {
    // prettier-ignore
    ctx.strokeStyle = c;
    ctx.beginPath();
    for (let n = 0; n < 9; n++) {
      const a = (n / 9) * TAU + d * 9;
      ctx.moveTo(x + Math.cos(a - 0.3) * q * d, y + Math.sin(a - 0.3) * q * d);
      ctx.quadraticCurveTo(x + Math.cos(a) * q * (d + 0.16), y + Math.sin(a) * q * (d + 0.16), x + Math.cos(a + 0.3) * q * d, y + Math.sin(a + 0.3) * q * d); // prettier-ignore
    }
    ctx.stroke();
  }
}
/** Draw a string of marigolds that hangs from one point to another ([x, y] each), `sag` dots deep, each q across (half). */
function garland(ctx, r, [x0, y0], [x1, y1], sag, q) {
  const many = Math.ceil((Math.hypot(x1 - x0, y1 - y0) + (sag * sag * 2.67) / Math.max(1, Math.abs(x1 - x0))) / (q * 1.55)); // prettier-ignore
  for (let n = 0; n <= many; n++) {
    const t = n / many;
    marigold(ctx, r, x0 + (x1 - x0) * t + (r() - 0.5) * q * 0.3, y0 + (y1 - y0) * t + sag * 4 * t * (1 - t) + (r() - 0.5) * q * 0.3, q * (0.9 + r() * 0.2)); // prettier-ignore
  }
}
/** Draw a bamboo pole from x0 to x1, its middle at y, q dots thick (half). */
function bamboo(ctx, x0, x1, y, q, every) {
  ctx.fillStyle = run(ctx, 0, y - q, 0, y + q, ['#ffcf92', '#c47a5c', '#7c3d50', '#4a1f3e']);
  ctx.fillRect(x0, y - q, x1 - x0, q * 2);
  for (let x = x0 + every * 0.4; x < x1; x += every) {
    ctx.fillStyle = run(ctx, 0, y - q * 1.15, 0, y + q * 1.15, ['#ffdca6', '#d08a64', '#8a4655', '#56254a']);
    ctx.fillRect(x - q * 0.32, y - q * 1.16, q * 0.64, q * 2.32);
    ctx.fillStyle = 'rgba(50, 14, 44, 0.5)';
    ctx.fillRect(x + q * 0.32, y - q, Math.max(0.7, q * 0.14), q * 2);
  }
}

// How high up the pole of the middle row of silk is, and how far off.
export const MIDDLE = { y: 4.17, wide: 5.55, upright: 4.2 };
/** The low pole that skeins of silk hang from, and the cats walk along, in a view: { y, z (metres), from, to (x) }. */
export const railIn = (v) =>
  v.wide ? { y: 1.42, z: 6.9, from: -4.6, to: 4.9 } : { y: 1.72, z: 5.4, from: -2, to: 2.3 };
/** Where the copper vat is in a view: { x, z, r: half as wide as it is, tall }. */
export const vatIn = (v) =>
  v.wide ? { x: 0.3, z: 6.3, r: 0.72, tall: 0.78 } : { x: 0.72, z: 4.9, r: 0.5, tall: 0.62 };
/** Where the end of the paddle in it is, on the picture: [column, row]. */
export const paddleIn = (v) => {
  const { x, z, r, tall } = vatIn(v);
  return [v.sx(x + r * 0.6, z), v.sy(tall + r * 1.25, z)];
};
const YARNS = [
  ['#ff9fd0', '#e8349a', '#8a1262'],
  ['#ffe09a', '#f7a52c', '#a8501f'],
  ['#d9a2f0', '#8f3bb8', '#4a1670'],
  ['#ffb7a6', '#f2606c', '#98264e'],
];

/** Paint the pole of the middle row, with marigolds hanging between its lengths of silk. */
function topPole(v) {
  const z = v.wide ? MIDDLE.wide : MIDDLE.upright;
  const one = v.far / z;
  const [y, q] = [v.sy(MIDDLE.y, z), 0.045 * one];
  const r = dice(4);
  const spans = v.wide ? [[-4.6, -2.25, 0.4], [-0.3, 1.18, 0.38], [3.12, 5, 0.4]] : [[0.1, 1.12, 0.34]]; // prettier-ignore
  return drawn(v, [0, y - q * 3, v.w, y + one * 0.72], (ctx) => {
    // (the marigolds hang in front of it)
    bamboo(ctx, 0, v.w, y, q, one * 0.62);
    for (const [a, b, sag] of spans) garland(ctx, r, [v.sx(a, z), y + q], [v.sx(b, z), y + q], sag * one, one * 0.052); // prettier-ignore
  });
}
/** Paint the low pole with its skeins of silk. */
function rail(v) {
  const { y, z, from, to } = railIn(v);
  const one = v.far / z;
  const [x0, x1, yy, q] = [v.sx(from, z), v.sx(to, z), v.sy(y, z), 0.038 * one];
  const r = dice(12);
  return drawn(v, [x0 - q * 4, yy - q * 4, x1 + q * 4, v.sy(0, z) + 4], (ctx) => {
    // its legs, crossed at the top
    ctx.lineWidth = q * 1.7;
    for (const x of [from + 0.05, (from + to) / 2 - 2.1, to - 0.05])
      for (const way of [-1, 1]) {
        ctx.strokeStyle = run(ctx, v.sx(x, z), 0, v.sx(x, z) + q * 2, 0, ['#4f2140', '#8f4b55']);
        ctx.beginPath();
        ctx.moveTo(v.sx(x - way * 0.07, z), yy - q * 2.6);
        ctx.lineTo(v.sx(x + way * 0.34, z), v.sy(0, z));
        ctx.stroke();
      }
    bamboo(ctx, x0, x1, yy, q, one * 0.5);
    for (let x = from + 0.3, n = 0; x < to - 0.3; n++) {
      const [wide, tall] = [(0.13 + r() * 0.05) * one, (0.52 + r() * 0.16) * one];
      const [pale, full, deep] = YARNS[(n * 7 + Math.floor(r() * 2)) % 4];
      const cx = v.sx(x, z);
      const top = yy - q * 1.3;
      // (a loop of yarn over the pole, its foot rounded, a bit twisted)
      ctx.fillStyle = run(ctx, 0, top, 0, top + tall, [[0, pale], [0.12, full], [0.55, full], [1, deep]]); // prettier-ignore
      ctx.beginPath();
      ctx.moveTo(cx - wide * 0.4, top);
      ctx.bezierCurveTo(cx - wide * 0.6, top + tall * 0.4, cx - wide * 0.62, top + tall, cx, top + tall);
      ctx.bezierCurveTo(
        cx + wide * 0.62,
        top + tall,
        cx + wide * 0.6,
        top + tall * 0.4,
        cx + wide * 0.4,
        top
      );
      ctx.fill();
      ctx.lineWidth = Math.max(0.6, one * 0.006);
      for (let k = -3; k <= 3; k++) {
        ctx.strokeStyle = k % 2 ? 'rgba(255, 225, 220, 0.34)' : 'rgba(60, 8, 50, 0.34)';
        ctx.beginPath();
        ctx.moveTo(cx + k * wide * 0.11, top + q * 0.4);
        ctx.quadraticCurveTo(cx + k * wide * 0.16, top + tall * 0.5, cx + k * wide * 0.1, top + tall * (0.97 - Math.abs(k) * 0.05)); // prettier-ignore
        ctx.stroke();
      }
      x += wide / one + 0.05 + r() * 0.16 + (r() > 0.8 ? 0.3 : 0);
    }
  });
}
/** Paint the copper vat, full of dye, with a paddle in it. */
function vat(v) {
  const { x, z, r, tall } = vatIn(v);
  const one = v.far / z;
  const [cx, top, foot, q] = [v.sx(x, z), v.sy(tall, z), v.sy(0, z), r * one];
  const flat = (v.eye.y - tall) / z; // how round its mouth looks from here
  const ry = q * flat * 1.25;
  return drawn(v, [cx - q * 1.5, top - q * 1.4, cx + q * 1.5, foot + q * 0.3], (ctx) => {
    // its shadow comes towards us
    ctx.fillStyle = run(ctx, 0, foot - ry, 0, foot + q * 0.3, [
      'rgba(40, 8, 40, 0.75)',
      'rgba(40, 8, 40, 0)',
    ]);
    ctx.beginPath();
    ctx.ellipse(cx, foot, q * 1.02, q * 0.26, 0, 0, TAU);
    ctx.fill();
    /** The outline of its belly. */
    const belly = () => {
      ctx.beginPath();
      ctx.moveTo(cx - q, top);
      ctx.bezierCurveTo(
        cx - q * 1.2,
        top + (foot - top) * 0.5,
        cx - q * 0.96,
        foot,
        cx - q * 0.5,
        foot + ry * 0.5
      );
      ctx.quadraticCurveTo(cx, foot + ry * 0.9, cx + q * 0.5, foot + ry * 0.5);
      ctx.bezierCurveTo(cx + q * 0.96, foot, cx + q * 1.2, top + (foot - top) * 0.5, cx + q, top);
      ctx.closePath();
    };
    belly();
    ctx.fillStyle = run(ctx, cx - q * 1.1, 0, cx + q * 1.1, 0, [[0, '#ffb06a'], [0.05, '#b4563e'], [0.2, '#6e2a3c'], [0.45, '#8f3c42'], [0.56, '#b75a4a'], [0.72, '#7a2f40'], [0.93, '#c9684a'], [1, '#ffd394']]); // prettier-ignore
    ctx.fill();
    ctx.fillStyle = run(ctx, 0, top, 0, foot + ry, ['rgba(60, 12, 50, 0.15)', 'rgba(50, 10, 46, 0.1)', 'rgba(196, 40, 130, 0.38)']); // prettier-ignore
    ctx.fill();
    // a band round it, with rivets
    ctx.strokeStyle = 'rgba(255, 190, 130, 0.5)';
    ctx.lineWidth = Math.max(1, q * 0.03);
    for (const k of [0.16, 0.27]) {
      ctx.beginPath();
      ctx.ellipse(cx, top + (foot - top) * k, q * (1.03 + k * 0.2), ry, 0, 0.06 * Math.PI, 0.94 * Math.PI);
      ctx.stroke();
    }
    ctx.fillStyle = '#ffd9a0';
    for (let n = 1; n < 12; n++) {
      const a = (n / 12) * Math.PI;
      ctx.beginPath();
      ctx.arc(
        cx + Math.cos(a) * q * 1.07,
        top + (foot - top) * 0.215 + Math.sin(a) * ry,
        Math.max(0.8, q * 0.018),
        0,
        TAU
      );
      ctx.fill();
    }
    // its mouth: the far side of its rim, the dye, and the near side
    ctx.fillStyle = '#4a1834';
    ctx.beginPath();
    ctx.ellipse(cx, top, q * 1.05, ry * 1.1, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = rounded(ctx, cx + q * 0.3, top - ry * 0.3, q * 1.3, [
      '#ffc9dc',
      '#ff5cb4',
      '#d31a86',
      '#7c0f5c',
    ]);
    ctx.beginPath();
    ctx.ellipse(cx, top + ry * 0.12, q * 0.93, ry * 0.86, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = run(ctx, cx - q, 0, cx + q, 0, ['#ffc98c', '#b4563e', '#d98058', '#ffe0a8']);
    ctx.lineWidth = Math.max(1.4, q * 0.055);
    ctx.beginPath();
    ctx.ellipse(cx, top, q * 1.05, ry * 1.1, 0, 0, TAU);
    ctx.stroke();
    // the paddle that stands in it
    ctx.lineWidth = q * 0.085;
    ctx.strokeStyle = run(ctx, cx, 0, cx + q * 1.2, 0, ['#7a3d48', '#e0a070']);
    ctx.beginPath();
    ctx.moveTo(cx + q * 0.25, top + ry * 0.3);
    ctx.lineTo(...paddleIn(v));
    ctx.stroke();
  });
}

/** Where the baskets of powder are in a view, near us and in its corners: { x, z, r, tall, dye: which colour }. */
export const basketsIn = (v) => {
  const [z, r, tall, inwards] = v.wide ? [3.1, 0.4, 0.4, 0.44] : [2.5, 0.27, 0.3, 0.18];
  const x = (v.w / 2 / v.far) * z - inwards; // (so far from the middle)
  return [
    { x: -x, z, r, tall, dye: 0 },
    { x, z: z + 0.05, r: r + 0.01, tall: tall - 0.03, dye: 1 },
  ];
};
export const POWDERS = [
  ['#5c0a4a', '#a8127a', '#e8289c', '#ff6cbc', '#ffc4e0'],
  ['#8f3a14', '#d8701a', '#f9a62a', '#ffcb58', '#fff0b4'],
];
/** Paint a basket with a heap of powder in it. */
function basket(v, { x, z, r, tall, dye }) {
  const one = v.far / z;
  const [cx, top, q] = [v.sx(x, z), v.sy(tall, z), r * one];
  const [high, flat] = [tall * one, ((v.eye.y - tall) / z) * 0.92];
  const ry = q * flat;
  const heap = q * 0.98; // how high the powder is heaped up over the rim
  const c = POWDERS[dye];
  const rnd = dice(17 + dye * 5);
  return drawn(v, [cx - q * 1.3, top - heap * 1.15, cx + q * 1.3, top + high + ry + q * 0.2], (ctx) => {
    // its side, woven: short bands that go over and under
    const [rows, around] = [7, 26];
    ctx.fillStyle = '#3a1232';
    ctx.beginPath();
    ctx.ellipse(cx, top + high, q * 0.84, ry * 0.84, 0, 0, Math.PI);
    ctx.lineTo(cx - q, top);
    ctx.lineTo(cx + q, top);
    ctx.fill();
    for (let row = rows - 1; row >= 0; row--)
      for (let n = 0; n < around; n++) {
        const [a0, a1] = [n - 0.08, n + 1.08].map((k) => ((k + (row % 2) * 0.5) / around) * Math.PI);
        if (a1 > Math.PI + 0.1) continue;
        /** A point on it: round it by a, f of the way down. */
        const at = (a, f) => {
          const wide = 1 - 0.16 * f;
          return [cx - Math.cos(a) * q * wide, top + high * f + Math.sin(a) * ry * wide];
        };
        const [f0, f1] = [row / rows + 0.01, (row + 0.86) / rows];
        const mid = (a0 + a1) / 2;
        const light = 0.34 + 0.2 * Math.sin(mid) + 0.34 * clamp((Math.abs(mid - Math.PI / 2) - 1.25) * 4) + (rnd() - 0.5) * 0.16 - (row / rows) * 0.12; // prettier-ignore
        const shade1 = tint(WICKER, light).map(Math.round);
        ctx.fillStyle = `rgb(${shade1})`;
        ctx.beginPath();
        ctx.moveTo(...at(a0, (f0 + f1) / 2));
        ctx.quadraticCurveTo(...at(mid, f0 - 0.03), ...at(a1, (f0 + f1) / 2));
        ctx.quadraticCurveTo(...at(mid, f1 + 0.03), ...at(a0, (f0 + f1) / 2));
        ctx.fill();
      }
    // the heap, in rings from its foot to its tip: bright along its edge, where the sun comes round it
    const layers = Math.ceil(heap * 1.2);
    for (let n = 0; n <= layers; n++) {
      const f = n / layers;
      const wide = q * 0.93 * (1 - f) ** 0.9 + 0.5;
      const y = top - heap * f ** 0.94;
      ctx.fillStyle = run(ctx, cx - wide, 0, cx + wide, 0, [[0, c[3]], [0.09, c[2]], [0.36, c[1]], [0.6, mixed(c[1], c[2], f * 0.7)], [0.86, c[2]], [0.95, c[3]], [1, c[4]]]); // prettier-ignore
      ctx.beginPath();
      ctx.ellipse(cx, y, wide, Math.max(0.6, wide * flat), 0, 0, TAU);
      ctx.fill();
    }
    // (grains, and where it has slid down)
    for (let n = 0; n < q * 5; n++) {
      const f = rnd() ** 1.6 * 0.92;
      const a = rnd() * Math.PI;
      const wide = q * 0.9 * (1 - f) ** 0.9;
      ctx.fillStyle = rnd() > 0.5 ? `${c[4]}66` : `${c[0]}55`;
      ctx.fillRect(cx - Math.cos(a) * wide, top - heap * f ** 0.94 + Math.sin(a) * wide * flat, 1.2, 1.2);
    }
    // the rim: a thick plait
    ctx.lineWidth = q * 0.085;
    for (let n = 0; n < 34; n++) {
      const a = (n / 34) * Math.PI;
      const edge = Math.abs(a - Math.PI / 2) > 1.2 ? 0.34 : 0;
      ctx.strokeStyle = `rgb(${tint(WICKER, 0.5 + edge + (n % 2) * 0.16).map(Math.round)})`;
      ctx.beginPath();
      ctx.ellipse(cx, top, q * 1.02, ry * 1.02, 0, a, a + 0.1);
      ctx.stroke();
    }
  });
}
const WICKER = colours('#4a1b3a #7a3648 #a85a52 #d08a62 #f2bd84 #ffe6b4');
/** Two colours ('#rrggbb') mixed, for a canvas. */
const mixed = (a, b, t) => `rgb(${mix(...colours(`${a} ${b}`), t).map(Math.round)})`;

// ---------------- powder ----------------
export const PUFF = 64; // how many dots across a puff of powder is painted
// its colours, each from its shaded side to where the sun is on it
const CLOUDS = [
  colours('#a80f78 #f02c9e #ff9fd2'),
  colours('#d9741c #ffb02e #ffe79a'),
  colours('#6a2396 #a63ccf #dca4f2'),
  colours('#c23352 #ff6a5e #ffc4a4'),
  colours('#e07ab0 #ffc4e2 #fff2f4'),
];
/** Paint puffs of powder, soft and lumpy: three shapes of it (across) in each of the colours (down). */
function puffs() {
  const [w, h] = [PUFF * 3, PUFF * CLOUDS.length];
  const dots = new Uint8ClampedArray(w * h * 4);
  for (let j = 0, k = 0; j < h; j++)
    for (let i = 0; i < w; i++, k += 4) {
      const [kind, tone] = [Math.floor(i / PUFF), Math.floor(j / PUFF)];
      const [a, b] = [((i % PUFF) + 0.5) / PUFF - 0.5, ((j % PUFF) + 0.5) / PUFF - 0.5];
      const lump = cloudy(a * 5 + kind * 9 + 20, b * 5 + 30, 40 + kind);
      const body = clamp((0.46 - Math.hypot(a, b) + (lump - 0.5) * 0.34) * 5);
      const light = clamp(0.5 - b * 0.9 + (lump - 0.5) * 1.5 + a * 0.3);
      dots.set([...tint(CLOUDS[tone], light), eased(body) * 235], k);
    }
  return { w, h, dots };
}

// ---------------- all of it ----------------
/**
 * Silk Yard's pictures, w by h dots, each { w, h, dots } (x and y say where a smaller one goes): the yard; the low pole with its skeins, the vat, and the
 * pole over them; puffs of powder; the two baskets; and then each length of silk (sheetsIn), in all of its PHASES. (over: see yardView)
 */
export function* silkPictures(w, h, over) {
  const v = yardView(w, h, over);
  yield yard(v);
  yield rail(v);
  yield vat(v);
  yield topPole(v);
  yield puffs();
  for (const it of basketsIn(v)) yield basket(v, it);
  for (const sheet of sheetsIn(v)) {
    const plan = silkIn(v, sheet);
    for (let n = 0; n < PHASES; n++) yield silk(sheet, plan, n / PHASES);
  }
}
