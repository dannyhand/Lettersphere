/*! Coral, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A garden of coral in cut paper along the bottom of the sea, pale in the
// distance and bright close by, with small fish, bubbles and light from above.
// It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and coral.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="coral.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, fish } from './coral.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = fish(120, 'teal'); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, branchCoral, seaFan, tubeSponges, brainCoral,
// fish, shoal, bubbles, sunbeams, distantCoral.

// The fish: [body, fins].
const FISH = {
  red: ['#f0705f', '#f7a08f'],
  teal: ['#2fb5a8', '#7fd6cc'],
  orange: ['#f59a4c', '#fbc48b'],
};
// Where each fish is in a shoal, in parts of its box: in two rows, clear of each other.
const SHOAL = [
  [0.13, 0.3],
  [0.62, 0.52],
  [0.4, 0.22],
  [0.88, 0.7],
  [0.33, 0.68],
  [0.8, 0.26],
];
// The sea fans: [the fan, its ribs].
const FANS = { pink: ['#fbc9b8', '#e98a78'], teal: ['#bfe6df', '#4dbdb0'] };
// The tube sponges: [the tubes, inside them].
const SPONGES = { gold: ['#f2ae5e', '#c9762f'], teal: ['#59c3b8', '#1f8d83'] };
// The brain corals: [the dome, its furrows].
const BRAINS = { pink: ['#f7b39f', '#ea8674'], gold: ['#f9c08f', '#e5945a'] };

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const r = seeded(91); // (the same numbers every time, so it always looks the same)
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  let h =
    '<div class="coral-water" style="background:linear-gradient(#fffaf6, #fef1ea 40%, #fbdfd2 78%, #f7cfbf)"></div>';

  // light from above, and two rows of pale coral a long way off
  h += piece('', 0, 0, W, H, beams(W, H) + farCorals(r, W, H, M));

  // fish between the far corals and the near ones: a small shoal, and a pair going the other way
  h += swimming(r, W, 6, M * 0.34, H * (wide ? 0.56 : 0.7), M * 0.14, M * 0.062, 1, 46, 15);
  h += swimming(r, W, 2, M * 0.16, H * (wide ? 0.3 : 0.17), M * 0.09, M * 0.07, -1, 58, 40);

  // the garden close by: the sea bed, and what stands behind its edge, from front to back
  const near = seaBed(r, W, H, M * 0.1, '#ef9a88', M, 0.3);
  const side = wide ? 1 : 0.92;
  const at = (x) => near.y(W * x); // the bed's height there
  let front = near.drawing;
  /** Put something behind everything drawn so far. */
  const plant = (thing) => (front = thing + front);
  const [b1, b2] = wide ? [0.3, 0.8] : [0.44, 0.79];
  plant(brain(W * b1, at(b1) + 5, M * 0.2, ...BRAINS.pink));
  plant(tubes(r, W * (wide ? 0.21 : 0.3), at(0.25) + 8, M * 0.2 * side, ...SPONGES.gold));
  plant(tubes(r, W * (wide ? 0.71 : 0.66), at(0.7) + 8, M * 0.15 * side, ...SPONGES.teal));
  plant(brain(W * b2, at(0.8) + 6, M * 0.17, ...BRAINS.gold));
  plant(branches(r, W * 0.13, at(0.13) + 10, M * 0.46 * side, '#e8604f', 34));
  plant(branches(r, W * (wide ? 0.9 : 0.93), at(0.92) + 10, M * 0.38 * side, '#ee7a63', 36));
  // sea fans rock in the swell, behind the rest
  for (const [x, s, [face, ribs], secs] of [
    [wide ? 0.05 : 0.02, 0.33, FANS.pink, 6.5],
    [wide ? 0.95 : 0.84, 0.29, FANS.teal, 7.5],
    [wide ? 0.62 : 0.55, 0.17, ['#fbc9b8', '#ee9280'], 5.5],
  ])
    h += rockingFan(r, W * x, at(x) + 8, M * s, face, ribs, secs);
  h += piece('', 0, 0, W, H, front);

  for (let i = 0; i < 7; i++) {
    const s = M * between(r, 0.012, 0.03);
    const x = W * (i % 2 ? between(r, 0.02, 0.3) : between(r, 0.7, 0.98));
    h += bubble(r, x, H - M * between(r, 0.1, 0.3), s, M * 0.05, H, [0.6, 0.85], [12, 20]);
  }
  return `<div class="coral coral-scene" style="width:${fx(W)}px;height:${fx(H)}px">${h}</div>`;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. A rush of
 * bubbles from the corals, and shoals of fish darting across.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.coral-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 3);
  const layer = document.createElement('div');
  layer.className = 'coral-win';
  layer.innerHTML = winDrawing(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight);
  scene.append(layer);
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
 * When a piece of the win sets off and how long it takes (seconds), moved to
 * the nearest beat: pieces that start and stop at the same moments are much
 * less work for a phone.
 */
function beat(start, secs) {
  const t = Math.round(start * 8) / 8;
  return { '--t': `${t}s`, '--d': `${Math.max(0.25, Math.round((start + secs) * 4) / 4 - t)}s` };
}

/** What the win adds to the scene: bubbles streaming up all along the bottom, and five shoals darting both ways. */
function winDrawing(r, W, H) {
  const M = Math.min(W, H);
  let h = '';
  /** A ring for a bubble, in this colour. */
  const ringOf = (rgb) =>
    `radial-gradient(closest-side, rgba(255,255,255,.55) 70%, rgba(${rgb}) 78%, rgba(${rgb}) 92%, transparent)`;
  const [red, teal] = [ringOf('239,93,79,.75'), ringOf('47,181,168,.8')];
  for (let i = 0; i < 9; i++) {
    const bits = Array.from({ length: 11 }, () => [
      M * between(r, -0.13, 0.13),
      M * between(r, -0.2, 0.2),
      M * between(r, 0.016, 0.05),
      r() < 0.7 ? red : teal,
    ]);
    h += cluster('coral-gush', W * (0.06 + (i / 8) * 0.88), H + M * 0.1, bits, {
      '--up': `${fx(-H * between(r, 0.7, 1.05))}px`,
      ...beat(((i * 4) % 9) * 0.14, between(r, 2.1, 2.8)),
    });
  }
  for (let i = 0; i < 5; i++) {
    const [w, tall] = [M * 0.5, M * 0.16];
    const way = i % 2 ? -1 : 1;
    let f = '';
    for (const [x, y] of SHOAL) f += fishAt(w * x, tall * y, M * 0.07, ...pick(r, Object.values(FISH)));
    if (way < 0) f = `<g transform="translate(${fx(w)} 0) scale(-1 1)">${f}</g>`;
    const [from, to] = way > 0 ? [-w - 10, W + 10] : [W + 10, -w - 10];
    h += piece(
      'coral-dash',
      0,
      H * (0.12 + i * 0.17),
      w,
      tall,
      f,
      {
        '--from': `${fx(from)}px`,
        '--to': `${fx(to)}px`,
        ...beat(0.35 + i * 0.32, between(r, 1.7, 2.3)),
      },
      `0 0 ${fx(w)} ${fx(tall)}`
    );
  }
  return h;
}

// ---------------- one thing at a time ----------------

/** A branching coral in a square of `size` px. Another `seed` grows another one. */
export function branchCoral(size, colour = '#e8604f', seed = 6) {
  /** A place so many hundredths of the way across and down. */
  const at = (x, y) => `${fx((size * x) / 100)} ${fx((size * y) / 100)}`;
  // (its foot spreads out to stand on; in the scene, the sea bed hides it)
  const foot = `<path d="M${at(34, 98)}Q${at(45, 96)} ${at(46.4, 76)}H${fx(size * 0.536)}Q${at(55, 96)} ${at(66, 98)}Z" style="fill:${colour}"/>`;
  const coral = branches(seeded(seed), size / 2, size * 0.92, size * 0.99, colour, 34);
  return box(size, size, piece('', 0, 0, size, size, foot + coral));
}

/** A sea fan, `size` px across, rocking in the swell. colour: 'pink' or 'teal'. */
export const seaFan = (size, colour = 'pink', seed = 2) =>
  box(size, size, rockingFan(seeded(seed), size / 2, size * 0.76, size * 0.5, ...FANS[colour], 6.5));

/** A clump of tube sponges in a square of `size` px. colour: 'gold' or 'teal'. */
export const tubeSponges = (size, colour = 'gold', seed = 3) =>
  box(
    size,
    size,
    piece('', 0, 0, size, size, tubes(seeded(seed), size / 2, size * 0.92, size * 0.78, ...SPONGES[colour]))
  );

/** A brain coral, `size` px across. colour: 'pink' or 'gold'. */
export const brainCoral = (size, colour = 'pink') =>
  box(size, size, piece('', 0, 0, size, size, brain(size / 2, size * 0.74, size * 0.92, ...BRAINS[colour])));

/** A small fish, `size` px long, bobbing in the water. colour: 'red', 'teal' or 'orange'; way: 1 to swim right, -1 left. */
export const fish = (size, colour = 'red', way = 1) =>
  box(
    size,
    size,
    piece(
      'coral-bob',
      0,
      0,
      size,
      size,
      `<g transform="scale(${way} 1)">${fishAt(0.7, 0, 19, ...FISH[colour])}</g>`,
      { '--dy': `${fx(size * 0.045)}px` },
      '-11 -11 22 22'
    )
  );

/** Fish swimming both ways through a box of `w` x `h` px. */
export function shoal(w, h, seed = 7) {
  const r = seeded(seed);
  const M = Math.min(h, w * 0.6); // (what the sizes are parts of)
  const L = M * 0.24; // (a fish's length)
  const rows = Math.max(1, Math.round(h / (M * 1.1))); // (a tall box has more than one shoal)
  let out = '';
  for (let i = 0; i < rows; i++) {
    const [y, tall] = [(h * i) / rows, h / rows];
    out +=
      swimming(r, w, 6, M * 1.5, y + tall * 0.36, M * 0.6, L, 1, 13 + i * 2, 5 + i * 3) +
      swimming(r, w, 2, M * 0.75, y + tall * 0.8, M * 0.36, L * 1.1, -1, 16 + i, 6 + i * 5);
  }
  return box(w, h, out, 'coral-cut');
}

/** Bubbles rising through a box of `w` x `h` px. */
export function bubbles(w, h, seed = 4) {
  const r = seeded(seed);
  const M = Math.min(w, h);
  let out = '';
  const n = Math.round(6 + (4 * Math.max(w, h)) / M);
  for (let i = 0; i < n; i++) {
    const s = M * between(r, 0.05, 0.15);
    out += bubble(r, w * (0.04 + ((i * 0.618) % 1) * 0.88), h, s, M * 0.12, h, [1.05, 1.2], [5, 9]);
  }
  return box(w, h, out, 'coral-cut');
}

/** Light coming down through the water, filling a box of `w` x `h` px. */
export const sunbeams = (w, h) => box(w, h, piece('', 0, 0, w, h, beams(w, h)), 'coral-cut');

/** Coral a long way off: two pale rows of it, filling a box of `w` x `h` px. */
export const distantCoral = (w, h, seed = 21) =>
  box(w, h, piece('', 0, 0, w, h, farCorals(seeded(seed), w, h, Math.min(h * 1.3, w))), 'coral-cut');

// ---------------- how they're drawn ----------------

/** The light from above: four beams across a scene of `W` x `H` px. */
function beams(W, H) {
  const id = newId();
  const shafts = [
    [0.16, 0.1, 0.2],
    [0.4, 0.06, 0.13],
    [0.66, 0.1, 0.22],
    [0.88, 0.05, 0.12],
  ]
    .map(
      ([x, a, b]) =>
        `<path d="M${fx(W * x)} -4H${fx(W * (x + a))}L${fx(W * (x + b) - H * 0.16)} ${fx(H * 0.86)}H${fx(W * (x - 0.04) - H * 0.16)}Z" style="fill:url(#${id})"/>`
    )
    .join('');
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>${shafts}`;
}

/** Two rows of pale coral, one behind the other. M: what their sizes are parts of. */
function farCorals(r, W, H, M) {
  const step = M * 0.3;
  let art = '';
  for (const [colour, top, wob, from, gap, size, spread] of [
    ['#f9dccf', 0.42, 0.2, 0.3, [0.7, 1.05], [0.2, 0.34], 30],
    ['#f5c4b4', 0.26, 0.24, 0.1, [0.85, 1.25], [0.17, 0.27], 38],
  ]) {
    const bed = seaBed(r, W, H, M * top, colour, M, wob);
    for (let x = step * from; x < W; x += step * between(r, ...gap))
      art += branches(r, x, bed.y(x) + 6, M * between(r, ...size), colour, spread);
    art += bed.drawing;
  }
  return art;
}

/**
 * A stretch of sea bed across `W` px: humps along the bottom, about `top` px
 * high (wob: how uneven). Returns its drawing, and y(x): how far down its edge is at x.
 */
function seaBed(r, W, H, top, colour, M, wob) {
  const n = Math.max(6, Math.round(W / (M * 0.24)));
  const at = Array.from({ length: n + 1 }, () => H - top * between(r, 1 - wob, 1 + wob));
  const past = W * 0.15; // (it runs on past both sides, or it would curl down at the corners)
  const pts = [[-past, at[0]], ...at.map((y, i) => [(W * i) / n, y]), [W + past, at[n]]];
  let d = `M${fx(pts[0][0])} ${fx(pts[0][1])}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [[x, y], [x2, y2]] = [pts[i], pts[i + 1]];
    d += `Q${fx(x)} ${fx(y)} ${fx((x + x2) / 2)} ${fx((y + y2) / 2)}`;
  }
  return {
    drawing: `<path d="${d}L${fx(W + past)} ${fx(at[n])}V${fx(H + 6)}H${fx(-past)}Z" style="fill:${colour}"/>`,
    /** How far down the bed's edge is at x. */
    y: (x) => {
      const f = Math.min(0.9999, Math.max(0, x / W)) * n;
      const i = Math.floor(f);
      return at[i] + (at[i + 1] - at[i]) * (f - i);
    },
  };
}

/** A branching coral growing up from (x, y), `size` tall, as rounded strokes: one path for each thickness. spread: how far its arms open (degrees). */
function branches(r, x, y, size, colour, spread) {
  const DEPTH = 5;
  const paths = Array(DEPTH).fill('');
  // a branch from (px, py), `len` long at angle a, and the two or three that fork from its end (depth: forks so far)
  const grow = (px, py, a, len, depth) => {
    const [mx, my] = go(px, py, a + between(r, -14, 14), len * 0.5);
    const [ex, ey] = go(px, py, a, len);
    paths[depth] += `M${fx(px)} ${fx(py)}Q${fx(mx)} ${fx(my)} ${fx(ex)} ${fx(ey)}`;
    if (depth + 1 >= DEPTH) return;
    const arms = depth === 0 ? 3 : r() < 0.35 ? 3 : 2;
    for (let i = 0; i < arms; i++) {
      const out = (i / (arms - 1) - 0.5) * 2 * spread + between(r, -9, 9);
      grow(ex, ey, a * 0.75 + out, len * between(r, 0.62, 0.82), depth + 1);
    }
  };
  grow(x, y, 0, size * 0.27, 0);
  return paths
    .map((d, i) => `<path d="${d}" style="stroke:${colour};stroke-width:${fx(size * (0.085 - i * 0.012))}"/>`)
    .join('');
}

/** A sea fan growing up from (0, 0), `size` tall: a net of fine ribs on a short stalk, with a lobe round the end of each. */
function fan(r, size, face, rib) {
  const n = 11;
  const angle = (i) => -78 + (156 * i) / (n - 1); // which way rib `i` goes
  const reaches = []; // how long each is
  let ribs = '';
  for (let i = 0; i < n; i++) {
    const a = angle(i);
    const reach = size * (0.86 + 0.14 * Math.cos((a * Math.PI) / 180)) * between(r, 0.92, 1);
    reaches.push(reach);
    const [mx, my] = go(0, -size * 0.1, a * 0.72, reach * 0.55);
    const [ex, ey] = go(0, -size * 0.1, a, reach);
    ribs += `M0 ${fx(-size * 0.08)}Q${fx(mx)} ${fx(my)} ${fx(ex)} ${fx(ey)}`;
    for (const side of [-1, 1]) {
      const [tx, ty] = go(mx, my, a + side * 26, reach * 0.42);
      ribs += `M${fx(mx)} ${fx(my)}Q${fx((mx + tx) / 2)} ${fx((my + ty) / 2 - size * 0.03)} ${fx(tx)} ${fx(ty)}`;
    }
  }
  let rings = '';
  for (const k of [0.4, 0.6, 0.8]) {
    const [x0, y0] = go(0, -size * 0.1, -72, size * k);
    const [x1, y1] = go(0, -size * 0.1, 72, size * k);
    rings += `M${fx(x0)} ${fx(y0)}A${fx(size * k)} ${fx(size * k)} 0 0 1 ${fx(x1)} ${fx(y1)}`;
  }
  // the edge of the fan: a lobe round the end of each rib
  let edge = 'M0 0';
  for (let i = 0; i <= n; i++) {
    const dip = Math.max(reaches[i - 1] ?? 0, reaches[i] ?? 0) * 0.97; // (how far out it is between two ribs)
    const [x, y] = go(0, -size * 0.1, angle(i - 0.5), dip);
    if (i) {
      const [cx, cy] = go(0, -size * 0.1, angle(i - 1), reaches[i - 1] * 1.1);
      edge += `Q${fx(cx)} ${fx(cy)} ${fx(x)} ${fx(y)}`;
    } else edge += `L${fx(x)} ${fx(y)}`;
  }
  return (
    `<path d="${edge}Z" style="fill:${face}"/>` +
    `<path d="${rings}" style="stroke:${rib};stroke-opacity:.45;stroke-width:${fx(Math.max(0.6, size * 0.008))}"/>` +
    `<path d="${ribs}" style="stroke:${rib};stroke-width:${fx(Math.max(0.8, size * 0.016))}"/>` +
    `<path d="M0 ${fx(size * 0.03)}V${fx(-size * 0.12)}" style="stroke:${rib};stroke-width:${fx(size * 0.05)}"/>`
  );
}

/** A sea fan standing at (x, y), `S` px tall, that rocks about its foot. */
function rockingFan(r, x, y, S, face, ribs, secs) {
  const [side, up, down] = [S * 1.1, S * 1.25, S * 0.1]; // how far it reaches from its foot
  const drawing = fan(r, S, face, ribs);
  return piece(
    'coral-rock',
    x - side,
    y - up,
    side * 2,
    up + down,
    drawing,
    {
      'transform-origin': `${fx(side)}px ${fx(up)}px`,
      '--d': `${secs}s`,
      '--delay': `${fx(-r() * 6)}s`,
    },
    [-side, -up, side * 2, up + down].map(fx).join(' ')
  );
}

/** A clump of tube sponges standing on (x, y), the tallest `size` tall. */
function tubes(r, x, y, size, side, mouth) {
  let h = '';
  for (const [dx, k] of [
    [-0.2, 0.62],
    [0.22, 0.74],
    [0, 1],
    [-0.36, 0.4],
    [0.4, 0.46],
  ]) {
    const w = size * 0.17;
    const t = size * k * between(r, 0.92, 1.05);
    const tx = x + size * dx * 1.25;
    const foot = x + size * dx * 0.7;
    h +=
      `<path d="M${fx(foot - w / 2)} ${fx(y)}L${fx(tx - w / 2)} ${fx(y - t)}H${fx(tx + w / 2)}L${fx(foot + w / 2)} ${fx(y)}Z" style="fill:${side}"/>` +
      `<ellipse cx="${fx(tx)}" cy="${fx(y - t)}" rx="${fx(w * 0.56)}" ry="${fx(w * 0.24)}" style="fill:${mix(side, '#ffffff', 0.3)}"/>` +
      `<ellipse cx="${fx(tx)}" cy="${fx(y - t)}" rx="${fx(w * 0.38)}" ry="${fx(w * 0.14)}" style="fill:${mouth}"/>`;
  }
  return h;
}

/** A round brain coral sitting on (x, y), `size` across. */
function brain(x, y, size, fill, line) {
  let d = '';
  for (let i = 0; i < 4; i++) {
    const k = 0.2 + i * 0.2;
    d += `M${fx(x - size * (0.16 + 0.48 * Math.sqrt(1 - (1 - k) ** 2 * 0.9)))} ${fx(y - size * 0.5 * (1 - k))}`;
    for (let j = 0; j < 7; j++)
      d += `q${fx(size * 0.04)} ${fx(-size * 0.09)} ${fx(size * 0.08)} 0t${fx(size * 0.08)} 0`;
  }
  const id = newId();
  return (
    `<clipPath id="${id}"><path d="M${fx(x - size / 2)} ${fx(y)}A${fx(size / 2)} ${fx(size * 0.48)} 0 0 1 ${fx(x + size / 2)} ${fx(y)}Z"/></clipPath>` +
    `<g clip-path="url(#${id})"><rect x="${fx(x - size / 2)}" y="${fx(y - size / 2)}" width="${fx(size)}" height="${fx(size / 2)}" style="fill:${fill}"/><path d="${d}" style="stroke:${line};stroke-width:${fx(size * 0.028)}"/></g>`
  );
}

/** A little fish swimming right, `L` long, its middle at (x, y). */
const fishAt = (x, y, L, body, fins) =>
  `<g transform="translate(${fx(x)} ${fx(y)}) scale(${fx(L / 20)})"><path d="M-5 0L-11 -4.5Q-9 0 -11 4.5Z" style="fill:${fins}"/><path d="M-2.2 -3Q1 -7 4 -3.6Z" style="fill:${fins}"/><path d="M-7 0Q-1 -5.5 5 -3.6Q9 -2 9.5 0Q9 2 5 3.6Q-1 5.5 -7 0Z" style="fill:${body}"/><path d="M1.9 -4.05Q2.5 -4.05 3.1 -3.97Q4.9 0 3.1 3.97Q2.5 4.05 1.9 4.05Q3.7 0 1.9 -4.05Z" style="fill:#fff;fill-opacity:.8"/><circle cx="6.3" cy="-.9" r=".9" style="fill:#3a1f17"/></g>`;

/**
 * `n` small fish (6 at most) of length L, in a box `w` by `h` px whose middle is y px down,
 * crossing `W` px in `secs`, over and over. way: 1 to the right, -1 to the left
 * (those are the orange ones); ago: how long since they set out.
 */
function swimming(r, W, n, w, y, h, L, way, secs, ago) {
  let f = '';
  for (let i = 0; i < n; i++)
    f += fishAt(
      w * SHOAL[i][0],
      h * SHOAL[i][1],
      L * between(r, 0.85, 1.15),
      ...(way < 0 ? FISH.orange : i % 3 === 2 ? FISH.teal : FISH.red)
    );
  if (way < 0) f = `<g transform="translate(${fx(w)} 0) scale(-1 1)">${f}</g>`;
  const [from, to] = way > 0 ? [-w, W] : [W, -w];
  return piece(
    'coral-swim',
    0,
    y - h / 2,
    w,
    h,
    f,
    {
      '--from': `${fx(from)}px`,
      '--to': `${fx(to)}px`,
      '--d': `${secs}s`,
      '--delay': `${-ago}s`,
      '--rest': fx(ago / secs),
    },
    `0 0 ${fx(w)} ${fx(h)}`
  );
}

/** A bubble `s` px across that sets out from (x, y) and rises, over and over. rise: how far (the least and the most, in parts of H); secs: how long it takes (the same). */
function bubble(r, x, y, s, sway, H, rise, secs) {
  const dx = between(r, -sway, sway);
  const up = -H * between(r, ...rise);
  const d = between(r, ...secs);
  const delay = -r() * secs[1];
  return `<div class="coral-bubble" style="left:${fx(x)}px;top:${fx(y)}px;width:${fx(s)}px;height:${fx(s)}px;--dx:${fx(dx)}px;--up:${fx(up)}px;--d:${fx(d)}s;--delay:${fx(delay)}s;--rest:${fx(r())}"></div>`;
}

// ---------------- small helpers ----------------

let ids = 0;
/** A name for a gradient (or a clip path) that nothing else on the page has. */
const newId = () => `coral${++ids}`;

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
/** A random number from a to b. */
const between = (r, a, b) => a + r() * (b - a);
/** One of a list, at random. */
const pick = (r, list) => list[Math.floor(r() * list.length)];
/** A number cut to 2 decimals, to keep the HTML short. */
const fx = (n) => Math.round(n * 100) / 100;
/** The point `d` away from (x, y) in direction `a` (degrees, 0 is up, clockwise). */
const go = (x, y, a, d) => [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];
/** Two colours ('#rrggbb') mixed: t = 0 is all a, 1 all b. */
function mix(a, b, t) {
  const [A, B] = [a, b].map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)));
  return `#${A.map((v, i) =>
    Math.round(v + (B[i] - v) * t)
      .toString(16)
      .padStart(2, '0')
  ).join('')}`;
}

/**
 * A picture as its own element, so it can move: its top left at (x, y), `w` x
 * `h` px. vars: styles for it; units: the drawing's viewBox (else pixels, as
 * the scene's: (0, 0) is the scene's top left).
 */
function piece(cls, x, y, w, h, drawing, vars = {}, units = [x, y, w, h].map(fx).join(' ')) {
  const style = Object.entries(vars)
    .map(([k, v]) => `;${k}:${v}`)
    .join('');
  return `<div class="${cls}" style="left:${fx(x)}px;top:${fx(y)}px;width:${fx(w)}px;height:${fx(h)}px${style}"><svg viewBox="${units}">${drawing}</svg></div>`;
}

/**
 * Many small things as one moving piece, about (cx, cy). bits: [x, y, size, paint]
 * each, measured from there; paint is a CSS image. It's drawn at half its size and
 * grown by its animation (--s), which takes a quarter of the memory; the things
 * are small and soft, so it doesn't show.
 */
function cluster(cls, cx, cy, bits, vars) {
  const k = 0.5;
  const x0 = Math.min(...bits.map(([x, , s]) => x - s / 2));
  const y0 = Math.min(...bits.map(([, y, s]) => y - s / 2));
  const x1 = Math.max(...bits.map(([x, , s]) => x + s / 2));
  const y1 = Math.max(...bits.map(([, y, s]) => y + s / 2));
  const sheet = bits
    .map(
      ([x, y, s, paint]) =>
        `${paint} ${fx((x - s / 2 - x0) * k)}px ${fx((y - s / 2 - y0) * k)}px / ${fx(s * k)}px ${fx(s * k)}px no-repeat`
    )
    .join(',');
  const style = Object.entries(vars)
    .map(([name, v]) => `;${name}:${v}`)
    .join('');
  // (the things are on a sheet inside the piece that moves: the browser looks
  // at a moving piece's own style every frame, and theirs is long)
  return `<div class="${cls}" style="left:${fx(cx + x0 * k)}px;top:${fx(cy + y0 * k)}px;width:${fx((x1 - x0) * k)}px;height:${fx((y1 - y0) * k)}px;transform-origin:${fx(-x0 * k)}px ${fx(-y0 * k)}px;--s:${1 / k}${style}"><i style="background:${sheet}"></i></div>`;
}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  `<div class="coral ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`;

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#fffaf6, #fef1ea 45%, #fbdfd2)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'red-coral', name: { en: 'Red coral', es: 'Coral rojo' }, draw: (s) => branchCoral(s) },
  {
    id: 'teal-sea-fan',
    name: { en: 'Teal sea fan', es: 'Abanico de mar turquesa' },
    draw: (s) => seaFan(s, 'teal'),
  },
  {
    id: 'shoal',
    name: { en: 'Shoal of fish', es: 'Banco de peces' },
    fills: true,
    wide: true,
    draw: (w, h) => shoal(w, h),
  },
  {
    id: 'gold-sponges',
    name: { en: 'Gold tube sponges', es: 'Esponjas tubo doradas' },
    draw: (s) => tubeSponges(s),
  },
  {
    id: 'pink-brain-coral',
    name: { en: 'Pink brain coral', es: 'Coral cerebro rosa' },
    draw: (s) => brainCoral(s),
  },
  { id: 'red-fish', name: { en: 'Red fish', es: 'Pez rojo' }, draw: (s) => fish(s, 'red') },
  {
    id: 'orange-fish',
    name: { en: 'Orange fish', es: 'Pez naranja' },
    draw: (s) => fish(s, 'orange', -1),
  },
  {
    id: 'distant-coral',
    name: { en: 'Distant coral', es: 'Coral lejano' },
    fills: true,
    wide: true,
    draw: (w, h) => distantCoral(w, h),
  },
  {
    id: 'orange-coral',
    name: { en: 'Orange coral', es: 'Coral naranja' },
    draw: (s) => branchCoral(s, '#ee7a63', 11),
  },
  {
    id: 'pink-sea-fan',
    name: { en: 'Pink sea fan', es: 'Abanico de mar rosa' },
    draw: (s) => seaFan(s, 'pink'),
  },
  {
    id: 'bubbles',
    name: { en: 'Bubbles', es: 'Burbujas' },
    fills: true,
    wide: true,
    draw: (w, h) => bubbles(w, h),
  },
  { id: 'teal-fish', name: { en: 'Teal fish', es: 'Pez turquesa' }, draw: (s) => fish(s, 'teal') },
  {
    id: 'teal-sponges',
    name: { en: 'Teal tube sponges', es: 'Esponjas tubo turquesa' },
    draw: (s) => tubeSponges(s, 'teal', 9),
  },
  {
    id: 'sunbeams',
    name: { en: 'Sunbeams', es: 'Rayos de sol' },
    fills: true,
    draw: (w, h) => sunbeams(w, h),
  },
  {
    id: 'gold-brain-coral',
    name: { en: 'Gold brain coral', es: 'Coral cerebro dorado' },
    draw: (s) => brainCoral(s, 'gold'),
  },
];
