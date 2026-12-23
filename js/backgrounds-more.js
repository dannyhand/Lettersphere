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
// random numbers) returning the background's HTML, or { html, paint } where
// it also draws into a canvas, and a win effect (`nameWin(r, W, H)`: W and H
// the window in px) returning the extra layer's HTML. They're exported at the
// bottom (MORE_DESIGNS, MORE_WINS) and joined to the rest in js/backgrounds.js,
// which explains both and how a win plays.

import { fx, el, seeded, between, deg, pick, screen, edgeSpots, inTurn, pictureOf } from './bg-kit.js';

// ======================================================================
// Notebook
// ======================================================================

/**
 * A pencil line through `pts` (in a 100-unit box), a little shaky: each
 * segment is split and nudged by up to `j`, so every copy (with its own random
 * numbers) comes out slightly different, like a line drawn again by hand.
 */
function sketch(r, pts, j = 1.4, closed = false) {
  const all = closed ? [...pts, pts[0]] : pts;
  const out = [];
  for (let i = 0; i < all.length - 1; i++) {
    const [x0, y0] = all[i];
    const [x1, y1] = all[i + 1];
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 9));
    for (let k = 0; k < n; k++) {
      const t = k / n;
      out.push([x0 + (x1 - x0) * t + between(r, -j, j), y0 + (y1 - y0) * t + between(r, -j, j)]);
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
      ...ring(30, 62, 16, 14, 8, Math.PI * 0.5, 0.5),
      ...ring(44, 42, 18, 18, 8, Math.PI, 0.55),
      ...ring(68, 46, 16, 16, 8, Math.PI * 1.25, 0.55),
      ...ring(76, 64, 12, 12, 6, Math.PI * 1.55, 0.5),
      [30, 76],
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
  // a row of four loops, as in handwriting practice
  loops: () => [
    Array.from({ length: 80 }, (_, i) => {
      const t = (i / 79) * Math.PI * 2 * 4;
      return [8 + i * 1.05 + Math.cos(t) * 9, 52 - Math.sin(t) * 16];
    }),
  ],
};

/** One doodle as three shaky copies, shown one after another (the "line boil" of hand-drawn cartoons). */
function boilingDoodle(r, name, x, y, size, tilt) {
  const strokes = DOODLES[name]();
  let copies = '';
  for (let c = 0; c < 3; c++) {
    let d = '';
    for (const s of strokes) {
      const closed = s[s.length - 1] === true;
      d += sketch(r, closed ? s.slice(0, -1) : s, 1.5, closed);
    }
    copies += `<svg viewBox="0 0 100 100"><path d="${d}" style="fill:none;stroke:#474c5e;stroke-opacity:.62;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round"/></svg>`;
  }
  return el(
    'bm-boil',
    {
      left: `${fx(x - size / 2)}px`,
      top: `${fx(y - size / 2)}px`,
      width: `${fx(size)}px`,
      height: `${fx(size)}px`,
      transform: `rotate(${deg(tilt)})`,
      '--delay': `${fx(-r() * 0.6)}s`,
    },
    copies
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

/** Notebook: a ruled page with a red margin and punched holes, a coffee ring, a pencil and a sticky to-do note. */
function notebook(r) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const M = Math.min(W, H);
  const gap = Math.max(24, Math.round(M * 0.07)); // between the rules
  const margin = Math.max(44, Math.round(W * 0.13));
  let page = '';
  // the rules, from a little way down the page
  let rules = '';
  for (let y = gap * 2.6; y < H; y += gap) rules += `M0 ${fx(y)}H${fx(W)}`;
  page += `<path d="${rules}" style="stroke:#8fb8e3;stroke-opacity:.6;stroke-width:1"/>`;
  // the red margin (two lines)
  page += `<path d="M${margin} 0V${fx(H)}M${margin + 3} 0V${fx(H)}" style="stroke:#e98585;stroke-opacity:.75;stroke-width:1"/>`;
  // punched holes down the left
  const hr = Math.max(7, M * 0.026);
  for (const f of [0.17, 0.5, 0.83]) {
    const cx = margin * 0.42;
    const cy = H * f;
    page +=
      `<circle cx="${fx(cx)}" cy="${fx(cy)}" r="${fx(hr)}" style="fill:#e7e2d3"/>` +
      `<path d="M${fx(cx - hr)} ${fx(cy)}A${fx(hr)} ${fx(hr)} 0 0 1 ${fx(cx + hr)} ${fx(cy)}" style="stroke:#cbc5b2;stroke-width:${fx(hr * 0.35)}"/>`;
  }
  // a coffee ring in one corner: a stain darker at its rim, not quite closed
  {
    const cx = W * between(r, 0.78, 0.9);
    const cy = H * between(r, 0.88, 0.94);
    const rr = M * 0.16;
    page += `<circle cx="${fx(cx)}" cy="${fx(cy)}" r="${fx(rr)}" style="fill:#b5844e;fill-opacity:.05"/>`;
    for (let k = 0; k < 3; k++) {
      const a0 = r() * Math.PI * 2;
      const span = between(r, 1.2, 2.2) * Math.PI;
      const rk = rr * between(r, 0.96, 1.03);
      const x0 = cx + Math.cos(a0) * rk;
      const y0 = cy + Math.sin(a0) * rk;
      const x1 = cx + Math.cos(a0 + span) * rk;
      const y1 = cy + Math.sin(a0 + span) * rk;
      page += `<path d="M${fx(x0)} ${fx(y0)}A${fx(rk)} ${fx(rk)} 0 ${span > Math.PI ? 1 : 0} 1 ${fx(x1)} ${fx(y1)}" style="stroke:#9b6a35;stroke-opacity:${fx(between(r, 0.12, 0.22))};stroke-width:${fx(between(r, 2, 4.5))};stroke-linecap:round"/>`;
    }
  }
  // a pencil lying across the bottom left corner (body, ferrule, eraser, sharpened tip)
  {
    const len = M * 0.62;
    const w = M * 0.045;
    const x = W * 0.04;
    const y = H * 0.955;
    page +=
      `<g transform="translate(${fx(x)} ${fx(y)}) rotate(-14)">` +
      `<rect x="${fx(len * 0.14)}" y="${fx(-w / 2 + 3)}" width="${fx(len * 0.86)}" height="${fx(w)}" style="fill:#5a5040;fill-opacity:.14"/>` +
      `<rect x="0" y="${fx(-w / 2)}" width="${fx(len * 0.1)}" height="${fx(w)}" rx="${fx(w * 0.3)}" style="fill:#f29aa0"/>` +
      `<rect x="${fx(len * 0.08)}" y="${fx(-w / 2)}" width="${fx(len * 0.08)}" height="${fx(w)}" style="fill:#b9bcc4"/>` +
      `<path d="M${fx(len * 0.1)} ${fx(-w / 2)}V${fx(w / 2)}M${fx(len * 0.13)} ${fx(-w / 2)}V${fx(w / 2)}" style="stroke:#8e929c;stroke-width:1"/>` +
      `<rect x="${fx(len * 0.16)}" y="${fx(-w / 2)}" width="${fx(len * 0.68)}" height="${fx(w)}" style="fill:#f3bd2e"/>` +
      `<rect x="${fx(len * 0.16)}" y="${fx(-w / 2)}" width="${fx(len * 0.68)}" height="${fx(w * 0.33)}" style="fill:#f8d36a"/>` +
      `<rect x="${fx(len * 0.16)}" y="${fx(w / 6)}" width="${fx(len * 0.68)}" height="${fx(w / 3)}" style="fill:#d99d1a"/>` +
      `<path d="M${fx(len * 0.84)} ${fx(-w / 2)}L${fx(len)} 0 ${fx(len * 0.84)} ${fx(w / 2)}Z" style="fill:#efd4ad"/>` +
      `<path d="M${fx(len * 0.95)} ${fx(-w * 0.15)}L${fx(len)} 0 ${fx(len * 0.95)} ${fx(w * 0.15)}Z" style="fill:#3d3f48"/>` +
      '</g>';
  }
  // a sticky note near the top right: a to-do list of scribbles (no real words)
  {
    const s = M * 0.3;
    const x = W - s * 0.95;
    const y = H * 0.075;
    let note =
      `<path d="M3 5H${fx(s + 3)}V${fx(s * 0.95 + 5)}L${fx(s * 0.85 + 3)} ${fx(s + 5)}H3Z" style="fill:#7a6a2a;fill-opacity:.14"/>` +
      `<path d="M0 0H${fx(s)}V${fx(s * 0.92)}L${fx(s * 0.86)} ${fx(s)}H0Z" style="fill:#ffe98a"/>` +
      `<path d="M${fx(s)} ${fx(s * 0.92)}L${fx(s * 0.86)} ${fx(s)}L${fx(s * 0.88)} ${fx(s * 0.9)}Z" style="fill:#e9cf63"/>` +
      `<rect width="${fx(s)}" height="${fx(s * 0.16)}" style="fill:#f7dc6c"/>`;
    for (let k = 0; k < 4; k++) {
      const ly = s * (0.32 + k * 0.17);
      const box = sketch(
        r,
        [
          [0, 0],
          [8, 0],
          [8, 8],
          [0, 8],
        ],
        0.5,
        true
      );
      note += `<path d="${box}" transform="translate(${fx(s * 0.1)} ${fx(ly - 6)}) scale(${fx(s / 110)})" style="fill:none;stroke:#5d5240;stroke-width:1.4"/>`;
      if (k < 2) {
        const tick = sketch(
          r,
          [
            [1, 4],
            [4, 8],
            [11, -2],
          ],
          0.4
        );
        note += `<path d="${tick}" transform="translate(${fx(s * 0.1)} ${fx(ly - 6)}) scale(${fx(s / 110)})" style="fill:none;stroke:#d8473f;stroke-width:1.8;stroke-linecap:round"/>`;
      }
      const pts = [];
      const len = between(r, 0.4, 0.62);
      for (let i = 0; i <= 14; i++) pts.push([i * len * 7, (i % 2 ? -2.5 : 2) + between(r, -1, 1)]);
      note += `<path d="${sketch(r, pts, 0.5)}" transform="translate(${fx(s * 0.26)} ${fx(ly - 2)}) scale(${fx(s / 110)})" style="fill:none;stroke:#5d5240;stroke-opacity:.8;stroke-width:1.3;stroke-linecap:round"/>`;
    }
    page += `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(between(r, -6, -2))} ${fx(s / 2)} ${fx(s / 2)})">${note}</g>`;
  }
  let h = el('bg-glow', { background: '#fbf9f2' }) + screen(page);
  // doodles around the edges
  const size = Math.max(46, M * 0.15);
  const names = Object.keys(DOODLES);
  const order = names
    .map((n) => [r(), n])
    .sort((a, b) => a[0] - b[0])
    .map((p) => p[1]);
  edgeSpots(r, W, H, Math.round(Math.max(9, (W * H) / (size * size * 6))), size).forEach((s, i) => {
    // (keep clear of the sticky note and the pencil)
    if (s.x > W - M * 0.36 && s.y < H * 0.075 + M * 0.36) return;
    if (s.x < W * 0.04 + M * 0.62 && s.y > H * 0.86) return;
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

/** Win: a fleet of paper airplanes takes off and gold star stickers are stamped on. */
function notebookWin(r, W, H) {
  const M = Math.min(W, H);
  let h = '';
  for (let i = 0; i < 9; i++) {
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
        '--t': `${fx(i * 0.16 + r() * 0.15)}s`,
        '--d': `${fx(between(r, 1.6, 2.3))}s`,
      },
      PLANE
    );
  }
  edgeSpots(r, W, H, 12, M * 0.12).forEach((s, i) => {
    const size = M * between(r, 0.08, 0.13);
    h += el(
      'bm-stamp',
      {
        left: `${fx(s.x - size / 2)}px`,
        top: `${fx(s.y - size / 2)}px`,
        width: `${fx(size)}px`,
        height: `${fx(size)}px`,
        '--r': deg(between(r, -25, 25)),
        '--t': `${fx(0.3 + i * 0.17)}s`,
      },
      STAR_STICKER
    );
  });
  return h;
}

// ======================================================================
// Watercolor
// ======================================================================

const PAINT = {
  rose: [228, 112, 138],
  peach: [240, 156, 98],
  lavender: [150, 132, 214],
  teal: [70, 168, 164],
  blue: [84, 126, 205],
  sap: [104, 160, 84],
  leaf: [72, 140, 110],
  ochre: [228, 184, 92],
};
/** A CSS colour from [r, g, b], at opacity a, darkened by `dark` (0-1). */
const rgba = ([r, g, b], a, dark = 0) =>
  `rgba(${Math.round(r * (1 - dark))},${Math.round(g * (1 - dark))},${Math.round(b * (1 - dark))},${a})`;

/** Roughly normal random numbers (mean 0, about -1..1). */
const gauss = (r) => (r() + r() + r() + r() - 2) / 2;

/** Midpoint displacement: every edge gets a new point pushed out or in, `times` over. */
function deform(r, pts, times, amp) {
  let p = pts;
  for (let t = 0; t < times; t++) {
    const out = [];
    for (let i = 0; i < p.length; i++) {
      const a = p[i];
      const b = p[(i + 1) % p.length];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const k = gauss(r) * amp * (a[2] ?? 1);
      const nx = -(b[1] - a[1]) / (len || 1);
      const ny = (b[0] - a[0]) / (len || 1);
      out.push(a, [
        (a[0] + b[0]) / 2 + nx * len * k,
        (a[1] + b[1]) / 2 + ny * len * k,
        ((a[2] ?? 1) + (b[2] ?? 1)) / 2,
      ]);
    }
    p = out;
  }
  return p;
}

/** A closed shape through `pts`, as smooth curves (through the midpoints), so the paint's edge wanders softly. */
const fillPoly = (ctx, pts) => {
  const n = pts.length;
  // the point halfway between corner i and the next one (the curve passes
  // through these)
  const mid = (i) => [(pts[i % n][0] + pts[(i + 1) % n][0]) / 2, (pts[i % n][1] + pts[(i + 1) % n][1]) / 2];
  ctx.beginPath();
  const m0 = mid(0);
  ctx.moveTo(m0[0], m0[1]);
  for (let i = 1; i <= n; i++) {
    const m = mid(i);
    ctx.quadraticCurveTo(pts[i % n][0], pts[i % n][1], m[0], m[1]);
  }
  ctx.closePath();
};

/**
 * A watercolour wash of `pts` (a shape): many see-through layers of it, each
 * pushed about a little differently, so the paint is soft at the edges,
 * deeper inside, and a little darker along its rim where it dried; then
 * speckles of pigment settled in the paper.
 */
function wash(
  ctx,
  r,
  pts,
  color,
  { layers = 16, alpha = 0.045, spread = 0.22, grain = 1, bleed = null, pools = 0, bloom = 0 } = {}
) {
  const base = deform(r, pts, 3, spread);
  // n see-through coats of colour c over `shape`, each a little differently deformed (amp)
  const layer = (shape, c, a, n, amp, rim = true) => {
    for (let l = 0; l < n; l++) {
      const p = deform(r, shape, 3, amp);
      fillPoly(ctx, p);
      ctx.fillStyle = rgba(c, a);
      ctx.fill();
      // the rim, where paint gathers as it dries
      if (rim && l % 3 === 0) {
        ctx.lineWidth = 1.8;
        ctx.strokeStyle = rgba(c, a * 1.6, 0.3);
        ctx.stroke();
      }
    }
  };
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const [x, y] of base) {
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
  }
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const R = Math.max(maxX - minX, maxY - minY) / 2;
  layer(base, color, alpha, layers, spread * 1.15);
  // wet in wet: deeper pools of the same colour, and a second colour bleeding in from one side
  for (let i = 0; i < pools; i++) {
    const a = r() * Math.PI * 2;
    const d = R * between(r, 0.1, 0.4);
    const pr = R * between(r, 0.25, 0.45);
    layer(
      blobPts(r, cx + Math.cos(a) * d, cy + Math.sin(a) * d, pr, pr * 0.8, r() * 3, 8, 0.3),
      color,
      alpha * 0.9,
      Math.round(layers * 0.5),
      spread * 1.3,
      false
    );
  }
  if (bleed) {
    const a = r() * Math.PI * 2;
    const pr = R * between(r, 0.35, 0.55);
    ctx.save();
    fillPoly(ctx, deform(r, base, 1, spread));
    ctx.clip();
    layer(
      blobPts(r, cx + Math.cos(a) * R * 0.55, cy + Math.sin(a) * R * 0.55, pr, pr, r() * 3, 8, 0.3),
      bleed,
      alpha * 1.1,
      Math.round(layers * 0.6),
      spread * 1.4,
      false
    );
    ctx.restore();
  }
  // a bloom: water dropped in pushes the paint back, leaving a pale patch with a frilly edge
  for (let i = 0; i < bloom; i++) {
    const a = r() * Math.PI * 2;
    const d = R * between(r, 0.1, 0.45);
    const pr = R * between(r, 0.15, 0.3);
    const shape = blobPts(r, cx + Math.cos(a) * d, cy + Math.sin(a) * d, pr, pr, 0, 10, 0.35);
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    for (let l = 0; l < 8; l++) {
      fillPoly(ctx, deform(r, shape, 3, 0.3));
      ctx.fillStyle = 'rgba(0,0,0,0.06)';
      ctx.fill();
    }
    ctx.restore();
    for (let l = 0; l < 3; l++) {
      fillPoly(ctx, deform(r, shape, 3, 0.3));
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = rgba(color, alpha * 2, 0.35);
      ctx.stroke();
    }
  }
  if (grain) {
    ctx.save();
    fillPoly(ctx, base);
    ctx.clip();
    const n = ((maxX - minX) * (maxY - minY) * grain) / 40;
    for (let i = 0; i < n; i++) {
      ctx.fillStyle = rgba(color, between(r, 0.04, 0.12), 0.3);
      ctx.fillRect(
        between(r, minX, maxX),
        between(r, minY, maxY),
        between(r, 0.6, 1.6),
        between(r, 0.6, 1.6)
      );
    }
    ctx.restore();
  }
}

/** A blob: a lumpy round shape (centre, radii, turn), lumpier with `wobble`. */
function blobPts(r, cx, cy, rx, ry, rot = 0, n = 10, wobble = 0.18) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = 1 + between(r, -wobble, wobble);
    const x = Math.cos(a) * rx * k;
    const y = Math.sin(a) * ry * k;
    pts.push([
      cx + x * Math.cos(rot) - y * Math.sin(rot),
      cy + x * Math.sin(rot) + y * Math.cos(rot),
      between(r, 0.5, 1.5),
    ]);
  }
  return pts;
}

/** A leaf from (x, y) pointing at angle `a`, `len` long. */
function leafPts(x, y, a, len, w) {
  // one edge of the leaf (s = 1 or -1): 7 points out to its width and back to the tip
  const side = (s) =>
    Array.from({ length: 7 }, (_, i) => {
      const t = (i + 1) / 8;
      return [t * len, s * Math.sin(t * Math.PI) * w * (1 - t * 0.25)];
    });
  const pts = [[0, 0], ...side(1), [len, 0], ...side(-1).reverse()];
  return pts.map(([px, py]) => [
    x + px * Math.cos(a) - py * Math.sin(a),
    y + px * Math.sin(a) + py * Math.cos(a),
    0.6,
  ]);
}

/** A canvas of `w` x `h` CSS pixels at a sharpness that suits soft paint. */
function paperCanvas(w, h) {
  const k = Math.min(window.devicePixelRatio || 1, 1.25);
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w * k));
  c.height = Math.max(1, Math.round(h * k));
  const ctx = c.getContext('2d');
  ctx.scale(k, k);
  return { c, ctx };
}

/** A loose spray of leaves and flowers growing from a corner (0,0) of an s x s canvas. */
function paintSpray(r, ctx, s) {
  // the stem: a gentle curve out from the corner
  const stem = [];
  const ang = between(r, 0.55, 0.85);
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const bend = Math.sin(t * Math.PI) * s * 0.16;
    stem.push([
      Math.cos(ang) * t * s * 0.85 - Math.sin(ang) * bend,
      Math.sin(ang) * t * s * 0.85 + Math.cos(ang) * bend,
    ]);
  }
  ctx.lineCap = 'round';
  for (let pass = 0; pass < 3; pass++) {
    ctx.strokeStyle = rgba(PAINT.leaf, 0.12, 0.25);
    ctx.lineWidth = s * (0.006 + pass * 0.003);
    ctx.beginPath();
    stem.forEach(([x, y], i) =>
      i ? ctx.lineTo(x + between(r, -1, 1), y + between(r, -1, 1)) : ctx.moveTo(x, y)
    );
    ctx.stroke();
  }
  // leaves along it, alternating sides, smaller towards the tip
  for (let i = 1; i < stem.length - 1; i++) {
    const [x, y] = stem[i];
    const t = i / stem.length;
    const side = i % 2 ? 1 : -1;
    const a = ang + side * between(r, 0.6, 1.1);
    const len = s * (0.24 - t * 0.12) * between(r, 0.85, 1.15);
    wash(ctx, r, leafPts(x, y, a, len, len * 0.32), r() < 0.6 ? PAINT.leaf : PAINT.sap, {
      layers: 14,
      alpha: 0.05,
      spread: 0.09,
      grain: 0.6,
      pools: 1,
    });
    // its middle vein
    ctx.strokeStyle = rgba(PAINT.leaf, 0.25, 0.4);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * len * 0.8, y + Math.sin(a) * len * 0.8);
    ctx.stroke();
  }
  // flowers: petals washed around a deeper middle
  const flowers = [
    [0.45, PAINT.rose],
    [0.72, PAINT.peach],
    [0.25, PAINT.lavender],
  ];
  for (const [t, color] of flowers) {
    const [sx, sy] = stem[Math.round(t * 12)];
    const off = s * between(r, 0.05, 0.1);
    const fx0 = sx + Math.cos(ang + 1.6) * off;
    const fy0 = sy + Math.sin(ang + 1.6) * off;
    const pr = s * between(r, 0.06, 0.085);
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2 + r();
      wash(
        ctx,
        r,
        blobPts(r, fx0 + Math.cos(a) * pr, fy0 + Math.sin(a) * pr, pr * 0.95, pr * 0.7, a, 9, 0.15),
        color,
        {
          layers: 12,
          alpha: 0.05,
          spread: 0.16,
          grain: 0.5,
        }
      );
    }
    wash(ctx, r, blobPts(r, fx0, fy0, pr * 0.35, pr * 0.35, 0, 7), PAINT.ochre, {
      layers: 6,
      alpha: 0.16,
      spread: 0.1,
      grain: 0,
    });
  }
  // a few berries and loose drops of paint
  for (let i = 0; i < 9; i++) {
    const t = between(r, 0.2, 1);
    const x = Math.cos(ang + between(r, -0.5, 0.5)) * t * s * 0.9;
    const y = Math.sin(ang + between(r, -0.5, 0.5)) * t * s * 0.9;
    const rr = s * between(r, 0.008, 0.02);
    wash(ctx, r, blobPts(r, x, y, rr, rr, 0, 7, 0.1), pick(r, [PAINT.blue, PAINT.lavender, PAINT.rose]), {
      layers: 5,
      alpha: 0.16,
      spread: 0.08,
      grain: 0,
    });
  }
}

/** A little paper grain, as a tile repeated under everything. */
function paperGrain() {
  const { c, ctx } = paperCanvas(160, 160);
  const r = seeded(91);
  for (let i = 0; i < 1400; i++) {
    ctx.fillStyle =
      r() < 0.5
        ? `rgba(120,96,70,${fx(between(r, 0.03, 0.07))})`
        : `rgba(255,255,255,${fx(between(r, 0.2, 0.5))})`;
    ctx.fillRect(r() * 160, r() * 160, between(r, 0.8, 2.2), between(r, 0.8, 2.2));
  }
  return c.toDataURL();
}

// The painted pictures (object URLs, one per canvas) and the window they were
// painted for: showing the theme again at the same size reuses them instead
// of painting again (about half a second of work on a phone). They're freed
// when the window changes size.
let watercolorUrls = [];
let watercolorKey = '';
let watercolorWinPics = []; // splashes for the win (data URLs)

/**
 * Paint each canvas in `box` (data-paint says what), then swap it for a plain
 * picture. One canvas a frame (inTurn), so the game never stops while they're
 * painted, then the jobs in `after` the same way. Pictures painted before for
 * this window size (`key`) are used again straight away.
 */
function swapForPictures(box, key, paintOne, after) {
  const canvases = [...box.querySelectorAll('canvas[data-paint]')];
  if (key === watercolorKey && watercolorUrls.filter(Boolean).length === canvases.length) {
    canvases.forEach((c, i) => c.replaceWith(pictureOf(watercolorUrls[i])));
    inTurn(after);
    return;
  }
  watercolorUrls.forEach((u) => u && URL.revokeObjectURL(u));
  const urls = (watercolorUrls = new Array(canvases.length));
  watercolorKey = key;
  const jobs = canvases.map((c, i) => () => {
    const { c: canvas } = paintOne(c.dataset.paint, i, c.clientWidth || 1, c.clientHeight || 1);
    canvas.toBlob((b) => {
      if (!b || urls !== watercolorUrls) return; // (painted again since, for another size)
      urls[i] = URL.createObjectURL(b);
      const img = pictureOf(urls[i]);
      img.decode().then(
        () => c.isConnected && c.replaceWith(img),
        () => {}
      );
    });
  });
  inTurn([...jobs, ...after], () => canvases[0]?.isConnected || !canvases.length);
}

const WASH_COLORS = ['rose', 'blue', 'peach', 'lavender', 'teal', 'ochre', 'rose', 'blue'];

/** Watercolor: washes of colour drifting slowly over textured paper, with sprays of leaves and flowers in two corners. */
function watercolor(r) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const M = Math.min(W, H);
  let h = el('bg-glow', { background: `#fbf7f1 url(${paperGrain()})` });
  // washes of colour drifting very slowly over one another, mostly towards the edges
  const washes = [];
  const per = 2 * (W + H); // spaced evenly round the edge of the screen, a little way in
  const t0 = r();
  for (let i = 0; i < 8; i++) {
    const s = M * between(r, 0.55, 0.9);
    let d = ((t0 + (i + between(r, -0.2, 0.2)) / 8) % 1) * per;
    let x;
    let y;
    const inset = M * 0.06;
    if (d < W) [x, y] = [d, inset];
    else if ((d -= W) < H) [x, y] = [W - inset, d];
    else if ((d -= H) < W) [x, y] = [W - d, H - inset];
    else [x, y] = [inset, H - (d - W)];
    washes.push({ s, color: WASH_COLORS[i] });
    h += el(
      'bm-wash',
      {
        left: `${fx(x - s / 2)}px`,
        top: `${fx(y - s / 2)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        '--dx': `${fx(between(r, -8, 8))}vmin`,
        '--dy': `${fx(between(r, -8, 8))}vmin`,
        '--s1': fx(between(r, 1.04, 1.12)),
        '--r1': deg(between(r, -12, 12)),
        '--d': `${fx(between(r, 34, 56))}s`,
        '--delay': `${fx(-r() * 50)}s`,
      },
      `<canvas data-paint="wash${i}"></canvas>`
    );
  }
  // sprays of leaves and flowers in two corners (still)
  const ss = M * 0.78;
  h += el(
    'bm-spray',
    { left: '0', top: '0', width: `${fx(ss)}px`, height: `${fx(ss)}px` },
    '<canvas data-paint="spray0"></canvas>'
  );
  h += el(
    'bm-spray',
    { right: '0', bottom: '0', width: `${fx(ss)}px`, height: `${fx(ss)}px`, transform: 'rotate(180deg)' },
    '<canvas data-paint="spray1"></canvas>'
  );
  return {
    html: h,
    // the canvases are painted once, after the HTML is in (they don't animate)
    paint(box) {
      const pr = seeded(4545);
      const key = `${W}x${H}@${window.devicePixelRatio || 1}`;
      // Paint one of the page's pictures on a paper-textured canvas `w` by
      // `hh`: a wash of colour (`what` is 'wash0', 'wash1'...: the number says
      // which), or else a spray of drops for a corner.
      const paintOne = (what, i, w, hh) => {
        const pc = paperCanvas(w, hh);
        if (what.startsWith('wash')) {
          const k = +what.slice(4);
          const rr = w * 0.36;
          wash(
            pc.ctx,
            pr,
            blobPts(pr, w / 2, hh / 2, rr, rr * between(pr, 0.7, 0.95), pr() * 3, 9, 0.25),
            PAINT[washes[k].color],
            {
              layers: 30,
              alpha: 0.019,
              spread: 0.22,
              grain: 0.35,
              pools: 2,
              bloom: 1,
              bleed: PAINT[WASH_COLORS[(k + 3) % WASH_COLORS.length]],
            }
          );
        } else {
          paintSpray(pr, pc.ctx, w);
        }
        return pc;
      };
      // the win's splashes, painted ahead (once) so the win starts straight away
      const wr = seeded(4546);
      const winPics = ['rose', 'blue', 'peach', 'teal', 'lavender'].map((name, i) => () => {
        if (watercolorWinPics[i]) return;
        const pc = paperCanvas(220, 220);
        wash(pc.ctx, wr, blobPts(wr, 110, 110, 76, 68, wr() * 3, 11, 0.32), PAINT[name], {
          layers: 24,
          alpha: 0.04,
          spread: 0.28,
          grain: 0.4,
          pools: 2,
        });
        watercolorWinPics[i] = pc.c.toDataURL();
      });
      swapForPictures(box, key, paintOne, winPics);
    },
  };
}

/** Win: splashes of paint bloom out across the paper, flicking drops as they go. */
function watercolorWin(r, W, H) {
  const M = Math.min(W, H);
  let h = '';
  const pics = watercolorWinPics;
  if (!pics.length) return h;
  for (let i = 0; i < 9; i++) {
    const s = M * between(r, 0.4, 0.75);
    const x = W * between(r, 0.05, 0.95);
    const y = H * between(r, 0.05, 0.95);
    h += el(
      'bm-splash',
      {
        left: `${fx(x - s / 2)}px`,
        top: `${fx(y - s / 2)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        '--r': deg(r() * 360),
        '--t': `${fx(i * 0.18 + r() * 0.2)}s`,
      },
      `<img src="${pics[i % pics.length]}" alt="">`
    );
    for (let k = 0; k < 4; k++) {
      const a = r() * Math.PI * 2;
      const far = s * between(r, 0.45, 0.8);
      const d = M * between(r, 0.012, 0.03);
      const c = PAINT[['rose', 'blue', 'peach', 'teal', 'lavender'][i % 5]];
      h += el('bm-drop', {
        left: `${fx(x - d / 2)}px`,
        top: `${fx(y - d / 2)}px`,
        width: `${fx(d)}px`,
        height: `${fx(d)}px`,
        background: rgba(c, 0.55),
        '--x': `${fx(Math.cos(a) * far)}px`,
        '--y': `${fx(Math.sin(a) * far)}px`,
        '--t': `${fx(i * 0.18 + 0.1 + r() * 0.2)}s`,
      });
    }
  }
  return h;
}

// ======================================================================
// Porcelain
// ======================================================================

const COBALT = { deep: '#1b3a8a', mid: '#2f5bb5', light: '#7f9dd6', pale: '#c3d2ee' };
const BRUSH = `stroke:${COBALT.deep};stroke-linecap:round;stroke-linejoin:round`;

/** Motifs for the tiles, painted in a 100-unit box. */
const TILE_MOTIFS = [
  // a tulip
  `<path d="M50 88C50 70 49 60 50 46" style="fill:none;${BRUSH};stroke-width:2.4"/>` +
    `<path d="M50 74C40 70 33 60 34 50 44 56 49 64 50 74ZM50 80C60 75 67 66 66 56 56 61 51 70 50 80Z" style="fill:${COBALT.light};${BRUSH};stroke-width:1.6"/>` +
    `<path d="M38 26C38 40 44 47 50 47 56 47 62 40 62 26 57 32 54 33 50 24 46 33 43 32 38 26Z" style="fill:${COBALT.mid};${BRUSH};stroke-width:1.8"/>`,
  // a little bird on a twig
  `<path d="M18 70C35 66 60 68 84 60" style="fill:none;${BRUSH};stroke-width:2.2"/>` +
    `<path d="M30 58C30 46 40 38 52 40 58 34 66 36 66 42L72 44 66 46C64 56 52 64 40 62L26 70 30 60Z" style="fill:${COBALT.light};${BRUSH};stroke-width:1.8"/>` +
    `<path d="M40 50C46 46 54 48 56 54" style="fill:none;${BRUSH};stroke-width:1.4"/><circle cx="62" cy="41" r="1.6" style="fill:${COBALT.deep}"/>` +
    `<path d="M70 62C74 56 72 52 76 50M24 72C22 66 26 64 24 60" style="fill:none;${BRUSH};stroke-width:1.4"/>`,
  // a sailing boat on little waves
  `<path d="M24 66H78L70 76H32Z" style="fill:${COBALT.mid};${BRUSH};stroke-width:1.8"/>` +
    `<path d="M50 64V20M50 22L74 60H50ZM48 28L30 60H48Z" style="fill:${COBALT.pale};${BRUSH};stroke-width:1.8"/>` +
    `<path d="M14 84C20 80 26 80 32 84S44 88 50 84 62 80 68 84 80 88 86 84" style="fill:none;${BRUSH};stroke-width:1.8"/>`,
  // a rosette
  (() => {
    let d = '';
    for (let k = 0; k < 8; k++) {
      d += `<path d="M50 50C44 40 44 28 50 22 56 28 56 40 50 50Z" transform="rotate(${k * 45} 50 50)" style="fill:${k % 2 ? COBALT.pale : COBALT.light};${BRUSH};stroke-width:1.5"/>`;
    }
    return d + `<circle cx="50" cy="50" r="7" style="fill:${COBALT.mid};${BRUSH};stroke-width:1.5"/>`;
  })(),
];

/** A corner ornament where four tiles meet (a small four-leafed flourish). */
const TILE_CORNER = (x, y, k) =>
  `<g transform="translate(${fx(x)} ${fx(y)}) scale(${fx(k)})">` +
  [0, 90, 180, 270]
    .map(
      (a) =>
        `<path d="M0 0C3-4 8-6 12-3 8-2 5 0 0 0Z" transform="rotate(${a + 45})" style="fill:${COBALT.mid};stroke:${COBALT.deep};stroke-width:.8"/>`
    )
    .join('') +
  `<circle r="2" style="fill:${COBALT.deep}"/></g>`;

/** A peony seen from the front: rings of scalloped petals. */
function peony(x, y, s) {
  let g = '';
  for (const [k, fill] of [
    [1, COBALT.pale],
    [0.72, COBALT.light],
    [0.45, COBALT.mid],
  ]) {
    let d = '';
    const n = 9;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2;
      const a2 = ((i + 0.5) / n) * Math.PI * 2;
      const px = x + Math.cos(a) * s * k;
      const py = y + Math.sin(a) * s * k;
      if (!i) d += `M${fx(px)} ${fx(py)}`;
      else
        d += `Q${fx(x + Math.cos(a2 - Math.PI / n) * s * k * 1.25)} ${fx(y + Math.sin(a2 - Math.PI / n) * s * k * 1.25)} ${fx(px)} ${fx(py)}`;
    }
    g += `<path d="${d}Z" style="fill:${fill};${BRUSH};stroke-width:1.4"/>`;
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
    // a curling tendril
    let sp = '';
    const tr = M * between(r, 0.025, 0.04);
    for (let k = 0; k <= 24; k++) {
      const a = (k / 24) * Math.PI * 2.4;
      const rr = tr * (1 - k / 30);
      sp += `${k ? 'L' : 'M'}${fx(x + out * (tr + Math.cos(a) * rr))} ${fx(y - tr * 0.6 + Math.sin(a) * rr)}`;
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

/** A swallow in flight (wings in their own layer so they can beat). */
const SWALLOW_BODY =
  '<svg viewBox="-50 -30 100 60" class="bm-swbody">' +
  `<path d="M-30 2C-18-4 6-7 22-4 28-6 33-4 35-1 31 1 27 2 22 3 8 8-10 8-22 5L-46 14-36 5-48 0Z" style="fill:${COBALT.deep}"/>` +
  `<path d="M-12 5C0 8 12 6 20 3" style="fill:none;stroke:#f3f6fb;stroke-width:2;stroke-linecap:round"/>` +
  '</svg>';
const SWALLOW_WINGS =
  '<svg viewBox="-50 -30 100 60" class="bm-swwings">' +
  `<path d="M2-3C-4-14-14-24-30-28-18-18-12-8-8 0Z" style="fill:${COBALT.mid};stroke:${COBALT.deep};stroke-width:1.2"/>` +
  `<path d="M6-2C2-10-4-18-14-22-8-14-6-8-2 0Z" style="fill:${COBALT.deep}"/>` +
  '</svg>';

/** Porcelain: a blue-and-white plate: a scalloped rim, a faint centre medallion, vines, a band of tiles, a glint and swallows. */
function porcelain(r) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const M = Math.min(W, H);
  let art = '';
  // the rim at the top: lines and a row of scallops with curls
  const rimY = M * 0.035;
  const sc = M * 0.08;
  let scallops = '';
  for (let x = -sc / 2; x < W + sc; x += sc) {
    scallops += `<path d="M${fx(x)} ${fx(rimY)}Q${fx(x + sc / 2)} ${fx(rimY + sc * 0.9)} ${fx(x + sc)} ${fx(rimY)}" style="fill:${COBALT.pale};${BRUSH};stroke-width:1.3"/>`;
    scallops += `<path d="M${fx(x + sc * 0.5)} ${fx(rimY + sc * 0.5)}c${fx(-sc * 0.12)} 0 ${fx(-sc * 0.14)} ${fx(-sc * 0.18)} 0 ${fx(-sc * 0.2)}" style="fill:none;${BRUSH};stroke-width:1.2"/>`;
  }
  art +=
    `<rect width="${fx(W)}" height="${fx(rimY)}" style="fill:${COBALT.mid}"/>` +
    scallops +
    `<path d="M0 ${fx(rimY + sc * 0.95)}H${fx(W)}" style="${BRUSH};stroke-width:1"/>`;
  // the middle of a plate, faint (it sits behind the crossword): rings, a band of
  // petals and a flower in the centre
  {
    const cx = W / 2;
    const cy = H * 0.42;
    const R = Math.min(W * 0.46, H * 0.36);
    let plate = `<circle cx="${fx(cx)}" cy="${fx(cy)}" r="${fx(R)}" style="fill:none;stroke:${COBALT.light};stroke-width:2"/>`;
    plate += `<circle cx="${fx(cx)}" cy="${fx(cy)}" r="${fx(R * 0.93)}" style="fill:none;stroke:${COBALT.light};stroke-width:1"/>`;
    const n = 24;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2;
      const x = cx + Math.cos(a) * R * 0.82;
      const y = cy + Math.sin(a) * R * 0.82;
      plate += `<path d="M0 -${fx(R * 0.09)}C${fx(R * 0.05)} -${fx(R * 0.04)} ${fx(R * 0.05)} ${fx(R * 0.04)} 0 ${fx(R * 0.09)} -${fx(R * 0.05)} ${fx(R * 0.04)} -${fx(R * 0.05)} -${fx(R * 0.04)} 0 -${fx(R * 0.09)}Z" transform="translate(${fx(x)} ${fx(y)}) rotate(${fx((a * 180) / Math.PI + 90)})" style="fill:${COBALT.pale};stroke:${COBALT.light};stroke-width:1"/>`;
    }
    plate += `<circle cx="${fx(cx)}" cy="${fx(cy)}" r="${fx(R * 0.7)}" style="fill:none;stroke:${COBALT.light};stroke-width:1.2"/>`;
    plate += `<g style="opacity:.55">${peony(cx, cy, R * 0.32)}</g>`;
    art += `<g style="opacity:.6">${plate}</g>`;
  }
  // vines climbing both sides
  art += vine(r, M * 0.1, H, M, 1) + vine(r, W - M * 0.1, H, M, -1);
  // a band of tiles along the bottom
  const n = Math.max(3, Math.round(W / (M * 0.24)));
  const T = W / n;
  const top = H - T * 1.25;
  let tiles = `<rect x="0" y="${fx(top)}" width="${fx(W)}" height="${fx(H - top)}" style="fill:#f8fafd"/>`;
  for (let row = 0; row < 2; row++)
    for (let c = 0; c < n; c++) {
      const x = c * T;
      const y = top + row * T;
      tiles += `<g transform="translate(${fx(x + T * 0.2)} ${fx(y + T * 0.2)}) scale(${fx((T * 0.6) / 100)})">${TILE_MOTIFS[(c + row * 2) % TILE_MOTIFS.length]}</g>`;
    }
  let grout = `M0 ${fx(top)}H${fx(W)}M0 ${fx(top + T)}H${fx(W)}`;
  for (let c = 0; c <= n; c++) grout += `M${fx(c * T)} ${fx(top)}V${fx(H)}`;
  tiles += `<path d="${grout}" style="stroke:#aebbd3;stroke-width:1.5"/>`;
  for (let c = 0; c <= n; c++)
    for (let row = 0; row < 2; row++) tiles += TILE_CORNER(c * T, top + row * T, T / 90);
  art += tiles + `<path d="M0 ${fx(top - 4)}H${fx(W)}" style="${BRUSH};stroke-width:2"/>`;
  let h =
    el('bg-glow', { background: 'radial-gradient(ellipse at 50% 40%, #fdfeff, #eef2f8 60%, #e2e8f2)' }) +
    screen(art);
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

/** Win: a great blue flower unfurls petal by petal, blossoms open round the edges and swallows burst out. */
function porcelainWin(r, W, H) {
  const M = Math.min(W, H);
  const cx = W / 2;
  const cy = H * 0.46;
  const big = Math.max(W, H) * 0.42;
  let h = '';
  for (const [ring, n, len, fill, t0] of [
    [0, 12, 1, COBALT.pale, 0.05],
    [1, 12, 0.72, COBALT.light, 0.35],
    [2, 8, 0.45, COBALT.mid, 0.65],
  ]) {
    for (let k = 0; k < n; k++) {
      const a = (k / n) * 360 + (ring % 2 ? 180 / n : 0);
      const L = big * len;
      h += el(
        'bm-petal',
        {
          left: `${fx(cx - L * 0.22)}px`,
          top: `${fx(cy - L)}px`,
          width: `${fx(L * 0.44)}px`,
          height: `${fx(L)}px`,
          '--a': `${fx(a)}deg`,
          '--t': `${fx(t0 + k * 0.03)}s`,
        },
        `<svg viewBox="0 0 44 100" preserveAspectRatio="none"><path d="M22 100C6 80 0 50 4 26 8 10 16 2 22 0 28 2 36 10 40 26 44 50 38 80 22 100Z" style="fill:${fill};${BRUSH};stroke-width:1.6;vector-effect:non-scaling-stroke"/><path d="M22 96V12M22 70 12 40M22 70 32 40" style="fill:none;${BRUSH};stroke-width:1;vector-effect:non-scaling-stroke"/></svg>`
      );
    }
  }
  h += el(
    'bm-bud',
    {
      left: `${fx(cx - M * 0.07)}px`,
      top: `${fx(cy - M * 0.07)}px`,
      width: `${fx(M * 0.14)}px`,
      height: `${fx(M * 0.14)}px`,
      '--t': '0.9s',
    },
    `<svg viewBox="-50 -50 100 100">${peony(0, 0, 44)}</svg>`
  );
  // blossoms opening round the edges
  edgeSpots(r, W, H, 8, M * 0.16).forEach((s, i) => {
    const size = M * between(r, 0.12, 0.17);
    h += el(
      'bm-bud',
      {
        left: `${fx(s.x - size / 2)}px`,
        top: `${fx(s.y - size / 2)}px`,
        width: `${fx(size)}px`,
        height: `${fx(size)}px`,
        '--t': `${fx(0.4 + i * 0.15)}s`,
      },
      `<svg viewBox="-50 -50 100 100">${peony(0, 0, 44)}</svg>`
    );
  });
  // swallows bursting out from the middle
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

/** A scallop shell (fan with ribs), 100-unit box, hinge at the bottom. */
const SCALLOP =
  '<path d="M50 92 14 52C10 30 28 10 50 8 72 10 90 30 86 52Z" style="fill:#f6cdb6;stroke:#d99a7d;stroke-width:2;stroke-linejoin:round"/>' +
  '<path d="M50 92 26 20M50 92 38 12M50 92V9M50 92 62 12M50 92 74 20M50 92 16 38M50 92 84 38" style="stroke:#e0a68a;stroke-width:2"/>' +
  '<path d="M40 92H60L56 84H44Z" style="fill:#e8b39a;stroke:#d99a7d;stroke-width:2"/>';
/** A spiral (whelk) shell. */
const WHELK =
  '<path d="M12 70C10 46 30 22 58 16 80 12 92 26 86 40 80 52 62 54 52 64 44 72 40 86 26 88 16 88 12 80 12 70Z" style="fill:#f3e3c8;stroke:#c9a57a;stroke-width:2"/>' +
  '<path d="M58 16C52 28 60 38 70 34 78 30 76 22 70 22M30 44C40 46 46 56 42 66M20 60C30 62 34 72 30 80" style="fill:none;stroke:#c9a57a;stroke-width:2;stroke-linecap:round"/>' +
  '<path d="M30 30C44 32 56 38 66 46" style="fill:none;stroke:#e2c49b;stroke-width:5;stroke-linecap:round"/>';
/** A sand dollar. */
const SAND_DOLLAR =
  '<circle cx="50" cy="50" r="40" style="fill:#ece3d2;stroke:#cdbf9f;stroke-width:2"/>' +
  [0, 72, 144, 216, 288]
    .map(
      (a) =>
        `<path d="M50 50C46 40 46 28 50 20 54 28 54 40 50 50Z" transform="rotate(${a} 50 50)" style="fill:#d9ccb0"/>`
    )
    .join('') +
  '<circle cx="50" cy="50" r="3" style="fill:#c4b48f"/>';
/** A starfish. */
const STARFISH = (() => {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? 17 : 44;
    d += `${i ? 'L' : 'M'}${fx(50 + Math.cos(a) * rr)} ${fx(52 + Math.sin(a) * rr)}`;
  }
  let dots = '';
  for (let k = 0; k < 5; k++) {
    const a = -Math.PI / 2 + (k * 2 * Math.PI) / 5;
    for (const t of [14, 22, 30])
      dots += `<circle cx="${fx(50 + Math.cos(a) * t)}" cy="${fx(52 + Math.sin(a) * t)}" r="2" style="fill:#f9c48d"/>`;
  }
  return `<path d="${d}Z" style="fill:#ef8d5a;stroke:#d26c3c;stroke-width:3;stroke-linejoin:round"/>${dots}`;
})();
/** A pebble in colour c (in a 100x100 box), with a shine. */
const PEBBLE = (c) =>
  `<ellipse cx="50" cy="52" rx="34" ry="24" style="fill:${c}"/><ellipse cx="44" cy="44" rx="16" ry="8" style="fill:#fff;fill-opacity:.25"/>`;

/** A gull from above, gliding, with its shadow on the sand below. */
const GULL =
  '<svg viewBox="-60 -40 120 80">' +
  // its shadow, always down and to the right on the sand whichever way it flies (--shx, --shy)
  '<g style="fill:#8a6a3c;fill-opacity:.16;transform:translate(var(--shx), var(--shy))"><path d="M-56-6C-34-14-14-12-4-4 4-12 24-16 56-8 30-2 12 4 0 10-12 4-30-2-56-6Z"/></g>' +
  '<path d="M-56-6C-34-14-14-12-4-4 4-12 24-16 56-8 30-2 12 4 0 10-12 4-30-2-56-6Z" style="fill:#d9dee6"/>' +
  '<path d="M-56-6C-50-9-44-10-38-10-42-6-46-4-50-3ZM56-8C50-11 44-12 38-12 42-8 46-6 50-5Z" style="fill:#3b3f48"/>' +
  '<ellipse cx="0" cy="0" rx="6" ry="18" style="fill:#fbfbfd"/><circle cx="0" cy="-16" r="4.5" style="fill:#fbfbfd"/>' +
  '<path d="M0-20 0-25" style="stroke:#f2b33d;stroke-width:2;stroke-linecap:round"/>' +
  '<path d="M-3 16 0 24 3 16Z" style="fill:#e3e6ec"/>' +
  '</svg>';

/** The edge of the sea: water with a lacy band of foam along its top (w x hh). */
function seaEdge(r, w, hh, id) {
  let foam = `M0 ${fx(hh * 0.12)}`;
  const n = Math.ceil(w / 22);
  for (let i = 0; i <= n; i++) {
    const x = (i / n) * w;
    foam += `Q${fx(x - w / n / 2)} ${fx(hh * 0.12 - between(r, 4, 12))} ${fx(x)} ${fx(hh * 0.12 + between(r, -3, 3))}`;
  }
  let bubbles = '';
  for (let i = 0; i < w / 6; i++) {
    bubbles += `<circle cx="${fx(r() * w)}" cy="${fx(hh * between(r, 0.1, 0.22))}" r="${fx(between(r, 0.8, 2.6))}" style="fill:#fff;fill-opacity:${fx(between(r, 0.4, 0.9))}"/>`;
  }
  return (
    `<svg width="100%" height="100%" viewBox="0 0 ${fx(w)} ${fx(hh)}" preserveAspectRatio="none">` +
    `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfeef0" stop-opacity=".55"/><stop offset=".25" stop-color="#6fcfd2" stop-opacity=".8"/><stop offset="1" stop-color="#2a9bb5"/></linearGradient></defs>` +
    `<path d="${foam}V${fx(hh)}H0Z" style="fill:url(#${id})"/>` +
    `<path d="${foam}" style="fill:none;stroke:#fff;stroke-opacity:.95;stroke-width:5;stroke-linecap:round"/>` +
    `<path d="${foam}" transform="translate(0 9)" style="fill:none;stroke:#fff;stroke-opacity:.45;stroke-width:2;stroke-dasharray:14 9"/>` +
    bubbles +
    '</svg>'
  );
}

/** Seaside: rippled dry sand, wet sand and the sea with two waves taking turns to wash in, shells and a gull's footprints. */
function seaside(r) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const M = Math.min(W, H);
  const shore = H * 0.8; // where the waves reach, about
  let art = `<defs><pattern id="bm-grain" width="64" height="64" patternUnits="userSpaceOnUse">`;
  for (let i = 0; i < 38; i++) {
    art += `<circle cx="${fx(r() * 64)}" cy="${fx(r() * 64)}" r="${fx(between(r, 0.5, 1.2))}" style="fill:${pick(r, ['#d8b98a', '#c9a676', '#fff6e2', '#b99868'])};fill-opacity:.7"/>`;
  }
  art += '</pattern></defs>';
  art += `<rect width="${fx(W)}" height="${fx(H)}" style="fill:url(#bm-grain)"/>`;
  // ripples the wind left in the dry sand
  for (let i = 0; i < 9; i++) {
    const y = H * between(r, 0.03, 0.7);
    let d = `M${fx(-20)} ${fx(y)}`;
    for (let x = 0; x <= W + 40; x += 40)
      d += `Q${fx(x + 10)} ${fx(y + between(r, -8, 8))} ${fx(x + 20)} ${fx(y + between(r, -3, 3))}`;
    art += `<path d="${d}" style="fill:none;stroke:#fff7e6;stroke-opacity:.6;stroke-width:${fx(between(r, 1.5, 3))};stroke-linecap:round"/>`;
    art += `<path d="${d}" transform="translate(0 4)" style="fill:none;stroke:#cfae7c;stroke-opacity:.25;stroke-width:1.5"/>`;
  }
  // the wet sand the waves wash over, darker and glossy, then the sea
  art +=
    `<defs><linearGradient id="bm-wet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9cf9f" stop-opacity="0"/><stop offset=".25" stop-color="#dcbc86"/><stop offset="1" stop-color="#c9a56c"/></linearGradient></defs>` +
    `<rect y="${fx(shore - H * 0.1)}" width="${fx(W)}" height="${fx(H * 0.3)}" style="fill:url(#bm-wet)"/>`;
  // shells, starfish and pebbles, around the edges
  const things = [
    SCALLOP,
    WHELK,
    SAND_DOLLAR,
    STARFISH,
    SCALLOP,
    PEBBLE('#b9b2a6'),
    PEBBLE('#9c968c'),
    WHELK,
    STARFISH,
    PEBBLE('#c8bfae'),
  ];
  edgeSpots(r, W, shore - H * 0.04, things.length, M * 0.16).forEach((sp, i) => {
    const k = (M * between(r, 0.11, 0.15)) / 100;
    art += `<g transform="translate(${fx(sp.x)} ${fx(sp.y)}) rotate(${fx(between(r, -40, 40))}) scale(${fx(k)}) translate(-50 -50)">${things[i]}</g>`;
  });
  // a gull walked along the shore
  {
    let tracks = '';
    let x = -10;
    let y = shore - H * between(r, 0.08, 0.14);
    const a = between(r, -0.25, -0.05);
    for (let k = 0; x < W + 10; k++) {
      x += M * 0.035;
      y += Math.sin(a) * M * 0.035;
      const side = k % 2 ? 1 : -1;
      const px = x;
      const py = y + side * M * 0.012;
      tracks += `<path d="M${fx(px)} ${fx(py)}l${fx(M * 0.016)} 0M${fx(px)} ${fx(py)}l${fx(M * 0.012)} ${fx(-M * 0.009)}M${fx(px)} ${fx(py)}l${fx(M * 0.012)} ${fx(M * 0.009)}" />`;
    }
    art += `<g style="stroke:#a88a5c;stroke-opacity:.45;stroke-width:1.6;stroke-linecap:round;fill:none">${tracks}</g>`;
  }
  let h = el('bg-glow', { background: 'linear-gradient(#fbf0da, #f5e3c0 60%, #eed6aa)' }) + screen(art);
  // the sea, and two waves taking turns to wash in
  h += el('bm-deep', { top: `${fx(shore + H * 0.07)}px` }, seaEdge(r, W, H * 0.25, 'bm-sea0'));
  for (let i = 0; i < 2; i++) {
    h += el(
      'bm-wave',
      {
        top: `${fx(shore - H * 0.02 + i * H * 0.03)}px`,
        height: `${fx(H * 0.3)}px`,
        '--in': `${fx(-H * (0.07 - i * 0.025))}px`,
        '--out': `${fx(H * 0.06)}px`,
        '--d': '9s',
        '--delay': `${fx(-i * 4.5)}s`,
      },
      seaEdge(r, W, H * 0.3, `bm-sea${i + 1}`)
    );
  }
  // the sun glinting on the water
  for (let i = 0; i < 7; i++) {
    const s = between(r, 1.6, 3.2);
    h += el(
      'bg-shape bg-twinkle',
      {
        left: `${fx(r() * 96)}%`,
        top: `${fx(between(r, shore + H * 0.09, H * 0.98))}px`,
        width: `${fx(s)}vmin`,
        height: `${fx(s)}vmin`,
        ...{ '--d': `${fx(between(r, 2, 4))}s`, '--delay': `${fx(-r() * 4)}s` },
      },
      '<svg viewBox="-10 -10 20 20"><path d="M0-10C1-2 2-1 10 0 2 1 1 2 0 10-1 2-2 1-10 0-2-1-1-2 0-10Z" style="fill:#fff"/></svg>'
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

/** Win: a big wave sweeps up over the whole screen, then draws back, leaving the sand sparkling. */
function seasideWin(r, W, H) {
  let h = el('bm-bigwave', {}, seaEdge(r, W, H * 1.3, 'bm-bigsea'));
  for (let i = 0; i < 26; i++) {
    const s = between(r, 1.6, 3.6);
    h += el(
      'bx-sparkle',
      {
        left: `${fx(r() * 96)}%`,
        top: `${fx(r() * 92)}%`,
        width: `${fx(s)}vmin`,
        height: `${fx(s)}vmin`,
        '--t': `${fx(1.9 + r() * 1.4)}s`,
      },
      '<svg viewBox="-10 -10 20 20"><path d="M0-10C1-2 2-1 10 0 2 1 1 2 0 10-1 2-2 1-10 0-2-1-1-2 0-10Z" style="fill:#fff"/></svg>'
    );
  }
  return h;
}

// ======================================================================
// Rainy Window
// ======================================================================

const CITY_LIGHTS = ['#ffb347', '#ffe2b0', '#ff5a4f', '#3fd0c9', '#ff6aa8', '#7aa8ff', '#ffd36b', '#ffb347'];

/** A drop of water on the glass (x, y, radius): dark at the rim, the lights behind showing through, a glint on top. */
function bead(x, y, rr, warm) {
  return (
    `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(rr)}" style="fill:url(#bm-bead)"/>` +
    `<path d="M${fx(x - rr * 0.6)} ${fx(y + rr * 0.35)}A${fx(rr * 0.7)} ${fx(rr * 0.7)} 0 0 0 ${fx(x + rr * 0.6)} ${fx(y + rr * 0.35)}" style="fill:none;stroke:${warm};stroke-opacity:.55;stroke-width:${fx(Math.max(0.8, rr * 0.22))};stroke-linecap:round"/>` +
    `<circle cx="${fx(x - rr * 0.32)}" cy="${fx(y - rr * 0.38)}" r="${fx(Math.max(0.6, rr * 0.22))}" style="fill:#fff;fill-opacity:.75"/>`
  );
}

const BEAD_DEFS =
  '<defs><radialGradient id="bm-bead" cx=".45" cy=".4" r=".6">' +
  '<stop offset="0" stop-color="#c9d6ee" stop-opacity=".1"/>' +
  '<stop offset=".7" stop-color="#5d6b88" stop-opacity=".18"/>' +
  '<stop offset="1" stop-color="#03060d" stop-opacity=".7"/>' +
  '</radialGradient></defs>';

/** A drop running down the glass: its head and the wet trail it leaves above it. */
const RUNNER =
  '<svg viewBox="-10 -90 20 100" preserveAspectRatio="xMidYMax meet">' +
  '<defs><linearGradient id="bm-trail" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9c8e6" stop-opacity="0"/><stop offset="1" stop-color="#b9c8e6" stop-opacity=".28"/></linearGradient></defs>' +
  '<path d="M-1.4-88C-1.8-60-.6-30-2.6-4H2.6C.8-30 2-60 1.4-88Z" style="fill:url(#bm-trail)"/>' +
  '<path d="M0-8C-4.5-2-5.6 2-5.6 4.2A5.6 5.6 0 0 0 5.6 4.2C5.6 2 4.5-2 0-8Z" style="fill:#16203a;fill-opacity:.55;stroke:#02040a;stroke-opacity:.6;stroke-width:1"/>' +
  '<path d="M-3.6 5.6A3.8 3.8 0 0 0 3.6 5.6" style="fill:none;stroke:#ffcf8a;stroke-opacity:.6;stroke-width:1.2;stroke-linecap:round"/>' +
  '<circle cx="-1.8" cy="1.4" r="1.2" style="fill:#fff;fill-opacity:.8"/>' +
  '</svg>';

/** A soft disc of an out-of-focus light. */
function bokeh(x, y, rr, c, o) {
  return `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(rr)}" style="fill:${c};fill-opacity:${fx(o)};stroke:${c};stroke-opacity:${fx(o * 0.9)};stroke-width:${fx(Math.max(1, rr * 0.06))}"/>`;
}

/** Rainy Window: a city at night seen blurred through wet glass: distant lit windows, lights, a traffic light and cars, drops and mist. */
function rainyWindow(r) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const M = Math.min(W, H);
  let glow = '';
  let city = '';
  // the glow of lit windows and signs, far off and soft
  for (let i = 0; i < 6; i++) {
    const x = r() * W;
    const w = M * between(r, 0.12, 0.3);
    glow += `<rect x="${fx(x - w / 2)}" y="${fx(H * between(r, 0.15, 0.45))}" width="${fx(w)}" height="${fx(H)}" rx="${fx(w * 0.4)}" style="fill:${pick(r, ['#2a3560', '#3a2f55', '#24425a'])};fill-opacity:.35"/>`;
  }
  // out-of-focus lights, more of them down at street level
  for (let i = 0; i < 52; i++) {
    const t = Math.pow(r(), 0.7);
    const y = H * (0.12 + t * 0.85);
    const rr = M * between(r, 0.025, 0.09) * (0.7 + t * 0.5);
    city += bokeh(r() * W, y, rr, pick(r, CITY_LIGHTS), between(r, 0.1, 0.3));
  }
  let h =
    el('bg-glow', { background: 'linear-gradient(#060a14, #0c1426 38%, #171a33 70%, #2a1d2e)' }) +
    screen(glow) +
    // the win's lightning goes here: behind the city's lights and the glass, in front of the sky
    '<div class="bg-full bm-sky"></div>' +
    // (clipped to the screen: blurred lights near the edges made this layer much bigger)
    screen(`<g style="filter:blur(${fx(M * 0.006)}px)">${city}</g>`, 'bg-full bm-clip');
  // a traffic light changing, and cars passing below
  const tl = { x: W * between(r, 0.15, 0.85), y: H * between(r, 0.55, 0.7), rr: M * 0.05 };
  h += el(
    'bm-signal',
    {
      left: `${fx(tl.x - tl.rr)}px`,
      top: `${fx(tl.y - tl.rr)}px`,
      width: `${fx(tl.rr * 2)}px`,
      height: `${fx(tl.rr * 2)}px`,
      '--d': '14s',
    },
    '<i class="bm-red"></i><i class="bm-green"></i>'
  );
  for (let i = 0; i < 2; i++) {
    const head = i === 0;
    const s = M * between(r, 0.2, 0.26);
    h += el(
      'bm-car',
      {
        left: '0',
        top: `${fx(H * between(r, 0.76, 0.88))}px`,
        width: `${fx(s)}px`,
        height: `${fx(s * 0.3)}px`,
        '--x0': head ? `${fx(-s * 1.2)}px` : `${fx(W + s * 0.2)}px`,
        '--x1': head ? `${fx(W + s * 0.2)}px` : `${fx(-s * 1.2)}px`,
        '--c': head ? '#fff1d0' : '#ff4b3e',
        '--d': `${fx(between(r, 11, 16))}s`,
        '--delay': `${fx(-r() * 6 - i * 5)}s`,
      },
      '<i></i><i></i>'
    );
  }
  // the glass: old streaks, drops big and small, mist in the corners
  let glass = BEAD_DEFS;
  for (let i = 0; i < 9; i++) {
    const x = r() * W;
    const y0 = H * between(r, 0, 0.6);
    let d = `M${fx(x)} ${fx(y0)}`;
    let cx = x;
    for (let y = y0; y < H; y += 24) {
      cx += between(r, -3, 3);
      d += `L${fx(cx)} ${fx(y)}`;
    }
    glass += `<path d="${d}" style="fill:none;stroke:#aebfe0;stroke-opacity:.1;stroke-width:${fx(between(r, 2, 4))};stroke-linecap:round"/>`;
  }
  const n = Math.round((W * H) / 1500);
  for (let i = 0; i < n; i++) {
    const big = r() < 0.12;
    glass += bead(
      r() * W,
      r() * H,
      big ? between(r, 4, 8) : between(r, 1, 3),
      pick(r, ['#ffcf8a', '#ffb4b4', '#9fe3ff'])
    );
  }
  glass +=
    `<defs><radialGradient id="bm-mist"><stop offset="0" stop-color="#cfd8ea" stop-opacity=".14"/><stop offset="1" stop-color="#cfd8ea" stop-opacity="0"/></radialGradient></defs>` +
    `<ellipse cx="0" cy="${fx(H)}" rx="${fx(W * 0.6)}" ry="${fx(H * 0.22)}" style="fill:url(#bm-mist)"/>` +
    `<ellipse cx="${fx(W)}" cy="${fx(H)}" rx="${fx(W * 0.5)}" ry="${fx(H * 0.18)}" style="fill:url(#bm-mist)"/>`;
  h += screen(glass);
  // new drops landing on the glass and growing, now and then
  for (let i = 0; i < 12; i++) {
    const rr = between(r, 2.5, 6);
    h += el(
      'bm-plink',
      {
        left: `${fx(r() * W - rr)}px`,
        top: `${fx(r() * H - rr)}px`,
        width: `${fx(rr * 2)}px`,
        height: `${fx(rr * 2)}px`,
        '--d': `${fx(between(r, 5, 9))}s`,
        '--delay': `${fx(-r() * 9)}s`,
      },
      `<svg viewBox="${fx(-rr)} ${fx(-rr)} ${fx(rr * 2)} ${fx(rr * 2)}" style="overflow:visible">${BEAD_DEFS}${bead(0, 0, rr * 0.9, '#ffcf8a')}</svg>`
    );
  }
  // drops running down, stopping and starting
  for (let i = 0; i < 7; i++) {
    const s = M * between(r, 0.02, 0.03);
    h += el(
      'bm-run',
      {
        left: `${fx(r() * W)}px`,
        top: `${fx(-s * 5)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s * 5)}px`,
        '--fall': `${fx(H + s * 6)}px`,
        '--d': `${fx(between(r, 7, 13))}s`,
        '--delay': `${fx(-r() * 13)}s`,
      },
      RUNNER
    );
  }
  return h;
}

/** A skyline seen against the flash (x from 0 to W, its foot at H). */
function flashSkyline(r, W, H, M) {
  let d = `M0 ${fx(H)}`;
  for (let x = 0; x < W;) {
    const w = M * between(r, 0.06, 0.16);
    const top = H * between(r, 0.45, 0.78);
    d += `V${fx(top)}`;
    if (r() < 0.3) d += `H${fx(x + w * 0.45)}V${fx(top - M * 0.05)}H${fx(x + w * 0.55)}V${fx(top)}`;
    x += w;
    d += `H${fx(Math.min(x, W))}`;
  }
  return d + `V${fx(H)}Z`;
}

/** Win: lightning lights up the sky behind the glass: the skyline shows, a bolt strikes, the drops catch the light. */
function rainyWindowWin(r, W, H) {
  const M = Math.min(W, H);
  const bx = W * between(r, 0.3, 0.7);
  const d = boltPath(r, bx, H * 0.6);
  // flashes at 0.2 s and 0.55 s, then one more at 2.1 s: never more than two a second
  let h = '';
  for (const [t, peak] of [
    [0.2, 1],
    [2.1, 0.6],
  ]) {
    h += el(
      'bm-flash',
      {
        '--t': `${t}s`,
        '--o': peak,
        background: `radial-gradient(ellipse at ${fx(bx)}px 15%, rgba(220,232,255,.75), rgba(150,170,220,.35) 45%, rgba(40,50,90,.2))`,
      },
      `<svg class="bg-full"><path d="${flashSkyline(r, W, H, M)}" style="fill:#070b16;fill-opacity:.92"/></svg>`
    );
  }
  h += el(
    'bm-flash',
    { '--t': '0.2s', '--o': 1 },
    `<svg class="bg-full"><path d="${d}" style="fill:none;stroke:#cfe0ff;stroke-width:6;stroke-opacity:.35;stroke-linejoin:round"/><path d="${d}" style="fill:none;stroke:#fff;stroke-width:2.2;stroke-linejoin:round;stroke-linecap:round"/></svg>`
  );
  return h;
}

/** A jagged bolt from (x, 0) down about `len`, with a branch or two. */
function boltPath(r, x, len) {
  let d = `M${fx(x)} 0`;
  let cx = x;
  let cy = 0;
  const pts = [];
  for (let i = 0; i < 11; i++) {
    cx += between(r, -24, 24);
    cy += len / 11;
    d += `L${fx(cx)} ${fx(cy)}`;
    pts.push([cx, cy]);
  }
  for (let b = 0; b < 2; b++) {
    let [bx, by] = pts[2 + Math.floor(r() * 5)];
    d += `M${fx(bx)} ${fx(by)}`;
    const dir = r() < 0.5 ? -1 : 1;
    for (let i = 0; i < 4; i++) {
      bx += dir * between(r, 8, 22);
      by += len / 14;
      d += `L${fx(bx)} ${fx(by)}`;
    }
  }
  return d;
}

// ======================================================================
// Lavender
// ======================================================================

const LAV = { deep: '#5b3d9a', mid: '#7d5fc2', light: '#a487de', pale: '#c8b5ee', stem: '#8f9585' };

/** Lavender stalks standing in a w x h box (their feet along the bottom): a thin stem, a spike of buds. */
function lavenderStalks(r, w, h, n) {
  let g = '';
  for (let i = 0; i < n; i++) {
    const x = r() * w;
    const bh = h * between(r, 0.55, 1);
    const lean = between(r, -h * 0.1, h * 0.1);
    const tx = x + lean;
    const ty = h - bh;
    g += `<path d="M${fx(x)} ${fx(h)}Q${fx(x + lean * 0.3)} ${fx(h - bh * 0.5)} ${fx(tx)} ${fx(ty)}" style="fill:none;stroke:${LAV.stem};stroke-width:${fx(Math.max(1, w * 0.006))};stroke-linecap:round"/>`;
    // the spike: little buds in pairs, smaller towards the tip
    const spike = bh * between(r, 0.28, 0.38);
    const buds = 9;
    for (let k = 0; k < buds; k++) {
      const t = k / (buds - 1);
      const by = ty + t * spike;
      const bx = tx - lean * 0.12 * t;
      const s = (1.4 + t * 1.6) * (w / 180);
      for (const side of [-1, 1]) {
        g += `<ellipse cx="${fx(bx + side * s * 0.7)}" cy="${fx(by)}" rx="${fx(s * 0.75)}" ry="${fx(s * 1.15)}" transform="rotate(${fx(side * 25)} ${fx(bx + side * s * 0.7)} ${fx(by)})" style="fill:${pick(r, [LAV.mid, LAV.light, LAV.deep, LAV.mid])}"/>`;
      }
    }
  }
  return g;
}

/** A bee (wings in their own layer, buzzing). */
const BEE =
  '<svg viewBox="-12 -9 24 18" class="bm-beebody">' +
  '<ellipse cx="1" cy="1" rx="7.5" ry="5" style="fill:#f2c23a"/>' +
  '<path d="M-1-3.6C-2-1-2 2-1 5.6M3-3.2C2-1 2 2 3 5.2" style="fill:none;stroke:#3b2b18;stroke-width:1.8"/>' +
  '<path d="M7.6 1 10.5 1.4" style="stroke:#3b2b18;stroke-width:1.2;stroke-linecap:round"/>' +
  '<circle cx="-7" cy="0" r="3.4" style="fill:#3b2b18"/>' +
  '<path d="M-8.6-2.6-10.6-6M-6.6-3-7.4-6.6" style="stroke:#3b2b18;stroke-width:.8;stroke-linecap:round"/>' +
  '</svg>' +
  '<i class="bm-beewings"><svg viewBox="-12 -9 24 18"><ellipse cx="-1" cy="-5.5" rx="4.2" ry="3" style="fill:#e9f1ff;fill-opacity:.8;stroke:#9fb0c9;stroke-width:.5"/><ellipse cx="3" cy="-5" rx="3.4" ry="2.4" style="fill:#e9f1ff;fill-opacity:.7;stroke:#9fb0c9;stroke-width:.5"/></svg></i>';

/** A lavender bud (for the win's gust). */
const BUD = `<svg viewBox="-10 -10 20 20"><ellipse rx="4" ry="8" style="fill:${LAV.mid}"/><ellipse cx="-1" cy="-2" rx="1.6" ry="4" style="fill:${LAV.pale};fill-opacity:.7"/></svg>`;

/** A soft line of hills across the width, its top near `base`. */
function hills(r, W, base, amp, H) {
  let d = `M0 ${fx(H)}V${fx(base)}`;
  const n = 5;
  let py = base;
  for (let i = 1; i <= n; i++) {
    const x = (i / n) * W;
    const y = base + between(r, -amp, amp);
    d += `Q${fx(x - W / n / 2)} ${fx(Math.min(py, y) - amp * between(r, 0.2, 0.9))} ${fx(x)} ${fx(y)}`;
    py = y;
  }
  return d + `V${fx(H)}Z`;
}

/** Lavender: Provence: clouds, hills with a farmhouse and cypresses, and rows of lavender running to the horizon. */
function lavender(r) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const M = Math.min(W, H);
  const hz = H * 0.44; // the horizon
  let art =
    '<defs>' +
    `<radialGradient id="bm-sun" cx="${fx(W * 0.82)}" cy="${fx(H * 0.08)}" r="${fx(Math.max(W, H) * 0.55)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff4d6" stop-opacity=".9"/><stop offset="1" stop-color="#fff4d6" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="bm-haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c3aee6" stop-opacity=".8"/><stop offset="1" stop-color="#c3aee6" stop-opacity="0"/></linearGradient>` +
    '</defs>' +
    `<rect width="${fx(W)}" height="${fx(H)}" style="fill:url(#bm-sun)"/>`;
  // a few soft clouds, far off
  for (let i = 0; i < 4; i++) {
    const cx = r() * W;
    const cy = H * between(r, 0.06, 0.3);
    const cw = M * between(r, 0.18, 0.34);
    for (let k = 0; k < 4; k++) {
      art += `<ellipse cx="${fx(cx + (k - 1.5) * cw * 0.28)}" cy="${fx(cy - (k % 2) * cw * 0.06)}" rx="${fx(cw * 0.26)}" ry="${fx(cw * 0.12)}" style="fill:#fff;fill-opacity:.5"/>`;
    }
  }
  // hills in the distance, then nearer, olive ones with a farmhouse and cypresses
  art += `<path d="${hills(r, W, hz - M * 0.06, M * 0.035, H)}" style="fill:#b7b2d9"/>`;
  const near = hills(r, W, hz - M * 0.015, M * 0.02, H);
  art += `<path d="${near}" style="fill:#aab49a"/>`;
  {
    const fw = M * 0.13;
    const fx0 = W * between(r, 0.68, 0.8);
    const fy = hz - M * 0.012;
    const fh = fw * 0.42;
    art +=
      // two cypresses beside it
      [fx0 - fw * 0.35, fx0 + fw * 1.18]
        .map(
          (cx, i) =>
            `<path d="M${fx(cx)} ${fx(fy - fh * (2.3 - i * 0.4))}C${fx(cx + fw * 0.08)} ${fx(fy - fh * 1.4)} ${fx(cx + fw * 0.09)} ${fx(fy - fh * 0.3)} ${fx(cx + fw * 0.05)} ${fx(fy)}H${fx(cx - fw * 0.05)}C${fx(cx - fw * 0.09)} ${fx(fy - fh * 0.3)} ${fx(cx - fw * 0.08)} ${fx(fy - fh * 1.4)} ${fx(cx)} ${fx(fy - fh * (2.3 - i * 0.4))}Z" style="fill:#4f6447"/>`
        )
        .join('') +
      // the house: cream walls, a terracotta roof, a door and shuttered windows
      `<rect x="${fx(fx0)}" y="${fx(fy - fh)}" width="${fx(fw)}" height="${fx(fh)}" style="fill:#efe1c6"/>` +
      `<rect x="${fx(fx0 + fw * 0.62)}" y="${fx(fy - fh * 0.72)}" width="${fx(fw * 0.38)}" height="${fx(fh * 0.72)}" style="fill:#e4d2b2"/>` +
      `<path d="M${fx(fx0 - fw * 0.05)} ${fx(fy - fh)}L${fx(fx0 + fw * 0.3)} ${fx(fy - fh * 1.45)}H${fx(fx0 + fw * 0.66)}L${fx(fx0 + fw * 0.68)} ${fx(fy - fh)}Z" style="fill:#c8714a"/>` +
      `<path d="M${fx(fx0 + fw * 0.6)} ${fx(fy - fh * 0.72)}L${fx(fx0 + fw * 0.8)} ${fx(fy - fh * 1.05)}L${fx(fx0 + fw * 1.04)} ${fx(fy - fh * 0.72)}Z" style="fill:#b9643f"/>` +
      `<rect x="${fx(fx0 + fw * 0.14)}" y="${fx(fy - fh * 0.62)}" width="${fx(fw * 0.1)}" height="${fx(fh * 0.24)}" style="fill:#7c93a8"/>` +
      `<rect x="${fx(fx0 + fw * 0.38)}" y="${fx(fy - fh * 0.62)}" width="${fx(fw * 0.1)}" height="${fx(fh * 0.24)}" style="fill:#7c93a8"/>` +
      `<rect x="${fx(fx0 + fw * 0.74)}" y="${fx(fy - fh * 0.48)}" width="${fx(fw * 0.12)}" height="${fx(fh * 0.48)}" style="fill:#8a6a4a"/>`;
    // a line of round trees along the horizon
    for (let x = -10; x < W + 10; x += M * between(r, 0.03, 0.08)) {
      if (Math.abs(x - fx0 - fw / 2) < fw) continue;
      const tr = M * between(r, 0.01, 0.018);
      art += `<ellipse cx="${fx(x)}" cy="${fx(hz - tr * 0.6)}" rx="${fx(tr * 1.2)}" ry="${fx(tr)}" style="fill:#7d8f6c"/>`;
    }
  }
  // the field: soil (in a purple haze), then rows of lavender running to a point on the horizon,
  // each rounded (a light side and a shadowed side) and dotted with buds
  // (in the distance the rows blur together, so the ground there is lavender too)
  art +=
    `<defs><linearGradient id="bm-soil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a82cc"/><stop offset=".3" stop-color="#9886b8"/><stop offset="1" stop-color="#8f80a6"/></linearGradient></defs>` +
    `<rect y="${fx(hz)}" width="${fx(W)}" height="${fx(H - hz)}" style="fill:url(#bm-soil)"/>`;
  const vx = W * between(r, 0.4, 0.6);
  const rows = 18;
  const span = W * 6;
  const at = (xb, t) => vx + (xb - vx) * t; // across a row's edge, t = 0 at the horizon, 1 at the bottom
  let field = '';
  for (let i = 0; i < rows; i++) {
    const a = vx - span / 2 + (i / rows) * span;
    const b = a + span / rows;
    const g = (b - a) * 0.12; // soil between the rows
    const L = a + g;
    const R = b - g;
    // a strip from the vanishing point to x0..x1 along the bottom
    const wedge = (x0, x1, fill) =>
      `<path d="M${fx(vx - 0.4)} ${fx(hz)}H${fx(vx + 0.4)}L${fx(x1)} ${fx(H)}H${fx(x0)}Z" style="fill:${fill}"/>`;
    field += wedge(L, R, LAV.mid);
    field += wedge(L, L + (R - L) * 0.3, LAV.light);
    field += wedge(R - (R - L) * 0.22, R, LAV.deep);
    // lumpy edges: bushes bulging over the soil, bigger as they come closer
    for (let k = 1; k <= 26; k++) {
      const t = Math.pow(k / 26, 1.6);
      const y = hz + (H - hz) * t;
      const rr = 0.3 + t * M * 0.022;
      for (const [edge, c] of [
        [at(L, t), LAV.light],
        [at(R, t), LAV.deep],
      ]) {
        if (edge < -rr || edge > W + rr) continue;
        field += `<circle cx="${fx(edge)}" cy="${fx(y - rr * 0.3)}" r="${fx(rr * between(r, 0.8, 1.1))}" style="fill:${c}"/>`;
      }
    }
    // flower spikes standing up out of the bushes: more of them (and smaller) towards the horizon
    let spikes = '';
    for (let k = 0; k < 90; k++) {
      const t = Math.pow(r(), 0.55);
      const y = hz + (H - hz) * t;
      const x0 = at(L, t);
      const x1 = at(R, t);
      if (x1 < -10 || x0 > W + 10) continue;
      const x = x0 + (x1 - x0) * r();
      const len = 0.8 + t * M * 0.02;
      spikes += `<path d="M${fx(x)} ${fx(y)}l${fx(between(r, -0.15, 0.15) * len)} ${fx(-len)}" style="stroke:${pick(r, [LAV.deep, LAV.light, '#9276d6'])};stroke-width:${fx(0.5 + t * 2.2)}"/>`;
    }
    field += `<g style="stroke-linecap:round">${spikes}</g>`;
  }
  art += field;
  // haze over the far end of the field
  art += `<rect y="${fx(hz - 1)}" width="${fx(W)}" height="${fx((H - hz) * 0.26)}" style="fill:url(#bm-haze)"/>`;
  let h = el('bg-glow', { background: 'linear-gradient(#c0d0ef, #e6e2f4 40%, #fbe9dc)' }) + screen(art);
  // a ripple of light running through the rows now and then, as the breeze passes
  h += el('bm-ripple', {
    top: `${fx(hz + (H - hz) * 0.15)}px`,
    width: `${fx(M * 0.7)}px`,
    height: `${fx((H - hz) * 0.7)}px`,
    '--d': '13s',
  });
  // tall lavender along the bottom, swaying
  for (let gi = 0; gi < 5; gi++) {
    const gw = W * 0.34;
    const gh = M * 0.3;
    h += el(
      'bx-blades',
      {
        left: `${fx(gi * W * 0.22 - W * 0.06)}px`,
        width: `${fx(gw)}px`,
        height: `${fx(gh)}px`,
        '--d': `${fx(between(r, 3.6, 5))}s`,
        '--delay': `${fx(-gi * 0.7)}s`,
      },
      `<svg width="100%" height="100%" style="overflow:visible">${lavenderStalks(r, gw, gh, 14)}</svg>`
    );
  }
  // bees wandering about
  for (let i = 0; i < 3; i++) {
    h += el(
      'bg-shape bg-float',
      {
        left: `${fx(between(r, 8, 82))}%`,
        top: `${fx(between(r, 48, 80))}%`,
        width: '6vmin',
        height: '4.5vmin',
        '--dx': `${fx(between(r, -26, 26))}vmin`,
        '--dy': `${fx(between(r, -16, 6))}vmin`,
        ...{ '--d': `${fx(between(r, 6, 10))}s`, '--delay': `${fx(-r() * 10)}s` },
      },
      `<div class="bm-bee" style="transform:scaleX(${i % 2 ? -1 : 1})">${BEE}</div>`
    );
  }
  return h;
}

/** Win: bees spiral up out of the field and lavender buds blow across. */
function lavenderWin(r, W, H) {
  const M = Math.min(W, H);
  let h = '';
  for (let i = 0; i < 44; i++) {
    const s = between(r, 1.8, 3.6);
    const t0 = r() * 360;
    h += el(
      'bx-gust',
      {
        top: `${fx(between(r, 0, 95))}%`,
        width: `${fx(s)}vmin`,
        height: `${fx(s)}vmin`,
        '--dy': `${fx(between(r, -30, 10))}vh`,
        '--t': `${fx(r() * 1.9)}s`,
        '--d': `${fx(between(r, 1.4, 2.4))}s`,
      },
      el(
        'bx-tumble',
        {
          '--sx': '1.5vmin',
          '--r0': deg(t0),
          '--r1': deg(t0 + 320),
          '--sd': `${fx(between(r, 0.35, 0.7))}s`,
          '--sdelay': '0s',
        },
        BUD
      )
    );
  }
  for (let i = 0; i < 9; i++) {
    const s = M * between(r, 0.06, 0.08);
    h += el(
      'bm-swirl',
      {
        left: `${fx(W * between(r, 0.1, 0.9))}px`,
        top: `${fx(H * between(r, 0.6, 0.95))}px`,
        '--dx': `${fx(between(r, -20, 20))}vw`,
        '--t': `${fx(r() * 1.2)}s`,
        '--d': `${fx(between(r, 2.2, 3))}s`,
      },
      el(
        'bm-orbit',
        { '--od': `${fx(between(r, 0.8, 1.3))}s`, '--rad': `${fx(M * between(r, 0.04, 0.09))}px` },
        `<div class="bm-bee" style="width:${fx(s)}px;height:${fx(s * 0.75)}px;margin-top:${fx(-s * 0.37)}px">${BEE}</div>`
      )
    );
  }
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
  // bees spiral up and lavender buds blow across (the lavender sways faster)
  lavender: { speed: 3, draw: lavenderWin },
  // lightning lights up the city behind the glass (the drops run faster)
  'rainy-window': { speed: 3, draw: rainyWindowWin, into: '.bm-sky' },
  // a big wave sweeps up the screen and draws back (the waves wash in faster)
  seaside: { speed: 2, draw: seasideWin },
  // a great blue flower unfurls, blossoms open and swallows burst out
  porcelain: { speed: 3, draw: porcelainWin },
  // splashes of paint bloom out (the washes drift faster)
  watercolor: { speed: 4, draw: watercolorWin },
  // paper airplanes take off and gold stars are stamped on (the doodles boil faster)
  notebook: { speed: 2, draw: notebookWin },
};
