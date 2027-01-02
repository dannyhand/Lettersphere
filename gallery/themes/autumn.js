/*! Autumn, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A wood in low autumn sun: tall trunks, a canopy of turning leaves, light
// slanting between the trees, toadstools, a fox sitting in the fallen leaves,
// and more leaves coming down. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and autumn.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="autumn.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, fox } from './autumn.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = fox(200); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, fox, autumnLeaf, autumnWood, toadstools,
// fallingLeaves, mapleTree, leafWhirl, acorns, carpet, sunlight.
//
// (Where a style has `--dots` in it, that does nothing by itself. It tells js/slim.js, in Lettersphere's
// repo, what it can make smaller for a phone with little memory.)

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(72), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="autumn autumn-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px">${drawing}</div>`,
    n
  );
}

/** Autumn: a wood in low sun: tall trunks, a canopy turning, light between the trees, a fox in the leaves, and more leaves coming down. */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const sun = [W * 0.68, H * 0.34];
  let h =
    defs(
      `<radialGradient id="autumn-low" cx="${fx(sun[0])}" cy="${fx(sun[1])}" r="${fx(Math.max(W, H) * 0.62)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffd48a" stop-opacity=".75"/><stop offset=".3" stop-color="#f6a04a" stop-opacity=".38"/><stop offset="1" stop-color="#f6a04a" stop-opacity="0"/></radialGradient>` +
        lin('autumn-floor', [
          [0, '#7a4326'],
          [0.35, '#57301f'],
          [1, '#3a1f17'],
        ]) +
        rad('autumn-sunpatch', [
          [0, '#ffb45c', 0.55],
          [1, '#ffb45c', 0],
        ]) +
        LEAF_SHAPES.map((d, i) => `<path id="autumn-leaf${i}" d="${d}"/>`).join('')
    ) + el('autumn-glow', { background: 'linear-gradient(#8a4b28, #7a4026 35%, #5e3122 70%, #45241b)' });
  /** A trunk with the sun on the side of it that faces it. */
  const tree = (t) => trunk(r, { lean: between(r, -t.w, t.w), side: t.x < sun[0] ? 1 : -1, ...t });
  // the forest floor rises a little to each side
  const floorY = H * 0.84;
  /** How far down the floor begins at x. */
  const ground = (x) => {
    const t = x / W;
    return (
      (1 - t) ** 2 * (floorY - M * 0.04) + 2 * t * (1 - t) * (floorY + M * 0.05) + t * t * (floorY - M * 0.05)
    );
  };
  // trees far back, faint in the haze, their roots just over the edge of it
  let far = `<rect width="${fx(W)}" height="${fx(H)}" style="fill:url(#autumn-low)"/>`;
  for (let x = between(r, 0, M * 0.08); x < W; x += M * between(r, 0.07, 0.15)) {
    const w = M * between(r, 0.012, 0.028);
    far += tree({ x, w, foot: ground(x) - w * 0.1, fill: '#8a5236', lit: '#a8683f' });
  }
  // the floor, and the sun on it
  let art =
    `<path d="M0 ${fx(floorY - M * 0.04)}Q${fx(W * 0.5)} ${fx(floorY + M * 0.05)} ${fx(W)} ${fx(floorY - M * 0.05)}V${fx(H)}H0Z" style="fill:url(#autumn-floor)"/>` +
    `<ellipse cx="${fx(sun[0] - M * 0.08)}" cy="${fx(ground(sun[0]) + M * 0.035)}" rx="${fx(M * 0.42)}" ry="${fx(M * 0.05)}" style="fill:url(#autumn-sunpatch)"/>`;
  // trees in the middle distance, two to the left and three to the right, far enough apart that they
  // don't lean into each other; their shadows reach away from the sun
  const middle = [];
  for (let i = 0; i < 5; i++)
    middle.push([W * (i < 2 ? between(r, 0.14, 0.34) : between(r, 0.6, 0.9)), M * between(r, 0.035, 0.055)]);
  for (const [group, end] of [
    [middle.slice(0, 2), W * 0.34],
    [middle.slice(2), W * 0.9],
  ]) {
    const [room, last] = [M * 0.12, group.length - 1];
    group.sort((a, b) => a[0] - b[0]);
    for (let i = 1; i <= last; i++) group[i][0] = Math.max(group[i][0], group[i - 1][0] + room);
    const over = Math.max(0, group[last][0] - end); // (pushed too far: back again, all that are in the way)
    group[last][0] -= over;
    for (let i = last - 1; i >= 0; i--) group[i][0] = Math.min(group[i][0], group[i + 1][0] - room);
  }
  for (const [x, w] of middle) {
    const foot = ground(x) + M * 0.03 + w * 0.2;
    const away = (x - sun[0]) / W + (x < sun[0] ? -0.25 : 0.25);
    art += poly(
      [
        [x - w * 0.6, foot],
        [x + w * 0.6, foot],
        [x + w * 0.9 + away * M * 0.5, H],
        [x - w * 1.1 + away * M * 0.5, H],
      ],
      'fill:#2a140e;fill-opacity:.2'
    );
    art += tree({ x, w, foot, fill: '#5b3323', lit: '#8f5430' });
  }
  // light slanting between the trunks
  let shafts = '';
  for (let i = 0; i < 5; i++) {
    const a = between(r, 0.15, 0.95) * Math.PI;
    const spread = between(r, 0.035, 0.07);
    const reach = Math.max(W, H) * 1.3;
    shafts += `<path d="M${fx(sun[0])} ${fx(sun[1])}L${fx(sun[0] + Math.cos(a) * reach)} ${fx(sun[1] + Math.sin(a) * reach)}L${fx(sun[0] + Math.cos(a + spread) * reach)} ${fx(sun[1] + Math.sin(a + spread) * reach)}Z"/>`;
  }
  // big trunks close by, at the sides, with a branch or two reaching in
  const dark = '#2e1912';
  const close = { fill: dark, lit: '#57301f', foot: H * 0.985, bark: 5, spread: 0.55 };
  const left = { ...close, x: W * 0.035, w: M * 0.15, lean: M * (wide ? 0.09 : 0) };
  const right = { ...close, x: W * 0.985, w: M * 0.13, lean: M * (wide ? -0.05 : 0) };
  const [bl, br] = [trunkAt(left, H * 0.27), trunkAt(right, H * 0.32)]; // (where their branches begin)
  const boughs = [
    [
      [bl, H * 0.27],
      [bl + W * 0.12, H * 0.18],
      [W * 0.31, H * 0.03],
    ],
    [
      [br, H * 0.32],
      [br - W * 0.1, H * 0.21],
      [W * 0.74, H * 0.04],
    ],
  ];
  const near =
    boughs
      .map((curve) => {
        // (and a smaller one growing from each)
        const [x, y] = onCurve(curve, 0.45);
        const twig = [
          [x, y],
          [x, y - H * 0.06],
          [x + W * 0.02, H * 0.01],
        ];
        return bough(curve, M * 0.05, M * 0.012, dark) + bough(twig, M * 0.021, M * 0.008, dark);
      })
      .join('') +
    tree(left) +
    tree(right);
  // the canopy: boughs of turning leaves across the top, deepest in the
  // corners. Shadowed masses first, then leaf upon leaf over them, the
  // lowest ones hanging clear so the edge is ragged, not a line.
  const depth = (x) => (0.06 + Math.abs(x / W - 0.5) * 2 * 0.1) * H; // how far down the leaves reach at x
  let canopy = '';
  for (let x = -M * 0.05; x < W + M * 0.05; x += M * 0.07) {
    const d = depth(x);
    canopy += `<ellipse cx="${fx(x)}" cy="${fx(d * 0.25)}" rx="${fx(M * between(r, 0.07, 0.1))}" ry="${fx(d * between(r, 0.55, 0.7))}" style="fill:#6e2a1a"/>`;
  }
  // (enough to cover the boughs about three leaves deep)
  const leaves = Math.round(((W * H * 0.11) / (M * M * 0.0045)) * 7);
  const placed = [];
  for (let i = 0; i < leaves; i++) {
    const x = between(r, -0.02, 1.02) * W;
    // (more of them high up, a few hanging low)
    const y = -M * 0.02 + Math.pow(r(), 1.5) * (depth(x) + M * 0.03);
    placed.push([y, x]);
  }
  // back to front: the highest first, so lower leaves overlap them
  placed.sort((p, q) => p[0] - q[0]);
  for (const [y, x] of placed) {
    const s = (M * between(r, 0.05, 0.085)) / 20; // (the shapes are 20 units across)
    const lit = y > depth(x) * 0.5; // the lower leaves catch the low sun
    canopy += `<use href="#autumn-leaf${Math.floor(r() * LEAF_SHAPES.length)}" transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(between(r, 0, 360))}) scale(${fx(s)})" style="fill:${pick(r, lit ? FALL : FALL_DEEP)}"/>`;
  }
  // leaves lying on the ground, seen at a slant: just specks further off, and
  // the nearest ones last
  const lying = Array.from({ length: Math.round(90 + (W / M) * 50) }, () => {
    const x = r() * W;
    return [between(r, ground(x) + M * 0.006, H), x];
  }).sort((p, q) => p[0] - q[0]);
  let litter = '';
  for (const [y, x] of lying) {
    const t = (y - floorY) / (H - floorY); // (0 at the back, 1 at the front)
    const s = M * between(r, 0.02, 0.034) * (0.4 + Math.max(0, t) * 0.9);
    const look = `fill:${pick(r, t > 0.25 ? FALL : FALL_DEEP)};fill-opacity:${fx(between(r, 0.75, 1))}`;
    litter +=
      t < 0.3
        ? `<ellipse cx="${fx(x)}" cy="${fx(y)}" rx="${fx(s * 0.8)}" ry="${fx(s * 0.32)}" style="${look}"/>`
        : `<use href="#autumn-leaf${Math.floor(r() * LEAF_SHAPES.length)}" transform="translate(${fx(x)} ${fx(y)}) scale(${fx(s / 10)} ${fx(s / 22)}) rotate(${fx(between(r, 0, 360))})" style="${look}"/>`;
  }
  // toadstools at the feet of the near trees: [x, y, how big]
  const stools = [
    [W * 0.035 + M * 0.17, H * 0.965, 1],
    [W * 0.035 + M * 0.235, H * 0.985, 0.66],
    [W * 0.985 - M * 0.17, H * 0.975, 0.8],
    ...(wide ? [[W * 0.985 - M * 0.235, H * 0.985, 0.55]] : []),
  ];
  h +=
    screen(`<g style="fill:#ffd9a0;fill-opacity:.1">${shafts}</g>`, 'autumn-full autumn-shafts') +
    screen(far);
  h += '<div class="autumn-full autumn-between"></div>'; // (the win's light comes through here, behind the nearer trees)
  h += stays(
    screen(
      art + litter + near + stools.map(([x, y, k]) => put(TOADSTOOL, x, y, M * 0.0032 * k)).join('') + canopy
    )
  );
  // the fox
  const [x, y, k] = [W * (wide ? 0.36 : 0.36), H * (wide ? 0.95 : 0.935), M * 0.0031];
  /** A piece of the fox, in its own box of 90 x 66 units about where it sits. */
  const piece = (cls, inner, vars) =>
    sprite(cls, x - 45 * k, y - 60 * k, 90 * k, 66 * k, '-45 -60 90 66', inner, vars);
  h +=
    piece('autumn-shape', '<ellipse cx="4" cy="1" rx="26" ry="3.6" style="fill:#1c0d08;fill-opacity:.5"/>') +
    piece('autumn-swish', FOX_TAIL) +
    piece('autumn-shape', FOX);
  // leaves coming down, turning over as they fall
  for (let i = 0; i < 18; i++) {
    const t0 = r() * 360;
    const size = between(r, 3.2, 6);
    // (one element that falls and tumbles at once: .autumn-fall in autumn.css)
    h += el(
      'autumn-fall autumn-tumble',
      {
        left: `${fx(between(r, -2, 98))}%`,
        width: `${fx(size)}cqmin`,
        height: `${fx(size)}cqmin`,
        '--y0': '-10cqh',
        '--y1': '108cqh',
        '--rs': fx(r()),
        '--d': `${fx(between(r, 11, 20))}s`,
        '--delay': `${fx(-r() * 20)}s`,
        '--sx': `${fx(between(r, 3, 8))}cqmin`,
        '--r0': deg(t0),
        '--r1': deg(t0 + between(r, 90, 220)),
        '--sd': `${fx(between(r, 1.8, 3.4))}s`,
        '--sdelay': `${fx(-r() * 3)}s`,
      },
      leaf(pick(r, FALL))
    );
  }
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The sun bursts
 * through the trees and a gust takes the leaves: a flurry blows across, then
 * whirls up off the ground.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.autumn-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 3);
  // The win's pieces come in lots, as some go behind things in the scene. These
  // are the places of the first ones; what's left goes on top of it all.
  const places = ['.autumn-between'];
  const layers = drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight).map((lot, i) => {
    // (one lot, in a layer of its own at its place)
    const layer = document.createElement('div');
    layer.className = 'autumn-win';
    layer.innerHTML = own(lot, scene.dataset.n);
    (places[i] ? scene.querySelector(places[i]) : scene).append(layer);
    onTheBeat(layer.getAnimations({ subtree: true }));
    return layer;
  });
  setTimeout(() => {
    // (over: the pieces come off, and the scene can play its win again)
    layers.forEach((layer) => layer.remove());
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
 * Win: the sun bursts through the trees and a gust takes the leaves: a flurry
 * blows across, then whirls up off the ground.
 */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  const sun = [W * 0.68, H * 0.34];
  // the light: a glow round the sun, and rays fanning out from it
  let rays = '';
  for (let i = 0; i < 16; i++) {
    const a = ((i + between(r, -0.25, 0.25)) / 16) * Math.PI * 2;
    const half = between(r, 0.03, 0.075);
    rays += `M${fx(Math.cos(a - half) * 12)} ${fx(Math.sin(a - half) * 12)}L${fx(Math.cos(a - half) * 100)} ${fx(Math.sin(a - half) * 100)}L${fx(Math.cos(a + half) * 100)} ${fx(Math.sin(a + half) * 100)}L${fx(Math.cos(a + half) * 12)} ${fx(Math.sin(a + half) * 12)}Z`;
  }
  const light = sunburst(
    sun,
    Math.max(W, H) * 0.8,
    'radial-gradient(closest-side, rgba(255, 238, 190, 0.95), rgba(255, 206, 120, 0.6) 14%, rgba(255, 170, 80, 0.28) 45%, transparent)',
    rays,
    [
      [0, '#ffe6ac', 0.7],
      [0.5, '#ffd080', 0.3],
      [1, '#ffd080', 0],
    ]
  );
  let h = '';
  for (let i = 0; i < 24; i++) {
    const s = between(r, 3, 6.5);
    const t0 = r() * 360;
    h += el(
      'autumn-gust',
      {
        top: `${fx(between(r, 2, 96))}%`,
        width: `${fx(s)}cqmin`,
        height: `${fx(s)}cqmin`,
        '--dy': `${fx(between(r, -34, 12))}cqh`,
        '--t': `${fx(r() * 1.9)}s`,
        '--d': `${fx(between(r, 1.3, 2.4))}s`,
      },
      el(
        'autumn-tumble',
        {
          '--sx': '2cqmin',
          '--r0': deg(t0),
          '--r1': deg(t0 + 300),
          '--sd': `${fx(between(r, 0.3, 0.65))}s`,
          '--sdelay': '0s',
        },
        leaf(pick(r, FALL))
      )
    );
  }
  // the whirl: handfuls of leaves, each climbing from the ground while it swings
  // from side to side and turns
  for (let i = 0; i < 11; i++) {
    const s = M * between(r, 0.15, 0.21);
    const wide = M * between(r, 0.08, 0.32);
    let some = '';
    for (let k = 0; k < 3; k++) {
      const a = ((k + between(r, 0.1, 0.6)) / 3) * Math.PI * 2;
      const d = between(r, 13, 19);
      some += `<g transform="translate(${fx(Math.cos(a) * d)} ${fx(Math.sin(a) * d)}) rotate(${fx(r() * 360)}) scale(${fx(between(r, 0.65, 1.05))})">${leafArt(pick(r, FALL))}</g>`;
    }
    h += el(
      'autumn-climb',
      {
        left: `${fx(W * 0.5 - s / 2)}px`,
        top: `${fx(H * 0.93 - s / 2)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        '--up': `${fx(-H * between(r, 0.7, 1))}px`,
        '--t': `${fx(0.5 + (i / 11) * 1.5)}s`,
        '--d': `${fx(between(r, 1.7, 2.2))}s`,
      },
      el(
        'autumn-whirl',
        {
          '--x': `${fx(i % 2 ? wide : -wide)}px`,
          '--sd': `${fx(between(r, 0.42, 0.62))}s`,
          '--r': deg(between(r, 120, 260)),
        },
        `<svg viewBox="-30 -30 60 60">${some}</svg>`
      )
    );
  }
  return [light, h];
}

// ---------------- one thing at a time ----------------

/** The fox, `size` px across, swishing its tail. */
export function fox(size) {
  /** A piece of it, in its place. */
  const piece = (cls, inner) => sprite(cls, 0, 0, size, size, '-34 -67 74 74', inner);
  return box(
    size,
    size,
    piece('autumn-shape', '<ellipse cx="4" cy="1" rx="26" ry="3.6" style="fill:#1c0d08;fill-opacity:.35"/>') +
      piece('autumn-swish', FOX_TAIL) +
      piece('autumn-shape', FOX)
  ).replace('autumn-swish" style="', 'autumn-swish" style="transform-origin:46% 90.5%;');
}

/** A fallen leaf, `size` px across, turning a little this way and that. shape: 0, a maple leaf; 1, oak; 2, beech. */
export const autumnLeaf = (size, shape = 0, color = '#e8722c') =>
  box(
    size,
    size,
    sprite('autumn-turn', 0, 0, size, size, '-13 -13 26 26', veined(shape, color), {
      '--d': `${4 + shape * 0.6}s`,
    })
  );

/** An autumn wood with the sun behind it, filling a box of `w` x `h` px. Another `seed` grows another one. */
export function autumnWood(w, h, seed = 11) {
  const r = seeded(seed);
  const m = Math.min(w, h);
  const [sx, sy] = [w * 0.6, h * 0.4];
  const floor = h * 0.84;
  /** A trunk with the sun on the side that faces it. */
  const tree = (t) => trunk(r, { lean: between(r, -t.w, t.w), side: t.x < sx ? 1 : -1, ...t });
  let far = '';
  for (let x = between(r, 0, m * 0.1); x < w; x += m * between(r, 0.12, 0.24))
    far += tree({
      x,
      w: m * between(r, 0.03, 0.05),
      foot: floor + m * 0.02,
      fill: '#8a5236',
      lit: '#a8683f',
    });
  let near = '';
  const n = Math.max(2, Math.round(w / m) + 1);
  for (let i = 0; i < n; i++) {
    const x = ((i + (i < n / 2 ? 0.28 : 0.72)) / n) * w;
    near += tree({
      x,
      w: m * between(r, 0.075, 0.11),
      foot: floor + m * 0.06,
      fill: '#4a2819',
      lit: '#8f5430',
    });
  }
  /** How far down the leaves overhead reach at x. */
  const depth = (x) => (0.1 + Math.abs(x / w - 0.5) * 0.2) * h * (h > w ? 0.7 : 1);
  let canopy = `<path d="M0 0H${fx(w)}V${fx(depth(w) * 0.8)}Q${fx(w / 2)} ${fx(depth(w / 2) * 0.6)} 0 ${fx(depth(0) * 0.8)}Z" style="fill:#6e2a1a"/>`;
  canopy += scatter(
    r,
    Math.round((w / m) * 110),
    m * 0.1,
    (x) => (depth(x * w) + m * 0.03) * r() ** 0.8 - m * 0.02,
    w,
    (y, x) => y > depth(x) * 0.5
  );
  const litter = scatter(
    r,
    Math.round((w / m) * 60),
    m * 0.05,
    () => between(r, floor + m * 0.03, h),
    w,
    () => r() < 0.6,
    0.45
  );
  return box(
    w,
    h,
    el('autumn-glow', {
      background: `radial-gradient(circle at ${fx(sx)}px ${fx(sy)}px, rgba(255, 224, 160, 0.95), rgba(246, 160, 74, 0.5) ${fx(m * 0.3)}px, transparent ${fx(m * 0.95)}px), linear-gradient(#8a4b28, #5e3122)`,
    }) +
      screen(
        `${far}<path d="M0 ${fx(floor)}Q${fx(w / 2)} ${fx(floor + m * 0.06)} ${fx(w)} ${fx(floor - m * 0.01)}V${fx(h)}H0Z" style="fill:#57301f"/>${near}${litter}${canopy}`
      ),
    'autumn-cut'
  );
}

/** Toadstools growing in the leaves, `size` px across. */
export function toadstools(size) {
  const r = seeded(5);
  const lying = scatter(
    r,
    16,
    13,
    () => between(r, 76, 88),
    84,
    () => true,
    0.45
  );
  return box(
    size,
    size,
    `<svg viewBox="0 0 100 100" style="width:100%;height:100%"><g transform="translate(8 0)">${lying}</g>${put(TOADSTOOL, 38, 80, 2.1)}${put(TOADSTOOL, 69, 84, 1.45)}${put(TOADSTOOL, 19, 85, 0.9)}<g transform="translate(6 8)">${scatter(
      r,
      6,
      13,
      () => between(r, 79, 84),
      84,
      () => true,
      0.45
    )}</g></svg>`
  );
}

/** Leaves coming down over a box of `w` x `h` px, turning over as they fall. */
export function fallingLeaves(w, h) {
  const r = seeded(21);
  const m = Math.min(w, h);
  const n = Math.round(9 + (7 * Math.max(w, h)) / m);
  let out = '';
  for (let i = 0; i < n; i++) {
    const s = m * between(r, 0.1, 0.19);
    const t0 = r() * 360;
    out += el(
      'autumn-fall autumn-tumble',
      {
        left: `${fx(((i * 0.618) % 1) * w - s / 2)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        '--y0': `${fx(-s * 1.2)}px`,
        '--y1': `${fx(h + s * 0.2)}px`,
        '--rs': fx(r()),
        ...timing(r, 6, 11),
        '--sx': `${fx(m * between(r, 0.05, 0.12))}px`,
        '--r0': deg(t0),
        '--r1': deg(t0 + between(r, 90, 220)),
        '--sd': `${fx(between(r, 1.6, 2.8))}s`,
        '--sdelay': `${fx(-r() * 3)}s`,
      },
      `<svg viewBox="-13 -13 26 26">${veined(i % 3, FALL[(i * 5) % 6])}</svg>`
    );
  }
  return box(w, h, out, 'autumn-cut');
}

/** A maple in its autumn colours, `size` px tall. Another `seed` grows its leaves another way. */
export function mapleTree(size, seed = 3) {
  const r = seeded(seed);
  const wood = '#5b3323';
  // the crown: clumps of leaves, [x, y, how far across], the ones at the back first
  const clumps = [
    [50, 34, 23],
    [30, 45, 19],
    [71, 44, 19],
    [40, 26, 17],
    [62, 24, 17],
    [50, 50, 20],
  ];
  let crown = '';
  clumps.forEach(([x, y, q], k) => {
    crown += `<circle cx="${x}" cy="${y}" r="${q}" style="fill:${['#8f2c1c', '#a8361f', '#a8361f', '#b9461f', '#b9461f', '#c4531f'][k]}"/>`;
    const leaves = [];
    for (let i = 0; i < 95; i++) {
      const [a, d] = [r() * Math.PI * 2, Math.sqrt(r()) * q * 1.04];
      leaves.push([y + Math.sin(a) * d, x + Math.cos(a) * d]);
    }
    leaves.sort((p, q2) => q2[0] - p[0]); // (from the bottom up: the higher ones catch the light)
    for (const [ly, lx] of leaves)
      crown += leafAt(0, lx, ly, between(r, 7, 10), r() * 360, pick(r, ly < y + q * 0.25 ? FALL : FALL_DEEP));
  });
  return box(
    size,
    size,
    `<svg viewBox="0 0 100 100" style="width:100%;height:100%"><ellipse cx="50" cy="94" rx="30" ry="3.4" style="fill:#1c0d08;fill-opacity:.35"/>` +
      `<path d="M39 95C44.4 94 46.4 88 46.4 78L45 56H55L53.6 78C53.6 88 55.6 94 61.6 95.4Q56 95 53 96.8Q50 94.8 46.6 96.8Q44 95 39 95Z" style="fill:${wood}"/><path d="M61.6 95.4C55.6 94 53.6 88 53.6 78L55 56H52L51 78C51 88 54 94 61.6 95.4Z" style="fill:#8f5430"/>` +
      bough(
        [
          [50, 74],
          [44, 62],
          [31, 48],
        ],
        5,
        1.6,
        wood
      ) +
      bough(
        [
          [50, 72],
          [57, 60],
          [70, 46],
        ],
        4.6,
        1.5,
        wood
      ) +
      `${crown}${scatter(
        r,
        20,
        6,
        () => between(r, 91, 96),
        56,
        () => true,
        0.45
      ).replace(/translate\(([\d.]+) /g, (_, x) => `translate(${fx(+x + 22)} `)}</svg>`
  );
}

/** Leaves whirling up off the ground, over and over, in a box of `w` x `h` px. */
export function leafWhirl(w, h) {
  const r = seeded(14);
  const m = Math.min(w, h);
  let out = '';
  for (let i = 0; i < 22; i++) {
    const s = m * between(r, 0.1, 0.17);
    const across = Math.min(w * 0.42, m * between(r, 0.2, 0.62));
    const d = between(r, 2.6, 3.6);
    out += el(
      'autumn-climb autumn-on',
      {
        left: `${fx(w * 0.5 - s / 2)}px`,
        top: `${fx(h - s * 0.6)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        '--up': `${fx(-h * between(r, 0.8, 1.05))}px`,
        '--t': `${fx((-i / 22) * d)}s`,
        '--d': `${fx(d)}s`,
      },
      el(
        'autumn-whirl',
        {
          '--x': `${fx(i % 2 ? across : -across)}px`,
          '--sd': `${fx(between(r, 0.5, 0.75))}s`,
          '--r': deg(between(r, 120, 260)),
        },
        `<svg viewBox="-13 -13 26 26">${veined(i % 3, FALL[(i * 5) % 6])}</svg>`
      )
    );
  }
  return box(w, h, out, 'autumn-cut');
}

/** Two acorns on their twig, `size` px across, swinging. */
export const acorns = (size) =>
  box(size, size, sprite('autumn-swing', 0, 0, size, size, '-50 -50 100 100', ACORNS));

/** A carpet of fallen leaves, seen from above, filling a box of `w` x `h` px. Another `seed` strews it another way. */
export function carpet(w, h, seed = 8) {
  const r = seeded(seed);
  const m = Math.min(w, h);
  const s = m * 0.24;
  const spots = [];
  for (let y = -s * 0.2; y < h + s * 0.5; y += s * 0.42)
    for (let x = -s * 0.2; x < w + s * 0.5; x += s * 0.42)
      spots.push([x + between(r, -0.2, 0.2) * s, y + between(r, -0.2, 0.2) * s]);
  let out = `<rect width="${fx(w)}" height="${fx(h)}" style="fill:#7a2f1a"/>`;
  for (const [x, y] of shuffled(r, spots)) {
    const k = between(r, 0.8, 1.1) * s;
    const [kind, turn] = [Math.floor(r() * 3), r() * 360];
    out +=
      leafAt(kind, x + k * 0.03, y + k * 0.06, k, turn, '#3a1f17').replace(
        'style="',
        'style="fill-opacity:.35;'
      ) +
      `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(turn)}) scale(${fx(k / 20)})">${veined(kind, pick(r, FALL))}</g>`;
  }
  return box(w, h, screen(out), 'autumn-cut');
}

/** Sunlight fanning out between trees, filling a box of `w` x `h` px. */
export function sunlight(w, h) {
  const r = seeded(17);
  const m = Math.min(w, h);
  const [x, y] = [w * 0.5, h * 0.42];
  const reach = Math.hypot(w, h) * 0.72;
  let rays = '';
  for (let i = 0; i < 14; i++) {
    const a = ((i + between(r, -0.25, 0.25)) / 14) * Math.PI * 2;
    const half = between(r, 0.04, 0.09);
    rays += `M${[a - half, a + half].map((b) => `${fx(Math.cos(b) * 100)} ${fx(Math.sin(b) * 100)}`).join('L')}L0 0Z`;
  }
  let trees = '';
  for (const [u, k] of [
    [0.06, 0.13],
    [0.27, 0.07],
    [0.7, 0.08],
    [0.93, 0.14],
  ])
    trees += trunk(r, {
      x: u * w,
      w: k * m,
      foot: h * 1.05,
      lean: between(r, -0.05, 0.05) * m,
      fill: '#3b2016',
      lit: '#a8683f',
      side: u < 0.5 ? 1 : -1,
    });
  return box(
    w,
    h,
    el('autumn-glow', {
      background: `radial-gradient(circle at ${fx(x)}px ${fx(y)}px, #fff0c4, #ffc76e ${fx(m * 0.16)}px, #c9772f ${fx(m * 0.55)}px, #7a4026 ${fx(m * 1.1)}px)`,
    }) +
      sprite(
        'autumn-spokes',
        x - reach,
        y - reach,
        reach * 2,
        reach * 2,
        '-100 -100 200 200',
        `<defs>${rad('autumn-spoke', [
          [0, '#fff0c0', 0.75],
          [1, '#ffd080', 0],
        ])}</defs><path d="${rays}" style="fill:url(#autumn-spoke)"/>`
      ) +
      screen(trees),
    'autumn-cut'
  );
}

// ---------------- how they're drawn ----------------

const FALL = ['#e8722c', '#f2a03d', '#c9432b', '#edc34a', '#d9572b', '#b5352a'];

// the canopy's leaves in shadow, further up
const FALL_DEEP = ['#c4531f', '#a8361f', '#d98a2b', '#b9461f', '#8f2c1c', '#cf6a24'];

// Leaf outlines for the canopy, each about 20 units across, centre 0 0: a
// maple leaf, an oak leaf and a pointed oval one.
const LEAF_SHAPES = [
  'M0 -10L1.3 -7.1L3 -7.9L2.5 -3.9L5.3 -6.4L5.9 -5L9.4 -5.8L8.1 -3L9.7 -1.8L5.3 1.2L6.6 2.4L8.6 3.4L6 4.5L5.6 6L0.9 4.7L-0.9 4.7L-5.6 6L-6 4.5L-8.6 3.4L-6.6 2.4L-5.3 1.2L-9.7 -1.8L-8.1 -3L-9.4 -5.8L-5.9 -5L-5.3 -6.4L-2.5 -3.9L-3 -7.9L-1.3 -7.1Z',
  'M0-10C2-9 3-8 2.6-6.4 5-7 6.4-5 5-3.2 7.6-3 8-.4 6 .8 8 2 7 4.6 4.6 4.4 5 7 2.6 8 0 10-2.6 8-5 7-4.6 4.4-7 4.6-8 2-6 .8-8-.4-7.6-3-5-3.2-6.4-5-5-7-2.6-6.4-3-8-2-9 0-10Z',
  'M0-10C5-6 6 2 0 10-6 2-5-6 0-10Z',
];

/** A maple leaf about (0, 0), some 20 units across, in one of the autumn colours. */
const leafArt = (color) =>
  `<path d="${LEAF_SHAPES[0]}" style="fill:${color}"/>` +
  '<path d="M0 10.5V-7.4M0 4.6 6.6-3.6M0 4.6-6.6-3.6M0 4.6 5.8 4M0 4.6-5.8 4" style="fill:none;stroke:#000;stroke-opacity:.22;stroke-width:.75;stroke-linecap:round"/>';

/** That leaf as a picture by itself. */
const leaf = (color) => `<svg viewBox="-12 -12 24 24">${leafArt(color)}</svg>`;

/**
 * A tree trunk, from its roots at (x, foot) up past the top of the screen, w
 * wide, its top `lean` px to one side. side: which side the sun is on (1: its
 * right), which is painted in the colour `lit`; bark: how many lines of bark
 * it has; spread: how far its roots reach out.
 */
function trunk(r, { x, w, foot, lean, fill, lit, side, bark = 0, spread = 1 }) {
  /** A point: `u` trunk widths across from its middle, `v` widths up from its foot. */
  const at = (u, v) => `${fx(x + u * w)} ${fx(foot - v * w)}`;
  /** One of its edges (q: -1 the left, 1 the right; or in between), from above the roots up to the top. */
  const edge = (q) => [
    `${fx(x + q * w * 0.51)} ${fx(foot * 0.9)}`,
    `${fx(x + q * w * 0.5 + lean * 0.3)} ${fx(foot * 0.5)}`,
    `${fx(x + lean + q * w * 0.275)} -4`,
  ];
  const [a1, a2, a3] = edge(-1);
  const [b1, b2, b3] = edge(1);
  const [c1, c2, c3] = edge(side);
  const [d1, d2, d3] = edge(side * 0.5);
  const out = 0.5 + spread * 0.8; // how far out its roots end
  let lines = '';
  for (let i = 0; i < bark; i++) {
    const u = -0.32 + (i / Math.max(1, bark - 1)) * 0.6;
    const y = between(r, 0.08, 0.62) * foot;
    const long = between(r, 0.12, 0.28) * foot;
    const [x0, x1] = [y, y + long].map(
      (v) => trunkAt({ x, w, foot, lean }, v) + u * w * (0.6 + (v / foot) * 0.4)
    );
    lines += `M${fx(x0)} ${fx(y)}Q${fx((x0 + x1) / 2 + w * between(r, -0.05, 0.05))} ${fx(y + long * 0.5)} ${fx(x1)} ${fx(y + long)}`;
  }
  return (
    `<path d="M${at(-out, -0.12)}C${at(-0.86, 0.04)} ${at(-0.58, 0.4)} ${at(-0.52, 1)}C${a1} ${a2} ${a3}L${b3}C${b2} ${b1} ${at(0.52, 1)}` +
    `C${at(0.58, 0.4)} ${at(0.86, 0.04)} ${at(out, -0.14)}Q${at(0.76, -0.08)} ${at(0.5, -0.3)}Q${at(0.2, -0.07)} ${at(-0.06, -0.34)}Q${at(-0.4, -0.05)} ${at(-out, -0.12)}Z" style="fill:${fill}"/>` +
    `<path d="M${at(side * out, -0.13)}C${at(side * 0.86, 0.04)} ${at(side * 0.58, 0.4)} ${at(side * 0.52, 1)}C${c1} ${c2} ${c3}L${d3}C${d2} ${d1} ${at(side * 0.27, 1)}C${at(side * 0.34, 0.42)} ${at(side * 0.66, 0.06)} ${at(side * out, -0.13)}Z" style="fill:${lit}"/>` +
    (lines &&
      `<path d="${lines}" style="fill:none;stroke:${lit};stroke-width:${fx(w * 0.024)};stroke-linecap:round"/>`)
  );
}

/** Where the middle of a trunk (as given to `trunk`) is, y px down the screen. */
function trunkAt({ x, w, foot, lean }, y) {
  /** How far down (or across) a curve is, t of the way along: from a to d, bent towards b and c. */
  const on = (t, a, b, c, d) =>
    (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d;
  let [low, high] = [0, 1];
  for (let i = 0; i < 14; i++) {
    const t = (low + high) / 2;
    if (on(t, foot - w, foot * 0.9, foot * 0.5, -4) > y) low = t;
    else high = t;
  }
  return on(low, x, x, x + lean * 0.3, x + lean);
}

/** A point of a curve from p0 to p1 that bends towards c, t (0 to 1) of the way along. */
const onCurve = ([p0, c, p1], t) =>
  [0, 1].map((k) => (1 - t) ** 2 * p0[k] + 2 * (1 - t) * t * c[k] + t * t * p1[k]);

/** A bough along a curve ([p0, c, p1], see onCurve), w0 wide where it starts and w1 at its end. */
function bough(curve, w0, w1, fill) {
  const [p0, c, p1] = curve;
  const sides = [[], []];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const [x, y] = onCurve(curve, t);
    const [dx, dy] = [0, 1].map((k) => (1 - t) * (c[k] - p0[k]) + t * (p1[k] - c[k]));
    const k = (w0 + (w1 - w0) * t) / 2 / Math.hypot(dx, dy);
    sides[0].push([x - dy * k, y + dx * k]);
    sides[1].unshift([x + dy * k, y - dx * k]);
  }
  return poly(sides.flat(), `fill:${fill}`);
}

/** A toadstool growing at (0, 0), 30 tall, its red cap spotted with white. */
const TOADSTOOL =
  '<ellipse cy="0" rx="9" ry="1.8" style="fill:#1c0d08;fill-opacity:.45"/>' +
  '<path d="M-3 0C-3.6 -5 -2.6 -10 -2.2 -16H2.2C2.6 -10 3.6 -5 3 0Q0 1.6 -3 0Z" style="fill:#f3e3c8"/><path d="M.6 -16H2.2C2.6 -10 3.6 -5 3 0Q2 .7 .8 .8C1.6 -5 1 -10 .6 -16Z" style="fill:#c9a47c"/>' +
  '<path d="M-4.4 -13.6Q0 -10.6 4.4 -13.6L3 -16H-3Z" style="fill:#e8d2b0"/>' +
  '<path d="M-13 -16C-13 -25 -7 -30.4 0 -30.4C7 -30.4 13 -25 13 -16C9 -13.6 -9 -13.6 -13 -16Z" style="fill:#d8392c"/><path d="M4 -29.6C9.4 -27.6 13 -22.6 13 -16C11 -14.8 7 -14.3 3 -14.2C7.6 -18.6 8 -24.6 4 -29.6Z" style="fill:#a5241f"/>' +
  `<path d="${oval(-6.4, -21.6, 2.3, 1.8)}${oval(1.4, -26, 2.4, 1.7)}${oval(6.4, -19.4, 1.9, 1.6)}${oval(-1.2, -18.6, 1.8, 1.3)}${oval(-10, -17, 1.2, 1)}" style="fill:#fff4e4"/>`;

/** A fox sitting on (0, 0) looking at us, 58 tall; its tail is FOX_TAIL, drawn by itself so that it can swish. */
const FOX =
  '<path d="M-12.4 0C-16 -7 -14 -17 -8.6 -25C-5 -29.6 5 -29.6 8.6 -25C14 -17 16 -7 12.4 0Q0 2.8 -12.4 0Z" style="fill:#d9692c"/>' +
  '<path d="M-12.6 .2C-16 -6 -13 -12.4 -8.6 -12.4C-5 -12 -4 -6 -5.4 .9Q-9 1.2 -12.6 .2ZM12.6 .2C16 -6 13 -12.4 8.6 -12.4C5 -12 4 -6 5.4 .9Q9 1.2 12.6 .2Z" style="fill:#c2571f"/>' +
  // its white bib, and its dark stockings
  '<path d="M0 -30C7 -28 8.4 -18 5.4 -8.6L3 -11.4L1.8 -7L0 -10L-1.8 -7L-3 -11.4L-5.4 -8.6C-8.4 -18 -7 -28 0 -30Z" style="fill:#fff0dc"/>' +
  '<path d="M-6.4 -11C-6.6 -6 -6.2 -3 -7 .6C-6.4 2.4 -1.6 2.4 -1 .8C-1.6 -3 -1.2 -7 -1.6 -10.6C-3 -8.6 -5 -9 -6.4 -11ZM6.4 -11C6.6 -6 6.2 -3 7 .6C6.4 2.4 1.6 2.4 1 .8C1.6 -3 1.2 -7 1.6 -10.6C3 -8.6 5 -9 6.4 -11Z" style="fill:#4f2a1f"/>' +
  // ears, dark at the back and pink inside
  '<path d="M-13 -40.6C-13.6 -47 -13 -53 -11.6 -58C-7.4 -55.4 -4 -51 -2.6 -45.6ZM13 -40.6C13.6 -47 13 -53 11.6 -58C7.4 -55.4 4 -51 2.6 -45.6Z" style="fill:#d9692c"/><path d="M-12.7 -51.6C-12.5 -54 -12.1 -56 -11.6 -58C-9.4 -56.6 -7.6 -55 -6.2 -53Q-9 -51 -12.7 -51.6ZM12.7 -51.6C12.5 -54 12.1 -56 11.6 -58C9.4 -56.6 7.6 -55 6.2 -53Q9 -51 12.7 -51.6Z" style="fill:#4f2a1f"/><path d="M-11.2 -43C-11.4 -47 -11 -50 -10.4 -52.4C-8 -50.8 -6 -48.4 -5 -45.6ZM11.2 -43C11.4 -47 11 -50 10.4 -52.4C8 -50.8 6 -48.4 5 -45.6Z" style="fill:#7a3b2c"/>' +
  // the head: a pointed face with white cheeks
  '<path d="M0 -26.6C-3.4 -27.4 -5 -30.4 -9 -32.2C-12.4 -33.8 -15 -35.2 -17 -38.4L-13.8 -38.8C-14 -44.6 -7.6 -48.6 0 -48.6C7.6 -48.6 14 -44.6 13.8 -38.8L17 -38.4C15 -35.2 12.4 -33.8 9 -32.2C5 -30.4 3.4 -27.4 0 -26.6Z" style="fill:#e67a35"/>' +
  '<path d="M0 -26.6C-3.4 -27.4 -5 -30.4 -9 -32.2C-12.4 -33.8 -15 -35.2 -17 -38.4L-13.8 -38.8C-9 -39.2 -4.6 -37 -2.4 -32.6Q0 -31 2.4 -32.6C4.6 -37 9 -39.2 13.8 -38.8L17 -38.4C15 -35.2 12.4 -33.8 9 -32.2C5 -30.4 3.4 -27.4 0 -26.6Z" style="fill:#fff0dc"/>' +
  '<path d="M-2.4 -31.2C-1.4 -32.4 1.4 -32.4 2.4 -31.2C2.2 -29.6 1 -28.4 0 -28.2C-1 -28.4 -2.2 -29.6 -2.4 -31.2Z" style="fill:#2b1712"/><path d="M-3.4 -27.9Q-1.4 -26.8 0 -28.2Q1.4 -26.8 3.4 -27.9" style="fill:none;stroke:#2b1712;stroke-width:.7;stroke-linecap:round"/>' +
  '<path d="M-8.6 -39.4C-7.4 -41.6 -4.6 -41.4 -3.8 -38.8C-5.2 -37.6 -7.4 -37.8 -8.6 -39.4ZM8.6 -39.4C7.4 -41.6 4.6 -41.4 3.8 -38.8C5.2 -37.6 7.4 -37.8 8.6 -39.4Z" style="fill:#2b1712"/><path d="M-6.8 -40.2h.01M5.4 -40.2h.01" style="stroke:#fff;stroke-width:1.2;stroke-linecap:round"/>';

// The fox's tail, from where it sits at (0, 0) round to its right: thick, and white at its tip.
const FOX_TAIL =
  '<path d="M4 0C10 3.4 24 4 29 -6C33 -15 29 -25 21 -29C22.6 -22 19.6 -17.6 15 -14C10 -10 6 -7 4 0Z" style="fill:#c95f26"/><path d="M8 -2C14 .6 23 0 26.4 -7C29 -13.4 27.6 -20 24 -25C24 -18 20.6 -14 16.4 -10.6C12.6 -7.6 9.6 -5.4 8 -2Z" style="fill:#e67a35"/>' +
  '<path d="M21 -29C29 -25 33 -15 29.6 -7.4L27 -12.4L25.6 -8.8L23.4 -14.4L20.8 -11.8L19.4 -17.6C21.8 -20.6 22.4 -24.4 21 -29Z" style="fill:#fff0dc"/>';

/**
 * The sun blazing up in a win: a glow that swells out from (x, y) and rays that
 * open with it, reaching `far` px. glow: a CSS gradient; rays: a path whose
 * rays are 100 units long from 0,0; ink: the colours along them (as for `rad`).
 * Both are made a third of their size and stretched: they're soft anyway. (On a
 * phone they become small pictures as well: that's what `--dots` is for.)
 */
function sunburst([x, y], far, glow, rays, ink) {
  const R = far / 3;
  return (
    el('autumn-sunburst', {
      left: `${fx(x - R)}px`,
      top: `${fx(y - R)}px`,
      width: `${fx(R * 2)}px`,
      height: `${fx(R * 2)}px`,
      background: glow,
    }) +
    sprite(
      'autumn-rays',
      x - R,
      y - R,
      R * 2,
      R * 2,
      '-100 -100 200 200',
      `<defs>${rad('autumn-ray', ink)}</defs><path d="${rays}" style="fill:url(#autumn-ray)"/>`,
      { '--dots': 2.6 }
    )
  );
}

/** A leaf (in the shape LEAF_SHAPES[kind]) with its veins and stalk, 20 units across about (0, 0). */
const veined = (kind, color) =>
  `<path d="${LEAF_SHAPES[kind]}" style="fill:${color}"/><path d="${['M0 11.6V-7.4M0 4.6 6.8-3.8M0 4.6-6.8-3.8M0 4.6 6 4M0 4.6-6 4M3.4 .4 3.6-2.6M3.4 .4 6.2 -.2M-3.4 .4-3.6-2.6M-3.4 .4-6.2 -.2M0-2 1.6-5M0-2-1.6-5', 'M0 12.4V-7M0 5 4.6 2.4M0 5-4.6 2.4M0 .6 4.8-1.6M0 .6-4.8-1.6M0-3.4 3.6-5.2M0-3.4-3.6-5.2', 'M0 12.6V-7M0 6 2.4 2.6M0 6-2.4 2.6M0 2 2.8-1.4M0 2-2.8-1.4M0-2 2-5M0-2-2-5'][kind]}" style="fill:none;stroke:#3a1408;stroke-opacity:.32;stroke-width:.65;stroke-linecap:round"/>`;
/** A plain leaf at (x, y), `s` across, turned `turn` degrees; flat: how flat it's seen, lying down (1: from above). */
const leafAt = (kind, x, y, s, turn, color, flat = 1) =>
  `<path d="${LEAF_SHAPES[kind]}" transform="translate(${fx(x)} ${fx(y)}) scale(${fx(s / 20)} ${fx((s / 20) * flat)}) rotate(${fx(turn)})" style="fill:${color}"/>`;
/** `n` leaves scattered over a width `w`, about `s` across. down(x): how far down one is, x (0 to 1) across; lit(y, x): is it in the light? */
function scatter(r, n, s, down, w, lit, flat = 1) {
  const spots = Array.from({ length: n }, () => {
    const x = r();
    return [down(x), x * w];
  }).sort((p, q) => p[0] - q[0]);
  return spots
    .map(([y, x]) =>
      leafAt(
        Math.floor(r() * 3),
        x,
        y,
        s * between(r, 0.75, 1.2),
        r() * 360,
        pick(r, lit(y, x) ? FALL : FALL_DEEP),
        flat
      )
    )
    .join('');
}
/** An acorn hanging from (0, 0), 40 long. */
const ACORN =
  '<path d="M-10.4 13C-11 24 -6 33 0 38.4C6 33 11 24 10.4 13Z" style="fill:#d9973f"/><path d="M4 12.6C6.4 22 4.6 31 0 38.4C6 33 11 24 10.4 13Z" style="fill:#a8662a"/><path d="M-6.8 17C-6.8 23 -5 28 -2.6 31.4" style="fill:none;stroke:#ffe0a0;stroke-width:2;stroke-linecap:round"/>' +
  '<path d="M0 0V6" style="stroke:#5b3323;stroke-width:2.4;stroke-linecap:round"/><path d="M-12.4 14.4C-13.4 8 -7 4.4 0 4.4C7 4.4 13.4 8 12.4 14.4Q0 18.4 -12.4 14.4Z" style="fill:#7d4a26"/><path d="M-9 9.4L-6 15.4M-4 6.2L-.6 16.2M2 5L5 15.8M7 6.6L9.6 14.8M9 9.4L6 15.4M4 6.2L.6 16.2M-2 5L-5 15.8M-7 6.6L-9.6 14.8" style="stroke:#4a2819;stroke-opacity:.55;stroke-width:1;stroke-linecap:round"/>';
// two of them on a twig with a pair of oak leaves
const ACORNS =
  `<path d="M-30 -39C-16 -37 -6 -33 2 -26M2 -26C-4 -21 -9 -14 -11 -7M2 -26C8 -22 13 -15 14 -8" style="fill:none;stroke:#5b3323;stroke-width:3;stroke-linecap:round"/>` +
  `<g transform="translate(20 -24) rotate(62) scale(2.05)">${veined(1, '#c9432b')}</g><g transform="translate(-18 -22) rotate(-104) scale(1.75)">${veined(1, '#f2a03d')}</g>` +
  `<g transform="translate(14 -8) rotate(-9) scale(1.16)">${ACORN}</g><g transform="translate(-11 -7) rotate(13) scale(1.02)">${ACORN}</g>`;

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
/** A list's things in another order, chosen by `r` (the list itself stays as it was). Sorting by random numbers would come out differently in each browser. */
function shuffled(r, list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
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
 * A <div> of a scene, as HTML (autumn.css places it absolutely). `cls`: its classes;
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
const screen = (inner, cls = 'autumn-full') =>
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
/** A closed shape through `pts` ([x, y] each), as an SVG polygon. */
const poly = (pts, style) =>
  `<polygon points="${pts.map(([x, y]) => `${fx(x)},${fx(y)}`).join(' ')}" style="${style}"/>`;
/**
 * A still part of a scene (one element, such as `strip` and `screen` give), in a layer of its own from the
 * start: for the first one after a place where a win puts its pieces. Otherwise it shares a layer with what's under it, until those pieces
 * come between them: then it gets a new one, and a phone may show a frame before it has painted that, with
 * the part gone.
 */
const stays = (part) =>
  part.replace(
    /^<(\w+)(?: class="([^"]*)")?/,
    (_, tag, cls) => `<${tag} class="${cls ? `${cls} ` : ''}autumn-stays"`
  );

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="autumn ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#a8623a, #7d4329)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'fox', name: { en: 'Fox', es: 'Zorro' }, draw: (s) => fox(s) },
  { id: 'maple-leaf', name: { en: 'Maple leaf', es: 'Hoja de arce' }, draw: (s) => autumnLeaf(s) },
  {
    id: 'wood',
    name: { en: 'Autumn wood', es: 'Bosque en otoño' },
    fills: true,
    wide: true,
    draw: (w, h) => autumnWood(w, h),
  },
  { id: 'toadstools', name: { en: 'Toadstools', es: 'Setas rojas' }, draw: (s) => toadstools(s) },
  { id: 'maple', name: { en: 'Maple tree', es: 'Arce' }, draw: (s) => mapleTree(s) },
  {
    id: 'falling',
    name: { en: 'Falling leaves', es: 'Hojas cayendo' },
    fills: true,
    wide: true,
    draw: (w, h) => fallingLeaves(w, h),
  },
  { id: 'acorns', name: { en: 'Acorns', es: 'Bellotas' }, draw: (s) => acorns(s) },
  { id: 'oak-leaf', name: { en: 'Oak leaf', es: 'Hoja de roble' }, draw: (s) => autumnLeaf(s, 1, '#c9432b') },
  {
    id: 'whirl',
    name: { en: 'Whirl of leaves', es: 'Remolino de hojas' },
    fills: true,
    draw: (w, h) => leafWhirl(w, h),
  },
  {
    id: 'carpet',
    name: { en: 'Carpet of leaves', es: 'Alfombra de hojas' },
    fills: true,
    draw: (w, h) => carpet(w, h),
  },
  {
    id: 'beech-leaf',
    name: { en: 'Beech leaf', es: 'Hoja de haya' },
    draw: (s) => autumnLeaf(s, 2, '#edc34a'),
  },
  {
    id: 'sunlight',
    name: { en: 'Sunlight', es: 'Luz del sol' },
    fills: true,
    draw: (w, h) => sunlight(w, h),
  },
];
