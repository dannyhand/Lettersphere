// The background of Seaside Station: the platform of a tiny station right beside
// the sea at midday, in pixel art. Clouds drift over the water, it glitters, gulls
// sit on the wall and glide by, the grass sways, and a cat sleeps on the bench. The
// win: a little train of two cars comes out of the tunnel, stops for a moment and
// goes on past us, while the gulls scatter and the cat looks up.
//
// The scene is painted once (js/station.js) and played on one small canvas
// (js/pixel-stage.js). Here each picture is put together dot by dot, from the
// painted ones: the sky, the clouds, the sea, the land, then all that moves. The
// map that's painted with them says how far off each dot is, so that the train is
// behind the platform's edge, and the gulls behind the poles.

import { seeded } from './bg-kit.js';
import { pixelStage, pixelWin } from './pixel-stage.js';
import { DRIFT, clamp, colours, eased, mix, noise, picture, shade, steps, swell } from './pixel-paint.js';
import {
  BED,
  BENCH,
  CREAM,
  EDGE,
  MOUTH,
  POLES,
  RED,
  SEA,
  SEAS,
  SKY,
  TRACK,
  WALL,
  WATER,
  seaAt,
  stationView,
} from './station.js';

// ---------------- the sky and the sea ----------------

/**
 * The sky of a view, onto the dots of a picture where the map has nothing: paint(dots, t) paints it if its
 * clouds have moved by a dot since the last time.
 */
export function daySky(v, map, list, layers) {
  const rows = Math.min(v.h, v.line + 1);
  const blank = []; // the dots of the sky: [its place, column, row, its colour without clouds]
  for (let k = 0, j = 0; j < rows; j++)
    for (let i = 0; i < v.w; i++, k += 4)
      if (!map?.[k]) blank.push([k, i, j, shade(list, 0.04 + 0.96 * (j / v.line) ** 1.25, i, j, 1)]);
  let last = '';
  /** Paint it, if its clouds have moved. */
  return (dots, t) => {
    const on = layers.map(({ speed, from }) => Math.floor(t * speed) + from); // how far they have drifted
    if (String(on) === last) return false;
    last = String(on);
    for (const [k, i, j, blue] of blank) {
      let c = blue;
      for (let n = layers.length - 1; n >= 0; n--) {
        const { pic } = layers[n];
        if (j >= pic.h) continue;
        const at = (j * DRIFT + ((i + on[n]) % DRIFT)) * 4;
        if (!pic.dots[at + 3]) continue;
        dots[k] = pic.dots[at];
        dots[k + 1] = pic.dots[at + 1];
        dots[k + 2] = pic.dots[at + 2];
        c = null;
        break;
      }
      if (c) {
        dots[k] = c[0];
        dots[k + 1] = c[1];
        dots[k + 2] = c[2];
      }
    }
    return true;
  };
}

/** The dots of the sea in a view, each with how far off it is there: [its place, column, row, z]. */
function seaIn(v, map) {
  const found = [];
  for (let j = v.line; j < v.h; j++) {
    const z = ((v.eye.y - WATER) * v.far) / (j + 0.5 - v.line);
    for (let i = 0; i < v.w; i++) {
      const k = (j * v.w + i) * 4;
      if (map[k] && map[k + 1] === SEAS) found.push([k, i, j, z]);
    }
  }
  return found;
}
/** Where the sun glitters on the sea: [column, row, when, how fast] of each spark. */
function glints(v, sea) {
  const r = seeded(4);
  const sparks = [];
  for (const [, i, j] of sea) {
    const deep = (j - v.line) / (v.h * 0.2);
    if (r() < 0.035 + 0.03 * clamp(1 - deep) && j > v.line) sparks.push([i, j, r() * 40, 0.7 + r() * 1.2]);
  }
  return sparks;
}

// ---------------- a boat ----------------

/** A little sailing boat far out, its middle at column i, on row j. */
export function drawBoat(pic, i, j, z) {
  for (const [y, from, to, c] of [
    [0, -2, 2, RED[2]],
    [-1, -3, 3, CREAM[4]],
    [-2, -2, 2, CREAM[4]],
    [-3, -2, 2, CREAM[3]],
    [-4, -1, 2, CREAM[4]],
    [-5, -1, 1, CREAM[3]],
    [-6, 0, 1, CREAM[4]],
    [-7, 0, 0, CREAM[4]],
  ])
    for (let x = from; x <= to; x++) if (!(x === 0 && y < -1 && y > -7)) pic.put(i + x, j + y, z, c);
}

// ---------------- gulls ----------------
// Rows of dots: w white, s shaded, g the tips of its wings, y its beak and legs, e its eye.
const GULL = {
  // flying, seen from the side: wings up, level and down; big ones, then small ones
  big: [
    ['g.........', '.gs.....g.', '..ss..sgg.', '...swssg..', '..wwwwwws.', '.yewwwwwww', '...ssss...'],
    ['..........', '..........', 'g........g', '.ggs..ssgg', '..sswwss..', '.yewwwwwww', '...ssss...'],
    [
      '..........',
      '..........',
      '..........',
      '..........',
      '..wwwwwws.',
      '.yewwwwwww',
      '.ssswwsss.',
      'ggs....sgg',
    ],
  ],
  // (in the shade, or all that's seen of one in front of a cloud is its wing tips)
  small: [
    ['g...g', 'ss.ss', '.sws.', '.....'],
    ['.....', 'gsssg', '.sws.', '.....'],
    ['.....', '.....', 'ssssg', 'g....'],
  ],
  // sitting: looking about, and pecking at its feathers
  sit: [
    ['..www....', '.yeww....', '..wwwww..', '..wwsssgg', '...wwws..', '...y.y...'],
    ['...www...', '...wwey..', '..wwwww..', '..wwsssgg', '...wwws..', '...y.y...'],
    ['.........', '..wwww...', '.ywwwww..', '..wwsssgg', '...wwws..', '...y.y...'],
  ],
  // the same, further off
  perch: [['.ww..', 'yww..', '.wwsg', '..y..']],
};
const GULLS = {
  w: [255, 255, 255],
  s: [190, 208, 224],
  g: [78, 92, 110],
  y: [240, 170, 50],
  e: [40, 50, 66],
};
/** A gull on a picture (rows: one of GULL), its middle at (i, j), z metres off; flip: it looks right. */
export function drawGull(pic, rows, i, j, z, flip = false) {
  const wide = rows[0].length;
  const [left, top] = [Math.round(i - wide / 2), Math.round(j - rows.length / 2)];
  // its dots, row by row
  rows.forEach((row, y) => {
    for (let x = 0; x < wide; x++) {
      const what = row[flip ? wide - 1 - x : x];
      if (what !== '.') pic.put(left + x, top + y, z, GULLS[what]);
    }
  });
}
/** Which way its wings are, t seconds on: it beats them a few times, then glides. */
const wings = (t, busy = 0.4) => ((t * 0.35) % 1 < busy ? [0, 1, 2, 1][Math.floor(t * 9) % 4] : 1);

/** The gulls of a view: those that sit (where), those that glide by, and the many that go up in a win. */
export function gullsIn(v) {
  const r = seeded(9);
  const sitting = [];
  for (const z of [8.6, 10.4, 12.6, 16.5, 21]) sitting.push({ x: WALL - 0.15, y: BED + 0.55, z });
  for (const n of [1, 2])
    sitting.push({ x: POLES[n].x + (n === 1 ? 0.45 : -0.4), y: POLES[n].top - 0.2, z: POLES[n].z });
  for (const [n, g] of sitting.entries())
    Object.assign(g, {
      when: r() * 30,
      off: 0.35 + r() * 0.5,
      back: 3.05 + r() * 0.35,
      far: 0.5 + r() * 0.6,
      n,
    });
  // (up: how high above the horizon; from and when: so that no two do the same)
  const gliding = Array.from({ length: v.wide ? 4 : 3 }, (_, n) => ({
    up: 0.3 + r() * 0.45,
    speed: (n % 2 ? -1 : 1) * (5 + r() * 4),
    from: r() * 600,
    when: r() * 20,
    big: n === 0,
  }));
  // (from: where along the shore; way: to the left or the right; fast: how fast; beat: when its wings do)
  const many = Array.from({ length: Math.round(16 + v.w / 14) }, () => ({
    from: r(),
    when: 0.3 + r() * 1.1,
    way: r() < 0.62 ? -1 : 1,
    up: 0.35 + r() * 0.65,
    fast: 0.6 + r() * 0.7,
    beat: r() * 9,
    big: r() > 0.5,
  }));
  return { sitting, gliding, many };
}
/** Those that sit, and in a win fly up and come back. */
function drawSitting(pic, v, gulls, t, win) {
  for (const { x, y, z, when, off, back, far, n } of gulls) {
    const [i, j] = [v.sx(x, z), v.sy(y, z)];
    const small = v.far / z < 14;
    if (win == null || win < off || win > back + 0.6) {
      const s = (t + when) % 9;
      const rows = small ? GULL.perch[0] : GULL.sit[s < 5 ? 0 : s < 7.4 ? 1 : 2];
      drawGull(pic, rows, i, j - rows.length / 2 + 0.5, z, n % 2 > 0);
      continue;
    }
    // up and away to the left over the sea; and in again
    const away = win < 2 ? eased(clamp((win - off) / 1.2)) : 1 - eased(clamp((win - back) / 0.6));
    const [a, b] = [i - away * v.w * far, j - Math.sin(away * 1.6) * v.h * 0.34 * far];
    drawGull(
      pic,
      (small ? GULL.small : GULL.big)[[0, 1, 2, 1][Math.floor(win * 13 + n) % 4]],
      a,
      b,
      z,
      win > 2
    );
  }
}
/** Those that glide by over the sea. */
function drawGliding(pic, v, gulls, t) {
  for (const { up, speed, from, when, big } of gulls) {
    const across = v.w + 60;
    const i = ((((t * speed + from) % across) + across) % across) - 30;
    const j = v.line * up + Math.sin(t * 0.5 + when) * 5;
    drawGull(pic, GULL[big && v.w > 100 ? 'big' : 'small'][wings(t + when, 0.3)], i, j, 200, speed > 0);
  }
}
/** The many that go up in a win: from the sea on the left, across the sky. */
function drawMany(pic, v, gulls, win) {
  for (const { from, when, way, up, fast, beat, big } of gulls) {
    const age = (win - when) / 1.9;
    if (age <= 0 || age >= 1) continue;
    const i = v.w * (0.02 + from * 0.62) + way * age * v.w * fast * (age + 0.4);
    const j = v.line * 1.12 - (1 - (1 - age) ** 1.6) * v.line * 1.12 * up * (1 + age * 0.35);
    drawGull(
      pic,
      GULL[big && age > 0.12 ? 'big' : 'small'][[0, 1, 2, 1][Math.floor(win * 12 + beat) % 4]],
      i,
      j,
      60,
      way > 0
    );
  }
}

// ---------------- the grass ----------------
const LILY = [255, 214, 92];
const BLADES = colours('#2f7a55 #4c9a56 #79b95c #b3d673');
/** The tall grass on the brink above the sea, and by the track: [column, row of its foot, height in dots, z, its shade, when it sways, has it a flower?] each. */
function grassIn(v) {
  const r = seeded(12);
  const blades = [];
  /** One of them. */
  const blade = (x, y, z, tall) =>
    blades.push([
      v.sx(x, z),
      v.sy(y, z),
      Math.max(2, (tall * v.far) / z),
      z,
      0.2 + r() * 0.8,
      r() * 2,
      r() > 0.86,
    ]);
  for (let z = 34; z > 3.4; z -= 0.16 + z * 0.004) {
    blade(WALL - 0.7 - r() * 1.2, BED + 0.34, z, 0.35 + r() * 0.5);
    blade(WALL - 1.9 - r() * 1.4, BED + 0.34, z, 0.4 + r() * 0.6);
  }
  return blades;
}
/** That grass, bent by the wind. gust: how much of a train's wind there is, at a place z metres on. */
function drawGrass(pic, blades, t, gust) {
  for (const [i, j, tall, z, tone, when, flower] of blades) {
    const wind =
      noise(t * 0.55 - i * 0.02, z * 0.12, 5) * 1.2 + Math.sin(t * 1.7 + when) * 0.18 + gust(z) * 2.2;
    for (let n = 0; n <= tall; n++) {
      const f = n / tall;
      const a = Math.round(i + wind * f * f * tall * 0.42);
      const c = flower && n > tall - 1.5 ? LILY : BLADES[clamp(Math.floor(f * 2.2 + tone * 1.6), 0, 3)];
      pic.put(a, Math.round(j - n), z, c);
    }
  }
}

// ---------------- the cat ----------------
const FUR = colours('#b86a2c #dd8f43 #f2b468 #fbe3bd');
const PINK = [232, 140, 130];
const NIGHT = [58, 40, 40];
const LASHES = [124, 66, 34]; // (its eyes when they're shut)
/**
 * The colour of the cat at a point, u metres to the right of its middle and y up from the bench, or null. up: how
 * far it has raised its head (0: asleep, 1: looking at the train); breath: 0 to 1; tail: which way its tip is; ear: does one twitch?
 * dot: how big a dot is (metres).
 */
export function catAt(u, y, up, breath, tail, ear, dot = 0.03) {
  // its head, on its paws at the left; it comes up when it looks
  const [hx, hy] = [-0.27 - up * 0.02, 0.13 + up * 0.17];
  const [a, b] = [u - hx, y - hy];
  for (const side of [-1, 1]) {
    // ears
    const from = a - side * 0.085;
    const high = b - 0.075;
    if (high > 0 && high < (ear && side > 0 ? 0.05 : 0.1) && Math.abs(from) < 0.052 * (1 - high / 0.12))
      return high < 0.05 && Math.abs(from) < 0.02 ? PINK : FUR[1];
  }
  if ((a / 0.15) ** 2 + (b / 0.115) ** 2 < 1) {
    if (b < -0.02 && Math.abs(a + 0.03) < 0.075) {
      if (b > -0.055 && Math.abs(a + 0.03) < 0.024) return PINK;
      return FUR[3];
    }
    const eye = Math.min(Math.abs(a + 0.095), Math.abs(a - 0.035));
    if (up > 0.5 && eye < 0.024 && b > 0 && b < 0.05) return NIGHT;
    // (shut, they're lines, two dots long and one high)
    if (up <= 0.5 && eye < dot && Math.abs(b - 0.008) < dot / 2) return LASHES;
    if (b > 0.05 && Math.abs(a + 0.03) < 0.05 && ((a + 0.13) / 0.035) % 2 < 1) return FUR[0];
    return a < 0 || b > 0.03 ? FUR[2] : FUR[1];
  }
  // the shade round its head, which sets it off from its body
  if ((a / 0.185) ** 2 + (b / 0.15) ** 2 < 1 && a > 0 && y > 0.03 && y < 0.24 && up < 0.5) return FUR[0];
  // its neck, when its head is up
  if (up > 0.15 && u > -0.33 && u < -0.12 && y > 0.05 && y < hy) return FUR[y < 0.14 ? 3 : 1];
  // its tail, round it to the front
  const t = (u + 0.2) / 0.52;
  if (t > 0 && t < 1.05 && Math.abs(y - 0.045 - (t < 0.16 ? tail * 0.07 * (1 - t / 0.16) : 0)) < 0.045)
    return FUR[t < 0.14 ? 3 : Math.floor(t * 7) % 2 ? 0 : 1];
  // its body
  const tall = 0.225 + breath * 0.022;
  const across = (u - 0.07) / (up > 0.5 ? 0.35 : 0.33);
  if (Math.abs(across) ** 2.3 + Math.abs((y - 0.06) / tall) ** 2.3 < 1 && y > 0) {
    const over = (y - 0.06) / tall;
    if (over > 0.45 && Math.abs(((u + 0.52) % 0.15) - 0.03) < 0.026) return FUR[0]; // stripes, on its back
    return over > 0.5 && u < 0.18 ? FUR[2] : FUR[1];
  }
  return null;
}
/** The cat on its bench, `t` seconds on: it sleeps, twitches an ear, and now and then looks up, as it does for the train in a win. */
function drawCat(pic, v, t, win) {
  const [x, y, z] = [(BENCH.x0 + BENCH.x1) / 2 - 0.02, BENCH.high, BENCH.z0 + 0.55];
  const one = v.far / z;
  const s = t % 23;
  const up = win == null ? swell(s, 14, 14.4, 17.2, 17.8) : swell(win, 0.5, 0.75, 3.4, 3.9);
  const breath = 0.5 + 0.5 * Math.sin(t * 1.5);
  const tail = Math.sin(t * 2.2) > 0.2 && s > 6 && s < 12 ? 1 : 0;
  const ear = s > 3 && s < 3.2;
  const [mid, foot] = [v.sx(x, z), v.sy(y, z)];
  for (let j = Math.floor(foot - 0.55 * one); j < foot; j++)
    for (let i = Math.floor(mid - 0.5 * one); i <= mid + 0.45 * one; i++) {
      const c = catAt((i + 0.5 - mid) / one, (foot - j - 0.5) / one, up, breath, tail, ear, 1 / one);
      if (c) pic.put(i, j, z, c);
    }
}

// ---------------- the train ----------------
const HALF = 1.32; // half its width
const HIGH = 3.25; // how high it is, above the rails
const CAR = 7.4; // how long a car is
const GAP = 0.45; // ...and how far from the next
const LONG = CAR * 2 + GAP;
const STOP = 7; // where its front stops
const GLASS = colours('#3f7597 #5f9dbd #92c8dc #d3eef2');
const ROOF = colours('#6d7f8c #93a4ae #bcc9cd #dfe7e6');
const LOW = colours('#1c2b36 #30434f #51656f');
const LIGHT = [255, 250, 214];

/** Where the train's front is, `win` seconds into a win, and how fast it goes (0 to 1); or null: it isn't there. */
export function trainAt(win) {
  if (win < 0.3) return null;
  if (win < 1.75) {
    const p = (win - 0.3) / 1.45;
    return { z: STOP + (MOUTH - 0.2 - STOP) * (1 - p) ** 2, fast: 1 - p };
  }
  if (win < 2.35) return { z: STOP, fast: 0 };
  const p = win - 2.35;
  const z = STOP - 11.4 * p * p;
  return z + LONG < 1 ? null : { z, fast: Math.min(1, p * 0.9) };
}
/** Who's looking out: a head with ears, u and y metres from its middle. kind: 0 a bear, 1 a rabbit, 2 a cat. */
function headAt(u, y, kind) {
  if (Math.hypot(u, y) < 0.17 || (y < 0 && Math.abs(u) < 0.2)) return true;
  const side = Math.abs(Math.abs(u) - 0.1);
  if (kind === 1) return side < 0.045 && y > 0.1 && y < 0.42;
  if (kind === 2) return y > 0.08 && y < 0.27 && side < (0.27 - y) * 0.4;
  return Math.hypot(side - 0.02, y - 0.16) < 0.065;
}
/** The colour of the train's front at a point: u metres to the right of its middle, y up from the rails; or null. */
export function trainFront(u, y) {
  const side = Math.abs(u);
  if (y < 0.38) return side < 0.95 && (y > 0.14 || side > 0.4) ? LOW[y > 0.3 ? 1 : 0] : null;
  const round = y > 2.55 ? ((y - 2.55) / 0.7) ** 2.2 * 0.75 : 0;
  if (side > HALF - round || y > HIGH) return null;
  if (y > 2.86) {
    if (Math.hypot(u, (y - 2.98) * 1.1) < 0.13) return LIGHT; // its lamp
    return ROOF[y > 3.08 ? 3 : 2];
  }
  if (y < 0.5) return LOW[2];
  if (y < 1.38) {
    if (Math.hypot(side - 0.93, y - 1.02) < 0.15) return LIGHT;
    if (Math.hypot(side - 0.93, y - 1.02) < 0.2) return CREAM[2];
    if (side < 0.22 && y < 0.68) return LOW[1];
    return RED[u < -1.15 ? 3 : side < 0.34 && side > 0.3 ? 1 : 2];
  }
  if (y < 1.47) return CREAM[4];
  if (y < 1.62) return RED[2];
  if (y > 2.58 && y < 2.78 && side < 0.46)
    return y > 2.62 && y < 2.74 && side < 0.38 && (u * 16) % 2 < 1.1 ? [255, 190, 90] : LOW[0]; // where it goes
  // two windows, and one in the door between them
  const near = side < 0.34 ? side : Math.abs(side - 0.78);
  const half = side < 0.34 ? 0.2 : 0.33;
  if (near < half && y > 1.76 && y < 2.46) {
    if (headAt(u - 0.74, y - 1.98, 0)) return y > 2.1 ? [44, 62, 96] : [92, 60, 50]; // the driver, a bear in a cap
    return GLASS[(u + y * 0.8 + 4) % 0.9 < 0.2 ? 3 : y > 2.2 ? 2 : 1];
  }
  if (side > 0.32 && side < 0.36) return CREAM[1];
  return CREAM[u < -1.1 ? 4 : 3];
}
/** ...and of its side, which is in the shade: s metres behind its front, y up from the rails. open: how far its doors are open. */
export function trainSide(s, y, open) {
  const at = s % (CAR + GAP);
  if (s < 0 || s > LONG || y > 2.95) return null;
  if (at > CAR) return y > 0.6 && y < 2.8 ? LOW[(at * 20) % 2 < 1 ? 0 : 1] : null;
  if (y < 0.42)
    return (at > 0.9 && at < 2.5) || (at > CAR - 2.5 && at < CAR - 0.9) ? LOW[0] : y > 0.3 ? LOW[1] : null;
  if (y > 2.75) return ROOF[1];
  const door = Math.min(Math.abs(at - 1.75), Math.abs(at - CAR + 1.75)) / 0.55;
  if (door < 1 && y < 2.5) {
    if (door < open) return y < 0.6 ? LOW[2] : mix(CREAM[2], [255, 214, 140], 0.55); // it's light inside
    if (Math.abs(door - open) < 0.12 || door > 0.94) return RED[0];
    return y > 1.6 && y < 2.36 && door - open > 0.22 && door < 0.82 ? GLASS[1] : y < 1.38 ? RED[1] : CREAM[1];
  }
  if (y < 1.38) return RED[1];
  if (y < 1.47) return CREAM[3];
  if (y < 1.62) return RED[1];
  const window = (at - 2.62) / 0.72;
  if (window > 0 && window < 3 && y > 1.74 && y < 2.46 && window % 1 < 0.84) {
    const n = Math.floor(window) + (s > CAR ? 3 : 0);
    if (n !== 1 && n !== 4 && headAt((window % 1) * 0.72 - 0.3, y - 1.94, n % 3)) return [70, 66, 84];
    return GLASS[(at + y * 0.7) % 0.8 < 0.16 ? 2 : y > 2.2 ? 1 : 0];
  }
  return CREAM[y > 2.5 ? 1 : 2];
}
/** The train on a picture, with its shadow on the platform. */
function drawTrain(pic, v, train, win) {
  const { z, fast } = train;
  const { w, h, far, line, mid, eye } = v;
  const open = eased(swell(win, 1.8, 1.98, 2.14, 2.34)) * 0.9;
  // its shadow on the platform
  for (let j = line + 2; j < h; j++) {
    const at = (eye.y * far) / (j + 0.5 - line);
    if (at < z - 0.6 || at > z + LONG - 0.6 || at > 37) continue;
    const from = Math.max(0, Math.round(v.sx(EDGE, at)));
    for (let i = from; i < Math.min(w, v.sx(EDGE + 0.62, at)); i++) {
      const k = (j * w + i) * 4;
      pic.dots[k] *= 0.7;
      pic.dots[k + 1] *= 0.78;
      pic.dots[k + 2] *= 0.88;
    }
  }
  // its side: the wall that's nearest to us
  const wall = TRACK + HALF;
  const right = Math.min(w - 1, Math.floor(v.sx(wall, Math.min(z + LONG, MOUTH))));
  for (let i = Math.max(0, z > 0.5 ? Math.floor(v.sx(wall, z)) : 0); i <= right; i++) {
    const across = (i + 0.5 - mid) / far;
    if (across >= -0.001) break;
    const at = (wall - eye.x) / across;
    if (at < z || at > z + LONG || at > MOUTH) continue;
    const [from, to] = [v.sy(BED + HIGH, at), v.sy(BED, at)];
    for (let j = Math.max(0, Math.floor(from)); j <= Math.min(h - 1, to); j++) {
      const c = trainSide(at - z, eye.y - ((j + 0.5 - line) / far) * at - BED, open);
      if (c) pic.put(i, j, at, c);
    }
  }
  if (z < 0.9) return;
  // its front
  const one = far / z;
  const [middle, foot] = [v.sx(TRACK, z), v.sy(BED, z)];
  const shake = fast > 0.05 ? Math.round(Math.sin(win * 40) * 0.012 * one) : 0;
  for (let j = Math.max(0, Math.floor(foot - HIGH * one)); j <= Math.min(h - 1, foot); j++)
    for (
      let i = Math.max(0, Math.floor(middle - HALF * one));
      i <= Math.min(w - 1, middle + HALF * one);
      i++
    ) {
      const c = trainFront((i + 0.5 - middle) / one, (foot + shake - j - 0.5) / one);
      if (c) pic.put(i, j, z, c);
    }
  // the glare of its lamps
  for (const [u, y] of [
    [-0.93, 1.02],
    [0.93, 1.02],
    [0, 2.98],
  ]) {
    const [i0, j0] = [middle + u * one, foot - y * one];
    const reach = clamp(0.5 * one, 3, 22);
    for (let j = Math.floor(j0 - reach); j <= j0 + reach; j++)
      for (let i = Math.floor(i0 - reach); i <= i0 + reach; i++)
        pic.put(i, j, z, LIGHT, steps(clamp(1 - Math.hypot(i - i0, j - j0) / reach) ** 2 * 0.75, i, j));
  }
}
/** Its lamps in the tunnel, before it comes out. */
function drawGlow(pic, v, win) {
  const a = clamp(win / 0.3);
  const [i0, j0] = [v.sx(TRACK, MOUTH), v.sy(BED + 1.6, MOUTH)];
  const reach = (1.9 * v.far) / MOUTH;
  for (let j = Math.floor(j0 - reach * 1.4); j < j0 + reach; j++)
    for (let i = Math.floor(i0 - reach); i <= i0 + reach; i++)
      if (Math.hypot(i - i0, j - j0) < reach)
        pic.put(i, j, MOUTH - 0.4, LIGHT, steps(a * (1 - Math.hypot(i - i0, j - j0) / reach) * 1.2, i, j));
}
const PETALS = colours('#e77a9c #f7b0c0 #fff0f4');
/** Petals that the train blows along the platform. */
function petalsIn(v) {
  const r = seeded(31);
  return Array.from({ length: Math.round(26 + v.w / 6) }, () => [r(), r(), r(), r()]);
}
/** Those, `win` seconds into a win. */
function drawPetals(pic, v, petals, win) {
  for (const [a, b, c, d] of petals) {
    const age = (win - 2.4 - a * 0.7) / 0.85;
    if (age <= 0 || age >= 1) continue;
    const z = 3 + b * 15;
    const x = 0.2 + c * 3.4 - age * (3.2 + d * 2);
    const y = 0.4 + d * 1.5 + Math.sin(age * 5 + a * 9) * 0.35 + age * 0.5;
    const [i, j] = [Math.round(v.sx(x, z)), Math.round(v.sy(y, z))];
    const tone = PETALS[Math.floor(win * 10 + a * 9) % 3];
    pic.put(i, j, z, tone);
    if (v.far / z > 22) pic.put(i + 1, j, z, tone);
  }
}

// ---------------- all of it ----------------

/** Seaside Station from its painted pictures (stationPictures), w by h dots: returns draw(ctx, t, win) (see js/pixel-stage.js). over: see stationView. */
export function stationPlay(w, h, [now, { dots: map }, far, near], over) {
  const v = stationView(w, h, over);
  const pic = picture(w, h, map);
  const scene = pic.dots.slice(); // the sky, the sea and the land, without what's in front of them
  const sky = daySky(v, map, SKY, [
    { pic: far, speed: 0.25, from: 60 },
    { pic: near, speed: 0.7, from: v.wide ? 20 : 46 },
  ]);
  const sea = seaIn(v, map);
  const sparks = glints(v, sea);
  const gulls = gullsIn(v);
  const blades = grassIn(v);
  const petals = petalsIn(v);
  for (let k = 0; k < map.length; k += 4)
    if (map[k]) for (let c = 0; c < 3; c++) scene[k + c] = now.dots[k + c];
  let rippled = -1; // when the sea was painted last

  /** Put it all together for a moment. */
  return (ctx, t, win) => {
    // what's still, or moves slowly, is kept in `scene`, and only painted again where it has changed
    sky(scene, t);
    const ripple = Math.floor(t * 4);
    if (ripple !== rippled) {
      rippled = ripple;
      for (const [k, i, j, z] of sea) scene.set(seaAt(v, i, j, z, ripple / 4), k);
    }
    pic.dots.set(scene);
    for (const [i, j, when, fast] of sparks) {
      const shine = Math.sin(t * fast * 2 + when);
      if (shine > 0.55) pic.put(i, j, 390, SEA[6], shine > 0.8 ? 1 : 0.6);
    }
    const out = (t * 0.55 + v.w * 0.3) % (v.w + 24);
    drawBoat(pic, Math.round(out - 12), v.line + 1, 300);
    drawGliding(pic, v, gulls.gliding, t);

    const train = win == null ? null : trainAt(win);
    /** How much of the train's wind there is, z metres on. */
    const gust = (z) =>
      train ? train.fast * clamp(1.3 - Math.max(train.z - z, z - train.z - LONG, 0) / 5) : 0;
    drawGrass(pic, blades, t, gust);
    if (win != null && win < 0.75) drawGlow(pic, v, win);
    if (win != null) drawMany(pic, v, gulls.many, win);
    if (train) drawTrain(pic, v, train, win);
    drawSitting(pic, v, gulls.sitting, t, win);
    drawCat(pic, v, t, win);
    if (win != null) drawPetals(pic, v, petals, win);
    pic.show(ctx);
  };
}

/** The theme's background (see js/pixel-stage.js). (Its four pictures are painted by stationPictures in js/station.js.) */
const station = () => pixelStage({ theme: 'seaside-station', kind: 'station', count: 4, play: stationPlay });

export const STATION_DESIGNS = { 'seaside-station': station };
export const STATION_WINS = { 'seaside-station': pixelWin };
