/*! Origami, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A world folded from paper: strings of cranes hanging overhead, a pleated sun
// and clouds, mountains, hills with a fox, a rabbit and pinwheels on them,
// boats on pleated waves and lucky stars, on a sheet that has been creased and
// smoothed flat. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and origami.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="origami.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, paperCrane } from './origami.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = paperCrane(160, 'red'); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, paperCrane, stringOfCranes, paperBoat,
// pinwheelOnStick, star, paperSun, fox, rabbit, fir, whale, paperCloud, hills,
// mountains, waves, sheet, squares.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(77), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="origami origami-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px">${drawing}</div>`,
    n
  );
}

/**
 * Origami: a world folded from paper: strings of cranes hanging overhead, a
 * pleated sun and clouds, mountains, green hills with a fox, a rabbit and
 * pinwheels on them, boats on folded waves, lucky stars, all on a sheet that
 * has been creased and smoothed flat again.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W / M > 1.3;
  let art = creasedSheet(r, W, H, M * 0.36);
  // the sea line, and mountains standing behind it (the highest at the back)
  const sea = H - M * 0.13;
  const peaks = wide
    ? [
        [0.08, 0.3, 0.2],
        [0.27, 0.44, 0.3],
        [0.47, 0.34, 0.22],
        [0.66, 0.5, 0.33],
        [0.87, 0.36, 0.25],
      ]
    : [
        [0.1, 0.55, 0.26],
        [0.42, 0.66, 0.34],
        [0.8, 0.62, 0.3],
      ];
  // (their feet are a little under the first waves)
  const foot = M * 0.03;
  art += peaks
    .map(([x, w, high], i) => [high, paperMountain(x * W, sea + foot, w * M, high * M + foot, i % 3)])
    .sort((p, q) => q[0] - p[0])
    .map((p) => p[1])
    .join('');
  let h = el('origami-glow', { background: 'linear-gradient(#fdfaf3, #fbf5ea 60%, #f6eedf)' }) + screen(art);
  // the sun, turning very slowly
  const sun = M * 0.4;
  h += el(
    '',
    {
      left: `${fx(W * 0.83 - sun / 2)}px`,
      top: `${fx(H * 0.19 - sun / 2)}px`,
      width: `${fx(sun)}px`,
      height: `${fx(sun)}px`,
    },
    `<div class="origami-spin" style="--sd:240s">${PAPER_SUN}</div>`
  );
  // clouds of the same pleated paper, drifting a little: [x, y, how wide (of M)]
  for (const [i, [x, y, w]] of (wide
    ? [
        [0.755, 0.36, 0.3],
        [0.31, 0.3, 0.24],
        [0.53, 0.47, 0.2],
      ]
    : [
        [0.66, 0.255, 0.3],
        [0.33, 0.4, 0.25],
      ]
  ).entries())
    h += el(
      'origami-shape origami-float',
      {
        left: `${fx(W * x - (M * w) / 2)}px`,
        top: `${fx(H * y - M * w * 0.24)}px`,
        width: `${fx(M * w)}px`,
        height: `${fx(M * w * 0.48)}px`,
        '--dx': `${fx(M * (i % 2 ? 0.035 : -0.035))}px`,
        '--dy': '0px',
        '--d': `${13 + i * 4}s`,
        '--delay': `${-i * 5}s`,
      },
      PAPER_CLOUD
    );
  // lucky stars scattered across the sheet, rocking (clear of each other, and
  // of the strings: under the short ones, between the long ones)
  const stars = wide ? 6 : 5;
  for (let i = 0; i < stars; i++) {
    const s = between(r, 4.5, 8);
    const t0 = r() * 72;
    h += el(
      'origami-shape origami-float',
      {
        left: `${fx(14 + 70 * ((0.2 + i * 0.618) % 1) + between(r, -2, 2))}%`,
        top: `${fx((wide ? 40 : 34) + (wide ? 26 : 36) * ((i + r() * 0.6) / stars))}%`,
        width: `${fx(s)}cqmin`,
        height: `${fx(s)}cqmin`,
        '--dx': `${fx(between(r, -3, 3))}cqmin`,
        '--dy': `${fx(between(r, -4, 4))}cqmin`,
        '--d': `${fx(between(r, 9, 16))}s`,
        '--delay': `${fx(-r() * 16)}s`,
      },
      `<div class="origami-rock" style="--r0:${deg(t0 - 14)};--r1:${deg(t0 + 14)};--sd:${fx(between(r, 3, 6))}s">${luckyStar(WASHI_NAMES[i % WASHI_NAMES.length])}</div>`
    );
  }
  // cranes gliding across, one behind another: [color, how far across it is at
  // first, how far down]
  for (const [color, from, down] of [
    ['indigo', 0.33, 0.3],
    ['red', 0.54, 0.46],
    ['teal', 0.65, 0.56],
  ]) {
    const s = M * between(r, 0.1, 0.15);
    const d = between(r, 46, 70);
    h += el(
      'origami-glide',
      {
        top: `${fx(H * (down + between(r, -0.02, 0.02)))}px`,
        width: `${fx(s)}px`,
        height: `${fx(s * 0.8)}px`,
        '--d': `${fx(d)}s`,
        '--delay': `${fx(-from * d)}s`,
        '--rs': fx(1.04 - from * 1.28),
      },
      `<div class="origami-rock" style="--r0:-5deg;--r1:6deg;--sd:${fx(between(r, 1.6, 2.6))}s">${crane(color)}</div>`
    );
  }
  // pinwheels on their sticks, one each side, standing on the hills
  const [hill, high] = [M * (wide ? 0.46 : 0.42), M * 0.13]; // how wide a hill is, and how high
  for (const [x, size, a, b, secs] of [
    [hill * 0.32, 0.24, 'red', 'gold', 9],
    [W - hill * 0.3, 0.18, 'indigo', 'sky', 13],
  ]) {
    const s = M * size;
    const top = sea - high - s * 1.2;
    h +=
      el('origami-stick', {
        left: `${fx(x - M * 0.005)}px`,
        top: `${fx(top + s / 2)}px`,
        width: `${fx(M * 0.01)}px`,
        height: `${fx(sea - top - s / 2)}px`,
      }) +
      el(
        '',
        { left: `${fx(x - s / 2)}px`, top: `${fx(top)}px`, width: `${fx(s)}px`, height: `${fx(s)}px` },
        `<div class="origami-spin" style="--sd:${secs}s">${pinwheel(a, b)}</div>`
      );
  }
  // the hills (in front of the sticks' feet), with fir trees, a fox and a rabbit
  const k = M / 1000;
  /** The shadow at the feet of one of them, folded too, `w` units long from (x, y). */
  const under = (x, y, w, q) =>
    put(
      `<path d="M-3 0H${w}L${w + 20} 6L${w * 0.5} 11L8 7Z" style="fill:#2f5d34;fill-opacity:.28"/>`,
      x,
      y,
      q
    );
  h += strip(
    W,
    H,
    put(PAPER_FIR, hill * 0.6 - 24 * k, sea - high * 0.6 - 96 * k, 1.35 * k) +
      put(PAPER_FIR, W - hill * 0.62 - 30 * k, sea - high * 0.56 - 88 * k, 1.25 * k) +
      put(PAPER_FIR, W - hill * 0.76 - 22 * k, sea - high * 0.4 - 66 * k, 0.95 * k) +
      paperHill(0, sea + foot, hill, high + foot, 1) +
      paperHill(W, sea + foot, hill, high + foot, -1) +
      under(hill * 0.4, sea - high * 0.36, 58, 1.15 * k) +
      put(PAPER_FOX, hill * 0.4, sea - high * 0.36 - 78 * k * 1.15, 1.15 * k) +
      under(W - hill * 0.62 + 24 * k, sea - high * 0.36, 46, 0.9 * k) +
      put(PAPER_RABBIT, W - hill * 0.62, sea - high * 0.36 - 78 * k * 0.9, 0.9 * k),
    sea - high - M * 0.1,
    sea + foot
  );
  // the sea: three strips of waves sliding past each other, with boats riding between them
  const strips = SEA_PAPERS.map((papers, i) =>
    paperWaves(
      W,
      sea - M * 0.017 + i * M * 0.047,
      M * 0.085,
      H - sea,
      M * (0.11 + i * 0.02),
      papers,
      30 + i * 13,
      i % 2
    )
  );
  h += strips[0];
  // (one boat sails right across, behind the middle strip; it starts in the
  // gap between two of the others)
  const s = M * 0.13;
  h += el(
    'origami-caravan',
    {
      top: `${fx(sea - s * 0.5)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s * 0.7)}px`,
      '--d': '95s',
      'animation-delay': wide ? '-45s' : '-52s',
      '--rs': 0.62,
    },
    `<div class="origami-bob" style="inset:0;--d:3.1s">${boat('gold')}</div>`
  );
  h += strips[1];
  const water = sea + M * 0.047;
  h += bobbing('red', W * 0.3, water, M * 0.15, 2.6) + bobbing('plum', W * 0.7, water, M * 0.12, 3.1);
  if (wide) h += bobbing('leaf', W * 0.5, water, M * 0.1, 3.6);
  h += strips[2];
  // the strings of cranes, swaying: long ones at the sides, short ones between
  const hang = wide
    ? [
        [0.05, 0.42],
        [0.2, 0.3],
        [0.4, 0.22],
        [0.6, 0.26],
        [0.74, 0.2],
        [0.96, 0.44],
      ]
    : [
        [0.07, 0.5],
        [0.3, 0.2],
        [0.94, 0.43],
      ];
  /** One string of them. */
  hang.forEach(([xf, lf]) => {
    const cw = M * between(r, 0.13, 0.16);
    const w = cw * 1.2;
    // (clear of the sea, and one at the edge clear of the pinwheel that stands under it)
    const len = Math.min(H * lf, sea - M * (xf < 0.1 ? 0.46 : xf > 0.9 ? 0.4 : 0.2));
    h += el(
      'origami-vine',
      {
        left: `${fx(xf * W - w / 2)}px`,
        top: `${fx(-M * 0.01)}px`,
        width: `${fx(w)}px`,
        height: `${fx(len)}px`,
        '--d': `${fx(between(r, 4.5, 7))}s`,
        '--delay': `${fx(-r() * 7)}s`,
        '--a': `${fx(between(r, 1.4, 2.6))}deg`,
      },
      craneString(r, w, len, cw)
    );
  });
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. A sheet of paper
 * is folded in half, and in half again, and opens out as a crane, which flies
 * away with a flock after it and squares of paper fluttering behind. A paper
 * whale leaps from the sea.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.origami-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 5);
  const layer = document.createElement('div');
  layer.className = 'origami-win';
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
 * Win: a sheet of paper is folded in half, and in half again, and opens out as
 * a crane, which flies up and away with a flock after it and squares of paper
 * fluttering behind (the pinwheels whirl), and a paper whale leaps from the sea.
 */
function drawWin(r, W, H) {
  const { M, wide } = { M: Math.min(W, H), wide: W > H * 1.3 };
  const S = M * 0.46;
  const [cx, cy] = [W / 2, H * (wide ? 0.42 : 0.38)];
  const at = {
    left: `${fx(cx - S / 2)}px`,
    top: `${fx(cy - S / 2)}px`,
    width: `${fx(S)}px`,
    height: `${fx(S)}px`,
  };
  /** A quarter of the sheet, which stands on one corner: its middle, and the corners at a and b. */
  const quarter = (cls, a, b, c) =>
    `<svg class="${cls}" viewBox="-50 -50 100 100">${faces([[`0,0 ${a} ${b}`, c]])}</svg>`;
  const [lt, mid, dk] = WASHI.red;
  const [top, right, down, left] = ['0,-50', '50,0', '0,50', '-50,0'];
  let h = el(
    'origami-sheet',
    at,
    quarter('origami-quarter', left, top, mid) +
      quarter('origami-quarter origami-under', left, down, dk) +
      quarter('origami-quarter origami-across', top, right, lt) +
      quarter('origami-quarter origami-across', right, down, mid) +
      // (its other side is paler)
      quarter('origami-quarter origami-over', top, right, '#fbe3dd') +
      quarter('origami-quarter origami-over origami-under', right, down, '#f6d3cb') +
      quarter('origami-quarter origami-upward', left, down, '#f6d3cb') +
      quarter('origami-quarter origami-onto', left, down, lt)
  );
  h += el(
    'origami-born',
    { ...at, height: `${fx(S * 0.8)}px`, '--dx': `${fx(W / 2 + S)}px`, '--dy': `${fx(-H * 0.42)}px` },
    `<div class="origami-beat" style="--sd:.3s">${crane('red')}</div>`
  );
  // the whale, out of the waves and back
  const s = M * 0.42;
  h += sprite('origami-leap', W * 0.5 - s * 0.95, H - M * 0.12, s, s * 0.584, '0 0 120 70', PAPER_WHALE, {
    '--dx': `${fx(s * 0.9)}px`,
    '--up': `${fx(-M * 0.36)}px`,
    '--r0': '-50deg',
    '--r1': '52deg',
    '--d': '1.7s',
    '--t': '1.9s',
  });
  // the flock
  for (let i = 0; i < 14; i++) {
    const q = between(r, 7, 14);
    h += el(
      'origami-gust',
      {
        top: `${fx(12 + ((i * 0.618) % 1) * 78)}%`,
        width: `${fx(q)}cqmin`,
        height: `${fx(q * 0.8)}cqmin`,
        '--dy': `${fx(between(r, -46, -6))}cqh`,
        '--t': `${fx(1.2 + (i / 14) * 1.1)}s`,
        '--d': `${fx(between(r, 1.4, 1.8))}s`,
      },
      // (they face left as drawn: turned round to fly right, wings beating)
      `<div class="origami-beat" style="--sd:${fx(between(r, 0.16, 0.26))}s">${crane(WASHI_NAMES[i % WASHI_NAMES.length])}</div>`
    );
  }
  // squares of paper, a handful to a piece
  for (let i = 0; i < 5; i++) {
    let lot = '';
    for (let k = 0; k < 7; k++) {
      const [light, dark] = WASHI[WASHI_NAMES[(i * 3 + k) % WASHI_NAMES.length]];
      const q = between(r, 2.4, 4.4);
      const turned = `translate(${fx(6 + ((k * 0.618) % 1) * 88)} ${fx(6 + ((k + r()) / 7) * 48)}) rotate(${fx(r() * 360)}) scale(${fx(q * between(r, 0.4, 1))} ${fx(q)})`;
      lot += `<g transform="${turned}"><path d="M-1-1H1L-1 1Z" style="fill:${light}"/><path d="M1-1V1H-1Z" style="fill:${dark}"/></g>`;
    }
    h += sprite(
      'origami-waft',
      -M * 0.7,
      H * (0.06 + ((i * 0.618) % 1) * 0.74),
      M * 0.7,
      M * 0.42,
      '0 0 100 60',
      lot,
      {
        '--far': `${fx(W + M * 0.7)}px`,
        '--dy': `${fx(H * between(r, -0.14, 0.05))}px`,
        '--t': `${fx(1.1 + i * 0.22)}s`,
        '--d': `${fx(between(r, 1.6, 1.9))}s`,
      }
    );
  }
  return h;
}

// ---------------- one thing at a time ----------------

/** A paper crane, `size` px across, gliding. color: 'red', 'indigo', 'teal', 'gold', 'pink', 'plum', 'leaf' or 'sky'. */
export const paperCrane = (size, color = 'red') =>
  box(
    size,
    size,
    el(
      'origami-hover',
      { left: '0', top: `${fx(size * 0.1)}px`, width: `${fx(size)}px`, height: `${fx(size * 0.8)}px` },
      crane(color)
    )
  );

/** A string of cranes hanging from the top of a box of `w` x `h` px, swaying (two of them in a wide box). Another `seed` mixes the colours another way. */
export function stringOfCranes(w, h, seed = 12) {
  const cw = Math.min(h * 0.32, w * 0.42);
  const wide = cw * 1.2;
  const long = Math.min(h * 0.94, cw * 8);
  /** The n'th string (0 or 1), its middle at x. */
  const one = (x, n) =>
    el(
      'origami-vine',
      {
        left: `${fx(x - wide / 2)}px`,
        top: '-2px',
        width: `${fx(wide)}px`,
        height: `${fx(long)}px`,
        '--d': `${5 + n * 0.7}s`,
        '--delay': `${n * -2}s`,
        '--a': '2.5deg',
      },
      craneString(seeded(seed + n * 9), wide, long, cw)
    );
  return box(w, h, w > h * 1.5 ? one(w * 0.24, 0) + one(w * 0.76, 1) : one(w / 2, 0), 'origami-cut');
}

/** A paper boat, `size` px long, bobbing. The same colours as paperCrane(). */
export const paperBoat = (size, color = 'red') =>
  box(size, size, bobbing(color, size / 2, size * 0.66, size * 0.96, 2.6));

/** A pinwheel on its stick, `size` px tall, turning. a and b: the colours of its sails, outside and inside. */
export function pinwheelOnStick(size, a = 'red', b = 'gold') {
  const s = size * 0.68;
  const mid = s * 0.66; // (the sails' tips reach that far from the pin)
  return box(
    size,
    size,
    el('origami-stick', {
      left: `${fx(size * 0.486)}px`,
      top: `${fx(mid)}px`,
      width: `${fx(size * 0.028)}px`,
      height: `${fx(size * 0.99 - mid)}px`,
    }) +
      el(
        'origami-whirl',
        {
          left: `${fx((size - s) / 2)}px`,
          top: `${fx(mid - s / 2)}px`,
          width: `${fx(s)}px`,
          height: `${fx(s)}px`,
        },
        pinwheel(a, b)
      )
  );
}

/** A lucky star, `size` px across, rocking. The same colours as paperCrane(). */
export const star = (size, color = 'gold') =>
  box(
    size,
    size,
    `<div class="origami-rock" style="width:${fx(size)}px;height:${fx(size)}px;--r0:-14deg;--r1:14deg;--sd:4s">${luckyStar(color)}</div>`
  );

/** The pleated sun, `size` px across, turning slowly. */
export const paperSun = (size) =>
  box(
    size,
    size,
    el(
      'origami-whirl',
      { left: '0', top: '0', width: `${fx(size)}px`, height: `${fx(size)}px`, '--sd': '90s' },
      PAPER_SUN
    )
  );

/** A fox folded from paper, `size` px across. */
export const fox = (size) => box(size, size, picture(PAPER_FOX, '-2 -4 80 84'));

/** A rabbit folded from paper, `size` px across. */
export const rabbit = (size) => box(size, size, picture(PAPER_RABBIT, '2 -3 84 84'));

/** A fir tree folded from paper, `size` px tall. */
export const fir = (size) => box(size, size, picture(PAPER_FIR, '-15 -1 90 90'));

/** A whale folded from paper, `size` px across, riding the swell. */
export const whale = (size) =>
  box(
    size,
    size,
    el(
      'origami-hover',
      { left: '0', top: `${fx(size * 0.2)}px`, width: `${fx(size)}px`, height: `${fx(size * 0.6)}px` },
      `<svg viewBox="-3 0 122 73.200">${PAPER_WHALE}</svg>`
    )
  );

/** A cloud of pleated paper, `size` px across. */
export const paperCloud = (size) =>
  box(
    size,
    size,
    el(
      'origami-hover',
      {
        left: `${fx(size * 0.03)}px`,
        top: `${fx(size * 0.26)}px`,
        width: `${fx(size * 0.94)}px`,
        height: `${fx(size * 0.45)}px`,
      },
      PAPER_CLOUD
    )
  );

/** Green hills folded from paper with a fox, a rabbit and fir trees on them, filling a box of `w` x `h` px. */
export function hills(w, h) {
  const t = Math.min(h * 0.42, w * 0.3);
  const long = Math.max(w * 0.62, t * 2);
  const y = Math.min(h, h / 2 + t * 1.1);
  const k = t / 92;
  return box(
    w,
    h,
    screen(
      put(PAPER_FIR, long * 0.6 - 24 * k, y - t * 0.6 - 96 * k, 1.35 * k) +
        put(PAPER_FIR, w - long * 0.6 - 30 * k, y - t * 0.6 - 88 * k, 1.25 * k) +
        put(PAPER_FIR, w - long * 0.74 - 22 * k, y - t * 0.42 - 66 * k, 0.95 * k) +
        paperHill(0, y, long, t, 1) +
        paperHill(w, y, long, t, -1) +
        put(PAPER_FOX, long * 0.24, y - t * 0.4 - 78 * k * 1.15, 1.15 * k) +
        put(PAPER_RABBIT, w - long * 0.34, y - t * 0.4 - 78 * k * 0.9, 0.9 * k) +
        `<rect y="${fx(y - 0.5)}" width="${fx(w)}" height="${fx(h - y + 1)}" style="fill:#7bae57"/>`
    ),
    'origami-cut'
  );
}

/** Mountains folded from pale paper, row in front of row, filling a box of `w` x `h` px. */
export function mountains(w, h) {
  const high = Math.min(h * 0.6, w * 0.5);
  const n = Math.max(2, Math.round(w / (high * 1.05)));
  const heights = [0.72, 1, 0.8, 0.92, 0.68];
  let art = '';
  for (let row = 0, y = h * 0.5 + high * 0.5; y < h + high * 0.6; row++, y += high * 0.55) {
    for (let i = -1; i <= n; i++) {
      const tall = heights[(i + 5 + row * 2) % 5] * high;
      art += paperMountain(((i + 0.5 + (row % 2) / 2) / n) * w, y, tall * 1.6, tall, (i + 3 + row) % 3);
    }
    // (the land at their feet, mostly behind the next row)
    art += `<rect y="${fx(y - 0.5)}" width="${fx(w)}" height="${fx(high * 0.6)}" style="fill:#d3dcf0"/>`;
  }
  return box(w, h, screen(art), 'origami-cut');
}

/** Strips of paper waves sliding past each other with a boat between them, filling a box of `w` x `h` px. */
export function waves(w, h) {
  const M = Math.max(Math.min(w * 1.7, h * 2.6), h * 1.4); // (what their sizes are parts of)
  const sea = h * 0.48;
  const step = M * 0.062;
  const n = Math.ceil((h - sea) / step);
  let out = '';
  for (let i = 0; i < n; i++) {
    out += paperWaves(
      w,
      sea + (i - 0.36) * step,
      M * 0.11,
      i < n - 1 ? step * 0.5 : h,
      M * (0.11 + i * 0.015),
      [...SEA_PAPERS, ['#4b7dc3', '#335fa7'], ['#416fb4', '#2b5296']][Math.min(i, 3 + (i % 2))],
      30 + i * 9,
      i % 2
    );
    if (!i) out += bobbing('red', w * 0.5, sea + step * 0.56, Math.min(M * 0.17, w * 0.4), 2.8);
  }
  return box(w, h, out, 'origami-cut');
}

/** The creased sheet, filling a box of `w` x `h` px. Another `seed` shades it another way. */
export const sheet = (w, h, seed = 77) =>
  box(
    w,
    h,
    el('origami-paper', { inset: '0' }) + screen(creasedSheet(seeded(seed), w, h, Math.min(w, h) * 0.5)),
    'origami-cut'
  );

/** Squares of coloured paper fluttering down through a box of `w` x `h` px. */
export function squares(w, h) {
  const r = seeded(6);
  const n = Math.round(8 + (5 * Math.max(w, h)) / Math.min(w, h));
  let out = '';
  for (let i = 0; i < n; i++) {
    const size = between(r, 7, 12);
    const d = between(r, 6, 10);
    const from = r() * 360;
    const [lt, mid] = WASHI[WASHI_NAMES[i % WASHI_NAMES.length]];
    out += el(
      'origami-flutter',
      {
        left: `${fx(((i * 0.618034) % 1) * 92)}cqw`,
        width: `${fx(size)}cqmin`,
        height: `${fx(size)}cqmin`,
        '--dx': `${fx(between(r, -14, 14))}cqmin`,
        '--r0': deg(from),
        '--r1': deg(from + 420),
        '--d': `${fx(d)}s`,
        '--delay': `${fx(-((i + r()) / n) * d)}s`,
      },
      `<svg viewBox="0 0 10 10"><polygon points="0,0 10,0 0,10" style="fill:${lt}"/><polygon points="10,0 10,10 0,10" style="fill:${mid}"/></svg>`
    );
  }
  return box(w, h, out, 'origami-cut');
}

// ---------------- how they're drawn ----------------

// Origami paper: each colour as [light, mid, dark], for the faces of a
// folded shape that catch the light, lie flat, or turn away.
const WASHI = {
  red: ['#f2705c', '#d7263d', '#a51c31'],
  indigo: ['#6c8ad6', '#34509f', '#243a78'],
  teal: ['#63cbbd', '#2a9d8f', '#1d7269'],
  gold: ['#f8d67c', '#e9b44c', '#be8829'],
  pink: ['#fbd0da', '#f4a6b8', '#d77e95'],
  plum: ['#b874b5', '#8e4585', '#682e61'],
  leaf: ['#acd964', '#7cb518', '#588a0e'],
  sky: ['#aee2f7', '#6cc5e9', '#3d9ac2'],
};

const WASHI_NAMES = Object.keys(WASHI);

/**
 * Flat faces: [[points, fill]...] as SVG polygons, with a hairline of the same
 * colour so no gaps show between them.
 */
function faces(list) {
  return list
    .map(
      ([pts, fill]) =>
        `<polygon points="${pts}" style="fill:${fill};stroke:${fill};stroke-width:.5;stroke-linejoin:round"/>`
    )
    .join('');
}

/** A paper crane seen from the side, flying left, in a 100 x 80 box. */
function crane(name) {
  const [lt, mid, dk] = WASHI[name];
  return (
    '<svg viewBox="0 0 100 80">' +
    faces([
      // the far wing, the tail, the neck and head, the body, the near wing
      ['40,54 58,54 34,7', dk],
      ['53,52 64,58 97,24', mid],
      ['53,52 59,50 97,24', lt],
      ['36,58 47,52 8,28', mid],
      ['36,58 40,58 8,28', dk],
      ['8,28 -1,38 14,34.4', dk],
      ['35,57 50,57 50,74', mid],
      ['50,57 65,57 50,74', dk],
      ['36,57.5 51,57.5 64,3', lt],
      ['51,57.5 64.5,57.5 64,3', mid],
    ]) +
    // creases
    '<path d="M51 57 64 3M35 57H65M50 57V74" style="fill:none;stroke:#fff;stroke-opacity:.45;stroke-width:.7"/>' +
    '</svg>'
  );
}

/** A paper boat in a 100 x 70 box. */
function boat(name) {
  const [lt, mid, dk] = WASHI[name];
  return (
    '<svg viewBox="0 0 100 70">' +
    faces([
      ['36,36 50,36 50,6', lt],
      ['50,36 64,36 50,6', mid],
      ['4,36 50,36 50,64 27,64', lt],
      ['50,36 96,36 73,64 50,64', mid],
      ['4,36 96,36 89,44 11,44', dk],
    ]) +
    '<path d="M50 6V64M11 44H89" style="fill:none;stroke:#fff;stroke-opacity:.45;stroke-width:.7"/>' +
    '</svg>'
  );
}

/** A pinwheel's head in a 100 x 100 box (centre 0 0): four folded sails round a pin. */
function pinwheel(a, b) {
  const [, midA, dkA] = WASHI[a];
  const [ltB, midB] = WASHI[b];
  let g = '';
  for (let k = 0; k < 4; k++) {
    g +=
      `<g transform="rotate(${k * 90})">` +
      faces([
        ['0,0 -46,-46 0,-46', midA],
        ['0,0 -23,-23 0,-46', dkA],
        ['0,0 0,-46 25,-25', ltB],
        ['0,0 25,-25 12,-12', midB],
      ]) +
      '</g>';
  }
  return `<svg viewBox="-50 -50 100 100">${g}<circle r="5" style="fill:#fff"/><circle r="2.6" style="fill:#c9b79a"/></svg>`;
}

/** A folded lucky star in a 100 x 100 box (centre 0 0): ten faces, light and dark by turns. */
function luckyStar(name) {
  const [lt, mid] = WASHI[name];
  const list = [];
  for (let i = 0; i < 10; i++) {
    const a0 = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const a1 = ((i + 1) / 10) * Math.PI * 2 - Math.PI / 2;
    const r0 = i % 2 ? 20 : 46;
    const r1 = i % 2 ? 46 : 20;
    list.push([
      `0,0 ${fx(Math.cos(a0) * r0)},${fx(Math.sin(a0) * r0)} ${fx(Math.cos(a1) * r1)},${fx(Math.sin(a1) * r1)}`,
      i % 2 ? mid : lt,
    ]);
  }
  return `<svg viewBox="-50 -50 100 100">${faces(list)}</svg>`;
}

/**
 * A string of cranes to hang from the top of the screen, `len` long in a
 * strip `w` wide: the thread, a crane every so often (facing left and right
 * by turns), a bead and a tassel at the end.
 */
function craneString(r, w, len, cw) {
  const n = Math.max(1, Math.floor((len - cw * 0.5) / (cw * 1.08))); // (as many as fit clear of each other)
  let g = `<path d="M${fx(w / 2)} 0V${fx(len - cw * 0.3)}" style="stroke:#b9a88c;stroke-width:${fx(Math.max(0.8, w * 0.012))}"/>`;
  const names = shuffled(r, WASHI_NAMES);
  for (let i = 0; i < n; i++) {
    const y = ((i + 0.55) / n) * (len - cw * 0.5);
    const flip = (i + (r() < 0.5 ? 1 : 0)) % 2 ? -1 : 1;
    // (each crane hangs by its back, tipped a little)
    g += `<g transform="translate(${fx(w / 2)} ${fx(y)}) rotate(${fx(between(r, -8, 8))}) scale(${fx((flip * cw) / 100)} ${fx(cw / 100)}) translate(-50 -46)">${crane(names[i % names.length]).replace(/<\/?svg[^>]*>/g, '')}</g>`;
  }
  const end = len - cw * 0.3;
  g +=
    `<circle cx="${fx(w / 2)}" cy="${fx(end)}" r="${fx(cw * 0.05)}" style="fill:#d7263d"/>` +
    `<path d="M${fx(w / 2)} ${fx(end)}v${fx(cw * 0.3)}M${fx(w / 2)} ${fx(end + cw * 0.04)}l${fx(-cw * 0.04)} ${fx(cw * 0.26)}M${fx(w / 2)} ${fx(end + cw * 0.04)}l${fx(cw * 0.04)} ${fx(cw * 0.26)}" style="fill:none;stroke:#d7263d;stroke-width:${fx(Math.max(0.8, cw * 0.016))};stroke-linecap:round"/>`;
  return `<svg viewBox="0 0 ${fx(w)} ${fx(len)}" style="overflow:visible">${g}</svg>`;
}

/**
 * A sheet of paper, `W` x `H` px, that has been folded into squares `g` px
 * across and smoothed flat again: its creases divide it into triangles, each
 * catching the light a little differently, and fibres run through it.
 */
function creasedSheet(r, W, H, g) {
  const cols = Math.ceil(W / g) + 1;
  const rows = Math.ceil(H / g) + 1;
  const x0 = (W - cols * g) / 2;
  const y0 = (H - rows * g) / 2;
  let tris = '';
  let creases = '';
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const x = x0 + i * g;
      const y = y0 + j * g;
      const c = [x + g / 2, y + g / 2];
      const corners = [
        [x, y],
        [x + g, y],
        [x + g, y + g],
        [x, y + g],
      ];
      for (let k = 0; k < 4; k++) {
        const a = corners[k];
        const b = corners[(k + 1) % 4];
        const shade = r();
        tris += `<polygon points="${fx(a[0])},${fx(a[1])} ${fx(b[0])},${fx(b[1])} ${fx(c[0])},${fx(c[1])}" style="fill:${shade < 0.5 ? '#8a7350' : '#fff'};fill-opacity:${fx(shade < 0.5 ? shade * 0.09 : (shade - 0.5) * 0.9)}"/>`;
      }
      creases += `M${fx(x)} ${fx(y)}l${fx(g)} ${fx(g)}M${fx(x + g)} ${fx(y)}l${fx(-g)} ${fx(g)}M${fx(x)} ${fx(y)}h${fx(g)}M${fx(x)} ${fx(y)}v${fx(g)}`;
    }
  }
  let fibres = '';
  for (let i = 0; i < Math.round((W * H * 14) / (g * g)); i++) {
    const len = g * between(r, 0.022, 0.083);
    const a = r() * Math.PI;
    fibres += `M${fx(r() * W)} ${fx(r() * H)}l${fx(Math.cos(a) * len)} ${fx(Math.sin(a) * len)}`;
  }
  return (
    tris +
    // each crease: a soft dark line with a line of light beside it
    `<path d="${creases}" style="fill:none;stroke:#7d6848;stroke-opacity:.1;stroke-width:${fx(Math.max(1, g * 0.0083))}"/>` +
    `<path transform="translate(1 1)" d="${creases}" style="fill:none;stroke:#fff;stroke-opacity:.75;stroke-width:${fx(Math.max(0.8, g * 0.0056))}"/>` +
    `<path d="${fibres}" style="fill:none;stroke:#b49f7c;stroke-opacity:.28;stroke-width:${fx(Math.max(0.6, g * 0.0042))};stroke-linecap:round"/>`
  );
}

/**
 * A mountain folded from pale paper, `w` px wide, its middle at x, its top at
 * `y - h` and its foot at y: a lit side, a side in shade and a cap of snow.
 * `tone` (0 to 2) picks its paper.
 */
function paperMountain(x, y, w, h, tone) {
  const [lit, shade] = [
    ['#e7ecf8', '#c3cee9'],
    ['#dfe6f6', '#b3c1e3'],
    ['#eef1fa', '#ccd5ee'],
  ][tone];
  const top = [x + w * 0.04, y - h];
  const L = [x - w / 2, y];
  const Rt = [x + w / 2, y];
  const foot = [x + w * 0.12, y]; // where the ridge between the two sides comes down
  // the point `t` of the way from a to b, and `down` px lower
  const at = (a, b, t, down = 0) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + down];
  // points as "x,y x,y" (for a polygon)
  const pts = (...list) => list.map((q) => `${fx(q[0])},${fx(q[1])}`).join(' ');
  const s1 = at(top, L, 0.3);
  const s2 = at(top, foot, 0.36);
  const s3 = at(top, Rt, 0.3);
  const cast = w * 0.022;
  return (
    // (the shadow it casts on the sheet)
    `<polygon points="${pts([L[0] + cast, L[1]], [top[0] + cast, top[1] + cast * 0.7], [Rt[0] + cast * 1.2, Rt[1]])}" style="fill:#6b5a3c;fill-opacity:.12"/>` +
    faces([
      [pts(L, top, foot), lit],
      [pts(foot, top, Rt), shade],
      [pts(s1, top, s2, at(s1, s2, 0.5, w * 0.022)), '#ffffff'],
      [pts(s2, top, s3, at(s2, s3, 0.5, w * 0.022)), '#e9eefb'],
    ])
  );
}

/** The sun: a round of pleated paper with a button in the middle, in a 100 x 100 box (centre 0 0). */
const PAPER_SUN = (() => {
  let pleats = '';
  const n = 32;
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2;
    const a1 = ((i + 1) / n) * Math.PI * 2;
    const r0 = i % 2 ? 48 : 44;
    const r1 = i % 2 ? 44 : 48;
    pleats += `<polygon points="0,0 ${fx(Math.cos(a0) * r0)},${fx(Math.sin(a0) * r0)} ${fx(Math.cos(a1) * r1)},${fx(Math.sin(a1) * r1)}" style="fill:${i % 2 ? '#f9dc8e' : '#f3c765'}"/>`;
  }
  return `<svg viewBox="-50 -50 100 100"><circle cx="1.5" cy="2" r="48" style="fill:#6b5a3c;fill-opacity:.13"/>${pleats}<circle r="9" style="fill:#fbe9b7"/><circle r="3" style="fill:#e9b44c"/></svg>`;
})();

/**
 * A strip of paper pleated into waves, its crests at `top`, `sh` px high, with
 * `below` px of plain paper under them, sliding sideways. It is two screens (W)
 * wide, a whole number of pleats of about `pleat` px, so one screen's slide
 * brings it back to where it began. `back`: it slides the other way.
 */
function paperWaves(W, top, sh, below, pleat, [lit, dark], secs, back) {
  const n = Math.max(4, Math.round((W * 2) / pleat)) & ~1; // (an even number: half of them cross one screen)
  const p = (W * 2) / n;
  let near = '';
  let far = '';
  for (let k = 0; k < n; k++) {
    const x = k * p;
    near += `M${fx(x)} ${fx(sh)}V${fx(sh * 0.42)}L${fx(x + p * 0.5)} 0V${fx(sh)}Z`;
    far += `M${fx(x + p * 0.5)} ${fx(sh)}V0L${fx(x + p)} ${fx(sh * 0.42)}V${fx(sh)}Z`;
  }
  return el(
    `origami-surface${back ? ' origami-rev' : ''}`,
    { top: `${fx(top)}px`, height: `${fx(sh + below)}px`, '--d': `${secs}s` },
    `<svg viewBox="0 0 ${fx(W * 2)} ${fx(sh + below)}" preserveAspectRatio="none"><path d="${near}" style="fill:${lit}"/><path d="${far}" style="fill:${dark}"/><rect y="${fx(sh - 0.5)}" width="${fx(W * 2)}" height="${fx(below + 1)}" style="fill:${dark}"/></svg>`
  );
}

// The sea's three papers, from the far strip to the near one: [lit side, side in shade].
const SEA_PAPERS = [
  ['#b9e6f5', '#8fd0ea'],
  ['#83c3e6', '#5ea6d4'],
  ['#5b8fd0', '#3f6fb8'],
];

/** A paper boat `s` px long in the colour `name`, bobbing, its middle at x and the water at y. */
const bobbing = (name, x, y, s, secs) =>
  el(
    'origami-bob',
    {
      left: `${fx(x - s / 2)}px`,
      top: `${fx(y - s * 0.52)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s * 0.7)}px`,
      '--d': `${fx(secs)}s`,
    },
    boat(name)
  );

// The folded animals' papers: [light, mid, dark].
const FOX_PAPER = ['#f9ae66', '#ee7f33', '#c55c1b'];

const RABBIT_PAPER = ['#ffffff', '#f3eff6', '#d8d2e2'];

/** A fox folded from orange paper, sitting, in an 80 x 78 box. */
const PAPER_FOX = faces([
  // its tail and the tail's tip, its back, its chest, and its face between two ears
  ['4,77 30,77 13,38', FOX_PAPER[2]],
  ['13,38 4,77 16,62', FOX_PAPER[1]],
  ['13,38 8.700,56 19,52', '#fff'],
  ['20,77 46,77 45,30', FOX_PAPER[1]],
  ['45,30 46,77 60,77 57,40', FOX_PAPER[0]],
  ['45,40 50,77 58,77 57,42', '#fdf3ea'],
  ['36,23 33,3 47,15', FOX_PAPER[2]],
  ['66,23 69,3 55,15', FOX_PAPER[2]],
  ['36,23 47,15 51,33', FOX_PAPER[0]],
  ['66,23 55,15 51,33', FOX_PAPER[1]],
  ['47,15 55,15 51,33', FOX_PAPER[1]],
  ['36,23 51,33 51,49', '#fff'],
  ['66,23 51,33 51,49', '#e6e3ea'],
  ['48,43.500 54,43.500 51,49', '#2a2833'],
  ['41.300,31.300 43.600,26.800 46,31.900', '#2a2833'],
  ['60.700,31.300 58.400,26.800 56,31.900', '#2a2833'],
]);

/** A rabbit folded from white paper, looking left, in an 80 x 78 box. */
const PAPER_RABBIT = faces([
  ['33,31 37,1 43,33', RABBIT_PAPER[2]],
  ['36,27 37.500,8 40.500,30', '#f4a6b8'],
  ['24,33 21,2 34,30', RABBIT_PAPER[0]],
  ['25.500,28 23.500,11 30.500,28', '#fbd0da'],
  ['31,45 53,34 49,77 27,77', RABBIT_PAPER[0]],
  ['53,34 73,60 71,77 49,77', RABBIT_PAPER[1]],
  ['49,77 54,55 70,58 71,77', RABBIT_PAPER[2]],
  ['69,63 79,58 77,71', RABBIT_PAPER[0]],
  ['12,43 25,29 30,52', RABBIT_PAPER[0]],
  ['25,29 43,33 30,52', RABBIT_PAPER[1]],
  ['43,33 40,49 30,52', RABBIT_PAPER[2]],
  ['12,43 16,42 15,46', '#f4a6b8'],
  ['23,38 27,37 26,41.500', '#2a2833'],
]);

/** A fir tree folded from three sheets of green, in a 60 x 88 box. */
const PAPER_FIR = faces([
  ['27,70 33,70 33,87 27,87', '#a07a4e'],
  ['30,34 3,76 30,70', '#7cc06a'],
  ['30,34 57,76 30,70', '#4f9d55'],
  ['30,17 8,54 30,49', '#8fcd78'],
  ['30,17 52,54 30,49', '#5dab5d'],
  ['30,2 13,33 30,29', '#a4d98a'],
  ['30,2 47,33 30,29', '#6cb867'],
]);

/** A whale folded from blue paper, swimming to the right, in a 120 x 70 box. */
const PAPER_WHALE = faces([
  ['20,36 1,12 24,22', '#3f5cae'],
  ['20,36 24,22 42,5', '#6c8ad6'],
  ['20,36 46,15 58,41', '#5674c4'],
  ['46,15 92,13 58,41', '#7d99de'],
  ['92,13 115,31 112,39 58,41', '#6683cf'],
  ['58,41 112,39 97,57', '#f6f8fe'],
  ['58,41 97,57 56,60', '#dde5f7'],
  ['20,36 58,41 56,60', '#c6d2ee'],
  ['62,47 84,49 60,69', '#4a68b8'],
  ['95.500,31.500 98,28.800 100.500,31.500 98,34.200', '#1f2a4d'],
]);

/** A cloud of pleated paper, in a 100 x 48 box: three fans in a row along a flat foot. */
const PAPER_CLOUD = (() => {
  let shadow = '';
  let fans = '';
  for (const [cx, q, n] of [
    [25, 18, 8],
    [76, 19, 8],
    [50, 30, 12],
  ]) {
    const rim = Array.from({ length: n + 1 }, (_, i) =>
      go(cx, 40, -90 + (i * 180) / n, q * (i % 2 ? 1 : 0.94)).map(fx)
    );
    shadow += `<polygon points="${rim.map(([x, y]) => `${fx(x + 1.4)},${fx(y + 2.2)}`).join(' ')}"/>`;
    fans += faces(rim.slice(1).map((p, i) => [`${cx},40 ${rim[i]} ${p}`, i % 2 ? '#dfe8f6' : '#fdfeff']));
  }
  return `<svg viewBox="0 0 100 48"><g style="fill:#6b5a3c;opacity:.13">${shadow}</g>${fans}</svg>`;
})();

/** A hill folded from green paper, `w` px wide and `t` tall, its foot at y: from the left edge x going right (way 1), or from the right edge going left (-1). */
function paperHill(x, y, w, t, way) {
  /** A corner of its folds, in parts of its width and height. */
  const at = (u, v) => `${fx(x + way * u * w)},${fx(y - v * t)}`;
  const lit =
    way > 0 ? ['#c5e39a', '#a8d17c', '#8fbf66', '#7bae57'] : ['#b9dc8e', '#c9e6a0', '#9dcb74', '#86b75e'];
  return faces([
    [`${at(0, 0)} ${at(0, 0.8)} ${at(0.38, 0.4)}`, lit[2]],
    [`${at(0, 0.8)} ${at(0.32, 1)} ${at(0.38, 0.4)}`, lit[0]],
    [`${at(0.32, 1)} ${at(0.68, 0.62)} ${at(0.38, 0.4)}`, lit[1]],
    [`${at(0.68, 0.62)} ${at(1, 0)} ${at(0.38, 0.4)}`, lit[2]],
    [`${at(1, 0)} ${at(0, 0)} ${at(0.38, 0.4)}`, lit[3]],
  ]);
}

/** A drawing that keeps still, seen through this viewBox. */
const picture = (drawing, view) =>
  `<svg class="origami-full" width="100%" height="100%" viewBox="${view}">${drawing}</svg>`;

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
 * A <div> of a scene, as HTML (origami.css places it absolutely). `cls`: its classes;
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
const screen = (inner, cls = 'origami-full') =>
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
/** An SVG in the scene's own pixels, but only its part from `top` down to `bottom`: the phone needn't keep a picture of the rest. */
const strip = (W, H, inner, top, bottom = H) => {
  const y = Math.max(0, Math.floor(top));
  const h = Math.ceil(bottom) - y;
  return `<svg style="position:absolute;left:0;top:${y}px;width:100%;height:${h}px" viewBox="0 ${y} ${fx(W)} ${h}" preserveAspectRatio="none">${inner}</svg>`;
};
/** A point `d` away from (x, y) in direction `a` (degrees, 0 is up, clockwise). */
function go(x, y, a, d) {
  return [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];
}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="origami ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#fdfaf3, #fbf5ea 60%, #f6eedf)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'crane', name: { en: 'Paper crane', es: 'Grulla de papel' }, draw: (s) => paperCrane(s) },
  { id: 'pinwheel', name: { en: 'Pinwheel', es: 'Molinillo de papel' }, draw: (s) => pinwheelOnStick(s) },
  { id: 'fox', name: { en: 'Paper fox', es: 'Zorro de papel' }, draw: (s) => fox(s) },
  {
    id: 'mountains',
    name: { en: 'Paper mountains', es: 'Montañas de papel' },
    fills: true,
    wide: true,
    draw: (w, h) => mountains(w, h),
  },
  { id: 'whale', name: { en: 'Paper whale', es: 'Ballena de papel' }, draw: (s) => whale(s) },
  { id: 'rabbit', name: { en: 'Paper rabbit', es: 'Conejo de papel' }, draw: (s) => rabbit(s) },
  { id: 'boat', name: { en: 'Paper boat', es: 'Barco de papel' }, draw: (s) => paperBoat(s) },
  {
    id: 'string',
    name: { en: 'String of cranes', es: 'Guirnalda de grullas' },
    fills: true,
    draw: (w, h) => stringOfCranes(w, h),
  },
  {
    id: 'hills',
    name: { en: 'Paper hills', es: 'Colinas de papel' },
    fills: true,
    wide: true,
    draw: (w, h) => hills(w, h),
  },
  { id: 'sun', name: { en: 'Pleated sun', es: 'Sol plisado' }, draw: (s) => paperSun(s) },
  { id: 'cloud', name: { en: 'Pleated cloud', es: 'Nube plisada' }, draw: (s) => paperCloud(s) },
  { id: 'star', name: { en: 'Lucky star', es: 'Estrella de la suerte' }, draw: (s) => star(s) },
  {
    id: 'waves',
    name: { en: 'Paper waves', es: 'Olas de papel' },
    fills: true,
    wide: true,
    draw: (w, h) => waves(w, h),
  },
  { id: 'fir', name: { en: 'Paper tree', es: 'Árbol de papel' }, draw: (s) => fir(s) },
  {
    id: 'sheet',
    name: { en: 'Creased paper', es: 'Papel plegado' },
    fills: true,
    draw: (w, h) => sheet(w, h),
  },
  {
    id: 'squares',
    name: { en: 'Falling squares', es: 'Cuadrados cayendo' },
    fills: true,
    draw: (w, h) => squares(w, h),
  },
];
