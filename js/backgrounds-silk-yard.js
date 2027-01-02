// The background of Silk Yard: a dyer's yard at sunset, in pixel art, where lengths of fresh-dyed silk hang from bamboo poles with the sun behind them. Somebody
// is standing behind one of them, and is a shadow on it. In the win a gust of wind blows all the silk up, and there's the young elephant, in clouds of powder.
//
// The yard is painted once (js/silk.js) and played on one small canvas (js/pixel-stage.js). The silk is worked out here, dot by dot, for each picture
// (js/silk-cloth.js), and so are the water in the channel, the dye in the vat, the fire, and the powder.

import { seeded } from './bg-kit.js';
import { pixelStage, pixelWin } from './pixel-stage.js';
import { catDots } from './alley-cats.js';
import { chance, clamp, eased, grain, mix, noise, picture, shade, steps, swell, unpacked } from './pixel-paint.js'; // prettier-ignore
import { putBeast } from './pixel-beasts.js';
import { halo } from './pixel-sprites.js';
import { BATH, DYED, DYES, LUMP, basketsIn, hungIn, partAcross, poleIn, postsIn, railIn, sheetsIn, sunWay, vatIn, yardView } from './silk.js'; // prettier-ignore
import { inked, lengthOfSilk } from './silk-cloth.js';
import { GOAT_BITES, PINK, SUN, TRUNK_ENDS, elephantShade, elephantStands, goatNibbles, parakeetFlies, parakeetSits } from './silk-folk.js'; // prettier-ignore

const BREEZE = 9; // seconds that the wind takes to go through the silk
/** A number in whole steps: `many` of them to 1. */
const inSteps = (x, many) => Math.round(x * many) / many;

// ---------------- the wind ----------------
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
const breeze = (t, x) => 0.012 + 0.012 * Math.sin(t * 0.9 + x * 5) + 0.055 * swell((t - x * 2.2 + 13) % 13, 0.4, 1.8, 2.2, 4.4); // prettier-ignore

// ---------------- where they are, and what they do ----------------
const BACK = 3.4; // seconds after a win: by then the elephant is behind its silk again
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

// ---------------- shadows on the silk ----------------
const outlines = new WeakMap(); // an animal's dots -> where there are any: { x, y, w, h, at }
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
/** Take the sun from a length of silk z metres off (light: see lightBehind in js/silk.js) where somebody stands before it: an animal's dots that go at (i, j), `off` metres from us. */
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

// ---------------- the win: powder ----------------
// Its colours, each from its shaded side to where the sun is on it.
const CLOUDS = Object.fromEntries(['fuchsia', 'saffron', 'violet', 'rose'].map((dye) => [dye, inked(DYES[dye].slice(3, 10))])); // prettier-ignore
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
 * (w by h of them); near: a number for each of those, how near to us a puff is there; lumps: see `lumpy` in js/silk.js.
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
const STREAKS = [3, 4].map((own) => Float32Array.from({ length: 256 }, (_, n) => clamp(noise(n / 7, own, 77, 37) * 0.7 + noise(n / 2.6, own + 5, 77, 98) * 0.5 - 0.1))); // prettier-ignore
/** Draw the sunbeams that come in through the powder. air: see beams in js/silk.js; on: how far the yard is open (0 to 1). */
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
const PETALS = [[255, 181, 46], [244, 128, 31], [255, 215, 106], [255, 111, 184], [232, 52, 154]]; // prettier-ignore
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
const colourful = new WeakMap(); // an animal's dots -> the same with powder on them, for each amount of it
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

// ---------------- what moves in the yard ----------------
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
const FLAMES = [[255, 246, 196], [255, 206, 96], [255, 146, 52], [236, 84, 62], [178, 44, 92]]; // prettier-ignore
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

// ---------------- all of it ----------------
/** Silk Yard from its painted pictures (silkPictures), w by h dots: returns draw(ctx, t, win) (see js/pixel-stage.js). over: see yardView. */
export function silkPlay(w, h, pics, over) {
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
    stand(dusted(it, hides ? 0 : powdered, sizes.elephant, [-0.28, 0.75, 0.25]), ei, ej, elephant.z - 0.3, elephant.flip); // prettier-ignore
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

/** The theme's background (see js/pixel-stage.js). (Its pictures are painted by silkPictures in js/silk.js.) */
const silkYard = () => pixelStage({ theme: 'silk-yard', kind: 'silkYard', count: 3, play: silkPlay });

export const SILK_DESIGNS = { 'silk-yard': silkYard };
export const SILK_WINS = { 'silk-yard': pixelWin };
