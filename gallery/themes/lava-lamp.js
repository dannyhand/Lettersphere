/*! Lava Lamp, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// Big soft blobs of wax rise, stretch, merge and sink again in a lava lamp: one
// that fills a tall box, or a row of them on a shelf in a wide one, in front of
// seventies wallpaper. The blobs are soft round gradients that only move; a
// contrast filter over them turns "more than half" into wax, so two that come
// close join with a neck. It's all SVG and CSS.
//
// To use it in a project of your own, copy this file and lava-lamp.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="lava-lamp.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, lamp } from './lava-lamp.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = lamp(300, 'violet'); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, lamp, melted, wallpaper, telephone, ringUp,
// cassettes, heartShades, cactus.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(107), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="lava-lamp lava-lamp-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/** Lava Lamp: wax rising, merging and sinking in one big lamp, or in a row of them on a shelf where the window is wide. */
function drawScene(r, W, H) {
  const p = lampPlan(W, H);
  layout.lava = p;
  const { lamps, wide } = p;
  const top = Math.min(...lamps.map(({ y0 }) => y0)) - 4;
  const bottom = Math.max(...lamps.map(({ y1 }) => y1)) + 4;
  // (the box of wax is as high as the glass, no more: the filter works on all of it, in every frame)
  const goo = el(
    'lava-lamp-goo',
    { top: `${fx(top)}px`, height: `${fx(bottom - top)}px` },
    el(
      'lava-lamp-inside',
      { top: `${fx(-top)}px`, height: `${fx(H)}px`, width: `${fx(W)}px` },
      lamps.map((one, i) => waxOf(r, one, i, wide)).join('')
    )
  );
  return defs(PAINT + PAPERED) + goo + room(p);
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The lamp
 * overheats: it glows and rattles, and each big blob bursts where it is into
 * dozens of little ones.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.lava-lamp-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 1);
  Object.assign(layout, JSON.parse(scene.dataset.places), { scene }); // (where things are in this one)
  // The win's pieces come in lots, as some go behind things in the scene. These
  // are the places of the first ones; what's left goes on top of it all.
  const places = ['.lava-lamp-inside'];
  const layers = drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight).map((lot, i) => {
    // (one lot, in a layer of its own at its place)
    const layer = document.createElement('div');
    layer.className = 'lava-lamp-win';
    layer.innerHTML = own(lot, scene.dataset.n);
    (places[i] ? scene.querySelector(places[i]) : scene).append(layer);
    onTheBeat(layer.getAnimations({ subtree: true }));
    return layer;
  });
  setTimeout(() => {
    // (over: the pieces come off, and the scene can play its win again)
    layers.forEach((layer) => layer.remove());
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

/** The win: the lamps overheat. They glow and rattle, each big blob bursts where it is into dozens of little ones, and the pool below boils. (The blobs come back at the end: see .lava-lamp-blob in the stylesheet.) */
function drawWin(r, W, H) {
  const inside = layout.scene?.querySelector('.lava-lamp-inside');
  if (!layout.lava || !inside) return '';
  const { M, wide, lamps } = layout.lava;
  let drops = '';
  // the big blobs, where they are right now
  const from = inside.getBoundingClientRect();
  for (const one of inside.querySelectorAll('.lava-lamp-blob')) {
    const at = one.getBoundingClientRect();
    const [x, y] = [at.left + at.width / 2 - from.left, at.top + at.height / 2 - from.top];
    const R = (at.height * 0.74) / 2;
    const lamp = lamps.reduce((a, b) => (Math.abs(b.cx - x) < Math.abs(a.cx - x) ? b : a));
    const tall = lamp.y1 - lamp.y0;
    // (one that was in a pool bursts from the top of that)
    const cy = Math.min(lamp.y1 - tall * 0.09, Math.max(lamp.y0 + tall * 0.07, y));
    const t = 0.36 + between(r, 0, 0.06);
    /** A ring of `n` drops: `far` they get and their `size`, in blobs. */
    const scatter = (n, far, size) =>
      Array.from({ length: n }, (_, i) => {
        // (a drop)
        const a = ((i + between(r, -0.3, 0.3)) / n) * Math.PI * 2 + far;
        const d = R * far * between(r, 0.72, 1.12);
        return [
          Math.sin(a) * d,
          Math.cos(a) * d * 1.1,
          ((R * size * between(r, 0.7, 1.3)) / 0.74) * 2,
          wax(129),
        ];
      });
    // the outer drops are smaller, get further, and are a piece of their own
    [
      [...scatter(wide ? 5 : 6, 0.9, 0.36), ...scatter(wide ? 8 : 11, 1.55, 0.27)],
      scatter(wide ? 11 : 17, 2.25, 0.2),
    ].forEach((bits, j) => {
      drops += cluster('lava-lamp-spray', x, cy, bits, {
        '--t': `${fx(t + j * 0.05)}s`,
        '--dy': `${fx((lamp.y0 + tall * between(r, 0.3, 0.6) - cy) * 0.55)}px`,
        '--a': `${fx(between(r, -50, 50))}deg`,
      });
    });
  }
  // the pool boils: drops shoot up out of it
  for (const { cx, y0, y1, hw } of lamps)
    for (let i = 0; i < (wide ? 9 : 22); i++) {
      const R = hw * between(r, 0.035, 0.095);
      drops += blob('lava-lamp-fizz', cx + between(r, -0.72, 0.72) * hw, y1 - hw * 0.06, R, 129, {
        '--by': `${fx(-(y1 - y0) * between(r, 0.25, 0.9))}px`,
        '--dx': `${fx(hw * between(r, -0.16, 0.16))}px`,
        '--d': `${fx(between(r, 1.1, 1.9))}s`,
        '--t': `${fx(between(r, 0.25, 2.1))}s`,
      });
    }
  // the heat in the glass, and steam from under the cap
  let h = '';
  for (const one of lamps) {
    const { cx, y0, y1, hw } = one;
    h += sprite(
      'lava-lamp-heat',
      cx - hw,
      y0,
      hw * 2,
      y1 - y0,
      `${fx(cx - hw)} ${fx(y0)} ${fx(hw * 2)} ${fx(y1 - y0)}`,
      area(glassOf(one), 'url(#lava-lamp-hot)')
    );
    for (let i = 0; i < 8; i++) {
      const s = i % 2 ? 1 : -1;
      const q = hw * between(r, 0.2, 0.34);
      h += el('lava-lamp-puff', {
        left: `${fx(cx + s * hw * 0.62 - q)}px`,
        top: `${fx(y0 + hw * 0.02 - q)}px`,
        width: `${fx(q * 2)}px`,
        height: `${fx(q * 2)}px`,
        '--dx': `${fx(s * M * between(r, 0.1, 0.24))}px`,
        '--dy': `${fx(-M * between(r, 0.02, 0.14))}px`,
        '--t': `${fx(0.3 + i * 0.17)}s`,
      });
    }
  }
  return [drops, h];
}

// ---------------- one thing at a time ----------------

/** A lava lamp, `size` px tall. tint: 'sunset', 'violet' or 'amber'. */
export function lamp(size, tint = 'sunset') {
  const i = ['sunset', 'violet', 'amber'].indexOf(tint);
  const [y0, y1] = [size * 0.105, size * 0.735];
  const one = {
    cx: size / 2,
    y0,
    y1,
    hw: (y1 - y0) * 0.33,
    foot: size * 0.965,
    flare: 0.94,
    tint,
    metal: tint === 'violet' ? 'plum' : 'copper',
  };
  const glass = `clip-path:path('${glassOf(one)}')`;
  return painted(
    size,
    size,
    `<div class="lava-lamp-glass" style="${glass}">${waxBox(size, y0 - 4, y1 + 4, waxOf(seeded(i + 3), one, i, true))}</div>` +
      `<svg class="lava-lamp-glass" viewBox="0 0 ${fx(size)} ${fx(size)}">${oval(one.cx, one.foot, one.hw * 1.05, '#000', size * 0.016, 0.35)}${lampFront(one, 0)}</svg>`
  );
}

/** Wax with no lamp round it, in a box of `w` x `h` px: a pool below, one above, and blobs between them. */
export function melted(w, h) {
  const one = { cx: w / 2, y0: 0, y1: h, hw: w / 2 };
  return painted(
    w,
    h,
    waxBox(
      h,
      0,
      h,
      waxOf(seeded(12), { ...one, hw: Math.min(w * 0.3, h * 0.6), cx: w * 0.27 }, 0, true) +
        waxOf(seeded(4), { ...one, hw: Math.min(w * 0.3, h * 0.6), cx: w * 0.73 }, 1, true)
    ) + `<div class="lava-lamp-glass lava-lamp-warm"></div>`,
    'lava-lamp-cut'
  );
}

/** Wallpaper from the seventies, across a box of `w` x `h` px. */
export const wallpaper = (w, h) => painted(w, h, screen(block(0, 0, w, h, 'url(#lava-lamp-paper)')));

/** A telephone with a dial, `size` px across. (`ringUp` makes it ring.) */
export const telephone = (size) => standingThing(size, PHONE, 104, 78, 0.8, 'lava-lamp-phone');
/** Make a telephone ring: place is the element it was put in. */
export function ringUp(place) {
  const phone = place.querySelector('.lava-lamp-phone');
  if (!phone || phone.classList.contains('lava-lamp-ringing') || still()) return;
  phone.classList.add('lava-lamp-ringing');
  setTimeout(() => phone.classList.remove('lava-lamp-ringing'), 1700);
}

/** Two cassettes, `size` px across. */
export const cassettes = (size) => standingThing(size, TAPES, 92, 58, 0.76);

/** Sunglasses with hearts for lenses, `size` px across. */
export const heartShades = (size) => standingThing(size, SHADES, 94, 36, 0.66);

/** A cactus in bloom, in its pot, `size` px tall. */
export const cactus = (size) => standingThing(size, CACTUS, 66, 94, 0.95);

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

// How solid a blob is, from its middle (0) to its edge (1). The filter puts the edge of the wax
// at a half, so a blob looks about 0.74 as big as it is. What's beyond that is its pull
// on others. The slow start is the glow in it: its green shows only where it's nearly solid.
const SOFT = [
  [0, 1],
  [0.2, 0.992],
  [0.38, 0.965],
  [0.52, 0.925],
  [0.61, 0.86],
  [0.68, 0.7],
  [0.74, 0.5],
  [0.83, 0.27],
  [0.92, 0.09],
  [1, 0],
];

/** Wax, as a CSS background for a round thing. `glow`: how bright its middle is (127: not at all, 134: yellow). */
const wax = (glow) =>
  `radial-gradient(closest-side, ${SOFT.map(([at, a]) => `rgb(255 ${glow} 0/${a}) ${fx(at * 100)}%`).join(',')})`;

/** A blob of wax `q` px from its middle to its edge as it looks, its middle at (x, y). */
const blob = (cls, x, y, q, glow, vars) => {
  const w = (q / 0.74) * 2;
  return el(cls, {
    left: `${fx(x - w / 2)}px`,
    top: `${fx(y - w / 2)}px`,
    width: `${fx(w)}px`,
    height: `${fx(w)}px`,
    background: wax(glow),
    ...vars,
  });
};

/** The metal of a lamp: [dark, middle, light, its bright line]. */
const METALS = {
  copper: ['#3d1424', '#93463a', '#d98a5b', '#ffd3a1'],
  plum: ['#2b0f2c', '#6d3060', '#b0668f', '#f3b9cf'],
};

/** What colours the glass of a lamp gives its wax, from the bottom up: [how far up, colour, how strong]. */
const GLASS = {
  sunset: [
    [0, '#ffa238', 0.6],
    [0.22, '#ee5540', 0.52],
    [0.58, '#c42a68', 0.46],
    [1, '#8c1a63', 0.48],
  ],
  violet: [
    [0, '#ff9550', 0.56],
    [0.25, '#e04a7c', 0.48],
    [0.6, '#a02fa8', 0.44],
    [1, '#6a22ac', 0.46],
  ],
  amber: [
    [0, '#ffb142', 0.6],
    [0.25, '#f2703a', 0.52],
    [0.62, '#d23a4a', 0.46],
    [1, '#a02048', 0.5],
  ],
};

/** The outline of a lamp's glass: widest low down, narrow at both ends. */
function glassOf({ cx, y0, y1, hw }) {
  const tall = y1 - y0;
  /** A point: `x` in half widths from the middle, `t` of the way down. */
  const at = (x, t) => `${fx(cx + x * hw)} ${fx(y0 + t * tall)}`;
  return `M${at(-0.6, 0)}C${at(-0.76, 0.22)} ${at(-1, 0.42)} ${at(-1, 0.64)}C${at(-1, 0.82)} ${at(-0.88, 0.93)} ${at(-0.8, 1)}H${fx(cx + 0.8 * hw)}C${at(0.88, 0.93)} ${at(1, 0.82)} ${at(1, 0.64)}C${at(1, 0.42)} ${at(0.76, 0.22)} ${at(0.6, 0)}Z`;
}

/** A lamp in front of its wax: the tinted glass with what's mirrored in it, its cap, and its foot with the name on it. `foot`: how low it stands. */
function lampFront(one, i) {
  const { cx, y0, y1, hw, foot, flare, tint, metal } = one;
  const [dark, middle, light, bright] = METALS[metal];
  const tall = y1 - y0;
  const shape = glassOf(one);
  /** A point of the glass, as in glassOf. */
  const at = (x, t) => `${fx(cx + x * hw)} ${fx(y0 + t * tall)}`;
  const across = `gradientUnits="userSpaceOnUse" x1="${fx(cx - hw)}" y1="0" x2="${fx(cx + hw)}" y2="0"`;
  /** Stops for a gradient: [where, colour, how strong] each. */
  const stops = (list) =>
    list.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('');
  let h =
    `<defs><linearGradient id="lava-lamp-tint${i}" x1="0" y1="1" x2="0" y2="0">${stops(GLASS[tint])}</linearGradient>` +
    // (its sides are dark, as glass is when it's seen from its edge)
    `<linearGradient id="lava-lamp-side${i}" ${across}>${stops([
      [0, '#1c0417', 0.72],
      [0.07, '#1c0417', 0.34],
      [0.2, '#1c0417', 0],
      [0.82, '#1c0417', 0],
      [0.94, '#1c0417', 0.3],
      [1, '#1c0417', 0.68],
    ])}</linearGradient>` +
    `<linearGradient id="lava-lamp-metal${i}" ${across}>${stops([
      [0.02, dark],
      [0.2, middle],
      [0.3, light],
      [0.36, bright],
      [0.44, middle],
      [0.72, dark],
      [0.88, middle],
      [0.98, dark],
    ])}</linearGradient></defs>` +
    area(shape, `url(#lava-lamp-tint${i})`) +
    area(shape, `url(#lava-lamp-side${i})`);
  // a window mirrored in the glass, and its long edges
  h +=
    area(
      `M${at(-0.62, 0.2)}C${at(-0.76, 0.32)} ${at(-0.86, 0.46)} ${at(-0.87, 0.62)}C${at(-0.87, 0.7)} ${at(-0.85, 0.76)} ${at(-0.82, 0.81)}C${at(-0.8, 0.7)} ${at(-0.79, 0.52)} ${at(-0.72, 0.4)}C${at(-0.67, 0.31)} ${at(-0.6, 0.26)} ${at(-0.55, 0.2)}Z`,
      '#ffe9f0',
      0.24
    ) +
    area(
      `M${at(-0.52, 0.05)}C${at(-0.56, 0.1)} ${at(-0.6, 0.13)} ${at(-0.63, 0.17)}L${at(-0.555, 0.17)}C${at(-0.53, 0.13)} ${at(-0.49, 0.1)} ${at(-0.46, 0.05)}Z`,
      '#ffe9f0',
      0.24
    ) +
    line(
      `M${at(0.68, 0.2)}C${at(0.84, 0.36)} ${at(0.92, 0.5)} ${at(0.92, 0.66)}`,
      '#ffd9e6',
      hw * 0.02,
      0.32
    ) +
    line(
      `M${at(0.9, 0.75)}C${at(0.88, 0.82)} ${at(0.84, 0.88)} ${at(0.81, 0.92)}`,
      '#ffd9e6',
      hw * 0.02,
      0.32
    ) +
    line(shape, '#2a0820', hw * 0.022, 0.7);
  // the cap
  const cap = tall * 0.13;
  h +=
    area(
      `M${fx(cx - hw * 0.66)} ${fx(y0 + hw * 0.03)}L${fx(cx - hw * 0.52)} ${fx(y0 - cap)}Q${fx(cx)} ${fx(y0 - cap - hw * 0.1)} ${fx(cx + hw * 0.52)} ${fx(y0 - cap)}L${fx(cx + hw * 0.66)} ${fx(y0 + hw * 0.03)}Q${fx(cx)} ${fx(y0 + hw * 0.13)} ${fx(cx - hw * 0.66)} ${fx(y0 + hw * 0.03)}Z`,
      `url(#lava-lamp-metal${i})`
    ) +
    line(
      `M${fx(cx - hw * 0.655)} ${fx(y0 + hw * 0.02)}Q${fx(cx)} ${fx(y0 + hw * 0.12)} ${fx(cx + hw * 0.655)} ${fx(y0 + hw * 0.02)}`,
      dark,
      hw * 0.03,
      0.8
    ) +
    line(
      `M${fx(cx - hw * 0.62)} ${fx(y0 - hw * 0.045)}Q${fx(cx)} ${fx(y0 + hw * 0.055)} ${fx(cx + hw * 0.62)} ${fx(y0 - hw * 0.045)}`,
      bright,
      hw * 0.012,
      0.5
    );
  // the foot: in to a waist, and out again. The light gets out where the glass stands in it.
  const down = foot - y1;
  /** A point of the foot: `x` in half widths, `t` of the way down it. */
  const low = (x, t) => `${fx(cx + x * hw)} ${fx(y1 + t * down)}`;
  const body = `M${low(-0.9, -0.04)}C${low(-0.8, 0.22)} ${low(-0.56, 0.36)} ${low(-0.56, 0.5)}C${low(-0.56, 0.68)} ${low(-flare * 0.92, 0.82)} ${low(-flare, 1)}Q${low(0, 1.12)} ${low(flare, 1)}C${low(flare * 0.92, 0.82)} ${low(0.56, 0.68)} ${low(0.56, 0.5)}C${low(0.56, 0.36)} ${low(0.8, 0.22)} ${low(0.9, -0.04)}Q${low(0, 0.1)} ${low(-0.9, -0.04)}Z`;
  h +=
    oval(cx, y1 + down * 0.01, hw * 1.05, 'url(#lava-lamp-lit)', down * 0.3) +
    area(body, `url(#lava-lamp-metal${i})`) +
    area(body, 'url(#lava-lamp-down)') +
    line(`M${low(-0.89, -0.035)}Q${low(0, 0.105)} ${low(0.89, -0.035)}`, '#fff0b8', hw * 0.022) +
    line(`M${low(-0.9, -0.035)}Q${low(0, 0.105)} ${low(0.9, -0.035)}`, '#ffb347', hw * 0.07, 0.35) +
    line(
      `M${low(-0.57, 0.45)}Q${low(0, 0.53)} ${low(0.57, 0.45)}M${low(-0.57, 0.55)}Q${low(0, 0.63)} ${low(0.57, 0.55)}`,
      bright,
      hw * 0.014,
      0.65
    );
  // small holes that let light through, round the top of it
  for (let j = -4; j <= 4; j++) {
    const x = Math.sin(j * 0.32) * 0.77;
    h += oval(
      cx + x * hw,
      y1 + down * (0.2 + 0.05 * Math.cos(j * 0.32)),
      hw * 0.026 * Math.cos(j * 0.3),
      '#ffdf8a',
      hw * 0.03
    );
  }
  // the name, on the wide part below the waist: it follows the metal round
  const word = [...'LETTERSPHERE'];
  word.forEach((c, j) => {
    // (a letter, narrower toward the sides)
    const a = (j - (word.length - 1) / 2) * 0.158;
    const x = cx + Math.sin(a) * hw * flare * 0.85;
    const y = y1 + down * (0.8 + 0.055 * Math.cos(a));
    const k = Math.min(hw * flare * 0.0055, down * 0.0105);
    h += `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(-a * 9)}) scale(${fx(k * Math.cos(a))} ${fx(k)})">${put(line(LETTERS[c], dark, 5.4), 0.9, 1.3, 1)}${line(LETTERS[c], '#ffe2b4', 4.4)}</g>`;
  });
  return h;
}

/** A square of the wallpaper, 120 x 120: rings in rings, in the colours of the time. */
const PAPER = (() => {
  /** Rings about (x, y). turn: which colour comes first. */
  const rings = (x, y, turn) =>
    [58, 47, 36, 25, 13]
      .map((q, i) => oval(x, y, q, ['#7a2a46', '#b04a3c', '#5a1836', '#d0743c', '#8f2f55'][(i + turn) % 5]))
      .join('');
  return (
    block(0, 0, 120, 120, '#4a1330') +
    rings(0, 0, 0) +
    rings(120, 0, 0) +
    rings(0, 120, 0) +
    rings(120, 120, 0) +
    rings(60, 60, 2)
  );
})();

/** Things from the time, standing on (0, 0). A cactus in a pot, 66 wide and 92 tall. */
const CACTUS =
  area('M-22-30H22L17 0H-17Z', '#c2573a') +
  area('M-25-38H25V-28H-25Z', '#d97a4a') +
  line('M0-38V-78M0-52H-19V-68M0-46H18V-60', '#4f8a5e', 13) +
  line('M-2-40V-79M-20-54V-68M17-48V-60', '#7fb884', 2.6, 0.8) +
  oval(0, -87, 5, '#ff6fa8') +
  oval(-5, -84, 4, '#ff93bd') +
  oval(5, -84, 4, '#ff93bd');

/** Sunglasses with hearts for lenses, 84 wide and 34 tall. */
const SHADES = (() => {
  /** One lens. s: -1 left, 1 right. */
  const lens = (s) => {
    const d = `M${s * 21} -4C${s * 21 - 26}-20 ${s * 21 - 15}-36 ${s * 21}-25C${s * 21 + 15}-36 ${s * 21 + 26}-20 ${s * 21}-4Z`;
    return (
      area(d, '#5b1d6d') +
      area(
        `M${s * 21 - 12}-25C${s * 21 - 8}-29 ${s * 21 - 3}-26 ${s * 21 - 2}-22L${s * 21 - 13}-17Z`,
        '#d79be6',
        0.7
      ) +
      line(d, '#ff5d96', 4)
    );
  };
  return line('M-38-24L-44-3M38-24L44-3M-5-23Q0-27 5-23', '#ff5d96', 4) + lens(-1) + lens(1);
})();

/** Two cassettes, one on the other, 84 wide and 60 tall. */
const TAPES = [
  [0, 0, '#e08a3c', '#fff0d8'],
  [5, -28, '#4d8f96', '#ffe0ea'],
]
  .map(([x, y, colour, label]) =>
    // (one cassette)
    put(
      block(-40, -27, 80, 27, colour, 3) +
        block(-33, -23, 66, 13, label, 2) +
        block(-18, -20, 36, 8, '#3a1428', 4) +
        oval(-11, -16, 3, '#fff') +
        oval(11, -16, 3, '#fff') +
        line('M-28-6H28', '#2a0d1c', 1.4, 0.5),
      x,
      y,
      1
    )
  )
  .join('');

/** A telephone with a dial, 104 wide and 74 tall. */
const PHONE =
  area('M-46 0C-46-20-34-30-28-46H28C34-30 46-20 46 0Z', '#e2683a') +
  area('M-28-46H28C34-30 46-20 46 0H30C28-20 20-30 16-46Z', '#b94829', 0.6) +
  area(
    'M-50-58C-50-76 50-76 50-58V-48C50-43 30-43 30-48V-54C10-58-10-58-30-54V-48C-30-43-50-43-50-48Z',
    '#f28350'
  ) +
  oval(0, -22, 18, '#fff1dc') +
  oval(0, -22, 7, '#e2683a') +
  Array.from({ length: 9 }, (_, i) => {
    // (a hole of the dial)
    const a = (i * 34 + 24) * (Math.PI / 180);
    return oval(Math.sin(a) * 12.6, -22 - Math.cos(a) * 12.6, 2.7, '#8a3420');
  }).join('');

/** The wallpaper, as a pattern to paint with. */
const PAPERED = `<pattern id="lava-lamp-paper" width="120" height="120" patternUnits="userSpaceOnUse">${PAPER}</pattern>`;

const PAINT =
  rad('lava-lamp-lit', [
    [0, '#ffd98a', 0.9],
    [0.35, '#ff9a4a', 0.4],
    [1, '#ff6a4a', 0],
  ]) +
  rad('lava-lamp-room', [
    [0, '#ff8a5a', 0.5],
    [0.5, '#e2477a', 0.2],
    [1, '#e2477a', 0],
  ]) +
  lin('lava-lamp-hot', [
    [0, '#ff5a4a', 0],
    [0.4, '#ff6a42', 0.2],
    [0.75, '#ff943c', 0.5],
    [0.92, '#ffc45c', 0.75],
    [1, '#fff2c0', 0.95],
  ]) +
  lin('lava-lamp-down', [
    [0, '#ffb45e', 0.4],
    [0.3, '#240618', 0],
    [1, '#240618', 0.5],
  ]) +
  lin('lava-lamp-dusk', [
    [0, '#260718', 0.72],
    [0.5, '#260718', 0.3],
    [1, '#260718', 0.5],
  ]) +
  lin('lava-lamp-wood', [
    [0, '#8c3a3c'],
    [0.16, '#64222f'],
    [1, '#3b0f20'],
  ]);

/** Where the lamps stand, in px. On a phone one fills the screen; in a wide window there's a row, as many as fit. Each: cx, the middle; y0 and y1, the top and bottom of its glass; hw, half of how wide that is; foot, how low it stands. */
function lampPlan(W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  if (!wide) {
    const y0 = H * 0.082;
    const y1 = H * 0.862;
    // (a tablet is wider than a lamp that tall would be)
    const hw = Math.min(W * 0.5, (y1 - y0) * 0.36);
    return {
      W,
      H,
      M,
      wide,
      shelf: H * 0.982,
      lamps: [{ cx: W / 2, y0, y1, hw, foot: H * 0.985, flare: 0.7, tint: 'sunset', metal: 'copper' }],
    };
  }
  const shelf = H * 0.93;
  const y0 = H * 0.13;
  const y1 = H * 0.72;
  const hw = (y1 - y0) * 0.33;
  const n = Math.max(2, Math.min(5, Math.round(W / (hw * 2.9))));
  // (a lamp)
  const lamps = Array.from({ length: n }, (_, i) => ({
    cx: (W * (i + 0.5)) / n,
    ...{ y0, y1, hw, foot: shelf + H * 0.012, flare: 0.94 },
    tint: ['sunset', 'violet', 'amber'][i % 3],
    metal: i % 2 ? 'plum' : 'copper',
  }));
  return { W, H, M, wide, shelf, lamps };
}

/** What's in front of the wax: the wallpaper with a hole for each lamp's glass, the shelf and what's on it, and the lamps. It goes past the window's edges a little, as it shakes in the win. */
function room({ W, H, M, wide, shelf, lamps }) {
  const past = 12;
  // px a unit of the wallpaper: rounded as it is where it's written, or the holes in it would be a little
  // out of place, more so with every lamp
  const k = Number(fx(M * (wide ? 0.0011 : 0.00165)));
  const holes = lamps.map(glassOf).join('');
  const wall = `M${-past} ${-past}H${fx(W + past)}V${fx(H + past)}H${-past}Z${holes}`;
  let h =
    `<g transform="scale(${fx(k)})"><path d="${wall.replace(/-?[\d.]+/g, (n) => fx(n / k))}" style="fill:url(#lava-lamp-paper);fill-rule:evenodd"/></g>` +
    `<path d="${wall}" style="fill:url(#lava-lamp-dusk);fill-rule:evenodd"/>`;
  // the lamps light up the wall round them (but not their own glass): each lights its shape with the hole
  // in it. (Not a circle of light cut to that shape: a clip would spread this picture over more layers, and
  // they'd be dealt out anew as the lamp starts to rattle in a win. See `stays` in lava-lamp.js.)
  for (const [i, { cx, y0, y1, hw }] of lamps.entries())
    h +=
      `<radialGradient id="lava-lamp-room${i}" href="#lava-lamp-room" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(${fx(cx)} ${fx(y0 + (y1 - y0) * 0.62)}) scale(${fx(hw * (wide ? 1.9 : 1.7))} ${fx((y1 - y0) * 0.78)})"/>` +
      `<path d="${wall}" style="fill:url(#lava-lamp-room${i});fill-rule:evenodd"/>`;
  // the shelf, with the light of the lamps on it
  h += block(-past, shelf, W + past * 2, H - shelf + past, 'url(#lava-lamp-wood)');
  h += line(`M${-past} ${fx(shelf)}H${fx(W + past)}`, '#c56a52', M * 0.004);
  for (const { cx, hw } of lamps)
    h += oval(cx, shelf + M * 0.012, hw * 1.5, 'url(#lava-lamp-lit)', M * 0.03, 0.6);
  // what stands between them
  const u = wide ? H * 0.0013 : M * 0.0019;
  const things = [CACTUS, TAPES + put(SHADES, 4, -52, 0.86), PHONE];
  const gaps = wide
    ? [0, ...lamps.map(({ cx }) => cx), W].slice(0, -1).map((x, i, all) => {
        // (the middle of a gap: at the sides of the window it's half a gap)
        const next = i + 1 < all.length ? all[i + 1] : W;
        const from = i ? x + lamps[0].hw : 0;
        const to = i + 1 < all.length ? next - lamps[0].hw : W;
        return to - from > 104 * u ? (from + to) / 2 : null;
      })
    : [W * 0.09, W * 0.91];
  // (one thing, if there's room for it)
  gaps.forEach((x, i) => {
    if (x === null) return;
    const y = shelf + M * (wide ? 0.018 : 0.006);
    const thing = wide ? things[i % 3] : things[i];
    h += oval(x, y, 40 * u, '#1c0412', 6 * u, 0.5) + put(thing, x, y, u * (wide ? 1 : 0.78));
  });
  h += lamps.map(lampFront).join('');
  return `<svg class="lava-lamp-front" style="left:${-past}px;top:${-past}px;width:${fx(W + past * 2)}px;height:${fx(H + past * 2)}px" viewBox="${-past} ${-past} ${fx(W + past * 2)} ${fx(H + past * 2)}">${h}</svg>`;
}

/** The wax of one lamp: a pool of it at the bottom and one at the top, and what goes to and fro between them. */
function waxOf(r, { cx, y0, y1, hw }, i, wide) {
  const tall = y1 - y0;
  /** A pool: wax that lies flat, `w` and `h` px from its middle to its edge as it looks. */
  const pool = (y, w, h, late) => {
    const [a, b] = [w / 0.74, h / 0.74];
    return el('lava-lamp-pool', {
      left: `${fx(cx - a)}px`,
      top: `${fx(y - b)}px`,
      width: `${fx(a * 2)}px`,
      height: `${fx(b * 2)}px`,
      background: wax(131),
      '--d': `${fx(between(r, 8, 11))}s`,
      '--delay': `${-late}s`,
    });
  };
  let h = pool(y1 + hw * 0.1, hw * 0.98, hw * 0.42, 2) + pool(y0 - hw * 0.12, hw * 0.62, hw * 0.29, 5);
  // The big ones: [how big (of the glass's half width), where it goes up and where it comes down
  // again (from the middle), how long that takes (s), how far along it is at the start]
  const big = [
    [0.33, -0.36, 0.1, 62, 0.2],
    [0.27, 0.38, -0.2, 54, 0.62],
    [0.22, 0.05, 0.4, 47, 0.9],
    [0.2, -0.5, -0.36, 58, 0.44],
    ...(wide ? [] : [[0.24, 0.5, 0.26, 66, 0.05]]),
  ];
  // (one of them)
  big.forEach(([q, up, down, secs, from], j) => {
    const R = q * hw;
    h += blob('lava-lamp-blob', cx + up * hw * 0.9, y1 + R * 0.35, R, 129 + ((i + j) % 3), {
      '--by': `${fx(-(tall + R * 0.9))}px`,
      '--in': `${fx(-up * hw * 0.42)}px`, // (it's narrower at the top)
      '--over': `${fx((down * 0.6 - up * 0.58) * hw)}px`,
      '--back': `${fx((down - up) * hw * 0.9)}px`,
      '--d': `${secs}s`,
      '--delay': `${fx(-secs * from - i * 9.7)}s`,
      '--rest': fx(0.12 + (([0.3, 0.56, 0.08, 0.74, 0.48][j] + i * 0.27) % 0.8)),
    });
  });
  // and beads, that wander between the big ones
  for (let j = 0; j < (wide ? 4 : 6); j++) {
    const R = hw * between(r, 0.045, 0.1);
    const secs = between(r, 26, 40);
    h += blob(
      'lava-lamp-bead',
      cx + between(r, -0.62, 0.62) * hw,
      y1 - tall * between(r, 0.06, 0.3),
      R,
      129,
      {
        '--by': `${fx(-tall * between(r, 0.4, 0.66))}px`,
        '--over': `${fx(hw * between(r, -0.24, 0.24))}px`,
        '--d': `${fx(secs)}s`,
        '--delay': `${fx(-secs * between(r, 0, 1))}s`,
      }
    );
  }
  return h;
}

/** How solid a shape is, as a bit of CSS (nothing when it's fully solid). */
function see(name, o) {
  return o < 1 ? `;${name}-opacity:${o}` : '';
}

/** A filled shape. `o`: how solid (0 to 1). */
function area(d, colour, o = 1) {
  return `<path d="${d}" style="fill:${colour}${see('fill', o)}"/>`;
}

/** A line `w` thick, round at its ends. o: how strong. */
function line(d, colour, w, o = 1) {
  return `<path d="${d}" style="stroke:${colour};stroke-width:${fx(w)};stroke-linecap:round;stroke-linejoin:round${see('stroke', o)}"/>`;
}

/** A box, its corners rounded by `q`. o: how strong. */
function block(x, y, w, h, colour, q = 0, o = 1) {
  return `<rect x="${fx(x)}" y="${fx(y)}" width="${fx(w)}" height="${fx(h)}"${q ? ` rx="${fx(q)}"` : ''} style="fill:${colour}${see('fill', o)}"/>`;
}

/** An oval (a circle if `ry` is left out). o: how strong. */
function oval(x, y, rx, colour, ry = rx, o = 1) {
  return `<ellipse cx="${fx(x)}" cy="${fx(y)}" rx="${fx(rx)}" ry="${fx(ry)}" style="fill:${colour}${see('fill', o)}"/>`;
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
function fx(n) {
  return Math.round(n * 100) / 100;
}
/**
 * A <div> of a scene, as HTML (lava-lamp.css places it absolutely). `cls`: its classes;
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
/** An SVG as big as the scene, drawn in its pixels. */
const screen = (inner, cls = 'lava-lamp-full') =>
  `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;
/** SVG drawn in its own units, put at (x, y) and scaled by s (sx, sy to stretch or flip). */
function put(inner, x, y, sx, sy = sx) {
  return `<g transform="translate(${fx(x)} ${fx(y)}) scale(${+sx.toFixed(4)} ${+sy.toFixed(4)})">${inner}</g>`;
}
/** A small picture as its own element: its top left at (x, y), w wide and h tall, the SVG in a `box` viewBox. */
const sprite = (cls, x, y, w, h, box, inner, vars = {}) =>
  el(
    cls,
    { left: `${fx(x)}px`, top: `${fx(y)}px`, width: `${fx(w)}px`, height: `${fx(h)}px`, ...vars },
    `<svg viewBox="${box}" style="width:100%;height:100%">${inner}</svg>`
  );
// A win's clusters are laid out at this part of their full size and grown the
// rest of the way by their animation (--s), which quarters the memory each
// takes. They are small soft things, so it doesn't show.
const CLUSTER = 0.5;
/**
 * Many small things as ONE moving piece: `bits` are [x, y, size, paint],
 * measured from (cx, cy), where they are at full size; paint is a CSS image
 * that fills a bit's square (a gradient, say). The piece grows and turns
 * about (cx, cy). The bits are on a sheet inside the piece that moves, not on
 * the piece itself: the browser looks again at a moving piece's style every
 * frame, and a long list of bits is slow to look at.
 */
function cluster(cls, cx, cy, bits, vars = {}) {
  const k = CLUSTER;
  const x0 = Math.min(0, ...bits.map(([x, , s]) => x - s / 2));
  const y0 = Math.min(0, ...bits.map(([, y, s]) => y - s / 2));
  const x1 = Math.max(0, ...bits.map(([x, , s]) => x + s / 2));
  const y1 = Math.max(0, ...bits.map(([, y, s]) => y + s / 2));
  const sheet = bits
    .map(
      ([x, y, s, paint]) =>
        `${paint} ${fx((x - s / 2 - x0) * k)}px ${fx((y - s / 2 - y0) * k)}px / ${fx(s * k)}px ${fx(s * k)}px no-repeat`
    )
    .join(',');
  return el(
    `lava-lamp-cluster ${cls}`,
    {
      left: `${fx(cx + x0 * k)}px`,
      top: `${fx(cy + y0 * k)}px`,
      width: `${fx((x1 - x0) * k)}px`,
      height: `${fx((y1 - y0) * k)}px`,
      'transform-origin': `${fx(-x0 * k)}px ${fx(-y0 * k)}px`,
      '--s': fx(1 / k),
      ...vars,
    },
    `<i style="background:${sheet}"></i>`
  );
}
/**
 * The letters of the game's name, each a line about the middle of its place, 16 wide and 22 tall: for
 * a scene that has LETTERSPHERE on something (an arch, a lamp).
 */
const LETTERS = {
  L: 'M-5-10V10H6',
  E: 'M6-10H-5V10H6M-5 0H4',
  T: 'M-7-10H7M0-10V10',
  R: 'M-5 10V-10H1A5.6 5.6 0 0 1 1 1.2H-5M1 1.2L7 10',
  S: 'M6-7C4-11.6-6-11.6-6-5C-6 1 6-1 6 5.4C6 11.6-5 11.6-7 6.4',
  P: 'M-5 10V-10H1.6A6 6 0 0 1 1.6 2H-5',
  H: 'M-6-10V10M6-10V10M-6 0H6',
};
/**
 * A colour gradient for <defs>, from (x1, y1) to (x2, y2) in parts of the
 * shape: straight down it, unless told otherwise. stops: [offset 0-1, colour,
 * opacity (1 if left out)] each.
 */
function lin(id, stops, [x1, y1, x2, y2] = [0, 0, 0, 1]) {
  return `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${gradientStops(stops)}</linearGradient>`;
}
/** A round colour gradient for <defs>: its middle at (cx, cy) and its reach r, in parts of the shape. */
function rad(id, stops, cx = 0.5, cy = 0.5, r = 0.5) {
  return `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${gradientStops(stops)}</radialGradient>`;
}
/** The stops of a gradient: [offset, colour, opacity] each. */
function gradientStops(stops) {
  return stops
    .map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}"${a < 1 ? ` stop-opacity="${a}"` : ''}/>`)
    .join('');
}
/** An SVG that shows nothing itself: it holds the gradients (and clip paths) a design's other pictures use. */
const defs = (inner) => `<svg style="position:absolute;width:0;height:0"><defs>${inner}</defs></svg>`;

/** A box with the colors that the drawings in it are painted with. */
const painted = (w, h, inside, cls) => box(w, h, defs(PAINT + PAPERED) + inside, cls);
/** The filter that makes wax of soft blobs, over the part from y0 to y1 of a box `h` px tall. */
const waxBox = (h, y0, y1, blobs) =>
  el(
    'lava-lamp-goo',
    { top: `${fx(y0)}px`, height: `${fx(y1 - y0)}px` },
    el('lava-lamp-inside', { top: `${fx(-y0)}px`, height: `${fx(h)}px`, width: '100%' }, blobs)
  );
/** A thing `wide` x `tall` units, in a box `size` px across. `at`: how far down it stands. */
const standingThing = (size, art, wide, tall, at, cls = '') => {
  const k = (size * 0.9) / Math.max(wide, tall);
  return painted(
    size,
    size,
    screen(oval(size / 2, size * at, wide * 0.46 * k, '#1c0412', 5 * k, 0.4)) +
      sprite(cls, 0, 0, size, size, `0 0 ${size} ${size}`, put(art, size / 2, size * at, k))
  );
};

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="lava-lamp ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#7d2c50, #4a1433)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'lamp', name: { en: 'Lava lamp', es: 'Lámpara de lava' }, draw: (s) => lamp(s) },
  { id: 'violet', name: { en: 'Violet lamp', es: 'Lámpara violeta' }, draw: (s) => lamp(s, 'violet') },
  {
    id: 'wax',
    name: { en: 'Melted wax', es: 'Cera derretida' },
    fills: true,
    wide: true,
    draw: (w, h) => melted(w, h),
  },
  { id: 'phone', name: { en: 'Telephone', es: 'Teléfono' }, draw: (s) => telephone(s), win: ringUp },
  { id: 'amber', name: { en: 'Amber lamp', es: 'Lámpara ámbar' }, draw: (s) => lamp(s, 'amber') },
  {
    id: 'wallpaper',
    name: { en: 'Wallpaper', es: 'Papel pintado' },
    fills: true,
    wide: true,
    draw: (w, h) => wallpaper(w, h),
  },
  { id: 'cassettes', name: { en: 'Cassettes', es: 'Casetes' }, draw: (s) => cassettes(s) },
  { id: 'shades', name: { en: 'Heart sunglasses', es: 'Gafas de corazón' }, draw: (s) => heartShades(s) },
  { id: 'cactus', name: { en: 'Cactus', es: 'Cactus' }, draw: (s) => cactus(s) },
];
