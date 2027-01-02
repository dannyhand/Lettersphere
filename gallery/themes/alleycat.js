/*! Alleycat, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A narrow alley on a rainy night, in pixel art: two neon signs buzz on its
// walls, a fish shop is still open at its end, washing hangs in the rain, and
// the wet stones mirror it all. Cats sit wherever a cat would, and one walks
// along a line in front of the moon. It's painted dot by dot, by a script, on
// small canvases.
//
// To use it in a project of your own, copy this file and alleycat.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="alleycat.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, cat } from './alleycat.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = cat(200); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, cat, rooftops, kittenInBox, neonCatSign,
// fireEscape, washing, sign, fishShop, neonFish.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. (Put on a page, it's painted and then played: see <alleycat-view> below.) */
export const background = (W, H) =>
  `<div class="alleycat alleycat-scene" style="width:${fx(W)}px;height:${fx(H)}px">${view('scene', W, H, clamp(Math.round(H / LINES), 2, 8))}</div>`;

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The big neon cat
 * on the roof stutters and lights up, windows light up all over, and neon fish
 * swim out of it and down the alley, past the cats, who try to catch them.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  return place.querySelector('alleycat-view')?.celebrate() ?? false;
}

const WIN_MS = 4000;

/** Does the device, or the page, ask for less motion? */
const still = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches || !!document.querySelector('.reduce-motion');

// ---------------- one thing at a time ----------------

/** A cat by itself, `size` px across. pose: 'sit', 'loaf', 'sleep' or 'walk'; coat: 'ginger', 'grey', 'black', 'tuxedo', 'cream', 'tabby' or 'calico' (those in SHOWS). Its own win: a neon fish swims by, and it tries to catch it. */
export const cat = (size, pose = 'sit', coat = 'ginger') =>
  box(size, size, view(`${pose}-${coat}`, size, size, clamp(Math.round(size / 34), 2, 12)));
/** The roof over the fish shop, the city behind it and the moon, filling a box of `w` x `h` px. Its own win, like that of all the parts of the scene below: the neon cat lights up, and the fish come. */
export const rooftops = (w, h) => filling('rooftops', w, h, 110);
/** A kitten in a cardboard box, filling a box of `w` x `h` px: it looks out, ducks, and looks out again. */
export const kittenInBox = (w, h) => filling('kitten', w, h, 90);
/** The neon cat, `size` px across: it winks. Its own win: it stutters, and fish swim out of it. */
export const neonCatSign = (size) =>
  box(size, size, view('neon-cat', size, size, clamp(Math.round(size / 64), 2, 8)));
/** The fire escape with two cats on it, filling a box of `w` x `h` px. */
export const fireEscape = (w, h) => filling('fire-escape', w, h, 120);
/** Washing on a line over the alley, filling a box of `w` x `h` px. */
export const washing = (w, h) => filling('washing', w, h, 80);
/** One of the neon signs on the walls, with rain in front of it, filling a box of `w` x `h` px. */
export const sign = (w, h) => filling('sign', w, h, 110);
/** The fish shop at the alley's end, filling a box of `w` x `h` px. */
export const fishShop = (w, h) => filling('shop', w, h, 100);
/** A neon fish, `size` px across, swimming on the spot. Its own win: a whole shoal. */
export const neonFish = (size) =>
  box(size, size, view('neon-fish', size, size, clamp(Math.round(size / 52), 2, 10)));

// ---------------- how they're drawn ----------------

// fur, and what's white on them: each from dark to light. stripes: how much darker those are. eyes: light and dark.
const WHITE = colours('#6c6688 #9d98b6 #cbc7da #ece9f1 #ffffff');

const EYES = {
  green: colours('#5f9c2e #b6ef5a'),
  gold: colours('#b8741a #ffce4a'),
  blue: colours('#3f86c0 #a5e4ff'),
  copper: colours('#a8481c #ff9a4a'),
};

// prettier-ignore
const COATS = {
  ginger: { fur: colours('#572315 #94421c #cd6a29 #f19544 #ffc680'), white: WHITE, stripes: 0.26, eyes: EYES.green, bib: true },
  grey: { fur: colours('#262a36 #434a5c #677084 #929bb0 #c2cad9'), white: WHITE, stripes: 0.24, eyes: EYES.gold, bib: false },
  black: { fur: colours('#0d0c16 #181724 #282638 #423f5c #6b6790'), white: null, stripes: 0, eyes: EYES.green, bib: false },
  tuxedo: { fur: colours('#0e0d18 #1a1926 #2a293b #454360 #6f6c95'), white: WHITE, stripes: 0, eyes: EYES.blue, bib: true },
  cream: { fur: colours('#77625f #ab917f #d9c1a2 #f3e2c4 #fff8e6'), white: WHITE, stripes: 0.08, eyes: EYES.blue, bib: false },
  tabby: { fur: colours('#2d1b18 #543524 #835a38 #b08553 #dcb684'), white: colours('#6c5a50 #9d8671 #ccb598 #ead9bf #fff4e0'), stripes: 0.3, eyes: EYES.copper, bib: true },
  calico: { fur: colours('#7a7088 #a8a0b6 #d3cedc #efecf1 #ffffff'), white: WHITE, stripes: 0, eyes: EYES.gold, bib: false, patches: [colours('#572315 #94421c #cd6a29 #f19544 #ffc680'), colours('#12111d #201f2d #33314a #504d6c #77749a')] },
};

const NOSE = [238, 132, 150];

const INNER = [201, 112, 132];

const INK = [22, 18, 32];

const GLINT = [255, 255, 255];

/** A round part: its middle, half its width and height, how near it is (z). white: is it one that can be white? flat: it has no stripes. */
function ball(x, y, rx, ry, z, more = {}) {
  return { x, y, rx, ry, z, ...more };
}

/** Round parts along a curve through points ([x, y] each), from r0 to r1 thick: a tail, or a leg. */
function along(points, r0, r1, z, more = {}) {
  const parts = [];
  const last = points.length - 1;
  const many = last * 7;
  for (let n = 0; n <= many; n++) {
    const t = (n / many) * last;
    const k = Math.min(last - 1, Math.floor(t));
    const f = t - k;
    // (a smooth curve through them: the points before and after it bend it)
    const [p0, p1, p2, p3] = [k - 1, k, k + 1, k + 2].map((m) => points[clamp(m, 0, last)]);
    // (the curve's x, then its y, at f of the way from p1 to p2)
    const [x, y] = [0, 1].map(
      (c) =>
        0.5 *
        (2 * p1[c] +
          (p2[c] - p0[c]) * f +
          (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * f * f +
          (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * f * f * f)
    );
    const r = r0 + (r1 - r0) * (n / many);
    parts.push(ball(x, y, r, r, z, { ...more, tip: n / many }));
  }
  return parts;
}

/** A cat's head with its middle at (x, y), q its size. turn: where it looks, from -1 (left) to 1. ears: how far they're laid back (0 to 1). */
function head(x, y, q, { turn = 0, ears = 0, tilt = 0 } = {}) {
  const side = turn * 0.05 * q;
  return {
    face: { x: x + side * 1.5, y, q, turn },
    parts: [
      ball(x, y, 0.29 * q, 0.225 * q, 1),
      ball(x - 0.165 * q + side, y - 0.07 * q, 0.145 * q, 0.135 * q, 1.02), // its cheeks
      ball(x + 0.165 * q + side, y - 0.07 * q, 0.145 * q, 0.135 * q, 1.02),
      ball(x - 0.05 * q + side * 2, y - 0.1 * q, 0.085 * q, 0.07 * q, 1.2, { white: true, flat: true }), // its muzzle
      ball(x + 0.05 * q + side * 2, y - 0.1 * q, 0.085 * q, 0.07 * q, 1.2, { white: true, flat: true }),
    ],
    // (each as its three corners: outer foot, tip, inner foot)
    ears: [-1, 1].map((way) => {
      const up = 0.2 * q * (1 - ears * 0.45) + way * tilt;
      return [
        [x + way * 0.285 * q + side * 0.5, y + 0.06 * q],
        [x + way * (0.245 + ears * 0.1) * q + side * 0.5, y + 0.15 * q + up],
        [x + way * 0.06 * q + side * 0.5, y + 0.18 * q],
      ];
    }),
  };
}

const TAU = Math.PI * 2;

/**
 * What a cat is made of in each pose, { parts, face, ears }. o: turn and ears (see `head`), tail: where its tail's tip is
 * in its swing (0 to 1, round and round), step: how far through a stride (0 to 1), breath: 0 or 1, paw: how high it
 * lifts one (0 to 1).
 */
const POSES = {
  /** Sitting, its front to us. */
  sit(o) {
    const swing = Math.sin(o.tail * TAU);
    const h = head(-0.02 + o.turn * 0.02, 0.7 + o.breath * 0.012, 1, o);
    const lift = o.paw ?? 0;
    return {
      ...h,
      parts: [
        ...along(
          [
            [0.16, 0.07],
            [0.34, 0.05],
            [0.44 + swing * 0.02, 0.12],
            [0.45 + swing * 0.06, 0.26],
            [0.41 + swing * 0.12, 0.36],
          ],
          0.055,
          0.04,
          -0.4,
          { ringed: true }
        ),
        ball(0.03, 0.3, 0.235, 0.29, 0),
        ball(0.18, 0.16, 0.17, 0.165, 0.1),
        ball(-0.15, 0.15, 0.14, 0.15, 0.05),
        ball(-0.02, 0.4, 0.13, 0.17, 0.35, { white: true, flat: true }), // its bib
        ...along(
          [
            [-0.08, 0.34],
            [-0.1, 0.17],
            [-0.1, 0.035],
          ],
          0.055,
          0.05,
          0.45,
          { flat: true, socks: true }
        ),
        ...(lift
          ? along(
              [
                [0.07, 0.36],
                [0.2, 0.36 + lift * 0.14],
                [0.26, 0.42 + lift * 0.34],
              ],
              0.055,
              0.06,
              1.4,
              { flat: true, socks: true }
            )
          : along(
              [
                [0.07, 0.34],
                [0.07, 0.17],
                [0.07, 0.035],
              ],
              0.055,
              0.05,
              0.45,
              { flat: true, socks: true }
            )),
        ball(-0.11, 0.03, 0.065, 0.035, 0.6, { white: true, flat: true }),
        ...(lift ? [] : [ball(0.075, 0.03, 0.065, 0.035, 0.6, { white: true, flat: true })]),
        ...h.parts,
      ],
    };
  },
  /** Lying with its paws tucked in, its head to the left. */
  loaf(o) {
    const h = head(-0.3 + o.turn * 0.02, 0.36 + (o.up ?? 0) * 0.14 + o.breath * 0.008, 0.95, o);
    const swing = Math.sin(o.tail * TAU);
    return {
      ...h,
      parts: [
        ball(0.12, 0.2 + o.breath * 0.006, 0.44, 0.2 + o.breath * 0.008, 0),
        ball(0.36, 0.17, 0.2, 0.175, 0.12),
        ball(-0.2, 0.15, 0.2, 0.15, 0.2),
        ball(-0.27, 0.13, 0.14, 0.11, 0.42, { white: true, flat: true }),
        ball(-0.34, 0.035, 0.07, 0.036, 0.6, { white: true, flat: true }),
        ball(-0.2, 0.035, 0.07, 0.036, 0.6, { white: true, flat: true }),
        ...along(
          [
            [0.5, 0.1],
            [0.36, 0.045],
            [0.18, 0.045],
            [0.06 + swing * 0.03, 0.06 + Math.max(0, swing) * 0.05],
          ],
          0.05,
          0.042,
          0.6,
          { ringed: true }
        ),
        ...h.parts,
      ],
    };
  },
  /** Asleep, curled up, its tail round its nose. */
  sleep(o) {
    const h = head(-0.25, 0.2, 0.92, { turn: -0.2, ears: 0.2 });
    const b = o.breath;
    return {
      ...h,
      shut: true,
      parts: [
        ball(0.08, 0.22 + b * 0.008, 0.42, 0.22 + b * 0.012, 0),
        ball(0.27, 0.2 + b * 0.006, 0.26, 0.2 + b * 0.01, 0.1),
        ...along(
          [
            [0.5, 0.13],
            [0.42, 0.045],
            [0.2, 0.035],
            [-0.05, 0.045],
            [-0.2, 0.05],
          ],
          0.06,
          0.045,
          1.3,
          { ringed: true }
        ),
        ...h.parts,
      ],
    };
  },
  /** Walking to the right, seen from the side, its head a little towards us: with one eye to see, it seemed to have lost the other. */
  walk(o) {
    const s = o.step * TAU;
    const bob = Math.abs(Math.sin(s)) * 0.012;
    const h = head(0.49, 0.55 + bob, 0.88, { turn: 0.6, ears: o.ears });
    /** A leg from a hip: its foot goes round, `at` of a stride behind. far: the one on the other side. */
    const leg = (x, at, far) => {
      const a = s + at * TAU;
      const [fx, fy] = [x + Math.cos(a) * 0.105, 0.03 + Math.max(0, Math.sin(a)) * 0.075];
      return [
        ...along(
          [
            [x, 0.27],
            [x + (fx - x) * 0.35 + 0.015, 0.15],
            [fx, fy],
          ],
          0.078,
          0.052,
          far ? -0.5 : 0.4,
          { flat: true, socks: true, dim: far ? 0.2 : 0 }
        ),
        ball(fx + 0.02, fy + 0.002, 0.062, 0.036, far ? -0.45 : 0.45, {
          white: true,
          flat: true,
          dim: far ? 0.2 : 0,
        }),
      ];
    };
    const swing = Math.sin(o.tail * TAU) * 0.05;
    return {
      ...h,
      parts: [
        ...along(
          [
            [-0.46, 0.34],
            [-0.62, 0.42],
            [-0.68 + swing, 0.58],
            [-0.62 + swing * 2, 0.74],
            [-0.52 + swing * 3, 0.78],
          ],
          0.05,
          0.042,
          -0.3,
          { ringed: true }
        ),
        ...leg(0.22, 0.5, true),
        ...leg(-0.34, 0.25, true),
        ball(-0.06, 0.34 + bob, 0.43, 0.165, 0),
        ball(-0.32, 0.33 + bob, 0.19, 0.185, 0.1),
        ball(0.24, 0.36 + bob, 0.19, 0.17, 0.1),
        ball(0.37, 0.42 + bob, 0.13, 0.13, 0.2, { white: true, flat: true }),
        ...leg(0.28, 0, false),
        ...leg(-0.28, 0.75, false),
        ...h.parts,
      ],
    };
  },
  /** A kitten looking over the edge of something: its head, and two paws. */
  peek(o) {
    const h = head(o.turn * 0.02, 0.24 + (o.up ?? 0) * 0.06, 1.05, o);
    return {
      ...h,
      parts: [
        ball(0, 0.0, 0.2, 0.18, 0),
        ...h.parts,
        ball(-0.2, 0.02, 0.07, 0.05, 1.6, { white: true, flat: true }),
        ball(0.2, 0.02, 0.07, 0.05, 1.6, { white: true, flat: true }),
      ],
    };
  },
};

// Eyes, in dots, for heads of three sizes: l light, d dark, i the pupil, w a glint, s the line of a shut one.
const LOOKS = [
  [17, ['.ll.', 'lwil', 'liil', '.di.'], ['....', '....', 's..s', '.ss.']],
  [9, ['lll', 'wil', 'dil'], ['...', 's.s', '.s.']],
  [6, ['li', 'di'], ['..', 'ss']],
  [0, ['l'], ['s']],
];

/** Is the point (x, y) in the triangle with these corners? */
function inside(x, y, [a, b, c]) {
  /** On which side of the line from p to q it is. */
  const side = (p, q) => (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]);
  const [d, e, f] = [side(a, b), side(b, c), side(c, a)];
  return (d >= 0 && e >= 0 && f >= 0) || (d <= 0 && e <= 0 && f <= 0);
}

const drawn = new Map();

/**
 * A cat as dots: a list of [column, row, colour], from the dot on the ground under its middle (rows go down).
 *   pose, coat   one of POSES and of COATS
 *   tall         how many dots high it would be if it sat
 *   o            what it's doing (see POSES), and blink: are its eyes shut?
 *   light        the light on its edges: [from the left, from the right] (a colour each, or null)
 *   flip         it's the other way round
 */
function catDots(pose, coat, tall, o = {}, light = [null, null], flip = false) {
  const how = { turn: 0, tail: 0, step: 0, breath: 0, ears: 0, ...o };
  for (const k of ['tail', 'step']) how[k] = Math.round(how[k] * 12) / 12;
  for (const k of ['turn', 'ears', 'up', 'paw']) if (how[k]) how[k] = Math.round(how[k] * 5) / 5;
  const key = JSON.stringify([pose, coat, Math.round(tall * 4), how, light, flip]);
  let dots = drawn.get(key);
  if (!dots) {
    if (drawn.size > 600) drawn.clear();
    dots = make(POSES[pose](how), COATS[coat], tall, how, flip ? [light[1], light[0]] : light);
    if (flip) dots = dots.map(([i, j, c]) => [-1 - i, j, c]);
    drawn.set(key, dots);
  }
  return dots;
}

/** Work those dots out. */
function make({ parts, face, ears, shut }, coat, tall, { blink }, light) {
  // a sheet of dots that it fits on: column 0 is `left` of its middle, row 0 is at its top
  const left = Math.ceil(0.86 * tall);
  const [w, top] = [left * 2, Math.ceil(1.24 * tall)];
  const h = top + 3;
  const near = new Float32Array(w * h).fill(-1e9); // what's nearest to us at each dot...
  const which = new Int16Array(w * h).fill(-1); // ...and which part that is (-2: an ear, -3: the inside of one)
  /** Go through the dots of the sheet between these places: each(k, x, y). */
  const over = (x0, x1, y0, y1, each) => {
    const [i0, i1] = [
      Math.max(0, Math.floor(x0 * tall) + left),
      Math.min(w - 1, Math.ceil(x1 * tall) + left),
    ];
    const [j0, j1] = [Math.max(0, top - Math.ceil(y1 * tall)), Math.min(h - 1, top - Math.floor(y0 * tall))];
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++) each(j * w + i, (i - left + 0.5) / tall, (top - j - 0.5) / tall);
  };
  // (each part in its turn: n is its number, and the nearest one at a dot wins)
  parts.forEach((p, n) =>
    // (d: 0 in its middle, 1 at its edge; front: how near to us it is there)
    over(p.x - p.rx, p.x + p.rx, p.y - p.ry, p.y + p.ry, (k, x, y) => {
      const [a, b] = [(x - p.x) / p.rx, (y - p.y) / p.ry];
      const d = a * a + b * b;
      if (d > 1) return;
      const front = p.z + Math.sqrt(1 - d) * 0.3;
      if (front <= near[k]) return;
      near[k] = front;
      which[k] = n;
    })
  );
  for (const ear of ears) {
    const mid = [0, 1].map((c) => (ear[0][c] + ear[1][c] + ear[2][c]) / 3);
    const small = ear.map((p) => p.map((c, k) => mid[k] + (c - mid[k]) * 0.5 - (k ? 0.01 : 0)));
    const [xs, ys] = [0, 1].map((c) => ear.map((p) => p[c]));
    // (an ear's dots: fur, with the inside of the ear in the middle where it's big enough to show)
    over(Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys), (k, x, y) => {
      if (near[k] >= 1.05 || !inside(x, y, ear)) return;
      which[k] = tall > 13 && inside(x, y, small) ? -3 : -2;
    });
  }

  // its fur
  const fur = new Array(w * h).fill(null);
  // (each dot's shade: by how the part it's on is turned to the light, and then the coat's markings)
  over(-1, 1, -1, 2, (k, x, y) => {
    const n = which[k];
    if (n === -1) return;
    const [i, j] = [k % w, Math.floor(k / w)];
    if (n < -1) {
      fur[k] = n === -3 ? INNER : tone(coat.fur, 0.5, i, j);
      return;
    }
    const p = parts[n];
    const [a, b] = [(x - p.x) / p.rx, (y - p.y) / p.ry];
    const c = Math.sqrt(Math.max(0, 1 - a * a - b * b));
    let v = 0.47 - a * 0.17 + b * 0.27 + c * 0.1 - (p.dim ?? 0) - clamp(0.16 - y) * 0.9;
    const white = coat.white && coat.bib && (p.white || (p.socks && y < 0.13));
    let list = white ? coat.white : coat.fur;
    if (coat.patches && !p.white) {
      const patch = noise(x * 3.4 + 7, y * 3.4 + 3, 5);
      if (patch > 0.58) list = coat.patches[0];
      else if (patch < 0.33) list = coat.patches[1];
    }
    if (white) v += 0.16;
    else if (coat.stripes) {
      // over its back, round its tail, and on its forehead
      const wave = p.ringed
        ? (p.tip * 5) % 1 > 0.55
        : !p.flat && Math.sin(x * 46 + Math.sin(y * 17) * 1.5) > 0.35 && (p.z < 0.9 ? b > -0.35 : b > 0.3);
      if (wave) v -= coat.stripes;
    }
    fur[k] = tone(list, v, i, j);
  });

  // its edges: dark below, and with the light of a sign on them
  const lit = fur.slice();
  /** Is a part of it there, this far from a dot in column i? */
  const has = (k, i, aside) => i + aside >= 0 && i + aside < w && fur[k + aside] !== null;
  for (let k = 0; k < w * h; k++) {
    const c = fur[k];
    if (!c) continue;
    const i = k % w;
    const [l, r] = [has(k, i, -1), has(k, i, 1)];
    const thin = (!l && !has(k, i, 2)) || (!r && !has(k, i, -2)); // (a tail or a leg would be nothing but light)
    if (!l && light[0]) lit[k] = mix(c, light[0], thin ? 0.3 : 0.58);
    else if (!r && light[1]) lit[k] = mix(c, light[1], thin ? 0.3 : 0.58);
    else if (k < w || !fur[k - w]) lit[k] = mix(c, [205, 205, 240], 0.2);
    else if (k + w >= w * h || !fur[k + w]) lit[k] = mix(c, INK, 0.45);
  }

  // its face
  /** Put a colour on a dot: i to the right of its middle, j rows below the ground's. */
  const put = (i, j, c) => {
    if (i + left >= 0 && i + left < w && j + top >= 0 && j + top < h) lit[(j + top) * w + i + left] = c;
  };
  const wide = face.q * 0.54 * tall; // its head, in dots
  const [, open, closed] = LOOKS.find(([from]) => wide >= from);
  const look = blink || shut ? closed : open;
  const size = look[0].length;
  for (const way of [-1, 1]) {
    const apart = face.q * (0.138 - Math.abs(face.turn) * 0.018);
    const i0 = Math.round((face.x + way * apart) * tall - size / 2);
    const j0 = -Math.round((face.y + face.q * 0.02) * tall) - Math.ceil(look.length / 2);
    for (let y = 0; y < look.length; y++)
      for (let x = 0; x < size; x++) {
        const what = look[y][x];
        if (what === '.') continue;
        put(
          i0 + x,
          j0 + y,
          what === 'l' ? coat.eyes[1] : what === 'd' ? coat.eyes[0] : what === 'w' ? GLINT : INK
        );
      }
  }
  const nx = Math.round((face.x + face.turn * 0.03) * tall - 0.5);
  const ny = -Math.round((face.y - face.q * 0.075) * tall);
  put(nx, ny, NOSE);
  if (wide > 11) put(nx - 1, ny, NOSE);
  if (wide > 8.5) {
    put(nx, ny + 1, mix(INK, NOSE, 0.3));
    for (const way of [-1, 1]) put(nx + way, ny + 2, mix(INK, NOSE, 0.2));
  }

  const dots = [];
  for (let k = 0; k < w * h; k++) if (lit[k]) dots.push([(k % w) - left, Math.floor(k / w) - top, lit[k]]);
  return dots;
}

/** One of a list of shades for v (0 to 1), with a little of the pattern where two meet. */
const tone = (list, v, i, j) =>
  list[
    clamp(Math.floor(clamp(v) * (list.length - 1) + 0.5 + (grain(i, j) - 0.5) * 0.35), 0, list.length - 1)
  ];

// each from dark to light
const CITY_SKY = colours(
  '#080816 #0d0c20 #14112e #1d173c #2a204e #3a2b60 #4f3b74 #6c5590 #9785b6 #cdc6e6 #f3f1fc'
);

const BRICK = colours('#100c1a #1b1325 #2a1b31 #3b263c #4e3247 #674253 #885a65 #b08383');

const PLASTER = colours('#0c0e1c #141929 #1e263b #2b354e #3b4865 #52617f #7485a1 #a0b2c8');

const STONE = colours('#090b17 #101424 #191f33 #242c44 #323c58 #46526f #62718f #8d9dba');

const IRON = colours('#07080f #0f111c #191d2c #272d40 #3a425a #566180 #808eac #b6c3da');

const WOOD = colours('#140e16 #231721 #36232d #4d3238 #6a4645 #8c6251 #b38969');

const GREEN = colours('#07110f #0c1d1e #122c2c #1a3f3c #26564f #3a7265 #619786');

const CARD = colours('#261719 #412824 #5f3e31 #805941 #a47755 #c99c72');

const WARM = colours('#6b3026 #a5552c #dc8f3c #f7c262 #ffe398 #fff6d4');

const CLOTH = colours('#3a1420 #64203a #93304e #c04a66');

const LEAF = colours('#0c1f1c #16382c #24553a #3c7a4a #67a45f');

const HAZE = [40, 34, 74];

const PINK = [255, 79, 154];

const TEAL = [63, 224, 208];

const AMBER = [255, 180, 92];

const SHOPLIGHT = [255, 196, 110];

const LAMP = [255, 222, 168];

/**
 * How the scene is seen on a picture w by h dots: `viewer`, and
 *   left, right   where the walls on the two sides are. In a wide window the alley is wider
 *   moon          its middle and its size: [i, j, q]
 * over: what's different, for a look from another spot.
 */
function alleyView(w, h, over) {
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

const NEAR_LEFT = { z: 12, top: 10.5 };

const NEAR_RIGHT = { z: 10.5, top: 8.2 };

const LOW_LEFT = { z: 19, top: 5.2 };

const LOW_RIGHT = { z: 19, top: 4.2 };

const END = { z: 23.5, top: 7.4, half: 11 };

/** The two neon signs of a view: a board that sticks out of the wall, its side to us. */
const signsOf = (v) => [
  { x0: v.left, x1: v.left + 0.86, y0: 3.75, y1: 6, z: 6.5, icons: ['paw', 'heart', 'paw'] },
  { x0: v.right - 0.92, x1: v.right, y0: 3.5, y1: 6.05, z: 9.3, icons: ['fish', 'bowl', 'fish'] },
];

/** Where things stand in the alley: what the cats sit on, and what steams or drips. */
const spotsOf = (v) => ({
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

/** What the four pictures of the scene are: with the signs off, and with one more light on in each. */
const LIGHTS = ['off', 'pink', 'green', 'win'];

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

const OPEN = { front: 0, top: 0.13, under: -0.15, left: 0.03, right: -0.02 };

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
const onLine = (a, b, sag, t) => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t),
  a[2] + (b[2] - a[2]) * t,
];

/** The lines over the alley: for the cat that walks on one, for washing, and for the little lamps; each [from, to, how far it hangs]. */
const linesOf = (v) => ({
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
function round(y, rx, ry) {
  // (twelve of them)
  return Array.from({ length: 12 }, (_, n) => [
    Math.cos((n * Math.PI) / 6) * rx,
    y + Math.sin((n * Math.PI) / 6) * ry,
  ]);
}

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

const CAT_UP = 2.1;

/** Where the neon cat is in a view: the column of its middle, the row of its foot, half its width and its height, in dots. */
function neonCatIn(v) {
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
function neonDots(v, left, right, only = false) {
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
function towersOf(v) {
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
function alleyPictures(w, h, over) {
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

/** How bright a neon sign is: it buzzes now and then. every: after how many seconds; from: where it begins. */
function buzz(t, every, from) {
  const s = (t + from) % every;
  if (s < 0.1) return 0.35;
  if (s > 0.18 && s < 0.27) return 0.6;
  if (s > 0.5 && s < 0.72) return 0.15;
  return 1;
}

/** How bright the neon cat is, `win` seconds into a win (null: none): it stutters, lights up, and goes out again. */
function neonAt(win) {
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

const BLUE_EDGE = [126, 132, 190];

/**
 * The cats of a view: each has a pose and a coat, where it is ([x, y, z]), how tall it would sit (metres), which
 * way round it is, and the light on its left and right edge.
 */
function catsIn(v) {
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

const SWIMS = [TEAL, PINK, [255, 216, 74], [190, 140, 255]];

/** What swims out of the neon cat: each has its way through the alley, its colour, its size (metres) and when it leaves. Every fourth is a heart. */
function shoalIn(v) {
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

/** How much of what's round it is seen in the ground: nearly all in a puddle, and on the wet stones more, the further off. */
const mirrors = (what, z) => (what === PUDDLE ? 0.8 : clamp(0.16 + z / 34, 0, 0.5));

/** Alleycat from its painted pictures (alleyPictures), w by h dots: returns draw(ctx, t, win). over: see alleyView. */
function alleyPlay(w, h, [off, pink, green, neon, { dots: map }, mirror, drift], over) {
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

// each from dark to light
const SKY = colours(
  '#040a1a #071126 #0a1a35 #0d2645 #113556 #164a68 #1e6479 #2a8090 #42a0a6 #74c6c2 #b8ebe4'
);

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
function eased(t) {
  return t * t * (3 - 2 * t);
}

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
function cloudy(x, y, s) {
  return noise(x, y, s) * 0.55 + noise(x * 2.1, y * 2.1, s + 1) * 0.3 + noise(x * 4.3, y * 4.3, s + 2) * 0.15;
}

/** A number, kept between two others. */
function clamp(v, low = 0, high = 1) {
  return Math.max(low, Math.min(high, v));
}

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

/**
 * How a scene is seen: what's given (w and h, the picture's size in dots; far, dots to a metre one
 * metre away; line and mid, the row of the horizon and the column straight ahead; eye, where we
 * are), and where a point is on it.
 */
const viewer = (v) => ({
  ...v,
  /** The column of a point x to the right, z metres on. */
  sx: (x, z) => v.mid + ((x - v.eye.x) * v.far) / z,
  /** The row of a point y up, z metres on. */
  sy: (y, z) => v.line + ((v.eye.y - y) * v.far) / z,
});

/**
 * What a scene is painted on, w by h dots: `many` pictures of it (in other light, say), and a map with
 * how far off each dot is (red: see `packed`; 0: the sky) and what it is (green). Whatever is nearest
 * is what's seen, in any order they're painted.
 */
function plate(w, h, many = 1) {
  const all = Array.from({ length: many + 1 }, () => new Uint8ClampedArray(w * h * 4));
  const map = all[many];
  const deep = new Float32Array(w * h).fill(1e9);
  return {
    w,
    h,
    pictures: all.map((dots) => ({ w, h, dots })),
    /** How far off is what's at a dot? */
    at: (i, j) => (i < 0 || j < 0 || i >= w || j >= h ? 0 : deep[j * w + i]),
    /** Paint a dot of something z metres off: its colour in each picture (or the same in all). */
    put(i, j, z, what, ...colour) {
      if (i < 0 || j < 0 || i >= w || j >= h) return;
      const n = j * w + i;
      if (z > deep[n]) return;
      deep[n] = z;
      for (let p = 0; p < many; p++) {
        all[p].set(colour[p] ?? colour[0], n * 4);
        all[p][n * 4 + 3] = 255;
      }
      map[n * 4] = packed(z);
      map[n * 4 + 1] = what;
      map[n * 4 + 3] = 255;
    },
    /** Lay a see-through colour over a dot, in every picture. */
    veil(i, j, colour, a) {
      if (i < 0 || j < 0 || i >= w || j >= h || a <= 0) return;
      const k = (j * w + i) * 4;
      for (let p = 0; p < many; p++)
        for (let c = 0; c < 3; c++) all[p][k + c] += (colour[c] - all[p][k + c]) * a;
    },
  };
}

/**
 * Paint something flat: p is one corner, a and b its two sides from there ([x, y, z] each, in metres,
 * square to each other). look(u, v, i, j, z) gives its colours at a point: u and v from 0 to 1 along the
 * two sides (null: nothing's there).
 */
function panel(s, v, p, a, b, what, look) {
  const n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const from = [p[0] - v.eye.x, p[1] - v.eye.y, p[2]];
  const top = from[0] * n[0] + from[1] * n[1] + from[2] * n[2];
  const [aa, bb] = [a, b].map((e) => e[0] ** 2 + e[1] ** 2 + e[2] ** 2);
  const corners = [
    [0, 0],
    [1, 0],
    [0, 1],
    [1, 1],
  ].map(([f, g]) => [0, 1, 2].map((k) => p[k] + a[k] * f + b[k] * g));
  let [i0, i1, j0, j1] = [0, s.w - 1, 0, s.h - 1];
  if (corners.every((c) => c[2] > 0.4)) {
    const [is, js] = [corners.map((c) => v.sx(c[0], c[2])), corners.map((c) => v.sy(c[1], c[2]))];
    i0 = Math.max(0, Math.floor(Math.min(...is)));
    i1 = Math.min(i1, Math.ceil(Math.max(...is)));
    j0 = Math.max(0, Math.floor(Math.min(...js)));
    j1 = Math.min(j1, Math.ceil(Math.max(...js)));
  }
  for (let j = j0; j <= j1; j++)
    for (let i = i0; i <= i1; i++) {
      const [dx, dy] = [(i + 0.5 - v.mid) / v.far, (v.line - j - 0.5) / v.far];
      const under = dx * n[0] + dy * n[1] + n[2];
      if (!under) continue;
      const z = top / under;
      if (z < 0.4 || z > s.at(i, j)) continue;
      const q = [dx * z - from[0], dy * z - from[1], z - from[2]];
      const f = (q[0] * a[0] + q[1] * a[1] + q[2] * a[2]) / aa;
      const g = (q[0] * b[0] + q[1] * b[1] + q[2] * b[2]) / bb;
      if (f < 0 || g < 0 || f > 1 || g > 1) continue;
      const c = look(f, g, i, j, z);
      if (c) s.put(i, j, z, what, ...(Array.isArray(c[0]) ? c : [c]));
    }
}

/**
 * Paint a box ([x from, to, y from, to, z from, to]), the faces of it that we see. look(face, x, y, z, i, j)
 * gives its colours: face is 'front' (to us), 'top', 'under', 'left' or 'right' (the way it looks).
 */
function block(s, v, [x0, x1, y0, y1, z0, z1], what, look) {
  const [X, Y, Z] = [x1 - x0, y1 - y0, z1 - z0];
  if (z0 > 0.4)
    panel(s, v, [x0, y0, z0], [X, 0, 0], [0, Y, 0], what, (f, g, i, j) =>
      look('front', x0 + f * X, y0 + g * Y, z0, i, j)
    );
  if (v.eye.y > y1 || v.eye.y < y0) {
    const [y, face] = v.eye.y > y1 ? [y1, 'top'] : [y0, 'under'];
    panel(s, v, [x0, y, z0], [X, 0, 0], [0, 0, Z], what, (f, g, i, j) =>
      look(face, x0 + f * X, y, z0 + g * Z, i, j)
    );
  }
  if (v.eye.x < x0 || v.eye.x > x1) {
    const [x, face] = v.eye.x < x0 ? [x0, 'left'] : [x1, 'right'];
    panel(s, v, [x, y0, z0], [0, 0, Z], [0, Y, 0], what, (f, g, i, j) =>
      look(face, x, y0 + g * Y, z0 + f * Z, i, j)
    );
  }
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

// What a dot of the map can be:
const LAND = 1;

const PUDDLE = 2;

const FIELD = 3;

const WET = 4;

/**
 * What the water mirrors, as a picture: each dot of it (see PUDDLE, FIELD and WET) has the number of the dot that's seen
 * in it, and 1, in its red, green and blue (a byte each, the lowest first; 0: nothing that's in the picture).
 * The line of sight goes on from the water, up. What's z metres off is seen in it as far below the horizon as it's
 * above, less twice our height there; so the search is from the nearest down to the sky. map: the plate's map; low: how high
 * the water in FIELD is (the rest: 0).
 */
function mirrored(s, v, map, low = 0) {
  const { w, h, line, far, eye } = v;
  const dots = new Uint8ClampedArray(w * h * 4);
  for (let j = line; j < h; j++)
    for (let i = 0; i < w; i++) {
      const k = (j * w + i) * 4;
      const what = map[k + 1];
      if (what !== PUDDLE && what !== FIELD && what !== WET) continue;
      const own = s.at(i, j);
      const sky = 2 * line - j - 1; // the row that's as far above the horizon
      const tall = 2 * (eye.y - (what === FIELD ? low : 0)) * far;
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

/**
 * The water of a view: for each dot of it its place (k), the place it mirrors (from; -4: nothing in the picture), its
 * column and row, what it is, and how strong a mirror. mirror: the picture that says so (see `mirrored`); mirrors(what, z): how strong one z metres off is.
 */
function waterIn(v, map, mirror, mirrors) {
  const places = [];
  for (let k = 0; k < map.length; k += 4) if ([PUDDLE, FIELD, WET].includes(map[k + 1])) places.push(k);
  const n = places.length;
  const water = {
    n,
    k: Int32Array.from(places),
    from: new Int32Array(n),
    i: new Int16Array(n),
    j: new Int16Array(n),
    what: new Uint8Array(n),
    strong: new Float32Array(n),
    at: new Int32Array(map.length / 4).fill(-1), // the number that a dot of the picture has here
  };
  // what's known of each dot
  places.forEach((k, m) => {
    water.from[m] = (mirror[k] + mirror[k + 1] * 256 + mirror[k + 2] * 65536 - 1) * 4;
    water.what[m] = map[k + 1];
    water.strong[m] = mirrors(map[k + 1], unpacked(map[k]));
    water.i[m] = (k / 4) % v.w;
    water.j[m] = Math.floor(k / 4 / v.w);
    water.at[k / 4] = m;
  });
  return water;
}

/**
 * Rings on the water, from what fell in at (x, z) `age` seconds ago: bend is where each dot of water looks a bit
 * to the side (rows), bright where a ring catches the light. big: how far they go, in metres.
 */
function ringsOn(v, water, off, bright, { x, z, age, big = 0.5, level = 0 }) {
  const out = 0.06 + big * Math.min(1, age / 1.1) ** 0.75;
  const fades = clamp(1 - age / 1.15);
  if (!fades || z < 1.2) return;
  const one = v.far / z;
  const flat = ((v.eye.y - level) * v.far) / (z * z); // rows to a metre of z
  const [i0, j0] = [v.sx(x, z), v.sy(level, z)];
  const [rx, ry] = [out * one + 1, out * flat + 1];
  const wide = Math.max(0.035, 0.6 / one, 0.5 / flat);
  const [i1, i2] = [Math.max(0, Math.floor(i0 - rx)), Math.min(v.w - 1, i0 + rx)];
  const last = Math.min(v.h - 1, j0 + ry);
  // (most dots are on neither of its two rings: they're passed over with the least work)
  const [out2, half] = [(out + wide) ** 2, out * 0.55];
  const [gap0, gap1] = [(half + wide) ** 2, Math.max(0, out - wide) ** 2];
  const hole = Math.max(0, half - wide) ** 2;
  for (let j = Math.max(0, Math.floor(j0 - ry)); j <= last; j++) {
    const b = (j + 0.5 - j0) / flat;
    for (let i = i1; i <= i2; i++) {
      const a = (i + 0.5 - i0) / one;
      const d2 = a * a + b * b;
      if (d2 > out2 || d2 < hole || (d2 > gap0 && d2 < gap1)) continue;
      const m = water.at[j * v.w + i];
      if (m < 0) continue;
      const d = Math.sqrt(d2);
      const most = water.what[m] === WET ? 0.35 : 0.75;
      for (let n = 0; n < 2; n++) {
        const ring = n ? half : out;
        const near = 1 - Math.abs(d - ring) / wide;
        if (near <= 0) continue;
        const part = n ? 0.6 : 1;
        off[m] += (d < ring ? 2 : -2) * fades * part;
        bright[m] = Math.max(bright[m], near * fades * part * most);
      }
    }
  }
}

// ---------------- what there is to show ----------------

/** A picture w by h dots with nothing on it: what's put on it is all that's seen. (Like `picture`, and clear() wipes it.) */
function onNothing(w, h) {
  const paper = new ImageData(w, h);
  const { data } = paper;
  return {
    w,
    h,
    /** Paint a dot (z isn't used here: what's painted last is in front). */
    put(i, j, z, colour, a = 1) {
      if (i < 0 || j < 0 || i >= w || j >= h || a <= 0) return;
      const k = (j * w + i) * 4;
      const there = data[k + 3] / 255;
      for (let n = 0; n < 3; n++)
        data[k + n] = there ? data[k + n] + (colour[n] - data[k + n]) * Math.max(a, 1 - there) : colour[n];
      data[k + 3] = (there + (1 - there) * a) * 255;
    },
    /** Wipe it. */
    clear: () => data.fill(0),
    /** Put it on the canvas. */
    show: (ctx) => ctx.putImageData(paper, 0, 0),
  };
}
/** A neon fish that swims by in a win, from one side to the other, as `drawFish` takes it; win: how far into it. wide: how far it goes, high: the row it's on. */
function passing(win, wide, high, size) {
  const age = clamp((win - 0.3) / 3.3);
  const back = age > 0.5;
  const over = back ? 2 - age * 2 : age * 2;
  return {
    i: wide * (-0.15 + 1.3 * over),
    j: high + Math.sin(win * 5) * size * 0.35,
    z: 1,
    q: size,
    way: back ? -1 : 1,
    age: 0.1 + swell(age, 0, 0.05, 0.95, 1) * 0.3,
    f: { colour: back ? PINK : TEAL, at: 0, heart: false },
  };
}
/** For SHOWS: a cat by itself. tall: how big it is, as a share of the picture's height. */
const byItself = (pose, coat, tall) => ({
  /** It does what it does in the alley. */
  play(w, h) {
    const pic = onNothing(w, h);
    const foot = Math.round(h * (pose === 'sit' ? 0.9 : 0.78));
    const light = [PINK, TEAL];
    /** Draw it for a moment. */
    return (ctx, t, win) => {
      pic.clear();
      const fish =
        win == null || win < 0.3 || win > 3.6
          ? null
          : passing(win, w, h * (pose === 'sit' ? 0.2 : 0.28), h * 0.11);
      const s = (t * 0.8) % 11;
      const way = fish
        ? clamp((fish.i - w * 0.45) / (w * 0.3), -0.8, 0.8)
        : 0.8 * (swell(s, 2, 2.3, 4, 4.3) - swell(s, 6, 6.3, 8, 8.3));
      const does = {
        turn: way,
        blink: !fish && t % 4.1 < 0.16,
        tail: (t * (fish ? 1.2 : 0.42)) % 1,
        breath: Math.sin(t * 1.9) > 0 ? 1 : 0,
        step: (t * 0.85) % 1,
      };
      if (fish) does.up = 1;
      if (fish && pose === 'sit' && Math.abs(way) < 0.7) does.paw = 0.7 + 0.3 * Math.sin(t * 15);
      if (pose === 'walk') {
        does.turn = 0;
        for (let i = 0; i < w; i++) pic.put(i, foot, 1, [92, 84, 128]); // (the line that it's on)
      }
      const as = pose === 'sleep' && fish ? 'loaf' : pose;
      const i = Math.round(w * (pose === 'sit' ? 0.47 : 0.5));
      paintCat(pic, catDots(as, coat, h * tall, does, light), i, foot, 1);
      if (pose === 'sleep' && !fish)
        for (const m of [0, 1]) {
          const age = (t * 0.3 + m * 0.5) % 1;
          const [a, b] = [i - h * tall * 0.24 + age * 6, foot - h * tall * 0.6 - age * h * 0.28].map(
            Math.round
          );
          ZED.forEach((row, q) =>
            // (each of its dots)
            [...row].forEach(
              (c, p) => c === 'X' && pic.put(a + p, b + q, 1, [196, 190, 236], swell(age, 0, 0.2, 0.6, 1))
            )
          );
        }
      if (fish) drawFish(pic, fish, win);
      pic.show(ctx);
    };
  },
});
/**
 * For SHOWS: the scene, seen up close. at: the point that's in the middle ([x, y, z], metres), tall: how many metres of
 * it fit in the height at least, and a third more in the width; more(w, h, one): what else is different (see alleyView).
 */
function close([x, y, z], tall, more = () => ({})) {
  /** How it's looked at, and how many rows of dots are painted above what's shown (the horizon is there, and what the ground mirrors). */
  const aim = (w, h) => {
    const one = Math.min(h / tall, w / tall / 1.33); // dots to a metre there
    const line = h / 2 - (1.55 - y) * one;
    const up = Math.max(0, Math.ceil(40 - line));
    return [
      up,
      {
        far: one * z,
        line: Math.round(line + up),
        mid: w / 2 - x * one,
        ...SIDES,
        wide: false,
        moon: [-99, -99, 5],
        ...more(w, h, one),
      },
    ];
  };
  return {
    /** Its pictures. */
    paint(w, h) {
      const [up, look] = aim(w, h);
      return alleyPictures(w, h + up, look);
    },
    /** Plays it, moved up by what isn't shown. */
    play(w, h, pics) {
      const [up, look] = aim(w, h);
      const draw = alleyPlay(w, h + up, pics, look);
      /** Draw it for a moment. */
      return (ctx, t, win) => draw({ putImageData: (paper) => ctx.putImageData(paper, 0, -up) }, t, win);
    },
  };
}
const SIDES = { left: -2.6, right: 2.8 }; // where the alley's walls are in those
const SHOWS = {
  scene: { paint: (w, h) => alleyPictures(w, h), play: alleyPlay },
  'sit-ginger': byItself('sit', 'ginger', 0.74),
  'loaf-grey': byItself('loaf', 'grey', 0.74),
  'sleep-cream': byItself('sleep', 'cream', 0.74),
  'walk-black': byItself('walk', 'black', 0.6),
  'sit-tuxedo': byItself('sit', 'tuxedo', 0.74),
  'loaf-tabby': byItself('loaf', 'tabby', 0.74),
  'walk-calico': byItself('walk', 'calico', 0.6),
  rooftops: close([0.5, 10.2, 22.9], 8.4, (w, h, one) => ({
    moon: [w / 2 + one * 3.6, h / 2 - one * 3.1, one * 0.72].map(Math.round),
  })),
  kitten: close([-1.46, 0.46, 3.7], 1.15),
  'fire-escape': close([-1.72, 5, 8.4], 5.1),
  washing: close([-0.4, 4.25, 12.6], 1.75),
  sign: close([-2, 4.86, 6.5], 3),
  shop: close([0, 2.35, 23], 5.6),
  'neon-cat': {
    /** It's lit, and winks now and then; for its win it goes out, stutters, and lights up again. */
    play(w, h) {
      const pic = onNothing(w, h);
      const z = END.z - 0.6;
      const far = ((w * 0.43) / 2.95) * z;
      const one = far / z;
      const v = viewer({
        w,
        h,
        far,
        wide: false,
        mid: w * 0.483,
        line: h * 0.77 + (END.top + CAT_UP - 1.55) * one,
        eye: { x: 0, y: 1.55 },
      });
      const at = neonCatIn(v);
      /** Draw it for a moment. */
      return (ctx, t, win) => {
        pic.clear();
        const lit =
          win == null ? (t % 9 < 0.1 ? 0.5 : 1) : win < 0.5 ? [0, 0.7, 0, 0.4, 0][Math.floor(win * 10)] : 1;
        const s = win ?? t % 6;
        const wink = s > 2 && s < 2.4;
        const [i0, j0, reach] = [at.i, at.j - at.high * 0.45, w * 0.5];
        for (let j = 0; j < h; j++)
          for (let i = 0; i < w; i++) {
            const d = Math.hypot(i - i0, j - j0) / reach;
            if (d < 1 && lit) pic.put(i, j, 1, PINK, steps((1 - d) ** 1.5 * 0.5 * lit, i, j));
          }
        for (const [i, j, c] of neonDots(v, 'open', wink ? 'shut' : 'open'))
          pic.put(i, j, 1, mix([64, 50, 92], mix(c, [255, 255, 255], 0.3), lit));
        if (win > 0.6)
          for (let n = 0; n < 12; n++) {
            const age = (win - 0.6 - n * 0.14) / 1.7;
            if (age <= 0 || age >= 1) continue;
            const a = n * 2.4 + 0.4;
            const out = eased(age) * w * 0.62;
            drawFish(
              pic,
              {
                i: i0 + Math.cos(a) * out,
                j: j0 + h * 0.1 + Math.sin(a) * out,
                z: 1,
                q: 2 + age * h * 0.075,
                way: Math.cos(a) > 0 ? 1 : -1,
                age,
                f: { colour: SWIMS[n % 4], at: n, heart: n % 4 === 3 },
              },
              win
            );
          }
        pic.show(ctx);
      };
    },
  },
  'neon-fish': {
    /** One swims on the spot; for its win a shoal swims by. */
    play(w, h) {
      const pic = onNothing(w, h);
      /** One of the shoal: its size, and where it is. */
      const one = (i, j, q, n, win) =>
        drawFish(
          pic,
          { i, j, z: 1, q, way: 1, age: 0.3, f: { colour: SWIMS[n % 4], at: n, heart: false } },
          win
        );
      /** Draw it for a moment. */
      return (ctx, t, win) => {
        pic.clear();
        if (win != null)
          for (let n = 1; n < 10; n++) {
            const over = (win * (0.42 + (n % 3) * 0.06) - n * 0.07) * 1.6;
            one(
              w * (over - 0.2),
              h * (0.12 + ((n * 0.37) % 0.8)) + Math.sin(win * 4 + n) * 1.5,
              h * (0.1 + (n % 3) * 0.02),
              n,
              win
            );
          }
        one(
          w * 0.48 + Math.sin(t * 1.3) * w * 0.03,
          h * 0.5 + Math.sin(t * 2.1) * h * 0.04,
          w * 0.32,
          0,
          win ?? t * 0.45
        );
        pic.show(ctx);
      };
    },
  },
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
/** SVG drawn in its own units, put at (x, y) and scaled by s (sx, sy to stretch or flip). */
const put = (inner, x, y, sx, sy = sx) =>
  `<g transform="translate(${fx(x)} ${fx(y)}) scale(${+sx.toFixed(4)} ${+sy.toFixed(4)})">${inner}</g>`;

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="alleycat ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- showing them ----------------
// Every picture here is painted by the code above, a few hundred dots across at most, and shown
// big. That's done once, in a worker (a thread of its own, running this same file), so the page
// never waits for it. An element of this file's own, <alleycat-view>, then plays it for as long as it's
// on a page: a dozen times a second it puts together the pictures that were painted, and draws
// smoke, sparks and the like dot by dot. It rests while it's out of sight.

/** The HTML for something in SHOWS, `w` x `h` px, each of its dots `dot` px big. */
function view(what, w, h, dot) {
  const [across, down] = [Math.ceil(w / dot), Math.ceil(h / dot)];
  return `<alleycat-view data-shows="${what}" data-across="${across}" data-down="${down}" data-place="${fx(w)} ${fx(h)} ${dot}" style="left:${fx((w - across * dot) / 2)}px;width:${across * dot}px;height:${down * dot}px"></alleycat-view>`;
}
/** One thing from the scene, `size` px across. */
const model = (what, size) => box(size, size, view(what, size, size, clamp(Math.round(size / 90), 2, 6)));
/** Something that fills a box of `w` x `h` px, painted about `rows` dots high (more where it's upright). */
const filling = (what, w, h, rows = LINES) =>
  box(w, h, view(what, w, h, clamp(Math.round(Math.min(h, w / 1.33) / rows), 2, 8)), 'alleycat-cut');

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

if (typeof customElements !== 'undefined' && !customElements.get('alleycat-view'))
  customElements.define(
    'alleycat-view',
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
          this.classList.add('alleycat-on');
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
export const paper = 'radial-gradient(circle, #2a2050, #0d0c1c)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'cat', name: { en: 'Alley cat', es: 'Gato callejero' }, draw: (s) => cat(s), win },
  {
    id: 'rooftops',
    name: { en: 'Rooftops at night', es: 'Azoteas de noche' },
    fills: true,
    wide: true,
    draw: (w, h) => rooftops(w, h),
    win,
  },
  {
    id: 'kitten',
    name: { en: 'Kitten in a box', es: 'Gatito en una caja' },
    fills: true,
    draw: (w, h) => kittenInBox(w, h),
    win,
  },
  { id: 'neon-cat', name: { en: 'Neon cat', es: 'Gato de neón' }, draw: (s) => neonCatSign(s), win },
  {
    id: 'shop',
    name: { en: 'Fish shop', es: 'Pescadería' },
    fills: true,
    wide: true,
    draw: (w, h) => fishShop(w, h),
    win,
  },
  {
    id: 'walking',
    name: { en: 'Cat walking', es: 'Gato caminando' },
    draw: (s) => cat(s, 'walk', 'black'),
    win,
  },
  {
    id: 'fire-escape',
    name: { en: 'Fire escape', es: 'Escalera de incendios' },
    fills: true,
    draw: (w, h) => fireEscape(w, h),
    win,
  },
  {
    id: 'washing',
    name: { en: 'Washing on a line', es: 'Ropa tendida' },
    fills: true,
    wide: true,
    draw: (w, h) => washing(w, h),
    win,
  },
  {
    id: 'asleep',
    name: { en: 'Cat asleep', es: 'Gato dormido' },
    draw: (s) => cat(s, 'sleep', 'cream'),
    win,
  },
  {
    id: 'sign',
    name: { en: 'Neon sign', es: 'Letrero de neón' },
    fills: true,
    draw: (w, h) => sign(w, h),
    win,
  },
  {
    id: 'loaf',
    name: { en: 'Loafing cat', es: 'Gato descansando' },
    draw: (s) => cat(s, 'loaf', 'grey'),
    win,
  },
  { id: 'fish', name: { en: 'Neon fish', es: 'Pez de neón' }, draw: (s) => neonFish(s), win },
];
