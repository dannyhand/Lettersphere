/*! Tea Hills, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// Green hills with rows of tea round them on a misty morning, in pixel art. Red
// pandas with baskets on their backs pick the young leaves, mist drifts through
// the valleys, dew glitters, and now and then a little red train steams over a
// viaduct. It's painted dot by dot, by a script, on small canvases.
//
// To use it in a project of your own, copy this file and tea-hills.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="tea-hills.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, redPanda } from './tea-hills.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = redPanda(200); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, redPanda, peekingPanda, pickingTogether,
// train, teaHills, mountains, engine, passenger, sprig, basket, cup, teapot,
// shadeTree, dew.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. (Put on a page, it's painted and then played: see <tea-hills-view> below.) */
export const background = (W, H) =>
  `<div class="tea-hills tea-hills-scene" style="width:${fx(W)}px;height:${fx(H)}px">${view('scene', W, H, clamp(Math.round(H / LINES), 2, 8))}</div>`;

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The mist lifts and
 * the sun comes out over the hills, the train puffs by, and the red pandas
 * throw their leaves in the air.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  return place.querySelector('tea-hills-view')?.celebrate() ?? false;
}

const WIN_MS = 4000;

/** Does the device, or the page, ask for less motion? */
const still = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches || !!document.querySelector('.reduce-motion');

// ---------------- one thing at a time ----------------

/** A red panda picking tea, `size` px across: it looks about, and its tail swings. Its own win: it throws its leaves in the air, and jumps. */
export const redPanda = (size) =>
  box(size, size, view('panda', size, size, clamp(Math.round(size / 60), 2, 10)));
/** Another one, who ducks behind a hedge and looks over it again, `size` px across. Its own win: it jumps up. */
export const peekingPanda = (size) =>
  box(size, size, view('peeking', size, size, clamp(Math.round(size / 46), 2, 12)));
/** Two of them at work among the tea, filling a box of `w` x `h` px. Their own win: the mist lifts, and they throw their leaves up. */
export const pickingTogether = (w, h) => filling('pair', w, h);
/** The little train on its viaduct, filling a box of `w` x `h` px: it comes by now and then. Its own win: it hurries by. */
export const train = (w, h) => filling('train', w, h);
/** The hills with their rows of tea, filling a box of `w` x `h` px. Their own win, like the mountains': the mist lifts. */
export const teaHills = (w, h) => filling('hills', w, h);
/** Mountains far off in the morning mist, filling a box of `w` x `h` px. */
export const mountains = (w, h) => filling('mountains', w, h);
/** The engine by itself, `size` px across, steaming. Its own win: it's in a hurry. */
export const engine = (size) =>
  box(size, size, view('engine', size, size, clamp(Math.round(size / 30), 2, 16)));
/** A red panda on the train, looking out of its window, filling a box of `w` x `h` px. Its own win: it waves. */
export const passenger = (w, h) => filling('passenger', w, h);
/** Young tea: two leaves and a bud, `size` px across, with a drop of dew that falls now and then. Its own win: it's shaken, and all the dew falls. */
export const sprig = (size) =>
  box(size, size, view('sprig', size, size, clamp(Math.round(size / 54), 2, 10)));
/** A basket full of leaves, `size` px across. Its own win: they fly up out of it. */
export const basket = (size) =>
  box(size, size, view('basket', size, size, clamp(Math.round(size / 50), 2, 10)));
/** A cup of tea, `size` px across, steaming. Its own win: it steams a heart. */
export const cup = (size) => box(size, size, view('cup', size, size, clamp(Math.round(size / 50), 2, 10)));
/** A teapot, `size` px across. Its own win: it boils, so that its lid dances. */
export const teapot = (size) =>
  box(size, size, view('teapot', size, size, clamp(Math.round(size / 54), 2, 10)));
/** A tree that gives the tea shade, `size` px high. Its own win: a gust goes through it. */
export const shadeTree = (size) =>
  box(size, size, view('tree', size, size, clamp(Math.round(size / 54), 2, 10)));
/** Dew on a hedge of tea, filling a box of `w` x `h` px. Its own win: the sun makes all of it sparkle. */
export const dew = (w, h) => filling('dew', w, h);

// ---------------- how they're drawn ----------------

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
 * there's none). The front of its engine is in view as a picture of the scene is made (1 second in).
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

const YOUNG = [colours('#f4fbb4 #8fc02c'), colours('#e2f27e #6ea022'), colours('#fffbe0 #b4d23c')];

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

/** Tea Hills from its painted pieces (teaPictures), w by h dots: returns draw(ctx, t, win). */
function teaPlay(w, h, [misty, clear, map, mist0, mist1, mist2, steam, ...red], look = {}) {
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

/**
 * Leaves in a clump round the dot (x, y), rx by ry dots, z metres off: dark below, bright on the sun's side
 * (up on the left). lists: their shades, a list for each picture of the plate. own: its own noise. flowers: the
 * same for the flowers in it (left out: none). dim: how much darker it is than usual.
 */
function leafy(s, x, y, rx, ry, z, what, lists, own, { flowers = null, dim = 0 } = {}) {
  const [i0, i1] = [Math.max(0, Math.round(x - rx * 1.2)), Math.min(s.w - 1, Math.round(x + rx * 1.2))];
  const [j0, j1] = [Math.max(0, Math.round(y - ry * 1.2)), Math.min(s.h - 1, Math.round(y + ry * 1.2))];
  for (let j = j0; j <= j1; j++)
    for (let i = i0; i <= i1; i++) {
      if (s.at(i, j) < z) continue; // (something's in front of it)
      const [a, b] = [(i - x) / rx, (j - y) / ry];
      const out = Math.sqrt(a * a + b * b);
      if (out > 1.28 || out + (noise(i / 1.8, j / 1.5, own) - 0.5) * 0.55 > 1) continue;
      const v = 0.5 - a * 0.2 - b * 0.36 + (noise(i / 1.9, j / 1.3, own + 9) - 0.5) * 0.55 - dim;
      const bloom = flowers && out < 0.92 && noise(i / 2.2, j / 2, own + 21) > 0.62;
      const from = bloom ? flowers : lists;
      s.put(i, j, z, what, ...from.map((list) => shade(list, bloom ? v + 0.12 : v, i, j, bloom ? 0.6 : 0.7)));
    }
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

// each from dark to light
const RUST = colours('#64200f #942f14 #bf4a1e #e06f2c #f59c50 #ffc684');

const DARK = colours('#1d1010 #2c1c19 #3b2823 #4d352d');

const ARMS = colours('#26160f #4a2e25 #6e4838 #93664e #b98a69');

const CREAM = colours('#b08f74 #d6bd9c #f1e1c4 #fffaec #ffffff');

const CANE = colours('#64431f #8d632d #b98a43 #deb66e #f6dca0');

const FRESH = colours('#5d8f1f #86b82a #b4d943 #dcf07c #f6fbc0');

const INK = [24, 14, 14];

const GLINT = [255, 255, 255];

const GOLD = [255, 238, 178];

// its eye, in dots, for heads of two sizes: i dark, w a glint; and shut
const EYES = [
  [9, ['iwi', 'iii', 'iii'], ['...', 'i.i', '.i.']],
  [0, ['wi', 'ii'], ['..', 'ii']],
];

/**
 * A red panda as dots: a list of [column, row, colour] from the middle of its head (rows go down).
 *   q      half its head's width, in dots
 *   turn   where it looks: -1 (left) to 1
 *   reach  how far its paws are up, 0 to 1
 *   cheer  how far it has thrown its arms up over its head, 0 to 1 (what it had picked is in the air then)
 *   wag    which way its tail swings, -1 to 1
 *   flip   it's the other way round
 *   shut   are its eyes shut?
 *   tail   does its tail show beside it?
 */
function pandaDots(
  q,
  { turn = 0.5, reach = 0, cheer = 0, wag = 0, flip = false, shut = false, tail = true, seed = 1 } = {}
) {
  const left = Math.ceil(q * 2.7);
  const up = Math.ceil(q * (1.3 + cheer * 0.5));
  const [w, h] = [left * 2 + 1, up + Math.ceil(q * 3.4)];
  const dots = new Array(w * h).fill(null);
  /** Go over the dots between these places: each(k, x, y, i, j). */
  const over = (x0, x1, y0, y1, each) => {
    for (let j = Math.max(0, Math.floor(up - y1 * q)); j <= Math.min(h - 1, Math.ceil(up - y0 * q)); j++)
      for (
        let i = Math.max(0, Math.floor(left + x0 * q));
        i <= Math.min(w - 1, Math.ceil(left + x1 * q));
        i++
      )
        each(j * w + i, (i - left) / q, (up - j) / q, i, j);
  };
  /** A round part in these shades, lit from the left above. dim: darker by that much; rough: how ragged its edge is. */
  const ball = (cx, cy, rx, ry, list, { dim = 0, rough = 0, turned = 0 } = {}) => {
    const [c, s] = [Math.cos(turned), Math.sin(turned)];
    const r = Math.max(rx, ry) * (1 + rough);
    // (each dot that's in it)
    over(cx - r, cx + r, cy - r, cy + r, (k, x, y, i, j) => {
      const [dx, dy] = [x - cx, y - cy];
      const [a, b] = [(dx * c + dy * s) / rx, (dy * c - dx * s) / ry];
      const d = Math.hypot(a, b) + (rough ? (noise(i / 1.3, j / 1.3, seed) - 0.5) * rough : 0);
      if (d > 1) return;
      const deep = Math.sqrt(Math.max(0, 1 - d * d));
      dots[k] = shade(list, 0.46 - (dx / rx) * 0.2 + (dy / ry) * 0.24 + deep * 0.12 - dim, i, j, 0.55);
    });
  };
  /** A limb along these points, from r0 to r1 thick. */
  const limb = (pts, r0, r1, list, dim = 0) => {
    for (let n = 1; n < pts.length; n++) {
      const [a, b] = [pts[n - 1], pts[n]];
      const r = Math.max(r0, r1);
      over(
        Math.min(a[0], b[0]) - r,
        Math.max(a[0], b[0]) + r,
        Math.min(a[1], b[1]) - r,
        Math.max(a[1], b[1]) + r,
        // (each dot that's near enough to the line)
        (k, x, y, i, j) => {
          const [d, t] = toLine(x, y, a, b);
          const own = r0 + (r1 - r0) * ((n - 1 + t) / (pts.length - 1));
          if (d > own) return;
          const at = a[1] + (b[1] - a[1]) * t;
          const mid = a[0] + (b[0] - a[0]) * t;
          dots[k] = shade(list, 0.42 + ((y - at) / own) * 0.3 - ((x - mid) / own) * 0.16 - dim, i, j, 0.5);
        }
      );
    }
  };

  // ---------------- behind it: its tail, and the basket ----------------
  if (tail) {
    const curl = [
      [0.7, -2.9],
      [1.5, -2.75],
      [2.02, -2.2],
      [2.1, -1.5],
      [1.82, -0.95],
    ].map(([x, y], n) => [x + wag * n * 0.045, y - Math.abs(wag) * n * 0.02]);
    const many = 46;
    for (let n = 0; n <= many; n++) {
      const t = (n / many) * (curl.length - 1);
      const a = Math.min(curl.length - 2, Math.floor(t));
      const f = t - a;
      const [x, y] = [0, 1].map((c) => curl[a][c] + (curl[a + 1][c] - curl[a][c]) * f);
      const ring = Math.floor((n / many) * 9) % 2;
      const r = 0.3 + Math.sin((n / many) * Math.PI) * 0.1;
      ball(x, y, r, r, ring ? CREAM : RUST, { dim: ring ? 0.16 : 0.05 });
    }
  }
  const [bx, by] = [-1.08, -1.5];
  // (the basket: woven, wider at its rim, with tea heaped up in it)
  over(bx - 0.8, bx + 0.8, by - 1.1, by + 0.75, (k, x, y, i, j) => {
    const t = (y - by + 1.1) / 1.85; // (0 at its foot, 1 at its rim)
    const half = 0.5 + t * 0.2;
    const a = (x - bx) / half;
    if (Math.abs(a) > 1) return;
    const rim = y > by + 0.56;
    const weave = ((i + (Math.floor(j / 2) % 2) * 2) >> 1) % 2 ? 0.1 : -0.12;
    dots[k] = shade(CANE, 0.5 - a * 0.26 + (rim ? 0.26 : weave - (j % 2 ? 0.1 : 0)), i, j, 0.4);
  });
  // (the leaves in it)
  for (let n = 0; n < 19; n++) {
    const back = n < 8; // (a second layer, heaped on the first)
    const t = back ? n / 7 : (n - 8) / 10;
    const x = bx + (t - 0.5) * (back ? 0.85 : 1.2);
    const y = by + (back ? 1.02 : 0.8) + Math.sin(t * Math.PI) * 0.2 + ((n * 7) % 3) * 0.05;
    ball(x, y, 0.21, 0.125, FRESH, { dim: (n % 3) * 0.13 - 0.12, turned: (n % 2 ? 1 : -1) * 0.7 });
  }

  // ---------------- its body ----------------
  ball(0, -1.9, 0.92, 1.25, RUST, { dim: 0.08 });
  ball(0.14, -1.72, 0.56, 1, DARK, { dim: 0.05 });
  // (the strap of the basket)
  over(-0.9, 0.2, -2.6, -0.7, (k, x, y) => {
    const [d] = toLine(x, y, [-0.42, -0.75], [-0.56, -2.3]);
    if (d < 0.085 && dots[k]) dots[k] = CANE[3];
  });
  // its arms, and between its paws what it has just picked: two leaves and a bud
  const [px, py] = [0.3, -1.62 + reach * 0.16];
  /** An arm through these points. */
  const arm = (...pts) => limb(pts, 0.25, 0.21, ARMS, 0.02);
  if (!cheer) {
    const up = reach * 0.16;
    arm([-0.7, -1.2], [-0.84, -1.78], [-0.34, -2.02], [0.1, -1.86 + up]);
    arm([0.76, -1.2], [1.06, -1.74], [0.86, -2.02], [0.5, -1.86 + up]);
    // (its stalk)
    const stalk = [
      [px, py - 0.22],
      [px + 0.02, py + 0.2],
    ];
    limb(stalk, 0.055, 0.055, FRESH, -0.1);
    ball(px - 0.27, py + 0.24, 0.34, 0.15, FRESH, { turned: -0.62, dim: -0.16 });
    ball(px + 0.32, py + 0.26, 0.36, 0.15, FRESH, { turned: 0.58, dim: -0.06 });
    ball(px + 0.03, py + 0.46, 0.1, 0.25, FRESH, { dim: -0.36 });
    ball(0.16, -1.84 + up, 0.2, 0.19, ARMS, { dim: -0.14 });
    ball(0.46, -1.86 + up, 0.2, 0.19, ARMS, { dim: -0.08 });
  } else
    for (const side of [-1, 1]) {
      const [x, y] = [side * (1.15 + cheer * 0.42), -0.9 + cheer * 1.35]; // (its paw)
      arm([side * 0.7, -1.25], [side * 1.28, -1.25 + cheer * 0.42], [x, y]);
      ball(x, y + 0.05, 0.25, 0.24, ARMS, { dim: -0.12 });
    }

  // ---------------- its head ----------------
  const t = turn * 0.16;
  for (const side of [-1, 1]) {
    ball(side * 0.8 + t * 0.3, 0.6, 0.4, 0.46, CREAM, { dim: -0.04, turned: side * -0.62, rough: 0.1 });
    ball(side * 0.76 + t * 0.3, 0.52, 0.24, 0.3, RUST, { dim: 0.3, turned: side * -0.62 });
  }
  const skull = [0, 0, 1.02, 0.77];
  const cheeks = [-1, 1].map((side) => [side * 0.68, -0.22, 0.5, 0.42]);
  // (the head: its skull and cheeks are one, with a ragged edge)
  over(-1.25, 1.25, -0.95, 0.95, (k, x, y, i, j) => {
    const near =
      Math.min(...[skull, ...cheeks].map(([cx, cy, rx, ry]) => Math.hypot((x - cx) / rx, (y - cy) / ry))) +
      (noise(i / 1.2, j / 1.2, seed + 4) - 0.5) * 0.12;
    if (near > 1) return;
    const [a, b] = [x, y / 0.79];
    const deep = Math.sqrt(Math.max(0, 1 - Math.min(1, a * a + b * b)));
    const light = 0.44 - a * 0.16 + b * 0.24 + deep * 0.16;
    /** Is this spot in an oval? */
    const inOval = (cx, cy, rx, ry, turned = 0) => {
      const [c, s] = [Math.cos(turned), Math.sin(turned)];
      return Math.hypot(((x - cx) * c + (y - cy) * s) / rx, ((y - cy) * c - (x - cx) * s) / ry) < 1;
    };
    let white = inOval(t * 1.3, -0.42, 0.45, 0.29) || inOval(t * 1.25, -0.14, 0.14, 0.24);
    for (const side of [-1, 1]) {
      white ||= inOval(t + side * 0.46, 0.37, 0.17, 0.105, side * -0.2); // (over its eyes)
      white ||= inOval(t * 0.6 + side * 0.93, -0.14, 0.27, 0.29, side * 0.25); // (its cheeks)
    }
    let list = white ? CREAM : RUST;
    let n = light + (white ? 0.2 : 0);
    // the dark stripe from each eye to the corner of its jaw
    for (const side of [-1, 1]) {
      const [d] = toLine(x, y, [t + side * 0.5, -0.05], [t * 0.8 + side * 0.64, -0.6]);
      if (d < 0.11) {
        list = RUST;
        n = light - 0.16;
      }
    }
    if (inOval(0, 0.66, 0.5, 0.2)) n += 0.1;
    dots[k] = shade(list, n, i, j, 0.5);
  });

  // ---------------- light and shade at its edges ----------------
  const edged = dots.slice();
  for (let k = 0; k < w * h; k++) {
    if (!dots[k]) continue;
    const i = k % w;
    const l = i > 0 && dots[k - 1];
    const r = i < w - 1 && dots[k + 1];
    const a = k >= w && dots[k - w];
    const b = k + w < w * h && dots[k + w];
    if (!l || !a) edged[k] = mix(dots[k], GOLD, 0.42);
    else if (!r || !b) edged[k] = mix(dots[k], INK, 0.38);
  }

  // ---------------- its face ----------------
  /** A colour on a dot, from the middle of its head. */
  const put = (i, j, c) => {
    const k = (j + up) * w + i + left;
    if (i + left >= 0 && i + left < w && k >= 0 && k < w * h) edged[k] = c;
  };
  const [, open, closed] = EYES.find(([from]) => q >= from);
  const look = shut ? closed : open;
  const size = look[0].length;
  for (const side of [-1, 1]) {
    const i0 = Math.round((t + side * 0.43) * q - (size - 1) / 2);
    // (dot by dot)
    look.forEach((line, b) =>
      // (and across)
      [...line].forEach((c, a) => {
        if (c !== '.')
          put(i0 + a, b - 1 - Math.round(0.02 * q) + (size < 3 ? 1 : 0), c === 'w' ? GLINT : INK);
      })
    );
  }
  const nx = Math.round(t * 1.7 * q);
  const ny = Math.round(0.2 * q);
  for (const a of [-1, 0, 1]) put(nx + a, ny, INK);
  put(nx, ny + 1, INK);
  if (q > 11) put(nx - 1, ny, mix(INK, GLINT, 0.35));
  const my = ny + Math.round(0.2 * q);
  const line = mix(INK, RUST[1], 0.3);
  put(nx, my, line);
  for (const side of [-1, 1]) {
    put(nx + side, my + 1, line);
    if (q > 11) put(nx + side * 2, my + 1, line);
    if (q > 11) put(nx + side * 3, my, line);
    else put(nx + side * 2, my, line);
  }

  const out = [];
  for (let k = 0; k < w * h; k++)
    if (edged[k]) out.push([(flip ? -1 : 1) * ((k % w) - left), Math.floor(k / w) - up, edged[k]]);
  return out;
}

/** How far (x, y) is from the line from a to b, and how far along that line: [far, 0 to 1]. */
function toLine(x, y, [ax, ay], [bx, by]) {
  const [dx, dy] = [bx - ax, by - ay];
  const t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1));
  return [Math.hypot(x - ax - dx * t, y - ay - dy * t), t];
}

// each from dark to light
const SKY = colours('#bfe0c4 #cbe7c6 #d8edc6 #e5f2c8 #f0f5cc #f8f6d2 #fdf6d8 #fffbe6');

const BLUE = colours('#86cbd2 #98d4d6 #addcd6 #c3e5d6 #daeed6 #eef5d6 #fbf7d8 #fffbe6');

const TEA = colours('#234d1c #37691d #4f8420 #6da024 #8fba2a #b0d03a #d0e35c #ecf394');

const PEAK = colours('#86bda6 #9bccae #b1d9b6 #c7e5bf #dcefc9');

const ROCK = colours('#4f8f8c #64a294 #80b69c #a3caa8 #cadfbd');

const MIST = [250, 249, 226];

const SUN = [255, 253, 236];

const LAND = 1;

const HEDGE = 2;

/** How far off the viaduct is, in a wide window and in a tall one. */
const AWAY = [41, 26];

/**
 * Where things are, on a picture w by h dots: the railway's row (`rail`, see railAt), the sun, the strips of mist (see mistStrip), and
 * the red pandas close by (`pickers`: where each one's head is, and how it looks: see picker). Their faces, and in a tall window the
 * train, are where the puzzle leaves room: that goes by the letter wheel ([column, row, half its width], see wheelIn). look: what's
 * different, for another view of it.
 */
function teaView(w, h, wheel = wheelIn(w, h), look = {}) {
  const wide = wheel[0] > w * 0.53;
  const size = wide ? h / 267 : Math.min(w / 138, h / 270);
  const z = AWAY[wide ? 0 : 1];
  const [cx, cy, q, px = 3] = wheel;
  const [left, top, low] = [cx - q, cy - q, cy + q]; // (of the wheel)
  const sideways = wide && cx + q > w - 12; // (a phone on its side: the wheel is at the window's edge, and the buttons are in a row beside it)
  const { small, end } = roomBeside(wheel, h);
  const aside = small || h > w * 1.9 ? (small && w < h / 2 ? 0.24 : 0.225) : w > h * 0.9 ? 0.2 : 0.15;
  const pickers = wide
    ? [
        // (on its side, a phone has little room between the crossword and the buttons)
        [
          sideways ? Math.min(w * 0.23 + left / 2 - 7, left - 47 / px - 12.6 * size - 1) : left - q * 0.33,
          h * 0.575,
          12.6 * size,
          {},
        ],
        [sideways ? cx - q * 0.83 : w * 0.69, h * 0.905, 11.4 * size, { seed: 7 }],
        [w * (sideways ? 0.955 : 0.905), h * 0.875, 11.4 * size, { seed: 4 }],
      ]
    : [
        [w * aside, Math.max(top - 8.3 * size, end + 10.5 * size), 11.3 * size, {}],
        // (this one only looks over its hedge: there's no more room beside the letter wheel)
        [
          clamp(cx + Math.sqrt(q * q - (q - 37 * size) ** 2) + 8.6 * size, w * 0.91, w * 0.945),
          low - 30 * size,
          9.4 * size,
          { flip: true, seed: 4, tail: false, deep: 1.9 },
        ],
      ];
  /** A strip of mist: the row where it's thickest (a part of the window), how far up and down it goes, how thick it is, and what it's in front of. */
  const veil = (row, tall, much, far, seed, speed) => ({
    row: row * h,
    tall: tall * size,
    much,
    z: far,
    seed,
    speed,
  });
  return {
    w,
    h,
    wide,
    size,
    z,
    pickers,
    rail: Math.round(wide ? h * 0.283 : clamp(top - 14 * size, h * 0.53, h * 0.61)),
    bend: 2,
    climb: wide ? -7 : -4,
    shift: wide ? 4 : 9,
    mid: w / 2,
    far: 190 * size,
    line: Math.round(h * (wide ? 0.2 : 0.3)),
    sun: wide ? [w * 0.545, h * 0.13] : [w * 0.3, h * 0.17],
    across: Math.max(200, Math.round(w * 1.4)), // (after how many dots a strip of mist comes round again)
    mists: wide
      ? [
          veil(0.33, 15, 0.95, 80, 5, 1.1),
          veil(0.42, 19, 1, 50, 15, -0.8),
          veil(0.5, 27, 1.15, z - 1, 25, 1.5),
        ]
      : [
          veil(0.43, 15, 0.95, 75, 5, 0.9),
          veil(0.505, 14, 1, 45, 15, -0.7),
          veil(0.625, 18, 1.15, z - 1, 25, 1.2),
        ],
    ...look,
  };
}

/** Paint the sky, the sun in the haze, and ridge behind ridge of mountains. */
function sky(s, v) {
  const [sx, sy] = v.sun;
  const q = 7 * v.size;
  for (let j = 0; j < v.h; j++)
    for (let i = 0; i < v.w; i++) {
      const d = Math.hypot(i - sx, (j - sy) * 1.15);
      const near = clamp(1 - d / (v.size * 120));
      const n = 0.1 + clamp(j / (v.line * 1.5)) * 0.52 + near * 0.5;
      // (its colour here through the mist, and without it)
      const both = [SKY, BLUE].map((list, k) => {
        const c = shade(list, n - k * 0.06, i, j, 1);
        return d < q ? SUN : d < q * 1.45 ? mix(c, SUN, 0.6) : c;
      });
      s.put(i, j, 1e6, 0, ...both);
    }
}

/** A ridge of mountains far off. line: the row it stands round; tall: how high its peaks are, in dots; haze: how far it's gone in the mist. */
function ridge(s, v, { line, tall, long, seed, z, haze }) {
  const lists = [PEAK.map((c) => mix(c, MIST, haze)), ROCK.map((c) => mix(c, MIST, haze * 0.5))];
  /** How high it is in this column. */
  const up = (i) => {
    const a = noise(i / long + 20, 0.5, seed);
    const b = noise(i / (long * 0.37) + 50, 0.5, seed + 1);
    const c = noise(i / (long * 0.13) + 9, 0.5, seed + 2);
    return tall * (a ** 1.5 * 0.86 + b * 0.25 + c * 0.1);
  };
  for (let i = 0; i < v.w; i++) {
    const top = line - up(i);
    const slope = up(i + 1.5) - up(i - 1.5);
    for (let j = Math.max(0, Math.round(top)); j < v.h; j++) {
      const down = (j - top) / (tall * 0.95);
      const folds = noise(i / 7 + j / 9, j / 15, seed + 7) - 0.5;
      const n = 0.14 + down * 0.9 + clamp(slope * 0.16, -0.2, 0.2) + folds * 0.3 * (1 - clamp(down));
      s.put(i, j, z, LAND, shade(lists[0], n, i, j, 1), shade(lists[1], Math.min(n * 0.84, 0.72), i, j, 1));
    }
  }
}

/**
 * The hills. Each: [the column and row where its top is seen (parts of the window), how far off it is, half how wide it
 * is (dots on a phone), how steep, dots from one hedge to the next, how hazy (0 to 1), its own noise, and what its
 * hedges go round: how far to the side of its top that is, and how far behind it (in halves of its width)]
 */
const HILLS = {
  tall: [
    [0.86, 0.385, 75, 70, 0.62, 4.4, 0.6, 3, 0.5, 0.5],
    [0.2, 0.425, 60, 76, 0.55, 4.8, 0.48, 11, -0.6, 0.6],
    [1.04, 0.475, 42, 80, 0.62, 5.4, 0.32, 17, 0.2, 0.9],
    [-0.02, 0.53, 32, 84, 0.6, 6, 0.2, 23, -0.3, 0.8],
    [0.8, 0.745, 15, 120, 0.42, 8.5, 0.06, 31, 1.1, 1.3],
    [0.02, 0.7, 10, 104, 0.5, 10, 0.02, 37, -1, 1.2],
    [1.12, 0.865, 7, 130, 0.5, 12, 0, 41, 0.8, 1.2],
  ],
  wide: [
    [0.17, 0.215, 85, 110, 0.5, 4.4, 0.6, 3, -0.5, 0.5],
    [0.74, 0.265, 75, 84, 0.5, 4.4, 0.56, 5, 0.7, 0.6],
    [1, 0.25, 60, 96, 0.6, 4.8, 0.42, 11, 0.2, 0.9],
    [0.43, 0.335, 50, 112, 0.55, 5.2, 0.38, 17, -0.7, 0.8],
    [0.02, 0.4, 33, 120, 0.6, 6, 0.24, 23, -0.3, 0.9],
    [0.7, 0.54, 22, 140, 0.45, 7.5, 0.12, 27, 1.1, 1],
    [0.25, 0.62, 14.5, 160, 0.45, 9, 0.05, 31, -0.9, 1.2],
    [1.05, 0.66, 12, 140, 0.5, 9.5, 0.02, 37, 0.7, 1.2],
    [0.57, 0.845, 7, 200, 0.4, 12.5, 0, 41, -1.1, 1.3],
  ],
};

/** The hills as they're used: where each top is from our eyes, and the shades it has in the haze, and without it. */
function hillsOf(v) {
  // (a hill's numbers are shares of the picture, and how far off it is)
  return HILLS[v.wide ? 'wide' : 'tall'].map(([col, row, z, half, steep, gap, haze, seed, aside, behind]) => {
    const q = z / v.far; // (how wide a dot is, there)
    return {
      x: (col * v.w - v.mid) * q,
      y: -(row * v.h - v.line) * q,
      z,
      half: half * v.size * q,
      steep,
      gap: gap * v.size * q * 1.5,
      seed,
      haze,
      aside,
      behind,
      lists: [haze, haze * 0.34].map((n) => TEA.map((c) => mix(c, MIST, n))),
    };
  });
}

/** A hedge cut through: how high it is from 0 (one path) to 1 (the next): rounded, with a narrow path between. */
const hedge = (t) => {
  const a = Math.abs(t - 0.5) * 2;
  return a > 0.86 ? 0 : Math.sqrt(1 - (a / 0.86) ** 2);
};

/** One hill at the spot (x, z): { y: how high the ground is, ring: how many hedges down from its top }. */
function onHill(m, x, z) {
  const lump = (noise(x / (m.half * 0.55) + 30, z / (m.half * 0.55) + 30, m.seed) - 0.5) * 2;
  const e = Math.max(0, Math.hypot(x - m.x, (z - m.z) * 0.8) / m.half + lump * 0.16);
  const round = Math.max(
    0,
    Math.hypot(x - m.x - m.aside * m.half, (z - m.z - m.behind * m.half) * 0.9) / m.half + lump * 0.2
  );
  return {
    y: m.y - m.half * m.steep * (Math.sqrt(0.06 + e * e * 1.25) - 0.245) * (0.75 + e * 0.4),
    ring: (round * m.half) / m.gap,
  };
}

/** How high the hill is with its hedges on. */
function withTea(m, x, z) {
  const { y, ring } = onHill(m, x, z);
  return y + hedge(ring - Math.floor(ring)) * m.gap * 0.42;
}

/** Paint the hills: for every column, out over them. */
function hills(s, v, list) {
  for (let i = 0; i < v.w; i++)
    for (const m of list) {
      // (each hill by itself: it's a heap, seen from nearby to just past its top)
      const way = (i + 0.5 - v.mid) / v.far;
      let last = null;
      let low = v.h + 8; // the lowest row of it that's still to paint
      const from = Math.max(1.25, m.z - m.half * 2.6);
      for (let z = from; z < Math.min(130, m.z + m.half * 0.9); z += Math.max(0.01, z * 0.0035)) {
        const row = v.line - (withTea(m, way * z, z) * v.far) / z;
        if (row < low) {
          const a = Math.max(0, Math.ceil(row));
          for (let j = Math.min(v.h - 1, Math.ceil(low) - 1); j >= a; j--) {
            const t = last && last.row > row ? clamp((last.row - j) / (last.row - row)) : 1;
            const pz = last ? last.z + (z - last.z) * t : z;
            paintTea(s, v, m, way * pz, pz, i, j);
          }
          low = Math.min(low, row);
        }
        last = { row, z };
      }
    }
}

/** One dot of a hill. The light comes from the left, above, and ahead. */
function paintTea(s, v, m, x, z, i, j) {
  if (s.at(i, j) < z) return;
  const e = m.gap * 0.07;
  const y = withTea(m, x, z);
  const dx = (withTea(m, x + e, z) - withTea(m, x - e, z)) / (2 * e);
  const dz = (withTea(m, x, z + e) - withTea(m, x, z - e)) / (2 * e);
  const light = (dx * 0.52 + 0.66 - dz * 0.42) / Math.hypot(dx, 1, dz);
  const { ring } = onHill(m, x, z);
  const top = hedge(ring - Math.floor(ring));
  const dot = z / v.far;
  const leaves = noise(x / (dot * 1.6), (y * 1.4 + z * 0.3) / (dot * 1.5), m.seed + 5) - 0.5;
  const big = cloudy(x / (m.half * 0.5) + 9, z / (m.half * 0.5) + 9, m.seed + 8) - 0.5;
  /** How light it is: `more` for when the sun is on it. */
  const n = (more) =>
    (0.1 + clamp(light, -0.1, 1) * (0.62 + more) + top * 0.24 + leaves * 0.26 * (1 - m.haze) + big * 0.24) *
    (top ? 1 : 0.45);
  const glitters = m.z < AWAY[1] && top > 0.75 && light > 0.55;
  s.put(
    i,
    j,
    z,
    glitters ? HEDGE : LAND,
    shade(m.lists[0], n(0), i, j, 0.9),
    shade(m.lists[1], n(0.1), i, j, 0.9)
  );
}

/**
 * A strip of mist that drifts through a valley, and comes round again: { w, h, dots: how thick it is at each dot (0 to 255), top: the row
 * that it begins on }.
 */
function mistStrip(v, { row, tall, much, seed }) {
  const w = v.across;
  const up = Math.ceil(tall * 2);
  const h = up * 2;
  const dots = new Uint8Array(w * h);
  /** Cloudy noise that joins up where the strip comes round again. */
  const soft = (i, j, a, b, own) => {
    const f = clamp((i - w + 50) / 50);
    const n = cloudy(i / a, j / b, own);
    return f ? n * (1 - f) + cloudy((i - w) / a, j / b, own) * f : n;
  };
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const d = (j - up + (soft(i, j, 34, 16, seed) - 0.5) * tall * 1.5) / tall;
      const n = much * Math.exp(-d * d * 1.5) * (0.5 + soft(i, j + 40, 26, 8, seed + 3));
      dots[j * w + i] = Math.min(0.94, n) * 255;
    }
  return { w, h, dots, top: Math.round(row) - up };
}

const STONE = colours('#6e6a4a #8f8a60 #b0a878 #cec594 #e6dfb6 #f8f3d6');

/** The rails' row in a column: a long, gentle bend. */
const railAt = (v, i) =>
  Math.round(v.rail + v.bend * ((i - v.mid) / v.w) ** 2 * 4 + v.climb * ((i - v.mid) / v.w));

/** The viaduct: a row of arches on high piers, right across the valley. */
function viaduct(s, v) {
  const long = Math.round(17 * v.size); // (from one pier to the next)
  const pier = Math.round(4.6 * v.size);
  const open = long - pier; // (an arch)
  const over = Math.round(4 * v.size); // (the wall over its top)
  const lists = [0.18, 0.04].map((haze) => STONE.map((c) => mix(c, MIST, haze)));
  const shadows = lists.map((list) => list.map((c) => mix(c, [60, 92, 70], 0.42)));
  const mid = open / 2;
  /** A dot of it in both pictures: of what's in the light, or in the shade. */
  const put = (i, j, z, from, n, soft) =>
    s.put(i, j, z, LAND, ...from.map((list) => shade(list, n, i, j, soft)));
  for (let i = 0; i < v.w; i++) {
    const top = railAt(v, i);
    const u = (((i + v.shift) % long) + long) % long; // (0 to `open`: in the arch)
    /** How far down an arch's edge is, this far across it. */
    const edge = (x) => over + mid * (1 - Math.sqrt(Math.max(0, 1 - ((x + 0.5 - mid) / mid) ** 2)));
    const arch = edge(u);
    for (let j = top; j < v.h; j++) {
      const down = j - top;
      const stones = (chance(Math.floor((i + ((j >> 1) & 1) * 2) / 4), j >> 1, 5) - 0.5) * 0.3;
      if (u < open && down >= arch) {
        // the far side of the arch is in the shade, and only shows at the right of it
        const deep = u + 2.4 * v.size;
        if (deep + 0.5 > open || down < edge(deep)) put(i, j, v.z + 0.5, shadows, 0.34 + stones * 0.5, 0.7);
        continue;
      }
      const joint = (j & 1) === 0 && chance(i >> 2, j >> 1, 8) < 0.3 ? -0.14 : 0;
      let n = 0.62 + stones + joint - (u >= open ? ((u - open) / pier) * 0.34 - 0.08 : 0);
      if (down < 3) n = [0.98, 0.8, 0.22][down];
      else if (u < open && down - arch > -1.3) n += 0.16;
      put(i, j, v.z, lists, n, 0.5);
    }
  }
}

const KINDS = 9;

/** How big a puff is, of kind n (half as wide, in dots on a phone). */
const puffSize = (n) => 1.6 + n * 1.05;

/** Puffs of steam, in KINDS sizes (each the same one as the last, but larger): on a sheet, `side` dots each. See drawSteam. */
function puffs(v) {
  const side = Math.ceil(puffSize(KINDS - 1) * 2 * v.size) + 2;
  const list = colours('#c3cfb2 #d6debf #e7ebd0 #f5f6e2 #fffef6');
  const w = side * KINDS;
  const h = side * 2; // (two sorts)
  const dots = new Uint8ClampedArray(w * h * 4);
  for (let n = 0; n < KINDS * 2; n++) {
    const q = puffSize(n % KINDS) * v.size;
    const [x0, y0] = [(n % KINDS) * side, n < KINDS ? 0 : side];
    for (let j = 0; j < side; j++)
      for (let i = 0; i < side; i++) {
        const [a, b] = [(i + 0.5 - side / 2) / q, (j + 0.5 - side / 2) / (q * 0.88)];
        const d = Math.hypot(a, b) + (noise(i / 2.4 + n * 7, j / 2.4, 60 + n) - 0.5) * 0.55;
        if (d > 1) continue;
        const k = ((y0 + j) * w + x0 + i) * 4;
        dots.set(shade(list, 0.62 - a * 0.22 - b * 0.44, i, j, 0.8), k);
        dots[k + 3] = 255;
      }
  }
  return { w, h, dots, side };
}

/** The row where a hill's top edge is, in a column. */
function crest(v, m, i) {
  const way = (i + 0.5 - v.mid) / v.far;
  let best = v.h;
  for (let z = Math.max(1.25, m.z - m.half * 2); z < m.z + m.half * 0.9; z *= 1.01)
    best = Math.min(best, v.line - (onHill(m, way * z, z).y * v.far) / z);
  return best;
}

/** A tree for shade among the tea, its foot at the dot (x, y), `tall` dots high. */
function tree(s, x, y, tall, z, haze, seed) {
  const [crown, trunk] = [
    colours('#1f4a34 #2f6a3c #4a8a42 #74ab48 #a7ca5e #d6e894'),
    colours('#4a3a26 #7d6540'),
  ].map((list) => [haze, haze * 0.34].map((n) => list.map((c) => mix(c, MIST, n))));
  for (let j = 0; j < tall * 0.5; j++)
    for (let i = 0; i < (tall > 11 ? 2 : 1); i++)
      s.put(Math.round(x) + i, Math.round(y) - j, z, LAND, trunk[0][i ? 1 : 0], trunk[1][i ? 1 : 0]);
  const r = dice(seed);
  for (let n = 0; n < 4; n++) {
    const [cx, cy] = [x + (r() - 0.5) * tall * 0.5, y - tall * (0.5 + n * 0.13)];
    leafy(s, cx, cy, tall * (0.34 - n * 0.045), tall * 0.2, z - n * 0.005, LAND, crown, seed + n);
  }
}

// how a red panda can look (see pandaDots). The first ones are for picking, and the last three for a win: POSE says which is which
const POSES = [
  {},
  { shut: true },
  { wag: 0.9 },
  { wag: -0.9 },
  { reach: 0.5 },
  { reach: 1 },
  { turn: -0.35 },
  { turn: 0.05 },
  { cheer: 0.5 },
  { cheer: 1, shut: true },
  { cheer: 1, shut: true, wag: 0.9 },
];

const POSE = {
  still: 0,
  shut: 1,
  wag: 2,
  back: 3,
  lift: 4,
  up: 5,
  away: 6,
  ahead: 7,
  throws: 8,
  cheers: 9,
  sways: 10,
};

/**
 * A red panda that picks tea, its head's middle at the dot (x, y), in all its poses next to each other: { w, h, dots, one (how wide
 * each is), x, y (where its left top corner goes), z }. It stands on the hill there, so the hedges in front of it hide it from
 * the waist down. q, more: see pandaDots; deep: how far below its head its waist is.
 */
function picker(s, x, y, q, { deep = 2.45, ...more }) {
  const poses = POSES.map((pose) => pandaDots(q, { ...more, ...pose, turn: pose.turn ?? 0.5 }));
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
  const [a, b] = [Math.round(x), Math.round(y)];
  return { w, h, dots, one, x: a + x0, y: b + y0, z: s.at(a, b + Math.round(q * deep)), q };
}

/**
 * Paint the scene, in pieces: it in the mist, and without it; the map of what's where (see `plate`), with the places of those far off who pick
 * there too (`small`: [x, y, z, haze, flip] each) and of the letter wheel; three strips of mist; the steam; and the red pandas (`null`s where a phone has one less).
 */
function* teaPictures(w, h, wheel = wheelIn(w, h), look = {}) {
  const v = teaView(w, h, wheel, look);
  const s = plate(w, h, 2);
  const q = v.size;
  sky(s, v);
  const peaks = v.wide
    ? [
        [0.25, 50, 64],
        [0.3, 42, 50],
        [0.34, 32, 38],
      ]
    : [
        [0.335, 62, 44],
        [0.375, 50, 36],
        [0.41, 36, 28],
      ];
  // (the one farthest off first)
  peaks.forEach(([row, tall, long], n) =>
    ridge(s, v, {
      line: h * row,
      tall: tall * q,
      long: long * q,
      seed: [4, 12, 21][n],
      z: 900 - n * 100,
      haze: [0.56, 0.34, 0.12][n],
    })
  );
  const list = hillsOf(v);
  hills(s, v, list);
  viaduct(s, v);
  const trees = v.wide
    ? [
        [3, 0.44, 13, 11],
        [3, 0.415, 10, 13],
        [5, 0.775, 15, 15],
        [5, 0.735, 12, 17],
        [7, 0.965, 20, 19],
      ]
    : [
        [1, 0.1, 10, 7],
        [1, 0.045, 7, 9],
        [2, 0.95, 13, 11],
        [4, 0.93, 15, 13],
      ];
  for (const [n, col, tall, seed] of trees)
    tree(s, col * w, crest(v, list[n], col * w) + 1, tall * q, list[n].z * 0.99, list[n].haze, seed);
  const small = v.wide
    ? [[0.1 * w, crest(v, list[4], 0.1 * w) + 16 * q, 25, 0.16, false]]
    : [
        [0.035 * w, crest(v, list[3], 0.035 * w) + 9 * q, 27.5, 0.14, false],
        [0.9 * w - 4, crest(v, list[2], 0.9 * w) + 12 * q, 35, 0.24, true],
      ];
  const [misty, clear, map] = s.pictures;
  const sheets = v.pickers.map((one) => picker(s, ...one));
  yield misty;
  yield clear;
  yield { ...map, small, wheel };
  for (const one of v.mists) yield mistStrip(v, one);
  yield puffs(v);
  for (let n = 0; n < 3; n++) yield sheets[n] ?? { w: 0, h: 0, dots: new Uint8ClampedArray(0) };
}

// ---------------- what there is to show ----------------

/** For SHOWS: a part of the scene. tall: how much higher it's painted than there's room for, from: where what's seen of it starts (a share of that), look(w, h): what's different in it (see teaView). */
const part = (tall, from, look = () => ({})) => ({
  /** Its pictures. */
  paint: (w, h) => teaPictures(w, Math.round(h * tall), undefined, look(w, Math.round(h * tall))),
  /** Plays it, moved up by what isn't seen. */
  play(w, h, pics) {
    const high = Math.round(h * tall);
    const draw = teaPlay(w, high, pics, look(w, high));
    /** Draw it for a moment. */
    return (ctx, t, win) =>
      draw({ putImageData: (paper) => ctx.putImageData(paper, 0, -Math.round(high * from)) }, t, win);
  },
});
/** No red panda in sight. */
const nobody = () => ({ pickers: [] });
/** A hedge of tea right across, from the row top(i) down. */
function hedgeRow(s, top, z, own = 5) {
  for (let i = 0; i < s.w; i++) {
    const y0 = top(i) + (noise(i / 2.3, 1, own) - 0.5) * 3;
    for (let j = Math.max(0, Math.round(y0)); j < s.h; j++) {
      const down = (j - y0) / (s.h * 0.3);
      const leaves = noise(i / 1.7, (j * 1.3) / 1.6, own + 1) - 0.5;
      const big = cloudy(i / 9, j / 7, own + 2) - 0.5;
      const n = 0.84 - Math.min(0.6, down * 0.62) + leaves * 0.34 + big * 0.24;
      s.put(i, j, z, HEDGE, shade(TEA, n, i, j, 0.9));
    }
  }
}
/** For SHOWS: a red panda behind a hedge. how: how it's drawn (see pandaDots), q: half its head's width, as a share of the picture; over(t, win): { pose, up, down (how far it's ducked) } */
const atWork = (q, how, over) => ({
  /** It in all its poses, and the hedge. */
  paint(w, h) {
    const s = plate(w, h);
    hedgeRow(s, (i) => h * 0.74 + ((i - w / 2) / w) ** 2 * h * 0.16, 1);
    return [
      s.pictures[0],
      picker({ at: () => 2 }, w * (how.tail === false ? 0.5 : 0.44), h * 0.36, w * q, how),
    ];
  },
  /** It picks tea. */
  play(w, h, [{ dots: hedgeDots }, sheet]) {
    const pic = bare(w, h);
    /** Draw it for a moment. */
    return (ctx, t, win) => {
      pic.begin();
      const { pose, up = 0, down = 0 } = over(t, win);
      const now = { ...sheet, y: sheet.y + Math.round(down * h) };
      drawPicker(pic, now, pose, Math.round(up * 0.42 * sheet.q));
      for (let j = 0, k = 0; j < h; j++)
        for (let i = 0; i < w; i++, k += 4)
          if (hedgeDots[k + 3]) pic.put(i, j, 1, hedgeDots.subarray(k, k + 3));
      if (win != null) drawLeaves(pic, [now], { size: w / 62 }, win);
      pic.show(ctx);
    };
  },
});
/** A leaf of tea from a to b ([column, row] each), `half` dots wide at most to each side, bowed by `bow`, on a plate. */
function teaLeaf(s, a, b, half, bow, z) {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const long = Math.hypot(dx, dy);
  const [ux, uy] = [dx / long, dy / long];
  for (let n = 0; n <= long * 3; n++) {
    const t = n / (long * 3);
    const wide = half * Math.sin(Math.PI * t ** 0.8) ** 0.8 * (1 - t * 0.25);
    const off = Math.sin(Math.PI * t) * bow;
    for (let d = -wide; d <= wide; d += 0.4) {
      const [x, y] = [a[0] + dx * t - uy * (d + off), a[1] + dy * t + ux * (d + off)];
      const [i, j] = [Math.round(x), Math.round(y)];
      const vein =
        Math.abs(d) < 0.5 ? 0.3 : Math.abs(((t * long) / 3.2 + Math.abs(d) * 0.55) % 1) < 0.16 ? 0.12 : 0;
      const edge = Math.abs(d) > wide - 0.8 ? -0.16 : 0;
      s.put(
        i,
        j,
        z,
        1,
        shade(
          TEA,
          0.5 + (uy * d > 0 || (uy === 0 && d < 0) ? 0.2 : -0.06) + t * 0.14 + vein + edge,
          i,
          j,
          0.5
        )
      );
    }
  }
}
const DROP = [
  [255, 255, 255],
  [196, 232, 220],
  [120, 186, 170],
];
/** A drop of dew, `q` dots wide to each side, its middle at (x, y). */
function drawDrop(pic, x, y, q) {
  for (let j = Math.floor(-q * 1.5); j <= q; j++)
    for (let i = -Math.ceil(q); i <= q; i++) {
      const wide = j < 0 ? q * (1 + j / (q * 1.6)) : Math.sqrt(Math.max(0, q * q - j * j));
      if (Math.abs(i) > wide) continue;
      pic.put(
        Math.round(x) + i,
        Math.round(y) + j,
        0.4,
        DROP[i < 0 && j < q * 0.2 ? 0 : i > 0 && j > 0 ? 2 : 1],
        0.95
      );
    }
}
/** Steam that curls up from (x, y), `tall` dots high. many: how many wisps, strong: how thick it is. */
function drawWisps(pic, x, y, wide, tall, t, many, strong) {
  for (let n = 0; n < many; n++)
    for (let m = 0; m < tall; m++) {
      const f = m / tall;
      const at =
        x +
        (many > 1 ? (n / (many - 1) - 0.5) * wide : 0) +
        Math.sin(f * 5 - t * 1.9 + n * 1.7) * (1 + f * wide * 0.16);
      const a =
        strong *
        Math.sin(Math.PI * Math.min(1, f * 1.15 + 0.04)) *
        (0.6 + 0.4 * Math.sin(f * 7 - t * 2.4 + n * 2.6));
      if (a > 0.05)
        for (const [d, much] of [
          [0, 1],
          [1, 0.75],
          [-1, 0.35],
        ])
          pic.put(
            Math.round(at) + d,
            Math.round(y - m),
            0.3,
            [255, 255, 250],
            steps(a * much, Math.round(at) + d, Math.round(y - m))
          );
    }
}
/** For SHOWS: something by itself, painted once by draw(plate, w, h); over(pic, t, win): what moves. */
const still2 = (draw, over) => ({
  /** It. */
  paint(w, h) {
    const s = plate(w, h);
    draw(s, w, h);
    return [s.pictures[0]];
  },
  /** With what moves. */
  play(w, h, [{ dots }]) {
    const pic = bare(w, h);
    /** Draw it for a moment. */
    return (ctx, t, win) => {
      pic.begin(dots);
      over(pic, t, win, dots);
      pic.show(ctx);
    };
  },
});
/** Young leaves that fly up from (x, y) in a win. many of them; size: how big that is. */
function burst(pic, x, y, size, win, many, seed, from = 0.1) {
  const r = seeded(seed);
  for (let p = 0; p < many; p++) {
    const [way, up, late, spin] = [r() * 2 - 1, 0.6 + r() * 0.5, from + r() * 1.5, r() * 6];
    const age = win - late;
    if (age < 0 || age > 2) continue;
    const i = Math.round(x + way * size * 0.5 * Math.min(1, age * 1.3) + Math.sin(age * 5 + spin) * 2.5);
    const j = Math.round(y - size * up * (1.9 * age - 1.05 * age * age));
    const [light, dark] = YOUNG[p % 3];
    LEAF[Math.floor(age * 7 + spin) & 3].forEach((row, b) =>
      [...row].forEach(
        (c, a) => c !== '.' && pic.put(i + a, j + b, 0.2, c === 'l' ? light : dark, clamp((2 - age) / 0.4))
      )
    );
  }
}
const CLAY = colours('#5a2c1e #7d4029 #a35836 #c67a4c #e6a470 #f8d0a2');
const CHINA = colours('#8fb3b0 #b7d0c8 #dbe8dc #f4f6ea #ffffff');
const SHOWS = {
  // (all of it, as in the game: what's in it keeps clear of where the letter wheel would be)
  scene: {
    paint: (w, h, { W, H, dot }) => teaPictures(w, h, wheelOn(W, H, dot)),
    play: (w, h, pics) => teaPlay(w, h, pics),
  },
  panda: atWork(0.2, {}, (t, win) => ({ pose: poseAt(t, 0, win), up: hopAt(win, 0) })),
  peeking: atWork(0.25, { flip: true, seed: 4, tail: false }, (t, win) => {
    const s = (t + 1.4) % 7;
    const ducks = win == null ? eased(swell(s, 3.2, 3.5, 4.6, 5)) : 0;
    return { pose: poseAt(t * 0.9, 1, win), up: hopAt(win, 0), down: 0.1 + ducks * 0.44 };
  }),
  pair: part(1.75, 0.36, (w, h) => ({
    wide: false,
    size: h / 190,
    pickers: [
      [w * 0.27, h * 0.535, (13 * h) / 190, {}],
      [w * 0.74, h * 0.575, (12 * h) / 190, { flip: true, seed: 4 }],
    ],
  })),
  train: part(2, 0.1, (w, h) => ({ ...nobody(), wide: true, size: h / 220, rail: Math.round(h * 0.34) })),
  hills: part(1.5, 0.3, (w, h) => ({ ...nobody(), wide: true, size: h / 220, rail: h * 4 })),
  mountains: part(2.3, 0, (w, h) => ({ ...nobody(), wide: true, size: h / 220, rail: h * 4 })),
  engine: {
    /** It runs on the spot; for its win twice as fast. */
    play(w, h) {
      const pic = bare(w, h);
      const inks = Object.fromEntries(Object.entries(INKS).map(([k, c]) => [k, colours(c)[0]]));
      const art = dotsOf(ENGINE, inks);
      const [x, y] = [Math.round(w / 2 - 10.5), Math.round(h * 0.74)];
      const puff = colours('#c3cfb2 #d6debf #e7ebd0 #f5f6e2 #fffef6');
      /** Draw it for a moment. */
      return (ctx, t, win) => {
        pic.begin();
        const run = t * 9 + (win == null ? 0 : 60 * eased(clamp(win / 4)));
        for (let i = 0; i < w; i++) {
          pic.put(i, y + 1, 2, STONE[4]);
          if ((i + Math.floor(run)) % 4 < 2) pic.put(i, y + 2, 2, STONE[1]);
        }
        const bob = Math.floor(run / 9) % 4 === 0 ? 1 : 0;
        for (const [i, up, c] of art) pic.put(x + i, y - up + (up < 2 ? 0 : bob), 1, c);
        const turn = Math.floor(run / 3) & 3;
        for (let i = 0; i < 7; i++)
          pic.put(x + 6 + i + [0, 1, 0, -1][turn], y - 1 - [0, 0, 1, 0][turn], 0.9, inks.s);
        // (steam from its chimney)
        const every = win == null ? 0.42 : 0.16;
        for (let n = 0; n < 2.2 / every; n++) {
          const age = (t % every) + n * every;
          const f = age / 2.2;
          if (f > 1) continue;
          const own = Math.round((t - age) / every);
          const q = 1.2 + f * (win == null ? 3 : 4.2);
          const [cx, cy] = [
            x + 15.5 - age * (win == null ? 5 : 8),
            y - 11 - Math.sqrt(f) * h * 0.4 + Math.sin(own * 2.3) * f * 2,
          ];
          for (let j = Math.floor(cy - q); j <= cy + q; j++)
            for (let i = Math.floor(cx - q); i <= cx + q; i++) {
              const [a, b] = [(i + 0.5 - cx) / q, (j + 0.5 - cy) / q];
              if (a * a + b * b < 1)
                pic.put(
                  i,
                  j,
                  1.5,
                  shade(puff, 0.62 - a * 0.22 - b * 0.44, i, j, 0.8),
                  steps(1.3 - f * 1.3, i, j)
                );
            }
        }
        pic.show(ctx);
      };
    },
  },
  passenger: {
    /** The side of the carriage, and who's in it, in every pose. */
    paint(w, h) {
      const s = plate(w, h);
      const red = [INKS.d, INKS.r, INKS.R].map((c) => colours(c)[0]);
      const [brass, shine] = [INKS.g, INKS.G].map((c) => colours(c)[0]);
      const [x0, x1, y0, y1] = paneOf(w, h);
      for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++) {
          const inside = i >= x0 && i < x1 && j >= y0 && j < y1;
          const round = (i === x0 || i === x1 - 1) && (j === y0 || j === y1 - 1);
          if (inside && !round) continue;
          const line = Math.abs(j - h * 0.82) < 0.6 ? shine : Math.abs(j - h * 0.82 - 1) < 0.6 ? brass : null;
          const frame = i >= x0 - 2 && i < x1 + 2 && j >= y0 - 2 && j < y1 + 2;
          const board = (i + 3) % 9 === 0 ? 0 : 1;
          s.put(
            i,
            j,
            1,
            1,
            frame ? (i < x0 || j < y0 ? shine : brass) : j < 2 ? red[2] : (line ?? red[board])
          );
        }
      return [
        s.pictures[0],
        picker({ at: () => 3 }, w * 0.5, y0 + (y1 - y0) * 0.56, Math.min(w, h) * 0.19, { tail: false }),
      ];
    },
    /** The hills glide by on the glass; for its win it waves. */
    play(w, h, [{ dots: wall }, sheet]) {
      const pic = bare(w, h);
      const [x0, x1, y0, y1] = paneOf(w, h);
      const room = colours('#6b4a34 #8a6244 #a97d56');
      /** Draw it for a moment. */
      return (ctx, t, win) => {
        pic.begin(wall);
        const bob = Math.floor(t * 3) % 5 === 0 ? 1 : 0;
        for (let j = y0; j < y1; j++)
          for (let i = x0; i < x1; i++)
            pic.put(i, j, 4, shade(room, 0.3 + ((j - y0) / (y1 - y0)) * 0.5, i, j, 0.6));
        const waves = win != null && win > 0.2 && win < 3.7;
        const pose = waves
          ? [POSE.cheers, POSE.throws][Math.floor(win * 5) % 2]
          : [POSE.still, POSE.away, POSE.ahead, POSE.still][Math.floor(t / 2.2) % 4];
        const { dots, one } = sheet;
        const seen = t % 4.3 < 0.14 && !waves ? POSE.shut : pose;
        for (let j = 0; j < sheet.h; j++)
          for (let i = 0; i < one; i++) {
            const k = (j * sheet.w + seen * one + i) * 4;
            const [a, b] = [sheet.x + i, sheet.y + j + bob];
            if (dots[k + 3] && a >= x0 && a < x1 && b >= y0 && b < y1)
              pic.put(a, b, 3, dots.subarray(k, k + 3));
          }
        // (what's mirrored in the glass: hills going by, and the light on it)
        for (let j = y0; j < y1; j++)
          for (let i = x0; i < x1; i++) {
            const far = i + t * 26;
            const hill = y1 - (y1 - y0) * (0.16 + 0.34 * noise(far / 19, 3, 7));
            if (j > hill) pic.put(i, j, 2, TEA[j < hill + 1.5 ? 6 : 4], 0.34);
            if (Math.abs(i - x0 - (y1 - j) * 0.7 - (x1 - x0) * 0.1) < 2.5)
              pic.put(i, j, 2, [255, 255, 250], 0.26);
          }
        pic.show(ctx);
      };
    },
  },
  sprig: still2(
    (s, w, h) => {
      /** A place, given in shares of the tile. */
      const at = (x, y) => [w * x, h * y];
      for (let n = 0; n < h * 0.5; n++) {
        const t = n / (h * 0.5);
        for (let i = 0; i < 2; i++)
          s.put(
            Math.round(w * (0.47 + t * 0.05) + Math.sin(t * 2) * 1.5) + i,
            Math.round(h * 0.98 - n),
            2,
            1,
            TEA[i ? 3 : 4]
          );
      }
      teaLeaf(s, at(0.5, 0.66), at(0.07, 0.42), h * 0.13, -h * 0.05, 1.5);
      teaLeaf(s, at(0.52, 0.6), at(0.94, 0.3), h * 0.135, h * 0.05, 1.4);
      teaLeaf(s, at(0.52, 0.56), at(0.5, 0.08), h * 0.075, h * 0.02, 1);
    },
    (pic, t, win) => {
      const { w, h } = pic;
      const spots = [
        [0.1, 0.44, 0],
        [0.93, 0.33, 1.9],
        [0.3, 0.6, 3.1],
        [0.7, 0.52, 4.4],
      ];
      for (const [n, [x, y, when]] of spots.entries()) {
        // (it grows at a leaf's tip, hangs there, and falls)
        const s = win == null || win > 3.2 ? (t + when) % 6.5 : 5.2 + (win - 0.2 - n * 0.16);
        if (win != null && win <= 3.2 && win < 0.2 + n * 0.16) {
          drawDrop(pic, w * x, h * y, h * 0.05);
          continue;
        }
        const falls = Math.max(0, s - 5.2);
        const j = h * y + falls * falls * h * 1.5;
        if (j < h * 1.05 && (n < 2 || win != null)) drawDrop(pic, w * x, j, h * 0.05 * Math.min(1, s / 1.2));
      }
      if (win != null) {
        const a = swell(win, 0.1, 0.4, 0.9, 1.3);
        for (const [x, y] of [
          [0.34, 0.43],
          [0.72, 0.4],
          [0.5, 0.22],
          [0.2, 0.47],
          [0.84, 0.34],
        ])
          for (const [i, j] of [
            [0, 0],
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ])
            pic.put(Math.round(w * x) + i, Math.round(h * y) + j, 0.3, DEW, a * (i || j ? 0.6 : 1));
      }
    }
  ),
  basket: still2(
    (s, w, h) => {
      const [cx, top, low] = [w / 2, h * 0.52, h * 0.93];
      for (let j = Math.round(top); j < low; j++) {
        const t = (j - top) / (low - top);
        const half = w * (0.35 - t * 0.09);
        /** How much lower the basket's rim is there than at its sides. */
        const sag = (i) => Math.sqrt(Math.max(0, 1 - (i / half) ** 2)) * h * 0.05;
        for (let i = -Math.round(half); i <= half; i++) {
          const y = Math.round(j + sag(i));
          // (woven: each strand goes over one and under the next)
          const over = (Math.floor((i + 60) / 3) + Math.floor(j / 3)) % 2;
          const n = 0.5 - (i / half) * 0.32 + (over ? 0.16 : -0.14) + (j % 3 === 0 ? -0.14 : 0) - t * 0.1;
          s.put(Math.round(cx + i), y, 1, 1, shade(CANE, t < 0.1 || t > 0.94 ? n + 0.26 : n, i + 60, j, 0.5));
        }
      }
      // (heaped with young leaves)
      for (let i = -Math.round(w * 0.34); i <= w * 0.34; i++)
        for (let j = -Math.round(h * 0.09); j <= h * 0.05; j++)
          if (Math.hypot(i / (w * 0.345), j / (h * (j < 0 ? 0.1 : 0.06))) < 1)
            s.put(
              Math.round(cx + i),
              Math.round(top + j),
              1.3,
              1,
              shade(TEA, 0.34 + (noise(i / 2, j / 2, 8) - 0.5) * 0.5, i + 50, j + 20, 0.8)
            );
      const r = dice(4);
      for (let n = 0; n < 15; n++) {
        const a = (n / 14 - 0.5) * 2;
        leafy(
          s,
          cx + a * w * 0.27,
          top - (1 - a * a) * h * 0.13 + r() * 3,
          w * 0.12,
          h * 0.09,
          1.2 + (n % 4) * 0.01,
          1,
          [TEA.slice(2)],
          30 + n
        );
      }
      for (let n = 0; n < 9; n++) {
        const a = (r() - 0.5) * 1.5;
        const y = top - (1 - a * a) * h * 0.17;
        teaLeaf(
          s,
          [cx + a * w * 0.26, y + h * 0.06],
          [cx + a * w * 0.34 + (r() - 0.5) * 6, y - h * 0.09],
          w * 0.045,
          1,
          1.1
        );
      }
    },
    (pic, t, win) => {
      const { w, h } = pic;
      if (win == null) {
        // (one leaf drifts down on it now and then)
        const age = (t % 5) - 0.5;
        if (age > 0 && age < 2.3)
          LEAF[Math.floor(age * 5) & 3].forEach((row, b) =>
            [...row].forEach(
              (c, a) =>
                c !== '.' &&
                pic.put(
                  Math.round(w * 0.62 - age * w * 0.07 + Math.sin(age * 4) * 3) + a,
                  Math.round(h * (0.06 + age * 0.13)) + b,
                  0.3,
                  YOUNG[0][c === 'l' ? 0 : 1],
                  clamp((2.3 - age) * 3)
                )
            )
          );
      } else burst(pic, w / 2, h * 0.36, h * 0.6, win, 46, 9);
    }
  ),
  cup: still2(
    (s, w, h) => {
      const [cx, top, low] = [w * 0.47, h * 0.53, h * 0.87];
      // (its saucer)
      for (let i = -Math.round(w * 0.42); i <= w * 0.42; i++)
        for (let j = 0; j < h * 0.1; j++) {
          const d = Math.hypot(i / (w * 0.42), (j - h * 0.03) / (h * 0.055));
          if (d < 1)
            s.put(
              Math.round(cx + i),
              Math.round(low + j),
              2,
              1,
              shade(CHINA, 0.62 - (i / w) * 0.5 - d * 0.1 + (d > 0.86 ? 0.2 : 0), i + 50, j, 0.5)
            );
        }
      // (its handle)
      for (let a = -1.5; a < 1.6; a += 0.04)
        for (const q of [0.1, 0.115, 0.13])
          s.put(
            Math.round(cx + w * 0.27 + Math.cos(a) * w * q * 1.2),
            Math.round(h * 0.67 + Math.sin(a) * h * q),
            1.6,
            1,
            shade(CHINA, 0.5 - Math.sin(a) * 0.3, 3, 2, 0.3)
          );
      for (let j = 0; j <= low - top; j++) {
        const t = j / (low - top);
        const half = w * 0.3 * (1 - t ** 2.6 * 0.5);
        for (let i = -Math.round(half); i <= half; i++) {
          const y = Math.round(top + j);
          let c = shade(CHINA, 0.66 - (i / half) * 0.42 - t * 0.16, i + 50, j, 0.6);
          // (a sprig of tea painted on it)
          if (Math.abs(t - 0.45) < 0.28) {
            const g = [
              [0, 0.45, 0.16, 0.1],
              [-0.3, 0.36, 0.14, 0.09],
              [0.28, 0.38, 0.14, 0.09],
            ].some(
              ([x, y2, a, b]) =>
                Math.hypot((i / half - x) / a, (t - y2 - (i / half - x) * (x < 0 ? 0.5 : -0.5)) / b) < 1
            );
            if (g) c = TEA[i < 0 ? 4 : 3];
          }
          s.put(Math.round(cx + i), y, 1.5, 1, c);
        }
      }
      // (its rim, and the tea)
      for (let i = -Math.round(w * 0.3); i <= w * 0.3; i++)
        for (let j = -4; j <= 4; j++) {
          const d = Math.hypot(i / (w * 0.3), j / (h * 0.06));
          if (d < 1)
            s.put(
              Math.round(cx + i),
              Math.round(top + j),
              1.4,
              1,
              d > 0.82
                ? CHINA[j > 0 ? 4 : 3]
                : shade(TEA, 0.66 + (i / w) * 0.5 + (j < -1 ? -0.2 : 0), i + 50, j + 9, 0.6)
            );
        }
    },
    (pic, t, win) => {
      const { w, h } = pic;
      const much = win == null ? 0.8 : 0.8 * (1 - swell(win, 0.2, 0.8, 3, 3.8));
      drawWisps(pic, w * 0.47, h * 0.48, w * 0.3, h * 0.44, t, 3, much);
      if (win == null) return;
      const [a, grown] = [swell(win, 0.3, 0.9, 2.9, 3.6), 0.6 + 0.4 * eased(clamp(win / 1.4))];
      const q = w * 0.17 * grown;
      for (let j = 0; j < h * 0.5; j++)
        for (let i = 0; i < w; i++) {
          const [x, y] = [(i - w * 0.47 + Math.sin(j / 4 - win * 3)) / q, (h * 0.25 - win * 1.2 - j) / q];
          const f = (x * x + y * y - 1) ** 3 - x * x * y * y * y;
          if (f < 0) pic.put(i, j, 0.3, [255, 255, 250], steps(a * 0.94, i, j));
        }
    }
  ),
  teapot: still2(
    (s, w, h) => {
      const [cx, cy, rx, ry] = [w * 0.48, h * 0.66, w * 0.27, h * 0.22];
      /** A round bit of clay. */
      const round = (x, y, a, b, z, more = 0) => {
        for (let j = -Math.ceil(b); j <= b; j++)
          for (let i = -Math.ceil(a); i <= a; i++)
            if (Math.hypot(i / a, j / b) <= 1)
              s.put(
                Math.round(x + i),
                Math.round(y + j),
                z,
                1,
                shade(
                  CLAY,
                  0.56 - (i / a) * 0.3 - (j / b) * 0.3 + more,
                  Math.round(x + i),
                  Math.round(y + j),
                  0.7
                )
              );
      };
      // (its spout, and the handle over it)
      for (let t = 0; t <= 1; t += 0.02)
        round(
          cx + rx * 0.8 + t * w * 0.19,
          cy - t * t * h * 0.2 + h * 0.02,
          w * (0.055 - t * 0.022),
          w * (0.055 - t * 0.022),
          1.2
        );
      for (let a = -0.25; a < Math.PI + 0.25; a += 0.02)
        round(
          cx + Math.cos(a) * w * 0.25,
          cy - ry * 0.75 - Math.sin(a) * h * 0.3,
          w * 0.018,
          w * 0.018,
          1.6,
          0.1
        );
      round(cx, cy, rx, ry, 1);
      for (let i = -Math.round(rx * 0.55); i <= rx * 0.55; i++)
        s.put(Math.round(cx + i), Math.round(cy + ry), 0.9, 1, CLAY[0]);
      for (let i = -Math.round(rx); i <= rx; i++)
        if (Math.abs(i) < rx * 0.93)
          s.put(
            Math.round(cx + i),
            Math.round(cy - ry * 0.05 + Math.sqrt(1 - (i / rx) ** 2) * 2),
            0.9,
            1,
            CLAY[i < 0 ? 4 : 3]
          );
    },
    (pic, t, win) => {
      const { w, h } = pic;
      const boils = win == null ? 0 : swell(win, 0.2, 0.7, 3.2, 3.8);
      const hop = boils ? Math.round(Math.abs(Math.sin(win * 13)) * h * 0.05 * boils) : 0;
      const tip = boils ? Math.round(Math.sin(win * 13)) : 0;
      // (its lid)
      const [cx, y] = [w * 0.48, h * 0.455 - hop];
      for (let i = -Math.round(w * 0.15); i <= w * 0.15; i++)
        for (let j = 0; j < 4; j++)
          if (Math.abs(i) < w * 0.15 * Math.sqrt(1 - ((3 - j) / 4.2) ** 2))
            pic.put(
              Math.round(cx + i),
              Math.round(y + j + (i * tip) / 9),
              0.8,
              shade(CLAY, 0.7 - (i / w) * 1.3 - j * 0.07, i + 40, j, 0.5)
            );
      for (let i = -1; i <= 1; i++)
        for (let j = -3; j < 0; j++)
          pic.put(Math.round(cx) + i, Math.round(y) + j, 0.8, CLAY[j === -3 ? 5 : i < 0 ? 4 : 3]);
      drawWisps(
        pic,
        w * 0.9,
        h * 0.46,
        w * 0.06,
        h * (0.26 + boils * 0.16),
        t * (1 + boils),
        boils ? 3 : 2,
        0.62 + boils * 0.38
      );
      if (boils) drawWisps(pic, cx, h * 0.42, w * 0.26, h * 0.3, t * 1.8, 4, boils * 0.8);
    }
  ),
  tree: still2(
    (s, w, h) => {
      tree(s, w * 0.48, h * 0.93, h * 0.84, 1, 0, 19);
      for (let i = Math.round(w * 0.22); i < w * 0.78; i++)
        for (let j = 0; j < 3; j++)
          if (Math.abs(i - w / 2) < w * (0.28 - j * 0.04))
            s.put(i, Math.round(h * 0.93) + j, 1.1, 1, TEA[4 - j]);
    },
    (pic, t, win) => {
      const { w, h } = pic;
      const r = seeded(14);
      // (a leaf now and then, and many in a gust)
      for (let n = 0; n < 60; n++) {
        const [x, y, late, sort] = [w * (0.24 + r() * 0.5), h * (0.12 + r() * 0.4), r(), Math.floor(r() * 3)];
        const age = n < 2 ? ((t * 0.17 + late) % 1) * 3 : win == null ? -1 : win - 0.2 - late * 1.5;
        if (age < 0 || age > 2.2) continue;
        const gust = n < 2 ? 0.05 : 0.3;
        const [light, dark] = YOUNG[sort];
        const [i, j] = [
          Math.round(x + age * age * w * gust + Math.sin(age * 5 + n) * 2),
          Math.round(y + age * h * 0.2),
        ];
        if (j < h * 0.94)
          LEAF[Math.floor(age * 6 + n) & 3].forEach((row, b) =>
            [...row].forEach(
              (c, a) =>
                c !== '.' && pic.put(i + a, j + b, 0.3, c === 'l' ? light : dark, clamp((2.2 - age) * 2.5))
            )
          );
      }
    }
  ),
  dew: still2(
    (s, w, h) => {
      for (const [n, top] of [0.02, 0.3, 0.62].entries())
        hedgeRow(
          s,
          (i) => h * top + Math.sin(i / (w * 0.14) + n * 2) * h * 0.04 + (i / w) * h * 0.08,
          3 - n,
          5 + n * 7
        );
    },
    (pic, t, win) => {
      const { w, h } = pic;
      const r = seeded(5);
      for (let n = 0; n < Math.round((w * h) / 90); n++) {
        const [x, y, when, every] = [Math.floor(r() * w), Math.floor(r() * h), r() * 5, 2.6 + r() * 3];
        const sun = win == null ? 0 : swell(win, 0.1 + (x / w) * 0.8, 0.5 + (x / w) * 0.8, 3, 3.7);
        pic.put(x, y, 0.4, DEW, 0.75);
        pic.put(x + 1, y + 1, 0.4, TEA[2], 0.5);
        const s = ((t + when) % every) / 0.7;
        const big = Math.max(s < 1 ? Math.sin(s * Math.PI) : 0, sun * (0.6 + 0.4 * Math.sin(win * 11 + n)));
        if (big < 0.25) continue;
        for (const [i, j] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          pic.put(x + i, y + j, 0.4, DEW, big * 0.85);
          if (big > 0.7) pic.put(x + i * 2, y + j * 2, 0.4, DEW, big * 0.5);
        }
      }
    }
  ),
};
/** The window in the carriage's side: [from column, to, from row, to]. */
const paneOf = (w, h) => [
  Math.round(w * 0.5 - Math.min(w, h) * 0.36),
  Math.round(w * 0.5 + Math.min(w, h) * 0.36),
  Math.round(h * 0.1),
  Math.round(h * 0.7),
];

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
  own(`<div class="tea-hills ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- showing them ----------------
// Every picture here is painted by the code above, a few hundred dots across at most, and shown
// big. That's done once, in a worker (a thread of its own, running this same file), so the page
// never waits for it. An element of this file's own, <tea-hills-view>, then plays it for as long as it's
// on a page: a dozen times a second it puts together the pictures that were painted, and draws
// smoke, sparks and the like dot by dot. It rests while it's out of sight.

/** The HTML for something in SHOWS, `w` x `h` px, each of its dots `dot` px big. */
function view(what, w, h, dot) {
  const [across, down] = [Math.ceil(w / dot), Math.ceil(h / dot)];
  return `<tea-hills-view data-shows="${what}" data-across="${across}" data-down="${down}" data-place="${fx(w)} ${fx(h)} ${dot}" style="left:${fx((w - across * dot) / 2)}px;width:${across * dot}px;height:${down * dot}px"></tea-hills-view>`;
}
/** One thing from the scene, `size` px across. */
const model = (what, size) => box(size, size, view(what, size, size, clamp(Math.round(size / 90), 2, 6)));
/** Something that fills a box of `w` x `h` px. */
const filling = (what, w, h) =>
  box(w, h, view(what, w, h, clamp(Math.round(h / LINES), 2, 8)), 'tea-hills-cut');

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

if (typeof customElements !== 'undefined' && !customElements.get('tea-hills-view'))
  customElements.define(
    'tea-hills-view',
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
          this.classList.add('tea-hills-on');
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
export const paper = 'linear-gradient(#d6edc8, #fbf7dc)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'panda', name: { en: 'Red panda', es: 'Panda rojo' }, draw: (s) => redPanda(s), win },
  {
    id: 'train',
    name: { en: 'Little red train', es: 'Trenecito rojo' },
    fills: true,
    wide: true,
    draw: (w, h) => train(w, h),
    win,
  },
  { id: 'sprig', name: { en: 'Young tea', es: 'Té tierno' }, draw: (s) => sprig(s), win },
  { id: 'basket', name: { en: 'Basket of tea', es: 'Cesta de té' }, draw: (s) => basket(s), win },
  { id: 'peeking', name: { en: 'Peeking panda', es: 'Panda curioso' }, draw: (s) => peekingPanda(s), win },
  {
    id: 'hills',
    name: { en: 'Hills of tea', es: 'Colinas de té' },
    fills: true,
    wide: true,
    draw: (w, h) => teaHills(w, h),
    win,
  },
  { id: 'cup', name: { en: 'Cup of tea', es: 'Taza de té' }, draw: (s) => cup(s), win },
  { id: 'engine', name: { en: 'Steam engine', es: 'Locomotora de vapor' }, draw: (s) => engine(s), win },
  {
    id: 'pair',
    name: { en: 'Picking together', es: 'Cosechando juntos' },
    fills: true,
    wide: true,
    draw: (w, h) => pickingTogether(w, h),
    win,
  },
  {
    id: 'passenger',
    name: { en: 'On the train', es: 'En el tren' },
    fills: true,
    draw: (w, h) => passenger(w, h),
    win,
  },
  { id: 'teapot', name: { en: 'Teapot', es: 'Tetera' }, draw: (s) => teapot(s), win },
  {
    id: 'mountains',
    name: { en: 'Mountains in the mist', es: 'Montañas en la niebla' },
    fills: true,
    wide: true,
    draw: (w, h) => mountains(w, h),
    win,
  },
  { id: 'tree', name: { en: 'Shade tree', es: 'Árbol de sombra' }, draw: (s) => shadeTree(s), win },
  {
    id: 'dew',
    name: { en: 'Dew on the tea', es: 'Rocío en el té' },
    fills: true,
    draw: (w, h) => dew(w, h),
    win,
  },
];
