/*! Lantern, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A festival by a lake at nightfall: lanterns rising into the sky and floating
// on the water, pagodas on the far shore and a fox going by in a boat. It's all
// SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and lantern.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="lantern.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, skyLantern } from './lantern.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = skyLantern(200); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, skyLantern, lotusLantern, pagodaAt, boat,
// lanternSky, lanternLake, farShore, poleLantern.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(32), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="lantern lantern-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Lantern: a festival by a lake at nightfall: lanterns rising into the sky and
 * floating on the water, every light doubled in it, pagodas on the far shore
 * and a fox going by in a boat.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const wy = H * (wide ? 0.72 : 0.7); // the lake's far shore
  const at = (y) => fx((wy / H) * 100 * y); // a height in the sky as a % of the window: 1 is the shore
  let h =
    LANTERN_PAINT +
    el('lantern-glow', {
      background: `linear-gradient(#231b3d, #3e3058 ${at(0.34)}%, #6d4a78 ${at(0.66)}%, #b96a72 ${at(0.87)}%, #f0a067 ${at(1)}%)`,
    });
  let sky = '';
  for (let i = 0; i < 90; i++) {
    const y = r() * wy * 0.75;
    sky += `<circle cx="${fx(r() * W)}" cy="${fx(y)}" r="${fx(between(r, 0.5, 1.4))}" style="fill:#fff3e0;fill-opacity:${fx(between(r, 0.2, 0.75) * (1 - y / wy))}"/>`;
  }
  sky +=
    land(rollingHills(r, W, wy - M * 0.05, M * 0.2, M * 0.2), W, H, '#8a5672') +
    land(rollingHills(r, W, wy - M * 0.02, M * 0.12, M * 0.16), W, H, '#5f3f63');
  h += screen(sky) + '<div class="lantern-full lantern-nightfall"></div>'; // (the win warms the sky here, behind the shore)
  sky = '';
  // lanterns far off, behind the shore, that stay where they are (others climb, below)
  for (let i = 0; i < Math.round(wide ? 26 : 16); i++) {
    const y = r() ** 0.8;
    sky += farLantern(r() * W, wy * (0.04 + y * 0.8), M * (0.012 + 0.03 * r() * (1 - y * 0.5)));
  }
  // pagodas and houses on the shore: [x, roofs, width, size]. The tall one comes first
  let shore = '';
  const tall = wide ? 0.58 : 0.24;
  for (const [x, n, w, s] of wide
    ? [
        [tall, 5, 64, 0.36],
        [tall + (M / W) * 0.17, 1, 60, 0.24],
        [0.97, 2, 50, 0.27],
        [0.12, 2, 50, 0.24],
        [0.3, 1, 60, 0.2],
      ]
    : [
        [tall, 5, 64, 0.36],
        [0.41, 1, 60, 0.24],
        [0.86, 2, 50, 0.27],
        [0.72, 1, 60, 0.2],
      ])
    shore += put(pagoda(n, w), W * x, wy, (M * s) / 140);
  sky += shore;
  sky += land(
    [
      [0, wy - M * 0.012],
      [W * 0.4, wy - M * 0.004],
      [W * 0.62, wy - 1],
      [W, wy - M * 0.014],
    ],
    W,
    H,
    '#2c1a35'
  );
  // the lanterns near enough to see well: [x, y, size]
  const big = wide
    ? [
        [0.08, 0.3, 0.2],
        [0.9, 0.22, 0.17],
        [0.96, 0.5, 0.12],
        [0.3, 0.14, 0.1],
        [0.45, 0.34, 0.1],
      ]
    : [
        [0.13, 0.13, 0.2],
        [0.89, 0.24, 0.15],
        [0.62, 0.535, 0.13],
        [0.9, 0.5, 0.1],
        [0.42, 0.6, 0.075],
        [0.07, 0.42, 0.1],
      ];
  // the lake over the foot of all that, with the shore upside down in it, and every light: two sets of
  // glints taking turns
  sky +=
    `<rect x="0" y="${fx(wy)}" width="${fx(W)}" height="${fx(H - wy)}" style="fill:url(#lantern-lake)"/>` +
    `<g transform="translate(0 ${fx(wy * 1.62)}) scale(1 -.62)" style="opacity:.34">${shore}</g>` +
    `<rect x="0" y="${fx(wy)}" width="${fx(W)}" height="${fx(M * 0.05)}" style="fill:url(#lantern-shade)"/>`;
  const lights = big.map(([x, , s]) => [W * x, s]);
  for (let i = 0; i < 26; i++) lights.push([r() * W, between(r, 0.02, 0.07)]);
  const glints = ['', '', '']; // (the third set stays as it is)
  for (const [x, s] of lights) {
    for (let k = 0; k < 7; k++) {
      const w = M * s * between(r, 0.25, 0.8);
      const y = wy + M * 0.03 + (H - wy) * between(r, 0, 0.9);
      glints[k % 3] +=
        `<path d="M${fx(x - w / 2 + between(r, -4, 4))} ${fx(y)}h${fx(w)}" style="stroke:${pick(r, ['#ffb45c', '#ffd27a', '#ff9f43'])};stroke-opacity:${fx(between(r, 0.3, 0.75))};stroke-width:${fx(M * between(r, 0.003, 0.007))};stroke-linecap:round"/>`;
    }
  }
  h += stays(screen(sky + glints[2])) + '<div class="lantern-full lantern-onlake"></div>'; // (and the lake here, behind the boat)
  for (let k = 0; k < 2; k++)
    h += band(W, H, 'lantern-shimmer', { '--delay': `${-k * 1.7}s` }, glints[k], wy);
  // small ones climbing from the far shore, on either side of the tall pagoda
  const clear = (M / W) * 12 + 3; // (how far from it, in % of the window)
  for (let i = 0; i < 9; i++) {
    const s = between(r, 5, 9);
    const x = between(r, 2, 94);
    const away = x + 1 - tall * 100;
    h += drifter(
      r,
      {
        x: Math.abs(away) < clear ? x - away + (away < 0 ? -clear : clear) : x,
        size: s,
        y0: `${fx(wy - M * 0.06)}px`,
        y1: '-14cqh',
        fall: [34, 52],
        sway: [4, 7],
        swayX: between(r, 1, 3),
        turn: [-4, 4],
      },
      `<svg viewBox="-20 -20 40 40">${farLantern(0, 0, 13)}</svg>`
    );
  }
  for (const [x, y, k] of big) {
    const S = M * k * 1.6;
    h += sprite(
      'lantern-float',
      W * x - S / 2,
      H * y - S / 2,
      S,
      S,
      '-52 -48 104 104',
      `<g transform="rotate(${fx(between(r, -7, 7))})">${HALO}${PAPER}</g>`,
      {
        '--dx': `${fx(M * between(r, -0.04, 0.04))}px`,
        '--dy': `${fx(-M * between(r, 0.05, 0.08))}px`,
        ...timing(r, 5, 8),
      }
    );
  }
  // the boat, and the lanterns let go on the water, each with its reflection
  const boat = `${BOAT}${put(PAPER, 40, -40, 0.32)}`;
  h += sprite(
    'lantern-float',
    W * (wide ? 0.52 : 0.4) - M * 0.152,
    wy + M * (wide ? 0.05 : 0.012),
    M * 0.282,
    M * 0.22,
    '-76 -55 141 110',
    `<g transform="translate(0 27) scale(1 -.5)" style="opacity:.3">${boat}</g>${boat}`,
    {
      '--dx': `${fx(M * 0.16)}px`,
      '--dy': `${fx(M * 0.004)}px`,
      '--d': '19s',
      '--delay': '-8s',
    }
  );
  const afloat = wide
    ? [
        [0.08, 0.9, 0.15],
        [0.2, 0.96, 0.18],
        [0.92, 0.93, 0.18],
        [0.8, 0.86, 0.12],
        [0.7, 0.96, 0.13],
        [0.36, 0.89, 0.12],
      ]
    : [
        [0.05, 0.8, 0.13],
        [0.95, 0.775, 0.11],
        [0.93, 0.875, 0.16],
        [0.11, 0.905, 0.14],
        [0.36, 0.962, 0.2],
        [0.66, 0.975, 0.17],
      ];
  for (const [x, y, k] of afloat) {
    const S = M * k * 1.3;
    h += sprite(
      'lantern-float',
      W * x - S / 2,
      H * y - S * 0.4,
      S,
      S * 0.75,
      '-45 -32 90 68',
      `<ellipse cx="0" cy="6" rx="44" ry="13" style="fill:url(#lantern-halo)"/><g transform="translate(0 14) scale(1 -.5)" style="opacity:.35">${LOTUS}</g>${LOTUS}`,
      {
        '--dx': `${fx(M * between(r, 0.02, 0.05) * (r() < 0.5 ? -1 : 1))}px`,
        '--dy': `${fx(M * 0.012)}px`,
        ...timing(r, 3.6, 6),
      }
    );
  }
  layout.lantern = { wy };
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. Everyone lets go
 * at once: lanterns by the dozen climb into the sky, and the sky and the lake
 * warm with their light.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.lantern-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 2.5);
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
  // The win's pieces come in lots, as some go behind things in the scene. These
  // are the places of the first ones; what's left goes on top of it all.
  const places = ['.lantern-nightfall', '.lantern-onlake'];
  const layers = drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight).map((lot, i) => {
    // (one lot, in a layer of its own at its place)
    const layer = document.createElement('div');
    layer.className = 'lantern-win';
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
 * Win: everyone lets go at once: lanterns by the dozen climb from beyond the
 * shore and from our side, and the sky and the lake warm with their light.
 */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  const { wy } = layout.lantern;
  let far = el('lantern-warmth', {});
  // far ones in handfuls, each handful one piece
  for (let i = 0; i < 9; i++) {
    const [w, t] = [M * 0.5, M * 0.36];
    let few = '';
    for (let k = 0; k < 6; k++) few += farLantern(between(r, 6, 94), between(r, 10, 62), between(r, 5, 10));
    far += sprite(
      'lantern-lift',
      W * between(r, 0, 1) - w / 2,
      wy + M * between(r, -0.05, 0.1),
      w,
      t,
      '0 0 100 72',
      few,
      {
        '--up': `${fx(-wy * between(r, 0.75, 1.15))}px`,
        '--dx': `${fx(M * between(r, -0.08, 0.08))}px`,
        '--d': `${fx(between(r, 2.8, 3.3))}s`,
        '--t': `${fx(i * 0.08)}s`,
      }
    );
  }
  let near = '';
  for (let i = 0; i < 9; i++) {
    const S = M * between(r, 0.2, 0.34);
    near += sprite(
      'lantern-lift',
      W * (((i * 0.618 + r() * 0.08) % 1) * 1.04 - 0.02) - S / 2,
      H + S * 0.1,
      S,
      S,
      '-52 -48 104 104',
      `<g transform="rotate(${fx(between(r, -8, 8))})">${HALO}${PAPER}</g>`,
      {
        '--up': `${fx(-H * between(r, 1.05, 1.3) - S)}px`,
        '--dx': `${fx(M * between(r, -0.14, 0.14))}px`,
        '--d': `${fx(between(r, 2.5, 3))}s`,
        '--t': `${fx(0.1 + i * 0.12)}s`,
      }
    );
  }
  const lake = el('lantern-lakewarmth', { top: `${fx(wy)}px`, height: `${fx((H - wy) * 0.9)}px` });
  return [far, lake, near];
}

// ---------------- one thing at a time ----------------

/** A sky lantern, `size` px tall, hanging in the air with its flame wavering. */
export const skyLantern = (size) =>
  box(
    size,
    size,
    LANTERN_PAINT +
      el(
        'lantern-hang',
        { inset: '0' },
        `<div class="lantern-waver">${picture(HALO, '-52 -50 104 104')}</div>${picture(PAPER, '-46 -48 92 92')}`
      )
  );

/** A lantern let go on the water, sitting on a lotus, `size` px across, with its reflection. */
export const lotusLantern = (size) =>
  box(
    size,
    size,
    LANTERN_PAINT +
      sprite(
        'lantern-ride',
        0,
        0,
        size,
        size,
        '-35 -36 70 70',
        `<ellipse cx="0" cy="6" rx="34" ry="13" style="fill:url(#lantern-halo)"/><g transform="translate(0 14) scale(1 -.5)" style="opacity:.35">${LOTUS}</g>${LOTUS}`
      )
  );

/** A pagoda with so many roofs, `size` px tall, lit from inside. */
export function pagodaAt(size, roofs = 5) {
  const tall = roofs * 23.4 + 20;
  const k = Math.min((size * 0.9) / tall, (size * 0.94) / 82);
  const foot = (size + tall * k) / 2;
  return box(
    size,
    size,
    screen(
      put(pagoda(roofs, 64), size / 2, foot, k) +
        `<path d="M${fx(size * 0.08)} ${fx(foot + size * 0.024)}Q${fx(size * 0.5)} ${fx(foot - size * 0.03)} ${fx(size * 0.92)} ${fx(foot + size * 0.024)}Z" style="fill:#2c1a35"/>`
    )
  );
}

/** The boat, with the fox at its oar, `size` px across, rocking on the water. */
export const boat = (size) =>
  box(
    size,
    size,
    LANTERN_PAINT +
      sprite('lantern-ride', 0, 0, size, size, '-76 -88 143 143', `${BOAT}${put(PAPER, 40, -40, 0.32)}`)
  );

/** Lanterns rising into the night, filling a box of `w` x `h` px. */
export function lanternSky(w, h) {
  const r = seeded(7);
  const m = Math.min(w, h);
  const long = Math.max(w, h) / m;
  let far = '';
  for (let i = 0; i < 14 + long * 8; i++) far += farLantern(r() * w, r() * h, m * between(r, 0.025, 0.06));
  let near = '';
  const n = Math.round(4 + long * 3);
  for (let i = 0; i < n; i++) {
    const S = m * between(r, 0.32, 0.6);
    const d = between(r, 13, 21) * Math.max(1, h / w / 1.4);
    near += sprite(
      'lantern-climb',
      w * ((i * 0.618) % 1) - S / 2,
      h,
      S,
      S,
      '-52 -48 104 104',
      `<g transform="rotate(${fx(between(r, -8, 8))})">${HALO}${PAPER}</g>`,
      {
        '--up': `${fx(-h - S)}px`,
        '--dx': `${fx(m * between(r, -0.12, 0.12))}px`,
        '--d': `${fx(d)}s`,
        '--delay': `${fx((-d * (i + 0.5)) / n)}s`,
      }
    );
  }
  return box(w, h, LANTERN_PAINT + nightSky(r, w, h, h) + screen(far) + near, 'lantern-cut');
}

/** Lanterns floating on the lake among their reflections, filling a box of `w` x `h` px. */
export function lanternLake(w, h) {
  const r = seeded(5);
  const m = Math.min(w, h);
  // where they float, from the far ones to the near ones: [x, y, size]
  const spots = [];
  const n = Math.round((w * h) / (m * m * 0.24)) + 1;
  for (let i = 0; i < n; i++) {
    const y = (i + 0.7) / n;
    spots.push([w * ((i * 0.618 + 0.12) % 1), h * y, m * (0.16 + 0.24 * y) * between(r, 0.9, 1.1)]);
  }
  const lines = ['', '', ''];
  for (const [x, y, s] of spots)
    for (let k = 0; k < 9; k++) {
      const long = s * between(r, 0.15, 0.5);
      lines[k % 3] +=
        `<path d="M${fx(x - long / 2 + s * between(r, -0.3, 0.3))} ${fx(y + s * between(r, 0.1, 0.9))}h${fx(long)}" style="stroke:${pick(r, ['#ffb45c', '#ffd27a', '#ff9f43'])};stroke-opacity:${fx(between(r, 0.3, 0.75))};stroke-width:${fx(m * between(r, 0.007, 0.014))};stroke-linecap:round"/>`;
    }
  return box(
    w,
    h,
    LANTERN_PAINT +
      el('lantern-glow', { background: 'linear-gradient(#8d5f7c, #4a3a66 45%, #2a2142)' }) +
      screen(lines[2]) +
      [0, 1]
        .map((k) => el('lantern-shimmer', { inset: '0', '--delay': `${-k * 1.7}s` }, screen(lines[k])))
        .join('') +
      spots
        .map(([x, y, s]) =>
          sprite(
            'lantern-float',
            x - s / 2,
            y - s * 0.42,
            s,
            s * 0.75,
            '-45 -32 90 68',
            `<ellipse cx="0" cy="6" rx="44" ry="13" style="fill:url(#lantern-halo)"/><g transform="translate(0 14) scale(1 -.5)" style="opacity:.35">${LOTUS}</g>${LOTUS}`,
            {
              '--dx': `${fx(m * between(r, 0.03, 0.07) * (r() < 0.5 ? -1 : 1))}px`,
              '--dy': `${fx(m * 0.02)}px`,
              ...timing(r, 3.6, 6),
            }
          )
        )
        .join(''),
    'lantern-cut'
  );
}

/** Pagodas on the shore at nightfall, filling a box of `w` x `h` px. Another `seed` makes other hills. */
export function farShore(w, h, seed = 12) {
  const r = seeded(seed);
  const m = Math.min(w, h);
  const y = h * 0.86;
  const n = Math.max(2, Math.round(w / (m * 0.62)));
  let shore = '';
  for (let i = 0; i < n; i++) {
    const roofs = [5, 1, 3, 1, 2, 4, 1][i % 7];
    shore += put(
      pagoda(roofs, roofs > 3 ? 64 : 58),
      (w * (i + 0.5 + between(r, -0.1, 0.1))) / n,
      y,
      (m * (roofs > 3 ? 0.62 : 0.5)) / 140
    );
  }
  let far = '';
  for (let i = 0; i < 8 + w / 60; i++)
    far += farLantern(r() * w, y * between(r, 0.06, 0.7), m * between(r, 0.022, 0.05));
  return box(
    w,
    h,
    LANTERN_PAINT +
      nightSky(r, w, h, y) +
      screen(
        land(rollingHills(r, w, y - m * 0.12, m * 0.3, m * 0.4), w, h, '#8a5672') +
          land(rollingHills(r, w, y - m * 0.03, m * 0.18, m * 0.3), w, h, '#5f3f63') +
          far +
          shore +
          `<rect y="${fx(y - 1)}" width="${fx(w)}" height="${fx(h - y + 1)}" style="fill:#2c1a35"/>`
      ),
    'lantern-cut'
  );
}

/** A paper lamp on the end of a pole, `size` px tall, swinging. */
export const poleLantern = (size) =>
  box(
    size,
    size,
    LANTERN_PAINT +
      `<svg width="100%" height="100%" viewBox="-50 -10 110 110"><path d="M-30 100Q-34 40 -24 4Q-20 -4 4 1" style="fill:none;stroke:#241531;stroke-width:4;stroke-linecap:round"/></svg>` +
      sprite(
        'lantern-swing',
        0,
        0,
        size,
        size,
        '-50 -10 110 110',
        `<path d="M4 1V14" style="stroke:#241531;stroke-width:1.6"/><g transform="translate(4 40) scale(.66)">${HALO}${PAPER}</g>`,
        { 'transform-origin': '49.1% 10%' }
      )
  );

// ---------------- how they're drawn ----------------

/**
 * Something (`svg`, `size` vmin across, `x` % from the left) drifting across
 * the screen: it travels from --y0 to --y1 (falling or rising) in `fall`
 * seconds ([least, most]) while it sways, `swayX` vmin each way in `sway`
 * seconds ([least, most]), and turns from one to the other of the two angles in
 * `turn` (degrees). `inner`: lantern-sway, or lantern-tumble for something that flips
 * over as it goes; `op`: its opacity. One element, two animations (see .lantern-fall
 * in lantern.css). --rs is where it rests when motion is reduced.
 */
function drifter(
  r,
  { x, size, y0 = '-12cqh', y1 = '112cqh', fall, sway, swayX, turn = [0, 0], inner = 'lantern-sway', op = 1 },
  svg
) {
  const r0 = turn[0];
  const r1 = turn[1];
  return el(
    `lantern-fall ${inner}`,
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

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

// A sky lantern, paper round a flame, about 50 x 72 on (0, 0): bright low down
// where the flame is, its ribs showing through. Then the light round it.
const PAPER =
  '<path d="M-20 -36C-10 -43 10 -43 20 -36C28 -14 25 14 17 32H-17C-25 14 -28 -14 -20 -36Z" style="fill:url(#lantern-paper)"/><path d="M-20 -36C-10 -43 10 -43 20 -36C10 -31 -10 -31 -20 -36Z" style="fill:#ffb45c;fill-opacity:.75"/><path d="M-9 -33C-14 -10 -12 14 -8 32M9 -33C14 -10 12 14 8 32M-24.6 -8Q0 0 24.6 -8M-23 12Q0 20 23 12" style="fill:none;stroke:#c9581e;stroke-opacity:.38;stroke-width:1.3"/><ellipse cx="0" cy="32" rx="17" ry="4.6" style="fill:#8a3512"/><ellipse cx="0" cy="31.4" rx="14" ry="3.2" style="fill:#fff3c4"/><path d="M0 18C6 25 5 31 0 32C-5 31 -6 25 0 18Z" style="fill:#fffbe6"/>';

const HALO = '<ellipse cx="0" cy="6" rx="50" ry="50" style="fill:url(#lantern-halo)"/>';

/** A small lantern far off at (x, y), s tall: just its shape and its light. */
const farLantern = (x, y, s) =>
  `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(s * 1.5)}" style="fill:url(#lantern-halo)"/><path d="M${fx(x - s * 0.36)} ${fx(y - s * 0.5)}h${fx(s * 0.72)}l${fx(-s * 0.08)} ${fx(s)}h${fx(-s * 0.56)}Z" style="fill:url(#lantern-paper)"/>`;

// A lantern let go on the water, on (0, 0): a lit paper box on a lotus, 60 across.
const LOTUS =
  '<path d="M-13 -26H13L15 0H-15Z" style="fill:url(#lantern-paper)"/><path d="M-4.4 -26L-5 0M4.4 -26L5 0M-13.6 -17H13.6" style="stroke:#c9581e;stroke-opacity:.4;stroke-width:1.1"/><path d="M-30 0Q-22 -10 -14 0Q-8 -12 0 0Q8 -12 14 0Q22 -10 30 0Q20 11 0 11T-30 0Z" style="fill:#f08fb0"/><path d="M-22 2Q-14 -5 -8 3Q0 -6 8 3Q14 -5 22 2Q14 10 0 10T-22 2Z" style="fill:#ffb9cf"/>';

/** A pagoda with `n` roofs standing on (0, 0), about 1.25 w across at the lowest, lit from inside. */
function pagoda(n, w) {
  let s = '';
  let y = 0;
  for (let k = 0; k < n; k++) {
    const q = w * (1 - k * 0.15);
    const t = 15 - k * 0.6; // how high this floor's room is
    const eaves = `M${fx(-q * 0.62)} ${fx(y - t + 1)}`;
    const posts = [-0.34, -0.17, 0, 0.17, 0.34].map((p) => `M${fx(q * p)} ${fx(y)}V${fx(y - t)}`).join('');
    s +=
      `<path d="M${fx(-q * 0.34)} ${fx(y)}V${fx(y - t)}H${fx(q * 0.34)}V${fx(y)}Z" style="fill:#ffb45c"/><path d="${posts}" style="stroke:#38213f;stroke-width:2.4"/>` +
      `<path d="${eaves}Q${fx(-q * 0.42)} ${fx(y - t - 2)} ${fx(-q * 0.28)} ${fx(y - t - 9)}H${fx(q * 0.28)}Q${fx(q * 0.42)} ${fx(y - t - 2)} ${fx(q * 0.62)} ${fx(y - t + 1)}Q${fx(q * 0.3)} ${fx(y - t + 3)} 0 ${fx(y - t + 3)}T${fx(-q * 0.62)} ${fx(y - t + 1)}Z" style="fill:#2c1a35"/>` +
      `<path d="${eaves}Q${fx(-q * 0.3)} ${fx(y - t + 3)} 0 ${fx(y - t + 3)}T${fx(q * 0.62)} ${fx(y - t + 1)}" style="fill:none;stroke:#ff9f43;stroke-opacity:.7;stroke-width:1"/>`;
    y -= t + 9;
  }
  return `${s}<path d="M0 ${fx(y)}V${fx(y - 16)}M-3 ${fx(y - 6)}H3M-2 ${fx(y - 10)}H2" style="stroke:#2c1a35;stroke-width:2"/>`;
}

// The fox in the boat, facing us, sitting at (0, 9.6): its tail behind it, then its robe, a paw and its head.
const BOAT_FOX =
  '<path d="M5 9Q19.6 9 20.6 -4Q21 -11 16 -15Q9.8 -10.4 10.8 -3Q10.8 3 4 4Z" style="fill:#ea7a34"/><path d="M16 -15Q10.6 -11 10.5 -5.4L14.6 -7.6L16.6 -5.2L20.7 -7.2Q20 -12 16 -15Z" style="fill:#ffe9d2"/>' +
  '<path d="M-8.4 9.6Q-8.4 -5 -4 -11.4H4Q8.4 -5 8.4 9.6Z" style="fill:#5d3a6b"/><path d="M-4.4 -10L0 -1.6L4.4 -10" style="fill:none;stroke:#c9a0c4;stroke-width:1.3"/><path d="M-5.6 -8Q-11 -4.6 -16.6 -3.6L-15 -.2Q-8 -2 -5 -4Z" style="fill:#4d2f5a"/>' +
  '<g transform="translate(0 -16) scale(1.12)"><path d="M-7.6 -2.4L-8.4 -11.6L-1.8 -6.6H1.8L8.4 -11.6L7.6 -2.4Q7.4 1.6 0 7Q-7.4 1.6 -7.6 -2.4Z" style="fill:#ea7a34"/><path d="M-6.9 -8.6L-6.3 -5L-4 -6.4ZM6.9 -8.6L6.3 -5L4 -6.4Z" style="fill:#2c1a35"/>' +
  '<path d="M-7.5 -.9Q-3 -1.2 0 3.4Q3 -1.2 7.5 -.9Q6.4 2.6 0 7Q-6.4 2.6 -7.5 -.9Z" style="fill:#ffe9d2"/><path d="M-3.4 -1.8h.01M3.4 -1.8h.01" style="stroke:#2c1a35;stroke-width:2.1;stroke-linecap:round"/><circle cx="0" cy="5.4" r="1.5" style="fill:#2c1a35"/></g>';

// A boat with an awning, 130 long on (0, 0): a fox in a robe with an oar, and a pole for a lantern.
const BOAT =
  '<ellipse cx="0" cy="18" rx="46" ry="3.4" style="fill:#160d22;fill-opacity:.4"/><path d="M-60 -6Q-40 10 0 10T60 -8Q50 16 30 18H-32Q-52 16 -60 -6Z" style="fill:#241531"/><path d="M-50 6Q-30 14 0 14T50 4" style="fill:none;stroke:#4d2f5a;stroke-width:1.4"/><path d="M-60 -6Q-40 10 0 10T60 -8" style="fill:none;stroke:#ff9f43;stroke-opacity:.6;stroke-width:1.6"/>' +
  '<path d="M-26 8V-28M26 8V-28" style="stroke:#241531;stroke-width:3"/><path d="M40 4V-30" style="stroke:#241531;stroke-width:2"/>' +
  BOAT_FOX +
  '<path d="M-10 -4.8L-58 14.6" style="stroke:#3a2146;stroke-width:1.9;stroke-linecap:round"/><path d="M-55 11.4Q-66 14 -72 21.4Q-62 22 -53.6 16Z" style="fill:#3a2146"/><circle cx="-16" cy="-2.2" r="2.1" style="fill:#2c1a35"/>' +
  '<path d="M-36 -26Q0 -52 36 -26Q0 -34 -36 -26Z" style="fill:#3a2146"/>';

// The paints of Lantern's drawings: lit paper, the light round it, the shore's shade on the water, and the lake.
const LANTERN_PAINT = defs(
  lin('lantern-paper', [
    [0, '#e8762c'],
    [0.45, '#ff9f43'],
    [0.8, '#ffd27a'],
    [1, '#fff0bd'],
  ]) +
    rad('lantern-halo', [
      [0, '#ffb45c', 0.55],
      [0.5, '#ff8f3c', 0.2],
      [1, '#ff8f3c', 0],
    ]) +
    lin('lantern-shade', [
      [0, '#2c1a35', 0.8],
      [1, '#2c1a35', 0],
    ]) +
    lin('lantern-lake', [
      [0, '#d58a6a'],
      [0.12, '#8d5f7c'],
      [0.5, '#4a3a66'],
      [1, '#2a2142'],
    ])
);

/** The tops of a line of hills along `base`, up to `amp` high and about `step` apart. */
function rollingHills(r, W, base, amp, step) {
  const pts = [];
  for (let x = 0; x < W; x += step * between(r, 0.6, 1.3)) pts.push([x, base - amp * between(r, 0.15, 1)]);
  // (a top close to the window's edge goes all the way to it: there's no room to come down)
  const last = pts[pts.length - 1];
  if (W - last[0] < step * 0.7) last[0] = W;
  else pts.push([W, base - amp * 0.4]);
  return pts;
}

// ---------------- small helpers ----------------

let drawings = 0;
/** Give what's in a drawing (its gradients and clip paths) ids that no other drawing on the page has: they end in its number. */
function own(html, n = ++drawings) {
  return html.replace(/( id="|url\(#|href="#)([\w-]+)/g, `$1$2-${n}`);
}

/** An angle for CSS: 12.345 -> "12.35deg". */
const deg = (d) => `${fx(d)}deg`;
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
 * A <div> of a scene, as HTML (lantern.css places it absolutely). `cls`: its classes;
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
const screen = (inner, cls = 'lantern-full') =>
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
/**
 * A still part of a scene (one element, such as `strip` and `screen` give), in a layer of its own from the
 * start: for the first one after a place where a win puts its pieces. Otherwise it shares a layer with what's under it, until those pieces
 * come between them: then it gets a new one, and a phone may show a frame before it has painted that, with
 * the part gone.
 */
const stays = (part) =>
  part.replace(
    /^<(\w+)(?: class="([^"]*)")?/,
    (_, tag, cls) => `<${tag} class="${cls ? `${cls} ` : ''}lantern-stays"`
  );
/** A part of the scene that moves or fades: an SVG in the scene's own pixels, no bigger than from `top` down to `bottom`. */
function band(W, H, cls, vars, inner, top, bottom = H) {
  const y = Math.max(0, Math.floor(top));
  const h = Math.ceil(bottom) - y;
  return sprite(cls, 0, y, W, h, `0 ${y} ${fx(W)} ${h}`, inner, vars);
}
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

/** A drawing filling the element it's in, seen through `view`. */
const picture = (inner, view) => `<svg class="lantern-whole" viewBox="${view}">${inner}</svg>`;

/** The sky at nightfall, `w` x `h` px, down to a shore at `y`, with its stars. */
function nightSky(r, w, h, y) {
  /** A height in the sky (0 the top, 1 the shore) in % of the box. */
  const at = (k) => fx(((y * k) / h) * 100);
  let stars = '';
  for (let i = 0; i < 20 + (w * h) / 3000; i++) {
    const sy = r() * y * 0.75;
    stars += `<circle cx="${fx(r() * w)}" cy="${fx(sy)}" r="${fx(between(r, 0.5, 1.4))}" style="fill:#fff3e0;fill-opacity:${fx(between(r, 0.2, 0.75) * (1 - sy / y))}"/>`;
  }
  return (
    el('lantern-glow', {
      background: `linear-gradient(#231b3d, #3e3058 ${at(0.34)}%, #6d4a78 ${at(0.66)}%, #b96a72 ${at(0.87)}%, #f0a067 ${at(1)}%)`,
    }) + screen(stars)
  );
}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="lantern ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#3e3058, #6d4a78 55%, #a86077)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'sky-lantern', name: { en: 'Sky lantern', es: 'Farolillo volador' }, draw: (s) => skyLantern(s) },
  {
    id: 'lotus-lantern',
    name: { en: 'Lotus lantern', es: 'Farolillo de loto' },
    draw: (s) => lotusLantern(s),
  },
  {
    id: 'sky',
    name: { en: 'Lanterns in the sky', es: 'Farolillos en el cielo' },
    fills: true,
    wide: true,
    draw: (w, h) => lanternSky(w, h),
  },
  { id: 'pagoda', name: { en: 'Pagoda', es: 'Pagoda' }, draw: (s) => pagodaAt(s) },
  { id: 'boat', name: { en: 'Fox in a boat', es: 'Zorro en una barca' }, draw: (s) => boat(s) },
  {
    id: 'lake',
    name: { en: 'Lanterns on the lake', es: 'Farolillos en el lago' },
    fills: true,
    wide: true,
    draw: (w, h) => lanternLake(w, h),
  },
  {
    id: 'pole-lantern',
    name: { en: 'Lantern on a pole', es: 'Farolillo colgado' },
    draw: (s) => poleLantern(s),
  },
  { id: 'tea-house', name: { en: 'Tea house', es: 'Casa de té' }, draw: (s) => pagodaAt(s, 1) },
  {
    id: 'shore',
    name: { en: 'Pagodas at nightfall', es: 'Pagodas al anochecer' },
    fills: true,
    wide: true,
    draw: (w, h) => farShore(w, h),
  },
];
