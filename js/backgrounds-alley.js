// The background of Alleycat: a narrow alley on a rainy night, in pixel art. Two neon signs buzz on its
// walls, a fish shop is still open at its end, washing hangs in the rain, and the wet stones mirror it all.
// Cats sit wherever a cat would: on the bins, on the fire escape, on an air conditioner, in a cardboard box, and
// one walks along a line in front of the moon. The win: the big neon cat on the roof stutters and lights up, windows
// light up all over, and neon fish swim out of it and down the alley, past the cats, who try to catch them.
//
// The scene is painted once (js/alley.js) and played on one small canvas (js/pixel-stage.js). Here each
// picture is put together dot by dot: the sky, the alley in the light there is just now, all that moves, what the
// ground mirrors of it (js/pixel-water.js), and the rain. The cats are in js/alley-cats.js.

import { seeded } from './bg-kit.js';
import { pixelStage, pixelWin } from './pixel-stage.js';
import { nightSky } from './backgrounds-night-walk.js';
import { chance, clamp, colours, eased, mix, noise, picture, steps, swell } from './pixel-paint.js';
import { PUDDLE, ringsOn, waterIn } from './pixel-water.js';
import { catDots } from './alley-cats.js';
import {
  PINK,
  CITY_SKY,
  TEAL,
  alleyView,
  linesOf,
  neonCatIn,
  neonDots,
  onLine,
  spotsOf,
  towersOf,
} from './alley.js';

// ---------------- light ----------------

/** How bright a neon sign is: it buzzes now and then. every: after how many seconds; from: where it begins. */
function buzz(t, every, from) {
  const s = (t + from) % every;
  if (s < 0.1) return 0.35;
  if (s > 0.18 && s < 0.27) return 0.6;
  if (s > 0.5 && s < 0.72) return 0.15;
  return 1;
}
/** How bright the neon cat is, `win` seconds into a win (null: none): it stutters, lights up, and goes out again. */
export function neonAt(win) {
  if (win == null || win < 0.12) return 0;
  if (win < 0.2) return 0.7;
  if (win < 0.34) return 0;
  if (win < 0.42) return 0.5;
  if (win < 0.5) return 0.1;
  if (win < 3.2) return 1;
  if (win < 3.28) return 0.3;
  if (win < 3.38) return 0.8;
  return clamp((3.72 - win) / 0.34) * 0.5; // (dark again before the win is over)
}

/**
 * The alley in the light of a moment: gives shine(scene, [pink, green, neon cat], each from 0 to 1), which paints those
 * dots of a picture that have changed since the last time.
 */
function lightOn(map, [off, ...lit]) {
  // for each light: the places of the dots that it reaches
  const reach = lit.map(({ dots }) => {
    const found = [];
    for (let k = 0; k < map.length; k += 4)
      if (map[k] && [0, 1, 2].some((c) => dots[k + c] !== off.dots[k + c])) found.push(k);
    return Int32Array.from(found);
  });
  const now = lit.map(() => -1);
  /** Paint what has changed. */
  return (scene, bright) => {
    // (a light that's as bright as it was needs nothing)
    bright.forEach((a, n) => {
      if (a === now[n]) return;
      now[n] = a;
      for (const k of reach[n])
        for (let c = 0; c < 3; c++) {
          const dark = off.dots[k + c];
          let sum = dark;
          for (let m = 0; m < lit.length; m++)
            sum += (lit[m].dots[k + c] - dark) * (m === n ? a : Math.max(0, now[m]));
          scene[k + c] = sum;
        }
    });
  };
}

// ---------------- what moves ----------------

const BULB = [255, 226, 150];
const BULB_GLOW = [255, 160, 80];
/** The little lamps on their line: [column, row, z] each. */
function lampsIn(v) {
  const line = linesOf(v).lamps;
  const many = v.wide ? 13 : 8;
  // (spread evenly along the line: column, row and how far off)
  return Array.from({ length: many }, (_, n) => {
    const [x, y, z] = onLine(...line, (n + 0.6) / (many + 0.2));
    return [Math.round(v.sx(x, z)), Math.round(v.sy(y, z)) + 1, z];
  });
}
/** Those on a picture; neon: how far the win's light is on (they shine brighter then, one after another). */
function drawLamps(pic, lamps, t, win) {
  // (each lamp and its glow)
  lamps.forEach(([i, j, z], n) => {
    const merry = win == null ? 0 : swell(win, 0.5 + n * 0.05, 0.8 + n * 0.05, 3.3, 3.7);
    const a = clamp(0.74 + Math.sin(t * 1.7 + n * 2.1) * 0.12 + merry * 0.3);
    for (let b = -2; b < 5; b++)
      for (let c = -3; c < 4; c++) {
        const d = Math.hypot(c, b - 1);
        if (d > 1 && d < 3.4)
          pic.put(i + c, j + b, z, BULB_GLOW, steps((1 - d / 3.4) * (0.5 + merry * 0.5) * a, i + c, j + b));
      }
    pic.put(i, j, z, [70, 62, 84]);
    pic.put(i, j + 1, z, BULB, a);
    pic.put(i, j + 2, z, mix(BULB, BULB_GLOW, 0.3), a);
  });
}

// Washing, in rows of dots: for each letter a colour in the light and in a fold.
// prettier-ignore
const WASHING = [
  [['.XX..XX.', 'XXXXXXXX', 'XxXXXXxX', 'X.XXXx.X', '..YYYY..', '..XXXx..', '..XXXx..', '..XXXx..'], '#b04a68 #84324f', '#ead0da #c4a4b6'],
  [['XXXXXX', 'XXXXXX', 'XXxxXX', 'XX..XX', 'Xx..Xx', 'Xx..Xx', 'XX..XX', 'YY..YY'], '#3d639c #29467a', '#6c94c8 #4b70a8'],
  [['XX..', 'XX..', 'YY..', 'XXx.', 'XXXX', '.XXX'], '#c08c3c #936526', '#ecd9a6 #c6ab74'],
  [['XXXXXXX', 'YYYYYYY', 'XXxXXxX', 'XXxXXxX', 'YYYYYYY', 'XXxXXxX', 'XXxXXxX', 'X.X.X.X'], '#41847e #2c605e', '#a6d8ce #78aaa4'],
  [['.XXX.', 'XXXXX', 'XXXXX', 'XxXxX', 'XxXxX', 'YYYYY'], '#8a68c0 #644696', '#d2c2ee #a694ca'],
].map(([rows, x, y]) => {
  const [[X, x2], [Y, y2]] = [colours(x), colours(y)];
  return { rows, paint: { X, x: x2, Y, y: y2 } };
});
/** Where each piece of it hangs: { rows, paint, its left column, row, z, how many dots one of its dots is (more only from close by), when it swings }. */
function washingIn(v) {
  const line = linesOf(v).washing;
  const found = [];
  const r = seeded(9);
  const [from, to] = [v.sx(line[0][0], line[0][2]), v.sx(line[1][0], line[1][2])];
  const q = Math.max(1, Math.round(v.far / line[0][2] / 16));
  for (let i = Math.round(from) + 9 * q, n = 0; i < to - 8 * q; n++) {
    const piece = WASHING[n % WASHING.length];
    const wide = piece.rows[0].length * q;
    const [, y, z] = onLine(...line, (i + wide / 2 - from) / (to - from));
    found.push({ ...piece, i, j: Math.round(v.sy(y, z)) + 1, z, q, when: n * 1.3 });
    i += wide + (2 + Math.floor(r() * 5)) * q;
  }
  return found;
}
/** That washing on a picture, in the wind. */
function drawWashing(pic, washing, t) {
  for (const { rows, paint, i, j, z, q, when } of washing) {
    const wind = Math.sin(t * 1.25 + when) + 0.5 * Math.sin(t * 2.6 + when * 2);
    for (let y = 0; y < rows.length * q; y++) {
      const row = rows[Math.floor(y / q)];
      const aside = Math.round(wind * (y / q / rows.length) ** 1.3 * 1.5 * q);
      for (let x = 0; x < row.length * q; x++) {
        const c = row[Math.floor(x / q)];
        if (c !== '.') pic.put(i + x + aside, j + y, z, paint[c]);
      }
    }
  }
}

/** Steam from the drain: puffs that rise, grow and thin out. light: a colour that it has some of. */
function drawSteam(pic, v, t, light) {
  const { drain } = spotsOf(v);
  const one = v.far / drain.z;
  for (let n = 0; n < 7; n++) {
    const age = (((t * 0.24 + n / 7) % 1) + 1) % 1;
    const own = Math.floor(t * 0.24 + n / 7) * 7 + n;
    const x = drain.x + (chance(own, 1, 90) - 0.5) * 0.4 + Math.sin(age * 4 + own) * 0.14 + age * 0.3;
    const [i0, j0, r] = [v.sx(x, drain.z), v.sy(age * 2.1, drain.z), (0.16 + age * 0.5) * one];
    for (let j = Math.floor(j0 - r); j <= j0 + r; j++)
      for (let i = Math.floor(i0 - r); i <= i0 + r; i++) {
        const d = Math.hypot(i - i0, j - j0) / r;
        if (d >= 1) continue;
        const thick = (1 - d) * (noise(i / 4.5 + own, j / 4 + t * 2, 91) * 1.5 - 0.15);
        pic.put(i, j, drain.z, light, steps(thick * swell(age, 0, 0.15, 0.35, 1) * 0.5, i, j));
      }
  }
}

// ---------------- the cats ----------------

const BLUE_EDGE = [126, 132, 190]; // the moon's light
/**
 * The cats of a view: each has a pose and a coat, where it is ([x, y, z]), how tall it would sit (metres), which
 * way round it is, and the light on its left and right edge.
 */
export function catsIn(v) {
  const { bins, dumpster, box, cooler, landings } = spotsOf(v);
  return [
    {
      pose: 'sit',
      coat: 'tabby',
      at: [v.left + 0.9, landings[1].y, landings[1].z0 - 0.06],
      size: 0.9,
      light: [PINK, BLUE_EDGE],
    },
    {
      pose: 'sit',
      coat: 'tuxedo',
      at: [v.left + 0.66, landings[0].y, landings[0].z0 - 0.06],
      size: 0.98,
      light: [PINK, [255, 190, 110]],
    },
    {
      pose: 'loaf',
      coat: 'grey',
      at: [cooler.x0 + 0.34, cooler.y1, cooler.z0 - 0.02],
      size: 0.84,
      light: [PINK, TEAL],
    },
    {
      pose: 'loaf',
      coat: 'calico',
      at: [v.right - 0.34, 0.8, 8.72],
      size: 0.8,
      light: [[255, 190, 110], TEAL],
      flip: true,
    },
    {
      pose: 'sleep',
      coat: 'cream',
      at: [(dumpster.x0 + dumpster.x1) / 2 + 0.02, dumpster.y, dumpster.z0 + 0.25],
      size: 0.98,
      light: [PINK, TEAL],
    },
    {
      pose: 'sit',
      coat: 'ginger',
      at: [bins[0].x, bins[0].y, bins[0].z - 0.06],
      size: 0.78,
      light: [PINK, TEAL],
    },
    {
      pose: 'peek',
      coat: 'grey',
      at: [(box.x0 + box.x1) / 2, box.y - 0.03, box.z0 + 0.2],
      size: 0.56,
      light: [PINK, TEAL],
    },
  ];
}
/** What a cat does of its own accord, t seconds on (n: which one): it looks round, blinks, and swishes its tail. */
function fidget(t, n) {
  const s = (t * 0.9 + n * 5.3) % 13;
  const [a, b] = [n % 2 ? 0.8 : -0.8, n % 3 ? -0.6 : 0.6];
  const turn = a * swell(s, 3, 3.3, 5.4, 5.7) + b * swell(s, 8.1, 8.4, 10.2, 10.5);
  const still = (t * 0.35 + n * 0.37) % 2 > 1.25; // (its tail rests now and then)
  return {
    turn,
    blink: (t + n * 1.7) % 4.3 < 0.16 || (t + n * 1.7) % 9.1 < 0.14,
    tail: still ? 0 : (t * 0.42 + n * 0.21) % 1,
    breath: Math.sin(t * 1.9 + n) > 0 ? 1 : 0,
    ears: (t + n * 2.9) % 7.7 < 0.18 ? 0.6 : 0,
  };
}
const ZED = ['XXX', '..X', '.X.', 'X..', 'XXX'];
/** Paint a cat on a picture, its feet at the dot (i, j), z metres off. */
function paintCat(pic, dots, i, j, z) {
  for (const [x, y, c] of dots) pic.put(i + x, j + y, z, c);
}
/** The cats on a picture. fish: where the neon fish are just now (see `fishAt`), which they look at, and try to catch. */
function drawCats(pic, v, cats, t, win, fish) {
  // (each cat: what it does just now, and then its dots)
  cats.forEach(({ pose, coat, at: [x, y, z], size, light, flip }, n) => {
    const tall = (size * v.far) / z;
    const [i, j] = [Math.round(v.sx(x, z)), Math.round(v.sy(y, z))];
    let does = fidget(t, n);
    let as = pose;
    let low = 0;
    const awake = win != null && win > 0.45 && win < 3.7;
    if (awake) {
      // it watches the fish that's nearest to it, and lifts a paw when that's close
      let [best, side] = [1e9, 0];
      for (const f of fish) {
        const d = Math.hypot(f.i - i, f.j - (j - tall * 0.7));
        if (d < best) [best, side] = [d, f.i - i];
      }
      const way = best > 1e8 ? 0 : clamp(side / (tall * 0.7), -0.8, 0.8);
      const near = clamp(1.6 - best / (tall * 1.5));
      does = {
        ...does,
        turn: flip ? -way : way,
        blink: false,
        ears: 0,
        up: 1,
        tail: (t * 1.3 + n * 0.3) % 1,
      };
      if (pose === 'sleep') as = 'loaf';
      if (pose === 'sit' && near > 0.15) does.paw = near * (0.7 + 0.3 * Math.sin(t * 15 + n));
    }
    if (pose === 'peek') {
      // it ducks for a while, and looks out again
      const s = t % 11;
      low = awake ? 0 : Math.round((1 - swell((s + 3) % 11, 0.2, 0.7, 8.2, 8.7)) * tall * 0.75);
    }
    paintCat(pic, catDots(as, coat, tall, does, light, flip), i, j + low, z);
    if (pose === 'sleep' && !awake)
      for (const m of [0, 1]) {
        const age = (t * 0.3 + m * 0.5) % 1;
        const [a, b] = [i - tall * 0.3 + age * 7 + Math.sin(age * 7) * 1.5, j - tall * 0.62 - age * 13].map(
          Math.round
        );
        const see = swell(age, 0, 0.2, 0.6, 1) * 0.8;
        ZED.forEach((row, q) =>
          // (each of its dots)
          [...row].forEach((c, p) => c === 'X' && pic.put(a + p, b + q, z, [196, 190, 236], see))
        );
      }
  });
}

/** The cat that walks along the line in front of the moon: over and back again, with a rest at each end. */
function drawWalker(pic, v, t) {
  const line = linesOf(v).walk;
  const s = ((t + 7) / 34) % 1;
  const over = s < 0.44 ? s / 0.44 : s < 0.5 ? 1 : s < 0.94 ? 1 - (s - 0.5) / 0.44 : 0;
  const back = s >= 0.5;
  const walks = over > 0 && over < 1;
  const p = onLine(...line, 0.05 + over * 0.9);
  const z = p[2] - 0.02;
  const tall = (1.02 * v.far) / z;
  const long = ((v.right - v.left) * 0.9) / 15; // metres a second
  const dots = catDots(
    walks ? 'walk' : 'sit',
    'black',
    tall,
    { ...fidget(t, 9), step: walks ? (t * long * 1.55) % 1 : 0, turn: 0 },
    [BLUE_EDGE, BLUE_EDGE],
    back
  );
  paintCat(pic, dots, Math.round(v.sx(p[0], z)), Math.round(v.sy(p[1], z)), z);
}
/** A cat that crosses the street at the alley's end now and then. */
function drawStroller(pic, v, t) {
  const s = (t + 4) % 23;
  if (s > 9) return;
  const z = 20.2;
  const way = Math.floor((t + 4) / 23) % 2 ? -1 : 1;
  const x = way * (-5 + (s / 9) * 10);
  const dots = catDots(
    'walk',
    way > 0 ? 'ginger' : 'cream',
    (1.1 * v.far) / z,
    { step: (t * 1.6) % 1, tail: (t * 0.5) % 1 },
    [null, null],
    way < 0
  );
  paintCat(pic, dots, Math.round(v.sx(x, z)), Math.round(v.sy(0, z)), z);
}

// ---------------- the win ----------------

const SWIMS = [TEAL, PINK, [255, 216, 74], [190, 140, 255]];
/** What swims out of the neon cat: each has its way through the alley, its colour, its size (metres) and when it leaves. Every fourth is a heart. */
export function shoalIn(v) {
  const r = seeded(21);
  const many = v.wide ? 30 : 20;
  // (they leave one after another, n says when)
  return Array.from({ length: many }, (_, n) => {
    const when = 0.55 + (n / many) * 1.35 + r() * 0.15;
    return {
      when,
      to: [(r() * 1.7 - 0.85) * v.right, 0.7 + r() * 4.6, 2.2 + r() * 2],
      sway: 0.25 + r() * 0.5,
      fast: Math.min(1.5 + r() * 0.5, 3.65 - when), // how long it's on its way (they've all gone before the win is over)
      size: 0.36 + r() * 0.22,
      at: r() * 6.3,
      colour: SWIMS[n % SWIMS.length],
      heart: n % 4 === 3,
    };
  });
}
/** Where one of them is, `win` seconds into a win: { i, j, z, q (half its length in dots), way, age }, or null. */
function fishAt(v, f, win) {
  const age = (win - f.when) / f.fast;
  if (age <= 0 || age >= 1) return null;
  const from = neonCatIn(v);
  const a = eased(age);
  const z = from.z + (f.to[2] - from.z) * (1 - (1 - age) ** 2.1);
  const start = [
    ((from.i - v.mid) * from.z) / v.far,
    v.eye.y + ((v.line - from.j + from.high * 0.16) * from.z) / v.far,
  ];
  const x = start[0] + (f.to[0] - start[0]) * a + Math.sin(win * 3 + f.at) * f.sway * age;
  const y = start[1] + (f.to[1] - start[1]) * (1 - (1 - age) ** 2.6) + Math.sin(win * 4 + f.at * 2) * 0.16;
  const way = Math.cos(win * 3 + f.at) * f.sway * 3 + (f.to[0] - start[0]) > 0 ? 1 : -1;
  return { i: v.sx(x, z), j: v.sy(y, z), z, q: Math.max(1.6, (f.size * v.far) / z / 2), way, age, f };
}
const PUPIL = [20, 16, 40];
/** How near a point is to the middle of a fish's body, or a heart's: below 1 it's in it. u: to where it swims, w: up; wag: how its tail is turned. */
function shape(u, w, wag, heart) {
  if (heart) {
    const [a, b] = [Math.abs(u) * 1.25, w * 1.25 + 0.12];
    if (b > 0.18) return Math.sqrt((a - 0.42) ** 2 + (b - 0.28) ** 2) / 0.5;
    return b < -1 ? 9 : a / Math.max(0.01, (b + 1) * 0.8);
  }
  const off = w - (u < 0 ? wag * u * u * 0.5 : 0);
  const t = (-0.42 - u) / 0.58; // along its tail
  const tail = t > 0 && t < 1 ? Math.abs(off) / (0.1 + t * 0.46) : 9;
  return Math.min(Math.sqrt(((u - 0.16) / 0.84) ** 2 + (off / 0.46) ** 2), tail);
}
/** One of them on a picture: a line of light round it, with a glow. */
function drawFish(pic, { i, j, z, q, way, age, f }, win) {
  const see = swell(age, 0, 0.08, 0.86, 1);
  const wag = Math.sin(win * 17 + f.at);
  const hot = mix(f.colour, [255, 255, 255], 0.62);
  const rim = 1.5 / (q * (f.heart ? 0.6 : 0.5)); // (a dot or two)
  const glows = 1.4 + 2 / q; // how far its glow goes, in halves of its length
  const [wide, high] = [glows * q, (glows * q) / 1.35];
  for (let b = Math.floor(j - high); b <= j + high; b++) {
    const w = (j - b - 0.5) / q;
    for (let a = Math.floor(i - wide); a <= i + wide; a++) {
      const u = ((a + 0.5 - i) / q) * way;
      const out = Math.sqrt(u * u + w * w * 1.82) / glows;
      if (out >= 1) continue;
      const d = shape(u, w, wag, f.heart);
      if (d >= 1) {
        pic.put(a, b, z, f.colour, steps((1 - out) * (1 - out) * 0.7 * see, a, b));
        continue;
      }
      const eye = !f.heart && q > 4 && (u - 0.62) ** 2 + (w - 0.1) ** 2 < 0.02;
      const edge = d > 1 - rim;
      pic.put(a, b, z, eye ? PUPIL : edge ? hot : f.colour, (eye ? 0.9 : edge ? 1 : 0.5) * see);
    }
  }
}
/** The neon cat's wink, `win` seconds into a win. */
function drawWink(pic, v, win) {
  const one = win > 1.45 && win < 1.85;
  const both = win > 2.7 && win < 2.85;
  if (!one && !both) return;
  const at = neonCatIn(v);
  const shut = new Set();
  const closed = neonDots(v, both ? 'shut' : 'open', 'shut', true);
  for (const [i, j] of closed) shut.add(`${i},${j}`);
  for (const [i, j] of neonDots(v, 'open', 'open', true))
    if (!shut.has(`${i},${j}`)) pic.put(i, j, at.z - 0.1, [52, 40, 84]);
  for (const [i, j, c] of closed) pic.put(i, j, at.z - 0.1, mix(c, [255, 255, 255], 0.3));
}

// ---------------- the rain ----------------

const DROP = [176, 188, 232];
/** The drops of a view: [x, z, when, how fast (metres a second)] each. */
function rainIn(v) {
  const r = seeded(31);
  // (more of them near us, where they're seen best)
  return Array.from({ length: Math.round((v.w * v.h) / 560) }, () => {
    const z = 1.9 + r() ** 1.5 * 16;
    return [(r() - 0.5) * (v.w / v.far) * z * 1.04, z, r() * 9, 8.5 + r() * 3];
  });
}
/** Them on a picture, falling. tint: the colour of the light there is. */
function drawRain(pic, v, rain, t, tint) {
  for (const [x, z, when, fast] of rain) {
    const one = v.far / z;
    const high = v.eye.y + v.line / one + 0.6; // (from above the picture's top)
    const y = high - (((t + when) * fast) % (high + 0.3));
    const long = Math.max(2, Math.round(0.36 * one));
    const [i, j] = [Math.round(v.sx(x + y * 0.02, z)), Math.round(v.sy(y, z))];
    const a = clamp(0.13 + one * 0.006, 0.16, 0.42);
    for (let n = 0; n < long; n++) pic.put(i, j - n, z, tint, a * (1 - (n / long) * 0.7));
  }
}
/** What falls into the wet ground just now: { x, z, age, big } each. */
function ringsNow(v, t) {
  const fell = [];
  const many = Math.round(9 + v.w / 10);
  for (let n = 0; n < many; n++) {
    const s = t * 0.95 + n * 0.618;
    const [round, age] = [Math.floor(s), (s % 1) / 0.95];
    const z = 1.95 + chance(round, n, 92) ** 1.4 * 9;
    fell.push({
      x: (chance(round, n, 93) - 0.5) * (v.w / v.far) * z,
      z,
      age,
      big: 0.14 + chance(round, n, 94) * 0.13,
    });
  }
  return fell;
}
/** Drips from the things on the walls: [x, y, z, how often, when] each. */
function dripsIn(v) {
  const { cooler, landings, door } = spotsOf(v);
  return [
    [cooler.x0 + 0.1, cooler.y0, cooler.z0 + 0.1, 1.7, 0],
    [landings[0].x1, landings[0].y - 0.1, landings[0].z0, 2.3, 0.7],
    [landings[0].x1 - 0.5, landings[0].y - 0.1, landings[0].z0, 3.1, 1.9],
    [v.right - 0.95, door.y + 0.5, door.z0 - 0.3, 1.3, 0.4],
    [v.right - 0.92, 3.5, 9.3, 2.7, 1.1],
    [v.left + 0.86, 3.75, 6.5, 2.1, 0.3],
  ];
}
/** Them on a picture; gives those that have just hit the ground, as `ringsNow`. */
function drawDrips(pic, v, drips, t) {
  const fell = [];
  for (const [x, y, z, every, when] of drips) {
    const s = (t + when) % every;
    const down = Math.sqrt(y / 4.9);
    if (s < down) {
      const h = y - 4.9 * s * s;
      const [i, j] = [Math.round(v.sx(x, z)), Math.round(v.sy(h, z))];
      for (let n = 0; n < 2 + s * 3; n++) pic.put(i, j - n, z, [210, 220, 250], 0.75 - n * 0.14);
    } else fell.push({ x, z, age: s - down, big: 0.45 });
  }
  return fell;
}
/** The little crowns that drops throw up as they hit the ground. */
function drawSplashes(pic, v, fell) {
  for (const { x, z, age } of fell) {
    if (age > 0.17 || z > 8) continue;
    const [i, j] = [Math.round(v.sx(x, z)), Math.round(v.sy(0, z))];
    const up = age < 0.09 ? 1 : 2;
    for (const way of [-1, 1]) pic.put(i + way * up, j - up, z, [214, 222, 250], 0.55);
    if (up === 1) pic.put(i, j - 1, z, [214, 222, 250], 0.4);
  }
}

// ---------------- all of it ----------------

/** How much of what's round it is seen in the ground: nearly all in a puddle, and on the wet stones more, the further off. */
const mirrors = (what, z) => (what === PUDDLE ? 0.8 : clamp(0.16 + z / 34, 0, 0.5));

/** Alleycat from its painted pictures (alleyPictures), w by h dots: returns draw(ctx, t, win) (see js/pixel-stage.js). over: see alleyView. */
export function alleyPlay(w, h, [off, pink, green, neon, { dots: map }, mirror, drift], over) {
  const v = alleyView(w, h, over);
  const pic = picture(w, h, map);
  const { dots } = pic;
  const scene = dots.slice(); // the sky and the alley, without what moves
  for (let k = 0; k < map.length; k += 4)
    if (map[k]) for (let c = 0; c < 3; c++) scene[k + c] = off.dots[k + c];
  const sky = nightSky(v, map, drift, CITY_SKY);
  const shine = lightOn(map, [off, pink, green, neon]);
  const lamps = lampsIn(v);
  const washing = washingIn(v);
  const cats = catsIn(v);
  const shoal = shoalIn(v);
  const rain = rainIn(v);
  const drips = dripsIn(v);
  const masts = towersOf(v).filter(([, , , , mast]) => mast > 0);
  const water = waterIn(v, map, mirror.dots, mirrors);
  const [aside, shines] = [new Float32Array(water.n), new Float32Array(water.n)];
  const above = new Uint8ClampedArray(dots.length); // what the ground mirrors
  // the stones are rough: each mirrors a place a little higher or lower than it should
  const rough = new Int32Array(water.n);
  for (let m = 0; m < water.n; m++)
    if (water.what[m] !== PUDDLE)
      rough[m] = Math.round((noise(water.i[m] / 3.4, water.j[m] / 1.7, 95) - 0.5) * 9);
  // how much of the neon cat's light there is in the sky round it
  const cat = neonCatIn(v);
  const halo = [];
  for (let k = 0, j = 0; j < Math.min(v.line, h); j++)
    for (let i = 0; i < w; i++, k += 4) {
      if (map[k]) continue;
      const a =
        clamp(1 - Math.hypot(i - cat.i, j - cat.j + cat.high * 0.45) / (cat.half * 2.6)) ** 1.5 * 0.55;
      if (a > 0.03) halo.push([k, steps(a, i, j)]);
    }

  /** Put it all together for a moment. */
  return (ctx, t, win) => {
    // what's still, or changes now and then, is kept in `scene`, and only painted again where it has changed
    const lit = neonAt(win);
    sky(scene, t);
    shine(scene, [buzz(t, 13, 4), buzz(t, 19, 9), lit]);
    dots.set(scene);
    if (lit)
      for (const [k, a] of halo) for (let c = 0; c < 3; c++) dots[k + c] += (PINK[c] - dots[k + c]) * a * lit;
    for (const [n, [i0, i1, , near, mast]] of masts.entries())
      if ((t * 0.7 + n * 0.37) % 1 < 0.45)
        pic.put(Math.round((i0 + i1) / 2), mast, near ? 89 : 104, [255, 82, 92]);

    drawLamps(pic, lamps, t, win);
    drawWashing(pic, washing, t);
    drawStroller(pic, v, t);
    drawSteam(pic, v, t, mix([150, 148, 196], PINK, lit * 0.4));
    drawWalker(pic, v, t);
    const fish = win == null ? [] : shoal.map((f) => fishAt(v, f, win)).filter(Boolean);
    drawCats(pic, v, cats, t, win, fish);
    if (lit > 0.9) drawWink(pic, v, win);
    for (const one of fish.sort((a, b) => b.z - a.z)) drawFish(pic, one, win);

    // the wet ground
    above.set(dots);
    aside.fill(0);
    shines.fill(0);
    const fell = [...drawDrips(pic, v, drips, t), ...ringsNow(v, t)];
    for (const one of fell) ringsOn(v, water, aside, shines, one);
    for (let m = 0; m < water.n; m++) {
      const k = water.k[m];
      const from = water.from[m];
      if (from < 0) continue;
      const row = (Math.round(aside[m]) + rough[m]) * w * 4;
      const a = from + row >= 0 && from + row < above.length ? from + row : from;
      // (what the stones mirror is smeared, up and down)
      const b = rough[m] && a + w * 8 < above.length ? a + w * 8 : a;
      const shine2 = shines[m] * 0.55;
      for (let c = 0; c < 3; c++) {
        const seen = (above[a + c] + above[b + c]) / 2;
        const now = dots[k + c] + (seen - dots[k + c]) * water.strong[m];
        dots[k + c] = now + (226 - now) * shine2;
      }
    }
    drawSplashes(pic, v, fell);
    drawRain(pic, v, rain, t, mix(DROP, PINK, lit * 0.35));
    pic.show(ctx);
  };
}

/** The theme's background (see js/pixel-stage.js). (Its seven pictures are painted by alleyPictures in js/alley.js.) */
const alleycat = () => pixelStage({ theme: 'alleycat', kind: 'alley', count: 7, play: alleyPlay });

export const ALLEY_DESIGNS = { alleycat };
export const ALLEY_WINS = { alleycat: pixelWin };
