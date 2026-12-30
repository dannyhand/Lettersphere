/*! Prism, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A white room on a sunny day: crystals on strings of beads turn in the
// window's light and throw slivers of rainbow on the walls, and a white cat
// bats at them. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and prism.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="prism.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, crystal } from './prism.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = crystal(200, 'drop'); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, crystal, cat, slivers, sunnyWindow, rainbow,
// plant.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(64), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="prism prism-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Prism: a white room on a sunny day. Crystals on strings of beads turn in the
 * window's light and throw slivers of rainbow on the walls, and a white cat
 * sits on the floor and bats at them.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const floor = Math.round(H * (wide ? 0.86 : 0.925));
  // the room: the wall, the sun on it, the skirting board and the floor
  let room = '';
  if (wide && H > 480) room += sunPatch(W * 0.66, H * 0.2, Math.min(W * 0.27, M * 0.5), M * 0.44);
  else if (!wide) room += sunPatch(W * 0.1, H * 0.36, W * 0.76, H * 0.36);
  if (wide && H > 480) room += brightWindow(M * 0.13, H * 0.13, M * 0.32, H * 0.5);
  const board = Math.max(10, M * 0.03);
  let planks = '';
  for (let i = -9; i <= 9; i++)
    planks += `M${fx(W / 2 + i * W * 0.075)} ${fx(floor)}L${fx(W / 2 + i * W * 0.17)} ${fx(H)}`;
  room +=
    `<path d="M0 ${fx(floor - board)}H${W}V${fx(floor)}H0Z" style="fill:#ffffff"/><path d="M0 ${fx(floor - board)}H${W}M0 ${fx(floor - board * 0.7)}H${W}" style="fill:none;stroke:#cfd4e4;stroke-width:1"/>` +
    `<path d="M0 ${fx(floor)}H${W}V${H}H0Z" style="fill:url(#prism-board)"/><path d="${planks}" style="fill:none;stroke:#cfd4e4;stroke-width:1.200"/><path d="M0 ${fx(floor)}H${W}" style="fill:none;stroke:#c3cade;stroke-width:1.500"/>`;
  let h =
    defs(prismPaint()) +
    el('prism-glow', { background: 'linear-gradient(115deg, #ffffff, #f7f7fb 45%, #eff0f7)' }) +
    screen(room);
  // the crystals: [cut, x, how low it hangs (parts of the window's height), how big (of its shorter side)]
  const list = wide
    ? [
        ['ball', 0.05, 0.3, 0.1],
        ['drop', 0.135, 0.12, 0.1],
        ['heart', 0.245, 0.26, 0.085],
        ['icicle', 0.36, 0.09, 0.1],
        ['kite', 0.62, 0.12, 0.1],
        ['ball', 0.74, 0.05, 0.075],
        ['drop', 0.84, 0.27, 0.11],
        ['icicle', 0.95, 0.12, 0.1],
      ]
    : [
        ['ball', 0.1, 0.17, 0.145],
        ['icicle', 0.27, 0.05, 0.13],
        ['kite', 0.5, 0.015, 0.11],
        ['heart', 0.72, 0.045, 0.12],
        ['drop', 0.9, 0.19, 0.155],
      ];
  const spots = list.map(([cut, x, low, size]) => [cut, W * x, H * low, M * size]);
  layout.prism = { M, wide, floor, spots: spots.map(([, x, y, s]) => [x, y + s * 0.62, s]) };
  // the slivers of light they throw, all round them but mostly down, and none across another
  let light = '';
  const taken = [];
  for (const [x, y, s] of layout.prism.spots)
    for (let i = 0; i < 3; i++)
      for (let tries = 0; tries < 14; tries++) {
        const a = 180 + (i - 1) * 52 + between(r, -24, 24);
        const far = M * between(r, 0.2, 0.85);
        const long = M * between(r, 0.13, 0.27);
        const [px, py] = go(x, y, a, far);
        if (px < -s || px > W + s || py > H * 0.96) continue;
        if (taken.some(([qx, qy, q]) => Math.hypot(px - qx, py - qy) < (q + long) * 0.52)) continue;
        taken.push([px, py, long]);
        light += thrown(r, x, y, a, far, long);
        break;
      }
  h += '<div class="prism-behindglass"></div>'; // (the win's rainbow goes here)
  if (wide && H > 480) h += stays(screen(roomPlant(W - M * 0.13, floor + M * 0.045, M * 0.34)));
  h += `<div class="prism-room">${light}</div>`;
  for (const [cut, x, y, s] of spots) {
    const k = s / 100;
    const tall = y + s * 1.3;
    let glass = `<path d="M${fx(s / 2)} -2V${fx(y + (CUTS[cut][0][1] - 9) * k)}" style="fill:none;stroke:#a9b2cf;stroke-width:1"/><path d="M${fx(s / 2)} 6V${fx(y - s * 0.06)}" style="fill:none;stroke:#c9d2ea;stroke-width:${fx(Math.max(3, s * 0.06))};stroke-linecap:round;stroke-dasharray:.01 ${fx(s * 0.24)}"/>`;
    glass += put(cutCrystal(r, cut), 0, y, k);
    h += sprite('prism-hang', x - s / 2, 0, s, tall, `0 0 ${fx(s)} ${fx(tall)}`, glass, {
      '--a': deg(between(r, 1.6, 3.4)),
      '--d': `${fx(between(r, 5, 8))}s`,
      '--delay': `${fx(-r() * 8)}s`,
    });
  }
  // glints on three of them, now and then
  spots.slice(0, 3).forEach(([, x, y, s], i) => {
    const q = s * 0.7;
    h += sprite('prism-glint', x - s * 0.2 - q / 2, y + s * 0.44 - q / 2, q, q, '-20 -20 40 40', GLINT, {
      '--d': '7s',
      '--delay': `${-i * 2.3}s`,
    });
  });
  // the cat, and the light it's after
  const s = M * (wide ? 0.2 : 0.3);
  // (on its side of the menu's buttons, on a window on its side)
  const [cx, cy] = [
    wide ? Math.min(W * 0.235, Math.max(W / 2 - 256 - s * 0.46, s * 0.8)) : W * 0.76,
    floor + (H - floor) * (wide ? 0.42 : 0.62),
  ];
  h += el(
    'prism-tilt',
    { left: `${fx(cx - s * 0.74)}px`, top: `${fx(cy - s * 0.62)}px`, transform: 'rotate(-34deg)' },
    sprite('prism-chased', -s * 0.24, -s * 0.05, s * 0.48, s * 0.1, '-50 -10 100 20', SLIVER, {
      '--dy': `${fx(s * 0.16)}px`,
    })
  );
  h += lightCat(cx, cy, s);
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The sun comes out
 * full: a rainbow rises over the room, every crystal flashes, and slivers of
 * light fly from them all.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.prism-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 3);
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
  // The win's pieces come in lots, as some go behind things in the scene. These
  // are the places of the first ones; what's left goes on top of it all.
  const places = ['.prism-behindglass'];
  const layers = drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight).map((lot, i) => {
    // (one lot, in a layer of its own at its place)
    const layer = document.createElement('div');
    layer.className = 'prism-win';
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

/**
 * Win: the sun comes out full. A rainbow rises over the room, every crystal
 * flashes, and slivers of light fly from them all.
 */
function drawWin(r, W, H) {
  const { M, wide, floor, spots } = layout.prism;
  // the rainbow: half a ring that turns up from behind the floor, about its middle
  const R = wide ? Math.min(W * 0.46, H * 0.78) : W * 0.62;
  const each = R * 0.045;
  let bow = '';
  RAINBOW.forEach((c, i) => {
    const q = R - each * (i + 0.5);
    bow += `<path d="M${fx(-q)} 0A${fx(q)} ${fx(q)} 0 0 1 ${fx(q)} 0" style="fill:none;stroke:${c};stroke-opacity:.62;stroke-width:${fx(each + 0.6)};stroke-linecap:butt"/>`;
  });
  const board = Math.max(10, M * 0.03);
  const base = floor - board; // (it comes up from behind the skirting board)
  const sky =
    el('prism-sunburst', {}) +
    `<div class="prism-behindfloor" style="height:${fx(base)}px">${sprite('prism-rainbow', W / 2 - R, base - R, R * 2, R, `${fx(-R)} ${fx(-R)} ${fx(R * 2)} ${fx(R)}`, bow)}</div>`;
  // the flashes, and what flies from each crystal
  let h = '';
  spots.forEach(([x, y, s], i) => {
    const t = 0.25 + ((i * 3) % spots.length) * 0.125;
    const q = s * 2.6;
    h += sprite(
      'prism-flash',
      x - q / 2,
      y - q / 2,
      q,
      q,
      '-20 -20 40 40',
      `<circle r="11" style="fill:#ffffff;fill-opacity:.7"/>${GLINT}`,
      { '--t': `${fx(t)}s` }
    );
    const n = wide ? 5 : 6;
    for (let k = 0; k < n; k++) {
      const a = (k * 360) / n + between(r, -16, 16);
      const long = M * between(r, 0.16, 0.26);
      h += el(
        'prism-tilt',
        { left: `${fx(x)}px`, top: `${fx(y)}px`, transform: `rotate(${deg(a - 90)})` },
        sprite('prism-fling', -long / 2, -long * 0.1, long, long * 0.2, '-50 -10 100 20', SLIVER, {
          '--far': `${fx(M * between(r, 0.4, 0.85))}px`,
          '--t': `${fx(t + 0.125 + (k % 2) * 0.75)}s`,
        })
      );
    }
  });
  return [sky, h];
}

// ---------------- one thing at a time ----------------

/** A cut crystal on a string of beads, `size` px tall, swaying and glinting. cut: 'drop', 'ball', 'heart', 'icicle' or 'kite'. */
export function crystal(size, cut = 'drop') {
  const s = size * 0.58; // (the crystal's own box is 100 x 130 of these hundredths)
  const k = s / 100;
  const [x, y] = [(size - s) / 2, size * 0.215];
  const r = seeded(cut.charCodeAt(0) + cut.length * 7);
  const glass =
    `<path d="M${fx(s / 2)} 0V${fx(y + (CUTS[cut][0][1] - 9) * k)}" style="fill:none;stroke:#a9b2cf;stroke-width:1"/><path d="M${fx(s / 2)} ${fx(s * 0.05)}V${fx(y)}" style="fill:none;stroke:#c9d2ea;stroke-width:${fx(s * 0.06)};stroke-linecap:round;stroke-dasharray:.01 ${fx(s * 0.12)}"/>` +
    put(cutCrystal(r, cut), 0, y, k);
  const q = s * 0.7;
  return box(
    size,
    size,
    sprite('prism-hang', x, 0, s, size, `0 0 ${fx(s)} ${fx(size)}`, glass, {
      '--a': '3deg',
      '--d': '4s',
      '--delay': '0s',
    }) +
      sprite('prism-glint', x + s * 0.3 - q / 2, y + s * 0.44 - q / 2, q, q, '-20 -20 40 40', GLINT, {
        '--d': '5s',
        '--delay': '-2s',
      })
  );
}

/** The white cat, `size` px across, batting at a sliver of light. */
export function cat(size) {
  const s = size * 0.86;
  const [x, y] = [size * 0.56, size * 0.93];
  return box(
    size,
    size,
    defs(prismPaint()) +
      el(
        'prism-tilt',
        { left: `${fx(x - s * 0.5)}px`, top: `${fx(y - s * 0.68)}px`, transform: 'rotate(-34deg)' },
        sprite('prism-chased', -s * 0.2, -s * 0.045, s * 0.4, s * 0.09, '-50 -10 100 20', SLIVER, {
          '--dy': `${fx(s * 0.12)}px`,
        })
      ) +
      lightCat(x, y, s)
  );
}

/** Slivers of rainbow wandering over a white wall, filling a box of `w` x `h` px. */
export function slivers(w, h) {
  const r = seeded(9);
  const m = Math.min(w, h * 1.6);
  const taken = [];
  let out =
    defs(prismPaint()) +
    el('prism-glow', { background: 'linear-gradient(115deg, #ffffff, #f7f7fb 45%, #eff0f7)' });
  for (let i = 0; i < 60 && taken.length < 14; i++) {
    const long = m * between(r, 0.2, 0.42);
    const [x, y] = [w * between(r, 0.04, 0.96), h * between(r, 0.05, 0.95)];
    if (taken.some(([qx, qy, q]) => Math.hypot(x - qx, y - qy) < (q + long) * 0.45)) continue;
    taken.push([x, y, long]);
    // (as if they all came from one crystal, high up in the middle)
    out += thrown(r, x, y, (Math.atan2(x - w / 2, h * 0.5 + 40 + y) * -180) / Math.PI + 180, 0, long);
  }
  return box(w, h, out, 'prism-cut');
}

/** A bright window with thin curtains, as big as fits in a box of `w` x `h` px. */
export function sunnyWindow(w, h) {
  const tall = Math.min(h * 0.78, w * 0.98);
  const wide = tall * 0.66;
  return box(
    w,
    h,
    defs(prismPaint()) +
      el('prism-glow', { background: 'linear-gradient(115deg, #ffffff, #f4f5fb)' }) +
      screen(brightWindow((w - wide) / 2, (h - tall) / 2, wide, tall)),
    'prism-cut'
  );
}

/** A rainbow standing on the floor, filling a box of `w` x `h` px. */
export function rainbow(w, h) {
  const base = h > w ? h * 0.66 : h * 0.94;
  const R = Math.min(w * 0.46, base * 0.9);
  const each = R * 0.06;
  const bow = RAINBOW.map((c, i) => {
    const q = R - each * (i + 0.5);
    return `<path d="M${fx(-q)} 0A${fx(q)} ${fx(q)} 0 0 1 ${fx(q)} 0" style="fill:none;stroke:${c};stroke-opacity:.72;stroke-width:${fx(each + 0.6)};stroke-linecap:butt"/>`;
  }).join('');
  return box(
    w,
    h,
    el('prism-glow', { background: 'linear-gradient(115deg, #fffef8, #f4f5fb)' }) +
      `<div class="prism-over" style="height:${fx(base)}px">${sprite('prism-bow', w / 2 - R, base - R, R * 2, R, `${fx(-R)} ${fx(-R)} ${fx(R * 2)} ${fx(R)}`, bow)}</div>` +
      screen(
        `<path d="M0 ${fx(base)}H${fx(w)}V${fx(h)}H0Z" style="fill:#fbfbfd"/><path d="M0 ${fx(base)}H${fx(w)}" style="fill:none;stroke:#c3cade;stroke-width:1.5"/>`
      ),
    'prism-cut'
  );
}

/** The plant in its pot, `size` px high. */
export const plant = (size) => box(size, size, screen(roomPlant(size / 2, size * 0.95, size * 0.92)));

/** The rainbow's own win: it turns up from behind the floor again. */
function rise(scene) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  scene.querySelector('.prism-bow')?.animate([{ transform: 'rotate(-180deg)' }, { transform: 'none' }], {
    duration: 1700,
    easing: 'cubic-bezier(.3,.1,.3,1)',
  });
}

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

// The colours of a rainbow, from the outside in.
const RAINBOW = ['#ff4a5e', '#ff9632', '#ffd83a', '#46c86e', '#3cb4e6', '#5a6cf0', '#a45aeb'];

// What a cut crystal's faces look like: mostly pale, here and there a flash of colour.
const FACETS = [
  '#ffffff',
  '#ffffff',
  '#f3f6ff',
  '#dfe8fb',
  '#cddbf6',
  '#e9dff8',
  '#f7e8f5',
  '#def1f3',
  '#b9c9ee',
];

const FLASHES = ['#ffb9c3', '#ffd3a3', '#ffee9c', '#b4eec4', '#b0dcff', '#cbbcff'];

/** What Prism is painted with: the rainbow along a sliver of light (from red to violet), the sky in the panes, and the floor. */
const prismPaint = () =>
  lin(
    'prism-rainbow',
    [
      [0, '#ff4a5e', 0],
      [0.1, '#ff4a5e'],
      [0.25, '#ff9632'],
      [0.4, '#ffd83a'],
      [0.56, '#46c86e'],
      [0.73, '#3c96f0'],
      [0.9, '#9a5aeb'],
      [1, '#9a5aeb', 0],
    ],
    [0, 0, 1, 0]
  ) +
  lin('prism-daylight', [
    [0, '#cfe5ff'],
    [0.6, '#eaf4ff'],
    [1, '#ffffff'],
  ]) +
  lin('prism-board', [
    [0, '#fbfbfd'],
    [1, '#f3f4f9'],
  ]);

// The shapes the crystals are cut to: the corners of each, in a box 100 x 130
// with the ring they hang by at (50, 8), and the middle of its face.
const CUTS = {
  drop: [
    [50, 16],
    [65, 44],
    [79, 78],
    [72, 106],
    [50, 122],
    [28, 106],
    [21, 78],
    [35, 44],
  ],
  ball: Array.from({ length: 10 }, (_, i) => go(50, 56, i * 36, 40)),
  icicle: [
    [50, 16],
    [64, 30],
    [66, 62],
    [50, 128],
    [34, 62],
    [36, 30],
  ],
  heart: [
    [50, 32],
    [64, 18],
    [84, 22],
    [90, 44],
    [74, 72],
    [50, 98],
    [26, 72],
    [10, 44],
    [16, 22],
    [36, 18],
  ],
  kite: [
    [50, 16],
    [70, 34],
    [82, 54],
    [66, 84],
    [50, 112],
    [34, 84],
    [18, 54],
    [30, 34],
  ],
};

/** A cut crystal: one of CUTS, its faces picked by r. (100 x 130, hanging by its ring at the top.) */
function cutCrystal(r, cut) {
  const outer = CUTS[cut];
  const n = outer.length;
  const mid = [0, 1].map((k) => outer.reduce((sum, p) => sum + p[k], 0) / n);
  /** The corner between corners i and i + 1, part of the way to the middle. */
  const inner = outer.map((p, i) => {
    const q = outer[(i + 1) % n];
    return [0, 1].map((k) => mid[k] + ((p[k] + q[k]) / 2 - mid[k]) * 0.58);
  });
  const faces = [];
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [outer[i], outer[(i + 1) % n], inner[i], inner[(i + 1) % n]];
    faces.push([a, b, c], [c, d, b], [c, d, mid]);
  }
  let h = '';
  let edges = '';
  for (const face of faces) {
    const d = `M${face.map((p) => p.map(fx).join(' ')).join('L')}Z`;
    h += `<path d="${d}" style="fill:${r() < 0.2 ? pick(r, FLASHES) : pick(r, FACETS)}"/>`;
    edges += d;
  }
  return (
    `${h}<path d="${edges}" style="fill:none;stroke:#8b98c6;stroke-opacity:.55;stroke-width:.8;stroke-linejoin:round"/><path d="M${outer.map((p) => p.map(fx).join(' ')).join('L')}Z" style="fill:none;stroke:#7f8bb8;stroke-width:1.600;stroke-linejoin:round"/>` +
    // the ring it hangs by, and light along one of its edges
    `<circle cx="50" cy="${outer[0][1] - 5}" r="4.500" style="fill:none;stroke:#8f9bc4;stroke-width:2"/><path d="M${[outer[n - 1], outer[n - 2]].map(([x, y]) => `${fx(x + (mid[0] - x) * 0.12)} ${fx(y + (mid[1] - y) * 0.12)}`).join('L')}" style="fill:none;stroke:#ffffff;stroke-width:2.600;stroke-linecap:round"/>`
  );
}

/** A sliver of rainbow about (0, 0), 100 long from red to violet, soft along its edges. */
const SLIVER = [
  [11, 0.2],
  [7.5, 0.34],
  [3.6, 0.6],
]
  .map(
    ([k, o]) =>
      `<path d="M-50 0Q0 ${-k * 1.5} 50 0Q0 ${k * 1.5}-50 0Z" style="fill:url(#prism-rainbow);fill-opacity:${o}"/>`
  )
  .join('');

/** A sliver of light on the wall, thrown by the crystal at (cx, cy) in direction `a` (degrees, 0 is up) and `far` px away, `long` px long: it wanders to and fro. */
function thrown(r, cx, cy, a, far, long) {
  const [x, y] = go(cx, cy, a, far);
  const [tx, ty] = go(0, 0, a + 90, long * between(r, 0.35, 0.8) * (r() < 0.5 ? 1 : -1)); // (sideways, as the crystal turns)
  return el(
    'prism-tilt',
    { left: `${fx(x)}px`, top: `${fx(y)}px`, transform: `rotate(${deg(a - 90)})` },
    sprite('prism-sliver', -long / 2, -long * 0.09, long, long * 0.18, '-50 -9 100 18', SLIVER, {
      '--dx': `${fx(Math.hypot(tx, ty) * 0.12)}px`,
      '--dy': `${fx(Math.sign(tx || 1) * Math.hypot(tx, ty))}px`,
      '--o': fx(between(r, 0.55, 1)),
      '--d': `${fx(between(r, 9, 17))}s`,
      '--delay': `${fx(-r() * 17)}s`,
    })
  );
}

/** A window w x h at (x, y): the sky in its panes, its frame, and thin curtains to both sides. */
function brightWindow(x, y, w, h) {
  const bar = w * 0.028;
  let bars = '';
  for (let i = 1; i < 3; i++) bars += `M${fx(x + (w * i) / 3)} ${fx(y)}v${fx(h)}`;
  for (let i = 1; i < 4; i++) bars += `M${fx(x)} ${fx(y + (h * i) / 4)}h${fx(w)}`;
  /** A curtain at one side (s: -1 left, 1 right). */
  const curtain = (s) => {
    const edge = s < 0 ? x - w * 0.14 : x + w * 1.14;
    const into = -s * w;
    let folds = '';
    for (let i = 1; i < 5; i++)
      folds += `M${fx(edge + into * 0.085 * i)} ${fx(y - h * 0.05)}Q${fx(edge + into * (0.085 * i + 0.03))} ${fx(y + h * 0.5)} ${fx(edge + into * 0.07 * i)} ${fx(y + h * 1.12)}`;
    return `<path d="M${fx(edge)} ${fx(y - h * 0.05)}h${fx(into * 0.42)}Q${fx(edge + into * 0.4)} ${fx(y + h * 0.55)} ${fx(edge + into * 0.3)} ${fx(y + h * 1.12)}H${fx(edge)}Z" style="fill:#ffffff;fill-opacity:.72"/><path d="${folds}" style="fill:none;stroke:#cdd3e4;stroke-opacity:.8;stroke-width:1.500"/>`;
  };
  return (
    `<path d="M${fx(x)} ${fx(y)}h${fx(w)}v${fx(h)}h${fx(-w)}Z" style="fill:url(#prism-daylight)"/>` +
    `<path d="M${fx(x + w * 0.08)} ${fx(y + h * 0.32)}q${fx(w * 0.04)} ${fx(-w * 0.13)} ${fx(w * 0.18)} ${fx(-w * 0.09)}q${fx(w * 0.1)} ${fx(-w * 0.13)} ${fx(w * 0.22)} 0q${fx(w * 0.13)} 0 ${fx(w * 0.1)} ${fx(w * 0.09)}ZM${fx(x + w * 0.5)} ${fx(y + h * 0.6)}q${fx(w * 0.05)} ${fx(-w * 0.1)} ${fx(w * 0.15)} ${fx(-w * 0.06)}q${fx(w * 0.1)} ${fx(-w * 0.09)} ${fx(w * 0.18)} ${fx(w * 0.02)}q${fx(w * 0.1)} 0 ${fx(w * 0.07)} ${fx(w * 0.04)}Z" style="fill:#ffffff"/>` +
    `<path d="${bars}" style="fill:none;stroke:#ffffff;stroke-width:${fx(bar)}"/><path d="${bars}" transform="translate(${fx(bar * 0.5)} ${fx(bar * 0.5)})" style="fill:none;stroke:#c3cade;stroke-opacity:.7;stroke-width:1"/>` +
    `<path d="M${fx(x)} ${fx(y)}h${fx(w)}v${fx(h)}h${fx(-w)}Z" style="fill:none;stroke:#ffffff;stroke-width:${fx(bar * 2)}"/><path d="M${fx(x - bar)} ${fx(y - bar)}h${fx(w + bar * 2)}v${fx(h + bar * 2)}h${fx(-w - bar * 2)}ZM${fx(x + bar)} ${fx(y + bar)}h${fx(w - bar * 2)}v${fx(h - bar * 2)}h${fx(-w + bar * 2)}Z" style="fill:none;stroke:#c3cade;stroke-width:1"/>` +
    `<path d="M${fx(x - bar * 2.4)} ${fx(y + h + bar)}h${fx(w + bar * 4.8)}v${fx(bar * 1.6)}h${fx(-w - bar * 4.8)}Z" style="fill:#ffffff;stroke:#c3cade;stroke-width:1"/>` +
    curtain(-1) +
    curtain(1) +
    `<path d="M${fx(x - w * 0.2)} ${fx(y - h * 0.055)}h${fx(w * 1.4)}" style="fill:none;stroke:#b4bcd4;stroke-width:${fx(bar * 0.9)};stroke-linecap:round"/>`
  );
}

/** The sun through a window, on the wall: 3 x 4 panes of light, slanting. Its top left at (x, y), w x h px. */
function sunPatch(x, y, w, h) {
  let d = '';
  const [pw, ph] = [w / 3, h / 4];
  const slant = 0.42; // (how far down it goes for every px across)
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 3; i++) {
      const [a, b] = [x + i * pw + pw * 0.05, x + (i + 1) * pw - pw * 0.05];
      const top = y + j * ph + ph * 0.04;
      const low = y + (j + 1) * ph - ph * 0.04;
      d += `M${fx(a)} ${fx(top + (a - x) * slant)}L${fx(b)} ${fx(top + (b - x) * slant)}V${fx(low + (b - x) * slant)}L${fx(a)} ${fx(low + (a - x) * slant)}Z`;
    }
  return `<path d="${d}" style="fill:#fffdf3"/>`;
}

const FUR_LINE = '#8f98b8';

/** The white cat's parts, in a box 100 x 100 with the floor at y = 96. It sits facing left, looking up. */
const CAT_TAIL = `<path d="M78 90Q98 92 94 74Q91 62 97 54" style="fill:none;stroke:${FUR_LINE};stroke-width:10.500;stroke-linecap:round"/><path d="M78 90Q98 92 94 74Q91 62 97 54" style="fill:none;stroke:#ffffff;stroke-width:7.500;stroke-linecap:round"/>`;

const CAT_SITTING =
  `<path d="M42 95Q38 74 48 60Q56 50 68 54Q86 62 86 95Z" style="fill:#ffffff;stroke:${FUR_LINE};stroke-width:1.600;stroke-linejoin:round"/><path d="M86 95Q88 72 74 62Q80 78 70 95Z" style="fill:#e3e7f2"/>` +
  `<path d="M62 95Q58 78 72 75M42 95H56Q56 89 50 89M50 89Q47 78 49 70" style="fill:none;stroke:${FUR_LINE};stroke-width:1.500;stroke-linecap:round"/>` +
  // its head, tipped back
  `<g transform="translate(46 40) rotate(-14)"><path d="M-17-2Q-19-19-15-25Q-10-23-6-16Q0-19 7-16Q12-23 17-24Q20-18 17-2Q15 13 0 13Q-15 13-17-2Z" style="fill:#ffffff;stroke:${FUR_LINE};stroke-width:1.600;stroke-linejoin:round"/><path d="M-14.500-19L-9.500-14L-14.500-9ZM15.500-18L10-14L15.500-9Z" style="fill:#ffc4cf"/>` +
  `<path d="M-10-3a2.800 3.600 0 1 0 5.600 0a2.800 3.600 0 1 0-5.600 0M4-3a2.800 3.600 0 1 0 5.600 0a2.800 3.600 0 1 0-5.600 0" style="fill:#3b4160"/><path d="M-8.600-4.400a1.100 1.100 0 1 0 2.200 0a1.100 1.100 0 1 0-2.200 0M5.400-4.400a1.100 1.100 0 1 0 2.200 0a1.100 1.100 0 1 0-2.200 0" style="fill:#ffffff"/>` +
  `<path d="M-2.200 3H1.800L-.200 5.200Z" style="fill:#f58da0"/><path d="M-.200 5.200Q-2 8.500-5 7M-.200 5.200Q1.600 8.500 4.600 7M-12 4L-22 2M-12 6.500L-21 8M12 4L22 1M12 6.500L21 7" style="fill:none;stroke:${FUR_LINE};stroke-width:1.200;stroke-linecap:round"/></g>` +
  `<path d="M40 53Q50 60 61 52" style="fill:none;stroke:#5a45d6;stroke-width:3;stroke-linecap:round"/><path d="M46 57l3.200 4-3.200 5-3.200-5Z" style="fill:#b0dcff;stroke:#5a45d6;stroke-width:1"/>`;

/** Its paw, reaching out: about (0, 0) at the shoulder. */
const CAT_REACH = `<path d="M0 0Q-13-1-20-13" style="fill:none;stroke:${FUR_LINE};stroke-width:10.500;stroke-linecap:round"/><path d="M0 0Q-13-1-20-13" style="fill:none;stroke:#ffffff;stroke-width:7.500;stroke-linecap:round"/><path d="M-22.500-16.500v3.500M-18.500-17v3" style="fill:none;stroke:${FUR_LINE};stroke-width:1.100;stroke-linecap:round"/>`;

/** The white cat sitting on the floor at (x, y), s px across, batting at the light. */
function lightCat(x, y, s) {
  const k = s / 100;
  /**
   * One of its parts (`cls`: the class that moves it), in the box it's in: [left, top, width,
   * height] in the drawing's units.
   */
  const part = (cls, [bx, by, w, h], inner) =>
    sprite(cls, x + (bx - 60) * k, y + (by - 96) * k, w * k, h * k, `${bx} ${by} ${w} ${h}`, inner);
  return (
    el('prism-shadow', {
      left: `${fx(x - s * 0.24)}px`,
      top: `${fx(y - s * 0.045)}px`,
      width: `${fx(s * 0.62)}px`,
      height: `${fx(s * 0.09)}px`,
    }) +
    part('prism-swish', [72, 44, 34, 54], CAT_TAIL) +
    part('prism-shape', [18, 8, 72, 90], CAT_SITTING) +
    part('prism-bat', [16, 44, 40, 34], `<g transform="translate(47 68)">${CAT_REACH}</g>`)
  );
}

/** A plant in a white pot on the floor at (x, y), s px high. */
function roomPlant(x, y, s) {
  let leaves = '';
  for (const [a, long, wide, c] of [
    [-64, 0.62, 0.15, '#a9cdb6'],
    [58, 0.6, 0.15, '#a9cdb6'],
    [-36, 0.74, 0.16, '#bddbc6'],
    [32, 0.78, 0.16, '#93c0a4'],
    [-8, 0.86, 0.15, '#a9cdb6'],
  ]) {
    const [bx, by] = [0, -s * 0.3];
    const [tx, ty] = go(bx, by, a, s * long * 0.8);
    const [mx, my] = go(bx, by, a * 0.55, s * long * 0.45);
    const [nx, ny] = go(0, 0, a + 90, s * wide * 0.62);
    leaves += `<path d="M${fx(bx)} ${fx(by)}Q${fx(mx - nx)} ${fx(my - ny)} ${fx(tx)} ${fx(ty)}Q${fx(mx + nx)} ${fx(my + ny)} ${fx(bx)} ${fx(by)}Z" style="fill:${c}"/><path d="M${fx(bx)} ${fx(by)}Q${fx(mx)} ${fx(my)} ${fx(tx)} ${fx(ty)}" style="fill:none;stroke:#f4fbf6;stroke-opacity:.8;stroke-width:1.300"/>`;
  }
  const w = s * 0.19;
  return `<g transform="translate(${fx(x)} ${fx(y)})"><ellipse rx="${fx(w * 1.3)}" ry="${fx(s * 0.03)}" style="fill:#5d668a;fill-opacity:.14"/>${leaves}<path d="M${fx(-w)} ${fx(-s * 0.32)}H${fx(w)}L${fx(w * 0.74)} 0H${fx(-w * 0.74)}Z" style="fill:#ffffff;stroke:#c3cade;stroke-width:1.400"/><path d="M${fx(-w * 0.93)} ${fx(-s * 0.24)}L${fx(-w * 0.46)} ${fx(-s * 0.13)}L0 ${fx(-s * 0.24)}L${fx(w * 0.46)} ${fx(-s * 0.13)}L${fx(w * 0.93)} ${fx(-s * 0.24)}" style="fill:none;stroke:#cbbcff;stroke-width:2.400;stroke-linejoin:round"/></g>`;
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
 * A <div> of a scene, as HTML (prism.css places it absolutely). `cls`: its classes;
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
/** One of a list, at random. */
const pick = (r, list) => list[Math.floor(r() * list.length)];
/** An SVG as big as the scene, drawn in its pixels. */
const screen = (inner, cls = 'prism-full') => `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;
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
/**
 * A colour gradient for <defs>, from (x1, y1) to (x2, y2) in parts of the
 * shape: straight down it, unless told otherwise. stops: [offset 0-1, colour,
 * opacity (1 if left out)] each.
 */
const lin = (id, stops, [x1, y1, x2, y2] = [0, 0, 0, 1]) =>
  `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${gradientStops(stops)}</linearGradient>`;
/** The stops of a gradient: [offset, colour, opacity] each. */
const gradientStops = (stops) =>
  stops
    .map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}"${a < 1 ? ` stop-opacity="${a}"` : ''}/>`)
    .join('');
/** An SVG that shows nothing itself: it holds the gradients (and clip paths) a design's other pictures use. */
const defs = (inner) => `<svg style="position:absolute;width:0;height:0"><defs>${inner}</defs></svg>`;
/**
 * A still part of a scene (one element, such as `strip` and `screen` give), in a layer of its own from the
 * start: for the first one after a place where a win puts its pieces. Otherwise it shares a layer with what's under it, until those pieces
 * come between them: then it gets a new one, and a phone may show a frame before it has painted that, with
 * the part gone.
 */
const stays = (part) =>
  part.replace(
    /^<(\w+)(?: class="([^"]*)")?/,
    (_, tag, cls) => `<${tag} class="${cls ? `${cls} ` : ''}prism-stays"`
  );
/** A point `d` away from (x, y) in direction `a` (degrees, 0 is up, clockwise). */
function go(x, y, a, d) {
  return [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];
}
/** A star that shines: four thin rays and a round heart, in a 40 x 40 box about (0, 0). */
const GLINT =
  '<path d="M0-20C.9-4 4-.9 20 0C4 .9 .9 4 0 20C-.9 4-4 .9-20 0C-4-.9-.9-4 0-20Z" style="fill:#fff"/>' +
  '<circle r="7" style="fill:#cfe0ff;fill-opacity:.35"/>';

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="prism ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(115deg, #ffffff, #f1f2f8)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'cat', name: { en: 'White cat', es: 'Gato blanco' }, draw: (s) => cat(s) },
  { id: 'drop', name: { en: 'Crystal drop', es: 'Gota de cristal' }, draw: (s) => crystal(s) },
  {
    id: 'rainbow',
    name: { en: 'Rainbow', es: 'Arcoíris' },
    fills: true,
    wide: true,
    draw: (w, h) => rainbow(w, h),
    win: rise,
  },
  { id: 'heart', name: { en: 'Crystal heart', es: 'Corazón de cristal' }, draw: (s) => crystal(s, 'heart') },
  { id: 'ball', name: { en: 'Crystal bead', es: 'Cuenta de cristal' }, draw: (s) => crystal(s, 'ball') },
  {
    id: 'slivers',
    name: { en: 'Slivers of light', es: 'Destellos de arcoíris' },
    fills: true,
    wide: true,
    draw: (w, h) => slivers(w, h),
  },
  {
    id: 'icicle',
    name: { en: 'Crystal icicle', es: 'Carámbano de cristal' },
    draw: (s) => crystal(s, 'icicle'),
  },
  {
    id: 'window',
    name: { en: 'Sunny window', es: 'Ventana soleada' },
    fills: true,
    draw: (w, h) => sunnyWindow(w, h),
  },
  { id: 'kite', name: { en: 'Crystal kite', es: 'Rombo de cristal' }, draw: (s) => crystal(s, 'kite') },
  { id: 'plant', name: { en: 'Potted plant', es: 'Planta en maceta' }, draw: (s) => plant(s) },
];
