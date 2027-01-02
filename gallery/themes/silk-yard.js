/*! Silk Yard, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A dyer's yard at sunset, in pixel art, where lengths of fresh-dyed silk hang
// from bamboo poles. Each dot of the silk is worked out, again and again, from
// how the sun behind it goes through its folds, and who stands there is a
// shadow on it: a young elephant. It's painted by a script, on small canvases.
//
// To use it in a project of your own, copy this file and silk-yard.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="silk-yard.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, elephant } from './silk-yard.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = elephant(240); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, silkInTheWind, shadows, elephant, gate, goat,
// dyeVat, powder, marigolds, yarn, walkingCat, channel, parakeet.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. (Put on a page, it's painted and then played: see <silk-yard-view> below.) */
export const background = (W, H) =>
  `<div class="silk-yard silk-yard-scene" style="width:${fx(W)}px;height:${fx(H)}px">${view('scene', W, H, clamp(Math.round(H / LINES), 2, 8))}</div>`;

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. A gust of wind
 * blows all the silk up, sunbeams come in through the arches, and there's the
 * young elephant, in clouds of bright powder and petals.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  return place.querySelector('silk-yard-view')?.celebrate() ?? false;
}

const WIN_MS = 4000;

/** Does the device, or the page, ask for less motion? */
const still = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches || !!document.querySelector('.reduce-motion');

// ---------------- one thing at a time ----------------

/** Silk in the wind with the sun behind it, filling a box of `w` x `h` px. Its own win: a gust blows it up. */
export const silkInTheWind = (w, h) => filling('silk', w, h, 120);
/** The shadow of the young elephant on a length of silk, filling a box of `w` x `h` px. Its own win: the silk is blown up, and there it is. */
export const shadows = (w, h) => filling('shadows', w, h, 120);
/** The young elephant, `size` px across: it plays with its trunk. Its own win: it blows bright powder out of that. */
export const elephant = (size) => model('elephant', size);
/** The gate of the yard with the sun in it, filling a box of `w` x `h` px. Its own win, like that of everything that fills a box: the gust of wind, and sunbeams. */
export const gate = (w, h) => filling('gate', w, h, 130);
/** The goat, with the corner of a length of silk in its mouth, filling a box of `w` x `h` px. Its own win: that's blown away, and it gets powder on it. */
export const goat = (w, h) => filling('goat', w, h, 100);
/** The copper vat on its fire, full of dye, filling a box of `w` x `h` px. */
export const dyeVat = (w, h) => filling('vat', w, h, 110);
/** Baskets heaped with powder, filling a box of `w` x `h` px. Their own win: it goes up in puffs. */
export const powder = (w, h) => filling('powder', w, h, 105);
/** Two parakeets on a pole with marigolds, filling a box of `w` x `h` px. Their own win: they fly off on a round. */
export const marigolds = (w, h) => filling('marigolds', w, h, 90);
/** Skeins of silk yarn on a pole, filling a box of `w` x `h` px. */
export const yarn = (w, h) => filling('skeins', w, h, 90);
/** A cat that walks along a pole, `size` px across. Its own win: it's startled, and sits down. */
export const walkingCat = (size) => model('walker', size);
/** The channel where the silk is rinsed, whose water is full of its colours, filling a box of `w` x `h` px. */
export const channel = (w, h) => filling('channel', w, h, 110);
/** A parakeet in flight, `size` px across. */
export const parakeet = (size) => model('parakeet', size);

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

const CAT_INK = [22, 18, 32];

const GLINT = [255, 255, 255];

/** A round part: its middle, half its width and height, how near it is (z). white: is it one that can be white? flat: it has no stripes. */
function catBall(x, y, rx, ry, z, more = {}) {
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
    parts.push(catBall(x, y, r, r, z, { ...more, tip: n / many }));
  }
  return parts;
}

/** A cat's head with its middle at (x, y), q its size. turn: where it looks, from -1 (left) to 1. ears: how far they're laid back (0 to 1). */
function head(x, y, q, { turn = 0, ears = 0, tilt = 0 } = {}) {
  const side = turn * 0.05 * q;
  return {
    face: { x: x + side * 1.5, y, q, turn },
    parts: [
      catBall(x, y, 0.29 * q, 0.225 * q, 1),
      catBall(x - 0.165 * q + side, y - 0.07 * q, 0.145 * q, 0.135 * q, 1.02), // its cheeks
      catBall(x + 0.165 * q + side, y - 0.07 * q, 0.145 * q, 0.135 * q, 1.02),
      catBall(x - 0.05 * q + side * 2, y - 0.1 * q, 0.085 * q, 0.07 * q, 1.2, { white: true, flat: true }), // its muzzle
      catBall(x + 0.05 * q + side * 2, y - 0.1 * q, 0.085 * q, 0.07 * q, 1.2, { white: true, flat: true }),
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

const CAT_TAU = Math.PI * 2;

/**
 * What a cat is made of in each pose, { parts, face, ears }. o: turn and ears (see `head`), tail: where its tail's tip is
 * in its swing (0 to 1, round and round), step: how far through a stride (0 to 1), breath: 0 or 1, paw: how high it
 * lifts one (0 to 1).
 */
const POSES = {
  /** Sitting, its front to us. */
  sit(o) {
    const swing = Math.sin(o.tail * CAT_TAU);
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
        catBall(0.03, 0.3, 0.235, 0.29, 0),
        catBall(0.18, 0.16, 0.17, 0.165, 0.1),
        catBall(-0.15, 0.15, 0.14, 0.15, 0.05),
        catBall(-0.02, 0.4, 0.13, 0.17, 0.35, { white: true, flat: true }), // its bib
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
        catBall(-0.11, 0.03, 0.065, 0.035, 0.6, { white: true, flat: true }),
        ...(lift ? [] : [catBall(0.075, 0.03, 0.065, 0.035, 0.6, { white: true, flat: true })]),
        ...h.parts,
      ],
    };
  },
  /** Lying with its paws tucked in, its head to the left. */
  loaf(o) {
    const h = head(-0.3 + o.turn * 0.02, 0.36 + (o.up ?? 0) * 0.14 + o.breath * 0.008, 0.95, o);
    const swing = Math.sin(o.tail * CAT_TAU);
    return {
      ...h,
      parts: [
        catBall(0.12, 0.2 + o.breath * 0.006, 0.44, 0.2 + o.breath * 0.008, 0),
        catBall(0.36, 0.17, 0.2, 0.175, 0.12),
        catBall(-0.2, 0.15, 0.2, 0.15, 0.2),
        catBall(-0.27, 0.13, 0.14, 0.11, 0.42, { white: true, flat: true }),
        catBall(-0.34, 0.035, 0.07, 0.036, 0.6, { white: true, flat: true }),
        catBall(-0.2, 0.035, 0.07, 0.036, 0.6, { white: true, flat: true }),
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
        catBall(0.08, 0.22 + b * 0.008, 0.42, 0.22 + b * 0.012, 0),
        catBall(0.27, 0.2 + b * 0.006, 0.26, 0.2 + b * 0.01, 0.1),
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
    const s = o.step * CAT_TAU;
    const bob = Math.abs(Math.sin(s)) * 0.012;
    const h = head(0.49, 0.55 + bob, 0.88, { turn: 0.6, ears: o.ears });
    /** A leg from a hip: its foot goes round, `at` of a stride behind. far: the one on the other side. */
    const leg = (x, at, far) => {
      const a = s + at * CAT_TAU;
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
        catBall(fx + 0.02, fy + 0.002, 0.062, 0.036, far ? -0.45 : 0.45, {
          white: true,
          flat: true,
          dim: far ? 0.2 : 0,
        }),
      ];
    };
    const swing = Math.sin(o.tail * CAT_TAU) * 0.05;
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
        catBall(-0.06, 0.34 + bob, 0.43, 0.165, 0),
        catBall(-0.32, 0.33 + bob, 0.19, 0.185, 0.1),
        catBall(0.24, 0.36 + bob, 0.19, 0.17, 0.1),
        catBall(0.37, 0.42 + bob, 0.13, 0.13, 0.2, { white: true, flat: true }),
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
        catBall(0, 0.0, 0.2, 0.18, 0),
        ...h.parts,
        catBall(-0.2, 0.02, 0.07, 0.05, 1.6, { white: true, flat: true }),
        catBall(0.2, 0.02, 0.07, 0.05, 1.6, { white: true, flat: true }),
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
function insideCorners(x, y, [a, b, c]) {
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
  const which = new Int16Array(w * h).fill(-1); // ...and which part that is (-2: an ear, -3: the insideCorners of one)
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
    // (an ear's dots: fur, with the insideCorners of the ear in the middle where it's big enough to show)
    over(Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys), (k, x, y) => {
      if (near[k] >= 1.05 || !insideCorners(x, y, ear)) return;
      which[k] = tall > 13 && insideCorners(x, y, small) ? -3 : -2;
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
      fur[k] = n === -3 ? INNER : catTone(coat.fur, 0.5, i, j);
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
    fur[k] = catTone(list, v, i, j);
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
    else if (k + w >= w * h || !fur[k + w]) lit[k] = mix(c, CAT_INK, 0.45);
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
          what === 'l' ? coat.eyes[1] : what === 'd' ? coat.eyes[0] : what === 'w' ? GLINT : CAT_INK
        );
      }
  }
  const nx = Math.round((face.x + face.turn * 0.03) * tall - 0.5);
  const ny = -Math.round((face.y - face.q * 0.075) * tall);
  put(nx, ny, NOSE);
  if (wide > 11) put(nx - 1, ny, NOSE);
  if (wide > 8.5) {
    put(nx, ny + 1, mix(CAT_INK, NOSE, 0.3));
    for (const way of [-1, 1]) put(nx + way, ny + 2, mix(CAT_INK, NOSE, 0.2));
  }

  const dots = [];
  for (let k = 0; k < w * h; k++) if (lit[k]) dots.push([(k % w) - left, Math.floor(k / w) - top, lit[k]]);
  return dots;
}

/** One of a list of shades for v (0 to 1), with a little of the pattern where two meet. */
function catTone(list, v, i, j) {
  return list[
    clamp(Math.floor(clamp(v) * (list.length - 1) + 0.5 + (grain(i, j) - 0.5) * 0.35), 0, list.length - 1)
  ];
}

// each from dark to light (the sky: from its top to the horizon)
const SUNSET = colours(
  '#2b1046 #35124f #431658 #551b63 #6b226d #862c76 #a43a7c #c34d7f #dd657f #f08282 #fba088 #ffbe92 #ffdaa4 #fff0c4'
);

const PLASTER = colours('#2c1038 #3f1848 #572254 #74305f #93436a #b15a74 #ce767e #e89a8a #fabf9a #ffe4b8');

const STONE = colours('#26102f #371840 #4b214d #64305a #804363 #9f5b6e #bd787a #d8998a #efbf9b #ffe0b4');

const GARDEN = colours('#9c3468 #c84c6c #ec7468 #ff9c68 #ffc078 #ffdd98 #fff2c8');

const BAMBOO = colours('#3a1738 #5c2a43 #87484c #b36d57 #dc9b66 #f7c982 #ffecb8');

const COPPER = colours('#2c0f2e #4d1939 #77283f #a33f43 #cb6148 #ea8f5a #ffc080 #ffeabc');

const BRASS = colours('#3a1736 #663038 #955238 #c5803c #ebb04e #ffd97c #fff3c0');

const WICKER = colours('#33123a #552344 #7f3b4a #a85c54 #cf875f #eeb67a #ffe2aa');

const ROCK = colours('#22102e #361a40 #50294e #6e3d5c #935a6a #c08478');

const MARIGOLD = colours('#8a2c2a #c24d1e #ec7a18 #ffa322 #ffc844 #ffe98e');

const GOLD = [255, 214, 140];

const EMBER = [255, 132, 60];

const DYED = colours('#3a0f46 #5e1557 #8a1c6a #b72a7e #dd4b90 #f67aa4 #ffaabc #ffd6cc #fff2e0');

// The silk in its colours, each from its dark folds to where the sun is right behind it.
const DYES = {
  fuchsia: colours('#2a0a3c #470c50 #6b0f64 #931479 #bd1b8c #e02b9c #f64dae #ff74c1 #ff9ed3 #ffc8e3 #ffecf2'),
  magenta: colours('#220a42 #3a0f5a #571375 #78198d #9c22a4 #be33b7 #dc4fc8 #f174d7 #fa9fe6 #ffcaf2 #fff0fb'),
  rose: colours('#380c38 #5a1148 #82195a #ac2766 #d23a73 #ee5886 #fd7c9a #ffa2b0 #ffc5c8 #ffe3de #fff6ee'),
  violet: colours('#1c0b44 #301160 #491a7c #652799 #8337b3 #a14ec8 #bd6dda #d592e8 #e8b7f2 #f6dafa #fffaff'),
  saffron: colours('#3f1130 #66203a #923438 #bd5030 #e0752c #f79a34 #ffb94a #ffd470 #ffe8a2 #fff5d0 #fffdf0'),
};

/** How the yard is seen on a picture w by h dots (see `viewer`). over: what's different, for a look from another spot. */
function yardView(w, h, over) {
  const wide = w > h;
  return viewer({
    w,
    h,
    wide,
    far: h * (wide ? 0.95 : 0.75),
    line: Math.round(h * (wide ? 0.55 : 0.56)),
    mid: w / 2,
    eye: { x: 0, y: 1.6 },
    ...over,
  });
}

const WALL = 14;

const GATE = { half: 1.35, spring: 2.45, frame: 2.3, top: 6 };

const ARCH = { every: 3.1, half: 1, spring: 2.05, top: 4.75 };

/** Where the sun is, as it's seen in the gate: [x, y] on the wall. */
const sunOn = (v) => (v.wide ? [0.7, 2.7] : [2.14, 2.75]);

/** Which way the sun is from anywhere in the yard: how far aside and how far up, for each metre ahead. */
const sunWay = (v) => {
  const [x, y] = sunOn(v);
  return [(x - v.eye.x) / WALL, (y - v.eye.y) / WALL];
};

/** Which opening of the wall is nearest to a place x metres to the right of the gate's middle: [how far it is from that one's middle, GATE or ARCH]. */
function bay(x) {
  const a = Math.abs(x);
  if (a < GATE.frame) return [x, GATE];
  const n = Math.max(0, Math.round((a - GATE.frame) / ARCH.every - 0.5));
  return [(a - GATE.frame - ARCH.every * (n + 0.5)) * Math.sign(x), ARCH];
}

/** How far a place is from the edge of an opening, in metres: under 0, it's in it. x from its middle, y up. */
function opening([x, { half, spring }], y) {
  const a = Math.abs(x);
  if (y < spring) return Math.max(a - half, -y);
  // (it ends in a point, and its edge goes in and out in nine scallops)
  const turn = Math.atan2(y - spring, a);
  const scallop = Math.abs(Math.sin(turn * 4.5 + Math.PI / 4.6)) ** 0.8;
  return Math.hypot(a, y - spring) - half * (0.88 + 0.15 * scallop + 0.3 * Math.sin(turn) ** 9);
}

// The palace on the hill beyond the wall, from its far parts to its near ones. Its blocks: [x metres from the gate's middle, half as wide as
// it is, how high it goes over the floor (as if it stood on the wall), and how many little domed pavilions stand on it]
const PALACE = [
  [[-9.4, 2.6, 6.5, 2], [-6.1, 0.55, 8.2, 1], [-12.6, 0.6, 7.5, 1], [-15.8, 2.2, 6.1, 3], [6.2, 1.9, 6.3, 3], [9.1, 0.6, 8, 1], [12.4, 2.4, 6.6, 2], [16.4, 0.7, 7.3, 1]], // prettier-ignore
  [
    [-5, 1.4, 5.5, 2],
    [-11, 1.3, 5.7, 3],
    [-17.8, 1.5, 5.6, 2],
    [4.1, 0.8, 5.7, 1],
    [10.6, 1.5, 5.5, 2],
    [15, 1.2, 5.7, 3],
  ],
];

/** Half the width of a dome, t of the way from its foot to its tip: it bulges, and ends in a point. */
const onion = (t) => (1 - t ** 1.9) ** 0.62 * (1 + 0.16 * Math.sin(Math.PI * Math.min(1, t * 1.5)));

/** Is some of these blocks of the palace at x, y? far: is it one of the far ones? one: dots to a metre there. */
function inPalace(blocks, far, x, y, one) {
  if (y < (far ? 5.3 : 5) + noise(x * (far ? 0.35 : 0.6) + 9, far ? 1 : 2, 91) * 0.5) return true;
  for (const [at, half, high, many] of blocks) {
    const a = Math.abs(x - at);
    if (a > half + 0.2) continue;
    if (y < high) {
      if (a > half) continue;
      // (rows of windows)
      const [f, g] = [(((x - at) / 0.42 + 50.5) % 1), ((high - y) / 0.62) % 1]; // prettier-ignore
      return !(far && one > 13 && g > 0.42 && g < 0.8 && Math.abs(f - 0.5) < 0.17 && a < half - 0.12);
    }
    const r = Math.min(0.42, (half / many) * 0.86);
    const b = ((((x - at) / half + 1) / 2) * many) % 1; // (which of its pavilions, and where on it)
    if (y < high + 0.08 || pavilion(((b - 0.5) * 2 * half) / many, y - high, r, one) != null) return true;
  }
  return false;
}

/** How much of the sun's light hangs in the air at a dot: [close round it, and far round it]. */
function haloAt(v, i, j) {
  const [x, y] = sunOn(v);
  const d2 = ((i + 0.5 - v.sx(x, WALL)) ** 2 + (j + 0.5 - v.sy(y, WALL)) ** 2) / (v.far / 0.95) ** 2;
  return [Math.exp(-d2 * 60), Math.exp(-d2 * 7)];
}

/** The sky at a dot, with streaks of cloud that the sun lights up from below. */
function skyAt(v, i, j) {
  const h = v.far;
  const down = clamp(1 - ((v.line - j) / h) * (v.wide ? 1.73 : 1.34)); // (0 at the window's top, 1 at the horizon)
  const [near, glow] = haloAt(v, i, j);
  const streak = clamp(cloudy(i / (h * 0.19) + 7, j / (h * 0.021) + 3, 60) - 0.5) * 2.2;
  return shade(SUNSET, 0.02 + 0.72 * down ** 1.5 + glow * 0.16 + near * 0.1 + streak * 0.3 * clamp(down * 1.7 - 0.12), i, j, 1); // prettier-ignore
}

/** What's seen through the gate and the arches: a garden in the sun, with palms and hills. x metres from the gate's middle, y up. */
function gardenAt(v, i, j, x, y) {
  const [near, glow] = haloAt(v, i, j);
  const hill = 2.05 + 0.5 * noise(x * 0.5 + 4, 1, 4) + 0.1 * noise(x * 2.3, 2, 4);
  let light = 0.46 + glow * 0.24 + near * 0.16 - clamp(y - 2.2) * 0.07;
  if (y < hill) light -= 0.17;
  // (its trees: slim cypresses, and palms)
  const k = Math.round(x / 0.92);
  const a = x - k * 0.92 - (chance(k, 1, 92) - 0.5) * 0.4;
  const tall = 2.1 + chance(k, 2, 92) * 0.9;
  if (Math.abs(x) > 0.7) {
    if (chance(k, 3, 92) > 0.5) {
      const t = y / tall;
      if (t < 1 && Math.abs(a) < 0.17 * Math.sin(Math.PI * clamp(0.12 + t * 0.88)) ** 0.7) light -= 0.26;
    } else {
      if (y < tall && Math.abs(a - 0.06 * y) < 0.035) light -= 0.24;
      const [b, c] = [a - 0.06 * tall, y - tall];
      const way = Math.atan2(c, b);
      if (Math.hypot(b, c + b * b * 0.9) < 0.52 * (0.35 + 0.65 * Math.abs(Math.sin(way * 3.5))))
        light -= 0.24;
    }
  }
  if (y < 0.72 + 0.1 * noise(x * 5, 7, 4) && Math.abs(x) > 0.5) light -= 0.2; // (a hedge)
  return shade(GARDEN, light, i, j, 0.9);
}

/** A little pavilion on the roof, its middle at x = 0 and its foot at y = 0, r wide (half): a number for how light it is there, or null: nothing of it is. */
function pavilion(x, y, r, one) {
  const a = Math.abs(x);
  const high = r * 1.25; // its pillars
  if (y < 0.1) return a < r ? 0.5 : null;
  if (y < high) {
    const post = Math.max(0.6 / one, r * 0.1);
    return Math.abs(a - r * 0.82) < post || Math.abs(a - r * 0.28) < post * 0.8 ? 0.34 + (x > 0 ? 0.12 : 0) : null; // prettier-ignore
  }
  if (y < high + Math.max(0.12, 1.5 / one)) return a < r * 1.2 ? 0.62 : null; // (its eaves)
  const t = (y - high - 0.12) / (r * 1.35);
  if (t < 1 && a < r * 0.9 * onion(clamp(t))) return 0.4 + (x / r) * 0.24 + t * 0.1;
  return t >= 1 && t < 1.4 && a < 0.55 / one ? 0.8 : null;
}

/** One of the turrets beside the gate, x metres to the right of its middle and y over the gate's top: how light it is there, or null. one: dots to a metre. */
function turret(x, y, one) {
  const a = Math.abs(x);
  const t = (y - 0.75) / 0.62; // (its cap begins at 0)
  if (t > 1) return t < 1.4 && a < 0.55 / one ? 0.8 : null;
  if (t > 0) return a < 0.25 * onion(t) ? 0.5 + x * 1.2 : null;
  if (y > 0.55) return a < 0.26 ? 0.66 : null;
  return a < 0.2 ? 0.44 + x * 1.3 : null;
}

/** What stands on the gate and the wall, x metres from the gate's middle and y over their top: how light it is there, or null. gate: is it on the gate? */
function crowns(x, y, gate, one) {
  if (gate)
    for (const at of [-1.24, 0, 1.24]) {
      const light = pavilion(x - at, y, at ? 0.5 : 0.62, one);
      if (light != null) return light;
    }
  // (a row of petals)
  const a = Math.abs(((x / 0.44 + 90.5) % 1) - 0.5) * 2;
  const t = y / 0.4;
  if (t > 1 || a > 0.86 * (1 - t ** 2.2) ** 0.7) return null;
  return 0.46 + (a < 0.3 && t < 0.5 ? -0.14 : 0) + t * 0.12;
}

/**
 * How light the wall is at a place: x metres from the gate's middle, y up, [a, it] from `bay`. d: how far that is from the opening's edge.
 * Gives a number from 0 to 1, or null: there's nothing of it there. one: dots to a metre.
 */
function wallAt(x, y, [a, it], d, one) {
  const side = Math.abs(a);
  const dot = 1 / one;
  const gate = it === GATE;
  const { top } = it;
  const corner = turret(x + (x < 0 ? 1 : -1) * (GATE.frame - 0.12), y - GATE.top, one);
  if (corner != null) return corner;
  if (y > top) return crowns(x, y - top, gate, one);
  let light = 0.37 + (cloudy(x * 1.3 + 40, y * 1.3, 8) - 0.5) * 0.16 + 0.05 * clamp(y / 5);
  const down = top - y; // from its top
  if (down < 0.5) {
    // screens that the sky shines through
    if (down < 0.5 * dot + 0.04 || down > 0.44) return light + 0.1;
    if (Math.abs(((x / 0.9 + 60) % 1) - 0.5) > 0.44) return light + 0.05;
    const [p, q] = [Math.floor(x * one + 900), Math.floor(y * one)];
    return (p + q) % 2 ? light + 0.34 : light - 0.1;
  }
  if (down < 0.72) return down < 0.5 + 1.6 * dot ? 0.78 : down < 0.6 ? 0.6 : 0.2; // the eaves
  if (down < 0.94) return (x * 1.9 + 60) % 1 < 0.24 ? 0.36 : 0.16; // ...their shadow, and what bears them
  if (down < 1.24) {
    // a band of flowers
    if (down < 0.94 + dot || down > 1.24 - dot) return light + 0.16;
    const f = Math.abs(((x / 0.42 + 90) % 1) - 0.5) * 0.84;
    return f + Math.abs(down - 1.09) < 0.13 ? light + 0.26 : light - 0.08;
  }
  // round the opening: a bright edge, a dark line, and another band
  if (d < 1.3 * dot) return light + 0.34;
  if (d < 2.4 * dot) return light - 0.16;
  if (d < 0.21) return light + 0.11;
  if (d < 0.21 + dot) return light - 0.1;
  if (y < it.spring && y > 0) {
    // pillars beside it, with a foot and a head
    const b = side - it.half - 0.34;
    if (Math.abs(b) < 0.13) {
      if (y < 0.3 || (y > it.spring - 0.34 && y < it.spring - 0.1)) return light + 0.16;
      const round = b * Math.sign(a);
      return light + (round > 0.03 ? 0.2 : round < -0.05 ? -0.1 : 0.08);
    }
  }
  if (y < 0.28) return y > 0.28 - dot ? light + 0.14 : light - 0.06;
  if (gate) {
    // its frame, with flowers laid into it
    const b = side - 1.93;
    if (Math.abs(Math.abs(b) - 0.16) < 0.6 * dot) return light + 0.16;
    if (Math.abs(b) < 0.16) {
      const g = ((y / 0.5) % 1) * 0.5 - 0.25;
      return Math.abs(b) + Math.abs(g) < 0.12 ? light + 0.24 : light - 0.05;
    }
  }
  // a rosette on both sides of its point
  const [b, c] = gate ? [side - 1.12, y - 4.32] : [side - 1.12, y - 3.2];
  const q = Math.hypot(b, c);
  if (q < 0.17) return q < 0.06 ? light - 0.1 : light + 0.26;
  return light;
}

/** Paint everything behind the yard: the sky, the palace on its hill, and the wall with its gate and arches, and the garden that's seen through them. */
function behind(s, v) {
  const { w, h, far, line, mid, eye } = v;
  const one = far / WALL;
  const [gx, gy] = sunOn(v);
  const from = Math.round(v.sx(gx, WALL) - 0.5); // (the gate's middle is the middle of a column)
  const foot = Math.min(h, Math.ceil(v.sy(0, WALL)));
  const thick = 0.8; // metres: how thick the wall is
  /** Which opening a dot k columns from the gate's middle is nearest to (see `bay`), each the same on both its sides. */
  const bayAt = (k) => {
    const a = Math.abs(k);
    const wide = Math.round(GATE.frame * one);
    if (a <= wide) return [k / one, GATE];
    const n = Math.floor((a - wide) / (ARCH.every * one));
    return [((a - Math.round(wide + ARCH.every * one * (n + 0.5))) / one) * Math.sign(k), ARCH];
  };
  for (let j = 0; j < foot; j++)
    for (let i = 0; i < w; i++) {
      const y = eye.y - ((j + 0.5 - line) * WALL) / far;
      const x = (i - from) / one;
      const at = bayAt(i - from);
      const [near, glow] = haloAt(v, i, j);
      const d = y < at[1].top ? opening(at, y) : 9;
      let c;
      let z = WALL;
      if (d < 0) {
        // through it: the inside of the wall, which the sun shines on, or the garden
        const back = WALL + thick;
        const [x2, y2] = [
          ((i + 0.5 - mid) * back) / far + eye.x - gx,
          eye.y - ((j + 0.5 - line) * back) / far,
        ];
        const inside = opening(bay(x2), y2);
        if (inside > 0 && y2 > 0)
          c = shade(PLASTER, 0.72 + 0.14 * glow - clamp(inside * 3) * 0.16, i, j, 0.7);
        else if (Math.hypot(x, y - gy) < 0.5)
          c = Math.hypot(x, y - gy) < 0.44 ? [255, 252, 236] : [255, 240, 196];
        else {
          c = gardenAt(v, i, j, x, y);
          z = 60;
        }
      } else {
        const light = y > at[1].top + 3 ? null : wallAt(x, y, at, d, one);
        if (light == null) {
          // the sky, and the palace in front of it
          c = skyAt(v, i, j);
          z = 0;
          // (the far parts of the palace, then the near ones)
          PALACE.forEach((blocks, n) => {
            if (!inPalace(blocks, n === 0, x, y, one)) return;
            c = mix(c, n ? [88, 28, 94] : [134, 48, 116], n ? 0.74 : 0.56);
            z = 80;
          });
        } else c = shade(PLASTER, light + glow * 0.13, i, j, 0.8);
      }
      // (the light that hangs in the air before it)
      if (z === WALL) c = mix(c, GOLD, steps(near * 0.42 + glow * 0.12, i, j));
      const more = z && z < 70 ? 0.05 + near * 0.22 + glow * 0.14 : near * 0.24 + glow * 0.1 - 0.05;
      s.put(i, j, z || 1e8, LAND, c, mix(c, GOLD, steps(more, i, j)));
    }
}

/** How much sunlight comes in to a place on the floor (or to one y metres over it), past the wall: 0 to 1. */
function beamAt(v, x, z, y = 0) {
  const [aside, up] = sunWay(v);
  const on = WALL - z;
  const at = x + aside * on - sunOn(v)[0];
  return clamp(0.5 - opening(bay(at), Math.max(0.02, y + up * on)) / (0.05 + on * 0.024));
}

const CHANNEL = 0.42;

/** Paint the floor: tiles in two shades, with the light that comes through the gate and the arches, and a channel of water. sheets: the silk, whose colours fall on it. */
function ground(s, v, sheets) {
  const { w, h, far, line, mid, eye } = v;
  const [gx] = sunOn(v);
  for (let j = Math.max(0, line + 1); j < h; j++) {
    const z = (eye.y * far) / (j + 0.5 - line);
    if (z > WALL - 0.02) continue;
    const one = far / z;
    const flat = (one * eye.y) / z; // rows to a metre
    for (let i = 0; i < w; i++) {
      const x = ((i + 0.5 - mid) * z) / far + eye.x;
      const from = Math.abs(x - gx);
      const [near, glow] = haloAt(v, i, j);
      const beam = beamAt(v, x, z);
      if (from < CHANNEL && z < WALL - 1.1) {
        // (the water is put together when it's played)
        const c = shade(DYED, 0.3 + glow * 0.4, i, j);
        s.put(i, j, z, PUDDLE, c, c);
        continue;
      }
      const size = 0.92;
      const [a, b] = [(x - gx) / size + 60.5, z / size];
      const odd = (Math.floor(a) + Math.floor(b)) % 2;
      const clear = clamp(flat * size * 0.35 - 0.5); // (far away they run together)
      const [f, g] = [a % 1, b % 1];
      const joint = Math.min(f, 1 - f) * size * one < 0.5 || (1 - g) * size * flat < 1 ? clear : 0;
      let light = 0.27 + (odd ? 0.07 : -0.05) * clear - joint * 0.07;
      light += (chance(Math.floor(a), Math.floor(b), 3) - 0.5) * 0.07 * clear + (cloudy(x * 1.2, z * 1.2, 11) - 0.5) * 0.12; // prettier-ignore
      // its polish: the gate's light is seen in it, as a long streak towards us
      const shine = Math.exp(-((((i + 0.5 - v.sx(gx, WALL)) / far) * 5) ** 2)) * clamp(1.1 - ((j - line) / far) * 1.9); // prettier-ignore
      const edge = from < CHANNEL + 0.13 && z < WALL - 1.1;
      if (edge) light = 0.46 + (from < CHANNEL + 0.03 ? -0.24 : 0);
      const base = light + shine * 0.13 + glow * 0.1;
      let c = shade(STONE, base + beam * 0.24, i, j, 0.85);
      // the silk's own colours, under it and before it
      for (const { x: sx, z: sz, wide, dye } of sheets) {
        const on = (sz - z + 0.35) / 2.4;
        if (on < 0 || on > 1) continue;
        const within = clamp((wide / 2 + 0.25 - Math.abs(x + sunWay(v)[0] * (sz - z) - sx)) / 0.5);
        const a2 = steps(within * clamp(on * 5) * (1 - on) * (0.3 + 0.4 * beam), i, j);
        if (a2) c = mix(c, DYES[dye][6], a2);
      }
      const bright = shade(STONE, base + 0.06 + beam * 0.4, i, j, 0.85);
      s.put(i, j, z, LAND, mix(c, GOLD, steps(near * 0.3, i, j)), mix(bright, GOLD, steps(0.04 + near * 0.4 + beam * 0.1, i, j))); // prettier-ignore
    }
  }
}

/**
 * The colours of something at p that faces n (see `plate`): the sun is behind it, so it's dark on our side, and bright along its edges. more: lighter than its light
 * says; fire: how much of the fire's light falls on it.
 */
function seen(v, list, n, p, i, j, more = 0, fire = 0) {
  const [gx, gy] = sunOn(v);
  const way = unit([(gx - p[0]) * 2.2, gy - p[1] + 4, (WALL - p[2]) * 0.9]);
  const front = clamp(n[0] * way[0] + n[1] * way[1] + n[2] * way[2]);
  const light = 0.33 + n[1] * 0.16 - n[2] * 0.05 + n[0] * Math.sign(way[0]) * 0.07 + more;
  const rim = clamp(front * 1.5 - 0.22) * clamp(1.2 + n[2] * 1.2);
  let c = shade(list, light, i, j, 0.75);
  if (fire > 0) c = mix(c, EMBER, steps(fire, i, j));
  const lit = mix(shade(list, light + 0.08, i, j, 0.75), GOLD, steps(rim * 0.95, i, j));
  return [mix(c, GOLD, steps(rim * 0.8, i, j)), fire > 0 ? mix(lit, EMBER, steps(fire * 0.6, i, j)) : lit];
}

/**
 * Paint a bar from a to b ([x, y, z] each), r metres thick (half): bamboo, with a joint every so many metres. more: lighter than usual.
 */
function bar(s, v, a, b, r, { list = BAMBOO, every = 0.55, more = 0 } = {}) {
  const [p, q] = [a, b].map(([x, y, z]) => [v.sx(x, z), v.sy(y, z)]);
  const long = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const metres = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const [ux, uy] = [(q[0] - p[0]) / long, (q[1] - p[1]) / long];
  const flat = Math.abs(ux) > Math.abs(uy); // (it's drawn a column at a time, or a row)
  const many = Math.ceil(flat ? Math.abs(q[0] - p[0]) : Math.abs(q[1] - p[1]));
  for (let n = 0; n <= many; n++) {
    const t = n / Math.max(1, many);
    const z = 1 / (1 / a[2] + (1 / b[2] - 1 / a[2]) * t);
    const one = v.far / z;
    const wide = Math.max(1, Math.round(2 * r * one));
    const [x, y] = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    const on = (t * metres) / every;
    const joint = Math.abs(on - Math.round(on)) * every * one;
    const swollen = joint < 1 && wide > 2 ? 1 : 0;
    for (let m = -swollen; m < wide + swollen; m++) {
      const f = clamp((m + 0.5) / wide) * 2 - 1; // (across it, from its top or its left)
      const [i, j] = flat ? [Math.round(x - 0.5), Math.round(y - wide / 2 + m)] : [Math.round(x - wide / 2 + m), Math.round(y - 0.5)]; // prettier-ignore
      const k = -Math.sqrt(Math.max(0, 1 - f * f));
      const dark = joint >= 1 && joint < 2 && wide > 2 ? -0.18 : swollen ? 0.14 : 0;
      s.put(i, j, z - 0.02, LAND, ...seen(v, list, flat ? [0, -f, k] : [f, 0.15, k], [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, z], i, j, more + dark)); // prettier-ignore
    }
  }
}

/** Paint a marigold with its middle at the dot (x, y), q dots across (half), z metres off. own: a number of its own. */
function marigold(s, x, y, q, z, own) {
  const warm = (chance(own, 1, 61) - 0.5) * 0.3;
  for (let j = Math.floor(y - q); j <= Math.ceil(y + q); j++)
    for (let i = Math.floor(x - q); i <= Math.ceil(x + q); i++) {
      const [a, b] = [(i + 0.5 - x) / q, (j + 0.5 - y) / q];
      const d = Math.hypot(a, b);
      if (d > 1.02) continue;
      // (rings of petals round its heart)
      const ring = q > 2.4 && (Math.floor(d * q * 0.8 + 0.3) + (Math.floor((Math.atan2(b, a) / Math.PI) * 4 + 8) % 2)) % 2; // prettier-ignore
      const v1 = 0.56 - b * 0.3 + a * 0.1 + warm - (ring ? 0.16 : 0) - (d > 0.8 ? 0.16 : 0);
      const c = shade(MARIGOLD, v1, i, j, 0.4);
      s.put(i, j, z, LAND, c, mix(c, GOLD, 0.16));
    }
}

/** Paint a string of them that hangs from a to b ([x, y] each, metres, z off), `sag` metres deep. r: how big each is. own: for differences of its own. */
function garland(s, v, a, b, z, sag, r, own) {
  const one = v.far / z;
  const q = Math.max(1.1, r * one);
  let passed = q;
  let last = null;
  const many = 400;
  for (let n = 0, k = 0; n <= many; n++) {
    const t = n / many;
    const at = [v.sx(a[0] + (b[0] - a[0]) * t, z), v.sy(a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), z)];
    if (last) passed += Math.hypot(at[0] - last[0], at[1] - last[1]);
    last = at;
    if (passed < q * 1.55) continue;
    passed = 0;
    marigold(s, at[0], at[1], q * (0.92 + 0.16 * chance(k, own, 62)), z - (k % 2) * 0.02, own * 100 + k);
    k++;
  }
}

/**
 * The place that's f of the way across the window, z metres off: how many metres to the right. (For a look from nearby, v.whole is the view of the whole yard: { w, far,
 * mid, eye }. Things are where they are in that.)
 */
function across(v, f, z) {
  const { w, far, mid, eye } = v.whole ?? v;
  return ((f * w - mid) * z) / far + eye.x;
}

/** And back: how far across the window a place is (0: at its left edge, 1: at its right one), x metres to the right and z off. */
function partAcross(v, x, z) {
  const { w, far, mid, eye } = v.whole ?? v;
  return (mid + ((x - eye.x) * far) / z) / w;
}

/** The pole that the middle row of silk hangs from: how high up it is, and how far off. */
const poleIn = (v) => ({ y: 4.16, z: v.wide ? 5.62 : 4.2 });

/** The low pole that skeins of silk hang from, and the cat walks along: { y, z, from, to } (metres; from and to: x). */
const railIn = (v) =>
  v.wide
    ? { y: 1.8, z: 6.9, from: across(v, 0.06, 6.9), to: across(v, 0.97, 6.9) }
    : { y: 1.72, z: 5.4, from: across(v, -0.05, 5.4), to: across(v, 1.05, 5.4) };

/** The copper vat: its middle { x, z }, r wide (half), `tall` metres, and how high its stones lift it (foot). */
const vatIn = (v) =>
  v.wide
    ? { x: across(v, 0.17, 5.2), z: 5.2, r: 0.6, tall: 0.7, foot: 0.26 }
    : { x: 0.72, z: 4.9, r: 0.46, tall: 0.56, foot: 0.22 };

/** The baskets of powder: each its middle { x, z }, r wide (half), `tall`, and which dye is heaped up in it. */
const basketsIn = (v) =>
  v.wide
    ? [
        { x: across(v, 0.165, 3.72), z: 3.72, r: 0.28, tall: 0.3, dye: 'saffron' },
        { x: across(v, 0.062, 3.42), z: 3.42, r: 0.37, tall: 0.36, dye: 'fuchsia' },
        { x: across(v, 0.134, 3.16), z: 3.16, r: 0.17, tall: 0.17, dye: 'violet' },
      ]
    : [
        { x: across(v, 0.1, 2.5), z: 2.5, r: 0.27, tall: 0.3, dye: 'fuchsia' },
        { x: across(v, 0.9, 2.55), z: 2.55, r: 0.28, tall: 0.27, dye: 'saffron' },
      ];

/** Paint the copper vat on its stones, full of dye, with wood under it for the fire (whose flames are drawn when it's played). */
function vat(s, v) {
  const { x, z, r, tall, foot } = vatIn(v);
  const rnd = dice(8);
  const mid = foot + tall / 2;
  /** How wide it is at a height (t: 0 at its foot to 1 at its rim): round below, narrower at its neck, and its rim turns out. */
  const wide = (t) => {
    if (t < 0.42) return r * 1.05 * Math.sqrt(Math.max(0.02, 1 - ((0.42 - t) / 0.44) ** 2));
    const neck = Math.sin(clamp((t - 0.42) / 0.56) * Math.PI * 0.86);
    return r * (1.05 - 0.13 * neck + 0.1 * clamp((t - 0.9) / 0.1));
  };
  carve(s, v, { at: [x, mid, z], frame: turned(0), reach: r * 1.3 }, LAND, (a, b, c) => {
    // (how far a point is from its side, which is thin: it's hollow)
    const q = Math.hypot(a, c);
    const t = clamp(b / tall + 0.5);
    const out = Math.max((q - wide(t)) * 0.7, Math.abs(b) - tall / 2);
    return Math.max(out, Math.min((wide(t) - 0.045 - q) * 0.7, b + tall / 2 - 0.06) * (b > -tall / 2 + 0.05 ? 1 : 0) || out); // prettier-ignore
  }, (p, n, i, j) => {
    // (beaten copper, with a band round it)
    const t = p[1] / tall + 0.5;
    const turn = Math.atan2(p[0], -p[2]);
    // (what has run down its side)
    const k = (turn / Math.PI) * 17 + 40;
    const round = Math.sqrt(Math.max(0, 1 - ((k % 1) * 2 - 1) ** 2));
    const run = chance(Math.floor(k), 3, 64) > 0.42 ? (0.1 + chance(Math.floor(k), 4, 64) * 0.3) * round + 0.03 : 0.05;
    const beat = (chance(Math.floor(turn * 7 + 30), Math.floor(t * 9), 65) - 0.5) * 0.13; // (it has been hammered)
    if (1 - t < run && t < 0.97) return seen(v, DYED, n, [x, p[1] + mid, z], i, j, 0.02);
    const band = Math.abs(t - 0.8) < 0.045 ? 0.16 : Math.abs(t - 0.74) < 0.02 ? -0.14 : 0;
    const gleam = 0.3 * Math.exp(-(((n[0] + 0.42) / 0.16) ** 2)) + (t > 0.95 ? 0.24 : 0);
    return seen(v, COPPER, n, [x, p[1] + mid, z], i, j, beat + band + gleam + 0.04, clamp(0.5 - t * 1.5) * 0.9);
  }); // prettier-ignore
  // the dye in it: a level disc (drawn when it's played)
  const top = foot + tall - 0.07;
  const one = v.far / z;
  for (let j = Math.floor(v.sy(top, z + r)); j <= Math.ceil(v.sy(top, z - r)); j++)
    for (let i = Math.floor(v.sx(x - r, z)); i <= Math.ceil(v.sx(x + r, z)); i++) {
      const off = ((v.eye.y - top) * v.far) / (j + 0.5 - v.line);
      const a = ((i + 0.5 - v.mid) * off) / v.far + v.eye.x - x;
      if (off > 0 && Math.hypot(a, off - z) < r * 0.97) s.put(i, j, off, BATH, DYED[4], DYED[5]);
    }
  // stones, and the wood between them
  for (const [a, q] of [
    [-2.5, 1],
    [-0.75, 1.1],
    [0.35, 0.9],
    [1.9, 1],
    [3.5, 1.05],
  ]) {
    // prettier-ignore
    const at = [x + Math.sin(a) * r * 0.72, foot * 0.5 * q, z - Math.cos(a) * r * 0.72];
    const own = rnd() * 9;
    carve(s, v, { at, frame: turned(own), reach: foot * 1.1 }, LAND, (b, c, d) => egg(b, c, d, foot * 0.72 * q, foot * 0.62 * q, foot * 0.58) * 0.8, (p, n, i, j) => seen(v, ROCK, [n[0], n[1], -Math.abs(n[2])], at, i, j, (noise(p[0] * 14 + own, p[1] * 14, 66) - 0.5) * 0.3, 0.16)); // prettier-ignore
  }
  for (let n = 0; n < 7; n++) {
    const a = (n / 7) * 6.3 + rnd();
    const [b, c] = [Math.sin(a) * r, -Math.cos(a) * r];
    cord(s, v, [x + b * 1.25, 0.05, z + c * 1.1], [x + b * 0.12, 0.17, z + c * 0.12], LAND, n % 2 ? [BAMBOO[1], BAMBOO[1]] : [BAMBOO[2], BAMBOO[2]], { thick: 0.07 }); // prettier-ignore
  }
  // the paddle that stands in it
  bar(s, v, [x + r * 0.2, top, z], [x + r * 0.85, foot + tall + r * 1.25, z + 0.1], 0.024, { every: 9, more: 0.14 }); // prettier-ignore
}

/** What the map says of the dots of dye in the vat (see `what`). */
const BATH = 5;

/** Paint a basket with powder heaped up in it. */
function basket(s, v, { x, z, r, tall, dye }) {
  const list = DYES[dye].slice(1, 10);
  const one = v.far / z;
  /** How wide it is, b metres over its foot. */
  const wide = (b) => r * (0.8 + 0.2 * clamp(b / tall));
  carve(s, v, { at: [x, tall / 2, z], frame: turned(0), reach: Math.max(r, tall) * 1.25 }, LAND, (a, b, c) => Math.max((Math.hypot(a, c) - wide(b + tall / 2)) * 0.9, Math.abs(b) - tall / 2), (p, n, i, j) => {
    // (woven: bands that go over and under)
    const turn = Math.atan2(p[0], -p[2]);
    const size = Math.max(0.052, 3 / one);
    const row = Math.floor((p[1] + tall / 2) / size);
    const k = (turn * r) / (size * 1.7) + (row % 2) * 0.5 + 50;
    const over = Math.abs((k % 1) - 0.5) * 2;
    const g = ((p[1] + tall / 2) / size) % 1;
    const rim = tall / 2 - p[1] < Math.max(0.05, 2.6 / one);
    if (rim) return seen(v, WICKER, n, [x, tall, z], i, j, 0.16 + (Math.floor(turn * r * one * 0.5 + 90) % 2 ? 0.12 : -0.04)); // prettier-ignore
    return seen(v, WICKER, n, [x, p[1], z], i, j, 0.1 - over * 0.2 - (g < 0.34 ? 0.16 : 0) - clamp(0.3 - p[1] / tall) * 0.16);
  }); // prettier-ignore
  const high = r * 0.98; // the heap
  carve(s, v, { at: [x, tall, z], frame: turned(0), reach: r * 1.15 }, LAND, (a, b, c) => {
    // (how far a point is from it: a cone, a bit hollow)
    const q = Math.hypot(a, c) / (r * 0.95);
    return Math.max((b - high * (1 - q ** 0.86)) * 0.55, -b - 0.02);
  }, (p, n, i, j) => {
    // (it has slid down in places, and there are grains that shine)
    const turn = Math.atan2(p[0], -p[2]);
    const slid = (noise(turn * 5 + 9, p[1] * 5, 67) - 0.5) * 0.34;
    const grainy = chance(i, j, 68);
    const side = 0.36 - n[2] * 0.02 + n[0] * 0.3 + n[1] * 0.08;
    const c = shade(list, side + slid * 0.6 + (grainy > 0.94 ? 0.22 : grainy < 0.06 ? -0.14 : 0) + clamp(p[1] / high) * 0.1, i, j, 0.9);
    const edge = steps(clamp(Math.abs(n[0]) * 2.4 - 1.5) * (n[0] > 0 ? 0.85 : 0.5), i, j);
    return [mix(c, GOLD, edge * 0.7), mix(c, GOLD, edge * 0.8 + 0.06)];
  }); // prettier-ignore
}

const YARNS = ['fuchsia', 'saffron', 'violet', 'rose', 'magenta'];

/** Paint a skein of silk yarn that hangs over a pole: its middle at x, the pole's top at y, z metres off; wide and long (metres). */
function skein(s, v, x, y, z, wide, long, dye, own) {
  const one = v.far / z;
  const list = DYES[dye];
  const q = Math.max(1.5, (wide * one) / 2);
  const tall = Math.round(long * one);
  const [cx, top] = [Math.round(v.sx(x, z)), Math.round(v.sy(y, z)) - 1];
  for (let j = 0; j < tall; j++) {
    const t = j / tall;
    // (it bulges a little, is tied near its top, and its foot is round)
    const tied = Math.abs(t - 0.2) < 0.05;
    const half = q * (tied ? 0.72 : 0.84 + 0.2 * Math.sin(t * 3)) * Math.sqrt(Math.max(0, 1 - clamp((t - 0.86) / 0.14) ** 2)); // prettier-ignore
    for (let i = -Math.floor(half + 0.5); i <= Math.floor(half + 0.5); i++) {
      if (Math.abs(i) > half + 0.4) continue;
      const a = i / Math.max(1, q);
      const thread = (i + own + Math.floor(j / 7)) % 2 ? -0.09 : 0.06;
      const light = 0.5 + thread + Math.abs(a) * 0.14 - t * 0.12 + (j < 2 ? 0.16 : 0) + (chance(i + 50, Math.floor(j / 3), own) - 0.5) * 0.08; // prettier-ignore
      const c = tied ? shade(MARIGOLD, 0.7 - Math.abs(a) * 0.3, i, j, 0.3) : shade(list, light, i, j, 0.5);
      s.put(cx + i, top + j, z - 0.05, LAND, c, mix(c, GOLD, steps(0.16 + Math.abs(a) * 0.14, i, j)));
    }
  }
}

/** Paint the low pole, on crossed legs. */
function rail(s, v) {
  const { y, z, from, to } = railIn(v);
  const [aside] = sunWay(v);
  const gate = aside * z + v.eye.x; // (where the sun is seen behind it)
  for (const x of v.wide ? [from + 0.3, gate - 1.75, gate + 1.75, to - 0.3] : [gate - 1.3, gate + 1.25])
    for (const way of [-1, 1])
      bar(s, v, [x + way * 0.36, 0, z + way * 0.12], [x - way * 0.07, y + 0.16, z + way * 0.06], 0.032);
  bar(s, v, [from, y, z], [to, y, z], 0.042);
}

/** Paint the skeins that hang from it (none of them right before the gate). */
function skeins(s, v) {
  const { y, z, from, to } = railIn(v);
  const r = dice(12);
  const gate = sunWay(v)[0] * z + v.eye.x;
  for (let x = from + 0.2, n = 0; x < to - 0.2; n++) {
    const wide = 0.15 + r() * 0.05;
    const long = 0.5 + r() * 0.16;
    if (Math.abs(x - gate) > (v.wide ? 1.45 : 0.72)) skein(s, v, x, y, z, wide, long, YARNS[(n * 2 + Math.floor(r() * 2)) % 5], n); // prettier-ignore
    x += wide + 0.07 + r() * 0.12 + (r() > 0.82 ? 0.3 : 0);
  }
}

/** Where the posts are that hold the middle pole up: x, in metres. */
const postsIn = (v) => {
  const { z } = poleIn(v);
  return v.wide ? [0.425, 0.685].map((f) => across(v, f, z)) : [across(v, 0.93, z)];
};

/** Paint the poles that the silk hangs from, on posts, with marigolds between them. */
function poles(s, v) {
  const { y, z } = poleIn(v);
  const [left, right] = [across(v, -0.1, 9), across(v, 1.1, 9)];
  // the far row's
  for (const [a, b] of v.wide
    ? [
        [left, across(v, 0.37, 8.8)],
        [across(v, 0.72, 8.8), right],
      ]
    : [[left, across(v, 0.5, 8.2)]]) {
    // prettier-ignore
    bar(s, v, [a, 4.3, 8.75], [b, 4.3, 8.75], 0.045);
    for (const x of [a + 0.1, b - 0.1]) bar(s, v, [x, 0, 8.8], [x, 4.5, 8.8], 0.05);
  }
  // and the middle one's
  const posts = postsIn(v);
  for (const x of posts) bar(s, v, [x, 0, z + 0.06], [x, y + 0.34, z + 0.06], 0.05);
  bar(s, v, [left, y, z], [right, y, z], 0.046, { every: 0.62 });
  for (const x of posts)
    for (const way of [-1, 1]) bar(s, v, [x - 0.1, y - way * 0.1, z - 0.06], [x + 0.1, y + way * 0.1, z - 0.06], 0.014, { list: BRASS, every: 9 }); // prettier-ignore
  const q = v.wide ? 0.058 : 0.05;
  const [a, b] = v.wide ? posts : [across(v, 0.58, z), posts[0]];
  garland(s, v, [a, y - 0.04], [b, y - 0.04], z - 0.08, v.wide ? 0.5 : 0.34, q, 1);
  for (const [x, long, own] of v.wide
    ? [
        [a, 1.15, 2],
        [b, 1.15, 3],
        [(a * 2 + b) / 3, 0, 4],
      ]
    : [[a, 0.66, 2]])
    // prettier-ignore
    if (long) garland(s, v, [x - 0.01, y - 0.04], [x + 0.01, y - long], z - 0.1, 0, q, own);
}

/** Paint two brass pots, one on top of the other: [x, z] on the floor. */
function pots(s, v, [x, z]) {
  let y = 0;
  for (const q of [0.24, 0.17]) {
    const at = [x, y + q * 0.9, z];
    carve(s, v, { at, frame: turned(0), reach: q * 1.5 }, LAND, (a, b, c) => {
      // (how far a point is from it: an egg, with a neck on it)
      const d = Math.hypot(a, c);
      const neck = Math.max(d - q * (b > q * 1.06 ? 0.68 : 0.5), Math.abs(b - q * 0.95) - q * 0.22);
      return Math.min(egg(a, b, c, q, q * 0.9, q), neck);
    }, (p, n, i, j) => seen(v, BRASS, n, at, i, j, 0.3 * Math.exp(-(((n[0] + 0.45) / 0.2) ** 2)) - 0.02 + (Math.abs(p[1]) < q * 0.1 ? -0.12 : 0))); // prettier-ignore
    y += q * 1.96;
  }
}

/**
 * How much light gets to the back of a length of silk, for each dot of the box of the picture that it's in: { x, y, w, h, sun, sky }: sun, what comes straight from the sun
 * (one that somebody's shadow falls on is lit through an arch); sky, the glow round it (0 to 255 each). s: the yard's plate, which knows what stands between.
 */
function lightBehind(s, v, { x, z, wide, top, hem, arch }) {
  const one = v.far / z;
  const [aside, up] = sunWay(v);
  const room = Math.ceil(one * 0.12) + 3;
  const x0 = clamp(Math.floor(v.sx(x - wide / 2, z)) - room, 0, v.w - 1);
  const x1 = clamp(Math.ceil(v.sx(x + wide / 2, z)) + room, x0 + 1, v.w);
  const y0 = clamp(Math.floor(v.sy(top, z)) - 2, 0, v.h - 1);
  const y1 = clamp(Math.ceil(v.sy(hem, z)) + room, y0 + 1, v.h);
  const [w, h] = [x1 - x0, y1 - y0];
  const [sun, sky] = [new Uint8Array(w * h), new Uint8Array(w * h)];
  const near = clamp((z - 2) / 3.4, 0.62, 1); // (what hangs near us is in the shade of the rest)
  for (let j = 0, k = 0; j < h; j++)
    for (let i = 0; i < w; i++, k++) {
      const px = ((i + x0 + 0.5 - v.mid) * z) / v.far + v.eye.x;
      const py = v.eye.y - ((j + y0 + 0.5 - v.line) * z) / v.far;
      const [round, glow] = haloAt(v, i + x0, j + y0);
      sky[k] = 255 * clamp(0.58 + glow * 0.34 + round * 0.3) * near;
      let free = clamp(1.2 - py * 0.27);
      if (arch) {
        free = clamp(0.5 - opening([px - x, arch], py - hem + 0.3) / 0.05);
        // (a line to the sun: is there anything on it?)
        for (let on = 0.16; free > 0 && z + on < 9; on += 0.1) {
          const at = s.at(Math.floor(v.sx(px + aside * on, z + on)), Math.floor(v.sy(py + up * on, z + on)));
          if (at > z + 0.1 && Math.abs(at - z - on) < 0.13) free = 0;
        }
      }
      sun[k] = 255 * free * (arch ? 1 : near);
    }
  return { x: x0, y: y0, w, h, sun, sky };
}

/**
 * The lengths of silk in a view, from the far ones to the near ones: x, the middle; z, how far off; wide; top and hem, how high up it goes and how far over the floor
 * it ends (all in metres); dye; folds, about how many it has; smooth: how deep they are (left out: 1); seed, for folds of its own; arch: an arch of light falls on it, for the shadow of somebody behind it.
 */
function sheetsIn(v) {
  const pole = poleIn(v);
  const far = { z: 8.72, top: 4.36 };
  const mid = { z: pole.z - 0.03, top: pole.y + 0.05 };
  const near = { z: 3.75, top: 4.6, wide: 1.9, hem: 0.3 };
  return v.wide
    ? [
        { ...far, x: across(v, 0.13, 8.7), wide: 1.7, hem: 0.5, dye: 'saffron', folds: 3, seed: 3 },
        { ...far, x: across(v, 0.245, 8.7), wide: 1.5, hem: 0.6, dye: 'violet', folds: 2.7, seed: 9 },
        { ...far, x: across(v, 0.665, 8.7), wide: 1.5, hem: 0.45, dye: 'rose', folds: 3, seed: 12 },
        { ...far, x: across(v, 0.94, 8.7), wide: 1.8, hem: 0.55, dye: 'saffron', folds: 3.3, seed: 5 },
        { ...mid, x: across(v, 0.33, 5.6), wide: 1.75, hem: 0.34, dye: 'magenta', folds: 3.1, seed: 1 },
        { ...mid, x: across(v, 0.805, 5.6), wide: 2.4, hem: 0.4, dye: 'fuchsia', folds: 3.6, seed: 8, smooth: 0.34, arch: { half: 1.06, spring: 1.5 } }, // prettier-ignore
        { ...near, x: across(v, 0.075, 3.75) - 0.95, dye: 'fuchsia', folds: 4, seed: 15 },
        { ...near, x: across(v, 0.945, 3.75) + 0.95, dye: 'magenta', folds: 4, seed: 4 },
      ]
    : [
        { ...far, z: 8.1, x: -3.3, wide: 1.6, hem: 0.5, dye: 'saffron', folds: 3, seed: 5 },
        { ...far, z: 8.1, x: -1.7, wide: 1.5, hem: 0.5, dye: 'violet', folds: 2.8, seed: 9 },
        { ...far, z: 7.6, x: 2.5, wide: 1.5, hem: 0.5, dye: 'saffron', folds: 3, seed: 3 },
        { z: 3.8, top: 4.6, x: -2.3, wide: 1.5, hem: 0.32, dye: 'magenta', folds: 3.2, seed: 15 }, // (seen on a tablet)
        { z: 3.6, top: 4.6, x: 1.55, wide: 1.5, hem: 0.3, dye: 'magenta', folds: 3.2, seed: 4 },
        { z: 3, top: 4.6, x: -0.47, wide: 1.06, hem: 0.27, dye: 'fuchsia', folds: 2.8, seed: 1, smooth: 0.4, arch: { half: 0.48, spring: 1.3 } }, // prettier-ignore
      ];
}

/** Those of them that hang there: all, or for a look at the yard without them (v.bare) none. */
const hungIn = (v) => (v.bare ? [] : sheetsIn(v));

/**
 * The sunbeams that are seen in the powder when it fills the air: for each dot of the picture how strong they can be there (`strong`, 0 to 255: most near the sun, and less
 * before what's near us), and on which side of the sun it is (`side`, 0 to 255 for once round).
 */
function beams(s, v) {
  const [gx, gy] = sunOn(v);
  const [sx, sy] = [v.sx(gx, WALL), v.sy(gy, WALL)];
  const [strong, side] = [new Uint8Array(v.w * v.h), new Uint8Array(v.w * v.h)];
  for (let j = 0, k = 0; j < v.h; j++)
    for (let i = 0; i < v.w; i++, k++) {
      const [a, b] = [i + 0.5 - sx, j + 0.5 - sy];
      const z = Math.min(s.at(i, j), 40);
      const through = z > WALL + 1 && b > -v.far * 0.1 ? 0.45 : 1; // (the garden itself stays clear)
      strong[k] = 255 * Math.exp(-Math.hypot(a, b) / (v.far * 0.46)) * through * (1 - Math.exp(-z / 3.4));
      side[k] = ((Math.atan2(b, a) / (Math.PI * 2)) * 256 + 512) & 255;
    }
  return { strong, side };
}

const LUMP = 8;

/** A table of 256 by 256 numbers from 0 to 1, for lumps of powder of all sizes. */
function lumpy() {
  const at = new Float32Array(256 * 256);
  for (let j = 0, k = 0; j < 256; j++)
    for (let i = 0; i < 256; i++, k++) at[k] = noise(i / LUMP, j / LUMP, 97);
  return at;
}

/** How much the water in the channel mirrors, z metres off: more, the flatter we look over it. */
const mirrors = (v) => (what, z) => clamp(0.24 + 0.72 * (1 - v.eye.y / Math.hypot(v.eye.y, z)) ** 2.4);

/**
 * Silk Yard's pictures, w by h dots, each { w, h, dots }: the yard as it is; the yard with all the silk blown up; and its map (see `plate`), with which goes what takes too long for
 * the game's own thread: lights, the light behind each length of silk (see lightBehind), air, the sunbeams in the powder (see beams), lumps (see lumpy), and water (see waterIn in
 *).
 * (over: see yardView)
 */
function* silkPictures(w, h, over) {
  const v = yardView(w, h, over);
  const sheets = hungIn(v);
  const s = plate(w, h, 2);
  behind(s, v);
  ground(s, v, sheets);
  rail(s, v);
  const lights = sheets.map((it) => lightBehind(s, v, it)); // (only the low pole throws its shadow on the silk)
  skeins(s, v);
  poles(s, v);
  vat(s, v);
  if (v.wide) pots(s, v, [sunOn(v)[0] - 0.95, 5.3]);
  for (const it of basketsIn(v)) basket(s, v, it);
  const [now, open, map] = s.pictures;
  const air = beams(s, v);
  // (worked out before they're handed over: a picture that's on its way to the game's thread is gone from here)
  const water = waterIn(v, map.dots, mirrored(s, v, map.dots).dots, mirrors(v));
  yield now;
  yield open;
  yield { ...map, lights, air, lumps: lumpy(), water };
}

const BREEZE = 9;

/** A number in whole steps: `many` of them to 1. */
const inSteps = (x, many) => Math.round(x * many) / many;

/**
 * What a gust does to a length of silk, `win` seconds into a win: { up: how far it's blown up (0: it hangs, to 1), beat: how long that's been going on }. aside: how
 * far it hangs from the sun, in parts of the window: the nearest go up first.
 */
function gustOn(win, aside) {
  if (win == null) return { up: 0, beat: 0 };
  const from = 0.16 + aside * 0.5;
  const back = 2.8 + aside * 0.36;
  const up = eased(clamp((win - from) / 0.75)) * (1 - eased(clamp((win - back) / 0.66)));
  // (and it swings out when it's down again)
  const swing = win > back + 0.5 ? Math.max(0, Math.sin((win - back - 0.5) * 9)) * 0.09 * clamp((3.95 - win) / 0.5) : 0; // prettier-ignore
  return { up: Math.max(up, swing), beat: Math.max(0, win - from) };
}

/** How a breeze lifts the silk a little now and then, x: where in the window it hangs (0 to 1). */
const breeze = (t, x) =>
  0.012 + 0.012 * Math.sin(t * 0.9 + x * 5) + 0.055 * swell((t - x * 2.2 + 13) % 13, 0.4, 1.8, 2.2, 4.4);

const BACK = 3.4;

/**
 * Where the young elephant stands, and how big it is: { x, z, size (metres), flip: does it look to the right?, way: how far on it has to go to look round the edge of
 * its silk, out: and how far it comes out in a win }. Its head, and no more, is where the light falls on the silk.
 */
function elephantIn(v) {
  const silk = sheetsIn(v).find((it) => it.arch);
  if (!v.wide) return { x: silk.x - 0.3, z: 3.2, size: 0.7, flip: true, way: 0.84, out: 0.4 };
  const it = { x: silk.x + 0.4, z: 6.1, size: 1.3, flip: false, way: 1.5, out: 0.2 };
  // (in a very wide window there's a post beside the silk: then it goes on until its face is past that)
  const pole = poleIn(v);
  const post = v.sx(postsIn(v)[1] - 0.06, pole.z) - 1;
  if (post < v.sx(silk.x - silk.wide / 2, silk.z)) {
    const face = it.x - 0.055 * it.size; // (where that ends, before it goes anywhere)
    it.way = Math.max(it.way, face - v.eye.x - ((post - v.mid) * it.z) / v.far);
  }
  return it;
}

/** Where the goat stands: { x, z, size, flip: does it look to the right? }. It has the silk's corner in its mouth. */
function goatIn(v) {
  const sheets = sheetsIn(v);
  const [size, z] = v.wide ? [0.56, 3.73] : [0.46, 2.97];
  const silk = sheets.at(-1); // (the nearest one: on the right in a wide window, on the left in an upright one)
  const edge = silk.x + (v.wide ? -silk.wide / 2 : silk.wide / 2);
  return { x: edge + (v.wide ? 1 : -1) * (GOAT_BITES[0] + 0.03) * size, z, size, flip: v.wide };
}

/**
 * What the young elephant does, t seconds on, and `since` seconds after the last win: it plays with its trunk behind the silk, and goes and looks round the edge of that.
 * Gives { on: how far it has gone, in metres, how: what elephantStands takes after its size }. way, out: see elephantIn; from: how far it had gone when this win began.
 */
function elephantAt(t, win, since, { way, out }, from = 0) {
  /** Where it is in a stride, if it walks. */
  const stride = inSteps((t * 0.85) % 1, 12) % 1;
  if (win != null && win > 0.3) {
    const up = eased(swell(win, 0.8, 1.25, 3.4, 4));
    // (its ears, its tail and the end of its trunk go round in six pictures)
    const beat = Math.floor(win * 12) % 6;
    const ear = [0, 0.5, 1, 1, 0.5, 0][beat];
    const curl = win > 1.1 && win < 3.2 ? [-1, 0, 1, 1, 0, -1][beat] : 0;
    return {
      on: from + (out - from) * eased(clamp((win - 0.35) / 0.8)),
      how: [inSteps(2 * up, 6), curl, ear, win < 1.1 ? stride : null, win > 1 && win < 3.6, win > 0.9 && win < 3.7, [-1, -1, 0, 1, 1, 0][beat]], // prettier-ignore
    };
  }
  if (since < BACK) {
    // (the silk is down again: it goes back behind it)
    return { on: out * (1 - eased(clamp((since - 0.4) / 2.6))), how: [0, 0, since < 0.4 ? 0.5 : 0, since > 0.4 && since < 3 ? 1 - stride : null, false, false, 0] }; // prettier-ignore
  }
  const s = (since - BACK) % 28;
  const walks = (s > 11 && s < 14) || (s > 20 && s < 23);
  const on = eased(clamp((s - 11) / 3)) * (1 - eased(clamp((s - 20) / 3)));
  // (behind the silk it holds its trunk up, for its shadow's sake)
  const hides = s < 11 || s > 23;
  const plays = hides ? 1.08 + 0.2 * Math.sin(t * 1.1) + 0.8 * swell(s, 3, 4, 7.6, 8.6) : walks ? 0.2 : 0.7 * swell(s, 15.4, 16.2, 18.2, 19.2); // prettier-ignore
  const flaps = (s > 9 && s < 10.6) || (s > 14.2 && s < 15.3) || (s > 24.4 && s < 26);
  return {
    on: way * on,
    how: [
      inSteps(plays, 6),
      plays > (hides ? 1.35 : 0.5) ? inSteps(Math.sin(t * 2.4), 1) : 0,
      flaps ? inSteps(Math.abs(Math.sin(t * 5)), 2) : 0,
      walks ? (s < 16 ? stride : 1 - stride) : null,
      !walks && (t + 0.6) % 4.1 < 0.15,
      false,
      inSteps(Math.sin(t * 1.9), 1),
    ],
  };
}

/** What the goat does, `since` seconds after the last win: { tug: how hard it pulls (0 to 1), how: what goatNibbles takes after its size }. */
function goatAt(t, win, since) {
  if (win != null && win > 0.25) {
    const up = eased(swell(win, 0.3, 0.55, 3.3, 3.8));
    const bleats = win > 0.5 && win < 3.2 && win % 0.8 < 0.45;
    return {
      tug: 0,
      how: [0, 0, Math.sin(win * 14) > 0 ? 1 : 0, inSteps(up, 4), bleats, win > 1.6 && bleats],
    };
  }
  const s = t % 9;
  const tug = swell(s, 6, 6.4, 7.4, 7.7) * (0.8 + 0.2 * Math.sin(t * 16)) * clamp(since - 0.5);
  return { tug, how: [inSteps(tug, 4), s < 5.4 && Math.sin(t * 9) > 0 ? 1 : 0, s > 5.5 && s < 5.9 ? 1 : 0, 0, false, (t + 1.7) % 3.7 < 0.15] }; // prettier-ignore
}

/**
 * The cat on the low pole, `clock` seconds on: it walks along it, sits down halfway for a while, right before the sun, goes on, turns and comes back. Gives { x, way
 * (1: to the right), step (null: it sits) }.
 */
function catOn(v, clock) {
  const sun = sunWay(v)[0] * railIn(v).z + v.eye.x;
  const [a, m, b] = v.wide ? [sun - 3.9, sun + 0.12, sun + 3.9] : [sun - 2.2, sun, sun + 0.9];
  const fast = 0.3; // metres a second
  const legs = [(m - a) / fast, 6, (b - m) / fast, (b - a) / fast];
  let s = clock % legs.reduce((sum, secs) => sum + secs, 0);
  const step = (clock * fast) / 0.36;
  if (s < legs[0]) return { x: a + s * fast, way: 1, step };
  s -= legs[0];
  if (s < legs[1]) return { x: m, way: 1, step: null };
  s -= legs[1];
  if (s < legs[2]) return { x: m + s * fast, way: 1, step };
  return { x: b - (s - legs[2]) * fast, way: -1, step };
}

/** That cat as dots, `one` dots to a metre. */
function catLooks({ way, step }, one, t, win) {
  const tall = one * 0.34;
  const light = [PINK, SUN];
  const scared = win != null && win > 0.3 && win < 3.4;
  const how = {
    tail: (t * (scared ? 1.6 : 0.35)) % 1,
    breath: Math.sin(t * 1.5) > 0 ? 1 : 0,
    blink: t % 3.7 < 0.14,
  };
  if (step != null && !scared) return catDots('walk', 'ginger', tall, { ...how, step: step % 1 }, way < 0 ? [SUN, PINK] : light, way < 0); // prettier-ignore
  return catDots('sit', 'ginger', tall, { ...how, turn: scared ? 0 : Math.sin(t * 0.8) * 0.8, ears: scared ? 0.8 : 0 }, light); // prettier-ignore
}

const outlines = new WeakMap();

/** Where an animal's dots are, as a small map. */
function outlineOf(dots) {
  let it = outlines.get(dots);
  if (!it) {
    let [x0, x1, y0, y1] = [0, 0, 0, 0];
    for (const [i, j] of dots) {
      if (i < x0) x0 = i;
      if (i > x1) x1 = i;
      if (j < y0) y0 = j;
      if (j > y1) y1 = j;
    }
    const [w, h] = [x1 - x0 + 1, y1 - y0 + 1];
    const at = new Uint8Array(w * h);
    for (const [i, j] of dots) at[(j - y0) * w + i - x0] = 1;
    it = { x: x0, y: y0, w, h, at };
    outlines.set(dots, it);
  }
  return it;
}

/** Take the sun from a length of silk z metres off (light: see lightBehind) where somebody stands before it: an animal's dots that go at (i, j), `off` metres from us. */
function castOn(v, [aside, up], light, z, dots, i, j, off, flip = false) {
  const it = outlineOf(dots);
  const k = z / off;
  // (a dot of the silk is in line with the sun, and so many dots from the animal's feet)
  const shift = ((aside * (off - z)) * v.far) / off - i; // prettier-ignore
  const rise = (up * (off - z) * v.far) / off + j;
  for (let b = 0; b < light.h; b++) {
    const y = Math.round(v.line + (b + light.y + 0.5 - v.line) * k - 0.5 - rise) - it.y;
    if (y < 0 || y >= it.h) continue;
    for (let a = 0; a < light.w; a++) {
      let x = Math.round(v.mid + (a + light.x + 0.5 - v.mid) * k - 0.5 + shift);
      if (flip) x = -1 - x;
      x -= it.x;
      if (x < 0 || x >= it.w || !it.at[y * it.w + x]) continue;
      const k2 = b * light.w + a;
      if (light.sun[k2]) light.sky[k2] *= 0.5;
      light.sun[k2] = 0;
    }
  }
}

// Its colours, each from its shaded side to where the sun is on it.
const CLOUDS = Object.fromEntries(
  ['fuchsia', 'saffron', 'violet', 'rose'].map((dye) => [dye, inked(DYES[dye].slice(3, 10))])
);

/**
 * Puffs of powder that go up from (x, y), a column and a row: `many` of them, between two moments of a win. r: random numbers; q: how big they are, in dots; dyes:
 * which colours; lean: how far to the side they go; high: how far up, in puffs. Gives { x, y, dx, dy, when, long, big, dye, own } for each.
 */
const burst = (r, many, x, y, from, until, q, dyes, lean, high) =>
  // (puff n)
  Array.from({ length: many }, (_, n) => ({
    x: x + (r() - 0.5) * q * 0.9,
    y: y - r() * q * 0.3,
    dx: (lean + (r() - 0.5) * 1.1) * q * 2.2,
    dy: -(0.3 + r() * 0.7) * high * q,
    when: from + ((n + r() * 0.6) / many) * (until - from),
    long: 1.1 + r() * 0.7,
    big: q * (0.55 + r() * 0.75),
    dye: dyes[n % dyes.length],
    own: Math.floor(r() * 99),
  }));

/** All the puffs of a win in a view: out of the baskets, the elephant's trunk, and the vat, and what hangs in the air from them. */
function puffsIn(v) {
  const r = seeded(51);
  const all = [];
  for (const { x, z, r: q, tall, dye } of basketsIn(v)) {
    const one = v.far / z;
    all.push(...burst(r, 17, v.sx(x, z), v.sy(tall + q * 0.6, z), 0.35, 2.5, q * one * 0.68, [dye, dye, dye, 'rose'], x < 0 ? 0.3 : -0.3, 8)); // prettier-ignore
  }
  const { x, z, size, flip, out } = elephantIn(v);
  const one = (v.far / z) * size;
  const to = flip ? -1 : 1;
  all.push(...burst(r, 40, v.sx(x - to * out, z) + to * TRUNK_ENDS[0] * one, v.sy(0, z) - TRUNK_ENDS[1] * one, 1, 2.9, one * 0.26, ['fuchsia', 'saffron', 'fuchsia', 'violet', 'rose'], to * -0.5, 6.5)); // prettier-ignore
  const tub = vatIn(v);
  all.push(...burst(r, 7, v.sx(tub.x, tub.z), v.sy(tub.foot + tub.tall, tub.z), 0.6, 2.1, (v.far / tub.z) * tub.r * 0.42, ['fuchsia', 'rose'], 0.1, 6)); // prettier-ignore
  // (thin clouds, which drift across the yard)
  for (let n = 0; n < 7; n++)
    all.push({ x: v.w * (0.12 + 0.13 * n), y: v.line + v.h * (0.04 + r() * 0.16), dx: v.w * (r() - 0.4) * 0.3, dy: -v.h * (0.1 + r() * 0.16), when: 0.9 + r() * 0.9, long: 1.9, big: v.h * (0.1 + r() * 0.05), dye: ['rose', 'fuchsia', 'saffron'][n % 3], own: n, haze: true }); // prettier-ignore
  return all.sort((a, b) => a.when - b.when);
}

/** Keep the powder behind an animal: its dots that are to be seen (nothing stands before them) get a number that no puff is nearer than. seen: { dots, i, j, flip }: as they were put on the picture. */
function keepClear(all, w, h, near, { dots, i, j, flip }) {
  for (const [a, b, c] of dots) {
    const x = i + (flip ? -1 - a : a);
    const y = j + b;
    if (x < 0 || y < 0 || x >= w || y >= h) continue;
    const there = all[y * w + x];
    // (is it still its own colour?)
    if (Math.abs((there & 255) - c[0]) < 1.01 && Math.abs(((there >> 8) & 255) - c[1]) < 1.01) near[y * w + x] = 1e9; // prettier-ignore
  }
}

/**
 * Draw the puffs there are, `win` seconds into a win: each a ball of powder that grows, slows down, and falls apart into dots. all: the picture's dots as whole numbers
 * (w by h of them); near: a number for each of those, how near to us a puff is there; lumps: see `lumpy`.
 */
function drawPuffs(all, w, h, puffs, win, near, lumps) {
  for (const p of puffs) {
    const s = (win - p.when) / p.long;
    if (s <= 0 || s >= 1) continue;
    const far = (1 - Math.exp(-3.2 * s)) * p.long * 0.62;
    const q = p.big * (0.4 + 1.3 * s ** 0.55);
    const x = p.x + p.dx * far * (1 + s * 0.4);
    const y = p.y + p.dy * far + s * s * q * 0.5;
    // (how much of it has gone)
    const thin = (p.haze ? 0.56 + 0.3 * Math.abs(s * 2 - 1) : clamp((s - 0.34) / 0.66) ** 1.2) + clamp((win - 3.45) / 0.5); // prettier-ignore
    const ink = CLOUDS[p.dye];
    const fine = LUMP / (2 + q * 0.14); // places in the table to a dot
    const u0 = 64 + ((p.own * 37) % 128) - x * fine;
    const v0 = 64 + ((p.own * 53) % 128) - y * fine + s * LUMP;
    const last = Math.min(w - 1, Math.floor(x + q));
    for (let j = Math.max(0, Math.floor(y - q)); j <= Math.min(h - 1, y + q); j++) {
      const b = (j + 0.5 - y) / q;
      const row = (((j * fine + v0) | 0) & 255) * 256;
      for (let i = Math.max(0, Math.floor(x - q)); i <= last; i++) {
        const a = (i + 0.5 - x) / q;
        const lump = lumps[row + (((i * fine + u0) | 0) & 255)];
        const d = a * a + b * b + (lump - 0.5) * 0.7;
        if (d > 1) continue;
        const up = d > 0 ? Math.sqrt(1 - d) : 1;
        const dither = grain(i, j);
        if (up * 1.5 + lump * 0.3 - thin * 2.2 < dither) continue;
        const k = j * w + i;
        const front = p.haze ? -1e8 : up * q + p.own * 0.05; // (the thin ones are behind the others)
        if (front < near[k]) continue;
        near[k] = front;
        const c = (0.52 - b * 0.42 + a * 0.2 + (lump - 0.5) * 0.7) * 6 + (dither - 0.5) * 0.64 + 0.5;
        all[k] = ink[c < 0 ? 0 : c > 6 ? 6 : c | 0];
      }
    }
  }
}

// How strong the sunbeams are on each side of the sun: two rows of streaks, which turn against each other.
const STREAKS = [3, 4].map((own) =>
  Float32Array.from({ length: 256 }, (_, n) =>
    clamp(noise(n / 7, own, 77, 37) * 0.7 + noise(n / 2.6, own + 5, 77, 98) * 0.5 - 0.1)
  )
);

/** Draw the sunbeams that come in through the powder. strong, side: see `beams`; on: how far the yard is open (0 to 1). */
function drawBeams(pic, { strong, side }, win, on) {
  const { w, h, dots } = pic;
  const [one, two] = [Math.round(win * 7), Math.round(256 - win * 5)];
  for (let j = 0, k = 0; j < h; j++)
    for (let i = 0; i < w; i++, k++) {
      if (strong[k] < 10) continue;
      const s = STREAKS[0][(side[k] + one) & 255] * STREAKS[1][(side[k] + two) & 255];
      const a = ((strong[k] * on * (0.0003 + 0.0062 * s) * 7 + grain(i, j) * 0.8) | 0) / 7;
      if (!a) continue;
      const m = k * 4;
      const b = a > 0.72 ? 0.72 : a;
      // (light that's added to what's there, and pink, as the powder is: a veil of one colour makes the dark folds of the silk grey)
      dots[m] += (255 - dots[m]) * b;
      dots[m + 1] += (255 - dots[m + 1]) * b * 0.5;
      dots[m + 2] += (255 - dots[m + 2]) * b * 0.5;
    }
}

const PETALS = [
  [255, 181, 46],
  [244, 128, 31],
  [255, 215, 106],
  [255, 111, 184],
  [232, 52, 154],
];

/** Petals that the gust carries off, from us into the yard. */
function drawPetals(pic, v, win) {
  const r = seeded(9);
  for (let n = 0; n < 90; n++) {
    const [x, y, when, turn, deep, long] = [r(), r(), 0.2 + r() * 2, r() * 6, r(), 1.3 + r() * 0.8];
    const s = (win - when) / long;
    if (s <= 0 || s >= 1) continue;
    const z = 1.6 + s * (3 + deep * 6);
    const one = v.far / z;
    const i = Math.round(v.sx((x - 0.5) * (v.wide ? 7.5 : 3.6) * (1 - s * 0.25) + Math.sin(win * 3 + turn) * 0.22, z)); // prettier-ignore
    const j = Math.round(v.sy(0.3 + y * 1.8 + s * 2.1 + Math.sin(win * 4 + turn * 2) * 0.12, z));
    petal(pic, i, j, one * 0.03, win * 7 + turn, PETALS[n % 5]);
  }
}

/** Draw a petal at (i, j) that tumbles: q dots long (half), turn: how far it has turned. */
function petal(pic, i, j, q, turn, c) {
  const [a, b] = [Math.max(0, Math.round(q * Math.abs(Math.cos(turn * 0.7)))), Math.max(0, Math.round(q * 0.7 * Math.abs(Math.sin(turn))))]; // prettier-ignore
  const lit = mix(c, [255, 246, 220], 0.45);
  for (let y = -b; y <= b; y++)
    for (let x = -a; x <= a; x++)
      if (Math.abs(x) / (a + 0.6) + Math.abs(y) / (b + 0.6) < 1.1) pic.put(i + x, j + y, 0, y < 0 || (b === 0 && x > 0) ? lit : c); // prettier-ignore
}

const colourful = new WeakMap();

/** An animal's dots with powder on it, in patches of two colours, but not on its face. on: how much (0 to 1), one: how many dots high it is, face: the middle of that, and how big it is, in heights of its own. */
function dusted(dots, on, one, face) {
  const much = Math.round(on * 8);
  if (!much) return dots;
  let kept = colourful.get(dots);
  if (!kept) colourful.set(dots, (kept = []));
  /** How much powder there is at a dot: in patches, which grow. own: a number for each colour. */
  const patch = (i, j, own) => noise((i / one) * 4.6 + own, (j / one) * 4.6 + 30, 5) + much * 0.046 + (grain(i & 3, j & 3) - 0.5) * 0.09; // prettier-ignore
  // (each dot, as light as it was)
  kept[much] ??= dots.map(([i, j, c]) => {
    const light = (c[0] + c[1] + c[2]) / 765;
    const clear = light < 0.25 || Math.hypot(i / one - face[0], -j / one - face[1]) < face[2];
    const dye = clear ? null : patch(i, j, 20) > 1.02 ? 'fuchsia' : patch(i, j, 50) > 1.05 ? 'saffron' : null; // prettier-ignore
    return dye ? [i, j, mix(c, DYES[dye][clamp(Math.round(3 + light * 7), 4, 9)], 0.8)] : [i, j, c];
  });
  return kept[much];
}

/** The dots of dye in the vat, [column, row] each, from a picture's map (w dots wide). */
function bathIn(map, w) {
  const found = [];
  for (let k = 0; k < map.length; k += 4) if (map[k + 1] === BATH) found.push([(k / 4) % w, Math.floor(k / 4 / w)]); // prettier-ignore
  return found;
}

/** The water in the channel: what it mirrors, broken up by ripples, in the colours that have been rinsed out of the silk. above: the picture as it is without the water. */
function drawChannel(pic, v, water, above, t, on) {
  const { dots, w } = pic;
  const gate = v.sx(sunWay(v)[0] * 14 + v.eye.x, 14);
  for (let m = 0; m < water.n; m++) {
    const [i, j, k] = [water.i[m], water.j[m], water.k[m]];
    const z = (v.eye.y * v.far) / (j + 0.5 - v.line);
    const wave = Math.sin(z * 9 + t * 2.3 + Math.sin(i * 0.31 + t) * 1.3) + 0.6 * Math.sin(z * 21 - t * 3.1 + i * 0.2); // prettier-ignore
    let from = water.from[m];
    if (from >= 0) {
      const to = from + (Math.round(wave * 0.8) * w + Math.round(Math.sin(j * 0.9 + t * 2) * 0.8)) * 4;
      if (to >= 0 && to < above.length) from = to;
    }
    const deep = shade(DYED, 0.34 + wave * 0.07 + on * 0.1, i, j, 0.9);
    const s = water.strong[m];
    // (where the sun catches it: most of all right before the gate)
    const near = Math.exp(-(((i - gate) / (v.far * 0.09)) ** 2)) * clamp(z / 9);
    const spark = chance(i >> 1, j, Math.floor(t * 4 + chance(i >> 1, j, 5) * 4));
    const glint = wave > 0.9 && spark > 0.9 - near * 0.45 - on * 0.14 ? 0.8 : 0;
    for (let c = 0; c < 3; c++) {
      const seen = from >= 0 ? above[from + c] : DYED[6][c];
      const mixed = deep[c] + (seen - deep[c]) * s;
      dots[k + c] = mixed + ([255, 244, 214][c] - mixed) * glint;
    }
  }
}

/** The dye in the vat: it turns slowly round its paddle, and bubbles. */
function drawBath(pic, v, bath, t) {
  const { x, z, r } = vatIn(v);
  const [cx, cy] = [v.sx(x, z), bath.length ? (bath[0][1] + bath.at(-1)[1]) / 2 : 0];
  const wide = (v.far / z) * r;
  const tall = bath.length ? Math.max(1, (bath.at(-1)[1] - bath[0][1]) / 2) : 1;
  for (const [i, j] of bath) {
    const [a, b] = [(i - cx) / wide, (j - cy) / tall];
    const turn = Math.atan2(b, a) + t * 0.5;
    const q = Math.hypot(a, b);
    const light = 0.5 + 0.17 * Math.sin(turn * 2 + q * 7 - t * 0.8) + 0.14 * (noise(a * 4 + 9, b * 4 - t * 0.6 + 50, 3) - 0.5) - b * 0.16; // prettier-ignore
    const bubble = chance(i >> 1, Math.floor(t * 2.2 + chance(i >> 1, j, 7) * 4), j) > 0.965;
    pic.put(i, j, z + r, bubble ? DYED[8] : shade(DYED, light, i, j, 0.8));
  }
}

const FLAMES = [
  [255, 246, 196],
  [255, 206, 96],
  [255, 146, 52],
  [236, 84, 62],
  [178, 44, 92],
];

/** The fire under the vat, and the light it throws. */
function drawFire(pic, v, t) {
  const { x, z, r, foot } = vatIn(v);
  const one = v.far / z;
  const [cx, cy] = [v.sx(x, z), Math.round(v.sy(0.05, z - r * 0.5))];
  const half = r * 0.78 * one;
  halo(pic, cx, cy, half * 2, [255, 130, 60], 0.34 + 0.08 * noise(t * 5, 1, 2), z - r);
  for (let i = Math.floor(-half); i <= half; i++) {
    const side = 1 - (i / half) ** 2;
    const high = (foot * one * (0.7 + 1.1 * noise(i / 2.6 + 20, t * 4.5, 8)) - 2 * noise(i * 1.3, t * 9, 9)) * side ** 0.6; // prettier-ignore
    for (let j = 0; j < high; j++) {
      const f = j / high;
      const lick = f + (noise(i / 1.7 + 30, j / 2.2 + t * 8, 10) - 0.5) * 0.7 + (1 - side) * 0.3;
      if (lick > 1) continue;
      pic.put(Math.round(cx + i), cy - j, z - r * 0.72, FLAMES[clamp(Math.floor(lick * 5), 0, 4)]);
    }
  }
}

/** Steam that goes up from the vat. on: how far the silk is up (0 to 1): the wind blows it away. */
function drawSteam(pic, v, t, on) {
  const { x, z, r, tall, foot } = vatIn(v);
  const one = v.far / z;
  for (let n = 0; n < 7; n++) {
    const s = (t * 0.16 + n / 7) % 1;
    const q = r * one * (0.2 + 0.42 * s);
    const cx = v.sx(x, z) + r * one * (0.5 * Math.sin(n * 2.4) * (1 - s) + 0.42 * Math.sin(t * 0.7 + n * 1.9 + s * 3) * s + s * 0.5); // prettier-ignore
    const cy = v.sy(foot + tall, z) - s * one * 1.5;
    const strong = 0.36 * swell(s, 0, 0.2, 0.35, 1) * (1 - on * 0.5);
    for (let j = Math.floor(cy - q); j <= cy + q; j++)
      for (let i = Math.floor(cx - q); i <= cx + q; i++) {
        const d = 1 - Math.hypot(i + 0.5 - cx, j + 0.5 - cy) / q;
        if (d <= 0) continue;
        const a = steps(d * strong * (0.5 + 1.1 * noise(i / 4 + n * 9, j / 4 + t, 12)), i, j);
        if (a) pic.put(i, j, z - r, [255, 206, 214], a);
      }
  }
}

// The paper kites over the palace: where each is ([part of the width, part of the height over the horizon], in a wide window and in an upright one), and its dyes.
const KITES = [
  { wide: [0.575, 0.84], tall: [0.69, 0.67], dyes: ['saffron', 'fuchsia'], size: 1 },
  { wide: [0.645, 0.93], tall: [0.86, 0.96], dyes: ['rose', 'saffron'], size: 0.8 },
  { wide: [0.2, 0.9], tall: [0.16, 0.8], dyes: ['violet', 'rose'], size: 0.9 },
];

/** The kites: they hang in the wind, pull aside, and dance in a win. */
function drawKites(pic, v, t, win) {
  const lively = win == null ? 0 : eased(swell(win, 0.3, 0.8, 3, 3.9));
  for (const [n, { wide, tall, dyes, size }] of KITES.entries()) {
    const [x, y] = v.wide ? wide : tall;
    const q = Math.max(2, Math.round((v.far / 250) * 4.4 * size));
    const a = t * (0.33 + n * 0.07) + n * 2;
    const reach = v.far * (0.035 + 0.05 * lively);
    const cx = x * v.w + Math.sin(a) * reach + Math.sin(win == null ? 0 : win * 5 + n) * reach * 0.5 * lively;
    const cy = v.line * (1 - y) + Math.sin(a * 2 + 1) * reach * 0.4 - lively * q * 2;
    const lean = Math.cos(a) * 0.35 + (win == null ? 0 : Math.cos(win * 5 + n) * 0.5 * lively);
    const [c, s] = [Math.cos(lean), Math.sin(lean)];
    // its tail: bows on a string
    for (let k = 1; k < q * 2.6; k++) {
      const i = cx - s * (q + k) + Math.sin(k * 0.7 - t * 5) * (0.4 + k * 0.08);
      const j = cy + c * (q * 1.15 + k * 0.9);
      const bow = k % 4 === 0;
      pic.put(Math.round(i), Math.round(j), 60, bow ? DYES[dyes[1]][7] : [214, 130, 170], bow ? 1 : 0.7);
      if (bow) pic.put(Math.round(i) + 1, Math.round(j), 60, DYES[dyes[1]][5]);
    }
    for (let j = Math.floor(-q * 1.3); j <= q * 1.3; j++)
      for (let i = Math.floor(-q * 1.3); i <= q * 1.3; i++) {
        const [e, f] = [i * c + j * s, j * c - i * s]; // (on the kite itself)
        const edge = Math.abs(e) / q + (f < 0 ? -f / (q * 0.9) : f / (q * 1.2));
        if (edge > 1) continue;
        const own = DYES[dyes[e * (f + q * 0.1) > 0 ? 0 : 1]];
        pic.put(Math.round(cx + i), Math.round(cy + j), 60, own[Math.abs(e) < 0.5 ? 4 : e > 0 ? 7 : 6]);
      }
  }
}

/** Gold dust that hangs in the sunlight over the floor, and a petal now and then that comes down from the garlands. */
function drawMotes(pic, v, t) {
  const sun = sunWay(v);
  for (let n = 0; n < 26; n++) {
    const [a, b, c] = [chance(n, 1, 21), chance(n, 2, 21), chance(n, 3, 21)];
    const z = 3.4 + b * 7;
    const x = sun[0] * 14 + (a - 0.5) * 5 + Math.sin(t * 0.3 + n) * 0.4;
    const y = 0.2 + ((c * 2.2 + t * 0.05 * (0.5 + a)) % 2.2);
    const on = Math.sin(t * (1 + a) + n * 2.1);
    if (on > 0.25) pic.put(Math.round(v.sx(x, z)), Math.round(v.sy(y, z)), z, [255, 232, 170], on * 0.75);
  }
  const { y, z } = poleIn(v);
  const posts = postsIn(v);
  for (let n = 0; n < 3; n++) {
    const s = (t / 9 + n / 3) % 1;
    const own = Math.floor(t / 9 + n / 3) * 3 + n;
    const x = posts[0] - (v.wide ? -1 : 1) * (0.2 + chance(own, 4, 21) * (v.wide ? 2 : 0.5)) + Math.sin(s * 14 + n) * 0.14; // prettier-ignore
    const down = y - 0.4 - s * (y - 0.4);
    petal(pic, Math.round(v.sx(x, z)), Math.round(v.sy(Math.max(0.02, down), z)), (v.far / z) * 0.026, s * 40, PETALS[own % 3]); // prettier-ignore
  }
}

/** Where the parakeets sit: two on the pole between the silk, and one on the paddle in the vat: { x, y, z (metres), size, flip }. */
function perchesIn(v) {
  const { y, z } = poleIn(v);
  const tub = vatIn(v);
  const posts = postsIn(v);
  const mid = v.wide ? posts[0] + (posts[1] - posts[0]) * 0.3 : posts[0] - 0.62;
  return [
    { x: mid - 0.13, y: y + 0.05, z, size: 0.27, flip: true },
    { x: mid + 0.13, y: y + 0.05, z, size: 0.27, flip: false },
    {
      x: tub.x + tub.r * 0.85,
      y: tub.foot + tub.tall + tub.r * 1.25,
      z: tub.z + 0.1,
      size: 0.25,
      flip: false,
    },
  ];
}

/** The parakeets: on their perches, or in a win on a round through the yard. */
function drawParakeets(pic, v, t, win) {
  for (const [n, { x, y, z, size, flip }] of perchesIn(v).entries()) {
    const one = Math.round((v.far / z) * size);
    const [i, j] = [Math.round(v.sx(x, z)), Math.round(v.sy(y, z))];
    const s = win == null ? 0 : clamp((win - 0.35 - n * 0.12) / 3.3);
    if (s <= 0 || s >= 1) {
      const u = (t + n * 2.3) % 6;
      const nod = inSteps(swell(u, 1, 1.15, 1.3, 1.5), 2);
      putBeast(pic, parakeetSits(one, nod, u > 3.4 && u < 4.6, (t + n) % 3.3 < 0.12), i, j, z - 0.1, {
        flip,
      });
      continue;
    }
    // (out, and round through the yard, and back)
    /** Where it is at u of its way. */
    const on = (u) => {
      const a = u * 6.283 * (1 + (n % 2) * 0.5) + n * 2.1;
      const out = Math.sin(u * Math.PI) ** 0.8;
      const [cx, cy] = [v.w * [0.34, 0.62, 0.5][n], v.h * [0.24, 0.17, 0.32][n]];
      return [i + (cx + Math.cos(a) * v.w * (v.wide ? 0.17 : 0.26) - i) * out, j + (cy + Math.sin(a * 1.4) * v.h * 0.1 - j) * out]; // prettier-ignore
    };
    const [px, py] = on(s);
    const right = on(Math.min(1, s + 0.02))[0] > px;
    putBeast(pic, parakeetFlies(one, Math.round(Math.sin(win * 30 + n * 2) * 1.4)), Math.round(px), Math.round(py), 0, { flip: right }); // prettier-ignore
  }
}

/** Silk Yard from its painted pictures (silkPictures), w by h dots: returns draw(ctx, t, win). over: see yardView. */
function silkPlay(w, h, pics, over) {
  const v = yardView(w, h, over);
  const [now, open, { dots: map, lights, air, lumps, water }] = pics;
  const pic = picture(w, h, map);
  const { dots } = pic;
  const all = new Uint32Array(dots.buffer, dots.byteOffset, dots.length / 4);
  const [calm, bright] = [now, open].map((p) => new Uint32Array(p.dots.buffer, p.dots.byteOffset, w * h));
  const above = new Uint8ClampedArray(dots.length); // what the water mirrors
  // (how far off what stands at each dot is, in metres)
  const walls = Float32Array.from({ length: w * h }, (_, k) => (map[k * 4] ? unpacked(map[k * 4]) * 1.012 : 1e9)); // prettier-ignore
  const near = new Float32Array(w * h);
  const bath = bathIn(map, w);
  const way = sunWay(v);
  const sunAt = partAcross(v, way[0] * 14 + v.eye.x, 14);
  // (each length of silk, and where in the window it hangs. What the light behind it is like may change: see castOn)
  const silks = hungIn(v).map((sheet, n) => {
    const x = clamp(partAcross(v, sheet.x, sheet.z));
    const light = { ...lights[n], sun: lights[n].sun.slice(), sky: lights[n].sky.slice() };
    return { ...lengthOfSilk(v, sheet, way, light), full: lights[n], x, aside: Math.abs(x - sunAt) };
  });
  // (those that are out of sight while the silk hangs: a nearer one is right before them, and wider on all sides)
  const covered = silks.map(({ sheet: { x, z, wide, top, hem } }) =>
    silks.some(({ sheet: b }) => b.z < z && v.sx(b.x - b.wide / 2, b.z) < v.sx(x - wide / 2, z) - 3 && v.sx(b.x + b.wide / 2, b.z) > Math.min(w, v.sx(x + wide / 2, z)) + 3 && v.sy(b.top, b.z) < v.sy(top, z) && v.sy(b.hem, b.z) > v.sy(hem, z) + 6)
  ); // prettier-ignore
  const puffs = puffsIn(v);
  const [elephant, goat, rail] = [elephantIn(v), goatIn(v), railIn(v)];
  const own = { last: 0, clock: 0, won: -BACK - 2800, since: 1e4, on: 0 }; // (how long the cat has been walking: not in a win; when the last win was, how long ago the one before was as it began, and how far the elephant had gone then)

  /** What everybody does at a moment, and where on the picture they are. */
  const nowAt = (t, win) => {
    const since = win == null ? t - own.won : own.since + win; // (as if this win weren't there yet)
    const young = elephantAt(t, win, since, elephant, own.on);
    if (win == null) [own.on, own.since] = [young.on, since];
    const cat = catOn(v, own.clock);
    return {
      t,
      win,
      on: win == null ? 0 : eased(swell(win, 0.25, 1, 3, 3.9)),
      powdered: win == null ? eased(clamp(1 - since / 9)) : clamp((win - 1.3) / 0.8),
      young: young.how,
      hides: young.on < 0.05,
      ei: Math.round(v.sx(elephant.x + (elephant.flip ? 1 : -1) * young.on, elephant.z)),
      ej: Math.round(v.sy(0, elephant.z)),
      cat: catLooks(cat, v.far / rail.z, t, win),
      ci: Math.round(v.sx(cat.x, rail.z)),
      cj: Math.round(v.sy(rail.y + 0.045, rail.z)),
      kid: goatAt(t, win, since),
    };
  };
  const sizes = { elephant: Math.round((v.far / elephant.z) * elephant.size), goat: Math.round((v.far / goat.z) * goat.size) }; // prettier-ignore
  /** Draw a length of silk. */
  const drawSilk = (it, { t, win, young, ei, ej, cat, ci, cj, kid }) => {
    const { sheet, full, light, x, aside } = it;
    const gust = gustOn(win, aside);
    if (sheet.arch) {
      light.sun.set(full.sun);
      light.sky.set(full.sky);
      const [trunk, curl, ear, step, , , tail] = young;
      if (gust.up < 0.6) {
        castOn(v, way, light, sheet.z, elephantShade(sizes.elephant, trunk, curl, ear, step, tail), ei, ej, elephant.z, elephant.flip); // prettier-ignore
        castOn(v, way, light, sheet.z, cat, ci, cj, rail.z);
      }
    }
    // (the goat has a corner of the nearest one in its mouth)
    const tug = it === silks.at(-1) && gust.up < 0.1 ? (goat.flip ? -1 : 1) * (0.03 + kid.tug * 0.13) : 0;
    it.draw(all, walls, t / BREEZE + sheet.seed * 0.13, gust.up + (1 - gust.up) * breeze(t, x), gust.beat, tug); // prettier-ignore
  };
  /** Put an animal on the picture, z metres off, and note where: the powder of a win goes up behind it. */
  const stand = (dots, i, j, z, flip) => {
    putBeast(pic, dots, i, j, z, { flip });
    seen.push({ dots, i, j, flip });
  };
  let seen = [];
  /** The cat on the low pole. */
  const drawCat = ({ cat, ci, cj }) => stand(cat, ci, cj, rail.z - 0.05, false);
  /** The water in the channel, with what there is so far mirrored in it. */
  const drawWater = ({ t, on }) => {
    above.set(dots);
    drawChannel(pic, v, water, above, t, on);
  };
  /** The young elephant. */
  const drawElephant = ({ powdered, win, young, hides, ei, ej }) => {
    // (behind the silk there's no more to see of it than its feet)
    const how = hides && win == null ? [1, 0, 0, null, false, false, 0] : young;
    const it = elephantStands(sizes.elephant, ...how);
    stand(dusted(it, powdered, sizes.elephant, [-0.28, 0.75, 0.25]), ei, ej, elephant.z - 0.3, elephant.flip); // prettier-ignore
  };
  /** The vat's dye, its fire, and its steam. */
  const drawVat = ({ t, on }) => {
    drawBath(pic, v, bath, t);
    drawFire(pic, v, t);
    drawSteam(pic, v, t, on);
  };
  /** The goat. */
  const drawGoat = ({ kid, powdered }) => {
    const it = dusted(goatNibbles(sizes.goat, ...kid.how), powdered, sizes.goat, [-0.34, 0.7, 0.19]);
    stand(it, Math.round(v.sx(goat.x, goat.z)), Math.round(v.sy(0, goat.z)), goat.z - 0.1, goat.flip);
  };
  /** Nothing, where a length of silk would be that's out of sight while it hangs, and that length itself in a win. */
  const drawCovered = (it, at) => at.win != null && drawSilk(it, at);
  // Everything that moves: how far off it is, and what draws it, from the far end to us.
  const parts = [
    [rail.z, drawCat],
    [rail.z - 0.01, drawWater],
    ...(v.bare ? [] : [[elephant.z, drawElephant]]), // (with no silk, nobody hides behind it)
    [vatIn(v).z, drawVat],
    [poleIn(v).z, ({ t, win }) => drawParakeets(pic, v, t, win)], // (the parakeets)
    [3.9, ({ t }) => drawMotes(pic, v, t)], // (the dust in the sunlight)
    [goat.z, drawGoat],
    // (and the silk)
    ...silks.map((it, n) => [it.sheet.z, (at) => (covered[n] ? drawCovered : drawSilk)(it, at)]),
  ].sort(([a], [b]) => b - a);

  /** Put it all together for a moment. */
  return (ctx, t, win) => {
    const passed = t - own.last;
    if (passed < 0 || passed > 1) own.clock = t;
    else if (win == null) own.clock += passed;
    own.last = t;
    if (win != null) own.won = t;
    const at = nowAt(t, win);
    if (at.on <= 0) all.set(calm);
    else for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k++) all[k] = (grain(i, j) < at.on ? bright : calm)[k]; // prettier-ignore
    drawKites(pic, v, t, win);
    seen = [];
    for (const [, draw] of parts) draw(at);
    if (win != null) {
      near.fill(-1e9);
      for (const it of seen) keepClear(all, w, h, near, it);
      drawPuffs(all, w, h, puffs, win, near, lumps);
      drawBeams(pic, air, win, at.on);
      drawPetals(pic, v, win);
    }
    pic.show(ctx);
  };
}

/**
 * A round part: its middle, half its width and height, how near it is (z: the higher, the nearer), and its shades, from dark to light. more:
 * turn (it leans to the left by so much of a full turn), dim (how much darker it is), flat (how little it's rounded: 0 to 1), edge (no
 * light on its edge: false).
 */
function ball(x, y, rx, ry, z, list, more = {}) {
  return { x, y, rx, ry, z, list, ...more };
}

/** A pointed part: its three corners ([x, y] each), for ears and beaks. */
function point(corners, z, list, more = {}) {
  return { corners, z, list, ...more };
}

/** Round parts along a smooth curve through points ([x, y] each), from r0 to r1 thick: a tail, an arm or a neck. colour(f): its shades at f of the way (or one list). */
function limb(points, r0, r1, z, colour, more = {}) {
  const parts = [];
  const last = points.length - 1;
  const many = last * 8;
  for (let n = 0; n <= many; n++) {
    const t = (n / many) * last;
    const k = Math.min(last - 1, Math.floor(t));
    const f = t - k;
    // (the points before and after this stretch bend it)
    const [p0, p1, p2, p3] = [k - 1, k, k + 1, k + 2].map((m) => points[clamp(m, 0, last)]);
    /** One of its two places at f of the way from p1 to p2. */
    const at = (c) =>
      0.5 * (2 * p1[c] + (p2[c] - p0[c]) * f + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * f * f + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * f * f * f); // prettier-ignore
    const r = typeof r1 === 'function' ? r1(n / many) * r0 : r0 + (r1 - r0) * (n / many);
    parts.push(ball(at(0), at(1), r, r, z + n * 0.0004, typeof colour === 'function' ? colour(n / many) : colour, more)); // prettier-ignore
  }
  return parts;
}

/** Is the point (x, y) in the triangle with these corners? */
function inside(x, y, [a, b, c]) {
  /** On which side of the line from p to q it is. */
  const side = (p, q) => (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]);
  const [d, e, f] = [side(a, b), side(b, c), side(c, a)];
  return (d >= 0 && e >= 0 && f >= 0) || (d <= 0 && e <= 0 && f <= 0);
}

/** One of a list of shades for v (0 to 1), with a little of the pattern where two meet. */
function tone(list, v, i, j) {
  return list[
    clamp(Math.floor(clamp(v) * (list.length - 1) + 0.5 + (grain(i, j) - 0.5) * 0.4), 0, list.length - 1)
  ];
}

/**
 * An animal as dots: a list of [column, row, colour], from the dot on the ground under its middle (rows go down).
 *   parts   round and pointed ones (see `ball`, `point` and `limb`)
 *   tall    how many dots high it is, if it's 1 high
 *   marks   its eyes, nose and so on: { x, y, rows, ink } each: rows of letters, with their middle at (x, y), and the colour of each letter
 *           (small: other rows for when it's under `from` dots high)
 *   light   the light on its edges: { left, right, top } (a colour each, or none), and how strong
 *   sun     where the light on all of it comes from: [x, y, how strong]
 */
function beastDots(parts, tall, { marks = [], light = {}, sun = [-0.16, 0.28], ink = [24, 18, 40] } = {}) {
  let [x0, x1, y0, y1] = [0, 0, 0, 0];
  for (const p of parts) {
    const q = p.corners ? 0 : Math.max(p.rx, p.ry);
    for (const [x, y] of p.corners ?? [
      [p.x - q, p.y - q],
      [p.x + q, p.y + q],
    ]) {
      // prettier-ignore
      [x0, x1] = [Math.min(x0, x), Math.max(x1, x)];
      [y0, y1] = [Math.min(y0, y), Math.max(y1, y)];
    }
  }
  const left = Math.ceil(-x0 * tall) + 2;
  const top = Math.ceil(y1 * tall) + 2;
  const w = left + Math.ceil(x1 * tall) + 2;
  const h = top + Math.ceil(-y0 * tall) + 2;
  const near = new Float32Array(w * h).fill(-1e9);
  const coat = new Array(w * h).fill(null);
  const soft = new Uint8Array(w * h); // (1: no light on its edge)
  for (const p of parts) {
    const q = p.corners ? 0 : Math.max(p.rx, p.ry);
    const xs = p.corners ? p.corners.map((c) => c[0]) : [p.x - q, p.x + q];
    const ys = p.corners ? p.corners.map((c) => c[1]) : [p.y - q, p.y + q];
    const [i0, i1] = [Math.floor(Math.min(...xs) * tall) + left, Math.ceil(Math.max(...xs) * tall) + left];
    const [j0, j1] = [top - Math.ceil(Math.max(...ys) * tall), top - Math.floor(Math.min(...ys) * tall)];
    const [c, s] = p.turn ? [Math.cos(p.turn * Math.PI * 2), Math.sin(p.turn * Math.PI * 2)] : [1, 0];
    for (let j = Math.max(0, j0); j <= Math.min(h - 1, j1); j++)
      for (let i = Math.max(0, i0); i <= Math.min(w - 1, i1); i++) {
        const [x, y] = [(i - left + 0.5) / tall, (top - j - 0.5) / tall];
        const k = j * w + i;
        if (p.corners) {
          if (p.z <= near[k] || !inside(x, y, p.corners)) continue;
          near[k] = p.z;
          coat[k] = tone(p.list, 0.55 + (p.more ?? 0) - (p.dim ?? 0), i, j);
          soft[k] = p.edge === false ? 1 : 0;
          continue;
        }
        const [a, b] = [((x - p.x) * c + (y - p.y) * s) / p.rx, ((y - p.y) * c - (x - p.x) * s) / p.ry];
        const d = a * a + b * b;
        if (d > 1) continue;
        const up = Math.sqrt(1 - d);
        const front = p.z + up * 0.3;
        if (front <= near[k]) continue;
        near[k] = front;
        // (the way it faces there, in the scene, if it leans)
        const [nx, ny] = [a * c - b * s, a * s + b * c];
        const round = 1 - (p.flat ?? 0);
        coat[k] = tone(p.list, 0.48 + (nx * sun[0] + ny * sun[1]) * 1.1 * round + (up - 0.5) * 0.16 * round - (p.dim ?? 0), i, j); // prettier-ignore
        soft[k] = p.edge === false ? 1 : 0;
      }
  }
  // its edges
  const lit = coat.slice();
  /** Is it there, `aside` dots from a dot in column i? */
  const has = (k, i, aside) => i + aside >= 0 && i + aside < w && coat[k + aside] !== null;
  for (let k = 0; k < w * h; k++) {
    const c = coat[k];
    if (!c || soft[k]) continue;
    const i = k % w;
    const [l, r] = [has(k, i, -1), has(k, i, 1)];
    const over = k >= w && coat[k - w];
    const under = k + w < w * h && coat[k + w];
    const thin = (!l && !has(k, i, 2)) || (!r && !has(k, i, -2)); // (a leg would be nothing but light)
    const q = (light.strong ?? 0.6) * (thin ? 0.55 : 1);
    if (!l && light.left) lit[k] = mix(c, light.left, q);
    else if (!r && light.right) lit[k] = mix(c, light.right, q);
    else if (!over && light.top) lit[k] = mix(c, light.top, q);
    else if (!under) lit[k] = mix(c, ink, 0.4);
  }
  // its face
  for (const m of marks) {
    const rows = m.small && tall < m.from ? m.small : m.rows;
    const i0 = Math.round(m.x * tall - rows[0].length / 2) + left;
    const j0 = top - Math.round(m.y * tall + rows.length / 2);
    // (its rows of letters, each letter a dot)
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const c = m.ink[row[x]];
        const k = (j0 + y) * w + i0 + x;
        if (c && i0 + x >= 0 && i0 + x < w && j0 + y >= 0 && j0 + y < h) lit[k] = c;
      }
    });
  }
  const dots = [];
  for (let k = 0; k < w * h; k++) if (lit[k]) dots.push([(k % w) - left, Math.floor(k / w) - top, lit[k]]);
  return dots;
}

/** Keeps what's been worked out for an animal: the same few pictures come back again and again. make(how): its dots, for what it's doing (a list of numbers and words). */
function keeper(make, most = 400) {
  const kept = new Map();
  /** Its dots, worked out now or before. */
  return (...how) => {
    const key = how.join();
    let dots = kept.get(key);
    if (!dots) {
      if (kept.size > most) kept.clear();
      kept.set(key, (dots = make(...how)));
    }
    return dots;
  };
}

/** Put an animal on a picture, (i, j): the dot on the ground under its middle. flip: the other way round. a: how strong (left out: all of it). */
function putBeast(pic, dots, i, j, z = 0, { flip = false, a = 1 } = {}) {
  for (const [x, y, c] of dots) {
    const at = i + (flip ? -1 - x : x);
    const s = a < 1 ? steps(a, at, j + y) : 1;
    if (s) pic.put(at, j + y, z, c, s);
  }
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
const cloudy = (x, y, s) =>
  noise(x, y, s) * 0.55 + noise(x * 2.1, y * 2.1, s + 1) * 0.3 + noise(x * 4.3, y * 4.3, s + 2) * 0.15;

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
function mix(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

// How much light a dot needs to go up a shade: in a fixed pattern of 4 by 4, so that shades run into
// each other in dots.
const PATTERN = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

/** That much, for the dot (i, j): 0 to 1. */
function grain(i, j) {
  return PATTERN[(j & 3) * 4 + (i & 3)];
}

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

/** From b to a. */
const less = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

/** How far one goes along the other. */
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** The same way, 1 long. */
function unit(a) {
  const long = Math.hypot(...a) || 1;
  return [a[0] / long, a[1] / long, a[2] / long];
}

/** A body's own directions: it's turned by `yaw` (0: its bow is to the right, more: towards us), and its bow is up by `tilt`. Gives { out, into }: from its own places to the scene's, and back (ways only, not places). */
function turned(yaw, tilt = 0) {
  const [c, s, ct, st] = [Math.cos(yaw), Math.sin(yaw), Math.cos(tilt), Math.sin(tilt)];
  // its bow, its top and its far side, as the scene has them
  const [bow, up, far] = [
    [c * ct, st, -s * ct],
    [-c * st, ct, s * st],
    [s, 0, c],
  ];
  return {
    /** From its own way to the scene's. */
    out: ([x, y, z]) => [0, 1, 2].map((k) => bow[k] * x + up[k] * y + far[k] * z),
    /** And back. */
    into: (p) => [dot(p, bow), dot(p, up), dot(p, far)],
  };
}

/**
 * Paint a round body: f(x, y, z) says how far a point is from its surface at least (under 0: inside it). Its own places are
 * measured from `at`, `frame` is how it's turned (see `turned`), and nothing of it is further than `reach` from there.
 * look(p, n, i, j, z) gives its colours: p the place on it, n the way the surface faces there, in its own directions.
 */
function carve(s, v, { at, frame, reach }, what, f, look) {
  if (at[2] - reach < 0.5) return;
  // (the dots it can be on: round its middle, as far as its nearest side would reach)
  const [cx, cy, q] = [v.sx(at[0], at[2]), v.sy(at[1], at[2]), (reach * v.far) / (at[2] - reach)];
  const from = frame.into(less([v.eye.x, v.eye.y, 0], at));
  const tiny = 0.25 / (v.far / at[2]); // a quarter of a dot
  for (let j = Math.max(0, Math.floor(cy - q)); j <= Math.min(s.h - 1, cy + q); j++)
    for (let i = Math.max(0, Math.floor(cx - q)); i <= Math.min(s.w - 1, cx + q); i++) {
      const ray = [(i + 0.5 - v.mid) / v.far, (v.line - j - 0.5) / v.far, 1];
      const long = Math.hypot(...ray);
      const way = frame.into(ray).map((c) => c / long);
      // (from where the line of sight comes near it to where it has passed it)
      const mid = -dot(from, way);
      const miss = dot(from, from) - mid * mid;
      if (miss > reach * reach) continue;
      const half = Math.sqrt(reach * reach - miss);
      let t = mid - half;
      let hit = false;
      for (let n = 0; n < 60 && t < mid + half; n++) {
        const d = f(from[0] + way[0] * t, from[1] + way[1] * t, from[2] + way[2] * t);
        if (d < tiny) {
          hit = true;
          break;
        }
        t += Math.max(d, tiny);
      }
      if (!hit) continue;
      const z = t / long;
      if (z > s.at(i, j)) continue;
      const p = [0, 1, 2].map((k) => from[k] + way[k] * t);
      const e = tiny;
      const n = unit([
        f(p[0] + e, p[1], p[2]) - f(p[0] - e, p[1], p[2]),
        f(p[0], p[1] + e, p[2]) - f(p[0], p[1] - e, p[2]),
        f(p[0], p[1], p[2] + e) - f(p[0], p[1], p[2] - e),
      ]);
      const c = look(p, n, i, j, z);
      if (c) s.put(i, j, z, what, ...(Array.isArray(c[0]) ? c : [c]));
    }
}

/** About how far a point is from an egg with its middle at 0, `a` long (half), `b` high and `c` wide. */
function egg(x, y, z, a, b, c) {
  const near = Math.hypot(x / a, y / b, z / c);
  if (near < 1e-6) return -Math.min(a, b, c);
  return (near * (near - 1)) / Math.hypot(x / (a * a), y / (b * b), z / (c * c));
}

/** Paint a cord from a to b ([x, y, z] each), hanging `sag` metres lower between them. thick: in metres (one dot at least). */
function cord(s, v, a, b, what, colour, { sag = 0, thick = 0 } = {}) {
  const [p, q] = [a, b].map(([x, y, z]) => [v.sx(x, z), v.sy(y, z)]);
  const many = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) * (sag ? 1.6 : 1.2)) + 1;
  for (let n = 0; n <= many; n++) {
    const t = n / many;
    const z = a[2] + (b[2] - a[2]) * t;
    const y = a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t);
    const [i, j] = [v.sx(a[0] + (b[0] - a[0]) * t, z), v.sy(y, z)];
    const wide = Math.max(1, Math.round((thick * v.far) / z));
    for (let m = 0; m < wide; m++)
      s.put(Math.floor(i - wide / 2 + m + 0.5), Math.floor(j), z - 0.02, what, ...(Array.isArray(colour[0]) ? colour : [colour])); // prettier-ignore
  }
}

/** Lay a soft round light over a picture (see `picture`): its middle at (x, y), q dots across (half), a: how strong it is there. */
function halo(pic, x, y, q, colour, a, z = 0) {
  for (let j = Math.max(0, Math.floor(y - q)); j <= Math.min(pic.h - 1, y + q); j++)
    for (let i = Math.max(0, Math.floor(x - q)); i <= Math.min(pic.w - 1, x + q); i++) {
      const d = 1 - Math.hypot(i + 0.5 - x, j + 0.5 - y) / q;
      if (d <= 0) continue;
      const s = Math.floor(clamp(d * d * a) * 7 + grain(i, j) * 0.8) / 7;
      if (s) pic.put(i, j, z, colour, s);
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

const TAU = Math.PI * 2;

const SINES = Float32Array.from({ length: 4096 }, (_, n) => Math.sin((n / 4096) * TAU));

/** The sine of x full turns. (Out of a table: the folds take tens of thousands of them for a picture.) */
const wave = (x) => SINES[((x + 64) * 4096) & 4095];

/** A list of colours as whole numbers, as they stand in a picture. */
function inked(list) {
  return Uint32Array.from(list, ([r, g, b]) => (255 << 24) | (b << 16) | (g << 8) | r);
}

const INKS = Object.fromEntries(Object.entries(DYES).map(([dye, list]) => [dye, inked(list)]));

const ZARI = inked(DYES.saffron.slice(1));

const STEP = 3;

const SKYLIGHT = [-0.38, 0.72, -0.58];

/**
 * A length of silk (see sheetsIn) in a view v, made ready to be drawn. way: which way the sun is (see sunWay there); light: how much of it gets to
 * the back of the silk, { x, y, w, h, sun, sky }: for the dots of a box of the picture (its corner x, y), how much of the sun itself, and of the sky.
 * Gives { sheet, light, draw }.
 */
function lengthOfSilk(v, sheet, way, light) {
  const { w, h, far, line, mid, eye } = v;
  const { x: middle, z: off, wide, top, hem, folds, seed, smooth = 1 } = sheet;
  const one = far / off;
  const long = top - hem; // metres
  const [tw, th] = [Math.max(6, Math.round(wide * one)), Math.max(6, Math.round(long * one))]; // and in dots
  const ink = INKS[sheet.dye];
  const r = dice(seed * 7919);
  const own = Array.from({ length: 12 }, r);
  const lean = clamp((way[0] * off + eye.x - middle) * 0.34, -0.55, 0.55); // (to which side the sun is)
  const near = Math.hypot(...way, 1);
  const [sunX, sunY, sunZ] = [way[0] / near, way[1] / near, 1 / near];
  const [skyX, skyY, skyZ] = SKYLIGHT;

  // ---- its folds: how far each of its dots stands out, with one more on every side
  const W = tw + 2;
  const rows = Math.ceil(th / STEP) + 2;
  const deep = new Float32Array(W * (rows + 1));
  const hidden = Math.max(0, Math.floor(-v.sy(top, off) / STEP)); // (how many of its rows are over the window's top while it hangs)
  /** Work them out for a moment (in full rounds of the wind), from the row `from` down. */
  function fold(moment, from) {
    const cell = tw / folds;
    const turn = wave(moment) * 0.03;
    for (let j = from; j <= rows; j++) {
      const s = ((j - 1) * STEP) / th;
      const down = clamp(s);
      const grow = (0.3 + 0.7 * down ** 0.55) * cell * 0.15 * smooth;
      // (how far they lean aside at this height)
      const aside = (0.3 * wave(0.62 * s - moment + own[0]) + 0.17 * wave(1.35 * s + moment + own[1])) * down ** 0.8 + 0.25 * wave(s * 0.33 + own[2]); // prettier-ignore
      const fine = 0.7 * wave(0.9 * s - moment + own[3]) * s + own[4] + 0.35 * wave(s * 0.8 + own[7]) + turn;
      const second = 0.18 + s * 0.27;
      const a = own[5] + s * 0.22;
      const b = s * 0.48 + own[9];
      for (let i = 0, k = j * W; i < W; i++, k++) {
        const u = (i - 1) / tw;
        const p = u * folds + aside + 0.25 * wave(u * 1.43 + a);
        const small = wave(u * folds * 2.37 + fine) * (0.5 + 0.5 * wave(u * 1.1 + b));
        deep[k] = grow * (wave(p) + 0.32 * wave(2 * p + second) + 0.12 * wave(3 * p + own[6]) + 0.24 * small); // prettier-ignore
      }
    }
  }

  // ---- its net: where each point is on the picture and how far off, and how the light falls there. It's fine while the silk flies, and coarse while it hangs
  const FINE = [12, Math.round(clamp(th / 7, 12, 36))];
  const COARSE = [5, Math.ceil(FINE[1] / 3)];
  const many = (FINE[0] + 1) * (FINE[1] + 1);
  const [X, Y, Z, I, J, FACES, TILTS, SHINES, SLIDES] = Array.from({ length: 9 }, () => new Float32Array(many)); // prettier-ignore
  /**
   * Put it up for a moment, `across` by `down` meshes. up: how far a gust has blown it up (0: it hangs, to 1), beat: how far that's gone on, in seconds; tug: how far
   * somebody pulls a corner of it aside, in metres (under 0: its left one, to the left).
   */
  function spread(across, down, moment, up, beat, tug) {
    const ds = 1 / down;
    for (let a = 0; a <= across; a++) {
      const u = a / across;
      let x = middle + (u - 0.5) * wide;
      let y = top;
      let z = off;
      for (let b = 0, k = a; b <= down; b++, k += across + 1) {
        const s = b * ds;
        // (its edges swing a little)
        const swing = 0.035 * wide * s ** 1.2;
        X[k] = x + swing * ((u - 0.5) * 2 * wave(0.7 * s - moment + seed * 0.37) + 0.7 * wave(0.4 * s - moment + own[8])); // prettier-ignore
        Y[k] = y;
        Z[k] = z;
        if (tug) {
          const held = (tug < 0 ? 1 - u : u) ** 3 * s ** 4;
          X[k] += tug * held;
          Y[k] += Math.abs(tug) * held * 0.35;
        }
        // it goes on from there: down, or away from us, in waves that run to its end
        const m = s + ds / 2;
        const ripple = wave(1.3 * m - beat * 1.75 + seed * 0.17 + (u - 0.5) * 0.4);
        const turned = up * (0.55 + 0.9 * m ** 0.7 + 0.56 * m ** 0.8 * ripple);
        const out = ds * long * Math.sin(turned);
        y -= ds * long * Math.cos(turned);
        z += out;
        x += out * 0.13 * wave(0.8 * m - beat * 1.2 + seed * 0.3);
      }
    }
    for (let b = 0, k = 0; b <= down; b++)
      for (let a = 0; a <= across; a++, k++) {
        // the way across it there, and the way down it
        const l = a ? k - 1 : k;
        const q = a < across ? k + 1 : k;
        const o = b ? k - across - 1 : k;
        const d = b < down ? k + across + 1 : k;
        let tx = X[q] - X[l];
        let ty = Y[q] - Y[l];
        let tz = Z[q] - Z[l];
        let size = 1 / Math.sqrt(tx * tx + ty * ty + tz * tz);
        tx *= size;
        ty *= size;
        tz *= size;
        let sx = X[d] - X[o];
        let sy = Y[d] - Y[o];
        let sz = Z[d] - Z[o];
        size = 1 / Math.sqrt(sx * sx + sy * sy + sz * sz);
        sx *= size;
        sy *= size;
        sz *= size;
        // and the way it faces: on the side that we see
        const nx = ty * sz - tz * sy;
        const ny = tz * sx - tx * sz;
        const nz = tx * sy - ty * sx;
        const ours = nx * (eye.x - X[k]) + ny * (eye.y - Y[k]) - nz * Z[k] < 0 ? -1 : 1;
        FACES[k] = ours * (nx * sunX + ny * sunY + nz * sunZ);
        TILTS[k] = sx * sunX + sy * sunY + sz * sunZ;
        SHINES[k] = ours * (nx * skyX + ny * skyY + nz * skyZ);
        SLIDES[k] = sx * skyX + sy * skyY + sz * skyZ;
        I[k] = mid + ((X[k] - eye.x) * far) / Z[k];
        J[k] = line + ((eye.y - Y[k]) * far) / Z[k];
      }
  }

  const last = (rows - 1) * W + 1; // (where its last row of folds begins)
  const narrow = one > 40 ? 6 : 4; // how many dots from its end its border is
  /**
   * Draw one half of a mesh: the triangle between the net's points k0, k1 and k2, whose places in the silk are u (across it) and s (down it). all: the picture's dots
   * as whole numbers; walls: how far off what stands at each of them is; blown: how much of it is blown up, and not lit as it is when it hangs (0 to 1);
   * border: how many dots from its end its border is.
   */
  function patch(all, walls, blown, border, k0, k1, k2, u0, s0, u1, s1, u2, s2) {
    const x0 = I[k0];
    const y0 = J[k0];
    const x1 = I[k1] - x0;
    const y1 = J[k1] - y0;
    const x2 = I[k2] - x0;
    const y2 = J[k2] - y0;
    const area = x1 * y2 - x2 * y1;
    if (!(area > 1e-4 || area < -1e-4)) return;
    const j0 = Math.max(0, Math.ceil(y0 + Math.min(0, y1, y2) - 0.5));
    const j1 = Math.min(h - 1, Math.floor(y0 + Math.max(0, y1, y2) - 0.5));
    if (j1 < j0) return;
    // how much nearer a dot to the right, and one down, is to k1 (f) and to k2 (g)
    const fx = y2 / area;
    const gx = -y1 / area;
    const fy = -x2 / area;
    const gy = x1 / area;
    const ex = -fx - gx;
    // every value at the corner of the picture, and how much it goes up by from a dot to the next
    const f00 = (0.5 - x0) * fx + (0.5 - y0) * fy;
    const g00 = (0.5 - x0) * gx + (0.5 - y0) * gy;
    const [du1, du2, ds1, ds2] = [u1 - u0, u2 - u0, s1 - s0, s2 - s0];
    const a0 = FACES[k0];
    const a1 = FACES[k1] - a0;
    const a2 = FACES[k2] - a0;
    const b0 = TILTS[k0];
    const b1 = TILTS[k1] - b0;
    const b2 = TILTS[k2] - b0;
    const c0 = SHINES[k0];
    const c1 = SHINES[k1] - c0;
    const c2 = SHINES[k2] - c0;
    const d0 = SLIDES[k0];
    const d1 = SLIDES[k1] - d0;
    const d2 = SLIDES[k2] - d0;
    const z0 = Z[k0];
    const z1 = Z[k1] - z0;
    const z2 = Z[k2] - z0;
    const { x: lightX, y: lightY, w: lightW, h: lightH, sun, sky } = light;
    for (let j = j0; j <= j1; j++) {
      // where this row goes into it, and out of it
      const f0 = f00 + j * fy;
      const g0 = g00 + j * gy;
      const e0 = 1 - f0 - g0;
      let from = 0;
      let to = w - 1;
      if (fx > 0) from = Math.max(from, -f0 / fx);
      else if (fx < 0) to = Math.min(to, -f0 / fx);
      else if (f0 < 0) continue;
      if (gx > 0) from = Math.max(from, -g0 / gx);
      else if (gx < 0) to = Math.min(to, -g0 / gx);
      else if (g0 < 0) continue;
      if (ex > 0) from = Math.max(from, -e0 / ex);
      else if (ex < 0) to = Math.min(to, -e0 / ex);
      else if (e0 < 0) continue;
      const i0 = Math.ceil(from - 1e-5);
      const i1 = Math.floor(to + 1e-5);
      let n = j * w + i0;
      const q = j - lightY;
      const lit = (q < 0 ? 0 : q >= lightH ? lightH - 1 : q) * lightW;
      for (let i = i0; i <= i1; i++, n++) {
        const f = f0 + i * fx;
        const g = g0 + i * gx;
        if (walls[n] < z0 + f * z1 + g * z2) continue; // (something's in front of it)
        const s = s0 + f * ds1 + g * ds2;
        let a = ((u0 + f * du1 + g * du2) * tw) | 0;
        a = a < 0 ? 0 : a >= tw ? tw - 1 : a;
        // (where it ends: lower where a fold comes towards us)
        const left = (1 - s) * th - 2 + deep[last + a] * 0.5;
        if (left < 0) continue;
        const dither = grain(i, j);
        const fallen = s * th;
        let b = (fallen / STEP + dither) | 0;
        b = b < 0 ? 0 : b > rows - 2 ? rows - 2 : b;
        // how its folds lean there, and how they bend
        const k = (b + 1) * W + a + 1;
        const before = deep[k - 1];
        const after = deep[k + 1];
        const slant = (after - before) * 0.5;
        const drop = (deep[k + W] - deep[k - W]) * (0.5 / STEP);
        const bend = after + before - 2 * deep[k];
        const steep = 1 / Math.sqrt(1 + slant * slant + drop * drop);
        // what comes through it: the light on its back is seen through a fold, so a bit aside
        let through = (a0 + f * a1 + g * a2 + slant * lean + drop * (b0 + f * b1 + g * b2)) * steep;
        if (through < 0) through = -through;
        through *= Math.sqrt(through);
        let p = i - lightX + ((slant * 2.5 + (dither - 0.5) * 1.6) | 0);
        p = lit + (p < 0 ? 0 : p >= lightW ? lightW - 1 : p);
        const behind = sun[p] * 0.0014 + sky[p] * 0.00165;
        // and its sheen on our side
        let shine = (c0 + f * c1 + g * c2 - slant * 0.38 + drop * (d0 + f * d1 + g * d2)) * steep;
        shine = shine > 0 ? shine * shine * shine : 0;
        let lightness = 0.05 + through * (behind + (0.62 - behind) * blown) + shine * shine * 0.3;
        lightness += bend > 0 ? (bend > 0.09 ? 0.1 : bend * 1.1) : bend < -0.1 ? -0.13 : bend * 1.3;
        if (a < 1 || a > tw - 2) lightness += 0.14; // (the light shines along its edges)
        if (fallen < 4) lightness += fallen < 2 ? 0.16 : -0.14; // (it's laid over its pole)
        const c = lightness * 10 + (dither - 0.5) * 0.85 + 0.5;
        const shade = c < 0 ? 0 : c > 10 ? 10 : c | 0;
        // its border: a broad line of gold thread, and a thin one over it
        const gold = left > border - 3 && (left < border || (left > border + 1.5 && left < border + 2.6));
        all[n] = gold ? ZARI[shade > 8 ? 9 : shade + 1] : ink[shade];
      }
    }
  }

  return {
    sheet,
    light,
    /**
     * Draw it on a picture: all: its dots as whole numbers; walls: how far off what stands at each of them is. moment: how far the wind has gone (in full rounds), up:
     * how far a gust has blown the silk up (0 to 1), and beat: for how many seconds. tug: see `spread`.
     */
    draw(all, walls, moment, up, beat, tug = 0) {
      const flies = up > 0.1;
      const [across, down] = flies ? FINE : COARSE;
      fold(moment, flies ? 0 : hidden);
      spread(across, down, moment, up, beat, tug);
      const blown = Math.min(1, up * 1.6);
      const border = narrow * (1 + blown); // (it's seen from so low then that it would be lost)
      // (from its far end, so that a wave hides what's behind it)
      for (let b = down - 1; b >= 0; b--)
        for (let a = 0; a < across; a++) {
          const k = b * (across + 1) + a;
          const m = k + across + 1;
          const [u0, u1, s0, s1] = [a / across, (a + 1) / across, b / down, (b + 1) / down];
          patch(all, walls, blown, border, k, k + 1, m, u0, s0, u1, s0, u0, s1);
          patch(all, walls, blown, border, k + 1, m + 1, m, u1, s0, u1, s1, u0, s1);
        }
    },
  };
}

// each from dark to light, as they are with the low sun behind them
const HIDE = colours('#2f2048 #463460 #614e7c #82709c #a898ba #d2c6d8');

const INSIDE = colours('#5a3058 #86486e #b46a84 #dc94a0');

const CLOTH = colours('#8e1456 #c81f78 #f0489c #ff8cc0');

const THREAD = colours('#a8541e #e0902a #ffc23e #ffe58c');

const FLOWER = colours('#b8431c #ec7a18 #ffa726 #ffd050 #ffee9c');

const FLEECE = colours('#6c4a72 #a07c98 #d0b0b8 #f2dcd2 #fff6e8');

const PATCH = colours('#4a2340 #743a48 #a25c52 #cc8660 #eab27e');

const HORN = colours('#4c3048 #80605e #b89a82');

const GREEN = colours('#1d4a3a #2c7a40 #54ac48 #94d85c #d0f08e');

const ROSE = colours('#a82a4e #e0526a #ff8a80');

const PINK = [255, 150, 190];

const SUN = [255, 214, 140];

const INK = {
  k: [30, 16, 40],
  w: [255, 255, 255],
  p: [240, 130, 160],
  r: [214, 60, 90],
  t: [250, 232, 220],
  y: [255, 206, 90],
  h: [70, 40, 66],
};

const LIGHT = { left: PINK, right: SUN, top: SUN, strong: 0.5 };

/** An animal's dots, `one` dots high. */
function made(parts, one, marks = []) {
  return beastDots(parts, one, { light: LIGHT, marks, sun: [0.16, 0.26], ink: [40, 14, 50] });
}

/** Two parts, on the left and on the right: part(-1) and part(1). */
function both(part) {
  return [part(-1), part(1)].flat();
}

// How it holds its trunk: the points that go through its middle.
const TRUNKS = {
  low: [[-0.34, 0.6], [-0.44, 0.44], [-0.52, 0.27], [-0.62, 0.2], [-0.69, 0.27]], // prettier-ignore
  out: [[-0.34, 0.6], [-0.48, 0.47], [-0.66, 0.42], [-0.8, 0.5], [-0.84, 0.63]], // prettier-ignore
  up: [[-0.34, 0.62], [-0.52, 0.56], [-0.72, 0.66], [-0.8, 0.88], [-0.74, 1.08]], // prettier-ignore
};

/** Points between two rows of them, t of the way. */
function halfway(a, b, t) {
  return a.map((p, n) => p.map((c, k) => c + (b[n][k] - c) * t));
}

/**
 * The young elephant, `one` dots high. trunk: how high it holds its trunk (0: low, 1: out, 2: up over its head), curl: how far the trunk's end is rolled in (-1 to 1), ear: how
 * far its ears are out (0 to 1), step: where it is in a stride (0 to 1; null: it stands), shut: are its eyes shut? glad: is its mouth open? tail: -1 to 1.
 */
const elephantStands = keeper((one, trunk, curl, ear, step, shut, glad, tail) => {
  const nose = trunk < 1 ? halfway(TRUNKS.low, TRUNKS.out, trunk) : halfway(TRUNKS.out, TRUNKS.up, trunk - 1); // prettier-ignore
  const [tip, before] = [nose[4], nose[3]];
  nose[4] = [tip[0] + curl * 0.06, tip[1] + curl * 0.02];
  nose[3] = [before[0] + curl * 0.02, before[1]];
  /** A leg at x, `at` of a stride after the first. far: one on its other side. */
  const leg = (x, at, far) => {
    const a = step == null ? 0 : (step + at) * Math.PI * 2;
    const swing = step == null ? 0 : Math.cos(a) * 0.055;
    const lift = step == null ? 0 : Math.max(0, Math.sin(a)) * 0.05;
    const dim = far ? 0.2 : 0;
    const z = far ? -1 : 0.5;
    return [
      ...limb([[x, 0.46], [x + swing * 0.5, 0.24], [x + swing, 0.08 + lift]], 0.115, 0.1, z, HIDE, { dim }), // prettier-ignore
      ball(x + swing - 0.005, 0.055 + lift, 0.115, 0.058, z + 0.05, HIDE, { dim }),
    ];
  };
  const bob = step == null ? 0 : Math.abs(Math.sin(step * Math.PI * 2)) * 0.012;
  const wide = 0.15 + ear * 0.06; // its ears, seen from in front
  return made(
    [
      ...limb([[0.66, 0.66], [0.75, 0.56], [0.75 + tail * 0.05, 0.4]], 0.028, 0.018, -0.5, HIDE), // prettier-ignore
      ball(0.755 + tail * 0.055, 0.37, 0.03, 0.045, -0.4, HIDE, { dim: 0.3 }),
      ...leg(0.13, 0.5, true),
      ...leg(0.43, 0, true),
      ball(0.24, 0.57 + bob, 0.38, 0.27, 0, HIDE),
      ball(0.46, 0.57 + bob, 0.25, 0.265, 0.05, HIDE),
      ball(0.0, 0.57 + bob, 0.24, 0.26, 0.05, HIDE),
      ...leg(-0.03, 0, false),
      ...leg(0.53, 0.5, false),
      // the cloth on its back, with a golden edge, and a flower in its middle
      ball(0.27, 0.665 + bob, 0.235, 0.215, 0.62, THREAD, { flat: 0.4 }),
      ball(0.27, 0.68 + bob, 0.21, 0.205, 0.68, CLOTH, { flat: 0.3 }),
      ball(0.27, 0.66 + bob, 0.06, 0.06, 0.95, THREAD, { flat: 0.6, edge: false }),
      // a string of marigolds round its neck
      ...Array.from({ length: 9 }, (_, n) => {
        const a = (n / 8) * Math.PI;
        return ball(-0.27 - Math.cos(a) * 0.26, 0.56 - Math.sin(a) * 0.17 + bob, 0.044, 0.044, 1.1, n % 2 ? FLOWER : THREAD); // prettier-ignore
      }),
      // its ears, its head, and its cheeks
      ...both((s) => ball(-0.28 + s * (0.2 + wide * 0.72), 0.77 + bob - ear * 0.01, wide, 0.215, 0.9, HIDE, { flat: 0.3, dim: 0.06 })), // prettier-ignore
      ...both((s) => ball(-0.28 + s * (0.2 + wide * 0.72), 0.77 + bob - ear * 0.01, wide * 0.68, 0.15, 1.1, INSIDE, { flat: 0.5, edge: false })), // prettier-ignore
      ball(-0.28, 0.78 + bob, 0.225, 0.215, 1.4, HIDE),
      ...both((s) => ball(-0.28 + s * 0.075, 0.9 + bob, 0.13, 0.1, 1.42, HIDE)),
      ball(-0.3, 0.64 + bob, 0.165, 0.13, 1.45, HIDE),
      ...(glad ? [ball(-0.24, 0.53 + bob, 0.085, 0.062, 1.62, INSIDE, { flat: 0.8, dim: 0.3, edge: false }), ball(-0.24, 0.505 + bob, 0.055, 0.03, 1.7, ROSE, { flat: 0.8, edge: false })] : []), // prettier-ignore
      // (the painted patch on its forehead)
      point([[-0.35, 0.945 + bob], [-0.21, 0.945 + bob], [-0.28, 0.8 + bob]], 1.78, THREAD, { edge: false }), // prettier-ignore
      point([[-0.325, 0.935 + bob], [-0.235, 0.935 + bob], [-0.28, 0.84 + bob]], 1.8, CLOTH, { edge: false }), // prettier-ignore
      ...limb(nose.map(([x, y]) => [x, y + bob]), 0.088, 0.046, 1.85, HIDE, {}), // prettier-ignore
    ],
    one,
    [
      // (its eyes)
      ...both((s) => ({
        x: -0.28 + s * 0.135,
        y: 0.765 + bob,
        rows: shut ? (glad ? ['.kk.', 'k..k'] : ['k..k', '.kk.']) : ['.kk', 'wkk', 'kkk'],
        small: shut ? ['kk'] : ['wk', 'kk'],
        from: 36,
        ink: INK,
      })),
      ...both((s) => ({ x: -0.28 + s * 0.2, y: 0.675 + bob, rows: ['pp'], small: ['p'], from: 36, ink: INK })), // prettier-ignore
      // (its toenails)
      ...[-0.03, 0.53].flatMap((x) => (step == null && one > 30 ? [-0.065, 0, 0.055].map((a) => ({ x: x + a - 0.01, y: 0.025, rows: ['t'], ink: INK })) : [])), // prettier-ignore
    ]
  );
});

// How it holds its trunk when its head is seen from the side.
const SIDEWAYS = {
  low: [[-0.44, 0.7], [-0.57, 0.56], [-0.64, 0.38], [-0.68, 0.24], [-0.8, 0.22]], // prettier-ignore
  out: [[-0.44, 0.72], [-0.62, 0.62], [-0.8, 0.6], [-0.94, 0.7], [-0.93, 0.87]], // prettier-ignore
  up: [[-0.44, 0.76], [-0.64, 0.74], [-0.8, 0.88], [-0.83, 1.1], [-0.68, 1.22]], // prettier-ignore
};

/**
 * The young elephant as a shadow, `one` dots high: with its head from the side, as that's how anybody can tell what it is. (Its colours don't matter.) The rest: as for
 * elephantStands.
 */
const elephantShade = keeper((one, trunk, curl, ear, step, tail) => {
  const nose = trunk < 1 ? halfway(SIDEWAYS.low, SIDEWAYS.out, trunk) : halfway(SIDEWAYS.out, SIDEWAYS.up, trunk - 1); // prettier-ignore
  nose[4] = [nose[4][0] + curl * 0.07, nose[4][1] + curl * 0.03];
  return made(
    [
      ...limb([[0.66, 0.66], [0.79, 0.58], [0.84 + tail * 0.05, 0.38]], 0.03, 0.022, 0, HIDE), // prettier-ignore
      ball(0.84 + tail * 0.06, 0.36, 0.04, 0.055, 0, HIDE),
      ball(0.24, 0.57, 0.38, 0.27, 0, HIDE),
      ball(0.46, 0.57, 0.25, 0.265, 0, HIDE),
      ball(0.0, 0.57, 0.24, 0.26, 0, HIDE),
      // its legs, in a stride
      ...[[-0.03, 0], [0.13, 0.5], [0.43, 0], [0.53, 0.5]].flatMap(([x, at]) => limb([[x, 0.46], [x + (step == null ? 0 : Math.cos((step + at) * 6.283) * 0.055), 0.06]], 0.11, 0.1, 0, HIDE)), // prettier-ignore
      // its head: a high forehead, a jaw, and an ear that stands off when it flaps
      ball(-0.27, 0.8, 0.2, 0.2, 0, HIDE),
      ball(-0.35, 0.87, 0.14, 0.13, 0, HIDE),
      ball(-0.33, 0.64, 0.13, 0.12, 0, HIDE),
      ball(-0.08 + ear * 0.03, 0.78 + ear * 0.09, 0.13 + ear * 0.05, 0.2, 0, HIDE, { turn: -0.04 - ear * 0.05 }), // prettier-ignore
      ...limb(nose, 0.095, 0.045, 0, HIDE), // prettier-ignore
    ],
    one
  );
});

/**
 * The goat, a kid, `one` dots high. tug: how hard it pulls at something (0 to 1; it leans back), chew: 0 or 1, ear: 0 or 1, up: how far it has lifted its head (0 to 1),
 * open: is its mouth open? shut: are its eyes?
 */
const goatNibbles = keeper((one, tug, chew, ear, up, open, shut) => {
  const [lx, ly] = [tug * 0.07, -tug * 0.02];
  const [hx, hy] = [-0.33 + lx + up * 0.03, 0.66 + ly + up * 0.1];
  const gape = open ? 0.045 : 0;
  /** A leg from a hip at x. far: one on its other side. */
  const leg = (x, far, lean) => {
    const dim = far ? 0.18 : 0;
    const z = far ? -1 : 0.4;
    return [
      ...limb([[x + lx * 0.8, 0.36], [x + lean * 0.5, 0.2], [x + lean, 0.05]], 0.068, 0.042, z, FLEECE, { dim }), // prettier-ignore
      ball(x + lean - 0.008, 0.028, 0.05, 0.03, z + 0.05, HORN, { dim: 0.2 }),
    ];
  };
  return made(
    [
      ball(0.48 + lx, 0.6 + ly + (chew ? 0.01 : 0), 0.05, 0.08, 0.3, FLEECE, { turn: -0.06 }),
      ...leg(0.0, true, -0.04 - tug * 0.05),
      ...leg(0.3, true, 0.02 - tug * 0.06),
      ball(0.15 + lx, 0.45 + ly, 0.3, 0.19, 0, FLEECE),
      ball(0.32 + lx, 0.47 + ly, 0.18, 0.185, 0.05, FLEECE),
      ball(0.35 + lx, 0.52 + ly, 0.13, 0.12, 0.25, PATCH, { flat: 0.3 }),
      ball(0.12 + lx, 0.56 + ly, 0.09, 0.065, 0.32, PATCH, { flat: 0.3 }),
      ball(-0.07 + lx, 0.48 + ly, 0.17, 0.19, 0.05, FLEECE),
      ...leg(-0.1, false, -0.05 - tug * 0.05),
      ...leg(0.4, false, 0.02 - tug * 0.06),
      ...limb([[-0.1 + lx, 0.52 + ly], [(-0.2 + hx) / 2 + lx * 0.5, (0.58 + hy) / 2], [hx + 0.05, hy - 0.02]], 0.145, 0.13, 0.3, PATCH), // prettier-ignore
      // its horns, and ears that hang
      ...both((s) => limb([[hx + 0.02 + s * 0.065, hy + 0.15], [hx + 0.05 + s * 0.09, hy + 0.24], [hx + 0.12 + s * 0.095, hy + 0.29]], 0.038, 0.018, 1.3, HORN)), // prettier-ignore
      ...both((s) => limb([[hx + 0.02 + s * 0.16, hy + 0.09], [hx + 0.03 + s * (0.25 + ear * 0.03), hy + 0.02 + ear * 0.05], [hx + 0.03 + s * (0.235 + ear * 0.07), hy - 0.16 + ear * 0.08]], 0.045, 0.056, 1.2, PATCH)), // prettier-ignore
      ball(hx, hy + 0.03, 0.18, 0.165, 1, PATCH),
      ball(hx - 0.03, hy - 0.02, 0.1, 0.16, 1.25, FLEECE, { flat: 0.3 }), // (the white down its face)
      ball(hx - 0.05, hy - 0.105 - (open ? 0 : chew * 0.01), 0.112, 0.088, 1.4, FLEECE),
      ...(open ? [ball(hx - 0.045, hy - 0.185, 0.066, 0.05, 1.45, INSIDE, { flat: 0.8, dim: 0.2, edge: false })] : []), // prettier-ignore
      point([[hx - 0.07, hy - 0.17 - gape], [hx + 0.015, hy - 0.17 - gape], [hx - 0.02, hy - 0.27 - gape]], 1.3, FLEECE), // prettier-ignore
    ],
    one,
    [
      ...both((s) => ({ x: hx - 0.012 + s * 0.105, y: hy + 0.045, rows: shut ? ['k.k', '.k.'] : ['wk', 'kk'], small: shut ? ['kk'] : ['k', 'k'], from: 24, ink: INK })), // prettier-ignore
      { x: hx - 0.055, y: hy - 0.08, rows: ['p.p'], small: ['p'], from: 24, ink: INK },
      { x: hx - 0.055, y: hy - 0.13, rows: open ? ['k'] : ['kkk'], small: ['k'], from: 24, ink: INK },
    ]
  );
});

/** Where its mouth is, in heights of its own: [x, y]. */
const GOAT_BITES = [-0.4, 0.54];

/** Where the end of the young elephant's trunk is when it holds it up: [x, y]. */
const TRUNK_ENDS = [-0.72, 1.1];

/** A parakeet on its perch, `one` dots high (without its tail, which hangs down behind). nod: how far it bows (0 to 1), turn: does it look back? shut: is its eye shut? */
const parakeetSits = keeper((one, nod, turn, shut) => {
  const way = turn ? -1 : 1;
  const [hx, hy] = [-0.06 - nod * 0.12 + (turn ? 0.06 : 0), 0.76 - nod * 0.14];
  return made(
    [
      ...limb([[0.1, 0.24], [0.2, -0.2], [0.27, -0.66]], 0.1, 0.035, -0.4, GREEN, { dim: 0.1 }), // prettier-ignore
      ball(0.03, 0.36, 0.2, 0.33, 0, GREEN, { turn: -0.03 }),
      ball(0.13, 0.32, 0.13, 0.28, 0.3, GREEN, { turn: -0.05, dim: 0.14 }), // (its wing)
      ball(hx, hy, 0.2, 0.19, 0.6, GREEN),
      ball(hx, hy - 0.15, 0.19, 0.045, 0.85, ROSE, { edge: false, flat: 0.5 }),
      point([[hx - way * 0.15, hy + 0.06], [hx - way * 0.34, hy - 0.05], [hx - way * 0.15, hy - 0.1]], 1, ROSE), // prettier-ignore
    ],
    one,
    [
      {
        x: hx - way * 0.07,
        y: hy + 0.04,
        rows: shut ? ['kk'] : ['wk', 'kk'],
        small: ['k'],
        from: 14,
        ink: INK,
      },
    ]
  );
});

/** One in flight, `one` dots as it would be high if it sat. flap: -1 (its wings are down) to 1 (up). */
const parakeetFlies = keeper((one, flap) =>
  made(
    [
      ...limb([[0.3, 0.02], [0.62, 0.06], [0.98, 0.04]], 0.09, 0.03, -0.3, GREEN, { dim: 0.1 }), // prettier-ignore
      ...limb([[0.04, 0.05], [0.1, 0.05 + flap * 0.28], [0.22, 0.05 + flap * 0.52]], 0.12, 0.05, -0.6, GREEN, { dim: 0.22 }), // prettier-ignore
      ball(0.06, 0, 0.32, 0.15, 0, GREEN),
      ball(-0.28, 0.06, 0.17, 0.15, 0.3, GREEN),
      point([[-0.4, 0.12], [-0.58, 0.02], [-0.4, -0.03]], 0.4, ROSE), // prettier-ignore
      ...limb([[-0.02, 0.05], [0.02, 0.05 + flap * 0.34], [0.16, 0.06 + flap * 0.62]], 0.15, 0.06, 0.6, GREEN), // prettier-ignore
    ],
    one,
    [{ x: -0.32, y: 0.09, rows: ['k'], ink: INK }]
  )
);

// ---------------- what there is to show ----------------

/** A picture w by h dots with nothing on it: what's put on it is all that's seen. (Like `picture`, and clear() wipes it.) all: its dots as whole numbers. */
function onNothing(w, h) {
  const paper = new ImageData(w, h);
  const { data } = paper;
  return {
    w,
    h,
    all: new Uint32Array(data.buffer),
    /** Paint a dot (z isn't used here: what's painted last is in front). */
    put(i, j, z, colour, a = 1) {
      if (i < 0 || j < 0 || i >= w || j >= h || a <= 0) return;
      const k = (j * w + i) * 4;
      const there = data[k + 3];
      for (let n = 0; n < 3; n++)
        data[k + n] = there ? data[k + n] + (colour[n] - data[k + n]) * a : colour[n];
      data[k + 3] = Math.max(there, a * 255);
    },
    /** Wipe it. */
    clear: () => data.fill(0),
    /** Put it on the canvas. */
    show: (ctx) => ctx.putImageData(paper, 0, 0),
  };
}
const YARD = { w: 448, far: 266, mid: 224, eye: { x: 0 } }; // (the whole yard in a wide window: things are where they are in that)
/**
 * For SHOWS: the scene as it is in a wide window, seen up close. at: the place that's in the middle ([x, y, z], metres); tall: how many metres of it fit in the height; x: where
 * we stand, metres to the right; bare: is it without the silk?
 */
function close([x, y, z], tall, { x: from = 0, bare = false } = {}) {
  /** How it's looked at. */
  const aim = (w, h) => {
    const one = h / tall; // dots to a metre there
    return {
      far: one * z,
      line: Math.round(h / 2 - (1.6 - y) * one),
      mid: w / 2 - (x - from) * one,
      eye: { x: from, y: 1.6 },
      wide: true,
      whole: YARD,
      bare,
    };
  };
  return {
    /** Its pictures. */
    paint: (w, h) => silkPictures(w, h, aim(w, h)),
    /** Plays it. */
    play: (w, h, pics) => silkPlay(w, h, pics, aim(w, h)),
  };
}
const SHOWS = {
  scene: { paint: silkPictures, play: silkPlay },
  silk: close([-1.7, 2.45, 5.6], 3.5),
  shadows: close([3.5, 1.45, 5.6], 2.9),
  gate: close([0.7, 3.3, 14], 6.6, { bare: true }),
  goat: close([2.62, 0.42, 3.73], 1.05, { x: 1.6 }),
  vat: close([-2.78, 0.78, 5.2], 1.75, { x: -2.2, bare: true }),
  powder: close([-2.55, 0.32, 3.5], 1.05, { x: -2.5 }),
  marigolds: close([0.1, 3.98, 5.62], 1.3, { bare: true }),
  skeins: close([-2.9, 1.58, 6.9], 1, { bare: true }),
  channel: close([0.9, 0.28, 6], 2.1),
  elephant: {
    /** The table that its powder is made with. */
    paint: () => [{ w: 1, h: 1, dots: new Uint8ClampedArray(4), lumps: lumpy() }],
    /** It stands there; for its win it blows powder up over itself. */
    play(w, h, [{ lumps }]) {
      const pic = onNothing(w, h);
      const one = Math.round(h * 0.56);
      const [i, j] = [Math.round(w * 0.56), Math.round(h * 0.92)];
      const near = new Float32Array(w * h);
      const puffs = burst(
        seeded(51),
        36,
        i + TRUNK_ENDS[0] * one,
        j - TRUNK_ENDS[1] * one,
        1,
        2.9,
        h * 0.1,
        ['fuchsia', 'saffron', 'fuchsia', 'violet', 'rose'],
        1.2,
        1.5
      );
      let won = -1e9; // when its last win was
      /** Draw it for a moment. */
      return (ctx, t, win) => {
        pic.clear();
        if (win != null) won = t;
        const [trunk, curl, ear, , ...rest] = elephantAt(t, win, t - won, { way: 0, out: 0 }).how; // (it stays where it is)
        const on = win == null ? eased(clamp(1 - (t - won) / 9)) : clamp((win - 1.3) / 0.8);
        const it = dusted(elephantStands(one, trunk, curl, ear, null, ...rest), on, one, [-0.28, 0.75, 0.25]);
        putBeast(pic, it, i, j);
        if (win != null) {
          near.fill(-1e9);
          keepClear(pic.all, w, h, near, { dots: it, i, j });
          drawPuffs(pic.all, w, h, puffs, win, near, lumps);
        }
        pic.show(ctx);
      };
    },
  },
  walker: {
    /** It walks, and the pole goes by under it. */
    play(w, h) {
      const pic = onNothing(w, h);
      const one = h / 0.56; // dots to a metre
      const [foot, thick] = [Math.round(h * 0.8), Math.max(3, Math.round(one * 0.075))];
      let [last, passed] = [0, 0]; // (how long it has been walking: not while it's startled)
      /** Draw it for a moment. */
      return (ctx, t, win) => {
        const sits = win != null && win > 0.3 && win < 3.4;
        if (!sits && t > last && t - last < 1) passed += t - last;
        last = t;
        pic.clear();
        for (let i = 0; i < w; i++) {
          const on = (((i + passed * 0.3 * one) / (one * 0.5)) % 1) * one * 0.5; // (how far it is from the last joint of the bamboo)
          for (let b = on < 2 ? -1 : 0; b < thick + (on < 2 ? 1 : 0); b++)
            pic.put(
              i,
              foot + b,
              0,
              shade(BAMBOO, (on < 2 ? 0.66 : on < 3.2 ? 0.3 : 0.52) - (b / thick) * 0.34, i, b, 0.7)
            );
        }
        putBeast(
          pic,
          catLooks({ way: 1, step: (passed * 0.3) / 0.36 }, one, t, win),
          Math.round(w * 0.48),
          foot
        );
        pic.show(ctx);
      };
    },
  },
  parakeet: {
    /** It flies; for its win a bit faster, up and down. */
    play(w, h) {
      const pic = onNothing(w, h);
      const one = Math.round(h * 0.52);
      /** Draw it for a moment. */
      return (ctx, t, win) => {
        pic.clear();
        const flap = Math.round(Math.sin(t * (win == null ? 17 : 27)) * 1.4);
        const up =
          Math.sin(t * 2.1) * 0.03 +
          (win == null ? 0 : Math.sin(win * 6.3) * 0.13 * swell(win, 0, 0.5, 3.4, 3.9));
        putBeast(pic, parakeetFlies(one, flap), Math.round(w * 0.4), Math.round(h * (0.52 - up)));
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
  own(`<div class="silk-yard ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- showing them ----------------
// Every picture here is painted by the code above, a few hundred dots across at most, and shown
// big. That's done once, in a worker (a thread of its own, running this same file), so the page
// never waits for it. An element of this file's own, <silk-yard-view>, then plays it for as long as it's
// on a page: a dozen times a second it puts together the pictures that were painted, and draws
// smoke, sparks and the like dot by dot. It rests while it's out of sight.

/** The HTML for something in SHOWS, `w` x `h` px, each of its dots `dot` px big. */
function view(what, w, h, dot) {
  const [across, down] = [Math.ceil(w / dot), Math.ceil(h / dot)];
  return `<silk-yard-view data-shows="${what}" data-across="${across}" data-down="${down}" data-place="${fx(w)} ${fx(h)} ${dot}" style="left:${fx((w - across * dot) / 2)}px;width:${across * dot}px;height:${down * dot}px"></silk-yard-view>`;
}
/** One thing from the scene, `size` px across. */
const model = (what, size) => box(size, size, view(what, size, size, clamp(Math.round(size / 90), 2, 6)));
/** Something that fills a box of `w` x `h` px, painted about `rows` dots high (more where it's upright). */
const filling = (what, w, h, rows = LINES) =>
  box(w, h, view(what, w, h, clamp(Math.round(Math.min(h, w / 1.33) / rows), 2, 8)), 'silk-yard-cut');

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

if (typeof customElements !== 'undefined' && !customElements.get('silk-yard-view'))
  customElements.define(
    'silk-yard-view',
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
          this.classList.add('silk-yard-on');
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
export const paper = 'linear-gradient(#35124f, #a43a7c)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  {
    id: 'silk',
    name: { en: 'Silk in the wind', es: 'Seda al viento' },
    fills: true,
    draw: (w, h) => silkInTheWind(w, h),
    win,
  },
  { id: 'elephant', name: { en: 'Baby elephant', es: 'Elefantito' }, draw: (s) => elephant(s), win },
  {
    id: 'gate',
    name: { en: 'Gate at sunset', es: 'Puerta al atardecer' },
    fills: true,
    wide: true,
    draw: (w, h) => gate(w, h),
    win,
  },
  {
    id: 'shadows',
    name: { en: 'Shadow on the silk', es: 'Sombra en la seda' },
    fills: true,
    draw: (w, h) => shadows(w, h),
    win,
  },
  {
    id: 'goat',
    name: { en: 'Hungry goat', es: 'Cabrito hambriento' },
    fills: true,
    draw: (w, h) => goat(w, h),
    win,
  },
  {
    id: 'marigolds',
    name: { en: 'Parakeets and marigolds', es: 'Periquitos y caléndulas' },
    fills: true,
    wide: true,
    draw: (w, h) => marigolds(w, h),
    win,
  },
  { id: 'vat', name: { en: 'Dye vat', es: 'Tina de tinte' }, fills: true, draw: (w, h) => dyeVat(w, h), win },
  {
    id: 'powder',
    name: { en: 'Baskets of powder', es: 'Cestas de polvo de color' },
    fills: true,
    draw: (w, h) => powder(w, h),
    win,
  },
  {
    id: 'skeins',
    name: { en: 'Skeins of silk', es: 'Madejas de seda' },
    fills: true,
    wide: true,
    draw: (w, h) => yarn(w, h),
    win,
  },
  { id: 'walking', name: { en: 'Cat on a pole', es: 'Gato en una vara' }, draw: (s) => walkingCat(s), win },
  {
    id: 'channel',
    name: { en: 'Pink water', es: 'Agua rosa' },
    fills: true,
    draw: (w, h) => channel(w, h),
    win,
  },
  {
    id: 'parakeet',
    name: { en: 'Parakeet in flight', es: 'Periquito en vuelo' },
    draw: (s) => parakeet(s),
    win,
  },
];
