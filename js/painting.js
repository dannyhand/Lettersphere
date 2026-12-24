// The painting of Watercolor's washes and sprays and Plumage's feathers (real
// brushwork on canvases) and of Castle's and Treasure's little 3D scenes: too
// much of it for a browser to do between two frames. js/painter.js has it done
// in a worker (js/paint-worker.js), off the game's own thread; where a browser
// can't, on the page.
//
// So nothing in this file may use the page (document, window, CSS variables):
// whatever a painting needs to know comes in its `job`. The random numbers
// are seeded, so a picture is the same every time, wherever it's painted.

import { fx, seeded, between, pick } from './bg-kit.js';
import { Shapes, blank, paint } from './lowpoly.js';
import { layout, frameAt, clouds } from './retro-scenes.js';

/** A blank canvas: an ordinary one on the page, one without a page in a worker. */
function newCanvas(w, h) {
  if (typeof document === 'undefined') return new OffscreenCanvas(w, h);
  return Object.assign(document.createElement('canvas'), { width: w, height: h });
}

// ======================================================================
// Watercolor
// ======================================================================
/** Watercolor's paints, as [red, green, blue]. */
export const PAINT = {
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
export const rgba = ([r, g, b], a, dark = 0) =>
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

/** A canvas of `w` x `h` CSS pixels, on a screen of `dpr` pixels to each, at a sharpness that suits soft paint. */
export function paperCanvas(w, h, dpr) {
  const k = Math.min(dpr, 1.25);
  const c = newCanvas(Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)));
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

/**
 * Watercolor's pictures, one at a time. job: { sizes: [{ w, h }] of each
 * picture in CSS pixels, the washes first, then the two sprays; washes:
 * [{ color, bleed }] names in PAINT, for each wash its colour and the one
 * that runs into it; splashes: the colours of the win's splashes still to be
 * painted (the last pictures); dpr: screen pixels to a CSS pixel }.
 */
function* watercolorPictures({ sizes, washes, splashes, dpr }) {
  const r = seeded(4545);
  for (const [i, { w, h }] of sizes.entries()) {
    const { c, ctx } = paperCanvas(w, h, dpr);
    if (i < washes.length) {
      const size = w * 0.36;
      wash(
        ctx,
        r,
        blobPts(r, w / 2, h / 2, size, size * between(r, 0.7, 0.95), r() * 3, 9, 0.25),
        PAINT[washes[i].color],
        {
          layers: 30,
          alpha: 0.019,
          spread: 0.22,
          grain: 0.35,
          pools: 2,
          bloom: 1,
          bleed: PAINT[washes[i].bleed],
        }
      );
    } else {
      paintSpray(r, ctx, w);
    }
    yield c;
  }
  const wr = seeded(4546);
  for (const name of splashes) {
    const { c, ctx } = paperCanvas(220, 220, dpr);
    wash(ctx, wr, blobPts(wr, 110, 110, 76, 68, wr() * 3, 11, 0.32), PAINT[name], {
      layers: 24,
      alpha: 0.04,
      spread: 0.28,
      grain: 0.4,
      pools: 2,
    });
    yield c;
  }
}

// ======================================================================
// Plumage
// ======================================================================
// Three variants of feather are drawn once each, and stamped all over the
// rows. A feather hangs from its base at 0,0 and is 100 units long, with a
// rounded tip, a lit side and a shadow side, fine barbs inside, a soft fringe
// of barbs along its edges and a split or two in the vane.
/** The shapes of feather variant v (0-2), as SVG path data (worked out once). */
const featherShapes = [];
/** Feather variant v's shapes (made the first time, then reused). */
function featherShape(v) {
  return (featherShapes[v] ??= makeFeatherShape(v));
}
/** Work out feather variant v: its outline, shaded side, shaft, barbs and fringe as path data (0..100 long). */
function makeFeatherShape(v) {
  const notchAt = [13, 16, 19][v]; // which sample the split is at
  const bend = [1.8, -1.4, 2.6][v];
  const cx = (y) => bend * (y / 100) ** 2; // the shaft curves a little
  // widening from the base, then a rounded end
  const half = (y, side) => {
    const w =
      y <= 70
        ? 15 * Math.sin((Math.PI / 2) * (y / 70)) ** 0.6
        : 15 * Math.sqrt(Math.max(0, 1 - ((y - 70) / 32) ** 2));
    return side > 0 ? w : w * 0.88;
  };
  const ys = [];
  for (let y = 0; y <= 100; y += 4) ys.push(y);
  ys.push(102);
  // the outline down one side (1 or -1), with the split in the vane
  const edge = (side) =>
    ys.map((y, i) => {
      let w = half(y, side);
      if (side > 0 && (i === notchAt || i === notchAt + 1)) w *= 0.72; // the split
      if (side < 0 && i === notchAt - 6) w *= 0.8;
      return [cx(y) + side * w, y];
    });
  const line = (pts) => pts.map(([x, y]) => `${fx(x)} ${fx(y)}`).join('L'); // points -> path data
  const R = edge(1);
  const outline = `M${line([...R, ...edge(-1).reverse()])}Z`;
  const shadowSide = `M${line([...R, ...ys.map((y) => [cx(y), y]).reverse()])}Z`;
  let barbs = '';
  let fringe = '';
  for (let y = 6; y < 92; y += 3.5) {
    for (const side of [1, -1]) {
      barbs += `M${fx(cx(y))} ${fx(y)}L${fx(cx(y) + side * half(y, side) * 0.85)} ${fx(y + 9)}`;
    }
  }
  let k = v * 7;
  for (let y = 3; y < 99; y += 1.5) {
    for (const side of [1, -1]) {
      const w = half(y, side);
      const len = (y < 18 ? 2.2 : 1) * (0.5 + ((k++ * 37) % 10) / 12); // uneven, fluffier near the base
      fringe += `M${fx(cx(y) + side * (w - 1.5))} ${fx(y - 0.5)}l${fx(side * 1.6 * len)} ${fx(2.2 * len)}`;
    }
  }
  const shaft = `M0 0L${line(ys.filter((y) => y <= 92).map((y) => [cx(y), y]))}`;
  return { outline, shadowSide, barbs, fringe, shaft };
}

// the three feathers' colours: base, middle, tip (as [colour, colour, share of the first])
const FEATHER_SHADES = [
  [
    ['accent-2', 'bg', 0.75],
    ['accent', 'accent', 1],
    ['accent', '#fff', 0.75],
  ],
  [
    ['accent-2', 'bg', 0.7],
    ['accent', 'accent-2', 0.85],
    ['accent', '#fff', 0.9],
  ],
  [
    ['accent-2', 'bg', 0.85],
    ['accent', 'accent-2', 0.65],
    ['accent', 'accent', 1],
  ],
];

/**
 * The theme's feather colours and shapes, ready to draw on a canvas context
 * like `ctx`. colours: the theme's own, { accent, 'accent-2', bg }, each
 * [red, green, blue] (a canvas can't use CSS variables, and a worker can't
 * read them).
 */
function featherKit(ctx, colours) {
  // a colour by its name in `colours`, or white ('#fff')
  const rgb = (name) => (name === '#fff' ? [255, 255, 255] : colours[name]);
  // two colours mixed (`k` of a, the rest b) at the opacity `alpha`, as a
  // colour a canvas takes: "rgba(…)"
  const mix = ([a, b, k], alpha = 1) => {
    const A = rgb(a);
    const B = rgb(b);
    return `rgba(${A.map((x, i) => Math.round(x * k + B[i] * (1 - k))).join(',')},${alpha})`;
  };
  const shapes = [0, 1, 2].map((v) => {
    const f = featherShape(v);
    const grad = ctx.createLinearGradient(0, 0, 0, 102);
    FEATHER_SHADES[v].forEach((s, i) => grad.addColorStop(i / 2, mix(s)));
    return { grad, ...Object.fromEntries(Object.entries(f).map(([k, d]) => [k, new Path2D(d)])) };
  });
  const shaftColor = mix(['accent', '#fff', 0.5], 0.6);
  // draw feather shapes f onto canvas context c (the caller positions and turns it)
  const draw = (c, f) => {
    c.fillStyle = f.grad;
    c.fill(f.outline);
    c.strokeStyle = f.grad;
    c.lineCap = 'round';
    c.globalAlpha = 0.45;
    c.lineWidth = 0.5;
    c.stroke(f.fringe);
    c.globalAlpha = 0.2;
    c.fillStyle = '#3a1800';
    c.fill(f.shadowSide);
    c.globalAlpha = 0.07;
    c.strokeStyle = '#3a1800';
    c.stroke(f.barbs);
    c.globalAlpha = 1;
    c.strokeStyle = shaftColor;
    c.lineWidth = 1.1;
    c.stroke(f.shaft);
  };
  return { shapes, draw };
}

/**
 * The three feathers drawn once each, as small canvases at `k` pixels per unit,
 * in the theme's `colours` (see featherKit); everything else stamps copies of
 * these, which is far quicker than drawing every barb of every feather.
 */
export function featherSprites(k, colours) {
  let kit;
  return [0, 1, 2].map((v) => {
    const c = newCanvas(Math.ceil(44 * k), Math.ceil(108 * k));
    const ctx = c.getContext('2d');
    kit ??= featherKit(ctx, colours); // (its gradients and shapes work on any canvas)
    ctx.setTransform(k, 0, 0, k, 22 * k, 4 * k);
    kit.draw(ctx, kit.shapes[v]);
    return c;
  });
}
/** Draw sprite f (from featherSprites) with its base at the current origin, 100 units long. */
const stamp = (ctx, f) => ctx.drawImage(f, -22, -4, 44, 108);

/**
 * One of Plumage's bands: rows of feathers on a canvas `w` by `h` CSS pixels. A
 * canvas is a plain picture once drawn, so moving it costs the phone almost
 * nothing; SVG feathers with a blur and a shadow made it redo the filters as
 * the rows rippled. `rows` are drawn bottom row first, each casting a soft
 * shadow on the ones under it. Each feather is [x, y, turn (deg), scale,
 * variant].
 */
function paintFeathers(w, h, rows, sprites, { shadowY, shadowBlur, W, H, left, top, bg, dpr: screen }) {
  const dpr = Math.min(screen, 1.5); // a touch below the screen's sharpness: softer edges, and much less to draw
  const canvas = newCanvas(Math.round(w * dpr), Math.round(h * dpr));
  const ctx = canvas.getContext('2d');
  const layer = newCanvas(canvas.width, canvas.height);
  const lc = layer.getContext('2d');
  for (const row of rows) {
    // the strip this row covers (its feathers hang about 1.15 lengths, plus its shadow)
    const ys = row.map((f) => f[1]);
    const len = Math.max(...row.map((f) => f[3])) * 100;
    const y0 = Math.max(0, Math.floor((Math.min(...ys) - len * 0.12) * dpr));
    const y1 = Math.min(layer.height, Math.ceil((Math.max(...ys) + len * 1.15) * dpr));
    lc.setTransform(1, 0, 0, 1, 0, 0);
    lc.clearRect(0, y0, layer.width, y1 - y0);
    for (const [x, y, turn, scale, v] of row) {
      lc.setTransform(dpr, 0, 0, dpr, 0, 0);
      lc.translate(x, y);
      lc.rotate((turn * Math.PI) / 180);
      lc.scale(scale, scale);
      stamp(lc, sprites[v]);
    }
    // onto the canvas with its shadow
    ctx.save();
    ctx.shadowColor = 'rgba(42,16,0,.6)';
    ctx.shadowOffsetY = shadowY * dpr;
    ctx.shadowBlur = shadowBlur * dpr * 2;
    ctx.drawImage(layer, 0, y0, layer.width, y1 - y0, 0, y0, layer.width, y1 - y0); // only its strip
    ctx.restore();
  }
  // the light over it all, in screen terms (this canvas starts at left, top):
  // a warm glow from the top left, a warm tint, and darker edges
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  ctx.setTransform(dpr, 0, 0, dpr, -left * dpr, -top * dpr);
  // CSS-style elliptical gradients reaching the farthest corner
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
    // the whole band, not just the screen: it's wider than the screen so its
    // swaying never shows an edge, and that overhang must be shaded too
    ctx.fillRect(-1e4, -1e4, 2e4, 2e4);
    ctx.restore();
  };
  ctx.fillStyle = 'rgba(74,36,0,.14)';
  ctx.fillRect(-1e4, -1e4, 2e4, 2e4);
  glow(0.5, 0.45, [
    [0.35, `rgba(${bg},0)`],
    [1, `rgba(${bg},.55)`],
  ]);
  glow(0.22, 0.12, [
    [0, 'rgba(255,240,190,.14)'],
    [0.55, 'rgba(255,240,190,0)'],
  ]);
  ctx.restore();
  return canvas;
}

/**
 * Plumage's bands of feathers, one at a time. job: { bands: [{ w, h, top,
 * rows }] (see paintFeathers), scale: how many pixels to a feather's unit;
 * colours (see featherKit); and what's the same for every band: shadowY,
 * shadowBlur, W and H (the window), left, dpr }.
 */
function* plumagePictures({ bands, scale, colours, ...same }) {
  const sprites = featherSprites(scale, colours); // drawn once, sharp enough for the biggest
  for (const { w, h, top, rows } of bands)
    yield paintFeathers(w, h, rows, sprites, { ...same, top, bg: colours.bg.join(',') });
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
      const { dots } = paint(s, cam, scene.light, blank(p.w, p.h), base, p.x, p.y);
      ctx.putImageData(new ImageData(dots, p.w, p.h), ...frameAt(p, k));
    }
  yield frames;
  if (kind === 'castle') yield onCanvas(clouds(h));
}

/** Each kind of painting: a generator that takes its job and gives its pictures (canvases) in order. */
export const PICTURES = {
  watercolor: watercolorPictures,
  plumage: plumagePictures,
  retro: retroPictures,
};
