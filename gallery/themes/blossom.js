/*! Blossom, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// Two boughs of cherry in flower, swaying in the top corners, with petals
// tumbling down past them. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and blossom.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="blossom.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, flower } from './blossom.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = flower(160); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, bough, flower, bunchOfFlowers, buds, petal,
// fallingPetals.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(27), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="blossom blossom-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px">${drawing}</div>`,
    n
  );
}

// Two flowering cherry boughs swaying in the top corners, petals tumbling down.
function drawScene(r, W, H) {
  // one bough (side: 'blossom-bough-r' for the one on the right, the other way round)
  const bough = (side = '') =>
    el(
      `blossom-bough ${side}`,
      { '--d': `${fx(between(r, 9, 13))}s`, '--delay': `${fx(-r() * 10)}s` },
      cherryBough(r)
    );
  let h = CHERRY;
  // soft dreamy light
  for (let i = 0; i < 5; i++) {
    const s = between(r, 26, 48);
    h += el('blossom-shape blossom-float', {
      left: `${fx(r() * 90)}%`,
      top: `${fx(20 + r() * 75)}%`,
      width: `${fx(s)}cqmin`,
      height: `${fx(s)}cqmin`,
      'border-radius': '50%',
      background: `radial-gradient(closest-side, ${tint(i % 2 ? 'accent' : 'accent-2', 9)}, transparent)`,
      '--dx': `${fx(between(r, -6, 6))}cqmin`,
      '--dy': `${fx(between(r, -6, 6))}cqmin`,
      ...timing(r, 24, 40),
    });
  }
  h += bough() + bough('blossom-bough-r');
  for (let i = 0; i < 28; i++) {
    const s = between(r, 2.6, 5.4);
    const t0 = r() * 360;
    h += drifter(
      r,
      {
        x: r() * 100,
        size: s,
        fall: [14 + (5.4 - s) * 4, 24 + (5.4 - s) * 5],
        sway: [2.6, 5.5],
        swayX: between(r, 3, 8),
        turn: [t0, t0 + between(r, 140, 300)],
        inner: 'blossom-tumble',
        op: between(r, 0.65, 0.95),
      },
      CHERRY_PETAL
    );
  }
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. A gust sweeps a
 * cloud of petals across, while flowers burst open.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.blossom-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 3);
  const layer = document.createElement('div');
  layer.className = 'blossom-win';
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

// a gust sweeps a cloud of petals across while blossoms burst open
function drawWin(r, W, H) {
  let h = '';
  for (let i = 0; i < 48; i++) {
    const s = between(r, 2.4, 5.2);
    const t0 = r() * 360;
    h += el(
      'blossom-gust',
      {
        top: `${fx(between(r, -5, 95))}%`,
        width: `${fx(s)}cqmin`,
        height: `${fx(s)}cqmin`,
        '--dy': `${fx(between(r, -30, 12))}cqh`,
        '--t': `${fx(r() * 1.9)}s`,
        '--d': `${fx(between(r, 1.4, 2.4))}s`,
      },
      el(
        'blossom-tumble',
        {
          '--sx': '1.5cqmin',
          '--r0': deg(t0),
          '--r1': deg(t0 + 320),
          '--sd': `${fx(between(r, 0.35, 0.7))}s`,
          '--sdelay': '0s',
        },
        CHERRY_PETAL
      )
    );
  }
  const across = r();
  for (let i = 0; i < 8; i++) {
    const s = between(r, 12, 24);
    h += el(
      'blossom-bloom',
      {
        // (spread about: no two on top of each other)
        left: `calc(${fx(8 + ((i * 0.618 + across) % 1) * 84)}% - ${fx(s / 2)}cqmin)`,
        top: `calc(${fx(10 + (i / 7) * 78)}% - ${fx(s / 2)}cqmin)`,
        width: `${fx(s)}cqmin`,
        height: `${fx(s)}cqmin`,
        '--t': `${fx(0.2 + r() * 1.8)}s`,
      },
      `<svg viewBox="-26 -26 52 52"><use href="#blossom-cherry" transform="rotate(${fx(r() * 72)}) scale(1.5)"/></svg>`
    );
  }
  return h;
}

// ---------------- one thing at a time ----------------

/** A cherry bough in flower, growing in from the left of a box of `w` x `h` px, swaying. Another `seed` puts its flowers another way. */
export function bough(w, h, seed = 27) {
  const s = Math.min(w / 372, h / 208);
  const top = (h - 208 * s) / 2 + 16 * s;
  return box(
    w,
    h,
    CHERRY + rocking(0, top, 400 * s, 220 * s, cherryBough(seeded(seed)), '0 5%'),
    'blossom-cut'
  );
}

/** One flower, `size` px across, turning a little from side to side. */
export const flower = (size) =>
  box(
    size,
    size,
    CHERRY +
      rocking(
        0,
        0,
        size,
        size,
        `<svg viewBox="-18 -18 36 36">${cherry('blossom-cherry', 0, 1.4, 0, 1)}</svg>`,
        '50% 50%',
        9
      )
  );

/** A bunch of flowers and buds on their stalks, in a square of `size` px. Another `seed` gives another bunch. */
export function bunchOfFlowers(size, seed = 5) {
  const [stalks, buds, flowers] = bunch(seeded(seed), 0, 0, 0, false, 3, 2, 1.1);
  const drawing = `<svg viewBox="-38 -38 76 76"><path d="${stalks}" style="${STALK}"/>${buds}${flowers}</svg>`;
  return box(size, size, CHERRY + rocking(0, 0, size, size, drawing, '50% 50%', 3));
}

/** Three buds about to open, at the tip of a twig, in a square of `size` px. */
export function buds(size) {
  let stalks = '';
  let tips = '';
  for (const [a, d, s] of [
    [-34, 25, 1.05],
    [6, 32, 1.2],
    [44, 24, 1],
  ]) {
    const [x, y] = go(0, 6, a, d);
    const [mx, my] = go(0, 6, a * 0.4, d * 0.6);
    stalks += `M0 6Q${fx(mx)} ${fx(my)} ${fx(x)} ${fx(y)}`;
    tips += cherry('blossom-bud', x, y, a, s);
  }
  const twig = limb(
    [
      [
        [-13, 47],
        [-10, 34],
        [-3, 20],
        [0, 5],
      ],
    ],
    5,
    2.4
  );
  const drawing = `<svg viewBox="-46 -43 92 92">${twig}<path d="${stalks}" style="${STALK}"/>${tips}</svg>`;
  return box(size, size, CHERRY + rocking(0, 0, size, size, drawing, '36% 98%', 2));
}

/** A loose petal, turning over in the air, in a square of `size` px. */
export const petal = (size) =>
  box(
    size,
    size,
    CHERRY + el('blossom-turning', { width: `${fx(size)}px`, height: `${fx(size)}px` }, CHERRY_PETAL)
  );

/** Petals coming down through a box of `w` x `h` px. */
export function fallingPetals(w, h, seed = 4) {
  const r = seeded(seed);
  const n = Math.round(7 + (5 * Math.max(w, h)) / Math.min(w, h));
  let out = CHERRY;
  for (let i = 0; i < n; i++) {
    const turn = r() * 360;
    out += drifter(
      r,
      {
        x: ((i * 0.618) % 1) * 92, // (spread about)
        size: between(r, 9, 17),
        y0: '-18cqmin',
        y1: 'calc(100cqh + 4cqmin)',
        fall: [8, 13],
        sway: [2.6, 5],
        swayX: between(r, 4, 9),
        turn: [turn, turn + between(r, 140, 300)],
        inner: 'blossom-tumble',
      },
      CHERRY_PETAL
    );
  }
  return box(w, h, out, 'blossom-cut');
}

// ---------------- how they're drawn ----------------

/**
 * Something drifting across the screen: it travels from --y0 to --y1 (falling
 * or rising) while it sways and turns (`inner`: blossom-sway, or blossom-tumble for
 * something that flips over as it goes). One element, two animations (see
 * .blossom-fall in blossom.css). --rs is where it rests when motion
 * is reduced.
 */
function drifter(
  r,
  { x, size, y0 = '-12cqh', y1 = '112cqh', fall, sway, swayX, turn = [0, 0], inner = 'blossom-sway', op = 1 },
  svg
) {
  const r0 = turn[0];
  const r1 = turn[1];
  return el(
    `blossom-fall ${inner}`,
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

/** A cherry petal (with its little notch), centred on 0,0, about 18 units tall. */
const PETAL = 'M0 9C-7 4-7-5-2.2-8.4L0-5.6 2.2-8.4C7-5 7 4 0 9Z';

/**
 * What Blossom's flowers are made of, once on the page for every drawing that
 * uses it: the petals' pink, a flower (blossom-cherry, about 32 units across) and a
 * bud (blossom-bud, pointing up from its stalk at 0,0).
 */
const CHERRY = (() => {
  let petals = '';
  for (let k = 0; k < 5; k++) petals += `<path d="${PETAL}" transform="rotate(${k * 72}) translate(0 -8)"/>`;
  let threads = '';
  let tips = '';
  for (let k = 0; k < 10; k++) {
    const [x, y] = go(0, 0, k * 36 + 12, k % 2 ? 6.6 : 5).map(fx);
    threads += `M0 0L${x} ${y}`;
    tips += `M${x} ${y}h0`; // (a line with no length and round ends: a dot)
  }
  return defs(
    lin('blossom-pink', [
      [0, '#fcd9e3'],
      [0.5, '#f5aec3'],
      [1, '#d95c86'],
    ]) +
      `<g id="blossom-cherry"><g style="fill:url(#blossom-pink);stroke:#df7f9e;stroke-width:.5">${petals}</g>` +
      `<path d="${threads}" style="stroke:#fff0f3;stroke-width:.6"/><path d="${tips}" style="stroke:#efa23a;stroke-width:1.9;stroke-linecap:round"/><circle r="1.7" style="fill:#c23f6d"/></g>` +
      `<g id="blossom-bud"><path d="M0 1C-5 -1.5 -4.8 -8 0 -11C4.8 -8 5 -1.5 0 1Z" style="fill:#e5769a"/><path d="M0 -11C-2.5 -7 -1.5 -3 0 1C5 -1.5 4.8 -8 0 -11Z" style="fill:#d4557f"/>` +
      `<path d="M-3 -2.6L-1 -3.4 0 -2.2 1 -3.4 3 -2.6Q2.6 1.6 0 2.2Q-2.6 1.6 -3 -2.6Z" style="fill:#8f5a63"/></g>`
  );
})();

/** The point `t` of the way (0 to 1) along a curve ([start, two points that bend it, end]), and which way it goes there: [x, y, angle]. */
function along([a, b, c, d], t) {
  const u = 1 - t;
  const [x, y] = [0, 1].map(
    (i) => u * u * u * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t * t * t * d[i]
  );
  const [dx, dy] = [0, 1].map(
    (i) => u * u * (b[i] - a[i]) + 2 * u * t * (c[i] - b[i]) + t * t * (d[i] - c[i])
  );
  return [x, y, Math.atan2(dy, dx)];
}

/** A bough or a twig along these curves (see `along`), `w0` wide at its foot and `w1` at its tip, darker underneath. */
function limb(curves, w0, w1) {
  const n = 9; // points along each curve
  const last = curves.length * n;
  let top = '';
  let bottom = '';
  let shade = '';
  for (let i = 0; i <= last; i++) {
    const c = Math.min(curves.length - 1, Math.floor(i / n));
    const [x, y, a] = along(curves[c], (i - c * n) / n);
    const w = (w0 + (w1 - w0) * (i / last)) / 2;
    const [dx, dy] = [Math.sin(a) * w, -Math.cos(a) * w];
    const to = i ? 'L' : 'M';
    top += `${to}${fx(x + dx)} ${fx(y + dy)}`;
    bottom = `L${fx(x - dx)} ${fx(y - dy)}${bottom}`;
    shade += `${to}${fx(x - dx * 0.55)} ${fx(y - dy * 0.55)}`;
  }
  return `<path d="${top}${bottom}Z" style="fill:#a5838c"/><path d="${shade}" style="stroke:#8a6771;stroke-width:${fx(w0 * 0.22)}"/>`;
}

// A cherry bough, in a 400 x 220 box: the curves of the bough itself, and of its twigs.
const BOUGH = [
  [
    [-20, 10],
    [60, 30],
    [120, 50],
    [180, 80],
  ],
  [
    [180, 80],
    [240, 110],
    [290, 120],
    [352, 156],
  ],
];

const TWIGS = [
  [
    [104, 49],
    [122, 30],
    [146, 26],
    [176, 14],
  ],
  [
    [196, 88],
    [212, 108],
    [236, 122],
    [268, 134],
  ],
  [
    [66, 34],
    [78, 56],
    [96, 68],
    [122, 82],
  ],
  [
    [262, 116],
    [280, 98],
    [302, 92],
    [330, 84],
  ],
];

// Where its flowers grow, in bunches: [curve, how far along it, how many flowers, how many buds, size].
const BUNCHES = [
  [TWIGS[0], 1, 3, 2, 0.95],
  [TWIGS[1], 1, 3, 2, 1],
  [TWIGS[2], 1, 3, 1, 0.9],
  [TWIGS[3], 1, 2, 2, 0.85],
  [BOUGH[1], 1, 3, 2, 1],
  [BOUGH[0], 0.42, 2, 1, 1.1],
  [BOUGH[0], 0.97, 3, 0, 1.2],
  [BOUGH[1], 0.46, 2, 1, 1.05],
  [TWIGS[0], 0.45, 1, 1, 0.8],
  [TWIGS[3], 0.5, 1, 1, 0.8],
];

/** One of CHERRY's drawings (blossom-cherry or blossom-bud), at (x, y), turned and sized. */
const cherry = (id, x, y, turn, size) =>
  `<use href="#${id}" transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(turn)}) scale(${fx(size)})"/>`;

/**
 * A bunch of `n` flowers and `nb` buds on their stalks, all from (x, y).
 * heading: which way they face (degrees, 0 is up); tip: at the end of a twig,
 * where they open out ahead of it instead of all round. Returns the bunch in
 * the parts it's drawn in, so that no stalk crosses another bunch's flower:
 * [stalks (a path), buds, flowers].
 */
function bunch(r, x, y, heading, tip, n, nb, size) {
  let stalks = '';
  let buds = '';
  let flowers = '';
  const from = heading - 20 + r() * 40;
  for (let i = 0; i < n + nb; i++) {
    const bud = i % 3 === 1 && i / 3 < nb;
    const a = from + (tip ? (i / (n + nb - 1) - 0.5) * 230 : (i * 360) / (n + nb) + 90);
    const d = (bud ? between(r, 17, 23) : between(r, 11, 16)) * size;
    const [px, py] = go(x, y, a, d);
    const [mx, my] = go(x, y, a + 20, d * 0.55);
    stalks += `M${fx(x)} ${fx(y)}Q${fx(mx)} ${fx(my)} ${fx(px)} ${fx(py)}`;
    if (bud) buds += cherry('blossom-bud', px, py, a, size * 0.95);
    else flowers += cherry('blossom-cherry', px, py, r() * 72, size * between(r, 0.86, 1.1));
  }
  return [stalks, buds, flowers];
}

const STALK = 'stroke:#a08a63;stroke-width:1.5';

/** A cherry bough in flower (needs CHERRY on the page), in a 400 x 220 box, growing in from its left edge. */
function cherryBough(r) {
  const wood = TWIGS.map((t) => limb([t], 4.4, 1.6)).join('') + limb(BOUGH, 9, 2.6);
  const parts = ['', '', ''];
  for (const [curve, t, n, nb, size] of BUNCHES) {
    const [x, y, way] = along(curve, t);
    bunch(r, x, y, (way * 180) / Math.PI + 90, t === 1, n, nb, size).forEach((p, i) => (parts[i] += p));
  }
  const [stalks, buds, flowers] = parts;
  return `<svg viewBox="0 0 400 220">${wood}<path d="${stalks}" style="${STALK}"/>${buds}${flowers}</svg>`;
}

/** A loose cherry petal (needs CHERRY on the page). */
const CHERRY_PETAL = `<svg viewBox="-10 -10 20 20"><path d="${PETAL}" style="fill:url(#blossom-pink)"/></svg>`;

/** A picture that sways about one point of it (`foot`, as CSS says it), `turn` degrees each way: its top left at (x, y), `w` x `h` px. */
const rocking = (x, y, w, h, drawing, foot, turn = 1.6) =>
  el(
    'blossom-rock',
    {
      left: `${fx(x)}px`,
      top: `${fx(y)}px`,
      width: `${fx(w)}px`,
      height: `${fx(h)}px`,
      'transform-origin': foot,
      '--turn': deg(turn),
    },
    drawing
  );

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
/** One of the theme's colours, this much of it (in %) and the rest see-through: tint('accent', 12) */
const tint = (name, pct) => `color-mix(in srgb, var(--${name}) ${pct}%, transparent)`;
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
/**
 * A colour gradient for <defs>, down the shape unless `way` says otherwise
 * ([x1, y1, x2, y2] in parts of the shape). stops: [offset 0-1, colour,
 * opacity (1 if left out)].
 */
function lin(id, stops, [x1, y1, x2, y2] = [0, 0, 0, 1]) {
  return `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${gradientStops(stops)}</linearGradient>`;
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
/** A point `d` away from (x, y) in direction `a` (degrees, 0 is up, clockwise). */
function go(x, y, a, d) {
  return [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];
}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="blossom ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#fff6f8, #fdf0f3 45%, #fbe2ea)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  {
    id: 'bough',
    name: { en: 'Cherry bough', es: 'Rama de cerezo' },
    fills: true,
    wide: true,
    draw: (w, h) => bough(w, h),
  },
  { id: 'flower', name: { en: 'Cherry blossom', es: 'Flor de cerezo' }, draw: (s) => flower(s) },
  { id: 'bunch', name: { en: 'Bunch of blossoms', es: 'Ramillete' }, draw: (s) => bunchOfFlowers(s) },
  {
    id: 'falling-petals',
    name: { en: 'Falling petals', es: 'Pétalos que caen' },
    fills: true,
    wide: true,
    draw: (w, h) => fallingPetals(w, h),
  },
  { id: 'petal', name: { en: 'Petal', es: 'Pétalo' }, draw: (s) => petal(s) },
  { id: 'buds', name: { en: 'Buds', es: 'Capullos' }, draw: (s) => buds(s) },
];
