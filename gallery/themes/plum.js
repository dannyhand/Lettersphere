/*! Plum, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// An orchard under a full moon: boughs of ripe plums rocking overhead, more
// heaped along the bottom, clouds sailing past the moon, a lantern left hanging
// where someone was picking, and a few leaves coming down. It's all flat SVG,
// moved by CSS.
//
// To use it in a project of your own, copy this file and plum.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="plum.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, plum } from './plum.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = plum(120, 0); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, plum, bough, crate, cloudedMoon, pickedTree,
// lantern, orchard, plumRain, leaf.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(22), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="plum plum-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Plum: an orchard under a full moon: boughs of ripe plums rocking overhead,
 * more heaped along the bottom, clouds sailing past the moon, a lantern left
 * hanging where someone was picking, and a few leaves coming down.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const mr = M * (wide ? 0.15 : 0.2);
  // (it's clear of the ground behind the trees)
  const [mx, my] = wide ? [W * 0.575, H * 0.36] : [W * 0.68, Math.min(H * 0.53, H * 0.68 - mr * 1.05)];
  layout.plum = { mx, my, mr };
  let h = el('plum-glow', {
    background: `radial-gradient(circle at ${fx(mx)}px ${fx(my)}px, rgba(255, 190, 225, 0.42), rgba(170, 100, 220, 0.22) ${fx(mr * 2.1)}px, transparent ${fx(mr * 4.4)}px), linear-gradient(#1a1130, #2a1b45 50%, #3a2350 78%, #22132f)`,
  });
  let sky = '';
  for (let i = 0; i < 80; i++)
    sky += `<circle cx="${fx(r() * W)}" cy="${fx(r() * H * 0.75)}" r="${fx(between(r, 0.5, 1.5))}" style="fill:#f8e6ff;fill-opacity:${fx(between(r, 0.2, 0.7))}"/>`;
  sky += plumMoon(mx, my, mr);
  h += screen(sky);
  // flat clouds, sailing slowly: [x, y (of the moon's size, from its middle), how wide, how strong]
  for (const [x, y, w, o] of [
    [-1.5, 0.42, 1.9, 0.9],
    [0.7, -0.62, 1.5, 0.6],
    [-3.4, -1.1, 1.7, 0.5],
  ]) {
    const S = mr * w;
    h += sprite(
      'plum-sail',
      mx + x * mr - S / 2,
      my + y * mr - S * 0.2,
      S,
      S * 0.4,
      '0 0 100 40',
      plumCloud(o),
      { '--far': `${fx(mr * 0.9)}px`, '--d': `${fx(46 / w)}s`, '--delay': `${fx(-r() * 40)}s` }
    );
  }
  // the orchard, two rows of it
  /**
   * n trees along y, between s0 and s1 tall (of the screen's shorter side), in `colours` ([dark,
   * lit]); fruit: with plums on them; clear: [from, to] in px, where none of them stands.
   */
  const row = (n, y, s0, s1, colours, fruit, clear = [0, 0]) =>
    // (each somewhere in its own n-th part of the width)
    Array.from({ length: n }, (_, i) => {
      const s = M * between(r, s0, s1);
      const x = (W * (i + between(r, 0.2, 0.8))) / n;
      const tree = plumTree(r, x, y + M * between(r, 0, 0.03), s, x < mx ? 1 : -1, colours, fruit);
      return x > clear[0] && x < clear[1] ? '' : tree;
    }).join('');
  /** Grass along a rise of the ground: tufts of blades standing up from y. */
  const grass = (y, tall, c) => {
    let d = '';
    for (let x = r() * 9; x < W; x += M * between(r, 0.02, 0.09))
      for (let i = -1; i < 2; i++)
        d += `M${fx(x + i * tall * 0.22 - tall * 0.09)} ${fx(y)}l${fx(tall * (0.09 + i * 0.3))} ${fx(-tall * between(r, 0.6, 1))}l${fx(tall * (0.09 - i * 0.3))} ${fx(tall)}Z`;
    return `<path d="${d}" style="fill:${c}"/>`;
  };
  const near = ['#25143a', '#543472'];
  let trees = row(Math.round((W / M) * 8), H * 0.715, 0.14, 0.2, ['#33204f', '#5a3a7c']);
  trees += land(
    [
      [0, H * 0.71],
      [W * 0.3, H * 0.7],
      [W * 0.7, H * 0.715],
      [W, H * 0.7],
    ],
    W,
    H,
    '#2b1a42'
  );
  // where someone was picking: a ladder up into a tree of its own, a crate of plums, and a lantern
  const [px, py, ps] = wide ? [W * 0.665, H * 0.812, M * 0.36] : [W * 0.2, H * 0.808, M * 0.42];
  trees += row(Math.round((W / M) * 4), H * 0.81, 0.3, 0.4, near, true, [px - ps * 0.6, px + ps * 0.6]);
  trees +=
    plumTree(r, px, py, ps, px < mx ? 1 : -1, near, true) +
    plumLadder([px + ps * 0.34, py + ps * 0.03], [px + ps * 0.12, py - ps * 0.62], ps * 0.11) +
    plumCrate(px - ps * 0.4, py + ps * 0.02, ps * 0.35);
  trees += land(
    [
      [0, H * 0.8],
      [W * 0.35, H * 0.815],
      [W * 0.7, H * 0.8],
      [W, H * 0.81],
    ],
    W,
    H,
    '#1f1130'
  );
  trees += grass(H * 0.815, M * 0.035, '#1f1130');
  h += strip(W, H, trees, H * 0.7 - M * 0.22);
  // the lantern, hung in the tree: its light breathes
  const [lx, ly] = [px - ps * 0.22, py - ps * 0.32];
  const glow = ps * 0.95;
  h += el('plum-lantern', {
    left: `${fx(lx - glow / 2)}px`,
    top: `${fx(ly - glow / 2)}px`,
    width: `${fx(glow)}px`,
    height: `${fx(glow)}px`,
  });
  h += sprite('', lx - ps * 0.05, ly - ps * 0.2, ps * 0.1, ps * 0.27, '-10 -40 20 54', PLUM_LANTERN);
  // the boughs: [x, y, length, turn, which way it reaches]
  const boughs = wide
    ? [
        [-0.02, 0.06, 0.62, 6, 1],
        [1.02, 0.03, 0.55, 4, -1],
      ]
    : [
        [-0.05, 0.045, 0.62, 2, 1],
        [1.05, 0.085, 0.42, 0, -1],
      ];
  for (const [x, y, k, a, way] of boughs) {
    const L = M * k;
    const [near, reach] = [L * 0.3, L * 1.3];
    h += rocker(
      W * x,
      H * y,
      way > 0 ? [near, L * 0.45, reach, L * 0.95] : [reach, L * 0.45, near, L * 0.95],
      `<g transform="scale(${way} 1) rotate(${a})">${plumBough(r, L)}</g>`,
      { turn: 1.5, secs: between(r, 4.5, 6), delay: r() * 8 }
    );
  }
  // plums heaped at the bottom, one cut in half: [x (of W), y (of M, from the bottom), size]
  const heap = wide
    ? [
        [0.1, -0.12, 0.16],
        [0.06, 0.02, 0.17],
        [0.15, 0, 0.17],
        [0.22, 0.035, 0.14],
        [0.89, -0.12, 0.16],
        [0.93, 0.02, 0.18],
        [0.85, 0.02, 0.16],
        [0.77, 0.04, 0.13],
      ]
    : [
        [0.03, -0.13, 0.25],
        [0.2, -0.05, 0.25],
        [0.37, 0.02, 0.23],
        [0.52, 0.045, 0.21],
        [0.98, -0.16, 0.26],
        [0.83, -0.04, 0.27],
        [0.68, 0.035, 0.23],
        [0.05, 0.05, 0.27],
        [0.99, 0.045, 0.27],
      ];
  // (smaller in a window that's nearly square, or they'd hide the crate and the trees)
  const snug = wide ? 1 : Math.min(1, Math.max(0.62, H / (M * 1.6)));
  let pile = '';
  for (let i = 0; i < 9; i++)
    pile += `<g transform="translate(${fx(W * pick(r, [0.02, 0.1, 0.25, 0.75, 0.9, 0.98]))} ${fx(H - M * snug * between(r, 0.02, 0.14))}) rotate(${fx(between(r, -75, 75))})">${plumLeaf(M * snug * between(r, 0.16, 0.22), pick(r, PLUM_LEAVES))}</g>`;
  for (const [i, [x, y, s]] of heap.entries()) {
    const cut = i === (wide ? 7 : 6);
    pile += `<g transform="translate(${fx(W * x)} ${fx(H + M * snug * (y - 0.07))}) rotate(${fx(cut ? 14 : between(r, -34, 34))}) scale(${fx((M * s * snug) / 100)})">${cut ? PLUM_HALF : plumFruit(i)}</g>`;
  }
  h += strip(W, H, pile, H - M * 0.42);
  // leaves on their way down, and sparks of light drifting among the trees
  for (let i = 0; i < 4; i++)
    h += drifter(
      r,
      {
        x: between(r, 4, 92),
        size: between(r, 4, 5.6),
        fall: [20, 32],
        sway: [3, 5],
        swayX: between(r, 3, 7),
        turn: [between(r, -70, -20), between(r, 30, 90)],
        inner: 'plum-tumble',
        op: 0.9,
      },
      `<svg viewBox="-10 -21 20 22">${plumLeaf(20, pick(r, PLUM_LEAVES))}</svg>`
    );
  for (let i = 0; i < 9; i++)
    h += el('plum-shape plum-firefly plum-spark', {
      left: `${fx(r() * 100)}%`,
      top: `${fx(between(r, 48, 90))}%`,
      '--dx': `${fx(between(r, -7, 7))}cqmin`,
      '--dy': `${fx(between(r, -8, 4))}cqmin`,
      ...timing(r, 5, 9),
    });
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. A shower of plums
 * comes tumbling down, leaves with them, and the moon flares.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.plum-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 2.5);
  const layer = document.createElement('div');
  layer.className = 'plum-win';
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

/** Win: a shower of plums comes tumbling down, leaves with them, and the moon flares. */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  const { mx, my, mr } = layout.plum;
  const S = mr * 6;
  let h = el('plum-flare plum-pinkflare', {
    left: `${fx(mx - S / 2)}px`,
    top: `${fx(my - S / 2)}px`,
    width: `${fx(S)}px`,
    height: `${fx(S)}px`,
  });
  const n = 18;
  for (let i = 0; i < n; i++) {
    const s = M * between(r, 0.11, 0.2);
    const leaf = i % 4 === 3;
    const x = W * ((i * 0.618 + r() * 0.06) % 1);
    h += sprite(
      'plum-ctumble',
      x - s * 0.6,
      -s * 1.4,
      s * 1.2,
      s * 1.2,
      '-60 -62 120 120',
      leaf ? put(plumLeaf(100, PLUM_LEAVES[i % 3]), 0, 50, 1) : i % 7 === 2 ? PLUM_HALF : plumFruit(i),
      {
        '--fall': `${fx(H + s * 2.8)}px`,
        '--dx': `${fx(M * between(r, -0.12, 0.12))}px`,
        '--spin': deg(between(r, 160, 420) * (r() < 0.5 ? -1 : 1)),
        '--d': `${fx(between(r, 1.4, 1.9))}s`,
        '--t': `${fx(i * 0.11)}s`,
      }
    );
  }
  return h;
}

// ---------------- one thing at a time ----------------

/** A plum, `size` px across, rocking. kind: 0 violet, 1 pink, 2 blue, 3 cut in half. */
export const plum = (size, kind = 0) =>
  box(
    size,
    size,
    sprite('plum-nod', 0, 0, size, size, '-62 -64 124 124', kind === 3 ? PLUM_HALF : plumFruit(kind))
  );

/** A laden bough reaching in from the left, filling a box of `w` x `h` px, rocking. Another `seed` puts its leaves another way. */
export function bough(w, h, seed = 5) {
  const L = Math.min(w * 0.78, h * 1.3);
  return box(
    w,
    h,
    rocker(-L * 0.02, h * 0.2, [L * 0.3, L * 0.45, L * 1.3, L * 0.95], plumBough(seeded(seed), L), {
      turn: 2,
      secs: 5,
    }),
    'plum-cut'
  );
}

/** A crate of plums, `size` px across. */
export const crate = (size) => box(size, size, screen(plumCrate(size * 0.12, size * 0.73, size * 0.76)));

/** The orchard's moon, `size` px across, with clouds sailing past it. */
export function cloudedMoon(size) {
  const c = size / 2;
  const q = size * 0.31;
  /** A cloud at (x, y), w wide. */
  const cloud = (x, y, w, secs, o) =>
    sprite('plum-sail', x - w / 2, y - w * 0.2, w, w * 0.4, '0 0 100 40', plumCloud(o), {
      '--far': `${fx(size * 0.09)}px`,
      '--d': `${secs}s`,
      '--delay': '-3s',
    });
  return box(
    size,
    size,
    el('plum-full', {
      background: `radial-gradient(circle, rgba(255, 190, 225, 0.5), rgba(170, 100, 220, 0.2) ${fx(q * 1.35)}px, transparent ${fx(c)}px)`,
    }) +
      screen(plumMoon(c, c * 0.95, q)) +
      cloud(size * 0.38, size * 0.67, size * 0.58, 7, 0.95) +
      cloud(size * 0.68, size * 0.36, size * 0.42, 9, 0.8)
  );
}

/** A tree full of plums with a picker's ladder up into it, `size` px across. */
export function pickedTree(size) {
  const s = size * 0.84;
  const [x, y] = [size * 0.49, size * 0.93];
  return box(
    size,
    size,
    screen(
      plumTree(seeded(3), x, y, s, 1, ['#2b1845', '#7a4fa3'], true) +
        plumLadder([x + s * 0.34, y + s * 0.02], [x + s * 0.13, y - s * 0.62], s * 0.11)
    )
  );
}

/** A lantern hanging from a string, `size` px across, swinging, its light breathing. */
export const lantern = (size) =>
  box(
    size,
    size,
    el('plum-lantern', { left: '0', top: `${fx(size * 0.08)}px`, width: `${size}px`, height: `${size}px` }) +
      sprite('plum-swing', size * 0.35, 0, size * 0.3, size * 0.81, '-10 -40 20 54', PLUM_LANTERN)
  );

/** An orchard at night, filling a box of `w` x `h` px. Another `seed` plants it another way. */
export function orchard(w, h, seed = 2) {
  const r = seeded(seed);
  const m = Math.min(w, h);
  let trees = '';
  for (const [n, y, s0, s1, paint, fruit] of [
    [7, 0.72, 0.2, 0.28, ['#33204f', '#5a3a7c'], false],
    [3.4, 0.9, 0.46, 0.62, ['#25143a', '#543472'], true],
  ]) {
    const k = Math.max(2, Math.round((w / m) * n));
    for (let i = 0; i < k; i++) {
      const x = (w * (i + between(r, 0.2, 0.8))) / k;
      trees += plumTree(
        r,
        x,
        h * y + m * between(r, 0, 0.03),
        m * between(r, s0, s1),
        x < w * 0.6 ? 1 : -1,
        paint,
        fruit
      );
    }
    trees += land(
      [
        [0, h * y],
        [w * 0.4, h * (y - 0.01)],
        [w, h * (y + 0.01)],
      ],
      w,
      h,
      fruit ? '#1f1130' : '#2b1a42'
    );
  }
  return box(
    w,
    h,
    el('plum-full', {
      background:
        'radial-gradient(circle at 60% 30%, #8a4f9c, transparent 60%), linear-gradient(#221540, #4a2b62)',
    }) + screen(plumMoon(w * 0.6, h * 0.3, m * 0.17) + trees),
    'plum-cut'
  );
}

/** Plums, plum halves and leaves tumbling down, filling a box of `w` x `h` px. */
export function plumRain(w, h, seed = 4) {
  const r = seeded(seed);
  const m = Math.min(w, h);
  const n = Math.round((11 * w) / m);
  let out = '';
  for (let i = 0; i < n; i++) {
    const s = m * between(r, 0.15, 0.25);
    const leaf = i % 4 === 3;
    out += sprite(
      'plum-pour',
      w * ((i * 0.618) % 1) - s * 0.6,
      -s * 1.4,
      s * 1.2,
      s * 1.2,
      '-60 -62 120 120',
      leaf ? put(plumLeaf(100, PLUM_LEAVES[i % 3]), 0, 50, 1) : i % 7 === 2 ? PLUM_HALF : plumFruit(i),
      {
        '--fall': `${fx(h + s * 2.8)}px`,
        '--dx': `${fx(m * between(r, -0.12, 0.12))}px`,
        '--spin': deg(between(r, 160, 420) * (r() < 0.5 ? -1 : 1)),
        '--d': `${fx(between(r, 3.6, 5))}s`,
        '--delay': `${fx((-5 * i) / n)}s`,
      }
    );
  }
  return box(w, h, out, 'plum-cut');
}

/** A plum leaf, `size` px long, floating. kind: 0, 1 or 2. */
export const leaf = (size, kind = 0) =>
  box(
    size,
    size,
    sprite('plum-flutter', 0, 0, size, size, '-50 -104 100 108', plumLeaf(100, PLUM_LEAVES[kind % 3]))
  );

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

// Three plums' flat colours: [the lobe in the light, the one in the shade, the shine]
const PLUMS = [
  ['#8a4fc7', '#6b35a3', '#cda6f2'],
  ['#b0467f', '#8c3068', '#f0a3c8'],
  ['#5f52bd', '#473a99', '#aaa1f0'],
];

const PLUM_EDGE = '#22132f';

const PLUM_SHAPE = 'M0 -41C10 -50 45 -46 46 -3C47 32 23 48 0 48C-23 48 -47 32 -46 -3C-45 -46 -10 -50 0 -41Z';

/**
 * A plum in a 100-wide drawing about (0, 0), in flat colours (i: which of PLUMS): two lobes, a
 * shine, and a `stalk`, unless it hangs from one.
 */
const plumFruit = (i = 0, stalk = true) => {
  const [lit, shade, shine] = PLUMS[i % PLUMS.length];
  return (
    (stalk
      ? `<path d="M1 -40Q1 -50 7 -57" style="fill:none;stroke:#8a7a4a;stroke-width:5;stroke-linecap:round"/>`
      : '') +
    `<path d="${PLUM_SHAPE}" style="fill:${lit}"/>` +
    `<path d="M0 -41C10 -50 45 -46 46 -3C47 32 23 48 0 48C27 30 27 -20 0 -41Z" style="fill:${shade}"/>` +
    `<path d="${PLUM_SHAPE}" style="fill:none;stroke:${PLUM_EDGE};stroke-width:3.4"/>` +
    `<path d="M-30 -4Q-31 -21 -19 -29" style="fill:none;stroke:${shine};stroke-width:7;stroke-linecap:round"/><circle cx="-29" cy="10" r="3.5" style="fill:${shine}"/>`
  );
};

// Half a plum with its cut side showing: skin, flesh, and the stone.
const PLUM_HALF =
  `<path d="${PLUM_SHAPE}" style="fill:${PLUMS[1][0]};stroke:${PLUM_EDGE};stroke-width:3.4"/>` +
  `<path d="M0 -34C9 -42 38 -38 39 -3C40 27 20 41 0 41C-20 41 -40 27 -39 -3C-38 -38 -9 -42 0 -34Z" style="fill:#f2a03d"/><path d="M0 -26C7 -32 30 -30 31 -2C32 22 16 33 0 33C-16 33 -32 22 -31 -2C-30 -30 -7 -32 0 -26Z" style="fill:#ffc566"/>` +
  `<path d="M0 -20C13 -20 18 -4 16 8C14 20 7 26 0 26C-7 26 -14 20 -16 8C-18 -4 -13 -20 0 -20Z" style="fill:#8a4d2b"/><path d="M0 -20C13 -20 18 -4 16 8C14 20 7 26 0 26C8 12 8 -8 0 -20Z" style="fill:#6b3819"/>`;

const PLUM_LEAVES = [
  ['#5a9a80', '#41775f'],
  ['#4c8a72', '#356653'],
  ['#7570a8', '#5a5588'],
];

/** A plum leaf growing up from (0, 0), L long: two flat halves and a rib. */
const plumLeaf = (L, [light, dark]) =>
  `<path d="M0 0C${fx(-L * 0.36)} ${fx(-L * 0.2)} ${fx(-L * 0.3)} ${fx(-L * 0.7)} 0 ${fx(-L)}Z" style="fill:${light}"/><path d="M0 0C${fx(L * 0.36)} ${fx(-L * 0.2)} ${fx(L * 0.3)} ${fx(-L * 0.7)} 0 ${fx(-L)}Z" style="fill:${dark}"/>`;

/** A laden branch from (0, 0), L long, reaching to the right and drooping. */
function plumBough(r, L) {
  const at = (t) => [L * t, L * (0.02 + 0.3 * t * t)]; // along the branch, `t` of the way
  const [ex, ey] = at(1);
  let leaves = '';
  for (let i = 0; i < 15; i++) {
    const [x, y] = at(0.1 + (i / 14) * 0.92);
    const a = (i % 2 ? 1 : -1) * between(r, 25, 80) + (i % 2 ? 80 : 20);
    leaves += `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(a)})">${plumLeaf(L * between(r, 0.17, 0.25), pick(r, PLUM_LEAVES))}</g>`;
  }
  // the wood, moonlit along its top, with a twig here and there
  const under = `Q${fx(L * 0.5)} ${fx(L * 0.075)} ${fx(-L * 0.1)} ${fx(L * 0.045)}Z`;
  let twigs = '';
  for (const [t, a, k] of [
    [0.22, 38, 0.17],
    [0.47, 58, 0.14],
    [0.68, 60, 0.12],
  ]) {
    const [x, y] = at(t);
    const [x1, y1] = go(x, y, a, L * k);
    twigs += `M${fx(x)} ${fx(y)}Q${fx(x + L * k * 0.5)} ${fx(y - L * k * 0.1)} ${fx(x1)} ${fx(y1)}`;
  }
  const wood =
    `<path d="${twigs}" style="fill:none;stroke:#5a3653;stroke-width:${fx(L * 0.016)};stroke-linecap:round"/>` +
    `<path d="M${fx(-L * 0.1)} ${fx(-L * 0.045)}Q${fx(L * 0.5)} ${fx(L * 0.02)} ${fx(ex)} ${fx(ey)}${under}" style="fill:#7d5070"/>` +
    `<path d="M${fx(-L * 0.1)} ${fx(-L * 0.008)}Q${fx(L * 0.5)} ${fx(L * 0.048)} ${fx(ex)} ${fx(ey)}${under}" style="fill:#5a3653"/>`;
  let fruit = '';
  [0.16, 0.38, 0.6, 0.86, 0.27, 0.72].forEach((t, i) => {
    const [x, y] = at(t);
    const S = L * between(r, 0.22, 0.26);
    const drop = L * (i > 3 ? 0.27 : between(r, 0.09, 0.13));
    fruit += `<path d="M${fx(x)} ${fx(y)}V${fx(y + drop)}" style="fill:none;stroke:#8a7a4a;stroke-width:${fx(L * 0.012)}"/>${put(plumFruit(i, false), x, y + drop + S * 0.4, S / 100)}`;
  });
  let over = '';
  for (const t of [0.2, 0.5, 0.95]) {
    const [x, y] = at(t);
    over += `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(between(r, 130, 200))})">${plumLeaf(L * 0.19, PLUM_LEAVES[0])}</g>`;
  }
  return leaves + wood + fruit + over;
}

/** The orchard's moon, q from its middle (x, y) to its edge: its far side a little darker, as the plums' are. */
function plumMoon(x, y, q) {
  let h = `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(q)}" style="fill:#fbe0ec"/>`;
  for (const [a, b, k] of [
    [-0.3, -0.2, 0.2],
    [0.25, 0.1, 0.26],
    [-0.1, 0.42, 0.15],
    [0.35, -0.4, 0.12],
    [-0.5, 0.2, 0.1],
  ])
    h += `<circle cx="${fx(x + a * q)}" cy="${fx(y + b * q)}" r="${fx(k * q)}" style="fill:#e6b8d8"/>`;
  return `${h}<path d="M${fx(x + q * 0.45)} ${fx(y - q * 0.893)}A${fx(q)} ${fx(q)} 0 0 1 ${fx(x - q * 0.2)} ${fx(y + q * 0.98)}A${fx(q * 1.06)} ${fx(q * 1.06)} 0 0 0 ${fx(x + q * 0.45)} ${fx(y - q * 0.893)}Z" style="fill:#c98fc4;fill-opacity:.42"/>`;
}

/** A flat cloud in a 100 x 40 box. o: how strong. */
const plumCloud = (o) =>
  `<path d="M8 34a7 7 0 0 1 0-14H18A13 13 0 0 1 42 13A10 10 0 0 1 60 16A8 8 0 0 1 72 20H92a7 7 0 0 1 0 14Z" style="fill:#7a4f95;fill-opacity:${o}"/><path d="M8 34a7 7 0 0 1-6-4H98a7 7 0 0 1-6 4Z" style="fill:#4d2f6b;fill-opacity:${o}"/>`;

/** A round-headed tree, s tall, its foot at (x, y). side: 1 if the moon is to its right, -1 to its left; fruit: whether it has any. */
function plumTree(r, x, y, s, side, [dark, lit], fruit) {
  let h = `<path d="M${fx(x - s * 0.05)} ${fx(y)}L${fx(x - s * 0.03)} ${fx(y - s * 0.5)}H${fx(x + s * 0.03)}L${fx(x + s * 0.05)} ${fx(y)}Z" style="fill:${dark}"/>`;
  const head = [
    [-0.25, -0.58, 0.24],
    [0.26, -0.6, 0.25],
    [0, -0.75, 0.32],
    [0.05, -0.5, 0.26],
  ];
  // (a faint edge all round, so that it stands out from a tree behind it)
  h += `<path d="${head.map(([a, b, k]) => ring(x + a * s, y + b * s, k * s + s * 0.008)).join('')}" style="fill:${mix(dark, lit, 0.42)}"/>`;
  for (const [a, b, k] of head)
    h += `<path d="${ring(x + a * s, y + b * s, k * s)}" style="fill:${lit}"/><path d="${ring(x + a * s - side * s * 0.02, y + b * s + s * 0.018, k * s)}" style="fill:${dark}"/>`;
  if (fruit)
    for (let i = 0; i < 9; i++) {
      const [px, py] = go(x, y - s * 0.62, i * 137, s * 0.34 * Math.sqrt((i + 0.6) / 9));
      const q = s * 0.036;
      h += `<circle cx="${fx(px)}" cy="${fx(py)}" r="${fx(q)}" style="fill:${pick(r, ['#6b3a86', '#7c3a66', '#4c4290'])}"/><circle cx="${fx(px + side * q * 0.36)}" cy="${fx(py - q * 0.36)}" r="${fx(q * 0.3)}" style="fill:#c79adf"/>`;
    }
  return h;
}

/** A picker's ladder from its foot [x0, y0] up to [x1, y1], w wide at the foot. */
function plumLadder([x0, y0], [x1, y1], w) {
  let rungs = '';
  for (let i = 1; i < 8; i++) {
    const t = i / 8;
    const [x, y, half] = [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, (w / 2) * (1 - t * 0.35)];
    rungs += `M${fx(x - half)} ${fx(y - half * 0.3)}L${fx(x + half)} ${fx(y + half * 0.3)}`;
  }
  /** One of its two long sides. */
  const rail = (k) =>
    `M${fx(x0 + (w / 2) * k)} ${fx(y0 + w * 0.15 * k)}L${fx(x1 + w * 0.33 * k)} ${fx(y1 + w * 0.1 * k)}`;
  return `<path d="${rungs}" style="stroke:#9a6f8e;stroke-width:${fx(w * 0.13)}"/><path d="${rail(-1)}${rail(1)}" style="stroke:#b98aa6;stroke-width:${fx(w * 0.18)};stroke-linecap:round"/>`;
}

/** A crate of plums, w wide, its bottom left corner at (x, y). */
function plumCrate(x, y, w) {
  let h = '';
  for (let i = 0; i < 5; i++)
    h += put(plumFruit(i), x + w * (0.14 + 0.178 * i), y - w * (0.385 + 0.045 * (i % 2)), (w * 0.27) / 100);
  /** Three boards across it, one above another. */
  const boards = [0.31, 0.186, 0.063].map((k) => `M${fx(x)} ${fx(y - w * k)}h${fx(w)}`).join('');
  return `${h}<path d="M${fx(x)} ${fx(y - w * 0.37)}h${fx(w)}v${fx(w * 0.37)}h${fx(-w)}Z" style="fill:#5d3b56"/><path d="${boards}" style="stroke:#8a5f7e;stroke-width:${fx(w * 0.086)};stroke-linecap:butt"/><path d="M${fx(x + w * 0.05)} ${fx(y)}v${fx(-w * 0.37)}M${fx(x + w * 0.95)} ${fx(y)}v${fx(-w * 0.37)}" style="stroke:#a37896;stroke-width:${fx(w * 0.07)};stroke-linecap:butt"/>`;
}

/** A lantern on a string, in a 20 x 54 box from (-10, -40). */
const PLUM_LANTERN =
  '<path d="M0-40V-16" style="stroke:#8a7a4a;stroke-width:1.2"/><path d="M-5-10Q-5-17 0-17T5-10" style="stroke:#e0b46a;stroke-width:1.4"/><path d="M-6-10H6L7-7H-7ZM-7 9H7L8 13H-8Z" style="fill:#b98044"/><path d="M-6-7H6V9H-6Z" style="fill:#ffd98a"/><path d="M0-4Q4 1 0 6Q-4 1 0-4Z" style="fill:#fff6dc"/><path d="M-6-7V9M6-7V9" style="stroke:#8f5f30;stroke-width:1.4"/>';

/**
 * Something (`svg`, `size` vmin across, `x` % from the left) drifting across
 * the screen: it travels from --y0 to --y1 (falling or rising) in `fall`
 * seconds ([least, most]) while it sways, `swayX` vmin each way in `sway`
 * seconds ([least, most]), and turns from one to the other of the two angles in
 * `turn` (degrees). `inner`: plum-sway, or plum-tumble for something that flips
 * over as it goes; `op`: its opacity. One element, two animations (see .plum-fall
 * in plum.css). --rs is where it rests when motion is reduced.
 */
function drifter(
  r,
  { x, size, y0 = '-12cqh', y1 = '112cqh', fall, sway, swayX, turn = [0, 0], inner = 'plum-sway', op = 1 },
  svg
) {
  const r0 = turn[0];
  const r1 = turn[1];
  return el(
    `plum-fall ${inner}`,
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
 * A <div> of a scene, as HTML (plum.css places it absolutely). `cls`: its classes;
 * `vars`: what goes in its style attribute, CSS properties (left, width...) and the variables its
 * animation reads (--d, --delay...); `inner`: what's in it.
 */
function el(cls, vars, inner = '') {
  const style = Object.entries(vars)
    .map(([k, v]) => `${k}:${v}`)
    .join(';');
  return `<div class="${cls}" style="${style}">${inner}</div>`;
}
/**
 * Timing variables: a duration of `min` to `max` seconds, and a negative delay so elements start
 * out of step.
 */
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
const screen = (inner, cls = 'plum-full') => `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;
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
    // (red, green or blue: part of the way from a's to b's, as two hex digits)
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
/**
 * A picture that rocks about its foot (plum-vsway): `inner` is drawn about (0, 0),
 * the foot, which goes at (x, y); `box` is how far the drawing reaches from
 * there: [left, up, right, down] in px. `turn`: how many degrees it rocks.
 * `secs`: how long one swing takes; `delay`: how many seconds into it this one
 * is.
 */
function rocker(x, y, box, inner, { turn = 1.2, secs = 7, delay = 0 } = {}) {
  const [l, u, rt, d] = box;
  const w = l + rt;
  const h = u + d;
  return sprite('plum-vsway', x - l, y - u, w, h, `${fx(-l)} ${fx(-u)} ${fx(w)} ${fx(h)}`, inner, {
    'transform-origin': `${fx(l)}px ${fx(u)}px`,
    '--turn': deg(turn),
    '--d': `${fx(secs)}s`,
    '--delay': `${fx(-delay)}s`,
  });
}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="plum ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'radial-gradient(circle, #4a2b62, #22143a)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'violet', name: { en: 'Violet plum', es: 'Ciruela violeta' }, draw: (s) => plum(s, 0) },
  { id: 'half', name: { en: 'Half a plum', es: 'Media ciruela' }, draw: (s) => plum(s, 3) },
  {
    id: 'bough',
    name: { en: 'Plum branch', es: 'Rama de ciruelo' },
    fills: true,
    draw: (w, h) => bough(w, h),
  },
  { id: 'moon', name: { en: 'Moon and clouds', es: 'Luna y nubes' }, draw: (s) => cloudedMoon(s) },
  { id: 'crate', name: { en: 'Crate of plums', es: 'Caja de ciruelas' }, draw: (s) => crate(s) },
  { id: 'tree', name: { en: 'Plum tree', es: 'Ciruelo' }, draw: (s) => pickedTree(s) },
  { id: 'lantern', name: { en: 'Lantern', es: 'Farol' }, draw: (s) => lantern(s) },
  { id: 'orchard', name: { en: 'Orchard', es: 'Huerto' }, fills: true, draw: (w, h) => orchard(w, h) },
  { id: 'blue', name: { en: 'Blue plum', es: 'Ciruela azul' }, draw: (s) => plum(s, 2) },
  { id: 'leaf', name: { en: 'Leaf', es: 'Hoja' }, draw: (s) => leaf(s, 0) },
  { id: 'pink', name: { en: 'Pink plum', es: 'Ciruela rosa' }, draw: (s) => plum(s, 1) },
  {
    id: 'rain',
    name: { en: 'Falling plums', es: 'Ciruelas cayendo' },
    fills: true,
    draw: (w, h) => plumRain(w, h),
  },
];
