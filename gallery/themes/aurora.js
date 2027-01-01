/*! Aurora, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// Curtains of the northern lights over snowy mountains and the lake that
// mirrors them, two huskies sitting by an igloo to watch. It's all SVG, moved
// by CSS.
//
// To use it in a project of your own, copy this file and aurora.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="aurora.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, huskyAt } from './aurora.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = huskyAt(200); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, huskyAt, igloo, northernLights, lakeView,
// pine, mountain, pineWood, stars.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(30), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="aurora aurora-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Aurora: curtains of the northern lights over snowy mountains and the lake that
 * mirrors them, two huskies by an igloo watching.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const hz = H * (wide ? 0.68 : 0.655); // the lake's far shore
  const near = H * (wide ? 0.83 : 0.82); // where the snow on our side begins
  /** A height in pixels as a share of the window's, in %. */
  const pct = (y) => fx((y / H) * 100);
  let h =
    AURORA_PAINT +
    el('aurora-glow', {
      background: `radial-gradient(ellipse 75% 24% at 50% ${pct(hz)}%, rgba(92, 239, 187, 0.3), transparent), linear-gradient(#1a2940, #223a54 ${pct(hz * 0.5)}%, #2f5a70 ${pct(hz)}%, #28495f ${pct(hz)}%, #1d3549 ${pct(near)}%)`,
    });
  let stars = '';
  for (let i = 0; i < 110; i++) {
    const y = r() ** 1.2 * hz * 0.92;
    stars += `<circle cx="${fx(r() * W)}" cy="${fx(y)}" r="${fx(between(r, 0.5, 1.5))}" style="fill:#ecf7f6;fill-opacity:${fx(between(r, 0.25, 0.8) * (1 - (y / hz) * 0.5))}"/>`;
  }
  h += strip(W, H, stars, 0, hz);
  for (let i = 0; i < 8; i++)
    h += el('aurora-shape aurora-twinkle', {
      left: `${fx(r() * 100)}%`,
      top: `${fx(r() * pct(hz) * 0.7)}%`,
      width: '0.7cqmin',
      height: '0.7cqmin',
      'border-radius': '50%',
      background: '#ecf7f6',
      ...timing(r, 3, 6),
    });
  h += auroraCurtains(
    r,
    'aur',
    wide
      ? [
          [hz * 0.36, H * 0.36, VIOLET, '#8f7bff', 0.62],
          [hz * 0.52, H * 0.46, GREEN, VIOLET, 0.92],
          [hz * 0.7, H * 0.42, '#4fd8d0', GREEN, 0.6],
        ]
      : [
          [hz * 0.28, H * 0.27, VIOLET, '#8f7bff', 0.6],
          [hz * 0.5, H * 0.36, GREEN, VIOLET, 0.92],
          [hz * 0.72, H * 0.32, '#4fd8d0', GREEN, 0.62],
        ]
  );
  h += '<div class="aurora-full aurora-heavens"></div>'; // (the win's lights go here: behind the mountains)
  // the mountains, a far range and a near one: [x (of W), height, half its width (of M)]
  const far = wide
    ? [
        [0.03, 0.2, 0.2],
        [0.4, 0.2, 0.22],
        [0.96, 0.24, 0.24],
        [0.16, 0.3, 0.27],
        [0.6, 0.27, 0.26],
        [0.8, 0.36, 0.31],
      ]
    : [
        [0.04, 0.3, 0.28],
        [0.58, 0.26, 0.27],
        [0.3, 0.42, 0.36],
        [0.86, 0.46, 0.4],
      ];
  const low = wide
    ? [
        [-0.01, 0.12, 0.2],
        [0.28, 0.13, 0.21],
        [0.5, 0.11, 0.2],
        [0.7, 0.12, 0.2],
        [0.91, 0.14, 0.22],
      ]
    : [
        [-0.03, 0.15, 0.25],
        [0.47, 0.15, 0.25],
        [0.7, 0.13, 0.22],
        [1.02, 0.16, 0.26],
      ];
  /** Those peaks, in pixels. */
  const px = (list) => list.map(([x, t, w]) => [W * x, M * t, M * w]);
  // pines along the far shore, too far off to tell apart
  let wood = `M0 ${fx(hz + 1)}`;
  for (let x = 0; x < W + 8; x += M * 0.014) {
    const t = M * between(r, 0.012, 0.03) * (0.7 + 0.5 * Math.sin(x / (M * 0.13)) ** 2);
    wood += `L${fx(x)} ${fx(hz - t * 0.3)}L${fx(x + M * 0.007)} ${fx(hz - t)}`;
  }
  const land1 =
    snowPeaks(r, px(far), hz, ['#5d7f95', '#3b5a72', '#b4dbde', '#7ba6ba']) +
    snowPeaks(r, px(low), hz, ['#47677d', '#2d4b61', '#8fbcc7', '#5f8aa0']) +
    `<path d="${wood}L${fx(W + 8)} ${fx(hz + 1)}Z" style="fill:#1b3344"/>`;
  h += stays(strip(W, H, land1, hz - M * (wide ? 0.38 : 0.48), hz + 1));
  // the lake: the mountains upside down in it, darker, and light on its ripples
  h += strip(
    W,
    H,
    `<g transform="translate(0 ${fx(hz * 1.6)}) scale(1 -.6)" style="opacity:.36">${land1}</g>` +
      `<rect y="${fx(hz)}" width="${fx(W)}" height="1.4" style="fill:#a8ded9;fill-opacity:.5"/>`,
    hz,
    near + M * 0.06
  );
  for (const n of [0, 1]) {
    let d = '';
    for (let i = 0; i < Math.round((W / M) * 15); i++) {
      const t = r();
      const long = M * (0.02 + 0.09 * t) * between(r, 0.6, 1.3);
      d += `M${fx(r() * W - long / 2)} ${fx(hz + 5 + (near - hz) * t)}h${fx(long)}`;
    }
    h += el(
      'aurora-shimmer',
      { inset: '0', '--delay': `${n * -1.7}s` },
      strip(
        W,
        H,
        `<path d="${d}" style="stroke:${n ? '#8df5d0' : '#cdb6ff'};stroke-opacity:.6;stroke-width:1.5;stroke-linecap:round"/>`,
        hz,
        near + M * 0.05
      )
    );
  }
  h += '<div class="aurora-full aurora-lake"></div>'; // (and the light they throw on the lake here)
  // the snow on our side, with pines, the igloo and the huskies on it
  /**
   * The top edge of a bank of snow, as points right across the screen: about height `y`, its waves
   * `amp` (of M) high; ph: where in a wave it starts.
   */
  const bank = (y, amp, ph) =>
    Array.from({ length: 8 }, (_, i) => [(W * i) / 7, y + M * amp * Math.sin(i * 1.5 + ph)]);
  let front = '';
  /** Pines standing on the snow: [x (of W), y (of H), height (of M)] each. */
  const pines = (list) => {
    for (const [x, y, s] of list) front += put(snowyPine(M * s), W * x, H * y, 1);
  };
  front += land(bank(near, 0.018, 0.4), W, H, '#628b9f');
  if (wide)
    pines([
      [0.115, 0.85, 0.2],
      [0.975, 0.845, 0.2],
      [0.17, 0.865, 0.15],
      [0.045, 0.88, 0.32],
    ]);
  else
    pines([
      [0.2, 0.835, 0.21],
      [0.965, 0.84, 0.25],
      [0.07, 0.86, 0.37],
    ]);
  const [ix, iy, ik] = wide ? [W * 0.76, H * 0.885, M * 0.0027] : [W * 0.72, H * 0.885, M * 0.0036];
  front += put(IGLOO, ix, iy, ik);
  front += `<ellipse cx="${fx(ix - 16 * ik)}" cy="${fx(iy + 9 * ik)}" rx="${fx(34 * ik)}" ry="${fx(8 * ik)}" style="fill:url(#aurora-doorlight)"/>`;
  // (on a wide screen they're as far from the igloo and from each other as they are big)
  const dogs = wide
    ? [
        [(ix - M * 0.295) / W, 0.905, 0.0021, '#3c536a', '#e2685f'],
        [(ix - M * 0.198) / W, 0.915, 0.0018, '#6b7f90', '#f0b84c'],
      ]
    : [
        [0.36, 0.905, 0.0026, '#3c536a', '#e2685f'],
        [0.47, 0.915, 0.0022, '#6b7f90', '#f0b84c'],
      ];
  for (const [x, y, k, coat, scarf] of dogs) front += put(husky(coat, scarf), W * x, H * y, M * k);
  front += land(bank(H * 0.955, 0.014, 2.2), W, H, '#456d84');
  h += stays(strip(W, H, front, H * (wide ? 0.85 : 0.835) - M * 0.4));
  // the huskies' tails, wagging
  for (const [i, [x, y, k]] of dogs.entries())
    h += sprite(
      'aurora-wag',
      W * x + M * k * 4,
      H * y - M * k * 19,
      M * k * 22,
      M * k * 22,
      '-4 -17 22 22',
      HUSKY_TAIL,
      { '--d': `${i ? 0.52 : 0.44}s`, '--delay': `${-i * 0.3}s` }
    );
  layout.aurora = { hz, near };
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. Bright new
 * curtains of light rise behind the mountains, rays flare out overhead, the
 * lake shines, and the huskies wag as fast as they can.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.aurora-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 5);
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
  // The win's pieces come in lots, as some go behind things in the scene. These
  // are the places of the first ones; what's left goes on top of it all.
  const places = ['.aurora-heavens', '.aurora-lake'];
  const layers = drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight).map((lot, i) => {
    // (one lot, in a layer of its own at its place)
    const layer = document.createElement('div');
    layer.className = 'aurora-win';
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
 * Win: the lights surge: bright new curtains rise behind the mountains, a corona
 * flares overhead, and the lake shines with it.
 */
function drawWin(r, W, H) {
  const { hz, near } = layout.aurora;
  const sky =
    '<div class="aurora-corona"></div>' +
    el(
      'aurora-surge',
      {},
      auroraCurtains(
        r,
        'surge',
        [
          [hz * 0.34, H * 0.34, VIOLET, '#ff9ed8', 0.95],
          [hz * 0.62, H * 0.44, GREEN, VIOLET, 1],
          [hz * 0.92, H * 0.4, '#7dffb2', '#4fd8d0', 0.95],
        ],
        1.7
      )
    );
  const lake = el('aurora-lakelight', {
    top: `${fx(hz)}px`,
    height: `${fx(near - hz + Math.min(W, H) * 0.05)}px`,
  });
  return [sky, lake];
}

// ---------------- one thing at a time ----------------

/** A husky watching the sky with its back to us, `size` px tall, wagging its tail. */
export const huskyAt = (size, coat = '#3c536a', scarf = '#e2685f') =>
  box(
    size,
    size,
    sprite('aurora-still', 0, 0, size, size, '-28 -56 60 60', husky(coat, scarf)) +
      sprite(
        'aurora-wag',
        (size * 32) / 60,
        (size * 37) / 60,
        (size * 22) / 60,
        (size * 22) / 60,
        '-4 -17 22 22',
        HUSKY_TAIL,
        { '--d': '.46s', '--delay': '0s' }
      )
  );

/** An igloo with a lamp lit inside, `size` px across. */
export const igloo = (size) =>
  box(
    size,
    size,
    AURORA_PAINT +
      screen(
        put(IGLOO, size * 0.47, size * 0.7, size / 122) +
          `<ellipse cx="${fx(size * 0.34)}" cy="${fx(size * 0.76)}" rx="${fx(size * 0.27)}" ry="${fx(size * 0.055)}" style="fill:url(#aurora-doorlight)"/>`
      )
  );

/** The northern lights, filling a box of `w` x `h` px. low and high: the colours at their foot and further up. */
export function northernLights(w, h, low = GREEN, high = VIOLET, seed = 5) {
  const r = seeded(seed);
  return box(
    w,
    h,
    el('aurora-glow', { background: 'linear-gradient(#1a2940, #223a54 60%, #2c5469)' }) +
      screen(starDots(r, w, h)) +
      auroraCurtains(r, 'lone', [
        [h * 0.5, h * 0.7, high, '#8f7bff', 0.55],
        [h * 0.78, h * 0.9, low, high, 1],
        [h * 1.02, h * 0.6, '#4fd8d0', low, 0.55],
      ]),
    'aurora-cut'
  );
}

/** Mountains and the lake that mirrors them, filling a box of `w` x `h` px. Another `seed` makes other ones. */
export function lakeView(w, h, seed = 14) {
  const r = seeded(seed);
  const m = Math.min(w, h * 1.3);
  const hz = h * 0.58;
  const n = Math.max(2, Math.round(w / (m * 0.42)));
  const far = Array.from({ length: n + 1 }, (_, i) => [
    (w * (i + between(r, -0.2, 0.2))) / n,
    m * between(r, 0.24, 0.4),
    m * between(r, 0.26, 0.34),
  ]).sort((a, b) => a[1] - b[1]);
  const low = Array.from({ length: n + 2 }, (_, i) => [
    (w * (i - 0.5 + between(r, -0.2, 0.2))) / n,
    m * between(r, 0.11, 0.17),
    m * between(r, 0.18, 0.25),
  ]);
  const hills =
    snowPeaks(r, far, hz, ['#5d7f95', '#3b5a72', '#b4dbde', '#7ba6ba']) +
    snowPeaks(r, low, hz, ['#47677d', '#2d4b61', '#8fbcc7', '#5f8aa0']);
  return box(
    w,
    h,
    el('aurora-glow', {
      background: `radial-gradient(ellipse 75% 40% at 50% 58%, rgba(92, 239, 187, 0.4), transparent), linear-gradient(#1e3149, #2f5a70 58%, #28495f 58%, #1d3549)`,
    }) +
      screen(
        starDots(r, w, hz * 0.6) +
          hills +
          `<g transform="translate(0 ${fx(hz * 1.7)}) scale(1 -.7)" style="opacity:.38">${hills}</g>` +
          `<rect y="${fx(hz)}" width="${fx(w)}" height="1.4" style="fill:#a8ded9;fill-opacity:.6"/>`
      ) +
      [0, 1]
        .map((k) => {
          let d = '';
          for (let i = 0; i < 7 + w / 60; i++) {
            const t = r();
            const long = m * (0.03 + 0.12 * t) * between(r, 0.6, 1.3);
            d += `M${fx(r() * w - long / 2)} ${fx(hz + 5 + (h - hz) * t)}h${fx(long)}`;
          }
          return el(
            'aurora-shimmer',
            { inset: '0', '--delay': `${k * -1.7}s` },
            screen(
              `<path d="${d}" style="stroke:${k ? '#8df5d0' : '#cdb6ff'};stroke-opacity:.7;stroke-width:1.6;stroke-linecap:round"/>`
            )
          );
        })
        .join(''),
    'aurora-cut'
  );
}

/** A pine under snow, `size` px tall. */
export const pine = (size) => box(size, size, screen(put(snowyPine(size * 0.92), size / 2, size * 0.95, 1)));

/** A mountain under snow, `size` px across. Another `seed` shapes it another way. */
export const mountain = (size, seed = 9) =>
  box(
    size,
    size,
    screen(
      snowPeaks(seeded(seed), [[size * 0.5, size * 0.66, size * 0.47]], size * 0.82, [
        '#5d7f95',
        '#3b5a72',
        '#c3e4e6',
        '#82adc0',
      ])
    )
  );

/** Pines standing in the snow at night, filling a box of `w` x `h` px. Another `seed` plants other ones. */
export function pineWood(w, h, seed = 6) {
  const r = seeded(seed);
  const m = Math.min(w, h);
  let art = starDots(r, w, h * 0.7);
  // rows of them, from the far one to the near one: [how far down, their height, the snow]
  for (const [y, s, snow] of [
    [0.62, 0.32, '#47708a'],
    [0.76, 0.48, '#5a849a'],
    [0.93, 0.72, '#719bae'],
  ]) {
    const n = Math.max(2, Math.round(w / (m * s * 0.62)));
    let row = '';
    for (let i = 0; i < n; i++) {
      const tall = m * s * between(r, 0.8, 1.15);
      row += put(snowyPine(tall), (w * (i + between(r, 0.2, 0.8))) / n, h * y + m * between(r, 0, 0.03), 1);
    }
    art +=
      land(
        Array.from({ length: 7 }, (_, i) => [
          (w * i) / 6,
          h * y - m * 0.03 + m * 0.02 * Math.sin(i * 1.7 + s * 9),
        ]),
        w,
        h,
        snow
      ) + row;
  }
  return box(
    w,
    h,
    el('aurora-glow', { background: 'linear-gradient(#1a2940, #223a54 40%, #2f6072 70%)' }) + screen(art),
    'aurora-cut'
  );
}

/** A starry sky, some of its stars twinkling, filling a box of `w` x `h` px. */
export function stars(w, h) {
  const r = seeded(4);
  const m = Math.min(w, h);
  let out = '';
  const n = Math.round(8 + (4 * Math.max(w, h)) / m);
  for (let i = 0; i < n; i++) {
    const s = m * between(r, 0.05, 0.1);
    out += sprite(
      'aurora-twinkle',
      w * ((i * 0.618) % 1) - s / 2,
      h * between(r, 0.04, 0.94) - s / 2,
      s,
      s,
      '-10 -10 20 20',
      '<path d="M0 -10Q.9 -.9 10 0Q.9 .9 0 10Q-.9 .9 -10 0Q-.9 -.9 0 -10Z" style="fill:#ecf7f6"/>',
      timing(r, 2.4, 5)
    );
  }
  return box(
    w,
    h,
    el('aurora-glow', { background: 'linear-gradient(#1a2940, #223a54 60%, #2c5469)' }) +
      screen(starDots(r, w, h)) +
      out,
    'aurora-cut'
  );
}

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

const GREEN = '#5cefbb';

const VIOLET = '#c59cff';

/**
 * One curtain of the northern lights, twice as wide as it's shown so that it
 * can slide by half and start again: rays side by side along a line that waves
 * and folds, bright at its lower edge and fading upward from `low` into `high`.
 * glow: how strong its light is.
 */
function auroraCurtain(r, id, low, high, glow = 1) {
  const [a, b, c, d] = [r() * 7, r() * 7, r() * 7, r() * 7]; // (where each wave starts)
  const fold = between(r, 60, 105);
  /** Where its lower edge is, `t` (0 to 1000) of the way along one period: [x, y]. */
  const edge = (t) => {
    const w = (t * Math.PI) / 500;
    return [
      t + fold * Math.sin(2 * w + a) * 0.9 + 26 * Math.sin(5 * w + b),
      318 + 40 * Math.sin(w + c) + 22 * Math.sin(3 * w + d),
    ];
  };
  /** How tall the rays are there. */
  const tall = (t) => {
    const w = (t * Math.PI) / 500;
    return 178 + 46 * Math.sin(2 * w + c) + 26 * Math.sin(5 * w + d);
  };
  const n = 176; // (how many rays there are in a period)
  const step = 1000 / n;
  /** A number for each ray, from `a` to `b`: every other one is halfway between its neighbours, so that they go over into each other. */
  const each = (a, b) => {
    const some = Array.from({ length: n / 2 }, () => between(r, a, b));
    return some.flatMap((v, i) => [v, (v + some[(i + 1) % some.length]) / 2]);
  };
  const heights = each(0.72, 1.12);
  const lights = each(0.55, 1);
  // (how far a ray's foot may climb before it's drawn slanted, below: those take longer to draw, and
  // the win's curtains all come at once, and move too fast to look at closely)
  const level = glow > 1 ? 3 : 1;
  let rays = '';
  for (const from of [-1000, 0, 1000, 2000])
    for (let i = 0; i < n; i++) {
      const [x0, y0] = edge(i * step);
      const [x1, y1] = edge((i + 1) * step);
      const x = from + Math.min(x0, x1);
      if (x > 2000 || from + Math.max(x0, x1) < 0) continue;
      const [h0, h1] = [tall(i * step) * heights[i], tall((i + 1) * step) * heights[(i + 1) % n]];
      const style = `fill:url(#${id});fill-opacity:${fx(Math.min(1, lights[i] * glow))}`;
      if (Math.abs(y1 - y0) < level) {
        rays += `<path d="M${fx(from + x0)} ${fx(y0)}V${fx(y0 - h0)}L${fx(from + x1 + (x1 > x0 ? 0.5 : -0.5))} ${fx(y1 - h1)}V${fx(y1)}Z" style="${style}"/>`;
        continue;
      }
      // (where the lower edge climbs, a ray is drawn with a level foot and then slanted, so that the
      // bright end of its light slants along with it: otherwise the edge looks like a stair)
      const wide = (x1 > x0 ? 1 : -1) * Math.max(0.1, Math.abs(x1 - x0));
      const slant = Math.max(-40, Math.min(40, (y1 - y0) / wide));
      rays += `<path d="M0 0V${fx(-h0)}L${fx(wide + Math.sign(wide) * 0.4)} ${fx(-h1)}V0Z" transform="matrix(1 ${slant.toFixed(2)} 0 1 ${fx(from + x0)} ${fx(y0)})" style="${style}"/>`;
    }
  return `<svg viewBox="0 0 2000 400" preserveAspectRatio="none"><defs>${lin(id, [
    [0, high, 0],
    [0.3, high, 0.16],
    [0.6, mix(low, high, 0.45), 0.3],
    [0.88, low, 0.66],
    [0.965, mix(low, '#ffffff', 0.45), 0.8],
    [1, low, 0],
  ])}</defs>${rays}</svg>`;
}

/**
 * Curtains one behind another: [where its lower edge hangs (px from the top), how tall (px), its
 * colours, how strong] each, swaying and sliding along. glow: how strong the light of all of them
 * is.
 */
const auroraCurtains = (r, name, list, glow = 1) =>
  list
    .map(([foot, tall, low, high, o], i) =>
      el(
        'aurora-curtain',
        { top: `${fx(foot - tall * 0.86)}px`, height: `${fx(tall)}px`, opacity: o, ...timing(r, 9, 15) },
        el(
          'aurora-slide',
          { '--d': `${fx(between(r, 80, 130))}s`, '--delay': `${fx(-r() * 100)}s` },
          auroraCurtain(r, `bx-${name}${i}`, low, high, glow)
        )
      )
    )
    .join('');

/**
 * Mountains under snow, standing on `foot`: [x, height, half its width] each,
 * from the back to the front. colours: [the rock in the light and in the shade,
 * the snow in the light and in the shade].
 */
function snowPeaks(r, peaks, foot, [rock, dark, snow, blue]) {
  let h = '';
  for (const [x, t, w] of peaks) {
    const top = foot - t;
    // the ridge down its middle, a little crooked
    const ridge = [
      [x, top],
      [x + w * between(r, 0.02, 0.09), top + t * 0.24],
      [x - w * between(r, 0.02, 0.08), top + t * 0.52],
      [x + w * between(r, 0.02, 0.1), foot],
    ];
    h +=
      poly([ridge[0], ...[...ridge.slice(1)], [x - w, foot]], `fill:${rock}`) +
      poly([...ridge, [x + w, foot]], `fill:${dark}`);
    // its snow: down both sides from the top, in tongues
    const line = between(r, 0.5, 0.64); // how far down it lies
    /** The edge of the snow on one side (-1 left, 1 right): tongues of it, from the outside in to the ridge. */
    const tongues = (side) => {
      const pts = [];
      const n = 6;
      for (let i = 0; i <= n; i++) {
        const k = 1 - i / n; // 1 at the outer edge, 0 at the ridge
        const down =
          t * (line + (i % 2 ? between(r, 0.1, 0.2) : -between(r, 0.02, 0.1)) * (k > 0.98 ? 0 : 1));
        pts.push([x + side * w * (down / t) * k, top + down]);
      }
      return pts;
    };
    h +=
      poly([[x, top], ...tongues(-1), ridge[1]], `fill:${snow}`) +
      poly([[x, top], ridge[1], ...tongues(1).reverse()], `fill:${blue}`);
  }
  return h;
}

/** A pine under snow standing on (0, 0), s tall: boughs in tiers, with snow lying on them. */
function snowyPine(s) {
  let h = `<ellipse rx="${fx(s * 0.15)}" ry="${fx(s * 0.018)}" style="fill:#1f3a4d;fill-opacity:.4"/><path d="M${fx(-s * 0.03)} 0V${fx(-s * 0.16)}H${fx(s * 0.03)}V0Z" style="fill:#22303d"/>`;
  for (const [y, w, t] of [
    [0.1, 0.27, 0.34],
    [0.32, 0.22, 0.31],
    [0.52, 0.165, 0.27],
    [0.7, 0.11, 0.3],
  ]) {
    const [foot, top] = [-s * y, -s * (y + t)];
    /** A place on the edge of this tier: `k` of the way down it, on one side (-1 left, 1 right). */
    const at = (k, side) => [side * s * w * k, top + (foot - top) * k];
    const [l, m] = [at(1, -1), at(1, 1)];
    h +=
      `<path d="M0 ${fx(top)}L${fx(l[0])} ${fx(l[1])}Q${fx(-s * w * 0.5)} ${fx(foot + s * 0.035)} 0 ${fx(foot)}T${fx(m[0])} ${fx(m[1])}Z" style="fill:#1d3646"/>` +
      `<path d="M0 ${fx(top)}L${at(0.92, -1).map(fx).join(' ')}Q${fx(-s * w * 0.52)} ${fx(top + (foot - top) * 0.78)} ${at(0.52, -0.5).map(fx).join(' ')}Q${fx(-s * w * 0.08)} ${fx(top + (foot - top) * 0.82)} ${at(0.5, 0.42).map(fx).join(' ')}Q${fx(s * w * 0.5)} ${fx(top + (foot - top) * 0.74)} ${at(0.84, 1).map(fx).join(' ')}Z" style="fill:#a5cdd6"/>` +
      `<path d="M0 ${fx(top)}L${at(0.5, 0.42).map(fx).join(' ')}Q${fx(s * w * 0.5)} ${fx(top + (foot - top) * 0.74)} ${at(0.84, 1).map(fx).join(' ')}Z" style="fill:#7ba4b8"/>`;
  }
  return h;
}

// An igloo standing on (0, 0), 100 across, with a lamp lit inside.
const IGLOO = (() => {
  // its blocks: courses that go round the dome, and the joints between them
  let joints = '';
  const rows = [0, 15, 29, 40];
  rows.forEach((y, i) => {
    const half = Math.sqrt(47 * 47 - y * y);
    if (y) joints += `M${fx(-half)} ${-y}Q0 ${fx(-y + 9 - y * 0.12)} ${fx(half)} ${-y}`;
    const n = 7 - i;
    const up = rows[i + 1] ?? 46;
    const over = Math.sqrt(Math.max(0, 47 * 47 - up * up));
    for (let k = 1; k < n * 2; k += 2) {
      const t = (k + (i % 2 ? 1 : 0)) / (n * 2);
      if (t >= 1) continue;
      const sag = 4 * t * (1 - t); // (how far down a course bends there)
      joints += `M${fx(-half + 2 * half * t)} ${fx(-y + (y ? 4.5 - y * 0.06 : 0) * sag)}L${fx(-over + 2 * over * t)} ${fx(-up + (4.5 - up * 0.06) * sag)}`;
    }
  });
  return (
    `<ellipse cx="4" cy="1" rx="58" ry="5" style="fill:#1f3a4d;fill-opacity:.45"/>` +
    `<path d="M-47 0A47 47 0 0 1 47 0Q0 9 -47 0Z" style="fill:url(#aurora-igloo)"/><path d="${joints}" style="fill:none;stroke:#5f8aa1;stroke-opacity:.65;stroke-width:1"/>` +
    // the way in: a tunnel of blocks with lamplight in it
    `<path d="M-33 5V-9A17 17 0 0 1 1 -9V5Q-16 9 -33 5Z" style="fill:#d3e8ed"/><path d="M-33 -9H-28M-31.4 -17L-26.8 -14.6M-24.4 -23.8L-21.8 -19.2M-7.6 -23.8L-10.2 -19.2M-.6 -17L-5.2 -14.6M1 -9H-4M-16 -26V-20.5" style="stroke:#7fa6b8;stroke-width:1"/>` +
    `<path d="M-28 5.6V-8A12 12 0 0 1 -4 -8V5.6Q-16 8 -28 5.6Z" style="fill:url(#aurora-lamplit)"/><path d="M-28 5.6V-8A12 12 0 0 1 -16 -20Q-24 -14 -24 -6V6.4Z" style="fill:#c9793a;fill-opacity:.55"/>` +
    `<path d="M-30 -36A47 47 0 0 1 14 -45Q-10 -46 -30 -36Z" style="fill:#fff;fill-opacity:.6"/>`
  );
})();

/** A husky sitting on (0, 0) with its back to us, 53 tall, looking up at the sky. scarf: the colour of its scarf. */
const husky = (coat, scarf) =>
  `<ellipse cx="2" cy="0" rx="18" ry="2.6" style="fill:#1f3a4d;fill-opacity:.45"/>` +
  // its back, darker down the middle, and its pale haunches
  `<path d="M-13.5 0C-16.5 -8 -15 -18 -10.5 -24C-8 -28 -5 -30 0 -30C5 -30 8 -28 10.5 -24C15 -18 16.5 -8 13.5 0Q0 2.6 -13.5 0Z" style="fill:${coat}"/>` +
  `<path d="M0 -28C3.6 -19 3.8 -9 0 1.2C-3.8 -9 -3.6 -19 0 -28Z" style="fill:#16283a;fill-opacity:.28"/>` +
  `<path d="M-13.5 0C-16 -7 -15.2 -14 -12.8 -19.4L-11.8 -15.6L-10 -15.4L-9.6 -11.6L-7.8 -10.6L-8 -6.6L-6.4 -5L-7 1.2Q-10.6 1 -13.5 0ZM13.5 0C16 -7 15.2 -14 12.8 -19.4L11.8 -15.6L10 -15.4L9.6 -11.6L7.8 -10.6L8 -6.6L6.4 -5L7 1.2Q10.6 1 13.5 0Z" style="fill:#dbe9ee"/>` +
  // ears, head, and the pale fur of its cheeks
  `<path d="M-10 -41L-9.4 -53.4Q-4.6 -51 -2.2 -46ZM10 -41L9.4 -53.4Q4.6 -51 2.2 -46Z" style="fill:${coat}"/><path d="M-10 -41L-9.4 -53.4Q-8.2 -48.6 -7.6 -43.6ZM10 -41L9.4 -53.4Q8.2 -48.6 7.6 -43.6Z" style="fill:#dbe9ee;fill-opacity:.55"/>` +
  `<path d="M-10.4 -37C-10.8 -44 -6 -47.6 0 -47.6C6 -47.6 10.8 -44 10.4 -37L12.2 -33.8L9.8 -33L9.4 -29.8L6 -30.4Q0 -27.6 -6 -30.4L-9.4 -29.8L-9.8 -33L-12.2 -33.8Z" style="fill:${coat}"/>` +
  `<path d="M-10.4 -39L-12.2 -33.8L-9.8 -33L-9.4 -29.8L-6 -30.4Q-8.6 -34 -8 -39.6ZM10.4 -39L12.2 -33.8L9.8 -33L9.4 -29.8L6 -30.4Q8.6 -34 8 -39.6Z" style="fill:#dbe9ee"/>` +
  `<path d="M0 -46.8C2 -42 2 -37 0 -32C-2 -37 -2 -42 0 -46.8Z" style="fill:#16283a;fill-opacity:.24"/>` +
  `<path d="M-9.8 -31.4Q0 -26.8 9.8 -31.4L10.6 -27.6Q0 -22.4 -10.6 -27.6Z" style="fill:${scarf}"/><path d="M4.4 -25.4L9 -26.8L11 -15.6L8.6 -15.8L7.6 -14.8L6.2 -15.6Z" style="fill:${scarf}"/><path d="M4.4 -25.4L9 -26.8L9.4 -24.6L4.8 -23.2Z" style="fill:#16283a;fill-opacity:.18"/>`;

// The husky's tail, curling up from (0, 0): pale, and grey along its top.
const HUSKY_TAIL =
  '<path d="M-2 1.6C4 4.4 14.4 3 16 -6.4C17.2 -13.6 11.6 -18 6.8 -15.4C2.8 -13 4 -7.6 8 -8.2C6.6 -5.6 3 -4.6 -.6 -5Z" style="fill:#dbe9ee"/><path d="M15.4 -3.6C18 -12.4 12.4 -18.4 6.8 -15.4C11 -15 13.4 -11.6 12.2 -6.6L13.8 -7Z" style="fill:#8fa3b3"/>';

// The paints of Aurora's drawings: the igloo's wall and its lamplight, and the light on the snow outside it.
const AURORA_PAINT = defs(
  lin(
    'aurora-igloo',
    [
      [0, '#d9ecf0'],
      [0.5, '#a9cbd8'],
      [1, '#6d96ae'],
    ],
    [0.1, 0, 0.9, 0.6]
  ) +
    lin('aurora-lamplit', [
      [0, '#ffb75c'],
      [1, '#fff0c0'],
    ]) +
    rad('aurora-doorlight', [
      [0, '#ffd894', 0.75],
      [1, '#ffd894', 0],
    ])
);

// ---------------- small helpers ----------------

let drawings = 0;
/** Give what's in a drawing (its gradients and clip paths) ids that no other drawing on the page has: they end in its number. */
function own(html, n = ++drawings) {
  return html.replace(/( id="|url\(#|href="#)([\w-]+)/g, `$1$2-${n}`);
}

/** A random number from a to b. */
const between = (r, a, b) => a + r() * (b - a);
/** An SVG as big as the scene, drawn in its pixels. */
const screen = (inner, cls = 'aurora-full') =>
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
 * A <div> of a scene, as HTML (aurora.css places it absolutely). `cls`: its classes;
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
/** An SVG that shows nothing itself: it holds the gradients (and clip paths) a design's other pictures use. */
function defs(inner) {
  return `<svg style="position:absolute;width:0;height:0"><defs>${inner}</defs></svg>`;
}
/** A closed shape through `pts` ([x, y] each), as an SVG polygon. */
const poly = (pts, style) =>
  `<polygon points="${pts.map(([x, y]) => `${fx(x)},${fx(y)}`).join(' ')}" style="${style}"/>`;
/** An SVG in the scene's own pixels, but only its part from `top` down to `bottom`: the phone needn't keep a picture of the rest. */
const strip = (W, H, inner, top, bottom = H) => {
  const y = Math.max(0, Math.floor(top));
  const h = Math.ceil(bottom) - y;
  return `<svg style="position:absolute;left:0;top:${y}px;width:100%;height:${h}px" viewBox="0 ${y} ${fx(W)} ${h}" preserveAspectRatio="none">${inner}</svg>`;
};
/**
 * A still part of a scene (one element, such as `strip` and `screen` give), in a layer of its own from the
 * start: for the first one after a place where a win puts its pieces. Otherwise it shares a layer with what's under it, until those pieces
 * come between them: then it gets a new one, and a phone may show a frame before it has painted that, with
 * the part gone.
 */
const stays = (part) =>
  part.replace(
    /^<(\w+)(?: class="([^"]*)")?/,
    (_, tag, cls) => `<${tag} class="${cls ? `${cls} ` : ''}aurora-stays"`
  );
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

/** Faint stars all over a sky `w` x `h` px. */
function starDots(r, w, h) {
  let dots = '';
  for (let i = 0; i < 20 + (w * h) / 2600; i++)
    dots += `<circle cx="${fx(r() * w)}" cy="${fx(r() * h)}" r="${fx(between(r, 0.5, 1.4))}" style="fill:#ecf7f6;fill-opacity:${fx(between(r, 0.25, 0.75))}"/>`;
  return dots;
}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="aurora ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#2a4a66, #3b6c82 55%, #5f93a2)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'husky', name: { en: 'Husky', es: 'Husky' }, draw: (s) => huskyAt(s) },
  { id: 'igloo', name: { en: 'Igloo', es: 'Iglú' }, draw: (s) => igloo(s) },
  {
    id: 'lights',
    name: { en: 'Northern lights', es: 'Aurora boreal' },
    fills: true,
    wide: true,
    draw: (w, h) => northernLights(w, h),
  },
  { id: 'pine', name: { en: 'Snowy pine', es: 'Pino nevado' }, draw: (s) => pine(s) },
  { id: 'mountain', name: { en: 'Snowy mountain', es: 'Montaña nevada' }, draw: (s) => mountain(s) },
  {
    id: 'lake',
    name: { en: 'Mountain lake', es: 'Lago de montaña' },
    fills: true,
    wide: true,
    draw: (w, h) => lakeView(w, h),
  },
  {
    id: 'grey-husky',
    name: { en: 'Gray husky', es: 'Husky gris' },
    draw: (s) => huskyAt(s, '#6b7f90', '#f0b84c'),
  },
  {
    id: 'stars',
    name: { en: 'Twinkling stars', es: 'Estrellas centelleantes' },
    fills: true,
    draw: (w, h) => stars(w, h),
  },
  {
    id: 'wood',
    name: { en: 'Pines in the snow', es: 'Pinos en la nieve' },
    fills: true,
    wide: true,
    draw: (w, h) => pineWood(w, h),
  },
  {
    id: 'violet-lights',
    name: { en: 'Violet lights', es: 'Luces violetas' },
    fills: true,
    draw: (w, h) => northernLights(w, h, '#d58cff', '#ff8fd0', 11),
  },
];
