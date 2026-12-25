/*! Sunflower, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A field of sunflowers running back to a farm on the horizon at sunrise, its
// rows moving in the wind, and great ones nodding close by. It's all SVG, moved
// by CSS.
//
// To use it in a project of your own, copy this file and sunflower.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="sunflower.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, sunflower } from './sunflower.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = sunflower(240); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, sunflower, sunflowerPlant, field, barn, sun,
// cloud, leaf, farm, petals.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(29), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="sunflower sunflower-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Sunflower: a field of sunflowers running back to a farm on the horizon at
 * sunrise, the rows moving in the wind, great ones nodding close by.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const hy = H * (wide ? 0.6 : 0.565); // the horizon
  const up = (y) => fx((hy / H) * 100 * y); // a height in the sky as a % of the window: 1 is the horizon
  let h =
    SUNNY +
    el('sunflower-glow', {
      background: `radial-gradient(circle at 62% ${up(0.72)}%, rgba(255, 236, 170, 0.95), rgba(255, 214, 120, 0.4) 26%, transparent 52%), linear-gradient(#bfe3f5, #e6f2ea ${up(0.45)}%, #fff1c4 ${up(0.85)}%, #ffe0a0 ${up(1)}%)`,
    });
  // the sun, its light swelling round it
  const [sx, sy, sr] = [W * 0.62, hy * 0.86, M * 0.075];
  h += sprite(
    'sunflower-sunlight',
    sx - sr * 2.4,
    sy - sr * 2.4,
    sr * 4.8,
    sr * 4.8,
    '-24 -24 48 48',
    SUNLIGHT
  );
  h += sprite('', sx - sr, sy - sr, sr * 2, sr * 2, '-10 -10 20 20', SUN);
  // clouds going by: [x, y (of the sky), length]
  for (const [x, y, w] of [
    [0.22, 0.2, 0.4],
    [0.86, 0.32, 0.34],
    [0.3, 0.62, 0.3],
    [0.7, 0.1, 0.26],
  ]) {
    const cw = M * w;
    h += sprite(
      'sunflower-float',
      W * x - cw / 2,
      hy * y - cw * 0.24,
      cw * 1.06,
      cw * 0.26,
      `0 ${fx(-cw * 0.24)} ${fx(cw * 1.06)} ${fx(cw * 0.26)}`,
      flatFooted(cw),
      { '--dx': `${fx(M * between(r, 0.1, 0.18))}px`, '--dy': '0px', ...timing(r, 22, 32) }
    );
  }
  // hills, and the farm's barn and silo
  let back =
    land(
      [
        [0, hy - M * 0.03],
        [W * 0.25, hy - M * 0.07],
        [W * 0.55, hy - M * 0.025],
        [W * 0.8, hy - M * 0.06],
        [W, hy - M * 0.03],
      ],
      W,
      H,
      '#c9cf8a'
    ) +
    land(
      [
        [0, hy - M * 0.01],
        [W * 0.4, hy - M * 0.03],
        [W, hy - M * 0.005],
      ],
      W,
      H,
      '#b3bd66'
    ) +
    put(BARN, W * (wide ? 0.555 : 0.2), hy - M * 0.018, (M * 0.12) / 40) +
    land(
      [
        [0, hy],
        [W * 0.5, hy - M * 0.008],
        [W, hy],
      ],
      W,
      H,
      '#7f9f3c'
    );
  // the field, its nearest rows moving in the wind
  const field = sunField(r, W, H, hy, M);
  h += strip(W, H, back + field.still, hy - M * 0.11);
  // (the moving rows are a little wider than the window, so no edge shows)
  field.moving.forEach(([y, s, art], i) => {
    const top = y - s * 1.1;
    const tall = s * 2.4;
    h += sprite(
      'sunflower-row',
      -s,
      top,
      W + s * 2,
      tall,
      `${fx(-s)} ${fx(top)} ${fx(W + s * 2)} ${fx(tall)}`,
      art,
      { '--by': `${fx(s * 0.12)}px`, '--delay': `${fx(-i * 0.7)}s` }
    );
  });
  h += strip(W, H, field.leaves, field.from);
  // the near ones, turned our way: [x, y, size, lean]
  const near = wide
    ? [
        [0.06, 0.62, 0.24, 8],
        [0.95, 0.66, 0.26, -8],
        [0.2, 0.88, 0.2, 4],
        [0.82, 0.92, 0.19, -4],
      ]
    : [
        [0.05, 0.74, 0.27, 10],
        [0.99, 0.685, 0.24, -8],
        [0.88, 0.935, 0.25, -6],
        [0.2, 0.965, 0.22, 4],
      ];
  layout.sunflower = { sun: [sx, sy, sr], heads: near.map(([x, y, k]) => [W * x, H * y, M * k]) };
  for (const [x, y, k, a] of near) {
    const R = M * k;
    // (the stalk and leaves only as far as the window goes)
    const below = Math.min(R * 2.4, Math.max(R * 1.1, H - H * y + 6));
    // it nods about a point down its stalk
    h += sprite(
      'sunflower-sway',
      W * x - R * 1.1,
      H * y - R * 1.1,
      R * 2.2,
      R * 1.1 + below,
      `${fx(-R * 1.1)} ${fx(-R * 1.1)} ${fx(R * 2.2)} ${fx(R * 1.1 + below)}`,
      `<g transform="rotate(${a})">${sunPlant(r, R)}</g>`,
      {
        'transform-origin': `${fx(R * 1.1)}px ${fx(R * 3)}px`,
        '--turn': '2.6deg',
        '--d': `${fx(between(r, 3.4, 5))}s`,
        '--delay': `${fx(-r() * 6)}s`,
      }
    );
  }
  // petals on the wind
  for (let i = 0; i < 6; i++)
    h += drifter(
      r,
      {
        x: between(r, 4, 94),
        size: between(r, 2.6, 3.8),
        fall: [12, 20],
        sway: [3, 5],
        swayX: between(r, 3, 7),
        turn: [between(r, -60, 0), between(r, 40, 120)],
        inner: 'sunflower-tumble',
      },
      `<svg viewBox="-10 -10 20 20"><path d="${PETAL}" style="fill:${pick(r, ['#ffc21f', '#f0a012'])}"/></svg>`
    );
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The sun flares,
 * and every big flower throws its petals out in a ring, while more stream by on
 * the wind.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.sunflower-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 2.5);
  const layer = document.createElement('div');
  layer.className = 'sunflower-win';
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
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

/** Win: the sun flares, and every big flower throws its petals out in a ring while more stream by on the wind. */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  const { sun, heads } = layout.sunflower;
  const S = sun[2] * 13;
  let h = el('sunflower-flare', {
    left: `${fx(sun[0] - S / 2)}px`,
    top: `${fx(sun[1] - S / 2)}px`,
    width: `${fx(S)}px`,
    height: `${fx(S)}px`,
  });
  heads.forEach(([x, y, R], i) => {
    // two rings of petals from each flower, as one turning picture apiece
    for (let k = 0; k < 2; k++) {
      const Q = R * (1.9 + k * 0.5);
      let petals = '';
      const n = 14;
      for (let j = 0; j < n; j++) {
        const [px, py] = go(0, 0, (j * 360) / n + between(r, -7, 7), Q * between(r, 0.72, 0.9));
        petals += `<path d="${PETAL}" transform="translate(${fx(px)} ${fx(py)}) rotate(${fx((j * 360) / n + between(r, -40, 40))}) scale(${fx((R * between(r, 0.3, 0.44)) / 20)})" style="fill:${pick(r, ['#ffd84d', '#ff9a1f', '#ffe98f', '#f2711c'])}"/>`;
      }
      h += sprite(
        'sunflower-bloom',
        x - Q,
        y - Q,
        Q * 2,
        Q * 2,
        `${fx(-Q)} ${fx(-Q)} ${fx(Q * 2)} ${fx(Q * 2)}`,
        petals,
        {
          '--spin': deg(k ? -80 : 80),
          '--t': `${fx(0.1 + i * 0.22 + k * 0.85)}s`,
        }
      );
    }
  });
  for (let i = 0; i < 22; i++) {
    const s = M * between(r, 0.05, 0.085);
    h += sprite(
      'sunflower-gust',
      -s * 2,
      H * between(r, 0.1, 0.95),
      s,
      s,
      '-10 -10 20 20',
      `<path d="${PETAL}" style="fill:${pick(r, ['#ffc21f', '#ff9a1f', '#f2711c'])}"/>`,
      {
        '--dx': `${fx(W + s * 5)}px`,
        '--dy': `${fx(-H * between(r, 0.05, 0.3))}px`,
        '--spin': deg(between(r, 300, 700)),
        '--d': `${fx(between(r, 1.3, 2))}s`,
        '--t': `${fx(0.1 + r() * 1.7)}s`,
      }
    );
  }
  return h;
}

// ---------------- one thing at a time ----------------

/** A sunflower's face, `size` px across, nodding. Another `seed` sets its petals another way. */
export const sunflower = (size, seed = 29) =>
  box(size, size, SUNNY + nodding(size, size / 2, size / 2, sunHead(seeded(seed), size * 0.485)));

/** A sunflower on its stalk with two leaves, in a square of `size` px, nodding. */
export const sunflowerPlant = (size, seed = 7) =>
  box(size, size, SUNNY + nodding(size, size * 0.5, size * 0.3, sunPlant(seeded(seed), size * 0.285)));

/** The field of sunflowers, filling a box of `w` x `h` px below a strip of sky, its nearest rows moving in the wind. */
export function field(w, h, seed = 29) {
  const hy = Math.max(h * 0.2, h - w * 1.3); // the horizon
  // (it runs on below the box, so that its nearest rows are at the bottom)
  const rows = sunField(seeded(seed), w, hy + (h - hy) * 1.5, hy, Math.min(w, h * 1.15));
  let out = strip(w, h, rows.still, hy - h * 0.1);
  rows.moving.forEach(([y, s, drawing], i) => {
    const [top, wide, tall] = [y - s * 1.1, w + s * 2, s * 2.4];
    out += sprite('sunflower-row', -s, top, wide, tall, [-s, top, wide, tall].map(fx).join(' '), drawing, {
      '--by': `${fx(s * 0.12)}px`,
      '--delay': `${fx(-i * 0.7)}s`,
    });
  });
  if (rows.from < h - 1) out += strip(w, h, rows.leaves, rows.from);
  return box(w, h, out, 'sunflower-cut');
}

/** The barn and its silo, in a square of `size` px. */
export const barn = (size) => box(size, size, screen(put(BARN, size * 0.4, size * 0.78, size / 53)));

/** The sun coming up, in a square of `size` px, its light swelling round it. */
export const sun = (size) =>
  box(
    size,
    size,
    SUNNY +
      sprite('sunflower-sunlight', 0, 0, size, size, '-24 -24 48 48', SUNLIGHT) +
      sprite('', size * 0.292, size * 0.292, size * 0.416, size * 0.416, '-10 -10 20 20', SUN)
  );

/** A cloud in a square of `size` px, drifting from side to side. */
export const cloud = (size) =>
  box(
    size,
    size,
    sprite(
      'sunflower-float',
      0,
      0,
      size,
      size,
      `0 0 ${fx(size)} ${fx(size)}`,
      put(flatFooted(100), size * 0.05, size * 0.58, size * 0.0086),
      {
        '--dx': `${fx(size * 0.05)}px`,
        '--dy': '0px',
        '--d': '7s',
      }
    )
  );

/** One big leaf, `size` px long, swaying about its stalk. */
export const leaf = (size) => box(size, size, nodding(size, size / 2, size * 0.97, sunLeaf(size * 0.94)));

/** The farm on its hills, across a box of `w` x `h` px. */
export function farm(w, h) {
  const M = Math.min(w, h * 2.2);
  const hy = Math.min(h, h / 2 + M * 0.17);
  const hills = [
    ['#c9cf8a', [0.1, 0.2, 0.08, 0.17, 0.1]],
    ['#b3bd66', [0.05, 0.1, 0.11, 0.06, 0.03]],
  ].map(([colour, heights]) =>
    land(
      heights.map((t, i) => [(w * i) / 4, hy - M * t]),
      w,
      h,
      colour
    )
  );
  return box(
    w,
    h,
    screen(hills.join('') + put(BARN, w * 0.46, hy - M * 0.05, (M * 0.24) / 40)),
    'sunflower-cut'
  );
}

/** Petals on the wind, coming down through a box of `w` x `h` px. */
export function petals(w, h, seed = 3) {
  const r = seeded(seed);
  const n = Math.round(6 + (4 * Math.max(w, h)) / Math.min(w, h));
  let out = '';
  for (let i = 0; i < n; i++)
    out += drifter(
      r,
      {
        x: ((i * 0.618) % 1) * 92, // (spread about)
        size: between(r, 11, 18),
        y0: '-20cqmin',
        y1: 'calc(100cqh + 4cqmin)',
        fall: [7, 12],
        sway: [2.5, 4.5],
        swayX: between(r, 4, 9),
        turn: [between(r, -60, 0), between(r, 60, 160)],
        inner: 'sunflower-tumble',
      },
      `<svg viewBox="-10 -10 20 20"><path d="${PETAL}" style="fill:${['#ffc21f', '#f0a012', '#ff9a1f'][i % 3]}"/></svg>`
    );
  return box(w, h, out, 'sunflower-cut');
}

// ---------------- how they're drawn ----------------

/**
 * Something drifting across the screen: it travels from --y0 to --y1 (falling
 * or rising) while it sways and turns (`inner`: sunflower-xsway, or sunflower-tumble for
 * something that flips over as it goes). One element, two animations (see
 * .sunflower-fall in sunflower.css). --rs is where it rests when motion
 * is reduced.
 */
function drifter(
  r,
  {
    x,
    size,
    y0 = '-12cqh',
    y1 = '112cqh',
    fall,
    sway,
    swayX,
    turn = [0, 0],
    inner = 'sunflower-xsway',
    op = 1,
  },
  svg
) {
  const r0 = turn[0];
  const r1 = turn[1];
  return el(
    `sunflower-fall ${inner}`,
    {
      left: `${fx(x)}%`,
      width: `${fx(size)}cqmin`,
      height: `${fx(size)}cqmin`,
      ...(op < 1 && { opacity: fx(op) }), // depth: nothing here animates opacity, so this sticks
      '--y0': y0,
      '--y1': y1,
      '--rs': fx(r()),
      ...timing(r, fall[0], fall[1]),
      '--sx': `${fx(swayX)}cqmin`,
      '--r0': deg(r0),
      '--r1': deg(r1),
      '--sd': `${fx(between(r, sway[0], sway[1]))}s`,
      '--sdelay': `${fx(-r() * sway[1])}s`,
    },
    svg
  );
}

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

/** A number cut to one decimal: enough for small shapes there are hundreds of, and half the text. */
const tenth = (n) => Math.round(n * 10) / 10;

/**
 * A sunflower's face about (0, 0), R from its middle to its petals' tips: two
 * rings of petals, and its seeds, set in spirals as real ones are.
 */
function sunHead(r, R) {
  const Rs = R * 0.5; // the seeds' disc
  let s = '';
  // the rings of petals: [how many, half a step round or not, length, half their width, colours, the crease's colour]
  for (const [n, off, length, w, cols, crease] of [
    [19, 0.5, 0.5, 0.115, ['#e88d08', '#dd7d06', '#f09a12'], null],
    [21, 0, 0.47, 0.115, ['#ffc21f', '#ffb60f', '#ffcf3f'], '#d97f05'],
  ]) {
    for (let k = 0; k < n; k++) {
      const len = R * length * between(r, 0.86, 1);
      const b = R * w;
      s +=
        `<g transform="rotate(${fx(((k + off) * 360) / n + between(r, -4, 4))})"><path d="M0 ${fx(-Rs * 0.8)}C${fx(-b)} ${fx(-Rs - len * 0.25)} ${fx(-b * 0.8)} ${fx(-Rs - len * 0.72)} 0 ${fx(-Rs - len)}C${fx(b * 0.8)} ${fx(-Rs - len * 0.72)} ${fx(b)} ${fx(-Rs - len * 0.25)} 0 ${fx(-Rs * 0.8)}Z" style="fill:${pick(r, cols)}"/>` +
        (crease
          ? `<path d="M0 ${fx(-Rs)}V${fx(-Rs - len * 0.8)}" style="stroke:${crease};stroke-opacity:.5;stroke-width:${fx(R * 0.008)}"/>`
          : '') +
        '</g>';
    }
  }
  s += `<circle r="${fx(Rs * 1.04)}" style="fill:#4a2708"/><circle r="${fx(Rs)}" style="fill:url(#sunflower-seeds)"/>`;
  const SEEDS = 210;
  const kinds = { '#a8a03a': '', '#8a4d14': '', '#e39a0c': '' }; // green in the middle, brown, gold at the rim
  for (let k = 1; k <= SEEDS; k++) {
    const q = Math.sqrt(k / SEEDS);
    const a = k * 2.39996; // the golden angle, in radians
    kinds[q > 0.72 ? '#e39a0c' : q > 0.36 ? '#8a4d14' : '#a8a03a'] += ring(
      Math.cos(a) * Rs * q * 0.97,
      Math.sin(a) * Rs * q * 0.97,
      (Rs / Math.sqrt(SEEDS)) * (0.5 + q * 0.42)
    );
  }
  for (const [c, d] of Object.entries(kinds)) s += `<path d="${d}" style="fill:${c}"/>`;
  return s;
}

/** A big heart-shaped leaf growing up from (0, 0), L long. */
const sunLeaf = (L) =>
  `<path d="M0 0C${fx(-L * 0.5)} ${fx(-L * 0.06)} ${fx(-L * 0.44)} ${fx(-L * 0.6)} 0 ${fx(-L)}Z" style="fill:#6fae3c"/><path d="M0 0C${fx(L * 0.5)} ${fx(-L * 0.06)} ${fx(L * 0.44)} ${fx(-L * 0.6)} 0 ${fx(-L)}Z" style="fill:#4f8f2b"/><path d="M0 0V${fx(-L * 0.94)}M${fx(-L * 0.28)} ${fx(-L * 0.42)}L0 ${fx(-L * 0.12)}L${fx(L * 0.28)} ${fx(-L * 0.42)}M${fx(-L * 0.2)} ${fx(-L * 0.64)}L0 ${fx(-L * 0.4)}L${fx(L * 0.2)} ${fx(-L * 0.64)}" style="fill:none;stroke:#a9d672;stroke-width:${fx(L * 0.018)};stroke-linecap:round"/>`;

const PETAL = 'M0 10C-7 3 -5 -6 0 -10C5 -6 7 3 0 10Z';

/** What the seeds and the sun are painted with. */
const SUNNY = defs(
  rad('sunflower-seeds', [
    [0, '#7d7a22'],
    [0.35, '#6b4413'],
    [0.7, '#4a2708'],
    [1, '#5a3410'],
  ]) +
    rad('sunflower-sunny', [
      [0, '#fffdf0'],
      [0.5, '#fff0b8'],
      [1, '#ffd766'],
    ])
);

// The sun, 20 across, and the light round it, 46 across, both about (0, 0).
const SUN = '<circle r="10" style="fill:url(#sunflower-sunny)"/>';

const SUNLIGHT =
  '<circle r="23" style="fill:#fff4c9;fill-opacity:.32"/><circle r="17.5" style="fill:#fff4c9;fill-opacity:.4"/>';

/** A barn with a silo beside it, standing on (0, 0), about 27 tall. */
const BARN =
  '<path d="M-16 0V-16L-10 -24H10L16 -16V0Z" style="fill:#c8503a"/><path d="M-18.5 -15L-11 -26.5H11L18.5 -15L15.6 -14.6L10 -23.2H-10L-15.6 -14.6Z" style="fill:#8b6a60"/><path d="M-6 -.65V-11H6V-.65ZM-6 -11L6 -.65M6 -11L-6 -.65" style="fill:#a83c2a;stroke:#fff7e6;stroke-width:1.3"/><path d="M20 0V-27A5 5 0 0 1 30 -27V0Z" style="fill:#e4ddcf"/><path d="M26.5 0V-27H30V0Z" style="fill:#cfc6b4"/><path d="M20 -20.5H30M20 -13.5H30M20 -6.5H30" style="stroke:#b9ae9a;stroke-width:.6"/><path d="M20 -27A5 5 0 0 1 30 -27Z" style="fill:#9aa3ab"/>';

/** A cloud `w` long with a flat foot, from (0, 0) to the right, as a path. */
const flatFooted = (w) =>
  `<path d="M0 0q${fx(w * 0.06)} ${fx(-w * 0.09)} ${fx(w * 0.2)} ${fx(-w * 0.07)}q${fx(w * 0.08)} ${fx(-w * 0.13)} ${fx(w * 0.26)} ${fx(-w * 0.07)}q${fx(w * 0.12)} ${fx(-w * 0.08)} ${fx(w * 0.22)} ${fx(w * 0.03)}q${fx(w * 0.2)} ${fx(-w * 0.03)} ${fx(w * 0.3)} ${fx(w * 0.11)}Z" style="fill:#fff;fill-opacity:.85"/>`;

/** A great sunflower turned our way, its head about (0, 0) and R from its middle to its petals' tips, on a stalk with two leaves. */
const sunPlant = (r, R) =>
  `<path d="M0 0Q${fx(R * 0.1)} ${fx(R)} ${fx(-R * 0.05)} ${fx(R * 2.4)}" style="fill:none;stroke:#4f8f2b;stroke-width:${fx(R * 0.12)}"/><g transform="translate(0 ${fx(R * 1.25)}) rotate(-62)">${sunLeaf(R * 1.05)}</g><g transform="translate(0 ${fx(R * 1.45)}) rotate(66)">${sunLeaf(R * 0.95)}</g>${sunHead(r, R)}`;

/**
 * A field of sunflowers from the horizon (hy) down, W px across: rows of them,
 * small and pale far off, bigger as they come, and the leaves of the nearest.
 * Returns { still: a drawing of the far rows, moving: the three nearest rows,
 * each [y, flower size, drawing], leaves: what's in front of those, from: how
 * far down that starts }. M: what the sizes are parts of.
 */
function sunField(r, W, H, hy, M) {
  const ROWS = 9;
  const rows = [];
  for (let j = 0; j < ROWS; j++) {
    const t = j / (ROWS - 1);
    const y = hy + M * 0.012 + (H - hy) * 0.62 * t ** 1.7;
    const s = M * (0.022 + 0.105 * t ** 1.3);
    let [stalks, petals, faces] = ['', '', ''];
    // three flowers for the row, each turned its own way, used over and over
    // (their outlines are measured from point to point, so they can go anywhere)
    const looks = [0.92, 1, 1.1].map((k, v) => {
      const q = (s * k) / 20;
      const tips = t < 0.5 ? 8 : 12; // (fewer petals far off, where they can't be counted)
      const star = Array.from({ length: tips * 2 }, (_, i) =>
        go(0, 0, v * 9 + (i * 180) / tips, q * (i % 2 ? 9 : 12.8))
      );
      const [first, ...rest] = star;
      let [ax, ay] = first;
      let outline = '';
      for (const [x, y] of rest) {
        outline += `l${tenth(x - ax)} ${tenth(y - ay)}`;
        [ax, ay] = [ax + tenth(x - ax), ay + tenth(y - ay)];
      }
      const leaf = [-9, -8, -14, 1, 8, 6, 14, 3, 6, 3, 14, -3, -5, -9, -14, -1].map((n) => tenth(n * q));
      return {
        // its petals, with the flower's middle at that place...
        star: ([x, y]) => `M${tenth(x + first[0])} ${tenth(y + first[1])}${outline}Z`,
        // ...its stalk and leaves...
        stalk: ([x, y]) =>
          `M${tenth(x - q * 1.5)} ${tenth(y)}h${tenth(q * 3)}v${tenth(q * 26)}h${tenth(-q * 3)}ZM${tenth(x)} ${tenth(y + q * 16)}q${leaf.join(' ')}Z`,
        // ...and its dark middle
        face: ([x, y]) => ring(tenth(x), tenth(y), tenth(q * 5.4)),
      };
    });
    for (let x = -s + (j % 2) * s * 0.55; x < W + s * 2; x += s * 1.12) {
      const at = [x + between(r, -s, s) * 0.12, y - s * 0.35 + between(r, -s, s) * 0.1];
      const { star, stalk, face } = pick(r, looks);
      stalks += stalk(at);
      petals += star(at);
      faces += face(at);
    }
    const ground = `<rect x="${fx(-s)}" y="${fx(y)}" width="${fx(W + s * 2)}" height="${fx(H - y)}" style="fill:${mix('#8aa844', '#4d7a28', t)}"/>`;
    rows.push([
      y,
      s,
      `${j > ROWS - 4 ? '' : ground}<path d="${stalks}" style="fill:${mix('#7d9c3e', '#41701f', t)}"/><path d="${petals}" style="fill:${mix('#ffd24d', '#ffc21f', t)}"/><path d="${faces}" style="fill:${mix('#9a6a2a', '#5a3410', t)}"/>`,
    ]);
  }
  const near = rows.splice(ROWS - 3);
  const still = `${rows.map((row) => row[2]).join('')}<path d="M0 ${fx(near[0][0])}H${fx(W)}V${fx(H)}H0Z" style="fill:${mix('#8aa844', '#4d7a28', 0.8)}"/>`;
  // the leaves of the nearest row, over the foot of its stalks and down to the bottom
  const [y, s] = near[2];
  const from = y + s * 0.5;
  let leaves = '';
  for (let j = 0, at = from + s * 0.5; at < H + s; j++, at += s * 0.42) {
    let d = '';
    for (let x = ((j % 3) * s) / 3 - s; x < W + s; x += s)
      d += `M${tenth(x)} ${tenth(at)}q${[-0.62, -0.02, -0.72, -0.52, 0.62, 0, 0.72, 0.52, 0, -0.5, 0.66, -0.56, 0.02, 0.56, -0.66, 0.56].map((n) => tenth(n * s)).join(' ')}Z`;
    leaves += `<path d="${d}" style="fill:${['#3f6d1e', '#4b7d27', '#456f22'][j % 3]}"/>`;
  }
  return { still, moving: near, leaves, from };
}

/** A drawing in a square of `size` px that nods about a point below it. (x, y): where the drawing's own (0, 0) goes. */
const nodding = (size, x, y, drawing) =>
  sprite('sunflower-xsway', 0, 0, size, size, `${fx(-x)} ${fx(-y)} ${fx(size)} ${fx(size)}`, drawing, {
    'transform-origin': `50% ${y > size * 0.9 ? 97 : 150}%`,
    '--turn': y > size * 0.9 ? '4deg' : '2.2deg',
    '--d': '4.2s',
    '--delay': '-1s',
  });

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
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** A number cut to 2 decimals, to keep the HTML short. */
const fx = (n) => Math.round(n * 100) / 100;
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
/** An angle for CSS: 12.345 -> "12.35deg". */
const deg = (d) => `${fx(d)}deg`;
/** One of a list, at random. */
const pick = (r, list) => list[Math.floor(r() * list.length)];
/** An SVG as big as the scene, drawn in its pixels. */
const screen = (inner, cls = 'sunflower-full') =>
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
/** Two colours ('#rrggbb') mixed: t = 0 is all a, 1 all b. */
function mix(a, b, t) {
  const A = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const B = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `#${A.map((v, i) =>
    Math.round(v + (B[i] - v) * t)
      .toString(16)
      .padStart(2, '0')
  ).join('')}`;
}
/** A lumpy line through points [[x, y]...]: smooth, passing between them. */
function lumps(pts) {
  let d = `M${fx(pts[0][0])} ${fx(pts[0][1])}`;
  for (let i = 1; i < pts.length - 1; i++) {
    d += `Q${fx(pts[i][0])} ${fx(pts[i][1])} ${fx((pts[i][0] + pts[i + 1][0]) / 2)} ${fx((pts[i][1] + pts[i + 1][1]) / 2)}`;
  }
  const last = pts[pts.length - 1];
  return `${d}L${fx(last[0])} ${fx(last[1])}`;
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
function defs(inner) {
  return `<svg style="position:absolute;width:0;height:0"><defs>${inner}</defs></svg>`;
}
/** A circle as path commands, so many can share one <path>. */
const ring = (x, y, q) =>
  `M${fx(x - q)} ${fx(y)}a${fx(q)} ${fx(q)} 0 1 1 ${fx(q * 2)} 0a${fx(q)} ${fx(q)} 0 1 1 ${fx(-q * 2)} 0`;
/** An SVG in the scene's own pixels, but only its part from `top` down to `bottom`: the phone needn't keep a picture of the rest. */
const strip = (W, H, inner, top, bottom = H) => {
  const y = Math.max(0, Math.floor(top));
  const h = Math.ceil(bottom) - y;
  return `<svg style="position:absolute;left:0;top:${y}px;width:100%;height:${h}px" viewBox="0 ${y} ${fx(W)} ${h}" preserveAspectRatio="none">${inner}</svg>`;
};
/**
 * Ground right across the screen, W x H: a lumpy top edge through `pts`
 * ([x, y] from x = 0 to W), run on past both sides of the screen (or it would
 * curl down at the corners), and filled down to the bottom.
 */
function land(pts, W, H, colour) {
  const past = W * 0.15;
  const all = [[-past, pts[0][1]], ...pts, [W + past, pts[pts.length - 1][1]]];
  return `<path d="${lumps(all)}V${fx(H + 6)}H${fx(-past)}Z" style="fill:${colour}"/>`;
}
/** A point `d` away from (x, y) in direction `a` (degrees, 0 is up, clockwise). */
const go = (x, y, a, d) => [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="sunflower ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#bfe3f5, #e6f2ea 45%, #fff1c4)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'sunflower', name: { en: 'Sunflower', es: 'Girasol' }, draw: (s) => sunflower(s) },
  {
    id: 'plant',
    name: { en: 'Sunflower on its stalk', es: 'Girasol con su tallo' },
    draw: (s) => sunflowerPlant(s),
  },
  {
    id: 'field',
    name: { en: 'Field of sunflowers', es: 'Campo de girasoles' },
    fills: true,
    wide: true,
    draw: (w, h) => field(w, h),
  },
  { id: 'barn', name: { en: 'Barn and silo', es: 'Granero y silo' }, draw: (s) => barn(s) },
  { id: 'sun', name: { en: 'Morning sun', es: 'Sol de la mañana' }, draw: (s) => sun(s) },
  {
    id: 'petals',
    name: { en: 'Petals on the wind', es: 'Pétalos al viento' },
    fills: true,
    wide: true,
    draw: (w, h) => petals(w, h),
  },
  { id: 'cloud', name: { en: 'Cloud', es: 'Nube' }, draw: (s) => cloud(s) },
  { id: 'leaf', name: { en: 'Sunflower leaf', es: 'Hoja de girasol' }, draw: (s) => leaf(s) },
  {
    id: 'farm',
    name: { en: 'Farm on the hills', es: 'Granja en las colinas' },
    fills: true,
    wide: true,
    draw: (w, h) => farm(w, h),
  },
];
