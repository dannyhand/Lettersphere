/*! Frosted Window, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A garden under snow at sunrise, in pixel art, seen through a window with
// ferns of ice on it that shimmer like opals. Snow falls, the chimney smokes,
// and two cardinals on a branch look about and sing to each other. It's painted
// dot by dot, by a script, on small canvases.
//
// To use it in a project of your own, copy this file and frosted-window.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="frosted-window.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, cardinal } from './frosted-window.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = cardinal(200, 200); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, cardinal, pair, snowyGarden, frost, flying,
// iceFern, snowyCottage, snowyFir, meltingIce, snowyBranch, sunrise, snowfall.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. (Put on a page, it's painted and then played: see <frosted-window-view> below.) */
export const background = (W, H) =>
  `<div class="frosted-window frosted-window-scene" style="width:${fx(W)}px;height:${fx(H)}px">${view('scene', W, H, clamp(Math.round(H / LINES), 2, 8))}</div>`;

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. Frost races over
 * the whole pane. Then it melts and runs down the glass, the sun is up, and a
 * flock of cardinals flies over the garden.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  return place.querySelector('frosted-window-view')?.celebrate() ?? false;
}

const WIN_MS = 4000;

/** Does the device, or the page, ask for less motion? */
const still = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches || !!document.querySelector('.reduce-motion');

// ---------------- one thing at a time ----------------

/** A cardinal on a snowy branch, in a box of `w` x `h` px: it looks about, puffs in the cold, and sings. hen: the brown one. Its own win: it hops and sings. */
export const cardinal = (w, h, hen = false) => closeBy(hen ? 'hen' : 'cardinal', w, h);
/** Two cardinals who sing to each other, with the garden behind them, filling a box of `w` x `h` px. Their own win, like the garden's: the sun comes up, and a flock flies over. */
export const pair = (w, h) => filling('pair', w, h);
/** The garden under the snow, filling a box of `w` x `h` px. */
export const snowyGarden = (w, h) => filling('garden', w, h);
/** Ice on a window, filling a box of `w` x `h` px: it shimmers in the colours of an opal. Its own win: frost races over all of it, and melts. */
export const frost = (w, h) => filling('frost', w, h);
/** A cardinal that flies on the spot, `size` px across. Its own win: a whole flock. */
export const flying = (size) =>
  box(size, size, view('flying', size, size, clamp(Math.round(size / 40), 2, 12)));
/** A fern of ice, `size` px across. Its own win: it melts, and grows again. */
export const iceFern = (size) =>
  box(size, size, view('fern', size, size, clamp(Math.round(size / 58), 2, 8)));
/** The cottage under the snow with its lamps on and its chimney smoking, `size` px across. Its own win: the sun comes up. */
export const snowyCottage = (size) =>
  box(size, size, view('cottage', size, size, clamp(Math.round(size / 50), 2, 10)));
/** A fir with snow on its boughs, `size` px high. Its own win: the snow slides off. */
export const snowyFir = (size) =>
  box(size, size, view('fir', size, size, clamp(Math.round(size / 54), 2, 10)));
/** Ice that melts off a window and runs down it, again and again, filling a box of `w` x `h` px. Its own win: it freezes over, and melts again. */
export const meltingIce = (w, h) => filling('melting', w, h);
/** A branch with snow on it, across a box of `w` x `h` px. Its own win: a cardinal comes to sit on it, sings, and flies on. */
export const snowyBranch = (w, h) => closeBy('branch', w, h);
/** The sun coming up over the trees, filling a box of `w` x `h` px. Its own win: it's up. */
export const sunrise = (w, h) => filling('sunrise', w, h);
/** Snow coming down, filling a box of `w` x `h` px. Its own win: a flurry. */
export const snowfall = (w, h) => filling('snowfall', w, h);

// ---------------- how they're drawn ----------------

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

const SONG = 8;

const CHEER = [1.75, 0.42, 4];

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
 * Lay ice over the picture (its list: see glaze). shift: how far its colours have gone round; frozen: how far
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

/** Frosted Window from its painted pieces (frostPictures), w by h dots: returns draw(ctx, t, win). */
function frostPlay(w, h, [dawn, morning, map, usual, full, cock, hen, ...flying], look = {}) {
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

// each from dark to light
const RED = colours('#7a1024 #ab1a2c #d8303a #f2574c #ff8f74');

const BUFF = colours('#6e5560 #93767a #b99b92 #dcc0ac #f4dfca');

const BEAK = colours('#c2561f #ee7d2c #ffb05a');

const MASK = colours('#1f1524 #332438 #4b3850');

const INK = [22, 14, 26];

const GLOW = [255, 226, 190];

/**
 * A cardinal on a branch, as dots: [column, row, colour] from the middle of its body (rows go down).
 *   q      half its body's width, in dots
 *   hen    she's brown, with a little red
 *   flip   looks to the right
 *   look   how far its head is turned away, -1 to 1
 *   sing   is its beak open?
 *   shut   are its eyes shut?
 *   flick  how far its tail is up, 0 to 1
 */
function cardinalDots(
  q,
  { hen = false, flip = false, look = 0, sing = false, shut = false, flick = 0 } = {}
) {
  const s = partsSheet(q, { left: 2.1, up: 2.05, down: 1.5, seed: 3, light: flip ? -1 : 1 });
  const coat = hen ? BUFF : RED;
  const tail = [
    [0.55, -0.42],
    [1.25, -0.9 + flick * 0.3],
    [1.72, -1.24 + flick * 0.75],
  ];
  s.limb(tail, 0.24, 0.17, RED, hen ? 0.02 : 0.14);
  s.ball(0.12, -0.06, 0.98, 0.88, coat, { rough: 0.08 });
  s.ball(-0.28, -0.24, 0.62, 0.62, coat, { dim: -0.1 });
  // its wing, a little darker, with the tips of its long feathers
  s.ball(0.5, -0.06, 0.62, 0.42, hen ? RED : coat, { dim: hen ? 0.08 : 0.2, turned: -0.42 });
  const feathers = [
    [0.55, -0.22],
    [1.08, -0.56],
  ];
  s.limb(feathers, 0.16, 0.08, hen ? BUFF : coat, 0.3);
  const hx = -0.46 + look * 0.2;
  const lift = sing ? 0.08 : 0;
  const crest = [
    [hx - 0.34, 0.9 + lift],
    [hx + 0.34, 1.72 + lift * 2],
    [hx + 0.42, 0.72],
  ];
  s.corner(crest, hen ? RED : coat, 0.04);
  s.ball(hx, 0.64 + lift, 0.54, 0.48, coat, { dim: -0.04 });
  s.ball(hx - 0.34, 0.5 + lift, 0.24, 0.27, MASK, { dim: hen ? -0.3 : 0 });
  /** Its beak, or half of it: with its tip this high. */
  const beak = (top, tip, low) =>
    s.corner(
      [
        [hx - 0.36, top + lift],
        [hx - 0.86, tip + lift],
        [hx - 0.36, low + lift],
      ],
      BEAK
    );
  if (sing) {
    beak(0.82, 0.78, 0.52);
    beak(0.5, 0.26, 0.28);
  } else beak(0.74, 0.5, 0.34);
  s.edges(GLOW, INK, 0.4, 0.3);
  const [ex, ey] = [Math.round((hx - 0.06) * q), -Math.round((0.72 + lift) * q)];
  if (shut) for (const i of q > 6 ? [0, 1] : [0]) s.put(ex + i, ey + 1, INK);
  else {
    for (const i of q > 6 ? [0, 1] : [0]) for (const j of [0, 1]) s.put(ex + i, ey + j, INK);
    s.put(ex + (flip ? 1 : 0), ey, [255, 255, 255]);
  }
  // its feet
  for (const x of [-0.22, 0.12])
    for (let n = 0; n < 2; n++) s.put(Math.round(x * q), Math.round(0.9 * q) + n, MASK[1]);
  return s.list(flip);
}

/** A cardinal in the air, as dots: beat: where its wings are, 1 (up) to -1 (down). The rest as above. */
function flyingDots(q, beat, { hen = false, flip = false } = {}) {
  const s = partsSheet(q, { left: 2.4, up: 2, down: 2, seed: 5, light: flip ? -1 : 1 });
  const coat = hen ? BUFF : RED;
  /** A wing, from its shoulder to its tip: near us, or on the far side. */
  const wing = (near) => {
    const [x, y] = [0.1 + (near ? 0 : 0.18), 0.22];
    const tip = [x + 0.85 - Math.abs(beat) * 0.35, y + beat * 1.45 + (near ? 0 : 0.12)];
    const back = [x + 0.95, y + beat * 0.35 - 0.1];
    s.corner([[x - 0.42, y], tip, back], hen ? RED : coat, near ? 0.06 : 0.26);
    s.limb(
      [[x - 0.3, y + 0.02], [(x + tip[0]) / 2 - 0.2, (y + tip[1]) / 2], tip],
      0.17,
      0.09,
      hen ? RED : coat,
      near ? -0.04 : 0.2
    );
  };
  wing(false);
  s.limb(
    [
      [0.6, 0],
      [1.25, -0.02],
      [2, 0.1],
    ],
    0.26,
    0.2,
    RED,
    0.12
  );
  s.ball(0, 0, 0.95, 0.5, coat, { rough: 0.05 });
  s.corner(
    [
      [-0.98, 0.5],
      [-0.28, 0.98],
      [-0.4, 0.3],
    ],
    hen ? RED : coat,
    0.04
  );
  s.ball(-0.82, 0.24, 0.42, 0.38, coat, { dim: -0.05 });
  s.ball(-1.1, 0.16, 0.2, 0.22, MASK, { dim: hen ? -0.3 : 0 });
  s.corner(
    [
      [-1.14, 0.34],
      [-1.62, 0.12],
      [-1.14, 0],
    ],
    BEAK
  );
  wing(true);
  s.edges(GLOW, INK, 0.34, 0.26);
  s.put(Math.round(-0.86 * q), -Math.round(0.32 * q), INK);
  return s.list(flip);
}

// each from dark to light, at dawn and in the morning
const SKY = [
  colours('#6fa2dd #8ab4e6 #a7c1ec #c2c5ef #ddc2ea #f4bfd9 #ffc8bf #ffdab0 #ffeec6'),
  colours('#4f9fe6 #6fb4ee #92c8f3 #b4daf6 #d2e8f7 #eeeee4 #ffebbe #ffeab0 #fff2c6'),
];

const SNOW = [
  colours('#7d8ccb #94a3d9 #acb9e5 #c4ceef #dbdff7 #f0ecfb #fffaf6'),
  colours('#86ade6 #a3c3f0 #c0d8f7 #d8e8fc #ecf4fe #fbfaf6 #ffffff'),
];

const FARTREE = [
  colours('#9db4dd #aebfe5 #c2cdee #d8daf5 #eee5f8'),
  colours('#9fc2ea #b6d2f2 #cfe2f8 #e6f0fb #fffdf4'),
];

const FIR = [colours('#4d6f95 #5f87a6 #79a2b6 #9abfc6'), colours('#3c7c84 #4f9692 #6db2a6 #96cfbe')];

const WOOD = [colours('#6c5f86 #87779c #a592b0 #c5b2c6'), colours('#8a6a78 #a98690 #c9a9a6 #e8d2c4')];

const BARK = [colours('#4b3c5c #66526f #846c82 #a68c97'), colours('#5a4250 #7a5a62 #9f7a78 #c9a696')];

const CLAY = [colours('#8d7ba6 #a894ba #c6b2cd #e0cfdd'), colours('#b48a92 #d0a6a4 #e6c4b8 #f8e2d0')];

const WARM = [colours('#f0955a #ffb866 #ffd98a #fff3c0'), colours('#9cc4e0 #b9d8ea #d8ecf4 #f4fbff')];

const FRAME = colours('#a9a6d0 #c1bfe2 #d8d6ef #eceaf8 #fbf9ff');

const SUN = [255, 250, 226];

const LAND = 1;

const GLASS = 2;

/**
 * Where the two cardinals have their feet ([column, row] each) so that nothing is in front of their faces, at any size of window. On a wide one that's
 * above the letter wheel, where there's nothing else. On a phone on its side, and on a small one, they're at the wheel's shoulders: there the
 * crossword comes down to the wheel, but the wheel's round. And on other tall windows there's a strip between the two.
 * size: how big the scene is drawn (1: for a phone of 412x883 px).
 */
function perches(w, h, wheel, size, wide, sideways) {
  if (wide && !sideways)
    return [
      [w * 0.708, h * 0.246],
      [w * 0.9, h * 0.236],
    ];
  const [cx, cy, q] = wheel;
  const { small, end, low } = roomBeside(wheel, h);
  if (sideways) return [-1, 1].map((side) => [cx + side * q * 0.84, low(q * 0.84, 6 * size) - 1.5]);
  const aside = small ? (w < h / 2 ? 0.24 : 0.225) : w > h * 0.9 ? 0.16 : w > h * 0.6 ? 0.14 : 0.2;
  // (a cardinal is 21 dots tall, with its crest)
  const y = Math.min(
    low(w * (0.5 - aside), 6 * size) - 1.5,
    Math.max(cy - q - 3.5 * size, end + 21.4 * size)
  );
  return [
    [w * aside, y],
    [w * (1 - aside), y - 0.6 * size],
  ];
}

/** The branches they sit on, each as [its points ([x, y, half how thick]), its depth, and a number of its own]. */
function branchesFor(w, h, size, birds, wide, sideways, from) {
  if (wide && !sideways)
    return [
      [
        [
          [w + 4, h * 0.245, 3.4 * size],
          [w * 0.9, h * 0.262, 2.7 * size],
          [w * 0.77, h * 0.25, 2 * size],
          [w * 0.66, h * 0.272, 1.3 * size],
          [w * 0.6, h * 0.262, 0.6 * size],
        ],
        12,
        5,
      ],
      [
        [
          [w * 0.86, h * 0.258, 1.6 * size],
          [w * 0.8, h * 0.19, 1.1 * size],
          [w * 0.76, h * 0.165, 0.5 * size],
        ],
        12.5,
        7,
      ],
      [
        [
          [w * 0.74, h * 0.252, 1.3 * size],
          [w * 0.69, h * 0.33, 0.8 * size],
          [w * 0.665, h * 0.36, 0.4 * size],
        ],
        12.5,
        9,
      ],
    ];
  const [[xl, y], [xr]] = birds;
  const long = sideways || y > h * 0.64 ? 0.62 : 1; // (shorter where the wheel is right beside them)
  /** A spot on a branch: this far from the bird on it and below its feet, in the scene's own size. */
  const at = (x, i, j, thick) => [x + i * size, y + j * size, thick * size];
  const right = [
    [w + 3, y, 2.8 * size],
    at(xr, 8.3, 3, 2.2),
    at(xr, -16.5 * long, 0.6, 1.5),
    at(xr, -33 * long * long, 4, 0.7),
  ];
  const left = [
    [from, y + (sideways ? 15 : 3.5) * size, 2.4 * size],
    at(xl, -8.3, 1.2, 1.8),
    at(xl, 13.8 * long, 3.5, 1),
    at(xl, 22 * long, 1.8, 0.5),
  ];
  if (!sideways)
    return [
      [right, 12, 5],
      [left, 12, 8],
    ];
  // (it has a longer way to go here: from the post in the middle of the window, with a bend in it, and a twig)
  const far = xl - 8.3 * size - from;
  left.splice(
    1,
    0,
    [from + far * 0.3, y + 9 * size, 2.3 * size],
    [from + far * 0.66, y + 6.5 * size, 2 * size]
  );
  const twig = [
    [from + far * 0.36, y + 8.5 * size, 1.4 * size],
    [from + far * 0.56, y - 2 * size, size],
    [from + far * 0.62, y - 9 * size, 0.5 * size],
  ];
  return [
    [right, 12, 5],
    [left, 12, 8],
    [twig, 12.5, 11],
  ];
}

/**
 * Where things are, on a picture w by h dots: where the garden ends and the sky begins (`line`), the sun (at dawn, and later), the cardinals (`birds`:
 * the spot each has its feet on, how big it is, and how it looks: see cardinalDots) and their branches, the house, the window's panes and bars, and the
 * spots on the glass that stay clear (`clear`: [x, y, half how wide, half how tall]). wheel: where the letter wheel is, in dots, and how many px a dot
 * is: [column, row, half its width, px]. look: what's different, for another view of it (glass: false: without the window).
 */
function frostView(w, h, wheel = wheelIn(w, h), look = {}) {
  const wide = wheel[0] > w * 0.53;
  const sideways = wide && wheel[0] + wheel[2] > w - 12; // (a phone on its side: the wheel is at the window's edge)
  const size = wide ? h / 267 : Math.min(w / 138, h / 270);
  const line = Math.round(h * (wide ? 0.46 : 0.5));
  const [cock, hen] = perches(w, h, wheel, size, wide, sideways);
  const birds = [
    [...cock, (wide ? 9.5 : 8) * size, { flip: true }],
    [...hen, (wide ? 9 : 7.6) * size, { hen: true }],
  ];
  const thick = Math.round(4 * size);
  const half = Math.round(2.4 * size);
  const post = Math.round(w * 0.487);
  const rail = Math.round(cock[1] + (cock[1] > h * 0.64 ? 13 : 17) * size);
  return {
    w,
    h,
    wide,
    size,
    line,
    birds,
    branches: branchesFor(w, h, size, birds, wide, sideways, wide ? post : -3),
    thick,
    bar: wide ? [post - half, 0, post + half + 1, h] : [0, rail - half, w, rail + half + 1],
    panes: wide
      ? [
          [thick, thick, post - half, h - thick],
          [post + half, thick, w - thick, h - thick],
        ]
      : [
          [thick, thick, w - thick, rail - half],
          [thick, rail + half, w - thick, h - thick],
        ],
    clear: [
      ...birds.map(([x, y, q]) => [x, y - q, 19 * size, 16 * size]),
      ...(wide
        ? [
            [w * 0.553, h * 0.47, 21 * size, 20 * size],
            [w * 0.537, line - 24 * size, 15 * size, 14 * size],
          ]
        : [[w * 0.5, cock[1] - size, 40 * size, 12 * size]]),
    ],
    house: wide
      ? [Math.round(w * 0.553), Math.round(h * 0.505)]
      : [Math.round(w * 0.27), Math.round(h * 0.532)],
    suns: wide
      ? [
          [w * 0.535, line - 24 * size],
          [w * 0.6, line - 62 * size],
        ]
      : [
          [w * 0.76, line - 14 * size],
          [w * 0.7, line - 60 * size],
        ],
    glass: true,
    ...look,
  };
}

/** Where the chimney's top is: its middle. */
const chimneyOf = ({ house: [x, y], size: q }) => [
  x + Math.round(Math.round(13 * q) * 0.55) + 2 * q,
  y - Math.round(10 * q) - Math.round(5 * q) - 9 * q,
];

/** The sky, and the sun: at dawn and in the morning. */
function sky(s, v) {
  const q = 7.5 * v.size;
  for (let j = 0; j < v.h; j++)
    for (let i = 0; i < v.w; i++) {
      const long = noise(i / (46 * v.size), j / (5.5 * v.size), 7);
      const streak = clamp((long - 0.56) * 3.4) * clamp(1 - Math.abs(j / v.line - 0.55) * 1.7); // (a few long thin clouds, lit from below)
      // (its colour here at dawn, and once the sun is up)
      const both = v.suns.map(([sx, sy], n) => {
        const d = Math.hypot(i - sx, (j - sy) * (n ? 1 : 1.25));
        const near = clamp(1 - d / (v.size * (v.wide ? 170 : 105)));
        const light =
          clamp(j / v.line) ** 1.2 * (n ? 0.5 : 0.62) +
          near ** 1.3 * (n ? 0.55 : 0.42) +
          streak * (n ? 0.3 : 0.17);
        const c = shade(SKY[n], light, i, j, 1);
        const big = q * (n ? 1.15 : 1);
        return d < big ? SUN : d < big * 1.5 ? mix(c, SUN, 0.55) : c;
      });
      s.put(i, j, 1e6, 0, ...both);
    }
}

/** A rounded tree far off, white with frost: its foot at (x, y). */
function farTree(s, x, y, rx, ry, z, own) {
  for (let j = Math.floor(y - ry * 2.1); j <= y; j++)
    for (let i = Math.floor(x - rx * 1.15); i <= x + rx * 1.15; i++) {
      const [a, b] = [(i - x) / rx, (j - (y - ry)) / ry];
      if (Math.hypot(a, b) + (noise(i / 2.1, j / 2.1, own) - 0.5) * 0.42 > 1) continue;
      const n = 0.52 + a * 0.16 - b * 0.3 + (noise(i / 1.7, j / 1.5, own + 3) - 0.5) * 0.5;
      s.put(i, j, z, LAND, ...FARTREE.map((list) => shade(list, n, i, j, 0.8)));
    }
}

/** A fir with snow on its boughs: its foot at (x, y), `tall` dots high. */
function fir(s, x, y, tall, z, own) {
  const tiers = Math.max(3, Math.round(tall / 7));
  for (let n = 0; n < tiers; n++) {
    const t = n / tiers; // (0: the lowest)
    const foot = y - tall * (0.08 + t * 0.84);
    const top = foot - (tall / tiers) * 1.75;
    const half = tall * 0.31 * (1 - t * 0.82) || 1;
    for (let j = Math.floor(top); j <= foot; j++) {
      const d = (j - top) / (foot - top);
      const wide = half * d ** 0.85;
      for (let i = Math.floor(x - wide); i <= x + wide; i++) {
        const side = (i - x) / half;
        if (j > foot - Math.abs(side) * 1.6 + (noise(i / 1.5, n, own) - 0.5) * 2.4) continue;
        const snow = d < 0.55 + (noise(i / 2, j / 2 + n * 9, own + 1) - 0.5) * 0.7;
        const both = [0, 1].map((k) =>
          snow ? shade(SNOW[k], 0.66 + side * 0.3, i, j, 0.7) : shade(FIR[k], 0.35 + side * 0.3, i, j, 0.7)
        );
        s.put(i, j, z - n * 0.001, LAND, ...both);
      }
    }
  }
  for (let j = Math.floor(y - tall * 0.1); j <= y; j++)
    for (let i = -1; i <= 0; i++) s.put(Math.round(x) + i, j, z, LAND, BARK[0][1], BARK[1][1]);
}

/** How high the snow lies in a column, for one of the garden's banks: its row, how much that goes up and down, and its own noise. */
const bank = (v, i, row, big, own) => row + (noise(i / (34 * v.size), 1.5, own) - 0.5) * big * 2;

/** The snow: bank behind bank, blue in the shade, warm where the sun comes over their tops. */
function snowfield(s, v) {
  const rows = v.wide
    ? [
        [0.47, 5, 109, 3],
        [0.53, 8, 90, 5],
        [0.64, 12, 40, 8],
        [0.8, 14, 18, 13],
      ]
    : [
        [0.505, 4, 109, 3],
        [0.55, 6, 90, 5],
        [0.635, 9, 40, 8],
        [0.79, 12, 18, 13],
      ];
  for (const [row, big, z, own] of rows)
    for (let i = 0; i < v.w; i++) {
      /** How high it lies, this many columns on. */
      const up = (n) => bank(v, i + n, row * v.h, big * v.size, own);
      const y = up(0);
      const slope = up(2) - up(-2);
      for (let j = Math.max(0, Math.round(y)); j < v.h; j++) {
        const drift = cloudy(i / (22 * v.size), j / (7 * v.size), own) - 0.5;
        const sparkle = chance(i, j, own + 40) > 0.9965;
        // (the same for the snow)
        const both = v.suns.map(([sx], k) => {
          if (sparkle) return [255, 255, 255];
          const toSun = clamp(1 - Math.abs(i - sx) / (v.w * 0.55));
          const down = Math.min(0.42, ((j - y) / (26 * v.size)) * 0.4);
          const n = j - y < 1.5 ? 1 : 0.84 - down - slope * 0.1 + drift * 0.34 + toSun * 0.1;
          const c = shade(SNOW[k], n, i, j, 0.9);
          // (the sun's warmth on the edges of the banks)
          if (j - y >= 3.5 * v.size || toSun <= 0.1) return c;
          return mix(c, [255, 222, 190], steps(toSun * (1 - (j - y) / (4 * v.size)) * (k ? 0.5 : 0.8), i, j));
        });
        s.put(i, j, z, LAND, ...both);
      }
    }
}

/** A picket fence with snow on it, along the row `at(i)`, from one column to another. */
function fence(s, v, x0, x1, at, z) {
  const tall = Math.round(11 * v.size);
  for (let i = Math.round(x0); i <= x1; i++) {
    const y = Math.round(at(i));
    const m = (((i - Math.round(x0)) % 5) + 5) % 5;
    for (const rail of [0.34, 0.72])
      for (let j = 0; j < 2; j++)
        s.put(i, y - Math.round(tall * rail) + j, z + 0.1, LAND, WOOD[0][j ? 0 : 2], WOOD[1][j ? 0 : 2]);
    if (m > 2) continue;
    const top = y - tall + (m === 1 ? 0 : 1);
    const own = m === 2 ? 3 : m ? 2 : 1;
    for (let j = top; j <= y + 2; j++)
      s.put(i, j, z, LAND, ...[0, 1].map((k) => (j < top + 2 ? SNOW[k][6] : WOOD[k][own])));
  }
}

/** A cottage at the end of the garden, with its lamps still on: its foot in the middle at (x, y). */
function cottage(s, v, [x, y], z) {
  const q = v.size;
  const [half, wall] = [Math.round(13 * q), Math.round(10 * q)];
  /** A dot of it in both lights: of these shades (two lists), n light, or if `one` is given that one of them. */
  const put = (i, j, far, lists, n, one) =>
    s.put(
      x + i,
      y - j,
      far,
      LAND,
      ...lists.map((list) => (one === undefined ? shade(list, n, x + i, y - j, 0.6) : list[one]))
    );
  for (let i = -half; i <= half; i++) {
    for (let j = 0; j < wall; j++) put(i, j, z, CLAY, 0.62 + (i / half) * 0.28 - (1 - j / wall) * 0.1);
    // the roof, thick with snow, its eaves over the walls
    const rise = Math.round((1 - Math.abs(i) / (half + 3 * q)) * 11 * q);
    for (let j = 0; j <= rise; j++)
      put(i, wall + j, z - 0.3, SNOW, (j ? 0.64 : 0.2) + (i / half) * 0.34 + (j / (rise || 1)) * 0.2);
  }
  for (const side of [-1, 1])
    for (let n = 1; n <= 3; n++)
      for (let j = 0; j < 2; j++)
        put(side * (half + n), wall + j, z - 0.3, SNOW, 0, j ? (side < 0 ? 4 : 6) : side < 0 ? 1 : 3);
  // windows and a door
  const pane = Math.round(5 * q);
  for (const a of [-0.62, 0.34])
    for (let j = 0; j < pane; j++)
      for (let i = 0; i < pane; i++) {
        const bar = i === Math.floor((5 * q) / 2) || j === Math.floor((5 * q) / 2);
        put(
          Math.round(a * half) + i,
          Math.round(0.28 * wall) + j,
          z - 0.6,
          bar ? WOOD : WARM,
          0,
          bar ? 1 : j > 2.5 * q ? 3 : 2
        );
      }
  for (let j = 0; j < Math.round(7 * q); j++)
    for (let i = 0; i < Math.round(4 * q); i++) put(i - Math.round(2 * q), j, z - 0.6, WOOD, 0, i ? 1 : 0);
  // the chimney
  const [cx, cy] = [Math.round(half * 0.55), wall + Math.round(5 * q)];
  for (let j = 0; j < Math.round(8 * q); j++)
    for (let i = 0; i < Math.round(4 * q); i++)
      put(cx + i, cy + j, z - 0.6, j > 6 * q ? SNOW : CLAY, 0, j > 6 * q ? 6 : i ? 1 : 0);
}

/** A bare branch with snow lying on it, through these points ([x, y, half how thick]). */
function branch(s, pts, z, own) {
  for (let n = 1; n < pts.length; n++) {
    const [a, b] = [pts[n - 1], pts[n]];
    const many = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2);
    for (let m = 0; m <= many; m++) {
      const [x, y, q] = [0, 1, 2].map((c) => a[c] + ((b[c] - a[c]) * m) / many);
      const reach = Math.ceil(q);
      for (let j = -reach; j <= reach; j++)
        for (let i = -reach; i <= reach; i++) {
          if (Math.hypot(i, j) > q) continue;
          const [px, py] = [Math.round(x + i), Math.round(y + j)];
          s.put(
            px,
            py,
            z,
            LAND,
            ...BARK.map((list) => shade(list, 0.42 - (j / (q || 1)) * 0.34, px, py, 0.6))
          );
        }
      const snow = q * 0.7 + 0.8 + noise(x / 3.4, n, own) * 2.3 * Math.min(1, q);
      if (q <= 0.5 || noise(x / 7, n + 4, own + 2) <= 0.2) continue;
      for (let j = 0; j < snow; j++) {
        const light = j > snow - 1.6 ? 6 : 4;
        s.put(Math.round(x), Math.round(y - q - j), z - 0.1, LAND, SNOW[0][light], SNOW[1][light]);
      }
    }
  }
}

/** A bar of the window's frame, painted white: from one corner to the other. */
function bar(s, x0, y0, x1, y1) {
  const upright = y1 - y0 > x1 - x0;
  for (let j = Math.max(0, Math.round(y0)); j < Math.min(s.h, y1); j++)
    for (let i = Math.max(0, Math.round(x0)); i < Math.min(s.w, x1); i++) {
      const t = upright ? (i - x0) / (x1 - x0) : (j - y0) / (y1 - y0);
      const grainy = (noise(i / (upright ? 2 : 16), j / (upright ? 16 : 2), 6) - 0.5) * 0.14;
      s.put(i, j, 2, GLASS, shade(FRAME, (t < 0.2 ? 0.95 : t > 0.78 ? 0.16 : 0.66) + grainy, i, j, 0.5));
    }
}

/**
 * An ice fern. grid: how much ice each dot has (0 to 1); `when`: when it gets there (in dots grown).
 * It grows from (x, y) this way, `long` dots, curling by `curl` (radians in all). Its fronds stand off its stem like the
 * barbs of a feather, with clear glass between them, and the big ones have little barbs of their own.
 */
function fern({ w, h, grid, when }, x, y, way, long, curl, r, from = 0) {
  /** Ice on a dot. */
  const put = (px, py, much, t) => {
    const [i, j] = [Math.round(px), Math.round(py)];
    if (i < 0 || j < 0 || i >= w || j >= h) return;
    const k = j * w + i;
    if (much > grid[k]) grid[k] = much;
    if (t < when[k]) when[k] = t;
  };
  let [px, py, a] = [x, y, way];
  const gap = long > 34 ? 4 : 3;
  for (let n = 0; n < long; n++) {
    const t = n / long;
    a += (curl / long) * (0.3 + t * 1.7);
    px += Math.cos(a);
    py += Math.sin(a);
    put(px, py, 1, from + n);
    if (t < 0.4 && long > 24) put(px + Math.cos(a + 1.57) * 0.9, py + Math.sin(a + 1.57) * 0.9, 1, from + n);
    if (n % gap) continue;
    for (const side of [-1, 1]) {
      const own = long * 0.4 * Math.sin(Math.PI * Math.min(1, 0.2 + t * 0.8)) * (0.82 + r() * 0.3);
      let [fx, fy, b] = [px, py, a + side * 0.92];
      for (let m = 0; m < own; m++) {
        b -= side * 0.03;
        fx += Math.cos(b);
        fy += Math.sin(b);
        put(fx, fy, m / own < 0.6 ? 0.8 : 0.55, from + n + m);
        if (gap > 3 && m > 1 && m % 3 === 2 && m < own * 0.8)
          put(fx + Math.cos(a) * 1.1, fy + Math.sin(a) * 1.1, 0.5, from + n + m + 1);
      }
    }
  }
}

/** How far a spot is from the nearest edge of the pane it's in (less than 0: it's on the frame), in dots. */
function fromEdge(v, i, j) {
  let best = -1;
  for (const [x0, y0, x1, y1] of v.panes) best = Math.max(best, Math.min(i - x0, x1 - i, j - y0, y1 - j));
  return best;
}

/**
 * The ice on the glass: `grid`: how much each dot has, `when`: when it gets there, and `rim`: how thick the breath is that lies round it.
 * full: in a win, all over the panes. Otherwise it's big ferns in the corners, smaller ones along the edges, and clear in the middle and round the spots
 * that stay so (see frostView).
 */
function freeze(v, full) {
  const { w, h, size: q } = v;
  const ice = {
    w,
    h,
    grid: new Float32Array(w * h),
    when: new Float32Array(w * h).fill(1e9),
    rim: new Float32Array(w * h),
  };
  const r = dice(full ? 77 : 23);
  const more = full ? 1.9 : 1;
  for (const [x0, y0, x1, y1] of v.panes) {
    /** Ferns along one side of a pane, leaning away from its corners. */
    const along = (ax, ay, bx, by, way, long, lean) => {
      const far = Math.hypot(bx - ax, by - ay);
      const many = Math.max(2, Math.round(far / ((full ? 21 : 17) * q)));
      for (let n = 0; n <= many; n++) {
        const t = clamp((n + (r() - 0.5) * 0.6) / many, 0.015, 0.985);
        const corner = Math.abs(t - 0.5) * 2; // (1 in a corner)
        const own = long * more * (0.42 + corner ** 2.4 * 0.75) * (0.7 + r() * 0.55);
        const turn = (0.5 - t) * lean + (r() - 0.5) * 0.5;
        fern(
          ice,
          ax + (bx - ax) * t,
          ay + (by - ay) * t,
          way + turn,
          own,
          (turn > 0 ? -1 : 1) * (0.5 + r() * 1.5),
          r,
          r() * 6
        );
      }
    };
    const reach = Math.min(x1 - x0, y1 - y0);
    along(x0, y0, x0, y1, 0, reach * 0.27, 1.1);
    along(x1, y0, x1, y1, Math.PI, reach * 0.27, -1.1);
    along(x0, y1, x1, y1, -Math.PI / 2, reach * 0.3, -1.1);
    along(x0, y0, x1, y0, Math.PI / 2, reach * 0.2, 1.1);
    if (full)
      // and in between, ever further from the edges
      for (let n = 0; n < ((x1 - x0) * (y1 - y0)) / (150 * q * q); n++) {
        const [x, y] = [x0 + r() * (x1 - x0), y0 + r() * (y1 - y0)];
        const far = fromEdge(v, x, y);
        const way = Math.atan2((y0 + y1) / 2 - y, (x0 + x1) / 2 - x) + (r() - 0.5) * 2;
        fern(ice, x, y, way, (12 + r() * 18) * q, (r() - 0.5) * 3, r, far * 0.95);
      }
  }
  // the breath on the glass: a rim along the frame, or all of it
  for (let j = 0, k = 0; j < h; j++)
    for (let i = 0; i < w; i++, k++) {
      const far = fromEdge(v, i, j);
      if (far < 0) continue;
      const lump = (noise(i / 5, j / 5, 17) - 0.5) * 7;
      if (full) {
        ice.rim[k] = 1.25 + (cloudy(i / 9, j / 9, 61) - 0.5) * 0.5;
        ice.when[k] = Math.min(ice.when[k], far * 1.05 + lump * 1.5 + 8);
      } else ice.rim[k] = clamp(1 - (far / q + lump) / 9);
    }
  if (full) return ice;
  for (const [cx, cy, rx, ry] of v.clear)
    for (let j = Math.max(0, Math.floor(cy - ry * 1.5)); j < Math.min(h, cy + ry * 1.5); j++)
      for (let i = Math.max(0, Math.floor(cx - rx * 1.5)); i < Math.min(w, cx + rx * 1.5); i++) {
        const d = Math.hypot((i - cx) / rx, (j - cy) / ry) + (noise(i / 4, j / 4, 51) - 0.5) * 0.5;
        if (d > 1.25) continue;
        const k = j * w + i;
        ice.rim[k] *= clamp((d - 0.9) * 2.8);
        if (d < 1) ice.grid[k] = 0;
      }
  return ice;
}

/** How much ice there is round each dot: the mean of the dots up to `far` away. */
function spread(grid, w, h, far) {
  const [rows, out] = [new Float32Array(w * h), new Float32Array(w * h)];
  const many = far * 2 + 1;
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      let n = 0;
      for (let a = -far; a <= far; a++) n += grid[j * w + clamp(i + a, 0, w - 1)];
      rows[j * w + i] = n / many;
    }
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      let n = 0;
      for (let a = -far; a <= far; a++) n += rows[clamp(j + a, 0, h - 1) * w + i];
      out[j * w + i] = n / many;
    }
  return out;
}

const PARTS_OF_ICE = 9;

const ROUND = 1024;

/**
 * The ice as a list, { w (how many dots), h: 1, dots }: for each dot PARTS_OF_ICE numbers. Which dot it is (times 4); how much is left of what's behind
 * it; how much it has of its own colour in the row of an opal's, and where in that row it is (0 to ROUND); what white (red, green, blue) comes on
 * top of that; when it freezes; and when it has melted again (both 0 to 1). warm: how far the sun gets, for its light on the ice.
 */
function glaze(v, ice, full) {
  const { w, h, grid, rim, when } = ice;
  const soft = spread(grid, w, h, Math.round(3.4 * v.size));
  const [sx, sy] = v.suns[full ? 1 : 0];
  const last = full ? Math.min(w, h) * 0.56 + 14 : 1;
  const runs = full ? runsIn(v) : [];
  const out = [];
  for (let j = 0, k = 0; j < h; j++)
    for (let i = 0; i < w; i++, k++) {
      if (fromEdge(v, i, j) < 0) continue;
      const breath = steps(clamp((soft[k] - 0.05) * 0.95) * 0.5 + rim[k] * 0.62, i, j);
      const thin = Math.min(0.97, breath); // (how much of what's behind it the breath on the glass hides)
      const much = grid[k] ? (grid[k] > 0.7 ? 0.96 : 0.74) : 0; // (and the fern on top of that)
      // (a fine blue line under the thickest stems, so that they stand off the snow)
      const under = j && !grid[k] && grid[k - w] > 0.7 ? (grid[k - w] > 0.9 ? 0.4 : 0.22) : 0;
      if (thin < 0.02 && !much && !under) continue;
      const near = clamp(1 - Math.hypot(i - sx, j - sy) / (120 * v.size)) * 0.34;
      const white = grid[k] > 0.9 ? 0.72 : grid[k] > 0.7 ? 0.3 : 0.1;
      const left = (1 - thin) * (1 - much) * (1 - under);
      const film = (0.84 * thin * (1 - much) + (1 - white) * (1 - near) * much) * (1 - under);
      const pale = (0.16 * thin * (1 - much) + white * (1 - near) * much) * (1 - under) * 255;
      const warm = near * much * (1 - under);
      const at = (i * 0.7 + j) / (76 * v.size) + (cloudy(i / 30, j / 30, 5) - 0.5) * 1.3;
      let melts = 1;
      if (full) {
        // it melts from where the sun stands, and round the (warm) birds; and drops that run down take the ice on their way with them
        let far = Math.hypot(i - sx, (j - sy) * 0.8) / (Math.max(w, h) * 0.8);
        for (const [x, y, big] of v.birds)
          far = Math.min(far, Math.max(0, Math.hypot(i - x, (j - y + big) * 1.1) / big - 2) / 9 + 0.1);
        melts = clamp(far + (cloudy(i / 11, j / 15, 71) - 0.5) * (far < 0.16 ? 0.16 : 0.5));
        for (const [x, y, from, fast] of runs)
          if (Math.abs(i - x - Math.round(Math.sin(j / 9 + x) * 1.2)) < 1.6 && j > y)
            melts = Math.min(melts, from + (j - y) / fast);
      }
      out.push(
        k * 4,
        left,
        film,
        (((at % 1) + 1) % 1) * ROUND,
        pale + warm * 255 + under * 112,
        pale + warm * 244 + under * 126,
        pale + warm * 222 + under * 200,
        full ? clamp(when[k] / last) : 0,
        melts
      );
    }
  return { w: out.length / PARTS_OF_ICE, h: 1, dots: Float32Array.from(out) };
}

/** The drops that run down the glass as the ice melts: [column, the row each begins at, when (0 to 1), and how many rows it goes in all that time]. */
function runsIn(v) {
  const r = dice(91);
  const many = Math.round(v.w / (11 * v.size));
  // (spread out evenly, each a little to the side of its place)
  return Array.from({ length: many }, (_, n) => {
    const x = Math.round(((n + 0.2 + r() * 0.6) / many) * v.w);
    return [x, Math.round(v.h * (0.04 + r() * 0.5)), 0.05 + r() * 0.45, v.h * (1.3 + r() * 1.2)];
  });
}

/** Where the ice glitters: spots on its thickest stems, [column, row] each. */
function glintsIn(v, ice, many) {
  const r = dice(31);
  const found = [];
  for (let n = 0; n < 9000 && found.length < many; n++) {
    const [i, j] = [Math.floor(r() * v.w), Math.floor(r() * v.h)];
    if (ice.grid[j * v.w + i] > 0.75 && fromEdge(v, i, j) > 1) found.push([i, j]);
  }
  return found;
}

// how one can look while it sits (see cardinalDots), and where its wings are when it flies: POSE says which is which
const POSES = [
  {},
  { shut: true },
  { look: 1 },
  { look: -0.6 },
  { sing: true },
  { sing: true, shut: true, flick: 1 },
  { flick: 1 },
];

const POSE = { still: 0, shut: 1, away: 2, ahead: 3, sings: 4, calls: 5, flicks: 6 };

const BEATS = [1, 0.45, -0.3, -0.9, -0.2, 0.5];

/** Pictures of a bird next to each other, from their dots: { w, h, dots, one (how wide each is), x, y (where its left top corner goes, from its middle) }. */
function sheetOf(poses) {
  let [x0, y0, x1, y1] = [0, 0, 0, 0];
  for (const dots of poses)
    for (const [i, j] of dots)
      [x0, y0, x1, y1] = [Math.min(x0, i), Math.min(y0, j), Math.max(x1, i), Math.max(y1, j)];
  const [one, h] = [x1 - x0 + 1, y1 - y0 + 1];
  const w = one * poses.length;
  const dots = new Uint8ClampedArray(w * h * 4);
  // (one beside the other)
  poses.forEach((list, n) => {
    for (const [i, j, c] of list) {
      const k = ((j - y0) * w + n * one + i - x0) * 4;
      dots.set(c, k);
      dots[k + 3] = 255;
    }
  });
  return { w, h, dots, one, x: x0, y: y0 };
}

/** Paint the garden: the sky, the trees far off, the snow, the cottage, the firs and the fence. */
function garden(s, v) {
  const { w, h, size: q } = v;
  sky(s, v);
  const r = dice(12);
  // far trees, in two rows, and the snow
  const rows = v.wide
    ? [
        [26, 0.462, 15, 400, 3],
        [17, 0.478, 19, 350, 5],
      ]
    : [
        [12, 0.5, 12, 400, 3],
        [8, 0.515, 15, 350, 5],
      ];
  for (const [many, row, big, z, own] of rows)
    for (let n = 0; n < many; n++) {
      const x = ((n + 0.5 + (r() - 0.5) * 0.9) / many) * w;
      const reach = big * (0.6 + r() * 0.6) * q;
      farTree(s, x, h * row + 3, reach * 0.62, reach * 0.72, z - r(), own * 20 + n);
    }
  snowfield(s, v);
  cottage(s, v, v.house, 100);
  const firs = v.wide
    ? [
        [0.628, 0.52, 44, 3],
        [0.665, 0.53, 28, 5],
        [0.8, 0.51, 46, 7],
        [0.84, 0.53, 32, 9],
        [0.06, 0.53, 50, 11],
        [0.115, 0.55, 34, 13],
        [0.93, 0.56, 62, 15],
        [0.38, 0.515, 36, 17],
      ]
    : [
        [0.045, 0.545, 34, 3],
        [0.53, 0.54, 26, 5],
        [0.95, 0.56, 42, 7],
      ];
  for (const [x, y, tall, n] of firs) fir(s, x * w, y * h, tall * q, 85 - n * 0.1, n);
  if (v.wide)
    for (const [a, b] of [
      [0.02, 0.5],
      [0.5, 0.99],
    ])
      fence(s, v, w * a, w * b, (i) => bank(v, i, 0.6 * h, 5 * q, 5), 60);
}

/**
 * Paint the scene, in pieces: the garden at dawn, and in the morning; the map of what's where (see `plate`), with the letter wheel's place and where the ice
 * glitters; the ice that's always there; the ice of a win; and the cardinals: the two on their branches, and two that fly.
 */
function* frostPictures(w, h, wheel = wheelIn(w, h), look = {}) {
  const v = frostView(w, h, wheel, look);
  const s = plate(w, h, 2);
  garden(s, v);
  for (const one of v.branches) branch(s, ...one);
  if (v.glass)
    for (const one of [
      v.bar,
      [0, 0, w, v.thick],
      [0, h - v.thick, w, h],
      [0, 0, v.thick, h],
      [w - v.thick, 0, w, h],
    ])
      bar(s, ...one);
  const [dawn, morning, map] = s.pictures;
  const [usual, full] = v.glass ? [freeze(v, false), freeze(v, true)] : [];
  yield dawn;
  yield morning;
  yield {
    ...map,
    wheel,
    glints: usual ? glintsIn(v, usual, v.wide ? 60 : 30) : [],
    glitter: full ? glintsIn(v, full, v.wide ? 150 : 70) : [],
  };
  const none = { w: 0, h: 1, dots: new Float32Array(0) };
  yield usual ? glaze(v, usual, false) : none;
  yield full ? glaze(v, full, true) : none;
  for (const [, , size, look] of v.birds)
    yield sheetOf(POSES.map((pose) => cardinalDots(size, { ...look, ...pose })));
  for (const hen of [false, true])
    yield sheetOf(BEATS.map((beat) => flyingDots((v.wide ? 6 : 5) * v.size, beat, { hen, flip: true })));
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

/** About where the letter wheel is on a picture of w by h dots, if nobody says (for trying a scene out): [column, row, half its width]. */
const wheelIn = (w, h) => (w > h * 1.15 ? [w * 0.772, h * 0.583, h * 0.262] : [w / 2, h * 0.787, w * 0.4]);

/**
 * Where there's room for a face in a tall window, however big a level's crossword is (tools/claude/room.py shows it). wheel: where the letter
 * wheel is, [column, row, half its width, px to a dot]; h: how many rows the window has. Gives { small: a short phone?, end: the row that the
 * crossword comes down to at most, low(off, half): the lowest row to stand on beside the wheel, clear of it, `off` to the side of its
 * middle, for something that reaches `half` towards it }.
 */
function roomBeside([, cy, q, px = 3], h) {
  const small = h * px <= 700; // (in a taller window there's a strip of 66 px between the crossword and the wheel; here it's 19)
  return {
    small,
    end: cy - q - (small ? 19 : 66) / px,
    /** How low something can stand beside the wheel: on its round edge, there. */
    low: (off, half) => cy - Math.sqrt(Math.max(0, q * q - Math.max(0, off - half) ** 2)),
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

/**
 * Where the letter wheel is on a canvas that fills a window of W x H px, in its dots of `dot` px:
 * [column, row, half its width, px to a dot].
 */
function wheelOn(W, H, dot) {
  const [x, y, q] = letterSpot(W, H);
  return [(x - (W - Math.ceil(W / dot) * dot) / 2) / dot, y / dot, q / dot, dot];
}

/** How far (x, y) is from the line from a to b, and how far along that line: [far, 0 to 1]. */
function toLine(x, y, [ax, ay], [bx, by]) {
  const [dx, dy] = [bx - ax, by - ay];
  const t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1));
  return [Math.hypot(x - ax - dx * t, y - ay - dy * t), t];
}

/**
 * A sheet to put an animal together on. q: how many dots to one of its sizes; left and up: how far it reaches from its
 * point to either side and upwards (in those sizes), down: and downwards. light: -1 for light from the left, 1 from the right.
 */
function partsSheet(q, { left, up, down, seed = 1, light = -1 }) {
  const [l, u] = [Math.ceil(q * left), Math.ceil(q * up)];
  const [w, h] = [l * 2 + 1, u + Math.ceil(q * down)];
  const dots = new Array(w * h).fill(null);
  const sheet = {
    dots,
    /** Go over the dots between these places: each(k, x, y, i, j). */
    over(x0, x1, y0, y1, each) {
      for (let j = Math.max(0, Math.floor(u - y1 * q)); j <= Math.min(h - 1, Math.ceil(u - y0 * q)); j++)
        for (let i = Math.max(0, Math.floor(l + x0 * q)); i <= Math.min(w - 1, Math.ceil(l + x1 * q)); i++)
          each(j * w + i, (i - l) / q, (u - j) / q, i, j);
    },
    /** A round part in these shades (dark to light). dim: darker by that much; rough: how ragged its edge is; turned: in radians. */
    ball(cx, cy, rx, ry, list, { dim = 0, rough = 0, turned = 0 } = {}) {
      const [c, s] = [Math.cos(turned), Math.sin(turned)];
      const r = Math.max(rx, ry) * (1 + rough);
      // (each dot that's in it)
      sheet.over(cx - r, cx + r, cy - r, cy + r, (k, x, y, i, j) => {
        const [dx, dy] = [x - cx, y - cy];
        const [a, b] = [(dx * c + dy * s) / rx, (dy * c - dx * s) / ry];
        const d = Math.hypot(a, b) + (rough ? (noise(i / 1.3, j / 1.3, seed) - 0.5) * rough : 0);
        if (d > 1) return;
        const deep = Math.sqrt(Math.max(0, 1 - d * d));
        dots[k] = shade(
          list,
          0.46 + (dx / rx) * 0.2 * light + (dy / ry) * 0.24 + deep * 0.12 - dim,
          i,
          j,
          0.55
        );
      });
    },
    /** A limb along these points, from r0 to r1 thick. */
    limb(pts, r0, r1, list, dim = 0) {
      const r = Math.max(r0, r1);
      for (let n = 1; n < pts.length; n++) {
        const [a, b] = [pts[n - 1], pts[n]];
        sheet.over(
          Math.min(a[0], b[0]) - r,
          Math.max(a[0], b[0]) + r,
          Math.min(a[1], b[1]) - r,
          Math.max(a[1], b[1]) + r,
          // (each dot that's near enough to the line)
          (k, x, y, i, j) => {
            const [d, t] = toLine(x, y, a, b);
            const own = r0 + (r1 - r0) * ((n - 1 + t) / (pts.length - 1));
            if (d > own) return;
            const [mx, my] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
            dots[k] = shade(
              list,
              0.42 + ((y - my) / own) * 0.3 + ((x - mx) / own) * 0.16 * light - dim,
              i,
              j,
              0.5
            );
          }
        );
      }
    },
    /** A flat three-cornered part: an ear, a beak, a crest. */
    corner([a, b, c], list, dim = 0) {
      const [xs, ys] = [0, 1].map((n) => [a[n], b[n], c[n]]);
      /** On which side of the line from p to e a place is. */
      const side = (p, e, x, y) => (e[0] - p[0]) * (y - p[1]) - (e[1] - p[1]) * (x - p[0]);
      // (each dot that's on the same side of all three)
      sheet.over(Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys), (k, x, y, i, j) => {
        const [d, e, f] = [side(a, b, x, y), side(b, c, x, y), side(c, a, x, y)];
        if (!((d >= 0 && e >= 0 && f >= 0) || (d <= 0 && e <= 0 && f <= 0))) return;
        const mid = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3];
        dots[k] = shade(list, 0.5 + (x - mid[0]) * 0.5 * light + (y - mid[1]) * 0.35 - dim, i, j, 0.5);
      });
    },
    /** Light on the edges that face it, and a dark line along those that don't: do this last, before the face. */
    edges(glow, dark, much = 0.42, deep = 0.38) {
      const was = dots.slice();
      for (let k = 0; k < w * h; k++) {
        if (!was[k]) continue;
        const i = k % w;
        const [a, b] = [i > 0 && was[k - 1], i < w - 1 && was[k + 1]];
        const [lit, unlit] = light < 0 ? [a, b] : [b, a];
        if (!lit || !(k >= w && was[k - w])) dots[k] = mix(was[k], glow, much);
        else if (!unlit || !(k + w < w * h && was[k + w])) dots[k] = mix(was[k], dark, deep);
      }
    },
    /** One dot, counted from the animal's point (rows go down). */
    put(i, j, c) {
      const k = (j + u) * w + i + l;
      if (i + l >= 0 && i + l < w && k >= 0 && k < w * h) dots[k] = c;
    },
    /** All of it, as [column, row, colour] from its point. flip: the other way round. */
    list(flip = false) {
      const out = [];
      for (let k = 0; k < w * h; k++)
        if (dots[k]) out.push([(flip ? -1 : 1) * ((k % w) - l), Math.floor(k / w) - u, dots[k]]);
      return out;
    },
  };
  return sheet;
}

// ---------------- what there is to show ----------------

/** Something seen from close by, in large dots, that fills a box of w x h px. */
const closeBy = (what, w, h) =>
  box(w, h, view(what, w, h, clamp(Math.round(Math.min(w, h) / 48), 2, 12)), 'frosted-window-cut');
/** How far the morning has come in something's own win (0 to 1, and back again). */
const dayIn = (win) => (win == null ? 0 : eased(swell(win, 0.15, 0.9, 3.1, 3.9)));
/** Between two pictures of the same: `much` of the way from one to the other. */
function between2(out, a, b, much) {
  for (let k = 0; k < out.length; k++) out[k] = a[k] + (b[k] - a[k]) * much;
  return out;
}
/** For SHOWS: a cardinal on its branch; for its win it hops and sings. n: which of the two (1: the hen). */
const perched = (n) => ({
  /** It does what it does in the scene. */
  play(w, h) {
    const pic = bare(w, h);
    // (there's room in front of it for what it sings)
    const m = Math.min(w, h);
    const [x, foot, q] = [w / 2 + m * (n ? 0.09 : -0.09), h / 2 + m * 0.28, m * 0.215];
    const v = {
      size: m / 52,
      birds: [
        [x, foot, q],
        [x, foot, q],
      ],
    };
    const sheet = sheetOf(POSES.map((pose) => cardinalDots(q, { flip: !n, hen: n > 0, ...pose })));
    const s = plate(w, h);
    const ends = [
      [-3, foot + m * 0.05, m * 0.05],
      [w * 0.34, foot + m * 0.045, m * 0.042],
      [w * 0.7, foot + m * 0.03, m * 0.032],
      [w * 0.95, foot + m * 0.075, m * 0.014],
    ];
    branch(s, n ? ends.map(([i, ...more]) => [w - i, ...more]) : ends, 12, 5);
    /** Draw it for a moment. */
    return (ctx, t, win) => {
      pic.begin(s.pictures[0].dots);
      drawSinger(pic, v, sheet, n, t, win == null ? null : Math.min(win + 1.6, 3.99));
      pic.show(ctx);
    };
  },
});
/**
 * For SHOWS: a part of the scene. tall: how much higher it's painted than there's room for, and from: where what's seen of it
 * starts (a share of that). look(w, h): what's different in it (see frostView).
 */
const part = (tall, from, look) => ({
  /** Its pictures. */
  paint: (w, h) => frostPictures(w, Math.round(h * tall), undefined, look(w, Math.round(h * tall))),
  /** Plays it, moved up by what isn't seen. */
  play(w, h, pics) {
    const high = Math.round(h * tall);
    const draw = frostPlay(w, high, pics, look(w, high));
    /** Draw it for a moment. */
    return (ctx, t, win) =>
      draw({ putImageData: (paper) => ctx.putImageData(paper, 0, -Math.round(high * from)) }, t, win);
  },
});
/** Without the window, and without anyone on a branch. */
const outside = (more) => ({
  glass: false,
  clear: [],
  branches: [],
  birds: [
    [-99, -99, 4, {}],
    [-99, -99, 4, {}],
  ],
  ...more,
});
/** For SHOWS: something by itself, painted once by draw(plate, w, h), at dawn and in the morning, which comes for its win. over(pic, t, win): what moves. */
const inBoth = (draw, over = () => {}) => ({
  /** It in both lights. */
  paint(w, h) {
    const s = plate(w, h, 2);
    draw(s, w, h);
    return s.pictures.slice(0, 2);
  },
  /** Shows it. */
  play(w, h, [dawn, morning]) {
    const pic = bare(w, h);
    const now = new Uint8ClampedArray(dawn.dots);
    /** Draw it for a moment. */
    return (ctx, t, win) => {
      pic.begin(win == null ? dawn.dots : between2(now, dawn.dots, morning.dots, dayIn(win)));
      over(pic, t, win);
      pic.show(ctx);
    };
  },
});
/** The view of a window that's all glass, with the garden behind it. */
const iceOnly = (w, h) =>
  outside({
    glass: true,
    size: h / 110,
    line: Math.round(h * 0.46),
    panes: [[0, 0, w, h]],
    bar: [-9, -9, -9, -9],
    thick: 0,
    house: [-99, -99],
    suns: [
      [w * 0.5, h * 1.5],
      [w * 0.5, h * 0.42],
    ],
  });
/** Where the cottage is by itself, and how big. */
const lone = (w, h) => ({ w, h, size: w / 35, house: [Math.round(w * 0.47), Math.round(h * 0.86)] });
const SHOWS = {
  // (all of it, as in the game: what's in it keeps clear of where the letter wheel would be)
  scene: {
    paint: (w, h, { W, H, dot }) => frostPictures(w, h, wheelOn(W, H, dot)),
    play: (w, h, pics) => frostPlay(w, h, pics),
  },
  cardinal: perched(0),
  hen: perched(1),
  pair: part(1.75, 0.16, (w, h) => {
    const [q, y] = [h / 130, h * 0.56];
    const [a, b] = [w / 2 - 25 * q, w / 2 + 27 * q];
    return outside({
      size: h / 190,
      wide: false,
      line: Math.round(h * 0.5),
      birds: [
        [a, y, 9.5 * q, { flip: true }],
        [b, y + 1.5 * q, 9 * q, { hen: true }],
      ],
      branches: [
        [
          [
            [w + 4, y + 6 * q, 3.4 * q],
            [b + 8 * q, y + 5 * q, 2.9 * q],
            [w / 2, y + 2.6 * q, 2.2 * q],
            [a - 6 * q, y + 3 * q, 1.5 * q],
            [a - 30 * q, y + 7 * q, 0.6 * q],
          ],
          12,
          5,
        ],
      ],
      house: [-99, -99],
      suns: [
        [w * 0.5, h * 0.46],
        [w * 0.5, h * 0.3],
      ],
    });
  }),
  garden: part(1.75, 0.27, (w, h) =>
    outside({
      wide: true,
      size: h / 215,
      line: Math.round(h * 0.46),
      house: [Math.round(w * 0.24), Math.round(h * 0.505)],
      suns: [
        [w * 0.5, h * 0.4],
        [w * 0.52, h * 0.34],
      ],
    })
  ),
  sunrise: part(1.95, 0.02, (w, h) =>
    outside({
      wide: true,
      size: h / 190,
      line: Math.round(h * 0.5),
      house: [-99, -99],
      suns: [
        [w * 0.52, h * 0.335],
        [w * 0.52, h * 0.2],
      ],
    })
  ),
  frost: part(1, 0, iceOnly),
  flying: {
    /** It flies on the spot; for its win a flock comes by. */
    play(w, h) {
      const pic = bare(w, h);
      const [big, ...small] = [
        [h * 0.2, false],
        [h * 0.1, false],
        [h * 0.1, true],
      ].map(([q, hen]) => sheetOf(BEATS.map((beat) => flyingDots(q, beat, { hen, flip: true }))));
      /** Draw it for a moment. */
      return (ctx, t, win) => {
        pic.begin();
        drawBird(
          pic,
          big,
          Math.floor(t * (win == null ? 9 : 13)) % BEATS.length,
          w * 0.5 + Math.sin(t * 1.1) * w * 0.04,
          h * 0.52 - Math.sin(t * 2.3) * h * 0.05,
          10
        );
        if (win != null)
          for (let n = 0; n < 9; n++)
            drawBird(
              pic,
              small[n % 3 ? 0 : 1],
              Math.floor(win * 14 + n * 2.3) % BEATS.length,
              w * (-0.25 + (win - n * 0.17) * 0.62),
              h * (0.14 + ((n * 0.37) % 0.8)) - Math.sin(win * 4 + n) * h * 0.04,
              20 + n
            );
        pic.show(ctx);
      };
    },
  },
  fern: {
    /** It shimmers; for its win it melts, and grows again. */
    play(w, h) {
      const pic = bare(w, h);
      const opal = opalRow();
      const ice = { w, h, grid: new Float32Array(w * h), when: new Float32Array(w * h).fill(1e9) };
      const r = dice(9);
      fern(ice, w * 0.24, h * 0.98, -1.25, h * 1.12, 0.75, r);
      fern(ice, w * 0.3, h * 0.98, -0.5, h * 0.62, -0.9, r, h * 0.16);
      fern(ice, w * 0.16, h * 0.98, -1.95, h * 0.5, 0.9, r, h * 0.1);
      const last = h * 1.45;
      /** Draw it for a moment. */
      return (ctx, t, win) => {
        pic.begin();
        const grown =
          win == null
            ? last
            : win < 0.9
              ? last * (1 - eased(win / 0.9))
              : last * eased(clamp((win - 1) / 2.2));
        for (let j = 0, k = 0; j < h; j++)
          for (let i = 0; i < w; i++, k++) {
            const much = ice.grid[k];
            if (!much || ice.when[k] > grown) continue;
            const p = (Math.round(((i * 0.7 + j) / w) * 0.9 * ROUND + t * 60) & (ROUND - 1)) * 3;
            const new2 = clamp(1 - (grown - ice.when[k]) / 9);
            const white = Math.max(much > 0.9 ? 0.62 : much > 0.7 ? 0.24 : 0.06, win == null ? 0 : new2);
            pic.put(
              i,
              j,
              1,
              mix([opal[p], opal[p + 1], opal[p + 2]], [255, 255, 255], white),
              much > 0.7 ? 1 : 0.85
            );
          }
        pic.show(ctx);
      };
    },
  },
  cottage: inBoth(
    (s, w, h) => {
      const v = lone(w, h);
      // (the snow it stands in)
      for (let i = 0; i < w; i++) {
        const top = h * 0.84 + ((i - w / 2) / (w * 0.5)) ** 2 * h * 0.1;
        for (let j = Math.round(top); j < h * 0.97 - ((i - w / 2) / (w * 0.5)) ** 2 * h * 0.02; j++)
          s.put(
            i,
            j,
            101,
            1,
            ...SNOW.map(
              (list) => list[j < top + 1.5 ? 6 : 5 - Math.min(2, Math.floor((j - top) / (h * 0.045)))]
            )
          );
      }
      cottage(s, v, v.house, 100);
    },
    (pic, t) => {
      const v = lone(pic.w, pic.h);
      drawSmoke(pic, { ...v, size: v.size * 0.7 }, chimneyOf(v), t);
    }
  ),
  fir: {
    ...inBoth((s, w, h) => {
      for (let i = Math.round(w * 0.14); i < w * 0.86; i++)
        for (let j = Math.round(h * 0.9 + ((i - w / 2) / (w * 0.36)) ** 2 * h * 0.05); j < h * 0.97; j++)
          s.put(i, j, 101, 1, SNOW[0][5], SNOW[1][5]);
      fir(s, w / 2, h * 0.93, h * 0.86, 90, 7);
    }),
    /** It stands there, in the light of the morning; for its win the snow on it comes down. */
    play(w, h, [, dawn]) {
      const pic = bare(w, h);
      const r = dice(5);
      // (each dot of snow on it, how long it holds, and where it's blown)
      const snow = [];
      for (let j = 0, k = 0; j < h * 0.88; j++)
        for (let i = 0; i < w; i++, k += 4)
          if (dawn.dots[k + 3] && dawn.dots[k] > 160)
            snow.push({
              i,
              j,
              c: [...dawn.dots.subarray(k, k + 3)],
              holds: 0.15 + (j / h) * 0.9 + r() * 0.25,
              off: (r() - 0.5) * 7,
            });
      /** Draw it for a moment. */
      return (ctx, t, win) => {
        pic.begin(dawn.dots);
        if (win != null)
          for (const { i, j, c, holds, off } of snow) {
            const age = win - holds;
            if (age < 0) continue;
            pic.put(i, j, 2, FIR[1][(i * 7 + j * 3) % 5 ? 1 : 2], clamp((3.9 - win) / 0.6));
            const down = age * age * h * 0.9;
            if (j + down < h * 0.93) pic.put(Math.round(i + off * age), Math.round(j + down), 1, c);
          }
        pic.show(ctx);
      };
    },
  },
  branch: {
    /** Snow lies on it; for its win somebody comes by. */
    play(w, h) {
      const pic = bare(w, h);
      const s = plate(w, h);
      const m = Math.min(w, h);
      /** How low something is: this share of a square in the middle. */
      const at = (part) => h / 2 + m * (part - 0.5);
      branch(
        s,
        [
          [-3, at(0.72), m * 0.055],
          [w * 0.3, at(0.66), m * 0.045],
          [w * 0.64, at(0.68), m * 0.032],
          [w * 0.97, at(0.56), m * 0.012],
        ],
        12,
        5
      );
      branch(
        s,
        [
          [w * 0.26, at(0.67), m * 0.028],
          [w * 0.42, at(0.43), m * 0.018],
          [w * 0.6, at(0.3), m * 0.008],
        ],
        12.5,
        7
      );
      const q = m * 0.165;
      const [sits, flies] = [
        sheetOf(POSES.map((pose) => cardinalDots(q, { flip: true, ...pose }))),
        sheetOf(BEATS.map((beat) => flyingDots(q * 0.72, beat, { flip: true }))),
      ];
      const [x, foot] = [w * 0.55, at(0.65)];
      /** Draw it for a moment. */
      return (ctx, t, win) => {
        pic.begin(s.pictures[0].dots);
        if (win != null) {
          const come = clamp(win / 0.9);
          const go = clamp((win - 3) / 0.9);
          const beat = Math.floor(win * 15) % BEATS.length;
          if (come < 1)
            drawBird(
              pic,
              flies,
              beat,
              -w * 0.25 + (x + w * 0.25) * eased(come),
              at(0.18) + (foot - q - at(0.18)) * come ** 2,
              11
            );
          else if (go) drawBird(pic, flies, beat, x + go * go * w * 0.75, foot - q - go * m * 0.5, 11);
          else
            drawBird(
              pic,
              sits,
              win < 1.5
                ? win % 0.5 < 0.25
                  ? POSE.ahead
                  : POSE.away
                : win < 2.6
                  ? win % 0.4 < 0.2
                    ? POSE.sings
                    : POSE.calls
                  : POSE.flicks,
              x,
              foot - q * 0.95,
              11
            );
        }
        pic.show(ctx);
      };
    },
  },
  melting: {
    /** The garden in the morning, and the ice. */
    paint(w, h) {
      const v = frostView(w, h, undefined, iceOnly(w, h));
      const s = plate(w, h, 2);
      garden(s, v);
      return [s.pictures[1], glaze(v, freeze(v, true), true)];
    },
    /** It freezes and melts, over and over. */
    play(w, h, [{ dots }, ice]) {
      const v = frostView(w, h, undefined, iceOnly(w, h));
      const pic = picture(w, h);
      const [opal, runs] = [opalRow(), runsIn(v)];
      /** Draw it for a moment. */
      return (ctx, t, win) => {
        const s =
          win == null
            ? (t + 1.6) % 9
            : win < 0.6
              ? 6.4 + win * 3.5
              : win < 0.9
                ? 9
                : 0.7 + (win - 0.9) * 1.25;
        const [frozen, melted] =
          s > 6.4 ? [eased(clamp((s - 6.4) / 1.7)) * 1.06, 0] : [1.06, clamp((s - 0.7) / 3.9) * 1.08];
        pic.dots.set(dots);
        if (melted < 1.07) layIce(pic.dots, ice.dots, opal, Math.round(t * 30), frozen, melted);
        if (melted) drawDrops(pic, v, runs, melted);
        pic.show(ctx);
      };
    },
  },
  snowfall: {
    /** The sky it comes from. */
    paint(w, h) {
      const s = plate(w, h, 2);
      sky(s, {
        w,
        h,
        size: h / 120,
        wide: true,
        line: h * 1.25,
        suns: [
          [w * 0.5, h * 1.7],
          [w * 0.5, h * 1.7],
        ],
      });
      return s.pictures.slice(0, 1);
    },
    /** It comes down; for its win much faster, and across. */
    play(w, h, [{ dots }]) {
      const pic = picture(w, h);
      const flakes = flakesIn({ w, h, wide: true, size: h / 74 });
      /** Draw it for a moment. */
      return (ctx, t, win) => {
        pic.dots.set(dots);
        // (how much further it has come by a gust)
        const more = win == null ? 0 : eased(clamp(win / 4)) * 10;
        drawSnow(pic, { w, h, size: h / 74 }, flakes, t + more);
        if (win != null)
          drawSnow(
            pic,
            { w, h, size: h / 74 },
            flakes.slice(0, Math.round(flakes.length * swell(win, 0, 1, 3, 4))),
            (t + more) * 1.7 + 31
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
/**
 * Where the letter wheel is in a level, near enough (the game's --wheel says how big it is), for a scene
 * that has something round it: [the middle of it, across and down, and half as wide as it is].
 */
function letterSpot(W, H) {
  /** `n`, but no less than `a` and no more than `b`. */
  const clamp = (a, n, b) => Math.min(Math.max(a, n), b);
  if (W < H * 1.2) {
    const q = clamp(140, Math.min(W * 0.8, H * (H > 700 ? 0.38 : 0.36)), 380) / 2;
    return [W / 2, H - (H > 700 ? 22 : 17) - q, q];
  }
  if (H <= 500) {
    const q = clamp(130, Math.min(W * 0.46, H - 120), 460) / 2;
    return [W - 14 - q, H - 19 - q, q];
  }
  const q = clamp(140, Math.min(W * 0.4, H - 190), 420) / 2;
  return [(W + Math.min(W, 1280)) / 2 - q - 82, H / 2 + 66, q];
}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="frosted-window ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- showing them ----------------
// Every picture here is painted by the code above, a few hundred dots across at most, and shown
// big. That's done once, in a worker (a thread of its own, running this same file), so the page
// never waits for it. An element of this file's own, <frosted-window-view>, then plays it for as long as it's
// on a page: a dozen times a second it puts together the pictures that were painted, and draws
// smoke, sparks and the like dot by dot. It rests while it's out of sight.

/** The HTML for something in SHOWS, `w` x `h` px, each of its dots `dot` px big. */
function view(what, w, h, dot) {
  const [across, down] = [Math.ceil(w / dot), Math.ceil(h / dot)];
  return `<frosted-window-view data-shows="${what}" data-across="${across}" data-down="${down}" data-place="${fx(w)} ${fx(h)} ${dot}" style="left:${fx((w - across * dot) / 2)}px;width:${across * dot}px;height:${down * dot}px"></frosted-window-view>`;
}
/** One thing from the scene, `size` px across. */
const model = (what, size) => box(size, size, view(what, size, size, clamp(Math.round(size / 90), 2, 6)));
/** Something that fills a box of `w` x `h` px. */
const filling = (what, w, h) =>
  box(w, h, view(what, w, h, clamp(Math.round(h / LINES), 2, 8)), 'frosted-window-cut');

/** A painted picture, as a canvas. */
const canvasOf = ({ w, h, dots }) => sketch(w, h, (ctx) => ctx.putImageData(new ImageData(dots, w, h), 0, 0));

/**
 * A picture w by h dots for something by itself: only what's put on it is seen, and the nearest is in front (z). begin(base)
 * wipes it, and puts on what's there from the start, if anything is (the dots of a picture: red, green, blue, alpha).
 */
function bare(w, h) {
  const paper = new ImageData(w, h);
  const { data } = paper;
  const near = new Float32Array(w * h);
  return {
    w,
    h,
    dots: data,
    /** Start with this. */
    begin(base) {
      if (base) data.set(base);
      else data.fill(0);
      near.fill(1e9);
    },
    /** Paint a dot, see-through if a is less than 1. */
    put(i, j, z, colour, a = 1) {
      if (i < 0 || j < 0 || i >= w || j >= h || a <= 0) return;
      const n = j * w + i;
      if (z > near[n]) return;
      if (a >= 1) near[n] = z;
      const there = data[n * 4 + 3] / 255;
      const all = there + (1 - there) * Math.min(1, a);
      for (let c = 0; c < 3; c++)
        data[n * 4 + c] = there ? data[n * 4 + c] + ((colour[c] - data[n * 4 + c]) * a) / all : colour[c];
      data[n * 4 + 3] = all * 255;
    },
    /** Put it on the canvas. */
    show: (ctx) => ctx.putImageData(paper, 0, 0),
  };
}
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

if (typeof customElements !== 'undefined' && !customElements.get('frosted-window-view'))
  customElements.define(
    'frosted-window-view',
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
          this.classList.add('frosted-window-on');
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
export const paper = 'linear-gradient(#a8c3ee, #c9cdf0)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  {
    id: 'cardinal',
    name: { en: 'Cardinal', es: 'Cardenal' },
    fills: true,
    draw: (w, h) => cardinal(w, h),
    win,
  },
  {
    id: 'frost',
    name: { en: 'Frost on the glass', es: 'Escarcha en el cristal' },
    fills: true,
    wide: true,
    draw: (w, h) => frost(w, h),
    win,
  },
  {
    id: 'hen',
    name: { en: 'Cardinal hen', es: 'Cardenal hembra' },
    fills: true,
    draw: (w, h) => cardinal(w, h, true),
    win,
  },
  { id: 'cottage', name: { en: 'Snowy cottage', es: 'Casita nevada' }, draw: (s) => snowyCottage(s), win },
  {
    id: 'pair',
    name: { en: 'Singing together', es: 'Cantando juntos' },
    fills: true,
    wide: true,
    draw: (w, h) => pair(w, h),
    win,
  },
  { id: 'fern', name: { en: 'Fern of ice', es: 'Helecho de hielo' }, draw: (s) => iceFern(s), win },
  { id: 'flying', name: { en: 'Cardinal flying', es: 'Cardenal volando' }, draw: (s) => flying(s), win },
  {
    id: 'garden',
    name: { en: 'Garden in the snow', es: 'Jardín nevado' },
    fills: true,
    wide: true,
    draw: (w, h) => snowyGarden(w, h),
    win,
  },
  { id: 'fir', name: { en: 'Snowy fir', es: 'Abeto nevado' }, draw: (s) => snowyFir(s), win },
  {
    id: 'snowfall',
    name: { en: 'Snowfall', es: 'Nevada' },
    fills: true,
    draw: (w, h) => snowfall(w, h),
    win,
  },
  {
    id: 'melting',
    name: { en: 'Melting ice', es: 'Hielo que se derrite' },
    fills: true,
    wide: true,
    draw: (w, h) => meltingIce(w, h),
    win,
  },
  {
    id: 'branch',
    name: { en: 'Snowy branch', es: 'Rama nevada' },
    fills: true,
    draw: (w, h) => snowyBranch(w, h),
    win,
  },
  {
    id: 'sunrise',
    name: { en: 'Winter sunrise', es: 'Amanecer de invierno' },
    fills: true,
    wide: true,
    draw: (w, h) => sunrise(w, h),
    win,
  },
];
