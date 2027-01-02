/*! Nautilus, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// The inside of a pearly shell, cut open: its chambers go round and round, each
// bigger than the last, and the colours of mother-of-pearl flow over them like
// oil on water. Pearls lie in some of them, light glitters on the rims, and now
// and then a pearl rolls out along the spiral. A script paints the shell once,
// and colours it in a dozen times a second; CSS moves the pearls.
//
// To use it in a project of your own, copy this file and nautilus.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="nautilus.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, nautilusShell } from './nautilus.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = nautilusShell(300); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, nautilusShell, shimmer, chambers,
// motherOfPearl, rollingPearls, onePearl, heapOfPearls, necklace, opalLetter,
// opalWord, glitter, spiral, swimmingNautilus, scallop.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(1), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="nautilus nautilus-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px">${drawing}</div>`,
    n
  );
}

// The shell: its pictures are painted by a script, and put in the places that are made for them here. Its colours then flow (see flow).
function drawScene(r, W, H) {
  const v = SHELLS.scene(W, H);
  return inked(
    'scene',
    W,
    H,
    shellWith(
      lying(pearlsOf(v)) +
        rolling(v, { kind: 3, start: 6, secs: 44, cls: 'nautilus-now' }) +
        glints(r, v, v.wide ? 16 : 11)
    )
  );
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. A shimmer runs
 * along the spiral from its middle outwards, and a stream of pearls comes
 * rolling after it.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.nautilus-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 1);
  const layer = document.createElement('div');
  layer.className = 'nautilus-win';
  layer.innerHTML = own(
    drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight),
    scene.dataset.n
  );
  scene.querySelector('.nautilus-shell').append(layer);
  onTheBeat(layer.getAnimations({ subtree: true }));
  setTimeout(() => {
    // (over: the pieces come off, and the scene can play its win again)
    layer.remove();
    delete scene.dataset.win;
  }, WIN_MS + 100);
  return true;
}

const WIN_MS = 4000;

/** Does the device, or the page, ask for less motion? */
const still = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches || !!document.querySelector('.reduce-motion');

/** Speed the scene's own animations up to `peak` times as fast, and back to normal, in small steps over the win. */
function hurry(animations, peak) {
  const ease = (x) => x * x * (3 - 2 * x); // (gentle at both ends)
  /** At `t` of the way through, go at this much of the peak (0 to 1). */
  const at = (t, much) =>
    setTimeout(() => {
      for (const a of animations) a.updatePlaybackRate(1 + (peak - 1) * ease(much));
    }, t * WIN_MS);
  for (let i = 1; i <= 6; i++) {
    at(i / 24, i / 6); // up, over the first quarter
    at(0.7 + i / 20, 1 - i / 6); // down again, over the last 30%
  }
}

/**
 * Move when each piece of the win starts and ends to the nearest beat (an
 * eighth and a quarter of a second): pieces that start and stop at the same
 * moments are much less work for a phone.
 */
function onTheBeat(animations) {
  for (const { effect } of animations) {
    const { delay, duration, iterations } = effect.getComputedTiming();
    if (!Number.isFinite(duration * iterations)) continue; // (one that never ends)
    const start = Math.round(delay / 125) * 125;
    const end = Math.max(start + 250, Math.round((delay + duration * iterations) / 250) * 250);
    effect.updateTiming({ delay: start, duration: (end - start) / iterations });
  }
}

// A shimmer runs along the spiral from its middle outwards (a script sees to that: see startFlow), with glints on the rims it passes, and a
// stream of pearls rolls out after it.
function drawWin(r, W, H) {
  const v = SHELLS.scene(W, H);
  return stream(r, v) + sparks(r, v, v.wide ? 34 : 24);
}

// ---------------- one thing at a time ----------------

/** A nautilus shell, cut in half, `size` px across. Its colours flow. (`shimmer` runs a light along it.) */
export const nautilusShell = (size) => {
  const v = SHELLS.wholeShell(size, size);
  const clip = `clip-path:polygon(${edgeOf(v, 1)
    .map(([x, y]) => `${px(x)} ${px(y)}`)
    .join(',')})`;
  const html =
    `<div class="nautilus-shade"><div style="${clip}"></div></div>` +
    shellWith(
      lying([
        [...spotAt(v, 24.6, 0.72).slice(0, 2), size * 0.036, 1],
        [...spotAt(v, 25.1, 0.62).slice(0, 2), size * 0.021, 0],
      ]) + glints(seeded(4), v, 7)
    ).replace('class="nautilus-flow"', `class="nautilus-flow" style="${clip}"`);
  return box(size, size, inked('wholeShell', size, size, html));
};
/** Send a shimmer over the shell, or the mother-of-pearl, in a place (the element it was put in). Any pearls that lie there hop. */
export function shimmer(place) {
  const shell = place.querySelector('.nautilus-shell');
  if (!shell || shell.querySelector(':scope > .nautilus-win') || still()) return false;
  const { shows, w, h } = shell.closest('nautilus-view').dataset;
  const v = SHELLS[shows](+w, +h);
  const light = document.createElement('div'); // (startFlow sees it come)
  light.className = 'nautilus-win';
  if (v.cx != null) light.innerHTML = sparks(seeded(Math.random() * 1e9), v, 14);
  shell.append(light);
  setTimeout(() => light.remove(), WIN_MS + 100);
  return true;
}

/** The chambers of a shell from close by, with pearls lying in them, across a box of `w` x `h` px. */
export function chambers(w, h) {
  const v = SHELLS.chambers(w, h);
  // (each: [x, y, half as big, which kind], with the box's height for its measure)
  const pearls = [
    [0.93, 0.8, 0.066, 2],
    [1.04, 0.87, 0.038, 0],
    [1.66, 0.6, 0.055, 3],
    [0.62, 0.5, 0.05, 0],
    [0.3, 0.52, 0.036, 1],
  ].map(([x, y, big, kind]) => [x * h, y * h, big * h, kind]);
  return box(
    w,
    h,
    inked('chambers', w, h, shellWith(lying(pearls) + glints(seeded(3), v, 8))),
    'nautilus-cut'
  );
}

/** Mother-of-pearl, its colours flowing like oil on water, across a box of `w` x `h` px. */
export const motherOfPearl = (w, h) => box(w, h, inked('nacre', w, h, shellWith('')), 'nautilus-cut');

/** Pearls that keep rolling out along the spiral of a shell, across a box of `w` x `h` px. */
export function rollingPearls(w, h) {
  const v = SHELLS.out(w, h);
  const r = seeded(6);
  const [many, secs] = [26, 13];
  const pearls = Array.from({ length: many }, (_, i) =>
    rolling(v, {
      across: between(r, 0.34, 0.6),
      kind: [0, 3, 1, 0, 2, 3, 0, 1][i % 8],
      big: between(r, 0.05, 0.085),
      start: (-i * secs) / many,
      secs,
      cls: 'nautilus-now',
    })
  );
  return box(w, h, inked('out', w, h, shellWith(pearls.join(''))), 'nautilus-cut');
}

/** A pearl, `size` px across, with a glint on it. kind: 0 (white), 1 (peach), 2 (gold) or 3 (rose). */
export const onePearl = (size, kind = 0) =>
  pearls(`pearl${kind}`, size, [[size * 0.47, size * 0.46, size * 0.33, kind]], [[0.36, 0.3, 0.2, 4, 0]]);

/** Pearls of every kind in a heap, `size` px across. */
export const heapOfPearls = (size) =>
  pearls(
    'heap',
    size,
    [
      [50, 30, 14.5, 1],
      [29, 43, 13, 0],
      [70, 45, 12, 3],
      [48, 57, 16.5, 2],
      [21, 67, 11, 3],
      [73, 69, 14.5, 0],
      [42, 81, 10, 0],
      [58, 85, 6.5, 1],
      [84, 53, 5, 2],
      [33, 24, 5.5, 3],
    ].map(([x, y, big, kind]) => [(x * size) / 100, (y * size) / 100, (big * size) / 100, kind]),
    [
      [0.45, 0.24, 0.15, 5, 0],
      [0.67, 0.63, 0.13, 6, -2.4],
      [0.24, 0.38, 0.11, 5.6, -4],
    ]
  );

/** A string of pearls, `size` px across, the biggest in its middle. */
export function necklace(size) {
  const n = 29;
  const places = [];
  let along = 0;
  const bigs = Array.from({ length: n }, (_, i) => 1.9 + 3.3 * Math.sin((Math.PI * i) / (n - 1)) ** 1.6);
  const whole = bigs.reduce((sum, big) => sum + big * 2, 0);
  bigs.forEach((big, i) => {
    // (each touches the next, along a loop that hangs open at the top)
    const t = ((along + big) / whole) * 2 - 1;
    along += big * 2;
    const turn = t * 2.5;
    places.push([
      (50 + Math.sin(turn) * 37) * size * 0.01,
      (43 + Math.cos(turn) * 41 * (1 + 0.12 * Math.cos(turn))) * size * 0.01,
      big * size * 0.0104,
      [0, 0, 3, 0, 1][i % 5],
    ]);
  });
  return pearls(
    'string',
    size,
    places,
    [
      [0.49, 0.86, 0.15, 5, 0],
      [0.18, 0.62, 0.11, 6, -3],
      [0.83, 0.55, 0.11, 7, -5],
    ],
    'nautilus-hangs'
  );
}

/** A letter on a square of opal, as in the game, `size` px across. */
export const opalLetter = (size, letter = 'O') =>
  box(size, size, opal(letter, size * 0.12, size * 0.1, size * 0.76));

/** A word on squares of opal, in a box of `w` x `h` px. */
export function opalWord(w, h, word = 'PEARL') {
  const n = word.length;
  const side = Math.min((w * 0.9) / (n + (n - 1) * 0.09), h * 0.6);
  const left = (w - side * (n + (n - 1) * 0.09)) / 2;
  return box(
    w,
    h,
    [...word].map((letter, i) => opal(letter, left + i * side * 1.09, (h - side) / 2, side, i)).join('')
  );
}

/** Light glinting on a rim, `size` px across. */
export const glitter = (size) =>
  box(
    size,
    size,
    [
      [0.5, 0.48, 0.66, 3.4, 0],
      [0.22, 0.74, 0.3, 4.1, -1.3],
      [0.78, 0.24, 0.26, 3.7, -2.2],
      [0.77, 0.78, 0.22, 4.6, -3.1],
      [0.25, 0.24, 0.18, 5.2, -1.9],
    ]
      .map(([x, y, big, t, d]) => glint(x * size, y * size, big * size, { '--t': `${t}s`, '--d': `${d}s` }))
      .join(''),
    'nautilus-glitters'
  );

/** The line that a shell grows along, and a pearl that rolls out along it, `size` px across. */
export function spiral(size) {
  const v = { ...shellOf(size, size, [size * 0.46, size * 0.53, size * 0.1]), far: size * 0.55 };
  v.r0 = (size * 0.52) / GROW ** 3;
  v.from = 0.5;
  /** The line, from its middle outwards. */
  const line = Array.from({ length: 220 }, (_, i) =>
    spotAt(v, (i / 219) * 45 - 3.2, 0)
      .slice(0, 2)
      .map(fx)
      .join(' ')
  ).join('L');
  /** The line, this wide and in this colour. */
  const drawn = (wide, colour, o = 1) =>
    `<path d="M${line}" style="fill:none;stroke:${colour};stroke-opacity:${o};stroke-width:${fx(wide * size * 0.01)};stroke-linecap:round;stroke-linejoin:round"/>`;
  return box(
    size,
    size,
    inked(
      'line',
      size,
      size,
      `<svg class="nautilus-whole" viewBox="0 0 ${fx(size)} ${fx(size)}"><g transform="translate(${fx(size * 0.008)} ${fx(size * 0.012)})">${drawn(2.6, '#7f79bd', 0.35)}</g>${drawn(2.4, '#d9d2fb')}${drawn(1.3, '#fffafd')}</svg>` +
        rolling(v, { across: 0, kind: 3, big: 0.13, start: -3, secs: 9, cls: 'nautilus-now' })
    ),
    'nautilus-cut'
  );
}

// ---------------- how they're drawn ----------------

/** A length for a style: 12.3456 -> "12.35px". */
const px = (n) => `${fx(n)}px`;

const LEVELS = 16;

/** The colours of the shell, as a canvas has its dots: for each step of light, PHASES of them. */
function colourTable() {
  const table = new Uint32Array(LEVELS * PHASES);
  for (let level = 0; level < LEVELS; level++) {
    const bright = Math.min(1, level / 9);
    const white = Math.max(0, (level - 8) / 7) * 0.9;
    for (let n = 0; n < PHASES; n++) {
      const [r, g, b] = sheen(n / PHASES).map((c, e, all) => {
        // (brighter: further from grey)
        const grey = (all[0] + all[1] + all[2]) / 3;
        const full = Math.min(1, Math.max(0, grey + (c - grey) * (1 + bright * 1.9) + bright * 0.03));
        return Math.round((full + (1 - full) * white) * 255);
      });
      table[level * PHASES + n] = (255 << 24) | (b << 16) | (g << 8) | r;
    }
  }
  return table;
}

let table = null;

const TICK = 1000 / 12;

const WIN_TICK = 1000 / 30;

const WIN_SECS = 4;

const FRONTS = [
  [0.05, 1.7, 1],
  [1.15, 1.7, 0.85],
  [2.2, 1.6, 0.7],
];

/**
 * Colour the canvas in from the map, again and again. v: how the shell lies. moves: false to do it once, and leave it at that (where less
 * motion is asked for); resting(): is nobody looking? Returns { celebrate() (a win: start the shimmer), stop() }.
 */
function flow(canvas, map, v, moves, resting = () => document.hidden) {
  table ??= colourTable();
  const { w, h, dots: phases, pos } = map;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const paper = new ImageData(w, h);
  const out = new Uint32Array(paper.data.buffer);
  const [across, down] = [new Int32Array(w), new Int32Array(h)];
  const light = new Int32Array(256); // for each place along the spiral: how bright it is there, as where that begins in the table
  // (a shimmer runs from close to the spiral's middle to where it's outside the window)
  const [first, last] = [v.q * 0.1, v.far * 1.1].map((far) => (chambersAt(v, far) - map.low) * 3);
  const began = performance.now();
  let won = null; // when a win began
  let timer = 0;

  /** How bright the spiral is at each place along it, `win` seconds into a win: a white light, and a tail of bright colours after it. */
  const shimmer = (win) => {
    for (let n = 0; n < 256; n++) {
      let much = 0;
      for (const [from, secs, bright] of FRONTS) {
        if (win < from) continue;
        const behind = first + ((win - from) / secs) * (last - first + 50) - n; // (in thirds of a chamber)
        much = Math.max(
          much,
          bright * (behind < 0 ? Math.exp(-((behind / 4) ** 2)) : Math.exp(-behind / 30))
        );
      }
      light[n] = Math.round(much * (LEVELS - 1) * Math.min(1, (WIN_SECS - win) / 0.5)) * PHASES;
    }
  };
  /** Colour it in for now. */
  const draw = (t, win) => {
    // the colours drift, and wash to and fro
    const shift = t * 34;
    for (let i = 0; i < w; i++)
      across[i] = shift + Math.sin((i / w) * 7 + t * 0.31) * 70 + Math.sin((i / w) * 17 - t * 0.43) * 26;
    for (let j = 0; j < h; j++)
      down[j] = 4096 + Math.sin((j / h) * 9 - t * 0.37) * 80 + Math.sin((j / h) * 23 + t * 0.29) * 24;
    const mask = PHASES - 1;
    if (win == null)
      for (let j = 0, n = 0; j < h; j++) {
        const own = down[j];
        for (let i = 0; i < w; i++, n++) out[n] = table[(phases[n] + across[i] + own) & mask];
      }
    else {
      shimmer(win);
      for (let j = 0, n = 0; j < h; j++) {
        const own = down[j];
        for (let i = 0; i < w; i++, n++)
          out[n] = table[light[pos[n]] + ((phases[n] + across[i] + own) & mask)];
      }
    }
    ctx.putImageData(paper, 0, 0);
  };
  /** Draw it for now, and see to the next time. */
  const tick = () => {
    const now = performance.now();
    if (won != null && now - won > WIN_SECS * 1000) won = null;
    if (!resting()) draw((now - began) / 1000, won == null ? null : (now - won) / 1000);
    timer = setTimeout(tick, won == null ? TICK : WIN_TICK);
  };
  draw(0, null);
  if (moves) timer = setTimeout(tick, TICK);
  return {
    /** A win: start the shimmer. */
    celebrate() {
      if (!moves) return;
      won = performance.now();
      clearTimeout(timer);
      tick();
    },
    /** That's enough. */
    stop: () => clearTimeout(timer),
  };
}

/** A pearl, its middle at (x, y) and `big` px from there to its edge: an element with its picture in it. */
const pearlAt = (x, y, big, kind, cls = '', more = '') => {
  const reach = big * ROOM;
  return `<i class="nautilus-pearl ${cls}" style="left:${px(x - reach)};top:${px(y - reach)};width:${px(reach * 2)};height:${px(reach * 2)};background-image:var(--nt-pearl${kind});${more}"></i>`;
};

const TURNS = 3.6;

/**
 * A pearl that rolls out along the spiral, between its walls: from near its middle to outside the window, in TURNS turns. It grows as it
 * comes, as the chambers do. ahead: how many chambers further than the others it gets; across: how far it is from the inner wall (0 to 1);
 * big: how large it is, for how far out it is.
 */
function rolling(v, { ahead = 0, across = 0.45, kind, big = 0.05, start, secs, cls = '' }) {
  const [x, y, r] = spotAt(v, chambersAt(v, v.far * 0.8) + ahead, across);
  const way = (Math.atan2(y - v.cy, x - v.cx) * 180) / Math.PI;
  const style = `left:${px(v.cx)};top:${px(v.cy)};--r0:${deg(way - TURNS * 360)};--r1:${deg(way)};--d:${fx(start)}s;--t:${fx(secs)}s`;
  const turned = `--b0:${deg(TURNS * 360 - way)};--b1:${deg(-way)};`; // (the light on it stays where it is)
  return `<div class="nautilus-out ${cls}" style="${style}">${pearlAt(r, 0, r * big, kind, '', turned)}</div>`;
}

/** A glint on one of the rims, `size` px: (x, y) is where; more: its timing. */
const glint = (x, y, size, more) =>
  sprite('nautilus-glint', x - size / 2, y - size / 2, size, size, '-20 -20 40 40', GLINT, more);

/** Places on the shell's rims that are in the window, chosen by `r`: [x, y, how many chambers along] each. */
function rims(v, r, many) {
  const [from, to] = [chambersAt(v, v.q * 0.25), chambersAt(v, v.far)];
  const found = [];
  for (let n = 0; n < 400 && found.length < many; n++) {
    const at = from + (to - from) * r();
    const [x, y] = spotAt(v, at);
    if (x > 12 && x < v.W - 12 && y > 12 && y < v.H - 12) found.push([x, y, at]);
  }
  return found;
}

/** A few glints on the rims, each now and then: `many` of them. */
const glints = (r, v, many) =>
  rims(v, r, many)
    // (each in a time of its own)
    .map(([x, y]) =>
      glint(x, y, between(r, 14, 26) * Math.max(1, v.q / 150), {
        '--t': `${fx(between(r, 5, 9))}s`,
        '--d': `${fx(-r() * 9)}s`,
      })
    )
    .join('');

/** The shell with the canvases for its pictures, and something on it. */
const shellWith = (inside) =>
  `<div class="nautilus-shell" style="--nt-turn:${TURN}"><canvas class="nautilus-flow"></canvas><div class="nautilus-cover"><canvas data-n="0"></canvas></div>${inside}</div>`;

/** Pearls that lie on it: places as pearlsOf gives them. */
const lying = (places) => places.map((one, i) => pearlAt(...one, 'nautilus-lies', `--n:${i % 4}`)).join('');

/** A stream of pearls that rolls out along the spiral: six rows of them, a quarter of a second apart. */
function stream(r, v) {
  // (one after another, like a string of pearls, each a chamber after the last. In a win all starts and ends are put on a beat
  // (js/backgrounds.js), so those that set out together are apart because they don't get as far)
  const secs = 2.25;
  const row = Math.round(((TURNS * 15) / secs) * 0.25); // (how many chambers they go in a quarter of a second)
  // (six rows, each pearl a little to one side or the other)
  const pearls = Array.from({ length: row * 6 }, (_, i) =>
    rolling(v, {
      ahead: -(i % row) + between(r, -0.15, 0.15),
      across: between(r, 0.3, 0.62),
      kind: Math.floor(r() * KINDS),
      big: between(r, 0.042, 0.078),
      start: 0.25 + Math.floor(i / row) * 0.25,
      secs,
    })
  );
  return pearls.join('');
}

/** Glints on the rims as the shimmer passes them, `many`. */
function sparks(r, v, many) {
  const seen = [chambersAt(v, v.q * 0.1), chambersAt(v, v.far * 1.1)];
  return (
    rims(v, seeded((r() * 1e9) | 0), many)
      // (each when the first shimmer is there)
      .map(([x, y, at]) => {
        const when = FRONTS[0][0] + ((at - seen[0]) / (seen[1] - seen[0])) * 1.3;
        const spark = glint(x, y, between(r, 24, 46), { '--t': '0.75s', '--d': `${fx(when)}s` });
        return spark.replace('nautilus-glint', 'nautilus-spark');
      })
      .join('')
  );
}

/** `n`, but no less than `a` and no more than `b`. */
const clamp = (n, a = 0, b = 1) => (n < a ? a : n > b ? b : n);

/** From 0 to 1 as n goes from a to b, with a soft start and end. */
const ease = (a, b, n) => {
  const t = clamp((n - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Chance numbers from a seed: a function that gives the next one, 0 up to 1. */
function dice(seed) {
  let n = seed >>> 0;
  /** The next one. */
  return () => {
    n = (n + 0x6d2b79f5) >>> 0;
    let t = Math.imul(n ^ (n >>> 15), 1 | n);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CHANCE = Float32Array.from({ length: 65536 }, dice(77));

/** Smooth noise, 0 to 1: one hill or hollow for each step of x and y. Another seed is another part of the field. */
function noise(x, y, seed = 1) {
  const i = Math.floor(x);
  const j = Math.floor(y);
  let u = x - i;
  let v = y - j;
  u *= u * (3 - 2 * u);
  v *= v * (3 - 2 * v);
  const a = (i + seed * 57) & 255;
  const b = (a + 1) & 255;
  const top = ((j + seed * 131) & 255) << 8;
  const low = (top + 256) & 65535;
  const over = CHANCE[top + a] + (CHANCE[top + b] - CHANCE[top + a]) * u;
  const under = CHANCE[low + a] + (CHANCE[low + b] - CHANCE[low + a]) * u;
  return over + (under - over) * v;
}

/** Cloudy noise, 0 to 1: three layers of it, each finer than the last. */
const cloudy = (x, y, seed = 1) =>
  (noise(x, y, seed) * 4 + noise(x * 2.1, y * 2.1, seed + 1) * 2 + noise(x * 4.3, y * 4.3, seed + 2)) / 7;

/** '#rrggbb' as red, green and blue, 0 to 1. */
function rgb(c) {
  return [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255);
}

const TAU = Math.PI * 2;

const SHADE = rgb('#7f79bd');

const LIGHT = [-0.47, -0.62, 0.63];

// the colours mother-of-pearl goes through as it's turned to the light, round and round
const SHEEN = [
  '#ffd6e6',
  '#f1d3f6',
  '#d9d2fb',
  '#c3dffb',
  '#bfeef2',
  '#c9f5e0',
  '#eef8d6',
  '#fff0d2',
  '#ffdfd2',
].map(rgb);

/** The colour of mother-of-pearl at `n` (0 to 1 is once round), as [red, green, blue], 0 to 1. */
function sheen(n) {
  const m = (n - Math.floor(n)) * SHEEN.length;
  const i = Math.floor(m);
  const f = m - i;
  const [a, b] = [SHEEN[i % SHEEN.length], SHEEN[(i + 1) % SHEEN.length]];
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
}

const GROW = 2.75;

const B = Math.log(GROW) / TAU;

const STEP = TAU / 15;

const PHASES = 1024;

/**
 * How the spiral lies in a window of W x H px: its middle (cx, cy) is that of the letter wheel, `q` is half as wide as that, r0 is how far
 * out the wall is at the angle where we begin to count (`from`), and far is how far the furthest corner of the window is. open: the
 * chamber that goes on and on, as the one that a nautilus lives in does (none, here: the window shows only the small ones).
 */
function shellOf(W, H, [cx, cy, q]) {
  const wide = W > H * 1.2;
  const far = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy));
  return {
    W,
    H,
    cx,
    cy,
    q,
    wide,
    far,
    r0: q * (wide ? 0.44 : 0.47),
    from: wide ? 2.5 : 0.62,
    open: Infinity,
  };
}

/** The spot (px) on the spiral wall that is `n` chambers along, or `s` of the way across to the next turn of it. */
function spotAt(v, n, s = 0) {
  const at = n * STEP;
  const r = v.r0 * Math.exp(B * at) * (1 + (GROW - 1) * s);
  return [v.cx + Math.cos(at + v.from) * r, v.cy + Math.sin(at + v.from) * r, r];
}

/** How many chambers along the wall is, when it's this far out (px). */
const chambersAt = (v, r) => Math.log(r / v.r0) / B / STEP;

/** How much further out things get for a turn round the shell (a number for a style). */
const TURN = GROW;

const here = { k: 0, t: 0, s: 0, d: 0, size: 0, thick: 0, bowl: 0 };

/**
 * Where a spot (px from the middle) is in the shell, in `here`: k: which chamber; t: how far along it (0 to 1); s: how far across
 * (0: its inner wall); d: px to the nearest wall (less than 0: on it); size: how big the chamber is there; thick: how thick the
 * walls are; bowl: how deep the chamber is there, 0 at its walls and 1 in its middle.
 */
function chamber(v, x, y) {
  const r = Math.max(6, Math.sqrt(x * x + y * y));
  let a = (Math.atan2(y, x) - v.from) % TAU;
  if (a < 0) a += TAU;
  const out = Math.log(r / v.r0) / B;
  const at = a + Math.floor((out - a) / TAU) * TAU;
  const inner = v.r0 * Math.exp(B * at);
  const wide = inner * (GROW - 1);
  const s = (r - inner) / wide;
  // the walls between two chambers bulge back towards the middle of the shell
  const n = at / STEP + 4 * s * (1 - s) * 0.85 + s * 0.5;
  const k = Math.min(v.open, Math.floor(n));
  const t = n - k;
  const [aside, across] = [1 / (STEP * r), (4 * (1 - 2 * s) * 0.85 + 0.5) / wide];
  const slope = Math.sqrt(aside * aside + across * across);
  const thick = 1.2 + r * 0.0075;
  const size = k === v.open ? wide : Math.min(STEP * r, wide);
  // (px to each of its four walls: the spiral's two, and those before and after it)
  const a1 = s * wide * 0.985 - thick * 1.5;
  const a2 = (1 - s) * wide * 0.985 - thick * 1.5;
  const b1 = t / slope - thick;
  const b2 = k === v.open ? Infinity : (1 - t) / slope - thick;
  here.k = k;
  here.t = t;
  here.s = s;
  here.d = Math.min(a1, a2, b1, b2);
  here.size = size;
  here.thick = thick;
  if (here.d <= 0) return;
  const q = -1 / (size * 0.15);
  here.bowl =
    (1 - Math.exp(a1 * q)) * (1 - Math.exp(a2 * q)) * (1 - Math.exp(b1 * q)) * (1 - Math.exp(b2 * q));
}

/** Paint the shell, `k` dots to a px: its two pictures (see `lit`), the second with `fine` dots to a px. */
function shell(v, k, fine) {
  const [w, h] = [Math.round(v.W * k), Math.round(v.H * k)];
  const high = new Float32Array(w * h);
  const own = new Float32Array(w * h); // (which chamber, and how far along it)
  const over = new Float32Array(w * h); // (how far across)
  const deep = new Float32Array(w * h);
  for (let j = 0, n = 0; j < h; j++)
    for (let i = 0; i < w; i++, n++) {
      chamber(v, (i + 0.5) / k - v.cx, (j + 0.5) / k - v.cy);
      const { d, size, thick } = here;
      own[n] = here.k + here.t;
      over[n] = here.s;
      deep[n] = d / size;
      // a bowl: steep at its walls, nearly flat at its bottom. The walls' tops are rounded
      high[n] =
        d > 0 ? -size * 0.19 * here.bowl : Math.sqrt(Math.max(0, 1 - (1 + d / thick) ** 2)) * thick * 0.5;
    }
  // (the first turn of it is smaller than a dot)
  return lit({ w, h, k, high, own, over, deep, low: chambersAt(v, 6) - 15, open: v.open }, fine);
}

/**
 * Put the light on something made of mother-of-pearl, w x h dots, `k` of them to a px. For each dot: high: how far it sticks out (px); own:
 * how far along it is, in chambers; over: how far across (0 to 1); deep: how far from a wall, for how big its chamber is (less than 0: on it).
 * open: see shellOf.
 *
 * Gives [the picture of its walls, light and shade, see-through where its colours show; the map for those, `fine` dots to a px]. The map is
 * { w, h, dots (which colour each dot is at, 0 to PHASES), pos (how far along it is, in parts of a chamber: `parts` of them), low (which
 * chamber that's counted from) }.
 */
function lit({ w, h, k, high, own, over, deep, low, open, parts = 3 }, fine) {
  /** How it slopes at dot n, in column i and row j: to the right, or down (`down`). */
  const slope = (n, i, j, down) =>
    down
      ? ((high[n + (j < h - 1 ? w : 0)] - high[n - (j > 0 ? w : 0)]) * k) / 2
      : ((high[n + (i < w - 1 ? 1 : 0)] - high[n - (i > 0 ? 1 : 0)]) * k) / 2;

  const dots = new Uint8ClampedArray(w * h * 4);
  for (let j = 0, n = 0; j < h; j++)
    for (let i = 0; i < w; i++, n++) {
      const [dx, dy] = [slope(n, i, j, false), slope(n, i, j, true)];
      const nz = 1 / Math.sqrt(dx * dx + dy * dy + 1);
      const [nx, ny] = [-dx * nz, -dy * nz];
      const light = nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2];
      const wall = deep[n] <= 0;
      // fine lines of growth, along the walls
      const lines = (noise(own[n] * 17 + over[n] * 2, over[n] * 5, 9) - 0.5) * 0.05;
      const shadow =
        0.6 *
        (clamp(0.98 - light * 0.98) * (wall ? 0.5 : 0.92) + (wall ? 0 : Math.exp(-deep[n] * 13) * 0.16));
      const gloss = Math.max(0, nx * -0.28 + ny * -0.37 + nz * 0.885);
      const g2 = gloss * gloss;
      const g8 = g2 * g2 * g2 * g2;
      const shine = g8 * g8 * g8 * g8 * g8 * g2 * g2 * g2 * 0.3 + g8 * g2 * 0.1;
      // (the colours that show through it are worth `much`; the rest is this picture's own)
      const much = (wall ? 0.3 : 0.86) * (1 - shadow) * (1 - shine);
      const white = (1 - (wall ? 0.3 : 0.86) + lines) * (1 - shadow) * (1 - shine) + shine;
      const dark = 0.94 * shadow * (1 - shine);
      const m = n * 4;
      for (let e = 0; e < 3; e++) dots[m + e] = ((white + SHADE[e] * dark) / (1 - much)) * 255;
      dots[m + 3] = (1 - much) * 255;
    }

  const [mw, mh] = [Math.round((w / k) * fine), Math.round((h / k) * fine)];
  const phases = new Uint16Array(mw * mh);
  const pos = new Uint8Array(mw * mh);
  for (let j = 0, n = 0; j < mh; j++)
    for (let i = 0; i < mw; i++, n++) {
      const [a, b] = [
        Math.min(w - 1, Math.floor(((i + 0.5) * w) / mw)),
        Math.min(h - 1, Math.floor(((j + 0.5) * h) / mh)),
      ];
      const m = b * w + a;
      const [dx, dy] = [slope(m, a, b, false), slope(m, a, b, true)];
      const nz = 1 / Math.sqrt(dx * dx + dy * dy + 1);
      const c = Math.min(open, Math.floor(own[m]));
      const cloud = cloudy(i / fine / 120, j / fine / 120, 4);
      const phase =
        -dx * nz * 0.55 + dy * nz * 0.42 + (own[m] - c) * 0.34 + over[m] * 0.3 + cloud * 0.9 + c * 0.13;
      phases[n] = Math.floor((phase - Math.floor(phase)) * PHASES);
      pos[n] = clamp((own[m] - low) * parts, 0, 255);
    }
  return [
    { w, h, dots },
    { w: mw, h: mh, dots: phases, pos, low },
  ];
}

// what the pearls are made of: their own colour, and how much of the sheen they have
const PEARLS = [
  ['#fffaf4', 0.6], // white
  ['#ffe0cc', 0.5], // peach
  ['#fbe6bd', 0.42], // gold
  ['#ffdbe2', 0.5], // rose
];

const KINDS = PEARLS.length;

const ROOM = 2.1;

/** Where the pearls lie: [across, down, half as big (px), which kind]. They're put beside the letter wheel, where they can be seen. */
function pearlsOf(v) {
  const { cx, cy, q, W, H } = v;
  /** One this far round (parts of a turn; 0 is right, a quarter is down) and this far out (times the wheel's size). */
  const at = (turn, out, big, kind) => [
    cx + Math.cos(turn * TAU) * out * q,
    cy + Math.sin(turn * TAU) * out * q,
    (big * q) / 210,
    kind,
  ];
  if (v.wide)
    return [
      at(0.53, 1.3, 21, 1),
      at(0.507, 1.39, 11, 0),
      at(0.64, 1.47, 15, 0),
      at(0.13, 1.33, 24, 2),
      at(0.098, 1.42, 12, 3),
      at(0.84, 1.45, 17, 3),
      at(0.34, 1.36, 16, 3),
      at(0.366, 1.43, 9, 0),
      at(0.975, 1.27, 12, 0),
      [W * 0.03, H * 0.93, (26 * q) / 210, 0],
      [W * 0.03 + q * 0.21, H * 0.93 + q * 0.095, (14 * q) / 210, 1],
    ];
  const u = Math.min(W / 412, 1.7);
  return [
    [0.1, 0.535, 15, 1],
    [0.175, 0.553, 8.5, 0],
    [0.055, 0.73, 12, 3],
    [0.955, 0.705, 13, 2],
    [0.915, 0.725, 7, 0],
    [0.62, 0.545, 10, 0],
    [0.935, 0.3, 11, 0],
    [0.045, 0.2, 13, 0],
    [0.2, 0.975, 11, 0],
    [0.8, 0.972, 12, 3],
  ].map(([x, y, big, kind]) => [W * x, H * y, big * u, kind]);
}

/** A pearl of this kind, `q` dots from its middle to its edge, with its shade on the shell beside it: { w, h, dots }. */
function pearl(kind, q) {
  const [own, film] = [rgb(PEARLS[kind][0]), PEARLS[kind][1]];
  const w = Math.ceil(q * ROOM * 2);
  const dots = new Uint8ClampedArray(w * w * 4);
  for (let j = 0, n = 0; j < w; j++)
    for (let i = 0; i < w; i++, n += 4) {
      const [dx, dy] = [(i + 0.5 - w / 2) / q, (j + 0.5 - w / 2) / q];
      const d = Math.hypot(dx, dy);
      // its shade, away from the light, and darkest where it touches
      const shade =
        (0.55 * (1 - ease(0.55, 1.5, Math.hypot(dx - 0.32, dy - 0.42))) + 0.25 * (1 - ease(0.9, 1.25, d))) *
        0.75;
      const edge = clamp((1 - d) * q + 0.5);
      const solid = edge + shade * (1 - edge);
      if (solid < 0.004) continue;
      const nz = Math.sqrt(Math.max(0, 1 - d * d));
      const light = dx * LIGHT[0] + dy * LIGHT[1] + nz * LIGHT[2];
      const rings = sheen(nz * 1.15 + dx * 0.25 + 0.1);
      const gloss = Math.max(0, dx * -0.3 + dy * -0.4 + nz * 0.86);
      // (the light that the shell throws back at it from below)
      const back = Math.max(0, dx * 0.45 + dy * 0.6 + nz * 0.1) ** 2.2 * 0.55;
      for (let e = 0; e < 3; e++) {
        let f = own[e] * (1 - film) + rings[e] * own[e] * film * 1.04;
        f *= 0.56 + 0.5 * clamp(light * 0.5 + 0.5);
        f += (SHADE[e] * 0.8 - f) * clamp(0.3 - light * 0.5) * 0.45;
        f += (1 - f) * (gloss ** 60 * 0.95 + gloss ** 9 * 0.22 + back * 0.5);
        dots[n + e] = (f * 255 * edge + SHADE[e] * 190 * shade * (1 - edge)) / solid;
      }
      dots[n + 3] = solid * 255;
    }
  return { w, h: w, dots };
}

/** Paint it all for a window of W x H px, one picture after another: the shell's two (see `shell`), and a pearl of each kind. k: how many dots a px has on this screen (2 is enough). */
function* shellPictures({ W, H, k, spot }) {
  const v = shellOf(W, H, spot);
  const fine = Math.min(1, Math.sqrt(420000 / (W * H)));
  yield* shell(v, k, fine);
  for (let kind = 0; kind < KINDS; kind++) yield pearl(kind, 34 * k);
}

/**
 * How the spiral lies in each of the things that show some of it, w x h px (see shellOf). Without a middle (cx), it's only its
 * mother-of-pearl, flat.
 */
const SHELLS = {
  scene: (w, h) => shellOf(w, h, letterSpot(w, h)),
  chambers: (w, h) => shellOf(w, h, [h * 0.2, h * 0.98, h * 0.62]),
  out: (w, h) => shellOf(w, h, [w * 0.5, h * 0.5, h * 0.42]),
  /** All of a shell, END chambers of it, as big as fits. */
  wholeShell(w, h) {
    const v = { ...shellOf(w, h, [0, 0, w * 0.2]), r0: 1, from: -0.2, open: END - 5 };
    const edge = edgeOf(v);
    const [left, right, top, low] = [0, 1].flatMap((i) => [
      Math.min(...edge.map((p) => p[i])),
      Math.max(...edge.map((p) => p[i])),
    ]);
    v.r0 = (w * 0.9) / Math.max(right - left, low - top);
    v.cx = w / 2 - ((left + right) / 2) * v.r0;
    v.cy = h / 2 - ((top + low) / 2) * v.r0;
    v.q = w * 0.16;
    v.far = v.r0 * Math.exp(B * STEP * (END + 14));
    return v;
  },
  // (numbers that have the shimmer run from its left side to its right: see flow)
  nacre: (w, h) => ({ W: w, H: h, q: 10, far: 81.5, r0: 1 }),
};
const END = 30;
/** How far its opening bulges out, in chambers, `s` of the way across it. */
const bulge = (s) => 4 * s * (1 - s) * 0.75;
/** The edge of a shell that ends after END chambers, as points [x, y]: along its opening, then back round its outer wall. out: how much of that wall's thickness to count. */
function edgeOf(v, out = 0) {
  const pts = [];
  for (let i = 0; i <= 24; i++) pts.push(spotAt(v, END + bulge(i / 24), i / 24));
  for (let i = 1; i <= 90; i++) pts.push(spotAt(v, END + 15 - (i / 90) * 15));
  return pts.map(([x, y, r]) => {
    const more = 1 + (out * (1.2 + r * 0.0075)) / r;
    return [v.cx + (x - v.cx) * more, v.cy + (y - v.cy) * more];
  });
}
/** Leave out of a picture of the shell what's outside it, `k` dots to a px. */
function cutOut(v, { w, h, dots }, k) {
  /** Is this spot on it? (px) Its outer wall is, all of it. */
  const on = (x, y) => {
    const r = Math.max(6, Math.hypot(x, y));
    const f = 1 - (1.2 + r * 0.0075) / r;
    chamber(v, x * f, y * f);
    // (chamber() counts along walls that are bent the other way)
    const { k: which, t, s } = here;
    return which + t - 4 * s * (1 - s) * 0.85 - s * 0.5 < END + bulge(s) ? 1 : 0;
  };
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      // (how much of the dot is)
      let much = 0;
      for (let n = 0; n < 4; n++)
        much += on((i + 0.25 + (n % 2) / 2) / k - v.cx, (j + 0.25 + (n >> 1) / 2) / k - v.cy) / 4;
      dots[(j * w + i) * 4 + 3] *= much;
    }
}
/** Mother-of-pearl without a shell round it, w x h px: its two pictures (see lit). */
function nacre(w, h, k, fine) {
  const [W, H] = [Math.round(w * k), Math.round(h * k)];
  const [high, own, over, deep] = [0, 0, 0, 0].map(() => new Float32Array(W * H));
  for (let j = 0, n = 0; j < H; j++)
    for (let i = 0; i < W; i++, n++) {
      // (as if it's 420 px wide, whatever its size)
      const [x, y] = [
        (i / W) * 420 * Math.min(1, w / 420 + 0.35),
        (j / W) * 420 * Math.min(1, w / 420 + 0.35),
      ];
      // soft hills, and the fine ridges that it grew in, round them like the lines on a map
      const way = 7 * cloudy(x / 210 + 3, y / 150, 2);
      high[n] = 22 * cloudy(x / 120, y / 95, 6) + 0.55 * Math.sin(way * 30);
      own[n] = (x / 420 + 0.3 * (cloudy(x / 130, y / 90, 8) - 0.5)) * 0.5 + 0.03; // (a shimmer's edge isn't straight)
      over[n] = way;
      deep[n] = 1;
    }
  return lit({ w: W, h: H, k, high, own, over, deep, low: 0, open: 0, parts: 400 }, fine);
}

/** Pearls in a box `size` px across. what: their name in INKED; places: [x, y, half as big, which kind] (px) each; lights: glints, [x, y, how big (shares of the box), how long it takes, and when (seconds)] each. under: what's behind them. */
const pearls = (what, size, places, lights, cls = '', under = '') =>
  box(
    size,
    size,
    inked(
      what,
      size,
      size,
      `<div class="nautilus-whole ${cls}">${under}${places.map((one) => pearlAt(...one)).join('')}${lights
        .map(([x, y, big, t, d]) => glint(x * size, y * size, big * size, { '--t': `${t}s`, '--d': `${d}s` }))
        .join('')}</div>`
    )
  );

/** A square of opal with a letter on it, its corner at (x, y). n: its place in a word. */
const opal = (letter, x, y, side, n = 0) =>
  `<div class="nautilus-opal" style="left:${px(x)};top:${px(y)};width:${px(side)};height:${px(side)};border-radius:${px(side * 0.14)};font-size:${px(side * 0.62)};--n:${n}"><i></i><b>${letter}</b></div>`;

/** Something that only has pearls to be painted, of these kinds. big: how far it is from the middle of the biggest to its edge, as a share of its width. */
const onlyPearls = (kinds, big) => ({
  /** One of each. */
  *paint(w, h, k) {
    for (const kind of kinds) yield { to: `--nt-pearl${kind}`, ...pearl(kind, w * big * k) };
  },
});
/** What a script has to paint here (see havePainted). */
const INKED = {
  scene: {
    /** The shell, and a pearl of each kind. */
    paint: (w, h, k) => shellParts(SHELLS.scene(w, h), k, [0, 1, 2, 3], 34),
    put: keepMap,
    begin: startFlow,
  },
  wholeShell: {
    /** The shell, with what's outside it left out. */
    *paint(w, h, k) {
      const v = SHELLS.wholeShell(w, h);
      for (const pic of shellParts(v, k, [0, 1], w * 0.036)) {
        if (pic.to === 0) cutOut(v, pic, k);
        yield pic;
      }
    },
    put: keepMap,
    begin: startFlow,
  },
  chambers: {
    /** Part of the shell, and a pearl of each kind. */
    paint: (w, h, k) => shellParts(SHELLS.chambers(w, h), k, [0, 1, 2, 3], h * 0.07),
    put: keepMap,
    begin: startFlow,
  },
  out: {
    /** The same, for the one with the pearls that roll out. */
    paint: (w, h, k) => shellParts(SHELLS.out(w, h), k, [0, 1, 2, 3], h * 0.05),
    put: keepMap,
    begin: startFlow,
  },
  nacre: {
    /** Its two pictures. */
    *paint(w, h, k) {
      const [light, map] = nacre(w, h, k, fineness(w, h));
      yield { to: 0, ...light };
      yield { to: 'map', ...map };
    },
    put: keepMap,
    begin: startFlow,
  },
  heap: onlyPearls([0, 1, 2, 3], 0.165),
  string: onlyPearls([0, 1, 3], 0.055),
  dish: onlyPearls([0], 0.115),
  line: onlyPearls([3], 0.06),
  ...Object.fromEntries([0, 1, 2, 3].map((kind) => [`pearl${kind}`, onlyPearls([kind], 0.33)])),
};
/** How many dots a px the map of a shell's colours has: fewer in a large one. */
const fineness = (w, h) => Math.min(1, Math.sqrt(420000 / (w * h)));
/** The pictures of a shell, `k` dots to a px: its light, the map of its colours, and a pearl of each of these kinds, `big` px from its middle to its edge. */
function* shellParts(v, k, kinds, big) {
  const [light, map] = shell(v, k, fineness(v.W, v.H));
  yield { to: 0, ...light };
  yield { to: 'map', ...map };
  for (const kind of kinds) yield { to: `--nt-pearl${kind}`, ...pearl(kind, big * k) };
}
/** Keep the map of a shell's colours, for when they're to flow. (The other pictures go where they belong by themselves.) */
function keepMap(el, pic) {
  if (pic.to !== 'map') return false;
  el.map = pic;
  return true;
}
/** Everything's painted: let the colours flow for as long as it's there. They rest while it's out of sight, and when the pieces of a win are put in, off goes the shimmer. */
function startFlow(el) {
  const shell = el.querySelector('.nautilus-shell');
  const { shows, w, h } = el.dataset;
  let seen = true;
  const eye = new IntersectionObserver((all) => (seen = all.at(-1).isIntersecting));
  eye.observe(el);
  /** Is nobody looking? */
  const resting = () => document.hidden || !seen || getComputedStyle(el).visibility === 'hidden';
  const flowing = flow(
    shell.querySelector('.nautilus-flow'),
    el.map,
    SHELLS[shows](+w, +h),
    !still(),
    resting
  );
  shell.classList.add('nautilus-on');
  const wins = new MutationObserver(
    () => shell.querySelector(':scope > .nautilus-win') && flowing.celebrate()
  );
  wins.observe(shell, { childList: true });
  return () => {
    flowing.stop();
    eye.disconnect();
    wins.disconnect();
  };
}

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
/**
 * A <div> of a scene, as HTML (nautilus.css places it absolutely). `cls`: its classes;
 * `vars`: what goes in its style attribute, CSS properties (left, width...) and the variables its
 * animation reads (--d, --delay...); `inner`: what's in it.
 */
function el(cls, vars, inner = '') {
  const style = Object.entries(vars)
    .map(([k, v]) => `${k}:${v}`)
    .join(';');
  return `<div class="${cls}" style="${style}">${inner}</div>`;
}
/** A random number from a to b. */
const between = (r, a, b) => a + r() * (b - a);
/** An angle for CSS: 12.345 -> "12.35deg". */
const deg = (d) => `${fx(d)}deg`;
/** A small picture as its own element: its top left at (x, y), w wide and h tall, the SVG in a `box` viewBox. */
const sprite = (cls, x, y, w, h, box, inner, vars = {}) =>
  el(
    cls,
    { left: `${fx(x)}px`, top: `${fx(y)}px`, width: `${fx(w)}px`, height: `${fx(h)}px`, ...vars },
    `<svg viewBox="${box}" style="width:100%;height:100%">${inner}</svg>`
  );
/**
 * A colour gradient for <defs>, from (x1, y1) to (x2, y2) in parts of the
 * shape: straight down it, unless told otherwise. stops: [offset 0-1, colour,
 * opacity (1 if left out)] each.
 */
const lin = (id, stops, [x1, y1, x2, y2] = [0, 0, 0, 1]) =>
  `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${gradientStops(stops)}</linearGradient>`;
/** A round colour gradient for <defs>: its middle at (cx, cy) and its reach r, in parts of the shape. */
const rad = (id, stops, cx = 0.5, cy = 0.5, r = 0.5) =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${gradientStops(stops)}</radialGradient>`;
/** The stops of a gradient: [offset, colour, opacity] each. */
const gradientStops = (stops) =>
  stops
    .map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}"${a < 1 ? ` stop-opacity="${a}"` : ''}/>`)
    .join('');
/** An SVG that shows nothing itself: it holds the gradients (and clip paths) a design's other pictures use. */
const defs = (inner) => `<svg style="position:absolute;width:0;height:0"><defs>${inner}</defs></svg>`;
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
/** A star that shines: four thin rays and a round heart, in a 40 x 40 box about (0, 0). */
const GLINT =
  '<path d="M0-20C.9-4 4-.9 20 0C4 .9 .9 4 0 20C-.9 4-4 .9-20 0C-4-.9-.9-4 0-20Z" style="fill:#fff"/>' +
  '<circle r="7" style="fill:#cfe0ff;fill-opacity:.35"/>';

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="nautilus ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- painting ----------------
// The pictures here are painted by the code above, once each, in a worker (a thread of its own, running this same file), so
// that the page never waits for it. An element of this file's own, <nautilus-view>, goes round the HTML they're for, asks
// for them as soon as it's on a page, and puts each where it belongs.

/** The HTML of something whose pictures have to be painted (what: its name in INKED), for a place of w by h px. */
const inked = (what, w, h, html) =>
  `<nautilus-view data-shows="${what}" data-w="${fx(w)}" data-h="${fx(h)}">${html}</nautilus-view>`;

const waiting = new Map(); // what's to be painted: its number -> { what, w, h, k, got, done }
let asked = 0; // how many things have been, so far
let busy = 0; // the number of the one that's being painted
let worker = null; // the thread that paints them, while there are any
let alone = false; // has it failed? Then they're painted on the page, a picture at a time
let idle = 0; // the timer that ends it

/** Have something in INKED painted: each of its pictures is given to got(picture), and done() is called after the last. Returns a function that calls it off. */
function havePainted(job) {
  const n = ++asked;
  waiting.set(n, job);
  paintNext();
  /** Call it off. */
  return () => waiting.delete(n);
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
  const [n, { what, w, h, k }] = first;
  busy = n;
  if (!worker && !alone)
    try {
      worker = new Worker(import.meta.url, { type: 'module' });
      worker.onmessage = ({ data }) => painted(data.n, data.picture); // (it has painted something)
      worker.onerror = noWorker; // (it couldn't be loaded, or doesn't know modules)
    } catch {
      alone = true; // (no workers here, or this file is from another site)
    }
  if (worker) worker.postMessage({ n, what, w, h, k });
  else paintHere(n, what, w, h, k);
}
/** A picture has been painted (none: that was all of them): give it to whoever still wants it. */
function painted(n, picture) {
  const job = waiting.get(n);
  if (picture) {
    job?.got(picture);
    return;
  }
  waiting.delete(n);
  busy = 0;
  job?.done();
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
async function paintHere(n, what, w, h, k) {
  for (const picture of INKED[what].paint(w, h, k)) {
    painted(n, picture);
    await new Promise((on) => setTimeout(on));
    if (!waiting.has(n)) break; // (it isn't wanted any more)
  }
  painted(n);
}

if (typeof customElements !== 'undefined' && !customElements.get('nautilus-view'))
  customElements.define(
    'nautilus-view',
    class extends HTMLElement {
      /** It's on a page: have its pictures painted. */
      connectedCallback() {
        const { shows: what, w, h } = this.dataset;
        this.addresses = [];
        const coming = []; // (a style's background takes a moment longer than a canvas)
        const k = Math.min(devicePixelRatio || 1, 2);
        this.callOff = havePainted({
          what,
          w: +w,
          h: +h,
          k,
          /** Put one where it belongs. */
          got: (pic) => coming.push(INKED[what].put?.(this, pic) || this.place(pic)),
          /** That was all of them: show it, and have it begin. */
          done: async () => {
            await Promise.all(coming);
            if (!this.isConnected) return;
            this.classList.add('nautilus-on');
            this.stop = INKED[what].begin?.(this);
          },
        });
      }
      /** Put a picture on its canvas, or in its variable (which is done once it's ready to be shown). */
      async place({ to, w, h, dots }) {
        const canvas =
          typeof to === 'number' ? this.querySelector(`[data-n="${to}"]`) : document.createElement('canvas');
        if (!canvas) return;
        canvas.width = w;
        canvas.height = h;
        canvas.getContext('2d').putImageData(new ImageData(dots, w, h), 0, 0);
        if (typeof to !== 'string') return;
        const address = URL.createObjectURL(await new Promise((done) => canvas.toBlob(done)));
        this.addresses.push(address);
        const picture = new Image();
        picture.src = address;
        await picture.decode().catch(() => {});
        this.style.setProperty(to, `url("${address}")`);
      }
      /** It's gone: stop, and let its pictures go. */
      disconnectedCallback() {
        this.callOff?.();
        this.stop?.();
        const { addresses } = this;
        setTimeout(() => addresses.forEach((address) => URL.revokeObjectURL(address)), 2000); // (they may still be being read)
      }
    }
  );

// In the worker, this file paints what it's asked for.
if (typeof WorkerGlobalScope !== 'undefined' && globalThis instanceof WorkerGlobalScope)
  /** Paint the pictures of `what` for a place of w by h px, and send each back as part of the n-th answer. */
  globalThis.onmessage = ({ data: { n, what, w, h, k } }) => {
    for (const picture of INKED[what].paint(w, h, k))
      postMessage(
        { n, picture },
        Object.values(picture).flatMap((part) => (part?.buffer ? [part.buffer] : []))
      );
    postMessage({ n });
  };

// ---------------- extras ----------------
// (These aren't in the scene, and nothing above needs them. To do without them, delete this part, the
// one at the end of nautilus.css, and their lines in the list of items below.)

/** A nautilus swimming, `size` px across: it bobs, and its tentacles wave. */
export function swimmingNautilus(size) {
  // (the shell grows from its top round its back to its opening, lower right: how far out its edge is, at an angle in degrees)
  const open = 62;
  /** A spot on it: at an angle from there on (degrees), and this far out (1: its edge). */
  const at = (turn, out = 1) => {
    const r = 74 * GROW ** (-turn / 360) * out;
    const a = ((open + turn) * Math.PI) / 180;
    return [6 + Math.cos(a) * r, -16 + Math.sin(a) * r];
  };
  /** Spots as part of a path. */
  const way = (spots) => spots.map((p) => p.map(fx).join(' ')).join('L');
  /** Angles from one to another, every few degrees. */
  const from = (a, b) => {
    const many = Math.ceil(Math.abs(b - a) / 6);
    return Array.from({ length: many + 1 }, (_, i) => a + ((b - a) * i) / many);
  };
  const round = way(from(0, 360).map((t) => at(t)));
  // the flames on its back: each starts as a wide band at its edge, and ends in a point
  const flames = [70, 96, 121, 145, 168, 190, 211, 231, 250, 268, 285, 301]
    .map((t, i) => {
      const wide = (i < 4 ? 10 + i : 13) * 0.56;
      const tip = at(t + 30, i % 2 ? 0.44 : 0.56);
      const [a, b] = [at(t + 14 + wide * 0.5, 0.78), at(t + 14 - wide * 0.4, 0.8)];
      return `M${way(from(t - wide, t + wide).map((n) => at(n)))}Q${way([a, tip]).replace('L', ' ')}Q${way([b, at(t - wide)]).replace('L', ' ')}Z`;
    })
    .join('');
  const coil = way(from(200, 720).map((t) => at(t, 1)));
  /** A few tentacles: [how far down they start, which way they go (degrees), how long, how wide] each. */
  const arms = (list, n) =>
    `<g class="nautilus-arms" style="--t:${2.6 + n * 0.5}s;--d:${-n * 0.9}s">${list
      .map(([y, turn, long, wide], i) => {
        const a = (turn * Math.PI) / 180;
        const [x0, y0] = [44 - y * 0.1, y];
        const [x1, y1] = [x0 + Math.cos(a) * long * 0.5, y0 + Math.sin(a) * long * 0.5 - 3];
        const [x2, y2] = [
          x0 + Math.cos(a + (i % 2 ? 0.4 : -0.35)) * long,
          y0 + Math.sin(a + (i % 2 ? 0.4 : -0.35)) * long,
        ];
        const [nx, ny] = [Math.sin(a) * wide, -Math.cos(a) * wide];
        return `<path d="M${fx(x0 + nx)} ${fx(y0 + ny)}Q${fx(x1 + nx * 0.8)} ${fx(y1 + ny * 0.8)} ${fx(x2)} ${fx(y2)}Q${fx(x1 - nx * 0.8)} ${fx(y1 - ny * 0.8)} ${fx(x0 - nx)} ${fx(y0 - ny)}Z" style="fill:${(i + n) % 2 ? '#f3b3b8' : '#ffd2c6'};stroke:#b9788f;stroke-width:.7;stroke-linejoin:round"/>`;
      })
      .join('')}</g>`;
  return box(
    size,
    size,
    `<svg class="nautilus-whole nautilus-bobs" viewBox="-54 -73 148 148">${defs(
      rad(
        'nautilus-back',
        [
          [0, '#ffffff'],
          [0.5, '#fdf3f2'],
          [0.82, '#ecdcf3'],
          [1, '#c3b4e2'],
        ],
        0.42,
        0.34,
        0.72
      ) +
        lin('nautilus-flame', [
          [0, '#f0a08e'],
          [1, '#d9778f'],
        ]) +
        lin('nautilus-hood', [
          [0, '#ffdccb'],
          [0.55, '#f2a9a5'],
          [1, '#d5849b'],
        ])
    )}` +
      arms(
        [
          [16, 24, 42, 2.4],
          [25, 46, 36, 2.3],
          [33, 62, 30, 2.2],
        ],
        0
      ) +
      `<path d="M38 22Q50 40 41 52Q34 56 28 48Q27 34 24 24Z" style="fill:#f6bdb6;stroke:#b9788f;stroke-width:.8"/>` +
      `<path d="M${round}Z" style="fill:url(#nautilus-back);stroke:#9a8cc6;stroke-width:1.2;stroke-linejoin:round"/>` +
      `<path d="${flames}" style="fill:url(#nautilus-flame);fill-opacity:.88"/>` +
      `<path d="M${coil}" style="fill:none;stroke:#a697d2;stroke-opacity:.55;stroke-width:1.6;stroke-linecap:round"/>` +
      `<path d="M${way(from(112, 250).map((t) => at(t, 0.9)))}" style="fill:none;stroke:#fff;stroke-opacity:.75;stroke-width:3.4;stroke-linecap:round"/>` +
      arms(
        [
          [4, 4, 46, 2.5],
          [11, 16, 50, 2.6],
          [19, 33, 45, 2.5],
          [-3, -12, 38, 2.3],
        ],
        1
      ) +
      // (its hood, its eye and its smile)
      `<path d="M14 -18Q34 -30 49 -12Q56 -3 52 7Q50 20 40 27Q30 30 22 22Q34 4 14 -18Z" style="fill:url(#nautilus-hood);stroke:#b9788f;stroke-width:1;stroke-linejoin:round"/>` +
      '<path d="M24 -18q4 -2 7 1M35 -17q5 1 7 6M31 -10q3 1 4 4M46 -6q2 3 2 6" style="fill:none;stroke:#fff3ea;stroke-opacity:.8;stroke-width:2;stroke-linecap:round"/>' +
      '<ellipse cx="38" cy="5" rx="7.4" ry="8" style="fill:#fffdf8;stroke:#b9788f;stroke-width:.9"/><ellipse cx="40" cy="5.6" rx="4.2" ry="5" style="fill:#2b3152"/><circle cx="41.4" cy="3.4" r="1.6" style="fill:#fff"/>' +
      arms(
        [
          [-9, -30, 30, 2.1],
          [14, 14, 34, 2.2],
          [23, 52, 30, 2.1],
        ],
        2
      ) +
      '</svg>'
  );
}

/** A scallop with a pearl in it, `size` px across. Its lid opens a little further, and closes again. */
export function scallop(size) {
  const n = 9;
  /** A fan of ribs, its hinge at (0, 0) and 52 long: `flat`: how high it looks. */
  const fan = (flat, ink) => {
    /** A spot on it: an angle (0 to 1, from its left side to its right) and how far out. */
    const at = (t, out) => {
      const a = (-172 + t * 164) * (Math.PI / 180);
      return [Math.cos(a) * 52 * out, Math.sin(a) * 52 * out * flat];
    };
    /** One as text. */
    const spot = (t, out) => at(t, out).map(fx).join(' ');
    let edge = `M0 0L${spot(0, 0.9)}`;
    let ribs = '';
    let shine = '';
    for (let i = 0; i < n; i++) {
      edge += `Q${spot((i + 0.1) / n, 1.08)} ${spot((i + 0.5) / n, 1.04)}Q${spot((i + 0.9) / n, 1.08)} ${spot((i + 1) / n, 0.95)}`;
      if (i) ribs += `M0 0L${spot(i / n, 0.95)}`;
      shine += `M${spot((i + 0.42) / n, 0.5)}L${spot((i + 0.45) / n, 0.93)}`;
    }
    return (
      `<path d="M-13 1L-15 ${fx(-11 * Math.abs(flat))}H15L13 1Z" style="fill:#d9c4ee;stroke:#9a8cc6;stroke-width:1;stroke-linejoin:round"/>` +
      `<path d="${edge}L0 0Z" style="fill:url(#${ink});stroke:#9a8cc6;stroke-width:1.2;stroke-linejoin:round"/>` +
      `<path d="${ribs}" style="fill:none;stroke:#a697d2;stroke-opacity:.6;stroke-width:1.1"/><path d="${shine}" style="fill:none;stroke:#fff;stroke-opacity:.8;stroke-width:2.2;stroke-linecap:round"/>`
    );
  };
  return pearls(
    'dish',
    size,
    [[size * 0.5, size * 0.66, size * 0.115, 0]],
    [[0.475, 0.62, 0.1, 5, 0]],
    '',
    `<svg class="nautilus-whole" viewBox="-60 -66 120 120">${defs(
      // (out from its hinge)
      `<radialGradient id="nautilus-lid" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="56"><stop offset="0" style="stop-color:#b8a6de"/><stop offset=".45" style="stop-color:#e7d3f4"/><stop offset=".8" style="stop-color:#ffd9e4"/><stop offset="1" style="stop-color:#ffe9dc"/></radialGradient>` +
        `<radialGradient id="nautilus-dish" gradientUnits="userSpaceOnUse" cx="0" cy="20" r="54"><stop offset="0" style="stop-color:#8f80c4"/><stop offset=".4" style="stop-color:#cdbdec"/><stop offset=".75" style="stop-color:#c9ecf2"/><stop offset="1" style="stop-color:#fdf1f8"/></radialGradient>`
    )}<ellipse cy="36" rx="42" ry="7" style="fill:#6a5fa0;fill-opacity:.22"/><g class="nautilus-lid">${fan(1, 'nautilus-lid')}</g><g transform="translate(0 1)">${fan(-0.66, 'nautilus-dish')}</g></svg>`
  );
}

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#f6f1fd, #dfe3f7)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  {
    id: 'shell',
    name: { en: 'Nautilus shell', es: 'Concha de nautilo' },
    draw: (s) => nautilusShell(s),
    win: shimmer,
  },
  { id: 'pearl', name: { en: 'White pearl', es: 'Perla blanca' }, draw: (s) => onePearl(s) },
  {
    id: 'nacre',
    name: { en: 'Mother-of-pearl', es: 'Nácar' },
    fills: true,
    wide: true,
    draw: (w, h) => motherOfPearl(w, h),
    win: shimmer,
  },
  { id: 'necklace', name: { en: 'String of pearls', es: 'Collar de perlas' }, draw: (s) => necklace(s) },
  { id: 'opal-letter', name: { en: 'Opal letter', es: 'Letra de ópalo' }, draw: (s) => opalLetter(s) },
  {
    id: 'chambers',
    name: { en: 'Chambers', es: 'Cámaras' },
    fills: true,
    wide: true,
    draw: (w, h) => chambers(w, h),
    win: shimmer,
  },
  { id: 'heap', name: { en: 'Pearls', es: 'Perlas' }, draw: (s) => heapOfPearls(s) },
  { id: 'glints', name: { en: 'Glints', es: 'Destellos' }, draw: (s) => glitter(s) },
  {
    id: 'rolling',
    name: { en: 'Rolling pearls', es: 'Perlas rodando' },
    fills: true,
    wide: true,
    draw: (w, h) => rollingPearls(w, h),
    win: shimmer,
  },
  { id: 'spiral', name: { en: 'Spiral', es: 'Espiral' }, draw: (s) => spiral(s) },
  { id: 'gold-pearl', name: { en: 'Gold pearl', es: 'Perla dorada' }, draw: (s) => onePearl(s, 2) },
  {
    id: 'opal-word',
    name: { en: 'Opal word', es: 'Palabra de ópalo' },
    fills: true,
    wide: true,
    draw: (w, h) => opalWord(w, h),
  },
  { id: 'swimmer', name: { en: 'Nautilus', es: 'Nautilo' }, draw: (s) => swimmingNautilus(s) },
  { id: 'scallop', name: { en: 'Pearl in a shell', es: 'Perla en su concha' }, draw: (s) => scallop(s) },
];
