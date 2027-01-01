// Backgrounds and win effects for Fairground, Clockwork and Fireworks. Same
// rules as the other background files (js/backgrounds.js explains them): only
// transform and opacity animate, layouts come from a seeded random generator
// so a theme always looks the same, and a win has few moving pieces (a burst
// of confetti or sparks is one piece: `cluster` in js/bg-kit.js).
// Styles: css/backgrounds-fair.css (classes start with bf-).
//
// Each theme here is a design function (`name(r)`, r: the theme's seeded
// random numbers) returning the background's HTML, and a win effect
// (`nameWin(r, W, H)`: W and H the window in px) returning the extra layer's
// HTML. They're exported at the bottom and joined to the rest in
// js/backgrounds.js.

import {
  fx,
  el,
  between,
  deg,
  pick,
  screen,
  put,
  sprite,
  cluster,
  dot,
  mix,
  view,
  oval,
  lin,
  starDust,
  shuffled,
  strip,
  go,
  land,
  ring,
  rocker,
} from './bg-kit.js';
import { area, line } from './backgrounds-rooms.js';

// Where things the win effects start from were drawn (set by the designs:
// a win only plays over its own theme's background, so the design ran first).
const layout = {};

// ======================================================================
// Fairground
// ======================================================================

// The fair's paint: bright, but a little chalky, so the game's dark text reads over it.
const FAIR = ['#ec6a5e', '#3bb8b6', '#f48aa6', '#f6c955', '#ab93e8'];
const CREAM = '#fff8ec';
const GOLD = '#e2b04a';

/** `n` + 1 points round the front of a ring seen from a little above, from its left side to its right: `rx` across each way, `ry` lower in the middle. */
const frontOf = (n, rx, ry) =>
  Array.from({ length: n + 1 }, (_, i) => [
    -Math.cos((Math.PI * i) / n) * rx,
    Math.sin((Math.PI * i) / n) * ry,
  ]);

/** The colour of something round, t of the way across it (0 to 1): lit from the left, in shade towards its right. */
const rounded = (c, t) => mix(c, '#5b3f63', t < 0.12 ? 0.07 : t < 0.5 ? 0 : (t - 0.5) * 0.42);

/** A round canvas roof: its tip at (0, -h), its eaves w wide along y = 0, n stripes by turns the colour c and cream. */
function canopy(w, h, n, c) {
  const rim = frontOf(n, w / 2, w * 0.045);
  let s = '';
  for (let i = 0; i < n; i++) {
    const [[x0, y0], [x1, y1]] = [rim[i], rim[i + 1]];
    s += `<path d="M0 ${fx(-h)}Q${fx(x0 * 0.4)} ${fx(-h * 0.4)} ${fx(x0)} ${fx(y0)}L${fx(x1)} ${fx(y1)}Q${fx(x1 * 0.4)} ${fx(-h * 0.4)} 0 ${fx(-h)}Z" style="fill:${rounded(i % 2 ? CREAM : c, (i + 0.5) / n)}"/>`;
  }
  return s;
}

/** The scallops hanging from the eaves of a round roof (see canopy), w wide, n of them, `depth` deep, by turns cream and the colour c. */
function scallops(w, n, depth, c) {
  const rim = frontOf(n, w / 2, w * 0.045);
  let s = '';
  for (let i = 0; i < n; i++) {
    const [[x0, y0], [x1, y1]] = [rim[i], rim[i + 1]];
    s += `<path d="M${fx(x0)} ${fx(y0)}L${fx(x1)} ${fx(y1)}V${fx(y1 + depth * 0.45)}Q${fx((x0 + x1) / 2)} ${fx((y0 + y1) / 2 + depth * 1.55)} ${fx(x0)} ${fx(y0 + depth * 0.45)}Z" style="fill:${rounded(i % 2 ? c : CREAM, (i + 0.5) / n)}"/>`;
  }
  return s;
}

/** A round show tent standing on (0, 0), w wide and h high: striped roof and walls, a doorway with its curtains tied back, ropes, a pole for its flag. */
function tent(w, h, c) {
  const eaves = -h * 0.5;
  const n = 14;
  const [top, foot] = [frontOf(n, w * 0.42, w * 0.036), frontOf(n, w * 0.42, w * 0.045)];
  let walls = '';
  for (let i = 0; i < n; i++)
    walls += `<path d="M${fx(top[i][0])} ${fx(eaves + top[i][1])}L${fx(top[i + 1][0] + 0.2)} ${fx(eaves + top[i + 1][1])}L${fx(foot[i + 1][0] + 0.2)} ${fx(foot[i + 1][1])}L${fx(foot[i][0])} ${fx(foot[i][1])}Z" style="fill:${rounded(i % 2 ? mix(c, '#ffffff', 0.18) : CREAM, (i + 0.5) / n)}"/>`;
  const q = w * 0.045; // (how much lower the middle of the front is)
  /** One of the curtains, tied back: side -1 the left, 1 the right. */
  const curtain = (side) =>
    `<path d="M0 ${fx(eaves * 0.86 + q)}C${fx(side * w * 0.03)} ${fx(eaves * 0.6 + q)} ${fx(side * w * 0.075)} ${fx(eaves * 0.45 + q)} ${fx(side * w * 0.09)} ${fx(eaves * 0.36 + q)}L${fx(side * w * 0.12)} ${fx(q)}H${fx(side * w * 0.135)}C${fx(side * w * 0.13)} ${fx(eaves * 0.6 + q)} ${fx(side * w * 0.05)} ${fx(eaves * 0.8 + q)} 0 ${fx(eaves * 0.86 + q)}Z" style="fill:${mix(c, '#ffffff', side < 0 ? 0.35 : 0.2)}"/><path d="${oval(side * w * 0.1, eaves * 0.35 + q, w * 0.014, w * 0.014)}" style="fill:${GOLD}"/>`;
  return (
    `<path d="${oval(w * 0.04, w * 0.02, w * 0.5, w * 0.05)}" style="fill:#6f9a5e;fill-opacity:.35"/>` +
    `<path d="M${fx(-w * 0.49)} ${fx(eaves)}L${fx(-w * 0.58)} ${fx(w * 0.01)}M${fx(w * 0.49)} ${fx(eaves)}L${fx(w * 0.58)} ${fx(w * 0.01)}" style="stroke:#c9b79f;stroke-width:${fx(Math.max(0.7, w * 0.006))}"/>` +
    walls +
    `<path d="M${fx(-w * 0.42)} ${fx(eaves)}Q0 ${fx(eaves + w * 0.13)} ${fx(w * 0.42)} ${fx(eaves)}V${fx(eaves + h * 0.05)}Q0 ${fx(eaves + w * 0.13 + h * 0.05)} ${fx(-w * 0.42)} ${fx(eaves + h * 0.05)}Z" style="fill:#5b3f63;fill-opacity:.14"/>` +
    `<path d="M${fx(-w * 0.125)} ${fx(q)}C${fx(-w * 0.115)} ${fx(eaves * 0.6 + q)} ${fx(-w * 0.03)} ${fx(eaves * 0.8 + q)} 0 ${fx(eaves * 0.86 + q)}C${fx(w * 0.03)} ${fx(eaves * 0.8 + q)} ${fx(w * 0.115)} ${fx(eaves * 0.6 + q)} ${fx(w * 0.125)} ${fx(q)}Z" style="fill:${mix(c, '#4a2f4a', 0.62)}"/>${curtain(-1)}${curtain(1)}` +
    `<g transform="translate(0 ${fx(eaves)})">${canopy(w, h * 0.44, 12, c)}${scallops(w, 12, h * 0.055, c)}</g>` +
    `<path d="M0 ${fx(eaves - h * 0.42)}v${fx(-h * 0.1)}" style="stroke:#b08a5a;stroke-width:${fx(Math.max(1, w * 0.012))};stroke-linecap:round"/><path d="${oval(0, eaves - h * 0.44, w * 0.016, w * 0.016)}" style="fill:${GOLD}"/>`
  );
}

// ---------- who's at the fair ----------
// Animals, all of them. Each is drawn from the front as a head about 8 units across (its ears
// stick out from that), with its chin at about (0, 0).
const DARK = '#3a2430'; // the colour of their eyes and most of their noses
/** Half of something, and its mirror image: an ear, a cheek or a paw on each side. */
export const both = (half) => `${half}<g transform="scale(-1 1)">${half}</g>`;
/** Two eyes with a glint in each, at the height `y` and `x` out from the middle. q: how big. */
const eyes = (x, y, q = 0.62) =>
  area(oval(-x, y, q, q * 1.15) + oval(x, y, q, q * 1.15), DARK) +
  area([-x, x].map((at) => oval(at - q * 0.25, y - q * 0.4, q * 0.32, q * 0.32)).join(''), '#fff');
/** A nose at the height `y`, `w` from its middle to its side, with a smile under it. */
const nose = (y, w, colour = DARK) =>
  line(
    `M0 ${fx(y)}V${fx(y + 1)}M-1.2 ${fx(y + 0.9)}Q-.6 ${fx(y + 1.6)} 0 ${fx(y + 1)}Q.6 ${fx(y + 1.6)} 1.2 ${fx(y + 0.9)}`,
    DARK,
    0.36
  ) + area(oval(0, y, w, w * 0.72), colour);
/** Whiskers on both sides of a nose at the height `y`. */
const whiskers = (y, colour) =>
  both(line(`M-2 ${fx(y + 0.2)}L-5 ${fx(y - 0.4)}M-2 ${fx(y + 0.7)}L-4.900 ${fx(y + 1)}`, colour, 0.26));
/** Eyes with some white round them, for a face so dark that eyes alone wouldn't show. */
const brightEyes = (x, y) =>
  area(oval(-x, y, 0.62, 0.7) + oval(x, y, 0.62, 0.7), '#fff') +
  area(oval(0.1 - x, y, 0.36, 0.44) + oval(x - 0.1, y, 0.36, 0.44), DARK);

// a lion's mane: a ring of tufts
const MANE = Array.from({ length: 11 }, (_, i) => {
  // (a tuft)
  const a = (i / 11) * Math.PI * 2;
  return oval(Math.sin(a) * 3.9, -3.7 - Math.cos(a) * 3.8, 1.9, 1.9);
}).join('');
// a sheep's wool: a heap of puffs, as candy floss is
const WOOL = [
  [-3.6, -5.6],
  [-1.9, -7.3],
  [0.3, -7.9],
  [2.4, -7],
  [3.8, -5.2],
  [4.3, -3],
  [-4.2, -3.3],
  [-3.5, -1.2],
  [3.5, -1],
]
  .map(([x, y]) => oval(x, y, 1.9, 1.8))
  .join('');

export const HEADS = {
  lion:
    area(MANE + oval(0, -3.7, 4.4, 4.3), '#b9662c') +
    both(area(oval(-2.9, -6.6, 1.15, 1.1), '#f3bd5f')) +
    area(oval(0, -3.4, 3.7, 3.5), '#f8cb74') +
    area(oval(-0.95, -1.8, 1.15, 1) + oval(0.95, -1.8, 1.15, 1), '#fff1d2') +
    eyes(1.6, -4) +
    nose(-2.6, 0.85, '#8a4030'),
  cat:
    both(area('M-4.1-4.4L-4-9.8L-.6-7Z', '#f0a04d') + area('M-3.5-5.9L-3.5-8.4L-1.6-6.9Z', '#f8b9b0')) +
    area(oval(0, -3.4, 4.2, 3.6), '#f0a04d') +
    line('M0-6.8V-5.5M-1.4-6.6L-1.1-5.5M1.4-6.6L1.1-5.5M-4-3.7L-3-3.5M4-3.7L3-3.5', '#c86d2a', 0.55) +
    area(oval(-0.9, -1.7, 1.2, 1) + oval(0.9, -1.7, 1.2, 1), '#fff6e8') +
    whiskers(-1.9, '#9a5a2c') +
    eyes(1.8, -3.9, 0.66) +
    nose(-2.3, 0.55, '#e0697a'),
  mouse:
    both(area(oval(-3.6, -6.7, 2.7, 2.7), '#a3a8bb') + area(oval(-3.6, -6.6, 1.8, 1.8), '#f6b6c0')) +
    area('M-3.7-3.6C-3.7-6-2-6.9 0-6.9S3.7-6 3.7-3.6C3.7-1.4 1.5 .3 0 .3S-3.7-1.4-3.7-3.6Z', '#b9bdcd') +
    whiskers(-1.6, '#7d8398') +
    eyes(1.45, -3.7, 0.6) +
    nose(-1.5, 0.65, '#ea7f93'),
  panda:
    both(area(oval(-3.2, -6.6, 1.6, 1.6), '#43394a')) +
    area(oval(0, -3.5, 4.2, 3.7), '#fffaf2') +
    area(oval(-1.8, -3.7, 1.15, 1.45, 24) + oval(1.8, -3.7, 1.15, 1.45, -24), '#43394a') +
    area(oval(-1.65, -3.8, 0.5, 0.55) + oval(1.65, -3.8, 0.5, 0.55), '#fff') +
    nose(-2, 0.75),
  koala:
    both(area(oval(-4.3, -5.6, 2.5, 2.3), '#94a1b6') + area(oval(-4.2, -5.4, 1.5, 1.35), '#f1e4ea')) +
    area(oval(0, -3.4, 3.9, 3.7), '#a9b5c8') +
    eyes(1.95, -3.9, 0.55) +
    line('M-1-.6Q0 0 1-.6', DARK, 0.36) +
    area(oval(0, -2.7, 0.95, 1.5), '#4a3f50'),
  bear:
    both(area(oval(-3.1, -6.7, 1.7, 1.7), '#9a6540') + area(oval(-3.1, -6.6, 0.95, 0.95), '#d9a27a')) +
    area(oval(0, -3.5, 4.2, 3.8), '#a8714a') +
    area(oval(0, -1.8, 2.15, 1.55), '#efcfa6') +
    eyes(1.8, -4.1) +
    nose(-2.5, 0.9),
  fox:
    both(
      area('M-4.4-4.2L-4.7-10L-.7-7Z', '#e06a38') +
        area('M-4.6-8.2L-4.7-10L-3.3-9Z', '#4a3038') +
        area('M-3.9-5.7L-4.1-8L-1.8-6.6Z', '#ffd9c2')
    ) +
    area(
      'M-4.5-4.5C-4.5-6.9-2.3-7.5 0-7.5S4.5-6.9 4.5-4.5C4.5-2.4 1.6 .4 0 .4S-4.5-2.4-4.5-4.5Z',
      '#e9753f'
    ) +
    area(
      'M-4.4-3.9C-2.7-4.3-.9-3.3 0-1.7C.9-3.3 2.7-4.3 4.4-3.9C3.8-1.8 1.4 .4 0 .4S-3.8-1.8-4.4-3.9Z',
      '#fff6ea'
    ) +
    eyes(1.85, -4.1) +
    area(oval(0, -0.9, 0.85, 0.65), DARK),
  // (one ear up, and one folded over)
  rabbit:
    area('M-2.9-5.8C-4.3-8.2-3.8-11.8-2.4-11.8S-.4-8.4-.9-6Z', '#c39a7a') +
    area('M-2.5-6.6C-3.3-8.4-3-10.7-2.3-10.7S-1.2-8.4-1.5-6.6Z', '#f7c3c4') +
    area(
      'M.9-6C.7-8 1.5-10 3-10.3C4.7-10.5 6.4-8.7 6.7-6.7C5.3-7 4.3-7.6 3.5-7.5C3-6.9 2.9-6.2 2.7-5.7Z',
      '#c39a7a'
    ) +
    area('M3.5-7.5C3.9-8.6 5.6-8.1 6.7-6.7C5.3-7 4.3-7.6 3.5-7.5Z', '#9f785a') +
    area(oval(0, -3.2, 3.9, 3.6), '#d2ab8b') +
    area(oval(-0.95, -1.6, 1.25, 1.05) + oval(0.95, -1.6, 1.25, 1.05), '#fff4e6') +
    line('M0-1.1V-.2M-.7-.9V0Q0 .3 .7 0V-.9', '#fff', 0.5) +
    eyes(1.65, -3.7) +
    nose(-2.1, 0.55, '#e97f8f'),
  pig:
    both(area('M-4-4.9C-4.9-6.9-4.6-8.5-4.3-9.2C-2.7-8.9-1.4-8-.9-6.8Z', '#f08ba2')) +
    area(oval(0, -3.4, 4.2, 3.7), '#fbb8c5') +
    line('M-1.3-.7Q0 .2 1.3-.7', '#a34a60', 0.4) +
    area(oval(-3, -2, 0.8, 0.55) + oval(3, -2, 0.8, 0.55), '#f59bb0') +
    area(oval(0, -2.3, 1.75, 1.25), '#ef8ba3') +
    area(oval(-0.65, -2.3, 0.35, 0.5) + oval(0.65, -2.3, 0.35, 0.5), '#a34a60') +
    eyes(1.95, -4.4, 0.58),
  frog:
    area(oval(-2.5, -6.3, 1.9, 1.8) + oval(2.5, -6.3, 1.9, 1.8), '#6db552') +
    area('M-4.8-2.7C-4.8-5.5-2.6-6.6 0-6.6S4.8-5.5 4.8-2.7C4.8-.6 2.7 .4 0 .4S-4.8-.6-4.8-2.7Z', '#7fc65f') +
    area(oval(0, -0.6, 3, 0.95), '#c9e8a0') +
    area(oval(-2.5, -6.4, 1.3, 1.3) + oval(2.5, -6.4, 1.3, 1.3), '#fff') +
    area(oval(-2.3, -6.3, 0.65, 0.75) + oval(2.3, -6.3, 0.65, 0.75), DARK) +
    line('M-3.3-2.8Q0-.1 3.3-2.8', '#3f7a35', 0.5) +
    area(oval(-3.7, -2.9, 0.65, 0.45) + oval(3.7, -2.9, 0.65, 0.45), '#f6a08c'),
  dog:
    area(oval(0, -3.5, 4, 3.7), '#f5e0c0') +
    area('M.5-7.1C2.8-7.1 4-5.5 4-3.7C4-2.6 2.9-2.3 2-2.6C.8-3 .3-4.5 .5-7.1Z', '#b5743f') +
    both(area('M-3-6.6C-5-7-5.9-4.8-5.6-2.4C-5.4-.9-4.2-.6-3.7-1.7C-3.2-3-3.3-5-3-6.6Z', '#93582f')) +
    area(oval(0, -1.7, 1.9, 1.3), '#fff8ec') +
    area('M-.75-.9H.75V.2A.75 .75 0 0 1 -.75 .2Z', '#ee7a8c') +
    eyes(1.65, -4) +
    nose(-2.4, 0.95),
  raccoon:
    both(
      area('M-4.3-4.6C-4.7-7.2-4-9-3.3-9S-1.2-7.9-.7-6.7Z', '#8f8a99') +
        area('M-3.7-5.6C-3.9-7.2-3.6-8-3.2-8S-2-7.3-1.7-6.5Z', '#e9e4ea')
    ) +
    area('M-4.5-3.9C-4.5-6.5-2.4-7.2 0-7.2S4.5-6.5 4.5-3.9C4.5-2 1.8 .3 0 .3S-4.5-2-4.5-3.9Z', '#a39eac') +
    area(
      'M-4.5-4.2C-3-5.7-1.1-5.3 0-4C1.1-5.3 3-5.7 4.5-4.2C4.5-2.4 3.1-1.5 1.9-1.9C1-2.2 .5-2.7 0-3.2C-.5-2.7-1-2.2-1.9-1.9C-3.1-1.5-4.5-2.4-4.5-4.2Z',
      '#4c4353'
    ) +
    both(line('M-4-5C-2.9-6.1-1.5-5.9-.6-5', '#f7f2ee', 0.7)) +
    area(oval(0, -1.2, 1.7, 1.25), '#f7f2ee') +
    brightEyes(1.9, -3.5) +
    nose(-1.9, 0.75),
  wolf:
    both(area('M-4.2-4.4L-4.3-10L-.8-7Z', '#6b7690') + area('M-3.6-6L-3.7-8.3L-1.8-6.8Z', '#c9cfdd')) +
    area('M-4.5-4.2C-4.5-6.7-2.3-7.4 0-7.4S4.5-6.7 4.5-4.2C4.5-2 1.6 .4 0 .4S-4.5-2-4.5-4.2Z', '#7f8aa6') +
    area(
      'M-4.3-3.2C-2.9-3.5-1.5-3.5-.7-5.2H.7C1.5-3.5 2.9-3.5 4.3-3.2C3.6-1.3 1.3 .4 0 .4S-3.6-1.3-4.3-3.2Z',
      '#e6e9f1'
    ) +
    eyes(1.8, -4.1) +
    nose(-1.9, 0.9),
  sheep:
    area(WOOL + oval(0, -4, 4, 3.8), '#f3dfc0') +
    both(area('M-2.7-3.9C-4.2-4.9-5.9-4.4-6.2-3.4C-5.3-2.3-3.7-2.3-2.6-2.9Z', '#7d6273')) +
    area(
      'M-2.9-3.7C-2.9-5.2-1.6-5.6 0-5.6S2.9-5.2 2.9-3.7C2.9-1.3 1.5 .5 0 .5S-2.9-1.3-2.9-3.7Z',
      '#8d7182'
    ) +
    area(oval(-1.3, -6, 1.3, 1.1) + oval(0.6, -6.3, 1.5, 1.2) + oval(1.9, -5.6, 1, 0.9), '#fbf0dc') +
    brightEyes(1.25, -3.4) +
    nose(-1.5, 0.6, '#4a3444'),
  cow:
    both(
      area('M-2.3-6.6C-3-7.7-3-8.9-2.7-9.7C-1.9-9.3-1.3-8.2-1.3-7Z', '#e8d3a8') +
        area('M-3.4-5.2C-5.2-6.4-6.7-5.9-7-4.9C-6-3.6-4.3-3.7-3.3-4.2Z', '#8a5a44')
    ) +
    area(
      'M-3.9-4.2C-3.9-6.6-2.2-7.4 0-7.4S3.9-6.6 3.9-4.2C3.9-1.6 2.6 .3 0 .3S-3.9-1.6-3.9-4.2Z',
      '#fff8ee'
    ) +
    area('M.8-7.3C2.8-7 3.9-6 3.9-4.2C3.9-3.3 3.7-2.7 2.9-2.7C1.3-2.7 .2-4.6 .8-7.3Z', '#8a5a44') +
    area(oval(0, -1.2, 2.7, 1.6), '#f7b3ba') +
    area(oval(-1, -1.5, 0.4, 0.5) + oval(1, -1.5, 0.4, 0.5), '#a3525e') +
    line('M-1.1-.4Q0 .2 1.1-.4', '#a3525e', 0.36) +
    eyes(1.7, -4.3, 0.6),
  // (in the paper cap of someone who sells popcorn)
  elephant:
    both(
      area('M-3-6.7C-5.2-9-9-7.9-9.1-4.3C-9.2-1.3-7 .6-5.2-.3C-4.2-.8-3.6-1.7-3-2.5Z', '#8e9db6') +
        area('M-3.4-5.7C-5-7.3-7.9-6.6-8-4.1C-8.1-1.9-6.5-.6-5.3-1.2C-4.4-1.7-3.9-2.4-3.4-3.1Z', '#e6b7c2')
    ) +
    area(oval(0, -4.3, 4, 3.9), '#a6b4cb') +
    area('M-2.900-7.300L-2.500-9.800Q0-10.900 2.500-9.800L2.900-7.300Q0-8.400-2.900-7.300Z', CREAM) +
    line('M-2.800-7.700Q0-8.800 2.800-7.700', FAIR[0], 0.8) +
    eyes(1.9, -4.6, 0.6) +
    both(area('M-1.5-1.7C-2.2-.9-2.4 .3-2.3 1.1C-1.5 .8-.9-.2-.8-1.3Z', '#fff6e6')) +
    line('M0-3.3C-.1-.8-.6 1.6 1 2.6C2.3 3.4 3.9 2.6 3.7 1', '#a6b4cb', 2.3) +
    line('M-.9-2H.9M-1-.6H.8M-.9 .9H.7M.3 2.3L1.6 1.5', '#8595b0', 0.3),
  giraffe: '', // (its head isn't in the car: see TALL)
};
// What each of them wears, and the colour of their paws.
export const CLOTHES = {
  lion: ['#5aa9d6', '#f3bd5f'],
  cat: ['#ab93e8', '#f0a04d'],
  mouse: ['#ec6a5e', '#b9bdcd'],
  panda: ['#7cc47f', '#43394a'],
  koala: ['#f6c955', '#94a1b6'],
  bear: ['#8fd0ea', '#9a6540'],
  fox: ['#5aa9d6', '#4a3038'],
  rabbit: ['#f48aa6', '#d2ab8b'],
  pig: ['#8fd0ea', '#f08ba2'],
  frog: ['#f6c955', '#7fc65f'],
  dog: ['#7cc47f', '#f5e0c0'],
  raccoon: ['#ec6a5e', '#4c4353'],
  wolf: ['#f6c955', '#7f8aa6'],
  sheep: ['#ab93e8', '#7d6273'],
  cow: ['#7cc47f', '#fff8ee'],
  elephant: ['#5aa9d6', '#a6b4cb'],
  giraffe: ['#ab93e8', '#f6cb63'],
};
/** One of the animals at the fair (a name in HEADS), head and shoulders, its neck at (0, 0). */
export const guest = (who) => area('M-5.5 6Q-5.5 0 0 0Q5.5 0 5.5 6Z', CLOTHES[who][0]) + HEADS[who];

// Who's in each of the big wheel's cars, one or two together. Some of them don't get on as well
// anywhere else.
const RIDERS = [
  ['panda', 'koala'],
  ['frog', 'pig'],
  ['bear'],
  ['raccoon', 'dog'],
  ['wolf', 'sheep'],
  ['cow'],
  ['fox', 'rabbit'],
  ['giraffe'],
  ['cat', 'mouse'],
  ['lion'],
];
// The giraffe's neck, which goes out of its car and up past the roof (see wheelCar for the units),
// and its head up there.
const TALL =
  line('M13.4 21.6C15 16.6 22.4 19 24.8 14.6C26.8 11 26.2 7.600 26.8 3.400', '#e0aa45', 4.4) +
  line('M13.4 21.6C15 16.6 22.4 19 24.8 14.6C26.8 11 26.2 7.600 26.8 3.400', '#f6cb63', 3.7) +
  area(
    oval(15.6, 18.6, 1, 0.8) +
      oval(18.8, 17.5, 1.1, 0.9) +
      oval(22, 16.7, 1, 1.1, 30) +
      oval(25.3, 14.3, 0.9, 1.1, -20) +
      oval(25.6, 11, 0.8, 1.1) +
      oval(27, 8.8, 0.7, 0.9) +
      oval(26, 6.3, 0.7, 0.9),
    '#b9732f'
  ) +
  put(
    line('M-1-1.6L-1.5-4M.5-1.8L.5-4.1', '#e0aa45', 0.8) +
      area(oval(-1.5, -4.2, 0.75, 0.65) + oval(0.5, -4.3, 0.75, 0.65), '#8a4f28') +
      area('M-2-.9C-3.4-2.3-5.2-2.3-5.8-1.5C-4.8 0-3.2 .6-1.8 .2Z', '#e0aa45') +
      area(
        'M-2.6 .4C-2.7-1.6-1.2-2.3 .4-2.1C2.4-1.9 4-.6 5.6 .2C7 .9 6.9 2.9 5.4 3C3 3.2 .8 3-.6 2.4C-1.8 1.9-2.5 1.4-2.6 .4Z',
        '#f6cb63'
      ) +
      area(oval(5, 1.6, 1.8, 1.45, 14), '#fff0cf') +
      line('M6.4 2.2Q5.2 2.9 3.8 2.2', '#9a6238', 0.36) +
      area(oval(5.7, 0.9, 0.28, 0.28), '#9a6238') +
      area(oval(1.2, -0.4, 0.62, 0.72), DARK) +
      area(oval(1.05, -0.7, 0.2, 0.2), '#fff'),
    27.2,
    1.6,
    1
  );

// The penguin that never gets tired of the slide tower: sitting on its mat with its feet and its
// flippers in the air, about (0, 0), where the slide is.
const PENGUIN =
  area('M-8 2.5Q0 5.5 8 1.5L7 .2Q0 3-7 1.2Z', FAIR[1]) +
  area(
    'M-4.2-3.7C-6.4-5-8-7.2-8.3-9.6C-6.4-9.3-3.9-7.2-2.8-4.9ZM1.8-3.7C4-5 5.6-7.2 5.9-9.6C4-9.3 1.5-7.2 .4-4.9Z',
    '#34435f'
  ) +
  area('M-5.2 1.4C-5.8-2.8-4.1-5.8-1.2-5.8S3.4-2.8 2.8 1.4C2.6 3.4-5 3.4-5.2 1.4Z', '#3f4f6e') +
  area('M-3.700 1.5C-4.1-2-2.9-4.4-1.2-4.4S1.700-2 1.300 1.5C1.1 2.900-3.5 2.900-3.700 1.5Z', '#fffaf0') +
  area(oval(-1.2, -7.6, 3.6, 3.3), '#3f4f6e') +
  area(oval(-2.5, -7.2, 1.55, 1.75) + oval(0.1, -7.2, 1.55, 1.75) + oval(-1.2, -6, 2.1, 1.3), '#fffaf0') +
  area(oval(-2.4, -7.6, 0.55, 0.65) + oval(0, -7.6, 0.55, 0.65), DARK) +
  area('M-2.300-6.700Q-1.2-7.300-.1-6.700L-1.2-4.600Z', '#f2963a') +
  area('M-1.700-6.100Q-1.2-6.300-.7-6.100L-1.2-5.100Z', '#a3414a') +
  area(oval(3.4, 0.9, 1.15, 1.55, 24) + oval(5.7, 0.2, 1.15, 1.55, 24), '#f2963a');

/** A roundabout horse in a 40 x 30 box, leaping to the right: cream, with a tan mane and tail, gold hooves, and a saddle on a cloth. */
const horse = (cloth) => {
  const hair = '#d39a63';
  return (
    `<path d="M10 12.2C7.4 10.4 4.4 11.2 3.1 13.8 2.2 15.8 2.8 18 4.4 19.2 4.4 16.8 6 15.6 7.6 15.4 8.7 15.3 9.5 14.8 10 14.2Z" style="fill:${hair}"/>` +
    '<g style="fill:#fff6e6;stroke:#d8a878;stroke-width:.7;stroke-linejoin:round">' +
    // the legs, then the body, neck and head
    '<path d="M23 17.4 24.8 21.6 22.2 24.8 24 26 27.2 22 26.8 17ZM14 18 12.8 22 10 25.4 11.7 26.9 15 23.2 17.6 18.4ZM11.4 16.6C9.6 18.2 7.6 19.6 6.2 21.8L3.2 23.2 4 25.2 7.6 24.1C9.4 22.3 12.2 21 14.4 18.6ZM25.2 16.2C27.4 16.8 29.6 17.4 31.6 17L34.6 18.5 33.6 20.5 30.8 19.7C28.4 20.2 25.6 19.8 23.6 18.4Z"/>' +
    '<path d="M9.5 14.5C9.5 11.2 12.5 10 16 10.4 19 10.7 21.5 10.8 23.6 9.6 25.6 8.4 26.6 5.6 28.6 3.9 29.6 3.1 30.6 2.8 31.2 2.9L31.8 1 33 3.5C34.6 4.2 36.3 6 37.3 7.8 37.8 8.9 37.2 9.9 36.2 10 35.2 10.2 34.4 9.8 33.6 9.3 32.6 9 31.6 9.2 31 10.2 30.2 11.8 29.6 14 28 16.2 26.4 18.2 23.4 18.9 20 18.8 16.4 18.8 13.4 19.4 11.4 18.4 10 17.6 9.5 16.2 9.5 14.5Z"/></g>' +
    '<path d="M22.2 24.8 24 26 24.9 24.9 23 23.7ZM10 25.4 11.7 26.9 12.7 25.8 10.9 24.3ZM3.2 23.2 4 25.2 5.4 24.8 4.6 22.5ZM34.6 18.5 33.6 20.5 32.2 20.1 33.1 17.8Z" style="fill:#d9a53a"/>' +
    `<path d="M31 2.8C27.6 3.3 25.6 6.3 24.4 8.4 23.8 9.4 22.6 10.1 21.4 10.4 22.4 11.5 24 11.7 25 11 24.9 12.1 25.2 12.7 26.1 13.1 26 11.5 26.6 10.6 27.5 10 27.4 8.8 27.9 7.8 28.9 7.2 29 6 29.7 5 31 4.5Z" style="fill:${hair}"/>` +
    `<path d="M14.4 10.3C16.8 10.8 19.4 10.9 21.6 10.5L22.3 16.2C19.6 16.9 16.6 16.9 13.8 16.4Z" style="fill:${cloth}"/><path d="M13.9 15.5C16.6 16 19.6 16 22.2 15.3" style="fill:none;stroke:#fff3dc;stroke-width:.6"/>` +
    '<path d="M14.9 10.4C15.2 8.7 16.6 8.6 17.3 9.4 18.4 9.8 19.6 9.4 20.3 8.4 21.6 8.5 21.7 9.8 21.3 10.9 19.2 11.5 16.8 11.4 14.9 10.4Z" style="fill:#9a5b3c"/>' +
    `<path d="M22 13.2C24.6 13 27.2 14 28.6 15.2M32.2 9.1 33.1 3.9M34.8 9.8 35.7 5.9M32.7 6.7 35.4 7.1" style="fill:none;stroke:${cloth};stroke-width:.65;stroke-linecap:round"/>` +
    '<circle cx="33.9" cy="5.6" r=".62" style="fill:#5a4030"/>'
  );
};

// The slide tower's own measures, in parts of its height: half its width at the
// foot, how much narrower it is at the top, how far out its slide goes round
// it, how far down each side of a turn is from the other, and where the slide
// starts and ends (up the tower).
const TOWER = { half: 0.128, taper: 0.42, out: 1.34, tilt: 0.3, from: 0.86, to: 0.075, turns: 3.31 };
/** Half the tower's width, `k` of the way up it. */
const towerHalf = (k) => TOWER.half * (1 - k * TOWER.taper);
/** Where the slide is, u of the way down it (0 to 1), in parts of the tower's height from the middle of its foot; and whether that's in front of the tower. */
function onSlide(u) {
  const k = TOWER.from + (TOWER.to - TOWER.from) * u;
  const a = Math.PI * 2 * TOWER.turns * u;
  const q = towerHalf(k) * TOWER.out;
  return [Math.cos(a) * q, -k + Math.sin(a) * q * TOWER.tilt, Math.sin(a) >= 0];
}

/** The slide tower (a helter-skelter), standing on (0, 0) and th high to its eaves: a striped tower with a slide winding round it down to a mat, and a pointed roof. */
function helterSkelter(th) {
  /** So much of its height, in px. */
  const px = (v) => fx(v * th);
  /** A line across the tower's front, k of the way up, drawn on from its left side (or back from its right). */
  const across = (k, back = false) => {
    const q = towerHalf(k);
    const [x, y] = [q * (back ? -1 : 1), -k];
    return `Q0 ${px(y + q * TOWER.tilt * 2)} ${px(x)} ${px(y)}`;
  };
  let bands = '';
  for (let i = 0; i < 7; i++) {
    const [a, b] = [i / 7, (i + 1) / 7];
    bands += `<path d="M${px(-towerHalf(a))} ${px(-a)}${across(a)}L${px(towerHalf(b))} ${px(-b)}${across(b, true)}Z" style="fill:${i % 2 ? CREAM : FAIR[3]}"/>`;
  }
  // the slide, in pieces: those that go behind the tower, and those in front
  const parts = { true: '', false: '' };
  let last = null;
  const steps = 90;
  for (let i = 0; i <= steps; i++) {
    const [x, y, front] = onSlide(i / steps);
    if (last !== null && last !== front) parts[last] += `L${px(x)} ${px(y)}`;
    parts[front] += `${last === front ? 'L' : 'M'}${px(x)} ${px(y)}`;
    last = front;
  }
  const [ex, ey] = onSlide(1);
  parts.true += `Q${px(ex - 0.05)} ${px(ey + 0.045)} ${px(-0.25)} ${px(-0.018)}`;
  /** The slide as strokes: its outer wall, the bed inside it, and light on its edge. */
  const chute = (d, wall, bed) =>
    `<path d="${d}" style="fill:none;stroke:${wall};stroke-width:${px(0.05)};stroke-linejoin:round;stroke-linecap:round"/><path d="${d}" transform="translate(0 ${px(-0.006)})" style="fill:none;stroke:${bed};stroke-width:${px(0.03)};stroke-linejoin:round;stroke-linecap:round"/>`;
  const roof = towerHalf(1) * 2.7;
  return (
    `<path d="${oval(th * 0.03, th * 0.005, th * 0.24, th * 0.026)}" style="fill:#6f9a5e;fill-opacity:.35"/>` +
    chute(parts.false, '#b8483f', '#d97a6c') +
    `<defs>${lin(
      'bf-tower',
      [
        [0, '#ffffff', 0.25],
        [0.35, '#ffffff', 0],
        [0.55, '#5b3f63', 0],
        [1, '#5b3f63', 0.3],
      ],
      [0, 0, 1, 0]
    )}</defs>` +
    bands +
    `<path d="M${px(-towerHalf(0))} 0${across(0)}L${px(towerHalf(1))} ${px(-1)}H${px(-towerHalf(1))}Z" style="fill:url(#bf-tower)"/>` +
    // its door and windows
    `<path d="M${px(0.03)} ${px(0.03)}V${px(-0.05)}A${px(0.026)} ${px(0.026)} 0 0 1 ${px(0.082)} ${px(-0.05)}V${px(0.02)}Z" style="fill:#7a4a52"/><path d="M${px(-0.02)} ${px(-0.9)}V${px(-0.95)}A${px(0.02)} ${px(0.02)} 0 0 1 ${px(0.02)} ${px(-0.95)}V${px(-0.9)}Z" style="fill:#7a4a52"/>` +
    chute(parts.true, '#d9534a', '#ff9c8c') +
    // the mat it ends on
    `<path d="M${px(-0.37)} ${px(0)}L${px(-0.34)} ${px(-0.022)}H${px(-0.225)}L${px(-0.24)} ${px(0)}Z" style="fill:${FAIR[1]}"/>` +
    `<g transform="translate(0 ${px(-0.99)})">${canopy(roof * th, th * 0.2, 10, FAIR[0])}${scallops(roof * th, 10, th * 0.022, FAIR[0])}</g>` +
    `<path d="M0 ${px(-1.17)}V${px(-1.235)}" style="stroke:#b08a5a;stroke-width:${px(0.008)};stroke-linecap:round"/><path d="${oval(0, -th * 1.19, th * 0.011, th * 0.011)}" style="fill:${GOLD}"/>`
  );
}
/**
 * A penguin going down that slide on a mat, over and over, once every `secs` seconds and already
 * `delay` seconds into it, the tower standing on (x, y), `th` px high.
 */
const slider = (x, y, th, secs, delay = 0) =>
  el(
    'bf-slider',
    {
      left: `${fx(x)}px`,
      top: `${fx(y - th)}px`,
      width: `${fx(th)}px`,
      height: `${fx(th)}px`,
      '--d': `${secs}s`,
      '--delay': `${-delay}s`,
    },
    `<svg viewBox="-9 -13 18 18" style="position:absolute;left:-5.500%;top:-8.400%;width:11%;height:11%">${PENGUIN}</svg>`
  );

/** One of the big wheel's cars, in the colour c, in a 28 x 34 box, hanging from the middle of its top, with the animals in it that hold on to its edge. (which: a whole number; they're in RIDERS) */
function wheelCar(c, which = 0) {
  const [dark, light] = [mix(c, '#4a2f4a', 0.3), mix(c, '#ffffff', 0.35)];
  let hem = '';
  for (let i = 0; i < 6; i++)
    hem += `<path d="M${fx(2.4 + i * 3.87)} 9.800h3.870v1Q${fx(4.33 + i * 3.87)} 13.600 ${fx(2.4 + i * 3.87)} 10.800Z" style="fill:${i % 2 ? c : CREAM}"/>`;
  let [riders, paws] = ['', ''];
  RIDERS[which % RIDERS.length].forEach((who, i, all) => {
    // (alone in the middle, or side by side and a little smaller)
    const [x, k] = all.length < 2 ? [14, 1.05] : [i ? 18.9 : 9.1, 0.9];
    riders += put(guest(who), x, 22.6, k);
    paws += area(oval(x - 2.8 * k, 22.8, 1.05, 0.9) + oval(x + 2.8 * k, 22.8, 1.05, 0.9), CLOTHES[who][1]);
  });
  const tall = RIDERS[which % RIDERS.length].includes('giraffe') ? TALL : '';
  return (
    // (only the giraffe's car has something that sticks out of its box)
    `<svg viewBox="0 0 28 34" style="width:100%;height:100%${tall && ';overflow:visible'}"><path d="M14 0V4" style="stroke:#a88a96;stroke-width:1.800"/>` +
    `<path d="M4.500 12V24M23.500 12V24" style="stroke:#d9b8c0;stroke-width:1.400"/><path d="M4.500 19.500H23.500V25H4.500Z" style="fill:${dark}"/>` +
    riders +
    `<path d="M2.800 23H25.200C25.200 29.800 21.500 33.400 17 33.400H11C6.500 33.400 2.800 29.800 2.800 23Z" style="fill:${c}"/><path d="M16 33.400H17C21.500 33.400 25.200 29.800 25.200 23H20.800C20.800 28.800 19 32 16 33.400Z" style="fill:${dark};fill-opacity:.5"/><path d="M2.300 22.300H25.700V24.700H2.300Z" style="fill:${CREAM}"/>` +
    '<path d="M14 25.900L14.900 28.100L17.200 28.200L15.400 29.700L16 31.900L14 30.700L12 31.900L12.600 29.700L10.800 28.200L13.100 28.100Z" style="fill:#ffe08a"/>' +
    `<path d="M2.400 10.200C3 5.400 8 3 14 3C20 3 25 5.400 25.600 10.200Z" style="fill:${c}"/><path d="M10 10.200C10.200 6.600 11.800 3.900 14 3C16.200 3.900 17.800 6.600 18 10.200Z" style="fill:${light}"/>${hem}${paws}${tall}</svg>`
  );
}

/**
 * The big wheel, R from its hub at (x, y) to its rim, going round in `secs`
 * seconds: rim, spokes and bracing turn as one piece; each car hangs from the
 * rim and turns the other way at the same rate, so it stays upright.
 */
function bigWheel(x, y, R, secs) {
  const cars = 10;
  /** The point `turn` turns round it, `q` of the way out to its rim. */
  const at = (turn, q) =>
    `${fx(Math.cos(turn * Math.PI * 2) * R * q)} ${fx(Math.sin(turn * Math.PI * 2) * R * q)}`;
  let [spokes, lattice, petals, lamps] = ['', '', ['', ''], ''];
  for (let i = 0; i < cars * 2; i++) {
    const a = i / (cars * 2);
    const next = (i + 1) / (cars * 2);
    // (spokes in pairs that cross, as on a bicycle)
    spokes += `M${at(a + 0.012, 0.1)}L${at(a - 0.006, 0.85)}M${at(a - 0.012, 0.1)}L${at(a + 0.006, 0.85)}`;
    lattice += `M${at(a, 0.96)}L${at((a + next) / 2, 0.85)}L${at(next, 0.96)}`;
    petals[i % 2] +=
      `M${at(a - 0.025, 0.12)}Q${at(a - 0.034, 0.27)} ${at(a, 0.37)}Q${at(a + 0.034, 0.27)} ${at(a + 0.025, 0.12)}Z`;
  }
  for (let i = 0; i < cars * 5; i++)
    if (i % 5)
      lamps += ring(
        ...at(i / (cars * 5), 0.985)
          .split(' ')
          .map(Number),
        R * 0.011
      );
  /** A line's width: so much of the wheel's size, and no thinner than `least`. */
  const w = (k, least = 1) => fx(Math.max(least, R * k));
  let inner =
    `<svg viewBox="${fx(-R)} ${fx(-R)} ${fx(R * 2)} ${fx(R * 2)}" style="position:absolute;inset:0;width:100%;height:100%">` +
    `<g style="fill:none"><path d="${spokes}" style="stroke:#f0a3b4;stroke-width:${w(0.007, 0.8)}"/><circle r="${fx(R * 0.52)}" style="stroke:#f0a3b4;stroke-width:${w(0.012)}"/>` +
    `<path d="${lattice}" style="stroke:#f0a3b4;stroke-width:${w(0.012)};stroke-linejoin:round"/>` +
    `<circle r="${fx(R * 0.85)}" style="stroke:#ea8ba0;stroke-width:${w(0.018)}"/><circle r="${fx(R * 0.965)}" style="stroke:#e0637c;stroke-width:${w(0.034, 1.5)}"/><circle r="${fx(R * 0.972)}" style="stroke:#f7a9b8;stroke-width:${w(0.009, 0.8)}"/></g>` +
    `<path d="${lamps}" style="fill:#ffe9a0"/><path d="${petals[0]}" style="fill:${FAIR[3]}"/><path d="${petals[1]}" style="fill:${FAIR[1]}"/>` +
    '</svg>';
  const cs = R * 0.255; // a car's width
  for (let i = 0; i < cars; i++) {
    const a = (i / cars) * Math.PI * 2;
    inner += `<div class="bg-spin-rev bf-car" style="left:${fx(R + Math.cos(a) * R * 0.965 - cs / 2)}px;top:${fx(R + Math.sin(a) * R * 0.965)}px;width:${fx(cs)}px;height:${fx((cs * 34) / 28)}px;--d:${secs}s">${wheelCar(FAIR[i % FAIR.length], i)}</div>`;
  }
  return el(
    'bg-spin bf-wheel',
    {
      left: `${fx(x - R)}px`,
      top: `${fx(y - R)}px`,
      width: `${fx(R * 2)}px`,
      height: `${fx(R * 2)}px`,
      '--d': `${secs}s`,
    },
    inner
  );
}

/** What the big wheel stands on: its braced legs from the hub at (x, y) to the ground, the platform people get on from, and its hub. */
function wheelLegs(x, y, R, ground) {
  const far = R * 0.5; // how far out its feet are
  let brace = '';
  /** Where a leg is (side -1 or 1), t of the way down it. */
  const leg = (side, t) => `${fx(x + side * far * t)} ${fx(y + (ground - y) * t)}`;
  for (let i = 0; i < 5; i++) {
    const [a, b] = [0.42 + i * 0.11, 0.42 + (i + 1) * 0.11];
    brace += `M${leg(-1, a)}L${leg(1, b)}M${leg(1, a)}L${leg(-1, b)}`;
  }
  /** Both legs, as a line. */
  const legs = `M${leg(-1, 1)}L${fx(x)} ${fx(y)}L${leg(1, 1)}`;
  const deck = ground - R * 0.05;
  let rails = '';
  for (let i = 0; i <= 14; i++)
    rails += `M${fx(x - R * 0.7 + (R * 1.4 * i) / 14)} ${fx(deck)}v${fx(-R * 0.075)}`;
  return (
    `<path d="${oval(x + R * 0.05, ground + R * 0.045, R * 0.82, R * 0.045)}" style="fill:#6f9a5e;fill-opacity:.35"/>` +
    `<path d="${brace}" style="fill:none;stroke:#a9c3cf;stroke-width:${fx(Math.max(0.8, R * 0.011))}"/>` +
    `<path d="${legs}" style="fill:none;stroke:#7f9fb0;stroke-width:${fx(Math.max(2.4, R * 0.052))};stroke-linejoin:round;stroke-linecap:round"/><path d="${legs}" transform="translate(${fx(-R * 0.009)} 0)" style="fill:none;stroke:#b9d0da;stroke-width:${fx(Math.max(0.8, R * 0.016))};stroke-linejoin:round"/>` +
    // the platform: its floor, its striped front and its rail
    `<path d="${rails}M${fx(x - R * 0.72)} ${fx(deck - R * 0.075)}H${fx(x + R * 0.72)}" style="fill:none;stroke:${CREAM};stroke-width:${fx(Math.max(1, R * 0.014))};stroke-linecap:round"/>` +
    `<rect x="${fx(x - R * 0.76)}" y="${fx(deck)}" width="${fx(R * 1.52)}" height="${fx(R * 0.09)}" rx="${fx(R * 0.015)}" style="fill:${FAIR[1]}"/><rect x="${fx(x - R * 0.76)}" y="${fx(deck)}" width="${fx(R * 1.52)}" height="${fx(R * 0.026)}" rx="${fx(R * 0.013)}" style="fill:#8fdcd6"/><path d="M${fx(x - R * 0.7)} ${fx(deck + R * 0.057)}H${fx(x + R * 0.7)}" style="stroke:${CREAM};stroke-width:${fx(R * 0.022)};stroke-dasharray:${fx(R * 0.05)} ${fx(R * 0.05)}"/>` +
    `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(R * 0.1)}" style="fill:${FAIR[3]};stroke:#d9a53a;stroke-width:${fx(Math.max(1, R * 0.02))}"/><circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(R * 0.045)}" style="fill:${FAIR[0]}"/>`
  );
}

/**
 * A pennant `w` px long on its pole at (x, y), in the colour c, flying: a flap every `secs`
 * seconds. delay: when the first one starts, also in seconds (below 0: it's under way already).
 */
const pennant = (x, y, w, c, secs, delay = 0) =>
  sprite('bf-flag', x, y, w, w * 0.6, '0 0 20 12', `<path d="M0 0L20 5L0 11Z" style="fill:${c}"/>`, {
    '--d': `${fx(secs)}s`,
    '--delay': `${fx(delay)}s`,
  });

/** Bulbs in two sets that light by turns: [x, y, radius] each. */
function bulbs(list) {
  let h = '';
  for (let set = 0; set < 2; set++) {
    const dots = list
      .filter((_, i) => i % 2 === set)
      .map(([x, y, size]) => `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(Math.max(1.2, size))}"/>`);
    h += `<svg class="bg-full bf-bulbs" style="--delay:${set ? -0.7 : 0}s"><g style="fill:#fff3b8;stroke:#e9b13c;stroke-width:.8">${dots.join('')}</g></svg>`;
  }
  return h;
}

/** Where the bulbs go along the edge of the roundabout's roof (see roundabout()). */
const roofBulbs = (x, y, cw) =>
  frontOf(15, cw * 0.545, cw * 0.049)
    .slice(1, -1)
    .map(([px, py]) => [x + px, y - cw * 0.527 + py, cw * 0.0115]);
/** Where the bulbs go round the hub of the big wheel, whose middle is at (x, y) and whose radius is R. */
const hubBulbs = (x, y, R) =>
  Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    return [x + Math.cos(a) * R * 0.15, y + Math.sin(a) * R * 0.15, R * 0.016];
  });

/** The roundabout, `cw` px wide, standing at (x, y): its still parts, the horses going up and down their poles (two behind, four in front), then the roof over them. */
function roundabout(x, y, cw) {
  const eaves = y - cw * 0.55;
  /** So much of its width, in px. */
  const px = (v) => fx(cw * v);
  /** A round step: `up` its top, `q` half its width, `t` how thick, in a colour for its side and one for its top. */
  const step = (up, q, t, side, top) =>
    `<path d="M${px(-q)} ${px(-up)}V${px(t - up)}A${px(q)} ${px(q * 0.11)} 0 0 0 ${px(q)} ${px(t - up)}V${px(-up)}Z" style="fill:${side}"/><path d="${oval(0, -cw * up, cw * q, cw * q * 0.11)}" style="fill:${top}"/>`;
  let edge = '';
  for (const [ex, ey] of frontOf(18, cw * 0.49, cw * 0.054).slice(1, -1))
    edge += oval(ex, ey - cw * 0.0475, cw * 0.011, cw * 0.011);
  // the middle: a drum of gilt panels and mirrors
  let drum = '';
  const wall = frontOf(5, cw * 0.13, cw * 0.012);
  for (let i = 0; i < 5; i++) {
    const [[x0, y0], [x1, y1]] = [wall[i], wall[i + 1]];
    const mid = (x0 + x1) / 2;
    drum +=
      `<path d="M${fx(x0)} ${px(-0.56)}V${fx(y0 - cw * 0.085)}L${fx(x1)} ${fx(y1 - cw * 0.085)}V${px(-0.56)}Z" style="fill:${rounded(i % 2 ? FAIR[2] : CREAM, (i + 0.5) / 5)}"/>` +
      `<path d="${oval(mid, -cw * 0.33, (x1 - x0) * 0.3, cw * 0.05)}" style="fill:#cfeaf2;stroke:${GOLD};stroke-width:${px(0.007)}"/><path d="${oval(mid, -cw * 0.18, (x1 - x0) * 0.24, cw * 0.02)}" style="fill:${GOLD}"/>`;
  }
  let h = screen(
    `<g transform="translate(${fx(x)} ${fx(y)})"><path d="${oval(cw * 0.03, cw * 0.045, cw * 0.62, cw * 0.075)}" style="fill:#6f9a5e;fill-opacity:.4"/>` +
      step(0.03, 0.55, 0.045, '#2a9a98', FAIR[1]) +
      step(0.075, 0.5, 0.045, '#d9574c', '#f7dfc0') +
      `<path d="${edge}" style="fill:#ffe08a"/>${drum}</g>`
  );
  /** One horse on its pole: o across from the middle, `down` nearer to us, `k` its size, in a cloth of colour c; i: which (they're out of step). */
  const mount = (o, down, k, c, i) => {
    const [mx, foot] = [x + cw * o, y - cw * (0.075 - down)];
    const hw = cw * 0.235 * k;
    return (
      el('bf-pole', {
        left: `${fx(mx - cw * 0.007 * k)}px`,
        top: `${fx(eaves)}px`,
        width: `${fx(Math.max(1.4, cw * 0.014 * k))}px`,
        height: `${fx(foot - eaves)}px`,
      }) +
      sprite(
        'bf-gallop',
        mx - hw * 0.5,
        foot - cw * 0.03 - hw * 0.75 - cw * 0.03,
        hw,
        hw * 0.75,
        '0 0 40 30',
        horse(c),
        {
          '--dy': `${fx(-cw * 0.1 * k)}px`,
          '--d': `${fx(2.6 + (i % 2) * 0.5)}s`,
          '--delay': `${fx(-i * 0.9)}s`,
        }
      )
    );
  };
  h += mount(-0.25, -0.035, 0.7, FAIR[4], 4) + mount(0.25, -0.035, 0.7, FAIR[0], 5);
  [-0.4, -0.15, 0.15, 0.4].forEach(
    (o, i) => (h += mount(o, i % 3 ? 0.035 : 0.016, 1, FAIR[(i * 2 + 1) % FAIR.length], i))
  );
  // the roof's edge: a painted board of small mirrors between two gilt lines
  const [q, dip] = [cw * 0.545, cw * 0.049];
  /** The line round the front of the roof's edge, `up` from it. */
  const line = (up) => `M${fx(-q)} ${px(-up)}A${fx(q)} ${fx(dip)} 0 0 0 ${fx(q)} ${px(-up)}`;
  let mirrors = '';
  frontOf(14, q, dip)
    .slice(1, -1)
    .forEach(([mx, my], i, all) => {
      const thin = Math.sin((Math.PI * (i + 1)) / (all.length + 1)); // (seen from the side near the ends)
      mirrors += oval(mx, my + cw * 0.012, cw * 0.018 * thin, cw * 0.016);
    });
  return (
    h +
    screen(
      `<g transform="translate(${fx(x)} ${fx(eaves)})"><g transform="translate(0 ${px(0.05)})">${scallops(cw * 1.09, 16, cw * 0.034, FAIR[1])}</g>` +
        `<path d="${line(0.012)}V${px(0.05)}A${fx(q)} ${fx(dip)} 0 0 1 ${fx(-q)} ${px(0.05)}Z" style="fill:${FAIR[2]}"/><path d="M${fx(q * 0.3)} ${px(0.09)}Q${fx(q * 0.8)} ${px(0.08)} ${fx(q)} ${px(0.05)}V${px(-0.012)}L${fx(q * 0.3)} ${px(0.03)}Z" style="fill:#5b3f63;fill-opacity:.12"/>` +
        `<path d="${mirrors}" style="fill:#e4f5fa;stroke:${GOLD};stroke-width:${px(0.005)}"/><path d="${line(-0.05)}" style="fill:none;stroke:${GOLD};stroke-width:${px(0.011)}"/>` +
        `<g transform="translate(0 ${px(-0.012)})">${canopy(cw * 1.09, cw * 0.28, 16, FAIR[0])}</g><path d="${line(0.012)}" style="fill:none;stroke:${GOLD};stroke-width:${px(0.013)}"/>` +
        `<path d="M0 ${px(-0.27)}v${px(-0.085)}" style="stroke:#b08a5a;stroke-width:${fx(Math.max(1, cw * 0.012))};stroke-linecap:round"/>` +
        `<circle cy="${px(-0.29)}" r="${px(0.022)}" style="fill:${GOLD}"/></g>`
    ) +
    pennant(x, eaves - cw * 0.355, cw * 0.118, FAIR[1], 1.1)
  );
}

/** A stall standing on (0, 0), w wide: a striped awning of the colour c over a counter. kind: 'popcorn', which an elephant sells, or 'floss' (candy floss on sticks), which a sheep does. */
function stall(r, w, c, kind) {
  /** So much of its width, in px. */
  const px = (v) => fx(w * v);
  let front = '';
  let awning = '';
  let hem = '';
  for (let i = 0; i < 8; i++) {
    const [a, b] = [-0.46 + i * 0.115, -0.46 + (i + 1) * 0.115];
    front += `<rect x="${px(a)}" y="${px(-0.36)}" width="${px(0.1155)}" height="${px(0.36)}" style="fill:${i % 2 ? CREAM : mix(c, '#ffffff', 0.12)}"/>`;
    awning += `<path d="M${px(a * 0.86)} ${px(-0.98)}H${px(b * 0.86)}L${px(b * 1.17)} ${px(-0.78)}H${px(a * 1.17)}Z" style="fill:${i % 2 ? CREAM : c}"/>`;
    hem += `<path d="M${px(a * 1.17)} ${px(-0.782)}H${px(b * 1.17)}V${px(-0.75)}Q${px(((a + b) / 2) * 1.17)} ${px(-0.69)} ${px(a * 1.17)} ${px(-0.75)}Z" style="fill:${i % 2 ? c : CREAM}"/>`;
  }
  let goods = '';
  let sign = '';
  if (kind === 'popcorn') {
    /** A box of popcorn with its foot at (x, y), s high. */
    const boxed = (x, y, s) => {
      let puffs = '';
      for (let i = 0; i < 9; i++)
        puffs += oval(x + s * (((i % 5) - 2) * 0.15), y - s * (0.78 + (i % 3) * 0.09), s * 0.11, s * 0.1);
      return `<path d="${puffs}" style="fill:#ffe9a8;stroke:#f0c765;stroke-width:${fx(s * 0.02)}"/><path d="M${fx(x - s * 0.26)} ${fx(y)}L${fx(x - s * 0.36)} ${fx(y - s * 0.72)}H${fx(x + s * 0.36)}L${fx(x + s * 0.26)} ${fx(y)}Z" style="fill:${CREAM}"/><path d="M${fx(x - s * 0.26)} ${fx(y)}L${fx(x - s * 0.36)} ${fx(y - s * 0.72)}H${fx(x - s * 0.2)}L${fx(x - s * 0.14)} ${fx(y)}ZM${fx(x - s * 0.06)} ${fx(y)}L${fx(x - s * 0.08)} ${fx(y - s * 0.72)}H${fx(x + s * 0.08)}L${fx(x + s * 0.06)} ${fx(y)}ZM${fx(x + s * 0.26)} ${fx(y)}L${fx(x + s * 0.36)} ${fx(y - s * 0.72)}H${fx(x + s * 0.2)}L${fx(x + s * 0.14)} ${fx(y)}Z" style="fill:#e8604f"/>`;
    };
    for (const bx of [-0.33, 0.2, 0.35]) goods += boxed(w * bx, -w * 0.395, w * 0.17);
    sign = boxed(0, -w * 0.985, w * 0.25);
  } else {
    /** Candy floss on its stick, the puff's middle at (x, y), s across. */
    const floss = (x, y, s, colour) => {
      let puff = '';
      for (let i = 0; i < 6; i++) puff += oval(...go(x, y, i * 60 + 15, s * 0.24), s * 0.26, s * 0.25);
      return `<path d="M${fx(x)} ${fx(y)}V${fx(y + s * 0.95)}" style="stroke:#fff3dc;stroke-width:${fx(s * 0.07)};stroke-linecap:round"/><path d="${puff}" style="fill:${colour}"/><path d="${oval(x - s * 0.14, y - s * 0.16, s * 0.17, s * 0.13)}" style="fill:#fff;fill-opacity:.4"/>`;
    };
    [
      [-0.35, '#f7a1bd'],
      [-0.21, '#9fd8ec'],
      [0.2, '#c9b0f2'],
      [0.34, '#f7a1bd'],
    ].forEach(
      ([fxx, colour], i) => (goods += floss(w * fxx, -w * (0.55 + (i % 2) * 0.015), w * 0.15, colour))
    );
    sign = floss(0, -w * 1.12, w * 0.24, '#f48aa6');
  }
  return (
    `<path d="${oval(w * 0.03, w * 0.008, w * 0.56, w * 0.05)}" style="fill:#6f9a5e;fill-opacity:.35"/>` +
    `<rect x="${px(-0.44)}" y="${px(-0.9)}" width="${px(0.88)}" height="${px(0.6)}" style="fill:${mix(c, '#4a2f4a', 0.55)}"/><rect x="${px(-0.44)}" y="${px(-0.8)}" width="${px(0.88)}" height="${px(0.14)}" style="fill:#3a2430;fill-opacity:.25"/>` +
    `${put(guest(kind === 'popcorn' ? 'elephant' : 'sheep'), 0, -w * 0.455, w * 0.024)}${front}<rect x="${px(-0.49)}" y="${px(-0.4)}" width="${px(0.98)}" height="${px(0.055)}" rx="${px(0.012)}" style="fill:#d9a25f"/><rect x="${px(-0.49)}" y="${px(-0.4)}" width="${px(0.98)}" height="${px(0.018)}" rx="${px(0.009)}" style="fill:#f0c48a"/>` +
    `${goods}<path d="M${px(-0.45)} ${px(-0.38)}V${px(-0.9)}M${px(0.45)} ${px(-0.38)}V${px(-0.9)}" style="stroke:${CREAM};stroke-width:${px(0.03)}"/>${sign}${awning}${hem}<path d="M${px(0.06)} ${px(-0.98)}H${px(0.4)}L${px(0.54)} ${px(-0.75)}H${px(0.1)}Z" style="fill:#5b3f63;fill-opacity:.1"/>`
  );
}

/** A toy duck facing left, sitting on the water at (0, 0): 20 across, with a ring on its head to hook it by. */
const DUCK =
  '<path d="M-6-9.500A2.200 2.200 0 1 1-1.800-9.500" transform="translate(1.900-3.100)" style="fill:none;stroke:#d9574c;stroke-width:1.100"/><path d="M-10-1C-10 3-4 4 0 4C6 4 10 1.500 10.500-5C8-3 5.500-3.200 3-3.600C5-6 4.500-12.500-1.500-13C-7-13.300-8.500-8.500-6.500-5.200C-9-4.600-10-3-10-1Z" style="fill:#ffd34d"/><path d="M10.500-5C10 1.500 6 4 0 4C-3 4-8 3.500-9.600 1C-4 2.500 6 2 10.500-5Z" style="fill:#e9ae2e"/><path d="M0-1.500C3.500-2.500 6-2 7.500-3C7 .5 3 2 0-1.500Z" style="fill:#f0ba35"/><path d="M-7.200-8.600L-11.500-7.600Q-9.500-5.600-6.800-6.300Z" style="fill:#ee7a3a"/><circle cx="-4" cy="-9.300" r="1" style="fill:#3a2430"/>';
/** The hook-a-duck pool standing on (x, y), w wide: a round pool, two rings of toy ducks bobbing in it, and the rods. */
function duckPool(r, x, y, w) {
  /** So much of its width, in px. */
  const px = (v) => fx(w * v);
  let side = '';
  const [rim, foot] = [frontOf(14, w * 0.5, w * 0.13), frontOf(14, w * 0.47, w * 0.122)];
  for (let i = 0; i < 14; i++)
    side += `<path d="M${fx(rim[i][0])} ${fx(rim[i][1] - w * 0.2)}L${fx(rim[i + 1][0] + 0.2)} ${fx(rim[i + 1][1] - w * 0.2)}L${fx(foot[i + 1][0] + 0.2)} ${fx(foot[i + 1][1] - w * 0.08)}L${fx(foot[i][0])} ${fx(foot[i][1] - w * 0.08)}Z" style="fill:${rounded(i % 2 ? CREAM : '#5aa9d6', (i + 0.5) / 14)}"/>`;
  let h = screen(
    `<g transform="translate(${fx(x)} ${fx(y)})"><path d="${oval(w * 0.03, w * 0.0, w * 0.53, w * 0.07)}" style="fill:#6f7a5e;fill-opacity:.3"/>${side}` +
      `<path d="${oval(0, -w * 0.2, w * 0.5, w * 0.13)}" style="fill:${FAIR[0]}"/><path d="${oval(0, -w * 0.2, w * 0.462, w * 0.112)}" style="fill:#4fb3d9"/><path d="${oval(0, -w * 0.19, w * 0.43, w * 0.095)}" style="fill:#79cbe6"/>` +
      `<path d="M${px(-0.3)} ${px(-0.2)}q${px(0.05)} ${px(-0.012)} ${px(0.1)} 0M${px(0.06)} ${px(-0.14)}q${px(0.05)} ${px(-0.012)} ${px(0.1)} 0M${px(0.12)} ${px(-0.25)}q${px(0.04)} ${px(-0.01)} ${px(0.08)} 0" style="fill:none;stroke:#fff;stroke-opacity:.8;stroke-width:${px(0.008)};stroke-linecap:round"/></g>`
  );
  for (const [set, list] of [
    [
      0,
      [
        [-0.18, -0.255, 1],
        [0.2, -0.25, -1],
        [0.02, -0.2, 1],
      ],
    ],
    [
      1,
      [
        [-0.29, -0.17, -1],
        [0.3, -0.165, 1],
        [-0.02, -0.125, -1],
      ],
    ],
  ]) {
    let ducks = '';
    for (const [dx, dy, way] of list)
      ducks += `<path d="${oval(w * dx, w * (dy + 0.012), w * 0.066, w * 0.012)}" style="fill:#2f8fb5;fill-opacity:.55"/>${put(DUCK, w * dx, w * dy, w * 0.0066 * way, w * 0.0066)}`;
    h += sprite(
      'bf-paddle',
      x - w * 0.45,
      y - w * 0.4,
      w * 0.9,
      w * 0.34,
      `${px(-0.45)} ${px(-0.4)} ${px(0.9)} ${px(0.34)}`,
      ducks,
      {
        '--dx': `${fx(w * (set ? -0.03 : 0.03))}px`,
        '--dy': `${fx(w * 0.012)}px`,
        '--d': `${set ? 3.4 : 2.8}s`,
      }
    );
  }
  return h;
}

/** A balloon in the colour c, its string's end at (0, 0) and its middle at (x, y), s across. */
const balloon = (x, y, s, c) =>
  `<path d="M0 0Q${fx(x * 0.35)} ${fx(y * 0.5)} ${fx(x)} ${fx(y + s * 0.62)}" style="fill:none;stroke:#b9a48c;stroke-width:${fx(s * 0.025)}"/><path d="M${fx(x)} ${fx(y + s * 0.58)}l${fx(-s * 0.07)} ${fx(s * 0.1)}h${fx(s * 0.14)}Z" style="fill:${mix(c, '#4a2f4a', 0.25)}"/>` +
  `<path d="M${fx(x)} ${fx(y - s * 0.56)}C${fx(x + s * 0.4)} ${fx(y - s * 0.56)} ${fx(x + s * 0.5)} ${fx(y - s * 0.22)} ${fx(x + s * 0.48)} ${fx(y)}C${fx(x + s * 0.44)} ${fx(y + s * 0.32)} ${fx(x + s * 0.16)} ${fx(y + s * 0.56)} ${fx(x)} ${fx(y + s * 0.6)}C${fx(x - s * 0.16)} ${fx(y + s * 0.56)} ${fx(x - s * 0.44)} ${fx(y + s * 0.32)} ${fx(x - s * 0.48)} ${fx(y)}C${fx(x - s * 0.5)} ${fx(y - s * 0.22)} ${fx(x - s * 0.4)} ${fx(y - s * 0.56)} ${fx(x)} ${fx(y - s * 0.56)}Z" style="fill:${c}"/>` +
  `<path d="M${fx(x + s * 0.12)} ${fx(y + s * 0.54)}C${fx(x + s * 0.34)} ${fx(y + s * 0.26)} ${fx(x + s * 0.4)} ${fx(y - s * 0.1)} ${fx(x + s * 0.3)} ${fx(y - s * 0.42)}C${fx(x + s * 0.5)} ${fx(y - s * 0.24)} ${fx(x + s * 0.5)} ${fx(y - s * 0.02)} ${fx(x + s * 0.48)} ${fx(y)}C${fx(x + s * 0.44)} ${fx(y + s * 0.3)} ${fx(x + s * 0.24)} ${fx(y + s * 0.48)} ${fx(x + s * 0.12)} ${fx(y + s * 0.54)}Z" style="fill:#4a2f4a;fill-opacity:.13"/><path d="${oval(x - s * 0.2, y - s * 0.24, s * 0.09, s * 0.15, 24)}" style="fill:#fff;fill-opacity:.55"/>`;
/** A bunch of balloons on their strings, all held at (0, 0), about `size` px tall. */
function balloons(size) {
  const s = size * 0.27;
  let h = '';
  [
    [-0.16, -0.62],
    [0.17, -0.64],
    [0, -0.78],
    [-0.27, -0.76],
    [0.29, -0.8],
    [-0.12, -0.9],
    [0.13, -0.93],
    [-0.01, -0.62],
  ].forEach(
    ([x, y], i) => (h += balloon(size * x, size * y, s, [...FAIR, '#7fc8f0'][(i * 2 + (i > 2 ? 1 : 0)) % 6]))
  );
  return h;
}

/** A hot-air balloon, far off in the sky, in a 60 x 84 box. c1, c2: its gores' colours. */
function hotAir(c1, c2) {
  let gores = '';
  // each gore from the crown to the mouth, narrower towards the sides
  const xs = [-1, -0.82, -0.5, -0.17, 0.17, 0.5, 0.82, 1];
  for (let i = 0; i < 7; i++) {
    const [a, b] = [xs[i], xs[i + 1]];
    gores += `<path d="M30 2C${fx(30 + a * 37)} 2 ${fx(30 + a * 36)} 40 ${fx(30 + a * 7)} 62H${fx(30 + b * 7)}C${fx(30 + b * 36)} 40 ${fx(30 + b * 37)} 2 30 2Z" style="fill:${rounded(i % 2 ? c2 : c1, (i + 0.5) / 7)}"/>`;
  }
  return `<svg viewBox="0 0 60 84" style="width:100%;height:100%">${gores}<path d="M23.500 62H36.500L35.500 65H24.500Z" style="fill:${mix(c1, '#4a2f4a', 0.4)}"/><path d="M25 65L26.500 74M35 65L33.500 74M30 65V74" style="stroke:#a88a6a;stroke-width:.6"/><path d="M25.500 74H34.500L33.700 81Q30 82.500 26.300 81Z" style="fill:#c98f55"/><path d="M25 73.400H35V75.300H25Z" style="fill:#8f6440"/></svg>`;
}

/** A round-headed tree standing on (0, 0), s tall. tones: [lit, middle, shade]. */
function fairTree(r, s, [lit, mid, shade]) {
  let [a, b, c] = ['', '', ''];
  for (let i = 0; i < 7; i++) {
    const [x, y] = go(0, -s * 0.62, i * 52 + 10, s * 0.2);
    const q = s * between(r, 0.15, 0.2);
    a += oval(x + s * 0.02, y + s * 0.03, q, q * 0.95);
    b += oval(x - s * 0.015, y - s * 0.01, q * 0.9, q * 0.86);
    if (x < s * 0.06 && y < -s * 0.55) c += oval(x - s * 0.04, y - s * 0.05, q * 0.5, q * 0.42);
  }
  return `<path d="M${fx(-s * 0.03)} 0L${fx(-s * 0.018)} ${fx(-s * 0.45)}H${fx(s * 0.02)}L${fx(s * 0.035)} 0Z" style="fill:#a5805c"/><path d="${a}${oval(0, -s * 0.6, s * 0.24, s * 0.22)}" style="fill:${shade}"/><path d="${b}${oval(-s * 0.02, -s * 0.62, s * 0.22, s * 0.2)}" style="fill:${mid}"/><path d="${c}" style="fill:${lit}"/>`;
}

/** A fair-weather cloud in a 100 x 38 box: flat underneath, heaped on top. */
function heapedCloud(r) {
  let [body, under] = [oval(50, 28, 44, 7), oval(50, 30.5, 42, 4.5)];
  for (let i = 0; i < 6; i++) {
    const x = 17 + i * 13.2;
    const q = 8 + Math.sin(((i + 0.6) / 6) * Math.PI) * 9 + r() * 2;
    body += oval(x, 28 - q * 0.62, q, q * 0.8);
  }
  under += oval(34, 28, 14, 4) + oval(66, 27.5, 15, 5);
  return `<svg viewBox="0 0 100 38"><path d="${body}" style="fill:#fff"/><path d="${under}" style="fill:#dcebf3;fill-opacity:.85"/></svg>`;
}

/**
 * A string of bunting from (x0, y0) to (x1, y1) that hangs `sag` lower in the
 * middle, with `n` small flags along it in the fair's colours, each hanging
 * point down from its place on the string, 2 `s` px wide.
 */
function bunting(x0, y0, x1, y1, sag, n, s) {
  const [cx, cy] = [(x0 + x1) / 2, (y0 + y1) / 2 + sag * 2];
  let [g, folds, hems] = ['', '', ''];
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const u = 1 - t;
    const x = u * u * x0 + 2 * u * t * cx + t * t * x1;
    const y = u * u * y0 + 2 * u * t * cy + t * t * y1;
    g += `<path d="M${fx(x - s)} ${fx(y)}h${fx(s * 2)}Q${fx(x + s * 0.5)} ${fx(y + s * 1.2)} ${fx(x)} ${fx(y + s * 2.3)}Q${fx(x - s * 0.5)} ${fx(y + s * 1.2)} ${fx(x - s)} ${fx(y)}Z" style="fill:${FAIR[i % FAIR.length]}"/>`;
    folds += `M${fx(x + s)} ${fx(y)}Q${fx(x + s * 0.5)} ${fx(y + s * 1.2)} ${fx(x)} ${fx(y + s * 2.3)}L${fx(x + s * 0.3)} ${fx(y)}Z`;
    hems += `M${fx(x - s)} ${fx(y + s * 0.14)}h${fx(s * 2)}`;
  }
  return `<path d="M${fx(x0)} ${fx(y0)}Q${fx(cx)} ${fx(cy)} ${fx(x1)} ${fx(y1)}" style="fill:none;stroke:#c9b79f;stroke-width:${fx(Math.max(1.2, s * 0.1))}"/>${g}<path d="${folds}" style="fill:#4a2f4a;fill-opacity:.1"/><path d="${hems}" style="stroke:#fff;stroke-opacity:.55;stroke-width:${fx(s * 0.24)}"/>`;
}

/** A picket fence along the bottom of a W x H px box. M sets how big its pickets are. */
function picketFence(W, H, M) {
  let [d, dim] = ['', ''];
  const y0 = H - M * 0.035;
  for (let x = M * 0.02; x < W; x += M * 0.055) {
    d += `M${fx(x)} ${fx(H)}V${fx(y0)}l${fx(M * 0.011)} ${fx(-M * 0.014)}l${fx(M * 0.011)} ${fx(M * 0.014)}V${fx(H)}Z`;
    dim += `M${fx(x + M * 0.015)} ${fx(H)}V${fx(y0 - M * 0.009)}l${fx(M * 0.007)} ${fx(M * 0.009)}V${fx(H)}Z`;
  }
  return (
    `<path d="M0 ${fx(H - M * 0.016)}H${fx(W)}" style="stroke:#e3d3bb;stroke-width:${fx(M * 0.008)}"/>` +
    `<path d="${d}" style="fill:#fffaf0;stroke:#dcc8aa;stroke-width:${fx(Math.max(1, M * 0.0015))}"/><path d="${dim}" style="fill:#ead9bf"/>`
  );
}

/**
 * Fairground: the animals' day out on a summer afternoon: a big wheel turning
 * with a car for each few of them, a roundabout with its horses rising and
 * falling, a slide tower with a penguin always on its way down, striped tents,
 * stalls, toy ducks to hook, and hot-air balloons over it all.
 */
function fairground(r) {
  const { W, H, M, wide } = view();
  const gy = H - Math.max(M * 0.19, H * 0.17); // the ground
  const G = H - gy;

  // ---- far off: hills with trees on them ----
  let art = '';
  for (const [colour, up, n] of [
    ['#d5e9cf', 0.15, 4],
    ['#c0dfb0', 0.075, 5],
  ]) {
    const pts = [];
    for (let i = 0; i <= n; i++) pts.push([(W * i) / n, gy - M * up * between(r, 0.6, 1.25)]);
    art += land(pts, W, H, colour);
    if (up < 0.1) continue;
    for (let i = 0; i < Math.round((W / M) * 9); i++)
      art += put(
        fairTree(r, 100, ['#d3e8c0', '#bddcae', '#aacf9e']),
        W * r(),
        gy - M * between(r, 0.05, 0.1),
        (M * between(r, 0.08, 0.13)) / 100
      );
  }
  // the ground: mown grass, and a path of pale gravel across it
  /** A height in the ground: t of the way down to the bottom of the screen. */
  const down = (t) => fx(gy + G * t);
  art +=
    `<path d="M0 ${fx(gy)}C${fx(W * 0.3)} ${fx(gy - M * 0.012)} ${fx(W * 0.7)} ${fx(gy + M * 0.012)} ${fx(W)} ${fx(gy)}V${fx(H)}H0Z" style="fill:#b5dc98"/>` +
    `<path d="M0 ${down(0.28)}C${fx(W * 0.3)} ${down(0.16)} ${fx(W * 0.7)} ${down(0.4)} ${fx(W)} ${down(0.24)}V${down(0.42)}C${fx(W * 0.7)} ${down(0.6)} ${fx(W * 0.3)} ${down(0.34)} 0 ${down(0.46)}Z" style="fill:#c6e6aa"/>` +
    `<path d="M0 ${down(0.58)}C${fx(W * 0.3)} ${down(0.44)} ${fx(W * 0.7)} ${down(0.7)} ${fx(W)} ${down(0.54)}V${fx(H)}H0Z" style="fill:#e3d0ae"/><path d="M0 ${down(0.61)}C${fx(W * 0.3)} ${down(0.47)} ${fx(W * 0.7)} ${down(0.73)} ${fx(W)} ${down(0.57)}V${fx(H)}H0Z" style="fill:#f5e8d0"/>`;
  let grit = '';
  for (let i = 0; i < (W / M) * 34; i++)
    grit += oval(W * r(), gy + G * between(r, 0.72, 1), M * between(r, 0.002, 0.005), M * 0.002);
  art += `<path d="${grit}" style="fill:#dcc8a4"/>`;

  // ---- where things stand ----
  const foot = gy + G * 0.1; // the line the tents and the tower stand on
  const R = Math.min(M * (wide ? 0.345 : 0.385), (gy - Math.max(M * 0.12, H * 0.1)) * 0.46); // the big wheel's radius
  const hub = [wide ? W * 0.24 : W * 0.435, foot + G * 0.1 - R - M * 0.1];
  const cw = M * (wide ? 0.4 : 0.42); // the roundabout's width
  const round = [wide ? W * 0.595 : Math.min(W * 0.74, W - cw * 0.52), gy + G * 0.46];
  layout.fairGround = gy;

  for (let i = 0; i < Math.round((W / M) * 5); i++)
    art += put(
      fairTree(r, 100, ['#a9d98c', '#8cc877', '#74b468']),
      W * ((i * 0.618 + 0.08) % 1),
      foot - M * 0.012,
      (M * between(r, 0.17, 0.25)) / 100
    );
  const flags = []; // [x, y, colour]: the pennants, pieces of their own so they can fly
  for (const [x, s, c] of wide
    ? [
        [W * 0.45, M * 0.33, FAIR[1]],
        [W * 0.075, M * 0.27, FAIR[4]],
        [W * 0.88, M * 0.38, FAIR[0]],
      ]
    : [
        [W * 0.05, M * 0.3, FAIR[1]],
        [W * 0.95, M * 0.34, FAIR[4]],
      ]) {
    art += put(tent(s, s * 0.98, c), x, foot, 1);
    flags.push([x, foot - s * 1.02, c]);
  }
  const tower = [wide ? W * 0.755 : W * 0.66, M * (wide ? 0.46 : 0.62)]; // the slide tower: where, and how high
  art += put(helterSkelter(tower[1]), tower[0], foot + G * 0.04, 1);
  flags.push([tower[0], foot + G * 0.04 - tower[1] * 1.235, FAIR[2]]);

  // ---- now the layers, back to front ----
  let h = el('bg-glow', {
    background:
      'radial-gradient(circle at 82% 10%, rgba(255, 246, 214, .95), transparent 34%), linear-gradient(#c3e4f3, #e0f1ee 42%, #fdf3e0 76%)',
  });
  // clouds, and balloons drifting over the hills
  for (let i = 0; i < 4; i++) {
    const cwd = between(r, 26, 46);
    h += el(
      'bg-shape bg-float',
      {
        left: `${fx(i * 26 + between(r, -10, 8))}%`,
        top: `${fx([5, 19, 9, 27][i] + between(r, -2, 2))}%`,
        width: `${fx(cwd)}vmin`,
        height: `${fx(cwd * 0.38)}vmin`,
        '--dx': `${fx(between(r, 14, 26) * (i % 2 ? -1 : 1))}vmin`,
        '--dy': '0vmin',
        '--d': `${fx(between(r, 50, 80))}s`,
        '--delay': `${fx(-r() * 60)}s`,
      },
      heapedCloud(r)
    );
  }
  // (the small one's on the left, or on the right where the big wheel would be in front of it)
  const over = H * 0.24 + M * 0.14 < hub[1] - R;
  [
    [wide ? 0.52 : 0.76, wide ? 0.27 : 0.3, 0.13, FAIR[0], CREAM],
    [wide ? 0.9 : over ? 0.17 : 0.9, wide ? 0.27 : over ? 0.24 : 0.16, 0.085, FAIR[4], FAIR[3]],
  ].forEach(([fxx, fy, s, c1, c2], i) => {
    h += el(
      'bg-shape bg-float',
      {
        left: `${fx(W * fxx)}px`,
        top: `${fx(H * fy)}px`,
        width: `${fx(M * s)}px`,
        height: `${fx(M * s * 1.4)}px`,
        '--dx': `${fx(M * (i ? -0.1 : 0.12))}px`,
        '--dy': `${fx(-M * 0.05)}px`,
        '--d': `${34 + i * 12}s`,
        '--delay': `${-9 - i * 20}s`,
      },
      hotAir(c1, c2)
    );
  });
  // bunting from one side to the other, behind it all, so that no flag hangs in front of a face
  const top = Math.max(M * 0.13, H * 0.1);
  const n = 2 * Math.round((W * 0.5) / (M * 0.07));
  h += screen(bunting(-M * 0.02, top, W + M * 0.02, top - M * 0.01, M * 0.09, n, M * 0.022) + art);
  h += slider(tower[0], foot + G * 0.04, tower[1], 9, 2.6);
  h += bigWheel(hub[0], hub[1], R, 90);
  let front = wheelLegs(hub[0], hub[1], R, foot + G * 0.1);
  // grass and daisies at the edge of the path, and the stalls
  let [blades, petals, hearts] = ['', '', ''];
  for (let i = 0; i < (W / M) * 22; i++) {
    const [x, y, s] = [W * r(), gy + G * between(r, 0.2, 0.5), M * between(r, 0.01, 0.018)];
    if (Math.abs(x - round[0]) < cw * 0.6) continue;
    blades += `M${fx(x)} ${fx(y)}q${fx(-s * 0.2)} ${fx(-s * 0.6)} ${fx(-s * 0.5)} ${fx(-s * 0.9)}M${fx(x)} ${fx(y)}v${fx(-s)}M${fx(x)} ${fx(y)}q${fx(s * 0.2)} ${fx(-s * 0.6)} ${fx(s * 0.5)} ${fx(-s * 0.9)}`;
    if (i % 3) continue;
    petals += oval(x, y - s * 1.1, s * 0.34, s * 0.26);
    hearts += oval(x, y - s * 1.1, s * 0.12, s * 0.1);
  }
  front += `<path d="${blades}" style="fill:none;stroke:#8cc270;stroke-width:${fx(Math.max(0.8, M * 0.0022))};stroke-linecap:round"/><path d="${petals}" style="fill:#fff"/><path d="${hearts}" style="fill:${FAIR[3]}"/>`;
  const stalls = wide
    ? [
        [W * 0.415, M * 0.17, FAIR[0], 'popcorn'],
        [W * 0.93, M * 0.17, FAIR[2], 'floss'],
      ]
    : [[W * 0.42, M * 0.19, FAIR[2], 'floss']];
  for (const [x, s, c, kind] of stalls)
    front += put(stall(r, s, c, kind), x, gy + G * (wide ? 0.42 : 0.4), 1);
  h += strip(front, hub[1] - R * 0.12);
  // the pennants on the tents, flying
  flags.forEach(([x, y, c], i) => {
    h += pennant(x, y, M * 0.045, c, between(r, 0.9, 1.4), -i * 0.37);
  });
  h += roundabout(round[0], round[1], cw);
  h += bulbs([...roofBulbs(round[0], round[1], cw), ...hubBulbs(hub[0], hub[1], R)]);
  h += duckPool(r, W * (wide ? 0.13 : 0.2), gy + G * (wide ? 0.82 : 0.83), M * (wide ? 0.27 : 0.3));
  // a bunch of balloons for sale, tied to a basket
  const sold = [wide ? W * 0.8 : W * 0.46, gy + G * (wide ? 0.78 : 0.86), M * (wide ? 0.29 : 0.21)];
  const basket = sold[2] * 0.1;
  h += rocker(
    sold[0],
    sold[1],
    [sold[2] * 0.46, sold[2] * 1.1, sold[2] * 0.46, sold[2] * 0.02],
    balloons(sold[2]),
    { turn: 2.6, secs: 4.4 }
  );
  h += screen(
    `<path d="${oval(sold[0], sold[1] + basket * 0.95, basket * 1.3, basket * 0.25)}" style="fill:#8f7a5e;fill-opacity:.35"/><path d="M${fx(sold[0] - basket)} ${fx(sold[1] - basket * 0.3)}H${fx(sold[0] + basket)}L${fx(sold[0] + basket * 0.75)} ${fx(sold[1] + basket)}H${fx(sold[0] - basket * 0.75)}Z" style="fill:#c98f55"/><path d="M${fx(sold[0] - basket * 1.1)} ${fx(sold[1] - basket * 0.3)}H${fx(sold[0] + basket * 1.1)}M${fx(sold[0] - basket * 0.86)} ${fx(sold[1] + basket * 0.35)}H${fx(sold[0] + basket * 0.86)}" style="stroke:#8f6440;stroke-width:${fx(basket * 0.22)};stroke-linecap:round"/>` +
      picketFence(W, H, M)
  );
  return h;
}

/** Win: confetti bursts up from both sides, streamers fly, and balloons are let go all over the fair (the wheel and the horses race). */
function fairgroundWin(r, W, H) {
  const M = Math.min(W, H);
  let h = '';
  // balloons, two or three to a piece, off up into the sky
  for (let i = 0; i < 7; i++) {
    const s = M * between(r, 0.075, 0.105);
    let lot = '';
    for (const [x, y] of [
      [-0.55, -1.7],
      [0.6, -1.9],
      [0.05, -2.8],
    ].slice(i % 2))
      lot += balloon(s * x, s * y, s, pick(r, [...FAIR, '#7fc8f0']));
    h += sprite(
      'bf-loose',
      W * ((i * 0.618 + 0.08) % 1) - s * 1.2,
      H - s * 0.4,
      s * 2.4,
      s * 3.5,
      `${fx(-s * 1.2)} ${fx(-s * 3.5)} ${fx(s * 2.4)} ${fx(s * 3.5)}`,
      lot,
      {
        '--dx': `${fx(M * between(r, -0.12, 0.12))}px`,
        '--up': `${fx(-H * between(r, 0.85, 1.2))}px`,
        '--turn': deg(between(r, 3, 7) * (r() < 0.5 ? -1 : 1)),
        '--d': `${fx(between(r, 2.7, 3.3))}s`,
        '--t': `${fx(((i * 3) % 7) * 0.13)}s`,
      }
    );
  }
  const paper = [...FAIR, '#ffffff', '#7fc8f0'];
  // each burst of confetti is one piece: paper squares that fly out, turn, and fall
  for (let i = 0; i < 9; i++) {
    const left = i % 2 === 0;
    const bits = [];
    const reach = M * between(r, 0.34, 0.6);
    for (let k = 0; k < 16; k++) {
      const a = between(r, -0.75, 0.75);
      const d = reach * between(r, 0.2, 1);
      const c = pick(r, paper);
      const s = M * between(r, 0.014, 0.03);
      bits.push([
        Math.sin(a) * d,
        -Math.cos(a) * d,
        s,
        k % 3 ? `linear-gradient(${c}, ${c})` : dot(c, '255, 255, 255', 0),
      ]);
    }
    h += cluster(
      'bf-pop',
      left ? W * between(r, 0, 0.25) : W * between(r, 0.75, 1),
      H * between(r, 0.6, 0.98),
      bits,
      {
        '--lean': deg((left ? 1 : -1) * between(r, 8, 30)),
        '--fall': `${fx(M * between(r, 0.12, 0.3))}px`,
        '--d': `${fx(between(r, 2.4, 3.2))}s`,
        '--t': `${fx(0.1 + i * 0.2 + r() * 0.15)}s`,
      }
    );
  }
  // streamers: ribbons thrown across the top
  for (let i = 0; i < 4; i++) {
    const sw = M * between(r, 0.4, 0.7);
    const c = FAIR[i % FAIR.length];
    h += el(
      'bf-streamer',
      {
        left: `${fx(W * between(r, 0, 0.6))}px`,
        top: `${fx(H * between(r, 0.05, 0.4))}px`,
        width: `${fx(sw)}px`,
        height: `${fx(sw * 0.2)}px`,
        '--a': deg(between(r, -25, 25)),
        '--t': `${fx(0.2 + i * 0.3)}s`,
      },
      `<svg viewBox="0 0 100 20" preserveAspectRatio="none" style="width:100%;height:100%"><path d="M0 10C10 0 18 0 28 10S46 20 56 10S74 0 84 10S96 16 100 10" style="fill:none;stroke:${mix(c, '#4a2f4a', 0.22)};stroke-width:3;stroke-linecap:round"/><path d="M0 9.200C10-.8 18-.8 28 9.200S46 19.200 56 9.200S74-.8 84 9.200S96 15.200 100 9.200" style="fill:none;stroke:${c};stroke-width:2.200;stroke-linecap:round"/></svg>`
    );
  }
  return h;
}

// ======================================================================
// Clockwork
// ======================================================================

// What a wheel is cut from: [the metal, its lit edge, its shaded edge].
const BRASS = ['#d6a84b', '#f1d489', '#9c7526'];
const COPPER = ['#cf8259', '#efb08c', '#96583a'];
const STEEL = ['#93a8ad', '#cbd8da', '#5f7379'];
const BRONZE = ['#7d8a6a', '#a3ae8c', '#4f5a45'];
// The plate everything is mounted on (the theme's background).
const PLATE = '#1d3835';

/**
 * A gear wheel centred on (0, 0) with n teeth. Its size follows from n (every
 * wheel has teeth of the same size, `pitch` from one to the next, or they
 * wouldn't mesh). Big wheels are cut away between their arms.
 */
function gear(n, pitch, tone) {
  const rp = (n * pitch) / (Math.PI * 2); // where its teeth meet another wheel's
  const m = pitch / Math.PI;
  const ro = rp + m * 0.95;
  const rr = rp - m * 1.15;
  const step = (Math.PI * 2) / n;
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = i * step;
    // a point of this tooth's outline: `rad` out from the middle, `off` of a
    // tooth's width round from the tooth's centre line
    const pt = (rad, off) => `${fx(Math.cos(a + off * step) * rad)} ${fx(Math.sin(a + off * step) * rad)}`;
    d += `${i ? 'L' : 'M'}${pt(rr, -0.27)}L${pt(ro, -0.13)}L${pt(ro, 0.13)}L${pt(rr, 0.27)}`;
  }
  let s = `<path d="${d}Z" style="fill:${tone[0]};stroke:${tone[2]};stroke-width:${fx(Math.max(0.6, m * 0.12))};stroke-linejoin:round"/>`;
  s += `<circle r="${fx(rr - m * 0.5)}" style="fill:none;stroke:${tone[1]};stroke-opacity:.7;stroke-width:${fx(Math.max(0.6, m * 0.14))}"/>`;
  if (n >= 18) {
    // the windows between the arms: the plate shows through
    const arms = n >= 34 ? 6 : n >= 24 ? 5 : 4;
    const r0 = rp * 0.3;
    const r1 = rr - m * 1.5;
    const gapA = 0.22; // half an arm's width, as an angle at the rim
    let win = '';
    for (let k = 0; k < arms; k++) {
      const a0 = (k / arms) * Math.PI * 2 + gapA;
      const a1 = ((k + 1) / arms) * Math.PI * 2 - gapA;
      const b0 = (k / arms) * Math.PI * 2 + gapA * (r1 / r0) * 0.55;
      const b1 = ((k + 1) / arms) * Math.PI * 2 - gapA * (r1 / r0) * 0.55;
      win +=
        `M${fx(Math.cos(a0) * r1)} ${fx(Math.sin(a0) * r1)}A${fx(r1)} ${fx(r1)} 0 0 1 ${fx(Math.cos(a1) * r1)} ${fx(Math.sin(a1) * r1)}` +
        `L${fx(Math.cos(b1) * r0)} ${fx(Math.sin(b1) * r0)}A${fx(r0)} ${fx(r0)} 0 0 0 ${fx(Math.cos(b0) * r0)} ${fx(Math.sin(b0) * r0)}Z`;
    }
    s += `<path d="${win}" style="fill:${PLATE};stroke:${tone[2]};stroke-width:${fx(Math.max(0.6, m * 0.12))};stroke-linejoin:round"/>`;
  }
  // the hub, and the steel arbor through it
  s +=
    `<circle r="${fx(Math.max(m * 1.5, rp * 0.2))}" style="fill:${tone[1]};stroke:${tone[2]};stroke-width:${fx(Math.max(0.6, m * 0.12))}"/>` +
    `<circle r="${fx(Math.max(m * 0.6, rp * 0.075))}" style="fill:#dfe7ea;stroke:#55656b;stroke-width:${fx(Math.max(0.5, m * 0.1))}"/>`;
  return s;
}

/** A screw head about (x, y), R from its middle to its edge: blued steel with a slot, turned `turn` degrees. */
const screw = (x, y, R, turn) =>
  `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(R)}" style="fill:#5f7fa8;stroke:#2c3f5c;stroke-width:${fx(Math.max(0.6, R * 0.14))}"/>` +
  `<path transform="rotate(${fx(turn)} ${fx(x)} ${fx(y)})" d="M${fx(x - R * 0.8)} ${fx(y)}h${fx(R * 1.6)}" style="stroke:#22314a;stroke-width:${fx(Math.max(0.8, R * 0.22))}"/>`;

/** A jewel bearing about (x, y), R from its middle to its edge: a ruby in a gold setting. */
const jewel = (x, y, R) =>
  `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(R)}" style="fill:#e0b85a;stroke:#9c7526;stroke-width:${fx(Math.max(0.5, R * 0.12))}"/>` +
  `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(R * 0.62)}" style="fill:#d2315a"/>` +
  `<circle cx="${fx(x - R * 0.2)}" cy="${fx(y - R * 0.22)}" r="${fx(R * 0.18)}" style="fill:#ffb3c6"/>`;

// A cuckoo's house, about (0, 0), 100 across and 116 tall: copper, brass and a
// slate roof. Its doors are pieces of their own, shut and open.
const CUCKOO_HOUSE =
  '<path d="M-34 -20L0 -48L34 -20V44H-34Z" style="fill:#96583a"/><path d="M8 -41.4L34 -20V44H8Z" style="fill:#7d4730"/>' +
  '<path d="M-28 -14.6V38H28V-14.6L0 -38Z" style="fill:none;stroke:#cf8259;stroke-width:1.6;stroke-linejoin:round"/>' +
  // the roof, its slates and its finial
  '<path d="M0 -62L50 -21L43.4 -13L0 -48.6L-43.4 -13L-50 -21Z" style="fill:#4d6f86"/><path d="M0 -62L50 -21L43.4 -13L0 -48.6Z" style="fill:#3b5870"/><path d="M-40 -23.6L-35 -17.6M-29 -32.8L-24 -26.8M-18 -42L-13 -36M-7.4 -50.8L-3 -45.4M7.4 -50.8L3 -45.4M18 -42L13 -36M29 -32.8L24 -26.8M40 -23.6L35 -17.6" style="stroke:#243a4c;stroke-opacity:.6;stroke-width:1.4;stroke-linecap:round"/>' +
  '<circle cy="-62" r="4.6" style="fill:#d6a84b"/><circle cx="-1.4" cy="-63.4" r="1.4" style="fill:#fff3cf"/>' +
  // a round window in the gable, and the arch round the doors
  '<circle cy="-27.4" r="5.6" style="fill:#d2315a;stroke:#d6a84b;stroke-width:2"/><path d="M-3 -29Q-2 -31.4 .6 -31.2" style="fill:none;stroke:#ffb3c6;stroke-width:1.3;stroke-linecap:round"/>' +
  '<path d="M-20.4 30V2A20.4 20.4 0 0 1 20.4 2V30Z" style="fill:#d6a84b"/><path d="M-16 30V2A16 16 0 0 1 16 2V30Z" style="fill:#12201e"/>' +
  // the ledge under them
  '<path d="M-40 38H40L36 48H-36Z" style="fill:#d6a84b"/><path d="M-40 38H40L38.8 41H-38.8Z" style="fill:#f1d489"/><path d="M-24 48L-20 55H20L24 48Z" style="fill:#9c7526"/><path d="M-24 30H24V33.6H-24Z" style="fill:#f1d489"/>';
const DOORS_SHUT =
  '<path d="M-16 30V2A16 16 0 0 1 -.6 -14V30Z" style="fill:#cf8259"/><path d="M16 30V2A16 16 0 0 0 .6 -14V30Z" style="fill:#b56c47"/><path d="M-12.6 26V3A12.6 12.6 0 0 1 -4 -9V26ZM12.6 26V3A12.6 12.6 0 0 0 4 -9V26Z" style="fill:none;stroke:#7d4730;stroke-width:1.3;stroke-linejoin:round"/><circle cx="-2.7" cy="10" r="1.3" style="fill:#f1d489"/><circle cx="2.7" cy="10" r="1.3" style="fill:#f1d489"/>';
const DOORS_OPEN =
  '<path d="M-16 30V2A16 16 0 0 1 16 2V30Z" style="fill:#12201e"/><path d="M-16 30V2Q-17 -4 -19 -8L-31 -4V35Z" style="fill:#cf8259"/><path d="M16 30V2Q17 -4 19 -8L31 -4V35Z" style="fill:#b56c47"/><path d="M-19 26V3L-28 4.6V30ZM19 26V3L28 4.6V30Z" style="fill:none;stroke:#7d4730;stroke-width:1.3;stroke-linejoin:round"/>';

// The cuckoo, painted wood, perched on (0, 0) and looking right, 53 long; its
// wing is a piece of its own, which flaps about (-3, -12).
const CUCKOO =
  '<path d="M-3 0L-5 6M4 0L2 6" style="stroke:#d6a84b;stroke-width:1.8;stroke-linecap:round"/>' +
  '<path d="M-13 -9L-27 -15L-28 -9.6L-24.6 -8L-26.6 -4L-12 -2.6Z" style="fill:#2f8f94"/>' +
  '<path d="M-15 -8C-15 -17 -7 -20 1 -19.6C1 -28 15 -29 16.4 -20C17 -15.6 14.6 -13 14 -9C13 -1.6 6 1.6 -2 1C-10 .6 -15 -3 -15 -8Z" style="fill:#e8604c"/>' +
  '<path d="M14 -9C13 -1.6 6 1.6 -2 1C-7 .7 -11 -1 -13.4 -3.6C-6 -2.6 4 -4 6.6 -12.6C8 -16 12.6 -16.4 15 -13.6C14.6 -12 14.2 -10.6 14 -9Z" style="fill:#fff0d2"/>' +
  '<path d="M15.4 -22.6L25.4 -21.6L15.8 -17.8Z" style="fill:#f6c955"/><path d="M15.6 -18.4L23 -16.6L14.4 -14.8Z" style="fill:#d9963a"/>' +
  '<circle cx="10.4" cy="-21" r="2.6" style="fill:#fff"/><circle cx="11" cy="-21" r="1.5" style="fill:#1a1c22"/><path d="M4 -26.6L1.4 -31.4M7.6 -27.6L6.6 -32.8" style="stroke:#e8604c;stroke-width:1.8;stroke-linecap:round"/>';
const CUCKOO_WING =
  '<path d="M4.6 -12C2 -17 -6 -17.6 -10 -12.6C-14 -8 -18 -6.6 -22 -6.6C-16 -2 -6 -2.4 0 -5.6C3 -7.2 5 -9.4 4.6 -12Z" style="fill:#3bb8b6"/><path d="M-1 -8.6Q-7 -4.6 -14 -5.2M1.4 -11.6Q-4 -8 -10.6 -8.6" style="fill:none;stroke:#1f7f84;stroke-width:1.2;stroke-linecap:round"/>';
// A note of its song, 20 x 24.
const NOTE =
  '<path d="M7.4 18.6V4.4L16.6 1.6V15.6" style="fill:none;stroke:#ffe39a;stroke-width:2.2;stroke-linejoin:round"/><path d="M7.4 4.4L16.6 1.6V5.4L7.4 8.2Z" style="fill:#ffe39a"/><ellipse cx="4.6" cy="19" rx="3.6" ry="2.7" transform="rotate(-18 4.6 19)" style="fill:#ffe39a"/><ellipse cx="13.8" cy="16" rx="3.6" ry="2.7" transform="rotate(-18 13.8 16)" style="fill:#ffe39a"/>';

/** The cuckoo's house about (x, y), `k` times its drawn size, its doors shut. */
const cuckooHouse = (x, y, k) =>
  sprite('bf-still', x - 54 * k, y - 70 * k, 108 * k, 128 * k, '-54 -70 108 128', CUCKOO_HOUSE + DOORS_SHUT);

/** The cuckoo coming out of that house on its arm and going in again, the doors standing open behind it. */
const cuckooOut = (x, y, k) =>
  sprite('bf-doors', x - 54 * k, y - 70 * k, 108 * k, 128 * k, '-54 -70 108 128', DOORS_OPEN) +
  el(
    'bf-cuckoo',
    {
      left: `${fx(x - 54 * k)}px`,
      top: `${fx(y - 70 * k)}px`,
      width: `${fx(108 * k)}px`,
      height: `${fx(128 * k)}px`,
    },
    `<svg viewBox="-54 -70 108 128"><path d="M-2 22L7 26L-2 30L7 34" style="fill:none;stroke:#cbd8da;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round"/><path d="M-14 20H16" style="stroke:#d6a84b;stroke-width:3.4;stroke-linecap:round"/><g transform="translate(0 14) scale(1.5)">${CUCKOO}</g></svg>` +
      `<svg class="bf-wing" viewBox="-54 -70 108 128"><g transform="translate(0 14) scale(1.5)">${CUCKOO_WING}</g></svg>`
  );

const SECS = 2.2; // how long a wheel takes to turn by one tooth

/**
 * Wheels that mesh, each with the one before it: the first at (x, y), and each
 * [its teeth, its metal, which way the next lies (degrees)]. A meshing wheel
 * turns the other way, faster or slower by the count of teeth, and stands a
 * half tooth round so its teeth fall in the other's gaps. Gives them back as
 * { x, y, n: its teeth, tone, rot: how it starts (degrees), rev: whether it
 * turns backwards }. free(x, y, n): whether a wheel has room there. One that has
 * none goes a bit further round the wheel before it, and the train ends at one
 * that has none anywhere.
 */
function train(x, y, pitch, list, free = () => true) {
  const out = [];
  /** Whether a wheel of `n` teeth at (cx, cy) keeps clear of the train's other wheels, but for the last. */
  const clear = (cx, cy, n) =>
    out.slice(0, -1).every((o) => Math.hypot(cx - o.x, cy - o.y) > ((o.n + n) / (Math.PI * 2) + 1.5) * pitch);
  for (const [i, [n, tone]] of list.entries()) {
    const g = { n, tone, x, y, rot: 0, rev: false };
    if (i) {
      const prev = out[i - 1];
      const d = ((prev.n + n) * pitch) / (Math.PI * 2);
      // (as it should lie, or else 6 degrees more or less, 12, and so on)
      const a = Array.from(
        { length: 55 },
        (_, k) => ((list[i - 1][2] + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 6) * Math.PI) / 180
      ).find((b) => {
        const [cx, cy] = [prev.x + Math.cos(b) * d, prev.y + Math.sin(b) * d];
        return clear(cx, cy, n) && free(cx, cy, n);
      });
      if (a === undefined) break;
      const tA = (Math.PI * 2) / prev.n;
      const tB = (Math.PI * 2) / n;
      const rotA = (prev.rot * Math.PI) / 180;
      g.x = prev.x + Math.cos(a) * d;
      g.y = prev.y + Math.sin(a) * d;
      g.rot = ((a + Math.PI - tB * (0.5 - (a - rotA) / tA)) * 180) / Math.PI;
      g.rev = !prev.rev;
    }
    out.push(g);
  }
  return out;
}

/**
 * One of those wheels (`g`: as train() gives it), turning in its place. pitch: from one tooth to
 * the next, the same as for train().
 */
function turning(g, pitch) {
  const R = (g.n * pitch) / (Math.PI * 2) + pitch * 0.6;
  return sprite(
    g.rev ? 'bg-spin-rev bf-gear' : 'bg-spin bf-gear',
    g.x - R,
    g.y - R,
    R * 2,
    R * 2,
    `${fx(-R)} ${fx(-R)} ${fx(R * 2)} ${fx(R * 2)}`,
    `<g transform="rotate(${fx(g.rot)})">${gear(g.n, pitch, g.tone)}</g>`,
    { '--d': `${fx(g.n * SECS)}s` }
  );
}

/** A pendulum hung from (x, y), slow and heavy: `len` px down to the middle of its bob, which is about `bob` px out from there to its edge, on a rod `thick` px wide. */
const pendulum = (x, y, len, bob, thick) =>
  sprite(
    'bf-pendulum',
    x - bob,
    y,
    bob * 2,
    len + bob,
    `${fx(-bob)} 0 ${fx(bob * 2)} ${fx(len + bob)}`,
    `<path d="M0 0V${fx(len)}" style="stroke:#8b6d2c;stroke-width:${fx(Math.max(2, thick))}"/>` +
      `<circle cy="${fx(len)}" r="${fx(bob * 0.86)}" style="fill:#b8903c;stroke:#8b6d2c;stroke-width:${fx(bob * 0.073)}"/>` +
      `<circle cy="${fx(len)}" r="${fx(bob * 0.6)}" style="fill:none;stroke:#d9bb6c;stroke-opacity:.7;stroke-width:${fx(bob * 0.055)}"/>` +
      `<circle cx="${fx(-bob * 0.26)}" cy="${fx(len - bob * 0.3)}" r="${fx(bob * 0.14)}" style="fill:#f1dc9c;fill-opacity:.55"/>`,
    { '--d': '2.6s' }
  );

/** The escapement of a clock about (ex, ey): the escape wheel, `er` px out to its teeth, let go one tooth at a time by the anchor rocking over it. */
function escapement(ex, ey, er) {
  let h = '';
  const teeth = 15;
  let d = '';
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    const b = a + (Math.PI * 2) / teeth;
    // a tooth leaning forward, like a wave
    d += `${i ? 'L' : 'M'}${fx(Math.cos(a) * er * 0.72)} ${fx(Math.sin(a) * er * 0.72)}L${fx(Math.cos(a + 0.28) * er)} ${fx(Math.sin(a + 0.28) * er)}L${fx(Math.cos(b - 0.06) * er * 0.72)} ${fx(Math.sin(b - 0.06) * er * 0.72)}`;
  }
  h += sprite(
    'bf-escape',
    ex - er,
    ey - er,
    er * 2,
    er * 2,
    `${fx(-er)} ${fx(-er)} ${fx(er * 2)} ${fx(er * 2)}`,
    `<path d="${d}Z" style="fill:${STEEL[0]};stroke:${STEEL[2]};stroke-width:${fx(Math.max(0.6, er * 0.02))};stroke-linejoin:round"/>` +
      `<circle r="${fx(er * 0.5)}" style="fill:${PLATE};stroke:${STEEL[2]};stroke-width:${fx(er * 0.03)}"/>` +
      `<path d="M${fx(-er * 0.5)} 0H${fx(er * 0.5)}M0 ${fx(-er * 0.5)}V${fx(er * 0.5)}" style="stroke:${STEEL[0]};stroke-width:${fx(er * 0.09)}"/>` +
      `<circle r="${fx(er * 0.12)}" style="fill:#dfe7ea;stroke:#55656b;stroke-width:${fx(er * 0.02)}"/>`,
    { '--d': `${teeth * 1.3}s` }
  );
  // the anchor, astride the top of the wheel
  const ah = er * 1.3;
  h += sprite(
    'bf-anchor',
    ex - er * 1.1,
    ey - er * 1.75,
    er * 2.2,
    ah,
    `${fx(-er * 1.1)} ${fx(-ah * 0.5)} ${fx(er * 2.2)} ${fx(ah)}`,
    `<path d="M${fx(-er * 0.95)} ${fx(ah * 0.42)}L${fx(-er * 0.8)} ${fx(ah * 0.02)}Q0 ${fx(-ah * 0.36)} ${fx(er * 0.8)} ${fx(ah * 0.02)}L${fx(er * 0.95)} ${fx(ah * 0.42)}L${fx(er * 0.68)} ${fx(ah * 0.36)}L${fx(er * 0.6)} ${fx(ah * 0.12)}Q0 ${fx(-ah * 0.12)} ${fx(-er * 0.6)} ${fx(ah * 0.12)}L${fx(-er * 0.68)} ${fx(ah * 0.36)}Z" style="fill:${BRASS[0]};stroke:${BRASS[2]};stroke-width:${fx(Math.max(0.6, er * 0.025))};stroke-linejoin:round"/>` +
      `<circle cy="${fx(-ah * 0.1)}" r="${fx(er * 0.13)}" style="fill:#d2315a;stroke:#9c7526;stroke-width:${fx(er * 0.03)}"/>`,
    { 'transform-origin': `50% ${fx(((ah * 0.4) / ah) * 100)}%`, '--d': '1.3s' }
  );
  return h;
}

/** A balance wheel about (bx, by), `br` px out to its rim, swinging on its hairspring. */
function balance(bx, by, br) {
  let h = '';
  // the spring, coiled at its middle: twelve curves to a turn, each bent
  // towards a point a little outside it
  let spring = `M${fx(br * 0.1)} 0`;
  for (let i = 1; i <= 54; i++) {
    /** A point of the spring, `n` curves along it and `out` times as far from the middle. */
    const at = (n, out) => {
      const a = (n / 12) * Math.PI * 2;
      const rad = br * (0.1 + (n / 54) * 0.42) * out;
      return `${fx(Math.cos(a) * rad)} ${fx(Math.sin(a) * rad)}`;
    };
    spring += `Q${at(i - 0.5, 1 / Math.cos(Math.PI / 12))} ${at(i, 1)}`;
  }
  // the wheel: a rim on three arms
  h += sprite(
    'bf-balance',
    bx - br,
    by - br,
    br * 2,
    br * 2,
    `${fx(-br)} ${fx(-br)} ${fx(br * 2)} ${fx(br * 2)}`,
    `<circle r="${fx(br * 0.9)}" style="fill:none;stroke:${BRASS[0]};stroke-width:${fx(br * 0.11)}"/>` +
      `<circle r="${fx(br * 0.955)}" style="fill:none;stroke:${BRASS[2]};stroke-width:${fx(Math.max(0.6, br * 0.012))}"/>` +
      [0, 120, 240]
        .map(
          (a) =>
            `<path transform="rotate(${a})" d="M0 0V${fx(-br * 0.86)}" style="stroke:${BRASS[0]};stroke-width:${fx(br * 0.07)}"/>`
        )
        .join('') +
      [30, 90, 150, 210, 270, 330]
        .map(
          (a) =>
            `<circle transform="rotate(${a})" cy="${fx(-br * 0.9)}" r="${fx(br * 0.05)}" style="fill:${BRASS[1]};stroke:${BRASS[2]};stroke-width:.6"/>`
        )
        .join('') +
      `<circle r="${fx(br * 0.09)}" style="fill:#d2315a;stroke:#9c7526;stroke-width:${fx(br * 0.02)}"/>`,
    { '--d': '1.3s' }
  );
  h += sprite(
    'bf-spring',
    bx - br * 0.56,
    by - br * 0.56,
    br * 1.12,
    br * 1.12,
    `${fx(-br * 0.56)} ${fx(-br * 0.56)} ${fx(br * 1.12)} ${fx(br * 1.12)}`,
    `<path d="${spring}" style="fill:none;stroke:#7fa6d9;stroke-width:${fx(Math.max(0.8, br * 0.016))}"/>`,
    { '--d': '1.3s' }
  );
  return h;
}

/** A dial about (dx, dy), `dr` px out to its rim, at a little after ten: the seconds hand ticks round it, the others creep. */
function dial(dx, dy, dr) {
  let h = '';
  let marks = '';
  for (let i = 0; i < 60; i++) {
    const five = i % 5 === 0;
    marks += `<path transform="rotate(${i * 6})" d="M0 ${fx(-dr * 0.8)}V${fx(-dr * (five ? 0.66 : 0.74))}" style="stroke:${five ? BRASS[1] : BRASS[2]};stroke-width:${fx(Math.max(0.8, dr * (five ? 0.03 : 0.014)))}"/>`;
  }
  h += sprite(
    'bf-still',
    dx - dr,
    dy - dr,
    dr * 2,
    dr * 2,
    `${fx(-dr)} ${fx(-dr)} ${fx(dr * 2)} ${fx(dr * 2)}`,
    `<circle r="${fx(dr * 0.94)}" style="fill:#16302d;stroke:${BRASS[0]};stroke-width:${fx(dr * 0.09)}"/>` +
      `<circle r="${fx(dr * 0.985)}" style="fill:none;stroke:${BRASS[2]};stroke-width:${fx(Math.max(0.6, dr * 0.014))}"/>` +
      marks
  );
  // one of its hands: `len` of the dial's radius long and `w` of
  // it thick, turning once every `secs` seconds from `from` degrees (`cls` is
  // the kind of turning: smooth, or in ticks). It's drawn at `from` already, so
  // the clock tells a time when nothing moves, too.
  const hand = (cls, len, w, colour, secs, from) =>
    sprite(
      cls,
      dx - dr,
      dy - dr,
      dr * 2,
      dr * 2,
      `${fx(-dr)} ${fx(-dr)} ${fx(dr * 2)} ${fx(dr * 2)}`,
      `<path transform="rotate(${from})" d="M0 ${fx(dr * 0.16)}V${fx(-dr * len)}" style="stroke:${colour};stroke-width:${fx(Math.max(1, dr * w))};stroke-linecap:round"/><circle r="${fx(dr * 0.06)}" style="fill:${colour}"/>`,
      { '--d': `${secs}s` }
    );
  h +=
    hand('bg-spin bf-hand', 0.4, 0.075, BRASS[1], 9360, 305) +
    hand('bg-spin bf-hand', 0.6, 0.05, BRASS[1], 780, 60) +
    hand('bf-second', 0.72, 0.022, '#e8785a', 78, 210);
  return h;
}

/** Clockwork: the works of a great clock: brass wheels turning each other, the escapement ticking, a balance swinging, a pendulum, and a cuckoo's house. */
function clockwork(r) {
  const { W, H, wide } = view();
  // (how big everything is goes by the window's shorter side, and in one that's nearly square it's
  // smaller, or there'd be no room for it all)
  const M = Math.min(W, H, (wide ? W : H) / 1.5);
  const pitch = M * 0.03; // from one tooth to the next, on every wheel
  /** Where the teeth of a wheel of `n` teeth meet another wheel's: how far out from its middle. */
  const rp = (n) => (n * pitch) / (Math.PI * 2);

  // ---- the plate: engine-turned circles, bridges screwed down over it ----
  let art = '';
  {
    let rings = '';
    const spots = [
      [W * 0.5, H * 0.46, M * 0.62],
      [W * 0.1, H * 0.2, M * 0.4],
      [W * 0.92, H * 0.78, M * 0.44],
    ];
    spots.forEach(([x, y, R]) => {
      for (let k = 1; k <= 9; k++) rings += `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx((R * k) / 9)}"/>`;
    });
    art += `<g style="fill:none;stroke:#2c4d49;stroke-width:1.2">${rings}</g>`;
    // straight graining across it, very faint
    let grain = '';
    for (let i = 0; i < 40; i++) {
      const y = r() * H;
      grain += `M${fx(r() * W)} ${fx(y)}h${fx(M * between(r, 0.1, 0.5))}`;
    }
    art += `<path d="${grain}" style="stroke:#284742;stroke-width:1"/>`;
  }

  // ---- where the rest goes: the small dial, the escapement with the balance wheel beside it, and the pendulum ----
  const er = M * 0.085;
  const br = M * 0.12;
  const dr = M * 0.13;
  const [dx, dy] = wide ? [W * 0.17, Math.max(M * 0.3, H * 0.3)] : [W * 0.22, Math.max(M * 0.3, H * 0.19)];
  const [ex, ey] = wide
    ? [W * 0.5, Math.max(M * 0.3, H * 0.3)]
    : [W * 0.24, Math.max(H * 0.4, dy + dr + er * 1.8)];
  const [bx, by] = [ex + er + br * 1.02, ey - er * 1.3];
  const px = W * (wide ? 0.36 : 0.5);
  const len = wide ? H * 0.46 : Math.min(H * 0.6, M * 1.05); // (the pendulum's)
  /** Where the pendulum is `a` radians into its swing, `k` of the way down it. */
  const swung = (a, k) => [px + Math.sin(a) * len * k, Math.cos(a) * len * k - M * 0.04];
  // what the wheels keep clear of: [x, y, how far round it]
  const others = [
    [ex, ey, er * 1.25],
    [bx, by, br],
    [dx, dy, dr],
    ...[-0.19, -0.1, 0, 0.1, 0.19].map((a) => [...swung(a, 1), M * 0.1]),
  ];

  // ---- the trains of wheels ----
  const wheels = [];
  /** Whether a wheel of `n` teeth at (x, y) touches nothing, and its middle can be seen. */
  const free = (x, y, n) =>
    x > M * 0.05 &&
    x < W - M * 0.05 &&
    y > M * 0.05 &&
    y < H - M * 0.05 &&
    others.every(([ox, oy, R]) => Math.hypot(x - ox, y - oy) > R + rp(n) + pitch) &&
    wheels.every((g) => Math.hypot(x - g.x, y - g.y) > rp(g.n) + rp(n) + pitch * 1.6);
  /** Add a train of wheels, the first at (x, y), or a bit to one side of that if there's something there. */
  const add = (x, y, list) => {
    const step = [0, 1, -1, 2, -2, 3, -3, 4, -4].find((k) => free(x + k * M * 0.06, y, list[0][0]));
    if (step !== undefined) wheels.push(...train(x + step * M * 0.06, y, pitch, list, free));
  };
  if (wide) {
    add(W * 0.1, H - M * 0.18, [
      [44, BRASS, -38],
      [18, STEEL, 12],
      [30, COPPER, -60],
      [12, STEEL, 0],
    ]);
    add(W - M * 0.14, M * 0.26, [
      [38, COPPER, 150],
      [16, STEEL, 100],
      [26, BRASS, 170],
      [12, STEEL, 0],
    ]);
    add(W * 0.52, H - M * 0.1, [
      [28, BRONZE, 10],
      [14, STEEL, -30],
      [22, BRASS, 0],
    ]);
  } else {
    add(W * 0.12, H - M * 0.2, [
      [44, BRASS, -42],
      [18, STEEL, 8],
      [28, COPPER, -75],
      [12, STEEL, 0],
    ]);
    add(W - M * 0.1, Math.max(M * 0.34, H * 0.2), [
      [36, COPPER, 155],
      [16, STEEL, 95],
      [24, BRASS, 0],
    ]);
    add(W * 0.86, H * 0.62, [
      [26, BRONZE, 200],
      [13, STEEL, 0],
    ]);
  }
  layout.wheels = wheels.map((g) => [g.x, g.y, rp(g.n)]);
  // what's there: [x, y, how far round it]
  const taken = [
    ...layout.wheels.map(([x, y, R]) => [x, y, R + pitch * 0.7]),
    [ex, ey, er * 1.5],
    [bx, by, br],
    [dx, dy, dr],
  ];
  // (and the pendulum: its bob and its rod, hanging still and at each end of its swing)
  for (const a of [-0.19, 0, 0.19])
    for (const [k, R] of [[1, 0.1], ...[0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.2, 0.1].map((k) => [k, 0.01])])
      taken.push([...swung(a, k), R * M]);
  // the cuckoo's house goes in the roomiest spot left: [x, y, how big]
  {
    let best = [0, 0, -Infinity];
    const [y0, y1] = wide ? [0.4, 0.8] : [0.5, 0.57];
    for (let i = 0; i <= 40; i++)
      for (let k = 0; k <= 12; k++) {
        const [x, y] = [W * (0.14 + (i / 40) * 0.72), H * (y0 + (k / 12) * (y1 - y0))];
        const room = Math.min(...taken.map(([tx, ty, R]) => Math.hypot(x - tx, y - ty) - R), x, W - x);
        if (room > best[2]) best = [x, y, room];
      }
    const [x, y, room] = best;
    layout.house = [x, y, Math.min(M * 0.0021, Math.max(M * 0.0013, room / 66))];
  }
  const [hx, hy, hk] = layout.house;
  taken.push([hx, hy, hk * 66]); // (the screws and jewels keep clear of it all)
  // a bridge under each train: a bar of darker brass from the first arbor to the last, screwed at the ends
  {
    let bars = '';
    let bits = '';
    let from = 0;
    wheels.forEach((g, i) => {
      const last = i + 1 === wheels.length || wheels[i + 1].rev === false;
      if (!last) return;
      const a = wheels[from];
      bars += `<path d="M${fx(a.x)} ${fx(a.y)}L${fx(g.x)} ${fx(g.y)}" style="stroke:#3f5a45;stroke-width:${fx(M * 0.07)};stroke-linecap:round"/>`;
      bars += `<path d="M${fx(a.x)} ${fx(a.y)}L${fx(g.x)} ${fx(g.y)}" style="stroke:#4c6a52;stroke-width:${fx(M * 0.05)};stroke-linecap:round"/>`;
      from = i + 1;
    });
    for (let i = 0; i < Math.round(8 + W / (M * 0.2)); i++) {
      let [x, y] = [0, 0];
      for (let k = 0; k < 40; k++) {
        [x, y] = [between(r, 0.03, 0.97) * W, between(r, 0.03, 0.97) * H];
        if (!taken.some(([tx, ty, R]) => Math.hypot(x - tx, y - ty) < R + M * 0.03)) break;
      }
      taken.push([x, y, M * 0.06]);
      bits +=
        i % 3
          ? screw(x, y, M * between(r, 0.011, 0.016), r() * 180)
          : jewel(x, y, M * between(r, 0.012, 0.017));
    }
    art += bars + bits;
  }

  // ---- now the layers, back to front ----
  let h = el('bg-glow', { background: `radial-gradient(ellipse at 50% 40%, #2a4d48, ${PLATE} 75%)` });
  h += screen(art);
  h += pendulum(px, -M * 0.04, len, M * 0.11, M * 0.012); // (behind the wheels)
  wheels.forEach((g) => (h += turning(g, pitch)));
  h += escapement(ex, ey, er) + balance(bx, by, br) + dial(dx, dy, dr);
  h += cuckooHouse(hx, hy, hk);
  // light catching the brass here and there
  for (let i = 0; i < 6; i++) {
    const g = wheels[(i * 3) % wheels.length];
    const s = between(r, 0.8, 1.4);
    const a = r() * Math.PI * 2;
    h += el('bg-shape bg-twinkle', {
      left: `${fx(g.x + Math.cos(a) * rp(g.n) * 0.7)}px`,
      top: `${fx(g.y + Math.sin(a) * rp(g.n) * 0.7)}px`,
      width: `${fx(s)}vmin`,
      height: `${fx(s)}vmin`,
      'border-radius': '50%',
      background: 'radial-gradient(closest-side, #fff7d6, transparent)',
      '--d': `${fx(between(r, 3, 6))}s`,
      '--delay': `${fx(-r() * 6)}s`,
    });
  }
  return h;
}

/**
 * Win: the works run away: every wheel whirs and flashes, sparks fly where their
 * teeth meet, and the cuckoo comes out of its house and sings.
 */
function clockworkWin(r, W, H) {
  const M = Math.min(W, H);
  const at = layout.wheels;
  let h = '';
  // a flash from each wheel's middle, one after another
  at.forEach(([x, y, R], i) => {
    const size = R * 3;
    for (let k = 0; k < 2; k++)
      h += el('bf-gleam', {
        left: `${fx(x - size / 2)}px`,
        top: `${fx(y - size / 2)}px`,
        width: `${fx(size)}px`,
        height: `${fx(size)}px`,
        background:
          'radial-gradient(closest-side, rgba(255, 246, 208, .9), rgba(255, 214, 120, .45) 30%, rgba(255, 190, 90, .12) 68%, transparent)',
        '--t': `${fx(0.1 + i * 0.13 + k * 1.7)}s`,
      });
  });
  // sparks thrown off the rims: each spray is one piece
  at.slice(0, 9).forEach(([x, y, R], i) => {
    const bits = [];
    const a0 = r() * Math.PI * 2;
    for (let k = 0; k < 14; k++) {
      const a = a0 + between(r, -0.7, 0.7);
      const d = R * between(r, 1.1, 2.6);
      bits.push([
        Math.cos(a) * d - Math.cos(a0) * R,
        Math.sin(a) * d - Math.sin(a0) * R,
        M * between(r, 0.012, 0.03),
        dot('#fffbe0', pick(r, ['255, 214, 110', '255, 170, 90'])),
      ]);
    }
    h += cluster('bf-sparks', x + Math.cos(a0) * R, y + Math.sin(a0) * R, bits, {
      '--turn': deg(between(r, -50, 50)),
      '--d': `${fx(between(r, 1.1, 1.7))}s`,
      '--t': `${fx(0.2 + (i % 5) * 0.45 + r() * 0.3)}s`,
    });
  });
  // the cuckoo comes out, singing
  const [x, y, k] = layout.house;
  h += cuckooOut(x, y, k);
  for (let i = 0; i < 6; i++) {
    const s = M * between(r, 0.055, 0.08);
    h += sprite('bf-note', x + 30 * k - s / 2, y - 12 * k - s / 2, s, s * 1.2, '0 0 20 24', NOTE, {
      '--dx': `${fx(M * between(r, 0.02, 0.3))}px`,
      '--dy': `${fx(-M * between(r, 0.22, 0.44))}px`,
      '--r1': deg(between(r, -24, 24)),
      '--t': `${fx(0.75 + i * 0.38)}s`,
    });
  }
  return h;
}

// ======================================================================
// Fireworks
// ======================================================================

// A shell's colours: its stars, their bright hearts, and the same as "r, g, b" for its glow.
const SHELLS = {
  rose: { star: '#ff5d73', heart: '#ffd9de', rgb: '255, 93, 115' },
  gold: { star: '#ffc552', heart: '#fff4cf', rgb: '255, 203, 96' },
  ice: { star: '#5fd9ff', heart: '#e6fbff', rgb: '105, 222, 255' },
  violet: { star: '#ab84ff', heart: '#efe6ff', rgb: '176, 140, 255' },
  mint: { star: '#69eb99', heart: '#e6ffee', rgb: '118, 238, 160' },
  amber: { star: '#ff8f3f', heart: '#ffe9d4', rgb: '255, 148, 72' },
};

/** The gradients that shells' trails are painted with, one for each colour: nothing at the middle, brightest at the ends. */
const shellPaint = () =>
  Object.entries(SHELLS)
    .map(
      ([name, { star, heart }]) =>
        `<radialGradient id="bf-fire-${name}" cx="0" cy="0" r="100" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${heart}" stop-opacity=".7"/><stop offset=".16" stop-color="${star}" stop-opacity=".12"/><stop offset=".55" stop-color="${star}" stop-opacity=".62"/><stop offset=".92" stop-color="${heart}"/></radialGradient>`
    )
    .join('');

// The kinds of shell there are.
const SHELL_KINDS = ['ball', 'aster', 'ringed', 'willow', 'palm', 'heart', 'crackle', 'daisy'];

/**
 * A shell burst, drawn in a box from -100 to 100 each way, in one of SHELLS'
 * colours (its page needs shellPaint). kind: 'ball', a round ball of stars;
 * 'aster', a ball of long fine trails; 'ringed', a ball with a ring round it;
 * 'willow', long gold trails drooping; 'palm', a few thick ones with feathered
 * ends; 'heart'; 'crackle', trails that split at their ends; 'daisy', a ball
 * of twinkling stars.
 */
function burst(r, kind, name) {
  const { star, heart } = SHELLS[name];
  let trails = '';
  let stars = '';
  const glows = ['', '']; // (faint and wide, and closer in)
  let extra = '';
  /** A star at (x, y), `q` in radius, and the glow round it. */
  const light = (x, y, q) => {
    stars += oval(x, y, q, q);
    glows[0] += oval(x, y, q * 2.7, q * 2.7);
    glows[1] += oval(x, y, q * 1.7, q * 1.7);
  };
  /** A trail from (x0, y0) to its star at (x1, y1), `w` wide there and nothing at the start, bending down by `sag`. */
  const trail = (x0, y0, x1, y1, w, sag = 0) => {
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    const [nx, ny] = [(-(y1 - y0) / len) * w, ((x1 - x0) / len) * w];
    const [mx, my] = [(x0 + x1) / 2, (y0 + y1) / 2 - sag];
    trails += `M${fx(x0)} ${fx(y0)}Q${fx(mx + nx * 0.5)} ${fx(my + ny * 0.5)} ${fx(x1 + nx)} ${fx(y1 + ny)}L${fx(x1 - nx)} ${fx(y1 - ny)}Q${fx(mx - nx * 0.5)} ${fx(my - ny * 0.5)} ${fx(x0)} ${fx(y0)}Z`;
  };
  /** n directions spread evenly over a ball, as seen from the side: each(x, y, q), from -1 to 1 and q how far from the middle. */
  const ball = (n, each) => {
    for (let i = 0; i < n; i++) {
      const z = 1 - (2 * (i + 0.5)) / n;
      const q = Math.sqrt(1 - z * z) * between(r, 0.93, 1.02);
      const a = i * 2.39996 + between(r, -0.12, 0.12);
      each(Math.cos(a) * q, Math.sin(a) * q, q);
    }
  };
  if (kind === 'ball') {
    ball(74, (x, y, q) => {
      trail(x * 48, y * 48, x * 92, y * 92 + q * 3, 0.5 + q * 0.8, 2);
      light(x * 92, y * 92 + q * 3, 0.9 + q * 1.1);
    });
    ball(24, (x, y) => (extra += oval(x * 40, y * 40, 1.5, 1.5)));
  } else if (kind === 'aster') {
    ball(118, (x, y, q) => {
      const far = between(r, 78, 95);
      trail(x * 10, y * 10, x * far, y * far + q * 6, 0.35 + q * 0.45, 3);
      if (q > 0.5) light(x * far, y * far + q * 6, 0.8 + q * 0.4);
    });
  } else if (kind === 'ringed') {
    ball(46, (x, y, q) => {
      trail(x * 22, y * 22, x * 52, y * 52, 0.4 + q * 0.7);
      light(x * 52, y * 52, 0.9 + q);
    });
    for (let i = 0; i < 34; i++) {
      const a = (i / 34) * Math.PI * 2;
      const [x, y] = [Math.cos(a) * 94, Math.sin(a) * 25];
      const [rx, ry] = [x * 0.95 - y * 0.32, x * 0.32 + y * 0.95];
      extra += oval(rx, ry, 1.9, 1.9);
      trail(rx * 0.86, ry * 0.86, rx, ry, 0.9);
    }
  } else if (kind === 'willow') {
    ball(56, (x, y, q) => {
      const [x1, y1] = [x * 86, y * 46 + 24 + q * 24];
      trail(x * 6, y * 6, x1, y1, 0.8, 26 + q * 12);
      light(x1, y1, 1.1);
      // glitter shed on the way down
      for (const t of [0.62, 0.8])
        extra += oval(x1 * t + between(r, -3, 3), y1 * t * t - (1 - t) * 20 + between(r, -2, 6), 0.8, 0.8);
    });
  } else if (kind === 'palm') {
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2 + 0.2;
      const far = between(r, 70, 84);
      const [x, y] = [Math.cos(a) * far, Math.sin(a) * far * 0.9 + 10];
      trail(Math.cos(a) * 5, Math.sin(a) * 5, x, y, 2.4, 12);
      for (const turn of [-0.62, -0.3, 0, 0.3, 0.62]) {
        const b = Math.atan2(y - 4, x) + turn;
        const out = between(r, 13, 19) * (1 - Math.abs(turn) * 0.3);
        trail(x, y, x + Math.cos(b) * out, y + Math.sin(b) * out + 3, 0.8);
        light(x + Math.cos(b) * out, y + Math.sin(b) * out + 3, 1);
      }
      light(x, y, 2);
    }
  } else if (kind === 'heart') {
    for (const [size, n, q] of [
      [5.4, 42, 1.9],
      [3.1, 24, 1.3],
    ])
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const x = 16 * Math.sin(a) ** 3 * size;
        const y =
          -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * size - 6;
        light(x, y, q);
        if (q > 1.5) trail(x * 0.74, y * 0.74, x, y, 1);
      }
  } else if (kind === 'crackle') {
    ball(17, (x, y, q) => {
      const [x1, y1] = [x * 73, y * 73];
      trail(x * 8, y * 8, x1, y1, 0.9 + q * 0.5, 3);
      const turn = r() * Math.PI;
      for (let k = 0; k < 6; k++) {
        const b = turn + (k * Math.PI) / 3;
        const [x2, y2] = [x1 + Math.cos(b) * 19, y1 + Math.sin(b) * 19 + 2];
        trail(x1, y1, x2, y2, 0.8);
        light(x2, y2, 1.1);
      }
    });
  } else {
    ball(40, (x, y, q) => {
      const k = 0.35 + q * 0.4;
      glows[0] += oval(x * 90, y * 90, k * 6.5, k * 6.5);
      glows[1] += oval(x * 90, y * 90, k * 4, k * 4);
      extra += `M${fx(x * 90)} ${fx(y * 90 - 10 * k)}Q${fx(x * 90 + 0.9 * k)} ${fx(y * 90 - 0.9 * k)} ${fx(x * 90 + 10 * k)} ${fx(y * 90)}Q${fx(x * 90 + 0.9 * k)} ${fx(y * 90 + 0.9 * k)} ${fx(x * 90)} ${fx(y * 90 + 10 * k)}Q${fx(x * 90 - 0.9 * k)} ${fx(y * 90 + 0.9 * k)} ${fx(x * 90 - 10 * k)} ${fx(y * 90)}Q${fx(x * 90 - 0.9 * k)} ${fx(y * 90 - 0.9 * k)} ${fx(x * 90)} ${fx(y * 90 - 10 * k)}Z`;
      if (q > 0.55) trail(x * 30, y * 30, x * 84, y * 84, 0.6);
    });
  }
  return (
    `<path d="${trails}" style="fill:url(#bf-fire-${name})"/><path d="${glows[0]}" style="fill:${star};fill-opacity:.16"/><path d="${glows[1]}" style="fill:${star};fill-opacity:.3"/><path d="${stars}" style="fill:${heart}"/>` +
    (extra ? `<path d="${extra}" style="fill:${kind === 'ringed' ? '#fff6d8' : heart}"/>` : '') +
    `<circle r="7" style="fill:${star};fill-opacity:.14"/><circle r="2.500" style="fill:${heart};fill-opacity:.55"/>`
  );
}

/** What a shell's light does on the water, w x h px: broken into glints, long and thin, fewer the nearer they come. */
function waterGlints(r, w, h, name) {
  const lots = ['', ''];
  for (let i = 0; i < 17; i++) {
    const t = (i + 0.5) / 17;
    const spread = w * (0.2 + 0.28 * Math.sin(Math.PI * Math.min(1, t + 0.25)));
    for (let k = r() < 0.6 ? 2 : 1; k > 0; k--) {
      const len = w * between(r, 0.12, 0.36) * (0.6 + t * 0.6);
      const x = w / 2 + between(r, -1, 1) * spread - len / 2;
      const [y, q] = [h * t ** 1.25, 0.7 + h * 0.012 * (0.4 + t)];
      lots[t < 0.5 ? 0 : 1] +=
        `M${fx(x)} ${fx(y)}q${fx(len / 2)} ${fx(-q)} ${fx(len)} 0q${fx(-len / 2)} ${fx(q)} ${fx(-len)} 0Z`;
    }
  }
  const { star, heart } = SHELLS[name];
  return `<svg viewBox="0 0 ${fx(w)} ${fx(h)}"><path d="${lots[0]}" style="fill:${heart};fill-opacity:.5"/><path d="${lots[1]}" style="fill:${star};fill-opacity:.42"/></svg>`;
}

/**
 * One building of the city as path data, standing on (x, base), w wide and h
 * high: { shape, lit: [warm windows, cool windows], crown: a line along its
 * top for a sign of light, tip: the top of its mast, if it has one }.
 */
function cityBlock(r, x, base, w, h, M) {
  const top = base - h;
  const tall = h > M * 0.17;
  const kind = tall
    ? pick(r, ['steps', 'spire', 'slant', 'crown', 'steps'])
    : pick(r, ['flat', 'flat', 'tank', 'slant', 'dome']);
  let shape = '';
  let crown = '';
  let tip = null;
  /** A plain box of it: from x + a to x + b, `up` px above the building's top down to the ground. */
  const part = (a, b, up) => `M${fx(x + a)} ${fx(base)}V${fx(top - up)}H${fx(x + b)}V${fx(base)}Z`;
  const [q, mid] = [M * 0.01, x + w / 2];
  if (kind === 'steps') {
    shape =
      part(0, w, -h * 0.2) +
      part(w * 0.14, w * 0.86, -h * 0.08) +
      part(w * 0.28, w * 0.72, 0) +
      `M${fx(mid - q * 0.12)} ${fx(top)}V${fx(top - q * 4)}H${fx(mid + q * 0.12)}V${fx(top)}Z`;
    tip = [mid, top - q * 4];
    crown = `M${fx(x + w * 0.28)} ${fx(top)}H${fx(x + w * 0.72)}`;
  } else if (kind === 'spire') {
    shape = `${part(0, w, -h * 0.12)}M${fx(x)} ${fx(top + h * 0.12)}L${fx(x + w * 0.34)} ${fx(top)}H${fx(x + w * 0.66)}L${fx(x + w)} ${fx(top + h * 0.12)}ZM${fx(mid - q * 0.4)} ${fx(top)}L${fx(mid)} ${fx(top - q * 7)}L${fx(mid + q * 0.4)} ${fx(top)}Z`;
    tip = [mid, top - q * 7];
  } else if (kind === 'slant') {
    shape = `M${fx(x)} ${fx(base)}V${fx(top + w * 0.35)}L${fx(x + w)} ${fx(top)}V${fx(base)}Z`;
    crown = `M${fx(x)} ${fx(top + w * 0.35)}L${fx(x + w)} ${fx(top)}`;
  } else if (kind === 'crown') {
    shape = `${part(0, w, 0)}${part(w * 0.1, w * 0.2, q)}${part(w * 0.8, w * 0.9, q)}${part(w * 0.36, w * 0.64, q * 1.6)}`;
    crown = `M${fx(x)} ${fx(top + q * 0.5)}H${fx(x + w)}`;
  } else if (kind === 'dome') {
    shape = `${part(0, w, -w * 0.16)}M${fx(x + w * 0.12)} ${fx(top + w * 0.17)}A${fx(w * 0.38)} ${fx(w * 0.4)} 0 0 1 ${fx(x + w * 0.88)} ${fx(top + w * 0.17)}Z`;
  } else {
    shape = part(0, w, 0);
    if (kind === 'tank')
      shape += `M${fx(x + w * 0.56)} ${fx(top)}V${fx(top - q * 1.1)}H${fx(x + w * 0.6)}V${fx(top)}ZM${fx(x + w * 0.8)} ${fx(top)}V${fx(top - q * 1.1)}H${fx(x + w * 0.84)}V${fx(top)}ZM${fx(x + w * 0.52)} ${fx(top - q)}V${fx(top - q * 2.7)}L${fx(x + w * 0.7)} ${fx(top - q * 3.5)}L${fx(x + w * 0.88)} ${fx(top - q * 2.7)}V${fx(top - q)}Z`;
    else shape += part(w * 0.14, w * 0.44, q * 0.9);
  }
  // its windows, a style and a share of them lit for each building
  const lit = ['', ''];
  const cool = r() < 0.3 ? 1 : 0;
  const share = between(r, 0.22, 0.6);
  const [ww, wh, gx, gy] = pick(r, [
    [0.0055, 0.0075, 0.0125, 0.0165],
    [0.0075, 0.0045, 0.0135, 0.0125],
    [0.0045, 0.0045, 0.0095, 0.0115],
  ]).map((v) => v * M);
  const across = Math.max(1, Math.floor((w * 0.8 + gx - ww) / gx));
  const x0 = x + (w - across * gx + (gx - ww)) / 2;
  for (let y = top + h * (tall ? 0.24 : 0) + M * 0.02; y < base - M * 0.02; y += gy) {
    const floor = r() < 0.12 ? 0.95 : share; // (now and then a whole floor is lit)
    for (let k = 0; k < across; k++)
      if (r() < floor)
        lit[r() < 0.12 ? 1 - cool : cool] += `M${fx(x0 + k * gx)} ${fx(y)}h${fx(ww)}v${fx(wh)}h${fx(-ww)}Z`;
  }
  return { shape, lit, crown, tip };
}

/** A city's skyline from x0 to x1, standing on `base`: { shape, warm, cool, crowns, tips } (see cityBlock). high: how tall it is, 1 for the nearest. */
function skyline(r, x0, x1, base, M, high = 1) {
  const all = { shape: '', warm: '', cool: '', crowns: [], tips: [] };
  let since = 2; // (buildings since the last tower)
  for (let x = x0; x < x1; since++) {
    const w = M * between(r, 0.045, 0.09);
    const tower = since > 1 && r() < 0.42;
    if (tower) since = -1;
    const b = cityBlock(
      r,
      x,
      base,
      w,
      M * high * (tower ? between(r, 0.19, 0.33) : between(r, 0.06, 0.15)),
      M
    );
    all.shape += b.shape;
    all.warm += b.lit[0];
    all.cool += b.lit[1];
    if (b.crown) all.crowns.push(b.crown);
    if (b.tip) all.tips.push(b.tip);
    x += w * between(r, 1, 1.16);
  }
  return all;
}

/** A suspension bridge from x0 to x1 with its deck at y, strung with lamps: `n` towers, each `up` px above the deck; down: how far below the deck the towers stand. */
function lampBridge(x0, x1, y, n, up, down) {
  const span = (x1 - x0) / n;
  const q = up * 0.045;
  let steel = '';
  let ropes = '';
  let cable = '';
  let lamps = '';
  for (let i = 0; i < n; i++) {
    const x = x0 + span * (i + 0.5);
    // a tower: two legs, braces between them, and its foot in the water
    for (const side of [-1, 1])
      steel += `M${fx(x + side * q * 2.2 - q * 0.6)} ${fx(y + down)}L${fx(x + side * q * 1.6 - q * 0.45)} ${fx(y - up)}h${fx(q * 0.9)}L${fx(x + side * q * 2.2 + q * 0.6)} ${fx(y + down)}Z`;
    for (const f of [0.06, 0.4, 0.72])
      steel += `M${fx(x - q * 2.4)} ${fx(y - up * (1 - f) - q * 0.4)}h${fx(q * 4.8)}v${fx(q * 0.9)}h${fx(-q * 4.8)}Z`;
    steel += `M${fx(x - q * 3.6)} ${fx(y + down)}h${fx(q * 7.2)}v${fx(q * 1.3)}h${fx(-q * 7.2)}Z`;
  }
  // the cables, sagging from tower to tower (and down at each end), with
  // ropes from them to the deck and a lamp at each
  for (let i = 0; i <= n; i++) {
    const [a, b] = [x0 + span * (i - 0.5), x0 + span * (i + 0.5)];
    for (let k = 0; k < 14; k++) {
      const t = k / 14;
      const x = a + (b - a) * t;
      if (x < x0 || x > x1) continue;
      const cy = y - up * (0.12 + 0.88 * (2 * t - 1) ** 2);
      if (k) ropes += `M${fx(x)} ${fx(cy)}V${fx(y)}`;
      cable += `${cable ? 'L' : 'M'}${fx(x)} ${fx(cy)}`;
      lamps += oval(x, cy, q * 0.42, q * 0.42);
    }
  }
  let road = '';
  for (let x = x0; x < x1; x += span / 11) road += oval(x, y - q * 0.7, q * 0.5, q * 0.5);
  return (
    `<path d="${ropes}" style="fill:none;stroke:#5a5494;stroke-opacity:.5;stroke-width:${fx(Math.max(0.5, q * 0.14))}"/>` +
    `<path d="${cable}" style="fill:none;stroke:#7a73bd;stroke-opacity:.8;stroke-width:${fx(Math.max(0.6, q * 0.22))}"/>` +
    `<path d="${steel}M${fx(x0)} ${fx(y)}H${fx(x1)}V${fx(y + q * 1.6)}H${fx(x0)}ZM${fx(x0 - q * 7)} ${fx(y + down)}L${fx(x0 - q * 4)} ${fx(y)}H${fx(x0 + q * 3)}L${fx(x0 + q * 4)} ${fx(y + down)}Z" style="fill:#322d63"/><path d="M${fx(x0)} ${fx(y)}H${fx(x1)}" style="stroke:#6f68b0;stroke-width:${fx(Math.max(0.7, q * 0.3))}"/>` +
    `<path d="${lamps}" style="fill:#fff0bd"/><path d="${road}" style="fill:#ffc97a"/>`
  );
}

/** A big wheel about (0, 0), 100 across, lit up all round. */
const litWheel = () => {
  let bulbs = '';
  let cabins = '';
  let spokes = '';
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    spokes += `M0 0L${fx(c * 44)} ${fx(s * 44)}`;
    cabins += `<circle cx="${fx(c * 47)}" cy="${fx(s * 47)}" r="3.4" style="fill:${['#ff5d73', '#ffd166', '#6fe3ff', '#b592ff'][i % 4]}"/>`;
    for (const t of [0.35, 0.6, 0.82]) bulbs += oval(c * 44 * t, s * 44 * t, 0.9, 0.9);
  }
  return `<circle r="44" style="fill:none;stroke:#ff9ab0;stroke-width:1.500"/><circle r="39" style="fill:none;stroke:#8b7fd0;stroke-width:.7"/><path d="${spokes}" style="fill:none;stroke:#8b7fd0;stroke-width:.8"/><path d="${bulbs}" style="fill:#ffe9b8"/>${cabins}<circle r="5" style="fill:#ffd166"/>`;
};

/** The big wheel where it stands: `s` px across, its foot at (x, base). It turns, all but its legs. */
const wheelByTheRiver = (x, base, s) =>
  sprite(
    '',
    x - s / 2,
    base - s * 1.12,
    s,
    s * 1.12,
    '-50 -50 100 112',
    '<path d="M0 0L-22 62M0 0L22 62M-11 31H11" style="fill:none;stroke:#4a4486;stroke-width:3;stroke-linecap:round"/>'
  ) + sprite('bg-spin', x - s / 2, base - s * 1.12, s, s, '-50 -50 100 100', litWheel(), { '--d': '70s' });

/** A river boat, its lights on, in a 90 x 40 box: the water is along y = 31. */
const RIVER_BOAT =
  '<path d="M12 9L46 0L80 11" style="fill:none;stroke:#8f88cc;stroke-width:.5"/><path d="M46 0V13" style="stroke:#6f68b0;stroke-width:1"/><path d="M46 .5L53 2.500L46 4.500Z" style="fill:#ff5d73"/>' +
  '<g style="fill:#ffe9a8"><circle cx="20" cy="6.900" r="1"/><circle cx="28.500" cy="4.700" r="1"/><circle cx="37" cy="2.400" r="1"/><circle cx="55" cy="2.900" r="1"/><circle cx="63.500" cy="5.600" r="1"/><circle cx="72" cy="8.300" r="1"/></g>' +
  '<path d="M26 12H64L67 18.500H22Z" style="fill:#3a3570"/><path d="M14 18H76L78 25H11Z" style="fill:#4a4486"/><path d="M24 12H66" style="stroke:#8f88cc;stroke-width:1.200"/>' +
  '<path d="M29 13.800h5v3h-5ZM37 13.800h5v3h-5ZM45 13.800h5v3h-5ZM53 13.800h5v3h-5ZM18 20h5v3.200h-5ZM26 20h5v3.200h-5ZM34 20h5v3.200h-5ZM42 20h5v3.200h-5ZM50 20h5v3.200h-5ZM58 20h5v3.200h-5ZM66 20h5v3.200h-5Z" style="fill:#ffd98a"/>' +
  '<path d="M3 24.500H87C85 28 82 31 79 31H12C7 31 4 28 3 24.500Z" style="fill:#1c1840"/><path d="M4.500 26.500H85.500" style="stroke:#ff5d73;stroke-width:1"/>' +
  // its lights on the water
  '<path d="M16 33.500h14M34 33.500h20M60 33.500h14M24 36h18M50 36h16M32 38.500h12M56 38.500h6" style="stroke:#ffd98a;stroke-opacity:.6;stroke-width:1;stroke-linecap:round"/><path d="M0 32Q4 30.500 8 32M80 32Q86 30.500 91 32.500" style="fill:none;stroke:#8f88cc;stroke-opacity:.8;stroke-width:.8;stroke-linecap:round"/>';

const UNLIT = '#07060f'; // the watchers: dark against the river, with an edge of light
const EDGE = 0.9; // how thick that edge is
const INKED = `fill:${UNLIT};stroke:#4a4486;stroke-opacity:.75;stroke-width:${EDGE};stroke-linejoin:round`;
/** A tail, an arm or an antler along the line `d`, `w` thick, with the same edge as the rest of a watcher. */
const limb = (d, w) =>
  `<path d="${d}" style="fill:none;stroke-width:${fx(w + EDGE * 2)};stroke-linecap:round"/>` +
  `<path d="${d}" style="fill:none;stroke:${UNLIT};stroke-opacity:1;stroke-width:${w};stroke-linecap:round"/>`;
/** Lines on a watcher's fur, along `d`. */
const markings = (d) => `<path d="${d}" style="fill:none;stroke-linecap:round"/>`;
/** Something woolly, round about (x, y): `n` tufts on a circle `q` in size. */
function tufts(x, y, q, n) {
  const bend = fx((Math.PI / n) * q * 1.15);
  let d = '';
  for (let i = 0; i <= n; i++) {
    const a = ((i + 0.5) / n) * Math.PI * 2;
    d += `${i ? `A${bend} ${bend} 0 0 1 ` : 'M'}${fx(x + Math.cos(a) * q)} ${fx(y + Math.sin(a) * q)}`;
  }
  return d + 'Z';
}
// a hedgehog's back, 24 high, all spines
const SPINES = (() => {
  const n = 15;
  let d = '';
  /** The point at the angle `a` on its back (0: the right), `far` times as far out. */
  const at = (a, far) => `${fx(Math.cos(a) * 17 * far)} ${fx(-2 - Math.sin(a) * 24 * far)}`;
  for (let i = 0; i <= n; i++) {
    const a = Math.PI * (1.08 - (i / n) * 1.16);
    d += `${i ? 'L' : 'M'}${at(a, 0.88)}${i < n ? `L${at(a - (Math.PI * 0.5) / n, 1.1)}` : ''}`;
  }
  return d + 'V2H-15Z';
})();
// a cat, its tail out to the left
const SITTING_CAT =
  limb('M-8-6C-20-3-25-11-22-18C-20-23-23-27-26.5-24.5', 3.2) +
  '<path d="M-11 2C-13-10-10-20-4.5-23C-8-25.5-9.3-29-9-32.5L-9.8-42.5L-3.5-38.2Q0-39 3.5-38.2L9.8-42.5L9-32.5C9.3-29 8-25.5 4.5-23C10-20 13-10 11 2Z"/>';

// The animals watching, seen from behind, each standing on y = 0 (their feet
// out of sight) and up to 76 tall: [the drawing, how far it reaches to the left
// and to the right, how near it is: 1 for those with something on their right
// that shouldn't be hidden, and 2 for the small ones, in front of everyone].
// They stand in this order, from the left: on a phone there's one of each.
const WATCHERS = {
  // a dog, wagging its tail
  dog: [
    limb('M10-6C20-6 25-14 23-24', 3.4) +
      '<path d="M-14 2C-16-12-12-21-5-24H5C12-21 16-12 14 2Z"/><path d="M-9-33C-9-40-5-43 0-43S9-40 9-33C9-26 5-22.5 0-22.5S-9-26-9-33Z"/><path d="M-6-41.5C-11-43.5-14.5-39-15.5-32C-16-26-13.5-22-11-23C-8-25-7.5-34-6-41.5ZM6-41.5C11-43.5 14.5-39 15.5-32C16-26 13.5-22 11-23C8-25 7.5-34 6-41.5Z"/>' +
      markings('M-6-21.5Q0-19 6-21.5'),
    15,
    22,
  ],
  // two cats, their heads together
  cats: [
    `<g transform="translate(-11.5 1) rotate(8)">${SITTING_CAT}</g><g transform="translate(11.5 1) rotate(-8) scale(-1 1)">${SITTING_CAT}</g>`,
    33,
    33,
    2,
  ],
  // a giraffe
  giraffe: [
    limb('M-3.5-66V-71M3.5-66V-71', 1.6) +
      '<path d="M-15 2C-17-11-13-19-5.5-24L-4-53H4L5.5-24C13-19 17-11 15 2Z"/><path d="M-5.5-60C-10-64-14-63.5-16-61C-14-57.5-10-56-5.5-57.5ZM5.5-60C10-64 14-63.5 16-61C14-57.5 10-56 5.5-57.5Z"/><path d="M-6-59C-6-64.5-3.5-67 0-67S6-64.5 6-59C6-54 4-50.5 0-50.5S-6-54-6-59Z"/>' +
      '<path d="M-5.6-73.5a2.1 2.1 0 1 0 4.2 0a2.1 2.1 0 1 0-4.2 0M1.4-73.5a2.1 2.1 0 1 0 4.2 0a2.1 2.1 0 1 0-4.2 0"/>' +
      markings(
        'M-2.7-45L.5-46.5L1.2-42.5L-1.8-41ZM1.8-38L4-39M1.6-38L1.4-34L4.3-32.5M-3.6-36.5L-1.2-35.5L-1.5-31L-3.9-30.5M-.5-27.5L3-28L4-23.5L.5-21L-2.5-23.5ZM-9-19L-5-20.5L-3.5-16L-7-12.5L-10.5-14.5ZM3.5-16L8-18.5L11-14L8-10.5L4.5-11.5Z'
      ),
    15,
    15,
  ],
  // a fox filming it on a phone (its screen turned well down, so that it doesn't draw the eye)
  fox: [
    '<path d="M-8 2C-24 1-33-9-31.5-22C-30.5-29-27-34-22.5-37.5C-21.5-32-16.5-28-15-20C-14-13-11-9-6-7Z"/>' +
      markings('M-30.5-26L-27.5-24L-25.5-27L-22.5-24.5L-19.8-27.5') +
      '<path d="M-14 2C-16-13-13-22-5-25L-13-31.5C-12.3-35-12-38-11.5-41L-12-54L-3.8-45Q0-46 3.8-45L12-54L11.5-41C12-38 12.3-35 13-31.5L5-25C13-22 16-13 14 2Z"/>' +
      limb('M8-19L17.5-35', 3.4) +
      '<path d="M13-49.5H23.5V-36.5H13Z"/><path d="M14.6-48H21.9V-38.5H14.6Z" style="fill:#8fdcff;fill-opacity:.2;stroke:none"/>',
    30,
    24,
    1,
  ],
  // a hedgehog
  hedgehog: [
    `<path d="${SPINES}"/>` +
      markings(
        'M-7-15l1.5-4M0-19v-4.5M7-15l-1.5-4M-3.5-10l.8-4M3.5-10l-.8-4M-10.5-8l1.5-3.5M10.5-8l-1.5-3.5'
      ),
    17,
    17,
    2,
  ],
  // a bear with a cub on its shoulders, arms in the air
  bears: [
    '<path d="M-22 2C-24-15-19-26-9.5-29.5C-12-33-12.8-37-11.5-41A4.7 4.7 0 1 1-6-47.5Q0-49.5 6-47.5A4.7 4.7 0 1 1 11.5-41C12.8-37 12-33 9.5-29.5C19-26 24-15 22 2Z"/>' +
      limb('M-5.5-55L-13.5-68', 3.4) +
      limb('M5.5-55L14.5-67', 3.4) +
      '<path d="M-8.5-40C-10-49-8-56-4-58C-6-60.5-6.5-63-5.9-65.3A2.7 2.7 0 1 1-2.9-69Q0-70 2.9-69A2.7 2.7 0 1 1 5.9-65.3C6.5-63 6-60.5 4-58C8-56 10-49 8.5-40Q0-36-8.5-40Z"/>',
    22,
    22,
  ],
  // a rabbit, one ear folded over
  rabbit: [
    '<path d="M-13 2C-15-13-11-22-5-24.5C-8.8-28-9-34-5.8-37.5C-9-46-9.5-57-6-60C-2-59-.8-48-1-39.7H1C1.2-47 3.5-55.5 8-58C13-57.5 17-52 18-46.5C14.5-48.8 11-49.5 9-48C8-44.5 7-41 5.8-37.5C9-34 8.8-28 5-24.5C11-22 15-13 13 2Z"/>' +
      markings('M9-48C9.2-51 9.2-53 8.6-55') +
      `<path d="${tufts(0, -13.5, 3.8, 7)}"/>`,
    13,
    15,
  ],
  // a young elephant, a balloon's string round its trunk
  elephant: [
    limb('M4-31C15-28 22-32 21.5-40C21-44 23-46 26-45', 5) +
      '<path d="M-17 2C-19-12-15-21-8-23.5H8C15-21 19-12 17 2Z"/><path d="M-8-36C-14-43-25-41-26.5-32C-27.5-24-21-17-13-20C-9-22-7-26-7-29ZM8-36C14-43 25-41 26.5-32C27.5-24 21-17 13-20C9-22 7-26 7-29Z"/><path d="M-9.5-30C-9.5-38-5-42 0-42S9.5-38 9.5-30C9.5-24 6-20.5 0-20.5S-9.5-24-9.5-30Z"/>' +
      markings('M0-20.5V-11M0-11L-1.6-7.5M0-11L1.6-7.5') +
      '<path d="M25-45.5Q28-50 25.5-55" style="fill:none;stroke:#8f88cc;stroke-width:.7"/><path d="M25.5-54.5C18.5-57.5 16.5-64 19.5-69C21.5-74 30.5-73 32.5-67C34.5-61 30.5-55.5 25.5-54.5Z" style="fill:#e0445c;stroke:none"/><path d="M21.5-66Q22.5-70 26-70.5" style="fill:none;stroke:#ffc2cb;stroke-width:1.2;stroke-linecap:round"/>',
    25,
    26,
    1,
  ],
  // a squirrel
  squirrel: [
    '<path d="M1 2C-2-6 2-13 6-18C10-24 6-32 10-40C14-48 26-49 30-41C33-34 28-28 22.5-31C27-26 29-15 25-7C22 0 14 3 1 2Z"/>' +
      markings('M12-5C20-9 19-18 16.5-26C15-32 17.5-38 22-38') +
      '<path d="M-14 2C-16-9-13-16-7.5-18.5C-10.5-21-11.5-24.5-10.5-28C-12-31-12.3-34-11-36.5C-8.5-36-7-34.5-6-32Q-3-33 0-32C1-34.5 2.5-36 5-36.5C6.3-34 6-31 4.5-28C5.5-24.5 4.5-21 1.5-18.5C7-16 9-9 7 2Z"/>',
    14,
    27,
    1,
  ],
  // a lion
  lion: [
    limb('M12-6C24-4 30-14 25.5-24C24-28 25-31 27-33', 3) +
      '<path d="M27-31C22.5-34 23-40 27.5-43.5C31.5-41 33.5-35 30.5-31.5Z"/><path d="M-18 2C-19-14-15-24-7-27H7C15-24 19-14 18 2ZM-12-45A4.5 4.5 0 1 1-5-52ZM12-45A4.5 4.5 0 1 0 5-52Z"/>' +
      `<path d="${tufts(0, -37, 14, 12)}"/>` +
      markings('M-7-37Q-6-44 0-45Q6-44 7-37M-3-34Q-2.5-38 0-38.5Q2.5-38 3-34'),
    18,
    27,
  ],
  // a penguin, pointing up
  penguin: [
    limb('M8-22L21.5-37.5', 4.8) +
      '<path d="M-10-24C-17-20-22-12-21.5-5C-16-6-11-11-10-17Z"/><path d="M-13 2C-17.5-11-15.5-22-9.5-27.5C-11.5-33-10.5-41-4-44.5C1-47 6.5-45.5 9-42L18-47.5C17-43 13.5-39 9.8-37.5C10-33.5 9.6-30 8.7-27.5C14.5-22 16.5-11 13 2Z"/>' +
      markings('M-9.5-27.5Q-6-25.5-3-27.5M9.7-34Q6-33 5.5-29'),
    19,
    19,
    1,
  ],
  // a deer
  deer: [
    limb(
      'M-4-42C-7-48-13-50-13.5-60M-9.5-50C-9-54-7.5-56-7.5-59.5M-12.5-54.5C-15.5-55-18-57-18.5-61M4-42C7-48 13-50 13.5-60M9.5-50C9-54 7.5-56 7.5-59.5M12.5-54.5C15.5-55 18-57 18.5-61',
      1.6
    ) +
      '<path d="M-14 2C-16-13-12-21-5.5-24V-27C-8-30-8.5-34-7.5-38C-12-36.5-17.5-38-19.5-42C-16-45.5-10-45-6-41.5Q0-45.5 6-41.5C10-45 16-45.5 19.5-42C17.5-38 12-36.5 7.5-38C8.5-34 8-30 5.5-27V-24C12-21 16-13 14 2Z"/><path d="M0-7C-4-10-3.5-15 0-17.5C3.5-15 4-10 0-7Z"/>',
    17,
    17,
  ],
  // a raccoon
  raccoon: [
    '<path d="M-8 2C-20 3-28-5-27-17C-26.5-25-23-31-18-33C-13-31-13.5-23-14-17C-14-10-10-7-6-7Z"/>' +
      markings('M-26.5-20Q-20-17.5-14-20M-24.5-26.5Q-19-24.5-13.8-26.5M-26-12.5Q-19-10.5-13.3-13') +
      '<path d="M-13 2C-15-11-11-19-5-21.5C-9-23-12-25-13-27C-11.5-29-11-31-10.5-33C-13-38-11.5-41-9-41.5C-6-41.5-4-40-3-38Q0-38.7 3-38C4-40 6-41.5 9-41.5C11.5-41 13-38 10.5-33C11-31 11.5-29 13-27C12-25 9-23 5-21.5C11-19 15-11 13 2Z"/>',
    26,
    13,
    2,
  ],
};

/** The animals along the near bank, w px of them, standing on `base` and `s` times as big as they're drawn. */
function watchers(r, w, base, s) {
  const everyone = Object.values(WATCHERS);
  const row = [];
  const rows = ['', '', '']; // (from the back to the front)
  for (let x = -s * between(r, 0, 8); x < w + s * 4;) {
    // one of each, and then anybody who isn't close by already
    const one =
      everyone[row.length] ??
      pick(
        r,
        everyone.filter((other) => !row.slice(-7).includes(other))
      );
    row.push(one);
    const [drawing, left, right, near = 0] = one;
    const flip = r() < 0.5 && near !== 1;
    x += s * (flip ? right : left);
    rows[near] += put(
      drawing,
      x,
      base + s * (near === 2 ? between(r, -5, -2) : between(r, 0, 6)),
      flip ? -s : s,
      s
    );
    x += s * ((flip ? left : right) - (near === 1 ? 0 : between(r, 2, 9)));
  }
  return `<g style="${INKED}">${rows.join('')}</g>`;
}

/**
 * Fireworks: a display over a river at night: rockets climbing and bursting
 * above the city in balls, rings, hearts and willows of light, each one
 * mirrored in the water; a big wheel, a bridge hung with lamps, a river boat,
 * and animals watching from the near bank.
 */
function fireworks(r) {
  const { W, H, M, wide } = view();
  const water = H * (wide ? 0.68 : 0.72); // the waterline
  layout.water = water;
  const q = Math.max(0.8, M * 0.0025);

  // ---- the city across the river, and its lights ----
  const far = skyline(r, -M * 0.04, W, water, M, 0.95);
  const near = skyline(r, -M * 0.03, W, water, M);
  const bridge = [wide ? W * 0.6 : W * 0.46, W + M * 0.12];
  const city =
    `<path d="${far.shape}" style="fill:#1b173c"/><path d="${far.warm}${far.cool}" style="fill:#8f7fc4;fill-opacity:.4"/>` +
    `<path d="${near.shape}" style="fill:#0c0a1e"/><path d="${near.warm}" style="fill:#ffcf7a;fill-opacity:.88"/><path d="${near.cool}" style="fill:#a9d4ff;fill-opacity:.8"/>` +
    near.crowns
      .filter((_, i) => i % 2 === 0)
      .map(
        (d, i) =>
          `<path d="${d}" style="fill:none;stroke:${['#ff5d73', '#5fd9ff', '#ffc552'][i % 3]};stroke-opacity:.9;stroke-width:${fx(q * 0.9)}"/>`
      )
      .join('') +
    lampBridge(...bridge, water - M * 0.035, wide ? 2 : 1, M * 0.17, M * 0.04);
  let art =
    `<defs>${shellPaint()}${lin('bf-river', [
      [0, '#221d4e'],
      [0.3, '#151238'],
      [1, '#080716'],
    ])}${lin('bf-gleam', [
      [0, '#ffd98a', 0.5],
      [1, '#ffd98a', 0],
    ])}</defs>` +
    starDust(r, Math.round(90 + (W / M) * 50), () => [r() * W, r() * water * 0.85], [0.8, 2], [0.15, 0.6]) +
    `<g id="bf-city">${city}</g><rect y="${fx(water)}" width="${fx(W)}" height="${fx(H - water)}" style="fill:url(#bf-river)"/>`;
  {
    // the river: the city upside down in it, its lights drawn out long, and
    // ripples of dark water across them
    const deep = H - water;
    let gleams = '';
    for (let i = Math.round((W / M) * 17); i > 0; i--) {
      const w = M * between(r, 0.004, 0.011);
      gleams += `<rect x="${fx(r() * W)}" y="${fx(water)}" width="${fx(w)}" height="${fx(deep * between(r, 0.22, 0.62))}" style="fill:url(#bf-gleam);fill-opacity:${fx(between(r, 0.4, 0.9))}"/>`;
    }
    let dark = '';
    let light = '';
    for (let y = water + M * 0.006, k = 0; y < H; y += M * (0.007 + k * 0.0007), k++) {
      for (let x = -M * r() * 0.2; x < W;) {
        const len = M * between(r, 0.08, 0.3);
        dark += `M${fx(x)} ${fx(y)}q${fx(len / 2)} ${fx(-q * (0.9 + k * 0.05))} ${fx(len)} 0q${fx(-len / 2)} ${fx(q * (0.9 + k * 0.05))} ${fx(-len)} 0Z`;
        x += len * between(r, 0.8, 1.5);
      }
      if (r() < 0.5) light += `M${fx(r() * W)} ${fx(y)}h${fx(M * between(r, 0.02, 0.07))}`;
    }
    art +=
      `<g clip-path="url(#bf-wet)"><use href="#bf-city" transform="translate(0 ${fx(water * 1.75)}) scale(1 -.75)" style="opacity:.42"/></g><clipPath id="bf-wet"><rect y="${fx(water)}" width="${fx(W)}" height="${fx(deep)}"/></clipPath>` +
      `${gleams}<path d="${dark}" style="fill:#110e2e;fill-opacity:.8"/><path d="${light}" style="stroke:#8f88cc;stroke-opacity:.35;stroke-width:${fx(q * 0.7)};stroke-linecap:round"/>` +
      `<path d="M0 ${fx(water)}H${fx(W)}" style="stroke:#4a4486;stroke-opacity:.6;stroke-width:${fx(q * 0.8)}"/>`;
  }

  // ---- now the layers, back to front ----
  const share = (water / H) * 100;
  let h = el('bg-glow', {
    background: `linear-gradient(#070611, #100d2a ${fx(share * 0.6)}%, #2c2256 ${fx(share)}%, #080716 ${fx(share + 1)}%)`,
  });
  h += screen(art);
  // the red lamps on top of the masts, winking together
  h += el(
    'bf-beacons',
    {},
    screen(
      `<path d="${[...near.tips].map(([x, y]) => oval(x, y, q * 1.3, q * 1.3)).join('')}" style="fill:#ff5d63"/><path d="${[...near.tips].map(([x, y]) => oval(x, y, q * 3.4, q * 3.4)).join('')}" style="fill:#ff5d63;fill-opacity:.3"/>`
    )
  );
  h += wheelByTheRiver(W * (wide ? 0.2 : 0.21), water + M * 0.004, M * (wide ? 0.24 : 0.22));
  // The rockets. Each place in the sky fires two different shells, turn about.
  // A shell is four pieces: the rocket's trail going up, the burst opening and
  // sagging as it fades, a flash of its colour, and that colour on the water.
  const places = wide ? 6 : 4;
  const names = Object.keys(SHELLS);
  for (let i = 0; i < places; i++) {
    const period = between(r, 7, 9.5);
    for (let k = 0; k < 2; k++) {
      const name = names[(i * 2 + k * 3 + (i % 2)) % names.length];
      const x = W * ((i + 0.5) / places) + between(r, -0.08, 0.08) * W;
      const y = Math.max(M * 0.16, water * between(r, 0.16, 0.48));
      const R = M * between(r, 0.21, 0.32);
      const vars = {
        '--d': `${fx(period)}s`,
        '--delay': `${fx(-(i * 1.7 + k * period * 0.5 + r() * 0.8))}s`,
      };
      const kind = SHELL_KINDS[(i * 3 + k * 5) % SHELL_KINDS.length];
      h +=
        shellLaunch(
          r,
          x,
          y,
          R,
          water - M * 0.06,
          M,
          kind,
          kind === 'willow' ? 'gold' : name,
          vars,
          k === 0 && i % 2 === 0
        ) +
        el(
          'bf-mirror',
          {
            left: `${fx(x - R * 0.7)}px`,
            top: `${fx(water + M * 0.012)}px`,
            width: `${fx(R * 1.4)}px`,
            height: `${fx((H - water) * 0.66)}px`,
            ...vars,
          },
          waterGlints(r, R * 1.4, (H - water) * 0.66, kind === 'willow' ? 'gold' : name)
        );
    }
  }
  // smoke left hanging where shells have burst
  for (let i = 0; i < 3; i++) {
    const s = M * between(r, 0.34, 0.5);
    h += el('bg-shape bg-float bf-haze', {
      left: `${fx(W * between(r, 0, 0.7))}px`,
      top: `${fx(water * between(r, 0.12, 0.45))}px`,
      width: `${fx(s)}px`,
      height: `${fx(s * 0.5)}px`,
      '--dx': `${fx(M * between(r, 0.08, 0.16))}px`,
      '--dy': `${fx(M * 0.02)}px`,
      '--d': `${fx(between(r, 30, 46))}s`,
      '--delay': `${fx(-r() * 30)}s`,
    });
  }
  // a boat out on the water, lit, going slowly by
  {
    const bw = M * (wide ? 0.2 : 0.22);
    h += el(
      'bf-boat',
      {
        top: `${fx(water + (H - water) * 0.24 - bw * 0.34)}px`,
        width: `${fx(bw)}px`,
        height: `${fx((bw * 40) / 90)}px`,
        '--w': `${fx(bw)}px`,
        '--d': '120s',
        '--delay': '-40s',
        '--rs': 0.3,
      },
      `<svg viewBox="0 0 90 40" style="width:100%;height:100%">${RIVER_BOAT}</svg>`
    );
  }
  h += strip(watchers(r, W, H + M * 0.012, M * 0.0021), H - M * 0.17);
  return h;
}

/**
 * A rocket going up and its shell bursting at (x, y), R its reach: the trail
 * from `from` (where it's fired, down the picture), a flash of its colour, and
 * the burst. vars: how often, and when ('--d', '--delay'). rests: is it one that
 * stays lit where less motion is asked for?
 */
function shellLaunch(r, x, y, R, from, M, kind, name, vars, rests = false) {
  const { heart, rgb } = SHELLS[name];
  return (
    el('bf-trail', {
      left: `${fx(x - M * 0.003)}px`,
      top: `${fx(from)}px`,
      width: `${fx(Math.max(2, M * 0.006))}px`,
      height: `${fx(M * 0.09)}px`,
      background: `linear-gradient(${heart}, rgba(${rgb}, .5) 30%, transparent)`,
      '--rise': `${fx(y - from)}px`,
      ...vars,
    }) +
    el('bf-flash', {
      left: `${fx(x - R * 1.15)}px`,
      top: `${fx(y - R * 1.15)}px`,
      width: `${fx(R * 2.3)}px`,
      height: `${fx(R * 2.3)}px`,
      background: `radial-gradient(closest-side, rgba(${rgb}, .5), rgba(${rgb}, .13) 52%, transparent)`,
      ...vars,
    }) +
    sprite(
      `bf-burst${rests ? ' bf-rest' : ''}`,
      x - R,
      y - R,
      R * 2,
      R * 2,
      '-100 -100 200 200',
      burst(r, kind, name),
      { '--sag': `${fx(R * 0.16)}px`, ...vars }
    )
  );
}

/** Win: the finale: shell after shell across the whole sky, then great gold willows, and gold rain falling through it all. */
function fireworksWin(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const water = layout.water || H * 0.7;
  const names = shuffled(r, Object.keys(SHELLS));
  const kinds = shuffled(
    r,
    SHELL_KINDS.filter((kind) => kind !== 'willow' && kind !== 'heart')
  );
  let h = '';
  /** One shell at (x, y), R its reach, at `t` seconds. */
  const fire = (x, y, R, t, kind, name) => {
    const { rgb } = SHELLS[name];
    const F = Math.min(R, M * 0.3) * 1.15; // (how far its flash reaches: big see-through pieces cost the most)
    h +=
      el('bf-flash bf-once', {
        left: `${fx(x - F)}px`,
        top: `${fx(y - F)}px`,
        width: `${fx(F * 2)}px`,
        height: `${fx(F * 2)}px`,
        background: `radial-gradient(closest-side, rgba(${rgb}, .55), rgba(${rgb}, .15) 52%, transparent)`,
        '--t': `${fx(t)}s`,
      }) +
      sprite('bf-burst bf-once', x - R, y - R, R * 2, R * 2, '-100 -100 200 200', burst(r, kind, name), {
        '--sag': `${fx(R * 0.2)}px`,
        '--t': `${fx(t)}s`,
      });
  };
  const n = wide ? 7 : 6;
  for (let i = 0; i < n; i++) {
    const R = M * between(r, 0.22, 0.33);
    const x = W * ((((i * 3) % n) + 0.5) / n) + between(r, -0.04, 0.04) * W;
    // (a heart in the middle of it all)
    fire(
      x,
      Math.max(R * 0.7, water * between(r, 0.16, 0.6)),
      R,
      0.1 + i * 0.27 + r() * 0.1,
      i === 3 ? 'heart' : kinds[i % kinds.length],
      i === 3 ? 'rose' : names[i % names.length]
    );
  }
  for (const [x, y, t] of wide
    ? [
        [0.24, 0.42, 1.95],
        [0.76, 0.4, 2.05],
        [0.5, 0.34, 1.8],
      ]
    : [
        [0.24, 0.3, 1.95],
        [0.78, 0.42, 1.8],
      ])
    fire(W * x, water * y, M * 0.42, t, 'willow', 'gold');
  // gold rain: each sheet of it is one piece, falling and fading
  for (let i = 0; i < 4; i++) {
    const bits = [];
    const pw = W / 4;
    for (let k = 0; k < 14; k++) {
      bits.push([
        between(r, 0.04, 0.96) * pw,
        between(r, 0, 1) * water * 0.5,
        M * between(r, 0.006, 0.014),
        dot('#fffbe0', '255, 209, 102'),
      ]);
    }
    h += cluster('bf-rain', i * pw, water * 0.1, bits, {
      '--fall': `${fx(water * between(r, 0.3, 0.45))}px`,
      '--t': `${fx(1.1 + i * 0.4 + r() * 0.3)}s`,
    });
  }
  return h;
}

export const FAIR_DESIGNS = { fairground, clockwork, fireworks };

export const FAIR_WINS = {
  // confetti bursts up from both sides and streamers fly (the wheel and the horses race)
  fairground: { speed: 5, draw: fairgroundWin },
  // every wheel whirs, sparks fly from their teeth, the strike rings out
  clockwork: { speed: 9, draw: clockworkWin },
  // the finale: shell after shell across the sky, and gold rain (the display quickens)
  fireworks: { speed: 1.6, draw: fireworksWin },
};

// (any numbers, fixed for good: they decide where everything is drawn)
export const FAIR_SEEDS = { fairground: 83, clockwork: 84, fireworks: 85 };
