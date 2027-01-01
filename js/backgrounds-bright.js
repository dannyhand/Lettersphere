// Backgrounds and win effects for Airmail, Prehistoric and Sonata, three light
// themes. Same rules as js/backgrounds.js: only transform (and rotate, which is
// a part of it) and opacity animate, positions come from the seeded r(). Their
// styles are the bb- classes in css/backgrounds-bright.css.
//
// In all three, things that are already in the scene join in the win: the
// pictures leave their stamps, the long-necks bend down, the piano's hammers
// hop. Their styles do that while the win's layer (.bg-win) is in the scene
// with them: see "the win" for each theme in the stylesheet.

import {
  GLINT,
  between,
  cluster,
  defs,
  deg,
  dot,
  el,
  fx,
  go,
  land,
  lin,
  lumps,
  oval,
  put,
  rad,
  rocker,
  screen,
  sprite,
  strip,
  view,
} from './bg-kit.js';

// where each scene put things, for its win effect to start from
const layout = {};

// ---------- pencils: the shapes most of the drawings are made of ----------
/** How solid a shape is, as a bit of CSS (nothing when it's fully solid). */
const see = (name, o) => (o < 1 ? `;${name}-opacity:${o}` : '');
/** A filled shape. `o`: how solid (0 to 1). */
const area = (d, colour, o = 1) => `<path d="${d}" style="fill:${colour}${see('fill', o)}"/>`;
/** A line `w` thick, round at its ends. `o`: how solid. */
const line = (d, colour, w, o = 1) =>
  `<path d="${d}" style="stroke:${colour};stroke-width:${fx(w)};stroke-linecap:round;stroke-linejoin:round${see('stroke', o)}"/>`;
/** A box, its corners rounded by `q`. `o`: how solid. */
const slab = (x, y, w, h, colour, q = 0, o = 1) =>
  `<rect x="${fx(x)}" y="${fx(y)}" width="${fx(w)}" height="${fx(h)}"${q ? ` rx="${fx(q)}"` : ''} style="fill:${colour}${see('fill', o)}"/>`;
/** An oval (a circle if `ry` is left out). `o`: how solid. */
const disc = (x, y, rx, colour, ry = rx, o = 1) =>
  `<ellipse cx="${fx(x)}" cy="${fx(y)}" rx="${fx(rx)}" ry="${fx(ry)}" style="fill:${colour}${see('fill', o)}"/>`;

// ======================================================================
// Airmail
// ======================================================================
// A parcel's brown paper seen from above, with the post spread out on it. The
// stamps' pictures are pieces of their own (a "star" each, between its
// background and what's in front of it), so that they can move, and leave
// their stamps in the win.

const POST_RED = '#d2383f';
const POST_BLUE = '#2f5fa5';
const INK = '#2c3d66';

const MAIL_PAINT =
  lin('bb-sky', [
    [0, '#7fcbea'],
    [1, '#d9f2f6'],
  ]) +
  lin('bb-night', [
    [0, '#26276b'],
    [0.6, '#5a4aa0'],
    [1, '#a56bb0'],
  ]) +
  lin('bb-heat', [
    [0, '#ffd978'],
    [1, '#ffb45e'],
  ]) +
  lin('bb-sunset', [
    [0, '#ff9d7a'],
    [0.6, '#ffc98a'],
    [1, '#ffe6ad'],
  ]) +
  lin('bb-jungle', [
    [0, '#bfe6a2'],
    [1, '#4f9f63'],
  ]) +
  rad(
    'bb-wax',
    [
      [0, '#e0525a'],
      [0.6, '#b9252f'],
      [1, '#8a141d'],
    ],
    0.4,
    0.35,
    0.7
  );

/**
 * Lines of handwriting that can't be read, as a path: `w` long at most, `size` px tall, starting at
 * (x, y), one for each of `rows`: how far along it goes (0 to 1).
 */
function scrawl(r, x, y, w, size, rows) {
  let d = '';
  rows.forEach((far, row) => {
    // one line of writing: up and down for every letter
    let px = x;
    const py = y + row * size * 2.3;
    d += `M${fx(px)} ${fx(py)}`;
    while (px < x + w * far) {
      if (r() < 0.16) {
        px += size * 1.1; // (a gap between two words)
        d += `M${fx(px)} ${fx(py)}`;
      }
      const up = size * (r() < 0.2 ? 1.5 : between(r, 0.5, 0.85));
      const step = size * between(r, 0.45, 0.75);
      d += `c${fx(step * 0.5)} ${fx(-up * 0.3)} ${fx(step * 0.9)} ${fx(-up)} ${fx(step * 0.45)} ${fx(-up)}s${fx(-step * 0.2)} ${fx(up)} ${fx(step * 0.55)} ${fx(up)}`;
      px += step;
    }
  });
  return d;
}

// the letters of the blue label, in lines: each 7 wide and 10 tall ("PAR AVION" is what airmail says everywhere)
const CAPITALS = {
  P: 'M0 10V0H3.500A3 3 0 0 1 3.500 6H0',
  A: 'M0 10L3.500 0L7 10M1.300 6.500H5.700',
  R: 'M0 10V0H3.500A3 3 0 0 1 3.500 6H0M3 6L6.500 10',
  V: 'M0 0L3.500 10L7 0',
  I: 'M2 0V10',
  O: 'M3.500 0A3.500 5 0 0 0 3.500 10A3.500 5 0 0 0 3.500 0Z',
  N: 'M0 10V0L6 10V0',
};
/** The blue airmail label about its middle, `w` wide, with a small white plane on it. */
function airLabel(w) {
  let words = '';
  let x = 0;
  for (const c of 'PAR AVION') {
    if (c !== ' ')
      words += `<path transform="translate(${x} 0)" d="${CAPITALS[c]}" style="stroke:#fff;stroke-width:1.800;stroke-linecap:round;stroke-linejoin:round"/>`;
    x += c === ' ' || c === 'I' ? 6 : 10;
  }
  const label =
    slab(-36, -20, 72, 40, POST_BLUE, 3) +
    '<rect x="-33" y="-17" width="66" height="34" rx="1.500" style="stroke:#fff;stroke-width:1"/>' +
    `<g transform="translate(-27.300 4.500) scale(.7)">${words}</g>` +
    put(PLANE_MARK, 0, -6.5, 0.62);
  return put(label, 0, 0, w / 72);
}
// a plane from above, flying to the right, about its middle: 40 x 34 (white, for a label or a postmark)
const PLANE_MARK =
  '<path d="M20 0C18-2.500 12-3 6-3L-4-17H-8L-3-3H-11L-15-8H-18L-16 0L-18 8H-15L-11 3H-3L-8 17H-4L6 3C12 3 18 2.500 20 0Z" style="fill:#fff"/>';

/**
 * The front of an envelope about its middle, w x h: stripes round its edge, and an address. `n`:
 * its number, which tells its clip path from the others'; paper: its colour; label: does it have
 * the blue label?
 */
function envelopeFront(r, w, h, n, { paper = '#fffdf7', label = true } = {}) {
  const b = w * 0.036; // the striped edge's width
  let [red, blue] = ['', ''];
  const step = b * 1.75;
  for (let x = -w / 2 - h, i = 0; x < w / 2 + h; x += step, i++) {
    const d = `M${fx(x)} ${fx(-h / 2)}l${fx(-h)} ${fx(h)}h${fx(step * 0.56)}l${fx(h)} ${fx(-h)}Z`;
    if (i % 2) red += d;
    else blue += d;
  }
  const at = `M${fx(-w / 2)} ${fx(-h / 2)}h${fx(w)}v${fx(h)}h${fx(-w)}Z`;
  const inner = `M${fx(-w / 2 + b)} ${fx(-h / 2 + b)}v${fx(h - b * 2)}h${fx(w - b * 2)}v${fx(-h + b * 2)}Z`;
  return (
    slab(-w / 2 + w * 0.008, -h / 2 + w * 0.014, w, h, '#6b4517', w * 0.008, 0.26) +
    slab(-w / 2, -h / 2, w, h, paper, w * 0.006) +
    `<clipPath id="bb-edge${n}"><path d="${at}${inner}"/></clipPath><g clip-path="url(#bb-edge${n})">${area(red, POST_RED)}${area(blue, POST_BLUE)}</g>` +
    // the address, and who it's from
    line(scrawl(r, -w * 0.08, h * 0.18, w * 0.4, w * 0.021, [0.8, 1, 0.62]), INK, w * 0.0058, 0.85) +
    line(scrawl(r, -w * 0.43, -h * 0.3, w * 0.25, w * 0.012, [0.8, 1, 0.7]), INK, w * 0.004, 0.6) +
    (label
      ? `<g transform="translate(${fx(-w * 0.31)} ${fx(h * 0.26)}) rotate(-4)">${airLabel(w * 0.2)}</g>`
      : '')
  );
}

/** A blob of sealing wax about (0, 0), 48 across, a star pressed into it. */
const WAX =
  '<path d="M2-24C10-24 13-18 19-15C25-11 23-4 24 2C25 9 20 13 16 18C11 24 4 22-2 24C-9 25-13 20-18 16C-25 11-23 4-24-2C-25-9-19-12-16-17C-12-23-6-23 2-24Z" transform="translate(1.200 2)" style="fill:#5a1a12;fill-opacity:.3"/>' +
  '<path d="M2-24C10-24 13-18 19-15C25-11 23-4 24 2C25 9 20 13 16 18C11 24 4 22-2 24C-9 25-13 20-18 16C-25 11-23 4-24-2C-25-9-19-12-16-17C-12-23-6-23 2-24Z" style="fill:url(#bb-wax)"/>' +
  '<circle r="15.500" style="fill:#a81c27"/><circle cx=".6" cy=".8" r="14.600" style="fill:#c4303a"/>' +
  '<path d="M0-11L3-3.800L10.800-3.200L4.900 1.900L6.700 9.500L0 5.400L-6.700 9.500L-4.900 1.900L-10.800-3.200L-3-3.800Z" style="fill:#e8737a"/><path d="M0-11L3-3.800L10.800-3.200L4.900 1.900L6.700 9.500L0 5.400Z" style="fill:#99131d;fill-opacity:.5"/>' +
  '<path d="M-19-8C-17-14-12-18-6-20" style="stroke:#f7a3a5;stroke-width:2;stroke-linecap:round;stroke-opacity:.8"/>';

/**
 * The back of an envelope about its middle, w x h: its folds, and its flap sealed with wax. Its
 * colours: the paper's, the flap's, and the creases'.
 */
const envelopeBack = (w, h, [paper, fold, edge]) =>
  slab(-w / 2 + w * 0.008, -h / 2 + w * 0.014, w, h, '#6b4517', w * 0.008, 0.26) +
  slab(-w / 2, -h / 2, w, h, paper, w * 0.008) +
  line(
    `M${fx(-w / 2)} ${fx(h / 2)}L${fx(-w * 0.05)} ${fx(-h * 0.02)}M${fx(w / 2)} ${fx(h / 2)}L${fx(w * 0.05)} ${fx(-h * 0.02)}`,
    edge,
    w * 0.005
  ) +
  area(
    `M${fx(-w * 0.496)} ${fx(-h / 2 + h * 0.03)}L${fx(-w * 0.045)} ${fx(h * 0.13)}Q0 ${fx(h * 0.19)} ${fx(w * 0.045)} ${fx(h * 0.13)}L${fx(w * 0.496)} ${fx(-h / 2 + h * 0.03)}Z`,
    '#6b4517',
    0.16
  ) +
  area(
    `M${fx(-w * 0.496)} ${fx(-h / 2)}L${fx(-w * 0.045)} ${fx(h * 0.09)}Q0 ${fx(h * 0.15)} ${fx(w * 0.045)} ${fx(h * 0.09)}L${fx(w * 0.496)} ${fx(-h / 2)}Z`,
    fold
  ) +
  line(
    `M${fx(-w * 0.496)} ${fx(-h / 2)}L${fx(-w * 0.045)} ${fx(h * 0.09)}Q0 ${fx(h * 0.15)} ${fx(w * 0.045)} ${fx(h * 0.09)}L${fx(w * 0.496)} ${fx(-h / 2)}`,
    edge,
    w * 0.004
  ) +
  `<g transform="translate(0 ${fx(h * 0.09)}) rotate(-12)">${put(WAX, 0, 0, w * 0.0034)}</g>`;

/** A picture postcard about its middle, w x h: a bay at sundown, with palms and a boat. */
const postcard = (w, h) =>
  slab(-w / 2 + w * 0.01, -h / 2 + w * 0.016, w, h, '#6b4517', w * 0.008, 0.26) +
  slab(-w / 2, -h / 2, w, h, '#fffdf7', w * 0.01) +
  `<svg x="${fx(-w * 0.465)}" y="${fx(-h / 2 + w * 0.035)}" width="${fx(w * 0.93)}" height="${fx(h - w * 0.07)}" viewBox="0 0 150 100" preserveAspectRatio="xMidYMid slice" style="overflow:hidden">` +
  slab(0, 0, 150, 100, 'url(#bb-sunset)') +
  disc(98, 52, 17, '#fff3c4', 17, 0.5) +
  disc(98, 52, 12, '#fff8dc') +
  area('M0 56C20 44 34 46 48 53C58 47 70 49 82 56Z', '#c0719a') +
  area('M104 56C118 47 134 45 150 50V56Z', '#c0719a', 0.8) +
  slab(0, 56, 150, 44, '#3f9fb0') +
  line('M90 60H107M84 65H112M92 70H104M80 76H116M95 82H102', '#ffe9b8', 1.6, 0.85) +
  line('M8 66H26M40 72H60M120 68H140M20 80H36M126 80H144', '#8fd0d6', 1.2, 0.8) +
  put(BOAT, 58, 67, 0.34) +
  area('M0 100V84C16 80 34 84 50 100Z', '#f3d59a') +
  line('M16 92C20 76 20 60 14 44M30 96C32 82 38 72 44 62', '#7a4a2c', 2.6) +
  [
    [14, 44, 1],
    [44, 62, 0.72],
  ]
    // the leaves of each palm, spread out round the top of its trunk
    .map(([x, y, s]) =>
      put(
        [-160, -118, -74, -30, 8, 40]
          .map(
            (a) =>
              `<path transform="rotate(${a})" d="M0 0C10-7 20-5 27 4C17 0 9 1 0 2Z" style="fill:#2f7a54"/>`
          )
          .join(''),
        x,
        y,
        s
      )
    )
    .join('') +
  '</svg>';

/** The outline of a stamp w x h from its top left corner, a row of half holes along each side. */
function perforated(w, h) {
  const q = 2.4;
  /**
   * One side, `long`, going the way of (dx, dy): how many holes fit in it, each a step on from the
   * one before.
   */
  const side = (long, dx, dy) => {
    const n = Math.round(long / 8.6);
    const gap = (long / n - q * 2) / 2;
    return `l${fx(dx * gap)} ${fx(dy * gap)}a${q} ${q} 0 0 0 ${fx(dx * q * 2)} ${fx(dy * q * 2)}l${fx(dx * gap)} ${fx(dy * gap)}`.repeat(
      n
    );
  };
  return `M0 0${side(w, 1, 0)}${side(h, 0, 1)}${side(w, -1, 0)}${side(h, 0, -1)}Z`;
}

// what a stamp costs, in lines: each figure 6 wide and 10 tall
const FIGURES = {
  0: 'M3 0C-1 0-1 10 3 10S7 0 3 0Z',
  1: 'M1 2.200L3.600 0V10',
  2: 'M.4 2.600C.8-.8 6-.8 5.600 3C5.300 5.200 1.200 7.800.4 10H6',
  3: 'M.6 1.200C2-.8 5.800-.4 5.400 2.500C5.200 4.500 3.500 4.700 2.400 4.700C4 4.700 6 5.200 5.700 7.500C5.400 10.600 1.500 10.600.3 8.600',
  5: 'M5.400 0H1.200L.8 4.600C2.200 3.500 5.800 3.400 5.800 6.800C5.800 10.400 1.800 10.700.2 8.800',
  8: 'M3 4.600C.4 4.200.2 0 3 0S5.600 4.200 3 4.600C-.4 5 -.4 10 3 10S6.400 5 3 4.600Z',
};
/** A price at (x, y), its figures `s` times the size above. */
const price = (text, x, y, s, colour) =>
  [...text]
    .map(
      (c, i) =>
        `<path transform="translate(${fx(x + i * 8.4 * s)} ${fx(y)}) scale(${s})" d="${FIGURES[c]}" style="stroke:${colour};stroke-width:2;stroke-linecap:round;stroke-linejoin:round"/>`
    )
    .join('');

// ---------- the stars of the stamps, each about a middle of its own, facing right ----------
const BIPLANE =
  line('M2 9L-1 20M13 9L12 20', '#6b4a2a', 2) +
  disc(5.5, 22, 6.2, '#3a3a46') +
  disc(5.5, 22, 2.6, '#cfd5dd') +
  // the tail
  area('M-43-3C-50-8-51-18-47-21C-40-21-36-13-31-8Z', '#f6bf3a') +
  area('M-52-1.500Q-42-6-31-2.500Q-34 2.500-50 2.500Q-53 1-52-1.500Z', '#dc9d1c') +
  // the pilot, a rabbit, ears and scarf flying
  area('M-8-11C-15-9-20-14.5-28-10.5C-22-8.5-19-6-9-7.5Z', '#e8574a') +
  area('M-5-19.5C-11-26-22-28-27.5-23.5C-23-18.5-13-15.5-6-15.5Z', '#a9825f') +
  area('M-6-17C-13-20.5-23-20-27.5-15C-21.5-11.5-13-12-6-13.5Z', '#c9a37d') +
  area('M-9-16.8C-14-18.3-20-18-23.5-15.2C-19-13.6-14-14-9-14.8Z', '#f3b9b4') +
  disc(-3, -14.5, 5.6, '#c9a37d') +
  disc(1.8, -12.6, 3.1, '#f4e3cd', 2.5) +
  disc(4.4, -13.6, 1.1, '#e07a80', 0.9) +
  area('M-9-14.5A6.2 6.2 0 0 1 2.6-17.5L1.4-14.6L-3.4-15.8L-4.6-10C-7.4-10.4-9-12-9-14.5Z', '#7a4a2a') +
  line('M-2-16.6H1.5', '#3a3a46', 2.2) +
  disc(1, -16.4, 1.9, '#3a3a46') +
  disc(1.2, -16.4, 1.2, '#bfe3f2') +
  // the body
  area('M-45-4C-30-10-6-11 16-11C28-10 35-6 35 0C35 6 28 9.500 16 9.500C-6 9.500-28 5-45 0Z', POST_RED) +
  area('M-45-1C-28 3-6 5 34 3C32 7 26 9.500 16 9.500C-6 9.500-28 5-45 0Z', '#a3222c') +
  line('M-38-3.500C-22-6 0-6.500 20-6.300', '#ffe9c9', 2) +
  area('M22-10.600C30-9.500 36-6 36 0C36 6 30 9 22 9.300Z', '#59626f') +
  line('M27-8.500V7.500M31.500-6V5', '#7f8997', 1.4) +
  // the wings and what holds them
  line('M-10-22L-8 7M12-22L13 7', '#7a5230', 2) +
  line('M-10-22L13 7M12-22L-8 7', '#7a5230', 0.7) +
  area('M-19-24.500Q-4-30.500 20-25.500Q22.500-23 20-21H-17Q-21-21.500-19-24.500Z', '#f6bf3a') +
  area('M-18-22.500H21L20-21H-17Z', '#c98815') +
  area('M-16 7Q-2 2.500 19 6.500Q21 8.500 19 11H-14Q-18 10-16 7Z', '#f6bf3a') +
  area('M-15 9.300H20L19 11H-14Z', '#c98815') +
  // the propeller, a blur
  disc(39.5, -0.5, 2.8, '#e9f0f5', 18, 0.75) +
  disc(38, -0.5, 2.6, '#3a3a46', 3.2);

const WHALE =
  // the spout
  line('M14-22C14-32 7-37 0-35M14-22C14-33 21-38 28-35M14-22V-36', '#ffffff', 3.2) +
  line('M14-22C14-32 7-37 0-35M14-22C14-33 21-38 28-35M14-22V-36', '#a9ddec', 1.5) +
  // the body, tail up behind
  area(
    'M46 3C46-13 26-23 0-21.500C-20-20-32-9-39-5C-43-11-41-21-35-29C-43-30-48-24-49-17C-53-24-60-28-66-25C-65-15-57-6-48-2C-43 13-28 24-4 25.500C24 27 46 19 46 3Z',
    '#3c7db4'
  ) +
  area('M46 3C46-13 26-23 0-21.500C-9-21-16-18.500-22-15.500C-2-19 26-15 40-2Z', '#5b9ccd') +
  area('M46 3C40 8 20 12-4 11C-20 10.500-34 6-44 2C-36 16-24 24.500-4 25.500C24 27 46 19 46 3Z', '#e6f1f6') +
  line('M36 11C20 16 4 17-10 15M31 16C18 20 4 21-8 19.500M23 21C14 23.500 4 24-4 23', '#a8c4d6', 1.3) +
  area('M8 9C5 20-3 29-14 31C-14 22-8 12-2 7Z', '#2f6799') +
  disc(29, -2, 3.2, '#1d2c44') +
  disc(30, -3.2, 1.1, '#fff') +
  line('M44 5.500C38 9.500 32 9 27 6', '#28547d', 1.6) +
  disc(24, 4.5, 3, '#ef9a9a', 2, 0.6);

const ROCKET_FLAME =
  area('M-7.500 20C-11 31-4 36 0 48C4 36 11 31 7.500 20Z', '#ff7a2e') +
  area('M-4 20C-6 29-2 32 0 39C2 32 6 29 4 20Z', '#ffe27a');
const ROCKET =
  area('M-9 6C-20 10-23 21-21 31L-8 23Z', POST_RED) +
  area('M9 6C20 10 23 21 21 31L8 23Z', '#a3222c') +
  area('M0-42C11-31 14-12 10 23H-10C-14-12-11-31 0-42Z', '#fbf6ea') +
  area('M0-42C11-31 14-12 10 23H2C7-10 6-30 0-42Z', '#d9cdb8') +
  area('M0-42C6-36 9.500-28.500 11-21C4-19-4-19-11-21C-9.500-28.500-6-36 0-42Z', POST_RED) +
  area('M0-42C6-36 9.500-28.500 11-21L5.500-19.800C5-28 3-36 0-42Z', '#a3222c') +
  disc(0, -7, 7.4, '#f2b632') +
  disc(0, -7, 5.4, '#33407a') +
  line('M-3-9C-2-11 0-11.500 1.500-11', '#9fc4ea', 1.6) +
  slab(-11.5, 12, 23, 3.6, '#f2b632') +
  slab(-7, 22, 14, 3.4, '#59626f', 1);

const BOAT =
  line('M0-62V-2', '#7a5230', 2.4) +
  area('M2-59C17-44 26-24 28-9H2Z', '#fffdf5') +
  area('M2-42L16.500-42C20-36 22-31 24-26H2Z', POST_RED) +
  area('M-3-54C-13-37-21-21-25-9H-3Z', '#f6bf3a') +
  area('M0-62L-13-58L0-54Z', POST_RED) +
  area('M-31-5H34C31 6 23 12 14 12H-16C-25 12-30 3-31-5Z', '#8a4a2c') +
  area('M-31-5H34L33-1H-30.400Z', '#fff4dc') +
  line('M-26 5H29', '#6b3620', 1.4);

const TOUCAN =
  // its tail, and its feet on the branch
  area('M-12-6L-25 22L-15 25L-3-1Z', '#20202b') +
  area('M-14 0L-20 13L-13 15L-8 3Z', '#d2383f') +
  line('M-3-2V4M4-3V3', '#6f9ccc', 3) +
  // its body, wing, and pale throat
  area('M-13-1C-24-15-22-38-7-47C4-53 16-48 18-37C20-22 12-6 3 0Z', '#262633') +
  area('M-6-46C4-53 16-48 18-37C18-28 11-23 4-26C-3-29-8-38-6-46Z', '#fff6d8') +
  area('M-5-25C2-20 11-20 16-26C14-20 8-16 2-17C-2-18-4-21-5-25Z', '#f2b632') +
  area('M-15-5C-22-18-18-32-8-36C0-28 1-12-5-2Z', '#3a3a4b') +
  // the beak
  area('M15-45C28-52 47-46 51-30C42-34 28-33 15-31Z', '#ff9a2b') +
  area('M15-38C28-42 42-40 51-30C42-34 28-33 15-31Z', '#ef6a2a') +
  area('M44-41C49-38 51-34 51-30C48-32 45-33 41-33.500Z', '#262633') +
  line('M15-37C27-40 38-38 45-34', '#b8471c', 1.1) +
  // its eye
  disc(7, -40, 5, '#48b0dc') +
  disc(7.5, -40, 2.8, '#16161f') +
  disc(8.5, -41.2, 1, '#fff');

const GIRAFFE_PATCHES =
  'M-9-6L-1-10L5-3L-2 4L-10 2ZM8-12L15-13L17-5L9-2ZM-6-24L2-28L6-20L0-14L-7-16ZM8-31L14-32L15-22L9-18ZM-3-41L4-45L8-37L3-32L-4-34ZM9-49L13-50L14-40L10-37ZM0-57L6-60L9-53L5-49L-1-50Z';
const GIRAFFE_HEAD =
  // the far horn and ear, the head, the near ones
  line('M9-84L10-95', '#c98534', 3) +
  disc(10, -96.5, 3, '#6b3a1c') +
  area('M-5-70C-6-84 6-92 18-88C31-84 46-72 47-63C46-56 37-54 28-56C17-59 5-58-1-62Z', '#f4b64e') +
  area('M27-79C38-75 46-69 47-63C46-56 37-54 28-56C25-63 24-72 27-79Z', '#ffe2ac') +
  area('M-3-79C-13-85-21-83-24-78C-18-73-9-71-2-72Z', '#f4b64e') +
  area('M-5-78C-12-82-17-81-20-78C-16-75-10-74-5-74.500Z', '#e79aa0') +
  line('M3-85L2-97', '#e0a040', 3.4) +
  disc(2, -98.5, 3.4, '#6b3a1c') +
  disc(16, -76, 4.4, '#2b1c16', 5) +
  disc(17.4, -78, 1.5, '#fff') +
  line('M11-82C14-84.500 19-84 21.500-81', '#6b3a1c', 1.6) +
  line('M42-68V-66.500M44-61C38-58 32-59 28-61', '#8a5226', 1.7) +
  disc(27, -66, 3.4, '#ef9a7a', 2.2, 0.55);
/** A giraffe's neck, `tall` from its foot up to the head, and the head. */
const giraffe = (tall) => {
  let patches = '';
  for (let y = 0; y < tall + 40; y += 58)
    patches += `<path transform="translate(0 ${-y})" d="${GIRAFFE_PATCHES}" style="fill:#b06a2a"/>`;
  return (
    line(`M-13 8C-10 ${-tall * 0.5}-6 ${-tall}-3 ${-tall - 66}`, '#8a4a1e', 5) +
    area(
      `M-14 10C-11 ${fx(-tall * 0.5)}-7 ${fx(-tall)}-5 ${fx(-tall - 68)}L14 ${fx(-tall - 62)}C14 ${fx(-tall)} 17 ${fx(-tall * 0.5)} 22 10Z`,
      '#f4b64e'
    ) +
    patches +
    `<g transform="translate(0 ${-tall})">${GIRAFFE_HEAD}</g>`
  );
};

const KANGAROO =
  // tail, far leg and arm
  area('M-12-22C-26-18-40-20-50-32C-53-24-49-12-37-7C-26-3-12-7-5-13Z', '#a9622f') +
  area('M2-8L-4 3H17C21 3 21-2 17-3L9-6Z', '#8f4f26') +
  line('M20-45C26-42 31-41 35-36', '#8f4f26', 5) +
  // the body, its pale front, and the head
  area('M-17-20C-22-37-9-52 5-58C14-62 23-58 23-49C23-39 20-28 13-19C8-8-6-5-13-9Z', '#c07a43') +
  area(
    'M12-56C19-58 23-55 23-49C23-39 20-28 13-19C10-13 4-9-1-8C6-16 9-26 9-36C9-44 9-51 12-56Z',
    '#f0c79b'
  ) +
  area('M19-73C15-83 15-92 20-97C24-90 26-81 25-74Z', '#c07a43') +
  area('M20-76C18-83 18-89 20.500-92C22.500-87 23.500-81 23-76Z', '#eaa79b') +
  area('M26-73C26-83 29-91 35-94C36-86 34-79 31-72Z', '#a9622f') +
  area('M12-59C11-70 20-77 29-75C38-73 46-66 46-61C45-56 36-56 29-55C22-51 13-52 12-59Z', '#c07a43') +
  area('M34-69C41-67 46-64 46-61C45-56 36-56 30-55.500C29-60 30-65 34-69Z', '#f0c79b') +
  disc(28, -67.5, 2.6, '#2b1c16', 3) +
  disc(28.8, -68.6, 0.9, '#fff') +
  disc(45, -62, 2, '#4a2a1c', 1.6) +
  line('M43-58.500C39-57 36-57.500 34-59', '#8f4f26', 1.2) +
  // the young one looking out of its pocket
  area('M7-31C6-37 10-41 15-40C21-39 24-35 24-32C22-29 18-29 15-28C11-27 8-28 7-31Z', '#d99a63') +
  area(
    'M9-38C7-43 8-47 11-49C13-46 14-42 13-38.500ZM14-39C15-44 17-47 20-48C20-44 19-41 17-38.500Z',
    '#c07a43'
  ) +
  disc(15.5, -35, 1.5, '#2b1c16') +
  line('M2-24C8-19 16-21 19-28', '#8f4f26', 2) +
  // near arm, and the great hind leg
  line('M14-46C20-43 24-38 25-32', '#c07a43', 5.4) +
  area('M-14-26C-3-33 11-27 11-15C11-8 4-3-4-3C-13-5-20-15-14-26Z', '#cc864e') +
  area('M-6-7L-12 3C-13 6-10 7-8 7H16C20 7 20 2 16 1L4-1L6-8Z', '#cc864e');

/**
 * The seven stamps. wide: it lies on its side (126 x 100, or 100 x 122 standing).
 * back: its picture without the star; star: that, at [x, y, how big], and in
 * the class `cls` for how it moves; under: a flame below it, flickering; front:
 * what's in front of it; cost and its colour.
 */
const STAMPS = {
  // (a printer's slip like the famous one of 1918: the plane is upside down. The win puts it right)
  plane: {
    wide: true,
    cost: ['25', '#fff'],
    back:
      slab(0, 0, 126, 100, 'url(#bb-sky)') +
      disc(98, 28, 9, '#fff3c4') +
      area('M8 92V80C20 73 32 77 44 82C62 74 84 76 118 84V92Z', '#8fc98a') +
      area('M8 92V86C30 80 60 88 118 87V92Z', '#6bb074'),
    drift: true,
    star: `<g transform="scale(1 -1)">${BIPLANE}</g>`,
    at: [62, 52, 0.86],
    cls: 'bb-hovers',
  },
  whale: {
    wide: true,
    cost: ['10', '#fff'],
    back:
      slab(0, 0, 126, 100, '#d6eff0') +
      disc(26, 34, 11, '#ffd36b') +
      area('M8 92V54C24 48 36 60 52 54S82 48 96 55S112 52 118 54V92Z', '#4aa3b8'),
    star: WHALE,
    at: [66, 56, 0.74],
    cls: 'bb-bobs',
    front:
      area('M4 96V72C16 65 28 77 42 71S70 65 84 72S110 66 124 71V96Z', '#2f86a0') +
      line('M4 72C16 65 28 77 42 71S70 65 84 72S110 66 124 71', '#a9e0e6', 1.8) +
      line('M14 82C22 78 30 85 40 81M66 83C76 79 84 86 96 81', '#6fc0cf', 1.5),
  },
  rocket: {
    cost: ['50', '#fff'],
    back:
      slab(0, 0, 100, 122, 'url(#bb-night)') +
      line('M16 52h.01M36 58h.01M78 24h.01M84 66h.01M20 78h.01M66 94h.01M60 20h.01', '#fff', 2.4) +
      line('M28 72h.01M80 46h.01M50 22h.01M24 98h.01M74 106h.01', '#ffe9b8', 1.5) +
      area('M27 18A11 11 0 1 0 38 31A9.500 9.500 0 0 1 27 18Z', '#ffe9b8'),
    under: `<g transform="rotate(24)">${ROCKET_FLAME}</g>`,
    star: `<g transform="rotate(24)">${ROCKET}</g>`,
    at: [47, 62, 0.84],
    cls: 'bb-hovers',
  },
  giraffe: {
    cost: ['20', '#8a4a1e'],
    back:
      slab(0, 0, 100, 122, 'url(#bb-heat)') +
      disc(20, 22, 8.5, '#fff3c4') +
      area('M8 114V100C30 95 60 98 92 94V114Z', '#e09a42') +
      line('M80 96V72M80 82L72 74M80 80L87 73', '#8a5226', 2.6) +
      area('M62 74C62 67 70 64 77 66C82 61 92 64 94 72C90 76 66 77 62 74Z', '#7f9a3c'),
    star: giraffe(24),
    at: [36, 112, 0.84],
    cls: 'bb-chews',
  },
  toucan: {
    cost: ['5', '#fff'],
    back:
      slab(0, 0, 100, 122, 'url(#bb-jungle)') +
      area('M8 8H46C44 26 30 40 8 44Z', '#3f8f57') +
      line('M8 8C20 18 28 24 38 28M8 24C16 26 22 28 26 32M22 8C26 12 32 18 40 20', '#6fb87c', 1.5) +
      area('M92 114H58C60 98 74 86 92 84Z', '#2f7a4c') +
      line('M92 114C82 106 74 102 66 100M92 98C86 98 80 96 76 93', '#5fa974', 1.5),
    star: TOUCAN,
    at: [42, 86, 0.92],
    cls: 'bb-tilts',
    front:
      line('M4 95C30 88 60 92 96 84', '#8a5a34', 6.5) +
      line('M8 92.500C32 86 60 90 92 82.500', '#b98452', 1.8) +
      area('M70 88C76 78 86 78 92 82C88 90 78 92 70 88Z', '#6fbf6a'),
  },
  boat: {
    cost: ['8', '#fff'],
    back:
      slab(0, 0, 100, 122, 'url(#bb-sunset)') +
      disc(68, 58, 17, '#fff3c4', 17, 0.55) +
      disc(68, 58, 12, '#fff9e2') +
      area('M8 114V80C24 75 40 84 56 79S82 76 92 80V114Z', '#3f9fb0'),
    star: BOAT,
    at: [47, 86, 0.98],
    cls: 'bb-rocks',
    front:
      area('M4 118V92C16 86 28 97 42 91S70 86 96 92V118Z', '#2f86a0') +
      line('M4 92C16 86 28 97 42 91S70 86 96 92', '#a9e0e6', 1.8) +
      line('M16 103C24 99 32 106 42 102M58 105C66 101 74 108 84 103', '#6fc0cf', 1.5),
  },
  kangaroo: {
    cost: ['30', '#fff'],
    back:
      slab(0, 0, 100, 122, '#ffe0a8') +
      disc(26, 40, 10, '#fff6d8') +
      area('M8 88C22 72 34 70 44 74C58 64 78 66 92 78V114H8Z', '#e0803f') +
      area('M8 98C30 90 64 94 92 90V114H8Z', '#c9602f') +
      line('M20 100V94M17 100L15 95M23 100L25 95M80 98V93M77 98L75 94', '#8f8a3c', 1.6),
    star: KANGAROO,
    at: [50, 102, 0.8],
    cls: 'bb-hops',
  },
};

/**
 * A round postmark about its middle, 48 across, with its wavy lines running off to the right (to
 * 88). `o`: how strong its ink is.
 */
const postmark = (colour, o = 1) =>
  `<g style="stroke:${colour};stroke-opacity:${o};stroke-linecap:round"><circle r="23" style="stroke-width:2.200"/><circle r="13.500" style="stroke-width:1.400"/><circle r="18.200" style="stroke-width:4.600;stroke-linecap:butt;stroke-dasharray:2 1.700 3.200 1.700 1.200 1.700 2.600 1.700 3.600 4"/>` +
  `<path d="M27-14q7-6 14 0t14 0t14 0t14 0M28-5q7-6 14 0t14 0t14 0t14 0M28 4q7-6 14 0t14 0t14 0t14 0M27 13q7-6 14 0t14 0t14 0t14 0" style="stroke-width:2"/></g>` +
  `<g style="opacity:${o}" transform="scale(.5)">${PLANE_MARK.replace('fill:#fff', `fill:${colour}`)}</g>`;

/** Twine from one place to another, `w` thick: its shadow, and the twist in it. */
function twine([x0, y0], [x1, y1], w) {
  const long = Math.hypot(x1 - x0, y1 - y0);
  const [ux, uy] = [(x1 - x0) / long, (y1 - y0) / long];
  let twist = '';
  for (let d = w; d < long; d += w * 0.92) {
    const [x, y] = [x0 + ux * d, y0 + uy * d];
    twist += `M${fx(x - uy * w * 0.4 - ux * w * 0.35)} ${fx(y + ux * w * 0.4 - uy * w * 0.35)}L${fx(x + uy * w * 0.4 + ux * w * 0.35)} ${fx(y - ux * w * 0.4 + uy * w * 0.35)}`;
  }
  const way = `M${fx(x0)} ${fx(y0)}L${fx(x1)} ${fx(y1)}`;
  return (
    `<path d="${way}" transform="translate(${fx(w * 0.35)} ${fx(w * 0.5)})" style="stroke:#6b4517;stroke-opacity:.28;stroke-width:${fx(w * 1.15)}"/>` +
    `<path d="${way}" style="stroke:#c79a58;stroke-width:${fx(w)}"/>` +
    line(twist, '#8d6329', w * 0.2) +
    `<path d="${way}" transform="translate(${fx(-Math.abs(uy) * w * 0.22)} ${fx(-Math.abs(ux) * w * 0.22)})" style="stroke:#f0d29c;stroke-opacity:.75;stroke-width:${fx(w * 0.2)}"/>`
  );
}
// the bow where the twine crosses, about its knot, 100 across: loops first, then the ends, then the knot
const BOW = (() => {
  const loops =
    'M0 0C-16-30-46-34-48-16C-49-2-22 4 0 0C16-30 46-34 48-16C49-2 22 4 0 0M0 0C-10 12-18 26-34 34M0 0C10 14 14 28 30 38';
  /** All of it in one colour, `w` thick. dash: in dashes, as stroke-dasharray has it. */
  const rope = (colour, w, dash = '') =>
    `<path d="${loops}" style="stroke:${colour};stroke-width:${w};stroke-linecap:${dash ? 'butt' : 'round'}${dash ? `;stroke-dasharray:${dash}` : ''}"/>`;
  return (
    `<g transform="translate(2 4)" style="opacity:.26">${rope('#6b4517', 7.5)}</g>` +
    rope('#8d6329', 7.4) +
    rope('#d3a866', 5.6) +
    rope('#8d6329', 5.6, '1.400 5') +
    '<ellipse rx="8" ry="6.500" style="fill:#8d6329"/><ellipse rx="6.800" ry="5.300" style="fill:#dcb476"/><path d="M-3.500-4L-1 4M1.500-5L4 4" style="stroke:#8d6329;stroke-width:1.400;stroke-linecap:round"/>'
  );
})();

// a manila tag about the hole in its end, 100 long, hanging down: a rim round the hole, two red lines, and a heart
const TAG =
  '<path d="M-6-12L-17 2V84Q-17 90-11 90H11Q17 90 17 84V2L6-12Q0-17-6-12Z" transform="translate(2.500 4)" style="fill:#6b4517;fill-opacity:.26"/>' +
  '<path d="M-6-12L-17 2V84Q-17 90-11 90H11Q17 90 17 84V2L6-12Q0-17-6-12Z" style="fill:#f8e6bd"/>' +
  '<path d="M-13 4V83Q-13 86-10 86H10Q13 86 13 83V4L4.500-8Q0-11-4.500-8Z" style="stroke:#d2383f;stroke-width:1.400;stroke-opacity:.75"/>' +
  disc(0, 0, 4.6, '#d2383f') +
  disc(0, 0, 2.5, '#7a5424') +
  area(
    'M0 34C-10 27-9 16-3.500 16C-1.500 16 0 17.500 0 19.500C0 17.500 1.500 16 3.500 16C9 16 10 27 0 34Z',
    '#d2383f'
  ) +
  line('M-7 46H7M-7 55H7M-7 64H3', '#2c3d66', 1.8, 0.6);

// what's printed on the paper: this way up, handle with care, keep dry. Three marks, 24 x 28 about their middles
const CARE = [
  'M-6 9V-7M-11-2L-6-9L-1-2M6 9V-7M1-2L6-9L11-2M-11 13H11',
  'M-8-13H8L6.500-4C6 1 3 3 0 3S-6 1-6.500-4ZM0 3V12M-6 13H6M1-13L-1.500-9L2-6L0-2',
  'M0-7C-9-7-13-1-13 3C-10 1-7 1-4.500 3C-3 1 3 1 4.500 3C7 1 10 1 13 3C13-1 9-7 0-7ZM0 2V11C0 14 5 14 5 11M-8-14L-9-11M0-15V-11M8-14L9-11',
];

/**
 * Brown paper, W x H: ribbed (the stylesheet draws that), with flecks in it, and the creases of its
 * folds. M: what their sizes are parts of (the window's shorter side).
 */
function brownPaper(r, W, H, M) {
  let [dark, light] = ['', ''];
  const n = Math.round((W * H) / (M * M * 0.0042));
  for (let i = 0; i < n; i++) {
    const [x, y, a, l] = [r() * W, r() * H, r() * 360, M * between(r, 0.006, 0.02)];
    const [dx, dy] = go(0, 0, a, l);
    const d = `M${fx(x)} ${fx(y)}q${fx(dx * 0.5 + dy * 0.2)} ${fx(dy * 0.5 - dx * 0.2)} ${fx(dx)} ${fx(dy)}`;
    if (i % 3) dark += d;
    else light += d;
  }
  /** A crease between two places: light on one side of it, shade on the other. */
  const crease = (x0, y0, x1, y1) => {
    const w = M * 0.0035;
    const flat = Math.abs(x1 - x0) > Math.abs(y1 - y0);
    const d = `M${fx(x0)} ${fx(y0)}L${fx(x1)} ${fx(y1)}`;
    return (
      `<path d="${d}" style="stroke:#a5783c;stroke-opacity:.34;stroke-width:${fx(w)}"/>` +
      `<path d="${d}" transform="translate(${flat ? 0 : fx(w)} ${flat ? fx(w) : 0})" style="stroke:#fff3d8;stroke-opacity:.7;stroke-width:${fx(w)}"/>`
    );
  };
  return (
    line(dark, '#a5783c', Math.max(0.6, M * 0.0016), 0.3) +
    line(light, '#fff6e0', Math.max(0.6, M * 0.0016), 0.6) +
    crease(0, H * 0.31, W, H * 0.325) +
    crease(0, H * 0.7, W, H * 0.69) +
    crease(W * 0.42, 0, W * 0.41, H)
  );
}

/**
 * Where everything on the paper goes. x and y are parts of the window, sizes parts of its shorter
 * side (but for the two stamps that are stuck on an envelope: those go by where that one is).
 */
function mailPlan() {
  const { W, H, wide } = view();
  // (in a window that's hardly taller than it's wide everything is smaller, or it would lie on top of
  // each other)
  const snug = wide ? 1 : Math.max(0.64, Math.min(1, H / W / 1.75));
  const M = Math.min(W, H) * snug;
  // envelopes: [front (0), another front (1) or back (2), x, y, how wide, how far it's turned]
  const envelopes = wide
    ? [
        [1, 0.93, 0.2, 0.46, 9],
        [0, 0.15, 0.2, 0.52, -8],
        [2, 0.12, 0.86, 0.5, 9],
        [0, 0.91, 0.9, 0.5, -11],
      ]
    : [
        [1, 0.99, 0.385, 0.78, 13],
        [0, 0.34, 0.115, 0.82, -7],
        [2, 0.1, 0.83, 0.76, 11],
      ];
  const card = wide ? [0.45, 0.93, 0.36, -6] : [0.88, 0.925, 0.62, -10];
  // stamps: [which, x, y, how wide, how far it's turned]
  const stamps = wide
    ? [
        ['plane', 0.168, -0.099, 0.155, -8],
        ['toucan', 0.018, -0.07, 0.12, -8],
        ['rocket', 0.545, 0.2, 0.135, 8],
        ['giraffe', 0.545, 0.79, 0.135, -4],
        ['boat', 0.95, 0.54, 0.14, 7],
        ['whale', 0.69, 0.885, 0.17, 5],
        ['kangaroo', 0.325, 0.86, 0.15, -6],
      ]
    : [
        ['plane', 0.245, -0.127, 0.25, -7],
        ['toucan', 0.01, -0.084, 0.19, -7],
        ['rocket', 0.13, 0.36, 0.2, 7],
        ['giraffe', 0.125, 0.665, 0.205, -6],
        ['boat', 0.875, 0.62, 0.2, 6],
        ['whale', 0.63, 0.895, 0.25, -5],
        ['kangaroo', 0.15 + (1 - snug) * 0.4, 0.94 - (1 - snug) * 0.12, 0.21, 4], // (clear of the seal)
      ];
  const [, ex, ey] = envelopes[1]; // (the envelope that the first two are on)
  return {
    W,
    H,
    M,
    wide,
    envelopes: envelopes.map(([kind, x, y, w, turn]) => ({ kind, x: x * W, y: y * H, w: w * M, turn })),
    card: { x: card[0] * W, y: card[1] * H, w: card[2] * M, turn: card[3] },
    stamps: stamps.map(([id, x, y, w, turn], i) => {
      // where a stamp goes, how it's turned, and k: how big its drawing comes out (some lie on
      // their side)
      const it = STAMPS[id];
      const [bw, bh] = it.wide ? [126, 100] : [100, 122];
      const k = (w * M) / bw;
      const at = i < 2 ? { x: ex * W + x * M, y: ey * H + y * M } : { x: x * W, y: y * H };
      return { id, ...at, turn, k, bw, bh };
    }),
    knot: wide ? [W * 0.545, H * 0.5] : [W * 0.27, H * 0.54],
    care: wide ? [0.4, 0.6, 0.034] : [0.6, 0.585, 0.055],
  };
}

/**
 * A stamp (one of mailPlan's): paper, picture, its star moving in the picture, what's in front of
 * that, and the price. `i`: its number, so that they don't all move at once.
 */
function stampAt({ id, x, y, turn, k, bw, bh }, i) {
  const { back, front = '', star, under, at, cls, cost, drift } = STAMPS[id];
  const edge = perforated(bw, bh);
  const [w, h] = [bw * k, bh * k];
  const [ax, ay, s] = at;
  const box = `0 0 ${bw} ${bh}`;
  const window8 = `8 8 ${bw - 16} ${bh - 16}`; // (the picture has a white edge, 8 wide)
  const all = 'style="position:absolute;inset:0;width:100%;height:100%"';
  return el(
    'bb-stamp',
    {
      left: `${fx(x - w / 2)}px`,
      top: `${fx(y - h / 2)}px`,
      width: `${fx(w)}px`,
      height: `${fx(h)}px`,
      '--turn': deg(turn),
      '--delay': `${fx(-i * 1.7)}s`,
    },
    `<svg viewBox="${box}" ${all}>${`<path d="${edge}" transform="translate(1.600 2.600)" style="fill:#6b4517;fill-opacity:.3"/>`}${area(edge, '#fffdf6')}<svg x="8" y="8" width="${bw - 16}" height="${bh - 16}" viewBox="${window8}" style="overflow:hidden">${back}</svg></svg>` +
      `<div class="bb-window" style="left:${fx(800 / bw)}%;top:${fx(800 / bh)}%;right:${fx(800 / bw)}%;bottom:${fx(800 / bh)}%">` +
      (drift
        ? `<div class="bb-clouds"><svg viewBox="0 0 220 84">${[0, 110].map((dx) => area(`M${dx + 10} 26C${dx + 8} 19 ${dx + 17} 16 ${dx + 21} 20C${dx + 25} 13 ${dx + 36} 15 ${dx + 36} 22C${dx + 42} 21 ${dx + 43} 28 ${dx + 37} 28H${dx + 14}C${dx + 11} 28 ${dx + 10} 27 ${dx + 10} 26ZM${dx + 66} 60C${dx + 64} 54 ${dx + 72} 51 ${dx + 76} 55C${dx + 80} 48 ${dx + 91} 51 ${dx + 91} 57C${dx + 97} 57 ${dx + 97} 63 ${dx + 92} 63H${dx + 70}C${dx + 67} 63 ${dx + 66} 62 ${dx + 66} 60Z`, '#fff', 0.9)).join('')}</svg></div>`
        : '') +
      `<div class="bb-star"><div class="${cls}">${under ? `<svg class="bb-flicker" viewBox="${window8}">${put(under, ax, ay, s)}</svg>` : ''}<svg viewBox="${window8}">${put(star, ax, ay, s)}</svg></div></div>` +
      (front ? `<svg viewBox="${window8}">${front}</svg>` : '') +
      `</div><svg viewBox="${box}" ${all}>${price(cost[0], bw - 13 - cost[0].length * 9, bh - 23, 1.05, cost[1])}</svg>`
  );
}

// a pigeon from above, flying to the right, about its middle: its body with a letter under its beak, and one wing (the other is that one turned over)
const PIGEON =
  area('M-22 0L-44-9C-47-5-47 5-44 9Z', '#7f93ab') +
  line('M-41-6L-26-1M-42 0H-26M-41 6L-26 1', '#5f7590', 1.4) +
  area('M28 0C26-8 12-11-2-10C-16-9-25-4-28 0C-25 4-16 9-2 10C12 11 26 8 28 0Z', '#a9b9cb') +
  area('M27 0C25-6 18-9 10-9.500C14-5 14 5 10 9.500C18 9 25 6 27 0Z', '#5f9a94') +
  disc(27, 0, 8.4, '#7488a2', 7) +
  area('M34-2L41 0L34 2Z', '#3a3a46') +
  disc(29.5, -4.2, 1.6, '#e8743a') +
  disc(29.5, 4.2, 1.6, '#e8743a') +
  `<g transform="translate(47 0) rotate(8)">${slab(-7, -10, 15, 20, '#fffdf6', 1)}${line('M-7-10L.5 0L-7 10', '#cbb48a', 1)}${disc(1, 0, 2.6, POST_RED)}</g>`;
const PIGEON_WING =
  area('M14-6C14-22 6-44-14-54C-22-50-26-38-24-26C-22-16-18-9-12-6Z', '#b9c7d6') +
  area('M6-28C2-40-6-50-14-54C-22-50-26-38-24-26C-16-34-4-34 6-28Z', '#6b7f98') +
  line('M11-19C2-23-10-23-20-17M12.500-13C4-16-6-16-16-11', '#4a5a72', 3);
/** The pigeon with its wings beating ('bb-bird'), or its shadow ('bb-birdshade'), filling its place. */
const pigeon = (cls) =>
  `<div class="${cls}"><svg viewBox="-60 -60 120 120" class="bb-wing">${PIGEON_WING}</svg><svg viewBox="-60 -60 120 120" class="bb-wing bb-other">${PIGEON_WING}</svg><svg viewBox="-60 -60 120 120">${PIGEON}</svg></div>`;

/**
 * Airmail: brown paper tied up with twine, envelopes with striped edges, a
 * letter sealed with wax, a postcard, and stamps whose pictures move. A pigeon
 * goes over now and then with a letter.
 */
function airmail(r) {
  const p = mailPlan();
  const { W, H, M, knot, card } = p;
  layout.airmail = p;
  let still = brownPaper(r, W, H, M);
  // (printed on the paper, so it goes under everything)
  {
    const [x, y, s] = p.care;
    CARE.forEach((d, i) => {
      still += `<g transform="translate(${fx(x * W + (i - 1) * M * s * 1.35)} ${fx(y * H)}) scale(${fx(M * s * 0.034)})">${line(d, '#8d6329', 2.1, 0.62)}</g>`;
    });
  }
  const w = M * 0.0125;
  still += twine([knot[0], -9], [knot[0], H + 9], w) + twine([-9, knot[1]], [W + 9, knot[1]], w);
  {
    // the tag, on a thread from the knot
    const [x, y] = [knot[0] + M * 0.075, knot[1] + M * 0.055];
    still += line(
      `M${fx(knot[0])} ${fx(knot[1])}Q${fx(knot[0] + M * 0.02)} ${fx(knot[1] + M * 0.05)} ${fx(x)} ${fx(y)}`,
      '#a07a42',
      M * 0.004
    );
    still += `<g transform="translate(${fx(x)} ${fx(y)}) rotate(-34) scale(${fx(M * 0.0019)})">${TAG}</g>`;
  }
  still += put(BOW, ...knot, M * 0.0021);
  still += `<g transform="translate(${fx(card.x)} ${fx(card.y)}) rotate(${card.turn})">${postcard(card.w, card.w * 0.68)}</g>`;
  p.envelopes.forEach(({ kind, x, y, w: ew, turn }, i) => {
    // an envelope: from the back, with its seal (kind 2), or from the front, on white paper (0) or
    // bluish (1)
    const eh = ew * 0.6;
    still += `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${turn})">${
      kind === 2
        ? envelopeBack(ew, eh, ['#e4eef4', '#f3f8fa', '#b7c9d6'])
        : envelopeFront(r, ew, eh, i, kind ? { paper: '#f2f7fb' } : {})
    }</g>`;
  });
  let h = defs(MAIL_PAINT) + el('bg-glow bb-kraft', {}) + screen(still);
  h += p.stamps.map(stampAt).join('');
  // the postmark on the envelope at the top, over the two stamps on it
  {
    const [a, b] = p.stamps;
    const s = (b.bw * b.k) / 62;
    h += screen(
      `<g transform="translate(${fx(b.x - b.bw * b.k * 0.42)} ${fx(b.y + b.bh * b.k * 0.2)}) rotate(${fx(a.turn - 4)}) scale(${fx(s)})">${postmark('#3b3f66', 0.62)}</g>`
    );
  }
  // the pigeon, its shadow on the paper below it
  const s = M * 0.27;
  h += el(
    'bb-pigeon',
    {
      left: `${fx(-s * 1.4)}px`,
      top: `${fx(H * 0.36)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--dx': `${fx(W + s * 2.4)}px`,
      '--dy': `${fx(-H * 0.16)}px`,
      '--rest': p.wide ? 0.63 : 0.4, // (how far across it is with motion reduced)
    },
    pigeon('bb-birdshade') + pigeon('bb-bird')
  );
  return `<div class="bg-full bb-desk">${h}</div>`;
}

// ---------- the win: the stars out of their stamps ----------
// the toucan flying, about its middle: the body, and a wing about its shoulder
const TOUCAN_FLYING =
  area('M-24-2L-54 6L-52 15L-22 9Z', '#20202b') +
  area('M-26 7L-44 13L-41 18L-22 11Z', '#d2383f') +
  area('M-32 3C-28-11-8-17 10-15C22-14 29-7 28 2C26 13 9 18-8 16C-21 15-31 10-32 3Z', '#262633') +
  area('M8-15C20-16 29-8 28 2C25 10 16 14 8 13C2 5 2-7 8-15Z', '#fff6d8') +
  area('M4 8C10 12 20 11 26 6C22 12 14 15 6 14C4 13 3 10 4 8Z', '#f2b632') +
  area('M26-11C40-17 58-12 62 4C52 0 40 2 27 5Z', '#ff9a2b') +
  area('M26-3C40-7 54-6 62 4C52 0 40 2 27 5Z', '#ef6a2a') +
  area('M54-7C60-4 62 0 62 4C58 2 54 1 50 .8Z', '#262633') +
  line('M27-3C38-6 48-5 56-1', '#b8471c', 1.1) +
  disc(17, -6, 5, '#48b0dc') +
  disc(17.5, -6, 2.8, '#16161f') +
  disc(18.5, -7.2, 1, '#fff');
const TOUCAN_WING =
  area('M12 4C10-16-8-40-34-52C-36-34-28-8-12 6C-4 10 8 10 12 4Z', '#2f2f3e') +
  area('M12 4C10-16-8-40-34-52C-30-36-16-10 12 4Z', '#4a4a5e') +
  line('M-31-42C-26-24-18-10-8-1M-24-44C-18-28-8-12 2-1', '#20202b', 1.4);
// the water the boat sails out on
const SWELL =
  area('M-62 26C-60 10-44 4-28 8C-12 12 0 6 14 6C32 6 50 8 62 26C40 34-40 34-62 26Z', '#2f86a0') +
  area('M-52 22C-40 14-22 16-8 20C10 24 34 20 54 24C36 31-36 31-52 22Z', '#4aa3b8') +
  line('M-60 22C-56 9-42 4-28 8C-12 12 0 6 14 6C32 6 48 8 60 22', '#c9f0f2', 2.6);
// a small letter, 24 x 16 about its middle
const NOTELET =
  slab(-12, -8, 24, 16, '#fffdf6', 1.5) +
  area('M-12-8L0 2.500L12-8Z', '#efe2c6') +
  line('M-11.500-7.500L0 2.500L11.500-7.500', '#cbb48a', 0.9) +
  area(
    'M0 4.800C-3.800 2-3.400-1.600-1.400-1.600C-.6-1.600 0-1 0-.4C0-1 .6-1.600 1.400-1.600C3.400-1.600 3.800 2 0 4.800Z',
    POST_RED
  );

/**
 * Where the star of a stamp (one of mailPlan's) is, in px: its own (0, 0), and how big it's drawn
 * (px to each of its units).
 */
function starOf({ id, x, y, turn, k, bw, bh }) {
  const [ax, ay, s] = STAMPS[id].at;
  const [dx, dy] = [(ax - bw / 2) * k, (ay - bh / 2) * k];
  const a = (turn * Math.PI) / 180;
  return {
    x: x + dx * Math.cos(a) - dy * Math.sin(a),
    y: y + dx * Math.sin(a) + dy * Math.cos(a),
    s: s * k,
  };
}

/**
 * Win: every picture leaves its stamp: the plane rolls the right way up and
 * flies across, dropping letters; the toucan flies off, the rocket goes up,
 * the whale leaps, the boat sails away, the kangaroo jumps along the bottom
 * and the giraffe stretches its neck to watch. Postmarks come thumping down.
 */
function airmailWin(r, W, H) {
  const { M, wide, stamps } = layout.airmail;
  let h = '';
  // ---- the postmarks, under everything that flies ----
  const places = wide
    ? [
        [0.42, 0.13],
        [0.7, 0.33],
        [0.3, 0.42],
        [0.82, 0.68],
        [0.44, 0.7],
        [0.08, 0.55],
        [0.6, 0.55],
        [0.8, 0.08],
      ]
    : [
        [0.74, 0.215],
        [0.28, 0.265],
        [0.62, 0.75],
        [0.3, 0.8],
        [0.68, 0.45],
        [0.34, 0.47],
        [0.8, 0.8],
        [0.12, 0.2],
      ];
  places.forEach(([x, y], i) => {
    // a postmark comes down here, in one of three inks, a quarter of a second after the one before
    const s = M * (wide ? 0.0031 : 0.0042) * between(r, 0.9, 1.15);
    h += sprite(
      'bb-thump',
      W * x - 26 * s,
      H * y - 26 * s,
      116 * s,
      52 * s,
      '-26 -26 116 52',
      postmark(['#3b3f66', POST_RED, POST_BLUE][i % 3], 0.66),
      {
        'transform-origin': `${fx(26 * s)}px ${fx(26 * s)}px`,
        '--turn': deg(between(r, -32, 24)),
        '--t': `${fx(0.375 + i * 0.25)}s`,
      }
    );
  });

  // ---- the stars ----
  const at = Object.fromEntries(stamps.map((s) => [s.id, { ...starOf(s), turn: s.turn, stamp: s }]));
  /**
   * What a star's flight starts from, as variables for the stylesheet: how it's turned and how big
   * it is in its stamp. `k`: px to a unit of its drawing at its biggest; more: other variables.
   */
  const from = (id, k, more) => ({
    '--turn': deg(at[id].turn),
    '--s': (at[id].s / k).toFixed(4),
    ...more,
  });
  /**
   * The star of stamp `id` in a place of its own, (0, 0) of its drawing where that is in the stamp.
   * cls: how it moves; k and vars: see `from`; then its drawing's reach, [x, y, w, h], and `inner`,
   * the drawing.
   */
  const star = (cls, id, k, [bx, by, bw, bh], inner, vars) =>
    el(
      cls,
      {
        left: `${fx(at[id].x + bx * k)}px`,
        top: `${fx(at[id].y + by * k)}px`,
        width: `${fx(bw * k)}px`,
        height: `${fx(bh * k)}px`,
        'transform-origin': `${fx(-bx * k)}px ${fx(-by * k)}px`,
        ...from(id, k, vars),
      },
      inner
    );
  /** A drawing (`inner`, in the box [x, y, w, h]) that fills its place. */
  const full = (box, inner, cls = '') =>
    `<svg${cls ? ` class="${cls}"` : ''} viewBox="${box.join(' ')}">${inner}</svg>`;
  /**
   * How far it is from the star of stamp `id` to a place on the screen (x and y in parts of it), in
   * px.
   */
  const to = (id, x, y) => [`${fx(W * x - at[id].x)}px`, `${fx(H * y - at[id].y)}px`];
  const big = M * (wide ? 0.0026 : 0.0034); // px to a unit

  // the giraffe: its neck comes up out of the top of its stamp
  {
    const { stamp } = at.giraffe;
    const k = at.giraffe.s * 1.12;
    const tall = Math.min(170, (H * (wide ? 0.4 : 0.26)) / k);
    const box = [-40, -tall - 104, 100, tall + 114];
    const foot = [(50 - stamp.bw / 2) * stamp.k, (stamp.bh / 2 - 8) * stamp.k];
    const [gw, gh] = [84 * stamp.k, (tall + 124) * k];
    h += el(
      'bb-periscope',
      {
        left: `${fx(stamp.x + foot[0] - gw / 2 - k * 30)}px`,
        top: `${fx(stamp.y + foot[1] - gh)}px`,
        width: `${fx(gw + k * 60)}px`,
        height: `${fx(gh)}px`,
        'transform-origin': `50% ${fx(gh - foot[1])}px`,
        transform: `rotate(${stamp.turn}deg)`,
      },
      el(
        'bb-stretch',
        {
          left: `${fx(k * 30 + (STAMPS.giraffe.at[0] - 8) * stamp.k + box[0] * k)}px`,
          bottom: `${fx(-(box[1] + box[3]) * k + (stamp.bh - 8 - STAMPS.giraffe.at[1]) * stamp.k)}px`,
          width: `${fx(box[2] * k)}px`,
          height: `${fx(box[3] * k)}px`,
          '--down': `${fx((tall - 24 * (at.giraffe.s / k)) * k)}px`,
        },
        full(box, giraffe(tall))
      )
    );
  }
  // the boat, away over the paper on a wave of its own (its bow is on the left)
  {
    const box = [-64, -66, 128, 98];
    const [x, y] = to('boat', wide ? 0.34 : -0.2, wide ? 0.62 : 0.66);
    h += star('bb-sailoff', 'boat', big, box, `<div class="bb-swell">${full(box, BOAT + SWELL)}</div>`, {
      '--x': x,
      '--y': y,
    });
  }
  // the kangaroo, off along the bottom in great jumps
  {
    const box = [-56, -100, 106, 110];
    const [x, y] = to('kangaroo', 1.2, wide ? 0.95 : 0.985);
    h += star(
      'bb-bounding',
      'kangaroo',
      big,
      box,
      `<div class="bb-jump" style="--up:${fx(-M * (wide ? 0.13 : 0.17))}px">${full(box, KANGAROO)}</div>`,
      { '--x': x, '--y': y }
    );
  }
  // the whale, up and over, with a splash as it goes and as it comes back
  {
    const box = [-70, -42, 120, 78];
    const k = big * 1.05;
    const [cx, cy] = [at.whale.x, at.whale.y];
    /** `n` drops of water thrown up by the whale, `t` seconds into the win. */
    const splash = (t, n) => {
      const drops = [];
      for (let i = 0; i < n; i++) {
        const [x, y] = go(0, 0, between(r, -70, 70), M * between(r, 0.04, 0.17));
        drops.push([x, y, M * between(r, 0.012, 0.03), dot(i % 2 ? '#e9fbff' : '#8fd4e4', '74, 163, 184')]);
      }
      return cluster('bv-puff', cx, cy, drops, { '--turn': '8deg', '--d': '1s', '--t': `${t}s` });
    };
    h += splash(0.625, 16);
    h += star('bb-breach', 'whale', k, box, full(box, WHALE), {
      '--x': `${fx(M * (wide ? 0.14 : 0.12))}px`,
      '--y': `${fx(-M * (wide ? 0.42 : 0.5))}px`,
    });
    h += splash(2.5, 18);
  }
  // the rocket, up through the top of the screen, smoke behind it
  {
    const box = [-24, -46, 48, 98];
    const k = big * 1.1;
    const [x, y] = to('rocket', wide ? 0.62 : 0.82, -0.32);
    const [ex, ey] = [parseFloat(x), parseFloat(y)];
    for (let i = 0; i < 7; i++) {
      const f = 0.02 + (i / 7) * 0.55;
      const s = M * between(r, 0.08, 0.13);
      h += sprite(
        'bb-smoke',
        at.rocket.x + ex * f - s / 2,
        at.rocket.y + ey * f + M * 0.05 - s / 2,
        s,
        s,
        '-24 -24 48 48',
        disc(-6, 4, 14, '#fff') +
          disc(8, 6, 13, '#fbf1e2') +
          disc(1, -7, 13, '#fff') +
          disc(4, 10, 10, '#efe0cb'),
        { '--t': `${fx(0.875 + Math.sqrt(f) * 0.9)}s`, '--a': deg(between(r, -60, 60)) }
      );
    }
    h += star('bb-launch', 'rocket', k, box, full(box, ROCKET_FLAME, 'bb-roars') + full(box, ROCKET), {
      '--x': x,
      '--y': y,
      '--tilt': deg((Math.atan2(ex, -ey) * 180) / Math.PI),
    });
  }
  // the toucan, off across the screen
  {
    const box = [-58, -58, 124, 116];
    const [x, y] = to('toucan', 1.25, wide ? 0.27 : 0.4);
    const wing = `<div class="bb-beats">${full(box, `<g transform="translate(-4 -4)">${TOUCAN_WING}</g>`)}</div>`;
    h += star(
      'bb-flyoff',
      'toucan',
      big * 0.9,
      box,
      `<div class="bb-farwing">${wing}</div>${full(box, TOUCAN_FLYING)}${wing}`,
      { '--x': x, '--y': y }
    );
  }
  // the plane: it goes out at the right, comes back in at the left, and flies across dropping letters
  {
    const box = [-54, -32, 98, 62];
    const k = big * 1.25;
    const y2 = wide ? 0.3 : 0.33;
    for (let i = 0; i < 6; i++) {
      const s = M * between(r, 0.075, 0.1);
      const x = W * (0.12 + i * 0.15);
      h += sprite('bb-flutter', x - s / 2, H * (y2 - i * 0.012), s, s * 0.8, '-15 -12 30 24', NOTELET, {
        '--dx': `${fx(M * between(r, -0.1, 0.12))}px`,
        '--dy': `${fx(H * between(r, 0.32, 0.6))}px`,
        '--a': deg(between(r, 14, 34) * (i % 2 ? 1 : -1)),
        '--t': `${fx(1.5 + (0.12 + i * 0.15) * 1.25)}s`,
      });
    }
    const [x1, y1] = to('plane', 1.22, wide ? 0.05 : 0.02);
    const [xa, ya] = to('plane', -0.35, y2 + 0.07);
    const [xb, yb] = to('plane', 1.3, y2 - 0.09);
    h += star('bb-flypast', 'plane', k, box, full(box, BIPLANE), {
      '--x1': x1,
      '--y1': y1,
      '--xa': xa,
      '--ya': ya,
      '--xb': xb,
      '--yb': yb,
    });
  }
  return h;
}

// ======================================================================
// Prehistoric
// ======================================================================
// A valley of ferns on a misty morning. Two great long-necks stand at the
// sides, with a nest of eggs on the bank between them. A neck is a chain of
// joints, each a piece inside the one before it: a small turn at every joint
// makes it sway, and in the win big ones bring its head down to the nest.

const FERNS = [
  ['#8fc25a', '#5f9a3c'],
  ['#74ad4c', '#4b8536'],
  ['#5b9440', '#38702f'],
];

/**
 * A frond growing up from (0, 0), `long` px along its stem, bending over by
 * `bend` degrees on its way: leaflets down both sides, light on one and dark on
 * the other. leaf: the longest leaflet, as a part of its length; n: how many
 * pairs; stem: how thick that is, as a part of its length.
 */
function frond(long, bend, [light, dark], { leaf = 0.24, n = 17, stem = 0.012 } = {}) {
  let [x, y] = [0, 0];
  let way = 'M0 0';
  const sides = ['', ''];
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    const a = bend * t ** 1.35;
    [x, y] = go(x, y, a, long / n);
    way += `L${fx(x)} ${fx(y)}`;
    const l = long * leaf * Math.sin(Math.PI * (0.1 + t * 0.86)) ** 0.8 * (1 - t * 0.25);
    [-1, 1].forEach((side, k) => {
      // the leaflet on this side of the stem; they lean forward more the nearer they are to the tip
      const lean = a + side * (66 - t * 26);
      const [tx, ty] = go(x, y, lean, l);
      const [ax, ay] = go(x, y, lean - side * 21, l * 0.52);
      const [bx, by] = go(x, y, lean + side * 13, l * 0.5);
      sides[k] +=
        `M${fx(x)} ${fx(y)}Q${fx(ax)} ${fx(ay)} ${fx(tx)} ${fx(ty)}Q${fx(bx)} ${fx(by)} ${fx(x)} ${fx(y)}Z`;
    });
  }
  return (
    area(sides[bend < 0 ? 1 : 0], light) + area(sides[bend < 0 ? 0 : 1], dark) + line(way, dark, long * stem)
  );
}

/**
 * Fronds fanning out from (0, 0), the tallest `long` px. tones: light and dark (see FERNS); n: how
 * many; spread: how far to each side they go, in degrees.
 */
function fern(r, long, tones, n = 7, spread = 62) {
  let h = '';
  for (let i = 0; i < n; i++) {
    const side = n > 1 ? (i / (n - 1)) * 2 - 1 : 0;
    const a = side * spread + between(r, -6, 6);
    h += `<g transform="rotate(${fx(a * 0.55)})">${frond(long * between(r, 0.8, 1) * (1 - Math.abs(side) * 0.22), a * 0.9 + (side < 0 ? -22 : 22), tones, { n: 13 })}</g>`;
  }
  return h;
}

/**
 * A tree fern standing on (0, 0), `tall` px to its crown: a rough trunk, fronds arching out on top.
 * tones: theirs, light and dark (see FERNS); then the bark and its scars; crown: how long the
 * fronds are, in parts of its height; n: how many.
 */
function treeFern(r, tall, tones, [bark, rough], { crown = 0.62, n = 9 } = {}) {
  const w = tall * 0.045;
  const lean = between(r, -0.05, 0.05) * tall;
  let scars = '';
  for (let y = tall * 0.05; y < tall * 0.93; y += tall * 0.055)
    scars += `M${fx(lean * (y / tall) - w * 0.8)} ${fx(-y)}q${fx(w * 0.8)} ${fx(w * 0.5)} ${fx(w * 1.6)} 0`;
  let top = '';
  for (let i = 0; i < n; i++) {
    const side = (i / (n - 1)) * 2 - 1;
    const long = tall * crown * between(r, 0.86, 1.04) * (0.8 + 0.2 * Math.abs(side));
    top += `<g transform="rotate(${fx(side * 66)})">${frond(long, (side || 0.2) * between(r, 62, 84), tones, { n: 12, leaf: 0.21 })}</g>`;
  }
  return (
    area(
      `M${fx(-w * 1.5)} 0Q${fx(-w * 0.7)} ${fx(-tall * 0.3)} ${fx(lean - w * 0.75)} ${fx(-tall)}H${fx(lean + w * 0.75)}Q${fx(w * 0.8)} ${fx(-tall * 0.3)} ${fx(w * 1.5)} 0Z`,
      bark
    ) +
    line(scars, rough, Math.max(0.7, w * 0.22)) +
    `<g transform="translate(${fx(lean)} ${fx(-tall * 0.99)})">${top}</g>`
  );
}

/**
 * `n` horsetails standing on (0, 0), the tallest `tall` px: jointed stems with a ring of needles at
 * each joint. Their colours: the stems', and the needles'.
 */
function horsetails(r, tall, [stem, joint], n = 5) {
  let h = '';
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * tall * 0.13 + between(r, -0.03, 0.03) * tall;
    const t = tall * between(r, 0.6, 1);
    const w = tall * 0.022;
    let [needles, rings] = ['', ''];
    for (let y = t * 0.16; y < t * 0.93; y += t * 0.115) {
      const l = tall * 0.11 * (1 - (y / t) * 0.62);
      for (const a of [-62, -38, 38, 62]) {
        const [tx, ty] = go(x, -y, a, l);
        needles += `M${fx(x)} ${fx(-y)}Q${fx((x + tx) / 2)} ${fx((-y + ty) / 2 + l * 0.16)} ${fx(tx)} ${fx(ty)}`;
      }
      rings += `M${fx(x - w * 0.5)} ${fx(-y)}h${fx(w)}`;
    }
    h +=
      line(needles, joint, Math.max(0.6, tall * 0.006), 0.9) +
      area(
        `M${fx(x - w / 2)} 0L${fx(x - w * 0.28)} ${fx(-t)}Q${fx(x)} ${fx(-t - w * 2.4)} ${fx(x + w * 0.28)} ${fx(-t)}L${fx(x + w / 2)} 0Z`,
        stem
      ) +
      line(rings, joint, tall * 0.012);
  }
  return h;
}

// a ginkgo's leaf hanging from (0, 0), 20 tall: a fan with a cleft in it
const GINKGO = (light, dark) =>
  area('M0 6C-5 8-11 12-13 19C-9 23-4 21-.8 18.500L0 15L.8 18.500C4 21 9 23 13 19C11 12 5 8 0 6Z', light) +
  area('M0 6C5 8 11 12 13 19C9 23 4 21 .8 18.500L0 15Z', dark) +
  line('M0 0V7M0 7L-7.500 17M0 7L-3 17M0 7L3.500 17M0 7L8 17', '#7f9a2c', 0.7);

/** A bough of ginkgo hanging in from the left at (0, 0), `long` px out, its leaves in twos and threes. */
function ginkgoBough(r, long) {
  let leaves = '';
  const bark = '#7a5a34';
  let twigs = '';
  for (let i = 1; i <= 9; i++) {
    const t = i / 9;
    const [x, y] = [long * t, long * (0.34 * t * t - 0.02)];
    const side = i % 2 ? 1 : -0.35;
    const l = long * between(r, 0.1, 0.17);
    const [tx, ty] = [x + l * 0.35, y + l * side];
    twigs += `M${fx(x)} ${fx(y)}Q${fx(x + l * 0.1)} ${fx(y + l * side * 0.6)} ${fx(tx)} ${fx(ty)}`;
    for (let k = 0; k < 3; k++) {
      const s = long * between(r, 0.0052, 0.0074);
      const pale = r() < 0.4;
      leaves += `<g transform="translate(${fx(tx + (k - 1) * long * 0.03)} ${fx(ty)}) rotate(${fx((k - 1) * -38 + between(r, -14, 14))}) scale(${s.toFixed(4)})">${GINKGO(pale ? '#d9d95e' : '#b9cf55', pale ? '#bcc04a' : '#94b040')}</g>`;
    }
  }
  return (
    area(
      `M0 ${fx(-long * 0.055)}Q${fx(long * 0.55)} ${fx(-long * 0.01)} ${fx(long)} ${fx(long * 0.32)}Q${fx(long * 0.5)} ${fx(long * 0.05)} 0 ${fx(long * 0.03)}Z`,
      bark
    ) +
    line(twigs, bark, long * 0.009) +
    leaves
  );
}

/**
 * One of the stone towers far off, `w` wide and `tall` high, standing on (x, y): steep sides, trees
 * on top and here and there on its ledges, lit from the right.
 */
function tower(r, x, y, w, tall, [stone, lit, green]) {
  const c = between(r, -0.1, 0.1); // (how far its top is to one side)
  const [a, b] = [between(r, 0.26, 0.36), between(r, 0.24, 0.34)]; // (half its width there)
  const top = y - tall;
  /** A place on its side, `t` of the way down: -1 the left one, 1 the right. */
  const edge = (side, t) => x + (c * (1 - t) + side * (side < 0 ? a : b) * (1 + t * t * 0.9)) * w;
  let bushes = '';
  const n = 5;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const q = w * between(r, 0.085, 0.13);
    bushes += oval(
      edge(-1, 0) + (edge(1, 0) - edge(-1, 0)) * t,
      top + w * 0.05 * Math.abs(t - 0.5) - q * 0.4,
      q,
      q * 0.82
    );
  }
  for (let i = 0; i < 3; i++) {
    const t = between(r, 0.14, 0.6);
    const q = w * between(r, 0.05, 0.08);
    bushes += oval(edge(i % 2 ? 1 : -1, t) - (i % 2 ? 1 : -1) * q * 0.5, top + tall * t, q * 1.2, q * 0.62);
  }
  let [left, right] = ['', ''];
  // both sides go down in steps, each a little further out than the last
  for (let i = 1; i <= 6; i++) {
    const t = i / 6;
    const back = w * between(r, 0.01, 0.045);
    left += `L${fx(edge(-1, t - 0.04) + back)} ${fx(top + tall * (t - 0.03))}L${fx(edge(-1, t))} ${fx(top + tall * t)}`;
    right += `L${fx(edge(1, t - 0.04) - back)} ${fx(top + tall * (t - 0.03))}L${fx(edge(1, t))} ${fx(top + tall * t)}`;
  }
  const [l0, r0, mid] = [edge(-1, 0), edge(1, 0), x + (c + 0.08) * w];
  return (
    area(`M${fx(l0)} ${fx(top)}${left}H${fx(edge(1, 1))}V${fx(y)}H${fx(l0)}Z`, stone) +
    area(
      `M${fx(r0)} ${fx(top)}${right}H${fx(mid + w * 0.06)}L${fx(mid - w * 0.03)} ${fx(top + tall * 0.6)}L${fx(mid + w * 0.03)} ${fx(top + tall * 0.3)}L${fx(mid - w * 0.02)} ${fx(top)}Z`,
      stone
    ) +
    area(
      `M${fx(r0)} ${fx(top)}${right}H${fx(mid + w * 0.06)}L${fx(mid - w * 0.03)} ${fx(top + tall * 0.6)}L${fx(mid + w * 0.03)} ${fx(top + tall * 0.3)}L${fx(mid - w * 0.02)} ${fx(top)}Z`,
      lit
    ) +
    area(bushes, green)
  );
}

// far off by the lake: a long-neck and one with three horns, each standing on (0, 0) and looking to the right, about 60 wide
const FAR_LONGNECK =
  'M18-19C20-30 22-42 27-49C29-53 35-53 38-50C39-48 36-46 32-46C29-40 28-26 26-14C25-10 23-9 22-8V0H18L17-8C10-7 2-7-4-8L-6 0H-10L-11-9C-18-10-26-9-36-3C-28-13-18-18-8-19C2-22 12-22 18-19Z';
const FAR_HORNED =
  'M-26-5C-24-17-10-21 2-19C6-24 14-25 17-20C22-19 26-14 28-9C24-8 20-7 16-8C14-6 12-6 10-6V0H6L5-6H-8L-9 0H-13L-14-7C-18-8-22-7-26-5ZM17-19L23-26L21-17ZM21-16L29-20L24-13Z';

// the pale light round the sun, the lake, what's mirrored in it, and the moss
const VALLEY_PAINT =
  rad('bb-dawn', [
    [0, '#fffdf0', 0.95],
    [0.3, '#fff6d6', 0.6],
    [1, '#fff6d6', 0],
  ]) +
  lin('bb-water', [
    [0, '#d9efe3'],
    [1, '#a9d8cf'],
  ]) +
  lin('bb-mirror', [
    [0, '#7fb9a6', 0.42],
    [1, '#7fb9a6', 0],
  ]) +
  lin('bb-moss', [
    [0, '#a9cf6c'],
    [0.5, '#82b34e'],
    [1, '#5c9240'],
  ]);

/** Where the things in the valley go. */
function valleyPlan() {
  const { W, H, M, wide } = view();
  const lake = H * (wide ? 0.5 : 0.53); // the far shore
  const bank = wide ? H * 0.78 : H * 0.8; // the near one, in the middle of the screen
  const nest = { x: W * 0.5, y: H * (wide ? 0.942 : 0.915), w: M * (wide ? 0.27 : 0.42) };
  // the tower the waterfall comes down: its middle, width and height
  const falls = wide
    ? { x: W * 0.5, w: M * 0.27, tall: M * 0.33 }
    : { x: W * 0.4, w: M * 0.3, tall: M * 0.42 };
  return { W, H, M, wide, lake, bank, nest, falls };
}

/**
 * The valley as far as the near bank, in two parts, for the waterfall to go between: towers of stone
 * and the lake with a herd at its edge; and the trees in the mist that stand in the lake, on their spits
 * of land, mirrored in it. Returns { far, trees, top: how high the trees reach }. (Where everything
 * goes: see valleyPlan.)
 */
function valley(r, { W, H, M, wide, lake, bank, falls }) {
  let h = '';
  // the sun, low and pale
  const [sx, sy] = wide ? [W * 0.6, H * 0.25] : [W * 0.62, H * 0.28];
  h += disc(sx, sy, M * 0.42, 'url(#bb-dawn)') + disc(sx, sy, M * 0.085, '#fffbe8');
  // the towers, the furthest almost gone in the mist; the waterfall comes down one of the nearer ones
  /** A row of `n` of them, about `w` wide and `tall` high (in parts of M), standing at `y`. */
  const row = (n, tones, w, tall, y) => {
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5 + between(r, -0.3, 0.3)) / n) * W;
      h += tower(r, x, y, M * w * between(r, 0.75, 1.25), M * tall * between(r, 0.55, 1.1), tones);
    }
  };
  row(wide ? 11 : 5, ['#dfeed6', '#e9f3dd', '#d3e7cb'], 0.17, wide ? 0.36 : 0.5, lake + M * 0.02);
  row(wide ? 7 : 3, ['#c9e2ca', '#d8ebd3', '#b6d7b6'], 0.21, wide ? 0.27 : 0.36, lake + M * 0.02);
  h += tower(r, falls.x, lake + M * 0.02, falls.w, falls.tall, ['#b7d8bf', '#cae4ca', '#9ccaa3']);

  // the lake, light lying on it, and the towers mirrored in it
  h += slab(0, lake, W, H - lake, 'url(#bb-water)');
  let glints = '';
  for (let i = 0; i < 34; i++) {
    const t = r() ** 1.5;
    const [x, y] = [r() * W, lake + (bank + M * 0.08 - lake) * (0.05 + t * 0.95)];
    glints += `M${fx(x)} ${fx(y)}h${fx(M * between(r, 0.02, 0.07) * (0.5 + t))}`;
  }
  {
    const [w, deep] = [falls.w * 0.36, (bank - lake) * 0.7];
    h += `<path d="M${fx(falls.x - w)} ${fx(lake)}H${fx(falls.x + w)}L${fx(falls.x + w * 0.8)} ${fx(lake + deep)}H${fx(falls.x - w * 0.8)}Z" style="fill:url(#bb-mirror)"/>`;
  }
  h += line(glints, '#f3fbef', Math.max(0.8, M * 0.0026), 0.75);
  // the far shore, and who has come down to drink
  h += area(
    `M0 ${fx(lake + M * 0.014)}V${fx(lake - M * 0.006)}Q${fx(W * 0.25)} ${fx(lake - M * 0.022)} ${fx(W * 0.5)} ${fx(lake - M * 0.006)}T${fx(W)} ${fx(lake - M * 0.004)}V${fx(lake + M * 0.014)}Q${fx(W * 0.7)} ${fx(lake + M * 0.004)} ${fx(W * 0.45)} ${fx(lake + M * 0.012)}T0 ${fx(lake + M * 0.014)}Z`,
    '#a9cfa0'
  );
  for (const [d, x, size, way] of wide
    ? [
        [FAR_LONGNECK, 0.37, 1.1, 1],
        [FAR_LONGNECK, 0.425, 0.8, 1],
        [FAR_LONGNECK, 0.402, 0.42, 1],
        [FAR_HORNED, 0.6, 0.85, -1],
        [FAR_HORNED, 0.645, 0.95, -1],
        [FAR_HORNED, 0.622, 0.42, -1],
      ]
    : [
        [FAR_LONGNECK, 0.52, 1, 1],
        [FAR_LONGNECK, 0.6, 0.5, 1],
        [FAR_HORNED, 0.75, 0.85, -1],
      ]) {
    const k = M * 0.0021 * size;
    const y = lake + M * 0.012;
    h +=
      put(area(d, '#86b596'), W * x, y, way * k, k) +
      put(area(d, '#86b596', 0.3), W * x, y + M * 0.003, way * k, -k * 0.8);
  }

  // spits of land with tree ferns on them, in the middle distance
  let [mirrored, spits] = ['', ''];
  let top = lake;
  for (const [x, y, w, trees] of wide
    ? [
        [
          0.265,
          0.18,
          0.5,
          [
            [0.09, 0.29],
            [-0.18, 0.16],
            [0.19, 0.15],
          ],
        ],
        [
          0.77,
          0.27,
          0.56,
          [
            [0.2, 0.35],
            [-0.14, 0.22],
            [-0.22, 0.13],
          ],
        ],
      ]
    : [
        [
          0.2,
          0.2,
          0.62,
          [
            [0.02, 0.36],
            [0.2, 0.22],
          ],
        ],
        [
          0.86,
          0.36,
          0.6,
          [
            [-0.06, 0.4],
            [-0.23, 0.2],
          ],
        ],
      ]) {
    const [px, py] = [W * x, lake + (bank - lake) * y];
    spits +=
      disc(px, py + M * 0.016, M * w * 0.52, '#7fb9a6', M * 0.028, 0.4) +
      disc(px, py, M * w * 0.5, '#9fcb8c', M * 0.026) +
      disc(px - M * w * 0.05, py - M * 0.006, M * w * 0.42, '#b3d89a', M * 0.017);
    const water = py + M * 0.03; // (where the spit's near edge is in the lake)
    /** Something that grows there, at (gx, gy), and the same upside down in the water. */
    const grows = (gx, gy, plant) => {
      spits += `<g transform="translate(${fx(gx)} ${fx(gy)})">${plant}</g>`;
      mirrored += `<g transform="translate(${fx(gx)} ${fx(water)}) scale(1 -.82)">${plant}</g>`;
    };
    for (const [dx, tall] of trees) {
      grows(px + dx * M, py, treeFern(r, M * tall, ['#a5d08a', '#83ba7b'], ['#a9a583', '#8f8f70'], { n: 8 }));
      top = Math.min(top, py - M * tall * 1.5);
    }
    grows(px + M * w * 0.24, py + M * 0.006, horsetails(r, M * 0.13, ['#9cca86', '#7bb374'], 4));
  }
  // (what's mirrored is paler, and still water breaks it up a little)
  let ripples = '';
  for (let y = lake + M * 0.03; y < bank + M * 0.05; y += M * 0.026 * (1 + (y - lake) / (bank - lake)))
    for (let x = W * 0.06 * Math.sin(y); x < W; x += M * 0.34)
      ripples += `M${fx(x)} ${fx(y)}h${fx(M * (0.16 + 0.08 * Math.sin(x + y)))}`;
  return {
    far: h,
    trees: `<g opacity=".42">${mirrored}</g>${line(ripples, '#c4e4da', M * 0.006, 0.75)}${spits}`,
    top,
  };
}

/** The print of a great foot in the moss, `q` px from its middle to its edge. */
function footprint(x, y, q) {
  let h =
    disc(x, y, q * 1.15, '#4f8638', q * 0.6, 0.55) +
    disc(x, y + q * 0.08, q * 0.95, '#6b9a3f', q * 0.45, 0.6);
  for (const dx of [-0.7, 0, 0.7])
    h += disc(x + dx * q, y - q * (0.62 - Math.abs(dx) * 0.2), q * 0.24, '#4f8638', q * 0.15, 0.55);
  return h;
}

/**
 * What grows on the near bank: moss in light and shade, ferns, horsetails, stones, and the prints
 * of great feet. (Where everything goes: see valleyPlan.)
 */
function nearBank(r, { W, H, M, wide, bank, nest }) {
  const pts = Array.from({ length: 11 }, (_, i) => {
    // the edge of the bank from left to right: lowest in the middle, and a little uneven
    const t = i / 10;
    return [W * t, bank + M * (0.055 * Math.cos((t - 0.5) * 5.6) - 0.025) + M * between(r, -0.01, 0.01)];
  });
  let h = `<path d="${lumps(pts)}" transform="translate(0 ${fx(M * 0.012)})" style="stroke:#6fae9c;stroke-opacity:.45;stroke-width:${fx(M * 0.03)}"/>`;
  h += land(pts, W, H, 'url(#bb-moss)');
  h += line(lumps(pts), '#c5e08a', M * 0.008, 0.9);
  // moss: patches of light and shade
  for (let i = 0; i < 16; i++) {
    const [x, y] = [r() * W, bank + M * 0.06 + r() * (H - bank)];
    const q = M * between(r, 0.05, 0.14);
    h += disc(x, y, q * 1.6, i % 2 ? '#a7cf68' : '#5f9a41', q * 0.36, 0.3);
  }
  // great footprints, going down to the water
  const prints = wide
    ? [
        [0.315, 0.93, 1],
        [0.345, 0.865, 0.8],
        [0.392, 0.835, 0.66],
        [0.7, 0.95, 1],
        [0.672, 0.875, 0.8],
      ]
    : [
        [0.8, 0.965, 1],
        [0.72, 0.905, 0.8],
        [0.77, 0.86, 0.66],
      ];
  for (const [x, y, s] of prints) h += footprint(W * x, H * y, M * 0.038 * s);
  // stones, ferns and horsetails, but none in front of the nest
  for (let i = 0; i < (wide ? 9 : 6); i++) {
    const x = r() * W;
    const y = bank + M * 0.09 + r() * (H - bank - M * 0.1);
    if (Math.abs(x - nest.x) < nest.w * 0.75) continue;
    const q = M * between(r, 0.012, 0.028);
    h +=
      disc(x + q * 0.2, y + q * 0.3, q * 1.2, '#3f7030', q * 0.5, 0.35) +
      disc(x, y, q, '#a9ad93', q * 0.62) +
      disc(x - q * 0.2, y - q * 0.18, q * 0.6, '#cdd0b8', q * 0.3);
  }
  const plants = wide
    ? [
        [0.245, 0.845, 'h', 0.2],
        [0.36, 0.8, 'f', 0.13],
        [0.665, 0.805, 'f', 0.12],
        [0.765, 0.86, 'h', 0.17],
        [0.2, 0.93, 'f', 0.19],
        [0.8, 0.94, 'f', 0.2],
      ]
    : [
        [0.3, 0.815, 'f', 0.12],
        [0.74, 0.818, 'h', 0.17],
        [0.2, 0.89, 'h', 0.2],
        [0.86, 0.895, 'f', 0.17],
      ];
  for (const [x, y, kind, s] of plants)
    h += `<g transform="translate(${fx(W * x)} ${fx(H * y)})">${disc(0, 0, M * s * 0.5, '#3f7030', M * s * 0.09, 0.3)}${kind === 'h' ? horsetails(r, M * s, ['#8fc25a', '#4b8536']) : fern(r, M * s, FERNS[1])}</g>`;
  return h;
}

// ---------- the long-necks ----------
// Each looks to the right (the one on the right is turned over). They are drawn
// in units of their own: the neck is 100 long (more on a phone), the head 24.

// the parts of the neck, from the shoulders up: how long each is
const NECK = [15, 14, 13, 12, 11, 10, 9, 8, 8];
/** Half the neck's thickness, `up` of the way along it (0 to 100). */
const thick = (up) => 8.4 - 5.3 * (up / 100) ** 0.75;
// which way each part points as they stand: degrees from straight up, to the right
const STANDING = [12, 7, 2, -1, -2, 0, 5, 13, 24];
/** The same for a neck in an arch, from `a` at its foot to `b` at its top, turning most in the middle. */
const arch = (a, b) => [0, 0.06, 0.2, 0.41, 0.64, 0.83, 0.94, 0.985, 1].map((q) => a + (b - a) * q);
/** Where a neck standing so ends, from its foot. `long`: how long it is, 100 if it isn't stretched. */
const endOf = (angles, long) => angles.reduce(([x, y], a, i) => go(x, y, a, (NECK[i] * long) / 100), [0, 0]);
/**
 * The arch of a neck `long` that ends at (x, y) from its foot, or as near to that as it can: found
 * by trying, in smaller and smaller steps.
 */
function archTo(x, y, long) {
  let [a, b] = [0, 130];
  /** How far from there it ends. */
  const miss = (a, b) => {
    const end = endOf(arch(a, b), long);
    return Math.hypot(end[0] - x, end[1] - y);
  };
  for (let step = 32; step > 0.2; step /= 2) {
    for (let tries = 0; tries < 8; tries++) {
      const near = [
        [a + step, b],
        [a - step, b],
        [a, b + step],
        [a, b - step],
        [a + step, b + step],
        [a - step, b - step],
        [a + step, b - step],
        [a - step, b + step],
      ].sort((p, q) => miss(...p) - miss(...q))[0];
      if (miss(...near) >= miss(a, b)) break;
      [a, b] = near;
    }
  }
  return arch(a, b);
}

// their colours: [the skin, its dark back, its pale throat, its marks]
const HIDES = {
  blue: ['#74adb4', '#54909a', '#ecf2dc', '#3f7883'],
  sand: ['#e6ad62', '#cb8742', '#fcedcb', '#ab652c'],
};

/**
 * Part `i` of a neck `long`, from (0, 0) up: its box (from its left and top to its right and foot),
 * and its drawing. Its top is round: the next part turns on that. Its colours are one of HIDES;
 * blue: does it have stripes, not spots?
 */
function neckPart(i, long, [skin, back, throat, marks], blue) {
  const from = NECK.slice(0, i).reduce((a, b) => a + b, 0);
  const l = (NECK[i] * long) / 100;
  const [r0, r1] = [thick(from), thick(from + NECK[i])];
  const f = fx;
  /** How far its round top rises `q` of the way from its middle to its edge. */
  const rise = (q) => r1 * Math.sqrt(1 - q * q);
  /**
   * From the left edge or the right one (-1, 1) in to `q` of the way to it, over the round top. (Its inner
   * edge is straight up to the joint, where the next part's begins, so that they meet.)
   * `foot`: how high its inner edge starts.
   */
  const ribbon = (side, q, foot = 0.6) =>
    `M${f(side * r0 * q)} ${f(foot)}L${f(side * r1 * q)} ${f(-l)}V${f(-l - rise(q))}A${f(r1)} ${f(r1)} 0 0 ${side < 0 ? 0 : 1} ${f(side * r1)} ${-l}L${f(side * r0)} .6Z`;
  // (its skin goes only just under its back and its throat: all the way, it would show as a thin line at each joint)
  let h =
    area(
      `M${f(-r0 * 0.44)} .6H${f(r0 * 0.46)}L${f(r1 * 0.46)} ${f(-l)}V${f(-l - rise(0.46))}A${f(r1)} ${f(r1)} 0 0 0 ${f(-r1 * 0.44)} ${f(-l - rise(0.44))}V${f(-l)}Z`,
      skin
    ) +
    area(ribbon(-1, 0.4), back) +
    // (cut off at a slant where it joins the chest, for when the neck bends there)
    area(ribbon(1, 0.42, i ? 0.6 : -r0 * 0.55), throat);
  // the folds of its throat, and its marks: stripes round the back of the blue one, spots on the other
  let folds = '';
  for (let y = 2; y < l; y += 3.6) {
    const q = r0 + ((r1 - r0) * y) / l;
    folds += `M${f(q * 0.5)} ${f(-y)}Q${f(q * 0.75)} ${f(-y + 0.9)} ${f(q * 0.96)} ${f(-y - 0.2)}`;
  }
  h += line(folds, back, 0.45, 0.45);
  for (let y = l * 0.25; y < l; y += l * 0.5) {
    const q = r0 + ((r1 - r0) * y) / l;
    h += blue
      ? area(
          `M${f(-q)} ${f(-y - 1.6)}Q${f(-q * 0.3)} ${f(-y - 1.5)} ${f(q * 0.18)} ${f(-y + 0.4)}Q${f(-q * 0.4)} ${f(-y + 1)} ${f(-q)} ${f(-y + 1.7)}Z`,
          marks,
          0.8
        )
      : disc(-q * 0.5, -y, q * 0.2, marks, q * 0.24, 0.85) +
        (y < l / 2 ? disc(-q * 0.02, -l * 0.5, q * 0.14, marks, q * 0.17, 0.7) : '');
  }
  return [[-r0 - 0.5, -l - r1 - 0.5, r0 + 0.8, 1.2], h];
}

/**
 * Its head, the back of its skull at (0, 0), without the jaw. (The one that isn't blue has lashes.)
 */
const headOf = ([skin, back, throat, marks], blue) =>
  area(
    'M-3.400 2C-4.600-3-2-6.800 2-7.200C4-9.600 8-10.200 10-7.600C12-6 14.500-4 17.500-2.800C20.500-1.800 21.600.6 20.800 2.400C19.500 4 15 4.300 10.500 4.200C5.500 4.600 1.500 5.600-1.500 4.800C-3 4.300-3.400 3.400-3.400 2Z',
    skin
  ) +
  area(
    'M-3.400 2C-4.600-3-2-6.800 2-7.200C4-9.600 8-10.200 10-7.600C6.500-8 4-6 2.500-4.500C.5-2.500-1.500 0-3.400 2Z',
    back
  ) +
  area(
    'M13-2.200C15 0 15.500 2.500 14.500 4.200C18 4 20 3.500 20.800 2.400C21.600.6 20.500-1.800 17.500-2.800C16-3.300 14.500-3 13-2.200Z',
    throat,
    0.55
  ) +
  line('M20.400 2.700C17 3.800 12.500 3.700 8.500 2.400', marks, 0.65) +
  disc(18.2, -1.3, 0.7, marks, 0.5) +
  disc(9.5, 1, 1.9, blue ? '#e79a92' : '#ee8f6a', 1.2, 0.5) +
  // its eye
  disc(6.2, -3, 2.1, '#fffdf2', 2.3) +
  disc(6.5, -2.9, 1.6, '#33261c', 1.9) +
  disc(7.1, -3.7, 0.6, '#fff') +
  (blue ? '' : line('M4.200-4.600L3-5.800M5.400-5.200L4.800-6.700M6.900-5.300L7-6.800', marks, 0.5));
/** Its lower jaw (it chews). */
const jawOf = ([, , throat, marks]) =>
  area(
    'M7.500 2.200C11 3.800 16 4.200 20 3C19.600 5 15.500 6.400 11 6.200C7 6 4.500 4.500 5 2.600Z',
    throat
  ) + line('M7 5.400C10 6.500 15 6.300 18.500 4.700', marks, 0.3, 0.5);
/** Its eyelid (it blinks). */
const lidOf = ([, back, , marks]) =>
  disc(6.3, -3, 2.5, back, 2.7) + line('M4.200-2.200Q6.300-.9 8.500-2.300', marks, 0.55);

/**
 * Its body, standing (the bank hides its legs): the foot of its neck at (0, 0). It has stripes if
 * it's blue, or else spots.
 */
const bodyOf = ([skin, back, throat, marks], blue) =>
  area(
    'M8.100 1.700A8.300 8.300 0 0 0-1.700-8.100C-7-9.300-11-10.500-17-12C-28-15-38-16.500-50-14C-66-11-76-2-88 8C-104 20-128 26-156 24C-130 34-104 34-86 28C-84 34-82 38-79 40C-60 48-34 49-14 43C2 38 9.900 20 8.100 1.700Z',
    skin
  ) +
  // (its back is round over the shoulder, which only shows once the neck bends)
  area(
    'M6.500-5.200A8.300 8.300 0 0 0-1.700-8.100C-7-9.300-11-10.500-17-12C-28-15-38-16.500-50-14C-66-11-76-2-88 8C-104 20-128 26-156 24C-126 27-104 23-86 13C-70 4-56-3-42-2.500C-30-2-22 2.500-13 3.800C-7 4.500-3.800 2-3.300-.700C-2-4 2-5.500 6.500-5.200Z',
    back
  ) +
  area(
    'M8.100 1.700C9.900 20 2 38-14 43C-34 49-60 48-79 40C-58 38-36 39-19 33C0 27 4.800 13 3.500.700L4.500-4L8.700 1Z',
    throat
  ) +
  line(
    'M5.200 5.500Q7.500 6.800 9.200 6.200M5.300 9.500Q7.500 11 9.400 10.500M4.800 13.500Q7 15.500 9 15.200',
    back,
    0.45,
    0.45
  ) +
  (blue
    ? area(
        'M-12-10.700Q-10-3-13 3.700Q-17-2-19-12.500ZM-30-14.500Q-27-6-31 0Q-35-6-36-15.300ZM-46-14.600Q-44-5-49 4Q-52-5-52-13.500ZM-62-9.500Q-61 1-67 9Q-69-1-67-6.500ZM-78-.5Q-79 9-86 16Q-86 8-83 4Z',
        marks,
        0.75
      )
    : disc(-14, -4.5, 2.4, marks, 2.8, 0.8) +
      disc(-25, -7, 3, marks, 2.6, 0.8) +
      disc(-36, -9.5, 3.4, marks, 2.8, 0.8) +
      disc(-48, -7, 3.8, marks, 3, 0.8) +
      disc(-30, 1, 2.6, marks, 2.2, 0.7) +
      disc(-60, -3, 3.4, marks, 2.8, 0.8) +
      disc(-42, 4, 3.2, marks, 2.6, 0.7) +
      disc(-71, 4, 3, marks, 2.3, 0.7));

/**
 * A long-neck's neck and head in motion: every part inside the one below it.
 * hide: which of HIDES; size: px to one of its units; long: its neck's length;
 * bent, low: how the parts of its neck and its head point once it has bent
 * down; delay: how many seconds into its movements it starts.
 */
function neckOf({ hide, size, long, bent, low }, delay) {
  const colours = HIDES[hide];
  const blue = hide === 'blue';
  /** Some of its units, in px. */
  const px = (n) => `${fx(n * size)}px`;
  /**
   * A picture in its units about its joint, in the box from (x0, y0) to (x1, y1). cls: its class.
   */
  const part = ([x0, y0, x1, y1], inner, cls = '') =>
    `<svg${cls ? ` class="${cls}"` : ''} viewBox="${fx(x0)} ${fx(y0)} ${fx(x1 - x0)} ${fx(y1 - y0)}" style="left:${px(x0)};top:${px(y0)};width:${px(x1 - x0)};height:${px(y1 - y0)}">${inner}</svg>`;
  /**
   * A joint `up` units along the part before it, and what's on it (`inner`). In degrees: `a` how
   * far it's turned as it stands, `b` how much further when it bends down, `sway` how far it swings
   * (0: not at all). wait: seconds into its swing.
   */
  const joint = (up, a, b, sway, wait, inner) =>
    el(
      `bb-joint${sway ? ' bb-swaying' : ''}`,
      {
        top: px(-up),
        '--a': deg(a),
        '--b': deg(b),
        ...(sway && { '--w': deg(sway), '--delay': `${fx(-delay - wait)}s` }),
      },
      inner
    );
  // the head looks a little down as it stands
  const [stood, turned] = [6 - STANDING[8], low - bent[8]];
  let h = joint(
    (NECK[8] * long) / 100,
    stood,
    turned - stood,
    2.4,
    0,
    `<div class="bb-chew">${part([3.5, 1, 21.5, 7.5], jawOf(colours))}</div>${part([-5, -11, 22.5, 7], headOf(colours, blue))}${part([3, -6.5, 9.5, 0.5], lidOf(colours), 'bb-lid')}`
  );
  for (let i = 8; i >= 0; i--) {
    const [a, b] = [STANDING[i] - (STANDING[i - 1] ?? 0), bent[i] - (bent[i - 1] ?? 0)];
    h = joint(
      i ? (NECK[i - 1] * long) / 100 : 0,
      a,
      b - a,
      i % 2 ? 1.3 + i * 0.2 : 0, // (every other one is enough, and half the work)
      (8 - i) * 0.22,
      part(...neckPart(i, long, colours, blue)) + h
    );
  }
  return h;
}

/**
 * Where the two of them stand, how big they are, and how they bend down to the nest: what neckOf
 * takes, and x and y, the feet of their necks. (Where everything else goes: see valleyPlan.)
 */
function giants({ W, H, M, wide, nest }) {
  return [
    { hide: 'blue', left: true, k: 1 },
    { hide: 'sand', left: false, k: 0.8 },
  ].map(({ hide, left, k }) => {
    // On a phone their feet are below the screen, close to its sides, and their
    // necks (which are longer there) run up them. On a wide screen they stand
    // behind the bank, near enough to the nest to reach it.
    const long = wide ? 100 : 123;
    const size = ((H * (wide ? 0.49 : 0.9)) / long) * k;
    const y = H * (wide ? (left ? 0.66 : 0.7) : 1.06);
    const x = wide ? Math.max(W * 0.1, nest.x - nest.w * 0.5 - size * 92) : M * (left ? -0.03 : 0.02); // (from its side of the screen)
    // where its nose goes, by the outermost baby; how the neck gets there depends on
    // which way the head looks then, and the other way round: a few rounds settle it
    const nose = [nest.x - nest.w * (wide ? 0.5 : 0.42) - x, nest.y - nest.w * (wide ? 0.38 : 0.44) - y];
    let low = 30;
    let bent;
    for (let i = 0; i < 6; i++) {
      const back = go(nose[0], nose[1], 90 + low, -20.5 * size); // (the back of its head)
      bent = archTo(back[0] / size, back[1] / size, long);
      low = (low + Math.min(50, Math.max(8, bent[8] - 105))) / 2;
    }
    return { hide, left, size, long, x: left ? x : W - x, y, bent, low };
  });
}

// ---------- the nest ----------
// an egg standing on (0, 0), 26 wide and 34 tall, and how it's speckled
const EGG = 'M0-34C7.500-34 13-21 13-12.500C13-4.500 7.500 0 0 0S-13-4.500-13-12.500C-13-21-7.500-34 0-34Z';
const SPECKLES =
  'M-6-24h.01M-1-28h.01M5-24h.01M-9-15h.01M-3-18h.01M3-15h.01M9-14h.01M-6-7h.01M0-9h.01M6-6h.01M-10-9h.01M2-22h.01M10-19h.01';
/** An egg: `marks` the colour of its speckles. */
const egg = (marks) =>
  area(EGG, '#fdf5e0') +
  area(
    'M4-33C10-29 13-19 13-12.500C13-4.500 7.500 0 0 0C-5 0-9-2-11-5C-2-3 6-6 8-14C9.500-21 8-28 4-33Z',
    '#e8d6b2'
  ) +
  line(SPECKLES, marks, 2.4, 0.75) +
  line('M-8-22C-7-26-5-29-3-31', '#fff', 2, 0.9);

/**
 * An egg that stirs, standing on (x, y), `k` px to its unit. whose: one of HIDES; vars: how it
 * leans and moves (--turn, --d, --delay).
 */
const eggAt = (x, y, k, whose, vars) =>
  sprite('bb-egg', x - 15 * k, y - 35 * k, 30 * k, 37 * k, '-15 -35 30 37', egg(HIDES[whose][3]), vars);

// the eggs in the nest: [x, y, how big, how it leans, whose] in parts of the nest's width, the ones at the back first
const EGGS = [
  [-0.17, -0.03, 0.92, -9, 'sand'],
  [0.17, -0.03, 0.92, 10, 'blue'],
  [-0.29, 0.05, 1, -16, 'blue'],
  [0, 0.055, 1.08, 2, 'sand'],
  [0.29, 0.05, 1, 15, 'blue'],
];

/** When each egg hatches in the win, in seconds: the middle one of the front row first. */
const popTime = (i) => 0.625 + [0.5, 0.25, 0.125, 0, 0.375][i];

/**
 * The nest's twigs, about its middle, `w` across: the back of it, or if `front`, the front (which
 * hides the eggs' feet).
 */
function twigs(r, w, front) {
  const lots = { '#7a5630': '', '#9b7343': '', '#b98f58': '', '#5e4023': '' };
  const names = Object.keys(lots);
  const n = 74;
  for (let i = 0; i < n; i++) {
    const a = (front ? 0 : 180) + (i / n) * 180 + between(r, -3, 3); // (0: to the right, 90: towards us)
    const [c, s] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
    const q = between(r, 0.42, 0.52);
    const [x, y] = [c * q * w, s * q * w * 0.27 + (front ? between(r, -0.01, 0.075) * w : 0)];
    const l = w * between(r, 0.1, 0.2);
    const tilt = Math.atan2(c * 0.27, -s) + between(r, -0.4, 0.4);
    const [dx, dy] = [(Math.cos(tilt) * l) / 2, (Math.sin(tilt) * l) / 2];
    lots[names[i % 4]] +=
      `M${fx(x - dx)} ${fx(y - dy)}Q${fx(x + dy * 0.2)} ${fx(y - dx * 0.12)} ${fx(x + dx)} ${fx(y + dy)}`;
  }
  // (dark between the ones in front)
  const gaps = area(
    `M${fx(-w * 0.44)} 0Q0 ${fx(w * 0.36)} ${fx(w * 0.44)} 0Q0 ${fx(w * 0.2)} ${fx(-w * 0.44)} 0Z`,
    '#5e4023'
  );
  return (front ? gaps : '') + names.map((c) => line(lots[c], c, w * 0.014)).join('');
}

// ---------- in the air ----------
// a flying reptile seen from the side, going to the right, about its shoulder: its body, and a wing (the far one is the same, darker)
const PTERO =
  area(
    'M-24 3C-14-5 0-7 10-5C14-6 16-9 18-13C19-17 23-19 27-18C22-23 14-27 4-28C14-31 26-27 32-20C38-19 48-16 58-10C47-11 38-11 32-12C28-11 25-8 23-4C19 2 12 6 2 7C-8 8-16 7-24 3Z',
    '#d8745a'
  ) +
  area('M-24 3C-16 2-4 4 6 3C14 2 20-2 23-5C19 2 12 6 2 7C-8 8-16 7-24 3Z', '#f8dcc0') +
  area('M4-28C14-31 26-27 32-20C24-21 14-24 4-28Z', '#f2b045') +
  line('M-10 6L-26 12M-14 5L-29 7', '#d8745a', 1.8) +
  disc(28, -16.5, 1.7, '#33261c');
/** Its wing, in these two colours. */
const PTERO_WING = (skin, bone) =>
  area(
    'M8 2C6-14-6-34-30-46C-52-54-70-52-86-44C-70-42-62-36-56-28C-46-28-40-22-36-14C-26-14-18-6-12 5C-4 8 4 7 8 2Z',
    skin
  ) +
  line('M7 0C4-14-8-32-30-44C-52-52-70-50-86-44', bone, 3) +
  line('M-30-44L-56-28M-30-44L-36-14M-26-42L-12 4', bone, 0.9, 0.5);

/** One of them, its wings beating, filling its place. */
function flying() {
  /** One of its pictures. */
  const pic = (inner) => `<svg viewBox="-90 -60 160 120">${inner}</svg>`;
  return `<div class="bb-wingbeat">${pic(`<g transform="translate(5 -3)">${PTERO_WING('#b95f4c', '#8f4538')}</g>`)}</div>${pic(PTERO)}<div class="bb-wingbeat">${pic(PTERO_WING('#ea9a78', '#b95f4c'))}</div>`;
}

/**
 * One of them, `s` px across, crossing a screen `W` wide at a height of `y`, and `dy` lower
 * halfway. secs: how long it takes, and the wait until it's back; delay: seconds into that; rest:
 * how far across it is with motion reduced (0 to 1).
 */
const flier = (W, y, s, secs, delay, dy, rest) =>
  el(
    'bb-soar',
    {
      left: `${fx(-s * 1.1)}px`,
      top: `${fx(y)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s * 0.75)}px`,
      '--dx': `${fx(W + s * 2.2)}px`,
      '--dy': `${fx(dy)}px`,
      '--rest': rest,
      '--d': `${secs}s`,
      '--delay': `${-delay}s`,
    },
    flying()
  );

/**
 * The waterfall down the middle tower (falls: its x, width and height; lake: where the water is;
 * both from valleyPlan): streaks of water in a narrow box, sliding down it by half their length and
 * round again; and spray at its foot.
 */
function waterfall(r, { M, lake, falls }) {
  const w = falls.w * 0.17;
  const tall = falls.tall * 0.93;
  let [streaks, dim] = ['', ''];
  for (let i = 0; i < 16; i++) {
    const [x, y, l] = [r() * w, r() * tall, tall * between(r, 0.12, 0.3)];
    // (each twice, a box apart, so that the loop has no seam)
    const d = `M${fx(x)} ${fx(y)}v${fx(l)}M${fx(x)} ${fx(y + tall)}v${fx(l)}M${fx(x)} ${fx(y - tall)}v${fx(l)}`;
    if (i % 3) streaks += d;
    else dim += d;
  }
  return (
    el(
      'bb-falls',
      {
        left: `${fx(falls.x - w * 0.62)}px`,
        top: `${fx(lake - tall)}px`,
        width: `${fx(w)}px`,
        height: `${fx(tall)}px`,
      },
      `<div class="bb-falling"><svg viewBox="0 0 ${fx(w)} ${fx(tall * 2)}">${line(dim, '#a6d6d2', w * 0.1, 0.8)}${line(streaks, '#fff', w * 0.13, 0.9)}</svg></div>`
    ) +
    el('bb-spray', {
      left: `${fx(falls.x - w * 0.12 - M * 0.07)}px`,
      top: `${fx(lake - M * 0.035)}px`,
      width: `${fx(M * 0.14)}px`,
      height: `${fx(M * 0.06)}px`,
    })
  );
}

/**
 * Prehistoric: a misty valley, two great long-necks chewing and looking about,
 * a nest of eggs that stir now and then, flying reptiles going over.
 */
function prehistoric(r) {
  const p = valleyPlan();
  const { W, H, M, wide, bank, nest } = p;
  const two = giants(p);
  layout.prehistoric = p;
  let h = defs(VALLEY_PAINT);
  h += el('bg-glow bb-morning', {});
  const { far, trees, top: treetops } = valley(r, p);
  h += screen(far);
  h += waterfall(r, p);
  h += strip(trees, treetops, bank + M * 0.1);
  h += el('bb-haze', {
    left: '-20%',
    top: `${fx(p.lake - M * 0.15)}px`,
    width: '140%',
    height: `${fx(M * 0.28)}px`,
    '--dx': '8%',
    '--d': '38s',
  });
  h += flier(W, H * 0.17, M * (wide ? 0.2 : 0.3), 34, 13, H * 0.05, wide ? 0.55 : 0.53);
  h += flier(W, H * 0.3, M * (wide ? 0.1 : 0.15), 52, 34, -H * 0.06, wide ? 0.42 : 0.4);

  // their bodies, then the near bank in front of them
  let near = '';
  if (wide)
    for (const { hide, left, size, x, y } of two)
      near += put(bodyOf(HIDES[hide], hide === 'blue'), x, y, left ? size : -size, size);
  const top = wide ? Math.min(...two.map((one) => one.y - one.size * 18)) : bank - M * 0.17;
  h += strip(near + nearBank(r, p), top);
  // their necks
  for (const one of two)
    h += `<div class="bb-giant" style="left:${fx(one.x)}px;top:${fx(one.y)}px${one.left ? '' : ';transform:scaleX(-1)'}">${neckOf(one, one.left ? 0 : 2.3)}</div>`;
  // the nest
  const w = nest.w;
  /** What's drawn about its middle, in a picture only as big as the nest. */
  const atNest = (inner) =>
    sprite(
      'bb-wood',
      nest.x - w * 0.62,
      nest.y - w * 0.26,
      w * 1.24,
      w * 0.58,
      `${fx(-w * 0.62)} ${fx(-w * 0.26)} ${fx(w * 1.24)} ${fx(w * 0.58)}`,
      inner
    );
  h += atNest(
    disc(0, w * 0.06, w * 0.56, '#2f5a26', w * 0.17, 0.35) +
      twigs(r, w, false) +
      disc(0, 0, w * 0.42, '#5e4023', w * 0.105)
  );
  // the eggs, each at its place in the nest; in the win one after another pops open
  const eggs = EGGS.map(([x, y, s, lean, whose], i) =>
    eggAt(nest.x + x * w, nest.y + y * w, (w / 100) * s, whose, {
      '--turn': deg(lean),
      '--pop': `${popTime(i)}s`,
      '--d': `${fx(between(r, 6, 8.5))}s`,
      '--delay': `${fx(-i * 1.1)}s`, // (lying still as it starts, and so after a win)
    })
  );
  h += `<div class="bg-full bb-nest">${eggs.join('')}</div>`;
  h += atNest(twigs(r, w, true));
  // close by: boughs of ginkgo hanging in at the top, and great ferns in the bottom corners
  // (short enough, in an upright window that isn't as tall as a phone's, to leave the tall one's head in the open)
  const bough = wide ? M * 0.29 : Math.min(M * 0.56, H * 0.27);
  /**
   * Something (`inner`) rocking about (x, y), turned over if `flip` says so. reach and opts: as
   * rocker's.
   */
  const rocking = (x, y, reach, inner, flip, opts) =>
    rocker(
      x,
      y,
      flip ? [reach[2], reach[1], reach[0], reach[3]] : reach,
      flip ? `<g transform="scale(-1 1)">${inner}</g>` : inner,
      opts
    );
  h += rocking(
    -M * (wide ? 0.06 : 0.02),
    -M * (wide ? 0.03 : 0.005),
    [M * 0.02, bough * 0.14, bough * 1.1, bough * 0.56],
    ginkgoBough(r, bough),
    false,
    { turn: 1.5, secs: 6.5 }
  );
  h += rocking(
    W + M * 0.02,
    M * (wide ? 0.01 : 0.03),
    [M * 0.02, bough * 0.12, bough * 0.8, bough * 0.42],
    ginkgoBough(r, bough * 0.72),
    true,
    { turn: 1.8, secs: 5.6, delay: 2 }
  );
  const tall = M * (wide ? 0.34 : 0.42);
  let corners = '';
  for (const [x, way, k] of [
    [0, 1, 1],
    [W, -1, 1.05],
  ]) {
    const fan = [-46, -8, 24, 52, 74].map(
      (a, i) =>
        `<g transform="rotate(${a})">${frond(tall * k * (1 - Math.abs(i - 2) * 0.09), 34 + i * 7, FERNS[i % 2 ? 1 : 2], { n: 18, leaf: 0.2 })}</g>`
    );
    corners += put(fan.join(''), x, H + M * 0.03, way, 1);
  }
  h += strip(corners, H - tall * 1.1);
  return `<div class="bg-full bb-valley">${h}</div>`;
}

// ---------- the win: the eggs hatch ----------
// an egg broken open (its top off along this line), a baby looking out of it, and what flies off
const CRACK = 'L9-17.500L5-12L0-18.500L-5-12L-9-17.500L-13-12.500';
/** The top of an egg's shell. */
const shellTop = (marks) =>
  area(`M0-34C7.500-34 13-21 13-12.500${CRACK}C-13-21-7.500-34 0-34Z`, '#fdf5e0') +
  area('M4-33C10-29 13-19 13-12.500L9-17.500L7.500-15.400C9-21 8-28 4-33Z', '#e8d6b2') +
  line('M-6-24h.01M-1-28h.01M5-24h.01M1-21h.01M9.500-20h.01M-9.500-18.500h.01', marks, 2.4, 0.75);
/** The bottom of it, in front of the baby. */
const shellCup = (marks) =>
  area(`M13-12.500${CRACK}C-13-4.500-7.500 0 0 0S13-4.500 13-12.500Z`, '#fdf5e0') +
  area('M9-17.500L13-12.500C13-4.500 7.500 0 0 0C-5 0-9-2-11-5C-2-3 6-6 8-14Z', '#e8d6b2') +
  line('M-9.500-11.500h.01M-4-8h.01M2-10.500h.01M8-9h.01M-6-4h.01M3-4h.01', marks, 2.4, 0.75);
/** A baby long-neck, looking to the right, its foot (never seen) at (0, 0). hat: it has the top of its egg on its head. */
const baby = ([skin, back, throat, marks], hat) =>
  area('M-5-3C-9-10-8-26-6-36H7C9-26 9.500-10 5-3Z', skin) +
  area('M0-3C0-14 1-26 2-35H7C9-26 9.500-10 5-3Z', throat) +
  area('M-5-3C-9-10-8-26-6-36H-2C-4-26-5-14-3-3Z', back) +
  line('M3-24Q5.500-23 8.200-24M3-19Q6-18 9-19M3-29Q5.500-28 7.600-29', back, 0.9, 0.5) +
  // its great round head
  area(
    'M-9-36C-13-47-6-58 5-58C12-58 17-54 20.500-49C25-47 28-43 26-38.500C23-33.500 15-33 8-33C1-32-7-31.500-9-36Z',
    skin
  ) +
  area('M-9-36C-13-47-6-58 5-58C1-54-5-47-5-39C-5-36-3-33.500-1-32.600C-5-32.500-8-33.500-9-36Z', back) +
  area(
    'M15.500-49.500C17.500-45 17.500-38 15.500-33.600C20.500-34 24.500-35.500 26-38.500C28-43 25-47 20.500-49C18.500-50 16.500-50 15.500-49.500Z',
    throat,
    0.6
  ) +
  disc(7.5, -45.5, 5.6, '#fffdf2', 6.4) +
  disc(8.5, -45, 4.4, '#33261c', 5.2) +
  disc(10.2, -47.4, 1.7, '#fff') +
  disc(7, -42.8, 0.9, '#fff') +
  disc(12.5, -38.8, 2.8, '#ef9a8a', 1.8, 0.6) +
  disc(22.5, -44, 0.9, marks) +
  line('M24.500-39C20.500-35.800 15.500-35.600 12.500-37', marks, 1.2) +
  (hat
    ? `<g transform="translate(-1 -49) rotate(-16) scale(.94)"><g transform="translate(0 16)">${shellTop(marks)}</g></g>`
    : '');
/**
 * An egg that has hatched, standing on (x, y), `k` px to its unit and leaning
 * `lean` degrees: the bottom of its shell, and a baby popping up in it (which
 * looks to the left if it's blue, as its parent is there). hat: it has the top
 * of its egg on its head; still: once it's up, it doesn't look about; vars: when
 * it comes (--t), and how far into looking about it is (--delay).
 */
function hatched(x, y, k, lean, whose, { hat = false, still = false } = {}, vars = {}) {
  const marks = HIDES[whose][3];
  const left = whose === 'blue';
  /**
   * A picture of the box from (x0, y0), w x h, in its place in the whole one: 68 x 88 from
   * (-34, -86). (The lean is in the pictures: a piece that's turned costs a phone more to draw.)
   */
  const pic = (inner, x0, y0, w, h) =>
    `<svg viewBox="${x0} ${y0} ${w} ${h}" style="left:${fx((x0 + 34) / 0.68)}%;top:${fx((y0 + 86) / 0.88)}%;width:${fx(w / 0.68)}%;height:${fx(h / 0.88)}%"><g transform="rotate(${fx(lean)})">${inner}</g></svg>`;
  const up = put(baby(HIDES[whose], hat), 0, 0, left ? -1 : 1, 1);
  return el(
    'bb-hatch',
    {
      left: `${fx(x - 34 * k)}px`,
      top: `${fx(y - 86 * k)}px`,
      width: `${fx(68 * k)}px`,
      height: `${fx(88 * k)}px`,
      ...vars,
    },
    pic(disc(0, -13.5, 12.2, '#d2ba8c', 4.6), -16, -21, 32, 15) +
      `<div class="bb-popup${still ? '' : ' bb-looks'}">${left ? pic(up, -34, -62, 53, 62) : pic(up, -21, hat ? -86 : -62, 53, hat ? 86 : 62)}</div>` +
      pic(shellCup(marks), -17, -22, 34, 24)
  );
}
const HEART = 'M0 9C-12 0-10-10-4-10C-1.500-10 0-8 0-6C0-8 1.500-10 4-10C10-10 12 0 0 9Z'; // 22 across

/**
 * Win: the eggs hatch, one after another: their tops fly off and babies pop up,
 * and the two long-necks bend right down to meet them, hearts going up.
 * (The bending is in the stylesheet: it turns the joints of the necks that are
 * there already.)
 */
function prehistoricWin(r, W, H) {
  const { M, nest, wide } = layout.prehistoric;
  let babies = '';
  let aloft = '';
  EGGS.forEach(([x, y, s, lean, whose], i) => {
    // an egg hatches: its baby comes up, and the top of the shell and some bits of it fly off
    const k = (nest.w / 100) * s;
    const [ex, ey] = [nest.x + x * nest.w, nest.y + y * nest.w];
    const marks = HIDES[whose][3];
    const t = popTime(i);
    // (the two at the back are mostly hidden, so they keep still)
    babies += hatched(
      ex,
      ey,
      k,
      lean * 0.6,
      whose,
      { hat: i === 3, still: i < 2 },
      {
        '--t': `${t}s`,
        '--delay': `${fx(-i * 0.21)}s`,
      }
    );
    // the top of its shell (but for the one that's worn as a hat), and bits of it
    if (i !== 3)
      aloft += sprite(
        'bb-shelltop',
        ex - 15 * k,
        ey - 37 * k,
        30 * k,
        28 * k,
        '-15 -37 30 28',
        shellTop(marks),
        {
          '--dx': `${fx((x * 2.4 + between(r, -0.12, 0.12)) * nest.w)}px`,
          '--up': `${fx(-M * between(r, 0.18, 0.3))}px`,
          '--spin': deg((x < 0 ? -1 : 1) * between(r, 200, 420)),
          '--t': `${t}s`,
        }
      );
    let bits = '';
    for (let j = 0; j < 9; j++) {
      const [bx, by] = go(0, 0, between(r, -85, 85), between(r, 14, 46));
      bits += `<path transform="translate(${fx(bx)} ${fx(by)}) rotate(${fx(r() * 360)}) scale(${fx(between(r, 0.6, 1.3))})" d="M-3 2L0-3L3.500 1Z" style="fill:${j % 3 ? '#fdf5e0' : '#e8d6b2'}"/>`;
    }
    aloft += sprite('bb-shards', ex - 50 * k, ey - 65 * k, 100 * k, 100 * k, '-50 -50 100 100', bits, {
      '--t': `${t}s`,
    });
  });
  // hearts, once they've met
  for (let i = 0; i < 8; i++) {
    const s = M * between(r, 0.045, 0.075);
    const side = i % 2 ? 1 : -1;
    aloft += sprite(
      'bb-heart',
      nest.x + side * nest.w * between(r, 0.12, 0.62) - s / 2,
      nest.y - nest.w * between(r, 0.45, 0.7),
      s,
      s,
      '-12 -12 24 24',
      area(HEART, ['#ea6f62', '#f29a7a', '#e2553f'][i % 3]) +
        line('M-6-5.500Q-5.500-7.500-3.800-7.600', '#fff', 1.6, 0.8),
      {
        '--dx': `${fx(M * between(r, -0.06, 0.06))}px`,
        '--dy': `${fx(-M * between(r, 0.2, 0.36))}px`,
        '--a': deg(between(r, -18, 18)),
        '--t': `${fx(1.875 + i * 0.125)}s`,
      }
    );
  }
  // leaves shaken out of the ginkgos as the long-necks go down
  for (let i = 0; i < 10; i++) {
    const s = M * between(r, 0.03, 0.046);
    const left = i % 2 === 0;
    aloft += sprite(
      'bb-leaffall',
      (left ? between(r, 0, wide ? 0.24 : 0.5) : between(r, wide ? 0.78 : 0.55, 1)) * W - s / 2,
      H * between(r, 0.02, 0.1),
      s,
      s * 1.1,
      '-14 -1 28 26',
      GINKGO(i % 3 ? '#d9d95e' : '#b9cf55', i % 3 ? '#bcc04a' : '#94b040'),
      {
        '--dx': `${fx(M * between(r, -0.12, 0.12))}px`,
        '--dy': `${fx(H * between(r, 0.4, 0.72))}px`,
        '--a': deg(between(r, -120, 120)),
        '--d': `${fx(between(r, 2, 2.8))}s`,
        '--t': `${fx(0.75 + (i % 5) * 0.125)}s`,
      }
    );
  }
  return [babies, aloft];
}

// ======================================================================
// Sonata
// ======================================================================
// A grand piano from straight above, its lid off: the keys along the bottom of
// the screen, then the name board, the gold plate with the tuning pins, the
// hammers in their well, the dampers, and the strings running away over the
// soundboard. The case curves in from the right, with the floor beyond it.
//
// White keys are numbered from middle C: 0 is that C, 1 the D, -1 the B below.

/** Is there a black key to the right of this white one? (Not after an E or a B.) */
const blackAfter = (i) => ![2, 6].includes(((i % 7) + 7) % 7);

const PIANO_PAINT =
  lin('bb-gold', [
    [0, '#f8e3a6'],
    [0.5, '#e4bb5f'],
    [1, '#c9963a'],
  ]) +
  lin('bb-ivory', [
    [0, '#efe0c4'],
    [0.12, '#fbf3e2'],
    [0.9, '#fffdf6'],
    [1, '#f0e2c8'],
  ]) +
  lin('bb-ebony', [
    [0, '#2a1519'],
    [0.86, '#46282d'],
    [0.88, '#7a565a'],
    [1, '#2a1519'],
  ]) +
  lin('bb-lacquer', [
    [0, '#8d2740'],
    [0.4, '#6d1a30'],
    [1, '#4a0f20'],
  ]) +
  lin('bb-well', [
    [0, '#6a2a39'],
    [0.25, '#4a1825'],
    [1, '#2f0d17'],
  ]) +
  lin('bb-felt', [
    [0, '#fffaf0'],
    [0.7, '#f1e3c9'],
    [1, '#d9c39d'],
  ]) +
  lin('bb-under', [
    [0, '#5a2a1c', 0.5],
    [1, '#5a2a1c', 0],
  ]);

/**
 * `n` steps along a curve through four corners ([x, y] each: where it starts, two it leans towards,
 * where it ends), as points.
 */
const bend = ([a, b, c, d], n = 48) =>
  Array.from({ length: n + 1 }, (_, i) => {
    // the point a part `t` of the way along the curve
    const t = i / n;
    const u = 1 - t;
    return [0, 1].map(
      (q) => u * u * u * a[q] + 3 * u * u * t * b[q] + 3 * u * t * t * c[q] + t * t * t * d[q]
    );
  });

/** The same line of points moved `far` px to its right-hand side (as you go along it). */
const beside = (pts, far) =>
  pts.map(([x, y], i) => {
    // square to the way the line goes here, which is from the point before to the one after
    const [ax, ay] = pts[Math.max(0, i - 1)];
    const [bx, by] = pts[Math.min(pts.length - 1, i + 1)];
    const long = Math.hypot(bx - ax, by - ay) || 1;
    return [x - ((by - ay) / long) * far, y + ((bx - ax) / long) * far];
  });

/** Points as a path. */
const along = (pts) => `M${pts.map(([x, y]) => `${fx(x)} ${fx(y)}`).join('L')}`;
/** The shape between two lines of points. */
const between2 = (one, two) => `${along(one)}L${along([...two].reverse()).slice(1)}Z`;

/** Where a line going up from (x, y) at `lean` px across for each px up first meets a line of points: its height (or `top`, if it meets none). */
function meets(x, y, lean, pts, top) {
  let found = top;
  for (let i = 1; i < pts.length; i++) {
    const [[ax, ay], [bx, by]] = [pts[i - 1], pts[i]];
    // how far each end of this piece is to the right of the line
    const p = ax - (x + lean * (y - ay));
    const q = bx - (x + lean * (y - by));
    if (p * q > 0 || p === q) continue;
    found = Math.max(found, ay + ((by - ay) * p) / (p - q));
  }
  return found;
}

/** Where everything in the piano goes. */
function pianoPlan() {
  const { W, H, M, wide } = view();
  const n = Math.max(12, Math.round(W / Math.min(W / 12.7, H * 0.052))); // white keys across
  const kw = W / n;
  const first = Math.floor(4.5 - (n - 1) / 2); // (so that the tune is in the middle)
  const k = Math.min(kw, H * 0.04); // what the heights are measured in
  // the edges of its parts, from the bottom up
  const slip = H - k * 0.34; // the wood in front of the keys
  const keys = slip - k * 4.15;
  const felt = keys - k * 0.24;
  const name = felt - k * 0.95;
  const pins = name - k * 1.6;
  const well = pins - k * 2.15;
  // the side of the case, from the top of the screen down to the right and on past its edge
  const side = bend(
    wide
      ? [
          [W * 0.73, -H * 0.06],
          [W * 0.745, H * 0.25],
          [W * 0.88, H * 0.17],
          [W + M * 0.36, H * 0.88],
        ]
      : [
          [W * 0.57, -H * 0.04],
          [W * 0.6, H * 0.14],
          [W * 0.8, H * 0.09],
          [W + M * 0.5, H * 0.46],
        ]
  );
  const inside = beside(side, M * 0.055); // the case is that thick
  const plate = [beside(side, M * 0.085), beside(side, M * 0.225)]; // the gold plate along it, its outer and inner edge
  const bridge = [beside(side, M * 0.39), beside(side, M * 0.425)];

  // the strings, from left to right. The lowest are wound with copper, and lean across the others
  const bass = Math.round(n * 0.23);
  const strings = [];
  for (let c = 0; c < n; c++)
    for (const black of blackAfter(first + c) ? [false, true] : [false]) {
      const x = (c + (black ? 1 : 0.5)) * kw;
      const lean = c < bass ? 0.17 : 0;
      const foot = pins - k * 0.15;
      const top = Math.min(meets(x, foot, lean, plate[1], -H * 0.02), well);
      strings.push({ x, lean, foot, top, key: first + c, black, bass: c < bass, at: strings.length });
    }
  // the bars of the plate go where two strings are furthest apart: between E and F, or B and C
  const bars = [];
  for (let c = bass + 1; c < n - 1; c++)
    if (!blackAfter(first + c) && (!bars.length || (c + 1) * kw - bars[bars.length - 1] > M * 0.28))
      bars.push((c + 1) * kw);
  return {
    W,
    H,
    M,
    wide,
    n,
    kw,
    k,
    first,
    slip,
    keys,
    felt,
    name,
    pins,
    well,
    side,
    inside,
    plate,
    bridge,
    strings,
    bars,
  };
}

/** One white key's top, `w` x `h`, from its left corner. */
const whiteKey = (x, y, w, h) =>
  `M${fx(x)} ${fx(y)}h${fx(w)}v${fx(h - w * 0.1)}q0 ${fx(w * 0.1)} ${fx(-w * 0.1)} ${fx(w * 0.1)}h${fx(-w * 0.8)}q${fx(-w * 0.1)} 0 ${fx(-w * 0.1)} ${fx(-w * 0.1)}Z`;

/** The white keys, at rest. (For the sizes here and in the next few: see pianoPlan.) */
function whiteKeys({ W, H, n, kw, k, keys, slip }) {
  let tops = '';
  let lips = '';
  for (let c = 0; c < n; c++) {
    tops += whiteKey(c * kw + 0.6, keys, kw - 1.2, slip - keys - k * 0.16);
    lips += `M${fx(c * kw + kw * 0.14)} ${fx(slip - k * 0.34)}h${fx(kw * 0.72)}`;
  }
  return (
    slab(0, keys, W, H - keys, '#9a7d58') +
    `<path d="${tops}" style="fill:url(#bb-ivory)"/>` +
    line(lips, '#dcc9a6', Math.max(1, k * 0.05)) +
    slab(0, slip, W, H - slip, 'url(#bb-lacquer)') +
    slab(0, slip, W, Math.max(1, k * 0.06), '#c77288', 0, 0.8)
  );
}

/** The black keys, their shadows on the white ones, and the shadow of the board above them all. */
function blackKeys({ W, n, kw, k, first, keys }) {
  let [shade, tops, shine] = ['', '', ''];
  const [w, h] = [kw * 0.58, k * 2.6];
  for (let c = -1; c < n; c++) {
    if (!blackAfter(first + c)) continue;
    const x = (c + 1) * kw - w / 2;
    shade += `M${fx(x + w)} ${fx(keys)}h${fx(kw * 0.14)}V${fx(keys + h + k * 0.16)}H${fx(x + kw * 0.1)}V${fx(keys + h)}H${fx(x + w)}Z`;
    tops += `<rect x="${fx(x)}" y="${fx(keys - k * 0.02)}" width="${fx(w)}" height="${fx(h)}" rx="${fx(kw * 0.05)}" style="fill:url(#bb-ebony)"/>`;
    shine += `M${fx(x + w * 0.2)} ${fx(keys + k * 0.2)}V${fx(keys + h * 0.8)}`;
  }
  return (
    area(shade, '#5a3424', 0.26) +
    `<rect y="${fx(keys)}" width="${fx(W)}" height="${fx(k * 0.5)}" style="fill:url(#bb-under)"/>` +
    tops +
    line(shine, '#a78a8c', Math.max(1, w * 0.09), 0.55)
  );
}

// a hammer lying in the well, about its head's foot: its shank, the wood, the felt with its red core. 10 wide, 34 tall
const HAMMER =
  slab(-1.1, -4, 2.2, 24, '#d8ab70') +
  slab(-1.1, -4, 0.8, 24, '#f0cf9c') +
  area('M-3.200 1L-2.400-7H2.400L3.200 1Z', '#b97f45') +
  area(
    'M-3.800-4.500C-5.400-10-3.800-17 0-18C3.800-17 5.400-10 3.800-4.500C2.600-6.500-2.600-6.500-3.800-4.500Z',
    'url(#bb-felt)'
  ) +
  area('M-1.900-5.900C-2.500-9-1.500-12 0-12.800C1.500-12 2.500-9 1.900-5.900Z', '#a5283f') +
  line('M-3.300-13.500C-2.500-15.500-1.500-16.600-.2-17', '#fff', 0.7, 0.9);

/** All the hammers in a layer of their own, each under its string. p: the piano's plan. */
function hammers(p) {
  const { strings, kw, k, pins } = p;
  const w = Math.min(kw * 0.44, k * 0.6);
  const h = w * 3.4;
  let out = '';
  for (const s of strings) {
    const y = pins - k * 0.72;
    out += el(
      'bb-hammer',
      {
        left: `${fx(s.x + s.lean * (s.foot - y) - w * 0.5)}px`,
        top: `${fx(y - w * 1.8)}px`,
        width: `${fx(w)}px`,
        height: `${fx(h * 0.98)}px`,
        '--up': `${fx(-k * 0.42)}px`,
        '--t': `${fx(runTime(s.x, p))}s`,
      },
      `<div class="bb-strike"${s.black ? '' : ` data-key="${s.key}"`}><svg viewBox="-5 -18 10 34" style="width:100%;height:100%${s.lean ? ';transform:rotate(9.6deg)' : ''}">${HAMMER}</svg></div>`
    );
  }
  return `<div class="bb-hammers">${out}</div>`;
}

/**
 * How long the run up the `n` keys in the win takes, in seconds: an eighth of one to a key, or less
 * where there are many.
 */
const runSecs = (n) => Math.min(2, Math.ceil(n * (n > 18 ? 0.0625 : 0.125) * 4) / 4);
/** When the mouse reaches the key at `x`, in seconds (it starts on the first key, and runs on past the last). */
const runTime = (x, { W, n, k, kw }) =>
  0.7 + (Math.max(0, x - kw * 0.2) / (W + k * 2 - kw * 0.2)) * runSecs(n);

/** The gold plate with the tuning pins, and the board with the maker's name in front of it. */
function frontOf({ W, H, M, k, kw, keys, felt, name, pins, strings }) {
  let [shade, posts, tops, coils] = ['', '', '', ''];
  const q = Math.min(kw * 0.13, k * 0.17);
  for (const s of strings) {
    const y = name - k * (0.36 + (s.at % 3) * 0.4);
    shade += `M${fx(s.x + q * 0.5)} ${fx(y + q * 0.9)}h.01`;
    posts += `M${fx(s.x)} ${fx(y)}h.01`;
    tops += `M${fx(s.x - q * 0.25)} ${fx(y - q * 0.3)}h.01`;
    coils += `M${fx(s.x)} ${fx(y - q)}L${fx(s.x + s.lean * k * 0.3)} ${fx(pins - k * 0.15)}`;
  }
  const mid = name + (felt - name) * 0.5;
  return (
    // the plate, and the edge its strings run over
    slab(0, pins, W, name - pins, 'url(#bb-gold)') +
    slab(0, pins, W, Math.max(1, k * 0.09), '#fff3cd') +
    slab(0, pins + k * 0.09, W, k * 0.1, '#a87326', 0, 0.55) +
    line(coils, '#8d7648', Math.max(0.8, k * 0.03)) +
    line(shade, '#7c5417', q * 2.3, 0.5) +
    line(posts, '#77808c', q * 2) +
    line(tops, '#dfe6ee', q * 0.8) +
    // the name board
    slab(0, name, W, felt - name, 'url(#bb-lacquer)') +
    slab(0, name, W, Math.max(1, k * 0.07), '#d98a9c', 0, 0.75) +
    line(
      `M0 ${fx(name + k * 0.2)}H${fx(W)}M0 ${fx(felt - k * 0.14)}H${fx(W)}`,
      '#e4bb5f',
      Math.max(0.8, k * 0.035),
      0.85
    ) +
    `<text x="${fx(W / 2)}" y="${fx(mid + k * 0.19)}" text-anchor="middle" style="fill:#f3d489;font:italic 600 ${fx(k * 0.5)}px Georgia,'Times New Roman',serif;letter-spacing:.09em">Lettersphere</text>` +
    slab(0, felt, W, keys - felt, '#b32b47') +
    slab(0, felt, W, Math.max(0.8, k * 0.05), '#e06a82', 0, 0.8)
  );
}

/** The dampers: a dark block lying on each string but the highest, its felt showing at both ends. */
function dampers({ strings, kw, k, well, n }) {
  const [w, h] = [Math.min(kw * 0.34, k * 0.46), k * 1.15];
  let out = '';
  for (const s of strings) {
    if (s.at > n * 1.72 * 0.84 || s.top > well - k * 1.7) continue; // (the highest have none, and there may be no room)
    const y = well - k * 0.2 - h;
    const x = s.x + s.lean * (s.foot - y - h / 2);
    out += `<g transform="translate(${fx(x)} ${fx(y + h / 2)}) rotate(${s.lean ? 9.6 : 0})">${slab(-w * 0.32, -h * 0.62, w * 0.64, h * 1.24, '#fbf1dc', w * 0.1)}${slab(-w * 0.32, -h * 0.62, w * 0.64, h * 1.24, '#7a4a30', w * 0.1, 0.16)}${slab(-w / 2, -h / 2, w, h, '#4a1523', w * 0.14)}${slab(-w * 0.36, -h * 0.44, w * 0.2, h * 0.88, '#a34a5f', w * 0.08)}</g>`;
  }
  return out;
}

// the maker's mark printed on the soundboard, 100 x 100 about its middle: a lyre in two sprays of laurel
const LYRE =
  line(
    'M-13 16C-25 4-24-12-14-20C-8-25-12-32-17-30M13 16C25 4 24-12 14-20C8-25 12-32 17-30',
    '#b37a35',
    3.6
  ) +
  line('M-15-19H15M-10 17H10M-8 22H8', '#b37a35', 3) +
  line('M-6-18V16M-2-18V16M2-18V16M6-18V16', '#b37a35', 1) +
  Array.from({ length: 7 }, (_, i) => {
    // a pair of leaves of the laurel, seven times on the way up
    const a = 28 + i * 21;
    return [-1, 1]
      .map((side) => {
        // the leaf on the left (-1) or the right (1)
        const [x, y] = go(0, 0, 180 + side * -a, 40);
        return `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(180 + side * -a + side * 62)})">${area('M0 5C-4.500 1-4-6 0-10C4-6 4.500 1 0 5Z', '#b37a35')}</g>`;
      })
      .join('');
  }).join('');

/**
 * The soundboard's part: the bridge, the strings over it, the plate that holds their far ends, and
 * its bars. p: the piano's plan.
 */
function stringsAndPlate(r, p) {
  const { M, k, kw, well, plate, bridge, strings, bars, inside } = p;
  const thin = Math.max(0.9, M * 0.0024);
  let h = '';
  // the maker's mark, in the middle of what can be seen of the soundboard
  {
    const [x, y] = p.wide ? [p.W * 0.39, well * 0.42] : [p.W * 0.47, well * 0.66];
    h += `<g style="opacity:.5">${put(LYRE, x, y, M * 0.0022)}</g>`;
  }
  // the bridge: maple, a pin for each string that crosses it
  h += `<path d="${between2(...bridge)}" transform="translate(${fx(M * 0.012)} ${fx(M * 0.016)})" style="fill:#a9743a;fill-opacity:.3"/>`;
  h +=
    area(between2(...bridge), '#d8a055') +
    line(along(bridge[0]), '#f3cf94', M * 0.006) +
    line(along(bridge[1]), '#a5713a', M * 0.005);
  // the steel strings, each a fine line with a bright one beside it; then the copper ones over them
  /** The strings of one kind (`which`: are they the copper ones?), moved `off` px to the right. */
  const all = (which, off) =>
    strings
      .filter((s) => s.bass === which)
      .map(
        (s) =>
          `M${fx(s.x + off + s.lean * (s.foot - well))} ${fx(well)}L${fx(s.x + off + s.lean * (s.foot - s.top))} ${fx(s.top)}`
      )
      .join('');
  h += line(all(false, thin * 2.2), '#8a6a3c', thin, 0.18);
  h +=
    line(all(false, -thin * 0.9) + all(false, thin * 0.9), '#a89877', thin * 0.8) +
    line(all(false, 0), '#fffdf4', thin * 0.8);
  let holds = '';
  for (const s of strings) {
    const y = meets(s.x, s.foot, s.lean, beside(p.side, M * 0.407), -99);
    if (y > 0 && y < well) holds += `M${fx(s.x + s.lean * (s.foot - y))} ${fx(y)}h.01`;
  }
  h += line(holds, '#6b4a25', M * 0.008);
  h +=
    line(all(true, thin * 3.2), '#6b3d1c', thin * 2, 0.2) +
    line(all(true, 0), '#b9713a', thin * 2.6) +
    line(all(true, -thin * 0.5), '#f0b98a', thin * 0.8);

  // the plate: gold, with round holes in it, along the inside of the case
  h += `<path d="${between2(...plate)}" transform="translate(${fx(-M * 0.008)} ${fx(M * 0.018)})" style="fill:#8a5a1c;fill-opacity:.32"/>`;
  h += `<path d="${between2(...plate)}" style="fill:url(#bb-gold)"/>`;
  h +=
    line(along(plate[1]), '#a87326', M * 0.007) +
    line(along(beside(plate[1], -M * 0.007)), '#fff0c4', M * 0.004);
  h += line(along(plate[0]), '#a87326', M * 0.004);
  {
    const mid = beside(p.side, M * 0.148);
    let from = 0;
    for (let i = 1; i < mid.length; i++) {
      from += Math.hypot(mid[i][0] - mid[i - 1][0], mid[i][1] - mid[i - 1][1]);
      if (from < M * 0.135) continue;
      from = 0;
      const [x, y] = mid[i];
      const q = M * 0.036;
      h +=
        disc(x, y, q * 1.22, '#fbe7ae') +
        disc(x + q * 0.08, y + q * 0.1, q * 1.14, '#b8842f') +
        disc(x, y, q, '#8a5f2a') +
        disc(x + q * 0.12, y + q * 0.16, q * 0.86, '#efd5a0');
    }
  }
  // the ends of the strings, hitched to pins along its edge
  let ends = '';
  for (const s of strings)
    if (s.top > 0) ends += `M${fx(s.x + s.lean * (s.foot - s.top))} ${fx(s.top - M * 0.012)}h.01`;
  h += line(ends, '#7c5417', M * 0.012) + line(ends, '#e9eef4', M * 0.006);

  // its bars, from the hammers up to it
  const bw = Math.min(kw * 0.36, M * 0.03);
  for (const x of bars) {
    const top = meets(x, well, 0, beside(p.side, M * 0.2), -M * 0.1);
    const foot = well + k * 0.1;
    if (foot - top < bw * 8) continue; // (no room for one)
    /** The bar's outline, `q` of its width, flaring at both ends, moved `off` px to the right. */
    const bar = (q, off = 0) => {
      const [a, b] = [(bw / 2) * q, bw * 1.15 * q];
      return `M${fx(x - b + off)} ${fx(foot)}C${fx(x - a + off)} ${fx(foot - bw)} ${fx(x - a + off)} ${fx(foot - bw * 2)} ${fx(x - a + off)} ${fx(foot - bw * 3)}V${fx(top + bw * 2)}Q${fx(x - a + off)} ${fx(top + bw)} ${fx(x - b + off)} ${fx(top)}H${fx(x + b + off)}Q${fx(x + a + off)} ${fx(top + bw)} ${fx(x + a + off)} ${fx(top + bw * 2)}V${fx(foot - bw * 3)}C${fx(x + a + off)} ${fx(foot - bw * 2)} ${fx(x + a + off)} ${fx(foot - bw)} ${fx(x + b + off)} ${fx(foot)}Z`;
    };
    h += area(bar(1, bw * 0.55), '#7c5417', 0.28) + area(bar(1), '#dcae52');
    h +=
      slab(x - bw * 0.34, top + bw * 1.5, bw * 0.24, foot - top - bw * 4, '#fdebb8', bw * 0.1) +
      slab(x + bw * 0.22, top + bw * 1.5, bw * 0.2, foot - top - bw * 4, '#b07f2d', bw * 0.1);
    h +=
      disc(x, foot - bw * 0.95, bw * 0.36, '#a5752a') +
      disc(x - bw * 0.05, foot - bw * 1.02, bw * 0.28, '#f6dd9c');
  }

  // the case: lacquer, a line of maple on its inner edge, a shine along the top
  h += `<path d="${between2(p.side, inside)}" style="fill:#741c33"/>`;
  h +=
    line(along(beside(p.side, M * 0.053)), '#e2b06d', M * 0.007) +
    line(along(beside(p.side, M * 0.046)), '#4a0f20', M * 0.006);
  h +=
    line(along(beside(p.side, M * 0.017)), '#c4687f', M * 0.006, 0.85) +
    line(along(p.side), '#3c0b19', M * 0.004);
  return h;
}

/** A sheet of music about its middle, `s` tall, notes and all. Another `r` writes another tune. */
function sheetOfMusic(r, s) {
  const w = s * 0.74;
  let [staves, heads, stems] = ['', '', ''];
  for (let row = 0; row < 5; row++) {
    const y = -s * 0.36 + row * s * 0.172;
    for (let i = 0; i < 5; i++) staves += `M${fx(-w * 0.41)} ${fx(y + i * s * 0.017)}h${fx(w * 0.82)}`;
    for (let x = -w * 0.3; x < w * 0.38; x += w * between(r, 0.075, 0.13)) {
      const ny = y + Math.round(between(r, 0, 8)) * s * 0.0085;
      heads += `M${fx(x)} ${fx(ny)}h.01`;
      stems += `M${fx(x + s * 0.007)} ${fx(ny)}v${fx(-s * 0.052)}`;
    }
  }
  return (
    slab(-w / 2 + s * 0.012, -s / 2 + s * 0.018, w, s, '#8a6238', 0, 0.25) +
    slab(-w / 2, -s / 2, w, s, '#fffdf6') +
    line(staves, '#cbb9a4', Math.max(0.5, s * 0.004)) +
    line(stems, '#4a2a2e', Math.max(0.6, s * 0.006)) +
    line(heads, '#4a2a2e', s * 0.019)
  );
}

/**
 * The floor beyond the piano's side: blocks of pale oak laid in zigzags, and some music that has
 * slid off.
 */
function floorBeyond(r, { W, H, M, wide, side }) {
  const b = M * 0.05; // (a block is b x 4b)
  let [light, dark, gaps] = ['', '', ''];
  const x0 = Math.min(...side.map(([x]) => x)) - M * 0.05;
  const y1 = Math.min(H, side[side.length - 1][1] + M * 0.05);
  for (let row = -2; row * b * 1.414 < y1 + b * 6; row++)
    for (let col = 0; x0 + col * b * 5.657 < W + b * 6; col++)
      for (const way of [0, 1]) {
        const [x, y] = [x0 + (col + way / 2) * b * 5.657, row * b * 1.414];
        const c = Math.SQRT1_2;
        // its four corners, lying at 45 degrees one way or the other
        const [u, v] = way ? [c, c] : [c, -c];
        const pts = [
          [x, y],
          [x + u * 4 * b, y + v * 4 * b],
          [x + u * 4 * b - v * b, y + v * 4 * b + u * b],
          [x - v * b, y + u * b],
        ];
        const d = `${along(pts)}Z`;
        gaps += d;
        if (r() < 0.36) light += d;
        else if (r() < 0.4) dark += d;
      }
  let h = slab(x0 - b, -b, W - x0 + b * 4, y1 + b * 2, '#ecd6b1');
  h +=
    area(light, '#f4e4c6') +
    area(dark, '#e2c89c') +
    `<path d="${gaps}" style="stroke:#cfb084;stroke-width:${fx(Math.max(0.7, M * 0.0018))}"/>`;
  // the shadow the case throws on it
  h += `<path d="${between2(beside(side, -M * 0.05), side)}" style="fill:#6b3a22;fill-opacity:.2"/>`;
  for (const [x, y, s, turn] of wide
    ? [
        [0.9, 0.11, 0.3, 14],
        [0.975, 0.24, 0.3, -17],
      ]
    : [
        [0.86, 0.045, 0.3, 16],
        [1.0, 0.125, 0.3, -12],
      ])
    h += `<g transform="translate(${fx(W * x)} ${fx(H * y)}) rotate(${turn})">${sheetOfMusic(r, M * s)}</g>`;
  // (nothing of it inside the case)
  return `<clipPath id="bb-beyond"><path d="${along(side)}V${fx(-M)}H${fx(side[0][0])}Z"/></clipPath><g clip-path="url(#bb-beyond)">${h}</g>`;
}

// The mouse from above, its nose to the right, in a 110 x 60 box from (-10, 0): running, and curled up asleep.
const FUR = ['#b9aba3', '#d8cdc5', '#a3948d']; // its coat, the light on its back, its ears
const MOUSE_RUNNING =
  disc(46, 34, 40, '#5a2a1c', 17, 0.2) +
  line('M16 31C2 31-2 20-8 27', '#e09a98', 3.4) +
  disc(36, 14, 5, '#efb9b3', 3.4) +
  disc(30, 47, 5, '#efb9b3', 3.4) +
  disc(69, 12, 4.8, '#efb9b3', 3) +
  disc(62, 49, 4.8, '#efb9b3', 3) +
  area('M13 30C13 15 32 11 50 14C68 16 82 24 90 30C82 36 68 44 50 46C32 49 13 45 13 30Z', FUR[0]) +
  area('M18 27C22 18 36 15 50 17.500C62 19 72 23 79 27C62 25 34 23 18 27Z', FUR[1]) +
  disc(61, 14.5, 9, FUR[2]) +
  disc(61, 45.5, 9, FUR[2]) +
  disc(61.5, 15, 5.8, '#f2bdb6') +
  disc(61.5, 45, 5.8, '#f2bdb6') +
  disc(77, 24.6, 2.3, '#2a1a1c') +
  disc(77, 35.4, 2.3, '#2a1a1c') +
  disc(77.8, 23.8, 0.8, '#fff') +
  disc(77.8, 34.6, 0.8, '#fff') +
  disc(90.5, 30, 2.6, '#e0787f') +
  line('M85 27L95 20M85 27.500L98 25M85 33L95 40M85 32.500L98 35', '#86776f', 0.8);
// (its bed is a folded cloth, stitched round the edge)
const MOUSE_BED =
  area('M-4 6Q-6 0 1 0H82Q90 0 88 8L86 52Q86 60 78 60H4Q-4 60-4 52Z', '#5a1626', 0.3) +
  area('M-6 3Q-8-3-1-3H80Q88-3 86 5L84 49Q84 57 76 57H2Q-6 57-6 49Z', '#fbf1dc') +
  area('M-6 40Q38 49 84 38V49Q84 57 76 57H2Q-6 57-6 49Z', '#e9d8b6') +
  `<path d="M-1 2H80L79 51H-1Z" style="stroke:#c78f26;stroke-width:1.2;stroke-dasharray:4 3;stroke-linejoin:round"/>`;
const MOUSE_ASLEEP =
  disc(45, 51, 39, '#6b4a25', 6, 0.25) +
  // its back, round and lit from above, and its hind leg
  area('M17 44C16 20 33 5 53 6C73 7 83 22 80 39C78 50 67 53.500 50 53.500H25C19 53 17 49 17 44Z', FUR[0]) +
  area('M30 17C37 10 45 8 54 9C64 10 72 16 75 24C66 16 47 12 30 17Z', FUR[1]) +
  line('M62 52.500C51 48 51 34 63 31.500', '#8f8078', 1.8) +
  // its head, its nose on its paws: an ear behind, the face, an eye shut, and the ear in front
  disc(20.5, 25, 7.5, FUR[2]) +
  disc(20, 26, 4.8, '#f2bdb6') +
  disc(12, 51, 4.2, '#efb9b3', 3) +
  disc(20, 52, 4.2, '#efb9b3', 3) +
  area(
    'M1.500 44C5 36 13 27.500 24 25C36 22.500 45 30 44 40C43 49 33 53 22 51.500C13 50.500 4 48.500 1.500 44Z',
    '#cfc3bb'
  ) +
  area(
    'M1.500 44C4 48.500 13 50.500 22 51.500C31 52.700 39 50 42.500 44C32 48.500 14 48 1.500 44Z',
    '#e4dad3'
  ) +
  disc(35.5, 25, 10, FUR[2]) +
  disc(35.8, 26, 6.8, '#f2bdb6') +
  line('M14 38Q17.500 41.800 21.500 38.600', '#4a3a38', 1.9) +
  disc(25.5, 43.5, 3.2, '#ee9d98', 2.4, 0.7) +
  disc(2.6, 43.6, 3, '#e0787f', 2.6) +
  line('M8 45.500L-2 50M9 46.500L1 53', '#86776f', 0.8) +
  // and its tail, round the front
  line('M79 42C86 52 74 57 58 56.500C46 56 38 57.500 29 55.500', '#e09a98', 3.6);

/**
 * The mouse (`inner`, one of the drawings above) in a place of its own with its middle at (x, y),
 * `s` long. cls and vars: how it moves.
 */
const mouseAt = (cls, x, y, s, inner, vars = {}) =>
  sprite(cls, x - s * 0.5, y - s * 0.3, s, s * 0.6, '-10 -4 110 66', inner, vars);

// The tune: the beginning of the Prelude in C major by J. S. Bach. Each bar has five notes (as white
// keys, from middle C), played one after another in the order of PATTERN, twice over.
const BARS = [
  [0, 2, 4, 7, 9],
  [0, 1, 5, 8, 10],
  [-1, 1, 4, 8, 10],
  [0, 2, 4, 7, 9],
];
const PATTERN = [0, 1, 2, 3, 4, 2, 3, 4];
const BEAT = 0.28; // seconds from one note to the next

/** The tune key by key: key -> [[when it's struck, how long it's held], ...] in seconds. */
function tuneByKey() {
  const notes = new Map();
  // every bar's pattern is played twice, so this goes half a bar at a time
  BARS.flatMap((bar) => [bar, bar]).forEach((bar, half) =>
    PATTERN.forEach((note, i) => {
      // one note: when its key is struck, and how long it's held
      const t = (half * PATTERN.length + i) * BEAT;
      // (the first two of each half are held on under the others)
      const hold = i < 2 ? (PATTERN.length - i) * BEAT - 0.12 : BEAT * 0.8;
      if (!notes.has(bar[note])) notes.set(bar[note], []);
      notes.get(bar[note]).push([t, hold]);
    })
  );
  return notes;
}

/**
 * Play the tune on the piano in `box`, over and over: its keys go down, their hammers hop and their
 * strings shine. Returns what stops it.
 */
function playTune(box) {
  const secs = BARS.length * 2 * PATTERN.length * BEAT;
  const playing = [];
  /** Animate what belongs to a key, of the class `cls`: frames as [when, its style], in order. */
  const play = (cls, key, frames) => {
    for (const it of box.querySelectorAll(`.${cls}[data-key="${key}"]`))
      if (it.animate)
        playing.push(
          it.animate(
            frames.map(([t, style]) => ({ offset: Math.min(1, Math.max(0, t / secs)), ...style })),
            { duration: secs * 1000, iterations: Infinity }
          )
        );
  };
  for (const [key, strikes] of tuneByKey()) {
    const [down, hop, ring] = [[], [], []];
    strikes.forEach(([t, hold], i) => {
      // a strike: the key goes down until it's let go, its hammer hops, and the string rings until
      // it has died away
      const next = strikes[i + 1]?.[0] ?? secs;
      down.push(
        [t, { opacity: 0 }],
        [t + 0.05, { opacity: 1 }],
        [t + hold, { opacity: 1 }],
        [Math.min(next, t + hold + 0.1), { opacity: 0 }]
      );
      hop.push(
        [t, { transform: 'none' }],
        [t + 0.07, { transform: 'translateY(var(--up))' }],
        [t + 0.24, { transform: 'none' }]
      );
      // (a string struck again before it has died away starts from what's left)
      const end = Math.min(next, t + 1.5);
      const left = 1 - (end - t) / 1.5;
      ring.push([t + 0.05, { opacity: 1 }], [end, { opacity: left }]);
      if (end < next) ring.push([next, { opacity: 0 }]);
    });
    /** Those frames, from rest at the start and at rest at the end. */
    const whole = (frames, rest) => [[0, rest], ...frames, [secs, rest]];
    play('bb-down', key, whole(down, { opacity: 0 }));
    play('bb-strike', key, whole(hop, { transform: 'none' }));
    play('bb-ringing', key, whole(ring, { opacity: 0 }));
  }
  // (what stops it)
  return () => playing.forEach((a) => a.cancel());
}

/**
 * A white key held down (`key`: its number), its sides in the shade of the ones beside it. cls and
 * vars: how it comes and goes.
 */
const keyDown = ({ kw, first, keys, slip }, key, cls = 'bb-down', vars = {}) =>
  el(cls, {
    left: `${fx((key - first) * kw + 0.6)}px`,
    top: `${fx(keys)}px`,
    width: `${fx(kw - 1.2)}px`,
    height: `${fx(slip - keys)}px`,
    ...vars,
  }).replace('<div', `<div data-key="${key}"`);

/**
 * A string of the plan's (`s`) shaking: a long thin glow where it runs over the soundboard. cls and
 * vars: how it comes and goes.
 */
function shaking({ M, well }, s, cls, vars = {}) {
  const long = (well - Math.max(s.top, -M * 0.02)) * Math.hypot(1, s.lean);
  const w = Math.max(5, M * (s.bass ? 0.02 : 0.015));
  return el(
    cls,
    {
      left: `${fx(s.x + s.lean * (s.foot - well) - w / 2)}px`,
      top: `${fx(well - long)}px`,
      width: `${fx(w)}px`,
      height: `${fx(long)}px`,
      ...vars,
    },
    `<svg viewBox="0 0 10 100" preserveAspectRatio="none" style="width:100%;height:100%;transform-origin:50% 100%${s.lean ? ';transform:rotate(9.6deg)' : ''}">${area('M5 0C11 30 11 70 5 100C-1 70-1 30 5 0Z', s.bass ? '#ff8a33' : '#ffae14', 0.62)}${area('M5 0C7.500 30 7.500 70 5 100C2.500 70 2.500 30 5 0Z', '#fffbe8', 0.95)}</svg>`
  ).replace('<div', s.black ? '<div' : `<div data-key="${s.key}"`);
}

/**
 * Sonata: a grand piano from above with its lid off, playing by itself: keys
 * going down, felt hammers hopping, strings shining as they're struck, and a
 * mouse asleep on the name board.
 */
function sonata(r) {
  const p = pianoPlan();
  const { W, H, M, k, well, pins, strings } = p;
  const mouse = [k * 1.75, p.name - k * 0.18, k * 2.7];
  layout.sonata = { ...p, mouse };
  const played = [...tuneByKey().keys()];
  let h = defs(PIANO_PAINT);
  h += el('bg-glow bb-spruce', {});
  h += screen(floorBeyond(r, p) + stringsAndPlate(r, p));
  h += `<div class="bg-full bb-strings">${strings
    .filter((s) => !s.black && played.includes(s.key))
    .map((s) => shaking(p, s, 'bb-ringing'))
    .join('')}</div>`;
  h += screen(
    slab(0, well, W, pins - well + 1, 'url(#bb-well)') +
      slab(0, well - k * 0.12, W, k * 0.16, '#d9a45a') +
      slab(0, well - k * 0.12, W, k * 0.05, '#f6dcae')
  );
  h += hammers(p);
  h += screen(
    line(
      strings
        .map((s) => `M${fx(s.x)} ${fx(pins)}L${fx(s.x + s.lean * (s.foot - well))} ${fx(well)}`)
        .join(''),
      '#d9c69c',
      Math.max(0.8, M * 0.002),
      0.75
    ) +
      dampers(p) +
      frontOf(p) +
      whiteKeys(p)
  );
  h += `<div class="bg-full bb-whites">${played.map((key) => keyDown(p, key)).join('')}</div>`;
  h += screen(blackKeys(p));
  h += mouseAt('bb-bed', ...mouse, MOUSE_BED) + mouseAt('bb-mouse', ...mouse, MOUSE_ASLEEP);
  h = `<div class="bg-full bb-piano">${h}</div>`;
  return { html: h, after: playTune };
}

// notes to fly up, about their heads: a quaver, a crotchet and two quavers joined, in a 40 x 60 box from (-14, -48)
const NOTES = [
  (c) => `${disc(0, 0, 9, c, 6.6)}${line('M8-1.500V-38C9-28 22-26 19-12C19-20 13-24 8-25', c, 2.6)}`, // a quaver
  (c) => `${disc(0, 0, 9, c, 6.6)}${line('M8-1.500V-40', c, 2.8)}`, // a crotchet
  // two quavers joined
  (c) =>
    `${disc(-4, 2, 8, c, 6)}${disc(17, -2, 8, c, 6)}${line('M3.200 0V-34M24.200-4V-38', c, 2.4)}${area('M2-36L25.400-40.500V-33L2-28.500Z', c)}`,
];

/**
 * Win: the mouse wakes, hops down and races up the keys: each goes down under
 * it, its hammer hops and its string shines, and notes fly up from them. Then
 * every string shines at once.
 */
function sonataWin(r, W, H) {
  const p = layout.sonata;
  const { n, k, M, kw, strings, mouse, well } = p;
  const secs = runSecs(n);
  let onStrings = el('bb-sweep', {
    top: 0,
    left: `${fx(-W * 0.4)}px`,
    width: `${fx(W * 0.4)}px`,
    height: `${fx(well)}px`,
    '--far': `${fx(W * 1.4)}px`,
    '--d': `${secs}s`,
  });
  let onKeys = '';
  for (const s of strings) {
    const vars = { '--t': `${fx(runTime(s.x, p))}s` };
    if (s.top < well) onStrings += shaking(p, s, 'bb-rung', vars);
    if (!s.black) onKeys += keyDown(p, s.key, 'bb-press', vars);
  }
  onStrings += `<div class="bb-chorus bg-full">${strings.map((s) => shaking(p, s, 'bb-still')).join('')}</div>`;
  // the mouse: down from its bed onto the first key, then away
  const [mx, my, ms] = mouse;
  const [x0, y0] = [kw * 0.2, H - k * 1.45];
  let onTop = mouseAt('bb-hopdown', mx, my, ms, MOUSE_RUNNING, {
    '--dx': `${fx(x0 - mx)}px`,
    '--dy': `${fx(y0 - my)}px`,
  });
  onTop += el(
    'bb-scamper',
    { left: 0, top: 0, '--far': `${fx(W + k * 2 - x0)}px`, '--d': `${secs}s` },
    mouseAt('bb-bound', x0, y0, ms, MOUSE_RUNNING)
  );
  // the notes, up from the keys as it passes
  const many = Math.round(8 + (W / H) * 5);
  for (let i = 0; i < many; i++) {
    const x = ((i + 0.6) / many) * W;
    const s = M * between(r, 0.085, 0.13);
    onTop += sprite(
      'bb-note',
      x - s * 0.35,
      well - s * 0.4,
      s,
      s * 1.5,
      '-14 -48 40 60',
      NOTES[i % 3](i % 2 ? '#b8801c' : '#8c2038'),
      {
        '--dx': `${fx(between(r, -0.06, 0.1) * M)}px`,
        '--dy': `${fx(-well * between(r, 0.45, 0.85))}px`,
        '--a': deg(between(r, -22, 22)),
        '--d': `${fx(between(r, 1.5, 2))}s`,
        '--t': `${fx(runTime(x, p) + 0.06)}s`,
      }
    );
  }
  // at the end, glints on the gold: on the plate, and on the pins
  const spots = beside(p.side, M * 0.15).filter(([x, y], i) => i % 5 === 2 && x < W && y > 0);
  for (const s of strings) if (s.at % 6 === 3) spots.push([s.x, p.name - k * 0.5]);
  spots.forEach(([x, y], i) => {
    // a glint here, a moment after the one before
    const s = M * between(r, 0.05, 0.09);
    onTop += sprite('bb-glint', x - s / 2, y - s / 2, s, s, '-20 -20 40 40', GLINT, {
      '--t': `${fx(2.625 + (i % 4) * 0.125)}s`,
    });
  });
  return [onStrings, onKeys, onTop];
}

// ======================================================================

export const BRIGHT_DESIGNS = { airmail, prehistoric, sonata };
export const BRIGHT_WINS = {
  airmail: { draw: airmailWin, into: '.bb-desk' },
  prehistoric: { draw: prehistoricWin, into: ['.bb-nest', '.bb-valley'] },
  sonata: { draw: sonataWin, into: ['.bb-strings', '.bb-whites', '.bb-piano'] },
};
export const BRIGHT_SEEDS = { airmail: 95, prehistoric: 96, sonata: 97 };
