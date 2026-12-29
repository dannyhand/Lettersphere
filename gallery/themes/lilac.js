/*! Lilac, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// Branches of lilac in flower hanging into a dusky sky and standing at the
// bottom, the moon coming up between far-off hills, and petals drifting down.
// It's all SVG, moved by CSS.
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
// leaf, bush, moon, moonrise, petals, flowersOnTheWind, petal.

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
 * Lilac: branches of lilac in flower hanging into the top of a dusky sky and
 * standing at the bottom, the moon coming up between far-off hills, and petals
 * drifting down.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  let h = el('lilac-glow', {
    background:
      'radial-gradient(ellipse 90% 26% at 50% 74%, rgba(255, 196, 150, 0.2), transparent), linear-gradient(#3b3555, #4a4467 34%, #675b84 66%, #5a5077 80%, #3e3858)',
  });
  // the moon coming up behind two rows of hills, with lilac bushes far off on them
  const [mx, my, mr] = [W * (wide ? 0.4 : 0.37), H * 0.745, M * 0.08];
  let far =
    `<circle cx="${fx(mx)}" cy="${fx(my)}" r="${fx(mr * 2.4)}" style="fill:url(#lilac-moonlight)"/>` +
    moonDisc(mx, my, mr);
  // the hills, the further one first: [how far down, its colour, its bushes' colours,
  // which of them (lilacBushes), their size, how far apart they are, how far down the
  // hill they go]
  const hills = [
    [0.79, '#574e74', FAR_LILACS, ['lilac-far0', 'lilac-far1'], 0.085, 0.13, 0.07],
    [0.87, '#474064', NEAR_LILACS, ['lilac-near0', 'lilac-near1', 'lilac-near2'], 0.135, 0.19, 0.12],
  ].map(([y, ...rest]) => {
    const n = Math.round(W / (M * 0.13)) + 2;
    const pts = Array.from({ length: n + 1 }, (_, i) => [(W * i) / n, H * y + M * between(r, -0.05, 0.05)]);
    /** The height of point `i` (past either end: of the last one there). */
    const point = (i) => pts[Math.min(n, Math.max(0, i))][1];
    /** How high the hill is at x: on the same curve through its points as `lumps` draws. */
    const top = (x) => {
      const i = Math.floor((x / W) * n + 0.5);
      const t = (x / W) * n + 0.5 - i;
      return (point(i - 1) * (1 - t) ** 2 + point(i) * (1 + 2 * t - 2 * t * t) + point(i + 1) * t * t) / 2;
    };
    return [pts, top, ...rest];
  });
  hills.forEach(([pts, top, colour, lilacs, kinds, size, apart, down], i) => {
    // a bush here and there, some with a smaller one beside them; further down the
    // hill they're nearer to us, so bigger
    const spots = [];
    for (let x = M * between(r, -0.06, 0.06); x < W + M * 0.08; x += M * apart * between(r, 0.75, 1.45)) {
      const low = r();
      const s = M * size * (0.85 + low * 0.35) * between(r, 0.88, 1.12);
      spots.push([x, top(x) + M * (0.035 + down * low), s, spots.length]);
      if (r() < 0.4) {
        const beside = x + s * between(r, 0.55, 0.85) * (r() < 0.5 ? -1 : 1);
        spots.push([
          beside,
          top(beside) + M * (0.03 + down * low * 0.8),
          s * between(r, 0.55, 0.75),
          spots.length,
        ]);
      }
    }
    // (one that's nearly all behind the next hill would only leave scraps along its top)
    const seen = spots.filter(([x, y, s]) => !hills[i + 1] || hills[i + 1][1](x) > y - s * 0.4);
    seen.sort((p, q) => p[1] - q[1]);
    far += land(pts, W, H, colour) + lilacHill(seen, lilacs, kinds, mx, M * 0.75);
  });
  h += screen(`<defs>${MOONLIGHT}${lilacBushes(r)}</defs>${far}`);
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
  layout.lilac = true;
  // petals
  for (let i = 0; i < 9; i++) {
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
 * brightens, and flowers and petals stream across on a gust of wind.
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

/** Win: the wind gets up: whole flowers and petals stream across, glowing. */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  let h = el('lilac-dusk', {});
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
    `<defs>${MOONLIGHT}${lilacBushes(r)}</defs>` +
    `<circle cx="${fx(mx)}" cy="${fx(my)}" r="${fx(mr * 2.4)}" style="fill:url(#lilac-moonlight)"/>` +
    moonDisc(mx, my, mr);
  // the hills, the further one first: [how far down, its colour, its bushes' colours, which
  // of them (lilacBushes), their size]
  for (const [y, colour, lilacs, kinds, size] of [
    [0.62, '#574e74', FAR_LILACS, ['lilac-far0', 'lilac-far1'], 0.2],
    [0.8, '#474064', NEAR_LILACS, ['lilac-near0', 'lilac-near1', 'lilac-near2'], 0.32],
  ]) {
    const n = 6;
    art += land(
      Array.from({ length: n + 1 }, (_, i) => [(w * i) / n, h * y + m * between(r, -0.05, 0.05)]),
      w,
      h,
      colour
    );
    const s = m * size;
    const k = Math.max(3, Math.round(w / (s * 1.35)));
    // a bush in each part of the hill, somewhere in it (as lilacHill has them)
    const spots = Array.from({ length: k }, (_, i) => [
      (w * (i + between(r, 0.2, 0.8))) / k,
      h * y + s * between(r, 0.25, 0.55),
      s * between(r, 0.85, 1.15),
      i,
    ]);
    spots.sort((p, q) => p[1] - q[1]);
    art += lilacHill(spots, lilacs, kinds, mx, m);
  }
  return box(w, h, screen(art), 'lilac-cut');
}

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

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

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
 * The bushes far off, for <defs>, each drawn once and used many times (lilacHill):
 * three for the nearer hill (lilac-near0 to 2), and two with less detail for the one
 * behind it (lilac-far0 and 1).
 */
function lilacBushes(r) {
  /** What the bushes of one hill share. rows: how many rows of florets a head has. */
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
  const round = { rx: 55, ry: 40, lean: 0 };
  const tall = { rx: 47, ry: 48, lean: 0.05 };
  const wide = { rx: 62, ry: 35, lean: -0.05 };
  return Object.entries({
    'lilac-near0': { ...round, ...near },
    'lilac-near1': { ...tall, ...near },
    'lilac-near2': { ...wide, ...near },
    'lilac-far0': { ...round, ...far },
    'lilac-far1': { ...tall, ...far },
  })
    .map(([id, looks]) => `<g id="${id}">${lilacBush(r, looks)}</g>`)
    .join('');
}

// The bushes' colours on the nearer hill, and on the one behind it, paler in the
// dusk: [the wood, the leaves, the flowers, those of a pinker kind of lilac], each from
// the shade to the light.
const NEAR_LILACS = [
  '#2f2740',
  ['#2b3448', '#354259', '#43556b', '#58707f'],
  ['#4a3f78', '#584b8c', '#6a5ba2', '#7d6db8', '#9281ca', '#a998da', '#c3b3e6'],
  ['#513b73', '#624886', '#77599c', '#8d6cb1', '#a281c3', '#b799d3', '#cdb5e0'],
];

const FAR_LILACS = [
  '#453b5e',
  ['#424a68', '#4a5472', '#56627e', '#66738c'],
  ['#5d528a', '#675b95', '#7366a2', '#8174b0', '#9084bc', '#a295c8', '#b8a8d2'],
  ['#634f87', '#705a92', '#7f67a0', '#8f76ad', '#9f87b9', '#af9ac5', '#c2aed0'],
];

/**
 * The bushes on a hill, with their shadows on the ground. spots: for each, from the
 * furthest to the nearest, [x, y, how tall, its number along the hill]; then their
 * colours, as above (every fourth is a pinker one); kinds: the ids of the bushes
 * (lilacBushes) for this hill, which take turns, so that no two of a kind stand side by
 * side. The moon, at mx, lights them from its side, and warms the ones within `glow` px.
 */
function lilacHill(spots, [wood, leaves, violet, pink], kinds, mx, glow) {
  let shadows = '';
  let bushes = '';
  for (const [x, y, s, n] of spots) {
    const side = x < mx ? -1 : 1;
    const warm = Math.max(0, 1 - Math.abs(x - mx) / glow) * 0.3;
    /** A list of colours as variables (--g0, --g1...), the light ones warmed by the moon: `much` of it. */
    const vars = (name, list, much) =>
      list
        .map((c, i) => `;--${name}${i}:${mix(c, '#ffd3c6', (much * warm * i) / (list.length - 1))}`)
        .join('');
    const k = s / 100;
    shadows += oval(x + side * s * 0.12, y + s * 0.01, s * 0.52, s * 0.06);
    bushes += `<use href="#${kinds[n % kinds.length]}" transform="translate(${fx(x)} ${fx(y)}) scale(${(side * k).toFixed(3)} ${k.toFixed(3)})" style="--wood:${wood}${vars('g', leaves, 0.4)}${vars('f', n % 4 === 1 ? pink : violet, 1)}"/>`;
  }
  return `<path d="${shadows}" style="fill:#2a2540;fill-opacity:.42"/>${bushes}`;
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
  { id: 'branch', name: { en: 'Lilac branch', es: 'Rama de lilas' }, draw: (s) => branch(s) },
  { id: 'moon', name: { en: 'Moon', es: 'Luna' }, draw: (s) => moon(s) },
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
