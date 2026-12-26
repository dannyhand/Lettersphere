/*! Glacier, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// An iceberg seen above and below the water, with a glacier and mountains
// behind it, penguins hopping on a floe, a narwhal passing under the ice, and
// snow. It's all SVG, moved by CSS.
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
// narwhal, shoal, mountains, glacierWall, snow, bubbles.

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
 * mountains behind it, penguins on a floe, a narwhal passing, snow.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const wy = H * (wide ? 0.5 : 0.575); // the waterline
  const down = (y) => fx((wy / H) * 100 * y); // a height in the sky as a % of the window: 1 is the waterline
  let h =
    defs(
      lin('glacier-sea', [
        [0, '#9fd9ee'],
        [0.18, '#6fbfe3'],
        [0.55, '#3f8fcb'],
        [1, '#2a62a8'],
      ]) +
        lin('glacier-shaft', [
          [0, '#ffffff', 0.45],
          [1, '#ffffff', 0],
        ])
    ) +
    el('glacier-glow', {
      background: `radial-gradient(circle at 78% 8%, rgba(255, 244, 214, 0.9), transparent 34%), linear-gradient(#cfe6f7, #e6f2fb ${down(0.6)}%, #f4f9fd ${down(1)}%)`,
    });
  // mountains: [x, half as wide as this, height (of M)]
  let far = '';
  const range = wide
    ? [
        [0.08, 0.36, 0.42],
        [0.3, 0.3, 0.3],
        [0.72, 0.34, 0.36],
        [0.95, 0.4, 0.46],
      ]
    : [
        [0.02, 0.4, 0.42],
        [0.32, 0.3, 0.27],
        [0.72, 0.34, 0.31],
        [1, 0.42, 0.46],
      ];
  for (const [x, w, t] of range) far += snowyPeak(W * x, wy, M * w, M * t);
  // the glacier's wall, coming down to the sea between them
  far += iceWall(r, W, wy, M);
  // the sea, seen from the side
  far += `<rect x="0" y="${fx(wy)}" width="${fx(W)}" height="${fx(H - wy)}" style="fill:url(#glacier-sea)"/>`;
  h += strip(W, H, far, wy - M * 0.48);
  // light from above going down into the blue, in two sets that brighten in turn
  const shafts = ['', ''];
  [
    [0.12, 0.1, 0.18],
    [0.34, 0.07, 0.1],
    [0.82, 0.12, -0.12],
    [0.97, 0.07, -0.18],
  ].forEach(([x, w, t], i) => {
    shafts[i % 2] += poly(
      [
        [W * x - M * w * 0.4, wy],
        [W * x + M * w * 0.4, wy],
        [W * x + M * (t + w), H],
        [W * x + M * (t - w), H],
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
  // the narwhal, crossing under the ice now and then, and a shoal
  const ns = M * (wide ? 0.32 : 0.34);
  h += sprite(
    'glacier-swim',
    0,
    H * (wide ? 0.72 : 0.9) - ns * 0.2,
    ns,
    ns * 0.4,
    '-75 -30 155 62',
    NARWHAL,
    {
      '--from': `${fx(-ns * 1.2)}px`,
      '--to': `${fx(W + ns * 0.4)}px`,
      '--d': `${fx(16 + (W / M) * 7)}s`,
      '--delay': '-14s',
    }
  );
  h += sprite(
    'glacier-float',
    W * 0.01,
    H * (wide ? 0.72 : 0.69),
    M * 0.27,
    M * 0.14,
    `0 0 ${fx(M * 0.27)} ${fx(M * 0.14)}`,
    smallShoal(r, M),
    {
      '--dx': `${fx(M * 0.13)}px`,
      '--dy': `${fx(M * 0.03)}px`,
      '--d': '7s',
      '--delay': '-2s',
    }
  );
  // bubbles on their way up
  for (let i = 0; i < 6; i++) {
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
  // floes riding the swell, penguins on one: they hop
  for (const [x, w, birds] of wide
    ? [
        [0.17, 0.26, true],
        [0.9, 0.16, false],
      ]
    : [
        [0.13, 0.24, true],
        [0.95, 0.16, false],
      ]) {
    const penguins = [
      [-0.1, M * 0.095, 1, 5.5],
      [0.16, M * 0.075, -1, 4.2],
    ];
    h += floeAt(r, W * x, wy, M * w, birds ? penguins : []);
  }
  // snow, which stops at the water
  let snow = '';
  for (let i = 0; i < 14; i++) {
    const s = between(r, 0.8, 1.9);
    snow += drifter(
      r,
      {
        x: r() * 100,
        size: s,
        y0: '-4cqh',
        y1: `${fx(wy + 10)}px`,
        fall: [11 - s * 2, 17 - s * 2],
        sway: [3, 6],
        swayX: between(r, 1.5, 4),
      },
      `<svg viewBox="-10 -10 20 20"><circle r="8" style="fill:${i % 3 ? '#a3c8e8' : '#fff'}"/></svg>`
    );
  }
  return `${h}<div class="glacier-above" style="height:${fx(wy)}px">${snow}</div>`;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The iceberg
 * calves: great pieces break off and plunge into the sea, throwing up spray and
 * bubbles, and the narwhal leaps clean out of the water.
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
 * throwing up spray and a rush of bubbles, and the narwhal leaps clean out of
 * the water.
 */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  const { wy, up, bx, bw } = layout.glacier;
  let h = '';
  const n = 8;
  for (let i = 0; i < n; i++) {
    const s = M * between(r, 0.14, 0.25);
    const x = bx + bw * (((i * 0.618) % 1) * 1.7 - 0.85);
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
    // the spray where it goes in, and the bubbles under it
    const spray = [];
    for (let k = 0; k < 22; k++) {
      const [px, py] = go(0, 0, between(r, -62, 62), M * between(r, 0.05, 0.32));
      spray.push([px, py, M * between(r, 0.016, 0.046), dot('#fff', '150, 208, 240')]);
    }
    h += cluster('glacier-puff', x, wy, spray, {
      '--turn': deg(between(r, -8, 8)),
      '--d': '1.25s',
      '--t': `${fx(t + 0.42)}s`,
    });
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
  const ns = M * 0.42;
  h += sprite('glacier-leap', W * 0.5 - M * 0.62, wy - ns * 0.1, ns, ns * 0.4, '-75 -30 155 62', NARWHAL, {
    '--dx': `${fx(M * 0.86)}px`,
    '--up': `${fx(-M * 0.42)}px`,
    '--r0': '-48deg',
    '--r1': '46deg',
    '--d': '1.75s',
    '--t': '1.4s',
  });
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

/** Two penguins on a floe, in the sea, filling a box of `w` x `h` px. */
export function penguinsOnIce(w, h) {
  const fw = Math.min(w * 0.7, h * 1.12);
  const wy = Math.min(h * 0.72, h / 2 + fw * 0.2);
  const birds = [
    [-0.14, fw * 0.4, 1, 5.5],
    [0.2, fw * 0.31, -1, 4.2],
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

/** A narwhal in the sea, filling a box of `w` x `h` px. */
export function narwhal(w, h) {
  const s = Math.min(w * 0.8, h * 1.6, 900);
  const [x, y] = [(w - s) / 2, (h - s * 0.4) / 2];
  return box(
    w,
    h,
    sea() + sprite('glacier-hover', x, y, s, s * 0.4, '-75 -30 155 62', NARWHAL),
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

/** Snowy mountains across a box of `w` x `h` px. */
export function mountains(w, h) {
  const M = Math.min(w * 1.15, h * 1.65);
  const foot = Math.min(h, h / 2 + M * 0.45);
  let far = '';
  for (const [x, half, tall] of [
    [0.03, 0.38, 0.43],
    [0.3, 0.32, 0.31],
    [0.66, 0.36, 0.38],
    [0.97, 0.4, 0.48],
  ])
    far += snowyPeak(w * x, foot, M * half * Math.max(1, w / M / 1.4), M * tall);
  const plain = `<rect y="${fx(foot - 1)}" width="${fx(w)}" height="${fx(h - foot + 1)}" style="fill:#dcebf7"/>`;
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
export function snow(w, h, seed = 8) {
  const r = seeded(seed);
  const n = Math.round(9 + (7 * Math.max(w, h)) / Math.min(w, h));
  let out = '';
  for (let i = 0; i < n; i++) {
    const s = between(r, 2.4, 6);
    out += drifter(
      r,
      {
        x: ((i * 0.618) % 1) * 100, // (spread about)
        size: s,
        y0: '-8cqmin',
        y1: 'calc(100cqh + 2cqmin)',
        fall: [12 - s, 16 - s],
        sway: [2.5, 5],
        swayX: between(r, 3, 7),
      },
      `<svg viewBox="-10 -10 20 20"><circle r="8" style="fill:${i % 3 ? '#a3c8e8' : '#fff'}"/></svg>`
    );
  }
  return box(w, h, out, 'glacier-cut');
}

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

/**
 * Something drifting across the screen: it travels from --y0 to --y1 (falling
 * or rising) while it sways and turns (`inner`: glacier-sway, or glacier-tumble for
 * something that flips over as it goes). One element, two animations (see
 * .glacier-fall in glacier.css). --rs is where it rests when motion
 * is reduced.
 */
function drifter(
  r,
  { x, size, y0 = '-12cqh', y1 = '112cqh', fall, sway, swayX, turn = [0, 0], inner = 'glacier-sway', op = 1 },
  svg
) {
  const r0 = turn[0];
  const r1 = turn[1];
  return el(
    `glacier-fall ${inner}`,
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

// A penguin standing on (0, 0), 40 tall.
const PENGUIN =
  '<path d="M0 -40C9 -40 12 -33 11 -26C16 -18 16 -6 9 0H-9C-16 -6 -16 -18 -11 -26C-12 -33 -9 -40 0 -40Z" style="fill:#22354f"/><path d="M0 -27C8 -27 10 -14 6 -2H-6C-10 -14 -8 -27 0 -27Z" style="fill:#fff"/><path d="M1 -34L9 -32L1 -30Z" style="fill:#ffb020"/><circle cx="-1" cy="-34.4" r="1.3" style="fill:#fff"/><path d="M-9 0h7v2.6h-8ZM2 0h7l1 2.6H2Z" style="fill:#ffb020"/>';

// A narwhal swimming to the right, about 150 long with its tusk.
const NARWHAL =
  '<path d="M-50 4C-34 -14 6 -18 34 -8C44 -4 46 4 38 8C16 17 -20 16 -50 4Z" style="fill:#5f87b5"/><path d="M-44 6C-20 16 16 17 38 8C44 5 45 2 43 -1C30 8 -10 12 -44 6Z" style="fill:#d5e6f4"/><path d="M-48 4C-58 -2 -64 -10 -72 -11C-70 -4 -66 2 -60 5C-67 8 -70 14 -71 20C-62 18 -54 12 -46 6Z" style="fill:#4d76a5"/><path d="M8 10C6 18 0 24 -8 25C-8 18 -6 13 -2 9Z" style="fill:#4d76a5"/><path d="M42 -3L78 -12L42 1Z" style="fill:#f2d190"/><circle cx="33" cy="-1" r="1.9" style="fill:#12304a"/><path d="M-20 -8q3 2 6 0M-6 -10q3 2 6 0M-30 -3q3 2 6 0M10 -9q3 2 6 0" style="fill:none;stroke:#456c98;stroke-width:1.8;stroke-linecap:round"/>';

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

/** A snowy mountain standing on (x, foot): `w` px wide on each side of its top, and `t` tall. */
const snowyPeak = (x, foot, w, t) =>
  poly(
    [
      [x - w, foot],
      [x, foot - t],
      [x + w, foot],
    ],
    'fill:#c3d8ec'
  ) +
  poly(
    [
      [x, foot - t],
      [x + w, foot],
      [x + w * 0.1, foot],
    ],
    'fill:#7fa1c4;fill-opacity:.3'
  ) +
  poly(
    [
      [x - w * 0.34, foot - t * 0.66],
      [x, foot - t],
      [x + w * 0.34, foot - t * 0.66],
      [x + w * 0.16, foot - t * 0.6],
      [x + w * 0.05, foot - t * 0.7],
      [x - w * 0.12, foot - t * 0.58],
    ],
    'fill:#fff'
  );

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

/**
 * A floe `fw` px across riding the swell, its middle at (x, wy) on the
 * waterline. birds: the penguins on it, hopping: [where (in parts of its width
 * from the middle), how tall (px), which way it faces (1 or -1), seconds].
 */
function floeAt(r, x, wy, fw, birds) {
  let inner = `<svg viewBox="${fx(-fw * 0.55)} ${fx(-fw * 0.6)} ${fx(fw * 1.1)} ${fx(fw * 0.85)}">${floe(fw)}</svg>`;
  for (const [at, S, way, secs] of birds)
    inner += sprite(
      'glacier-hop',
      fw * (0.55 + at) - S * 0.5,
      fw * 0.49 - S,
      S,
      S * 1.08,
      '-20 -40 40 43.2',
      put(PENGUIN, 0, 0, way, 1),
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
/** A soft round dot of colour, for `cluster`: bright in the middle, gone at the edge. */
const dot = (core, rgb, a = 0.8) =>
  `radial-gradient(closest-side, ${core}, rgba(${rgb}, ${a}) 62%, transparent)`;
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
/**
 * A colour gradient for <defs>, down the shape unless `way` says otherwise
 * ([x1, y1, x2, y2] in parts of the shape). stops: [offset 0-1, colour,
 * opacity (1 if left out)].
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
/** An SVG in the scene's own pixels, but only its part from `top` down to `bottom`: the phone needn't keep a picture of the rest. */
const strip = (W, H, inner, top, bottom = H) => {
  const y = Math.max(0, Math.floor(top));
  const h = Math.ceil(bottom) - y;
  return `<svg style="position:absolute;left:0;top:${y}px;width:100%;height:${h}px" viewBox="0 ${y} ${fx(W)} ${h}" preserveAspectRatio="none">${inner}</svg>`;
};
/** A strip (as `strip`) that moves or fades: an element no bigger than the strip itself. */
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
    id: 'narwhal',
    name: { en: 'Narwhal', es: 'Narval' },
    fills: true,
    wide: true,
    draw: (w, h) => narwhal(w, h),
  },
  {
    id: 'penguins-on-ice',
    name: { en: 'Penguins on a floe', es: 'Pingüinos en un témpano' },
    fills: true,
    wide: true,
    draw: (w, h) => penguinsOnIce(w, h),
  },
  {
    id: 'shoal',
    name: { en: 'Shoal of fish', es: 'Banco de peces' },
    fills: true,
    draw: (w, h) => shoal(w, h),
  },
  { id: 'ice-floe', name: { en: 'Ice floe', es: 'Témpano' }, draw: (s) => iceFloe(s) },
  {
    id: 'mountains',
    name: { en: 'Snowy mountains', es: 'Montañas nevadas' },
    fills: true,
    wide: true,
    draw: (w, h) => mountains(w, h),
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
