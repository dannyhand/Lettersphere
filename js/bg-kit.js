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
/** A list's things in another order, chosen by `r` (the list itself stays as it was). Sorting by random numbers would come out differently in each browser. */
export function shuffled(r, list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** A number cut to 2 decimals, to keep the generated HTML and SVG short. (Not toFixed: a scene has thousands of these, and it's several times slower.) */
export const fx = (n) => Math.round(n * 100) / 100;

/**
 * An ellipse as path data (its middle, its radii, and how far it's turned, in
 * degrees). Many of one colour can then be a single <path>, which a phone
 * shows much sooner than hundreds of little elements.
 */
export function oval(cx, cy, rx, ry, turn = 0) {
  const x = rx * Math.cos((turn * Math.PI) / 180);
  const y = rx * Math.sin((turn * Math.PI) / 180);
  const arc = `A${fx(rx)} ${fx(ry)} ${fx(turn)} 1 1 `;
  return `M${fx(cx - x)} ${fx(cy - y)}${arc}${fx(cx + x)} ${fx(cy + y)}${arc}${fx(cx - x)} ${fx(cy - y)}Z`;
}

/** A theme colour at some strength, for CSS backgrounds: tint('accent', 12) */
export const tint = (name, pct) => `color-mix(in srgb, var(--${name}) ${pct}%, transparent)`;

/**
 * A <div> of a scene, as HTML (css/backgrounds.css places it absolutely). `cls`: its classes;
 * `vars`: what goes in its style attribute, CSS properties (left, width...) and the variables its
 * animation reads (--d, --delay...); `inner`: what's in it.
 */
export function el(cls, vars, inner = '') {
  const style = Object.entries(vars)
    .map(([k, v]) => `${k}:${v}`)
    .join(';');
  return `<div class="${cls}" style="${style}">${inner}</div>`;
}

/**
 * Timing variables: a duration of `min` to `max` seconds, and a negative delay so elements start
 * out of step.
 */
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

// A number between a and b, from the seeded generator `r`.
export const between = (r, a, b) => a + r() * (b - a);
/** A number as a CSS angle: 12.3456 -> "12.35deg" (fx keeps it short). */
export const deg = (d) => `${fx(d)}deg`;
/** One item of `list`, chosen by the seeded generator `r` (so the same seed picks the same one). */
export const pick = (r, list) => list[Math.floor(r() * list.length)];

/** A full-screen SVG drawn in screen pixels. cls: its class. */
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

/**
 * A soft round dot of colour, for `cluster`: `core` (any CSS colour) in the middle, `rgb` ('r, g,
 * b') at the opacity `a` round that, gone at the edge.
 */
export const dot = (core, rgb, a = 0.8) =>
  `radial-gradient(closest-side, ${core}, rgba(${rgb}, ${a}) 62%, transparent)`;

/** Two colours ('#rrggbb') mixed: t = 0 is all a, 1 all b. */
export function mix(a, b, t) {
  const A = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const B = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `#${A.map((v, i) =>
    // (red, green or blue: part of the way from a's to b's, as two hex digits)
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

/**
 * The letters of the game's name, each a line about the middle of its place, 16 wide and 22 tall: for
 * a scene that has LETTERSPHERE on something (an arch, a lamp).
 */
export const LETTERS = {
  L: 'M-5-10V10H6',
  E: 'M6-10H-5V10H6M-5 0H4',
  T: 'M-7-10H7M0-10V10',
  R: 'M-5 10V-10H1A5.6 5.6 0 0 1 1 1.2H-5M1 1.2L7 10',
  S: 'M6-7C4-11.6-6-11.6-6-5C-6 1 6-1 6 5.4C6 11.6-5 11.6-7 6.4',
  P: 'M-5 10V-10H1.6A6 6 0 0 1 1.6 2H-5',
  H: 'M-6-10V10M6-10V10M-6 0H6',
};

/** An <img> of a picture already made (a blob or data URL), to put in place of the canvas it was painted on. */
export function pictureOf(url) {
  const img = new Image();
  img.alt = '';
  img.src = url;
  return img;
}

/**
 * A colour gradient for <defs>, from (x1, y1) to (x2, y2) in parts of the
 * shape: straight down it, unless told otherwise. stops: [offset 0-1, colour,
 * opacity (1 if left out)] each.
 */
export const lin = (id, stops, [x1, y1, x2, y2] = [0, 0, 0, 1]) =>
  `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${gradientStops(stops)}</linearGradient>`;
/** A round colour gradient for <defs>: its middle at (cx, cy) and its reach r, in parts of the shape. */
export const rad = (id, stops, cx = 0.5, cy = 0.5, r = 0.5) =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${gradientStops(stops)}</radialGradient>`;
/** The stops of a gradient: [offset, colour, opacity] each. */
const gradientStops = (stops) =>
  stops
    .map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}"${a < 1 ? ` stop-opacity="${a}"` : ''}/>`)
    .join('');
/**
 * A still picture for an SVG, W x H px from its corner and out of focus by `n`
 * px. It's an image of its own, so the browser blurs it once: with a filter on
 * part of the page, it does it again for every frame in which anything moves.
 * (`inner` can use nothing from outside itself, such as a gradient.)
 */
export const outOfFocus = (W, H, n, inner) =>
  `<image width="${fx(W)}" height="${fx(H)}" href="data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${fx(W)}" height="${fx(H)}"><filter id="f" filterUnits="userSpaceOnUse" x="-4%" y="-4%" width="108%" height="108%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="${fx(n)}"/></filter><g filter="url(#f)">${inner}</g></svg>`
  )}"/>`;
/**
 * The dark, for a CSS background: `colour` all over a box W x H px that starts `y` px down, but
 * for pools of light. `lights`: [x, y, how far they reach, how bright (0 to 1), and `true` for one
 * with an edge, as a flashlight's has] each. It's a picture of its own, so the browser works it out
 * once: with a mask on the page, it does it again for every frame in which the dark fades or
 * anything moves behind it.
 */
export function darkness(W, H, y, colour, alpha, lights) {
  const pools = lights
    .map(
      ([x, ly, q, a, sharp]) =>
        `<circle cx="${fx(x)}" cy="${fx(ly)}" r="${fx(q)}" fill="url(#${sharp ? 's' : 'p'})" fill-opacity="${a}"/>`
    )
    .join('');
  const falls =
    rad('p', [
      [0, '#000'],
      [0.3, '#000', 0.86],
      [0.65, '#000', 0.36],
      [1, '#000', 0],
    ]) +
    rad('s', [
      [0, '#000'],
      [0.88, '#000', 0.92],
      [0.95, '#000', 0.8],
      [1, '#000', 0],
    ]);
  const all = `y="${fx(y)}" width="${fx(W)}" height="${fx(H)}"`;
  return `url('data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${fx(W)}" height="${fx(H)}" viewBox="0 ${fx(y)} ${fx(W)} ${fx(H)}"><defs>${falls}<mask id="m" maskUnits="userSpaceOnUse" x="0" ${all}><rect ${all} fill="#fff"/>${pools}</mask></defs><rect ${all} fill="${colour}" fill-opacity="${alpha}" mask="url(#m)"/></svg>`
  )}') 0 0/100% 100%`;
}
/** An SVG that shows nothing itself: it holds the gradients (and clip paths) a design's other pictures use. */
export const defs = (inner) => `<svg style="position:absolute;width:0;height:0"><defs>${inner}</defs></svg>`;
/** A closed shape through `pts` ([x, y] each), as an SVG polygon. */
export const poly = (pts, style) =>
  `<polygon points="${pts.map(([x, y]) => `${fx(x)},${fx(y)}`).join(' ')}" style="${style}"/>`;
/** A circle as path commands, so many can share one <path>. */
export const ring = (x, y, q) =>
  `M${fx(x - q)} ${fx(y)}a${fx(q)} ${fx(q)} 0 1 1 ${fx(q * 2)} 0a${fx(q)} ${fx(q)} 0 1 1 ${fx(-q * 2)} 0`;

/** The window, and what most sizes here are measured by: { W, H, M: its shorter side, wide: on its side }. */
export function view() {
  const W = window.innerWidth;
  const H = window.innerHeight;
  return { W, H, M: Math.min(W, H), wide: W > H * 1.15 };
}

/**
 * An arm or a leg as path data: a smooth curve from `a`, bent toward `b`, to `c`, `w0` thick where it starts
 * and `w1` where it ends, with round ends.
 */
export function limb(a, b, c, w0, w1) {
  const steps = 10;
  const [left, right] = [[], []]; // (its two edges)
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const [x, y] = [0, 1].map((k) => (1 - t) ** 2 * a[k] + 2 * t * (1 - t) * b[k] + t * t * c[k]);
    const [dx, dy] = [0, 1].map((k) => (1 - t) * (b[k] - a[k]) + t * (c[k] - b[k]));
    const q = (w0 + (w1 - w0) * t) / 2 / Math.hypot(dx, dy);
    left.push(`${fx(x - dy * q)} ${fx(y + dx * q)}`);
    right.unshift(`${fx(x + dy * q)} ${fx(y - dx * q)}`);
  }
  return `M${left.join('L')}A${fx(w1 / 2)} ${fx(w1 / 2)} 0 0 0 ${right.join('L')}A${fx(w0 / 2)} ${fx(w0 / 2)} 0 0 0 ${left[0]}Z`;
}

/**
 * Where the letter wheel is in a level, near enough (the game's --wheel says how big it is), for a scene
 * that has something round it: [the middle of it, across and down, and half as wide as it is].
 */
export function letterSpot(W, H) {
  /** `n`, but no less than `a` and no more than `b`. */
  const clamp = (a, n, b) => Math.min(Math.max(a, n), b);
  if (W < H * 1.2) {
    const q = clamp(140, Math.min(W * 0.8, H * (H > 700 ? 0.38 : 0.36)), 380) / 2;
    return [W / 2, H - (H > 700 ? 22 : 17) - q, q];
  }
  if (H <= 500) {
    const q = clamp(130, Math.min(W * 0.46, H - 120), 460) / 2;
    return [W - 14 - q, H - 19 - q, q];
  }
  const q = clamp(140, Math.min(W * 0.4, H - 190), 420) / 2;
  return [(W + Math.min(W, 1280)) / 2 - q - 82, H / 2 + 66, q];
}

/**
 * An SVG drawn in screen pixels, like `screen`, but only the part between
 * `top` and `bottom` (px): a picture of the sea bed needn't be as big as the
 * whole screen, which the phone would have to keep in memory.
 */
export const strip = (inner, top, bottom = window.innerHeight) => {
  const y = Math.max(0, Math.floor(top));
  const h = Math.ceil(bottom) - y;
  return `<svg style="position:absolute;left:0;top:${y}px;width:100%;height:${h}px" viewBox="0 ${y} ${window.innerWidth} ${h}" preserveAspectRatio="none">${inner}</svg>`;
};

/**
 * A still part of a scene (one element, such as `strip` and `screen` give), in a layer of its own from the
 * start: for the first one after a place where a win puts its pieces. Otherwise it shares a layer with what's under it, until those pieces
 * come between them: then it gets a new one, and a phone may show a frame before it has painted that, with
 * the part gone.
 */
export const stays = (part) =>
  part.replace(
    /^<(\w+)(?: class="([^"]*)")?/,
    (_, tag, cls) => `<${tag} class="${cls ? `${cls} ` : ''}bg-stays"`
  );

/**
 * A strip (as `strip`) that moves or fades: the element is no bigger than the
 * strip itself, so the phone keeps no more of the screen for it than it needs.
 */
export function band(cls, vars, inner, top, bottom = window.innerHeight) {
  const y = Math.max(0, Math.floor(top));
  const [W, h] = [window.innerWidth, Math.ceil(bottom) - y];
  return sprite(cls, 0, y, W, h, `0 ${y} ${W} ${h}`, inner, vars);
}

/**
 * Ground right across the screen, W x H: a lumpy top edge through `pts`
 * ([x, y] from x = 0 to W), run on past both sides of the screen (or it would
 * curl down at the corners), and filled down to the bottom.
 */
export function land(pts, W, H, colour) {
  const past = W * 0.15;
  const all = [[-past, pts[0][1]], ...pts, [W + past, pts[pts.length - 1][1]]];
  return `<path d="${lumps(all)}V${fx(H + 6)}H${fx(-past)}Z" style="fill:${colour}"/>`;
}

/** A point `d` away from (x, y) in direction `a` (degrees, 0 is up, clockwise). */
export const go = (x, y, a, d) => [
  x + Math.sin((a * Math.PI) / 180) * d,
  y - Math.cos((a * Math.PI) / 180) * d,
];

/**
 * A picture that rocks about its foot (bv-sway): `inner` is drawn about (0, 0),
 * the foot, which goes at (x, y); `box` is how far the drawing reaches from
 * there: [left, up, right, down] in px. `turn`: how many degrees it rocks.
 * `secs`: how long one swing takes; `delay`: how many seconds into it this one
 * is.
 */
export function rocker(x, y, box, inner, { turn = 1.2, secs = 7, delay = 0 } = {}) {
  const [l, u, rt, d] = box;
  const w = l + rt;
  const h = u + d;
  return sprite('bv-sway', x - l, y - u, w, h, `${fx(-l)} ${fx(-u)} ${fx(w)} ${fx(h)}`, inner, {
    'transform-origin': `${fx(l)}px ${fx(u)}px`,
    '--turn': deg(turn),
    '--d': `${fx(secs)}s`,
    '--delay': `${fx(-delay)}s`,
  });
}

/**
 * As litWave, for shapes that aren't boxes. Each is [its corners ([x, y] in
 * px), f (0..1, how far along the wave it lights), its colour]. (Boxes cut to
 * shape with clip-path came up at full strength in Safari's engine, however
 * faint their layer was.) Shapes that are wholly outside the window (W x H)
 * are left out: to the browser, a layer with nothing but those isn't one, and it
 * then looks at all the others again in every frame of the win.
 */
export function litShapes(shapes, W, H, { secs = 2, o = 0.5, dur = 1.3 } = {}) {
  const STEPS = 30;
  const steps = new Map(); // step -> { d: colour -> path, box: [left, top, right, bottom] }
  for (const [pts, f, colour] of shapes) {
    const [xs, ys] = [0, 1].map((i) => pts.map((at) => at[i]));
    if (Math.max(...xs) <= 0 || Math.min(...xs) >= W || Math.max(...ys) <= 0 || Math.min(...ys) >= H)
      continue;
    const step = Math.round(Math.min(Math.max(f, 0), 1) * STEPS);
    if (!steps.has(step)) steps.set(step, { d: {}, box: [Infinity, Infinity, -Infinity, -Infinity] });
    const { d, box } = steps.get(step);
    d[colour] = `${d[colour] || ''}M${pts.map(([x, y]) => `${fx(x)} ${fx(y)}`).join('L')}Z`;
    for (const [x, y] of pts) {
      box[0] = Math.min(box[0], x);
      box[1] = Math.min(box[1], y);
      box[2] = Math.max(box[2], x);
      box[3] = Math.max(box[3], y);
    }
  }
  let h = '';
  for (const [step, { d, box }] of steps) {
    const [x, y, w, tall] = [box[0], box[1], box[2] - box[0], box[3] - box[1]];
    h += sprite(
      'bg-lit',
      x,
      y,
      w,
      tall,
      [x, y, w, tall].map(fx).join(' '),
      Object.entries(d)
        .map(([colour, path]) => `<path d="${path}" style="fill:${colour}"/>`)
        .join(''),
      { '--t': `${fx(0.25 + (step / STEPS) * secs)}s`, '--o': o, '--dur': `${dur}s` }
    );
  }
  return h;
}

const STARLIGHT = ['#ffffff', '#dfe8ff', '#b9ceff', '#ffe9c4']; // most stars are bluish, a few warm
/**
 * Many stars as a few paths, one for each colour and brightness. spot() says
 * where one goes ([x, y]); size (across) and light are [from, to], and most
 * stars are near the small, faint end.
 */
export function starDust(r, n, spot, size, light, colours = STARLIGHT) {
  const lots = new Map(); // 'colour|how big and bright (0 to 4)' -> path
  for (let i = 0; i < n; i++) {
    const [x, y] = spot();
    const key = `${pick(r, colours)}|${Math.round(r() ** 2.4 * 4)}`;
    lots.set(key, `${lots.get(key) ?? ''}M${fx(x)} ${fx(y)}h.01`); // (a dot: its round ends)
  }
  let h = '';
  for (const [key, d] of lots) {
    const [colour, step] = key.split('|');
    /** As much of a [from, to] as this lot has. */
    const of = ([from, to]) => fx(from + ((to - from) * step) / 4);
    h += `<path d="${d}" style="stroke:${colour};stroke-opacity:${of(light)};stroke-width:${of(size)}"/>`;
  }
  return `<g style="fill:none;stroke-linecap:round">${h}</g>`;
}

/** A star that shines: four thin rays and a round heart, in a 40 x 40 box about (0, 0). */
export const GLINT =
  '<path d="M0-20C.9-4 4-.9 20 0C4 .9 .9 4 0 20C-.9 4-4 .9-20 0C-4-.9-.9-4 0-20Z" style="fill:#fff"/>' +
  '<circle r="7" style="fill:#cfe0ff;fill-opacity:.35"/>';

/**
 * A sheet of falling rain, w x h, that repeats as it falls: streaks `long`
 * high, one for every `every` square px, in one path. It's one tile taller than the
 * place it fills, and falls by exactly that tile. (`--dots`: as it's larger than the window, a phone gets
 * it a little less sharp. It falls too fast for anyone to see that.)
 */
export function rainSheet(r, w, h, long, every, style, secs) {
  const tile = 220;
  const n = Math.round((w * tile) / every);
  const drops = Array.from({ length: n }, () => [r() * w, r() * tile, long * between(r, 0.7, 1.2)]);
  let d = '';
  for (let y = 0; y < h + tile * 2; y += tile)
    for (const [x, dy, l] of drops) if (y + dy < h + tile) d += `M${fx(x)} ${fx(y + dy)}v${fx(l)}`;
  return `<div class="bg-rain" style="top:${-tile}px;width:${fx(w)}px;height:${fx(h + tile)}px;--fall:${tile}px;--d:${secs}s;--dots:1.5"><svg viewBox="0 0 ${fx(w)} ${fx(h + tile)}"><path d="${d}" style="fill:none;stroke-linecap:round;${style}"/></svg></div>`;
}
