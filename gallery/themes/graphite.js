/*! Graphite, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A drawing on black paper: solids shaded in pencil that jump a hair as if
// drawn over and over, a great circle walked round with compasses, a yellow
// pencil going round it, and a sharpener, a rubber and curls of wood lying
// about. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and graphite.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="graphite.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, study } from './graphite.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = study(160, 'gem'); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, study, compassCircle, sharpener, rubber,
// shavings, colouringPencils, petalFlower.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(21), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="graphite graphite-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Graphite: a drawing on black paper: a great circle walked round with
 * compasses, solids shaded in pencil, and a yellow pencil going round the
 * circle. A second pencil, a sharpener and a rubber lie about.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  /** Metal from its light side to its dark one, across. */
  const metal = (id, light, mid, dark, way) =>
    lin(
      id,
      [
        [0, light],
        [0.4, mid],
        [1, dark],
      ],
      way
    );
  let h =
    defs(
      metal('graphite-brass', '#f3dd9a', '#c9a24a', '#7d6126', [0, 0, 1, 0]) +
        metal('graphite-steel', '#dfe4ea', '#a4abb6', '#6d747f') +
        rad('graphite-smudge', [
          [0, '#e9e9f2', 0.055],
          [0.6, '#d8d8e2', 0.022],
          [1, '#c8c8d2', 0],
        ])
    ) +
    el('graphite-glow', { background: 'radial-gradient(ellipse 90% 60% at 40% 40%, #242428, #161618 75%)' });
  // the paper's tooth, and smudges where a hand rested
  let grain = '';
  for (let i = 0; i < 700; i++) grain += `M${fx(r() * W)} ${fx(r() * H)}h.01`;
  let art = `<path d="${grain}" style="stroke:#fff;stroke-opacity:.09;stroke-width:1.300;stroke-linecap:round"/>`;
  for (const [x, y, q, a] of [
    [0.72, 0.36, 0.4, -24],
    [0.16, 0.3, 0.3, 30],
    [0.4, 0.62, 0.36, 8],
    [0.9, 0.86, 0.3, -40],
  ])
    art += `<ellipse cx="${fx(W * x)}" cy="${fx(H * y)}" rx="${fx(M * q)}" ry="${fx(M * q * 0.42)}" transform="rotate(${a} ${fx(W * x)} ${fx(H * y)})" style="fill:url(#graphite-smudge)"/>`;
  // the great circle, round the letters: smaller ones walked round it, and spokes
  const [cx, cy] = wide ? [W * 0.77, H * 0.59] : [W * 0.5, H * 0.785];
  const R = wide ? Math.min(H * 0.36, W * 0.21) : W * 0.47;
  layout.graphite = { cx, cy, R };
  let small = '';
  let spokes = '';
  for (let i = 0; i < 12; i++) {
    small += ring(...go(cx, cy, i * 30, R), R * (i % 2 ? 0.26 : 0.52));
    const [x, y] = go(cx, cy, i * 30, R * 1.2);
    spokes += `M${fx(cx)} ${fx(cy)}L${fx(x)} ${fx(y)}`;
  }
  /** The corners of a figure with n sides drawn inside the circle, the first at angle a0. */
  const figure = (n, a0) => closed(Array.from({ length: n }, (_, k) => go(cx, cy, a0 + (k * 360) / n, R)));
  art +=
    sketch(ring(cx, cy, R), 1.6, 0.6) +
    sketch(ring(cx, cy, R * 1.12), 0.9, 0.35) +
    sketch(small, 0.8, 0.3) +
    sketch(spokes, 0.7, 0.18) +
    `<path d="${figure(3, 0)}" style="fill:none;stroke:#f5b13d;stroke-opacity:.55;stroke-width:1.4"/><path d="${figure(4, 45)}" style="fill:none;stroke:#4fc3a1;stroke-opacity:.5;stroke-width:1.4"/>`;
  h += screen(art);
  // the ruler's marks round the outside, turning
  const Q = R * 1.2;
  let ticks = '';
  for (let i = 0; i < 120; i++) {
    const [x0, y0] = go(0, 0, i * 3, R * 1.12);
    const [x1, y1] = go(0, 0, i * 3, R * (i % 10 ? 1.145 : 1.185));
    ticks += `M${fx(x0)} ${fx(y0)}L${fx(x1)} ${fx(y1)}`;
  }
  const about = `${fx(-Q)} ${fx(-Q)} ${fx(Q * 2)} ${fx(Q * 2)}`;
  h += sprite('graphite-spin-rev', cx - Q, cy - Q, Q * 2, Q * 2, about, sketch(ticks, 0.8, 0.4), {
    '--d': '200s',
  });
  // the solids, redrawn all the time, never quite the same: they jump a hair to and fro
  // (the less high a window that isn't wide, the smaller they are, and the cone stays left of the pencil:
  // tall is 0 for a square one and 1 for a phone's)
  const tall = Math.min(1, Math.max(0, H / M - 1) / 1.1);
  const part = 0.68 + 0.32 * tall;
  const solids = wide
    ? [
        ['ball', 0.08, 0.24, 0.11],
        ['box', 0.545, 0.2, 0.09],
        ['cone', 0.085, 0.8, 0.11],
        ['gem', 0.545, 0.76, 0.075],
      ]
    : [
        ['ball', 0.15, 0.1, 0.125 * part],
        ['box', 0.85, 0.19, 0.12 * part],
        ['cone', 0.08 + 0.035 * tall, 0.36 + 0.17 * tall, 0.105 * part],
        ['gem', 0.86, 0.53, 0.105 * part],
      ];
  solids.forEach(([kind, x, y, s], i) => {
    const q = M * s;
    h += sprite(
      'graphite-boil',
      W * x - q * 1.9,
      H * y - q * 1.6,
      q * 3.8,
      q * 3.2,
      `${fx(-q * 1.9)} ${fx(-q * 1.6)} ${fx(q * 3.8)} ${fx(q * 3.2)}`,
      SOLIDS[kind](r, q, `graphite-solid${i}`),
      { '--delay': `${-i * 0.35}s` }
    );
  });
  // what lies on the paper: a second pencil, the sharpener with its shavings, and the rubber with its crumbs
  /** A thing ([its outline, its picture] about (0, 0)) at (x, y), turned by `a`, `k` times its size, and its shadow. */
  const lay = (x, y, a, k, [outline, picture]) =>
    [
      [M * 0.009, M * 0.012, `<path d="${outline}" style="fill:#000;fill-opacity:.5"/>`],
      [0, 0, picture],
    ]
      .map(
        ([dx, dy, inner]) =>
          `<g transform="translate(${fx(x + dx)} ${fx(y + dy)}) rotate(${a}) scale(${fx(k)})">${inner}</g>`
      )
      .join('');
  const u = M / (wide ? 520 : 412);
  const long = M * (wide ? 0.44 : 0.6);
  const [px, py, pa] = wide ? [W * 0.27, H * 0.965, 72] : [W * 0.33, H * 0.968, -83];
  const half = long * 0.036;
  const outline = `M0 0L${fx(-half)} ${fx(-half * 4.2)}V${fx(-long)}H${fx(half)}V${fx(-half * 4.2)}Z`;
  let things = lay(px, py, pa, 1, [outline, pencil(long, GREEN, '#4fc3a1')]);
  const [sx, sy, sa] = wide ? [W * 0.215, H * 0.955, -8] : [W * 0.475, H * 0.966, 172];
  things += lay(sx, sy, sa, u * 0.72, SHARPENER);
  for (const [x, y, q, a, paint] of wide
    ? [
        [-0.06, -0.035, 21, 20, GREEN[1]],
        [-0.042, 0.03, 15, 140, YELLOW[1]],
        [0.02, -0.08, 16, 250, YELLOW[1]],
        [0.345, 0.015, 17, 80, GREEN[1]],
      ]
    : [
        [0.135, -0.014, 19, 20, GREEN[1]],
        [0.1, 0.018, 13, 140, YELLOW[1]],
        [0.22, 0.012, 15, 250, YELLOW[1]],
        [-0.41, -0.075, 17, 300, GREEN[1]],
      ])
    things += lay(sx + W * x, sy + H * y, a, u, shaving(r, q, paint));
  const [ex, ey, ea] = wide ? [W * 0.475, H * 0.95, -14] : [W * 0.885, H * 0.945, -20];
  let crumbs = '';
  for (let i = 0; i < 26; i++) {
    const [x, y] = go(ex, ey, between(r, 60, 300), u * between(r, 38, 66));
    crumbs += `M${fx(x)} ${fx(y)}l${fx(u * between(r, -4, 4))} ${fx(u * between(r, -2, 2))}`;
  }
  things += `<path d="${crumbs}" style="stroke:#d8d5cd;stroke-opacity:.7;stroke-width:${fx(u * 1.7)};stroke-linecap:round"/>${lay(ex, ey, ea, u * 0.86, RUBBER)}`;
  h += strip(W, H, things, H * (wide ? 0.74 : 0.84));
  // the yellow pencil going round the circle, the line fresh behind its point
  const [x0, y0] = go(0, 0, -70, R);
  let arc = '';
  // (the fresh line fades along its length: seven pieces, each fainter)
  for (let k = 0; k < 7; k++) {
    const [ax, ay] = go(0, 0, -k * 10, R);
    const [bx, by] = go(0, 0, -(k + 1) * 10 - 0.6, R);
    arc += `<path d="M${fx(ax)} ${fx(ay)}A${fx(R)} ${fx(R)} 0 0 0 ${fx(bx)} ${fx(by)}" style="fill:none;stroke:#ffc95e;stroke-opacity:${fx(0.95 - k * 0.13)};stroke-width:2.6"/>`;
  }
  const round = { '--d': '36s', '--delay': '-29s' };
  // (only the part the line is in, not the whole circle, is one moving piece)
  const box = [x0 - 6, -R - 6, -x0 + 12, y0 + R + 12];
  h += sprite('graphite-spin', cx + box[0], cy + box[1], box[2], box[3], box.map(fx).join(' '), arc, {
    'transform-origin': `${fx(-box[0])}px ${fx(-box[1])}px`,
    transform: 'rotate(290deg)', // (where it and the pencil stay with motion reduced)
    ...round,
  });
  // the pencil: its point goes round, and it leans towards the middle of the
  // page all the way, as if held by someone sitting there
  const L = M * (wide ? 0.6 : 0.64);
  const [side, up, below] = [L * 0.56, L * 1.01, L * 0.05]; // how far its drawing goes from its point
  const place = {
    left: `${fx(cx - side)}px`,
    top: `${fx(cy - up)}px`,
    width: `${fx(side * 2)}px`,
    height: `${fx(up + below)}px`,
  };
  const point = `${fx(side)}px ${fx(up)}px`;
  h += el(
    'graphite-draw',
    { ...place, 'transform-origin': point, '--R': `${fx(R)}px`, ...round },
    el(
      'graphite-full graphite-lean',
      { 'transform-origin': point, ...round },
      `<svg viewBox="${fx(-side)} ${fx(-up)} ${fx(side * 2)} ${fx(up + below)}" style="width:100%;height:100%">${pencil(L, YELLOW)}</svg>`
    )
  );
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The drawing is
 * coloured in, petal by petal, while the pencil races round it.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.graphite-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 7);
  const layer = document.createElement('div');
  layer.className = 'graphite-win';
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

/** Win: the drawing is coloured in, petal by petal, while the pencil races round it. */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  const { cx, cy, R } = layout.graphite;
  const cols = ['#f5b13d', '#4fc3a1', '#ff8a5c', '#6cb6ff', '#ffd27a', '#8fe3c8'];
  let h = '';
  // two rings of petals: [how many, from, to (parts of R), half as wide as this, when the ring starts]
  for (const [n, a, b, w, t0] of [
    [12, 0.12, 0.98, 0.15, 0.1],
    [12, 0.9, 1.62, 0.17, 0.75],
  ]) {
    for (let i = 0; i < n; i++) {
      const turn = i * (360 / n) + (t0 > 0.5 ? 15 : 0);
      const [A, B, w1] = [R * a, R * b, R * w];
      // coloured in from its foot to its tip in slanting strokes, not always up to the line
      let strokes = '';
      for (let k = 0; k <= 46; k++) {
        const right = k % 2;
        const t = Math.min(0.97, Math.max(0.03, k / 46 + (right ? 0.075 : -0.075)));
        const x = 3.9 * w1 * t * (1 - t) * (right ? 1 : -1) * between(r, 0.82, 1.02);
        const y = -A - (B - A) * (1.05 * t * (1 - t) ** 2 + 2.1 * t * t * (1 - t) + t ** 3);
        strokes += `${k ? 'L' : 'M'}${fx(x)} ${fx(y)}`;
      }
      const petal = `M0 ${fx(-A)}C${fx(-w1 * 1.3)} ${fx(-A - (B - A) * 0.35)} ${fx(-w1 * 1.3)} ${fx(-A - (B - A) * 0.7)} 0 ${fx(-B)}C${fx(w1 * 1.3)} ${fx(-A - (B - A) * 0.7)} ${fx(w1 * 1.3)} ${fx(-A - (B - A) * 0.35)} 0 ${fx(-A)}Z`;
      const c = cols[(i + (t0 > 0.5 ? 1 : 0)) % cols.length];
      h += sprite(
        'graphite-colour',
        cx - w1,
        cy - B,
        w1 * 2,
        B - A,
        `${fx(-w1)} ${fx(-B)} ${fx(w1 * 2)} ${fx(B - A)}`,
        `<path d="${petal}" style="fill:${c};fill-opacity:.34;stroke:${c};stroke-width:1.6"/><path d="${strokes}" style="fill:none;stroke:${c};stroke-opacity:.6;stroke-width:${fx((B - A) * 0.026)};stroke-linejoin:round"/>`,
        {
          'transform-origin': `${fx(w1)}px ${fx(B)}px`,
          '--a': deg(turn),
          '--t': `${fx(t0 + i * 0.09)}s`,
        }
      );
    }
  }
  // crumbs of colour flying off
  for (let i = 0; i < 4; i++) {
    const bits = [];
    for (let k = 0; k < 14; k++) {
      const [x, y] = go(0, 0, r() * 360, M * between(r, 0.1, 0.34));
      const c = pick(r, cols);
      bits.push([x, y, M * between(r, 0.008, 0.018), `linear-gradient(${c}, ${c})`]);
    }
    h += cluster('graphite-puff', ...go(cx, cy, i * 90 + 45, R), bits, {
      '--turn': deg(between(r, -50, 50)),
      '--d': '1.75s',
      '--t': `${fx(0.5 + i * 0.4)}s`,
    });
  }
  return h;
}

// ---------------- one thing at a time ----------------

/** A solid shaded in pencil, `size` px across, jumping a hair as if drawn over and over. name: 'ball', 'box', 'cone' or 'gem'. */
export function study(size, name = 'ball') {
  const q = size * (name === 'cone' ? 0.33 : 0.36);
  const [w, h] = [size / 2, size * (name === 'cone' ? 0.6 : 0.52)];
  return box(
    size,
    size,
    el(
      'graphite-boil graphite-full',
      { '--delay': '0s' },
      `<svg viewBox="${fx(-w)} ${fx(-h)} ${size} ${size}" style="width:100%;height:100%">${SOLIDS[name](seeded(4), q, `graphite-solid${name}`)}</svg>`
    )
  );
}

/** The great circle, walked round with compasses, `size` px across, and a pencil going round it. */
export function compassCircle(size) {
  const [c, cy, R] = [size / 2, size * 0.61, size * 0.27];
  let small = '';
  let spokes = '';
  for (let i = 0; i < 12; i++) {
    small += ring(...go(c, cy, i * 30, R), R * (i % 2 ? 0.26 : 0.42));
    spokes += `M${fx(c)} ${fx(cy)}L${go(c, cy, i * 30, R * 1.12)
      .map(fx)
      .join(' ')}`;
  }
  /** The corners of a figure with n sides inside the circle. */
  const figure = (n, a0) => closed(Array.from({ length: n }, (_, k) => go(c, cy, a0 + (k * 360) / n, R)));
  const L = size * 0.33;
  const point = `${fx(L * 0.56)}px ${fx(L * 1.01)}px`;
  const round = { '--d': '14s', '--delay': '-11s' };
  return box(
    size,
    size,
    defs(
      lin(
        'graphite-brass',
        [
          [0, '#f3dd9a'],
          [0.4, '#c9a24a'],
          [1, '#7d6126'],
        ],
        [0, 0, 1, 0]
      )
    ) +
      screen(
        sketch(ring(c, cy, R), 1.6, 0.7) +
          sketch(small, 0.8, 0.35) +
          sketch(spokes, 0.7, 0.2) +
          `<path d="${figure(3, 0)}" style="fill:none;stroke:#f5b13d;stroke-opacity:.7;stroke-width:1.4"/><path d="${figure(4, 45)}" style="fill:none;stroke:#4fc3a1;stroke-opacity:.65;stroke-width:1.4"/>`
      ) +
      el(
        'graphite-draw',
        {
          left: `${fx(c - L * 0.56)}px`,
          top: `${fx(cy - L * 1.01)}px`,
          width: `${fx(L * 1.12)}px`,
          height: `${fx(L * 1.06)}px`,
          'transform-origin': point,
          '--R': `${fx(R)}px`,
          ...round,
        },
        el(
          'graphite-full graphite-lean',
          { 'transform-origin': point, ...round },
          `<svg viewBox="${fx(-L * 0.56)} ${fx(-L * 1.01)} ${fx(L * 1.12)} ${fx(L * 1.06)}" style="width:100%;height:100%">${pencil(L, YELLOW)}</svg>`
        )
      )
  );
}

/** A steel pencil sharpener, `size` px across, with a curl of wood off the pencil. */
export const sharpener = (size) =>
  box(
    size,
    size,
    defs(
      lin('graphite-steel', [
        [0, '#dfe4ea'],
        [0.4, '#a4abb6'],
        [1, '#6d747f'],
      ])
    ) +
      sprite(
        '',
        0,
        0,
        size,
        size,
        '-44 -44 88 88',
        lying(SHARPENER, -5, 9, -14) + lying(shaving(seeded(2), 14, YELLOW[1]), 25, -22, 200)
      )
  );

/** A thing ([its outline, its picture]) at (x, y), turned by `a`, with its shadow under it. */
const lying = ([outline, picture], x, y, a) =>
  `<path d="${outline}" transform="translate(${x + 3} ${y + 4}) rotate(${a})" style="fill:#000;fill-opacity:.45"/><g transform="translate(${x} ${y}) rotate(${a})">${picture}</g>`;

/** A rubber in its paper sleeve, `size` px across, rubbing something out: to and fro, and its crumbs. */
export function rubber(size) {
  const r = seeded(7);
  let crumbs = '';
  for (let i = 0; i < 30; i++) {
    const [x, y] = [between(r, -42, 42), between(r, 19, 34)];
    crumbs += `M${fx(x)} ${fx(y)}l${fx(between(r, -3, 3))} ${fx(between(r, -1.5, 1.5))}`;
  }
  return box(
    size,
    size,
    sprite(
      '',
      0,
      0,
      size,
      size,
      '-50 -50 100 100',
      `<path d="${crumbs}" style="stroke:#d8d5cd;stroke-opacity:.8;stroke-width:1.8;stroke-linecap:round"/>`
    ) + sprite('graphite-rub', 0, 0, size, size, '-50 -50 100 100', lying(RUBBER, 0, 0, -16))
  );
}

/** Curls of wood off a pencil sharpener, scattered over a box of `w` x `h` px. Another `seed` scatters them another way. */
export function shavings(w, h, seed = 9) {
  const r = seeded(seed);
  const m = Math.min(w, h);
  const paints = [YELLOW[1], GREEN[1], '#e2574c', '#5b9bea', '#b48ae0'];
  let out = '';
  const spots = [];
  for (let tries = 0; spots.length < Math.round((9 * w * h) / (m * m)) && tries < 600; tries++) {
    const [x, y, q] = [r() * w, r() * h, m * between(r, 0.07, 0.13)];
    if (spots.some((s) => Math.hypot(s[0] - x, s[1] - y) < (s[2] + q) * 1.05)) continue;
    spots.push([x, y, q]);
    const [outline, picture] = shaving(r, q, paints[spots.length % paints.length]);
    const turn = fx(r() * 360);
    out +=
      `<path d="${outline}" transform="translate(${fx(x + m * 0.012)} ${fx(y + m * 0.016)}) rotate(${turn})" style="fill:#000;fill-opacity:.45"/>` +
      `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${turn})">${picture}</g>`;
  }
  return box(w, h, screen(out), 'graphite-cut');
}

/** Colouring pencils in a row, `size` px across. */
export function colouringPencils(size) {
  const sets = [
    ['#ff9d92', '#ea5a4f', '#a8322c'],
    ['#ffbd7a', '#f58a34', '#b45a14'],
    YELLOW,
    ['#b9e08a', '#7dbb46', '#4a7d22'],
    GREEN,
    ['#8cc4ff', '#4a90e2', '#2460a4'],
    ['#cdb0f5', '#9a6fdb', '#633f9e'],
  ];
  const L = size * 0.86;
  return box(
    size,
    size,
    defs(
      lin(
        'graphite-brass',
        [
          [0, '#f3dd9a'],
          [0.4, '#c9a24a'],
          [1, '#7d6126'],
        ],
        [0, 0, 1, 0]
      )
    ) +
      sets
        .map((c, i) =>
          sprite(
            'graphite-peep',
            size * (0.11 + 0.13 * i) - L * 0.04,
            size * 0.07,
            L * 0.08,
            L,
            `${fx(-L * 0.04)} ${fx(-L)} ${fx(L * 0.08)} ${fx(L)}`,
            `<g transform="translate(0 ${fx(-L)}) rotate(180)">${pencil(L, c, c[1])}</g>`,
            { '--delay': `${fx(-i * 0.45)}s` }
          )
        )
        .join('')
  );
}

/** A flower coloured in petal by petal, `size` px across, over and over. */
export function petalFlower(size, seed = 3) {
  const r = seeded(seed);
  const c = size / 2;
  const cols = ['#f5b13d', '#4fc3a1', '#ff8a5c', '#6cb6ff', '#ffd27a', '#8fe3c8'];
  const [A, B, w1] = [size * 0.05, size * 0.44, size * 0.072];
  let out = '';
  for (let i = 0; i < 12; i++) {
    const paint = cols[i % 6];
    let strokes = '';
    for (let k = 0; k <= 46; k++) {
      const right = k % 2;
      const t = Math.min(0.97, Math.max(0.03, k / 46 + (right ? 0.075 : -0.075)));
      const y = -A - (B - A) * (1.05 * t * (1 - t) ** 2 + 2.1 * t * t * (1 - t) + t ** 3);
      strokes += `${k ? 'L' : 'M'}${fx(3.9 * w1 * t * (1 - t) * (right ? 1 : -1) * between(r, 0.82, 1.02))} ${fx(y)}`;
    }
    /** How far up the petal is, `t` of the way from its foot to its tip. */
    const y = (t) => fx(-A - (B - A) * t);
    out += sprite(
      'graphite-petal',
      c - w1,
      c - B,
      w1 * 2,
      B - A,
      `${fx(-w1)} ${fx(-B)} ${fx(w1 * 2)} ${fx(B - A)}`,
      `<path d="M0 ${fx(-A)}C${fx(-w1 * 1.3)} ${y(0.35)} ${fx(-w1 * 1.3)} ${y(0.7)} 0 ${fx(-B)}C${fx(w1 * 1.3)} ${y(0.7)} ${fx(w1 * 1.3)} ${y(0.35)} 0 ${fx(-A)}Z" style="fill:${paint};fill-opacity:.34;stroke:${paint};stroke-width:1.6"/><path d="${strokes}" style="fill:none;stroke:${paint};stroke-opacity:.6;stroke-width:${fx((B - A) * 0.026)};stroke-linejoin:round"/>`,
      { 'transform-origin': `${fx(w1)}px ${fx(B)}px`, '--a': deg(i * 30), '--delay': `${fx(i * 0.22 - 5)}s` }
    );
  }
  return box(size, size, out);
}

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

const LEAD = '#e9e9e4';

/** A line drawn by hand: gone over twice, not quite in the same place. w: how thick; o: how hard it was pressed. */
function sketch(d, w = 1, o = 0.55) {
  return `<path d="${d}" style="fill:none;stroke:${LEAD};stroke-opacity:${o};stroke-width:${fx(w)};stroke-linecap:round;stroke-linejoin:round"/><path d="${d}" transform="translate(${fx(w * 0.7)} ${fx(-w * 0.5)}) rotate(.25)" style="fill:none;stroke:${LEAD};stroke-opacity:${fx(o * 0.45)};stroke-width:${fx(w * 0.7)};stroke-linecap:round;stroke-linejoin:round"/>`;
}

/** A clip path in the shape `d`. */
function clip(id, d) {
  return `<clipPath id="${id}"><path d="${d}"/></clipPath>`;
}

/** A closed shape through points, as path commands. */
function closed(pts) {
  return `M${pts.map(([x, y]) => `${fx(x)} ${fx(y)}`).join('L')}Z`;
}

/** Where the light on the drawings comes from: the upper left, and a little in front. */
const LAMP = [-0.52, -0.6, 0.61];

/** How brightly the lamp lights something facing `n` ([right, down, towards us]), 0 to 1. */
function facing(n) {
  return Math.max(0, n.reduce((sum, v, i) => sum + v * LAMP[i], 0) / Math.hypot(...n));
}

/**
 * Pencil shading. The paper is black, so the pencil draws the light: lines at
 * `a` degrees and `gap` apart, over a box R each way from (0, 0), pressed
 * harder where `tone(x, y)` is brighter (0 to 1), and lifted off where it's
 * dark. `id`: a clip path to stay inside, if any.
 */
function shade(r, R, a, gap, tone, id) {
  const lots = ['', '', '', '', '', ''];
  const [c, s] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
  const far = R * 1.45;
  const step = gap * 1.7; // each line is made of bits this long
  for (let x = -far; x < far; x += gap * between(r, 0.8, 1.2)) {
    const slant = between(r, -0.025, 0.025);
    let last = -1;
    for (let y = -far + r() * step; y < far; y += step) {
      const [x0, x1, y1] = [x + slant * y, x + slant * (y + step), y + step];
      const [X, Y] = [x0 * c - y * s, x0 * s + y * c];
      const t = Math.abs(X) > R || Math.abs(Y) > R ? 0 : tone(X, Y) * between(r, 0.9, 1.1);
      const lot = t < 0.05 ? -1 : Math.min(5, Math.floor(t * 6));
      if (lot >= 0) {
        if (lot !== last) lots[lot] += `M${fx(X)} ${fx(Y)}`;
        lots[lot] += `L${fx(x1 * c - y1 * s)} ${fx(x1 * s + y1 * c)}`;
      }
      last = lot;
    }
  }
  const lines = lots
    .map((d, i) => d && `<path d="${d}" style="stroke-opacity:${fx(0.1 + i * 0.15)};stroke-linecap:butt"/>`)
    .join('');
  return `<g${id ? ` clip-path="url(#${id})"` : ''} style="fill:none;stroke:${LEAD};stroke-width:${fx(gap * 0.52)};stroke-linejoin:round">${lines}</g>`;
}

/** The table a solid stands on: a little light on it, round the solid's shadow (an ellipse at (x, y), rx by ry). */
function table(r, q, x, y, rx, ry) {
  return shade(r, q * 1.9, 84, q * 0.075, (X, Y) => {
    if (((X - x) / rx) ** 2 + ((Y - y) / ry) ** 2 < 1) return 0;
    return 0.42 * Math.exp(-((X / (q * 1.05)) ** 2) - ((Y - y) / (q * 0.3)) ** 2);
  });
}

// Studies of solids in pencil, about (0, 0) and roughly q from the middle to
// an edge. `id` names their clip paths, so no two on screen share one.
const SOLIDS = {
  /** A ball: shaded with lines two ways. */
  ball(r, q, id) {
    /** The light on the ball at (x, y): most where it faces the lamp, and a little thrown back up by the table. */
    const tone = (x, y) => {
      const z = Math.sqrt(Math.max(0, 1 - (x * x + y * y) / (q * q)));
      return 0.04 + 0.95 * facing([x / q, y / q, z]) ** 1.5 + (y > 0 && x > 0 ? 0.3 * (1 - z) ** 3 : 0);
    };
    return (
      table(r, q, q * 0.5, q * 0.98, q * 1.05, q * 0.17) +
      clip(id, ring(0, 0, q)) +
      `<path d="${ring(0, 0, q)}" style="fill:#141416"/>` +
      shade(r, q, 38, q * 0.062, tone, id) +
      shade(r, q, -22, q * 0.085, (x, y) => tone(x, y) ** 2 * 0.7, id) +
      sketch(ring(0, 0, q), 1.1, 0.5)
    );
  },
  /** A box seen from above one corner: its top in the light, its right side in the shade. */
  box(r, q, id) {
    const [A, B, C, D] = [
      [-0.95, -0.42],
      [0.1, -0.12],
      [1.02, -0.55],
      [-0.05, -0.85],
    ].map(([x, y]) => [q * x, q * y]);
    /** The corner under one of the top's corners, or a place `t` of the way down to it. */
    const down = ([x, y], t = 1) => [x, y + q * 1.12 * t];
    const sides = [
      [closed([A, B, C, D]), 74, () => 0.82],
      [closed([A, B, down(B), down(A, 0.94)]), 16, (x, y) => 0.46 - 0.16 * (y / q)],
      [closed([B, C, down(C, 0.94), down(B)]), -24, (x, y) => 0.16 + 0.12 * (y / q)],
    ];
    return (
      table(r, q, q * 0.62, q * 0.86, q * 1.05, q * 0.24) +
      sides
        .map(
          ([d, a, tone], i) =>
            clip(`${id}${i}`, d) +
            `<path d="${d}" style="fill:#141416"/>${shade(r, q * 1.1, a, q * 0.066, tone, `${id}${i}`)}`
        )
        .join('') +
      sketch(sides.map(([d]) => d).join(''), 1.2, 0.65)
    );
  },
  /** A cone, darker round its right side. */
  cone(r, q, id) {
    const [w, top, foot] = [q * 0.8, -q * 1.35, q * 0.62];
    const d = `M0 ${fx(top)}L${fx(w)} ${fx(foot)}A${fx(w)} ${fx(w * 0.3)} 0 0 1 ${fx(-w)} ${fx(foot)}Z`;
    /** The light on its side at (x, y). */
    const tone = (x, y) => {
      const u = Math.max(-1, Math.min(1, x / Math.max(1, (w * (y - top)) / (foot - top))));
      return 0.04 + 0.95 * facing([u, -0.35, Math.sqrt(1 - u * u)]) ** 1.6 + (u > 0.75 ? 0.12 : 0);
    };
    return (
      table(r, q, q * 0.55, q * 0.74, q * 0.95, q * 0.16) +
      clip(id, d) +
      `<path d="${d}" style="fill:#141416"/>` +
      shade(r, q * 1.5, 6, q * 0.06, tone, id) +
      shade(r, q * 1.5, -68, q * 0.1, (x, y) => tone(x, y) ** 2 * 0.55, id) +
      sketch(d, 1.1, 0.55)
    );
  },
  /** A solid with twenty sides (an icosahedron), each a triangle shaded its own way. */
  gem(r, q, id) {
    const g = (1 + Math.sqrt(5)) / 2;
    const corners = [];
    for (const a of [-1, 1]) for (const b of [-g, g]) corners.push([0, a, b], [a, b, 0], [b, 0, a]);
    // turned a little each way, so that no edge points straight at us
    const pts = corners.map(([x, y, z]) => {
      const [x1, z1] = [x * Math.cos(0.42) + z * Math.sin(0.42), z * Math.cos(0.42) - x * Math.sin(0.42)];
      const [y1, z2] = [y * Math.cos(0.3) - z1 * Math.sin(0.3), z1 * Math.cos(0.3) + y * Math.sin(0.3)];
      return [x1, y1, z2].map((v) => (v * q) / Math.hypot(1, g));
    });
    /** Whether corners i and j share an edge. */
    const near = (i, j) => Math.hypot(...corners[i].map((v, k) => v - corners[j][k])) < 2.1;
    let faces = '';
    let edges = '';
    for (let i = 0; i < 12; i++)
      for (let j = i + 1; j < 12; j++)
        for (let k = j + 1; k < 12; k++) {
          if (!near(i, j) || !near(j, k) || !near(i, k)) continue;
          const three = [pts[i], pts[j], pts[k]];
          const n = [0, 1, 2].map((v) => three.reduce((sum, p) => sum + p[v], 0));
          if (n[2] <= 0) continue; // (it's round the back)
          const d = closed(three);
          const cid = `${id}-${i}-${j}-${k}`;
          const lit = 0.05 + 0.95 * facing(n) ** 1.7;
          edges += d;
          faces +=
            clip(cid, d) +
            `<path d="${d}" style="fill:#141416"/>${shade(r, q * 1.05, (i * 47 + j * 31 + k * 13) % 180, q * 0.07, () => lit, cid)}`;
        }
    return table(r, q, q * 0.45, q * 0.92, q * 0.95, q * 0.17) + faces + sketch(edges, 1, 0.6);
  },
};

/**
 * A pencil with its point at (0, 0), lying straight up the page, L long:
 * sharpened wood, six sides, a brass band and a rubber. Colours: its light
 * side, its middle, its dark side; `tip`: its lead.
 */
function pencil(L, [light, body, dark], tip = '#d9d9d4') {
  const w = L * 0.036;
  // one long side, from x0 to x1 (in half-widths), its sharpened end scalloped
  const face = (x0, x1, c) =>
    `<path d="M${fx(w * x0)} ${fx(-w * 4)}Q${fx((w * (x0 + x1)) / 2)} ${fx(-w * 3.25)} ${fx(w * x1)} ${fx(-w * 4)}V${fx(-L * 0.88)}H${fx(w * x0)}Z" style="fill:${c}"/>`;
  return (
    `<path d="M0 0L${fx(-w)} ${fx(-w * 4.2)}H${fx(w)}Z" style="fill:#e9c79a"/><path d="M0 0L${fx(w * 0.2)} ${fx(-w * 4.2)}H${fx(w)}Z" style="fill:#b98f61"/><path d="M0 0L${fx(-w * 0.32)} ${fx(-w * 1.3)}H${fx(w * 0.32)}Z" style="fill:${tip}"/>` +
    face(-1, -0.34, light) +
    face(-0.34, 0.34, body) +
    face(0.34, 1, dark) +
    `<path d="M${fx(-w * 1.06)} ${fx(-L * 0.88)}V${fx(-L * 0.94)}H${fx(w * 1.06)}V${fx(-L * 0.88)}Z" style="fill:url(#graphite-brass)"/><path d="M${fx(-w * 1.06)} ${fx(-L * 0.9)}h${fx(w * 2.12)}M${fx(-w * 1.06)} ${fx(-L * 0.92)}h${fx(w * 2.12)}" style="stroke:#6d5a2c;stroke-opacity:.6;stroke-width:${fx(w * 0.14)}"/>` +
    `<path d="M${fx(-w * 0.95)} ${fx(-L * 0.94)}V${fx(-L * 0.985)}Q${fx(-w * 0.9)} ${fx(-L)} 0 ${fx(-L)}T${fx(w * 0.95)} ${fx(-L * 0.985)}V${fx(-L * 0.94)}Z" style="fill:#e58f8a"/>`
  );
}

const YELLOW = ['#ffd27a', '#f5b13d', '#b97a16'];

const GREEN = ['#83dcc2', '#4fc3a1', '#267a63'];

/**
 * A shaving off a pencil sharpener, about (0, 0) and q to its edge: a fan of
 * thin wood curled round, its wavy edge still the colour of the pencil. Gives
 * its outline (for its shadow) and its picture.
 */
function shaving(r, q, paint) {
  const N = 12;
  const swirl = Array.from({ length: N + 1 }, (_, i) => {
    const t = i / N;
    return { a: 300 * t, out: q * (1 - 0.34 * t), into: q * (0.34 - 0.16 * t) };
  });
  let edge = `M${go(0, 0, 0, swirl[0].out).map(fx).join(' ')}`;
  let grain = '';
  for (let i = 1; i <= N; i++) {
    const [m, p] = [(swirl[i].a + swirl[i - 1].a) / 2, swirl[i]];
    edge += `Q${go(0, 0, m, p.out * between(r, 1.14, 1.22))
      .map(fx)
      .join(' ')} ${go(0, 0, p.a, p.out).map(fx).join(' ')}`;
    grain += `M${go(0, 0, p.a, p.into * 1.1)
      .map(fx)
      .join(' ')}L${go(0, 0, p.a, p.out * 0.94)
      .map(fx)
      .join(' ')}`;
  }
  const back = [...swirl]
    .reverse()
    .map((p) => `L${go(0, 0, p.a, p.into).map(fx).join(' ')}`)
    .join('');
  // (the last part of the curl goes under the first, in its shade)
  const under = `M0 0${[230, 250, 270, 290, 300]
    .map(
      (a) =>
        `L${go(0, 0, a, q * 0.86)
          .map(fx)
          .join(' ')}`
    )
    .join('')}Z`;
  return [
    `${edge}${back}Z`,
    `<path d="${edge}${back}Z" style="fill:#ddb482"/><path d="${grain}" style="stroke:#a97d4e;stroke-width:${fx(q * 0.045)};stroke-opacity:.8"/>` +
      `<path d="${edge}" style="fill:none;stroke:${paint};stroke-width:${fx(q * 0.13)};stroke-linejoin:round"/>` +
      `<path d="${under}" style="fill:#3a2712;fill-opacity:.28"/>`,
  ];
}

/** A steel pencil sharpener from above, 60 wide and 40 tall, about (0, 0): its outline (for its shadow) and its picture. */
const SHARPENER = [
  'M-27-13L27-19Q31-19 31-15V17Q31 21 27 21L-27 15Q-31 15-31 11V-9Q-31-13-27-13Z',
  '<path d="M-27-13L27-19Q30-19 30-16V16Q30 19 27 19L-27 13Q-30 13-30 10V-10Q-30-13-27-13Z" style="fill:url(#graphite-steel)"/>' +
    '<path d="M-24-13.300V-7M-19-13.900V-7.500M-14-14.400V-8M-9-15V-8.600M-4-15.600V-9.200M1-16.100V-9.700M6-16.700V-10.200M11-17.200V-10.700M16-17.800V-11.300M21-18.300V-11.800' +
    'M-24 13.300V7M-19 13.900V7.500M-14 14.400V8M-9 15V8.600M-4 15.600V9.200M1 16.100V9.700M6 16.700V10.200M11 17.200V10.700M16 17.800V11.300M21 18.300V11.800" style="stroke:#5d636d;stroke-width:1.600"/>' +
    '<path d="M30-9L-6-2.500V2.500L30 9Z" style="fill:#1a1b1e"/>' + // where the pencil goes in
    '<path d="M-26-9L25 1.500L23 10.500L-28 0Z" style="fill:#eef1f5"/><path d="M-28 0L23 10.500L22.400 13L-28.400 2.500Z" style="fill:#a9b1bd"/>' + // the blade
    '<circle cx="-2" cy=".8" r="4.600" style="fill:#c6a052"/><path d="M-5.200 .1L1.200 1.500" style="stroke:#6d5422;stroke-width:1.400"/>',
];

/** A rubber in its paper sleeve, 76 wide and 34 tall, about (0, 0), one corner worn round: its outline and its picture. */
const RUBBER = [
  'M-36-16H36Q39-16 39-13V15Q39 18 36 18H-36Q-39 18-39 15V-13Q-39-16-36-16Z',
  '<path d="M-20-16H-31Q-38-14-38-6V13Q-38 16-35 16H-20Z" style="fill:#f1efe9"/><path d="M-38 7V13Q-38 16-35 16H-20V7Z" style="fill:#cbc7bd"/><path d="M-37-8Q-35-14-29-15.500" style="fill:none;stroke:#8d8a83;stroke-width:2;stroke-opacity:.5"/>' +
    '<path d="M-20-17H35Q38-17 38-14V14Q38 17 35 17H-20Z" style="fill:#2f7fc4"/><path d="M-20-17H-4V17H-20Z" style="fill:#f4f4f0"/><path d="M-4-17H6V17H-4Z" style="fill:#e2574c"/>' +
    '<path d="M-20 8H38V14Q38 17 35 17H-20Z" style="fill:#000;fill-opacity:.2"/><path d="M13-5H31M13 1H26" style="stroke:#fff;stroke-width:2.600;stroke-linecap:round;stroke-opacity:.85"/>',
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
function fx(n) {
  return Math.round(n * 100) / 100;
}
/**
 * A <div> of a scene, as HTML (graphite.css places it absolutely). `cls`: its classes;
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
function between(r, a, b) {
  return a + r() * (b - a);
}
/** An angle for CSS: 12.345 -> "12.35deg". */
const deg = (d) => `${fx(d)}deg`;
/** One of a list, at random. */
const pick = (r, list) => list[Math.floor(r() * list.length)];
/** An SVG as big as the scene, drawn in its pixels. */
const screen = (inner, cls = 'graphite-full') =>
  `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;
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
    `graphite-cluster ${cls}`,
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
function ring(x, y, q) {
  return `M${fx(x - q)} ${fx(y)}a${fx(q)} ${fx(q)} 0 1 1 ${fx(q * 2)} 0a${fx(q)} ${fx(q)} 0 1 1 ${fx(-q * 2)} 0`;
}
/** An SVG in the scene's own pixels, but only its part from `top` down to `bottom`: the phone needn't keep a picture of the rest. */
const strip = (W, H, inner, top, bottom = H) => {
  const y = Math.max(0, Math.floor(top));
  const h = Math.ceil(bottom) - y;
  return `<svg style="position:absolute;left:0;top:${y}px;width:100%;height:${h}px" viewBox="0 ${y} ${fx(W)} ${h}" preserveAspectRatio="none">${inner}</svg>`;
};
/** A point `d` away from (x, y) in direction `a` (degrees, 0 is up, clockwise). */
const go = (x, y, a, d) => [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="graphite ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'radial-gradient(circle, #26262a, #161618)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'ball', name: { en: 'Shaded ball', es: 'Esfera sombreada' }, draw: (s) => study(s, 'ball') },
  { id: 'gem', name: { en: 'Twenty triangles', es: 'Veinte triángulos' }, draw: (s) => study(s, 'gem') },
  { id: 'circle', name: { en: 'Compass drawing', es: 'Dibujo con compás' }, draw: (s) => compassCircle(s) },
  { id: 'cone', name: { en: 'Shaded cone', es: 'Cono sombreado' }, draw: (s) => study(s, 'cone') },
  { id: 'box', name: { en: 'Shaded box', es: 'Cubo sombreado' }, draw: (s) => study(s, 'box') },
  { id: 'sharpener', name: { en: 'Sharpener', es: 'Sacapuntas' }, draw: (s) => sharpener(s) },
  {
    id: 'pencils',
    name: { en: 'Colored pencils', es: 'Lápices de colores' },
    draw: (s) => colouringPencils(s),
  },
  { id: 'rubber', name: { en: 'Eraser', es: 'Goma de borrar' }, draw: (s) => rubber(s) },
  { id: 'flower', name: { en: 'Flower', es: 'Flor' }, draw: (s) => petalFlower(s) },
  {
    id: 'shavings',
    name: { en: 'Pencil shavings', es: 'Virutas de lápiz' },
    fills: true,
    draw: (w, h) => shavings(w, h),
  },
];
