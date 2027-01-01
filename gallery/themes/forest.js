/*! Forest, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A pine forest at night, seen from between two big old trees: rows of pines
// with mist and shafts of pale light between them, a stag in a clearing, an owl
// on a branch, a pool, toadstools, fireflies, and now and then a pair of eyes
// in the dark. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and forest.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="forest.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, stag } from './forest.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = stag(200); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, stag, owl, pineTree, bough, pineCone,
// toadstools, fernAt, mossyStone, fireflies, watchers, mistyPines.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(94), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="forest forest-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Forest: tall pines at night in layers with mist and shafts of pale light
 * between them, a stag standing in a clearing, fireflies, and now and then a
 * pair of eyes in the dark. Seen from between two big old trees.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const [gx, gy] = wide ? [W * 0.55, H * 0.42] : [W * 0.53, H * 0.47]; // where the light comes through
  let h = el('forest-glow', {
    background: `radial-gradient(ellipse ${fx(M * 0.95)}px ${fx(M * (wide ? 0.62 : 0.86))}px at ${fx(gx)}px ${fx(gy)}px, rgba(186, 246, 212, 0.5), rgba(126, 206, 168, 0.25) 42%, transparent), linear-gradient(#0a1512, #10251d 30%, #1a3a2d 58%, #0f241b 80%, #0a1511)`,
  });
  /**
   * Trees along uneven ground, all one colour: base: how far down the ground
   * is; size: [shortest, tallest]; gap: one tree to the next, about; open: the
   * part of the way across that's left clear, if any.
   */
  const row = (base, size, gap, colour, fat, open = [2, 2]) => {
    let d = '';
    for (let x = -gap * between(r, 0, 0.6); x < W + gap; x += gap * between(r, 0.7, 1.35)) {
      const s = between(r, ...size);
      if (x / W < open[0] || x / W > open[1]) d += pine(r, x, base + M * 0.02, s, fat);
    }
    const pts = [];
    const n = Math.max(5, Math.round(W / (M * 0.2)));
    for (let i = 0; i <= n; i++) pts.push([(W * i) / n, base + M * between(r, -0.025, 0.025)]);
    return `<path d="${d}" style="fill:${colour}"/>${land(pts, W, H, colour)}`;
  };
  /** Mist lying between two rows: soft long patches in one piece, sliding slowly. */
  const mist = (y, tall, a, secs) => {
    /** One patch, w % wide, its middle x % across. */
    const blob = (x, w) =>
      `radial-gradient(closest-side, rgba(182, 240, 212, ${a}), rgba(182, 240, 212, ${fx(a * 0.45)}) 55%, transparent) ${x}% 50% / ${w}% 100% no-repeat`;
    return el('forest-mist', {
      top: `${fx(y - tall / 2)}px`,
      height: `${fx(tall)}px`,
      background: [blob(4, 48), blob(46, 40), blob(98, 52)].join(','),
      '--d': `${secs}s`,
    });
  };
  const ground = wide ? [0.62, 0.68, 0.76] : [0.545, 0.585, 0.64];
  h += screen(row(H * ground[0], [H * 0.12, H * 0.2], M * 0.085, '#43816a', 0.19));
  h += mist(H * ground[0], M * 0.3, 0.3, 38);
  h += screen(
    row(H * ground[1], [H * 0.2, H * 0.32], M * 0.15, '#2a5f4b', 0.18, wide ? [0.47, 0.62] : [0.42, 0.66])
  );
  h += mist(H * ground[1], M * 0.3, 0.24, 46);
  // shafts of light slanting down between the trees, each soft at its sides (three, one inside another)
  const [sw, sh] = [M * 1.1, wide ? M * 0.8 : gy * 1.3];
  let shafts = '';
  for (const [x, w, o] of [
    [30, 7, 0.5],
    [43, 13, 0.8],
    [62, 5, 0.6],
    [71, 10, 0.55],
  ])
    for (const k of [1, 0.72, 0.44]) {
      const [c, foot] = [x + w * 0.27, x + w * 0.35 - 24 + (x - 50) * 0.5]; // its middle, at the top and at the bottom
      shafts += `<path d="M${fx(c - w * 0.27 * k)} 0H${fx(c + w * 0.27 * k)}L${fx(foot + w * 0.65 * k)} 100H${fx(foot - w * 0.65 * k)}Z" style="fill:url(#forest-shaft);fill-opacity:${fx(o * 0.42)}"/>`;
    }
  h += el(
    'forest-shafts',
    {
      left: `${fx(gx - sw * 0.5)}px`,
      top: `${fx(wide ? gy - sh * 0.62 : 0)}px`,
      width: `${fx(sw)}px`,
      height: `${fx(sh)}px`,
    },
    `<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="width:100%;height:100%"><defs>${lin(
      'forest-shaft',
      [
        [0, '#d9ffe9', 0],
        [0.35, '#d9ffe9', 0.34],
        [1, '#d9ffe9', 0],
      ]
    )}</defs>${shafts}</svg>`
  );
  // the nearest row, leaving a clearing, where a stag stands
  h += screen(
    row(H * ground[2], [H * 0.36, H * 0.5], M * 0.2, '#16382c', 0.17, wide ? [0.4, 0.66] : [0.17, 0.84])
  );
  // (on a shorter screen than a phone's further to the right, clear of the bough that hangs in there)
  const [dx, dy, ds] = wide
    ? [W * 0.485, H * 0.775, M * 0.17]
    : [W * (H < M * 1.9 ? 0.46 : 0.27), H * 0.65, M * 0.2];
  layout.forest = { stag: [dx, dy, ds], glow: [gx, gy] };
  const stag = [dx - ds * 0.55, dy - ds * 1.1, ds, ds * 1.117, '0 -14 120 134']; // (its feet at (dx, dy))
  h += sprite('', ...stag, `<g style="fill:#0d231b">${STAG_BODY}</g>`);
  h += sprite('forest-graze', ...stag, `<g style="fill:#0d231b;stroke:#0d231b">${STAG_HEAD}</g>`);
  h += mist(H * (ground[2] + 0.03), M * 0.3, 0.13, 54);
  // a pool in the clearing, with the light in it and the trees upside down
  const [px, py, pw] = wide ? [W * 0.6, H * 0.845, M * 0.34] : [W * 0.58, H * 0.712, M * 0.33];
  const shore = Array.from({ length: 18 }, (_, i) => {
    const [x, y] = go(0, 0, i * 20, pw * between(r, 0.88, 1.08));
    return [px + x, py + y * 0.19];
  });
  const pool = `${lumps([...shore, ...shore.slice(0, 3)])}Z`;
  let ripples = '';
  for (let i = 0; i < 9; i++) {
    const t = between(r, -0.8, 0.8);
    const w = pw * between(r, 0.08, 0.3) * Math.sqrt(1 - t * t);
    ripples += `M${fx(px + pw * between(r, -0.5, 0.5) * (1 - Math.abs(t)) - w / 2)} ${fx(py + pw * 0.15 * t)}h${fx(w)}`;
  }
  let mirrored = '';
  for (let i = 0; i < 7; i++)
    mirrored += pine(r, pw * (-0.92 + i * 0.3 + between(r, -0.08, 0.08)), 0, pw * between(r, 0.5, 1), 0.2);
  let near =
    `<defs>${lin('forest-pool', [
      [0, '#8ccfae'],
      [1, '#2a5f4c'],
    ])}<clipPath id="forest-shore"><path d="${pool}"/></clipPath></defs>` +
    `<path d="${pool}" transform="translate(0 ${fx(-M * 0.008)})" style="fill:#0f2a20"/><path d="${pool}" style="fill:url(#forest-pool)"/>` +
    `<g clip-path="url(#forest-shore)"><path d="${mirrored}" transform="translate(${fx(px)} ${fx(py - pw * 0.17)}) scale(1 -.38)" style="fill:#1d4839;fill-opacity:.55"/></g>` +
    `<path d="${ripples}" style="stroke:#dffbee;stroke-opacity:.5;stroke-width:1.200;stroke-linecap:round"/>`;
  const short = H < M * 1.7; // (there's less room than on a phone)
  /** A path of ferns: n of them along y, from x0 to x1, s tall, but only `low` as tall where on a short screen they'd hide the pool, or the stones and toadstools before it. */
  const ferns = (n, x0, x1, y, s, colour, low) =>
    Array.from({ length: n }, (_, i) => {
      // (one fern)
      const x = x0 + ((x1 - x0) * (i + between(r, 0.2, 0.8))) / n;
      const tall = short && Math.abs(x - W * 0.55) < pw * 1.1 + W * 0.05 ? s * low : s;
      return `<path d="${fern(r, tall * between(r, 0.8, 1.15))}" transform="translate(${fx(x)} ${fx(y + M * between(r, -0.01, 0.02))})" style="fill:${colour}"/>`;
    }).join('');
  const across = Math.max(3, Math.round((W / M) * 3));
  // the forest floor nearer by, with ferns growing behind its edge
  const floor = wide ? 0.9 : 0.79;
  near += ferns(Math.round(across * 1.6), 0, W, H * floor + M * 0.035, M * 0.17, '#1a4334', 0.36);
  near += land(
    Array.from({ length: 6 }, (_, i) => [(W * i) / 5, H * floor + M * 0.03 * Math.sin(i * 1.9)]),
    W,
    H,
    '#0f261d'
  );
  // stones with moss on them, and toadstools
  for (const [x, y, w] of wide
    ? [
        [0.33, 0.915, 0.17],
        [0.72, 0.93, 0.12],
      ]
    : [
        [0.3, 0.845, 0.24],
        [0.7, 0.875, 0.15],
      ])
    near += put(MOSSY_STONE, W * x, H * y, (M * w) / 100);
  for (const [x, y, k, a] of wide
    ? [
        [0.405, 0.925, 0.075, -8],
        [0.425, 0.935, 0.05, 10],
        [0.68, 0.94, 0.06, 6],
      ]
    : [
        [0.44, 0.86, 0.1, -8],
        [0.495, 0.872, 0.066, 10],
        [0.6, 0.885, 0.075, 6],
      ])
    near += `<g transform="translate(${fx(W * x)} ${fx(H * y)}) rotate(${a}) scale(${fx((M * k) / 40)})">${TOADSTOOL}</g>`;
  h += strip(W, H, near, py - pw * 0.25);
  // two big old trees, one at each side of the screen, their bark catching the light
  let old = '';
  for (const [x, half, side] of wide
    ? [
        [W * -0.005, M * 0.075, 1],
        [W * 1.005, M * 0.07, -1],
      ]
    : [
        [W * -0.012, M * 0.078, 1],
        [W * 1.014, M * 0.07, -1],
      ]) {
    const edge = [];
    for (let y = -10; y <= H + 10; y += M * 0.045) {
      const t = Math.max(0, (y / H - 0.72) / 0.28); // (it spreads into its roots)
      edge.push([
        x + side * (half * (0.82 + 0.18 * (y / H)) + M * 0.11 * t * t + M * between(r, -0.005, 0.005)),
        y,
      ]);
    }
    const line = edge.map(([a, b]) => `${fx(a)} ${fx(b)}`).join('L');
    old += `<path d="M${fx(x - side * M)} -10L${line}L${fx(x - side * M)} ${fx(H + 10)}Z" style="fill:#07110c"/>`;
    let bark = '';
    for (let i = 0; i < 46; i++) {
      const [a, b] = edge[Math.floor(r() * (edge.length - 3))];
      const back = side * half * between(r, 0.05, 0.62);
      bark += `M${fx(a - back)} ${fx(b)}q${fx(M * between(r, -0.008, 0.008))} ${fx(M * 0.03)} ${fx(M * between(r, -0.004, 0.004))} ${fx(M * between(r, 0.05, 0.1))}`;
    }
    let caught = '';
    for (let k = 1; k < edge.length - 2; k++) {
      if (r() < 0.35) continue;
      const [[a, b], [c, d]] = [edge[k], edge[k + 1]];
      caught += `M${fx(a)} ${fx(b)}L${fx(c)} ${fx(d)}L${fx(c - side * M * 0.012)} ${fx(d - M * 0.004)}L${fx(a - side * M * 0.005)} ${fx(b)}Z`;
    }
    old += `<path d="${bark}" style="stroke:#163226;stroke-width:${fx(M * 0.005)};stroke-linecap:round"/><path d="${caught}" style="fill:#3a7a60;fill-opacity:.6"/>`;
  }
  // a dead branch for the owl to sit on
  const [ox, oy, os] = wide ? [W * 0.925, H * 0.44, M * 0.13] : [W * 0.885, H * 0.552, M * 0.12];
  old += `<path d="M${W + 5} ${fx(oy + M * 0.035)}Q${fx(ox + os * 0.5)} ${fx(oy - M * 0.004)} ${fx(ox - os * 0.75)} ${fx(oy + M * 0.004)}L${fx(ox - os * 1.15)} ${fx(oy - M * 0.03)}L${fx(ox - os * 0.92)} ${fx(oy + M * 0.012)}L${fx(ox - os * 1.2)} ${fx(oy + M * 0.026)}L${fx(ox - os * 0.7)} ${fx(oy + M * 0.02)}Q${fx(ox + os * 0.4)} ${fx(oy + M * 0.02)} ${W + 5} ${fx(oy + M * 0.07)}Z" style="fill:#07110c"/>`;
  h += screen(old);
  h += sprite('', ox - os * 0.375, oy - os * 0.95, os * 0.75, os, '0 0 60 80', OWL);
  h += eyes(ox, oy - os * 0.65, os * 0.42, 'forest-owl', {});
  // boughs hanging in from the top corners
  const green = ['#0c1f17', '#2c6350', '#0a1510'];
  for (const [x, y, k, a, way] of wide
    ? [
        [-0.01, 0.07, 0.5, 8, 1],
        [1.01, 0.02, 0.56, 12, -1],
        [-0.01, 0.4, 0.26, 2, 1],
      ]
    : [
        [-0.03, 0.045, 0.62, 8, 1],
        [1.03, 0.015, 0.7, 14, -1],
        [-0.03, 0.44, 0.34, 0, 1],
      ]) {
    const L = M * k;
    const [back, reach] = [L * 0.12, L * 1.15];
    h += rocker(
      W * x,
      H * y,
      way > 0 ? [back, L * 0.4, reach, L * 0.72] : [reach, L * 0.4, back, L * 0.72],
      `<g transform="scale(${way} 1) rotate(${a})">${pineBough(r, L, green)}</g>`,
      { turn: 1.4, secs: between(r, 5, 7), delay: r() * 8 }
    );
  }
  // the nearest ferns, dark, along the bottom
  h += strip(
    W,
    H,
    `<path d="M-5 ${fx(H - M * 0.05)}Q${fx(W / 2)} ${fx(H - M * 0.09)} ${W + 5} ${fx(H - M * 0.045)}V${H + 5}H-5Z" style="fill:#08130e"/>` +
      ferns(Math.round(across * 1.4), -M * 0.05, W + M * 0.05, H + 2, M * 0.2, '#0a1912', 0.42),
    H - M * 0.3
  );
  // eyes that open in the dark, look about and are gone: [x, y, size]
  const dark = wide
    ? [
        [0.05, 0.66, 1],
        [0.95, 0.7, 0.9],
        [0.16, 0.93, 1.1],
        [0.85, 0.945, 1],
      ]
    : [
        [0.08, 0.73, 1],
        [0.93, 0.74, 0.9],
        [0.9, 0.93, 1.1],
        [0.12, 0.935, 1],
      ];
  Object.assign(layout.forest, { eyes: dark, floor });
  dark.forEach(([x, y, s], i) => {
    h += eyes(W * x, H * y, M * 0.05 * s, 'forest-eyes', {
      '--d': `${24 + i * 5}s`,
      '--delay': `${-i * 9 - 4}s`,
    });
  });
  // fireflies: a spark in a soft glow
  for (let i = 0; i < 13; i++) {
    const s = M * between(r, 0.03, 0.055);
    h += el('forest-firefly forest-fly', {
      left: `${fx(W * between(r, 0.02, 0.96))}px`,
      top: `${fx(H * between(r, 0.42, 0.95))}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--dx': `${fx(M * between(r, -0.12, 0.12))}px`,
      '--dy': `${fx(-M * between(r, 0.04, 0.16))}px`,
      '--d': `${fx(between(r, 5, 9))}s`,
      '--delay': `${fx(-r() * 9)}s`,
    });
  }
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The whole forest
 * wakes: the light grows, fireflies swarm up, and eyes open everywhere in the
 * dark to watch.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.forest-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 2);
  const layer = document.createElement('div');
  layer.className = 'forest-win';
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

/** Win: the whole forest wakes: fireflies swarm up, and eyes open everywhere to watch. */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  let h = '';
  const { eyes: spots, glow, floor } = { ...layout.forest, eyes: [...layout.forest.eyes] };
  // more eyes, but only where it's dark: among the ferns, and in the trees at the sides
  for (let tries = 0; spots.length < 15 && tries < 400; tries++) {
    const x = between(r, 0.05, 0.95);
    const y = between(r, 0.46, 0.96);
    if (y < floor + 0.02 && Math.abs(x - 0.5) < 0.38) continue;
    if (spots.every(([a, b]) => Math.hypot((a - x) * W, (b - y) * H) > M * 0.13))
      spots.push([x, y, between(r, 0.6, 1.2)]);
  }
  // the light through the trees grows
  const S = M * 1.5;
  h += el('forest-flare forest-greenflare', {
    left: `${fx(glow[0] - S / 2)}px`,
    top: `${fx(glow[1] - S / 2)}px`,
    width: `${fx(S)}px`,
    height: `${fx(S)}px`,
  });
  spots.forEach(([x, y, s], i) => {
    h += eyes(W * x, H * y, M * 0.055 * s, 'forest-eyes-once', {
      '--t': `${fx(0.15 + ((i * 7) % 15) * 0.09)}s`,
      '--d': '2.8s',
    });
  });
  for (let i = 0; i < 9; i++) {
    const bits = [];
    for (let k = 0; k < 9; k++)
      bits.push([
        M * between(r, -0.2, 0.2),
        M * between(r, -0.18, 0.18),
        M * between(r, 0.022, 0.045),
        dot('#fffbd0', '230, 255, 122', 0.7),
      ]);
    h += cluster('forest-gush', W * (0.08 + (i / 8) * 0.84), H * between(r, 0.8, 1.05), bits, {
      '--up': `${fx(-H * between(r, 0.4, 0.8))}px`,
      '--d': `${fx(between(r, 2.2, 3))}s`,
      '--t': `${fx(((i * 4) % 9) * 0.13)}s`,
    });
  }
  return h;
}

// ---------------- one thing at a time ----------------

/** A stag, `size` px across, looking about. colour: any CSS colour. */
export const stag = (size, colour = '#0b1d16') =>
  box(
    size,
    size,
    sprite(
      '',
      size * 0.08,
      size * 0.02,
      size * 0.86,
      size * 0.96,
      '0 -14 120 134',
      `<g style="fill:${colour}">${STAG_BODY}</g>`
    ) +
      sprite(
        'forest-graze',
        size * 0.08,
        size * 0.02,
        size * 0.86,
        size * 0.96,
        '0 -14 120 134',
        `<g style="fill:${colour};stroke:${colour}">${STAG_HEAD}</g>`
      )
  );

/** An owl on a branch, `size` px across, blinking. */
export const owl = (size) =>
  box(
    size,
    size,
    screen(
      `<path d="M${fx(size * 0.02)} ${fx(size * 0.86)}Q${fx(size * 0.5)} ${fx(size * 0.8)} ${fx(size * 0.98)} ${fx(size * 0.84)}V${fx(size * 0.89)}Q${fx(size * 0.5)} ${fx(size * 0.88)} ${fx(size * 0.02)} ${fx(size * 0.93)}Z" style="fill:#07110c"/>`
    ) +
      sprite('', size * 0.2, size * 0.05, size * 0.6, size * 0.8, '0 0 60 80', OWL) +
      eyes(size / 2, size * 0.29, size * 0.33, 'forest-owl', {})
  );

/** A pine, `size` px tall, on its own. Another `seed` grows it another way. */
export function pineTree(size, seed = 3, colour = '#143328') {
  return box(
    size,
    size,
    screen(
      `<path d="${pine(seeded(seed), size / 2, size * 0.97, size * 0.93, 0.27)}" style="fill:${colour}"/>`
    )
  );
}

/** A pine bough with cones reaching in from the left, filling a box of `w` x `h` px, rocking. */
export function bough(w, h, seed = 4) {
  const L = Math.min(w * 0.84, h * 1.45);
  return box(
    w,
    h,
    rocker(
      -L * 0.02,
      h * 0.3,
      [L * 0.12, L * 0.4, L * 1.15, L * 0.72],
      pineBough(seeded(seed), L, ['#0f2b20', '#3c8a70', '#0a1510']),
      { turn: 2, secs: 5 }
    ),
    'forest-cut'
  );
}

/** A pine cone, `size` px tall, swinging. */
export const pineCone = (size) =>
  box(size, size, sprite('forest-hang', 0, 0, size, size, '-25 -4 50 50', PINE_CONE));

/** Two toadstools, `size` px across. */
export const toadstools = (size) =>
  box(
    size,
    size,
    sprite(
      '',
      0,
      0,
      size,
      size,
      '-32 -46 64 64',
      `<g transform="translate(-7 9) rotate(-7)">${TOADSTOOL}</g><g transform="translate(18 12) rotate(9) scale(.62)">${TOADSTOOL}</g>`
    )
  );

/** A fern, `size` px across. */
export const fernAt = (size, colour = '#3f8a5c') =>
  box(
    size,
    size,
    screen(
      `<path d="${fern(seeded(3), size * 0.54)}" transform="translate(${fx(size / 2)} ${fx(size * 0.8)})" style="fill:${colour}"/>`
    )
  );

/** A stone with moss over it, `size` px across. */
export const mossyStone = (size) =>
  box(size, size, sprite('', 0, 0, size, size, '-58 -74 116 116', MOSSY_STONE));

/** Fireflies, filling a box of `w` x `h` px. */
export function fireflies(w, h, seed = 6) {
  const r = seeded(seed);
  const m = Math.min(w, h);
  let out = '';
  for (let i = 0; i < Math.round((14 * w) / m); i++) {
    const s = m * between(r, 0.06, 0.12);
    out += el('forest-firefly forest-fly', {
      left: `${fx(w * r() - s / 2)}px`,
      top: `${fx(h * between(r, 0.12, 1) - s / 2)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--dx': `${fx(m * between(r, -0.3, 0.3))}px`,
      '--dy': `${fx(-m * between(r, 0.05, 0.3))}px`,
      '--d': `${fx(between(r, 3, 6))}s`,
      '--delay': `${fx(-r() * 6)}s`,
    });
  }
  return box(w, h, out, 'forest-cut');
}

/** Pairs of eyes opening in the dark, filling a box of `w` x `h` px. */
export function watchers(w, h, seed = 8) {
  const r = seeded(seed);
  const m = Math.min(w, h);
  const spots = [];
  for (let tries = 0; spots.length < Math.round((8 * w) / m) && tries < 400; tries++) {
    const [x, y] = [w * between(r, 0.12, 0.88), h * between(r, 0.1, 0.9)];
    if (spots.every(([a, b]) => Math.hypot(a - x, (b - y) * 1.6) > m * 0.3)) spots.push([x, y]);
  }
  return box(
    w,
    h,
    el('forest-full', { background: 'radial-gradient(circle, #12291f, #07110c)' }) +
      spots
        .map(([x, y], i) =>
          eyes(x, y, m * between(r, 0.15, 0.27), 'forest-eyes', {
            '--d': '14s',
            '--delay': `${fx(-9.4 - i * 1.7)}s`,
          })
        )
        .join(''),
    'forest-cut'
  );
}

/** Rows of pines in the mist with light coming through them, filling a box of `w` x `h` px. Another `seed` plants them another way. */
export function mistyPines(w, h, seed = 5) {
  const r = seeded(seed);
  const m = Math.min(w, h);
  let out = '';
  for (const [y, s0, s1, gap, colour] of [
    [0.74, 0.28, 0.42, 0.13, '#4b8f76'],
    [0.84, 0.44, 0.66, 0.24, '#2a5f4b'],
    [0.96, 0.66, 0.98, 0.42, '#143328'],
  ]) {
    let d = '';
    for (let x = -m * gap * r(); x < w + m * gap; x += m * gap * between(r, 0.7, 1.35))
      d += pine(r, x, h * y + m * 0.03, m * between(r, s0, s1), 0.19);
    out += screen(
      `<path d="${d}" style="fill:${colour}"/>${land(
        [
          [0, h * y],
          [w * 0.4, h * (y + 0.015)],
          [w, h * (y - 0.015)],
        ],
        w,
        h,
        colour
      )}`
    );
    out += el('forest-mist', {
      top: `${fx(h * (y - 0.16))}px`,
      height: `${fx(h * 0.3)}px`,
      background: `radial-gradient(closest-side, rgba(182, 240, 212, .3), transparent) 12% 50% / 60% 100% no-repeat, radial-gradient(closest-side, rgba(182, 240, 212, .3), transparent) 92% 50% / 62% 100% no-repeat`,
      '--d': `${fx(9 + y * 8)}s`,
    });
  }
  return box(
    w,
    h,
    el('forest-full', { background: 'radial-gradient(ellipse at 55% 45%, #a9dcc0, #3f7c65 45%, #12291f)' }) +
      out,
    'forest-cut'
  );
}

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

/**
 * The outline of a pine standing on (x, y), `h` tall: a trunk, and tiers of
 * boughs one over another, each hanging lower at its tips, with ragged ends.
 * Part of a path. fat: how far the lowest boughs reach, as a part of h.
 */
function pine(r, x, y, h, fat = 0.2) {
  const tiers = Math.min(13, Math.round(6 + h / 45));
  const leg = h * 0.013;
  let d = `M${fx(x - leg)} ${fx(y)}H${fx(x + leg)}L${fx(x + leg * 0.7)} ${fx(y - h * 0.6)}H${fx(x - leg * 0.7)}Z`;
  const deep = (h * 0.9) / tiers; // one tier to the next
  for (let i = 0; i < tiers; i++) {
    const top = y - h + (i ? deep * (i - 0.8) : 0);
    const low = y - h + deep * (i + 1);
    const reach = h * fat * (0.13 + 0.87 * ((i + 1) / tiers) ** 0.92);
    const [a, b] = [reach * between(r, 0.8, 1.16), reach * between(r, 0.8, 1.16)];
    const [ya, yb] = [low + deep * between(r, 0, 0.3), low + deep * between(r, 0, 0.3)];
    d += `M${fx(x)} ${fx(top)}Q${fx(x - a * 0.3)} ${fx(low - deep * 0.25)} ${fx(x - a)} ${fx(ya)}`;
    // back along underneath, from one tip to the other: ends of boughs hanging down
    const n = 3 + Math.round(reach / (h * 0.045));
    for (let k = 1; k < n * 2; k++) {
      const u = k / (n * 2);
      const arch = 4 * u * (1 - u); // (the middle hangs less than the tips)
      const px = x - a + (a + b) * (u + between(r, -0.012, 0.012));
      const py =
        ya + (yb - ya) * u - deep * 0.3 * arch + (k % 2 ? -deep * 0.2 : deep * between(r, 0.02, 0.2));
      d += `L${fx(px)} ${fx(py)}`;
    }
    d += `L${fx(x + b)} ${fx(yb)}Q${fx(x + b * 0.3)} ${fx(low - deep * 0.25)} ${fx(x)} ${fx(top)}Z`;
  }
  return d;
}

/**
 * A pine bough close to, from (0, 0) reaching right and drooping, L long:
 * twigs thick with needles, and a cone or two. Colours: [needles in the dark,
 * needles in the light, wood].
 */
function pineBough(r, L, [dark, lit, wood]) {
  /** A place `t` of the way along the main stem. */
  const at = (t) => [L * t, L * (0.02 + 0.2 * t * t)];
  let stems = `M0 0Q${fx(L * 0.5)} ${fx(L * 0.02)} ${at(1).map(fx).join(' ')}`;
  const needles = ['', ''];
  /** Needles along a twig from (x, y) in direction `a`, `len` long. */
  const twig = (x, y, a, len) => {
    const n = Math.round(len / (L * 0.013));
    for (let k = 0; k <= n; k++) {
      const [px, py] = go(x, y, a + 10 * (k / n), (len * k) / n);
      const q = L * 0.075 * (1 - 0.45 * (k / n)) * between(r, 0.8, 1.1);
      for (const side of [-1, 1]) {
        const [ex, ey] = go(px, py, a + side * between(r, 26, 46), q);
        needles[side < 0 && r() < 0.55 ? 1 : 0] += `M${fx(px)} ${fx(py)}L${fx(ex)} ${fx(ey)}`;
      }
    }
  };
  for (let i = 0; i < 9; i++) {
    const t = 0.14 + i * 0.1;
    const [x, y] = at(t);
    const a = i % 2 ? between(r, 52, 74) : between(r, 128, 152);
    const len = L * 0.34 * (1.1 - t * 0.7);
    stems += `M${fx(x)} ${fx(y)}L${go(x, y, a + 5, len)
      .map(fx)
      .join(' ')}`;
    twig(x, y, a, len);
  }
  twig(...at(0.55), 107, L * 0.5);
  let cones = '';
  for (const [t, k] of [
    [0.3, 1],
    [0.62, 0.86],
  ]) {
    const [x, y] = at(t);
    cones += put(PINE_CONE, x + L * 0.01, y + L * 0.02, (L * 0.1 * k) / 40);
  }
  /** Many needles, all in one path. */
  const lot = (d, c) => `<path d="${d}" style="stroke:${c};stroke-width:${fx(L * 0.0085)}"/>`;
  return `${lot(needles[0], dark)}<path d="${stems}" style="stroke:${wood};stroke-width:${fx(L * 0.018)};stroke-linecap:round"/>${lot(needles[1], lit)}${cones}`;
}

/** A pine cone hanging from (0, 0), 40 tall: rows of scales, each catching a little light. */
const PINE_CONE = (() => {
  let h =
    '<path d="M0-2V6" style="stroke:#3a2a1b;stroke-width:3"/><path d="M0 4C10 6 13 16 11 26C9 36 4 41 0 42C-4 41-9 36-11 26C-13 16-10 6 0 4Z" style="fill:#2b1d12"/>';
  for (let j = 0; j < 6; j++)
    for (let i = 0; i < 3; i++) {
      const w = 10.5 * Math.sin((0.25 + (j / 6) * 0.68) * Math.PI) + 1;
      const x = (i - 1 + (j % 2 ? 0.5 : 0)) * w * 0.72;
      if (Math.abs(x) > w) continue;
      h += `<path d="M${fx(x - w * 0.36)} ${fx(8 + j * 5.4)}Q${fx(x)} ${fx(16 + j * 5.4)} ${fx(x + w * 0.36)} ${fx(8 + j * 5.4)}Q${fx(x)} ${fx(5 + j * 5.4)} ${fx(x - w * 0.36)} ${fx(8 + j * 5.4)}Z" style="fill:#5b4027"/>`;
    }
  return h;
})();

/**
 * A stag from the side, looking left, in a 120 x 134 box from (0, -14), its
 * feet at y = 118: its body (with its far legs), and its head and neck, which
 * are a picture of their own that moves.
 */
const STAG_BODY =
  '<path d="M43 74L40 90L39.500 104L38 118H41.500L43 104L46 91L50 80ZM85 78L82 90L84.500 103L84 118H87.500L88 102L86.500 91L92 80Z"/>' +
  '<path d="M34 64L38 72C41 77 44 81 45.500 86L46.500 103L45.500 118H50L51 103L52 90L56 79C64 81.500 74 81 82 77C85 81 89 85 93.500 89L95.500 103L95 118H99.500L100 102L98.500 89C99 82 101 76 101 69L104.500 73C105.500 69 104.500 64 101 60.500C96 55.500 88 54 80 54.500C70 55.500 60 57 52 53.500L42 52Z"/>';

const STAG_HEAD =
  '<path d="M13.500 40.500C13 38.500 14.500 37 17 36C20 34.500 22 32.500 24.500 30.500C26.500 28 29.500 27 32.500 28.500C35 25.500 39.500 23.500 43.500 24.500C42 29 38.500 32 35 33.500C38 40 43 47 52 53.500L47 76C40 72 33 62 28.500 51.500C25.500 49.500 21 47.500 17.500 46C14.500 45 13.800 42.500 13.500 40.500Z"/>' +
  '<path d="M27 29C27.500 20 20 16 18.500 4M25.800 21.500C20 21.500 15 18 12.500 12.500M21 13C16 13 11.500 9.500 10 4.500M30.500 28.500C33 20 40 15 43 3M34 20C39.500 20.500 45 17.500 48 12M39.500 12C44 12 48.500 8.500 51 3" style="fill:none;stroke-width:2.200;stroke-linecap:round"/>';

/** An owl sitting, in a 60 x 80 box, its feet at (30, 76): all but its eyes, which blink. */
const OWL =
  '<path d="M30 7C38 7 44 9 48 5C49 12 48 17 47 21C52 30 54 42 52 54C50 66 42 74 30 75C18 74 10 66 8 54C6 42 8 30 13 21C12 17 11 12 12 5C16 9 22 7 30 7Z" style="fill:#0b1a14"/>' +
  '<path d="M10 40C8 54 12 66 22 73C18 62 16 52 17 38ZM50 40C52 54 48 66 38 73C42 62 44 52 43 38Z" style="fill:#142c22"/>' +
  '<path d="M23 44l3.500 4l3.500-4l3.500 4l3.500-4M21 52l4.500 4l4.500-4l4.500 4l4.500-4M23 60l3.500 4l3.500-4l3.500 4l3.500-4" style="fill:none;stroke:#23483a;stroke-width:1.700;stroke-linecap:round;stroke-linejoin:round"/>' +
  '<circle cx="21" cy="24" r="10.500" style="fill:#142c22"/><circle cx="39" cy="24" r="10.500" style="fill:#142c22"/><path d="M27.500 30H32.500L30 36Z" style="fill:#c9a24a"/><path d="M24 74v4M27 74.500v4M33 74.500v4M36 74v4" style="stroke:#c9a24a;stroke-width:1.800;stroke-linecap:round"/>';

/** A stone 100 wide lying on y = 0, moss over its top. */
const MOSSY_STONE =
  '<ellipse cy="2" rx="53" ry="4.500" style="fill:#07120d;fill-opacity:.55"/><path d="M-43 4C-54 2-52-12-44-21C-38-29-31-34-22-36C-2-42 22-38 36-24C46-15 55 1 43 4Q0 7-43 4Z" style="fill:#2c4d40"/><path d="M-43 4C-54 2-50-14-38-25C-30-10-10-6 12-10C28-12 42-8 49-3Q49 3 43 4Q0 7-43 4Z" style="fill:#1b352b"/>' +
  '<path d="M-44-18C-38-30-30-34-22-36C-2-42 22-38 36-24C32-20 28-25 23-21C19-15 14-24 8-22C2-18-3-27-9-24C-14-17-20-27-26-23C-32-16-37-24-44-18Z" style="fill:#3f8a5c"/><path d="M-30-31C-14-40 12-39 27-30C14-34-12-35-30-31Z" style="fill:#74c48e"/>';

/** A toadstool standing on (0, 0), about 40 tall. */
const TOADSTOOL =
  '<path d="M-4 1C-3-8-3-14-4-22H4C3-14 4-8 5 1Z" style="fill:#c9b896"/><path d="M1 1C2-8 1-14 1-22H4C3-14 4-8 5 1Z" style="fill:#8f7f62"/>' +
  '<path d="M-19-20C-18-33-9-40 0-40S18-33 19-20C12-17-12-17-19-20Z" style="fill:#c9573f"/><path d="M4-39.500C13-37 18-30 19-20C15-18 11-18 7-17.800C11-26 9-34 4-39.500Z" style="fill:#93392c"/><path d="M-19-20C-12-17 12-17 19-20C12-23-12-23-19-20Z" style="fill:#6d5a45"/>' +
  '<circle cx="-8" cy="-29" r="2.600" style="fill:#f3e6cf"/><circle cx="1" cy="-34.500" r="2.200" style="fill:#f3e6cf"/><circle cx="4" cy="-26" r="2" style="fill:#f3e6cf"/><circle cx="-13" cy="-23.500" r="1.500" style="fill:#f3e6cf"/>';

/** A fern: fronds arching out from (0, 0), s long, leaflets down both sides of each. Part of a path. */
function fern(r, s) {
  let d = '';
  for (const a of [-72, -44, -16, 14, 42, 70]) {
    const L = s * between(r, 0.8, 1.1);
    const [mx, my] = go(0, 0, a * 0.55, L * 0.66);
    const [tx, ty] = go(0, 0, a, L * 1.02);
    const n = 13;
    for (let k = 2; k <= n; k++) {
      const t = k / n;
      const px = 2 * t * (1 - t) * mx + t * t * tx;
      const py = 2 * t * (1 - t) * my + t * t * ty;
      const len = L * 0.21 * Math.sin(Math.PI * Math.min(1, 0.16 + t * 0.86)) + L * 0.02;
      const way = a * (0.35 + t * 0.95);
      for (const side of [-1, 1]) {
        const [ex, ey] = go(px, py, way + side * 62, len);
        const [wx, wy] = go(px, py, way, L * 0.055);
        const [bx, by] = go(px, py, way + side * 34, len * 0.62);
        // (all drawn the same way round: where two that aren't lie over each other, there's a hole)
        d +=
          side < 0
            ? `M${fx(px)} ${fx(py)}L${fx(ex)} ${fx(ey)}Q${fx(bx)} ${fx(by)} ${fx(wx)} ${fx(wy)}Z`
            : `M${fx(px)} ${fx(py)}L${fx(wx)} ${fx(wy)}Q${fx(bx)} ${fx(by)} ${fx(ex)} ${fx(ey)}Z`;
      }
    }
    d += `M${fx(-L * 0.012)} 0Q${fx(mx)} ${fx(my)} ${fx(tx)} ${fx(ty)}Q${fx(mx + L * 0.02)} ${fx(my)} ${fx(L * 0.012)} 0Z`;
  }
  return d;
}

/** A pair of round eyes at (x, y), `s` from one side to the other. */
const eyes = (x, y, s, cls, vars) =>
  sprite(
    cls,
    x - s / 2,
    y - s * 0.22,
    s,
    s * 0.44,
    '0 0 50 22',
    '<circle cx="11" cy="11" r="10" style="fill:#ffe27a"/><circle cx="39" cy="11" r="10" style="fill:#ffe27a"/><ellipse cx="12.5" cy="11" rx="4" ry="6" style="fill:#0a1511"/><ellipse cx="40.5" cy="11" rx="4" ry="6" style="fill:#0a1511"/><circle cx="9.5" cy="7.5" r="2" style="fill:#fff"/><circle cx="37.5" cy="7.5" r="2" style="fill:#fff"/>',
    vars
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
function fx(n) {
  return Math.round(n * 100) / 100;
}
/**
 * A <div> of a scene, as HTML (forest.css places it absolutely). `cls`: its classes;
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
/** An SVG as big as the scene, drawn in its pixels. */
const screen = (inner, cls = 'forest-full') =>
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
    `forest-cluster ${cls}`,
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
/** The stops of a gradient: [offset, colour, opacity] each. */
const gradientStops = (stops) =>
  stops
    .map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}"${a < 1 ? ` stop-opacity="${a}"` : ''}/>`)
    .join('');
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
 * A picture that rocks about its foot (forest-sway): `inner` is drawn about (0, 0),
 * the foot, which goes at (x, y); `box` is how far the drawing reaches from
 * there: [left, up, right, down] in px. `turn`: how many degrees it rocks.
 * `secs`: how long one swing takes; `delay`: how many seconds into it this one
 * is.
 */
function rocker(x, y, box, inner, { turn = 1.2, secs = 7, delay = 0 } = {}) {
  const [l, u, rt, d] = box;
  const w = l + rt;
  const h = u + d;
  return sprite('forest-sway', x - l, y - u, w, h, `${fx(-l)} ${fx(-u)} ${fx(w)} ${fx(h)}`, inner, {
    'transform-origin': `${fx(l)}px ${fx(u)}px`,
    '--turn': deg(turn),
    '--d': `${fx(secs)}s`,
    '--delay': `${fx(-delay)}s`,
  });
}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="forest ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'radial-gradient(circle, #5d9c82, #1b3f31)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'stag', name: { en: 'Stag', es: 'Ciervo' }, draw: (s) => stag(s) },
  { id: 'owl', name: { en: 'Owl', es: 'Búho' }, draw: (s) => owl(s) },
  {
    id: 'pines',
    name: { en: 'Misty pines', es: 'Pinos en la niebla' },
    fills: true,
    draw: (w, h) => mistyPines(w, h),
  },
  { id: 'toadstools', name: { en: 'Toadstools', es: 'Setas' }, draw: (s) => toadstools(s) },
  { id: 'pine', name: { en: 'Pine tree', es: 'Pino' }, draw: (s) => pineTree(s) },
  {
    id: 'eyes',
    name: { en: 'Eyes in the dark', es: 'Ojos en la oscuridad' },
    fills: true,
    draw: (w, h) => watchers(w, h),
  },
  { id: 'fern', name: { en: 'Fern', es: 'Helecho' }, draw: (s) => fernAt(s, '#123226') },
  { id: 'cone', name: { en: 'Pine cone', es: 'Piña' }, draw: (s) => pineCone(s) },
  { id: 'bough', name: { en: 'Pine branch', es: 'Rama de pino' }, fills: true, draw: (w, h) => bough(w, h) },
  { id: 'stone', name: { en: 'Mossy stone', es: 'Piedra con musgo' }, draw: (s) => mossyStone(s) },
  {
    id: 'fireflies',
    name: { en: 'Fireflies', es: 'Luciérnagas' },
    fills: true,
    draw: (w, h) => fireflies(w, h),
  },
];
