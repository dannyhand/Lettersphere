/*! Dunes, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A desert in the morning: a pale sun, mesas on the horizon, dune after dune, a
// line of camels crossing far off, cacti, birds, sand blowing off the crests,
// and a tumbleweed. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and dunes.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="dunes.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, camel } from './dunes.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = camel(160); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, camel, camelCaravan, saguaro, pricklyPear,
// rollingTumbleweed, flatMesa, sun, sandDunes, bird, sandOnTheWind.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(71), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="dunes dunes-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px">${drawing}</div>`,
    n
  );
}

/** Dunes: a desert in the morning: a big pale sun, mesas far off, dune after dune, cacti, and a line of camels. */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const hz = H * 0.4; // the horizon
  const sun = [W * 0.2, H * 0.15];
  let art =
    '<defs>' +
    `<radialGradient id="dunes-sun" cx="${fx(sun[0])}" cy="${fx(sun[1])}" r="${fx(Math.max(W, H) * 0.6)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff7da" stop-opacity=".95"/><stop offset=".25" stop-color="#ffe9b5" stop-opacity=".5"/><stop offset="1" stop-color="#ffe9b5" stop-opacity="0"/></radialGradient>` +
    '</defs>' +
    `<rect width="${fx(W)}" height="${fx(H)}" style="fill:url(#dunes-sun)"/>` +
    `<circle cx="${fx(sun[0])}" cy="${fx(sun[1])}" r="${fx(M * 0.085)}" style="fill:#fffbe9"/>`;
  // flat-topped mesas on the horizon, pale with distance
  for (const [cx, w, hgt] of [
    [W * 0.62, M * 0.3, M * 0.085],
    [W * 0.86, M * 0.2, M * 0.06],
    [W * 0.42, M * 0.12, M * 0.04],
  ])
    art += mesa(cx, hz + 2, w, hgt);
  const layers = duneRows(hz, H, M);
  art += duneLayers(r, W, H, layers);
  // wind ripples in the nearest sand
  for (let i = 0; i < 12; i++) {
    const y = H * (0.87 + (i + r() * 0.8) * 0.01);
    const x = W * (-0.1 + ((i * 0.618034) % 1) * 1.05);
    const w = M * between(r, 0.2, 0.45);
    art += `<path d="M${fx(x)} ${fx(y)}q${fx(w / 4)} ${fx(-M * 0.012)} ${fx(w / 2)} 0t${fx(w / 2)} 0" style="fill:none;stroke:#b98049;stroke-opacity:.35;stroke-width:${fx(Math.max(1, M * 0.004))};stroke-linecap:round"/>`;
  }
  let h =
    el('dunes-glow', { background: 'linear-gradient(#bfe0ec, #e7ecdf 24%, #fbe7c4 40%, #f3d9b4)' }) +
    screen(art);
  // the sun's glow, breathing slowly
  h += el('dunes-sunglow', {
    left: `${fx(sun[0])}px`,
    top: `${fx(sun[1])}px`,
    width: `${fx(M * 0.5)}px`,
    height: `${fx(M * 0.5)}px`,
  });
  // two birds soaring on the warm air
  for (let i = 0; i < 2; i++) {
    h += el(
      'dunes-shape dunes-float',
      {
        left: `${fx(between(r, 45, 80))}%`,
        top: `${fx(between(r, 6, 22))}%`,
        width: `${fx(5 + i * 2)}cqmin`,
        height: `${fx((5 + i * 2) * 0.35)}cqmin`,
        '--dx': `${fx(between(r, -30, -14))}cqmin`,
        '--dy': `${fx(between(r, -4, 6))}cqmin`,
        '--d': `${fx(between(r, 16, 24))}s`,
        '--delay': `${fx(-r() * 20)}s`,
      },
      SOARER
    );
  }
  // a line of camels crossing the far ridge, very slowly
  h += caravan(4, M * 0.05, hz, W, M, 150);
  // wisps of sand blowing off the crests
  for (let i = 0; i < 7; i++) {
    const L = layers[1 + (i % 3)];
    h += el('dunes-wisp', {
      left: `${fx(between(r, 0, 80))}%`,
      top: `${fx(L.base - L.amp * between(r, 0.2, 1.1))}px`,
      width: `${fx(between(r, 14, 26))}cqmin`,
      '--d': `${fx(between(r, 5, 9))}s`,
      '--delay': `${fx(-r() * 9)}s`,
    });
  }
  // cacti near the edges (clear of the crossword and the wheel), swaying a hair
  const spots = [
    [W * 0.07, H * 0.8, M * 0.2],
    [W * 0.93, H * 0.64, M * 0.15],
  ];
  /** A shadow on the sand, `rx` wide each way, its middle at (x, y). */
  const shade = (x, y, rx) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.13}" style="fill:#a8713f;fill-opacity:.35"/>`;
  for (const [x, y, s] of spots) {
    h += el(
      'dunes-cactus',
      {
        left: `${fx(x - s * 0.25)}px`,
        top: `${fx(y - s)}px`,
        width: `${fx(s * 0.5)}px`,
        height: `${fx(s)}px`,
      },
      `<svg viewBox="0 0 40 84" style="overflow:visible">${shade(26, 83, 20)}${cactus('#6f9a67', '#4f7a51')}</svg>`
    );
  }
  const pear = M * 0.13;
  h += el(
    'dunes-cactus',
    {
      left: `${fx(W * 0.8 - pear / 2)}px`,
      top: `${fx(H * 0.93 - pear * 0.87)}px`,
      width: `${fx(pear)}px`,
      height: `${fx(pear * 0.87)}px`,
    },
    `<svg viewBox="0 0 60 52" style="overflow:visible">${shade(35, 50.5, 20)}${PRICKLY_PEAR}</svg>`
  );
  // a tumbleweed bowling across the foreground now and then
  h += el(
    'dunes-roll',
    {
      top: `${fx(H * 0.9 - M * 0.07)}px`,
      width: `${fx(M * 0.07)}px`,
      height: `${fx(M * 0.07)}px`,
      '--d': '34s',
    },
    `<div class="dunes-spin" style="--sd:2.4s">${tumbleweed(r)}</div>`
  );
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. A gust: sand
 * streams across the screen and tumbleweeds bowl through.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.dunes-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 3);
  const layer = document.createElement('div');
  layer.className = 'dunes-win';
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

/** Win: a gust: sand streams across, tumbleweeds bowl through (the camels hurry, the wisps fly). */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  let h = '';
  for (let i = 0; i < 46; i++) {
    const long = i % 3 === 0;
    h += el('dunes-gust dunes-grain', {
      top: `${fx(between(r, 20, 98))}%`,
      width: `${fx(long ? between(r, 8, 18) : between(r, 0.6, 1.3))}cqmin`,
      height: `${fx(long ? 0.4 : between(r, 0.6, 1.3))}cqmin`,
      '--dy': `${fx(between(r, -10, 8))}cqh`,
      '--t': `${fx(r() * 2.2)}s`,
      '--d': `${fx(between(r, 1, 1.9))}s`,
    });
  }
  for (let i = 0; i < 5; i++) {
    const s = M * between(r, 0.07, 0.12);
    h += el(
      'dunes-gust',
      {
        top: `${fx(H * between(r, 0.5, 0.92) - s)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        '--dy': `${fx(between(r, -4, 4))}cqh`,
        '--t': `${fx(r() * 1.6)}s`,
        '--d': `${fx(between(r, 1.8, 2.6))}s`,
      },
      `<div class="dunes-spin" style="--sd:${fx(between(r, 0.5, 0.8))}s">${tumbleweed(r)}</div>`
    );
  }
  return h;
}

// ---------------- one thing at a time ----------------

/** A camel, `size` px long, walking where it is. */
export const camel = (size) => box(size, size, camelAt(0, size * 0.12, size * 0.75, 1.7, 0));

/** Four camels crossing a ridge of sand, over and over, filling a box of `w` x `h` px. */
export function camelCaravan(w, h) {
  const n = 4;
  const ch = Math.min(h * 0.44, w * 0.2); // how tall a camel is
  const y = h / 2 + ch * 0.55; // the sand
  const pace = 1.7; // seconds a step takes
  const long = ((ch * 40) / 30) * 1.25 * n;
  // as fast as their feet carry them (see caravan())
  const reach = 2 * CAMEL_LEG * ch * Math.tan((CAMEL_SWING * Math.PI) / 180);
  const cross = ((w + long) * pace) / (2 * reach);
  let camels = '';
  for (let i = 0; i < n; i++)
    camels += camelAt((long / n) * i, i % 2 ? ch * 0.03 : 0, ch, pace, pace * i * 0.29);
  const ridge = [
    { base: y, amp: ch * 0.03, n: 3, light: '#f3d9b4' },
    { base: y + ch * 0.62, amp: ch * 0.12, n: 2, light: '#f0cc9b', dark: '#dcae7d' },
  ];
  return box(
    w,
    h,
    screen(duneLayers(seeded(4), w, h + ch, ridge)) +
      el(
        'dunes-walk',
        {
          top: `${fx(y - ch * 0.93)}px`,
          width: `${fx(long)}px`,
          height: `${fx(ch)}px`,
          '--d': `${fx(cross)}s`,
          '--delay': `${fx(-cross * 0.62)}s`,
        },
        camels
      ),
    'dunes-cut'
  );
}

/** A saguaro cactus, `size` px tall. */
export const saguaro = (size) =>
  standing(
    size,
    0.476,
    '0 0 40 84',
    `<ellipse cx="22" cy="82.6" rx="17" ry="2.2" style="fill:#a8713f;fill-opacity:.35"/>${cactus('#6f9a67', '#4f7a51')}`
  );

/** A prickly pear in fruit, `size` px across. */
export const pricklyPear = (size) =>
  standing(
    size * 0.98,
    1.11,
    '1 0 58 52',
    `<ellipse cx="33" cy="50.4" rx="20" ry="2.2" style="fill:#a8713f;fill-opacity:.35"/>${PRICKLY_PEAR}`
  );

/** A tumbleweed, `size` px across, rolling where it is. Another `seed` tangles it another way. */
export const rollingTumbleweed = (size, seed = 71) =>
  box(
    size,
    size,
    el(
      'dunes-hop',
      {
        left: `${fx(size * 0.06)}px`,
        top: `${fx(size * 0.09)}px`,
        width: `${fx(size * 0.88)}px`,
        height: `${fx(size * 0.88)}px`,
      },
      `<div class="dunes-spin" style="--sd:3.6s">${tumbleweed(seeded(seed))}</div>`
    )
  );

/** A flat-topped mesa, `size` px across. */
export const flatMesa = (size) =>
  box(
    size,
    size,
    screen(
      `<ellipse cx="${fx(size / 2)}" cy="${fx(size * 0.68)}" rx="${fx(size * 0.5)}" ry="${fx(size * 0.045)}" style="fill:#f0cc9b"/>` +
        mesa(size / 2, size * 0.69, size * 0.94, size * 0.34)
    )
  );

/** The morning sun, `size` px across, its glow breathing. */
export const sun = (size) =>
  box(
    size,
    size,
    el('dunes-halo', { left: '0', top: '0', width: `${fx(size)}px`, height: `${fx(size)}px` }) +
      screen(
        `<circle cx="${fx(size / 2)}" cy="${fx(size / 2)}" r="${fx(size * 0.24)}" style="fill:#fffbe9"/>`
      )
  );

/** Dune after dune, filling a box of `w` x `h` px. Another `seed` piles them another way. */
export function sandDunes(w, h, seed = 71) {
  const hz = h * 0.16;
  return box(
    w,
    h,
    screen(duneLayers(seeded(seed), w, h, duneRows(hz, h, Math.min(w, h * 1.4)))),
    'dunes-cut'
  );
}

/** A bird soaring, `size` px across. */
export const bird = (size) =>
  box(
    size,
    size,
    el(
      'dunes-soar',
      {
        left: `${fx(size * 0.05)}px`,
        top: `${fx(size * 0.32)}px`,
        width: `${fx(size * 0.9)}px`,
        height: `${fx(size * 0.315)}px`,
      },
      SOARER
    )
  );

/** Sand on the wind, streaming across a box of `w` x `h` px. */
export function sandOnTheWind(w, h) {
  const r = seeded(8);
  const n = Math.round(20 + (8 * Math.max(w, h)) / Math.min(w, h));
  let grains = '';
  for (let i = 0; i < n; i++) {
    const long = i % 3 === 0;
    const d = between(r, 1.8, 3.4);
    grains += el('dunes-grain dunes-stream', {
      top: `${fx(((i * 0.618034) % 1) * 96 + 2)}cqh`,
      width: `${fx(long ? between(r, 18, 36) : between(r, 1.4, 2.8))}cqmin`,
      height: `${fx(long ? 0.8 : between(r, 1.4, 2.8))}cqmin`,
      '--dy': `${fx(between(r, -12, 8))}cqh`,
      '--d': `${fx(d)}s`,
      '--delay': `${fx(-r() * d)}s`,
    });
  }
  return box(w, h, grains, 'dunes-cut');
}

// ---------------- how they're drawn ----------------

/** A smooth line through points [[x, y]...], as the middle of an SVG path (no "M"). */
function curve(pts) {
  let d = '';
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const mx = (x0 + x1) / 2;
    d += `C${fx(mx)} ${fx(y0)} ${fx(mx)} ${fx(y1)} ${fx(x1)} ${fx(y1)}`;
  }
  return d;
}

/** A camel seen from the side, in a 40 x 30 box, facing right, with a blanket on its hump: everything but its legs. */
const CAMEL =
  '<path d="M7.8 12.6C6 14 5.7 16.4 6.1 18.4" style="fill:none;stroke:#8d5f43;stroke-width:.9;stroke-linecap:round"/><path d="M6.1 17.6C6.9 18.6 7 20 6.4 21.2 5.6 20.2 5.4 18.8 6.1 17.6Z" style="fill:#6d4631"/>' +
  '<path d="M7.4 13.6C7.6 10.8 9.6 9.6 12 9 13.6 5.2 16.2 2.6 18.4 2.8 20.8 3 22.4 6.4 24 9.2 25.4 10.6 26.8 10.9 27.8 10.4 29.7 9.5 30.2 7.2 30.9 4.6 31.3 3.1 32 2 33.4 1.7 33.4 1.1 33.8.6 34.3.7 34.7.9 34.7 1.4 34.5 1.8 36 2 38 2.8 38.9 3.8 39.4 4.5 39 5.4 38.2 5.5 36.8 5.7 35.4 5.6 34.3 5.6 33.7 7.9 33.4 10.8 32 13.4 30.6 15.9 28.4 17.5 26.2 18.2 21 19.8 14.6 19.4 10.4 17.8 8.4 17 7.2 15.6 7.4 13.6Z" style="fill:#9b6b4c"/>' +
  // the blanket: a band across it, and a fringe
  '<path d="M12.4 8.8C14 5 16.4 2.7 18.4 2.8 20.8 3 22.4 6.2 23.9 9L24.5 14.6H11.7Z" style="fill:#b9493a"/><path d="M12 11.4H24.2L24.5 13.4H11.8Z" style="fill:#f0c765"/><path d="M12.6 14.6v1.3M14.6 14.6v1.3M16.6 14.6v1.3M18.6 14.6v1.3M20.6 14.6v1.3M22.6 14.6v1.3" style="stroke:#f0c765;stroke-width:.7"/>' +
  // the shut, long-lashed eye, and the mouth
  '<path d="M34.9 3.3 35.8 3.5M36.9 4.9 38.7 4.8" style="stroke:#4c2f20;stroke-width:.45;stroke-linecap:round"/>';

// Its legs, in the same box, as two pairs: a back leg and a front leg each, the far side's first.
// A camel paces: both legs of one side step together, then both of the other.
const CAMEL_LEGS = [
  'M12.8 16C12.6 18.6 13 20.4 12.9 22.2L12.4 28.2C11.9 28.5 11.8 29.2 12 29.6H15C15.1 28.9 14.8 28.4 14.3 28.2L14.8 22.4C15.6 20.6 16.6 18.6 16.4 16ZM22.4 16C22.6 18.6 22.5 20.6 22.6 22.2L22.4 28.2C22 28.5 21.9 29.2 22 29.6H25C25.1 28.9 24.8 28.4 24.3 28.2L24.5 22.4C25.2 20.4 26 18.6 25.8 16Z',
  'M8.2 14.5C8 18 8.6 20.4 8.5 22.2L7.9 28.2C7.4 28.5 7.3 29.2 7.5 29.6H10.6C10.7 28.9 10.3 28.4 9.9 28.2L10.5 22.4C11.4 20.6 13 18.4 13.2 15.5ZM25.4 16C25.7 18.6 25.6 20.6 25.7 22.2L25.6 28.2C25.2 28.5 25.1 29.2 25.2 29.6H28.3C28.4 28.9 28 28.4 27.5 28.2L27.7 22.4C28.4 20.2 30 17.8 30.2 14.8Z',
];

// Where the legs join the body (down the box), how far they swing each way
// (degrees), and how long they are (as a part of the camel's height).
const CAMEL_HIP = 17 / 30;

const CAMEL_SWING = 15;

const CAMEL_LEG = 12 / 30;

/** A saguaro cactus standing in a 40 x 80 box. */
function cactus(light, dark) {
  // one arm: a thick rounded line along the path `d` (out from the trunk, then
  // up)
  const arm = (d) => `<path d="${d}" style="fill:none;stroke:${light};stroke-width:7;stroke-linecap:round"/>`;
  return (
    arm('M20 52H8V34') +
    arm('M20 44H33V26') +
    `<rect x="14" y="6" width="12" height="76" rx="6" style="fill:${light}"/>` +
    `<path d="M22 8v72M30.5 28v14M10.5 36v14" style="stroke:${dark};stroke-width:2.2;stroke-linecap:round;fill:none"/>` +
    `<path d="M17.5 10v70" style="stroke:#fff;stroke-opacity:.18;stroke-width:1.6;stroke-linecap:round;fill:none"/>`
  );
}

/** A prickly pear: flat round pads growing out of each other, some with a pink fruit, in a 60 x 52 box. */
const PRICKLY_PEAR = (() => {
  // [middle x, y, half its width, half its height, how far it leans, dark?], from the back to the front
  const pads = [
    [42.6, 22.6, 7.4, 10, 32, true],
    [17, 22.2, 6.8, 9.4, -34, true],
    [30.2, 16.4, 6.6, 8.6, 4, false],
    [30, 37, 10, 14, 0, false],
  ];
  // [the pad's number, how far round its top (degrees)]
  const fruit = [
    [0, 14],
    [0, -26],
    [1, 22],
    [1, -14],
    [2, 24],
    [2, -16],
  ];
  return (
    fruit
      .map(([n, a]) => {
        const [x, y, rx, ry, turn] = pads[n];
        return `<ellipse cx="0" cy="${fx(-ry - 1)}" rx="1.7" ry="2.5" transform="translate(${x} ${y}) rotate(${turn + a})" style="fill:#d9577a"/>`;
      })
      .join('') +
    pads
      .map(([x, y, rx, ry, turn, far]) => {
        let spines = '';
        for (const [a, b] of [
          [-0.5, -0.45],
          [0.1, -0.62],
          [0.52, -0.2],
          [-0.1, -0.1],
          [-0.55, 0.15],
          [0.3, 0.32],
          [-0.2, 0.5],
        ])
          spines += `M${fx(a * rx - 0.6)} ${fx(b * ry - 0.6)}l1.2 1.2M${fx(a * rx + 0.6)} ${fx(b * ry - 0.6)}l-1.2 1.2`;
        return `<g transform="translate(${x} ${y}) rotate(${turn})"><ellipse rx="${rx}" ry="${ry}" style="fill:${far ? '#5f8b5c' : '#6f9a67'}"/><path d="M${fx(rx * 0.3)} ${fx(-ry * 0.95)}A${rx} ${ry} 0 0 1 ${fx(rx * 0.3)} ${fx(ry * 0.95)}Q${fx(rx * 0.95)} 0 ${fx(rx * 0.3)} ${fx(-ry * 0.95)}Z" style="fill:#4f7a51;fill-opacity:.55"/><path d="${spines}" style="stroke:#dfe9bd;stroke-width:.55;stroke-linecap:round"/></g>`;
      })
      .join('')
  );
})();

/** A tumbleweed: a ball of dry twigs, each curling round it, in a 40 x 40 box. */
function tumbleweed(r) {
  const twigs = ['', ''];
  for (let i = 0; i < 30; i++) {
    // part of the way round a ring that leans its own way, all within the ball
    const lean = r() * Math.PI;
    const wide = between(r, 13, 18.4);
    const narrow = wide * between(r, 0.12, 0.95);
    const from = r() * Math.PI * 2;
    const far = between(r, 2, 4.4);
    /** The point a turns round that ring. */
    const at = (a) => {
      const [x, y] = [Math.cos(a) * wide, Math.sin(a) * narrow];
      return `${fx(20 + x * Math.cos(lean) - y * Math.sin(lean))} ${fx(20 + x * Math.sin(lean) + y * Math.cos(lean))}`;
    };
    twigs[i % 2] +=
      `M${at(from)}A${fx(wide)} ${fx(narrow)} ${fx((lean * 180) / Math.PI)} ${far > Math.PI ? 1 : 0} 1 ${at(from + far)}`;
  }
  return `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16.5" style="fill:#a47e4e;fill-opacity:.22"/><g style="fill:none;stroke-width:1.1;stroke-linecap:round"><path d="${twigs[0]}" style="stroke:#8a653b"/><path d="${twigs[1]}" style="stroke:#b28c5a"/></g></svg>`;
}

/** A soaring bird seen from far below, in a 40 x 14 box. */
const SOARER =
  '<svg viewBox="0 0 40 14"><path d="M1 3C8 3 14 6 20 11C26 6 32 3 39 3C32 6 26 9 20 13.5C14 9 8 6 1 3Z" style="fill:#7a563e"/></svg>';

/** A flat-topped mesa, `w` px wide and `hgt` px high, its middle at x and its foot at y: a sunlit side, a side in shadow, and layers of rock. */
function mesa(x, y, w, hgt) {
  /** Across it (-0.5 to 0.5) and up it (0 to 1), in px. */
  const at = (a, b) => `${fx(x + a * w)} ${fx(y - b * hgt)}`;
  return (
    `<path d="M${at(-0.5, 0)}L${at(-0.36, 0.55)} ${at(-0.3, 1)} ${at(0.26, 1)} ${at(0.34, 0.5)} ${at(0.5, 0)}Z" style="fill:#e8c9ad"/>` +
    `<path d="M${at(-0.345, 0.66)}L${at(0.07, 0.66)} ${at(0.075, 0.55)} ${at(-0.36, 0.55)}ZM${at(-0.313, 0.9)}L${at(0.054, 0.9)} ${at(0.056, 0.84)} ${at(-0.321, 0.84)}Z" style="fill:#f2d9c0"/>` +
    `<path d="M${at(0.05, 1)}L${at(0.26, 1)} ${at(0.34, 0.5)} ${at(0.5, 0)} ${at(0.12, 0)}Z" style="fill:#dcb698"/>` +
    `<path d="M${at(0.074, 0.66)}L${at(0.314, 0.66)} ${at(0.332, 0.55)} ${at(0.082, 0.55)}ZM${at(0.057, 0.9)}L${at(0.276, 0.9)} ${at(0.286, 0.84)} ${at(0.061, 0.84)}Z" style="fill:#e3c0a4"/>`
  );
}

/**
 * Dune after dune from the horizon (hz) down, far to near. Each layer is a line
 * of crests; every crest has a sunlit side and, to its right, a face in shadow.
 */
function duneLayers(r, W, H, layers) {
  let art = '';
  layers.forEach((L, li) => {
    // valleys and peaks in turn, from past the left edge to past the right
    const pts = [];
    const steps = L.n * 2;
    const off = between(r, 0, 0.6);
    for (let i = -1; i <= steps + 1; i++) {
      const peak = (i + li) % 2 === 0;
      pts.push([((i + off) / steps) * W, L.base + (peak ? -L.amp : L.amp) * between(r, 0.6, 1), peak]);
    }
    art += `<path d="M${fx(pts[0][0])} ${fx(pts[0][1])}${curve(pts)}V${fx(H)}H${fx(pts[0][0])}Z" style="fill:${L.light}"/>`;
    if (!L.dark) return; // (the far ridge is too distant for shadows)
    for (let i = 0; i < pts.length - 1; i++) {
      if (!pts[i][2]) continue;
      const [px, py] = pts[i];
      const [vx, vy] = pts[i + 1];
      // the face runs down and away at the same slant on every screen: its
      // foot is half as far left of the crest as it is below it
      const drop = (H - L.base) * 0.75 + L.amp;
      art += `<path d="M${fx(px)} ${fx(py)}${curve([pts[i], pts[i + 1]])}L${fx(vx + drop * 0.25)} ${fx(vy + drop)}H${fx(px - drop * 0.5)}Q${fx(px + drop * 0.12)} ${fx(py + drop * 0.45)} ${fx(px)} ${fx(py)}Z" style="fill:${L.dark};fill-opacity:.8"/>`;
    }
  });
  return art;
}

/** How the four layers of dunes sit under the horizon (hz). M sets how high their crests are. */
const duneRows = (hz, H, M) => [
  { base: hz, amp: M * 0.006, n: 3, light: '#f3d9b4' },
  { base: hz + (H - hz) * 0.16, amp: M * 0.04, n: 3, light: '#f0cc9b', dark: '#dcae7d' },
  { base: hz + (H - hz) * 0.38, amp: M * 0.055, n: 2, light: '#ebbf85', dark: '#d19c66' },
  { base: hz + (H - hz) * 0.66, amp: M * 0.07, n: 2, light: '#e6b272', dark: '#c58a52' },
];

/** One camel, `ch` px tall, its left and top at (x, y), taking a step every `pace` seconds, `late` seconds into it. */
function camelAt(x, y, ch, pace, late) {
  const legs = CAMEL_LEGS.map(
    (d, pair) =>
      `<svg class="dunes-leg" viewBox="0 0 40 30" style="--a:${CAMEL_SWING}deg;--hip:${fx(CAMEL_HIP * 100)}%;--d:${fx(pace)}s;--delay:${fx(-late - pair * pace * 0.5)}s"><path d="${d}" style="fill:${pair ? '#9b6b4c' : '#7c513a'}"/></svg>`
  );
  return `<i class="dunes-camel" style="left:${fx(x)}px;top:${fx(y)}px;width:${fx((ch * 40) / 30)}px;height:${fx(ch)}px">${legs[0]}<svg viewBox="0 0 40 30">${CAMEL}</svg>${legs[1]}</i>`;
}

/** n camels in a line, `ch` px tall, crossing `W` px in `cross` seconds with their feet at y. M: 100cqmin in px. */
function caravan(n, ch, y, W, M, cross) {
  const cw = (ch * 40) / 30;
  // They walk rather than slide: while a foot is down it is carried back
  // exactly as fast as the camel moves forward, so it stays where it was
  // put. That fixes how long a step takes: a foot goes from full forward to
  // full back in half of it. (The caravan travels the screen's width and
  // 44cqmin more: see dunes-cross.)
  const reach = 2 * CAMEL_LEG * ch * Math.tan((CAMEL_SWING * Math.PI) / 180);
  const pace = (2 * reach * cross) / (W + M * 0.44);
  let camels = '';
  // (each camel a little out of step with the one in front)
  for (let i = 0; i < n; i++)
    camels += camelAt(i * cw * 1.25, i % 2 ? ch * 0.03 : 0, ch, pace, pace * i * 0.29);
  return el(
    'dunes-caravan',
    {
      top: `${fx(y - ch * 0.94)}px`,
      width: `${fx(cw * n * 1.25)}px`,
      height: `${fx(ch)}px`,
      '--d': `${cross}s`,
      '--rs': 0.55,
    },
    camels
  );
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
/** An absolutely positioned element with CSS variables for its animation. */
function el(cls, vars, inner = '') {
  const style = Object.entries(vars)
    .map(([k, v]) => `${k}:${v}`)
    .join(';');
  return `<div class="${cls}" style="${style}">${inner}</div>`;
}
/** A random number from a to b. */
const between = (r, a, b) => a + r() * (b - a);
/** An SVG as big as the scene, drawn in its pixels. */
const screen = (inner, cls = 'dunes-full') => `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;

/** Something growing in the sand, `h` px tall and `wide` times that across, in the middle of a box, swaying a hair. */
function standing(size, wide, view, art) {
  const h = wide > 1 ? size / wide : size;
  return box(
    size,
    size,
    el(
      'dunes-cactus',
      {
        left: `${fx((size - h * wide) / 2)}px`,
        top: `${fx((size - h) / 2)}px`,
        width: `${fx(h * wide)}px`,
        height: `${fx(h)}px`,
      },
      `<svg viewBox="${view}" style="width:100%;height:100%;overflow:visible">${art}</svg>`
    )
  );
}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="dunes ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#c8e2ea, #e9ecdc 42%, #fbe7c4)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'camel', name: { en: 'Camel', es: 'Camello' }, draw: (s) => camel(s) },
  { id: 'cactus', name: { en: 'Cactus', es: 'Cactus' }, draw: (s) => saguaro(s) },
  {
    id: 'dunes',
    name: { en: 'Sand dunes', es: 'Dunas de arena' },
    fills: true,
    wide: true,
    draw: (w, h) => sandDunes(w, h),
  },
  { id: 'tumbleweed', name: { en: 'Tumbleweed', es: 'Planta rodadora' }, draw: (s) => rollingTumbleweed(s) },
  { id: 'prickly-pear', name: { en: 'Prickly pear', es: 'Nopal' }, draw: (s) => pricklyPear(s) },
  {
    id: 'caravan',
    name: { en: 'Camel caravan', es: 'Caravana de camellos' },
    fills: true,
    wide: true,
    draw: (w, h) => camelCaravan(w, h),
  },
  { id: 'mesa', name: { en: 'Mesa', es: 'Meseta' }, draw: (s) => flatMesa(s) },
  { id: 'sun', name: { en: 'Morning sun', es: 'Sol de la mañana' }, draw: (s) => sun(s) },
  { id: 'bird', name: { en: 'Soaring bird', es: 'Ave planeando' }, draw: (s) => bird(s) },
  {
    id: 'sand',
    name: { en: 'Sand on the wind', es: 'Arena al viento' },
    fills: true,
    draw: (w, h) => sandOnTheWind(w, h),
  },
];
