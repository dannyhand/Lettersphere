// Backgrounds and win effects for three of the neon themes: Neon (the sun going
// down over a glowing grid), Neon Blue (a city by night) and Neon Orange (a
// sound system). Neon Yellow's pinball table is in js/backgrounds-pinball.js.
// Same rules as the other background files (js/backgrounds.js explains them):
// only transform and opacity animate, and layouts come from a seeded random
// generator, so a theme always looks the same.
//
// Neon light here is a bright line over wider, fainter ones of the same colour
// (tube): it looks like a blurred glow, but costs a phone no more than any
// other line.
// Styles: css/backgrounds-neon.css (classes start with bl-).
//
// Each theme is a design function (`name(r)`, r: the theme's seeded random
// numbers) returning the background's HTML, and a win effect (`nameWin(r, W,
// H)`: W and H the window in px) returning the extra layer's HTML. They're
// exported at the bottom and joined to the rest in js/backgrounds.js.

import {
  fx,
  oval,
  el,
  between,
  deg,
  sprite,
  mix,
  view,
  strip,
  go,
  rad,
  defs,
  ring,
  screen,
  litShapes,
} from './bg-kit.js';
import { palmCrown } from './backgrounds-nature.js';

// Where things the win effects start from were drawn (set by the designs:
// a win only plays over its own theme's background, so the design ran first).
const layout = {};

/** A neon tube that follows the line `d`: the light in it, nearly white, and its glow in `colour`. w: how thick it is; o: how bright (0 to 1). */
const tube = (d, colour, w, o = 1) =>
  [
    [colour, 0.09, w * 8],
    [colour, 0.2, w * 4.2],
    [colour, 0.55, w * 2],
    [mix(colour, '#ffffff', 0.62), 1, w],
  ]
    .map(
      ([c, a, k]) =>
        `<path d="${d}" style="fill:none;stroke:${c};stroke-opacity:${fx(a * o)};stroke-width:${fx(k)};stroke-linecap:round;stroke-linejoin:round"/>`
    )
    .join('');

// ======================================================================
// Neon
// ======================================================================

const PINK = '#ff2bd6';
const AQUA = '#21e6ff';
const VIOLET = '#9a4dff';
const GOLD = '#ffd34a';

const ROAD = 1.2; // half the road's width at the bottom of the screen, in gaps between the grid's lines
/** Where things are in Neon, for this window: the horizon's height, the sun [x, y, radius], and how far apart the grid's lines are at the bottom of the screen. */
function sunsetPlan() {
  const { W, H, M, wide } = view();
  const hz = H * (wide ? 0.66 : 0.57);
  const R = M * (wide ? 0.27 : 0.25);
  return { W, H, M, wide, hz, sun: [W / 2, hz - R * 0.62, R], gap: M * 0.17 };
}

/**
 * The setting sun about (0, 0), R its radius: whole at the top, and cut into
 * bands that get thinner further down. (Its page needs sunPaint.)
 */
function stripedSun(R) {
  let d = '';
  /** Half the sun's width at the height y. */
  const half = (y) => Math.sqrt(Math.max(0, R * R - y * y));
  /** The part of the sun between two heights. */
  const slice = (y0, y1) =>
    `M${fx(-half(y0))} ${fx(y0)}H${fx(half(y0))}A${fx(R)} ${fx(R)} 0 0 1 ${fx(half(y1))} ${fx(y1)}H${fx(-half(y1))}A${fx(R)} ${fx(R)} 0 0 1 ${fx(-half(y0))} ${fx(y0)}Z`;
  d += `M${fx(-half(R * 0.02))} ${fx(R * 0.02)}A${fx(R)} ${fx(R)} 0 1 1 ${fx(half(R * 0.02))} ${fx(R * 0.02)}Z`;
  let y = R * 0.08;
  for (let i = 0; y < R * 0.96; i++) {
    const tall = R * (0.15 - i * 0.017);
    d += slice(y, Math.min(R * 0.995, y + tall));
    y += tall + R * (0.055 + i * 0.012);
  }
  return `<path d="${d}" style="fill:url(#bl-dusk)"/>`;
}

/**
 * Mountains of cut facets along the horizon, from x0 to x1, their foot at `y`:
 * `high` px at the end `tall` (0: x0, 1: x1), getting lower towards the other.
 * Their edges are lines of light.
 */
function cutMountains(r, x0, x1, y, high, tall, n) {
  const rows = 3;
  // the corners of the facets: the ridge on top, and the rest of the slope under it
  const grid = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const near = tall ? t : 1 - t;
    const top =
      (i === (tall ? 0 : n) ? 0 : high) *
      (0.14 + 0.86 * near ** 1.5) *
      between(r, 0.55, 1.1) *
      (i % 2 ? 1 : 0.68);
    const x = x0 + (x1 - x0) * t;
    return Array.from({ length: rows + 1 }, (__, j) => {
      const down = j / rows;
      const wide = (x1 - x0) / n;
      return [
        x + (j && j < rows && top ? between(r, -0.3, 0.3) * wide : 0),
        y - top * (1 - down) ** 1.25 + (j && j < rows ? between(r, -0.06, 0.06) * top : 0),
      ];
    });
  });
  let [lit, dim, dark, edges, ridge] = ['', '', '', '', ''];
  const side = tall ? 1 : -1; // (which way the sun is from here: the slopes that face it are lit)
  for (let i = 0; i < n; i++)
    for (let j = 0; j < rows; j++) {
      const [a, b, c, d] = [grid[i][j], grid[i + 1][j], grid[i + 1][j + 1], grid[i][j + 1]];
      const cut =
        (i + j) % 2
          ? [
              [a, b, c],
              [a, c, d],
            ]
          : [
              [a, b, d],
              [b, c, d],
            ];
      for (const face of cut) {
        const shape = `M${face.map((p) => p.map(fx).join(' ')).join('L')}Z`;
        const slope = (b[1] - a[1]) * side; // (above 0: it goes down away from the sun)
        if (slope < -high * 0.05) lit += shape;
        else if (slope < high * 0.05) dim += shape;
        else dark += shape;
        edges += shape;
      }
    }
  grid.forEach(([p], i) => (ridge += `${i ? 'L' : 'M'}${p.map(fx).join(' ')}`));
  return (
    `<path d="${dark}" style="fill:#1a0538"/><path d="${dim}" style="fill:#2b0a52"/><path d="${lit}" style="fill:#4a1172"/>` +
    `<path d="${edges}" style="fill:none;stroke:${VIOLET};stroke-opacity:.5;stroke-width:.8;stroke-linejoin:round"/>${tube(ridge, PINK, 1.1, 0.8)}`
  );
}

/** A tuft of spiky leaves growing at (x, y), s px high; rim: how far its lit edge shows, in px (below 0: on the left). */
function spikyLeaves(r, x, y, s, rim) {
  let d = '';
  for (let i = 0; i < 11; i++) {
    const a = -82 + i * 16.4 + between(r, -5, 5);
    const long = s * between(r, 0.72, 1.05) * (1 - Math.abs(a) / 300);
    const [ex, ey] = go(x + (a / 82) * s * 0.3, y, a, long);
    const [mx, my] = go(x + (a / 82) * s * 0.16, y, a * 0.72, long * 0.5);
    const w = s * 0.055;
    d += `M${fx(x + (a / 82) * s * 0.1 - w)} ${fx(y + s * 0.06)}Q${fx(mx - w)} ${fx(my)} ${fx(ex)} ${fx(ey)}Q${fx(mx + w)} ${fx(my)} ${fx(x + (a / 82) * s * 0.1 + w)} ${fx(y + s * 0.06)}Z`;
  }
  const lit = `transform="translate(${fx(rim)} ${fx(-Math.abs(rim) * 0.8)})"`;
  return `<path ${lit} d="${d}" style="fill:${PINK};fill-opacity:.8"/><path d="${d}" style="fill:#1a0538"/>`;
}

/**
 * A palm against the evening sky, its foot at (x, y), `tall` px high and
 * leaning by `lean` (-1 to 1): a dark shape with the sun's light along its
 * edge. from: which side the sun is on (-1 left, 1 right).
 */
function duskPalm(r, x, y, tall, lean, from) {
  const [tx, ty] = [x + lean * tall * 0.26, y - tall];
  const w = tall * 0.034;
  const bend = x + lean * tall * 0.02;
  /** The trunk, moved over by `off` px. */
  const trunk = (off) =>
    `M${fx(x - w + off)} ${fx(y)}Q${fx(bend - w * 0.7 + off)} ${fx(y - tall * 0.55)} ${fx(tx - w * 0.42 + off)} ${fx(ty)}H${fx(tx + w * 0.42 + off)}Q${fx(bend + w * 0.7 + off)} ${fx(y - tall * 0.55)} ${fx(x + w + off)} ${fx(y)}Z`;
  let notches = '';
  for (let t = 0.06; t < 0.95; t += 0.055) {
    const at = [
      (1 - t) ** 2 * x + 2 * t * (1 - t) * bend + t * t * tx,
      y - tall * (1.1 * t * (1 - t) + t * t),
    ];
    const half = w * (1 - t * 0.55);
    notches += `M${fx(at[0] - half)} ${fx(at[1])}q${fx(half)} ${fx(half * 0.7)} ${fx(half * 2)} 0`;
  }
  const R = tall * 0.4;
  const seeds = r();
  /** The crown, the same one each time it's asked for. */
  const crown = (front, back) => {
    let n = 0;
    return palmCrown(() => (seeds + n++ * 0.618034) % 1, R, lean, front, back);
  };
  const rim = Math.max(1, tall * 0.0045) * from;
  return (
    `<path d="${trunk(rim)}" style="fill:${PINK};fill-opacity:.75"/><path d="${trunk(0)}" style="fill:#12002c"/><path d="${notches}" style="fill:none;stroke:${VIOLET};stroke-opacity:.38;stroke-width:${fx(w * 0.16)}"/>` +
    `<g transform="translate(${fx(tx + rim)} ${fx(ty - Math.abs(rim) * 0.6)})">${crown(PINK, VIOLET)}</g><g transform="translate(${fx(tx)} ${fx(ty)})">${crown('#12002c', '#210545')}</g>` +
    spikyLeaves(r, x, y + tall * 0.012, tall * 0.13, rim)
  );
}

/** A low sports car from behind, driving away: about (0, 0) on the road, 100 across and 46 high. paint: the colour of its edges. */
const wedgeCar = (paint) =>
  `<ellipse cy="1" rx="58" ry="7" style="fill:#ff2b6a;fill-opacity:.24"/><ellipse cy="1" rx="44" ry="4" style="fill:#ff2b6a;fill-opacity:.32"/>` +
  '<path d="M-45-11H-30V1Q-30 3-32 3H-43Q-45 3-45 1ZM45-11H30V1Q30 3 32 3H43Q45 3 45 1Z" style="fill:#070014"/>' +
  // its body, the glass with its louvres, and the wing
  '<path d="M-48-7L-46-20Q-45-25-39-26.500L-29-28.500L-20-41Q-18.500-43-15-43H15Q18.500-43 20-41L29-28.500L39-26.500Q45-25 46-20L48-7Q48-3 44-3H-44Q-48-3-48-7Z" style="fill:#1b0838"/>' +
  '<path d="M-25-29L-17.500-39.500Q-16.500-41-14.500-41H14.500Q16.500-41 17.500-39.500L25-29Z" style="fill:#0a0220"/>' +
  `<path d="M-23-30.500H23M-20.800-33.600H20.800M-18.600-36.700H18.600" style="fill:none;stroke:${AQUA};stroke-opacity:.7;stroke-width:1"/>` +
  `<path d="M-42-33Q0-36.500 42-33L41-30.500Q0-34 -41-30.500ZM-33-32V-27.500M33-32V-27.500" style="fill:#1b0838;stroke:${paint};stroke-width:1"/>` +
  // the lights right across, the plate, the exhausts
  '<path d="M-43-21H43V-14.500H-43Z" style="fill:#0a0220"/><path d="M-42-20H-13V-15.500H-42ZM13-20H42V-15.500H13Z" style="fill:#ff2b5e"/><path d="M-42-20H-13V-15.500H-42ZM13-20H42V-15.500H13Z" style="fill:none;stroke:#ff2b5e;stroke-opacity:.35;stroke-width:4"/><path d="M-41-18.500H-14M14-18.500H41" style="fill:none;stroke:#ffd9e4;stroke-width:1.300"/><path d="M-10.500-20.300H10.500V-15.200H-10.500Z" style="fill:#3b1a68"/>' +
  '<path d="M-40-10.500H40" style="fill:none;stroke:#35105e;stroke-width:2.200"/><path d="M-22-6.500a2.300 2.300 0 1 0 4.600 0a2.300 2.300 0 1 0-4.600 0M17.400-6.500a2.300 2.300 0 1 0 4.600 0a2.300 2.300 0 1 0-4.600 0" style="fill:#050010;stroke:#8a6bc0;stroke-width:.8"/>' +
  tube(
    'M-48-7L-46-20Q-45-25-39-26.500L-29-28.500L-20-41Q-18.500-43-15-43H15Q18.500-43 20-41L29-28.500L39-26.500Q45-25 46-20L48-7',
    paint,
    0.9,
    0.85
  );

const CAR_BOX = '-62 -48 124 58'; // (its drawing's viewBox)

/** What the sun is painted with, R its radius: from gold down to purple, the light round it, and that of a flash. */
const sunPaint = (R) =>
  `<linearGradient id="bl-dusk" gradientUnits="userSpaceOnUse" x1="0" y1="${fx(-R)}" x2="0" y2="${fx(R)}"><stop offset="0" stop-color="#ffd34a"/><stop offset=".34" stop-color="#ff9a3d"/><stop offset=".62" stop-color="#ff4d8d"/><stop offset="1" stop-color="#d420d8"/></linearGradient>` +
  rad('bl-halo', [
    [0.38, '#ff5a9a', 0.5],
    [0.66, PINK, 0.2],
    [1, PINK, 0],
  ]) +
  rad('bl-spark', [
    [0, '#ffffff'],
    [0.3, '#ffffff', 0.55],
    [1, '#ffffff', 0],
  ]);

/** A still picture right across a place W wide, from the height `top` down to `bottom` (px). */
const pane = (W, top, bottom, inner) =>
  `<svg style="position:absolute;left:0;top:${fx(top)}px;width:${fx(W)}px;height:${fx(bottom - top)}px" viewBox="0 ${fx(top)} ${fx(W)} ${fx(bottom - top)}">${inner}</svg>`;

/** What the floor is painted with: its light near the horizon (at the height hz), and the lines that run away over it. */
const floorPaint = (W, H, hz) =>
  `<linearGradient id="bl-line" gradientUnits="userSpaceOnUse" x1="0" y1="${fx(hz)}" x2="0" y2="${fx(H)}"><stop offset="0" stop-color="${PINK}" stop-opacity="0"/><stop offset=".12" stop-color="${PINK}" stop-opacity=".34"/><stop offset=".5" stop-color="#7a7dff" stop-opacity=".5"/><stop offset="1" stop-color="${AQUA}" stop-opacity=".6"/></linearGradient>` +
  `<radialGradient id="bl-pool" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(${fx(W / 2)} ${fx(hz)}) scale(${fx(W * 0.62)} ${fx((H - hz) * 0.8)})"><stop offset="0" stop-color="${PINK}" stop-opacity=".42"/><stop offset=".5" stop-color="${VIOLET}" stop-opacity=".16"/><stop offset="1" stop-color="${VIOLET}" stop-opacity="0"/></radialGradient>`;

/**
 * The glowing grid from the horizon (at the height hz) down to H, W wide, with
 * a road down the middle of it: the lines across and the marks along the road
 * roll towards us, all at one speed. gap: how far apart the grid's lines are at
 * the bottom. (Its page needs floorPaint.)
 */
function gridRoad(W, H, hz, gap) {
  const sx = W / 2;
  const at = `left:0;right:0;top:${fx(hz)}px;height:${fx(H - hz)}px`;
  let lines = '';
  for (let k = 1; k < ((W / gap) * 5) / 2; k++)
    for (const side of [-1, 1]) lines += `M${fx(sx)} ${fx(hz)}L${fx(sx + side * (ROAD + k) * gap)} ${fx(H)}`;
  let rows = '';
  let marks = '';
  const ROWS = 18;
  const STEP = 6; // seconds between rows
  /** Where the thing `i` steps behind the first one rests if motion is reduced: how far off it is, from 8 (the horizon) to 1. */
  const rest = (i) => 8 - (7 * i) / ROWS;
  for (let i = 0; i < ROWS; i++) {
    const vars = { '--d': `${ROWS * STEP}s`, '--delay': `${-i * STEP}s`, '--y': `${fx(100 / rest(i))}cqh` };
    rows += el('bl-row', vars);
    if (i % 3 === 0)
      marks += el(
        'bl-mark',
        { ...vars, width: `${fx(gap * 0.13)}px`, '--k': fx(1 / rest(i)) },
        `<svg viewBox="0 0 10 100" preserveAspectRatio="none" style="width:100%;height:100%"><path d="M1.300 0H8.700L10 100H0Z" style="fill:${GOLD}"/></svg>`
      );
  }
  const edges = [-1, 1].map((k) => `M${fx(sx)} ${fx(hz)}L${fx(sx + k * ROAD * gap)} ${fx(H)}`).join('');
  const floor = `M0 ${fx(hz)}H${fx(W)}V${fx(H)}H0Z`;
  return (
    pane(
      W,
      hz,
      H,
      `<path d="${floor}" style="fill:#14002e"/><path d="${floor}" style="fill:url(#bl-pool)"/><path d="${lines}" style="fill:none;stroke:url(#bl-line);stroke-width:1.300"/>`
    ) +
    `<div class="bl-floor" style="${at}">${rows}</div>` +
    pane(
      W,
      hz - 8,
      H,
      `<path d="M${fx(sx)} ${fx(hz)}L${fx(sx - ROAD * gap)} ${fx(H)}H${fx(sx + ROAD * gap)}Z" style="fill:#0a001c;fill-opacity:.82"/>${tube(edges, PINK, 1.5, 0.75)}${tube(`M0 ${fx(hz)}H${fx(W)}`, PINK, 1.6, 0.9)}`
    ) +
    `<div class="bl-floor" style="${at}">${marks}</div>`
  );
}

/**
 * Neon: the sun going down behind mountains of light, palms, and a glowing
 * grid rolling towards us with a road down its middle and a car on it.
 */
function neon(r) {
  const plan = sunsetPlan();
  const { W, H, M, wide, hz, sun, gap } = plan;
  layout.neon = plan;
  const [sx, sy, R] = sun;
  let h =
    defs(sunPaint(R) + floorPaint(W, H, hz)) +
    el('bg-glow', {
      background: `linear-gradient(#0c0022, #1c0440 ${fx((hz / H) * 45)}%, #3d0a63 ${fx((hz / H) * 80)}%, #7a1580 ${fx((hz / H) * 100)}%, #14002e ${fx((hz / H) * 100)}%)`,
    });
  // stars, a few of them twinkling, and one that falls now and then
  const stars = ['', '', ''];
  for (let i = 0; i < 90; i++) {
    const [x, y] = [r() * W, hz * 0.8 * r() ** 1.3];
    if (Math.hypot(x - sx, y - sy) < R + 4) continue;
    stars[i % 3] += ring(x, y, between(r, 0.4, 1.1) * (i % 9 ? 1 : 1.7));
  }
  let art = stars
    .map((d, i) => `<path d="${d}" style="fill:#fff;fill-opacity:${[0.75, 0.45, 0.28][i]}"/>`)
    .join('');
  // bands of cloud low in the sky
  let clouds = '';
  for (let i = 0; i < 9; i++) {
    const [x, y, w] = [r() * W, hz - M * between(r, 0.12, 0.52), M * between(r, 0.2, 0.55)];
    clouds += `M${fx(x - w / 2)} ${fx(y)}Q${fx(x)} ${fx(y - w * 0.035)} ${fx(x + w / 2)} ${fx(y)}Q${fx(x)} ${fx(y + w * 0.02)} ${fx(x - w / 2)} ${fx(y)}Z`;
  }
  art += `<path d="${clouds}" style="fill:#ff6ac2;fill-opacity:.2"/><circle cx="${fx(sx)}" cy="${fx(sy)}" r="${fx(R * 2.5)}" style="fill:url(#bl-halo)"/>`;
  h += strip(art, 0, hz + 2);
  for (let i = 0; i < 5; i++) {
    const s = M * between(r, 0.014, 0.024);
    h += sprite(
      'bg-twinkle',
      W * ((i * 0.618 + 0.12) % 1),
      (sy - R * 1.1) * between(r, 0.08, 0.95),
      s,
      s,
      '-10 -10 20 20',
      '<path d="M0-10Q1-1 10 0Q1 1 0 10Q-1 1-10 0Q-1-1 0-10Z" style="fill:#fff"/>',
      {
        '--d': `${fx(between(r, 3, 6))}s`,
        '--delay': `${fx(-r() * 6)}s`,
      }
    );
  }
  h += el('bg-shoot', {
    background: 'linear-gradient(90deg, transparent, #ffd9f6)',
    '--d': '17s',
    '--delay': '5s',
  });
  h += sprite(
    'bl-sun',
    sx - R,
    sy - R,
    R * 2,
    R * 2,
    `${fx(-R)} ${fx(-R)} ${fx(R * 2)} ${fx(R * 2)}`,
    stripedSun(R)
  );
  h += '<div class="bl-heavens"></div>'; // (the win's sky goes here)

  // the mountains, and the floor with its road
  const reach = wide ? 0.4 : 0.44;
  const facets = wide ? 11 : 8;
  h += strip(
    cutMountains(r, -M * 0.05, W * reach, hz, M * (wide ? 0.3 : 0.27), 0, facets) +
      cutMountains(r, W * (1 - reach), W + M * 0.05, hz, M * (wide ? 0.27 : 0.23), 1, facets),
    hz - M * 0.36,
    hz + 2
  );
  h += gridRoad(W, H, hz, gap);
  h += '<div class="bl-onroad"></div>'; // (and what it puts on the road goes here)
  // [x, y, how tall, how it leans]
  const palms = wide
    ? [
        [0.15, 0.9, 0.5, -0.6],
        [0.055, 0.985, 0.72, 0.8],
        [0.95, 0.985, 0.68, -0.8],
      ]
    : [
        [-0.01, 0.79, 0.82, 0.42],
        [1.01, 0.77, 0.72, -0.42],
      ];
  h += strip(
    palms.map(([x, y, tall, lean]) => duskPalm(r, W * x, H * y, M * tall, lean, x < 0.5 ? 1 : -1)).join(''),
    Math.min(...palms.map(([, y, tall]) => H * y - M * tall * 1.45)),
    Math.max(...palms.map(([, y, tall]) => H * y + M * tall * 0.03))
  );
  // the car
  const c = M * (wide ? 0.27 : 0.3);
  const cy = H * (wide ? 0.94 : 0.945);
  h += sprite('bl-car', sx - c * 0.62, cy - c * 0.48, c * 1.24, c * 0.58, CAR_BOX, wedgeCar(PINK));
  return h;
}

/** A gate of light that stands across the road, w px from its middle to its leg and h high: its foot is at (0, 0). */
const lightGate = (w, h, colour) =>
  tube(
    `M${fx(-w)} 0V${fx(-h * 0.62)}L${fx(-w * 0.56)} ${fx(-h)}H${fx(w * 0.56)}L${fx(w)} ${fx(-h * 0.62)}V0`,
    colour,
    Math.max(2, w * 0.018)
  ) +
  `<path d="M${fx(-w * 0.86)} ${fx(-h * 0.04)}V${fx(-h * 0.59)}L${fx(-w * 0.48)} ${fx(-h * 0.92)}H${fx(w * 0.48)}L${fx(w * 0.86)} ${fx(-h * 0.59)}V${fx(-h * 0.04)}" style="fill:none;stroke:${colour};stroke-opacity:.6;stroke-width:${fx(Math.max(1, w * 0.006))}"/>`;

// In the win, everything on the road is drawn where it is when it's one step
// away from us, its foot at the bottom of the screen, and grows from (or
// shrinks to) the point where the road ends.
/** Where that point is (W / 2, hz) for something whose top left is at (x, y). */
const roadsEnd = (W, hz, x, y) => ({ 'transform-origin': `${fx(W / 2 - x)}px ${fx(hz - y)}px` });

/** A gate flying towards us along the road, and past, t seconds from now. (W, H, hz, gap: as for gridRoad.) */
function flyingGate(W, H, hz, gap, colour, t) {
  // (drawn half as big, and grown the rest of the way, so the phone has less to keep)
  const [w, h] = [gap * 1.65, (H - hz * 0.14) * 0.5];
  const pad = w * 0.08;
  const [x, y] = [W / 2 - w - pad, hz + (H - hz) * 0.5 - h - pad];
  return sprite(
    'bl-gate',
    x,
    y,
    (w + pad) * 2,
    h + pad,
    `${fx(-w - pad)} ${fx(-h - pad)} ${fx((w + pad) * 2)} ${fx(h + pad)}`,
    lightGate(w, h, colour),
    { ...roadsEnd(W, hz, x, y), '--t': `${fx(t)}s` }
  );
}

/**
 * A car overtaking us t seconds from now, on the left (side -1) or the right
 * (1): it goes off along the grid leaving light behind its wheels, and vanishes
 * at the horizon with a flash.
 */
function overtaking(W, H, hz, gap, side, paint, t) {
  const sx = W / 2;
  const x = sx + side * gap * 2.2;
  const c = gap * 2; // (its size)
  const [left, right] = [x - c * 0.36, x + c * 0.36];
  const [x0, x1] = [Math.min(sx, left - 14), Math.max(sx, right + 14)];
  /** The light behind both wheels, from the horizon to the bottom, k px to each side. */
  const trails = (k) =>
    [left, right].map((at) => `M${fx(sx)} ${fx(hz)}L${fx(at - k)} ${fx(H)}H${fx(at + k)}Z`).join('');
  const [cx, cy] = [x - c * 0.62, H - c * 0.48];
  const q = gap * 1.4;
  return (
    sprite(
      'bl-streak',
      x0,
      hz,
      x1 - x0,
      H - hz,
      `${fx(x0)} ${fx(hz)} ${fx(x1 - x0)} ${fx(H - hz)}`,
      `<path d="${trails(13)}" style="fill:${paint};fill-opacity:.25"/><path d="${trails(4)}" style="fill:${paint}"/>`,
      { '--t': `${fx(t)}s` }
    ) +
    sprite('bl-gone', cx, cy, c * 1.24, c * 0.58, CAR_BOX, wedgeCar(paint), {
      ...roadsEnd(W, hz, cx, cy),
      '--t': `${fx(t)}s`,
    }) +
    sprite(
      'bl-flash',
      sx - q,
      hz - q,
      q * 2,
      q * 2,
      '-50 -50 100 100',
      `<path d="M0-50Q1.500-1.500 50 0Q1.500 1.500 0 50Q-1.500 1.500-50 0Q-1.500-1.500 0-50Z" style="fill:#fff"/><circle r="22" style="fill:url(#bl-spark)"/>`,
      { '--t': `${fx(t + 1.125)}s` }
    )
  );
}

/**
 * Win: the sun blazes and the road races: gates of light fly towards us and
 * past, two cars overtake on either side and vanish at the horizon with a
 * flash, and stars fall. In two lots: the sky's, behind the mountains, and the
 * road's.
 */
function neonWin(r, W, H) {
  const { M, hz, sun, gap } = layout.neon;
  const [sx, sy, R] = sun;
  let sky = sprite(
    'bl-flare',
    sx - R * 2.7,
    sy - R * 2.7,
    R * 5.4,
    R * 5.4,
    '-50 -50 100 100',
    '<circle r="50" style="fill:url(#bl-halo)"/>'
  );
  sky += sprite(
    'bg-shape',
    sx - R,
    sy - R,
    R * 2,
    R * 2,
    `${fx(-R)} ${fx(-R)} ${fx(R * 2)} ${fx(R * 2)}`,
    stripedSun(R)
  );
  for (let i = 0; i < 6; i++)
    sky += el('bl-fall', {
      left: `${fx(W * (((i * 0.618 + 0.05) % 1) * 0.9 - 0.1))}px`,
      top: `${fx(hz * between(r, 0.02, 0.4))}px`,
      width: `${fx(M * between(r, 0.2, 0.34))}px`,
      '--dx': `${fx(M * 0.8)}px`,
      '--dy': `${fx(M * 0.31)}px`,
      '--t': `${fx(0.2 + i * 0.42)}s`,
    });

  let road = '';
  for (let i = 0; i < 5; i++) road += flyingGate(W, H, hz, gap, [AQUA, PINK, GOLD][i % 3], i * 0.5);
  road += overtaking(W, H, hz, gap, -1, AQUA, 0.25) + overtaking(W, H, hz, gap, 1, GOLD, 1.25);
  return [sky, road];
}

// ======================================================================
// Neon Blue
// ======================================================================

const SKY_BLUE = '#1fb4ff';
const TEAL = '#00ffc8';
const PALE = '#c4ecff';

/**
 * The towers of the city, each w px wide and h high with its foot's left end at
 * (0, 0): body is its outline; trims, the lines of light along its edges;
 * panes, where it has windows ([x, y, width, height] each); tip, the end of its
 * mast.
 */
const TOWERS = {
  // a plain block with a mast
  block: (w, h) => ({
    body: `M0 0V${fx(-h)}H${fx(w)}V0Z`,
    trims: `M0 0V${fx(-h)}H${fx(w)}V0M${fx(w * 0.3)} ${fx(-h)}v${fx(-w * 0.16)}h${fx(w * 0.3)}v${fx(w * 0.16)}M${fx(w * 0.72)} ${fx(-h)}v${fx(-w * 0.6)}`,
    panes: [[w * 0.12, -h + w * 0.14, w * 0.76, h - w * 0.2]],
    tip: [w * 0.72, -h - w * 0.6],
  }),
  // three steps up to a mast
  steps: (w, h) => ({
    body: `M0 0V${fx(-h * 0.6)}H${fx(w * 0.14)}V${fx(-h * 0.84)}H${fx(w * 0.3)}V${fx(-h)}H${fx(w * 0.7)}V${fx(-h * 0.84)}H${fx(w * 0.86)}V${fx(-h * 0.6)}H${fx(w)}V0Z`,
    trims: `M0 0V${fx(-h * 0.6)}H${fx(w * 0.14)}V${fx(-h * 0.84)}H${fx(w * 0.3)}V${fx(-h)}H${fx(w * 0.7)}V${fx(-h * 0.84)}H${fx(w * 0.86)}V${fx(-h * 0.6)}H${fx(w)}V0M${fx(w * 0.5)} ${fx(-h)}v${fx(-w * 0.7)}`,
    panes: [
      [w * 0.12, -h * 0.57, w * 0.76, h * 0.55],
      [w * 0.24, -h * 0.82, w * 0.52, h * 0.22],
      [w * 0.38, -h * 0.98, w * 0.24, h * 0.13],
    ],
    tip: [w / 2, -h - w * 0.7],
  }),
  // a pointed top, its edges lit
  spire: (w, h) => ({
    body: `M0 0V${fx(-h * 0.7)}L${fx(w / 2)} ${fx(-h)}L${fx(w)} ${fx(-h * 0.7)}V0Z`,
    trims: `M0 0V${fx(-h * 0.7)}L${fx(w / 2)} ${fx(-h)}L${fx(w)} ${fx(-h * 0.7)}V0M0 ${fx(-h * 0.7)}H${fx(w)}M${fx(w / 2)} ${fx(-h * 0.7)}V${fx(-h - w * 0.5)}M${fx(w * 0.25)} ${fx(-h * 0.7)}L${fx(w / 2)} ${fx(-h)}L${fx(w * 0.75)} ${fx(-h * 0.7)}`,
    panes: [[w * 0.12, -h * 0.67, w * 0.76, h * 0.65]],
    tip: [w / 2, -h - w * 0.5],
  }),
  // a dome
  dome: (w, h) => ({
    body: `M0 0V${fx(-h + w * 0.5)}A${fx(w / 2)} ${fx(w / 2)} 0 0 1 ${fx(w)} ${fx(-h + w * 0.5)}V0Z`,
    trims: `M0 0V${fx(-h + w * 0.5)}A${fx(w / 2)} ${fx(w / 2)} 0 0 1 ${fx(w)} ${fx(-h + w * 0.5)}V0M0 ${fx(-h + w * 0.5)}H${fx(w)}M${fx(w * 0.25)} ${fx(-h + w * 0.5)}Q${fx(w * 0.27)} ${fx(-h + w * 0.16)} ${fx(w / 2)} ${fx(-h)}Q${fx(w * 0.73)} ${fx(-h + w * 0.16)} ${fx(w * 0.75)} ${fx(-h + w * 0.5)}M${fx(w / 2)} ${fx(-h)}v${fx(-w * 0.35)}`,
    panes: [[w * 0.12, -h + w * 0.6, w * 0.76, h - w * 0.66]],
    tip: [w / 2, -h - w * 0.35],
  }),
  // a slanting roof
  slant: (w, h) => ({
    body: `M0 0V${fx(-h)}L${fx(w)} ${fx(-h + w * 0.7)}V0Z`,
    trims: `M0 0V${fx(-h)}L${fx(w)} ${fx(-h + w * 0.7)}V0M${fx(w * 0.12)} ${fx(-h + w * 0.26)}L${fx(w * 0.88)} ${fx(-h + w * 0.79)}`,
    panes: [[w * 0.12, -h + w * 0.94, w * 0.76, h - w]],
    tip: [0, -h],
  }),
  // a round tower with rings round its top
  rings: (w, h) => ({
    body: `M${fx(w * 0.1)} 0V${fx(-h)}H${fx(w * 0.9)}V0Z`,
    trims: `M${fx(w * 0.1)} 0V${fx(-h)}M${fx(w * 0.9)} ${fx(-h)}V0M${fx(w * 0.5)} ${fx(-h)}v${fx(-w * 0.5)}${[0, 0.17, 0.34].map((k) => `M0 ${fx(-h + w * k)}H${fx(w)}`).join('')}`,
    panes: [[w * 0.2, -h + w * 0.5, w * 0.6, h - w * 0.56]],
    tip: [w * 0.5, -h - w * 0.5],
  }),
};

/** A tall thin tower with a round deck near its top, its foot at (0, 0), h px high. */
function deckTower(h) {
  const w = h * 0.1;
  const y = -h * 0.74;
  const legs = `M${fx(-w * 0.75)} 0Q${fx(-w * 0.16)} ${fx(y * 0.5)} ${fx(-w * 0.14)} ${fx(y)}M${fx(w * 0.14)} ${fx(y)}Q${fx(w * 0.16)} ${fx(y * 0.5)} ${fx(w * 0.75)} 0`;
  const solid = `M${fx(-w * 0.75)} 0Q${fx(-w * 0.16)} ${fx(y * 0.5)} ${fx(-w * 0.14)} ${fx(y)}H${fx(w * 0.14)}Q${fx(w * 0.16)} ${fx(y * 0.5)} ${fx(w * 0.75)} 0Z`;
  const deck = `M${fx(-w * 0.3)} ${fx(y)}L${fx(-w * 1.05)} ${fx(y - w * 0.42)}Q0 ${fx(y - w * 1.5)} ${fx(w * 1.05)} ${fx(y - w * 0.42)}L${fx(w * 0.3)} ${fx(y)}Z`;
  const mast = `M${fx(-w * 0.12)} ${fx(y - w * 0.95)}L0 ${fx(-h)}L${fx(w * 0.12)} ${fx(y - w * 0.95)}`;
  let braces = '';
  for (let i = 1; i < 9; i++) {
    const t = i / 9;
    const half = w * (0.75 * (1 - t) ** 2 + 0.32 * t * (1 - t) + 0.14 * t * t);
    braces += `M${fx(-half)} ${fx(y * t)}H${fx(half)}`;
  }
  return (
    `<path d="${solid}${deck}${mast}Z" style="fill:#04122e"/><path d="${braces}" style="fill:none;stroke:${SKY_BLUE};stroke-opacity:.6;stroke-width:1"/>` +
    tube(legs + mast, SKY_BLUE, 1) +
    tube(`${deck}M${fx(-w * 0.78)} ${fx(y - w * 0.62)}H${fx(w * 0.78)}`, TEAL, 1.1)
  );
}

/** The pictures on the city's neon signs, each about (0, 0) and 20 across, as lines. */
const SIGNS = {
  fish: 'M-9 0Q-3-7 4 0Q-3 7-9 0ZM4 0L9-4.500Q7.500 0 9 4.500ZM-5-1V-.9M-1.500-3Q.8 0-1.500 3',
  bowl: 'M-9-1H9Q8 7 3 7.500H-3Q-8 7-9-1ZM-4-4Q-5.500-6-4-8M0-4Q-1.500-6 0-8M4-4Q2.500-6 4-8',
  cup: 'M-7-3H5V2Q5 8-1 8Q-7 8-7 2ZM5-1Q10-1.500 9 2Q8.500 4.500 4.500 4.500M-3-5.500Q-4.500-7.500-3-9.500M1-5.500Q-.5-7.500 1-9.500',
  umbrella:
    'M-9 0Q-8-8 0-8.500Q8-8 9 0Q6-2.500 4.500 0Q2-2.500 0 0Q-2-2.500-4.500 0Q-6-2.500-9 0ZM0 0V6.500Q0 9-2 9Q-4 9-4 7',
  star: 'M0-9L2.600-3L9-2.700L4 1.500L5.700 8L0 4.300L-5.700 8L-4 1.500L-9-2.700L-2.600-3Z',
  bolt: 'M2-9L-6 1.500H-.5L-2 9L6-2H.5Z',
  moon: 'M3-8.500A8.700 8.700 0 1 0 8.500 4A7 7 0 0 1 3-8.500Z',
  note: 'M-3 6V-7L6-8.500V4M-3 6a2.700 2.300 0 1 1-5.400 0a2.700 2.300 0 1 1 5.400 0M6 4a2.700 2.300 0 1 1-5.400 0a2.700 2.300 0 1 1 5.400 0M-3-3.500L6-5',
};

/** A neon sign with a picture on it (a name in SIGNS), its middle at (x, y) and s px across. */
const neonSign = (name, x, y, s, colour) =>
  `<g transform="translate(${fx(x)} ${fx(y)}) scale(${fx(s / 28)})"><rect x="-14" y="-14" width="28" height="28" rx="4" style="fill:#020816;fill-opacity:.9"/><rect x="-14" y="-14" width="28" height="28" rx="4" style="fill:none;stroke:${colour};stroke-opacity:.55;stroke-width:.9"/>${tube(SIGNS[name], colour, 1.2)}</g>`;

/**
 * A row of towers from x0 to x1, their feet at the height `foot`. w: [the
 * narrowest, the widest], h: [the lowest, the highest], in px; middle: how high
 * they are in the middle of the row, next to its ends (1: the same); lit: the
 * share of the windows that are lit; fill: the towers' colour; edge: how bright
 * their edges are; cell: how big a window is. Returns { art, windows: every
 * window as [x, y, width, height], towers: [its left edge, width, height, the
 * end of its mast] each }.
 */
function cityRow(r, x0, x1, foot, { w: [w0, w1], h: [h0, h1], middle = 1, lit, fill, edge, cell }) {
  const kinds = Object.keys(TOWERS);
  const windows = [];
  const towers = [];
  const light = { [PALE]: '', [SKY_BLUE]: '', [TEAL]: '' };
  let body = '';
  let trims = '';
  let last = -1;
  for (let x = x0; x < x1;) {
    const w = between(r, w0, w1);
    const side = Math.abs((x + w / 2 - x0) / (x1 - x0) - 0.5) * 2; // (0 in the middle, 1 at the ends)
    const h = Math.max(w * 1.3, between(r, h0, h1) * (middle + (1 - middle) * side));
    let k = Math.floor(r() * kinds.length);
    if (k === last) k = (k + 1) % kinds.length; // (no two the same side by side)
    last = k;
    const tower = TOWERS[kinds[k]](w, h);
    const at = `transform="translate(${fx(x)} ${fx(foot)})"`;
    body += `<path ${at} d="${tower.body}"/>`;
    trims += `<path ${at} d="${tower.trims}"/>`;
    // its windows: small squares, long rows, or tall strips
    const kind = r();
    const [cw, ch] =
      kind < 0.5 ? [cell, cell * 1.3] : kind < 0.8 ? [cell * 2.4, cell * 1.1] : [cell * 0.9, cell * 3];
    const colour = [PALE, SKY_BLUE, TEAL][Math.floor(r() * 3)];
    for (const [px, py, pw, ph] of tower.panes) {
      const across = Math.max(1, Math.floor(pw / cw));
      const gap = pw / across;
      for (let j = 0; j < Math.floor(ph / ch); j++)
        for (let i = 0; i < across; i++) {
          const pane = [x + px + i * gap + gap * 0.18, foot + py + j * ch, gap * 0.64, ch * 0.56];
          windows.push(pane);
          if (r() < lit)
            light[r() < 0.75 ? colour : PALE] +=
              `M${fx(pane[0])} ${fx(pane[1])}h${fx(pane[2])}v${fx(pane[3])}h${fx(-pane[2])}Z`;
        }
    }
    towers.push([x, w, h, [x + tower.tip[0], foot + tower.tip[1]]]);
    x += w + between(r, 0, w0 * 0.25);
  }
  return {
    windows,
    towers,
    art:
      `<g style="fill:${fill}">${body}</g>` +
      Object.entries(light)
        .map(([c, d]) => `<path d="${d}" style="fill:${c};fill-opacity:.62"/>`)
        .join('') +
      `<g style="fill:none;stroke:${SKY_BLUE};stroke-linejoin:round"><g style="stroke-opacity:${fx(edge * 0.2)};stroke-width:4">${trims}</g><g style="stroke-opacity:${fx(edge)};stroke-width:1.100">${trims}</g></g>`,
  };
}

// Where the moon's craters are: [x, y, radius], in parts of the moon's own radius.
const CRATERS = [
  [-0.34, -0.3, 0.2],
  [0.32, 0.14, 0.26],
  [-0.24, 0.46, 0.14],
  [0.2, -0.54, 0.11],
  [-0.66, 0.08, 0.1],
  [0.64, -0.24, 0.12],
  [0.02, -0.12, 0.07],
  [-0.06, 0.18, 0.06],
  [0.4, 0.62, 0.09],
  [-0.56, 0.42, 0.055],
  [-0.05, -0.76, 0.06],
  [0.72, 0.2, 0.05],
];
/** The big moon over the city, about (0, 0), R its radius. (Its page needs moonPaint.) */
function cityMoon(R) {
  let dark = '';
  let rims = '';
  for (const [x, y, q] of CRATERS) {
    // (squashed a little, more so near the moon's edge)
    const flat = 1 - 0.35 * Math.hypot(x, y) ** 2;
    const turn = (Math.atan2(y, x) * 180) / Math.PI;
    dark += oval(R * x, R * y, R * q * flat, R * q, turn);
    rims += oval(R * (x + q * 0.1), R * (y + q * 0.12), R * q * flat * 1.04, R * q * 1.04, turn);
  }
  return `<circle r="${fx(R * 1.9)}" style="fill:url(#bl-moonglow)"/><circle r="${fx(R)}" style="fill:url(#bl-moon)"/><path d="${rims}" style="fill:#7cc8ff;fill-opacity:.28"/><path d="${dark}" style="fill:#0d4687;fill-opacity:.75"/>${tube(ring(0, 0, R), SKY_BLUE, 1.2, 0.9)}`;
}

/** An airship with a screen on its side, flying left: about (0, 0), 100 across. */
const AIRSHIP =
  '<path d="M-50 0Q-46-15-10-17Q30-18 44-3L52-14L56-13L52 0L56 13L52 14L44 3Q30 18-10 17Q-46 15-50 0Z" style="fill:#051a3c"/>' +
  '<path d="M-20 16.500H8L5 23H-16Z" style="fill:#03102b"/><path d="M-16 19.500H4" style="fill:none;stroke:#c4ecff;stroke-width:1.600;stroke-dasharray:2.500 1.800"/>' +
  '<path d="M-49-2Q-10-8 44-1M-49 2Q-10 8 44 1" style="fill:none;stroke:#1fb4ff;stroke-opacity:.35;stroke-width:.7"/>' +
  tube(
    'M-50 0Q-46-15-10-17Q30-18 44-3L52-14L56-13L52 0L56 13L52 14L44 3Q30 18-10 17Q-46 15-50 0Z',
    SKY_BLUE,
    0.7,
    0.85
  ) +
  `<rect x="-24" y="-9.500" width="38" height="19" rx="2" style="fill:#00342f;stroke:${TEAL};stroke-width:.8"/>` +
  // (on the screen, the game's own sign: three letters joined by a swipe)
  `<path d="M-14 4H5L-3-5" style="fill:none;stroke:${TEAL};stroke-width:1.800;stroke-linejoin:round"/><path d="M-17 4a3 3 0 1 0 6 0a3 3 0 1 0-6 0M2 4a3 3 0 1 0 6 0a3 3 0 1 0-6 0M-6-4.800a3 3 0 1 0 6 0a3 3 0 1 0-6 0" style="fill:${PALE}"/>`;

/** A train on its beam, going right, about (0, 0) and 120 across, its wheels at 0. */
const MONORAIL =
  '<path d="M-60-1V-9Q-60-12-57-12H44Q54-11 60-3V-1Z" style="fill:#0a2c5c;stroke:#1fb4ff;stroke-width:.9"/>' +
  '<path d="M-56-9.500h9v4.500h-9ZM-45-9.500h9v4.500h-9ZM-34-9.500h9v4.500h-9ZM-20-9.500h9v4.500h-9ZM-9-9.500h9v4.500h-9ZM2-9.500h9v4.500h-9ZM16-9.500h9v4.500h-9ZM27-9.500h9v4.500h-9ZM39-9.500H44Q50-8.500 53.500-5H39Z" style="fill:#e6fbff"/><path d="M-60-2.700H59" style="fill:none;stroke:#00ffc8;stroke-width:1.300"/><path d="M-22.500-12V-1M13.500-12V-1" style="fill:none;stroke:#03102b;stroke-width:1.500"/><path d="M58-4L96-1L58 1Z" style="fill:#e6fbff;fill-opacity:.25"/>';

/** What the moon is painted with. */
const moonPaint = () =>
  rad(
    'bl-moon',
    [
      [0, '#2f86cf'],
      [0.7, '#1a62ab'],
      [1, '#114a8c'],
    ],
    0.38,
    0.34,
    0.75
  ) +
  rad('bl-moonglow', [
    [0.5, '#2f9cff', 0.34],
    [0.72, '#2f9cff', 0.1],
    [1, '#2f9cff', 0],
  ]);
/** What the haze over the city and the water are painted with. (Heights in px: the waterline and the bottom.) */
const bayPaint = (water, H) =>
  `<linearGradient id="bl-haze" gradientUnits="userSpaceOnUse" x1="0" y1="${fx(water * 0.45)}" x2="0" y2="${fx(water)}"><stop offset="0" stop-color="#1b7fd6" stop-opacity="0"/><stop offset="1" stop-color="#1b9be0" stop-opacity=".5"/></linearGradient>` +
  `<linearGradient id="bl-deep" gradientUnits="userSpaceOnUse" x1="0" y1="${fx(water)}" x2="0" y2="${fx(H)}"><stop offset="0" stop-color="#020a1c" stop-opacity=".25"/><stop offset=".35" stop-color="#020a1c" stop-opacity=".62"/><stop offset="1" stop-color="#020a1c" stop-opacity=".95"/></linearGradient>`;

/**
 * A stream of flying cars W wide, going right (way 1) or left (-1), at the
 * height y: `every` px or so apart, `long` px each with its light, taking
 * `secs` to cross the screen.
 */
function carStream(r, W, y, way, colour, every, long, secs) {
  const n = Math.max(3, Math.round((W * 0.6) / every));
  const lap = n * every; // (it's drawn again after this far, so it can go round for ever)
  let tails = '';
  let heads = '';
  const spots = Array.from({ length: n }, (_, i) => [(i + between(r, 0, 0.7)) * every, between(r, 3, 9)]);
  for (let x0 = 0; x0 < W + lap; x0 += lap)
    for (const [x, dy] of spots) {
      tails += `M${fx(x0 + x)} ${fx(dy)}h${fx(-way * long)}`;
      heads += `M${fx(x0 + x)} ${fx(dy)}h${fx(way * long * 0.16)}`;
    }
  const w = Math.ceil(W / lap + 1) * lap;
  return sprite(
    'bl-stream',
    way > 0 ? -lap : 0,
    y - 6,
    w,
    12,
    `0 0 ${fx(w)} 12`,
    `<path d="${tails}" style="fill:none;stroke:${colour};stroke-opacity:.42;stroke-width:1.600;stroke-linecap:round"/><path d="${heads}" style="fill:none;stroke:#fff;stroke-width:2.200;stroke-linecap:round"/>`,
    { '--dx': `${fx(way * lap)}px`, '--d': `${fx((secs * lap) / W)}s` }
  );
}

/** Ripples on water W wide, from `top` to `bottom`: dashes, further apart the nearer they are to us. */
function ripples(r, W, top, bottom) {
  let d = '';
  const deep = bottom - top;
  for (let y = 3; y < deep; y += 3 + y * 0.055) {
    const long = 18 + y * 0.32;
    for (let x = -long * r() * 2 - W * 0.05; x < W * 1.05; x += long * between(r, 1.3, 3.2))
      d += `M${fx(x)} ${fx(top + y)}h${fx(long * between(r, 0.5, 1.2))}`;
  }
  return d;
}

/**
 * Neon Blue: a city by the water at night: towers trimmed with light, signs, a
 * great moon, an airship and streams of flying cars above, a train crossing the
 * bay, and all of it mirrored in the water.
 */
function neonBlue(r) {
  const { W, H, M, wide } = view();
  const water = Math.round(H * (wide ? 0.76 : 0.615));
  const R = M * (wide ? 0.2 : 0.21);
  let h =
    defs(moonPaint() + bayPaint(water, H)) +
    el('bg-glow', {
      background: `linear-gradient(#01040f, #031433 ${fx((water / H) * 55)}%, #0a3a78 ${fx((water / H) * 100)}%, #020a1c ${fx((water / H) * 100)}%)`,
    });
  // the sky: stars and the moon
  const stars = ['', ''];
  for (let i = 0; i < 70; i++) stars[i % 2] += ring(r() * W, water * 0.7 * r() ** 1.3, between(r, 0.4, 1));
  const moon = [W * (wide ? 0.74 : 0.73), H * (wide ? 0.27 : 0.2)];
  h += pane(
    W,
    0,
    water,
    `<path d="${stars[0]}" style="fill:#dff4ff;fill-opacity:.7"/><path d="${stars[1]}" style="fill:#9fd4ff;fill-opacity:.4"/><g transform="translate(${moon.map(fx).join(' ')})">${cityMoon(R)}</g>`
  );
  // an airship going by behind the towers
  const ship = M * (wide ? 0.24 : 0.3);
  h += sprite('bl-airship', 0, H * (wide ? 0.13 : 0.3), ship, ship * 0.45, '-53 -20 113 45', AIRSHIP, {
    '--from': `${fx(W + ship * 0.3)}px`,
    '--to': `${fx(-ship * 1.3)}px`,
    '--rs': `${fx(W * (wide ? 0.12 : 0.05))}px`, // where it rests if motion is reduced
  });
  h += '<div class="bl-oversky"></div>'; // (the win's searchlights go here)
  // the towers: a far row in the haze, then the near one, higher towards the sides
  const cell = Math.max(4, M * (wide ? 0.0095 : 0.0125));
  const far = cityRow(r, -8, W + 8, water, {
    w: wide ? [M * 0.04, M * 0.075] : [M * 0.05, M * 0.1],
    h: wide ? [H * 0.2, H * 0.47] : [H * 0.16, H * 0.34],
    lit: 0.16,
    fill: '#0c3468',
    edge: 0.28,
    cell: cell * 0.8,
  });
  const near = cityRow(r, -14, W + 14, water, {
    w: wide ? [M * 0.065, M * 0.115] : [M * 0.085, M * 0.16],
    h: wide ? [H * 0.16, H * 0.38] : [H * 0.13, H * 0.3],
    middle: 0.62,
    lit: 0.34,
    fill: '#04122e',
    edge: 0.85,
    cell,
  });
  const landmark = [W * (wide ? 0.38 : 0.36), H * (wide ? 0.5 : 0.36)]; // (its x, and how high it is)
  // the signs, each on the front of a tower
  const names = Object.keys(SIGNS);
  const s = M * (wide ? 0.052 : 0.082);
  const plates = near.towers
    .filter(([x, w, tall]) => w > s * 1.12 && tall > s * 2 && x > 0 && x + w < W)
    .filter((_, i, all) => all.length < 8 || i % 2 === 0)
    .map(([x, w, tall]) => [x + w / 2, water - tall * between(r, 0.42, 0.62)]);
  const signs = plates
    .map(([x, y], i) => neonSign(names[(i * 3) % names.length], x, y, s, i % 2 ? TEAL : SKY_BLUE))
    .join('');
  // the windows for the win to light: not the ones behind a sign
  /** Is this window in sight? */
  const seen = ([x, y, w, h]) =>
    !plates.some(
      ([sx, sy]) =>
        x + w > sx - s / 2 - 1 && x < sx + s / 2 + 1 && y + h > sy - s / 2 - 1 && y < sy + s / 2 + 1
    );
  layout.neonBlue = { water, M, wide, windows: near.windows.filter(seen) };
  // the beam that the train runs along, on its legs in the water
  const rail = water - Math.max(14, H * 0.03);
  let legs = '';
  for (let x = W * 0.06; x < W; x += Math.max(70, M * 0.2)) legs += `M${fx(x)} ${fx(rail)}V${fx(water)}`;
  const railway = `<path d="${legs}" style="fill:none;stroke:#03102b;stroke-width:5"/><path d="${legs}" style="fill:none;stroke:${SKY_BLUE};stroke-opacity:.5;stroke-width:1"/><path d="M0 ${fx(rail + 2)}H${W}" style="fill:none;stroke:#03102b;stroke-width:5"/><path d="M0 ${fx(rail)}H${W}M0 ${fx(rail + 4)}H${W}" style="fill:none;stroke:${SKY_BLUE};stroke-width:1"/>`;
  const city =
    far.art +
    `<path d="M0 ${fx(water * 0.45)}H${W}V${fx(water)}H0Z" style="fill:url(#bl-haze)"/><g transform="translate(${fx(landmark[0])} ${fx(water)})">${deckTower(landmark[1])}</g>` +
    near.art +
    signs +
    railway;
  h += pane(W, water * 0.2, water, `<g id="bl-city">${city}</g>`);
  h += '<div class="bl-oncity"></div>'; // (and the lights that come on)
  // the lamps on top of the tallest towers, blinking
  [...near.towers]
    .sort((a, b) => b[2] - a[2])
    .slice(0, 3)
    .forEach(([, , , [x, y]], i) => {
      h += sprite(
        'bg-twinkle',
        x - 5,
        y - 5,
        10,
        10,
        '-5 -5 10 10',
        `<circle r="5" style="fill:#ff4d6d;fill-opacity:.3"/><circle r="2" style="fill:#ff9aac"/>`,
        {
          '--d': '3s',
          '--delay': `${-i}s`,
        }
      );
    });
  // flying cars, one stream each way
  h += carStream(r, W, H * (wide ? 0.4 : 0.375), 1, SKY_BLUE, M * 0.16, M * 0.045, wide ? 46 : 26);
  h += carStream(r, W, H * (wide ? 0.45 : 0.405), -1, TEAL, M * 0.21, M * 0.045, wide ? 38 : 21);
  // the same upside down in the water, with ripples across it
  h += pane(
    W,
    water,
    H,
    `<use href="#bl-city" transform="translate(0 ${fx(water * 1.8)}) scale(1 -.8)" style="opacity:.55"/><path d="M0 ${fx(water)}H${W}V${H}H0Z" style="fill:url(#bl-deep)"/>${tube(`M0 ${fx(water)}H${W}`, SKY_BLUE, 1.4, 0.8)}`
  );
  // the train, and the same in the water
  const train = Math.max(120, M * (wide ? 0.28 : 0.36));
  const off = {
    '--from': `${fx(-train * 1.4)}px`,
    '--to': `${fx(W + train * 0.2)}px`,
    '--rs': `${fx(W * 0.4)}px`,
  };
  h += sprite(
    'bl-train',
    0,
    rail - train * 0.118,
    train * 1.32,
    train * 0.12,
    '-61 -14.200 158.400 14.400',
    MONORAIL,
    off
  );
  h += sprite(
    'bl-train bl-mirrored',
    0,
    water + (water - rail) * 0.8,
    train * 1.32,
    train * 0.12,
    '-61 -.2 158.400 14.400',
    `<g transform="scale(1 -1)">${MONORAIL}</g>`,
    off
  );
  for (const i of [0, 1])
    h += sprite(
      'bl-ripple',
      -W * 0.05,
      water,
      W * 1.1,
      H - water,
      `${fx(-W * 0.05)} ${fx(water)} ${fx(W * 1.1)} ${fx(H - water)}`,
      `<path d="${ripples(r, W, water, H)}" style="fill:none;stroke:${i ? '#2aa6ff' : '#010714'};stroke-opacity:${i ? 0.2 : 0.6};stroke-width:${i ? 1 : 2.2}"/>`,
      { '--d': `${i ? 11 : 15}s`, '--dx': `${i ? 2.4 : -2.4}%`, '--delay': `${-i * 4}s` }
    );
  return h;
}

/** A carp made of light, swimming left: about (0, 0), 250 across. */
function lightCarp() {
  // rows of scales, as far as its back and its belly
  let scales = '';
  for (let i = 0; i < 17; i++) {
    const x = -68 + i * 8.6;
    const up = 31 * Math.sqrt(Math.max(0, 1 - ((x + 24) / 116) ** 2)) - 6;
    for (let y = -up + (i % 2) * 4.5; y < up * 0.86; y += 9) scales += `M${fx(x)} ${fx(y - 4.5)}q6 4.500 0 9`;
  }
  const body = 'M-112 2Q-104-16-78-24Q-30-40 20-27Q58-16 84-5V7Q50 20 10 27Q-40 34-80 22Q-104 14-112 2Z';
  const fins =
    'M-40-31Q-14-60 34-54Q24-40 38-22M82-4Q106-34 130-42Q116-14 114 0Q118 22 132 44Q104 32 82 6M-62 24Q-52 50-22 56Q-28 38-32 29M2 28Q12 50 34 52Q30 36 28 24M48 15Q58 32 76 31Q70 20 68 11';
  const rays =
    'M-22-34L-4-54M-4-34L14-55M14-29L28-50M92 0H112M92-6L120-32M92 6L122 34M-50 27L-34 48M12 27L24 46';
  return (
    `<path d="${body}${fins}" style="fill:${SKY_BLUE};fill-opacity:.2"/>` +
    // its patches
    `<path d="M-84-22Q-58-34-36-34Q-34-18-50-8Q-70-6-84-22ZM-10-33Q14-32 30-24Q34-8 14-4Q-8-8-10-33ZM48-17Q66-12 78-6Q74 4 58 2Q48-6 48-17ZM-30 14Q-12 6 4 14Q2 26-12 29Q-28 28-30 14Z" style="fill:${TEAL};fill-opacity:.42"/>` +
    `<path d="${scales}${rays}" style="fill:none;stroke:${PALE};stroke-opacity:.5;stroke-width:.8"/>` +
    tube(
      `${body}${fins}M-78-22Q-64 0-79 21M-112 2Q-105 6-101 4M-104 9Q-110 20-122 21M-97 14Q-100 26-109 32`,
      SKY_BLUE,
      1.1
    ) +
    '<circle cx="-94" cy="-6" r="4.200" style="fill:#fff"/><circle cx="-95" cy="-6" r="2" style="fill:#02122b"/>'
  );
}

/**
 * The carp swimming on the spot, w px across, its middle at (0, 0): in slices
 * that go up and down one after another, each leaning (--lean) so that it
 * meets the next. (Its page needs carpPaint.)
 */
function swimmingCarp(w) {
  const N = 14;
  const h = w * 0.46;
  const each = w / N;
  const LAG = 0.24; // how far each slice is behind the one before: a part of a wave, in radians
  let out = '';
  for (let i = 0; i < N; i++) {
    const far = w * (0.004 + 0.046 * (i / N) ** 1.6); // how far it goes: more towards the tail
    out += `<div class="bl-slice" style="left:${fx(i * each - w / 2)}px;top:${fx(-h / 2)}px;width:${fx(each + 0.5)}px;height:${fx(h)}px;--dy:${fx(far)}px;--lean:${deg((Math.atan((far * LAG) / each) * -180) / Math.PI)};--delay:${fx(-1.4 + (i * LAG * 1.4) / (Math.PI * 2))}s"><svg viewBox="${fx(-125 + (i * 260) / N)} -59.800 ${fx((260 * (each + 0.5)) / w)} 119.600" style="width:100%;height:100%"><use href="#bl-carp"/></svg></div>`;
  }
  return out;
}
/** The carp itself, for its slices to show. */
const carpPaint = () => `<g id="bl-carp">${lightCarp()}</g>`;

/**
 * Win: the city lights up window by window, searchlights sweep the sky, and a
 * great carp made of light swims over the towers. In three lots: behind the
 * towers, on them, and in front.
 */
function neonBlueWin(r, W, H) {
  const { water, M, wide, windows } = layout.neonBlue;
  let sky = defs(
    `<linearGradient id="bl-search" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${PALE}" stop-opacity=".75"/><stop offset="1" stop-color="${SKY_BLUE}" stop-opacity="0"/></linearGradient>${carpPaint()}`
  );
  // the searchlights
  const long = water * 1.05;
  for (const [i, x] of (wide ? [0.1, 0.3, 0.55, 0.9] : [0.12, 0.5, 0.9]).entries()) {
    const w = M * 0.3;
    sky += sprite(
      'bl-search',
      W * x - w / 2,
      water - long,
      w,
      long,
      '0 0 100 100" preserveAspectRatio="none',
      '<path d="M48 100L0 0H100L52 100Z" style="fill:url(#bl-search)"/>',
      { '--a': deg(i % 2 ? 24 : -24), '--d': `${fx(between(r, 1.7, 2.3))}s` }
    );
  }
  // the windows, from left to right (on a huge screen only some of them, to keep it light)
  const step = Math.ceil(windows.length / 1500);
  const lights = litShapes(
    windows
      .filter((_, i) => i % step === 0)
      .map(([x, y, w, h]) => [
        [
          [x, y],
          [x + w, y],
          [x + w, y + h],
          [x, y + h],
        ],
        x / W,
        r() < 0.6 ? PALE : r() < 0.5 ? SKY_BLUE : TEAL,
      ]),
    { secs: 1.6, o: 1, dur: 2.2 }
  );
  // the carp, and its light in the water
  const w = M * (wide ? 0.62 : 0.86);
  const y = H * (wide ? 0.3 : 0.24);
  const swim = { '--from': `${fx(W + w * 0.55)}px`, '--to': `${fx(-w * 0.6)}px` };
  const carp =
    el('bl-swim', { left: 0, top: `${fx(y)}px`, ...swim }, swimmingCarp(w)) +
    el(
      'bl-swim bl-mirrored',
      { left: 0, top: `${fx(water + (water - y) * 0.55)}px`, ...swim },
      `<svg style="left:${fx(-w / 2)}px;top:${fx(-w * 0.23)}px;width:${fx(w)}px;height:${fx(w * 0.46)}px" viewBox="-125 -59.800 260 119.600"><use href="#bl-carp" transform="scale(1 -1)"/></svg>`
    );
  return [sky, lights, carp];
}

export const NEON_DESIGNS = { neon, 'neon-blue': neonBlue };

export const NEON_WINS = {
  neon: { speed: 6, draw: neonWin, into: ['.bl-heavens', '.bl-onroad'] },
  // the city lights up window by window, searchlights sweep the sky, and a great
  // carp made of light swims over the towers
  'neon-blue': { speed: 5, draw: neonBlueWin, into: ['.bl-oversky', '.bl-oncity', null] },
};

// One fixed seed per theme, so its layout never changes between visits.
export const NEON_SEEDS = {
  neon: 26,
  'neon-blue': 36,
};
