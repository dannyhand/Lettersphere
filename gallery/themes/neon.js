/*! Neon, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// Driving into the sunset, the way the 1980s drew it: a striped sun going down
// behind mountains of light, palms, and a sports car on a road through a
// glowing grid that rolls towards you. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and neon.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="neon.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, car } from './neon.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = car(200); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, sunset, car, palm, gate, mountains, road,
// gates, spikyPlant, fallingStars.
//
// (Where a style has `--dots` in it, that does nothing by itself. It tells js/slim.js, in Lettersphere's
// repo, what it can make smaller for a phone with little memory.)

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(26), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="neon neon-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Neon: the sun going down behind mountains of light, palms, and a glowing
 * grid rolling towards us with a road down its middle and a car on it.
 */
function drawScene(r, W, H) {
  const plan = sunsetPlan(W, H);
  const { M, wide, hz, sun, gap } = plan;
  layout.neon = plan;
  const [sx, sy, R] = sun;
  let h =
    defs(sunPaint(R) + floorPaint(W, H, hz)) +
    el('neon-glow', {
      background: `linear-gradient(#0c0022, #1c0440 ${fx((hz / H) * 45)}%, #3d0a63 ${fx((hz / H) * 80)}%, #7a1580 ${fx((hz / H) * 100)}%, #14002e ${fx((hz / H) * 100)}%)`,
    });
  // stars, a few of them twinkling, and one that falls now and then
  const stars = ['', '', ''];
  for (let i = 0; i < 90; i++) {
    const [x, y] = [r() * W, hz * 0.8 * r() ** 1.3];
    if (Math.hypot(x - sx, y - sy) < R + 4) continue;
    stars[i % 3] += ring(x, y, between(r, 0.4, 1.1) * (i % 9 ? 1 : 1.7));
  }
  let art = stars
    .map((d, i) => `<path d="${d}" style="fill:#fff;fill-opacity:${[0.75, 0.45, 0.28][i]}"/>`)
    .join('');
  // bands of cloud low in the sky
  let clouds = '';
  for (let i = 0; i < 9; i++) {
    const [x, y, w] = [r() * W, hz - M * between(r, 0.12, 0.52), M * between(r, 0.2, 0.55)];
    clouds += `M${fx(x - w / 2)} ${fx(y)}Q${fx(x)} ${fx(y - w * 0.035)} ${fx(x + w / 2)} ${fx(y)}Q${fx(x)} ${fx(y + w * 0.02)} ${fx(x - w / 2)} ${fx(y)}Z`;
  }
  art += `<path d="${clouds}" style="fill:#ff6ac2;fill-opacity:.2"/><circle cx="${fx(sx)}" cy="${fx(sy)}" r="${fx(R * 2.5)}" style="fill:url(#neon-halo)"/>`;
  h += strip(W, H, art, 0, hz + 2);
  for (let i = 0; i < 5; i++) {
    const s = M * between(r, 0.014, 0.024);
    h += sprite(
      'neon-twinkle',
      W * ((i * 0.618 + 0.12) % 1),
      (sy - R * 1.1) * between(r, 0.08, 0.95),
      s,
      s,
      '-10 -10 20 20',
      '<path d="M0-10Q1-1 10 0Q1 1 0 10Q-1 1-10 0Q-1-1 0-10Z" style="fill:#fff"/>',
      {
        '--d': `${fx(between(r, 3, 6))}s`,
        '--delay': `${fx(-r() * 6)}s`,
      }
    );
  }
  h += el('neon-shoot', {
    background: 'linear-gradient(90deg, transparent, #ffd9f6)',
    '--d': '17s',
    '--delay': '5s',
  });
  h += sprite(
    'neon-sun',
    sx - R,
    sy - R,
    R * 2,
    R * 2,
    `${fx(-R)} ${fx(-R)} ${fx(R * 2)} ${fx(R * 2)}`,
    stripedSun(R)
  );
  h += '<div class="neon-heavens"></div>'; // (the win's sky goes here)

  // the mountains, and the floor with its road
  const reach = wide ? 0.4 : 0.44;
  const facets = wide ? 11 : 8;
  h += stays(
    strip(
      W,
      H,
      cutMountains(r, -M * 0.05, W * reach, hz, M * (wide ? 0.3 : 0.27), 0, facets) +
        cutMountains(r, W * (1 - reach), W + M * 0.05, hz, M * (wide ? 0.27 : 0.23), 1, facets),
      hz - M * 0.36,
      hz + 2
    )
  );
  h += gridRoad(W, H, hz, gap);
  h += '<div class="neon-onroad"></div>'; // (and what it puts on the road goes here)
  // [x, y, how tall, how it leans]
  const palms = wide
    ? [
        [0.15, 0.9, 0.5, -0.6],
        [0.055, 0.985, 0.72, 0.8],
        [0.95, 0.985, 0.68, -0.8],
      ]
    : [
        [-0.01, 0.79, 0.82, 0.42],
        [1.01, 0.77, 0.72, -0.42],
      ];
  const q = wide ? M : Math.min(M, H * 0.7); // (in a square window they're smaller, for their crowns to be in sight)
  h += stays(
    strip(
      W,
      H,
      palms.map(([x, y, tall, lean]) => duskPalm(r, W * x, H * y, q * tall, lean, x < 0.5 ? 1 : -1)).join(''),
      Math.min(...palms.map(([, y, tall]) => H * y - q * tall * 1.45)),
      Math.max(...palms.map(([, y, tall]) => H * y + q * tall * 0.03))
    )
  );
  // the car
  const c = M * (wide ? 0.27 : 0.3);
  const cy = H * (wide ? 0.94 : 0.945);
  h += sprite('neon-car', sx - c * 0.62, cy - c * 0.48, c * 1.24, c * 0.58, CAR_BOX, wedgeCar(PINK));
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The sun blazes,
 * gates of light fly towards you and past, two cars overtake on either side and
 * vanish at the horizon with a flash, and stars fall.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.neon-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 6);
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
  // The win's pieces come in lots, as some go behind things in the scene. These
  // are the places of the first ones; what's left goes on top of it all.
  const places = ['.neon-heavens', '.neon-onroad'];
  const layers = drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight).map((lot, i) => {
    // (one lot, in a layer of its own at its place)
    const layer = document.createElement('div');
    layer.className = 'neon-win';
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
 * Win: the sun blazes and the road races: gates of light fly towards us and
 * past, two cars overtake on either side and vanish at the horizon with a
 * flash, and stars fall. In two lots: the sky's, behind the mountains, and the
 * road's.
 */
function drawWin(r, W, H) {
  const { M, hz, sun, gap } = layout.neon;
  const [sx, sy, R] = sun;
  let sky = sprite(
    'neon-flare',
    sx - R * 2.7,
    sy - R * 2.7,
    R * 5.4,
    R * 5.4,
    '-50 -50 100 100',
    '<circle r="50" style="fill:url(#neon-halo)"/>',
    { '--dots': 0.2 }
  );
  sky += sprite(
    'neon-shape',
    sx - R,
    sy - R,
    R * 2,
    R * 2,
    `${fx(-R)} ${fx(-R)} ${fx(R * 2)} ${fx(R * 2)}`,
    stripedSun(R)
  );
  for (let i = 0; i < 6; i++)
    sky += el('neon-fall', {
      left: `${fx(W * (((i * 0.618 + 0.05) % 1) * 0.9 - 0.1))}px`,
      top: `${fx(hz * between(r, 0.02, 0.4))}px`,
      width: `${fx(M * between(r, 0.2, 0.34))}px`,
      '--dx': `${fx(M * 0.8)}px`,
      '--dy': `${fx(M * 0.31)}px`,
      '--t': `${fx(0.2 + i * 0.42)}s`,
    });

  let road = '';
  for (let i = 0; i < 5; i++) road += flyingGate(W, H, hz, gap, [AQUA, PINK, GOLD][i % 3], i * 0.5);
  road += overtaking(W, H, hz, gap, -1, AQUA, 0.25) + overtaking(W, H, hz, gap, 1, GOLD, 1.25);
  return [sky, road];
}

// ---------------- one thing at a time ----------------

/** The setting sun, `size` px across, light glowing round it. */
export function sunset(size) {
  const R = size * 0.34;
  return box(
    size,
    size,
    defs(sunPaint(R)) +
      sprite(
        'neon-breathe',
        0,
        0,
        size,
        size,
        '-50 -50 100 100',
        '<circle r="50" style="fill:url(#neon-halo)"/>'
      ) +
      sprite(
        'neon-shape',
        size / 2 - R,
        size / 2 - R,
        R * 2,
        R * 2,
        `${fx(-R)} ${fx(-R)} ${fx(R * 2)} ${fx(R * 2)}`,
        stripedSun(R)
      )
  );
}

/** The sports car from behind, `size` px across, swaying a little as it goes. paint: the colour of its edges. */
export function car(size, paint = PINK) {
  const c = size / 1.3;
  return box(
    size,
    size,
    sprite('neon-car', size * 0.023, size * 0.31, c * 1.24, c * 0.58, CAR_BOX, wedgeCar(paint))
  );
}

/** A palm, `size` px tall, with the evening's light along its edge. lean: how it leans, from -1 (left) to 1 (right); the light comes from that side. */
export const palm = (size, lean = 0.6) =>
  box(
    size,
    size,
    screen(
      duskPalm(
        seeded(lean > 0 ? 5 : 8),
        size * (0.5 - lean * 0.14),
        size * 0.965,
        size * 0.74,
        lean,
        lean > 0 ? 1 : -1
      )
    )
  );

/** A gate of light, `size` px across. */
export const gate = (size, colour = AQUA) =>
  box(
    size,
    size,
    `<svg viewBox="-50 -94 100 100" style="width:100%;height:100%">${lightGate(40, 80, colour)}</svg>`
  );

/** Mountains cut out of light, in front of the evening sky, filling a box of `w` x `h` px. */
export function mountains(w, h) {
  const r = seeded(4);
  const tall = h > w;
  const foot = h * (tall ? 0.68 : 0.86);
  const M = Math.min(w * (tall ? 1.7 : 1), h * 1.6);
  return box(
    w,
    h,
    el('neon-glow', {
      background: `linear-gradient(#1c0440, #7a1580 ${tall ? 68 : 86}%, #14002e ${tall ? 68 : 86}%)`,
    }) +
      screen(
        cutMountains(r, w * 0.34, w + M * 0.05, foot, M * 0.3, 1, 7) +
          cutMountains(r, -M * 0.05, w * 0.72, foot, M * 0.4, 0, 8) +
          tube(`M0 ${fx(foot)}H${fx(w)}`, PINK, 1.6)
      ),
    'neon-cut'
  );
}

/** The road through the grid, rolling towards you, filling a box of `w` x `h` px. */
export function road(w, h) {
  const hz = h * 0.3;
  return box(
    w,
    h,
    defs(floorPaint(w, h, hz)) +
      el('neon-glow', { background: 'linear-gradient(#1c0440, #7a1580 30%, #14002e 30%)' }) +
      gridRoad(w, h, hz, Math.min(w, h) * 0.2),
    'neon-cut'
  );
}

/** Gates of light flying at you, one after another, filling a box of `w` x `h` px. paused: the moment it begins at, for a picture that doesn't move. */
export function gates(w, h, paused = false) {
  const hz = h * 0.52;
  let out = '';
  for (let i = 0; i < 6; i++)
    out += flyingGate(w, h, hz, Math.min(w * 0.22, h * 0.34), [AQUA, PINK, GOLD][i % 3], -i * 0.6);
  return box(
    w,
    h,
    defs(floorPaint(w, h, hz)) +
      el('neon-glow', { background: 'linear-gradient(#0c0022, #3d0a63 52%, #14002e 52%)' }) +
      gridRoad(w, h, hz, Math.min(w, h) * 0.2) +
      `<div class="neon-stream">${out}</div>`,
    paused ? 'neon-cut neon-still' : 'neon-cut'
  );
}

/** A plant with spiky leaves, `size` px across. */
export const spikyPlant = (size) =>
  box(size, size, screen(spikyLeaves(seeded(3), size / 2, size * 0.8, size * 0.62, size * 0.008)));

/** Stars falling through the night, filling a box of `w` x `h` px. */
export function fallingStars(w, h) {
  const r = seeded(9);
  const m = Math.min(w, h);
  let stars = '';
  for (let i = 0; i < 30 + (w * h) / 1800; i++) stars += ring(r() * w, r() * h, between(r, 0.4, 1.3));
  let out = '';
  for (let i = 0; i < 6; i++)
    out += el('neon-fall', {
      left: `${fx(w * (((i * 0.618 + 0.05) % 1) - 0.25))}px`,
      top: `${fx(h * between(r, -0.05, 0.6))}px`,
      width: `${fx(m * between(r, 0.3, 0.55))}px`,
      '--dx': `${fx(m * 1.1)}px`,
      '--dy': `${fx(m * 0.42)}px`,
      '--t': `${fx(-i * 0.55)}s`,
    });
  return box(
    w,
    h,
    el('neon-glow', { background: 'linear-gradient(#0c0022, #2a0650)' }) +
      screen(`<path d="${stars}" style="fill:#fff;fill-opacity:.6"/>`) +
      `<div class="neon-stream">${out}</div>`,
    'neon-cut'
  );
}

/** The car's own win: it races off to where the road ends, vanishes, and comes round again. */
function raceOff(scene) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  scene.querySelector('.neon-car > svg')?.animate(
    [
      { transform: 'none', easing: 'cubic-bezier(.5,0,.9,.6)' },
      { transform: 'translateY(6%) scale(1.05)', offset: 0.12, easing: 'cubic-bezier(.3,.6,.4,1)' },
      { transform: 'translateY(-60%) scale(.02)', opacity: 1, offset: 0.5 },
      { transform: 'translateY(-60%) scale(0)', opacity: 0, offset: 0.52 },
      { transform: 'translateY(130%) scale(1.8)', opacity: 0, offset: 0.62 },
      {
        transform: 'translateY(130%) scale(1.8)',
        opacity: 1,
        offset: 0.64,
        easing: 'cubic-bezier(.2,.7,.3,1)',
      },
      { transform: 'none', opacity: 1 },
    ],
    2800
  );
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

/** A neon tube that follows the line `d`: the light in it, nearly white, and its glow in `colour`. w: how thick it is; o: how bright (0 to 1). */
const tube = (d, colour, w, o = 1) =>
  [
    [colour, 0.09, w * 8],
    [colour, 0.2, w * 4.2],
    [colour, 0.55, w * 2],
    [mix(colour, '#ffffff', 0.62), 1, w],
  ]
    .map(
      ([c, a, k]) =>
        `<path d="${d}" style="fill:none;stroke:${c};stroke-opacity:${fx(a * o)};stroke-width:${fx(k)};stroke-linecap:round;stroke-linejoin:round"/>`
    )
    .join('');

const PINK = '#ff2bd6';

const AQUA = '#21e6ff';

const VIOLET = '#9a4dff';

const GOLD = '#ffd34a';

const ROAD = 1.2;

/** Where things are in Neon, for this window: the horizon's height, the sun [x, y, radius], and how far apart the grid's lines are at the bottom of the screen. */
function sunsetPlan(W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const hz = H * (wide ? 0.66 : 0.57);
  const R = M * (wide ? 0.27 : 0.25);
  return { W, H, M, wide, hz, sun: [W / 2, hz - R * 0.62, R], gap: M * 0.17 };
}

/**
 * The setting sun about (0, 0), R its radius: whole at the top, and cut into
 * bands that get thinner further down. (Its page needs sunPaint.)
 */
function stripedSun(R) {
  let d = '';
  /** Half the sun's width at the height y. */
  const half = (y) => Math.sqrt(Math.max(0, R * R - y * y));
  /** The part of the sun between two heights. */
  const slice = (y0, y1) =>
    `M${fx(-half(y0))} ${fx(y0)}H${fx(half(y0))}A${fx(R)} ${fx(R)} 0 0 1 ${fx(half(y1))} ${fx(y1)}H${fx(-half(y1))}A${fx(R)} ${fx(R)} 0 0 1 ${fx(-half(y0))} ${fx(y0)}Z`;
  d += `M${fx(-half(R * 0.02))} ${fx(R * 0.02)}A${fx(R)} ${fx(R)} 0 1 1 ${fx(half(R * 0.02))} ${fx(R * 0.02)}Z`;
  let y = R * 0.08;
  for (let i = 0; y < R * 0.96; i++) {
    const tall = R * (0.15 - i * 0.017);
    d += slice(y, Math.min(R * 0.995, y + tall));
    y += tall + R * (0.055 + i * 0.012);
  }
  return `<path d="${d}" style="fill:url(#neon-dusk)"/>`;
}

/**
 * Mountains of cut facets along the horizon, from x0 to x1, their foot at `y`:
 * `high` px at the end `tall` (0: x0, 1: x1), getting lower towards the other.
 * Their edges are lines of light.
 */
function cutMountains(r, x0, x1, y, high, tall, n) {
  const rows = 3;
  // the corners of the facets: the ridge on top, and the rest of the slope under it
  const grid = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const near = tall ? t : 1 - t;
    const top =
      (i === (tall ? 0 : n) ? 0 : high) *
      (0.14 + 0.86 * near ** 1.5) *
      between(r, 0.55, 1.1) *
      (i % 2 ? 1 : 0.68);
    const x = x0 + (x1 - x0) * t;
    return Array.from({ length: rows + 1 }, (__, j) => {
      const down = j / rows;
      const wide = (x1 - x0) / n;
      return [
        x + (j && j < rows && top ? between(r, -0.3, 0.3) * wide : 0),
        y - top * (1 - down) ** 1.25 + (j && j < rows ? between(r, -0.06, 0.06) * top : 0),
      ];
    });
  });
  let [lit, dim, dark, edges, ridge] = ['', '', '', '', ''];
  const side = tall ? 1 : -1; // (which way the sun is from here: the slopes that face it are lit)
  for (let i = 0; i < n; i++)
    for (let j = 0; j < rows; j++) {
      const [a, b, c, d] = [grid[i][j], grid[i + 1][j], grid[i + 1][j + 1], grid[i][j + 1]];
      const cut =
        (i + j) % 2
          ? [
              [a, b, c],
              [a, c, d],
            ]
          : [
              [a, b, d],
              [b, c, d],
            ];
      for (const face of cut) {
        const shape = `M${face.map((p) => p.map(fx).join(' ')).join('L')}Z`;
        const slope = (b[1] - a[1]) * side; // (above 0: it goes down away from the sun)
        if (slope < -high * 0.05) lit += shape;
        else if (slope < high * 0.05) dim += shape;
        else dark += shape;
        edges += shape;
      }
    }
  grid.forEach(([p], i) => (ridge += `${i ? 'L' : 'M'}${p.map(fx).join(' ')}`));
  return (
    `<path d="${dark}" style="fill:#1a0538"/><path d="${dim}" style="fill:#2b0a52"/><path d="${lit}" style="fill:#4a1172"/>` +
    `<path d="${edges}" style="fill:none;stroke:${VIOLET};stroke-opacity:.5;stroke-width:.8;stroke-linejoin:round"/>${tube(ridge, PINK, 1.1, 0.8)}`
  );
}

/** A tuft of spiky leaves growing at (x, y), s px high; rim: how far its lit edge shows, in px (below 0: on the left). */
function spikyLeaves(r, x, y, s, rim) {
  let d = '';
  for (let i = 0; i < 11; i++) {
    const a = -82 + i * 16.4 + between(r, -5, 5);
    const long = s * between(r, 0.72, 1.05) * (1 - Math.abs(a) / 300);
    const [ex, ey] = go(x + (a / 82) * s * 0.3, y, a, long);
    const [mx, my] = go(x + (a / 82) * s * 0.16, y, a * 0.72, long * 0.5);
    const w = s * 0.055;
    d += `M${fx(x + (a / 82) * s * 0.1 - w)} ${fx(y + s * 0.06)}Q${fx(mx - w)} ${fx(my)} ${fx(ex)} ${fx(ey)}Q${fx(mx + w)} ${fx(my)} ${fx(x + (a / 82) * s * 0.1 + w)} ${fx(y + s * 0.06)}Z`;
  }
  const lit = `transform="translate(${fx(rim)} ${fx(-Math.abs(rim) * 0.8)})"`;
  return `<path ${lit} d="${d}" style="fill:${PINK};fill-opacity:.8"/><path d="${d}" style="fill:#1a0538"/>`;
}

/**
 * A palm against the evening sky, its foot at (x, y), `tall` px high and
 * leaning by `lean` (-1 to 1): a dark shape with the sun's light along its
 * edge. from: which side the sun is on (-1 left, 1 right).
 */
function duskPalm(r, x, y, tall, lean, from) {
  const [tx, ty] = [x + lean * tall * 0.26, y - tall];
  const w = tall * 0.034;
  const bend = x + lean * tall * 0.02;
  /** The trunk, moved over by `off` px. */
  const trunk = (off) =>
    `M${fx(x - w + off)} ${fx(y)}Q${fx(bend - w * 0.7 + off)} ${fx(y - tall * 0.55)} ${fx(tx - w * 0.42 + off)} ${fx(ty)}H${fx(tx + w * 0.42 + off)}Q${fx(bend + w * 0.7 + off)} ${fx(y - tall * 0.55)} ${fx(x + w + off)} ${fx(y)}Z`;
  let notches = '';
  for (let t = 0.06; t < 0.95; t += 0.055) {
    const at = [
      (1 - t) ** 2 * x + 2 * t * (1 - t) * bend + t * t * tx,
      y - tall * (1.1 * t * (1 - t) + t * t),
    ];
    const half = w * (1 - t * 0.55);
    notches += `M${fx(at[0] - half)} ${fx(at[1])}q${fx(half)} ${fx(half * 0.7)} ${fx(half * 2)} 0`;
  }
  const R = tall * 0.4;
  const seeds = r();
  /**
   * The crown, the same one each time it's asked for, its near fronds in the colour `front` and its
   * far ones in `back`.
   */
  const crown = (front, back) => {
    let n = 0;
    return palmCrown(() => (seeds + n++ * 0.618034) % 1, R, lean, front, back);
  };
  const rim = Math.max(1, tall * 0.0045) * from;
  return (
    `<path d="${trunk(rim)}" style="fill:${PINK};fill-opacity:.75"/><path d="${trunk(0)}" style="fill:#12002c"/><path d="${notches}" style="fill:none;stroke:${VIOLET};stroke-opacity:.38;stroke-width:${fx(w * 0.16)}"/>` +
    `<g transform="translate(${fx(tx + rim)} ${fx(ty - Math.abs(rim) * 0.6)})">${crown(PINK, VIOLET)}</g><g transform="translate(${fx(tx)} ${fx(ty)})">${crown('#12002c', '#210545')}</g>` +
    spikyLeaves(r, x, y + tall * 0.012, tall * 0.13, rim)
  );
}

/** A low sports car from behind, driving away: about (0, 0) on the road, 100 across and 46 high. paint: the colour of its edges. */
const wedgeCar = (paint) =>
  `<ellipse cy="1" rx="58" ry="7" style="fill:#ff2b6a;fill-opacity:.24"/><ellipse cy="1" rx="44" ry="4" style="fill:#ff2b6a;fill-opacity:.32"/>` +
  '<path d="M-45-11H-30V1Q-30 3-32 3H-43Q-45 3-45 1ZM45-11H30V1Q30 3 32 3H43Q45 3 45 1Z" style="fill:#070014"/>' +
  // its body, the glass with its louvres, and the wing
  '<path d="M-48-7L-46-20Q-45-25-39-26.500L-29-28.500L-20-41Q-18.500-43-15-43H15Q18.500-43 20-41L29-28.500L39-26.500Q45-25 46-20L48-7Q48-3 44-3H-44Q-48-3-48-7Z" style="fill:#1b0838"/>' +
  '<path d="M-25-29L-17.500-39.500Q-16.500-41-14.500-41H14.500Q16.500-41 17.500-39.500L25-29Z" style="fill:#0a0220"/>' +
  `<path d="M-23-30.500H23M-20.800-33.600H20.800M-18.600-36.700H18.600" style="fill:none;stroke:${AQUA};stroke-opacity:.7;stroke-width:1"/>` +
  `<path d="M-42-33Q0-36.500 42-33L41-30.500Q0-34 -41-30.500ZM-33-32V-27.500M33-32V-27.500" style="fill:#1b0838;stroke:${paint};stroke-width:1"/>` +
  // the lights right across, the plate, the exhausts
  '<path d="M-43-21H43V-14.500H-43Z" style="fill:#0a0220"/><path d="M-42-20H-13V-15.500H-42ZM13-20H42V-15.500H13Z" style="fill:#ff2b5e"/><path d="M-42-20H-13V-15.500H-42ZM13-20H42V-15.500H13Z" style="fill:none;stroke:#ff2b5e;stroke-opacity:.35;stroke-width:4"/><path d="M-41-18.500H-14M14-18.500H41" style="fill:none;stroke:#ffd9e4;stroke-width:1.300"/><path d="M-10.500-20.300H10.500V-15.200H-10.500Z" style="fill:#3b1a68"/>' +
  '<path d="M-40-10.500H40" style="fill:none;stroke:#35105e;stroke-width:2.200"/><path d="M-22-6.500a2.300 2.300 0 1 0 4.600 0a2.300 2.300 0 1 0-4.600 0M17.400-6.500a2.300 2.300 0 1 0 4.600 0a2.300 2.300 0 1 0-4.600 0" style="fill:#050010;stroke:#8a6bc0;stroke-width:.8"/>' +
  tube(
    'M-48-7L-46-20Q-45-25-39-26.500L-29-28.500L-20-41Q-18.500-43-15-43H15Q18.500-43 20-41L29-28.500L39-26.500Q45-25 46-20L48-7',
    paint,
    0.9,
    0.85
  );

const CAR_BOX = '-62 -48 124 58';

/** What the sun is painted with, R its radius: from gold down to purple, the light round it, and that of a flash. */
const sunPaint = (R) =>
  `<linearGradient id="neon-dusk" gradientUnits="userSpaceOnUse" x1="0" y1="${fx(-R)}" x2="0" y2="${fx(R)}"><stop offset="0" stop-color="#ffd34a"/><stop offset=".34" stop-color="#ff9a3d"/><stop offset=".62" stop-color="#ff4d8d"/><stop offset="1" stop-color="#d420d8"/></linearGradient>` +
  rad('neon-halo', [
    [0.38, '#ff5a9a', 0.5],
    [0.66, PINK, 0.2],
    [1, PINK, 0],
  ]) +
  rad('neon-spark', [
    [0, '#ffffff'],
    [0.3, '#ffffff', 0.55],
    [1, '#ffffff', 0],
  ]);

/** A still picture right across a place W wide, from the height `top` down to `bottom` (px). */
const pane = (W, top, bottom, inner) =>
  `<svg style="position:absolute;left:0;top:${fx(top)}px;width:${fx(W)}px;height:${fx(bottom - top)}px" viewBox="0 ${fx(top)} ${fx(W)} ${fx(bottom - top)}">${inner}</svg>`;

/** What the floor is painted with: its light near the horizon (at the height hz), and the lines that run away over it. */
const floorPaint = (W, H, hz) =>
  `<linearGradient id="neon-line" gradientUnits="userSpaceOnUse" x1="0" y1="${fx(hz)}" x2="0" y2="${fx(H)}"><stop offset="0" stop-color="${PINK}" stop-opacity="0"/><stop offset=".12" stop-color="${PINK}" stop-opacity=".34"/><stop offset=".5" stop-color="#7a7dff" stop-opacity=".5"/><stop offset="1" stop-color="${AQUA}" stop-opacity=".6"/></linearGradient>` +
  `<radialGradient id="neon-pool" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(${fx(W / 2)} ${fx(hz)}) scale(${fx(W * 0.62)} ${fx((H - hz) * 0.8)})"><stop offset="0" stop-color="${PINK}" stop-opacity=".42"/><stop offset=".5" stop-color="${VIOLET}" stop-opacity=".16"/><stop offset="1" stop-color="${VIOLET}" stop-opacity="0"/></radialGradient>`;

/**
 * The glowing grid from the horizon (at the height hz) down to H, W wide, with
 * a road down the middle of it: the lines across and the marks along the road
 * roll towards us, all at one speed. gap: how far apart the grid's lines are at
 * the bottom. (Its page needs floorPaint.)
 */
function gridRoad(W, H, hz, gap) {
  const sx = W / 2;
  const at = `left:0;right:0;top:${fx(hz)}px;height:${fx(H - hz)}px`;
  let lines = '';
  for (let k = 1; k < ((W / gap) * 5) / 2; k++)
    for (const side of [-1, 1]) lines += `M${fx(sx)} ${fx(hz)}L${fx(sx + side * (ROAD + k) * gap)} ${fx(H)}`;
  let rows = '';
  let marks = '';
  const ROWS = 18;
  const STEP = 6; // seconds between rows
  /** Where the thing `i` steps behind the first one rests if motion is reduced: how far off it is, from 8 (the horizon) to 1. */
  const rest = (i) => 8 - (7 * i) / ROWS;
  for (let i = 0; i < ROWS; i++) {
    const vars = { '--d': `${ROWS * STEP}s`, '--delay': `${-i * STEP}s`, '--y': `${fx(100 / rest(i))}cqh` };
    rows += el('neon-row', vars);
    if (i % 3 === 0)
      marks += el(
        'neon-mark',
        { ...vars, width: `${fx(gap * 0.13)}px`, '--k': fx(1 / rest(i)) },
        `<svg viewBox="0 0 10 100" preserveAspectRatio="none" style="width:100%;height:100%"><path d="M1.300 0H8.700L10 100H0Z" style="fill:${GOLD}"/></svg>`
      );
  }
  const edges = [-1, 1].map((k) => `M${fx(sx)} ${fx(hz)}L${fx(sx + k * ROAD * gap)} ${fx(H)}`).join('');
  const floor = `M0 ${fx(hz)}H${fx(W)}V${fx(H)}H0Z`;
  return (
    pane(
      W,
      hz,
      H,
      `<path d="${floor}" style="fill:#14002e"/><path d="${floor}" style="fill:url(#neon-pool)"/><path d="${lines}" style="fill:none;stroke:url(#neon-line);stroke-width:1.300"/>`
    ) +
    `<div class="neon-floor" style="${at}">${rows}</div>` +
    pane(
      W,
      hz - 8,
      H,
      `<path d="M${fx(sx)} ${fx(hz)}L${fx(sx - ROAD * gap)} ${fx(H)}H${fx(sx + ROAD * gap)}Z" style="fill:#0a001c;fill-opacity:.82"/>${tube(edges, PINK, 1.5, 0.75)}${tube(`M0 ${fx(hz)}H${fx(W)}`, PINK, 1.6, 0.9)}`
    ) +
    `<div class="neon-floor" style="${at}">${marks}</div>`
  );
}

/** A gate of light that stands across the road, w px from its middle to its leg and h high: its foot is at (0, 0). */
const lightGate = (w, h, colour) =>
  tube(
    `M${fx(-w)} 0V${fx(-h * 0.62)}L${fx(-w * 0.56)} ${fx(-h)}H${fx(w * 0.56)}L${fx(w)} ${fx(-h * 0.62)}V0`,
    colour,
    Math.max(2, w * 0.018)
  ) +
  `<path d="M${fx(-w * 0.86)} ${fx(-h * 0.04)}V${fx(-h * 0.59)}L${fx(-w * 0.48)} ${fx(-h * 0.92)}H${fx(w * 0.48)}L${fx(w * 0.86)} ${fx(-h * 0.59)}V${fx(-h * 0.04)}" style="fill:none;stroke:${colour};stroke-opacity:.6;stroke-width:${fx(Math.max(1, w * 0.006))}"/>`;

// In the win, everything on the road is drawn where it is when it's one step
// away from us, its foot at the bottom of the screen, and grows from (or
// shrinks to) the point where the road ends.
/** Where that point is (W / 2, hz) for something whose top left is at (x, y). */
const roadsEnd = (W, hz, x, y) => ({ 'transform-origin': `${fx(W / 2 - x)}px ${fx(hz - y)}px` });

/** A gate flying towards us along the road, and past, t seconds from now. (W, H, hz, gap: as for gridRoad.) */
function flyingGate(W, H, hz, gap, colour, t) {
  // (drawn half as big, and grown the rest of the way, so the phone has less to keep)
  const [w, h] = [gap * 1.65, (H - hz * 0.14) * 0.5];
  const pad = w * 0.08;
  const [x, y] = [W / 2 - w - pad, hz + (H - hz) * 0.5 - h - pad];
  return sprite(
    'neon-gate',
    x,
    y,
    (w + pad) * 2,
    h + pad,
    `${fx(-w - pad)} ${fx(-h - pad)} ${fx((w + pad) * 2)} ${fx(h + pad)}`,
    lightGate(w, h, colour),
    { ...roadsEnd(W, hz, x, y), '--t': `${fx(t)}s`, '--dots': 2 }
  );
}

/**
 * A car overtaking us t seconds from now, on the left (side -1) or the right
 * (1): it goes off along the grid leaving light behind its wheels, and vanishes
 * at the horizon with a flash. hz: the horizon's height; gap: between the
 * grid's lines (see sunsetPlan); paint: the colour of its edges.
 */
function overtaking(W, H, hz, gap, side, paint, t) {
  const sx = W / 2;
  const x = sx + side * gap * 2.2;
  const c = gap * 2; // (its size)
  const [left, right] = [x - c * 0.36, x + c * 0.36];
  const [x0, x1] = [Math.min(sx, left - 14), Math.max(sx, right + 14)];
  /** The light behind both wheels, from the horizon to the bottom, k px to each side. */
  const trails = (k) =>
    [left, right].map((at) => `M${fx(sx)} ${fx(hz)}L${fx(at - k)} ${fx(H)}H${fx(at + k)}Z`).join('');
  const [cx, cy] = [x - c * 0.62, H - c * 0.48];
  const q = gap * 1.4;
  return (
    sprite(
      'neon-streak',
      x0,
      hz,
      x1 - x0,
      H - hz,
      `${fx(x0)} ${fx(hz)} ${fx(x1 - x0)} ${fx(H - hz)}`,
      `<path d="${trails(13)}" style="fill:${paint};fill-opacity:.25"/><path d="${trails(4)}" style="fill:${paint}"/>`,
      { '--t': `${fx(t)}s` }
    ) +
    sprite('neon-gone', cx, cy, c * 1.24, c * 0.58, CAR_BOX, wedgeCar(paint), {
      ...roadsEnd(W, hz, cx, cy),
      '--t': `${fx(t)}s`,
    }) +
    sprite(
      'neon-flash',
      sx - q,
      hz - q,
      q * 2,
      q * 2,
      '-50 -50 100 100',
      `<path d="M0-50Q1.500-1.500 50 0Q1.500 1.500 0 50Q-1.500 1.500-50 0Q-1.500-1.500 0-50Z" style="fill:#fff"/><circle r="22" style="fill:url(#neon-spark)"/>`,
      { '--t': `${fx(t + 1.125)}s` }
    )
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
 * A <div> of a scene, as HTML (neon.css places it absolutely). `cls`: its classes;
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
const screen = (inner, cls = 'neon-full') => `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;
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
    (_, tag, cls) => `<${tag} class="${cls ? `${cls} ` : ''}neon-stays"`
  );
/** A point `d` away from (x, y) in direction `a` (degrees, 0 is up, clockwise). */
const go = (x, y, a, d) => [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="neon ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#1c0440, #4a0d70)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide; still: what draws it in its tile, where it doesn't move. */
export const items = [
  { id: 'sunset', name: { en: 'Sunset', es: 'Atardecer' }, draw: (s) => sunset(s) },
  { id: 'pink-car', name: { en: 'Pink car', es: 'Coche rosa' }, draw: (s) => car(s), win: raceOff },
  {
    id: 'road',
    name: { en: 'Road through the grid', es: 'Carretera en la cuadrícula' },
    fills: true,
    wide: true,
    draw: (w, h) => road(w, h),
  },
  { id: 'palm', name: { en: 'Palm', es: 'Palmera' }, draw: (s) => palm(s) },
  { id: 'blue-car', name: { en: 'Blue car', es: 'Coche azul' }, draw: (s) => car(s, AQUA), win: raceOff },
  {
    id: 'gates',
    name: { en: 'Gates of light', es: 'Portales de luz' },
    fills: true,
    wide: true,
    draw: (w, h) => gates(w, h),
    still: (w, h) => gates(w, h, true),
  },
  { id: 'gold-car', name: { en: 'Gold car', es: 'Coche dorado' }, draw: (s) => car(s, GOLD), win: raceOff },
  {
    id: 'left-palm',
    name: { en: 'Palm leaning left', es: 'Palmera inclinada a la izquierda' },
    draw: (s) => palm(s, -0.7),
  },
  {
    id: 'mountains',
    name: { en: 'Mountains', es: 'Montañas' },
    fills: true,
    wide: true,
    draw: (w, h) => mountains(w, h),
  },
  { id: 'gate', name: { en: 'Gate', es: 'Portal' }, draw: (s) => gate(s) },
  {
    id: 'spiky-plant',
    name: { en: 'Spiky plant', es: 'Planta de hojas puntiagudas' },
    draw: (s) => spikyPlant(s),
  },
  {
    id: 'falling-stars',
    name: { en: 'Falling stars', es: 'Estrellas fugaces' },
    fills: true,
    wide: true,
    draw: (w, h) => fallingStars(w, h),
  },
];
