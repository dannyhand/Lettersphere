// Animated backgrounds and win effects for the extra themes (the ones
// unlocked with theme tokens, see js/unlocks.js). Same rules as
// js/backgrounds.js: only transform and opacity animate (phones run that on the
// graphics chip), colours come from the theme's CSS variables, and layouts come
// from a seeded random generator so a theme always looks the same.
// Styles: css/backgrounds-extra.css (classes start with bx-).
//
// The exports, joined to the rest in js/backgrounds.js (which explains them):
//   EXTRA_DESIGNS  theme id -> (r) => the background's HTML, or { html,
//                  after(box), paint(box) } (r: seeded random numbers, 0-1)
//   EXTRA_WINS     theme id -> { speed, into?, draw(r, W, H) } win effects
//   EXTRA_SEEDS    each theme's seed (its fixed layout), the -more file's too
// File order: shapes and pieces used by the designs, then the designs, then
// pieces shared with the win effects, the seeds, and the win effects.

import {
  fx,
  tint,
  el,
  timing,
  litWave,
  rings,
  go,
  lin,
  rad,
  defs,
  oval,
  poly,
  put,
  sprite,
  view,
  strip,
  band,
  land,
  mix,
  starDust,
  GLINT,
  ring,
  lumps,
  rocker,
} from './bg-kit.js';
import { BIRD, FEATHERS, throughPoints } from './painting.js';
import { pictureKeeper } from './painter.js';

/** One of `list`, at random. */
const pick = (r, list) => list[Math.floor(r() * list.length)];

// Layouts the win effects must line up with (set when the design is drawn):
// e.g. layout.ring, layout.planet, layout.ribbon for Ringworld. A win effect
// only plays over its own theme's background (Background.celebrate checks),
// so the design has always run, and set these, first.
const layout = {};
const between = (r, a, b) => a + r() * (b - a); // a random number from a to b
const deg = (d) => `${fx(d)}deg`; // degrees for a CSS transform

/**
 * Something drifting across the screen: it travels from --y0 to --y1 (falling
 * or rising) while it sways and turns (`inner`: bx-sway, or bx-tumble for
 * something that flips over as it goes). One element, two animations (see
 * .bx-fall in css/backgrounds-extra.css). --rs is where it rests when motion
 * is reduced.
 */
export function drifter(
  r,
  { x, size, y0 = '-12vh', y1 = '112vh', fall, sway, swayX, turn = [0, 0], inner = 'bx-sway', op = 1 },
  svg
) {
  const r0 = turn[0];
  const r1 = turn[1];
  return el(
    `bx-fall ${inner}`,
    {
      left: `${fx(x)}%`,
      width: `${fx(size)}vmin`,
      height: `${fx(size)}vmin`,
      ...(op < 1 && { opacity: fx(op) }), // depth: nothing here animates opacity, so this sticks
      '--y0': y0,
      '--y1': y1,
      '--rs': fx(r()),
      ...timing(r, fall[0], fall[1]),
      '--sx': `${fx(swayX)}vmin`,
      '--r0': deg(r0),
      '--r1': deg(r1),
      '--sd': `${fx(between(r, sway[0], sway[1]))}s`,
      '--sdelay': `${fx(-r() * sway[1])}s`,
    },
    svg
  );
}

/** A full-screen SVG drawn in screen pixels (for designs that must line up with win effects). */
const screen = (inner, cls = 'bg-full') => `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;

// ---------------- shapes ----------------

/** A cherry petal (with its little notch), centred on 0,0, about 18 units tall. */
const PETAL = 'M0 9C-7 4-7-5-2.2-8.4L0-5.6 2.2-8.4C7-5 7 4 0 9Z';

/**
 * What Blossom's flowers are made of, once on the page for every drawing that
 * uses it: the petals' pink, a flower (bx-cherry, about 32 units across) and a
 * bud (bx-bud, pointing up from its stalk at 0,0).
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
    lin('bx-pink', [
      [0, '#fcd9e3'],
      [0.5, '#f5aec3'],
      [1, '#d95c86'],
    ]) +
      `<g id="bx-cherry"><g style="fill:url(#bx-pink);stroke:#df7f9e;stroke-width:.5">${petals}</g>` +
      `<path d="${threads}" style="stroke:#fff0f3;stroke-width:.6"/><path d="${tips}" style="stroke:#efa23a;stroke-width:1.9;stroke-linecap:round"/><circle r="1.7" style="fill:#c23f6d"/></g>` +
      `<g id="bx-bud"><path d="M0 1C-5 -1.5 -4.8 -8 0 -11C4.8 -8 5 -1.5 0 1Z" style="fill:#e5769a"/><path d="M0 -11C-2.5 -7 -1.5 -3 0 1C5 -1.5 4.8 -8 0 -11Z" style="fill:#d4557f"/>` +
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

/** One of CHERRY's drawings (bx-cherry or bx-bud), at (x, y), turned and sized. */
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
    if (bud) buds += cherry('bx-bud', px, py, a, size * 0.95);
    else flowers += cherry('bx-cherry', px, py, r() * 72, size * between(r, 0.86, 1.1));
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
const CHERRY_PETAL = `<svg viewBox="-10 -10 20 20"><path d="${PETAL}" style="fill:url(#bx-pink)"/></svg>`;

// ---- Blossom's valley, behind the boughs ----

/**
 * A cherry tree in full flower, its foot at (x, y) and `s` px tall: a forked
 * trunk, and a crown of rounded lumps in shade, in light and in full sun.
 * tones: those three pinks, and the wood.
 */
function blossomTree(r, x, y, s, [shade, body, sun, wood]) {
  const lean = between(r, -0.05, 0.05) * s;
  const [cx, cy] = [x + lean, y - s * 0.64]; // the middle of its crown
  const fork = [x + lean * 0.6, y - s * 0.32];
  // the trunk, wider at its foot, and its side in shade
  const bark = `M${fx(x - s * 0.05)} ${fx(y)}C${fx(x - s * 0.018)} ${fx(y - s * 0.05)} ${fx(x - s * 0.022)} ${fx(y - s * 0.18)} ${fx(fork[0] - s * 0.024)} ${fx(fork[1])}L${fx(fork[0] + s * 0.024)} ${fx(fork[1])}C${fx(x + s * 0.024)} ${fx(y - s * 0.18)} ${fx(x + s * 0.02)} ${fx(y - s * 0.05)} ${fx(x + s * 0.055)} ${fx(y)}Q${fx(x)} ${fx(y - s * 0.014)} ${fx(x - s * 0.05)} ${fx(y)}Z`;
  const dark = `M${fx(x + s * 0.012)} ${fx(y - s * 0.01)}C${fx(x + s * 0.002)} ${fx(y - s * 0.06)} ${fx(x + s * 0.008)} ${fx(y - s * 0.18)} ${fx(fork[0] + s * 0.004)} ${fx(fork[1])}H${fx(fork[0] + s * 0.024)}C${fx(x + s * 0.024)} ${fx(y - s * 0.18)} ${fx(x + s * 0.02)} ${fx(y - s * 0.05)} ${fx(x + s * 0.055)} ${fx(y)}Z`;
  let limbs = '';
  for (const [dx, dy] of [
    [-0.27, -0.58],
    [0.02, -0.7],
    [0.28, -0.56],
  ])
    limbs += `M${fx(fork[0])} ${fx(fork[1] + s * 0.04)}Q${fx(fork[0] + dx * s * 0.25)} ${fx(y - s * 0.4)} ${fx(x + lean + dx * s)} ${fx(y + dy * s)}`;
  const lumpy = [];
  for (const [n, q, small, big] of [
    [15, 1, 0.085, 0.13], // round the outside
    [7, 0.5, 0.13, 0.17], // and in the middle
  ])
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + between(r, -0.16, 0.16);
      lumpy.push([
        cx + Math.cos(a) * s * 0.4 * q,
        cy + Math.sin(a) * s * 0.25 * q,
        s * between(r, small, big),
      ]);
    }
  /** These lumps moved by (dx, dy) and `k` times their size, as path data. */
  const crown = (list, dx, dy, k) =>
    list.map(([lx, ly, q]) => ring(lx + dx * s, ly + dy * s, q * k)).join('');
  // sprays of blossom at its edge, and flowers catching the light or lying in shade
  let sprays = '';
  let bright = '';
  let dim = '';
  for (let i = 0; i < 44; i++) {
    const a = r() * Math.PI * 2;
    const q = between(r, 0.9, 1.06);
    sprays += ring(
      cx + Math.cos(a) * s * 0.49 * q,
      cy + Math.sin(a) * s * 0.35 * q,
      s * between(r, 0.006, 0.018)
    );
    const [dx, dy] = [between(r, -0.42, 0.42), between(r, -0.3, 0.3)];
    if ((dx / 0.46) ** 2 + (dy / 0.33) ** 2 > 1) continue;
    const flower = oval(cx + dx * s, cy + dy * s, s * between(r, 0.007, 0.014), s * 0.006, r() * 180);
    if (dx * 0.5 + dy < between(r, -0.12, 0.12)) bright += flower;
    else dim += flower;
  }
  return (
    `<path d="${limbs}" style="fill:none;stroke:${wood};stroke-width:${fx(s * 0.03)}"/><path d="${bark}" style="fill:${wood}"/><path d="${dark}" style="fill:#3d1f2b;fill-opacity:.22"/>` +
    `<path d="${crown(lumpy, 0.015, 0.035, 1)}" style="fill:${shade}"/>` +
    `<path d="${crown(lumpy, -0.005, -0.008, 0.95)}${sprays}" style="fill:${body}"/>` +
    `<path d="${crown(
      lumpy.filter(([lx, ly]) => ly - cy + (lx - cx) * 0.35 > s * 0.02),
      0.012,
      0.016,
      0.72
    )}" style="fill:${mix(body, shade, 0.32)}"/>` +
    `<path d="${crown(
      lumpy.filter(([lx, ly]) => ly - cy + (lx - cx) * 0.35 < s * 0.03),
      -0.028,
      -0.035,
      0.66
    )}" style="fill:${sun}"/><path d="${bright}" style="fill:#fff;fill-opacity:.85"/><path d="${dim}" style="fill:${shade};fill-opacity:.8"/>`
  );
}

/**
 * A snow-topped mountain far off, its top at (x, top) and its foot, `w` wide,
 * at y: snow running down in tongues, its right side in shade, its foot lost
 * in mist. (Its page needs bx-far.)
 */
function snowyPeak(r, x, top, y, w) {
  const h = y - top;
  const q = w * 0.045; // half the width of its flat top
  /** One side of it, from its foot to its top: d -1 the left, 1 the right. */
  const side = (d) =>
    `C${fx(x + d * w * 0.3)} ${fx(y - h * 0.1)} ${fx(x + d * w * 0.13)} ${fx(y - h * 0.56)} ${fx(x + d * q)} ${fx(top)}`;
  const edge = `M${fx(x - w / 2)} ${fx(y)}${side(-1)}L${fx(x - q * 0.4)} ${fx(top + h * 0.025)}L${fx(x + q * 0.3)} ${fx(top + h * 0.012)}L${fx(x + q)} ${fx(top + h * 0.004)}`;
  /** How far the slope is from the middle, t of the way down it (measured off the curve). */
  const out = (t) => q + w * (0.115 * t + 0.34 * t ** 3.2);
  // tongues of snow: long and short in turn, longest in the middle
  const tongues = [];
  const n = 11;
  for (let i = 0; i <= n; i++) {
    const f = (i / n) * 2 - 1;
    const down = (i % 2 ? 0.5 : 0.27) * between(r, 0.85, 1.15) * (1 - Math.abs(f) * 0.18);
    tongues.push([x + f * out(down) * 1.02, top + down * h]);
  }
  const snow = `M${fx(x - q * 1.4)} ${fx(top - 2)}L${tongues.map((p) => p.map(fx).join(' ')).join('L')}L${fx(x + q * 1.4)} ${fx(top - 2)}Z`;
  const right = [
    [x + q * 0.2, top],
    [x - w * 0.02, top + h * 0.2],
    [x + w * 0.045, top + h * 0.33],
    [x + w * 0.02, top + h * 0.5],
    [x + w * 0.1, top + h * 0.7],
    [x + w * 0.08, y],
    [x + w, y],
    [x + w, top],
  ];
  return (
    `<clipPath id="bx-peak"><path d="${edge}C${fx(x + w * 0.13)} ${fx(y - h * 0.56)} ${fx(x + w * 0.3)} ${fx(y - h * 0.1)} ${fx(x + w / 2)} ${fx(y)}Z"/></clipPath>` +
    `<g clip-path="url(#bx-peak)"><rect x="${fx(x - w / 2)}" y="${fx(top - 2)}" width="${fx(w)}" height="${fx(h + 4)}" style="fill:url(#bx-far)"/>` +
    `<path d="${snow}" style="fill:#fffdfe"/>${poly(right, 'fill:#8f86b8;fill-opacity:.24')}</g>`
  );
}

/** An arched wooden bridge in red lacquer, `w` px from bank to bank, its middle at (x, y) between its feet: posts, rails and planks. */
function archBridge(x, y, w) {
  const rise = w * 0.2;
  /** How high the arch is, f of the way across (-1 to 1). */
  const up = (f) => rise * (1 - f * f);
  /** A line over the bridge, `lift` px above its deck. */
  const over = (lift, from = -1, to = 1) => {
    let d = '';
    for (let i = 0; i <= 20; i++) {
      const f = from + ((to - from) * i) / 20;
      d += `${i ? 'L' : 'M'}${fx(x + (f * w) / 2)} ${fx(y - up(f) - lift)}`;
    }
    return d;
  };
  const rail = w * 0.085;
  let posts = '';
  let caps = '';
  let legs = '';
  for (let i = 0; i <= 8; i++) {
    const f = -1 + i / 4;
    const [px, py] = [x + (f * w) / 2, y - up(f)];
    posts += `M${fx(px)} ${fx(py + w * 0.02)}V${fx(py - rail * 1.12)}`;
    if (i % 2 === 0) caps += ring(px, py - rail * 1.3, w * 0.014);
    if (i % 2 === 0 && i > 0 && i < 8) legs += `M${fx(px)} ${fx(py)}V${fx(y + w * 0.04)}`;
  }
  return (
    `<path d="${legs}" style="stroke:#9c3a44;stroke-width:${fx(w * 0.022)}"/>` +
    `<path d="${over(-w * 0.012)}" style="fill:none;stroke:#a83f49;stroke-width:${fx(w * 0.05)}"/>` +
    `<path d="${over(w * 0.006)}" style="fill:none;stroke:#e0626a;stroke-width:${fx(w * 0.024)}"/>` +
    `<path d="${posts}" style="stroke:#c94c57;stroke-width:${fx(w * 0.016)}"/>` +
    `<path d="${over(rail)}${over(rail * 0.5)}" style="fill:none;stroke:#e0626a;stroke-width:${fx(w * 0.014)}"/>` +
    `<path d="${caps}" style="fill:#f0b54a"/>`
  );
}

/** A stone lantern on its foot at (0, 0), about 46 x 80, with moss on it. */
const STONE_LANTERN =
  '<ellipse cx="4" cy="1" rx="24" ry="4" style="fill:#5d4a5e;fill-opacity:.22"/>' +
  '<path d="M-15 0L-12-7H12L15 0Z" style="fill:#a9a0ac"/><path d="M-6-7L-4.500-34H4.500L6-7Z" style="fill:#bdb5bf"/><path d="M1-7L.8-34H4.500L6-7Z" style="fill:#9d94a2"/>' +
  '<path d="M-14-34H14L11-40H-11Z" style="fill:#a9a0ac"/><path d="M-10-40V-55H10V-40Z" style="fill:#c9c2ca"/><path d="M4-40V-55H10V-40Z" style="fill:#a69dab"/><path d="M-5-42.500V-52.500H4V-42.500Z" style="fill:#fff0c4"/><path d="M-.5-42.500V-52.500M-5-47.500H4" style="stroke:#a69dab;stroke-width:1.300"/>' +
  '<path d="M-22-54C-15-56-8-61-4-68H4C8-61 15-56 22-54C22-52 20-51.500 18-52H-18C-20-51.500-22-52-22-54Z" style="fill:#b3aab6"/><path d="M2-68H4C8-61 15-56 22-54C22-52 20-51.500 18-52H6C8-57 6-63 2-68Z" style="fill:#958c9a"/><path d="M-4-68C-4-72-2-73 0-78C2-73 4-72 4-68Z" style="fill:#bdb5bf"/>' +
  '<path d="M-19-54.500C-13-57-8-61-5-66C-5-60-9-55.500-14-54C-16-53.300-18-53.500-19-54.500ZM-15 0L-13.500-4C-10-6-7-4-6-1L-5 0Z" style="fill:#a5bd7c;fill-opacity:.9"/>';

/** A small green bird with a white ring round its eye (a white-eye, which comes for the nectar), facing left, its feet at (0, 0): about 46 x 36. */
const WHITE_EYE =
  '<path d="M12-13L32-4L30 1L10-6Z" style="fill:#7f9a35"/><path d="M12-10L31-1.500L30 1L10-6Z" style="fill:#62792a"/>' +
  '<path d="M-14-24C-15-31-8-35-1-33C7-31 14-24 16-16C17-9 11-3 3-2C-5-1-12-6-13-14Z" style="fill:#a9c24c"/>' +
  '<path d="M-13-15C-12-6-5-1 3-2C9-3 13-6 15-10C9-9 2-10-3-14C-6-16-9-17-13-15Z" style="fill:#f4f0e2"/><path d="M-14-24C-15-20-14-16-12-13C-8-13-5-15-3-18C-6-20-10-22-14-24Z" style="fill:#f3d44e"/>' +
  '<path d="M-2-24C6-24 13-18 19-8C10-7 1-10-3-17Z" style="fill:#8ea93c"/><path d="M0-19C6-17 12-13 18-8.500M-1-16C4-13 9-10.500 14-8" style="fill:none;stroke:#6f8730;stroke-width:1.200"/>' +
  '<path d="M-13.500-25L-21-22.500L-13.500-21.500Z" style="fill:#5a5560"/><circle cx="-8.500" cy="-26" r="3.700" style="fill:#fff"/><circle cx="-8.700" cy="-26" r="2.100" style="fill:#2b2230"/><circle cx="-9.300" cy="-26.700" r=".7" style="fill:#fff"/>' +
  '<path d="M-1-2.500L-2 1.500M5-2.500L5 1.500" style="stroke:#8a7f86;stroke-width:1.500;stroke-linecap:round"/>';

/** A crane flying to the left, about (0, 0), 104 across: its body and legs, without its wings. */
const CRANE =
  '<path d="M16-2L46 4L45 5.500L15 1ZM14-1L43 7L42 8L13 2Z" style="fill:#4a3f4c"/><path d="M-16-1C-26-3-36-1-44-4L-45 1C-36 3-26 4-15 3Z" style="fill:#3a303d"/>' +
  '<path d="M-20-1C-10-8 8-8 22-2C14 5-8 7-20 2Z" style="fill:#fff"/><path d="M-19 1C-8 4 8 3 22-2C14 5-8 7-20 2Z" style="fill:#e3dce8"/>' +
  '<path d="M-42-4.500C-45-7-50-7-52-3.500L-60-1L-51-.5C-49 1.500-45 2-42 1Z" style="fill:#fff"/><path d="M-60-1L-52-3.500L-51-.5Z" style="fill:#8a8266"/><path d="M-51-4.500C-50-7-46-7-44-5C-46-4.500-49-4-51-4.500Z" style="fill:#e0474f"/>';
/** One of its wings, held up, its shoulder at (0, 0). */
const CRANE_WING =
  '<path d="M-10 1C-13-18-6-40 12-56C15-50 16-46 15-41C20-39 21-34 19-29C23-25 23-20 20-14C18-7 12 0 6 2Z" style="fill:#fff"/><path d="M12-56C15-50 16-46 15-41C10-33 4-24-1-10C-4-22 2-40 12-56Z" style="fill:#ece6f0"/><path d="M20-14C18-7 12 0 6 2L-4 1C2-8 8-14 21-20C21-18 20.500-16 20-14Z" style="fill:#3a303d"/>';

/** Two mandarin ducks swimming to the left, he in front of her, about 100 x 40, the water at y = 0. */
const DUCKS =
  // she: grey and brown, a white ring round her eye
  '<g transform="translate(62 0) scale(.86)"><path d="M-20-3C-20-12-10-15 2-14C12-13 20-12 26-17C27-8 22 0 12 1H-10C-16 1-20 1-20-3Z" style="fill:#a9998f"/><path d="M-20-3C-18 1-14 1-10 1H12C18 0 23-4 25-9C14-3-4-2-20-3Z" style="fill:#e9e1d8"/><path d="M-6-11C2-13 10-11 16-8C10-4 0-4-6-7Z" style="fill:#8a7a72"/><path d="M-22-12C-26-16-27-22-22-25C-16-28-10-24-10-18C-10-12-13-8-17-7Z" style="fill:#b3a8a4"/><path d="M-26-19L-33-16.500L-25-15.500Z" style="fill:#8d6a63"/><circle cx="-20.500" cy="-20" r="2.200" style="fill:#fff"/><circle cx="-20.800" cy="-20" r="1.300" style="fill:#2b2230"/></g>' +
  // he: orange sails on his back, a white stripe over his eye, a red bill
  '<path d="M-22-3C-22-13-11-17 2-15C13-14 22-14 29-20C30-9 24 0 13 1H-11C-18 1-22 1-22-3Z" style="fill:#8a6a55"/><path d="M-22-4C-20 1-16 1-11 1H13C19 0 24-4 27-10C15-4-6-3-22-4Z" style="fill:#fbf3e6"/><path d="M-20-9C-15-13-9-14-4-12C-6-5-13-2-20-3Z" style="fill:#6d4b7d"/>' +
  '<path d="M2-13C5-20 10-24 16-25C17-19 15-13 12-9Z" style="fill:#f08a3c"/><path d="M2-13C5-19 9-22 13-23.500C12-18 9-13 6-10Z" style="fill:#f7b05e"/>' +
  '<path d="M-24-13C-29-17-30-24-25-28C-18-32-9-28-7-20C-6-13-13-8-18-7Z" style="fill:#fbf3e6"/><path d="M-27-25C-23-32-12-31-7-22C-11-25-17-26-22-25Z" style="fill:#c4552f"/><path d="M-24-13C-20-15-14-15-9-13C-11-9-15-7-18-7Z" style="fill:#e07b33"/><path d="M-28-21L-36-18L-27.500-16.500Z" style="fill:#d6414a"/><circle cx="-22" cy="-21" r="1.700" style="fill:#2b2230"/>';

/** A four-point sparkle (viewBox -10..10). */
const SPARKLE = 'M0-10C1 -2 2-1 10 0 2 1 1 2 0 10-1 2-2 1-10 0-2-1-1-2 0-10Z';

/**
 * The theme's colours that feathers are mixed from, by name, each as [red,
 * green, blue], as this element has them (js/painting.js can't read CSS variables).
 */
function featherColours(from = document.documentElement) {
  const root = getComputedStyle(from);
  // "#abc", "#aabbcc" or "rgb(1, 2, 3)" -> [r, g, b]
  const rgb = (c) => {
    if (c[0] !== '#') return (c.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number);
    const x = c.length === 4 ? [...c.slice(1)].map((d) => d + d).join('') : c.slice(1, 7);
    return [0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16));
  };
  return Object.fromEntries(
    ['accent', 'accent-2', 'bg'].map((name) => [name, rgb(root.getPropertyValue(`--${name}`).trim())])
  );
}

// Plumage's bands of feathers are painted off the game's thread and kept (js/painter.js).
const plumageFill = pictureKeeper('plumage');

/**
 * The golden bird, 270 across and 170 tall about its middle: two wings, which
 * beat (one is the other turned over), and the rest of it. picture(name, cls,
 * style): a picture of a part of it (BIRD in js/painting.js), 'wing' or 'body',
 * as an element with this class and style.
 */
function goldenBird(picture) {
  /** Where a part of it goes, in parts of the whole. */
  const where = (name) => {
    const [x, y, w, h] = BIRD[name].box;
    const [left, width] = [x + 135, w].map((n) => `${fx(n / 2.7)}%`);
    const [top, height] = [y + 85, h].map((n) => `${fx(n / 1.7)}%`);
    return `left:${left};top:${top};width:${width};height:${height}`;
  };
  return (
    [1, -1].map((side) => picture('wing', 'bx-wing', `${where('wing')};--s:${side}`)).join('') +
    picture('body', 'bx-body', where('body'))
  );
}

/**
 * Plumage's wing, W x H px and `pad` more at each side: its rows of feathers
 * from the top down, fanned out about a point far above the screen. Each is
 * { kind, len: how long its feathers are (px), list: [[x, y, turn (deg),
 * scale, variant]] }.
 */
function wingRows(r, W, H, pad) {
  const M = Math.min(W, H);
  const up = Math.max(H * 0.8, W * 1.1); // how far above the screen its rows fan out from
  const side = W / 2 + pad;
  const sag = (y) => up + y - Math.sqrt((up + y) ** 2 - side ** 2); // how much higher a row is at its ends
  const rows = [];
  let y = M * 0.07; // where the row's tips are, in the middle of the screen
  for (;;) {
    const t = y / H;
    const kind = t < 0.42 ? 'small' : t < 0.69 ? 'middle' : 'long';
    const len =
      M * (kind === 'small' ? 0.19 + t * 0.12 : kind === 'middle' ? 0.3 + t * 0.12 : 0.5 + t * 0.14);
    const s = len / 100;
    const { half, slim } = FEATHERS[kind];
    const across = up + y - len * 0.3; // (how far from that point its feathers are side by side)
    const step = (half * (1 + slim) * s * (kind === 'long' ? 0.74 : 0.8)) / across; // the turn from one to the next
    const n = Math.ceil(Math.asin(side / (up + y - len)) / step) + 1;
    const list = [];
    for (let i = -n; i <= n; i++) {
      const a = (i + (rows.length % 2) / 2 + between(r, -0.12, 0.12)) * step;
      const base = up + y - len + between(r, -0.03, 0.03) * len;
      list.push([
        W / 2 + Math.sin(a) * base,
        Math.cos(a) * base - up,
        (-a * 180) / Math.PI + between(r, -4, 4),
        s * between(r, 0.95, 1.06),
        Math.floor(r() * 3),
      ]);
    }
    rows.push({ kind, len, list });
    if (y - len * 0.5 - sag(y) > H) return rows;
    y += len * (kind === 'small' ? 0.38 : kind === 'middle' ? 0.33 : 0.34);
  }
}

/**
 * The wing in three bands, one for each kind of feather, over a place W x H
 * px. Each is painted as one picture, so a phone has only three big layers to
 * move and keep in memory (too many made it drop parts of the game from the
 * screen), and sways from its top, a little behind the one above, like a
 * breeze. Bottom rows come first, so each row's tips lie over the bases of the
 * row below; the bottom band comes first for the same reason.
 * Gives { pad, bands: [{ kind, k, top, height, rows }] }: the rows as in
 * wingRows, measured from the band's own corner; the bands begin `pad` px to
 * the left of the place and end as far to its right, so that their swaying
 * never shows an edge.
 */
function wingBands(r, W, H) {
  const M = Math.min(W, H);
  const pad = Math.max(24, M * 0.07);
  const all = wingRows(r, W, H, pad);
  const bands = ['long', 'middle', 'small'].map((kind, k) => {
    const rows = all.filter((row) => row.kind === kind).reverse();
    const ys = rows.flatMap((row) => row.list.map((f) => f[1]));
    const top = Math.max(-M * 0.1, Math.min(...ys) - M * 0.02);
    const bottom = Math.min(H + M * 0.03, Math.max(...ys) + Math.max(...rows.map((row) => row.len)) * 1.2);
    return {
      kind,
      k,
      top,
      height: bottom - top,
      rows: rows.map((row) => ({
        kind,
        len: row.len,
        list: row.list.map(([x, y, ...rest]) => [x + pad, y - top, ...rest]),
      })),
    };
  });
  return { pad, bands };
}

/**
 * Golden light running down a wing row by row, on the tips of its feathers
 * (the part of each that shows: the next one lies over its right side). Gives
 * the light for each of its bands, one layer a row, as big as the row.
 * times: [when it starts (s), how strong it is] for each time it runs down.
 */
function wingLight(bands, times, cls = 'bg-lit') {
  const count = bands.reduce((n, band) => n + band.rows.length, 0);
  let row = count; // (the rows go from the bottom of the wing up)
  return bands.map((band) =>
    band.rows
      .map(({ kind, len, list }) => {
        row--;
        const { half, slim, tip } = FEATHERS[kind];
        const [xs, ys] = [list.map((f) => f[0]), list.map((f) => f[1])];
        const [x0, y0] = [Math.min(...xs), Math.min(...ys)];
        let glow = '';
        let edge = '';
        for (const [x, y, turn, s] of list) {
          const angle = (turn * Math.PI) / 180;
          const [cos, sin] = [Math.cos(angle) * s, Math.sin(angle) * s];
          /** Points round the feather's tip: at these angles, `k` of the way out to its edge. */
          const round = (angles, k) =>
            angles.map((a) => {
              const c = Math.cos((a * Math.PI) / 180);
              const u = half * c * k * (c > 0 ? 1 : slim);
              const v = tip + (100 - tip) * Math.sin((a * Math.PI) / 180) * k;
              return [x + u * cos - v * sin, y + u * sin + v * cos];
            });
          const outer = round([42, 64, 86, 108, 130, 152, 174], 1);
          const back = [152, 130, 108, 86, 64];
          glow += `M${throughPoints([...outer, ...round(back, 0.6), outer[0]])}Z`;
          edge += `M${throughPoints([...outer, ...round(back, 0.84), outer[0]])}Z`;
        }
        const box = [
          x0 - len * 0.35,
          y0 + len * 0.4,
          Math.max(...xs) - x0 + len * 0.7,
          Math.max(...ys) - y0 + len * 0.72,
        ].map(fx);
        const inner = `<path d="${glow}" style="fill:#ffe08a;fill-opacity:.5"/><path d="${edge}" style="fill:#fff6d2"/>`;
        return times
          .map(([t, o]) =>
            sprite(cls, ...box, box.join(' '), inner, {
              '--t': `${fx(t + (row / count) * 1.4)}s`,
              '--o': o,
              '--dur': '0.8s',
            })
          )
          .join('');
      })
      .join('')
  );
}

/** How wide the golden bird is in a win on a screen W x H px. */
const birdSize = (W, H) => Math.min(W * 1.15, Math.min(W, H) * 1.25);
/** The bird (goldenBird's HTML), `size` px wide, sweeping up over a place W x H px from its bottom left. */
const soaringBird = (W, H, size, bird) =>
  el(
    'bx-soar',
    {
      width: `${fx(size)}px`,
      height: `${fx((size * 170) / 270)}px`,
      '--x0': `${fx(-size * 0.45)}px`,
      '--y0': `${fx(H + size * 0.2)}px`,
      '--x1': `${fx(W * 0.5 - size * 0.42)}px`,
      '--y1': `${fx(H * 0.42 - size * 0.31)}px`,
      '--x2': `${fx(W - size * 0.3)}px`,
      '--y2': `${fx(-size)}px`,
    },
    bird
  );
/** A loose feather (its picture) bursting out of the middle, then floating down. */
function puffOut(r, picture) {
  const a = r() * Math.PI * 2;
  const far = between(r, 14, 55);
  const size = between(r, 14, 24);
  const r0 = between(r, -180, 180);
  return el(
    'bx-puff',
    {
      width: `${fx(size * 0.597)}vmin`, // (the picture's shape: STAMP in js/painting.js)
      height: `${fx(size)}vmin`,
      margin: `${fx(-size / 2)}vmin 0 0 ${fx(-size * 0.3)}vmin`,
      '--x': `${fx(Math.cos(a) * far)}vmin`,
      '--y': `${fx(Math.sin(a) * far)}vmin`,
      '--r0': deg(r0),
      '--r1': deg(r0 + between(r, -160, 160)),
      '--fall': `${fx(between(r, 25, 45))}vh`,
      '--t': `${fx(0.75 + r() * 0.35)}s`,
      '--d': `${fx(between(r, 2.3, 3))}s`,
    },
    picture
  );
}

// ---------------- Meadow, Swamp and Alleycat pieces ----------------

let cloudIds = 0; // ids for clip paths, unique on the page
/**
 * A cumulus cloud (viewBox 0 0 100 60): a dome of puffs with a flat bottom,
 * shaded in three tones — blue-grey underneath, then pale, then white on top —
 * each tone following the puffs' outline.
 */
function flatCloud(r) {
  const id = `bx-cloudclip${++cloudIds}`;
  // puffs along a dome: big ones in the middle, small at the ends, all
  // overlapping so the outline is one soft lumpy curve
  const puffs = [];
  const n = 11 + Math.floor(r() * 4);
  const lean = between(r, -0.15, 0.15);
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const dome = Math.pow(
      Math.sin(Math.min(Math.max(t + lean * Math.sin(t * Math.PI), 0), 1) * Math.PI),
      0.8
    );
    const rad = 5 + dome * between(r, 11, 17);
    puffs.push([6 + t * 88 + between(r, -2, 2), 52 - rad * 0.85 - dome * between(r, 4, 9), rad]);
  }
  // a second, smaller dome or two on top
  for (let i = 0; i < 2; i++) {
    if (r() < 0.4) continue;
    puffs.push([between(r, 30, 70), between(r, 14, 22), between(r, 9, 13)]);
  }
  // every puff, moved by dx,dy and scaled by k (one tone of the cloud)
  const shape = (dx, dy, k) =>
    puffs.map(([x, y, rad]) => `<circle cx="${fx(x + dx)}" cy="${fx(y + dy)}" r="${fx(rad * k)}"/>`).join('');
  return (
    // (only the foot is cut off: the puffs may reach past the box's other sides)
    `<svg viewBox="0 0 100 60"><defs><clipPath id="${id}"><rect x="-20" y="-20" width="140" height="71"/></clipPath></defs>` +
    `<g clip-path="url(#${id})"><g style="fill:#b7d2ee">${shape(0, 0, 1)}</g>` +
    `<g style="fill:#e3effb">${shape(-0.5, -3.5, 0.97)}</g>` +
    `<g style="fill:#ffffff">${shape(-1.5, -6, 0.86)}</g></g></svg>`
  );
}
/** A long thin wisp of cloud (viewBox 0 0 100 10). */
function wisp(r) {
  let g = '';
  for (let i = 0; i < 3; i++) {
    g += `<ellipse cx="${fx(between(r, 35, 65))}" cy="${fx(4 + i * 1.6)}" rx="${fx(between(r, 25, 48))}" ry="${fx(between(r, 1.2, 2))}" style="fill:#fff;fill-opacity:${fx(between(r, 0.45, 0.8))}"/>`;
  }
  return `<svg viewBox="0 0 100 10" preserveAspectRatio="none">${g}</svg>`;
}

/** A lily pad about (0, 0), 96 across, `flat` as deep as it's wide, its notch beginning at angle `a` (radians). */
function lilyPad(a, flat) {
  /** The pad's edge at an angle, squashed as it's seen at a slant. */
  const pt = (t) => `${fx(Math.cos(t) * 48)} ${fx(Math.sin(t) * 48 * flat)}`;
  const end = a + 0.45;
  let veins = '';
  for (let k = 1; k < 8; k++) veins += `M0 0L${pt(end + k * 0.72)}`;
  return (
    `<ellipse cy="${fx(6 * flat)}" rx="50" ry="${fx(50 * flat)}" style="fill:#000;fill-opacity:.25"/>` +
    `<path d="M0 0L${pt(a)}A48 ${fx(48 * flat)} 0 1 0 ${pt(end)}Z" style="fill:color-mix(in srgb, var(--accent) 55%, #1f3027);stroke:color-mix(in srgb, var(--accent) 85%, #fff);stroke-width:1.2;stroke-opacity:.6"/>` +
    `<path d="${veins}" style="stroke:#1f3027;stroke-opacity:.35;stroke-width:1"/>`
  );
}
// A water lily in flower, sitting on (0, 0), 30 tall: petals behind, then in front, and its golden heart.
const WATER_LILY = (() => {
  /** Petals at these angles, each `l` long, in one colour. */
  const petals = (list, l, c) =>
    list
      .map(
        (a) =>
          `<path d="M0 0C${fx(-l * 0.24)} ${fx(-l * 0.36)} ${fx(-l * 0.18)} ${fx(-l * 0.76)} 0 ${-l}C${fx(l * 0.18)} ${fx(-l * 0.76)} ${fx(l * 0.24)} ${fx(-l * 0.36)} 0 0Z" transform="rotate(${a})" style="fill:${c}"/>`
      )
      .join('');
  return (
    petals([-72, 72], 19, '#d9729c') +
    petals([-46, 46], 24, 'var(--accent-2)') +
    petals([-22, 22], 28, '#f7b3cd') +
    petals([0], 30, '#fdeef4') +
    petals([-58, 58], 14, '#f9c6da') +
    petals([-24, 24], 15, '#fde0ea') +
    `<ellipse cy="-4" rx="4.6" ry="3.4" style="fill:#ffd84a"/><path d="M-3 -5V-8M0 -6V-10M3 -5V-8" style="stroke:#ffe88a;stroke-width:1.3;stroke-linecap:round"/>`
  );
})();
// A frog sitting on (0, 0) facing us, 60 across and 40 tall. Its throat, which swells as it breathes, is drawn by itself.
const FROG = (() => {
  /** A piece and its mirror image. */
  const both = (inner) => `${inner}<g transform="scale(-1 1)">${inner}</g>`;
  return (
    '<ellipse cy="1" rx="27" ry="4" style="fill:#10180f;fill-opacity:.35"/>' +
    both(
      '<path d="M12 0C10 -7 12 -16 19 -18C27 -18 30 -9 27 -3C31 -2 33 0 32 1.6C27 1 26 2 23 1.4C19 2.4 14 2 12 0Z" style="fill:#5c9a43"/><path d="M15 -3C17 -10 21 -13 25 -12" style="fill:none;stroke:#3f7331;stroke-width:1.6;stroke-linecap:round"/>'
    ) +
    '<path d="M-15 0C-19 -14 -14 -27 0 -27C14 -27 19 -14 15 0Q0 2.6 -15 0Z" style="fill:#6fb04f"/><path d="M-9.6 .8C-13 -9 -8.6 -18 0 -18C8.6 -18 13 -9 9.6 .8Q0 2 -9.6 .8Z" style="fill:#d9e8a8"/>' +
    both(
      '<path d="M5 1.4C3.6 -4 5 -9 8.4 -11C11.6 -9 11 -4 10 -.6L13 1.6L10.4 1.8L10.6 3.8L8 2.4L6.4 4.2L5.6 2.2L3 2.8Z" style="fill:#7dbd59"/>'
    ) +
    '<path d="M-17.4 -20C-18 -29 -9 -33.4 0 -33.4C9 -33.4 18 -29 17.4 -20C16.8 -12.6 8 -10.4 0 -10.4C-8 -10.4 -16.8 -12.6 -17.4 -20Z" style="fill:#7dbd59"/>' +
    both(
      '<circle cx="9.4" cy="-32.6" r="6.2" style="fill:#7dbd59"/><circle cx="9.6" cy="-33" r="4.5" style="fill:#f4d65c"/><ellipse cx="9.4" cy="-32.8" rx="3" ry="1.9" style="fill:#20230f"/><circle cx="10.8" cy="-34.4" r="1" style="fill:#fff"/><circle cx="2.2" cy="-24.4" r=".7" style="fill:#3f7331"/><circle cx="13.6" cy="-17.6" r="2" style="fill:#e8a28c;fill-opacity:.55"/>'
    ) +
    '<path d="M-13 -21Q0 -13.4 13 -21" style="fill:none;stroke:#3f7331;stroke-width:1.5;stroke-linecap:round"/><path d="M-3 -30.6q3 -1.6 6 0M-6.6 -5.6h.01M7.4 -23.4h.01" style="fill:none;stroke:#5c9a43;stroke-width:1.8;stroke-linecap:round"/>'
  );
})();
const FROG_THROAT =
  '<path d="M-7.6 -15.4Q0 -11.6 7.6 -15.4C7 -10.4 3.6 -8.6 0 -8.6C-3.6 -8.6 -7 -10.4 -7.6 -15.4Z" style="fill:#eef5c8"/>';
// The frog in mid-leap, going right, in a 60 x 34 box about (0, 0).
const FROG_LEAP =
  '<path d="M-10 3C-17 0 -21 5 -27 10C-29 11.4 -30 13 -29 14.4L-25.6 13C-20 10 -14 10.6 -8 8Z" style="fill:#5c9a43"/><path d="M-8 -1C-15 -5 -20 -1 -25.6 3.6C-28 5 -29 6.6 -28 8L-24 6.6C-18.6 3.6 -13 5.4 -6 4Z" style="fill:#6fb04f"/>' +
  '<path d="M-12 1C-10 -9 2 -14 14 -12C22 -10.6 26 -6 25 -2C22 6 8 11 -2 9.6C-9 8.6 -13 6 -12 1Z" style="fill:#7dbd59"/><path d="M-6 7C2 3 14 3.6 24 -1C21 6 8 11 -2 9.6C-4 9.2 -5.4 8.4 -6 7Z" style="fill:#d9e8a8"/>' +
  '<path d="M8 5C12 9 17 10 22 8.6L27 9.6L25.4 11.2L27.6 13.4L24 13C17 14.6 9 13 4 8Z" style="fill:#6fb04f"/><circle cx="15.6" cy="-11.6" r="5" style="fill:#7dbd59"/><circle cx="16.2" cy="-12" r="3.6" style="fill:#f4d65c"/><ellipse cx="16.8" cy="-12" rx="2.2" ry="1.6" style="fill:#20230f"/><path d="M25 -3.4Q19 .4 13.4 -1" style="fill:none;stroke:#3f7331;stroke-width:1.2;stroke-linecap:round"/>';
/** Reeds and cattails growing along the bottom of a box rw x rh, thickest at its left edge (side 0) or its right one (side 1). */
function cattails(r, rw, rh, side) {
  let reeds = '';
  for (let i = 0; i < 16; i++) {
    const x = side ? rw - Math.pow(r(), 1.6) * rw : Math.pow(r(), 1.6) * rw;
    const bh = rh * between(r, 0.4, 1);
    const lean = between(r, -16, 16);
    reeds += `<path d="M${fx(x - 2.5)} ${fx(rh)}Q${fx(x + lean * 0.3)} ${fx(rh - bh * 0.6)} ${fx(x + lean)} ${fx(rh - bh)}Q${fx(x + 1)} ${fx(rh - bh * 0.5)} ${fx(x + 2.5)} ${fx(rh)}Z" style="fill:${i % 3 ? '#2b4630' : '#3c5c3c'}"/>`;
    if (i % 4 === 0) {
      const cx = x + lean * 0.55;
      const cy = rh - bh * 0.72;
      reeds += `<path d="M${fx(x)} ${fx(rh)}Q${fx(x + lean * 0.2)} ${fx(cy + 20)} ${fx(cx)} ${fx(cy - 16)}" style="fill:none;stroke:#3c5c3c;stroke-width:2"/><rect x="${fx(cx - 3.5)}" y="${fx(cy)}" width="7" height="${fx(rh * 0.09)}" rx="3.5" style="fill:#5b3b24"/>`;
    }
  }
  return reeds;
}

/** A soft irregular blob (for leaves and foliage), as a closed path. */
function blob(r, cx, cy, rx, ry, n = 12, jitter = 0.25) {
  const pts = [];
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2;
    const j = 1 - jitter + r() * jitter * 2;
    pts.push([cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j]);
  }
  // the midpoint between point i and the next (the curve passes through these)
  const mid = (i) => {
    const [x1, y1] = pts[i % n];
    const [x2, y2] = pts[(i + 1) % n];
    return [(x1 + x2) / 2, (y1 + y2) / 2];
  };
  let d = `M${fx(mid(0)[0])} ${fx(mid(0)[1])}`;
  for (let i = 1; i <= n; i++)
    d += `Q${fx(pts[i % n][0])} ${fx(pts[i % n][1])} ${fx(mid(i)[0])} ${fx(mid(i)[1])}`;
  return d + 'Z';
}

/**
 * A bald cypress standing in water (px, base at y0): a buttressed trunk,
 * crooked branches holding flat clumps of feathery foliage, Spanish moss
 * hanging in drapes, and a few knees poking out of the water.
 */
function cypress(r, x, y0, s, color, moss) {
  const lean = between(r, -6, 6) * s;
  const H = 150 * s;
  const at = (t) => x + lean * t * t; // the trunk's middle at height t (0..1)
  let L = '';
  let R = '';
  for (let k = 0; k <= 12; k++) {
    const t = k / 12;
    // wide flared base narrowing fast, then a slow taper
    const w = (2.2 + 9 * Math.pow(1 - Math.min(t * 4, 1), 2) + 1.8 * (1 - t)) * s;
    const y = y0 - t * H;
    L += `${k ? 'L' : 'M'}${fx(at(t) - w)} ${fx(y)}`;
    R = `L${fx(at(t) + w)} ${fx(y)}` + R;
  }
  let g = `<path d="${L}${R}Z"/>`;
  // knees around the base
  for (let k = 0; k < 4; k++) {
    const kx = x + between(r, -26, 26) * s;
    const kh = between(r, 3, 7) * s;
    g += `<path d="M${fx(kx - 2.2 * s)} ${fx(y0)}L${fx(kx)} ${fx(y0 - kh)}L${fx(kx + 2.2 * s)} ${fx(y0)}Z"/>`;
  }
  let branches = '';
  let leaves = '';
  let drapes = '';
  const nb = 6 + Math.floor(r() * 3);
  for (let b = 0; b < nb; b++) {
    const t = 0.42 + (b / nb) * 0.55;
    const side = b % 2 ? 1 : -1;
    const bx = at(t);
    const by = y0 - t * H;
    const len = between(r, 14, 30) * s * (1.15 - t * 0.5);
    const ex = bx + side * len;
    const ey = by - between(r, 4, 12) * s;
    branches += `M${fx(bx)} ${fx(by)}Q${fx(bx + side * len * 0.5)} ${fx(by - 2 * s)} ${fx(ex)} ${fx(ey)}`;
    // a clump of foliage on the branch: flat on top, ragged
    const cx = bx + side * len * 0.75;
    for (let k = 0; k < 3; k++) {
      const lx = cx + between(r, -8, 8) * s;
      const ly = ey + between(r, -5, 2) * s;
      const rx = between(r, 9, 15) * s;
      leaves += blob(r, lx, ly, rx, rx * 0.42, 12, 0.3);
      // moss hanging from it in thin wavy strands
      const strands = Math.floor(between(r, 0, 4));
      for (let m = 0; m < strands; m++) {
        const mx = lx + between(r, -rx * 0.7, rx * 0.7);
        const my = ly + rx * 0.2;
        const ml = between(r, 6, 34) * s;
        const wv = between(r, 0.8, 2) * s * (r() < 0.5 ? -1 : 1);
        drapes += `M${fx(mx)} ${fx(my)}q${fx(wv)} ${fx(ml / 4)} 0 ${fx(ml / 2)}t0 ${fx(ml / 2)}`;
      }
    }
  }
  // a crown at the top
  leaves += blob(r, at(1), y0 - H - 2 * s, 14 * s, 6 * s, 12, 0.3);
  return (
    `<g style="fill:${color}">${g}<path d="${leaves}"/></g>` +
    `<path d="${branches}" style="fill:none;stroke:${color};stroke-width:${fx(2.4 * s)};stroke-linecap:round"/>` +
    `<path d="${drapes}" style="fill:none;stroke:${moss};stroke-width:${fx(1.3 * s)};stroke-linecap:round"/>`
  );
}

const MEADOW_PETALS = ['#ffffff', '#f0563f', '#ffe04a', '#6f97ee', '#f7a8c8', '#cdb0f5'];

/** A butterfly (viewBox -10..10) with wings of colour c, darker at their edges (edge); they flap by squashing sideways. */
export function butterfly(c, edge) {
  const upper = 'M0 -1C-3.4 -8.4 -9.6 -8.6 -9.3 -3.6C-9.1 0.4 -3.6 1.2 0 0Z';
  const lower = 'M0 0C-3 0.6 -7.4 2.6 -6.2 6.2C-5 9 -1.4 5.4 0 1Z';
  // (one side drawn, then again the other way round)
  const side =
    `<path d="${lower}" style="fill:${edge}"/><path d="M-0.6 0.9C-2.8 1.4 -6 3 -5.2 5.7C-4.3 7.6 -1.7 4.8 -0.6 1.8Z" style="fill:${c}"/>` +
    `<path d="${upper}" style="fill:${edge}"/><path d="M-0.7 -1.3C-3.4 -7 -8.4 -7.3 -8.2 -3.6C-8 -0.6 -3.6 0.2 -0.7 -0.5Z" style="fill:${c}"/>` +
    '<circle cx="-6.3" cy="-4.3" r="1" style="fill:#fff;fill-opacity:.75"/><circle cx="-4" cy="4.6" r=".8" style="fill:#fff;fill-opacity:.75"/>';
  return (
    `<svg viewBox="-10 -10 20 20"><g>${side}</g><g transform="scale(-1 1)">${side}</g>` +
    '<path d="M0 -2.8V4.4" style="stroke:#3a2a1a;stroke-width:1.3;stroke-linecap:round"/><path d="M0 -3.2Q-0.6 -5.6 -2.2 -6.6M0 -3.2Q0.6 -5.6 2.200 -6.6" style="stroke:#3a2a1a;stroke-width:.35;stroke-linecap:round"/></svg>'
  );
}
const BUTTERFLIES = [
  ['#ffb02e', '#d9741a'],
  ['#ffffff', '#b9c6e8'],
  ['#f79ac8', '#cf5594'],
  ['#7fb4f5', '#3f6fc9'],
];

/** A tuft of grass standing on (x, y), about 5 * s tall, as path data. */
const grassTuft = (x, y, s) =>
  `M${fx(x - 2 * s)} ${fx(y)}l${fx(1.5 * s)} ${fx(-4 * s)} ${fx(0.6 * s)} ${fx(3.4 * s)} ${fx(1.4 * s)} ${fx(-5 * s)} ${fx(0.6 * s)} ${fx(4.4 * s)} ${fx(1.6 * s)} ${fx(-3.6 * s)} ${fx(0.4 * s)} ${fx(4.4 * s)}Z`;

/** The petals of a little flower in the grass with its middle at (x, y), about 3.5 * s across, as path data: five, or only a dot when it's far off. */
function smallPetals(x, y, s) {
  if (s < 1.8) return oval(x, y, s, s);
  let d = '';
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2;
    d += oval(x + Math.cos(a) * s, y + Math.sin(a) * s * 0.8, s * 0.75, s * 0.75);
  }
  return d;
}

/**
 * A meadow's grass and flowers: tufts and flowers are lists of [x, y, s,
 * color], measured as for grassTuft and smallPetals. There can be thousands,
 * so all those of one color in the same stretch of the meadow are one path:
 * only a few dozen elements. (In stretches, because a path that crosses the
 * whole screen is slow to paint.)
 */
function meadowPaths(tufts, flowers, H) {
  const DEEP = 160; // how tall a stretch is, in px
  /** Add d, something at the height y, to the path in `paths` for its color there. */
  const add = (paths, y, color, d) => {
    const key = `${Math.floor(Math.min(y, H) / DEEP)} ${color}`;
    paths.set(key, (paths.get(key) ?? '') + d);
  };
  /** Those paths as elements, the far ones first. */
  const drawn = (paths, look = '') =>
    [...paths]
      .sort(([a], [b]) => parseInt(a, 10) - parseInt(b, 10))
      .map(([key, d]) => `<path d="${d}" style="fill:${key.split(' ')[1]}${look}"/>`)
      .join('');
  const [grass, petals, middles] = [new Map(), new Map(), new Map()];
  for (const [x, y, s, color] of tufts) add(grass, y, color, grassTuft(x, y, s));
  for (const [x, y, s, color] of flowers) {
    add(petals, y, color, smallPetals(x, y, s));
    if (s >= 1.8) add(middles, y, '#ffcf3a', oval(x, y, s * 0.6, s * 0.6));
  }
  return drawn(grass, ';fill-opacity:.7') + drawn(petals) + drawn(middles);
}

/** `n` blades of tall grass growing up from the foot of a box `gw` by `gh` px. */
function tallGrass(r, gw, gh, n) {
  let blades = '';
  for (let i = 0; i < n; i++) {
    const x = r() * gw;
    const bh = gh * between(r, 0.35, 1);
    const lean = between(r, -gh * 0.12, gh * 0.12);
    blades += `<path d="M${fx(x - 3)} ${fx(gh)}Q${fx(x + lean * 0.4 - 1.2)} ${fx(gh - bh * 0.5)} ${fx(x + lean)} ${fx(gh - bh)}Q${fx(x + lean * 0.4 + 2)} ${fx(gh - bh * 0.5)} ${fx(x + 3)} ${fx(gh)}Z" style="fill:${r() < 0.5 ? '#4f9a35' : '#7cc24a'}"/>`;
  }
  return blades;
}

// The meadow's tall flowers. Each grows up from (0, 0), h px tall, its head
// leaning `lean` px to one side: [its stem and leaves as path data, its head].

/** A leaf from (x, y), long px long, pointing the way `a` (degrees), as path data. */
function blade(x, y, long, a, wide = 0.16) {
  const [ex, ey] = go(x, y, a, long);
  const [ax, ay] = go(x, y, a - 26, long * (0.5 + wide));
  const [bx, by] = go(x, y, a + 26, long * (0.5 + wide));
  return `M${fx(x)} ${fx(y)}Q${fx(ax)} ${fx(ay)} ${fx(ex)} ${fx(ey)}Q${fx(bx)} ${fx(by)} ${fx(x)} ${fx(y)}Z`;
}
/** A bent stem from (0, 0) to its head at (lean, -h), as path data. */
const bentStem = (h, lean) => `M0 0Q${fx(lean * 0.1)} ${fx(-h * 0.6)} ${fx(lean)} ${fx(-h)}`;

/** An ox-eye daisy: long white petals round a gold heart. q: how big its head is across. */
function daisy(r, h, lean, q) {
  const turn = r() * 24;
  const tilt = between(r, 0.72, 0.95); // (seen a little from the side)
  let [petals, under] = ['', ''];
  for (let k = 0; k < 15; k++) {
    const a = turn + k * 24;
    const [x, y] = go(0, 0, a, q * 0.33);
    under += oval(...go(0, 0, a + 12, q * 0.32), q * 0.075, q * 0.19, a + 12);
    petals += oval(x, y, q * 0.075, q * 0.2, a);
  }
  return [
    blade(0, -h * 0.02, h * 0.34, -38) +
      blade(0, -h * 0.04, h * 0.3, 42) +
      blade(lean * 0.2, -h * 0.4, h * 0.14, 50),
    `<g transform="translate(${fx(lean)} ${fx(-h)}) scale(1 ${fx(tilt)})"><path d="${under}" style="fill:#dfe6ee"/><path d="${petals}" style="fill:#fff"/><circle r="${fx(q * 0.17)}" style="fill:#e9a21f"/><circle cx="${fx(-q * 0.03)}" cy="${fx(-q * 0.035)}" r="${fx(q * 0.12)}" style="fill:#ffd23e"/></g>`,
  ];
}

/** A red poppy, its four wide petals open, with a dark heart. */
function poppy(r, h, lean, q) {
  const s = q / 40;
  return [
    blade(0, 0, h * 0.3, -50, 0.05) + blade(0, 0, h * 0.34, -20, 0.05) + blade(0, 0, h * 0.3, 34, 0.05),
    `<g transform="translate(${fx(lean)} ${fx(-h)}) rotate(${fx(between(r, -12, 12))}) scale(${fx(s * 100) / 100})">` +
      '<path d="M-3-3C-20-22 4-26 13-16C21-8 10 1 0 2Z" style="fill:#d53a2c"/><path d="M-20-8C-24 4-14 15 0 11C14 15 24 4 20-8C12-2 6 0 0 0C-6 0-12-2-20-8Z" style="fill:#f0563f"/><path d="M-20-8C-19-17-9-21-1-15C-5-9-7-4-7-1C-12-2-16-4-20-8Z" style="fill:#ee4d38"/><path d="M-12 8C-6 4-2 6 0 11C-5 13-9 12-12 8ZM20-8C18 0 12 5 4 6C10 8 17 5 20-8Z" style="fill:#c92f24;fill-opacity:.55"/>' +
      '<path d="M-6-1C-6-6 6-6 6-1C5 4-5 4-6-1Z" style="fill:#3b1d2a"/><path d="M-4-2q4-2.500 8 0" style="fill:none;stroke:#8fae58;stroke-width:1.600;stroke-linecap:round"/></g>',
  ];
}

/** A cornflower: ragged blue florets round a violet heart, on a scaly cup. */
function cornflower(r, h, lean, q) {
  let florets = '';
  for (let k = 0; k < 11; k++) {
    const a = -100 + k * 20;
    const [x, y] = [0, 0];
    const long = q * between(r, 0.46, 0.56);
    const [p, c, e] = [go(x, y, a - 13, long), go(x, y, a, long * 0.8), go(x, y, a + 13, long)];
    florets += `M0 0L${p.map(fx).join(' ')}L${c.map(fx).join(' ')}L${go(x, y, a, long * 1.06)
      .map(fx)
      .join(' ')}L${c.map(fx).join(' ')}L${e.map(fx).join(' ')}Z`;
  }
  return [
    blade(0, 0, h * 0.36, -30, 0.04) +
      blade(0, 0, h * 0.3, 26, 0.04) +
      blade(lean * 0.3, -h * 0.5, h * 0.2, 36, 0.03),
    `<g transform="translate(${fx(lean)} ${fx(-h)})"><path d="${oval(0, q * 0.16, q * 0.13, q * 0.18)}" style="fill:#5c8a3f"/><path d="${florets}" style="fill:#4f7fe0;stroke:#4f7fe0;stroke-width:${fx(q * 0.05)};stroke-linejoin:round"/><path d="${oval(0, -q * 0.08, q * 0.17, q * 0.13)}" style="fill:#7b57c9"/><path d="M${fx(-q * 0.1)} ${fx(-q * 0.14)}v${fx(-q * 0.1)}M0 ${fx(-q * 0.16)}v${fx(-q * 0.12)}M${fx(q * 0.1)} ${fx(-q * 0.14)}v${fx(-q * 0.1)}" style="stroke:#5a3aa8;stroke-width:${fx(q * 0.04)};stroke-linecap:round"/></g>`,
  ];
}

/** Buttercups: three small gold cups on a branching stem. */
function buttercups(r, h, lean, q) {
  let heads = '';
  let twigs = '';
  for (const [dx, up, k] of [
    [0, 1, 1],
    [-0.24, 0.8, 0.85],
    [0.22, 0.86, 0.8],
  ]) {
    const [x, y, s] = [lean * up + h * dx, -h * up, q * k];
    if (dx) twigs += `M${fx(lean * 0.5)} ${fx(-h * 0.5)}Q${fx(x * 0.9)} ${fx(-h * 0.6)} ${fx(x)} ${fx(y)}`;
    heads += `<g transform="translate(${fx(x)} ${fx(y)}) scale(${fx(s)})"><path d="M-.5-.2C-.44.2-.2.34 0 .34C.2.34 .44.2 .5-.2C.38-.4 .24-.34 .16-.24C.1-.42-.1-.42-.16-.24C-.24-.34-.38-.4-.5-.2Z" style="fill:#f7b90f"/><path d="M-.5-.2C-.38-.4-.24-.34-.16-.24C-.1-.42 .1-.42 .16-.24C.24-.34 .38-.4 .5-.2C.3-.06-.3-.06-.5-.2Z" style="fill:#ffe04a"/></g>`;
  }
  return [blade(0, 0, h * 0.3, -44, 0.2) + blade(0, 0, h * 0.28, 40, 0.2), heads, twigs];
}

/** A foxglove: bells hanging down one side of a tall spike, big ones at the foot of it and buds at the top. */
function foxglove(r, h, lean, q) {
  let bells = '';
  for (let k = 9; k >= 0; k--) {
    const t = 0.42 + k * 0.06;
    const [x, y] = [lean * t * t, -h * t];
    const s = (q / 20) * (1 - k * 0.075);
    const side = k % 2 ? 1 : -1;
    bells += `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${side * -34}) scale(${fx(s)})">${k > 7 ? '<ellipse cy="5" rx="3" ry="5" style="fill:#c9e09a"/>' : '<path d="M-4 0C-6 6-7 12-9 17C-6 20 6 20 9 17C7 12 6 6 4 0C2-2-2-2-4 0Z" style="fill:#d86fb5"/><path d="M-4 0C-6 6-7 12-9 17C-7 18-5 18.500-3 18.800C-3 12-2 6-1-1C-2-1-3-.8-4 0Z" style="fill:#ee9ad0"/><path d="M-9 17C-6 14 6 14 9 17C6 20-6 20-9 17Z" style="fill:#fbe3f1"/><circle cx="-2" cy="16.800" r="1" style="fill:#a83f86"/><circle cx="2.500" cy="17.200" r=".9" style="fill:#a83f86"/>'}</g>`;
  }
  return [
    blade(0, 0, h * 0.34, -58, 0.3) +
      blade(0, 0, h * 0.36, -22, 0.3) +
      blade(0, 0, h * 0.34, 28, 0.3) +
      blade(0, 0, h * 0.3, 62, 0.3),
    bells,
  ];
}

/** Red clover: a round pink head over three-part leaves. */
function clover(r, h, lean, q) {
  let florets = '';
  let tips = '';
  for (let k = 0; k < 16; k++) {
    const a = k * 137.5;
    const d = q * 0.34 * Math.sqrt((k + 0.5) / 16);
    const [x, y] = go(0, 0, a, d);
    florets += oval(x, y, q * 0.09, q * 0.17, x * (90 / q));
    if (y < q * 0.1) tips += oval(x, y - q * 0.05, q * 0.045, q * 0.1, x * (90 / q));
  }
  let leaves = '';
  for (const [y, side] of [
    [-0.3, -1],
    [-0.42, 1],
    [-0.9, 1],
  ])
    for (const a of [side * 20, side * 75, side * 130])
      leaves += oval(...go(lean * -y + side * h * 0.09, h * y, a, h * 0.055), h * 0.035, h * 0.06, a);
  return [
    leaves,
    `<g transform="translate(${fx(lean)} ${fx(-h)})"><path d="${florets}" style="fill:#d978a8"/><path d="${tips}" style="fill:#f5b3cf"/></g>`,
  ];
}

/** A dandelion clock: a round puff of seeds round a small heart. */
function dandelionClock(r, h, lean, q) {
  let rays = '';
  let ends = '';
  for (let k = 0; k < 26; k++) {
    const a = k * 137.5;
    const d = q * 0.5 * (0.62 + 0.38 * ((k % 5) / 4));
    const [x, y] = go(0, 0, a, d);
    rays += `M0 0L${fx(x)} ${fx(y)}`;
    for (const b of [-46, 0, 46]) {
      const [ex, ey] = go(x, y, a + b, q * 0.075);
      ends += `M${fx(x)} ${fx(y)}L${fx(ex)} ${fx(ey)}`;
    }
  }
  return [
    blade(0, 0, h * 0.3, -60, 0.14) + blade(0, 0, h * 0.3, 58, 0.14),
    `<g transform="translate(${fx(lean)} ${fx(-h)})"><circle r="${fx(q * 0.5)}" style="fill:#fff;fill-opacity:.38"/><path d="${rays}" style="stroke:#fff;stroke-opacity:.75;stroke-width:${fx(Math.max(0.5, q * 0.012))}"/><path d="${ends}" style="stroke:#fff;stroke-width:${fx(Math.max(0.6, q * 0.018))};stroke-linecap:round"/><circle r="${fx(q * 0.075)}" style="fill:#c9a86a"/></g>`,
  ];
}

/** A stalk of grass in seed: a feathery head on a thin stem. */
function seedHead(r, h, lean, q) {
  let grains = '';
  for (let k = 0; k < 13; k++) {
    const t = 1 - k * 0.026;
    const side = k % 2 ? 1 : -1;
    grains += oval(
      lean * t * t + side * q * 0.05 * (1 + k * 0.05),
      -h * t,
      q * 0.035,
      q * 0.1,
      side * 24 + lean * 0.2
    );
  }
  return [
    blade(0, 0, h * 0.5, -14, 0.02) + blade(0, 0, h * 0.44, 18, 0.02),
    `<path d="${grains}" style="fill:#d8c37a"/>`,
  ];
}

/**
 * Tall flowers growing together about (0, 0): `list` holds [the kind (one of
 * the functions above), how far across its foot is, how tall, how far it
 * leans, how big its head is], in parts of `size`, from the back to the front.
 */
function wildflowers(r, size, list) {
  let h = '';
  for (const [kind, x, tall, lean, q] of list) {
    const [leaves, head, twigs = ''] = kind(r, size * tall, size * lean, size * q);
    h += `<g transform="translate(${fx(size * x)} 0)"><path d="${leaves}" style="fill:#5f9d3c"/><path d="${bentStem(size * tall, size * lean)}${twigs}" style="fill:none;stroke:#6fae45;stroke-width:${fx(size * 0.011)};stroke-linecap:round"/>${head}</g>`;
  }
  return h;
}

/** A cottage with a thatched roof, standing on (0, 0), about 100 across and 78 high. */
const COTTAGE = (() => {
  /** A window with its shutters, its top left at (x, y). */
  const pane = (x, y) =>
    `<path d="M${x - 3.6} ${y}h3v10h-3ZM${x + 9.6} ${y}h3v10h-3Z" style="fill:#5fa08f"/><path d="M${x} ${y}h9v10h-9Z" style="fill:#8fc6e0"/><path d="M${x} ${y}h9l-9 10Z" style="fill:#c5e6f2"/><path d="M${x} ${y}h9v10h-9ZM${x + 4.5} ${y}v10M${x} ${y + 5}h9" style="fill:none;stroke:#fff;stroke-width:1.200"/>`;
  let straw = '';
  for (let i = 0; i < 17; i++) straw += `M${fx(-33 + i * 4.2)}-53L${fx(-41 + i * 5.2)}-29`;
  let roses = '';
  for (let i = 0; i < 20; i++)
    roses += ring(
      -13 + Math.sin(i * 2.4) * 3.4 + (i > 11 ? (i - 11) * 2.1 : 0),
      -1.5 - Math.min(i, 12) * 1.9,
      1.25
    );
  let leaves = '';
  for (let i = 0; i < 16; i++)
    leaves += oval(
      -13 + Math.cos(i * 1.9) * 4 + (i > 10 ? (i - 10) * 2.4 : 0),
      -1 - Math.min(i, 11) * 2.1,
      2.6,
      1.9,
      i * 40
    );
  return (
    '<path d="M18-46V-68H28V-44Z" style="fill:#b9775f"/><path d="M24.500-46V-68H28V-44Z" style="fill:#99604e"/><path d="M16.500-70.500H29.500V-67H16.500Z" style="fill:#d49a80"/>' +
    '<path d="M-34 0V-31H34V0Z" style="fill:#fdf3df"/><path d="M12 0V-31H34V0Z" style="fill:#f0dfc2"/><path d="M-34 0V-3.500H34V0Z" style="fill:#c9b699"/>' +
    `${pane(-27, -20)}${pane(17.5, -20)}` +
    '<path d="M-5 0V-14Q0-19.500 5-14V0Z" style="fill:#5fa08f"/><path d="M-5 0V-14Q0-19.500 5-14V0" style="fill:none;stroke:#fff;stroke-width:1.200"/><circle cx="3" cy="-7" r=".8" style="fill:#f2c14e"/>' +
    '<path d="M-44-27C-40-29-35-52-30-55Q0-59 32-55C37-51 41-30 45-27C38-23.500 30-24 24-26C14-24-14-24-24-26C-30-23.500-38-23.500-44-27Z" style="fill:#d9a55e"/>' +
    `<path d="M8-57.300Q22-57 32-55C37-51 41-30 45-27C38-23.500 30-24 24-26C20-25 14-24.600 9-24.500Z" style="fill:#c48f4a"/><path d="${straw}" style="stroke:#a87738;stroke-opacity:.4;stroke-width:.8"/><path d="M-32-54.500Q0-58.500 34-54.500L35-50.500L29-48L23-50.500L17-47.500L11-50L5-47L-1-50L-7-47L-13-50L-19-47.500L-25-50.500L-31-48L-34-50.500Z" style="fill:#e9bd7c"/>` +
    // a little window in the roof
    '<path d="M-12-29V-38Q-5-46 2-38V-29Z" style="fill:#fdf3df"/><path d="M-9-29V-37H-1V-29Z" style="fill:#8fc6e0;stroke:#fff;stroke-width:1.200"/><path d="M-15-34Q-5-51 5-34L2.500-33Q-5-43-12.500-33Z" style="fill:#d9a55e"/>' +
    `<path d="${leaves}" style="fill:#6aa646"/><path d="${roses}" style="fill:#ee7a97"/>` +
    '<path d="M-46 1C-48-8-40-12-36-9C-33-14-26-11-26-5C-22-6-20-2-21 1ZM22 1C21-6 27-9 31-6C34-12 43-11 44-4C48-4 49-1 48 1Z" style="fill:#7fb858"/><path d="M-44-3a4 4 0 0 1 6-3M26-2a4 4 0 0 1 6-2M37-5a4 4 0 0 1 5 1" style="fill:none;stroke:#a8d67c;stroke-width:1.600;stroke-linecap:round"/>'
  );
})();

/** A sheep in a 44 x 32 box, facing left, its feet on the bottom: everything but its head. */
const SHEEP =
  '<path d="M13 22V31M18 23V31.500M30 22V31M35 23V31.500" style="stroke:#6b5a5e;stroke-width:2.600;stroke-linecap:round"/>' +
  '<path d="M10 20C5 19 5 12 10 11C10 6 17 4 20 7C23 3 31 3 33 7C38 6 42 11 40 15C43 19 39 24 35 23C32 27 25 26 23 24C19 27 12 25 10 20Z" style="fill:#e6dfd2"/><path d="M10 18C6.500 17 7 12 11.500 11.500C11 7 17 5.500 20.500 8.500C23 4.500 30 4.500 32.500 8.500C37 7.500 40.500 11.500 38.500 15C37 17.500 34 16.500 33 18C30 20 27 18 25 19C21 21 18 18.500 16 19.500C13 20.500 11 20 10 18Z" style="fill:#fffaf0"/><path d="M15 11q2-2 4 0M24 9.500q2-2 4 0M30 14q2-2 4 0M19 15.500q2-2 4 0" style="fill:none;stroke:#e0d8c8;stroke-width:1.100;stroke-linecap:round"/>';
/** Its head, hanging from its neck at (11, 13) in the same box, as it grazes. */
const SHEEP_HEAD =
  '<path d="M12 11C8 12 5 17 4 22C3.500 25 6.500 26.500 8.500 24.500C11 22 14 18 15 15Z" style="fill:#6b5a5e"/><path d="M9.500 13.500C7 11.500 4.500 12 3.500 13.500C5 15 7.500 15.500 9 15.500Z" style="fill:#5a4a4e"/><path d="M9 10.500C10 8 14 7.500 16 10C17 12.500 15 15 12.500 14.500C10 14 8.500 12.500 9 10.500Z" style="fill:#fffaf0"/><circle cx="7.800" cy="17.500" r="1" style="fill:#fff"/><circle cx="7.600" cy="17.700" r=".6" style="fill:#2c1a1e"/>';
/** A sheep, its feet on (x, y), w px long. way: 1 facing left, -1 right. secs: how long it takes to put its head down and up again (left out: it stands still); delay: how far it is into that. */
function sheepAt(x, y, w, way, secs, delay) {
  const [hgt, box] = [(w * 32) / 44, '0 0 44 32'];
  return el(
    'bx-flocked',
    {
      left: `${fx(x - w / 2)}px`,
      top: `${fx(y - hgt)}px`,
      width: `${fx(w)}px`,
      height: `${fx(hgt)}px`,
      transform: `scaleX(${way})`,
    },
    `<svg viewBox="${box}">${SHEEP}${secs ? '' : SHEEP_HEAD}</svg>` +
      (secs
        ? el(
            'bx-graze',
            { '--d': `${secs}s`, '--delay': `${-delay}s` },
            `<svg viewBox="${box}">${SHEEP_HEAD}</svg>`
          )
        : '')
  );
}

/** A rabbit sitting up in the grass, facing left, its feet on (0, 0), in a box from (-34, -84) 74 x 88: itself, and its ears. */
const RABBIT_BOX = '-34 -84 74 88';
const RABBIT =
  '<circle cx="31" cy="-9" r="6" style="fill:#fff6ea"/><path d="M-7 0C-14-9-11-26 3-31C20-34 33-20 31-6C30 0 25 1 19 1H-3Z" style="fill:#b98a63"/><path d="M-8-3C-13-12-10-24-1-28C3-20 2-8-1 0H-6Z" style="fill:#f1ddc4"/>' +
  '<path d="M7 1C2-6 6-19 18-19C28-18 31-8 27 1Z" style="fill:#a97a54"/><path d="M4 1.500C6-3.500 17-4 25-1.500C27 0 26 2 24 2H6C4.500 2 3.700 2 4 1.500Z" style="fill:#c79a73"/><path d="M-6 1C-8-4-8-10-6-15M0 1.500C-2-4-2-9-1-13" style="fill:none;stroke:#c79a73;stroke-width:5;stroke-linecap:round"/>' +
  '<path d="M-24-36C-25-45-16-51-6-50C4-49 8-41 5-34C1-28-10-25-17-28C-21-30-24-33-24-36Z" style="fill:#c4966c"/><path d="M-24-36C-22-39-17-38-14-34C-12-31-12-28-14-27.500C-19-28-24-32-24-36Z" style="fill:#f1ddc4"/>' +
  '<ellipse cx="-11.500" cy="-40" rx="2.500" ry="3" style="fill:#2c1a16"/><circle cx="-12.400" cy="-41.200" r=".9" style="fill:#fff"/><path d="M-25.500-37.500Q-23-39-21.500-37Q-22.500-35-24-35Q-25.800-35.500-25.500-37.500Z" style="fill:#e98a93"/><path d="M-23-34Q-21-32-18.500-32.500" style="fill:none;stroke:#8a5f45;stroke-width:.9;stroke-linecap:round"/><ellipse cx="-6" cy="-33.500" rx="3" ry="2" style="fill:#eda98f;fill-opacity:.6"/>';
/** One of its ears; far: the one on its other side. */
const rabbitEar = (far) =>
  far
    ? '<path d="M-1-47C-1-60 6-72 13-73C17-66 13-52 5-45Z" style="fill:#a97a54"/>'
    : '<path d="M-9-46C-14-60-12-75-6-79C1-73 3-58-1-46Z" style="fill:#c4966c"/><path d="M-7.500-49C-10.500-60-9.500-70-6-74.500C-2-69-1-58-3-48.500Z" style="fill:#f0b7a4"/>';
/** The rabbit with its feet at (x, y), `tall` px high: it turns its ears now and then. */
function rabbit(x, y, tall) {
  const [w, h] = [(tall * 74) / 88, tall];
  const at = [x - (w * 34) / 74, y - (h * 84) / 88, w, h, RABBIT_BOX];
  return (
    sprite('bx-ear', ...at, rabbitEar(true), {
      'transform-origin': '48% 43%',
      '--turn': '14deg',
      '--delay': '-3s',
    }) +
    sprite('bg-shape', ...at, RABBIT) +
    sprite('bx-ear', ...at, rabbitEar(false), {
      'transform-origin': '40% 43%',
      '--turn': '-10deg',
      '--delay': '-6.5s',
    })
  );
}

/** A dandelion seed under its parachute, about (0, 0), 20 across. */
const SEED = (() => {
  let rays = '';
  for (let k = -4; k <= 4; k++) {
    const [x, y] = go(0, 0, k * 17, 10);
    rays += `M0 0Q${fx(x * 0.7)} ${fx(y * 0.55)} ${fx(x)} ${fx(y)}`;
  }
  return `<path d="${rays}" style="fill:none;stroke:#fff;stroke-width:.8;stroke-linecap:round"/><path d="M0 0V9" style="stroke:#fff;stroke-width:.6"/><ellipse cy="10" rx="1" ry="2.200" style="fill:#a8854a"/>`;
})();

/** A broad old oak standing on (0, 0), s tall. */
function oak(r, s) {
  let [shade, mid, lit, dark] = ['', '', '', ''];
  for (const [x, y, q] of [
    [0.02, -0.55, 0.23],
    [-0.3, -0.5, 0.17],
    [0.31, -0.48, 0.16],
    [-0.4, -0.42, 0.11],
    [0.41, -0.4, 0.1],
    [0, -0.8, 0.19],
    [-0.18, -0.68, 0.2],
    [0.2, -0.68, 0.19],
  ]) {
    for (let k = 0; k < 7; k++) {
      const [px, py] = go(s * x, s * y, k * 51 + r() * 30, s * q * 0.5);
      const c = s * q * between(r, 0.42, 0.56);
      shade += oval(px + s * 0.012, py + s * 0.03, c, c * 0.94);
      mid += oval(px - s * 0.006, py - s * 0.005, c * 0.94, c * 0.88);
      // (light on the leaves up and to the left, shade under each part of the crown)
      if (k > 3)
        lit += oval(
          px - s * q * 0.08,
          py - s * q * 0.16,
          c * between(r, 0.42, 0.62),
          c * between(r, 0.3, 0.42)
        );
      if (k > 0 && k < 4 && y < -0.44) dark += oval(px + s * q * 0.02, py + s * q * 0.3, c * 0.55, c * 0.24);
    }
  }
  return (
    `<path d="M${fx(-s * 0.085)} 0C${fx(-s * 0.035)} ${fx(-s * 0.1)} ${fx(-s * 0.05)} ${fx(-s * 0.3)} ${fx(-s * 0.16)} ${fx(-s * 0.48)}L${fx(-s * 0.1)} ${fx(-s * 0.5)}L0 ${fx(-s * 0.36)}L${fx(s * 0.11)} ${fx(-s * 0.52)}L${fx(s * 0.16)} ${fx(-s * 0.48)}C${fx(s * 0.05)} ${fx(-s * 0.3)} ${fx(s * 0.045)} ${fx(-s * 0.1)} ${fx(s * 0.095)} 0Z" style="fill:#8a6243"/><path d="M${fx(s * 0.03)} 0C${fx(s * 0.005)} ${fx(-s * 0.12)} ${fx(s * 0.01)} ${fx(-s * 0.26)} ${fx(s * 0.1)} ${fx(-s * 0.46)}L${fx(s * 0.16)} ${fx(-s * 0.48)}C${fx(s * 0.05)} ${fx(-s * 0.3)} ${fx(s * 0.045)} ${fx(-s * 0.1)} ${fx(s * 0.095)} 0Z" style="fill:#6f4c33"/>` +
    `<path d="${shade}" style="fill:#4c8a37"/><path d="${mid}" style="fill:#65a642"/><path d="${dark}" style="fill:#54933b"/><path d="${lit}" style="fill:#8cc75a"/>`
  );
}

/**
 * The path through the meadow. path: { x, y } where it begins, and `line`: its
 * bends, each [across, how far down to the bottom of the screen (0 to 1), half
 * its width]. The middle of it at height y, and half its width there, in a
 * scene H px high.
 */
function pathAt({ y: from, line }, y, H) {
  const t = Math.max(0, (y - from) / (H - from));
  let i = 0;
  while (i < line.length - 2 && line[i + 1][1] < t) i++;
  const [a, b] = [line[i], line[i + 1]];
  const f = (t - a[1]) / (b[1] - a[1]);
  return [a[0] + (b[0] - a[0]) * f, a[2] + (b[2] - a[2]) * f];
}

/** What the near meadow is painted with, lighter further off. */
const MEADOW_GREEN =
  '<linearGradient id="bx-meadow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b7e061"/><stop offset="1" stop-color="#6fb543"/></linearGradient>';

/** Rain as a tile that glides down (a bg-pan layer); `id` must be unique. */
function rainTile(r, id, w, hgt, n, op, len) {
  let lines = '';
  for (let i = 0; i < n; i++) {
    const x = between(r, 0, w);
    const y = between(r, 0, hgt);
    lines += `<line x1="${fx(x)}" y1="${fx(y)}" x2="${fx(x - len * 0.12)}" y2="${fx(y + len)}"/>`;
    lines += `<line x1="${fx(x)}" y1="${fx(y - hgt)}" x2="${fx(x - len * 0.12)}" y2="${fx(y - hgt + len)}"/>`;
  }
  return `<svg width="200%" height="200%" style="top:-${hgt}px;left:-${w}px"><defs><pattern id="${id}" width="${w}" height="${hgt}" patternUnits="userSpaceOnUse"><g style="stroke:var(--text);stroke-opacity:${op};stroke-width:1.3;stroke-linecap:round">${lines}</g></pattern></defs><rect width="100%" height="100%" fill="url(#${id})"/></svg>`;
}

/**
 * Pixel art: rows of characters drawn as p-sized squares, one colour per
 * character (`colors`), runs merged into single rects. Other characters are
 * left empty.
 */
function pixels(rows, colors, p, x0 = 0, y0 = 0) {
  let out = '';
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      let n = 1;
      while (row[x + n] === ch) n++;
      if (colors[ch])
        out += `<rect x="${fx(x0 + x * p)}" y="${fx(y0 + y * p)}" width="${fx(n * p)}" height="${fx(p)}" style="fill:${colors[ch]}"/>`;
      x += n;
    }
  });
  return out;
}

// Pixel cats. O outline (a darker shade of the fur), B fur, S stripes, L light
// fur, P pink (ears, nose), E eye, W the eye's shine. Eyes are also drawn in their
// own layer so they can blink; the tail has two frames, so it swishes.
const CAT_SIT = [
  '..O.......O.......',
  '.OPO.....OPO......',
  '.OPBO...OBPO......',
  '.OBSBOOOBSBO......',
  'OBBBSBSBSBBBO.....',
  'OBBBBBSBBBBBO.....',
  'OBWEBBBBBWEBO.....',
  'OSEEBBBBBEESO.....',
  'OBBBLLPLLBBBO.....',
  '.OBBLLLLLBBO......',
  '..OBBLLLBBBOO.....',
  '..OBLLLBBBBSBO....',
  '.OBBLLLBBBBBSBO...',
  '.OBBLLLBBBSBBBO...',
  '.OBBLLLBBBBSSBBO..',
  '.OBBLLBBBBBBBBBO..',
  '.OBLOLBBBSBBBBBO..',
  '.OLLOLLOBBSBBBBO..',
  '..OOOOOOOOOOOOO...',
];
const CAT_TAILS = [
  [
    '....................',
    '.................OO.',
    '................OBBO',
    '................OBO.',
    '...............OBBO.',
    '..............OBBO..',
    '..............OOO...',
  ],
  [
    '....................',
    '....................',
    '..................O.',
    '.................OBO',
    '................OBO.',
    '..............OOBO..',
    '..............OOO...',
  ],
];
const CAT_LOAF = [
  '..O.......O.........',
  '.OPO.....OPO........',
  '.OPBO...OBPO........',
  '.OBSBOOOBSBOOOOOO...',
  'OBBBSBSBSBBBSBBSBOO.',
  'OBWEBBSBBWEBSBBSBBSO',
  'OBEEBBBBBEEBBSBBSBSO',
  'OBBBLLPLLBBBBBBBBBBO',
  '.OBBLLLLLBBBBBBBBBBO',
  '..OLLOLLOBBBBBBBBBBO',
  '..OOOOOOOOOOOOOOOOO.',
];
// asleep, curled up (eyes shut, so no eye layer)
const CAT_SLEEP = [
  '..O...O.............',
  '.OPO.OPO............',
  '.OBBOBBOOOOOOOO.....',
  'OBBBBBBBBBBBBBBOO...',
  'OBOOBOOBBBBBBBBBBO..',
  'OBBBPBBBBBBBBBBBBBO.',
  'OLLLLLLBBBBBBBBBBBO.',
  '.OLLLLOBBBBBBBBBBBO.',
  '..OOOOBBBBBBBBBBBO..',
  '...OBBBBBBBBBBBOOBO.',
  '....OOOOOOOOOOOBBO..',
  '..............OOO...',
];
// one walking: its body, and two frames of legs
const CAT_WALK = [
  '.OO...............O..O..',
  'OBBO..............OPOPO.',
  'OBO...............OBSBO.',
  'OSO..............OBBBWEO',
  'OBO..............OBBBEEP',
  'OSBOOOOOOOOOOOOOOBBBLLLO',
  '.OBBBBSBBSBBSBBSBBBLLLO.',
  '..OBBBSBBSBBSBBSBBBLOO..',
  '...OBBBBBBBBBBBBBBBBO...',
  '...OBBBBLLLLLLLBBBBBO...',
];
const CAT_LEGS = [
  [
    '..OBBOOBBOOOOOBBOOBBO...',
    '.OBBO..OBO...OBO..OBBO..',
    '.OLO...OLO...OLO...OLLO.',
    '.OOO...OOO...OOO...OOOO.',
  ],
  [
    '...OBBBBOOOOOOOOBBBO....',
    '....OBBO.......OBBO.....',
    '....OLLO.......OLLO.....',
    '....OOOO.......OOOO.....',
  ],
];
// a kitten's head, looking out of a box
const KITTEN = [
  '..O.....O..',
  '.OPO...OPO.',
  '.OBBOOOBBO.',
  'OBBSBSBSBBO',
  'OBWEBBBWEBO',
  'OBEEBBBEEBO',
  'OBBLLPLLBBO',
  '.OBLLLLLBO.',
];
const CAT_COATS = [
  { O: '#8a4416', B: '#e5893a', S: '#c56a26', L: '#f8e8d2', W: '#d8ff9a' }, // ginger
  { O: '#4b505c', B: '#959baa', S: '#767c8c', L: '#e0e4ea', W: '#ffe07a' }, // grey
  { O: '#5e5e78', B: '#26262f', S: '#26262f', L: '#3a3a48', W: '#c6ff5a' }, // black
  { O: '#7d7a72', B: '#ece8df', S: '#ece8df', L: '#ffffff', W: '#9fe8ff' }, // white
  { O: '#5e5e78', B: '#23232c', S: '#23232c', L: '#f0eee8', W: '#9fe8ff' }, // tuxedo
  { O: '#5a3a22', B: '#a87b52', S: '#80583a', L: '#e8d5bd', W: '#ffd84a' }, // brown tabby
  { O: '#6b5140', B: '#e6d3b3', S: '#c9ae8a', L: '#fff6e4', W: '#9fe8ff' }, // cream
  { O: '#36465f', B: '#6c83a6', S: '#54698a', L: '#c9d7ea', W: '#ffd84a' }, // smoky blue
];
// the win: a neon cat's head that flickers on, and paw prints
const NEON_CAT = [
  '....X...............X....',
  '....XX.............XX....',
  '....X.X...........X.X....',
  '....X..X.........X..X....',
  '....X...XXXXXXXXX...X....',
  '...X.................X...',
  '...X.................X...',
  '..X....YY.......YY....X..',
  '..X....YY.......YY....X..',
  '..X...................X..',
  'WWX.........P.........XWW',
  '..X........P.P........X..',
  'WWWX....P.......P....XWWW',
  '....X....PPPPPPP....X....',
  '.....XX...........XX.....',
  '.......XXXXXXXXXXX.......',
];
const PAW = ['.X.X.', 'X...X', '.XXX.', 'XXXXX', '.XXX.'];
const ZED = ['XXX', '..X', '.X.', 'X..', 'XXX'];

/**
 * Blossom: a valley in cherry time. Two boughs in flower sway in the top
 * corners, a white-eye on one of them; beyond, a snowy mountain over the mist,
 * trees like pink clouds along a river, a red bridge, a pair of ducks, and
 * petals coming down over it all.
 */
function blossom(r) {
  const { W, H, M, wide } = view();
  const far = H * (wide ? 0.5 : 0.55); // where the valley floor begins
  const D = H - far;
  const tones = {
    far: ['#ecbdd0', '#f5d0dd', '#fce3ea', '#b08a9c'],
    mid: ['#e59ab6', '#f3b7cb', '#fcd6e1', '#8d6474'],
    near: ['#dc7f9f', '#f0a5bd', '#fbcbd8', '#74505f'],
  };
  const paint = `<defs>${
    lin('bx-far', [
      [0, '#a9a5cf'],
      [0.55, '#c0bbdd'],
      [1, '#ecdce9', 0.2],
    ]) +
    lin('bx-river', [
      [0, '#e6eef8'],
      [0.35, '#c3dcf0'],
      [1, '#98c2e2'],
    ]) +
    lin('bx-mist', [
      [0, '#fff', 0],
      [0.5, '#fff', 0.85],
      [1, '#fff', 0],
    ]) +
    lin('bx-grass', [
      [0, '#d9e4bd'],
      [1, '#a9c787'],
    ])
  }</defs>`;
  let back = '';
  // the sun behind thin cloud, the mountain, and hills with rows of trees in flower
  const peak = wide ? [W * 0.6, far - M * 0.33, W * 0.62] : [W * 0.42, far - M * 0.5, W * 1.25];
  back += snowyPeak(r, peak[0], peak[1], far + M * 0.04, peak[2]);
  /** A ridge across the valley, `up` px above where the floor begins, with rows of small round trees along it. */
  const ridge = (up, wave, colour, tree, size) => {
    const pts = [];
    const n = 7;
    for (let i = 0; i <= n; i++)
      pts.push([(W * i) / n, far - up - Math.sin(i * 1.7 + up) * wave + between(r, -0.3, 0.3) * wave]);
    let puffs = '';
    let lit = '';
    for (let i = 0; i < n; i++) {
      const [[x0, y0], [x1, y1]] = [pts[i], pts[i + 1]];
      for (let x = x0; x < x1; x += size * between(r, 0.7, 1.5)) {
        const y = y0 + ((y1 - y0) * (x - x0)) / (x1 - x0) + size * between(r, 0.1, 0.5);
        const q = size * between(r, 0.5, 0.95);
        puffs += ring(x, y, q);
        lit += ring(x - q * 0.25, y - q * 0.3, q * 0.6);
      }
    }
    return (
      `<path d="${puffs}" style="fill:${tree}"/><path d="${lit}" style="fill:#fdeaf0;fill-opacity:.7"/>` +
      land(pts, W, H, colour)
    );
  };
  back += ridge(M * 0.075, M * 0.018, '#dcc6dd', '#e3c3d8', M * 0.016);
  back += `<rect x="0" y="${fx(far - M * 0.1)}" width="${fx(W)}" height="${fx(M * 0.16)}" style="fill:url(#bx-mist)"/>`;
  back += ridge(M * 0.018, M * 0.014, '#e9cfd9', '#efbfd0', M * 0.027);

  // ---- the valley floor, with the river winding down it ----
  let floor = `<rect x="0" y="${fx(far)}" width="${fx(W)}" height="${fx(D + 2)}" style="fill:url(#bx-grass)"/>`;
  // (patches of sun on the grass)
  let sunny = '';
  for (let i = 0; i < 9; i++) {
    const t = between(r, 0.1, 1);
    sunny += oval(W * r(), far + D * t, M * (0.12 + t * 0.2), M * (0.012 + t * 0.03));
  }
  floor += `<path d="${sunny}" style="fill:#e3eec4;fill-opacity:.55"/>`;
  /** A point in the valley: f across the screen, t of the way down the floor. */
  const at = ([f, t]) => [W * f, far + D * t];
  const banks = wide
    ? [
        [
          [0.652, 0],
          [0.63, 0.055],
          [0.5, 0.16],
          [0.42, 0.3],
          [0.44, 0.48],
          [0.3, 0.72],
          [0.16, 0.9],
          [0.1, 1.08],
        ],
        [
          [0.656, 0],
          [0.66, 0.055],
          [0.575, 0.17],
          [0.58, 0.3],
          [0.72, 0.46],
          [0.78, 0.66],
          [0.8, 0.86],
          [0.84, 1.08],
        ],
      ]
    : [
        [
          [0.632, 0],
          [0.585, 0.05],
          [0.36, 0.13],
          [0.27, 0.25],
          [0.36, 0.42],
          [0.31, 0.62],
          [0.28, 0.82],
          [0.2, 1.08],
        ],
        [
          [0.64, 0],
          [0.64, 0.05],
          [0.52, 0.14],
          [0.54, 0.25],
          [0.76, 0.38],
          [0.9, 0.56],
          [0.93, 0.8],
          [0.98, 1.08],
        ],
      ];
  const [left, right] = banks.map((list) => list.map(at));
  const river = `${lumps(left)}L${lumps([...right].reverse()).slice(1)}Z`;
  /** Where a bank is at height y. */
  const bankAt = (edge, y) => {
    let k = 0;
    while (k < edge.length - 2 && edge[k + 1][1] < y) k++;
    const [[x0, y0], [x1, y1]] = [edge[k], edge[k + 1]];
    return x0 + ((x1 - x0) * (y - y0)) / (y1 - y0);
  };
  /** A place on the water, t of the way down the valley, `room` px from its banks. */
  const onWater = (t, room = 0) => {
    const y = far + D * t;
    return [between(r, bankAt(left, y) + room, bankAt(right, y) - room), y];
  };
  floor += `<path d="${river}" style="fill:none;stroke:#8fae6d;stroke-width:${fx(M * 0.016)}"/><path d="${river}" style="fill:url(#bx-river);stroke:#fff;stroke-opacity:.85;stroke-width:${fx(M * 0.005)}"/>`;
  floor += `<rect x="0" y="${fx(far - M * 0.03)}" width="${fx(W)}" height="${fx(M * 0.11)}" style="fill:url(#bx-mist)"/>`;
  floor += `<clipPath id="bx-water"><path d="${river}"/></clipPath>`;
  // what the water shows of the sky and the trees, and petals lying on it
  let shine = '';
  let pinks = '';
  let adrift = '';
  for (let i = 0; i < 46; i++) {
    const t = between(r, 0.12, 1);
    const [x, y] = onWater(t);
    const q = M * (0.02 + t * 0.09);
    if (i % 3) shine += oval(x, y, q, q * 0.05, 0);
    else pinks += oval(x, y, q * 1.3, q * 0.12, 0);
  }
  for (let i = 0; i < 90; i++) {
    const t = between(r, 0.18, 1);
    adrift += oval(...onWater(t), M * (0.003 + t * 0.006), M * (0.0015 + t * 0.003), between(r, -25, 25));
  }
  floor += `<g clip-path="url(#bx-water)"><path d="${pinks}" style="fill:#f3b7cb;fill-opacity:.5"/><path d="${shine}" style="fill:#fff;fill-opacity:.55"/><path d="${adrift}" style="fill:#f29ab5"/></g>`;

  // ---- the bridge, its reflection, and the trees on both sides, back to front ----
  const span = wide ? [W * 0.5, far + D * 0.27, W * 0.2] : [W * 0.4, far + D * 0.25, W * 0.42];
  const bridge = archBridge(...span);
  floor += `<g clip-path="url(#bx-water)"><g transform="translate(0 ${fx(span[1] * 2 + span[2] * 0.06)}) scale(1 -1)" style="opacity:.28">${bridge}</g></g>`;
  const trees = wide
    ? [
        [0.72, 0.05, 0.13, 'far'],
        [0.52, 0.07, 0.12, 'far'],
        [0.8, 0.1, 0.17, 'far'],
        [0.38, 0.14, 0.17, 'far'],
        [0.9, 0.18, 0.25, 'mid'],
        [0.25, 0.22, 0.24, 'mid'],
        [0.1, 0.32, 0.32, 'mid'],
        [1.0, 0.46, 0.42, 'near'],
        [-0.01, 0.7, 0.5, 'near'],
      ]
    : [
        [0.76, 0.03, 0.16, 'far'],
        [0.4, 0.05, 0.15, 'far'],
        [0.9, 0.09, 0.22, 'far'],
        [0.2, 0.1, 0.2, 'far'],
        [0.05, 0.19, 0.32, 'mid'],
        [0.86, 0.24, 0.34, 'mid'],
        [1.03, 0.42, 0.5, 'near'],
        [-0.03, 0.55, 0.52, 'near'],
      ];
  let front = '';
  let done = false;
  for (const [f, t, size, tone] of trees) {
    if (!done && t > 0.26) {
      front += bridge;
      done = true;
    }
    const [x, y] = at([f, t]);
    front += `<path d="${oval(x + M * size * 0.06, y, M * size * 0.42, M * size * 0.045)}" style="fill:#7d8f5c;fill-opacity:.25"/>`;
    front += blossomTree(r, x, y, M * size, tones[tone]);
  }
  // fallen petals and tufts of grass on the banks
  let tufts = '';
  let fallen = '';
  let small = '';
  for (let i = 0; i < 150; i++) {
    const t = between(r, 0.1, 1) ** 0.8;
    const y = far + D * t;
    const side = r() < 0.5;
    const edge = side ? left : right;
    const bank = bankAt(edge, y);
    const x = side
      ? bank - M * 0.02 - r() * Math.max(0, bank)
      : bank + M * 0.02 + r() * Math.max(0, W - bank);
    const q = M * (0.004 + t * 0.012);
    if (i % 7 === 0) small += ring(x, y - q * 0.6, q * 0.26);
    else if (i % 3 === 0)
      tufts += `M${fx(x)} ${fx(y)}l${fx(-q * 0.5)} ${fx(-q * 1.5)}M${fx(x)} ${fx(y)}l${fx(q * 0.1)} ${fx(-q * 1.9)}M${fx(x)} ${fx(y)}l${fx(q * 0.7)} ${fx(-q * 1.3)}`;
    else fallen += oval(x, y, q * 0.5, q * 0.24, between(r, -30, 30));
  }
  front += `<path d="${tufts}" style="stroke:#86aa62;stroke-width:${fx(Math.max(0.8, M * 0.0028))};stroke-linecap:round"/><path d="${fallen}" style="fill:#f7b9cb"/><path d="${small}" style="fill:#fffdf2;stroke:#f3cf5e;stroke-width:${fx(M * 0.0018)}"/>`;
  const stone = wide ? [W * 0.885, far + D * 0.86, M * 0.0034] : [W * 0.13, far + D * 0.83, M * 0.0036];
  front += put(STONE_LANTERN, ...stone);

  let h = el('bg-glow', {
    background: `radial-gradient(circle at ${wide ? 78 : 74}% ${wide ? 24 : 30}%, #fffaf0, rgba(255, 246, 232, 0) ${wide ? 30 : 34}%), linear-gradient(#fdeff3, #fde4ea 30%, #fbdbe4 ${fx((far / H) * 100)}%, #f7e3ea)`,
  });
  h += CHERRY + screen(paint + back + floor + front);
  // light on the water, coming and going
  for (let k = 0; k < 3; k++) {
    let d = '';
    for (let i = 0; i < 6; i++) {
      const t = between(r, 0.3, 0.98);
      const q = M * (0.012 + t * 0.03);
      d += oval(...onWater(t, q + M * 0.03), q, q * 0.09);
    }
    h += band(
      'bg-twinkle',
      { '--d': `${4 + k * 1.3}s`, '--delay': `${-k * 1.7}s` },
      `<clipPath id="bx-lit-${k}"><path d="${river}"/></clipPath><path clip-path="url(#bx-lit-${k})" d="${d}" style="fill:#fff"/>`,
      far + D * 0.25
    );
  }
  // the ducks, going up and down the river
  const duck = M * (wide ? 0.13 : 0.17);
  h += sprite(
    'bx-glide',
    W * (wide ? 0.62 : 0.6),
    far + D * (wide ? 0.62 : 0.5),
    duck,
    duck * 0.42,
    '-40 -34 134 56',
    `<path d="M-40 2H94M-30 6H-8M20 7H70" style="stroke:#fff;stroke-opacity:.8;stroke-width:2;stroke-linecap:round"/>${DUCKS}`,
    {
      '--far': `${fx(-W * (wide ? 0.2 : 0.26))}px`,
      '--d': '70s',
    }
  );
  // the boughs, with a bird on the one to the right
  /** One of them (side: 'bx-bough-r' for the one on the right, the other way round), and what sits on it. */
  const bough = (side, more = '') =>
    el(
      `bx-bough ${side}`,
      { '--d': `${fx(between(r, 9, 13))}s`, '--delay': `${fx(-r() * 10)}s` },
      cherryBough(r) + more
    );
  h +=
    bough('') +
    bough('bx-bough-r', el('bx-perch', { '--d': '9s' }, `<svg viewBox="-24 -37 58 40">${WHITE_EYE}</svg>`));
  for (let i = 0; i < 20; i++) {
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
        inner: 'bx-tumble',
        op: between(r, 0.65, 0.95),
      },
      CHERRY_PETAL
    );
  }
  return h;
}

/**
 * Win: a gust takes the blossom off the trees and sweeps it across the valley,
 * flowers burst open, and three cranes fly over.
 */
function blossomWin(r, W, H) {
  const M = Math.min(W, H);
  let h = '';
  // cranes, one after another, their wings beating
  for (let i = 0; i < 3; i++) {
    const w = M * between(r, 0.2, 0.27);
    /** One of its wings; far: the one on its other side. */
    const wing = (far) =>
      el(
        `bx-beat${far ? ' bx-beat-far' : ''}`,
        { '--d': `${fx(between(r, 0.42, 0.5))}s` },
        `<svg viewBox="-60 -58 108 68">${CRANE_WING}</svg>`
      );
    h += el(
      'bx-crane',
      {
        left: `${fx(W + w * 0.1)}px`,
        top: `${fx(H * (0.36 + i * 0.05) + M * between(r, -0.03, 0.03))}px`,
        width: `${fx(w)}px`,
        height: `${fx((w * 68) / 108)}px`,
        '--dx': `${fx(-W - w * 1.4)}px`,
        '--dy': `${fx(-H * between(r, 0.1, 0.2))}px`,
        '--t': `${fx(0.15 + i * 0.4)}s`,
        '--d': `${fx(between(r, 2.7, 3.1))}s`,
      },
      `${wing(true)}<svg viewBox="-60 -58 108 68">${CRANE}</svg>${wing(false)}`
    );
  }
  // petals on the wind, a handful to a piece, each piece turning over as it goes
  for (let i = 0; i < 15; i++) {
    const s = M * between(r, 0.2, 0.34);
    let petals = '';
    for (let k = 0; k < 7; k++)
      petals += `<g transform="translate(${fx(between(r, -44, 44))} ${fx(between(r, -36, 36))}) rotate(${fx(r() * 360)}) scale(${fx(between(r, 0.42, 0.8) * (r() < 0.4 ? 0.4 : 1))} ${fx(between(r, 0.5, 0.8))})"><path d="${PETAL}"/></g>`;
    h += el(
      'bx-flurry',
      {
        top: `${fx(H * between(r, -0.05, 0.9))}px`,
        left: `${fx(-s)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        '--dx': `${fx(W + s * 1.5)}px`,
        '--dy': `${fx(-H * between(r, -0.08, 0.26))}px`,
        '--turn': deg(between(r, 120, 320)),
        '--t': `${fx((i / 15) * 2)}s`,
        '--d': `${fx(between(r, 1.5, 2.3))}s`,
      },
      `<svg viewBox="-50 -50 100 100"><g style="fill:url(#bx-pink)">${petals}</g></svg>`
    );
  }
  // and flowers opening, spread about so that no two are on top of each other
  const across = r();
  for (let i = 0; i < 8; i++) {
    const s = M * between(r, 0.12, 0.24);
    h += el(
      'bx-bloom',
      {
        left: `${fx(W * (0.08 + ((i * 0.618 + across) % 1) * 0.84) - s / 2)}px`,
        top: `${fx(H * (0.1 + (i / 7) * 0.78) - s / 2)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        '--t': `${fx(0.2 + r() * 1.8)}s`,
      },
      `<svg viewBox="-26 -26 52 52"><use href="#bx-cherry" transform="rotate(${fx(r() * 72)}) scale(1.5)"/></svg>`
    );
  }
  return h;
}

// ---------------- designs ----------------

export const EXTRA_DESIGNS = {
  blossom,

  aurora,

  cosmos,

  circuit,

  // A neon city skyline with lit windows, a neon moon and light trails below.
  'neon-blue'(r) {
    const { svg, windows, height } = skyline(r);
    layout.city = { windows };
    let h = el('bg-glow', { background: `linear-gradient(transparent 40%, ${tint('accent', 12)})` });
    h += el(
      'bg-shape',
      { right: '8%', top: '8%', width: '30vmin', height: '30vmin' },
      `<svg viewBox="-50 -50 100 100" class="bx-glow-2"><circle r="44" style="fill:var(--accent-2);fill-opacity:.05;stroke:var(--accent-2);stroke-opacity:.6;stroke-width:1.4"/><circle r="36" style="fill:none;stroke:var(--accent);stroke-opacity:.25;stroke-width:.8"/></svg>`
    );
    h += el('bx-scan', { '--d': '11s' });
    // the skyline sits on the bottom edge whatever the window's height does
    h += el(
      'bx-city',
      { height: `${height}px` },
      `<svg class="bg-full bx-glow-1" width="100%" height="100%">${svg}</svg>`
    );
    for (let i = 0; i < 9; i++) {
      const back = i % 3 === 0;
      h += el('bx-trail', {
        bottom: `${fx(between(r, 0.6, 3.4))}%`,
        width: `${fx(between(r, 14, 26))}vw`,
        background: `linear-gradient(${back ? 270 : 90}deg, transparent, var(--${back ? 'accent-2' : 'accent'}), #fff)`,
        '--x0': back ? '120vw' : '-40vw',
        '--x1': back ? '-40vw' : '120vw',
        ...timing(r, 2.4, 5),
      });
    }
    return h;
  },

  // An equalizer pumping along the bottom under a turning neon ring.
  'neon-orange'(r) {
    let ticks = '';
    for (let k = 0; k < 60; k++) {
      ticks += `<line y1="-47" y2="${k % 5 ? -44 : -41}" transform="rotate(${k * 6})"/>`;
    }
    let h = el('bg-glow', {
      background: `radial-gradient(circle at 50% 30%, ${tint('accent', 16)}, transparent 45%), linear-gradient(transparent 60%, ${tint('accent', 10)})`,
    });
    h += el(
      'bx-ring',
      { '--d': '2.4s' },
      el(
        'bg-spin bx-fillbox',
        { '--d': '80s' },
        `<svg viewBox="-50 -50 100 100" class="bx-glow-1"><circle r="38" style="fill:none;stroke:var(--accent);stroke-opacity:.75;stroke-width:1.6"/><circle r="30" style="fill:none;stroke:var(--accent-2);stroke-opacity:.4;stroke-width:.8;stroke-dasharray:3 2"/><circle r="20" style="fill:var(--accent);fill-opacity:.06;stroke:var(--accent);stroke-opacity:.35;stroke-width:.6"/><g style="stroke:var(--accent-2);stroke-opacity:.45;stroke-width:.8">${ticks}</g></svg>`
      )
    );
    const BARS = 24;
    for (let i = 0; i < BARS; i++) {
      h += el('bx-bar', {
        left: `${fx((i / BARS) * 100 + 0.6)}%`,
        width: `${fx(100 / BARS - 1.2)}%`,
        '--rs': fx(r()),
        animation: `bx-eq${1 + (i % 4)} ${fx(between(r, 1.1, 2.1))}s ease-in-out ${fx(-r() * 2)}s infinite alternate`,
      });
    }
    for (let i = 0; i < 5; i++) {
      const s = between(r, 8, 16);
      h += el(
        'bg-shape bg-float',
        {
          left: `${fx(r() * 90)}%`,
          top: `${fx(between(r, 5, 60))}%`,
          width: `${fx(s)}vmin`,
          height: `${fx(s)}vmin`,
          '--dx': `${fx(between(r, -8, 8))}vmin`,
          '--dy': `${fx(between(r, -10, -2))}vmin`,
          ...timing(r, 16, 28),
        },
        el(
          'bg-spin bx-fillbox',
          { '--d': `${fx(between(r, 20, 40))}s` },
          `<svg viewBox="0 0 100 100" class="bx-glow-2"><polygon points="50,8 92,82 8,82" style="fill:none;stroke:var(--accent-2);stroke-opacity:.45;stroke-width:3"/></svg>`
        )
      );
    }
    return h;
  },

  ringworld,

  // A great golden wing spread over the screen: small feathers like scales at
  // the top, longer ones below them, then the long barred ones it flies with. A
  // breeze ruffles down through it, a sheen of light glides across, and a few
  // loose feathers drift by.
  plumage(r) {
    const { W, H, M } = view();
    const { pad, bands } = wingBands(r, W, H);
    let h = '';
    layout.wing = bands; // (the win's light runs down them)
    for (const band of bands) {
      h += el(
        'bx-frow',
        {
          top: `${fx(band.top)}px`,
          left: `${fx(-pad)}px`,
          width: `${fx(W + 2 * pad)}px`,
          height: `${fx(band.height)}px`,
          '--delay': `${fx(band.k * 1.3 - 4)}s`,
        },
        // (the win's light on the band's feathers goes in the second one, and sways with them)
        `<canvas></canvas><div class="bx-lit bx-lit${band.k}"></div>`
      );
    }
    h += el('bx-sheen', { '--d': '16s' });
    for (let i = 0; i < 6; i++) {
      const size = between(r, 13, 19);
      const t0 = between(r, -60, 60);
      h += drifter(
        r,
        {
          x: ((i + r()) / 6) * 96 - 4,
          size,
          fall: [16, 26],
          sway: [3, 5],
          swayX: between(r, 4, 9),
          turn: [t0, t0 + between(r, 30, 70)],
        },
        `<img alt="" data-loose="${i % 3}">`
      );
    }
    return {
      html: h,
      // it's all painted once the HTML is in: each band's picture takes its canvas's place
      // (phones move pictures around more cheaply than canvases)
      paint(box) {
        const pics = (layout.plumes = { loose: [] }); // the loose feathers' and the bird's addresses, for the win
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5); // a touch below a phone's own sharpness: softer edges, and much less to draw
        const places = [
          ...box.querySelectorAll('.bx-frow > canvas'),
          ...[0, 1, 2].map((v) => (url) => {
            pics.loose[v] = url;
            for (const img of box.querySelectorAll(`[data-loose="${v}"]`)) img.src = url;
          }),
          (url) => (pics.wing = url),
          (url) => (pics.body = url),
        ];
        return plumageFill(places, `${W}x${H}@${dpr}`, () => ({
          bands: bands.map(({ top, height, rows }) => ({ w: W + 2 * pad, h: height, left: -pad, top, rows })),
          loose: 3,
          bird: (birdSize(W, H) / 270) * dpr,
          colours: featherColours(),
          W,
          H,
          dpr,
        }));
      },
    };
  },
  // A summer meadow: rolling hills with fields, a cottage at the end of a path,
  // sheep, an oak, drifts of flowers in the grass and tall ones close by, a
  // rabbit, butterflies, and flat white clouds sailing over it all.
  meadow(r) {
    const { W, H, M, wide } = view();
    const hz = H * (wide ? 0.46 : 0.49); // about where the hills meet the sky
    const D = H - hz;
    let h = el('bg-glow', {
      background:
        'radial-gradient(circle at 12% 6%, rgba(255, 250, 220, .9), rgba(255, 250, 220, .25) 18%, transparent 36%), linear-gradient(#72b5ef, #b4dafa 40%, #e6f5ff 54%)',
    });
    // wisps high up and low down, then clouds sailing across: small and slow
    // near the horizon, big up high
    for (let i = 0; i < 3; i++) {
      const w = between(r, 40, 80);
      h += el(
        'bx-cloud',
        {
          top: `${fx(i % 2 ? between(r, 4, 14) : between(r, 30, 40))}%`,
          width: `${fx(w)}vmin`,
          height: `${fx(w * 0.08)}vmin`,
          '--rs': fx(r()),
          ...timing(r, 160, 220),
        },
        wisp(r)
      );
    }
    const clouds = [];
    for (let i = 0; i < 6; i++) clouds.push(0.03 + ((i + r() * 0.8) / 6) * 0.36);
    clouds.sort((a, b) => b - a); // the low, far ones first, so the near ones pass in front
    clouds.forEach((y, i) => {
      const size = 20 + (0.42 - y) * 105 + r() * 8;
      const d = between(r, 130 - size * 0.6, 180 - size * 0.6);
      h += el(
        'bx-cloud',
        {
          top: `${fx(y * 100)}%`,
          width: `${fx(size)}vmin`,
          height: `${fx(size * 0.6)}vmin`,
          '--rs': fx((i * 0.618 + 0.12) % 1),
          '--d': `${fx(d)}s`,
          '--delay': `${fx(-((i * 0.618 + 0.12) % 1) * d)}s`,
        },
        flatCloud(r)
      );
    });

    // ---- the hills: each a line of gentle waves, as the height it has at x ----
    /** A ridge about the height `base`, its waves `amp` px high: k sets how long they are, p where they begin. */
    const ridge = (base, amp, k, p) => (x) =>
      base - amp * (0.65 * Math.sin((x / M) * k + p) + 0.35 * Math.sin((x / M) * k * 2.2 + p * 1.7));
    /** The land under a ridge, down to the bottom of the screen, as path data. */
    const under = (line) => {
      const pts = [];
      for (let x = -M * 0.1; x <= W + M * 0.1; x += M * 0.05) pts.push([x, line(x)]);
      return `${lumps(pts)}V${fx(H + 6)}H${fx(-M * 0.1)}Z`;
    };
    const wave = wide ? 2.6 : 4.2;
    const hazy = ridge(hz - M * 0.05, M * 0.045, wave * 0.8, 0.6);
    const far = ridge(hz + M * 0.0, M * 0.05, wave, wide ? 2.2 : 3.4);
    const mid = ridge(hz + D * 0.12, M * 0.045, wave * 0.75, wide ? 4.4 : 5);
    const near = ridge(hz + D * 0.32, M * 0.035, wave * 0.8, 1.2);
    let art = `<defs>${MEADOW_GREEN}${lin('bx-haze', [
      [0, '#a5cfdc'],
      [1, '#c9e6d2'],
    ])}${lin('bx-hillside', [
      [0, '#a5d877'],
      [1, '#7fbf55'],
    ])}</defs><path d="${under(hazy)}" style="fill:url(#bx-haze)"/>`;
    /** Round bushes and trees along a ridge from x0 to x1, about `size` px each: their shade, themselves, and the light on them. */
    const hedge = (line, x0, x1, size, [shade, green, light], gap = 1) => {
      let [a, b, c] = ['', '', ''];
      for (let x = x0; x < x1; x += size * between(r, 0.6, 1.3) * gap) {
        const q = size * between(r, 0.45, 0.85);
        const y = line(x) - q * 0.4;
        a += oval(x + q * 0.12, y + q * 0.16, q, q * 0.9);
        b += oval(x, y, q * 0.94, q * 0.84);
        c += oval(x - q * 0.24, y - q * 0.3, q * 0.5, q * 0.36);
      }
      return `<path d="${a}" style="fill:${shade}"/><path d="${b}" style="fill:${green}"/><path d="${c}" style="fill:${light}"/>`;
    };
    // woods and fields on the far hill
    art +=
      hedge(far, 0, W, M * 0.022, ['#86bb94', '#93c79d', '#a9d6ac'], 1.6) +
      `<clipPath id="bx-farhill"><path d="${under(far)}"/></clipPath><path d="${under(far)}" style="fill:#a6d6a0"/><g clip-path="url(#bx-farhill)">`;
    for (const [x, w, colour, lines] of wide
      ? [
          [0.02, 0.2, '#e8dc92', '#d9c974'],
          [0.36, 0.16, '#bfe3a6', '#aed896'],
          [0.6, 0.17, '#e3e0a0', '#d3ce86'],
          [0.86, 0.16, '#b7dfa2', '#a5d390'],
        ]
      : [
          [-0.05, 0.36, '#e8dc92', '#d9c974'],
          [0.5, 0.26, '#bfe3a6', '#aed896'],
          [0.86, 0.3, '#e3e0a0', '#d3ce86'],
        ]) {
      const [x0, x1, y] = [W * x, W * (x + w), hz + M * 0.0];
      art += `<path d="M${fx(x0)} ${fx(y - M * 0.1)}H${fx(x1)}L${fx(x1 + M * 0.05)} ${fx(y + M * 0.2)}H${fx(x0 - M * 0.05)}Z" style="fill:${colour}"/>`;
      let furrows = '';
      for (let i = 1; i < 9; i++)
        furrows += `M${fx(x0 + ((x1 - x0) * i) / 9)} ${fx(y - M * 0.1)}L${fx(x0 - M * 0.05 + ((x1 - x0 + M * 0.1) * i) / 9)} ${fx(y + M * 0.2)}`;
      art += `<path d="${furrows}" style="stroke:${lines};stroke-width:${fx(M * 0.004)}"/>`;
    }
    art += '</g>';
    art += hedge(
      (x) => far(x) + M * 0.045 + Math.sin((x / M) * 5) * M * 0.012,
      0,
      W,
      M * 0.014,
      ['#7db27c', '#8cc187', '#a3d398'],
      0.95
    );

    // ---- the hill with the cottage: a hedge along its top, sheep, the oak ----
    art +=
      hedge(mid, 0, W, M * 0.03, ['#5f9f4c', '#74b45a', '#95ce74'], 1.15) +
      `<path d="${under(mid)}" style="fill:url(#bx-hillside)"/>`;
    const home = { x: W * (wide ? 0.24 : 0.27), s: M * (wide ? 0.2 : 0.23) };
    home.y = mid(home.x) + M * 0.045;
    const tree = { x: W * (wide ? 0.79 : 0.84), s: M * (wide ? 0.3 : 0.32) };
    tree.y = mid(tree.x) + M * 0.05;
    // the path from its door, down to the bottom of the screen
    const door = home.x;
    const trail = {
      y: home.y,
      line: (wide
        ? [
            [0, 0, 0.012],
            [0.05, 0.1, 0.016],
            [0.26, 0.26, 0.026],
            [0.2, 0.46, 0.045],
            [0.02, 0.7, 0.075],
            [0.1, 1.08, 0.12],
          ]
        : [
            [0, 0, 0.013],
            [0.06, 0.08, 0.018],
            [0.26, 0.2, 0.03],
            [0.24, 0.38, 0.045],
            [0.08, 0.62, 0.068],
            [0.16, 1.08, 0.12],
          ]
      ).map(([x, t, q]) => [door + M * x, t, M * q]),
    };
    /** The path's outline, k times as wide as it is. */
    const outline = (k) => {
      const [l, rt] = [[], []];
      for (const [x, t, q] of trail.line) {
        const y = home.y + (H - home.y) * t;
        l.push([x - q * k, y]);
        rt.unshift([x + q * k, y]);
      }
      return `${lumps(l)}L${lumps(rt).slice(1)}Z`;
    };
    const track = [
      ['#8dbd55', 1.16],
      ['#d8c48e', 1],
      ['#eadcae', 0.84],
    ]
      .map(([colour, k]) => `<path d="${outline(k)}" style="fill:${colour}"/>`)
      .join('');
    art += `<clipPath id="bx-midhill"><path d="${under(mid)}"/></clipPath><g clip-path="url(#bx-midhill)">${track}</g>`;
    art += `<path d="${oval(tree.x + tree.s * 0.1, tree.y, tree.s * 0.42, tree.s * 0.045)}" style="fill:#4c8a37;fill-opacity:.4"/>${put(oak(r, 100), tree.x, tree.y, tree.s / 100)}`;
    art += put(COTTAGE, home.x, home.y, home.s / 100);

    // ---- the near meadow: grass, and flowers in drifts, bigger as they come closer ----
    art += `<path d="${under(near)}" style="fill:url(#bx-meadow)"/><clipPath id="bx-nearhill"><path d="${under(near)}"/></clipPath><g clip-path="url(#bx-nearhill)">${track}</g>`;
    const drifts = [];
    for (let i = 0; i < 16; i++)
      drifts.push([W * ((i * 0.618 + 0.1) % 1), r(), MEADOW_PETALS[i % 6], between(r, 0.1, 0.22)]);
    const tufts = [];
    const flowers = [];
    let pebbles = '';
    for (let i = 0; i < (W * H) / 820; i++) {
      const t = Math.sqrt(r());
      const [x, s] = [r() * W, (0.5 + t * 2.4) * (M / 400)];
      const y = mid(x) + M * 0.02 + t * (H - mid(x));
      const [px, pw] = pathAt(trail, y, H);
      if (Math.abs(x - px) < pw * 0.95) {
        if (i % 3 === 0 && y > near(x)) pebbles += oval(x, y, s * 1.2, s * 0.7);
        continue;
      }
      if (y < near(x) + M * 0.03 && Math.abs(x - home.x) < home.s * 0.5) continue;
      tufts.push([x, y, s, r() < 0.5 ? '#5d9e36' : '#c9ec78']);
    }
    for (let i = 0; i < (W * H) / 900; i++) {
      const t = Math.pow(r(), 0.7);
      const x = r() * W;
      const y = near(x) + M * 0.02 + t * (H - near(x));
      const [px, pw] = pathAt(trail, y, H);
      if (Math.abs(x - px) < pw * 1.1) continue;
      const s = (0.7 + t * 2.5) * (M / 400);
      // (its colour is that of the drift it's in; outside them there are only a few, of any colour)
      const drift = drifts.find(([dx, dt, , q]) => Math.hypot((x - dx) / M, (t - dt) * 0.8) < q);
      if (!drift && r() < 0.72) continue;
      flowers.push([x, y, s, drift && r() < 0.86 ? drift[2] : pick(r, MEADOW_PETALS)]);
    }
    art += `<path d="${pebbles}" style="fill:#cdb67c"/>${meadowPaths(tufts, flowers, H)}`;
    h += screen(art);
    // smoke from the chimney, and the sheep
    for (let i = 0; i < 2; i++)
      h += el('bx-smoke', {
        left: `${fx(home.x + home.s * 0.22)}px`,
        top: `${fx(home.y - home.s * 0.73)}px`,
        width: `${fx(home.s * 0.07)}px`,
        height: `${fx(home.s * 0.07)}px`,
        '--dx': `${fx(home.s * 0.35)}px`,
        '--dy': `${fx(-home.s * 0.62)}px`,
        '--d': '7s',
        '--delay': `${-i * 3.5}s`,
      });
    const flock = wide
      ? [
          [0.5, 0.05, 0.062, 1],
          [0.63, 0.045, 0.058, 1],
          [0.565, 0.075, 0.07, -1, 9, 5],
          [0.45, 0.1, 0.075, 1, 10, 7],
        ]
      : [
          [0.56, 0.06, 0.075, 1],
          [0.68, 0.045, 0.066, -1, 9, 5],
          [0.62, 0.11, 0.085, 1, 8, 3],
        ];
    for (const [f, dy, w, way, secs, delay] of flock)
      h += sheepAt(W * f, mid(W * f) + M * dy, M * w, way, secs, delay);

    // ---- close by: tall flowers and grass in the corners, swaying; the rabbit ----
    const D1 = [
      [seedHead, -0.42, 0.86, -0.07, 0.42],
      [foxglove, -0.3, 1, 0.05, 0.11],
      [daisy, -0.06, 0.78, -0.05, 0.25],
      [cornflower, 0.14, 0.86, 0.06, 0.2],
      [seedHead, 0.3, 0.9, 0.12, 0.42],
      [poppy, -0.44, 0.6, -0.1, 0.27],
      [poppy, 0.02, 0.56, 0.06, 0.29],
      [daisy, 0.34, 0.6, 0.1, 0.26],
      [cornflower, -0.2, 0.52, -0.05, 0.19],
      [buttercups, 0.18, 0.4, 0.04, 0.12],
      [clover, -0.32, 0.32, -0.03, 0.17],
      [daisy, -0.1, 0.36, -0.02, 0.22],
    ];
    const D2 = [
      [seedHead, 0.4, 0.92, 0.08, 0.42],
      [dandelionClock, 0.24, 0.92, 0.05, 0.32],
      [poppy, -0.02, 0.86, -0.05, 0.3],
      [foxglove, -0.26, 0.96, -0.06, 0.11],
      [cornflower, 0.42, 0.66, 0.08, 0.2],
      [daisy, 0.12, 0.64, 0.04, 0.27],
      [dandelionClock, -0.42, 0.62, -0.08, 0.27],
      [poppy, 0.3, 0.44, 0.06, 0.27],
      [buttercups, -0.12, 0.46, -0.04, 0.12],
      [daisy, -0.32, 0.4, -0.05, 0.24],
      [clover, 0.06, 0.32, 0.02, 0.17],
    ];
    const D3 = [
      [seedHead, -0.3, 0.9, -0.08, 0.45],
      [daisy, 0.1, 0.9, 0.05, 0.3],
      [poppy, -0.12, 0.7, -0.05, 0.32],
      [cornflower, 0.34, 0.76, 0.08, 0.23],
      [buttercups, 0.24, 0.5, 0.05, 0.14],
      [clover, -0.3, 0.42, -0.04, 0.2],
      [daisy, 0.0, 0.42, 0, 0.26],
    ];
    const [big, small] = [M * (wide ? 0.3 : 0.36), M * (wide ? 0.17 : 0.2)];
    const bunny = [W * (wide ? 0.675 : 0.62), H - M * (wide ? 0.035 : 0.045), M * (wide ? 0.2 : 0.22)];
    h += rabbit(...bunny);
    // (the tall grass sways in three clumps along the bottom, the flowers in front of it)
    for (let g = 0; g < 3; g++) {
      const gw = W * 0.46;
      const gh = M * 0.13;
      h += el(
        'bx-blades',
        {
          left: `${fx(g * W * 0.32 - W * 0.05)}px`,
          width: `${fx(gw)}px`,
          height: `${fx(gh)}px`,
          '--d': `${fx(between(r, 3.5, 5))}s`,
          '--delay': `${fx(-g * 0.6)}s`,
        },
        `<svg width="100%" height="100%">${tallGrass(r, gw, gh, Math.round(gw / (M * 0.018)))}</svg>`
      );
    }
    for (const [f, size, list, turn, secs] of [
      [wide ? 0.09 : 0.12, big, D1, 1.6, 5.2],
      [wide ? 0.92 : 0.93, big * 0.94, D2, 1.8, 4.6],
      [wide ? 0.215 : 0.36, small, D3, 2.4, 3.9],
      ...(wide
        ? [
            [0.81, small * 1.1, D3, 2.2, 4.2],
            [0.56, small * 0.85, D3, 2.4, 3.7],
          ]
        : []),
    ])
      h += rocker(
        W * f,
        H + M * 0.012,
        [size * 0.62, size * 1.16, size * 0.62, size * 0.05],
        wildflowers(r, size, list),
        { turn, secs, delay: r() * secs }
      );
    // dandelion seeds on the air, and butterflies wandering about
    for (let i = 0; i < 3; i++) {
      const s = M * between(r, 0.024, 0.034);
      h += sprite('bx-seed', -s * 2, H * [0.36, 0.52, 0.66][i], s, s * 1.15, '-10 -11 20 23', SEED, {
        '--far': `${fx(W + s * 4)}px`,
        '--dy': `${fx(-H * between(r, 0.08, 0.2))}px`,
        '--rs': fx(r()),
        ...timing(r, 26, 40),
      });
    }
    BUTTERFLIES.slice(0, 3).forEach((colours, i) => {
      h += el(
        'bg-shape bg-float',
        {
          left: `${fx([16, 76, 47][i] + between(r, -5, 5))}%`,
          top: `${fx([70, 62, 80][i] + between(r, -4, 4))}%`,
          width: '5.5vmin',
          height: '5.5vmin',
          '--dx': `${fx(between(r, 12, 25) * (i % 2 ? -1 : 1))}vmin`,
          '--dy': `${fx(between(r, -14, 4))}vmin`,
          ...timing(r, 7, 11),
        },
        el('bx-flap', { '--sd': `${fx(between(r, 0.18, 0.26))}s` }, butterfly(...colours))
      );
    });
    layout.meadow = { hz, bow: [W * (wide ? 0.415 : 0.5), hz + M * 0.02], bunny, trail };
    return h;
  },

  // A swamp by moonlight: cypress trees and their reflections, mist drifting,
  // lily pads bobbing (some in flower, one with a frog on it), bubbles rising
  // and popping with little rings, reeds and cattails swaying, fireflies.
  swamp(r) {
    const { W, H, M, wide } = view();
    const horizon = H * 0.42;
    // (the moon is where no tree stands in front of it: above the one on the
    // right on a tall phone, and between two of them on anything wider)
    const [my, mr] = [H * 0.13, M * 0.034];
    const treetops = horizon - M * 0.54; // (the nearest ones reach no higher)
    const mx = W * (wide ? 0.552 : my + mr * 2 < treetops ? 0.7 : 0.5);
    let h = el('bg-glow', {
      background: `radial-gradient(circle at ${fx(mx)}px ${fx(my)}px, ${tint('accent', 26)}, ${tint('accent', 9)} ${fx(M * 0.13)}px, transparent ${fx(M * 0.3)}px), linear-gradient(var(--bg), #3c5242 ${fx((horizon / H) * 100)}%, #1f3027 ${fx((horizon / H) * 100)}%, #0f1a14)`,
    });
    // bald cypresses: a misty row far off, then bigger, darker ones nearer
    let trees = '';
    for (let i = 0; i < 7; i++) {
      trees += cypress(
        r,
        ((i + between(r, 0.2, 0.8)) / 7) * W,
        horizon,
        (M / 520) * between(r, 0.7, 1),
        '#38503f',
        'rgba(150,175,140,.3)'
      );
    }
    for (const t of [0.04, 0.3, 0.7, 0.96]) {
      trees += cypress(
        r,
        t * W + between(r, -20, 20),
        horizon,
        (M / 330) * between(r, 0.85, 1.15),
        '#17241c',
        'rgba(130,158,120,.5)'
      );
    }
    // the moon's light on the water: dashes below it, wider and fainter nearer to us
    let glade = '';
    for (let i = 0; i < 13; i++) {
      const t = (i / 13) ** 1.2;
      const half = mr * (0.5 + t * 1.5) * between(r, 0.5, 1);
      glade += `<path d="M${fx(mx + between(r, -0.4, 0.4) * mr * (1 + t) - half)} ${fx(horizon + 5 + (H - horizon) * 0.55 * t)}h${fx(half * 2)}" style="stroke-opacity:${fx(0.5 - t * 0.36)}"/>`;
    }
    h += screen(
      `<circle cx="${fx(mx)}" cy="${fx(my)}" r="${fx(mr)}" style="fill:#e9f0cf"/><path d="${oval(mx - mr * 0.3, my - mr * 0.26, mr * 0.2, mr * 0.18)}${oval(mx + mr * 0.34, my + mr * 0.02, mr * 0.14, mr * 0.13)}${oval(mx - mr * 0.02, my + mr * 0.48, mr * 0.24, mr * 0.2)}" style="fill:#cbd6ab;fill-opacity:.8"/>` +
        `<g style="stroke:#dfeac0;stroke-width:${fx(Math.max(1.4, M * 0.004))};stroke-linecap:round">${glade}</g>` +
        // reflections first (upside down, faint), then the trees and the waterline
        `<g transform="translate(0 ${fx(horizon * 2)}) scale(1 -1)" style="opacity:.22">${trees}</g>` +
        trees +
        `<path d="M0 ${fx(horizon)}H${fx(W)}" style="stroke:#9fb894;stroke-opacity:.25;stroke-width:1.5"/>`
    );
    // Light glinting on the water: fourteen glints, coming and going three
    // at a time (each three is one piece that fades in and out, with its
    // glints drawn inside it: fewer moving pieces for the browser to look at
    // on every frame, and on the water it looks the same).
    const glints = [];
    for (let i = 0; i < 14; i++) {
      const y = horizon + Math.pow(r(), 1.5) * (H - horizon) * 0.9 + 6;
      const w = between(r, 3, 12) * (1 + (y - horizon) / (H - horizon));
      glints.push({
        line: `<i style="left:${fx(r() * 95)}%;top:${fx(y)}px;width:${fx(w)}vmin"></i>`,
        vars: { '--o': 0.35, '--rs': fx(r()), ...timing(r, 4, 8) },
      });
    }
    for (let i = 0; i < glints.length; i += 3) {
      h += el(
        'bg-pulse bx-glints',
        glints[i].vars,
        glints
          .slice(i, i + 3)
          .map((g) => g.line)
          .join('')
      );
    }
    // mist drifting low over the water
    for (let i = 0; i < 4; i++) {
      h += el('bg-shape bg-float', {
        left: `${fx(between(r, -40, 40))}%`,
        top: `${fx(((horizon - M * 0.08) / H) * 100 + i * 7)}%`,
        width: '110vw',
        height: `${fx(between(r, 10, 18))}vmin`,
        background: 'radial-gradient(closest-side, rgba(214,232,200,.13), transparent)',
        '--dx': `${fx(between(r, 15, 35))}vw`,
        '--dy': '0px',
        ...timing(r, 28, 46),
      });
    }
    // lily pads: flattened by distance, bigger near the bottom; some in flower
    const pads = [];
    for (let i = 0; i < 16; i++) {
      const t = (i + r()) / 16;
      const y = horizon + M * 0.04 + Math.pow(t, 1.3) * (H - horizon - M * 0.06);
      // (somewhere that isn't on top of another pad, if a few tries find it)
      let x = 0;
      for (let k = 0; k < 6; k++) {
        x = between(r, 0.04, 0.96) * W;
        if (!pads.some((p) => Math.abs(p.x - x) < M * 0.2 && Math.abs(p.y - y) < M * (0.05 + t * 0.09)))
          break;
      }
      pads.push({ t, x, y });
    }
    // the frog's pad: one near us and near the middle, where no reeds stand in front of it
    const sitting = pads
      .map((p, i) => [i, p.t > 0.5 && p.t < 0.92 ? Math.abs(p.x - W * 0.5) : W])
      .reduce((best, p) => (p[1] < best[1] ? p : best))[0];
    layout.swamp = { pads: [] };
    pads.forEach((p, i) => {
      const w = M * (0.07 + p.t * 0.2);
      const flat = 0.3 + p.t * 0.18;
      const flower = r() < 0.35;
      if (i !== sitting) layout.swamp.pads.push([fx(p.x), fx(p.y), fx(w)]);
      h += el(
        // (the far pads lie still: they're small, and bobbed by a pixel or two, too little to see)
        p.t < 0.5 ? 'bg-shape' : 'bg-shape bg-float',
        {
          left: `${fx(p.x - w / 2)}px`,
          top: `${fx(p.y - w * 0.4)}px`,
          width: `${fx(w)}px`,
          height: `${fx(w * 0.8)}px`,
          '--dx': `${fx(between(r, -0.6, 0.6))}vmin`,
          '--dy': `${fx(between(r, 0.2, 0.5))}vmin`,
          ...timing(r, 3, 5),
        },
        `<svg viewBox="-50 -50 100 80">${lilyPad(between(r, -1.2, 1), flat)}${flower && i !== sitting ? `<g transform="translate(${fx(between(r, -10, 10))} -2)">${WATER_LILY}</g>` : ''}${i === sitting ? `<g transform="translate(-6 3) scale(.82)">${FROG}<g class="bx-croak">${FROG_THROAT}</g></g>` : ''}</svg>`
      );
    });
    h += '<div class="bg-full bx-pond"></div>'; // (in the win, frogs leap over the pads here)
    // bubbles rising from the water and popping, each with a ring spreading
    for (let i = 0; i < 12; i++) {
      const t = r();
      const y = horizon + M * 0.03 + t * (H - horizon - M * 0.05);
      const s = 1.2 + t * 2.2;
      const tm = timing(r, 3.5, 7);
      const at = { left: `${fx(r() * 96)}%`, top: `${fx(y)}px` };
      h += el('bx-sripple', { ...at, width: `${fx(s * 5)}vmin`, height: `${fx(s * 1.6)}vmin`, ...tm });
      h += el('bx-bubble', { ...at, width: `${fx(s)}vmin`, height: `${fx(s)}vmin`, ...tm });
    }
    // reeds and cattails at both sides
    for (const side of [0, 1]) {
      const rw = W * 0.3;
      const rh = H * 0.34;
      h += el(
        'bx-blades',
        {
          left: side ? 'auto' : '-2vw',
          right: side ? '-2vw' : 'auto',
          width: `${fx(rw)}px`,
          height: `${fx(rh)}px`,
          '--d': `${fx(between(r, 4.5, 6))}s`,
          '--delay': `${fx(-side * 2)}s`,
        },
        `<svg width="100%" height="100%">${cattails(r, rw, rh, side)}</svg>`
      );
    }
    // fireflies
    for (let i = 0; i < 14; i++) {
      h += el('bg-shape bg-firefly', {
        left: `${fx(r() * 100)}%`,
        top: `${fx(between(r, 25, 85))}%`,
        width: '1vmin',
        height: '1vmin',
        'border-radius': '50%',
        background: '#e6ff8a',
        'box-shadow': '0 0 1.6vmin #d4ff5a',
        '--dx': `${fx(between(r, -8, 8))}vmin`,
        '--dy': `${fx(between(r, -8, 8))}vmin`,
        ...timing(r, 4, 8),
      });
    }
    return h;
  },

  alleycat,
};

// ---------------- Aurora ----------------

const GREEN = '#5cefbb'; // the lights
const VIOLET = '#c59cff';
/**
 * One curtain of the northern lights, twice as wide as it's shown so that it can
 * slide by half and start again: rays side by side along a line that waves and
 * folds, bright at its lower edge and fading upward from `low` into `high`.
 */
function auroraCurtain(r, id, low, high, glow = 1) {
  const [a, b, c, d] = [r() * 7, r() * 7, r() * 7, r() * 7]; // (where each wave starts)
  const fold = between(r, 60, 105);
  /** Where its lower edge is, `t` (0 to 1000) of the way along one period: [x, y]. */
  const edge = (t) => {
    const w = (t * Math.PI) / 500;
    return [
      t + fold * Math.sin(2 * w + a) * 0.9 + 26 * Math.sin(5 * w + b),
      318 + 40 * Math.sin(w + c) + 22 * Math.sin(3 * w + d),
    ];
  };
  /** How tall the rays are there. */
  const tall = (t) => {
    const w = (t * Math.PI) / 500;
    return 178 + 46 * Math.sin(2 * w + c) + 26 * Math.sin(5 * w + d);
  };
  const step = 1000 / 88;
  const heights = Array.from({ length: 88 }, () => between(r, 0.72, 1.12));
  const lights = Array.from({ length: 88 }, () => between(r, 0.55, 1));
  let rays = '';
  for (const from of [-1000, 0, 1000, 2000])
    for (let i = 0; i < 88; i++) {
      const [x0, y0] = edge(i * step);
      const [x1, y1] = edge((i + 1) * step);
      const x = from + Math.min(x0, x1);
      if (x > 2000 || from + Math.max(x0, x1) < 0) continue;
      const [h0, h1] = [tall(i * step) * heights[i], tall((i + 1) * step) * heights[(i + 1) % 88]];
      rays += `<path d="M${fx(from + x0)} ${fx(y0)}V${fx(y0 - h0)}L${fx(from + x1 + (x1 > x0 ? 0.8 : -0.8))} ${fx(y1 - h1)}V${fx(y1)}Z" style="fill:url(#${id});fill-opacity:${fx(Math.min(1, lights[i] * glow))}"/>`;
    }
  return `<svg viewBox="0 0 2000 400" preserveAspectRatio="none"><defs>${lin(id, [
    [0, high, 0],
    [0.3, high, 0.16],
    [0.6, mix(low, high, 0.45), 0.3],
    [0.88, low, 0.66],
    [0.965, mix(low, '#ffffff', 0.45), 0.8],
    [1, low, 0],
  ])}</defs>${rays}</svg>`;
}
/** Curtains one behind another: [where its lower edge hangs (px from the top), how tall (px), its colours, how strong] each, swaying and sliding along. */
const auroraCurtains = (r, name, list, glow = 1) =>
  list
    .map(([foot, tall, low, high, o], i) =>
      el(
        'bx-curtain',
        { top: `${fx(foot - tall * 0.86)}px`, height: `${fx(tall)}px`, opacity: o, ...timing(r, 9, 15) },
        el(
          'bx-slide',
          { '--d': `${fx(between(r, 80, 130))}s`, '--delay': `${fx(-r() * 100)}s` },
          auroraCurtain(r, `bx-${name}${i}`, low, high, glow)
        )
      )
    )
    .join('');

/**
 * Mountains under snow, standing on `foot`: [x, height, half its width] each,
 * from the back to the front. colours: [the rock in the light and in the shade,
 * the snow in the light and in the shade].
 */
function snowPeaks(r, peaks, foot, [rock, dark, snow, blue]) {
  let h = '';
  for (const [x, t, w] of peaks) {
    const top = foot - t;
    // the ridge down its middle, a little crooked
    const ridge = [
      [x, top],
      [x + w * between(r, 0.02, 0.09), top + t * 0.24],
      [x - w * between(r, 0.02, 0.08), top + t * 0.52],
      [x + w * between(r, 0.02, 0.1), foot],
    ];
    h +=
      poly([ridge[0], ...[...ridge.slice(1)], [x - w, foot]], `fill:${rock}`) +
      poly([...ridge, [x + w, foot]], `fill:${dark}`);
    // its snow: down both sides from the top, in tongues
    const line = between(r, 0.5, 0.64); // how far down it lies
    /** The edge of the snow on one side (-1 left, 1 right): tongues of it, from the outside in to the ridge. */
    const tongues = (side) => {
      const pts = [];
      const n = 6;
      for (let i = 0; i <= n; i++) {
        const k = 1 - i / n; // 1 at the outer edge, 0 at the ridge
        const down =
          t * (line + (i % 2 ? between(r, 0.1, 0.2) : -between(r, 0.02, 0.1)) * (k > 0.98 ? 0 : 1));
        pts.push([x + side * w * (down / t) * k, top + down]);
      }
      return pts;
    };
    h +=
      poly([[x, top], ...tongues(-1), ridge[1]], `fill:${snow}`) +
      poly([[x, top], ridge[1], ...tongues(1).reverse()], `fill:${blue}`);
  }
  return h;
}
/** A pine under snow standing on (0, 0), s tall: boughs in tiers, with snow lying on them. */
function snowyPine(s) {
  let h = `<ellipse rx="${fx(s * 0.15)}" ry="${fx(s * 0.018)}" style="fill:#1f3a4d;fill-opacity:.4"/><path d="M${fx(-s * 0.03)} 0V${fx(-s * 0.16)}H${fx(s * 0.03)}V0Z" style="fill:#22303d"/>`;
  for (const [y, w, t] of [
    [0.1, 0.27, 0.34],
    [0.32, 0.22, 0.31],
    [0.52, 0.165, 0.27],
    [0.7, 0.11, 0.3],
  ]) {
    const [foot, top] = [-s * y, -s * (y + t)];
    /** A place on the edge of this tier: `k` of the way down it, on one side (-1 left, 1 right). */
    const at = (k, side) => [side * s * w * k, top + (foot - top) * k];
    const [l, m] = [at(1, -1), at(1, 1)];
    h +=
      `<path d="M0 ${fx(top)}L${fx(l[0])} ${fx(l[1])}Q${fx(-s * w * 0.5)} ${fx(foot + s * 0.035)} 0 ${fx(foot)}T${fx(m[0])} ${fx(m[1])}Z" style="fill:#1d3646"/>` +
      `<path d="M0 ${fx(top)}L${at(0.92, -1).map(fx).join(' ')}Q${fx(-s * w * 0.52)} ${fx(top + (foot - top) * 0.78)} ${at(0.52, -0.5).map(fx).join(' ')}Q${fx(-s * w * 0.08)} ${fx(top + (foot - top) * 0.82)} ${at(0.5, 0.42).map(fx).join(' ')}Q${fx(s * w * 0.5)} ${fx(top + (foot - top) * 0.74)} ${at(0.84, 1).map(fx).join(' ')}Z" style="fill:#a5cdd6"/>` +
      `<path d="M0 ${fx(top)}L${at(0.5, 0.42).map(fx).join(' ')}Q${fx(s * w * 0.5)} ${fx(top + (foot - top) * 0.74)} ${at(0.84, 1).map(fx).join(' ')}Z" style="fill:#7ba4b8"/>`;
  }
  return h;
}
// An igloo standing on (0, 0), 100 across, with a lamp lit inside.
const IGLOO = (() => {
  // its blocks: courses that go round the dome, and the joints between them
  let joints = '';
  const rows = [0, 15, 29, 40];
  rows.forEach((y, i) => {
    const half = Math.sqrt(47 * 47 - y * y);
    if (y) joints += `M${fx(-half)} ${-y}Q0 ${fx(-y + 9 - y * 0.12)} ${fx(half)} ${-y}`;
    const n = 7 - i;
    const up = rows[i + 1] ?? 46;
    const over = Math.sqrt(Math.max(0, 47 * 47 - up * up));
    for (let k = 1; k < n * 2; k += 2) {
      const t = (k + (i % 2 ? 1 : 0)) / (n * 2);
      if (t >= 1) continue;
      const sag = 4 * t * (1 - t); // (how far down a course bends there)
      joints += `M${fx(-half + 2 * half * t)} ${fx(-y + (y ? 4.5 - y * 0.06 : 0) * sag)}L${fx(-over + 2 * over * t)} ${fx(-up + (4.5 - up * 0.06) * sag)}`;
    }
  });
  return (
    `<ellipse cx="4" cy="1" rx="58" ry="5" style="fill:#1f3a4d;fill-opacity:.45"/>` +
    `<path d="M-47 0A47 47 0 0 1 47 0Q0 9 -47 0Z" style="fill:url(#bx-igloo)"/><path d="${joints}" style="fill:none;stroke:#5f8aa1;stroke-opacity:.65;stroke-width:1"/>` +
    // the way in: a tunnel of blocks with lamplight in it
    `<path d="M-33 5V-9A17 17 0 0 1 1 -9V5Q-16 9 -33 5Z" style="fill:#d3e8ed"/><path d="M-33 -9H-28M-31.4 -17L-26.8 -14.6M-24.4 -23.8L-21.8 -19.2M-7.6 -23.8L-10.2 -19.2M-.6 -17L-5.2 -14.6M1 -9H-4M-16 -26V-20.5" style="stroke:#7fa6b8;stroke-width:1"/>` +
    `<path d="M-28 5.6V-8A12 12 0 0 1 -4 -8V5.6Q-16 8 -28 5.6Z" style="fill:url(#bx-lamplit)"/><path d="M-28 5.6V-8A12 12 0 0 1 -16 -20Q-24 -14 -24 -6V6.4Z" style="fill:#c9793a;fill-opacity:.55"/>` +
    `<path d="M-30 -36A47 47 0 0 1 14 -45Q-10 -46 -30 -36Z" style="fill:#fff;fill-opacity:.6"/>`
  );
})();
/** A husky sitting on (0, 0) with its back to us, 53 tall, looking up at the sky. scarf: the colour of its scarf. */
const husky = (coat, scarf) =>
  `<ellipse cx="2" cy="0" rx="18" ry="2.6" style="fill:#1f3a4d;fill-opacity:.45"/>` +
  // its back, darker down the middle, and its pale haunches
  `<path d="M-13.5 0C-16.5 -8 -15 -18 -10.5 -24C-8 -28 -5 -30 0 -30C5 -30 8 -28 10.5 -24C15 -18 16.5 -8 13.5 0Q0 2.6 -13.5 0Z" style="fill:${coat}"/>` +
  `<path d="M0 -28C3.6 -19 3.8 -9 0 1.2C-3.8 -9 -3.6 -19 0 -28Z" style="fill:#16283a;fill-opacity:.28"/>` +
  `<path d="M-13.5 0C-16 -7 -15.2 -14 -12.8 -19.4L-11.8 -15.6L-10 -15.4L-9.6 -11.6L-7.8 -10.6L-8 -6.6L-6.4 -5L-7 1.2Q-10.6 1 -13.5 0ZM13.5 0C16 -7 15.2 -14 12.8 -19.4L11.8 -15.6L10 -15.4L9.6 -11.6L7.8 -10.6L8 -6.6L6.4 -5L7 1.2Q10.6 1 13.5 0Z" style="fill:#dbe9ee"/>` +
  // ears, head, and the pale fur of its cheeks
  `<path d="M-10 -41L-9.4 -53.4Q-4.6 -51 -2.2 -46ZM10 -41L9.4 -53.4Q4.6 -51 2.2 -46Z" style="fill:${coat}"/><path d="M-10 -41L-9.4 -53.4Q-8.2 -48.6 -7.6 -43.6ZM10 -41L9.4 -53.4Q8.2 -48.6 7.6 -43.6Z" style="fill:#dbe9ee;fill-opacity:.55"/>` +
  `<path d="M-10.4 -37C-10.8 -44 -6 -47.6 0 -47.6C6 -47.6 10.8 -44 10.4 -37L12.2 -33.8L9.8 -33L9.4 -29.8L6 -30.4Q0 -27.6 -6 -30.4L-9.4 -29.8L-9.8 -33L-12.2 -33.8Z" style="fill:${coat}"/>` +
  `<path d="M-10.4 -39L-12.2 -33.8L-9.8 -33L-9.4 -29.8L-6 -30.4Q-8.6 -34 -8 -39.6ZM10.4 -39L12.2 -33.8L9.8 -33L9.4 -29.8L6 -30.4Q8.6 -34 8 -39.6Z" style="fill:#dbe9ee"/>` +
  `<path d="M0 -46.8C2 -42 2 -37 0 -32C-2 -37 -2 -42 0 -46.8Z" style="fill:#16283a;fill-opacity:.24"/>` +
  `<path d="M-9.8 -31.4Q0 -26.8 9.8 -31.4L10.6 -27.6Q0 -22.4 -10.6 -27.6Z" style="fill:${scarf}"/><path d="M4.4 -25.4L9 -26.8L11 -15.6L8.6 -15.8L7.6 -14.8L6.2 -15.6Z" style="fill:${scarf}"/><path d="M4.4 -25.4L9 -26.8L9.4 -24.6L4.8 -23.2Z" style="fill:#16283a;fill-opacity:.18"/>`;
// The husky's tail, curling up from (0, 0): pale, and grey along its top.
const HUSKY_TAIL =
  '<path d="M-2 1.6C4 4.4 14.4 3 16 -6.4C17.2 -13.6 11.6 -18 6.8 -15.4C2.8 -13 4 -7.6 8 -8.2C6.6 -5.6 3 -4.6 -.6 -5Z" style="fill:#dbe9ee"/><path d="M15.4 -3.6C18 -12.4 12.4 -18.4 6.8 -15.4C11 -15 13.4 -11.6 12.2 -6.6L13.8 -7Z" style="fill:#8fa3b3"/>';
// The paints of Aurora's drawings: the igloo's wall and its lamplight, and the light on the snow outside it.
const AURORA_PAINT = defs(
  lin(
    'bx-igloo',
    [
      [0, '#d9ecf0'],
      [0.5, '#a9cbd8'],
      [1, '#6d96ae'],
    ],
    [0.1, 0, 0.9, 0.6]
  ) +
    lin('bx-lamplit', [
      [0, '#ffb75c'],
      [1, '#fff0c0'],
    ]) +
    rad('bx-doorlight', [
      [0, '#ffd894', 0.75],
      [1, '#ffd894', 0],
    ])
);

/**
 * Aurora: curtains of the northern lights over snowy mountains and the lake that
 * mirrors them, two huskies by an igloo watching.
 */
function aurora(r) {
  const { W, H, M, wide } = view();
  const hz = H * (wide ? 0.68 : 0.655); // the lake's far shore
  const near = H * (wide ? 0.83 : 0.82); // where the snow on our side begins
  /** A height in pixels as a share of the window's, in %. */
  const pct = (y) => fx((y / H) * 100);
  let h =
    AURORA_PAINT +
    el('bg-glow', {
      background: `radial-gradient(ellipse 75% 24% at 50% ${pct(hz)}%, rgba(92, 239, 187, 0.3), transparent), linear-gradient(#1a2940, #223a54 ${pct(hz * 0.5)}%, #2f5a70 ${pct(hz)}%, #28495f ${pct(hz)}%, #1d3549 ${pct(near)}%)`,
    });
  let stars = '';
  for (let i = 0; i < 110; i++) {
    const y = r() ** 1.2 * hz * 0.92;
    stars += `<circle cx="${fx(r() * W)}" cy="${fx(y)}" r="${fx(between(r, 0.5, 1.5))}" style="fill:#ecf7f6;fill-opacity:${fx(between(r, 0.25, 0.8) * (1 - (y / hz) * 0.5))}"/>`;
  }
  h += strip(stars, 0, hz);
  for (let i = 0; i < 8; i++)
    h += el('bg-shape bg-twinkle', {
      left: `${fx(r() * 100)}%`,
      top: `${fx(r() * pct(hz) * 0.7)}%`,
      width: '0.7vmin',
      height: '0.7vmin',
      'border-radius': '50%',
      background: '#ecf7f6',
      ...timing(r, 3, 6),
    });
  h += auroraCurtains(
    r,
    'aur',
    wide
      ? [
          [hz * 0.36, H * 0.36, VIOLET, '#8f7bff', 0.62],
          [hz * 0.52, H * 0.46, GREEN, VIOLET, 0.92],
          [hz * 0.7, H * 0.42, '#4fd8d0', GREEN, 0.6],
        ]
      : [
          [hz * 0.28, H * 0.27, VIOLET, '#8f7bff', 0.6],
          [hz * 0.5, H * 0.36, GREEN, VIOLET, 0.92],
          [hz * 0.72, H * 0.32, '#4fd8d0', GREEN, 0.62],
        ]
  );
  h += '<div class="bg-full bx-heavens"></div>'; // (the win's lights go here: behind the mountains)
  // the mountains, a far range and a near one: [x (of W), height, half its width (of M)]
  const far = wide
    ? [
        [0.03, 0.2, 0.2],
        [0.4, 0.2, 0.22],
        [0.96, 0.24, 0.24],
        [0.16, 0.3, 0.27],
        [0.6, 0.27, 0.26],
        [0.8, 0.36, 0.31],
      ]
    : [
        [0.04, 0.3, 0.28],
        [0.58, 0.26, 0.27],
        [0.3, 0.42, 0.36],
        [0.86, 0.46, 0.4],
      ];
  const low = wide
    ? [
        [-0.01, 0.12, 0.2],
        [0.28, 0.13, 0.21],
        [0.5, 0.11, 0.2],
        [0.7, 0.12, 0.2],
        [0.91, 0.14, 0.22],
      ]
    : [
        [-0.03, 0.15, 0.25],
        [0.47, 0.15, 0.25],
        [0.7, 0.13, 0.22],
        [1.02, 0.16, 0.26],
      ];
  /** Those, in pixels. */
  const px = (list) => list.map(([x, t, w]) => [W * x, M * t, M * w]);
  // pines along the far shore, too far off to tell apart
  let wood = `M0 ${fx(hz + 1)}`;
  for (let x = 0; x < W + 8; x += M * 0.014) {
    const t = M * between(r, 0.012, 0.03) * (0.7 + 0.5 * Math.sin(x / (M * 0.13)) ** 2);
    wood += `L${fx(x)} ${fx(hz - t * 0.3)}L${fx(x + M * 0.007)} ${fx(hz - t)}`;
  }
  const land1 =
    snowPeaks(r, px(far), hz, ['#5d7f95', '#3b5a72', '#b4dbde', '#7ba6ba']) +
    snowPeaks(r, px(low), hz, ['#47677d', '#2d4b61', '#8fbcc7', '#5f8aa0']) +
    `<path d="${wood}L${fx(W + 8)} ${fx(hz + 1)}Z" style="fill:#1b3344"/>`;
  h += strip(land1, hz - M * (wide ? 0.38 : 0.48), hz + 1);
  // the lake: the mountains upside down in it, darker, and light on its ripples
  h += strip(
    `<g transform="translate(0 ${fx(hz * 1.6)}) scale(1 -.6)" style="opacity:.36">${land1}</g>` +
      `<rect y="${fx(hz)}" width="${fx(W)}" height="1.4" style="fill:#a8ded9;fill-opacity:.5"/>`,
    hz,
    near + M * 0.06
  );
  for (const n of [0, 1]) {
    let d = '';
    for (let i = 0; i < Math.round((W / M) * 15); i++) {
      const t = r();
      const long = M * (0.02 + 0.09 * t) * between(r, 0.6, 1.3);
      d += `M${fx(r() * W - long / 2)} ${fx(hz + 5 + (near - hz) * t)}h${fx(long)}`;
    }
    h += el(
      'bv-shimmer',
      { inset: '0', '--delay': `${n * -1.7}s` },
      strip(
        `<path d="${d}" style="stroke:${n ? '#8df5d0' : '#cdb6ff'};stroke-opacity:.6;stroke-width:1.5;stroke-linecap:round"/>`,
        hz,
        near + M * 0.05
      )
    );
  }
  h += '<div class="bg-full bx-lake"></div>'; // (and the light they throw on the lake here)
  // the snow on our side, with pines, the igloo and the huskies on it
  const bank = (y, amp, ph) =>
    Array.from({ length: 8 }, (_, i) => [(W * i) / 7, y + M * amp * Math.sin(i * 1.5 + ph)]);
  let front = '';
  /** Pines standing on the snow: [x (of W), y (of H), height (of M)] each. */
  const pines = (list) => {
    for (const [x, y, s] of list) front += put(snowyPine(M * s), W * x, H * y, 1);
  };
  front += land(bank(near, 0.018, 0.4), W, H, '#628b9f');
  if (wide)
    pines([
      [0.115, 0.85, 0.2],
      [0.975, 0.845, 0.2],
      [0.17, 0.865, 0.15],
      [0.045, 0.88, 0.32],
    ]);
  else
    pines([
      [0.2, 0.835, 0.21],
      [0.965, 0.84, 0.25],
      [0.07, 0.86, 0.37],
    ]);
  const [ix, iy, ik] = wide ? [W * 0.76, H * 0.885, M * 0.0027] : [W * 0.72, H * 0.885, M * 0.0036];
  front += put(IGLOO, ix, iy, ik);
  front += `<ellipse cx="${fx(ix - 16 * ik)}" cy="${fx(iy + 9 * ik)}" rx="${fx(34 * ik)}" ry="${fx(8 * ik)}" style="fill:url(#bx-doorlight)"/>`;
  const dogs = wide
    ? [
        [0.6, 0.905, 0.0021, '#3c536a', '#e2685f'],
        [0.645, 0.915, 0.0018, '#6b7f90', '#f0b84c'],
      ]
    : [
        [0.36, 0.905, 0.0026, '#3c536a', '#e2685f'],
        [0.47, 0.915, 0.0022, '#6b7f90', '#f0b84c'],
      ];
  for (const [x, y, k, coat, scarf] of dogs) front += put(husky(coat, scarf), W * x, H * y, M * k);
  front += land(bank(H * 0.955, 0.014, 2.2), W, H, '#456d84');
  h += strip(front, H * (wide ? 0.85 : 0.835) - M * 0.4);
  // the huskies' tails, wagging
  for (const [i, [x, y, k]] of dogs.entries())
    h += sprite(
      'bx-wag',
      W * x + M * k * 4,
      H * y - M * k * 19,
      M * k * 22,
      M * k * 22,
      '-4 -17 22 22',
      HUSKY_TAIL,
      { '--d': `${i ? 0.52 : 0.44}s`, '--delay': `${-i * 0.3}s` }
    );
  layout.aurora = { hz, near };
  return h;
}

/**
 * Win: the lights surge: bright new curtains rise behind the mountains, a corona
 * flares overhead, and the lake shines with it.
 */
function auroraWin(r, W, H) {
  const { hz, near } = layout.aurora;
  const sky =
    '<div class="bx-corona"></div>' +
    el(
      'bx-surge',
      {},
      auroraCurtains(
        r,
        'surge',
        [
          [hz * 0.34, H * 0.34, VIOLET, '#ff9ed8', 0.95],
          [hz * 0.62, H * 0.44, GREEN, VIOLET, 1],
          [hz * 0.92, H * 0.4, '#7dffb2', '#4fd8d0', 0.95],
        ],
        1.7
      )
    );
  const lake = el('bx-lakelight', {
    top: `${fx(hz)}px`,
    height: `${fx(near - hz + Math.min(W, H) * 0.05)}px`,
  });
  return [sky, lake];
}

// ---------------- pieces used by several designs and their win effects ----------------

// ---------------- Cosmos ----------------
// Its soft lights: [name, colour, how strong in the middle].
const COSMOS_LIGHTS = [
  ['cream', '#ffe9c4', 0.5],
  ['lilac', '#c0a4ff', 0.34],
  ['violet', '#8a62f0', 0.34],
  ['blue', '#5f86ff', 0.32],
  ['rose', '#ff6fae', 0.4],
  ['wine', '#a13a9c', 0.34],
  ['dust', '#0b0718', 0.8],
];
/** The paint of those lights, for <defs>: each a soft round patch. */
const cosmosPaint = () =>
  COSMOS_LIGHTS.map(([name, c, o]) =>
    rad(`bx-${name}`, [
      [0, c, o],
      [0.45, c, o * 0.42],
      [1, c, 0],
    ])
  ).join('');
/** A soft patch of one of those lights. */
const patch = (light, x, y, rx, ry = rx, turn = 0, o = 1) =>
  `<ellipse cx="${fx(x)}" cy="${fx(y)}" rx="${fx(rx)}" ry="${fx(ry)}"${turn ? ` transform="rotate(${fx(turn)} ${fx(x)} ${fx(y)})"` : ''} style="fill:url(#bx-${light})${o < 1 ? `;fill-opacity:${fx(o)}` : ''}"/>`;

/**
 * A spiral galaxy seen from straight above, in -100..100: arms of soft light
 * winding out from the middle, dark dust along their inner sides, clouds
 * where stars are being born, and thousands of stars. detail: 0 to 1.
 */
function spiral(r, arms = 2, detail = 1) {
  const WIND = 2.4; // how many half turns an arm makes
  /** A place on arm k, `t` of the way out (0 to 1), `off` to one side: [x, y, the way to it from the middle]. */
  const on = (k, t, off = 0) => {
    const a = (k * 360) / arms + t ** 0.62 * WIND * 180;
    const d = 7 + 86 * t + off;
    return [...go(0, 0, a, d), a];
  };
  let h =
    patch('violet', 0, 0, 100, 100, 0, 0.9) +
    patch('blue', 0, 0, 76, 76, 0, 0.9) +
    patch('lilac', 0, 0, 48, 48, 0, 0.8);
  let dust = '';
  let births = '';
  const n = Math.round(52 * detail);
  for (let k = 0; k < arms; k++)
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const s = 7 + 17 * t;
      const [x, y, a] = on(k, t, between(r, -0.35, 0.35) * s);
      const light =
        t < 0.1
          ? 'cream'
          : pick(r, t < 0.45 ? ['lilac', 'lilac', 'blue'] : ['violet', 'blue', 'blue', 'lilac']);
      // (each is long the way the arm goes: across the line to the middle, and a little outward)
      h += patch(light, x, y, s * between(r, 1.2, 1.7), s * between(r, 0.62, 0.95), a + 12, 1 - t * 0.4);
      // a fainter branch off its outer side
      if (t > 0.3 && t < 0.8) {
        const [u, v, b] = on(k, t, s * (0.9 + (t - 0.3) * 1.4));
        h += patch('blue', u, v, s * 0.9, s * 0.4, b + 20, 0.55);
      }
      if (t > 0.1 && t < 0.9) {
        const [u, v, b] = on(k, t, -s * between(r, 0.5, 0.72));
        dust += patch(
          'dust',
          u,
          v,
          s * between(r, 0.9, 1.3),
          s * between(r, 0.16, 0.26),
          b + 12,
          0.7 - t * 0.35
        );
      }
      if (t > 0.12 && r() < 0.5) {
        const [p, q] = on(k, t, between(r, -0.3, 0.5) * s);
        const w = between(r, 1.4, 3.8);
        births += patch('rose', p, q, w, w);
      }
    }
  /** A place for a star in an arm: most near its middle line. */
  const inArm = () => {
    const t = r() ** 0.8;
    return on(Math.floor(r() * arms), t, (r() + r() + r() - 1.5) * (7 + 17 * t));
  };
  /** And one anywhere in the disc. */
  const anywhere = () => go(0, 0, r() * 360, 96 * Math.sqrt(r()));
  return (
    h +
    starDust(r, 900 * detail, anywhere, [0.3, 0.7], [0.2, 0.7]) +
    dust +
    births +
    starDust(
      r,
      1500 * detail,
      inArm,
      [0.32, 1.25],
      [0.35, 1],
      ['#ffffff', '#cfdcff', '#a9b8ff', '#ffe2b8', '#ffc3dd']
    ) +
    patch('cream', 0, 0, 38, 25, 30) +
    patch('cream', 0, 0, 18, 13, 30)
  );
}

/** A far-off galaxy at (x, y), `s` from its middle to its edge, turned by `a`: seen edge on (kind 0), as a soft ball (1), or at a slant (2). */
function farGalaxy(kind, x, y, s, a) {
  const inner = [
    patch('lilac', 0, 0, 100, 13) +
      patch('cream', 0, 0, 34, 15) +
      '<path d="M-78 1.500Q0-3 78 1.500Q0 4 -78 1.500Z" style="fill:#0b0718;fill-opacity:.75"/>',
    patch('cream', 0, 0, 62, 50, 0, 0.8) + patch('cream', 0, 0, 24, 20),
    patch('blue', 0, 0, 100, 44) +
      patch('lilac', -34, -12, 46, 12, 12) +
      patch('lilac', 34, 12, 46, 12, 12) +
      patch('cream', 0, 0, 26, 17),
  ][kind];
  return `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${a}) scale(${fx(s / 100)})">${inner}</g>`;
}

/** A giant ringed planet, 100 from its middle to its edge, about (0, 0): [the far half of its rings, the planet, the near half]. */
function ringedPlanet() {
  const bands = [
    [-100, '#7a4d94'],
    [-72, '#9a63a8'],
    [-52, '#d08cae'],
    [-34, '#f0b79c'],
    [-10, '#e79a8c'],
    [8, '#ffd9ac'],
    [26, '#e4a08f'],
    [44, '#b8729f'],
    [66, '#84509a'],
  ];
  const belts = bands
    .map(([y, c]) => `<path d="M-104 ${y}Q0 ${y + 22} 104 ${y}V110H-104Z" style="fill:${c}"/>`)
    .join('');
  /** One half of the rings: side -1 is behind the planet, 1 in front of it. */
  const half = (side) =>
    [
      [208, '#f4cfae', 0.55, 13],
      [189, '#d9a6c4', 0.7, 16],
      [166, '#ffe6c8', 0.85, 19],
      [141, '#b98bd0', 0.6, 14],
    ]
      .map(
        ([q, c, o, w]) =>
          `<path d="M${-q} 0A${q} ${fx(q * 0.25)} 0 0 ${side < 0 ? 1 : 0} ${q} 0" style="fill:none;stroke:${c};stroke-opacity:${o};stroke-width:${w * 0.6}"/>`
      )
      .join('');
  return [
    half(-1),
    `<g clip-path="url(#bx-globe)"><circle r="101" style="fill:#5f3a7d"/>${belts}<path d="M-100 -4Q0 34 100 -4V8Q0 48 -100 8Z" style="fill:#2a1238;fill-opacity:.4"/><ellipse cx="34" cy="40" rx="17" ry="7" style="fill:#fff1d6;fill-opacity:.55"/><circle r="102" style="fill:url(#bx-night)"/></g><circle r="99.5" style="fill:none;stroke:#24103a;stroke-width:2.500"/>`,
    half(1),
  ];
}

/**
 * Cosmos: a great spiral galaxy, tilted and turning slowly, among coloured
 * clouds of gas and stars, with smaller galaxies far off and a ringed planet
 * nearby.
 */
function cosmos(r) {
  const { W, H, M, wide } = view();
  const at = wide ? [W * 0.6, H * 0.34] : [W * 0.55, H * 0.485]; // the middle of the galaxy
  layout.cosmos = { at };
  let h =
    defs(
      `${cosmosPaint()}<clipPath id="bx-globe"><circle r="100"/></clipPath>${rad(
        'bx-night',
        [
          [0, '#120726', 0],
          [0.45, '#120726', 0.1],
          [0.8, '#120726', 0.68],
          [1, '#120726', 0.94],
        ],
        0.36,
        0.34,
        0.72
      )}`
    ) + el('bg-glow', { background: 'linear-gradient(160deg, #0a0820, #0b0719 45%, #120a26)' });
  // clouds of gas: each a trail of soft patches wandering off from where it starts
  /** One cloud from (x, y) (parts of the screen), drifting off in direction `a`: its lights, and how many patches. */
  const cloud = (x, y, a, lights, n) => {
    let c = '';
    let [px, py, dir] = [W * x, H * y, a];
    for (let i = 0; i < n; i++) {
      const s = M * between(r, 0.1, 0.3);
      c += patch(
        pick(r, lights),
        px + M * between(r, -0.1, 0.1),
        py + M * between(r, -0.1, 0.1),
        s,
        s * between(r, 0.4, 0.8),
        dir - 90 + between(r, -25, 25),
        between(r, 0.45, 0.95)
      );
      if (i % 4 === 3)
        c += patch(
          'dust',
          px + M * between(r, -0.12, 0.12),
          py + M * between(r, -0.08, 0.08),
          s * 0.8,
          s * 0.2,
          dir - 90 + between(r, -20, 20),
          0.6
        );
      dir += between(r, -22, 22);
      [px, py] = go(px, py, dir, M * 0.075);
    }
    return c;
  };
  const gas = wide
    ? cloud(-0.02, 0.98, 62, ['violet', 'blue', 'wine', 'rose'], 22) +
      cloud(1.02, 0.02, 245, ['wine', 'rose', 'violet'], 18) +
      cloud(0.98, 1, 320, ['blue', 'violet'], 12)
    : cloud(-0.05, 0.99, 40, ['violet', 'blue', 'wine', 'rose'], 20) +
      cloud(1.05, 0.03, 225, ['wine', 'rose', 'violet'], 16) +
      cloud(1.02, 0.92, 330, ['blue', 'violet'], 9);
  h += screen(gas);
  // the stars, with far-off galaxies among them
  const far = wide
    ? [
        [0, 0.86, 0.6, 0.055, -34],
        [1, 0.45, 0.1, 0.03, 0],
        [2, 0.31, 0.87, 0.05, 28],
        [0, 0.16, 0.13, 0.04, 22],
      ]
    : [
        [0, 0.86, 0.72, 0.07, -34],
        [1, 0.62, 0.17, 0.045, 0],
        [2, 0.12, 0.7, 0.06, 28],
        [0, 0.4, 0.95, 0.05, 16],
      ];
  h += screen(
    starDust(r, Math.round((W * H) / 900), () => [r() * W, r() * H], [0.8, 2.7], [0.3, 1]) +
      far.map(([kind, x, y, s, a]) => farGalaxy(kind, W * x, H * y, M * s, a)).join('')
  );
  // a few that shine (well apart: each is the same step on from the last, across and down)
  for (let i = 0; i < 9; i++) {
    const s = M * between(r, 0.035, 0.075);
    const [x, y] = [W * ((0.13 + i * 0.618) % 1), H * ((0.06 + i * 0.382 + i * 0.03) % 1)];
    h += sprite('bg-twinkle', x - s / 2, y - s / 2, s, s, '-20 -20 40 40', GLINT, timing(r, 4, 8));
  }
  // the galaxy: it lies tilted (the outside), turns (the inside), and glows in the middle
  const S = M * (wide ? 1.12 : 1.3);
  h += el(
    'bx-tilted',
    {
      left: `${fx(at[0] - S / 2)}px`,
      top: `${fx(at[1] - S / 2)}px`,
      width: `${fx(S)}px`,
      height: `${fx(S)}px`,
    },
    el('bg-spin bx-fillbox', { '--d': '260s' }, `<svg viewBox="-100 -100 200 200">${spiral(r)}</svg>`)
  );
  const heart = M * 0.34;
  h += el('bx-heart', {
    left: `${fx(at[0] - heart / 2)}px`,
    top: `${fx(at[1] - heart / 2)}px`,
    width: `${fx(heart)}px`,
    height: `${fx(heart)}px`,
  });
  // the planet, and its moon
  const [px, py, q, a] = wide ? [W * 0.085, H * 0.77, M * 0.095, -18] : [W * 0.15, H * 0.115, M * 0.085, -20];
  const [back, globe, front] = ringedPlanet();
  h += sprite(
    'bx-hang',
    px - q * 2.3,
    py - q * 1.5,
    q * 4.6,
    q * 3,
    '-230 -150 460 300',
    `<g transform="rotate(${a})">${back}${globe}${front}</g>`
  );
  h += sprite(
    'bx-hang bx-moonlet',
    px + q * 2,
    py - q * 1.5,
    q * 0.44,
    q * 0.44,
    '-110 -110 220 220',
    '<circle r="100" style="fill:#cbb9dc"/><circle cx="-30" cy="-24" r="22" style="fill:#a893bf"/><circle cx="30" cy="34" r="30" style="fill:#a893bf"/><circle r="102" style="fill:url(#bx-night)"/>'
  );
  h += el('bg-shoot', {
    '--d': '21s',
    '--delay': '-7s',
    background: 'linear-gradient(90deg, transparent, #fff)',
  });
  return h;
}

/** Win: hyperspace: stars rush out from the heart of the galaxy as it whirls. */
function cosmosWin(r, W, H) {
  const M = Math.min(W, H);
  const [x, y] = layout.cosmos.at;
  const S = M * 1.5;
  let h = el('bx-core', {
    left: `${fx(x - S / 2)}px`,
    top: `${fx(y - S / 2)}px`,
    width: `${fx(S)}px`,
    height: `${fx(S)}px`,
  });
  const far = Math.max(x, W - x, y, H - y); // (to the furthest side)
  /** One of the colours of the streaks. */
  const tone = () => pick(r, ['#ffffff', '#ffffff', '#d5deff', '#b49bff', '#ffd58a', '#ff9ec8']);
  for (let i = 0; i < 100; i++) {
    // (every other one is two, one after the other: more stars for no more moving pieces)
    const two = i % 2;
    h += el(two ? 'bx-warp bx-warp-two' : 'bx-warp', {
      left: `${fx(x)}px`,
      top: `${fx(y)}px`,
      '--a': deg(i * 137.5 + between(r, -20, 20)),
      '--t': `${fx(0.1 + r() * 2.8)}s`,
      '--d': `${fx(between(r, 0.6, 1.15))}s`,
      '--far': `${fx(far * 1.25)}px`,
      background: two
        ? `linear-gradient(90deg, transparent, ${tone()} 38%, transparent 38%, transparent 55%, ${tone()})`
        : `linear-gradient(90deg, transparent, ${tone()})`,
    });
  }
  return h;
}

// ---------------- Ringworld ----------------
/**
 * The ribbon of a great ring built round a planet, arching up over us: how to
 * find places on it. ring: its ellipse { cx, cy, rx, ry, rot }; M: the screen's
 * shorter side. It's in N pieces from its right leg (0) over the top to its
 * left leg (N). at(i, f) is the place on piece i a part f of the way across,
 * from its outer edge (0) to its inner one (1); part() is the stretch of
 * it from piece i0 to i1 and from f0 to f1 across, as path commands (f0 and f1
 * can each be a function of i), and line() a line along it.
 */
function ringRibbon({ cx, cy, rx, ry, rot }, M) {
  const N = 360;
  const [A0, A1] = [-0.03 * Math.PI, 1.03 * Math.PI]; // (the legs end off the screen: further round, they'd come back)
  const [cos, sin] = [Math.cos((rot * Math.PI) / 180), Math.sin((rot * Math.PI) / 180)];
  /** Its angle at piece i (0 is to the right, a quarter turn is the top). */
  const angle = (i) => A0 + (i / N) * (A1 - A0);
  /** How wide it is there: narrow far away at the top, wider as it comes towards us. */
  const width = (i) => M * (0.042 + 0.11 * Math.max(0, 1 - Math.sin(angle(i))) ** 1.3);
  /** The place on piece i, f of the way across. */
  const at = (i, f) => {
    const a = angle(i);
    const off = width(i) * f;
    let nx = Math.cos(a) / rx;
    let ny = -Math.sin(a) / ry;
    const long = Math.hypot(nx, ny);
    [nx, ny] = [nx / long, ny / long];
    const [x, y] = [rx * Math.cos(a) - nx * off, -ry * Math.sin(a) - ny * off];
    return [cx + x * cos - y * sin, cy + x * sin + y * cos];
  };
  /** A number, or a function of i that gives one. */
  const of = (f, i) => (typeof f === 'function' ? f(i) : f);
  /** The part from piece i0 to i1, and from f0 to f1 across. */
  const part = (i0, i1, f0, f1) => {
    const pts = [];
    for (let i = i0; i <= i1; i++) pts.push(at(i, of(f0, i)));
    for (let i = i1; i >= i0; i--) pts.push(at(i, of(f1, i)));
    return `M${pts.map((p) => p.map(fx).join(' ')).join('L')}Z`;
  };
  /** A line along it from piece i0 to i1, f of the way across. */
  const line = (f, i0 = 0, i1 = N) => {
    let d = '';
    for (let i = i0; i <= i1; i++) d += `${i > i0 ? 'L' : 'M'}${at(i, of(f, i)).map(fx).join(' ')}`;
    return d;
  };
  return { N, at, part, line, width };
}

/**
 * The ring itself: seas, land, forest, desert and snow on its inside, clouds
 * over them, and a wall of metal with lights in it along its edge. Gives { back:
 * its drawing, shape: its outline, wall: the wall's, outer: the line along the
 * outside of the wall (as path commands), lamps: the wall's lights, as [x, y,
 * how far along the ring from 0 to 1, size] }. busy: more hills and clouds, for
 * a ring that's seen from nearby.
 */
function ringLand(r, ribbon, M, busy = 1) {
  const { N, at, part, line, width } = ribbon;
  /** Smooth ups and downs along the ring (0 to 1), a new height every `step` pieces. */
  const hills = (step) => {
    const heights = Array.from({ length: Math.ceil(N / step) + 2 }, () => r());
    return (i) => {
      const k = Math.floor(i / step);
      const t = (1 - Math.cos(((i % step) / step) * Math.PI)) / 2;
      return heights[k] * (1 - t) + heights[k + 1] * t;
    };
  };
  const [big, wander, north, south, fine, finer] = [
    hills(28),
    hills(13),
    hills(5),
    hills(5),
    hills(2),
    hills(2),
  ];
  /**
   * Where the ground is higher than `level`, as path commands: wider across the
   * ring where it's higher. grow: how much wider; rough: how ragged its coasts.
   */
  const above = (level, grow, rough = 0.2) => {
    let d = '';
    let run = [];
    /** One stretch of it is done: out along one coast and back along the other. */
    const done = () => {
      if (run.length > 1)
        d += `M${[...run.map(([i, a]) => at(i, a)), ...run.reverse().map(([i, , b]) => at(i, b))].map((p) => p.map(fx).join(' ')).join('L')}Z`;
      run = [];
    };
    for (let i = 0; i <= N; i++) {
      const high = big(i);
      if (high <= level) {
        done();
        continue;
      }
      const half = Math.min(((high - level) / (1 - level)) * grow, 0.48);
      const mid = 0.5 + (wander(i) - 0.5) * 0.5;
      const ragged = Math.min(1, half * 5); // (it comes to a point at its ends)
      run.push([
        i,
        mid - half + ((north(i) - 0.5) * rough + (fine(i) - 0.5) * rough * 0.45) * ragged,
        mid + half + ((south(i) - 0.5) * rough + (finer(i) - 0.5) * rough * 0.45) * ragged,
      ]);
    }
    done();
    return d;
  };
  const [land, desert] = [above(0.34, 1.4), above(0.7, 0.9, 0.3)];
  /** A soft patch on piece i, f of the way across, long along the ring: `long` and `thick` in ring widths. */
  const patchAt = (i, f, long, thick, fill, o) => {
    const [x, y] = at(i, f);
    const [u, v] = at(Math.min(N, i + 1), f);
    const w = width(i);
    return `<ellipse cx="${fx(x)}" cy="${fx(y)}" rx="${fx(w * long)}" ry="${fx(w * thick)}" transform="rotate(${fx((Math.atan2(v - y, u - x) * 180) / Math.PI)} ${fx(x)} ${fx(y)})" style="fill:url(#${fill});fill-opacity:${fx(o)}"/>`;
  };
  // hills and hollows, so that nothing is one flat colour
  let ground = '';
  for (let k = 0; k < (N / 2.4) * busy; k++)
    ground += patchAt(
      Math.floor(r() * N),
      r(),
      between(r, 0.15, 0.6),
      between(r, 0.05, 0.16),
      r() < 0.55 ? 'bx-hollow' : 'bx-hill',
      between(r, 0.4, 1)
    );
  // clouds: puffs in rows along the ring, thicker in some places than in others
  let clouds = '';
  for (let c = 0; c < (N / 12) * busy; c++) {
    const [i0, f0, slant] = [r() * N, between(r, 0.08, 0.92), between(r, -0.05, 0.05)];
    const n = 4 + Math.floor(r() * 7);
    for (let k = 0; k < n; k++) {
      const i = Math.floor(i0 + k * between(r, 1.6, 3));
      if (i < N)
        clouds += patchAt(
          i,
          f0 + slant * k + between(r, -0.05, 0.05),
          between(r, 0.16, 0.42),
          between(r, 0.05, 0.12),
          'bx-cloud',
          between(r, 0.5, 1)
        );
    }
  }
  // the wall along its outer edge: thicker where it's near, in panels of metal, a light on every other one
  /** How far out the wall reaches at piece i, in ring widths. */
  const out = (i) => -(0.17 + 0.2 * (1 - Math.sin((i / N) * Math.PI)) ** 1.2);
  const wall = part(0, N, out, 0);
  const panels = ['', ''];
  let seams = '';
  const lamps = [];
  for (let i = 0; i < N; i += 5) {
    const kind = r();
    if (kind < 0.55)
      panels[kind < 0.28 ? 0 : 1] += part(i, Math.min(N, i + 5), out, (k) => out(k) * between(r, 0.4, 0.6));
    seams += `M${at(i, out(i)).map(fx).join(' ')}L${at(i, 0).map(fx).join(' ')}`;
    if (i % 2) lamps.push([...at(i + 2.5, out(i) * 0.5).map(fx), fx(i / N), fx(width(i) * -out(i) * 0.24)]);
  }
  let ribs = '';
  for (let i = 0; i <= N; i += 20) ribs += `M${at(i, 0).map(fx).join(' ')}L${at(i, 1).map(fx).join(' ')}`;
  const shape = part(0, N, 0, 1);
  /** A stroke along some path. */
  const pen = (d, c, w, o = 1) =>
    `<path d="${d}" style="fill:none;stroke:${c};stroke-width:${fx(w)};stroke-opacity:${o};stroke-linejoin:round"/>`;
  const back =
    `<defs><clipPath id="bx-ground"><path d="${shape}"/></clipPath>${rad('bx-hollow', [
      [0, '#04202a', 0.5],
      [1, '#04202a', 0],
    ])}${rad('bx-hill', [
      [0, '#e6ffe0', 0.34],
      [1, '#e6ffe0', 0],
    ])}${rad('bx-cloud', [
      [0, '#ffffff', 0.95],
      [0.55, '#f0fbff', 0.5],
      [1, '#e2f6ff', 0],
    ])}</defs>` +
    `<path d="${shape}" style="fill:#0e5a70"/><g clip-path="url(#bx-ground)">` +
    // (shallows round the coasts)
    pen(land, '#2fa8ad', M * 0.014, 0.4) +
    pen(land, '#57cfc8', M * 0.006, 0.45) +
    `<path d="${land}" style="fill:#5f9a6c"/><path d="${above(0.5, 0.85, 0.34)}" style="fill:#3c7753"/>` +
    pen(desert, '#8f9560', M * 0.007, 0.6) +
    `<path d="${desert}" style="fill:#c39a68"/>` +
    ground +
    clouds +
    // shade along both edges, as the inside of a ring is hollow, and the haze of its air
    `<path d="${part(0, N, 0, 0.16)}${part(0, N, 0.84, 1)}" style="fill:#03131c;fill-opacity:.32"/><path d="${part(0, N, 0, 0.07)}${part(0, N, 0.93, 1)}" style="fill:#03131c;fill-opacity:.4"/>` +
    pen(line(0.13), '#a8f0f2', M * 0.004, 0.28) +
    pen(line(0.87), '#a8f0f2', M * 0.004, 0.22) +
    pen(ribs, '#04121b', 1, 0.4) +
    '</g>' +
    `<path d="${wall}" style="fill:#46606f"/><path d="${panels[0]}" style="fill:#5f7b8c"/><path d="${panels[1]}" style="fill:#33495a"/>` +
    pen(
      line((i) => out(i) * 0.5),
      '#1f3240',
      M * 0.0035
    ) +
    pen(seams, '#1a2a36', 1, 0.9) +
    `<path d="${part(0, N, 1, 1.07)}" style="fill:#3b5263"/>`;
  return { back, shape, wall, lamps, outer: line(out) };
}

/** A soft halo of the colour c along the outer edge of a ring { cx, cy, rx, ry, rot }: an oval of light, a bit bigger than it is. */
function ringHalo({ cx, cy, rx, ry, rot }, M, c) {
  const big = 1 + (M * 0.13) / Math.min(rx, ry);
  const light = rad('bx-halo', [
    [0.88 / big, c, 0],
    [0.985 / big, c, 0.3],
    [1.01 / big, c, 0.34],
    [1.04 / big, c, 0.17],
    [1.09 / big, c, 0.06],
    [1, c, 0],
  ]);
  return `<defs>${light}</defs><ellipse rx="${fx(rx * big)}" ry="${fx(ry * big)}" transform="translate(${fx(cx)} ${fx(cy)}) rotate(${rot})" style="fill:url(#bx-halo)"/>`;
}

/** The planet's ground by night, seen from just above it: its middle (x, y), q to its edge, W x H the screen; the sun comes up at `sun`. */
function dawnPlanet(r, { x, y, r: q }, W, H, M, sun) {
  /** Its edge's height at px. */
  const limb = (px) => y - Math.sqrt(Math.max(q * q - (px - x) ** 2, 0));
  let h =
    `<defs>${rad(
      'bx-air',
      [
        [(q / (q + M * 0.09)) * 1 - 0.002, '#ff9a3c', 0.55],
        [1, '#ff9a3c', 0],
      ],
      x,
      y,
      q + M * 0.09
    ).replace('<radialGradient ', '<radialGradient gradientUnits="userSpaceOnUse" ')}` +
    `<radialGradient id="bx-dawn" gradientUnits="userSpaceOnUse" cx="${fx(sun.x)}" cy="${fx(sun.y)}" r="${fx(Math.max(W, H) * 0.7)}" gradientTransform="translate(${fx(sun.x)} ${fx(sun.y)}) scale(1 .22) translate(${fx(-sun.x)} ${fx(-sun.y)})"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".06" stop-color="#ffb066" stop-opacity=".8"/><stop offset=".35" stop-color="#ff9a3c" stop-opacity=".22"/><stop offset="1" stop-color="#ff9a3c" stop-opacity="0"/></radialGradient>` +
    `${rad('bx-lit', [
      [0, '#ffc98f', 0.75],
      [0.5, '#e98a45', 0.3],
      [1, '#e98a45', 0],
    ])}${rad('bx-dim', [
      [0, '#5d8096', 0.4],
      [0.5, '#4d6d82', 0.16],
      [1, '#4d6d82', 0],
    ])}${rad('bx-city', [
      [0, '#ffb45c', 0.42],
      [1, '#ff9a3c', 0],
    ])}</defs>` +
    `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(q + M * 0.09)}" style="fill:url(#bx-air)"/>` +
    `<rect width="${fx(W)}" height="${fx(H)}" style="fill:url(#bx-dawn)"/>` +
    `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(q)}" style="fill:#060e16"/>`;
  // everything on it lies flatter towards the edge, where we see it from the side
  /** Something soft lying on the ground at px, `down` px below the edge, w wide. */
  const lying = (px, down, w, fill) => {
    const flat = Math.min(0.5, 0.05 + (down / M) * 0.9);
    const turn = (Math.asin(Math.max(-1, Math.min(1, (px - x) / q))) * 180) / Math.PI;
    const py = limb(px) + down;
    return `<ellipse cx="${fx(px)}" cy="${fx(py)}" rx="${fx(w)}" ry="${fx(w * flat)}" transform="rotate(${fx(turn)} ${fx(px)} ${fx(py)})" style="fill:url(#${fill})"/>`;
  };
  const deep = H - limb(W / 2);
  let lamps = '';
  for (let i = 0; i < (W / M) * 14; i++) {
    // towns, with their lights
    const [px, down] = [r() * W, deep * (0.1 + 0.95 * r() ** 0.8)];
    const w = M * between(r, 0.02, 0.06);
    h += lying(px, down, w * 1.5, 'bx-city');
    for (let k = 0; k < 16; k++)
      lamps += `M${fx(px + (r() + r() - 1) * w)} ${fx(limb(px) + down + (r() + r() - 1) * w * 0.3)}h.01`;
  }
  h += `<path d="${lamps}" style="stroke:#ffcf8f;stroke-opacity:.85;stroke-width:${fx(1 + M * 0.0012)};stroke-linecap:round"/>`;
  for (let i = 0; i < (W / M) * 46; i++) {
    // clouds, in rows, the ones near the sun lit by it
    const down = deep * (0.015 + r() ** 1.7);
    const px = r() * W;
    const near = Math.hypot(px - sun.x, (limb(px) + down - sun.y) * 2.2) < M * 0.62;
    for (let k = 0; k < 3; k++)
      h += lying(
        px + (r() - 0.5) * M * 0.16,
        down + r() * M * 0.014,
        M * between(r, 0.02, 0.075),
        near ? 'bx-lit' : 'bx-dim'
      );
  }
  return (
    h +
    `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(q)}" style="fill:none;stroke:#ffb066;stroke-width:1.6;stroke-opacity:.85"/>` +
    // the edge of the day creeping over it near the sun
    `<rect width="${fx(W)}" height="${fx(H)}" style="fill:url(#bx-dawn);opacity:.32"/>`
  );
}

/** A ball in space, 100 from its middle to its edge, about (0, 0), lit from its lower right: bands: [[y, colour]...] from the top down, or none for a moon. */
const farWorld = (id, bands) =>
  `<defs><clipPath id="far-${id}"><circle r="100"/></clipPath>${rad(
    `far-${id}-night`,
    [
      [0, '#03080e', 0],
      [0.4, '#03080e', 0.4],
      [0.62, '#03080e', 0.92],
      [1, '#03080e', 0.97],
    ],
    0.93,
    0.95,
    1.05
  )}${lin(
    `far-${id}-rim`,
    [
      [0.55, '#e8fbff', 0],
      [1, '#e8fbff', 0.8],
    ],
    [0, 0, 1, 1]
  )}</defs><g clip-path="url(#far-${id})">${
    bands
      ? bands
          .map(([y, c]) => `<path d="M-110 ${y}Q0 ${y + 26} 110 ${y}V110H-110Z" style="fill:${c}"/>`)
          .join('') +
        '<path d="M-110 10Q0 36 110 10M-110 34Q0 60 110 34M-110 62Q0 88 110 62" style="fill:none;stroke:#dff3ee;stroke-width:2;stroke-opacity:.35"/><ellipse cx="42" cy="39" rx="19" ry="8.500" transform="rotate(-9 42 39)" style="fill:#d98a5a"/><ellipse cx="42" cy="39" rx="11" ry="4.500" transform="rotate(-9 42 39)" style="fill:#efb488"/>'
      : '<circle r="101" style="fill:#c4d3dc"/><circle cx="30" cy="34" r="20" style="fill:#8fa5b3"/><circle cx="58" cy="-8" r="13" style="fill:#8fa5b3"/><circle cx="-6" cy="66" r="15" style="fill:#8fa5b3"/><circle cx="2" cy="12" r="9" style="fill:#8fa5b3"/>'
  }<circle r="101" style="fill:url(#far-${id}-night)"/></g><circle r="99" style="fill:none;stroke:url(#far-${id}-rim);stroke-width:2.500"/>`;

/** A giant planet of many bands, with a storm on it, 100 from its middle to its edge, about (0, 0). */
const bandedGiant = () =>
  farWorld('giant', [
    [-110, '#4e7a88'],
    [-70, '#6fa0a8'],
    [-46, '#3f6675'],
    [-22, '#8fb7b5'],
    [2, '#5a8a95'],
    [24, '#a9c9bd'],
    [44, '#4e7a88'],
    [70, '#7fa9ab'],
  ]);

/** What a ship's trail is painted with. */
const shipTrail = () =>
  lin(
    'bx-trail',
    [
      [0, '#2fd6e0', 0],
      [1, '#8ff3f8', 0.85],
    ],
    [0, 0, 1, 0]
  );
/** A ship flying to the right with its engines lit, in an 80 x 20 box from (-60, -10). Its trail is painted with shipTrail. */
const RING_SHIP =
  '<path d="M-60-2.200H-11V-.6H-60ZM-60 .6H-11V2.200H-60Z" style="fill:url(#bx-trail)"/><circle cx="-11" cy="-1.400" r="2" style="fill:#d8ffff"/><circle cx="-11" cy="1.400" r="2" style="fill:#d8ffff"/>' +
  '<path d="M-12-3.600L2-3L9-1.400L18 0L9 1.400L2 3L-12 3.600L-9.500 0Z" style="fill:#7d95a6"/><path d="M-9.500 0L18 0L9 1.400L2 3L-12 3.600Z" style="fill:#46596a"/>' +
  '<path d="M-7-3.300L-3-9.400L1-8.600L3-2.900ZM-7 3.300L-3 9.400L1 8.600L3 2.900Z" style="fill:#5d7486"/><path d="M-3-9.400L1-8.600M-3 9.400L1 8.600" style="stroke:#ff9a3c;stroke-width:.9"/><path d="M5-1.100L11-.5L11 .5L5 1.100Z" style="fill:#9ff4fa"/><path d="M-6-1.200H2M-6 1.300H1" style="stroke:#2c3c4a;stroke-width:.6"/>';
/** Three of them flying together, in a 126 x 56 box from (-104, -30). */
const ringShips = () =>
  put(RING_SHIP, 0, -10, 1) + put(RING_SHIP, -34, 9, 0.62) + put(RING_SHIP, -52, -22, 0.55);

/**
 * Ringworld: from a ship's window: a great ring world arching up from behind a
 * dark planet as the sun comes up, a banded giant and a small moon beyond it,
 * ships crossing, and over it all the ship's display, locked on to the ring.
 */
function ringworld(r) {
  const { W, H, M, wide } = view();
  const horizon = H * 0.82; // the top of the planet
  const q = Math.max(W, H) * 1.6;
  const planet = { x: W / 2, y: horizon + q, r: q };
  const sun = { x: W * 0.82, y: planet.y - Math.sqrt(q * q - (W * 0.32) ** 2) - 2 };
  const ring = { cx: W * 0.52, cy: H * 0.84, rx: W * 0.62, ry: H * 0.62, rot: -6 };
  // the sky: a faint band of the galaxy, and stars, thicker along it
  let h = el('bg-glow', { background: 'linear-gradient(#040a12, #061220 60%, #0a1a28)' });
  /** A place t (0 to 1) of the way along the band, which crosses the sky at a slant. */
  const across = (t) => [W * (-0.1 + t * 1.2), H * (0.05 + t * 0.5)];
  const [gx, gy] = across(0.5);
  const long = Math.hypot(W * 1.2, H * 0.5) * 1.1;
  h += el('bx-haze', {
    left: `${fx(gx - long / 2)}px`,
    top: `${fx(gy - M * 0.19)}px`,
    width: `${fx(long)}px`,
    height: `${fx(M * 0.38)}px`,
    transform: `rotate(${deg((Math.atan2(H * 0.5, W * 1.2) * 180) / Math.PI)})`,
  });
  /** A place somewhere in the band, most often in its middle. */
  const inBand = () => {
    const [x, y] = across(r());
    const off = (r() + r() + r() - 1.5) * M * 0.15;
    return [x + off * 0.45, y - off];
  };
  const many = (W * H) / 1000;
  let sky =
    starDust(r, Math.round(many * 0.45), () => [r() * W, r() * horizon], [0.8, 2.6], [0.3, 1]) +
    starDust(
      r,
      Math.round(many * 0.6),
      inBand,
      [0.7, 1.9],
      [0.25, 0.8],
      ['#ffffff', '#cfeef5', '#9fdfe8', '#ffd9b0']
    );
  // a banded giant far beyond the ring, and a small moon, both lit from where the sun is
  const giant = wide ? [W * 0.12, H * 0.2, M * 0.15] : [W * 0.13, H * 0.125, M * 0.19];
  const moon = wide ? [W * 0.565, H * 0.5, M * 0.045] : [W * 0.3, H * 0.505, M * 0.055];
  sky +=
    put(bandedGiant(), giant[0], giant[1], giant[2] / 100) +
    put(farWorld('moon'), moon[0], moon[1], moon[2] / 100);
  // the ring
  const ribbon = ringRibbon(ring, M);
  const { N, at } = ribbon;
  const land = ringLand(r, ribbon, M);
  layout.ring = { ...ring, shape: land.shape, lamps: land.lamps, horizon };
  sky +=
    `<defs>${shipTrail()}` +
    lin(
      'bx-ringlit',
      [
        [0, '#2fd6e0', 0.3],
        [0.55, '#2fd6e0'],
        [1, '#ff9a3c'],
      ],
      [0, 0, W, 0]
    ).replace('<linearGradient ', '<linearGradient gradientUnits="userSpaceOnUse" ') +
    // (the sun is to the right: the ring's left side is in the dark)
    lin(
      'bx-dusk',
      [
        [0, '#03080e', 0.66],
        [0.5, '#03080e', 0.26],
        [1, '#03080e', 0],
      ],
      [0, 0, W, 0]
    ).replace('<linearGradient ', '<linearGradient gradientUnits="userSpaceOnUse" ') +
    `<mask id="bx-halo-mask">${ringHalo(ring, M, '#fff')}</mask></defs><rect width="${fx(W)}" height="${fx(H)}" mask="url(#bx-halo-mask)" style="fill:url(#bx-ringlit)"/>${land.back}<path d="${land.shape}${land.wall}" style="fill:url(#bx-dusk)"/>`;
  // towns on its dark side
  let towns = '';
  for (let i = 0; i < 26; i++) {
    const [x, y] = at(between(r, 0.6, 0.97) * N, between(r, 0.15, 0.85));
    for (let k = 0; k < 7; k++)
      towns += `M${fx(x + (r() + r() - 1) * M * 0.012)} ${fx(y + (r() + r() - 1) * M * 0.012)}h.01`;
  }
  sky +=
    `<path d="${towns}" style="stroke:#ffcf8f;stroke-opacity:.9;stroke-width:${fx(0.9 + M * 0.0009)};stroke-linecap:round"/>` +
    `<path d="${land.lamps.map(([x, y, , s]) => oval(x, y, s, s)).join('')}" style="fill:#aef6fb"/>` +
    `<path d="${land.outer}" style="fill:none;stroke:url(#bx-ringlit);stroke-width:${fx(M * 0.007)}"/><path d="${land.outer}" style="fill:none;stroke:#fff;stroke-opacity:.7;stroke-width:${fx(M * 0.0022)}"/>`;
  // the display: locked on to the ring, reading it out, and on to the moon
  const [tx, ty] = at(Math.round(N * (wide ? 0.37 : 0.4)), 0.5);
  const card = {
    x: Math.min(tx + M * 0.1, W - M * 0.24),
    y: Math.max(ty - M * 0.2, M * (wide ? 0.12 : 0.16)),
  };
  let read = `M${fx(tx + M * 0.045)} ${fx(ty - M * 0.045)}L${fx(card.x)} ${fx(card.y + M * 0.06)}V${fx(card.y)}H${fx(card.x + M * 0.17)}`;
  let faint = `M${fx(card.x)} ${fx(card.y + M * 0.115)}H${fx(card.x + M * 0.17)}`;
  let bars = '';
  for (let k = 0; k < 4; k++)
    bars += `M${fx(card.x + M * 0.014)} ${fx(card.y + M * (0.018 + k * 0.024))}h${fx(M * between(r, 0.05, 0.13))}`;
  /** Four corners round (x, y), s to a side. */
  const corners = (x, y, s) =>
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]
      .map(([u, v]) => `M${fx(x + u * s)} ${fx(y + v * s * 0.55)}V${fx(y + v * s)}H${fx(x + u * s * 0.55)}`)
      .join('');
  const m = moon[2] * 1.7;
  read += `${corners(moon[0], moon[1], m)}M${fx(moon[0] + m)} ${fx(moon[1] - m)}l${fx(M * 0.03)} ${fx(-M * 0.03)}h${fx(M * 0.07)}`;
  // a compass along the top, and a scale of distance down the right-hand side
  for (let k = -12; k <= 12; k++)
    faint += `M${fx(W / 2 + k * M * 0.026)} ${fx(M * 0.035)}v${fx(M * (k % 4 ? 0.012 : 0.026))}`;
  for (let k = 0; k <= 24; k++)
    faint += `M${fx(W - M * 0.055)} ${fx(H * (0.22 + k * 0.022))}h${fx(M * (k % 4 ? 0.012 : 0.026))}`;
  /** The display's corner brackets, at the top or the bottom. */
  const brackets = (low) => {
    const inset = M * 0.03;
    const y = low ? H - inset : inset;
    const y1 = y + M * (low ? -0.1 : 0.1);
    return `<path d="M${fx(inset)} ${fx(y1)}V${fx(y)}H${fx(inset + W * 0.055)}M${fx(W - inset)} ${fx(y1)}V${fx(y)}H${fx(W - inset - W * 0.055)}" style="fill:none;stroke:#2fd6e0;stroke-width:2;stroke-opacity:.35"/>`;
  };
  sky +=
    `<g style="fill:none;stroke:#2fd6e0;stroke-width:1.2"><path d="${read}" style="stroke-opacity:.6"/><path d="${faint}" style="stroke-opacity:.34"/><path d="${bars}" style="stroke-width:${fx(M * 0.0085)};stroke-opacity:.5"/></g><path d="M${fx(W / 2)} ${fx(M * 0.072)}l${fx(M * 0.011)} ${fx(M * 0.018)}h${fx(-M * 0.022)}Z" style="fill:#ff9a3c;fill-opacity:.8"/>` +
    brackets(false);
  // (the ring lights up in `bx-behind` in the win, behind the planet. The planet
  // is kept apart from what's behind it all the time, or both would have to be
  // painted again as the win starts and ends)
  h += screen(sky) + el('bg-full bx-behind', {});
  // the planet, and the sun coming up over it with its glare
  h += band(
    'bx-planet-by-night',
    {},
    dawnPlanet(r, planet, W, H, M, sun) + brackets(true),
    horizon - H * 0.26
  );
  const place = { left: `${fx(sun.x)}px`, top: `${fx(sun.y)}px` };
  h +=
    el('bg-pulse bx-sun', { ...place, '--o': 0.95, '--d': '9s', '--rs': 0.9 }) +
    el('bx-sun-core', place) +
    el('bx-glare', place);
  // a few stars twinkling, clear of the ring
  for (const [x, y] of wide
    ? [
        [0.3, 0.6],
        [0.44, 0.42],
        [0.66, 0.36],
        [0.74, 0.56],
        [0.37, 0.72],
        [0.6, 0.07],
        [0.27, 0.1],
      ]
    : [
        [0.24, 0.37],
        [0.55, 0.33],
        [0.72, 0.44],
        [0.52, 0.6],
        [0.78, 0.59],
        [0.17, 0.66],
        [0.6, 0.07],
        [0.9, 0.13],
      ]) {
    const s = M * between(r, 0.03, 0.055);
    h += sprite('bg-twinkle', W * x - s / 2, H * y - s / 2, s, s, '-20 -20 40 40', GLINT, timing(r, 3, 7));
  }
  // ships crossing now and then under the ring, three together
  h += el(
    'bx-ship',
    { top: `${fx(H * 0.6)}px`, '--d': '46s', '--delay': '-34s', '--rs': 0.3 },
    `<svg viewBox="-104 -30 126 56">${ringShips()}</svg>`
  );
  // the display's moving parts: its lock on the ring, a light on what it reads out, and a line sweeping down
  h += el('bg-pulse bx-blip', {
    left: `${fx(card.x + M * 0.17)}px`,
    top: `${fx(card.y)}px`,
    '--o': 1,
    '--d': '1.6s',
    '--rs': 0.6,
  });
  const lock = M * 0.16;
  h += sprite('bg-spin', tx - lock / 2, ty - lock / 2, lock, lock, '-50 -50 100 100', RETICLE, {
    '--d': '16s',
  });
  return h + el('bx-scan', { '--d': '11s' });
}
/** A display's lock on to something: two broken circles and a cross, with corners inside, 100 across about (0, 0). */
const RETICLE =
  '<g style="fill:none;stroke:#2fd6e0;stroke-opacity:.75"><circle r="46" style="stroke-width:1.6;stroke-dasharray:22 6 4 6"/><circle r="37" style="stroke-width:1;stroke-dasharray:2 5"/><path d="M0-50V-40M0 40V50M-50 0H-40M40 0H50" style="stroke-width:1.8"/><path d="M-20-12V-20H-12M12-20H20V-12M20 12V20H12M-12 20H-20V12" style="stroke:#ff9a3c;stroke-opacity:1;stroke-width:3"/></g>';

/**
 * Win: the ring wakes: its lights run round it, its whole inside glows, waves
 * of light spread across the space it encloses, the sun flares up, and ships
 * rush by.
 */
function ringworldWin(r, W, H) {
  const M = Math.min(W, H);
  const { cx, cy, rx, ry, rot, shape, lamps, horizon } = layout.ring;
  // (behind the planet) the inside of the ring brightens, and waves of light
  // spread in its plane: circles, on a sheet squashed and turned as it is
  let behind = `<svg class="bg-full bx-ringpower"><path d="${shape}"/></svg>`;
  behind += el(
    '',
    {
      left: `${fx(cx - rx)}px`,
      top: `${fx(cy - rx)}px`,
      width: `${fx(rx * 2)}px`,
      height: `${fx(rx * 2)}px`,
      transform: `rotate(${rot}deg) scaleY(${fx(ry / rx)})`,
    },
    [
      // (their lines are thin while they're small, so they end up thicker than they look at first)
      [0.25, '#aef6fb', 3.8],
      [0.6, '#2fd6e0', 3.6],
      [0.95, '#aef6fb', 3],
      [1.35, '#ff9a3c', 3.6],
    ]
      .map(
        ([t, c, w]) =>
          `<i class="bx-wave" style="inset:3% 3% auto;aspect-ratio:1;border:${w}px solid ${c};--t:${t}s"></i>`
      )
      .join('')
  );
  // (in front of it) the sun flares, and the ring's lights light up along it, a few at a time
  let h = el('bx-flare', { top: `${fx(horizon)}px` });
  h += litWave(
    lamps
      .filter(([x, y]) => x > -20 && x < W + 20 && y > -20 && y < horizon)
      .map(([x, y, f], i) => [
        i % 4 ? 'bx-ringdot' : 'bx-ringdot bx-ringdot-hot',
        x,
        y,
        Math.round(f * 15) / 15,
      ]),
    { secs: 1.8, o: 1, dur: 1.5 }
  );
  // ships, off to see it
  for (let i = 0; i < 4; i++) {
    const w = M * between(r, 0.17, 0.3);
    h += sprite(
      'bx-rush',
      -w * 1.1,
      H * between(r, 0.42, 0.62) + i * M * 0.03,
      w,
      w * 0.25,
      '-60 -10 80 20',
      RING_SHIP,
      {
        '--dx': `${fx(W + w * 2.4)}px`,
        '--dy': `${fx(-H * between(r, 0.28, 0.4))}px`,
        '--t': `${fx(0.35 + i * 0.33)}s`,
        '--d': `${fx(between(r, 1.3, 1.7))}s`,
        '--a': deg(-(Math.atan2(H * 0.34, W * 1.3) * 180) / Math.PI),
      }
    );
  }
  return [behind, h];
}

// ---------------- Alleycat ----------------
// It's pixel art: painted on a grid of big square pixels, or written as rows of
// characters, a colour for each (`pixels` draws those by themselves).

/**
 * A picture made of big square pixels, `w` x `h` of them:
 *   fill(x, y, across, down, colour, strength)  paints a block; strength: how much it covers what's there (0 to 1)
 *   art(rows, colours, x, y, flip)              paints pixel art; flip: the other way round
 *   at(x, y)                                    the colour that's there
 *   paths(p)                                    all of it, p px to a pixel: one SVG path for each colour
 */
function pixelGrid(w, h) {
  const cells = new Array(w * h).fill('');
  /** Paint a block. */
  const fill = (x, y, across, down, colour, strength = 1) => {
    for (let j = Math.max(y, 0); j < Math.min(y + down, h); j++)
      for (let i = Math.max(x, 0); i < Math.min(x + across, w); i++) {
        const k = j * w + i;
        cells[k] = strength < 1 ? mix(cells[k] || colour, colour, strength) : colour;
      }
  };
  /** Paint a small picture, its top left corner at (x, y). */
  const art = (rows, colours, x, y, flip = false) =>
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = colours[row[i]];
        if (c) fill(flip ? x + row.length - 1 - i : x + i, y + j, 1, 1, c);
      }
    });
  /** The whole of it as SVG. */
  const paths = (p) => {
    const drawn = new Map(); // colour -> its blocks, as path commands
    const done = new Uint8Array(w * h);
    for (let k = 0; k < w * h; k++) {
      const c = cells[k];
      if (!c || done[k]) continue;
      const [x, y] = [k % w, Math.floor(k / w)];
      // as far across as it goes in one colour, then as far down as all of that does
      let across = 1;
      while (x + across < w && cells[k + across] === c && !done[k + across]) across++;
      let down = 1;
      while (y + down < h) {
        const row = k + down * w;
        let same = 0;
        while (same < across && cells[row + same] === c && !done[row + same]) same++;
        if (same < across) break;
        down++;
      }
      for (let j = 0; j < down; j++) done.fill(1, k + j * w, k + j * w + across);
      drawn.set(c, `${drawn.get(c) ?? ''}M${x * p} ${y * p}h${across * p}v${down * p}h${-across * p}z`);
    }
    return [...drawn].map(([c, d]) => `<path d="${d}" style="fill:${c}"/>`).join('');
  };
  return { w, h, fill, art, at: (x, y) => cells[y * w + x], paths };
}

/** Pixel art by itself, filling the element it's in: p px to a pixel, starting y0 px down. */
const pixelArt = (rows, colours, p, y0 = 0) =>
  `<svg width="100%" height="100%" style="shape-rendering:crispEdges">${pixels(rows, colours, p, 0, y0)}</svg>`;

/** The night sky down to row `bottom`, lighter towards the city, its colours running into each other in dots; a moon, q pixels from its middle to its edge, at `moon` [x, y]. */
function paintNight(r, { w, fill }, bottom, [mx, my], q) {
  const colours = ['#070812', '#0b0c1b', '#110f26', '#1a1433', '#271a41', '#39224c', '#4d2b55'];
  /** Of every 4 x 4 dots, which take the next colour first. */
  const order = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5],
  ];
  for (let y = 0; y < bottom; y++) {
    const t = (y / bottom) * (colours.length - 1);
    const k = Math.min(Math.floor(t), colours.length - 2);
    fill(0, y, w, 1, colours[k]);
    const dots = ((t - k - 0.6) / 0.4) * 16;
    if (dots > 0)
      for (let x = 0; x < w; x++) if (order[y % 4][x % 4] < dots) fill(x, y, 1, 1, colours[k + 1]);
  }
  /** A round patch, `s` from its middle to its edge. */
  const disc = (x, y, s, c, strength) => {
    for (let j = -s; j <= s; j++) {
      const half = Math.round(Math.sqrt((s + 0.4) ** 2 - j * j));
      fill(x - half, y + j, half * 2 + 1, 1, c, strength);
    }
  };
  disc(mx, my, Math.round(q * 2.4), '#8f86c8', 0.07);
  disc(mx, my, Math.round(q * 1.6), '#8f86c8', 0.1);
  disc(mx, my, q, '#d9dcf0');
  disc(mx - Math.round(q * 0.25), my - Math.round(q * 0.25), Math.round(q * 0.72), '#eceefb');
  for (const [x, y, s] of [
    [-0.35, -0.25, 0.2],
    [0.3, 0.3, 0.26],
    [0.35, -0.4, 0.13],
    [-0.3, 0.45, 0.13],
  ])
    disc(mx + Math.round(x * q), my + Math.round(y * q), Math.max(1, Math.round(s * q)), '#b3b7d6');
  // clouds: rows of different lengths, their tops lit by the moon
  for (let i = 0; i < Math.round(w / 22); i++) {
    const long = Math.round(between(r, 14, 34));
    const x = i ? Math.round(between(r, -10, w - 10)) : mx - Math.round(long * 0.35);
    const y = i ? Math.round(between(r, 0.04, 0.5) * bottom) : my + Math.round(q * 0.5);
    [0.42, 0.86, 1, 0.7].forEach((part, j) => {
      const n = Math.round(long * part);
      fill(x + Math.round((long - n) * between(r, 0.2, 0.8)), y + j, n, 1, j ? '#3b2f63' : '#6d619c', 0.72);
    });
  }
}

/** Towers far off, from row `high` to `low` at their tops, down to `bottom`, in one colour with a few small lights. Gives where their masts end, [[x, y]...]. */
function paintTowers(r, { w, fill }, high, low, bottom, colour, light, lit) {
  const masts = [];
  for (let x = -3; x < w;) {
    const n = 5 + Math.floor(r() * 9);
    const top = Math.round(between(r, high, low));
    fill(x, top, n, bottom - top, colour);
    fill(x, top, n, 1, mix(colour, '#8f86c8', 0.14));
    const kind = r();
    if (kind < 0.3) fill(x + 2, top - 3, n - 4, 3, colour); // (a smaller storey on top)
    if (kind > 0.72) {
      fill(x + (n >> 1), top - 6, 1, 6, colour);
      masts.push([x + (n >> 1), top - 7]);
    }
    for (let y = top + 2; y < bottom; y += 3)
      for (let i = x + 1; i < x + n - 1; i += 2)
        if (r() < lit) fill(i, y, 1, 1, r() < 0.8 ? light : '#4fd6c8', 0.6);
    x += n + (r() < 0.3 ? 1 : 0);
  }
  return masts;
}

/** Things that stand on roofs: [rows, colours]. */
const ROOF_THINGS = [
  // a tank of water
  [
    [
      '.....X.....',
      '...XXXXX...',
      '.XXXXXXXXX.',
      'XXXXXXXXXXX',
      '.LBDBBDBBD.',
      '.LBDBBDBBD.',
      '.GGGGGGGGG.',
      '.LBDBBDBBD.',
      '.LBDBBDBBD.',
      '.GGGGGGGGG.',
      '.LBDBBDBBD.',
      '..X..X..X..',
      '..X.XXX.X..',
      '..XX.X.XX..',
      '..X..X..X..',
    ],
    { X: '#262338', L: '#5e4540', B: '#483430', D: '#33252a', G: '#5f5c6b' },
  ],
  // the hut over the stairs, with a lamp by its door
  [
    [
      '.XXXXXXXXXXXX',
      'XXXXXXXXXXXXX',
      '.BBBBBBBBBBB.',
      '.BBBDDDDDBYB.',
      '.BBBDGGGDBBB.',
      '.BBBDGGGDBBB.',
      '.BBBDDDDDBBB.',
      '.BBBDDDWDBBB.',
      '.BBBDDDDDBBB.',
      '.BBBDDDDDBBB.',
    ],
    { X: '#39415a', B: '#262c40', D: '#171b29', G: '#5a4a3a', Y: '#ffd27a', W: '#8a93a8' },
  ],
  // a chimney with two pots
  [
    ['.T...T.', '.T...T.', '.TT.TT.', 'XXXXXXX', '.BBCBB.', '.CBBBC.', '.BBCBB.', '.CBBBC.'],
    { T: '#6d4438', X: '#39415a', B: '#3d2b33', C: '#2c2029' },
  ],
  // an aerial
  [
    ['X.X.X.X', 'XXXXXXX', 'X.X.X.X', '...X...', '...X...', '...X...', '...X...', '..XXX..'],
    { X: '#39415a' },
  ],
  // a vent turning in the wind
  [['.XXX.', 'XGXGX', 'XGXGX', '.XXX.', '..D..', '.DDD.'], { X: '#7a849a', G: '#4a5368', D: '#39415a' }],
];

/** Blocks of flats from x0 to x1, their roofs between rows `high` and `low`, down to `bottom`. Gives { roofs: [[x, y, width]...], windows: the dark ones, [[x, y]...] }. */
function paintFlats(r, { fill, art }, x0, x1, high, low, bottom) {
  const [roofs, windows] = [[], []];
  let last = -1;
  for (let x = x0; x < x1;) {
    const n = Math.min(16 + 4 * Math.floor(r() * 4), Math.max(16, x1 - x));
    let top = Math.round(between(r, high, low));
    if (Math.abs(top - last) < 5) top += top > (high + low) / 2 ? -7 : 7;
    last = top;
    const wall = pick(r, ['#171b2b', '#1a1d30', '#15192a']);
    const thing = r() < 0.8 ? pick(r, ROOF_THINGS) : null;
    if (thing)
      art(...thing, x + 2 + Math.floor(r() * Math.max(1, n - thing[0][0].length - 3)), top - thing[0].length);
    fill(x, top, n, bottom - top, wall);
    fill(x, top, 1, bottom - top, mix(wall, '#6a74a0', 0.16));
    fill(x + n - 1, top, 1, bottom - top, '#0c0e18');
    fill(x - 1, top, n + 2, 1, '#4a5370');
    fill(x - 1, top + 1, n + 2, 1, '#2b3146');
    fill(x, top + 2, n, 1, '#0c0e18');
    for (let y = top + 5; y < bottom - 6; y += 7)
      for (let i = x + 2; i < x + n - 3; i += 4 + (n % 8 ? 0 : 1)) {
        const kind = r();
        fill(i, y + 4, 3, 1, mix(wall, '#6a74a0', 0.3)); // (its sill)
        if (kind < 0.12) {
          // someone's in: light, and a curtain or a blind
          const c = r() < 0.75 ? '#e9b45a' : '#ff7fb2';
          fill(i, y, 3, 4, c, 0.85);
          if (r() < 0.5) fill(i, y, 1, 4, mix(c, '#5a2f2a', 0.45));
          else fill(i, y, 3, 1 + Math.floor(r() * 2), mix(c, '#5a2f2a', 0.4));
        } else {
          fill(i, y, 3, 4, '#0c0f1a');
          fill(i, y, 1, 2, '#1f2740');
          windows.push([i, y]);
        }
      }
    if (n > 18 && x > x0 && !(thing && thing[0][0].length > 9)) roofs.push([x, top, n]);
    x += n;
  }
  return { roofs, windows };
}

/** A brick wall in a block of the grid; `right`: its corner is on its left-hand side. */
function paintBricks(r, { fill }, x, y, across, down, right) {
  fill(x, y, across, down, '#0c0d16');
  for (let j = 0; j < down; j += 3)
    for (let i = (j / 3) % 2 ? -3 : 0; i < across; i += 6) {
      const c = pick(r, ['#171a28', '#171a28', '#1a1d2d', '#141623', '#20233a']);
      const [a, b] = [Math.max(i, 0), Math.min(i + 5, across)];
      if (b > a) fill(x + a, y + j, b - a, Math.min(2, down - j), c);
    }
  // the corner: longer and shorter stones
  for (let j = 0; j < down; j += 6) {
    const long = (j / 6) % 2 ? 3 : 5;
    fill(right ? x : x + across - long, y + j, long, Math.min(5, down - j), '#272b3f');
    fill(right ? x : x + across - 1, y + j, 1, Math.min(5, down - j), '#3a4058');
  }
}

/** A window in the brick wall, 9 x 13 with its sill, its top left corner at (x, y). kind: 'dark', 'lit', 'cat' (one looking out) or 'plant'. */
function paintWindow({ fill, art }, x, y, kind) {
  fill(x, y, 9, 12, '#2f354b');
  fill(x - 1, y + 12, 11, 1, '#4a5370');
  const light = kind === 'dark' ? '#10131f' : '#e9b45a';
  fill(x + 1, y + 1, 7, 10, light);
  if (kind === 'dark') {
    for (let k = 0; k < 4; k++) fill(x + 5 - k, y + 2 + k, 2, 1, '#1f2a44');
  } else {
    fill(x + 1, y + 1, 7, 2, '#f6d07e');
    // curtains, drawn back
    fill(x + 1, y + 1, 1, 10, '#a34a4a');
    fill(x + 7, y + 1, 1, 10, '#a34a4a');
    fill(x + 2, y + 1, 1, 3, '#a34a4a');
    fill(x + 6, y + 1, 1, 3, '#a34a4a');
    if (kind === 'cat') art(['X.X', 'XXX', 'XXX', '.XX', 'XXX', 'XXX'], { X: '#2a1a22' }, x + 3, y + 5);
    if (kind === 'plant')
      art(['X.X', '.X.', 'XXX', '.X.', 'TTT'], { X: '#3f7a45', T: '#a0522d' }, x + 3, y + 6);
  }
  fill(x + 4, y + 1, 1, 10, '#2f354b', kind === 'dark' ? 1 : 0.4);
  fill(x + 1, y + 6, 7, 1, '#2f354b', kind === 'dark' ? 1 : 0.4);
}

/** A landing of a fire escape from x to x + across at row y: its floor, a railing, and a ladder at `ladder` down to row `next`. */
function paintLanding({ fill }, x, y, across, ladder, next) {
  if (next) {
    for (let j = y + 3; j < next; j += 3) fill(ladder, j, 5, 1, '#39425c');
    fill(ladder, y + 2, 1, next - y - 2, '#4a5574');
    fill(ladder + 4, y + 2, 1, next - y - 2, '#2b3248');
  }
  for (let i = x; i < x + across; i += 3) fill(i, y - 9, 1, 9, '#2b3248');
  fill(x, y - 10, across, 1, '#4a5574');
  fill(x + across - 1, y - 10, 1, 10, '#4a5574');
  fill(x, y - 10, 1, 10, '#4a5574');
  fill(x, y, across, 1, '#6a7698');
  for (let i = x; i < x + across; i += 2) fill(i, y + 1, 1, 1, '#39425c');
  for (let i = x + 1; i < x + across; i += 2) fill(i, y + 1, 1, 1, '#0a0b13');
  fill(x, y + 2, across, 1, '#06070c');
}

/** An air conditioner on the wall, 12 x 9, its top left corner at (x, y). */
function paintCooler({ fill }, x, y) {
  fill(x, y, 12, 8, '#4a5268');
  fill(x, y, 12, 1, '#76809a');
  fill(x, y + 7, 12, 1, '#2b3146');
  fill(x + 1, y + 2, 6, 5, '#1f2434');
  fill(x + 3, y + 3, 2, 3, '#39415a');
  fill(x + 2, y + 4, 4, 1, '#39415a');
  for (let k = 2; k < 7; k += 2) fill(x + 8, y + k, 3, 1, '#2b3146');
  fill(x + 2, y + 8, 1, 2, '#2b3146');
  fill(x + 9, y + 8, 1, 2, '#2b3146');
}

// What's left in the alley: a big bin, two small ones, a box, and washing.
const BIG_BIN = [
  '.LLLLLLLLLLLLLLLLLLLLLLL.',
  'GGGGGGGGGGGGGGGGGGGGGGGGG',
  'DDDDDDDDDDDDDDDDDDDDDDDDD',
  '.LBBBBBBBBBBBBBBBBBBBBBD.',
  '.LBDBBBDBBBDBBBDBBBDBBBD.',
  'GLBDBBBDBBBDBBBDBBBDBBBDG',
  'GLBDBBBDBBBDBBBDBBBDBBBDG',
  '.LBDBBBDBBBDBBBDBBBDBBBD.',
  '.LBDBBBDBBBDBBBDBBBDBBBD.',
  '.LBBBBBBBBBBBBBBBBBBBBBD.',
  '.DDDDDDDDDDDDDDDDDDDDDDD.',
  '...KK...............KK...',
];
const BIG_BIN_COLOURS = { G: '#527a72', L: '#3a625b', B: '#2a4a46', D: '#1a302e', K: '#06070c' };
const BIN = [
  '...GGG...',
  '.GGGGGGG.',
  'LGGGGGGGD',
  '.DDDDDDD.',
  '.LBDBDBD.',
  '.LBDBDBD.',
  '.LBDBDBD.',
  '.LBDBDBD.',
  '.LBDBDBD.',
  '.LBDBDBD.',
  '.DDDDDDD.',
];
const BIN_COLOURS = { G: '#7a849a', L: '#5f6980', B: '#485066', D: '#2b3146' };
const BOX = [
  'KKKKKKKKKKKKKKKKK',
  'KTTTTTTTTTTTTTTTK',
  '.KBBBBBBTTBBBBBK.',
  '.KBBBBBBTTBBBBBK.',
  '.KBBBBBBBBBBBBBK.',
  '.KBBBBBBBBBBDDBK.',
  '.KBBBBBBBBBBBBBK.',
  '.KKKKKKKKKKKKKKK.',
];
const BOX_COLOURS = { K: '#4a3020', T: '#c08a52', B: '#96663a', D: '#6a4426' };
/** Washing on a line: [rows, colours]. */
const WASHING = [
  [
    ['.XX...XX.', 'XXXXXXXXX', 'XXXXXXXXX', 'X.XXXXX.X', '..XXXXX..', '..YYYYY..', '..XXXXX..', '..XXXXX..'],
    { X: '#a84a68', Y: '#e8c8d2' },
  ],
  [
    ['XXXXXXX', 'XXXXXXX', 'XXX.XXX', 'XX...XX', 'XX...XX', 'XX...XX', 'XX...XX', 'YY...YY'],
    { X: '#34588a', Y: '#5a80b4' },
  ],
  [['XX..', 'XX..', 'YY..', 'XX..', 'XXXX', '.XXX'], { X: '#b88438', Y: '#e8d2a0' }],
  [
    ['XXXXXXXX', 'YYYYYYYY', 'XXXXXXXX', 'XXXXXXXX', 'YYYYYYYY', 'XXXXXXXX', 'X.X.X.X.'],
    { X: '#3d7a74', Y: '#9ccfc6' },
  ],
  [['XX..', 'XX..', 'YY..', 'XX..', 'XXXX', '.XXX'], { X: '#7a5ab0', Y: '#cbb8ea' }],
];

/** The street by night, wet, from row `top` down; neon: [[x, colour]...], the signs that it mirrors. */
function paintStreet(r, { w, h, fill }, top, neon) {
  fill(0, top, w, 1, '#3a425c');
  fill(0, top + 1, w, 3, '#1d2234');
  for (let x = 4; x < w; x += 11) fill(x, top + 1, 1, 3, '#12151f');
  fill(0, top + 4, w, 1, '#07080e');
  fill(0, top + 5, w, h - top - 5, '#0d0f1a');
  const spots = [
    ...neon,
    ...Array.from({ length: Math.round(w / 14) }, () => [
      Math.floor(r() * w),
      pick(r, ['#e9b45a', '#6a74a0', '#6a74a0']),
    ]),
  ];
  for (const [x, c] of spots)
    for (let y = top + 6; y < h; y += 2) {
      const n = Math.round(between(r, 2, 11));
      fill(x - (n >> 1) + Math.round(between(r, -2, 2)), y, n, 1, c, between(r, 0.18, 0.5));
    }
}

/** The pictures on the neon signs, 5 x 5 each. */
const NEON_FISH = ['.....', 'X.XX.', 'XXXXX', 'X.XX.', '.....'];
const NEON_HEART = ['XX.XX', 'XXXXX', 'XXXXX', '.XXX.', '..X..'];
const NEON_BOWL = ['.X.X.', 'X.X..', '.....', 'XXXXX', '.XXX.'];
/** A neon sign of three pictures in a frame, 9 x 23, for `pixels`: X where it shines. */
const neonSign = (icons) => [
  'XXXXXXXXX',
  'X.......X',
  ...icons.flatMap((icon, i) => [
    ...(i ? ['X.......X', 'X.......X'] : []),
    ...icon.map((row) => `X.${row}.X`),
  ]),
  'X.......X',
  'XXXXXXXXX',
];

/** One frame of a cat's drawing, `p` px to a pixel. */
const catColours = (coat) => ({ ...coat, P: '#f29bb0', E: '#1a2412' });

/** The cats' poses. */
const CAT_POSES = { sit: CAT_SIT, loaf: CAT_LOAF, sleep: CAT_SLEEP };
/** What stands still of a cat in some pose, 20 pixels wide: all but its tail, its eyes shut (the top row of each eye fur, the bottom row a lid). */
const stillCat = (pose) =>
  CAT_POSES[pose].map((row) =>
    (row.includes('W') ? row.replace(/[WE]/g, 'B') : row.replace(/E/g, 'O')).padEnd(20, '.')
  );

/**
 * What moves of a cat with its feet at `bottom` and its left side at `left`
 * (px), p px to a pixel: its open eyes, its tail, and Zs from one that's
 * asleep. pose: 'sit', 'loaf' or 'sleep'; flip: it looks the other way;
 * still: what stands still of it, if that isn't drawn already.
 */
function alleyCat(r, pose, coat, p, left, bottom, flip = false, still = '') {
  const art = CAT_POSES[pose];
  const [wide, high] = [20 * p, art.length * p];
  const colours = catColours(coat);
  let h = still;
  if (pose !== 'sleep')
    h += el(
      'bx-blink',
      { '--d': `${fx(between(r, 4, 8))}s`, '--delay': `${fx(-r() * 6)}s` },
      pixelArt(
        art.map((row) => row.replace(/[^WE]/g, '.')),
        colours,
        p
      )
    );
  if (pose === 'sit') h += flipBook(CAT_TAILS, colours, p, 12 * p, `${fx(between(r, 1.6, 2.6))}s`);
  let out = el(
    `bx-cat${flip ? ' bx-flip' : ''}`,
    { left: `${fx(left)}px`, top: `${fx(bottom - high)}px`, width: `${wide}px`, height: `${high}px` },
    h
  );
  // Zs drifting up from one that's asleep
  if (pose === 'sleep')
    for (let k = 0; k < 2; k++)
      out += el(
        'bx-zed',
        {
          left: `${fx(left + (flip ? wide - 5 * p : 5 * p))}px`,
          top: `${fx(bottom - high - 3 * p)}px`,
          width: `${3 * p}px`,
          height: `${5 * p}px`,
          '--d': '4s',
          '--delay': `${-k * 2}s`,
          '--up': `${-7 * p}px`,
        },
        pixelArt(ZED, { X: '#cfd6ff' }, p)
      );
  return out;
}

/** Two pictures of the same size taking turns, `secs` for both, y px down in a cat's box: they're side by side on one strip, which jumps from one to the other. */
const flipBook = ([one, two], colours, p, y, secs) => {
  const [w, h] = [one[0].length, one.length];
  return el(
    'bx-book',
    { inset: `${y}px auto auto 0`, width: `${w * p}px`, height: `${h * p}px` },
    el(
      'bx-pages',
      { width: `${2 * w * p}px`, height: `${h * p}px`, '--d': secs },
      `<svg width="100%" height="100%" style="shape-rendering:crispEdges">${pixels(one, colours, p)}${pixels(two, colours, p, w * p)}</svg>`
    )
  );
};

/** A cat walking to the right, 24 x 14 pixels, its top left corner at (left, top) px, p px to a pixel. */
const walkingCat = (coat, p, left, top) =>
  el(
    'bx-cat',
    { left: `${fx(left)}px`, top: `${fx(top)}px`, width: `${24 * p}px`, height: `${14 * p}px` },
    pixelArt(CAT_WALK, catColours(coat), p) + flipBook(CAT_LEGS, catColours(coat), p, 10 * p, '0.5s')
  );

/** A kitten in a cardboard box, 17 x 15 pixels, its top left corner at (left, top) px, p px to a pixel: it looks out, ducks, and looks out again. (The box isn't drawn: it goes 7 pixels down.) */
function boxedKitten(r, coat, p, left, top) {
  const colours = catColours(coat);
  const shut = KITTEN.map((row) => (row.includes('W') ? row.replace(/[WE]/g, 'B') : row.replace(/E/g, 'O')));
  const eyes = KITTEN.map((row) => row.replace(/[^WE]/g, '.'));
  const size = { width: `${11 * p}px`, height: `${8 * p}px` };
  return el(
    'bx-peep',
    { left: `${fx(left + 3 * p)}px`, top: `${fx(top)}px`, ...size },
    el(
      'bx-duck bx-cat',
      { ...size, '--d': '11s', '--delay': `${fx(-r() * 9)}s` },
      pixelArt(shut, colours, p) +
        el('bx-blink', { '--d': '5.2s', '--delay': `${fx(-r() * 5)}s` }, pixelArt(eyes, colours, p))
    )
  );
}

/** Rain in pixels, as a tile that glides down (in a bg-pan layer): `w` x `h` pixels with n streaks of it; `id` must be unique. */
function pixelRain(r, id, p, w, h, n, strength) {
  let drops = '';
  for (let i = 0; i < n; i++) {
    const [x, y, long] = [Math.floor(r() * w), Math.floor(r() * h), 3 + Math.floor(r() * 4)];
    for (const from of [y, y - h])
      drops += `M${x * p} ${from * p}h${fx(p * 0.5)}v${long * p}h${fx(-p * 0.5)}z`;
  }
  return `<svg width="100%" style="top:${-h * p}px;left:0;height:calc(100% + ${h * p}px);shape-rendering:crispEdges"><defs><pattern id="${id}" width="${w * p}" height="${h * p}" patternUnits="userSpaceOnUse"><path d="${drops}" style="fill:#b9c6ea;fill-opacity:${strength}"/></pattern></defs><rect width="100%" height="100%" fill="url(#${id})"/></svg>`;
}

/**
 * Alleycat: an alley in the rain at night, in pixel art: fire escapes up two
 * brick walls with neon signs on them, roofs and a city beyond, washing on a
 * line and a wet street, and cats wherever a cat would sit.
 */
function alleycat(r) {
  const { W, H, M, wide } = view();
  const p = Math.max(3, Math.round(M / (wide ? 128 : 103))); // one of its pixels
  const [GW, GH] = [Math.ceil(W / p), Math.ceil(H / p)];
  const grid = pixelGrid(GW, GH);
  const { fill, art } = grid;
  const side = Math.max(16, Math.floor(GW * 0.17)); // how wide the wall on each side is
  const ground = GH - (wide ? 15 : 14); // where the street starts
  // the night, the city far off, and the blocks behind the alley
  paintNight(
    r,
    grid,
    Math.round(GH * 0.62),
    wide ? [Math.round(GW * 0.66), Math.round(GH * 0.2)] : [Math.round(GW * 0.63), Math.round(GH * 0.115)],
    wide ? 11 : 8
  );
  paintTowers(r, grid, GH * 0.2, GH * 0.42, ground, '#221a3c', '#c08a7a', 0.05);
  const masts = paintTowers(r, grid, GH * 0.3, GH * 0.5, ground, '#191830', '#e8b85a', 0.09);
  const flats = paintFlats(
    r,
    grid,
    side - 4,
    GW - side + 4,
    GH * (wide ? 0.5 : 0.46),
    GH * (wide ? 0.7 : 0.66),
    ground
  );
  // the two walls, with a landing of the fire escape on every storey
  const storey = 33;
  const perches = [];
  const signs = [];
  const coolers = [];
  for (const right of [false, true]) {
    const x0 = right ? GW - side : 0;
    paintBricks(r, grid, x0, 0, side, ground, right);
    const pipe = right ? GW - 3 : 2;
    fill(pipe, 0, 1, ground, '#39415a');
    for (let y = 6; y < ground; y += 24) fill(pipe - 1, y, 3, 1, '#4a5370');
    const floors = [];
    for (let y = Math.round((right ? 0.62 : 0.2) * storey) + (wide ? 8 : 10); y < ground - 12; y += storey)
      floors.push(y);
    const kinds = ['lit', 'dark', 'cat', 'dark', 'plant', 'dark', 'lit'];
    floors.forEach((y, k) => {
      const kind = kinds[(k + (right ? 3 : 0)) % kinds.length];
      const windows = side > 30 ? 2 : 1;
      for (let i = 0; i < windows; i++) {
        const x =
          windows > 1
            ? x0 + Math.round((side * (i + 0.5)) / 2) - 4 + (right ? 2 : -2)
            : x0 + Math.round(side / 2) - 4;
        paintWindow(grid, x, y - 16, i ? (kind === 'dark' ? 'lit' : 'dark') : kind);
      }
      const x = right ? x0 - 7 : 0;
      paintLanding(
        grid,
        x,
        y,
        side + 7,
        right ? GW - 10 - (k % 2) * 5 : 5 + (k % 2) * 5,
        floors[k + 1] ?? (k === floors.length - 1 ? ground : 0)
      );
      perches.push({ x: right ? x0 - 7 : side + 7 - 18, y, flip: !right });
      // under it: a sign on one storey, an air conditioner on some
      if (k === 0)
        signs.push({ x: right ? x0 - 10 : side + 1, y: y + 5, c: right ? '#3fe0d0' : '#ff4f9a', right });
      else if (r() < 0.55 && y + 20 < ground) {
        const ax = right ? x0 - 12 : side;
        paintCooler(grid, ax, y + 9);
        coolers.push([right ? ax + 9 : ax + 2, y + 19]);
        if (r() < 0.5) perches.push({ x: right ? ax - 3 : ax - 3, y: y + 9, flip: !right });
      }
    });
  }
  paintStreet(
    r,
    grid,
    ground,
    signs.map((s) => [s.x + 4, s.c])
  );
  // the lamp in the street, and what's been left there
  const lamp = Math.round(GW * (wide ? 0.6 : 0.33));
  fill(lamp, ground - 46, 1, 47, '#39415a');
  fill(lamp - 1, ground - 4, 3, 5, '#39415a');
  fill(lamp, ground - 47, 7, 1, '#4a5370');
  fill(lamp + 4, ground - 46, 5, 2, '#39415a');
  fill(lamp + 5, ground - 44, 3, 1, '#ffe2a0');
  art(BIG_BIN, BIG_BIN_COLOURS, 3, ground - 10);
  art(BIN, BIN_COLOURS, GW - 11, ground - 9);
  perches.push({ x: 7, y: ground - 10, flip: false });
  // lines across the alley: one with little lamps, one with washing, two bare
  /** Paint a line from row y1 at the left to y2 at the right, hanging `sag` lower between them. Gives the row it's at in column x. */
  const cable = (y1, y2, sag) => {
    /** The row it hangs in, in column x. */
    const row = (x) => Math.round(y1 + ((y2 - y1) * x) / GW + sag * 4 * (x / GW) * (1 - x / GW));
    for (let x = 0; x < GW; x++) {
      const [a, b] = [row(x), row(x + 1)];
      fill(x, Math.min(a, b), 1, Math.abs(a - b) + 1, '#05060b');
    }
    return row;
  };
  const [top, sag] = [Math.round(GH * (wide ? 0.13 : 0.085)), Math.round(GH * (wide ? 0.06 : 0.032))];
  cable(top, top, sag);
  cable(GH * 0.3, GH * 0.24, GH * 0.05);
  const bulbs = [];
  const string = cable(GH * (wide ? 0.24 : 0.16), GH * (wide ? 0.2 : 0.19), GH * 0.07);
  for (let x = side + 4; x < GW - side - 3; x += 7) {
    const y = string(x);
    fill(x - 1, y + 1, 3, 4, '#ffb45a', 0.16);
    fill(x, y + 1, 1, 1, '#2b3146');
    fill(x, y + 2, 1, 2, '#ffd890');
    bulbs.push([x, y + 2]);
  }
  const line = cable(GH * (wide ? 0.4 : 0.36), GH * (wide ? 0.42 : 0.345), GH * 0.045);
  // cats: on the landings, the roofs, an air conditioner and the big bin
  for (const [x1, y, n] of flats.roofs)
    if (y < ground - 20) perches.push({ x: x1 + Math.floor(r() * (n - 18)), y, flip: r() < 0.5 });
  const free = perches.filter(
    (q) =>
      q.y > 21 + GH * 0.03 &&
      !signs.some((s) => q.y > s.y && q.y - 19 < s.y + 23 && Math.abs(q.x + 9 - s.x - 4) < 15)
  );
  const cats = [];
  while (cats.length < (wide ? 7 : 6) && free.length) {
    const q = free.splice(Math.floor(r() * free.length), 1)[0];
    if (cats.some((c) => Math.abs(c.x - q.x) < 24 && Math.abs(c.y - q.y) < 26)) continue;
    const pose = ['sit', 'loaf', 'sit', 'sleep', 'sit', 'loaf'][cats.length % 6];
    cats.push({
      x: q.flip ? q.x - 2 : q.x,
      y: q.y,
      flip: q.flip,
      pose,
      coat: CAT_COATS[cats.length % CAT_COATS.length],
    });
  }
  for (const c of cats)
    art(stillCat(c.pose), catColours(c.coat), c.x, c.y - CAT_POSES[c.pose].length, c.flip);
  const box = [GW - 30, ground - 12]; // (where the box with the kitten is)
  art(BOX, BOX_COLOURS, box[0], box[1] + 7);
  for (const s of signs) fill(s.x, s.y, 9, 23, '#0b0d15');
  // (the windows that light up in the win: those that nothing has been painted over)
  const windows = flats.windows.filter(
    ([wx, wy]) => grid.at(wx, wy) === '#1f2740' && grid.at(wx + 2, wy + 3) === '#0c0f1a'
  );
  layout.alley = { p, bulbs, windows, middle: GW / 2 };
  let h = screen(`<g style="shape-rendering:crispEdges">${grid.paths(p)}</g>`);
  /** A block of light by itself, in pixels of the grid. */
  const block = (cls, x, y, across, down, more, inner = '') =>
    el(
      cls,
      {
        left: `${x * p}px`,
        top: `${y * p}px`,
        width: `${across * p}px`,
        height: `${down * p}px`,
        ...more,
      },
      inner
    );
  // the lamp's light, and the signs' on the walls
  h += block('', lamp - 12, ground - 44, 37, 48, {
    background: 'linear-gradient(rgba(255, 214, 140, 0.26), rgba(255, 214, 140, 0.03))',
    'clip-path': 'polygon(46% 0, 54% 0, 100% 100%, 0 100%)',
  });
  for (const s of signs)
    h += block('', s.x - 17, s.y - 14, 43, 51, {
      background: `radial-gradient(closest-side, ${s.c}52, ${s.c}1c 55%, transparent)`,
    });
  // (where the lights come on in the win)
  h += el('bg-full bx-lights', {});
  // rain far off, seen between the walls
  h += block(
    'bg-pan',
    side,
    0,
    GW - side * 2,
    ground,
    { '--px': '0px', '--py': `${44 * p}px`, '--d': '1.3s' },
    pixelRain(r, 'bxAlleyRainA', p, 26, 44, 13, 0.17)
  );
  // washing, moving in the wind (every other piece together), but none in front of a cat
  const washing = [[], []];
  for (let k = 0, x = side + 8 + Math.floor(r() * 6); x < GW - side - 10;) {
    const [rows, colours] = WASHING[k % WASHING.length];
    const n = rows[0].length;
    const y = line(x + (n >> 1)) + 1;
    const cat = cats.find((c) => x < c.x + 21 && x + n > c.x - 1 && y < c.y && y + 9 > c.y - 19);
    if (cat) {
      x = cat.x + 21;
      continue;
    }
    washing[k++ % 2].push([rows, colours, x, y]);
    x += n + 3 + Math.floor(r() * 8);
  }
  for (const some of washing) {
    if (!some.length) continue;
    const [x, y] = [some[0][2], Math.min(...some.map(([, , , y1]) => y1))];
    const last = some[some.length - 1];
    h += block(
      'bx-cloth',
      x,
      y,
      last[2] + last[0][0].length - x,
      10,
      timing(r, 2.6, 4.4),
      `<svg width="100%" height="100%" style="shape-rendering:crispEdges">${some.map(([rows, colours, x1, y1]) => pixels(rows, colours, p, (x1 - x) * p, (y1 - y) * p)).join('')}</svg>`
    );
  }
  // red lights on masts, a television in somebody's window, a dripping air conditioner
  const red = masts
    .filter(([mx, my]) => mx > side + 2 && mx < GW - side - 2 && my > 2 && grid.at(mx, my + 1) === '#191830')
    .slice(0, 3);
  if (red.length)
    h += block('bx-beacon', ...red[0], 1, 1, {
      '--d': '2.4s',
      'box-shadow':
        red
          .slice(1)
          .map(([mx, my]) => `${(mx - red[0][0]) * p}px ${(my - red[0][1]) * p}px #ff4a4a`)
          .join() || 'none',
    });
  const tv = pick(
    r,
    windows.filter(([, y]) => y < ground - 30)
  );
  if (tv) h += block('bx-tv', ...tv, 3, 4, {});
  const drip = coolers[0];
  if (drip)
    h += block('bx-drip', ...drip, 1, 1, {
      '--d': '2.6s',
      '--fall': `${Math.min(24, ground - drip[1]) * p}px`,
    });
  // the signs: buzzing now and then
  signs.forEach((s) => {
    const sign = neonSign(s.right ? [NEON_FISH, NEON_BOWL, NEON_FISH] : [PAW, NEON_HEART, PAW]);
    h += el(
      'bx-neon',
      {
        left: `${s.x * p}px`,
        top: `${s.y * p}px`,
        width: `${9 * p}px`,
        height: `${23 * p}px`,
        '--d': `${fx(between(r, 5, 9))}s`,
        '--delay': `${fx(-r() * 5)}s`,
      },
      pixelArt(sign, { X: s.c }, p)
    );
  });
  // what moves of the cats
  for (const c of cats) h += alleyCat(r, c.pose, c.coat, p, c.x * p, c.y * p, c.flip);
  h += boxedKitten(r, CAT_COATS[3], p, box[0] * p, box[1] * p);
  // one walks along the top line, and a while later does it again
  h += el(
    'bx-stroll',
    {
      left: `${-24 * p}px`,
      top: `${(top - 13) * p}px`,
      '--far': `${(GW + 28) * p}px`,
      '--sag': `${sag * p}px`,
      '--d': '38s',
      '--delay': '-4s',
    },
    el('bx-dip', { '--d': '38s', '--delay': '-4s' }, walkingCat(CAT_COATS[2], p, 0, 0))
  );
  // and the rain in front of it all
  return (
    h +
    el(
      'bg-pan',
      { '--px': '0px', '--py': `${56 * p}px`, '--d': '0.7s' },
      pixelRain(r, 'bxAlleyRainB', p, 34, 56, 10, 0.3)
    )
  );
}

/** What flies out of the neon cat: a little fish and a heart, 5 x 5 each. */
const TREATS = [NEON_FISH, NEON_HEART];

/**
 * Win: lights come on in the windows all over the city, from the middle
 * outwards; a great neon cat stutters and lights up, with fish and hearts
 * flying from it; and a cat's paw prints trot across.
 */
function alleycatWin(r, W, H) {
  const M = Math.min(W, H);
  const { p, windows, bulbs, middle } = layout.alley;
  /** The windows on one side of the middle (-1: the left), in six steps: few things move at once, and none of them is big. */
  const homes = (way) =>
    litWave(
      windows
        .filter(([x]) => (x < middle ? -1 : 1) === way && r() < 0.7)
        .map(([x, y]) => [
          r() < 0.8 ? 'bx-home' : 'bx-home bx-home-pink',
          x * p,
          y * p,
          Math.round((Math.abs(x - middle) * p * 12) / W) / 6,
        ]),
      { secs: 1.1, o: 1, dur: 2.6 }
    );
  const string = litWave(
    bulbs.map(([x, y]) => ['bx-home bx-bulb', x * p, y * p, 0.3]),
    { secs: 1, o: 1, dur: 3 }
  );
  const lights = el('bg-full', { '--p': `${p}px` }, homes(-1) + homes(1) + string);
  let h = el('bx-neonflash', {});
  const q = Math.max(3, Math.round(M / 70)); // the neon cat's pixel
  const [sw, sh] = [25 * q, 16 * q];
  const [x, y] = [(W - sw) / 2, H * 0.24 - sh / 2];
  h += el('bx-catsign-glow', {
    left: `${fx(x - sw * 0.3)}px`,
    top: `${fx(y - sh * 0.4)}px`,
    width: `${fx(sw * 1.6)}px`,
    height: `${fx(sh * 1.8)}px`,
  });
  h += el(
    'bx-catsign',
    { left: `${fx(x)}px`, top: `${fx(y)}px`, width: `${sw}px`, height: `${sh}px` },
    neonCat(q)
  );
  // out of it, once it's lit
  for (let i = 0; i < 14; i++) {
    const a = r() * Math.PI * 2;
    const way = between(r, M * 0.16, M * 0.46);
    const treat = i % 2 === 0;
    const size = treat ? 5 * Math.max(2, Math.round(q * 0.7)) : q;
    h += el(
      'bx-spark',
      {
        left: `${fx(W / 2 + Math.cos(a) * sw * 0.3 - size / 2)}px`,
        top: `${fx(y + sh / 2 + Math.sin(a) * sh * 0.3 - size / 2)}px`,
        width: `${size}px`,
        height: `${size}px`,
        ...(treat ? {} : { background: ['#ff4f9a', '#3fe0d0', '#ffd84a', '#fff'][(i >> 1) % 4] }),
        '--x': `${fx(Math.cos(a) * way)}px`,
        '--y': `${fx(Math.sin(a) * way * 0.7)}px`,
        '--t': `${fx(0.55 + r() * 0.6)}s`,
        '--d': treat ? '1.5s' : '0.9s',
      },
      treat ? pixelArt(TREATS[(i >> 1) % 2], { X: (i >> 1) % 2 ? '#ff6fae' : '#5ae8da' }, size / 5) : ''
    );
  }
  // paw prints: a cat trotting across, left paw, right paw
  const pp = Math.max(3, Math.round(M / 110));
  const y0 = H * between(r, 0.62, 0.8);
  const steps = 12;
  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1);
    h += el(
      'bx-paw',
      {
        left: `${fx(W * (-0.04 + t * 1.08))}px`,
        top: `${fx(y0 - Math.sin(t * Math.PI) * H * 0.12 + (i % 2 ? pp * 3 : -pp * 3))}px`,
        width: `${5 * pp}px`,
        height: `${5 * pp}px`,
        '--t': `${fx(0.3 + t * 1.6)}s`,
      },
      `<svg width="100%" height="100%" style="shape-rendering:crispEdges;transform:rotate(90deg)">${pixels(PAW, { X: '#ff8fc0' }, pp)}</svg>`
    );
  }
  return [lights, h];
}

/** The neon cat's head, 25 x 16 pixels of q px, on a dark board of its own shape. */
const neonCat = (q) =>
  pixelArt(
    NEON_CAT.map((row) => row.replace(/X.*X/, (inside) => inside.replaceAll('.', 'D'))),
    { X: '#ff4f9a', P: '#ff4f9a', Y: '#3fe0d0', W: '#ffd84a', D: '#0b0d15' },
    q
  );

// ---------------- Circuit ----------------
// The parts of a circuit board, each drawn about (0, 0) with 10 units to a step
// of the board's grid:
//   half   how far it reaches each way, in steps
//   body   half its width and height, in units (the size of its shadow)
//   pads   where its legs are soldered, in steps
//   draw   (r, n) => its picture; n: it's the n-th with its letter (R3, U2...)
// The board's own colours come first.
const COPPER = { gap: '#07120c', trace: '#24593b', shine: '#4a9466', gold: '#d3a047', silk: '#cfe6d6' };
/** Small letters printed on a part. */
const print = (text, size, x = 0, y = 0, colour = '#93a39a') =>
  `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" style="fill:${colour};stroke:none;font:700 ${size}px ui-monospace,Menlo,Consolas,monospace">${text}</text>`;
/** A chip's legs along two sides (or along all four): at each of `spots`, from `near` to `far` out. */
const legs = (spots, near, far, all) =>
  `<path d="${spots.map((x) => `M${x} ${near}V${far}M${x} ${-near}V${-far}${all ? `M${near} ${x}H${far}M${-near} ${x}H${-far}` : ''}`).join('')}" style="stroke:#c5cec8;stroke-width:4.4"/><path d="${spots.map((x) => `M${x - 1.2} ${near}V${far - 1}M${x - 1.2} ${-near}V${-far + 1}${all ? `M${near} ${x - 1.2}H${far - 1}M${-near} ${x - 1.2}H${-far + 1}` : ''}`).join('')}" style="stroke:#f4faf6;stroke-width:1"/>`;
const NINE = [-40, -30, -20, -10, 0, 10, 20, 30, 40];
/** A small part with a silver end each side: a body, and what's on it. */
const chipOf = (body, on = '') =>
  `<path d="M-14-6.500H14V6.500H-14Z" style="fill:#c5cec8"/><path d="M-8.500-7H8.500V7H-8.500Z" style="fill:${body}"/><path d="M-8.500-7H8.500V-5H-8.500Z" style="fill:#fff;fill-opacity:.16"/>${on}`;
const PARTS = {
  // the brain of it, with nine legs a side
  brain: {
    half: [6, 6],
    body: [51, 51],
    pads: NINE.flatMap((v) => [
      [v / 10, 6],
      [v / 10, -6],
      [6, v / 10],
      [-6, v / 10],
    ]),
    draw: () =>
      legs(NINE, 48, 63, true) +
      '<rect x="-51" y="-51" width="102" height="102" rx="5" style="fill:#0f1412;stroke:#36433c;stroke-width:1.4"/><rect x="-45" y="-45" width="90" height="90" rx="3" style="fill:#18201c"/><path d="M-45-42Q-45-45-42-45H42Q45-45 45-42L-42 45Q-45 45-45 42Z" style="fill:#fff;fill-opacity:.035"/><circle cx="-37" cy="37" r="3.4" style="fill:#0c100e;stroke:#36433c;stroke-width:1"/>' +
      `<g style="fill:none;stroke:#7f9187;stroke-width:2">${BRAIN_MARK}</g>` +
      print('LS-2600', 9, 0, 27) +
      print('7 G 0 4', 5.5, 0, 37, '#6b7b72'),
  },
  // eight legs: a timer, an amplifier, a memory
  eight: {
    half: [4, 3],
    body: [39, 17],
    pads: [-3, -1, 1, 3].flatMap((x) => [
      [x, 3],
      [x, -3],
    ]),
    draw: (r, n) =>
      legs([-30, -10, 10, 30], 14, 31) +
      '<rect x="-39" y="-17" width="78" height="34" rx="2.5" style="fill:#141a17;stroke:#36433c;stroke-width:1"/><path d="M-39-14.500Q-39-17-36.500-17H36.500Q39-17 39-14.500V-10H-39Z" style="fill:#fff;fill-opacity:.07"/><path d="M-39-5A5 5 0 0 1-39 5Z" style="fill:#2b3630"/><circle cx="-31" cy="10" r="2.200" style="fill:#36433c"/>' +
      print(['NE555', 'LM358', '24C02', 'LM386', 'TL072'][n % 5], 11),
  },
  // a resistor, its value printed on it (103 is 10, and three noughts)
  resistor: {
    half: [1, 1],
    body: [14, 7],
    pads: [
      [-1, 0],
      [1, 0],
    ],
    draw: (r) =>
      chipOf('#171b1a', print(pick(r, ['103', '472', '220', '331', '1R0', '104']), 7, 0, 0.6, '#e8eeea')),
  },
  // a small brown capacitor
  capacitor: {
    half: [1, 1],
    body: [14, 7],
    pads: [
      [-1, 0],
      [1, 0],
    ],
    draw: () => chipOf('#a88050'),
  },
  // a can seen from above, the vent lines pressed in its lid
  can: {
    half: [3, 3],
    body: [25, 25],
    pads: [
      [-3, 0],
      [3, 0],
    ],
    draw: () =>
      '<path d="M-34-4H34V4H-34Z" style="fill:#c5cec8"/><path d="M-25-25H18L25-18V18L18 25H-25Z" style="fill:#101412;stroke:#36433c;stroke-width:1"/><circle r="22" style="fill:#aab5af"/><circle r="22" style="fill:none;stroke:#dfe7e2;stroke-width:1.600"/><path d="M-13.500-17.400A22 22 0 0 0-13.500 17.400Z" style="fill:#1a211e"/><path d="M-9 0H11M1-11V11" style="stroke:#7e8a84;stroke-width:1.600"/><path d="M-3-17A17.500 17.500 0 0 1 15-9" style="stroke:#fff;stroke-opacity:.75;stroke-width:2.200;stroke-linecap:round"/>' +
      print('100', 6.5, 7, 13, '#4c5752'),
  },
  // a light
  light: {
    half: [1, 1],
    body: [14, 7],
    pads: [
      [-1, 0],
      [1, 0],
    ],
    draw: () => chipOf('#e9efe6', '<circle r="5" style="fill:#c9d6c4"/>'),
  },
  // a crystal, which keeps time for the rest
  crystal: {
    half: [3, 2],
    body: [27, 11],
    pads: [
      [-1, 2],
      [1, 2],
    ],
    draw: () =>
      '<rect x="-27" y="-11" width="54" height="22" rx="11" style="fill:#8b9791"/><rect x="-24" y="-8.500" width="48" height="17" rx="8.500" style="fill:#c2ccc6"/><path d="M-14-5.500H13" style="stroke:#fff;stroke-opacity:.8;stroke-width:2;stroke-linecap:round"/>' +
      print('16.000', 7, 0, 1.6, '#4c5752'),
  },
  // a coil of copper wire in a black block
  coil: {
    half: [2, 2],
    body: [18, 18],
    pads: [
      [-2, 0],
      [2, 0],
    ],
    draw: () =>
      '<path d="M-24-7H24V7H-24Z" style="fill:#c5cec8"/><rect x="-18" y="-18" width="36" height="36" rx="4" style="fill:#232a26;stroke:#3d4a43;stroke-width:1"/><circle r="13.500" style="fill:#2c3530"/><circle r="9.500" style="fill:none;stroke:#b06f35;stroke-width:4.600"/><circle r="9.500" style="fill:none;stroke:#e0a05e;stroke-width:1"/><circle r="5" style="fill:#171c19"/>',
  },
};
/** The mark on the brain: three joined dots in a ring. */
const BRAIN_MARK =
  '<circle cy="-9" r="19"/><path d="M0-19L-9-3.500H9"/><circle cy="-19" r="3.600"/><circle cx="-9" cy="-3.500" r="3.600"/><circle cx="9" cy="-3.500" r="3.600"/>';

/**
 * Lays out a circuit board W x H on a grid: parts, and the copper traces that
 * join them, each found its own way round everything already there, as a
 * board's designer would have it: straight runs, 45 degree bends, and never one
 * across another. Gives { G: the grid's step in px, parts: [kind, x, y, turn,
 * name], traces: [corners, how wide], holes: where traces go through the board,
 * fingers: the gold contacts along its bottom edge, screws: holes for screws }.
 */
function layBoard(r, W, H, wide) {
  const M = Math.min(W, H);
  const G = Math.max(7, M / (wide ? 50 : 37));
  const cols = Math.ceil(W / G) + 1;
  const rows = Math.ceil(H / G) + 1;
  // which places on the grid have a part or a trace on them (1). Each has a number, and the grid a rim
  // of taken places, so nothing has to look whether it's still on the board.
  const across = cols + 2;
  /** The number of the place at step (i, j). */
  const at = (i, j) => (j + 1) * across + i + 1;
  const taken = new Uint8Array(across * (rows + 2)).fill(1);
  for (let j = 0; j < rows; j++) taken.fill(0, at(0, j), at(cols, j));
  /** Whether step (i, j) is on the board. */
  const inside = (i, j) => i >= 0 && j >= 0 && i < cols && j < rows;
  const parts = [];
  const free = []; // pads nothing goes to yet: { i, j, away: [the way out from its part] }
  const names = {};
  /** Put a part with its middle at step (i, j), turned by `turn` quarter turns. Does nothing if there's no room (or, with `sure`, puts it there anyway). */
  const place = (kind, i, j, turn = 0, sure = false) => {
    const { half, pads } = PARTS[kind];
    const [a, b] = turn % 2 ? [half[1], half[0]] : half;
    for (let y = j - b - 1; !sure && y <= j + b + 1; y++)
      for (let x = i - a - 1; x <= i + a + 1; x++) if (!inside(x, y) || taken[at(x, y)]) return false;
    for (let y = j - b; y <= j + b; y++)
      for (let x = i - a; x <= i + a; x++) if (inside(x, y)) taken[at(x, y)] = 1;
    const letter =
      { resistor: 'R', capacitor: 'C', can: 'C', light: 'D', crystal: 'Y', coil: 'L' }[kind] || 'U';
    names[letter] = (names[letter] || 0) + 1;
    parts.push([kind, i * G, j * G, turn, letter + names[letter]]);
    for (const [u, v] of pads) {
      const [x, y] = [
        [u, v],
        [-v, u],
        [-u, -v],
        [v, -u],
      ][turn % 4];
      if (inside(i + x, j + y))
        free.push({
          i: i + x,
          j: j + y,
          away: Math.abs(x) * b > Math.abs(y) * a ? [Math.sign(x), 0] : [0, Math.sign(y)],
          part: parts.length,
        });
    }
    return true;
  };
  // the eight ways a trace can go from a place, clockwise: how far each is in the grid's numbers, what
  // it costs (5 for a step, 7 for a slanting one), and how it goes across and down
  const WAYS = [1, across + 1, across, across - 1, -1, -across - 1, -across, -across + 1];
  const COST = [5, 7, 5, 7, 5, 7, 5, 7];
  const GOES = [
    [1, 0],
    [1, 1],
    [0, 1],
    [-1, 1],
    [-1, 0],
    [-1, -1],
    [0, -1],
    [1, -1],
  ];
  /** Whether a trace can go from a place one step along way k: not onto anything but `end`, and not between two things that touch at their corners. */
  const open = (from, k, end) => {
    const to = from + WAYS[k];
    if (taken[to] && to !== end) return false;
    return !(k & 1 && taken[from + WAYS[k - 1]] && taken[from + WAYS[(k + 1) & 7]]);
  };
  const steps = new Int32Array(taken.length); // how far each place is from where a trace is going
  const traces = [];
  /** Lay a trace from a to b ({ i, j }) by the shortest way with the fewest bends. False if there's none, or only a long way round. */
  const join = (a, b, width = 1) => {
    const [from, to] = [at(a.i, a.j), at(b.i, b.j)];
    const limit = 40 + 11 * Math.max(Math.abs(a.i - b.i), Math.abs(a.j - b.j));
    // spreading out from b until a is reached
    steps.fill(0);
    steps[to] = 1;
    const queue = [[], [to], [], [], [], [], [], []]; // the places next to look from, by how far they are (its last digit in eights)
    for (let d = 1, quiet = 0; d < limit && quiet < 8 && steps[from] !== d; d++) {
      const now = queue[d & 7];
      quiet = now.length ? 0 : quiet + 1;
      queue[d & 7] = [];
      for (const here of now) {
        if (steps[here] !== d) continue;
        for (let k = 0; k < 8; k++) {
          const next = here + WAYS[k];
          const cost = d + COST[k];
          const was = steps[next];
          if ((was && was <= cost) || !open(here, k, from)) continue;
          steps[next] = cost;
          queue[cost & 7].push(next);
        }
      }
    }
    if (!steps[from]) return false;
    // then back from a, going straight on wherever that's no longer
    let [i, j, here] = [a.i, a.j, from];
    const corners = [[i, j]];
    let last = a.away ? GOES.findIndex(([x, y]) => x === a.away[0] && y === a.away[1]) : -1;
    while (here !== to) {
      let best = -1;
      let bend = 9;
      for (let k = 0; k < 8; k++) {
        if (steps[here + WAYS[k]] !== steps[here] - COST[k] || !steps[here + WAYS[k]] || !open(here, k, to))
          continue;
        const turn = last < 0 ? 0 : Math.min((k - last + 8) % 8, (last - k + 8) % 8);
        if (turn < bend) [best, bend] = [k, turn];
      }
      if (best < 0) return false;
      if (best !== last && here !== from) corners.push([i, j]);
      last = best;
      i += GOES[best][0];
      j += GOES[best][1];
      here += WAYS[best];
      taken[here] = 1;
    }
    corners.push([i, j]);
    traces.push([corners.map(([x, y]) => [fx(x * G), fx(y * G)]), width]);
    return true;
  };

  // room for a screw in each top corner
  const screws = [3, Math.floor(W / G) - 3].map((i) => [i, 3]);
  for (const [i, j] of screws)
    for (let y = j - 2; y <= j + 2; y++) for (let x = i - 2; x <= i + 2; x++) taken[at(x, y)] = 1;
  // the parts: the brain, then the rest, each near the place given (in parts of the screen)
  /** The step nearest a place given in parts of the screen. */
  const spot = (x, y) => [Math.round((W * x) / G), Math.round((H * y) / G)];
  const brain = spot(...(wide ? [0.555, 0.5] : [0.5, 0.505]));
  place('brain', ...brain, 0, true);
  // (the fingers along the bottom edge: contacts with nothing under them)
  const fingers = [];
  const bottom = Math.floor(H / G) - 2;
  for (let i = 2; i < cols - 2; i++) {
    if (i % 12 > 9) continue;
    fingers.push(i * G);
    for (let j = bottom; j < rows; j++) taken[at(i, j)] = 1;
    free.push({ i, j: bottom, away: [0, -1], part: 'edge' });
  }
  for (const [kind, x, y, turn] of wide
    ? [
        ['eight', 0.13, 0.2, 0],
        ['eight', 0.36, 0.86, 0],
        ['eight', 0.83, 0.13, 0],
        ['eight', 0.075, 0.62, 1],
        ['eight', 0.95, 0.52, 1],
        ['can', 0.3, 0.11, 0],
        ['can', 0.93, 0.84, 1],
        ['can', 0.06, 0.88, 0],
        ['can', 0.985, 0.3, 0],
        ['crystal', 0.6, 0.15, 0],
        ['coil', 0.47, 0.13, 0],
        ['coil', 0.72, 0.89, 0],
      ]
    : [
        ['eight', 0.24, 0.12, 0],
        ['eight', 0.78, 0.28, 0],
        ['eight', 0.2, 0.72, 0],
        ['eight', 0.83, 0.68, 1],
        ['eight', 0.17, 0.35, 1],
        ['can', 0.86, 0.12, 0],
        ['can', 0.13, 0.87, 0],
        ['can', 0.88, 0.86, 1],
        ['crystal', 0.53, 0.35, 0],
        ['coil', 0.52, 0.17, 0],
        ['coil', 0.5, 0.8, 0],
      ])
    place(kind, ...spot(x, y), turn);
  // small ones scattered in between, in rows of two or three
  for (let tries = 0, n = 0; n < (W * H) / (G * G * 105) && tries < 500; tries++) {
    const [i, j] = [Math.floor(r() * cols), Math.floor(r() * (bottom - 3))];
    const kind = pick(r, ['resistor', 'resistor', 'capacitor', 'capacitor', 'light']);
    const turn = r() < 0.5 ? 1 : 0;
    const several = 1 + Math.floor(r() * 3);
    for (let k = 0; k < several; k++)
      if (place(kind, i + (turn ? k * 3 : 0), j + (turn ? 0 : k * 3), turn)) n++;
  }

  // the traces: from every leg of the brain first, then from what's left
  /** How good a place b would be for a trace from a to go to: near, and the way a's leg points. */
  const far = (a, b) => {
    const [x, y] = [b.i - a.i, b.j - a.j];
    const ahead = x * a.away[0] + y * a.away[1];
    return (
      Math.hypot(x, y) * (b.part === 'edge' ? 0.55 : 1) +
      (ahead < 1 ? 60 : 0) +
      Math.abs(x * a.away[1] + y * a.away[0]) * 0.6
    );
  };
  const holes = [];
  /** Take a pad off the list of free ones. */
  const drop = (p) => free.splice(free.indexOf(p), 1);
  /** Join a to the best place there is for it, or failing that to a hole through the board nearby. */
  const connect = (a, reach) => {
    drop(a);
    const best = free
      .filter((b) => b.part !== a.part)
      .map((b) => [far(a, b), b])
      .filter(([d]) => d < reach)
      .sort((p, q) => p[0] - q[0]);
    for (const [, b] of best.slice(0, 3))
      if (join(a, b, a.part !== 1 && r() < 0.16 ? 2 : 1)) {
        drop(b);
        return;
      }
    for (let n = 0; n < 6; n++) {
      const b = {
        i: a.i + a.away[0] * (2 + n) + Math.round(between(r, -2, 2)),
        j: a.j + a.away[1] * (2 + n) + Math.round(between(r, -2, 2)),
      };
      if (!inside(b.i, b.j) || taken[at(b.i, b.j)] || !join(a, b)) continue;
      holes.push([b.i * G, b.j * G]);
      return;
    }
  };
  // (the middle legs of each side go first: the outer ones can go round them)
  const legsOf = free
    .filter((p) => p.part === 1)
    .sort(
      (p, q) =>
        Math.min(Math.abs(p.i - brain[0]), Math.abs(p.j - brain[1])) -
        Math.min(Math.abs(q.i - brain[0]), Math.abs(q.j - brain[1]))
    );
  for (const a of legsOf) connect(a, 90);
  for (const a of free.filter((p) => p.part !== 'edge')) if (free.includes(a)) connect(a, 34);
  // long ones that only pass through: in bundles, from one side to the other
  for (const [x0, y0, x1, y1, n] of wide
    ? [
        [0, 0.33, 0.24, 0, 5],
        [1, 0.68, 0.8, 0, 4],
        [0, 0.76, 0.5, 1, 5],
      ]
    : [
        [0, 0.22, 0.45, 0, 5],
        [1, 0.4, 0.66, 0, 4],
        [0, 0.6, 0.35, 1, 4],
        [1, 0.78, 0.7, 1, 3],
      ])
    for (let k = 0; k < n; k++) {
      /** An end of the bundle's k-th trace, on the edge of the board. */
      const end = (x, y) => {
        const [i, j] = [Math.round((W * x) / G), Math.round((H * y) / G)];
        return x % 1 ? { i: i + k, j: Math.min(rows - 1, j) } : { i: Math.min(cols - 1, i), j: j + k };
      };
      const [a, b] = [end(x0, y0), end(x1, y1)];
      if (inside(a.i, a.j) && inside(b.i, b.j) && !taken[at(a.i, a.j)] && !taken[at(b.i, b.j)]) {
        taken[at(a.i, a.j)] = 1;
        join(a, b);
      }
    }
  return { G, parts, traces, holes, fingers, screws: screws.map(([i, j]) => [i * G, j * G]) };
}

/**
 * Circuit: a circuit board close to: a brain with its many legs, copper traces
 * running from it to chips, resistors and capacitors, gold contacts along the
 * bottom, lights that blink, and signals running along the traces.
 */
function circuit(r) {
  const { W, H, wide } = view();
  const { G, parts, traces, holes, fingers, screws } = layBoard(r, W, H, wide);
  const [, bx, by] = parts[0];
  layout.board = { traces: traces.map(([pts]) => pts), chip: [bx, by], G };
  let h = el('bg-glow', {
    background: `radial-gradient(circle at ${fx(bx)}px ${fx(by)}px, rgba(74, 160, 96, 0.5), rgba(38, 92, 58, 0.28) ${fx(G * 14)}px, transparent ${fx(G * 34)}px), linear-gradient(#0c1d13, #0e2417 50%, #0a1a11)`,
  });
  /** Corners as a path. */
  const path = (pts) => `M${pts.map((p) => p.join(' ')).join('L')}`;
  const lots = [1, 2].map((width) =>
    traces
      .filter((t) => t[1] === width)
      .map(([pts]) => path(pts))
      .join('')
  );
  /** Every trace, as a line `k` steps wide (the wide ones wider). */
  const lines = (c, k, more = '') =>
    lots
      .map((d, i) => `<path d="${d}" style="stroke:${c};stroke-width:${fx(G * (k + i * 0.22))}${more}"/>`)
      .join('');
  // the copper: a gap round each trace, then the trace, with light along it
  let copper = `<g style="fill:none;stroke-linejoin:round;stroke-linecap:round">${lines(COPPER.gap, 0.62)}${lines(COPPER.trace, 0.34)}${lines(COPPER.shine, 0.09, ';stroke-opacity:.75')}</g>`;
  // holes through the board: at the ends of some traces, and dotted about to join its two sides
  const dots = Array.from({ length: Math.round((W * H) / (G * G * 34)) }, () => [
    Math.round(r() * (W / G)) * G + G / 2,
    Math.round(r() * (H / G)) * G + G / 2,
  ]);
  copper += `<path d="${dots.map(([x, y]) => `M${fx(x)} ${fx(y)}h.01`).join('')}" style="stroke:#2d6a47;stroke-width:${fx(G * 0.26)};stroke-linecap:round"/>`;
  copper += `<path d="${holes.map(([x, y]) => ring(x, y, G * 0.27)).join('')}" style="fill:#07120c;stroke:${COPPER.gold};stroke-width:${fx(G * 0.17)}"/>`;
  // the contacts along the bottom edge
  copper += `<path d="${fingers.map((x) => `M${fx(x - G * 0.34)} ${fx(H - G * 2.5)}h${fx(G * 0.68)}V${H + 4}h${fx(-G * 0.68)}Z`).join('')}" style="fill:url(#bx-gold)"/>`;
  // a hole for a screw in each top corner
  for (const at of screws) {
    copper += `<circle cx="${fx(at[0])}" cy="${fx(at[1])}" r="${fx(G * 1.55)}" style="fill:#0a1810;stroke:${COPPER.gold};stroke-width:${fx(G * 0.62)}"/><path d="${Array.from(
      { length: 8 },
      (_, k) =>
        `M${go(...at, k * 45, G * 1.55)
          .map(fx)
          .join(' ')}h.01`
    ).join('')}" style="stroke:#0a1810;stroke-width:${fx(G * 0.26)};stroke-linecap:round"/>`;
  }
  // the parts, on their gold pads, with their names printed beside them
  let soldered = '';
  let pads = '';
  let silk = '';
  const lights = [];
  for (const [kind, x, y, turn, name] of parts) {
    const { half, body, draw, pads: at } = PARTS[kind];
    const [a, b] = turn % 2 ? [half[1], half[0]] : half;
    const put10 = `transform="translate(${fx(x)} ${fx(y)}) rotate(${turn * 90}) scale(${fx(G / 10)})"`;
    if (kind !== 'brain')
      pads += `<path ${put10} d="${at.map(([u, v]) => `M${u * 10 - 4.5} ${v * 10 - 5}h9v10h-9Z`).join('')}" style="fill:${COPPER.gold}"/>`;
    const [sx, sy] = [
      [2, 3.5],
      [3.5, -2],
      [-2, -3.5],
      [-3.5, 2],
    ][turn]; // (to the lower right, however it's turned)
    soldered += `<g ${put10}><rect x="${-body[0] + sx}" y="${-body[1] + sy}" width="${body[0] * 2}" height="${body[1] * 2}" rx="3" style="fill:#000;fill-opacity:.36"/>${draw(r, Number(name.slice(1)))}</g>`;
    silk += `<text x="${fx(x + a * G + G * 0.15)}" y="${fx(y - b * G + G * 0.2)}" style="font:600 ${fx(G * 0.66)}px ui-monospace,Menlo,Consolas,monospace">${name}</text>`;
    if (kind === 'light') lights.push([x, y]);
  }
  h +=
    defsGold() +
    screen(copper) +
    screen(`${pads}<g style="fill:${COPPER.silk};fill-opacity:.5;stroke:none">${silk}</g>${soldered}`);
  // the light is on the brain: further off, the board is in the dark (and quieter behind the game)
  h += el('bg-glow', {
    background: `radial-gradient(circle at ${fx(bx)}px ${fx(by)}px, transparent ${fx(G * 9)}px, rgba(5, 13, 8, 0.32) ${fx(G * 17)}px, rgba(5, 13, 8, 0.6) ${fx(G * 32)}px)`,
  });
  // the brain's mark lights up, slowly, over and over, and the lights blink
  const S = G * 10;
  h += sprite(
    'bx-mark',
    bx - S / 2,
    by - S / 2,
    S,
    S,
    '-50 -50 100 100',
    `<g style="fill:none;stroke:#7dff5a;stroke-opacity:.3;stroke-width:5">${BRAIN_MARK}</g><g style="fill:none;stroke:#b9ff9f;stroke-width:1.8">${BRAIN_MARK}</g>`
  );
  lights.slice(0, 9).forEach(([x, y], i) => {
    const s = G * 3.4;
    const c = i % 3 ? '125, 255, 90' : '255, 181, 71';
    h += el('bx-led', {
      left: `${fx(x - s / 2)}px`,
      top: `${fx(y - s / 2)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      background: `radial-gradient(closest-side, #fff, rgba(${c}, 0.95) 17%, rgba(${c}, 0.34) 34%, rgba(${c}, 0.1) 62%, transparent)`,
      '--d': `${fx(between(r, 1.4, 4.2))}s`,
      '--delay': `${fx(-r() * 4)}s`,
    });
  });
  // signals: sparks running along the longest traces, and a while of nothing before the next. (Each
  // has steps of its own to go through, so they're written out here and not in the styles.)
  let runs = '';
  /** How long a trace is, corner to corner. */
  const length = (pts) =>
    pts.reduce((sum, [x, y], k) => (k ? sum + Math.hypot(x - pts[k - 1][0], y - pts[k - 1][1]) : 0), 0);
  const longest = traces
    .map(([pts]) => [length(pts), pts])
    .filter(([len]) => len > G * 9)
    .sort((p, q) => q[0] - p[0])
    .slice(0, 13);
  longest.forEach(([len, pts], i) => {
    const name = `trace${Math.round(W)}x${Math.round(H)}n${i}`;
    const way = i % 3 ? pts : [...pts].reverse();
    let run = 0;
    let steps = '';
    way.forEach(([x, y], k) => {
      if (k) run += Math.hypot(x - way[k - 1][0], y - way[k - 1][1]);
      steps += `${fx((run / len) * 74)}%{transform:translate(${fx(x)}px,${fx(y)}px);opacity:1}`;
    });
    const [x, y] = way[way.length - 1];
    runs += `@keyframes ${name}{${steps}77%,100%{transform:translate(${fx(x)}px,${fx(y)}px);opacity:0}}`;
    const secs = len / (G * between(r, 9, 15)) / 0.74;
    h += el('bx-signal', { animation: `${name} ${fx(secs)}s linear ${fx(-r() * secs)}s infinite` });
  });
  return `<style>${runs}</style>${h}`;
}
/** The gradient of the gold contacts. */
const defsGold = () =>
  defs(
    lin('bx-gold', [
      [0, '#f3cf7c'],
      [0.45, '#d3a047'],
      [1, '#a8782c'],
    ])
  );

/** Win: a surge of power: the brain lights up, and the traces after it, outward to the edges of the board. */
function circuitWin(r, W, H) {
  const { traces, chip, G } = layout.board;
  const STEPS = 16;
  const far = Math.max(...traces.flat().map(([x, y]) => Math.hypot(x - chip[0], y - chip[1])));
  const rings = Array.from({ length: STEPS + 1 }, () => ({
    d: '',
    box: [Infinity, Infinity, -Infinity, -Infinity],
  }));
  for (const pts of traces)
    for (let k = 1; k < pts.length; k++) {
      // (a long run is lit a piece at a time)
      const [[x0, y0], [x1, y1]] = [pts[k - 1], pts[k]];
      const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / (G * 3)));
      for (let i = 0; i < n; i++) {
        const [a, b] = [i / n, (i + 1) / n].map((t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]);
        const step = Math.round(
          (Math.hypot((a[0] + b[0]) / 2 - chip[0], (a[1] + b[1]) / 2 - chip[1]) / far) * STEPS
        );
        const { box } = rings[Math.min(STEPS, step)];
        rings[Math.min(STEPS, step)].d += `M${fx(a[0])} ${fx(a[1])}L${fx(b[0])} ${fx(b[1])}`;
        for (const [x, y] of [a, b]) {
          box[0] = Math.min(box[0], x - G);
          box[1] = Math.min(box[1], y - G);
          box[2] = Math.max(box[2], x + G);
          box[3] = Math.max(box[3], y + G);
        }
      }
    }
  let h = '';
  rings.forEach(({ d, box }, step) => {
    if (!d) return;
    const [x, y] = [Math.max(0, box[0]), Math.max(0, box[1])];
    const [w, tall] = [Math.min(W, box[2]) - x, Math.min(H, box[3]) - y];
    if (w <= 0 || tall <= 0) return;
    h += sprite(
      'bg-lit',
      x,
      y,
      w,
      tall,
      [x, y, w, tall].map(fx).join(' '),
      `<path d="${d}" style="stroke:#7dff5a;stroke-opacity:.24;stroke-width:${fx(G * 0.95)};stroke-linecap:round"/><path d="${d}" style="stroke:#9dff80;stroke-width:${fx(G * 0.3)};stroke-linecap:round"/>`,
      { '--t': `${fx(0.2 + (step / STEPS) * 2.1)}s`, '--o': 1, '--dur': '1.3s' }
    );
  });
  // the brain, brightest of all
  const S = G * 34;
  return (
    el('bx-chipglow', {
      left: `${fx(chip[0] - S / 2)}px`,
      top: `${fx(chip[1] - S / 2)}px`,
      width: `${fx(S)}px`,
      height: `${fx(S)}px`,
    }) +
    h +
    sprite(
      'bx-chipmark',
      chip[0] - G * 5,
      chip[1] - G * 5,
      G * 10,
      G * 10,
      '-50 -50 100 100',
      `<g style="fill:none;stroke:#7dff5a;stroke-opacity:.45;stroke-width:7">${BRAIN_MARK}</g><g style="fill:none;stroke:#f0ffe8;stroke-width:2.4">${BRAIN_MARK}</g>`
    )
  );
}

/**
 * A city skyline in screen pixels along the bottom: a dim far row and a near
 * row with neon outlines and windows (some lit). Returns the windows too, for
 * the win effect.
 */
function skyline(r) {
  const W = window.innerWidth;
  const SH = window.innerHeight; // building heights are a share of the screen
  const H = Math.round(SH * 0.44); // the box it's drawn in, on the bottom edge
  const windows = [];
  // a row of buildings across the screen (heights a share of the screen), with lit windows
  const row = (minH, maxH, far) => {
    let g = '';
    let x = -10;
    while (x < W + 10) {
      const w = between(r, 34, 90);
      const h = between(r, minH, maxH) * SH;
      const top = H - h;
      g += `<rect x="${fx(x)}" y="${fx(top)}" width="${fx(w)}" height="${fx(h + 4)}"/>`;
      if (!far && r() < 0.3) {
        g += `<path d="M${fx(x + w / 2)} ${fx(top)}V${fx(top - between(r, 16, 40))}"/>`;
      }
      if (!far) {
        for (let wy = top + 12; wy < H - 14; wy += 18) {
          for (let wx = x + 8; wx < x + w - 12; wx += 13) {
            windows.push([wx, wy, r() < 0.32]);
          }
        }
      }
      x += w + between(r, 2, 10);
    }
    return g;
  };
  const far = row(0.16, 0.34, true);
  const near = row(0.08, 0.3, false);
  let lit = '';
  for (const [x, y, on] of windows) {
    if (on)
      lit += `<rect x="${fx(x)}" y="${fx(y)}" width="6" height="8" style="fill:var(--${r() < 0.7 ? 'accent-2' : 'accent'});fill-opacity:${fx(between(r, 0.3, 0.7))}"/>`;
  }
  const svg =
    `<g style="fill:var(--surface);fill-opacity:.5;stroke:var(--accent);stroke-opacity:.18;stroke-width:1">${far}</g>` +
    `<g style="fill:var(--bg);stroke:var(--accent);stroke-opacity:.7;stroke-width:1.5">${near}</g>${lit}`;
  return { svg, windows, height: H };
}

// ---------------- seeds (one fixed layout per theme) ----------------

export const EXTRA_SEEDS = {
  blossom: 27,
  aurora: 30,
  cosmos: 33,
  circuit: 35,
  'neon-blue': 36,
  'neon-orange': 37,
  ringworld: 39,
  plumage: 41,
  meadow: 42,
  swamp: 43,
  alleycat: 44,
  watercolor: 45,
  porcelain: 46,
  seaside: 47,
  notebook: 48,
  'rainy-window': 49,
  lavender: 50,
};

// ---------------- win effects (see WINS in js/backgrounds.js) ----------------

export const EXTRA_WINS = {
  // a gust sweeps petals across the valley, flowers burst open, and cranes fly over
  blossom: { speed: 3, draw: blossomWin },

  aurora: { speed: 5, draw: auroraWin, into: ['.bx-heavens', '.bx-lake'] },

  cosmos: { speed: 10, draw: cosmosWin },

  circuit: { speed: 4, draw: circuitWin },

  // the city lights up window by window, left to right, with searchlights
  'neon-blue': {
    speed: 5,
    into: '.bx-city',
    draw(r, W) {
      // (on a huge screen, only some of the windows, to keep it light)
      const all = layout.city.windows;
      const step = Math.ceil(all.length / 1400);
      const tiles = all.filter((_, i) => i % step === 0).map(([x, y]) => ['bx-window', x, y, x / W]);
      let h = litWave(tiles, { secs: 2.4, o: 0.95, dur: 1.8 });
      for (const [x, c] of [
        [22, 'accent'],
        [74, 'accent-2'],
      ]) {
        h += el('bx-search', {
          left: `${x}%`,
          background: `linear-gradient(to top, ${tint(c, 45)}, transparent)`,
          '--d': `${fx(between(r, 1.6, 2.2))}s`,
        });
      }
      return h;
    },
  },

  // the bass drops: rings boom out of the speaker ring
  'neon-orange': {
    speed: 5,
    draw() {
      const list = [];
      for (let i = 0; i < 7; i++)
        list.push(['50%', '30%', 0.15 + i * 0.4, tint(i % 2 ? 'accent-2' : 'accent', 85), '4px']);
      return '<div class="bx-boom"></div>' + rings(list);
    },
  },

  ringworld: { speed: 3, into: ['.bx-behind', null], draw: ringworldWin },

  // golden light runs down the wing row by row, a golden bird sweeps by, and
  // feathers burst out and float down
  plumage: {
    speed: 2,
    into: ['.bx-lit0', '.bx-lit1', '.bx-lit2'],
    draw(r, W, H) {
      const { loose, wing, body } = layout.plumes ?? {}; // (what's painted by now)
      const light = wingLight(layout.wing, [
        [0, 0.95],
        [1.7, 0.6],
      ]);
      const size = birdSize(W, H);
      let h = '';
      /** `n` loose feathers bursting out, once they're painted. */
      const puffs = (n) => {
        for (let i = 0; i < n && loose?.[2]; i++) h += puffOut(r, `<img src="${loose[i % 3]}" alt="">`);
      };
      puffs(22);
      if (wing && body)
        h += soaringBird(
          W,
          H,
          size,
          goldenBird(
            (name, cls, style) => `<img class="${cls}" src="${layout.plumes[name]}" style="${style}" alt="">`
          )
        );
      puffs(12); // (these ones over the bird)
      return [...light, h];
    },
  },
  // a rainbow comes out over the hills, flowers spring up, and butterflies rise
  // from them all at once, with dandelion seeds streaming by
  meadow: {
    speed: 3,
    draw(r, W, H) {
      const M = Math.min(W, H);
      const { hz, bow, bunny, trail } = layout.meadow;
      // the rainbow: arches of soft colour, fading into the haze at its feet
      const R = Math.min(W * 0.56, hz * 0.94);
      const band = R * 0.036;
      let arches = '';
      ['#ff6b6b', '#ffa94d', '#ffe066', '#7bd88f', '#5cb8f0', '#a78bfa'].forEach((c, i) => {
        const q = R - i * band;
        arches += `<path d="M${fx(R - q)} ${fx(R)}A${fx(q)} ${fx(q)} 0 0 1 ${fx(R + q)} ${fx(R)}" style="stroke:${c}"/>`;
      });
      let h = sprite(
        'bx-bow',
        bow[0] - R - band,
        bow[1] - R - band,
        (R + band) * 2,
        R + band,
        `${fx(-band)} ${fx(-band)} ${fx((R + band) * 2)} ${fx(R + band)}`,
        `<defs>${lin('bx-bowfade', [
          [0, '#fff'],
          [0.6, '#fff', 0.9],
          [1, '#fff', 0],
        ])}<mask id="bx-bowmask" maskUnits="userSpaceOnUse" x="${fx(-band)}" y="${fx(-band)}" width="${fx((R + band) * 2)}" height="${fx(R + band)}"><rect x="${fx(-band)}" y="${fx(-band)}" width="${fx((R + band) * 2)}" height="${fx(R + band)}" style="fill:url(#bx-bowfade)"/></mask></defs><g mask="url(#bx-bowmask)" style="fill:none;stroke-width:${fx(band * 1.12)};stroke-opacity:.62">${arches}</g>`
      );
      // flowers springing up in the grass, small ones first and big ones close by
      const kinds = [daisy, poppy, cornflower, buttercups, daisy, clover];
      for (let i = 0; i < 12; i++) {
        const t = ((i * 0.618) % 1) * 0.72 + 0.24;
        const [x, y, size] = [
          W * ((i * 0.382 + 0.07) % 1),
          hz + (H - hz) * (t + 0.06),
          M * (0.08 + t * 0.12),
        ];
        // (not in front of the rabbit, nor on the path)
        const [mid, half] = pathAt(trail, y, H);
        if (Math.abs(x - mid) < half + size * 0.4) continue;
        if (Math.abs(x - bunny[0]) < bunny[2] * 0.55 && y > bunny[1] - bunny[2] * 0.9) continue;
        const list = [-0.3, 0.02, 0.3].map((f, k) => [
          pick(r, kinds),
          f,
          between(r, 0.55, 0.95),
          f * 0.3,
          [0.34, 0.3, 0.32][k],
        ]);
        h += sprite(
          'bx-spring',
          x - size * 0.7,
          y - size * 1.25,
          size * 1.4,
          size * 1.3,
          `${fx(-size * 0.7)} ${fx(-size * 1.25)} ${fx(size * 1.4)} ${fx(size * 1.3)}`,
          wildflowers(r, size, list),
          {
            '--t': `${fx(0.15 + ((i * 0.618) % 1) * 1.1)}s`,
            '--turn': deg(between(r, 2, 4) * (i % 2 ? 1 : -1)),
          }
        );
      }
      // butterflies, up from the flowers
      for (let i = 0; i < 8; i++) {
        const s = M * between(r, 0.06, 0.1);
        h += el(
          'bx-flit',
          {
            left: `${fx(W * ((i * 0.618 + 0.05) % 1) - s / 2)}px`,
            top: `${fx(H * between(r, 0.66, 0.95))}px`,
            width: `${fx(s)}px`,
            height: `${fx(s)}px`,
            '--dx': `${fx(M * between(r, -0.3, 0.3))}px`,
            '--wx': `${fx(M * between(r, 0.05, 0.12) * (i % 2 ? 1 : -1))}px`,
            '--up': `${fx(-H * between(r, 0.4, 0.85))}px`,
            '--lean': deg(between(r, 10, 26) * (i % 2 ? 1 : -1)),
            '--d': `${fx(between(r, 2.4, 3.1))}s`,
            '--t': `${fx(((i * 3) % 8) * 0.12)}s`,
          },
          el('bx-flap', { '--sd': `${fx(between(r, 0.13, 0.2))}s` }, butterfly(...BUTTERFLIES[i % 4]))
        );
      }
      // seeds, a handful to a piece
      for (let i = 0; i < 4; i++) {
        const w = M * 0.6;
        let lot = '';
        for (let k = 0; k < 8; k++)
          lot += `<g transform="translate(${fx(w * r())} ${fx(w * 0.4 * between(r, 0.1, 0.85))}) rotate(${fx(between(r, -30, 30))}) scale(${fx((M / 400) * between(r, 0.5, 0.95))})">${SEED}</g>`;
        h += sprite(
          'bx-waft',
          -w,
          H * (0.12 + ((i * 0.618) % 1) * 0.6),
          w,
          w * 0.4,
          `0 0 ${fx(w)} ${fx(w * 0.4)}`,
          lot,
          {
            '--far': `${fx(W + w)}px`,
            '--dy': `${fx(-H * between(r, 0.02, 0.16))}px`,
            '--t': `${fx(i * 0.3)}s`,
            '--d': `${fx(between(r, 2, 2.6))}s`,
          }
        );
      }
      return h;
    },
  },

  // the swamp bubbles over: bubbles stream up everywhere, fireflies swarm, and
  // frogs leap from pad to pad
  swamp: {
    speed: 2,
    into: '.bx-pond',
    draw(r, W, H) {
      const { pads } = layout.swamp;
      let frogs = '';
      // from one pad to another: [from, to, when]
      for (const [a, b, t] of [
        [7, 9, 0.2],
        [12, 8, 0.75],
        [5, 10, 1.25],
        [11, 13, 1.8],
        [9, 6, 2.3],
      ]) {
        const [[x0, y0, w], [x1, y1]] = [pads[a], pads[b]];
        const s = Math.min(W, H) * 0.1 + w * 0.32;
        const way = x1 > x0 ? 1 : -1;
        const up = Math.min(y0, y1) - s * 0.95 - y0;
        frogs += sprite(
          'bx-frogleap',
          x0 - s / 2,
          y0 - s * 0.4,
          s,
          s * 0.6,
          '-31 -19 62 37.2',
          way < 0 ? `<g transform="scale(-1 1)">${FROG_LEAP}</g>` : FROG_LEAP,
          {
            '--dx': `${fx(x1 - x0)}px`,
            '--up': `${fx(up)}px`,
            '--dy': `${fx(y1 - y0)}px`,
            '--r0': deg(way * -34),
            '--r1': deg(way * 30),
            '--t': `${t}s`,
          }
        );
      }
      let h = '';
      for (let i = 0; i < 50; i++) {
        const s = between(r, 1.5, 5);
        h += el('bx-bubup', {
          left: `${fx(r() * 98)}%`,
          top: `${fx(between(r, 60, 100))}%`,
          width: `${fx(s)}vmin`,
          height: `${fx(s)}vmin`,
          '--sx': `${fx(between(r, -4, 4))}vmin`,
          '--t': `${fx(r() * 1.6)}s`,
          '--d': `${fx(between(r, 1.8, 2.8))}s`,
        });
      }
      return [frogs, h + sparkles(r, 30, ['#e6ff8a', '#d4ff5a', '#fff8b0'])];
    },
  },

  alleycat: { speed: 3, into: ['.bx-lights', null], draw: alleycatWin },
};

/** Sparkles popping all over (for win effects). */
function sparkles(r, n, colors) {
  let h = '';
  for (let i = 0; i < n; i++) {
    const s = between(r, 2, 5);
    h += el(
      'bx-sparkle',
      {
        left: `${fx(r() * 96)}%`,
        top: `${fx(r() * 96)}%`,
        width: `${fx(s)}vmin`,
        height: `${fx(s)}vmin`,
        '--t': `${fx(0.2 + r() * 2.8)}s`,
      },
      `<svg viewBox="-10 -10 20 20"><path d="${SPARKLE}" style="fill:${colors[i % colors.length]}"/></svg>`
    );
  }
  return h;
}
