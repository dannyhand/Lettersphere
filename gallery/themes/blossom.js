/*! Blossom, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A valley in cherry time: two boughs in flower sway in the top corners, a
// small green bird on one of them, and beyond them a snowy mountain stands over
// the mist, trees like pink clouds along a river, a red bridge and a pair of
// ducks, with petals coming down over it all. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and blossom.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="blossom.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, flower } from './blossom.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = flower(160); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, bough, flower, bunchOfFlowers, buds, petal,
// fallingPetals, cherryTree, mountain, redBridge, stoneLantern, whiteEye,
// ducks, crane.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(27), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="blossom blossom-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px">${drawing}</div>`,
    n
  );
}

/**
 * Blossom: a valley in cherry time. Two boughs in flower sway in the top
 * corners, a white-eye on one of them; beyond, a snowy mountain over the mist,
 * trees like pink clouds along a river, a red bridge, a pair of ducks, and
 * petals coming down over it all.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const far = H * (wide ? 0.5 : 0.55); // where the valley floor begins
  const D = H - far;
  const tones = {
    far: ['#ecbdd0', '#f5d0dd', '#fce3ea', '#b08a9c'],
    mid: ['#e59ab6', '#f3b7cb', '#fcd6e1', '#8d6474'],
    near: ['#dc7f9f', '#f0a5bd', '#fbcbd8', '#74505f'],
  };
  const paint = `<defs>${
    lin('blossom-far', [
      [0, '#a9a5cf'],
      [0.55, '#c0bbdd'],
      [1, '#ecdce9', 0.2],
    ]) +
    lin('blossom-river', [
      [0, '#e6eef8'],
      [0.35, '#c3dcf0'],
      [1, '#98c2e2'],
    ]) +
    lin('blossom-mist', [
      [0, '#fff', 0],
      [0.5, '#fff', 0.85],
      [1, '#fff', 0],
    ]) +
    lin('blossom-grass', [
      [0, '#d9e4bd'],
      [1, '#a9c787'],
    ])
  }</defs>`;
  let back = '';
  // the sun behind thin cloud, the mountain, and hills with rows of trees in flower
  const peak = wide ? [W * 0.6, far - M * 0.33, W * 0.62] : [W * 0.42, far - M * 0.5, W * 1.25];
  back += snowyPeak(r, peak[0], peak[1], far + M * 0.04, peak[2]);
  /** A ridge across the valley, `up` px above where the floor begins, with rows of small round trees along it. */
  const ridge = (up, wave, colour, tree, size) => {
    const pts = [];
    const n = 7;
    for (let i = 0; i <= n; i++)
      pts.push([(W * i) / n, far - up - Math.sin(i * 1.7 + up) * wave + between(r, -0.3, 0.3) * wave]);
    let puffs = '';
    let lit = '';
    for (let i = 0; i < n; i++) {
      const [[x0, y0], [x1, y1]] = [pts[i], pts[i + 1]];
      for (let x = x0; x < x1; x += size * between(r, 0.7, 1.5)) {
        const y = y0 + ((y1 - y0) * (x - x0)) / (x1 - x0) + size * between(r, 0.1, 0.5);
        const q = size * between(r, 0.5, 0.95);
        puffs += ring(x, y, q);
        lit += ring(x - q * 0.25, y - q * 0.3, q * 0.6);
      }
    }
    return (
      `<path d="${puffs}" style="fill:${tree}"/><path d="${lit}" style="fill:#fdeaf0;fill-opacity:.7"/>` +
      land(pts, W, H, colour)
    );
  };
  back += ridge(M * 0.075, M * 0.018, '#dcc6dd', '#e3c3d8', M * 0.016);
  back += `<rect x="0" y="${fx(far - M * 0.1)}" width="${fx(W)}" height="${fx(M * 0.16)}" style="fill:url(#blossom-mist)"/>`;
  back += ridge(M * 0.018, M * 0.014, '#e9cfd9', '#efbfd0', M * 0.027);

  // ---- the valley floor, with the river winding down it ----
  let floor = `<rect x="0" y="${fx(far)}" width="${fx(W)}" height="${fx(D + 2)}" style="fill:url(#blossom-grass)"/>`;
  // (patches of sun on the grass)
  let sunny = '';
  for (let i = 0; i < 9; i++) {
    const t = between(r, 0.1, 1);
    sunny += oval(W * r(), far + D * t, M * (0.12 + t * 0.2), M * (0.012 + t * 0.03));
  }
  floor += `<path d="${sunny}" style="fill:#e3eec4;fill-opacity:.55"/>`;
  /** A point in the valley: f across the screen, t of the way down the floor. */
  const at = ([f, t]) => [W * f, far + D * t];
  const banks = wide
    ? [
        [
          [0.7, 0],
          [0.63, 0.05],
          [0.5, 0.16],
          [0.42, 0.3],
          [0.44, 0.48],
          [0.3, 0.72],
          [0.16, 0.9],
          [0.1, 1.08],
        ],
        [
          [0.701, 0],
          [0.65, 0.06],
          [0.575, 0.17],
          [0.58, 0.3],
          [0.72, 0.46],
          [0.78, 0.66],
          [0.8, 0.86],
          [0.84, 1.08],
        ],
      ]
    : [
        [
          [0.7, 0],
          [0.6, 0.045],
          [0.36, 0.13],
          [0.27, 0.25],
          [0.36, 0.42],
          [0.31, 0.62],
          [0.28, 0.82],
          [0.2, 1.08],
        ],
        [
          [0.703, 0],
          [0.625, 0.058],
          [0.52, 0.14],
          [0.54, 0.25],
          [0.76, 0.38],
          [0.9, 0.56],
          [0.93, 0.8],
          [0.98, 1.08],
        ],
      ];
  const [left, right] = banks.map((list) => list.map(at));
  /** The river's shape, with its banks `out` px further apart close by, and less with distance: where it goes out of sight they meet. */
  const shore = (out) => {
    const [l, rt] = banks.map((list, i) =>
      list.map(([f, t]) => [W * f + (i ? 1 : -1) * out * Math.min(1, t * 3), far + D * t])
    );
    return `${lumps(l)}L${lumps(rt.reverse()).slice(1)}Z`;
  };
  const river = shore(0);
  /** Where a bank is at height y. */
  const bankAt = (edge, y) => {
    let k = 0;
    while (k < edge.length - 2 && edge[k + 1][1] < y) k++;
    const [[x0, y0], [x1, y1]] = [edge[k], edge[k + 1]];
    return x0 + ((x1 - x0) * (y - y0)) / (y1 - y0);
  };
  /** A place on the water, t of the way down the valley, `room` px from its banks. */
  const onWater = (t, room = 0) => {
    const y = far + D * t;
    return [between(r, bankAt(left, y) + room, bankAt(right, y) - room), y];
  };
  floor += `<path d="${shore(M * 0.009)}" style="fill:#8fae6d"/><path d="${shore(M * 0.0032)}" style="fill:#fbfdfb"/><path d="${river}" style="fill:url(#blossom-river)"/>`;
  floor += `<rect x="0" y="${fx(far - M * 0.03)}" width="${fx(W)}" height="${fx(M * 0.11)}" style="fill:url(#blossom-mist)"/>`;
  floor += `<clipPath id="blossom-water"><path d="${river}"/></clipPath>`;
  // what the water shows of the sky and the trees, and petals lying on it
  let shine = '';
  let pinks = '';
  let adrift = '';
  for (let i = 0; i < 46; i++) {
    const t = between(r, 0.12, 1);
    const [x, y] = onWater(t);
    const q = M * (0.02 + t * 0.09);
    if (i % 3) shine += oval(x, y, q, q * 0.05, 0);
    else pinks += oval(x, y, q * 1.3, q * 0.12, 0);
  }
  for (let i = 0; i < 90; i++) {
    const t = between(r, 0.18, 1);
    adrift += oval(...onWater(t), M * (0.003 + t * 0.006), M * (0.0015 + t * 0.003), between(r, -25, 25));
  }
  floor += `<g clip-path="url(#blossom-water)"><path d="${pinks}" style="fill:#f3b7cb;fill-opacity:.5"/><path d="${shine}" style="fill:#fff;fill-opacity:.55"/><path d="${adrift}" style="fill:#f29ab5"/></g>`;

  // ---- the bridge, its reflection, and the trees on both sides, back to front ----
  const span = wide ? [W * 0.5, far + D * 0.27, W * 0.2] : [W * 0.4, far + D * 0.25, W * 0.42];
  const bridge = archBridge(...span);
  floor += `<g clip-path="url(#blossom-water)"><g transform="translate(0 ${fx(span[1] * 2 + span[2] * 0.06)}) scale(1 -1)" style="opacity:.28">${bridge}</g></g>`;
  const trees = wide
    ? [
        [0.72, 0.05, 0.13, 'far'],
        [0.52, 0.07, 0.12, 'far'],
        [0.8, 0.1, 0.17, 'far'],
        [0.38, 0.14, 0.17, 'far'],
        [0.9, 0.18, 0.25, 'mid'],
        [0.25, 0.22, 0.24, 'mid'],
        [0.1, 0.32, 0.32, 'mid'],
        [1.0, 0.46, 0.42, 'near'],
        [-0.01, 0.7, 0.5, 'near'],
      ]
    : [
        [0.76, 0.03, 0.16, 'far'],
        [0.4, 0.05, 0.15, 'far'],
        [0.9, 0.09, 0.22, 'far'],
        [0.2, 0.1, 0.2, 'far'],
        [0.05, 0.19, 0.32, 'mid'],
        [0.86, 0.24, 0.34, 'mid'],
        [1.03, 0.42, 0.5, 'near'],
        [-0.03, 0.55, 0.52, 'near'],
      ];
  let front = '';
  let done = false;
  for (const [f, t, size, tone] of trees) {
    if (!done && t > 0.26) {
      front += bridge;
      done = true;
    }
    const [x, y] = at([f, t]);
    front += `<path d="${oval(x + M * size * 0.06, y, M * size * 0.42, M * size * 0.045)}" style="fill:#7d8f5c;fill-opacity:.25"/>`;
    front += blossomTree(r, x, y, M * size, tones[tone]);
  }
  // fallen petals and tufts of grass on the banks
  let tufts = '';
  let fallen = '';
  let small = '';
  for (let i = 0; i < 150; i++) {
    const t = between(r, 0.1, 1) ** 0.8;
    const y = far + D * t;
    const side = r() < 0.5;
    const edge = side ? left : right;
    const bank = bankAt(edge, y);
    const x = side
      ? bank - M * 0.02 - r() * Math.max(0, bank)
      : bank + M * 0.02 + r() * Math.max(0, W - bank);
    const q = M * (0.004 + t * 0.012);
    if (i % 7 === 0) small += ring(x, y - q * 0.6, q * 0.26);
    else if (i % 3 === 0)
      tufts += `M${fx(x)} ${fx(y)}l${fx(-q * 0.5)} ${fx(-q * 1.5)}M${fx(x)} ${fx(y)}l${fx(q * 0.1)} ${fx(-q * 1.9)}M${fx(x)} ${fx(y)}l${fx(q * 0.7)} ${fx(-q * 1.3)}`;
    else fallen += oval(x, y, q * 0.5, q * 0.24, between(r, -30, 30));
  }
  front += `<path d="${tufts}" style="stroke:#86aa62;stroke-width:${fx(Math.max(0.8, M * 0.0028))};stroke-linecap:round"/><path d="${fallen}" style="fill:#f7b9cb"/><path d="${small}" style="fill:#fffdf2;stroke:#f3cf5e;stroke-width:${fx(M * 0.0018)}"/>`;
  const stone = wide ? [W * 0.885, far + D * 0.86, M * 0.0034] : [W * 0.13, far + D * 0.83, M * 0.0036];
  front += put(STONE_LANTERN, ...stone);

  let h = el('blossom-glow', {
    background: `radial-gradient(circle at ${wide ? 78 : 74}% ${wide ? 24 : 30}%, #fffaf0, rgba(255, 246, 232, 0) ${wide ? 30 : 34}%), linear-gradient(#fdeff3, #fde4ea 30%, #fbdbe4 ${fx((far / H) * 100)}%, #f7e3ea)`,
  });
  h += CHERRY + screen(paint + back + floor + front);
  // light on the water, coming and going
  for (let k = 0; k < 3; k++) {
    let d = '';
    for (let i = 0; i < 6; i++) {
      const t = between(r, 0.3, 0.98);
      const q = M * (0.012 + t * 0.03);
      d += oval(...onWater(t, q + M * 0.03), q, q * 0.09);
    }
    h += band(
      W,
      H,
      'blossom-twinkle',
      { '--d': `${4 + k * 1.3}s`, '--delay': `${-k * 1.7}s` },
      `<clipPath id="blossom-lit-${k}"><path d="${river}"/></clipPath><path clip-path="url(#blossom-lit-${k})" d="${d}" style="fill:#fff"/>`,
      far + D * 0.25
    );
  }
  // the ducks, going up and down the river
  const duck = M * (wide ? 0.13 : 0.17);
  h += sprite(
    'blossom-glide',
    W * (wide ? 0.62 : 0.6),
    far + D * (wide ? 0.62 : 0.5),
    duck,
    duck * 0.42,
    '-40 -34 134 56',
    `<path d="M-40 2H94M-30 6H-8M20 7H70" style="stroke:#fff;stroke-opacity:.8;stroke-width:2;stroke-linecap:round"/>${DUCKS}`,
    {
      '--far': `${fx(-W * (wide ? 0.2 : 0.26))}px`,
      '--d': '70s',
    }
  );
  // the boughs, with a bird on the one to the right
  /** One of them (side: 'blossom-bough-r' for the one on the right, the other way round), and what sits on it. */
  const bough = (side, more = '') =>
    el(
      `blossom-bough ${side}`,
      { '--d': `${fx(between(r, 9, 13))}s`, '--delay': `${fx(-r() * 10)}s` },
      cherryBough(r) + more
    );
  h +=
    bough('') +
    bough(
      'blossom-bough-r',
      el('blossom-perch', { '--d': '9s' }, `<svg viewBox="-24 -37 58 40">${WHITE_EYE}</svg>`)
    );
  for (let i = 0; i < 20; i++) {
    const s = between(r, 2.6, 5.4);
    const t0 = r() * 360;
    h += drifter(
      r,
      {
        x: r() * 100,
        size: s,
        fall: [14 + (5.4 - s) * 4, 24 + (5.4 - s) * 5],
        sway: [2.6, 5.5],
        swayX: between(r, 3, 8),
        turn: [t0, t0 + between(r, 140, 300)],
        inner: 'blossom-tumble',
        op: between(r, 0.65, 0.95),
      },
      CHERRY_PETAL
    );
  }
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. A gust takes the
 * petals and sweeps them across the valley, flowers burst open, and three
 * cranes fly over.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.blossom-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 3);
  const layer = document.createElement('div');
  layer.className = 'blossom-win';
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
 * Win: a gust takes the blossom off the trees and sweeps it across the valley,
 * flowers burst open, and three cranes fly over.
 */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  let h = '';
  // cranes, one after another, their wings beating
  for (let i = 0; i < 3; i++) {
    const w = M * between(r, 0.2, 0.27);
    /** One of the crane's wings; far: the one on its other side. */
    const wing = (far) =>
      el(
        `blossom-beat${far ? ' blossom-beat-far' : ''}`,
        { '--d': `${fx(between(r, 0.42, 0.5))}s` },
        `<svg viewBox="-60 -58 108 68">${CRANE_WING}</svg>`
      );
    h += el(
      'blossom-crane',
      {
        left: `${fx(W + w * 0.1)}px`,
        top: `${fx(H * (0.36 + i * 0.05) + M * between(r, -0.03, 0.03))}px`,
        width: `${fx(w)}px`,
        height: `${fx((w * 68) / 108)}px`,
        '--dx': `${fx(-W - w * 1.4)}px`,
        '--dy': `${fx(-H * between(r, 0.1, 0.2))}px`,
        '--t': `${fx(0.15 + i * 0.4)}s`,
        '--d': `${fx(between(r, 2.7, 3.1))}s`,
      },
      `${wing(true)}<svg viewBox="-60 -58 108 68">${CRANE}</svg>${wing(false)}`
    );
  }
  // petals on the wind, a handful to a piece, each piece turning over as it goes
  for (let i = 0; i < 15; i++) {
    const s = M * between(r, 0.2, 0.34);
    let petals = '';
    for (let k = 0; k < 7; k++)
      petals += `<g transform="translate(${fx(between(r, -44, 44))} ${fx(between(r, -36, 36))}) rotate(${fx(r() * 360)}) scale(${fx(between(r, 0.42, 0.8) * (r() < 0.4 ? 0.4 : 1))} ${fx(between(r, 0.5, 0.8))})"><path d="${PETAL}"/></g>`;
    h += el(
      'blossom-flurry',
      {
        top: `${fx(H * between(r, -0.05, 0.9))}px`,
        left: `${fx(-s)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        '--dx': `${fx(W + s * 1.5)}px`,
        '--dy': `${fx(-H * between(r, -0.08, 0.26))}px`,
        '--turn': deg(between(r, 120, 320)),
        '--t': `${fx((i / 15) * 2)}s`,
        '--d': `${fx(between(r, 1.5, 2.3))}s`,
      },
      `<svg viewBox="-50 -50 100 100"><g style="fill:url(#blossom-pink)">${petals}</g></svg>`
    );
  }
  // and flowers opening, spread about so that no two are on top of each other
  const across = r();
  for (let i = 0; i < 8; i++) {
    const s = M * between(r, 0.12, 0.24);
    h += el(
      'blossom-bloom',
      {
        left: `${fx(W * (0.08 + ((i * 0.618 + across) % 1) * 0.84) - s / 2)}px`,
        top: `${fx(H * (0.1 + (i / 7) * 0.78) - s / 2)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        '--t': `${fx(0.2 + r() * 1.8)}s`,
      },
      `<svg viewBox="-26 -26 52 52"><use href="#blossom-cherry" transform="rotate(${fx(r() * 72)}) scale(1.5)"/></svg>`
    );
  }
  return h;
}

// ---------------- one thing at a time ----------------

/** A cherry bough in flower, growing in from the left of a box of `w` x `h` px, swaying. Another `seed` puts its flowers another way. */
export function bough(w, h, seed = 27) {
  const s = Math.min(w / 372, h / 208);
  const top = (h - 208 * s) / 2 + 16 * s;
  return box(
    w,
    h,
    CHERRY + rocking(0, top, 400 * s, 220 * s, cherryBough(seeded(seed)), '0 5%'),
    'blossom-cut'
  );
}

/** One flower, `size` px across, turning a little from side to side. */
export const flower = (size) =>
  box(
    size,
    size,
    CHERRY +
      rocking(
        0,
        0,
        size,
        size,
        `<svg viewBox="-18 -18 36 36">${cherry('blossom-cherry', 0, 1.4, 0, 1)}</svg>`,
        '50% 50%',
        9
      )
  );

/** A bunch of flowers and buds on their stalks, in a square of `size` px. Another `seed` gives another bunch. */
export function bunchOfFlowers(size, seed = 5) {
  const [stalks, buds, flowers] = bunch(seeded(seed), 0, 0, 0, false, 3, 2, 1.1);
  const drawing = `<svg viewBox="-38 -38 76 76"><path d="${stalks}" style="${STALK}"/>${buds}${flowers}</svg>`;
  return box(size, size, CHERRY + rocking(0, 0, size, size, drawing, '50% 50%', 3));
}

/** Three buds about to open, at the tip of a twig, in a square of `size` px. */
export function buds(size) {
  let stalks = '';
  let tips = '';
  for (const [a, d, s] of [
    [-34, 25, 1.05],
    [6, 32, 1.2],
    [44, 24, 1],
  ]) {
    const [x, y] = go(0, 6, a, d);
    const [mx, my] = go(0, 6, a * 0.4, d * 0.6);
    stalks += `M0 6Q${fx(mx)} ${fx(my)} ${fx(x)} ${fx(y)}`;
    tips += cherry('blossom-bud', x, y, a, s);
  }
  const twig = limb(
    [
      [
        [-13, 47],
        [-10, 34],
        [-3, 20],
        [0, 5],
      ],
    ],
    5,
    2.4
  );
  const drawing = `<svg viewBox="-46 -43 92 92">${twig}<path d="${stalks}" style="${STALK}"/>${tips}</svg>`;
  return box(size, size, CHERRY + rocking(0, 0, size, size, drawing, '36% 98%', 2));
}

/** A loose petal, turning over in the air, in a square of `size` px. */
export const petal = (size) =>
  box(
    size,
    size,
    CHERRY + el('blossom-turning', { width: `${fx(size)}px`, height: `${fx(size)}px` }, CHERRY_PETAL)
  );

/** Petals coming down through a box of `w` x `h` px. */
export function fallingPetals(w, h, seed = 4) {
  const r = seeded(seed);
  const n = Math.round(7 + (5 * Math.max(w, h)) / Math.min(w, h));
  let out = CHERRY;
  for (let i = 0; i < n; i++) {
    const turn = r() * 360;
    out += drifter(
      r,
      {
        x: ((i * 0.618) % 1) * 92, // (spread about)
        size: between(r, 9, 17),
        y0: '-18cqmin',
        y1: 'calc(100cqh + 4cqmin)',
        fall: [8, 13],
        sway: [2.6, 5],
        swayX: between(r, 4, 9),
        turn: [turn, turn + between(r, 140, 300)],
        inner: 'blossom-tumble',
      },
      CHERRY_PETAL
    );
  }
  return box(w, h, out, 'blossom-cut');
}

/** A cherry tree in full flower, petals coming off it, `size` px across. Another `seed` grows another tree. */
export function cherryTree(size, seed = 4) {
  const r = seeded(seed);
  const s = size * 0.88;
  let out = screen(
    `<path d="${oval(size * 0.54, size * 0.93, size * 0.36, size * 0.035)}" style="fill:#3d1f2b;fill-opacity:.12"/>${blossomTree(r, size * 0.5, size * 0.93, s, ['#dc7f9f', '#f0a5bd', '#fbcbd8', '#74505f'])}`
  );
  for (let i = 0; i < 5; i++)
    out += el(
      'blossom-shed',
      {
        left: `${fx(size * between(r, 0.2, 0.8))}px`,
        top: `${fx(size * between(r, 0.35, 0.55))}px`,
        width: `${fx(size * 0.05)}px`,
        height: `${fx(size * 0.05)}px`,
        '--dx': `${fx(size * between(r, -0.18, 0.18))}px`,
        '--dy': `${fx(size * 0.42)}px`,
        '--d': `${fx(between(r, 4, 6))}s`,
        '--delay': `${fx(-r() * 6)}s`,
      },
      CHERRY_PETAL
    );
  return box(size, size, CHERRY + out);
}

/** A snowy mountain over the mist, with cherry trees at its foot, filling a box of `w` x `h` px. */
export function mountain(w, h, seed = 9) {
  const r = seeded(seed);
  const m = Math.min(w, h);
  const y = h * 0.8;
  let trees = '';
  const n = Math.round((w / m) * 7);
  for (let i = 0; i <= n; i++) {
    const s = m * between(r, 0.2, 0.32);
    trees += blossomTree(r, (w * i) / n + m * between(r, -0.04, 0.04), y + m * between(r, 0.1, 0.17), s, [
      '#e59ab6',
      '#f3b7cb',
      '#fcd6e1',
      '#8d6474',
    ]);
  }
  return box(
    w,
    h,
    el('blossom-full', { background: 'linear-gradient(#fdeff3, #fbdbe4 70%, #f7e3ea)' }) +
      screen(
        `<defs>${lin('blossom-far', [
          [0, '#a9a5cf'],
          [0.55, '#c0bbdd'],
          [1, '#ecdce9', 0.2],
        ])}</defs>${snowyPeak(r, w * 0.5, y - m * 0.6, y + m * 0.05, m * 1.5)}<rect y="${fx(y + m * 0.08)}" width="${fx(w)}" height="${fx(h)}" style="fill:#c4d8a4"/>${trees}`
      ),
    'blossom-cut'
  );
}

/** A red bridge over still water, `size` px across. */
export function redBridge(size) {
  const bridge = archBridge(size * 0.5, size * 0.52, size * 0.84);
  return box(
    size,
    size,
    screen(
      `<defs>${lin('blossom-river', [
        [0, '#c3dcf0'],
        [1, '#98c2e2'],
      ])}</defs><ellipse cx="${fx(size * 0.5)}" cy="${fx(size * 0.68)}" rx="${fx(size * 0.44)}" ry="${fx(size * 0.17)}" style="fill:url(#blossom-river)"/><g transform="translate(0 ${fx(size * 1.1)}) scale(1 -1)" style="opacity:.25">${archBridge(size * 0.5, size * 0.5, size * 0.72)}</g><path d="${oval(size * 0.34, size * 0.74, size * 0.1, size * 0.006)}${oval(size * 0.62, size * 0.79, size * 0.12, size * 0.006)}${oval(size * 0.7, size * 0.68, size * 0.07, size * 0.005)}" style="fill:#fff;fill-opacity:.7"/>${bridge}`
    )
  );
}

/** A stone lantern, `size` px across. */
export const stoneLantern = (size) =>
  box(size, size, screen(put(STONE_LANTERN, size * 0.48, size * 0.92, size * 0.0108)));

/** A white-eye on a twig, looking about, `size` px across. */
export function whiteEye(size) {
  const twig = limb(
    [
      [
        [-70, 14],
        [-30, 2],
        [10, 6],
        [72, -10],
      ],
    ],
    7,
    3
  );
  const u = size / 110;
  return box(
    size,
    size,
    CHERRY +
      `<svg viewBox="-60 -66 110 110">${twig}${cherry('blossom-cherry', -40, -2, 20, 0.9)}${cherry('blossom-cherry', -30, 14, 50, 0.75)}${cherry('blossom-bud', 36, -8, 20, 0.9)}</svg>` +
      el(
        'blossom-perch',
        {
          left: `${fx(28 * u)}px`,
          top: `${fx(size * 0.6 - 51.5 * u)}px`,
          width: `${fx(82 * u)}px`,
          height: `${fx(56.5 * u)}px`,
          '--d': '6s',
        },
        `<svg viewBox="-24 -37 58 40">${WHITE_EYE}</svg>`
      )
  );
}

/** A pair of mandarin ducks on the water, `size` px across. */
export const ducks = (size) =>
  box(
    size,
    size,
    el(
      'blossom-float blossom-full',
      {},
      `<svg viewBox="-52 -86 156 156"><path d="M-46 5H102M-34 11H-4M26 13H90M0 20H50" style="stroke:#8fbfe0;stroke-width:2.500;stroke-linecap:round"/>${DUCKS}</svg>`
    )
  );

/** A crane in flight, `size` px across. */
export const crane = (size) =>
  box(
    size,
    size,
    el(
      'blossom-float blossom-crane',
      { width: `${fx(size)}px`, height: `${fx((size * 68) / 108)}px`, top: `${fx(size * 0.2)}px` },
      `${flapping(true)}<svg viewBox="-60 -58 108 68">${CRANE}</svg>${flapping(false)}`
    )
  );

// ---------------- how they're drawn ----------------

/**
 * Something (`svg`, `size` vmin across, `x` % from the left) drifting across
 * the screen: it travels from --y0 to --y1 (falling or rising) in `fall`
 * seconds ([least, most]) while it sways, `swayX` vmin each way in `sway`
 * seconds ([least, most]), and turns from one to the other of the two angles in
 * `turn` (degrees). `inner`: blossom-sway, or blossom-tumble for something that flips
 * over as it goes; `op`: its opacity. One element, two animations (see .blossom-fall
 * in blossom.css). --rs is where it rests when motion is reduced.
 */
function drifter(
  r,
  { x, size, y0 = '-12cqh', y1 = '112cqh', fall, sway, swayX, turn = [0, 0], inner = 'blossom-sway', op = 1 },
  svg
) {
  const r0 = turn[0];
  const r1 = turn[1];
  return el(
    `blossom-fall ${inner}`,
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

/** A cherry petal (with its little notch), centred on 0,0, about 18 units tall. */
const PETAL = 'M0 9C-7 4-7-5-2.2-8.4L0-5.6 2.2-8.4C7-5 7 4 0 9Z';

/**
 * What Blossom's flowers are made of, once on the page for every drawing that
 * uses it: the petals' pink, a flower (blossom-cherry, about 32 units across) and a
 * bud (blossom-bud, pointing up from its stalk at 0,0).
 */
const CHERRY = (() => {
  let petals = '';
  for (let k = 0; k < 5; k++) petals += `<path d="${PETAL}" transform="rotate(${k * 72}) translate(0 -8)"/>`;
  let threads = '';
  let tips = '';
  for (let k = 0; k < 10; k++) {
    const [x, y] = go(0, 0, k * 36 + 12, k % 2 ? 6.6 : 5).map(fx);
    threads += `M0 0L${x} ${y}`;
    tips += `M${x} ${y}h0`; // (a line with no length and round ends: a dot)
  }
  return defs(
    lin('blossom-pink', [
      [0, '#fcd9e3'],
      [0.5, '#f5aec3'],
      [1, '#d95c86'],
    ]) +
      `<g id="blossom-cherry"><g style="fill:url(#blossom-pink);stroke:#df7f9e;stroke-width:.5">${petals}</g>` +
      `<path d="${threads}" style="stroke:#fff0f3;stroke-width:.6"/><path d="${tips}" style="stroke:#efa23a;stroke-width:1.9;stroke-linecap:round"/><circle r="1.7" style="fill:#c23f6d"/></g>` +
      `<g id="blossom-bud"><path d="M0 1C-5 -1.5 -4.8 -8 0 -11C4.8 -8 5 -1.5 0 1Z" style="fill:#e5769a"/><path d="M0 -11C-2.5 -7 -1.5 -3 0 1C5 -1.5 4.8 -8 0 -11Z" style="fill:#d4557f"/>` +
      `<path d="M-3 -2.6L-1 -3.4 0 -2.2 1 -3.4 3 -2.6Q2.6 1.6 0 2.2Q-2.6 1.6 -3 -2.6Z" style="fill:#8f5a63"/></g>`
  );
})();

/** The point `t` of the way (0 to 1) along a curve ([start, two points that bend it, end]), and which way it goes there: [x, y, angle]. */
function along([a, b, c, d], t) {
  const u = 1 - t;
  const [x, y] = [0, 1].map(
    (i) => u * u * u * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t * t * t * d[i]
  );
  const [dx, dy] = [0, 1].map(
    (i) => u * u * (b[i] - a[i]) + 2 * u * t * (c[i] - b[i]) + t * t * (d[i] - c[i])
  );
  return [x, y, Math.atan2(dy, dx)];
}

/** A bough or a twig along these curves (see `along`), `w0` wide at its foot and `w1` at its tip, darker underneath. */
function limb(curves, w0, w1) {
  const n = 9; // points along each curve
  const last = curves.length * n;
  let top = '';
  let bottom = '';
  let shade = '';
  for (let i = 0; i <= last; i++) {
    const c = Math.min(curves.length - 1, Math.floor(i / n));
    const [x, y, a] = along(curves[c], (i - c * n) / n);
    const w = (w0 + (w1 - w0) * (i / last)) / 2;
    const [dx, dy] = [Math.sin(a) * w, -Math.cos(a) * w];
    const to = i ? 'L' : 'M';
    top += `${to}${fx(x + dx)} ${fx(y + dy)}`;
    bottom = `L${fx(x - dx)} ${fx(y - dy)}${bottom}`;
    shade += `${to}${fx(x - dx * 0.55)} ${fx(y - dy * 0.55)}`;
  }
  return `<path d="${top}${bottom}Z" style="fill:#a5838c"/><path d="${shade}" style="stroke:#8a6771;stroke-width:${fx(w0 * 0.22)}"/>`;
}

// A cherry bough, in a 400 x 220 box: the curves of the bough itself, and of its twigs.
const BOUGH = [
  [
    [-20, 10],
    [60, 30],
    [120, 50],
    [180, 80],
  ],
  [
    [180, 80],
    [240, 110],
    [290, 120],
    [352, 156],
  ],
];

const TWIGS = [
  [
    [104, 49],
    [122, 30],
    [146, 26],
    [176, 14],
  ],
  [
    [196, 88],
    [212, 108],
    [236, 122],
    [268, 134],
  ],
  [
    [66, 34],
    [78, 56],
    [96, 68],
    [122, 82],
  ],
  [
    [262, 116],
    [280, 98],
    [302, 92],
    [330, 84],
  ],
];

// Where its flowers grow, in bunches: [curve, how far along it, how many flowers, how many buds, size].
const BUNCHES = [
  [TWIGS[0], 1, 3, 2, 0.95],
  [TWIGS[1], 1, 3, 2, 1],
  [TWIGS[2], 1, 3, 1, 0.9],
  [TWIGS[3], 1, 2, 2, 0.85],
  [BOUGH[1], 1, 3, 2, 1],
  [BOUGH[0], 0.42, 2, 1, 1.1],
  [BOUGH[0], 0.97, 3, 0, 1.2],
  [BOUGH[1], 0.46, 2, 1, 1.05],
  [TWIGS[0], 0.45, 1, 1, 0.8],
  [TWIGS[3], 0.5, 1, 1, 0.8],
];

/** One of CHERRY's drawings (blossom-cherry or blossom-bud), at (x, y), turned and sized. */
const cherry = (id, x, y, turn, size) =>
  `<use href="#${id}" transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(turn)}) scale(${fx(size)})"/>`;

/**
 * A bunch of `n` flowers and `nb` buds on their stalks, all from (x, y).
 * heading: which way they face (degrees, 0 is up); tip: at the end of a twig,
 * where they open out ahead of it instead of all round. Returns the bunch in
 * the parts it's drawn in, so that no stalk crosses another bunch's flower:
 * [stalks (a path), buds, flowers].
 */
function bunch(r, x, y, heading, tip, n, nb, size) {
  let stalks = '';
  let buds = '';
  let flowers = '';
  const from = heading - 20 + r() * 40;
  for (let i = 0; i < n + nb; i++) {
    const bud = i % 3 === 1 && i / 3 < nb;
    const a = from + (tip ? (i / (n + nb - 1) - 0.5) * 230 : (i * 360) / (n + nb) + 90);
    const d = (bud ? between(r, 17, 23) : between(r, 11, 16)) * size;
    const [px, py] = go(x, y, a, d);
    const [mx, my] = go(x, y, a + 20, d * 0.55);
    stalks += `M${fx(x)} ${fx(y)}Q${fx(mx)} ${fx(my)} ${fx(px)} ${fx(py)}`;
    if (bud) buds += cherry('blossom-bud', px, py, a, size * 0.95);
    else flowers += cherry('blossom-cherry', px, py, r() * 72, size * between(r, 0.86, 1.1));
  }
  return [stalks, buds, flowers];
}

const STALK = 'stroke:#a08a63;stroke-width:1.5';

/** A cherry bough in flower (needs CHERRY on the page), in a 400 x 220 box, growing in from its left edge. */
function cherryBough(r) {
  const wood = TWIGS.map((t) => limb([t], 4.4, 1.6)).join('') + limb(BOUGH, 9, 2.6);
  const parts = ['', '', ''];
  for (const [curve, t, n, nb, size] of BUNCHES) {
    const [x, y, way] = along(curve, t);
    bunch(r, x, y, (way * 180) / Math.PI + 90, t === 1, n, nb, size).forEach((p, i) => (parts[i] += p));
  }
  const [stalks, buds, flowers] = parts;
  return `<svg viewBox="0 0 400 220">${wood}<path d="${stalks}" style="${STALK}"/>${buds}${flowers}</svg>`;
}

/** A loose cherry petal (needs CHERRY on the page). */
const CHERRY_PETAL = `<svg viewBox="-10 -10 20 20"><path d="${PETAL}" style="fill:url(#blossom-pink)"/></svg>`;

/**
 * A cherry tree in full flower, its foot at (x, y) and `s` px tall: a forked
 * trunk, and a crown of rounded lumps in shade, in light and in full sun. In
 * four colours: those three pinks, and the wood.
 */
function blossomTree(r, x, y, s, [shade, body, sun, wood]) {
  const lean = between(r, -0.05, 0.05) * s;
  const [cx, cy] = [x + lean, y - s * 0.64]; // the middle of its crown
  const fork = [x + lean * 0.6, y - s * 0.32];
  // the trunk, wider at its foot, and its side in shade
  const bark = `M${fx(x - s * 0.05)} ${fx(y)}C${fx(x - s * 0.018)} ${fx(y - s * 0.05)} ${fx(x - s * 0.022)} ${fx(y - s * 0.18)} ${fx(fork[0] - s * 0.024)} ${fx(fork[1])}L${fx(fork[0] + s * 0.024)} ${fx(fork[1])}C${fx(x + s * 0.024)} ${fx(y - s * 0.18)} ${fx(x + s * 0.02)} ${fx(y - s * 0.05)} ${fx(x + s * 0.055)} ${fx(y)}Q${fx(x)} ${fx(y - s * 0.014)} ${fx(x - s * 0.05)} ${fx(y)}Z`;
  const dark = `M${fx(x + s * 0.012)} ${fx(y - s * 0.01)}C${fx(x + s * 0.002)} ${fx(y - s * 0.06)} ${fx(x + s * 0.008)} ${fx(y - s * 0.18)} ${fx(fork[0] + s * 0.004)} ${fx(fork[1])}H${fx(fork[0] + s * 0.024)}C${fx(x + s * 0.024)} ${fx(y - s * 0.18)} ${fx(x + s * 0.02)} ${fx(y - s * 0.05)} ${fx(x + s * 0.055)} ${fx(y)}Z`;
  let limbs = '';
  for (const [dx, dy] of [
    [-0.27, -0.58],
    [0.02, -0.7],
    [0.28, -0.56],
  ])
    limbs += `M${fx(fork[0])} ${fx(fork[1] + s * 0.04)}Q${fx(fork[0] + dx * s * 0.25)} ${fx(y - s * 0.4)} ${fx(x + lean + dx * s)} ${fx(y + dy * s)}`;
  const lumpy = [];
  for (const [n, q, small, big] of [
    [15, 1, 0.085, 0.13], // round the outside
    [7, 0.5, 0.13, 0.17], // and in the middle
  ])
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + between(r, -0.16, 0.16);
      lumpy.push([
        cx + Math.cos(a) * s * 0.4 * q,
        cy + Math.sin(a) * s * 0.25 * q,
        s * between(r, small, big),
      ]);
    }
  /** These lumps moved by (dx, dy) and `k` times their size, as path data. */
  const crown = (list, dx, dy, k) =>
    list.map(([lx, ly, q]) => ring(lx + dx * s, ly + dy * s, q * k)).join('');
  // sprays of blossom at its edge, and flowers catching the light or lying in shade
  let sprays = '';
  let bright = '';
  let dim = '';
  for (let i = 0; i < 44; i++) {
    const a = r() * Math.PI * 2;
    const q = between(r, 0.9, 1.06);
    sprays += ring(
      cx + Math.cos(a) * s * 0.49 * q,
      cy + Math.sin(a) * s * 0.35 * q,
      s * between(r, 0.006, 0.018)
    );
    const [dx, dy] = [between(r, -0.42, 0.42), between(r, -0.3, 0.3)];
    if ((dx / 0.46) ** 2 + (dy / 0.33) ** 2 > 1) continue;
    const flower = oval(cx + dx * s, cy + dy * s, s * between(r, 0.007, 0.014), s * 0.006, r() * 180);
    if (dx * 0.5 + dy < between(r, -0.12, 0.12)) bright += flower;
    else dim += flower;
  }
  return (
    `<path d="${limbs}" style="fill:none;stroke:${wood};stroke-width:${fx(s * 0.03)}"/><path d="${bark}" style="fill:${wood}"/><path d="${dark}" style="fill:#3d1f2b;fill-opacity:.22"/>` +
    `<path d="${crown(lumpy, 0.015, 0.035, 1)}" style="fill:${shade}"/>` +
    `<path d="${crown(lumpy, -0.005, -0.008, 0.95)}${sprays}" style="fill:${body}"/>` +
    `<path d="${crown(
      lumpy.filter(([lx, ly]) => ly - cy + (lx - cx) * 0.35 > s * 0.02),
      0.012,
      0.016,
      0.72
    )}" style="fill:${mix(body, shade, 0.32)}"/>` +
    `<path d="${crown(
      lumpy.filter(([lx, ly]) => ly - cy + (lx - cx) * 0.35 < s * 0.03),
      -0.028,
      -0.035,
      0.66
    )}" style="fill:${sun}"/><path d="${bright}" style="fill:#fff;fill-opacity:.85"/><path d="${dim}" style="fill:${shade};fill-opacity:.8"/>`
  );
}

/**
 * A snow-topped mountain far off, its top at (x, top) and its foot, `w` wide,
 * at y: snow running down in tongues, its right side in shade, its foot lost
 * in mist. (Its page needs blossom-far.)
 */
function snowyPeak(r, x, top, y, w) {
  const h = y - top;
  const q = w * 0.045; // half the width of its flat top
  /** One side of it, from its foot to its top: d -1 the left, 1 the right. */
  const side = (d) =>
    `C${fx(x + d * w * 0.3)} ${fx(y - h * 0.1)} ${fx(x + d * w * 0.13)} ${fx(y - h * 0.56)} ${fx(x + d * q)} ${fx(top)}`;
  const edge = `M${fx(x - w / 2)} ${fx(y)}${side(-1)}L${fx(x - q * 0.4)} ${fx(top + h * 0.025)}L${fx(x + q * 0.3)} ${fx(top + h * 0.012)}L${fx(x + q)} ${fx(top + h * 0.004)}`;
  /** How far the slope is from the middle, t of the way down it (measured off the curve). */
  const out = (t) => q + w * (0.115 * t + 0.34 * t ** 3.2);
  // tongues of snow: long and short in turn, longest in the middle
  const tongues = [];
  const n = 11;
  for (let i = 0; i <= n; i++) {
    const f = (i / n) * 2 - 1;
    const down = (i % 2 ? 0.5 : 0.27) * between(r, 0.85, 1.15) * (1 - Math.abs(f) * 0.18);
    tongues.push([x + f * out(down) * 1.02, top + down * h]);
  }
  const snow = `M${fx(x - q * 1.4)} ${fx(top - 2)}L${tongues.map((p) => p.map(fx).join(' ')).join('L')}L${fx(x + q * 1.4)} ${fx(top - 2)}Z`;
  const right = [
    [x + q * 0.2, top],
    [x - w * 0.02, top + h * 0.2],
    [x + w * 0.045, top + h * 0.33],
    [x + w * 0.02, top + h * 0.5],
    [x + w * 0.1, top + h * 0.7],
    [x + w * 0.08, y],
    [x + w, y],
    [x + w, top],
  ];
  return (
    `<clipPath id="blossom-peak"><path d="${edge}C${fx(x + w * 0.13)} ${fx(y - h * 0.56)} ${fx(x + w * 0.3)} ${fx(y - h * 0.1)} ${fx(x + w / 2)} ${fx(y)}Z"/></clipPath>` +
    `<g clip-path="url(#blossom-peak)"><rect x="${fx(x - w / 2)}" y="${fx(top - 2)}" width="${fx(w)}" height="${fx(h + 4)}" style="fill:url(#blossom-far)"/>` +
    `<path d="${snow}" style="fill:#fffdfe"/>${poly(right, 'fill:#8f86b8;fill-opacity:.24')}</g>`
  );
}

/** An arched wooden bridge in red lacquer, `w` px from bank to bank, its middle at (x, y) between its feet: posts, rails and planks. */
function archBridge(x, y, w) {
  const rise = w * 0.2;
  /** How high the arch is, f of the way across (-1 to 1). */
  const up = (f) => rise * (1 - f * f);
  /**
   * A line over the bridge, `lift` px above its deck, between two places on the way across, `from`
   * and `to` (-1: its left end, 1: its right one).
   */
  const over = (lift, from = -1, to = 1) => {
    let d = '';
    for (let i = 0; i <= 20; i++) {
      const f = from + ((to - from) * i) / 20;
      d += `${i ? 'L' : 'M'}${fx(x + (f * w) / 2)} ${fx(y - up(f) - lift)}`;
    }
    return d;
  };
  const rail = w * 0.085;
  let posts = '';
  let caps = '';
  let legs = '';
  for (let i = 0; i <= 8; i++) {
    const f = -1 + i / 4;
    const [px, py] = [x + (f * w) / 2, y - up(f)];
    posts += `M${fx(px)} ${fx(py + w * 0.02)}V${fx(py - rail * 1.12)}`;
    if (i % 2 === 0) caps += ring(px, py - rail * 1.3, w * 0.014);
    if (i % 2 === 0 && i > 0 && i < 8) legs += `M${fx(px)} ${fx(py)}V${fx(y + w * 0.04)}`;
  }
  return (
    `<path d="${legs}" style="stroke:#9c3a44;stroke-width:${fx(w * 0.022)}"/>` +
    `<path d="${over(-w * 0.012)}" style="fill:none;stroke:#a83f49;stroke-width:${fx(w * 0.05)}"/>` +
    `<path d="${over(w * 0.006)}" style="fill:none;stroke:#e0626a;stroke-width:${fx(w * 0.024)}"/>` +
    `<path d="${posts}" style="stroke:#c94c57;stroke-width:${fx(w * 0.016)}"/>` +
    `<path d="${over(rail)}${over(rail * 0.5)}" style="fill:none;stroke:#e0626a;stroke-width:${fx(w * 0.014)}"/>` +
    `<path d="${caps}" style="fill:#f0b54a"/>`
  );
}

/** A stone lantern on its foot at (0, 0), about 46 x 80, with moss on it. */
const STONE_LANTERN =
  '<ellipse cx="4" cy="1" rx="24" ry="4" style="fill:#5d4a5e;fill-opacity:.22"/>' +
  '<path d="M-15 0L-12-7H12L15 0Z" style="fill:#a9a0ac"/><path d="M-6-7L-4.500-34H4.500L6-7Z" style="fill:#bdb5bf"/><path d="M1-7L.8-34H4.500L6-7Z" style="fill:#9d94a2"/>' +
  '<path d="M-14-34H14L11-40H-11Z" style="fill:#a9a0ac"/><path d="M-10-40V-55H10V-40Z" style="fill:#c9c2ca"/><path d="M4-40V-55H10V-40Z" style="fill:#a69dab"/><path d="M-5-42.500V-52.500H4V-42.500Z" style="fill:#fff0c4"/><path d="M-.5-42.500V-52.500M-5-47.500H4" style="stroke:#a69dab;stroke-width:1.300"/>' +
  '<path d="M-22-54C-15-56-8-61-4-68H4C8-61 15-56 22-54C22-52 20-51.500 18-52H-18C-20-51.500-22-52-22-54Z" style="fill:#b3aab6"/><path d="M2-68H4C8-61 15-56 22-54C22-52 20-51.500 18-52H6C8-57 6-63 2-68Z" style="fill:#958c9a"/><path d="M-4-68C-4-72-2-73 0-78C2-73 4-72 4-68Z" style="fill:#bdb5bf"/>' +
  '<path d="M-19-54.500C-13-57-8-61-5-66C-5-60-9-55.500-14-54C-16-53.300-18-53.500-19-54.500ZM-15 0L-13.500-4C-10-6-7-4-6-1L-5 0Z" style="fill:#a5bd7c;fill-opacity:.9"/>';

/** A small green bird with a white ring round its eye (a white-eye, which comes for the nectar), facing left, its feet at (0, 0): about 46 x 36. */
const WHITE_EYE =
  '<path d="M12-13L32-4L30 1L10-6Z" style="fill:#7f9a35"/><path d="M12-10L31-1.500L30 1L10-6Z" style="fill:#62792a"/>' +
  '<path d="M-14-24C-15-31-8-35-1-33C7-31 14-24 16-16C17-9 11-3 3-2C-5-1-12-6-13-14Z" style="fill:#a9c24c"/>' +
  '<path d="M-13-15C-12-6-5-1 3-2C9-3 13-6 15-10C9-9 2-10-3-14C-6-16-9-17-13-15Z" style="fill:#f4f0e2"/><path d="M-14-24C-15-20-14-16-12-13C-8-13-5-15-3-18C-6-20-10-22-14-24Z" style="fill:#f3d44e"/>' +
  '<path d="M-2-24C6-24 13-18 19-8C10-7 1-10-3-17Z" style="fill:#8ea93c"/><path d="M0-19C6-17 12-13 18-8.500M-1-16C4-13 9-10.500 14-8" style="fill:none;stroke:#6f8730;stroke-width:1.200"/>' +
  '<path d="M-13.500-25L-21-22.500L-13.500-21.500Z" style="fill:#5a5560"/><circle cx="-8.500" cy="-26" r="3.700" style="fill:#fff"/><circle cx="-8.700" cy="-26" r="2.100" style="fill:#2b2230"/><circle cx="-9.300" cy="-26.700" r=".7" style="fill:#fff"/>' +
  '<path d="M-1-2.500L-2 1.500M5-2.500L5 1.500" style="stroke:#8a7f86;stroke-width:1.500;stroke-linecap:round"/>';

/** A crane flying to the left, about (0, 0), 104 across: its body and legs, without its wings. */
const CRANE =
  '<path d="M16-2L46 4L45 5.500L15 1ZM14-1L43 7L42 8L13 2Z" style="fill:#4a3f4c"/><path d="M-16-1C-26-3-36-1-44-4L-45 1C-36 3-26 4-15 3Z" style="fill:#3a303d"/>' +
  '<path d="M-20-1C-10-8 8-8 22-2C14 5-8 7-20 2Z" style="fill:#fff"/><path d="M-19 1C-8 4 8 3 22-2C14 5-8 7-20 2Z" style="fill:#e3dce8"/>' +
  '<path d="M-42-4.500C-45-7-50-7-52-3.500L-60-1L-51-.5C-49 1.500-45 2-42 1Z" style="fill:#fff"/><path d="M-60-1L-52-3.500L-51-.5Z" style="fill:#8a8266"/><path d="M-51-4.500C-50-7-46-7-44-5C-46-4.500-49-4-51-4.500Z" style="fill:#e0474f"/>';

/** One of its wings, held up, its shoulder at (0, 0). */
const CRANE_WING =
  '<path d="M-10 1C-13-18-6-40 12-56C15-50 16-46 15-41C20-39 21-34 19-29C23-25 23-20 20-14C18-7 12 0 6 2Z" style="fill:#fff"/><path d="M12-56C15-50 16-46 15-41C10-33 4-24-1-10C-4-22 2-40 12-56Z" style="fill:#ece6f0"/><path d="M20-14C18-7 12 0 6 2L-4 1C2-8 8-14 21-20C21-18 20.500-16 20-14Z" style="fill:#3a303d"/>';

/** Two mandarin ducks swimming to the left, he in front of her, about 100 x 40, the water at y = 0. */
const DUCKS =
  // she: grey and brown, a white ring round her eye
  '<g transform="translate(62 0) scale(.86)"><path d="M-20-3C-20-12-10-15 2-14C12-13 20-12 26-17C27-8 22 0 12 1H-10C-16 1-20 1-20-3Z" style="fill:#a9998f"/><path d="M-20-3C-18 1-14 1-10 1H12C18 0 23-4 25-9C14-3-4-2-20-3Z" style="fill:#e9e1d8"/><path d="M-6-11C2-13 10-11 16-8C10-4 0-4-6-7Z" style="fill:#8a7a72"/><path d="M-22-12C-26-16-27-22-22-25C-16-28-10-24-10-18C-10-12-13-8-17-7Z" style="fill:#b3a8a4"/><path d="M-26-19L-33-16.500L-25-15.500Z" style="fill:#8d6a63"/><circle cx="-20.500" cy="-20" r="2.200" style="fill:#fff"/><circle cx="-20.800" cy="-20" r="1.300" style="fill:#2b2230"/></g>' +
  // he: orange sails on his back, a white stripe over his eye, a red bill
  '<path d="M-22-3C-22-13-11-17 2-15C13-14 22-14 29-20C30-9 24 0 13 1H-11C-18 1-22 1-22-3Z" style="fill:#8a6a55"/><path d="M-22-4C-20 1-16 1-11 1H13C19 0 24-4 27-10C15-4-6-3-22-4Z" style="fill:#fbf3e6"/><path d="M-20-9C-15-13-9-14-4-12C-6-5-13-2-20-3Z" style="fill:#6d4b7d"/>' +
  '<path d="M2-13C5-20 10-24 16-25C17-19 15-13 12-9Z" style="fill:#f08a3c"/><path d="M2-13C5-19 9-22 13-23.500C12-18 9-13 6-10Z" style="fill:#f7b05e"/>' +
  '<path d="M-24-13C-29-17-30-24-25-28C-18-32-9-28-7-20C-6-13-13-8-18-7Z" style="fill:#fbf3e6"/><path d="M-27-25C-23-32-12-31-7-22C-11-25-17-26-22-25Z" style="fill:#c4552f"/><path d="M-24-13C-20-15-14-15-9-13C-11-9-15-7-18-7Z" style="fill:#e07b33"/><path d="M-28-21L-36-18L-27.500-16.500Z" style="fill:#d6414a"/><circle cx="-22" cy="-21" r="1.700" style="fill:#2b2230"/>';

/** One of a crane's wings (far: the one on its other side), beating. */
const flapping = (far) =>
  el(
    `blossom-beat${far ? ' blossom-beat-far' : ''}`,
    { '--d': '.900s' },
    `<svg viewBox="-60 -58 108 68">${CRANE_WING}</svg>`
  );
/** A picture that sways about one point of it (`foot`, as CSS says it), `turn` degrees each way: its top left at (x, y), `w` x `h` px. */
const rocking = (x, y, w, h, drawing, foot, turn = 1.6) =>
  el(
    'blossom-rock',
    {
      left: `${fx(x)}px`,
      top: `${fx(y)}px`,
      width: `${fx(w)}px`,
      height: `${fx(h)}px`,
      'transform-origin': foot,
      '--turn': deg(turn),
    },
    drawing
  );

// ---------------- small helpers ----------------

let drawings = 0;
/** Give what's in a drawing (its gradients and clip paths) ids that no other drawing on the page has: they end in its number. */
function own(html, n = ++drawings) {
  return html.replace(/( id="|url\(#|href="#)([\w-]+)/g, `$1$2-${n}`);
}

/** A random number from a to b. */
const between = (r, a, b) => a + r() * (b - a);
/** An angle for CSS: 12.345 -> "12.35deg". */
const deg = (d) => `${fx(d)}deg`;
/** An SVG as big as the scene, drawn in its pixels. */
const screen = (inner, cls = 'blossom-full') =>
  `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;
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
 * A <div> of a scene, as HTML (blossom.css places it absolutely). `cls`: its classes;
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
/**
 * A colour gradient for <defs>, from (x1, y1) to (x2, y2) in parts of the
 * shape: straight down it, unless told otherwise. stops: [offset 0-1, colour,
 * opacity (1 if left out)] each.
 */
function lin(id, stops, [x1, y1, x2, y2] = [0, 0, 0, 1]) {
  return `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${gradientStops(stops)}</linearGradient>`;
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
/** A closed shape through `pts` ([x, y] each), as an SVG polygon. */
const poly = (pts, style) =>
  `<polygon points="${pts.map(([x, y]) => `${fx(x)},${fx(y)}`).join(' ')}" style="${style}"/>`;
/** A circle as path commands, so many can share one <path>. */
const ring = (x, y, q) =>
  `M${fx(x - q)} ${fx(y)}a${fx(q)} ${fx(q)} 0 1 1 ${fx(q * 2)} 0a${fx(q)} ${fx(q)} 0 1 1 ${fx(-q * 2)} 0`;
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
/** A point `d` away from (x, y) in direction `a` (degrees, 0 is up, clockwise). */
function go(x, y, a, d) {
  return [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];
}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="blossom ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#fff6f8, #fdf0f3 45%, #fbe2ea)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  {
    id: 'bough',
    name: { en: 'Cherry bough', es: 'Rama de cerezo' },
    fills: true,
    wide: true,
    draw: (w, h) => bough(w, h),
  },
  { id: 'tree', name: { en: 'Cherry tree', es: 'Cerezo' }, draw: (s) => cherryTree(s) },
  { id: 'white-eye', name: { en: 'White-eye', es: 'Anteojitos' }, draw: (s) => whiteEye(s) },
  {
    id: 'mountain',
    name: { en: 'Snowy mountain', es: 'Montaña nevada' },
    fills: true,
    draw: (w, h) => mountain(w, h),
  },
  { id: 'flower', name: { en: 'Cherry blossom', es: 'Flor de cerezo' }, draw: (s) => flower(s) },
  { id: 'bridge', name: { en: 'Red bridge', es: 'Puente rojo' }, draw: (s) => redBridge(s) },
  { id: 'ducks', name: { en: 'Mandarin ducks', es: 'Patos mandarines' }, draw: (s) => ducks(s) },
  { id: 'crane', name: { en: 'Crane', es: 'Grulla' }, draw: (s) => crane(s) },
  {
    id: 'falling-petals',
    name: { en: 'Falling petals', es: 'Pétalos que caen' },
    fills: true,
    wide: true,
    draw: (w, h) => fallingPetals(w, h),
  },
  { id: 'bunch', name: { en: 'Bunch of blossoms', es: 'Ramillete' }, draw: (s) => bunchOfFlowers(s) },
  { id: 'lantern', name: { en: 'Stone lantern', es: 'Farol de piedra' }, draw: (s) => stoneLantern(s) },
  { id: 'petal', name: { en: 'Petal', es: 'Pétalo' }, draw: (s) => petal(s) },
  { id: 'buds', name: { en: 'Buds', es: 'Capullos' }, draw: (s) => buds(s) },
];
