/*! Blueprint, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// An engineer's sheet: a rocket cut open with a cat at its window, gears that
// turn each other, compasses drawing a circle, a flying machine that beats its
// wings, a bulb that glows now and then. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and blueprint.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="blueprint.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, plan } from './blueprint.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = plan(200, 'gears'); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, plan, cutaway, rocket, sheet, smoke, stamp.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(63), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="blueprint blueprint-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Blueprint: an engineer's sheet. A rocket cut open, with a cat at its window,
 * numbered parts and measurements; and round it, gears that turn each other,
 * compasses drawing a circle, a flying machine, a bulb and more.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  // (in an upright window that's nearly square, the drawings are smaller, for room between them)
  const q = wide ? M : Math.min(M, H * 0.68);
  // [drawing, x (as for along), y (a part of the window's height), how big (a part of q)]
  const places = wide
    ? H < 500
      ? [
          ['gears', 0.1, 0.32, 0.4],
          ['compasses', 0.31, 0.72, 0.36],
          ['planet', 0.9, 0.25, 0.32],
          ['star', 0.68, 0.84, 0.28],
          ['bulb', 0.68, 0.24, 0.26],
        ]
      : [
          ['gears', 0.115, 0.23, 0.34],
          ['flyer', 0.285, 0.13, 0.3],
          ['compasses', 0.1, 0.62, 0.3],
          ['bulb', 0.245, 0.42, 0.2],
          ['block', 0.265, 0.74, 0.25],
          ['star', 0.66, 0.14, 0.2],
          ['planet', 0.645, 0.84, 0.26],
        ]
    : [
        ['gears', 0.17, 0.165, 0.32],
        ['planet', 0.85, 0.15, 0.3],
        ['bulb', 0.13, 0.47, 0.22],
        ['star', 0.875, 0.46, 0.22],
        ['compasses', 0.15, 0.655, 0.28],
        ['block', 0.87, 0.65, 0.24],
        ['flyer', 0.155, 0.855, 0.25],
      ];
  let art = '';
  let live = '';
  for (const [name, x, y, size] of places) {
    const [still, moves] = drafted(name, along(x, W, H), H * y, q * size);
    art += still;
    live += moves;
  }
  const [rx, ry, k] = rocketSpot(W, H, wide);
  layout.blueprint = { W, H, M, wide, rocket: [rx, ry, k] };
  // (the pilot blinks now and then: it's the eyes that move)
  const eyes = `<path d="M-6-4.500v5M6-4.500v5" style="${LINE};stroke-width:2.600"/>`;
  return (
    draftingSheet(r, W, H, M, wide) +
    screen(`<g style="opacity:.55">${art}${put(rocketPlan(), rx, ry, k)}</g>`) +
    live +
    sprite(
      'blueprint-draw blueprint-blink',
      rx + 88 * k,
      ry + 164 * k,
      24 * k,
      18 * k,
      '-10.400 -11.300 20.800 15.600',
      eyes
    )
  );
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The drawing comes
 * to life: the rocket stands there built and painted, its pilot waving, lights
 * its engine and climbs off the sheet in a cloud of smoke, and the drawing is
 * stamped.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.blueprint-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 6);
  const layer = document.createElement('div');
  layer.className = 'blueprint-win';
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
  layer.innerHTML = own(
    drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight),
    scene.dataset.n
  );
  scene.append(layer);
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

/**
 * Win: the drawing comes to life. The rocket stands there built and painted, its
 * pilot waving; it lights its engine, climbs off the sheet in a cloud of smoke,
 * and the drawing is stamped as done.
 */
function drawWin(r, W, H) {
  const { M, wide, rocket } = layout.blueprint;
  const [rx, ry, k] = rocket;
  const [cx, foot] = [rx + 100 * k, ry + 486 * k];
  // the smoke: clouds that roll out along the ground to both sides
  let h = '';
  for (let i = 0; i < 10; i++) {
    const s = M * between(r, 0.2, 0.32);
    const side = i % 2 ? 1 : -1;
    h += sprite('blueprint-smoke', cx - s / 2, foot + 34 * k - s / 2, s, s, '-52 -48 104 96', ROCKET_SMOKE, {
      '--dx': `${fx(side * M * between(r, 0.08, 0.52))}px`,
      '--dy': `${fx(M * between(r, -0.13, 0.05))}px`,
      '--t': `${fx(0.625 + (i % 5) * 0.125)}s`,
    });
  }
  // the rocket with its fire, and the pilot's paw: they go up together
  /** A part of it: the box it's in, in the drawing's own units. */
  const part = (cls, [x, y, w, tall], inner, vars) =>
    sprite(cls, x * k, (y + 24) * k, w * k, tall * k, `${x} ${y} ${w} ${tall}`, inner, vars);
  h += el(
    'blueprint-launch',
    {
      left: `${fx(rx)}px`,
      top: `${fx(ry - 24 * k)}px`,
      width: `${fx(200 * k)}px`,
      height: `${fx(524 * k)}px`,
      '--up': `${fx(-(ry + 640 * k))}px`,
    },
    part('blueprint-fire', [66, 484, 68, 134], `<g transform="translate(100 484)">${ROCKET_FIRE}</g>`, {}) +
      part('blueprint-shape', [0, -24, 200, 524], builtRocket(), {}) +
      part('blueprint-wave-paw', [108, 160, 24, 30], `<g transform="translate(120 182)">${PAW}</g>`, {})
  );
  // stars where it goes off the top
  for (let i = 0; i < 9; i++) {
    const s = M * between(r, 0.05, 0.09);
    const a = 100 + i * 20 + between(r, -6, 6);
    const [dx, dy] = go(0, 0, a, M * between(r, 0.16, 0.42));
    h += sprite(
      'blueprint-burst',
      cx - s / 2,
      H * 0.02 - s / 2,
      s,
      s,
      '-12 -12 24 24',
      `<path d="M0-11L3.200-3.800L11-3.200L5-.200L6.800 9L0 4.500L-6.800 9L-5-.200L-11-3.200L-3.200-3.800Z" style="fill:${i % 3 ? PENCIL : '#f4f8ff'}"/>`,
      {
        '--dx': `${fx(dx)}px`,
        '--dy': `${fx(dy)}px`,
        '--turn': deg(between(r, -160, 160)),
        '--t': `${fx(2.25 + (i % 3) * 0.125)}s`,
      }
    );
  }
  // the stamp: a tick in a circle
  const q = M * (wide ? 0.2 : 0.25);
  const [sx, sy] = wide ? [along(0.12, W, H), H * 0.865] : [W * 0.82, H * 0.86]; // (clear of the card that says the level's done: on the title block, or beside the rocket)
  h += sprite(
    'blueprint-stamp',
    sx - q / 2,
    sy - q / 2,
    q,
    q,
    '-50 -50 100 100',
    `<path d="${ring(0, 0, 45)}${ring(0, 0, 36)}" style="fill:none;stroke:${PENCIL};stroke-width:4"/><path d="M-18 1L-5 15L20-15" style="fill:none;stroke:${PENCIL};stroke-width:9;stroke-linecap:round;stroke-linejoin:round"/>`,
    {}
  );
  return h;
}

// ---------------- one thing at a time ----------------

/** One of the smaller drawings, `size` px across. name: 'gears', 'compasses', 'bulb', 'star', 'block', 'flyer' or 'planet'. */
export function plan(size, name = 'gears') {
  const [still, moves] = drafted(name, size / 2, size / 2, size * 0.96);
  return box(size, size, screen(still) + moves, 'blueprint-solid');
}

/** The drawing of the rocket cut open, its pilot blinking, as big as fits in a box of `w` x `h` px. */
export function cutaway(w, h) {
  const k = Math.min((h * (h > w * 1.2 ? 0.84 : 0.97)) / 575, (w * 0.92) / 230);
  const [x, y] = [w / 2 - 88 * k, h / 2 - 262 * k];
  return box(
    w,
    h,
    screen(put(rocketPlan(), x, y, k)) +
      sprite(
        'blueprint-draw blueprint-blink',
        x + 88 * k,
        y + 164 * k,
        24 * k,
        18 * k,
        '-10.400 -11.300 20.800 15.600',
        `<path d="M-6-4.500v5M6-4.500v5" style="${LINE};stroke-width:2.600"/>`
      ),
    'blueprint-solid'
  );
}

/** The rocket built and flying, its pilot waving, as big as fits in a box of `w` x `h` px. */
export function rocket(w, h) {
  const k = Math.min((h * (h > w * 1.2 ? 0.82 : 0.97)) / 660, (w * 0.8) / 200);
  /** A part of it, in the box it's in in its drawing's own units. */
  const part = (cls, [x, y, wide, tall], inner) =>
    sprite(cls, x * k, (y + 24) * k, wide * k, tall * k, `${x} ${y} ${wide} ${tall}`, inner);
  return box(
    w,
    h,
    el(
      'blueprint-hover',
      {
        left: `${fx(w / 2 - 100 * k)}px`,
        top: `${fx(h / 2 - 322 * k)}px`,
        width: `${fx(200 * k)}px`,
        height: `${fx(524 * k)}px`,
      },
      part('blueprint-flame', [66, 484, 68, 134], `<g transform="translate(100 484)">${ROCKET_FIRE}</g>`) +
        part('blueprint-shape', [0, -24, 200, 524], builtRocket()) +
        part('blueprint-wave-paw', [108, 160, 24, 30], `<g transform="translate(120 182)">${PAW}</g>`)
    )
  );
}

/** The empty sheet: its grid, scales and title block, filling a box of `w` x `h` px. */
export const sheet = (w, h) =>
  box(
    w,
    h,
    el('blueprint-glow', { background: '#173f8a' }) +
      draftingSheet(seeded(6), w, h, Math.min(w, h) * 1.6, w > h),
    'blueprint-cut'
  );

/** Clouds of smoke rolling out, filling a box of `w` x `h` px. */
export function smoke(w, h) {
  const r = seeded(12);
  const M = Math.min(w, h * 1.5);
  let out = '';
  for (let i = 0; i < 12; i++) {
    const s = M * between(r, 0.34, 0.5);
    const side = i % 2 ? 1 : -1;
    out += sprite('blueprint-smoke', w / 2 - s / 2, h * 0.86 - s / 2, s, s, '-52 -48 104 96', ROCKET_SMOKE, {
      '--dx': `${fx(side * w * between(r, 0.1, 0.5))}px`,
      '--dy': `${fx(-h * between(r, 0, 0.42))}px`,
      '--t': `${fx(-i * 0.4)}s`,
    });
  }
  return box(
    w,
    h,
    el('blueprint-glow', { background: '#173f8a' }) + `<div class="blueprint-always">${out}</div>`,
    'blueprint-cut'
  );
}

/** The stamp of a drawing that's done, `size` px across. */
export const stamp = (size) =>
  box(
    size,
    size,
    `<svg viewBox="-54 -54 108 108" style="width:100%;height:100%"><g transform="rotate(-14)"><path d="${ring(0, 0, 45)}${ring(0, 0, 36)}" style="fill:none;stroke:${PENCIL};stroke-width:4"/><path d="M-18 1L-5 15L20-15" style="fill:none;stroke:${PENCIL};stroke-width:9;stroke-linecap:round;stroke-linejoin:round"/></g></svg>`
  );

/** The rocket's own win: it's off, and another one comes. */
function blastOff(scene) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  scene
    .querySelector('.blueprint-hover')
    ?.animate(
      [
        { transform: 'none' },
        { transform: 'translateY(5%)', offset: 0.18, easing: 'cubic-bezier(.55,0,.9,.55)' },
        { transform: 'translateY(-190%)', offset: 0.55 },
        { transform: 'translateY(170%)', offset: 0.551, easing: 'cubic-bezier(.1,.6,.3,1)' },
        { transform: 'none' },
      ],
      3400
    );
}
/** The stamp's own win: it comes down again. */
function stampIt(scene) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  scene.querySelector('svg')?.animate(
    [
      { transform: 'scale(2.4)', opacity: 0 },
      { transform: 'scale(.94)', opacity: 1, offset: 0.7 },
      { transform: 'none', opacity: 1 },
    ],
    { duration: 420, easing: 'ease-in' }
  );
}

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

/** Words that can't be read, as print looks from too far away: a line of them w px long from (x, y), `size` px high. */
function smallPrint(r, x, y, w, size) {
  let d = '';
  for (let at = 0; at < w - size;) {
    const long = Math.min(w - at, size * between(r, 0.9, 4.6));
    d += `M${fx(x + at)} ${fx(y)}h${fx(long)}`;
    at += long + size * 0.75;
  }
  return d;
}

const LINE = 'fill:none;stroke:#f4f8ff;stroke-linecap:round;stroke-linejoin:round';

// a drawing's line weights: outline, fine detail, centre line (dash-dot), dimension line
const OUT = `${LINE};stroke-width:1.5`;

const FINE = `${LINE};stroke-width:.8`;

const CENTRE = `${LINE};stroke-width:.6;stroke-dasharray:7 2 1.5 2;stroke-opacity:.8`;

const DIM = `${LINE};stroke-width:.6;stroke-opacity:.85`;

const PENCIL = '#ffd84a';

/** A dimension line from (x0,y0) to (x1,y1), vertical or horizontal: end ticks and arrowheads. */
function dimension(x0, y0, x1, y1) {
  const v = x0 === x1;
  const t = 3; // half a tick; an arrowhead's size
  /** The short stroke across the line's end at (x, y). */
  const tick = (x, y) => (v ? `M${x - t} ${y}h${t * 2}` : `M${x} ${y - t}v${t * 2}`);
  /** An arrowhead whose point is at (x, y), opening towards the middle of the line (s: 1 at the start, -1 at the end). */
  const head = (x, y, s) =>
    v
      ? `M${x - 1.6} ${y + s * t}L${x} ${y}L${x + 1.6} ${y + s * t}`
      : `M${x + s * t} ${y - 1.6}L${x} ${y}L${x + s * t} ${y + 1.6}`;
  return `<path d="M${x0} ${y0}L${x1} ${y1}${tick(x0, y0)}${tick(x1, y1)}${head(x0, y0, 1)}${head(x1, y1, -1)}" style="${DIM}"/>`;
}

// The numbers 1 to 5 as strokes, about (0, 0) and 8 high.
const DIGITS = [
  'M-1.500-3L.500-4V4',
  'M-2.500-2.500Q-2-4 0-4Q2.500-4 2.500-2Q2.500-.500-2.500 4H2.500',
  'M-2.500-3.500Q2.500-5.500 2.500-2Q2.500 0 0 0Q2.500 0 2.500 2Q2.500 5-2.500 3.500',
  'M1.500 4V-4L-3 1.500H3',
  'M2.500-4H-2V-.500Q2.500-1.500 2.500 1.700Q2.500 4.800-2.500 3.500',
];

/** A numbered mark: its line starts at the part, (x, y), and its circle is at (x1, y). */
const marked = (n, x, y, x1) =>
  `<path d="M${x} ${y}H${x1 - 8}M${x + 2.5} ${y}a2.500 2.500 0 1 0-5 0a2.500 2.500 0 1 0 5 0" style="${DIM}"/><path d="${ring(x1, y, 8)}" style="${FINE}"/><g transform="translate(${x1} ${y}) scale(.95)"><path d="${DIGITS[n - 1]}" style="${LINE};stroke-width:1.200"/></g>`;

/** A cat's head seen from the front, about (0, 0) and 27 wide: its outline, as a path. */
const CAT_HEAD = 'M-13-2Q-14-13-11-16Q-7-15-5-11Q0-13 5-11Q7-15 11-16Q14-13 13-2Q12 9 0 9Q-12 9-13-2Z';

/** The rocket cut open, as a drawing, 200 wide and 536 high: its tip is at (100, 10), its engine's end at 486. The pilot is at (100, 176). */
function rocketPlan() {
  let hatching = '';
  for (let y = 142; y < 426; y += 8) hatching += `M62 ${y}l6-5M132 ${y}l6-5`;
  let crates = '';
  // (what's on the crates: single letters)
  for (const [x, y, letter] of [
    [73, 278, 'M-3-4V4H3'],
    [91, 278, 'M-4-4H4M0-4V4'],
    [109, 278, 'M3-3.500Q-3-5.500-3-2Q-3 0 0 0Q3 .500 3 2.500Q3 5-3.500 3.500'],
    [82, 260, 'M3-4H-3V4H3M-3 0H2'],
    [100, 260, 'M-3 4V-4H0Q3-4 3-1.700Q3 .500 0 .500H-3M0 .500L3 4'],
  ])
    crates += `M${x} ${y}h18v18h-18Z${letter
      .replace(/M(-?[\d.]+)([ -][\d.-]+)/g, (_, a, b) => `M${fx(+a + x + 9)} ${fx(+b + y + 9)}`)
      .replace(/([VHLQ])([^MVHLQ]+)/g, (_, cmd, nums) => {
        const n = nums.match(/-?\d*\.?\d+/g).map(Number);
        if (cmd === 'V') return `V${fx(n[0] + y + 9)}`;
        if (cmd === 'H') return `H${fx(n[0] + x + 9)}`;
        return cmd + n.map((v, i) => fx(v + (i % 2 ? y : x) + 9)).join(' ');
      })}`;
  const fin = 'M62 336L16 450V496L62 446M58 358L23 453V480L58 441';
  return (
    `<path d="M100-24V536" style="${CENTRE}"/>` +
    // the hull and its walls, the floors, the spike on its tip
    `<path d="M100 10C122 40 138 84 138 130V430H62V130C62 84 78 40 100 10ZM100 10V-10" style="${OUT}"/><path d="${ring(100, -13, 3)}M100 27C117 52 132 90 132 130V424H68V130C68 90 83 52 100 27Z" style="${FINE}"/><path d="${hatching}" style="${DIM};stroke-opacity:.5"/><path d="M62 130H138M62 214H138M62 300H138M62 392H138" style="${OUT}"/><path d="M68 134H132M68 218H132M68 304H132M68 396H132" style="${DIM}"/>` +
    // the instruments in its nose
    `<path d="${ring(100, 92, 15)}${oval(100, 92, 15, 5)}${oval(100, 92, 5, 15)}M100 107V130M90 130L100 118L110 130" style="${FINE}"/>` +
    // the cabin: a round window with the pilot in it, and lockers
    `<path d="${ring(100, 172, 30)}" style="${OUT}"/><path d="${ring(100, 172, 24.5)}M70 138h9v9h-9ZM121 138h9v9h-9ZM70 200h9v9h-9ZM121 200h9v9h-9Z" style="${FINE}"/><path d="${Array.from({ length: 8 }, (_, i) => ring(...go(100, 172, i * 45 + 22, 27.2), 1.1)).join('')}" style="fill:#f4f8ff"/>` +
    `<g transform="translate(100 177) scale(1.150)"><path d="${CAT_HEAD}" style="${OUT}"/><path d="M-9 3L-17 1M-9 5L-16 7M9 3L17 1M9 5L16 7M-2 2H2L0 4ZM0 4Q-2 7-4.500 5.500M0 4Q2 7 4.500 5.500" style="${FINE}"/></g>` +
    // the hold: crates of letters under a net
    `<path d="${crates}" style="${FINE}"/><path d="M70 296L78 256M130 296L122 256M78 256H122" style="${DIM}"/>` +
    // two tanks, the pump, the engine and its bell
    `<path d="M84 308Q96 308 96 320V372Q96 384 84 384Q72 384 72 372V320Q72 308 84 308ZM116 308Q128 308 128 320V372Q128 384 116 384Q104 384 104 372V320Q104 308 116 308Z" style="${OUT}"/><path d="M72 332q4-3 8 0t8 0t8 0M104 346q4-3 8 0t8 0t8 0M76 342h10M78 352h14M76 362h8M108 356h12M112 366h8M84 384V400H92M116 384V400H108M100 418V430" style="${FINE}"/><path d="${ring(100, 408, 9)}M94 408H106M100 402V414" style="${FINE}"/>` +
    `<path d="M82 430L66 486H134L118 430" style="${OUT}"/><path d="M78 446H122M73 462H127M69 476H131" style="${FINE}"/><path d="M74 494Q100 552 126 494" style="${FINE};stroke-dasharray:3.500 3.500"/>` +
    // its fins, how big it is, and its parts numbered
    `<path d="${fin}" style="${OUT}"/><path d="${fin}" transform="matrix(-1 0 0 1 200 0)" style="${OUT}"/>` +
    dimension(-12, 10, -12, 486) +
    dimension(16, 520, 184, 520) +
    `<path d="M94 10H-17M60 486H-17M16 500V525M184 500V525" style="${DIM};stroke-opacity:.45"/>` +
    marked(1, 115, 92, 178) +
    marked(2, 130, 160, 178) +
    marked(3, 118, 266, 178) +
    marked(4, 122, 330, 178) +
    marked(5, 110, 408, 178)
  );
}

/** The outline of a gear about (0, 0): its teeth go by the size of the circle it rolls on (q, the pitch circle). */
function toothed(teeth, q) {
  let d = '';
  const step = 360 / teeth;
  for (let i = 0; i < teeth; i++) {
    /** A corner of this tooth: k out from the middle, t of a tooth round from its own. */
    const p = (k, t) =>
      go(0, 0, 90 + (i + t) * step, k)
        .map(fx)
        .join(' ');
    d += `${i ? 'L' : 'M'}${p(q - 2.8, -0.31)}L${p(q + 2.4, -0.15)}L${p(q + 2.4, 0.15)}L${p(q - 2.8, 0.31)}`;
  }
  return `${d}Z`;
}

/** A gear about (0, 0), turned by `turn` degrees, with holes in it. */
function gearWheel(teeth, q, turn) {
  let holes = '';
  for (let i = 0; i < 5; i++) holes += ring(...go(0, 0, i * 72, q * 0.56), q * 0.19);
  return `<g transform="rotate(${fx(turn)})"><path d="${toothed(teeth, q)}" style="${OUT}"/><path d="${ring(0, 0, q * 0.84)}${q > 20 ? holes : ''}" style="${FINE}"/><path d="${ring(0, 0, q * 0.24)}" style="${OUT}"/><path d="M0 ${fx(-q * 0.24)}V${fx(-q * 0.12)}" style="${OUT}"/></g>`;
}

/**
 * The smaller drawings on the sheet. Each is w x h in units of its own: still is
 * what doesn't move, and moving is a list of what does: [class, [x, y, w, h]
 * (the part of the drawing it's in), its drawing, its variables].
 */
const PLANS = {
  // three gears that turn each other
  gears: () => {
    const T = 2.4; // (the size of a tooth: a gear's circle is this times its teeth)
    const a = { x: 44, y: 66, n: 14, turn: 0 };
    /** A gear with n teeth that meets gear a in direction `way` (degrees, 0 is right, clockwise), its teeth between a's. */
    const beside = (way, n) => {
      const far = (a.n + n) * T;
      const [x, y] = go(a.x, a.y, 90 + way, far);
      const at = ((way - a.turn) * a.n) / 360; // (where the point they meet at falls among a's teeth)
      return { x, y, n, turn: way + 180 - ((0.5 - at) * 360) / n };
    };
    const all = [a, beside(-38, 8), beside(41, 10)];
    let marks = '';
    for (const { x, y, n } of all)
      marks += `M${fx(x - n * T - 7)} ${fx(y)}h${fx(n * T * 2 + 14)}M${fx(x)} ${fx(y - n * T - 7)}v${fx(n * T * 2 + 14)}`;
    return {
      w: 122,
      h: 134,
      still: `<path d="${marks}" style="${CENTRE}"/>`,
      moving: all.map(({ x, y, n, turn }, i) => {
        const q = n * T + 4;
        return [
          i ? 'blueprint-spin-rev' : 'blueprint-spin',
          [x - q, y - q, q * 2, q * 2],
          `<g transform="translate(${fx(x)} ${fx(y)})">${gearWheel(n, n * T, turn)}</g>`,
          { '--d': `${fx((n / 14) * 42)}s` },
        ];
      }),
    };
  },
  // a pair of compasses drawing a circle
  compasses: () => ({
    w: 116,
    h: 116,
    still: `<path d="${ring(58, 58, 36)}" style="${FINE};stroke-dasharray:3 3"/><path d="M12 58H104M58 12V104" style="${CENTRE}"/><path d="M58 94A36 36 0 0 1 26.800 40" style="${LINE};stroke-width:1.600;stroke:${PENCIL}"/>`,
    moving: [
      [
        'blueprint-round',
        [0, 0, 116, 116],
        `<path d="M76 12L58 58M76 12L94 54" style="${OUT}"/><path d="M94 54V58" style="${LINE};stroke-width:2.600;stroke:${PENCIL}"/><path d="${ring(76, 10, 4.5)}M76 5.500V1M66.500 36H85.500" style="${OUT}"/><path d="${ring(58, 58, 1.6)}" style="fill:#f4f8ff"/>`,
        { '--d': '48s' },
      ],
    ],
  }),
  // a light bulb, glowing a little
  bulb: () => ({
    w: 104,
    h: 104,
    still:
      `<path d="M41 64C31 56 26 46 26 38A26 26 0 0 1 78 38C78 46 73 56 63 64Z" style="${OUT}"/><path d="M42 64H62V71H42ZM44 71H60V77H44ZM48 77Q52 82 56 77" style="${OUT}"/><path d="M43 67.500H61M45 74H59M46 64V50L49 42 52 50 55 42 58 50V64" style="${FINE}"/>` +
      `<path d="M52 4V90M18 38H86" style="${CENTRE}"/>${dimension(26, 96, 78, 96)}<path d="M26 42V99M78 42V99" style="${DIM};stroke-opacity:.45"/>`,
    moving: [
      [
        'blueprint-glowing',
        [14, 0, 76, 76],
        `<circle cx="52" cy="38" r="24.500" style="fill:${PENCIL};fill-opacity:.32"/><path d="M46 64V50L49 42 52 50 55 42 58 50V64" style="${LINE};stroke:${PENCIL};stroke-width:1.500"/><path d="${[-80, -48, -16, 16, 48, 80].map((a) => `M${go(52, 38, a, 30).map(fx).join(' ')}L${go(52, 38, a, 36).map(fx).join(' ')}`).join('')}" style="${LINE};stroke:${PENCIL};stroke-width:1.400"/>`,
        {},
      ],
    ],
  }),
  // a five-pointed star set out on its two circles
  star: () => {
    const pts = Array.from({ length: 10 }, (_, i) =>
      go(52, 52, i * 36, i % 2 ? 16 : 40)
        .map(fx)
        .join(' ')
    );
    let spokes = '';
    for (let i = 0; i < 5; i++)
      spokes += `M52 52L${go(52, 52, i * 72, 47)
        .map(fx)
        .join(' ')}`;
    return {
      w: 104,
      h: 104,
      still:
        `<path d="${ring(52, 52, 40)}${ring(52, 52, 16)}" style="${FINE};stroke-dasharray:3 3"/><path d="${spokes}" style="${CENTRE}"/>` +
        `<path d="M${pts.join('L')}Z" style="${OUT}"/><path d="M52 52L${go(52, 52, 107, 40).map(fx).join(' ')}" style="${DIM}"/><path d="M52 30A22 22 0 0 1 72.900 45.200" style="${LINE};stroke-width:1.200;stroke:${PENCIL}"/>`,
      moving: [],
    };
  },
  // a block with letters on it, seen from a corner
  block: () => ({
    w: 112,
    h: 116,
    still:
      `<path d="M56 12L94 34V78L56 100L18 78V34Z M18 34L56 56L94 34M56 56V100" style="${OUT}"/>` +
      // (a letter on each side, as it looks from there)
      `<g transform="matrix(.866 .5 0 1 37 67)"><path d="M-8-11V11H8" style="${LINE};stroke-width:3"/></g><g transform="matrix(.866 -.5 0 1 75 67)"><path d="M9-11H-7V11H9M-7 0H5" style="${LINE};stroke-width:3"/></g><g transform="matrix(.866 .5 -.866 .5 56 34)"><path d="M-9-10H9M0-10V11" style="${LINE};stroke-width:3"/></g>` +
      `<path d="M56 4V108M10 29.500L102 82.500M102 29.500L10 82.500" style="${CENTRE}"/><path d="M12 38V82M9 38H15M9 82H15M98 82L62 103M100 85L96 79M64 106L60 100" style="${DIM}"/>`,
    moving: [],
  }),
  // a flying machine that beats its wings
  flyer: () => {
    const wing =
      'M74 46Q40 14 4 20Q13 30 11 44Q24 37 32 50Q44 41 53 56Q62 47 74 54ZM74 46L11 44M74 47L32 50M74 49L53 56';
    return {
      w: 164,
      h: 104,
      still:
        `<path d="M66 54H98L92 74Q82 82 72 74Z" style="${OUT}"/><path d="M68 60H96M70 66H94M72 78L64 98H100L92 78M71 82H93M68 90H96M82 80V98" style="${FINE}"/><path d="M82 4V102" style="${CENTRE}"/>` +
        // (its pilot's a cat, too)
        `<g transform="translate(82 44) scale(.74)"><path d="${CAT_HEAD}" style="${OUT}"/><path d="M-6-3v2.500M6-3v2.500M-2 2H2M-9 3L-16 1M9 3L16 1M-13-5H13" style="${FINE}"/></g>`,
      moving: [
        [
          'blueprint-flap',
          [2, 12, 76, 48],
          `<path d="${wing}" style="${OUT}"/>`,
          { '--turn': '9deg', 'transform-origin': '94% 76%' },
        ],
        [
          'blueprint-flap',
          [86, 12, 76, 48],
          `<g transform="matrix(-1 0 0 1 164 0)"><path d="${wing}" style="${OUT}"/></g>`,
          { '--turn': '-9deg', 'transform-origin': '6% 76%' },
        ],
      ],
    };
  },
  // a planet, and a moon that goes round it
  planet: () => ({
    w: 120,
    h: 120,
    still:
      `<path d="${ring(60, 60, 44)}" style="${FINE};stroke-dasharray:3 3"/><path d="M8 60H112M60 8V112" style="${CENTRE}"/><path d="${ring(60, 60, 21)}" style="${OUT}"/>` +
      `<path d="M39.500 55Q60 63 80.500 55M41.500 69.500Q60 77 78.500 69.500M44 46.500Q60 53 76 46.500" style="${FINE}"/><path d="M40 66Q22 76 28 80Q42 86 72 70Q100 54 92 46Q88 42 79 51" style="${OUT}"/>`,
    moving: [
      [
        'blueprint-round',
        [8, 8, 104, 104],
        `<path d="${ring(60, 16, 6.5)}" style="fill:#173f8a;stroke:#f4f8ff;stroke-width:1.500"/><path d="${ring(58, 14.5, 1.6)}${ring(62.5, 18, 1.1)}" style="${FINE}"/>`,
        { '--d': '36s' },
      ],
    ],
  }),
};

/** One of PLANS with its middle at (x, y), `size` px across the longer way: [what's still (SVG), what moves (elements)]. */
function drafted(name, x, y, size) {
  const { w, h, still, moving } = PLANS[name]();
  const k = size / Math.max(w, h);
  const [x0, y0] = [x - (w * k) / 2, y - (h * k) / 2];
  return [
    put(still, x0, y0, k),
    moving
      .map(([cls, [bx, by, bw, bh], inner, vars]) =>
        sprite(
          `blueprint-draw ${cls}`,
          x0 + bx * k,
          y0 + by * k,
          bw * k,
          bh * k,
          `${fx(bx)} ${fx(by)} ${fx(bw)} ${fx(bh)}`,
          inner,
          vars
        )
      )
      .join(''),
  ];
}

/**
 * A place across the sheet, from 0 (left) to 1 (right), in px. On a big window
 * on its side the drawings keep to the two ends, as far apart from each other
 * as they'd be in one 1.6 times as wide as it's high.
 */
const along = (x, W, H) => (W < H * 1.15 || H < 500 ? W * x : x < 0.5 ? H * 1.6 * x : W - H * 1.6 * (1 - x));

/** How high the title block is, along the bottom of an upright sheet. */
const titleHeight = (H) => Math.max(26, H * 0.034);

/** Where the rocket stands: [the left of its drawing, its top, how much bigger than its drawing]. */
function rocketSpot(W, H, wide) {
  // on a phone held upright, the pilot's window comes between the crossword and
  // the wheel, and the fins below the menu's buttons
  if (!wide) {
    // (and all of it is above the title block)
    const room = H * 0.44 - titleHeight(H) - Math.max(7, Math.min(W, H) * 0.02) - 6;
    const k = Math.min((H * 0.365) / 314, room / 354);
    return [W / 2 - 100 * k, H * 0.56 - 172 * k, k];
  }
  const k = (H * 0.83) / 486;
  return [along(H < 500 ? 0.5 : 0.84, W, H) - 100 * k, H * 0.07, k];
}

/** The paper: a fine grid with every fifth line heavier, a border with a scale along two sides, and a title block. */
function draftingSheet(r, W, H, M, wide) {
  const g = 20;
  const b = Math.max(7, Math.round(M * 0.02));
  let scale = '';
  for (let i = 1; i * 10 < H - b * 2; i++)
    scale += `M${b} ${b + i * 10}h${i % 10 === 0 ? 11 : i % 5 === 0 ? 8 : 4.5}`;
  for (let i = 1; i * 10 < W - b * 2; i++)
    scale += `M${b + i * 10} ${b}v${i % 10 === 0 ? 11 : i % 5 === 0 ? 8 : 4.5}`;
  // the title block: along the bottom on a phone held upright, or in the corner
  const [tw, th] = wide ? [Math.min(W * 0.3, M * 0.46), M * 0.1] : [W - 2 * b, titleHeight(H)];
  const [tx, ty] = [b, H - b - th];
  const cut = [0.16, 0.56, 0.8].map((t) => fx(tx + tw * t));
  const s = Math.min(th * 0.0125, tw * 0.0019); // (the game's own sign in it: three letters joined by a swipe)
  const lettering =
    smallPrint(r, +cut[0] + 8, ty + th * 0.36, tw * 0.34, 2.6) +
    smallPrint(r, +cut[0] + 8, ty + th * 0.68, tw * 0.26, 2.6) +
    smallPrint(r, +cut[1] + 8, ty + th * 0.5, tw * 0.17, 2.6) +
    smallPrint(r, +cut[2] + 8, ty + th * 0.5, tw * 0.13, 2.6);
  return (
    defs(
      `<pattern id="blueprint-grid" width="${g}" height="${g}" patternUnits="userSpaceOnUse"><path d="M${g} 0H0V${g}" style="fill:none;stroke:#f4f8ff;stroke-opacity:.07;stroke-width:1"/></pattern>` +
        `<pattern id="blueprint-squares" width="${g * 5}" height="${g * 5}" patternUnits="userSpaceOnUse"><path d="M${g * 5} 0H0V${g * 5}" style="fill:none;stroke:#f4f8ff;stroke-opacity:.13;stroke-width:1"/></pattern>`
    ) +
    screen(
      `<path d="M0 0H${W}V${H}H0Z" style="fill:url(#blueprint-grid)"/><path d="M0 0H${W}V${H}H0Z" style="fill:url(#blueprint-squares)"/>` +
        `<path d="M${b} ${b}H${W - b}V${H - b}H${b}Z" style="fill:none;stroke:#f4f8ff;stroke-opacity:.4;stroke-width:1.5"/><path d="${scale}" style="fill:none;stroke:#f4f8ff;stroke-opacity:.35;stroke-width:1"/>` +
        `<path d="M${fx(tx)} ${fx(ty)}h${fx(tw)}v${fx(th)}h${fx(-tw)}Z" style="fill:#173f8a;fill-opacity:.75;stroke:#f4f8ff;stroke-opacity:.45;stroke-width:1.2"/><path d="${cut.map((x) => `M${x} ${fx(ty)}v${fx(th)}`).join('')}" style="fill:none;stroke:#f4f8ff;stroke-opacity:.35;stroke-width:1"/><path d="${lettering}" style="fill:none;stroke:#f4f8ff;stroke-opacity:.6;stroke-width:2"/>` +
        put(
          `<path d="M-24 16H18L2-22" style="${LINE};stroke-width:5"/><path d="${ring(-24, 16, 9)}${ring(18, 16, 9)}${ring(2, -22, 9)}" style="fill:#f4f8ff"/>`,
          tx + tw * 0.08,
          ty + th * 0.5,
          s,
          s
        )
    )
  );
}

const NAVY = '#10306e';

/** The rocket as it is once it's built: 200 wide, over the same place as its drawing. The pilot waves (its paw is PAW, which moves). */
function builtRocket() {
  const edge = `stroke:${NAVY};stroke-width:2.400;stroke-linejoin:round`;
  const fin = 'M62 336L16 450V496L62 446Z';
  let rivets = '';
  for (const y of [140, 206, 236, 292, 378]) for (const x of [68, 76, 124, 132]) rivets += ring(x, y, 1.4);
  return (
    `<path d="M100 10V-10" style="fill:none;stroke:#f4f8ff;stroke-width:2.400"/><path d="${ring(100, -13, 4)}" style="fill:${PENCIL};${edge}"/>` +
    // the bell of its engine, the fins, the hull with its shaded side
    `<path d="M82 430L66 486H134L118 430Z" style="fill:#8ea8d8;${edge}"/><path d="M78 446H122M73 462H127M69 476H131" style="fill:none;stroke:${NAVY};stroke-width:1.600"/>` +
    `<path d="${fin}" style="fill:${PENCIL};${edge}"/><path d="${fin}" transform="matrix(-1 0 0 1 200 0)" style="fill:#efb62f;${edge}"/>` +
    `<path d="M62 130H138V430H62Z" style="fill:#f4f8ff"/><path d="M114 130H138V430H114Z" style="fill:#c5d6f8"/>` +
    `<path d="M100 10C122 40 138 84 138 130H62C62 84 78 40 100 10Z" style="fill:${PENCIL}"/><path d="M100 10C122 40 138 84 138 130H114C114 84 110 40 100 10Z" style="fill:#efb62f"/>` +
    `<path d="M62 214H138V230H62ZM62 392H138V400H62Z" style="fill:#3f73d6"/><path d="${rivets}" style="fill:#7f9fdc"/>` +
    // the star on its side
    `<path d="M100 268L107.600 285L126 287L112.200 299.200L116.200 317.300L100 307.900L83.800 317.300L87.800 299.200L74 287L92.400 285Z" style="fill:${PENCIL};${edge}"/>` +
    `<path d="M88 340H112V372Q112 378 106 378H94Q88 378 88 372Z" style="fill:#c5d6f8;stroke:${NAVY};stroke-width:1.800"/><path d="M106 360v4" style="fill:none;stroke:${NAVY};stroke-width:2.400;stroke-linecap:round"/>` +
    `<path d="M100 10C122 40 138 84 138 130V430H62V130C62 84 78 40 100 10ZM62 130H138" style="fill:none;${edge}"/>` +
    // the window and the pilot
    `<path d="${ring(100, 172, 30)}" style="fill:#c5d6f8;${edge}"/><path d="${ring(100, 172, 24)}" style="fill:#17418f;stroke:${NAVY};stroke-width:1.800"/>` +
    `<g transform="translate(100 179) scale(1.080)"><path d="${CAT_HEAD}" style="fill:#f4f8ff;stroke:${NAVY};stroke-width:1.600;stroke-linejoin:round"/><path d="M-10.500-13.500L-7-10.500L-10.500-7ZM10.500-13.500L7-10.500L10.500-7Z" style="fill:#ffb3c1"/><path d="M-8-2Q-6-5-4-2M4-2Q6-5 8-2M-9 3L-14 2M9 3L14 2M0 3Q-2 6-4.500 4.500M0 3Q2 6 4.500 4.500" style="fill:none;stroke:${NAVY};stroke-width:1.500;stroke-linecap:round"/><path d="M-1.800 1.200H1.800L0 3.200Z" style="fill:${NAVY}"/></g>`
  );
}

/** The pilot's paw, waving at the window: about (0, 0) at its elbow, 14 wide. */
const PAW = `<path d="M-4 6V-7Q-5-14 0-14Q5-14 4-7V6Z" style="fill:#f4f8ff;stroke:${NAVY};stroke-width:1.600"/><path d="M-1.500-13V-9.500M1.500-13V-9.500" style="fill:none;stroke:${NAVY};stroke-width:1"/>`;

/** The fire under the rocket: about (0, 0) at the top, 60 wide and 130 high. */
const ROCKET_FIRE =
  '<path d="M-29 0Q-37 48-17 76Q-15 64-9 70Q-7 104 0 130Q7 104 9 70Q15 64 17 76Q37 48 29 0Z" style="fill:#ff7a3d"/><path d="M-21 0Q-26 40-10 58Q-7 54-4 60Q-2 84 0 98Q2 84 4 60Q7 54 10 58Q26 40 21 0Z" style="fill:#ffd84a"/><path d="M-11 0Q-13 26 0 58Q13 26 11 0Z" style="fill:#ffffff"/>';

/** A cloud of smoke about (0, 0), 100 across. */
const ROCKET_SMOKE = `<path d="M-40 22Q-52 18-48 4Q-54-10-40-16Q-38-32-22-32Q-12-44 4-38Q18-46 28-34Q44-34 44-18Q54-8 46 4Q52 20 38 24Q28 36 14 30Q0 40-12 31Q-28 36-40 22Z" style="fill:#f4f8ff"/><path d="M-34 18Q-20 28-10 20Q4 30 16 20Q30 26 38 14Q30 30 14 30Q0 40-12 31Q-26 34-34 18Z" style="fill:#c5d6f8"/>`;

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
 * An ellipse as path data (its middle, its radii, and how far it's turned, in
 * degrees). Many of one colour can then be a single <path>, which a phone
 * shows much sooner than hundreds of little elements.
 */
function oval(cx, cy, rx, ry, turn = 0) {
  const x = rx * Math.cos((turn * Math.PI) / 180);
  const y = rx * Math.sin((turn * Math.PI) / 180);
  const arc = `A${fx(rx)} ${fx(ry)} ${fx(turn)} 1 1 `;
  return `M${fx(cx - x)} ${fx(cy - y)}${arc}${fx(cx + x)} ${fx(cy + y)}${arc}${fx(cx - x)} ${fx(cy - y)}Z`;
}
/**
 * A <div> of a scene, as HTML (blueprint.css places it absolutely). `cls`: its classes;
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
/** An SVG as big as the scene, drawn in its pixels. */
const screen = (inner, cls = 'blueprint-full') =>
  `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;
/** SVG drawn in its own units, put at (x, y) and scaled by s (sx, sy to stretch or flip). */
const put = (inner, x, y, sx, sy = sx) =>
  `<g transform="translate(${fx(x)} ${fx(y)}) scale(${+sx.toFixed(4)} ${+sy.toFixed(4)})">${inner}</g>`;
/** A small picture as its own element: its top left at (x, y), w wide and h tall, the SVG in a `box` viewBox. */
const sprite = (cls, x, y, w, h, box, inner, vars = {}) =>
  el(
    cls,
    { left: `${fx(x)}px`, top: `${fx(y)}px`, width: `${fx(w)}px`, height: `${fx(h)}px`, ...vars },
    `<svg viewBox="${box}" style="width:100%;height:100%">${inner}</svg>`
  );
/** An SVG that shows nothing itself: it holds the gradients (and clip paths) a design's other pictures use. */
const defs = (inner) => `<svg style="position:absolute;width:0;height:0"><defs>${inner}</defs></svg>`;
/** A circle as path commands, so many can share one <path>. */
function ring(x, y, q) {
  return `M${fx(x - q)} ${fx(y)}a${fx(q)} ${fx(q)} 0 1 1 ${fx(q * 2)} 0a${fx(q)} ${fx(q)} 0 1 1 ${fx(-q * 2)} 0`;
}
/** A point `d` away from (x, y) in direction `a` (degrees, 0 is up, clockwise). */
function go(x, y, a, d) {
  return [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];
}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="blueprint ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = '#173f8a';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  {
    id: 'rocket',
    name: { en: 'Rocket', es: 'Cohete' },
    fills: true,
    draw: (w, h) => rocket(w, h),
    win: blastOff,
  },
  { id: 'gears', name: { en: 'Gears', es: 'Engranajes' }, draw: (s) => plan(s) },
  {
    id: 'cutaway',
    name: { en: 'Rocket cut open', es: 'Cohete por dentro' },
    fills: true,
    draw: (w, h) => cutaway(w, h),
  },
  { id: 'flyer', name: { en: 'Flying machine', es: 'Máquina voladora' }, draw: (s) => plan(s, 'flyer') },
  {
    id: 'sheet',
    name: { en: 'Drafting paper', es: 'Papel de plano' },
    fills: true,
    wide: true,
    draw: (w, h) => sheet(w, h),
  },
  {
    id: 'planet',
    name: { en: 'Planet and its moon', es: 'Planeta y su luna' },
    draw: (s) => plan(s, 'planet'),
  },
  { id: 'compasses', name: { en: 'Compasses', es: 'Compás' }, draw: (s) => plan(s, 'compasses') },
  { id: 'smoke', name: { en: 'Smoke', es: 'Humo' }, fills: true, wide: true, draw: (w, h) => smoke(w, h) },
  { id: 'bulb', name: { en: 'Light bulb', es: 'Bombilla' }, draw: (s) => plan(s, 'bulb') },
  { id: 'block', name: { en: 'Letter block', es: 'Bloque de letras' }, draw: (s) => plan(s, 'block') },
  { id: 'star', name: { en: 'Star', es: 'Estrella' }, draw: (s) => plan(s, 'star') },
  { id: 'stamp', name: { en: 'Stamp', es: 'Sello' }, draw: (s) => stamp(s), win: stampIt },
];
