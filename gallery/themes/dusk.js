/*! Dusk, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// Just after sunset: planets and a crescent moon going round where the sun went
// down, an observatory with its dome open, and a village with its lamps lit.
// It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and dusk.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="dusk.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, planet } from './dusk.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = planet(200, 'ringed'); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, observatory, planet, orrery, meteors, houseAt,
// village, telescope, lampPost, pineTrees, hillsAtDusk.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(14), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="dusk dusk-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Dusk: the sun just gone down behind the hills: planets and the moon going
 * round where it was, an observatory with its dome open, and a village with its
 * lamps lit.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const hy = H * (wide ? 0.74 : 0.7); // where the sun went down
  const at = (y) => fx((hy / H) * 100 * y); // a height in the sky as a % of the window: 0 the top, 1 the horizon
  let h =
    DUSK_PAINTS +
    el('dusk-glow', {
      background: `radial-gradient(ellipse ${wide ? 60 : 95}% 30% at 50% ${at(1)}%, rgba(255, 190, 110, 0.75), rgba(240, 150, 120, 0.35) 50%, transparent), linear-gradient(#27304d, #39456a 32%, #5a6090 ${at(0.72)}%, #8f7a96 ${at(0.9)}%, #d99a86 ${at(1)}%)`,
    });
  let sky = '';
  for (let i = 0; i < 90; i++) {
    const y = r() ** 1.5 * hy * 0.8;
    sky += `<circle cx="${fx(r() * W)}" cy="${fx(y)}" r="${fx(between(r, 0.5, 1.5))}" style="fill:#fff;fill-opacity:${fx(between(r, 0.25, 0.8) * (1 - y / hy))}"/>`;
  }
  // the orbits, all about where the sun went down: [radius (of the window's
  // height), what goes round it, its size, where it starts (degrees)]
  const orbits = wide
    ? [
        [0.3, 'gold', 0.034, 212],
        [0.47, 'red', 0.036, 318],
        [0.63, 'ringed', 0.085, 226],
        [0.8, 'moon', 0.09, 305],
        [0.98, 'banded', 0.075, 212],
      ]
    : [
        [0.21, 'gold', 0.055, 238],
        [0.32, 'red', 0.05, 312],
        [0.43, 'blue', 0.05, 222],
        [0.555, 'ringed', 0.14, 292],
        [0.66, 'moon', 0.13, 256],
      ];
  let tracks = '';
  for (const [k] of orbits) tracks += ring(W / 2, hy, H * k);
  h += strip(
    W,
    H,
    `${sky}<path d="${tracks}" style="fill:none;stroke:#fff;stroke-opacity:.2;stroke-width:1;stroke-dasharray:1.5 5;stroke-linecap:round"/>`,
    0,
    hy + M * 0.1
  );
  h += el('dusk-shoot', {
    '--d': '17s',
    '--delay': '-6s',
    background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.6))',
  });
  orbits.forEach(([k, what, s, a], i) => {
    const S = M * s;
    h += el(
      'dusk-moon dusk-planet',
      {
        left: `${fx(W / 2 - S / 2)}px`,
        top: `${fx(hy - S / 2)}px`,
        width: `${fx(S)}px`,
        height: `${fx(S)}px`,
        '--a': deg(a),
        '--R': `${fx(H * k)}px`,
        '--d': `${170 + i * 80}s`,
      },
      `<svg viewBox="-50 -50 100 100" style="transform:rotate(${-a}deg)">${PLANETS[what]}</svg>`
    );
  });
  h += '<div class="dusk-full dusk-heavens"></div>'; // (the win's meteors go here: behind the hills)
  // hills behind hills: the tops of a row of them, as points across the screen: about `base` (px
  // down), `amp` (of M) high, in `n` steps; ph: where in a wave they start
  const line = (base, amp, n, ph) =>
    Array.from({ length: n + 1 }, (_, i) => [
      (W * i) / n,
      base + M * amp * Math.sin(i * 1.7 + ph) + M * between(r, -0.012, 0.012),
    ]);
  let hills =
    land(line(hy - M * 0.02, 0.05, 8, 0.4), W, H, '#8a7393') +
    land(line(hy + M * 0.06, 0.045, 7, 2.1), W, H, '#6a6488') +
    land(line(hy + M * 0.17, 0.04, 9, 1.1), W, H, '#4f5577');
  const wood = [];
  for (let x = 0; x < W; x += M * 0.035)
    if (r() < 0.6) wood.push([x + between(r, -4, 4), hy + M * (0.2 + 0.03 * Math.sin(x / (M * 0.14)))]);
  hills += pines(r, wood, M * 0.07, '#454b6b');
  // the observatory on its hill, level at the top
  const ox = W * (wide ? 0.545 : 0.27);
  const oy = H * (wide ? 0.6 : 0.605);
  const k = (M * 0.23) / 100;
  const hill = wide
    ? [
        [0, H * 0.86],
        [ox - M * 0.62, H * 0.82],
        [ox - M * 0.34, oy + M * 0.1],
        [ox - M * 0.2, oy + M * 0.012],
      ]
    : [
        [0, oy + M * 0.05],
        [ox - M * 0.18, oy + M * 0.02],
      ];
  hill.push(
    [ox - M * 0.1, oy - M * 0.004],
    [ox + M * 0.1, oy - M * 0.004],
    [ox + M * 0.24, oy],
    [ox + M * 0.36, oy + M * 0.11],
    [ox + M * 0.52, oy + M * 0.24],
    [ox + M * 0.8, oy + M * 0.38],
    [Math.max(W, ox + M), oy + M * (wide ? 0.44 : 0.42)]
  );
  let near = land(hill, W, H, '#363d58');
  // (the path up to the door, from the village)
  const foot = wide ? H * 0.9 : H * 0.87;
  const bend = (foot - oy) * 0.5;
  // its edges, from the door down: two bends one after the other. [how far to the right of the door (of M), how far down (of `bend`)]
  const edges = [
    [
      [-0.0138, 0],
      [-0.05, 0.45],
      [0.05, 0.85],
      [0.15, 1.25],
      [0.03, 2],
    ],
    [
      [0.0138, 0],
      [0, 0.25],
      [0.085, 0.8],
      [0.17, 1.35],
      [0.13, 2],
    ],
  ];
  const [a, b] = edges.map((edge) => edge.map(([x, y]) => `${fx(ox + M * x)} ${fx(oy + 1 + bend * y)}`));
  near += `<path d="M${a[0]}Q${a[1]} ${a[2]}Q${a[3]} ${a[4]}L${b[4]}Q${b[3]} ${b[2]}Q${b[1]} ${b[0]}Z" style="fill:#465071"/>`;
  // lamps beside the path, on one side and then the other: how far down it each stands (of `bend`)
  for (const [i, down] of [0.26, 0.48, 0.7, 0.92, 1.14, ...(wide ? [] : [1.42, 1.74])].entries()) {
    const edge = edges[i % 2];
    const bends = down > edge[2][1] ? edge.slice(2) : edge.slice(0, 3);
    /** Where that bend is, u of its way along (0 to 1): across (n: 0) or down (n: 1). */
    const at = (u, n) => bends[0][n] * (1 - u) ** 2 + 2 * bends[1][n] * u * (1 - u) + bends[2][n] * u * u;
    // (how far along it is that far down: found by halving what's left, as it goes down all the way)
    let [from, to] = [0, 1];
    for (let n = 0; n < 12; n++) {
      const u = (from + to) / 2;
      if (at(u, 1) < down) from = u;
      else to = u;
    }
    const size = 0.028 + 0.018 * down;
    near += put(
      LAMP_POST,
      ox + M * (at(from, 0) + (i % 2 ? 1 : -1) * size * 0.28),
      oy + bend * down,
      (M * size) / 30
    );
  }
  near += pines(
    r,
    // (three on each side of the observatory, each standing on the slope)
    [-0.24, -0.2, -0.155, 0.27, 0.31, 0.35].map((d) => [
      ox + M * d,
      oy + M * (d < 0 ? 0.034 + (-d - 0.15) * (wide ? 0.5 : 0.28) : 0.075 + (d - 0.27) * 1.05),
    ]),
    M * 0.11,
    '#2a3048'
  );
  near += put(OBSERVATORY, ox, oy, k);
  // the village below: a row of houses beyond, with its church, and one close by, low enough not to hide their windows
  const row = Math.min(H * 0.885, H * 0.965 - M * 0.12);
  near += land(line(row - M * 0.012, 0.012, 6, 3), W, H, '#2f3650');
  const lane = [ox + M * 0.02, ox + M * 0.14]; // (where the path comes down)
  const beyond = street(r, W, ['long', 'church', 'cottage', 'tall', 'ell', 'cottage', 'long', 'tall'], [M * 0.0019, M * 0.0022], [M * 0.012, M * 0.045], lane); // prettier-ignore
  near += pines(
    r,
    beyond.map(({ name, x, k }) => [x + (HOUSES[name].right + 6) * k, row + M * 0.004]).filter(([x]) => x < lane[0] - M * 0.02 || x > lane[1] + M * 0.02), // prettier-ignore
    M * 0.075,
    '#262d47'
  );
  for (const { name, x, k } of beyond)
    near += put(
      darkHouse(name, FAR_HOUSES) + lampsIn(r, name, FAR_HOUSES[5]),
      x,
      row + M * between(r, 0.004, 0.014),
      k
    );
  near += land(line(H * 0.93, 0.012, 7, 0.2), W, H, '#232941');
  // the close houses' lamps go on and off, a third of them at a time; one third stay lit
  const lamps = ['', '', ''];
  const close = street(r, W, ['cottage', 'ell', 'long'], [M * 0.0028, M * 0.0032], [M * 0.03, M * 0.075]);
  layout.dusk = { hy, lamps: '', from: H * 0.965 - M * 0.11 };
  close.forEach(({ name, x, k }, i) => {
    // (one house, and its lamps)
    const y = H * 0.965 + M * between(r, -0.01, 0.015);
    near += put(darkHouse(name, NEAR_HOUSES), x, y, k);
    const lit = put(lampsIn(r, name, NEAR_HOUSES[5]), x, y, k);
    lamps[i % 3] += lit;
    layout.dusk.lamps += lit;
  });
  near += lamps[0] + land(line(H * 0.99, 0.012, 8, 1.4), W, H, '#191d30');
  h += stays(strip(W, H, hills + near, Math.min(oy - M * 0.24, hy - M * 0.12)));
  for (const [i, l] of lamps.slice(1).entries())
    h += band(
      W,
      H,
      'dusk-pulse dusk-lamps',
      { '--o': 1, '--rs': 1, '--d': `${i ? 19 : 14}s`, '--delay': `${-i * 6 - 4}s` },
      l,
      layout.dusk.from
    );
  // the light inside the dome, brightening and dimming as the keeper moves about
  const g = M * 0.2;
  h += el('dusk-pulse dusk-domelight', {
    left: `${fx(ox - k * 14 - g / 2)}px`,
    top: `${fx(oy - k * 66 - g / 2)}px`,
    width: `${fx(g)}px`,
    height: `${fx(g)}px`,
    '--o': 0.9,
    '--rs': 0.6,
    '--d': '6s',
  });
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. Meteors streak
 * down behind the hills, the planets race round, and every lamp in the village
 * comes on.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.dusk-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 9);
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
  // The win's pieces come in lots, as some go behind things in the scene. These
  // are the places of the first ones; what's left goes on top of it all.
  const places = ['.dusk-heavens'];
  const layers = drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight).map((lot, i) => {
    // (one lot, in a layer of its own at its place)
    const layer = document.createElement('div');
    layer.className = 'dusk-win';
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
 * Win: a meteor shower, streaking out of one point high in the sky and down
 * behind the hills, while the planets race and every lamp in the village comes on.
 */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  const { hy, lamps, from } = layout.dusk;
  const G = Math.max(W * 0.9, M * 1.3);
  let sky = el('dusk-flare dusk-afterglow', {
    left: `${fx(W * 0.5 - G / 2)}px`,
    top: `${fx(hy - G * 0.32)}px`,
    width: `${fx(G)}px`,
    height: `${fx(G * 0.5)}px`,
  });
  const n = 26;
  for (let i = 0; i < n; i++) {
    const L = M * between(r, 0.3, 0.6);
    sky += el('dusk-meteor', {
      left: `${fx(W * 0.55)}px`,
      top: `${fx(H * 0.1)}px`,
      width: `${fx(L)}px`,
      '--a': deg(((i * 137.5) % 200) - 10 + between(r, -8, 8)), // (out to the sides and down)
      '--from': `${fx(M * between(r, 0.05, 0.25))}px`,
      '--to': `${fx(Math.max(W, H) * between(r, 0.5, 0.8))}px`,
      '--d': `${fx(between(r, 0.7, 1.1))}s`,
      '--t': `${fx(0.05 + (i / n) * 2.7)}s`,
    });
  }
  return [sky, band(W, H, 'dusk-lampson', {}, lamps, from)];
}

// ---------------- one thing at a time ----------------

/** The observatory, `size` px across, its dome open and the light inside brightening and dimming. */
export function observatory(size) {
  const k = size / 152;
  const [x, y] = [size * 0.388, size * 0.85];
  const g = k * 88;
  return box(
    size,
    size,
    DUSK_PAINTS +
      screen(put(OBSERVATORY, x, y, k)) +
      el('dusk-pulse dusk-domelight', {
        left: `${fx(x - k * 14 - g / 2)}px`,
        top: `${fx(y - k * 66 - g / 2)}px`,
        width: `${fx(g)}px`,
        height: `${fx(g)}px`,
        '--o': 0.9,
        '--rs': 0.6,
        '--d': '6s',
      })
  );
}

/** One of the things going round in the sky, `size` px across. kind: 'gold', 'banded', 'ringed', 'red', 'blue' or 'moon'. */
export function planet(size, kind = 'ringed') {
  const half = kind === 'ringed' ? 78 : 56;
  return box(
    size,
    size,
    DUSK_PAINTS +
      sprite('dusk-hover', 0, 0, size, size, `${-half} ${-half} ${half * 2} ${half * 2}`, PLANETS[kind])
  );
}

/** The planets going round where the sun went down, each on its own track, filling a box of `w` x `h` px. */
export function orrery(w, h) {
  const tall = h > w; // (whole circles about the middle of a tall box, half ones in a wide one)
  const [x, y] = [w / 2, h * (tall ? 0.48 : 1.02)];
  const far = tall ? w * 0.49 : Math.min(h * 0.94, w * 0.62); // the outermost track
  let tracks = '';
  let out = '';
  // [what, how far out, its size (both parts of `far`), seconds to go round, where it starts (degrees)]
  for (const [what, k, s, d, a] of [
    ['gold', 0.36, 0.1, 24, 220],
    ['red', 0.53, 0.09, 34, 318],
    ['ringed', 0.75, 0.21, 48, 246],
    ['moon', 0.95, 0.15, 64, 306],
  ]) {
    const S = far * s;
    tracks += ring(x, y, far * k);
    out += el(
      'dusk-moon dusk-planet',
      {
        left: `${fx(x - S / 2)}px`,
        top: `${fx(y - S / 2)}px`,
        width: `${fx(S)}px`,
        height: `${fx(S)}px`,
        '--a': deg(a),
        '--R': `${fx(far * k)}px`,
        '--d': `${d}s`,
      },
      `<svg viewBox="-50 -50 100 100" style="transform:rotate(${-a}deg)">${PLANETS[what]}</svg>`
    );
  }
  return box(
    w,
    h,
    DUSK_PAINTS +
      el('dusk-glow', {
        background: `radial-gradient(ellipse ${tall ? '60% 26%' : '70% 60%'} at 50% ${tall ? 48 : 100}%, rgba(255, 190, 110, 0.75), rgba(240, 150, 120, 0.35) 50%, transparent), linear-gradient(#2f3a5c, #5a6090 60%, #8f7a96)`,
      }) +
      screen(
        `<path d="${tracks}" style="fill:none;stroke:#fff;stroke-opacity:.3;stroke-width:1;stroke-dasharray:1.5 5;stroke-linecap:round"/>`
      ) +
      out,
    'dusk-cut'
  );
}

/** A starry sky with meteors streaking across it, filling a box of `w` x `h` px. */
export function meteors(w, h) {
  const r = seeded(6);
  const m = Math.min(w, h);
  let stars = '';
  for (let i = 0; i < 24 + (w * h) / 2500; i++)
    stars += `<circle cx="${fx(r() * w)}" cy="${fx(r() * h)}" r="${fx(between(r, 0.5, 1.5))}" style="fill:#fff;fill-opacity:${fx(between(r, 0.2, 0.75))}"/>`;
  let out = '';
  const n = 7;
  for (let i = 0; i < n; i++)
    out += el('dusk-streak', {
      left: `${fx(w * (((i * 0.618) % 1) * 0.9 - 0.15))}px`,
      top: `${fx(h * between(r, 0, 0.5))}px`,
      width: `${fx(m * between(r, 0.4, 0.7))}px`,
      '--a': deg(between(r, 24, 34)),
      '--far': `${fx(m * between(r, 0.9, 1.4))}px`,
      '--delay': `${fx((-7 * i) / n)}s`,
    });
  return box(
    w,
    h,
    el('dusk-glow', { background: 'linear-gradient(#232c48, #39456a)' }) + screen(stars) + out,
    'dusk-cut'
  );
}

/** A house, `size` px across, the lamps in its windows lit. kind: 'cottage', 'tall', 'long', 'ell' or 'church'. */
export function houseAt(size, kind = 'cottage') {
  const { left, right } = HOUSES[kind];
  const high = { tall: 46, church: 69 }[kind] ?? 36;
  const k = size / (Math.max(left + right, high) * 1.12);
  const at = [size / 2 + ((left - right) / 2) * k, size / 2 + high * 0.49 * k, k];
  return box(
    size,
    size,
    DUSK_PAINTS + screen(put(darkHouse(kind, FAR_HOUSES) + lampsIn(seeded(4), kind, FAR_HOUSES[5]), ...at))
  );
}

/** The village at night, its lamps going on and off, filling a box of `w` x `h` px. */
export function village(w, h) {
  const r = seeded(9);
  const tall = Math.min(h, w);
  let houses = '';
  const lamps = ['', '', ''];
  // rows of them, from the far one to the near one: [how far down, how big a unit is and how much room there is
  // between two (parts of `tall`), the ground, their colours, which houses]
  for (const [y, s, gap, ground, colours, names] of [
    [0.42, 0.0045, 0.03, '#2f3650', FAR_HOUSES, ['cottage', 'church', 'long', 'tall', 'ell']],
    [0.68, 0.0056, 0.05, '#232941', NEAR_HOUSES, ['ell', 'cottage', 'long']],
    [
      0.955,
      0.007,
      0.08,
      '#191d30',
      ['#1a2036', '#141930', '#0a0d18', '#1a2036', '#0a0d18', '#0a0d18'],
      ['cottage', 'long', 'ell'],
    ],
  ]) {
    const foot = h - tall * (1 - y);
    houses += land(
      [
        [0, foot - tall * 0.09],
        [w * 0.4, foot - tall * 0.05],
        [w * 0.75, foot - tall * 0.1],
        [w, foot - tall * 0.06],
      ],
      w,
      h,
      ground
    );
    street(r, w, names, [tall * s * 0.92, tall * s * 1.08], [tall * gap * 0.6, tall * gap * 1.6]).forEach(
      ({ name, x, k }, i) => {
        // (one house, and its lamps)
        const at = [x, foot + tall * between(r, -0.012, 0.012), k];
        houses += put(darkHouse(name, colours), ...at);
        lamps[i % 3] += put(lampsIn(r, name, colours[5]), ...at);
      }
    );
  }
  return box(
    w,
    h,
    DUSK_PAINTS +
      el('dusk-glow', { background: 'linear-gradient(#4f5a88, #8f7a96 40%, #d99a86 70%)' }) +
      screen(houses + lamps[0]) +
      lamps
        .slice(1)
        .map((l, i) =>
          el(
            'dusk-pulse dusk-lamps',
            { inset: '0', '--o': 1, '--rs': 1, '--d': `${i ? 11 : 8}s`, '--delay': `${-i * 4 - 2}s` },
            screen(l)
          )
        )
        .join(''),
    'dusk-cut'
  );
}

/** The telescope, `size` px tall, looking about. */
export const telescope = (size) =>
  box(
    size,
    size,
    sprite(
      'dusk-look',
      0,
      0,
      size,
      size,
      '-34 -58 68 68',
      `<path d="M-14 9L-2 -14H2L14 9H9L0 -8L-9 9Z" style="fill:#232a42"/>` +
        `<g class="dusk-tube">${TELESCOPE}</g><circle cy="-14" r="4.4" style="fill:#8f9bbd"/>`
    )
  );

/** A lamp post, `size` px tall, lit. */
export const lampPost = (size) =>
  box(size, size, DUSK_PAINTS + screen(put(LAMP_POST, size / 2, size * 0.94, size / 48)));

/** Pines in a row, `size` px across. Another `seed` grows them another way. */
export const pineTrees = (size, seed = 5) =>
  box(
    size,
    size,
    screen(
      `<ellipse cx="${fx(size / 2)}" cy="${fx(size * 0.93)}" rx="${fx(size * 0.46)}" ry="${fx(size * 0.04)}" style="fill:#363d58"/>` +
        pines(
          seeded(seed),
          [0.24, 0.48, 0.76].map((x) => [size * x, size * 0.94]),
          size * 0.8,
          '#1f2438'
        )
    )
  );

/** Hills behind hills after sunset, filling a box of `w` x `h` px. Another `seed` makes other ones. */
export function hillsAtDusk(w, h, seed = 4) {
  const r = seeded(seed);
  const m = Math.min(w, h);
  /** A line of hills about `y`. */
  const line = (y, ph) =>
    Array.from({ length: 7 }, (_, i) => [
      (w * i) / 6,
      y + m * (0.08 * Math.sin(i * 1.7 + ph) + between(r, -0.02, 0.02)),
    ]);
  return box(
    w,
    h,
    el('dusk-glow', {
      background:
        'radial-gradient(ellipse 70% 45% at 50% 58%, rgba(255, 190, 110, 0.8), rgba(240, 150, 120, 0.35) 55%, transparent), linear-gradient(#39456a, #5a6090 26%, #8f7a96 44%, #d99a86 58%)',
    }) +
      screen(
        land(line(h * 0.56, 0.4), w, h, '#8a7393') +
          land(line(h * 0.7, 2.1), w, h, '#6a6488') +
          land(line(h * 0.84, 1.1), w, h, '#4f5577') +
          land(line(h * 0.98, 3), w, h, '#363d58')
      ),
    'dusk-cut'
  );
}

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

/** Firs standing at `spots` ([x, y] each), about s tall: three tiers of branches, one above the other, on a bit of trunk. All in one shape. */
const pines = (r, spots, s, colour) =>
  `<path d="${spots
    .map(([x, y]) => {
      // (one fir, t tall)
      const t = s * between(r, 0.65, 1.2);
      // (the right-hand side from the top down, then the left-hand one back up: [across, up], of its height)
      const edge = [
        [0.12, 0.6],
        [0.055, 0.625],
        [0.17, 0.33],
        [0.08, 0.36],
        [0.215, 0.07],
        [0.025, 0.1],
        [0.025, -0.02],
      ];
      const points = [[0, 1], ...edge, ...edge.map(([a, b]) => [-a, b]).reverse()];
      return `M${points.map(([a, b]) => `${fx(x + a * t)} ${fx(y - b * t)}`).join('L')}Z`;
    })
    .join('')}" style="fill:${colour}"/>`;

// A telescope pointing straight up, held at (0, 0).
const TELESCOPE = `<path d="M-6 -44H6V-2H-6Z" style="fill:#39425f"/><rect x="-8" y="-50" width="16" height="9" rx="2" style="fill:#2a3149"/><path d="M-6 -41H-2V-2H-6Z" style="fill:#5b678c"/>`;

// (the rest of it, inside the dome)
const TELESCOPE_FOOT =
  '<path d="M-6 -3H6V36H-6Z" style="fill:#2f3751"/><path d="M-6 -3H-2V36H-6Z" style="fill:#4b5577"/><path d="M-9 9H9V13H-9Z" style="fill:#232a40"/>';

// The slit in the observatory's dome.
const SLIT = 'M-32 -41A54 54 0 0 1 -6 -90A54 54 0 0 1 9 -90.4A62 62 0 0 0 -9 -41Z';

// An observatory standing on (0, 0), its dome 100 across: the dome open, the
// telescope looking out, light in the windows, and the keeper's house against
// its right-hand side.
const OBSERVATORY =
  `<path d="M44 1V-20H86V1Z" style="fill:#6f7b9e"/><path d="M41 -19L65 -34L90 -19Z" style="fill:#4a5474"/><path d="M60 -15h10v9h-10Z" style="fill:#ffdf9a"/>` +
  // (the light inside, seen through the slit in the dome, and the telescope's foot in there. The walls
  // and the dome come in front of that, and the rest of the telescope comes out of the slit)
  `<path d="${SLIT}" style="fill:#ffcf75"/><path d="M-32 -41A54 54 0 0 1 -6 -90L1 -90.8A60 60 0 0 0 -21 -41Z" style="fill:#fff0c4"/>` +
  `<g transform="translate(-17 -62) rotate(-32)">${TELESCOPE_FOOT}</g>` +
  `<path d="M-47 1V-34H47V1Z" style="fill:url(#dusk-wall)"/><path d="M-54 -34H54V-41H-54Z" style="fill:#8f9bbd"/><path d="M-54 -34H54V-37H-54Z" style="fill:#5c6787"/>` +
  `<path d="M-50 -41A50 50 0 0 1 50 -41Z${SLIT}" style="fill:url(#dusk-dome);fill-rule:evenodd"/><path d="${SLIT}" style="fill:none;stroke:#8c98ba;stroke-width:1.4"/>` +
  `<g transform="translate(-17 -62) rotate(-32)">${TELESCOPE}</g>` +
  `<path d="M16 -88A50 50 0 0 1 34 -41M30 -81A50 50 0 0 1 44 -41" style="fill:none;stroke:#7683a8;stroke-width:1.4"/>` +
  `<path d="M-8 1V-20A8 8 0 0 1 8 -20V1Z" style="fill:#ffd98a"/><path d="M0 1V-28" style="stroke:#6b5a4a;stroke-width:1.6"/>` +
  `<path d="M-35 -24h11v12h-11ZM24 -24h11v12h-11Z" style="fill:#ffdf9a"/>`;

/**
 * The houses of the village, each standing on (0, 0): how far it reaches to the `left` and the `right`, and
 * paths of its walls, their `side` that's in the shade, its roof (with the chimneys), and the rows of tiles on
 * that. panes: its windows ([left, top, width, height] each), door: the lit part of its door, and arches: a
 * church's tall windows.
 */
const HOUSES = {
  cottage: {
    left: 20,
    right: 20,
    walls: 'M-16 0V-15H16V0Z',
    side: 'M8 0V-15H16V0Z',
    roof: 'M8 -26V-35H12.6V-26ZM7 -34.6V-36.600H13.600V-34.600ZM-20 -13.500L-15 -28.500H15L20 -13.500Z',
    tiles: 'M-18.300 -18.500H18.300M-16.700 -23.300H16.700',
    panes: [
      [-12.5, -11, 7.4, 7],
      [5.6, -11, 7.4, 7],
    ],
    door: [-2.6, -9.6, 5.2, 9.6],
  },
  tall: {
    left: 15,
    right: 15,
    walls: 'M-12 0V-26L0 -38L12 -26V0Z',
    side: 'M5 0V-33L12 -26V0Z',
    roof: 'M6 -34V-44H10.400V-29.500ZM5 -43.600V-45.600H11.400V-43.600ZM-15.500 -22.500L0 -41.500L15.500 -22.500L13 -21.500L0 -36.500L-13 -21.500Z',
    tiles: '',
    panes: [
      [-8.4, -23, 6, 7],
      [2.4, -23, 6, 7],
      [-8.4, -11, 6, 7],
      [-2, -32, 4, 4.6],
    ],
    door: [2.6, -10, 5.4, 10],
  },
  long: {
    left: 30,
    right: 30,
    walls: 'M-27 0V-14H27V0Z',
    side: 'M15 0V-14H27V0Z',
    roof: 'M-21 -24V-33H-16.600V-24ZM17 -24V-33H21.400V-24ZM-22 -32.600V-34.600H-15.600V-32.600ZM16 -32.600V-34.600H22.400V-32.600ZM-31 -12.500L-26 -26.500H26L31 -12.500Z',
    tiles: 'M-29.300 -17.200H29.300M-27.700 -21.800H27.700',
    // (a window in the roof)
    dormer: 'M-5 -13V-24L0 -29L5 -24V-13Z',
    gable: 'M-7.500 -21.500L0 -30.500L7.500 -21.500L5.800 -20.600L0 -27.600L-5.800 -20.600Z',
    panes: [
      [-24, -10.6, 7, 6.6],
      [-13.6, -10.6, 7, 6.6],
      [6.6, -10.6, 7, 6.6],
      [17.6, -10.6, 7, 6.6],
      [-2.7, -21, 5.4, 5.6],
    ],
    door: [-3, -10.4, 6, 10.4],
  },
  ell: {
    left: 25,
    right: 25,
    walls: 'M-21 0V-15L-13 -26L-5 -15H22V0Z',
    side: 'M13 0V-15H22V0Z',
    roof: 'M11 -24V-33H15.400V-24ZM10 -32.600V-34.600H16.400V-32.600ZM-9 -13.500L-14 -27H21L25.500 -13.500Z',
    tiles: 'M-8 -18H24M-6 -22.600H22.400',
    dormer: 'M-21 -14V-17L-13 -27L-5 -17V-14Z',
    gable: 'M-24.500 -13.500L-13 -30L-1.500 -13.500L-4 -12.600L-13 -25.500L-22 -12.600Z',
    panes: [
      [-17, -11.6, 8, 7.2],
      [6, -10.8, 7, 6.6],
      [-15, -21, 4, 4.6],
    ],
    door: [-1.6, -10, 5.2, 10],
  },
  church: {
    left: 20,
    right: 29,
    walls: 'M-17 0V-35H-4V-16H26V0Z',
    side: 'M-7.500 0V-35H-4V0ZM18 0V-16H26V0Z',
    roof: 'M-5 -15L-3 -30H23L29 -15ZM-19.500 -34L-10.500 -62L-1.500 -34Z',
    tiles: 'M-4 -20H26.600M-4 -25H24.700M-16.800 -42H-4.200M-14.500 -49H-6.500',
    spire: 'M-10.500 -61V-69M-13 -66.300H-8',
    panes: [],
    arches: [
      [0.4, -13, 4.6, 9.4],
      [8.6, -13, 4.6, 9.4],
      [16.8, -13, 4.6, 9.4],
      [-12.6, -31, 4.2, 7],
    ],
    door: [-13.2, -10, 5.4, 10],
  },
};

// The colours of the row of houses beyond, and of those close by: wall, wall in the shade, roof, tiles, a dark window, frames.
const FAR_HOUSES = ['#2f3757', '#272e4a', '#1b2137', '#2c3555', '#1a2034', '#1a2034'];

const NEAR_HOUSES = ['#262d48', '#1e243b', '#101424', '#232a45', '#0f1322', '#101424'];

/** A window or a door, with a round top if it's one of a church's, as a path. */
const opening = ([x, y, w, h], arched) =>
  arched
    ? `M${x} ${y + h}V${y + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${y + h}Z`
    : `M${x} ${y}h${w}v${h}h${-w}Z`;

/** One of the HOUSES by night, in these colours, with nobody at home. */
function darkHouse(name, [wall, side, roof, tiles, dark]) {
  const {
    walls,
    side: shaded,
    roof: top,
    tiles: rows,
    dormer,
    gable,
    spire,
    panes,
    arches = [],
    door,
  } = HOUSES[name];
  const openings = panes.map((p) => opening(p)).join('') + arches.map((p) => opening(p, true)).join('');
  return (
    `<path d="${walls}" style="fill:${wall}"/><path d="${shaded}" style="fill:${side}"/><path d="${top}" style="fill:${roof}"/>` +
    `<path d="${rows}" style="stroke:${tiles};stroke-width:1"/>` +
    (dormer ? `<path d="${dormer}" style="fill:${wall}"/><path d="${gable}" style="fill:${roof}"/>` : '') +
    (spire ? `<path d="${spire}" style="stroke:${roof};stroke-width:1.300"/>` : '') +
    `<path d="${openings}${opening(door, arches.length)}" style="fill:${dark}"/>`
  );
}

/** The lamps in that house: its windows that are lit (all but a few), the light over its door, and what falls on the ground before that. frame: the colour of the bars across the windows. */
function lampsIn(r, name, frame) {
  const { panes, arches = [], door } = HOUSES[name];
  const lit = pick(r, LAMPS);
  const on = panes.filter((_, i) => r() < 0.8 || !i);
  const bars = on.map(([x, y, w, h]) => `M${fx(x + w / 2)} ${y}v${h}M${x} ${fx(y + h * 0.48)}h${w}`).join('');
  const [dx, dy, dw] = door;
  return (
    `<ellipse cx="${fx(dx + dw / 2)}" cy="1.500" rx="15" ry="4.500" style="fill:url(#dusk-lamplight)"/>` +
    `<path d="${on.map((p) => opening(p)).join('')}${arches.map((p) => opening(p, true)).join('')}" style="fill:${lit}"/>` +
    `<path d="M${fx(dx + 1)} ${fx(dy + 1.2)}h${fx(dw - 2)}v2.600h${fx(2 - dw)}Z" style="fill:${lit}"/>` +
    (bars && `<path d="${bars}" style="stroke:${frame};stroke-width:.9"/>`)
  );
}

/**
 * A row of houses along the window, from the left: { name, x, k: px a unit } each. names: which may be in it, by
 * turns (but only one church); size: how many px a unit is, [least, most]; gap: how much room is between two,
 * [least, most] px. taken: a stretch of the row that stays empty.
 */
function street(r, W, names, size, gap, taken = [0, 0]) {
  const out = [];
  let x = -between(r, 0, 20) * size[0];
  for (let i = 0; x < W; i++) {
    const next = names[i % names.length];
    const name = next === 'church' && out.some((o) => o.name === next) ? 'ell' : next;
    const k = between(r, ...size);
    const { left, right } = HOUSES[name];
    if (x < taken[1] && x + (left + right) * k > taken[0]) x = taken[1];
    out.push({ name, x: x + left * k, k });
    x += (left + right) * k + between(r, ...gap);
  }
  return out;
}

// What goes round in Dusk's sky, each in a 100-unit drawing about (0, 0).
const PLANETS = {
  gold: `<circle r="46" style="fill:url(#dusk-gold)"/>`,
  banded: `<circle r="46" style="fill:#e9cfae"/><path d="M-43 -16H43A46 46 0 0 1 45.6 -5H-45.6A46 46 0 0 1 -43 -16ZM-44.7 11H44.7A46 46 0 0 1 40 23H-40A46 46 0 0 1 -44.7 11Z" style="fill:#c98f6b"/><path d="M-34 -31H34A46 46 0 0 1 38 -26H-38A46 46 0 0 1 -34 -31Z" style="fill:#d9ac86"/><ellipse cx="18" cy="17" rx="9" ry="4.6" style="fill:#b5583e"/><circle r="46" style="fill:url(#dusk-dark)"/>`,
  ringed: `<path d="M-72 22A76 20 -17 0 1 72 -22" style="fill:none;stroke:#cdb98f;stroke-width:9;stroke-opacity:.75"/><circle r="32" style="fill:#ecd49a"/><path d="M-31 -8L30 -12V-4L-32 1Z" style="fill:#d8b878"/><circle r="32" style="fill:url(#dusk-dark)"/><path d="M-72 22A76 20 -17 0 0 72 -22" style="fill:none;stroke:#e8d7ac;stroke-width:9"/>`,
  red: `<circle r="40" style="fill:#e58a68"/><path d="M-22 -33.4A40 40 0 0 1 22 -33.4Q0 -24 -22 -33.4Z" style="fill:#fbe9dd"/><path d="M-30 6Q-10 -6 8 6T36 4Q30 20 10 18T-30 6Z" style="fill:#c56a4c"/><circle r="40" style="fill:url(#dusk-dark)"/>`,
  blue: `<circle r="44" style="fill:#8fb0ff"/><path d="M-41 -16Q0 -6 41 -16A44 44 0 0 1 42.7 -10.6Q0 -.6 -42.7 -10.6A44 44 0 0 1 -41 -16ZM-43.6 6Q0 16 43.6 6A44 44 0 0 1 42.5 11.4Q0 21.4 -42.5 11.4A44 44 0 0 1 -43.6 6Z" style="fill:#b9ceff"/><circle r="44" style="fill:url(#dusk-dark)"/>`,
  // (its dark side is there too, faintly lit: no stars show through it)
  moon: `<circle r="47.5" style="fill:#333e63"/><path d="M14 -46A48 48 0 1 0 46 14A38 38 0 1 1 14 -46Z" style="fill:#fff3d6"/>`,
};

const LAMPS = ['#ffd27a', '#ffc35c', '#ffe3a6'];

/** A lamp post standing on (0, 0), 30 tall, lit. */
const LAMP_POST =
  `<circle cy="-26" r="17" style="fill:url(#dusk-lamplight)"/><path d="M0 0V-22" style="stroke:#1c2135;stroke-width:1.8;stroke-linecap:round"/>` +
  `<path d="M-3.4 -22H3.4L4.4 -29H-4.4Z" style="fill:#ffe0a0"/><path d="M-5.4 -28.6L0 -33L5.4 -28.6Z" style="fill:#1c2135"/>`;

// The paints of Dusk's drawings: the observatory's walls and dome, the bright
// planet, the dark side of the others, and lamplight.
const DUSK_PAINTS = defs(
  lin(
    'dusk-wall',
    [
      [0, '#d5dbec'],
      [0.5, '#a7b0cc'],
      [1, '#737e9f'],
    ],
    [0, 0, 1, 0]
  ) +
    lin(
      'dusk-dome',
      [
        [0, '#f4f6fc'],
        [0.45, '#c3cbe0'],
        [1, '#76819f'],
      ],
      [0, 0, 1, 0]
    ) +
    rad(
      'dusk-gold',
      [
        [0, '#fffbe6'],
        [0.6, '#ffe9a8'],
        [1, '#ffcf5c'],
      ],
      0.4,
      0.38,
      0.6
    ) +
    lin(
      'dusk-dark',
      [
        [0.35, '#1d2338', 0],
        [1, '#1d2338', 0.6],
      ],
      [0, 0, 1, 0.4]
    ) +
    rad('dusk-lamplight', [
      [0, '#ffd98a', 0.6],
      [0.35, '#ffb95e', 0.24],
      [1, '#ffb95e', 0],
    ])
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
 * A <div> of a scene, as HTML (dusk.css places it absolutely). `cls`: its classes;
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
const screen = (inner, cls = 'dusk-full') => `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;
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
 * A still part of a scene (one element, such as `strip` and `screen` give), in a layer of its own from the
 * start: for the first one after a place where a win puts its pieces. Otherwise it shares a layer with what's under it, until those pieces
 * come between them: then it gets a new one, and a phone may show a frame before it has painted that, with
 * the part gone.
 */
const stays = (part) =>
  part.replace(
    /^<(\w+)(?: class="([^"]*)")?/,
    (_, tag, cls) => `<${tag} class="${cls ? `${cls} ` : ''}dusk-stays"`
  );
/** A part of the scene that moves or fades: an SVG in the scene's own pixels, no bigger than from `top` down to `bottom`. */
function band(W, H, cls, vars, inner, top, bottom = H) {
  const y = Math.max(0, Math.floor(top));
  const h = Math.ceil(bottom) - y;
  return sprite(cls, 0, y, W, h, `0 ${y} ${fx(W)} ${h}`, inner, vars);
}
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

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="dusk ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#39456a, #5a6090 60%, #8f7a96)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  {
    id: 'ringed-planet',
    name: { en: 'Ringed planet', es: 'Planeta con anillos' },
    draw: (s) => planet(s, 'ringed'),
  },
  { id: 'observatory', name: { en: 'Observatory', es: 'Observatorio' }, draw: (s) => observatory(s) },
  {
    id: 'planets',
    name: { en: 'Planets going round', es: 'Planetas en órbita' },
    fills: true,
    wide: true,
    draw: (w, h) => orrery(w, h),
  },
  { id: 'moon', name: { en: 'Crescent moon', es: 'Luna creciente' }, draw: (s) => planet(s, 'moon') },
  { id: 'cottage', name: { en: 'Cottage', es: 'Casita' }, draw: (s) => houseAt(s) },
  {
    id: 'meteors',
    name: { en: 'Shooting stars', es: 'Estrellas fugaces' },
    fills: true,
    draw: (w, h) => meteors(w, h),
  },
  {
    id: 'striped-planet',
    name: { en: 'Striped planet', es: 'Planeta rayado' },
    draw: (s) => planet(s, 'banded'),
  },
  { id: 'telescope', name: { en: 'Telescope', es: 'Telescopio' }, draw: (s) => telescope(s) },
  {
    id: 'village',
    name: { en: 'Village at night', es: 'Pueblo de noche' },
    fills: true,
    wide: true,
    draw: (w, h) => village(w, h),
  },
  { id: 'red-planet', name: { en: 'Red planet', es: 'Planeta rojo' }, draw: (s) => planet(s, 'red') },
  { id: 'lamp', name: { en: 'Lamp post', es: 'Farola' }, draw: (s) => lampPost(s) },
  { id: 'pines', name: { en: 'Pines', es: 'Pinos' }, draw: (s) => pineTrees(s) },
  { id: 'blue-planet', name: { en: 'Blue planet', es: 'Planeta azul' }, draw: (s) => planet(s, 'blue') },
  {
    id: 'hills',
    name: { en: 'Hills at dusk', es: 'Colinas al anochecer' },
    fills: true,
    draw: (w, h) => hillsAtDusk(w, h),
  },
  {
    id: 'bright-planet',
    name: { en: 'Bright planet', es: 'Planeta brillante' },
    draw: (s) => planet(s, 'gold'),
  },
];
