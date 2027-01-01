/*! Night Red, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A camp under the stars in dim reds on black, for looking at in the dark: a
// tent with its lamp on, a telescope, a fox asleep, an observatory and three
// groups of stars from the real sky. It keeps still until its win. It's all
// SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and night-red.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="night-red.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, fox } from './night-red.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = fox(200); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, tent, burnHigher, telescope, fox, dome, moon,
// stars, milkyWay, meteors, pines.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(61), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="night-red night-red-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Night Red: a camp under the stars, on a night with a thin moon. A tent with
 * its lamp on, a telescope, a fox asleep and an observatory on the far hill,
 * all in dim reds. Nothing moves and nothing is bright.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const small = H < 500;
  const q = wide ? M : Math.min(M, H * 0.62); // (in a square window the camp is smaller, to see the observatory over it)
  const ground = H * (wide ? 0.86 : 0.89);
  // the sky: black, but for the last of the light behind the hills
  let h =
    defs(redPaint()) +
    el('night-red-glow', {
      background: `linear-gradient(#000 ${wide ? 58 : 66}%, #1d0402 ${wide ? 84 : 87}%)`,
    });
  // stars, most of them along the Milky Way, which crosses the sky at a slant
  const REDS = ['#d63a30', '#c23b31', '#ff5c4d'];
  let sky = starDust(r, 70, () => [r() * W, H * 0.84 * r()], [1, 2.6], [0.2, 0.5], REDS);
  const [ax, ay, bx, by] = wide
    ? [W * 0.3, H * 0.8, W * 0.72, -H * 0.05]
    : [-W * 0.1, H * 0.74, W * 1.02, H * 0.2];
  sky += starDust(
    r,
    240,
    () => {
      const t = r();
      const off = (r() + r() + r() - 1.5) * M * 0.24;
      const far = Math.hypot(bx - ax, by - ay);
      return [ax + (bx - ax) * t - ((by - ay) / far) * off, ay + (by - ay) * t + ((bx - ax) / far) * off];
    },
    [0.8, 1.8],
    [0.1, 0.34],
    REDS
  );
  const groups = wide
    ? [
        ['dipper', W * 0.055, H * 0.14, (M * 0.38) / 74, 4],
        ['queen', W * 0.075, H * 0.47, (M * 0.24) / 56, -8],
        ['hunter', W * 0.905, H * 0.36, (M * 0.3) / 72, 8],
      ]
    : [
        ['dipper', W * 0.07, H * 0.045, (M * 0.5) / 74, 5],
        ['hunter', W * 0.76, H * 0.32, (M * 0.36) / 72, 8],
        ['queen', W * 0.07, H * 0.51, (M * 0.32) / 56, -8],
      ];
  for (const [name, x, y, k, a] of groups) sky += starGroup(name, x, y, k, a);
  sky += redMoon(W * 0.8, H * (wide ? 0.15 : 0.135), M * 0.085);
  h += `${screen(sky)}<div class="night-red-nightsky"></div>`; // (the win's meteors go here)

  // the far hills with the observatory, the pines, and the camp on the near hill
  let land1 = land(
    [
      [0, ground - H * 0.055],
      [W * 0.22, ground - H * 0.085],
      [W * 0.5, ground - H * 0.03],
      [W * 0.78, ground - H * 0.07],
      [W, ground - H * 0.045],
    ],
    W,
    H,
    '#0d0201'
  );
  land1 += observatory(
    W * (wide ? 0.19 : 0.24),
    ground - H * (wide ? 0.076 : 0.077),
    q * (wide ? 0.13 : 0.17)
  );
  let pines = '';
  const sides = wide ? [0.012, 0.042, 0.08, 0.93, 0.962, 0.992, 0.52, 0.545] : [0.01, 0.07, 0.95, 1.0, 0.86];
  for (const x of sides)
    pines += darkPine(r, W * x, ground + H * 0.03, M * between(r, 0.17, 0.3) * (wide ? 1 : 1.1));
  land1 += `<path d="${pines}" style="fill:#050000"/>`;
  land1 += land(
    [
      [0, ground + H * 0.006],
      [W * 0.3, ground + H * 0.022],
      [W * 0.62, ground - H * 0.004],
      [W, ground + H * 0.014],
    ],
    W,
    H,
    '#070100'
  );
  // tufts of grass
  let grass = '';
  for (let i = 0; i < W / 26; i++) {
    const [x, y, q] = [r() * W, between(r, ground + H * 0.045, H), between(r, 4, 9)];
    grass += `M${fx(x)} ${fx(y)}l${fx(-q * 0.4)} ${fx(-q)}M${fx(x)} ${fx(y)}l${fx(q * 0.1)} ${fx(-q * 1.25)}M${fx(x)} ${fx(y)}l${fx(q * 0.5)} ${fx(-q * 0.85)}`;
  }
  land1 += `<path d="${grass}" style="fill:none;stroke:#330a06;stroke-width:1.2;stroke-linecap:round"/>`;
  const foot = ground + H * (wide ? (small ? 0.09 : 0.075) : 0.06);
  const size = q * (wide ? 0.2 : 0.27);
  // (side by side, with a little room between them)
  const scope = W * (wide ? 0.9 : 0.5) + (wide ? 0 : size * 0.96);
  const fox = scope - size * 0.73;
  const tent = fox - size * 0.84;
  // (the lamp's light on the grass)
  land1 += `<path d="${oval(tent, foot + size * 0.03, size * 0.62, size * 0.07)}" style="fill:#5c140d;fill-opacity:.4"/>`;
  land1 +=
    litTent(tent, foot, size) +
    sleepingFox(fox, foot + size * 0.06, size * 0.44) +
    stargazer(scope, foot + size * 0.02, size * 0.95);
  h += stays(strip(W, H, land1, ground - M * 0.36));
  layout.nightRed = { M, ground, groups, tent: [tent, foot, size] };
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. Still a dim one:
 * the groups of stars light up one after another, a few meteors cross the sky,
 * and the tent's lamp burns higher.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.night-red-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 1);
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
  // The win's pieces come in lots, as some go behind things in the scene. These
  // are the places of the first ones; what's left goes on top of it all.
  const places = ['.night-red-nightsky'];
  const layers = drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight).map((lot, i) => {
    // (one lot, in a layer of its own at its place)
    const layer = document.createElement('div');
    layer.className = 'night-red-win';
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
 * Night Red's win, still a dim one: the groups of stars light up one after
 * another, a few meteors cross the sky, and the lamp in the tent burns higher.
 */
function drawWin(r, W, H) {
  const { M, ground, groups, tent } = layout.nightRed;
  let sky = defs(meteorPaint());
  groups.forEach(([name, x, y, k, a], i) => {
    const { w, h } = STAR_GROUPS[name];
    const reach = Math.hypot(w, h) * k; // (however it's turned, it's in this square)
    const [left, top, across] = [x - reach * 0.3, y - reach * 0.3, reach * 1.4];
    sky += sprite(
      'night-red-starry',
      left,
      top,
      across,
      across,
      [left, top, across, across].map(fx).join(' '),
      starGroup(name, x, y, k, a, 0.8),
      { '--t': `${fx(0.25 + i * 0.5)}s` }
    );
  });
  for (let i = 0; i < 9; i++) {
    const [x, y] = [W * ((i * 0.618 + 0.1) % 1) * 1.1, ground * between(r, 0.02, 0.45)];
    sky += meteor(
      x,
      y,
      between(r, 144, 152),
      M * between(r, 0.16, 0.34),
      M * between(r, 0.5, 0.8),
      0.25 + i * 0.3
    );
  }
  return [sky, tentGlow(...tent)];
}

// ---------------- one thing at a time ----------------

/** The tent with its lamp on, `size` px across. */
export const tent = (size) =>
  box(size, size, defs(redPaint()) + screen(litTent(size / 2, size * 0.78, size * 0.76)));
/** The tent's own win: its lamp burns higher. */
export const burnHigher = (place) => lightUp(place, (size) => tentGlow(size / 2, size * 0.78, size * 0.76));

/** The telescope on its stand, `size` px high. */
export const telescope = (size) =>
  box(size, size, defs(redPaint()) + screen(stargazer(size * 0.45, size * 0.92, size * 0.84)));

/** The fox asleep, `size` px across. */
export const fox = (size) => box(size, size, screen(sleepingFox(size / 2, size * 0.68, size * 0.82)));

/** The observatory with its roof open, `size` px across. */
export const dome = (size) => box(size, size, screen(observatory(size / 2, size * 0.86, size * 0.88)));

/** The thin moon, `size` px across. */
export const moon = (size) =>
  box(size, size, defs(redPaint()) + screen(redMoon(size / 2, size / 2, size * 0.42)));

/** A group of stars from the real sky, `size` px across. name: 'dipper' (the Big Dipper), 'hunter' (Orion) or 'queen' (Cassiopeia). */
export const stars = (size, name) => box(size, size, screen(starGroup(name, ...groupPlace(size, name))));
/** Where a group of stars goes in its box, as `starGroup` takes it: [its corner, across and down; the size of its units]. */
function groupPlace(size, name) {
  const { w, h } = STAR_GROUPS[name];
  const k = (size * 0.8) / Math.max(w, h);
  return [(size - w * k) / 2, (size - h * k) / 2, k];
}
/** A group of stars' own win: it lights up. */
const shine = (name) => (place) =>
  lightUp(place, (size) =>
    sprite(
      'night-red-starry',
      0,
      0,
      size,
      size,
      `0 0 ${fx(size)} ${fx(size)}`,
      starGroup(name, ...groupPlace(size, name), 0, 1),
      { '--t': '0s' }
    )
  );

/** Lay something brighter over a thing for as long as a win takes. html: a function that gives it, for the thing's size in px. */
function lightUp(place, html) {
  const thing = place.querySelector('.night-red');
  if (!thing || 'win' in thing.dataset || still()) return;
  thing.dataset.win = ''; // (playing)
  const layer = document.createElement('div');
  layer.className = 'night-red-win';
  layer.innerHTML = own(html(thing.clientWidth));
  thing.append(layer);
  onTheBeat(layer.getAnimations({ subtree: true }));
  setTimeout(() => {
    layer.remove();
    delete thing.dataset.win;
  }, WIN_MS + 100);
}

/** The Milky Way, crossing a black sky, filling a box of `w` x `h` px. */
export function milkyWay(w, h) {
  const r = seeded(12);
  const way = Math.max(w, h);
  const reach = Math.hypot(w, h);
  const lean = Math.atan2(h, w);
  /** Gives spots along the Milky Way, which is `thin` (a part of the box) from side to side: more of them near its middle. */
  const spot = (thin) => () => {
    const t = (r() - 0.5) * reach * 1.1;
    const off = (r() + r() + r() - 1.5) * way * thin;
    return [
      w / 2 + t * Math.cos(lean) + off * Math.sin(lean),
      h / 2 - t * Math.sin(lean) + off * Math.cos(lean),
    ];
  };
  const REDS = ['#d63a30', '#c23b31', '#ff5c4d'];
  const sky =
    starDust(r, 90, () => [r() * w, r() * h], [1, 2.6], [0.2, 0.5], REDS) +
    starDust(r, 620, spot(0.16), [0.8, 1.8], [0.12, 0.4], REDS) +
    starDust(r, 260, spot(0.07), [0.8, 1.6], [0.16, 0.5], REDS);
  return box(w, h, el('night-red-glow', { background: '#000' }) + screen(sky), 'night-red-cut');
}

/** Meteors crossing a black sky, one now and then, filling a box of `w` x `h` px. */
export function meteors(w, h) {
  const r = seeded(4);
  const m = Math.max(w, h);
  let out =
    defs(meteorPaint()) +
    el('night-red-glow', { background: '#000' }) +
    screen(starDust(r, 80, () => [r() * w, r() * h], [1, 2.6], [0.2, 0.5], ['#d63a30', '#c23b31']));
  for (let i = 0; i < 8; i++) {
    const long = m * between(r, 0.12, 0.24);
    out += meteor(
      w * between(r, 0.2, 1.1),
      h * between(r, 0, 0.55),
      148,
      long,
      m * between(r, 0.35, 0.6),
      i * 1.1
    ).replace('night-red-meteor"', 'night-red-shower"');
  }
  return box(w, h, out, 'night-red-cut');
}

/** Pines against the last of the light, filling a box of `w` x `h` px. */
export function pines(w, h) {
  const r = seeded(7);
  const m = Math.min(w, h * 1.5);
  const foot = h * 0.86;
  let trees = '';
  const n = Math.round(w / (m * 0.13));
  for (let i = 0; i <= n; i++)
    trees += darkPine(r, (w * (i + between(r, -0.3, 0.3))) / n, foot + m * 0.03, m * between(r, 0.3, 0.6));
  const hill = land(
    [
      [0, foot],
      [w * 0.4, foot - h * 0.03],
      [w, foot + h * 0.02],
    ],
    w,
    h,
    '#050000'
  );
  return box(
    w,
    h,
    el('night-red-glow', { background: 'linear-gradient(#000 20%, #330805 86%)' }) +
      screen(
        `${starDust(r, 50, () => [r() * w, h * 0.6 * r()], [1, 2.4], [0.2, 0.5], ['#d63a30', '#c23b31'])}<path d="${trees}" style="fill:#050000"/>${hill}`
      ),
    'night-red-cut'
  );
}

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

// Groups of stars from the real sky: their stars ([x, y]) and the lines
// between them (each a list of those stars, by number), in a box w x h.
const STAR_GROUPS = {
  dipper: {
    w: 74,
    h: 24,
    stars: [
      [2, 4],
      [5, 18],
      [26, 22],
      [31, 10],
      [46, 6],
      [58, 3],
      [72, 14],
    ],
    lines: [
      [0, 1, 2, 3, 0],
      [3, 4, 5, 6],
    ],
  },
  hunter: {
    w: 40,
    h: 72,
    stars: [
      [4, 13],
      [31, 17],
      [13, 42],
      [18.5, 40],
      [24, 38],
      [9, 68],
      [37, 64],
      [18, 3],
    ],
    lines: [
      [7, 0, 2, 5, 6, 4, 1, 7],
      [0, 1],
      [2, 3, 4],
    ],
  },
  queen: {
    w: 56,
    h: 24,
    stars: [
      [3, 4],
      [15, 20],
      [28, 9],
      [41, 21],
      [53, 6],
    ],
    lines: [[0, 1, 2, 3, 4]],
  },
};

/** A group of stars, its corner at (x, y) and k px to each of its units, turned by `a` degrees. lit: how bright, 0 to 1. */
function starGroup(name, x, y, k, a = 0, lit = 0.3) {
  const { stars, lines } = STAR_GROUPS[name];
  const path = lines.map((l) => l.map((i, n) => `${n ? 'L' : 'M'}${stars[i].join(' ')}`).join('')).join('');
  const q = 2.1 / k; // (a star about 4 px across, however big the group is)
  const dots = stars.map(([sx, sy], i) => ring(sx, sy, q * (i % 3 ? 0.75 : 1))).join('');
  return `<g transform="translate(${fx(x)} ${fx(y)}) scale(${fx(k)}) rotate(${a})"><path d="${path}" style="fill:none;stroke:#d63a30;stroke-opacity:${fx(lit * 0.8)};stroke-width:${fx(1 / k)};stroke-linejoin:round"/><path d="${dots}" style="fill:#ff5c4d;fill-opacity:${fx(Math.min(1, lit * 2))}"/></g>`;
}

/** What Night Red is painted with: the moon, the light in the tent, and the telescope's tube. */
const redPaint = () =>
  lin('night-red-redmoon', [
    [0, '#a3281e'],
    [1, '#64130e'],
  ]) +
  rad(
    'night-red-tentlight',
    [
      [0, '#9a3423'],
      [0.45, '#6b1a12'],
      [1, '#3a0905'],
    ],
    0.5,
    0.85,
    0.8
  ) +
  lin('night-red-redtube', [
    [0, '#6e1811'],
    [0.35, '#45100a'],
    [1, '#1f0503'],
  ]);

/** A thin moon about (x, y), q px from its middle to its edge: the dark part just shows. */
const redMoon = (x, y, q) =>
  `<g transform="translate(${fx(x)} ${fx(y)}) rotate(-24) scale(${fx(q)})"><circle r=".985" style="fill:#0a0100"/><path d="M0-1A1 1 0 0 1 0 1A.7 1 0 0 0 0-1Z" style="fill:url(#night-red-redmoon)"/><path d="${oval(0.83, -0.16, 0.05, 0.11)}${oval(0.8, 0.27, 0.035, 0.07, -12)}${oval(0.64, -0.6, 0.03, 0.05, 32)}" style="fill:#5c120c;fill-opacity:.6"/></g>`;

/** A pine tree on a dark night, no more than its shape: its foot at (x, y), h px high, as path data. */
function darkPine(r, x, y, h) {
  const w = h * 0.2;
  let left = '';
  let right = '';
  const n = 7;
  for (let i = 0; i < n; i++) {
    const t = (i + 1) / n;
    const [a, b] = [w * t * between(r, 0.85, 1.1), w * t * between(r, 0.85, 1.1)];
    const down = y - h * (1 - t * 0.9);
    right += `L${fx(x + a)} ${fx(down)}L${fx(x + a * 0.42)} ${fx(down - h * 0.012)}`;
    left = `L${fx(x - b * 0.42)} ${fx(down - h * 0.012)}L${fx(x - b)} ${fx(down)}${left}`;
  }
  return `M${fx(x)} ${fx(y - h)}${right}L${fx(x + h * 0.018)} ${fx(y)}H${fx(x - h * 0.018)}${left}Z`;
}

/** A tent with a lamp lit inside, its foot's middle at (x, y) and w px wide. */
const litTent = (x, y, w) =>
  `<g transform="translate(${fx(x)} ${fx(y)}) scale(${fx(w / 100)})"><path d="M-46-10L-62 0M46-10L62 0M0-62L-4-72M0-62L4-72" style="fill:none;stroke:#45100a;stroke-width:1.400;stroke-linecap:round"/><path d="M0-63L50 0H-50Z" style="fill:#2c0704"/><path d="M0-63L50 0H26Z" style="fill:#1c0403"/><path d="M0-54L21 0H-21Z" style="fill:url(#night-red-tentlight)"/><path d="M0-54L-21 0H-30Q-15-20 0-54Z" style="fill:#4f120b"/><path d="M0-54L21 0H31Q15-20 0-54Z" style="fill:#380b07"/><path d="M0-54V-34" style="fill:none;stroke:#1c0403;stroke-width:1"/><path d="M-3.500-30H3.500V-20H-3.500Z" style="fill:#c9503a"/><path d="M-4.500-31.500H4.500V-29.500H-4.500ZM-4.500-20.500H4.500V-18.500H-4.500Z" style="fill:#1c0403"/><path d="M0-63L50 0M0-63L-50 0" style="fill:none;stroke:#6e1811;stroke-width:1.500;stroke-linecap:round"/></g>`;

/** A telescope on its stand, pointing up to the right: its foot's middle at (x, y), h px high. */
const stargazer = (x, y, h) =>
  `<g transform="translate(${fx(x)} ${fx(y)}) scale(${fx(h / 100)})"><path d="M0-52L-24 0M0-52L22 0M0-52L4 2" style="fill:none;stroke:#45100a;stroke-width:3.200;stroke-linecap:round"/><path d="M-12-26H11" style="fill:none;stroke:#330a06;stroke-width:2"/><g transform="translate(0 -56) rotate(-52)"><path d="M-34-6H26V6H-34Z" style="fill:url(#night-red-redtube)"/><path d="M26-8H46V8H26Z" style="fill:url(#night-red-redtube)"/><path d="M46-8.500H49V8.500H46Z" style="fill:#8f1f18"/><path d="M-40-4H-34V4H-40ZM-46-2.800H-40V2.800H-46Z" style="fill:#45100a"/><path d="M-20-12H8V-8.500H-20ZM-16-8.500H-13V-6H-16ZM2-8.500H5V-6H2Z" style="fill:#5c140d"/><path d="M-6-6.500H-2V6.500H-6ZM14-6.500H16V6.500H14Z" style="fill:#8f1f18;fill-opacity:.7"/></g><circle cy="-54" r="5" style="fill:#5c140d"/></g>`;

/** A fox asleep, curled up with its tail round it: its foot's middle at (x, y), w px long. */
const sleepingFox = (x, y, w) =>
  `<g transform="translate(${fx(x)} ${fx(y)}) scale(${fx(w / 100)})"><path d="M-40 0C-52-14-40-40-6-42C30-44 50-26 47-8C46-2 42 0 36 0Z" style="fill:#5c140d"/><path d="M-6-42C30-44 50-26 47-8C46-2 42 0 36 0H20C40-8 38-34-6-42Z" style="fill:#45100a"/><path d="M-31-31L-37-47L-22-37ZM-17-37L-13-52L-5-36Z" style="fill:#5c140d"/><path d="M-30.500-33.500L-34-42L-26-36.500ZM-14.500-39L-12.500-47L-8.500-38Z" style="fill:#2c0704"/><path d="M-50-7C-44-9-40-20-36-29C-30-38-10-40-4-32C1-22-8-12-20-8C-30-5-42-3-49-3.500C-52-4-52-6-50-7Z" style="fill:#74190f"/><path d="M-50-7C-44-9-41-14-38-18C-32-14-26-10-20-8C-30-5-42-3-49-3.500C-52-4-52-6-50-7Z" style="fill:#8f3526"/><path d="M-30-22Q-26-18.500-21-20.500" style="fill:none;stroke:#1c0403;stroke-width:1.800;stroke-linecap:round"/><circle cx="-50" cy="-5.800" r="2" style="fill:#1c0403"/><path d="M46-10C52 6 14 8-8 3C-20 0-30-1-37 1C-28-9-10-11 4-9C20-7 36-6 46-10Z" style="fill:#8f2a1c"/><path d="M-37 1C-28-9-18-10-9-10C-14-6-13-1-8 3C-20 0-30-1-37 1Z" style="fill:#a34c39"/></g>`;

/** An observatory with its roof open, its foot's middle at (x, y) and w px wide. */
const observatory = (x, y, w) =>
  `<g transform="translate(${fx(x)} ${fx(y)}) scale(${fx(w / 100)})"><path d="M-38 0V-34H38V0Z" style="fill:#1f0503"/><path d="M12 0V-34H38V0Z" style="fill:#140302"/><path d="M-42-34A42 42 0 0 1 42-34Z" style="fill:#2c0704"/><path d="M14-73.600A42 42 0 0 1 42-34H18Q24-54 14-73.600Z" style="fill:#1f0503"/><path d="M6-75.500A42 42 0 0 1 25-67.700L15-34H2Z" style="fill:#7a1d14"/><path d="M7-34L22-68L27-65L16-34Z" style="fill:#2c0704"/><path d="M-44-37H44V-31H-44Z" style="fill:#45100a"/><path d="M-26 0V-18A6 6 0 0 1-14-18V0Z" style="fill:#5c140d"/><path d="M-6-22H4V-13H-6ZM20-22H28V-13H20Z" style="fill:#8f2a1c"/></g>`;

/** What a meteor is painted with. */
const meteorPaint = () =>
  lin(
    'night-red-meteor',
    [
      [0, '#d63a30', 0],
      [1, '#ff6a58', 0.9],
    ],
    [0, 0, 1, 0]
  );

/** A meteor that starts at (x, y) and goes `far` px in the direction `a` (degrees, clockwise from the right), at t s. long: its length. */
const meteor = (x, y, a, long, far, t) =>
  el(
    'night-red-tilt',
    { left: `${fx(x)}px`, top: `${fx(y)}px`, transform: `rotate(${deg(a)})` },
    sprite(
      'night-red-meteor',
      0,
      -1.5,
      long,
      3,
      '0 0 100 3',
      '<path d="M0 1.5L98 .6Q100 1.5 98 2.4Z" style="fill:url(#night-red-meteor)"/>',
      { '--far': `${fx(far)}px`, '--t': `${fx(t)}s` }
    )
  );

/** The tent's lamp burning higher (the tent's foot, across and down, and its width, as `litTent`). */
const tentGlow = (x, y, w) =>
  defs(
    rad('night-red-tentglow', [
      [0, '#d63a30', 0.42],
      [0.5, '#8f1f18', 0.2],
      [1, '#8f1f18', 0],
    ])
  ) +
  sprite(
    'night-red-tentglow',
    x - w * 0.9,
    y - w * 1.05,
    w * 1.8,
    w * 1.4,
    '-90 -105 180 140',
    '<ellipse cy="-24" rx="78" ry="58" style="fill:url(#night-red-tentglow)"/>'
  );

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
 * A <div> of a scene, as HTML (night-red.css places it absolutely). `cls`: its classes;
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
const screen = (inner, cls = 'night-red-full') =>
  `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;
/** A small picture as its own element: its top left at (x, y), w wide and h tall, the SVG in a `box` viewBox. */
const sprite = (cls, x, y, w, h, box, inner, vars = {}) =>
  el(
    cls,
    { left: `${fx(x)}px`, top: `${fx(y)}px`, width: `${fx(w)}px`, height: `${fx(h)}px`, ...vars },
    `<svg viewBox="${box}" style="width:100%;height:100%">${inner}</svg>`
  );
/** A lumpy line through points [[x, y]...]: smooth, passing between them. */
function lumps(pts) {
  let d = `M${fx(pts[0][0])} ${fx(pts[0][1])}`;
  for (let i = 1; i < pts.length - 1; i++) {
    d += `Q${fx(pts[i][0])} ${fx(pts[i][1])} ${fx((pts[i][0] + pts[i + 1][0]) / 2)} ${fx((pts[i][1] + pts[i + 1][1]) / 2)}`;
  }
  const last = pts[pts.length - 1];
  return `${d}L${fx(last[0])} ${fx(last[1])}`;
}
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
 * A still part of a scene (one element, such as `strip` and `screen` give), in a layer of its own from the
 * start: for the first one after a place where a win puts its pieces. Otherwise it shares a layer with what's under it, until those pieces
 * come between them: then it gets a new one, and a phone may show a frame before it has painted that, with
 * the part gone.
 */
const stays = (part) =>
  part.replace(
    /^<(\w+)(?: class="([^"]*)")?/,
    (_, tag, cls) => `<${tag} class="${cls ? `${cls} ` : ''}night-red-stays"`
  );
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
const STARLIGHT = ['#ffffff', '#dfe8ff', '#b9ceff', '#ffe9c4'];
/**
 * Many stars as a few paths, one for each colour and brightness. spot() says
 * where one goes ([x, y]); size (across) and light are [from, to], and most
 * stars are near the small, faint end.
 */
function starDust(r, n, spot, size, light, colours = STARLIGHT) {
  const lots = new Map(); // 'colour|how big and bright (0 to 4)' -> path
  for (let i = 0; i < n; i++) {
    const [x, y] = spot();
    const key = `${pick(r, colours)}|${Math.round(r() ** 2.4 * 4)}`;
    lots.set(key, `${lots.get(key) ?? ''}M${fx(x)} ${fx(y)}h.01`); // (a dot: its round ends)
  }
  let h = '';
  for (const [key, d] of lots) {
    const [colour, step] = key.split('|');
    /** As much of a [from, to] as this lot has. */
    const of = ([from, to]) => fx(from + ((to - from) * step) / 4);
    h += `<path d="${d}" style="stroke:${colour};stroke-opacity:${of(light)};stroke-width:${of(size)}"/>`;
  }
  return `<g style="fill:none;stroke-linecap:round">${h}</g>`;
}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="night-red ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = '#000';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'tent', name: { en: 'Tent', es: 'Tienda de campaña' }, draw: (s) => tent(s), win: burnHigher },
  { id: 'fox', name: { en: 'Sleeping fox', es: 'Zorro dormido' }, draw: (s) => fox(s) },
  {
    id: 'milky-way',
    name: { en: 'Milky Way', es: 'Vía Láctea' },
    fills: true,
    wide: true,
    draw: (w, h) => milkyWay(w, h),
  },
  { id: 'telescope', name: { en: 'Telescope', es: 'Telescopio' }, draw: (s) => telescope(s) },
  {
    id: 'dipper',
    name: { en: 'Big Dipper', es: 'Osa Mayor' },
    draw: (s) => stars(s, 'dipper'),
    win: shine('dipper'),
  },
  {
    id: 'pines',
    name: { en: 'Pines at night', es: 'Pinos de noche' },
    fills: true,
    wide: true,
    draw: (w, h) => pines(w, h),
  },
  { id: 'observatory', name: { en: 'Observatory', es: 'Observatorio' }, draw: (s) => dome(s) },
  { id: 'orion', name: { en: 'Orion', es: 'Orión' }, draw: (s) => stars(s, 'hunter'), win: shine('hunter') },
  {
    id: 'meteors',
    name: { en: 'Meteors', es: 'Estrellas fugaces' },
    fills: true,
    wide: true,
    draw: (w, h) => meteors(w, h),
  },
  { id: 'moon', name: { en: 'Thin moon', es: 'Luna fina' }, draw: (s) => moon(s) },
  {
    id: 'cassiopeia',
    name: { en: 'Cassiopeia', es: 'Casiopea' },
    draw: (s) => stars(s, 'queen'),
    win: shine('queen'),
  },
];
