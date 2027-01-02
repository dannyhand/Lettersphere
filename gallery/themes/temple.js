/*! Temple, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// Inside a great stone hall at twilight: a rose window high up and a row of
// tall ones under it, their colours falling in shafts and lying on the floor,
// pillars, and candles burning. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and temple.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="temple.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, rose } from './temple.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = rose(280); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, rose, tallWindow, tallWindows, candle,
// candlelight, glassFlower, stainedGlass, lightShafts, litFloor, arcade.
//
// (Where a style has `--dots` in it, that does nothing by itself. It tells js/slim.js, in Lettersphere's
// repo, what it can make smaller for a phone with little memory.)

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(40), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="temple temple-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Temple: inside a great stone hall at twilight: a rose window high up and a
 * row of tall ones under it, their colours falling in shafts and lying on the
 * floor, pillars, and candles burning.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const fy = H * (wide ? 0.8 : 0.76); // where the floor meets the far wall
  const vx = W / 2;
  let h = TEMPLE_PAINT + el('temple-glow', { background: 'linear-gradient(#141030, #241e4a 60%, #2f2859)' });
  // the far wall's stones
  let joints = '';
  const bh = M * 0.075;
  for (let j = 0, y = 0; y < fy; j++, y += bh) {
    joints += `M0 ${fx(y)}H${fx(W)}`;
    for (let x = (j % 2) * bh; x < W; x += bh * 2) joints += `M${fx(x)} ${fx(y)}v${fx(bh)}`;
  }
  let wall = `<path d="${joints}" style="fill:none;stroke:#0d0a22;stroke-opacity:.35;stroke-width:1.2"/>`;
  // the windows. The tall ones, in two sets of colours, are drawn once each and used again: [x, height]
  // (the rose stays clear of the arch overhead: in a wider window it's no bigger than that leaves)
  const [rx, ry, rr] = wide ? [vx, H * 0.27, H * 0.24] : [vx, H * 0.2, Math.min(W * 0.335, H * 0.185)];
  wall += `<circle cx="${fx(rx)}" cy="${fx(ry)}" r="${fx(rr * 1.7)}" style="fill:url(#temple-roseglow)"/>`;
  const tall = wide
    ? [
        [-0.585, 0.36],
        [-0.39, 0.42],
        [-0.13, 0.22],
        [0, 0.25],
        [0.13, 0.22],
        [0.39, 0.42],
        [0.585, 0.36],
      ].filter(([x]) => W / 2 - H * (Math.abs(x) + 0.04) > W * 0.045 + M * 0.08) // (none half behind a pillar)
    : [
        [-0.28, 0.19],
        [-0.14, 0.215],
        [0, 0.225],
        [0.14, 0.215],
        [0.28, 0.19],
      ];
  tall.forEach(([x, t], i) => {
    const S = (H * t) / 205;
    const [X, Y] = [vx + (wide ? H : W) * x, fy - H * 0.035];
    const drawing =
      i < 2
        ? `<g id="temple-tall${i}">${lancet(r, i).replaceAll('temple-lancet', `temple-lancet${i}`)}</g>`
        : `<use href="#temple-tall${i % 2}"/>`;
    wall += put(drawing, X, Y, S, S);
  });
  h += strip(W, H, wall, 0, fy) + '<div class="temple-full temple-onwall"></div>'; // (the win lights the wall here)
  // the rose window: its glass, light moving behind it, and the stone in front
  const [glass, stone] = roseWindow(r);
  const Q = rr * 1.06;
  const spot = [rx - Q, ry - Q, Q * 2, Q * 2, '-106 -106 212 212'];
  h += stays(sprite('', ...spot, glass));
  h += el(
    'temple-behind',
    {
      left: `${fx(rx - rr)}px`,
      top: `${fx(ry - rr)}px`,
      width: `${fx(rr * 2)}px`,
      height: `${fx(rr * 2)}px`,
    },
    '<div class="temple-sheen"></div><div class="temple-sheen temple-sheen-b"></div>'
  );
  h += sprite('', ...spot, stone);
  // the floor, running toward us in squares
  const deep = H - fy;
  let floor = `<rect x="0" y="${fx(fy)}" width="${fx(W)}" height="${fx(deep)}" style="fill:url(#temple-floor)"/>`;
  const lines = [0, 0.06, 0.14, 0.25, 0.4, 0.6, 0.85, 1.15]; // the rows of squares, far to near
  const size = (t) => M * 0.11 * (1 + t * 1.5); // a square's width there
  const cols = Math.ceil(W / (M * 0.22)) + 1;
  const squares = []; // for the win: [row, its corners]
  for (let j = 0; j < lines.length - 1; j++) {
    const [w0, w1] = [size(lines[j]), size(lines[j + 1])];
    let dark = '';
    for (let i = -cols; i < cols; i++) {
      if (vx + i * w0 > W + w0 || vx + (i + 1) * w0 < -w0) continue;
      const [y0, y1] = [fy + deep * lines[j], fy + deep * lines[j + 1]];
      const corners = [
        [vx + i * w0, y0],
        [vx + (i + 1) * w0, y0],
        [vx + (i + 1) * w1, y1],
        [vx + i * w1, y1],
      ].map((p) => p.map(fx));
      squares.push([j, corners]);
      if ((i + j) % 2 === 0) dark += shape(corners);
    }
    floor += `<path d="${dark}" style="fill:#4a417d;fill-opacity:.55"/>`;
  }
  floor += `<path d="M0 ${fx(fy)}H${fx(W)}" style="stroke:#0d0a22;stroke-width:3"/><path d="M0 ${fx(fy + 2)}H${fx(W)}" style="stroke:#8077bd;stroke-opacity:.4"/>`;
  h += stays(strip(W, H, floor, fy - 4)) + '<div class="temple-full temple-onfloor"></div>'; // (and the floor here)
  layout.temple = { rose: [rx, ry, rr], squares, fy };
  // the shafts of light from the rose and the colours they leave on the floor,
  // in two sets that brighten in turn: [x (of its half), colour]
  const light = ['', ''];
  [-0.36, -0.2, -0.05, 0.1, 0.24, 0.4].forEach((x, c) => {
    light[c % 2] += poly(
      [
        [rx + rr * (x * 0.8 - 0.1), ry + rr * 0.97],
        [rx + rr * (x * 0.8 + 0.1), ry + rr * 0.97],
        [vx + M * (x * 1.1 + 0.1), H * 0.97],
        [vx + M * (x * 1.1 - 0.1), H * 0.97],
      ],
      `fill:url(#temple-ray${c})`
    );
  });
  [
    [-0.3, 0.3, 0],
    [-0.16, 0.62, 1],
    [0.02, 0.34, 2],
    [0.19, 0.66, 4],
    [0.33, 0.34, 5],
    [0, 0.86, 3],
    [-0.36, 0.8, 5],
    [0.38, 0.86, 0],
  ].forEach(([x, y, c]) => {
    light[c % 2] +=
      `<ellipse cx="${fx(vx + M * x)}" cy="${fx(fy + deep * y)}" rx="${fx(M * (0.08 + y * 0.07))}" ry="${fx(M * (0.022 + y * 0.03))}" style="fill:url(#temple-spot${c})"/>`;
  });
  light.forEach((l, i) => {
    h += band(W, H, 'temple-light', { '--delay': `${-i * 4.5}s`, '--dots': 2 }, l, ry + rr * 0.97);
  });
  // pillars at the two sides, their arches springing overhead, and candles at their feet
  const pw = M * (wide ? 0.085 : 0.062);
  const [by, foot] = [H * (wide ? 0.875 : 0.9), H * (wide ? 0.95 : 0.942)]; // the top and the foot of the pillars' bases
  let frame = '';
  for (const s of [-1, 1]) {
    const from = s < 0 ? 0 : W;
    const x = (t) => fx(from - s * M * t); // t (of M) in from that side
    const reach = wide ? 0.42 : 0.4;
    frame += `<path d="M${x(0)} 0V${fx(H * 0.3)}Q${x(0.02)} ${fx(H * 0.1)} ${x(reach)} 0Z" style="fill:#18142f"/><path d="M${x(0.05)} ${fx(H * 0.32)}Q${x(0.06)} ${fx(H * 0.1)} ${x(reach + 0.02)} -4" style="fill:none;stroke:#5a5190;stroke-width:${fx(M * 0.018)}"/><path d="M${x(0.056)} ${fx(H * 0.32)}Q${x(0.066)} ${fx(H * 0.1)} ${x(reach + 0.026)} -4" style="fill:none;stroke:#8f86cc;stroke-opacity:.7;stroke-width:1.4"/>`;
    const px = from - s * W * (wide ? 0.045 : 0.03);
    frame += pillar(px, 0, by, foot, pw);
  }
  // the candles, on the floor in front of them: [in from the side (of M), height, width]
  const flames = [];
  for (const s of [-1, 1]) {
    for (const [i, [d, t, k]] of [
      [0.05, 0.13, 0.03],
      [0.105, 0.09, 0.026],
      [0.155, 0.055, 0.028],
    ].entries()) {
      const [x, y, w] = [(s < 0 ? 0 : W) - s * M * d, H * 0.995 - M * 0.01 * i, M * k];
      const tip = y - M * (t + (s > 0 ? 0.02 * ((i + 1) % 2) : 0));
      frame +=
        `<ellipse cx="${fx(x + w * 0.15)}" cy="${fx(y - w * 0.02)}" rx="${fx(w * 1.05)}" ry="${fx(w * 0.24)}" style="fill:#0d0a22;fill-opacity:.55"/>` +
        waxCandle(x, y, tip, w);
      flames.push([x, tip, w]);
    }
  }
  h += screen(frame);
  for (const [x, y, w] of flames) h += candleFlame(x, y, w, between(r, 1.3, 2.2), r() * 2);
  // dust in the light
  for (let i = 0; i < 12; i++)
    h += el('temple-shape temple-float temple-mote', {
      left: `${fx(between(r, 18, 82))}%`,
      top: `${fx(between(r, 40, 92))}%`,
      opacity: fx(between(r, 0.4, 0.9)),
      '--dx': `${fx(between(r, -4, 4))}cqmin`,
      '--dy': `${fx(between(r, -8, -3))}cqmin`,
      ...timing(r, 5, 9),
    });
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The sun comes
 * through: the rose window blazes behind its stone, its colours run over the
 * floor square by square, and light fills the air.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.temple-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 2.5);
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
  // The win's pieces come in lots, as some go behind things in the scene. These
  // are the places of the first ones; what's left goes on top of it all.
  const places = ['.temple-onwall', '.temple-behind', '.temple-onfloor'];
  const layers = drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight).map((lot, i) => {
    // (one lot, in a layer of its own at its place)
    const layer = document.createElement('div');
    layer.className = 'temple-win';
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
 * Win: the sun comes through: the rose window blazes behind its stone, its
 * colours run over the hall's floor square by square, and light fills the air.
 */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  const { rose, squares, fy } = layout.temple;
  const [rx, ry, rr] = rose;
  const S = rr * 4.4;
  const wall = el('temple-flare temple-blaze', {
    left: `${fx(rx - S / 2)}px`,
    top: `${fx(ry - S / 2)}px`,
    width: `${fx(S)}px`,
    height: `${fx(S)}px`,
  });
  const glass = '<div class="temple-sunlit"></div>';
  // the floor, a row at a time from the wall to us, over and over in new colours
  let floor = '';
  const rows = Math.max(...squares.map((q) => q[0])) + 1;
  for (let pass = 0; pass < 2; pass++)
    for (let j = 0; j < rows; j++) {
      const row = squares.filter((q) => q[0] === j);
      let lit = '';
      for (const [, corners] of row) if (r() < 0.62) lit += poly(corners, `fill:${pick(r, BEAMS)}`);
      const ys = row[0][1].map((p) => p[1]);
      floor += band(
        W,
        H,
        'temple-square',
        { '--t': `${fx(0.15 + pass * 1.05 + j * 0.16)}s` },
        lit,
        Math.min(...ys),
        Math.max(...ys)
      );
    }
  // specks of coloured light coming down from the window
  let specks = '';
  for (let i = 0; i < 6; i++) {
    const bits = [];
    for (let k = 0; k < 16; k++) {
      const c = pick(r, BEAMS);
      bits.push([
        M * between(r, -0.17, 0.17),
        M * between(r, -0.17, 0.17),
        M * between(r, 0.012, 0.034),
        `radial-gradient(closest-side, #fff, ${c} 45%, transparent)`,
      ]);
    }
    specks += cluster('temple-shed', rx + rr * between(r, -0.6, 0.6), ry + rr * 0.4, bits, {
      '--dx': `${fx(M * (i / 5 - 0.5) * 0.9)}px`,
      '--dy': `${fx((fy - ry) * between(r, 0.8, 1.15))}px`,
      '--d': `${fx(between(r, 2, 2.6))}s`,
      '--t': `${fx(0.1 + i * 0.2)}s`,
    });
  }
  return [wall, glass, floor, specks];
}

// ---------------- one thing at a time ----------------

/** The rose window, `size` px across, light moving about behind its glass. Another `seed` colours its glass another way. */
export function rose(size, seed = 40) {
  const [glass, stone] = roseWindow(seeded(seed));
  const all = [0, 0, size, size, '-108 -108 216 216'];
  const rim = size * 0.038;
  return box(
    size,
    size,
    TEMPLE_PAINT +
      sprite('', ...all, glass) +
      el(
        'temple-behind',
        { inset: `${fx(rim)}px` },
        '<div class="temple-sheen"></div><div class="temple-sheen temple-sheen-b"></div>'
      ) +
      sprite('', ...all, stone)
  );
}

/** One of the tall pointed windows, `size` px tall. alt: 0 or 1, for its two sets of colours. */
export const tallWindow = (size, alt = 0) =>
  box(size, size, sprite('', 0, 0, size, size, '-108 -211 216 216', lancet(seeded(6 + alt), alt)));

/** Three of them side by side, `size` px across. */
export const tallWindows = (size) =>
  box(
    size,
    size,
    sprite(
      '',
      0,
      0,
      size,
      size,
      '-84 -208 212 212',
      [
        [-54, 0.84],
        [0, 1],
        [54, 0.84],
      ]
        .map(([x, k], i) =>
          put(lancet(seeded(8 + i), i % 2).replaceAll('temple-lancet', `temple-lancet${i}`), x + 22, 0, k)
        )
        .join('')
    )
  );

/** A candle, `size` px tall, burning. */
export function candle(size) {
  const w = size * 0.17;
  const tip = size * 0.4;
  return box(
    size,
    size,
    screen(
      `<ellipse cx="${fx(size / 2)}" cy="${fx(size * 0.93)}" rx="${fx(w * 1.15)}" ry="${fx(w * 0.24)}" style="fill:#8077bd"/><ellipse cx="${fx(size / 2)}" cy="${fx(size * 0.916)}" rx="${fx(w * 0.95)}" ry="${fx(w * 0.18)}" style="fill:#3a3364"/>` +
        waxCandle(size / 2, size * 0.925, tip, w)
    ) + candleFlame(size / 2, tip, w, 1.8, 0)
  );
}

/** Candles burning together, filling a box of `w` x `h` px. */
export function candlelight(w, h) {
  const r = seeded(9);
  const m = Math.min(w, h);
  const wide = m * 0.095;
  const n = Math.max(3, Math.round(w / (wide * 1.9)));
  let wax = '';
  let flames = '';
  for (const row of [0, 1])
    for (let i = 0; i < n; i++) {
      const x = (w * (i + (row ? 0.75 : 0.25) + between(r, -0.12, 0.12))) / n;
      const y = h * 1.02;
      const k = wide * between(r, 0.8, 1.15) * (row ? 1.1 : 0.85);
      const tip = y - m * (row ? between(r, 0.24, 0.46) : between(r, 0.52, 0.68));
      wax += waxCandle(x, y, tip, k);
      flames += candleFlame(x, tip, k, between(r, 1.3, 2.2), r() * 2);
    }
  return box(
    w,
    h,
    el('temple-glow', { background: 'linear-gradient(#141030, #241e4a 60%, #4a3a5e)' }) +
      screen(wax) +
      flames,
    'temple-cut'
  );
}

/** One medallion of stained glass, `size` px across: a flower in a ring of small pieces. kind: 0 to 3, for its colours. */
export function glassFlower(size, kind = 0) {
  const { piece, done } = glazing(seeded(3 + kind));
  const [rim, field, flower] = [
    [[G.gold, G.cobalt, G.ruby, G.cobalt], G.ruby, G.gold],
    [[G.gold, G.cobalt, G.ruby, G.cobalt], G.green, G.rose],
    [[G.gold, G.ruby], G.violet, G.straw],
    [[G.sky, G.blue], G.cobalt, G.white],
  ][kind % 4];
  medallion(piece, 0, 0, 0, 9, rim, field, flower);
  return box(
    size,
    size,
    sprite(
      '',
      0,
      0,
      size,
      size,
      '-11 -11 22 22',
      `<circle r="10.4" style="fill:#2a2450"/><circle r="10.4" style="fill:none;stroke:#8f86cc;stroke-width:.35"/>${done(0.36)}<circle r="9.5" style="fill:none;stroke:#0c0a1a;stroke-width:.5"/>`
    )
  );
}

/** Stained glass, filling a box of `w` x `h` px: blue diamonds with a flower here and there. */
export function stainedGlass(w, h) {
  const r = seeded(11);
  const { piece, done } = glazing(r);
  const u = Math.min(w, h) / 8; // (half a diamond)
  const [cols, rows] = [Math.ceil(w / u / 2) + 1, Math.ceil(h / u) + 1];
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const [x, y] = [(i * 2 + (j % 2)) * u, j * u];
      piece(
        shape([
          [x, y - u],
          [x + u, y],
          [x, y + u],
          [x - u, y],
        ]),
        pick(r, [G.cobalt, G.cobalt, G.blue, G.blue, G.blue, G.sky, G.violet, G.green])
      );
    }
  // the flowers: every so many diamonds along and down, each row shifted
  const looks = [
    [[G.gold, G.cobalt, G.ruby, G.cobalt], G.ruby, G.gold],
    [[G.gold, G.ruby], G.violet, G.straw],
    [[G.gold, G.cobalt, G.ruby, G.cobalt], G.green, G.rose],
  ];
  let k = 0;
  for (let j = 0; j * 4 * u < h + u * 3; j++)
    for (let i = 0; i * 5 * u < w + u * 4; i++)
      medallion(piece, (i * 5 + (j % 2) * 2.5 + 1) * u, (j * 4 + 2) * u, 0, u * 1.55, ...looks[k++ % 3]);
  return box(
    w,
    h,
    TEMPLE_PAINT +
      screen(done(fx(Math.max(1.2, u * 0.07)))) +
      '<div class="temple-pane"><div class="temple-sheen"></div><div class="temple-sheen temple-sheen-b"></div></div>',
    'temple-cut'
  );
}

/** Coloured light falling in shafts, filling a box of `w` x `h` px, two sets of it brightening in turn. */
export function lightShafts(w, h) {
  const m = Math.min(w, h * 1.6);
  const [top, floor] = [h * 0.02, h * 0.84];
  const sets = ['', ''];
  [-0.4, -0.24, -0.08, 0.08, 0.24, 0.4].forEach((x, c) => {
    const far = w / 2 + m * x * 1.15;
    sets[c % 2] +=
      poly(
        [
          [w / 2 + m * x * 0.42 - m * 0.05, top],
          [w / 2 + m * x * 0.42 + m * 0.05, top],
          [far + m * 0.1, floor],
          [far - m * 0.1, floor],
        ],
        `fill:url(#temple-ray${c})`
      ) +
      `<ellipse cx="${fx(far)}" cy="${fx(floor)}" rx="${fx(m * 0.14)}" ry="${fx(m * 0.045)}" style="fill:url(#temple-spot${c})"/>`;
  });
  return box(
    w,
    h,
    TEMPLE_PAINT +
      el('temple-glow', { background: 'linear-gradient(#141030, #241e4a 60%, #2f2859)' }) +
      screen(
        `<rect y="${fx(h * 0.76)}" width="${fx(w)}" height="${fx(h * 0.24)}" style="fill:url(#temple-floor)"/>`
      ) +
      sets.map((s, i) => el('temple-light', { inset: '0', '--delay': `${-i * 4.5}s` }, screen(s))).join(''),
    'temple-cut'
  );
}

/** A floor of squares with coloured light running over it, filling a box of `w` x `h` px. */
export function litFloor(w, h) {
  const r = seeded(4);
  const rows = [0, 0.09, 0.2, 0.34, 0.52, 0.74, 1.02]; // how far down each row begins
  const far = h * 0.12;
  /** How wide a square is so far down. */
  const size = (t) => Math.min(w, h * 1.5) * 0.15 * (1 + t * 1.7);
  const cols = Math.ceil(w / size(0) / 2) + 1;
  let dark = '';
  let lit = '';
  for (let j = 0; j < rows.length - 1; j++) {
    const [w0, w1] = [size(rows[j]), size(rows[j + 1])];
    const [y0, y1] = [far + (h - far) * rows[j], far + (h - far) * rows[j + 1]];
    let row = '';
    for (let i = -cols; i < cols; i++) {
      const corners = [
        [w / 2 + i * w0, y0],
        [w / 2 + (i + 1) * w0, y0],
        [w / 2 + (i + 1) * w1, y1],
        [w / 2 + i * w1, y1],
      ];
      if (corners[1][0] < 0 && corners[2][0] < 0) continue;
      if (corners[0][0] > w && corners[3][0] > w) continue;
      if ((i + j) % 2 === 0) dark += shape(corners);
      if (r() < 0.6) row += poly(corners, `fill:${pick(r, BEAMS)}`);
    }
    lit += el('temple-run', { inset: '0', '--delay': `${fx(j * 0.24 - 3)}s` }, screen(row));
  }
  return box(
    w,
    h,
    TEMPLE_PAINT +
      el('temple-glow', { background: '#141030' }) +
      screen(
        `<rect y="${fx(far)}" width="${fx(w)}" height="${fx(h - far)}" style="fill:url(#temple-floor)"/><path d="${dark}" style="fill:#4a417d;fill-opacity:.55"/>`
      ) +
      lit,
    'temple-cut'
  );
}

/** A row of pillars with arches between them, filling a box of `w` x `h` px. */
export function arcade(w, h) {
  const m = Math.min(w, h);
  const gap = Math.min(w * 0.5, m * 0.72); // from one pillar to the next
  const n = Math.ceil(w / gap / 2) + 1;
  const pw = m * 0.085;
  const [spring, by] = [h - Math.min(h * 0.66, m * 1.1), h * 0.9]; // where the arches start, the tops of the bases
  let arches = '';
  let pillars = '';
  for (let i = -n; i < n; i++) {
    const [x0, x1] = [w / 2 + i * gap, w / 2 + (i + 1) * gap];
    const mid = (x0 + x1) / 2;
    const top = spring - gap * 0.62;
    const arch = `M${fx(x0)} ${fx(spring)}Q${fx(x0)} ${fx(spring - gap * 0.42)} ${fx(mid)} ${fx(top)}Q${fx(x1)} ${fx(spring - gap * 0.42)} ${fx(x1)} ${fx(spring)}`;
    arches +=
      `<path d="${arch}V${fx(h)}H${fx(x0)}Z" style="fill:url(#temple-roseglow)"/>` +
      `<path d="${arch}" style="fill:none;stroke:#5a5190;stroke-width:${fx(pw * 0.42)}"/><path d="${arch}" style="fill:none;stroke:#8f86cc;stroke-opacity:.8;stroke-width:1.5"/>`;
    pillars += pillar(x0, spring - pw * 0.2, by, h, pw);
    pillars += `<path d="M${fx(x0 - pw * 1.3)} ${fx(spring - pw * 0.55)}H${fx(x0 + pw * 1.3)}L${fx(x0 + pw)} ${fx(spring + pw * 0.2)}H${fx(x0 - pw)}Z" style="fill:#5a5190"/>`;
  }
  return box(
    w,
    h,
    TEMPLE_PAINT +
      el('temple-glow', { background: 'linear-gradient(#141030, #241e4a 60%, #2f2859)' }) +
      screen(arches + pillars),
    'temple-cut'
  );
}

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

/** A number cut to one decimal: enough for small shapes there are hundreds of, and half the text. */
const tenth = (n) => Math.round(n * 10) / 10;

// The glass: deep blues and rubies most of all, as in the great old windows,
// with gold, green, violet and white among them.
const G = {
  cobalt: '#1f3fae',
  blue: '#2f63d8',
  sky: '#6fb1f3',
  ruby: '#c21f3c',
  rose: '#ea5a6c',
  gold: '#f0b02e',
  straw: '#f8dd8c',
  green: '#1f9b6c',
  violet: '#7044c9',
  white: '#e6efff',
};

const CAME = '#0c0a1a';

/**
 * Pieces of coloured glass held in lead. piece(d, colour) adds one, in the
 * shape `d`: no two pieces of one colour come out quite alike, as in real old
 * glass. done(w) gives the lot, gathered by colour so that hundreds of pieces
 * are a few dozen shapes, with leads w wide between them. A piece that lies
 * over others (a flower on its ground) is on a higher `level`, 0 to 4.
 */
function glazing(r) {
  const levels = Array.from({ length: 5 }, () => new Map()); // each: colour -> its pieces, in one path
  return {
    // Add a piece of glass, the path d, a little lighter or darker than its colour. level: which of
    // the window's layers it goes in.
    piece(d, colour, level = 0) {
      const [to, k] = pick(r, [
        ['#ffffff', 0.34],
        ['#ffffff', 0.16],
        ['#ffffff', 0],
        [CAME, 0.18],
        [CAME, 0.36],
      ]);
      const c = mix(colour, to, k);
      const panes = levels[level];
      panes.set(c, (panes.get(c) || '') + d);
    },
    // the window, once all its pieces are in: a path for each colour on each layer, leaded with lines `w` thick
    done(w) {
      let s = '';
      for (const panes of levels) for (const [c, d] of panes) s += `<path d="${d}" style="fill:${c}"/>`;
      return `<g style="stroke:${CAME};stroke-width:${w};stroke-linejoin:round">${s}</g>`;
    },
  };
}

/** A closed shape through points, as path commands. */
const shape = (pts) => `M${pts.map(([x, y]) => `${tenth(x)} ${tenth(y)}`).join('L')}Z`;

/** A round piece of glass. */
const round = (x, y, q) => ring(tenth(x), tenth(y), tenth(q));

/** A piece of a ring: from angle a0 to a1 (degrees) and d0 to d1 from the middle. */
const wedge = (a0, a1, d0, d1) => {
  const mid = (a0 + a1) / 2;
  return shape([
    go(0, 0, a0, d0),
    go(0, 0, a0, d1),
    go(0, 0, mid, d1),
    go(0, 0, a1, d1),
    go(0, 0, a1, d0),
    go(0, 0, mid, d0),
  ]);
};

/**
 * Four round petals about (x, y), as one shape: each 0.62 q in radius, and that far out. turn: how
 * far round they're turned (degrees).
 */
const quatrefoil = (x, y, q, turn = 0) =>
  [0, 90, 180, 270].map((a) => ring(...go(x, y, a + turn, q * 0.62), q * 0.62)).join('');

/**
 * A medallion of glass about (x, y), q from its middle to its edge, turned `a` degrees: a ring of
 * small pieces (`rim`: their colours, by turns), a ground (`field`: its colour), and a flower
 * (`flower`: its colour). piece: from glazing().
 */
function medallion(piece, x, y, a, q, rim, field, flower) {
  /** A place on it: t degrees round, k (of q) from its middle. */
  const at = (t, k) => go(x, y, a + t, q * k);
  const n = 8;
  for (let i = 0; i < n; i++)
    piece(
      shape([
        at((i * 360) / n, 0.7),
        at((i * 360) / n, 1),
        at(((i + 0.5) * 360) / n, 1.04),
        at(((i + 1) * 360) / n, 1),
        at(((i + 1) * 360) / n, 0.7),
      ]),
      rim[i % rim.length],
      1
    );
  piece(round(x, y, q * 0.72), field, 2);
  for (let i = 0; i < 4; i++) piece(round(...at(i * 90 + 45, 0.36), q * 0.25), flower, 3);
  piece(round(x, y, q * 0.2), G.white, 4);
}

/**
 * A rose window, 100 from its middle to its rim, as two pictures: its glass,
 * and the stone tracery that goes over it. Twelve lights round an eye, twelve
 * more outside them, and a ring of small round ones at the rim, every one
 * filled with small leaded pieces: a border, a blue ground, and medallions.
 */
function roseWindow(r) {
  const { piece, done } = glazing(r);
  const blues = [G.cobalt, G.cobalt, G.blue, G.blue, G.sky];
  // the eye
  for (let i = 0; i < 8; i++) {
    piece(wedge(i * 45, i * 45 + 45, 4.4, 9.4), i % 2 ? G.ruby : G.blue);
    for (let k = 0; k < 2; k++)
      piece(wedge(i * 45 + k * 22.5, i * 45 + k * 22.5 + 22.5, 9.4, 13.2), (i + k) % 2 ? G.gold : G.green);
  }
  piece(round(0, 0, 4.4), G.straw, 1);
  // a light's glass, from d0 to d1 out: borders down its two sides in small
  // pieces (`borders`: their colours, by turns), a blue ground between them. In
  // degrees: mid, the angle of its middle; half, half its width; edge, half the
  // width of the ground
  const ground = (mid, half, edge, d0, d1, borders) => {
    let k = 0;
    for (let d = d0; d < d1; d += 4.6, k++)
      for (const side of [-1, 1])
        piece(
          wedge(mid + side * edge, mid + side * half, d, Math.min(d1, d + 4.6)),
          borders[k % borders.length]
        );
    for (const [a0, a1] of [
      [-edge, 0],
      [0, edge],
    ])
      for (let d = d0; d < d1;) {
        const next = d1 - d < 9 ? d1 : d + between(r, 4.5, 7.5);
        piece(wedge(mid + a0, mid + a1, d, next), pick(r, blues));
        d = next;
      }
  };
  for (let i = 0; i < 12; i++) {
    const a = i * 30;
    ground(a, 15, 7.4, 13.5, 47, [G.ruby, G.straw, G.ruby, G.green]);
    medallion(
      piece,
      ...go(0, 0, a, 37.4),
      a,
      6.2,
      [G.gold, G.ruby],
      i % 2 ? G.violet : G.ruby,
      i % 2 ? G.straw : G.sky
    );
    const [x, y] = go(0, 0, a, 25.5);
    piece(
      shape([go(x, y, a, 4.2), go(x, y, a + 90, 2.4), go(x, y, a + 180, 4.2), go(x, y, a - 90, 2.4)]),
      G.gold,
      2
    );
    const b = a + 15;
    ground(b, 15, 9.6, 47, 82, [G.ruby, G.white, G.green, G.gold]);
    medallion(
      piece,
      ...go(0, 0, b, 67.5),
      b,
      9,
      [G.gold, G.cobalt, G.ruby, G.cobalt],
      i % 2 ? G.green : G.ruby,
      i % 2 ? G.rose : G.gold
    );
    for (const d of [54, 78.6]) {
      const [px, py] = go(0, 0, b, d);
      const q = d > 60 ? 2.5 : 3.6;
      piece(
        shape([
          go(px, py, b, q * 1.2),
          go(px, py, b + 90, q),
          go(px, py, b + 180, q * 1.2),
          go(px, py, b - 90, q),
        ]),
        d > 60 ? G.straw : G.rose,
        2
      );
    }
  }
  for (let i = 0; i < 24; i++) {
    const a = i * 15 + 7.5;
    for (const [a0, a1] of [
      [-7.5, 0],
      [0, 7.5],
    ])
      piece(wedge(a + a0, a + a1, 82, 98), pick(r, blues));
    const [x, y] = go(0, 0, a, 91);
    for (let k = 0; k < 4; k++) piece(round(...go(x, y, a + k * 90, 3.5), 3), i % 2 ? G.ruby : G.gold, 1);
    piece(round(x, y, 1.9), i % 2 ? G.straw : G.white, 2);
  }
  const glass = `<circle r="99" style="fill:${G.cobalt}"/>${done(0.75)}<circle r="99" style="fill:url(#temple-shine)"/>`;
  // the stone: a disc with a hole for each light
  let holes = ring(0, 0, 12.4);
  for (let i = 0; i < 12; i++) {
    const a = i * 30;
    // a point t degrees from the light's middle, d from the window's
    const p = (t, d) =>
      go(0, 0, a + t, d)
        .map(fx)
        .join(' ');
    holes += `M${p(-7.4, 15.4)}L${p(-12.7, 38)}A8.5 8.5 0 0 1 ${p(12.7, 38)}L${p(7.4, 15.4)}Z`;
    const b = 15;
    holes += `M${p(b - 6.2, 50.4)}Q${p(b - 12.4, 57)} ${p(b - 13.3, 66.5)}A15.4 15.4 0 0 1 ${p(b + 13.3, 66.5)}Q${p(b + 12.4, 57)} ${p(b + 6.2, 50.4)}Q${p(b, 48.6)} ${p(b - 6.2, 50.4)}Z`;
    holes += ring(...go(0, 0, a, 54.2), 4.3) + ring(...go(0, 0, a, 80), 4);
  }
  for (let i = 0; i < 24; i++) holes += quatrefoil(...go(0, 0, i * 15 + 7.5, 91), 5.7, i * 15 + 7.5);
  const stone =
    `<path d="${ring(0, 0, 106)}${holes}" style="fill:#2a2450;fill-rule:evenodd"/><path d="${holes}" transform="translate(.5 .7)" style="fill:none;stroke:#7a70b8;stroke-opacity:.75;stroke-width:.8"/><path d="${holes}" style="fill:none;stroke:#0d0a20;stroke-width:.9"/>` +
    `<circle r="100.6" style="fill:none;stroke:#7a70b8;stroke-opacity:.55;stroke-width:1"/><circle r="105.6" style="fill:none;stroke:#8f86cc;stroke-opacity:.8;stroke-width:1.4"/>`;
  return [glass, stone];
}

/**
 * A tall pointed window, 40 wide and 200 high, its foot at (0, 0): borders in
 * small pieces, a blue diamond ground, three medallions and a roundel. alt:
 * which of two sets of colours.
 */
function lancet(r, alt) {
  const { piece, done } = glazing(r);
  for (let y = 0, k = 0; y > -196; y -= 7, k++)
    for (const side of [-1, 1])
      piece(
        shape([
          [side * 18, y],
          [side * 13.4, y],
          [side * 13.4, y - 7],
          [side * 18, y - 7],
        ]),
        [G.ruby, G.straw, alt ? G.green : G.blue, G.gold][k % 4]
      );
  // diamonds, blue, with a gold or red one here and there where the lines cross
  for (let j = 0, y = -5; y > -200; j++, y -= 5.5)
    for (let x = j % 2 ? -6.7 : -13.4; x < 14; x += 13.4) {
      const c =
        (j * 7 + Math.round(x)) % 9 === 0
          ? pick(r, [G.gold, G.rose])
          : pick(r, [G.cobalt, G.cobalt, G.blue, G.blue, G.sky, alt ? G.violet : G.blue]);
      piece(
        shape([
          [x, y - 5.5],
          [Math.min(13.4, x + 6.7), y],
          [x, y + 5.5],
          [Math.max(-13.4, x - 6.7), y],
        ]),
        c
      );
    }
  const fields = alt ? [G.green, G.ruby, G.violet] : [G.ruby, G.violet, G.ruby];
  fields.forEach((field, i) => {
    const y = -28 - i * 46;
    for (let k = 0; k < 12; k++)
      piece(
        shape([
          go(0, y, k * 30, 9.4),
          go(0, y, k * 30, 12.8),
          go(0, y, k * 30 + 30, 12.8),
          go(0, y, k * 30 + 30, 9.4),
        ]),
        k % 2 ? G.gold : G.cobalt,
        1
      );
    piece(round(0, y, 9.4), field, 2);
    for (let k = 0; k < 4; k++)
      piece(round(...go(0, y, k * 90, 4.6), 3.7), [G.straw, G.sky][(i + alt) % 2], 3);
    piece(round(0, y, 2.6), G.white, 4);
  });
  for (let k = 0; k < 8; k++)
    piece(
      shape([
        go(0, -167, k * 45, 3.4),
        go(0, -167, k * 45, 9.6),
        go(0, -167, k * 45 + 45, 9.6),
        go(0, -167, k * 45 + 45, 3.4),
      ]),
      k % 2 ? G.rose : G.gold,
      1
    );
  piece(round(0, -167, 3.4), G.white, 2);
  const opening = 'M-18 0V-160Q-18 -184 0 -200Q18 -184 18 -160V0Z';
  return `<clipPath id="temple-lancet"><path d="${opening}"/></clipPath><g clip-path="url(#temple-lancet)">${done(0.9)}<path d="M-18 -51H18M-18 -97H18M-18 -143H18" style="stroke:${CAME};stroke-width:2"/></g><path d="M-19 0V-160Q-19 -185 0 -202Q19 -185 19 -160V0Z" style="fill:none;stroke:#4d4580;stroke-width:4"/><path d="M-21.4 0V-160Q-21.4 -187 0 -205Q21.4 -187 21.4 -160V0" style="fill:none;stroke:#8077bd;stroke-opacity:.6;stroke-width:1"/>`;
}

const BEAMS = [G.ruby, G.gold, '#3f8df2', G.violet, '#e05fb2', '#4fc7e8'];

// The paints of Temple's drawings: a pillar, the shine on the rose window and its
// light on the wall, the floor, and the coloured light: a shaft and a spot of each.
const TEMPLE_PAINT = defs(
  lin(
    'temple-pillar',
    [
      [0, '#17132f'],
      [0.28, '#4a4279'],
      [0.5, '#6a61a3'],
      [0.72, '#3a3364'],
      [1, '#141029'],
    ],
    [0, 0, 1, 0]
  ) +
    rad('temple-shine', [
      [0, '#ffffff', 0.3],
      [0.55, '#ffffff', 0.06],
      [1, '#0a0820', 0.32],
    ]) +
    rad('temple-roseglow', [
      [0, '#9fb8ff', 0.5],
      [0.5, '#c77df0', 0.22],
      [1, '#c77df0', 0],
    ]) +
    lin('temple-floor', [
      [0, '#332b5e'],
      [1, '#181433'],
    ]) +
    BEAMS.map(
      (c, i) =>
        lin(`temple-ray${i}`, [
          [0, c, 0],
          [0.07, c, 0.48],
          [0.6, c, 0.2],
          [1, c, 0.05],
        ]) +
        rad(`temple-spot${i}`, [
          [0, c, 0.8],
          [0.6, c, 0.36],
          [1, c, 0],
        ])
    ).join('')
);

/** A bundle of three pillars about `px`, from `top` down to its base at `by`, which goes on to `foot`. pw: the middle one's width. */
function pillar(px, top, by, foot, pw) {
  let h = '';
  for (const [d, k] of [
    [-0.62, 0.55],
    [0.62, 0.55],
    [0, 1],
  ])
    h += `<rect x="${fx(px + d * pw - (pw * k) / 2)}" y="${fx(top)}" width="${fx(pw * k)}" height="${fx(foot - top)}" style="fill:url(#temple-pillar)"/>`;
  return `${h}<path d="M${fx(px - pw * 1.05)} ${fx(by)}H${fx(px + pw * 1.05)}L${fx(px + pw * 1.25)} ${fx(by + pw * 0.4)}V${fx(foot)}H${fx(px - pw * 1.25)}V${fx(by + pw * 0.4)}Z" style="fill:#3a3364"/><path d="M${fx(px - pw * 1.05)} ${fx(by)}H${fx(px + pw * 1.05)}" style="stroke:#8077bd;stroke-opacity:.7;stroke-width:1.6"/>`;
}

/** A candle standing on (x, y), its top at `tip`, w wide. */
const waxCandle = (x, y, tip, w) =>
  `<path d="M${fx(x - w / 2)} ${fx(y)}V${fx(tip)}Q${fx(x)} ${fx(tip - w * 0.3)} ${fx(x + w / 2)} ${fx(tip)}V${fx(y)}Z" style="fill:#efe4cf"/>` +
  // its far side in shade, the glow of the flame in the wax, the wax that ran down it, the wick
  `<path d="M${fx(x + w * 0.1)} ${fx(y)}V${fx(tip - w * 0.1)}L${fx(x + w / 2)} ${fx(tip)}V${fx(y)}Z" style="fill:#b9a7b8;fill-opacity:.7"/>` +
  `<path d="M${fx(x - w * 0.5)} ${fx(tip + w)}V${fx(tip)}Q${fx(x)} ${fx(tip - w * 0.3)} ${fx(x + w * 0.5)} ${fx(tip)}V${fx(tip + w * 0.7)}Q${fx(x)} ${fx(tip + w * 1.7)} ${fx(x - w * 0.5)} ${fx(tip + w)}Z" style="fill:#ffd9a0;fill-opacity:.75"/>` +
  `<path d="M${fx(x - w * 0.58)} ${fx(tip + w * 0.02)}Q${fx(x)} ${fx(tip - w * 0.36)} ${fx(x + w * 0.58)} ${fx(tip + w * 0.02)}Q${fx(x + w * 0.62)} ${fx(tip + w * 0.3)} ${fx(x + w * 0.44)} ${fx(tip + w * 0.26)}V${fx(tip + w * 0.92)}a${fx(w * 0.09)} ${fx(w * 0.11)} 0 0 1 ${fx(-w * 0.18)} 0V${fx(tip + w * 0.3)}Q${fx(x)} ${fx(tip + w * 0.42)} ${fx(x - w * 0.16)} ${fx(tip + w * 0.3)}V${fx(tip + w * 1.5)}a${fx(w * 0.1)} ${fx(w * 0.13)} 0 0 1 ${fx(-w * 0.2)} 0V${fx(tip + w * 0.28)}Q${fx(x - w * 0.64)} ${fx(tip + w * 0.32)} ${fx(x - w * 0.58)} ${fx(tip + w * 0.02)}Z" style="fill:#fff6e2"/>` +
  `<path d="M${fx(x)} ${fx(tip - w * 0.08)}v${fx(-w * 0.3)}" style="stroke:#3a2a30;stroke-width:${fx(w * 0.09)};stroke-linecap:round"/>`;

/** The flame of a candle w wide with its top at (x, y), and its light, flickering: once in so many seconds, that far into it. */
const candleFlame = (x, y, w, secs, into) =>
  el(
    'temple-candle',
    {
      left: `${fx(x - w * 3.3)}px`,
      top: `${fx(y - w * 4.2)}px`,
      width: `${fx(w * 6.6)}px`,
      height: `${fx(w * 6.6)}px`,
      '--d': `${fx(secs)}s`,
      '--delay': `${fx(-into)}s`,
    },
    `<svg viewBox="-33 -33 66 66"><path d="M0 -11C6 -2 4.5 7 0 7.5C-4.5 7 -6 -2 0 -11Z" style="fill:#ffd27a"/><path d="M0 -4q3 6 0 11q-3 -5 0 -11Z" style="fill:#fffbe6"/></svg>`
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
const fx = (n) => Math.round(n * 100) / 100;
/**
 * A <div> of a scene, as HTML (temple.css places it absolutely). `cls`: its classes;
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
/** One of a list, at random. */
const pick = (r, list) => list[Math.floor(r() * list.length)];
/** An SVG as big as the scene, drawn in its pixels. */
const screen = (inner, cls = 'temple-full') =>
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
    `temple-cluster ${cls}`,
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
    (_, tag, cls) => `<${tag} class="${cls ? `${cls} ` : ''}temple-stays"`
  );
/** A part of the scene that moves or fades: an SVG in the scene's own pixels, no bigger than from `top` down to `bottom`. */
function band(W, H, cls, vars, inner, top, bottom = H) {
  const y = Math.max(0, Math.floor(top));
  const h = Math.ceil(bottom) - y;
  return sprite(cls, 0, y, W, h, `0 ${y} ${fx(W)} ${h}`, inner, vars);
}
/** A point `d` away from (x, y) in direction `a` (degrees, 0 is up, clockwise). */
const go = (x, y, a, d) => [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="temple ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper =
  'radial-gradient(ellipse 80% 70% at 50% 40%, #3d3570, transparent), linear-gradient(#1f1a40, #2f2859)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'rose', name: { en: 'Rose window', es: 'Rosetón' }, draw: (s) => rose(s) },
  { id: 'candle', name: { en: 'Candle', es: 'Vela' }, draw: (s) => candle(s) },
  {
    id: 'glass',
    name: { en: 'Stained glass', es: 'Vidriera' },
    fills: true,
    wide: true,
    draw: (w, h) => stainedGlass(w, h),
  },
  { id: 'tall-windows', name: { en: 'Tall windows', es: 'Ventanas altas' }, draw: (s) => tallWindows(s) },
  {
    id: 'red-flower',
    name: { en: 'Red glass flower', es: 'Flor de vidrio roja' },
    draw: (s) => glassFlower(s, 0),
  },
  {
    id: 'shafts',
    name: { en: 'Shafts of light', es: 'Rayos de luz' },
    fills: true,
    draw: (w, h) => lightShafts(w, h),
  },
  {
    id: 'floor',
    name: { en: 'Colored floor', es: 'Suelo de colores' },
    fills: true,
    wide: true,
    draw: (w, h) => litFloor(w, h),
  },
  {
    id: 'green-flower',
    name: { en: 'Green glass flower', es: 'Flor de vidrio verde' },
    draw: (s) => glassFlower(s, 1),
  },
  {
    id: 'violet-window',
    name: { en: 'Violet window', es: 'Ventana violeta' },
    draw: (s) => tallWindow(s, 1),
  },
  {
    id: 'candlelight',
    name: { en: 'Candlelight', es: 'Luz de velas' },
    fills: true,
    draw: (w, h) => candlelight(w, h),
  },
  {
    id: 'arcade',
    name: { en: 'Pillars and arches', es: 'Pilares y arcos' },
    fills: true,
    wide: true,
    draw: (w, h) => arcade(w, h),
  },
  {
    id: 'violet-flower',
    name: { en: 'Violet glass flower', es: 'Flor de vidrio violeta' },
    draw: (s) => glassFlower(s, 2),
  },
  {
    id: 'blue-flower',
    name: { en: 'Blue glass flower', es: 'Flor de vidrio azul' },
    draw: (s) => glassFlower(s, 3),
  },
];
