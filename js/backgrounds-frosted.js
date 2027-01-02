// The background of Frosted Window: a snowy garden at sunrise, seen through a window with ferns of ice on it, in pixel art.
// Snow falls, smoke rises from the cottage, the ice shimmers in an opal's colours, and two cardinals on a branch look round,
// puff little clouds of breath and sing. The win: frost races over the whole pane, and as it melts again, drops run down the glass
// and it's morning: the sun is up, and a flock of cardinals flies over the garden.
//
// The garden is painted once, at dawn and in the morning (js/frosted.js), and played on one small canvas
// (js/pixel-stage.js). The ice is laid over it dot by dot: each knows when it freezes, and when it has melted again.
import { seeded } from './bg-kit.js';
import { pixelStage, pixelWin } from './pixel-stage.js';
import { clamp, colours, eased, mix, picture, steps, swell } from './pixel-paint.js';
import { BEATS, PARTS, PARTS_OF_ICE, POSE, ROUND, chimneyOf, frostView, runsIn } from './frosted.js';

// ---------------- snow and smoke ----------------

/** The snowflakes: where each is at first, how far off, how fast it falls (dots a second) and how it sways. */
function flakesIn(v) {
  const r = seeded(18);
  // (one in six is close by, and a third of them are halfway)
  return Array.from({ length: v.wide ? 190 : 84 }, (_, n) => {
    const near = n % 6 === 0;
    const mid = !near && n % 2 === 0;
    return {
      x: r() * v.w,
      y: r() * v.h,
      z: near ? 13 : mid ? 62 : 104,
      speed: (near ? 17 : mid ? 10 : 6) * v.size * (0.8 + r() * 0.5),
      wide: 2 + r() * 4,
      when: r() * 6.28,
      big: near && r() < 0.5,
    };
  });
}
const FLAKE = [255, 255, 255];
/** Those on a picture. */
function drawSnow(pic, v, flakes, t) {
  for (const { x, y, z, speed, wide, when, big } of flakes) {
    const j = Math.round((y + t * speed) % (v.h + 4)) - 2;
    const i = Math.round((((x + t * 2.2 * v.size + Math.sin(t * 0.8 + when) * wide) % v.w) + v.w) % v.w);
    pic.put(i, j, z, FLAKE, 0.95);
    if (!big) continue;
    pic.put(i + 1, j, z, FLAKE, 0.8);
    pic.put(i, j + 1, z, FLAKE, 0.8);
    pic.put(i + 1, j + 1, z, FLAKE, 0.6);
  }
}
/** A little cloud, round (x, y): of smoke, or of breath. */
function drawCloud(pic, x, y, q, z, colour, much) {
  for (let j = Math.floor(y - q); j <= y + q; j++)
    for (let i = Math.floor(x - q); i <= x + q; i++) {
      const d = Math.hypot(i - x, (j - y) * 1.15) / q;
      if (d > 1) continue;
      const a = steps(much * (1.15 - d * d * 0.7), i, j);
      if (a > 0) pic.put(i, j, z, colour, a);
    }
}
const SMOKE = [255, 241, 236];
/** The smoke from the chimney. */
function drawSmoke(pic, v, [cx, cy], t) {
  const q = v.size;
  for (let n = 0; n < 11; n++) {
    const age = (t * 0.11 + n / 11) % 1;
    const x = cx + (Math.sin(age * 6 + t * 0.35) * 2.6 * age + age * 11) * q;
    drawCloud(
      pic,
      x,
      cy - age * 34 * q,
      (1.5 + age * 3.6) * q,
      101,
      SMOKE,
      (1 - age) * 0.8 * Math.min(1, age * 12)
    );
  }
}

// ---------------- the cardinals ----------------

/** A picture of a bird from its sheet, its middle at the dot (x, y). */
function drawBird(pic, sheet, pose, x, y, z) {
  const { w, h, one, dots } = sheet;
  const [left, top] = [Math.round(x) + sheet.x, Math.round(y) + sheet.y];
  for (let j = 0; j < h; j++)
    for (let i = 0; i < one; i++) {
      const k = (j * w + pose * one + i) * 4;
      if (dots[k + 3]) pic.put(left + i, top + j, z, dots.subarray(k, k + 3));
    }
}
const SONG = 8; // (each sings this long after its round began, in seconds: three whistles)
const CHEER = [1.75, 0.42, 4]; // (in a win they hop and sing: from when, how long a hop takes, and how many)
/** How far into its round a bird is, in seconds: the one begins it half a round after the other. */
const roundOf = (t, n) => (t + n * 6.5) % 15;
/** What the one or the other does at a moment: { pose, up (how high it hops, 0 to 1) }. */
function doesNow(t, n, win) {
  const cheer = win == null ? -1 : win - CHEER[0] - (n * CHEER[1]) / 2;
  if (cheer >= 0 && cheer < CHEER[1] * CHEER[2]) {
    const s = (cheer % CHEER[1]) / CHEER[1];
    return { pose: s < 0.5 ? POSE.sings : POSE.calls, up: Math.sin(s * Math.PI) };
  }
  // (as the frost comes, they look about them)
  if (win != null && win > 0.15 && cheer < 0)
    return { pose: win % 0.5 < 0.25 ? POSE.away : POSE.ahead, up: 0 };
  const s = roundOf(t, n);
  if (s > SONG && s < SONG + 2.1) {
    const whistle = (s - SONG) % 0.7;
    return { pose: whistle < 0.2 ? POSE.sings : whistle < 0.4 ? POSE.calls : POSE.still, up: 0 };
  }
  const up = s > 5.2 && s < 5.5 ? Math.sin(((s - 5.2) / 0.3) * Math.PI) * 0.6 : 0;
  if ((t + n * 1.3) % 3.7 < 0.14) return { pose: POSE.shut, up };
  if (s > 2.6 && s < 5.2) return { pose: POSE.away, up };
  if ((s >= 5.2 && s < 5.8) || (s > 12 && s < 12.4)) return { pose: POSE.flicks, up };
  return { pose: s >= 5.8 && s < SONG ? POSE.ahead : POSE.still, up };
}
// a note of their song: n, and two sorts of it
const NOTES = [
  ['..xx', '..x.', '..x.', 'xxx.', 'xxx.'],
  ['.xxxx', '.x..x', '.x..x', 'xx.xx', 'xx.xx'],
];
const INKS = [
  [198, 44, 66],
  [88, 84, 168],
];
/** The notes that rise from a bird as it sings: (x, y) is its beak, way: to which side it looks; since: how long ago it began (seconds), many: how many there are, much: how clear (0 to 1). */
function drawNotes(pic, v, [x, y], way, since, many, much) {
  for (let n = 0; n < many; n++) {
    const age = since - n * 0.4;
    if (age < 0 || age > 1.5) continue;
    // (one goes further out, the next further up)
    const i =
      Math.round(x + way * (3 + (n % 2 ? 0 : 6) + age * 7) * v.size + Math.sin(age * 5 + n) * 1.6) - 2;
    const j = Math.round(y - (4 + (n % 2 ? 7 : 0) + age * 13) * v.size);
    const a = clamp((1.5 - age) / 0.5) * much;
    NOTES[n % 2].forEach((row, b) =>
      [...row].forEach((c, e) => c === 'x' && pic.put(i + e, j + b, 5, INKS[n % 2], a))
    );
  }
}
/** A bird on its branch, with its breath and its song. */
function drawSinger(pic, v, sheet, n, t, win) {
  const [x, y, q] = v.birds[n];
  const way = n ? -1 : 1; // (to which side it looks)
  const { pose, up } = doesNow(t, n, win);
  const mid = y - q * 0.95 - up * q * 0.55;
  drawBird(pic, sheet, pose, x, mid, 11);
  const beak = [x + way * q * 1.35, mid - q * 0.5];
  // (what it does by itself makes way for a win, and comes back after it)
  const own = win == null ? 1 : clamp((0.45 - win) / 0.3) + clamp((win - 3.65) / 0.3);
  const breath = ((t + n * 2.3) % 4.9) / 1.3; // (it can be seen in the cold)
  if (breath < 1 && own)
    drawCloud(
      pic,
      beak[0] + way * (1 + breath * 5) * v.size,
      beak[1] - breath * 4 * v.size,
      (1 + breath * 2) * v.size,
      10,
      FLAKE,
      (1 - breath) * 0.95 * own
    );
  drawNotes(pic, v, beak, way, roundOf(t, n) - SONG, 5, own);
  if (win != null) drawNotes(pic, v, beak, way, win - CHEER[0] - n * 0.2, 4, clamp((3.95 - win) / 0.4));
}
/** The flock that flies over in a win: [when it's over the left edge (seconds), how high (parts of the window), how fast (windows a second), is it a hen?] each. */
const FLOCK = [
  [1.75, 0.34, 0.62, false],
  [1.86, 0.27, 0.64, true],
  [1.98, 0.4, 0.63, false],
  [2.1, 0.22, 0.66, false],
  [2.16, 0.33, 0.64, true],
  [2.3, 0.28, 0.67, false],
  [2.36, 0.42, 0.68, false],
  [2.46, 0.18, 0.7, true],
];
/** Those on a picture. */
function drawFlock(pic, v, sheets, win) {
  for (const [n, [from, high, fast, hen]] of FLOCK.entries()) {
    const gone = win - from;
    if (gone < 0) continue;
    const x = -14 * v.size + gone * fast * (v.w + 28 * v.size);
    if (x > v.w + 16 * v.size) continue;
    const y = v.h * high * (v.wide ? 0.95 : 1) - Math.sin(gone * 4 + n) * 4 * v.size;
    drawBird(pic, sheets[hen ? 1 : 0], Math.floor(win * 15 + n * 2.3) % BEATS.length, x, y, 20 + n * 0.4);
  }
}

// ---------------- the ice ----------------

const ICE = colours('#ffc6de #e9c4ff #c6cbff #aadcff #a2f0ee #bff8d4 #fff1c2 #ffd6c2');
/** The colours that an opal goes through, round and round, in ROUND steps: red, green, blue each. */
function opalRow() {
  const row = new Float32Array(ROUND * 3);
  for (let n = 0; n < ROUND; n++) {
    const m = (n / ROUND) * ICE.length;
    row.set(mix(ICE[Math.floor(m)], ICE[(Math.floor(m) + 1) % ICE.length], m % 1), n * 3);
  }
  return row;
}
/**
 * Lay ice over the picture (its list: see glaze in js/frosted.js). shift: how far its colours have gone round; frozen: how far
 * the frost has come (0 to 1), and melted: how far it's gone again (both null for the ice that's always there).
 */
function layIce(dots, list, opal, shift, frozen, melted) {
  for (let n = 0; n < list.length; n += PARTS_OF_ICE) {
    let a = 1;
    if (frozen != null) {
      a = (frozen - list[n + 7]) * 22;
      const left = (list[n + 8] - melted) * 16;
      if (left < a) a = left;
      if (a <= 0) continue;
      if (a > 1) a = 1;
    }
    const k = list[n];
    const p = ((list[n + 3] + shift) & (ROUND - 1)) * 3;
    const [keep, own] = [1 - a + a * list[n + 1], a * list[n + 2]];
    dots[k] = dots[k] * keep + opal[p] * own + list[n + 4] * a;
    dots[k + 1] = dots[k + 1] * keep + opal[p + 1] * own + list[n + 5] * a;
    dots[k + 2] = dots[k + 2] * keep + opal[p + 2] * own + list[n + 6] * a;
  }
}
/** Light that glitters on the ice: spots ([column, row]), each of them now and then. every: how long that takes, in seconds. */
function drawGlints(pic, spots, t, every, much = 1) {
  for (const [n, [i, j]] of spots.entries()) {
    const s = ((t / every + n * 0.618) % 1) * 5;
    if (s > 1) continue;
    const big = Math.sin(s * Math.PI) * much;
    pic.put(i, j, 1, FLAKE, big);
    for (const [a, b] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      pic.put(i + a, j + b, 1, FLAKE, big * 0.75);
      if (n % 3 === 0 && big > 0.6) pic.put(i + a * 2, j + b * 2, 1, FLAKE, 0.45);
    }
  }
}
const DROP = { light: [255, 255, 255], dark: [120, 146, 214], body: [214, 232, 255] };
/** The drops that run down the glass as the ice melts, each with the wet trail it leaves. */
function drawDrops(pic, v, runs, melted) {
  for (const [x, y, from, fast] of runs) {
    const j = Math.round(y + (melted - from) * fast);
    if (melted < from - 0.02 || melted >= 1.07) continue;
    /** Where its way down the glass is, in this row. */
    const at = (row) => x + Math.round(Math.sin(row / 9 + x) * 1.2);
    const long = Math.min(j - y, 34 * v.size);
    for (let n = 3; n < long; n++) {
      const a = (1 - n / long) * 0.5;
      pic.put(at(j - n), j - n, 2.5, DROP.light, a);
      pic.put(at(j - n) + 1, j - n, 2.5, DROP.dark, a * 0.34);
    }
    for (const [a, b, c] of [
      [0, -2, DROP.body],
      [-1, -1, DROP.light],
      [0, -1, DROP.body],
      [1, -1, DROP.dark],
      [-1, 0, DROP.light],
      [0, 0, DROP.body],
      [1, 0, DROP.dark],
      [-1, 1, DROP.body],
      [0, 1, DROP.body],
      [1, 1, DROP.dark],
      [0, 2, DROP.dark],
    ])
      pic.put(at(j) + a, j + b, 2.5, c, 0.92);
  }
}

// ---------------- the morning ----------------

/** The beams that fan out from the morning sun: how strong each dot may get (0 to 1), and round which beam it is. */
function beamsIn(v) {
  const [sx, sy] = v.suns[1];
  const low = Math.round(v.h * 0.78);
  const found = { low, way: new Float32Array(v.w * low), much: new Float32Array(v.w * low) };
  for (let j = 0; j < low; j++)
    for (let i = 0; i < v.w; i++) {
      const far = Math.hypot(i - sx, j - sy) / v.size;
      found.way[j * v.w + i] = Math.atan2(j - sy, i - sx) * 8;
      found.much[j * v.w + i] = clamp(1 - far / (v.wide ? 260 : 190)) * clamp(far / 14) * 0.46;
    }
  return found;
}
/** Those on a picture. */
function drawBeams(dots, w, beams, win, much) {
  for (let j = 0, n = 0; j < beams.low; j++)
    for (let i = 0; i < w; i++, n++) {
      const way = beams.way[n];
      const a =
        beams.much[n] * much * (0.5 + 0.5 * Math.sin(way + win * 0.5) * Math.sin(way * 1.7 - win * 0.3));
      if (a < 0.03) continue;
      const s = steps(a, i, j);
      if (s <= 0) continue;
      const k = n * 4;
      dots[k] += (255 - dots[k]) * s;
      dots[k + 1] += (250 - dots[k + 1]) * s;
      dots[k + 2] += (222 - dots[k + 2]) * s;
    }
}

// ---------------- all of it ----------------

/** Frosted Window from its painted pieces (frostPictures), w by h dots: returns draw(ctx, t, win) (see js/pixel-stage.js). */
export function frostPlay(w, h, [dawn, morning, map, usual, full, cock, hen, ...flying], look = {}) {
  const v = frostView(w, h, map.wheel, look);
  const pic = picture(w, h, map.dots);
  const { dots } = pic;
  const opal = opalRow();
  const flakes = flakesIn(v);
  const chimney = chimneyOf(v);
  const runs = v.glass ? runsIn(v) : [];
  let beams = null; // (worked out for the first win)

  /** Put it all together for a moment. */
  return (ctx, t, win) => {
    // it's morning from when the frost hides the garden until the win is nearly over
    const day = win == null ? 0 : eased(swell(win, 1.05, 1.45, 3.2, 3.96));
    if (day >= 1) dots.set(morning.dots);
    else dots.set(dawn.dots);
    if (day > 0 && day < 1)
      for (let k = 0; k < dots.length; k++) dots[k] += (morning.dots[k] - dots[k]) * day;
    drawSmoke(pic, v, chimney, t);
    if (day) {
      beams ??= beamsIn(v);
      drawBeams(dots, w, beams, win, day);
      drawFlock(pic, v, flying, win);
    }
    drawSnow(pic, v, flakes, t);
    drawSinger(pic, v, cock, 0, t, win);
    drawSinger(pic, v, hen, 1, t, win);
    const shift = Math.round(t * 30);
    layIce(dots, usual.dots, opal, shift, null, null);
    if (win == null) drawGlints(pic, map.glints, t, 6);
    else {
      const frozen = eased(clamp((win - 0.05) / 1.15)) * 1.06;
      const melted = clamp((win - 1.5) / 1.3) * 1.08;
      if (melted < 1.07) {
        layIce(dots, full.dots, opal, shift + Math.round(win * 130), frozen, melted);
        if (win > 0.6 && win < 1.9) drawGlints(pic, map.glitter, win, 1.3, swell(win, 0.6, 0.9, 1.5, 1.9));
        drawDrops(pic, v, runs, melted);
      }
      drawGlints(pic, map.glints, t, 6, clamp((win - 3) / 0.5) + clamp((0.4 - win) / 0.3));
    }
    pic.show(ctx);
  };
}

/** The theme's background (see js/pixel-stage.js). (Its pieces are painted by frostPictures in js/frosted.js.) */
const frosted = () => pixelStage({ theme: 'frosted-window', kind: 'frosted', count: PARTS, play: frostPlay });

export const FROST_DESIGNS = { 'frosted-window': frosted };
export const FROST_WINS = { 'frosted-window': pixelWin };
