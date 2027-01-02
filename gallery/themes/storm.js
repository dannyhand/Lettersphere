/*! Storm, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A thunderstorm crossing the plains: banks of cloud rolling over, lightning,
// rain, a wind pump spinning, wheat bending in the wind and a farmhouse with
// its lights on. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and storm.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="storm.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, windPump } from './storm.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = windPump(240); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, windPump, lightningBolt, stormyPlain,
// farmhouse, wheatField, wheatEar, poles, rain, thunderhead, stormCloud.
//
// (Where a style has `--dots` in it, that does nothing by itself. It tells js/slim.js, in Lettersphere's
// repo, what it can make smaller for a phone with little memory.)

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(31), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="storm storm-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Storm: a thunderstorm crossing the plains: banks of cloud rolling over,
 * lightning, rain, a wind pump spinning, wheat bending and a farmhouse with its
 * lights on.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const hy = H * 0.8; // the plain's edge
  const base = H * (wide ? 0.42 : 0.5); // the underside of the cloud
  const at = (y) => fx((y / H) * 100); // a height as a % of the window
  let h =
    STORM_PAINT +
    el('storm-glow', {
      background: `linear-gradient(#262c38, #333b49 ${at(base * 0.8)}%, #4d5a68 ${at(base * 1.04)}%, #8d9a96 ${at(hy * 0.88)}%, #d8cb9a ${at(hy * 0.97)}%, #e9d69a ${at(hy)}%)`,
    });
  // rain coming down far off, in curtains: [x, width, how far the wind carries it]. Each is eight thin
  // ones, one narrower than the other, so that it has soft sides
  let curtains = '';
  for (const [x, w, s] of [
    [0.02, 0.34, 0.1],
    [0.24, 0.24, 0.08],
    [0.93, 0.26, 0.09],
  ])
    for (let k = 0; k < 8; k++) {
      const half = w * (0.5 - k * 0.052);
      const mid = W * x + M * w * 0.035 * Math.sin(k * 2.4);
      curtains += poly(
        [
          [mid - M * half, base],
          [mid + M * half, base],
          [mid + M * (half * 1.12 - s), hy],
          [mid - M * (half * 1.12 + s), hy],
        ],
        'fill:url(#storm-rain);fill-opacity:.17'
      );
    }
  h += strip(W, H, curtains, base - 2, hy);
  // two bolts, taking turns, and the light of the first inside the cloud above it
  const bx = W * 0.7;
  layout.storm = { base, hy };
  h += strike(r, bx, base + M * 0.03, hy, M, 'storm-bolt', { '--d': '11s', '--delay': '-0.6s' });
  h += strike(r, W * (wide ? 0.56 : 0.3), base + M * 0.03, hy, M, 'storm-bolt storm-second', {
    '--d': '11s',
    '--delay': '-6.1s',
  });
  h += '<div class="storm-full storm-behindcloud"></div>'; // (the win's bolts go here, coming out from behind the cloud)
  // the thunderhead: bank on bank of cloud, each drifting. A bank along `y`,
  // its lumps about `s` (of M) across, painted with the gradient `id`:
  const bank = (y, s, id, i) => {
    const [x0, y0, tall] = [-M * 0.12, Math.max(-M * 0.02, y - M * s * 1.05), M * s * 2.1];
    return sprite(
      'storm-float',
      x0,
      y0,
      W + M * 0.24,
      tall,
      `${fx(x0)} ${fx(y0)} ${fx(W + M * 0.24)} ${fx(tall)}`,
      cloudBank(r, W, M, y, s, id),
      {
        '--dx': `${fx(M * 0.1 * (i % 2 ? 1 : -1))}px`,
        '--dy': '0px',
        '--d': `${13 + i * 3}s`,
        '--delay': `${-i * 5}s`,
      }
    );
  };
  h += bank(H * 0.02, 0.2, 'storm-c3', 0) + bank(base * 0.3, 0.19, 'storm-c1', 1);
  const g = M * 0.95;
  h += el('storm-cloudlight', {
    left: `${fx(bx - M * 0.05 - g / 2)}px`,
    top: `${fx(base * 0.55 - g * 0.34)}px`,
    width: `${fx(g)}px`,
    height: `${fx(g * 0.68)}px`,
  });
  h += bank(base * 0.56, 0.17, 'storm-c2', 2) + bank(base * 0.78, 0.15, 'storm-c1', 3);
  // the shelf along its front: long smooth steps, with a ragged lower edge
  let shelf = '';
  for (const [k, c] of [
    [0, '#3f4959'],
    [0.04, '#434d5f'],
    [0.075, '#39424f'],
  ])
    shelf += `<path d="M${fx(-W * 0.05)} ${fx(base + M * (k - 0.12))}Q${fx(W * 0.45)} ${fx(base + M * (k + 0.03))} ${fx(W * 1.05)} ${fx(base + M * (k - 0.09))}V${fx(base + M * (k - 0.02))}Q${fx(W * 0.45)} ${fx(base + M * (k + 0.1))} ${fx(-W * 0.05)} ${fx(base + M * (k - 0.045))}Z" style="fill:${c}"/>`;
  const tatters = Math.max(22, Math.round((W / M) * 16));
  for (let i = 0; i <= tatters; i++) {
    const x = (W * (i + between(r, -0.3, 0.3))) / tatters;
    shelf += `<ellipse cx="${fx(x)}" cy="${fx(base + M * (0.062 - (x / W - 0.46) ** 2 * 0.36))}" rx="${fx(M * between(r, 0.05, 0.085))}" ry="${fx(M * between(r, 0.022, 0.045))}" style="fill:url(#storm-c4)"/>`;
  }
  h += strip(W, H, shelf, base - M * 0.16, base + M * 0.14);
  h += '<div class="storm-full storm-lightsky"></div>'; // (and the light they throw on it here)
  // the plain: a line of poles, a farmhouse, the wind pump's tower
  let plain =
    land(
      [
        [0, hy - M * 0.012],
        [W * 0.3, hy - M * 0.03],
        [W * 0.65, hy - M * 0.008],
        [W, hy - M * 0.02],
      ],
      W,
      H,
      '#4e5648'
    ) +
    land(
      [
        [0, hy + M * 0.02],
        [W * 0.5, hy + M * 0.005],
        [W, hy + M * 0.025],
      ],
      W,
      H,
      '#6d673f'
    );
  // the poles, far to near: [x, y below the horizon (of M), height (of M)]
  const poles = (
    wide
      ? [
          [0.36, 0, 0.09],
          [0.29, 0.012, 0.13],
          [0.19, 0.03, 0.19],
          [0.04, 0.06, 0.28],
        ]
      : [
          [0.5, 0, 0.08],
          [0.4, 0.012, 0.115],
          [0.26, 0.03, 0.17],
          [0.05, 0.065, 0.25],
        ]
  ).map(([x, y, s]) => [W * x, hy + M * y, M * s]);
  plain += powerLine(poles);
  plain += put(FARMHOUSE, W * (wide ? 0.55 : 0.6), hy + M * 0.015, (M * 0.13) / 40);
  // (it stands just behind where the wheat begins: between the stalks its legs would only be seen in pieces)
  const [wx, foot] = [W * (wide ? 0.94 : 0.885), H * (wide ? 0.95 : 0.93) - M * 0.14];
  const top = Math.min(H * (wide ? 0.53 : 0.64), foot - M * 0.27); // (never a stump: in a window that's nearly square, it reaches up before the cloud)
  plain += pumpTower(wx, foot, top, M);
  plain += `<rect x="0" y="${fx(H * 0.935)}" width="${fx(W)}" height="${fx(H * 0.07)}" style="fill:url(#storm-wheat);fill-opacity:.8"/>`;
  h += stays(strip(W, H, plain, Math.min(hy - M * 0.3, top - M * 0.08)));
  const fs = M * 0.17;
  h += sprite('storm-spin', wx - fs / 2, top - fs / 2, fs, fs, '-52 -52 104 104', PUMP_FAN, {
    '--d': '2.6s',
  });
  // wheat, three rows of it, leaning with the wind
  for (let j = 0; j < 3; j++) {
    const y = H * (wide ? 0.95 : 0.93) + (j * H * 0.07) / 2 + M * 0.05;
    const c = ['#7d7040', '#a08a45', '#c4a54e'][j];
    const [y0, tall] = [y - M * 0.205, M * 0.21];
    h += sprite(
      'storm-wheat',
      -M * 0.06,
      y0,
      W + M * 0.12,
      tall,
      `${fx(-M * 0.06)} ${fx(y0)} ${fx(W + M * 0.12)} ${fx(tall)}`,
      wheatRow(r, W, y, M, c),
      {
        '--d': `${fx(1.7 + j * 0.25)}s`,
        '--delay': `${fx(-j * 0.6)}s`,
      }
    );
  }
  // the rain near us, driven sideways: a sheet of it, turned, big enough to cover the corners
  const [rw, rh] = [W + H * 0.2, H + W * 0.2];
  h += `<div class="storm-squall" style="left:${fx((W - rw) / 2)}px;top:${fx((H - rh) / 2)}px;width:${fx(rw)}px;height:${fx(rh)}px">${rainSheet(r, rw, rh, M * 0.075, 3300, 'stroke:#dfe9f7;stroke-opacity:.3;stroke-width:1.2', 0.42)}</div>`;
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The storm breaks:
 * bolt after bolt comes down out of the cloud, right across the plain, and the
 * sky lights up with each.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.storm-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 1.6);
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
  // The win's pieces come in lots, as some go behind things in the scene. These
  // are the places of the first ones; what's left goes on top of it all.
  const places = ['.storm-behindcloud', '.storm-lightsky'];
  const layers = drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight).map((lot, i) => {
    // (one lot, in a layer of its own at its place)
    const layer = document.createElement('div');
    layer.className = 'storm-win';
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

/** Win: the storm breaks: bolt after bolt right across the plain, the whole sky lit by each. */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  const { base, hy } = layout.storm;
  let bolts = '';
  let light = '';
  // (two a second, and the theme's own bolt makes three at the very most: more
  // flashes than that in a second can harm people with epilepsy)
  [0.2, 0.62, 0.38, 0.84, 0.12, 0.54].forEach((k, i) => {
    const t = { '--t': `${fx(0.1 + i * 0.5)}s` };
    const x = W * (k + between(r, -0.04, 0.04));
    bolts += strike(r, x, base - M * 0.04, hy + M * between(r, 0, 0.03), M, 'storm-strike', t);
    // (the whole sky lights up for one, and the cloud above it for the next)
    const [w, y, tall] = i % 2 ? [M * 1.1, base - M * 0.42, M * 0.6] : [W * 1.5, 0, hy];
    light += el('storm-skylight', {
      left: `${fx(x - w / 2)}px`,
      top: `${fx(y)}px`,
      width: `${fx(w)}px`,
      height: `${fx(tall)}px`,
      ...t,
    });
  });
  return [bolts, light];
}

// ---------------- one thing at a time ----------------

/** The wind pump, `size` px tall, its fan spinning. */
export function windPump(size) {
  const M = size * 1.95;
  const [x, foot, top] = [size * 0.6, size * 0.97, size * 0.22];
  const fan = M * 0.19;
  return box(
    size,
    size,
    screen(pumpTower(x, foot, top, M)) +
      sprite('storm-spin', x - fan / 2, top - fan / 2, fan, fan, '-52 -52 104 104', PUMP_FAN, {
        '--d': '2.6s',
      })
  );
}

/** A bolt of lightning, `size` px tall, flashing. Another `seed` makes another one. */
export const lightningBolt = (size, seed = 4) =>
  box(
    size,
    size,
    STORM_PAINT +
      strike(seeded(seed), size * 0.5, size * 0.1, size * 0.93, size, 'storm-flicker', { '--delay': '-.2s' })
  );

/** The storm over the plain, filling a box of `w` x `h` px: cloud, lightning, rain and the farmhouse. */
export function stormyPlain(w, h) {
  const r = seeded(3);
  const M = Math.min(w, h * 1.15);
  const [hy, base] = [h * 0.82, h * 0.44];
  const plain =
    land(
      [
        [0, hy],
        [w * 0.4, hy - M * 0.025],
        [w, hy + M * 0.006],
      ],
      w,
      h,
      '#4e5648'
    ) +
    land(
      [
        [0, hy + M * 0.045],
        [w * 0.5, hy + M * 0.025],
        [w, hy + M * 0.05],
      ],
      w,
      h,
      '#6d673f'
    ) +
    put(FARMHOUSE, w * 0.36, hy + M * 0.04, (M * 0.2) / 48);
  return box(
    w,
    h,
    STORM_PAINT +
      el('storm-glow', {
        background:
          'linear-gradient(#262c38, #333b49 36%, #4d5a68 46%, #8d9a96 72%, #d8cb9a 80%, #e9d69a 82%)',
      }) +
      strike(r, w * 0.7, base - M * 0.04, hy, M, 'storm-flicker', { '--delay': '-.4s' }) +
      strike(r, w * 0.16, base - M * 0.04, hy, M, 'storm-flicker', { '--delay': '-3s' }) +
      cloudLayers(r, w, M, [
        [h * 0.04, 0.24, 'storm-c3'],
        [base * 0.5, 0.2, 'storm-c2'],
        [base * 0.86, 0.17, 'storm-c1'],
      ]) +
      screen(plain) +
      slantedRain(r, w, h, M * 0.1),
    'storm-cut'
  );
}

/** The farmhouse, `size` px across, its lights on. */
export const farmhouse = (size) =>
  box(
    size,
    size,
    screen(
      `<path d="M${fx(size * 0.01)} ${fx(size * 0.79)}Q${fx(size * 0.5)} ${fx(size * 0.72)} ${fx(size * 0.99)} ${fx(size * 0.79)}Q${fx(size * 0.5)} ${fx(size * 0.87)} ${fx(size * 0.01)} ${fx(size * 0.79)}Z" style="fill:#6d673f"/>` +
        put(FARMHOUSE, size * 0.5, size * 0.775, (size * 0.86) / 48)
    )
  );

/** A field of wheat bending in the wind, filling a box of `w` x `h` px. */
export function wheatField(w, h) {
  const r = seeded(8);
  const M = Math.min(w, h) * 2.2;
  let rows = '';
  const first = h * 0.36 + M * 0.12; // where the farthest row stands
  const n = Math.round((h * 1.08 - first) / (M * 0.065)) + 1;
  for (let j = 0; j < n; j++) {
    const y = first + ((h * 1.08 - first) * j) / (n - 1);
    const [y0, tall] = [y - M * 0.24, M * 0.245];
    rows += sprite(
      'storm-wheat',
      -M * 0.06,
      y0,
      w + M * 0.12,
      tall,
      `${fx(-M * 0.06)} ${fx(y0)} ${fx(w + M * 0.12)} ${fx(tall)}`,
      wheatRow(r, w, y, M, mix('#7d7040', '#c4a54e', j / (n - 1))),
      { '--d': `${fx(1.7 + (j % 3) * 0.25)}s`, '--delay': `${fx(-j * 0.45)}s` }
    );
  }
  return box(
    w,
    h,
    el('storm-glow', {
      background: 'linear-gradient(#5a6674, #8d9a96 22%, #dccf9b 36%, #6d673f 36%, #8a7a3e)',
    }) + rows,
    'storm-cut'
  );
}

/** An ear of wheat, `size` px tall, nodding. */
export function wheatEar(size) {
  let grains = '';
  let beards = '';
  const n = 9;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const [x, y] = [-9 * t * t, -44 - 40 * t];
    for (const side of [-1, 1]) {
      const a = side * (26 - 8 * t) - 16 * t;
      const [tx, ty] = go(x, y, a, 15);
      const [bx, by] = go(tx, ty, a * 0.7, 20 - 3 * t);
      beards += `M${fx(tx)} ${fx(ty)}L${fx(bx)} ${fx(by)}`;
      grains += `<path d="M0 0C5.4 -3 5.4 -11 0 -15.6C-5.4 -11 -5.4 -3 0 0Z" transform="translate(${fx(x + side * 1.6)} ${fx(y)}) rotate(${fx(a)})" style="fill:${side < 0 ? '#e9cd80' : '#cfa64e'};stroke:#a47e33;stroke-width:.5"/>`;
    }
  }
  return box(
    size,
    size,
    sprite(
      'storm-nod',
      0,
      0,
      size,
      size,
      '-58 -114 116 116',
      `<path d="M0 0Q3 -26 0 -46" style="fill:none;stroke:#b8994a;stroke-width:2.4;stroke-linecap:round"/>` +
        `<path d="M1.6 -16C10 -22 22 -20 33 -10C22 -14 12 -14 1.6 -12Z" style="fill:#b8994a"/>` +
        `<path d="${beards}" style="fill:none;stroke:#e9d59a;stroke-width:.8;stroke-linecap:round"/>${grains}`
    )
  );
}

/** Poles with a wire along them, running off over the plain, filling a box of `w` x `h` px. */
export function poles(w, h) {
  const m = Math.min(w, h);
  const hy = h * 0.8;
  const line = [
    [0.93, 0, 0.17],
    [0.74, 0.012, 0.26],
    [0.47, 0.035, 0.42],
    [0.1, 0.08, 0.68],
  ].map(([x, y, s]) => [w * x, hy + m * y, Math.min(m * s * 1.1, h * 0.7)]);
  return box(
    w,
    h,
    el('storm-glow', { background: 'linear-gradient(#39424f, #5f6d78 34%, #97a297 62%, #e2d199 80%)' }) +
      screen(
        land(
          [
            [0, hy + m * 0.01],
            [w * 0.5, hy - m * 0.02],
            [w, hy],
          ],
          w,
          h,
          '#4e5648'
        ) +
          land(
            [
              [0, hy + m * 0.07],
              [w * 0.5, hy + m * 0.03],
              [w, hy + m * 0.02],
            ],
            w,
            h,
            '#6d673f'
          ) +
          powerLine(line)
      ),
    'storm-cut'
  );
}

/** Rain driven by the wind, falling across a box of `w` x `h` px. */
export const rain = (w, h) =>
  box(
    w,
    h,
    el('storm-glow', { background: 'linear-gradient(#39424f, #566276 60%, #717e8b)' }) +
      slantedRain(seeded(5), w, h, Math.min(w, h) * 0.13, 0.7),
    'storm-cut'
  );

/** Banks of cloud rolling over with lightning inside them, filling a box of `w` x `h` px. */
export function thunderhead(w, h) {
  const r = seeded(6);
  const M = Math.min(w, h) * 1.25;
  return box(
    w,
    h,
    STORM_PAINT +
      el('storm-glow', { background: '#2b323f' }) +
      cloudLayers(r, w, M, [
        [h * 0.08, 0.24, 'storm-c3'],
        [h * 0.34, 0.22, 'storm-c1'],
      ]) +
      el('storm-within', {
        left: `${fx(w * 0.58 - M * 0.5)}px`,
        top: `${fx(h * 0.5 - M * 0.36)}px`,
        width: `${fx(M)}px`,
        height: `${fx(M * 0.72)}px`,
      }) +
      cloudLayers(r, w, M, [
        [h * 0.6, 0.21, 'storm-c2'],
        [h * 0.8, 0.2, 'storm-c1'],
        [h * 1.02, 0.2, 'storm-c3'],
      ]),
    'storm-cut'
  );
}

/** A little storm cloud, `size` px across, raining. */
export function stormCloud(size) {
  const r = seeded(9);
  let drops = '';
  for (let i = 0; i < 9; i++)
    drops += el('storm-drop', {
      left: `${fx(size * (0.17 + i * 0.082))}px`,
      top: `${fx(size * 0.5)}px`,
      width: `${fx(size * 0.018)}px`,
      height: `${fx(size * 0.1)}px`,
      '--fall': `${fx(size * 0.42)}px`,
      '--delay': `${fx(-((i * 0.618) % 1) * 0.9)}s`,
    });
  // the cloud: lumps in two shades, the paler ones on top
  let puffs = '';
  for (const [x, y, w, id] of [
    [0.27, 0.43, 0.2, 'c3'],
    [0.73, 0.43, 0.2, 'c3'],
    [0.5, 0.45, 0.27, 'c3'],
    [0.36, 0.3, 0.19, 'c1'],
    [0.64, 0.31, 0.2, 'c1'],
    [0.5, 0.25, 0.21, 'c2'],
    [0.24, 0.39, 0.17, 'c2'],
    [0.77, 0.39, 0.17, 'c1'],
    [0.5, 0.4, 0.25, 'c2'],
  ])
    puffs += `<ellipse cx="${fx(size * x)}" cy="${fx(size * y)}" rx="${fx(size * w)}" ry="${fx(size * w * 0.68)}" style="fill:url(#storm-${id})"/>`;
  return box(
    size,
    size,
    STORM_PAINT +
      strike(r, size * 0.56, size * 0.5, size * 0.95, size * 0.62, 'storm-flicker', { '--delay': '-.3s' }) +
      drops +
      screen(puffs)
  );
}

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

/**
 * Lightning from (x, y) down to y1: a jagged trunk and the arms that leave it,
 * as paths, and where it lands: [trunk, arms, x at the ground].
 */
function lightning(r, x, y, y1, M) {
  const seg = M * 0.045;
  const lean = between(r, -0.3, 0.3);
  let trunk = `M${fx(x)} ${fx(y)}`;
  let arms = '';
  let [px, py] = [x, y];
  while (py < y1) {
    px += seg * (lean + between(r, -0.85, 0.85));
    py = Math.min(y1, py + seg * between(r, 0.6, 1.15));
    trunk += `L${fx(px)} ${fx(py)}`;
    if (r() > 0.34) continue;
    const side = r() < 0.5 ? -1 : 1;
    let [ax, ay] = [px, py];
    arms += `M${fx(ax)} ${fx(ay)}`;
    for (let k = 0; k < 3 + r() * 4; k++) {
      ax += side * seg * between(r, 0.3, 1.1);
      ay += seg * between(r, 0.2, 0.9);
      if (ay > y1) break;
      arms += `L${fx(ax)} ${fx(ay)}`;
    }
  }
  return [trunk, arms, px];
}

/**
 * A strike as one piece that flashes (cls, vars: when): the bolt, its light in
 * the cloud it comes from, and where it hits. (`--dots`: with its light it's half as big as the window,
 * and a win has six more of them, so a phone gets them a little less sharp.)
 */
function strike(r, x, y, y1, M, cls, vars) {
  const [trunk, arms, foot] = lightning(r, x, y, y1, M);
  const [x0, w] = [x - M * 0.5, M];
  const y0 = y - M * 0.26;
  const h = y1 + M * 0.05 - y0;
  return sprite(
    cls,
    x0,
    y0,
    w,
    h,
    `${fx(x0)} ${fx(y0)} ${fx(w)} ${fx(h)}`,
    `<ellipse cx="${fx(x)}" cy="${fx(y + M * 0.03)}" rx="${fx(M * 0.42)}" ry="${fx(M * 0.24)}" style="fill:url(#storm-flash)"/><path d="${trunk}" style="fill:none;stroke:#8fc0ff;stroke-opacity:.35;stroke-width:${fx(M * 0.034)};stroke-linejoin:round"/><path d="${arms}" style="fill:none;stroke:#bcd9ff;stroke-opacity:.8;stroke-width:${fx(M * 0.0045)};stroke-linejoin:round"/><path d="${trunk}" style="fill:none;stroke:#fff8dc;stroke-width:${fx(M * 0.011)};stroke-linejoin:round"/><ellipse cx="${fx(foot)}" cy="${fx(y1)}" rx="${fx(M * 0.14)}" ry="${fx(M * 0.035)}" style="fill:url(#storm-flash)"/>`,
    { ...vars, '--dots': 1.8 }
  );
}

// The paints of Storm's drawings: four shades of cloud, rain far off, a flash of
// light, and the wheat close by.
const STORM_PAINT = defs(
  lin('storm-c1', [
    [0, '#566276'],
    [0.55, '#3f4959'],
    [1, '#2b323f'],
  ]) +
    lin('storm-c2', [
      [0, '#6b788d'],
      [0.5, '#4b5669'],
      [1, '#323a49'],
    ]) +
    lin('storm-c3', [
      [0, '#465062'],
      [0.7, '#2f3745'],
      [1, '#262c38'],
    ]) +
    lin('storm-c4', [
      [0, '#3f4959'],
      [0.6, '#39424f'],
      [1, '#5b6674'],
    ]) +
    lin('storm-rain', [
      [0, '#a9b6c9', 0.42],
      [0.8, '#a9b6c9', 0.14],
      [1, '#a9b6c9', 0],
    ]) +
    rad('storm-flash', [
      [0, '#f5f7ff', 0.9],
      [0.35, '#cfe2ff', 0.42],
      [1, '#9fc4ff', 0],
    ]) +
    lin('storm-wheat', [
      [0, '#c9a94f', 0],
      [0.45, '#b3954a', 0.85],
      [1, '#5f4f2a'],
    ])
);

/** A bank of cloud along `y`, W long, its lumps about `s` (of M) across, painted with the gradient `id`. */
function cloudBank(r, W, M, y, s, id) {
  let lumps = '';
  const n = Math.max(12, Math.round((W / M) * 9));
  for (let k = -1; k <= n + 1; k++) {
    const R = M * s * between(r, 0.7, 1.25);
    lumps += `<ellipse cx="${fx((W * k) / n + between(r, -1, 1) * M * 0.05)}" cy="${fx(y + between(r, -1, 1) * M * 0.035)}" rx="${fx(R * 1.35)}" ry="${fx(R * 0.8)}" style="fill:url(#${id})"/>`;
  }
  return lumps;
}

/** Poles with two wires along them, from the far one to the near one: [x, y, height] each. */
function powerLine(poles) {
  let h = '';
  let wires = '';
  poles.forEach(([x, y, s], i) => {
    h += `<path d="M${fx(x)} ${fx(y)}V${fx(y - s)}M${fx(x - s * 0.14)} ${fx(y - s * 0.9)}h${fx(s * 0.28)}M${fx(x - s * 0.1)} ${fx(y - s * 0.78)}h${fx(s * 0.2)}" style="stroke:#1d222b;stroke-width:${fx(Math.max(1, s * 0.03))};stroke-linecap:round;fill:none"/>`;
    if (!i) return;
    const [x0, y0, s0] = poles[i - 1];
    for (const q of [-0.13, 0.13])
      wires += `M${fx(x0 + s0 * q)} ${fx(y0 - s0 * 0.9)}Q${fx((x0 + x) / 2)} ${fx((y0 - s0 * 0.9 + y - s * 0.9) / 2 + s * 0.12)} ${fx(x + s * q)} ${fx(y - s * 0.9)}`;
  });
  return `${h}<path d="${wires}" style="fill:none;stroke:#1d222b;stroke-width:.9"/>`;
}

// A farmhouse with its lights on, standing on (0, 0), 48 across.
const FARMHOUSE =
  '<path d="M-20 0V-15H12V0Z" style="fill:#2a303b"/><path d="M-24 -14L-4 -27L16 -14Z" style="fill:#1b2029"/><path d="M-14 -11h6v6h-6ZM0 -11h6v6h-6Z" style="fill:#ffd84d"/><path d="M12 0V-9H24V0Z" style="fill:#232933"/>';

/**
 * The wind pump's tower, standing on two blocks of stone at (wx, foot) with its top at `top`, and the
 * tail that turns it to the wind.
 */
function pumpTower(wx, foot, top, M) {
  const hw = M * 0.05; // (half its width at the foot)
  const STAGES = 6;
  let tower = `M${fx(wx - hw)} ${fx(foot)}L${fx(wx - 2)} ${fx(top)}M${fx(wx + hw)} ${fx(foot)}L${fx(wx + 2)} ${fx(top)}`;
  /** A point on one leg (side: -1 left, 1 right), t of the way up. */
  const leg = (t, side) => `${fx(wx + side * hw * (1 - t))} ${fx(foot + (top - foot) * t)}`;
  for (let k = 0; k < STAGES; k++) {
    const [a, b] = [k / STAGES, (k + 1) / STAGES];
    tower += `M${leg(a, -1)}L${leg(b, 1)}M${leg(a, 1)}L${leg(b, -1)}M${leg(b, -1)}L${leg(b, 1)}`;
  }
  // (its tail streams out to the left: the wind comes from the right)
  /** A block of stone under one leg. */
  const block = (side) =>
    `M${fx(wx + side * hw - M * 0.011)} ${fx(foot + M * 0.008)}v${fx(-M * 0.013)}h${fx(M * 0.022)}v${fx(M * 0.013)}Z`;
  return `<path d="${block(-1)}${block(1)}" style="fill:#59594e"/><path d="${tower}" style="fill:none;stroke:#171b22;stroke-width:${fx(M * 0.006)}"/><path d="M${fx(wx)} ${fx(top)}l${fx(-M * 0.12)} ${fx(-M * 0.012)}l${fx(-M * 0.055)} ${fx(-M * 0.03)}v${fx(M * 0.075)}l${fx(M * 0.055)} ${fx(-M * 0.026)}" style="fill:#c4473a;stroke:#171b22;stroke-width:1.4"/>`;
}

// The wind pump's fan about (0, 0), 104 across.
const PUMP_FAN = (() => {
  let fan = '<circle r="46" style="fill:none;stroke:#171b22;stroke-width:3"/>';
  for (let i = 0; i < 12; i++)
    fan += `<path d="M-2.4 -12L-8 -45Q0 -50 8 -45L2.4 -12Z" transform="rotate(${i * 30})" style="fill:${i % 2 ? '#aeb9c8' : '#8895a8'};stroke:#171b22;stroke-width:1"/>`;
  return `${fan}<circle r="9" style="fill:#171b22"/>`;
})();

/** A row of wheat W long, standing on `y` and leaning with the wind, in one colour. */
function wheatRow(r, W, y, M, c) {
  let stalks = '';
  let ears = '';
  let beards = '';
  for (let x = -M * 0.05; x < W + M * 0.12; x += M * between(r, 0.011, 0.018)) {
    const s = M * between(r, 0.12, 0.17);
    const lean = -s * between(r, 0.24, 0.42);
    stalks += `M${fx(x)} ${fx(y)}q${fx(-s * 0.02)} ${fx(-s * 0.6)} ${fx(lean)} ${fx(-s)}`;
    ears += `M${fx(x + lean)} ${fx(y - s)}q${fx(-s * 0.08)} ${fx(-s * 0.13)} ${fx(-s * 0.2)} ${fx(-s * 0.17)}`;
    beards += `M${fx(x + lean - s * 0.06)} ${fx(y - s * 1.08)}l${fx(-s * 0.24)} ${fx(-s * 0.1)}m${fx(s * 0.2)} ${fx(-s * 0.02)}l${fx(-s * 0.18)} ${fx(-s * 0.13)}`;
  }
  const w = M * 0.0125;
  const light = mix(c, '#ffe9a8', 0.3);
  // (an ear: dots in a line, close enough to touch, for its grains)
  return (
    `<path d="${stalks}" style="fill:none;stroke:${c};stroke-width:1.5"/><path d="${beards}" style="fill:none;stroke:${light};stroke-opacity:.7;stroke-width:${fx(Math.max(0.7, M * 0.0016))}"/>` +
    `<path d="${ears}" style="fill:none;stroke:${light};stroke-width:${fx(w)};stroke-linecap:round;stroke-dasharray:0 ${fx(w * 0.62)}"/><path d="${ears}" style="fill:none;stroke:${mix(c, '#5f4a1c', 0.35)};stroke-opacity:.55;stroke-width:${fx(w * 0.22)};stroke-linecap:round"/>`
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
 * A <div> of a scene, as HTML (storm.css places it absolutely). `cls`: its classes;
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
/** An SVG as big as the scene, drawn in its pixels. */
const screen = (inner, cls = 'storm-full') => `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;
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
    (_, tag, cls) => `<${tag} class="${cls ? `${cls} ` : ''}storm-stays"`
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
 * A sheet of falling rain, w x h, that repeats as it falls: streaks `long`
 * high, one for every `every` square px, in one path. It's one tile taller than the
 * place it fills, and falls by exactly that tile. (`--dots`: as it's larger than the window, a phone gets
 * it a little less sharp. It falls too fast for anyone to see that.)
 */
function rainSheet(r, w, h, long, every, style, secs) {
  const tile = 220;
  const n = Math.round((w * tile) / every);
  const drops = Array.from({ length: n }, () => [r() * w, r() * tile, long * between(r, 0.7, 1.2)]);
  let d = '';
  for (let y = 0; y < h + tile * 2; y += tile)
    for (const [x, dy, l] of drops) if (y + dy < h + tile) d += `M${fx(x)} ${fx(y + dy)}v${fx(l)}`;
  return `<div class="storm-grain" style="top:${-tile}px;width:${fx(w)}px;height:${fx(h + tile)}px;--fall:${tile}px;--d:${secs}s;--dots:1.5"><svg viewBox="0 0 ${fx(w)} ${fx(h + tile)}"><path d="${d}" style="fill:none;stroke-linecap:round;${style}"/></svg></div>`;
}

/** Banks of cloud drifting, from the back to the front: [how far down (px), the size of its lumps (of M), its paint] each. */
const cloudLayers = (r, w, M, list) =>
  list
    .map(([y, s, id], i) => {
      const [y0, tall] = [y - M * s * 1.2, M * s * 2.3];
      return sprite(
        'storm-float',
        -M * 0.14,
        y0,
        w + M * 0.28,
        tall,
        `${fx(-M * 0.14)} ${fx(y0)} ${fx(w + M * 0.28)} ${fx(tall)}`,
        cloudBank(r, w, M, y, s, id),
        {
          '--dx': `${fx(M * 0.11 * (i % 2 ? 1 : -1))}px`,
          '--dy': '0px',
          '--d': `${9 + i * 2}s`,
          '--delay': `${-i * 4}s`,
        }
      );
    })
    .join('');

/**
 * Rain coming in on the wind over a box of `w` x `h` px: a sheet of it, turned, big enough to cover
 * the corners. long: how long its streaks are (px); strong: how well they show (0 to 1).
 */
function slantedRain(r, w, h, long, strong = 0.4) {
  const [rw, rh] = [w + h * 0.24, h + w * 0.24];
  return `<div class="storm-squall" style="left:${fx((w - rw) / 2)}px;top:${fx((h - rh) / 2)}px;width:${fx(rw)}px;height:${fx(rh)}px">${rainSheet(r, rw, rh, long, 1500, `stroke:#dfe9f7;stroke-opacity:${strong};stroke-width:1.4`, 0.42)}</div>`;
}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="storm ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#5b6675, #8d9a96 60%, #cfc597)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'wind-pump', name: { en: 'Wind pump', es: 'Molino de viento' }, draw: (s) => windPump(s) },
  { id: 'cloud', name: { en: 'Storm cloud', es: 'Nube de tormenta' }, draw: (s) => stormCloud(s) },
  {
    id: 'plain',
    name: { en: 'Storm over the plain', es: 'Tormenta en la llanura' },
    fills: true,
    wide: true,
    draw: (w, h) => stormyPlain(w, h),
  },
  { id: 'lightning', name: { en: 'Lightning', es: 'Relámpago' }, draw: (s) => lightningBolt(s) },
  { id: 'ear', name: { en: 'Ear of wheat', es: 'Espiga de trigo' }, draw: (s) => wheatEar(s) },
  {
    id: 'wheat',
    name: { en: 'Wheat field', es: 'Campo de trigo' },
    fills: true,
    wide: true,
    draw: (w, h) => wheatField(w, h),
  },
  { id: 'farmhouse', name: { en: 'Farmhouse', es: 'Casa de campo' }, draw: (s) => farmhouse(s) },
  { id: 'rain', name: { en: 'Rain', es: 'Lluvia' }, fills: true, draw: (w, h) => rain(w, h) },
  {
    id: 'poles',
    name: { en: 'Power lines', es: 'Postes de luz' },
    fills: true,
    wide: true,
    draw: (w, h) => poles(w, h),
  },
  {
    id: 'thunderhead',
    name: { en: 'Rolling clouds', es: 'Nubes en movimiento' },
    fills: true,
    draw: (w, h) => thunderhead(w, h),
  },
];
