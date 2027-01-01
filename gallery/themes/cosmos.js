/*! Cosmos, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A great spiral galaxy, tilted and turning slowly, among coloured clouds of
// gas and stars, with smaller galaxies far off and a ringed planet nearby. It's
// all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and cosmos.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="cosmos.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, galaxy } from './cosmos.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = galaxy(320); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, galaxy, galaxyFromAbove, galaxyEdgeOn, planet,
// moon, blackHole, nebula, hyperspace, cosmosClassic, classicWin, shiningStar.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(33), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="cosmos cosmos-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Cosmos: a great spiral galaxy, tilted and turning slowly, among coloured
 * clouds of gas and stars, with smaller galaxies far off and a ringed planet
 * nearby.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const at = wide ? [W * 0.6, H * 0.34] : [W * 0.55, H * 0.485]; // the middle of the galaxy
  layout.cosmos = { at };
  let h =
    defs(
      `${cosmosPaint()}<clipPath id="cosmos-globe"><circle r="100"/></clipPath>${rad(
        'cosmos-night',
        [
          [0, '#120726', 0],
          [0.45, '#120726', 0.1],
          [0.8, '#120726', 0.68],
          [1, '#120726', 0.94],
        ],
        0.36,
        0.34,
        0.72
      )}`
    ) + el('cosmos-glow', { background: 'linear-gradient(160deg, #0a0820, #0b0719 45%, #120a26)' });
  // clouds of gas: each a trail of soft patches wandering off from where it starts
  /** One cloud from (x, y) (parts of the screen), drifting off in direction `a`: its lights, and how many patches. */
  const cloud = (x, y, a, lights, n) => {
    let c = '';
    let [px, py, dir] = [W * x, H * y, a];
    for (let i = 0; i < n; i++) {
      const s = M * between(r, 0.1, 0.3);
      c += patch(
        pick(r, lights),
        px + M * between(r, -0.1, 0.1),
        py + M * between(r, -0.1, 0.1),
        s,
        s * between(r, 0.4, 0.8),
        dir - 90 + between(r, -25, 25),
        between(r, 0.45, 0.95)
      );
      if (i % 4 === 3)
        c += patch(
          'dust',
          px + M * between(r, -0.12, 0.12),
          py + M * between(r, -0.08, 0.08),
          s * 0.8,
          s * 0.2,
          dir - 90 + between(r, -20, 20),
          0.6
        );
      dir += between(r, -22, 22);
      [px, py] = go(px, py, dir, M * 0.075);
    }
    return c;
  };
  const gas = wide
    ? cloud(-0.02, 0.98, 62, ['violet', 'blue', 'wine', 'rose'], 22) +
      cloud(1.02, 0.02, 245, ['wine', 'rose', 'violet'], 18) +
      cloud(0.98, 1, 320, ['blue', 'violet'], 12)
    : cloud(-0.05, 0.99, 40, ['violet', 'blue', 'wine', 'rose'], 20) +
      cloud(1.05, 0.03, 225, ['wine', 'rose', 'violet'], 16) +
      cloud(1.02, 0.92, 330, ['blue', 'violet'], 9);
  h += screen(gas);
  // the stars, with far-off galaxies among them
  const far = wide
    ? [
        [0, 0.86, 0.6, 0.055, -34],
        [1, 0.45, 0.1, 0.03, 0],
        [2, 0.31, 0.87, 0.05, 28],
        [0, 0.16, 0.13, 0.04, 22],
      ]
    : [
        [0, 0.86, 0.72, 0.07, -34],
        [1, 0.62, 0.17, 0.045, 0],
        [2, 0.12, 0.7, 0.06, 28],
        [0, 0.4, 0.95, 0.05, 16],
      ];
  h += screen(
    starDust(r, Math.round((W * H) / 900), () => [r() * W, r() * H], [0.8, 2.7], [0.3, 1]) +
      far.map(([kind, x, y, s, a]) => farGalaxy(kind, W * x, H * y, M * s, a)).join('')
  );
  // a few that shine (well apart: each is the same step on from the last, across and down)
  for (let i = 0; i < 9; i++) {
    const s = M * between(r, 0.035, 0.075);
    const [x, y] = [W * ((0.13 + i * 0.618) % 1), H * ((0.06 + i * 0.382 + i * 0.03) % 1)];
    h += sprite('cosmos-twinkle', x - s / 2, y - s / 2, s, s, '-20 -20 40 40', GLINT, timing(r, 4, 8));
  }
  // the galaxy: it lies tilted (the outside), turns (the inside), and glows in the middle
  const S = M * (wide ? 1.12 : 1.3);
  h += el(
    'cosmos-tilted',
    {
      left: `${fx(at[0] - S / 2)}px`,
      top: `${fx(at[1] - S / 2)}px`,
      width: `${fx(S)}px`,
      height: `${fx(S)}px`,
    },
    el('cosmos-spin cosmos-fillbox', { '--d': '260s' }, `<svg viewBox="-100 -100 200 200">${spiral(r)}</svg>`)
  );
  const heart = M * 0.34;
  h += el('cosmos-heart', {
    left: `${fx(at[0] - heart / 2)}px`,
    top: `${fx(at[1] - heart / 2)}px`,
    width: `${fx(heart)}px`,
    height: `${fx(heart)}px`,
  });
  // the planet, and its moon
  // (all of its ring is on the screen)
  const [px, py, q, a] = wide
    ? [M * 0.235, H * 0.77, M * 0.095, -18]
    : [M * 0.21, Math.max(H * 0.115, M * 0.146), M * 0.085, -20];
  const [back, globe, front] = ringedPlanet();
  h += sprite(
    'cosmos-hang',
    px - q * 2.3,
    py - q * 1.5,
    q * 4.6,
    q * 3,
    '-230 -150 460 300',
    `<g transform="rotate(${a})">${back}${globe}${front}</g>`
  );
  h += sprite(
    'cosmos-hang cosmos-moonlet',
    px + q * 2,
    py - q * 1.5,
    q * 0.44,
    q * 0.44,
    '-110 -110 220 220',
    '<circle r="100" style="fill:#cbb9dc"/><circle cx="-30" cy="-24" r="22" style="fill:#a893bf"/><circle cx="30" cy="34" r="30" style="fill:#a893bf"/><circle r="102" style="fill:url(#cosmos-night)"/>'
  );
  h += el('cosmos-shoot', {
    '--d': '21s',
    '--delay': '-7s',
    background: 'linear-gradient(90deg, transparent, #fff)',
  });
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. Hyperspace: stars
 * rush out from the heart of the galaxy as it whirls.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.cosmos-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 10);
  const layer = document.createElement('div');
  layer.className = 'cosmos-win';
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

/** Win: hyperspace: stars rush out from the heart of the galaxy as it whirls. */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  const [x, y] = layout.cosmos.at;
  const S = M * 1.5;
  let h = el('cosmos-core', {
    left: `${fx(x - S / 2)}px`,
    top: `${fx(y - S / 2)}px`,
    width: `${fx(S)}px`,
    height: `${fx(S)}px`,
  });
  const far = Math.max(x, W - x, y, H - y); // (to the furthest side)
  /** One of the colours of the streaks. */
  const tone = () => pick(r, ['#ffffff', '#ffffff', '#d5deff', '#b49bff', '#ffd58a', '#ff9ec8']);
  for (let i = 0; i < 100; i++) {
    // (every other one is two, one after the other: more stars for no more moving pieces)
    const two = i % 2;
    h += el(two ? 'cosmos-warp cosmos-warp-two' : 'cosmos-warp', {
      left: `${fx(x)}px`,
      top: `${fx(y)}px`,
      '--a': deg(i * 137.5 + between(r, -20, 20)),
      '--t': `${fx(0.1 + r() * 2.8)}s`,
      '--d': `${fx(between(r, 0.6, 1.15))}s`,
      '--far': `${fx(far * 1.25)}px`,
      background: two
        ? `linear-gradient(90deg, transparent, ${tone()} 38%, transparent 38%, transparent 55%, ${tone()})`
        : `linear-gradient(90deg, transparent, ${tone()})`,
    });
  }
  return h;
}

// ---------------- one thing at a time ----------------

/** The soft lights everything here is painted with, for a picture on its own. */
const lights = () =>
  defs(
    `${cosmosPaint()}<clipPath id="cosmos-globe"><circle r="100"/></clipPath>${rad(
      'cosmos-night',
      [
        [0, '#120726', 0],
        [0.45, '#120726', 0.1],
        [0.8, '#120726', 0.68],
        [1, '#120726', 0.94],
      ],
      0.36,
      0.34,
      0.72
    )}`
  );

/** A spiral galaxy, tilted and turning, `size` px across. arms: how many it has; another `seed` puts its stars elsewhere. */
export function galaxy(size, arms = 2, seed = 7) {
  const heart = size * 0.26;
  return box(
    size,
    size,
    lights() +
      el(
        'cosmos-tilted',
        { left: '0', top: '0', width: `${size}px`, height: `${size}px` },
        el(
          'cosmos-spin cosmos-fillbox',
          { '--d': '90s' },
          `<svg viewBox="-100 -100 200 200">${spiral(seeded(seed), arms, size > 300 ? 1 : 0.6)}</svg>`
        )
      ) +
      el('cosmos-heart', {
        left: `${fx((size - heart) / 2)}px`,
        top: `${fx((size - heart) / 2)}px`,
        width: `${fx(heart)}px`,
        height: `${fx(heart)}px`,
      })
  );
}

/** A galaxy of three arms seen from straight above, turning, `size` px across. */
export const galaxyFromAbove = (size, arms = 3, seed = 12) =>
  box(
    size,
    size,
    lights() +
      el(
        'cosmos-spin cosmos-fillbox cosmos-full',
        { '--d': '70s' },
        `<svg viewBox="-104 -104 208 208">${spiral(seeded(seed), arms, 0.7)}</svg>`
      )
  );

/** A galaxy seen from its side, `size` px across. */
export const galaxyEdgeOn = (size) =>
  box(size, size, lights() + screen(farGalaxy(0, size / 2, size / 2, size * 0.47, -24)));

/** A giant planet with rings, `size` px across, hanging there. */
export function planet(size) {
  const [back, globe, front] = ringedPlanet();
  return box(
    size,
    size,
    lights() +
      sprite(
        'cosmos-hang',
        0,
        0,
        size,
        size,
        '-225 -225 450 450',
        `<g transform="rotate(-20)">${back}${globe}${front}</g>`
      )
  );
}

/** A small moon, `size` px across. */
export const moon = (size) =>
  box(
    size,
    size,
    lights() +
      sprite(
        'cosmos-hang',
        0,
        0,
        size,
        size,
        '-150 -150 300 300',
        '<circle r="100" style="fill:#cbb9dc"/><circle cx="-30" cy="-24" r="22" style="fill:#a893bf"/><circle cx="30" cy="34" r="30" style="fill:#a893bf"/><circle cx="28" cy="-46" r="12" style="fill:#b5a1cb"/><circle r="102" style="fill:url(#cosmos-night)"/>'
      )
  );

/** A black hole with light bent round it, `size` px across, its disc turning. */
export function blackHole(size) {
  const r = seeded(4);
  /** The glowing disc round it, from above: thin rings of light, brighter in some places than in others. */
  let disc = '';
  for (let i = 0; i < 13; i++) {
    const q = 47 + i * 4;
    const c = mix('#fff0c8', '#c9402a', i / 12);
    for (let k = 0; k < 3; k++) {
      const [a, b] = [r() * 360, between(r, 90, 210)];
      disc += `<path d="M${go(0, 0, a, q).map(fx).join(' ')}A${q} ${q} 0 ${b > 180 ? 1 : 0} 1 ${go(
        0,
        0,
        a + b,
        q
      )
        .map(fx)
        .join(
          ' '
        )}" style="fill:none;stroke:${c};stroke-opacity:${fx(between(r, 0.3, 0.85) * (1 - i * 0.045))};stroke-width:4.600;stroke-linecap:round"/>`;
    }
  }
  /** Half of the disc, tilted: the far half is behind the hole, the near one in front. */
  const half = (side) =>
    el(
      'cosmos-half',
      {
        left: '0',
        top: '0',
        width: `${size}px`,
        height: `${size}px`,
        'clip-path': side < 0 ? 'inset(0 0 50% 0)' : 'inset(50% 0 0 0)',
      },
      el('cosmos-spin cosmos-fillbox', { '--d': '9s' }, `<svg viewBox="-104 -104 208 208">${disc}</svg>`)
    );
  return box(
    size,
    size,
    lights() +
      half(-1) +
      sprite(
        '',
        0,
        0,
        size,
        size,
        '-104 -104 208 208',
        // (light from behind it, bent up and over)
        '<circle r="41" style="fill:none;stroke:#ff9a4a;stroke-opacity:.35;stroke-width:13"/><circle r="38" style="fill:none;stroke:#ffd9a0;stroke-opacity:.75;stroke-width:5"/><circle r="36" style="fill:#050308"/>'
      ) +
      half(1)
  );
}

/** Clouds of glowing gas with stars in them, filling a box of `w` x `h` px. Another `seed` blows them another way. */
export function nebula(w, h, seed = 9) {
  const r = seeded(seed);
  const m = Math.min(w, h);
  let gas = '';
  for (const [x, y, a, tones] of [
    [-0.02, 0.85, 70, ['violet', 'blue', 'wine', 'rose']],
    [1.02, 0.1, 255, ['wine', 'rose', 'violet']],
  ]) {
    let [px, py, way] = [w * x, h * y, a];
    for (let i = 0; i < Math.round((14 * w) / m); i++) {
      const s = m * between(r, 0.16, 0.42);
      gas += patch(
        pick(r, tones),
        px + m * between(r, -0.12, 0.12),
        py + m * between(r, -0.12, 0.12),
        s,
        s * between(r, 0.4, 0.8),
        way - 90 + between(r, -25, 25),
        between(r, 0.5, 1)
      );
      if (i % 3 === 2)
        gas += patch(
          'dust',
          px + m * between(r, -0.12, 0.12),
          py + m * between(r, -0.08, 0.08),
          s,
          s * 0.22,
          way - 90 + between(r, -20, 20),
          0.6
        );
      way += between(r, -22, 22);
      [px, py] = go(px, py, way, m * 0.1);
    }
  }
  return box(
    w,
    h,
    lights() +
      screen(gas + starDust(r, Math.round((w * h) / 420), () => [r() * w, r() * h], [0.7, 2.6], [0.35, 1])),
    'cosmos-cut'
  );
}

/** Stars rushing by, filling a box of `w` x `h` px. */
export function hyperspace(w, h, seed = 3) {
  const r = seeded(seed);
  const [x, y] = [w / 2, h / 2];
  const far = Math.hypot(x, y);
  let out = '';
  const n = 46;
  for (let i = 0; i < n; i++)
    out += el('cosmos-warp cosmos-rush', {
      left: `${fx(x)}px`,
      top: `${fx(y)}px`,
      width: `${fx(Math.min(w, h) * 0.4)}px`,
      '--a': deg(i * 137.5 + between(r, -20, 20)),
      '--t': `${fx((-1.6 * i) / n)}s`,
      '--d': '1.6s',
      '--far': `${fx(far * 1.1)}px`,
      background: `linear-gradient(90deg, transparent, ${pick(r, ['#ffffff', '#ffffff', '#d5deff', '#b49bff', '#ffd58a', '#ff9ec8'])})`,
    });
  return box(
    w,
    h,
    el('cosmos-full', { background: 'radial-gradient(circle, #4a35a0, transparent 60%)' }) + out,
    'cosmos-cut'
  );
}

/** One of the galaxies of Cosmos Classic, about (0, 0), 100 from its middle to its edge: a soft heart, and two arms of `perArm` stars each. */
function classicGalaxy(r, perArm) {
  let g = '';
  for (const [q, o] of [
    [26, 0.04],
    [16, 0.07],
    [9, 0.12],
    [5, 0.22],
    [2.4, 0.5],
  ])
    g += `<circle r="${q}" style="fill:#ffcf6b;fill-opacity:${o}"/>`;
  for (let arm = 0; arm < 2; arm++)
    for (let i = 0; i < perArm; i++) {
      const t = i / perArm;
      const a = arm * Math.PI + t * 3.4 * Math.PI;
      const far = 6 + t * 88;
      const spread = 2 + t * 9;
      const x = Math.cos(a) * far + between(r, -spread, spread);
      const y = Math.sin(a) * far + between(r, -spread, spread);
      const c = t < 0.25 ? '#eceaff' : r() < 0.2 ? '#ffcf6b' : r() < 0.6 ? '#9a7cff' : '#eceaff';
      g += `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(between(r, 0.3, 0.9) * (1.2 - t * 0.5))}" style="fill:${c};fill-opacity:${fx(between(r, 0.3, 0.85) * (1 - t * 0.4))}"/>`;
    }
  return g;
}

/** Cosmos Classic: the whole background as it was in the theme's first version, filling a box of `w` x `h` px. */
export function cosmosClassic(w, h) {
  const r = seeded(33);
  const m = Math.min(w, h) / 100;
  let stars = '';
  for (let i = 0; i < 170; i++)
    stars += `<circle cx="${fx(r() * 1000)}" cy="${fx(r() * 1000)}" r="${fx(between(r, 0.5, 1.6))}" style="fill:#eceaff;fill-opacity:${fx(between(r, 0.25, 0.75))}"/>`;
  let out = el(
    'cosmos-drift',
    { '--d': '90s' },
    `<svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice">${stars}</svg>`
  );
  /** A soft cloud of a colour (its red, green and blue), drifting. */
  const cloud = (x, y, s, c, o) =>
    el('cosmos-ball cosmos-float', {
      left: `${x}%`,
      top: `${y}%`,
      width: `${fx(s * m)}px`,
      height: `${fx(s * 0.7 * m)}px`,
      background: `radial-gradient(closest-side, rgba(${c}, ${o}), transparent)`,
      '--dx': `${fx(between(r, -6, 6) * m)}px`,
      '--dy': `${fx(between(r, -4, 4) * m)}px`,
      ...timing(r, 30, 50),
    });
  const [violet, gold] = ['154, 124, 255', '255, 207, 107'];
  out += cloud(-20, 50, 110, violet, 0.3) + cloud(40, -10, 90, gold, 0.17) + cloud(20, 20, 70, violet, 0.18);
  for (let i = 0; i < 14; i++)
    out += el('cosmos-ball cosmos-twinkle', {
      left: `${fx(r() * 100)}%`,
      top: `${fx(r() * 100)}%`,
      width: `${fx(0.8 * m)}px`,
      height: `${fx(0.8 * m)}px`,
      background: i % 3 ? '#eceaff' : '#ffcf6b',
      ...timing(r, 3, 7),
    });
  /**
   * A galaxy turning, once round in `secs` seconds: its middle at (x, y) %, `s` hundredths of the
   * box's shorter side across, `perArm` stars to an arm. tilt: the CSS transform that tilts it; o:
   * how strong it is.
   */
  const turning = (x, y, s, perArm, secs, tilt, o) =>
    el(
      'cosmos-old-galaxy',
      {
        left: `calc(${x}% - ${fx((s * m) / 2)}px)`,
        top: `calc(${y}% - ${fx((s * m) / 2)}px)`,
        width: `${fx(s * m)}px`,
        height: `${fx(s * m)}px`,
        transform: tilt,
        opacity: o,
      },
      el(
        'cosmos-spin cosmos-fillbox',
        { '--d': `${secs}s` },
        `<svg viewBox="-100 -100 200 200">${classicGalaxy(r, perArm)}</svg>`
      )
    );
  out +=
    turning(62, 26, 124, 300, 220, 'rotate(-24deg) scaleY(0.48)', 1) +
    turning(14, 76, 34, 120, 160, 'rotate(32deg) scaleY(0.4)', 0.75);
  return box(w, h, out, 'cosmos-cut cosmos-classic');
}

/**
 * Play the win that Cosmos Classic had: hyperspace, stars rushing out from the
 * middle. place: the element cosmosClassic() was put in. Asked for again while
 * it's playing, or where less motion is asked for, it does nothing.
 */
export function classicWin(place) {
  const scene = place.querySelector('.cosmos-classic');
  if (!scene || 'win' in scene.dataset || still()) return;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 10);
  const r = seeded(Math.random() * 1e9);
  const m = Math.min(scene.clientWidth, scene.clientHeight) / 100;
  const far = Math.max(scene.clientWidth, scene.clientHeight) * 0.85;
  let out = el('cosmos-old-core', {
    left: `calc(50% - ${fx(40 * m)}px)`,
    top: `calc(46% - ${fx(40 * m)}px)`,
    width: `${fx(80 * m)}px`,
    height: `${fx(80 * m)}px`,
  });
  for (let i = 0; i < 140; i++)
    out += el('cosmos-old-warp', {
      width: `${fx(22 * m)}px`,
      '--a': deg(r() * 360),
      '--t': `${fx(0.15 + r() * 2.8)}s`,
      '--d': `${fx(between(r, 0.55, 1.05))}s`,
      '--near': `${fx(3 * m)}px`,
      '--far': `${fx(far)}px`,
      background: `linear-gradient(90deg, transparent, ${i % 5 ? '#eceaff' : i % 2 ? '#9a7cff' : '#ffcf6b'})`,
    });
  const layer = document.createElement('div');
  layer.className = 'cosmos-win';
  layer.innerHTML = out;
  scene.append(layer);
  onTheBeat(layer.getAnimations({ subtree: true }));
  setTimeout(() => {
    layer.remove();
    delete scene.dataset.win;
  }, WIN_MS + 100);
}

/** A star that shines, `size` px across. */
export const shiningStar = (size) =>
  box(size, size, sprite('cosmos-gleam', 0, 0, size, size, '-24 -24 48 48', GLINT));

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

// Its soft lights: [name, colour, how strong in the middle].
const COSMOS_LIGHTS = [
  ['cream', '#ffe9c4', 0.5],
  ['lilac', '#c0a4ff', 0.34],
  ['violet', '#8a62f0', 0.34],
  ['blue', '#5f86ff', 0.32],
  ['rose', '#ff6fae', 0.4],
  ['wine', '#a13a9c', 0.34],
  ['dust', '#0b0718', 0.8],
];

/** The paint of those lights, for <defs>: each a soft round patch. */
const cosmosPaint = () =>
  COSMOS_LIGHTS.map(([name, c, o]) =>
    rad(`bx-${name}`, [
      [0, c, o],
      [0.45, c, o * 0.42],
      [1, c, 0],
    ])
  ).join('');

/**
 * A soft patch of one of those lights (`light`: its name) about (x, y), rx by ry from its middle to
 * its edge and turned by `turn` degrees; o: how strong it is.
 */
const patch = (light, x, y, rx, ry = rx, turn = 0, o = 1) =>
  `<ellipse cx="${fx(x)}" cy="${fx(y)}" rx="${fx(rx)}" ry="${fx(ry)}"${turn ? ` transform="rotate(${fx(turn)} ${fx(x)} ${fx(y)})"` : ''} style="fill:url(#bx-${light})${o < 1 ? `;fill-opacity:${fx(o)}` : ''}"/>`;

/**
 * A spiral galaxy seen from straight above, in -100..100: arms of soft light
 * winding out from the middle, dark dust along their inner sides, clouds
 * where stars are being born, and thousands of stars. detail: 0 to 1.
 */
function spiral(r, arms = 2, detail = 1) {
  const WIND = 2.4; // how many half turns an arm makes
  /** A place on arm k, `t` of the way out (0 to 1), `off` to one side: [x, y, the way to it from the middle]. */
  const on = (k, t, off = 0) => {
    const a = (k * 360) / arms + t ** 0.62 * WIND * 180;
    const d = 7 + 86 * t + off;
    return [...go(0, 0, a, d), a];
  };
  let h =
    patch('violet', 0, 0, 100, 100, 0, 0.9) +
    patch('blue', 0, 0, 76, 76, 0, 0.9) +
    patch('lilac', 0, 0, 48, 48, 0, 0.8);
  let dust = '';
  let births = '';
  const n = Math.round(52 * detail);
  for (let k = 0; k < arms; k++)
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const s = 7 + 17 * t;
      const [x, y, a] = on(k, t, between(r, -0.35, 0.35) * s);
      const light =
        t < 0.1
          ? 'cream'
          : pick(r, t < 0.45 ? ['lilac', 'lilac', 'blue'] : ['violet', 'blue', 'blue', 'lilac']);
      // (each is long the way the arm goes: across the line to the middle, and a little outward)
      h += patch(light, x, y, s * between(r, 1.2, 1.7), s * between(r, 0.62, 0.95), a + 12, 1 - t * 0.4);
      // a fainter branch off its outer side
      if (t > 0.3 && t < 0.8) {
        const [u, v, b] = on(k, t, s * (0.9 + (t - 0.3) * 1.4));
        h += patch('blue', u, v, s * 0.9, s * 0.4, b + 20, 0.55);
      }
      if (t > 0.1 && t < 0.9) {
        const [u, v, b] = on(k, t, -s * between(r, 0.5, 0.72));
        dust += patch(
          'dust',
          u,
          v,
          s * between(r, 0.9, 1.3),
          s * between(r, 0.16, 0.26),
          b + 12,
          0.7 - t * 0.35
        );
      }
      if (t > 0.12 && r() < 0.5) {
        const [p, q] = on(k, t, between(r, -0.3, 0.5) * s);
        const w = between(r, 1.4, 3.8);
        births += patch('rose', p, q, w, w);
      }
    }
  /** A place for a star in an arm: most near its middle line. */
  const inArm = () => {
    const t = r() ** 0.8;
    return on(Math.floor(r() * arms), t, (r() + r() + r() - 1.5) * (7 + 17 * t));
  };
  /** A place anywhere in the disc. */
  const anywhere = () => go(0, 0, r() * 360, 96 * Math.sqrt(r()));
  return (
    h +
    starDust(r, 900 * detail, anywhere, [0.3, 0.7], [0.2, 0.7]) +
    dust +
    births +
    starDust(
      r,
      1500 * detail,
      inArm,
      [0.32, 1.25],
      [0.35, 1],
      ['#ffffff', '#cfdcff', '#a9b8ff', '#ffe2b8', '#ffc3dd']
    ) +
    patch('cream', 0, 0, 38, 25, 30) +
    patch('cream', 0, 0, 18, 13, 30)
  );
}

/** A far-off galaxy at (x, y), `s` from its middle to its edge, turned by `a`: seen edge on (kind 0), as a soft ball (1), or at a slant (2). */
function farGalaxy(kind, x, y, s, a) {
  const inner = [
    patch('lilac', 0, 0, 100, 13) +
      patch('cream', 0, 0, 34, 15) +
      '<path d="M-78 1.500Q0-3 78 1.500Q0 4 -78 1.500Z" style="fill:#0b0718;fill-opacity:.75"/>',
    patch('cream', 0, 0, 62, 50, 0, 0.8) + patch('cream', 0, 0, 24, 20),
    patch('blue', 0, 0, 100, 44) +
      patch('lilac', -34, -12, 46, 12, 12) +
      patch('lilac', 34, 12, 46, 12, 12) +
      patch('cream', 0, 0, 26, 17),
  ][kind];
  return `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${a}) scale(${fx(s / 100)})">${inner}</g>`;
}

/** A giant ringed planet, 100 from its middle to its edge, about (0, 0): [the far half of its rings, the planet, the near half]. */
function ringedPlanet() {
  const bands = [
    [-100, '#7a4d94'],
    [-72, '#9a63a8'],
    [-52, '#d08cae'],
    [-34, '#f0b79c'],
    [-10, '#e79a8c'],
    [8, '#ffd9ac'],
    [26, '#e4a08f'],
    [44, '#b8729f'],
    [66, '#84509a'],
  ];
  const belts = bands
    .map(([y, c]) => `<path d="M-104 ${y}Q0 ${y + 22} 104 ${y}V110H-104Z" style="fill:${c}"/>`)
    .join('');
  /** One half of the rings: side -1 is behind the planet, 1 in front of it. */
  const half = (side) =>
    [
      [208, '#f4cfae', 0.55, 13],
      [189, '#d9a6c4', 0.7, 16],
      [166, '#ffe6c8', 0.85, 19],
      [141, '#b98bd0', 0.6, 14],
    ]
      .map(
        ([q, c, o, w]) =>
          `<path d="M${-q} 0A${q} ${fx(q * 0.25)} 0 0 ${side < 0 ? 1 : 0} ${q} 0" style="fill:none;stroke:${c};stroke-opacity:${o};stroke-width:${w * 0.6}"/>`
      )
      .join('');
  return [
    half(-1),
    `<g clip-path="url(#cosmos-globe)"><circle r="101" style="fill:#5f3a7d"/>${belts}<path d="M-100 -4Q0 34 100 -4V8Q0 48 -100 8Z" style="fill:#2a1238;fill-opacity:.4"/><ellipse cx="34" cy="40" rx="17" ry="7" style="fill:#fff1d6;fill-opacity:.55"/><circle r="102" style="fill:url(#cosmos-night)"/></g><circle r="99.5" style="fill:none;stroke:#24103a;stroke-width:2.500"/>`,
    half(1),
  ];
}

// ---------------- small helpers ----------------

let drawings = 0;
/** Give what's in a drawing (its gradients and clip paths) ids that no other drawing on the page has: they end in its number. */
function own(html, n = ++drawings) {
  return html.replace(/( id="|url\(#|href="#)([\w-]+)/g, `$1$2-${n}`);
}

/** A random number from a to b. */
const between = (r, a, b) => a + r() * (b - a);
/** An angle for CSS: 12.345 -> "12.35deg". */
const deg = (d) => `${fx(d)}deg`;
/** An SVG as big as the scene, drawn in its pixels. */
const screen = (inner, cls = 'cosmos-full') =>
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
const fx = (n) => Math.round(n * 100) / 100;
/**
 * A <div> of a scene, as HTML (cosmos.css places it absolutely). `cls`: its classes;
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
/** One of a list, at random. */
const pick = (r, list) => list[Math.floor(r() * list.length)];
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
  own(`<div class="cosmos ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'radial-gradient(circle, #1a1440, #0a0820)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'galaxy', name: { en: 'Spiral galaxy', es: 'Galaxia espiral' }, draw: (s) => galaxy(s) },
  { id: 'planet', name: { en: 'Ringed planet', es: 'Planeta con anillos' }, draw: (s) => planet(s) },
  { id: 'nebula', name: { en: 'Nebula', es: 'Nebulosa' }, fills: true, draw: (w, h) => nebula(w, h) },
  { id: 'hole', name: { en: 'Black hole', es: 'Agujero negro' }, draw: (s) => blackHole(s) },
  {
    id: 'above',
    name: { en: 'Galaxy from above', es: 'Galaxia desde arriba' },
    draw: (s) => galaxyFromAbove(s),
  },
  {
    id: 'hyperspace',
    name: { en: 'Hyperspace', es: 'Hiperespacio' },
    fills: true,
    draw: (w, h) => hyperspace(w, h),
  },
  { id: 'moon', name: { en: 'Small moon', es: 'Luna pequeña' }, draw: (s) => moon(s) },
  { id: 'edge', name: { en: 'Galaxy from its side', es: 'Galaxia de perfil' }, draw: (s) => galaxyEdgeOn(s) },
  { id: 'star', name: { en: 'Shining star', es: 'Estrella brillante' }, draw: (s) => shiningStar(s) },
  {
    id: 'classic',
    name: { en: 'Cosmos Classic', es: 'Cosmos clásico' },
    fills: true,
    wide: true,
    draw: (w, h) => cosmosClassic(w, h),
    win: classicWin,
  },
];
