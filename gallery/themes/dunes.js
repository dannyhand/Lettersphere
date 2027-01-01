/*! Dunes, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A desert in the morning: a pale sun, a town of mud brick on the horizon, dune
// after dune with their crests winding down, a line of camels crossing, tents
// and palms by a pool, a fennec in the grass close by, birds, sand blowing off
// the crests, and a tumbleweed. It's all SVG, moved by CSS.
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
// What's in it: background, win, fennec, camel, oasis, pricklyPear,
// camelCaravan, palmTree, longTent, roundTent, mudBrickTown, sandDunes,
// desertFlowers, rollingTumbleweed, sun, bird, dryGrass, sandOnTheWind,
// camelRider.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(71), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="dunes dunes-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Dunes: a desert in the morning: a pale sun, a town of mud brick on the
 * horizon, dune after dune with their crests winding down, a line of camels
 * crossing, tents and palms by a pool, and a fennec in the grass close by.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const hz = H * (wide ? 0.4 : 0.42); // the horizon
  const D = H - hz;
  const sun = [W * (wide ? 0.2 : 0.22), H * 0.15];
  let art =
    '<defs>' +
    `<radialGradient id="dunes-sun" cx="${fx(sun[0])}" cy="${fx(sun[1])}" r="${fx(Math.max(W, H) * 0.6)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff7da" stop-opacity=".95"/><stop offset=".25" stop-color="#ffe9b5" stop-opacity=".5"/><stop offset="1" stop-color="#ffe9b5" stop-opacity="0"/></radialGradient>` +
    '</defs>' +
    `<rect width="${fx(W)}" height="${fx(H)}" style="fill:url(#dunes-sun)"/>`;
  // long thin clouds, high up
  let clouds = '';
  for (let i = 0; i < 6; i++) {
    const [x, y, q] = [W * ((i * 0.618 + 0.3) % 1), H * between(r, 0.04, 0.3), M * between(r, 0.2, 0.42)];
    clouds += `M${fx(x - q)} ${fx(y)}Q${fx(x - q * 0.2)} ${fx(y - q * 0.09)} ${fx(x + q)} ${fx(y - q * 0.03)}Q${fx(x + q * 0.1)} ${fx(y + q * 0.045)} ${fx(x - q)} ${fx(y)}Z`;
  }
  art += `<path d="${clouds}" style="fill:#fffaf0;fill-opacity:.4"/><circle cx="${fx(sun[0])}" cy="${fx(sun[1])}" r="${fx(M * 0.085)}" style="fill:#fffbe9"/>`;
  // bare hills on the horizon, pale with distance, and the town in front of them
  for (const [colour, top, n, k] of [
    ['#f0d9c3', 0.13, 5, 0.6],
    ['#ecceb1', 0.08, 7, 1.7],
  ]) {
    const pts = [];
    const steps = Math.max(5, Math.round((W / M) * n));
    for (let i = 0; i <= steps; i++)
      pts.push([
        (W * i) / steps,
        hz - M * top * (0.35 + 0.65 * Math.abs(Math.sin(i * 1.9 + k))) * between(r, 0.7, 1.1),
      ]);
    art += land(pts, W, H, colour);
  }
  const town = [W * (wide ? 0.77 : 0.72), hz + D * 0.035, M * (wide ? 0.34 : 0.4)];
  art += brickTown(...town);
  for (const [k, s] of [
    [-0.6, 0.1],
    [-0.52, 0.075],
    [0.55, 0.085],
    [0.63, 0.11],
  ]) {
    const [px, s0] = [town[0] + town[2] * k, town[2] * s * 2.4];
    art += `<path d="M${fx(px)} ${fx(town[1])}Q${fx(px + s0 * 0.06)} ${fx(town[1] - s0 * 0.5)} ${fx(px + s0 * 0.12)} ${fx(town[1] - s0 * 0.7)}" style="fill:none;stroke:#c9a583;stroke-width:${fx(s0 * 0.07)}"/><g transform="translate(${fx(px + s0 * 0.12)} ${fx(town[1] - s0 * 0.7)})">${palmCrown(r, s0 * 0.42, 0.3, '#b9b98a', '#a5aa7c')}</g>`;
  }
  // (sand that lies up against the foot of it all, where the dune in front dips)
  {
    const [tx, ty, tw] = town;
    /** A place in it: across in parts of the town's width, and up in parts of the same. */
    const at = (a, b) => `${fx(tx + tw * a)} ${fx(ty - tw * b)}`;
    art += `<path d="M${at(-0.95, -0.03)}C${at(-0.8, 0.02)} ${at(-0.62, 0.045)} ${at(-0.48, 0.03)}S${at(-0.2, 0.015)} ${at(-0.06, 0.035)}S${at(0.24, 0.01)} ${at(0.36, 0.03)}S${at(0.62, 0.05)} ${at(0.74, 0.03)}S${at(0.9, 0)} ${at(1.05, -0.03)}V${fx(ty + tw * 0.3)}H${fx(tx - tw * 0.95)}Z" style="fill:#ecceb1"/>`;
  }
  const { rows, peaks } = duneRows(r, W, H, hz, 'sand-dune');
  // the caravan walks between the second row and the third
  const path = hz + D * 0.36;
  const behind = art + rows[0] + rows[1];

  let h =
    el('dunes-glow', { background: 'linear-gradient(#b4dcea, #dcebe2 22%, #fdecc9 36%, #fbdcae 44%)' }) +
    screen(behind);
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
        width: `${fx(6 + i * 2.6)}cqmin`,
        height: `${fx((6 + i * 2.6) * 0.4)}cqmin`,
        '--dx': `${fx(between(r, -30, -14))}cqmin`,
        '--dy': `${fx(between(r, -4, 6))}cqmin`,
        '--d': `${fx(between(r, 16, 24))}s`,
        '--delay': `${fx(-r() * 20)}s`,
      },
      SOARER
    );
  }
  /** Sand blowing off the crests of the dunes in rows `from` to `to` (0: the farthest). */
  const plumes = (from, to) => {
    for (const [i, [x, y, row]] of peaks.entries()) {
      if (row < from || row > to || i % 2 || x < 0 || x > W) continue;
      const w = M * (0.12 + row * 0.05);
      h += el('dunes-wisp', {
        left: `${fx(x)}px`,
        top: `${fx(y - w * 0.09)}px`,
        width: `${fx(w)}px`,
        height: `${fx(w * 0.14)}px`,
        ...timing(r, 5, 9),
      });
    }
  };
  plumes(0, 1);
  h += caravan(4, M * 0.075, path, W, M, 130);

  // ---- close by: the oasis, the near dunes, and what grows on them ----
  let front = rows[2];
  // (smaller on a tablet and in a square window, or its palms and tents would hide the caravan)
  const oasis = {
    x: W * (wide ? 0.2 : 0.27),
    y: hz + D * (wide ? 0.63 : 0.6),
    s: M * (wide ? 0.3 : 0.4 * Math.max(0.6, Math.min(1, H / W / 2))),
  };
  let crowns = '';
  /** Plant a palm at the oasis: where (in parts of its size), how tall, which way it leans. */
  const palm = (dx, dy, tall, lean, secs) => {
    const [trunk, crown] = datePalm(
      r,
      oasis.x + oasis.s * dx,
      oasis.y + oasis.s * dy,
      oasis.s * tall,
      lean,
      secs
    );
    front += trunk;
    crowns += crown;
  };
  /**
   * Put a tent up there (`what`, drawn `across` units wide), (dx, dy) from the oasis's middle and
   * `size` wide, all three in parts of the oasis's own size.
   */
  const pitch = (dx, dy, size, what, across) =>
    (front += put(what, oasis.x + oasis.s * dx, oasis.y + oasis.s * dy, (oasis.s * size) / across));
  palm(-0.42, -0.1, 0.82, -1, 6);
  pitch(0.95, -0.14, 0.4, TENT, 60);
  palm(-0.2, -0.13, 1, 0.8, 7.2);
  pitch(0.6, -0.01, 0.66, LONG_TENT, 92);
  front += water(oasis.x, oasis.y, oasis.s * 0.92);
  let grass = '';
  for (const [dx, dy, s] of [
    [-0.5, 0.02, 0.12],
    [-0.4, 0.09, 0.1],
    [0.44, 0.07, 0.11],
    [0.5, 0.01, 0.13],
    [-0.1, -0.11, 0.09],
    [0.12, -0.11, 0.1],
  ])
    grass += put(
      grassTuft(r, 100, ['#8fae58', '#5f8a45']),
      oasis.x + oasis.s * dx,
      oasis.y + oasis.s * dy,
      (oasis.s * s) / 100
    );
  front += grass;
  palm(0.36, 0.09, 0.68, 1, 5.4);
  front += rows[3];
  // stones and dry grass on the nearest sand, and a prickly pear
  let [stones, tops] = ['', ''];
  for (let i = 0; i < Math.round((W / M) * 7); i++) {
    const [x, y, q] = [
      W * ((i * 0.618 + 0.13) % 1),
      H - D * between(r, 0.01, 0.1),
      M * between(r, 0.008, 0.018),
    ];
    stones += oval(x, y, q, q * 0.6);
    tops += oval(x - q * 0.2, y - q * 0.2, q * 0.6, q * 0.3);
  }
  front += `<path d="${stones}" style="fill:#a9693a"/><path d="${tops}" style="fill:#d99f68"/>`;
  const pear = M * (wide ? 0.13 : 0.15);
  const plants = [];
  let near = ''; // (what's nearer than the tumbleweed's way: it goes by behind this)
  const DRY = [
    ['#d9bd6b', '#a98a45'],
    ['#c9b765', '#94803f'],
  ];
  for (const [fxx, up, s, moves] of [
    [0.03, 0.1, 0.15, true],
    [0.11, 0.035, 0.11, false],
    [wide ? 0.955 : 0.97, 0.12, 0.13, true],
    [wide ? 0.72 : 0.56, 0.03, 0.09, false],
    [0.4, 0.02, 0.08, false],
  ]) {
    const [x, y, size] = [W * fxx, H - D * up, M * s];
    const inner = grassTuft(r, size, pick(r, DRY), 13);
    const shade = `<path d="${oval(x + size * 0.2, y, size * 0.5, size * 0.07)}" style="fill:#8f5a30;fill-opacity:.3"/>`;
    if (moves) {
      front += shade;
      plants.push(
        rocker(x, y, [size * 0.95, size * 1.05, size * 0.95, size * 0.06], inner, {
          turn: 3,
          secs: between(r, 3.6, 5),
          delay: r() * 4,
        })
      );
    } else near += `${shade}<g transform="translate(${fx(x)} ${fx(y)})">${inner}</g>`;
  }
  const cactusAt = [W * (wide ? 0.24 : 0.2), H - D * (wide ? 0.05 : 0.03)];
  near += `<path d="${oval(cactusAt[0] + pear * 0.2, cactusAt[1], pear * 0.42, pear * 0.05)}" style="fill:#8f5a30;fill-opacity:.3"/>${put(`<g transform="translate(-30 -51)">${PRICKLY_PEAR}</g>`, ...cactusAt, pear / 60)}`;
  const top = Math.min(...peaks.filter(([, , row]) => row > 1).map(([, y]) => y), oasis.y - oasis.s);
  h += strip(W, H, front, top - 4) + crowns + plants.join('');
  plumes(2, 3);
  // a tumbleweed bowling across the foreground now and then
  h += el(
    'dunes-roll',
    {
      top: `${fx(H - D * 0.1 - M * 0.07)}px`,
      width: `${fx(M * 0.07)}px`,
      height: `${fx(M * 0.07)}px`,
      '--d': '34s',
    },
    `<div class="dunes-spin" style="--sd:2.4s">${tumbleweed(r)}</div>`
  );
  h += '<div class="dunes-full dunes-between"></div>'; // (the win's tumbleweeds go here)
  // nearer than those: the cactus, some of the grass, and the fennec
  h += stays(strip(W, H, near, cactusAt[1] - pear * 0.95));
  const fox = [W * 0.86, H - D * (wide ? 0.05 : 0.035), M * (wide ? 0.21 : 0.23)];
  h += sitting(...fox);
  // where the win's flowers don't come up, so that they hide nobody: [left, top, right, bottom]
  layout.dunes = {
    hz,
    keep: [
      [oasis.x - oasis.s * 0.8, oasis.y - oasis.s * 0.95, oasis.x + oasis.s * 1.2, oasis.y + oasis.s * 0.13],
      [0, path - M * 0.08, W, path + M * 0.01],
      [fox[0] - fox[2] * 0.4, fox[1] - fox[2], fox[0] + fox[2] * 0.42, fox[1]],
    ],
  };
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. A warm wind
 * streams across, and behind it the desert comes into flower.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.dunes-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 3);
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
  // The win's pieces come in lots, as some go behind things in the scene. These
  // are the places of the first ones; what's left goes on top of it all.
  const places = ['.dunes-between'];
  const layers = drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight).map((lot, i) => {
    // (one lot, in a layer of its own at its place)
    const layer = document.createElement('div');
    layer.className = 'dunes-win';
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

/** Win: a warm wind streams across, and behind it the desert comes into flower (the camels hurry, the sand flies). */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  const { hz, keep } = layout.dunes;
  let h = '';
  // patches of flowers, small far off and big close by, coming up from the left to the right
  for (let row = 0; row < 8; row++) {
    const t = 0.14 + row * 0.118; // (how near)
    const w = M * (0.13 + t * 0.26);
    const n = Math.max(2, Math.round(W / (w * 1.6)));
    for (let i = 0; i < n; i++) {
      let [x, y] = [0, 0];
      let clear = false;
      for (let tries = 0; tries < 6 && !clear; tries++) {
        x = (W * (i + 0.5 + between(r, -0.3, 0.3) + (row % 2 ? 0.25 : -0.2))) / n;
        y = hz + (H - hz) * (t + between(r, -0.05, 0.05));
        clear = !keep.some(
          ([x0, y0, x1, y1]) => x + w * 0.45 > x0 && x - w * 0.45 < x1 && y > y0 && y - w * 0.36 < y1
        );
      }
      if (!clear) continue;
      const kinds = [pick(r, DESERT_BLOOMS), pick(r, DESERT_BLOOMS)];
      h += sprite(
        'dunes-bloom',
        x - w / 2,
        y - w * 0.42,
        w,
        w * 0.46,
        `${fx(-w / 2)} ${fx(-w * 0.42)} ${fx(w)} ${fx(w * 0.46)}`,
        bloomPatch(r, w, 9 + Math.floor(r() * 4), kinds),
        {
          '--t': `${fx(0.4 + (x / W) * 1.1 + r() * 0.15)}s`,
          '--turn': deg(between(r, 1.2, 2.4) * (r() < 0.5 ? -1 : 1)),
        }
      );
    }
  }
  // the wind: grains and streaks of sand, a gust at a time
  for (let i = 0; i < 9; i++) {
    const [w, tall] = [M * 0.7, M * 0.2];
    let [streaks, grains] = ['', ''];
    for (let k = 0; k < 5; k++) {
      const [x, y, long] = [w * r() * 0.7, tall * between(r, 0.06, 0.94), w * between(r, 0.14, 0.3)];
      streaks += `M${fx(x)} ${fx(y)}q${fx(long / 2)} ${fx(-tall * 0.05)} ${fx(long)} 0`;
    }
    for (let k = 0; k < 9; k++)
      grains += ring(w * r(), tall * between(r, 0.06, 0.94), M * between(r, 0.003, 0.007));
    h += sprite(
      'dunes-gale',
      -w,
      H * (0.14 + ((i * 0.618) % 1) * 0.72),
      w,
      tall,
      `0 0 ${fx(w)} ${fx(tall)}`,
      `<path d="${streaks}" style="fill:none;stroke:#fff3d9;stroke-width:${fx(M * 0.005)};stroke-linecap:round"/><path d="${grains}" style="fill:#fff3d9"/>`,
      {
        '--dy': `${fx(H * between(r, -0.08, 0.06))}px`,
        '--far': `${fx(W + w)}px`,
        '--t': `${fx(i * 0.2)}s`,
        '--d': `${fx(between(r, 1.3, 1.9))}s`,
      }
    );
  }
  let weeds = '';
  for (let i = 0; i < 3; i++) {
    const s = M * between(r, 0.06, 0.09);
    weeds += el(
      'dunes-gust',
      {
        top: `${fx(H * between(r, 0.6, 0.92) - s)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        '--dy': `${fx(between(r, -4, 4))}cqh`,
        '--t': `${fx(0.2 + i * 0.6)}s`,
        '--d': `${fx(between(r, 1.8, 2.6))}s`,
      },
      `<div class="dunes-spin" style="--sd:${fx(between(r, 0.5, 0.8))}s">${tumbleweed(r)}</div>`
    );
  }
  // (the tumbleweeds go behind the fennec: see SCENE_WINS)
  return [weeds, h];
}

// ---------------- one thing at a time ----------------

/** A fennec, the little fox of the desert, `size` px tall: its tail swishes, and now and then it turns an ear. */
export const fennec = (size) => box(size, size, sitting(size * 0.48, size * 0.97, size * 0.98));

/** A camel, `size` px long, walking where it is. cloth: which cloth it wears (0 to 3). */
export const camel = (size, cloth = 1) =>
  box(size, size, camelAt(0, size * 0.12, size * 0.75, 1.7, 0, cloth));

/** An oasis: a pool with palms and tents by it, filling a box of `w` x `h` px. */
export function oasis(w, h, seed = 12) {
  const r = seeded(seed);
  const s = Math.min(w * 0.5, h * 0.92);
  const [x, y] = [w * (w > h * 1.4 ? 0.4 : 0.36), h * 0.76];
  let front = land(
    [
      [0, h * 0.62],
      [w * 0.3, h * 0.59],
      [w * 0.7, h * 0.63],
      [w, h * 0.6],
    ],
    w,
    h,
    SAND[2][2]
  );
  let crowns = '';
  /** Plant a palm: where (in parts of the oasis's size), how tall, which way it leans. */
  const palm = (dx, dy, tall, lean, secs) => {
    const [trunk, crown] = datePalm(r, x + s * dx, y + s * dy, s * tall, lean, secs);
    front += trunk;
    crowns += crown;
  };
  palm(-0.42, -0.1, 0.62, -1, 6);
  front += put(TENT, x + s * 0.95, y - s * 0.12, (s * 0.4) / 60);
  palm(-0.2, -0.13, 0.74, 0.8, 7.2);
  front += put(LONG_TENT, x + s * 0.62, y + s * 0.03, (s * 0.62) / 92) + water(x, y, s * 0.92);
  for (const [dx, dy, k] of [
    [-0.5, 0.02, 0.12],
    [-0.4, 0.09, 0.1],
    [0.44, 0.07, 0.11],
    [-0.1, -0.11, 0.09],
    [0.12, -0.11, 0.1],
  ])
    front += put(grassTuft(r, 100, ['#8fae58', '#5f8a45']), x + s * dx, y + s * dy, (s * k) / 100);
  palm(0.36, 0.09, 0.56, 1, 5.4);
  return box(w, h, screen(front) + crowns, 'dunes-cut');
}

/** A prickly pear in fruit, `size` px across. */
export const pricklyPear = (size) =>
  leaning(
    size,
    size * 0.98,
    size * 0.88,
    '1 0 58 52',
    `<ellipse cx="33" cy="50.4" rx="20" ry="2.2" style="fill:#8f5a30;fill-opacity:.3"/>${PRICKLY_PEAR}`
  );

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
    camels += camelAt((long / n) * i, i % 2 ? ch * 0.03 : 0, ch, pace, pace * i * 0.29, n - 1 - i);
  const r = seeded(4);
  /** One of the dunes behind them, f of the way across. */
  const hill = (f, tall, i) =>
    dune(r, {
      x: w * f,
      y: y - ch * 0.1,
      w: ch * 5,
      tall: ch * tall,
      deep: ch * 0.7,
      id: `sand-hill${i}`,
      colours: SAND[1],
    });
  const sand = land(
    [
      [0, y - ch * 0.1],
      [w * 0.5, y - ch * 0.12],
      [w, y - ch * 0.1],
    ],
    w,
    h,
    SAND[1][2]
  );
  return box(
    w,
    h,
    screen(sand + hill(0.86, 0.5, 0) + hill(0.24, 0.75, 1)) +
      el(
        'dunes-walk',
        {
          top: `${fx(y - ch * 0.93 + ch * 0.12)}px`,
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

/** A date palm, `size` px tall, its crown swaying. */
export function palmTree(size, seed = 8) {
  const [trunk, crown] = datePalm(seeded(seed), size * 0.42, size * 0.95, size * 0.9, 1, 6);
  return box(
    size,
    size,
    screen(
      `<ellipse cx="${fx(size * 0.5)}" cy="${fx(size * 0.95)}" rx="${fx(size * 0.2)}" ry="${fx(size * 0.02)}" style="fill:#8f5a30;fill-opacity:.3"/>${trunk}`
    ) + crown
  );
}

/** A long low tent, its front open on rugs and cushions, `size` px across. */
export const longTent = (size) => box(size, size, `<svg viewBox="-53 -67 112 112">${LONG_TENT}</svg>`);

/** A round tent with a pennant, `size` px tall. */
export const roundTent = (size) => box(size, size, `<svg viewBox="-35 -65 79 79">${TENT}</svg>`);

/** A town of mud brick, `size` px across. */
export const mudBrickTown = (size) =>
  box(
    size,
    size,
    screen(
      `<ellipse cx="${fx(size / 2)}" cy="${fx(size * 0.68)}" rx="${fx(size * 0.5)}" ry="${fx(size * 0.04)}" style="fill:#f0c588"/>${brickTown(size / 2, size * 0.69, size * 0.94)}`
    )
  );

/** Dune after dune, filling a box of `w` x `h` px. Another `seed` piles them another way. */
export const sandDunes = (w, h, seed = 71) =>
  box(w, h, screen(duneRows(seeded(seed), w, h, h * 0.2, 'sand-pile').rows.join('')), 'dunes-cut');

/** A patch of desert flowers, `size` px across, that comes up again every few seconds. */
export const desertFlowers = (size, seed = 5) =>
  box(
    size,
    size,
    sprite(
      'dunes-grow',
      0,
      size * 0.28,
      size,
      size * 0.46,
      `${fx(-size / 2)} ${fx(-size * 0.42)} ${fx(size)} ${fx(size * 0.46)}`,
      bloomPatch(seeded(seed), size, 17, [DESERT_BLOOMS[0], DESERT_BLOOMS[3]])
    )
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

/** A bird soaring, `size` px across. */
export const bird = (size) =>
  box(
    size,
    size,
    el(
      'dunes-soar',
      {
        left: `${fx(size * 0.05)}px`,
        top: `${fx(size * 0.31)}px`,
        width: `${fx(size * 0.9)}px`,
        height: `${fx(size * 0.36)}px`,
      },
      SOARER
    )
  );

/** A tuft of dry grass, `size` px tall, moving in the wind. */
export const dryGrass = (size, seed = 3) =>
  box(
    size,
    size,
    rocker(
      size / 2,
      size * 0.94,
      [size * 0.5, size * 0.94, size * 0.5, size * 0.06],
      grassTuft(seeded(seed), size * 0.9, ['#d9bd6b', '#a98a45'], 15),
      {
        turn: 3,
        secs: 4,
      }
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
    grains += el('dunes-stream', {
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

/** A palm's frond growing from (0, 0) at angle `a` (0 is up), `L` long, its spine w thick: leaflets along both sides of it. */
function palmFrond(a, L, w, colour) {
  // its spine goes out along its angle, then bends over under its weight: the more, the further it
  // reaches to the side, but never so far that it curls back under itself
  const side = a < 0 ? -1 : 1;
  const over = Math.min(172, Math.abs(a) + 58 + 46 * Math.abs(Math.sin((a * Math.PI) / 180)));
  const n = 19; // (how many steps there are along it)
  /** Which way the spine is going, t of the way along it (0 to 1). */
  const heading = (t) => side * (Math.abs(a) + (over - Math.abs(a)) * t ** 1.25);
  const spine = [[0, 0]];
  for (let k = 1; k <= n; k++) spine.push(go(...spine[k - 1], heading((k - 0.5) / n), (L * 1.1) / n));
  // a leaflet to each side at every step, and one straight ahead at the tip (but none close to the
  // tree, where it's a bare stem)
  let d = '';
  for (let k = 3; k <= n; k++) {
    const t = k / n;
    const [x, y] = spine[k];
    const dir = heading(t);
    const len = L * (0.05 + 0.23 * Math.sin(Math.PI * Math.min(1, 0.14 + t * 0.84)) ** 0.8);
    for (const s of k < n ? [-1, 1] : [0]) {
      // (they lie closer to the spine the nearer they are to its tip, and those on the inside of
      // the bend are shorter, or they'd run into each other)
      const [px, py] = go(x, y, dir + s * (62 - 36 * t), len * (s === side ? 0.84 : 1));
      const [bx, by] = go(x, y, dir, L * 0.036);
      d += `M${fx(x)} ${fx(y)}Q${fx((x + px) / 2 - 0.1 * (py - y) * s)} ${fx((y + py) / 2 + 0.1 * (px - x) * s)} ${fx(px)} ${fx(py + len * 0.1)}Q${fx((bx + px) / 2)} ${fx((by + py) / 2)} ${fx(bx)} ${fx(by)}Z`;
    }
  }
  const stem = spine.map(([x, y], i) => `${i ? 'L' : 'M'}${fx(x)} ${fx(y)}`).join('');
  return `<path d="${stem}" style="fill:none;stroke:${colour};stroke-width:${fx(Math.max(1, w))};stroke-linecap:round;stroke-linejoin:round"/><path d="${d}" style="fill:${colour}"/>`;
}

/** The fronds of a palm whose heart is at (0, 0), each about `R` long. lean: which way the tree leans (-1 or 1). */
function palmCrown(r, R, lean, colour, back) {
  let far = '';
  let near = '';
  const list = [-128, -100, -72, -46, -18, 14, 44, 70, 98, 126];
  list.forEach((a0, i) => {
    const a = a0 + between(r, -6, 6) + lean * 8;
    const L = R * between(r, 0.84, 1.08) * (1 - Math.abs(a0) / 700);
    const d = palmFrond(a, L, R * 0.022, i % 2 ? back : colour);
    if (i % 2) far += d;
    else near += d;
  });
  return `${far}${near}<circle cx="${fx(R * 0.03)}" cy="${fx(R * 0.07)}" r="${fx(R * 0.05)}" style="fill:${colour}"/><circle cx="${fx(-R * 0.05)}" cy="${fx(R * 0.06)}" r="${fx(R * 0.045)}" style="fill:${colour}"/>`;
}

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

/** A camel seen from the side, in a 40 x 30 box, facing right, a cloth on its hump ([its colour, its band's]): everything but its legs. */
const camelArt = ([cloth, trim]) =>
  '<path d="M7.8 12.6C6 14 5.7 16.4 6.1 18.4" style="fill:none;stroke:#8d5f43;stroke-width:.9;stroke-linecap:round"/><path d="M6.1 17.6C6.9 18.6 7 20 6.4 21.2 5.6 20.2 5.4 18.8 6.1 17.6Z" style="fill:#6d4631"/>' +
  '<path d="M7.4 13.6C7.6 10.8 9.6 9.6 12 9 13.6 5.2 16.2 2.6 18.4 2.8 20.8 3 22.4 6.4 24 9.2 25.4 10.6 26.8 10.9 27.8 10.4 29.7 9.5 30.2 7.2 30.9 4.6 31.3 3.1 32 2 33.4 1.7 33.4 1.1 33.8.6 34.3.7 34.7.9 34.7 1.4 34.5 1.8 36 2 38 2.8 38.9 3.8 39.4 4.5 39 5.4 38.2 5.5 36.8 5.7 35.4 5.6 34.3 5.6 33.7 7.9 33.4 10.8 32 13.4 30.6 15.9 28.4 17.5 26.2 18.2 21 19.8 14.6 19.4 10.4 17.8 8.4 17 7.2 15.6 7.4 13.6Z" style="fill:#9b6b4c"/>' +
  // the blanket: a band across it, and a fringe
  `<path d="M10.4 17.8C14.6 19.4 21 19.8 26.2 18.2C27.500 17.800 28.700 17.200 29.700 16.400C24 17.600 15 17.300 9 14.800C9 16 9.500 17.200 10.400 17.800Z" style="fill:#7c513a;fill-opacity:.55"/><path d="M12.4 8.8C14 5 16.4 2.7 18.4 2.8 20.8 3 22.4 6.2 23.9 9L24.5 14.6H11.7Z" style="fill:${cloth}"/><path d="M12 11.4H24.2L24.5 13.4H11.8Z" style="fill:${trim}"/><path d="M12.6 14.6v1.3M14.6 14.6v1.3M16.6 14.6v1.3M18.6 14.6v1.3M20.6 14.6v1.3M22.6 14.6v1.3" style="stroke:${trim};stroke-width:.7"/>` +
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

/** A point t of the way (0 to 1) along a curve: its start, its two handles and its end. */
const onBezier = ([a, b, c, d], t) =>
  [0, 1].map(
    (k) => (1 - t) ** 3 * a[k] + 3 * (1 - t) ** 2 * t * b[k] + 3 * (1 - t) * t * t * c[k] + t ** 3 * d[k]
  );

/** Such a curve as path data, drawn on from its start (or back from its end). */
const curveTo = ([a, b, c, d], back = false) => `C${(back ? [c, b, a] : [b, c, d]).flat().map(fx).join(' ')}`;

/**
 * A sand dune on the ground at (x, y): `tall` px high, `w` px wide, the sun on
 * its left. Its crest winds down towards us from the peak, to `deep` px in
 * front of it: one side in the light, the other in shadow. colours: [lit side,
 * shadow, the ground it stands on]; ripples: how many lines the wind has drawn
 * on it. id: names its gradients.
 */
function dune(r, { x, y, w, tall, deep, id, colours: [light, dark, ground], ripples = 0 }) {
  const peak = [x, y - tall];
  const left = [peak, [x - w * 0.13, y - tall * 0.97], [x - w * 0.3, y - tall * 0.06], [x - w * 0.62, y]];
  const right = [peak, [x + w * 0.07, y - tall * 0.8], [x + w * 0.2, y - tall * 0.12], [x + w * 0.46, y]];
  const bend = between(r, 0.8, 1.2);
  const crest = [
    peak,
    [x + w * 0.15 * bend, y - tall * 0.42],
    [x - w * 0.26 * bend, y - tall * 0.06],
    [x - w * between(r, 0, 0.12), y + deep],
  ];
  const [foot, corner] = [crest[3], right[3]];
  const fall = [corner, [x + w * 0.3, y + deep * 0.34], [x + w * 0.12, y + deep * 0.9], foot];
  const sweep = [left[3], [x - w * 0.44, y + deep * 0.3], [foot[0] - w * 0.2, y + deep * 0.86], foot];
  let lines = '';
  for (let i = 1; i <= ripples; i++) {
    const t = 0.16 + (0.8 * i) / ripples;
    const [a, b] = [onBezier(crest, t * 0.94), onBezier(left, t * 0.98)];
    const pts = [];
    for (let k = 0; k <= 9; k++) {
      const u = k / 9;
      const wave = Math.sin(k * 2.1 + i * 1.3) * tall * 0.012 + Math.sin(u * Math.PI) * tall * 0.05;
      pts.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + wave]);
    }
    lines += lumps(pts.slice(i % 2 ? 0 : 1, i % 3 ? 10 : 8));
  }
  const start = `M${fx(x)} ${fx(y - tall)}`;
  /** Its gradient, down from the peak to `to`. */
  const shade = (name, to, stops) =>
    `<linearGradient id="${name}" gradientUnits="userSpaceOnUse" x1="0" y1="${fx(y - tall)}" x2="0" y2="${fx(to)}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  return (
    `<defs>${shade(`${id}-lit`, y, [
      [0, light],
      [1, ground],
    ])}${shade(`${id}-dim`, y + deep, [
      [0, dark],
      [0.45, mix(dark, ground, 0.35)],
      [1, ground],
    ])}</defs>` +
    `<path d="${start}${curveTo(left)}${curveTo(sweep)}${curveTo(crest, true)}Z" style="fill:url(#${id}-lit)"/>` +
    (lines &&
      `<path d="${lines}" style="fill:none;stroke:${dark};stroke-opacity:.42;stroke-width:${fx(Math.max(0.7, tall * 0.012))};stroke-linecap:round"/>`) +
    `<path d="${start}${curveTo(right)}${curveTo(fall)}${curveTo(crest, true)}Z" style="fill:url(#${id}-dim)"/>` +
    `<path d="${start}${curveTo(crest)}" style="fill:none;stroke:${mix(light, '#ffffff', 0.45)};stroke-opacity:.8;stroke-width:${fx(Math.max(0.8, tall * 0.014))};stroke-linecap:round"/>`
  );
}

// The sand, from the far dunes to the near ones: [lit side, shadow, ground].
const SAND = [
  ['#fbe6c2', '#e6bd92', '#f5d7a8'],
  ['#f9d9a6', '#d9a473', '#f0c588'],
  ['#f6ca8c', '#c98b54', '#e9b36e'],
  ['#f2bd78', '#b9763f', '#dfa05a'],
];

/**
 * Row after row of dunes, from the horizon (hz) down to the bottom of a scene
 * W x H, far to near. Returns the picture of each row, and every dune's peak.
 * id: names their gradients.
 */
function duneRows(r, W, H, hz, id) {
  const M = Math.min(W, H);
  const D = H - hz;
  const size = M * 0.55 + D * 0.45;
  const peaks = [];
  // [how far down, how tall, how wide, how far apart, how long its crest is, ripples]
  const rows = [
    [0.05, 0.075, 0.5, 0.36, 0.1, 0],
    [0.27, 0.13, 0.95, 0.66, 0.2, 0],
    [0.55, 0.19, 1.35, 1, 0.3, 7],
    [0.9, 0.22, 1.7, 1.35, 0.2, 9],
  ].map(([down, tall, w, apart, deep, ripples], row) => {
    const y = hz + D * down;
    const n = Math.ceil(W / (M * apart)) + 1;
    const off = [0.35, 0.06, 0.62, 0.1][row];
    const pts = [];
    for (let i = 0; i <= 6; i++) pts.push([(W * i) / 6, y + D * 0.012 * Math.sin(i * 2.3 + row)]);
    const list = [];
    for (let i = 0; i < n; i++)
      list.push([
        (i + off - 0.25 + between(r, -0.12, 0.12)) * M * apart,
        between(r, 0.72, 1.1),
        between(r, 0.85, 1.12),
      ]);
    // (the shorter ones stand further back, so they're drawn first)
    list.sort((a, b) => a[1] - b[1]);
    let art = land(pts, W, H, SAND[row][2]);
    list.forEach(([x, k, wide], i) => {
      art += dune(r, {
        x,
        y: y + D * 0.012,
        w: M * w * wide,
        tall: size * tall * k,
        deep: D * deep,
        id: `${id}${row}${i}`,
        colours: SAND[row],
        ripples,
      });
      peaks.push([x, y - size * tall * k, row]);
    });
    return art;
  });
  return { rows, peaks };
}

/** A town of mud brick a long way off, `w` px wide, its middle on the ground at (x, y): walls, and towers with stepped tops. */
function brickTown(x, y, w) {
  const [LIT, SHADE, HOLE] = ['#f1d3b0', '#e0b893', '#c79a78'];
  let h = `<path d="M4 0V-17H96V0Z" style="fill:${SHADE}"/><path d="M4 0V-17H60V0Z" style="fill:${LIT}"/>`;
  let holes = 'M47 0V-7A4.500 4.500 0 0 1 56 -7V0Z';
  for (const [tx, tw, th] of [
    [0, 13, 27],
    [18, 10, 21],
    [34, 13, 35],
    [62, 11, 24],
    [74, 9, 19],
    [87, 13, 30],
  ]) {
    /** Its outline from f of the way across it to the right side, with a stepped top. */
    const block = (f, c) =>
      `<path d="M${fx(tx + tw * f)} 0L${fx(tx + 0.8 + (tw - 1.6) * f)} ${-th}H${fx(tx + tw - 0.8)}L${tx + tw} 0Z" style="fill:${c}"/>`;
    let teeth = '';
    for (let i = 0; i < 3; i++) {
      const cx = tx + tw * (0.18 + i * 0.32);
      teeth += `M${fx(cx - 1.7)} ${-th}v-1.500h.8v-1.500h1.800v1.500h.8v1.500Z`;
    }
    h += `${block(0, LIT)}${block(0.62, SHADE)}<path d="${teeth}" style="fill:${LIT}"/>`;
    holes += `M${fx(tx + tw * 0.28)} ${fx(-th * 0.7)}h1.600v3h-1.600ZM${fx(tx + tw * 0.62)} ${fx(-th * 0.7)}h1.600v3h-1.600ZM${fx(tx + tw * 0.45)} ${fx(-th * 0.42)}h1.600v3h-1.600Z`;
    h += `<path d="M${fx(tx + 1)} ${fx(-th + 3)}H${fx(tx + tw - 1)}" style="stroke:${HOLE};stroke-width:.7;stroke-dasharray:1.200 1"/>`;
  }
  return put(`${h}<path d="${holes}" style="fill:${HOLE}"/>`, x - w / 2, y, w / 100);
}

/** A date palm growing at (x, y), `tall` px high, leaning the way of `lean` (1 right, -1 left): [its trunk, its crown (a piece of its own, which sways)]. */
function datePalm(r, x, y, tall, lean, secs) {
  const [tx, ty] = [x + lean * tall * 0.16, y - tall * 0.72];
  const line = [
    [x, y],
    [x + lean * tall * 0.01, y - tall * 0.3],
    [x + lean * tall * 0.07, y - tall * 0.55],
    [tx, ty],
  ];
  const w = tall * 0.028;
  let scales = '';
  for (let i = 1; i < 15; i++) {
    const [px, py] = onBezier(line, i / 15);
    const k = w * (1.1 - (i / 15) * 0.35);
    scales += `M${fx(px - k)} ${fx(py - k * 0.7)}L${fx(px)} ${fx(py)}L${fx(px + k)} ${fx(py - k * 0.7)}`;
  }
  const d = `M${fx(x)} ${fx(y)}${curveTo(line)}`;
  const trunk =
    `<path d="M${fx(x - w * 2)} ${fx(y + w * 0.3)}Q${fx(x - w)} ${fx(y - w)} ${fx(x - w * 0.8)} ${fx(y - w * 3)}H${fx(x + w * 0.8)}Q${fx(x + w)} ${fx(y - w)} ${fx(x + w * 2)} ${fx(y + w * 0.3)}Z" style="fill:#8f6440"/>` +
    `<path d="${d}" style="fill:none;stroke:#8f6440;stroke-width:${fx(w * 2)}"/><path d="${d}" transform="translate(${fx(-w * 0.45)} 0)" style="fill:none;stroke:#b98a5a;stroke-width:${fx(w * 0.7)}"/><path d="${scales}" style="fill:none;stroke:#6d4a2e;stroke-width:${fx(w * 0.28)}"/>`;
  const R = tall * 0.36;
  // the dates hang under the crown in bunches
  let dates = '';
  for (const [a, k] of [
    [-150, 0.3],
    [172, 0.34],
    [140, 0.28],
  ])
    for (let i = 0; i < 9; i++) {
      const [px, py] = go(0, 0, a, R * k);
      dates += oval(px + R * between(r, -0.055, 0.055), py + R * between(r, -0.08, 0.1), R * 0.022, R * 0.03);
    }
  const crown = `<path d="${dates}" style="fill:#c2682b"/>${palmCrown(r, R, lean * 0.4, '#6a9a52', '#477a43')}`;
  return [
    trunk,
    rocker(tx, ty, [R * 1.25, R * 1.15, R * 1.25, R * 0.95], crown, { turn: 1.8, secs, delay: r() * secs }),
  ];
}

/** A round tent of pale cloth with red bands and a pennant, standing on (0, 0): 60 across and 56 high. */
const TENT = (() => {
  // the folds of its roof and wall, light and shaded by turns
  const foot = [-29, -20, -10, 1, 11, 21, 29];
  let folds = '';
  for (let i = 0; i < 6; i++) {
    const [a, b] = [foot[i], foot[i + 1]];
    const c = ['#fff3df', '#f6e2c4', '#fff3df', '#f3dcbb', '#ecd0aa', '#e2c096'][i];
    folds += `<path d="M0-45Q${fx(a * 0.26)}-27 ${a}-17Q${fx((a + b) / 2)}-14.500 ${b}-17Q${fx(b * 0.26)}-27 0-45Z" style="fill:${c}"/><path d="M${fx(a * 0.88)}-16.500H${fx(b * 0.88)}V0H${fx(a * 0.88)}Z" style="fill:${c}"/>`;
  }
  let zigzag = 'M-25.500-6';
  for (let i = 1; i <= 17; i++) zigzag += `L${fx(-25.5 + i * 3)} ${i % 2 ? -9 : -6}`;
  return (
    `<ellipse cx="8" cy="0" rx="35" ry="3.200" style="fill:#8f5a30;fill-opacity:.3"/>${folds}<path d="M-25.500-15.500H25.500V-11.500H-25.500Z" style="fill:#7a4a30;fill-opacity:.18"/>` +
    `<path d="${zigzag}M-25.500-3.500H25.500" style="fill:none;stroke:#b9493a;stroke-width:1.500;stroke-linejoin:round"/>` +
    '<path d="M-8 0Q-3-6 0-16Q3-6 8 0Z" style="fill:#6b3f2a"/><path d="M-8 0Q-3-6 0-16Q-7-11-11 0Z" style="fill:#fff8ea"/>' +
    // the bands round its roof
    '<path d="M-19-22.300Q0-17 19-22.300L16.500-24.300Q0-19.500-16.500-24.300ZM-11-28.500Q0-25 11-28.500L9.700-30Q0-27-9.700-30Z" style="fill:#b9493a"/><path d="M-29-17Q-24.500-14.500-20-17Q-15-14.500-10-17Q-4.500-14.500 1-17Q6-14.500 11-17Q16-14.500 21-17Q25-14.500 29-17" style="fill:none;stroke:#b9493a;stroke-width:1.600"/>' +
    '<path d="M0-45V-55" style="stroke:#8f6440;stroke-width:1.300;stroke-linecap:round"/><path d="M.5-55L11-52L.5-48.500Z" style="fill:#1f93a0"/><circle cy="-45" r="1.800" style="fill:#f2c14e"/>'
  );
})();

/** A long low tent of dark woven cloth, its front open on rugs and cushions, standing on (0, 0): 92 across and 34 high. */
const LONG_TENT =
  '<ellipse cx="6" cy="1" rx="50" ry="3.600" style="fill:#8f5a30;fill-opacity:.3"/>' +
  // its ropes
  '<path d="M-36-13L-47 1M36-13L49 1M-18-29L-31-15M20-31L34-14" style="stroke:#a9835a;stroke-width:.8"/>' +
  // inside: its back wall, a rug, cushions and a lamp
  '<path d="M-35 0V-13H36V0Z" style="fill:#5a3226"/><path d="M-29 1L-24-3.500H26L31 1Z" style="fill:#b9493a"/><path d="M-23.500-1H28M-25-2.400H26.500" style="stroke:#f0c765;stroke-width:.7;stroke-dasharray:2 1.400"/><path d="M-20-3Q-22-8-17-8.500Q-11-9-11-3ZM12-3Q11-8 16-8.500Q22-8.500 21-3Z" style="fill:#1f93a0"/><path d="M-13-3Q-14-7.500-9-7.500Q-4-7.500-5-3Z" style="fill:#f2ae3e"/><circle cx="4" cy="-10" r="4.500" style="fill:#ffd98a;fill-opacity:.35"/><path d="M4-15V-12.500M2.600-12.500H5.400L6.200-9.500L4-7.500L1.800-9.500Z" style="fill:#ffe3a0;stroke:#c9923f;stroke-width:.6"/>' +
  // the roof, held up on two poles, with its woven bands
  '<path d="M-38-12C-32-17-25-24-18-30C-10-24-2-23 3-24C9-25 15-28 20-32C27-25 33-18 39-12C35-9.500 31-11 27-12.500C22-9.500 17-10.500 13-12.500C8-9.500 3-10.500-1-12.500C-6-9.500-11-10.500-15-12.500C-20-9.500-25-10.500-28-12.500C-31-10.500-35-9.500-38-12Z" style="fill:#7d4034"/>' +
  '<path d="M20-32C27-25 33-18 39-12C35-9.500 31-11 27-12.500C28-18 25-26 20-32Z" style="fill:#5f2f28"/>' +
  '<path d="M-31-17.500C-20-21-2-17.500 6-18.500C16-19.500 26-20.500 33-17.500M-25-23.500C-14-24.500 0-20.500 7-21.500C14-22.500 21-26 26-25.500" style="fill:none;stroke:#e9c48f;stroke-width:1.500"/><path d="M-18-30V-33M20-32V-35" style="stroke:#a9835a;stroke-width:1.300;stroke-linecap:round"/>';

/** A pool in the sand, `w` px wide, its middle at (x, y), with the sky in it. */
function water(x, y, w) {
  /** Its outline `k` times its size, `down` px lower: three ovals running into one another. */
  const shape = (k, down = 0) =>
    oval(x - w * 0.16 * k, y + down, w * 0.34 * k, w * 0.09 * k) +
    oval(x + w * 0.13 * k, y + down + w * 0.022, w * 0.37 * k, w * 0.082 * k) +
    oval(x + w * 0.02 * k, y + down - w * 0.03, w * 0.26 * k, w * 0.08 * k);
  return `<path d="${shape(1.07, w * 0.012)}" style="fill:#cf9552"/><path d="${shape(1)}" style="fill:#3d9aa3"/><path d="${shape(0.93, w * 0.012)}" style="fill:#5fbcc0"/><path d="${shape(0.68, w * 0.022)}" style="fill:#93d6d3"/><path d="M${fx(x - w * 0.3)} ${fx(y + w * 0.03)}q${fx(w * 0.08)} ${fx(-w * 0.01)} ${fx(w * 0.16)} 0M${fx(x + w * 0.02)} ${fx(y + w * 0.062)}q${fx(w * 0.06)} ${fx(-w * 0.008)} ${fx(w * 0.12)} 0M${fx(x + w * 0.12)} ${fx(y - w * 0.01)}q${fx(w * 0.08)} ${fx(-w * 0.01)} ${fx(w * 0.17)} 0" style="fill:none;stroke:#fff;stroke-opacity:.85;stroke-width:${fx(w * 0.011)};stroke-linecap:round"/>`;
}

/** A tuft of grass growing at (0, 0), `size` px tall: n blades, by turns in two colours. */
function grassTuft(r, size, [light, dark], n = 11) {
  const d = ['', ''];
  for (let i = 0; i < n; i++) {
    const a = -52 + (104 * i) / (n - 1) + between(r, -7, 7);
    const [ex, ey] = go(0, 0, a, size * between(r, 0.62, 1) * (1 - Math.abs(a) / 260));
    const [mx, my] = go(0, 0, a * 0.35, size * 0.55);
    const w = size * 0.028;
    d[i % 2] +=
      `M${fx(-w)} 0Q${fx(mx - w)} ${fx(my)} ${fx(ex)} ${fx(ey)}Q${fx(mx + w)} ${fx(my)} ${fx(w)} 0Z`;
  }
  return `<path d="${d[0]}" style="fill:${dark}"/><path d="${d[1]}" style="fill:${light}"/>`;
}

// A fennec, the little fox of the desert, sitting with its feet on (0, 0), in a box from (-34, -86) 70 x 90: its tail, itself, and its ears.
const FENNEC_BOX = '-34 -86 70 90';

const FENNEC_TAIL =
  '<path d="M4-9C14-7 22-10 23.500-18C24-22 25-27 29.500-31C34-26 36.500-19 34.500-11C31.500 0 17 3 5 0Z" style="fill:#e9b877"/><path d="M23.800-20.500C24.500-24 26-28 29.500-31C33-27 35.300-22 35.200-17C32-14.500 26.500-16 23.800-20.500Z" style="fill:#7a5236"/>';

const FENNEC =
  '<ellipse cx="2" cy="0" rx="25" ry="3" style="fill:#8f5a30;fill-opacity:.35"/>' +
  '<path d="M-12 0C-15-14-12-31-2-35C11-33 21-15 17 0Z" style="fill:#f2c88f"/><path d="M3 0C1-11 8-18 14-15C20-11 21-4 18 0Z" style="fill:#e9b877"/><path d="M-10.500-3C-13-15-10-28-3.500-32C2-25 1-9-1-1Z" style="fill:#fff3df"/>' +
  '<path d="M-11 0C-12-6-11-13-9-18M-2 0C-2-6-2-13-3-18" style="fill:none;stroke:#f2c88f;stroke-width:5;stroke-linecap:round"/><path d="M-14 0.500a2.800 2.200 0 0 1 5.600 0ZM-5 0.500a2.800 2.200 0 0 1 5.600 0Z" style="fill:#fff3df"/>' +
  '<path d="M-20-47C-19-55-11-59-4-59C4-59 12-55 13-47C12-41 3-36-4-31.500C-10-36-19-41-20-47Z" style="fill:#f2c88f"/><path d="M-19.500-45C-14-46-8-42-4-36C0-42 7-46 12.500-45C9-39 2-35-4-31.500C-10-35-16-39-19.500-45Z" style="fill:#fff3df"/>' +
  '<ellipse cx="-11" cy="-47" rx="2.300" ry="2.800" style="fill:#2c1a12"/><ellipse cx="4" cy="-47" rx="2.300" ry="2.800" style="fill:#2c1a12"/><circle cx="-11.700" cy="-48" r=".8" style="fill:#fff"/><circle cx="3.300" cy="-48" r=".8" style="fill:#fff"/><path d="M-6.200-36.500Q-4-38-1.800-36.500Q-3-34-4-34Q-5-34-6.200-36.500Z" style="fill:#2c1a12"/>';

/** One of the fennec's big ears: side -1 its left as we see it, 1 its right. */
const fennecEar = (side) =>
  `<g transform="translate(-3.500 0) scale(${side} 1)"><path d="M2-56C3-70 12-80 20-83C25-76 24-61 13.500-50Z" style="fill:#f2c88f"/><path d="M5-57C6.500-68 13-75 18.500-78C21.500-72 20-62 12-54Z" style="fill:#f7c4ab"/></g>`;

/** The fennec with its feet at (x, y), `tall` px high: it swishes its tail and turns an ear now and then. */
function sitting(x, y, tall) {
  const [w, h] = [(tall * 70) / 90, tall];
  const at = [x - (w * 34) / 70, y - (h * 86) / 90, w, h, FENNEC_BOX];
  return (
    sprite('dunes-brush', ...at, FENNEC_TAIL, { 'transform-origin': '63% 89%' }) +
    sprite('dunes-ear', ...at, fennecEar(-1), {
      'transform-origin': '34% 36%',
      '--turn': '-9deg',
      '--delay': '-2s',
    }) +
    sprite('dunes-ear', ...at, fennecEar(1), {
      'transform-origin': '53% 36%',
      '--turn': '12deg',
      '--delay': '-5.5s',
    }) +
    stays(sprite('dunes-shape', ...at, FENNEC))
  );
}

/** A bird soaring, seen from below, in a 40 x 16 box. */
const SOARER =
  '<svg viewBox="0 0 40 16"><path d="M.6 4.500C6 1.500 12 2.400 16.800 5.600L18.300 4L20 2.800L21.700 4L23.200 5.600C28 2.400 34 1.500 39.400 4.500L36.500 4.900L37.800 6.200L34.700 6L35.500 7.300L32.500 6.900C29.500 7.700 25.500 9.600 22 11.300L23.400 14.800L20 14L16.600 14.800L18 11.300C14.500 9.600 10.500 7.700 7.500 6.900L4.500 7.300L5.300 6L2.200 6.200L3.500 4.900Z" style="fill:#8a5f45"/></svg>';

// The camels' cloths: [cloth, its band].
const CLOTHS = [
  ['#b9493a', '#f0c765'],
  ['#1f93a0', '#fbe6c2'],
  ['#d98a2b', '#8f3527'],
  ['#8b4a7e', '#f0c765'],
];

/** One camel, `ch` px tall, its left and top at (x, y), taking a step every `pace` seconds, `late` seconds into it. cloth: which of CLOTHS it wears. */
function camelAt(x, y, ch, pace, late, cloth = 0) {
  const legs = CAMEL_LEGS.map(
    (d, pair) =>
      `<svg class="dunes-leg" viewBox="0 0 40 30" style="--a:${CAMEL_SWING}deg;--hip:${fx(CAMEL_HIP * 100)}%;--d:${fx(pace)}s;--delay:${fx(-late - pair * pace * 0.5)}s"><path d="${d}" style="fill:${pair ? '#9b6b4c' : '#7c513a'}"/></svg>`
  );
  return `<i class="dunes-camel" style="left:${fx(x)}px;top:${fx(y)}px;width:${fx((ch * 40) / 30)}px;height:${fx(ch)}px"><svg viewBox="0 0 40 30" style="overflow:visible"><ellipse cx="22" cy="29.300" rx="17" ry="1.500" style="fill:#8f5a30;fill-opacity:.32"/></svg>${legs[0]}<svg viewBox="0 0 40 30">${camelArt(CLOTHS[cloth % 4])}</svg>${legs[1]}</i>`;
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
    camels += camelAt(i * cw * 1.25, i % 2 ? ch * 0.03 : 0, ch, pace, pace * i * 0.29, n - 1 - i);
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

// The flowers that come up in the desert's win: petals, heart.
const DESERT_BLOOMS = [
  ['#f0628a', '#ffe08a'],
  ['#f59a3c', '#8f3527'],
  ['#a06bd6', '#ffe08a'],
  ['#ffd23e', '#c9762f'],
  ['#fff4e6', '#f2ae3e'],
];

/** A patch of flowers about (0, 0), `w` px wide: `n` of them on short stems, of two kinds. */
function bloomPatch(r, w, n, kinds) {
  let [stems, leaves] = ['', ''];
  const heads = [];
  for (let i = 0; i < n; i++) {
    const [x, y] = [w * 0.42 * (((i + 0.5) / n) * 2 - 1), w * between(r, -0.13, 0)];
    const [tall, lean] = [w * between(r, 0.09, 0.2), w * between(r, -0.03, 0.03)];
    stems += `M${fx(x)} ${fx(y)}Q${fx(x)} ${fx(y - tall * 0.6)} ${fx(x + lean)} ${fx(y - tall)}`;
    leaves +=
      oval(x - w * 0.022, y - tall * 0.25, w * 0.034, w * 0.011, 32) +
      oval(x + w * 0.022, y - tall * 0.32, w * 0.034, w * 0.011, -32);
    heads.push([x + lean, y - tall, w * between(r, 0.036, 0.05), kinds[i % 3 ? 0 : 1]]);
  }
  heads.sort((a, b) => a[1] - b[1]);
  let h = '';
  for (const [x, y, q, [petal, heart]] of heads) {
    const turn = r() * 72;
    let d = '';
    for (let k = 0; k < 5; k++)
      d += oval(...go(x, y, turn + k * 72, q * 0.62), q * 0.46, q * 0.62, turn + k * 72);
    h += `<path d="${d}" style="fill:${petal}"/><path d="${ring(x, y, q * 0.34)}" style="fill:${heart}"/>`;
  }
  return `<path d="${stems}" style="fill:none;stroke:#5f8a45;stroke-width:${fx(w * 0.009)};stroke-linecap:round"/><path d="${leaves}" style="fill:#7ba253"/>${h}`;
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
 * A <div> of a scene, as HTML (dunes.css places it absolutely). `cls`: its classes;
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
const screen = (inner, cls = 'dunes-full') => `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;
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
/** A circle as path commands, so many can share one <path>. */
const ring = (x, y, q) =>
  `M${fx(x - q)} ${fx(y)}a${fx(q)} ${fx(q)} 0 1 1 ${fx(q * 2)} 0a${fx(q)} ${fx(q)} 0 1 1 ${fx(-q * 2)} 0`;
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
    (_, tag, cls) => `<${tag} class="${cls ? `${cls} ` : ''}dunes-stays"`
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
/** A point `d` away from (x, y) in direction `a` (degrees, 0 is up, clockwise). */
const go = (x, y, a, d) => [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];
/**
 * A picture that rocks about its foot (dunes-sway): `inner` is drawn about (0, 0),
 * the foot, which goes at (x, y); `box` is how far the drawing reaches from
 * there: [left, up, right, down] in px. `turn`: how many degrees it rocks.
 * `secs`: how long one swing takes; `delay`: how many seconds into it this one
 * is.
 */
function rocker(x, y, box, inner, { turn = 1.2, secs = 7, delay = 0 } = {}) {
  const [l, u, rt, d] = box;
  const w = l + rt;
  const h = u + d;
  return sprite('dunes-sway', x - l, y - u, w, h, `${fx(-l)} ${fx(-u)} ${fx(w)} ${fx(h)}`, inner, {
    'transform-origin': `${fx(l)}px ${fx(u)}px`,
    '--turn': deg(turn),
    '--d': `${fx(secs)}s`,
    '--delay': `${fx(-delay)}s`,
  });
}

/**
 * Something growing in the sand (`art`, seen through the viewBox `view`), w x h px, in the middle
 * of a square of `size` px, swaying a hair.
 */
const leaning = (size, w, h, view, art) =>
  box(size, size, sprite('dunes-lean', (size - w) / 2, (size - h) / 2, w, h, view, art));

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="dunes ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- extras ----------------
// (These aren't in the scene, and nothing above needs them. To do without them, delete this part, the
// one at the end of dunes.css, and their lines in the list of items below.)

// A rider sitting up on a camel and holding its rope, in the camel's own 40 x 30 box (and out of the top of it).
const RIDER =
  '<path d="M15.200 5.500C14.600 1 15.600-3.400 18.600-4.200C21.600-3.600 23 .8 22.600 5.600L24.400 11.500H20.800L19.400 6.500Z" style="fill:#fff1d8"/><path d="M19.800-1.200C22.500 1 24 3 26.400 3.600" style="fill:none;stroke:#e9d5b5;stroke-width:1.700;stroke-linecap:round"/><path d="M26.400 3.600C29 5.800 32 6 34.600 4.900" style="fill:none;stroke:#6d4631;stroke-width:.4"/><circle cx="19.200" cy="-6.400" r="2.100" style="fill:#8f5a3c"/><path d="M16.700-6.800C16.500-9.600 21.500-10.200 21.700-7.200C20-7.800 18.500-7.600 16.700-6.800ZM17-7C16-5 16-3.500 16.600-2.500L18-4.500Z" style="fill:#1f93a0"/>';

/** A camel with a rider on it, `size` px long, walking where it is. */
export function camelRider(size) {
  const [x, y, k] = [size * 0.08, size * 0.3, (size * 0.64) / 30];
  return box(
    size,
    size,
    camelAt(x, y, k * 30, 1.7, 0, 0) +
      sprite('dunes-shape', x, y - k * 12, k * 40, k * 42, '0 -12 40 42', RIDER)
  );
}

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#c8e2ea, #e9ecdc 42%, #fbe7c4)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'fennec', name: { en: 'Fennec fox', es: 'Zorro fénec' }, draw: (s) => fennec(s) },
  { id: 'camel', name: { en: 'Camel', es: 'Camello' }, draw: (s) => camel(s) },
  { id: 'oasis', name: { en: 'Oasis', es: 'Oasis' }, fills: true, wide: true, draw: (w, h) => oasis(w, h) },
  { id: 'long-tent', name: { en: 'Desert tent', es: 'Tienda del desierto' }, draw: (s) => longTent(s) },
  { id: 'prickly-pear', name: { en: 'Prickly pear', es: 'Nopal' }, draw: (s) => pricklyPear(s) },
  {
    id: 'caravan',
    name: { en: 'Camel caravan', es: 'Caravana de camellos' },
    fills: true,
    wide: true,
    draw: (w, h) => camelCaravan(w, h),
  },
  { id: 'palm', name: { en: 'Date palm', es: 'Palmera datilera' }, draw: (s) => palmTree(s) },
  { id: 'town', name: { en: 'Mud-brick town', es: 'Pueblo de adobe' }, draw: (s) => mudBrickTown(s) },
  {
    id: 'dunes',
    name: { en: 'Sand dunes', es: 'Dunas de arena' },
    fills: true,
    wide: true,
    draw: (w, h) => sandDunes(w, h),
  },
  { id: 'flowers', name: { en: 'Desert flowers', es: 'Flores del desierto' }, draw: (s) => desertFlowers(s) },
  { id: 'round-tent', name: { en: 'Round tent', es: 'Tienda redonda' }, draw: (s) => roundTent(s) },
  { id: 'tumbleweed', name: { en: 'Tumbleweed', es: 'Planta rodadora' }, draw: (s) => rollingTumbleweed(s) },
  { id: 'bird', name: { en: 'Soaring bird', es: 'Ave planeando' }, draw: (s) => bird(s) },
  { id: 'sun', name: { en: 'Morning sun', es: 'Sol de la mañana' }, draw: (s) => sun(s) },
  { id: 'grass', name: { en: 'Dry grass', es: 'Hierba seca' }, draw: (s) => dryGrass(s) },
  {
    id: 'sand',
    name: { en: 'Sand on the wind', es: 'Arena al viento' },
    fills: true,
    draw: (w, h) => sandOnTheWind(w, h),
  },
  // (the extras: they aren't in the scene)
  { id: 'rider', name: { en: 'Camel rider', es: 'Jinete en camello' }, draw: (s) => camelRider(s) },
];
