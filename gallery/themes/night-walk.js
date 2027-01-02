/*! Night Walk, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A road at night, in pixel art: you're standing on a small bridge with
// concrete guard rails, looking to where the road bends off into the trees.
// Mist drifts between them, clouds cross the moon, fireflies glow over the
// creek, and a deer has stopped under the street lamp. It's painted dot by dot,
// by a script, on small canvases.
//
// To use it in a project of your own, copy this file and night-walk.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="night-walk.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, fir } from './night-walk.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = fir(200); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, deer, moon, lamp, fireflies, fir, car, bridge,
// pine, oak, woods, reflectorPost, firefly.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. (Put on a page, it's painted and then played: see <night-walk-view> below.) */
export const background = (W, H) =>
  `<div class="night-walk night-walk-scene" style="width:${fx(W)}px;height:${fx(H)}px">${view('scene', W, H, clamp(Math.round(H / LINES), 2, 8))}</div>`;

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. A car comes round
 * the bend: its headlights sweep over the woods, the rails and the road, the
 * deer bounds off, and hundreds of fireflies go up into the sky.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  return place.querySelector('night-walk-view')?.celebrate() ?? false;
}

const WIN_MS = 4000;

/** Does the device, or the page, ask for less motion? */
const still = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches || !!document.querySelector('.reduce-motion');

// ---------------- one thing at a time ----------------

/** The deer under the street lamp's light, filling a box of `w` x `h` px: it looks round, at us, and at the grass. Its own win: it bounds off, and comes back. */
export const deer = (w, h) =>
  box(w, h, view('deer', w, h, clamp(Math.round(h / 25), 2, 16)), 'night-walk-cut');
/** The moon, with stars and clouds that drift past it, filling a box of `w` x `h` px. */
export const moon = (w, h) => filling('moon', w, h, 90);
/** The street lamp, `size` px high. It flickers now and then. */
export const lamp = (size) => model('lamp', size);
/** Fireflies over the creek by moonlight, filling a box of `w` x `h` px. Their own win: hundreds of them go up. */
export const fireflies = (w, h) => filling('fireflies', w, h, 100);
/** A fir, `size` px high. Its own win, like the other trees': a car's headlights pass over it. */
export const fir = (size) => model('fir', size);
/** The car, seen from the front, `size` px across. Its own win: it flashes its lights. */
export const car = (size) => model('car', size);
/** The bridge and its guard rails, filling a box of `w` x `h` px. Its own win: a car's headlights pass over it. */
export const bridge = (w, h) => filling('bridge', w, h, 110);
/** A tall pine, `size` px high. */
export const pine = (size) => model('pine', size);
/** A leafy tree, `size` px high. */
export const oak = (size) => model('oak', size);
/** The far woods, with mist drifting between the trees, filling a box of `w` x `h` px. */
export const woods = (w, h) => filling('woods', w, h, 110);
/** A little post with a reflector, like those round the bend, `size` px high. Its own win: headlights catch it. */
export const reflectorPost = (size) =>
  box(size, size, view('reflector', size, size, clamp(Math.round(size / 40), 2, 12)));
/** A firefly seen up close, `size` px across: it hovers, and its tail glows and fades. Its own win: it blinks fast. */
export const firefly = (size) =>
  box(size, size, view('firefly', size, size, clamp(Math.round(size / 30), 2, 14)));

// ---------------- how they're drawn ----------------

/**
 * The sky of a view, onto the dots of a picture where the map has nothing: paint(dots, t) paints it if its
 * clouds have moved by a dot since the last time, and says whether it did. list: the sky's shades, from dark to light
 * (Alleycat's city has another sky).
 */
function nightSky(v, map, drift, list = SKY) {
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
      lit[n] = 0.55 + 1.15 / (1 + far / 3);
      if (far <= 1 + 0.3 / mq) moon.set(n, moonAt(i - mx, j - my, mq, list));
    }
  let last = null;
  /** Paint it, if its clouds have moved. */
  return (dots, t) => {
    const on = Math.floor(t * 0.9) + 194; // how far the clouds have drifted (194: it begins with good ones)
    if (on === last) return false;
    last = on;
    for (let n = 0, j = 0; j < rows; j++) {
      const row = Math.min(j, drift.h - 1) * DRIFT;
      const swing = 0.06 * Math.sin(j / 20) - 0.54;
      for (let i = 0; i < w; i++, n++) {
        if (!light[n]) continue; // (something's in front of it)
        const thick = Math.max(0, drift.dots[(row + ((i + on) % DRIFT)) * 4] / 255 + swing);
        const c = moon.has(n)
          ? mix(moon.get(n), list[6], steps(0.5 * (1 - Math.exp(thick * -7)), i, j))
          : shade(list, light[n] + 0.14 * (1 - Math.exp(thick * -6)) * lit[n], i, j);
        dots[n * 4] = c[0];
        dots[n * 4 + 1] = c[1];
        dots[n * 4 + 2] = c[2];
      }
    }
    return true;
  };
}

/** The moon's colour, x and y dots from its middle; q: its size; list: the sky's shades. It has seas, and a darker edge. */
function moonAt(x, y, q, list) {
  const seas =
    noise((x / q) * 1.7 + 9, (y / q) * 1.7 + 4, 3) * 0.6 +
    noise((x / q) * 3.6 + 19, (y / q) * 3.6 + 8, 4) * 0.4;
  if ((x + 2) ** 2 + (y + 2) ** 2 > (q + 0.1) ** 2 && x + y > 0) return list[9];
  return seas < 0.36 ? mix(list[9], list[8], 0.25) : seas < 0.47 ? list[9] : list[10];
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

/** How bright the street lamp is: it flickers for a moment now and then. */
function lampAt(t) {
  const s = t % 19;
  if (s > 11 && s < 11.12) return 0.45;
  if (s > 11.25 && s < 11.34) return 0.7;
  if (s > 11.6 && s < 11.85) return 0.3;
  return 1;
}

// Rows of dots: x its coat, h its back in the lamp's light, l its tail, e an eye that shines. It faces left.
const ANTLERS = ['x..x..x.........', 'x..x..x.........', '.xxx.xx.........', '...xxx..........'];

const HEAD = [...ANTLERS, '..xxxxx.........', 'xxxxx...........', '.xxxxx..........', '....xxx.........'];

const BODY = ['....xxxhhhhhh...', '.....xxxxxxxxxl.', '.....xxxxxxxxxl.', '......xxxxxxxx..'];

const LEGS = ['......xx...xxx..', '......x.x..x.x..', '......x.x..x.x..', '......x.x..x.x..'];

const NONE = '................';

// prettier-ignore
const DEER = {
  stand: [...HEAD, ...BODY, ...LEGS],
  ear: [...HEAD.slice(0, 3), '...xxx.x........', '..xxxxx.........', ...HEAD.slice(5), ...BODY, ...LEGS],
  tail: [...HEAD.slice(0, 7), '....xxx......l..', '....xxxhhhhhhl..', '.....xxxxxxxxx..', ...BODY.slice(2), ...LEGS],
  look: [
    '.x.....x........', '.x.x.x.x........', '..xx.xx.........', '...xxx..........',
    '.xxxxxxx........', '...exe..........', '...xxx..........', '....xxx.........',
    ...BODY, ...LEGS,
  ],
  graze: [
    ...Array(8).fill(NONE),
    '.......hhhhhh...', 'x..x.xxxxxxxxxl.', 'xx.xxxxxxxxxxxl.', '.xxxxxxxxxxxxx..',
    '..xxx.xx...xxx..', '.xxxx.x.x..x.x..', 'xxx...x.x..x.x..', 'xx....x.x..x.x..',
  ],
  chew: [
    ...Array(5).fill(NONE),
    'x..x............', 'x..x............', '.xxx............',
    '..xxxxxhhhhhh...', 'xxxxxxxxxxxxxxl.', '.xxxxxxxxxxxxxl.', '......xxxxxxxx..',
    ...LEGS,
  ],
  step: [...HEAD, ...BODY, '......xx...xxx..', '.....x..x.x...x.', '.....x..x.x...x.', '....x..x..x..x..'],
  gather: [
    ...HEAD.slice(0, 6), '.xxxxx.......l..', '....xxxhhhhh.l..', '....xxxxxxxxxx..', '.....xxxxxxxxx..',
    '......xxxxxxxx..', '.......xx.xxx...', '......x.xxx.x...', '......x.x.x.x...',
  ],
  leap: [
    'x..x..x...........', 'x..x..x...........', '.xxx.xx...........', '...xxx............',
    '..xxxxx.......l...', 'xxxxx.........l...', '.xxxxxhhhhhhhxx...', '....xxxxxxxxxxxx..',
    '...xxxxxxxxxxxxx..', '..xx.xxxxxx..xxxx.', 'xx.xx..........xxx', 'x.x..............x',
  ],
};

/**
 * The deer on a picture, its feet in the middle of (i, j), z metres off. pose: one of DEER; flip: it faces
 * right; light: how much of the headlights it's in; a: how clearly it's there.
 */
function drawDeer(pic, pose, i, j, z, { flip = false, light = 0, a = 1 } = {}) {
  const rows = DEER[pose];
  const wide = rows[0].length;
  const [left, top] = [Math.round(i - 9), Math.round(j) - rows.length];
  for (let y = 0; y < rows.length; y++)
    for (let x = 0; x < wide; x++) {
      const what = rows[y][flip ? wide - 1 - x : x];
      if (what === '.') continue;
      const own = what === 'l' ? LIT[1] : what === 'e' ? LIT[light ? 3 : 2] : what === 'h' ? LIT[0] : NEAR[0];
      const lit = 'xh'.includes(what)
        ? mix(BEAM[0], BEAM[1], y < 8 ? 0.45 : what === 'h' ? 0.7 : 0)
        : BEAM[3];
      pic.put(left + x, top + y, z, mix(own, lit, Math.min(0.9, light)), a);
    }
}

/** What the deer does while nothing happens: it looks round, at us, and at the grass by the road. */
function deerPose(t) {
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
function deerFlight(win) {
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
function fliesIn(v) {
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
function drawFew(pic, v, flies, t) {
  for (const { x, z, up, when, sway } of flies) {
    const glows = Math.sin(t * (0.7 + up * 0.5) + when);
    if (glows < 0.1) continue;
    const y = rise(z) + (z < 17 ? -1.4 : 0.3) + up * 2.2 + Math.sin(t * 0.6 + when) * 0.3;
    const i = v.sx(x + Math.sin(t * 0.43 + when * 3) * sway * 1.6, z);
    drawFly(pic, i, v.sy(y, z), z, v.far / z, Math.min(1, (glows - 0.1) * 1.6));
  }
}

/** The many, `win` seconds into a win: they go up from the creek and the grass, past the trees and into the sky. */
function drawMany(pic, v, flies, win) {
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
 * way it faces.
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

const ROOF = [52, 104, 116];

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

/** Night Walk from its painted pictures (nightPictures), w by h dots: returns draw(ctx, t, win). */
function nightPlay(w, h, [now, off, inBeam, { dots: map }, near, drift]) {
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

// each from dark to light
const SKY = colours(
  '#040a1a #071126 #0a1a35 #0d2645 #113556 #164a68 #1e6479 #2a8090 #42a0a6 #74c6c2 #b8ebe4'
);

const GRASS = colours('#030a15 #05121f #071b2b #0a2838 #0e3847 #155058 #207069 #35957f #63bd9d #a4e3c4');

const ROAD = colours('#070d1b #0b1426 #101c32 #17273f #20354f #2c4862 #3d6177 #56818f #7eaaaf #b4d8d0');

const STONE = colours('#0a1224 #111d33 #1a2b45 #263d59 #37546f #4d7088 #6b91a2 #90b3ba #bddad6 #e4f6ec');

const WATER = colours('#040c1b #071629 #0b2239 #10334d #174a62 #21677a #349091 #66bfb3 #aee8d6');

const YELLOW = colours('#141f2e #22323f #38505a #56726f #7d9d8c #b0cfae #def2d2');

const WHITE = colours('#14213a #223651 #35526b #51788c #7aa5ae #a9d0cc #d9f3e8');

// A tree has four shades: shadow, leaves, light, edge. They go over to the mist's the further off it is...
const NEAR = colours('#030913 #06141f #0b2430 #14404a');

const HAZY = colours('#14425a #194f66 #216375 #2f7f88');

const LIT = colours('#0f566a #1a7583 #3ba3a8 #97e2dc');

const BEAM = colours('#2a565f #5b9490 #a9d8c6 #f0fff0');

const LAMPLIGHT = [242, 255, 246];

const END = 17;

const HALF = 3;

const TURN = 22;

const STARTS = END + 1.5;

const SLOPE = 0.08;

const CREEK = -3.6;

const LAMP = { x: 0.2, z: 35, y: 7.6 };

const DEER_AT = { x: 3.1, z: 31 };

/** How high the ground is, z metres on. */
const rise = (z) => Math.max(0, Math.min(z, 70) - END) * SLOPE;

/** How far a point is from the road's middle (to the right of it), and how far along the road it is. */
function along(x, z) {
  const on = z - STARTS;
  if (on <= 0) return [x, z];
  return [TURN - Math.hypot(x - TURN, on), STARTS + TURN * Math.atan2(on, TURN - x)];
}

/** The other way round: the point `off` metres to the right of the road's middle, s metres along it, and the way back. */
function onTheRoad(off, s) {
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
function nightView(w, h) {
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

// What a dot of the map says: how far off it is, what it is, and which way it faces.
const LAND = 1;

const CREEKS = 2;

const ANY = 0;

const TO_US = 1;

const TO_RIGHT = 2;

const TO_LEFT = 3;

const UP = 4;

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
function paintFir(s, r, x, base, tall, half, light) {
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
function clump(s, x, y, rx, ry, light, own, low = 0.6) {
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
function leafy(s, r, x, base, tall, half, light, pine = false) {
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
  if (kind === 'fir') paintFir(s, r, x, base, tall, tall * (0.17 + r() * 0.05), light);
  else leafy(s, r, x, base, tall, tall * (kind === 'pine' ? 0.2 : 0.3), light, kind === 'pine');
}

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

const TO_MOON = [-0.62, 0.8, 0.62];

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
function creekAt(v, i, j, x, z, t) {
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

/** The street lamp: a pole at column `at` from row `top` to row `low`, an arm to its light at (lx, ly). reach: how far it shines, in dots. */
function streetLamp(s, at, top, low, lx, ly, reach) {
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
function reflector(s, at, top, low, thick) {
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
function bough(s, r, x, y, dir, long) {
  for (let n = 0; n < 26; n++) {
    const t = n / 25;
    const q = ((6 + 9 * Math.sin(Math.PI * Math.min(1, t * 1.1))) * long) / 60;
    const [i, j] = [x + dir * t * long + r() * 6 - 3, y + t * t * long * 0.34 + r() * 8 - 4];
    clump(s, Math.round(i), Math.round(j), q, q * 0.55, {}, 300 + n, 0);
  }
}

const DRIFT = 800;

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
      // (a cloud's edges wander up and down, or they'd follow the noise's own squares)
      const up = (noise((i / DRIFT) * 44, j / 9, 61, 44) - 0.5) * 1.5;
      dots[k] = 255 * round(i, (j * 3) / 34 + up, 5, 16);
      if (j >= MISTY) continue;
      for (let n = 0; n < 3; n++) dots[k + 1 + n] = 255 * round(i, j / 5, 21 + n * 4, 22);
    }
  return { w: DRIFT, h, dots };
}

const MISTY = 64;

/**
 * Night Walk's pictures, w by h dots, each { w, h, dots }: the four of its sheet (as it is, with the lamp
 * off, in headlights, and the map), the branches near us (apart, as they sway), and what drifts.
 */
function nightPictures(w, h) {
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

/** Random numbers from 0 to 1, always the same ones. */
function dice(seed) {
  let n = seed;
  /** The next one. */
  return () => {
    n = (n * 1664525 + 1013904223) >>> 0;
    return n / 4294967296;
  };
}

/** A number from 0 to 1 that belongs to the place (x, y), in whole numbers. s: another set of them. */
function chance(x, y, s = 0) {
  let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s + 11, 2146249080);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

/** From 0 to 1, but gentle at both ends. */
const eased = (t) => t * t * (3 - 2 * t);

/** Soft noise from 0 to 1: hills and dips about 1 wide. across: after how many it comes round again. */
function noise(x, y, s = 0, across = 0) {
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

/** A number, kept between two others. */
const clamp = (v, low = 0, high = 1) => Math.max(low, Math.min(high, v));

/** Up from 0 to 1 between a and b, and down again between c and d. */
const swell = (t, a, b, c, d) => clamp(Math.min((t - a) / (b - a), (d - t) / (d - c)));

/** Colours as [red, green, blue], from "#0a1b2c #..." */
function colours(list) {
  return list.split(' ').map((c) => [1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16)));
}

/** A colour between two: t of the way from a to b. */
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

// How much light a dot needs to go up a shade: in a fixed pattern of 4 by 4, so that shades run into
// each other in dots.
const PATTERN = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

/** That much, for the dot (i, j): 0 to 1. */
const grain = (i, j) => PATTERN[(j & 3) * 4 + (i & 3)];

/** One of a list of shades: v from 0 to 1. soft: how far they run into each other. */
function shade(list, v, i, j, soft = 1) {
  const last = list.length - 1;
  return list[clamp(Math.floor(clamp(v) * last + (grain(i, j) - 0.5) * soft * 0.8 + 0.5), 0, last)];
}

/** How strong something see-through is at a dot (a: 0 to 1): in seven even steps. */
const steps = (a, i, j) => Math.floor(clamp(a) * 7 + grain(i, j) * 0.8) / 7;

/** How far off a dot is, as a map has it: 1 to 255, finer nearby. */
const packed = (z) => clamp(Math.round(Math.sqrt(z / 110) * 255), 1, 255);

/** And back: in metres. */
const unpacked = (n) => (n / 255) ** 2 * 110;

/** The nearest of some boxes ([x from, to, y from, to, z from, to, ...]) along a line from `o` in direction `d`: [how far, which face (0: x, 1: y, 2: z), the box], or null. */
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

/**
 * A picture w by h dots: { dots: red, green, blue and 255 for each, w, h }, with
 *   put(i, j, z, colour, a)   a colour on a dot, unless something nearer than z metres is there (map: see
 *                             `plate`; none: nothing is). a: how strong (left out: all of it)
 *   show(ctx)                 onto the canvas
 */
function picture(w, h, map) {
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

const LINES = 280;

/** A new canvas w by h dots, and something drawn on it: draw(ctx). */
function sketch(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'));
  return c;
}

// ---------------- what there is to show ----------------

// A firefly in rows of dots, its wings up and down: w wings, h head, b body, g the tail that glows, l legs.
const FIREFLY = [
  [
    '..www..ww.....',
    '...wwwwww.....',
    '....wwww......',
    '..hhbbbbbgg...',
    '.hhhbbbbbgggg.',
    '..hhbbbbbgg...',
    '....l.l.l.....',
  ],
  [
    '..............',
    '..............',
    '..............',
    '..hhbbbbbgg...',
    '.hhhwwwwbgggg.',
    '..hwwwwwwgg...',
    '...wwl.l.l....',
  ],
];

/** Paint a thing on a sheet of its own: draw(sheet, random numbers, w, h). Gives it as it is, with the lamp off, in headlights, and the map. */
function onItsOwn(w, h, draw) {
  const s = sheet(w, h);
  s.at(10);
  draw(s, dice(7), w, h);
  return s.pictures;
}
/** How much of a car's headlights is on column i of a picture w dots wide, `win` seconds into a win: they pass from right to left. */
const passing = (i, w, win) =>
  win == null ? 0 : clamp(1.6 - Math.abs(i - w * (1.7 - win * 0.72)) / (w * 0.42));
/** For SHOWS: something that stands still until its win, when headlights pass over it. draw: see onItsOwn. */
const atRest = (draw) => ({
  /** It as it is, and in headlights. */
  paint(w, h) {
    const [now, , beam] = onItsOwn(w, h, draw);
    return [now, beam];
  },
  /** Shows it. */
  play(w, h, [now, beam]) {
    const paper = new ImageData(w, h);
    /** Draw it for a moment. */
    return (ctx, t, win) => {
      for (let k = 0, j = 0; j < h; j++)
        for (let i = 0; i < w; i++, k += 4) {
          const a = Math.floor(passing(i, w, win) * 5 + grain(i, j) * 0.9) / 5;
          for (let c = 0; c < 3; c++)
            paper.data[k + c] = now.dots[k + c] + (beam.dots[k + c] - now.dots[k + c]) * Math.min(1, a);
          paper.data[k + 3] = now.dots[k + 3];
        }
      ctx.putImageData(paper, 0, 0);
    };
  },
});
const MOONLIT = { air: 0.5 }; // (a tree near us is nearly black: these are as they are a bit further off)

/** A view of something in the scene from another spot: over: what's different (see nightView). */
const viewFrom = (w, h, over) => {
  const v = { ...nightView(w, h), ...over };
  /** (as in nightView) */
  v.sx = (x, z) => v.mid + ((x - v.eye.x) * v.far) / z;
  /** (as in nightView) */
  v.sy = (y, z) => v.line + ((v.eye.y - y) * v.far) / z;
  return v;
};
/** The sky, and nothing else, for `v`; its clouds are in `drift`. Returns paint(picture, t). */
function emptySky(v, drift) {
  const paint = nightSky(v, null, drift);
  const r = seeded(9);
  const stars = Array.from({ length: Math.round((v.w * v.h) / 170) }, () => [
    Math.floor(r() * v.w),
    Math.floor(r() * v.h),
    r() * 40,
    r(),
  ]);
  /** Paint it for a moment. */
  return (pic, t) => {
    paint((pic.sky ??= new Uint8ClampedArray(pic.dots)), t);
    pic.dots.set(pic.sky);
    for (const [i, j, when, b] of stars) {
      if (Math.hypot(i - v.moon[0], j - v.moon[1]) < v.moon[2] * 1.6) continue;
      const dim = Math.sin(t * (0.8 + b) + when) > 0.6;
      pic.put(i, j, 200, SKY[(b > 0.9 ? 10 : b > 0.5 ? 8 : 7) - (dim ? 3 : 0)]);
    }
  };
}

/** No lamp, so no glow. */
const noGlow = () => 0;
/** How the bridge is seen on its own: from its right-hand side, near the rail. */
const bridgeView = (w, h) =>
  viewFrom(w, h, { far: h * 1.05, line: Math.round(h * 0.14), mid: w * 0.32, eye: { x: 0.9, y: 1.75 } });
/** The woods on their own: nearer, and with no road in the way. */
const woodsView = (w, h) =>
  viewFrom(w, h, {
    far: h * 2.6,
    line: Math.round(h * 0.86),
    mid: w / 2,
    moon: [Math.round(w * 0.78), Math.round(h * 0.2), Math.round(h * 0.1)],
    glow: noGlow,
  });
/** The creek on its own, with its far bank. */
const creekView = (w, h) =>
  viewFrom(w, h, {
    far: h * 0.9,
    line: Math.round(h * 0.42),
    mid: w / 2,
    moon: [Math.round(w * 0.5), Math.round(h * 0.17), Math.max(4, Math.round(h * 0.085))],
    glow: noGlow,
  });

const SHOWS = {
  scene: { paint: nightPictures, play: nightPlay },
  deer: {
    /** The road under the lamp, big enough to see the deer on. */
    play(w, h) {
      const pic = picture(w, h);
      const back = new Uint8ClampedArray(pic.dots);
      const foot = Math.round(h * 0.82);
      for (let k = 0, j = 0; j < h; j++)
        for (let i = 0; i < w; i++, k += 4) {
          const out = Math.hypot((i - w * 0.52) / w, ((j - foot) / h) * (j > foot ? 2.4 : 0.9));
          const lit = clamp(1 - out * 1.55);
          const trunks = noise(i / 3.2, 2, 5) > 0.62 && j < foot - 2 ? 0.14 : 0;
          const c =
            j > foot - 2
              ? shade(SKY, 0.16 + lit * 0.62 + noise(i / 3, j * 1.4, 8) * 0.08, i, j, 0.8)
              : shade(SKY, 0.24 + lit * 0.44 - trunks + noise(i / 9, j / 3, 6) * 0.1, i, j, 0.8);
          back.set(c, k);
        }
      /** Draw it for a moment. */
      return (ctx, t, win) => {
        pic.dots.set(back);
        const [pose, x, up, how] = win == null ? [deerPose(t + 5), 3.1, 0, {}] : (deerFlight(win) ?? []);
        if (pose) drawDeer(pic, pose, w * 0.52 + (x - 3.1) * h * 0.16, foot + 2 - up * 7, 1, how);
        pic.show(ctx);
      };
    },
  },
  moon: {
    /** The clouds. */
    paint: (w, h) => [drifting(Math.max(h, MISTY))],
    /** The sky with a big moon. */
    play(w, h, [drift]) {
      const v = {
        ...nightView(w, h),
        line: Math.round(h * 1.15),
        moon: [Math.round(w * 0.42), Math.round(h * 0.48), Math.round(h * 0.23)],
      };
      const pic = picture(w, h);
      const sky = emptySky(v, drift);
      /** Draw it for a moment. */
      return (ctx, t) => {
        sky(pic, t * 1.6);
        pic.show(ctx);
      };
    },
  },
  lamp: {
    /** It lit, and with its light off. */
    paint(w, h) {
      const [now, off] = onItsOwn(w, h, (s) => {
        // (something for its light to fall on: mist, which fades away to all sides)
        for (let j = 0; j < h; j++)
          for (let i = 0; i < w; i++) {
            const d = Math.hypot((i - w * 0.56) / w, (j - h * 0.42) / h) * 2.3;
            if (1 - d > grain(i, j)) s.put(i, j, mix(HAZY[0], LIT[1], clamp(0.8 - d)), HAZY[0]);
          }
        streetLamp(
          s,
          Math.round(w * 0.42),
          Math.round(h * 0.06),
          h - 2,
          Math.round(w * 0.6),
          Math.round(h * 0.2),
          h * 0.4
        );
      });
      return [now, off];
    },
    /** It flickers; more, for its win. */
    play(w, h, [now, off]) {
      const paper = new ImageData(w, h);
      /** Draw it for a moment. */
      return (ctx, t, win) => {
        const lit = win == null ? lampAt(t) : win < 2.6 ? 0.2 + 0.8 * noise(win * 7, 1, 3) : 1;
        for (let k = 0; k < paper.data.length; k += 4) {
          for (let c = 0; c < 3; c++)
            paper.data[k + c] = off.dots[k + c] + (now.dots[k + c] - off.dots[k + c]) * lit;
          paper.data[k + 3] = now.dots[k + 3];
        }
        ctx.putImageData(paper, 0, 0);
      };
    },
  },
  fireflies: {
    /** The creek's far bank and its bushes, and the clouds. */
    paint(w, h) {
      const v = creekView(w, h);
      const pics = onItsOwn(w, h, (s, r) => {
        s.at(60);
        for (let i = -4; i < w + 4; i += 5)
          clump(s, i, v.line - 2, 6 + r() * 5, 5 + r() * 6, { air: 0.55 }, Math.floor(r() * 99), 0.6);
        s.at(30);
        for (let i = -4; i < w + 4; i += 4)
          clump(s, i, v.line + 3, 5 + r() * 4, 3 + r() * 3, { air: 0.12 }, Math.floor(r() * 99), 0.4);
        s.at(8);
        for (const [x, y, q] of [
          [0.02, 1.02, 0.3],
          [0.99, 1.04, 0.34],
        ])
          clump(s, Math.round(w * x), Math.round(h * y), h * q, h * q * 0.6, {}, 7, 0);
      });
      return [pics[0], pics[3], drifting(Math.max(h, MISTY))];
    },
    /** The moon on the water, and fireflies over it. */
    play(w, h, [land, { dots: map }, drift]) {
      const v = creekView(w, h);
      const pic = picture(w, h, map);
      const sky = emptySky(v, drift);
      const flies = fliesIn({ ...v, w: w * 1.2 });
      /** Draw it for a moment. */
      return (ctx, t, win) => {
        sky(pic, t);
        for (let k = 0, j = 0; j < h; j++) {
          const z = ((v.eye.y - CREEK) * v.far) / (j + 0.5 - v.line);
          for (let i = 0; i < w; i++, k += 4)
            if (map[k]) for (let c = 0; c < 3; c++) pic.dots[k + c] = land.dots[k + c];
            else if (j > v.line)
              pic.dots.set(
                creekAt(v, i, j, v.eye.x + ((i - v.mid) / v.far) * z, z, Math.floor(t * 5) / 5),
                k
              );
        }
        drawFew(pic, v, flies.few, t * 1.2);
        if (win != null) drawMany(pic, v, flies.many, win);
        pic.show(ctx);
      };
    },
  },
  fir: atRest((s, r, w, h) => paintFir(s, r, w / 2, h - 2, h * 0.94, h * 0.27, MOONLIT)),
  car: {
    /** It waits with its lights on, its driver looking out; for its win it flashes them. */
    play(w, h) {
      const one = w / 2.15; // dots to a metre
      const foot = Math.round(h * 0.86);
      const [body, glare] = [[], []]; // [its place, colour] and [its place, column, row, how strong] of each dot
      for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++) {
          const c = carFront((i + 0.5 - w / 2) / one, (foot - j) / one);
          if (c) body.push([(j * w + i) * 4, c]);
          const d = Math.min(
            ...[-0.64, 0.64].map((side) => Math.hypot(i - w / 2 - side * one, j - foot + 0.66 * one))
          );
          const a = d < 0.13 * one ? 2 : clamp(1 - d / (0.62 * one)) ** 2 * 0.8;
          if (a) glare.push([(j * w + i) * 4, i, j, a]);
        }
      /** Draw it for a moment. */
      return (ctx, t, win) => {
        const paper = new ImageData(w, h);
        const { data } = paper;
        for (const [k, c] of body) data.set([...c, 255], k);
        const lit = win == null || Math.floor(win * 4) % 2 ? 1 : 0.25;
        for (const [k, i, j, a] of glare) {
          const strong = a === 2 ? 0.35 + 0.65 * lit : steps(a * lit, i, j);
          if (!strong) continue;
          const colour = a === 2 ? LAMPLIGHT : BEAM[2];
          if (data[k + 3]) for (let c = 0; c < 3; c++) data[k + c] += (colour[c] - data[k + c]) * strong;
          else data.set([...colour, strong * 255], k);
        }
        ctx.putImageData(paper, 0, 0);
      };
    },
  },
  bridge: {
    /** The road and the rails, without the woods. */
    paint(w, h) {
      const v = bridgeView(w, h);
      const rails = guardRails();
      const [now, , beam] = onItsOwn(w, h, (s, r) => {
        for (let j = 0; j < h; j++)
          for (let i = 0; i < w; i++) s.put(i, j, shade(SKY, 0.16 + (0.2 * j) / v.line, i, j));
        ground(s, { ...v, lamp: [w * 0.2, 0] }, rails, crackLines(r));
        s.at(18);
        for (let i = -4; i < w + 6; i += 5)
          clump(s, i, v.line - 1, 7 + r() * 5, 6 + r() * 6, { air: 0.2 }, Math.floor(r() * 99), 0.4);
        railings(s, v, rails);
      });
      return [now, beam];
    },
    play: atRest().play,
  },
  pine: atRest((s, r, w, h) => leafy(s, r, w / 2, h - 2, h * 0.94, h * 0.28, MOONLIT, true)),
  oak: atRest((s, r, w, h) => leafy(s, r, w / 2, h - 2, h * 0.98, h * 0.4, MOONLIT)),
  woods: {
    /** Two rows of far trees and one that's nearer, and what drifts. */
    paint(w, h) {
      const v = woodsView(w, h);
      const pics = onItsOwn(w, h, (s, r) => {
        farWoods(s, v, r, (x, base, tall) => tall);
        s.at(50);
        for (let i = 0; i < w + 10; i += 15 + r() * 16)
          paintFir(s, r, i, h * 0.95, h * (0.36 + r() * 0.3), h * 0.12, { air: 0.42 });
        s.at(40);
        for (let i = -4; i < w + 6; i += 6)
          clump(s, i, h - 1, 8 + r() * 4, 5 + r() * 5, { air: 0.16 }, Math.floor(r() * 99), 0.2);
      });
      return [pics[0], pics[3], drifting(Math.max(h, MISTY))];
    },
    /** The mist drifts, and the clouds. */
    play(w, h, [land, { dots: map }, drift]) {
      const v = woodsView(w, h);
      const pic = picture(w, h, map);
      const sky = emptySky(v, drift);
      const low = Math.round(h * 0.96);
      const mist = [
        [68, 0.42, 2.2, 1],
        [48, 0.62, 3.8, 2],
      ].map(([z, from, speed, n]) => {
        const top = Math.round(h * from);
        const strong = new Float32Array(w * (low - top));
        for (let m = 0, j = top; j < low; j++)
          for (let i = 0; i < w; i++, m++) {
            const near = map[(j * w + i) * 4];
            if (!near || unpacked(near) > z) strong[m] = 0.85 * Math.sin((Math.PI * (j - top)) / (low - top));
          }
        return { z, top, low, strong, glow: new Float32Array(strong.length).fill(0.35), speed, n };
      });
      /** Draw it for a moment. */
      return (ctx, t) => {
        sky(pic, t);
        for (let k = 0; k < map.length; k += 4)
          if (map[k]) for (let c = 0; c < 3; c++) pic.dots[k + c] = land.dots[k + c];
        drawMist(pic, mist, drift, t, 1, null);
        pic.show(ctx);
      };
    },
  },
  firefly: {
    /** It hovers, and glows. */
    play(w, h) {
      const paper = new ImageData(w, h);
      /** Draw it for a moment. */
      return (ctx, t, win) => {
        const { data } = paper;
        data.fill(0);
        const glows = win == null ? 0.5 - 0.5 * Math.cos(t * 1.7) : Math.floor(win * 5) % 2;
        const top = Math.round(h / 2 - 4 + Math.sin(t * 1.3) * 1.4);
        const left = Math.round(w / 2 - 7);
        const colours = {
          w: SKY[9],
          h: HAZY[1],
          b: NEAR[0],
          g: mix(LIT[1], [232, 255, 224], glows),
          l: NEAR[1],
        };
        for (let k = 0, j = 0; j < h; j++)
          for (let i = 0; i < w; i++, k += 4) {
            const a = steps(clamp(1 - Math.hypot(i - left - 10, j - top - 4) / 11) * glows * 0.8, i, j);
            if (a) data.set([96, 214, 180, a * 255], k);
          }
        FIREFLY[Math.floor(t * 12) % 2].forEach((row, j) =>
          [...row].forEach(
            (what, i) => what !== '.' && data.set([...colours[what], 255], ((top + j) * w + left + i) * 4)
          )
        );
        ctx.putImageData(paper, 0, 0);
      };
    },
  },
  reflector: atRest((s, r, w, h) => {
    for (let j = 0; j < 8; j++)
      for (let i = Math.round(w * 0.2); i < w * 0.8; i++)
        if (noise(i / 1.3, 1, 4) * 8 > j)
          s.put(i, h - 1 - j, HAZY[j > 3 ? 1 : 0], HAZY[0], BEAM[j > 3 ? 1 : 0]); // (grass)
    reflector(s, Math.round(w / 2) - 2, Math.round(h * 0.16), h - 3, 4);
  }),
};

// ---------------- small helpers ----------------

let drawings = 0;
/** Give what's in a drawing (its gradients and clip paths) ids that no other drawing on the page has: they end in its number. */
function own(html, n = ++drawings) {
  return html.replace(/( id="|url\(#|href="#)([\w-]+)/g, `$1$2-${n}`);
}

/** Random numbers (0 to 1) from a seed: the same seed always gives the same ones. */
function seeded(seed) {
  let a = seed;
  return () => {
    // the next number (this way of making them is called mulberry32)
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** A number cut to 2 decimals, to keep the HTML short. */
const fx = (n) => Math.round(n * 100) / 100;

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="night-walk ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- showing them ----------------
// Every picture here is painted by the code above, a few hundred dots across at most, and shown
// big. That's done once, in a worker (a thread of its own, running this same file), so the page
// never waits for it. An element of this file's own, <night-walk-view>, then plays it for as long as it's
// on a page: a dozen times a second it puts together the pictures that were painted, and draws
// smoke, sparks and the like dot by dot. It rests while it's out of sight.

/** The HTML for something in SHOWS, `w` x `h` px, each of its dots `dot` px big. */
function view(what, w, h, dot) {
  const [across, down] = [Math.ceil(w / dot), Math.ceil(h / dot)];
  return `<night-walk-view data-shows="${what}" data-across="${across}" data-down="${down}" data-place="${fx(w)} ${fx(h)} ${dot}" style="left:${fx((w - across * dot) / 2)}px;width:${across * dot}px;height:${down * dot}px"></night-walk-view>`;
}
/** One thing from the scene, `size` px across. */
const model = (what, size) => box(size, size, view(what, size, size, clamp(Math.round(size / 90), 2, 6)));
/** Something that fills a box of `w` x `h` px, painted about `rows` dots high. */
const filling = (what, w, h, rows = LINES) =>
  box(w, h, view(what, w, h, clamp(Math.round(h / rows), 2, 8)), 'night-walk-cut');

/** A painted picture, as a canvas. */
const canvasOf = ({ w, h, dots }) => sketch(w, h, (ctx) => ctx.putImageData(new ImageData(dots, w, h), 0, 0));

const waiting = new Map(); // what's to be painted: its number -> { what, w, h, place, done }
let asked = 0; // how many things have been, so far
let busy = 0; // the number of the one that's being painted
let worker = null; // the thread that paints them, while there are any
let alone = false; // has it failed? Then they're painted on the page, a picture at a time
let idle = 0; // the timer that ends it

/** Have the pictures of something in SHOWS painted, w by h dots, and given to done(pics). Returns a function that calls it off. */
function havePainted(what, w, h, place, done) {
  if (!SHOWS[what].paint) {
    done([]);
    return () => {}; // (there's nothing to call off)
  }
  const n = ++asked;
  waiting.set(n, { what, w, h, place, done });
  paintNext();
  return () => waiting.delete(n); // (it's passed over, if it isn't being painted yet)
}
/** Start painting the next thing, if none is being painted. */
function paintNext() {
  if (busy) return;
  clearTimeout(idle);
  const [first] = waiting;
  if (!first) {
    idle = setTimeout(endWorker, 4000); // (its thread and memory are given back)
    return;
  }
  const [n, { what, w, h, place }] = first;
  busy = n;
  if (!worker && !alone)
    try {
      worker = new Worker(import.meta.url, { type: 'module' });
      worker.onmessage = ({ data }) => painted(data.n, data.pics); // (it has painted something)
      worker.onerror = noWorker; // (it couldn't be loaded, or doesn't know modules)
    } catch {
      alone = true; // (no workers here, or this file is from another site)
    }
  if (worker) worker.postMessage({ n, what, w, h, place });
  else paintHere(n, what, w, h, place);
}
/** Something has been painted: give it to whoever still wants it, and go on. */
function painted(n, pics) {
  const job = waiting.get(n);
  waiting.delete(n);
  busy = 0;
  job?.done(pics);
  paintNext();
}
/** End the worker. */
function endWorker() {
  worker?.terminate();
  worker = null;
}
/** Do without a worker from now on. */
function noWorker() {
  endWorker();
  alone = true;
  busy = 0;
  paintNext();
}
/** Paint something on the page, with a pause after each picture. */
async function paintHere(n, what, w, h, place) {
  const pics = [];
  for (const pic of SHOWS[what].paint(w, h, place)) {
    pics.push(pic);
    await new Promise((on) => setTimeout(on));
    if (!waiting.has(n)) break; // (it isn't wanted any more)
  }
  painted(n, pics);
}

const live = new Set(); // the views that are being played
let clock = 0; // the timer of the next picture
/** Draw each view for now, and see to the next time: sooner while a win plays. */
function tick() {
  let quick = false;
  for (const one of live) quick = one.step(performance.now()) || quick;
  clock = live.size ? setTimeout(tick, 1000 / (quick ? 24 : 12)) : 0;
}

if (typeof customElements !== 'undefined' && !customElements.get('night-walk-view'))
  customElements.define(
    'night-walk-view',
    class extends HTMLElement {
      /** It's on a page: have what it shows painted, then play it. */
      connectedCallback() {
        const { shows, across, down } = this.dataset;
        const canvas = sketch(+across, +down, (ctx) => (this.ctx = ctx));
        this.replaceChildren(canvas);
        const [W, H, dot] = this.dataset.place.split(' ').map(Number);
        // (when it's painted: show it, and have it played)
        this.callOff = havePainted(shows, +across, +down, { W, H, dot }, (pics) => {
          this.draw = SHOWS[shows].play(+across, +down, pics);
          this.draw(this.ctx, 1, null);
          this.classList.add('night-walk-on');
          if (still()) return; // (it stays as it is)
          this.began = performance.now();
          this.eye = new IntersectionObserver((seen) => (this.inSight = seen.at(-1).isIntersecting));
          this.eye.observe(this);
          live.add(this);
          if (!clock) tick();
        });
      }
      /** It's gone: stop. */
      disconnectedCallback() {
        this.callOff?.();
        this.eye?.disconnect();
        live.delete(this);
      }
      /** Draw what it shows at this moment, if it can be seen. Returns whether its win is playing. */
      step(now) {
        const win = 'win' in this.dataset ? (now - this.dataset.win) / WIN_MS : null;
        if (win > 1) delete this.dataset.win;
        const hidden = document.hidden || getComputedStyle(this).visibility === 'hidden';
        if (this.inSight && !hidden)
          this.draw(this.ctx, (now - this.began) / 1000 + 1, win > 1 ? null : win && (win * WIN_MS) / 1000);
        return win != null;
      }
      /** Play its win. Returns whether it started. */
      celebrate() {
        if (!live.has(this) || 'win' in this.dataset) return false;
        this.dataset.win = performance.now();
        clearTimeout(clock);
        tick();
        return true;
      }
    }
  );

// In the worker, this file paints what it's asked for.
if (typeof WorkerGlobalScope !== 'undefined' && globalThis instanceof WorkerGlobalScope)
  /** Paint the pictures of `what` at w by h dots, and send them back as the n-th answer. */
  globalThis.onmessage = ({ data: { n, what, w, h, place } }) => {
    // (all of each, but for how far off its dots are, which only the painter needs)
    const pics = Array.from(SHOWS[what].paint(w, h, place), ({ far, ...pic }) => pic);
    postMessage({ n, pics }, [...new Set(pics.map(({ dots }) => dots.buffer))]); // (two can have the same dots)
  };

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#2a6474, #123248)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'deer', name: { en: 'Deer', es: 'Ciervo' }, fills: true, draw: (w, h) => deer(w, h), win },
  {
    id: 'moon',
    name: { en: 'Moon and clouds', es: 'Luna y nubes' },
    fills: true,
    wide: true,
    draw: (w, h) => moon(w, h),
  },
  { id: 'lamp', name: { en: 'Street lamp', es: 'Farola' }, draw: (s) => lamp(s), win },
  { id: 'fir', name: { en: 'Fir tree', es: 'Abeto' }, draw: (s) => fir(s), win },
  {
    id: 'fireflies',
    name: { en: 'Fireflies over the creek', es: 'Luciérnagas sobre el arroyo' },
    fills: true,
    wide: true,
    draw: (w, h) => fireflies(w, h),
    win,
  },
  { id: 'car', name: { en: 'Car', es: 'Coche' }, draw: (s) => car(s), win },
  {
    id: 'bridge',
    name: { en: 'Guard rails', es: 'Barandas del puente' },
    fills: true,
    wide: true,
    draw: (w, h) => bridge(w, h),
    win,
  },
  { id: 'pine', name: { en: 'Pine tree', es: 'Pino' }, draw: (s) => pine(s), win },
  { id: 'firefly', name: { en: 'Firefly', es: 'Luciérnaga' }, draw: (s) => firefly(s), win },
  { id: 'oak', name: { en: 'Oak tree', es: 'Roble' }, draw: (s) => oak(s), win },
  {
    id: 'woods',
    name: { en: 'Mist in the woods', es: 'Niebla en el bosque' },
    fills: true,
    wide: true,
    draw: (w, h) => woods(w, h),
  },
  {
    id: 'reflector',
    name: { en: 'Roadside reflector', es: 'Reflector de carretera' },
    draw: (s) => reflectorPost(s),
    win,
  },
];
