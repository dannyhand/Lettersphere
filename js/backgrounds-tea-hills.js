// The background of Tea Hills: green hills with rows of tea round them on a misty morning, in pixel art. Red pandas pick
// the young leaves, mist drifts through the valleys, and now and then a little red train steams over the viaduct. The win:
// the mist lifts, the sun comes out over the hills, the train puffs by, and the red pandas throw their leaves in the air.
//
// The scene is painted once, in the mist and without it (js/tea-hills.js), and played on one small canvas
// (js/pixel-stage.js). What moves is put on with how far off it is, so it goes behind the hills by itself.
import { seeded } from './bg-kit.js';
import { pixelStage, pixelWin } from './pixel-stage.js';
import { clamp, colours, eased, mix, picture, steps, swell, unpacked } from './pixel-paint.js';
import { HEDGE, KINDS, MIST, PARTS, POSE, puffSize, railAt, teaView } from './tea-hills.js';

// ---------------- the train ----------------
// dot by dot, heading right. r, R, d: red, lit, in the shade; k, K: black, and its shine; g, G: brass; c, C: its cream
// roof; w, W: the windows; s, S: its wheels' rod, which goes round with them
const INKS = {
  r: '#c23a28',
  R: '#e9624a',
  d: '#8a2420',
  k: '#2a2622',
  K: '#57524a',
  g: '#f2c04a',
  G: '#fbe7a0',
  c: '#f3ead0',
  C: '#d8caa4',
  w: '#fbe39a',
  W: '#9fd0cf',
  s: '#b9b5a6',
};
const ENGINE = [
  '..............kkk...',
  'cccccc...g....kKk...',
  'CCCCCC..gGg...kKk...',
  '.d..r.RRRRRRRRRRRk..',
  '.dWWrRrrrrrgrrrrrKk.',
  '.dWWrrrrrrrgrrrrrKkG',
  '.drrrrddddddddddddk.',
  'kkkkkkkkkkkkkkkkkkkk',
  '.kKk.kKKk.kKKk.kKk.d',
  '.kkk.kKKk.kKKk.kkkdd',
  '......kk...kk.......',
];
const COACH = [
  '.ccccccccccccccc.',
  'CCCCCCCCCCCCCCCCC',
  'RRRRRRRRRRRRRRRRR',
  'rwwrwwrwwrwwrwwrr',
  'rwwrwwrwwrwwrwwrr',
  'dgggggggggggggggd',
  'drrrrrrrrrrrrrrrd',
  'kkkkkkkkkkkkkkkkk',
  '.kKk.kKk.kKk.kKk.',
  '..k...k...k...k..',
];
/** A picture of letters as its dots: [column, how far up from its foot, colour] each. */
const dotsOf = (rows, inks) =>
  rows.flatMap((row, j) => [...row].flatMap((c, i) => (inks[c] ? [[i, rows.length - 1 - j, inks[c]]] : [])));

/**
 * The train's way: how fast it goes (dots a second), how long it is, and after how many dots it comes round again (with a while in which
 * there's none). The front of its engine is in view as a picture of the scene is made (1 second in: see js/pixel-stage.js).
 */
function runOf(v) {
  const coaches = v.wide ? 5 : 3;
  const long = ENGINE[0].length + coaches * (COACH[0].length + 1);
  const speed = v.wide ? 26 : 13;
  const round = v.w + long + speed * 9;
  return { coaches, long, speed, round, from: v.w * (v.wide ? 0.9 : 0.84) - speed };
}
/** The column of the engine's front at a moment. In a win it goes once all the way round on top of that, so that at the end it's where it would have been. */
function frontAt(run, t, win) {
  const more = win == null ? 0 : run.round * eased(clamp((win - 0.25) / 3.5));
  return ((t * run.speed + run.from + more) % run.round) - 2;
}
/** The train on a picture, `x` the column of its front. */
function drawTrain(pic, v, run, art, x) {
  let at = Math.round(x) - ENGINE[0].length;
  const z = v.z - 1;
  /** One of its carriages. */
  const put = (dots, wide, bob) => {
    const y = railAt(v, at + wide / 2) - bob;
    for (const [i, up, c] of dots) pic.put(at + i, y - (up < 2 ? up - bob : up), z, c);
    return y;
  };
  const y = put(art.engine, ENGINE[0].length, 0);
  // (the rod between its wheels goes round: a dot up or down, and to and fro)
  const turn = Math.floor(x / 3) & 3;
  for (let i = 0; i < 7; i++)
    pic.put(at + 6 + i + [0, 1, 0, -1][turn], y - 1 - [0, 0, 1, 0][turn], z, art.rod);
  for (let n = 0; n < run.coaches; n++) {
    at -= COACH[0].length + 1;
    const low = put(art.coach, COACH[0].length, Math.floor(x / 9 + n * 1.7) % 5 === 0 ? 1 : 0);
    pic.put(at + COACH[0].length, low - 3, z, art.link); // (the coupling)
  }
}

/**
 * The steam: puffs that come out of the chimney one after another, stay behind, grow and thin out. Each is worked out from when it was born, so
 * it's right at any moment. In a win the train goes its own way: what it leaves behind then fades as the win ends, and
 * what would have been there without a win comes back.
 */
function drawSteam(pic, v, run, sheet, t, win) {
  const LIFE = 4.6;
  const every = 0.03; // (in a win, when it's in a hurry; on an ordinary trip it's one in twelve of those)
  const last = Math.floor(t / every);
  /** One puff, whose engine's front was at the column x when it was born. big: as large as it would be that much later. */
  const puff = (x, age, much, n, big = 0) => {
    const chimney = x - 4;
    if (chimney < -12 || chimney > v.w + 6) return;
    const f = age / LIFE;
    const y = railAt(v, chimney) - 11 - (Math.sqrt(f) * 17 - f * 3 + Math.sin(n * 2.3) * 2.5 * f) * v.size;
    const grown = 1 - (1 - Math.min(1, f + big)) ** 1.6;
    const kind = Math.min(KINDS - 1, Math.floor(grown * KINDS * (0.75 + ((n * 7) % 5) * 0.08)));
    const strong = (f < 0.25 ? 1 : 1.28 - f * 1.28) * much;
    const side = sheet.side;
    const [x0, y0] = [Math.round(chimney - age * 1.5 * v.size - side / 2), Math.round(y - side / 2)];
    const row = n & 1 ? side : 0;
    const q = Math.ceil(puffSize(kind) * v.size) + 1;
    const [a, b] = [Math.max(0, Math.floor(side / 2 - q)), Math.min(side, Math.ceil(side / 2 + q))];
    for (let j = a; j < b; j++)
      for (let i = a; i < b; i++) {
        const k = ((row + j) * sheet.w + kind * side + i) * 4;
        if (!sheet.dots[k + 3]) continue;
        const s = strong >= 1 ? 1 : steps(strong, x0 + i, y0 + j);
        if (s > 0) pic.put(x0 + i, y0 + j, v.z - 1.5, sheet.dots.subarray(k, k + 3), s);
      }
  };
  const ends = win == null ? 0 : clamp((4 - win) / 0.5);
  for (let n = last - Math.floor(LIFE / every); n <= last; n++) {
    const born = n * every;
    const age = t - born;
    if (born < -20 || age > LIFE) continue;
    const usual = ((n % 12) + 12) % 12 === 0;
    const then = win == null ? null : win - age; // (when in the win it was born; before it: less than 0)
    if (then == null || then < 0) {
      if (usual) puff(frontAt(run, born, null), age, 1, n);
      continue;
    }
    if (usual && ends < 1) puff(frontAt(run, born, null), age, 1 - ends, n);
    // (it's in a hurry: more steam, and larger clouds of it)
    puff(frontAt(run, born, then), age * 1.35, ends * 1.1, n, 0.14);
  }
}

// ---------------- mist ----------------

/** The dots of the window that a strip of mist may be seen on: [where in the picture, column, row of the strip] in one long list. */
function dotsBehind(v, map, strip, z) {
  const found = [];
  for (let j = 0; j < strip.h; j++) {
    const row = strip.top + j;
    if (row < 0 || row >= v.h) continue;
    for (let i = 0; i < v.w; i++) {
      const k = (row * v.w + i) * 4;
      if (!map[k] || unpacked(map[k]) >= z) found.push(k, i, j);
    }
  }
  return Int32Array.from(found);
}
/** Lay a strip over the picture. by: how far it has drifted; lift: how many rows it's up; much: how much of it there is. */
function drawMist(dots, w, strip, spots, by, lift, much) {
  const on = Math.round(by);
  for (let n = 0; n < spots.length; n += 3) {
    const [i, j] = [spots[n + 1], spots[n + 2] + lift];
    if (j >= strip.h) continue;
    const a = strip.dots[j * strip.w + ((((i - on) % strip.w) + strip.w) % strip.w)];
    if (a < 18) continue;
    const s = steps((a / 255) * much, i, spots[n + 2]);
    if (s <= 0) continue;
    const k = spots[n];
    dots[k] += (MIST[0] - dots[k]) * s;
    dots[k + 1] += (MIST[1] - dots[k + 1]) * s;
    dots[k + 2] += (MIST[2] - dots[k + 2]) * s;
  }
}

// ---------------- the red pandas ----------------

/** Which pose each is in: it picks a few leaves, looks round, and its tail swings. n: which one. In a win it throws its leaves up, and jumps. */
function poseAt(t, n, win) {
  if (win != null && win > 0.55 && win < 3.5) {
    const s = (win - 0.55 - n * 0.09) % 0.72;
    return s < 0 ? POSE.up : s < 0.1 ? POSE.throws : s < 0.42 ? POSE.cheers : POSE.sways;
  }
  const s = (t + n * 4.7) % 11;
  if (s < 3.6) return [POSE.still, POSE.lift, POSE.up, POSE.lift][Math.floor(s / 0.3) % 4]; // (picking)
  if (s < 3.9 || (s > 8 && s < 8.16) || (s > 8.4 && s < 8.56)) return POSE.shut;
  if (s < 6) return POSE.away;
  if (s < 7.4) return POSE.ahead;
  return [POSE.still, POSE.wag, POSE.still, POSE.back][Math.floor(s / 0.34) % 4];
}
/** How high it's off the ground, in a win (0 to 1). */
const hopAt = (win, n) =>
  win == null || win < 0.55 + n * 0.09 || win > 3.43 + n * 0.09
    ? 0
    : Math.abs(Math.sin(((win - 0.55 - n * 0.09) / 0.72) * Math.PI));
/** One of them on the picture. */
function drawPicker(pic, sheet, pose, up) {
  const { w, h, one, dots, x, y, z } = sheet;
  for (let j = 0; j < h; j++)
    for (let i = 0; i < one; i++) {
      const k = (j * w + pose * one + i) * 4;
      if (dots[k + 3]) pic.put(x + i, y + j - up, z, dots.subarray(k, k + 3));
    }
}
// two far off: just a few dots. Picking, and with their paws in the air
const SMALL = [
  ['.o..o.', '.rrrr.', 'grwkwr', 'bBrrr.', 'bBkkk.', 'bBkkk.'],
  ['.o..o.', 'krrrrk', 'krwkwr', 'bkrrk.', 'bBkkk.', 'bBkkk.'],
];
const SMALL_INKS = {
  o: '#fff6e0',
  r: '#c9501f',
  w: '#fff6e0',
  k: '#3a211b',
  g: '#cfe070',
  b: '#a87a3a',
  B: '#dcb26a',
};

// a leaf in the air, in four turns of it: l its lit side, d the other
const LEAF = [
  ['.ll', 'ld.'],
  ['lll', '.d.'],
  ['ll.', '.dl'],
  ['.l.', '.d.', '.d.'],
];
const YOUNG = [colours('#f4fbb4 #8fc02c'), colours('#e2f27e #6ea022'), colours('#fffbe0 #b4d23c')]; // (three sorts: each side of it)
/** The leaves that the red pandas throw up in a win: each flies, flutters down, and is gone. */
function drawLeaves(pic, sheets, v, win) {
  for (const [n, sheet] of sheets.entries())
    for (let m = 0; m < 4; m++) {
      const thrown = 0.62 + n * 0.09 + m * 0.72;
      const age = win - thrown;
      const life = Math.min(1.7, 3.95 - thrown); // (none is left as the win ends)
      if (age < 0 || age > life) continue;
      const r = seeded(40 + n * 9 + m);
      for (let p = 0; p < 13; p++) {
        const [way, up, late] = [r() * 2 - 1, 26 + r() * 46, r() * 6];
        const f = Math.min(1, age / 0.6);
        const down = Math.max(0, age - 0.55);
        const x =
          sheet.x +
          sheet.one * 0.5 +
          (way * (7 + f * 24) + Math.sin(age * 6 + late) * 3.2 * Math.min(1, down * 3)) * v.size;
        const y = sheet.y + 8 + (down * 19 - (1 - (1 - f) ** 2) * up) * v.size;
        const a = clamp((life - age) / 0.35);
        const [light, dark] = YOUNG[p % 3];
        // (it tumbles: one of four pictures)
        LEAF[Math.floor(age * 7 + late) & 3].forEach((row, j) =>
          [...row].forEach(
            (c, i) =>
              c !== '.' && pic.put(Math.round(x) + i, Math.round(y) + j, 0.5, c === 'l' ? light : dark, a)
          )
        );
      }
    }
}

// ---------------- light ----------------

/** Where the dew glitters: spots on the hedges close by, and when each does. */
function dewIn(v, map) {
  const r = seeded(21);
  const found = [];
  for (let n = 0; n < 4000 && found.length < (v.wide ? 46 : 22); n++) {
    const [i, j] = [Math.floor(r() * v.w), Math.floor(r() * v.h)];
    if (map[(j * v.w + i) * 4 + 1] === HEDGE) found.push([i, j, r() * 9, 3.5 + r() * 5]);
  }
  return found;
}
const DEW = [255, 255, 240];
/** The dew on a picture. */
function drawDew(pic, dew, t, more) {
  for (const [i, j, when, every] of dew) {
    const s = ((t + when) % (every / more)) / 0.66;
    if (s > 1) continue;
    const big = Math.sin(s * Math.PI);
    pic.put(i, j, 0.5, DEW, 0.5 + big * 0.5);
    if (big > 0.6)
      for (const [a, b] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ])
        pic.put(i + a, j + b, 0.5, DEW, 0.6);
  }
}
/** The beams that fan out from the sun in a win: how strong each dot of the sky and the hills may get (0 to 1), and round which beam it is. */
function beamsIn(v) {
  const [sx, sy] = v.sun;
  const low = Math.round(v.h * (v.wide ? 0.72 : 0.66));
  const found = { low, way: new Float32Array(v.w * low), much: new Float32Array(v.w * low) };
  for (let j = 0; j < low; j++)
    for (let i = 0; i < v.w; i++) {
      const far = Math.hypot(i - sx, j - sy) / v.size;
      found.way[j * v.w + i] = Math.atan2(j - sy, i - sx) * 9;
      found.much[j * v.w + i] = clamp(1 - far / (v.wide ? 250 : 190)) * clamp(far / 14) * 0.42;
    }
  return found;
}

// ---------------- all of it ----------------

/** Tea Hills from its painted pieces (teaPictures), w by h dots: returns draw(ctx, t, win) (see js/pixel-stage.js). */
export function teaPlay(w, h, [misty, clear, map, mist0, mist1, mist2, steam, ...red], look = {}) {
  const v = teaView(w, h, map.wheel, look);
  const pic = picture(w, h, map.dots);
  const { dots } = pic;
  const run = runOf(v);
  const inks = Object.fromEntries(Object.entries(INKS).map(([k, c]) => [k, mix(colours(c)[0], MIST, 0.06)]));
  const art = { engine: dotsOf(ENGINE, inks), coach: dotsOf(COACH, inks), rod: inks.s, link: inks.k };
  // (each bank of mist, and which dots of the picture it can be in front of)
  const veils = [mist0, mist1, mist2].map((strip, n) => ({
    strip,
    spots: dotsBehind(v, map.dots, strip, v.mists[n].z),
    speed: v.mists[n].speed,
  }));
  const pickers = red.filter((sheet) => sheet.w);
  // (the red pandas far off, in the colours they have through the haze)
  const small = map.small.map(([x, y, z, haze, flip]) => ({
    x: Math.round(x),
    y: Math.round(y),
    z,
    // (as they work, and with their arms up)
    art: SMALL.map((rows) =>
      dotsOf(
        flip ? rows.map((row) => [...row].reverse().join('')) : rows,
        Object.fromEntries(Object.entries(SMALL_INKS).map(([k, c]) => [k, mix(colours(c)[0], MIST, haze)]))
      )
    ),
  }));
  const dew = dewIn(v, map.dots);
  let beams = null; // (worked out for the first win)

  /** Put it all together for a moment. */
  return (ctx, t, win) => {
    dots.set(misty.dots);
    const gone = win == null ? 0 : eased(swell(win, 0.15, 1.15, 3.2, 3.98)); // (how far the mist has lifted)
    if (gone) {
      // the sun gets to the hills from the left to the right
      const from = clear.dots;
      for (let i = 0; i < w; i++) {
        const a = win < 2 ? eased(clamp((win - 0.15 - (i / w) * 0.45) / 0.6)) : gone;
        if (a <= 0) continue;
        for (let k = i * 4; k < dots.length; k += w * 4) {
          dots[k] += (from[k] - dots[k]) * a;
          dots[k + 1] += (from[k + 1] - dots[k + 1]) * a;
          dots[k + 2] += (from[k + 2] - dots[k + 2]) * a;
        }
      }
      beams ??= beamsIn(v);
      for (let j = 0, n = 0; j < beams.low; j++)
        for (let i = 0; i < w; i++, n++) {
          const way = beams.way[n];
          const a =
            beams.much[n] * gone * (0.5 + 0.5 * Math.sin(way + win * 0.5) * Math.sin(way * 1.7 - win * 0.3));
          if (a < 0.03) continue;
          const s = steps(a, i, j);
          if (s <= 0) continue;
          const k = n * 4;
          dots[k] += (255 - dots[k]) * s;
          dots[k + 1] += (253 - dots[k + 1]) * s;
          dots[k + 2] += (226 - dots[k + 2]) * s;
        }
    }
    /** The strips of mist, from one to another: as they lift, they thin out. */
    const mist = (a, b) => {
      for (let n = a; n < b; n++) {
        const { strip, spots, speed } = veils[n];
        const much = (1 - gone) * (0.94 + 0.06 * Math.sin(t * 0.5 + n * 2));
        const lift = win != null && win < 2 ? Math.round(gone * 22 * v.size) : 0;
        if (much > 0.04) drawMist(dots, w, strip, spots, t * speed + 40, lift, much);
      }
    };
    mist(0, 2);
    const x = frontAt(run, t, win);
    if (x > 0 && x < w + run.long) drawTrain(pic, v, run, art, x);
    drawSteam(pic, v, run, steam, t, win);
    mist(2, 3);
    drawDew(pic, dew, t, gone > 0.5 ? 2.2 : 1);
    // (those far off: now and then one lifts its arms, and in a win they all do, and hop)
    small.forEach(({ x: at, y, z, art: poses }, n) => {
      const cheers = win != null && win > 0.7 && win < 3.4;
      const up = cheers ? Math.round(hopAt(win, n + 3) * 2) : 0;
      const lifts = cheers ? 1 : (t + n * 3) % 7 < 0.5 ? 1 : 0;
      for (const [i, j, c] of poses[lifts]) pic.put(at + i, y - 1 - j - up, z, c);
    });
    pickers.forEach((sheet, n) =>
      drawPicker(pic, sheet, poseAt(t, n, win), Math.round(hopAt(win, n) * 0.42 * sheet.q))
    );
    if (win != null) drawLeaves(pic, pickers, v, win);
    pic.show(ctx);
  };
}

/** The theme's background (see js/pixel-stage.js). (Its pieces are painted by teaPictures in js/tea-hills.js.) */
const teaHills = () => pixelStage({ theme: 'tea-hills', kind: 'teaHills', count: PARTS, play: teaPlay });

export const TEA_DESIGNS = { 'tea-hills': teaHills };
export const TEA_WINS = { 'tea-hills': pixelWin };
