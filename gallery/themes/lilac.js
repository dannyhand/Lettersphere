/*! Lilac, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// Branches of lilac in flower hanging into a dusky sky and standing at the
// bottom, and between them a valley of lilacs, with the moon coming up behind
// it and a path to a gazebo with its lamp lit. The scent goes up on the breeze,
// a ribbon that carries flowers, and petals drift down. It's all SVG, moved by
// CSS.
//
// To use it in a project of your own, copy this file and lilac.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="lilac.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, lilac } from './lilac.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = lilac(200); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, lilac, whiteLilac, pinkLilac, branch, flower,
// leaf, bush, moon, moonrise, gazebo, scent, petals, flowersOnTheWind, petal.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(92), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="lilac lilac-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px">${drawing}</div>`,
    n
  );
}

/**
 * Lilac: branches of lilac in flower hanging into the top of a dusky sky and standing at the
 * bottom. Between them a valley of lilacs, with the moon coming up behind its hills and a path
 * winding up to a gazebo with its lamp lit. The scent goes up from it on the breeze, a ribbon
 * that carries flowers, and petals drift down.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const horizon = wide ? 56 : 60; // (where the sky is lightest, in % of the way down)
  let h = el('lilac-glow', {
    background: `radial-gradient(ellipse 100% 24% at 42% ${horizon}%, rgba(255, 196, 150, 0.27), transparent), linear-gradient(#3b3555, #4a4467 26%, #6a5d86 52%, #6d6089 62%, #3e3858)`,
  });
  // (the breeze comes up from behind the hill that the gazebo is on)
  const valley = lilacValley({ W, H, M, wide });
  h += valley.behind + breeze(seeded(5), { W, H, M, wide }, valley.hidden) + valley.before;
  // the lamp's light, in the gazebo
  const [[lx, ly], glow] = [valley.lamp, M * GAZEBO_SIZE * 0.88];
  h += el('lilac-gazebo-light', {
    left: `${fx(lx - glow / 2)}px`,
    top: `${fx(ly - glow / 2)}px`,
    width: `${fx(glow)}px`,
    height: `${fx(glow)}px`,
  });
  // a branch: twigs, leaves and clusters, drawn about its foot (0, 0).
  // items: [distance along (x), how far down (y), kind, size, angle]
  // (three clusters are made, 100 long, and three more in the shade; each place
  // uses one of them, at its own size: making every one afresh took far longer
  // and looked the same)
  const [lit, shaded] = [0, 0.42].map((dusk) => [1, 2, 3].map(() => lilacCluster(r, 100, dusk)));
  let next = 0;
  // the next of those clusters, `s` of M long
  const flower = (from, s) => `<g transform="scale(${fx((M * s) / 100)})">${from[next++ % 3]}</g>`;
  // a branch: its twig (an SVG path in shares of M), and its leaves and flowers (`list`: the items above)
  const branch = (list, twig) => {
    let leaves = '';
    let flowers = '';
    for (const [x, y, kind, s, a = 0] of list) {
      const thing = kind === 'f' ? flower(lit, s) : lilacLeaf(M * s, ...pick(r, LILAC_LEAVES));
      const at = `<g transform="translate(${fx(M * x)} ${fx(M * y)}) rotate(${fx(a)})">${thing}</g>`;
      if (kind === 'f') flowers += at;
      else leaves += at;
    }
    const wood = `<path d="${twig.map((v) => (typeof v === 'number' ? fx(M * v) : v)).join(' ')}" style="fill:none;stroke:#3a3148;stroke-width:${fx(M * 0.014)};stroke-linecap:round"/>`;
    return wood + leaves + flowers;
  };
  const left = [
    [0.1, 0.0, 'l', 0.13, 40],
    [0.2, 0.05, 'l', 0.12, 105],
    [0.04, 0.09, 'l', 0.13, 170],
    [0.34, 0.03, 'l', 0.1, 70],
    [0.26, 0.09, 'l', 0.12, 150],
    [0.21, 0.04, 'f', 0.36, -4],
    [0.35, 0.03, 'f', 0.25, -11],
    [0.07, 0.05, 'f', 0.44, 5],
  ];
  const right = [
    [-0.08, 0.02, 'l', 0.13, -50],
    [-0.2, 0.07, 'l', 0.12, -112],
    [-0.02, 0.12, 'l', 0.12, 190],
    [-0.33, 0.06, 'l', 0.09, -75],
    [-0.25, 0.1, 'l', 0.11, 205],
    [-0.19, 0.07, 'f', 0.31, 4],
    [-0.32, 0.05, 'f', 0.21, 11],
    [-0.06, 0.09, 'f', 0.39, -5],
  ];
  // (a big window has more room than a branch needs)
  const k = wide && M > 480 ? 0.84 : 0.95;
  h += rocker(
    -M * 0.03,
    -M * 0.03,
    [M * 0.2, M * 0.2, M * 0.8, M * 0.8],
    `<g transform="scale(${k})">${branch(left, ['M', -0.05, -0.02, 'Q', 0.18, 0.09, 0.42, 0.0])}</g>`,
    { turn: 0.9, secs: 8, delay: 2 }
  );
  h += rocker(
    W + M * 0.03,
    wide ? -M * 0.03 : M * 0.12,
    [M * 0.8, M * 0.2, M * 0.2, M * 0.8],
    `<g transform="scale(${k})">${branch(right, ['M', 0.05, -0.02, 'Q', -0.18, 0.12, -0.4, 0.02])}</g>`,
    { turn: 0.9, secs: 9, delay: 5 }
  );
  // at the bottom the clusters stand up, as they do on the bush, in the shade
  // (which also keeps the buttons over them easy to see)
  /** The clusters and leaves of one bottom corner. items: as for a branch. */
  const bunch = (items) =>
    items
      .map(
        ([x, y, kind, s, a]) =>
          `<g transform="translate(${fx(M * x)} ${fx(M * y)}) rotate(${fx(a)})">${kind === 'f' ? flower(shaded, s) : lilacLeaf(M * s, ...pick(r, LILAC_LEAVES))}</g>`
      )
      .join('');
  const foot = [
    [0.02, 0, 'l', 0.2, -20],
    [0.1, 0.02, 'l', 0.2, 30],
    [0.24, 0.05, 'l', 0.17, 45],
    [0.35, 0.01, 'l', 0.14, 60],
    [0.3, 0.05, 'f', 0.23, 214],
    [0.17, 0.02, 'f', 0.3, 203],
    [0.05, 0.0, 'f', 0.38, 187],
  ];
  h += rocker(
    0,
    H,
    [M * 0.2, M * 0.5, M * 0.6, M * 0.2],
    `<g transform="scale(${k * 0.88})">${bunch(foot)}</g>`,
    {
      turn: 1.1,
      secs: 7,
      delay: 1,
    }
  );
  h += rocker(
    W,
    H,
    [M * 0.6, M * 0.5, M * 0.2, M * 0.2],
    `<g transform="scale(${-k * 0.88} ${k * 0.88})">${bunch(foot.map(([x, y, kind, s, a]) => [x * 0.9, y + 0.02, kind, s * 0.94, a - 4]))}</g>`,
    { turn: 1.1, secs: 7.6, delay: 4 }
  );
  // petals
  for (let i = 0; i < 6; i++) {
    h += drifter(
      r,
      {
        x: between(r, 2, 96),
        size: between(r, 1.8, 3.2),
        fall: [18, 32],
        sway: [3, 5],
        swayX: between(r, 2, 6),
        turn: [between(r, -90, -20), between(r, 20, 90)],
        inner: 'lilac-tumble',
        op: between(r, 0.6, 0.95),
      },
      `<svg viewBox="-7 -14 14 15"><path d="M0 0Q-9-7 0-13Q9-7 0 0Z" style="fill:${pick(r, LILAC)}"/></svg>`
    );
  }
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The dusk
 * brightens, the gazebo's lamp lights up the hill, and ribbons, flowers and
 * petals stream across on a gust of wind.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.lilac-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 4);
  const layer = document.createElement('div');
  layer.className = 'lilac-win';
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

/** Win: the wind gets up: ribbons of scent rush across, and whole flowers and petals stream along with them, glowing. */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  let h = el('lilac-dusk', {});
  // the ribbons, longer than the screen is wide: [how far down it is (parts of H), when it
  // comes and how long it takes (s), and where in its waves it starts]
  const L = W + M * 0.5;
  h += `<svg style="position:absolute;width:0;height:0"><defs>${lin(
    'lilac-gale',
    [
      [0, '#f0d4ff', 0],
      [0.3, '#f0d4ff', 0.75],
      [0.8, '#d9c8ff', 0.8],
      [1, '#d9c8ff', 0],
    ],
    [0, 0, 1, 0]
  )}</defs></svg>`;
  for (const [y, t, d, phase] of [
    [0.24, 0.05, 2.5, 0.4],
    [0.52, 0.45, 2.3, 1.6],
    [0.72, 1.05, 2.4, 2.7],
  ]) {
    const [wave, half] = [M * 0.09, M * 0.075];
    /** Along the ribbon, in a box as long as it is: two waves, higher at the end that goes first. */
    const at = (u) => [L * u, wave * 2 + Math.sin(u * Math.PI * 4 + phase) * wave * (0.4 + u * 0.6)];
    h += sprite(
      'lilac-rush',
      -L,
      H * y - wave * 2,
      L,
      wave * 4,
      `0 0 ${fx(L)} ${fx(wave * 4)}`,
      ribbonOf(at, half, 5, phase, 'lilac-gale'),
      {
        '--dx': `${fx(L + W)}px`,
        '--dy': `${fx(H * between(r, -0.08, 0.02))}px`,
        '--d': `${d}s`,
        '--t': `${t}s`,
      }
    );
  }
  for (let i = 0; i < 12; i++) {
    const s = M * between(r, 0.1, 0.17);
    let f = '';
    for (const [x, y, z] of [
      [-6, -4, 11],
      [7, -6, 9],
      [1, 7, 12],
    ])
      f += `<path d="${floret(x, y, z, r() * 90)}" style="fill:${pick(r, LILAC)}"/><circle cx="${x}" cy="${y}" r="1" style="fill:#fff3cf"/>`;
    h += sprite('lilac-gust', -s, H * between(r, -0.05, 0.85), s, s, '-15 -15 30 30', f, {
      '--dx': `${fx(W + s * 2)}px`,
      '--dy': `${fx(H * between(r, 0.05, 0.3))}px`,
      '--spin': deg(between(r, 200, 620)),
      '--d': `${fx(between(r, 1.8, 2.8))}s`,
      '--t': `${fx(0.1 + ((i * 5) % 12) * 0.11)}s`,
    });
  }
  for (let i = 0; i < 6; i++) {
    const bits = [];
    for (let k = 0; k < 13; k++)
      bits.push([
        M * between(r, -0.26, 0.26),
        M * between(r, -0.2, 0.2),
        M * between(r, 0.016, 0.034),
        `radial-gradient(ellipse 50% 32%, ${pick(r, LILAC)} 88%, transparent)`,
      ]);
    h += cluster('lilac-gust', -M * 0.3, H * (0.05 + i * 0.15), bits, {
      '--dx': `${fx(W + M * 0.6)}px`,
      '--dy': `${fx(H * between(r, 0.04, 0.2))}px`,
      '--spin': deg(between(r, 20, 70)),
      '--d': `${fx(between(r, 1.9, 2.6))}s`,
      '--t': `${fx(0.15 + ((i * 5) % 6) * 0.2)}s`,
    });
  }
  return h;
}

// ---------------- one thing at a time ----------------

/** A cluster of lilac hanging from its stalk, `size` px tall, swaying. colours: its flowers, from the shade to the light; deep: what shows between them. */
export const lilac = (size, colours = LILAC, deep = '#7a61b8', seed = 3) =>
  box(
    size,
    size,
    hung(
      size,
      `<path d="M0 0V9" style="stroke:#6b7f6a;stroke-width:2;stroke-linecap:round"/>` +
        turned(lilacLeaf(26, ...LILAC_LEAVES[0]), 0, 7, 72) +
        turned(lilacLeaf(24, ...LILAC_LEAVES[1]), 0, 7, -66) +
        put(lilacCluster(seeded(seed), 84, 0, colours, deep), 0, 6, 1)
    )
  );

/** White lilac, `size` px tall. */
export const whiteLilac = (size) =>
  lilac(size, ['#a9a3c9', '#cfcbe6', '#e6e3f4', '#f5f3fc', '#ffffff'], '#8a84ae', 5);

/** Pink lilac, `size` px tall. */
export const pinkLilac = (size) =>
  lilac(size, ['#b5689e', '#d285ba', '#e6a3cf', '#f4c1e0', '#ffdcef'], '#94507f', 8);

/** A branch of lilac, `size` px across, swaying: its leaves and three clusters. */
export function branch(size) {
  const r = seeded(6);
  const cone = lilacCluster(r, 100);
  let art = `<path d="M2 14Q46 22 98 8" style="fill:none;stroke:#5a4a63;stroke-width:3;stroke-linecap:round"/>`;
  // leaves: [x, y, length, angle]
  for (const [x, y, L, a] of [
    [20, 16, 22, -40],
    [44, 18, 22, 28],
    [70, 14, 20, 62],
    [92, 9, 17, 80],
    [12, 15, 20, 205],
    [60, 17, 21, 160],
  ])
    art += turned(lilacLeaf(L, ...pick(r, LILAC_LEAVES)), x, y, a);
  // clusters: [x, y, size, angle]
  for (const [x, y, k, a] of [
    [78, 14, 0.52, -10],
    [24, 16, 0.6, 8],
    [51, 17, 0.76, -1],
  ])
    art += turned(`<g transform="scale(${k})">${cone}</g>`, x, y, a);
  return box(
    size,
    size,
    sprite('lilac-swing', 0, 0, size, size, '-4 -4 116 116', art, {
      'transform-origin': '0 14%',
      '--turn': '1.6deg',
    })
  );
}

/** One flower of lilac, `size` px across. shade: 0 (the darkest) to 4 (the palest). */
export function flower(size, shade = 2) {
  let folds = '';
  for (let i = 0; i < 4; i++) {
    const [x, y] = go(0, 0, 45 + i * 90, 27);
    folds += `M0 0L${fx(x)} ${fx(y)}`;
  }
  return box(
    size,
    size,
    sprite(
      'lilac-turn',
      0,
      0,
      size,
      size,
      '-50 -50 100 100',
      `<path d="${floret(0, 0, 82, 45)}" style="fill:${LILAC[Math.max(0, shade - 1)]}"/>` +
        `<path d="${floret(0, 0, 70, 45)}" style="fill:${LILAC[shade]}"/>` +
        `<path d="${folds}" style="stroke:${LILAC[Math.max(0, shade - 1)]};stroke-width:2;stroke-linecap:round"/>` +
        `<circle r="6.5" style="fill:#fff0c2"/><circle r="3" style="fill:#e0b75e"/>`
    )
  );
}

/** A leaf of lilac, `size` px tall. */
export const leaf = (size) =>
  box(
    size,
    size,
    screen(
      turned(
        `<path d="M0 0V${fx(size * 0.12)}" style="stroke:#5a7268;stroke-width:${fx(size * 0.025)};stroke-linecap:round"/>` +
          lilacLeaf(size * 0.8, ...LILAC_LEAVES[1]),
        size * 0.4,
        size * 0.84,
        18
      )
    )
  );

/** A lilac bush in flower, `size` px across. */
export function bush(size) {
  const r = seeded(4);
  let art =
    `<defs><g id="lilac-cone">${lilacCluster(r, 31)}</g></defs>` +
    '<ellipse cx="50" cy="91" rx="33" ry="4" style="fill:#2f2b45;fill-opacity:.55"/>' +
    '<path d="M50 90V62M50 88Q42 78 34 66M50 88Q59 78 67 66" style="fill:none;stroke:#54465c;stroke-width:3.4;stroke-linecap:round"/>';
  // its leaves: a round of them, and more within
  for (const [k, n] of [
    [27, 17],
    [15, 9],
  ])
    for (let i = 0; i < n; i++) {
      const a = -128 + (256 * i) / (n - 1);
      art += turned(lilacLeaf(between(r, 15, 19), ...pick(r, LILAC_LEAVES)), ...go(50, 57, a, k), a);
    }
  // its flowers, from the back to the front: [x, y, lean, size]
  for (const [x, y, a, k] of [
    [49, 33, 0, 0.9],
    [34, 41, -16, 0.92],
    [65, 41, 15, 0.92],
    [21, 57, -34, 0.84],
    [79, 57, 33, 0.84],
    [49, 51, 2, 1],
    [34, 64, -14, 0.96],
    [66, 64, 13, 0.96],
    [26, 77, -30, 0.76],
    [50, 74, 0, 1],
    [74, 77, 29, 0.76],
  ])
    art += `<use href="#lilac-cone" transform="translate(${x} ${y}) rotate(${180 + a}) scale(${k})"/>`;
  return box(size, size, sprite('lilac-breathe', 0, 0, size, size, '0 -2 100 100', art));
}

/** The moon, `size` px across, with its light round it. */
export const moon = (size) =>
  box(size, size, el('lilac-moonglow', { inset: '0' }) + screen(moonDisc(size / 2, size / 2, size * 0.3)));

/** The moon coming up between hills with lilac bushes on them, filling a box of `w` x `h` px. Another `seed` makes other hills. */
export function moonrise(w, h, seed = 8) {
  const r = seeded(seed);
  const m = Math.min(w, h);
  const [mx, my, mr] = [w * 0.36, h * (h > w ? 0.5 : 0.46), m * 0.17];
  let art =
    `<circle cx="${fx(mx)}" cy="${fx(my)}" r="${fx(mr * 2.4)}" style="fill:url(#lilac-moonlight)"/>` +
    moonDisc(mx, my, mr);
  const used = new Set();
  // the hills, the further one first: [the line along its top, its colour, what its bushes
  // look like, and how tall they are]
  const hills = [
    [hillLine(r, w, h * 0.62, w / 4, m * 0.05), '#574e74', FAR_LOOKS, m * 0.2],
    [hillLine(r, w, h * 0.8, w / 4, m * 0.05), '#474064', NEAR_LOOKS, m * 0.32],
  ];
  // each hill: its ground, and its bushes
  hills.forEach(([{ pts, top }, colour, looks, s], i) => {
    const next = hills[i + 1]?.[0];
    const spots = lilacGroups(
      r,
      w,
      { top, s, rows: [s * 0.1], most: 2, apart: [0.4, 1.2] },
      // (one that's nearly all behind the next hill would only leave scraps along its top)
      (x, y, tall) => !next || next.top(x) > y - tall * 0.4
    );
    art += land(pts, w, h, colour) + lilacsOn(spots, looks, mx, used);
  });
  return box(
    w,
    h,
    screen(`<defs>${MOONLIGHT}${lilacBushes(r)}${lilacMarkers(used)}</defs>${art}`),
    'lilac-cut'
  );
}

/** A garden gazebo with its lamp lit, `size` px tall. */
export function gazebo(size) {
  const k = size / 118; // (the size of one of the drawing's units)
  const [x, y] = [size / 2, size * 0.95];
  return box(
    size,
    size,
    screen(
      `<defs>${LAMPLIGHT}</defs><ellipse cx="${fx(x + 5 * k)}" cy="${fx(y)}" rx="${fx(44 * k)}" ry="${fx(4 * k)}" style="fill:#2f2b45;fill-opacity:.45"/>` +
        put(GAZEBO, x, y, k)
    ) +
      el('lilac-gazebo-light', {
        left: `${fx(x - 44 * k)}px`,
        top: `${fx(y - 86 * k)}px`,
        width: `${fx(88 * k)}px`,
        height: `${fx(88 * k)}px`,
      })
  );
}

/** The lilacs' scent on the breeze, over a box of `w` x `h` px: a see-through ribbon that turns as it goes, carrying flowers and petals. */
export const scent = (w, h) =>
  box(w, h, breeze(seeded(5), { W: w, H: h, M: Math.min(w, h), wide: w > h * 1.15 }, h), 'lilac-cut');

/** Petals drifting down, over a box of `w` x `h` px. */
export function petals(w, h) {
  const r = seeded(5);
  const m = Math.min(w, h);
  const n = Math.round(9 + (5 * Math.max(w, h)) / m);
  let out = '';
  for (let i = 0; i < n; i++) {
    const s = m * between(r, 0.06, 0.12);
    const d = between(r, 7, 12);
    out += el(
      'lilac-flutter',
      {
        left: `${fx((w * (i + r())) / n)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        '--fall': `${fx(h + s * 2)}px`,
        '--dx': `${fx(m * between(r, -0.2, 0.3))}px`,
        '--r0': deg(between(r, -80, 0)),
        '--r1': deg(between(r, 120, 320)),
        '--d': `${fx(d)}s`,
        '--delay': `${fx(-((i * 0.618) % 1) * d)}s`,
      },
      petalOf(pick(r, LILAC))
    );
  }
  return box(w, h, out, 'lilac-cut');
}

/** Flowers carried across on the wind, over a box of `w` x `h` px. */
export function flowersOnTheWind(w, h) {
  const r = seeded(12);
  const m = Math.min(w, h);
  const n = Math.round(6 + (4 * Math.max(w, h)) / m);
  let out = '';
  for (let i = 0; i < n; i++) {
    const s = m * between(r, 0.14, 0.26);
    const d = between(r, 5, 8);
    let art = '';
    // three flowers, in a 30 x 30 square about (0, 0)
    for (const [x, y, z] of [
      [-6, -4, 11],
      [7, -6, 9],
      [1, 7, 12],
    ])
      art += `<path d="${floret(x, y, z, r() * 90)}" style="fill:${pick(r, LILAC)}"/><circle cx="${x}" cy="${y}" r="1" style="fill:#fff3cf"/>`;
    out += sprite('lilac-blow', -s, h * ((i + r()) / n) - s / 2, s, s, '-15 -15 30 30', art, {
      '--dx': `${fx(w + s * 2)}px`,
      '--dy': `${fx(h * between(r, -0.08, 0.2))}px`,
      '--spin': deg(between(r, 160, 480)),
      '--d': `${fx(d)}s`,
      '--delay': `${fx(-((i * 0.618) % 1) * d)}s`,
    });
  }
  return box(w, h, out, 'lilac-cut');
}

/** One petal, `size` px tall. */
export const petal = (size) =>
  box(
    size,
    size,
    `<div class="lilac-one" style="width:${fx(size)}px;height:${fx(size)}px">${petalOf(LILAC[2], LILAC[1])}</div>`
  );

// ---------------- how they're drawn ----------------

/**
 * Something (`svg`, `size` vmin across, `x` % from the left) drifting across
 * the screen: it travels from --y0 to --y1 (falling or rising) in `fall`
 * seconds ([least, most]) while it sways, `swayX` vmin each way in `sway`
 * seconds ([least, most]), and turns from one to the other of the two angles in
 * `turn` (degrees). `inner`: lilac-sway, or lilac-tumble for something that flips
 * over as it goes; `op`: its opacity. One element, two animations (see .lilac-fall
 * in lilac.css). --rs is where it rests when motion is reduced.
 */
function drifter(
  r,
  { x, size, y0 = '-12cqh', y1 = '112cqh', fall, sway, swayX, turn = [0, 0], inner = 'lilac-sway', op = 1 },
  svg
) {
  const r0 = turn[0];
  const r1 = turn[1];
  return el(
    `lilac-fall ${inner}`,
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

/** A number cut to 1 decimal, for the many points of small shapes: it keeps their paths short. */
const tenth = (n) => Math.round(n * 10) / 10;

// (from the shaded side of a cluster to the side in the light)
const LILAC = ['#9176d6', '#a98de8', '#c0a5f8', '#d3bfff', '#e8dcff'];

/** One lilac floret at (x, y), `s` across, turned `a` degrees: four round petals, as part of a path. */
function floret(x, y, s, a) {
  let d = '';
  for (let i = 0; i < 4; i++) {
    const t = a + i * 90;
    const [lx, ly] = go(x, y, t - 50, s * 0.62);
    const [tx, ty] = go(x, y, t, s * 0.56);
    const [rx, ry] = go(x, y, t + 50, s * 0.62);
    d += `M${fx(x)} ${fx(y)}Q${fx(lx)} ${fx(ly)} ${fx(tx)} ${fx(ty)}Q${fx(rx)} ${fx(ry)} ${fx(x)} ${fx(y)}Z`;
  }
  return d;
}

/**
 * A cluster of lilac hanging down from (0, 0), `L` long: a cone of small
 * four-petalled flowers, darker behind and paler in front. One path for each
 * shade, so a cluster of ninety flowers is a few shapes. dusk: how far into
 * the evening's shade it is (0 to 1). colours: its flowers, from the shade to
 * the light; deep: what shows between them.
 */
function lilacCluster(r, L, dusk = 0, colours = LILAC, deep = '#7a61b8') {
  const dim = (c) => mix(c, '#443a63', dusk); // (a colour, that far into the shade)
  // half the cone's width at `t` of the way down: full near the top, a point at the end
  const half = (t) => L * 0.25 * Math.sin(Math.PI * Math.min(1, t * 0.72 + 0.27)) ** 0.75;
  const shades = LILAC.map(() => '');
  let hearts = '';
  // rows of flowers from the top down, each row a little out of line with the last
  const rows = 13;
  for (let j = 0; j < rows; j++) {
    const t = j / (rows - 1);
    const w = half(t);
    const s = L * (0.155 - t * 0.055);
    const n = Math.max(1, Math.round((w * 2) / (s * 0.62)));
    for (let i = 0; i < n; i++) {
      const u = n === 1 ? 0 : (i / (n - 1)) * 2 - 1;
      const x = u * w + between(r, -0.2, 0.2) * s;
      const y = L * (0.05 + t * 0.92) - Math.abs(u) * L * 0.035 + between(r, -0.2, 0.2) * s;
      // light from the right: the left side is in the shade, the middle and right catch it
      const lit = u * 0.5 + between(r, -0.6, 0.75);
      const k = lit < -0.45 ? 0 : lit < 0.05 ? 1 : lit < 0.5 ? 2 : lit < 0.95 ? 3 : 4;
      shades[k] += floret(x, y, s * between(r, 0.9, 1.1), r() * 90);
      if (k > 1) hearts += `M${fx(x)} ${fx(y)}h.01`;
    }
  }
  let cone = `M0 0`;
  for (let k = 0; k <= 8; k++) cone += `L${fx(half(k / 8) * 0.86)} ${fx(L * (0.03 + (k / 8) * 0.9))}`;
  for (let k = 8; k >= 0; k--) cone += `L${fx(-half(k / 8) * 0.86)} ${fx(L * (0.03 + (k / 8) * 0.9))}`;
  return (
    `<path d="${cone}Z" style="fill:${dim(deep)}"/>` +
    colours.map((c, k) => `<path d="${shades[k]}" style="fill:${dim(c)}"/>`).join('') +
    `<path d="${hearts}" style="fill:none;stroke:${dim('#fff0c2')};stroke-width:${fx(Math.max(1, L * 0.017))};stroke-linecap:round"/>`
  );
}

/** A lilac leaf growing up from (0, 0), `L` long: heart-shaped, with a fold. */
const lilacLeaf = (L, light, dark) =>
  `<path d="M0 0C${fx(-L * 0.5)} ${fx(L * 0.02)} ${fx(-L * 0.46)} ${fx(-L * 0.55)} 0 ${fx(-L)}Z" style="fill:${light}"/><path d="M0 0C${fx(L * 0.5)} ${fx(L * 0.02)} ${fx(L * 0.46)} ${fx(-L * 0.55)} 0 ${fx(-L)}Z" style="fill:${dark}"/>` +
  `<path d="M0 0V${fx(-L * 0.9)}" style="stroke:#fff;stroke-opacity:.16;stroke-width:${fx(Math.max(0.6, L * 0.02))}"/>`;

const LILAC_LEAVES = [
  ['#5f7f78', '#4d6b68'],
  ['#6d8c80', '#58766f'],
];

// The light round Lilac's moon.
const MOONLIGHT = rad('lilac-moonlight', [
  [0, '#ffd9c8', 0.5],
  [0.42, '#f3c3c8', 0.24],
  [1, '#f3c3c8', 0],
]);

/** The moon itself: a disc about (x, y), R its radius, with a few faint marks. */
const moonDisc = (x, y, R) =>
  `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(R)}" style="fill:#f6ddd2"/><path d="${ring(x - R * 0.3, y - R * 0.28, R * 0.2)}Z${ring(x + R * 0.36, y - R * 0.05, R * 0.13)}Z${ring(x + R * 0.05, y - R * 0.62, R * 0.1)}Z${ring(x + R * 0.1, y + R * 0.42, R * 0.24)}Z" style="fill:#e9c6c0;fill-opacity:.7"/>`;

// The bushes far off have hundreds of florets and leaves each, so these are ready-made
// pieces of a path, to go after an "M" to where one is: a floret is two short lines
// crossed, whose thick round ends are its four petals; a leaf is heart-shaped, and grows
// from there. A few sizes of them, turned a few ways.
/** The floret `s` across from one line's end to the other's, turned `a` degrees. */
const crossed = (s, a) => {
  const [x, y] = go(0, 0, a, s).map(tenth);
  return `m${tenth(-x / 2)} ${tenth(-y / 2)}l${x} ${y}m${tenth((-x - y) / 2)} ${tenth((x - y) / 2)}l${y} ${-x}`;
};

/** The leaf `L` long that points in direction `a`. */
const heart = (L, a) => {
  /** A point `along` its length and `side` of it, both in shares of L. */
  const at = (side, along) => {
    const [x, y] = go(0, 0, a, along * L);
    return go(x, y, a + 90, side * L);
  };
  /** Where to go from `from` (a point): points one after another, each measured from there. */
  const to = (from, ...points) =>
    points.map(([x, y]) => `${tenth(x - from[0])} ${tenth(y - from[1])}`).join(' ');
  const tip = at(0, 1);
  return `c${to([0, 0], at(-0.56, -0.08), at(-0.44, 0.56), tip)}c${to(tip, at(0.44, 0.56), at(0.56, -0.08), [0, 0])}z`;
};

const FAR_TURNS = 18;

/** Those pieces for bushes with leaves about `L` long, in a smaller and a bigger size, and florets `s` across. */
const farPieces = (L, s) => ({
  leaves: [0.88, 1.12].map((k) =>
    Array.from({ length: FAR_TURNS }, (_, i) => heart(L * k, (i * 360) / FAR_TURNS))
  ),
  florets: [0, 18, 36, 54, 72].map((a) => crossed(s, a)),
});

/**
 * Where the florets are in a head of flowers standing up from (0, 0), about 27 tall and
 * lit from the left: [x, y, shade] each, from 0 (in the shade) to 3. rows: how many
 * rows of them.
 */
function lilacHead(r, rows) {
  const out = [];
  const big = 21 / rows; // (a floret's size)
  for (let j = 0; j < rows; j++) {
    const t = j / (rows - 1); // (how far up)
    const w = 6.6 * Math.sin(Math.PI * Math.min(1, t * 0.7 + 0.3)) ** 0.8;
    const n = Math.max(1, Math.round((w * 2) / (big * 1.05)) + (j < rows - 1 ? 1 : 0));
    for (let i = 0; i < n; i++) {
      const u = n === 1 ? 0 : (i / (n - 1)) * 2 - 1;
      const lit = -u * 0.62 + t * 0.3 + between(r, -0.62, 0.5);
      out.push([
        u * w + between(r, -0.18, 0.18) * big,
        -2.6 - t * 23 + Math.abs(u) * 1.7 + between(r, -0.2, 0.2) * big,
        lit < -0.5 ? 0 : lit < 0.02 ? 1 : lit < 0.52 ? 2 : 3,
      ]);
    }
  }
  return out;
}

/**
 * A lilac bush far off, standing on (0, 0) and about 100 tall, lit from the left: a
 * crown of leaves on a few stems, covered in heads of flowers. rx: half the crown's
 * width; ry: how far it reaches up from its middle; lean: how lopsided it is; heads:
 * how many it has; kinds: the florets of a few heads (lilacHead) to choose from, each
 * `big`; leaves: how many, 1 being plenty; pieces: what they're made of (farPieces);
 * deep: how many layers of flowers it may have.
 * Its colours are given where it's used: --wood, --g0 to --g3 for the leaves and --f0
 * to --f6 for the flowers, from the shade to the light.
 *
 * All the leaves, or florets, of one shade are a single path in each of its few
 * layers: a browser works out the look of every shape in every bush it draws, and
 * with a shape for each head's shades that took a slow phone half a second.
 */
function lilacBush(r, { rx, ry, lean, heads, kinds, big, leaves, pieces, deep }) {
  const cy = -44; // (the crown's middle)
  const phase = r() * 6;
  /** A place in the crown: in direction `a` from its middle, `k` of the way to its edge. */
  const at = (a, k) => {
    const t = (a * Math.PI) / 180;
    const [sx, sy] = [Math.sin(t), -Math.cos(t)];
    const edge = 1 / Math.hypot(sx / rx, sy / (sy < 0 ? ry : 31));
    return go(0, cy, a, edge * (1 + 0.05 * Math.sin(t * 5 + phase) + lean * Math.sin(t * 2 + 0.6)) * k);
  };
  /** How much light a place gets, 0 to 2: the left and the top get the most. more: added to it. */
  const light = (x, y, more = 0) => {
    const v = (-x / rx) * 0.75 + ((cy - y) / ry) * 0.75 + between(r, -0.4, 0.4) + more;
    return v < -0.15 ? 0 : v < 0.55 ? 1 : 2;
  };
  /** A leaf at (x, y) pointing in direction `a`, for a path. size: 0 or 1, or either. */
  const leaf = (x, y, a, size = r() < 0.5 ? 0 : 1) =>
    `M${tenth(x)} ${tenth(y)}${pieces.leaves[size][((Math.round((a * FAR_TURNS) / 360) % FAR_TURNS) + FAR_TURNS) % FAR_TURNS]}`;
  /** The shades of green (in `list`, from the darkest) as a path each. */
  const greens = (list) => list.map((d, i) => d && `<path d="${d}" style="fill:var(--g${i + 1})"/>`).join('');
  // its stems, fanning out from the ground: [where, which way, how long]
  let stems = '';
  for (const [x, a, L] of [
    [-3, -34, 46],
    [-1.5, -12, 50],
    [1, 9, 52],
    [2.5, 27, 48],
    [4, 44, 40],
  ]) {
    const [mx, my] = go(x * 1.5, 0, a * 0.35, L * 0.4);
    const [ex, ey] = go(mx, my, a, L * 0.6);
    stems += `M${x} 1Q${fx(mx)} ${fx(my)} ${fx(ex)} ${fx(ey)}`;
  }
  // the dark inside the crown (a full turn is 26 points: with two more, the line that's
  // drawn between them meets itself), leaves all round its edge, and more over the front
  // of it (each a sunflower seed's turn from the last, which spreads them evenly)
  const inside = Array.from({ length: 28 }, (_, i) => at((i * 360) / 26, 0.78));
  const crown = ['', '', ''];
  const n = Math.round(leaves * rx);
  for (let i = 0; i < n; i++) {
    const a = -156 + (312 * i) / (n - 1) + between(r, -3, 3);
    const [x, y] = at(a, between(r, 0.76, 0.92));
    crown[light(x, y, 0.05)] += leaf(x, y, a + between(r, -42, 42));
  }
  const m = Math.round(56 * leaves);
  for (let i = 0; i < m; i++) {
    const [x, y] = at(i * 137.5, Math.sqrt((i + 0.5) / m) * 0.86);
    crown[light(x, y, 0.05)] += leaf(x, y, 180 - (x / rx) * 55 + between(r, -65, 65));
  }
  // where its heads of flowers are: spread in the same way, but not over the bottom
  const spots = [];
  for (let i = 0; spots.length < heads && i < heads * 1.5; i++) {
    const [x, y] = at(i * 137.5 + 20, Math.sqrt((i + 0.5) / (heads * 1.42)) * 0.92);
    if (y < cy + 16) spots.push([x + between(r, -3, 3), y + between(r, -3, 3)]);
  }
  // from the top down, each in the first layer that's in front of all the heads it covers
  // (or in the last there may be)
  const layers = [];
  const placed = [];
  const feet = ['', '', '']; // (leaves over the feet of the lowest ones, in front of it all)
  /** Whether a head at (x, y) covers part of one higher up, at (hx, hy). */
  const covers = ([x, y], [hx, hy]) => Math.abs(hx - x) < 10 && y > hy && y - hy < 25;
  spots.sort((p, q) => p[1] - q[1]);
  for (const spot of spots) {
    const [x, y] = spot;
    const l = Math.min(deep - 1, Math.max(0, ...placed.map((q) => (covers(spot, q.spot) ? q.l + 1 : 0))));
    placed.push({ spot, l });
    if (!layers[l]) layers[l] = { behind: ['', '', ''], cones: '', florets: ['', '', '', '', '', ''] };
    const { behind, florets } = layers[l];
    const t = light(x, y, 0.1);
    const a = (x / rx) * 42 + between(r, -11, 11);
    const k = between(r, 0.8, 1.08);
    const [sin, cos] = [Math.sin((a * Math.PI) / 180) * k, Math.cos((a * Math.PI) / 180) * k];
    /** A point of the head, where it is on the bush. */
    const on = (px, py) => `${tenth(x + px * cos - py * sin)} ${tenth(y + px * sin + py * cos)}`;
    // leaves on both sides of it, the dark between its florets, and the florets
    const lowest = !spots.some((q) => covers(q, spot));
    // (low down they're in the shade; higher up, one that dark looks like a hole)
    const green = y > cy - 6 ? Math.max(0, t - 1) : Math.max(1, t);
    for (const side of [-1, 1]) {
      behind[Math.max(0, t - (r() < 0.45 ? 1 : 0))] += leaf(x, y - 1, a + side * between(r, 50, 95));
      if (lowest)
        feet[green] += leaf(
          x + side * between(r, 0.5, 4),
          y - between(r, 1, 4),
          180 + a * 0.4 - side * between(r, 15, 62),
          0
        );
    }
    layers[l].cones +=
      `M${on(-4, 0.5)}Q${on(-7, -3)} ${on(-5.8, -9)}Q${on(-4, -19)} ${on(0, -24)}Q${on(4, -19)} ${on(5.8, -9)}Q${on(7, -3)} ${on(4, 0.5)}Z`;
    for (const [px, py, shade] of pick(r, kinds))
      florets[t + shade] += `M${on(px, py)}${pick(r, pieces.florets)}`;
  }
  /** One layer: the leaves behind its heads of flowers, and the heads. */
  const drawn = ({ behind, cones, florets }) =>
    `${greens(behind)}<path d="${cones}" style="fill:var(--f0)"/>` +
    `<g style="fill:none;stroke-width:${tenth(big * 0.72)};stroke-linecap:round">${florets.map((d, i) => d && `<path d="${d}" style="stroke:var(--f${i + 1})"/>`).join('')}</g>`;
  return (
    `<path d="${stems}" style="fill:none;stroke:var(--wood);stroke-width:3"/>` +
    `<path d="${lumps(inside)}Z" style="fill:var(--g0)"/>${greens(crown)}${layers.map(drawn).join('')}${greens(feet)}`
  );
}

/**
 * The bushes far off, for <defs>, each drawn once: three for the nearest hill (lilac-near0 to
 * 2), two with less detail for the one behind it (lilac-far0 and 1), and two with less again
 * for the ones behind that (lilac-tiny0 and 1).
 */
function lilacBushes(r) {
  /** What the bushes of one size share. rows: how many rows of florets a head has. */
  const detail = (heads, rows, leaves, deep) => ({
    heads,
    leaves,
    deep,
    big: 21 / rows,
    kinds: [1, 2, 3].map(() => lilacHead(r, rows)),
    pieces: farPieces(10.5 / Math.sqrt(leaves), (21 / rows) * 1.12),
  });
  const near = detail(17, 6, 0.9, 3);
  const far = detail(12, 5, 0.45, 2);
  const tiny = detail(9, 4, 0.32, 2);
  const round = { rx: 55, ry: 40, lean: 0 };
  const tall = { rx: 47, ry: 48, lean: 0.05 };
  const wide = { rx: 62, ry: 35, lean: -0.05 };
  return Object.entries({
    'lilac-near0': { ...round, ...near },
    'lilac-near1': { ...tall, ...near },
    'lilac-near2': { ...wide, ...near },
    'lilac-far0': { ...round, ...far },
    'lilac-far1': { ...tall, ...far },
    'lilac-tiny0': { ...round, ...tiny },
    'lilac-tiny1': { ...tall, ...tiny },
  })
    .map(([id, looks]) => `<g id="${id}">${lilacBush(r, looks)}</g>`)
    .join('');
}

// The bushes' colours on the nearest hill, on the one behind it, and further off, paler in
// the dusk each time: the wood, the leaves, the flowers, and those of a pinker kind of
// lilac, each from the shade to the light.
const NEAR_LILACS = {
  wood: '#2f2740',
  leaves: ['#2b3448', '#354259', '#43556b', '#58707f'],
  violet: ['#4a3f78', '#584b8c', '#6a5ba2', '#7d6db8', '#9281ca', '#a998da', '#c3b3e6'],
  pink: ['#513b73', '#624886', '#77599c', '#8d6cb1', '#a281c3', '#b799d3', '#cdb5e0'],
};

const FAR_LILACS = {
  wood: '#453b5e',
  leaves: ['#424a68', '#4a5472', '#56627e', '#66738c'],
  violet: ['#5d528a', '#675b95', '#7366a2', '#8174b0', '#9084bc', '#a295c8', '#b8a8d2'],
  pink: ['#634f87', '#705a92', '#7f67a0', '#8f76ad', '#9f87b9', '#af9ac5', '#c2aed0'],
};

const TINY_LILACS = {
  wood: '#564a6e',
  leaves: ['#535675', '#595d7d', '#626886', '#6f7591'],
  violet: ['#685c8f', '#6f6297', '#796ba1', '#8375ac', '#8f82b5', '#9c8fbe', '#ad9dc6'],
  pink: ['#6c598d', '#766295', '#826ca0', '#8e77aa', '#9a84b3', '#a692bc', '#b5a2c4'],
};

// What the bushes on a hill can look like: [the bush (lilacBushes), its colours, the kind
// of flowers, and the ids of its markers (lilacsOn), lit from the left and from the right].
const NEAR_LOOKS = [
  ['lilac-near0', NEAR_LILACS, 'violet', ['lilac-nearlit0', 'lilac-nearlit1']],
  ['lilac-near2', NEAR_LILACS, 'pink', ['lilac-nearlit2', 'lilac-nearlit3']],
  ['lilac-near1', NEAR_LILACS, 'violet', ['lilac-nearlit4', 'lilac-nearlit5']],
  ['lilac-near2', NEAR_LILACS, 'violet', ['lilac-nearlit6', 'lilac-nearlit7']],
  ['lilac-near0', NEAR_LILACS, 'violet', ['lilac-nearlit0', 'lilac-nearlit1']],
];

const FAR_LOOKS = [
  ['lilac-far0', FAR_LILACS, 'violet', ['lilac-farlit0', 'lilac-farlit1']],
  ['lilac-far1', FAR_LILACS, 'violet', ['lilac-farlit2', 'lilac-farlit3']],
  ['lilac-far0', FAR_LILACS, 'pink', ['lilac-farlit4', 'lilac-farlit5']],
];

const TINY_LOOKS = [
  ['lilac-tiny0', TINY_LILACS, 'violet', ['lilac-tinylit0', 'lilac-tinylit1']],
  ['lilac-tiny1', TINY_LILACS, 'violet', ['lilac-tinylit2', 'lilac-tinylit3']],
  ['lilac-tiny0', TINY_LILACS, 'pink', ['lilac-tinylit4', 'lilac-tinylit5']],
];

/**
 * The bushes on a hill, with their shadows on the ground. spots: [x, y, how tall] each,
 * from the furthest to the nearest; looks: what they can look like (above), which they take
 * in turns, so that no two of a kind stand side by side. The moon, at mx, lights them from
 * its side. The ids of the markers they need are added to `used`, for lilacMarkers.
 *
 * Each is a line that goes nowhere, with the bush as the marker at its start. With a copy
 * (<use>) for every bush, the browser works out the look of every shape in every copy, which
 * is a lot for a whole valley of them; with markers it does that once for each look.
 */
function lilacsOn(spots, looks, mx, used) {
  let shadows = '';
  let bushes = '';
  // each bush: its shadow, and the line that shows it
  spots.forEach(([x, y, s], n) => {
    const left = x < mx; // (of the moon: so its light comes from the right)
    const id = looks[n % looks.length][3][left ? 1 : 0];
    used.add(id);
    shadows += oval(x + (left ? -0.12 : 0.12) * s, y + s * 0.01, s * 0.52, s * 0.06);
    // (a marker's size goes by its line's width)
    bushes += `<path d="M${fx(x)} ${fx(y)}h0" style="stroke-width:${(s / 100).toFixed(3)};marker-start:url(#${id})"/>`;
  });
  return `<path d="${shadows}" style="fill:#2a2540;fill-opacity:.42"/>${bushes}`;
}

/** The bushes as markers, for <defs>: the ones whose ids are in `used` (lilacsOn), in their colours. */
function lilacMarkers(used) {
  /** A list of colours as variables: --g0, --g1 and so on. */
  const vars = (name, list) => list.map((c, i) => `;--${name}${i}:${c}`).join('');
  const made = new Map(); // (id -> marker: a look can be in a list more than once)
  for (const [bush, colours, flowers, ids] of [...NEAR_LOOKS, ...FAR_LOOKS, ...TINY_LOOKS])
    // each look twice: lit from the left, and from the right (the same bush, the other way round)
    ids.forEach((id, side) => {
      if (used.has(id))
        made.set(
          id,
          `<marker id="${id}" markerWidth="1" markerHeight="1" style="overflow:visible;--wood:${colours.wood}${vars('g', colours.leaves)}${vars('f', colours[flowers])}"><use href="#${bush}"${side ? ' transform="scale(-1 1)"' : ''}/></marker>`
        );
    });
  return [...made.values()].join('');
}

/**
 * Where the bushes on a hill stand, for lilacsOn: in groups, with open grass between them.
 * top(x): how high the hill is there; s: how tall a bush is; rows: how far down the hill
 * the rows of groups are; most: how many there may be in a group; apart: how far it is to
 * the next group (in parts of s: at least, and at most); free(x, y, s): whether there's room
 * there for one that tall.
 */
function lilacGroups(r, W, { top, s, rows, most, apart }, free) {
  const spots = [];
  for (const down of rows) {
    let x = s * between(r, -1.5, 0.5);
    while (x < W + s * 0.6) {
      // (those in a group are close enough to touch)
      for (let n = 1 + Math.floor(r() * most); n > 0; n--) {
        const tall = s * between(r, 0.76, 1.2);
        const y = top(x) + down * between(r, 0.8, 1.2) + tall * 0.28;
        if (free(x, y, tall)) spots.push([x, y, tall]);
        x += s * between(r, 0.72, 1.15);
      }
      x += s * between(r, ...apart);
    }
  }
  return spots.sort((p, q) => p[1] - q[1]);
}

/**
 * The line along the top of a hill right across the screen: { pts, for `land`: points about
 * `apart` px apart, up to `rough` px above or below y; top(x): how high the hill is there,
 * on the same curve through the points as `lumps` draws; high, low: the highest of them, and
 * the lowest }.
 */
function hillLine(r, W, y, apart, rough) {
  const n = Math.round(W / apart) + 2;
  const pts = Array.from({ length: n + 1 }, (_, i) => [(W * i) / n, y + between(r, -rough, rough)]);
  /** The height of point `i` (past either end: of the last one there). */
  const point = (i) => pts[Math.min(n, Math.max(0, i))][1];
  /** How high the hill is at x. */
  const top = (x) => {
    const i = Math.floor((x / W) * n + 0.5);
    const t = (x / W) * n + 0.5 - i;
    return (point(i - 1) * (1 - t) ** 2 + point(i) * (1 + 2 * t - 2 * t * t) + point(i + 1) * t * t) / 2;
  };
  const heights = pts.map((p) => p[1]);
  return { pts, top, high: Math.min(...heights), low: Math.max(...heights) };
}

/**
 * The part of a path that goes up over one hill: from x0, w0 wide, where it comes out from
 * behind what's in front of it (foot(x): how far down that is), to where it goes over the top
 * (as hillLine's) at x1, w1 wide, swinging `aside` px on the way. Returns
 * { art: its shape, as a path's d; under(x, y, s): whether a bush at (x, y), s tall, would
 * stand on it }.
 */
function pathOver([x0, foot, w0], [x1, w1], top, aside) {
  const [y0, y1] = [foot(x0), top(x1)];
  /** Its middle and how wide it is, `t` of the way up (more of the way when it's further off). */
  const at = (t) => {
    const up = t ** 0.8;
    return [
      x0 + (x1 - x0) * t + Math.sin(t * Math.PI * 1.7) * aside * (1 - t / 2),
      y0 + (y1 - y0) * up,
      w0 + (w1 - w0) * up ** 0.8,
    ];
  };
  // its two sides, and across the top along the hill's edge (which no part of it goes over)
  const left = [];
  const right = [];
  for (let i = 0; i <= 20; i++) {
    const [x, y, w] = at(i / 20);
    for (const [side, edge] of [
      [left, x - w / 2],
      [right, x + w / 2],
    ])
      side.push([edge, i ? Math.max(Math.min(y, foot(edge)), top(edge)) : foot(edge)]);
  }
  right.reverse();
  const over = [0, 1, 2, 3, 4].map((i) => x1 + w1 * (i / 4 - 0.5));
  /** A line through `pts`, going on from where the outline has got to. */
  const goOn = (pts) => lumps(pts).replace('M', 'L');
  return {
    art: `${lumps(left)}${goOn(over.map((x) => [x, top(x)]))}${goOn(right)}Z`,
    /** Whether a bush at (x, y), `s` tall, would stand on it. */
    under(x, y, s) {
      const t = Math.max(0, (y0 - y) / (y0 - y1)) ** 1.25;
      if (t > 1.1) return false;
      const [px, , w] = at(Math.min(1, t));
      return Math.abs(px - x) < w * 0.6 + s * 0.45;
    },
  };
}

/**
 * The gazebo in the valley, on (0, 0), 106 tall to the tip of its roof and 82 wide: lit by the
 * moon from the left, and by a lamp inside.
 */
const GAZEBO_SIZE = 0.2;

const GAZEBO = (() => {
  /** Its posts at each x, `w` wide. */
  const posts = (list, w) => list.map((x) => `M${x - w / 2} -9V-58h${w}V-9Z`).join('');
  /** The crossed bars under a rail, from x = a to b. */
  const bars = (a, b) => {
    let d = `M${a} -25H${b}M${a} -13.5H${b}`;
    for (let i = 0; i < 4; i++) {
      const x = a + (i * (b - a)) / 4;
      d += `M${x} -25l${(b - a) / 4} 11.5M${x} -13.5l${(b - a) / 4} -11.5`;
    }
    return d;
  };
  /** The curved piece between a post, at x, and the roof. w: how far it reaches (less than 0: to the left). */
  const brace = (x, w) => `M${x} -46Q${x + w * 0.12} -55 ${x + w} -57H${x}Z`;
  return (
    // the lamp's light round it
    '<circle cy="-40" r="62" style="fill:url(#lilac-lamplight)"/>' +
    // the steps
    '<path d="M-37 0L-35-4.5H35L37 0Z" style="fill:#8b7ca6"/><path d="M-34-4.5L-32.5-9H32.5L34-4.5Z" style="fill:#a797c0"/>' +
    '<path d="M-13 0V-9H13V0Z" style="fill:#b9a9cf"/><path d="M-13-4.5H13" style="stroke:#8b7ca6"/>' +
    // the far side of it, in the lamp's light
    '<path d="M-31-9V-58H31V-9Z" style="fill:#ffcf96;fill-opacity:.26"/>' +
    `<path d="${posts([-17, 0, 17], 2)}M-31-24.6H31V-23.4H-31ZM-31-14.6H31V-13.4H-31Z" style="fill:#8a7a9c"/>` +
    // the lamp
    '<path d="M0-58V-51" style="stroke:#5a4c74"/><circle cy="-46" r="17" style="fill:url(#lilac-lamplight)"/><path d="M-3-51H3L4-43Q0-40-4-43Z" style="fill:#fff0cc"/>' +
    // the near side
    `<path d="${bars(-31, -12)}${bars(12, 31)}" style="stroke:#d9cce6;stroke-width:1.1"/>` +
    `<path d="${posts([-31, -12, 12, 31], 3)}${brace(-29.5, 7)}${brace(-13.5, -7)}${brace(-10.5, 9)}${brace(10.5, -9)}${brace(13.5, 7)}${brace(29.5, -7)}" style="fill:#e4d8ee"/>` +
    // the roof, in three sides, and the ball on top
    '<path d="M-40-57Q-22-64-11-80Q-5.5-88 0-95Q5.5-88 11-80Q22-64 40-57Z" style="fill:#7a6b99"/>' +
    '<path d="M-40-57Q-22-64-11-80Q-5.5-88 0-95Q-4-84-8-74Q-11-65-14-57Z" style="fill:#b3a2cf"/>' +
    '<path d="M0-95Q-4-84-8-74Q-11-65-14-57H14Q11-65 8-74Q4-84 0-95Z" style="fill:#9686b5"/>' +
    '<path d="M-41-58.5H41V-55.5H-41Z" style="fill:#cbbddc"/>' +
    '<path d="M0-106V-97" style="stroke:#e4d8ee;stroke-width:1.2;stroke-linecap:round"/><circle cy="-97" r="2.4" style="fill:#e4d8ee"/>'
  );
})();

// The light round the gazebo.
const LAMPLIGHT = rad('lilac-lamplight', [
  [0, '#ffd59a', 0.5],
  [0.45, '#ffc58e', 0.2],
  [1, '#ffc58e', 0],
]);

// The evening's haze over the hills further off: more of it lower down.
const HAZE = lin('lilac-haze', [
  [0, '#8f7c9f', 0],
  [0.4, '#93809f', 0.72],
  [1, '#a28fb0', 1],
]);

// The valley's hills, from the furthest, with sizes in parts of M:
// - y: how far down the screen its top is, on a wide one and on a tall one (parts of H)
// - step, rough: how far apart the points along its top are, and how far they go up or down
// - haze: how much of the evening's haze lies over it
// - looks, s: what its bushes look like, and how tall they are
// - rows: how far down the hill the rows of them are
// - most, apart: as for lilacGroups
// - seed: random numbers of its own, so that it keeps its shape whatever is done to the
//   others (chosen for where the bushes come)
const HILLS = [
  {
    y: [0.555, 0.6],
    step: 0.3,
    rough: 0.03,
    colour: '#77688f',
    haze: 0.46,
    seed: 31,
    looks: TINY_LOOKS,
    s: 0.038,
    rows: [0, 0.032, 0.062],
    most: 5,
    apart: [1, 3.4],
  },
  {
    y: [0.625, 0.655],
    step: 0.26,
    rough: 0.035,
    colour: '#685c84',
    haze: 0.3,
    seed: 32,
    looks: TINY_LOOKS,
    s: 0.06,
    rows: [0.016, 0.066],
    most: 5,
    apart: [1.2, 4],
  },
  {
    y: [0.72, 0.735],
    step: 0.2,
    rough: 0.04,
    colour: '#5a5077',
    haze: 0.24,
    seed: 33,
    looks: FAR_LOOKS,
    s: 0.088,
    rows: [0.02, 0.085],
    most: 3,
    apart: [2, 5],
  },
  {
    y: [0.85, 0.845],
    step: 0.13,
    rough: 0.045,
    colour: '#474064',
    haze: 0,
    seed: 15,
    looks: NEAR_LOOKS,
    s: 0.14,
    rows: [0.03, 0.12],
    most: 2,
    apart: [2.2, 6],
  },
];

/**
 * The valley: hills with groups of lilacs on them, the moon coming up behind, and a path
 * winding up to a gazebo with its lamp lit. Returns { behind, before: its two pictures (the
 * moon and the furthest hill, and the rest), for what's between them; hidden: how far down
 * the screen anything between them is out of sight (px); lamp: where the lamp is, [x, y] }.
 */
function lilacValley({ W, H, M, wide }) {
  const tall = wide ? 0 : 1;
  // (with each one's random numbers, and the line along its top)
  const hills = HILLS.map((hill) => {
    const r = seeded(hill.seed);
    return { ...hill, r, ...hillLine(r, W, H * hill.y[tall], M * hill.step, M * hill.rough) };
  });
  const [gx, gs] = [W * (wide ? 0.665 : 0.745), M * GAZEBO_SIZE];
  const gy = hills[1].top(gx) + M * 0.014;
  // the path to the gazebo from the bottom of the screen: over each hill, [x at its foot and
  // at the top (parts of W), how wide it is at each, how far it swings aside (parts of M)]
  const way = wide
    ? [
        [0.44, 0.5, 0.2, 0.09, 0.05],
        [0.5, 0.6, 0.092, 0.056, -0.055],
        [0.6, gx / W, 0.056, 0.042, 0.03],
      ]
    : [
        [0.44, 0.56, 0.2, 0.095, 0.06],
        [0.55, 0.69, 0.098, 0.058, -0.06],
        [0.685, gx / W, 0.058, 0.042, 0.03],
      ];
  // (each piece starts right behind the edge of the hill in front of it, where the piece on that one ends)
  way.forEach(([x0, x1, w0, w1, aside], i) => {
    const hill = hills[3 - i];
    const next = hills[4 - i];
    const foot = next ? (x) => next.top(x) + M * 0.006 : () => H + 4;
    hill.path = pathOver([W * x0, foot, M * w0], [W * x1, M * w1], hill.top, M * aside);
  });
  const [mx, my, mr] = [W * (wide ? 0.36 : 0.33), H * HILLS[0].y[tall] - M * 0.045, M * 0.082];
  const used = new Set();
  // each hill: its ground, the path over it, the gazebo on the second one, its bushes, and
  // the haze over it all
  const [furthest, ...rest] = hills.map((hill, i) => {
    const { path } = hill;
    const [before, next] = [hills[i - 1], hills[i + 1]];
    /**
     * Whether there's room for a bush at (x, y), `s` tall: where it's seen (one that's nearly
     * all behind the next hill would only leave scraps along its top), and not on the path, in
     * front of the path on the hill behind, or in front of the gazebo.
     */
    const free = (x, y, s) =>
      (!next || next.top(x) > y - s * 0.4) &&
      !path?.under(x, y, s) &&
      ![0.3, 0.6, 0.9].some((up) => before?.path?.under(x, y - s * up, s * 0.85)) &&
      !(i === 1 && y > gy && Math.abs(x - gx) < gs * 0.4 + s * 0.5);
    const spots = lilacGroups(
      hill.r,
      W,
      { ...hill, s: M * hill.s, rows: hill.rows.map((down) => M * down) },
      free
    );
    const foot = next ? next.low : H; // (what's further down is behind the next hill)
    const high = hill.high - M * (i ? 0.03 : 0.07); // (the haze starts above the bushes on top)
    return (
      land(hill.pts, W, foot, hill.colour) +
      (path ? `<path d="${path.art}" style="fill:#a08ea2;fill-opacity:${next ? 0.5 : 0.34}"/>` : '') +
      (i === 1 ? put(GAZEBO, gx, gy, gs / 100) : '') +
      lilacsOn(spots, hill.looks, mx, used) +
      (hill.haze
        ? `<rect y="${fx(high)}" width="${fx(W)}" height="${fx(foot - high + 4)}" style="fill:url(#lilac-haze);fill-opacity:${hill.haze}"/>`
        : '')
    );
  });
  const glow = mr * 2.6;
  const hidden = hills[1].low + 4;
  return {
    behind: strip(
      W,
      H,
      `<defs>${MOONLIGHT}${LAMPLIGHT}${HAZE}${lilacBushes(seeded(92))}${lilacMarkers(used)}</defs>` +
        `<circle cx="${fx(mx)}" cy="${fx(my)}" r="${fx(glow)}" style="fill:url(#lilac-moonlight)"/>${moonDisc(mx, my, mr)}${furthest}`,
      my - glow,
      hidden
    ),
    before: strip(W, H, rest.join(''), Math.min(gy - gs * 1.1, hills[1].high - M * 0.08)),
    hidden,
    lamp: [gx, gy - gs * 0.42],
  };
}

// The breeze: it carries the lilacs' scent up out of the valley, as a thin ribbon that
// twists on its way, with flowers and petals riding on it. How far along its way it is at
// the start, at its two bends and at the end (the same times as in lilac-bends, in the css):
const BENDS = [0, 0.36, 0.62, 1];

/**
 * Where the breeze is, as at(t): [x, y] when it's `t` of the way (0 to 1). It goes along one
 * way at a steady pace, and from side to side the other way, easing into each bend and out
 * of it: up a tall screen in an S, and across a wide one in waves.
 */
function breezeWay({ W, H, wide }) {
  const [from, to, sides] = wide
    ? [-0.03, 1.04, [0.7, 0.31, 0.385, 0.17]]
    : [0.74, 0.17, [0.3, 0.88, 0.2, 1.08]];
  // (i: which part of the way `t` is in, from one bend to the next; u: how far along that)
  return (t) => {
    const i = t < BENDS[1] ? 0 : t < BENDS[2] ? 1 : 2;
    const u = (t - BENDS[i]) / (BENDS[i + 1] - BENDS[i]);
    const along = from + (to - from) * t;
    const side = sides[i] + ((sides[i + 1] - sides[i]) * (1 - Math.cos(Math.PI * u))) / 2;
    return wide ? [along * W, side * H] : [side * W, along * H];
  };
}

/**
 * A see-through ribbon along a way (at(t), t from 0 to 1), up to `half` px above and below
 * it: a thin sheet between two edges, which cross over wherever it's turned side-on, and a
 * line along the inside. turns: how many half turns there are in it; phase: how far into one
 * it starts (radians); paint: the id of its gradient.
 */
function ribbonOf(at, half, turns, phase, paint) {
  const N = 44;
  /** A line along it, `side` of the way from its middle to one edge (1) or the other (-1). */
  const line = (side) =>
    // (w: how far the edge is from the middle there: nothing at both ends, and where it's side-on)
    Array.from({ length: N + 1 }, (_, i) => {
      const [x, y] = at(i / N);
      const w = half * Math.sin((Math.PI * i) / N) ** 0.6 * Math.cos((Math.PI * turns * i) / N + phase);
      return [tenth(x), tenth(y + w * side)];
    });
  const [one, other] = [lumps(line(1)), lumps(line(-1))];
  return (
    `<path d="${one}${lumps(line(-1).reverse()).replace('M', 'L')}Z" style="fill:url(#${paint});fill-opacity:.36"/>` +
    `<path d="${lumps(line(0.2))}" style="stroke:url(#${paint});stroke-opacity:.35"/>` +
    `<path d="${one}${other}" style="stroke:url(#${paint});stroke-opacity:.85;stroke-width:1.8;stroke-linecap:round"/>`
  );
}

/** A single flower of lilac about (0, 0), 22 across, turned `a` degrees: its petals and its heart. */
const looseFlower = (colour, a) =>
  `<path d="${floret(0, 0, 20, a)}" style="fill:${colour}"/><circle r="1.9" style="fill:#fff3cf"/>`;

/** A single petal about (0, 0), 14 long. */
const loosePetal = (colour) => `<path d="M0 7Q-8.5 0 0-7Q8.5 0 0 7Z" style="fill:${colour}"/>`;

/**
 * The breeze over the valley, for between its two pictures; hidden: how far down the screen
 * (px) it's all behind the nearer hills. The ribbon is drawn three times, a third of a turn
 * on from each other, and each fades into the next: so it seems to turn as it goes.
 */
function breeze(r, { W, H, M, wide }, hidden) {
  const at = breezeWay({ W, H, wide });
  const [x0, y0] = at(0);
  const [x1, y1] = at(1);
  const top = Math.floor(H * 0.12); // (all of the ribbon is below this)
  const tall = Math.ceil(hidden) - top;
  let h = '';
  for (let i = 0; i < 3; i++) {
    const art = ribbonOf(at, M * 0.066, wide ? 3.4 : 3.7, 0.5 + (i * Math.PI) / 3, 'lilac-scent');
    const paint = i ? '' : `<defs>${lin('lilac-scent', BREEZE, wide ? [0, 0, 1, 0] : [0, 1, 0, 0])}</defs>`;
    h += sprite('lilac-scent', 0, top, W, tall, `0 ${top} ${fx(W)} ${tall}`, paint + art, {
      '--rest': i ? 0 : 1,
      '--delay': `${-i * 4}s`,
    });
  }
  // what rides on it. Along its way it goes from (x0, y0) by --ax and --ay at a steady pace,
  // and by --x1, --y1 and so on at each bend and the end from side to side.
  const count = wide ? 11 : 9;
  for (let i = 0; i < count; i++) {
    const s = M * between(r, 0.034, 0.056);
    const start = (i + between(r, 0.1, 0.9)) / count; // (where on its way it is to begin with)
    const [ox, oy] = [M * between(r, -0.03, 0.03), M * between(r, -0.045, 0.045)];
    const d = between(r, 30, 36);
    const [rx, ry] = at(start);
    const colour = pick(r, LILAC.slice(1));
    h += sprite(
      'lilac-ride',
      x0 + ox - s / 2,
      y0 + oy - s / 2,
      s,
      s,
      '-13 -13 26 26',
      i % 5 < 3 ? looseFlower(colour, r() * 90) : loosePetal(colour),
      {
        '--spin': deg(between(r, 180, 420) * (r() < 0.5 ? -1 : 1)),
        '--d': `${fx(d)}s`,
        '--delay': `${fx(-start * d)}s`,
        '--rx': `${fx(rx - x0)}px`,
        '--ry': `${fx(ry - y0)}px`,
      }
    );
  }
  const way = wide
    ? { '--ax': `${fx(x1 - x0)}px`, '--ay': '0px' }
    : { '--ax': '0px', '--ay': `${fx(y1 - y0)}px` };
  // (from side to side, by each bend and by the end)
  BENDS.slice(1).forEach((t, i) => {
    const [x, y] = at(t);
    way[`--x${i + 1}`] = wide ? '0px' : `${fx(x - x0)}px`;
    way[`--y${i + 1}`] = wide ? `${fx(y - y0)}px` : '0px';
  });
  return el('lilac-breeze', { ...way, '--waft': `${fx(M * 0.007)}px` }, h);
}

// The ribbon's colours along its way: hardly there at the start and the end.
const BREEZE = [
  [0, '#e9cdf6', 0.1],
  [0.2, '#e9cdf6', 0.55],
  [0.75, '#cdb8ff', 0.6],
  [1, '#cdb8ff', 0.1],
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
 * A <div> of a scene, as HTML (lilac.css places it absolutely). `cls`: its classes;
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
const screen = (inner, cls = 'lilac-full') => `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;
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
    `lilac-cluster ${cls}`,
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
 * A picture that rocks about its foot (lilac-vsway): `inner` is drawn about (0, 0),
 * the foot, which goes at (x, y); `box` is how far the drawing reaches from
 * there: [left, up, right, down] in px. `turn`: how many degrees it rocks.
 * `secs`: how long one swing takes; `delay`: how many seconds into it this one
 * is.
 */
function rocker(x, y, box, inner, { turn = 1.2, secs = 7, delay = 0 } = {}) {
  const [l, u, rt, d] = box;
  const w = l + rt;
  const h = u + d;
  return sprite('lilac-vsway', x - l, y - u, w, h, `${fx(-l)} ${fx(-u)} ${fx(w)} ${fx(h)}`, inner, {
    'transform-origin': `${fx(l)}px ${fx(u)}px`,
    '--turn': deg(turn),
    '--d': `${fx(secs)}s`,
    '--delay': `${fx(-delay)}s`,
  });
}

/** Something hanging from (0, 0) and swaying from there, at the top of a box `size` px across. */
const hung = (size, inner) =>
  sprite('lilac-swing', 0, 0, size, size, '-49 -3 98 98', inner, {
    'transform-origin': '50% 3%',
    '--turn': '3deg',
  });

/** A drawing set down at (x, y), turned `a` degrees. */
const turned = (inner, x, y, a) =>
  `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(a)})">${inner}</g>`;

/** A petal, as an SVG of its own. */
const petalOf = (colour, fold = '') =>
  `<svg viewBox="-7 -14 14 15"><path d="M0 0Q-9-7 0-13Q9-7 0 0Z" style="fill:${colour}"/>${fold && `<path d="M0 -.6Q9-7 0-13Q2.6-7 0 -.6Z" style="fill:${fold}"/>`}</svg>`;

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="lilac ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#4a4467, #675b84 65%, #7d6884)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'lilac', name: { en: 'Lilac', es: 'Lila' }, draw: (s) => lilac(s) },
  { id: 'flower', name: { en: 'Lilac flower', es: 'Flor de lila' }, draw: (s) => flower(s) },
  {
    id: 'moonrise',
    name: { en: 'Moonrise', es: 'Salida de la luna' },
    fills: true,
    wide: true,
    draw: (w, h) => moonrise(w, h),
  },
  { id: 'gazebo', name: { en: 'Gazebo', es: 'Cenador' }, draw: (s) => gazebo(s) },
  { id: 'branch', name: { en: 'Lilac branch', es: 'Rama de lilas' }, draw: (s) => branch(s) },
  { id: 'moon', name: { en: 'Moon', es: 'Luna' }, draw: (s) => moon(s) },
  {
    id: 'breeze',
    name: { en: 'Scent on the breeze', es: 'Aroma en la brisa' },
    fills: true,
    wide: true,
    draw: (w, h) => scent(w, h),
  },
  {
    id: 'petals',
    name: { en: 'Falling petals', es: 'Pétalos cayendo' },
    fills: true,
    draw: (w, h) => petals(w, h),
  },
  { id: 'pink-lilac', name: { en: 'Pink lilac', es: 'Lila rosa' }, draw: (s) => pinkLilac(s) },
  { id: 'bush', name: { en: 'Lilac bush', es: 'Arbusto de lilas' }, draw: (s) => bush(s) },
  {
    id: 'wind',
    name: { en: 'Flowers on the wind', es: 'Flores al viento' },
    fills: true,
    wide: true,
    draw: (w, h) => flowersOnTheWind(w, h),
  },
  { id: 'leaf', name: { en: 'Lilac leaf', es: 'Hoja de lila' }, draw: (s) => leaf(s) },
  { id: 'white-lilac', name: { en: 'White lilac', es: 'Lila blanca' }, draw: (s) => whiteLilac(s) },
  { id: 'pale-flower', name: { en: 'Pale flower', es: 'Flor pálida' }, draw: (s) => flower(s, 4) },
  { id: 'petal', name: { en: 'Petal', es: 'Pétalo' }, draw: (s) => petal(s) },
];
