// The background of Sky Whales: a violet morning above the clouds, in pixel art. A whale and her calf swim through the air,
// little islands bob there with their windmill, their cottage and their waterfalls, the sea of clouds drifts by below, and
// two rabbits watch from the grass. Now and then the whale blows. The win: both of them dive into the clouds, and burst out
// again in a great leap, far bigger and close by, while the clouds heave and a flock of birds flies up.
//
// The pieces are painted once (js/sky-whales.js), and put together on one small canvas (js/pixel-stage.js), from far off to
// close by: what comes later goes over what's there.

import { seeded } from './bg-kit.js';
import { pixelStage, pixelWin } from './pixel-stage.js';
import { clamp, colours, eased, grain, steps, swell } from './pixel-paint.js';
import {
  CREAM,
  LEAPS,
  MILL,
  NEAR,
  PARTS,
  STROKE,
  WATER,
  WOOD,
  chimneyOf,
  edgeOf,
  hazeOf,
  pitchAt,
  spotOn,
  whaleView,
} from './sky-whales.js';

/** A colour ([red, green, blue]) as one number, as a picture's dots are kept here. */
const ink = ([r, g, b]) => (255 << 24) | (b << 16) | (g << 8) | r;

// ---------------- putting pieces together ----------------

/**
 * A sheet of w by h dots to put pieces on, each dot one number (see `ink`): { dots, show(ctx), put(i, j, c), lay(i, j, colour, a),
 * piece(pic, x, y), belt(pic, shift, heave) }.
 */
function table(w, h) {
  const paper = new ImageData(w, h);
  const dots = new Uint32Array(paper.data.buffer);
  const bytes = paper.data;
  return {
    dots,
    bytes,
    /** Put it on the canvas. */
    show: (ctx) => ctx.putImageData(paper, 0, 0),
    /** A dot. */
    put(i, j, c) {
      if (i >= 0 && j >= 0 && i < w && j < h) dots[j * w + i] = c;
    },
    /** A dot of a colour ([red, green, blue]) that lets some through: a: how much of it is there. */
    lay(i, j, colour, a) {
      if (i < 0 || j < 0 || i >= w || j >= h || a <= 0) return;
      const k = (j * w + i) * 4;
      for (let n = 0; n < 3; n++) bytes[k + n] += (colour[n] - bytes[k + n]) * a;
    },
    /** A piece with its corner at (x, y): { all: its dots as numbers, at: where they begin, w, h }. What's see-through in it stays as it was. */
    piece({ all, at = 0, w: pw, h: ph }, x, y) {
      const [i0, i1] = [Math.max(0, -x), Math.min(pw, w - x)];
      for (let j = Math.max(0, -y); j < ph && j + y < h; j++)
        for (let i = i0, from = at + j * pw + i0, to = (j + y) * w + x + i0; i < i1; i++, from++, to++)
          if (all[from]) dots[to] = all[from];
    },
    /** A strip that comes round again, `shift` dots along. heave: how many dots up it is in each column (left out: none). */
    belt({ all, w: across, h: tall, top, solid }, shift, heave) {
      const from = ((Math.floor(shift) % across) + across) % across;
      if (!heave) {
        for (let j = Math.max(solid, -top); j < tall && j + top < h; j++) {
          // (all of it is cloud here: copied in one go, or in two where it comes round)
          const one = Math.min(w, across - from);
          dots.set(all.subarray(j * across + from, j * across + from + one), (j + top) * w);
          if (one < w) dots.set(all.subarray(j * across, j * across + w - one), (j + top) * w + one);
        }
        for (let j = Math.max(0, -top); j < solid && j + top < h; j++)
          for (let i = 0, a = from, to = (j + top) * w; i < w; i++, to++) {
            const c = all[j * across + a];
            if (c) dots[to] = c;
            if (++a === across) a = 0;
          }
        return;
      }
      for (let i = 0, a = from; i < w; i++) {
        const up = top - heave[i];
        // (where it's lifted, what's under it goes on down to where it was)
        for (let j = Math.max(0, -up); j < tall + heave[i] && j + up < h; j++) {
          const c = all[Math.min(j, tall - 1) * across + a];
          if (c) dots[(j + up) * w + i] = c;
        }
        if (++a === across) a = 0;
      }
    },
  };
}
/** A painted picture with its dots as numbers, to put on a table. solid: from which row on nothing in it is see-through. */
function ready(pic) {
  const all = new Uint32Array(pic.dots.buffer, pic.dots.byteOffset, pic.dots.length / 4);
  let solid = pic.h;
  while (solid > 0 && all.subarray((solid - 1) * pic.w, solid * pic.w).every(Boolean)) solid--;
  return { ...pic, all, solid };
}

// ---------------- the islands ----------------

const SPAR = WOOD[1];
/** The sails of the windmill, turned this far (radians): their middle at (x, y), `long` dots each. */
function drawSails(on, x, y, long, wide, turn, through) {
  const [dark, pale, white] = [SPAR, CREAM[3], CREAM[4]].map((c) => ink(through(c)));
  for (let n = 0; n < 4; n++) {
    const [dx, dy] = [Math.cos(turn + (n * Math.PI) / 2), Math.sin(turn + (n * Math.PI) / 2)];
    for (const spar of [false, true])
      for (let t = 0; t <= long; t += 0.5)
        for (let u = spar ? 0 : 0.5; u <= (spar ? 0 : wide); u += 0.5) {
          if (!spar && t < long * 0.2) continue;
          on.put(
            Math.round(x + dx * t - dy * u),
            Math.round(y + dy * t + dx * u),
            spar ? dark : Math.round(t / 2.1) % 2 && u < wide - 0.5 ? pale : white
          );
        }
  }
  const hub = ink(through(WOOD[0]));
  for (let j = -1; j < 1; j++) for (let i = -1; i < 1; i++) on.put(x + i, y + j, hub);
}
/** Water that falls off an island's edge at (x, y), `long` dots down and `wide` across, and turns to mist. */
function drawFall(on, x, y, long, wide, t, through) {
  const list = WATER.map(through);
  const run = Math.floor(t * 17);
  for (let j = 0; j < long; j++) {
    const gone = clamp((j / long - 0.4) / 0.6);
    for (let i = 0; i < wide; i++) {
      // (each little length of it falls as one, in its own shade)
      const drop = (j - run + i * 5 + 4000) % 23;
      const c = list[clamp((drop < 3 ? 3 : drop < 9 ? 2 : drop < 16 ? 1 : 2) - (i === 0 ? 1 : 0), 0, 3)];
      on.lay(x + i, y + j, c, steps(1 - gone ** 1.5, x + i + run, y + j - run));
    }
  }
  // (and the mist it ends in)
  for (let n = 0; n < 7; n++) {
    const life = (t * 0.5 + n / 7) % 1;
    const a = Math.round(x + wide / 2 + Math.sin(n * 2.6) * (1 + life * 4));
    on.lay(a, y + Math.round(long * (0.72 + life * 0.35)), list[3], 0.7 * (1 - life));
  }
}
/** Smoke from a chimney whose top is at (x, y). */
function drawSmoke(on, x, y, t, through) {
  const c = through(CREAM[4]);
  for (let n = 0; n < 6; n++) {
    const life = (t * 0.17 + n / 6) % 1;
    const [cx, cy, q] = [
      x + 1 - life * 9 + Math.sin(t * 0.9 + n * 2) * life * 1.4,
      y - 2 - life * 17,
      0.8 + life * 1.9,
    ];
    for (let j = -3; j <= 3; j++)
      for (let i = -3; i <= 3; i++)
        if (Math.hypot(i, j) < q)
          on.lay(Math.round(cx) + i, Math.round(cy) + j, c, steps(0.95 - life * 0.95, i + n, j));
  }
}

// ---------------- the rabbits ----------------
// From behind, rows of dots: d, m and l are their fur, from dark to light, w the white of their tails, r and R a scarf.
const RABBIT = [
  '...ml....ml...',
  '..dml...dml...',
  '..dmml..dmml..',
  '..dmml..dmml..',
  '..dmml..dmml..',
  '...dml..dml...',
  '...dmm..dmm...',
  '...dmmmmmml...',
  '..dmmmmmmmml..',
  '..dmmmmmmmll..',
  '..dmmmmmmmll..',
  '...dmmmmmml...',
  '...rrRRRRR....',
  '..dmrrRRRmml..',
  '..dmmmmmmmml..',
  '.dmmmmmmmmmml.',
  '.dmmmmmmmmmll.',
  'dmmmmmwwwmmmll',
  'dmmmmwwwwwmmll',
  'dmmmmwwwwwmmml',
  'ddmmmmwwwmmmml',
  '.ddmmmmmmmmmm.',
  '..ddddmmmddd..',
];
// (a white one with a red scarf, and a brown one with a blue one)
const COATS = [
  {
    d: [166, 140, 196],
    m: [232, 218, 236],
    l: [255, 246, 238],
    w: [255, 255, 255],
    r: [203, 82, 104],
    R: [244, 128, 116],
  },
  {
    d: [120, 78, 118],
    m: [176, 122, 134],
    l: [224, 170, 156],
    w: [255, 248, 240],
    r: [96, 74, 170],
    R: [140, 116, 214],
  },
].map((coat) => Object.fromEntries(Object.entries(coat).map(([k, c]) => [k, ink(c)])));
/** One of them, its foot at (x, y). n: which; hop: how far up it is; it twitches an ear now and then, and its scarf flaps. */
function drawRabbit(on, x, y, n, t, hop) {
  const coat = COATS[n];
  const [left, foot] = [Math.round(x) - 7, Math.round(y) - Math.round(hop)];
  const beat = (t + n * 3.7) % 7.3;
  const ear = beat < 0.25 || (beat > 0.45 && beat < 0.65) ? 1 : 0; // (which one: each its own)
  const wag = (t + n * 2.1) % 5.9 < 0.8 ? Math.round(Math.sin(t * 22)) : 0;
  const top = foot - RABBIT.length + 1;
  /** A dot of it: this many to the right, and this many down. */
  const dot = (i, j, c) => on.put(left + i, top + j, coat[c]);
  // (line by line, with an ear that may have turned aside)
  RABBIT.forEach((line, j) => {
    for (let i = 0; i < 14; i++) {
      const c = line[i];
      if (c === '.') continue;
      const aside = j < 5 && ear && (n ? i > 6 : i < 6) ? (n ? 1 : -1) : 0;
      // (there's fur behind its tail, which is put on last, as it wags)
      dot(i + aside, j, c === 'w' ? 'm' : c);
      // (when it hops it's a row longer: its feet stay on the ground for a moment)
      if (hop > 1 && j > 20) dot(i, j + 1, c);
    }
  });
  RABBIT.forEach((line, j) => {
    for (let i = 0; i < 14; i++) if (line[i] === 'w') dot(i + wag, j, 'w');
  });
  for (let m = 0; m < 9; m++)
    for (let k = 0; k < 2; k++)
      on.put(
        left + 3 - m,
        foot - 10 + k - Math.round(Math.sin(m * 0.75 - t * 5.2) * (0.5 + m * 0.13) + m * 0.15),
        coat[m % 3 ? 'R' : 'r']
      );
}

// ---------------- the whales ----------------

/** How far down the two are in a win (0: where they swim, 1: deep in the clouds): they dive, and come up again at its end. */
const downAt = (win) =>
  win == null ? 0 : win < 0.62 ? eased(win / 0.62) : win < 3.02 ? 1 : 1 - eased(clamp((win - 3.02) / 0.93));
const LEAPING = [
  [0.6, 2.3],
  [0.95, 1.95],
]; // when the mother's leap begins in a win and how long it takes, and her calf's (seconds)
/** Where each of the two is in its leap, for a moment of a win: 0 as it starts, deep in the clouds, to 1 as it's gone again (null: not now). */
const leapAt = (win, n) => {
  const t = (win - LEAPING[n][0]) / LEAPING[n][1];
  return t < 0 || t > 1 ? null : t;
};
/** The middle of a leaping whale, `t` of the way: [column, row]. At both ends all of it is under the clouds. */
function leapPath(v, t, n) {
  const from = v.foam + v.leap[n] * 0.5;
  const [x0, x1, top] = (
    v.wide
      ? [
          [0.36, 0.74, 0.3],
          [0.66, 0.9, 0.56],
        ]
      : [
          [0.3, 0.72, 0.36],
          [0.72, 0.98, 0.47],
        ]
  )[n];
  return [v.w * (x0 + (x1 - x0) * t), from - (from - top * v.h) * 4 * t * (1 - t)];
}
/** When a whale breaks through the clouds in a win, coming out (or going in again: back), and in which column: [seconds, column]. */
function breaksAt(v, n, back) {
  for (let t = back ? 0.5 : 0; t < 1; t += 0.005) {
    const [x, y] = leapPath(v, t, n);
    const [up, aside] = [Math.sin(pitchAt(t)), Math.cos(pitchAt(t))].map((part) => part * v.leap[n] * 0.47); // (to its nose)
    if (back ? y - up > v.foam : y - up < v.foam) return [LEAPING[n][0] + t * LEAPING[n][1], x + aside * 0.7];
  }
  return [9, 0];
}
/** The whale's breath: a plume of mist from the top of her head at (x, y), `age` seconds old. */
function drawBreath(on, x, y, age, size) {
  if (age < 0 || age > 2.7) return;
  const r = seeded(5);
  for (let n = 0; n < 40; n++) {
    const [side, fast, late] = [r() * 2 - 1, 0.5 + r() * 0.55, (n / 40) * 0.8];
    const t = age - late;
    if (t < 0 || t > 1.8) continue;
    // it shoots up, spreads like a bush, and drifts away behind her
    const up = 27 * fast * (1 - Math.exp(-t * 3.6)) - t * t * 2.2;
    const [cx, cy] = [x + (side * (0.5 + up * 0.32) - t * t * 4) * size, y - up * size];
    const q = (0.9 + Math.min(t, 0.9) * 2.6) * size;
    const a = Math.min(1, 1.9 - t * 1.05) * 0.95;
    for (let j = Math.floor(cy - q); j <= cy + q; j++)
      for (let i = Math.floor(cx - q); i <= cx + q; i++) {
        const [u, w] = [(i + 0.5 - cx) / q, (j + 0.5 - cy) / q];
        if (u * u + w * w < 1)
          on.lay(
            i,
            j,
            MIST[clamp(Math.round(1.6 + u * 0.9 - w * 1.3 + (grain(i & 3, j & 3) - 0.5) * 0.8), 0, 3)],
            steps(a, i, j)
          );
      }
  }
}

// ---------------- the win ----------------

/** Puffs of cloud that are thrown up, each worked out beforehand: where it starts, how fast it goes, how big it is, and when. */
function burstsIn(v) {
  const r = seeded(33);
  const puffs = [];
  for (const [[when, x], strong, many] of [
    [breaksAt(v, 0), 1, 46],
    [breaksAt(v, 1), 0.6, 20],
    [breaksAt(v, 1, true), 0.62, 22],
    [breaksAt(v, 0, true), 1.1, 56],
  ])
    for (let n = 0; n < many; n++) {
      const a = (r() - 0.5) * 2;
      puffs.push({
        when: when - 0.04 + r() * 0.2,
        x: x + a * 17 * strong * v.size,
        y: v.foam + 6 * v.size + r() * 8,
        fast: [
          a * (26 + r() * 46) * strong * v.size,
          -(46 + r() * 88) * strong * (1 - Math.abs(a) * 0.35) * v.size,
        ],
        big: (1.6 + r() ** 2 * 6.4) * Math.sqrt(strong) * v.size,
        last: 0.95 + r() * 0.75,
        front: r() < 0.55,
      });
    }
  return puffs;
}
/** Those on the picture, this far into a win. front: the ones before the nearest clouds, or those behind them. */
function drawBursts(on, puffs, win, front) {
  for (const { when, x, y, fast, big, last, front: near } of puffs) {
    const t = win - when;
    if (near !== front || t < 0 || t > last) continue;
    const [cx, cy] = [x + fast[0] * t * (1 - t * 0.22), y + fast[1] * t + 74 * t * t];
    const q = big * Math.min(1, 0.45 + t * 3) * (1 - clamp((t - last * 0.45) / (last * 0.55)) ** 1.6);
    for (let j = Math.floor(cy - q); j <= cy + q; j++)
      for (let i = Math.floor(cx - q); i <= cx + q; i++) {
        const [a, b] = [(i + 0.5 - cx) / q, (j + 0.5 - cy) / q];
        const d = a * a + b * b;
        if (d > 1) continue;
        // (round, with the sun on their right)
        const n = 4.6 + a * 1.5 - b * 2.2 + Math.sqrt(1 - d) * 0.9 + (grain(i & 3, j & 3) - 0.5) * 0.9;
        on.put(i, j, PUFF[clamp(Math.round(n), 0, 7)]);
      }
  }
}
const PUFF = NEAR.map(ink);
const MIST = colours('#bda6ea #d9c8f6 #f6eefe #ffffff'); // (her breath, from its shaded side to the sunny one)
/** How far the clouds are lifted in each column, for a row of them: a wave that runs outwards from where the mother breaks through (`breaks`: when and where, twice). */
function heaveAt(v, win, heave, strong, breaks) {
  heave.fill(0);
  for (const [n, [when, x]] of breaks.entries()) {
    const high = 12 + n;
    const t = win - when;
    if (t < -0.3 || t > 1.7) continue;
    for (let i = 0; i < v.w; i++) {
      const far = Math.abs(i - x) / v.size;
      // first it bulges, then that runs off to both sides and dies down
      const wave =
        t < 0
          ? (1 + t / 0.3) * Math.exp(-((far / 22) ** 2))
          : Math.exp(-(((far - t * 96) / (20 + t * 18)) ** 2)) * Math.exp(-t * 1.5);
      heave[i] += wave * high * strong * v.size;
    }
  }
  for (let i = 0; i < v.w; i++) heave[i] = Math.round(heave[i]);
}
// Birds: rows of dots, wings up, level and down.
const BIRD = [
  ['x.....x', '.xx.xx.', '..xxx..', '...x...'],
  ['.......', 'xxx.xxx', '..xxx..', '...x...'],
  ['.......', '..xxx..', '.xxxxx.', 'x..x..x'],
];
/** The flock that flies up when the whale bursts out of the clouds: when that is, and in which column. */
function drawFlock(on, v, win, [when, x]) {
  const t = win - when;
  if (t < 0 || t > 3.1) return;
  const r = seeded(9);
  const left = clamp((3.1 - t) / 0.5); // (those that are still there at the end fade away)
  const [wing, body] = [
    [88, 64, 158],
    [122, 98, 190],
  ];
  for (let n = 0; n < (v.wide ? 22 : 13); n++) {
    const [a, late, high, beat] = [r() * 2 - 1, r() * 0.35, 0.7 + r() * 0.5, r() * 6];
    const s = t - late;
    if (s < 0) continue;
    const i = Math.round(x + a * (12 + s * (v.wide ? 74 : 34)) * v.size + Math.sin(s * 3 + beat) * 3);
    const j = Math.round(v.line + 30 * v.size - (s * 62 * high - s * s * 2.5) * v.size);
    if (j < -6) continue;
    const rows = BIRD[[0, 1, 2, 1][Math.floor(s * 11 + beat) & 3]];
    rows.forEach((row, y) => {
      for (let m = 0; m < 7; m++) if (row[m] === 'x') on.lay(i + m - 3, j + y, y > 1 ? body : wing, left);
    });
  }
}
const GOLD = [255, 226, 176];
const LIGHT = [255, 214, 190]; // the sun's, in a win
/** Glints that hang in the air in a win: four points of light, for a moment each. */
function drawGlints(on, v, win) {
  const r = seeded(71);
  for (let n = 0; n < (v.wide ? 46 : 26); n++) {
    const [x, y, when] = [r() * v.w, r() * v.h * 0.72, 0.85 + r() * 2.5];
    const a = swell(win, when, when + 0.18, when + 0.3, when + 0.62);
    if (!a) continue;
    const c = n % 3 ? [255, 255, 255] : GOLD;
    const [i, j] = [Math.round(x), Math.round(y - win * 4)];
    on.lay(i, j, c, a);
    const reach = n % 4 ? 1 : 2;
    for (let m = 1; m <= reach; m++) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) on.lay(i + dx * m, j + dy * m, c, a * (m > 1 ? 0.35 : 0.7)); // prettier-ignore
  }
}

// ---------------- all of it ----------------

/** Sky Whales from its painted pieces (whalePictures), w by h dots: returns draw(ctx, t, win) (see js/pixel-stage.js). */
export function whalesPlay(w, h, pieces, look = {}) {
  const v = whaleView(w, h, pieces[0].wheel, look);
  const q = v.size;
  const [sky, high, low, ...rest] = pieces.map(ready);
  const rows = rest.slice(0, v.rows.length);
  const [A, B, C, grass, mother, calf, other, leap, hop] = rest.slice(v.rows.length);
  const on = table(w, h);
  const edge = edgeOf(v);
  const puffs = burstsIn(v);
  const breaks = [breaksAt(v, 0), breaksAt(v, 0, true)];
  const heave = new Int16Array(w);
  const isles = [A, B, C].map((pic, n) => ({ pic, isle: v.islands[n], through: hazeOf(v.islands[n]) }));
  // the light of the sun in a win: how much of it each dot gets
  const warm = new Uint8Array(w * h);
  for (let j = 0, k = 0; j < h; j++)
    for (let i = 0; i < w; i++, k++)
      warm[k] = Math.round(
        255 *
          clamp(1 - Math.hypot((i - v.sun[0]) / (w * (v.wide ? 0.75 : 1.25)), (j - v.sun[1]) / (h * 0.62))) **
            1.4
      );

  /** An island with all that moves on it. */
  const drawIsle = (n, t, win) => {
    const { pic, isle, through } = isles[n];
    const bob = Math.round(Math.sin(t * 0.55 + n * 2.3) * 1.4);
    /** A spot on it, now. */
    const spot = (f) => {
      const [x, y] = spotOn(isle, f);
      return [Math.round(x), Math.round(y) + bob];
    };
    on.piece(pic, pic.x, pic.y + bob);
    if (n === 0) {
      drawFall(on, ...spot(-0.16), Math.round(46 * q), Math.max(2, Math.round(3 * q)), t, through);
      const tall = 21 * q;
      const [x, y] = spot(MILL(v));
      // (in a win the gust of it turns them faster)
      const gust = win == null ? 0 : win < 0.9 ? 0 : 5.5 * (1 - Math.exp(-(win - 0.9) * 1.2));
      drawSails(on, x, y - Math.round(tall * 1.07), tall * 0.92, tall * 0.15, 0.5 + t * 0.62 + gust, through);
    } else if (n === 1) {
      drawFall(on, ...spot(0.36), Math.round(38 * q), Math.max(1, Math.round(2 * q)), t, through);
      const [x, y] = spot(0.1);
      drawSmoke(on, ...chimneyOf(x, y, Math.round(13 * q)), t, through);
    }
  };
  /** A whale in one of its poses, its middle at (x, y). */
  const drawPose = (sheet, n, x, y) => {
    const one = sheet.list[n];
    on.piece(
      { all: sheet.all, at: one.at, w: one.w, h: one.h },
      Math.round(x) + one.x,
      Math.round(y) + one.y
    );
  };
  /** The two as they swim, `down` (0 to 1) into the clouds. */
  const drawPair = (t, down) => {
    const deep = down * (v.wide ? 190 : 95) * q;
    const [mx, my] = [v.mother.x + Math.sin(t * 0.21) * 4 * q, v.mother.y + Math.sin(t * 0.5) * 2 * q + deep];
    const [cx, cy] = [
      v.calf.x + Math.sin(t * 0.29 + 1) * 6 * q,
      v.calf.y + Math.sin(t * 0.7 + 2) * 2.6 * q + deep * 1.25,
    ];
    if (cy < h + 40) drawPose(calf, Math.floor(t * 7.4) % STROKE, cx, cy);
    if (my < h + 60) drawPose(mother, Math.floor(t * 4.6) % STROKE, mx, my);
    const age = (t % 13) - 4.5;
    if (!down) drawBreath(on, mx + v.mother.long * 0.2, my - v.mother.long * 0.13, age, q);
  };

  /** The rabbits on their grass: side by side, or one below the other on a phone, where the letter wheel leaves no more room beside it. */
  const drawRabbits = (t, win) => {
    on.piece(grass, grass.x, grass.y);
    const roomy = v.wide || w > h * 0.62;
    const [x1, x2] = v.wide ? [w * 0.868, w * 0.91] : roomy ? [11 * q, 28 * q] : [10 * q, 7 * q];
    /** How high rabbit n is off the ground: they hop for joy in a win, one after the other. */
    const jump = (n) =>
      win == null || win < 1 || win > 3.6
        ? 0
        : Math.abs(Math.sin((win - 1) * 5.4 + n * 1.5)) * 6 * Math.min(1, (3.6 - win) * 3, (win - 1) * 4);
    drawRabbit(on, x1, edge(x1) + (roomy ? 3 : 0), 1, t, jump(0));
    drawRabbit(on, x2, edge(x2) + (roomy ? 4 : 29 * q), 0, t, jump(1));
  };

  /** Put it all together for a moment. */
  return (ctx, t, win) => {
    on.dots.set(sky.all);
    on.belt(high, t * 0.5);
    for (const [n, { x, y, long }] of v.far.entries()) {
      // (they cross the sky, and come back from the other side)
      const across = w + long * 3;
      const i = ((((x + t * (1.1 + n * 0.25) + long * 1.5) % across) + across) % across) - long * 1.5;
      if (n !== 1 || long > 15)
        drawPose(other, Math.floor(t * 5 + n * 5) % 12, i, y + Math.sin(t * 0.4 + n) * 1.5);
    }
    const down = downAt(win);
    for (const [n, row] of rows.entries()) {
      if (n === 1) on.belt(low, t * 0.8);
      const moved = win != null && n > 2;
      if (moved) heaveAt(v, win, heave, 0.35 + (n - 3) * 0.25, breaks);
      on.belt(row, t * v.rows[n].speed, moved ? heave : undefined);
      v.islands.forEach((isle, m) => isle.after === n && drawIsle(m, t, win));
      if (n !== 4) continue;
      // the whales: in front of the far clouds, and behind the nearest
      if (down < 1) drawPair(t, down);
      if (win == null) continue;
      drawBursts(on, puffs, win, false);
      for (const [m, sheet] of [hop, leap].entries()) {
        const a = leapAt(win, 1 - m);
        if (a != null) drawPose(sheet, Math.round(a * (LEAPS[1 - m] - 1)), ...leapPath(v, a, 1 - m));
      }
    }
    if (win != null) {
      drawBursts(on, puffs, win, true);
      drawFlock(on, v, win, breaks[0]);
      const a = swell(win, 0.7, 1.5, 2.6, 3.9) * 0.3;
      for (let k = 0, j = 0; j < h; j++)
        for (let i = 0; i < w; i++, k++) {
          const s = warm[k] && steps((warm[k] / 255) * a, i, j);
          if (s) for (let n = 0; n < 3; n++) on.bytes[k * 4 + n] += (LIGHT[n] - on.bytes[k * 4 + n]) * s;
        }
      drawGlints(on, v, win);
    }
    if (v.rabbits) drawRabbits(t, win);
    on.show(ctx);
  };
}

/** The theme's background (see js/pixel-stage.js). (Its pieces are painted by whalePictures in js/sky-whales.js.) */
const skyWhales = () =>
  pixelStage({ theme: 'sky-whales', kind: 'skyWhales', count: PARTS, play: whalesPlay });

export const WHALE_DESIGNS = { 'sky-whales': skyWhales };
export const WHALE_WINS = { 'sky-whales': pixelWin };
