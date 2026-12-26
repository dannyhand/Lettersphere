/*! Mint, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// Sprigs of mint growing in from the corners with dew on their leaves, pale
// ones behind, and a few leaves drifting down. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and mint.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="mint.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, sprig } from './mint.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = sprig(300); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, sprig, leaf, dewyLeaf, fallingLeaves.

// The leaves' colours: [the half in the light, the half in the shade, the veins].
const NEAR = [
  ['#5fcaa6', '#3bb08a', '#a9ead2'],
  ['#4fbf99', '#2fa37e', '#9ce4c9'],
  ['#74d4b3', '#48b994', '#b8f0dc'],
];
const FAR = [['#d3efe4', '#c6e8da', '#e4f6ef']]; // (a long way behind)

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const r = seeded(90); // (the same numbers every time, so it always looks the same)
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  let h = `<div class="mint-air" style="background:radial-gradient(circle at 88% 4%, rgba(255, 214, 110, .3), transparent ${wide ? 38 : 46}%), linear-gradient(#f5fcf9, #eaf7f1 55%, #d9efe5)"></div>`;

  // pale sprigs a long way behind: [x, y, size, which way they lean]
  const far = wide
    ? [
        [0.2, 1.04, 0.9, 8],
        [0.42, 1.08, 0.62, -10],
        [0.6, 1.08, 0.7, 12],
        [0.8, 1.05, 0.95, -8],
        [0.93, -0.06, 0.55, 200],
      ]
    : [
        [0.36, 1.03, 0.78, -9],
        [0.72, 1.02, 0.95, 7],
        [1.04, 0.62, 0.6, -58],
        [-0.04, 0.55, 0.55, 62],
        [0.62, -0.03, 0.5, 172],
      ];
  h += piece(
    '',
    0,
    0,
    W,
    H,
    far
      .map(
        ([x, y, s, a]) =>
          `<g transform="translate(${fx(W * x)} ${fx(H * y)}) rotate(${a})">${sprigDrawing(r, M * s, FAR)}</g>`
      )
      .join('')
  );

  // the near ones, each rocking a little: [x, y, size, lean, dewdrops, seconds]
  const near = wide
    ? [
        [0.04, 1.03, 0.86, 14, 4, 8],
        [0.13, 1.05, 0.5, 34, 2, 7],
        [0.95, 1.03, 0.92, -13, 4, 9],
        [0.86, 1.05, 0.48, -32, 2, 6.5],
        [0.02, -0.05, 0.5, 144, 2, 7.5],
      ]
    : [
        [0.02, 1.02, 0.84, 15, 4, 8],
        [0.24, 1.03, 0.42, 30, 2, 6.5],
        [0.99, 1.02, 0.7, -17, 3, 9],
        [-0.03, -0.02, 0.62, 137, 3, 7.5],
      ];
  for (const [x, y, s, lean, drops, secs] of near)
    h += rocking(r, W * x, H * y, M * s, lean, NEAR, { drops, secs });

  // loose leaves on their way down
  for (let i = 0; i < 5; i++) {
    const size = (M * between(r, 4.2, 6.6)) / 100;
    h += drifting(r, W, H, {
      x: (W * between(r, 4, 92)) / 100,
      size,
      sway: (M * between(r, 2, 5)) / 100,
      flips: i % 2 === 1,
    });
  }
  return `<div class="mint mint-scene" style="width:${fx(W)}px;height:${fx(H)}px">${h}</div>`;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. A gust of
 * mint: leaves burst up out of the corners, with sparks of dew.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.mint-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 4);
  const layer = document.createElement('div');
  layer.className = 'mint-win';
  layer.innerHTML = winDrawing(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight);
  scene.append(layer);
  setTimeout(() => {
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
 * When a piece of the win sets off and how long it takes (seconds), moved to
 * the nearest beat: pieces that start and stop at the same moments are much
 * less work for a phone.
 */
function beat(start, secs) {
  const t = Math.round(start * 8) / 8;
  return { '--t': `${t}s`, '--d': `${Math.max(0.25, Math.round((start + secs) * 4) / 4 - t)}s` };
}

/** What the win adds to the scene: leaves tossed up from the bottom corners, tumbling, and puffs of dew. */
function winDrawing(r, W, H) {
  const M = Math.min(W, H);
  let h = '';
  for (let i = 0; i < 14; i++) {
    const side = i % 2 ? -1 : 1; // (from the left, and from the right)
    const s = M * between(r, 0.08, 0.15);
    const x = W * (side > 0 ? between(r, -0.02, 0.2) : between(r, 0.8, 1.02));
    h += piece(
      'mint-toss',
      x - s / 2,
      H * between(r, 0.72, 0.98) - s / 2,
      s,
      s,
      leafDrawing(20, pick(r, NEAR)),
      {
        '--dx': `${fx(side * W * between(r, 0.06, 0.55))}px`,
        '--up': `${fx(-H * between(r, 0.4, 0.86))}px`,
        '--spin': `${fx(side * between(r, 160, 560))}deg`,
        ...beat(0.05 + (i >> 1) * 0.13, between(r, 2.2, 3.1)),
      },
      '-12 -22 24 24'
    );
  }
  const drop = 'radial-gradient(closest-side, #fff, rgba(150, 240, 208, .8) 62%, transparent)';
  for (let i = 0; i < 4; i++) {
    const bits = Array.from({ length: 14 }, () => {
      const a = r() * 360;
      return [...go(0, 0, a, M * between(r, 0.08, 0.32)), M * between(r, 0.012, 0.026), drop];
    });
    h += cluster('mint-puff', W * pick(r, [0.12, 0.3, 0.7, 0.88]), H * (0.3 + i * 0.14), bits, {
      '--turn': `${fx(between(r, -40, 40))}deg`,
      ...beat(0.4 + i * 0.4, 1.9),
    });
  }
  return h;
}

// ---------------- one thing at a time ----------------

/**
 * A sprig of mint `size` px high (and as wide), rocking about its foot.
 * drops: how many dewdrops lie on it; pale: true for the faint ones that stand
 * far behind; seed: another number grows another sprig.
 */
export function sprig(size, { drops = 5, pale = false, lean = 0, seed = 3 } = {}) {
  const S = size * 0.87;
  const colours = pale ? FAR : NEAR;
  return box(
    size,
    size,
    rocking(seeded(seed), size * 0.47, size * 0.97, S, lean, colours, { drops, secs: 7 })
  );
}

/** One leaf, `size` px high, swaying as it does on its way down. colours: 0, 1 or 2. */
export function leaf(size, colours = 0) {
  const L = size * 0.78;
  return box(
    size,
    size,
    piece(
      'mint-sway',
      0,
      0,
      size,
      size,
      `<g transform="translate(${fx(size / 2)} ${fx(size / 2 + L / 2)})">${leafDrawing(L, NEAR[colours % 3])}</g>`,
      { '--dx': `${fx(size * 0.05)}px`, '--turn': '16deg', '--d': '4.5s' }
    )
  );
}

/** Part of a leaf from close by, `w` x `h` px, with dew on it. */
export function dewyLeaf(w, h) {
  // it lies from one corner to the other
  const [x, y] = [w * 0.07, h * 1.04]; // where it grows from
  const L = Math.hypot(w * 0.9, h);
  const a = (Math.atan2(w * 0.9, h) * 180) / Math.PI;
  const drops = [
    [0.3, 0.075, 0.085],
    [0.5, 0.09, 0.11],
    [0.42, -0.08, 0.075],
    [0.66, -0.07, 0.06],
    [0.36, -0.03, 0.03],
    [0.64, 0.1, 0.04],
    [0.77, 0.035, 0.045],
  ]
    .map(([up, side, s]) => {
      const [px, py] = go(...go(x, y, a, L * up), a + 90, L * side);
      return dewdrop(px, py, L * s);
    })
    .join('');
  const drawing = `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${a})">${leafDrawing(L, NEAR[0])}</g>${drops}`;
  return box(w, h, piece('', 0, 0, w, h, drawing), 'mint-cut');
}

/** Leaves drifting down through a box of `w` x `h` px. */
export function fallingLeaves(w, h, seed = 5) {
  const r = seeded(seed);
  const size = Math.min(w, h);
  const n = Math.round(4 + (2.5 * Math.max(w, h)) / size);
  let out = '';
  for (let i = 0; i < n; i++)
    out += drifting(r, w, h, {
      x: w * (0.06 + ((i * 0.618) % 1) * 0.8), // (spread about)
      size: size * between(r, 0.16, 0.26),
      sway: size * between(r, 0.05, 0.11),
      flips: i % 2 === 1,
      secs: [11, 17],
    });
  return box(w, h, out, 'mint-cut');
}

// ---------------- how they're drawn ----------------

/**
 * A mint leaf growing up from (0, 0), `L` long: scalloped edges, one half in
 * the light and one in the shade, and its veins, in these colours (NEAR, FAR).
 */
function leafDrawing(L, [light, dark, vein]) {
  const TEETH = 7;
  // half the leaf's width at `t` of the way up: round near the foot, a point at the tip
  const wide = (t) => L * 0.31 * Math.sin(Math.PI * t ** 0.72) ** 0.85;
  // the edge up one side (side: -1 left, 1 right), a scallop at a time
  const edge = (side) => {
    let d = '';
    for (let i = 0; i < TEETH; i++) {
      const t1 = (i + 1) / TEETH;
      const mid = (i + 0.62) / TEETH;
      d += `Q${fx(side * wide(mid) * 1.16)} ${fx(-L * (mid - 0.03))} ${fx(side * wide(Math.min(t1, 0.999)) * 0.97)} ${fx(-L * t1)}`;
    }
    return d;
  };
  let veins = `M0 0Q${fx(L * 0.008)} ${fx(-L * 0.5)} 0 ${fx(-L * 0.9)}`;
  for (let i = 1; i < 6; i++) {
    const t = i / 6.6;
    for (const side of [-1, 1])
      veins += `M0 ${fx(-L * t)}Q${fx(side * wide(t) * 0.5)} ${fx(-L * (t + 0.02))} ${fx(side * wide(t + 0.13) * 0.8)} ${fx(-L * (t + 0.13))}`;
  }
  return (
    // (the light half goes a little way under the dark one, so nothing shows through between them)
    `<path d="M0 0${edge(-1)}L${fx(L * 0.02)} ${fx(-L * 0.93)}V${fx(-L * 0.05)}Z" style="fill:${light}"/><path d="M0 0${edge(1)}Z" style="fill:${dark}"/>` +
    `<path d="${veins}" style="stroke:${vein};stroke-width:${fx(Math.max(0.7, L * 0.014))}"/>`
  );
}

/** A dewdrop, `s` across, at (x, y): the leaf shows through it, with a bright spot. */
const dewdrop = (x, y, s) =>
  `<ellipse cx="${fx(x)}" cy="${fx(y + s * 0.1)}" rx="${fx(s * 0.52)}" ry="${fx(s * 0.56)}" style="fill:#0b5a45;fill-opacity:.22"/>` +
  `<ellipse cx="${fx(x)}" cy="${fx(y)}" rx="${fx(s * 0.5)}" ry="${fx(s * 0.54)}" style="fill:#d9fff2;fill-opacity:.62"/>` +
  `<ellipse cx="${fx(x - s * 0.15)}" cy="${fx(y - s * 0.18)}" rx="${fx(s * 0.14)}" ry="${fx(s * 0.17)}" style="fill:#fff"/>`;

/**
 * A sprig of mint growing up from (0, 0), `S` tall: a stem that bends, pairs
 * of leaves getting smaller toward the top, and a tuft at the tip. colours:
 * one of these is taken for each leaf; drops: how many dewdrops lie on it.
 */
function sprigDrawing(r, S, colours, { bend = 0.12, drops = 0 } = {}) {
  const PAIRS = 5;
  const at = (t) => [S * bend * t * t, -S * t]; // the stem, `t` of the way up
  const [tx, ty] = at(0.97);
  const stem = mix(colours[0][1], '#1c6b52', 0.35);
  let h = `<path d="M0 ${fx(S * 0.04)}Q0 ${fx(-S * 0.5)} ${fx(tx)} ${fx(ty)}" style="stroke:${stem};stroke-width:${fx(Math.max(1.5, S * 0.013))}"/>`;
  const beads = [];
  for (let i = 0; i < PAIRS; i++) {
    const t = 0.16 + (i / PAIRS) * 0.8;
    const [x, y] = at(t);
    const L = S * (0.36 - i * 0.05) * between(r, 0.92, 1.08);
    const open = 74 - i * 9; // how far out the pair opens
    for (const side of r() < 0.5 ? [-1, 1] : [1, -1]) {
      const a = side * (open + between(r, -7, 7)) + bend * 40 * t;
      h += `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(a)})">${leafDrawing(L, pick(r, colours))}</g>`;
      if (beads.length < drops && r() < 0.6)
        beads.push([...go(x, y, a + between(r, -8, 8), L * between(r, 0.4, 0.7)), L * 0.1]);
    }
  }
  const [x, y] = at(0.95);
  for (const a of [-24, 26, 2])
    h += `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${a})">${leafDrawing(S * 0.13, colours[0])}</g>`;
  return h + beads.map((b) => dewdrop(...b)).join('');
}

/** A sprig with its foot at (x, y), `S` px tall and leaning `lean` degrees, that rocks a little about its foot. */
function rocking(r, x, y, S, lean, colours, { drops, secs }) {
  // how far it reaches from its foot: left, up and right, and down
  const [side, down] = [S * 1.15, S * (Math.abs(lean) > 90 ? 1.15 : 0.45)];
  const drawing = `<g transform="rotate(${lean})">${sprigDrawing(r, S, colours, { drops, bend: lean > 0 ? 0.1 : -0.1 })}</g>`;
  return piece(
    'mint-rock',
    x - side,
    y - side,
    side * 2,
    side + down,
    drawing,
    {
      'transform-origin': `${fx(side)}px ${fx(side)}px`,
      '--turn': '1.3deg',
      '--d': `${secs}s`,
      '--delay': `${fx(-r() * 8)}s`, // (so they don't all rock together)
    },
    [-side, -side, side * 2, side + down].map(fx).join(' ')
  );
}

/**
 * A leaf falling through a box of `w` x `h` px, over and over: it starts above
 * and lands below, swaying and turning (flips: it turns over, too). secs: the
 * least and the most it takes.
 */
function drifting(r, w, h, { x, size, sway, flips, secs = [24, 38] }) {
  const [a, b] = [between(r, -70, -20), between(r, 20, 70)];
  const drawing = leafDrawing(20, pick(r, NEAR));
  const rest = r(); // how far down it is when nothing may move
  const d = between(r, ...secs);
  const delay = -r() * d;
  return piece(
    `mint-fall ${flips ? 'mint-flip' : 'mint-swing'}`,
    x,
    0,
    size,
    size,
    drawing,
    {
      opacity: 0.85,
      '--from': `${fx(Math.min(-h * 0.12, -size * 1.3))}px`,
      '--to': `${fx(Math.max(h * 1.12, h + size * 0.3))}px`,
      '--rest': fx(rest),
      '--d': `${fx(d)}s`,
      '--delay': `${fx(delay)}s`,
      '--sway': `${fx(sway)}px`,
      '--a': `${fx(a)}deg`,
      '--b': `${fx(b)}deg`,
      '--sd': `${fx(between(r, 4, 6))}s`,
      '--sdelay': `${fx(-r() * 6)}s`,
    },
    '-10 -21 20 22'
  );
}

// ---------------- small helpers ----------------

/** Random numbers (0 to 1) from a seed: the same seed always gives the same ones. */
function seeded(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** A random number from a to b. */
const between = (r, a, b) => a + r() * (b - a);
/** One of a list, at random. */
const pick = (r, list) => list[Math.floor(r() * list.length)];
/** A number cut to 2 decimals, to keep the HTML short. */
const fx = (n) => Math.round(n * 100) / 100;
/** The point `d` away from (x, y) in direction `a` (degrees, 0 is up, clockwise). */
const go = (x, y, a, d) => [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];
/** Two colours ('#rrggbb') mixed: t = 0 is all a, 1 all b. */
function mix(a, b, t) {
  const [A, B] = [a, b].map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)));
  return `#${A.map((v, i) =>
    Math.round(v + (B[i] - v) * t)
      .toString(16)
      .padStart(2, '0')
  ).join('')}`;
}

/**
 * A picture as its own element, so it can move: its top left at (x, y), `w` x
 * `h` px. vars: styles for it; units: the drawing's viewBox (else pixels, as
 * the scene's: (0, 0) is the scene's top left).
 */
function piece(cls, x, y, w, h, drawing, vars = {}, units = [x, y, w, h].map(fx).join(' ')) {
  const style = Object.entries(vars)
    .map(([k, v]) => `;${k}:${v}`)
    .join('');
  return `<div class="${cls}" style="left:${fx(x)}px;top:${fx(y)}px;width:${fx(w)}px;height:${fx(h)}px${style}"><svg viewBox="${units}">${drawing}</svg></div>`;
}

/**
 * Many small things as one moving piece, about (cx, cy). bits: [x, y, size, paint]
 * each, measured from there; paint is a CSS image. It's drawn at half its size and
 * grown by its animation (--s), which takes a quarter of the memory; the things
 * are small and soft, so it doesn't show.
 */
function cluster(cls, cx, cy, bits, vars) {
  const k = 0.5;
  const x0 = Math.min(...bits.map(([x, , s]) => x - s / 2));
  const y0 = Math.min(...bits.map(([, y, s]) => y - s / 2));
  const x1 = Math.max(...bits.map(([x, , s]) => x + s / 2));
  const y1 = Math.max(...bits.map(([, y, s]) => y + s / 2));
  const sheet = bits
    .map(
      ([x, y, s, paint]) =>
        `${paint} ${fx((x - s / 2 - x0) * k)}px ${fx((y - s / 2 - y0) * k)}px / ${fx(s * k)}px ${fx(s * k)}px no-repeat`
    )
    .join(',');
  const style = Object.entries(vars)
    .map(([name, v]) => `;${name}:${v}`)
    .join('');
  // (the things are on a sheet inside the piece that moves: the browser looks
  // at a moving piece's own style every frame, and theirs is long)
  return `<div class="${cls}" style="left:${fx(cx + x0 * k)}px;top:${fx(cy + y0 * k)}px;width:${fx((x1 - x0) * k)}px;height:${fx((y1 - y0) * k)}px;transform-origin:${fx(-x0 * k)}px ${fx(-y0 * k)}px;--s:${1 / k}${style}"><i style="background:${sheet}"></i></div>`;
}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  `<div class="mint ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`;

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#fdfaf0, #eaf7f1 55%, #d9efe5)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'sprig', name: { en: 'Mint sprig', es: 'Rama de menta' }, draw: (s) => sprig(s) },
  { id: 'leaf', name: { en: 'Mint leaf', es: 'Hoja de menta' }, draw: (s) => leaf(s) },
  {
    id: 'falling-leaves',
    name: { en: 'Falling leaves', es: 'Hojas que caen' },
    fills: true,
    wide: true,
    draw: (w, h) => fallingLeaves(w, h),
  },
  {
    id: 'leaning-sprig',
    name: { en: 'Leaning sprig', es: 'Rama inclinada' },
    draw: (s) => sprig(s, { lean: 22, seed: 8, drops: 3 }),
  },
  {
    id: 'pale-sprig',
    name: { en: 'Pale sprig', es: 'Rama pálida' },
    draw: (s) => sprig(s, { pale: true, seed: 12, drops: 0 }),
  },
  {
    id: 'dew',
    name: { en: 'Dewdrops', es: 'Gotas de rocío' },
    fills: true,
    wide: true,
    draw: (w, h) => dewyLeaf(w, h),
  },
];
