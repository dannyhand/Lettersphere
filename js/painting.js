// The painting of Plumage's feathers (on canvases) and of Castle's and
// Treasure's little 3D scenes: too much of it for a browser to do between two
// frames. js/painter.js has it done
// in a worker (js/paint-worker.js), off the game's own thread; where a browser
// can't, on the page.
//
// So nothing in this file may use the page (document, window, CSS variables):
// whatever a painting needs to know comes in its `job`.

import { fx } from './bg-kit.js';
import { Shapes, blank, paint } from './lowpoly.js';
import { layout, frameAt, clouds } from './retro-scenes.js';

/** A blank canvas: an ordinary one on the page, one without a page in a worker. */
function newCanvas(w, h) {
  if (typeof document === 'undefined') return new OffscreenCanvas(w, h);
  return Object.assign(document.createElement('canvas'), { width: w, height: h });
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
  plumage: plumagePictures,
  retro: retroPictures,
};
