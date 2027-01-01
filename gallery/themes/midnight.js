/*! Midnight, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// The night from high above a sleeping planet: the Milky Way, the moon, the
// thin bright line of the planet's air, the lights of its towns, and a space
// station going over. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and midnight.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="midnight.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, globe } from './midnight.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = globe(200); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, planetBelow, globe, moonAt, milkyWayAt,
// spaceStation, shootingStars, shiningStar, dawn, cityBelow, stormBelow.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(20), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="midnight midnight-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * The night from high above a sleeping world. Stars at every depth, the Milky
 * Way, the moon and a shooting star now and then, and along the bottom the
 * edge of a planet: the thin bright line of its air, and the lights of its
 * towns. It's the first thing a new player sees, so it's kept quiet: nothing
 * bright behind the crossword, and nothing in a hurry.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const top = H * (wide ? 0.85 : 0.885); // where the planet's edge is highest
  const [lean, mx, my] = wide ? [-24, W * 0.5, H * 0.36] : [-56, W * 0.56, H * 0.37];
  let h =
    el('midnight-full', {
      background: 'linear-gradient(#0f1626, #0c1220 26%, #0f1729 52%, #121d38 80%, #162747)',
    }) +
    strip(
      W,
      H,
      milkyWay(r, W, H, lean, mx, my) +
        starDust(
          r,
          Math.round(190 * Math.min(2.4, (W * H) / 360000)),
          () => [r() * W, r() ** 1.12 * top],
          [0.8, 3],
          [0.3, 0.95]
        ),
      0,
      top + M * 0.05
    );
  // the moon
  const S = M * (wide ? 0.17 : 0.24);
  const [lx, ly] = wide ? [W * 0.875, H * 0.17] : [W * 0.845, H * 0.15];
  h += `<svg style="position:absolute;left:${fx(lx - S / 2)}px;top:${fx(ly - S / 2)}px;width:${fx(S)}px;height:${fx(S)}px" viewBox="-50 -50 100 100"><g transform="rotate(-24)">${MIDNIGHT_MOON}</g></svg>`;
  // a few stars that twinkle, some of them with rays
  for (let i = 0; i < 16; i++) {
    const rays = i < 4;
    const s = rays ? 9 + M * between(r, 0.014, 0.026) : 1.6 + M * between(r, 0.001, 0.0035);
    const [x, y] = [between(r, 0.04, 0.96) * W, between(r, 0.03, 0.82) * top];
    h += rays
      ? sprite('midnight-twinkle', x - s / 2, y - s / 2, s, s, '-20 -20 40 40', GLINT, timing(r, 5, 9))
      : el('midnight-shape midnight-twinkle', {
          left: `${fx(x)}px`,
          top: `${fx(y)}px`,
          width: `${fx(s)}px`,
          height: `${fx(s)}px`,
          'border-radius': '50%',
          background: i % 5 ? '#e6eeff' : '#ffc145',
          ...timing(r, 3, 7),
        });
  }
  h += el('midnight-shoot', {
    '--d': '14s',
    '--delay': '-4s',
    background: `linear-gradient(90deg, transparent, ${tint('text', 55)})`,
  });
  h += '<div class="midnight-full midnight-heavens"></div>'; // (the win's meteors go here: behind the planet)
  const world = sleepingWorld(r, W, H, W * (wide ? 1.15 : 1.3), top);
  layout.midnight = { ...world, top };
  // (and a space station going over, now and then)
  return h + world.h + stationOver(W / 2, top, world.cy, M * (wide ? 0.034 : 0.05), M * 0.075, world.span);
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. A shower of
 * meteors goes down behind the planet, light runs along its edge like a dawn in
 * a hurry, and its towns shine brighter.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.midnight-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 4);
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
  // The win's pieces come in lots, as some go behind things in the scene. These
  // are the places of the first ones; what's left goes on top of it all.
  const places = ['.midnight-heavens', '.midnight-turn'];
  const layers = drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight).map((lot, i) => {
    // (one lot, in a layer of its own at its place)
    const layer = document.createElement('div');
    layer.className = 'midnight-win';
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
 * Win: a shower of meteors goes down behind the planet, light runs along its
 * edge like a dawn that's in a hurry, and the lights of the towns brighten.
 */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  const { cy, top, span, rim, towns } = layout.midnight;
  // the light behind the edge, going round it from one side to the other
  const [w, t] = [M * 1.25, M * 0.6];
  let sky = el('midnight-dawn', {
    left: `${fx(W / 2 - w / 2)}px`,
    top: `${fx(top - t / 2)}px`,
    width: `${fx(w)}px`,
    height: `${fx(t)}px`,
    'transform-origin': `50% ${fx(cy - top + t / 2)}px`,
    '--out': deg(span * 0.9),
  });
  const n = 34;
  for (let i = 0; i < n; i++) {
    const L = M * between(r, 0.16, 0.42);
    // (they come in from above and from the left, all much the same way)
    const from = (((i * 0.618) % 1) * 1.5 - 0.5) * (W + H * 0.5);
    sky += el('midnight-meteor midnight-coolmeteor', {
      left: `${fx(Math.max(-L, from))}px`,
      top: `${fx(from < 0 ? -from * 0.55 : H * between(r, -0.06, 0.12))}px`,
      width: `${fx(L)}px`,
      '--a': deg(between(r, 38, 46)),
      '--from': '0px',
      '--to': `${fx(Math.max(W, H) * between(r, 0.5, 0.85))}px`,
      '--d': `${fx(between(r, 0.9, 1.4))}s`,
      '--t': `${fx(0.05 + (i / n) * 2.6)}s`,
    });
  }
  // stars that flash
  for (let i = 0; i < 12; i++) {
    const s = M * between(r, 0.05, 0.085);
    sky += sprite(
      'midnight-wink',
      between(r, 0.02, 0.96) * W - s / 2,
      between(r, 0.02, 0.8) * top,
      s,
      s,
      '-20 -20 40 40',
      GLINT,
      {
        '--t': `${fx(0.2 + (i / 12) * 2.4)}s`,
      }
    );
  }
  const edge = strip(
    W,
    H,
    `<path d="${rim}" style="stroke:#d8e9ff;stroke-width:${fx(2 + M * 0.006)};stroke-opacity:.8"/>`,
    top - 8
  );
  return [
    sky,
    `<div class="midnight-full midnight-glowup">${towns}</div>`,
    `<div class="midnight-full midnight-glowup">${edge}</div>`,
  ];
}

// ---------------- one thing at a time ----------------

/** The edge of the sleeping planet, turning slowly, filling a box of `w` x `h` px. Another `seed` puts other land on it. */
export function planetBelow(w, h, seed = 3) {
  const r = seeded(seed);
  const top = h * 0.5;
  const world = sleepingWorld(r, w, h, Math.max(w, h) * 1.05, top);
  return box(
    w,
    h,
    el('midnight-full', { background: 'linear-gradient(#0f1626, #17294b)' }) +
      screen(starDust(r, 40 + (w * h) / 900, () => [r() * w, r() * top], [0.8, 2.6], [0.3, 0.95])) +
      world.h,
    'midnight-cut'
  );
}

/** The whole planet by night, `size` px across, its air glowing round it and its towns brightening and dimming. Another `seed` puts other land on it. */
export function globe(size, seed = 8) {
  const r = seeded(seed);
  const R = size * 0.4;
  const c = size / 2;
  /**
   * A place on the planet, taken as a ball with a radius of 1: `q` (radians) away from the point
   * `u` on it, in direction `t`. Gives where we see it, in px, and how much it faces us: [x, y, z].
   */
  const spot = (u, t, q) => {
    const flat = Math.hypot(u[0], u[2]) || 1;
    const east = [u[2] / flat, 0, -u[0] / flat];
    const north = [u[1] * east[2], u[2] * east[0] - u[0] * east[2], -u[1] * east[0]];
    const [x, y, z] = u.map(
      (v, i) => v * Math.cos(q) + (east[i] * Math.cos(t) + north[i] * Math.sin(t)) * Math.sin(q)
    );
    const k = z < 0 ? 1 / Math.hypot(x, y) : 1; // (round the edge, it stays on it)
    return [c + x * k * R, c + y * k * R, z];
  };
  let land = '';
  const lots = ['', '', ''];
  let glow = '';
  for (const [x, y, reach] of [
    [-0.42, -0.35, 0.62],
    [0.36, 0.1, 0.5],
    [-0.2, 0.62, 0.34],
    [0.62, -0.58, 0.3],
    [0.86, 0.42, 0.26],
  ]) {
    const u = [x, y, Math.sqrt(Math.max(0, 1 - x * x - y * y))];
    const bumps = Array.from({ length: 11 }, () => between(r, 0.6, 1.15));
    /** How far the land reaches in direction `t` (0 to 1, once round). */
    const edge = (t) => {
      const i = Math.floor(t * 11) % 11;
      const k = (1 - Math.cos((t * 11 - Math.floor(t * 11)) * Math.PI)) / 2;
      return reach * (bumps[i] * (1 - k) + bumps[(i + 1) % 11] * k);
    };
    land += closed(
      Array.from({ length: 80 }, (_, i) =>
        spot(u, (i / 80) * 2 * Math.PI, edge(i / 80) * between(r, 0.96, 1.04))
      )
    );
    for (let i = 0; i < 26 * reach; i++) {
      const t = r();
      const town = spot(u, t * 2 * Math.PI, edge(t) * (0.3 + 0.62 * r() ** 0.6));
      if (town[2] < 0.34) continue; // (too near the edge)
      const big = r() ** 2;
      const s = size * (0.012 + 0.03 * big);
      glow += `<circle cx="${fx(town[0])}" cy="${fx(town[1])}" r="${fx(s * 1.5)}" style="fill:url(#midnight-town)"/>`;
      for (let k = 0; k < 4 + 16 * big; k++) {
        const [lx, ly] = go(town[0], town[1], r() * 360, r() ** 1.4 * s);
        lots[i % 3] += `M${fx(lx)} ${fx(ly)}h.01`;
      }
    }
  }
  const lamps = lots.map(
    (d, i) =>
      `<path d="${d}" style="stroke-linecap:round;stroke:${['#ffd083', '#fff1d2', '#ffb869'][i]};stroke-width:${fx(size * 0.0085)}"/>`
  );
  /** A circle about its middle. */
  const disc = (q, paint) => `<circle cx="${fx(c)}" cy="${fx(c)}" r="${fx(q)}" style="fill:url(#${paint})"/>`;
  return box(
    size,
    size,
    worldPaint(0.25, 0.24) +
      screen(
        disc(R * 1.25, 'midnight-air') +
          disc(R, 'midnight-globe') +
          `<path d="${land}" style="fill:#16294a"/>${glow}${lamps[0]}`
      ) +
      lamps
        .slice(1)
        .map((l, i) =>
          el('midnight-lamps', { inset: '0', '--d': `${5 + i * 2}s`, '--delay': `${-i * 3}s` }, screen(l))
        )
        .join('') +
      screen(
        disc(R, 'midnight-veil') +
          `<circle cx="${fx(c)}" cy="${fx(c)}" r="${fx(R)}" style="stroke:url(#midnight-rim);stroke-width:${fx(size * 0.008)}"/>`
      )
  );
}

/** The moon a few days before it's full, `size` px across with its glow. */
export const moonAt = (size) =>
  box(
    size,
    size,
    sprite(
      'midnight-hover',
      0,
      0,
      size,
      size,
      '-27 -27 54 54',
      `<g transform="rotate(-24)">${MIDNIGHT_MOON}</g>`
    )
  );

/** The Milky Way across a sky full of stars, filling a box of `w` x `h` px. */
export function milkyWayAt(w, h, seed = 4) {
  const r = seeded(seed);
  return box(
    w,
    h,
    el('midnight-full', { background: 'linear-gradient(#0c1220, #121d38)' }) +
      screen(
        milkyWay(r, w, h, w > h * 1.5 ? -18 : -42, w / 2, h / 2) +
          starDust(r, 30 + (w * h) / 1100, () => [r() * w, r() * h], [0.8, 2.6], [0.3, 0.95])
      ),
    'midnight-cut'
  );
}

/** The space station, `size` px across, floating. */
export const spaceStation = (size) =>
  box(size, size, sprite('midnight-hover', 0, size / 6, size, size / 1.5, '-32 -21.300 64 42.600', STATION));

/** Shooting stars, one after another, filling a box of `w` x `h` px. */
export function shootingStars(w, h, seed = 6) {
  const r = seeded(seed);
  const m = Math.min(w, h);
  let out = '';
  const n = 6;
  for (let i = 0; i < n; i++)
    out += el('midnight-streak', {
      left: `${fx(w * (((i * 0.618) % 1) * 0.9 - 0.15))}px`,
      top: `${fx(h * between(r, 0, 0.4))}px`,
      width: `${fx(m * between(r, 0.35, 0.65))}px`,
      '--a': deg(between(r, 30, 38)),
      '--far': `${fx(m * between(r, 0.9, 1.4))}px`,
      '--delay': `${fx((-7 * i) / n)}s`,
    });
  return box(
    w,
    h,
    el('midnight-full', { background: 'linear-gradient(#0c1220, #15254a)' }) +
      screen(starDust(r, 30 + (w * h) / 800, () => [r() * w, r() * h], [0.8, 2.6], [0.3, 0.95])) +
      out,
    'midnight-cut'
  );
}

/** A star that shines, `size` px across. */
export const shiningStar = (size) =>
  box(size, size, sprite('midnight-shine', 0, 0, size, size, '-24 -24 48 48', GLINT));

/** Light going round behind the edge of the planet, filling a box of `w` x `h` px. */
export function dawn(w, h, seed = 12) {
  const r = seeded(seed);
  const m = Math.min(w, h);
  const top = h * 0.62;
  const world = sleepingWorld(r, w, h, Math.max(w, h) * 1.05, top);
  const [gw, gh] = [m * 1.5, m * 0.95];
  return box(
    w,
    h,
    el('midnight-full', { background: 'linear-gradient(#0f1626, #17294b)' }) +
      screen(starDust(r, 30 + (w * h) / 1100, () => [r() * w, r() * top], [0.8, 2.6], [0.3, 0.95])) +
      el('midnight-dawn midnight-daily', {
        left: `${fx(w / 2 - gw / 2)}px`,
        top: `${fx(top - gh / 2)}px`,
        width: `${fx(gw)}px`,
        height: `${fx(gh)}px`,
        'transform-origin': `50% ${fx(world.cy - top + gh / 2)}px`,
        '--out': deg(world.span * 1.5),
      }) +
      world.h,
    'midnight-cut'
  );
}

/** A city by night from high above, with its river, filling a box of `w` x `h` px. Another `seed` lays its streets another way. */
export function cityBelow(w, h, seed = 2) {
  const r = seeded(seed);
  const m = Math.min(w, h);
  const [cx, cy] = [w * 0.5, h * 0.42];
  const far = Math.hypot(w, h) * 0.62;
  const lots = ['', '', ''];
  /** How far down the river is, at x. */
  const river = (x) => h * 0.68 + m * 0.11 * Math.sin((x / m) * 2.3 + 0.4) + (x - cx) * 0.1;
  /** A street lamp (but not in the river, unless it's on a bridge). */
  const lamp = (x, y, lot, bridge) => {
    if (x < 0 || x > w || y < 0 || y > h || (!bridge && Math.abs(y - river(x)) < m * 0.05)) return;
    lots[lot] += `M${fx(x)} ${fx(y)}h.01`;
  };
  // blocks: short streets on a grid that leans, most of them near the middle
  const step = m * 0.047;
  const n = Math.ceil(far / step);
  for (const turn of [16, 106])
    for (let i = -n; i <= n; i++)
      for (let k = -n; k <= n; k++) {
        const [x, y] = go(...go(cx, cy, turn, i * step), turn + 90, k * step);
        const d = Math.hypot(x - cx, y - cy) / far;
        if (r() > 1.05 - d * 1.7 + 0.35 * Math.sin(x / (m * 0.17)) * Math.cos(y / (m * 0.13))) continue;
        for (let q = 0; q < 4; q++) lamp(...go(x, y, turn, (q * step) / 4), d < 0.16 ? 1 : 2);
      }
  // the big roads: one round it, and some that lead away over bridges
  for (let a = 0; a < 360; a += 1.6) lamp(...go(cx, cy, a, m * (0.43 + 0.03 * Math.sin(a / 24))), 1, true);
  for (const [a, bend] of [
    [38, 12],
    [111, -9],
    [172, 14],
    [236, -12],
    [301, 10],
    [352, -7],
  ])
    for (let d = m * 0.03; d < far * 1.2; d += m * 0.0165)
      lamp(...go(cx, cy, a + bend * (d / m), d), d < m * 0.44 ? 0 : 1, true);
  return box(
    w,
    h,
    el('midnight-full', {
      background: `radial-gradient(circle at 50% 42%, rgba(255, 170, 88, 0.42), rgba(255, 150, 70, 0.13) ${fx(m * 0.42)}px, transparent ${fx(m * 0.85)}px), linear-gradient(#111b30, #0c1424)`,
    }) +
      lots
        .map((d, i) =>
          el(
            i ? 'midnight-lamps' : 'midnight-full',
            { inset: '0', '--d': `${4 + i * 3}s`, '--delay': `${-i * 2}s` },
            screen(
              `<path d="${d}" style="stroke-linecap:round;stroke:${['#fff3d8', '#ffd692', '#ffb866'][i]};stroke-opacity:${[1, 0.9, 0.62][i]};stroke-width:${fx(m * [0.0105, 0.008, 0.0062][i])}"/>`
            )
          )
        )
        .join(''),
    'midnight-cut'
  );
}

/** A great storm from high above, turning slowly, with lightning inside it, filling a box of `w` x `h` px. */
export function stormBelow(w, h, seed = 5) {
  const r = seeded(seed);
  const m = Math.min(w, h);
  let cloud = '';
  // bands of cloud winding out from its eye, thinner and further apart as they go
  for (let arm = 0; arm < 3; arm++)
    for (let i = 0; i < 64; i++) {
      const t = i / 63;
      const a = arm * 120 + t * 470;
      const d = m * (0.075 + 0.6 * t ** 1.25);
      for (let k = 0; k < 2; k++) {
        const [x, y] = go(0, 0, a + between(r, -4, 4), d + m * between(r, -0.02, 0.02) * (0.4 + t));
        const long = m * (0.05 + 0.1 * t) * between(r, 0.8, 1.3);
        cloud += `<ellipse cx="${fx(x)}" cy="${fx(y)}" rx="${fx(long)}" ry="${fx(m * (0.018 + 0.024 * t) * between(r, 0.7, 1.3))}" transform="rotate(${fx(a - 9)} ${fx(x)} ${fx(y)})" style="fill:url(#midnight-storm);fill-opacity:${fx(1 - 0.75 * t)}"/>`;
      }
    }
  const S = m * 1.75;
  let flashes = '';
  [
    [0.16, -0.18],
    [-0.24, 0.06],
    [0.08, 0.27],
    [-0.1, -0.3],
  ].forEach(([x, y], i) => {
    const s = m * between(r, 0.26, 0.38);
    flashes += el('midnight-flicker', {
      left: `${fx(w / 2 + m * x - s / 2)}px`,
      top: `${fx(h / 2 + m * y - s / 2)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--d': `${fx(4.4 + i * 1.3)}s`,
      '--delay': `${fx(-i * 1.7)}s`,
    });
  });
  return box(
    w,
    h,
    el('midnight-full', { background: 'radial-gradient(circle, #15254a, #0c1528 80%)' }) +
      sprite(
        'midnight-swirl',
        w / 2 - S / 2,
        h / 2 - S / 2,
        S,
        S,
        `${fx(-S / 2)} ${fx(-S / 2)} ${fx(S)} ${fx(S)}`,
        `<defs>${rad('midnight-storm', [
          [0, '#d6e4ff', 0.6],
          [0.5, '#b3caf8', 0.28],
          [1, '#8fb0f0', 0],
        ])}</defs>${cloud}`
      ) +
      flashes,
    'midnight-cut'
  );
}

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

/** The moon a few days before it's full, in a box 100 across about (0, 0). */
const MIDNIGHT_MOON =
  `<defs>${rad('midnight-moonlight', [
    [0.3, '#c9d8ff', 0.3],
    [0.6, '#9db6f5', 0.09],
    [1, '#9db6f5', 0],
  ])}</defs><circle r="50" style="fill:url(#midnight-moonlight)"/>` +
  '<circle r="17" style="fill:#dfe6f8"/>' +
  `<path d="${oval(6, -6, 4.6, 3.8, 20)}${oval(-1, 2, 3, 3.4)}${oval(8, 6, 3.4, 2.8, -20)}${oval(2, 10.5, 2, 1.6)}${oval(0, -9, 1.7, 1.5)}" style="fill:#c0cbe6"/>` +
  '<path d="M0-17.200A17.200 17.200 0 0 0 0 17.200A9.500 17.200 0 0 1 0-17.200Z" style="fill:#1b2846"/>' +
  '<path d="M0-17A9.500 17 0 0 0 0 17A6.500 17 0 0 1 0-17Z" style="fill:#7f8eb4;fill-opacity:.6"/>';

/** One of the station's solar panels, 6.4 x 12.4, about (0, 0): two rows of cells either side of its spine. */
const PANEL =
  '<path d="M-3.200-6.200h6.400v12.400h-6.400z" style="fill:#3c5fb4"/><path d="M-3.200-6.200h3.200v12.400h-3.200z" style="fill:#5279cf"/>' +
  '<path d="M-3.200-4.100h6.400M-3.200-2.050h6.400M-3.200 0h6.400M-3.200 2.050h6.400M-3.200 4.100h6.400" style="stroke:#2b478f;stroke-width:.35"/>' +
  '<path d="M0-6.600V6.600" style="stroke:#c9d6f2;stroke-width:.55"/>';

/** A space station: its long truss with eight solar panels, and the rooms in the middle, in a 60 x 40 box about (0, 0). */
const STATION =
  [-24.6, -16.8, 16.8, 24.6].map((x) => put(PANEL, x, -9, 1) + put(PANEL, x, 9, 1)).join('') +
  '<path d="M-28.400-1.300H28.400V1.300H-28.400Z" style="fill:#93a2c4"/>' +
  '<path d="M-28.400-1.300l2.600 2.600l2.600-2.600l2.600 2.600l2.600-2.600l2.600 2.600l2.600-2.600l2.600 2.600l2.600-2.600M28.400-1.300l-2.600 2.600l-2.600-2.600l-2.600 2.600l-2.600-2.600l-2.600 2.600l-2.600-2.600l-2.600 2.600l-2.600-2.600" style="stroke:#d9e2f6;stroke-width:.5"/>' +
  '<path d="M-11.500 2.200h4.600v7.600h-4.600zM6.900 2.200h4.600v7.600h-4.600z" style="fill:#e9eefb"/><path d="M-9.200 2.200v7.600M9.200 2.200v7.600" style="stroke:#b3c0de;stroke-width:.5"/>' +
  '<rect x="-7.600" y="-3.900" width="15.200" height="7.400" rx="3.200" style="fill:#e3e9f8"/><path d="M-7.400 1h14.800A3.200 3.200 0 0 1 4.400 3.500H-4.400A3.200 3.200 0 0 1-7.400 1Z" style="fill:#b4c1df"/>' +
  '<rect x="-2.700" y="-10.400" width="5.400" height="20.400" rx="2.400" style="fill:#f2f5fd"/><path d="M.7-10.400A2.400 2.400 0 0 1 2.700-8V7.600A2.400 2.400 0 0 1 .7 10Z" style="fill:#c3cee8"/>' +
  '<path d="M-2.700-5.600h5.400M-2.700 5h5.400" style="stroke:#9fadcf;stroke-width:.6"/>' +
  '<path d="M-1.700 10h3.400l-.8 3h-1.800z" style="fill:#aab8d8"/><circle cx="-.4" cy="-7.900" r=".8" style="fill:#ffd98a"/><circle cx="-.4" cy="7.300" r=".8" style="fill:#ffd98a"/><circle cx="-5" cy="-.6" r=".8" style="fill:#ffd98a"/><circle cx="5" cy="-.6" r=".8" style="fill:#ffd98a"/>' +
  '<path d="M0-10.400v-3.200" style="stroke:#c9d6f2;stroke-width:.6"/><circle cy="-14.200" r="1.100" style="fill:#ffc145"/>';

/** The colours the planet and its air are painted with. As parts of the planet's radius: how far the air's `glow` reaches out from its edge, and the `veil` of it over the ground reaches in. */
const worldPaint = (glow, veil) =>
  defs(
    rad('midnight-air', [
      [1 / (1 + glow) - 0.004, '#8fbcff', 0],
      [1 / (1 + glow), '#8fbcff', 0.62],
      [(1 + glow * 0.07) / (1 + glow), '#5488f2', 0.36],
      [(1 + glow * 0.25) / (1 + glow), '#3a67cf', 0.17],
      [(1 + glow * 0.55) / (1 + glow), '#2c4fa8', 0.06],
      [1, '#2a4a9c', 0],
    ]) +
      rad('midnight-globe', [
        [0, '#0a1223'],
        [0.9, '#0a1223'],
        [1, '#0d1a31'],
      ]) +
      rad('midnight-veil', [
        [1 - veil, '#2a62a4', 0],
        [1 - veil * 0.5, '#2a62a4', 0.16],
        [1 - veil * 0.2, '#2f6cb2', 0.42],
        [1, '#4a8ad6', 0.8],
      ]) +
      rad('midnight-town', [
        [0, '#ffbe6b', 0.42],
        [0.5, '#ff9d45', 0.14],
        [1, '#ff9d45', 0],
      ]) +
      rad('midnight-cloud', [
        [0, '#b4ceff', 0.2],
        [0.6, '#a4c2fb', 0.1],
        [1, '#a4c2fb', 0],
      ]) +
      lin(
        'midnight-rim',
        [
          [0, '#8dbcff', 0.1],
          [0.3, '#a9ceff', 0.5],
          [0.64, '#f4f9ff', 0.9],
          [0.85, '#a9ceff', 0.45],
          [1, '#8dbcff', 0.12],
        ],
        [0, 0, 1, 0]
      )
  );

/**
 * What's on the part of the planet we can see: { ground: dark land with the
 * lights of its towns, more of them along the coasts, and thin cloud; towns:
 * the brightest lights again, for the win }. (0, 0) is the planet's middle and
 * R its radius; span: how far round from the top it's drawn, in degrees; far:
 * how far across the ground, in px.
 */
function sleepingLand(r, R, M, span, far) {
  const px = 180 / (Math.PI * R); // the degrees that one px along the edge is
  /** A place: `a` degrees round from the top, and `g` px in from the edge as measured on the ground, which we see more and more from the side towards the edge. */
  const at = (a, g) => go(0, 0, a, R * Math.cos(Math.max(0, g) / R));
  const lands = [];
  for (let a = -span; a < span; a += between(r, 0.3, 0.42) * M * px) {
    const size = M * between(r, 0.13, 0.24);
    const bumps = Array.from({ length: 13 }, () => between(r, 0.62, 1.15));
    lands.push({ a, g: far * between(r, 0.3, 0.95), size, bumps });
  }
  /** How far a land reaches from its middle, in the direction `t` (0 to 1, once round). */
  const reach = ({ size, bumps }, t) => {
    const i = Math.floor(t * 13) % 13;
    const k = (1 - Math.cos((t * 13 - Math.floor(t * 13)) * Math.PI)) / 2; // (smoothly from one bump to the next)
    return size * (bumps[i] * (1 - k) + bumps[(i + 1) % 13] * k);
  };
  /** A point of a land: `t` of the way round it and `k` of the way out. */
  const place = (land, t, k) => {
    const d = reach(land, t) * k;
    return [land.a + Math.cos(t * 2 * Math.PI) * d * 1.35 * px, land.g + Math.sin(t * 2 * Math.PI) * d];
  };
  let land = '';
  for (const one of lands) {
    // (the coast is ragged, but each point goes along with its neighbours: seen from the side, single ones look like steps)
    const ragged = Array.from({ length: 90 }, () => between(r, 0.95, 1.05));
    const edge = ragged.map((k, i) =>
      at(...place(one, i / 90, (ragged[(i + 89) % 90] + k * 2 + ragged[(i + 1) % 90]) / 4))
    );
    land += closed(edge);
  }
  let ground = `<path d="${land}" style="fill:#14233d"/>`;
  const lots = ['', '', '']; // the lights: bright, middling and faint
  let glow = '';
  const across = [1.4 + M * 0.0016, 1 + M * 0.0011, 0.8 + M * 0.0007];
  for (const one of lands) {
    // towns: a few big ones, more small ones, most of them near the coast
    for (let i = 0; i < 9; i++) {
      const [a, g] = place(one, r(), 0.35 + 0.6 * r() ** 0.6);
      if (g < M * 0.06) continue; // (too near the edge to see)
      const big = r() ** 2.2;
      const w = M * (0.008 + 0.034 * big);
      const flat = 0.12 + 0.88 * Math.sin(g / R);
      const [x, y] = at(a, g);
      glow += `<ellipse cx="${fx(x)}" cy="${fx(y)}" rx="${fx(w * 1.5)}" ry="${fx(w * 1.5 * flat)}" transform="rotate(${fx(a)} ${fx(x)} ${fx(y)})" style="fill:url(#midnight-town)"/>`;
      for (let k = 0; k < 6 + 40 * big; k++) {
        const t = r() * Math.PI * 2;
        const d = r() ** 1.5 * w;
        const [lx, ly] = at(a + Math.cos(t) * d * px, g + Math.sin(t) * d);
        lots[k < 1 + 4 * big ? 0 : k < 4 + 14 * big ? 1 : 2] += `M${fx(lx)} ${fx(ly)}h.01`;
      }
    }
    // villages, here and there
    for (let i = 0; i < 26; i++) {
      const [x, y] = at(...place(one, r(), r() ** 0.45));
      lots[2] += `M${fx(x)} ${fx(y)}h.01`;
    }
  }
  ground += glow;
  lots.forEach((d, i) => {
    ground += `<path d="${d}" style="stroke-linecap:round;stroke:${['#fff1d2', '#ffd083', '#ffb869'][i]};stroke-opacity:${[0.95, 0.8, 0.55][i]};stroke-width:${fx(across[i])}"/>`;
  });
  // cloud: soft patches lying on the ground, a few in a row
  for (let a = -span; a < span; a += between(r, 0.12, 0.26) * M * px) {
    const g = far * between(r, 0.2, 1);
    const slope = between(r, -0.35, 0.35);
    for (let i = 0; i < 6; i++) {
      const d = M * 0.036 * (i - 2.5) + M * between(r, -0.01, 0.01);
      const [ca, cg] = [a + d * px, g + d * slope + M * between(r, -0.012, 0.012)];
      const [x, y] = at(ca, cg);
      const w = M * between(r, 0.022, 0.05);
      const flat = 0.12 + 0.88 * Math.sin(Math.max(0, cg) / R);
      ground += `<ellipse cx="${fx(x)}" cy="${fx(y)}" rx="${fx(w)}" ry="${fx(w * flat * 0.75)}" transform="rotate(${fx(ca)} ${fx(x)} ${fx(y)})" style="fill:url(#midnight-cloud)"/>`;
    }
  }
  return {
    ground,
    towns: `${glow}<path d="${lots[0]}" style="stroke-linecap:round;stroke:#fff;stroke-width:${fx(across[0] * 1.5)}"/>`,
  };
}

/**
 * The Milky Way across a sky W x H, through (mx, my), leaning `lean` degrees:
 * patches of haze along a line, darker ones down its middle, and dust-fine
 * stars.
 */
function milkyWay(r, W, H, lean, mx, my) {
  const M = Math.min(W, H);
  const long = Math.hypot(W, H) * 0.6;
  /** A point `k` (-1 to 1) of the way along it, and `off` px to its side. */
  const along = (k, off) => go(...go(mx, my, 90 + lean, k * long), lean, off);
  /**
   * A soft patch on it: where (`k`, `off`: see along), how far it reaches along it (`w`) and across
   * it (`t`), and the gradient it's painted with.
   */
  const patch = (k, off, w, t, paint) => {
    const [x, y] = along(k, off);
    return `<ellipse cx="${fx(x)}" cy="${fx(y)}" rx="${fx(w)}" ry="${fx(t)}" transform="rotate(${fx(lean + between(r, -14, 14))} ${fx(x)} ${fx(y)})" style="fill:url(#${paint})"/>`;
  };
  let haze = '';
  for (let k = -1; k <= 1; k += 0.25)
    haze += patch(k, between(r, -0.03, 0.03) * M, long * 0.26, M * between(r, 0.16, 0.22), 'midnight-haze');
  for (let i = 0; i < 26; i++)
    haze += patch(
      between(r, -1, 1),
      between(r, -0.09, 0.09) * M,
      M * between(r, 0.09, 0.22),
      M * between(r, 0.035, 0.075),
      'midnight-haze'
    );
  for (let i = 0; i < 15; i++)
    haze += patch(
      between(r, -1, 1),
      between(r, -0.025, 0.03) * M,
      M * between(r, 0.08, 0.2),
      M * between(r, 0.012, 0.03),
      'midnight-rift'
    );
  const dust = starDust(
    r,
    Math.round(620 * Math.min(2.4, (W * H) / 360000)),
    () => along(between(r, -1, 1), (r() + r() + r() - 1.5) * M * 0.17),
    [0.6, 1.5],
    [0.2, 0.7]
  );
  return `<defs>${rad('midnight-haze', [
    [0, '#9db8ff', 0.1],
    [0.5, '#7391e6', 0.045],
    [1, '#5570c8', 0],
  ])}${rad('midnight-rift', [
    [0, '#0c1322', 0.5],
    [1, '#0c1322', 0],
  ])}</defs>${haze}${dust}`;
}

/**
 * The planet along the bottom of a W x H scene: R is its radius, and `top`
 * where its edge is highest. Its air glows round it, and what's on it turns
 * with it. Returns its HTML and what the win needs: its middle's height (cy),
 * how far round from the top we see (span), its edge (rim) and its brightest
 * lights (towns).
 */
function sleepingWorld(r, W, H, R, top) {
  const M = Math.min(W, H);
  const cy = top + R;
  const glow = (M * (W > H * 1.15 ? 0.3 : 0.36)) / R;
  /** A circle about its middle. */
  const disc = (q, paint) =>
    `<circle cx="${fx(W / 2)}" cy="${fx(cy)}" r="${fx(q)}" style="fill:url(#${paint})"/>`;
  let h = worldPaint(glow, (M * 0.075) / R);
  h += stays(strip(W, H, disc(R * (1 + glow), 'midnight-air') + disc(R, 'midnight-globe'), top - R * glow));
  // the ground: it's drawn a little further round than we see, as it turns
  const turn = 5;
  const span = (Math.asin(Math.min(1, W / 2 / R)) * 180) / Math.PI + turn;
  const [x0, y0] = go(0, 0, -span, R);
  const deep = H - top; // how much of it we see, at the most
  const tall = Math.max(deep, R + y0) + M * 0.02;
  const { ground, towns } = sleepingLand(r, R, M, span, R * Math.acos(Math.max(0, 1 - deep / R)));
  const box = `${fx(x0)} ${fx(-R)} ${fx(-x0 * 2)} ${fx(tall)}`;
  h += sprite('midnight-turn', W / 2 + x0, top, -x0 * 2, tall, box, ground, {
    'transform-origin': `50% ${fx(R)}px`,
    '--turn': deg(turn),
  });
  // its air over the ground, and its bright edge: most of the light comes from the right
  const rim = `M${fx(W / 2 + x0)} ${fx(cy + y0)}A${fx(R)} ${fx(R)} 0 0 1 ${fx(W / 2 - x0)} ${fx(cy + y0)}`;
  h += strip(
    W,
    H,
    `${disc(R, 'midnight-veil')}<path d="${rim}" style="stroke:url(#midnight-rim);stroke-width:${fx(1 + M * 0.002)}"/>`,
    top - 4
  );
  return { h, cy, span, rim, towns: `<svg viewBox="${box}" class="midnight-full">${towns}</svg>` };
}

/** The station's way over, from one side to the other: `s` its size, `up` how high above the edge of a planet (its middle at (x, cy), its edge highest at `top`). */
const stationOver = (x, top, cy, s, up, out) =>
  sprite('midnight-station', x - s / 2, top - up - s / 3, s, s / 1.5, '-30 -20 60 40', STATION, {
    'transform-origin': `50% ${fx(cy - top + up + s / 3)}px`,
    '--out': deg(out),
  });

/** A closed shape through points, as path commands. */
const closed = (pts) => `M${pts.map(([x, y]) => `${fx(x)} ${fx(y)}`).join('L')}Z`;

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
/** One of the theme's colours, this much of it (in %) and the rest see-through: tint('accent', 12) */
const tint = (name, pct) => `color-mix(in srgb, var(--${name}) ${pct}%, transparent)`;
/**
 * A <div> of a scene, as HTML (midnight.css places it absolutely). `cls`: its classes;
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
const screen = (inner, cls = 'midnight-full') =>
  `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;
/** SVG drawn in its own units, put at (x, y) and scaled by s (sx, sy to stretch or flip). */
function put(inner, x, y, sx, sy = sx) {
  return `<g transform="translate(${fx(x)} ${fx(y)}) scale(${+sx.toFixed(4)} ${+sy.toFixed(4)})">${inner}</g>`;
}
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
const defs = (inner) => `<svg style="position:absolute;width:0;height:0"><defs>${inner}</defs></svg>`;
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
    (_, tag, cls) => `<${tag} class="${cls ? `${cls} ` : ''}midnight-stays"`
  );
/** A point `d` away from (x, y) in direction `a` (degrees, 0 is up, clockwise). */
const go = (x, y, a, d) => [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];
const STARLIGHT = ['#ffffff', '#dfe8ff', '#b9ceff', '#ffe9c4'];
/**
 * Many stars as a few paths, one for each colour and brightness. spot() says
 * where one goes ([x, y]); size (across) and light are [from, to], and most
 * stars are near the small, faint end.
 */
function starDust(r, n, spot, size, light, colours = STARLIGHT) {
  const lots = new Map(); // 'colour|how big and bright (0 to 4)' -> path
  for (let i = 0; i < n; i++) {
    const [x, y] = spot();
    const key = `${pick(r, colours)}|${Math.round(r() ** 2.4 * 4)}`;
    lots.set(key, `${lots.get(key) ?? ''}M${fx(x)} ${fx(y)}h.01`); // (a dot: its round ends)
  }
  let h = '';
  for (const [key, d] of lots) {
    const [colour, step] = key.split('|');
    /** As much of a [from, to] as this lot has. */
    const of = ([from, to]) => fx(from + ((to - from) * step) / 4);
    h += `<path d="${d}" style="stroke:${colour};stroke-opacity:${of(light)};stroke-width:${of(size)}"/>`;
  }
  return `<g style="fill:none;stroke-linecap:round">${h}</g>`;
}
/** A star that shines: four thin rays and a round heart, in a 40 x 40 box about (0, 0). */
const GLINT =
  '<path d="M0-20C.9-4 4-.9 20 0C4 .9 .9 4 0 20C-.9 4-4 .9-20 0C-4-.9-.9-4 0-20Z" style="fill:#fff"/>' +
  '<circle r="7" style="fill:#cfe0ff;fill-opacity:.35"/>';

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="midnight ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#0f1626, #1b2c4f)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'globe', name: { en: 'Planet at night', es: 'Planeta de noche' }, draw: (s) => globe(s) },
  { id: 'station', name: { en: 'Space station', es: 'Estación espacial' }, draw: (s) => spaceStation(s) },
  {
    id: 'edge',
    name: { en: 'Edge of the planet', es: 'Borde del planeta' },
    fills: true,
    wide: true,
    draw: (w, h) => planetBelow(w, h),
  },
  { id: 'moon', name: { en: 'Moon', es: 'Luna' }, draw: (s) => moonAt(s) },
  {
    id: 'milky-way',
    name: { en: 'Milky Way', es: 'Vía Láctea' },
    fills: true,
    draw: (w, h) => milkyWayAt(w, h),
  },
  {
    id: 'city',
    name: { en: 'City from above', es: 'Ciudad desde arriba' },
    fills: true,
    draw: (w, h) => cityBelow(w, h),
  },
  { id: 'star', name: { en: 'Shining star', es: 'Estrella brillante' }, draw: (s) => shiningStar(s) },
  {
    id: 'dawn',
    name: { en: 'Dawn from space', es: 'Amanecer desde el espacio' },
    fills: true,
    wide: true,
    draw: (w, h) => dawn(w, h),
  },
  {
    id: 'shooting-stars',
    name: { en: 'Shooting stars', es: 'Estrellas fugaces' },
    fills: true,
    draw: (w, h) => shootingStars(w, h),
  },
  {
    id: 'storm',
    name: { en: 'Storm from above', es: 'Tormenta desde arriba' },
    fills: true,
    draw: (w, h) => stormBelow(w, h),
  },
];
