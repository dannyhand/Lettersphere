// Shared pieces for the animated backgrounds (js/backgrounds.js and the
// js/backgrounds-*.js files beside it): seeded randomness, element builders
// and the win-effect helpers.

/**
 * Random numbers (0 to 1) from a seed: the same seed gives the same numbers
 * on every device, which is what keeps each theme's layout fixed (mulberry32).
 */
export function seeded(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** A number cut to 2 decimals, to keep the generated HTML and SVG short. */
export const fx = (n) => +n.toFixed(2);

/** A theme colour at some strength, for CSS backgrounds: tint('accent', 12) */
export const tint = (name, pct) => `color-mix(in srgb, var(--${name}) ${pct}%, transparent)`;

/** An absolutely positioned element with CSS variables for its animation. */
export function el(cls, vars, inner = '') {
  const style = Object.entries(vars)
    .map(([k, v]) => `${k}:${v}`)
    .join(';');
  return `<div class="${cls}" style="${style}">${inner}</div>`;
}

/** Timing variables: duration (s) and a negative delay so elements start out of step. */
export function timing(rand, min, max) {
  const d = min + rand() * (max - min);
  return { '--d': `${fx(d)}s`, '--delay': `${fx(-rand() * d)}s` };
}

/**
 * A wave of tiles lighting up. Each tile is [cls, left px, top px, f] where f
 * (0..1) is how far along the wave it is; the wave crosses in `secs`.
 * Tiles that light at about the same moment share one animated layer (30
 * steps across the wave), so a big screen animates ~30 layers, not ~1,000 tiles.
 */
export function litWave(tiles, { secs = 2, o = 0.5, dur = 1.3 } = {}) {
  const STEPS = 30;
  const groups = new Map();
  for (const [cls, x, y, f] of tiles) {
    const step = Math.round(Math.min(Math.max(f, 0), 1) * STEPS);
    if (!groups.has(step)) groups.set(step, '');
    groups.set(step, groups.get(step) + `<div class="${cls}" style="left:${fx(x)}px;top:${fx(y)}px"></div>`);
  }
  let h = '';
  for (const [step, inner] of groups) {
    h += el('bg-lit', { '--t': `${fx(0.25 + (step / STEPS) * secs)}s`, '--o': o, '--dur': `${dur}s` }, inner);
  }
  return h;
}

/**
 * Rings of light spreading out, as circles in one SVG whose radius grows (one
 * layer for all of them). Big scaled-up elements looked the same but made the
 * phone hold a screen-sized image per ring, which stuttered.
 * Each ring: [x, y (CSS lengths), start (s), colour, line width].
 */
export function rings(list) {
  const circles = list
    .map(
      ([x, y, t, color, width]) =>
        `<circle cx="${x}" cy="${y}" style="stroke:${color};stroke-width:${width};--t:${fx(t)}s"/>`
    )
    .join('');
  return `<svg class="bg-full bg-rings">${circles}</svg>`;
}

// random helpers (r: a seeded generator): a number between a and b; degrees
// for CSS; one of a list
export const between = (r, a, b) => a + r() * (b - a);
/** A number as a CSS angle: 12.3456 -> "12.35deg" (fx keeps it short). */
export const deg = (d) => `${fx(d)}deg`;
/** One item of `list`, chosen by the seeded generator `r` (so the same seed picks the same one). */
export const pick = (r, list) => list[Math.floor(r() * list.length)];

/** A full-screen SVG drawn in screen pixels. */
export const screen = (inner, cls = 'bg-full') =>
  `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;

/** Some spots around the edges of the screen, away from the crossword in the middle. */
export function edgeSpots(r, W, H, n, size) {
  const spots = [];
  for (let tries = 0; spots.length < n && tries < n * 60; tries++) {
    const x = between(r, size * 0.6, W - size * 0.6);
    const y = between(r, size * 0.6, H - size * 0.6);
    const edge = x < W * 0.2 || x > W * 0.8 || y < H * 0.13 || y > H * 0.86;
    if (!edge) continue;
    if (spots.some((s) => Math.hypot(s.x - x, s.y - y) < size * 1.25)) continue;
    spots.push({ x, y });
  }
  return spots;
}

/** SVG drawn in its own units, put at (x, y) and scaled by s (sx, sy to stretch or flip). */
export const put = (inner, x, y, sx, sy = sx) =>
  `<g transform="translate(${fx(x)} ${fx(y)}) scale(${+sx.toFixed(4)} ${+sy.toFixed(4)})">${inner}</g>`;

/** A small picture as its own element: its top left at (x, y), w wide and h tall, the SVG in a `box` viewBox. */
export const sprite = (cls, x, y, w, h, box, inner, vars = {}) =>
  el(
    cls,
    { left: `${fx(x)}px`, top: `${fx(y)}px`, width: `${fx(w)}px`, height: `${fx(h)}px`, ...vars },
    `<svg viewBox="${box}" style="width:100%;height:100%">${inner}</svg>`
  );

// A win's clusters are laid out at this part of their full size and grown the
// rest of the way by their animation (--s), which quarters the memory each
// takes. They are small soft things, so it doesn't show.
const CLUSTER = 0.5;

/**
 * Many small things as ONE moving piece: `bits` are [x, y, size, paint],
 * measured from (cx, cy), where they are at full size; paint is a CSS image
 * that fills a bit's square (a gradient, say). The piece grows and turns
 * about (cx, cy). The bits are on a sheet inside the piece that moves, not on
 * the piece itself: the browser looks again at a moving piece's style every
 * frame, and a long list of bits is slow to look at.
 */
export function cluster(cls, cx, cy, bits, vars = {}) {
  const k = CLUSTER;
  const x0 = Math.min(0, ...bits.map(([x, , s]) => x - s / 2));
  const y0 = Math.min(0, ...bits.map(([, y, s]) => y - s / 2));
  const x1 = Math.max(0, ...bits.map(([x, , s]) => x + s / 2));
  const y1 = Math.max(0, ...bits.map(([, y, s]) => y + s / 2));
  const sheet = bits
    .map(
      ([x, y, s, paint]) =>
        `${paint} ${fx((x - s / 2 - x0) * k)}px ${fx((y - s / 2 - y0) * k)}px / ${fx(s * k)}px ${fx(s * k)}px no-repeat`
    )
    .join(',');
  return el(
    `bg-cluster ${cls}`,
    {
      left: `${fx(cx + x0 * k)}px`,
      top: `${fx(cy + y0 * k)}px`,
      width: `${fx((x1 - x0) * k)}px`,
      height: `${fx((y1 - y0) * k)}px`,
      'transform-origin': `${fx(-x0 * k)}px ${fx(-y0 * k)}px`,
      '--s': fx(1 / k),
      ...vars,
    },
    `<i style="background:${sheet}"></i>`
  );
}

/** A soft round dot of colour, for `cluster`: bright in the middle, gone at the edge. */
export const dot = (core, rgb, a = 0.8) =>
  `radial-gradient(closest-side, ${core}, rgba(${rgb}, ${a}) 62%, transparent)`;

/** Two colours ('#rrggbb') mixed: t = 0 is all a, 1 all b. */
export function mix(a, b, t) {
  const A = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const B = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `#${A.map((v, i) =>
    Math.round(v + (B[i] - v) * t)
      .toString(16)
      .padStart(2, '0')
  ).join('')}`;
}

/** A lumpy line through points [[x, y]...]: smooth, passing between them. */
export function lumps(pts) {
  let d = `M${fx(pts[0][0])} ${fx(pts[0][1])}`;
  for (let i = 1; i < pts.length - 1; i++) {
    d += `Q${fx(pts[i][0])} ${fx(pts[i][1])} ${fx((pts[i][0] + pts[i + 1][0]) / 2)} ${fx((pts[i][1] + pts[i + 1][1]) / 2)}`;
  }
  const last = pts[pts.length - 1];
  return `${d}L${fx(last[0])} ${fx(last[1])}`;
}

let turn = 0;
/**
 * Run `jobs` (functions) one after another with a frame between them, so
 * painting a background's pictures never holds the game up for long: the
 * pictures appear one by one instead of the screen freezing until all are
 * done. Starting another run stops this one (only one background shows at a
 * time), and so does `alive()` returning false (its canvases have gone).
 */
export function inTurn(jobs, alive = () => true) {
  const mine = ++turn;
  let i = 0;
  // run the next job, unless a newer run has started, the jobs are done or
  // their canvases have gone; then book the one after it
  const next = () => {
    if (mine !== turn || i >= jobs.length || !alive()) return;
    jobs[i++]();
    if (i < jobs.length) later();
  };
  // (after the next frame is on screen: the first job waits too, so the
  // background's own HTML shows before any painting starts)
  const later = () => requestAnimationFrame(() => setTimeout(next, 0));
  later();
}

/** An <img> of a picture already made (a blob or data URL), to put in place of the canvas it was painted on. */
export function pictureOf(url) {
  const img = new Image();
  img.alt = '';
  img.src = url;
  return img;
}
