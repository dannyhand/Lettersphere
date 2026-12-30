// The background of Night Walk: standing on a small bridge at night, looking
// along the road to where it bends off into the trees, in pixel art. Mist drifts
// between the trees, clouds cross the moon, fireflies glow over the creek, and a
// deer has stopped under the street lamp. The win: a car comes round the bend,
// its headlights sweep over the woods, the deer bounds off, and hundreds of
// fireflies go up.
//
// The scene is painted once (js/night-walk.js) and played on one small canvas
// (js/pixel-stage.js). Here each picture is put together dot by dot, from the
// painted ones: the sky, the land, the mist, then all that moves. The map that's
// painted with them says how far off each dot is, so that things go behind the
// trees and the rails, and so that the headlights light what's in front of them.

import { seeded } from './bg-kit.js';
import { pixelStage, pixelWin } from './pixel-stage.js';
import {
  ANY,
  BEAM,
  CREEK,
  CREEKS,
  DEER_AT,
  DRIFT,
  HAZY,
  LAMPLIGHT,
  LIT,
  MISTY,
  NEAR,
  SKY,
  TO_LEFT,
  TO_RIGHT,
  TO_US,
  UP,
  clamp,
  creekAt,
  grain,
  mix,
  nightView,
  noise,
  onTheRoad,
  rise,
  shade,
  steps,
  unpacked,
} from './night-walk.js';

/** Up from 0 to 1 between a and b, and down again between c and d (seconds). */
const swell = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));

// ---------------- a picture that's being put together ----------------

/**
 * A picture w by h dots: { dots: red, green, blue and 255 for each, w, h }, with
 *   put(i, j, z, colour, a)   a colour on a dot, unless something nearer than z metres is there (map: see
 *                             js/night-walk.js; none: nothing is). a: how strong (left out: all of it)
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

// ---------------- the sky ----------------

/**
 * The sky of a view, onto the dots of a picture where the map has nothing: paint(dots, t) paints it if its
 * clouds have moved by a dot since the last time, and says whether it did.
 */
export function nightSky(v, map, drift) {
  const { w, line } = v;
  const [mx, my, mq] = v.moon;
  const rows = Math.min(v.h, Math.ceil(line * 1.1));
  // for each of its dots: its light, how much the moon lights a cloud there, and is it the moon's?
  const light = new Float32Array(w * rows);
  const lit = new Float32Array(w * rows);
  const moon = new Map();
  for (let n = 0, j = 0; j < rows; j++)
    for (let i = 0; i < w; i++, n++) {
      if (map?.[n * 4]) continue;
      const far = Math.sqrt((i - mx) ** 2 + (j - my) ** 2) / mq;
      light[n] = 0.06 + 0.36 * Math.min(1, j / line) ** 2 + 0.3 / (1 + far ** 2 / 5);
      lit[n] = 0.55 + 1.5 / (1 + far / 3);
      if (far <= 1 + 0.3 / mq) moon.set(n, moonAt(i - mx, j - my, mq));
    }
  let last = null;
  /** Paint it, if its clouds have moved. */
  return (dots, t) => {
    const on = Math.floor(t * 0.9) + 140; // how far the clouds have drifted (140: it begins with good ones)
    if (on === last) return false;
    last = on;
    for (let n = 0, j = 0; j < rows; j++) {
      const row = Math.min(j, drift.h - 1) * DRIFT;
      const swing = 0.06 * Math.sin(j / 20) - 0.54;
      for (let i = 0; i < w; i++, n++) {
        if (!light[n]) continue; // (something's in front of it)
        const thick = Math.max(0, drift.dots[(row + ((i + on) % DRIFT)) * 4] / 255 + swing);
        const c = moon.has(n)
          ? mix(moon.get(n), SKY[6], steps(Math.min(0.55, thick * 3), i, j))
          : shade(SKY, light[n] + Math.min(0.13, thick * 1.1) * lit[n], i, j);
        dots[n * 4] = c[0];
        dots[n * 4 + 1] = c[1];
        dots[n * 4 + 2] = c[2];
      }
    }
    return true;
  };
}
/** The moon's colour, x and y dots from its middle; q: its size. It has seas, and a darker edge. */
function moonAt(x, y, q) {
  const seas =
    noise((x / q) * 1.7 + 9, (y / q) * 1.7 + 4, 3) * 0.6 +
    noise((x / q) * 3.6 + 19, (y / q) * 3.6 + 8, 4) * 0.4;
  if ((x + 2) ** 2 + (y + 2) ** 2 > (q + 0.1) ** 2 && x + y > 0) return SKY[9];
  return seas < 0.36 ? mix(SKY[9], SKY[8], 0.25) : seas < 0.47 ? SKY[9] : SKY[10];
}

/** The stars of a view: [column, row, how bright (6, 8 or 10 in SKY), when it twinkles, is it a big one?] each. */
function starsOver(v, map) {
  const r = seeded(5);
  const stars = [];
  for (let n = 0; n < (v.w * v.line) / 200; n++) {
    const [i, j, b] = [Math.floor(r() * v.w), Math.floor(r() ** 1.3 * v.line * 0.85), r()];
    const nearMoon = Math.hypot(i - v.moon[0], j - v.moon[1]) < v.moon[2] * 2.2;
    if (nearMoon || map[(j * v.w + i) * 4]) continue;
    stars.push([i, j, b > 0.93 ? 10 : b > 0.6 ? 8 : 6, r() * 40, b > 0.96]);
  }
  return stars;
}
/** Those stars on a picture, twinkling. */
function drawStars(pic, stars, t) {
  for (const [i, j, bright, when, big] of stars) {
    const dim = Math.sin(t * (0.8 + (when % 1)) + when);
    pic.put(i, j, 200, SKY[bright - (dim > 0.7 ? 3 : dim > 0.2 ? 1 : 0)]);
    if (big && dim < 0.2)
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) pic.put(i + a, j + b, 200, SKY[6]); // prettier-ignore
  }
}

// ---------------- the mist ----------------

/**
 * The mist in a view: drifts that lie between the trees. Each: how far off it is (z), its rows (top to low), how
 * fast it goes, which noise it's made of (n), and for each of its dots how strong it is there (0: nothing of it is
 * seen) and how much of the lamp's glow it has.
 */
function mistIn(v, map) {
  const drifts = [
    [68, 70, 7, 0, 0.8, 0.8],
    [52, 52, 3.4, 0.2, 0.6, 1.3],
    [42, 42, 3.4, 0.2, 0.5, 1.9],
    [33.5, 33.5, 3.4, 0.2, 0.35, 2.6],
  ];
  /** One of them, worked out for this view. */
  const drift = ([z, at, up, down, strength, speed], n) => {
    const top = Math.max(0, Math.round(v.sy(rise(at) + up, at)));
    const low = Math.min(v.h, Math.round(v.sy(rise(at) - down, at)) + 2);
    const strong = new Float32Array(v.w * (low - top));
    const glow = new Float32Array(v.w * (low - top));
    for (let m = 0, j = top; j < low; j++) {
      const here = strength * Math.sin(Math.PI * ((j - top) / (low - top)) ** 0.8 * 0.92);
      for (let i = 0; i < v.w; i++, m++) {
        const near = map[(j * v.w + i) * 4];
        if (near && unpacked(near) < z) continue;
        const g = v.glow(i, j, 1.6);
        strong[m] = here * (0.55 + g * 0.8);
        glow[m] = clamp(g * 1.3);
      }
    }
    return { z, top, low, strong, glow, speed, n: 1 + (n % 3) };
  };
  return drifts.map(drift);
}
/** That mist over a picture. lamp: how bright the street lamp is; beam(i, j, z): the headlights on it (or null). */
function drawMist(pic, mist, drift, t, lamp, beam) {
  const { dots, w } = pic;
  for (const { z, top, low, strong, glow, speed, n } of mist) {
    const on = Math.floor(t * speed) + 90 * n;
    for (let m = 0, j = top; j < low; j++) {
      const row = ((j - top) % MISTY) * DRIFT;
      for (let i = 0; i < w; i++, m++) {
        if (!strong[m]) continue;
        const thick = drift.dots[(row + ((i + on) % DRIFT)) * 4 + n] / 255;
        let a = strong[m] * clamp((thick - 0.3) * 2.6);
        const car = beam ? beam(i, j, z) : 0;
        if (car) a = Math.min(0.85, a * (1 + car) + car * strong[m] * thick * 0.5);
        a = steps(a, i, j);
        if (!a) continue;
        const k = (j * w + i) * 4;
        for (let c = 0; c < 3; c++) {
          const own = HAZY[2][c] + (LIT[2][c] - HAZY[2][c]) * glow[m] * lamp;
          dots[k + c] += (own + (BEAM[2][c] - own) * Math.min(1, car) - dots[k + c]) * a;
        }
      }
    }
  }
}

// ---------------- the lamp ----------------

/** How bright the street lamp is: it flickers for a moment now and then. */
export function lampAt(t) {
  const s = t % 19;
  if (s > 11 && s < 11.12) return 0.45;
  if (s > 11.25 && s < 11.34) return 0.7;
  if (s > 11.6 && s < 11.85) return 0.3;
  return 1;
}

// ---------------- the deer ----------------
// Rows of dots: x its coat, l its tail, e an eye that shines. It faces left.
const LEGS = ['..x.x..x.x..', '..x.x..x.x..', '..x.x..x.x..'];
const BODY = ['..xxxxxxxx..', '..xxxxxxxxl.', '..xxxxxxxx..'];
const DEER = {
  stand: ['x...x.......', 'xx.xx.......', '..xx........', '.xxx........', 'xxxx........', ...BODY, ...LEGS],
  ear: ['x...x.......', 'xx.xx.......', '..xxx.......', '.xxx........', 'xxxx........', ...BODY, ...LEGS],
  tail: [
    ...['x...x.......', 'xx.xx.......', '..xx........', '.xxx......l.', 'xxxx......l.'],
    ...['..xxxxxxxxl.', '..xxxxxxxx..', '..xxxxxxxx..', ...LEGS],
  ],
  look: ['x...x.......', '.x.x........', 'xxxxx.......', '.exe........', '.xxx........', ...BODY, ...LEGS],
  graze: [
    ...['............', '............', '............', '............', '............'],
    ...['..xxxxxxxx..', '.xxxxxxxxxl.', 'xx.xxxxxxx..', 'xxx.x..x.x..', 'xxx.x..x.x..', '.xx.x..x.x..'],
  ],
  chew: [
    ...['............', '............', '............', '............', '............'],
    ...['..xxxxxxxx..', 'xxxxxxxxxxl.', 'xxxxxxxxxx..', 'xxx.x..x.x..', '..x.x..x.x..', '..x.x..x.x..'],
  ],
  step: [
    ...['x...x.......', 'xx.xx.......', '..xx........', '.xxx........', 'xxxx........', ...BODY],
    ...['..xx...xxx..', '.x..x..x..x.', '.x..x.x...x.'],
  ],
  gather: [
    ...['x...x.......', 'xx.xx.......', '..xx........', '.xxx......l.', 'xxxxxxxxxx..'],
    ...['..xxxxxxxx..', '..xxxxxxxx..', '...xx..xx...', '...x.xx.x...'],
  ],
  leap: [
    ...['x...x.........', 'xx.xx.........', '..xx..........', '.xxx.......l..', 'xxxxxxxxxxxx..'],
    ...['..xxxxxxxxxx..', '.xxxxxxxxxxx..', 'xx........xxx.', 'x...........xx'],
  ],
};
/**
 * The deer on a picture, its feet in the middle of (i, j), z metres off. pose: one of DEER; flip: it faces
 * right; light: how much of the headlights it's in; a: how clearly it's there.
 */
export function drawDeer(pic, pose, i, j, z, { flip = false, light = 0, a = 1 } = {}) {
  const rows = DEER[pose];
  const wide = rows[0].length;
  const [left, top] = [Math.round(i - 6), Math.round(j) - rows.length];
  for (let y = 0; y < rows.length; y++)
    for (let x = 0; x < wide; x++) {
      const what = rows[y][flip ? wide - 1 - x : x];
      if (what === '.') continue;
      const own = what === 'l' ? LIT[1] : what === 'e' ? LIT[light ? 3 : 2] : NEAR[0];
      const lit = what === 'x' ? mix(BEAM[0], BEAM[1], y < 6 ? 0.45 : 0) : BEAM[3];
      pic.put(left + x, top + y, z, mix(own, lit, Math.min(0.9, light)), a);
    }
}
/** What the deer does while nothing happens: it looks round, at us, and at the grass by the road. */
export function deerPose(t) {
  const s = t % 24;
  if (s < 6) return s > 2.3 && s < 2.6 ? 'ear' : 'stand';
  if (s < 9.5) return 'look';
  if (s < 10.2) return 'stand';
  if (s < 16.2) return Math.floor(s * 1.6) % 3 ? 'graze' : 'chew';
  if (s < 17) return 'stand';
  if (s < 20) return s > 18.6 && s < 18.9 ? 'ear' : 'look';
  return s > 21 && s < 21.9 && Math.floor(s * 6) % 2 ? 'tail' : 'stand';
}
/** What it does in a win: it bounds off to the left, and comes back when the car has gone. [pose, x, how high, options], or null: away. */
export function deerFlight(win) {
  if (win < 0.4) return ['look', DEER_AT.x, 0, {}];
  if (win < 1.5) {
    const t = (win - 0.4) / 1.1;
    const bound = (t * 3.5) % 1; // it leaves in three and a half bounds
    return [
      bound > 0.16 && bound < 0.84 ? 'leap' : 'gather',
      DEER_AT.x - t * 12,
      Math.sin(Math.PI * bound) * 0.9,
      { a: clamp((1 - t) / 0.15) },
    ];
  }
  if (win < 3.05) return null;
  if (win > 3.9) return ['stand', DEER_AT.x, 0, {}];
  const t = (win - 3.05) / 0.85;
  return [
    Math.floor(win * 9) % 2 ? 'step' : 'stand',
    -3.4 + (DEER_AT.x + 3.4) * t,
    0,
    { flip: true, a: clamp(t / 0.3) },
  ];
}

// ---------------- the fireflies ----------------

const FLY = [232, 255, 224];
const FLY_GLOW = [96, 214, 180];
/** A firefly at a dot, z metres off; one: how many dots a metre is there. bright: 0 to 1. */
function drawFly(pic, i, j, z, one, bright) {
  if (bright <= 0.08) return;
  const [x, y] = [Math.round(i), Math.round(j)];
  const big = one > 17 ? 2 : 1; // (one that's close by)
  for (let b = -1; b <= big; b++)
    for (let a = -1; a <= big; a++) {
      const [inX, inY] = [a >= 0 && a < big, b >= 0 && b < big];
      if (inX && inY) pic.put(x + a, y + b, z, mix(FLY_GLOW, FLY, bright), Math.min(1, bright * 1.3));
      else if (inX || inY) pic.put(x + a, y + b, z, FLY_GLOW, bright * 0.42);
    }
}
/**
 * The fireflies in a view: `few`, which are always about, and `many`, which go up in a win. Each is somewhere
 * over the creek or the grass, not on the bridge: x and z, and how it goes from there.
 */
export function fliesIn(v) {
  const r = seeded(11);
  /** One of them. near: how much rather it's close by. */
  const one = (near) => {
    const across = ((r() - 0.5) * v.w * 1.04) / v.far;
    const least = Math.min(30, Math.max(7, 3.8 / Math.abs(across)));
    const z = least + r() ** near * (34 - least);
    return { x: v.eye.x + across * z, z, up: r(), when: r() * 40, sway: 0.25 + r() * 0.5, at: r() };
  };
  const few = Array.from({ length: Math.round(8 + v.w / 26) }, () => one(1.4));
  const many = Array.from({ length: Math.round(140 + v.w * 0.5) }, () => one(2.4));
  return { few, many };
}
/** The few on a picture, wandering, each glowing now and then. */
export function drawFew(pic, v, flies, t) {
  for (const { x, z, up, when, sway } of flies) {
    const glows = Math.sin(t * (0.7 + up * 0.5) + when);
    if (glows < 0.1) continue;
    const y = rise(z) + (z < 17 ? -1.4 : 0.3) + up * 2.2 + Math.sin(t * 0.6 + when) * 0.3;
    const i = v.sx(x + Math.sin(t * 0.43 + when * 3) * sway * 1.6, z);
    drawFly(pic, i, v.sy(y, z), z, v.far / z, Math.min(1, (glows - 0.1) * 1.6));
  }
}
/** The many, `win` seconds into a win: they go up from the creek and the grass, past the trees and into the sky. */
export function drawMany(pic, v, flies, win) {
  for (const { x, z, up, when, sway, at } of flies) {
    const age = (win - 1 - at * 1.2) / 1.7;
    if (age <= 0 || age >= 1) continue;
    const from = v.sy(rise(z) + (z < 17 ? -2.6 : 0), z);
    const to = v.line * (0.04 + 0.86 * up); // (anywhere in the sky, or in front of the woods)
    const j = from + (to - from) * (1 - (1 - age) ** 1.7);
    const bright = swell(age, 0, 0.12, 0.7, 1) * (0.72 + 0.28 * Math.sin(win * 9 + when));
    drawFly(pic, v.sx(x + Math.sin(win * 2.2 + when) * sway * (0.4 + age), z), j, z, v.far / z, bright);
  }
}

// ---------------- the car ----------------

/** Where the car is `win` seconds into a win: { x, z, way: where it's heading, bend: how far round the bend it still is, bright }. */
function carAt(win) {
  if (win < 0.1 || win > 2.8) return null;
  const s = win < 1.9 ? 50 - ((win - 0.1) / 1.8) * 31 : 19 - ((win - 1.9) / 0.9) * 18.6;
  return {
    ...onTheRoad(-1.5, s),
    bend: Math.max(0, (s - 18.5) / 22),
    bright: swell(win, 0.1, 0.5, 2.7, 2.8),
  };
}
/**
 * How much of a car's headlights falls on a point (0: none, 1: all): x to the right, y up, z on; faces: which
 * way it faces (see js/night-walk.js).
 */
function headlights(car, x, y, z, faces = ANY) {
  const dx = x - car.x;
  const dz = z - car.z;
  const front = dx * car.way[0] + dz * car.way[1];
  const square = dx * dx + dz * dz + 0.01;
  // (most points aren't in front of it: they're turned away here, with the least work)
  if (front <= 0 || front * front < 0.49 * square) return 0;
  if (
    (faces === TO_US && dz > 0) ||
    (faces === TO_LEFT && dx < 0) ||
    (faces === TO_RIGHT && dx > 0) ||
    (faces === UP && y > 0.8)
  )
    return 0;
  const d = Math.sqrt(square);
  const ahead = front / d;
  const cone = clamp((ahead - 0.7) / 0.24);
  let light = (cone * cone * (3 - 2 * cone) * 1.5 * car.bright) / (1 + (d / 19) ** 2);
  light *= clamp(1.3 - (y - rise(z)) / (1.3 + d * 0.4)); // (they point at the road, more than up)
  // while it's still round the bend, the trees there let only some of it through
  if (car.bend > 0.35 && d > 3) {
    const gap = 0.25 + 0.75 * clamp((noise(Math.atan2(dx, -dz) * 21 + 60, 3, 7) - 0.36) * 5);
    light *= 1 + (gap - 1) * clamp((car.bend - 0.35) * 3);
  }
  return light;
}

// the car's colours
const PAINT = [20, 46, 60];
const ROOF = [52, 104, 116]; // (and its edges)
const GLASS = [9, 24, 38];
const INSIDE = [3, 8, 16];
/** The colour of the car's front, u metres to the right of its middle and y up, or null: nothing there. */
function carFront(u, y) {
  const side = Math.abs(u);
  if (y < 0) return null;
  if (y < 0.26) return (side > 0.56 && side < 0.82) || (y > 0.16 && side < 0.82) ? INSIDE : null; // wheels
  if (y < 0.86) {
    if (side > 0.88) return null;
    if (y > 0.8) return ROOF;
    if (side < 0.42 && y > 0.5 && y < 0.72) return Math.floor(y * 26) % 2 ? INSIDE : PAINT; // its grille
    return side < 0.19 && y > 0.32 && y < 0.44 ? ROOF : PAINT;
  }
  const half = 0.78 - (y - 0.86) * 0.26;
  if (y > 1.48 || side > half) return null;
  if (y > 1.4 || side > half - 0.08) return ROOF;
  // who's driving: a round head with two ears
  const from = Math.abs(u - 0.32);
  const driver = Math.hypot(from, y - 1.06) < 0.16 || (Math.abs(from - 0.11) < 0.05 && y > 1.12 && y < 1.3);
  return driver ? INSIDE : GLASS;
}
/** The car on a picture, and the glare of its lights when they point at us. */
function drawCar(pic, v, car) {
  const { x, z, way, bright } = car;
  if (z < 1.6) return;
  const one = v.far / z; // dots to a metre there
  const foot = v.sy(rise(z), z);
  const mid = v.sx(x, z);
  const slim = Math.max(0.35, -way[1]); // (seen from the side, its front is narrower)
  if (one > 4)
    for (let j = Math.floor(foot - 1.5 * one); j <= foot; j++)
      for (let i = Math.floor(mid - one); i <= mid + one; i++) {
        const c = carFront((i + 0.5 - mid) / one / slim, (foot - j) / one);
        if (c) pic.put(i, j, z, c);
      }
  const away = Math.hypot(v.eye.x - x, z);
  const atUs = Math.max(0, ((v.eye.x - x) * way[0] - z * way[1]) / away) ** 4;
  const strong = Math.max(atUs, 0.3) * bright * clamp((z - 1.6) / 4);
  const halo = clamp(one * 1.15, 5, v.h * 0.13);
  for (const side of [-0.64, 0.64]) {
    const [i0, j0] = [mid + side * slim * one, foot - 0.66 * one];
    const core = Math.max(0.8, 0.13 * one);
    for (let j = Math.floor(j0 - halo); j <= j0 + halo; j++)
      for (let i = Math.floor(i0 - halo * 1.7); i <= i0 + halo * 1.7; i++) {
        const d = Math.hypot(i - i0, j - j0);
        // a round glow, and a flat streak to each side
        const streak =
          Math.max(0, 1 - Math.abs(i - i0) / (halo * 1.7)) *
          Math.max(0, 1 - Math.abs(j - j0) / (1 + one * 0.04)) *
          0.5;
        const a = d < core ? 1 : Math.max(clamp(1 - d / halo) ** 2 * 0.8, streak);
        pic.put(
          i,
          j,
          z,
          d < core * 1.8 ? LAMPLIGHT : BEAM[2],
          steps(a * (d < core ? Math.max(0.5, strong) : strong), i, j)
        );
      }
  }
}

// ---------------- all of it ----------------

/** The branches near us as dots that sway: [column, row, red, green, blue, how far it goes]. */
function nearBranches({ w, h, dots }) {
  const found = [];
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const k = (j * w + i) * 4;
      const out = i > w / 2 ? w - i : i; // (they hang in from the picture's two sides)
      if (dots[k + 3]) found.push([i, j, [dots[k], dots[k + 1], dots[k + 2]], clamp(out / (w * 0.25)) * 1.4]);
    }
  return found;
}

/** Night Walk from its painted pictures (nightPictures), w by h dots: returns draw(ctx, t, win) (see js/pixel-stage.js). */
export function nightPlay(w, h, [now, off, inBeam, { dots: map }, near, drift]) {
  const v = nightView(w, h);
  const pic = picture(w, h, map);
  const scene = pic.dots.slice(); // the sky and the land, without what's in front of them
  const sky = nightSky(v, map, drift);
  const stars = starsOver(v, map);
  const mist = mistIn(v, map);
  const branches = nearBranches(near);
  const flies = fliesIn(v);
  const water = []; // the creek's dots: [its place, column, row, x, z]
  const byLamp = []; // the places of the dots that the lamp lights
  for (let k = 0, j = 0; j < h; j++)
    for (let i = 0; i < w; i++, k += 4) {
      if (!map[k]) continue;
      for (let c = 0; c < 3; c++) scene[k + c] = now.dots[k + c];
      if (map[k + 1] === CREEKS) {
        const z = ((v.eye.y - CREEK) * v.far) / (j + 0.5 - v.line);
        water.push([k, i, j, v.eye.x + ((i + 0.5 - v.mid) / v.far) * z, z]);
      }
      if (now.dots[k] !== off.dots[k] || now.dots[k + 1] !== off.dots[k + 1]) byLamp.push(k);
    }
  let lamp = 1; // how bright it is in `scene`
  let rippled = -1; // when the creek was painted there last

  /** The land in the car's light. */
  const light = (car) => {
    const { dots } = pic;
    for (let k = 0, j = 0; j < h; j++) {
      const down = (v.line - j - 0.5) / v.far;
      for (let i = 0; i < w; i++, k += 4) {
        if (!map[k]) continue;
        const z = unpacked(map[k]);
        const x = v.eye.x + ((i + 0.5 - v.mid) / v.far) * z;
        const a = headlights(car, x, v.eye.y + down * z, z, map[k + 2]);
        const strong = a && Math.floor(Math.min(1, a) * 5 + grain(i, j) * 0.9) / 5;
        if (strong) for (let c = 0; c < 3; c++) dots[k + c] += (inBeam.dots[k + c] - dots[k + c]) * strong;
      }
    }
  };

  /** Put it all together for a moment. */
  return (ctx, t, win) => {
    // what's still, or moves slowly, is kept in `scene`, and only painted again where it has changed
    sky(scene, t);
    const bright = win == null ? lampAt(t) : 1;
    if (bright !== lamp) {
      lamp = bright;
      for (const k of byLamp)
        for (let c = 0; c < 3; c++)
          scene[k + c] = off.dots[k + c] + (now.dots[k + c] - off.dots[k + c]) * lamp;
    }
    const ripple = Math.floor(t * 5);
    if (ripple !== rippled) {
      rippled = ripple;
      for (const [k, i, j, x, z] of water) scene.set(creekAt(v, i, j, x, z, ripple / 5), k);
    }
    pic.dots.set(scene);
    drawStars(pic, stars, t);

    const car = win == null ? null : carAt(win);
    if (car) light(car);
    /** The headlights on a bit of mist at a dot, z metres off. */
    const onMist = (i, j, z) =>
      headlights(car, v.eye.x + ((i - v.mid) / v.far) * z, v.eye.y + ((v.line - j) / v.far) * z, z);
    drawMist(pic, mist, drift, t, lamp, car && onMist);

    const deer = win == null ? [deerPose(t), DEER_AT.x, 0, {}] : deerFlight(win);
    if (deer) {
      const [pose, x, up, how] = deer;
      const { z } = DEER_AT;
      const lit = car ? headlights(car, x, 1, z) : 0;
      drawDeer(pic, pose, v.sx(x, z), v.sy(rise(z) + up, z), z, { ...how, light: lit });
    }
    if (car) drawCar(pic, v, car);
    drawFew(pic, v, flies.few, t);
    if (win != null) drawMany(pic, v, flies.many, win);
    for (const [i, j, c, far] of branches)
      pic.put(i, j + Math.round(Math.sin(t * 0.8 + i * 0.03) * far), 0, c);
    pic.show(ctx);
  };
}

/** The theme's background (see js/pixel-stage.js). (Its six pictures are painted by nightPictures in js/night-walk.js.) */
const nightWalk = () => pixelStage({ theme: 'night-walk', kind: 'nightWalk', count: 6, play: nightPlay });

export const NIGHT_DESIGNS = { 'night-walk': nightWalk };
export const NIGHT_WINS = { 'night-walk': pixelWin };
