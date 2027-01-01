/*! Daylight, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A bright windy morning above the clouds: a raccoon and a skunk on a hilltop,
// flying kites, an opossum hanging from a string by its tail, more kites on
// strings from somewhere below, the sun turning its beams, and clouds going by.
// It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and daylight.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="daylight.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, kite } from './daylight.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = kite(200, 'carp'); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, kite, dragon, sun, cloud, clouds, hill,
// raccoon, skunk, opossum, girl, boy, dog.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(11), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="daylight daylight-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Daylight: a bright windy morning above the clouds: a raccoon and a skunk on
 * a hilltop, flying kites, an opossum hanging from a string by its tail, more
 * kites on strings from below, the sun, clouds going by.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const sun = wide ? [W * 0.84, H * 0.2] : [W * 0.83, H * 0.13];
  layout.daylight = { sun };
  let h =
    defs(cloudPaint() + grassPaint() + sunPaint()) +
    el('daylight-glow', {
      background: `radial-gradient(circle at ${fx(sun[0])}px ${fx(sun[1])}px, rgba(255, 246, 214, 0.95), rgba(255, 250, 234, 0.5) ${fx(M * 0.3)}px, rgba(255, 252, 244, 0) ${fx(M * 0.8)}px), linear-gradient(#8dbcff, #bcd7ff 30%, #e3eeff 58%, #fff6e8 72%)`,
    });
  h += sunAt(...sun, M * 0.24);
  // small clouds going by, far off: [x, y, length, how solid]
  const passing = wide
    ? [
        [0.16, 0.16, 0.34, 0.95],
        [0.5, 0.12, 0.24, 0.85],
        [0.69, 0.4, 0.28, 0.9],
        [0.33, 0.45, 0.2, 0.8],
      ]
    : [
        [0.22, 0.2, 0.44, 0.95],
        [0.7, 0.33, 0.36, 0.9],
        [0.12, 0.42, 0.36, 0.9],
      ];
  for (const [x, y, w, o] of passing) {
    const cw = M * w;
    h += sprite(
      'daylight-float',
      W * x - cw * 0.6,
      H * y - cw * 0.4,
      cw * 1.2,
      cw * 0.5,
      `${fx(-cw * 0.6)} ${fx(-cw * 0.4)} ${fx(cw * 1.2)} ${fx(cw * 0.5)}`,
      `<g style="opacity:${o}">${puffy(r, cw, cw * 0.32, 'url(#daylight-puff)')}</g>`,
      { '--dx': `${fx(-M * between(r, 0.12, 0.2))}px`, '--dy': '0px', ...timing(r, 24, 36) }
    );
  }
  // the clouds below: a bank standing still far off, and nearer ones in front of it
  // the hills standing out of them: [x, y of its foot, w, h], and the far one: [x, y, w]
  const hill = wide ? [0.6, 1.02, 0.95, 0.42] : [0.75, 0.79, 0.9, 0.37];
  // (clear of the clouds in front of it, which reach higher in a square window)
  const afar = wide ? [0.21, 0.67, 0.3] : [0.29, 0.775 - (0.193 * M) / H, 0.34];
  const sky = H * (wide ? 0.62 : 0.655); // where the clouds end and the sky begins
  h += strip(
    W,
    H,
    cloudRow(r, W, M, H * (wide ? 0.72 : 0.71), M * 0.2, 'url(#daylight-puff3)', 0.8) +
      `<g transform="translate(${fx(W * afar[0])} ${fx(H * afar[1])}) scale(${fx((M * afar[2]) / 100)})">${FAR_HILL}</g>` +
      `<path d="M0 ${fx(H * (wide ? 0.8 : 0.775))}H${W}V${H}H0Z" style="fill:#d9e5fd"/>` +
      cloudRow(r, W, M, H * (wide ? 0.8 : 0.775), M * 0.24, 'url(#daylight-puff2)', 0.9),
    sky - M * 0.2
  );
  // the near hill: the raccoon and the skunk stand a little either side of its top
  const [hx, hy, hw, hh] = [W * hill[0], H * hill[1], M * hill[2], M * hill[3]];
  /** A place on its ridge, `t` along it. */
  const ridge = (t) => [hx + (t - 0.5) * hw, hy - hh * domeAt(t) + M * 0.003];
  const size = M * (wide ? 0.13 : 0.134); // (theirs)
  const [left, right] = wide ? [ridge(0.385), ridge(0.545)] : [ridge(0.375), ridge(0.56)];
  // the kites' strings, down to the two reels or to somewhere below
  const { blue, sun: gold, red, teal, white } = KITES;
  const [first, second] = [reelOf(RACCOON, ...left, size), reelOf(SKUNK, ...right, size)];
  // (on a tablet the hill's higher up, so the kite over the skunk goes higher too, clear of its tail,
  // or where the sun would be in the way, over to the left, and further off)
  const above = H * 0.79 - M * 0.78;
  const over =
    above > H * 0.13 + M * 0.16
      ? [W * 0.9, Math.min(H * 0.385, above), 0.17, 0.66]
      : [W * 0.6, Math.max(M * 0.09, above), 0.13, 0.33]; // (its string goes off over the skunk there)
  // (in a window that's hardly wide, the two on the left are smaller, to keep apart, and so they are
  // in one that's hardly tall, where one flies over the other)
  const apart = wide ? Math.min(1, W / H / 1.45) : Math.max(0.6, Math.min(1, H / W / 1.9));
  // the kites: [x, y, size, tilt, sail, colours, where its string goes to: x, y]
  const kites = wide
    ? [
        [W * 0.12, H * 0.3, 0.25 * apart, -16, 'diamond', [blue, gold, red], ...first],
        [
          Math.min(W * 0.4, left[0] - size * (1.1 + apart)),
          H * 0.31,
          0.2 * apart,
          -13,
          'carp',
          [red, white, gold],
          ...second,
        ],
        [W * 0.93, H * 0.56, 0.19, -8, 'six', [teal, white, gold], W * 1.03, H * 0.9],
        [
          Math.max(W * 0.05, M * 0.11),
          H * 0.74,
          0.15,
          -12,
          'butterfly',
          [gold, red, blue],
          W * 0.12,
          H * 1.02,
        ],
        [W * 0.62, H * 0.17, 0.12, -10, 'delta', [blue, white, red], W * 0.86, H * 1.02],
        [W * 0.255, H * 0.53, 0.05, -10, 'diamond', [red, white, blue], W * 0.262, H * 0.64],
      ]
    : [
        [W * 0.17, H * 0.115, 0.25 * apart, -14, 'diamond', [blue, gold, red], ...first],
        [W * 0.14, H * 0.47, 0.2 * apart, -16, 'carp', [red, white, gold], ...second],
        [...over.slice(0, 3), -8, 'delta', [teal, gold, blue], W * 1.04, H * over[3]],
        [W * 0.12, H * 0.8, 0.15, -10, 'butterfly', [gold, red, blue], W * 0.2, H * 1.02],
        [W * 0.94, H * 0.87, 0.14, -8, 'six', [blue, white, gold], W * 1.04, H * 1.02],
      ];
  let lines = '';
  for (const [x, y, , , , , ...end] of kites) lines += stringTo([x, y], end);
  h += screen(
    `<g transform="translate(${fx(hx)} ${fx(hy)})">${hilltop(r, hw, hh, M * 0.032)}</g><path d="${lines}" style="fill:none;stroke:#4d68ad;stroke-opacity:.42;stroke-width:1"/>`
  );
  h += onHill(SKUNK, ...right, size, 3.3, 1.7) + onHill(RACCOON, ...left, size, 2.8, 0);
  // the opossum, a little way up the raccoon's string
  h += hanging(...upString(kites[0].slice(0, 2), first, size * (wide ? 0.72 : 1.12)), size * 0.92);
  for (const [i, [y, s]] of (wide
    ? [
        [1.02, 0.23],
        [1.1, 0.32],
      ]
    : [
        [0.885, 0.27],
        [0.995, 0.32],
      ]
  ).entries()) {
    h += band(
      W,
      H,
      'daylight-shape daylight-float',
      {
        '--dx': `${fx((i ? 1 : -1) * M * 0.05)}px`,
        '--dy': '0px',
        '--d': `${i ? 21 : 27}s`,
        '--delay': `${-i * 8}s`,
      },
      cloudRow(r, W, M, H * y, M * s, 'url(#daylight-puff)'),
      H * y - M * 0.34
    );
  }
  for (const [x, y, s, tilt, kind, cols] of kites) {
    h += flying(x, y, M * s, tilt, kind, cols, -1, 'daylight-kite', {
      '--dx': `${fx(M * between(r, -0.014, 0.004))}px`,
      '--dy': `${fx(M * between(r, -0.02, -0.012))}px`,
      '--d': `${fx(between(r, 2.6, 4))}s`,
      '--delay': `${fx(-r() * 6)}s`,
    });
  }
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. A flock of kites
 * goes up from below the clouds, a long dragon kite winds its way through them,
 * and the sun flares.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.daylight-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 3);
  const layer = document.createElement('div');
  layer.className = 'daylight-win';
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

/** Win: a flock of kites goes up from below the clouds, tails streaming, a long dragon kite winds its way through them, and the sun flares. */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const [sx, sy] = layout.daylight.sun;
  const S = M * 0.95;
  let h = el('daylight-flare daylight-dayflare', {
    left: `${fx(sx - S / 2)}px`,
    top: `${fx(sy - S / 2)}px`,
    width: `${fx(S)}px`,
    height: `${fx(S)}px`,
  });
  const { blue, sun, red, teal, white } = KITES;
  const looks = [
    [blue, sun, red],
    [red, white, sun],
    [teal, sun, blue],
    [sun, red, blue],
    [blue, white, sun],
  ];
  const kinds = shuffled(r, ['diamond', 'delta', 'six', 'carp', 'butterfly', 'carp']);
  kinds.forEach((kind, i) => {
    const size = M * between(r, 0.14, 0.23);
    const x = W * ((i * 0.618 + 0.16 + r() * 0.08) % 1); // (spread about: no two in a row side by side)
    h += flying(
      x,
      H + size * 0.8,
      size,
      between(r, -16, 6),
      kind,
      looks[i % looks.length],
      -1,
      'daylight-launch',
      {
        '--dx': `${fx(-M * between(r, 0.08, 0.3))}px`,
        '--up': `${fx(-H * between(r, 1.15, 1.4) - size)}px`,
        '--d': `${fx(between(r, 2.5, 3.1))}s`,
        '--t': `${fx(0.02 + i * 0.16)}s`,
      }
    );
  });
  const q = M * (wide ? 0.115 : 0.135);
  const n = wide ? 11 : 10;
  // (from the lower right to the upper left, on the wind)
  const [x0, y0, x1, y1] = wide
    ? [W * 1.08, H * 0.86, -W * 0.55, H * 0.1]
    : [W * 1.2, H * 0.92, -W * 0.35, -H * 0.12];
  h += el(
    'daylight-soar',
    {
      left: `${fx(x0)}px`,
      top: `${fx(y0)}px`,
      '--dx': `${fx(x1 - x0)}px`,
      '--dy': `${fx(y1 - y0)}px`,
      '--d': '3.4s',
      '--t': '0.1s',
    },
    dragonKite(q, n, Math.atan2(y1 - y0, x1 - x0), M * (wide ? 0.1 : 0.13))
  );
  return h;
}

// ---------------- one thing at a time ----------------

/**
 * A kite and its tail in a square of `size` px, pulling about in the wind.
 * shape: 'diamond', 'delta', 'six', 'carp' or 'butterfly'; colours: three of
 * them, for the sail; blows: the way its tail goes, 1 to the right or -1 to
 * the left.
 */
export function kite(size, shape = 'diamond', colours = [KITES.blue, KITES.sun, KITES.red], blows = 1) {
  const S = size * 0.47;
  return box(
    size,
    size,
    flying(size * (0.5 - 0.09 * blows), size * 0.24, S, -8 * blows, shape, colours, blows, 'daylight-kite', {
      '--dx': `${fx(S * 0.05 * blows)}px`,
      '--dy': `${fx(-S * 0.07)}px`,
      '--d': '3.4s',
      '--delay': '0s',
    })
  );
}

/** A dragon kite winding on the spot, filling a box of `w` x `h` px. */
export function dragon(w, h) {
  const q = Math.min(h * 0.25, w * 0.14);
  const n = Math.ceil(w / (q * 0.72)) - 2; // (as many discs as reach the other side)
  return box(
    w,
    h,
    `<div style="left:${fx(q * 2.15)}px;top:${fx(h * 0.53)}px">${dragonKite(q, n, Math.PI, h * 0.1)}</div>`,
    'daylight-cut'
  );
}

/** The sun, `size` px across, its beams turning. */
export const sun = (size) => box(size, size, sunAt(size / 2, size / 2, size / 2) + defs(sunPaint()));

/** A small cloud in a square of `size` px, drifting from side to side. Another `seed` gives another cloud. */
export const cloud = (size, seed = 4) =>
  box(
    size,
    size,
    defs(cloudPaint()) +
      sprite(
        'daylight-drift',
        0,
        0,
        size,
        size,
        `${fx(-size * 0.5)} ${fx(-size * 0.62)} ${fx(size)} ${fx(size)}`,
        puffy(seeded(seed), size * 0.84, size * 0.36, 'url(#daylight-puff)')
      )
  );

/** Clouds from above, filling the lower part of a box of `w` x `h` px: banks of them sliding past each other. */
export function clouds(w, h, seed = 11) {
  const r = seeded(seed);
  const M = Math.min(h * 1.8, w); // (what the clouds' sizes are parts of)
  // as many banks as it takes, the far ones close together
  const rows = [];
  for (let y = h * 0.62; y < h + M * 0.16; y += M * (0.07 + rows.length * 0.022)) rows.push(y);
  let out = defs(cloudPaint());
  rows.forEach((y, i) => {
    const near = i / (rows.length - 1); // 0 is the furthest, 1 the nearest
    const row = cloudRow(
      r,
      w,
      M,
      y,
      M * (0.17 + near * 0.1),
      near < 0.3 ? 'url(#daylight-puff3)' : near < 0.6 ? 'url(#daylight-puff2)' : 'url(#daylight-puff)',
      0.8 + near * 0.2
    );
    out +=
      near < 0.6
        ? screen(row)
        : sprite('daylight-float', 0, 0, w, h, `0 0 ${fx(w)} ${fx(h)}`, row, {
            '--dx': `${fx((i % 2 ? 1 : -1) * M * 0.05)}px`,
            '--dy': '0px',
            '--d': `${21 + (i % 3) * 3}s`,
            '--delay': `${-i * 8}s`,
          });
  });
  return box(w, h, out, 'daylight-cut');
}

/** The hilltop in a box of `w` x `h` px, the raccoon and the skunk on it, their kites somewhere out of the picture. */
export function hill(w, h) {
  const r = seeded(7);
  const M = Math.min(w, h * 1.9);
  const [hw, hh] = [M * 0.98, M * 0.32];
  const [x, y] = [w / 2, Math.min(h * 1.02, h / 2 + M * 0.42)];
  const size = M * 0.186;
  /** A place on the hill, `t` along it. */
  const at = (t) => [x + (t - 0.5) * hw, y - hh * domeAt(t) + size * 0.02];
  const [left, right] = [at(0.42), at(0.61)];
  const [first, second] = [reelOf(RACCOON, ...left, size), reelOf(SKUNK, ...right, size)];
  const kite = [-w * 0.05, -h * 0.16];
  // the clouds round its foot, and more in front of them down to the bottom
  let near = '';
  for (let cy = y + M * 0.02; cy < h + M * 0.14; cy += M * 0.1)
    near += cloudRow(r, w, M, cy, M * 0.19, 'url(#daylight-puff)');
  return box(
    w,
    h,
    defs(cloudPaint() + grassPaint()) +
      screen(
        cloudRow(r, w, M, y - M * 0.05, M * 0.17, 'url(#daylight-puff3)') +
          `<g transform="translate(${fx(x)} ${fx(y)})">${hilltop(r, hw, hh, M * 0.04)}</g>` +
          string(stringTo(kite, first) + stringTo([w * 0.16, -h * 0.43], second), 1)
      ) +
      onHill(SKUNK, ...right, size, 3.3, 1.7) +
      onHill(RACCOON, ...left, size, 2.8, 0) +
      hanging(...upString(kite, first, size * (w > h ? 0.92 : 1.12)), size * 0.92) +
      screen(near),
    'daylight-cut'
  );
}

/** The raccoon from the hilltop, `size` px tall, with the string of its kite. */
export const raccoon = (size) => flyer(size, RACCOON, size * 0.9, 0.46);
/** The skunk, `size` px tall. */
export const skunk = (size) => flyer(size, SKUNK, size * 0.88, 0.43);

/** The opossum swinging by its tail from a string across a box of `w` x `h` px. */
export function opossum(w, h) {
  const size = Math.min(w * 1.7, h * 0.94, 900);
  const [x, y] = [w / 2, h * 0.5 - size * 0.38];
  const thick = Math.max(1.2, size * 0.008);
  // (one half of the string goes behind its tail and the other in front, so that it's through the loop)
  const behind = `M0 ${fx(y - w * 0.09)}Q${fx(w / 4)} ${fx(y - w * 0.04)} ${fx(x)} ${fx(y)}`;
  const inFront = `M${fx(x)} ${fx(y)}Q${fx(w * 0.75)} ${fx(y + w * 0.04)} ${fx(w)} ${fx(y + w * 0.07)}`;
  return box(
    w,
    h,
    screen(string(behind, thick)) + hanging(x, y, size) + screen(string(inFront, thick)),
    'daylight-cut'
  );
}

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

/** A cloud's paint, for lin(): white on top (`top`), and a little blue underneath (`foot`). */
const cloudTones = (top, foot) => [
  [
    [0.18, top],
    [0.95, foot],
  ],
  [0.62, 0, 0.38, 1],
];

// What the clouds are painted with: near ones, ones in the middle, and ones far off.
const cloudPaint = () =>
  lin('daylight-puff', ...cloudTones('#ffffff', '#c3d6fb')) +
  lin('daylight-puff2', ...cloudTones('#f8fbff', '#b9cffa')) +
  lin('daylight-puff3', ...cloudTones('#e9f1ff', '#b3cbf8'));

/**
 * A fair-weather cloud, w long and about h high, sitting on (0, 0): puffs, the
 * lower ones in front, biggest near the middle, each white on top and blue
 * underneath. fill: what they're painted with (see cloudPaint).
 */
function puffy(r, w, h, fill) {
  const n = Math.max(7, Math.round((w / h) * 4.6));
  const puffs = [];
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const hump = Math.sin(Math.PI * t) ** 0.75;
    const R = h * (0.17 + 0.27 * hump) * between(r, 0.75, 1.25);
    puffs.push([(t - 0.5) * w * 0.9, -h * hump * between(r, 0.1, 0.66), R]);
  }
  puffs.sort((a, b) => a[1] - b[1]);
  return `<g style="fill:${fill}">${puffs.map(([x, y, R]) => `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(R)}"/>`).join('')}</g>`;
}

/** A bank of clouds right across `W` px, standing about `y` px down, each about `s` high (M: the scene's shorter side; long: how long they are, 1 as usual). */
function cloudRow(r, W, M, y, s, fill, long = 1) {
  const n = Math.max(3, Math.round(W / (M * 0.55)));
  let row = '';
  for (let i = 0; i <= n; i++)
    row += `<g transform="translate(${fx((W * (i + between(r, -0.2, 0.2))) / n)} ${fx(y + M * between(r, -0.03, 0.03))})">${puffy(r, M * between(r, 0.7, 0.95) * long, s, fill)}</g>`;
  return row;
}

const SPAR = 'stroke:#fff;stroke-width:2.200;stroke-opacity:.7;stroke-linecap:round';

const SHADE = 'fill:#0b1c4a;fill-opacity:.12';

// The stitching just inside a sail's edge.
const HEM = 'stroke:#fff;stroke-opacity:.75;stroke-width:1.300;stroke-dasharray:4 3.500';

/** Eight rays of a star about (0, 0), from `q` out to `R`, as path data. */
function starRays(q, R) {
  let d = '';
  for (let i = 0; i < 8; i++)
    d += `M${go(0, 0, i * 45 - 15, q)
      .map(fx)
      .join(' ')}L${go(0, 0, i * 45, R)
      .map(fx)
      .join(' ')}L${go(0, 0, i * 45 + 15, q)
      .map(fx)
      .join(' ')}Z`;
  return d;
}

// The kites' sails, about (0, 0) in a 200-unit drawing. Each: [how far below
// the middle its tail is tied on, what draws it in three colours].
const SAILS = {
  diamond: [
    92,
    (a, b, c) =>
      `<path d="M0-84L60-14L0 92L-60-14Z" style="fill:${a}"/><path d="M0-84V-14H60ZM0-14V92L-60-14Z" style="fill:${b}"/>` +
      `<path d="M0-52L33-14L0 45L-33-14Z" style="fill:#fff"/><path d="M0-44L26-14L0 32L-26-14Z" style="fill:${c}"/>` +
      `<path d="M0-84L60-14L0 92Z" style="${SHADE}"/><path d="M0-75L53-13.500L0 81L-53-13.500Z" style="${HEM}"/><path d="M0-84V92M-60-14H60" style="${SPAR}"/>`,
  ],
  delta: [
    68,
    (a, b, c) => {
      // each wing in strips from the nose out to its tip
      const [nose, tip, back] = [
        [0, -58],
        [104, 44],
        [0, 26],
      ];
      /** The point `t` of the way from p to the wing's tip, on one side (s: 1 right, -1 left). */
      const at = (p, t, s) => `${fx(s * (p[0] + (tip[0] - p[0]) * t))} ${fx(p[1] + (tip[1] - p[1]) * t)}`;
      let strips = '';
      [a, b, c, b, a].forEach((colour, i) => {
        const [t0, t1] = [i / 5, (i + 1) / 5];
        strips += `<path d="${[1, -1].map((s) => `M${at(nose, t0, s)}L${at(nose, t1, s)}L${at(back, t1, s)}L${at(back, t0, s)}Z`).join('')}" style="fill:${colour}"/>`;
      });
      return (
        `<path d="M-30 32L0 70L30 32L0 24Z" style="fill:${c}"/><path d="M-15 36L0 57L15 36L0 31Z" style="fill:${b}"/>${strips}` +
        `<path d="M0-58L104 44L0 26ZM0 26L30 32L0 70Z" style="${SHADE}"/><path d="M0-50L88 37L0 21L-88 37Z" style="${HEM}"/><path d="M0-58V68M0-58L-104 44M0-58L104 44" style="${SPAR}"/>`
      );
    },
  ],
  six: [
    80,
    (a, b, c) =>
      `<path d="M0-80L56-40V40L0 80L-56 40V-40Z" style="fill:${a}"/><path d="M-56-40L0-80L56-40L42-37L0-67L-42-37ZM-56 40L0 80L56 40L42 37L0 67L-42 37Z" style="fill:${c}"/>` +
      `<path d="${starRays(21, 46)}" style="fill:${b}"/><circle r="23" style="fill:${b}"/><circle r="15" style="fill:${c}"/>` +
      `<path d="M0-80L56-40V40L0 80Z" style="${SHADE}"/><path d="M0-72L49.500-37V37L0 72L-49.500 37V-37Z" style="${HEM}"/><path d="M0-80V80M-56-40H56M-56 40H56" style="${SPAR}"/>`,
  ],
  // a carp, seen from above
  carp: [
    80,
    (a, b, c) => {
      let scales = '';
      for (let row = 0; row < 8; row++) {
        const y = -40 + row * 11.5;
        const wide = 27 - row * 2.7; // (the body narrows towards the tail)
        const n = row % 2 ? 3 : 4;
        const q = wide / n;
        for (let i = 0; i < n; i++)
          scales += `M${fx(-wide + i * q * 2)} ${fx(y)}a${fx(q)} ${fx(q * 0.95)} 0 0 0 ${fx(q * 2)} 0`;
      }
      return (
        `<path d="M-25-46C-46-50-66-34-70-12C-54-20-40-20-27-14ZM25-46C46-50 66-34 70-12C54-20 40-20 27-14ZM-17 12C-30 12-40 22-42 36C-32 30-22 30-13 32ZM17 12C30 12 40 22 42 36C32 30 22 30 13 32Z" style="fill:${c}"/>` +
        `<path d="M-8 46C-14 62-36 72-42 94C-26 86-10 84 0 74C10 84 26 86 42 94C36 72 14 62 8 46Z" style="fill:${c}"/><path d="M-4 56C-8 66-20 74-27 83M4 56C8 66 20 74 27 83M-31-37C-44-38-54-32-60-24M31-37C44-38 54-32 60-24" style="stroke:#fff;stroke-opacity:.6;stroke-width:2;stroke-linecap:round"/>` +
        `<path d="M0-88C21-86 33-64 32-38C31-8 16 24 9 50H-9C-16 24-31-8-32-38C-33-64-21-86 0-88Z" style="fill:${a}"/><path d="${scales}" style="stroke:${b};stroke-width:3.200;stroke-linecap:round"/>` +
        `<path d="M0-88C19-86 30-69 32-48C16-39-16-39-32-48C-30-69-19-86 0-88Z" style="fill:${b}"/><path d="M-24-66m-8.500 0a8.500 8.500 0 1 0 17 0a8.500 8.500 0 1 0-17 0M24-66m-8.500 0a8.500 8.500 0 1 0 17 0a8.500 8.500 0 1 0-17 0" style="fill:#fff"/><path d="M-24-67m-4.500 0a4.500 4.500 0 1 0 9 0a4.500 4.500 0 1 0-9 0M24-67m-4.500 0a4.500 4.500 0 1 0 9 0a4.500 4.500 0 1 0-9 0" style="fill:#1c2333"/>` +
        `<path d="M0-88C21-86 33-64 32-38C31-8 16 24 9 50H0Z" style="${SHADE}"/><path d="M-6-79Q0-74 6-79" style="stroke:#0b1c4a;stroke-opacity:.4;stroke-width:2.400;stroke-linecap:round"/>`
      );
    },
  ],
  butterfly: [
    46,
    (a, b, c) => {
      const top = 'M0-14C-16-62-62-88-92-70C-112-56-94-8-4 6Z';
      const low = 'M-3 2C-46 0-78 22-68 52C-56 82-16 62 0 24Z';
      /** Both wings of a shape drawn for the left one. */
      const both = (d, style) =>
        `<g style="${style}"><path d="${d}"/><path d="${d}" transform="scale(-1 1)"/></g>`;
      return (
        both(top, `fill:${a}`) +
        both(low, `fill:${c}`) +
        both('M-14-22C-28-52-58-70-80-60C-92-52-76-20-14-8Z', `fill:${b}`) +
        both('M-14 13C-38 12-58 26-54 45C-46 62-20 48-8 26Z', `fill:${b}`) +
        both(
          'M-66-50a8 8 0 1 0 16 0a8 8 0 1 0-16 0M-46-29a5.500 5.500 0 1 0 11 0a5.500 5.500 0 1 0-11 0M-44 36a6 6 0 1 0 12 0a6 6 0 1 0-12 0',
          'fill:#fff'
        ) +
        `<path d="${top}${low}" transform="scale(-1 1)" style="${SHADE}"/>` +
        both('M0-14L-92-68M-2 10L-66 54', SPAR) +
        '<path d="M0-22C6-22 7-14 6-4C5 14 4 34 0 46C-4 34-5 14-6-4C-7-14-6-22 0-22Z" style="fill:#33405f"/><path d="M-2-20C-4-36-12-46-22-50M2-20C4-36 12-46 22-50" style="stroke:#33405f;stroke-width:2.400;stroke-linecap:round"/>'
      );
    },
  ],
};

// A bow of ribbon, tied at (0, 0): its two loops.
const BOW =
  'M0 0C-4-9-12-12-16-9C-18-3-18 3-16 9C-12 12-4 9 0 0C4-9 12-12 16-9C18-3 18 3 16 9C12 12 4 9 0 0Z';

/**
 * A kite's ribbon tail, tied on at (0, 0) and blowing down to one side (lean: 1
 * right, -1 left), with bows along it.
 */
function kiteTail([a, b, c], lean) {
  const L = lean;
  let bows = '';
  // (each is on the ribbon, and across it: [x, y, how it's turned])
  for (const [i, [x, y, turn]] of [
    [0, 40, 15],
    [24, 92, -44],
    [51, 130, 4],
    [36, 178, 8],
    [71, 218, -58],
  ].entries()) {
    const q = 1.02 - i * 0.08;
    bows += `<g transform="translate(${x * L} ${y}) rotate(${turn * L}) scale(${fx(q)})"><path d="${BOW}" style="fill:${i % 2 ? c : b}"/><path d="M-3-3.500h6v7h-6Z" style="fill:#0b1c4a;fill-opacity:.24"/></g>`;
  }
  const way = `M0 0C${18 * L} 26 ${-20 * L} 48 ${10 * L} 78S${66 * L} 118 ${42 * L} 160S${70 * L} 214 ${104 * L} 236`;
  return `<path d="${way}" style="stroke:${a};stroke-width:4;stroke-linecap:round"/><path d="${way}" style="stroke:#fff;stroke-opacity:.45;stroke-width:1.200;stroke-linecap:round"/>${bows}`;
}

/**
 * A kite flying at (x, y), S across: it pulls about on its string while its
 * tail swings. tilt: how far it leans (degrees); kind: which of SAILS; cols:
 * its three colours; lean: the side its tail blows to (1 right, -1 left); `cls`
 * and `vars`: how the whole of it moves.
 */
function flying(x, y, S, tilt, kind, cols, lean, cls, vars) {
  const k = S / 200;
  const [foot, sail] = SAILS[kind];
  // the tail's own box: from where it's tied, 140 to the side it blows and 30 to the other
  const left = lean > 0 ? -30 : -140;
  return el(
    cls,
    {
      left: `${fx(x - S * 0.6)}px`,
      top: `${fx(y - S * 0.6)}px`,
      width: `${fx(S * 1.2)}px`,
      height: `${fx(S * 1.2)}px`,
      '--tilt': deg(tilt),
      ...vars,
    },
    sprite(
      'daylight-tail',
      S * 0.6 + left * k,
      S * 0.6 + foot * k,
      170 * k,
      245 * k,
      `${left} 0 170 245`,
      kiteTail(cols, lean),
      {
        'transform-origin': `${fx(-left * k)}px 0`,
        '--d': vars['--d'],
      }
    ) + `<svg viewBox="-120 -120 240 240">${sail(...cols)}</svg>`
  );
}

/** The hill's height at `t` of the way along it (0 to 1), 1 at its top. */
const domeAt = (t) =>
  Math.sin(Math.PI * Math.min(1, Math.max(0, t))) ** 0.8 *
  (1 + 0.035 * Math.sin(t * 19) + 0.02 * Math.sin(t * 43));

/**
 * A grassy hilltop, `w` px wide, its top `h` px above its foot, which lies on
 * (0, 0): lit from the right, with tufts, flowers and a few stones. s: how big
 * those are (px).
 */
function hilltop(r, w, h, s) {
  /** A place on the hill: `t` along it, and `down` of the way from its top edge to its foot. */
  const spot = (t, down) => [(t - 0.5) * w, -h * domeAt(t) * (1 - down)];
  const edge = Array.from({ length: 41 }, (_, i) => spot(i / 40, 0));
  const shape = `${lumps(edge)}V${fx(h * 0.5)}H${fx(-w / 2)}Z`;
  let [dark, light, stems, flowers, hearts, stones] = ['', '', '', '', '', ''];
  /** A tuft of grass at (x, y), q px high, as path data. */
  const tuft = (x, y, q) => {
    let d = '';
    for (const k of [-0.7, -0.25, 0.2, 0.65])
      d += `M${fx(x + q * k * 0.4)} ${fx(y)}Q${fx(x + q * k * 0.45)} ${fx(y - q * 0.6)} ${fx(x + q * (k - 0.25))} ${fx(y - q * between(r, 0.8, 1.15))}`;
    return d;
  };
  for (let i = 0; i < Math.round((w / s) * 2.6); i++) {
    const [x, y] = spot(between(r, 0.02, 0.98), i % 4 ? between(r, 0.05, 0.8) : 0);
    if (i % 2) dark += tuft(x, y + s * 0.12, s * between(r, 0.35, 0.6));
    else light += tuft(x, y + s * 0.12, s * between(r, 0.35, 0.6));
  }
  for (let i = 0; i < Math.round((w / s) * 0.8); i++) {
    const [x, y] = spot(between(r, 0.05, 0.95), between(r, 0.08, 0.6));
    const q = s * between(r, 0.09, 0.14);
    stems += `M${fx(x)} ${fx(y)}V${fx(y + s * 0.28)}`;
    for (let p = 0; p < 5; p++) flowers += oval(...go(x, y, p * 72, q), q * 0.62, q * 0.62);
    hearts += oval(x, y, q * 0.55, q * 0.55);
  }
  for (const [t, down, q] of [
    [0.2, 0.42, 0.9],
    [0.235, 0.5, 0.55],
    [0.83, 0.34, 0.75],
  ]) {
    const [x, y] = spot(t, down);
    const Q = s * q;
    stones += `<path d="M${fx(x - Q)} ${fx(y)}Q${fx(x - Q)} ${fx(y - Q * 0.8)} ${fx(x - Q * 0.2)} ${fx(y - Q * 0.95)}Q${fx(x + Q * 0.8)} ${fx(y - Q)} ${fx(x + Q)} ${fx(y)}Z" style="fill:#a9b6c9"/><path d="M${fx(x - Q * 0.2)} ${fx(y - Q * 0.95)}Q${fx(x + Q * 0.8)} ${fx(y - Q)} ${fx(x + Q)} ${fx(y)}Q${fx(x + Q * 0.35)} ${fx(y - Q * 0.55)} ${fx(x - Q * 0.2)} ${fx(y - Q * 0.95)}Z" style="fill:#dbe3ee"/>`;
  }
  return (
    `<path d="${shape}" style="fill:url(#daylight-grass)"/>` +
    // (the side away from the sun)
    `<path d="${shape}" style="fill:url(#daylight-grassy)"/>` +
    `<path d="${dark}" style="stroke:#5da04a;stroke-width:${fx(s * 0.07)};stroke-linecap:round"/><path d="${light}" style="stroke:#d3ee9c;stroke-width:${fx(s * 0.07)};stroke-linecap:round"/>` +
    `<path d="${stems}" style="stroke:#5da04a;stroke-width:${fx(s * 0.05)}"/><path d="${flowers}" style="fill:#fff"/><path d="${hearts}" style="fill:#ffc53d"/>${stones}`
  );
}

/** The reel a kite's string is wound on, its middle at (x, y), turned by `turn` degrees. c: its colour, ends: its ends'. */
function reel(x, y, turn, c, ends) {
  return `<g transform="translate(${x} ${y}) rotate(${turn})"><path d="M-5.500-4h11v8h-11Z" style="fill:${c}"/><path d="M-7-5h14M-7 5h14" style="stroke:${ends};stroke-width:2.400;stroke-linecap:round"/></g>`;
}

// Who's flying the kites, each standing on (0, 0), about 100 tall, leaning back as it looks up to
// the left at its kite. body: all of it but its tail; tail: that, which grows from `root`;
// reel: where its string leaves the reel.
const RACCOON = {
  root: [12, -14],
  reel: [-31.4, -53.9],
  body:
    // its far arm and its feet
    '<g transform="rotate(5)"><path d="M-6-50C-14-48-24-51-32-55" style="stroke:#77738a;stroke-width:7;stroke-linecap:round"/><path d="M-17 0Q-18-8-9-8.500L-2-8Q.500-3-1.500 0ZM3 0Q2-8 10-8.500L17-7Q20-3 18.500 0Z" style="fill:#35323f"/>' +
    // its body, pale in front and in the shade behind
    '<path d="M-16-43.500C-19.600-35.700-20.900-27.100-19.500-18C-18-8-12-4-2-4L0-20L-2-44Z" style="fill:#cdc9d6"/><path d="M-10-53C-12.400-50-14.400-46.800-16-43.500L-8-44C-12.500-29-13-13-8.700-4.800C-6.800-4.300-4.500-4-2-4C11-4 20.500-8 21.500-22C22.500-39 16-54 7-60C1-64-7-60-10-53Z" style="fill:#9a96a5"/><path d="M7-60C16-54 22.500-39 21.500-22C20.500-8 11-4-2-4C9-11 15-25 14-41C13.500-49 11-55.500 7-60Z" style="fill:#77738a;fill-opacity:.55"/>' +
    reel(-36, -51, -14, '#ffb020', '#b8720a') +
    '<path d="M-1-46C-9-39-20-42-30-48" style="stroke:#9a96a5;stroke-width:8;stroke-linecap:round"/><path d="M-28.500-47L-34-50" style="stroke:#35323f;stroke-width:7.500;stroke-linecap:round"/></g>' +
    // its head: ears, fur, a pale face, the mask, an eye, its nose and its mouth
    '<g transform="translate(2 -73) rotate(20)"><path d="M-13-13C-16-20.500-14-26-10-26C-5-25.500-1.500-21-1-16Z" style="fill:#77738a"/><path d="M-1-17C0-24.500 5-28.500 9.500-27.500C15.500-26 17-17.500 14.500-9.500Z" style="fill:#9a96a5"/><path d="M3.500-17.500C4.500-21.500 7-24.200 9.500-23.700C12.800-22.700 13.600-17.500 12.500-12.800Z" style="fill:#35323f"/>' +
    '<path d="M15.500-2C16.500-13.500 8-20-2-19.500C-10-19-15.500-13.500-18-7L-27-1.500C-29.500.500-28.500 5-25 6L-15 8.500C-8 15.500 6 16 12.800 10.300C17 6.800 15.200 3 15.500-2Z" style="fill:#9a96a5"/><path d="M-18-7C-14-14-5-16 1.500-11C6.500-7 10 1 8.500 9C4 14.500-7 13.500-15 8.500L-25 6C-28.500 5-29.500.500-27-1.500Z" style="fill:#f4f2f7"/>' +
    '<path d="M-20.500-2.500C-15.500-9.500-7.500-10-2.500-6C2-2.200 4.600 4 4 9.500C-3 11-9.500 8.500-13.500 5.200C-17 2.600-19.500.800-20.500-2.500Z" style="fill:#35323f"/><circle cx="-8.600" cy="-1.200" r="3" style="fill:#fff"/><circle cx="-9.400" cy="-1.800" r="1.800" style="fill:#1d1b26"/><circle cx="-28" cy="-.200" r="3.200" style="fill:#1d1b26"/><path d="M-24 6.200Q-20 6.600-17 4.800" style="stroke:#77738a;stroke-width:1.400;stroke-linecap:round"/></g>',
  // (with rings)
  tail: '<path d="M12-14C27-6 45-13 44-31C43.500-42 36-46 39-58" style="stroke:#9a96a5;stroke-width:16;stroke-linecap:round"/><path d="M12-14C27-6 45-13 44-31C43.500-42 36-46 39-58" style="stroke:#35323f;stroke-width:16;stroke-linecap:butt;stroke-dasharray:0 12 6.500 6.500 6.500 6.500 6.500 6.500 6.500 99"/><path d="M38.300-54.500L39-58" style="stroke:#35323f;stroke-width:16.600;stroke-linecap:round"/>',
};

const SKUNK = {
  root: [12, -14],
  reel: [-31.8, -46.3],
  body:
    '<g transform="rotate(4)"><path d="M-5-46C-13-42-22-43-30-47" style="stroke:#4a4760;stroke-width:6.500;stroke-linecap:round"/><path d="M-16 0Q-17-7-9-7.500L-2-7Q0-3-1.500 0ZM2 0Q1-7 9-7.500L15-6.500Q18-3 16.500 0Z" style="fill:#4a4760"/>' +
    // its body, white all down its back
    '<path d="M-9-50C-17-40-20-28-18-16C-16.500-7-11-3.500-2-3.500C10-3.500 18.500-7.500 19.500-20C20.500-36 14.500-50 6-56C0-60-6-57-9-50Z" style="fill:#2f2d3c"/><path d="M6.200-56.500C15-50.300 21-36 20-20C19.400-12 16-7.500 10-5.300C14-18 14-34 8-46C6-50 4-54 2-58C3.300-57.900 4.900-57.400 6.200-56.500Z" style="fill:#fff"/>' +
    reel(-35, -44, -12, '#f2605a', '#a93632') +
    '<path d="M-2-41C-10-35-20-37-29-42" style="stroke:#2f2d3c;stroke-width:7.500;stroke-linecap:round"/><path d="M-29-42L-32-43.500" style="stroke:#4a4760;stroke-width:7;stroke-linecap:round"/></g>' +
    // its head: white over the top of it, an ear, an eye, a pink nose and cheek, and its mouth
    '<g transform="translate(1 -67) rotate(22)"><path d="M14.500 0C15.500-12 7.500-18-2-17.500C-10-17-14.500-11-17.500-5.500L-26 0C-28.500 2-27.500 6-24 6.500L-13 8.500C-6 14 6 14 11.500 9C15 6 14.300 3.500 14.500 0Z" style="fill:#2f2d3c"/><path d="M-20-4.600C-15.500-14-9.500-18.700-1.500-18.200C8.200-18.600 16.300-12 15 1C10.500-7 4-10.500-3-10.500C-9-10.500-14.500-8.500-20-4.600Z" style="fill:#fff"/>' +
    '<circle cx="5.500" cy="-14.500" r="5.200" style="fill:#2f2d3c"/><circle cx="5.200" cy="-14.200" r="2.700" style="fill:#f58ea2"/><circle cx="-10" cy="-1.800" r="3" style="fill:#fff"/><circle cx="-10.800" cy="-2.400" r="1.800" style="fill:#1d1b26"/><circle cx="-26.500" cy="1.400" r="3" style="fill:#f58ea2"/><ellipse cx="-4" cy="5" rx="3.200" ry="2.300" style="fill:#f58ea2;fill-opacity:.65"/><path d="M-22.500 6.600Q-18 7.600-15 5.400" style="stroke:#4a4760;stroke-width:1.400;stroke-linecap:round"/></g>',
  // (straight up behind it, and over at the top)
  tail: '<path d="M4-5C22 0 39-7 46-24C52-39 48-56 46.500-68C45.500-78 50-86 58-90C50-100 30-101 21.500-89C13-77 19-61 21-48C22.500-37 18-28 5-27Z" style="fill:#2f2d3c"/><path d="M8-11C24-7 35-16 39-29C43-43 39.500-57 38.500-69C38-78 41.500-86 48-91C40-95 31-93 27-84.500C22.500-74.500 27-61 28.500-49C30-35 25-22 8-20Z" style="fill:#fff"/>',
};

/**
 * One of the two on the hill (RACCOON or SKUNK), standing at (x, y), `size` px for 100 of its
 * units: it rocks on its feet, while its tail sways behind it.
 */
const onHill = ({ body, tail, root }, x, y, size, secs, delay) => {
  const view = 'viewBox="-60 -110 120 116"';
  return el(
    'daylight-flyer',
    {
      left: `${fx(x - size * 0.6)}px`,
      top: `${fx(y - size * 1.1)}px`,
      width: `${fx(size * 1.2)}px`,
      height: `${fx(size * 1.16)}px`,
      '--d': `${secs}s`,
      '--delay': `${-delay}s`,
    },
    `<svg class="daylight-brush" ${view} style="transform-origin:${fx((root[0] + 60) / 1.2)}% ${fx((root[1] + 110) / 1.16)}%">${tail}</svg><svg ${view}>${body}</svg>`
  );
};

/** Where one of them has its string, standing at (x, y), `size` px for 100 of its units. */
const reelOf = ({ reel: [rx, ry] }, x, y, size) => [x + (size * rx) / 100, y + (size * ry) / 100];

// An opossum hanging head down by its tail, which is wound round a string at (0, 0): 34 across, 64 long.
const OPOSSUM =
  '<path d="M0 3C-4 1-4-5 0-5C4-5 5 0 1 3C-1.500 6 2 12 0 18" style="stroke:#f0a9a6;stroke-width:3;stroke-linecap:round"/>' +
  // its body and its feet, and its arms held out
  '<path d="M-6 20L-8 16.500M7 20L9.500 16.500" style="stroke:#f0a9a6;stroke-width:3;stroke-linecap:round"/><path d="M-8 24C-9 17-4 14 1 14C7 14 11 18 10.500 26C10 36 7 42 1 42C-6 42-7.500 34-8 24Z" style="fill:#c9c6d1"/><path d="M-8 24C-9 17-4 14 1 14C-2 22-3 33-1 42C-6 41-7.500 34-8 24Z" style="fill:#e6e4ec"/><path d="M-6 30L-13 36M8 30L15 35" style="stroke:#8e8a98;stroke-width:3.600;stroke-linecap:round"/><circle cx="-14" cy="37" r="2.200" style="fill:#f0a9a6"/><circle cx="16" cy="36" r="2.200" style="fill:#f0a9a6"/>' +
  // its face
  '<g transform="translate(1 48)"><path d="M-10-2C-10-9-5-12 0-12C5-12 10-9 10-2C9 3 4 6 1 13Q0 15-1 13C-4 6-9 3-10-2Z" style="fill:#fff"/><circle cx="-9" cy="-8" r="4" style="fill:#3f3b4c"/><circle cx="9" cy="-8" r="4" style="fill:#3f3b4c"/><circle cx="-4" cy="-2" r="1.900" style="fill:#1d1b26"/><circle cx="4" cy="-2" r="1.900" style="fill:#1d1b26"/><circle cx="-5.200" cy="2.400" r="1.800" style="fill:#f58ea2;fill-opacity:.6"/><circle cx="5.200" cy="2.400" r="1.800" style="fill:#f58ea2;fill-opacity:.6"/><circle cy="12.500" r="2.400" style="fill:#f58ea2"/></g>';

/** The opossum hanging from a string at (x, y), `size` px for 100 of its units, swinging. */
const hanging = (x, y, size) =>
  sprite(
    'daylight-hang',
    x - size * 0.24,
    y - size * 0.08,
    size * 0.48,
    size * 0.74,
    '-24 -8 48 74',
    OPOSSUM
  );

/** The middle of the curve that a string hangs in, from a kite at (x, y) down to (tx, ty). */
const sag = ([x, y], [tx, ty]) => [x * 0.42 + tx * 0.58, y + (ty - y) * 0.68];

/** That curve, as path data. */
const stringTo = (kite, end) =>
  `M${kite.map(fx).join(' ')}Q${sag(kite, end).map(fx).join(' ')} ${end.map(fx).join(' ')}`;

/** A place on it, `away` px or so from its lower end. */
const upString = (kite, end, away) => {
  const middle = sag(kite, end);
  const t = 1 - away / (2 * Math.hypot(end[0] - middle[0], end[1] - middle[1]));
  return [0, 1].map((i) => (1 - t) ** 2 * kite[i] + 2 * t * (1 - t) * middle[i] + t * t * end[i]);
};

// A hill far off, 124 wide, its foot 40 below (0, 0): two round trees and a cottage on it, pale with the distance.
const FAR_HILL =
  '<path d="M-62 40C-46 0-26-14-8-17C10-20 40-12 62 40Z" style="fill:#b2dfba"/><path d="M-62 40C-46 0-26-14-8-17C-22-6-30 14-30 40Z" style="fill:#7dbfa6;fill-opacity:.4"/>' +
  '<path d="M1-19.500H15V-11H1Z" style="fill:#f7f9ff"/><path d="M-2-19L4-26H13L18-19Z" style="fill:#e79a92"/><path d="M4-17h3v3.500h-3ZM9.500-17h3v3.500h-3Z" style="fill:#8fb0e6"/>' +
  '<path d="M-14-16V-24M-23-12V-18" style="stroke:#9a8f94;stroke-width:1.600"/><path d="M-20.500-27a6.500 6.500 0 1 1 13 0a6.500 6.500 0 1 1-13 0M-28-20.500a5 5 0 1 1 10 0a5 5 0 1 1-10 0" style="fill:#79bfa0"/><path d="M-13.500-31a3 3 0 1 1 6 0a3 3 0 1 1-6 0M-22.500-23.500a2.200 2.200 0 1 1 4.400 0a2.200 2.200 0 1 1-4.400 0" style="fill:#a5dab6"/>';

const KITES = {
  blue: '#3d6df2',
  sun: '#ffb020',
  red: '#f2605a',
  teal: '#22b8a6',
  white: '#ffffff',
  navy: '#27459f',
};

// What the hill is painted with: its grass, and the shade on the side away from the sun.
const grassPaint = () =>
  lin('daylight-grass', [
    [0, '#cdeb8c'],
    [0.22, '#aadb76'],
    [0.75, '#6cb45f'],
  ]) +
  lin(
    'daylight-grassy',
    [
      [0, '#2f8a5a', 0.42],
      [0.62, '#2f8a5a', 0],
    ],
    [0, 0.3, 1, 0]
  );

// What the sun and its beams are painted with.
const sunPaint = () =>
  rad('daylight-sun', [
    [0, '#fffbe8'],
    [0.6, '#fff0b8'],
    [1, '#ffdf80'],
  ]) +
  rad('daylight-beam', [
    [0.26, '#fff3c4', 0.95],
    [0.62, '#fff3c4', 0.4],
    [1, '#fff3c4', 0],
  ]);

/** The sun at (x, y), its beams reaching `S` px and turning slowly. (Its page needs sunPaint.) */
function sunAt(x, y, S) {
  let beams = '';
  for (let i = 0; i < 12; i++) {
    const [a, w] = [i * 30, i % 2 ? 4.5 : 7];
    beams += `M${go(0, 0, a - w, 26)
      .map(fx)
      .join(' ')}L${go(0, 0, a - w, 100)
      .map(fx)
      .join(' ')}L${go(0, 0, a + w, 100)
      .map(fx)
      .join(' ')}L${go(0, 0, a + w, 26)
      .map(fx)
      .join(' ')}Z`;
  }
  return (
    sprite(
      'daylight-spin',
      x - S,
      y - S,
      S * 2,
      S * 2,
      '-100 -100 200 200',
      `<path d="${beams}" style="fill:url(#daylight-beam)"/>`,
      { '--d': '110s' }
    ) +
    sprite(
      'daylight-shape',
      x - S / 2,
      y - S / 2,
      S,
      S,
      '-50 -50 100 100',
      '<circle r="49" style="fill:#fff6d6;fill-opacity:.5"/><circle r="38" style="fill:#fff3c4;fill-opacity:.75"/><circle r="29" style="fill:url(#daylight-sun)"/>'
    )
  );
}

// Its head, looking left, about (0, 0), some 150 across with its whiskers and its mane.
const DRAGON_HEAD =
  // the mane, the horns, a beard
  '<path d="M4-36C20-54 36-54 48-60C46-48 42-40 34-34C48-38 58-36 70-38C62-28 54-22 44-20C56-16 64-10 72-4C60-2 50-2 40-4C48 6 52 14 54 26C42 22 34 16 28 8C28 20 24 30 18 38C12 28 6 20 4 10Z" style="fill:#22b8a6"/><path d="M8-30C20-42 30-42 40-48C36-38 32-32 26-28C38-28 46-28 56-28C48-20 40-16 32-14C42-10 48-6 54-2C44 0 36-2 28-6C34 4 38 10 40 18C30 14 24 8 20 0L8 6Z" style="fill:#ffb020"/>' +
  '<path d="M-2-36C-6-52 2-64 16-72C14-64 14-60 16-56C20-60 26-62 32-62C24-54 14-46 10-34Z" style="fill:#fff0c2"/><path d="M-2-36C-6-52 2-64 16-72C8-60 4-50 4-35Z" style="fill:#f0c566"/><path d="M-26 34C-30 44-38 50-46 52C-40 44-40 40-40 32Z" style="fill:#ffb020"/>' +
  // the lower jaw and the tongue, then the snout and brow
  '<path d="M-52 24C-50 36-32 42-14 38C2 34 14 26 16 10L-10 12Z" style="fill:#c9413f"/><path d="M-50 15C-40 26-22 28-8 20L-4 8L-46 6Z" style="fill:#7a1f2b"/><path d="M-46 20C-38 28-24 28-14 22C-20 17-30 14-40 15Z" style="fill:#ff9f8a"/>' +
  '<path d="M-66-4C-67-16-56-24-44-20C-40-32-26-42-6-42C18-42 30-26 28-6C26 10 12 18-4 17C-12 16-16 11-24 11C-36 11-46 17-56 13C-62 10-66 4-66-4Z" style="fill:#f2605a"/><path d="M-66-4C-67-16-56-24-44-20C-40-32-26-42-6-42C4-42 12-39 18-34C4-34-14-34-24-24C-32-16-44-14-52-14C-60-14-64-10-66-4Z" style="fill:#ff8f80"/>' +
  '<path d="M-52 12.500L-49 21L-44 13ZM-38 12L-34.500 19.500L-31 11.300Z" style="fill:#fff"/><path d="M-57-9C-54-13-49-12-49-8C-51-6-55-6-57-9Z" style="fill:#7a1f2b"/><path d="M3 1C5-2 1-6-3-4C-8-1-6 7 1 7C9 7 12-3 7-9" style="fill:none;stroke:#ffd98a;stroke-width:3;stroke-linecap:round"/>' +
  // the eye, its brow and the whiskers
  '<circle cx="-16" cy="-19" r="10" style="fill:#fff"/><circle cx="-18.500" cy="-18" r="5.600" style="fill:#1c2333"/><circle cx="-20.500" cy="-20.500" r="1.900" style="fill:#fff"/><path d="M-32-28C-26-36-12-38-2-28C-10-31-22-32-32-28Z" style="fill:#ffb020"/>' +
  '<path d="M-58-15C-72-22-80-14-76-6C-73 0-66-3-69-8M-50-18C-58-32-74-34-82-28" style="fill:none;stroke:#ffd25e;stroke-width:3;stroke-linecap:round"/>';

/**
 * One of the painted discs a dragon kite is made of, about (0, 0), 48 across, on its cane with a
 * feather at each end; `turn`: how the cane lies (degrees).
 */
const dragonDisc = ([a, b, c], turn) =>
  `<g transform="rotate(${turn})"><path d="M-36 0H36" style="stroke:#b98645;stroke-width:2.400;stroke-linecap:round"/><path d="M-33 0C-37-6-44-8-51-7L-48-3L-53 0L-48 3L-51 7C-44 8-37 6-33 0ZM33 0C37-6 44-8 51-7L48-3L53 0L48 3L51 7C44 8 37 6 33 0Z" style="fill:${c === '#ffffff' ? b : c}"/></g>` +
  `<circle r="24" style="fill:${a}"/><circle r="17.500" style="fill:${b}"/><path d="${starRays(8, 16)}" style="fill:${a}"/><circle r="7" style="fill:${c}"/>` +
  `<path d="M17-17A24 24 0 1 1-17 17A30 30 0 0 0 17-17Z" style="fill:#0b1c4a;fill-opacity:.12"/><circle r="23" style="fill:none;stroke:#fff;stroke-opacity:.65;stroke-width:1.200;stroke-dasharray:3.400 3"/>`;

/**
 * A long dragon kite, its head at (0, 0) and the rest behind it, going the way
 * `a` (radians, 0 is right): `n` discs `q` px across, and ribbons at the end.
 * Every piece swings from side to side (`swing` px) a little later than the
 * one in front of it, so it winds like a snake.
 */
function dragonKite(q, n, a, swing) {
  const { blue, sun, red, teal, white } = KITES;
  const turn = fx((a * 180) / Math.PI + 90);
  const gap = q * 0.72; // from one disc to the next
  const beat = 0.75; // how long it takes to swing from one side to the other (s)
  const looks = [
    [red, white, sun],
    [sun, red, white],
    [teal, white, sun],
    [blue, sun, white],
  ];
  const k = q / 48;
  /**
   * A piece (`inner`) `i` discs back from the head, swinging; [l, u, w, h]: its drawing's box
   * (left, top, width, height).
   */
  const swinging = (i, [l, u, w, h], inner) =>
    sprite(
      'daylight-swing',
      -i * gap * Math.cos(a) + l * k,
      -i * gap * Math.sin(a) + u * k,
      w * k,
      h * k,
      `${l} ${u} ${w} ${h}`,
      inner,
      {
        '--wx': `${fx(-Math.sin(a) * swing)}px`,
        '--wy': `${fx(Math.cos(a) * swing)}px`,
        '--d': `${beat}s`,
        '--delay': `${fx(-4 + i * 0.085)}s`,
      }
    );
  let body = '';
  // (from the tail to the head, so each lies on the one behind it)
  body += swinging(
    n + 0.9,
    [-70, -70, 140, 140],
    `<g transform="rotate(${turn})"><path d="M-8-30C-20 0 0 14-14 44M0-30C-6 4 12 20 2 58M8-30C20-4 8 18 22 42" style="fill:none;stroke-linecap:round;stroke-width:5;stroke:${sun}"/><path d="M0-30C-6 4 12 20 2 58" style="fill:none;stroke-linecap:round;stroke-width:5;stroke:${red}"/></g>`
  );
  for (let i = n; i > 0; i--) body += swinging(i, [-56, -56, 112, 112], dragonDisc(looks[i % 4], turn));
  const back = Math.cos(a) < 0; // (its head is drawn looking left)
  body += swinging(
    -0.35,
    [-100, -92, 190, 170],
    `<g transform="rotate(${fx((a * 180) / Math.PI + (back ? 180 : 0))}) scale(${back ? 1.15 : -1.15} 1.15)">${DRAGON_HEAD}</g>`
  );
  return body;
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
 * A <div> of a scene, as HTML (daylight.css places it absolutely). `cls`: its classes;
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
/** An SVG as big as the scene, drawn in its pixels. */
const screen = (inner, cls = 'daylight-full') =>
  `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;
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
function go(x, y, a, d) {
  return [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];
}

/** A kite's string (path data), `w` px thick. */
const string = (d, w) =>
  `<path d="${d}" style="stroke:#4d68ad;stroke-opacity:.42;stroke-width:${fx(w)};stroke-linecap:butt"/>`;
/**
 * The raccoon or the skunk (`who`) by itself in a square of `size` px, `tall` px for 100 of its
 * units, its feet `across` of the way over: its string goes up to the left and fades away.
 */
function flyer(size, who, tall, across) {
  const feet = [size * across, size * 0.955];
  const line = stringTo([0, size * 0.02], reelOf(who, ...feet, tall));
  return box(
    size,
    size,
    defs(
      lin(
        'daylight-away',
        [
          [0.15, '#4d68ad', 0],
          [0.8, '#4d68ad', 0.6],
        ],
        [0, 0, 1, 1]
      )
    ) +
      screen(
        `<path d="${line}" style="stroke:url(#daylight-away);stroke-width:${fx(Math.max(1.2, size * 0.007))}"/>`
      ) +
      onHill(who, ...feet, tall, 3, 0)
  );
}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="daylight ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- extras ----------------
// (These aren't in the scene, and nothing above needs them. To do without them, delete this part, the
// one at the end of daylight.css, and their lines in the list of items below.)

/** The girl who flew a kite on the hilltop, `size` px tall. */
export const girl = (size) => box(size, size, child(KITE_GIRL, size * 0.53, size * 0.95, size * 0.9, 2.8));
/** The boy, `size` px tall. */
export const boy = (size) => box(size, size, child(KITE_BOY, size * 0.53, size * 0.96, size * 0.86, 3.3));
/** Their dog, `size` px tall, wagging its tail. */
export function dog(size) {
  const [x, y, k] = [size * 0.45, size * 0.86, size * 0.0155];
  return box(
    size,
    size,
    sprite('daylight-wag', x + 8 * k, y - 26 * k, 26 * k, 34 * k, '-2 -22 26 34', DOG_TAIL, {
      'transform-origin': `${fx(3 * k)}px ${fx(23 * k)}px`,
    }) + sprite('daylight-shape', x - 22 * k, y - 46 * k, 44 * k, 50 * k, '-22 -46 44 50', KITE_DOG)
  );
}

// How they're drawn.

// A girl from behind, standing on (0, 0), 100 tall: one hand up with her kite's string on its reel, the other waving.
const KITE_GIRL =
  '<path d="M-5-2L-4.500-28M6-2L5-28" style="stroke:#eab58c;stroke-width:5.600;stroke-linecap:round"/><path d="M-9 0Q-9-6-5-6.500L-1.500-6Q-1-2-2 0ZM2.500 0Q2-6 5-6.500L9-6Q10-2 9.500 0Z" style="fill:#fff"/>' +
  '<path d="M8.500-62L20-71L25-85" style="stroke:#eab58c;stroke-width:5;stroke-linecap:round;stroke-linejoin:round"/><path d="M25-86L23-91.500M25.500-86L26.500-92.500M26.500-85.500L30-90" style="stroke:#eab58c;stroke-width:2;stroke-linecap:round"/><circle cx="25.500" cy="-86" r="3.200" style="fill:#eab58c"/>' +
  // her dress, with spots and a sash
  '<path d="M-9.500-66Q0-70 9.500-66Q11-56 8.500-48Q12-34 17-25Q8-19-1-21Q-13-17-25-23Q-14-34-8.500-48Q-11-56-9.500-66Z" style="fill:#f2605a"/><path d="M8.500-48Q12-34 17-25Q12-21.500 7-20.800Q7-34 2-48Z" style="fill:#c9413f;fill-opacity:.55"/><path d="M-17.800-27.500a1.800 1.800 0 1 0 3.600 0a1.800 1.800 0 1 0-3.600 0M-8.800-34a1.800 1.800 0 1 0 3.600 0a1.800 1.800 0 1 0-3.600 0M-7.800-25a1.800 1.800 0 1 0 3.600 0a1.800 1.800 0 1 0-3.600 0M1.200-30a1.800 1.800 0 1 0 3.600 0a1.800 1.800 0 1 0-3.600 0M9.200-27a1.800 1.800 0 1 0 3.600 0a1.800 1.800 0 1 0-3.600 0M-3.800-41a1.800 1.800 0 1 0 3.600 0a1.800 1.800 0 1 0-3.600 0M-5.800-57a1.800 1.800 0 1 0 3.600 0a1.800 1.800 0 1 0-3.600 0M2.200-60a1.800 1.800 0 1 0 3.600 0a1.800 1.800 0 1 0-3.600 0" style="fill:#fff"/>' +
  '<path d="M-9.300-49.500Q0-46.500 9.300-49.500" style="stroke:#fff;stroke-width:3"/><path d="M-1-48C-10-55-20-50-28-54C-24-47-27-43-31-39C-21-39-10-42-1-46.500Z" style="fill:#fff"/><circle cx="0" cy="-47.500" r="2.400" style="fill:#fff"/>' +
  // the hand with the reel
  '<path d="M-8.500-62L-20-68L-28-82" style="stroke:#eab58c;stroke-width:5;stroke-linecap:round;stroke-linejoin:round"/><path d="M-34.500-90h11v8h-11Z" style="fill:#ffb020"/><path d="M-36-91h14M-36-81h14" style="stroke:#b8720a;stroke-width:2.400;stroke-linecap:round"/><circle cx="-28.500" cy="-83" r="3.300" style="fill:#eab58c"/>' +
  // her head, and her hair in two bunches
  '<path d="M-3-72H3V-64H-3Z" style="fill:#dda479"/><path d="M-9-84C-16-87-21-83-24-74C-20-75-17-73-15-70C-13-74-10-77-7-78ZM9-84C16-84 18-77 14-67C11-69 8-69 5-67C6-72 6-75 5-78Z" style="fill:#8a4f2a"/><path d="M0-93.500C8-93.500 12-87.500 11.400-80C11-73 6-69.500 0-69.500C-6-69.500-11-73-11.400-80C-12-87.500-8-93.500 0-93.500Z" style="fill:#8a4f2a"/>' +
  '<path d="M0-93V-70" style="stroke:#6f3d1e;stroke-width:1.300;stroke-linecap:round"/><path d="M-7.500-88C-5.500-90.500-4-91-2.500-91.200M4-91C7-89.500 8.500-87 8.800-84" style="stroke:#b9763f;stroke-width:1.800;stroke-linecap:round"/><path d="M-12.500-85a3 3 0 1 0 6 0a3 3 0 1 0-6 0M6.500-85a3 3 0 1 0 6 0a3 3 0 1 0-6 0" style="fill:#ffb020"/>';

// A boy from behind, standing on (0, 0), 104 tall: pointing up at his kite, its reel in his other hand.
const KITE_BOY =
  '<path d="M-6-2L-6.500-32M7-2L7-32" style="stroke:#8d5636;stroke-width:6.400;stroke-linecap:round"/><path d="M-6-9.500V-5M7-9.500V-5" style="stroke:#fff;stroke-width:6.800"/><path d="M-11 0Q-11-6-6-6.500L-2-6Q-1.500-2-2.500 0ZM3 0Q2.500-6 7-6.500L11-6Q12-2 11.500 0Z" style="fill:#3d6df2"/>' +
  '<path d="M-13-50H13L14.500-28H1.500L0-38L-1.500-28H-14.500Z" style="fill:#4a5a86"/><path d="M4-50H13L14.500-28H8Z" style="fill:#33416a"/>' +
  '<path d="M11-73L19-60L14-50" style="stroke:#8d5636;stroke-width:5.600;stroke-linecap:round;stroke-linejoin:round"/><path d="M9.500-53h11v8h-11Z" style="fill:#f2605a"/><path d="M8-54h14M8-44h14" style="stroke:#a93632;stroke-width:2.400;stroke-linecap:round"/><circle cx="14" cy="-50" r="3.600" style="fill:#8d5636"/>' +
  '<path d="M-10.500-73L-21-83L-29-97" style="stroke:#8d5636;stroke-width:5.600;stroke-linecap:round;stroke-linejoin:round"/><path d="M-29-97L-33.500-104" style="stroke:#8d5636;stroke-width:2.800;stroke-linecap:round"/><circle cx="-29" cy="-97" r="3.500" style="fill:#8d5636"/>' +
  '<path d="M-10-79Q0-83 10-79L17-68L11-62.500L12.800-48Q0-45-12.800-48L-11-63L-17.500-74Z" style="fill:#fff"/><path d="M-13.400-75.500L10.600-77.500L14.500-72L-12.500-69.500ZM-11.300-62H11.200L11.900-56.500H-11.900ZM-12.300-52.500H12.400L12.800-48Q0-45-12.800-48Z" style="fill:#22b8a6"/><path d="M4-81Q8-80.500 10-79L17-68L11-62.500L12.800-48Q9-47 5-46.600Z" style="fill:#0b1c4a;fill-opacity:.12"/>' +
  '<path d="M-3.500-86H3.500V-78H-3.500Z" style="fill:#7a4729"/><path d="M-11-92m-2.700 0a2.700 2.700 0 1 0 5.400 0a2.700 2.700 0 1 0-5.400 0M11-92m-2.700 0a2.700 2.700 0 1 0 5.400 0a2.700 2.700 0 1 0-5.400 0" style="fill:#8d5636"/><path d="M0-83C-7-83-12-87-11.700-94C-15-97-15-102-11-103C-10-108-3-109 0-106C5-109 11-106 11-102C15-100 14.500-96 11.700-93.500C12-87 7-83 0-83Z" style="fill:#2b2a38"/><path d="M-7-103C-4-105-1-104.500 1-103M5-103C8-102 9-99 9-96" style="stroke:#565570;stroke-width:1.800;stroke-linecap:round"/>';

// Their dog, sitting with its back to us on (0, 0), 46 tall, looking up. (Its tail wags, so it's apart.)
const KITE_DOG =
  '<path d="M-15 0C-17-12-11-26 0-26C11-26 17-12 15 0Q0 3-15 0Z" style="fill:#fff"/><path d="M-13-10C-12-20-6-26 0-26C5-26 9-23 11-19C4-20 1-10-6-8C-9-7-12-8-13-10Z" style="fill:#c98a4b"/><path d="M4-1C9-2 14-4 15.600-7Q16-3 15 0Q8 2 2 1.700Z" style="fill:#dfe7f5"/>' +
  '<path d="M0-22C-8-22-11.500-28-11-34C-10.500-40-6-43.500 0-43.500C6-43.500 10.500-40 11-34C11.500-28 8-22 0-22Z" style="fill:#fff"/><path d="M-1.500-22.200C-9-22.500-11.500-28-11-34C-10.500-40-6-43.500 0-43.500C-3-37-3-29-1.500-22.200Z" style="fill:#c98a4b"/>' +
  '<path d="M-9-40C-15-43-19-38-19-30C-19-26-16-25-14-28C-12-31-10-34-9-40ZM9-40C15-43 19-38 19-30C19-26 16-25 14-28C12-31 10-34 9-40Z" style="fill:#8f5a2b"/><path d="M-9.500-23.500Q0-18.500 9.500-23.500" style="stroke:#3d6df2;stroke-width:3.400;stroke-linecap:round"/>';
const DOG_TAIL =
  '<path d="M0 0C6-1 13-6 14-15C15-20 21-19 20-13C19-4 11 4 0 5Z" style="fill:#fff"/><path d="M14.200-15.500C15-20 21-19 20-13C19.600-11 18.500-9 17-7.500Q14-10 14.200-15.500Z" style="fill:#c98a4b"/>';

/** One of the children (`picture`, drawn standing on (0, 0) in 100 units a `size`), at (x, y), swaying and rocking on their feet. */
const child = (picture, x, y, size, secs) =>
  sprite('daylight-kid', x - size * 0.5, y - size * 1.12, size, size * 1.16, '-50 -112 100 116', picture, {
    '--d': `${secs}s`,
  });

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#93c0ff, #cfe2ff 70%, #eef4ff)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'sun', name: { en: 'Sun', es: 'Sol' }, draw: (s) => sun(s) },
  {
    id: 'blue-diamond-kite',
    name: { en: 'Blue diamond kite', es: 'Cometa rombo azul' },
    draw: (s) => kite(s),
  },
  {
    id: 'dragon-kite',
    name: { en: 'Dragon kite', es: 'Cometa dragón' },
    fills: true,
    wide: true,
    draw: (w, h) => dragon(w, h),
  },
  {
    id: 'raccoon',
    name: { en: 'Raccoon flying a kite', es: 'Mapache volando una cometa' },
    draw: (s) => raccoon(s),
  },
  {
    id: 'skunk',
    name: { en: 'Skunk flying a kite', es: 'Mofeta volando una cometa' },
    draw: (s) => skunk(s),
  },
  {
    id: 'hilltop',
    name: { en: 'Hilltop', es: 'Cima de la colina' },
    fills: true,
    wide: true,
    draw: (w, h) => hill(w, h),
  },
  {
    id: 'carp-kite',
    name: { en: 'Carp kite', es: 'Cometa carpa' },
    draw: (s) => kite(s, 'carp', [KITES.red, KITES.white, KITES.sun], -1),
  },
  { id: 'cloud', name: { en: 'Cloud', es: 'Nube' }, draw: (s) => cloud(s) },
  {
    id: 'opossum',
    name: { en: 'Opossum on a string', es: 'Zarigüeya en una cuerda' },
    fills: true,
    wide: true,
    draw: (w, h) => opossum(w, h),
  },
  {
    id: 'teal-delta-kite',
    name: { en: 'Teal delta kite', es: 'Cometa delta turquesa' },
    draw: (s) => kite(s, 'delta', [KITES.teal, KITES.sun, KITES.blue]),
  },
  {
    id: 'butterfly-kite',
    name: { en: 'Butterfly kite', es: 'Cometa mariposa' },
    draw: (s) => kite(s, 'butterfly', [KITES.sun, KITES.red, KITES.blue], -1),
  },
  {
    id: 'red-hexagon-kite',
    name: { en: 'Red hexagon kite', es: 'Cometa hexagonal roja' },
    draw: (s) => kite(s, 'six', [KITES.red, KITES.white, KITES.sun], -1),
  },
  {
    id: 'gold-diamond-kite',
    name: { en: 'Gold diamond kite', es: 'Cometa rombo dorada' },
    draw: (s) => kite(s, 'diamond', [KITES.sun, KITES.red, KITES.blue], -1),
  },
  {
    id: 'clouds',
    name: { en: 'Sea of clouds', es: 'Mar de nubes' },
    fills: true,
    wide: true,
    draw: (w, h) => clouds(w, h),
  },
  {
    id: 'navy-delta-kite',
    name: { en: 'Navy delta kite', es: 'Cometa delta azul marino' },
    draw: (s) => kite(s, 'delta', [KITES.navy, KITES.blue, KITES.sun], -1),
  },
  {
    id: 'blue-hexagon-kite',
    name: { en: 'Blue hexagon kite', es: 'Cometa hexagonal azul' },
    draw: (s) => kite(s, 'six', [KITES.blue, KITES.white, KITES.sun]),
  },
  {
    id: 'green-carp-kite',
    name: { en: 'Green carp kite', es: 'Cometa carpa verde' },
    draw: (s) => kite(s, 'carp', [KITES.teal, KITES.sun, KITES.blue]),
  },
  // (the extras: they aren't in the scene)
  { id: 'dog', name: { en: 'Dog', es: 'Perro' }, draw: (s) => dog(s) },
  { id: 'girl', name: { en: 'Girl flying a kite', es: 'Niña volando una cometa' }, draw: (s) => girl(s) },
  { id: 'boy', name: { en: 'Boy flying a kite', es: 'Niño volando una cometa' }, draw: (s) => boy(s) },
];
