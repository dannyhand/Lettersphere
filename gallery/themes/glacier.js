/*! Glacier, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// An iceberg seen above and below the water, with a glacier and mountains
// behind it, a family of penguins on a floe, a seal on another, a humpback and
// her calf passing under the ice, and snow. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and glacier.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="glacier.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, penguin } from './glacier.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = penguin(160); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, iceberg, penguin, penguinsOnIce, iceFloe,
// whale, divingPenguin, seal, shoal, mountains, glacierWall, snow, snowflake,
// bubbles.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(28), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="glacier glacier-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Glacier: an iceberg seen above and below the water, a glacier's wall and
 * mountains behind it, a family of penguins on one floe and a seal on
 * another, a humpback and her calf passing, a penguin diving, snow, and a
 * low sun with a ring round it.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const wy = H * (wide ? 0.5 : 0.575); // the waterline
  const down = (y) => fx((wy / H) * 100 * y); // a height in the sky as a % of the window: 1 is the waterline
  const [sx, sy] = [W * (wide ? 0.27 : 0.25), wy * (wide ? 0.27 : 0.3)]; // the sun, and how big it is and the ring round it
  const halo = M * (wide ? 0.2 : 0.22);
  /** A round of light about the sun: its colours, each with how far out it goes (px). */
  const about = (...stops) =>
    `radial-gradient(circle at ${fx(sx)}px ${fx(sy)}px, ${stops.map(([c, q]) => `${c} ${fx(q)}px`).join(', ')})`;
  let h =
    defs(
      lin('glacier-sea', [
        [0, '#9fd9ee'],
        [0.18, '#6fbfe3'],
        [0.55, '#3f8fcb'],
        [1, '#2a62a8'],
      ]) +
        lin('glacier-shaft', [
          [0, '#ffffff', 0.17],
          [1, '#ffffff', 0],
        ])
    ) +
    el('glacier-glow', {
      background: [
        about(
          ['#fffef6', 0],
          ['#fffef6', M * 0.042],
          ['rgba(255, 250, 226, 0.8)', M * 0.05],
          ['rgba(255, 246, 214, 0.45)', M * 0.12],
          ['rgba(255, 246, 214, 0)', M * 0.5]
        ),
        about(
          ['transparent', halo * 0.86],
          ['rgba(255, 244, 228, 0.3)', halo * 0.95],
          ['rgba(255, 255, 255, 0.5)', halo],
          ['transparent', halo * 1.14]
        ),
        `linear-gradient(#b5d7f2, #d3e7f7 ${down(0.5)}%, #f3f3f1 ${down(0.95)}%, #f3f3f1)`,
      ].join(', '),
    });
  // mountains, far ones first: [x, half as wide as this, height (of M), haze]
  let far = '';
  for (const [x, w, t, haze] of wide
    ? [
        [0.19, 0.4, 0.31, 0.5],
        [0.52, 0.42, 0.36, 0.5],
        [0.84, 0.36, 0.3, 0.5],
        [0.05, 0.4, 0.42, 0.08],
        [0.31, 0.26, 0.24, 0.16],
        [0.72, 0.32, 0.32, 0.12],
        [0.96, 0.42, 0.44, 0.05],
      ]
    : [
        [0.2, 0.36, 0.33, 0.5],
        [0.6, 0.4, 0.38, 0.5],
        [0, 0.4, 0.42, 0.08],
        [0.36, 0.26, 0.23, 0.16],
        [0.78, 0.3, 0.29, 0.12],
        [1.02, 0.36, 0.44, 0.05],
      ])
    far += snowyPeak(r, W * x, wy, M * w, M * t, haze);
  // the glacier's wall, coming down to the sea between them
  far += iceWall(r, W, wy, M);
  // the sea, seen from the side
  far += `<rect x="0" y="${fx(wy)}" width="${fx(W)}" height="${fx(H - wy)}" style="fill:url(#glacier-sea)"/>`;
  h += strip(W, H, far, wy - M * 0.48);
  // light from the sun going down into the blue, in two sets that brighten in turn
  const shafts = ['', ''];
  [
    [0.04, 0.09, 0.16],
    [0.3, 0.07, 0.17],
    [0.74, 0.11, 0.18],
    [0.94, 0.07, 0.2],
  ].forEach(([x, w, t], i) => {
    // (each one is four, one inside the other, so that its edges are soft)
    for (const k of [1.25, 0.95, 0.65, 0.35])
      shafts[i % 2] += poly(
        [
          [W * x - M * w * 0.4 * k, wy],
          [W * x + M * w * 0.4 * k, wy],
          [W * x + M * (t + w * k), H],
          [W * x + M * (t - w * k), H],
        ],
        'fill:url(#glacier-shaft)'
      );
  });
  shafts.forEach((s, i) => {
    h += band(
      W,
      H,
      'glacier-pulse',
      { '--o': 1, '--rs': 0.8, '--d': '9s', '--delay': `${-i * 4.5}s` },
      s,
      wy
    );
  });
  // the iceberg: a white peak above, and nine tenths of it below
  const bx = W * 0.5;
  const bw = wide ? H * 0.52 : W * 0.44;
  const up = M * (wide ? 0.27 : 0.25);
  const deep = (H - wy) * (wide ? 0.86 : 0.9);
  h += strip(W, H, berg(r, bx, wy, bw, up, deep, M * 0.012), wy - up * 1.2);
  layout.glacier = { wy, up, bx, bw };
  // the humpback and her calf, crossing under the ice now and then, and a shoal
  // (smaller on a tablet and in a square window, where the water's less deep, to keep them all apart)
  const fit = wide ? 1 : Math.max(0.7, Math.min(1, H / W / 1.6));
  const ns = M * (wide ? 0.4 : 0.42 * fit);
  h += el(
    'glacier-pass',
    {
      top: `${fx(H * (wide ? 0.82 : 0.87) - ns * 0.22)}px`,
      width: `${fx(ns)}px`,
      height: `${fx(ns * 0.44)}px`,
      '--from': `${fx(-ns * 1.3)}px`,
      '--to': `${fx(W + ns * 0.4)}px`,
      '--d': `${fx(20 + (W / M) * 8)}s`,
      '--delay': `${wide ? -19 : -13}s`,
    },
    humpback(ns) +
      `<div class="glacier-calf" style="left:${fx(-ns * 0.09)}px;top:${fx(-ns * 0.1)}px">${humpback(ns * 0.42)}</div>`
  );
  h += sprite(
    'glacier-float',
    W * 0.01,
    H * (wide ? 0.585 : 0.69),
    M * 0.27 * fit,
    M * 0.14 * fit,
    `0 0 ${fx(M * 0.27)} ${fx(M * 0.14)}`,
    smallShoal(r, M),
    {
      '--dx': `${fx(M * 0.13)}px`,
      '--dy': `${fx(M * 0.03)}px`,
      '--d': '7s',
      '--delay': '-2s',
    }
  );
  // a penguin that comes through after the fish now and then
  const ds = M * 0.36 * fit;
  h += sprite(
    'glacier-dive',
    0,
    wy + (H - wy) * (wide ? 0.2 : 0.24),
    ds,
    ds * 0.2,
    '-120 -15 150 30',
    WAKE + DIVER,
    {
      '--from': `${fx(-ds * 1.1)}px`,
      '--span': `${fx(W + ds * 1.2)}px`,
      '--dy': `${fx(M * 0.05)}px`,
      '--d': `${fx(11 + (W / M) * 4)}s`,
    }
  );
  // bubbles on their way up
  for (let i = 0; i < 5; i++) {
    const s = M * between(r, 0.01, 0.026);
    h += el('glacier-bubble glacier-dbubble', {
      left: `${fx(r() * W)}px`,
      top: `${fx(between(r, wy + (H - wy) * 0.6, H))}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--dx': `${fx(M * between(r, -0.04, 0.04))}px`,
      '--up': `${fx(-(H - wy) * between(r, 0.4, 0.58))}px`,
      ...timing(r, 6, 11),
    });
  }
  h += waterline(W, wy, M * 0.08, M);
  // the floes, riding the swell
  h += floeAt(r, W * (wide ? 0.17 : 0.16), wy, M * (wide ? 0.29 : 0.27), [
    [-0.24, M * 0.09, 1, 5.5],
    [0.02, M * 0.088, 1, 3.6, true],
    [0.24, M * 0.082, -1, 4.6],
  ]);
  h += floeAt(r, W * (wide ? 0.88 : 0.89), wy, M * 0.21, [], M * 0.17);
  // snow, which stops at the water
  return `${h}<div class="glacier-above" style="height:${fx(wy)}px">${snowfall(r, W, wy, wide ? 7 : 5, M)}</div>`;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The iceberg
 * calves: great pieces break off and plunge into the sea, throwing up spray and
 * bubbles, and a humpback leaps clean out of the water.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.glacier-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 2);
  const layer = document.createElement('div');
  layer.className = 'glacier-win';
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

/**
 * Win: the iceberg calves: great pieces break off and plunge into the sea,
 * throwing up spray and a rush of bubbles, and the humpback leaps clean out of
 * the water.
 */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  const { wy, up, bx, bw } = layout.glacier;
  let h = '';
  const n = 8;
  for (let i = 0; i < n; i++) {
    const s = M * between(r, 0.14, 0.25);
    const x = bx + bw * (((i * 0.618) % 1) * 1.02 - 0.42); // (clear of the animals on the floes)
    // a lump of ice: six corners round a middle one
    const rim = Array.from({ length: 6 }, (_, k) =>
      go(0, 0, k * 60 + between(r, -14, 14), between(r, 32, 48))
    );
    const mid = [between(r, -10, 10), between(r, -14, 4)];
    let ice = '';
    rim.forEach((p, k) => {
      const c = pick(
        r,
        k > 0 && k < 4 ? ['#5aa6de', '#7fbbe8', '#9ccdf0'] : ['#ffffff', '#eef7fe', '#d3eafa']
      );
      ice += poly([p, rim[(k + 1) % 6], mid], `fill:${c};stroke:${c};stroke-width:.7`);
    });
    const t = 0.05 + i * 0.29;
    h += sprite(
      'glacier-plunge',
      x - s / 2,
      wy - up * between(r, 0.7, 1) - s / 2,
      s,
      s,
      '-50 -50 100 100',
      ice,
      {
        '--dy': `${fx(up)}px`,
        '--deep': `${fx(up + (H - wy) * between(r, 0.45, 0.8))}px`,
        '--dx': `${fx(M * between(r, -0.1, 0.1))}px`,
        '--spin': deg(between(r, -150, 150)),
        '--t': `${fx(t)}s`,
      }
    );
    // the splash where it goes in, and the bubbles under it
    h += splash(r, x, wy, M * between(r, 0.24, 0.34), { '--d': '1.15s', '--t': `${fx(t + 0.42)}s` });
    if (i % 2) continue;
    const foam = [];
    for (let k = 0; k < 14; k++)
      foam.push([
        M * between(r, -0.09, 0.09),
        M * between(r, -0.13, 0.13),
        M * between(r, 0.012, 0.03),
        dot('rgba(255, 255, 255, 0.85)', '224, 246, 255', 0.5),
      ]);
    h += cluster('glacier-gush', x, wy + (H - wy) * 0.6, foam, {
      '--up': `${fx(-(H - wy) * 0.4)}px`,
      '--d': '1.75s',
      '--t': `${fx(t + 0.6)}s`,
    });
  }
  // the humpback leaps, clear of the floes, and the splash where she comes down
  const ns = M * 0.56;
  const [x0, dx] = [W * 0.5 - M * 0.1 - ns * 0.5, M * 0.34];
  h += el(
    'glacier-leap',
    {
      left: `${fx(x0)}px`,
      top: `${fx(wy - ns * 0.1)}px`,
      width: `${fx(ns)}px`,
      height: `${fx(ns * 0.44)}px`,
      '--dx': `${fx(dx)}px`,
      '--up': `${fx(-M * 0.46)}px`,
      '--r0': '-68deg',
      '--r1': '64deg',
      '--d': '1.8s',
      '--t': '1.2s',
    },
    humpback(ns)
  );
  h += splash(r, x0 + ns * 0.5, wy, M * 0.36, { '--d': '1.2s', '--t': '1.3s' });
  h += splash(r, x0 + dx + ns * 0.55, wy, M * 0.5, { '--d': '1.25s', '--t': '2.7s' });
  return h;
}

// ---------------- one thing at a time ----------------

/** An iceberg in the sea, filling a box of `w` x `h` px: a peak above the water and nine tenths of it below. Another `seed` cuts another one. */
export function iceberg(w, h, seed = 28) {
  const over = w > h * 1.5 ? h * 0.12 : 0; // (more sky above it in a wide box)
  const s = Math.min(w, (h - over) * 0.94);
  const [up, deep] = [s * 0.24, s * 0.66];
  const wy = (h + over - up - deep) / 2 + up; // the waterline
  const drawing = berg(seeded(seed), w / 2, wy, s * 0.42, up, deep, s * 0.012);
  return box(w, h, sea(wy) + screen(drawing) + waterline(w, wy, s * 0.09, s), 'glacier-cut');
}

/** A penguin, `size` px tall, that shuffles from foot to foot and hops. */
export const penguin = (size) => {
  const S = size * 0.84;
  return box(
    size,
    size,
    sprite('glacier-hop', (size - S) / 2, (size - S * 1.08) / 2, S, S * 1.08, '-20 -40 40 43.2', PENGUIN, {
      '--d': '5s',
      '--delay': '0s',
    })
  );
};

/** Two penguins and their chick on a floe, in the sea, filling a box of `w` x `h` px. */
export function penguinsOnIce(w, h) {
  const fw = Math.min(w * 0.7, h * 1.12);
  const wy = Math.min(h * 0.72, h / 2 + fw * 0.2);
  const birds = [
    [-0.23, fw * 0.36, 1, 5.5],
    [0.02, fw * 0.36, 1, 3.6, true],
    [0.24, fw * 0.33, -1, 4.6],
  ];
  return box(
    w,
    h,
    sea(wy) + waterline(w, wy, fw * 0.24, fw * 1.6, SURFACE) + floeAt(seeded(3), w / 2, wy, fw, birds),
    'glacier-cut'
  );
}

/** A floe of ice, `size` px across, riding the swell. */
export const iceFloe = (size) => box(size, size, floeAt(seeded(3), size / 2, size * 0.48, size * 0.94, []));

/** A humpback whale in the sea, filling a box of `w` x `h` px. */
export function whale(w, h) {
  const s = Math.min(w * 0.86, h * 1.7, 900);
  const at = {
    left: `${fx((w - s) / 2)}px`,
    top: `${fx((h - s * 0.44) / 2)}px`,
    width: `${fx(s)}px`,
    height: `${fx(s * 0.44)}px`,
  };
  return box(w, h, sea() + el('glacier-hover', at, humpback(s)), 'glacier-cut');
}

/** A penguin swimming after fish, filling a box of `w` x `h` px. */
export function divingPenguin(w, h) {
  const s = Math.min(w * 1.1, h * 2.2, 900);
  return box(
    w,
    h,
    sea() +
      sprite(
        'glacier-hover',
        w * 0.5 - s * 0.66,
        (h - s * 0.2) / 2,
        s,
        s * 0.2,
        '-120 -15 150 30',
        WAKE + DIVER
      ),
    'glacier-cut'
  );
}

/** A seal on a floe, in the sea, filling a box of `w` x `h` px. */
export function seal(w, h) {
  const fw = Math.min(w * 0.76, h * 1.3);
  const wy = Math.min(h * 0.68, h / 2 + fw * 0.14);
  return box(
    w,
    h,
    sea(wy) +
      waterline(w, wy, fw * 0.24, fw * 1.6, SURFACE) +
      floeAt(seeded(3), w / 2, wy, fw, [], fw * 0.82),
    'glacier-cut'
  );
}

/** Shoals of little fish in the sea, filling a box of `w` x `h` px. */
export function shoal(w, h, seed = 6) {
  const r = seeded(seed);
  const M = Math.min(w, h * 1.2) * 3.1; // (what the drawing's sizes are parts of)
  const [sw, sh] = [M * 0.27, M * 0.14];
  const rows = Math.max(1, Math.floor(h / (sh * 1.35)));
  let out = sea();
  for (let i = 0; i < rows; i++)
    out += sprite(
      'glacier-float',
      w * between(r, 0.02, 0.12) - M * 0.02,
      (h * (i + 0.5)) / rows - sh / 2,
      sw,
      sh,
      `0 0 ${fx(sw)} ${fx(sh)}`,
      smallShoal(r, M),
      {
        '--dx': `${fx(M * 0.03)}px`,
        '--dy': `${fx(-M * 0.008)}px`,
        '--d': `${5 + i}s`,
        '--delay': `${-i * 2}s`,
      }
    );
  return box(w, h, out, 'glacier-cut');
}

/** Snowy mountains across a box of `w` x `h` px. Another `seed` cuts other ones. */
export function mountains(w, h, seed = 5) {
  const r = seeded(seed);
  const M = Math.min(w * 1.15, h * 1.65);
  const foot = Math.min(h, h / 2 + M * 0.45);
  let far = '';
  for (const [x, half, tall, haze] of [
    [0.2, 0.4, 0.4, 0.5],
    [0.56, 0.42, 0.46, 0.5],
    [0.03, 0.38, 0.43, 0.08],
    [0.36, 0.28, 0.29, 0.14],
    [0.72, 0.34, 0.36, 0.1],
    [1, 0.38, 0.48, 0.05],
  ])
    far += snowyPeak(r, w * x, foot, M * half * Math.max(1, w / M / 1.4), M * tall, haze);
  const plain = `<rect y="${fx(foot - 1)}" width="${fx(w)}" height="${fx(h - foot + 1)}" style="fill:#dceaf7"/>`;
  return box(w, h, screen(far + plain), 'glacier-cut');
}

/** The end of a glacier, a wall of ice standing in the sea, across a box of `w` x `h` px. */
export function glacierWall(w, h, seed = 12) {
  const M = Math.min(h * 5, w * 2.4);
  const wy = Math.min(h * 0.72, h / 2 + M * 0.05);
  return box(
    w,
    h,
    screen(iceWall(seeded(seed), w, wy, M)) + sea(wy) + waterline(w, wy, M * 0.05, M * 0.4, SURFACE),
    'glacier-cut'
  );
}

/** Snow falling through a box of `w` x `h` px. */
export const snow = (w, h, seed = 8) =>
  box(
    w,
    h,
    snowfall(seeded(seed), w, h, 4 + Math.round((2 * Math.max(w, h)) / Math.min(w, h)), Math.min(w, h) * 1.7),
    'glacier-cut'
  );

/** A snowflake, `size` px across, turning. */
export const snowflake = (size) =>
  box(
    size,
    size,
    `<svg class="glacier-turning" viewBox="-50 -50 100 100"><path d="${flake(0, 0, 38, 0)}" style="fill:none;stroke:#7fb3e0;stroke-width:5;stroke-linecap:round"/></svg>`
  );

/** Bubbles rising through the sea, filling a box of `w` x `h` px. */
export function bubbles(w, h, seed = 4) {
  const r = seeded(seed);
  const M = Math.min(w, h);
  const n = Math.round(6 + (4 * Math.max(w, h)) / M);
  let out = sea();
  for (let i = 0; i < n; i++) {
    const s = M * between(r, 0.05, 0.13);
    out += el('glacier-bubble glacier-dbubble', {
      left: `${fx(w * (0.04 + ((i * 0.618) % 1) * 0.86))}px`,
      top: `${fx(h)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--dx': `${fx(M * between(r, -0.12, 0.12))}px`,
      '--up': `${fx(-h * between(r, 1.05, 1.2))}px`,
      '--rs': fx(r()),
      ...timing(r, 5, 9),
    });
  }
  return box(w, h, out, 'glacier-cut');
}

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

/**
 * Cut ice: `rows` are lines of points ([x, y]...), top to bottom; each line is
 * joined to the next with triangles. shade(x, y): the colour of the facet
 * whose middle is there.
 */
function facets(rows, shade) {
  let s = '';
  for (let j = 0; j < rows.length - 1; j++) {
    const [A, B] = [rows[j], rows[j + 1]];
    let a = 0;
    let b = 0;
    while (a < A.length - 1 || b < B.length - 1) {
      // step along whichever line is behind
      const upper = b >= B.length - 1 || (a < A.length - 1 && (a + 1) / A.length <= (b + 1) / B.length);
      const tri = upper ? [A[a], A[a + 1], B[b]] : [A[a], B[b + 1], B[b]];
      if (upper) a++;
      else b++;
      const c = shade((tri[0][0] + tri[1][0] + tri[2][0]) / 3, (tri[0][1] + tri[1][1] + tri[2][1]) / 3);
      s += poly(tri, `fill:${c};stroke:${c};stroke-width:.7`); // (a thin edge, so no gap shows between two)
    }
  }
  return s;
}

// An emperor penguin standing on (0, 0), 40 tall.
const PENGUIN =
  '<path d="M-10 -25C-15.500 -19 -17.500 -11 -15.500 -5C-12.500 -8 -10.500 -15 -8.500 -22ZM10 -25C15.500 -19 17.500 -11 15.500 -5C12.500 -8 10.500 -15 8.500 -22Z" style="fill:#1a2a42"/><path d="M0 -40C8.500 -40 11.500 -33.500 10.500 -26.500C15 -18 15 -6 8.500 0H-8.500C-15 -6 -15 -18 -10.500 -26.500C-11.500 -33.500 -8.500 -40 0 -40Z" style="fill:#22354f"/><path d="M0 -27C8 -27 10 -14 6 -2H-6C-10 -14 -8 -27 0 -27Z" style="fill:#fff"/><path d="M0 -27C4.500 -27 7 -23 7.600 -18C3 -15.500 -3 -15.500 -7.600 -18C-7 -23 -4.500 -27 0 -27Z" style="fill:#ffe49a;fill-opacity:.75"/><path d="M-9.800 -31C-6 -31.500 -5 -28 -6.500 -24.500C-9 -25 -10.300 -28 -9.800 -31ZM9.800 -31C6 -31.500 5 -28 6.500 -24.500C9 -25 10.300 -28 9.800 -31Z" style="fill:#ffb938"/><path d="M1 -34.500L10 -32.200L1 -30.500Z" style="fill:#ffb020"/><circle cx="-1.200" cy="-34.600" r="1.300" style="fill:#fff"/><path d="M-9 0h7v2.6h-8ZM2 0h7l1 2.6H2Z" style="fill:#ffb020"/>';

// Its chick, in grey down, 21 tall.
const CHICK =
  '<path d="M0 -21C6.500 -21 8.500 -16 7.800 -12C11 -7.500 10 -1 6 0H-6C-10 -1 -11 -7.500 -7.800 -12C-8.500 -16 -6.500 -21 0 -21Z" style="fill:#a9b7c8"/><ellipse cy="-6.200" rx="5.200" ry="5.600" style="fill:#d3dce6"/><path d="M-8.400 -10.500C-11.500 -8 -12 -4.500 -10.600 -2.500C-9 -4 -8 -7 -7.400 -9.500ZM8.400 -10.500C11.500 -8 12 -4.500 10.600 -2.500C9 -4 8 -7 7.400 -9.500Z" style="fill:#93a4b8"/><path d="M0 -21C6.500 -21 8.300 -16.500 7.600 -13C3 -11 -3 -11 -7.600 -13C-8.300 -16.500 -6.500 -21 0 -21Z" style="fill:#2b3b54"/><path d="M-3 -18.600C-5.500 -18.600 -6.300 -15.500 -5.600 -13.500C-4 -12.300 -1 -12 0 -12.200C1 -12 4 -12.300 5.600 -13.500C6.300 -15.500 5.500 -18.600 3 -18.600C1.500 -18.600 .6 -17.600 0 -16.600C-.6 -17.600 -1.500 -18.600 -3 -18.600Z" style="fill:#fff"/><circle cx="-2.800" cy="-15.600" r=".95" style="fill:#1a2a42"/><circle cx="2.800" cy="-15.600" r=".95" style="fill:#1a2a42"/><path d="M-1.200 -14.800H1.200L0 -12.600Z" style="fill:#3b4558"/><path d="M-6 0h5v1.800h-5.600ZM1 0h5l.6 1.800H1Z" style="fill:#5a667a"/>';

// A penguin under water, "flying" to the right, 55 long.
const DIVER =
  '<path d="M-17 -1L-26 -5L-23 1L-26 5L-16 3Z" style="fill:#ffb020"/><path d="M23 -1C21 -5.500 15 -7.500 10 -6.500C0 -9.500 -12 -7 -20 0C-12 7.500 2 9 11 5C16 5.500 20 3.500 23 -1Z" style="fill:#22354f"/><path d="M12 5C2 9 -12 7.500 -19 .5C-10 3 2 2.500 11 -.5C13 1.500 13.500 3.500 12 5Z" style="fill:#fff"/><path d="M12 -2.500C15 -2 15.500 1 13.500 3.500C11.500 2.500 10.500 -.5 12 -2.500Z" style="fill:#ffb938"/><path d="M21.500 -2.800L29 -.6L21.500 .8Z" style="fill:#ffb020"/><circle cx="17.800" cy="-3" r="1.100" style="fill:#fff"/><path d="M5 -1C0 -2 -8 4 -12 13C-5 11 4 6 8 1Z" style="fill:#1a2a42"/>';

// The bubbles behind it, back to -120.
const WAKE = `<path d="${[
  [-31, -2, 2.4],
  [-36, 4, 1.6],
  [-42, -4, 2.1],
  [-48, 2, 2.8],
  [-57, -3, 1.7],
  [-63, 4, 2.2],
  [-73, 0, 1.6],
  [-82, -4, 2],
  [-92, 3, 1.4],
  [-104, -1, 1.7],
  [-116, 2, 1.2],
]
  .map(([x, y, q]) => ring(x, y, q))
  .join('')}" style="fill:#fff;fill-opacity:.55"/>`;

// A humpback whale swimming to the right, 218 long with its tail (two parts, so that each can move), and her fin.
const WHALE_TAIL =
  '<path d="M-52 -8C-64 -7 -78 -3.500 -90 -3C-95 -11 -104 -19 -119 -22C-118 -13 -111 -4 -101 0C-108 5 -114 13 -114 22C-102 20 -93 12 -89 4C-78 6 -64 11.500 -52 13A10.500 10.500 0 0 0 -52 -8Z" style="fill:#41658f"/><path d="M-90 -3C-95 -11 -104 -19 -119 -22C-112 -15 -104 -7 -96 -1ZM-89 4C-93 12 -102 20 -114 22C-106 17 -99 10 -95 3Z" style="fill:#5c82ad"/>';

const WHALE =
  '<path d="M-52 -8C-44 -10.500 -36 -13 -27 -15.500C-25 -20 -21 -23.500 -16 -23C-17 -20 -15 -18 -10 -18C12 -23 38 -24 60 -17C76 -12 90 -6 99 1.500C100 4 98 5.500 95 6C88 14 64 25 38 25C8 25 -28 18.500 -52 13A10.500 10.500 0 0 1 -52 -8Z" style="fill:#41658f"/><path d="M-10 -18C12 -23 38 -24 60 -17C76 -12 88 -6.500 96 -.5C78 -6 60 -10 38 -11C16 -12 -10 -9 -34 -13C-30 -14.500 -18 -17 -10 -18Z" style="fill:#5c82ad"/><path d="M95 6C88 14 64 25 38 25C16 25 -12 20.500 -34 15.500C-16 17 2 15.500 18 13.500C34 11.500 48 13 60 9.500C74 6 84 6 95 6Z" style="fill:#e4eef7"/><path d="M91 9C78 13 58 17 28 16.500M84 13C70 18 50 21 24 20M74 17.500C60 21.500 44 23.500 22 23" style="fill:none;stroke:#a9c1da;stroke-width:1.100;stroke-linecap:round"/><path d="M97 4.500C84 5.500 74 5.500 64 9.500C60 11 57.500 9 56 5.500" style="fill:none;stroke:#274566;stroke-width:1.300;stroke-linecap:round"/><ellipse cx="55" cy="1.500" rx="3.200" ry="2.600" style="fill:#7f9fc3"/><circle cx="55.200" cy="1.600" r="1.700" style="fill:#14283f"/><circle cx="55.800" cy="1" r=".55" style="fill:#fff"/>' +
  `<path d="${[
    [68, -10.5],
    [76, -7.5],
    [84, -4],
    [90, -0.5],
    [74, -2.5],
    [82, 0.8],
    [66, -4.5],
    [92, 3],
  ]
    .map(([x, y]) => ring(x, y, 1.15))
    .join('')}" style="fill:#9db8d6"/>`;

const WHALE_FIN =
  '<path d="M41 13C40 22 34 32 25 40C19 46 11 51 6 50C2 49 4 43 9 37C15 29 20 21 26 13Z" style="fill:#e4eef7"/><path d="M26 13C20 21 15 29 9 37C4 43 2 49 6 50C8 44 15 35 21 28C27 21 32 17 34 13Z" style="fill:#b9cfe4"/>';

/** The humpback, `s` px long, in a box s * 0.44 high, her tail beating and her fin rowing. */
const humpback = (s) => {
  /** One of the parts laid over each other, all in the same frame. */
  const part = (cls, inner) => `<svg class="${cls}" viewBox="-120 -42 220 96.800">${inner}</svg>`;
  return `<div class="glacier-whale" style="width:${fx(s)}px;height:${fx(s * 0.44)}px">${part('glacier-fluke', WHALE_TAIL)}${part('glacier-hull', WHALE)}${part('glacier-oar', WHALE_FIN)}</div>`;
};

// A seal lying on the ice, looking to the left, its middle on (0, 0): its body, and its head, which it lifts.
const SEAL =
  '<path d="M27 -5C33 -8 39 -13 45 -13C46 -9 43 -5 39 -3C43 -2 46 0 45 2C39 3 32 1 26 -1Z" style="fill:#7489a3"/><path d="M-25 0C-30 -6 -27 -14 -18 -17C-4 -21 16 -17 30 -6C33 -3 32 1 28 1.500C10 2.500 -14 2.500 -25 0Z" style="fill:#8b9fb8"/><path d="M-25 0C-27 -3 -27 -6 -25 -9C-14 -4 8 -3 31 -3C32 0 31 1.300 28 1.500C10 2.500 -14 2.500 -25 0Z" style="fill:#c5d1de"/>' +
  `<path d="${[
    [-6, -14, 2.2, 1.3, 10],
    [3, -11.5, 1.7, 1, 20],
    [8, -14, 2, 1.2, 20],
    [15, -9.5, 1.8, 1, 30],
    [-1, -9, 1.3, 0.8, 0],
    [-13, -13, 1.5, 1, 0],
    [21, -7, 1.3, 0.8, 30],
  ]
    .map((o) => oval(...o))
    .join('')}" style="fill:#6e829c"/>`;

const SEAL_HEAD =
  '<path d="M-14 -9C-13 -18 -18 -27 -27 -27.500C-34 -28 -37.500 -23 -36.500 -18C-36 -14.500 -33 -12.500 -30 -12C-28 -6 -20 -3 -14 -9Z" style="fill:#8b9fb8"/><path d="M-37 -20C-39 -19 -39.500 -15.500 -37 -14C-34 -12.500 -30 -13 -29 -15.500C-28.500 -18.500 -33 -21 -37 -20Z" style="fill:#c5d1de"/><ellipse cx="-37.800" cy="-18.800" rx="1.700" ry="1.200" style="fill:#2a3a50"/><path d="M-37 -17.500C-36 -15.500 -34 -15 -32 -15.500" style="fill:none;stroke:#2a3a50;stroke-width:.7;stroke-linecap:round"/><circle cx="-31" cy="-21.500" r="1.900" style="fill:#1d2b3f"/><circle cx="-31.600" cy="-22.200" r=".65" style="fill:#fff"/><path d="M-34 -16.500L-28 -17.500M-34 -15.700L-28.500 -14.700" style="stroke:#fff;stroke-width:.5;stroke-opacity:.9"/>';

const SEAL_FLIPPER = '<path d="M-10 -7C-13 -1 -18 3 -25 3.500C-26 1 -21 -5 -16 -9Z" style="fill:#7489a3"/>';

/** The seal, `s` px long with its flippers, in a box s * 0.42 high: it lifts its head to look about. */
const sealOnIce = (s) => {
  /** One of the parts laid over each other, all in the same frame. */
  const part = (cls, inner) => `<svg class="${cls}" viewBox="-42 -31 90 37.800">${inner}</svg>`;
  return `<div class="glacier-whale" style="width:${fx(s)}px;height:${fx(s * 0.42)}px">${part('glacier-hull', SEAL)}${part('glacier-look', SEAL_HEAD)}${part('glacier-hull', SEAL_FLIPPER)}</div>`;
};

/** A floe on the water, w across, its middle at (0, 0) on the waterline. */
const floe = (w) =>
  poly(
    [
      [-0.5, -0.05],
      [-0.36, -0.12],
      [0.4, -0.12],
      [0.5, -0.04],
      [0.42, 0],
      [-0.44, 0],
    ].map(([x, y]) => [x * w, y * w]),
    'fill:#fff'
  ) +
  poly(
    [
      [-0.44, 0],
      [0.42, 0],
      [0.28, 0.13],
      [-0.1, 0.18],
      [-0.3, 0.1],
    ].map(([x, y]) => [x * w, y * w]),
    'fill:#b5e0f3;fill-opacity:.9'
  );

/**
 * A snowy mountain cut in facets, its top at (x, foot - t) and `w` px wide on
 * each side of it: white on the left, where the sun is, and blue on the right.
 * haze: how far off it looks, 0 to 1.
 */
function snowyPeak(r, x, foot, w, t, haze = 0) {
  const n = 5;

  const left = [[[x, foot - t]]];
  const right = [[[x, foot - t]]];
  let ridge = x;
  for (let j = 1; j <= n; j++) {
    const q = j / n;
    const y = foot - t * (1 - q);
    // the ridge between the two sides comes down in a zigzag
    ridge += w * 0.1 * (j % 2 ? between(r, 0.7, 1.4) : -between(r, 0.2, 0.7));
    /** Points across one side, from `a` to `b`: the ones between the ends are out of line, which is what cuts the facets. */
    const across = (a, b) =>
      Array.from({ length: j + 1 }, (_, i) => {
        const inside = i > 0 && i < j;
        return [
          a + ((b - a) * i) / j + (inside ? between(r, -0.3, 0.3) * (w / n) : 0),
          y + (j < n ? between(r, -0.16, 0.16) * (t / n) * (inside ? 2 : 1) : 0),
        ];
      });
    const out = q ** 1.08 * w; // (a little steeper at the top)
    const from = across(x - out * between(r, 0.93, 1.04), ridge);
    left.push(from);
    const to = across(ridge, x + out * between(r, 0.93, 1.04));
    to[0] = from[j]; // (they share the ridge)
    right.push(to);
  }
  /** The colour of a facet at height y: `snow`'s near the top and `low`'s below it, paler near the foot, where the mist is. */
  const shade = (snow, low) => (_, y) => {
    const q = (foot - y) / t;
    return mix(pick(r, q > 0.52 ? snow : low), '#dceaf7', Math.min(1, haze + 0.5 * Math.max(0, 1 - q / 0.4)));
  };
  return (
    facets(left, shade(['#ffffff', '#f8fcff', '#f1f8fe'], ['#d5e4f4', '#c6d9ee', '#e0ecf8', '#cddff1'])) +
    facets(right, shade(['#b9d0ea', '#a9c4e3', '#c6d9ef'], ['#8faed3', '#9ebadb', '#84a5cc', '#a9c2e0']))
  );
}

/** The wall of ice where a glacier comes down to the sea: right across `W` px, its foot at `wy`. M: what its height is a part of. */
function iceWall(r, W, wy, M) {
  const wall = [[], [], []];
  const step = M * 0.075;
  for (let x = -step; x <= W + step; x += step) {
    wall[0].push([x + between(r, -8, 8), wy - M * between(r, 0.075, 0.115)]);
    wall[1].push([x + step / 2 + between(r, -6, 6), wy - M * between(r, 0.035, 0.055)]);
    wall[2].push([x, wy + 2]);
  }
  return facets(wall, (x, y) =>
    pick(
      r,
      y < wy - M * 0.06 ? ['#ffffff', '#f3faff', '#e4f2fc'] : ['#bfe0f5', '#a5d2ef', '#d3eafa', '#8fc4e8']
    )
  );
}

/**
 * An iceberg with its middle at x = bx: a white peak `up` px high above the
 * waterline (wy), and nine tenths of it below, `deep` px down. bw: half as
 * wide as it is; rough: how uneven its ice is (px).
 */
function berg(r, bx, wy, bw, up, deep, rough) {
  // n points across it at height y, from x0 to x1 (in parts of bw from its middle)
  const line = (y, x0, x1, n) =>
    Array.from({ length: n }, (_, i) => {
      const gap = (x1 - x0) / (n - 1);
      if (i === 0 || i === n - 1) return [bx + bw * (x0 + gap * i), y];
      return [bx + bw * (x0 + gap * i + between(r, -gap, gap) * 0.35), y + between(r, -1, 1) * rough];
    });
  const peak = [
    [-0.34, 0.62],
    [-0.16, 1.12],
    [0.02, 0.84],
    [0.2, 0.96],
    [0.42, 0.5],
  ].map(([x, y]) => [bx + bw * x, wy - up * y]);
  const above = facets([peak, line(wy - up * 0.42, -0.52, 0.6, 7), line(wy, -0.72, 0.76, 8)], (x) =>
    pick(r, x < bx - bw * 0.02 ? ['#ffffff', '#f8fcff', '#e6f3fd'] : ['#a9d3f2', '#8cc1ea', '#c6e2f7'])
  );
  const under = facets(
    [
      line(wy, -0.74, 0.78, 9),
      line(wy + deep * 0.2, -1.02, 1, 9),
      line(wy + deep * 0.46, -1.08, 1.1, 9),
      line(wy + deep * 0.72, -0.8, 0.86, 7),
      line(wy + deep * 0.9, -0.36, 0.5, 5),
      [
        [bx - bw * 0.02, wy + deep],
        [bx + bw * 0.16, wy + deep * 0.98],
      ],
    ],
    (x, y) =>
      mix(
        mix('#d9f3fc', '#4a92cf', Math.min(1, ((y - wy) / deep) * 1.05)),
        x < bx ? '#ffffff' : '#2c6db3',
        between(r, 0.02, 0.3)
      )
  );
  return `${above}<g style="opacity:.9">${under}</g>`;
}

/** Nine little fish swimming together, in a box M * 0.27 wide and M * 0.14 high, clear of each other. */
function smallShoal(r, M) {
  let fish = '';
  for (const [x, y] of [
    [0.1, 0.5],
    [0.28, 0.26],
    [0.31, 0.74],
    [0.47, 0.5],
    [0.54, 0.14],
    [0.6, 0.86],
    [0.7, 0.34],
    [0.76, 0.65],
    [0.92, 0.48],
  ])
    fish += put(
      '<path d="M-9 0C-4 -5 5 -4 9 0C5 4 -4 5 -9 0ZM-8 0L-14 -4V4Z"/>',
      M * (0.27 * x + between(r, -0.006, 0.006)),
      M * (0.14 * y + between(r, -0.005, 0.005)),
      (M * 0.034) / 20
    );
  return `<g style="fill:#e9f7ff;fill-opacity:.8">${fish}</g>`;
}

/** The water's edge: ripples `wave` px long across `W` px and one more, so that it can slide along by one. M: what their height is a part of; under: what's just under it. */
function waterline(W, wy, wave, M, under = 'fill:#fff;fill-opacity:.32') {
  let edge = 'M0 5';
  const waves = Math.ceil(W / wave) + 2;
  for (let i = 0; i < waves; i++)
    edge += `q${fx(wave / 4)} ${fx(-M * 0.009)} ${fx(wave / 2)} 0t${fx(wave / 2)} 0`;
  return sprite(
    'glacier-ripple',
    -wave,
    wy - 5,
    waves * wave,
    14,
    `0 0 ${fx(waves * wave)} 14`,
    `<path d="${edge}V11H0Z" style="${under}"/><path d="${edge}" style="fill:none;stroke:#fff;stroke-opacity:.95;stroke-width:2"/>`,
    { '--by': `${fx(wave)}px` }
  );
}

/** A snowflake with six arms, `q` px from its middle to their tips, as path data for a line. */
function flake(x, y, q, turn) {
  let d = '';
  for (let k = 0; k < 6; k++) {
    const a = turn + k * 60;
    d += `M${fx(x)} ${fx(y)}L${go(x, y, a, q).map(fx).join(' ')}`;
    const [bx, by] = go(x, y, a, q * 0.55);
    for (const side of [-52, 52])
      d += `M${fx(bx)} ${fx(by)}L${go(bx, by, a + side, q * 0.34)
        .map(fx)
        .join(' ')}`;
  }
  return d;
}

/** Snow in the air over a box `w` x `h` px: `n` lots of a few flakes each, which sway as they fall and stop at the bottom. M: what their size is a part of. */
function snowfall(r, w, h, n, M) {
  let out = '';
  for (let i = 0; i < n; i++) {
    const s = M * between(r, 0.44, 0.6);
    let [white, blue, arms] = ['', '', ''];
    for (let k = 0; k < 6; k++) {
      const [x, y] = [
        s * (0.08 + ((k * 0.618 + r() * 0.12) % 1) * 0.84),
        s * (0.08 + ((k + r() * 0.8) / 6) * 0.84),
      ];
      if (k === 1 || k === 4) arms += flake(x, y, M * between(r, 0.014, 0.021), r() * 60);
      else if (k % 2) blue += ring(x, y, M * between(r, 0.004, 0.0065));
      else white += ring(x, y, M * between(r, 0.005, 0.009));
    }
    out += el(
      'glacier-snow',
      {
        left: `${fx(w * (((i + 0.5) / n + 0.02) % 1) - s / 2)}px`,
        top: `${fx(-s)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        '--dy': `${fx(h + s)}px`,
        '--dx': `${fx(M * between(r, -0.1, 0.1))}px`,
        ...timing(r, 13, 19),
      },
      `<svg viewBox="0 0 ${fx(s)} ${fx(s)}"><path d="${blue}" style="fill:#9cc4e8"/><path d="${white}" style="fill:#fff"/><path d="${arms}" style="fill:none;stroke:#8dbbe4;stroke-width:${fx(M * 0.0032)};stroke-linecap:round"/></svg>`
    );
  }
  return out;
}

/**
 * A floe `fw` px across riding the swell, its middle at (x, wy) on the
 * waterline. birds: the penguins on it, hopping: [where (in parts of its width
 * from the middle), how tall a grown one would be (px), which way it faces
 * (1 or -1), seconds, and true for a chick]. seal: how long a seal on it is
 * (px), if there is one.
 */
function floeAt(r, x, wy, fw, birds, seal = 0) {
  let inner = `<svg viewBox="${fx(-fw * 0.55)} ${fx(-fw * 0.6)} ${fx(fw * 1.1)} ${fx(fw * 0.85)}">${floe(fw)}</svg>`;
  if (seal)
    inner += `<div class="glacier-seal" style="left:${fx(fw * 0.55 - seal * 0.48)}px;top:${fx(fw * 0.5 - seal * 0.355)}px">${sealOnIce(seal)}</div>`;
  for (const [at, S, way, secs, chick] of birds)
    inner += sprite(
      'glacier-hop',
      fw * (0.55 + at) - S * 0.5,
      fw * 0.49 - S,
      S,
      S * 1.08,
      '-20 -40 40 43.2',
      put(chick ? CHICK : PENGUIN, 0, 0, way, 1),
      { '--d': `${secs}s`, '--delay': `${-secs * r()}s` }
    );
  return el(
    'glacier-bob',
    {
      left: `${fx(x - fw * 0.55)}px`,
      top: `${fx(wy - fw * 0.6)}px`,
      width: `${fx(fw * 1.1)}px`,
      height: `${fx(fw * 0.85)}px`,
      '--delay': `${fx(-r() * 5)}s`,
    },
    inner
  );
}

/** Water thrown up from (x, y), `q` px high at the most: drops flying out, each with its tail behind it. */
function splash(r, x, y, q, vars) {
  const drops = { '#86c8ee': '', '#c9e8f9': '', '#ffffff': '' };
  const colours = Object.keys(drops);
  for (let k = 0; k < 30; k++) {
    const a = between(r, -72, 72);
    const from = q * between(r, 0.1, 0.72) * (1 - Math.abs(a) / 170);
    const wide = q * between(r, 0.014, 0.036);
    const tail = go(q, q, a, from);
    const head = go(q, q, a, from + q * between(r, 0.08, 0.22));
    drops[colours[k % 3]] += `M${tail.map(fx).join(' ')}L${go(...head, a - 90, wide)
      .map(fx)
      .join(' ')}A${fx(wide)} ${fx(wide)} 0 0 1 ${go(...head, a + 90, wide)
      .map(fx)
      .join(' ')}Z`;
  }
  return sprite(
    'glacier-puff',
    x - q,
    y - q,
    q * 2,
    q,
    `0 0 ${fx(q * 2)} ${fx(q)}`,
    Object.entries(drops)
      .map(([c, d]) => `<path d="${d}" style="fill:${c}"/>`)
      .join(''),
    { 'transform-origin': '50% 100%', '--s': 1, '--turn': deg(between(r, -5, 5)), ...vars }
  );
}

const SURFACE = 'fill:#9fd9ee'; // the sea's colour at the top
/** The sea from the side, from `wy` px down. */
const sea = (wy = 0) => `<div class="glacier-deep" style="top:${fx(wy)}px"></div>`;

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
 * A <div> of a scene, as HTML (glacier.css places it absolutely). `cls`: its classes;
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
const screen = (inner, cls = 'glacier-full') =>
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
    `glacier-cluster ${cls}`,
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
 * A soft round dot of colour, for `cluster`: `core` (any CSS colour) in the middle, `rgb` ('r, g,
 * b') at the opacity `a` round that, gone at the edge.
 */
const dot = (core, rgb, a = 0.8) =>
  `radial-gradient(closest-side, ${core}, rgba(${rgb}, ${a}) 62%, transparent)`;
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
/**
 * A colour gradient for <defs>, from (x1, y1) to (x2, y2) in parts of the
 * shape: straight down it, unless told otherwise. stops: [offset 0-1, colour,
 * opacity (1 if left out)] each.
 */
const lin = (id, stops, [x1, y1, x2, y2] = [0, 0, 0, 1]) =>
  `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${gradientStops(stops)}</linearGradient>`;
/** The stops of a gradient: [offset, colour, opacity] each. */
const gradientStops = (stops) =>
  stops
    .map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}"${a < 1 ? ` stop-opacity="${a}"` : ''}/>`)
    .join('');
/** An SVG that shows nothing itself: it holds the gradients (and clip paths) a design's other pictures use. */
const defs = (inner) => `<svg style="position:absolute;width:0;height:0"><defs>${inner}</defs></svg>`;
/** A closed shape through `pts` ([x, y] each), as an SVG polygon. */
const poly = (pts, style) =>
  `<polygon points="${pts.map(([x, y]) => `${fx(x)},${fx(y)}`).join(' ')}" style="${style}"/>`;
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
/** A part of the scene that moves or fades: an SVG in the scene's own pixels, no bigger than from `top` down to `bottom`. */
function band(W, H, cls, vars, inner, top, bottom = H) {
  const y = Math.max(0, Math.floor(top));
  const h = Math.ceil(bottom) - y;
  return sprite(cls, 0, y, W, h, `0 ${y} ${fx(W)} ${h}`, inner, vars);
}
/** A point `d` away from (x, y) in direction `a` (degrees, 0 is up, clockwise). */
const go = (x, y, a, d) => [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="glacier ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#cfe6f7, #e6f2fb 60%, #f4f9fd)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'iceberg', name: { en: 'Iceberg', es: 'Iceberg' }, fills: true, draw: (w, h) => iceberg(w, h) },
  { id: 'penguin', name: { en: 'Penguin', es: 'Pingüino' }, draw: (s) => penguin(s) },
  {
    id: 'whale',
    name: { en: 'Humpback whale', es: 'Ballena jorobada' },
    fills: true,
    wide: true,
    draw: (w, h) => whale(w, h),
  },
  {
    id: 'penguins-on-ice',
    name: { en: 'Penguin family', es: 'Familia de pingüinos' },
    fills: true,
    wide: true,
    draw: (w, h) => penguinsOnIce(w, h),
  },
  {
    id: 'seal',
    name: { en: 'Seal on the ice', es: 'Foca en el hielo' },
    fills: true,
    draw: (w, h) => seal(w, h),
  },
  { id: 'snowflake', name: { en: 'Snowflake', es: 'Copo de nieve' }, draw: (s) => snowflake(s) },
  {
    id: 'mountains',
    name: { en: 'Snowy mountains', es: 'Montañas nevadas' },
    fills: true,
    wide: true,
    draw: (w, h) => mountains(w, h),
  },
  {
    id: 'shoal',
    name: { en: 'Shoal of fish', es: 'Banco de peces' },
    fills: true,
    draw: (w, h) => shoal(w, h),
  },
  { id: 'ice-floe', name: { en: 'Ice floe', es: 'Témpano' }, draw: (s) => iceFloe(s) },
  {
    id: 'diving-penguin',
    name: { en: 'Diving penguin', es: 'Pingüino buceando' },
    fills: true,
    wide: true,
    draw: (w, h) => divingPenguin(w, h),
  },
  { id: 'snow', name: { en: 'Snow', es: 'Nieve' }, fills: true, draw: (w, h) => snow(w, h) },
  { id: 'bubbles', name: { en: 'Bubbles', es: 'Burbujas' }, fills: true, draw: (w, h) => bubbles(w, h) },
  {
    id: 'wall-of-ice',
    name: { en: 'Wall of ice', es: 'Pared de hielo' },
    fills: true,
    wide: true,
    draw: (w, h) => glacierWall(w, h),
  },
];
