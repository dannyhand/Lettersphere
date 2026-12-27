/*! Sunflower, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A field of sunflowers running back to a farm on the horizon at sunrise, its
// rows moving in the wind, a scarecrow among them, and great ones nodding close
// by, with bees about them and a goldfinch at the seeds. It's all SVG, moved by
// CSS.
//
// To use it in a project of your own, copy this file and sunflower.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="sunflower.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, sunflower } from './sunflower.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = sunflower(240); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, sunflower, sunflowerPlant, field, barn,
// windPump, scarecrow, goldfinch, bee, sun, cloud, leaf, farm, petals.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(29), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="sunflower sunflower-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Sunflower: a field of sunflowers running back to a farm on the horizon at
 * sunrise, the rows moving in the wind, a scarecrow among them, and great ones
 * nodding close by, with bees about them and a goldfinch at the seeds.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const hy = H * (wide ? 0.58 : 0.565); // the horizon
  const up = (y) => fx((hy / H) * 100 * y); // a height in the sky as a % of the window: 1 is the horizon
  let h =
    SUNNY +
    el('sunflower-glow', {
      background: `radial-gradient(circle at 66% ${up(0.8)}%, rgba(255, 236, 170, 0.95), rgba(255, 210, 120, 0.45) 26%, transparent 54%), linear-gradient(#b4dcf3, #dff0ec ${up(0.42)}%, #fff0c6 ${up(0.8)}%, #ffd592 ${up(1)}%)`,
    });
  // the sun, its light swelling round it
  const [sx, sy, sr] = [W * 0.66, hy * 0.87, M * 0.08];
  h += sprite(
    'sunflower-sunlight',
    sx - sr * 2.4,
    sy - sr * 2.4,
    sr * 4.8,
    sr * 4.8,
    '-24 -24 48 48',
    SUNLIGHT
  );
  h += sprite('', sx - sr, sy - sr, sr * 2, sr * 2, '-10 -10 20 20', SUN);
  // clouds going by: [x, y (of the sky), length]
  for (const [x, y, w] of [
    [0.2, 0.22, 0.42],
    [0.88, 0.36, 0.36],
    [0.32, 0.6, 0.28],
    [0.66, 0.12, 0.3],
  ]) {
    const cw = M * w;
    h += el(
      'sunflower-shape sunflower-float',
      {
        left: `${fx(W * x - cw / 2)}px`,
        top: `${fx(hy * y - cw * 0.3)}px`,
        width: `${fx(cw)}px`,
        height: `${fx(cw * 0.4)}px`,
        '--dx': `${fx(M * between(r, 0.1, 0.18))}px`,
        '--dy': '0px',
        ...timing(r, 22, 32),
      },
      sunriseCloud(r)
    );
  }
  // geese in a V, a long way off
  const flock = M * 0.16;
  let geese = '';
  for (let i = -3; i <= 3; i++)
    geese += put(
      '<path d="M-9-3Q-4-6 0 0Q4-6 9-3Q4-2.500 0 2.500Q-4-2.500-9-3Z"/>',
      50 - Math.abs(i) * 14,
      24 + i * 6.5,
      0.62
    );
  h += sprite(
    'sunflower-vee',
    -flock * 1.2,
    hy * (wide ? 0.42 : 0.44),
    flock,
    flock * 0.5,
    '0 0 100 50',
    `<g style="fill:#8a6a5a">${geese}</g>`,
    { '--far': `${fx(W + flock * 2.4)}px`, '--dy': `${fx(-hy * 0.16)}px`, '--d': '56s', '--delay': '-21s' }
  );

  // hills with fields and trees, and the farm
  /** Round trees along a ridge from x0 to x1 at height y, about `size` px each. */
  const trees = (x0, x1, y, size, dark, light) => {
    let [a, b] = ['', ''];
    for (let x = x0; x < x1; x += size * between(r, 0.8, 1.9)) {
      const q = size * between(r, 0.4, 0.75);
      a += ring(x, y - q * 0.5, q);
      b += ring(x - q * 0.2, y - q * 0.75, q * 0.62);
    }
    return `<path d="${a}" style="fill:${dark}"/><path d="${b}" style="fill:${light}"/>`;
  };
  const farm = [W * (wide ? 0.35 : 0.27), hy - M * 0.012, (M * (wide ? 0.4 : 0.44)) / 132];
  let back =
    land(
      [
        [0, hy - M * 0.055],
        [W * 0.2, hy - M * 0.1],
        [W * 0.5, hy - M * 0.05],
        [W * 0.8, hy - M * 0.09],
        [W, hy - M * 0.05],
      ],
      W,
      H,
      '#d5d59c'
    ) +
    trees(W * 0.06, W * 0.3, hy - M * 0.078, M * 0.016, '#bcc17c', '#ccd08e') +
    trees(W * 0.7, W * 0.92, hy - M * 0.072, M * 0.016, '#bcc17c', '#ccd08e') +
    land(
      [
        [0, hy - M * 0.03],
        [W * 0.35, hy - M * 0.055],
        [W * 0.7, hy - M * 0.03],
        [W, hy - M * 0.05],
      ],
      W,
      H,
      '#c3cb7c'
    ) +
    trees(W * 0.55, W * 1.02, hy - M * 0.026, M * 0.022, '#93a952', '#a9bb66') +
    trees(-M * 0.02, W * 0.09, hy - M * 0.026, M * 0.022, '#93a952', '#a9bb66') +
    land(
      [
        [0, hy - M * 0.012],
        [W * 0.4, hy - M * 0.024],
        [W, hy - M * 0.008],
      ],
      W,
      H,
      '#a9bb5a'
    ) +
    put(FARM, ...farm);
  const pump = [farm[0] + farm[2] * 57, farm[1], farm[2]];
  back += put(PUMP_TOWER, ...pump);
  // the field, its nearest rows moving in the wind
  const crow = [W * (wide ? 0.6 : 0.6), hy + (H - hy) * (wide ? 0.3 : 0.26), M * (wide ? 0.25 : 0.24)];
  const field = sunField(r, W, H, hy, M, [
    crow[1],
    put(SCARECROW, crow[0], crow[1] + crow[2] * 0.1, crow[2] / 104),
  ]);
  h += strip(W, H, back + field.still, hy - M * 0.19);
  h += sprite(
    'sunflower-fan',
    pump[0] - 10.6 * farm[2],
    pump[1] - 53.1 * farm[2],
    21.2 * farm[2],
    21.2 * farm[2],
    '-10.6 -10.6 21.2 21.2',
    PUMP_WHEEL
  );
  // (the moving rows are a little wider than the window, so no edge shows)
  field.moving.forEach(([y, s, art], i) => {
    const top = y - s * 1.1;
    const tall = s * 2.4;
    h += sprite(
      'sunflower-row',
      -s,
      top,
      W + s * 2,
      tall,
      `${fx(-s)} ${fx(top)} ${fx(W + s * 2)} ${fx(tall)}`,
      art,
      { '--by': `${fx(s * 0.12)}px`, '--delay': `${fx(-i * 0.7)}s` }
    );
  });
  h += strip(W, H, field.leaves, field.from);
  // the near ones, turned our way: [x, y, size, lean]
  const near = wide
    ? [
        [0.06, 0.62, 0.24, 8],
        [0.95, 0.66, 0.26, -8],
        [0.2, 0.9, 0.2, 4],
        [0.82, 0.93, 0.19, -4],
      ]
    : [
        [0.05, 0.74, 0.27, 10],
        [0.99, 0.685, 0.24, -8],
        [0.88, 0.935, 0.25, -6],
        [0.2, 0.965, 0.22, 4],
      ];
  layout.sunflower = { hy, sun: [sx, sy, sr], heads: near.map(([x, y, k]) => [W * x, H * y, M * k]) };
  near.forEach(([x, y, k, a], i) => {
    const R = M * k;
    // (the stalk and leaves only as far as the window goes)
    const below = Math.min(R * 2.4, Math.max(R * 1.1, H - H * y + 6));
    // it nods about a point down its stalk
    const [wide2, tall] = [R * 2.2, R * 1.1 + below];
    let more = '';
    if (i === 0) {
      // the goldfinch, holding on by its seeds
      const f = M * (wide ? 0.13 : 0.145);
      more = sprite(
        'sunflower-peck',
        R * 1.47 - (f * 28) / 58,
        R * 0.62 - (f * 38) / 58,
        f,
        (f * 42) / 58,
        FINCH_BOX,
        FINCH,
        { 'transform-origin': '48% 90%' }
      );
    }
    h += el(
      'sunflower-sway',
      {
        left: `${fx(W * x - R * 1.1)}px`,
        top: `${fx(H * y - R * 1.1)}px`,
        width: `${fx(wide2)}px`,
        height: `${fx(tall)}px`,
        'transform-origin': `${fx(R * 1.1)}px ${fx(R * 3)}px`,
        '--turn': '2.6deg',
        '--d': `${fx(between(r, 3.4, 5))}s`,
        '--delay': `${fx(-r() * 6)}s`,
      },
      `<svg viewBox="${fx(-R * 1.1)} ${fx(-R * 1.1)} ${fx(wide2)} ${fx(tall)}" style="width:100%;height:100%"><g transform="rotate(${a})">${sunPlant(r, R)}</g></svg>${more}`
    );
  });
  // bees going from flower to flower
  h += beeAt(r, W * (wide ? 0.17 : 0.3), H * (wide ? 0.5 : 0.66), M * 0.062, [M * 0.16, -M * 0.1]);
  h += beeAt(r, W * (wide ? 0.83 : 0.72), H * (wide ? 0.62 : 0.83), M * 0.07, [-M * 0.18, M * 0.08]);
  // petals on the wind
  for (let i = 0; i < 5; i++)
    h += drifter(
      r,
      {
        x: between(r, 4, 94),
        size: between(r, 2.6, 3.8),
        fall: [12, 20],
        sway: [3, 5],
        swayX: between(r, 3, 7),
        turn: [between(r, -60, 0), between(r, 40, 120)],
        inner: 'sunflower-tumble',
      },
      `<svg viewBox="-10 -10 20 20"><path d="${PETAL}" style="fill:${pick(r, ['#ffc21f', '#f0a012'])}"/></svg>`
    );
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The sun flares,
 * every big flower throws its petals out in a ring, goldfinches fly up out of
 * the field, and more petals stream by on the wind.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.sunflower-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 2.5);
  const layer = document.createElement('div');
  layer.className = 'sunflower-win';
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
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

/** Win: the sun flares, every big flower throws its petals out in a ring, a charm of goldfinches flies up out of the field, and more petals stream by on the wind. */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  const { hy, sun, heads } = layout.sunflower;
  const S = sun[2] * 13;
  let h = el('sunflower-flare', {
    left: `${fx(sun[0] - S / 2)}px`,
    top: `${fx(sun[1] - S / 2)}px`,
    width: `${fx(S)}px`,
    height: `${fx(S)}px`,
  });
  heads.forEach(([x, y, R], i) => {
    // two rings of petals from each flower, as one turning picture apiece
    for (let k = 0; k < 2; k++) {
      const Q = R * (1.75 + k * 0.35);
      let petals = '';
      const n = 14;
      for (let j = 0; j < n; j++) {
        const [px, py] = go(0, 0, (j * 360) / n + between(r, -7, 7), Q * between(r, 0.72, 0.9));
        petals += `<path d="${PETAL}" transform="translate(${fx(px)} ${fx(py)}) rotate(${fx((j * 360) / n + between(r, -40, 40))}) scale(${fx((R * between(r, 0.3, 0.44)) / 20)})" style="fill:${pick(r, ['#ffd84d', '#ff9a1f', '#ffe98f', '#f2711c'])}"/>`;
      }
      h += sprite(
        'sunflower-bloom',
        x - Q,
        y - Q,
        Q * 2,
        Q * 2,
        `${fx(-Q)} ${fx(-Q)} ${fx(Q * 2)} ${fx(Q * 2)}`,
        petals,
        {
          '--spin': deg(k ? -80 : 80),
          '--t': `${fx(0.1 + i * 0.22 + k * 0.85)}s`,
        }
      );
    }
  });
  // the finches, up and away to both sides
  for (let i = 0; i < 7; i++) {
    const s = M * between(r, 0.11, 0.17);
    const way = i % 3 === 2 ? -1 : 1;
    h += el(
      'sunflower-flee',
      {
        left: `${fx(W * (0.14 + ((i * 0.618) % 1) * 0.66) - s / 2)}px`,
        top: `${fx(hy + (H - hy) * between(r, 0.18, 0.62))}px`,
        width: `${fx(s)}px`,
        height: `${fx((s * 40) / 64)}px`,
        '--dx': `${fx(way * W * between(r, 0.3, 0.7))}px`,
        '--up': `${fx(-H * between(r, 0.5, 0.8))}px`,
        '--way': way,
        '--tilt': deg(-between(r, 18, 34)),
        '--d': `${fx(between(r, 2.2, 2.9))}s`,
        '--t': `${fx(0.35 + ((i * 3) % 7) * 0.13)}s`,
      },
      `<svg viewBox="-32 -22 64 40">${FINCH_FLYING}</svg><div class="sunflower-wings" style="--d:${fx(between(r, 0.16, 0.22))}s"><svg viewBox="-32 -22 64 40">${FINCH_WING}</svg></div>`
    );
  }
  // petals on the wind, a few to a piece
  for (let i = 0; i < 8; i++) {
    const w = M * 0.31;
    let lot = '';
    for (let k = 0; k < 4; k++) {
      const s = M * between(r, 0.05, 0.08);
      lot += `<path d="${PETAL}" transform="translate(${fx(w * (0.14 + ((k * 0.618 + r() * 0.1) % 1) * 0.72))} ${fx(w * between(r, 0.14, 0.86))}) rotate(${fx(r() * 360)}) scale(${fx(s / 20)})" style="fill:${pick(r, ['#ffc21f', '#ff9a1f', '#f2711c'])}"/>`;
    }
    h += sprite(
      'sunflower-gust',
      -w,
      H * (0.04 + ((i * 0.618) % 1) * 0.8),
      w,
      w,
      `0 0 ${fx(w)} ${fx(w)}`,
      lot,
      {
        '--dx': `${fx(W + w)}px`,
        '--dy': `${fx(-H * between(r, 0.05, 0.25))}px`,
        '--spin': deg(between(r, 120, 260)),
        '--d': `${fx(between(r, 1.4, 2))}s`,
        '--t': `${fx(0.1 + i * 0.21)}s`,
      }
    );
  }
  return h;
}

// ---------------- one thing at a time ----------------

/** A sunflower's face, `size` px across, nodding. Another `seed` sets its petals another way. */
export const sunflower = (size, seed = 29) =>
  box(size, size, SUNNY + nodding(size, size / 2, size / 2, sunHead(seeded(seed), size * 0.485)));

/** A sunflower on its stalk with two leaves, in a square of `size` px, nodding. */
export const sunflowerPlant = (size, seed = 7) =>
  box(size, size, SUNNY + nodding(size, size * 0.5, size * 0.3, sunPlant(seeded(seed), size * 0.285)));

/** The field of sunflowers, filling a box of `w` x `h` px below a strip of sky, its nearest rows moving in the wind. */
export function field(w, h, seed = 29) {
  const hy = Math.max(h * 0.2, h - w * 1.3); // the horizon
  // (it runs on below the box, so that its nearest rows are at the bottom)
  const rows = sunField(seeded(seed), w, hy + (h - hy) * 1.5, hy, Math.min(w, h * 1.15));
  let out = strip(w, h, rows.still, hy - h * 0.1);
  rows.moving.forEach(([y, s, drawing], i) => {
    const [top, wide, tall] = [y - s * 1.1, w + s * 2, s * 2.4];
    out += sprite('sunflower-row', -s, top, wide, tall, [-s, top, wide, tall].map(fx).join(' '), drawing, {
      '--by': `${fx(s * 0.12)}px`,
      '--delay': `${fx(-i * 0.7)}s`,
    });
  });
  if (rows.from < h - 1) out += strip(w, h, rows.leaves, rows.from);
  return box(w, h, out, 'sunflower-cut');
}

/** The barn and its silo, in a square of `size` px. */
export const barn = (size) =>
  box(
    size,
    size,
    `<svg viewBox="-29 -52 68 68"><ellipse cx="5" cy=".500" rx="33" ry="2.500" style="fill:#a9bb5a"/><clipPath id="sunflower-justbarn"><path d="M-25-50H35V2H-25Z"/></clipPath><g clip-path="url(#sunflower-justbarn)">${FARM}</g></svg>`
  );

/** A wind pump, `size` px tall, its wheel turning. */
export const windPump = (size) =>
  box(
    size,
    size,
    screen(
      `<ellipse cx="${fx(size / 2)}" cy="${fx(size * 0.955)}" rx="${fx(size * 0.24)}" ry="${fx(size * 0.025)}" style="fill:#a9bb5a"/>${put(PUMP_TOWER, size / 2, size * 0.955, size / 60)}`
    ) +
      sprite(
        'sunflower-fan',
        size * 0.323,
        size * 0.07,
        size * 0.354,
        size * 0.354,
        '-10.6 -10.6 21.2 21.2',
        PUMP_WHEEL
      )
  );

/** A scarecrow with a crow on its arm, `size` px tall. */
export const scarecrow = (size) => box(size, size, `<svg viewBox="-54 -106 108 108">${SCARECROW}</svg>`);

/** A goldfinch, `size` px long, on its perch, pecking and looking round. */
export const goldfinch = (size) =>
  box(
    size,
    size,
    screen(
      `<path d="M0 ${fx(size * 0.8)}Q${fx(size * 0.5)} ${fx(size * 0.76)} ${fx(size)} ${fx(size * 0.83)}" style="fill:none;stroke:#6f9a3c;stroke-width:${fx(size * 0.05)};stroke-linecap:round"/><g transform="translate(${fx(size * 0.86)} ${fx(size * 0.79)}) rotate(48)">${sunLeaf(size * 0.24)}</g>`
    ) +
      sprite('sunflower-peck', size * 0.06, size * 0.145, size * 0.9, size * 0.652, FINCH_BOX, FINCH, {
        'transform-origin': '48% 90%',
      })
  );

/** A bee, `size` px long, hovering. */
export const bee = (size) =>
  box(size, size, beeAt(seeded(5), size * 0.08, size * 0.16, size * 0.84, [size * 0.05, -size * 0.09]));

/** The sun coming up, in a square of `size` px, its light swelling round it. */
export const sun = (size) =>
  box(
    size,
    size,
    SUNNY +
      sprite('sunflower-sunlight', 0, 0, size, size, '-24 -24 48 48', SUNLIGHT) +
      sprite('', size * 0.292, size * 0.292, size * 0.416, size * 0.416, '-10 -10 20 20', SUN)
  );

/** A cloud in a square of `size` px, drifting from side to side. */
export const cloud = (size) =>
  box(
    size,
    size,
    el(
      'sunflower-shape sunflower-float',
      {
        left: `${fx(size * 0.02)}px`,
        top: `${fx(size * 0.3)}px`,
        width: `${fx(size * 0.96)}px`,
        height: `${fx(size * 0.384)}px`,
        '--dx': `${fx(size * 0.04)}px`,
        '--dy': '0px',
        '--d': '7s',
      },
      sunriseCloud(seeded(4))
    )
  );

/** One big leaf, `size` px long, swaying about its stalk. */
export const leaf = (size) => box(size, size, nodding(size, size / 2, size * 0.97, sunLeaf(size * 0.94)));

/** The farm on its hills, across a box of `w` x `h` px. */
export function farm(w, h) {
  const M = Math.min(w, h * 2.2);
  const hy = Math.min(h, h / 2 + M * 0.17);
  const hills = [
    ['#c9cf8a', [0.1, 0.2, 0.08, 0.17, 0.1]],
    ['#b3bd66', [0.05, 0.1, 0.11, 0.06, 0.03]],
  ].map(([colour, heights]) =>
    land(
      heights.map((t, i) => [(w * i) / 4, hy - M * t]),
      w,
      h,
      colour
    )
  );
  return box(
    w,
    h,
    screen(hills.join('') + put(FARM, w * 0.48, hy - M * 0.055, (M * 0.62) / 132)),
    'sunflower-cut'
  );
}

/** Petals on the wind, coming down through a box of `w` x `h` px. */
export function petals(w, h, seed = 3) {
  const r = seeded(seed);
  const n = Math.round(6 + (4 * Math.max(w, h)) / Math.min(w, h));
  let out = '';
  for (let i = 0; i < n; i++)
    out += drifter(
      r,
      {
        x: ((i * 0.618) % 1) * 92, // (spread about)
        size: between(r, 11, 18),
        y0: '-20cqmin',
        y1: 'calc(100cqh + 4cqmin)',
        fall: [7, 12],
        sway: [2.5, 4.5],
        swayX: between(r, 4, 9),
        turn: [between(r, -60, 0), between(r, 60, 160)],
        inner: 'sunflower-tumble',
      },
      `<svg viewBox="-10 -10 20 20"><path d="${PETAL}" style="fill:${['#ffc21f', '#f0a012', '#ff9a1f'][i % 3]}"/></svg>`
    );
  return box(w, h, out, 'sunflower-cut');
}

// ---------------- how they're drawn ----------------

/**
 * Something drifting across the screen: it travels from --y0 to --y1 (falling
 * or rising) while it sways and turns (`inner`: sunflower-xsway, or sunflower-tumble for
 * something that flips over as it goes). One element, two animations (see
 * .sunflower-fall in sunflower.css). --rs is where it rests when motion
 * is reduced.
 */
function drifter(
  r,
  {
    x,
    size,
    y0 = '-12cqh',
    y1 = '112cqh',
    fall,
    sway,
    swayX,
    turn = [0, 0],
    inner = 'sunflower-xsway',
    op = 1,
  },
  svg
) {
  const r0 = turn[0];
  const r1 = turn[1];
  return el(
    `sunflower-fall ${inner}`,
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

/** A number cut to one decimal: enough for small shapes there are hundreds of, and half the text. */
const tenth = (n) => Math.round(n * 10) / 10;

/**
 * A sunflower's face about (0, 0), R from its middle to its petals' tips: two
 * rings of petals, and its seeds, set in spirals as real ones are.
 */
function sunHead(r, R) {
  const Rs = R * 0.5; // the seeds' disc
  let s = '';
  // the rings of petals: [how many, half a step round or not, length, half their width, colours, the crease's colour]
  for (const [n, off, length, w, cols, crease] of [
    [19, 0.5, 0.5, 0.115, ['#e88d08', '#dd7d06', '#f09a12'], null],
    [21, 0, 0.47, 0.115, ['#ffc21f', '#ffb60f', '#ffcf3f'], '#d97f05'],
  ]) {
    for (let k = 0; k < n; k++) {
      const len = R * length * between(r, 0.86, 1);
      const b = R * w;
      s +=
        `<g transform="rotate(${fx(((k + off) * 360) / n + between(r, -4, 4))})"><path d="M0 ${fx(-Rs * 0.8)}C${fx(-b)} ${fx(-Rs - len * 0.25)} ${fx(-b * 0.8)} ${fx(-Rs - len * 0.72)} 0 ${fx(-Rs - len)}C${fx(b * 0.8)} ${fx(-Rs - len * 0.72)} ${fx(b)} ${fx(-Rs - len * 0.25)} 0 ${fx(-Rs * 0.8)}Z" style="fill:${pick(r, cols)}"/>` +
        (crease
          ? `<path d="M0 ${fx(-Rs)}V${fx(-Rs - len * 0.8)}" style="stroke:${crease};stroke-opacity:.5;stroke-width:${fx(R * 0.008)}"/>`
          : '') +
        '</g>';
    }
  }
  s += `<circle r="${fx(Rs * 1.04)}" style="fill:#4a2708"/><circle r="${fx(Rs)}" style="fill:url(#sunflower-seeds)"/>`;
  const SEEDS = 210;
  const kinds = { '#a8a03a': '', '#8a4d14': '', '#e39a0c': '' }; // green in the middle, brown, gold at the rim
  for (let k = 1; k <= SEEDS; k++) {
    const q = Math.sqrt(k / SEEDS);
    const a = k * 2.39996; // the golden angle, in radians
    kinds[q > 0.72 ? '#e39a0c' : q > 0.36 ? '#8a4d14' : '#a8a03a'] += ring(
      Math.cos(a) * Rs * q * 0.97,
      Math.sin(a) * Rs * q * 0.97,
      (Rs / Math.sqrt(SEEDS)) * (0.5 + q * 0.42)
    );
  }
  for (const [c, d] of Object.entries(kinds)) s += `<path d="${d}" style="fill:${c}"/>`;
  return s;
}

/** A big heart-shaped leaf growing up from (0, 0), L long. */
const sunLeaf = (L) =>
  `<path d="M0 0C${fx(-L * 0.5)} ${fx(-L * 0.06)} ${fx(-L * 0.44)} ${fx(-L * 0.6)} 0 ${fx(-L)}Z" style="fill:#6fae3c"/><path d="M0 0C${fx(L * 0.5)} ${fx(-L * 0.06)} ${fx(L * 0.44)} ${fx(-L * 0.6)} 0 ${fx(-L)}Z" style="fill:#4f8f2b"/><path d="M0 0V${fx(-L * 0.94)}M${fx(-L * 0.28)} ${fx(-L * 0.42)}L0 ${fx(-L * 0.12)}L${fx(L * 0.28)} ${fx(-L * 0.42)}M${fx(-L * 0.2)} ${fx(-L * 0.64)}L0 ${fx(-L * 0.4)}L${fx(L * 0.2)} ${fx(-L * 0.64)}" style="fill:none;stroke:#a9d672;stroke-width:${fx(L * 0.018)};stroke-linecap:round"/>`;

const PETAL = 'M0 10C-7 3 -5 -6 0 -10C5 -6 7 3 0 10Z';

/** What the seeds and the sun are painted with. */
const SUNNY = defs(
  rad('sunflower-seeds', [
    [0, '#7d7a22'],
    [0.35, '#6b4413'],
    [0.7, '#4a2708'],
    [1, '#5a3410'],
  ]) +
    rad('sunflower-sunny', [
      [0, '#fffdf0'],
      [0.5, '#fff0b8'],
      [1, '#ffd766'],
    ])
);

// The sun, 20 across, and the light round it, 46 across, both about (0, 0).
const SUN = '<circle r="10" style="fill:url(#sunflower-sunny)"/>';

const SUNLIGHT =
  '<circle r="23" style="fill:#fff4c9;fill-opacity:.32"/><circle r="17.5" style="fill:#fff4c9;fill-opacity:.4"/>';

/** The farm on the horizon, standing on (0, 0), about 132 across and 56 high: a white house, a red barn, a silo, bales of hay and trees. (Its wind pump is apart: its wheel turns.) */
const FARM = (() => {
  /** A round tree with its foot at (x, 0). */
  const tree = (x, s) =>
    `<path d="M${x - s * 0.05} 0V${fx(-s * 0.4)}H${x + s * 0.05}V0Z" style="fill:#8a6a4a"/><path d="${ring(x, -s * 0.66, s * 0.36)}${ring(x - s * 0.24, -s * 0.5, s * 0.25)}${ring(x + s * 0.25, -s * 0.5, s * 0.25)}" style="fill:#7f9b46"/><path d="${ring(x - s * 0.07, -s * 0.72, s * 0.27)}${ring(x - s * 0.27, -s * 0.55, s * 0.17)}" style="fill:#9db95c"/>`;
  let planks = '';
  for (let x = -14; x <= 14; x += 3.5) planks += `M${x}-1.500V-20`;
  let slates = '';
  for (let k = 0; k < 4; k++) slates += `M${-20.5 + k * 1.7} ${-21 - k * 3}H${-20.5 + k * 1.7 + 2.4}`;
  /** A round bale with its foot at (x, y). */
  const bale = (x, y) =>
    `<circle cx="${x}" cy="${y - 3.4}" r="3.400" style="fill:#e3b04e"/><path d="M${x} ${y - 3.4}m-2.300 0a2.300 2.300 0 1 1 2.300 2.300a1.500 1.500 0 1 1-1.200-2.400" style="fill:none;stroke:#b9832b;stroke-width:.6"/>`;
  return (
    `${tree(-66, 22)}${tree(-52, 27)}${tree(33, 24)}${tree(64, 20)}` +
    // the house
    '<path d="M-49-24H-46V-31H-42V-22Z" style="fill:#b5533c"/><path d="M-60 0V-17H-32V0Z" style="fill:#fffaf0"/><path d="M-40 0V-17H-32V0Z" style="fill:#ece0cc"/><path d="M-63-16L-46-28L-29-16Z" style="fill:#8b7a86"/><path d="M-46-28L-29-16H-37Z" style="fill:#73636f"/><path d="M-57-13h4.500v5h-4.500ZM-39-13h4.500v5h-4.500ZM-48.500-23h4v3.800h-4Z" style="fill:#ffd98a;stroke:#c9b79a;stroke-width:.6"/><path d="M-50 0V-10H-44V0Z" style="fill:#7a9aa8"/><path d="M-63-6H-52M-42-6H-29M-62 0V-6M-58.500 0V-6M-55 0V-6M-38.500 0V-6M-35 0V-6M-31 0V-6" style="stroke:#fff;stroke-width:.9"/>' +
    // the barn: its sides, its roof in two slopes, the loft door with its beam, the big doors with hay behind
    '<path d="M-21 0V-21L-13.500-31.500H13.500L21-21V0Z" style="fill:#c8452f"/><path d="M10 0V-31.500H13.500L21-21V0Z" style="fill:#a93622"/>' +
    `<path d="${planks}" style="stroke:#8f2c1b;stroke-opacity:.35;stroke-width:.5"/><path d="M-21 0V-2H21V0Z" style="fill:#b9a893"/>` +
    '<path d="M-24.500-19.500L-15-33.500H15L24.500-19.500L20.500-18.500L12.500-30H-12.500L-20.500-18.500Z" style="fill:#7a6a70"/><path d="M-15-33.500H15L16.500-31.300H-16.500Z" style="fill:#988890"/><path d="M15-33.500L24.500-19.500L20.500-18.500L12.500-30Z" style="fill:#645459"/>' +
    '<path d="M0-30.500V-33M-3.500-30.500H4" style="stroke:#5a3a2a;stroke-width:1.100"/><path d="M-3.600-20.500V-27.500H3.600V-20.500Z" style="fill:#5a2416;stroke:#fff3e0;stroke-width:1"/><path d="M-3.100-21V-23.500Q0-25.500 3.100-23.500V-21Z" style="fill:#e3b04e"/>' +
    '<path d="M-8.500-.500V-14.500H8.500V-.500Z" style="fill:#4f2012"/><path d="M-6-.500Q-6-7 0-7.500Q6-7 6-.500Z" style="fill:#e3b04e"/><path d="M-8.500-.500V-14.500H-3V-.500ZM8.500-.500V-14.500H3V-.500Z" style="fill:#b93c28;stroke:#fff3e0;stroke-width:.9"/><path d="M-8.300-1L-3.200-14M-3.200-1L-8.300-14M8.300-1L3.200-14M3.200-1L8.300-14" style="stroke:#fff3e0;stroke-width:.8"/><path d="M-18-6V-13H-12.500V-6ZM12.500-6V-13H18V-6Z" style="fill:#ffd98a;stroke:#fff3e0;stroke-width:.9"/>' +
    // the silo
    '<path d="M24 0V-36H33.500V0Z" style="fill:#e9e2d4"/><path d="M30 0V-36H33.500V0Z" style="fill:#cdc3b1"/><path d="M24-36C24-43 33.500-43 33.500-36Z" style="fill:#a5b0b8"/><path d="M29-41.200C32-41 33.500-39 33.500-36H30Z" style="fill:#8794a0"/><path d="M24-29H33.500M24-22H33.500M24-15H33.500M24-8H33.500" style="stroke:#b9ae9a;stroke-width:.6"/><path d="M26 0V-35M27.800 0V-35" style="stroke:#a59a86;stroke-width:.4"/>' +
    `${bale(-27, 1)}${bale(39, 1)}${bale(45.5, 1.5)}` +
    // a rail fence
    '<path d="M47-4.500H74M47-2H74M48 0V-6M54.500 0V-6M61 0V-6M67.500 0V-6M74 0V-6M-86-4.500H-64M-86-2H-64M-85 0V-6M-78.500 0V-6M-72 0V-6M-65.500 0V-6" style="stroke:#fff6e6;stroke-width:1"/>'
  );
})();

/** The tower of the farm's wind pump, standing on (0, 0), 44 high, and its tail. */
const PUMP_TOWER =
  '<path d="M-6 0L-1-42M6 0L1-42M-5-8H5M-3.900-17H3.900M-2.900-26H2.900M-2-34H2M-5-8L3.900-17M5-8L-3.900-17M-3.900-17L2.900-26M3.900-17L-2.900-26M-2.900-26L2-34M2.900-26L-2-34" style="fill:none;stroke:#8d8a86;stroke-width:.9;stroke-linecap:round"/><path d="M1-43L11-46V-39L2-42Z" style="fill:#c8452f"/><path d="M-1-42.500H11" style="stroke:#8d8a86;stroke-width:1"/>';

/** Its wheel, about (0, 0), 20 across. */
const PUMP_WHEEL = (() => {
  let vanes = '';
  for (let i = 0; i < 12; i++)
    vanes += `<path d="M-.7-3.200L-2-9.600Q0-10.600 2-9.600L.7-3.200Z" transform="rotate(${i * 30})"/>`;
  return `<g style="fill:#f3efe6;stroke:#a59f94;stroke-width:.35">${vanes}</g><circle r="6.500" style="fill:none;stroke:#a59f94;stroke-width:.5"/><circle r="1.500" style="fill:#8d8a86"/>`;
})();

/** A morning cloud in a 100 x 40 box: heaped on top, flat underneath, its foot warmed by the sun. */
function sunriseCloud(r) {
  const heaps = [];
  for (let i = 0; i < 7; i++) {
    const t = (i + 0.5) / 7;
    const q = 6 + Math.sin(t * Math.PI) * (9 + r() * 4);
    heaps.push([8 + t * 84, 30 - q * 0.55, q]);
  }
  /** All of its heaps, moved and at k of their size. */
  const all = (dx, dy, k) => heaps.map(([x, y, q]) => ring(x + dx, y + dy, q * k)).join('');
  return `<svg viewBox="0 0 100 40"><path d="${all(0, 0, 1)}M10 34Q50 40 90 34Q50 24 10 34Z" style="fill:#ffd9a3;fill-opacity:.9"/><path d="${all(0.4, -1.6, 0.93)}" style="fill:#fff0d2"/><path d="${all(-0.6, -3.4, 0.78)}" style="fill:#fffdf6"/></svg>`;
}

/** A scarecrow on its pole, standing on (0, 0), about 80 across and 104 high, with a crow on its arm. */
const SCARECROW = (() => {
  /** Straw sticking out at (x, y), pointing the way a. */
  const straw = (x, y, a, s) => {
    let d = '';
    for (const b of [-34, -20, -8, 5, 18, 32])
      d += `M${x} ${y}L${go(x, y, a + b, s)
        .map(fx)
        .join(' ')}`;
    return d;
  };
  let checks = '';
  for (let x = -34; x <= 34; x += 4.5) checks += `M${x}-68V-54`;
  for (let x = -11; x <= 11; x += 4.5) checks += `M${x}-54V-36`;
  for (let y = -64; y <= -38; y += 4.5) checks += `M-${y > -56 ? 14 : 35} ${y}H${y > -56 ? 14 : 35}`;
  return (
    '<path d="M-2 0V-50H2V0Z" style="fill:#8a6243"/>' +
    `<path d="${straw(-35, -61, 270, 11)}${straw(35, -61, 90, 11)}${straw(-8, -9, 180, 9)}${straw(8, -9, 180, 9)}${straw(0, -68, 0, 9)}" style="stroke:#e0b04a;stroke-width:1.600;stroke-linecap:round"/>` +
    '<path d="M-13-46H13L15-9H3.500L0-28L-3.500-9H-15Z" style="fill:#4f78b0"/><path d="M4-46H13L15-9H8Z" style="fill:#3f6496"/><path d="M-12-22H-5V-15H-12Z" style="fill:#e39a3c"/><path d="M6-32H12V-26H6Z" style="fill:#d9503d"/>' +
    '<clipPath id="sunflower-shirt"><path d="M-14-68H-36V-55L-13-53L-14-37H14L13-53L36-55V-68H14Q0-72-14-68Z"/></clipPath><g clip-path="url(#sunflower-shirt)"><path d="M-37-73H37V-35H-37Z" style="fill:#d4553a"/>' +
    `<path d="${checks}" style="stroke:#fff3e0;stroke-opacity:.4;stroke-width:1.300"/><path d="M5-73H37V-35H9Z" style="fill:#5a1f1a;fill-opacity:.16"/></g>` +
    '<path d="M-9-46V-66M9-46V-66" style="stroke:#4f78b0;stroke-width:3.400"/><circle cx="-9" cy="-47" r="1.300" style="fill:#ffd23e"/><circle cx="9" cy="-47" r="1.300" style="fill:#ffd23e"/>' +
    // head, hat and scarf
    '<path d="M-11-80C-11-92 11-92 11-80C11-72 6-68 0-68C-6-68-11-72-11-80Z" style="fill:#efd6a4"/><path d="M4-90C9-88 11-84 11-80C11-72 6-68 0-68C6-73 8-82 4-90Z" style="fill:#d9b981"/><path d="M-9-69Q0-63 9-69L7-65Q0-60-7-65Z" style="fill:#ffc21f"/><path d="M5-66L12-58L7-57Z" style="fill:#f0a012"/>' +
    '<circle cx="-4.300" cy="-80.500" r="2.200" style="fill:#4a3018"/><circle cx="4.300" cy="-80.500" r="2.200" style="fill:#4a3018"/><circle cx="-5" cy="-81.200" r=".7" style="fill:#fff"/><circle cx="3.600" cy="-81.200" r=".7" style="fill:#fff"/><ellipse cx="-7" cy="-76.500" rx="2" ry="1.300" style="fill:#e8806a;fill-opacity:.65"/><ellipse cx="7" cy="-76.500" rx="2" ry="1.300" style="fill:#e8806a;fill-opacity:.65"/><path d="M0-79.500L-1.700-76.500H1.700Z" style="fill:#d9803a"/><path d="M-5-75.200Q0-69.800 5-75.200M-2.700-74.300l-.5 1.800M0-73.400v1.900M2.700-74.300l.5 1.800" style="fill:none;stroke:#4a3018;stroke-width:1;stroke-linecap:round"/>' +
    '<path d="M-19-87Q0-94 19-86Q0-80-19-87Z" style="fill:#9a6a3e"/><path d="M-11-88C-10-103-3-106 3-103C9-101 11-94 11-88Q0-84-11-88Z" style="fill:#b07f4e"/><path d="M-11-91Q0-87 11-91V-88Q0-84-11-88Z" style="fill:#d4553a"/>' +
    `<g transform="translate(9 -91)">${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<ellipse cy="-3.400" rx="1.500" ry="2.400" transform="rotate(${a})" style="fill:#ffc21f"/>`).join('')}<circle r="2" style="fill:#5a3410"/></g>` +
    // the crow
    '<path d="M22-69C22-76 27-80 33-79C38-78 40-74 38-70C36-66 27-65 22-69Z" style="fill:#3a3a4a"/><path d="M24-69L14-64L16-62L28-66Z" style="fill:#2b2b38"/><path d="M26-75C31-76 34-73 33-70C30-68 25-68 22-66C23-70 24-73 26-75Z" style="fill:#4d4d62"/><circle cx="36.500" cy="-79.500" r="4.200" style="fill:#3a3a4a"/><path d="M40-80.500L46-78.500L40-77.500Z" style="fill:#e0a03c"/><circle cx="37.700" cy="-80.300" r=".9" style="fill:#fff"/><path d="M29-67V-64M32-67V-64" style="stroke:#e0a03c;stroke-width:1"/>'
  );
})();

/** A sunflower of the field, its head about (0, 0) and 12.8 q from its middle to its petals' tips: two rings of petals, its seeds and their green heart. */
function fieldFlower(r, q) {
  let [back, front] = ['', ''];
  for (let i = 0; i < 13; i++) {
    /** One petal pointing the way a, `long` q out. */
    const petal = (a, long) => {
      const [x, y] = go(0, 0, a, q * long);
      const [lx, ly] = go(0, 0, a - 17, q * long * 0.7);
      const [rx, ry] = go(0, 0, a + 17, q * long * 0.7);
      return `M0 0L${tenth(lx)} ${tenth(ly)}Q${tenth((lx + x) / 2 + (lx - rx) * 0.12)} ${tenth((ly + y) / 2 + (ly - ry) * 0.12)} ${tenth(x)} ${tenth(y)}Q${tenth((rx + x) / 2 + (rx - lx) * 0.12)} ${tenth((ry + y) / 2 + (ry - ly) * 0.12)} ${tenth(rx)} ${tenth(ry)}Z`;
    };
    const a = (i * 360) / 13;
    back += petal(a + 14 + between(r, -4, 4), between(r, 11.8, 12.8));
    front += petal(a + between(r, -4, 4), between(r, 10.6, 11.8));
  }
  return `<path d="${back}" style="fill:#e8930c"/><path d="${front}" style="fill:#ffc524"/><circle r="${tenth(q * 5.7)}" style="fill:#4a2708"/><circle r="${tenth(q * 4.7)}" style="fill:#7d4a16"/><circle r="${tenth(q * 2.5)}" style="fill:#8c8430"/>`;
}

/**
 * A field of sunflowers from the horizon (hy) down, W px across: rows of them,
 * small and pale far off, bigger as they come, and the leaves of the nearest.
 * Returns { still: a drawing of the far rows, moving: the three nearest rows,
 * each [y, flower size, drawing], leaves: what's in front of those, from: how
 * far down that starts }. M: what the sizes are parts of. standing: something
 * in the field, as [how far down it is, its drawing].
 */
function sunField(r, W, H, hy, M, standing = null) {
  // each row is a bit further down than the last, and its flowers a bit bigger
  const places = [];
  for (let d = M * 0.01; hy + d < H * 0.93 && places.length < 16;) {
    const s = M * 0.017 + d * 0.24;
    places.push([hy + d, s]);
    d += s * 1.14;
  }
  const last = places.length - 1;
  const rows = [];
  places.forEach(([y, s], j) => {
    const t = Math.min(1, j / last);
    let [stalks, petals, faces, near] = ['', '', '', ''];
    const real = s > 15; // (near enough for their petals to be seen)
    let looks = '';
    // three flowers for the row, each turned its own way, used over and over
    // (their outlines are measured from point to point, so they can go anywhere)
    const kinds = [0.94, 1, 1.07].map((k, v) => {
      const q = (s * k) / 20;
      const star = Array.from({ length: 16 }, (_, i) => go(0, 0, v * 9 + i * 22.5, q * (i % 2 ? 9 : 12.8)));
      const [first, ...rest] = star;
      let [ax, ay] = first;
      let outline = '';
      for (const [x, y1] of rest) {
        outline += `l${tenth(x - ax)} ${tenth(y1 - ay)}`;
        [ax, ay] = [ax + tenth(x - ax), ay + tenth(y1 - ay)];
      }
      const id = `sun-row${j}-${v}`;
      if (real) looks += `<g id="${id}" transform="rotate(${v * 9 - 9})">${fieldFlower(r, q)}</g>`;
      const leaf = [-9, -8, -14, 1, 8, 6, 14, 3, 6, 3, 14, -3, -5, -9, -14, -1].map((n) => tenth(n * q));
      return {
        // its petals, with the flower's middle at that place...
        star: ([x, y1]) => `M${tenth(x + first[0])} ${tenth(y1 + first[1])}${outline}Z`,
        // ...its stalk and leaves...
        stalk: ([x, y1]) =>
          `M${tenth(x - q * 1.5)} ${tenth(y1)}h${tenth(q * 3)}v${tenth(q * 26)}h${tenth(-q * 3)}ZM${tenth(x)} ${tenth(y1 + q * 16)}q${leaf.join(' ')}Z`,
        // ...and its dark middle; or, near by, all of its head at once
        face: ([x, y1]) => ring(tenth(x), tenth(y1), tenth(q * 5.4)),
        /** The whole head, with its middle at that place. */
        head: ([x, y1]) => `<use href="#${id}" x="${tenth(x)}" y="${tenth(y1)}"/>`,
      };
    });
    for (let x = -s + (j % 2) * s * 0.62; x < W + s * 2; x += s * 1.24) {
      const at = [x + between(r, -s, s) * 0.09, y - s * 0.3 + between(r, -s, s) * 0.08];
      const { star, stalk, face, head } = pick(r, kinds);
      stalks += stalk(at);
      if (real) near += head(at);
      else {
        petals += star(at);
        faces += face(at);
      }
    }
    const ground = `<rect x="${fx(-s)}" y="${fx(y)}" width="${fx(W + s * 2)}" height="${fx(H - y)}" style="fill:${mix('#8aa844', '#4d7a28', t)}"/>`;
    const flowers = real
      ? `<defs>${looks}</defs>${near}`
      : `<path d="${petals}" style="fill:${mix('#ffd96a', '#ffca30', t)}"/><path d="${faces}" style="fill:${mix('#a87a3c', '#6a4014', t)}"/>`;
    rows.push([
      y,
      s,
      `${j > last - 3 ? '' : ground}<path d="${stalks}" style="fill:${mix('#7d9c3e', '#41701f', t)}"/>${flowers}`,
    ]);
  });
  const near = rows.splice(rows.length - 3);
  if (standing) {
    let i = 0;
    while (i < rows.length - 1 && rows[i][0] < standing[0]) i++;
    rows[i][2] = standing[1] + rows[i][2];
  }
  const still = `${rows.map((row) => row[2]).join('')}<path d="M0 ${fx(near[0][0])}H${fx(W)}V${fx(H)}H0Z" style="fill:${mix('#8aa844', '#4d7a28', 0.8)}"/>`;
  // the leaves of the nearest row, over the foot of its stalks and down to the bottom
  const [y, s] = near[2];
  const from = y + s * 0.5;
  let leaves = '';
  for (let j = 0, at = from + s * 0.5; at < H + s; j++, at += s * 0.42) {
    let [d, veins] = ['', ''];
    for (let x = ((j % 3) * s) / 3 - s; x < W + s; x += s) {
      d += `M${tenth(x)} ${tenth(at)}q${[-0.62, -0.02, -0.72, -0.52, 0.62, 0, 0.72, 0.52, 0, -0.5, 0.66, -0.56, 0.02, 0.56, -0.66, 0.56].map((n) => tenth(n * s)).join(' ')}Z`;
      veins += `M${tenth(x)} ${tenth(at)}q${[-0.3, -0.14, -0.58, -0.44, 0.58, 0.44, 0.58, 0.44, 0.28, -0.16, 0.54, -0.47].map((n) => tenth(n * s)).join(' ')}`;
    }
    leaves += `<path d="${d}" style="fill:${['#3f6d1e', '#4b7d27', '#456f22'][j % 3]}"/><path d="${veins}" style="fill:none;stroke:#7ba845;stroke-opacity:.45;stroke-width:${tenth(Math.max(0.8, s * 0.014))}"/>`;
  }
  return { still, moving: near, leaves, from };
}

/** A goldfinch perched, facing right, its feet on (0, 0), in a box from (-28, -38) 58 x 42. */
const FINCH_BOX = '-28 -38 58 42';

const FINCH =
  '<path d="M-6 0V-6M0 0V-6" style="stroke:#b9783c;stroke-width:1.300;stroke-linecap:round"/><path d="M-10-9L-26 2L-22 4L-3-6Z" style="fill:#2b2b36"/><path d="M-23 1.500L-9-6.500" style="stroke:#fff;stroke-width:1"/>' +
  '<path d="M-15-14C-15-24-5-31 5-29C13-27 17-19 14-12C11-4 1-1-7-4C-12-6-15-9-15-14Z" style="fill:#ffd23e"/><path d="M14-12C11-4 1-1-7-4C2-5 9-10 12-19C15-17 15-14 14-12Z" style="fill:#fff0c0"/>' +
  '<path d="M-9-19C-2-23 7-20 8-14C4-7-8-4-19-2C-15-7-13-14-9-19Z" style="fill:#2b2b36"/><path d="M-6-13.500L4-16M-10-8.500L1-10.500" style="stroke:#fff;stroke-width:1.700;stroke-linecap:round"/>' +
  '<circle cx="12" cy="-26" r="8.500" style="fill:#ffd23e"/><path d="M5-31C8-37 17-37 20-28C16-31 10-31 5-31Z" style="fill:#2b2b36"/><path d="M19.500-28L28-24.500L19.500-22Z" style="fill:#f08a3c"/><circle cx="15.200" cy="-26.500" r="1.500" style="fill:#2b2b36"/><circle cx="14.800" cy="-27" r=".5" style="fill:#fff"/>';

/** One flying to the right, in a box 64 x 40 about (0, 0): its body, and its wing (which beats about its shoulder). */
const FINCH_FLYING =
  '<path d="M-14 1L-30 4L-28 8L-9 6Z" style="fill:#2b2b36"/><path d="M-16 3C-12-6 2-9 12-6C18-4 19 3 13 7C4 12-10 10-16 3Z" style="fill:#ffd23e"/><path d="M13 7C4 12-10 10-16 3C-6 7 6 6 16 0C17 3 16 5 13 7Z" style="fill:#fff0c0"/><circle cx="16" cy="-4" r="7" style="fill:#ffd23e"/><path d="M10-8C13-13 21-12 23-5C19-8 14-8 10-8Z" style="fill:#2b2b36"/><path d="M22-5.500L30-2.500L22-.5Z" style="fill:#f08a3c"/><circle cx="18.500" cy="-4.500" r="1.200" style="fill:#2b2b36"/>';

const FINCH_WING =
  '<path d="M7 0C5-10-3-22-17-28C-17-22-16-17-13-12C-15-12-17-12-19-11C-15-4-5 2 2 3C5 3 7 2 7 0Z" style="fill:#2b2b36"/><path d="M-9-12C-5-8-1-4 3-2" style="stroke:#fff;stroke-width:2;stroke-linecap:round;fill:none"/><path d="M7 0C6-5 3-10-1-14C1-8 0-2 2 3C5 3 7 2 7 0Z" style="fill:#ffd23e"/>';

/** A bee in a box from (-20, -18) 40 x 30, flying to the right: its body, and its wings (which beat). */
const BEE =
  '<path d="M-13 1C-13-7-4-10 4-8C11-6 14-1 12 4C9 10-3 11-9 8C-12 6-13 4-13 1Z" style="fill:#ffc21f"/><path d="M-7-6.500C-9-1-9 4-6 9C-4 9.500-2 9.800-.5 9.800C-3 4-3-3-1-8.600C-3-8.300-5-7.600-7-6.500ZM4-8C2-2 2 5 4.500 9.300C6.500 8.800 8.200 8 9.500 7C7.500 2 7.500-3 9-6.200C7.500-7.100 6-7.700 4-8Z" style="fill:#4a2f18"/><path d="M-13 1L-17 2L-12.500 3.500Z" style="fill:#4a2f18"/><circle cx="12.500" cy="0" r="4.800" style="fill:#4a2f18"/><circle cx="14" cy="-1" r="1.200" style="fill:#fff"/><path d="M13.500-4.500Q15-8 18-8.500M11.500-4.800Q12-8.500 14.500-10" style="fill:none;stroke:#4a2f18;stroke-width:.9;stroke-linecap:round"/>';

const BEE_WINGS =
  '<path d="M0-8C-9-20-17-17-14-10C-12-6-5-6 0-8ZM3-8C1-21 9-23 10-15C10-11 7-8 3-8Z" style="fill:#fff;fill-opacity:.8;stroke:#d9cfb4;stroke-width:.6"/>';

/** A bee `size` px long wandering about (x, y), as far as (dx, dy) px. */
const beeAt = (r, x, y, size, [dx, dy]) =>
  el(
    'sunflower-shape sunflower-float',
    {
      left: `${fx(x)}px`,
      top: `${fx(y)}px`,
      width: `${fx(size)}px`,
      height: `${fx(size * 0.75)}px`,
      '--dx': `${fx(dx)}px`,
      '--dy': `${fx(dy)}px`,
      ...timing(r, 5, 8),
    },
    `<div class="sunflower-buzz"><svg viewBox="-20 -18 40 30">${BEE_WINGS}</svg></div><svg viewBox="-20 -18 40 30" style="position:absolute;inset:0">${BEE}</svg>`
  );

/** A great sunflower turned our way, its head about (0, 0) and R from its middle to its petals' tips, on a stalk with two leaves. */
const sunPlant = (r, R) =>
  `<path d="M0 0Q${fx(R * 0.1)} ${fx(R)} ${fx(-R * 0.05)} ${fx(R * 2.4)}" style="fill:none;stroke:#4f8f2b;stroke-width:${fx(R * 0.12)}"/><g transform="translate(0 ${fx(R * 1.25)}) rotate(-62)">${sunLeaf(R * 1.05)}</g><g transform="translate(0 ${fx(R * 1.45)}) rotate(66)">${sunLeaf(R * 0.95)}</g>${sunHead(r, R)}`;

/** A drawing in a square of `size` px that nods about a point below it. (x, y): where the drawing's own (0, 0) goes. */
const nodding = (size, x, y, drawing) =>
  sprite('sunflower-xsway', 0, 0, size, size, `${fx(-x)} ${fx(-y)} ${fx(size)} ${fx(size)}`, drawing, {
    'transform-origin': `50% ${y > size * 0.9 ? 97 : 150}%`,
    '--turn': y > size * 0.9 ? '4deg' : '2.2deg',
    '--d': '4.2s',
    '--delay': '-1s',
  });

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
/** Timing variables: duration (s) and a negative delay so elements start out of step. */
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
const screen = (inner, cls = 'sunflower-full') =>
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
/** Two colours ('#rrggbb') mixed: t = 0 is all a, 1 all b. */
function mix(a, b, t) {
  const A = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const B = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `#${A.map((v, i) =>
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
/** A circle as path commands, so many can share one <path>. */
function ring(x, y, q) {
  return `M${fx(x - q)} ${fx(y)}a${fx(q)} ${fx(q)} 0 1 1 ${fx(q * 2)} 0a${fx(q)} ${fx(q)} 0 1 1 ${fx(-q * 2)} 0`;
}
/** An SVG in the scene's own pixels, but only its part from `top` down to `bottom`: the phone needn't keep a picture of the rest. */
const strip = (W, H, inner, top, bottom = H) => {
  const y = Math.max(0, Math.floor(top));
  const h = Math.ceil(bottom) - y;
  return `<svg style="position:absolute;left:0;top:${y}px;width:100%;height:${h}px" viewBox="0 ${y} ${fx(W)} ${h}" preserveAspectRatio="none">${inner}</svg>`;
};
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
function go(x, y, a, d) {
  return [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];
}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="sunflower ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#bfe3f5, #e6f2ea 45%, #fff1c4)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'sunflower', name: { en: 'Sunflower', es: 'Girasol' }, draw: (s) => sunflower(s) },
  { id: 'goldfinch', name: { en: 'Goldfinch', es: 'Jilguero' }, draw: (s) => goldfinch(s) },
  {
    id: 'field',
    name: { en: 'Field of sunflowers', es: 'Campo de girasoles' },
    fills: true,
    wide: true,
    draw: (w, h) => field(w, h),
  },
  { id: 'barn', name: { en: 'Barn and silo', es: 'Granero y silo' }, draw: (s) => barn(s) },
  {
    id: 'plant',
    name: { en: 'Sunflower on its stalk', es: 'Girasol con su tallo' },
    draw: (s) => sunflowerPlant(s),
  },
  { id: 'scarecrow', name: { en: 'Scarecrow', es: 'Espantapájaros' }, draw: (s) => scarecrow(s) },
  { id: 'bee', name: { en: 'Bee', es: 'Abeja' }, draw: (s) => bee(s) },
  {
    id: 'farm',
    name: { en: 'Farm on the hills', es: 'Granja en las colinas' },
    fills: true,
    wide: true,
    draw: (w, h) => farm(w, h),
  },
  { id: 'wind-pump', name: { en: 'Wind pump', es: 'Molino de viento' }, draw: (s) => windPump(s) },
  { id: 'sun', name: { en: 'Morning sun', es: 'Sol de la mañana' }, draw: (s) => sun(s) },
  { id: 'leaf', name: { en: 'Sunflower leaf', es: 'Hoja de girasol' }, draw: (s) => leaf(s) },
  {
    id: 'petals',
    name: { en: 'Petals on the wind', es: 'Pétalos al viento' },
    fills: true,
    wide: true,
    draw: (w, h) => petals(w, h),
  },
  { id: 'cloud', name: { en: 'Cloud', es: 'Nube' }, draw: (s) => cloud(s) },
];
