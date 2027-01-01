// Backgrounds and win effects for the newest token themes: Watercolor,
// Porcelain, Seaside, Notebook, Rainy Window and Lavender. Same rules as
// js/backgrounds.js and js/backgrounds-extra.js: only transform and opacity
// animate (phones run that on the graphics chip), layouts come from a seeded
// random generator, so a theme always looks the same, and what moves is kept
// small: no screen-sized layer moves, and big static detail is drawn once.
// Styles: css/backgrounds-more.css (classes start with bm-). Their seeds are
// in EXTRA_SEEDS (js/backgrounds-extra.js).
//
// Each theme here is a design function (`name(r)`, r: the theme's seeded
// random numbers) returning the background's HTML, and a win effect
// (`nameWin(r, W, H)`: W and H the window in px) returning the extra layer's
// HTML. They're exported at the bottom (MORE_DESIGNS, MORE_WINS) and joined to
// the rest in js/backgrounds.js, which explains both and how a win plays.

import {
  fx,
  el,
  seeded,
  between,
  deg,
  pick,
  screen,
  edgeSpots,
  oval,
  view,
  lin,
  rad,
  outOfFocus,
  defs,
  mix,
  put,
  sprite,
  go,
  land,
  lumps,
  stays,
} from './bg-kit.js';

// Where things are in the design that's drawn, for its win to line up with (a
// win only plays over its own theme's background, so the design has set them).
const layout = {};

// ======================================================================
// Notebook
// ======================================================================

/**
 * A pencil line through `pts` (in a 100-unit box), a little shaky: each
 * segment is split and nudged by up to `j`, so every copy (with its own random
 * numbers) comes out slightly different, like a line drawn again by hand. Its
 * bends are rounded, and its sharp corners stay sharp.
 */
function sketch(r, pts, j = 1.4, closed = false) {
  const all = [];
  for (const p of closed ? [...pts, pts[0]] : pts) {
    const last = all[all.length - 1];
    // (points closer together than the shake would only make a tangle)
    if (!last || Math.hypot(p[0] - last[0], p[1] - last[1]) > j * 1.6) all.push(p);
  }
  const out = [];
  for (let i = 0; i < all.length - 1; i++) {
    const [x0, y0] = all[i];
    const [x1, y1] = all[i + 1];
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 9));
    // the point the line came here from, to see how sharply it turns
    const [xb, yb] = all[i - 1] || [x0, y0];
    const ahead = (x0 - xb) * (x1 - x0) + (y0 - yb) * (y1 - y0);
    const sharp = ahead < 0.6 * Math.hypot(x0 - xb, y0 - yb) * Math.hypot(x1 - x0, y1 - y0);
    for (let k = 0; k < n; k++) {
      const t = k / n;
      out.push([x0 + (x1 - x0) * t + between(r, -j, j), y0 + (y1 - y0) * t + between(r, -j, j)]);
      if (!k && i && sharp) out.push(out[out.length - 1]); // (twice, so the curve goes right to it)
    }
  }
  const [lx, ly] = all[all.length - 1];
  out.push([lx + between(r, -j, j), ly + between(r, -j, j)]);
  // smooth: a curve through the midpoints
  let d = `M${fx(out[0][0])} ${fx(out[0][1])}`;
  for (let i = 1; i < out.length - 1; i++) {
    const mx = (out[i][0] + out[i + 1][0]) / 2;
    const my = (out[i][1] + out[i + 1][1]) / 2;
    d += `Q${fx(out[i][0])} ${fx(out[i][1])} ${fx(mx)} ${fx(my)}`;
  }
  const z = out[out.length - 1];
  return d + `L${fx(z[0])} ${fx(z[1])}`;
}

/** Points round an ellipse (centre cx,cy; radii rx,ry), from angle a0, `turns` times round: n+1 points. */
const ring = (cx, cy, rx, ry, n = 24, a0 = 0, turns = 1) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = a0 + (i / n) * Math.PI * 2 * turns;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });

/** Points round the outside of some circles [x, y, radius] laid over each other, seen from (cx, cy); nothing lower than `base`. */
const roundThem = (cx, cy, circles, base = 100, n = 28) =>
  Array.from({ length: n }, (_, i) => {
    const [ux, uy] = [Math.cos((i / n) * Math.PI * 2), Math.sin((i / n) * Math.PI * 2)];
    let out = 0;
    for (const [x, y, rr] of circles) {
      const along = (x - cx) * ux + (y - cy) * uy;
      const inside = along * along - ((x - cx) ** 2 + (y - cy) ** 2 - rr * rr);
      if (inside > 0) out = Math.max(out, along + Math.sqrt(inside));
    }
    return [cx + ux * out, Math.min(base, cy + uy * out)];
  });

/** Doodles, each a list of strokes (point lists; `true` at the end closes one). */
const DOODLES = {
  // a five-pointed star, drawn in one line without lifting the pen
  star: () => {
    const p = [];
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * 4 * Math.PI) / 5;
      p.push([50 + Math.cos(a) * 42, 54 + Math.sin(a) * 42]);
    }
    return [[...p, true]];
  },
  // a spiral winding out from the middle
  spiral: () => [
    Array.from({ length: 60 }, (_, i) => [
      50 + Math.cos(i * 0.32) * i * 0.72,
      50 + Math.sin(i * 0.32) * i * 0.72,
    ]),
  ],
  // a cube in outline: its front square, then the edges of its top and side
  cube: () => [
    [[18, 36], [62, 36], [62, 80], [18, 80], true],
    [
      [38, 18],
      [82, 18],
      [82, 62],
      [62, 80],
    ],
    [
      [18, 36],
      [38, 18],
    ],
    [
      [62, 36],
      [82, 18],
    ],
  ],
  // a heart
  heart: () => [
    Array.from({ length: 33 }, (_, i) => {
      const t = (i / 32) * Math.PI * 2;
      return [
        50 + 2.6 * 16 * Math.sin(t) ** 3,
        46 - 2.6 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)),
      ];
    }),
  ],
  // an arrow curving up to the right, and its head
  arrow: () => [
    [
      [10, 80],
      [30, 50],
      [55, 40],
      [86, 22],
    ],
    [
      [66, 18],
      [86, 22],
      [78, 40],
    ],
  ],
  // a flower: a round middle with six round petals
  flower: () => {
    const s = [ring(50, 50, 10, 10, 14)];
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      s.push(ring(50 + Math.cos(a) * 27, 50 + Math.sin(a) * 27, 15, 15, 16, a));
    }
    return s;
  },
  // a lightning bolt
  bolt: () => [[[56, 6], [30, 52], [50, 52], [40, 94], [72, 40], [52, 40], [66, 6], true]],
  // a smiling face: a circle, two eyes and a curved mouth
  smiley: () => [
    ring(50, 50, 40, 40, 28),
    [
      [36, 38],
      [37, 42],
    ],
    [
      [63, 38],
      [64, 42],
    ],
    ring(50, 54, 22, 18, 10, 0.35, 0.36),
  ],
  // a cloud: four bumps over a flat bottom
  cloud: () => [
    [
      ...roundThem(
        50,
        58,
        [
          [25, 60, 15],
          [42, 44, 18],
          [65, 48, 16],
          [79, 62, 13],
          [50, 62, 20],
        ],
        74
      ),
      true,
    ],
  ],
  // a game of noughts and crosses: the grid, two crosses and a nought
  grid: () => [
    [
      [36, 10],
      [34, 90],
    ],
    [
      [64, 10],
      [66, 90],
    ],
    [
      [10, 36],
      [90, 34],
    ],
    [
      [10, 64],
      [90, 66],
    ],
    [
      [14, 14],
      [28, 28],
    ],
    [
      [28, 14],
      [14, 28],
    ],
    ring(50, 50, 9, 9, 14),
    [
      [72, 72],
      [86, 86],
    ],
    [
      [86, 72],
      [72, 86],
    ],
  ],
  // a planet with a ring round it
  planet: () => [ring(50, 50, 24, 24, 24), ring(50, 52, 46, 12, 28, -0.2)],
  // a sun: a circle with nine rays
  sun: () => {
    const s = [ring(50, 50, 18, 18, 18)];
    for (let k = 0; k < 9; k++) {
      const a = (k / 9) * Math.PI * 2;
      s.push([
        [50 + Math.cos(a) * 28, 50 + Math.sin(a) * 28],
        [50 + Math.cos(a) * 42, 50 + Math.sin(a) * 42],
      ]);
    }
    return s;
  },
  // a house with a door, a window and a chimney
  house: () => [
    [
      [14, 48],
      [50, 16],
      [86, 48],
    ],
    [
      [25, 42],
      [25, 86],
      [75, 86],
      [75, 42],
    ],
    [
      [36, 86],
      [36, 62],
      [50, 62],
      [50, 86],
    ],
    [[57, 54], [68, 54], [68, 65], [57, 65], true],
    [
      [64, 26],
      [64, 12],
      [74, 12],
      [74, 35],
    ],
  ],
  // a fish blowing bubbles
  fish: () => [
    ring(44, 54, 29, 18, 24),
    [
      [72, 50],
      [92, 36],
      [87, 54],
      [92, 72],
      [72, 58],
    ],
    ring(28, 49, 2, 2, 5),
    [
      [39, 42],
      [44, 54],
      [39, 66],
    ],
    ring(9, 36, 3.6, 3.6, 8),
    ring(16, 21, 2.6, 2.6, 7),
  ],
  // a cat's face with whiskers
  cat: () => [
    [
      [20, 44],
      [18, 14],
      [38, 28],
      [62, 28],
      [82, 14],
      [80, 44],
      [80, 60],
      [68, 77],
      [50, 83],
      [32, 77],
      [20, 60],
      true,
    ],
    [
      [36, 46],
      [36, 52],
    ],
    [
      [64, 46],
      [64, 52],
    ],
    [[46, 58], [54, 58], [50, 63], true],
    [
      [50, 63],
      [49, 69],
      [43, 72],
      [38, 69],
    ],
    [
      [49, 69],
      [56, 72],
      [61, 69],
    ],
    [
      [29, 62],
      [6, 57],
    ],
    [
      [29, 67],
      [7, 70],
    ],
    [
      [71, 62],
      [94, 57],
    ],
    [
      [71, 67],
      [93, 70],
    ],
  ],
  // a rocket taking off
  rocket: () => [
    [[50, 5], [64, 24], [67, 54], [61, 70], [39, 70], [33, 54], [36, 24], true],
    ring(50, 36, 8, 8, 12),
    [
      [34, 48],
      [18, 65],
      [20, 80],
      [38, 67],
    ],
    [
      [66, 48],
      [82, 65],
      [80, 80],
      [62, 67],
    ],
    [
      [42, 72],
      [39, 86],
      [46, 80],
      [50, 95],
      [54, 80],
      [61, 86],
      [58, 72],
    ],
  ],
  // two notes joined by a beam
  notes: () => [
    ring(28, 77, 12, 9, 12),
    ring(74, 68, 12, 9, 12),
    [
      [40, 76],
      [40, 22],
    ],
    [
      [86, 67],
      [86, 13],
    ],
    [
      [40, 22],
      [86, 13],
    ],
    [
      [40, 34],
      [86, 25],
    ],
  ],
  // a tree with a round, bumpy top
  tree: () => [
    [
      ...roundThem(50, 38, [
        [50, 20, 14],
        [68, 27, 14],
        [74, 44, 14],
        [60, 56, 13],
        [40, 56, 13],
        [26, 44, 14],
        [32, 27, 14],
      ]),
      true,
    ],
    [
      [43, 68],
      [44, 80],
      [38, 93],
      [62, 93],
      [56, 80],
      [57, 68],
    ],
    [
      [14, 93],
      [86, 93],
    ],
  ],
  // a row of four loops, as in handwriting practice
  loops: () => [
    Array.from({ length: 80 }, (_, i) => {
      const t = (i / 79) * Math.PI * 2 * 4;
      return [8 + i * 1.05 + Math.cos(t) * 9, 52 - Math.sin(t) * 16];
    }),
  ],
};

// What the doodles are coloured in with: [which of its strokes to fill, colour] each. (The others stay plain pencil.)
const CRAYONS = {
  star: [[0, '#ffd24a']],
  cube: [[0, '#8ed8cc']],
  heart: [[0, '#f26d75']],
  flower: [...[1, 2, 3, 4, 5, 6].map((k) => [k, '#f893b6']), [0, '#ffd24a']],
  bolt: [[0, '#ffc62e']],
  smiley: [[0, '#ffdc62']],
  cloud: [[0, '#b2d9f6']],
  planet: [[0, '#bba1ea']],
  sun: [[0, '#ffbb38']],
  house: [
    [1, '#ffe3a0'],
    [0, '#f07262'],
    [2, '#bd9066'],
    [3, '#94ccf2'],
  ],
  fish: [
    [1, '#ff9a55'],
    [0, '#ffb067'],
  ],
  cat: [[0, '#f8ac62']],
  rocket: [
    [4, '#ffb83e'],
    [2, '#f07262'],
    [3, '#f07262'],
    [0, '#e2e8f3'],
    [1, '#86caf4'],
  ],
  notes: [
    [0, '#6c90e6'],
    [1, '#6c90e6'],
  ],
  tree: [
    [1, '#bd9066'],
    [0, '#8fce74'],
  ],
};

/** Crayon strokes to and fro across the box round `pts` ([x, y] each), `gap` apart, as path data. */
function scribble(r, pts, gap) {
  const [xs, ys] = [pts.map((p) => p[0]), pts.map((p) => p[1])];
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys) - gap, Math.max(...ys) + gap];
  const lean = (y1 - y0) * 0.7;
  let d = '';
  for (let x = x0 - lean, up = false; x < x1 + gap; x += gap / 2, up = !up)
    d += `${d ? 'L' : 'M'}${fx(x + (up ? lean : 0) + between(r, -0.2, 0.2) * gap)} ${fx((up ? y0 : y1) + between(r, -0.3, 0.3) * gap)}`;
  return d;
}

/** A doodle's colouring in, in a 100-unit box: crayon inside its lines, more or less. */
function crayoned(r, name) {
  const strokes = DOODLES[name]();
  return (CRAYONS[name] || [])
    .map(([k, colour]) => {
      const pts = strokes[k].filter((p) => p !== true);
      const shape = `M${pts.map((p) => p.map(fx).join(' ')).join('L')}Z`;
      const id = `crayon-${name}${k}`;
      // (paper under it, or what it's drawn over would show between the strokes)
      return `<clipPath id="${id}"><path d="${shape}"/></clipPath><path d="${shape}" style="fill:#fbf9f2"/><g clip-path="url(#${id})"><path d="${shape}" style="fill:${colour};fill-opacity:.42"/><path d="${scribble(r, pts, 7.6)}" style="fill:none;stroke:${colour};stroke-opacity:.82;stroke-width:3.1;stroke-linejoin:round"/></g>`;
    })
    .join('');
}

/** One doodle, coloured in, as three shaky copies of its lines, shown one after another (the "line boil" of hand-drawn cartoons). */
function boilingDoodle(r, name, x, y, size, tilt) {
  const strokes = DOODLES[name]();
  let copies = '';
  for (let c = 0; c < 3; c++) {
    let d = '';
    for (const s of strokes) {
      const closed = s[s.length - 1] === true;
      const pts = closed ? s.slice(0, -1) : s;
      // (little things are drawn with less of a shake)
      const across = Math.max(...pts.map((p) => Math.hypot(p[0] - pts[0][0], p[1] - pts[0][1])));
      d += sketch(r, pts, Math.min(1.5, across / 7), closed);
    }
    copies += `<svg viewBox="0 0 100 100"><path d="${d}" style="fill:none;stroke:#474c5e;stroke-opacity:.62;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round"/></svg>`;
  }
  const at = {
    left: `${fx(x - size / 2)}px`,
    top: `${fx(y - size / 2)}px`,
    width: `${fx(size)}px`,
    height: `${fx(size)}px`,
    transform: `rotate(${deg(tilt)})`,
  };
  const colours = crayoned(r, name);
  return (
    (colours && el('bg-shape', at, `<svg viewBox="0 0 100 100">${colours}</svg>`)) +
    el('bm-boil', { ...at, '--delay': `${fx(-r() * 0.6)}s` }, copies)
  );
}

/** A folded paper airplane seen from above, pointing right (100 x 60 box). */
const PLANE =
  '<svg viewBox="0 0 100 60">' +
  '<path d="M96 30L8 4 30 30 8 56Z" style="fill:#5a6070;fill-opacity:.12" transform="translate(5 7)"/>' +
  '<path d="M96 30L8 4 30 30Z" style="fill:#ffffff;stroke:#8f95a6;stroke-width:1;stroke-linejoin:round"/>' +
  '<path d="M96 30L30 30 8 56Z" style="fill:#eef0f5;stroke:#8f95a6;stroke-width:1;stroke-linejoin:round"/>' +
  '<path d="M96 30L36 33 22 44Z" style="fill:#d9dce6"/>' +
  '<path d="M96 30L30 30" style="stroke:#8f95a6;stroke-width:1"/>' +
  '</svg>';

/** A gold star sticker (for the win). */
const STAR_STICKER =
  '<svg viewBox="-12 -12 24 24">' +
  '<path d="M0-10.5 3.1-3.6 10.5-3.1 4.9 1.8 6.6 9.2 0 5.3-6.6 9.2-4.9 1.8-10.5-3.1-3.1-3.6Z" style="fill:#f6c33b;stroke:#d69214;stroke-width:1.1;stroke-linejoin:round"/>' +
  '<path d="M-1.8-6.2-.6-3.4" style="stroke:#fff6c8;stroke-width:1.4;stroke-linecap:round"/>' +
  '</svg>';

/** Ruled lines `gap` px apart, from `y` px down, and the red margin `margin` px in (none at 0). */
function ruledPaper(W, H, gap, y, margin) {
  let rules = '';
  for (; y < H; y += gap) rules += `M0 ${fx(y)}H${fx(W)}`;
  return (
    `<path d="${rules}" style="stroke:#8fb8e3;stroke-opacity:.6;stroke-width:1"/>` +
    (margin
      ? `<path d="M${margin} 0V${fx(H)}M${margin + 3} 0V${fx(H)}" style="stroke:#e98585;stroke-opacity:.75;stroke-width:1"/>`
      : '')
  );
}

/** A hole punched in the paper, `hr` px from its middle to its edge: the top edge throws a shadow into it. */
const punchedHole = (cx, cy, hr) =>
  `<circle cx="${fx(cx)}" cy="${fx(cy)}" r="${fx(hr)}" style="fill:#e4decd"/>` +
  `<path d="M${fx(cx - hr)} ${fx(cy)}A${fx(hr)} ${fx(hr)} 0 0 1 ${fx(cx + hr)} ${fx(cy)}A${fx(hr * 1.12)} ${fx(hr * 1.12)} 0 0 0 ${fx(cx - hr)} ${fx(cy)}Z" style="fill:#c6bfaa"/>`;

/** The ring a coffee cup leaves: a stain darker at its rim, not quite closed. */
function coffeeRing(r, cx, cy, rr) {
  let g = `<circle cx="${fx(cx)}" cy="${fx(cy)}" r="${fx(rr)}" style="fill:#b5844e;fill-opacity:.05"/>`;
  for (let k = 0; k < 3; k++) {
    const a0 = r() * Math.PI * 2;
    const span = between(r, 1.2, 2.2) * Math.PI;
    const rk = rr * between(r, 0.96, 1.03);
    // (more than a full turn is the whole ring)
    const [from, to] = [a0, a0 + Math.min(span, Math.PI * 1.98)].map(
      (a) => `${fx(cx + Math.cos(a) * rk)} ${fx(cy + Math.sin(a) * rk)}`
    );
    g += `<path d="M${from}A${fx(rk)} ${fx(rk)} 0 ${span > Math.PI ? 1 : 0} 1 ${to}" style="fill:none;stroke:#9b6a35;stroke-opacity:${fx(between(r, 0.12, 0.22))};stroke-width:${fx(between(r, 2, 4.5) * Math.max(1, rr / 90))};stroke-linecap:round"/>`;
  }
  return g;
}

/** A pencil `len` px long and `w` px thick, lying along the x axis from its eraser at 0 to its point, with its shadow. */
function pencil(len, w) {
  const h = w / 2;
  const cut = len - w * 2.3; // where it has been sharpened to
  const outline = `M${fx(h * 0.6)} ${fx(-h)}H${fx(cut)}L${fx(len)} 0 ${fx(cut)} ${fx(h)}H${fx(h * 0.6)}Q0 ${fx(h)} 0 0 0 ${fx(-h)} ${fx(h * 0.6)} ${fx(-h)}Z`;
  /** One of the three painted sides we see, from y0 to y1 of its thickness: the paint ends in a curve. */
  const side = (y0, y1, c) =>
    `<path d="M${fx(w * 2.2)} ${fx(y0 * w)}H${fx(cut)}Q${fx(cut + w * 0.42)} ${fx(((y0 + y1) / 2) * w)} ${fx(cut)} ${fx(y1 * w)}H${fx(w * 2.2)}Z" style="fill:${c}"/>`;
  return (
    `<path d="${outline}" transform="translate(${fx(w * 0.12)} ${fx(w * 0.16)})" style="fill:#5a5040;fill-opacity:.18"/>` +
    `<path d="M${fx(cut)} ${fx(-h)}L${fx(len)} 0 ${fx(cut)} ${fx(h)}Z" style="fill:#efd4ad"/>` +
    `<path d="M${fx(cut)} ${fx(h)}L${fx(len)} 0 ${fx(cut)} ${fx(w / 6)}Z" style="fill:#dcb988"/>` +
    `<path d="M${fx(len - w * 0.75)} ${fx(-w * 0.163)}L${fx(len)} 0 ${fx(len - w * 0.75)} ${fx(w * 0.163)}Z" style="fill:#3d3f48"/>` +
    side(-0.5, -1 / 6, '#f8d36a') +
    side(-1 / 6, 1 / 6, '#f3bd2e') +
    side(1 / 6, 0.5, '#d99d1a') +
    `<path d="M${fx(w * 1.2)} ${fx(-h)}H${fx(h * 0.6)}Q0 ${fx(-h)} 0 0 0 ${fx(h)} ${fx(h * 0.6)} ${fx(h)}H${fx(w * 1.2)}Z" style="fill:#f29aa0"/>` +
    `<path d="M${fx(w * 1.2)} ${fx(h)}H${fx(h * 0.6)}Q0 ${fx(h)} 0 ${fx(w * 0.16)}H${fx(w * 1.2)}Z" style="fill:#dd7d86"/>` +
    `<rect x="${fx(w * 1.1)}" y="${fx(-h)}" width="${fx(w * 1.15)}" height="${fx(w)}" style="fill:#c3c6ce"/>` +
    `<rect x="${fx(w * 1.1)}" y="${fx(w / 6)}" width="${fx(w * 1.15)}" height="${fx(w / 3)}" style="fill:#a5a9b3"/>` +
    `<path d="M${fx(w * 1.38)} ${fx(-h)}V${fx(h)}M${fx(w * 1.68)} ${fx(-h)}V${fx(h)}M${fx(w * 1.98)} ${fx(-h)}V${fx(h)}" style="stroke:#8e929c;stroke-width:${fx(w * 0.06)}"/>`
  );
}

/** A coloured pencil `len` px long and `w` px thick, lying as `pencil` does. c: its paint, in the light, in the middle and in shade. */
function colourPencil(len, w, [lit, mid, dark]) {
  const h = w / 2;
  const cut = len - w * 2.1; // where it has been sharpened to
  /** One of the three painted sides we see, from y0 to y1 of its thickness. */
  const side = (y0, y1, c) =>
    `<path d="M0 ${fx(y0 * w)}H${fx(cut)}Q${fx(cut + w * 0.42)} ${fx(((y0 + y1) / 2) * w)} ${fx(cut)} ${fx(y1 * w)}H0Z" style="fill:${c}"/>`;
  return (
    `<path d="M0 ${fx(-h)}H${fx(cut)}L${fx(len)} 0 ${fx(cut)} ${fx(h)}H0Z" transform="translate(${fx(w * 0.12)} ${fx(w * 0.16)})" style="fill:#5a5040;fill-opacity:.18"/>` +
    `<path d="M${fx(cut)} ${fx(-h)}L${fx(len)} 0 ${fx(cut)} ${fx(h)}Z" style="fill:#f3dcb9"/><path d="M${fx(cut)} ${fx(h)}L${fx(len)} 0 ${fx(cut)} ${fx(w / 6)}Z" style="fill:#e0c094"/>` +
    `<path d="M${fx(len - w * 0.95)} ${fx(-w * 0.226)}L${fx(len)} 0 ${fx(len - w * 0.95)} ${fx(w * 0.226)}Q${fx(len - w * 0.8)} 0 ${fx(len - w * 0.95)} ${fx(-w * 0.226)}Z" style="fill:${mid}"/>` +
    side(-0.5, -1 / 6, lit) +
    side(-1 / 6, 1 / 6, mid) +
    side(1 / 6, 0.5, dark) +
    `<path d="M0 ${fx(-h)}H${fx(w * 0.5)}V${fx(h)}H0Z" style="fill:${dark}"/><path d="M${fx(w * 0.8)} ${fx(-h)}V${fx(h)}" style="stroke:#fff;stroke-opacity:.7;stroke-width:${fx(w * 0.12)}"/>`
  );
}
// The coloured pencils' paints.
const PENCIL_PAINT = {
  red: ['#f58a80', '#e2574f', '#b93d3a'],
  blue: ['#8fb4f2', '#5c87dd', '#3f63b4'],
  green: ['#9fdb8c', '#6cb95e', '#4b9345'],
  gold: ['#ffe28a', '#ffc83a', '#e09f16'],
};

/** A strip of patterned paper tape, `w` x `h`, its middle at (0, 0): torn at both ends, and a little see-through. */
function paperTape(w, h, [colour, stripe]) {
  const [x, y] = [w / 2, h / 2];
  let edge = `M${fx(-x)} ${fx(-y)}H${fx(x)}`;
  for (let k = 1; k <= 6; k++) edge += `L${fx(x - (k % 2 ? h * 0.16 : 0))} ${fx(-y + (h * k) / 6)}`;
  edge += `H${fx(-x)}`;
  for (let k = 5; k >= 0; k--) edge += `L${fx(-x + (k % 2 ? h * 0.16 : 0))} ${fx(-y + (h * k) / 6)}`;
  let stripes = '';
  for (let k = -x + h * 0.5; k < x - h * 0.9; k += h * 0.62)
    stripes += `M${fx(k)} ${fx(y)}l${fx(h * 0.55)} ${fx(-h)}h${fx(h * 0.24)}l${fx(-h * 0.55)} ${fx(h)}Z`;
  return `<path d="${edge}Z" transform="translate(1 2)" style="fill:#5a5040;fill-opacity:.12"/><path d="${edge}Z" style="fill:${colour};fill-opacity:.86"/><path d="${stripes}" style="fill:${stripe};fill-opacity:.7"/>`;
}

/** A sticky note `s` px across, taped down, one corner lifting: a to-do list of scribbles (no real words), half of it done. */
function stickyNote(r, s) {
  let note =
    `<path d="M3 5H${fx(s + 3)}V${fx(s * 0.92 + 5)}L${fx(s * 0.85 + 3)} ${fx(s + 6)}H3Z" style="fill:#7a6a2a;fill-opacity:.16"/>` +
    `<path d="M0 0H${fx(s)}V${fx(s * 0.92)}L${fx(s * 0.86)} ${fx(s)}H0Z" style="fill:#ffe98a"/>` +
    `<path d="M${fx(s)} ${fx(s * 0.92)}L${fx(s * 0.86)} ${fx(s)}L${fx(s * 0.88)} ${fx(s * 0.9)}Z" style="fill:#e9cf63"/>` +
    `<rect width="${fx(s)}" height="${fx(s * 0.16)}" style="fill:#f7dc6c"/>`;
  for (let k = 0; k < 4; k++) {
    const y = s * (0.32 + k * 0.17);
    /** A pen stroke on this line, starting `x` of the way across. */
    const pen = (d, x, up, c, w) =>
      `<path d="${d}" transform="translate(${fx(s * x)} ${fx(y - (s * up) / 110)}) scale(${+(s / 110).toFixed(4)})" style="fill:none;stroke:${c};stroke-width:${w};stroke-linecap:round;stroke-linejoin:round"/>`;
    // a box: four straight strokes that don't quite meet
    const [a, b, c, d, e] = Array.from({ length: 5 }, () => [between(r, -0.5, 0.5), between(r, -0.5, 0.5)]);
    note += pen(
      `M${fx(a[0])} ${fx(a[1])}L${fx(9 + b[0])} ${fx(b[1])} ${fx(9 + c[0])} ${fx(9 + c[1])} ${fx(d[0])} ${fx(9 + d[1])} ${fx(e[0])} ${fx(e[1] - 0.6)}`,
      0.1,
      6,
      '#5d5240',
      1.4
    );
    if (k < 2)
      note += pen(
        `M2 ${fx(4 + a[1])}Q3.6 5.6 4.6 ${fx(7.6 + b[1])}Q7 1.4 12.6 ${fx(-3 + c[1])}`,
        0.1,
        6,
        '#d8473f',
        2
      );
    // writing: a wavy line, each wave as tall as it likes
    const len = between(r, 0.4, 0.62);
    let writing = 'M0 0';
    for (let i = 1; i <= 15; i++)
      writing += `Q${fx((i - 0.5) * len * 6.5)} ${fx((i % 2 ? -1 : 1) * between(r, 3, 7.5))} ${fx(i * len * 6.5)} ${fx(between(r, -0.6, 0.6))}`;
    note += pen(writing, 0.26, 2, '#7d7256', 1.3);
  }
  return `${note}<g transform="translate(${fx(s * 0.5)} ${fx(s * 0.015)}) rotate(-4)">${paperTape(s * 0.5, s * 0.15, ['#7fcfc4', '#ffffff'])}</g>`;
}

/**
 * Notebook: a ruled page with a red margin and punched holes, doodles coloured
 * in with crayon, a coffee ring, pencils, a sticky to-do note, and paper
 * airplanes gliding over.
 */
function notebook(r) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const M = Math.min(W, H);
  const gap = Math.max(24, Math.round(M * 0.07)); // between the rules
  const margin = Math.max(44, Math.round(W * 0.13));
  const hr = Math.max(7, M * 0.026);
  const holes = [0.17, 0.5, 0.83].map((f) => ({ x: margin * 0.42, y: H * f }));
  // the pencil lies across the bottom left corner
  const lying = { x: W * 0.04, y: H * 0.955, len: M * 0.62, a: (-14 * Math.PI) / 180 };
  const thick = M * 0.045;
  const note = M * 0.3;
  const page =
    // (the lines begin a little way down the page)
    ruledPaper(W, H, gap, gap * 2.6, margin) +
    holes.map(({ x, y }) => punchedHole(x, y, hr)).join('') +
    coffeeRing(r, W * between(r, 0.78, 0.9), H * between(r, 0.88, 0.94), M * 0.16) +
    // (two coloured ones beside it: how far along they are, and which side of it)
    `<g transform="translate(${fx(lying.x)} ${fx(lying.y)}) rotate(-14)">${put(colourPencil(lying.len * 0.92, thick, PENCIL_PAINT.blue), -M * 0.09, thick * 2.5, 1)}${put(colourPencil(lying.len * 0.9, thick, PENCIL_PAINT.red), -M * 0.03, thick * 1.24, 1)}${pencil(lying.len, thick)}</g>` +
    // a sticky note near the top right
    `<g transform="translate(${fx(W - note * 1.08)} ${fx(H * 0.075)}) rotate(${fx(between(r, -6, -2))} ${fx(note / 2)} ${fx(note / 2)})">${stickyNote(r, note)}</g>`;
  let h = el('bg-glow', { background: '#fbf9f2' }) + screen(page);
  // doodles around the edges
  const size = Math.max(46, M * 0.15);
  const names = Object.keys(DOODLES);
  const order = names
    .map((n) => [r(), n])
    .sort((a, b) => a[0] - b[0])
    .map((p) => p[1]);
  const drawn = [];
  edgeSpots(r, W, H, Math.round(Math.max(9, (W * H) / (size * size * 6))), size).forEach((s, i) => {
    // (over a hole: move it along)
    for (const { x, y } of holes)
      if (Math.abs(s.y - y) < size * 0.6 + hr) s.x = Math.max(s.x, x + hr + size * 0.6);
    // (none under the sticky note or the pencil, or on top of another)
    if (s.x > W - note * 1.08 - size * 0.6 && s.y < H * 0.075 + note + size * 0.6) return;
    const [ux, uy] = [Math.cos(lying.a), Math.sin(lying.a)];
    const near = Math.max(0, Math.min(lying.len, (s.x - lying.x) * ux + (s.y - lying.y) * uy));
    if (Math.hypot(s.x - lying.x - ux * near, s.y - lying.y - uy * near) < size * 0.72) return;
    if (drawn.some((d) => Math.hypot(d.x - s.x, d.y - s.y) < size * 1.2)) return;
    drawn.push(s);
    h += boilingDoodle(
      r,
      order[i % order.length],
      s.x,
      s.y,
      size * between(r, 0.85, 1.15),
      between(r, -12, 12)
    );
  });
  // paper airplanes gliding across now and then
  for (let i = 0; i < 2; i++) {
    const s = M * between(r, 0.13, 0.17);
    const ltr = i === 0;
    const y0 = H * between(r, 0.2, 0.7);
    const y1 = y0 + H * between(r, -0.25, 0.1);
    h += el(
      'bm-plane',
      {
        left: '0',
        top: '0',
        width: `${fx(s)}px`,
        height: `${fx(s * 0.6)}px`,
        '--x0': ltr ? `${fx(-s * 1.3)}px` : `${fx(W + s * 0.3)}px`,
        '--x1': ltr ? `${fx(W + s * 0.3)}px` : `${fx(-s * 1.3)}px`,
        '--xm': `${fx(W * between(r, 0.4, 0.6))}px`,
        '--y0': `${fx(y0)}px`,
        '--ym': `${fx((y0 + y1) / 2 - H * between(r, 0.03, 0.08))}px`,
        '--y1': `${fx(y1)}px`,
        '--flip': ltr ? '1' : '-1',
        '--a0': deg(ltr ? -8 : 8),
        '--a1': deg(ltr ? 10 : -10),
        '--d': `${fx(between(r, 22, 30))}s`,
        '--delay': `${fx(-r() * 10 - i * 12)}s`,
      },
      PLANE
    );
  }
  return h;
}

/**
 * Win: the pencil draws a great star in one line and a yellow one colours it
 * in, gold star stickers are stamped on round the page, and a fleet of paper
 * airplanes takes off.
 */
function notebookWin(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const R = M * (wide ? 0.4 : 0.42);
  const [cx, cy] = [W / 2, H * (wide ? 0.46 : 0.335)];
  // the star's five points, in the order the line goes through them, with (0, 0) in its middle
  const tips = [0, 144, 288, 72, 216].map((a) => go(0, R * 0.06, a, R));
  const units = tips.map(([x, y]) => [(x / R) * 50, (y / R) * 50]); // (sketch() works in 100 units)
  const outline = `M${units.map((p) => p.map(fx).join(' ')).join('L')}Z`;
  const B = R * 1.1;
  const [DRAWN, INKED] = [1.3, 1.1]; // how long the line takes, and the colouring in (s)
  let h = sprite(
    'bg-shape',
    cx - B,
    cy - B,
    B * 2,
    B * 2,
    '-55 -55 110 110',
    `<clipPath id="crayon-great"><path d="${outline}"/></clipPath><g clip-path="url(#crayon-great)"><path class="bm-draw" pathLength="1" d="${scribble(r, units, 9.6)}" style="--t:1.55s;--d:${INKED}s;fill:none;stroke:#ffd65c;stroke-opacity:.8;stroke-width:4.3;stroke-linejoin:round"/></g>` +
      `<path class="bm-draw" pathLength="1" d="${sketch(r, units, 0.5, true)}" style="--t:.3s;--d:${DRAWN}s;fill:none;stroke:#474c5e;stroke-opacity:.8;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round"/>`
  );
  // the two pencils, each with its point where the line is
  const [long, w] = [M * 0.42, M * 0.042];
  /** One of the two pencils (`drawing`), leaning to the right, its point at (0, 0). */
  const held = (drawing) =>
    `<svg viewBox="${fx(-w)} ${fx(-long)} ${fx(long)} ${fx(long + w)}"><g transform="rotate(126) translate(${fx(-long)} 0)">${drawing}</g></svg>`;
  const box = {
    left: `${fx(cx - w)}px`,
    top: `${fx(cy - long)}px`,
    width: `${fx(long)}px`,
    height: `${fx(long + w)}px`,
  };
  const stops = {};
  [...tips, tips[0]].forEach(([x, y], i) => {
    stops[`--x${i}`] = `${fx(x)}px`;
    stops[`--y${i}`] = `${fx(y)}px`;
  });
  h += el('bm-drawer', { ...box, ...stops, '--far': `${fx(W / 2 + w * 3)}px` }, held(pencil(long, w)));
  h += el(
    'bm-crayon',
    {
      ...box,
      '--x0': `${fx(-R)}px`,
      '--y0': `${fx(R * 0.05)}px`,
      '--x1': `${fx(R)}px`,
      '--y1': `${fx(-R * 0.05)}px`,
      '--far': `${fx(W / 2 + w * 3)}px`,
    },
    `<div class="bm-scrub" style="--dx:${fx(R * 0.24)}px;--dy:${fx(-R * 0.34)}px">${held(colourPencil(long, w, PENCIL_PAINT.gold))}</div>`
  );
  // stickers
  edgeSpots(r, W, H, 10, M * 0.12).forEach((s, i) => {
    const size = M * between(r, 0.08, 0.13);
    h += el(
      'bm-stamp',
      {
        left: `${fx(s.x - size / 2)}px`,
        top: `${fx(s.y - size / 2)}px`,
        width: `${fx(size)}px`,
        height: `${fx(size)}px`,
        '--r': deg(between(r, -25, 25)),
        '--t': `${fx(0.9 + i * 0.17)}s`,
      },
      STAR_STICKER
    );
  });
  // airplanes
  for (let i = 0; i < 7; i++) {
    const s = M * between(r, 0.12, 0.18);
    const x0 = W * between(r, -0.25, 0.25);
    const y0 = H * between(r, 0.75, 1.05);
    h += el(
      'bm-launch',
      {
        left: '0',
        top: '0',
        width: `${fx(s)}px`,
        height: `${fx(s * 0.6)}px`,
        '--x0': `${fx(x0)}px`,
        '--y0': `${fx(y0)}px`,
        '--xm': `${fx(x0 + W * between(r, 0.35, 0.6))}px`,
        '--ym': `${fx(y0 - H * between(r, 0.35, 0.55))}px`,
        '--x1': `${fx(W * between(r, 1.05, 1.3))}px`,
        '--y1': `${fx(H * between(r, -0.3, 0.2))}px`,
        '--a0': deg(between(r, -40, -25)),
        '--am': deg(between(r, -30, -10)),
        '--a1': deg(between(r, -25, 5)),
        '--t': `${fx(1 + i * 0.14 + r() * 0.1)}s`,
        '--d': `${fx(between(r, 1.6, 2))}s`,
      },
      PLANE
    );
  }
  return h;
}

// ======================================================================
// Watercolor
// ======================================================================

// The paints, as [red, green, blue].
const PAINT = {
  rose: [226, 98, 128],
  peach: [242, 148, 92],
  lavender: [142, 122, 212],
  teal: [52, 160, 160],
  blue: [72, 118, 204],
  sap: [112, 164, 72],
  leaf: [58, 132, 100],
  ochre: [232, 180, 70],
};
/** A CSS colour from [r, g, b], at opacity a, darkened by `dark` (0-1). */
const rgba = ([r, g, b], a, dark = 0) =>
  `rgba(${Math.round(r * (1 - dark))},${Math.round(g * (1 - dark))},${Math.round(b * (1 - dark))},${a})`;
/** A stop of a gradient: how far along it (0-1), the paint, how dark and how strong. */
const stop = (at, paint, dark, a) =>
  `<stop offset="${at}" stop-color="${rgba(paint, 1, dark)}" stop-opacity="${a}"/>`;

/** Textured paper: specks light and dark, in a tile repeated over a W x H px box. */
function paperGrain(W, H) {
  const r = seeded(91);
  const T = 160;
  let specks = '';
  for (const [c, a, w, n] of [
    ['#78604a', 0.1, 1, 130],
    ['#78604a', 0.07, 1.8, 90],
    ['#fff', 0.7, 1.2, 130],
    ['#fff', 0.5, 2.2, 90],
  ]) {
    let d = '';
    for (let i = 0; i < n; i++) d += `M${fx(r() * T)} ${fx(r() * T)}h.1`;
    specks += `<path d="${d}" style="stroke:${c};stroke-opacity:${a};stroke-width:${w};stroke-linecap:round"/>`;
  }
  return (
    `<defs><pattern id="bm-paper" width="${T}" height="${T}" patternUnits="userSpaceOnUse">${specks}</pattern></defs>` +
    `<rect width="${fx(W)}" height="${fx(H)}" style="fill:url(#bm-paper)"/>`
  );
}

/**
 * The outline of a pool of paint round (cx, cy), rx by ry: a few slow waves
 * make it uneven (`lumps`), and many small quick ones fray its edge (`frill`).
 */
function puddle(r, cx, cy, rx, ry, lumps, frill, n) {
  const waves = [];
  for (let k = 2; k <= 6; k++) waves.push([k, (lumps * between(r, 0.35, 1)) / Math.sqrt(k - 1), r() * 7]);
  for (const k of [9, 13, 18, 24, 31]) waves.push([k, frill * between(r, 0.4, 1), r() * 7]);
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    let k = 1;
    for (const [f, high, at] of waves) k += high * Math.sin(f * a + at);
    return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k];
  });
  /** The point halfway between point i and the next (the curve passes through these). */
  const mid = (i) =>
    `${fx((pts[i % n][0] + pts[(i + 1) % n][0]) / 2)} ${fx((pts[i % n][1] + pts[(i + 1) % n][1]) / 2)}`;
  let d = `M${mid(0)}`;
  for (let i = 1; i <= n; i++) d += `Q${fx(pts[i % n][0])} ${fx(pts[i % n][1])} ${mid(i)}`;
  return d + 'Z';
}

/**
 * A wash of paint in a 100 x 100 box, R or so from its middle to its edge, as
 * it dries: thin in the middle, deeper towards its rim, with a dark line where
 * the paint gathered; a second paint bleeding into it from one side, a deeper
 * pool, a glaze over part of it, and a bloom, where a drop of water pushed the
 * paint back. `id`: a name for its gradients, different for each wash.
 */
function wash(r, id, color, second, R = 38, lumps = 0.13) {
  const [c, b] = [PAINT[color], PAINT[second]];
  const turn = r() * 7;
  /** The point `out` of the way from the middle to the edge, `a` radians round from where the second paint comes in. */
  const at = (a, out) => [50 + Math.cos(turn + a) * R * out, 50 + Math.sin(turn + a) * R * out];
  /** A soft round spot: a gradient of these stops, `rad` in radius about a point. */
  const spot = (name, [x, y], rad, stops) =>
    `<radialGradient id="${id}${name}" gradientUnits="userSpaceOnUse" cx="${fx(x)}" cy="${fx(y)}" r="${fx(rad)}">${stops}</radialGradient>`;
  const shape = puddle(r, 50, 50, R * between(r, 0.96, 1.08), R * between(r, 0.8, 0.98), lumps, 0.012, 72);
  const glaze = puddle(r, ...at(between(r, 2, 4), 0.16), R * 0.6, R * 0.52, 0.14, 0.014, 36);
  const water = at(between(r, 2, 4.2), 0.4);
  const bloom = puddle(r, ...water, R * between(r, 0.2, 0.3), R * between(r, 0.18, 0.26), 0.14, 0.04, 48);
  /** One of those outlines filled with `paint`, with a line round it: `w` wide, `a` strong and so dark. */
  const layer = (what, paint, w, a, dark) =>
    `<use href="#${id}${what}" style="fill:${paint};stroke:${rgba(c, a, dark)};stroke-width:${w};stroke-linejoin:round"/>`;
  return (
    `<defs><path id="${id}s" d="${shape}"/><path id="${id}g" d="${glaze}"/><path id="${id}w" d="${bloom}"/>` +
    spot(
      'a',
      [50, 50],
      R * 1.12,
      stop(0, c, 0, 0.2) + stop(0.55, c, 0, 0.27) + stop(0.86, c, 0, 0.38) + stop(1, c, 0.08, 0.5)
    ) +
    spot('b', at(0, 0.86), R * 1.2, stop(0, b, 0, 0.55) + stop(0.45, b, 0, 0.3) + stop(1, b, 0, 0)) +
    spot('c', at(3.8, 0.55), R * 0.84, stop(0, c, 0.12, 0.34) + stop(0.5, c, 0.06, 0.16) + stop(1, c, 0, 0)) +
    spot(
      'd',
      water,
      R * 0.3,
      stop(0, [255, 255, 255], 0, 0.5) +
        stop(0.7, [255, 255, 255], 0, 0.28) +
        stop(1, [255, 255, 255], 0, 0.04)
    ) +
    '</defs>' +
    // (the widest line is the damp paper round it, tinted a little)
    layer('s', `url(#${id}a)`, 3.2, 0.07, 0) +
    layer('s', `url(#${id}b)`, 1.5, 0.13, 0.1) +
    layer('s', `url(#${id}c)`, 0.55, 0.42, 0.22) +
    layer('g', rgba(c, 0.1, 0.05), 0.5, 0.14, 0.15) +
    layer('w', `url(#${id}d)`, 1.4, 0.09, 0.1) +
    layer('w', 'none', 0.45, 0.24, 0.2)
  );
}

/** What paintedLeaf() paints a leaf of this colour with, darker at its foot. `id`: a name for it. */
const leafPaint = (id, color) =>
  `<defs><linearGradient id="${id}" x1="0" y1="1" x2="0" y2="0">${stop(0, PAINT[color], 0.25, 0.72)}${stop(0.5, PAINT[color], 0, 0.5)}${stop(1, PAINT.sap, 0, 0.42)}</linearGradient></defs>`;

/** A leaf from (0, 0) to its tip at (0, -100), in two halves with bare paper between them. `id`: the name its leafPaint() was given. */
function paintedLeaf(r, id, color) {
  const c = PAINT[color];
  /** How wide it is, t of the way to its tip (0 to 1, as a part of its widest). */
  const wide = (t) => Math.pow(Math.sin(Math.PI * Math.pow(Math.min(t, 1), 0.78)), 0.9);
  /** One half: s is 1 for the right, -1 for the left. */
  const half = (s) => {
    const w = between(r, 26, 33);
    const pts = Array.from({ length: 13 }, (_, i) => [
      s * (1.2 + wide(i / 12) * w + between(r, -1.1, 1.1)),
      (-100 * i) / 12,
    ]);
    let d = `M${s * 0.6} 0`;
    for (let i = 1; i < 12; i++)
      d += `Q${fx(pts[i][0])} ${fx(pts[i][1])} ${fx((pts[i][0] + pts[i + 1][0]) / 2)} ${fx((pts[i][1] + pts[i + 1][1]) / 2)}`;
    return d + `L0 -100Q${s * 1.6} -50 ${s * 0.6} 0Z`;
  };
  let veins = '';
  for (const s of [-1, 1])
    for (const t of [0.2, 0.36, 0.52, 0.67]) {
      const x = wide(t + 0.12) * 21; // (three quarters of the way to the edge)
      veins += `M${s} ${fx(-100 * t)}Q${fx(s * x * 0.5)} ${fx(-100 * t - 4)} ${fx(s * x)} ${fx(-100 * t - 12)}`;
    }
  const [left, right] = [half(-1), half(1)];
  return (
    // (paper left clean under it, so what's behind doesn't show through)
    `<path d="${left}${right}" style="fill:#fbf7f1;fill-opacity:.6"/>` +
    `<path d="${left}" style="fill:url(#${id})"/><path d="${right}" style="fill:url(#${id});fill-opacity:.8"/>` +
    `<path d="${left}${right}" style="fill:none;stroke:${rgba(c, 0.5, 0.3)};stroke-width:1.1;stroke-linejoin:round"/>` +
    `<path d="${veins}" style="fill:none;stroke:${rgba(c, 0.4, 0.35)};stroke-width:.9;stroke-linecap:round"/>`
  );
}

/** A flower round (0, 0), 100 or so from its middle to its edge: five loose petals, deep where they meet, and a ring of stamens. */
function paintedFlower(r, id, color) {
  const c = PAINT[color];
  let clean = '';
  let petals = '';
  let veins = '';
  const start = r() * 72;
  for (const i of [0, 2, 4, 1, 3]) {
    /** A little to one side or the other, so no two petals match. */
    const j = () => between(r, -4, 4);
    const w = between(r, 40, 48);
    const l = between(r, 92, 104);
    const turn = ((start + i * 72 + between(r, -5, 5)) * Math.PI) / 180;
    const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
    /** A point of the petal, drawn pointing up, once it's turned to its place. */
    const at = (x, y) => `${fx(x * cos - y * sin)} ${fx(x * sin + y * cos)}`;
    const d =
      `M0 0C${at(-16 + j(), -14)} ${at(-w - 6 + j(), -l * 0.5)} ${at(-w + j(), -l * 0.78)}` +
      `C${at(-w * 0.86, -l * 1.02 + j())} ${at(-w * 0.34, -l * 1.06 + j())} ${at(j(), -l * between(r, 0.88, 0.97))}` +
      `C${at(w * 0.34, -l * 1.06 + j())} ${at(w * 0.86, -l * 1.02 + j())} ${at(w + j(), -l * 0.78)}` +
      `C${at(w + 6 + j(), -l * 0.5)} ${at(16 + j(), -14)} 0 0Z`;
    for (const x of [-0.5, -0.2, 0.12, 0.42])
      veins += `M${at(x * 14, -20)}Q${at(x * w * 0.9, -l * 0.45)} ${at(x * w * 1.3, -l * between(r, 0.62, 0.8))}`;
    clean += d;
    petals += `<path d="${d}"/>`;
  }
  let stalks = '';
  let tips = '';
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2 + r() * 0.4;
    const l = between(r, 20, 32);
    stalks += `M0 0L${fx(Math.cos(a) * l)} ${fx(Math.sin(a) * l)}`;
    tips += `M${fx(Math.cos(a) * l)} ${fx(Math.sin(a) * l)}h.1`;
  }
  return (
    `<defs><radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="108">${stop(0, c, 0.22, 0.85)}${stop(0.3, c, 0.05, 0.5)}${stop(0.72, c, 0, 0.3)}${stop(1, c, 0, 0.5)}</radialGradient></defs>` +
    // (paper left clean under it, so what's behind doesn't show through)
    `<path d="${clean}" style="fill:#fbf7f1;fill-opacity:.92"/>` +
    `<g style="fill:url(#${id});stroke:${rgba(c, 0.5, 0.2)};stroke-width:1.6">${petals}</g>` +
    `<path d="${veins}" style="fill:none;stroke:${rgba(c, 0.2, 0.25)};stroke-width:1.4;stroke-linecap:round"/>` +
    `<path d="${stalks}" style="stroke:${rgba(PAINT.ochre, 0.7, 0.35)};stroke-width:1.5;stroke-linecap:round"/><path d="${tips}" style="stroke:${rgba(PAINT.ochre, 0.95, 0.2)};stroke-width:6;stroke-linecap:round"/>` +
    `<path d="${puddle(r, 0, 0, 13, 13, 0.12, 0.03, 28)}" style="fill:${rgba(PAINT.ochre, 0.9)};stroke:${rgba(PAINT.ochre, 0.8, 0.35)};stroke-width:1.4"/>`
  );
}

/** Drops of paint of one colour, dried dark at the rim, with a glint left in each: `list` gives each one's [x, y, how far it reaches]. */
function paintDrops(r, list, color) {
  let shapes = '';
  let glints = '';
  let sum = 0;
  for (const [x, y, s] of list) {
    shapes += puddle(r, x, y, s, s * between(r, 0.88, 1.08), 0.07, 0.02, 12);
    glints += oval(x - s * 0.3, y - s * 0.32, s * 0.2, s * 0.13, -35);
    sum += s;
  }
  return (
    `<path d="${shapes}" style="fill:${rgba(PAINT[color], 0.42)};stroke:${rgba(PAINT[color], 0.6, 0.2)};stroke-width:${fx((sum / list.length) * 0.13)}"/>` +
    `<path d="${glints}" style="fill:#fff;fill-opacity:.6"/>`
  );
}

/** A spray of leaves and flowers growing out of the top left corner of an s x s px box. */
function flowerSpray(r, id, s) {
  const lean = between(r, 0.62, 0.8);
  /** The point t of the way along the stem, which bows to one side. */
  const at = (t) => {
    const bow = Math.sin(t * Math.PI) * s * 0.13;
    const far = t * s * 0.86;
    return [Math.cos(lean) * far - Math.sin(lean) * bow, Math.sin(lean) * far + Math.cos(lean) * bow];
  };
  /** Something drawn about (0, 0) in hundredths, put at (x, y), turned, `size` px to a hundred. */
  const place = (inner, [x, y], turn, size) =>
    `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(turn)}) scale(${(size / 100).toFixed(4)})">${inner}</g>`;
  /** The turn, in degrees, that points something drawn upwards along the angle a (radians). */
  const pointing = (a) => (a * 180) / Math.PI + 90;
  const line =
    'M' +
    Array.from({ length: 13 }, (_, i) =>
      at(i / 12 - 0.04)
        .map(fx)
        .join(' ')
    ).join('L');
  let g =
    leafPaint(`${id}leaf`, 'leaf') +
    leafPaint(`${id}sap`, 'sap') +
    `<path d="${line}" style="fill:none;stroke:${rgba(PAINT.leaf, 0.35, 0.1)};stroke-width:${fx(s * 0.014)};stroke-linecap:round;stroke-linejoin:round"/>` +
    `<path d="${line}" style="fill:none;stroke:${rgba(PAINT.leaf, 0.5, 0.35)};stroke-width:${fx(s * 0.005)};stroke-linecap:round;stroke-linejoin:round"/>`;
  // leaves along it, to each side by turns, smaller towards the tip, and one at the end
  for (let i = 1; i < 11; i++) {
    const t = i / 11;
    const turn = pointing(lean + (i % 2 ? 1 : -1) * between(r, 0.75, 1.15));
    const green = r() < 0.62 ? 'leaf' : 'sap';
    g += place(
      paintedLeaf(r, id + green, green),
      at(t),
      turn,
      s * (0.25 - t * 0.11) * between(r, 0.88, 1.12)
    );
  }
  g += place(paintedLeaf(r, `${id}sap`, 'sap'), at(1), pointing(lean) - 12, s * 0.07);
  // three flowers on it: how far along, the paint, how big, how far to the side
  for (const [i, [t, color, size, off]] of [
    [0.74, 'peach', 0.1, 0.02],
    [0.18, 'lavender', 0.115, -0.02],
    [0.45, 'rose', 0.15, 0.03],
  ].entries()) {
    const [x, y] = at(t);
    const spot = [x - Math.sin(lean) * off * s, y + Math.cos(lean) * off * s];
    g += place(paintedFlower(r, `${id}f${i}`, color), spot, 0, s * size);
  }
  // loose drops of paint flicked round it
  for (const [k, color] of ['blue', 'lavender', 'rose', 'teal'].entries()) {
    const drops = [k, k + 1].map((i) => {
      const far = between(r, 0.66, 1.1) * s * 0.86;
      const a = lean + (i % 2 ? 1 : -1) * between(r, 0.44, 0.62); // (clear of the flowers)
      return [Math.cos(a) * far, Math.sin(a) * far, s * between(r, 0.007, 0.017)];
    });
    g += paintDrops(r, drops, color);
  }
  return g;
}

/** A splash of paint in a 100 x 100 box: a wash with longer lobes, and drops thrown out round it. */
function splash(r, id, color, second) {
  const drops = Array.from({ length: 9 }, (_, i) => {
    const a = (i / 9) * Math.PI * 2 + r() * 0.5;
    const far = between(r, 34, 43);
    return [50 + Math.cos(a) * far, 50 + Math.sin(a) * far, between(r, 0.8, 2.6)];
  });
  return wash(r, id, color, second, 27, 0.2) + paintDrops(r, drops, color);
}

// The hummingbird, looking left, its shoulder on (0, 0): 100 from the tip of its bill to its tail.
/** One of its shapes: paper left clean under it, the paint over that, darker where it dried at the rim. */
const birdWash = (d, fill, rim) =>
  `<path d="${d}" style="fill:#fbf7f1"/><path d="${d}" style="fill:${fill};stroke:${rim};stroke-width:1.100;stroke-linejoin:round"/>`;
const HUMMINGBIRD = (() => {
  const { teal, sap, leaf, blue, rose, peach, lavender } = PAINT;
  const body =
    'M-27-14C-24-24-13-29-4-24C2-21 5-14 10-7C17 3 24 12 28 24C18 24 6 21-3 14C-11 8-16 2-18-4C-21-7-26-8-27-14Z';
  let feathers = '';
  for (const [x, y] of [
    [2, -14],
    [8, -5],
    [14, 4],
    [20, 13],
    [1, -4],
    [7, 5],
  ])
    feathers += `M${x - 3} ${y + 1}Q${x} ${y + 4.5} ${x + 4} ${y + 3}`;
  return (
    `<defs><linearGradient id="bm-back" x1="0" y1="0" x2="1" y2="1">${stop(0, sap, 0.05, 0.75)}${stop(0.45, teal, 0.05, 0.7)}${stop(1, leaf, 0.1, 0.8)}</linearGradient><linearGradient id="bm-tail" x1="0" y1="0" x2=".6" y2="1">${stop(0, blue, 0, 0.6)}${stop(1, blue, 0.35, 0.85)}</linearGradient></defs>` +
    // its tail, in three feathers
    birdWash('M17 12C24 20 28 32 28 47C21 41 14 30 11 19Z', 'url(#bm-tail)', rgba(blue, 0.6, 0.4)) +
    birdWash('M20 13C30 21 38 32 41 45C31 40 20 30 15 20Z', 'url(#bm-tail)', rgba(blue, 0.6, 0.4)) +
    birdWash('M22 12C34 18 45 26 51 38C39 35 26 28 18 20Z', 'url(#bm-tail)', rgba(blue, 0.6, 0.4)) +
    // its bill, its body, its pale front, and its throat
    `<path d="M-25-15C-36-16-46-14-56-9.500C-45-12-35-12.500-25-11.500Z" style="fill:${rgba(blue, 0.9, 0.62)}"/>` +
    birdWash(body, 'url(#bm-back)', rgba(leaf, 0.6, 0.35)) +
    birdWash(
      'M-19-5C-12-8-5-4 0 3C6 10 13 17 24 23C14 24 4 20-4 13.500C-11 8-16 2-19-5Z',
      rgba(peach, 0.3),
      rgba(peach, 0.4, 0.3)
    ) +
    birdWash(
      'M-26.500-12C-22-16-13-15-8-11C-7-5-10 0-14 1C-17-1-18.500-3-19.500-5.500C-23-7-26-9-26.500-12Z',
      rgba(rose, 0.72),
      rgba(rose, 0.7, 0.3)
    ) +
    `<path d="M-22-9.500q2 1.500 4 .3M-17-6q2 1.500 4 .3M-15-11q2 1.500 4 .3M-13.500-2.500q1.500 1 3 .2" style="fill:none;stroke:${rgba(rose, 0.8, 0.35)};stroke-width:.9;stroke-linecap:round"/><path d="${feathers}" style="fill:none;stroke:${rgba(leaf, 0.55, 0.35)};stroke-width:.9;stroke-linecap:round"/>` +
    '<circle cx="-16.500" cy="-18.500" r="2.500" style="fill:#26304a"/><circle cx="-17.300" cy="-19.300" r=".8" style="fill:#fff"/>' +
    `<path d="M-13-20.500Q-9-20-7-17.500" style="fill:none;stroke:${rgba(lavender, 0.5, 0.2)};stroke-width:1.200;stroke-linecap:round"/>`
  );
})();
/** One of its wings, growing up and back from (0, 0), as the light comes through it. */
const HUMMING_WING = (() => {
  const { lavender, blue } = PAINT;
  let quills = '';
  for (const [x, y] of [
    [42, -52],
    [44, -42],
    [40, -32],
    [33, -22],
    [24, -12],
  ])
    quills += `M4-3Q${fx(x * 0.4)} ${fx(y * 0.62)} ${x} ${y}`;
  return (
    `<path d="M-3 3C-2-14 14-44 47-60C52-50 50-38 45-32C46-24 38-17 32-17C30-9 20-3 12-4C8 2 1 6-3 3Z" style="fill:#fbf7f1;fill-opacity:.55"/>` +
    `<path d="M-3 3C-2-14 14-44 47-60C52-50 50-38 45-32C46-24 38-17 32-17C30-9 20-3 12-4C8 2 1 6-3 3Z" style="fill:${rgba(lavender, 0.34)};stroke:${rgba(blue, 0.45, 0.25)};stroke-width:1.100;stroke-linejoin:round"/>` +
    `<path d="${quills}" style="fill:none;stroke:${rgba(blue, 0.35, 0.2)};stroke-width:.9;stroke-linecap:round"/>`
  );
})();
/** The hummingbird, `size` px long, its bill's tip at (x, y), its wings beating. way: 1 to look left, -1 to look right. */
function hummingbird(x, y, size, way = 1) {
  const k = size / 100;
  /**
   * One of its wings, beating. cls: which one it is ('bm-farwing' lies behind the body), and how it
   * lies when it's up.
   */
  const beating = (cls) =>
    sprite(cls, 53 * k, 48 * k, 60 * k, 70 * k, '-6 -62 60 70', HUMMING_WING, {
      'transform-origin': `${fx(6 * k)}px ${fx(62 * k)}px`,
    });
  return el(
    'bm-hummer',
    {
      left: `${fx(x - (way > 0 ? 3 : 117) * k)}px`,
      top: `${fx(y - 100 * k)}px`,
      width: `${fx(120 * k)}px`,
      height: `${fx(170 * k)}px`,
      ...(way < 0 ? { scale: '-1 1' } : {}),
    },
    `${beating('bm-farwing')}<svg viewBox="-59 -110 120 170">${HUMMINGBIRD}</svg>${beating('bm-wing')}`
  );
}

// Paints that run into each other well: [the wash, what bleeds into it].
const WASH_COLORS = [
  ['rose', 'lavender'],
  ['blue', 'teal'],
  ['peach', 'rose'],
  ['lavender', 'blue'],
  ['teal', 'sap'],
  ['ochre', 'peach'],
  ['rose', 'peach'],
  ['blue', 'lavender'],
];

// The washes and splashes are shown without the empty margin of their box: that
// leaves a phone less to move about.
const TRIM = 0.84;
const TRIMMED = '8 8 84 84';

/**
 * Watercolor: washes of colour drifting and swelling over textured paper,
 * sprays of leaves and flowers stirring in two corners, a hummingbird at one
 * of them, and drops of paint landing and spreading.
 */
function watercolor(r) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const M = Math.min(W, H);
  let h = el('bg-glow', { background: '#fbf7f1' }) + screen(paperGrain(W, H));
  // washes of colour drifting over one another, mostly towards the edges
  const per = 2 * (W + H); // spaced evenly round the edge of the screen, a little way in
  const t0 = r();
  WASH_COLORS.forEach((paints, i) => {
    const s = M * between(r, 0.6, 0.95) * TRIM;
    let d = ((t0 + (i + between(r, -0.2, 0.2)) / 8) % 1) * per;
    let x;
    let y;
    const inset = M * 0.06;
    if (d < W) [x, y] = [d, inset];
    else if ((d -= W) < H) [x, y] = [W - inset, d];
    else if ((d -= H) < W) [x, y] = [W - d, H - inset];
    else [x, y] = [inset, H - (d - W)];
    h += el(
      'bm-wash',
      {
        left: `${fx(x - s / 2)}px`,
        top: `${fx(y - s / 2)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        // (slower or shorter than this and it can't be seen moving on a phone)
        '--dx': `${fx((i % 2 ? 1 : -1) * between(r, 8, 15))}vmin`,
        '--dy': `${fx((i % 4 < 2 ? 1 : -1) * between(r, 8, 15))}vmin`,
        '--s1': fx(between(r, 1.1, 1.24)),
        '--r1': deg((i % 3 ? 1 : -1) * between(r, 10, 24)),
        '--d': `${fx(between(r, 11, 18))}s`,
        '--delay': `${fx(-r() * 18)}s`,
      },
      `<svg viewBox="${TRIMMED}">${wash(r, `bm-p${i}`, ...paints)}</svg>`
    );
  });
  // drops of paint that land and spread, one after another (over the washes, under the sprays)
  const wide = W > H * 1.15;
  const drops = wide
    ? [
        [0.1, 0.62],
        [0.9, 0.3],
        [0.24, 0.9],
        [0.7, 0.93],
      ]
    : [
        [0.2, 0.56],
        [0.84, 0.6],
        [0.1, 0.92],
        [0.6, 0.53],
      ];
  drops.forEach(([x, y], i) => {
    const s = M * between(r, 0.3, 0.42) * TRIM;
    h += el(
      'bm-bloom',
      {
        left: `${fx(W * x - s / 2)}px`,
        top: `${fx(H * y - s / 2)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        '--r': deg(r() * 360),
        '--d': `${drops.length * 3}s`,
        '--delay': `${i * 3 + 1}s`,
      },
      `<svg viewBox="${TRIMMED}">${splash(r, `bm-q${i}`, ...WASH_COLORS[(i * 2 + 1) % 8])}</svg>`
    );
  });
  // sprays of leaves and flowers in two corners, stirring about the corner
  // each grows from
  const ss = M * 0.78;
  const size = { width: `${fx(ss)}px`, height: `${fx(ss)}px` };
  /** Spray number `i`, growing out of the top left corner of its box (the second one's box is turned round). */
  const spray = (i) => `<svg viewBox="0 0 ${fx(ss)} ${fx(ss)}">${flowerSpray(r, `bm-y${i}`, ss)}</svg>`;
  return (
    h +
    el('bm-spray', { left: '0', top: '0', ...size }, spray(0)) +
    el('bm-spray', { right: '0', bottom: '0', ...size, '--at': '180deg', '--d': '8.5s' }, spray(1)) +
    // the hummingbird, on its way to the flower nearest the tip
    hummingbird(...(wide ? [W * 0.275, H * 0.36] : [W * 0.6, H * 0.12]), M * (wide ? 0.2 : 0.23))
  );
}

/**
 * Win: splashes of paint bloom out across the paper, flicking drops as they
 * go, and each one dries into a flower. A hummingbird comes by to see.
 */
function watercolorWin(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  let h = '';
  // [x, y (parts of the screen), how big the flower is (of M), its paint, what bleeds into it]
  const blooms = wide
    ? [
        [0.36, 0.26, 0.27, 'rose', 'lavender'],
        [0.62, 0.52, 0.31, 'lavender', 'blue'],
        [0.17, 0.72, 0.29, 'peach', 'rose'],
        [0.84, 0.24, 0.25, 'blue', 'lavender'],
        [0.4, 0.82, 0.24, 'ochre', 'peach'],
        [0.7, 0.86, 0.19, 'rose', 'peach'],
      ]
    : [
        [0.72, 0.2, 0.3, 'lavender', 'blue'],
        [0.2, 0.36, 0.32, 'rose', 'lavender'],
        [0.68, 0.47, 0.28, 'peach', 'rose'],
        [0.24, 0.62, 0.27, 'blue', 'lavender'],
        [0.8, 0.7, 0.24, 'ochre', 'peach'],
        [0.36, 0.85, 0.3, 'rose', 'peach'],
      ];
  blooms.forEach(([px, py, size, color, second], i) => {
    const t = i * 0.25;
    const [x, y] = [W * px, H * py];
    const s = M * size * 2.1 * TRIM;
    h += el(
      'bm-splash',
      {
        left: `${fx(x - s / 2)}px`,
        top: `${fx(y - s / 2)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        '--r': deg(r() * 360),
        '--t': `${fx(t)}s`,
      },
      `<svg viewBox="${TRIMMED}">${splash(r, `bm-z${i}`, color, second)}</svg>`
    );
    for (let k = 0; k < 3; k++) {
      const a = ((k + r()) / 3) * Math.PI * 2;
      const far = s * between(r, 0.5, 0.75);
      const d = M * between(r, 0.014, 0.032);
      h += el('bm-drop', {
        left: `${fx(x - d / 2)}px`,
        top: `${fx(y - d / 2)}px`,
        width: `${fx(d)}px`,
        height: `${fx(d)}px`,
        background: rgba(PAINT[color], 0.6),
        '--x': `${fx(Math.cos(a) * far)}px`,
        '--y': `${fx(Math.sin(a) * far)}px`,
        '--t': `${fx(t + 0.1)}s`,
      });
    }
    // the flower, on two leaves
    const q = M * size;
    const lean = r() * 360;
    h += el(
      'bm-flower',
      {
        left: `${fx(x - q / 2)}px`,
        top: `${fx(y - q / 2)}px`,
        width: `${fx(q)}px`,
        height: `${fx(q)}px`,
        '--r': deg((i % 2 ? 1 : -1) * between(r, 40, 80)),
        '--t': `${fx(t + 0.35)}s`,
      },
      `<svg viewBox="-125 -125 250 250">${leafPaint(`bm-u${i}`, i % 2 ? 'sap' : 'leaf')}<g transform="rotate(${fx(lean)})"><g transform="translate(0 -38) scale(.86)">${paintedLeaf(r, `bm-u${i}`, 'leaf')}</g><g transform="rotate(${fx(between(r, 130, 190))}) translate(0 -38) scale(.8)">${paintedLeaf(r, `bm-u${i}`, 'leaf')}</g></g><g transform="scale(.92)">${paintedFlower(r, `bm-v${i}`, color)}</g></svg>`
    );
  });
  // the hummingbird: it darts in, stops at a flower and is off again
  const [bx, by] = wide ? [0.665, 0.48] : [0.79, 0.455];
  h += el(
    'bm-visit',
    {
      left: `${fx(W * bx)}px`,
      top: `${fx(H * by)}px`,
      '--x0': `${fx(W * 0.7)}px`,
      '--y0': `${fx(-H * 0.3)}px`,
      '--x1': `${fx(-W * 1.1)}px`,
      '--y1': `${fx(-H * 0.45)}px`,
    },
    hummingbird(0, 0, M * 0.26)
  );
  return h;
}

// ======================================================================
// Porcelain
// ======================================================================

const COBALT = { deep: '#1b3a8a', mid: '#2f5bb5', light: '#7f9dd6', pale: '#c3d2ee', wash: '#e3ebf8' };
const BRUSH = `stroke:${COBALT.deep};stroke-linecap:round;stroke-linejoin:round`;
/** A shape painted in one of the blues (c; none: only its outline), with an outline `w` wide in deep blue. */
const paint = (d, c, w = 1.4) =>
  `<path d="${d}" style="fill:${c ? COBALT[c] : 'none'};${BRUSH};stroke-width:${w}"/>`;
/** Painted without an outline: a wash. */
const washed = (d, c) => `<path d="${d}" style="fill:${COBALT[c]}"/>`;

/** A windmill's four sails about (0, 0), 40 long: each a frame of lattice beside its pole. */
const MILL_SAILS =
  [0, 90, 180, 270]
    .map(
      (a) =>
        `<g transform="rotate(${a})">${washed('M1-9H10V-39H1Z', 'pale')}${paint('M0 0V-40M1-9H10V-39H1M1-16.500H10M1-24H10M1-31.500H10M5.500-9V-39', '', 1.1)}</g>`
    )
    .join('') + `<circle r="2.600" style="fill:${COBALT.deep}"/>`;
/** A windmill without its sails, its foot at (0, 0) and the sails' middle at (0, -48). */
const MILL =
  washed('M-15 0L-9-44H9L15 0Z', 'light') +
  washed('M2 0L3-44H9L15 0Z', 'mid') +
  paint('M-15 0L-9-44H9L15 0Z') +
  paint('M-10-44C-10-55-4-59 0-59C6-59 10-54 11-44Z', 'mid') +
  paint('M-21-17H21L18-13H-18ZM-18-17V-22M-11-17V-22M11-17V-22M18-17V-22M-20-22H20', 'pale', 1.1) +
  paint('M-4 0V-9C-4-12 4-12 4-9V0ZM-2.500-28H2.500V-34H-2.500Z', 'deep', 0.8);

/** A cottage, its foot at (0, 0), 34 across, with smoke from its chimney. */
const COTTAGE =
  paint('M-14 0V-13H15V0Z', 'wash') +
  paint('M-18-12L-11-26H12L19-12Z', 'mid') +
  paint('M5-26V-32H9V-26', 'pale', 1.1) +
  paint('M-9 0V-8H-4V0M1-9H5V-5H1ZM8-9H12V-5H8Z', 'light', 0.9) +
  paint('M7-35C4-39 11-41 8-46', '', 0.9);

/** A round tree, its foot at (0, 0), 26 tall. */
const TREE =
  paint('M0 0V-12', '', 1.8) +
  washed(
    'M0-27C6-28 9-24 8.500-20C12-17 10-10 5-10.500C2-8-3-8-5-10.500C-10-10-12-17-8.500-20C-9-24-5-28 0-27Z',
    'light'
  ) +
  paint(
    'M0-27C6-28 9-24 8.500-20C12-17 10-10 5-10.500C2-8-3-8-5-10.500C-10-10-12-17-8.500-20C-9-24-5-28 0-27ZM-3-21C-1-23 2-23 3-21M-2-15C1-17 4-17 5-15',
    '',
    1
  );

/** A sailing barge on its waterline at (0, 0), 44 across. */
const BARGE =
  paint('M-3-2V-42M-3-41L18-8H-3M-6-38L-19-10H-6Z', '', 1.2) +
  washed('M-2-39L17-9H-2Z', 'pale') +
  washed('M-6-37L-18-11H-6Z', 'wash') +
  paint('M-2-39L17-9H-2ZM-6-37L-18-11H-6Z', '', 1.1) +
  paint('M-3-42C2-46 6-42 10-45L9-41C5-39 1-42-3-40Z', 'mid', 0.8) +
  paint('M-22-6C-10-3 10-3 22-8L18 0H-18Z', 'mid', 1.2);

/** A tulip on its stem, its foot at (0, 0), 40 tall. */
const TULIP =
  paint('M0 0C1-9-1-16 0-24', '', 1.8) +
  paint('M0-2C-9-6-13-14-11-23C-4-18 0-11 0-2ZM0-4C8-8 11-14 10-21C4-17 0-11 0-4Z', 'light', 1.1) +
  paint('M-8-38C-9-28-5-23 0-23C5-23 9-28 8-38C5-34 3-33 0-40C-3-33-5-34-8-38Z', 'mid', 1.2) +
  paint('M0-40C-3-34-3-28 0-23C3-28 3-34 0-40Z', 'light', 0.9);

/** What's painted on the tiles, each in a 100-unit box. */
const TILE_MOTIFS = [
  // a windmill on its mound, with birds
  washed('M18 78C34 68 66 68 84 78C66 84 34 84 18 78Z', 'pale') +
    paint('M14 79C34 68 66 68 86 79M24 84C34 81 40 86 50 83S66 81 76 84', '', 1.2) +
    put(MILL, 50, 75, 0.86) +
    `<g transform="translate(50 33.700) rotate(24) scale(.7)">${MILL_SAILS}</g>` +
    paint('M15 34Q18 30 20 34Q22 30 25 34M78 24Q80 21 82 24Q84 21 86 24', '', 1.1),
  // three tulips in a jug
  put(TULIP, 50, 60, 0.95) +
    `<g transform="translate(46 60) rotate(-34) scale(.8)">${TULIP}</g><g transform="translate(54 60) rotate(34) scale(.8)">${TULIP}</g>` +
    paint(
      'M40 56H60C58 61 66 66 66 74C66 82 60 86 56 87H44C40 86 34 82 34 74C34 66 42 61 40 56Z',
      'wash',
      1.5
    ) +
    washed('M37 70H63C64 74 63 77 61 79H39C37 77 36 74 37 70Z', 'mid') +
    paint('M36 70H64M38 79H62M41 60H59', '', 1.1) +
    `<path d="M41 74.500Q44 71 47 74.500T53 74.500T59 74.500" style="fill:none;stroke:${COBALT.wash};stroke-width:1.300"/>`,
  // a tall ship under full sail
  paint('M31 62V22M50 64V14M68 61V25M82 58L68 44', '', 1.5) +
    [
      'M22 26Q31 22 40 26Q43 34 40 41Q31 37 22 41Q26 34 22 26Z',
      'M23 44Q31 40 40 44Q43 51 40 57Q31 53 23 57Q26 50 23 44Z',
      'M39 19Q50 15 61 19Q64 28 61 36Q50 32 39 36Q43 28 39 19Z',
      'M39 39Q50 35 61 39Q64 48 61 56Q50 52 39 56Q43 48 39 39Z',
      'M60 29Q68 25 76 29Q79 36 76 42Q68 38 60 42Q63 36 60 29Z',
      'M61 45Q68 41 75 45Q77 51 75 56Q68 53 61 56Q63 50 61 45Z',
    ]
      .map((d, i) => paint(d, i % 2 ? 'pale' : 'wash', 1.2))
      .join('') +
    paint(
      'M31 22C35 19 38 22 42 19V23C38 26 35 23 31 25ZM50 14C54 11 57 14 61 11V15C57 18 54 15 50 17ZM68 25C71 22 74 25 77 22V26C74 28 71 26 68 28Z',
      'mid',
      0.8
    ) +
    paint('M17 60C24 65 34 64 42 65H70C78 64 82 60 87 55L82 74C78 79 30 80 24 75Z', 'mid', 1.4) +
    `<path d="M25 69H82" style="stroke:${COBALT.pale};stroke-width:1.400;stroke-dasharray:2.500 3.500"/>` +
    paint(
      'M10 82C15 78 21 78 26 82S37 86 42 82 53 78 58 82 69 86 74 82 85 78 90 82M20 88C25 85 30 85 35 88S45 91 50 88 60 85 65 88 74 90 78 88',
      '',
      1.3
    ),
  // a bird on a branch in blossom
  paint('M12 72C30 62 56 70 88 54M60 65C66 58 66 52 74 48M30 67C26 60 27 54 22 50', '', 1.8) +
    paint(
      'M34 60C33 46 42 38 53 39C57 31 68 32 70 40L77 42.500L69 45C68 56 55 64 43 62L24 76L31 64Z',
      'light',
      1.4
    ) +
    washed('M52 41C58 40 63 43 68 45C67 54 56 62 45 61C53 57 55 49 52 41Z', 'wash') +
    paint('M37 53C43 46 51 47 55 53C49 58 42 58 37 53ZM40 53C45 51 50 52 54 54', 'mid', 1) +
    `<circle cx="63.500" cy="39.500" r="1.700" style="fill:${COBALT.deep}"/>` +
    [
      [76, 46, 1],
      [21, 47, 0.9],
      [84, 56, 0.75],
      [15, 72, 0.7],
    ]
      .map(
        ([x, y, k]) =>
          `<g transform="translate(${x} ${y}) scale(${k})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cy="-4" rx="3" ry="4" transform="rotate(${a})" style="fill:${COBALT.pale};${BRUSH};stroke-width:.9"/>`).join('')}<circle r="1.700" style="fill:${COBALT.deep}"/></g>`
      )
      .join(''),
  // a heron among reeds
  paint('M10 82C16 79 22 79 27 82S38 85 43 82 54 79 59 82 70 85 75 82 86 79 90 82', '', 1.3) +
    paint('M47 62V80M54 62L56 80', '', 1.5) +
    paint('M76 82C74 62 79 46 78 28M82 82C81 68 86 56 87 44M20 82C22 66 17 54 19 42', '', 1.3) +
    paint(
      'M78 28C75 24 75 17 78 14C81 17 81 24 78 28ZM87 44C84.500 40 84.500 34 87 31C89.500 34 89.500 40 87 44ZM19 42C16.500 38 16.500 32 19 29C21.500 32 21.500 38 19 42Z',
      'mid',
      1
    ) +
    paint(
      'M36 44C40 34 34 28 40 21C44 17 50 20 49 24C47 29 42 31 45 38C54 40 66 48 72 62C62 60 54 66 46 63C38 60 34 53 36 44Z',
      'wash',
      1.4
    ) +
    paint('M46 42C56 44 66 50 71 61C62 59 52 58 46 42Z', 'light', 1.1) +
    paint('M41 21L25 26L42 25Z', 'mid', 1) +
    paint('M48 20C53 17 56 18 60 16', '', 1.2) +
    `<circle cx="43.500" cy="22.500" r="1.200" style="fill:${COBALT.deep}"/>`,
  // a fish leaping
  paint(
    'M10 80C16 75 22 75 28 80S40 85 46 80 58 75 64 80 76 85 82 80 90 77 92 78M18 88C24 84 30 84 35 88S46 91 51 88 62 84 67 88 76 90 80 88',
    '',
    1.4
  ) +
    paint(
      'M27 66C22 44 36 26 58 26C68 26 76 31 80 38C74 44 68 45 62 44C50 43 42 50 40 62L46 74L34 70L22 76Z',
      'light',
      1.5
    ) +
    washed('M80 38C74 44 68 45 62 44C50 43 42 50 40 62C35 56 42 38 62 38C69 38 75 38 80 38Z', 'wash') +
    paint(
      'M66 29C64 34 64 39 66 43M44 30C46 22 54 18 60 20C58 22 58 24 58 26M56 45C56 50 60 53 64 52C62 49 62 47 62 44',
      '',
      1.2
    ) +
    paint(
      'M38 40Q42 40 42 44M46 34Q50 34 50 38M54 31Q57 32 57 36M34 49Q38 49 38 53M43 45Q46 44 47 42',
      '',
      1
    ) +
    `<circle cx="72" cy="35.500" r="1.900" style="fill:${COBALT.deep}"/>` +
    paint('M52 62C51 66 53 67 54 64ZM62 58C61 62 63 63 64 60ZM18 60C17 64 19 65 20 62Z', 'mid', 0.8),
  // a cottage under a tree
  washed('M12 78C32 70 68 70 88 78C68 84 32 84 12 78Z', 'pale') +
    paint('M10 79C32 70 68 70 90 79M20 85C32 82 40 87 52 84S70 82 80 85', '', 1.2) +
    put(TREE, 72, 77, 1.75) +
    put(COTTAGE, 41, 77, 1.35) +
    paint('M18 34Q21 30 23 34Q25 30 28 34', '', 1.1),
];
/** What's painted in a tile's corner, at (0, 0) and 24 along each side: a curling leaf, for the four of them to make a flower where tiles meet. */
const TILE_CORNER =
  paint('M0 0C10 1 17 5 21 13C15 12 12 13 13 21C5 17 1 10 0 0Z', 'mid', 1.1) +
  `<path d="M3 3L10 10" style="stroke:${COBALT.pale};stroke-width:1.300;stroke-linecap:round"/><circle cx="18" cy="18" r="1.700" style="fill:${COBALT.mid}"/>`;

/** One tile, T px across, its corner at (0, 0): its motif in a ring, and its four corners. */
const paintedTile = (T, motif) => {
  const k = T / 100;
  return (
    `<g transform="scale(${fx(k)})"><circle cx="50" cy="50" r="42" style="fill:none;stroke:${COBALT.light};stroke-opacity:.7;stroke-width:1.200"/>` +
    [
      [0, 0, 0],
      [100, 0, 90],
      [100, 100, 180],
      [0, 100, 270],
    ]
      .map(
        ([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a}) translate(3 3)">${TILE_CORNER}</g>`
      )
      .join('') +
    `<g transform="translate(14.500 13.500) scale(.71)">${TILE_MOTIFS[motif % TILE_MOTIFS.length]}</g></g>`
  );
};

/** A peony seen from the front, `s` from its middle to its edge: rings of round petals, each ring's in the gaps of the last. */
function peony(x, y, s) {
  let g = '';
  for (const [i, [k, n, fill]] of [
    [1, 9, COBALT.pale],
    [0.74, 8, COBALT.light],
    [0.47, 6, COBALT.mid],
  ].entries()) {
    let d = '';
    let creases = '';
    /** A point `out` of the way to this ring's edge, `turn` petals round. */
    const at = (turn, out) => {
      const a = ((turn + i / 2) / n) * Math.PI * 2;
      return `${fx(x + Math.cos(a) * s * k * out)} ${fx(y + Math.sin(a) * s * k * out)}`;
    };
    for (let p = 0; p < n; p++) {
      d += `${p ? '' : `M${at(0, 0.84)}`}C${at(p - 0.06, 1.08)} ${at(p + 0.3, 1.1)} ${at(p + 0.5, 1)}C${at(p + 0.7, 1.1)} ${at(p + 1.06, 1.08)} ${at(p + 1, 0.84)}`;
      creases += `M${at(p + 1, 0.84)}Q${at(p + 0.96, 0.72)} ${at(p + 1, 0.6)}`;
    }
    g += `<path d="${d}Z" style="fill:${fill};${BRUSH};stroke-width:1.4"/><path d="${creases}" style="fill:none;${BRUSH};stroke-width:1"/>`;
  }
  return g + `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(s * 0.15)}" style="fill:${COBALT.deep}"/>`;
}

/** A pointed leaf at (x, y), turned `a` radians, `len` long. */
function porcelainLeaf(x, y, a, len) {
  const w = len * 0.38;
  return (
    `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx((a * 180) / Math.PI)})">` +
    `<path d="M0 0C${fx(len * 0.3)} ${fx(-w)} ${fx(len * 0.75)} ${fx(-w * 0.8)} ${fx(len)} 0 ${fx(len * 0.75)} ${fx(w * 0.8)} ${fx(len * 0.3)} ${fx(w)} 0 0Z" style="fill:${COBALT.light};${BRUSH};stroke-width:1.4"/>` +
    `<path d="M${fx(len * 0.08)} 0Q${fx(len * 0.5)} ${fx(-w * 0.12)} ${fx(len * 0.88)} 0" style="fill:none;${BRUSH};stroke-width:1"/></g>`
  );
}

/** A vine climbing the side of the screen at about `x0`, with tendrils, leaves and peonies. */
function vine(r, x0, H, M, dir) {
  const pts = [];
  const amp = M * 0.035;
  const steps = 14;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    pts.push([x0 + Math.sin(t * Math.PI * 3 + dir) * amp * dir, H * (1.02 - t * 1.06)]);
  }
  let d = `M${fx(pts[0][0])} ${fx(pts[0][1])}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2;
    const my = (pts[i][1] + pts[i + 1][1]) / 2;
    d += `Q${fx(pts[i][0])} ${fx(pts[i][1])} ${fx(mx)} ${fx(my)}`;
  }
  let g = `<path d="${d}" style="fill:none;${BRUSH};stroke-width:${fx(M * 0.008)}"/>`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i];
    const out = (i % 2 ? 1 : -1) * dir;
    // a tendril, growing up out of the vine on the side away from the leaf and curling in on itself
    let sp = '';
    const tr = M * between(r, 0.025, 0.04);
    for (let k = 0; k <= 30; k++) {
      const a = 0.9 + (k / 30) * Math.PI * 3;
      const rr = tr * Math.pow(1 - k / 34, 1.3);
      sp += `${k ? 'L' : 'M'}${fx(x - out * tr * (0.62 - Math.cos(a) * (rr / tr)))} ${fx(y - tr * 0.78 + Math.sin(a) * rr)}`;
    }
    g += `<path d="${sp}" style="fill:none;${BRUSH};stroke-width:1.2"/>`;
    g += porcelainLeaf(
      x,
      y,
      out > 0 ? -0.5 + between(r, -0.3, 0.3) : Math.PI + 0.5 + between(r, -0.3, 0.3),
      M * between(r, 0.07, 0.1)
    );
    if (i % 4 === 2) g += peony(x + out * M * 0.07, y - M * 0.04, M * between(r, 0.055, 0.075));
  }
  return g;
}

/** A swallow in flight, facing right (its wings in a layer of their own, so that they can beat): a long forked tail, and a pale breast. */
const SWALLOW_BODY =
  '<svg viewBox="-50 -30 100 60">' +
  `<path d="M38-2L31-5C28-9.500 20-10 14-7.500C2-6-12-3.500-23-1.500C-32-4-41-8-50-13C-45-6-39-1-32 2C-37 5-42 9-47 14.500C-38 11-30 7.500-22 5.500C-8 9 9 8.500 19 4.500C26 2.500 31 .5 33-1Z" style="fill:${COBALT.deep}"/>` +
  `<path d="M31-1.500C24-1.500 20 1 14 2.500C2 5-10 4.800-22 4C-8 8 9 7.600 18.500 3.800C24 2 29 .3 31-1.500Z" style="fill:#f3f6fb"/><path d="M31-2C28-.2 24 .8 20 .6C21-2 24-4 28-4.200Z" style="fill:${COBALT.mid}"/><circle cx="27.500" cy="-5" r="1.300" style="fill:#f3f6fb"/>` +
  '</svg>';
const SWALLOW_WINGS =
  '<svg viewBox="-50 -30 100 60">' +
  // the far wing, then the near one with its feathers
  `<path d="M16-6C18-15 14-25 4-30C6-23 5-14 6-5Z" style="fill:${COBALT.mid}"/>` +
  `<path d="M12-3C10-13 0-23-26-29.500C-20-24-17-21-13-19C-15-18.500-17-18.500-19-19C-14-14-11-9-9-1.500C-2 1 6 .5 12-3Z" style="fill:${COBALT.deep}"/>` +
  `<path d="M7-5C2-13-6-19-15-23.500M3-4C-1-10-6-15-11-18M-2-3C-4-7-7-10.500-10-13" style="fill:none;stroke:${COBALT.light};stroke-width:1.200;stroke-linecap:round"/>` +
  '</svg>';

/** The rim along the top, `W` px across: a band of blue, a row of scallops with curls, and a line. */
function scallopedRim(W, M) {
  const rimY = M * 0.035;
  const sc = M * 0.08; // how wide a scallop is
  let scallops = '';
  for (let x = -sc / 2; x < W + sc; x += sc) {
    scallops += `<path d="M${fx(x)} ${fx(rimY)}Q${fx(x + sc / 2)} ${fx(rimY + sc * 0.9)} ${fx(x + sc)} ${fx(rimY)}" style="fill:${COBALT.pale};${BRUSH};stroke-width:1.3"/>`;
    scallops += `<path d="M${fx(x + sc * 0.5)} ${fx(rimY + sc * 0.5)}c${fx(-sc * 0.12)} 0 ${fx(-sc * 0.14)} ${fx(-sc * 0.18)} 0 ${fx(-sc * 0.2)}" style="fill:none;${BRUSH};stroke-width:1.2"/>`;
  }
  return (
    `<rect width="${fx(W)}" height="${fx(rimY)}" style="fill:${COBALT.mid}"/>` +
    scallops +
    `<path d="M0 ${fx(rimY + sc * 0.95)}H${fx(W)}" style="${BRUSH};stroke-width:1"/>`
  );
}

/** The picture painted on the plate, in a circle of 100 about (0, 0): a canal with a windmill, a cottage and barges, clouds over it and tulips in front. (The mill's sails turn, so they're apart: see millSails.) */
const CANAL =
  `<circle r="100" style="fill:#fbfdff"/>` +
  washed(
    'M-74-46A9 9 0 0 1-62-56A14 14 0 0 1-36-61A11 11 0 0 1-19-52A7 7 0 0 1-18-43H-70A5 5 0 0 1-74-46ZM40-70A8 8 0 0 1 51-77A12 12 0 0 1 71-80L78-62H42Z',
    'wash'
  ) +
  paint(
    'M-74-46A9 9 0 0 1-62-56A14 14 0 0 1-36-61A11 11 0 0 1-19-52A7 7 0 0 1-18-43M-58-48A8 8 0 0 1-46-52M40-68A8 8 0 0 1 50-77A12 12 0 0 1 72-80',
    '',
    1
  ) +
  // the far bank: trees and a church
  washed('M-100 12C-92 4-84 6-78 8C-72 0-62 2-58 8C-50 2-42 4-38 9C-28 4-16 6-8 10L20 12V18H-100Z', 'pale') +
  washed('M-30 13V-6L-25.500-24L-21-6V2H-6V13Z', 'light') +
  paint('M-30 13V-6L-25.500-24L-21-6V13M-31-6H-20M-21 2H-8L-6 8', '', 0.9) +
  washed('M-100 17H100V100H-100Z', 'wash') +
  paint('M-100 17H100', '', 1) +
  // the near bank, on the right
  washed('M-16 31C2 21 40 19 100 18V58C74 50 60 40 34 39C10 39-6 37-16 31Z', 'pale') +
  paint(
    'M-16 31C2 21 40 19 100 18M-16 31C-6 37 10 39 34 39C60 40 74 50 100 58M8 30C12 28 16 31 20 29M52 34C58 32 62 36 68 34M80 44C84 42 88 45 92 43',
    '',
    1
  ) +
  put(TREE, 86, 26, 1.4) +
  put(TREE, 70, 24, 1) +
  put(COTTAGE, 9, 28, 0.95) +
  put(MILL, 45, 30, 1.15) +
  put(BARGE, -55, 36, 1.05) +
  put(BARGE, -84, 21, 0.45) +
  // ripples, and a swan
  paint(
    'M-96 27H-86M-40 24H-30M-92 48H-74M-66 42H-42M-34 47H-24M-14 45H2M-84 60H-66M16 48H30M-52 57H-38M-24 60H-4M44 56H60M8 62H22M-70 72H-56M30 68H48M70 66H84',
    '',
    0.9
  ) +
  washed('M-12 62C-14 56-10 54-9 58C-8 61-4 58 1 57C5 56 8 60 4 64C0 68-10 68-12 62Z', 'wash') +
  paint(
    'M-14 60C-16 54-14 50-11 50C-7 51-10 56-9 59C-8 62-3 58 2 57C8 56 9 62 4 65C-1 68-11 68-13 62M-14.500 52L-17 53',
    '',
    1
  ) +
  // tulips along the bottom
  [
    [-62, 92, 0.72, -10],
    [-46, 99, 0.86, 6],
    [-29, 104, 0.92, -5],
    [-10, 107, 1, 5],
    [9, 107, 0.95, -6],
    [27, 104, 0.9, 6],
    [44, 99, 0.84, -6],
    [60, 92, 0.72, 10],
  ]
    .map(([x, y, k, a]) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">${TULIP}</g>`)
    .join('');

/** A plate, its rim R from (cx, cy): a band of lattice with a peony in each of six panels, and the canal in the middle. solid (0 to 1): how strong its paint is. */
function chinaPlate(cx, cy, R, solid) {
  const q = R / 100;
  /** A point so far out (100 is the rim) and `a` degrees round. */
  const at = (out, a) => go(0, 0, a, out).map(fx).join(' ');
  let [lattice, dots, panels] = ['', '', ''];
  const N = 72;
  for (let k = 0; k < N; k++) {
    const a = (k * 360) / N;
    for (const s of [-1, 1]) lattice += `M${at(72, a)}L${at(83.5, a + s * 5)}L${at(95, a)}`;
    if (k % 2) dots += oval(...go(0, 0, a, 83.5), 0.9, 0.9);
  }
  const wide = 19; // how far each way a panel goes round (degrees)
  for (let k = 0; k < 6; k++) {
    const a = k * 60;
    panels +=
      `<path d="M${at(72, a - wide)}A72 72 0 0 1 ${at(72, a + wide)}Q${at(77, a + wide - 2)} ${at(83.5, a + wide + 4)}Q${at(90, a + wide - 2)} ${at(95, a + wide)}A95 95 0 0 0 ${at(95, a - wide)}Q${at(90, a - wide + 2)} ${at(83.5, a - wide - 4)}Q${at(77, a - wide + 2)} ${at(72, a - wide)}Z" style="fill:#fbfdff;stroke:${COBALT.deep};stroke-width:1"/>` +
      `<g transform="rotate(${a}) translate(0 -83.500)">` +
      [-1, 1]
        .map(
          (s) =>
            `<g transform="scale(${s} 1)">${paint('M5 1C11-7 19-6 24-2M14-5C16-10 21-9 21-6', '', 0.9)}${paint('M7 2C11-3 17-2 21 3C16 6 10 6 7 2ZM21-2C22-6 26-7 29-5C28-1 24 1 21-2Z', 'light', 0.8)}</g>`
        )
        .join('') +
      `${put(peony(0, 0, 44), 0, 0, 0.19)}</g>`;
  }
  return (
    // its shadow on the wall, its glaze, and the light in its well
    `<ellipse cx="${fx(cx + R * 0.02)}" cy="${fx(cy + R * 0.05)}" rx="${fx(R * 1.03)}" ry="${fx(R * 1.03)}" style="fill:url(#bm-plateshade)"/><g transform="translate(${fx(cx)} ${fx(cy)}) scale(${fx(q)})"><circle r="100" style="fill:#fcfdff"/>` +
    `<g style="opacity:${solid}"><circle r="98.500" style="fill:none;stroke:${COBALT.mid};stroke-width:2.200"/><circle r="95" style="fill:none;stroke:${COBALT.deep};stroke-width:.8"/>` +
    `<path d="${lattice}" style="fill:none;stroke:${COBALT.light};stroke-width:.8"/><path d="${dots}" style="fill:${COBALT.mid}"/>${panels}` +
    `<circle r="72" style="fill:none;stroke:${COBALT.deep};stroke-width:1"/><circle r="69.500" style="fill:none;stroke:${COBALT.mid};stroke-width:2"/><g clip-path="url(#bm-well)">${put(CANAL, 0, 0, 0.68)}</g></g>` +
    `<circle r="70.500" style="fill:none;stroke:url(#bm-wellshade);stroke-width:7"/></g>`
  );
}
/** What a page with a plate on it needs: the plate's shadows, and the edge of its picture. */
const platePaint = () =>
  rad('bm-plateshade', [
    [0.86, '#27437f', 0.3],
    [1, '#27437f', 0],
  ]) +
  lin(
    'bm-wellshade',
    [
      [0.1, '#27437f', 0.2],
      [0.5, '#27437f', 0],
      [0.9, '#ffffff', 0.9],
    ],
    [0.2, 0, 0.8, 1]
  ) +
  '<clipPath id="bm-well"><circle r="68"/></clipPath>';
/**
 * The sails of the mill on a plate whose rim is R from (cx, cy), going round once in `secs`. solid:
 * how strong they are; cls: the class that turns them.
 */
const millSails = (cx, cy, R, solid, secs, cls = 'bm-sails') => {
  const k = (R / 100) * 0.68 * 1.15;
  const s = k * 84;
  return sprite(
    cls,
    cx + R * 0.0068 * 45 - s / 2,
    cy + R * 0.0068 * (30 - 48 * 1.15) - s / 2,
    s,
    s,
    '-42 -42 84 84',
    `<g style="opacity:${solid}">${MILL_SAILS}</g>`,
    { '--d': `${secs}s` }
  );
};

/** A wall of tiles from `top` down to `H`: `n` across `W` px, each painted. */
function tileWall(W, H, top, n) {
  const T = W / n;
  const rows = Math.ceil((H - top) / T - 0.01);
  let tiles = `<rect x="0" y="${fx(top)}" width="${fx(W)}" height="${fx(H - top)}" style="fill:#f8fafd"/>`;
  let [grout, light] = ['', ''];
  for (let row = 0; row < rows; row++) {
    const y = top + row * T;
    grout += `M0 ${fx(y)}H${fx(W)}`;
    for (let c = 0; c < n; c++) {
      tiles += `<g transform="translate(${fx(c * T)} ${fx(y)})">${paintedTile(T, c + row * 3)}</g>`;
      light += `M${fx((c + 0.03) * T)} ${fx(y + T * 0.93)}V${fx(y + T * 0.03)}H${fx((c + 0.93) * T)}`;
    }
  }
  for (let c = 0; c <= n; c++) grout += `M${fx(c * T)} ${fx(top)}V${fx(H)}`;
  return `${tiles}<path d="${grout}" style="stroke:#a9b8d3;stroke-width:${fx(T * 0.018)}"/><path d="${light}" style="fill:none;stroke:#fff;stroke-width:${fx(T * 0.012)}"/>`;
}

/**
 * Porcelain: a blue-and-white plate hung on a glazed wall, with a canal and a
 * windmill painted on it, whose sails turn; a scalloped rim, vines, a band of
 * painted tiles, a glint and swallows.
 */
function porcelain(r) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const M = Math.min(W, H);
  // how many tiles go across the bottom, and how far down they start (a row and a bit)
  const n = Math.max(3, Math.round(W / (M * 0.24)));
  const top = H - (W / n) * 1.25;
  // the plate fits between the rim and the tiles
  const under = M * 0.111;
  const R = Math.min(W * 0.41, H * 0.36, (top - under) * 0.48);
  const climb = Math.min(M * 0.1, W / 2 - R - M * 0.045); // (how far in the vines are: beside the plate)
  const [cx, cy] = [W / 2, Math.min(H * 0.42, (under + top) / 2)];
  const FAINT = 0.42; // (its paint is pale: it hangs behind the crossword)
  layout.porcelain = { cx, cy, R, top, n };
  const art =
    `<defs>${platePaint()}</defs>` +
    scallopedRim(W, M) +
    chinaPlate(cx, cy, R, FAINT) +
    // vines climbing both sides
    vine(r, climb, H, M, 1) +
    vine(r, W - climb, H, M, -1) +
    tileWall(W, H, top, n) +
    `<path d="M0 ${fx(top - 4)}H${fx(W)}" style="${BRUSH};stroke-width:2"/>`;
  let h =
    el('bg-glow', { background: 'radial-gradient(ellipse at 50% 40%, #f7f9fe, #eaf0f9 60%, #dbe4f2)' }) +
    screen(art) +
    millSails(cx, cy, R, FAINT, 24);
  // a glint of light gliding across the glaze now and then
  h += el('bm-glint', { '--d': '22s' });
  // swallows
  for (let i = 0; i < 3; i++) {
    const s = M * between(r, 0.11, 0.15);
    const ltr = i !== 1;
    const y0 = H * between(r, 0.12, 0.55);
    const y1 = y0 + H * between(r, -0.18, 0.12);
    h += el(
      'bm-swallow',
      {
        left: '0',
        top: '0',
        width: `${fx(s)}px`,
        height: `${fx(s * 0.6)}px`,
        '--x0': ltr ? `${fx(-s * 1.4)}px` : `${fx(W + s * 0.4)}px`,
        '--x1': ltr ? `${fx(W + s * 0.4)}px` : `${fx(-s * 1.4)}px`,
        '--xm': `${fx(W * between(r, 0.35, 0.65))}px`,
        '--y0': `${fx(y0)}px`,
        '--ym': `${fx(Math.min(y0, y1) - H * between(r, 0.04, 0.1))}px`,
        '--y1': `${fx(y1)}px`,
        '--flip': ltr ? '1' : '-1',
        '--d': `${fx(between(r, 16, 24))}s`,
        '--delay': `${fx(-r() * 8 - i * 7)}s`,
        '--fd': `${fx(between(r, 0.3, 0.42))}s`,
      },
      SWALLOW_BODY + `<div class="bm-wings">${SWALLOW_WINGS}</div>`
    );
  }
  return h;
}

/**
 * Win: the painting comes to life: the plate's colours grow strong (but not so
 * strong that the words over them can't be read) and its windmill whirls, gold
 * runs round its rim and through the tiles, peonies open round the edges, and
 * swallows burst out.
 */
function porcelainWin(r, W, H) {
  const M = Math.min(W, H);
  const { cx, cy, R, top, n } = layout.porcelain;
  /** A picture 2 * q px across with its middle on the plate's, drawn about (0, 0). */
  const onPlate = (cls, q, inner, vars) =>
    sprite(cls, cx - q, cy - q, q * 2, q * 2, `${fx(-q)} ${fx(-q)} ${fx(q * 2)} ${fx(q * 2)}`, inner, vars);
  let h = onPlate('bm-ink', R * 1.09, chinaPlate(0, 0, R, 0.74), { '--d': '3.9s' });
  h += millSails(cx, cy, R, 0.74, 0.9, 'bm-whirl');
  // gold round the rim and round the picture, with light running along it
  const gold = lin('bm-gold', [
    [0, '#9c7224'],
    [0.42, '#e2b957'],
    [0.5, '#fff3c9'],
    [0.58, '#e2b957'],
    [1, '#9c7224'],
  ]);
  h += onPlate(
    'bm-gild',
    R * 1.02,
    `<defs>${gold}</defs><circle r="${fx(R * 0.985)}" style="fill:none;stroke:url(#bm-gold);stroke-width:${fx(R * 0.032)}"/><circle r="${fx(R * 0.708)}" style="fill:none;stroke:url(#bm-gold);stroke-width:${fx(R * 0.026)}"/>`
  );
  // and through the tiles
  const T = W / n;
  let gilt = '';
  for (let c = 0; c < n; c++)
    gilt += `<circle cx="${fx((c + 0.5) * T)}" cy="${fx(T / 2)}" r="${fx(T * 0.42)}"/>`;
  for (let c = 0; c <= n; c++)
    for (const y of [0, T])
      gilt += `<path d="M0 ${fx(-T * 0.16)}Q0 0 ${fx(T * 0.16)} 0Q0 0 0 ${fx(T * 0.16)}Q0 0 ${fx(-T * 0.16)} 0Q0 0 0 ${fx(-T * 0.16)}Z" transform="translate(${fx(c * T)} ${fx(y)})" style="fill:#d9ab45"/>`;
  h += sprite(
    'bm-ink',
    0,
    top,
    W,
    H - top,
    `0 0 ${fx(W)} ${fx(H - top)}`,
    `<g style="fill:none;stroke:#d9ab45;stroke-width:${fx(T * 0.022)}">${gilt}</g>`,
    { '--d': '3s', '--t': '.7s' }
  );
  // peonies opening all round the edges
  const inset = M * 0.1;
  const down = top - inset * 2;
  for (let i = 0; i < 8; i++) {
    const s = M * between(r, 0.13, 0.19);
    const x = i % 2 ? W - inset : inset;
    const y = inset * 1.3 + down * (((i >> 1) + between(r, 0.2, 0.8)) / 4);
    h += sprite(
      'bm-bud',
      x + M * between(r, -0.03, 0.03) - s / 2,
      y - s / 2,
      s,
      s,
      '-50 -50 100 100',
      `${peony(0, 0, 44)}<circle r="7" style="fill:#e2b957"/>`,
      { '--t': `${fx(0.3 + ((i * 5) % 8) * 0.15)}s` }
    );
  }
  // swallows bursting out from the plate
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + r() * 0.4;
    const s = M * between(r, 0.1, 0.14);
    const ltr = Math.cos(a) >= 0;
    h += el(
      'bm-burst',
      {
        left: `${fx(cx - s / 2)}px`,
        top: `${fx(cy - s * 0.3)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s * 0.6)}px`,
        '--x': `${fx(Math.cos(a) * Math.max(W, H) * 0.75)}px`,
        '--y': `${fx(Math.sin(a) * Math.max(W, H) * 0.75)}px`,
        '--flip': ltr ? '1' : '-1',
        '--t': `${fx(0.8 + r() * 0.5)}s`,
        '--fd': '0.22s',
      },
      SWALLOW_BODY + `<div class="bm-wings">${SWALLOW_WINGS}</div>`
    );
  }
  return h;
}

// ======================================================================
// Seaside
// ======================================================================

// What lies on the sand, each in a 100 x 100 box: its outline (d), used for its shadow too, and its picture (art).

/** A scallop shell: a fan of ribs with a wavy edge, its hinge at the bottom. */
const SCALLOP = (() => {
  const n = 9; // ribs
  /** A point on the fan: t (0 to 1) of the way across it, k of the way out to its edge. */
  const at = (t, k) => {
    const a = (t - 0.5) * 2.3;
    const out = (70 - 14 * Math.pow(Math.abs(t - 0.5) * 2, 2)) * k;
    return `${fx(50 + Math.sin(a) * out)} ${fx(80 - Math.cos(a) * out)}`;
  };
  let d = `M50 88L${at(0, 0.95)}`;
  let ribs = '';
  for (let i = 0; i < n; i++) {
    d += `Q${at((i + 0.5) / n, 1.16)} ${at((i + 1) / n, i === n - 1 ? 0.95 : 1)}`;
    if (i) ribs += `M50 86L${at(i / n, 0.98)}`;
  }
  d += 'Z';
  /** A band across the fan, where the shell stopped growing for a while, k of the way out. */
  const growth = (k) => 'M' + Array.from({ length: 17 }, (_, i) => at(0.04 + (i / 16) * 0.92, k)).join('L');
  return {
    d,
    art:
      `<path d="M36 90 40 78H60L64 90Q50 95 36 90Z" style="fill:#e8b39a;stroke:#d08f70;stroke-width:2;stroke-linejoin:round"/>` +
      `<path d="${d}" style="fill:#f8d3bd;stroke:#d08f70;stroke-width:2;stroke-linejoin:round"/>` +
      `<path d="${growth(0.52)}${growth(0.78)}" style="fill:none;stroke:#f0b394;stroke-width:6;stroke-opacity:.55;stroke-linejoin:round"/>` +
      `<path d="${ribs}" style="stroke:#dfa084;stroke-width:1.8;stroke-linecap:round"/>`,
  };
})();
/** A whelk: turns getting smaller up to a point, and the opening its owner lived in. */
const WHELK = (() => {
  const body =
    'M23 55C22 41 36 34 51 35 67 36 79 45 78 59 77 74 62 82 57 95 53 98 47 97 45 93 44 82 25 74 23 55Z';
  const line = 'stroke:#c29a6c;stroke-width:2;stroke-linejoin:round';
  /** One turn of the spire: its middle, and half its width and height. */
  const turn = (y, w, h) =>
    `M${50 - w} ${y + 1}C${50 - w} ${y - h} ${50 - w * 0.4} ${y - h * 1.2} ${50 + w * 0.1} ${y - h}C${50 + w * 0.8} ${y - h * 0.8} ${50 + w} ${y - 2} ${50 + w} ${y + 2}C${50 + w * 0.8} ${y + h * 1.3} ${50 - w * 0.8} ${y + h * 1.2} ${50 - w} ${y + 1}Z`;
  // each part and the stripes on it, from the tip down
  const parts = [
    [turn(9, 5, 5), ''],
    [turn(17, 11, 7), 'M42.6 17Q50 21.6 57.6 18.6'],
    [turn(28, 18, 9), 'M36 28Q49 35.4 64.4 30.4'],
    [body, 'M28.6 48Q37 55.6 48 57M27.6 62Q37 70 46 71'],
  ];
  return {
    d: parts.map(([d]) => d).join(''),
    art:
      parts
        .map(
          ([d, stripes]) =>
            `<path d="${d}" style="fill:#f6e8cf"/><path d="${stripes}" style="fill:none;stroke:#dfb685;stroke-width:4.5;stroke-linecap:round"/><path d="${d}" style="fill:none;${line}"/>`
        )
        .join('') +
      `<path d="M53 54C61 46 73 49 72 59 71 71 59 78 54 90 48 80 45 64 53 54Z" style="fill:#e9b493;${line}"/>` +
      '<path d="M57 57C62 52 68 54 67 61 66 68 60 72 56 79 53 71 52 63 57 57Z" style="fill:#c98766"/>',
  };
})();
/** A sand dollar, with the flower of five petals on its back. */
const SAND_DOLLAR = {
  d: 'M50 10A40 40 0 1 1 50 90 40 40 0 1 1 50 10Z',
  art:
    '<circle cx="50" cy="50" r="40" style="fill:#f0e8d9;stroke:#cdbf9f;stroke-width:2"/><circle cx="50" cy="50" r="34" style="fill:none;stroke:#fbf6ec;stroke-width:3"/>' +
    [0, 72, 144, 216, 288]
      .map(
        (a) =>
          `<g transform="rotate(${a} 50 50)"><path d="M50 47C44 40 44 28 50 20 56 28 56 40 50 47Z" style="fill:#ddd0b5;stroke:#c4b48f;stroke-width:1.2"/><path d="M50 72V79" style="stroke:#c4b48f;stroke-width:3.4;stroke-linecap:round"/></g>`
      )
      .join('') +
    '<circle cx="50" cy="50" r="2.6" style="fill:#b9a77f"/>',
};
/** A starfish: five round-ended arms, none quite straight, with rows of bumps. */
const STARFISH = (() => {
  let d = '';
  let bumps = '';
  const bend = [3, -6, 5, -3, 6];
  /** A point at `turn` arms round (and `by` degrees more), `out` from the middle. */
  const at = (turn, out, by = 0) => {
    const a = -Math.PI / 2 + turn * Math.PI * 0.4 + (by * Math.PI) / 180;
    return [fx(50 + Math.cos(a) * out), fx(52 + Math.sin(a) * out)];
  };
  for (let k = 0; k < 5; k++) {
    d += `${k ? 'L' : 'M'}${at(k - 0.5, 15).join(' ')}Q${at(k - 0.22, 19, bend[k] * 0.4).join(' ')} ${at(k - 0.014, 40, bend[k]).join(' ')}L${at(k + 0.014, 40, bend[k]).join(' ')}Q${at(k + 0.22, 19, bend[k] * 0.4).join(' ')} ${at(k + 0.5, 15).join(' ')}`;
    for (const [i, out] of [9, 17, 25, 33, 40].entries()) {
      const [x, y] = at(k, out, (bend[k] * out) / 40);
      bumps += `<circle cx="${x}" cy="${y}" r="${fx(2.6 - i * 0.28)}"/>`;
    }
  }
  d += 'Z';
  return {
    d,
    art:
      `<path d="${d}" style="fill:#cf6a3a;stroke:#cf6a3a;stroke-width:11;stroke-linejoin:round"/>` +
      `<path d="${d}" style="fill:#f0915d;stroke:#f0915d;stroke-width:7;stroke-linejoin:round"/>` +
      `<g style="fill:#fbcb98">${bumps}<circle cx="50" cy="52" r="3"/></g>`,
  };
})();
/** A pebble in colour c, with a shine. */
const PEBBLE = (c) => ({
  d: 'M16 54C15 40 32 28 52 28 72 28 85 40 84 52 83 68 66 77 48 76 30 75 17 67 16 54Z',
  art: `<path d="M16 54C15 40 32 28 52 28 72 28 85 40 84 52 83 68 66 77 48 76 30 75 17 67 16 54Z" style="fill:${c}"/><path d="M27 46C32 38 44 34 56 35 60 36 60 41 55 42 46 43 39 45 34 50 29 54 24 51 27 46Z" style="fill:#fff;fill-opacity:.32"/>`,
});

/** One of these lying on the sand: its middle at (x, y), `size` px across, turned, with its shadow down and to the right. */
function lying({ d, art }, x, y, size, turn) {
  /** The same turn and size at a place a little way off. */
  const at = (by) =>
    `translate(${fx(x + by)} ${fx(y + by)}) rotate(${fx(turn)}) scale(${+(size / 100).toFixed(4)}) translate(-50 -50)`;
  return (
    `<path d="${d}" transform="${at(size * 0.045)}" style="opacity:.22;fill:#8a6a3c;stroke:#8a6a3c;stroke-width:4;stroke-linejoin:round"/>` +
    `<g transform="${at(0)}">${art}</g>`
  );
}

/** A gull from above, gliding, with its shadow on the sand below. */
const GULL = (() => {
  const wing = 'M0-9C8-12 16-17 25-16 37-15 49-9 58 1 48-2 38-3 28-1 18 1 10 5 4 9L0 9Z';
  const body =
    'M0-24C4-24 5.4-21 5.2-18 6.6-13 7.4-6 6.6 1 6 8 4.4 12 3.4 15L6.6 25Q0 28-6.6 25L-3.4 15C-4.4 12-6 8-6.6 1-7.4-6-6.6-13-5.2-18-5.4-21-4-24 0-24Z';
  /** Both wings: the one that's drawn (`inner`), and the same one mirrored. */
  const both = (inner) => `${inner}<g transform="scale(-1 1)">${inner}</g>`;
  return (
    '<svg viewBox="-60 -40 120 80">' +
    // its shadow, always down and to the right on the sand whichever way it flies (--shx, --shy)
    `<g style="opacity:.16;fill:#8a6a3c;transform:translate(var(--shx), var(--shy))">${both(`<path d="${wing}"/>`)}<path d="${body}"/></g>` +
    both(
      `<path d="${wing}" style="fill:#c9d1dc"/>` +
        '<path d="M58 1C49-7 45-11 39-13.4 41-9 41.6-5 41-2.6 47-2.6 53-1.2 58 1Z" style="fill:#3b3f48"/><circle cx="51" cy="-3.6" r="1.3" style="fill:#fff"/>' +
        // the white edge at the back of the wing
        '<path d="M41-1.8C36-2.2 32-1.6 28-.4 19 2 11 6 4 9.4" style="fill:none;stroke:#fff;stroke-width:2.6"/>'
    ) +
    `<path d="${body}" style="fill:#fdfdff"/>` +
    '<path d="M-5.6-9C-3-13 3-13 5.6-9 7-3 6 6 3 11 1 13-1 13-3 11-6 6-7-3-5.6-9Z" style="fill:#c9d1dc"/>' +
    '<path d="M-1.6-23.4 0-30 1.6-23.4Z" style="fill:#f2b33d"/><path d="M-3.4-20.4h.1M3.4-20.4h.1" style="stroke:#3b3f48;stroke-width:1.7;stroke-linecap:round"/>' +
    '</svg>'
  );
})();

/** A bottle with a message in it, lying on its side, about (0, 0), 110 across. */
const BOTTLE =
  '<path d="M-44-15C-50-14-50 14-44 15H14C24 14 27 6 36 5.500H48V-5.500H36C27-6 24-14 14-15Z" transform="translate(4 6)" style="fill:#5a6a4a;fill-opacity:.25"/>' +
  '<path d="M-44-15C-50-14-50 14-44 15H14C24 14 27 6 36 5.500H48V-5.500H36C27-6 24-14 14-15Z" style="fill:#a8dcc0"/><path d="M-37-7C-40-6-40 7-37 8L6 9C9 8 9-7 6-8Z" style="fill:#fff6df"/><path d="M6-8C9-7 9 8 6 9C3 8 3-7 6-8Z" style="fill:#e3cfa4"/><path d="M-20-7.500V8.500" style="stroke:#e8604f;stroke-width:3.500"/>' +
  '<path d="M-44-15C-50-14-50 14-44 15H14C24 14 27 6 36 5.500H48V-5.500H36C27-6 24-14 14-15Z" style="fill:#7fc9a4;fill-opacity:.35;stroke:#5aa583;stroke-width:1.800"/><path d="M-40-10.500H10M36-3H45" style="stroke:#fff;stroke-opacity:.75;stroke-width:2.600;stroke-linecap:round"/><path d="M47-6.500H57V6.500H47Z" style="fill:#c98f55"/><path d="M47 1H57V6.500H47Z" style="fill:#a87238"/>';

/** A crab from above, about (0, 0), 100 across: everything but its legs. */
const CRAB =
  '<path d="M-25-12C-34-18-40-26-38-36C-35-42-27-42-24-37L-30-32L-22-31C-20-25-20-19-19-14ZM25-12C34-18 40-26 38-36C35-42 27-42 24-37L30-32L22-31C20-25 20-19 19-14Z" style="fill:#e8604f;stroke:#c2432f;stroke-width:1.500;stroke-linejoin:round"/>' +
  '<path d="M-31-4C-30-19-15-24 0-24C15-24 30-19 31-4C31 10 16 20 0 20C-16 20-31 10-31-4Z" style="fill:#c2432f"/><path d="M-31-6C-30-20-15-25 0-25C15-25 30-20 31-6C30 7 16 16 0 16C-16 16-30 7-31-6Z" style="fill:#ee7360"/><path d="M-22-12C-14-19-4-20 4-19" style="fill:none;stroke:#ffb09c;stroke-width:4;stroke-linecap:round"/><path d="M-12 4q12 7 24 0" style="fill:none;stroke:#c2432f;stroke-width:1.800;stroke-linecap:round"/>' +
  '<path d="M-8-23V-30M8-23V-30" style="stroke:#c2432f;stroke-width:3"/><circle cx="-8" cy="-32" r="5" style="fill:#fff"/><circle cx="8" cy="-32" r="5" style="fill:#fff"/><circle cx="-8" cy="-33" r="2.600" style="fill:#2c1a1e"/><circle cx="8" cy="-33" r="2.600" style="fill:#2c1a1e"/>';
/** Its legs, two on each side in each of two sets, which step by turns. */
const CRAB_LEGS = [
  'M-26-2L-42-10L-50-2M-20 12L-34 22L-36 32M26 4L44 4L51 14M12 16L22 28L20 36',
  'M-27 4L-44 4L-51 14M-12 16L-22 28L-20 36M26-2L42-10L50-2M20 12L34 22L36 32',
];
/** A crab scuttling sideways along the sand from (x, y), `size` px across, as far as `far` px and back. */
function crab(x, y, size, far, secs) {
  const at = ['-54 -48 108 90', { left: '0', top: '0', width: '100%', height: '100%' }];
  /** One set of its legs. */
  const legs = (d, delay) =>
    el(
      'bm-legs',
      { '--delay': `${delay}s` },
      `<svg viewBox="${at[0]}"><path d="${d}" style="fill:none;stroke:#d9503d;stroke-width:4.500;stroke-linecap:round;stroke-linejoin:round"/></svg>`
    );
  return el(
    'bm-scuttle',
    {
      left: `${fx(x)}px`,
      top: `${fx(y)}px`,
      width: `${fx(size)}px`,
      height: `${fx((size * 90) / 108)}px`,
      '--far': `${fx(far)}px`,
      '--d': `${secs}s`,
    },
    `<svg viewBox="${at[0]}"><ellipse cx="6" cy="8" rx="42" ry="26" style="fill:#8a6a3c;fill-opacity:.25"/></svg>${legs(CRAB_LEGS[0], 0)}${legs(CRAB_LEGS[1], -0.15)}<svg viewBox="${at[0]}">${CRAB}</svg>`
  );
}

/** A turtle from above, its head to the top, about (0, 0), 100 long: its back flippers and tail, its front flippers, its shell and head. tones: [skin, its spots, shell, the shell's plates]. */
function turtle([skin, spots, shell, plates]) {
  const front = `<path d="M-19-17C-33-28-47-26-56-10C-46-14-36-10-24-3ZM19-17C33-28 47-26 56-10C46-14 36-10 24-3Z" style="fill:${skin}"/><path d="M-32-19h.1M-41-17h.1M-29-13h.1M32-19h.1M41-17h.1M29-13h.1" style="stroke:${spots};stroke-width:4;stroke-linecap:round"/>`;
  const back = `<path d="M-17 24C-26 28-30 36-28 44C-20 42-13 36-9 30ZM17 24C26 28 30 36 28 44C20 42 13 36 9 30ZM-3 33L0 42L3 33Z" style="fill:${skin}"/>`;
  const top =
    `<path d="M-7-30C-10-40-8-50 0-51C8-50 10-40 7-30Z" style="fill:${skin}"/><circle cx="-5" cy="-42" r="1.600" style="fill:#1c2a24"/><circle cx="5" cy="-42" r="1.600" style="fill:#1c2a24"/>` +
    `<path d="M0-34C16-34 26-18 26 0C26 18 13 35 0 37C-13 35-26 18-26 0C-26-18-16-34 0-34Z" style="fill:${mix(shell, '#1c2a24', 0.3)}"/><path d="M0-34C15-34 24-18 24-1C24 16 12 32 0 34C-12 32-24 16-24-1C-24-18-15-34 0-34Z" style="fill:${shell}"/>` +
    `<path d="M0-29L8-22L6-12H-6L-8-22ZM-6-9H6L9 0L6 9H-6L-9 0ZM-6 12H6L7 21L0 29L-7 21ZM-10-19L-9-9L-13-1L-21-6C-20-13-16-19-12-22ZM10-19L9-9L13-1L21-6C20-13 16-19 12-22ZM-13 3L-9 12L-10 21C-16 17-20 10-21 1ZM13 3L9 12L10 21C16 17 20 10 21 1Z" style="fill:${plates};stroke:${plates};stroke-width:1.500;stroke-linejoin:round"/>`;
  return [back, front, top];
}
const HATCHLING = turtle(['#5a6b62', '#3f4d46', '#6f7f6a', '#8c9b7f']);
const TURTLE = turtle(['#6fae8a', '#3f7d62', '#7a6a3f', '#b39a58']);
/** Baby turtles on their way down the sand to the sea from (x, y), `n` of them, each `size` px long; far: [how far across, how far down] they go. */
function hatchlings(r, x, y, n, size, [dx, dy], secs) {
  const turn = 180 - (Math.atan2(dx, dy) * 180) / Math.PI;
  let h = '';
  for (let i = 0; i < n; i++) {
    const [ox, oy] = [
      [0, 0],
      [1.15, -0.75],
      [-0.6, -1.35],
      [0.75, -2.1],
      [-0.35, -2.9],
    ][i].map((v) => size * (v + between(r, -0.12, 0.12)));
    h += el(
      'bm-wiggle',
      {
        left: `${fx(ox)}px`,
        top: `${fx(oy)}px`,
        width: `${fx(size)}px`,
        height: `${fx(size)}px`,
        '--turn': deg(turn),
        '--delay': `${fx(-i * 0.37)}s`,
      },
      `<svg viewBox="-60 -56 120 112"><ellipse cx="6" cy="6" rx="32" ry="38" style="fill:#8a6a3c;fill-opacity:.25"/>${HATCHLING.join('')}</svg>`
    );
  }
  return el(
    'bm-hatch',
    {
      left: `${fx(x)}px`,
      top: `${fx(y)}px`,
      '--dx': `${fx(dx)}px`,
      '--dy': `${fx(dy)}px`,
      '--d': `${secs}s`,
    },
    h
  );
}

/** The front of a wave: how high the water's edge is at x, waving gently, about y = 0 (px). M sets its size. */
function swash(r, M) {
  const list = [
    [0.055, 1.7],
    [0.028, 4.1],
    [0.012, 9.7],
  ].map(([amp, k]) => [M * amp * between(r, 0.7, 1.2), (k * between(r, 0.8, 1.2)) / M, r() * 6.3]);
  return (x) => list.reduce((y, [amp, k, p]) => y + amp * Math.sin(x * k * 2 + p), 0);
}

/** The edge of the sea: water with a lacy band of foam along its top (w x hh; M: what the foam's size is a part of). It can't be seen through from `deep` of the way down. */
function seaEdge(r, w, hh, id, M, deep = 1) {
  const top = M * 0.1;
  const line = swash(r, M);
  const front = [];
  for (let x = -4; x <= w + 12; x += 8) front.push([x, top + line(x) + between(r, -0.8, 0.8)]);
  const edge = lumps(front);
  // the foam: two white bands with holes in them, like lace: small holes near the edge, and big ones that leave only threads
  /** A band of foam from `from` to `to` px behind the edge, with rows of holes: [how far behind it, half a hole's width, how far apart]. */
  const lace = (from, to, rows) => {
    const back = []; // (its far edge: lobes of all sizes, as foam has)
    for (let x = w + M * 0.06; x >= -M * 0.06; x -= M * 0.035)
      back.push([x, top + line(x) + to + M * between(r, -0.013, 0.013)]);
    let d = `${lumps(front.map(([x]) => [x, top + line(x) + from]))}${lumps(back).replace('M', 'L')}Z`;
    for (const [behind, q, apart] of rows)
      for (let x = apart * r(); x < w + apart; x += apart * between(r, 0.92, 1.12))
        d += oval(
          x,
          top + line(x) + behind + M * between(r, -0.003, 0.003),
          q * between(r, 0.85, 1.1),
          q * between(r, 0.68, 0.84),
          between(r, -14, 14)
        );
    return d;
  };
  const near = lace(0, M * 0.046, [
    [M * 0.013, M * 0.0065, M * 0.0185],
    [M * 0.0285, M * 0.0085, M * 0.022],
  ]);
  const far = lace(M * 0.04, M * 0.125, [
    [M * 0.057, M * 0.0165, M * 0.0385],
    [M * 0.086, M * 0.021, M * 0.049],
    [M * 0.118, M * 0.021, M * 0.052],
  ]);
  let bubbles = '';
  for (let i = 0; i < w / 16; i++) {
    const [x, q] = [r() * w, between(r, 0.7, 2)];
    bubbles += oval(x, top + line(x) + M * between(r, 0.12, 0.2), q, q);
  }
  const water = `${edge}V${fx(hh)}H-4Z`;
  return (
    `<svg width="100%" height="100%" viewBox="0 0 ${fx(w)} ${fx(hh)}" preserveAspectRatio="none">` +
    `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8f1ee" stop-opacity=".5"/><stop offset="${fx(deep * 30)}%" stop-color="#79d5d6" stop-opacity=".72"/><stop offset="${fx(deep * 100)}%" stop-color="${deep < 1 ? '#4bb6c4' : '#2a9bb5'}" stop-opacity="${deep < 1 ? 0.86 : 1}"/><stop offset="1" stop-color="#2a9bb5"/></linearGradient></defs>` +
    // (a thin dark line of wet sand and shadow in front of it)
    `<path d="${edge}" transform="translate(0 ${fx(-M * 0.006)})" style="fill:none;stroke:#a87f45;stroke-opacity:.35;stroke-width:${fx(M * 0.012)}"/>` +
    `<path d="${water}" style="fill:url(#${id})"/>` +
    `<g style="fill:#fff;fill-rule:evenodd"><path d="${far}" style="fill-opacity:.34"/><path d="${near}" style="fill-opacity:.72"/></g>` +
    `<path d="${edge}" style="fill:none;stroke:#fff;stroke-width:${fx(Math.max(3, M * 0.011))};stroke-linejoin:round;stroke-linecap:round"/><path d="${bubbles}" style="fill:#fff;fill-opacity:.75"/>` +
    '</svg>'
  );
}

/** The sea itself, W x hh px (M: what the net's size is a part of): deeper and bluer further out, with a net of sunlight wavering in it. */
function openSea(r, W, hh, id, M) {
  let net = '';
  const step = M * 0.085;
  for (let y = -step; y < hh + step; y += step * 0.62) {
    const pts = [];
    for (let x = -step; x <= W + step; x += step / 2) pts.push([x, y + between(r, -0.32, 0.32) * step]);
    if (y > hh * 0.2) net += lumps(pts); // (none at its top, where it's so thin that the sand shows)
  }
  return (
    `<svg width="100%" height="100%" viewBox="0 0 ${fx(W)} ${fx(hh)}" preserveAspectRatio="none"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fdedb" stop-opacity="0"/><stop offset=".3" stop-color="#5cc7cf" stop-opacity=".9"/><stop offset=".7" stop-color="#38acc2"/><stop offset="1" stop-color="#2a9bb5"/></linearGradient></defs>` +
    `<rect width="${fx(W)}" height="${fx(hh)}" style="fill:url(#${id})"/><path d="${net}" style="fill:none;stroke:#fff;stroke-opacity:.2;stroke-width:${fx(M * 0.006)};stroke-linecap:round"/></svg>`
  );
}

/** Dry sand W x H px, with grains in it, hollows, and patches the wind has rippled (`patches`: how many). */
function drySand(r, W, H, patches) {
  const T = 180; // the grains repeat every so many px
  const M = Math.min(W, H);
  let grains = '';
  for (const c of ['#d8b98a', '#c9a676', '#fff6e2', '#b99868'])
    for (const size of [1.2, 2]) {
      let d = '';
      for (let i = 0; i < 38; i++) d += `M${fx(r() * T)} ${fx(r() * T)}h.1`;
      grains += `<path d="${d}" style="stroke:${c};stroke-width:${size};stroke-opacity:.7;stroke-linecap:round"/>`;
    }
  let hollows = '';
  for (let i = 0; i < patches * 1.6; i++)
    hollows += `<path d="${oval(W * ((i * 0.618 + 0.2) % 1), H * r(), M * between(r, 0.14, 0.3), M * between(r, 0.06, 0.12), between(r, -18, 18))}" style="fill:url(#bm-hollow${i % 2})"/>`;
  let [light, dark] = ['', ''];
  for (let i = 0; i < patches; i++) {
    const [cx, cy] = [W * ((i * 0.618 + 0.05) % 1), H * ((i + r()) / patches)];
    const [long, gap, slant] = [M * between(r, 0.1, 0.2), M * 0.02, between(r, -0.16, 0.16)];
    const n = 4 + Math.floor(r() * 3);
    for (let k = 0; k < n; k++) {
      // (the lines in the middle of a patch are the longest)
      const half = long * Math.sin(((k + 0.7) / (n + 0.4)) * Math.PI) * between(r, 0.8, 1.1);
      const y = cy + (k - n / 2) * gap;
      const pts = [];
      for (let j = 0; j <= 6; j++) {
        const x = cx - half + (half * j) / 3;
        pts.push([x, y + (x - cx) * slant + Math.sin(j * 1.9 + k + i) * M * 0.0055]);
      }
      const d = lumps(pts);
      light += d;
      dark += d;
    }
  }
  return (
    `<defs><pattern id="bm-grain" width="${T}" height="${T}" patternUnits="userSpaceOnUse">${grains}</pattern>${rad(
      'bm-hollow0',
      [
        [0, '#e2c08a', 0.4],
        [1, '#e2c08a', 0],
      ]
    )}${rad('bm-hollow1', [
      [0, '#fffaf0', 0.75],
      [1, '#fffaf0', 0],
    ])}</defs>${hollows}` +
    `<rect width="${fx(W)}" height="${fx(H)}" style="fill:url(#bm-grain)"/>` +
    `<g style="fill:none;stroke-linecap:round;stroke-linejoin:round"><path d="${dark}" transform="translate(0 ${fx(M * 0.006)})" style="stroke:#d3ac74;stroke-opacity:.34;stroke-width:${fx(M * 0.006)}"/><path d="${light}" style="stroke:#fffaf0;stroke-opacity:.6;stroke-width:${fx(M * 0.0055)}"/></g>`
  );
}

/** The sea across the bottom, `W` px wide, and two waves taking turns to wash up to `shore` px down. H sets how far they go, M how big their foam is. */
function washingWaves(r, W, H, shore, M) {
  const tall = H * 0.3 + M * 0.1;
  let h = el('bm-deep', { top: `${fx(shore + H * 0.055)}px` }, openSea(r, W, H * 0.25, 'bm-sea0', M));
  for (let i = 0; i < 2; i++) {
    h += el(
      'bm-wave',
      {
        top: `${fx(shore - M * 0.1 + H * 0.016 + i * H * 0.03)}px`,
        height: `${fx(tall)}px`,
        '--in': `${fx(-H * (0.07 - i * 0.025))}px`,
        '--out': `${fx(H * 0.06)}px`,
        '--d': '9s',
        '--delay': `${fx(-i * 4.5)}s`,
      },
      seaEdge(r, W, tall, `bm-sea${i + 1}`, M)
    );
  }
  return h;
}

/** The sun catching the water: a white star of four points. */
const SUN_GLINT =
  '<svg viewBox="-10 -10 20 20"><path d="M0-10C1-2 2-1 10 0 2 1 1 2 0 10-1 2-2 1-10 0-2-1-1-2 0-10Z" style="fill:#fff"/></svg>';

/** Sand the waves have wet, darker, from `y` px down. */
const wetSand = (W, y, h) =>
  `<defs><linearGradient id="bm-wet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9cf9f" stop-opacity="0"/><stop offset=".25" stop-color="#dcbc86"/><stop offset="1" stop-color="#c9a56c"/></linearGradient></defs>` +
  `<rect y="${fx(y)}" width="${fx(W)}" height="${fx(h)}" style="fill:url(#bm-wet)"/>`;

/**
 * Seaside: a wild beach from above: a crab, baby turtles on their way to the
 * water, shells, a message in a bottle, and waves taking turns to wash in.
 */
function seaside(r) {
  const { W, H, M, wide } = view();
  const shore = H * 0.8; // where the waves reach, about
  let art =
    drySand(r, W, shore, Math.round(5 + ((W * H) / (M * M)) * 3)) + wetSand(W, shore - H * 0.1, H * 0.3);

  // ---- the big things: [across, down, size] ----
  const bottle = [W * (wide ? 0.6 : 0.9), H * (wide ? 0.755 : 0.735), M * 0.13];
  const scuttle = [W * (wide ? 0.33 : 0.2), H * (wide ? 0.6 : 0.7), M * (wide ? 0.1 : 0.12)]; // (the crab)
  const nest = [W * (wide ? 0.68 : 0.64), H * (wide ? 0.5 : 0.56)]; // (where the baby turtles set off)
  const big = [
    bottle,
    [scuttle[0] + W * 0.05, scuttle[1] + scuttle[2] * 0.4, scuttle[2] + W * 0.1],
    [nest[0] + M * 0.04, nest[1], M * 0.16],
    [nest[0] + M * 0.06, (nest[1] + shore) / 2, M * 0.16],
  ];
  /** Is (x, y) within `room` px of one of the big things? */
  const taken = (x, y, room) => big.some(([bx, by, size]) => Math.hypot(bx - x, by - y) < size * 0.55 + room);
  // shells, starfish and pebbles, wherever there's room near the edges
  const things = [
    SCALLOP,
    STARFISH,
    WHELK,
    SAND_DOLLAR,
    PEBBLE('#b9b2a6'),
    SCALLOP,
    PEBBLE('#9c968c'),
    STARFISH,
    WHELK,
    PEBBLE('#c8bfae'),
  ];
  const spots = [];
  for (let tries = 0; tries < 400 && spots.length < things.length; tries++) {
    const s = M * between(r, 0.085, 0.13);
    const [x, y] = [between(r, s * 0.6, W - s * 0.6), between(r, s * 0.6, shore - H * 0.09)];
    if (x > W * 0.24 && x < W * 0.76 && y > H * 0.11) continue;
    if (taken(x, y, s * 0.55) || spots.some(([sx, sy, q]) => Math.hypot(sx - x, sy - y) < (s + q) * 0.72))
      continue;
    spots.push([x, y, s]);
  }
  spots.forEach(([x, y, s], i) => (art += lying(things[i], x, y, s, between(r, -40, 40))));
  layout.seaside = { keep: [...big, ...spots] }; // (where the win puts nothing down)
  let h = el('bg-glow', { background: 'linear-gradient(#fbf0da, #f7e6c5 60%, #f0d9ae)' }) + screen(art);

  // baby turtles going down to the sea, the crab, and the bottle the last tide left
  h += hatchlings(
    r,
    nest[0],
    nest[1],
    wide ? 5 : 4,
    M * 0.058,
    [W * (wide ? 0.045 : 0.06), shore + H * 0.045 - nest[1]],
    44
  );
  h += crab(...scuttle, W * (wide ? 0.1 : 0.16), 17);
  h += washingWaves(r, W, H, shore, M);
  h += sprite(
    'bm-adrift',
    bottle[0] - bottle[2] * 0.55,
    bottle[1] - bottle[2] * 0.3,
    bottle[2] * 1.1,
    bottle[2] * 0.6,
    '-60 -33 120 66',
    BOTTLE,
    { '--turn': '5deg', '--from': wide ? '-24deg' : '-16deg', '--by': `${fx(M * 0.006)}px`, '--d': '4.5s' }
  );
  // the sun glinting on the water
  for (let i = 0; i < 5; i++) {
    const s = between(r, 1.8, 3.4);
    h += el(
      'bg-shape bg-twinkle',
      {
        left: `${fx(((i * 0.618 + 0.35) % 1) * 96)}%`,
        top: `${fx(between(r, shore + H * 0.09, H * 0.98))}px`,
        width: `${fx(s)}vmin`,
        height: `${fx(s)}vmin`,
        ...{ '--d': `${fx(between(r, 2, 4))}s`, '--delay': `${fx(-r() * 4)}s` },
      },
      SUN_GLINT
    );
  }
  // gulls gliding over
  for (let i = 0; i < 2; i++) {
    const s = M * between(r, 0.2, 0.26);
    const ltr = i === 0;
    const y0 = H * between(r, 0.1, 0.6);
    h += el(
      'bm-gull',
      {
        left: '0',
        top: '0',
        width: `${fx(s)}px`,
        height: `${fx(s * 0.67)}px`,
        '--x0': ltr ? `${fx(-s * 1.2)}px` : `${fx(W + s * 0.2)}px`,
        '--x1': ltr ? `${fx(W + s * 0.2)}px` : `${fx(-s * 1.2)}px`,
        '--xm': `${fx(W * 0.5)}px`,
        '--y0': `${fx(y0)}px`,
        '--ym': `${fx(y0 + H * between(r, -0.08, 0.08))}px`,
        '--y1': `${fx(y0 + H * between(r, -0.15, 0.15))}px`,
        '--rot': deg(ltr ? 90 : -90),
        '--shx': ltr ? '24px' : '-24px',
        '--shy': ltr ? '-18px' : '18px',
        '--bank': deg(between(r, -14, 14)),
        '--d': `${fx(between(r, 20, 28))}s`,
        '--delay': `${fx(-r() * 10 - i * 11)}s`,
      },
      GULL
    );
  }
  return h;
}

/** A small fish seen from above, swimming up, about (0, 0), 24 long. */
const FISH_ABOVE =
  '<path d="M0-11C3.500-8 4 1 1.400 7L3.600 12.500L0 10.500L-3.600 12.500L-1.400 7C-4 1-3.500-8 0-11Z" style="fill:#1d7c94"/><path d="M0-9C1.400-6 1.400 2 .4 6H-.4C-1.400 2-1.400-6 0-9Z" style="fill:#8fdfe6"/>';
/** A turtle swimming, seen from above: its front flippers row. */
const swimmingTurtle = () => {
  const [back, front, top] = TURTLE;
  /** One layer of the turtle; cls: the class that moves it, if it moves by itself. */
  const layer = (cls, inner) => `<svg class="${cls}" viewBox="-60 -56 120 112">${inner}</svg>`;
  return (
    layer('', `<ellipse cx="9" cy="11" rx="33" ry="40" style="fill:#0f5a70;fill-opacity:.25"/>${back}`) +
    layer('bm-row', front) +
    layer('', top)
  );
};

/** Win: a big wave sweeps up over the whole beach, with turtles and shoals of fish swimming in it, then draws back and leaves new shells and the sand sparkling. */
function seasideWin(r, W, H) {
  const M = Math.min(W, H);
  let h = '';
  // what the wave will leave: there once the water is over it
  const gifts = [STARFISH, SCALLOP, SAND_DOLLAR, WHELK, SCALLOP, STARFISH, SAND_DOLLAR, WHELK];
  const down = [...layout.seaside.keep];
  for (let tries = 0, i = 0; tries < 60 && i < gifts.length; tries++) {
    const s = M * between(r, 0.1, 0.15);
    const [x, y] = [W * between(r, 0.1, 0.9), H * between(r, 0.08, 0.7)];
    if (down.some(([dx, dy, size]) => Math.hypot(dx - x, dy - y) < (size + s) * 0.58)) continue;
    down.push([x, y, s]);
    h += sprite(
      'bm-gift',
      x - s / 2,
      y - s / 2,
      s,
      s,
      '0 0 108 108',
      lying(gifts[i++], 50, 50, 100, between(r, -40, 40))
    );
  }
  // the wave, and what swims in it
  let swimmers = '';
  for (let i = 0; i < 2; i++) {
    const s = M * (i ? 0.19 : 0.27);
    const way = i ? -1 : 1;
    swimmers += el(
      'bm-swimby',
      {
        left: `${fx(W / 2 - s / 2)}px`,
        top: `${fx(H * (i ? 0.66 : 0.4))}px`,
        width: `${fx(s)}px`,
        height: `${fx(s * 0.933)}px`,
        '--x0': `${fx(-way * (W / 2 + s))}px`,
        '--x1': `${fx(way * (W / 2 + s))}px`,
        '--y0': `${fx(M * 0.1)}px`,
        '--y1': `${fx(-M * 0.14)}px`,
        '--turn': deg(way * 72),
        '--d': `${i ? 2.7 : 3}s`,
        '--t': `${i ? 0.5 : 0.2}s`,
      },
      swimmingTurtle()
    );
  }
  for (let i = 0; i < 4; i++) {
    const [w, tall] = [M * 0.34, M * 0.24];
    const way = i % 2 ? -1 : 1;
    let shoal = '';
    for (let k = 0; k < 9; k++)
      shoal += `<g transform="translate(${fx(w * (0.12 + ((k * 0.618) % 1) * 0.76))} ${fx(tall * (0.12 + ((k + 0.5) / 9) * 0.76))}) rotate(${way * 78}) scale(${fx((M / 400) * between(r, 0.8, 1.2))})">${FISH_ABOVE}</g>`;
    swimmers += el(
      'bm-swimby',
      {
        left: `${fx(W / 2 - w / 2)}px`,
        top: `${fx(H * [0.26, 0.54, 0.8, 0.94][i])}px`,
        width: `${fx(w)}px`,
        height: `${fx(tall)}px`,
        '--x0': `${fx(-way * (W / 2 + w))}px`,
        '--x1': `${fx(way * (W / 2 + w))}px`,
        '--y0': `${fx(M * 0.06)}px`,
        '--y1': `${fx(-M * 0.08)}px`,
        '--turn': '0deg',
        '--d': `${fx(between(r, 1.7, 2.2))}s`,
        '--t': `${fx(0.5 + i * 0.22)}s`,
      },
      `<svg viewBox="0 0 ${fx(w)} ${fx(tall)}">${shoal}</svg>`
    );
  }
  h += el('bm-bigwave', {}, seaEdge(r, W, H * 1.3, 'bm-sea3', M, 0.3) + swimmers);
  for (let i = 0; i < 18; i++) {
    const s = between(r, 1.8, 4);
    h += el(
      'bx-sparkle',
      {
        left: `${fx(((i * 0.618 + 0.1) % 1) * 96)}%`,
        top: `${fx(((i + r()) / 18) * 92)}%`,
        width: `${fx(s)}vmin`,
        height: `${fx(s)}vmin`,
        '--t': `${fx(1.9 + r() * 1.4)}s`,
      },
      SUN_GLINT
    );
  }
  return h;
}

// ======================================================================
// Rainy Window
// ======================================================================

const CITY_LIGHTS = ['#ffb347', '#ffe2b0', '#ff5a4f', '#3fd0c9', '#ff6aa8', '#7aa8ff', '#ffd36b', '#ffb347'];

/** A light that's out of focus: a soft disc with a brighter rim. */
const bokeh = (x, y, q, c, o) =>
  `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(q)}" style="fill:${c};fill-opacity:${fx(o)};stroke:${c};stroke-opacity:${fx(o * 0.9)};stroke-width:${fx(Math.max(1, q * 0.07))}"/>`;

/**
 * A street in the city by night, seen from a window over it and out of focus:
 * towers in the haze, houses on both sides with their windows lit, street lamps
 * and shops, and the wet road they shine on. It all runs to (vx, vy). M: the
 * screen's shorter side. Gives [what's blurred, the round lights in front of
 * it].
 */
function rainyStreet(r, W, H, M, [vx, vy]) {
  let far = '';
  // towers far off, in the city's glow
  for (let i = 0; i < 13; i++) {
    const x = vx + ((i - 6) / 6) * M * 0.62 + between(r, -0.04, 0.04) * M;
    const w = M * between(r, 0.08, 0.16);
    const top = vy - H * between(r, 0.12, 0.36) * (1 - Math.abs(i - 6) / 16);
    far += `<rect x="${fx(x - w / 2)}" y="${fx(top)}" width="${fx(w)}" height="${fx(vy - top)}" style="fill:${pick(r, ['#262c50', '#2e2f58', '#222848'])}"/>`;
    for (let k = 0; k < 9; k++)
      if (r() < 0.6)
        far += `<rect x="${fx(x + between(r, -0.4, 0.3) * w)}" y="${fx(between(r, top + M * 0.02, vy))}" width="${fx(M * 0.011)}" height="${fx(M * 0.014)}" style="fill:${pick(r, ['#ffcf8a', '#ffcf8a', '#a9c6ff'])};fill-opacity:.7"/>`;
  }
  let houses = '';
  let road = '';
  let lights = '';
  const shades = new Map(); // colour -> the gradient its shine on the road is painted with
  /** A light on the wet road: a long soft streak of it, down from (x, y). */
  const shine = (x, y, w, c, o) => {
    if (!shades.has(c)) shades.set(c, `bm-shine${shades.size}`);
    return `<ellipse cx="${fx(x)}" cy="${fx(y + w * 3)}" rx="${fx(w * 1.5)}" ry="${fx(w * 4.4)}" style="fill:url(#${shades.get(c)});fill-opacity:${fx(o)}"/>`;
  };
  for (const side of [-1, 1]) {
    const wide = side < 0 ? vx : W - vx; // how far it is to the edge of the screen
    const slope = (H * 0.93 - vy) / wide; // how steeply the pavement comes down to us
    /** How far down the pavement is, d px from the middle. */
    const foot = (d) => vy + d * slope;
    // the houses, one after another towards us, each darker and bigger than the last
    const edges = [0.05, 0.1, 0.17, 0.28, 0.44, 0.7, 1.08];
    edges.slice(1).forEach((to, i) => {
      const [a, b] = [edges[i] * wide, to * wide];
      const tall = (between(r, 0.5, 0.92) * vy) / wide;
      /** The place `u` of the way along the front (0 to 1) and v of the way down. */
      const at = (u, v) => {
        const d = a * (b / a) ** u;
        const [top, low] = [vy - d * tall, foot(d)];
        return [vx + side * d, top + (low - top) * v];
      };
      /**
       * A part of the front as a shape in the colour `c`: from u0 to u1 along it and from v0 to v1
       * down it (see `at`); o: how solid it is.
       */
      const piece = (u0, u1, v0, v1, c, o = 1) =>
        `<path d="M${[at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)].map((p) => p.map(fx).join(' ')).join('L')}Z" style="fill:${c}${o < 1 ? `;fill-opacity:${fx(o)}` : ''}"/>`;
      houses += piece(0, 1, 0, 1, mix(pick(r, ['#2b2f56', '#33305a', '#272d50']), '#0a0e1c', i / 6 + 0.1));
      const [across, down] = [3 + Math.floor(r() * 2), 7 + Math.floor(r() * 4)];
      for (let v = 0; v < down - 1; v++)
        for (let u = 0; u < across; u++) {
          if (r() > 0.42) continue;
          const c = pick(r, ['#ffbe6a', '#ffd9a0', '#ffa654', '#ffbe6a', '#9fc0ff', '#ff9fc4']);
          houses += piece(
            (u + 0.2) / across,
            (u + 0.78) / across,
            (v + 0.25) / down,
            (v + 0.78) / down,
            c,
            between(r, 0.3, 0.85)
          );
        }
      // a shop in the ground floor of some, lighting the pavement
      if (r() < 0.75) {
        const c = pick(r, ['#ffc77a', '#ff7fb0', '#5fe0d4', '#ffc77a', '#8fb4ff']);
        for (const u of [0.06, 0.38, 0.7])
          if (r() < 0.8)
            houses += piece(
              u,
              u + 0.24,
              1 - 0.78 / down,
              0.97,
              r() < 0.6 ? c : '#ffd9a0',
              between(r, 0.35, 0.7)
            );
        const [x, y] = at(0.5, 1);
        road += shine(x - side * (b - a) * 0.25, y - M * 0.01, Math.min((b - a) * 0.3, M * 0.05), c, 0.6);
      }
    });
    // the street lamps, bigger as they come nearer
    for (const t of [0.09, 0.14, 0.215, 0.33, 0.5, 0.77]) {
      const d = t * wide;
      const [x, y] = [vx + side * d * 0.86, vy - d * ((0.42 * vy) / wide)];
      const q = M * (0.008 + 0.062 * t);
      const c = pick(r, ['#ffbf66', '#ffcf85', '#ffb457']);
      lights += bokeh(x, y, q, c, 0.62 - t * 0.38);
      road += shine(x - side * d * 0.08, foot(d * 0.86) - q, q * 0.9, c, 0.95 - t * 0.5);
    }
    // signs, windows and the lights of parked cars, lower down
    for (let i = 0; i < 9; i++) {
      const t = between(r, 0.12, 1);
      const d = t * wide;
      lights += bokeh(
        vx + side * d,
        foot(d) - d * slope * between(r, 0.05, 0.55),
        M * (0.008 + 0.055 * t) * between(r, 0.7, 1.1),
        pick(r, CITY_LIGHTS),
        between(r, 0.22, 0.5) * (1.1 - t * 0.5)
      );
    }
  }
  // the line down the middle of the road, in dashes, and the glow of the sky on it
  let dashes = '';
  for (let k = 0, y = 0.06; y < 1; k++, y *= 1.42) {
    const [a, b] = [vy + (H - vy) * y, vy + (H - vy) * y * 1.2];
    const w = (H - vy) * 0.011;
    dashes += `M${fx(vx - w * y)} ${fx(a)}H${fx(vx + w * y)}L${fx(vx + w * y * 1.2)} ${fx(b)}H${fx(vx - w * y * 1.2)}Z`;
  }
  const glow = [
    [0, '#ffb27a', 0.62],
    [0.35, '#d98a8a', 0.34],
    [1, '#6a5a9a', 0],
  ];
  const tar = [
    [0, '#4a3d5c'],
    [0.18, '#1c2038'],
    [1, '#0b0f1e'],
  ];
  /** The gradient of one colour's shine. */
  const shade = ([c, id]) =>
    rad(id, [
      [0, c, 0.75],
      [0.4, c, 0.34],
      [1, c, 0],
    ]);
  const blurred =
    `<defs>${rad('bm-cityglow', glow)}${lin('bm-road', tar)}${[...shades].map(shade).join('')}</defs>` +
    `<ellipse cx="${fx(vx)}" cy="${fx(vy)}" rx="${fx(M * 0.8)}" ry="${fx(H * 0.3)}" style="fill:url(#bm-cityglow)"/>${far}` +
    `<ellipse cx="${fx(vx)}" cy="${fx(vy)}" rx="${fx(M * 0.5)}" ry="${fx(H * 0.13)}" style="fill:url(#bm-cityglow)"/>` +
    `<rect y="${fx(vy)}" width="${fx(W)}" height="${fx(H - vy)}" style="fill:url(#bm-road)"/>` +
    `<ellipse cx="${fx(vx)}" cy="${fx(vy)}" rx="${fx(M * 0.2)}" ry="${fx((H - vy) * 0.62)}" style="fill:url(#bm-cityglow);fill-opacity:.5"/>` +
    `<path d="${dashes}" style="fill:#fff0dc;fill-opacity:.4"/>${road}${houses}`;
  return [blurred, lights];
}

/** What the lights of cars shine on the road with: headlights (1), and red ones (2). */
const beamPaint = () =>
  ['#ffe9c4', '#ff4b3e']
    .map((c, i) =>
      rad(`bm-beam${i + 1}`, [
        [0, c, 0.6],
        [0.5, c, 0.2],
        [1, c, 0],
      ])
    )
    .join('');
/** The two lights of a car, blurred, and their shine on the wet road: headlights, or red ones if it's going away. In a 200 x 150 box from (-100, -24). (Its page needs beamPaint.) */
const carLights = (coming) =>
  [-46, 46]
    .map(
      (x) =>
        `<ellipse cx="${x}" cy="56" rx="26" ry="70" style="fill:url(#bm-beam${coming ? 1 : 2})"/><circle cx="${x}" r="19" style="fill:${coming ? '#ffe9c4' : '#ff4b3e'};fill-opacity:.6"/><circle cx="${x}" r="11" style="fill:${coming ? '#fffaf0' : '#ff9a86'};fill-opacity:.7"/>`
    )
    .join('');

/** What drops of water are painted with: dark at the top, the lights behind them upside down at the bottom. */
const dropPaint = () =>
  lin('bm-drop', [
    [0, '#05080f', 0.72],
    [0.5, '#26304c', 0.42],
    [0.8, '#8fa3cc', 0.34],
    [1, '#dfe8fb', 0.5],
  ]) +
  lin('bm-wet', [
    [0, '#b9c8e6', 0],
    [1, '#b9c8e6', 0.26],
  ]);

/** A big drop of water on the glass, q px from its middle to its edge: a bit lopsided, the city's lights upside down in it and a glint on top. (Its page needs dropPaint.) */
function waterDrop(r, x, y, q, c) {
  const [w, h, lean] = [q * between(r, 0.85, 1.1), q * between(r, 1, 1.3), q * between(r, -0.12, 0.12)];
  return (
    `<path d="M${fx(x + lean)} ${fx(y - h)}C${fx(x + w * 0.75)} ${fx(y - h * 0.92)} ${fx(x + w * 1.08)} ${fx(y - h * 0.05)} ${fx(x + w)} ${fx(y + h * 0.3)}C${fx(x + w * 0.9)} ${fx(y + h * 1.12)} ${fx(x - w * 0.9)} ${fx(y + h * 1.12)} ${fx(x - w)} ${fx(y + h * 0.3)}C${fx(x - w * 1.08)} ${fx(y - h * 0.05)} ${fx(x - w * 0.75)} ${fx(y - h * 0.92)} ${fx(x + lean)} ${fx(y - h)}Z" style="fill:url(#bm-drop)"/>` +
    `<path d="M${fx(x - w * 0.62)} ${fx(y + h * 0.42)}Q${fx(x)} ${fx(y + h * 1.02)} ${fx(x + w * 0.62)} ${fx(y + h * 0.42)}Q${fx(x)} ${fx(y + h * 0.72)} ${fx(x - w * 0.62)} ${fx(y + h * 0.42)}Z" style="fill:${c};fill-opacity:.75"/>` +
    `<ellipse cx="${fx(x - w * 0.36)}" cy="${fx(y - h * 0.42)}" rx="${fx(w * 0.2)}" ry="${fx(h * 0.15)}" transform="rotate(-28 ${fx(x - w * 0.36)} ${fx(y - h * 0.42)})" style="fill:#fff;fill-opacity:.9"/>`
  );
}

/**
 * Wet glass, `W` x `H` px: drops big and small, thicker in some places than in
 * others, the tracks of drops that have run down it, and mist in its corners.
 */
function wetGlass(r, W, H, M) {
  const thick = Array.from({ length: 7 }, () => [r() * W, r() * H]);
  /** Somewhere on the glass, more often near one of the thick places. */
  const spot = () => {
    if (r() < 0.45) return [r() * W, r() * H];
    const [x, y] = pick(r, thick);
    return [x + (r() + r() - 1) * M * 0.34, y + (r() + r() - 1) * M * 0.5];
  };
  // tracks: a clear path with a string of small drops left on it
  let tracks = '';
  const beads = [];
  for (let i = 0; i < Math.round((W / M) * 5) + 2; i++) {
    let [x, y] = [r() * W, H * between(r, -0.05, 0.45)];
    const end = y + H * between(r, 0.25, 0.6);
    let d = `M${fx(x)} ${fx(y)}`;
    while (y < end) {
      const [x1, y1] = [x + between(r, -0.007, 0.007) * M, y + M * between(r, 0.03, 0.07)];
      d += `Q${fx(x)} ${fx((y + y1) / 2)} ${fx(x1)} ${fx(y1)}`;
      [x, y] = [x1, y1];
      if (r() < 0.55) beads.push([x, y, M * between(r, 0.002, 0.0055)]);
    }
    tracks += `<path d="${d}" style="fill:none;stroke:#aebfe0;stroke-opacity:.09;stroke-width:${fx(M * between(r, 0.005, 0.009))};stroke-linecap:round"/>`;
    beads.push([x, y, M * between(r, 0.011, 0.016)]); // (where it has stopped)
  }
  // drops: mostly specks, each a dark dot with a light one in it
  const area = (W * H) / (M * M);
  let [dark, bright, warm] = ['', '', ''];
  for (let i = 0; i < 230 * area; i++) {
    const [x, y] = spot();
    const q = M * between(r, 0.0012, 0.0042);
    dark += oval(x, y, q, q);
    bright += oval(x - q * 0.3, y - q * 0.35, q * 0.32, q * 0.32);
    warm += oval(x, y + q * 0.5, q * 0.55, q * 0.28);
  }
  let drops = '';
  for (const [x, y, q] of [
    ...beads,
    ...Array.from({ length: Math.round(46 * area) }, () => [...spot(), M * (0.0045 + 0.0135 * r() ** 2.6)]),
  ])
    drops += waterDrop(r, x, y, q, pick(r, ['#ffcf8a', '#ffbe78', '#ffb4b4', '#9fe3ff', '#ffe3b8']));
  return (
    `<defs>${rad('bm-mist', [
      [0, '#cfd8ea', 0.17],
      [1, '#cfd8ea', 0],
    ])}</defs>${tracks}` +
    `<path d="${dark}" style="fill:#060a14;fill-opacity:.5"/><path d="${warm}" style="fill:#ffd9a4;fill-opacity:.4"/><path d="${bright}" style="fill:#fff;fill-opacity:.8"/>${drops}` +
    [
      [0, 1, 0.75, 0.24],
      [1, 1, 0.7, 0.2],
      [0, 0, 0.4, 0.1],
      [1, 0, 0.45, 0.12],
    ]
      .map(
        ([u, v, rx, ry]) =>
          `<ellipse cx="${fx(W * u)}" cy="${fx(H * v)}" rx="${fx(W * rx)}" ry="${fx(H * ry)}" style="fill:url(#bm-mist)"/>`
      )
      .join('')
  );
}

/** A drop running down the glass: its head, and the wet trail it leaves above it. (Its page needs dropPaint.) */
const RUNNER =
  '<svg viewBox="-10 -90 20 100" preserveAspectRatio="xMidYMax meet"><path d="M-1.4-88C-1.8-60-.6-30-2.6-4H2.6C.8-30 2-60 1.4-88Z" style="fill:url(#bm-wet)"/><path d="M0-9C-4.500-2-5.800 2-5.800 4.200A5.800 5.800 0 0 0 5.800 4.200C5.800 2 4.500-2 0-9Z" style="fill:url(#bm-drop)"/><path d="M-3.800 5Q0 9.400 3.800 5Q0 6.900-3.800 5Z" style="fill:#ffcf8a;fill-opacity:.8"/><ellipse cx="-2" cy=".6" rx="1.100" ry="1.500" transform="rotate(20 -2 .6)" style="fill:#fff;fill-opacity:.9"/></svg>';

// What's on the window sill, each standing on (0, 0), lit from the left by a
// lamp in the room.
/** What it's all painted with. */
const sillPaint = () =>
  lin(
    'bm-cup',
    [
      [0, '#f5e7d0'],
      [0.45, '#d9c5ab'],
      [1, '#7f6f68'],
    ],
    [0, 0, 1, 0]
  ) +
  lin(
    'bm-cosy',
    [
      [0, '#c9574a'],
      [0.5, '#a23f3c'],
      [1, '#5a2630'],
    ],
    [0, 0, 1, 0]
  ) +
  lin(
    'bm-pot',
    [
      [0, '#d98a5c'],
      [0.5, '#ad6040'],
      [1, '#5f3430'],
    ],
    [0, 0, 1, 0]
  ) +
  lin(
    'bm-jar',
    [
      [0, '#fff3dc', 0.5],
      [0.2, '#fff3dc', 0.12],
      [0.8, '#fff3dc', 0.1],
      [1, '#fff3dc', 0.32],
    ],
    [0, 0, 1, 0]
  ) +
  rad('bm-flameglow', [
    [0, '#ffcf7a', 0.75],
    [0.4, '#ffb050', 0.25],
    [1, '#ffb050', 0],
  ]);

/** A mug of cocoa in a knitted cosy, 96 across. */
const MUG =
  '<path d="M31-62C56-67 62-51 58-37C54-24 42-18 27-18L29-30C38-31 45-35 47-42C49-50 43-54 32-51Z" style="fill:#cdb79c"/><path d="M31-62C56-67 62-51 58-37C54-24 42-18 27-18L27.500-21C41-21 51-27 55-38C58-50 53-62 31-58.500Z" style="fill:#8f7a68"/><path d="M-35-78H35L31-9Q30 0 21 0H-21Q-30 0-31-9Z" style="fill:url(#bm-cup)"/>' +
  '<path d="M-34-60L34-60L31.500-18L-31.500-18Z" style="fill:url(#bm-cosy)"/>' +
  `<path d="${[0, 1, 2, 3].map((row) => Array.from({ length: 9 }, (_, i) => `M${-31.5 + i * 7} ${-57 + row * 10}l3.200 7l3.200-7`).join('')).join('')}" style="fill:none;stroke:#f3c9b0;stroke-opacity:.5;stroke-width:1.800;stroke-linejoin:round;stroke-linecap:round"/>` +
  '<path d="M-34-60H34M-31.500-18H31.500" style="stroke:#5a2630;stroke-opacity:.5;stroke-width:2.500"/><ellipse cy="-78" rx="35" ry="7" style="fill:#fff3df"/><ellipse cy="-77" rx="31" ry="5.200" style="fill:#4a2a1e"/><path d="M-14-80a6 3.400 0 1 0 12 0a6 3.400 0 1 0-12 0ZM2-76.500a6 3.200 0 1 0 12 0a6 3.200 0 1 0-12 0ZM8-81a5 2.800 0 1 0 10 0a5 2.800 0 1 0-10 0Z" style="fill:#fff6ea"/>';

/** Three books lying on each other, 150 across. */
const BOOKS = [
  [-72, 68, 0, 22, '#2f5a66', '#1b3640'],
  [-62, 74, -22, 18, '#a86f35', '#5f3c22'],
  [-70, 56, -40, 20, '#7a3b4d', '#43202e'],
]
  .map(
    ([x0, x1, y, h, c, d]) =>
      `<path d="M${x0 + 5} ${y - h}H${x1}V${y}H${x0 + 5}Q${x0} ${y} ${x0} ${y - h / 2}Q${x0} ${y - h} ${x0 + 5} ${y - h}Z" style="fill:${c}"/><path d="M${x0 + (x1 - x0) * 0.62} ${y - h}H${x1}V${y}H${x0 + (x1 - x0) * 0.62}Z" style="fill:${d};fill-opacity:.45"/><path d="M${x0 + 6} ${y - h + 1.5}H${x1}" style="stroke:#fff;stroke-opacity:.22;stroke-width:2"/><path d="M${x0 + 16} ${y - h}V${y}M${x0 + 22} ${y - h}V${y}M${x1 - 14} ${y - h}V${y}M${x1 - 20} ${y - h}V${y}" style="stroke:#f0cf8e;stroke-opacity:.75;stroke-width:2"/><path d="M${x0 + 40} ${y - h / 2}H${x1 - 40}" style="stroke:#f0cf8e;stroke-opacity:.6;stroke-width:3.500;stroke-linecap:round;stroke-dasharray:16 6 26 6"/>`
  )
  .join('');

/** A plant in a clay pot, 110 across: leaves on bending stems. */
const HOUSE_PLANT = (() => {
  let h = '';
  for (const [turn, long, size, c, d] of [
    [-68, 62, 0.92, '#2c5a45', '#1f4336'],
    [66, 58, 0.86, '#214738', '#18352c'],
    [-38, 76, 1, '#3c7a55', '#2a5a42'],
    [40, 74, 0.95, '#2a5a45', '#1e4437'],
    [-8, 88, 1.06, '#4a8f60', '#336b4b'],
    [18, 62, 0.9, '#3a7552', '#285640'],
    [-22, 48, 0.8, '#5aa06c', '#3f7d56'],
  ])
    h += `<g transform="rotate(${turn} 0 -46) translate(0 -46)"><path d="M0 0Q${turn / 14} ${-long / 2} 0 ${-long + 22}" style="fill:none;stroke:#2a5a42;stroke-width:3"/><g transform="translate(0 ${-long + 24}) scale(${size})"><path d="M0 0C-15-4-19-22 0-42C19-22 15-4 0 0Z" style="fill:${c}"/><path d="M0 0C15-4 19-22 0-42Z" style="fill:${d}"/><path d="M0 0V-36" style="stroke:#9fd4a4;stroke-opacity:.35;stroke-width:1.500"/></g></g>`;
  return `${h}<path d="M-27-44H27L21-3Q20.500 0 17 0H-17Q-20.500 0-21-3Z" style="fill:url(#bm-pot)"/><path d="M-31-52H31V-42H-31Z" style="fill:url(#bm-pot)"/><path d="M-31-42H31L30-39H-30Z" style="fill:#3a1d1a;fill-opacity:.4"/>`;
})();

/** A boat folded from paper, 104 across. */
const PAPER_BOAT =
  '<path d="M0-66L-26-23H0Z" style="fill:#f7efe0"/><path d="M0-66L26-23H0Z" style="fill:#c5b9b4"/><path d="M-52-30L0-14L-28 0H-30Z" style="fill:#fff8ea"/><path d="M-52-30L-28 0H28L52-30L0-14Z" style="fill:#ddd0c2"/><path d="M52-30L0-14L28 0Z" style="fill:#a99da0"/><path d="M-52-30L0-14L52-30" style="fill:none;stroke:#fff;stroke-opacity:.55;stroke-width:1.500;stroke-linejoin:round"/>';

/** A candle in a glass, 50 across, without its flame. */
const CANDLE_GLASS =
  '<path d="M-23-50H23V-6Q23 0 16 0H-16Q-23 0-23-6Z" style="fill:#2a1d1c;fill-opacity:.35"/><path d="M-20-30Q0-24 20-30V-7Q20-3 15-3H-15Q-20-3-20-7Z" style="fill:#f1d3a0"/><ellipse cy="-30" rx="20" ry="4" style="fill:#ffe9bd"/><path d="M0-30V-37" style="stroke:#3a2520;stroke-width:2;stroke-linecap:round"/><path d="M-23-50H23V-6Q23 0 16 0H-16Q-23 0-23-6Z" style="fill:url(#bm-jar)"/><ellipse cy="-50" rx="23" ry="4.500" style="fill:none;stroke:#fff3dc;stroke-opacity:.6;stroke-width:1.600"/>';
/** Its flame, in a 20 x 30 box about (0, -12). */
const CANDLE_FLAME =
  '<path d="M0-26C7-16 8-10 6-4C4.500 1-4.500 1-6-4C-8-10-5-14 0-26Z" style="fill:#ffb347"/><path d="M0-17C4-10 4.500-6 3-2.500C2 .3-2 .3-3-2.500C-4.500-6-3-10 0-17Z" style="fill:#fff3c4"/>';

/** The window's frame and sill, round the W x H glass: how thick its sides are, and where the sill starts. */
function windowFrame(W, H, M, side, sill) {
  const wood = ['#1b110e', '#33211a', '#4a3226'];
  /** A bar of the frame, with a lit and a dark edge. */
  const bar = (x, y, w, h, down) =>
    `<rect x="${fx(x)}" y="${fx(y)}" width="${fx(w)}" height="${fx(h)}" style="fill:url(#bm-wood${down ? 2 : 1})"/>`;
  const grain = [0.2, 0.42, 0.66, 0.85]
    .map(
      (t, i) =>
        `M0 ${fx(sill + (H - sill) * t)}Q${fx(W * (0.3 + i * 0.12))} ${fx(sill + (H - sill) * (t + (i % 2 ? -0.1 : 0.08)))} ${fx(W)} ${fx(sill + (H - sill) * t)}`
    )
    .join('');
  return (
    `<defs>${lin('bm-wood1', [
      [0, wood[0]],
      [0.7, wood[1]],
      [1, wood[0]],
    ])}${lin(
      'bm-wood2',
      [
        [0, wood[0]],
        [0.5, wood[1]],
        [1, wood[0]],
      ],
      [0, 0, 1, 0]
    )}${lin('bm-sill', [
      [0, '#6b4833'],
      [0.12, '#523525'],
      [1, '#2a1912'],
    ])}${rad('bm-lamp', [
      [0, '#ffb870', 0.34],
      [1, '#ffb870', 0],
    ])}</defs>` +
    bar(0, 0, W, side) +
    bar(0, 0, side, sill, true) +
    bar(W - side, 0, side, sill, true) +
    // the edge next to the glass
    `<path d="M${fx(side)} ${fx(sill)}V${fx(side)}H${fx(W - side)}V${fx(sill)}" style="fill:none;stroke:${wood[2]};stroke-width:${fx(M * 0.004)}"/>` +
    `<rect y="${fx(sill)}" width="${fx(W)}" height="${fx(H - sill)}" style="fill:url(#bm-sill)"/><path d="${grain}" style="fill:none;stroke:#1f120c;stroke-opacity:.45;stroke-width:${fx(M * 0.003)}"/>` +
    `<path d="M0 ${fx(sill)}H${fx(W)}" style="stroke:#96694a;stroke-width:${fx(M * 0.005)}"/>`
  );
}

/**
 * Rainy Window: a street in the city by night, blurred beyond the wet glass of
 * a window: lamps, shops and passing cars, drops landing and running down. On
 * the sill, in the warm light of the room: cocoa, books, a candle and a plant.
 */
function rainyWindow(r) {
  const { W, H, M, wide } = view();
  const [vx, vy] = wide ? [W * 0.5, H * 0.56] : [W * 0.53, H * 0.5]; // where the street runs to
  const side = M * 0.03;
  const sill = H - Math.max(M * (wide ? 0.13 : 0.12), H * 0.075);
  const [blurred, lights] = rainyStreet(r, W, H, M, [vx, vy]);
  layout.rain = { side, sill };
  let h =
    defs(beamPaint()) +
    el('bg-glow', { background: 'linear-gradient(#060a16, #0d1430 30%, #232348 50%, #0b0f1e 62%)' }) +
    screen(outOfFocus(W, H, M * 0.0085, blurred) + outOfFocus(W, H, M * 0.0022, lights));
  // a traffic light changing, and cars: some coming, some going
  const [tx, ty, tq] = [vx + (W - vx) * 0.36, vy - vy * 0.1, M * 0.026];
  h += el(
    'bm-signal',
    {
      left: `${fx(tx - tq)}px`,
      top: `${fx(ty - tq)}px`,
      width: `${fx(tq * 2)}px`,
      height: `${fx(tq * 2)}px`,
      '--d': '14s',
    },
    '<i class="bm-red"></i><i class="bm-green"></i>'
  );
  for (let i = 0; i < 4; i++) {
    const coming = i % 2 === 0;
    const s = M * 0.34; // (as big as it is when it's next to us)
    h += el(
      `bm-traffic${coming ? '' : ' bm-going'}`,
      {
        left: `${fx(vx - s / 2)}px`,
        top: `${fx(vy - s * 0.12)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s * 0.75)}px`,
        '--dx': `${fx((coming ? -1 : 1) * Math.min(vx, W - vx) * (wide ? 0.42 : 0.62))}px`,
        '--dy': `${fx((sill - vy) * 1.08)}px`,
        '--d': `${fx(between(r, 10, 13))}s`,
        '--delay': `${fx(-3 - i * 3.4)}s`,
      },
      `<svg viewBox="-100 -24 200 150">${carLights(coming)}</svg>`
    );
  }
  // the glass
  h += screen(`<defs>${dropPaint()}</defs>${wetGlass(r, W, sill, M)}`);
  for (let i = 0; i < 10; i++) {
    // new drops landing on it and growing, now and then
    const q = M * between(r, 0.007, 0.015);
    h += sprite(
      'bm-plink',
      between(r, 0.05, 0.93) * W,
      between(r, 0.05, 0.93) * sill,
      q * 2.4,
      q * 3,
      `${fx(-q * 1.2)} ${fx(-q * 1.5)} ${fx(q * 2.4)} ${fx(q * 3)}`,
      waterDrop(r, 0, 0, q, '#ffcf8a'),
      { '--d': `${fx(between(r, 5, 9))}s`, '--delay': `${fx(-r() * 9)}s` }
    );
  }
  for (let i = 0; i < 7; i++) {
    // and drops running down, stopping and starting
    const s = M * between(r, 0.02, 0.032);
    h += el(
      'bm-run',
      {
        left: `${fx(between(r, 0.05, 0.92) * W)}px`,
        top: `${fx(-s * 5)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s * 5)}px`,
        '--fall': `${fx(sill + s * 5)}px`,
        '--d': `${fx(between(r, 7, 13))}s`,
        '--delay': `${fx(-r() * 13)}s`,
      },
      RUNNER
    );
  }
  // (the win's mist, and what's drawn in it, go here: on the glass, behind the frame)
  h += el('bg-full bm-pane', {});
  // the frame and the sill, and what's on it
  const u = M * (wide ? 0.0012 : 0.00125); // (how big a unit of the drawings is)
  const base = sill + (H - sill) * 0.3;
  /**
   * Something on the sill at x, `size` times as big as it's drawn, with its shadow. w: how far that
   * reaches to either side, about.
   */
  const stand = (art, x, size = 1, w = 40) =>
    `<ellipse cx="${fx(x + w * u * size * 0.25)}" cy="${fx(base)}" rx="${fx(w * u * size * 1.2)}" ry="${fx(w * u * size * 0.16)}" style="fill:#120a07;fill-opacity:.55"/>${put(art, x, base, u * size)}`;
  const mug = wide ? W * 0.085 : W * 0.135;
  const candle = wide ? W * 0.3 : W * 0.4;
  h += stays(
    screen(
      `<defs>${sillPaint()}</defs>${windowFrame(W, H, M, side, sill)}` +
        (wide ? stand(BOOKS, W * 0.19, 1, 78) : '') +
        stand(MUG, mug, 1, 36) +
        stand(PAPER_BOAT, wide ? W * 0.79 : W * 0.66, 0.8, 44) +
        stand(HOUSE_PLANT, wide ? W * 0.9 : W * 0.86, 1.05, 30) +
        stand(CANDLE_GLASS, candle, 0.9, 26) +
        `<ellipse cx="0" cy="${fx(H)}" rx="${fx(M * 0.9)}" ry="${fx(M * 0.5)}" style="fill:url(#bm-lamp)"/>`
    )
  );
  // steam from the mug, and the candle's flame
  for (let i = 0; i < 2; i++)
    h += sprite(
      'bm-steam',
      mug - 22 * u,
      base - 150 * u,
      44 * u,
      70 * u,
      '-22 -70 44 70',
      `<path d="${i ? 'M6 0C-6-14 16-26 4-42C-4-54 8-60 4-68' : 'M-5 0C8-14-14-28-4-44C4-56-8-60-3-69'}" style="fill:none;stroke:#fff;stroke-opacity:.5;stroke-width:6;stroke-linecap:round"/>`,
      { '--d': '5s', '--delay': `${-i * 2.5}s` }
    );
  h += sprite(
    'bm-flameglow',
    candle - 90 * u,
    base - 125 * u,
    180 * u,
    180 * u,
    '-90 -90 180 180',
    '<circle r="90" style="fill:url(#bm-flameglow)"/>',
    { '--d': '2.7s' }
  );
  return (
    h +
    sprite('bm-candleflame', candle - 9 * u, base - 59 * u, 18 * u, 27 * u, '-10 -28 20 30', CANDLE_FLAME, {
      '--d': '1.3s',
    })
  );
}

/**
 * Win: the glass mists over, a finger draws a smiling sun in it, with a heart
 * and a star, and the sun lights up: warm light spreads from it over the wet
 * glass, and drops run down from where the finger was.
 */
function rainyWindowWin(r, W, H) {
  const M = Math.min(W, H);
  const { side, sill } = layout.rain;
  const q = M * 0.125; // the sun, from its middle to its edge
  const [x, y] = [W / 2, sill * 0.4];
  let h = el('bm-fog', {
    left: `${fx(side)}px`,
    right: `${fx(side)}px`,
    top: `${fx(side)}px`,
    height: `${fx(sill - side)}px`,
  });
  h += el('bm-sunlight', {
    left: `${fx(x - M * 0.75)}px`,
    top: `${fx(y - M * 0.75)}px`,
    width: `${fx(M * 1.5)}px`,
    height: `${fx(M * 1.5)}px`,
  });
  // the finger's lines: [path, when it starts, how long it takes]
  const lines = [
    [`M${fx(q)} 0A${fx(q)} ${fx(q)} 0 1 1 ${fx(q * 0.985)} ${fx(-q * 0.17)}`, 0.45, 0.6],
    [`M${fx(-q * 0.42)} ${fx(q * 0.24)}Q0 ${fx(q * 0.78)} ${fx(q * 0.42)} ${fx(q * 0.24)}`, 1.1, 0.2],
    [
      `M${fx(-q * 0.34)} ${fx(-q * 0.32)}v${fx(q * 0.16)}M${fx(q * 0.34)} ${fx(-q * 0.32)}v${fx(q * 0.16)}`,
      1.25,
      0.15,
    ],
    ...Array.from({ length: 9 }, (_, i) => {
      const a = ((i * 40 - 90) * Math.PI) / 180;
      const [c, s] = [Math.cos(a), Math.sin(a)];
      return [
        `M${fx(c * q * 1.32)} ${fx(s * q * 1.32)}L${fx(c * q * 1.78)} ${fx(s * q * 1.78)}`,
        1.4 + i * 0.06,
        0.12,
      ];
    }),
  ];
  /** Lines drawn on the misted glass: clear, with a thin wet edge; `lit`: a second set over them, that lights up. */
  const drawn = (some, w, lit) =>
    some
      .map(([d, t, secs]) => {
        const time = `--t:${fx(t)}s;--d:${secs}s`;
        return lit
          ? `<path d="${d}" style="stroke:#ffdf8a;stroke-width:${fx(w * 0.72)}"/>`
          : `<path class="bm-line" pathLength="1" d="${d}" style="${time};stroke:#dfe8f8;stroke-opacity:.5;stroke-width:${fx(w * 1.22)}"/><path class="bm-line" pathLength="1" d="${d}" style="${time};stroke:#141b34;stroke-width:${fx(w)}"/>`;
      })
      .join('');
  const w = M * 0.021;
  const box = q * 2;
  /** The place for a drawing about (cx, cy), s px to each side of it. */
  const place = (cx, cy, s) => [
    cx - s,
    cy - s,
    s * 2,
    s * 2,
    `${fx(-s)} ${fx(-s)} ${fx(s * 2)} ${fx(s * 2)}`,
  ];
  h += sprite('bm-drawing', ...place(x, y, box), drawn(lines, w));
  h += sprite('bm-drawing bm-shining', ...place(x, y, box), drawn(lines, w, true));
  // a heart and a star, smaller, one on each side below it
  const s = M * 0.05;
  const heart = [
    [
      `M0 ${fx(s * 0.95)}C${fx(-s * 1.5)} ${fx(-s * 0.1)} ${fx(-s * 0.95)} ${fx(-s * 1.2)} 0 ${fx(-s * 0.4)}C${fx(s * 0.95)} ${fx(-s * 1.2)} ${fx(s * 1.5)} ${fx(-s * 0.1)} 0 ${fx(s * 0.95)}`,
      2,
      0.4,
    ],
  ];
  const star = [
    [
      `M${[0, 144, 288, 72, 216, 0].map((a) => `${fx(Math.sin((a * Math.PI) / 180) * s * 1.4)} ${fx(-Math.cos((a * Math.PI) / 180) * s * 1.4)}`).join('L')}`,
      2.35,
      0.45,
    ],
  ];
  const off = Math.min(W * 0.3, M * 0.5);
  h += sprite('bm-drawing', ...place(x - off, y + q * 2.7, s * 2), drawn(heart, w * 0.75));
  h += sprite('bm-drawing', ...place(x + off, y + q * 2.5, s * 2), drawn(star, w * 0.75));
  // drops running down from the lines
  for (const [dx, dy, t] of [
    [-q * 0.55, q * 0.84, 1.3],
    [q * 0.36, q * 0.94, 1.6],
    [-off, q * 2.7 + s, 2.5],
    [off - s * 0.68, q * 2.5 + s * 0.95, 2.8],
  ]) {
    const d = M * 0.022;
    h += el(
      'bm-trickle',
      {
        left: `${fx(x + dx - d / 2)}px`,
        top: `${fx(y + dy - d * 4.4)}px`,
        width: `${fx(d)}px`,
        height: `${fx(d * 5)}px`,
        '--fall': `${fx(M * between(r, 0.16, 0.3))}px`,
        '--t': `${t}s`,
      },
      RUNNER
    );
  }
  return h;
}

// ======================================================================
// Lavender
// ======================================================================

const LAV = { deep: '#533795', mid: '#7a59c4', light: '#a184e2', pale: '#cfbdf5', stem: '#869a72' };

/**
 * A stalk of lavender from its foot at (x, y), `tall` px high and leaning
 * `lean` px over: a thin stem with narrow leaves low down, and a spike of
 * florets in rings, close together at the tip, the lowest a little apart. bud:
 * how big they are.
 */
function lavenderStalk(r, x, y, tall, lean, bud) {
  const [cx, cy] = [x + lean * 0.3, y - tall * 0.5]; // (which way the stem bends)
  const [tx, ty] = [x + lean, y - tall];
  /** A point on the stem, u of the way down it from the tip, and which way it leans there (degrees). */
  const on = (u) => [
    (1 - u) * (1 - u) * tx + 2 * u * (1 - u) * cx + u * u * x,
    (1 - u) * (1 - u) * ty + 2 * u * (1 - u) * cy + u * u * y,
    (Math.atan((lean * (1.4 - 0.8 * u)) / tall) * 180) / Math.PI,
  ];
  let leaves = '';
  for (const side of [-1, 1, -1]) {
    const [lx, ly] = on(between(r, 0.72, 0.94));
    const long = tall * between(r, 0.14, 0.24);
    leaves += `M${fx(lx)} ${fx(ly)}Q${fx(lx + side * long * 0.1)} ${fx(ly - long * 0.7)} ${fx(lx + side * long * 0.34)} ${fx(ly - long)}Q${fx(lx + side * long * 0.3)} ${fx(ly - long * 0.36)} ${fx(lx)} ${fx(ly)}Z`;
  }
  const spike = between(r, 0.28, 0.36); // how much of the stalk it takes
  const parts = { [LAV.deep]: '', [LAV.mid]: '', [LAV.light]: '', [LAV.pale]: '' }; // (the pale ones in front)
  const rings = 8;
  for (let k = rings - 1; k >= 0; k--) {
    const t = k / (rings - 1);
    const [bx, by, a] = on(t ** 1.12 * spike);
    const s = bud * (0.5 + 0.62 * Math.sin((0.16 + t * 0.66) * Math.PI));
    /**
     * A floret of the ring: `side` across it (-1 to 1), `up` along the stem, turned `turn` degrees;
     * rx, ry: half its width and half its length.
     */
    const floret = (side, up, turn, rx, ry) => {
      const [px, py] = go(...go(bx, by, a + 90, side * s), a, up * s);
      return oval(px, py, s * rx, s * ry, a + turn);
    };
    // three below, pointing up and out, and two smaller ones over them
    parts[LAV.deep] += floret(-0.72, 0, -40, 0.32, 0.74) + floret(0.72, 0, 40, 0.32, 0.74);
    parts[LAV.mid] += floret(-0.36, 0.3, -20, 0.32, 0.72) + floret(0.36, 0.3, 20, 0.32, 0.72);
    parts[LAV.light] += floret(0, 0.36, 0, 0.3, 0.7);
    // here and there one is open
    if (r() < 0.55) parts[LAV.pale] += floret(pick(r, [-1.05, 1.05, 0.08]), 0.62, 0, 0.24, 0.24);
  }
  const [hx, hy, ha] = on(0);
  parts[LAV.light] += oval(...go(hx, hy, ha, bud * 0.7), bud * 0.24, bud * 0.5, ha);
  return (
    `<path d="${leaves}" style="fill:#93a881"/><path d="M${fx(x)} ${fx(y)}Q${fx(cx)} ${fx(cy)} ${fx(tx)} ${fx(ty)}" style="fill:none;stroke:${LAV.stem};stroke-width:${fx(Math.max(1, bud * 0.42))};stroke-linecap:round"/>` +
    Object.entries(parts)
      .map(([color, d]) => (d ? `<path d="${d}" style="fill:${color}"/>` : ''))
      .join('')
  );
}

/** n lavender stalks standing in a w x h box, their feet along the bottom, with buds `bud` px or so. */
function lavenderStalks(r, w, h, n, bud = h * 0.034) {
  const list = [];
  // (one in each of n strips, so there are no gaps; the tall ones behind)
  for (let i = 0; i < n; i++)
    list.push([((i + r()) / n) * w, h * between(r, 0.52, 1), between(r, -h * 0.09, h * 0.09)]);
  list.sort((a, b) => b[1] - a[1]);
  return list
    .map(([x, tall, lean]) => lavenderStalk(r, x, h, tall, lean, bud * (0.75 + (tall / h) * 0.25)))
    .join('');
}

/** A bee (wings in their own layer, buzzing). */
const BEE =
  '<svg viewBox="-12 -9 24 18">' +
  '<ellipse cx="1" cy="1" rx="7.5" ry="5" style="fill:#f2c23a"/>' +
  '<path d="M7.6.2 11.2 1.7 7.6 2.8Z" style="fill:#3b2b18"/>' +
  '<path d="M-1.6-3.7C-2.8-1-2.8 3-1.6 5.7L.2 5.95C-1 3-1-1 .2-3.95ZM2.4-3.9C1.2-1 1.2 3 2.4 5.9L4.2 5.5C3 3 3-1 4.2-3.5ZM6-2.7C5-.5 5 2.5 6 4.7L7.2 3.8C6.6 2.3 6.6-.3 7.2-1.8Z" style="fill:#3b2b18"/>' +
  '<circle cx="-7" cy="0" r="3.4" style="fill:#3b2b18"/><circle cx="-8.2" cy="-.6" r=".9" style="fill:#fff"/>' +
  '<path d="M-8.6-2.6-10.6-6M-6.6-3-7.4-6.6" style="stroke:#3b2b18;stroke-width:.8;stroke-linecap:round"/>' +
  '</svg>' +
  '<i class="bm-beewings"><svg viewBox="-12 -9 24 18"><ellipse cx="-1" cy="-5.5" rx="4.2" ry="3" style="fill:#e9f1ff;fill-opacity:.8;stroke:#9fb0c9;stroke-width:.5"/><ellipse cx="3" cy="-5" rx="3.4" ry="2.4" style="fill:#e9f1ff;fill-opacity:.7;stroke:#9fb0c9;stroke-width:.5"/></svg></i>';

/** A lavender bud about (0, 0), 16 long (for the win's gust). */
const BUD_SHAPE = `<ellipse rx="4" ry="8" style="fill:${LAV.mid}"/><ellipse cx="-1" cy="-2" rx="1.6" ry="4" style="fill:${LAV.pale};fill-opacity:.7"/>`;

/** A soft cloud `w` px wide, its middle at (x, y): white heaps over their own lilac shade, flat underneath. */
function softCloud(x, y, w) {
  const heaps = [
    [-0.36, 0.0, 0.1],
    [-0.23, -0.045, 0.13],
    [-0.06, -0.1, 0.17],
    [0.13, -0.075, 0.15],
    [0.27, -0.02, 0.11],
    [0.38, 0.015, 0.075],
  ];
  /** All of its heaps at `k` of their size, moved by (dx, dy) of its width. */
  const all = (dx, dy, k) =>
    heaps
      .map(([px, py, q]) => oval(x + (px + dx) * w, y + (py + dy) * w, q * w * k, q * w * k * 0.92))
      .join('');
  return (
    `<path d="${all(0, 0, 1)}${oval(x, y + w * 0.05, w * 0.44, w * 0.055)}" style="fill:#cfc8ea;fill-opacity:.85"/>` +
    `<path d="${all(0.004, -0.022, 0.92)}${oval(x, y + w * 0.02, w * 0.41, w * 0.04)}" style="fill:#ece8f8"/><path d="${all(0.012, -0.045, 0.76)}" style="fill:#fff"/>`
  );
}

/** A cypress: narrow, dark and pointed, its foot at (x, y), `h` px tall. */
const cypress = (x, y, h) => {
  const w = h * 0.105;
  /** Its outline, or only the part right of `from` (the side the sun is on). */
  const side = (from) =>
    `M${fx(x)} ${fx(y - h)}C${fx(x + w * 0.9)} ${fx(y - h * 0.62)} ${fx(x + w * 1.1)} ${fx(y - h * 0.26)} ${fx(x + w * 0.7)} ${fx(y - h * 0.08)}Q${fx(x + w * 0.5)} ${fx(y - h * 0.035)} ${fx(x)} ${fx(y - h * 0.035)}Q${fx(x + from * w * 0.5)} ${fx(y - h * 0.035)} ${fx(x + from * w * 0.7)} ${fx(y - h * 0.08)}C${fx(x + from * w * 1.1)} ${fx(y - h * 0.26)} ${fx(x + from * w * 0.9)} ${fx(y - h * 0.62)} ${fx(x)} ${fx(y - h)}Z`;
  return (
    `<path d="M${fx(x)} ${fx(y - h * 0.06)}V${fx(y)}" style="stroke:#6d5642;stroke-width:${fx(w * 0.36)}"/>` +
    `<path d="${side(-1)}" style="fill:#465a3f"/><path d="${side(0.1)}" style="fill:#617b55"/>`
  );
};

/** Path data of an arch standing on (x, y): `w` wide and `h` high, round at the top. */
const archway = (x, y, w, h) =>
  `M${fx(x)} ${fx(y)}V${fx(y - h + w / 2)}A${fx(w / 2)} ${fx(w / 2)} 0 0 1 ${fx(x + w)} ${fx(y - h + w / 2)}V${fx(y)}Z`;
// The colours of the farmhouse: [in the light, in the shade] each, and its stones, tiles and shutters.
const MAS = {
  wall: ['#f6e8cb', '#dfc8a2'],
  stone: '#cdb287',
  roof: ['#d9835a', '#b9603c', '#8f4529'],
  shutter: ['#8fa9dc', '#6a83ba'],
};
/** A roof of round tiles from x0 to x1: its eaves at y, its ridge `up` higher and `inn` in from each side. */
const tiled = (x0, x1, y, up, inn) => {
  let rows = '';
  for (let x = x0 + 2.4; x < x1 - 1; x += 3.1) {
    // (a line between two rows of tiles, from the ridge down to the eaves)
    const t = (x - x0) / (x1 - x0);
    rows += `M${fx(x0 + inn + t * (x1 - x0 - 2 * inn))} ${fx(y - up)}L${fx(x)} ${fx(y)}`;
  }
  return (
    `<path d="M${x0} ${y}L${x0 + inn} ${y - up}H${x1 - inn}L${x1} ${y}Z" style="fill:${MAS.roof[0]}"/>` +
    `<path d="${rows}" style="stroke:${MAS.roof[1]};stroke-width:.9"/>` +
    // the ridge, and the ends of the tiles along the eaves, with their shade on the wall
    `<path d="M${x0 + inn - 0.6} ${y - up}H${x1 - inn + 0.6}" style="stroke:#e9a27a;stroke-width:1.8;stroke-linecap:round"/>` +
    `<path d="M${x0 + 1.5} ${y + 2.6}H${x1 - 1.5}" style="stroke:#7d5a3c;stroke-opacity:.35;stroke-width:2.6"/>` +
    `<path d="M${x0 + 0.8} ${y + 0.5}H${x1 - 0.4}" style="stroke:${MAS.roof[2]};stroke-width:2.2;stroke-dasharray:1.9 1.2;stroke-linecap:round"/>`
  );
};
/** A window of the farmhouse, its foot at (x, y), `w` x `h`, its shutters open; `lit`: someone's home. */
const shuttered = (x, y, w, h, lit) =>
  `<path d="M${x - 0.7} ${y + 0.8}V${y - h - 0.8}H${x + w + 0.7}V${y + 0.8}Z" style="fill:#fff6e2"/>` +
  `<path d="M${x} ${y}V${y - h}H${x + w}V${y}Z" style="fill:${lit ? '#ffd98a' : '#5d6f8c'}"/>` +
  `<path d="M${x + w / 2} ${y}V${y - h}M${x} ${fx(y - h * 0.55)}H${x + w}" style="stroke:#fff6e2;stroke-width:.7"/>` +
  [x - w * 0.62 - 0.8, x + w + 0.8]
    .map(
      (a, i) =>
        `<path d="M${fx(a)} ${y + 0.4}V${fx(y - h - 0.4)}h${fx(w * 0.62)}V${y + 0.4}Z" style="fill:${MAS.shutter[i ? 0 : 1]}"/><path d="M${fx(a + w * 0.12)} ${fx(y - h * 0.24)}h${fx(w * 0.38)}M${fx(a + w * 0.12)} ${fx(y - h * 0.5)}h${fx(w * 0.38)}M${fx(a + w * 0.12)} ${fx(y - h * 0.76)}h${fx(w * 0.38)}" style="stroke:#5a72a8;stroke-width:.6"/>`
    )
    .join('');
/** A pot with lavender in it, standing at (x, 0). */
const lavenderPot = (x) =>
  `<path d="M${x - 2.4} -3.600L${x - 1.8} 0H${x + 1.8}L${x + 2.4} -3.600Z" style="fill:#c8714a"/><path d="M${x} -3.600V-9M${x - 1.2} -3.600L${x - 2.6} -8M${x + 1.2} -3.600L${x + 2.6} -8" style="stroke:#7f9a62;stroke-width:.8"/><path d="M${x} -7.500V-10.500M${x - 2.4} -7L${x - 3.2} -9.500M${x + 2.4} -7L${x + 3.2} -9.500" style="stroke:#7d5cc6;stroke-width:1.9;stroke-linecap:round"/>`;

// An old stone farmhouse of Provence, 100 wide and 66 high, standing on y = 0 from x = 0: a barn with an
// arched door, the house with blue shutters and a vine round its door, and a wing where someone is at home.
const FARMHOUSE = (() => {
  const { wall, stone } = MAS;
  /** A wall from x0 to x1, `h` high, in the shade on its left (the sun is on the right). */
  const side = (x0, x1, h) =>
    `<path d="M${x0} 0V${-h}H${x1}V0Z" style="fill:${wall[0]}"/><path d="M${x0} 0V${-h}H${fx(x0 + (x1 - x0) * 0.16)}L${fx(x0 + (x1 - x0) * 0.1)} 0Z" style="fill:${wall[1]}"/>`;
  // stones that show in the walls, and up the corners
  let [stones, corners] = ['', ''];
  for (const [x, y] of [
    [29, 12],
    [33, 39],
    [66, 8],
    [52, 24],
    [28, 27],
    [69, 32],
    [3, 20],
    [18, 6],
    [94, 20],
    [78, 4],
    [96, 6],
    [45, 42],
  ])
    stones += `M${x} ${-y}h3.200M${x + 1.5} ${-y - 1.8}h3.400M${x - 0.8} ${-y + 1.8}h2.400`;
  for (const [x, h] of [
    [24.2, 44],
    [73.6, 44],
    [98.6, 26],
  ])
    for (let y = 1.5; y < h - 2; y += 4)
      corners += `M${x - (y % 8 < 4 ? 0 : 0.8)} ${fx(-y)}h${y % 8 < 4 ? 1.8 : 3}`;
  // the vine: leaves up one side of the door and over it, with bunches of flowers
  const leaves = [
    [43.5, 2],
    [42.8, 6],
    [43.6, 10],
    [42.6, 14],
    [44, 18],
    [46.5, 21],
    [50, 22.5],
    [54, 22],
    [57.5, 20.5],
    [60, 17.5],
    [47, 24.5],
    [52, 25.5],
    [40, 20],
    [38, 23],
    [61.5, 14],
  ];
  return (
    // the chimneys
    `<path d="M34 -52V-63H39.500V-52Z" style="fill:${wall[1]}"/><path d="M36.500 -52V-63H39.500V-52Z" style="fill:${wall[0]}"/><path d="M33 -62.500H40.500" style="stroke:${MAS.roof[1]};stroke-width:2.2;stroke-linecap:round"/><path d="M87 -34V-42H91V-34Z" style="fill:${wall[1]}"/><path d="M86.200 -41.500H91.800" style="stroke:${MAS.roof[1]};stroke-width:1.8;stroke-linecap:round"/>` +
    // the barn, the wing, and the house between them
    side(1, 26, 22) +
    side(73, 100, 27) +
    side(24, 75, 45) +
    `<path d="${stones}" style="stroke:${stone};stroke-opacity:.6;stroke-width:1.1;stroke-linecap:round"/>` +
    `<path d="${corners}" style="stroke:#fff6e2;stroke-width:2.4"/>` +
    tiled(-1.5, 24.5, -22, 10, 2) +
    tiled(74.5, 102, -27, 10.5, 2) +
    tiled(21.5, 77.5, -45, 13, 5) +
    // the barn's door
    `<path d="${archway(6, 0, 12, 17)}" style="fill:#fff0d2"/><path d="${archway(7.2, 0, 9.6, 15.6)}" style="fill:#8a6a4c"/><path d="M12 0V-15.400M7.200 -6.500H16.800" style="stroke:#6b4f37;stroke-width:.9"/>` +
    // the windows
    shuttered(32.5, -28, 5.4, 9, false) +
    shuttered(47, -28, 5.4, 9, true) +
    shuttered(61.5, -28, 5.4, 9, false) +
    shuttered(31.5, -6, 6, 9.5, true) +
    shuttered(65, -6, 5.4, 9.5, false) +
    shuttered(83.5, -8, 6.5, 10, true) +
    // the front door, up a step, and the vine round it
    `<path d="${archway(46.4, 0, 10.4, 18)}" style="fill:#fff6e2"/><path d="${archway(47.8, -1, 7.6, 15.4)}" style="fill:${MAS.shutter[1]}"/><path d="M51.600 -1V-16M49 -4V-9M54.200 -4V-9" style="stroke:#50689f;stroke-width:.8"/><circle cx="53" cy="-7.500" r=".7" style="fill:#ffe9b0"/><path d="M45 -.600H58.400" style="stroke:#d8c3a0;stroke-width:1.8"/>` +
    `<path d="${leaves.map(([x, y], i) => oval(x, -y, 2.7, 2.1, i * 47)).join('')}" style="fill:#6f8f52"/><path d="${leaves.map(([x, y], i) => oval(x + 0.6, -y - 0.7, 1.6, 1.2, i * 31)).join('')}" style="fill:#94b06c"/>` +
    `<path d="${leaves
      .filter((_, i) => i % 2)
      .map(([x, y]) => oval(x + 1, -y + 0.4, 1.15, 1.15) + oval(x - 0.8, -y + 1.6, 0.85, 0.85))
      .join('')}" style="fill:#e58bb4"/>` +
    lavenderPot(61.5) +
    lavenderPot(80) +
    lavenderPot(94.5)
  );
})();
/** The farmhouse, `w` px wide, standing at (x, y). */
const farmhouse = (x, y, w) => put(FARMHOUSE, x, y, w / 100);

// The village's walls: [towards the sun, away from it] each, a little faded by the distance; its shutters; its roofs.
const VILLAGE = {
  walls: [
    ['#f8ecd9', '#dcc8b6'],
    ['#f6dfc6', '#d8bca6'],
    ['#f3d3bf', '#d2ae9e'],
    ['#fbf3e6', '#e0d2c3'],
  ],
  shutters: ['#9aaed0', '#a9b99a', '#c08f86', '#8f93b8'],
  roof: ['#dfa184', '#c98a6e', '#b0735c'],
};
/**
 * One of the village's houses, its foot at (a, b) in hundredths of the hill's width from the middle of
 * its foot (b is up), `w` wide and `h` high to the eaves. The `i`-th: every one is a little different,
 * and every third has its gable on the side of the sun.
 */
function villageHouse([a, b, w, h], i) {
  const [lit, dim] = VILLAGE.walls[i % 4];
  const [tile, shade, dark] = VILLAGE.roof;
  const g = w * (i % 3 ? 0.36 : 0.42); // (how wide its gable end is)
  const up = 2.2 + (i % 2) * 0.6;
  const sun = i % 3 === 0;
  // the gable end from x0, and the long side beside it, under the slope of the roof that we see
  const x0 = sun ? a + w - g : a;
  const [s0, s1] = sun ? [a, a + w - g] : [a + g, a + w];
  const [y0, eaves, ridge] = [-b, -b - h, -b - h - up];
  const far = sun ? s0 + 0.5 : s1 - 0.5; // (where the ridge ends)
  let [glass, shut] = ['', ''];
  const n = s1 - s0 > 5 ? 2 : 1;
  for (let row = 0; row < (h > 5.6 ? 2 : 1); row++)
    for (let k = 0; k < n; k++) {
      if (row && (i + k) % 3 === 0) continue; // (not every house has them all)
      const [x, y] = [s0 + ((k + 0.5) / n) * (s1 - s0) - 0.45, eaves + 1.3 + row * 2.7];
      glass += `M${fx(x)} ${fx(y)}h.9v1.500h-.9Z`;
      shut += `M${fx(x - 0.55)} ${fx(y)}h.45v1.500h-.45ZM${fx(x + 1)} ${fx(y)}h.45v1.500h-.45Z`;
    }
  glass += `M${fx(x0 + g / 2 - 0.4)} ${fx(eaves + 1)}h.8v1.300h-.8Z`;
  return (
    `<path d="M${fx(s0)} ${y0}V${fx(eaves)}H${fx(s1)}V${y0}Z" style="fill:${sun ? dim : lit}"/>` +
    `<path d="M${fx(x0)} ${y0}V${fx(eaves)}L${fx(x0 + g / 2)} ${fx(ridge)}L${fx(x0 + g)} ${fx(eaves)}V${y0}Z" style="fill:${sun ? lit : dim}"/>` +
    `<path d="${shut}" style="fill:${VILLAGE.shutters[(i * 3) % 4]}"/><path d="${glass}" style="fill:#8f7f8f"/>` +
    // the roof: the slope we see, the edge over the gable, and the shade under the eaves
    `<path d="M${fx(s0)} ${fx(eaves + 0.35)}H${fx(s1)}" style="stroke:${dark};stroke-opacity:.45;stroke-width:.8"/>` +
    `<path d="M${fx(x0 + g / 2)} ${fx(ridge)}H${fx(far)}L${fx(sun ? s0 - 0.6 : s1 + 0.6)} ${fx(eaves)}H${fx(sun ? s1 + 0.2 : s0 - 0.2)}Z" style="fill:${sun ? shade : tile}"/>` +
    `<path d="M${fx(x0 - 0.5)} ${fx(eaves + 0.3)}L${fx(x0 + g / 2)} ${fx(ridge)}L${fx(x0 + g + 0.5)} ${fx(eaves + 0.3)}" style="fill:none;stroke:${sun ? tile : dark};stroke-width:.8;stroke-linejoin:round"/>` +
    (i % 4 === 1
      ? `<path d="M${fx(s0 + (s1 - s0) * 0.6)} ${fx(ridge + 1)}v-2.200h1.200v2.200Z" style="fill:${dim}"/>`
      : '')
  );
}
// Where they stand, from the top of the hill down: see villageHouse.
const VILLAGE_HOUSES = [
  [2, 21.5, 10, 7],
  [-17, 19.5, 9, 6.5],
  [11, 17, 9, 6.5],
  [-9.5, 17.5, 8, 5.6],
  [-24, 14, 9, 6],
  [-14.5, 12.5, 9, 6.5],
  [-3, 14, 9.5, 7],
  [7, 12, 9, 6],
  [17, 12.5, 8.5, 6],
  [-30, 8.5, 8.5, 5.4],
  [-21, 7.5, 8.5, 6],
  [-10, 8, 9.5, 6],
  [1.5, 7.5, 9.5, 6.2],
  [13, 7, 9, 5.8],
  [23, 7, 8, 5],
];

/** A village on its hill a long way off, `w` px across, the foot of the hill at (x, y): houses one over another up to a church with its bell tower, a wall round them, and a road up to its gate. */
function hillVillage(r, x, y, w) {
  const [[LIT, DIM]] = VILLAGE.walls;
  // trees all over the hill: those higher up are behind the houses
  let [behind, trees] = ['', ''];
  for (let i = 0; i < 26; i++) {
    const a = -46 + i * 3.7 + between(r, -1, 1);
    const up = (1 - (a / 50) ** 2) * between(r, 3, 15) + 1;
    const tree = oval(a, -up, between(r, 1.6, 2.8), between(r, 1.3, 2.2));
    if (up > 5.5 && Math.abs(a) < 34) behind += tree;
    else trees += tree;
  }
  /** Cypresses on the hill: [foot across, foot up, height] each. */
  const dark = [
    [-34, 6, 8],
    [-31.8, 6.5, 6],
    [21.5, 17, 7],
    [33.5, 5, 7.5],
    [-19.5, 19.5, 7],
  ]
    .map(
      ([a, b, h]) =>
        `M${a} ${-b - h}Q${fx(a + h * 0.2)} ${fx(-b - h * 0.3)} ${a} ${-b}Q${fx(a - h * 0.2)} ${fx(-b - h * 0.3)} ${a} ${-b - h}Z`
    )
    .join('');
  // the wall round the foot of the village, with its gate and two round towers
  const wall =
    `<path d="M-35 -3.500L-33 -9.500Q-2 -7 31 -8.500L34 -3Q0 -1.500 -35 -3.500Z" style="fill:${DIM}"/><path d="M-4 -2.400V-7.600Q14 -7.600 31 -8.500L34 -3Q16 -2 -4 -2.400Z" style="fill:#efdfca"/>` +
    '<path d="M-28 -5.500h3M-20 -4.600h3M-12 -6h3M8 -4.400h3M16 -6h3M23 -4.600h3" style="stroke:#c4ad98;stroke-width:.6;stroke-linecap:round"/>' +
    [-35, 30.5]
      .map(
        (a) =>
          `<path d="M${a} -2V-11.500H${a + 5}V-2Z" style="fill:${DIM}"/><path d="M${a + 2} -2V-11.500H${a + 5}V-2Z" style="fill:${LIT}"/><path d="M${a - 0.8} -11.300L${a + 2.5} -15L${a + 5.8} -11.300Z" style="fill:${VILLAGE.roof[1]}"/>`
      )
      .join('') +
    `<path d="${archway(-2.6, -2.2, 5, 6)}" style="fill:${LIT}"/><path d="${archway(-1.7, -2.2, 3.2, 4.6)}" style="fill:#8f7f8f"/>`;
  // the church: its nave with a round window, and its tower, with a clock, and a bell in an iron cage on top
  const church =
    `<path d="M-15 -22V-31.500L-10.500 -34.500L-6 -31.500V-22Z" style="fill:${DIM}"/><path d="M-10.500 -34.500H-3V-31.500H-6Z" style="fill:${VILLAGE.roof[0]}"/><path d="M-15.600 -31.200L-10.500 -34.700L-5.600 -31.200" style="fill:none;stroke:${VILLAGE.roof[2]};stroke-width:.9"/><circle cx="-10.500" cy="-29.600" r="1.300" style="fill:#8f7f8f"/>` +
    `<path d="M-6 -20V-41.500H1V-20Z" style="fill:${DIM}"/><path d="M-3.500 -20V-41.500H1V-20Z" style="fill:${LIT}"/>` +
    `<path d="M-6.800 -41.500H1.800M-6.300 -34H1.300" style="stroke:#cdb49e;stroke-width:1.1"/>` +
    `<path d="${archway(-3.6, -35.2, 2.4, 4.8)}" style="fill:#8f7f8f"/><circle cx="-2.400" cy="-31.200" r="1.500" style="fill:#fffaf0;stroke:#a58f94;stroke-width:.4"/><path d="M-2.400 -31.200V-32.200M-2.400 -31.200H-1.700" style="stroke:#6f6070;stroke-width:.35"/>` +
    '<path d="M-5 -42V-45.500Q-5 -49 -2.500 -49.500Q0 -49 0 -45.500V-42M-3.300 -42V-46Q-3.300 -48.500 -2.500 -49.500Q-1.700 -48.500 -1.700 -46V-42M-5 -45.200H0M-2.500 -49.500V-52.500M-3.400 -51.500H-1.600" style="fill:none;stroke:#8a7a86;stroke-width:.5"/><path d="M-3.400 -43.200Q-3.300 -45.400 -2.500 -45.400Q-1.700 -45.400 -1.600 -43.200Z" style="fill:#c99a4e"/>';
  return put(
    '<path d="M-52 2C-40-2-34-12-24-18C-14-24 12-25 22-18C33-11 40-2 52 2Z" style="fill:#a9ae9c"/><path d="M4-23C14-23 18-21 22-18C33-11 40-2 52 2H18C16-6 12-16 4-23Z" style="fill:#b7bba4"/>' +
      church +
      `<path d="${behind}" style="fill:#8a9a80"/>` +
      VILLAGE_HOUSES.map(villageHouse).join('') +
      `<path d="${dark}" style="fill:#76886f"/>` +
      wall +
      // the road up to the gate, and trees below the wall
      '<path d="M-1.700 -2.200Q-2 -1 4 -.400T12 2H4Q2 1 -3 .600T1.500 -2.200Z" style="fill:#e2d6bb"/>' +
      `<path d="${trees}" style="fill:#8a9a80"/>`,
    x,
    y,
    w / 104
  );
}

/** An olive tree standing on (0, 0), about 40 across and 34 high. */
const OLIVE =
  '<path d="M-3 0C-1-6-4-10-6-15L-3-16L0-11L4-17L7-16C4-10 2-6 4 0Z" style="fill:#8a7460"/>' +
  '<path d="M-19-17C-21-24-14-29-9-27C-6-34 6-35 9-28C15-30 21-24 18-18C16-13 8-13 4-15C-1-12-6-13-8-15C-12-12-18-13-19-17Z" style="fill:#7f9176"/><path d="M-18-20C-18-25-13-28-9-26C-6-32 4-33 7-27C11-28 15-25 14-22C9-24 6-21 2-22C-3-19-8-20-10-21C-13-18-16-18-18-20Z" style="fill:#a3b394"/>';

// The far rows run together into one colour, so a bush is only drawn from here on (0 is the horizon, 1 the bottom of the window).
const BUSHES_FROM = 0.085;
/** A bush of lavender in flower, its foot at (0, 0), 20 across and 17 high: leaves below, and stalks in every direction, light on the side the sun is. */
function lavenderBush(r) {
  const tones = { '#5f45a8': '', '#7455bd': '', '#8b6dd0': '', '#a68be2': '', '#c0aaf0': '' };
  const names = Object.keys(tones);
  let stems = '';
  const n = 62;
  for (let i = 0; i < n; i++) {
    const a = -82 + 164 * ((i * 0.618) % 1) + between(r, -2, 2);
    const long = between(r, 10.5, 15.5) * (1 - Math.abs(a) / 420);
    const [x0, y0] = go(0, -0.5, a, long * 0.36);
    const [x1, y1] = go(0, -0.5, a, long * between(r, 0.66, 0.72));
    const [x2, y2] = go(0, -0.5, a, long);
    stems += `M${fx(x0)} ${fx(y0)}L${fx(x1)} ${fx(y1)}`;
    const lit = Math.min(4, Math.max(0, Math.round(2 + (a / 82) * 1.7 + between(r, -0.75, 0.75))));
    tones[names[lit]] += `M${fx(x1)} ${fx(y1)}L${fx(x2)} ${fx(y2)}`;
  }
  return (
    `<ellipse cx="-2" cy=".600" rx="11.500" ry="3" style="fill:#4a3a72;fill-opacity:.35"/><path d="M-8.500 1C-12.500-4-8-11.500 0-11.500C8-11.500 12.500-4 8.500 1Q0 3-8.500 1Z" style="fill:#6e55b3"/><path d="M1-11.500C8-11.500 12.500-4 8.500 1Q6 1.600 3.500 1.900C7-4 6-9 1-11.500Z" style="fill:#8468c8"/><path d="M-7.500 1.200C-9-2.500-6-4.500 0-4.500C6-4.500 9-2.500 7.500 1.200Q0 2.900-7.500 1.200Z" style="fill:#7d8f6e"/>` +
    `<g style="fill:none;stroke-linecap:round"><path d="${stems}" style="stroke:#8b9f79;stroke-width:.35"/>${Object.entries(
      tones
    )
      .map(([c, d]) => `<path d="${d}" style="stroke:${c};stroke-width:1.050"/>`)
      .join('')}</g>`
  );
}

// The bicycle's shadow on flat ground, laid down towards us and to the left, as the evening
// sun is behind it on the right. (Light comes through the weave of its basket.)
const BICYCLE_SHADOW =
  '<g transform="matrix(1 0 .34 -.5 0 0)" style="opacity:.45;fill:none;stroke:#4a3a72;stroke-width:4;stroke-linecap:round;stroke-linejoin:round"><path d="M-57-22A21 21 0 1 1-15-22A21 21 0 1 1-57-22M16-22A21 21 0 1 1 58-22A21 21 0 1 1 16-22M-36-22L-4-22L-15-56M-58-49H-26M-54-49L-38-24M-36-22L-13-49M-4-22L27-52M-13-46C2-44 15-46 28-55M37-22L27-60C26-66 28-69 24-70L12-66M-10-32L2-12M-1-12H6M-14-32H-7M-22-60H-6M45-56L27-70M45-56L35-77M45-56V-79M45-56L55-77M45-56L62-69"/><path d="M30-57H60L55-38H35ZM32-50.500H58M34-44H56M37.500-57L40-38M45-57V-38M52.500-57L50-38" style="stroke-width:2.200"/></g>';

/**
 * Some stalks of lavender that something has bent, in a bush's units (lavenderBush). list:
 * [x, y, long, a, b, u] each: where it grows from, how long it is, the direction it sets off
 * in and the one it ends up in, and how far along it its flowers begin (0 to 1).
 */
function bentStalks(r, list) {
  const tones = { '#5f45a8': '', '#7455bd': '', '#8b6dd0': '', '#a68be2': '', '#c0aaf0': '' };
  const names = Object.keys(tones);
  let stems = '';
  for (const [x, y, long, a, b, u] of list) {
    const [mx, my] = go(x, y, a, long / 2);
    const [ex, ey] = go(mx, my, b, long / 2);
    // (the curve, cut in two where its flowers begin)
    const cut = (p, q) => p + (q - p) * u;
    const [ax, ay, bx, by] = [cut(x, mx), cut(y, my), cut(mx, ex), cut(my, ey)];
    const [cx, cy] = [cut(ax, bx), cut(ay, by)];
    stems += `M${fx(x)} ${fx(y)}Q${fx(ax)} ${fx(ay)} ${fx(cx)} ${fx(cy)}`;
    const lit = Math.min(4, Math.max(0, Math.round(2 + (b / 90) * 1.5 + between(r, -0.9, 0.9))));
    tones[names[lit]] += `M${fx(cx)} ${fx(cy)}Q${fx(bx)} ${fx(by)} ${fx(ex)} ${fx(ey)}`;
  }
  return (
    `<path d="${stems}" style="stroke:#8b9f79;stroke-width:.42"/>` +
    Object.entries(tones)
      .map(([c, d]) => (d ? `<path d="${d}" style="stroke:${c};stroke-width:1.050"/>` : ''))
      .join('')
  );
}

/**
 * The lavender that a wheel standing in it has pushed down and aside, for in front of the
 * wheel, about its foot (0, 0), in a bush's units. R: the wheel's radius; out: the side with
 * room for long stalks (-1 or 1), as on the other one they'd be in front of the pedals.
 */
function bentLavender(r, R, out) {
  const low = [];
  const long = [];
  for (const side of [-1, 1]) {
    // beside the tyre, from where it stands (u = 0) out to the sides of the wheel (1): the
    // nearer to it, the flatter
    for (let i = 12; i >= 0; i--) {
      const u = i / 12;
      low.push([
        side * R * (0.05 + (side === out ? 0.95 : 0.8) * u),
        between(r, -0.2, 1),
        R * (1.3 + 0.5 * u) * between(r, 0.84, 1.12) * (side === out ? 1 : 0.68),
        side * (40 - 36 * u + between(r, -7, 7)),
        side * (112 - 52 * u + between(r, -14, 12)),
        0.7,
      ]);
    }
    // longer ones that arch right over, their tips hanging
    const n = side === out ? 7 : 3;
    for (let i = 0; i < n; i++) {
      const u = (i + between(r, 0.1, 0.9)) / n;
      long.push([
        side * R * (0.25 + 0.8 * u),
        between(r, 0, 1),
        R * (side === out ? 1.9 + 0.75 * u : 1.35 + 0.25 * u) * between(r, 0.92, 1.08),
        side * (24 - 20 * u),
        side * between(r, 100, 134),
        0.76,
      ]);
    }
  }
  // in front of it, parted: the ones in the middle are the shortest
  for (let i = 0; i < 12; i++) {
    const u = ((i * 0.618) % 1) * 2 - 1;
    low.push([
      u * R * 0.85,
      between(r, 0.6, 1.1) + 0.6 * (1 - u * u),
      R * (0.55 + 0.5 * Math.abs(u)) * between(r, 0.8, 1.25),
      u * 26 + between(r, -14, 14),
      u * 74 + between(r, -20, 20),
      0.66,
    ]);
  }
  // the leaves about its foot
  let leaves = '';
  for (let i = 0; i < 26; i++) {
    const u = (i / 25) * 2 - 1;
    const x = u * R * 0.85;
    const a = u * 72 + between(r, -14, 14);
    const points = [go(x, 1, a - 90, 0.32), go(x, 1, a, R * between(r, 0.5, 0.95)), go(x, 1, a + 90, 0.32)];
    leaves += `M${points.map((p) => p.map(fx).join(' ')).join('L')}Z`;
  }
  return (
    `<ellipse cx="-1.500" cy="1.200" rx="${fx(R * 1.35)}" ry="1.700" style="fill:#4a3a72;fill-opacity:.35"/>` +
    `<path d="M${fx(-R)} 1C${fx(-R * 0.75)} 0 ${fx(-R * 0.55)} ${fx(-R * 0.5)} 0 ${fx(-R * 0.5)}C${fx(R * 0.55)} ${fx(-R * 0.5)} ${fx(R * 0.75)} 0 ${fx(R)} 1Q0 2.800 ${fx(-R)} 1Z" style="fill:#7d8f6e"/>` +
    `<g style="fill:none;stroke-linecap:round"><path d="${leaves}" style="fill:#8b9f79"/>${bentStalks(r, low)}${bentStalks(r, long)}</g>`
  );
}

/**
 * The bicycle where it stands in the field (as lavenderField has it): a bush behind each
 * wheel, and in front of it the lavender that it has bent.
 */
function bicycleAmongLavender({ x, y, k, gap }) {
  const r = seeded(21);
  const s = (gap * 0.8) / 20; // (a bush's scale there)
  const wheels = [
    [x - 36 * k, -1],
    [x + 37 * k, 1],
  ];
  const behind = wheels.map(
    ([wx, out], i) =>
      `<use href="#lav-bush${i}" transform="translate(${fx(wx + out * s)} ${fx(y - s * 0.4)}) scale(${fx(s * 0.9)} ${fx(s * 0.94)})"/>`
  );
  const front = wheels.map(([wx, out]) => put(bentLavender(r, (21 * k) / s, out), wx, y, s));
  return behind.join('') + put(BICYCLE, x, y, k) + front.join('');
}

/** How far apart the rows of a field are at its front edge (H, hz and M as lavenderField has them). */
const rowGap = (H, hz, M) => Math.min(M * 0.34, (H - hz) * 0.44);

/**
 * A field of lavender from the horizon (hz) down to H: rows of bushes running
 * to a point on it (vx), smaller and smaller, with bare earth between them. M
 * sets how far apart they are. bicycle: one standing in it, if there is one:
 * { x, y, k: its scale, gap: how far apart the rows are there, right: the row
 * that its front wheel is in (its other one is in the row before) }.
 */
function lavenderField(r, W, H, hz, M, vx, bicycle) {
  const deep = H - hz;
  const row = rowGap(H, hz, M);
  /** A row's middle, or a place beside it, t of the way down the field. */
  const at = (i, t) => vx + (i + 0.5) * row * t;
  // far off: each row a strip of colour with a side in the light and one in the shade
  const strips = { '#8568c9': '', '#ab91e6': '', '#6b50b0': '' };
  const far = BUSHES_FROM * 1.5;
  const reach = Math.ceil(Math.max(vx, W - vx) / (row * 0.03));
  for (let i = -Math.min(reach, 60); i < Math.min(reach, 60); i++) {
    /** The part of the row between a and b of its width (-.5 to .5). */
    const wedge = (a, b, c) =>
      (strips[c] +=
        `M${fx(vx)} ${fx(hz)}L${fx(at(i + a, far))} ${fx(hz + deep * far)}H${fx(at(i + b, far))}Z`);
    wedge(-0.4, 0.4, '#8568c9');
    wedge(0.1, 0.4, '#ab91e6');
    wedge(-0.4, -0.16, '#6b50b0');
  }
  // from there on: bushes, one behind another, each row of them down to the bottom
  const looks = 5;
  let kinds = '';
  for (let k = 0; k < looks; k++) kinds += `<g id="lav-bush${k}">${lavenderBush(r)}</g>`;
  let bushes = '';
  let stood = !bicycle;
  const step = 1 + (0.24 * row) / deep; // (from one bush to the next)
  for (let t = BUSHES_FROM; t < 1.12; t *= step) {
    const s = (row * t * 0.8) / 20;
    const y = hz + deep * t;
    if (!stood && y > bicycle.y) {
      bushes += bicycleAmongLavender(bicycle);
      stood = true;
    }
    for (let i = Math.floor(-vx / (row * t)) - 1; i <= (W - vx) / (row * t) + 1; i++) {
      const x = at(i, t);
      const k = s * between(r, 0.92, 1.1);
      const [look, dx, narrow] = [
        Math.floor(r() * looks),
        row * t * between(r, -0.03, 0.03),
        r() < 0.5 ? 1 : 0.94,
      ];
      let [aside, press] = [0, 1]; // (how far it stands to the side, and how much of its height it keeps)
      if (bicycle && (i === bicycle.right || i === bicycle.right - 1)) {
        const near = (y - bicycle.y) / bicycle.gap; // (how far in front of the bicycle it is)
        // beside the bicycle the rows stand back a little
        if (near > -0.5) aside = (i === bicycle.right ? 1 : -1) * row * t * 0.08 * Math.min(1, 1 + near * 2);
        // and the lavender in front of its wheels is lower, so that it hides only their bottom quarter
        if (near > 0) press = Math.min(1, (y - bicycle.y + bicycle.k * 11) / (k * 16));
        // (The first bush at the window's edge is the last one: only the top of another would show, a flat patch of flowers.)
        if (near > 0 && hz + (deep * t) / step >= H) press = 0;
      }
      if (press > 0.5)
        bushes += `<use href="#lav-bush${look}" transform="translate(${fx(x + dx + aside)} ${fx(y)}) scale(${(k * narrow).toFixed(3)} ${(k * press).toFixed(3)})"/>`;
    }
  }
  // stones in the earth
  let stones = '';
  for (let i = 0; i < 60; i++) {
    const t = between(r, 0.2, 1);
    stones += oval(
      at(Math.floor(between(r, -5, 5)) + 0.5 + between(r, -0.1, 0.1), t),
      hz + deep * t,
      M * 0.008 * t,
      M * 0.004 * t
    );
  }
  return (
    `<defs><linearGradient id="bm-soil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b7a3dc"/><stop offset=".12" stop-color="#b9a4c4"/><stop offset=".5" stop-color="#c9b2a6"/><stop offset="1" stop-color="#c2a690"/></linearGradient>` +
    `<linearGradient id="bm-haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cdb9ee" stop-opacity=".9"/><stop offset="1" stop-color="#cdb9ee" stop-opacity="0"/></linearGradient>${kinds}</defs>` +
    `<rect y="${fx(hz)}" width="${fx(W)}" height="${fx(deep)}" style="fill:url(#bm-soil)"/><path d="${stones}" style="fill:#e6d6c4"/>` +
    (bicycle ? put(BICYCLE_SHADOW, bicycle.x, bicycle.y, bicycle.k) : '') +
    Object.entries(strips)
      .map(([c, d]) => `<path d="${d}" style="fill:${c}"/>`)
      .join('') +
    bushes +
    // haze over the far end
    `<rect y="${fx(hz - 1)}" width="${fx(W)}" height="${fx(deep * 0.2)}" style="fill:url(#bm-haze)"/>`
  );
}

/** A bicycle standing on (0, 0), about 124 across and 84 high, facing right, its front basket full of lavender. */
const BICYCLE = (() => {
  const tones = [LAV.deep, LAV.mid, LAV.light, LAV.pale];
  /** A wheel with its hub at (x, -22). */
  const wheel = (x) => {
    let spokes = '';
    for (let i = 0; i < 9; i++) {
      const [a, b] = [go(x, -22, i * 20 + 4, 20.5), go(x, -22, i * 20 + 184, 20.5)];
      spokes += `M${a.map(fx).join(' ')}L${b.map(fx).join(' ')}`;
    }
    return `<circle cx="${x}" cy="-22" r="21" style="fill:none;stroke:#4a4458;stroke-width:3"/><circle cx="${x}" cy="-22" r="18.600" style="fill:none;stroke:#e8e2ea;stroke-width:1.500"/><path d="${spokes}" style="stroke:#a9a3b4;stroke-width:.5"/><circle cx="${x}" cy="-22" r="2.600" style="fill:#8a8496"/>`;
  };
  let bunch = '';
  const spikes = ['', '', '', ''];
  for (let i = 0; i < 19; i++) {
    const a = -52 + (104 * i) / 18;
    const long = 18 + ((i * 7) % 5) * 1.7;
    const [x1, y1] = go(45, -56, a, long * 0.55);
    bunch += `M45-56L${fx(x1)} ${fx(y1)}`;
    spikes[(i * 3) % 4] += `M${fx(x1)} ${fx(y1)}L${go(45, -56, a, long).map(fx).join(' ')}`;
  }
  let weave = '';
  for (let k = 0; k < 4; k++) weave += `M${31 + k * 0.9} ${-54 + k * 4}H${59 - k * 0.9}`;
  for (let k = 0; k < 7; k++) weave += `M${32 + k * 4.3}-56L${35 + k * 3.35}-40`;
  return (
    `${wheel(-36)}${wheel(37)}` +
    // mudguards, rack, frame, fork, chain and pedals
    '<path d="M-60-26A24 24 0 0 1-17-38M20-40A24 24 0 0 1 59-33" style="fill:none;stroke:#5fa8a0;stroke-width:2.600;stroke-linecap:round"/><path d="M-58-49H-26M-54-49L-38-24M-36-49V-24" style="fill:none;stroke:#8a8496;stroke-width:1.700;stroke-linecap:round"/>' +
    '<path d="M-36-22L-4-22L-15-56M-36-22L-13-49M-4-22L27-52M-13-46C2-44 15-46 28-55" style="fill:none;stroke:#5fa8a0;stroke-width:3.400;stroke-linejoin:round;stroke-linecap:round"/><path d="M37-22C35-34 32-44 27-60" style="fill:none;stroke:#5fa8a0;stroke-width:3.400;stroke-linecap:round"/><path d="M-36-22.500C-24-24-12-26-4-25M-36-20C-24-19.500-12-18-4-18.500" style="fill:none;stroke:#6a6478;stroke-width:1.100"/><circle cx="-4" cy="-22" r="5" style="fill:none;stroke:#6a6478;stroke-width:2.200"/><path d="M-4-22L2-12M-1-12H6M-4-22L-10-32M-14-32H-7" style="stroke:#4a4458;stroke-width:2;stroke-linecap:round"/>' +
    // saddle, handlebars, bell
    '<path d="M-24-61C-20-65-8-63-3-59.500C-8-56-21-55-24-61Z" style="fill:#a8683f"/><path d="M-23.500-62C-19-65-9-63-4-60.500C-10-60-19-60-23.500-62Z" style="fill:#c98a5c"/><path d="M27-60C26-66 28-69 24-70.500C20-71.500 16-69 13-67" style="fill:none;stroke:#8a8496;stroke-width:2.400;stroke-linecap:round"/><path d="M19-70L12-66.500" style="stroke:#a8683f;stroke-width:4;stroke-linecap:round"/><circle cx="26.500" cy="-71" r="2" style="fill:#e2b04a"/>' +
    // the basket and what's in it
    `<path d="${bunch}" style="stroke:#8b9f79;stroke-width:1.300"/><g style="stroke-width:3.400;stroke-linecap:round">${spikes.map((d, i) => `<path d="${d}" style="stroke:${tones[i]}"/>`).join('')}</g>` +
    `<path d="M30-57H60L55-38H35Z" style="fill:#d9ae74"/><path d="M50-57H60L55-38H48Z" style="fill:#bd9058"/><path d="${weave}" style="stroke:#a87a45;stroke-width:.9"/><path d="M29-57.500H61" style="stroke:#e9c795;stroke-width:3;stroke-linecap:round"/><path d="M37-57Q45-49 54-57" style="fill:none;stroke:#fffaf0;stroke-width:2.200"/><path d="M45-53L41-46M45-53L49-46" style="stroke:#fffaf0;stroke-width:1.800;stroke-linecap:round"/>`
  );
})();

/** A swallow gliding, seen from below, in a 40 x 22 box. */
const SWALLOW =
  '<svg viewBox="0 0 40 22"><path d="M1 7C8 3 14 4 18 8Q20 6 22 8C26 4 32 3 39 7C32 7 27 10 23.500 13.500L28 21L20.500 16.500L13 21L16.500 13.500C13 10 8 7 1 7Z" style="fill:#4a4a74"/><path d="M18.500 9.500Q20 8 21.500 9.500L21 14.500L20.300 15.500L19 14.500Z" style="fill:#f0dcd2"/></svg>';

/**
 * Lavender: Provence on a summer evening: clouds, a village on its hill, a
 * farmhouse among cypresses and olives, rows of lavender running to the
 * horizon, tall stalks swaying close by, bees, and a bicycle with a basketful
 * of it.
 */
function lavender(r) {
  const { W, H, M, wide } = view();
  const hz = H * 0.44; // the horizon
  let art =
    `<defs><radialGradient id="bm-sun" cx="${fx(W * 0.84)}" cy="${fx(H * 0.12)}" r="${fx(Math.max(W, H) * 0.55)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff6da" stop-opacity="1"/><stop offset=".12" stop-color="#ffefc8" stop-opacity=".85"/><stop offset="1" stop-color="#ffe9c4" stop-opacity="0"/></radialGradient></defs>` +
    `<rect width="${fx(W)}" height="${fx(H)}" style="fill:url(#bm-sun)"/>`;
  // clouds, the far ones small and low
  for (const [x, y, w] of wide
    ? [
        [0.32, 0.31, 0.2],
        [0.92, 0.29, 0.2],
        [0.6, 0.24, 0.26],
        [0.13, 0.15, 0.4],
        [0.52, 0.09, 0.34],
        [0.8, 0.13, 0.28],
      ]
    : [
        [0.1, 0.33, 0.2],
        [0.66, 0.34, 0.18],
        [0.86, 0.25, 0.32],
        [0.2, 0.2, 0.42],
        [0.72, 0.1, 0.36],
        [0.12, 0.07, 0.3],
      ])
    art += softCloud(W * x, H * y, M * w);
  // mountains in the distance, then hills, the village on one of them
  /** A ridge about hz - up, its waves `amp` high. */
  const ridge = (up, amp, k, p, colour) => {
    const pts = [];
    for (let i = 0; i <= 14; i++) {
      const x = (W * i) / 14;
      pts.push([
        x,
        hz - up - amp * (0.6 * Math.sin((x / M) * k + p) + 0.4 * Math.sin((x / M) * k * 2.3 + p * 2)),
      ]);
    }
    return land(pts, W, H, colour);
  };
  art +=
    ridge(M * 0.105, M * 0.045, 2.6, wide ? 0.2 : 1.1, '#cdc6ea') +
    ridge(M * 0.06, M * 0.03, 3.4, 2.2, '#b9b3df') +
    ridge(M * 0.03, M * 0.014, 4.4, 0.6, '#b3b9b0');
  art += hillVillage(r, W * (wide ? 0.27 : 0.26), hz + M * 0.004, M * (wide ? 0.5 : 0.52));
  art += ridge(M * 0.008, M * 0.007, 5, 1.4, '#a3b28c');
  const w = M * (wide ? 0.21 : 0.225);
  const [x, y] = [W * (wide ? 0.68 : 0.655), hz + M * 0.004];
  const tree = M * 0.155; // (what the trees round it go by)
  let olives = '';
  for (const [f, s] of [
    [-1.05, 0.85],
    [-0.72, 0.65],
    [2.05, 0.9],
    [2.45, 0.7],
    [2.85, 0.8],
    [-1.6, 0.6],
    [-2.1, 0.75],
  ])
    olives += put(OLIVE, x + tree * f, y + M * 0.003, (tree * 0.42 * s) / 40);
  art +=
    olives +
    cypress(x - tree * 0.46, y, tree * 1.2) +
    cypress(x - tree * 0.21, y, tree * 0.9) +
    cypress(x + w + tree * 0.2, y, tree * 1.05) +
    cypress(x + w + tree * 0.4, y, tree * 0.76) +
    farmhouse(x, y, w);
  const vx = W * (wide ? 0.47 : 0.45); // the point the rows run to
  // the bicycle: across the bare earth between two rows, with a wheel in each. (It's the gap
  // nearest to where it looks best, or the last one with room for all of it.)
  const k = (M * (wide ? 0.36 : 0.44)) / 124;
  const foot = H - M * (wide ? 0.085 : 0.13);
  const gap = (rowGap(H, hz, M) * (foot - hz)) / (H - hz);
  const right = Math.min(
    Math.round((W * (wide ? 0.76 : 0.74) - vx) / gap),
    Math.floor((W * 0.98 - 60 * k - vx) / gap)
  );
  const bicycle = { x: vx + right * gap, y: foot, k, gap, right };
  art += lavenderField(r, W, H, hz, M, vx, bicycle);
  let h =
    el('bg-glow', { background: 'linear-gradient(#a9c4f0, #cdd2f6 18%, #f1dfee 33%, #fde8d6 44%)' }) +
    screen(art);
  // a ripple of light running through the rows now and then, as the breeze passes
  h += el('bm-ripple', {
    top: `${fx(hz + (H - hz) * 0.15)}px`,
    width: `${fx(M * 0.7)}px`,
    height: `${fx((H - hz) * 0.7)}px`,
    '--d': '13s',
  });
  // swallows
  for (let i = 0; i < 2; i++)
    h += el(
      'bg-shape bg-float',
      {
        left: `${fx(W * [0.36, 0.56][i])}px`,
        top: `${fx(H * [0.27, 0.2][i])}px`,
        width: `${fx(M * [0.065, 0.05][i])}px`,
        height: `${fx(M * [0.036, 0.0275][i])}px`,
        '--dx': `${fx(M * [0.34, -0.28][i])}px`,
        '--dy': `${fx(M * [-0.09, 0.07][i])}px`,
        '--d': `${[11, 14][i]}s`,
        '--delay': `${[-4, -9][i]}s`,
      },
      SWALLOW
    );
  // tall lavender along the bottom, swaying: [from, to, how high], up to the bicycle and on from it
  const [before, after] = [(bicycle.x - 62 * k) / W, (bicycle.x + 62 * k) / W];
  for (const [a, b, tall] of wide
    ? [
        [-0.03, 0.2, 0.36],
        [0.15, 0.38, 0.27],
        [0.33, Math.min(0.56, before), 0.2],
        [before - 0.22, before, 0.12],
        [Math.max(0.88, after + (M * 0.035) / W), 1.02, 0.33],
      ]
    : [
        [-0.06, 0.24, 0.42],
        [0.17, 0.45, 0.27],
        [before - 0.22, before + 0.02, 0.15],
        [Math.max(0.95, after), 1.15, 0.24],
      ]) {
    const gw = W * (b - a);
    const gh = M * tall;
    const secs = between(r, 3.6, 5);
    h += el(
      'bx-blades',
      {
        left: `${fx(W * a)}px`,
        width: `${fx(gw)}px`,
        height: `${fx(gh)}px`,
        '--d': `${fx(secs)}s`,
        '--delay': `${fx(-r() * secs)}s`,
      },
      `<svg width="100%" height="100%" style="overflow:visible">${lavenderStalks(r, gw, gh, Math.round((gw / M) * 30), M * 0.0125)}</svg>`
    );
  }
  // bees wandering about
  for (let i = 0; i < 3; i++) {
    h += el(
      'bg-shape bg-float',
      {
        left: `${fx([16, 58, 34][i] + between(r, -5, 5))}%`,
        top: `${fx([72, 60, 84][i] + between(r, -4, 4))}%`,
        width: '6vmin',
        height: '4.5vmin',
        '--dx': `${fx(between(r, 12, 26) * (i % 2 ? 1 : -1))}vmin`,
        '--dy': `${fx(between(r, -16, 6))}vmin`,
        ...{ '--d': `${fx(between(r, 6, 10))}s`, '--delay': `${fx(-r() * 10)}s` },
      },
      `<div class="bm-bee" style="transform:scaleX(${i % 2 ? -1 : 1})">${BEE}</div>`
    );
  }
  layout.lavender = { hz };
  return h;
}

// Half of a heart, from its point to the dip at the top, as dots in parts of its box: the trail of the bee that flies it.
// (Its flight is bm-heart in the css.)
const HEART = [
  [0.477, 0.933],
  [0.418, 0.845],
  [0.347, 0.768],
  [0.272, 0.695],
  [0.196, 0.623],
  [0.124, 0.547],
  [0.06, 0.462],
  [0.014, 0.365],
  [0.001, 0.256],
  [0.028, 0.151],
  [0.091, 0.066],
  [0.178, 0.013],
  [0.277, 0.001],
  [0.372, 0.033],
  [0.447, 0.105],
  [0.493, 0.202],
];

/** Win: light runs down the rows, buds blow across, bees spiral up out of the field, and two of them draw a heart in the air. */
function lavenderWin(r, W, H) {
  const M = Math.min(W, H);
  const { hz } = layout.lavender;
  // the light, from the horizon down
  let h = el('bm-sweep', {
    top: `${fx(hz)}px`,
    height: `${fx((H - hz) * 0.4)}px`,
    '--dy': `${fx((H - hz) * 1.15)}px`,
  });
  // buds on the wind, a few to a piece
  for (let i = 0; i < 9; i++) {
    const w = M * 0.44;
    let lot = '';
    for (let k = 0; k < 6; k++)
      lot += `<g transform="translate(${fx(w * (0.1 + ((k * 0.618 + r() * 0.1) % 1) * 0.8))} ${fx(w * between(r, 0.1, 0.9))}) rotate(${fx(r() * 360)}) scale(${fx((M / 400) * between(r, 0.5, 0.95))})">${BUD_SHAPE}</g>`;
    h += el(
      'bm-blown',
      {
        left: `${fx(-w)}px`,
        top: `${fx(H * (-0.02 + ((i * 0.618) % 1) * 0.86))}px`,
        width: `${fx(w)}px`,
        height: `${fx(w)}px`,
        '--far': `${fx(W + w)}px`,
        '--dy': `${fx(H * between(r, -0.2, 0.06))}px`,
        '--spin': deg(between(r, 60, 150) * (i % 2 ? 1 : -1)),
        '--t': `${fx(i * 0.2)}s`,
        '--d': `${fx(between(r, 1.6, 2.3))}s`,
      },
      `<svg viewBox="0 0 ${fx(w)} ${fx(w)}">${lot}</svg>`
    );
  }
  for (let i = 0; i < 5; i++) {
    const s = M * between(r, 0.06, 0.08);
    h += el(
      'bm-swirl',
      {
        left: `${fx(W * (0.12 + ((i * 0.618) % 1) * 0.78))}px`,
        top: `${fx(H * between(r, 0.6, 0.95))}px`,
        '--dx': `${fx(between(r, -20, 20))}vw`,
        '--t': `${fx(0.2 + r() * 1.2)}s`,
        '--d': `${fx(between(r, 2.2, 3))}s`,
      },
      el(
        'bm-orbit',
        { '--od': `${fx(between(r, 0.8, 1.3))}s`, '--rad': `${fx(M * between(r, 0.04, 0.09))}px` },
        `<div class="bm-bee" style="width:${fx(s)}px;height:${fx(s * 0.75)}px;margin-top:${fx(-s * 0.37)}px">${BEE}</div>`
      )
    );
  }
  // the heart: its dots come up behind the two bees, which go round it from the point to the top, one each way
  const w = Math.min(M * 0.62, hz * 0.8);
  const tall = w * 0.904;
  const [x, y] = [W / 2 - w / 2, hz * 0.56 - tall / 2];
  const FROM = 0.5; // when they set off, and how long they take (s)
  const SECS = 1.9;
  for (let k = 0; k < 8; k++) {
    let d = '';
    for (const [hx, hy] of HEART.slice(k * 2, k * 2 + 2))
      for (const px of [hx, 1 - hx]) d += oval(px * w, hy * tall, M * 0.0085, M * 0.0085);
    h += sprite(
      'bm-dots',
      x,
      y,
      w,
      tall,
      `0 0 ${fx(w)} ${fx(tall)}`,
      `<path d="${d}" style="fill:#fff;stroke:${LAV.mid};stroke-width:${fx(M * 0.004)}"/>`,
      { '--t': `${fx(FROM + ((k + 1) / 8) * SECS)}s` }
    );
  }
  const s = M * 0.095;
  for (const way of [1, -1])
    h += el(
      'bg-shape',
      {
        left: `${fx(x)}px`,
        top: `${fx(y)}px`,
        width: `${fx(w)}px`,
        height: `${fx(tall)}px`,
        transform: `scaleX(${way})`,
      },
      el(
        'bm-lover',
        { '--d': `${SECS}s`, '--t': `${FROM}s` },
        `<div class="bm-bee" style="width:${fx(s)}px;height:${fx(s * 0.75)}px;left:${fx(-s / 2)}px;top:${fx(-s * 0.375)}px">${BEE}</div>`
      )
    );
  return h;
}

// ======================================================================

export const MORE_DESIGNS = {
  watercolor,
  porcelain,
  seaside,
  notebook,
  'rainy-window': rainyWindow,
  lavender,
};

export const MORE_WINS = {
  // light runs down the rows, buds blow across, and bees draw a heart (the lavender sways faster)
  lavender: { speed: 3, draw: lavenderWin },
  // the glass mists over, and a finger draws a sun in it that lights up (the drops run faster)
  'rainy-window': { speed: 2.5, draw: rainyWindowWin, into: '.bm-pane' },
  // a big wave sweeps up the screen and draws back (the waves wash in faster)
  seaside: { speed: 2, draw: seasideWin },
  // a great blue flower unfurls, blossoms open and swallows burst out
  porcelain: { speed: 3, draw: porcelainWin },
  // splashes of paint bloom out (the washes drift faster)
  watercolor: { speed: 4, draw: watercolorWin },
  // paper airplanes take off and gold stars are stamped on (the doodles boil faster)
  notebook: { speed: 2, draw: notebookWin },
};
