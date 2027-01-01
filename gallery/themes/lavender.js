/*! Lavender, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// Provence on a summer evening: clouds, a village on its hill, a farmhouse
// among cypresses and olives, rows of lavender running to the horizon, tall
// stalks swaying close by, bees, and a bicycle with a basketful of it. It's all
// SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and lavender.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="lavender.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, bee } from './lavender.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = bee(160); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, lavenderPlant, tallLavender, bee, farm,
// cypressTree, oliveTree, bicycle, village, field, countryside, swallow, cloud,
// bud, budsOnTheWind.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(50), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="lavender lavender-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Lavender: Provence on a summer evening: clouds, a village on its hill, a
 * farmhouse among cypresses and olives, rows of lavender running to the
 * horizon, tall stalks swaying close by, bees, and a bicycle with a basketful
 * of it.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const hz = H * 0.44; // the horizon
  let art =
    `<defs><radialGradient id="lavender-sun" cx="${fx(W * 0.84)}" cy="${fx(H * 0.12)}" r="${fx(Math.max(W, H) * 0.55)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff6da" stop-opacity="1"/><stop offset=".12" stop-color="#ffefc8" stop-opacity=".85"/><stop offset="1" stop-color="#ffe9c4" stop-opacity="0"/></radialGradient></defs>` +
    `<rect width="${fx(W)}" height="${fx(H)}" style="fill:url(#lavender-sun)"/>`;
  // clouds, the far ones small and low
  for (const [x, y, w] of wide
    ? [
        [0.32, 0.31, 0.2],
        [0.92, 0.29, 0.2],
        [0.6, 0.24, 0.26],
        [0.13, 0.15, 0.4],
        [0.52, 0.09, 0.34],
        [0.8, 0.13, 0.28],
      ]
    : [
        [0.1, 0.33, 0.2],
        [0.66, 0.34, 0.18],
        [0.86, 0.25, 0.32],
        [0.2, 0.2, 0.42],
        [0.72, 0.1, 0.36],
        [0.12, 0.07, 0.3],
      ])
    art += softCloud(W * x, H * y, M * w);
  // mountains in the distance, then hills, the village on one of them
  /** A ridge about hz - up, its waves `amp` high. */
  const ridge = (up, amp, k, p, colour) => {
    const pts = [];
    for (let i = 0; i <= 14; i++) {
      const x = (W * i) / 14;
      pts.push([
        x,
        hz - up - amp * (0.6 * Math.sin((x / M) * k + p) + 0.4 * Math.sin((x / M) * k * 2.3 + p * 2)),
      ]);
    }
    return land(pts, W, H, colour);
  };
  art +=
    ridge(M * 0.105, M * 0.045, 2.6, wide ? 0.2 : 1.1, '#cdc6ea') +
    ridge(M * 0.06, M * 0.03, 3.4, 2.2, '#b9b3df') +
    ridge(M * 0.03, M * 0.014, 4.4, 0.6, '#b3b9b0');
  art += hillVillage(r, W * (wide ? 0.27 : 0.26), hz + M * 0.004, M * (wide ? 0.5 : 0.52));
  art += ridge(M * 0.008, M * 0.007, 5, 1.4, '#a3b28c');
  const w = M * (wide ? 0.21 : 0.225);
  const [x, y] = [W * (wide ? 0.68 : 0.655), hz + M * 0.004];
  const tree = M * 0.155; // (what the trees round it go by)
  let olives = '';
  for (const [f, s] of [
    [-1.05, 0.85],
    [-0.72, 0.65],
    [2.05, 0.9],
    [2.45, 0.7],
    [2.85, 0.8],
    [-1.6, 0.6],
    [-2.1, 0.75],
  ])
    olives += put(OLIVE, x + tree * f, y + M * 0.003, (tree * 0.42 * s) / 40);
  art +=
    olives +
    cypress(x - tree * 0.46, y, tree * 1.2) +
    cypress(x - tree * 0.21, y, tree * 0.9) +
    cypress(x + w + tree * 0.2, y, tree * 1.05) +
    cypress(x + w + tree * 0.4, y, tree * 0.76) +
    farmhouse(x, y, w);
  const vx = W * (wide ? 0.47 : 0.45); // the point the rows run to
  // the bicycle: across the bare earth between two rows, with a wheel in each. (It's the gap
  // nearest to where it looks best, or the last one with room for all of it.)
  const k = (M * (wide ? 0.36 : 0.44)) / 124;
  const foot = H - M * (wide ? 0.085 : 0.13);
  const gap = (rowGap(H, hz, M) * (foot - hz)) / (H - hz);
  const right = Math.min(
    Math.round((W * (wide ? 0.76 : 0.74) - vx) / gap),
    Math.floor((W * 0.98 - 60 * k - vx) / gap)
  );
  const bicycle = { x: vx + right * gap, y: foot, k, gap, right };
  art += lavenderField(r, W, H, hz, M, vx, bicycle);
  let h =
    el('lavender-glow', { background: 'linear-gradient(#a9c4f0, #cdd2f6 18%, #f1dfee 33%, #fde8d6 44%)' }) +
    screen(art);
  // a ripple of light running through the rows now and then, as the breeze passes
  h += el('lavender-ripple', {
    top: `${fx(hz + (H - hz) * 0.15)}px`,
    width: `${fx(M * 0.7)}px`,
    height: `${fx((H - hz) * 0.7)}px`,
    '--d': '13s',
  });
  // swallows
  for (let i = 0; i < 2; i++)
    h += el(
      'lavender-shape lavender-float',
      {
        left: `${fx(W * [0.36, 0.56][i])}px`,
        top: `${fx(H * [0.27, 0.2][i])}px`,
        width: `${fx(M * [0.065, 0.05][i])}px`,
        height: `${fx(M * [0.036, 0.0275][i])}px`,
        '--dx': `${fx(M * [0.34, -0.28][i])}px`,
        '--dy': `${fx(M * [-0.09, 0.07][i])}px`,
        '--d': `${[11, 14][i]}s`,
        '--delay': `${[-4, -9][i]}s`,
      },
      SWALLOW
    );
  // tall lavender along the bottom, swaying: [from, to, how high], up to the bicycle and on from it
  const [before, after] = [(bicycle.x - 62 * k) / W, (bicycle.x + 62 * k) / W];
  for (const [a, b, tall] of wide
    ? [
        [-0.03, 0.2, 0.36],
        [0.15, 0.38, 0.27],
        [0.33, Math.min(0.56, before), 0.2],
        [before - 0.22, before, 0.12],
        [Math.max(0.88, after + (M * 0.035) / W), 1.02, 0.33],
      ]
    : [
        [-0.06, 0.24, 0.42],
        [0.17, 0.45, 0.27],
        [before - 0.22, before + 0.02, 0.15],
        [Math.max(0.95, after), 1.15, 0.24],
      ]) {
    const gw = W * (b - a);
    const gh = M * tall;
    const secs = between(r, 3.6, 5);
    h += el(
      'lavender-blades',
      {
        left: `${fx(W * a)}px`,
        width: `${fx(gw)}px`,
        height: `${fx(gh)}px`,
        '--d': `${fx(secs)}s`,
        '--delay': `${fx(-r() * secs)}s`,
      },
      `<svg width="100%" height="100%" style="overflow:visible">${lavenderStalks(r, gw, gh, Math.round((gw / M) * 30), M * 0.0125)}</svg>`
    );
  }
  // bees wandering about
  for (let i = 0; i < 3; i++) {
    h += el(
      'lavender-shape lavender-float',
      {
        left: `${fx([16, 58, 34][i] + between(r, -5, 5))}%`,
        top: `${fx([72, 60, 84][i] + between(r, -4, 4))}%`,
        width: '6cqmin',
        height: '4.5cqmin',
        '--dx': `${fx(between(r, 12, 26) * (i % 2 ? 1 : -1))}cqmin`,
        '--dy': `${fx(between(r, -16, 6))}cqmin`,
        ...{ '--d': `${fx(between(r, 6, 10))}s`, '--delay': `${fx(-r() * 10)}s` },
      },
      `<div class="lavender-bee" style="transform:scaleX(${i % 2 ? -1 : 1})">${BEE}</div>`
    );
  }
  layout.lavender = { hz };
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. Light runs down
 * the rows, buds blow across, bees spiral up out of the field, and two of them
 * draw a heart in the air.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.lavender-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 3);
  const layer = document.createElement('div');
  layer.className = 'lavender-win';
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

/** Win: light runs down the rows, buds blow across, bees spiral up out of the field, and two of them draw a heart in the air. */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  const { hz } = layout.lavender;
  // the light, from the horizon down
  let h = el('lavender-sweep', {
    top: `${fx(hz)}px`,
    height: `${fx((H - hz) * 0.4)}px`,
    '--dy': `${fx((H - hz) * 1.15)}px`,
  });
  // buds on the wind, a few to a piece
  for (let i = 0; i < 9; i++) {
    const w = M * 0.44;
    let lot = '';
    for (let k = 0; k < 6; k++)
      lot += `<g transform="translate(${fx(w * (0.1 + ((k * 0.618 + r() * 0.1) % 1) * 0.8))} ${fx(w * between(r, 0.1, 0.9))}) rotate(${fx(r() * 360)}) scale(${fx((M / 400) * between(r, 0.5, 0.95))})">${BUD_SHAPE}</g>`;
    h += el(
      'lavender-blown',
      {
        left: `${fx(-w)}px`,
        top: `${fx(H * (-0.02 + ((i * 0.618) % 1) * 0.86))}px`,
        width: `${fx(w)}px`,
        height: `${fx(w)}px`,
        '--far': `${fx(W + w)}px`,
        '--dy': `${fx(H * between(r, -0.2, 0.06))}px`,
        '--spin': deg(between(r, 60, 150) * (i % 2 ? 1 : -1)),
        '--t': `${fx(i * 0.2)}s`,
        '--d': `${fx(between(r, 1.6, 2.3))}s`,
      },
      `<svg viewBox="0 0 ${fx(w)} ${fx(w)}">${lot}</svg>`
    );
  }
  for (let i = 0; i < 5; i++) {
    const s = M * between(r, 0.06, 0.08);
    h += el(
      'lavender-swirl',
      {
        left: `${fx(W * (0.12 + ((i * 0.618) % 1) * 0.78))}px`,
        top: `${fx(H * between(r, 0.6, 0.95))}px`,
        '--dx': `${fx(between(r, -20, 20))}cqw`,
        '--t': `${fx(0.2 + r() * 1.2)}s`,
        '--d': `${fx(between(r, 2.2, 3))}s`,
      },
      el(
        'lavender-orbit',
        { '--od': `${fx(between(r, 0.8, 1.3))}s`, '--rad': `${fx(M * between(r, 0.04, 0.09))}px` },
        `<div class="lavender-bee" style="width:${fx(s)}px;height:${fx(s * 0.75)}px;margin-top:${fx(-s * 0.37)}px">${BEE}</div>`
      )
    );
  }
  // the heart: its dots come up behind the two bees, which go round it from the point to the top, one each way
  const w = Math.min(M * 0.62, hz * 0.8);
  const tall = w * 0.904;
  const [x, y] = [W / 2 - w / 2, hz * 0.56 - tall / 2];
  const FROM = 0.5; // when they set off, and how long they take (s)
  const SECS = 1.9;
  for (let k = 0; k < 8; k++) {
    let d = '';
    for (const [hx, hy] of HEART.slice(k * 2, k * 2 + 2))
      for (const px of [hx, 1 - hx]) d += oval(px * w, hy * tall, M * 0.0085, M * 0.0085);
    h += sprite(
      'lavender-dots',
      x,
      y,
      w,
      tall,
      `0 0 ${fx(w)} ${fx(tall)}`,
      `<path d="${d}" style="fill:#fff;stroke:${LAV.mid};stroke-width:${fx(M * 0.004)}"/>`,
      { '--t': `${fx(FROM + ((k + 1) / 8) * SECS)}s` }
    );
  }
  const s = M * 0.095;
  for (const way of [1, -1])
    h += el(
      'lavender-shape',
      {
        left: `${fx(x)}px`,
        top: `${fx(y)}px`,
        width: `${fx(w)}px`,
        height: `${fx(tall)}px`,
        transform: `scaleX(${way})`,
      },
      el(
        'lavender-lover',
        { '--d': `${SECS}s`, '--t': `${FROM}s` },
        `<div class="lavender-bee" style="width:${fx(s)}px;height:${fx(s * 0.75)}px;left:${fx(-s / 2)}px;top:${fx(-s * 0.375)}px">${BEE}</div>`
      )
    );
  return h;
}

// ---------------- one thing at a time ----------------

/** A few stalks of lavender growing from one root, `size` px tall, swaying. Another `seed` colours their buds another way. */
export function lavenderPlant(size, seed = 5) {
  const r = seeded(seed);
  let stalks = '';
  // [how far it leans, how tall it is], in parts of the size, from the back to the front
  for (const [lean, tall] of [
    [-0.16, 0.88],
    [0.17, 0.9],
    [-0.33, 0.72],
    [0.34, 0.7],
    [0.01, 0.95],
    [-0.23, 0.56],
    [0.25, 0.54],
    [-0.07, 0.68],
    [0.1, 0.66],
  ])
    stalks += lavenderStalk(
      r,
      size * (0.5 + lean * 0.14),
      size * 0.99,
      size * tall,
      size * lean,
      size * 0.026
    );
  return box(
    size,
    size,
    el(
      'lavender-lean',
      { left: '0', top: '0', width: `${fx(size)}px`, height: `${fx(size)}px` },
      `<svg width="100%" height="100%">${stalks}</svg>`
    )
  );
}

/** Lavender standing in a row and swaying, along the bottom of a box of `w` x `h` px. */
export function tallLavender(w, h) {
  const r = seeded(9);
  const tall = Math.min(h * 0.9, w * 1.1);
  const n = Math.max(2, Math.round(w / (tall * 0.42)));
  const wide = w / n;
  let stalks = '';
  for (let i = -1; i <= n; i++)
    stalks += el(
      'lavender-blades',
      {
        left: `${fx(i * wide)}px`,
        width: `${fx(wide * 1.4)}px`,
        height: `${fx(tall)}px`,
        '--d': `${fx(between(r, 3.6, 5))}s`,
        '--delay': `${fx(-i * 0.7)}s`,
      },
      `<svg width="100%" height="100%" style="overflow:visible">${lavenderStalks(r, wide * 1.4, tall, 7, tall * 0.03)}</svg>`
    );
  return box(w, h, stalks, 'lavender-cut');
}

/** A bee, `size` px across, hovering with its wings buzzing. */
export const bee = (size) =>
  box(
    size,
    size,
    el(
      'lavender-hover',
      {
        left: `${fx(size * 0.02)}px`,
        top: `${fx(size * 0.14)}px`,
        width: `${fx(size * 0.96)}px`,
        height: `${fx(size * 0.72)}px`,
      },
      `<div class="lavender-bee">${BEE}</div>`
    )
  );

/** The farmhouse between its two cypresses, `size` px across. */
export const farm = (size) => {
  const w = size * 0.6;
  const x = (size - w * 0.95) / 2;
  const y = size * 0.78;
  return box(
    size,
    size,
    screen(
      `<ellipse cx="${fx(size / 2)}" cy="${fx(y)}" rx="${fx(size * 0.49)}" ry="${fx(size * 0.035)}" style="fill:#a3b28c"/>` +
        cypress(x - w * 0.22, y, w * 0.97) +
        cypress(x + w * 1.16, y, w * 0.8) +
        farmhouse(x, y, w)
    )
  );
};

/** A cypress, `size` px tall. */
export const cypressTree = (size) => box(size, size, screen(cypress(size / 2, size * 0.98, size * 0.96)));

/** An olive tree, `size` px across. */
export const oliveTree = (size) =>
  box(
    size,
    size,
    `<svg viewBox="-23 -40 46 46"><ellipse cy="0" rx="16" ry="2.200" style="fill:#a3b28c"/>${OLIVE}</svg>`
  );

/** A bicycle with its basket full of lavender, `size` px across. */
export const bicycle = (size) =>
  box(size, size, `<svg viewBox="-74 -92 144 144">${BICYCLE_SHADOW}${BICYCLE}</svg>`);

/** A village on its hill, `size` px across. */
export const village = (size, seed = 2) =>
  box(size, size, screen(hillVillage(seeded(seed), size / 2, size * 0.74, size * 0.98)));

/** The field running to the horizon, with hills behind it, filling a box of `w` x `h` px. */
export function field(w, h) {
  const r = seeded(50);
  const hz = h * 0.32;
  const M = Math.min(w, h * 1.7);
  return box(
    w,
    h,
    screen(
      ridgeLine(w, h, hz, M * 0.07, M * 0.035, 1.1, '#cdc6ea') +
        ridgeLine(w, h, hz, M * 0.025, M * 0.018, 2.6, '#a3b28c') +
        lavenderField(r, w, h, hz, M, w * 0.46)
    ),
    'lavender-cut'
  );
}

/** Hills with the village, the farmhouse, cypresses and olives, filling a box of `w` x `h` px. */
export function countryside(w, h) {
  const r = seeded(11);
  const M = Math.min(w, h * 1.8);
  const y = h * 0.8;
  const wide = w > h * 1.3;
  const s = M * (wide ? 0.24 : 0.3);
  const x = w * (wide ? 0.66 : 0.56);
  return box(
    w,
    h,
    screen(
      ridgeLine(w, h, y, M * 0.2, M * 0.08, 0.4, '#cdc6ea') +
        ridgeLine(w, h, y, M * 0.11, M * 0.05, 2.2, '#b9b3df') +
        hillVillage(r, w * (wide ? 0.27 : 0.3), y + M * 0.004, M * (wide ? 0.62 : 0.6)) +
        ridgeLine(w, h, y, M * 0.01, M * 0.01, 1.4, '#a3b28c') +
        put(OLIVE, x - s * 0.85, y + s * 0.05, (s * 0.4) / 40) +
        put(OLIVE, x + s * 1.65, y + s * 0.03, (s * 0.36) / 40) +
        cypress(x - s * 0.36, y, s) +
        cypress(x + s * 1.18, y, s * 0.85) +
        farmhouse(x, y, s)
    ),
    'lavender-cut'
  );
}

/** A swallow, `size` px across, gliding. */
export const swallow = (size) =>
  box(
    size,
    size,
    el(
      'lavender-hover',
      {
        left: `${fx(size * 0.04)}px`,
        top: `${fx(size * 0.24)}px`,
        width: `${fx(size * 0.92)}px`,
        height: `${fx(size * 0.506)}px`,
        '--slow': '4.4s',
      },
      SWALLOW
    )
  );

/** A cloud, `size` px across, drifting to and fro. */
export const cloud = (size) =>
  box(
    size,
    size,
    el(
      'lavender-drift',
      { left: '0', top: '0', width: `${fx(size)}px`, height: `${fx(size)}px` },
      `<svg width="100%" height="100%">${softCloud(size / 2, size * 0.54, size * 0.92)}</svg>`
    )
  );

/** One lavender bud, `size` px tall. */
export const bud = (size) =>
  box(
    size,
    size,
    `<div class="lavender-one" style="width:${fx(size)}px;height:${fx(size)}px"><svg viewBox="-10 -10 20 20">${BUD_SHAPE}</svg></div>`
  );

/** Buds blowing past, across a box of `w` x `h` px. */
export function budsOnTheWind(w, h) {
  const r = seeded(6);
  const n = Math.round(7 + (4 * Math.max(w, h)) / Math.min(w, h));
  let out = '';
  for (let i = 0; i < n; i++) {
    const size = between(r, 9, 15);
    const from = r() * 360;
    const d = between(r, 5, 8);
    out += el(
      'lavender-blow',
      {
        top: `${fx((i + r()) * (96 / n))}cqh`,
        width: `${fx(size)}cqmin`,
        height: `${fx(size)}cqmin`,
        '--dy': `${fx(between(r, -22, 10))}cqh`,
        '--r0': deg(from),
        '--r1': deg(from + 400),
        '--d': `${fx(d)}s`,
        '--delay': `${fx(-((i * 0.618) % 1) * d)}s`,
      },
      `<svg viewBox="-10 -10 20 20">${BUD_SHAPE}</svg>`
    );
  }
  return box(w, h, out, 'lavender-cut');
}

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

const LAV = { deep: '#533795', mid: '#7a59c4', light: '#a184e2', pale: '#cfbdf5', stem: '#869a72' };

/**
 * A stalk of lavender from its foot at (x, y), `tall` px high and leaning
 * `lean` px over: a thin stem with narrow leaves low down, and a spike of
 * florets in rings, close together at the tip, the lowest a little apart. bud:
 * how big they are.
 */
function lavenderStalk(r, x, y, tall, lean, bud) {
  const [cx, cy] = [x + lean * 0.3, y - tall * 0.5]; // (which way the stem bends)
  const [tx, ty] = [x + lean, y - tall];
  /** A point on the stem, u of the way down it from the tip, and which way it leans there (degrees). */
  const on = (u) => [
    (1 - u) * (1 - u) * tx + 2 * u * (1 - u) * cx + u * u * x,
    (1 - u) * (1 - u) * ty + 2 * u * (1 - u) * cy + u * u * y,
    (Math.atan((lean * (1.4 - 0.8 * u)) / tall) * 180) / Math.PI,
  ];
  let leaves = '';
  for (const side of [-1, 1, -1]) {
    const [lx, ly] = on(between(r, 0.72, 0.94));
    const long = tall * between(r, 0.14, 0.24);
    leaves += `M${fx(lx)} ${fx(ly)}Q${fx(lx + side * long * 0.1)} ${fx(ly - long * 0.7)} ${fx(lx + side * long * 0.34)} ${fx(ly - long)}Q${fx(lx + side * long * 0.3)} ${fx(ly - long * 0.36)} ${fx(lx)} ${fx(ly)}Z`;
  }
  const spike = between(r, 0.28, 0.36); // how much of the stalk it takes
  const parts = { [LAV.deep]: '', [LAV.mid]: '', [LAV.light]: '', [LAV.pale]: '' }; // (the pale ones in front)
  const rings = 8;
  for (let k = rings - 1; k >= 0; k--) {
    const t = k / (rings - 1);
    const [bx, by, a] = on(t ** 1.12 * spike);
    const s = bud * (0.5 + 0.62 * Math.sin((0.16 + t * 0.66) * Math.PI));
    /**
     * A floret of the ring: `side` across it (-1 to 1), `up` along the stem, turned `turn` degrees;
     * rx, ry: half its width and half its length.
     */
    const floret = (side, up, turn, rx, ry) => {
      const [px, py] = go(...go(bx, by, a + 90, side * s), a, up * s);
      return oval(px, py, s * rx, s * ry, a + turn);
    };
    // three below, pointing up and out, and two smaller ones over them
    parts[LAV.deep] += floret(-0.72, 0, -40, 0.32, 0.74) + floret(0.72, 0, 40, 0.32, 0.74);
    parts[LAV.mid] += floret(-0.36, 0.3, -20, 0.32, 0.72) + floret(0.36, 0.3, 20, 0.32, 0.72);
    parts[LAV.light] += floret(0, 0.36, 0, 0.3, 0.7);
    // here and there one is open
    if (r() < 0.55) parts[LAV.pale] += floret(pick(r, [-1.05, 1.05, 0.08]), 0.62, 0, 0.24, 0.24);
  }
  const [hx, hy, ha] = on(0);
  parts[LAV.light] += oval(...go(hx, hy, ha, bud * 0.7), bud * 0.24, bud * 0.5, ha);
  return (
    `<path d="${leaves}" style="fill:#93a881"/><path d="M${fx(x)} ${fx(y)}Q${fx(cx)} ${fx(cy)} ${fx(tx)} ${fx(ty)}" style="fill:none;stroke:${LAV.stem};stroke-width:${fx(Math.max(1, bud * 0.42))};stroke-linecap:round"/>` +
    Object.entries(parts)
      .map(([color, d]) => (d ? `<path d="${d}" style="fill:${color}"/>` : ''))
      .join('')
  );
}

/** n lavender stalks standing in a w x h box, their feet along the bottom, with buds `bud` px or so. */
function lavenderStalks(r, w, h, n, bud = h * 0.034) {
  const list = [];
  // (one in each of n strips, so there are no gaps; the tall ones behind)
  for (let i = 0; i < n; i++)
    list.push([((i + r()) / n) * w, h * between(r, 0.52, 1), between(r, -h * 0.09, h * 0.09)]);
  list.sort((a, b) => b[1] - a[1]);
  return list
    .map(([x, tall, lean]) => lavenderStalk(r, x, h, tall, lean, bud * (0.75 + (tall / h) * 0.25)))
    .join('');
}

/** A bee (wings in their own layer, buzzing). */
const BEE =
  '<svg viewBox="-12 -9 24 18">' +
  '<ellipse cx="1" cy="1" rx="7.5" ry="5" style="fill:#f2c23a"/>' +
  '<path d="M7.6.2 11.2 1.7 7.6 2.8Z" style="fill:#3b2b18"/>' +
  '<path d="M-1.6-3.7C-2.8-1-2.8 3-1.6 5.7L.2 5.95C-1 3-1-1 .2-3.95ZM2.4-3.9C1.2-1 1.2 3 2.4 5.9L4.2 5.5C3 3 3-1 4.2-3.5ZM6-2.7C5-.5 5 2.5 6 4.7L7.2 3.8C6.6 2.3 6.6-.3 7.2-1.8Z" style="fill:#3b2b18"/>' +
  '<circle cx="-7" cy="0" r="3.4" style="fill:#3b2b18"/><circle cx="-8.2" cy="-.6" r=".9" style="fill:#fff"/>' +
  '<path d="M-8.6-2.6-10.6-6M-6.6-3-7.4-6.6" style="stroke:#3b2b18;stroke-width:.8;stroke-linecap:round"/>' +
  '</svg>' +
  '<i class="lavender-beewings"><svg viewBox="-12 -9 24 18"><ellipse cx="-1" cy="-5.5" rx="4.2" ry="3" style="fill:#e9f1ff;fill-opacity:.8;stroke:#9fb0c9;stroke-width:.5"/><ellipse cx="3" cy="-5" rx="3.4" ry="2.4" style="fill:#e9f1ff;fill-opacity:.7;stroke:#9fb0c9;stroke-width:.5"/></svg></i>';

/** A lavender bud about (0, 0), 16 long (for the win's gust). */
const BUD_SHAPE = `<ellipse rx="4" ry="8" style="fill:${LAV.mid}"/><ellipse cx="-1" cy="-2" rx="1.6" ry="4" style="fill:${LAV.pale};fill-opacity:.7"/>`;

/** A soft cloud `w` px wide, its middle at (x, y): white heaps over their own lilac shade, flat underneath. */
function softCloud(x, y, w) {
  const heaps = [
    [-0.36, 0.0, 0.1],
    [-0.23, -0.045, 0.13],
    [-0.06, -0.1, 0.17],
    [0.13, -0.075, 0.15],
    [0.27, -0.02, 0.11],
    [0.38, 0.015, 0.075],
  ];
  /** All of its heaps at `k` of their size, moved by (dx, dy) of its width. */
  const all = (dx, dy, k) =>
    heaps
      .map(([px, py, q]) => oval(x + (px + dx) * w, y + (py + dy) * w, q * w * k, q * w * k * 0.92))
      .join('');
  return (
    `<path d="${all(0, 0, 1)}${oval(x, y + w * 0.05, w * 0.44, w * 0.055)}" style="fill:#cfc8ea;fill-opacity:.85"/>` +
    `<path d="${all(0.004, -0.022, 0.92)}${oval(x, y + w * 0.02, w * 0.41, w * 0.04)}" style="fill:#ece8f8"/><path d="${all(0.012, -0.045, 0.76)}" style="fill:#fff"/>`
  );
}

/** A cypress: narrow, dark and pointed, its foot at (x, y), `h` px tall. */
const cypress = (x, y, h) => {
  const w = h * 0.105;
  /** Its outline, or only the part right of `from` (the side the sun is on). */
  const side = (from) =>
    `M${fx(x)} ${fx(y - h)}C${fx(x + w * 0.9)} ${fx(y - h * 0.62)} ${fx(x + w * 1.1)} ${fx(y - h * 0.26)} ${fx(x + w * 0.7)} ${fx(y - h * 0.08)}Q${fx(x + w * 0.5)} ${fx(y - h * 0.035)} ${fx(x)} ${fx(y - h * 0.035)}Q${fx(x + from * w * 0.5)} ${fx(y - h * 0.035)} ${fx(x + from * w * 0.7)} ${fx(y - h * 0.08)}C${fx(x + from * w * 1.1)} ${fx(y - h * 0.26)} ${fx(x + from * w * 0.9)} ${fx(y - h * 0.62)} ${fx(x)} ${fx(y - h)}Z`;
  return (
    `<path d="M${fx(x)} ${fx(y - h * 0.06)}V${fx(y)}" style="stroke:#6d5642;stroke-width:${fx(w * 0.36)}"/>` +
    `<path d="${side(-1)}" style="fill:#465a3f"/><path d="${side(0.1)}" style="fill:#617b55"/>`
  );
};

/** Path data of an arch standing on (x, y): `w` wide and `h` high, round at the top. */
function archway(x, y, w, h) {
  return `M${fx(x)} ${fx(y)}V${fx(y - h + w / 2)}A${fx(w / 2)} ${fx(w / 2)} 0 0 1 ${fx(x + w)} ${fx(y - h + w / 2)}V${fx(y)}Z`;
}

// The colours of the farmhouse: [in the light, in the shade] each, and its stones, tiles and shutters.
const MAS = {
  wall: ['#f6e8cb', '#dfc8a2'],
  stone: '#cdb287',
  roof: ['#d9835a', '#b9603c', '#8f4529'],
  shutter: ['#8fa9dc', '#6a83ba'],
};

/** A roof of round tiles from x0 to x1: its eaves at y, its ridge `up` higher and `inn` in from each side. */
function tiled(x0, x1, y, up, inn) {
  let rows = '';
  for (let x = x0 + 2.4; x < x1 - 1; x += 3.1) {
    // (a line between two rows of tiles, from the ridge down to the eaves)
    const t = (x - x0) / (x1 - x0);
    rows += `M${fx(x0 + inn + t * (x1 - x0 - 2 * inn))} ${fx(y - up)}L${fx(x)} ${fx(y)}`;
  }
  return (
    `<path d="M${x0} ${y}L${x0 + inn} ${y - up}H${x1 - inn}L${x1} ${y}Z" style="fill:${MAS.roof[0]}"/>` +
    `<path d="${rows}" style="stroke:${MAS.roof[1]};stroke-width:.9"/>` +
    // the ridge, and the ends of the tiles along the eaves, with their shade on the wall
    `<path d="M${x0 + inn - 0.6} ${y - up}H${x1 - inn + 0.6}" style="stroke:#e9a27a;stroke-width:1.8;stroke-linecap:round"/>` +
    `<path d="M${x0 + 1.5} ${y + 2.6}H${x1 - 1.5}" style="stroke:#7d5a3c;stroke-opacity:.35;stroke-width:2.6"/>` +
    `<path d="M${x0 + 0.8} ${y + 0.5}H${x1 - 0.4}" style="stroke:${MAS.roof[2]};stroke-width:2.2;stroke-dasharray:1.9 1.2;stroke-linecap:round"/>`
  );
}

/** A window of the farmhouse, its foot at (x, y), `w` x `h`, its shutters open; `lit`: someone's home. */
function shuttered(x, y, w, h, lit) {
  return (
    `<path d="M${x - 0.7} ${y + 0.8}V${y - h - 0.8}H${x + w + 0.7}V${y + 0.8}Z" style="fill:#fff6e2"/>` +
    `<path d="M${x} ${y}V${y - h}H${x + w}V${y}Z" style="fill:${lit ? '#ffd98a' : '#5d6f8c'}"/>` +
    `<path d="M${x + w / 2} ${y}V${y - h}M${x} ${fx(y - h * 0.55)}H${x + w}" style="stroke:#fff6e2;stroke-width:.7"/>` +
    [x - w * 0.62 - 0.8, x + w + 0.8]
      .map(
        (a, i) =>
          `<path d="M${fx(a)} ${y + 0.4}V${fx(y - h - 0.4)}h${fx(w * 0.62)}V${y + 0.4}Z" style="fill:${MAS.shutter[i ? 0 : 1]}"/><path d="M${fx(a + w * 0.12)} ${fx(y - h * 0.24)}h${fx(w * 0.38)}M${fx(a + w * 0.12)} ${fx(y - h * 0.5)}h${fx(w * 0.38)}M${fx(a + w * 0.12)} ${fx(y - h * 0.76)}h${fx(w * 0.38)}" style="stroke:#5a72a8;stroke-width:.6"/>`
      )
      .join('')
  );
}

/** A pot with lavender in it, standing at (x, 0). */
function lavenderPot(x) {
  return `<path d="M${x - 2.4} -3.600L${x - 1.8} 0H${x + 1.8}L${x + 2.4} -3.600Z" style="fill:#c8714a"/><path d="M${x} -3.600V-9M${x - 1.2} -3.600L${x - 2.6} -8M${x + 1.2} -3.600L${x + 2.6} -8" style="stroke:#7f9a62;stroke-width:.8"/><path d="M${x} -7.500V-10.500M${x - 2.4} -7L${x - 3.2} -9.500M${x + 2.4} -7L${x + 3.2} -9.500" style="stroke:#7d5cc6;stroke-width:1.9;stroke-linecap:round"/>`;
}

// An old stone farmhouse of Provence, 100 wide and 66 high, standing on y = 0 from x = 0: a barn with an
// arched door, the house with blue shutters and a vine round its door, and a wing where someone is at home.
const FARMHOUSE = (() => {
  const { wall, stone } = MAS;
  /** A wall from x0 to x1, `h` high, in the shade on its left (the sun is on the right). */
  const side = (x0, x1, h) =>
    `<path d="M${x0} 0V${-h}H${x1}V0Z" style="fill:${wall[0]}"/><path d="M${x0} 0V${-h}H${fx(x0 + (x1 - x0) * 0.16)}L${fx(x0 + (x1 - x0) * 0.1)} 0Z" style="fill:${wall[1]}"/>`;
  // stones that show in the walls, and up the corners
  let [stones, corners] = ['', ''];
  for (const [x, y] of [
    [29, 12],
    [33, 39],
    [66, 8],
    [52, 24],
    [28, 27],
    [69, 32],
    [3, 20],
    [18, 6],
    [94, 20],
    [78, 4],
    [96, 6],
    [45, 42],
  ])
    stones += `M${x} ${-y}h3.200M${x + 1.5} ${-y - 1.8}h3.400M${x - 0.8} ${-y + 1.8}h2.400`;
  for (const [x, h] of [
    [24.2, 44],
    [73.6, 44],
    [98.6, 26],
  ])
    for (let y = 1.5; y < h - 2; y += 4)
      corners += `M${x - (y % 8 < 4 ? 0 : 0.8)} ${fx(-y)}h${y % 8 < 4 ? 1.8 : 3}`;
  // the vine: leaves up one side of the door and over it, with bunches of flowers
  const leaves = [
    [43.5, 2],
    [42.8, 6],
    [43.6, 10],
    [42.6, 14],
    [44, 18],
    [46.5, 21],
    [50, 22.5],
    [54, 22],
    [57.5, 20.5],
    [60, 17.5],
    [47, 24.5],
    [52, 25.5],
    [40, 20],
    [38, 23],
    [61.5, 14],
  ];
  return (
    // the chimneys
    `<path d="M34 -52V-63H39.500V-52Z" style="fill:${wall[1]}"/><path d="M36.500 -52V-63H39.500V-52Z" style="fill:${wall[0]}"/><path d="M33 -62.500H40.500" style="stroke:${MAS.roof[1]};stroke-width:2.2;stroke-linecap:round"/><path d="M87 -34V-42H91V-34Z" style="fill:${wall[1]}"/><path d="M86.200 -41.500H91.800" style="stroke:${MAS.roof[1]};stroke-width:1.8;stroke-linecap:round"/>` +
    // the barn, the wing, and the house between them
    side(1, 26, 22) +
    side(73, 100, 27) +
    side(24, 75, 45) +
    `<path d="${stones}" style="stroke:${stone};stroke-opacity:.6;stroke-width:1.1;stroke-linecap:round"/>` +
    `<path d="${corners}" style="stroke:#fff6e2;stroke-width:2.4"/>` +
    tiled(-1.5, 24.5, -22, 10, 2) +
    tiled(74.5, 102, -27, 10.5, 2) +
    tiled(21.5, 77.5, -45, 13, 5) +
    // the barn's door
    `<path d="${archway(6, 0, 12, 17)}" style="fill:#fff0d2"/><path d="${archway(7.2, 0, 9.6, 15.6)}" style="fill:#8a6a4c"/><path d="M12 0V-15.400M7.200 -6.500H16.800" style="stroke:#6b4f37;stroke-width:.9"/>` +
    // the windows
    shuttered(32.5, -28, 5.4, 9, false) +
    shuttered(47, -28, 5.4, 9, true) +
    shuttered(61.5, -28, 5.4, 9, false) +
    shuttered(31.5, -6, 6, 9.5, true) +
    shuttered(65, -6, 5.4, 9.5, false) +
    shuttered(83.5, -8, 6.5, 10, true) +
    // the front door, up a step, and the vine round it
    `<path d="${archway(46.4, 0, 10.4, 18)}" style="fill:#fff6e2"/><path d="${archway(47.8, -1, 7.6, 15.4)}" style="fill:${MAS.shutter[1]}"/><path d="M51.600 -1V-16M49 -4V-9M54.200 -4V-9" style="stroke:#50689f;stroke-width:.8"/><circle cx="53" cy="-7.500" r=".7" style="fill:#ffe9b0"/><path d="M45 -.600H58.400" style="stroke:#d8c3a0;stroke-width:1.8"/>` +
    `<path d="${leaves.map(([x, y], i) => oval(x, -y, 2.7, 2.1, i * 47)).join('')}" style="fill:#6f8f52"/><path d="${leaves.map(([x, y], i) => oval(x + 0.6, -y - 0.7, 1.6, 1.2, i * 31)).join('')}" style="fill:#94b06c"/>` +
    `<path d="${leaves
      .filter((_, i) => i % 2)
      .map(([x, y]) => oval(x + 1, -y + 0.4, 1.15, 1.15) + oval(x - 0.8, -y + 1.6, 0.85, 0.85))
      .join('')}" style="fill:#e58bb4"/>` +
    lavenderPot(61.5) +
    lavenderPot(80) +
    lavenderPot(94.5)
  );
})();

/** The farmhouse, `w` px wide, standing at (x, y). */
const farmhouse = (x, y, w) => put(FARMHOUSE, x, y, w / 100);

// The village's walls: [towards the sun, away from it] each, a little faded by the distance; its shutters; its roofs.
const VILLAGE = {
  walls: [
    ['#f8ecd9', '#dcc8b6'],
    ['#f6dfc6', '#d8bca6'],
    ['#f3d3bf', '#d2ae9e'],
    ['#fbf3e6', '#e0d2c3'],
  ],
  shutters: ['#9aaed0', '#a9b99a', '#c08f86', '#8f93b8'],
  roof: ['#dfa184', '#c98a6e', '#b0735c'],
};

/**
 * One of the village's houses, its foot at (a, b) in hundredths of the hill's width from the middle of
 * its foot (b is up), `w` wide and `h` high to the eaves. The `i`-th: every one is a little different,
 * and every third has its gable on the side of the sun.
 */
function villageHouse([a, b, w, h], i) {
  const [lit, dim] = VILLAGE.walls[i % 4];
  const [tile, shade, dark] = VILLAGE.roof;
  const g = w * (i % 3 ? 0.36 : 0.42); // (how wide its gable end is)
  const up = 2.2 + (i % 2) * 0.6;
  const sun = i % 3 === 0;
  // the gable end from x0, and the long side beside it, under the slope of the roof that we see
  const x0 = sun ? a + w - g : a;
  const [s0, s1] = sun ? [a, a + w - g] : [a + g, a + w];
  const [y0, eaves, ridge] = [-b, -b - h, -b - h - up];
  const far = sun ? s0 + 0.5 : s1 - 0.5; // (where the ridge ends)
  let [glass, shut] = ['', ''];
  const n = s1 - s0 > 5 ? 2 : 1;
  for (let row = 0; row < (h > 5.6 ? 2 : 1); row++)
    for (let k = 0; k < n; k++) {
      if (row && (i + k) % 3 === 0) continue; // (not every house has them all)
      const [x, y] = [s0 + ((k + 0.5) / n) * (s1 - s0) - 0.45, eaves + 1.3 + row * 2.7];
      glass += `M${fx(x)} ${fx(y)}h.9v1.500h-.9Z`;
      shut += `M${fx(x - 0.55)} ${fx(y)}h.45v1.500h-.45ZM${fx(x + 1)} ${fx(y)}h.45v1.500h-.45Z`;
    }
  glass += `M${fx(x0 + g / 2 - 0.4)} ${fx(eaves + 1)}h.8v1.300h-.8Z`;
  return (
    `<path d="M${fx(s0)} ${y0}V${fx(eaves)}H${fx(s1)}V${y0}Z" style="fill:${sun ? dim : lit}"/>` +
    `<path d="M${fx(x0)} ${y0}V${fx(eaves)}L${fx(x0 + g / 2)} ${fx(ridge)}L${fx(x0 + g)} ${fx(eaves)}V${y0}Z" style="fill:${sun ? lit : dim}"/>` +
    `<path d="${shut}" style="fill:${VILLAGE.shutters[(i * 3) % 4]}"/><path d="${glass}" style="fill:#8f7f8f"/>` +
    // the roof: the slope we see, the edge over the gable, and the shade under the eaves
    `<path d="M${fx(s0)} ${fx(eaves + 0.35)}H${fx(s1)}" style="stroke:${dark};stroke-opacity:.45;stroke-width:.8"/>` +
    `<path d="M${fx(x0 + g / 2)} ${fx(ridge)}H${fx(far)}L${fx(sun ? s0 - 0.6 : s1 + 0.6)} ${fx(eaves)}H${fx(sun ? s1 + 0.2 : s0 - 0.2)}Z" style="fill:${sun ? shade : tile}"/>` +
    `<path d="M${fx(x0 - 0.5)} ${fx(eaves + 0.3)}L${fx(x0 + g / 2)} ${fx(ridge)}L${fx(x0 + g + 0.5)} ${fx(eaves + 0.3)}" style="fill:none;stroke:${sun ? tile : dark};stroke-width:.8;stroke-linejoin:round"/>` +
    (i % 4 === 1
      ? `<path d="M${fx(s0 + (s1 - s0) * 0.6)} ${fx(ridge + 1)}v-2.200h1.200v2.200Z" style="fill:${dim}"/>`
      : '')
  );
}

// Where they stand, from the top of the hill down: see villageHouse.
const VILLAGE_HOUSES = [
  [2, 21.5, 10, 7],
  [-17, 19.5, 9, 6.5],
  [11, 17, 9, 6.5],
  [-9.5, 17.5, 8, 5.6],
  [-24, 14, 9, 6],
  [-14.5, 12.5, 9, 6.5],
  [-3, 14, 9.5, 7],
  [7, 12, 9, 6],
  [17, 12.5, 8.5, 6],
  [-30, 8.5, 8.5, 5.4],
  [-21, 7.5, 8.5, 6],
  [-10, 8, 9.5, 6],
  [1.5, 7.5, 9.5, 6.2],
  [13, 7, 9, 5.8],
  [23, 7, 8, 5],
];

/** A village on its hill a long way off, `w` px across, the foot of the hill at (x, y): houses one over another up to a church with its bell tower, a wall round them, and a road up to its gate. */
function hillVillage(r, x, y, w) {
  const [[LIT, DIM]] = VILLAGE.walls;
  // trees all over the hill: those higher up are behind the houses
  let [behind, trees] = ['', ''];
  for (let i = 0; i < 26; i++) {
    const a = -46 + i * 3.7 + between(r, -1, 1);
    const up = (1 - (a / 50) ** 2) * between(r, 3, 15) + 1;
    const tree = oval(a, -up, between(r, 1.6, 2.8), between(r, 1.3, 2.2));
    if (up > 5.5 && Math.abs(a) < 34) behind += tree;
    else trees += tree;
  }
  /** Cypresses on the hill: [foot across, foot up, height] each. */
  const dark = [
    [-34, 6, 8],
    [-31.8, 6.5, 6],
    [21.5, 17, 7],
    [33.5, 5, 7.5],
    [-19.5, 19.5, 7],
  ]
    .map(
      ([a, b, h]) =>
        `M${a} ${-b - h}Q${fx(a + h * 0.2)} ${fx(-b - h * 0.3)} ${a} ${-b}Q${fx(a - h * 0.2)} ${fx(-b - h * 0.3)} ${a} ${-b - h}Z`
    )
    .join('');
  // the wall round the foot of the village, with its gate and two round towers
  const wall =
    `<path d="M-35 -3.500L-33 -9.500Q-2 -7 31 -8.500L34 -3Q0 -1.500 -35 -3.500Z" style="fill:${DIM}"/><path d="M-4 -2.400V-7.600Q14 -7.600 31 -8.500L34 -3Q16 -2 -4 -2.400Z" style="fill:#efdfca"/>` +
    '<path d="M-28 -5.500h3M-20 -4.600h3M-12 -6h3M8 -4.400h3M16 -6h3M23 -4.600h3" style="stroke:#c4ad98;stroke-width:.6;stroke-linecap:round"/>' +
    [-35, 30.5]
      .map(
        (a) =>
          `<path d="M${a} -2V-11.500H${a + 5}V-2Z" style="fill:${DIM}"/><path d="M${a + 2} -2V-11.500H${a + 5}V-2Z" style="fill:${LIT}"/><path d="M${a - 0.8} -11.300L${a + 2.5} -15L${a + 5.8} -11.300Z" style="fill:${VILLAGE.roof[1]}"/>`
      )
      .join('') +
    `<path d="${archway(-2.6, -2.2, 5, 6)}" style="fill:${LIT}"/><path d="${archway(-1.7, -2.2, 3.2, 4.6)}" style="fill:#8f7f8f"/>`;
  // the church: its nave with a round window, and its tower, with a clock, and a bell in an iron cage on top
  const church =
    `<path d="M-15 -22V-31.500L-10.500 -34.500L-6 -31.500V-22Z" style="fill:${DIM}"/><path d="M-10.500 -34.500H-3V-31.500H-6Z" style="fill:${VILLAGE.roof[0]}"/><path d="M-15.600 -31.200L-10.500 -34.700L-5.600 -31.200" style="fill:none;stroke:${VILLAGE.roof[2]};stroke-width:.9"/><circle cx="-10.500" cy="-29.600" r="1.300" style="fill:#8f7f8f"/>` +
    `<path d="M-6 -20V-41.500H1V-20Z" style="fill:${DIM}"/><path d="M-3.500 -20V-41.500H1V-20Z" style="fill:${LIT}"/>` +
    `<path d="M-6.800 -41.500H1.800M-6.300 -34H1.300" style="stroke:#cdb49e;stroke-width:1.1"/>` +
    `<path d="${archway(-3.6, -35.2, 2.4, 4.8)}" style="fill:#8f7f8f"/><circle cx="-2.400" cy="-31.200" r="1.500" style="fill:#fffaf0;stroke:#a58f94;stroke-width:.4"/><path d="M-2.400 -31.200V-32.200M-2.400 -31.200H-1.700" style="stroke:#6f6070;stroke-width:.35"/>` +
    '<path d="M-5 -42V-45.500Q-5 -49 -2.500 -49.500Q0 -49 0 -45.500V-42M-3.300 -42V-46Q-3.300 -48.500 -2.500 -49.500Q-1.700 -48.500 -1.700 -46V-42M-5 -45.200H0M-2.500 -49.500V-52.500M-3.400 -51.500H-1.600" style="fill:none;stroke:#8a7a86;stroke-width:.5"/><path d="M-3.400 -43.200Q-3.300 -45.400 -2.500 -45.400Q-1.700 -45.400 -1.600 -43.200Z" style="fill:#c99a4e"/>';
  return put(
    '<path d="M-52 2C-40-2-34-12-24-18C-14-24 12-25 22-18C33-11 40-2 52 2Z" style="fill:#a9ae9c"/><path d="M4-23C14-23 18-21 22-18C33-11 40-2 52 2H18C16-6 12-16 4-23Z" style="fill:#b7bba4"/>' +
      church +
      `<path d="${behind}" style="fill:#8a9a80"/>` +
      VILLAGE_HOUSES.map(villageHouse).join('') +
      `<path d="${dark}" style="fill:#76886f"/>` +
      wall +
      // the road up to the gate, and trees below the wall
      '<path d="M-1.700 -2.200Q-2 -1 4 -.400T12 2H4Q2 1 -3 .600T1.500 -2.200Z" style="fill:#e2d6bb"/>' +
      `<path d="${trees}" style="fill:#8a9a80"/>`,
    x,
    y,
    w / 104
  );
}

/** An olive tree standing on (0, 0), about 40 across and 34 high. */
const OLIVE =
  '<path d="M-3 0C-1-6-4-10-6-15L-3-16L0-11L4-17L7-16C4-10 2-6 4 0Z" style="fill:#8a7460"/>' +
  '<path d="M-19-17C-21-24-14-29-9-27C-6-34 6-35 9-28C15-30 21-24 18-18C16-13 8-13 4-15C-1-12-6-13-8-15C-12-12-18-13-19-17Z" style="fill:#7f9176"/><path d="M-18-20C-18-25-13-28-9-26C-6-32 4-33 7-27C11-28 15-25 14-22C9-24 6-21 2-22C-3-19-8-20-10-21C-13-18-16-18-18-20Z" style="fill:#a3b394"/>';

// The far rows run together into one colour, so a bush is only drawn from here on (0 is the horizon, 1 the bottom of the window).
const BUSHES_FROM = 0.085;

/** A bush of lavender in flower, its foot at (0, 0), 20 across and 17 high: leaves below, and stalks in every direction, light on the side the sun is. */
function lavenderBush(r) {
  const tones = { '#5f45a8': '', '#7455bd': '', '#8b6dd0': '', '#a68be2': '', '#c0aaf0': '' };
  const names = Object.keys(tones);
  let stems = '';
  const n = 62;
  for (let i = 0; i < n; i++) {
    const a = -82 + 164 * ((i * 0.618) % 1) + between(r, -2, 2);
    const long = between(r, 10.5, 15.5) * (1 - Math.abs(a) / 420);
    const [x0, y0] = go(0, -0.5, a, long * 0.36);
    const [x1, y1] = go(0, -0.5, a, long * between(r, 0.66, 0.72));
    const [x2, y2] = go(0, -0.5, a, long);
    stems += `M${fx(x0)} ${fx(y0)}L${fx(x1)} ${fx(y1)}`;
    const lit = Math.min(4, Math.max(0, Math.round(2 + (a / 82) * 1.7 + between(r, -0.75, 0.75))));
    tones[names[lit]] += `M${fx(x1)} ${fx(y1)}L${fx(x2)} ${fx(y2)}`;
  }
  return (
    `<ellipse cx="-2" cy=".600" rx="11.500" ry="3" style="fill:#4a3a72;fill-opacity:.35"/><path d="M-8.500 1C-12.500-4-8-11.500 0-11.500C8-11.500 12.500-4 8.500 1Q0 3-8.500 1Z" style="fill:#6e55b3"/><path d="M1-11.500C8-11.500 12.500-4 8.500 1Q6 1.600 3.500 1.900C7-4 6-9 1-11.500Z" style="fill:#8468c8"/><path d="M-7.500 1.200C-9-2.500-6-4.500 0-4.500C6-4.500 9-2.500 7.500 1.200Q0 2.900-7.500 1.200Z" style="fill:#7d8f6e"/>` +
    `<g style="fill:none;stroke-linecap:round"><path d="${stems}" style="stroke:#8b9f79;stroke-width:.35"/>${Object.entries(
      tones
    )
      .map(([c, d]) => `<path d="${d}" style="stroke:${c};stroke-width:1.050"/>`)
      .join('')}</g>`
  );
}

// The bicycle's shadow on flat ground, laid down towards us and to the left, as the evening
// sun is behind it on the right. (Light comes through the weave of its basket.)
const BICYCLE_SHADOW =
  '<g transform="matrix(1 0 .34 -.5 0 0)" style="opacity:.45;fill:none;stroke:#4a3a72;stroke-width:4;stroke-linecap:round;stroke-linejoin:round"><path d="M-57-22A21 21 0 1 1-15-22A21 21 0 1 1-57-22M16-22A21 21 0 1 1 58-22A21 21 0 1 1 16-22M-36-22L-4-22L-15-56M-58-49H-26M-54-49L-38-24M-36-22L-13-49M-4-22L27-52M-13-46C2-44 15-46 28-55M37-22L27-60C26-66 28-69 24-70L12-66M-10-32L2-12M-1-12H6M-14-32H-7M-22-60H-6M45-56L27-70M45-56L35-77M45-56V-79M45-56L55-77M45-56L62-69"/><path d="M30-57H60L55-38H35ZM32-50.500H58M34-44H56M37.500-57L40-38M45-57V-38M52.500-57L50-38" style="stroke-width:2.200"/></g>';

/**
 * Some stalks of lavender that something has bent, in a bush's units (lavenderBush). list:
 * [x, y, long, a, b, u] each: where it grows from, how long it is, the direction it sets off
 * in and the one it ends up in, and how far along it its flowers begin (0 to 1).
 */
function bentStalks(r, list) {
  const tones = { '#5f45a8': '', '#7455bd': '', '#8b6dd0': '', '#a68be2': '', '#c0aaf0': '' };
  const names = Object.keys(tones);
  let stems = '';
  for (const [x, y, long, a, b, u] of list) {
    const [mx, my] = go(x, y, a, long / 2);
    const [ex, ey] = go(mx, my, b, long / 2);
    // (the curve, cut in two where its flowers begin)
    const cut = (p, q) => p + (q - p) * u;
    const [ax, ay, bx, by] = [cut(x, mx), cut(y, my), cut(mx, ex), cut(my, ey)];
    const [cx, cy] = [cut(ax, bx), cut(ay, by)];
    stems += `M${fx(x)} ${fx(y)}Q${fx(ax)} ${fx(ay)} ${fx(cx)} ${fx(cy)}`;
    const lit = Math.min(4, Math.max(0, Math.round(2 + (b / 90) * 1.5 + between(r, -0.9, 0.9))));
    tones[names[lit]] += `M${fx(cx)} ${fx(cy)}Q${fx(bx)} ${fx(by)} ${fx(ex)} ${fx(ey)}`;
  }
  return (
    `<path d="${stems}" style="stroke:#8b9f79;stroke-width:.42"/>` +
    Object.entries(tones)
      .map(([c, d]) => (d ? `<path d="${d}" style="stroke:${c};stroke-width:1.050"/>` : ''))
      .join('')
  );
}

/**
 * The lavender that a wheel standing in it has pushed down and aside, for in front of the
 * wheel, about its foot (0, 0), in a bush's units. R: the wheel's radius; out: the side with
 * room for long stalks (-1 or 1), as on the other one they'd be in front of the pedals.
 */
function bentLavender(r, R, out) {
  const low = [];
  const long = [];
  for (const side of [-1, 1]) {
    // beside the tyre, from where it stands (u = 0) out to the sides of the wheel (1): the
    // nearer to it, the flatter
    for (let i = 12; i >= 0; i--) {
      const u = i / 12;
      low.push([
        side * R * (0.05 + (side === out ? 0.95 : 0.8) * u),
        between(r, -0.2, 1),
        R * (1.3 + 0.5 * u) * between(r, 0.84, 1.12) * (side === out ? 1 : 0.68),
        side * (40 - 36 * u + between(r, -7, 7)),
        side * (112 - 52 * u + between(r, -14, 12)),
        0.7,
      ]);
    }
    // longer ones that arch right over, their tips hanging
    const n = side === out ? 7 : 3;
    for (let i = 0; i < n; i++) {
      const u = (i + between(r, 0.1, 0.9)) / n;
      long.push([
        side * R * (0.25 + 0.8 * u),
        between(r, 0, 1),
        R * (side === out ? 1.9 + 0.75 * u : 1.35 + 0.25 * u) * between(r, 0.92, 1.08),
        side * (24 - 20 * u),
        side * between(r, 100, 134),
        0.76,
      ]);
    }
  }
  // in front of it, parted: the ones in the middle are the shortest
  for (let i = 0; i < 12; i++) {
    const u = ((i * 0.618) % 1) * 2 - 1;
    low.push([
      u * R * 0.85,
      between(r, 0.6, 1.1) + 0.6 * (1 - u * u),
      R * (0.55 + 0.5 * Math.abs(u)) * between(r, 0.8, 1.25),
      u * 26 + between(r, -14, 14),
      u * 74 + between(r, -20, 20),
      0.66,
    ]);
  }
  // the leaves about its foot
  let leaves = '';
  for (let i = 0; i < 26; i++) {
    const u = (i / 25) * 2 - 1;
    const x = u * R * 0.85;
    const a = u * 72 + between(r, -14, 14);
    const points = [go(x, 1, a - 90, 0.32), go(x, 1, a, R * between(r, 0.5, 0.95)), go(x, 1, a + 90, 0.32)];
    leaves += `M${points.map((p) => p.map(fx).join(' ')).join('L')}Z`;
  }
  return (
    `<ellipse cx="-1.500" cy="1.200" rx="${fx(R * 1.35)}" ry="1.700" style="fill:#4a3a72;fill-opacity:.35"/>` +
    `<path d="M${fx(-R)} 1C${fx(-R * 0.75)} 0 ${fx(-R * 0.55)} ${fx(-R * 0.5)} 0 ${fx(-R * 0.5)}C${fx(R * 0.55)} ${fx(-R * 0.5)} ${fx(R * 0.75)} 0 ${fx(R)} 1Q0 2.800 ${fx(-R)} 1Z" style="fill:#7d8f6e"/>` +
    `<g style="fill:none;stroke-linecap:round"><path d="${leaves}" style="fill:#8b9f79"/>${bentStalks(r, low)}${bentStalks(r, long)}</g>`
  );
}

/**
 * The bicycle where it stands in the field (as lavenderField has it): a bush behind each
 * wheel, and in front of it the lavender that it has bent.
 */
function bicycleAmongLavender({ x, y, k, gap }) {
  const r = seeded(21);
  const s = (gap * 0.8) / 20; // (a bush's scale there)
  const wheels = [
    [x - 36 * k, -1],
    [x + 37 * k, 1],
  ];
  const behind = wheels.map(
    ([wx, out], i) =>
      `<use href="#lav-bush${i}" transform="translate(${fx(wx + out * s)} ${fx(y - s * 0.4)}) scale(${fx(s * 0.9)} ${fx(s * 0.94)})"/>`
  );
  const front = wheels.map(([wx, out]) => put(bentLavender(r, (21 * k) / s, out), wx, y, s));
  return behind.join('') + put(BICYCLE, x, y, k) + front.join('');
}

/** How far apart the rows of a field are at its front edge (H, hz and M as lavenderField has them). */
const rowGap = (H, hz, M) => Math.min(M * 0.34, (H - hz) * 0.44);

/**
 * A field of lavender from the horizon (hz) down to H: rows of bushes running
 * to a point on it (vx), smaller and smaller, with bare earth between them. M
 * sets how far apart they are. bicycle: one standing in it, if there is one:
 * { x, y, k: its scale, gap: how far apart the rows are there, right: the row
 * that its front wheel is in (its other one is in the row before) }.
 */
function lavenderField(r, W, H, hz, M, vx, bicycle) {
  const deep = H - hz;
  const row = rowGap(H, hz, M);
  /** A row's middle, or a place beside it, t of the way down the field. */
  const at = (i, t) => vx + (i + 0.5) * row * t;
  // far off: each row a strip of colour with a side in the light and one in the shade
  const strips = { '#8568c9': '', '#ab91e6': '', '#6b50b0': '' };
  const far = BUSHES_FROM * 1.5;
  const reach = Math.ceil(Math.max(vx, W - vx) / (row * 0.03));
  for (let i = -Math.min(reach, 60); i < Math.min(reach, 60); i++) {
    /** The part of the row between a and b of its width (-.5 to .5). */
    const wedge = (a, b, c) =>
      (strips[c] +=
        `M${fx(vx)} ${fx(hz)}L${fx(at(i + a, far))} ${fx(hz + deep * far)}H${fx(at(i + b, far))}Z`);
    wedge(-0.4, 0.4, '#8568c9');
    wedge(0.1, 0.4, '#ab91e6');
    wedge(-0.4, -0.16, '#6b50b0');
  }
  // from there on: bushes, one behind another, each row of them down to the bottom
  const looks = 5;
  let kinds = '';
  for (let k = 0; k < looks; k++) kinds += `<g id="lav-bush${k}">${lavenderBush(r)}</g>`;
  let bushes = '';
  let stood = !bicycle;
  const step = 1 + (0.24 * row) / deep; // (from one bush to the next)
  for (let t = BUSHES_FROM; t < 1.12; t *= step) {
    const s = (row * t * 0.8) / 20;
    const y = hz + deep * t;
    if (!stood && y > bicycle.y) {
      bushes += bicycleAmongLavender(bicycle);
      stood = true;
    }
    for (let i = Math.floor(-vx / (row * t)) - 1; i <= (W - vx) / (row * t) + 1; i++) {
      const x = at(i, t);
      const k = s * between(r, 0.92, 1.1);
      const [look, dx, narrow] = [
        Math.floor(r() * looks),
        row * t * between(r, -0.03, 0.03),
        r() < 0.5 ? 1 : 0.94,
      ];
      let [aside, press] = [0, 1]; // (how far it stands to the side, and how much of its height it keeps)
      if (bicycle && (i === bicycle.right || i === bicycle.right - 1)) {
        const near = (y - bicycle.y) / bicycle.gap; // (how far in front of the bicycle it is)
        // beside the bicycle the rows stand back a little
        if (near > -0.5) aside = (i === bicycle.right ? 1 : -1) * row * t * 0.08 * Math.min(1, 1 + near * 2);
        // and the lavender in front of its wheels is lower, so that it hides only their bottom quarter
        if (near > 0) press = Math.min(1, (y - bicycle.y + bicycle.k * 11) / (k * 16));
        // (The first bush at the window's edge is the last one: only the top of another would show, a flat patch of flowers.)
        if (near > 0 && hz + (deep * t) / step >= H) press = 0;
      }
      if (press > 0.5)
        bushes += `<use href="#lav-bush${look}" transform="translate(${fx(x + dx + aside)} ${fx(y)}) scale(${(k * narrow).toFixed(3)} ${(k * press).toFixed(3)})"/>`;
    }
  }
  // stones in the earth
  let stones = '';
  for (let i = 0; i < 60; i++) {
    const t = between(r, 0.2, 1);
    stones += oval(
      at(Math.floor(between(r, -5, 5)) + 0.5 + between(r, -0.1, 0.1), t),
      hz + deep * t,
      M * 0.008 * t,
      M * 0.004 * t
    );
  }
  return (
    `<defs><linearGradient id="lavender-soil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b7a3dc"/><stop offset=".12" stop-color="#b9a4c4"/><stop offset=".5" stop-color="#c9b2a6"/><stop offset="1" stop-color="#c2a690"/></linearGradient>` +
    `<linearGradient id="lavender-haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cdb9ee" stop-opacity=".9"/><stop offset="1" stop-color="#cdb9ee" stop-opacity="0"/></linearGradient>${kinds}</defs>` +
    `<rect y="${fx(hz)}" width="${fx(W)}" height="${fx(deep)}" style="fill:url(#lavender-soil)"/><path d="${stones}" style="fill:#e6d6c4"/>` +
    (bicycle ? put(BICYCLE_SHADOW, bicycle.x, bicycle.y, bicycle.k) : '') +
    Object.entries(strips)
      .map(([c, d]) => `<path d="${d}" style="fill:${c}"/>`)
      .join('') +
    bushes +
    // haze over the far end
    `<rect y="${fx(hz - 1)}" width="${fx(W)}" height="${fx(deep * 0.2)}" style="fill:url(#lavender-haze)"/>`
  );
}

/** A bicycle standing on (0, 0), about 124 across and 84 high, facing right, its front basket full of lavender. */
const BICYCLE = (() => {
  const tones = [LAV.deep, LAV.mid, LAV.light, LAV.pale];
  /** A wheel with its hub at (x, -22). */
  const wheel = (x) => {
    let spokes = '';
    for (let i = 0; i < 9; i++) {
      const [a, b] = [go(x, -22, i * 20 + 4, 20.5), go(x, -22, i * 20 + 184, 20.5)];
      spokes += `M${a.map(fx).join(' ')}L${b.map(fx).join(' ')}`;
    }
    return `<circle cx="${x}" cy="-22" r="21" style="fill:none;stroke:#4a4458;stroke-width:3"/><circle cx="${x}" cy="-22" r="18.600" style="fill:none;stroke:#e8e2ea;stroke-width:1.500"/><path d="${spokes}" style="stroke:#a9a3b4;stroke-width:.5"/><circle cx="${x}" cy="-22" r="2.600" style="fill:#8a8496"/>`;
  };
  let bunch = '';
  const spikes = ['', '', '', ''];
  for (let i = 0; i < 19; i++) {
    const a = -52 + (104 * i) / 18;
    const long = 18 + ((i * 7) % 5) * 1.7;
    const [x1, y1] = go(45, -56, a, long * 0.55);
    bunch += `M45-56L${fx(x1)} ${fx(y1)}`;
    spikes[(i * 3) % 4] += `M${fx(x1)} ${fx(y1)}L${go(45, -56, a, long).map(fx).join(' ')}`;
  }
  let weave = '';
  for (let k = 0; k < 4; k++) weave += `M${31 + k * 0.9} ${-54 + k * 4}H${59 - k * 0.9}`;
  for (let k = 0; k < 7; k++) weave += `M${32 + k * 4.3}-56L${35 + k * 3.35}-40`;
  return (
    `${wheel(-36)}${wheel(37)}` +
    // mudguards, rack, frame, fork, chain and pedals
    '<path d="M-60-26A24 24 0 0 1-17-38M20-40A24 24 0 0 1 59-33" style="fill:none;stroke:#5fa8a0;stroke-width:2.600;stroke-linecap:round"/><path d="M-58-49H-26M-54-49L-38-24M-36-49V-24" style="fill:none;stroke:#8a8496;stroke-width:1.700;stroke-linecap:round"/>' +
    '<path d="M-36-22L-4-22L-15-56M-36-22L-13-49M-4-22L27-52M-13-46C2-44 15-46 28-55" style="fill:none;stroke:#5fa8a0;stroke-width:3.400;stroke-linejoin:round;stroke-linecap:round"/><path d="M37-22C35-34 32-44 27-60" style="fill:none;stroke:#5fa8a0;stroke-width:3.400;stroke-linecap:round"/><path d="M-36-22.500C-24-24-12-26-4-25M-36-20C-24-19.500-12-18-4-18.500" style="fill:none;stroke:#6a6478;stroke-width:1.100"/><circle cx="-4" cy="-22" r="5" style="fill:none;stroke:#6a6478;stroke-width:2.200"/><path d="M-4-22L2-12M-1-12H6M-4-22L-10-32M-14-32H-7" style="stroke:#4a4458;stroke-width:2;stroke-linecap:round"/>' +
    // saddle, handlebars, bell
    '<path d="M-24-61C-20-65-8-63-3-59.500C-8-56-21-55-24-61Z" style="fill:#a8683f"/><path d="M-23.500-62C-19-65-9-63-4-60.500C-10-60-19-60-23.500-62Z" style="fill:#c98a5c"/><path d="M27-60C26-66 28-69 24-70.500C20-71.500 16-69 13-67" style="fill:none;stroke:#8a8496;stroke-width:2.400;stroke-linecap:round"/><path d="M19-70L12-66.500" style="stroke:#a8683f;stroke-width:4;stroke-linecap:round"/><circle cx="26.500" cy="-71" r="2" style="fill:#e2b04a"/>' +
    // the basket and what's in it
    `<path d="${bunch}" style="stroke:#8b9f79;stroke-width:1.300"/><g style="stroke-width:3.400;stroke-linecap:round">${spikes.map((d, i) => `<path d="${d}" style="stroke:${tones[i]}"/>`).join('')}</g>` +
    `<path d="M30-57H60L55-38H35Z" style="fill:#d9ae74"/><path d="M50-57H60L55-38H48Z" style="fill:#bd9058"/><path d="${weave}" style="stroke:#a87a45;stroke-width:.9"/><path d="M29-57.500H61" style="stroke:#e9c795;stroke-width:3;stroke-linecap:round"/><path d="M37-57Q45-49 54-57" style="fill:none;stroke:#fffaf0;stroke-width:2.200"/><path d="M45-53L41-46M45-53L49-46" style="stroke:#fffaf0;stroke-width:1.800;stroke-linecap:round"/>`
  );
})();

/** A swallow gliding, seen from below, in a 40 x 22 box. */
const SWALLOW =
  '<svg viewBox="0 0 40 22"><path d="M1 7C8 3 14 4 18 8Q20 6 22 8C26 4 32 3 39 7C32 7 27 10 23.500 13.500L28 21L20.500 16.500L13 21L16.500 13.500C13 10 8 7 1 7Z" style="fill:#4a4a74"/><path d="M18.500 9.500Q20 8 21.500 9.500L21 14.500L20.300 15.500L19 14.500Z" style="fill:#f0dcd2"/></svg>';

// Half of a heart, from its point to the dip at the top, as dots in parts of its box: the trail of the bee that flies it.
// (Its flight is lavender-heart in the css.)
const HEART = [
  [0.477, 0.933],
  [0.418, 0.845],
  [0.347, 0.768],
  [0.272, 0.695],
  [0.196, 0.623],
  [0.124, 0.547],
  [0.06, 0.462],
  [0.014, 0.365],
  [0.001, 0.256],
  [0.028, 0.151],
  [0.091, 0.066],
  [0.178, 0.013],
  [0.277, 0.001],
  [0.372, 0.033],
  [0.447, 0.105],
  [0.493, 0.202],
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
 * A <div> of a scene, as HTML (lavender.css places it absolutely). `cls`: its classes;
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
const screen = (inner, cls = 'lavender-full') =>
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

/** A line of hills across a box w x h px, about `up` px over the horizon hz, its waves `amp` px high, in the colour c. Another `p` is another line. */
function ridgeLine(w, h, hz, up, amp, p, c) {
  const pts = [];
  for (let i = 0; i <= 12; i++)
    pts.push([
      (w * i) / 12,
      hz - up - amp * (0.6 * Math.sin(i * 0.62 + p) + 0.4 * Math.sin(i * 1.4 + p * 2)),
    ]);
  return land(pts, w, h, c);
}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="lavender ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#cfdaf3, #e9e4f5 55%, #fbece0)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'plant', name: { en: 'Lavender', es: 'Lavanda' }, draw: (s) => lavenderPlant(s) },
  { id: 'bicycle', name: { en: 'Bicycle', es: 'Bicicleta' }, draw: (s) => bicycle(s) },
  {
    id: 'field',
    name: { en: 'Lavender field', es: 'Campo de lavanda' },
    fills: true,
    wide: true,
    draw: (w, h) => field(w, h),
  },
  { id: 'bee', name: { en: 'Bee', es: 'Abeja' }, draw: (s) => bee(s) },
  { id: 'village', name: { en: 'Hilltop village', es: 'Pueblo en la colina' }, draw: (s) => village(s) },
  { id: 'farm', name: { en: 'Farmhouse', es: 'Casa de campo' }, draw: (s) => farm(s) },
  { id: 'cypress', name: { en: 'Cypress', es: 'Ciprés' }, draw: (s) => cypressTree(s) },
  {
    id: 'countryside',
    name: { en: 'Hills of Provence', es: 'Colinas de Provenza' },
    fills: true,
    wide: true,
    draw: (w, h) => countryside(w, h),
  },
  { id: 'olive', name: { en: 'Olive tree', es: 'Olivo' }, draw: (s) => oliveTree(s) },
  { id: 'cloud', name: { en: 'Cloud', es: 'Nube' }, draw: (s) => cloud(s) },
  {
    id: 'tall-lavender',
    name: { en: 'Tall lavender', es: 'Lavanda alta' },
    fills: true,
    wide: true,
    draw: (w, h) => tallLavender(w, h),
  },
  { id: 'swallow', name: { en: 'Swallow', es: 'Golondrina' }, draw: (s) => swallow(s) },
  { id: 'bud', name: { en: 'Bud', es: 'Capullo' }, draw: (s) => bud(s) },
  {
    id: 'buds',
    name: { en: 'Buds on the wind', es: 'Capullos al viento' },
    fills: true,
    draw: (w, h) => budsOnTheWind(w, h),
  },
];
