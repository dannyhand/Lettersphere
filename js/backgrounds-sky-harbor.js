// The background of Sky Harbor: islands that float over a sea of clouds at dusk, in pixel art, with a town, a lighthouse and a
// windmill on them, and airships that come and go. The win: every lamp comes on, and the whole fleet rises out of the
// clouds, its balloons glowing, and sets off.
//
// The scene is painted once, each thing by itself (js/sky-harbor.js), and played on one small canvas (js/pixel-stage.js). Here they're
// put together from back to front: the sky, and then row after row of clouds with the islands and ships between them. The near
// rows drift faster than the far ones, and everything that floats goes up and down a little.

import { seeded } from './bg-kit.js';
import { pixelStage, pixelWin } from './pixel-stage.js';
import { DRIFT, clamp, colours, eased, noise, picture, steps, swell } from './pixel-paint.js';
import {
  FLEET,
  LAMPPOSTS,
  PIER,
  ROWS,
  SAILING,
  TRUNK,
  chimneysOf,
  harborView,
  luggageIn,
  millOf,
  placesOf,
} from './sky-harbor.js';
import { ALIGHT, KINDS, LAMPS, propOf, spot } from './airships.js';
import { putBeast } from './pixel-beasts.js';
import { turned } from './pixel-solid.js';
import { halo, putOn, ready } from './pixel-sprites.js';
import { BIRD, CREW, CREW_INK, foxSits, hedgehogSits, rabbitSits } from './sky-folk.js';

// ---------------- the clouds ----------------

/** A row of clouds made ready: for each of its rows of dots, are there clouds all along it? */
function rowReady({ w, h, dots }, top) {
  const now = new Uint32Array(dots.buffer, dots.byteOffset, dots.length / 4);
  const full = [];
  for (let j = 0; j < h; j++) full.push(now.subarray(j * w, (j + 1) * w).every(Boolean));
  return { h, now, full, top };
}
/** Put a row of clouds on a picture (all: its dots as whole numbers), `on` dots along. */
function putRow(all, w, h, row, on) {
  const from = ((on % DRIFT) + DRIFT) % DRIFT;
  for (let j = Math.max(0, -row.top); j < row.h && row.top + j < h; j++) {
    const there = (row.top + j) * w;
    const own = j * DRIFT;
    if (row.full[j]) {
      // (a whole row of dots at once: it comes round again after DRIFT of them)
      for (let i = 0, at = from; i < w;) {
        const many = Math.min(w - i, DRIFT - at);
        all.set(row.now.subarray(own + at, own + at + many), there + i);
        i += many;
        at = 0;
      }
    } else
      for (let i = 0, at = from; i < w; i++) {
        const c = row.now[own + at];
        if (c) all[there + i] = c;
        if (++at === DRIFT) at = 0;
      }
  }
}
const SPEEDS = [0.25, 0.45, 0.8, 1.4, 2.5, 4.2]; // how many dots a second each row drifts

// ---------------- the sky ----------------
const STAR = colours('#8f86d8 #bdb4ec #f4eeff');
/** The stars of a view: [column, row, how bright (0 to 2), when it twinkles]. */
function starsIn(v) {
  const r = seeded(8);
  // (more of them at the top)
  return Array.from({ length: Math.round((v.w * v.line) / 210) }, () => [
    Math.floor(r() * v.w),
    Math.floor(r() ** 1.5 * v.line * 0.62),
    r() > 0.9 ? 2 : r() > 0.5 ? 1 : 0,
    r() * 40,
  ]);
}
/** Those stars on a picture, twinkling. */
function drawStars(pic, v, stars, t) {
  for (const [i, j, bright, when] of stars) {
    const a = (0.55 + 0.45 * Math.sin(t * (0.7 + (when % 1)) + when)) * clamp(1.15 - j / (v.line * 0.62));
    pic.put(i, j, 0, STAR[bright], steps(a, i, j));
    if (bright === 2 && a > 0.75) for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) pic.put(i + x, j + y, 0, STAR[0], 0.6); // prettier-ignore
  }
}

const MOON = colours('#4a42a4 #574fb2 #c9b8dc #f2e2e4 #fff4e6');
/** The moon, a thin one: it's lit from below, where the sun has gone down; the rest of it can just be seen. */
function drawMoon(pic, v) {
  const [x, y, q] = v.wide ? [v.w * 0.585, v.h * 0.115, v.h * 0.052] : [v.w * 0.84, v.h * 0.075, v.w * 0.072];
  for (let j = Math.floor(y - q); j <= y + q; j++)
    for (let i = Math.floor(x - q); i <= x + q; i++) {
      const [a, b] = [(i + 0.5 - x) / q, (j + 0.5 - y) / q];
      if (a * a + b * b > 1) continue;
      const lit = Math.hypot(a + 0.3, b + 0.42) > 1.02;
      const sea = noise(a * 2.4 + 7, b * 2.4 + 3, 21) > 0.56;
      pic.put(i, j, 0, lit ? MOON[sea ? 3 : 4] : MOON[sea ? 0 : 1], lit ? 1 : 0.6);
    }
  halo(pic, x + q * 0.5, y + q * 0.6, q * 2.6, MOON[2], 0.28);
}

// ---------------- on the islands ----------------
const SPRAY = colours('#8d84d4 #b9b0ea #e0d8f7 #fbf4ff');
/** A waterfall's place in a view: its column, its row, how wide and how long it is in dots. */
function fallIn(v, { at: [x, y, z], rx, rz, deep, falls }) {
  const [a, wide] = falls;
  const z1 = z - rz * Math.sqrt(1 - a * a) * 0.94;
  const one = v.far / z1;
  return {
    i: v.sx(x + a * rx, z1),
    j: v.sy(y + 0.1, z1),
    wide: Math.max(2, wide * one),
    long: deep * 1.5 * one,
  };
}
/** That waterfall on a picture, `down` dots lower than usual: streaks that fall, and turn to mist. */
function drawFall(pic, { i, j, wide, long }, t, down) {
  for (let y = 0; y < long; y++) {
    const u = y / long;
    const q = (wide / 2) * (1 + u * 1.5);
    const sway = Math.sin(t * 0.8 + y * 0.05) * u * 1.6;
    for (let x = Math.floor(i - q + sway); x <= i + q + sway; x++) {
      const side = Math.abs(x + 0.5 - i - sway) / q;
      if (side > 1) continue;
      const streak = noise(x * 0.9 + 9, (y - t * 34 * (0.7 + u * 0.5)) / 5, 13);
      const a = clamp(1.1 - u * 1.15) * (streak > 0.42 ? 0.95 : 0.5) * (1 - side * side * 0.5);
      pic.put(
        x,
        Math.round(j + y + down),
        0,
        SPRAY[streak > 0.66 ? 3 : streak > 0.4 ? 2 : 1],
        steps(a, x, y)
      );
    }
  }
}
const SAIL = colours('#6d64b4 #b7a9d2 #efdfe0');
/** The windmill's sails: four, going round slowly. */
function drawMill(pic, v, mill, t, down) {
  const one = v.far / mill.z;
  const [i0, j0] = [v.sx(mill.x, mill.z), v.sy(mill.y, mill.z) + down];
  const long = mill.long * one;
  for (let n = 0; n < 4; n++) {
    const a = t * 0.45 + (n * Math.PI) / 2;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    for (let q = 0; q <= long; q += 0.5) {
      pic.put(Math.floor(i0 + c * q), Math.floor(j0 + s * q), 0, SAIL[0]);
      if (q > long * 0.22)
        for (let b = 0.8; b < Math.max(1.2, one * 1); b += 0.7)
          pic.put(Math.floor(i0 + c * q - s * b), Math.floor(j0 + s * q + c * b), 0, SAIL[n % 2 ? 1 : 2]);
    }
  }
}
/** The lighthouse's two beams, going round. at: its lamp, [column, row]. */
function drawBeams(pic, [i0, j0], t, far) {
  const a = t * 0.55;
  for (const way of [0, Math.PI]) {
    const across = Math.cos(a + way);
    const towards = -Math.sin(a + way); // (over 0: it points at us)
    const long = Math.abs(across) * far;
    const dir = Math.sign(across);
    for (let n = 1; n < long; n++) {
      const u = n / long;
      const q = 0.6 + u * u * 2 + u * far * 0.07;
      const strong = 0.5 * (1 - u) ** 1.3 * (0.65 + 0.35 * towards);
      const i = Math.round(i0 + dir * n);
      for (let m = -Math.ceil(q); m <= q; m++) {
        const side = Math.abs(m) / q;
        if (side < 1)
          pic.put(
            i,
            Math.round(j0 + m),
            0,
            LAMPS[3],
            steps(strong * (1 - side * side), i, Math.round(j0) + m)
          );
      }
    }
    if (towards > 0.9) halo(pic, i0, j0, 9, LAMPS[3], (towards - 0.9) * 9);
  }
  halo(pic, i0, j0, 5, LAMPS[2], 0.7);
}

/** Smoke from a chimney, [x, y, z]: puffs that rise, drift off to the right and thin out. */
function drawSmoke(pic, v, [x, y, z], t, down, own) {
  const one = v.far / z;
  for (let n = 0; n < 9; n++) {
    const age = (t * 0.16 + n / 9 + own * 0.37) % 1;
    const [i, j] = [v.sx(x + age * age * 5 + Math.sin(age * 7 + own) * 0.25, z), v.sy(y + age * 6, z) + down];
    const q = Math.max(0.7, (0.25 + age * 0.9) * one);
    const a = 0.55 * swell(age, 0, 0.12, 0.35, 1);
    for (let b = Math.floor(j - q); b <= j + q; b++)
      for (let c = Math.floor(i - q); c <= i + q; c++)
        if (Math.hypot(c + 0.5 - i, b + 0.5 - j) < q) pic.put(c, b, 0, SPRAY[1], steps(a, c, b));
  }
}
/** Birds: some that circle the high island, and a few that cross the sky together now and then. */
function drawBirds(pic, v, [x, y, z], t) {
  const one = v.far / z;
  /** One of them, its wings going. */
  const bird = (i, j, n, how) =>
    BIRD[how].forEach((row, b) => [...row].forEach((c, a) => c === 'x' && pic.put(Math.round(i) + a - 2, Math.round(j) + b, 0, INDIGO))); // prettier-ignore
  for (let n = 0; n < 5; n++) {
    const a = t * (0.22 + n * 0.013) + n * 1.9;
    const beat = Math.floor(t * 6 + n * 1.3) % 9;
    bird(v.sx(x, z) + Math.cos(a) * (15 + n * 2) * one, v.sy(y - 3 - n * 1.6 + Math.sin(a * 2 + n) * 1.5, z) + Math.sin(a) * 4 * one, n, beat < 3 ? beat : 1); // prettier-ignore
  }
  const on = ((t + 16) * 7) % (v.w * 2 + 120);
  for (let n = 0; n < 7; n++) {
    const arm = n % 2 ? 1 : -1;
    const k = Math.ceil(n / 2);
    bird(on - 40 - k * 7, v.line * 0.5 + arm * k * 3.2 - on * 0.05 + Math.sin(t + n) * 1.2, n, [0, 1, 2, 1][Math.floor(t * 5 + k * 0.7) % 4]); // prettier-ignore
  }
}
const INDIGO = [44, 36, 112];

// ---------------- the ships ----------------
const BLADE = [[240, 220, 210], [70, 50, 110]]; // prettier-ignore
/** A propeller (see propOf in js/airships.js), `down` dots lower and `aside` to the right of where it was. a: how far round it is; fast: is it a blur (0 to 1)? */
function drawPropeller(pic, { to, up, across, long }, aside, down, a, fast) {
  const [i, j] = [to[0] + aside, to[1] + down];
  const big = long * Math.hypot(...up);
  if (big < 1.6) return;
  /** A dot of it, q metres from its middle at an angle. */
  const at = (angle, q, c, strong) => {
    const [cos, sin] = [Math.cos(angle) * q, Math.sin(angle) * q];
    pic.put(Math.floor(i + cos * across[0] + sin * up[0]), Math.floor(j + cos * across[1] + sin * up[1]), 0, c, strong); // prettier-ignore
  };
  if (fast > 0)
    for (let n = 0; n < big * 7; n++) {
      const angle = (n / (big * 7)) * Math.PI * 2;
      at(angle, long, BLADE[0], 0.55 * fast);
      at(angle + a, long * 0.6, BLADE[0], 0.2 * fast);
    }
  for (let n = 0; n < 3; n++) {
    const angle = a + (n / 3) * Math.PI * 2;
    for (let q = 0; q <= big; q += 0.5) {
      at(angle, (q / big) * long, BLADE[0], 1 - fast * 0.5);
      if (big > 5 && q > big * 0.3) at(angle + 0.16, (q / big) * long, BLADE[0], 0.8 - fast * 0.5);
    }
  }
  pic.put(Math.floor(i), Math.floor(j), 0, BLADE[1]);
}
/** A pennant that blows out to the left from [i, j]: `long` dots, `tall` dots at its staff. */
function drawPennant(pic, [i, j], long, tall, t, colour, dark) {
  for (let n = 0; n < long; n++) {
    const u = n / long;
    const wave = Math.sin(t * 5 - n * 0.55) * u * 1.7;
    const half = (tall / 2) * (1 - u);
    for (let m = -Math.round(half); m <= Math.round(half); m++)
      pic.put(
        Math.round(i - n),
        Math.round(j + wave + m),
        0,
        Math.cos(t * 5 - n * 0.55) > 0.1 ? colour : dark
      );
  }
}
/** A rope from p to q (columns and rows), that hangs `sag` dots lower in between. */
function drawRope(pic, p, q, sag, colour) {
  const many = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) * 1.3) + 1;
  for (let n = 0; n <= many; n++) {
    const t = n / many;
    pic.put(Math.round(p[0] + (q[0] - p[0]) * t), Math.round(p[1] + (q[1] - p[1]) * t + sag * 4 * t * (1 - t)), 0, colour); // prettier-ignore
  }
}

/** All about the flagship that the player needs: where its crew stands, its propeller, its flags and its rope are. */
function flagshipIn(v, places) {
  const ship = { ...FLEET[0], ...places.flagship };
  const k = KINDS[ship.kind];
  const frame = turned(ship.yaw, 0);
  /** A place on it, as the scene has it. */
  const place = (p) => frame.out(p).map((c, n) => c + ship.at[n]);
  /** A place on it, as a column and a row. */
  const dot = (p) => {
    const [x, y, z] = place(p);
    return [v.sx(x, z), v.sy(y, z)];
  };
  const [a, b] = k.hull;
  const rail = -k.round - k.drop;
  /** A spot at its rail on our side, u from -1 (its stern) to 1 (its bow). */
  const at = (u) => dot([k.at + u * a, rail + 0.42 * u ** 4 + (u > 0 ? 0.35 * u ** 3 : 0), -b * Math.sqrt(1 - Math.abs(u) ** 2.4) * 0.9]); // prettier-ignore
  return {
    prop: propOf(v, place, k),
    one: v.far / ship.at[2],
    crew: [['bear', -0.1], ['cat', 0.24], ['goose', 0.56]].map(([who, u]) => [who, ...at(u)]), // prettier-ignore
    bow: dot([k.at + a * 0.97, rail + 0.7, 0]),
    staff: spot(v, place, [k.at + a * 0.97, rail + 0.7, 0]).up[1],
    tail: dot([-k.tail * 0.93, k.round * 1.14, 0]),
    cleat: dot([k.at + a * 0.8, rail - 0.9, -b * 0.5]),
  };
}
/** Who looks over its rail: they turn about, blink, and wave in a win. */
function drawCrew(pic, { crew, one }, t, lift, win) {
  for (const [n, [who, i, j]] of crew.entries()) {
    const rows = CREW[who][one > 6 ? 'large' : 'small'][0];
    const hop =
      win != null && win > 0.5 && win < 3.4 ? Math.max(0, Math.round(Math.sin(win * 9 + n * 2) * 1.4)) : 0;
    const flip = Math.sin(t * 0.31 + n * 2.1) > 0.3;
    const blink = (t + n * 1.3) % 4.3 < 0.16;
    const [i0, j0] = [Math.round(i - rows[0].length / 2), Math.round(j) + lift - hop - rows.length];
    // (each row of dots, mirrored if it looks the other way)
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const what = row[flip ? row.length - 1 - x : x];
        if (what !== '.') pic.put(i0 + x, j0 + y, 0, CREW_INK[what === 'k' && blink ? row[1] === 'k' ? 'w' : row[1] : what] ?? CREW_INK.w); // prettier-ignore
      }
    });
  }
}

/** The flagship on a picture (all: its dots as whole numbers), `lift` dots lower than it was painted: with its flags, its propeller and its crew. it: its cut-out; flag: see flagshipIn; on: how far its lamps are on (0 to 1). */
function drawFlagship(pic, all, it, flag, t, lift, win, on) {
  const { one, tail, bow, staff } = flag;
  drawPennant(pic, [tail[0], tail[1] + lift], one * 1.9, one * 0.5, t, CREW_INK.y, CREW_INK.o);
  putOn(all, pic.w, pic.h, it, 0, lift, on);
  drawPropeller(pic, flag.prop, 0, lift, t * 1.3, on);
  drawCrew(pic, flag, t, lift, win);
  for (let n = 0; n < -staff * 1.9; n++)
    pic.put(Math.round(bow[0]), Math.round(bow[1]) + lift - n, 0, CREW_INK.b); // (a flag at its bow, on a staff)
  drawPennant(pic, [bow[0] - 1, bow[1] + lift + staff * 1.6], one * 1.5, one * 0.55, t + 2, CREW_INK.p, CREW_INK.o); // prettier-ignore
}

// ---------------- the two on the pier ----------------
/** The fox and the rabbit at the end of the pier: they watch the ships, and look at each other; in a win they jump up and wave. */
function drawPair(pic, v, t, win) {
  const z = PIER.end - 0.45;
  const one = v.far / z;
  const foot = Math.round(v.sy(0, z)) + 1;
  const up = win != null && win > 0.45 && win < 3.6 ? 1 : 0;
  const hop = up ? Math.round(Math.max(0, Math.sin(win * 8)) * one * 0.07) : 0;
  /** Something that goes from -1 to 1 and back, in a few steps. */
  const sway = (secs, when) => Math.round(Math.sin((t / secs) * 6.283 + when) * 3) / 3;
  const s = t % 19;
  const [a, b] = [s > 5 && s < 9.5 ? 1 : 0, (s > 6 && s < 11) || (s > 15 && s < 16.5) ? -1 : 0];
  const breath = Math.sin(t * 1.7) > 0 ? 1 : 0;
  /** How high an arm that waves is, in a win: 1 or -0.6 (0: it doesn't). when: so that the two don't wave at once. */
  const wave = (when) => (up ? (Math.sin(win * 11 + when) > 0 ? 1 : -0.6) : 0);
  const fox = foxSits(Math.round(one * 0.98), up ? 0 : a, sway(5, 0), up, wave(0), breath);
  const rabbit = rabbitSits(Math.round(one * 0.94), up ? 0 : b, !up && t % 13 < 2.4 ? 1 : 0, up, wave(2), 1 - breath); // prettier-ignore
  putBeast(pic, fox, Math.round(v.sx(-0.86, z)), foot - hop);
  putBeast(pic, rabbit, Math.round(v.sx(0.18, z)), foot - (up ? Math.round(Math.max(0, Math.sin(win * 8 + 1.7)) * one * 0.09) : 0)); // prettier-ignore
}

/** The hedgehog on its trunk, near us: it looks at one ship and then another, and in a win it waves its flag at them. */
function drawTraveller(pic, v, t, win) {
  const [x, z] = luggageIn(v);
  const one = v.far / (z + 0.1);
  const up = win != null && win > 0.5 && win < 3.7;
  const flag = up ? (Math.sin(win * 13) > 0 ? 1 : -1) : 0;
  const hop = up ? Math.round(Math.max(0, Math.sin(win * 8 + 0.6)) * one * 0.04) : 0;
  const dots = hedgehogSits(Math.round(one * 0.36), up || t % 11 > 5 ? 1 : 0, flag, Math.sin(t * 1.9) > 0 ? 1 : 0, (t + 1.1) % 4.1 < 0.16); // prettier-ignore
  putBeast(pic, dots, Math.round(v.sx(x + 0.05, z + 0.1)), Math.round(v.sy(TRUNK.tall, z + 0.1)) - hop);
}

// ---------------- the win: the fleet sets off ----------------
/**
 * The ships that rise out of the clouds in a win: which of the cut-outs (SAILING), in front of which row of clouds, from which column (in parts of the
 * window), when, how far up (in parts of the sky) and how fast (in parts of the window, a second).
 */
const RISING = {
  wide: [
    { n: 2, row: 2, from: 0.3, when: 0.45, up: 0.62, fast: 0.075 },
    { n: 8, row: 1, from: 0.72, when: 0.5, up: 0.5, fast: 0.04 },
    { n: 5, row: 2, from: 0.56, when: 0.7, up: 0.78, fast: 0.05 },
    { n: 7, row: 1, from: 0.42, when: 0.8, up: 0.4, fast: 0.03 },
    { n: 3, row: 3, from: 0.5, when: 0.95, up: 0.98, fast: 0.09 },
    { n: 4, row: 3, from: 0.66, when: 1.2, up: 0.74, fast: 0.1 },
    { n: 6, row: 1, from: 0.9, when: 1.05, up: 0.66, fast: 0.03 },
    { n: 0, row: 4, from: 0.42, when: 1.45, up: 1.25, fast: 0.14 },
    { n: 1, row: 4, from: 0.06, when: 1.7, up: 0.92, fast: 0.2 },
  ],
  // (upright, the flagship is in the middle: they go up on both sides of it, and come out over it)
  upright: [
    { n: 8, row: 1, from: 0.68, when: 0.4, up: 0.36, fast: 0.05 },
    { n: 7, row: 1, from: 0.44, when: 0.55, up: 0.3, fast: 0.05 },
    { n: 5, row: 2, from: 0.72, when: 0.65, up: 1.02, fast: 0.09 },
    { n: 6, row: 2, from: 0.62, when: 0.9, up: 0.52, fast: 0.06 },
    { n: 3, row: 3, from: 0.5, when: 0.95, up: 1.18, fast: 0.12 },
    { n: 2, row: 3, from: 0.88, when: 1.15, up: 0.86, fast: 0.14 },
    { n: 0, row: 4, from: 0.3, when: 1.4, up: 1.3, fast: 0.2 },
    { n: 1, row: 4, from: 0.84, when: 1.75, up: 0.72, fast: 0.12 },
  ],
};
/** Those that are in front of a row of clouds just now: { it: the cut-out, i, j, there: how much of it is there, age }. */
function risenIn(v, rows, fleet, row, win) {
  const found = [];
  for (const { n, row: own, from, when, up, fast } of RISING[v.wide ? 'wide' : 'upright']) {
    const age = win - when;
    if (own !== row || age < 0) continue;
    const it = fleet[n];
    const way = SAILING[n][2] > 1.57 ? -1 : 1;
    const rise = 1 - (1 - clamp(age / 2.3)) ** 2.2;
    const low = rows[row + 1].top + it.h * 0.75;
    const high = v.line * (1 - up * (v.wide ? 0.86 : 0.8));
    const i = from * v.w + way * v.w * fast * (age + age * age * 0.45);
    found.push({ it, i, j: low + (high - low) * rise, there: clamp((3.95 - win) / 0.5), age, way });
  }
  return found;
}
/** One of them on the picture: its glow, itself, and the sparks it leaves. */
function drawRisen(pic, all, { it, i, j, there, age, way }, win, colour) {
  halo(pic, i, j, it.w * 0.72, colour[1], 0.42 * there);
  putOn(all, pic.w, pic.h, it, Math.round(i), Math.round(j), 1, there);
  if (it.w > 16) drawPropeller(pic, it.prop, Math.round(i), Math.round(j), win * 13, 1);
  for (let n = 0; n < 12; n++) {
    const s = (age * 0.9 + n / 12) % 1;
    if (age * 0.9 < 1 - n / 12 && age < 1) continue;
    const a = i - way * (it.w * 0.3 + s * it.w * 0.8);
    const b = j + it.h * 0.42 + s * s * 16 + Math.sin(n * 2.4 + win * 3) * 3;
    pic.put(
      Math.round(a),
      Math.round(b),
      0,
      colour[2 + (n % 3)],
      steps((1 - s) * there, Math.round(a), Math.round(b))
    );
  }
}

// ---------------- all of it ----------------

/** Sky Harbor from its painted pictures (harborPictures), w by h dots: returns draw(ctx, t, win) (see js/pixel-stage.js). over: see harborView. */
export function harborPlay(w, h, pics, over) {
  const v = harborView(w, h, over);
  const places = placesOf(v);
  const pic = picture(w, h);
  const all = new Uint32Array(pic.dots.buffer, pic.dots.byteOffset, pic.dots.length / 4);
  const room = h - v.line;
  const sky = new Uint32Array(pics[0].dots.buffer, pics[0].dots.byteOffset, pics[0].dots.length / 4);
  const rows = ROWS.map(([from], n) => rowReady(pics[1 + n], Math.round(v.line + from * room)));
  const cuts = [];
  for (let n = 1 + ROWS.length; n < pics.length; n += 2) cuts.push({ ...ready(pics[n], pics[n + 1]), prop: pics[n].prop }); // prettier-ignore
  const [far, beacon, aloft, home, flagship, pier, ...fleet] = cuts;
  const stars = starsIn(v);
  const [fallHome, fallAloft] = [places.home, places.aloft].map((p) => fallIn(v, p));
  const mill = millOf(v, places.aloft);
  const smoke = chimneysOf(places);
  const { at, rx, tall } = places.beacon;
  const lamp = [v.sx(at[0] + rx * 0.16, at[2]), v.sy(at[1] + 0.7 + tall * 1.08, at[2])];
  const flag = flagshipIn(v, places);
  const post = [
    v.sx((v.wide ? PIER.left : PIER.right) * 0.97, PIER.posts[3] + 0.1),
    v.sy(0.78, PIER.posts[3] + 0.1),
  ]; // (where the flagship's rope is tied)

  /** How far something that floats is up or down just now, in dots. */
  const float = (t, many, secs, when) => Math.round(Math.sin((t / secs) * Math.PI * 2 + when) * many);
  /** One that sails by on its way, again and again: cut-out n, `speed` dots a second, at part j of the sky. */
  const sail = (n, speed, j, when, t, on) => {
    const it = fleet[n];
    const span = w + it.w * 2.4;
    const i = Math.round((((((t + when) * speed) % span) + span) % span) - it.w * 1.2);
    const y = Math.round(j * v.line) + float(t, 1, 8 + n, n);
    putOn(all, w, h, it, i, y, on);
    if (it.w > 24) drawPropeller(pic, it.prop, i, y, t * 7, 0.5);
  };

  /** Put it all together for a moment. */
  return (ctx, t, win) => {
    const on = win == null ? 0 : eased(swell(win, 0.1, 0.75, 3.35, 3.95));
    /** A row of clouds, where it has drifted to, and in a win the ships that have come up behind the next one. */
    const clouds = (n) => {
      putRow(all, w, h, rows[n], Math.floor(t * SPEEDS[n]) + n * 97);
      if (win != null)
        for (const one of risenIn(v, rows, fleet, n, win)) drawRisen(pic, all, one, win, ALIGHT[FLEET[SAILING[fleet.indexOf(one.it)][0]].canvas[0]]); // prettier-ignore
    };
    all.set(sky.subarray(0, Math.min(sky.length, all.length)));
    drawStars(pic, v, stars, t);
    drawMoon(pic, v);
    clouds(0);
    putOn(all, w, h, far, 0, float(t, 0.8, 17, 2), on);
    sail(7, 0.8, 0.84, 30, t, on);
    clouds(1);
    const up = float(t, 1.3, 13, 1);
    drawBeams(pic, [lamp[0], lamp[1] + up], t, v.far * 0.42);
    if (on) drawBeams(pic, [lamp[0], lamp[1] + up], t + Math.PI / 1.1, v.far * 0.42 * on);
    putOn(all, w, h, beacon, 0, up, on);
    halo(pic, lamp[0], lamp[1] + up, 4, LAMPS[3], 0.9);
    const high = float(t, 1.3, 15, 4);
    drawBirds(pic, v, places.aloft.at, t);
    putOn(all, w, h, aloft, 0, high, on);
    drawFall(pic, fallAloft, t, high);
    drawMill(pic, v, mill, t, high);
    sail(1, 2.6, 0.66, 10, t, on);
    sail(6, -0.9, 0.5, 80, t, on);
    clouds(2);
    sail(0, 2.2, 0.15, v.wide ? 190 : 20, t, on);
    clouds(3);
    const down = float(t, 1.2, 14, 0);
    smoke.forEach((p, n) => drawSmoke(pic, v, p, t, down, n));
    putOn(all, w, h, home, 0, down, on);
    drawFall(pic, fallHome, t, down);
    clouds(4);
    // the flagship, tied to the pier: in a win it strains at its rope
    const strain = win == null ? 0 : Math.round(eased(swell(win, 0.5, 1.5, 2.8, 3.85)) * flag.one * 1.9);
    const lift = float(t, 1.6, 9, 3) - strain;
    if (on) halo(pic, v.sx(places.flagship.at[0], 34), v.sy(places.flagship.at[1], 34) + lift, flag.one * 15, LAMPS[1], 0.4 * on); // prettier-ignore
    drawFlagship(pic, all, flagship, flag, t, lift, win, on);
    clouds(5);
    drawRope(pic, post, [flag.cleat[0], flag.cleat[1] + lift], Math.max(0, flag.one * 1.6 - strain * 0.9), [188, 160, 184]); // prettier-ignore
    putOn(all, w, h, pier, 0, 0, on);
    for (const [x, y, z] of LAMPPOSTS) drawLamp(pic, v, [x, y, z], t, on);
    drawPair(pic, v, t, win);
    drawTraveller(pic, v, t, win);
    pic.show(ctx);
  };
}
const LEAD = [[46, 30, 84], [96, 66, 110]]; // prettier-ignore
/** A lamp on one of the pier's posts: a little house of glass with a pointed roof, and its light. */
function drawLamp(pic, v, [x, y, z], t, on) {
  const one = v.far / z;
  const [i, j] = [Math.round(v.sx(x, z)), Math.round(v.sy(y, z))];
  const [q, tall] = [Math.max(1, Math.round(one * 0.085)), Math.max(3, Math.round(one * 0.27))];
  const flicker = 0.9 + 0.1 * Math.sin(t * 7 + x * 9) * Math.sin(t * 3.1);
  halo(pic, i + 0.5, j - tall / 2, one * (1.1 + on * 0.5), LAMPS[1], (0.5 + on * 0.25) * flicker);
  for (let b = 0; b < tall; b++)
    for (let a = -q; a <= q; a++) {
      const bar = Math.abs(a) === q || (q > 2 && a === 0);
      const flame = Math.hypot(a / q, (b - tall * 0.4) / (tall * 0.5));
      pic.put(i + a, j - 1 - b, 0, bar ? LEAD[0] : LAMPS[flame < 0.45 ? 3 : flame < 0.9 ? 2 : 1]);
    }
  // its foot, its roof and a ring to carry it by
  for (let a = -q - 1; a <= q + 1; a++) {
    pic.put(i + a, j, 0, LEAD[0]);
    pic.put(i + a, j - 1 - tall, 0, LEAD[1]);
  }
  for (let b = 1; b <= q; b++)
    for (let a = b - q; a <= q - b; a++) pic.put(i + a, j - 1 - tall - b, 0, LEAD[a < 0 ? 1 : 0]);
  pic.put(i, j - 2 - tall - q, 0, LEAD[1]);
}

/** The theme's background (see js/pixel-stage.js). (Its pictures are painted by harborPictures in js/sky-harbor.js.) */
const skyHarbor = () =>
  pixelStage({ theme: 'sky-harbor', kind: 'skyHarbor', count: 1 + ROWS.length + 12 + SAILING.length * 2, play: harborPlay }); // prettier-ignore

export const HARBOR_DESIGNS = { 'sky-harbor': skyHarbor };
export const HARBOR_WINS = { 'sky-harbor': pixelWin };
