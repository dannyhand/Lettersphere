// The painting of Plumage's feathers and bird (on canvases), of Castle's and
// Treasure's little 3D scenes, and of the scenes in pixel art (Night Walk's,
// Seaside Station's, After the Rain's, Alleycat's, Sky Harbor's, After Hours' and
// Silk Yard's): too much of it for a browser to do between two frames.
// js/painter.js has it done in a worker (js/paint-worker.js), off the game's own
// thread; where a browser can't, on the page.
//
// So nothing in this file may use the page (document, window, CSS variables):
// whatever a painting needs to know comes in its `job`.

import { fx } from './bg-kit.js';
import { Shapes, blank, paint } from './lowpoly.js';
import { layout, frameAt, clouds } from './retro-scenes.js';
import { nightPictures } from './night-walk.js';
import { stationPictures } from './station.js';
import { rainPictures } from './after-rain.js';
import { alleyPictures } from './alley.js';
import { harborPictures } from './sky-harbor.js';
import { poolPictures } from './after-hours.js';
import { silkPictures } from './silk.js';
import { whalePictures } from './sky-whales.js';
import { grovePictures } from './bamboo.js';
import { teaPictures } from './tea-hills.js';
import { shellPictures } from './nautilus.js';
import { frostPictures } from './frosted.js';

/** A blank canvas: an ordinary one on the page, one without a page in a worker. */
function newCanvas(w, h) {
  if (typeof document === 'undefined') return new OffscreenCanvas(w, h);
  return Object.assign(document.createElement('canvas'), { width: w, height: h });
}

// ======================================================================
// Plumage
// ======================================================================
// A feather hangs from its base at 0,0 and is 100 units long. There are four
// kinds, each in three variants, drawn once each and stamped all over: the
// small round ones that cover the top of a wing, the middling ones below them,
// the long barred ones a bird flies with, and loose ones, with their bare quill
// and the down at its foot.
//   half     how far its wider side reaches from the shaft; `slim`: the other side's share of that
//   foot     where its vane begins, below the bare quill
//   widest   where it's at its full width; from `tip` on, it's rounded off
export const FEATHERS = {
  small: { half: 27, slim: 0.94, foot: 0, widest: 58, tip: 60 },
  middle: { half: 19, slim: 0.86, foot: 0, widest: 62, tip: 70 },
  long: { half: 14.5, slim: 0.62, foot: 0, widest: 46, tip: 82 },
  loose: { half: 14, slim: 0.72, foot: 15, widest: 56, tip: 74 },
};
const BENDS = [1.8, -1.4, 2.6]; // how far each variant's tip is bent to one side (a loose feather's: 4 times that)
// where the vane is split, on each variant: [side, how far down it]
const SPLITS = {
  small: [[], [[1, 78]], []],
  middle: [[[1, 74]], [], [[-1, 80]]],
  long: [
    [[1, 78]],
    [
      [1, 88],
      [-1, 81],
    ],
    [[1, 71]],
  ],
  loose: [
    [[1, 62]],
    [
      [-1, 58],
      [1, 81],
    ],
    [
      [1, 47],
      [1, 70],
    ],
  ],
};

/** A curve through these points as path data, rounding every one but the corners ([x, y, true]). */
export function throughPoints(pts) {
  let d = '';
  for (let i = 0; i < pts.length; i++) {
    const [x, y, corner] = pts[i];
    const next = pts[i + 1];
    if (!i || corner || !next) d += `${i ? 'L' : ''}${fx(x)} ${fx(y)}`;
    else {
      const end = next[2] ? next : [(x + next[0]) / 2, (y + next[1]) / 2];
      d += `Q${fx(x)} ${fx(y)} ${fx(end[0])} ${fx(end[1])}`;
    }
  }
  return d;
}

const featherShapes = {}; // each feather's shapes, by kind and variant (worked out once)
/** The shapes of a feather, as SVG path data (see makeFeatherShape). */
function featherShape(kind, v) {
  return (featherShapes[kind + v] ??= makeFeatherShape(kind, v));
}
/**
 * Work out the shapes of variant v (0-2) of a kind of feather: its outline, the
 * side in the shade, its shaft, the fine barbs in its vane and those sticking
 * out of its edges, the bars across it, the dark heart of a small one, the pale
 * rim of its tip and the down at a loose one's foot.
 */
function makeFeatherShape(kind, v) {
  const { half, slim, foot, widest, tip } = FEATHERS[kind];
  const bend = BENDS[v] * (kind === 'loose' ? 4 : 1);
  const cx = (y) => bend * (y / 100) ** 2; // the shaft curves a little
  /** How wide a side (1 or -1) is, y down the feather. */
  const width = (y, side) => {
    const w =
      y <= tip
        ? Math.sin((Math.PI / 2) * Math.min(1, Math.max(0.004, (y - foot) / (widest - foot)))) ** 0.6
        : Math.sqrt(Math.max(0, 1 - ((y - tip) / (100 - tip)) ** 2));
    return half * w * (side > 0 ? 1 : slim);
  };
  const slope = kind === 'small' ? 0.55 : 0.95; // the barbs run out from the shaft and down to the edge
  /** A point of the edge, y down it. */
  const at = (y, side) => [cx(y) + side * width(y, side), y];
  /** The outline down one side, with its splits: thin gaps between two barbs. */
  const edge = (side) => {
    const pts = [];
    const cuts = SPLITS[kind][v].filter(([s]) => s === side).map(([, y]) => y);
    const ys = [];
    for (let y = foot; y < tip; y += 6) ys.push(y);
    for (let a = 0; a <= 90; a += 12.86) ys.push(tip + (100 - tip) * Math.sin((a * Math.PI) / 180));
    ys.forEach((y, i) => {
      const cut = cuts.find((c) => c <= y && c > (ys[i - 1] ?? 0));
      if (cut) {
        const w = width(cut, side);
        pts.push([...at(cut - 0.6, side), true]);
        pts.push([cx(cut) + side * w * 0.42, cut - w * 0.58 * slope, true]);
        pts.push([...at(cut + 1.8, side), true]);
        if (y < cut + 3) return;
      }
      pts.push(at(y, side));
    });
    return pts;
  };
  const R = edge(1);
  const shaftLine = [];
  for (let y = 0; y <= 96; y += 4) shaftLine.push([cx(y), y]);
  const down = shaftLine.filter(([, y]) => y >= foot);
  const outline = `M${throughPoints([...R, ...edge(-1).reverse()])}Z`;
  const shadowSide = `M${throughPoints([...R, ...down.reverse().map(([x, y]) => [x, y, true])])}Z`;
  /** A point on the way along the barb that starts y down the shaft: k = 0 at the shaft, 1 at the edge. */
  const barb = (y, side, k) => {
    // (where it meets the edge: found by halving the way there, again and again)
    let [near, end] = [y, 100];
    for (let i = 0; i < 12; i++) {
      const m = (near + end) / 2;
      if (m - y < width(m, side) * slope) near = m;
      else end = m;
    }
    return [
      cx(y) + (cx(end) + side * width(end, side) - cx(y)) * k,
      y + (end - y) * (k * 0.75 + k * k * 0.25),
    ];
  };
  /** A point as path data. */
  const P = ([x, y]) => `${fx(x)} ${fx(y)}`;
  let barbs = '';
  let fringe = '';
  for (let y = foot + 5; y < 90; y += kind === 'small' ? 4.4 : 3.2)
    for (const side of [1, -1])
      barbs += `M${P(barb(y, side, 0))}Q${P(barb(y, side, 0.5))} ${P(barb(y, side, 0.94))}`;
  let k = v * 7;
  for (let y = foot + 4; y < 86; y += 2.1)
    for (const side of [1, -1]) {
      const [x0, y0] = barb(y, side, 0.95);
      const len = 0.4 + ((k++ * 37) % 10) / 13; // uneven
      fringe += `M${P([x0, y0])}l${fx(side * 1.5 * len)} ${fx(1.7 * len)}`;
    }
  // the bars across a long feather: bands between two barbs, their edges a little uneven
  let bars = '';
  const at0 = kind === 'long' ? [14, 28, 42, 55, 67] : kind === 'loose' && v === 1 ? [40, 54, 67] : [];
  at0.forEach((y, i) => {
    const thick = 5.6 - i * 0.35;
    for (const side of [1, -1]) {
      const a = [0, 0.3, 0.62, 0.85, 1].map((q, n) => [
        ...barb(y + (n % 2 ? 0.8 : -0.4), side, q),
        n % 4 === 0,
      ]);
      const b = [1, 0.8, 0.5, 0.25, 0].map((q, n) => [
        ...barb(y + thick + (n % 2 ? 0.9 : -0.5), side, q),
        n % 4 === 0,
      ]);
      bars += `M${throughPoints([...a, ...b])}Z`;
    }
  });
  // a small feather's dark heart, tapering up its shaft
  const heart =
    kind === 'small'
      ? `M${P([cx(20), 20])}C${P([cx(40) + 9, 42])} ${P([cx(60) + 17, 60])} ${P([cx(78) + 9, 76])}Q${P([cx(86), 88])} ${P([cx(78) - 8.4, 76])}C${P([cx(60) - 16, 60])} ${P([cx(40) - 8.4, 42])} ${P([cx(20), 20])}Z`
      : '';
  // the light catching the very edge of the tip
  const rimmed = [];
  for (let a = 8; a <= 172; a += 11.7) {
    const c = Math.cos((a * Math.PI) / 180);
    const y = tip + (99 - tip) * Math.sin((a * Math.PI) / 180);
    rimmed.push([cx(y) + (half - 0.9) * c * (c > 0 ? 1 : slim), y]);
  }
  const rim = `M${throughPoints(rimmed)}`;
  // a loose feather's down: soft curling barbs at the foot of its vane
  let fluff = '';
  if (kind === 'loose')
    for (let i = 0; i < 22; i++) {
      const y = foot - 3 + i * 0.95;
      const side = i % 2 ? 1 : -1;
      const l = 7 + ((i * 29) % 7);
      fluff += `M${P([cx(y), y])}q${fx(side * l * 0.7)} ${fx(-1.5 + (i % 3))} ${fx(side * l)} ${fx(4 + ((i * 13) % 5))}`;
    }
  // the shaft, thinning out towards the tip
  const thick = kind === 'small' ? 1 : 1.5;
  const way = shaftLine.map(([x, y]) => [x, y, thick * (1 - y / 104)]);
  const shaft = `M${throughPoints([...way.map(([x, y, w]) => [x + w / 2, y]), ...way.reverse().map(([x, y, w]) => [x - w / 2, y])])}Z`;
  return { outline, shadowSide, barbs, fringe, bars, heart, rim, fluff, shaft };
}

// each kind's colours, one line for each variant, down the feather: [how far, colour, colour, share of the first]
const FEATHER_SHADES = {
  small: [
    [
      [0.3, 'bg', 'accent-2', 0.8],
      [0.72, 'accent-2', 'bg', 0.5],
      [1, 'accent', 'accent-2', 0.72],
    ],
    [
      [0.3, 'bg', 'accent-2', 0.85],
      [0.72, 'accent-2', 'bg', 0.42],
      [1, 'accent', 'accent-2', 0.5],
    ],
    [
      [0.3, 'bg', 'accent-2', 0.75],
      [0.74, 'accent-2', 'bg', 0.56],
      [1, 'accent', '#fff', 0.9],
    ],
  ],
  middle: [
    [
      [0.2, 'accent-2', 'bg', 0.45],
      [0.6, 'accent-2', 'bg', 0.78],
      [1, 'accent', '#fff', 0.92],
    ],
    [
      [0.2, 'accent-2', 'bg', 0.4],
      [0.62, 'accent', 'accent-2', 0.4],
      [1, 'accent', 'accent-2', 0.85],
    ],
    [
      [0.2, 'accent-2', 'bg', 0.5],
      [0.6, 'accent', 'accent-2', 0.25],
      [1, 'accent', '#fff', 0.82],
    ],
  ],
  long: [
    [
      [0, 'accent-2', 'bg', 0.5],
      [0.55, 'accent', 'accent-2', 0.45],
      [1, 'accent', '#fff', 0.72],
    ],
    [
      [0, 'accent-2', 'bg', 0.45],
      [0.55, 'accent', 'accent-2', 0.65],
      [1, 'accent', '#fff', 0.8],
    ],
    [
      [0, 'accent-2', 'bg', 0.55],
      [0.6, 'accent', 'accent-2', 0.3],
      [1, 'accent', '#fff', 0.85],
    ],
  ],
  loose: [
    [
      [0.1, 'accent-2', '#fff', 0.72],
      [0.5, 'accent', 'accent-2', 0.8],
      [1, 'accent', '#fff', 0.7],
    ],
    [
      [0.1, 'accent-2', '#fff', 0.8],
      [0.5, 'accent', 'accent-2', 0.55],
      [1, 'accent', '#fff', 0.88],
    ],
    [
      [0.1, 'accent-2', '#fff', 0.6],
      [0.5, 'accent', 'accent-2', 0.92],
      [1, 'accent', '#fff', 0.6],
    ],
  ],
};

/**
 * Two colours mixed (`share` of a, the rest b) at the opacity `alpha`, as a
 * colour a canvas takes: "rgba(…)". Each is a name in `colours`, the theme's
 * own: { accent, 'accent-2', bg }, each [red, green, blue] (a canvas can't use
 * CSS variables, and a worker can't read them); or '#fff', white.
 */
function blend(colours, a, b = a, share = 1, alpha = 1) {
  const [A, B] = [a, b].map((name) => (name === '#fff' ? [255, 255, 255] : colours[name]));
  return `rgba(${A.map((x, i) => Math.round(x * share + B[i] * (1 - share))).join(',')},${alpha})`;
}

/**
 * Draw a feather on canvas context c, from 0,0 down: the caller positions and turns it. kind, v:
 * which one (see featherShape); colours: the theme's (see blend).
 */
function drawFeather(c, kind, v, colours) {
  const f = featherShape(kind, v);
  const small = kind === 'small';
  const pale = blend(colours, 'accent', '#fff', 0.4);
  const dark = blend(colours, 'bg', 'accent-2', 0.8);
  const grad = c.createLinearGradient(0, 0, 0, 100);
  for (const [k, a, b, share] of FEATHER_SHADES[kind][v]) grad.addColorStop(k, blend(colours, a, b, share));
  /** Fill a shape, or draw its lines `w` wide, in a colour at an opacity. */
  const paint = (d, colour, o, w) => {
    if (!d) return;
    c.globalAlpha = o;
    c.fillStyle = c.strokeStyle = colour;
    c.lineWidth = w ?? 1;
    c[w ? 'stroke' : 'fill'](new Path2D(d));
  };
  c.lineCap = c.lineJoin = 'round';
  paint(f.fluff, pale, 0.75, 0.9);
  paint(f.fringe, grad, 0.6, 0.5);
  paint(f.outline, grad, 1);
  paint(f.heart, dark, 0.42);
  paint(f.bars, dark, 0.46);
  paint(f.shadowSide, dark, 0.2);
  paint(f.barbs, dark, 0.13, 0.55);
  paint(f.rim, pale, small ? 0.8 : 0.5, small ? 1.7 : 1.1);
  paint(f.shaft, pale, 0.9);
  c.globalAlpha = 1;
}

// a stamp's box, in feather units: [left, top, width, height] about the feather's base
const STAMP = [-37, -9, 74, 124];
/**
 * Feathers drawn once each with their shadows, as small canvases, in the
 * theme's `colours` (see blend): everything else stamps copies of these, which
 * is far quicker than drawing every barb of every feather. sizes: { kind:
 * pixels per unit }; dark: how dark the shadows are. Gives { kind: [the three
 * variants] }.
 */
function featherSprites(sizes, colours, dark = 0.8) {
  return Object.fromEntries(
    Object.entries(sizes).map(([kind, k]) => [
      kind,
      [0, 1, 2].map((v) => {
        const c = newCanvas(Math.ceil(STAMP[2] * k), Math.ceil(STAMP[3] * k));
        const ctx = c.getContext('2d');
        ctx.setTransform(k, 0, 0, k, -STAMP[0] * k, -STAMP[1] * k);
        // the shadow: below it; or all round a loose one, which is seen turned every way
        ctx.shadowColor = `rgba(32,12,0,${dark})`;
        ctx.shadowBlur = (kind === 'loose' ? 5 : 8) * k;
        ctx.shadowOffsetY = (kind === 'loose' ? 0 : 4) * k;
        ctx.fill(new Path2D(featherShape(kind, v).outline));
        ctx.shadowColor = 'transparent';
        drawFeather(ctx, kind, v, colours);
        return c;
      }),
    ])
  );
}
/** Stamp a feather from featherSprites on canvas context c: its base at (x, y), turned (deg), 100 * scale long. */
function stamp(c, picture, x, y, turn, scale) {
  c.save();
  c.translate(x, y);
  c.rotate((turn * Math.PI) / 180);
  c.scale(scale, scale);
  c.drawImage(picture, ...STAMP);
  c.restore();
}

/**
 * One of a wing's bands: rows of feathers on a canvas `w` by `h` CSS pixels,
 * and the light over them. A canvas is a plain picture once drawn, so moving
 * it costs the phone almost nothing. `rows` come bottom row first, each lying
 * over the one under it: { kind, list: [[x, y, turn (deg), scale, variant]] }.
 * The light is in the terms of the whole place, W x H px, in which the canvas
 * starts at left, top.
 */
function paintBand({ w, h, rows, left, top }, sprites, colours, { W, H, dpr }) {
  const canvas = newCanvas(Math.round(w * dpr), Math.round(h * dpr));
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  for (const { kind, list } of rows)
    for (const [x, y, turn, scale, v] of list) stamp(ctx, sprites[kind][v], x, y, turn, scale);
  // a warm glow from the top left, and darker edges
  ctx.globalCompositeOperation = 'source-atop';
  ctx.translate(-left, -top);
  // a CSS-style elliptical gradient with its middle at (fx0, fy0), in parts of the window, reaching
  // the farthest corner; stops: [how far out (0 to 1), colour] each
  const glow = (fx0, fy0, stops) => {
    const cx = W * fx0;
    const cy = H * fy0;
    const rx = Math.max(cx, W - cx) * Math.SQRT2;
    const ry = Math.max(cy, H - cy) * Math.SQRT2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(rx / ry, 1);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, ry);
    stops.forEach(([o, c]) => g.addColorStop(o, c));
    ctx.fillStyle = g;
    // the whole band, not just the place: it's wider, so that its swaying
    // never shows an edge, and that overhang must be shaded too
    ctx.fillRect(-1e4, -1e4, 2e4, 2e4);
    ctx.restore();
  };
  glow(0.5, 0.5, [
    [0.4, blend(colours, 'bg', 'bg', 1, 0)],
    [1, blend(colours, 'bg', 'bg', 1, 0.6)],
  ]);
  glow(0.3, 0.3, [
    [0, 'rgba(255,240,190,.12)'],
    [0.55, 'rgba(255,240,190,0)'],
  ]);
  return canvas;
}

// ---------------- the golden bird ----------------
// Seen from above as it flies up the screen, about 0,0: 270 across and 170
// tall. It's painted in two pictures, one wing (for both sides) and the rest,
// each a list of rows of feathers and plain shapes, in the order they're
// painted:
//   [kind, how many, from, to, up]   a row of feathers along a curve: `from` and
//            `to` say where the first and last are, [x, y, turn (deg), length],
//            and `up` how far the row bulges upward in between
//   [colours, shape, line]   a shape in these colours (as blend takes them, or
//            one CSS colour); line: only its outline, this wide
export const BIRD = {
  wing: {
    box: [-6, -58, 152, 114], // [left, top, width, height]
    parts: [
      ['long', 8, [80, -31, -84, 52], [50, -28, -27, 51], 5],
      ['long', 8, [50, -27, -24, 48], [9, -10, 0, 38], 4],
      ['middle', 9, [82, -32, -80, 29], [54, -31, -32, 28], 4],
      ['middle', 8, [52, -30, -26, 27], [9, -13, -2, 24], 4],
      ['small', 9, [86, -33, -76, 15], [54, -34, -34, 17], 3],
      ['small', 10, [54, -34, -30, 18], [7, -16, -4, 17], 4],
      ['small', 9, [86, -35, -72, 10], [55, -38, -34, 12], 2],
      ['small', 11, [55, -38, -28, 13], [7, -20, -2, 13], 4],
      // its front edge
      [
        ['accent-2', 'bg', 0.7],
        'M5 -21C20 -30 34 -38 52 -42.4C66 -45 80 -41 90 -34.4C78 -38 66 -40 53 -38C37 -34 20 -26 6 -17Z',
      ],
      [['accent'], 'M6 -21C20 -30 34 -38 52 -42C66 -44.6 79 -41 88 -35', 1.3],
    ],
  },
  body: {
    box: [-52, -72, 104, 184],
    parts: [
      ['long', 9, [-5, 20, 34, 58], [5, 20, -34, 58], -6],
      ['middle', 7, [-7, 15, 24, 30], [7, 15, -24, 30], -4],
      [
        ['accent-2', 'bg', 0.55],
        'M0 -44C8 -38 13.6 -24 13 -8C12 8 7 20 0 24C-7 20 -12 8 -13 -8C-13.6 -24 -8 -38 0 -44Z',
      ],
      ['small', 5, [-8, 4, 15, 18], [8, 4, -15, 18], -2],
      ['small', 6, [-10.5, -3, 15, 18], [10.5, -3, -15, 18], -2],
      ['small', 7, [-12, -11, 15, 18], [12, -11, -15, 18], -2],
      ['small', 7, [-11.5, -19, 15, 18], [11.5, -19, -15, 18], -2],
      ['small', 6, [-9.5, -26, 15, 18], [9.5, -26, -15, 18], -2],
      // the golden neck
      ['middle', 6, [-7, -32, 18, 15], [7, -32, -18, 15], -1.6],
      ['middle', 5, [-6.4, -37, 18, 14], [6.4, -37, -18, 14], -1.6],
      ['middle', 5, [-5.6, -42, 18, 12], [5.6, -42, -18, 12], -1.6],
      // its beak, its head and its eyes
      ['#ffe9ae', 'M-2.7 -53C-2.6 -58.6 -1.4 -62.6 0 -64.6C1.4 -62.6 2.6 -58.6 2.7 -53Z'],
      [
        '#9c6a35',
        'M-1.3 -60C-1 -62.4 -.5 -63.8 0 -64.6C1.4 -62.6 2.6 -58.6 2.7 -53H0C.4 -56 .3 -58.6 -1.3 -60Z',
      ],
      [
        ['accent'],
        'M0 -56.4C4.6 -56.4 7.8 -52 7.6 -46.4C7.4 -41 4 -36.6 0 -35C-4 -36.6 -7.4 -41 -7.6 -46.4C-7.8 -52 -4.6 -56.4 0 -56.4Z',
      ],
      [['accent-2', 'accent', 0.4], 'M0 -56.4C4.6 -56.4 7.8 -52 7.6 -46.4C7.4 -41 4 -36.6 0 -35Z'],
      [
        ['#fff', 'accent', 0.7],
        'M-2 -55C-4.6 -50 -4.4 -44 -2.6 -39M2 -55C4.6 -50 4.4 -44 2.6 -39M0 -54V-38',
        0.8,
      ],
      ['#4a2408', 'M-6.4 -51.4Q-7.8 -47 -6.6 -42.4M6.4 -51.4Q7.8 -47 6.6 -42.4', 1.7],
      ['#1c0e02', 'M-6.5 -48.6h.01M6.5 -48.6h.01', 3.4],
      ['#ffffff', 'M-6.9 -49.4h.01M6.1 -49.4h.01', 1.1],
    ],
  },
};
/** Paint a part of the bird ('wing' or 'body') on a canvas, `k` pixels to a unit, with a soft shadow under it. */
function paintBird(name, k, colours) {
  const { box, parts } = BIRD[name];
  const layer = newCanvas(Math.ceil(box[2] * k), Math.ceil(box[3] * k));
  const c = layer.getContext('2d');
  c.setTransform(k, 0, 0, k, -box[0] * k, -box[1] * k);
  c.lineCap = 'round';
  const sprites = featherSprites({ long: k * 0.58, middle: k * 0.32, small: k * 0.2 }, colours, 0.5);
  for (const [a, b, ...rest] of parts) {
    if (typeof b === 'string') {
      c.fillStyle = c.strokeStyle = typeof a === 'string' ? a : blend(colours, ...a);
      [c.lineWidth] = rest;
      c[rest.length ? 'stroke' : 'fill'](new Path2D(b));
      continue;
    }
    const [from, to, up] = rest;
    for (let i = 0; i < b; i++) {
      const t = i / (b - 1);
      const [x, y, turn, len] = from.map((n, q) => n + (to[q] - n) * t);
      stamp(c, sprites[a][i % 3], x, y - up * Math.sin(t * Math.PI), turn, len / 100);
    }
  }
  const canvas = newCanvas(layer.width, layer.height);
  const ctx = canvas.getContext('2d');
  Object.assign(ctx, { shadowColor: 'rgba(26,10,0,.75)', shadowBlur: 9 * k, shadowOffsetY: 6 * k });
  ctx.drawImage(layer, 0, 0);
  return canvas;
}

/**
 * Plumage's pictures, one at a time. job: { bands: [{ w, h, left, top, rows }]
 * (see paintBand), W and H: the window (px), dpr: how sharp to paint; loose and
 * bird: how many pixels to a unit of a loose feather and of the bird; and
 * colours (see blend) }. First the bands, then the three loose feathers, then
 * the bird's wing and its body.
 */
function* plumagePictures({ bands, colours, loose, bird, ...place }) {
  for (const band of bands) yield paintBand(band, bandSprites(band, colours, place.dpr), colours, place);
  yield* featherSprites({ loose }, colours, 0.7).loose;
  yield paintBird('wing', bird, colours);
  yield paintBird('body', bird, colours);
}
/** The feathers a band is painted with (it has one kind), sharp enough for its biggest. */
function bandSprites({ rows }, colours, dpr) {
  const biggest = Math.max(...rows.flatMap(({ list }) => list.map((f) => f[3])));
  return featherSprites({ [rows[0].kind]: biggest * dpr }, colours);
}

// ======================================================================
// Castle and Treasure
// ======================================================================
/** A picture from js/lowpoly.js as a canvas. */
function onCanvas({ w, h, dots }) {
  const c = newCanvas(w, h);
  c.getContext('2d').putImageData(new ImageData(dots, w, h), 0, 0);
  return c;
}

/**
 * Castle's or Treasure's scene (js/retro-scenes.js), w by h dots: first what's
 * still, see-through where the sky is; then the sheet of every frame of what
 * moves; then, for the castle, its clouds.
 */
function* retroPictures({ scene: kind, w, h }) {
  const { scene, cam, parts, sheet } = layout(kind, w, h);
  const still = new Shapes();
  scene.draw(still, cam);
  const base = paint(still, cam, scene.light, blank(w, h));
  yield onCanvas(base);
  const frames = newCanvas(sheet.w, sheet.h);
  const ctx = frames.getContext('2d');
  for (const p of parts)
    for (let k = 0; k < p.n; k++) {
      const s = new Shapes();
      p.part.draw(s, k);
      const { dots } = paint(s, cam, scene.light, blank(p.w, p.h), p.part.free ? null : base, p.x, p.y);
      ctx.putImageData(new ImageData(dots, p.w, p.h), ...frameAt(p, k));
    }
  yield frames;
  if (kind === 'castle') yield onCanvas(clouds(h));
}

/** Each kind of painting: a generator that takes its job and gives its pictures in order (canvases, or { w, h, dots }). */
export const PICTURES = {
  plumage: plumagePictures,
  retro: retroPictures,
  // (plain dots: see js/pixel-paint.js)
  nightWalk: ({ w, h }) => nightPictures(w, h)[Symbol.iterator](),
  station: ({ w, h }) => stationPictures(w, h)[Symbol.iterator](), // (Seaside Station)
  afterRain: ({ w, h }) => rainPictures(w, h)[Symbol.iterator](), // (After the Rain)
  alley: ({ w, h }) => alleyPictures(w, h)[Symbol.iterator](), // (Alleycat)
  skyHarbor: ({ w, h }) => harborPictures(w, h)[Symbol.iterator](), // (Sky Harbor)
  afterHours: ({ w, h }) => poolPictures(w, h)[Symbol.iterator](), // (After Hours)
  silkYard: ({ w, h }) => silkPictures(w, h)[Symbol.iterator](), // (Silk Yard)
  skyWhales: ({ w, h, wheel }) => whalePictures(w, h, wheel), // (Sky Whales)
  teaHills: ({ w, h, wheel }) => teaPictures(w, h, wheel), // (Tea Hills)
  frosted: ({ w, h, wheel }) => frostPictures(w, h, wheel), // (Frosted Window)
  // (painted with a brush: see js/ink.js)
  *bamboo(job) {
    for (const picture of grovePictures(job)) yield onCanvas(picture);
  },
  *nautilus(job) {
    // (the map of its colours is numbers, not a picture: see js/nautilus.js)
    for (const picture of shellPictures(job)) yield picture.pos ? picture : onCanvas(picture);
  },
};
