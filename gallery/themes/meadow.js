/*! Meadow, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// Rolling green hills dotted with flowers under a blue sky, with white clouds
// sailing over, tall grass swaying in front and butterflies wandering about.
// It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and meadow.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="meadow.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, butterfly } from './meadow.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = butterfly(120); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, cloud, wisps, butterfly, flower, tuft, hills,
// patch, grass.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(42), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="meadow meadow-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px">${drawing}</div>`,
    n
  );
}

// A sunny meadow: rolling green hills dotted with flowers under a blue sky,
// flat white clouds sailing over, grass swaying in front, butterflies.
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const horizon = H * 0.5;
  let h = el('meadow-glow', { background: 'linear-gradient(#7ab8f0, #b9dcfa 42%, #e4f3ff 52%)' });
  // wisps high up and low down, then clouds sailing across: small and slow
  // near the horizon, big up high
  for (let i = 0; i < 4; i++) {
    const w = between(r, 40, 80);
    h += el(
      'meadow-cloud',
      {
        top: `${fx(i % 2 ? between(r, 4, 14) : between(r, 30, 40))}%`,
        width: `${fx(w)}cqmin`,
        height: `${fx(w * 0.08)}cqmin`,
        '--rs': fx(r()),
        ...timing(r, 160, 220),
      },
      wisp(r)
    );
  }
  const clouds = [];
  for (let i = 0; i < 7; i++) clouds.push(between(r, 0.02, 0.4));
  clouds.sort((a, b) => b - a); // the low, far ones first, so the near ones pass in front
  for (const y of clouds) {
    const size = 20 + (0.42 - y) * 120 + r() * 10;
    h += el(
      'meadow-cloud',
      {
        top: `${fx(y * 100)}%`,
        width: `${fx(size)}cqmin`,
        height: `${fx(size * 0.6)}cqmin`,
        '--rs': fx(r()),
        ...timing(r, 130 - size * 0.6, 180 - size * 0.6),
      },
      flatCloud(r)
    );
  }
  // the hills and meadow, with tufts of grass and flowers, bigger as they come closer
  const far = hillPath(r, W, horizon - M * 0.03, M * 0.05, H);
  const mid = hillPath(r, W, horizon + M * 0.03, M * 0.06, H);
  const near = hillPath(r, W, horizon + H * 0.14, M * 0.05, H);
  const tufts = [];
  const flowers = [];
  for (let i = 0; i < (W * H) / 900; i++) {
    const t = Math.sqrt(r());
    const y = horizon + M * 0.02 + t * (H - horizon);
    const x = r() * W;
    const s = (0.5 + t * 2.4) * (M / 400);
    tufts.push([x, y, s, r() < 0.5 ? '#5d9e36' : '#c9ec78']);
  }
  for (let i = 0; i < (W * H) / 1500; i++) {
    const t = Math.pow(r(), 0.6);
    const y = horizon + M * 0.03 + t * (H - horizon);
    const x = r() * W;
    const s = (0.6 + t * 2.6) * (M / 400);
    flowers.push([x, y, s, pick(r, MEADOW_PETALS)]);
  }
  h += screen(
    `<defs>${MEADOW_GREEN}</defs>` +
      `<path d="${far}" style="fill:#94c9a6"/>` +
      `<path d="${mid}" style="fill:#8acb58"/>` +
      `<path d="${near}" style="fill:url(#meadow-meadow)"/>` +
      meadowPaths(tufts, flowers, H)
  );
  // tall grass along the bottom, swaying in the breeze
  for (let g = 0; g < 5; g++) {
    const gw = W * 0.32;
    const gh = M * 0.2;
    h += el(
      'meadow-blades',
      {
        left: `${fx(g * W * 0.22 - W * 0.05)}px`,
        width: `${fx(gw)}px`,
        height: `${fx(gh)}px`,
        '--d': `${fx(between(r, 3.5, 5))}s`,
        '--delay': `${fx(-g * 0.6)}s`,
      },
      `<svg width="100%" height="100%">${tallGrass(r, gw, gh, 26)}</svg>`
    );
  }
  // butterflies wandering about
  BUTTERFLIES.forEach((colours) => {
    h += el(
      'meadow-shape meadow-float',
      {
        left: `${fx(between(r, 10, 80))}%`,
        top: `${fx(between(r, 50, 80))}%`,
        width: '5cqmin',
        height: '5cqmin',
        '--dx': `${fx(between(r, -25, 25))}cqmin`,
        '--dy': `${fx(between(r, -14, 4))}cqmin`,
        ...timing(r, 7, 11),
      },
      el('meadow-flap', { '--sd': `${fx(between(r, 0.18, 0.26))}s` }, butterflyDrawing(...colours))
    );
  });
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. A breeze sweeps
 * the meadow: petals blow across, and flowers pop open.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.meadow-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 3);
  const layer = document.createElement('div');
  layer.className = 'meadow-win';
  layer.innerHTML = own(
    drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight),
    scene.dataset.n
  );
  scene.append(layer);
  onTheBeat(layer.getAnimations({ subtree: true }));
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

// a breeze sweeps the meadow: petals blow across and flowers pop open
function drawWin(r, W, H) {
  let h = '';
  for (let i = 0; i < 46; i++) {
    const s = between(r, 2.2, 4.6);
    const t0 = r() * 360;
    h += el(
      'meadow-gust',
      {
        top: `${fx(between(r, -5, 95))}%`,
        width: `${fx(s)}cqmin`,
        height: `${fx(s)}cqmin`,
        '--dy': `${fx(between(r, -30, 12))}cqh`,
        '--t': `${fx(r() * 1.9)}s`,
        '--d': `${fx(between(r, 1.4, 2.4))}s`,
      },
      el(
        'meadow-tumble',
        {
          '--sx': '1.5cqmin',
          '--r0': deg(t0),
          '--r1': deg(t0 + 320),
          '--sd': `${fx(between(r, 0.35, 0.7))}s`,
          '--sdelay': '0s',
        },
        `<svg viewBox="-10 -10 20 20"><path d="${PETAL}" style="fill:${MEADOW_PETALS[i % 4]}"/></svg>`
      )
    );
  }
  for (let i = 0; i < 12; i++) {
    const s = between(r, 7, 14);
    h += el(
      'meadow-bloom',
      {
        left: `calc(${fx(between(r, 4, 92))}% - ${fx(s / 2)}cqmin)`,
        top: `calc(${fx(between(r, 52, 92))}% - ${fx(s / 2)}cqmin)`,
        width: `${fx(s)}cqmin`,
        height: `${fx(s)}cqmin`,
        '--t': `${fx(0.2 + r() * 1.8)}s`,
      },
      meadowFlower(MEADOW_PETALS[i % 4] === '#ffe066' ? '#ffffff' : MEADOW_PETALS[i % 4])
    );
  }
  return h;
}

// ---------------- one thing at a time ----------------

/** A white cloud in a square of `size` px, drifting from side to side. Another `seed` gives another cloud. */
export const cloud = (size, seed = 4) =>
  box(
    size,
    size,
    drifting(size, size * 0.02, size * 0.22, size * 0.96, size * 0.576, flatCloud(seeded(seed)))
  );

/** Long thin wisps of cloud, drifting in a box of `w` x `h` px. */
export function wisps(w, h, seed = 2) {
  const r = seeded(seed);
  const s = Math.min(w, h * 1.4);
  const n = Math.max(3, Math.round((h / s) * 3.4));
  let out = '';
  for (let i = 0; i < n; i++) {
    const long = s * between(r, 0.62, 1);
    const x = (w - long) * [0.2, 0.9, 0.05, 0.7][i % 4];
    out += drifting(s * (i % 2 ? 2 : -2), x, (h * (i + 0.4)) / n, long, long * 0.12, wisp(r));
  }
  return box(w, h, out, 'meadow-cut');
}

/** A butterfly, `size` px across, flapping where it is. colours: 0 for orange, 1 white, 2 pink. */
export const butterfly = (size, colours = 0) =>
  box(
    size,
    size,
    el(
      'meadow-shape meadow-float',
      {
        width: `${fx(size)}px`,
        height: `${fx(size)}px`,
        '--dx': `${fx(size * 0.03)}px`,
        '--dy': `${fx(-size * 0.06)}px`,
        '--d': '2.4s',
      },
      el('meadow-flap', { '--sd': '.34s' }, butterflyDrawing(...BUTTERFLIES[colours % 3]))
    )
  );

/** A flower, `size` px across, swaying. colour: its petals'. */
export const flower = (size, colour = '#ffffff') =>
  box(
    size,
    size,
    el('meadow-rock', { width: `${fx(size)}px`, height: `${fx(size)}px` }, meadowFlower(colour))
  );

/** A tuft of grass, in a square of `size` px, swaying about its foot. */
export function tuft(size) {
  let blades = '';
  // [where its foot is, where its tip is, how tall it is], in hundredths of the size, from the back to the front
  for (const [i, [x, tip, tall]] of [
    [42, 22, 62],
    [58, 80, 58],
    [48, 42, 80],
    [54, 62, 74],
    [38, 10, 40],
    [62, 91, 38],
    [45, 30, 48],
    [56, 72, 46],
    [50, 53, 56],
  ].entries()) {
    /** A point in hundredths of the size, in px. */
    const at = (a, b) => `${fx((a * size) / 100)} ${fx((b * size) / 100)}`;
    blades += `<path d="M${at(x - 4, 90)}Q${at(x + (tip - x) * 0.2 - 2, 90 - tall * 0.6)} ${at(tip, 90 - tall)}Q${at(x + (tip - x) * 0.2 + 3, 90 - tall * 0.5)} ${at(x + 4, 90)}Z" style="fill:${['#4f9a35', '#7cc24a', '#63ad3f'][i % 3]}"/>`;
  }
  return box(
    size,
    size,
    el(
      'meadow-rock',
      { width: `${fx(size)}px`, height: `${fx(size)}px`, 'transform-origin': '50% 90%', '--turn': '2.5deg' },
      `<svg viewBox="0 0 ${fx(size)} ${fx(size)}">${blades}</svg>`
    )
  );
}

/** Rolling hills, across a box of `w` x `h` px. */
export function hills(w, h, seed = 42) {
  const r = seeded(seed);
  const M = Math.min(w, h * 1.5);
  const y = h * 0.42;
  const [far, mid, near] = [
    [y, 0.09],
    [y + M * 0.09, 0.1],
    [y + M * 0.25, 0.08],
  ].map(([base, amp]) => hillPath(r, w, base, M * amp, h + 4));
  return box(
    w,
    h,
    screen(
      `<defs>${MEADOW_GREEN}</defs><path d="${far}" style="fill:#94c9a6"/><path d="${mid}" style="fill:#8acb58"/><path d="${near}" style="fill:url(#meadow-meadow)"/>`
    ),
    'meadow-cut'
  );
}

/** A patch of the meadow close by, grass and flowers, filling a box of `w` x `h` px. */
export function patch(w, h, seed = 6) {
  const r = seeded(seed);
  const s = Math.min(w, h * 1.6) / 90; // (how big the nearest are)
  const grass = [];
  const flowers = [];
  // (from the back to the front, so the near ones are in front of the far ones)
  const n = Math.round((w * h) / (s * s * 60));
  for (let i = 0; i < n; i++) {
    const t = (i + r()) / n;
    const k = s * (0.45 + t * 0.55);
    grass.push([r() * w, h * t * 1.04, k, r() < 0.5 ? '#5d9e36' : '#c9ec78']);
    if (i % 2) flowers.push([r() * w, h * t, Math.max(1.8, k * 1.15), pick(r, MEADOW_PETALS)]);
  }
  const ground = `<defs>${MEADOW_GREEN}</defs><rect width="${fx(w)}" height="${fx(h)}" style="fill:url(#meadow-meadow)"/>`;
  return box(w, h, screen(ground + meadowPaths(grass, flowers, h)), 'meadow-cut');
}

/** Tall grass swaying along the bottom of a box of `w` x `h` px. */
export function grass(w, h, seed = 5) {
  const r = seeded(seed);
  const gh = Math.min(h * 0.86, w * 0.7);
  const k = gh / 82; // (it's drawn 82 px tall, as in the scene, and grown)
  const clumps = Math.ceil(w / (gh * 0.8)) + 1;
  let out = '';
  for (let i = 0; i < clumps; i++) {
    const gw = gh * 1.6;
    out += el(
      'meadow-blades',
      {
        left: `${fx(i * gh * 0.8 - gh * 0.5)}px`,
        width: `${fx(gw)}px`,
        height: `${fx(gh)}px`,
        '--d': `${fx(between(r, 3.5, 5))}s`,
        '--delay': `${fx(-i * 0.6)}s`,
      },
      `<svg viewBox="0 0 ${fx(gw / k)} 82">${tallGrass(r, gw / k, 82, 34)}</svg>`
    );
  }
  return box(w, h, out, 'meadow-cut');
}

// ---------------- how they're drawn ----------------

/** A cherry petal (with its little notch), centred on 0,0, about 18 units tall. */
const PETAL = 'M0 9C-7 4-7-5-2.2-8.4L0-5.6 2.2-8.4C7-5 7 4 0 9Z';

/** A smooth rolling line across the screen, as the top of a filled shape down to `bottom` (px). */
function hillPath(r, W, base, amp, bottom) {
  const waves = [0, 1, 2].map((k) => ({
    f: (k + 1) * between(r, 0.6, 1.3),
    p: r() * 6.3,
    a: amp / (k + 1.2),
  }));
  let d = '';
  for (let x = -20; x <= W + 20; x += 12) {
    const y = base + waves.reduce((s, w) => s + Math.sin((x / W) * Math.PI * w.f + w.p) * w.a, 0);
    d += `${d ? 'L' : 'M'}${fx(x)} ${fx(y)}`;
  }
  return `${d}L${fx(W + 20)} ${fx(bottom)}L-20 ${fx(bottom)}Z`;
}

let cloudIds = 0;

/**
 * A cumulus cloud (viewBox 0 0 100 60): a dome of puffs with a flat bottom,
 * shaded in three tones — blue-grey underneath, then pale, then white on top —
 * each tone following the puffs' outline.
 */
function flatCloud(r) {
  const id = `meadow-cloudclip${++cloudIds}`;
  // puffs along a dome: big ones in the middle, small at the ends, all
  // overlapping so the outline is one soft lumpy curve
  const puffs = [];
  const n = 11 + Math.floor(r() * 4);
  const lean = between(r, -0.15, 0.15);
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const dome = Math.pow(
      Math.sin(Math.min(Math.max(t + lean * Math.sin(t * Math.PI), 0), 1) * Math.PI),
      0.8
    );
    const rad = 5 + dome * between(r, 11, 17);
    puffs.push([6 + t * 88 + between(r, -2, 2), 52 - rad * 0.85 - dome * between(r, 4, 9), rad]);
  }
  // a second, smaller dome or two on top
  for (let i = 0; i < 2; i++) {
    if (r() < 0.4) continue;
    puffs.push([between(r, 30, 70), between(r, 14, 22), between(r, 9, 13)]);
  }
  // every puff, moved by dx,dy and scaled by k (one tone of the cloud)
  const shape = (dx, dy, k) =>
    puffs.map(([x, y, rad]) => `<circle cx="${fx(x + dx)}" cy="${fx(y + dy)}" r="${fx(rad * k)}"/>`).join('');
  return (
    // (only the foot is cut off: the puffs may reach past the box's other sides)
    `<svg viewBox="0 0 100 60"><defs><clipPath id="${id}"><rect x="-20" y="-20" width="140" height="71"/></clipPath></defs>` +
    `<g clip-path="url(#${id})"><g style="fill:#b7d2ee">${shape(0, 0, 1)}</g>` +
    `<g style="fill:#e3effb">${shape(-0.5, -3.5, 0.97)}</g>` +
    `<g style="fill:#ffffff">${shape(-1.5, -6, 0.86)}</g></g></svg>`
  );
}

/** A long thin wisp of cloud (viewBox 0 0 100 10). */
function wisp(r) {
  let g = '';
  for (let i = 0; i < 3; i++) {
    g += `<ellipse cx="${fx(between(r, 35, 65))}" cy="${fx(4 + i * 1.6)}" rx="${fx(between(r, 25, 48))}" ry="${fx(between(r, 1.2, 2))}" style="fill:#fff;fill-opacity:${fx(between(r, 0.45, 0.8))}"/>`;
  }
  return `<svg viewBox="0 0 100 10" preserveAspectRatio="none">${g}</svg>`;
}

/** A little daisy-like flower (viewBox -10..10). */
function meadowFlower(petal, middle = '#ffd84a') {
  let g = '';
  for (let k = 0; k < 6; k++)
    g += `<ellipse cy="-5" rx="2.6" ry="4.6" transform="rotate(${k * 60})" style="fill:${petal}"/>`;
  return `<svg viewBox="-10 -10 20 20">${g}<circle r="2.6" style="fill:${middle}"/></svg>`;
}

const MEADOW_PETALS = ['#ffffff', '#f7a8c8', '#ffe066', '#cdb0f5'];

/** A butterfly (viewBox -10..10) with wings of colour c, darker at their edges (edge); they flap by squashing sideways. */
function butterflyDrawing(c, edge) {
  const upper = 'M0 -1C-3.4 -8.4 -9.6 -8.6 -9.3 -3.6C-9.1 0.4 -3.6 1.2 0 0Z';
  const lower = 'M0 0C-3 0.6 -7.4 2.6 -6.2 6.2C-5 9 -1.4 5.4 0 1Z';
  // (one side drawn, then again the other way round)
  const side =
    `<path d="${lower}" style="fill:${edge}"/><path d="M-0.6 0.9C-2.8 1.4 -6 3 -5.2 5.7C-4.3 7.6 -1.7 4.8 -0.6 1.8Z" style="fill:${c}"/>` +
    `<path d="${upper}" style="fill:${edge}"/><path d="M-0.7 -1.3C-3.4 -7 -8.4 -7.3 -8.2 -3.6C-8 -0.6 -3.6 0.2 -0.7 -0.5Z" style="fill:${c}"/>` +
    '<circle cx="-6.3" cy="-4.3" r="1" style="fill:#fff;fill-opacity:.75"/><circle cx="-4" cy="4.6" r=".8" style="fill:#fff;fill-opacity:.75"/>';
  return (
    `<svg viewBox="-10 -10 20 20"><g>${side}</g><g transform="scale(-1 1)">${side}</g>` +
    '<path d="M0 -2.8V4.4" style="stroke:#3a2a1a;stroke-width:1.3;stroke-linecap:round"/><path d="M0 -3.2Q-0.6 -5.6 -2.2 -6.6M0 -3.2Q0.6 -5.6 2.200 -6.6" style="stroke:#3a2a1a;stroke-width:.35;stroke-linecap:round"/></svg>'
  );
}

const BUTTERFLIES = [
  ['#ffb02e', '#d9741a'],
  ['#ffffff', '#b9c6e8'],
  ['#f79ac8', '#cf5594'],
];

/** A tuft of grass standing on (x, y), about 5 * s tall, as path data. */
const grassTuft = (x, y, s) =>
  `M${fx(x - 2 * s)} ${fx(y)}l${fx(1.5 * s)} ${fx(-4 * s)} ${fx(0.6 * s)} ${fx(3.4 * s)} ${fx(1.4 * s)} ${fx(-5 * s)} ${fx(0.6 * s)} ${fx(4.4 * s)} ${fx(1.6 * s)} ${fx(-3.6 * s)} ${fx(0.4 * s)} ${fx(4.4 * s)}Z`;

/** The petals of a little flower in the grass with its middle at (x, y), about 3.5 * s across, as path data: five, or only a dot when it's far off. */
function smallPetals(x, y, s) {
  if (s < 1.8) return oval(x, y, s, s);
  let d = '';
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2;
    d += oval(x + Math.cos(a) * s, y + Math.sin(a) * s * 0.8, s * 0.75, s * 0.75);
  }
  return d;
}

/**
 * A meadow's grass and flowers: tufts and flowers are lists of [x, y, s,
 * color], measured as for grassTuft and smallPetals. There can be thousands,
 * so all those of one color in the same stretch of the meadow are one path:
 * only a few dozen elements. (In stretches, because a path that crosses the
 * whole screen is slow to paint.)
 */
function meadowPaths(tufts, flowers, H) {
  const DEEP = 160; // how tall a stretch is, in px
  /** Add d, something at the height y, to the path in `paths` for its color there. */
  const add = (paths, y, color, d) => {
    const key = `${Math.floor(Math.min(y, H) / DEEP)} ${color}`;
    paths.set(key, (paths.get(key) ?? '') + d);
  };
  /** Those paths as elements, the far ones first. */
  const drawn = (paths, look = '') =>
    [...paths]
      .sort(([a], [b]) => parseInt(a, 10) - parseInt(b, 10))
      .map(([key, d]) => `<path d="${d}" style="fill:${key.split(' ')[1]}${look}"/>`)
      .join('');
  const [grass, petals, middles] = [new Map(), new Map(), new Map()];
  for (const [x, y, s, color] of tufts) add(grass, y, color, grassTuft(x, y, s));
  for (const [x, y, s, color] of flowers) {
    add(petals, y, color, smallPetals(x, y, s));
    if (s >= 1.8) add(middles, y, '#ffcf3a', oval(x, y, s * 0.6, s * 0.6));
  }
  return drawn(grass, ';fill-opacity:.7') + drawn(petals) + drawn(middles);
}

/** `n` blades of tall grass growing up from the foot of a box `gw` by `gh` px. */
function tallGrass(r, gw, gh, n) {
  let blades = '';
  for (let i = 0; i < n; i++) {
    const x = r() * gw;
    const bh = gh * between(r, 0.35, 1);
    const lean = between(r, -gh * 0.12, gh * 0.12);
    blades += `<path d="M${fx(x - 3)} ${fx(gh)}Q${fx(x + lean * 0.4 - 1.2)} ${fx(gh - bh * 0.5)} ${fx(x + lean)} ${fx(gh - bh)}Q${fx(x + lean * 0.4 + 2)} ${fx(gh - bh * 0.5)} ${fx(x + 3)} ${fx(gh)}Z" style="fill:${r() < 0.5 ? '#4f9a35' : '#7cc24a'}"/>`;
  }
  return blades;
}

/** What the near meadow is painted with, lighter further off. */
const MEADOW_GREEN =
  '<linearGradient id="meadow-meadow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b7e061"/><stop offset="1" stop-color="#6fb543"/></linearGradient>';

/** A cloud drifting from side to side in a square of `size` px: its top left at (x, y), `w` x `h` px. */
const drifting = (size, x, y, w, h, drawing) =>
  el(
    'meadow-shape meadow-float',
    {
      left: `${fx(x)}px`,
      top: `${fx(y)}px`,
      width: `${fx(w)}px`,
      height: `${fx(h)}px`,
      '--dx': `${fx(size * 0.04)}px`,
      '--dy': '0px',
      '--d': '7s',
    },
    drawing
  );

// ---------------- small helpers ----------------

let drawings = 0;
/** Give what's in a drawing (its gradients and clip paths) ids that no other drawing on the page has: they end in its number. */
function own(html, n = ++drawings) {
  return html.replace(/( id="|url\(#|href="#)([\w-]+)/g, `$1$2-${n}`);
}

/** An angle for CSS: 12.345 -> "12.35deg". */
const deg = (d) => `${fx(d)}deg`;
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
/** A number cut to 2 decimals, to keep the HTML short. */
const fx = (n) => Math.round(n * 100) / 100;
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
/** An absolutely positioned element with CSS variables for its animation. */
function el(cls, vars, inner = '') {
  const style = Object.entries(vars)
    .map(([k, v]) => `${k}:${v}`)
    .join(';');
  return `<div class="${cls}" style="${style}">${inner}</div>`;
}
/** Timing variables: duration (s) and a negative delay so elements start out of step. */
function timing(rand, min, max) {
  const d = min + rand() * (max - min);
  return { '--d': `${fx(d)}s`, '--delay': `${fx(-rand() * d)}s` };
}
/** A random number from a to b. */
const between = (r, a, b) => a + r() * (b - a);
/** One of a list, at random. */
const pick = (r, list) => list[Math.floor(r() * list.length)];
/** An SVG as big as the scene, drawn in its pixels. */
const screen = (inner, cls = 'meadow-full') =>
  `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="meadow ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#93c7f5, #d3eaff)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'cloud', name: { en: 'Cloud', es: 'Nube' }, draw: (s) => cloud(s) },
  {
    id: 'orange-butterfly',
    name: { en: 'Orange butterfly', es: 'Mariposa naranja' },
    draw: (s) => butterfly(s, 0),
  },
  {
    id: 'hills',
    name: { en: 'Rolling hills', es: 'Colinas' },
    fills: true,
    wide: true,
    draw: (w, h) => hills(w, h),
  },
  { id: 'white-flower', name: { en: 'White flower', es: 'Flor blanca' }, draw: (s) => flower(s) },
  { id: 'pink-flower', name: { en: 'Pink flower', es: 'Flor rosa' }, draw: (s) => flower(s, '#f7a8c8') },
  {
    id: 'patch',
    name: { en: 'Flowers in the grass', es: 'Flores en la hierba' },
    fills: true,
    wide: true,
    draw: (w, h) => patch(w, h),
  },
  { id: 'pink-butterfly', name: { en: 'Pink butterfly', es: 'Mariposa rosa' }, draw: (s) => butterfly(s, 2) },
  {
    id: 'white-butterfly',
    name: { en: 'White butterfly', es: 'Mariposa blanca' },
    draw: (s) => butterfly(s, 1),
  },
  {
    id: 'yellow-flower',
    name: { en: 'Yellow flower', es: 'Flor amarilla' },
    draw: (s) => flower(s, '#ffe066'),
  },
  { id: 'lilac-flower', name: { en: 'Lilac flower', es: 'Flor lila' }, draw: (s) => flower(s, '#cdb0f5') },
  {
    id: 'tall-grass',
    name: { en: 'Tall grass', es: 'Hierba alta' },
    fills: true,
    wide: true,
    draw: (w, h) => grass(w, h),
  },
  { id: 'tuft', name: { en: 'Tuft of grass', es: 'Mata de hierba' }, draw: (s) => tuft(s) },
  {
    id: 'wisps',
    name: { en: 'Wisps of cloud', es: 'Jirones de nube' },
    fills: true,
    draw: (w, h) => wisps(w, h),
  },
];
