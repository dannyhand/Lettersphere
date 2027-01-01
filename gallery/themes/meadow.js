/*! Meadow, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// Rolling hills under a blue sky: fields and hedges, a cottage at the end of a
// path, sheep grazing, an oak, drifts of flowers in the grass and tall ones
// close by, a rabbit, butterflies, dandelion seeds on the air, and white clouds
// sailing over it all. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and meadow.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="meadow.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, butterfly } from './meadow.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = butterfly(120); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, cloud, wisps, butterfly, flower, flowerPatch,
// cottage, sheep, rabbit, oak, driftingSeeds, tuft, hills, patch, grass.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(42), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="meadow meadow-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

// A summer meadow: rolling hills with fields, a cottage at the end of a path,
// sheep, an oak, drifts of flowers in the grass and tall ones close by, a
// rabbit, butterflies, and flat white clouds sailing over it all.
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const hz = H * (wide ? 0.46 : 0.49); // about where the hills meet the sky
  const D = H - hz;
  let h = el('meadow-glow', {
    background:
      'radial-gradient(circle at 12% 6%, rgba(255, 250, 220, .9), rgba(255, 250, 220, .25) 18%, transparent 36%), linear-gradient(#72b5ef, #b4dafa 40%, #e6f5ff 54%)',
  });
  // wisps high up and low down, then clouds sailing across: small and slow
  // near the horizon, big up high
  for (let i = 0; i < 3; i++) {
    const w = between(r, 40, 80);
    h += el(
      'meadow-cloud',
      {
        top: `${fx(i % 2 ? between(r, 4, 14) : between(r, 30, 40))}%`,
        width: `${fx(w)}cqmin`,
        height: `${fx(w * 0.08)}cqmin`,
        '--rs': fx(r()),
        ...timing(r, 160, 220),
      },
      wisp(r)
    );
  }
  // (the less high the sky is, the smaller they are, or they'd lie one over another)
  const fit = Math.min(wide ? 1 : 0.76, Math.max(wide ? 0.6 : 0.55, hz / M));
  const clouds = [];
  for (let i = 0; i < 6; i++) clouds.push(0.03 + ((i + r() * 0.8) / 6) * 0.36);
  clouds.sort((a, b) => b - a); // the low, far ones first, so the near ones pass in front
  clouds.forEach((y, i) => {
    // (one cloud: the higher the bigger, and the slower the smaller)
    const full = 20 + (0.42 - y) * 105 + r() * 8;
    const size = full * fit;
    const d = between(r, 130 - full * 0.6, 180 - full * 0.6);
    h += el(
      'meadow-cloud',
      {
        top: `${fx(y * 100)}%`,
        width: `${fx(size)}cqmin`,
        height: `${fx(size * 0.6)}cqmin`,
        '--rs': fx((i * 0.618 + 0.12) % 1),
        '--d': `${fx(d)}s`,
        '--delay': `${fx(-((i * 0.618 + 0.12) % 1) * d)}s`,
      },
      flatCloud(r)
    );
  });

  // ---- the hills: each a line of gentle waves, as the height it has at x ----
  /** A ridge about the height `base`, its waves `amp` px high: k sets how long they are, p where they begin. */
  const ridge = (base, amp, k, p) => (x) =>
    base - amp * (0.65 * Math.sin((x / M) * k + p) + 0.35 * Math.sin((x / M) * k * 2.2 + p * 1.7));
  /** The land under a ridge, down to the bottom of the screen, as path data. */
  const under = (line) => {
    const pts = [];
    for (let x = -M * 0.1; x <= W + M * 0.1; x += M * 0.05) pts.push([x, line(x)]);
    return `${lumps(pts)}V${fx(H + 6)}H${fx(-M * 0.1)}Z`;
  };
  const wave = wide ? 2.6 : 4.2;
  const hazy = ridge(hz - M * 0.05, M * 0.045, wave * 0.8, 0.6);
  const far = ridge(hz + M * 0.0, M * 0.05, wave, wide ? 2.2 : 3.4);
  const mid = ridge(hz + D * 0.12, M * 0.045, wave * 0.75, wide ? 4.4 : 5);
  const near = ridge(hz + D * 0.32, M * 0.035, wave * 0.8, 1.2);
  let art = `<defs>${MEADOW_GREEN}${lin('meadow-haze', [
    [0, '#a5cfdc'],
    [1, '#c9e6d2'],
  ])}${lin('meadow-hillside', [
    [0, '#a5d877'],
    [1, '#7fbf55'],
  ])}</defs><path d="${under(hazy)}" style="fill:url(#meadow-haze)"/>`;
  /**
   * Round bushes and trees along a ridge (`line(x)`: its height) from x0 to x1, about `size` px
   * each: their shade, themselves, and the light on them. gap: how far apart they are (1: side by
   * side).
   */
  const hedge = (line, x0, x1, size, [shade, green, light], gap = 1) => {
    let [a, b, c] = ['', '', ''];
    for (let x = x0; x < x1; x += size * between(r, 0.6, 1.3) * gap) {
      const q = size * between(r, 0.45, 0.85);
      const y = line(x) - q * 0.4;
      a += oval(x + q * 0.12, y + q * 0.16, q, q * 0.9);
      b += oval(x, y, q * 0.94, q * 0.84);
      c += oval(x - q * 0.24, y - q * 0.3, q * 0.5, q * 0.36);
    }
    return `<path d="${a}" style="fill:${shade}"/><path d="${b}" style="fill:${green}"/><path d="${c}" style="fill:${light}"/>`;
  };
  // woods and fields on the far hill
  art +=
    hedge(far, 0, W, M * 0.022, ['#86bb94', '#93c79d', '#a9d6ac'], 1.6) +
    `<clipPath id="meadow-farhill"><path d="${under(far)}"/></clipPath><path d="${under(far)}" style="fill:#a6d6a0"/><g clip-path="url(#meadow-farhill)">`;
  for (const [x, w, colour, lines] of wide
    ? [
        [0.02, 0.2, '#e8dc92', '#d9c974'],
        [0.36, 0.16, '#bfe3a6', '#aed896'],
        [0.6, 0.17, '#e3e0a0', '#d3ce86'],
        [0.86, 0.16, '#b7dfa2', '#a5d390'],
      ]
    : [
        [-0.05, 0.36, '#e8dc92', '#d9c974'],
        [0.5, 0.26, '#bfe3a6', '#aed896'],
        [0.86, 0.3, '#e3e0a0', '#d3ce86'],
      ]) {
    const [x0, x1, y] = [W * x, W * (x + w), hz + M * 0.0];
    art += `<path d="M${fx(x0)} ${fx(y - M * 0.1)}H${fx(x1)}L${fx(x1 + M * 0.05)} ${fx(y + M * 0.2)}H${fx(x0 - M * 0.05)}Z" style="fill:${colour}"/>`;
    let furrows = '';
    for (let i = 1; i < 9; i++)
      furrows += `M${fx(x0 + ((x1 - x0) * i) / 9)} ${fx(y - M * 0.1)}L${fx(x0 - M * 0.05 + ((x1 - x0 + M * 0.1) * i) / 9)} ${fx(y + M * 0.2)}`;
    art += `<path d="${furrows}" style="stroke:${lines};stroke-width:${fx(M * 0.004)}"/>`;
  }
  art += '</g>';
  art += hedge(
    (x) => far(x) + M * 0.045 + Math.sin((x / M) * 5) * M * 0.012,
    0,
    W,
    M * 0.014,
    ['#7db27c', '#8cc187', '#a3d398'],
    0.95
  );

  // ---- the hill with the cottage: a hedge along its top, sheep, the oak ----
  art +=
    hedge(mid, 0, W, M * 0.03, ['#5f9f4c', '#74b45a', '#95ce74'], 1.15) +
    `<path d="${under(mid)}" style="fill:url(#meadow-hillside)"/>`;
  const home = { x: W * (wide ? 0.24 : 0.27), s: M * (wide ? 0.2 : 0.23) };
  home.y = mid(home.x) + M * 0.045;
  const tree = { x: W * (wide ? 0.79 : 0.84), s: M * (wide ? 0.3 : 0.32) };
  tree.y = mid(tree.x) + M * 0.05;
  // the path from its door, down to the bottom of the screen
  const door = home.x;
  const trail = {
    y: home.y,
    line: (wide
      ? [
          [0, 0, 0.012],
          [0.05, 0.1, 0.016],
          [0.26, 0.26, 0.026],
          [0.2, 0.46, 0.045],
          [0.02, 0.7, 0.075],
          [0.1, 1.08, 0.12],
        ]
      : [
          [0, 0, 0.013],
          [0.06, 0.08, 0.018],
          [0.26, 0.2, 0.03],
          [0.24, 0.38, 0.045],
          [0.08, 0.62, 0.068],
          [0.16, 1.08, 0.12],
        ]
    ).map(([x, t, q]) => [door + M * x, t, M * q]),
  };
  /** The path's outline, k times as wide as it is. */
  const outline = (k) => {
    const [l, rt] = [[], []];
    for (const [x, t, q] of trail.line) {
      const y = home.y + (H - home.y) * t;
      l.push([x - q * k, y]);
      rt.unshift([x + q * k, y]);
    }
    return `${lumps(l)}L${lumps(rt).slice(1)}Z`;
  };
  const track = [
    ['#8dbd55', 1.16],
    ['#d8c48e', 1],
    ['#eadcae', 0.84],
  ]
    .map(([colour, k]) => `<path d="${outline(k)}" style="fill:${colour}"/>`)
    .join('');
  art += `<clipPath id="meadow-midhill"><path d="${under(mid)}"/></clipPath><g clip-path="url(#meadow-midhill)">${track}</g>`;
  art += `<path d="${oval(tree.x + tree.s * 0.1, tree.y, tree.s * 0.42, tree.s * 0.045)}" style="fill:#4c8a37;fill-opacity:.4"/>${put(oakTree(r, 100), tree.x, tree.y, tree.s / 100)}`;
  art += put(COTTAGE, home.x, home.y, home.s / 100);

  // ---- the near meadow: grass, and flowers in drifts, bigger as they come closer ----
  art += `<path d="${under(near)}" style="fill:url(#meadow-meadow)"/><clipPath id="meadow-nearhill"><path d="${under(near)}"/></clipPath><g clip-path="url(#meadow-nearhill)">${track}</g>`;
  const drifts = [];
  for (let i = 0; i < 16; i++)
    drifts.push([W * ((i * 0.618 + 0.1) % 1), r(), MEADOW_PETALS[i % 6], between(r, 0.1, 0.22)]);
  const tufts = [];
  const flowers = [];
  let pebbles = '';
  for (let i = 0; i < (W * H) / 820; i++) {
    const t = Math.sqrt(r());
    const [x, s] = [r() * W, (0.5 + t * 2.4) * (M / 400)];
    const y = mid(x) + M * 0.02 + t * (H - mid(x));
    const [px, pw] = pathAt(trail, y, H);
    if (Math.abs(x - px) < pw * 0.95) {
      if (i % 3 === 0 && y > near(x)) pebbles += oval(x, y, s * 1.2, s * 0.7);
      continue;
    }
    if (y < near(x) + M * 0.03 && Math.abs(x - home.x) < home.s * 0.5) continue;
    tufts.push([x, y, s, r() < 0.5 ? '#5d9e36' : '#c9ec78']);
  }
  for (let i = 0; i < (W * H) / 900; i++) {
    const t = Math.pow(r(), 0.7);
    const x = r() * W;
    const y = near(x) + M * 0.02 + t * (H - near(x));
    const [px, pw] = pathAt(trail, y, H);
    if (Math.abs(x - px) < pw * 1.1) continue;
    const s = (0.7 + t * 2.5) * (M / 400);
    // (its colour is that of the drift it's in; outside them there are only a few, of any colour)
    const drift = drifts.find(([dx, dt, , q]) => Math.hypot((x - dx) / M, (t - dt) * 0.8) < q);
    if (!drift && r() < 0.72) continue;
    flowers.push([x, y, s, drift && r() < 0.86 ? drift[2] : pick(r, MEADOW_PETALS)]);
  }
  art += `<path d="${pebbles}" style="fill:#cdb67c"/>${meadowPaths(tufts, flowers, H)}`;
  h += screen(art);
  // smoke from the chimney, and the sheep
  for (let i = 0; i < 2; i++)
    h += el('meadow-smoke', {
      left: `${fx(home.x + home.s * 0.22)}px`,
      top: `${fx(home.y - home.s * 0.73)}px`,
      width: `${fx(home.s * 0.07)}px`,
      height: `${fx(home.s * 0.07)}px`,
      '--dx': `${fx(home.s * 0.35)}px`,
      '--dy': `${fx(-home.s * 0.62)}px`,
      '--d': '7s',
      '--delay': `${-i * 3.5}s`,
    });
  const flock = wide
    ? [
        [0.5, 0.05, 0.062, 1],
        [0.63, 0.045, 0.058, 1],
        [0.565, 0.075, 0.07, -1, 9, 5],
        [0.45, 0.1, 0.075, 1, 10, 7],
      ]
    : [
        [0.56, 0.06, 0.075, 1],
        [0.68, 0.045, 0.066, -1, 9, 5],
        [0.62, 0.11, 0.085, 1, 8, 3],
      ];
  for (const [f, dy, w, way, secs, delay] of flock)
    h += sheepAt(W * f, mid(W * f) + M * dy, M * w, way, secs, delay);

  // ---- close by: tall flowers and grass in the corners, swaying; the rabbit ----
  const D1 = [
    [seedHead, -0.42, 0.86, -0.07, 0.42],
    [foxglove, -0.3, 1, 0.05, 0.11],
    [daisy, -0.06, 0.78, -0.05, 0.25],
    [cornflower, 0.14, 0.86, 0.06, 0.2],
    [seedHead, 0.3, 0.9, 0.12, 0.42],
    [poppy, -0.44, 0.6, -0.1, 0.27],
    [poppy, 0.02, 0.56, 0.06, 0.29],
    [daisy, 0.34, 0.6, 0.1, 0.26],
    [cornflower, -0.2, 0.52, -0.05, 0.19],
    [buttercups, 0.18, 0.4, 0.04, 0.12],
    [clover, -0.32, 0.32, -0.03, 0.17],
    [daisy, -0.1, 0.36, -0.02, 0.22],
  ];
  const D2 = [
    [seedHead, 0.4, 0.92, 0.08, 0.42],
    [dandelionClock, 0.24, 0.92, 0.05, 0.32],
    [poppy, -0.02, 0.86, -0.05, 0.3],
    [foxglove, -0.26, 0.96, -0.06, 0.11],
    [cornflower, 0.42, 0.66, 0.08, 0.2],
    [daisy, 0.12, 0.64, 0.04, 0.27],
    [dandelionClock, -0.42, 0.62, -0.08, 0.27],
    [poppy, 0.3, 0.44, 0.06, 0.27],
    [buttercups, -0.12, 0.46, -0.04, 0.12],
    [daisy, -0.32, 0.4, -0.05, 0.24],
    [clover, 0.06, 0.32, 0.02, 0.17],
  ];
  const D3 = [
    [seedHead, -0.3, 0.9, -0.08, 0.45],
    [daisy, 0.1, 0.9, 0.05, 0.3],
    [poppy, -0.12, 0.7, -0.05, 0.32],
    [cornflower, 0.34, 0.76, 0.08, 0.23],
    [buttercups, 0.24, 0.5, 0.05, 0.14],
    [clover, -0.3, 0.42, -0.04, 0.2],
    [daisy, 0.0, 0.42, 0, 0.26],
  ];
  const [big, small] = [M * (wide ? 0.3 : 0.36), M * (wide ? 0.17 : 0.2)];
  const bunny = [W * (wide ? 0.675 : 0.62), H - M * (wide ? 0.035 : 0.045), M * (wide ? 0.2 : 0.22)];
  h += hare(...bunny);
  // (the tall grass sways in three clumps along the bottom, the flowers in front of it)
  for (let g = 0; g < 3; g++) {
    const gw = W * 0.46;
    const gh = M * 0.13;
    h += el(
      'meadow-blades',
      {
        left: `${fx(g * W * 0.32 - W * 0.05)}px`,
        width: `${fx(gw)}px`,
        height: `${fx(gh)}px`,
        '--d': `${fx(between(r, 3.5, 5))}s`,
        '--delay': `${fx(-g * 0.6)}s`,
      },
      `<svg width="100%" height="100%">${tallGrass(r, gw, gh, Math.round(gw / (M * 0.018)))}</svg>`
    );
  }
  for (const [f, size, list, turn, secs] of [
    [wide ? 0.09 : 0.12, big, D1, 1.6, 5.2],
    [wide ? 0.92 : 0.93, big * 0.94, D2, 1.8, 4.6],
    [wide ? 0.215 : 0.36, small, D3, 2.4, 3.9],
    ...(wide
      ? [
          [0.81, small * 1.1, D3, 2.2, 4.2],
          [0.56, small * 0.85, D3, 2.4, 3.7],
        ]
      : []),
  ])
    h += rocker(
      W * f,
      H + M * 0.012,
      [size * 0.62, size * 1.16, size * 0.62, size * 0.05],
      wildflowers(r, size, list),
      { turn, secs, delay: r() * secs }
    );
  // dandelion seeds on the air, and butterflies wandering about
  for (let i = 0; i < 3; i++) {
    const s = M * between(r, 0.024, 0.034);
    h += sprite('meadow-seed', -s * 2, H * [0.36, 0.52, 0.66][i], s, s * 1.15, '-10 -11 20 23', SEED, {
      '--far': `${fx(W + s * 4)}px`,
      '--dy': `${fx(-H * between(r, 0.08, 0.2))}px`,
      '--rs': fx(r()),
      ...timing(r, 26, 40),
    });
  }
  BUTTERFLIES.slice(0, 3).forEach((colours, i) => {
    h += el(
      'meadow-shape meadow-float',
      {
        left: `${fx([16, 76, 47][i] + between(r, -5, 5))}%`,
        top: `${fx([70, 62, 80][i] + between(r, -4, 4))}%`,
        width: '5.5cqmin',
        height: '5.5cqmin',
        '--dx': `${fx(between(r, 12, 25) * (i % 2 ? -1 : 1))}cqmin`,
        '--dy': `${fx(between(r, -14, 4))}cqmin`,
        ...timing(r, 7, 11),
      },
      el('meadow-flap', { '--sd': `${fx(between(r, 0.18, 0.26))}s` }, butterflyDrawing(...colours))
    );
  });
  layout.meadow = { hz, bow: [W * (wide ? 0.415 : 0.5), hz + M * 0.02], bunny, trail };
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. A rainbow comes
 * out over the hills, flowers spring up, and butterflies rise from them all at
 * once, with dandelion seeds streaming by.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.meadow-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 3);
  const layer = document.createElement('div');
  layer.className = 'meadow-win';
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

// a rainbow comes out over the hills, flowers spring up, and butterflies rise
// from them all at once, with dandelion seeds streaming by
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  const { hz, bow, bunny, trail } = layout.meadow;
  // the rainbow: arches of soft colour, fading into the haze at its feet
  const R = Math.min(W * 0.56, hz * 0.94);
  const band = R * 0.036;
  let arches = '';
  ['#ff6b6b', '#ffa94d', '#ffe066', '#7bd88f', '#5cb8f0', '#a78bfa'].forEach((c, i) => {
    const q = R - i * band;
    arches += `<path d="M${fx(R - q)} ${fx(R)}A${fx(q)} ${fx(q)} 0 0 1 ${fx(R + q)} ${fx(R)}" style="stroke:${c}"/>`;
  });
  let h = sprite(
    'meadow-bow',
    bow[0] - R - band,
    bow[1] - R - band,
    (R + band) * 2,
    R + band,
    `${fx(-band)} ${fx(-band)} ${fx((R + band) * 2)} ${fx(R + band)}`,
    `<defs>${lin('meadow-bowfade', [
      [0, '#fff'],
      [0.6, '#fff', 0.9],
      [1, '#fff', 0],
    ])}<mask id="meadow-bowmask" maskUnits="userSpaceOnUse" x="${fx(-band)}" y="${fx(-band)}" width="${fx((R + band) * 2)}" height="${fx(R + band)}"><rect x="${fx(-band)}" y="${fx(-band)}" width="${fx((R + band) * 2)}" height="${fx(R + band)}" style="fill:url(#meadow-bowfade)"/></mask></defs><g mask="url(#meadow-bowmask)" style="fill:none;stroke-width:${fx(band * 1.12)};stroke-opacity:.62">${arches}</g>`
  );
  // flowers springing up in the grass, small ones first and big ones close by
  const kinds = [daisy, poppy, cornflower, buttercups, daisy, clover];
  for (let i = 0; i < 12; i++) {
    const t = ((i * 0.618) % 1) * 0.72 + 0.24;
    const [x, y, size] = [W * ((i * 0.382 + 0.07) % 1), hz + (H - hz) * (t + 0.06), M * (0.08 + t * 0.12)];
    // (not in front of the rabbit, nor on the path)
    const [mid, half] = pathAt(trail, y, H);
    if (Math.abs(x - mid) < half + size * 0.4) continue;
    if (Math.abs(x - bunny[0]) < bunny[2] * 0.55 && y > bunny[1] - bunny[2] * 0.9) continue;
    const list = [-0.3, 0.02, 0.3].map((f, k) => [
      pick(r, kinds),
      f,
      between(r, 0.55, 0.95),
      f * 0.3,
      [0.34, 0.3, 0.32][k],
    ]);
    h += sprite(
      'meadow-spring',
      x - size * 0.7,
      y - size * 1.25,
      size * 1.4,
      size * 1.3,
      `${fx(-size * 0.7)} ${fx(-size * 1.25)} ${fx(size * 1.4)} ${fx(size * 1.3)}`,
      wildflowers(r, size, list),
      {
        '--t': `${fx(0.15 + ((i * 0.618) % 1) * 1.1)}s`,
        '--turn': deg(between(r, 2, 4) * (i % 2 ? 1 : -1)),
      }
    );
  }
  // butterflies, up from the flowers
  for (let i = 0; i < 8; i++) {
    const s = M * between(r, 0.06, 0.1);
    h += el(
      'meadow-flit',
      {
        left: `${fx(W * ((i * 0.618 + 0.05) % 1) - s / 2)}px`,
        top: `${fx(H * between(r, 0.66, 0.95))}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        '--dx': `${fx(M * between(r, -0.3, 0.3))}px`,
        '--wx': `${fx(M * between(r, 0.05, 0.12) * (i % 2 ? 1 : -1))}px`,
        '--up': `${fx(-H * between(r, 0.4, 0.85))}px`,
        '--lean': deg(between(r, 10, 26) * (i % 2 ? 1 : -1)),
        '--d': `${fx(between(r, 2.4, 3.1))}s`,
        '--t': `${fx(((i * 3) % 8) * 0.12)}s`,
      },
      el('meadow-flap', { '--sd': `${fx(between(r, 0.13, 0.2))}s` }, butterflyDrawing(...BUTTERFLIES[i % 4]))
    );
  }
  // seeds, a handful to a piece
  for (let i = 0; i < 4; i++) {
    const w = M * 0.6;
    let lot = '';
    for (let k = 0; k < 8; k++)
      lot += `<g transform="translate(${fx(w * r())} ${fx(w * 0.4 * between(r, 0.1, 0.85))}) rotate(${fx(between(r, -30, 30))}) scale(${fx((M / 400) * between(r, 0.5, 0.95))})">${SEED}</g>`;
    h += sprite(
      'meadow-waft',
      -w,
      H * (0.12 + ((i * 0.618) % 1) * 0.6),
      w,
      w * 0.4,
      `0 0 ${fx(w)} ${fx(w * 0.4)}`,
      lot,
      {
        '--far': `${fx(W + w)}px`,
        '--dy': `${fx(-H * between(r, 0.02, 0.16))}px`,
        '--t': `${fx(i * 0.3)}s`,
        '--d': `${fx(between(r, 2, 2.6))}s`,
      }
    );
  }
  return h;
}

// ---------------- one thing at a time ----------------

/** A white cloud in a square of `size` px, drifting from side to side. Another `seed` gives another cloud. */
export const cloud = (size, seed = 4) =>
  box(
    size,
    size,
    drifting(size, size * 0.02, size * 0.22, size * 0.96, size * 0.576, flatCloud(seeded(seed)))
  );

/** Long thin wisps of cloud, drifting in a box of `w` x `h` px. */
export function wisps(w, h, seed = 2) {
  const r = seeded(seed);
  const s = Math.min(w, h * 1.4);
  const n = Math.max(3, Math.round((h / s) * 3.4));
  let out = '';
  for (let i = 0; i < n; i++) {
    const long = s * between(r, 0.62, 1);
    const x = (w - long) * [0.2, 0.9, 0.05, 0.7][i % 4];
    out += drifting(s * (i % 2 ? 2 : -2), x, (h * (i + 0.4)) / n, long, long * 0.12, wisp(r));
  }
  return box(w, h, out, 'meadow-cut');
}

/** A butterfly, `size` px across, flapping where it is. colours: 0 for orange, 1 white, 2 pink, 3 blue. */
export const butterfly = (size, colours = 0) =>
  box(
    size,
    size,
    el(
      'meadow-shape meadow-float',
      {
        width: `${fx(size)}px`,
        height: `${fx(size)}px`,
        '--dx': `${fx(size * 0.03)}px`,
        '--dy': `${fx(-size * 0.06)}px`,
        '--d': '2.4s',
      },
      el('meadow-flap', { '--sd': '.34s' }, butterflyDrawing(...BUTTERFLIES[colours % 4]))
    )
  );

/** A tall flower, `size` px tall, swaying from its foot. kind: 'daisy', 'poppy', 'cornflower', 'buttercups', 'foxglove', 'clover', 'clock' (a dandelion's) or 'grass' (in seed). */
export function flower(size, kind = 'daisy', seed = 3) {
  // [the function that draws it, how tall it is, how far it leans, how big its head is]
  const [draw, tall, lean, head] = {
    daisy: [daisy, 0.66, 0.06, 0.52],
    poppy: [poppy, 0.68, -0.05, 0.6],
    cornflower: [cornflower, 0.68, 0.06, 0.44],
    buttercups: [buttercups, 0.74, 0.03, 0.26],
    foxglove: [foxglove, 0.92, 0.05, 0.17],
    clover: [clover, 0.66, 0.05, 0.42],
    clock: [dandelionClock, 0.64, 0.04, 0.6],
    grass: [seedHead, 0.92, 0.16, 0.62],
  }[kind];
  return box(
    size,
    size,
    rocker(
      size / 2,
      size * 0.98,
      [size * 0.5, size * 0.98, size * 0.5, size * 0.02],
      wildflowers(seeded(seed), size, [[draw, 0, tall, lean, head]]),
      {
        turn: 2.6,
        secs: 4.4,
      }
    )
  );
}

/** A bunch of wild flowers growing together, `size` px tall, swaying. */
export const flowerPatch = (size, seed = 8) =>
  box(
    size,
    size,
    rocker(
      size / 2,
      size * 0.98,
      [size * 0.5, size * 0.98, size * 0.5, size * 0.02],
      wildflowers(seeded(seed), size * 0.84, [
        [seedHead, -0.3, 0.92, -0.07, 0.42],
        [foxglove, 0.28, 1, 0.05, 0.11],
        [cornflower, -0.02, 0.92, 0.04, 0.24],
        [daisy, -0.22, 0.72, -0.06, 0.3],
        [poppy, 0.14, 0.68, 0.05, 0.33],
        [buttercups, 0.36, 0.5, 0.04, 0.13],
        [clover, -0.36, 0.42, -0.04, 0.2],
        [daisy, 0.02, 0.38, 0, 0.27],
      ]),
      { turn: 1.8, secs: 4.8 }
    )
  );

/** A thatched cottage, `size` px across, with smoke coming from its chimney. */
export function cottage(size) {
  let smoke = '';
  for (let i = 0; i < 3; i++)
    smoke += el('meadow-smoke', {
      left: `${fx(size * 0.72)}px`,
      top: `${fx(size * 0.22)}px`,
      width: `${fx(size * 0.07)}px`,
      height: `${fx(size * 0.07)}px`,
      '--dx': `${fx(size * 0.18)}px`,
      '--dy': `${fx(-size * 0.2)}px`,
      '--d': '6s',
      '--delay': `${-i * 2}s`,
    });
  return box(
    size,
    size,
    smoke +
      `<svg viewBox="-52 -84 104 104"><ellipse cy="1" rx="50" ry="4" style="fill:#7fbf55"/>${COTTAGE}</svg>`
  );
}

/** A sheep, `size` px long, grazing. */
export const sheep = (size) =>
  box(
    size,
    size,
    screen(
      `<ellipse cx="${fx(size * 0.52)}" cy="${fx(size * 0.83)}" rx="${fx(size * 0.42)}" ry="${fx(size * 0.045)}" style="fill:#7fbf55"/>`
    ) + sheepAt(size * 0.5, size * 0.84, size * 0.96, 1, 8, 3)
  );

/** A rabbit, `size` px tall, turning its ears now and then. */
export const rabbit = (size) =>
  box(
    size,
    size,
    screen(
      `<ellipse cx="${fx(size * 0.52)}" cy="${fx(size * 0.95)}" rx="${fx(size * 0.34)}" ry="${fx(size * 0.035)}" style="fill:#7fbf55"/>`
    ) + hare(size * 0.46, size * 0.95, size * 0.98)
  );

/** An old oak, `size` px tall. Another `seed` grows another one. */
export const oak = (size, seed = 4) =>
  box(
    size,
    size,
    screen(
      `<ellipse cx="${fx(size * 0.52)}" cy="${fx(size * 0.955)}" rx="${fx(size * 0.36)}" ry="${fx(size * 0.035)}" style="fill:#7fbf55"/>${put(oakTree(seeded(seed), 100), size / 2, size * 0.96, size / 107)}`
    )
  );

/** Dandelion seeds drifting through a box of `w` x `h` px. */
export function driftingSeeds(w, h, seed = 9) {
  const r = seeded(seed);
  const M = Math.min(w, h);
  const n = Math.round(4 + (4 * Math.max(w, h)) / M);
  let out = '';
  for (let i = 0; i < n; i++) {
    const s = M * between(r, 0.1, 0.18);
    const secs = between(r, 9, 15);
    out += sprite(
      'meadow-seed',
      -s * 2,
      h * (0.1 + ((i * 0.618) % 1) * 0.72),
      s,
      s * 1.15,
      '-10 -11 20 23',
      SEED,
      {
        '--far': `${fx(w + s * 4)}px`,
        '--dy': `${fx(-h * between(r, 0.04, 0.14))}px`,
        '--rs': fx((i + 0.5) / n),
        '--d': `${fx(secs)}s`,
        '--delay': `${fx(-secs * ((i + r()) / n))}s`,
      }
    );
  }
  return box(w, h, out, 'meadow-cut');
}

/** A tuft of grass, in a square of `size` px, swaying about its foot. */
export function tuft(size) {
  let blades = '';
  // [where its foot is, where its tip is, how tall it is], in hundredths of the size, from the back to the front
  for (const [i, [x, tip, tall]] of [
    [42, 22, 62],
    [58, 80, 58],
    [48, 42, 80],
    [54, 62, 74],
    [38, 10, 40],
    [62, 91, 38],
    [45, 30, 48],
    [56, 72, 46],
    [50, 53, 56],
  ].entries()) {
    /** A point in hundredths of the size, in px. */
    const at = (a, b) => `${fx((a * size) / 100)} ${fx((b * size) / 100)}`;
    blades += `<path d="M${at(x - 4, 90)}Q${at(x + (tip - x) * 0.2 - 2, 90 - tall * 0.6)} ${at(tip, 90 - tall)}Q${at(x + (tip - x) * 0.2 + 3, 90 - tall * 0.5)} ${at(x + 4, 90)}Z" style="fill:${['#4f9a35', '#7cc24a', '#63ad3f'][i % 3]}"/>`;
  }
  return box(
    size,
    size,
    el(
      'meadow-rock',
      { width: `${fx(size)}px`, height: `${fx(size)}px`, 'transform-origin': '50% 90%', '--turn': '2.5deg' },
      `<svg viewBox="0 0 ${fx(size)} ${fx(size)}">${blades}</svg>`
    )
  );
}

/** Rolling hills, across a box of `w` x `h` px. */
export function hills(w, h, seed = 42) {
  const r = seeded(seed);
  const M = Math.min(w, h * 1.5);
  const y = h * 0.42;
  /** A line of hills about the height `base`, its waves `amp` high, in the colour c. */
  const line = (base, amp, c) => {
    const [k, p] = [between(r, 2.4, 3.6), r() * 6];
    const pts = [];
    for (let x = -M * 0.1; x <= w + M * 0.1; x += M * 0.05)
      pts.push([
        x,
        base - M * amp * (0.65 * Math.sin((x / M) * k + p) + 0.35 * Math.sin((x / M) * k * 2.2 + p * 1.7)),
      ]);
    return `<path d="${lumps(pts)}V${fx(h + 4)}H${fx(-M * 0.1)}Z" style="fill:${c}"/>`;
  };
  return box(
    w,
    h,
    screen(
      `<defs>${MEADOW_GREEN}</defs>${line(y, 0.09, '#a5cfdc')}${line(y + M * 0.1, 0.09, '#9ad09b')}${line(y + M * 0.26, 0.08, 'url(#meadow-meadow)')}`
    ),
    'meadow-cut'
  );
}

/** A patch of the meadow close by, grass and flowers, filling a box of `w` x `h` px. */
export function patch(w, h, seed = 6) {
  const r = seeded(seed);
  const s = Math.min(w, h * 1.6) / 90; // (how big the nearest are)
  const grass = [];
  const flowers = [];
  // (from the back to the front, so the near ones are in front of the far ones)
  const n = Math.round((w * h) / (s * s * 60));
  for (let i = 0; i < n; i++) {
    const t = (i + r()) / n;
    const k = s * (0.45 + t * 0.55);
    grass.push([r() * w, h * t * 1.04, k, r() < 0.5 ? '#5d9e36' : '#c9ec78']);
    if (i % 2) flowers.push([r() * w, h * t, Math.max(1.8, k * 1.15), pick(r, MEADOW_PETALS)]);
  }
  const ground = `<defs>${MEADOW_GREEN}</defs><rect width="${fx(w)}" height="${fx(h)}" style="fill:url(#meadow-meadow)"/>`;
  return box(w, h, screen(ground + meadowPaths(grass, flowers, h)), 'meadow-cut');
}

/** Tall grass swaying along the bottom of a box of `w` x `h` px. */
export function grass(w, h, seed = 5) {
  const r = seeded(seed);
  const gh = Math.min(h * 0.86, w * 0.7);
  const k = gh / 82; // (it's drawn 82 px tall, as in the scene, and grown)
  const clumps = Math.ceil(w / (gh * 0.8)) + 1;
  let out = '';
  for (let i = 0; i < clumps; i++) {
    const gw = gh * 1.6;
    out += el(
      'meadow-blades',
      {
        left: `${fx(i * gh * 0.8 - gh * 0.5)}px`,
        width: `${fx(gw)}px`,
        height: `${fx(gh)}px`,
        '--d': `${fx(between(r, 3.5, 5))}s`,
        '--delay': `${fx(-i * 0.6)}s`,
      },
      `<svg viewBox="0 0 ${fx(gw / k)} 82">${tallGrass(r, gw / k, 82, 34)}</svg>`
    );
  }
  return box(w, h, out, 'meadow-cut');
}

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

let cloudIds = 0;

/**
 * A cumulus cloud (viewBox 0 0 100 60): a dome of puffs with a flat bottom,
 * shaded in three tones — blue-grey underneath, then pale, then white on top —
 * each tone following the puffs' outline.
 */
function flatCloud(r) {
  const id = `meadow-cloudclip${++cloudIds}`;
  // puffs along a dome: big ones in the middle, small at the ends, all
  // overlapping so the outline is one soft lumpy curve
  const puffs = [];
  const n = 11 + Math.floor(r() * 4);
  const lean = between(r, -0.15, 0.15);
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const dome = Math.pow(
      Math.sin(Math.min(Math.max(t + lean * Math.sin(t * Math.PI), 0), 1) * Math.PI),
      0.8
    );
    const rad = 5 + dome * between(r, 11, 17);
    puffs.push([6 + t * 88 + between(r, -2, 2), 52 - rad * 0.85 - dome * between(r, 4, 9), rad]);
  }
  // a second, smaller dome or two on top
  for (let i = 0; i < 2; i++) {
    if (r() < 0.4) continue;
    puffs.push([between(r, 30, 70), between(r, 14, 22), between(r, 9, 13)]);
  }
  // every puff, moved by dx,dy and scaled by k (one tone of the cloud)
  const shape = (dx, dy, k) =>
    puffs.map(([x, y, rad]) => `<circle cx="${fx(x + dx)}" cy="${fx(y + dy)}" r="${fx(rad * k)}"/>`).join('');
  return (
    // (only the foot is cut off: the puffs may reach past the box's other sides)
    `<svg viewBox="0 0 100 60"><defs><clipPath id="${id}"><rect x="-20" y="-20" width="140" height="71"/></clipPath></defs>` +
    `<g clip-path="url(#${id})"><g style="fill:#b7d2ee">${shape(0, 0, 1)}</g>` +
    `<g style="fill:#e3effb">${shape(-0.5, -3.5, 0.97)}</g>` +
    `<g style="fill:#ffffff">${shape(-1.5, -6, 0.86)}</g></g></svg>`
  );
}

/** A long thin wisp of cloud (viewBox 0 0 100 10). */
function wisp(r) {
  let g = '';
  for (let i = 0; i < 3; i++) {
    g += `<ellipse cx="${fx(between(r, 35, 65))}" cy="${fx(4 + i * 1.6)}" rx="${fx(between(r, 25, 48))}" ry="${fx(between(r, 1.2, 2))}" style="fill:#fff;fill-opacity:${fx(between(r, 0.45, 0.8))}"/>`;
  }
  return `<svg viewBox="0 0 100 10" preserveAspectRatio="none">${g}</svg>`;
}

const MEADOW_PETALS = ['#ffffff', '#f0563f', '#ffe04a', '#6f97ee', '#f7a8c8', '#cdb0f5'];

/** A butterfly (viewBox -10..10) with wings of colour c, darker at their edges (edge); they flap by squashing sideways. */
function butterflyDrawing(c, edge) {
  const upper = 'M0 -1C-3.4 -8.4 -9.6 -8.6 -9.3 -3.6C-9.1 0.4 -3.6 1.2 0 0Z';
  const lower = 'M0 0C-3 0.6 -7.4 2.6 -6.2 6.2C-5 9 -1.4 5.4 0 1Z';
  // (one side drawn, then again the other way round)
  const side =
    `<path d="${lower}" style="fill:${edge}"/><path d="M-0.6 0.9C-2.8 1.4 -6 3 -5.2 5.7C-4.3 7.6 -1.7 4.8 -0.6 1.8Z" style="fill:${c}"/>` +
    `<path d="${upper}" style="fill:${edge}"/><path d="M-0.7 -1.3C-3.4 -7 -8.4 -7.3 -8.2 -3.6C-8 -0.6 -3.6 0.2 -0.7 -0.5Z" style="fill:${c}"/>` +
    '<circle cx="-6.3" cy="-4.3" r="1" style="fill:#fff;fill-opacity:.75"/><circle cx="-4" cy="4.6" r=".8" style="fill:#fff;fill-opacity:.75"/>';
  return (
    `<svg viewBox="-10 -10 20 20"><g>${side}</g><g transform="scale(-1 1)">${side}</g>` +
    '<path d="M0 -2.8V4.4" style="stroke:#3a2a1a;stroke-width:1.3;stroke-linecap:round"/><path d="M0 -3.2Q-0.6 -5.6 -2.2 -6.6M0 -3.2Q0.6 -5.6 2.200 -6.6" style="stroke:#3a2a1a;stroke-width:.35;stroke-linecap:round"/></svg>'
  );
}

const BUTTERFLIES = [
  ['#ffb02e', '#d9741a'],
  ['#ffffff', '#b9c6e8'],
  ['#f79ac8', '#cf5594'],
  ['#7fb4f5', '#3f6fc9'],
];

/** A tuft of grass standing on (x, y), about 5 * s tall, as path data. */
const grassTuft = (x, y, s) =>
  `M${fx(x - 2 * s)} ${fx(y)}l${fx(1.5 * s)} ${fx(-4 * s)} ${fx(0.6 * s)} ${fx(3.4 * s)} ${fx(1.4 * s)} ${fx(-5 * s)} ${fx(0.6 * s)} ${fx(4.4 * s)} ${fx(1.6 * s)} ${fx(-3.6 * s)} ${fx(0.4 * s)} ${fx(4.4 * s)}Z`;

/** The petals of a little flower in the grass with its middle at (x, y), about 3.5 * s across, as path data: five, or only a dot when it's far off. */
function smallPetals(x, y, s) {
  if (s < 1.8) return oval(x, y, s, s);
  let d = '';
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2;
    d += oval(x + Math.cos(a) * s, y + Math.sin(a) * s * 0.8, s * 0.75, s * 0.75);
  }
  return d;
}

/**
 * A meadow's grass and flowers: tufts and flowers are lists of [x, y, s,
 * color], measured as for grassTuft and smallPetals. There can be thousands,
 * so all those of one color in the same stretch of the meadow are one path:
 * only a few dozen elements. (In stretches, because a path that crosses the
 * whole screen is slow to paint.)
 */
function meadowPaths(tufts, flowers, H) {
  const DEEP = 160; // how tall a stretch is, in px
  /** Add d, something at the height y, to the path in `paths` for its color there. */
  const add = (paths, y, color, d) => {
    const key = `${Math.floor(Math.min(y, H) / DEEP)} ${color}`;
    paths.set(key, (paths.get(key) ?? '') + d);
  };
  /** Those paths as elements, the far ones first. look: more CSS for each of them. */
  const drawn = (paths, look = '') =>
    [...paths]
      .sort(([a], [b]) => parseInt(a, 10) - parseInt(b, 10))
      .map(([key, d]) => `<path d="${d}" style="fill:${key.split(' ')[1]}${look}"/>`)
      .join('');
  const [grass, petals, middles] = [new Map(), new Map(), new Map()];
  for (const [x, y, s, color] of tufts) add(grass, y, color, grassTuft(x, y, s));
  for (const [x, y, s, color] of flowers) {
    add(petals, y, color, smallPetals(x, y, s));
    if (s >= 1.8) add(middles, y, '#ffcf3a', oval(x, y, s * 0.6, s * 0.6));
  }
  return drawn(grass, ';fill-opacity:.7') + drawn(petals) + drawn(middles);
}

/** `n` blades of tall grass growing up from the foot of a box `gw` by `gh` px. */
function tallGrass(r, gw, gh, n) {
  let blades = '';
  for (let i = 0; i < n; i++) {
    const x = r() * gw;
    const bh = gh * between(r, 0.35, 1);
    const lean = between(r, -gh * 0.12, gh * 0.12);
    blades += `<path d="M${fx(x - 3)} ${fx(gh)}Q${fx(x + lean * 0.4 - 1.2)} ${fx(gh - bh * 0.5)} ${fx(x + lean)} ${fx(gh - bh)}Q${fx(x + lean * 0.4 + 2)} ${fx(gh - bh * 0.5)} ${fx(x + 3)} ${fx(gh)}Z" style="fill:${r() < 0.5 ? '#4f9a35' : '#7cc24a'}"/>`;
  }
  return blades;
}

/**
 * A leaf from (x, y), long px long, pointing the way `a` (degrees), as path data. wide: the more,
 * the broader it is.
 */
function blade(x, y, long, a, wide = 0.16) {
  const [ex, ey] = go(x, y, a, long);
  const [ax, ay] = go(x, y, a - 26, long * (0.5 + wide));
  const [bx, by] = go(x, y, a + 26, long * (0.5 + wide));
  return `M${fx(x)} ${fx(y)}Q${fx(ax)} ${fx(ay)} ${fx(ex)} ${fx(ey)}Q${fx(bx)} ${fx(by)} ${fx(x)} ${fx(y)}Z`;
}

/** A bent stem from (0, 0) to its head at (lean, -h), as path data. */
const bentStem = (h, lean) => `M0 0Q${fx(lean * 0.1)} ${fx(-h * 0.6)} ${fx(lean)} ${fx(-h)}`;

/** An ox-eye daisy: long white petals round a gold heart. q: how big its head is across. */
function daisy(r, h, lean, q) {
  const turn = r() * 24;
  const tilt = between(r, 0.72, 0.95); // (seen a little from the side)
  let [petals, under] = ['', ''];
  for (let k = 0; k < 15; k++) {
    const a = turn + k * 24;
    const [x, y] = go(0, 0, a, q * 0.33);
    under += oval(...go(0, 0, a + 12, q * 0.32), q * 0.075, q * 0.19, a + 12);
    petals += oval(x, y, q * 0.075, q * 0.2, a);
  }
  return [
    blade(0, -h * 0.02, h * 0.34, -38) +
      blade(0, -h * 0.04, h * 0.3, 42) +
      blade(lean * 0.2, -h * 0.4, h * 0.14, 50),
    `<g transform="translate(${fx(lean)} ${fx(-h)}) scale(1 ${fx(tilt)})"><path d="${under}" style="fill:#dfe6ee"/><path d="${petals}" style="fill:#fff"/><circle r="${fx(q * 0.17)}" style="fill:#e9a21f"/><circle cx="${fx(-q * 0.03)}" cy="${fx(-q * 0.035)}" r="${fx(q * 0.12)}" style="fill:#ffd23e"/></g>`,
  ];
}

/** A red poppy, its four wide petals open, with a dark heart. */
function poppy(r, h, lean, q) {
  const s = q / 40;
  return [
    blade(0, 0, h * 0.3, -50, 0.05) + blade(0, 0, h * 0.34, -20, 0.05) + blade(0, 0, h * 0.3, 34, 0.05),
    `<g transform="translate(${fx(lean)} ${fx(-h)}) rotate(${fx(between(r, -12, 12))}) scale(${fx(s * 100) / 100})">` +
      '<path d="M-3-3C-20-22 4-26 13-16C21-8 10 1 0 2Z" style="fill:#d53a2c"/><path d="M-20-8C-24 4-14 15 0 11C14 15 24 4 20-8C12-2 6 0 0 0C-6 0-12-2-20-8Z" style="fill:#f0563f"/><path d="M-20-8C-19-17-9-21-1-15C-5-9-7-4-7-1C-12-2-16-4-20-8Z" style="fill:#ee4d38"/><path d="M-12 8C-6 4-2 6 0 11C-5 13-9 12-12 8ZM20-8C18 0 12 5 4 6C10 8 17 5 20-8Z" style="fill:#c92f24;fill-opacity:.55"/>' +
      '<path d="M-6-1C-6-6 6-6 6-1C5 4-5 4-6-1Z" style="fill:#3b1d2a"/><path d="M-4-2q4-2.500 8 0" style="fill:none;stroke:#8fae58;stroke-width:1.600;stroke-linecap:round"/></g>',
  ];
}

/** A cornflower: ragged blue florets round a violet heart, on a scaly cup. */
function cornflower(r, h, lean, q) {
  let florets = '';
  for (let k = 0; k < 11; k++) {
    const a = -100 + k * 20;
    const [x, y] = [0, 0];
    const long = q * between(r, 0.46, 0.56);
    const [p, c, e] = [go(x, y, a - 13, long), go(x, y, a, long * 0.8), go(x, y, a + 13, long)];
    florets += `M0 0L${p.map(fx).join(' ')}L${c.map(fx).join(' ')}L${go(x, y, a, long * 1.06)
      .map(fx)
      .join(' ')}L${c.map(fx).join(' ')}L${e.map(fx).join(' ')}Z`;
  }
  return [
    blade(0, 0, h * 0.36, -30, 0.04) +
      blade(0, 0, h * 0.3, 26, 0.04) +
      blade(lean * 0.3, -h * 0.5, h * 0.2, 36, 0.03),
    `<g transform="translate(${fx(lean)} ${fx(-h)})"><path d="${oval(0, q * 0.16, q * 0.13, q * 0.18)}" style="fill:#5c8a3f"/><path d="${florets}" style="fill:#4f7fe0;stroke:#4f7fe0;stroke-width:${fx(q * 0.05)};stroke-linejoin:round"/><path d="${oval(0, -q * 0.08, q * 0.17, q * 0.13)}" style="fill:#7b57c9"/><path d="M${fx(-q * 0.1)} ${fx(-q * 0.14)}v${fx(-q * 0.1)}M0 ${fx(-q * 0.16)}v${fx(-q * 0.12)}M${fx(q * 0.1)} ${fx(-q * 0.14)}v${fx(-q * 0.1)}" style="stroke:#5a3aa8;stroke-width:${fx(q * 0.04)};stroke-linecap:round"/></g>`,
  ];
}

/** Buttercups: three small gold cups on a branching stem. */
function buttercups(r, h, lean, q) {
  let heads = '';
  let twigs = '';
  for (const [dx, up, k] of [
    [0, 1, 1],
    [-0.24, 0.8, 0.85],
    [0.22, 0.86, 0.8],
  ]) {
    const [x, y, s] = [lean * up + h * dx, -h * up, q * k];
    if (dx) twigs += `M${fx(lean * 0.5)} ${fx(-h * 0.5)}Q${fx(x * 0.9)} ${fx(-h * 0.6)} ${fx(x)} ${fx(y)}`;
    heads += `<g transform="translate(${fx(x)} ${fx(y)}) scale(${fx(s)})"><path d="M-.5-.2C-.44.2-.2.34 0 .34C.2.34 .44.2 .5-.2C.38-.4 .24-.34 .16-.24C.1-.42-.1-.42-.16-.24C-.24-.34-.38-.4-.5-.2Z" style="fill:#f7b90f"/><path d="M-.5-.2C-.38-.4-.24-.34-.16-.24C-.1-.42 .1-.42 .16-.24C.24-.34 .38-.4 .5-.2C.3-.06-.3-.06-.5-.2Z" style="fill:#ffe04a"/></g>`;
  }
  return [blade(0, 0, h * 0.3, -44, 0.2) + blade(0, 0, h * 0.28, 40, 0.2), heads, twigs];
}

/** A foxglove: bells hanging down one side of a tall spike, big ones at the foot of it and buds at the top. */
function foxglove(r, h, lean, q) {
  let bells = '';
  for (let k = 9; k >= 0; k--) {
    const t = 0.42 + k * 0.06;
    const [x, y] = [lean * t * t, -h * t];
    const s = (q / 20) * (1 - k * 0.075);
    const side = k % 2 ? 1 : -1;
    bells += `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${side * -34}) scale(${fx(s)})">${k > 7 ? '<ellipse cy="5" rx="3" ry="5" style="fill:#c9e09a"/>' : '<path d="M-4 0C-6 6-7 12-9 17C-6 20 6 20 9 17C7 12 6 6 4 0C2-2-2-2-4 0Z" style="fill:#d86fb5"/><path d="M-4 0C-6 6-7 12-9 17C-7 18-5 18.500-3 18.800C-3 12-2 6-1-1C-2-1-3-.8-4 0Z" style="fill:#ee9ad0"/><path d="M-9 17C-6 14 6 14 9 17C6 20-6 20-9 17Z" style="fill:#fbe3f1"/><circle cx="-2" cy="16.800" r="1" style="fill:#a83f86"/><circle cx="2.500" cy="17.200" r=".9" style="fill:#a83f86"/>'}</g>`;
  }
  return [
    blade(0, 0, h * 0.34, -58, 0.3) +
      blade(0, 0, h * 0.36, -22, 0.3) +
      blade(0, 0, h * 0.34, 28, 0.3) +
      blade(0, 0, h * 0.3, 62, 0.3),
    bells,
  ];
}

/** Red clover: a round pink head over three-part leaves. */
function clover(r, h, lean, q) {
  let florets = '';
  let tips = '';
  for (let k = 0; k < 16; k++) {
    const a = k * 137.5;
    const d = q * 0.34 * Math.sqrt((k + 0.5) / 16);
    const [x, y] = go(0, 0, a, d);
    florets += oval(x, y, q * 0.09, q * 0.17, x * (90 / q));
    if (y < q * 0.1) tips += oval(x, y - q * 0.05, q * 0.045, q * 0.1, x * (90 / q));
  }
  let leaves = '';
  for (const [y, side] of [
    [-0.3, -1],
    [-0.42, 1],
    [-0.9, 1],
  ])
    for (const a of [side * 20, side * 75, side * 130])
      leaves += oval(...go(lean * -y + side * h * 0.09, h * y, a, h * 0.055), h * 0.035, h * 0.06, a);
  return [
    leaves,
    `<g transform="translate(${fx(lean)} ${fx(-h)})"><path d="${florets}" style="fill:#d978a8"/><path d="${tips}" style="fill:#f5b3cf"/></g>`,
  ];
}

/** A dandelion clock: a round puff of seeds round a small heart. */
function dandelionClock(r, h, lean, q) {
  let rays = '';
  let ends = '';
  for (let k = 0; k < 26; k++) {
    const a = k * 137.5;
    const d = q * 0.5 * (0.62 + 0.38 * ((k % 5) / 4));
    const [x, y] = go(0, 0, a, d);
    rays += `M0 0L${fx(x)} ${fx(y)}`;
    for (const b of [-46, 0, 46]) {
      const [ex, ey] = go(x, y, a + b, q * 0.075);
      ends += `M${fx(x)} ${fx(y)}L${fx(ex)} ${fx(ey)}`;
    }
  }
  return [
    blade(0, 0, h * 0.3, -60, 0.14) + blade(0, 0, h * 0.3, 58, 0.14),
    `<g transform="translate(${fx(lean)} ${fx(-h)})"><circle r="${fx(q * 0.5)}" style="fill:#fff;fill-opacity:.38"/><path d="${rays}" style="stroke:#fff;stroke-opacity:.75;stroke-width:${fx(Math.max(0.5, q * 0.012))}"/><path d="${ends}" style="stroke:#fff;stroke-width:${fx(Math.max(0.6, q * 0.018))};stroke-linecap:round"/><circle r="${fx(q * 0.075)}" style="fill:#c9a86a"/></g>`,
  ];
}

/** A stalk of grass in seed: a feathery head on a thin stem. */
function seedHead(r, h, lean, q) {
  let grains = '';
  for (let k = 0; k < 13; k++) {
    const t = 1 - k * 0.026;
    const side = k % 2 ? 1 : -1;
    grains += oval(
      lean * t * t + side * q * 0.05 * (1 + k * 0.05),
      -h * t,
      q * 0.035,
      q * 0.1,
      side * 24 + lean * 0.2
    );
  }
  return [
    blade(0, 0, h * 0.5, -14, 0.02) + blade(0, 0, h * 0.44, 18, 0.02),
    `<path d="${grains}" style="fill:#d8c37a"/>`,
  ];
}

/**
 * Tall flowers growing together about (0, 0): `list` holds [the kind (one of
 * the functions above), how far across its foot is, how tall, how far it
 * leans, how big its head is], in parts of `size`, from the back to the front.
 */
function wildflowers(r, size, list) {
  let h = '';
  for (const [kind, x, tall, lean, q] of list) {
    const [leaves, head, twigs = ''] = kind(r, size * tall, size * lean, size * q);
    h += `<g transform="translate(${fx(size * x)} 0)"><path d="${leaves}" style="fill:#5f9d3c"/><path d="${bentStem(size * tall, size * lean)}${twigs}" style="fill:none;stroke:#6fae45;stroke-width:${fx(size * 0.011)};stroke-linecap:round"/>${head}</g>`;
  }
  return h;
}

/** A cottage with a thatched roof, standing on (0, 0), about 100 across and 78 high. */
const COTTAGE = (() => {
  /** A window with its shutters, its top left at (x, y). */
  const pane = (x, y) =>
    `<path d="M${x - 3.6} ${y}h3v10h-3ZM${x + 9.6} ${y}h3v10h-3Z" style="fill:#5fa08f"/><path d="M${x} ${y}h9v10h-9Z" style="fill:#8fc6e0"/><path d="M${x} ${y}h9l-9 10Z" style="fill:#c5e6f2"/><path d="M${x} ${y}h9v10h-9ZM${x + 4.5} ${y}v10M${x} ${y + 5}h9" style="fill:none;stroke:#fff;stroke-width:1.200"/>`;
  let straw = '';
  for (let i = 0; i < 17; i++) straw += `M${fx(-33 + i * 4.2)}-53L${fx(-41 + i * 5.2)}-29`;
  let roses = '';
  for (let i = 0; i < 20; i++)
    roses += ring(
      -13 + Math.sin(i * 2.4) * 3.4 + (i > 11 ? (i - 11) * 2.1 : 0),
      -1.5 - Math.min(i, 12) * 1.9,
      1.25
    );
  let leaves = '';
  for (let i = 0; i < 16; i++)
    leaves += oval(
      -13 + Math.cos(i * 1.9) * 4 + (i > 10 ? (i - 10) * 2.4 : 0),
      -1 - Math.min(i, 11) * 2.1,
      2.6,
      1.9,
      i * 40
    );
  return (
    '<path d="M18-46V-68H28V-44Z" style="fill:#b9775f"/><path d="M24.500-46V-68H28V-44Z" style="fill:#99604e"/><path d="M16.500-70.500H29.500V-67H16.500Z" style="fill:#d49a80"/>' +
    '<path d="M-34 0V-31H34V0Z" style="fill:#fdf3df"/><path d="M12 0V-31H34V0Z" style="fill:#f0dfc2"/><path d="M-34 0V-3.500H34V0Z" style="fill:#c9b699"/>' +
    `${pane(-27, -20)}${pane(17.5, -20)}` +
    '<path d="M-5 0V-14Q0-19.500 5-14V0Z" style="fill:#5fa08f"/><path d="M-5 0V-14Q0-19.500 5-14V0" style="fill:none;stroke:#fff;stroke-width:1.200"/><circle cx="3" cy="-7" r=".8" style="fill:#f2c14e"/>' +
    '<path d="M-44-27C-40-29-35-52-30-55Q0-59 32-55C37-51 41-30 45-27C38-23.500 30-24 24-26C14-24-14-24-24-26C-30-23.500-38-23.500-44-27Z" style="fill:#d9a55e"/>' +
    `<path d="M8-57.300Q22-57 32-55C37-51 41-30 45-27C38-23.500 30-24 24-26C20-25 14-24.600 9-24.500Z" style="fill:#c48f4a"/><path d="${straw}" style="stroke:#a87738;stroke-opacity:.4;stroke-width:.8"/><path d="M-32-54.500Q0-58.500 34-54.500L35-50.500L29-48L23-50.500L17-47.500L11-50L5-47L-1-50L-7-47L-13-50L-19-47.500L-25-50.500L-31-48L-34-50.500Z" style="fill:#e9bd7c"/>` +
    // a little window in the roof
    '<path d="M-12-29V-38Q-5-46 2-38V-29Z" style="fill:#fdf3df"/><path d="M-9-29V-37H-1V-29Z" style="fill:#8fc6e0;stroke:#fff;stroke-width:1.200"/><path d="M-15-34Q-5-51 5-34L2.500-33Q-5-43-12.500-33Z" style="fill:#d9a55e"/>' +
    `<path d="${leaves}" style="fill:#6aa646"/><path d="${roses}" style="fill:#ee7a97"/>` +
    '<path d="M-46 1C-48-8-40-12-36-9C-33-14-26-11-26-5C-22-6-20-2-21 1ZM22 1C21-6 27-9 31-6C34-12 43-11 44-4C48-4 49-1 48 1Z" style="fill:#7fb858"/><path d="M-44-3a4 4 0 0 1 6-3M26-2a4 4 0 0 1 6-2M37-5a4 4 0 0 1 5 1" style="fill:none;stroke:#a8d67c;stroke-width:1.600;stroke-linecap:round"/>'
  );
})();

/** A sheep in a 44 x 32 box, facing left, its feet on the bottom: everything but its head. */
const SHEEP =
  '<path d="M13 22V31M18 23V31.500M30 22V31M35 23V31.500" style="stroke:#6b5a5e;stroke-width:2.600;stroke-linecap:round"/>' +
  '<path d="M10 20C5 19 5 12 10 11C10 6 17 4 20 7C23 3 31 3 33 7C38 6 42 11 40 15C43 19 39 24 35 23C32 27 25 26 23 24C19 27 12 25 10 20Z" style="fill:#e6dfd2"/><path d="M10 18C6.500 17 7 12 11.500 11.500C11 7 17 5.500 20.500 8.500C23 4.500 30 4.500 32.500 8.500C37 7.500 40.500 11.500 38.500 15C37 17.500 34 16.500 33 18C30 20 27 18 25 19C21 21 18 18.500 16 19.500C13 20.500 11 20 10 18Z" style="fill:#fffaf0"/><path d="M15 11q2-2 4 0M24 9.500q2-2 4 0M30 14q2-2 4 0M19 15.500q2-2 4 0" style="fill:none;stroke:#e0d8c8;stroke-width:1.100;stroke-linecap:round"/>';

/** Its head, hanging from its neck at (11, 13) in the same box, as it grazes. */
const SHEEP_HEAD =
  '<path d="M12 11C8 12 5 17 4 22C3.500 25 6.500 26.500 8.500 24.500C11 22 14 18 15 15Z" style="fill:#6b5a5e"/><path d="M9.500 13.500C7 11.500 4.500 12 3.500 13.500C5 15 7.500 15.500 9 15.500Z" style="fill:#5a4a4e"/><path d="M9 10.500C10 8 14 7.500 16 10C17 12.500 15 15 12.500 14.500C10 14 8.500 12.500 9 10.500Z" style="fill:#fffaf0"/><circle cx="7.800" cy="17.500" r="1" style="fill:#fff"/><circle cx="7.600" cy="17.700" r=".6" style="fill:#2c1a1e"/>';

/** A sheep, its feet on (x, y), w px long. way: 1 facing left, -1 right. secs: how long it takes to put its head down and up again (left out: it stands still); delay: how far it is into that. */
function sheepAt(x, y, w, way, secs, delay) {
  const [hgt, box] = [(w * 32) / 44, '0 0 44 32'];
  return el(
    'meadow-flocked',
    {
      left: `${fx(x - w / 2)}px`,
      top: `${fx(y - hgt)}px`,
      width: `${fx(w)}px`,
      height: `${fx(hgt)}px`,
      transform: `scaleX(${way})`,
    },
    `<svg viewBox="${box}">${SHEEP}${secs ? '' : SHEEP_HEAD}</svg>` +
      (secs
        ? el(
            'meadow-graze',
            { '--d': `${secs}s`, '--delay': `${-delay}s` },
            `<svg viewBox="${box}">${SHEEP_HEAD}</svg>`
          )
        : '')
  );
}

/** A rabbit sitting up in the grass, facing left, its feet on (0, 0), in a box from (-34, -84) 74 x 88: itself, and its ears. */
const RABBIT_BOX = '-34 -84 74 88';

const RABBIT =
  '<circle cx="31" cy="-9" r="6" style="fill:#fff6ea"/><path d="M-7 0C-14-9-11-26 3-31C20-34 33-20 31-6C30 0 25 1 19 1H-3Z" style="fill:#b98a63"/><path d="M-8-3C-13-12-10-24-1-28C3-20 2-8-1 0H-6Z" style="fill:#f1ddc4"/>' +
  '<path d="M7 1C2-6 6-19 18-19C28-18 31-8 27 1Z" style="fill:#a97a54"/><path d="M4 1.500C6-3.500 17-4 25-1.500C27 0 26 2 24 2H6C4.500 2 3.700 2 4 1.500Z" style="fill:#c79a73"/><path d="M-6 1C-8-4-8-10-6-15M0 1.500C-2-4-2-9-1-13" style="fill:none;stroke:#c79a73;stroke-width:5;stroke-linecap:round"/>' +
  '<path d="M-24-36C-25-45-16-51-6-50C4-49 8-41 5-34C1-28-10-25-17-28C-21-30-24-33-24-36Z" style="fill:#c4966c"/><path d="M-24-36C-22-39-17-38-14-34C-12-31-12-28-14-27.500C-19-28-24-32-24-36Z" style="fill:#f1ddc4"/>' +
  '<ellipse cx="-11.500" cy="-40" rx="2.500" ry="3" style="fill:#2c1a16"/><circle cx="-12.400" cy="-41.200" r=".9" style="fill:#fff"/><path d="M-25.500-37.500Q-23-39-21.500-37Q-22.500-35-24-35Q-25.800-35.500-25.500-37.500Z" style="fill:#e98a93"/><path d="M-23-34Q-21-32-18.500-32.500" style="fill:none;stroke:#8a5f45;stroke-width:.9;stroke-linecap:round"/><ellipse cx="-6" cy="-33.500" rx="3" ry="2" style="fill:#eda98f;fill-opacity:.6"/>';

/** One of the rabbit's ears; far: the one on its other side. */
const rabbitEar = (far) =>
  far
    ? '<path d="M-1-47C-1-60 6-72 13-73C17-66 13-52 5-45Z" style="fill:#a97a54"/>'
    : '<path d="M-9-46C-14-60-12-75-6-79C1-73 3-58-1-46Z" style="fill:#c4966c"/><path d="M-7.500-49C-10.500-60-9.500-70-6-74.500C-2-69-1-58-3-48.500Z" style="fill:#f0b7a4"/>';

/** The rabbit with its feet at (x, y), `tall` px high: it turns its ears now and then. */
function hare(x, y, tall) {
  const [w, h] = [(tall * 74) / 88, tall];
  const at = [x - (w * 34) / 74, y - (h * 84) / 88, w, h, RABBIT_BOX];
  return (
    sprite('meadow-ear', ...at, rabbitEar(true), {
      'transform-origin': '48% 43%',
      '--turn': '14deg',
      '--delay': '-3s',
    }) +
    sprite('meadow-shape', ...at, RABBIT) +
    sprite('meadow-ear', ...at, rabbitEar(false), {
      'transform-origin': '40% 43%',
      '--turn': '-10deg',
      '--delay': '-6.5s',
    })
  );
}

/** A dandelion seed under its parachute, about (0, 0), 20 across. */
const SEED = (() => {
  let rays = '';
  for (let k = -4; k <= 4; k++) {
    const [x, y] = go(0, 0, k * 17, 10);
    rays += `M0 0Q${fx(x * 0.7)} ${fx(y * 0.55)} ${fx(x)} ${fx(y)}`;
  }
  return `<path d="${rays}" style="fill:none;stroke:#fff;stroke-width:.8;stroke-linecap:round"/><path d="M0 0V9" style="stroke:#fff;stroke-width:.6"/><ellipse cy="10" rx="1" ry="2.200" style="fill:#a8854a"/>`;
})();

/** A broad old oak standing on (0, 0), s tall. */
function oakTree(r, s) {
  let [shade, mid, lit, dark] = ['', '', '', ''];
  for (const [x, y, q] of [
    [0.02, -0.55, 0.23],
    [-0.3, -0.5, 0.17],
    [0.31, -0.48, 0.16],
    [-0.4, -0.42, 0.11],
    [0.41, -0.4, 0.1],
    [0, -0.8, 0.19],
    [-0.18, -0.68, 0.2],
    [0.2, -0.68, 0.19],
  ]) {
    for (let k = 0; k < 7; k++) {
      const [px, py] = go(s * x, s * y, k * 51 + r() * 30, s * q * 0.5);
      const c = s * q * between(r, 0.42, 0.56);
      shade += oval(px + s * 0.012, py + s * 0.03, c, c * 0.94);
      mid += oval(px - s * 0.006, py - s * 0.005, c * 0.94, c * 0.88);
      // (light on the leaves up and to the left, shade under each part of the crown)
      if (k > 3)
        lit += oval(
          px - s * q * 0.08,
          py - s * q * 0.16,
          c * between(r, 0.42, 0.62),
          c * between(r, 0.3, 0.42)
        );
      if (k > 0 && k < 4 && y < -0.44) dark += oval(px + s * q * 0.02, py + s * q * 0.3, c * 0.55, c * 0.24);
    }
  }
  return (
    `<path d="M${fx(-s * 0.085)} 0C${fx(-s * 0.035)} ${fx(-s * 0.1)} ${fx(-s * 0.05)} ${fx(-s * 0.3)} ${fx(-s * 0.16)} ${fx(-s * 0.48)}L${fx(-s * 0.1)} ${fx(-s * 0.5)}L0 ${fx(-s * 0.36)}L${fx(s * 0.11)} ${fx(-s * 0.52)}L${fx(s * 0.16)} ${fx(-s * 0.48)}C${fx(s * 0.05)} ${fx(-s * 0.3)} ${fx(s * 0.045)} ${fx(-s * 0.1)} ${fx(s * 0.095)} 0Z" style="fill:#8a6243"/><path d="M${fx(s * 0.03)} 0C${fx(s * 0.005)} ${fx(-s * 0.12)} ${fx(s * 0.01)} ${fx(-s * 0.26)} ${fx(s * 0.1)} ${fx(-s * 0.46)}L${fx(s * 0.16)} ${fx(-s * 0.48)}C${fx(s * 0.05)} ${fx(-s * 0.3)} ${fx(s * 0.045)} ${fx(-s * 0.1)} ${fx(s * 0.095)} 0Z" style="fill:#6f4c33"/>` +
    `<path d="${shade}" style="fill:#4c8a37"/><path d="${mid}" style="fill:#65a642"/><path d="${dark}" style="fill:#54933b"/><path d="${lit}" style="fill:#8cc75a"/>`
  );
}

/**
 * The path through the meadow. path: { x, y } where it begins, and `line`: its
 * bends, each [across, how far down to the bottom of the screen (0 to 1), half
 * its width]. The middle of it at height y, and half its width there, in a
 * scene H px high.
 */
function pathAt({ y: from, line }, y, H) {
  const t = Math.max(0, (y - from) / (H - from));
  let i = 0;
  while (i < line.length - 2 && line[i + 1][1] < t) i++;
  const [a, b] = [line[i], line[i + 1]];
  const f = (t - a[1]) / (b[1] - a[1]);
  return [a[0] + (b[0] - a[0]) * f, a[2] + (b[2] - a[2]) * f];
}

/** What the near meadow is painted with, lighter further off. */
const MEADOW_GREEN =
  '<linearGradient id="meadow-meadow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b7e061"/><stop offset="1" stop-color="#6fb543"/></linearGradient>';

/** A cloud drifting from side to side in a square of `size` px: its top left at (x, y), `w` x `h` px. */
const drifting = (size, x, y, w, h, drawing) =>
  el(
    'meadow-shape meadow-float',
    {
      left: `${fx(x)}px`,
      top: `${fx(y)}px`,
      width: `${fx(w)}px`,
      height: `${fx(h)}px`,
      '--dx': `${fx(size * 0.04)}px`,
      '--dy': '0px',
      '--d': '7s',
    },
    drawing
  );

// ---------------- small helpers ----------------

let drawings = 0;
/** Give what's in a drawing (its gradients and clip paths) ids that no other drawing on the page has: they end in its number. */
function own(html, n = ++drawings) {
  return html.replace(/( id="|url\(#|href="#)([\w-]+)/g, `$1$2-${n}`);
}

/** One of a list, at random. */
const pick = (r, list) => list[Math.floor(r() * list.length)];
/** A random number from a to b. */
const between = (r, a, b) => a + r() * (b - a);
/** An SVG as big as the scene, drawn in its pixels. */
const screen = (inner, cls = 'meadow-full') =>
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
 * A <div> of a scene, as HTML (meadow.css places it absolutely). `cls`: its classes;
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
/** An angle for CSS: 12.345 -> "12.35deg". */
const deg = (d) => `${fx(d)}deg`;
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
const lin = (id, stops, [x1, y1, x2, y2] = [0, 0, 0, 1]) =>
  `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${gradientStops(stops)}</linearGradient>`;
/** The stops of a gradient: [offset, colour, opacity] each. */
const gradientStops = (stops) =>
  stops
    .map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}"${a < 1 ? ` stop-opacity="${a}"` : ''}/>`)
    .join('');
/** A circle as path commands, so many can share one <path>. */
function ring(x, y, q) {
  return `M${fx(x - q)} ${fx(y)}a${fx(q)} ${fx(q)} 0 1 1 ${fx(q * 2)} 0a${fx(q)} ${fx(q)} 0 1 1 ${fx(-q * 2)} 0`;
}
/** A point `d` away from (x, y) in direction `a` (degrees, 0 is up, clockwise). */
function go(x, y, a, d) {
  return [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];
}
/**
 * A picture that rocks about its foot (meadow-sway): `inner` is drawn about (0, 0),
 * the foot, which goes at (x, y); `box` is how far the drawing reaches from
 * there: [left, up, right, down] in px. `turn`: how many degrees it rocks.
 * `secs`: how long one swing takes; `delay`: how many seconds into it this one
 * is.
 */
function rocker(x, y, box, inner, { turn = 1.2, secs = 7, delay = 0 } = {}) {
  const [l, u, rt, d] = box;
  const w = l + rt;
  const h = u + d;
  return sprite('meadow-sway', x - l, y - u, w, h, `${fx(-l)} ${fx(-u)} ${fx(w)} ${fx(h)}`, inner, {
    'transform-origin': `${fx(l)}px ${fx(u)}px`,
    '--turn': deg(turn),
    '--d': `${fx(secs)}s`,
    '--delay': `${fx(-delay)}s`,
  });
}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="meadow ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#93c7f5, #d3eaff)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'rabbit', name: { en: 'Rabbit', es: 'Conejo' }, draw: (s) => rabbit(s) },
  { id: 'cottage', name: { en: 'Cottage', es: 'Casita' }, draw: (s) => cottage(s) },
  {
    id: 'hills',
    name: { en: 'Rolling hills', es: 'Colinas' },
    fills: true,
    wide: true,
    draw: (w, h) => hills(w, h),
  },
  { id: 'poppy', name: { en: 'Poppy', es: 'Amapola' }, draw: (s) => flower(s, 'poppy') },
  {
    id: 'orange-butterfly',
    name: { en: 'Orange butterfly', es: 'Mariposa naranja' },
    draw: (s) => butterfly(s, 0),
  },
  {
    id: 'patch',
    name: { en: 'Flowers in the grass', es: 'Flores en la hierba' },
    fills: true,
    wide: true,
    draw: (w, h) => patch(w, h),
  },
  { id: 'daisy', name: { en: 'Daisy', es: 'Margarita' }, draw: (s) => flower(s) },
  { id: 'sheep', name: { en: 'Sheep', es: 'Oveja' }, draw: (s) => sheep(s) },
  { id: 'wild-flowers', name: { en: 'Wild flowers', es: 'Flores silvestres' }, draw: (s) => flowerPatch(s) },
  { id: 'cloud', name: { en: 'Cloud', es: 'Nube' }, draw: (s) => cloud(s) },
  { id: 'oak', name: { en: 'Oak tree', es: 'Roble' }, draw: (s) => oak(s) },
  { id: 'cornflower', name: { en: 'Cornflower', es: 'Aciano' }, draw: (s) => flower(s, 'cornflower') },
  {
    id: 'tall-grass',
    name: { en: 'Tall grass', es: 'Hierba alta' },
    fills: true,
    wide: true,
    draw: (w, h) => grass(w, h),
  },
  { id: 'blue-butterfly', name: { en: 'Blue butterfly', es: 'Mariposa azul' }, draw: (s) => butterfly(s, 3) },
  { id: 'dandelion', name: { en: 'Dandelion clock', es: 'Diente de león' }, draw: (s) => flower(s, 'clock') },
  {
    id: 'seeds',
    name: { en: 'Dandelion seeds', es: 'Semillas de diente de león' },
    fills: true,
    draw: (w, h) => driftingSeeds(w, h),
  },
  { id: 'foxglove', name: { en: 'Foxglove', es: 'Dedalera' }, draw: (s) => flower(s, 'foxglove') },
  { id: 'pink-butterfly', name: { en: 'Pink butterfly', es: 'Mariposa rosa' }, draw: (s) => butterfly(s, 2) },
  {
    id: 'buttercups',
    name: { en: 'Buttercups', es: 'Botones de oro' },
    draw: (s) => flower(s, 'buttercups'),
  },
  { id: 'clover', name: { en: 'Clover', es: 'Trébol' }, draw: (s) => flower(s, 'clover') },
  {
    id: 'white-butterfly',
    name: { en: 'White butterfly', es: 'Mariposa blanca' },
    draw: (s) => butterfly(s, 1),
  },
  { id: 'tuft', name: { en: 'Tuft of grass', es: 'Mata de hierba' }, draw: (s) => tuft(s) },
  {
    id: 'wisps',
    name: { en: 'Wisps of cloud', es: 'Jirones de nube' },
    fills: true,
    draw: (w, h) => wisps(w, h),
  },
];
