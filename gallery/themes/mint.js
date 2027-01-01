/*! Mint, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// Sprigs of mint growing in from the corners, one in flower, with dew on their
// leaves and a ladybird, others behind them out of focus in the morning light,
// a butterfly, and a few leaves drifting down. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and mint.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="mint.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, sprig } from './mint.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = sprig(300); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, sprig, leaf, flowers, ladybird, butterfly,
// wreath, dewyLeaf, fallingLeaves.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(90), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="mint mint-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px">${drawing}</div>`,
    n
  );
}

/**
 * Mint: sprigs of mint growing in from the corners, one in flower, with dew on
 * their leaves and a ladybird, others behind them out of focus in the morning
 * light, a butterfly, and a few leaves drifting down.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  let h = el('mint-glow', {
    background: `radial-gradient(circle at 90% 2%, rgba(255, 222, 130, 0.55), rgba(255, 236, 178, 0.28) ${wide ? 20 : 24}%, transparent ${wide ? 44 : 52}%), linear-gradient(#f3fcf8, #e6f6ef 55%, #cfebdf)`,
  });
  // behind, out of focus: spots of light and pale sprigs, with sunbeams over them
  let spots = ['', '', ''];
  for (let i = 0; i < 15; i++) {
    const [x, y] = [W * (((i * 0.618) % 1) * 1.04 - 0.02), H * between(r, 0.04, 0.98)];
    spots[i % 3] += ring(x, y, M * between(r, 0.025, 0.075));
  }
  let far = ['#c3ecdb', '#ffffff', '#fdf3cf']
    .map((c, i) => `<path d="${spots[i]}" style="fill:${c};fill-opacity:${[0.55, 0.6, 0.6][i]}"/>`)
    .join('');
  const farAt = wide
    ? [
        [0.2, 1.04, 0.9, 8],
        [0.42, 1.08, 0.62, -10],
        [0.6, 1.08, 0.7, 12],
        [0.8, 1.05, 0.95, -8],
        [0.93, -0.06, 0.55, 200],
      ]
    : [
        [0.36, 1.03, 0.78, -9],
        [0.72, 1.02, 0.95, 7],
        [1.04, 0.62, 0.6, -58],
        [-0.04, 0.55, 0.55, 62],
        [0.68, -0.03, 0.46, 172],
      ];
  for (const [x, y, s, a] of farAt)
    far += `<g transform="translate(${fx(W * x)} ${fx(H * y)}) rotate(${a})">${mintSprig(r, M * s, MINT_FAR)}</g>`;
  /** A sunbeam from the corner, `a` degrees round from straight down, `w` degrees wide. */
  const beam = (a, w, o) => {
    const [x, y] = [W * 1.02, -M * 0.05];
    return poly(
      [[x, y], go(x, y, 180 + a, H + W), go(x, y, 180 + a + w, H + W)],
      `fill:url(#mint-beam);fill-opacity:${o}`
    );
  };
  h += screen(
    `<defs><radialGradient id="mint-beam" gradientUnits="userSpaceOnUse" cx="${fx(W)}" cy="0" r="${fx(Math.hypot(W, H) * 0.86)}"><stop offset="0" stop-color="#fff6d2"/><stop offset="1" stop-color="#fff6d2" stop-opacity="0"/></radialGradient></defs>` +
      outOfFocus(W, H, M * 0.0075, far) +
      beam(14, 7, 0.5) +
      beam(30, 5, 0.4) +
      beam(43, 9, 0.5) +
      beam(62, 6, 0.35)
  );
  // the near ones, each rocking a little: [x, y, size, lean, dewdrops, seconds, more about it]
  // (smaller in a square window, or the one above hides the flower below it)
  const fit = wide ? 1 : Math.max(0.74, Math.min(1, H / W / 1.4));
  const near = wide
    ? [
        [0.04, 1.03, 0.92, 14, 4, 8, { bloom: true }],
        [0.13, 1.05, 0.5, 34, 2, 7],
        [0.95, 1.03, 0.92, -13, 4, 9, { ladybird: true }],
        [0.86, 1.05, 0.5, -32, 2, 6.5, { bloom: true }],
        [-0.01, -0.06, 0.42, 146, 2, 7.5],
      ]
    : [
        [0.02, 1.02, 0.94, 15, 4, 8, { bloom: true }],
        [0.24, 1.03, 0.42, 30, 2, 6.5],
        [0.99, 1.02, 0.74, -17, 3, 9, { ladybird: true }],
        [-0.03, -0.02, 0.62 - (1 - fit) * 0.4, 137, 3, 7.5],
      ];
  for (const [x, y, s, a, drops, secs, more] of near) {
    const S = M * s * fit;
    h += rocker(
      W * x,
      H * y,
      [S * 1.15, S * 1.15, S * 1.15, S * (Math.abs(a) > 90 ? 1.15 : 0.45)],
      `<g transform="rotate(${a})">${mintSprig(r, S, MINT_NEAR, { drops, bend: a > 0 ? 0.1 : -0.1, ...more })}</g>`,
      { turn: 1.3, secs, delay: r() * 8 }
    );
  }
  // loose leaves on their way down
  for (let i = 0; i < 4; i++) {
    const s = between(r, 4.2, 6.6);
    h += drifter(
      r,
      {
        x: between(r, 4, 92),
        size: s,
        fall: [24, 38],
        sway: [4, 6],
        swayX: between(r, 2, 5),
        turn: [between(r, -70, -20), between(r, 20, 70)],
        inner: i % 2 ? 'mint-tumble' : 'mint-sway',
        op: 0.85,
      },
      `<svg viewBox="-10 -21 20 22">${mintLeaf(20, pick(r, MINT_NEAR))}</svg>`
    );
  }
  // a butterfly about the flowers
  const s = M * (wide ? 0.066 : 0.074);
  return (
    h +
    el(
      'mint-shape mint-float',
      {
        left: `${fx(W * (wide ? 0.29 : 0.42))}px`,
        top: `${fx(H * (wide ? 0.4 : 0.575))}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        '--dx': `${fx(-M * 0.16)}px`,
        '--dy': `${fx(-M * 0.1)}px`,
        '--d': '9s',
        '--delay': '-2s',
      },
      `<div class="mint-tilt">${el('mint-flap', { '--sd': '.24s' }, butterflyWings(...LEMON))}</div>`
    )
  );
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. A gust lifts
 * sprigs out of the corners and lays them in a wreath round the middle. It
 * comes into flower, its dew flashes, butterflies go by, and the wind takes it
 * away again.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.mint-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 4);
  const layer = document.createElement('div');
  layer.className = 'mint-win';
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
 * Win: a gust lifts sprigs out of the corners and lays them in a wreath round
 * the middle; it comes into flower, its dew flashes, butterflies go by, and
 * the wind takes it away again.
 */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const R = M * (wide ? 0.33 : 0.37);
  const [cx, cy] = [W / 2, H * (wide ? 0.42 : 0.36)];
  const n = 13;
  let wreath = '';
  for (let i = 0; i < n; i++) {
    const a = (i * 360) / n;
    const s = R * 0.9;
    const [x, y] = go(0, 0, a, R); // where it goes in the wreath, from the middle
    // it comes from the corner on its own side, and leaves on the wind
    const from = [
      x < 0 ? -W * between(r, 0.42, 0.55) : W * between(r, 0.42, 0.55),
      H * between(r, 0.62, 0.72),
    ];
    wreath += sprite(
      'mint-gather',
      R * 1.4 + x - s / 2,
      R * 1.4 + y - s / 2,
      s,
      s,
      '-20 -20 40 40',
      `<g transform="rotate(${fx(a + 90)}) translate(0 8)">${wreathLeaves(i)}</g>`,
      {
        '--fx': `${fx(from[0] - x)}px`,
        '--fy': `${fx(from[1] - y)}px`,
        '--spin': deg((x < 0 ? 1 : -1) * between(r, 180, 420)),
        '--ox': `${fx(M * between(r, 0.3, 0.7))}px`,
        '--oy': `${fx(-M * between(r, 0.1, 0.6))}px`,
        '--off': deg(between(r, 90, 260)),
        '--t': `${fx(0.05 + ((i * 5) % n) * 0.045)}s`,
      }
    );
  }
  // the flowers on it, and the dew
  let [blooms, flash] = ['', ''];
  for (let i = 0; i < 10; i++) {
    const [x, y] = go(0, 0, i * 36 + between(r, -6, 6), R * between(r, 0.94, 1.07));
    blooms += `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(r() * 90)}) scale(${fx((M / 412) * between(r, 0.9, 1.3))})">${MINT_BLOOM}</g>`;
    const [gx, gy] = go(0, 0, i * 36 + 18, R * between(r, 0.88, 1.12));
    flash += `<path transform="translate(${fx(gx)} ${fx(gy)}) scale(${fx((M / 412) * between(r, 0.8, 1.4))})" d="M0 -11L1.700 -1.700L11 0L1.700 1.700L0 11L-1.700 1.700L-11 0L-1.700 -1.700Z"/>`;
  }
  const all = [
    R * 0.18,
    R * 0.18,
    R * 2.44,
    R * 2.44,
    `${fx(-R * 1.22)} ${fx(-R * 1.22)} ${fx(R * 2.44)} ${fx(R * 2.44)}`,
  ];
  wreath +=
    sprite('mint-inbloom', ...all, blooms) +
    sprite('mint-dewflash', ...all, `<g style="fill:#fff">${flash}</g>`);
  let h = el(
    'mint-wreath',
    {
      left: `${fx(cx - R * 1.4)}px`,
      top: `${fx(cy - R * 1.4)}px`,
      width: `${fx(R * 2.8)}px`,
      height: `${fx(R * 2.8)}px`,
    },
    wreath
  );
  // loose leaves on the same gust
  for (let i = 0; i < 4; i++) {
    const left = i % 2 === 0;
    const s = M * between(r, 0.07, 0.11);
    h += sprite(
      'mint-toss',
      W * (left ? between(r, -0.02, 0.2) : between(r, 0.8, 1.02)) - s / 2,
      H * between(r, 0.72, 0.98) - s / 2,
      s,
      s,
      '-12 -22 24 24',
      mintLeaf(20, pick(r, MINT_NEAR)),
      {
        '--dx': `${fx((left ? 1 : -1) * W * between(r, 0.06, 0.55))}px`,
        '--up': `${fx(-H * between(r, 0.4, 0.86))}px`,
        '--spin': deg((left ? 1 : -1) * between(r, 160, 560)),
        '--d': `${fx(between(r, 2.2, 3.1))}s`,
        '--t': `${fx(0.05 + (i >> 1) * 0.13)}s`,
      }
    );
  }
  for (let i = 0; i < 3; i++) {
    const s = M * between(r, 0.065, 0.085);
    h += el(
      'mint-flit',
      {
        left: `${fx(W * [0.12, 0.86, 0.34][i] - s / 2)}px`,
        top: `${fx(H * between(r, 0.7, 0.9))}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        '--dx': `${fx(M * between(r, -0.2, 0.2))}px`,
        '--wx': `${fx(M * between(r, 0.06, 0.12) * (i % 2 ? 1 : -1))}px`,
        '--up': `${fx(-H * between(r, 0.5, 0.8))}px`,
        '--lean': deg(between(r, 10, 24) * (i % 2 ? 1 : -1)),
        '--d': `${fx(between(r, 2.4, 3))}s`,
        '--t': `${fx(0.4 + i * 0.2)}s`,
      },
      el(
        'mint-flap',
        { '--sd': `${fx(between(r, 0.14, 0.2))}s` },
        butterflyWings(...(i % 2 ? ['#ffffff', '#cfe9de'] : LEMON))
      )
    );
  }
  return h;
}

// ---------------- one thing at a time ----------------

/** A sprig of mint, `size` px tall (and as wide), rocking about its foot. drops: how many dewdrops lie on it; bloom: it's in flower; ladybird: there's one on a leaf; lean: which way it leans (degrees). Another `seed` grows another sprig. */
export function sprig(size, { drops = 5, bloom = false, ladybird = false, lean = 0, seed = 3 } = {}) {
  const S = size * (bloom ? 0.82 : 0.87);
  return box(
    size,
    size,
    rocker(
      size * 0.47,
      size * 0.97,
      [S * 0.55, S * 1.15, S * 0.6, S * 0.05],
      `<g transform="rotate(${lean})">${mintSprig(seeded(seed), S, MINT_NEAR, { drops, bloom, ladybird })}</g>`,
      { turn: 1.4, secs: 7 }
    )
  );
}

/** One leaf, `size` px tall, swaying as it does on its way down. colours: 0, 1 or 2. */
export function leaf(size, colours = 0) {
  const L = size * 0.8;
  return box(
    size,
    size,
    sprite(
      'mint-swaying',
      0,
      0,
      size,
      size,
      `0 0 ${fx(size)} ${fx(size)}`,
      `<g transform="translate(${fx(size / 2)} ${fx(size / 2 + L / 2)})">${mintLeaf(L, MINT_NEAR[colours % 3])}</g>`
    )
  );
}

/** Mint's flowers, `size` px tall. */
export const flowers = (size, seed = 4) =>
  box(
    size,
    size,
    screen(
      `<g transform="translate(${fx(size / 2)} ${fx(size * 0.97)})">${mintFlowers(seeded(seed), size * 0.94)}</g>`
    )
  );

/** A ladybird, `size` px tall, walking on the spot. */
export const ladybird = (size) =>
  box(size, size, sprite('mint-walking', 0, 0, size, size, '-14 -14.500 28 28', LADYBIRD));

/** A butterfly, `size` px across, flapping. colours: its wings, and their edges. */
export const butterfly = (size, colours = LEMON) =>
  box(
    size,
    size,
    `<div class="mint-tilt" style="padding:${fx(size * 0.06)}px;box-sizing:border-box">${el('mint-flap', { '--sd': '.5s' }, butterflyWings(...colours))}</div>`
  );

/** A wreath of mint in flower, `size` px across, turning slowly. */
export function wreath(size) {
  const R = size * 0.34;
  let out = '';
  for (let i = 0; i < 13; i++) {
    const a = (i * 360) / 13;
    out += `<g transform="translate(${go(0, 0, a, R).map(fx).join(' ')}) rotate(${fx(a + 90)}) scale(${fx(R / 44.4)}) translate(0 8)">${wreathLeaves(i)}</g>`;
  }
  for (let i = 0; i < 9; i++)
    out += `<g transform="translate(${go(0, 0, i * 40 + 12, R * (i % 2 ? 1.04 : 0.95))
      .map(fx)
      .join(' ')}) rotate(${i * 37}) scale(${fx(size / 260)})">${MINT_BLOOM}</g>`;
  const h = fx(size / 2);
  return box(
    size,
    size,
    sprite('mint-turning', 0, 0, size, size, `${-h} ${-h} ${fx(size)} ${fx(size)}`, out)
  );
}

/** Part of a leaf from close by, with dew on it, filling a box of `w` x `h` px. */
export function dewyLeaf(w, h) {
  // it lies from one corner to the other
  const [x, y] = [w * 0.07, h * 1.04]; // where it grows from
  const L = Math.hypot(w * 0.9, h);
  const a = (Math.atan2(w * 0.9, h) * 180) / Math.PI;
  const drops = [
    [0.3, 0.075, 0.085],
    [0.5, 0.09, 0.11],
    [0.42, -0.08, 0.075],
    [0.66, -0.07, 0.06],
    [0.36, -0.03, 0.03],
    [0.64, 0.1, 0.04],
    [0.77, 0.035, 0.045],
  ]
    .map(([up, side, s]) => dew(...go(...go(x, y, a, L * up), a + 90, L * side), L * s))
    .join('');
  return box(
    w,
    h,
    screen(
      `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(a)})">${mintLeaf(L, MINT_NEAR[0])}</g>${drops}`
    ),
    'mint-cut'
  );
}

/** Leaves drifting down through a box of `w` x `h` px. */
export function fallingLeaves(w, h, seed = 5) {
  const r = seeded(seed);
  const n = Math.round(4 + (2.5 * Math.max(w, h)) / Math.min(w, h));
  let out = '';
  for (let i = 0; i < n; i++)
    out += drifter(
      r,
      {
        x: 4 + ((i * 0.618) % 1) * 84, // (spread about)
        size: between(r, 16, 26),
        y0: '-30cqmin',
        y1: 'calc(100cqh + 4cqmin)',
        fall: [11, 17],
        sway: [3, 5],
        swayX: between(r, 5, 11),
        turn: [between(r, -70, -20), between(r, 20, 70)],
        inner: i % 2 ? 'mint-tumble' : 'mint-sway',
      },
      `<svg viewBox="-10 -21 20 22">${mintLeaf(20, pick(r, MINT_NEAR))}</svg>`
    );
  return box(w, h, out, 'mint-cut');
}

// ---------------- how they're drawn ----------------

/**
 * Something (`svg`, `size` vmin across, `x` % from the left) drifting across
 * the screen: it travels from --y0 to --y1 (falling or rising) in `fall`
 * seconds ([least, most]) while it sways, `swayX` vmin each way in `sway`
 * seconds ([least, most]), and turns from one to the other of the two angles in
 * `turn` (degrees). `inner`: mint-sway, or mint-tumble for something that flips
 * over as it goes; `op`: its opacity. One element, two animations (see .mint-fall
 * in mint.css). --rs is where it rests when motion is reduced.
 */
function drifter(
  r,
  { x, size, y0 = '-12cqh', y1 = '112cqh', fall, sway, swayX, turn = [0, 0], inner = 'mint-sway', op = 1 },
  svg
) {
  const r0 = turn[0];
  const r1 = turn[1];
  return el(
    `mint-fall ${inner}`,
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

/** A butterfly (viewBox -10..10) with wings of colour c, darker at their edges (edge); they flap by squashing sideways. */
function butterflyWings(c, edge) {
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

/**
 * A mint leaf growing up from (0, 0), `L` long: teeth along its edges, one half
 * in the light and one in the shade, and puckered between its veins, as mint's
 * are. Its colours: the light half, the dark half, the veins, and where it
 * shines. Without the last it's smooth (for a small one), and with only two
 * it's plain (far off).
 */
function mintLeaf(L, [light, dark, vein, shine]) {
  const TEETH = 8;
  /** Half the leaf's width at `t` of the way up: round near the foot, a point at the tip. */
  const wide = (t) => L * 0.325 * Math.sin(Math.PI * Math.min(0.999, t) ** 0.7) ** 0.8;
  /** The edge up one side (side: -1 left, 1 right), a tooth at a time: each comes out to a point and steps back in. */
  const edge = (side) => {
    let d = '';
    for (let i = 0; i < TEETH; i++) {
      const [t0, t1] = [i / TEETH, (i + 1) / TEETH];
      d += `Q${fx(side * wide(t0 + 0.6 / TEETH) * 1.2)} ${fx(-L * (t0 + 0.4 / TEETH))} ${fx(side * wide(t1) * 1.05)} ${fx(-L * (t1 + 0.012))}`;
      if (i < TEETH - 1) d += `L${fx(side * wide(t1) * 0.91)} ${fx(-L * (t1 + 0.006))}`;
    }
    return d;
  };
  // (the light half goes a little way under the dark one, so nothing shows through between them)
  let s = `<path d="M0 0${edge(-1)}L${fx(L * 0.02)} ${fx(-L * 0.93)}V${fx(-L * 0.05)}Z" style="fill:${light}"/><path d="M0 0${edge(1)}Z" style="fill:${dark}"/>`;
  if (!vein) return s;
  let veins = `M0 ${fx(L * 0.02)}Q${fx(L * 0.008)} ${fx(-L * 0.5)} 0 ${fx(-L * 0.92)}`;
  const puckers = { [-1]: '', 1: '' };
  for (let i = 1; i < TEETH; i++) {
    const t = i / TEETH; // the tooth this vein goes to, and where it leaves the middle one
    const from = t - 0.13 + t * 0.03;
    for (const side of [-1, 1]) {
      const w = wide(t);
      veins += `M0 ${fx(-L * from)}Q${fx(side * w * 0.55)} ${fx(-L * (from + 0.035))} ${fx(side * w * 0.95)} ${fx(-L * t)}`;
      if (shine) puckers[side] += oval(side * w * 0.5, -L * (from + 0.085), w * 0.36, L * 0.026, side * -34);
    }
  }
  return (
    s +
    (shine
      ? `<path d="${puckers[-1]}" style="fill:${shine};fill-opacity:.75"/><path d="${puckers[1]}" style="fill:${light};fill-opacity:.5"/>`
      : '') +
    `<path d="${veins}" style="fill:none;stroke:${vein};stroke-width:${fx(Math.max(0.6, L * 0.012))};stroke-linecap:round"/>`
  );
}

/** A dewdrop, `s` across, at (x, y): the leaf shows through it, with a bright spot, and light gathered on the far side. */
const dew = (x, y, s) =>
  `<ellipse cx="${fx(x + s * 0.06)}" cy="${fx(y + s * 0.12)}" rx="${fx(s * 0.52)}" ry="${fx(s * 0.56)}" style="fill:#0b5a45;fill-opacity:.28"/>` +
  `<ellipse cx="${fx(x)}" cy="${fx(y)}" rx="${fx(s * 0.5)}" ry="${fx(s * 0.54)}" style="fill:#d9fff2;fill-opacity:.6"/>` +
  `<path d="M${fx(x - s * 0.18)} ${fx(y + s * 0.4)}Q${fx(x + s * 0.42)} ${fx(y + s * 0.44)} ${fx(x + s * 0.4)} ${fx(y - s * 0.12)}Q${fx(x + s * 0.24)} ${fx(y + s * 0.3)} ${fx(x - s * 0.18)} ${fx(y + s * 0.4)}Z" style="fill:#fff;fill-opacity:.75"/>` +
  `<ellipse cx="${fx(x - s * 0.17)}" cy="${fx(y - s * 0.2)}" rx="${fx(s * 0.14)}" ry="${fx(s * 0.18)}" style="fill:#fff"/>`;

/** Mint in flower: rings of small lilac flowers crowded up a stem from (0, 0), `S` tall, smaller toward the top, where they're still in bud. */
function mintFlowers(r, S) {
  const parts = { '#6fae98': '', '#8f74cf': '', '#a78fe0': '', '#c0abef': '', '#dfd3f9': '', '#7257b0': '' };
  const [cup, deep, dark, lilac, pale, eye] = Object.keys(parts);
  const RINGS = 9;
  for (let i = 0; i < RINGS; i++) {
    const t = i / (RINGS - 1);
    const y = -S * (0.05 + 0.86 * t ** 0.9);
    const w = S * 0.185 * (1 - t * 0.6 - (t > 0.95 ? 0.18 : 0)) * (i ? 1 : 0.8); // half the ring's width
    parts[cup] += oval(0, y + S * 0.012, w * 0.8, S * 0.036 * (1 - t * 0.4));
    // a row at the back and one in front of it, round the stem
    for (const [n, row] of [
      [4, 0],
      [5, 1],
    ])
      for (let k = 0; k < n; k++) {
        const x = w * (((k + 0.5) / n) * 2 - 1) * (row ? 1 : 0.86) + between(r, -0.08, 0.08) * w;
        const q = S * 0.035 * (1 - t * 0.42) * between(r, 0.85, 1.2);
        const at =
          y + (row ? S * 0.014 : -S * 0.022) - (x / w) ** 2 * S * 0.02 + between(r, -0.008, 0.008) * S;
        const tone = row ? pick(r, [dark, lilac, lilac, pale]) : pick(r, [deep, dark]);
        if (t > 0.86)
          parts[tone] += oval(x * 0.8, at, q * 0.8, q * 1.1); // (a bud)
        else {
          for (const [dx, dy] of [
            [-0.6, -0.5],
            [0.6, -0.5],
            [-0.5, 0.6],
            [0.5, 0.6],
          ])
            parts[tone] += ring(x + dx * q, at + dy * q, q * 0.7);
          if (row) parts[eye] += ring(x, at, q * 0.26);
        }
      }
  }
  parts[lilac] += oval(0, -S * 0.95, S * 0.022, S * 0.034);
  return (
    `<path d="M0 0V${fx(-S * 0.9)}" style="stroke:#3f9c7c;stroke-width:${fx(S * 0.03)};stroke-linecap:round"/>` +
    Object.entries(parts)
      .map(([c, d]) => `<path d="${d}" style="fill:${c}"/>`)
      .join('')
  );
}

// A ladybird seen from above, walking up, about 21 tall with its middle on (0, 0).
const LADYBIRD =
  '<path d="M-5.500 -3L-9 -5.500M-6 1.500H-10M-5.500 5.500L-9 8.500M5.500 -3L9 -5.500M6 1.500H10M5.500 5.500L9 8.500M-1.500 -9.500Q-2 -12 -4 -12.500M1.500 -9.500Q2 -12 4 -12.500" style="fill:none;stroke:#24313a;stroke-width:1;stroke-linecap:round"/><ellipse cx="1" cy="2.600" rx="7.200" ry="8" style="fill:#0b5a45;fill-opacity:.3"/><path d="M-4.200 -5.500C-4 -9.500 -2 -10.400 0 -10.400C2 -10.400 4 -9.500 4.200 -5.500Z" style="fill:#24313a"/><circle cx="-2.400" cy="-7.800" r="1" style="fill:#fff"/><circle cx="2.400" cy="-7.800" r="1" style="fill:#fff"/><ellipse cy="1.500" rx="6.800" ry="7.700" style="fill:#ea5145"/><path d="M0 -6.200C3.800 -6.200 6.800 -2.700 6.800 1.500C6.800 5.700 3.800 9.200 0 9.200Z" style="fill:#d23c34"/><path d="M0 -6.200V9.200" style="stroke:#24313a;stroke-width:.8"/><path d="' +
  [
    [-3.4, -1.4, 1.5],
    [3.4, -1.4, 1.5],
    [-3.3, 4.5, 1.4],
    [3.3, 4.5, 1.4],
    [0, -4.3, 1.5],
  ]
    .map(([x, y, q]) => ring(x, y, q))
    .join('') +
  '" style="fill:#24313a"/><ellipse cx="-3.400" cy="-3.400" rx="1.100" ry="1.700" transform="rotate(30 -3.400 -3.400)" style="fill:#fff;fill-opacity:.6"/>';

/**
 * A sprig of mint growing up from (0, 0), `S` tall: a stem that leans, pairs
 * of leaves getting smaller toward the top, and a tuft at the tip. `cols`:
 * the leaves' colours (see mintLeaf), one taken for each leaf; `drops`: how
 * many dewdrops lie on it. bloom: its tip is in flower; ladybird: there's one
 * on a leaf.
 */
function mintSprig(r, S, cols, { bend = 0.12, drops = 0, bloom = false, ladybird = false } = {}) {
  const PAIRS = 5;
  /** The stem, `t` of the way up. */
  const at = (t) => [S * bend * t * t, -S * t];
  const [tx, ty] = at(0.97);
  const plain = cols[0].length < 3;
  const stem = mix(cols[0][1], '#1c6b52', plain ? 0.2 : 0.35);
  let h = `<path d="M0 ${fx(S * 0.04)}Q0 ${fx(-S * 0.5)} ${fx(tx)} ${fx(ty)}" style="fill:none;stroke:${stem};stroke-width:${fx(Math.max(1.5, S * 0.014))};stroke-linecap:round"/>`;
  const beads = [];
  let guest = '';
  for (let i = 0; i < PAIRS; i++) {
    const t = 0.16 + (i / PAIRS) * (bloom ? 0.68 : 0.8);
    const [x, y] = at(t);
    const L = S * (0.36 - i * 0.05) * between(r, 0.92, 1.08);
    const open = 74 - i * 9; // how far out the pair opens
    // young leaves between the pair and the stem
    if (!plain && i < 4)
      for (const side of [-1, 1])
        h += `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(side * (open * 0.42 + between(r, -6, 6)) + bend * 40 * t)})">${mintLeaf(L * 0.46, cols[1].slice(0, 3))}</g>`;
    for (const side of r() < 0.5 ? [-1, 1] : [1, -1]) {
      const a = side * (open + between(r, -7, 7)) + bend * 40 * t;
      h += `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(a)})">${mintLeaf(L, pick(r, cols))}</g>`;
      if (ladybird && i === 2 && !guest) {
        const [lx, ly] = go(x, y, a, L * 0.52);
        guest = `<g transform="translate(${fx(lx)} ${fx(ly)}) rotate(${fx(a + 14)}) scale(${fx(S / 330)})">${LADYBIRD}</g>`;
      } else if (beads.length < drops * 2 && r() < 0.6) {
        const [bx, by] = go(x, y, a + between(r, -9, 9), L * between(r, 0.4, 0.68));
        beads.push([bx, by, L * 0.1], [bx + L * between(r, -0.12, 0.12), by + L * 0.11, L * 0.045]);
      }
    }
  }
  const [x, y] = at(bloom ? 0.72 : 0.95);
  if (bloom)
    h += `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(bend * 90)})">${mintFlowers(r, S * 0.36)}</g>`;
  for (const a of bloom ? [-52, 56] : [-24, 26, 2])
    h += `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${a})">${mintLeaf(S * 0.13, cols[0])}</g>`;
  return h + beads.map((b) => dew(...b)).join('') + guest;
}

const MINT_NEAR = [
  ['#5fcaa6', '#3bb08a', '#b4f0db', '#8fe2c5'],
  ['#4fbf99', '#2fa37e', '#a6ead0', '#7dd8b7'],
  ['#74d4b3', '#48b994', '#c2f4e2', '#a2ead0'],
];

const MINT_FAR = [['#bfe8d8', '#abdcca']];

// The butterfly's colours: its wings, and their edges.
const LEMON = ['#ffe07a', '#f2b632'];

// A mint flower about (0, 0), 20 across.
const MINT_BLOOM = `<path d="${[45, 135, 225, 315].map((a) => oval(...go(0, 0, a, 5), 3.6, 5.2, a)).join('')}" style="fill:#cbb8f3"/><path d="${[45, 135, 225, 315].map((a) => oval(...go(0, 0, a, 4), 1.6, 3, a)).join('')}" style="fill:#e9e0fb"/><circle r="2.200" style="fill:#8a6cc8"/>`;

/** The leaves of the wreath's sprig number `i`: three growing up from (0, 0), one along the wreath and one open to each side, 18 long. */
const wreathLeaves = (i) =>
  [
    [-54, 14, 1],
    [52, 14.5, 2],
    [-2, 18.5, 0],
  ]
    .map(
      ([turn, long, c]) =>
        `<g transform="rotate(${turn + (i % 2 ? 5 : -5)})">${mintLeaf(long, MINT_NEAR[(c + i) % 3])}</g>`
    )
    .join('');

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
 * A <div> of a scene, as HTML (mint.css places it absolutely). `cls`: its classes;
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
const screen = (inner, cls = 'mint-full') => `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;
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
/**
 * A still picture for an SVG, W x H px from its corner and out of focus by `n`
 * px. It's an image of its own, so the browser blurs it once: with a filter on
 * part of the page, it does it again for every frame in which anything moves.
 * (`inner` can use nothing from outside itself, such as a gradient.)
 */
const outOfFocus = (W, H, n, inner) =>
  `<image width="${fx(W)}" height="${fx(H)}" href="data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${fx(W)}" height="${fx(H)}"><filter id="f" filterUnits="userSpaceOnUse" x="-4%" y="-4%" width="108%" height="108%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="${fx(n)}"/></filter><g filter="url(#f)">${inner}</g></svg>`
  )}"/>`;
/** A closed shape through `pts` ([x, y] each), as an SVG polygon. */
const poly = (pts, style) =>
  `<polygon points="${pts.map(([x, y]) => `${fx(x)},${fx(y)}`).join(' ')}" style="${style}"/>`;
/** A circle as path commands, so many can share one <path>. */
function ring(x, y, q) {
  return `M${fx(x - q)} ${fx(y)}a${fx(q)} ${fx(q)} 0 1 1 ${fx(q * 2)} 0a${fx(q)} ${fx(q)} 0 1 1 ${fx(-q * 2)} 0`;
}
/** A point `d` away from (x, y) in direction `a` (degrees, 0 is up, clockwise). */
function go(x, y, a, d) {
  return [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];
}
/**
 * A picture that rocks about its foot (mint-vsway): `inner` is drawn about (0, 0),
 * the foot, which goes at (x, y); `box` is how far the drawing reaches from
 * there: [left, up, right, down] in px. `turn`: how many degrees it rocks.
 * `secs`: how long one swing takes; `delay`: how many seconds into it this one
 * is.
 */
function rocker(x, y, box, inner, { turn = 1.2, secs = 7, delay = 0 } = {}) {
  const [l, u, rt, d] = box;
  const w = l + rt;
  const h = u + d;
  return sprite('mint-vsway', x - l, y - u, w, h, `${fx(-l)} ${fx(-u)} ${fx(w)} ${fx(h)}`, inner, {
    'transform-origin': `${fx(l)}px ${fx(u)}px`,
    '--turn': deg(turn),
    '--d': `${fx(secs)}s`,
    '--delay': `${fx(-delay)}s`,
  });
}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="mint ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#fdfaf0, #eaf7f1 55%, #d9efe5)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'sprig', name: { en: 'Mint sprig', es: 'Rama de menta' }, draw: (s) => sprig(s) },
  {
    id: 'in-flower',
    name: { en: 'Mint in flower', es: 'Menta en flor' },
    draw: (s) => sprig(s, { bloom: true, seed: 8, drops: 3 }),
  },
  {
    id: 'dew',
    name: { en: 'Dewdrops', es: 'Gotas de rocío' },
    fills: true,
    wide: true,
    draw: (w, h) => dewyLeaf(w, h),
  },
  { id: 'wreath', name: { en: 'Mint wreath', es: 'Corona de menta' }, draw: (s) => wreath(s) },
  { id: 'ladybird', name: { en: 'Ladybug', es: 'Mariquita' }, draw: (s) => ladybird(s) },
  {
    id: 'falling-leaves',
    name: { en: 'Falling leaves', es: 'Hojas que caen' },
    fills: true,
    wide: true,
    draw: (w, h) => fallingLeaves(w, h),
  },
  { id: 'leaf', name: { en: 'Mint leaf', es: 'Hoja de menta' }, draw: (s) => leaf(s) },
  { id: 'butterfly', name: { en: 'Butterfly', es: 'Mariposa' }, draw: (s) => butterfly(s) },
  { id: 'flowers', name: { en: 'Mint flowers', es: 'Flores de menta' }, draw: (s) => flowers(s) },
  {
    id: 'leaning-sprig',
    name: { en: 'Sprig with a ladybug', es: 'Rama con mariquita' },
    draw: (s) => sprig(s, { lean: 14, seed: 12, drops: 3, ladybird: true }),
  },
];
