// Backgrounds and win effects for Burrow, Needlework and Shortwave: a hillside
// cut open, a sewn cloth and an old radio set, each seen close to. Same rules
// as js/backgrounds.js: only transform and opacity animate, positions come from
// the seeded r(). Their styles are the bz- classes in css/backgrounds-cozy.css.
//
// The things in a scene (a badger, a sewn bird, a dial) are drawn once each in
// a small box of their own units, and `put` stands them where the scene wants
// them.

import {
  between,
  cluster,
  defs,
  deg,
  dot,
  el,
  fx,
  go,
  lin,
  oval,
  pick,
  put,
  rad,
  ring,
  rings,
  screen,
  seeded,
  mix,
  shuffled,
  sprite,
  timing,
  view,
} from './bg-kit.js';

// where each scene put things, for its win effect to start from
const layout = {};

// ---------- pencils: the shapes most of the drawings are made of ----------
/**
 * How solid a shape is (`o`, 0 to 1), as a bit of CSS for its `fill` or its `stroke` (`name`);
 * nothing when it's fully solid.
 */
const see = (name, o) => (o < 1 ? `;${name}-opacity:${o}` : '');
/** A filled shape: its path data, its colour, and how solid it is (`o`, 0 to 1). */
const area = (d, colour, o = 1) => `<path d="${d}" style="fill:${colour}${see('fill', o)}"/>`;
/** A line `w` thick along some path data, round at its ends; `o`: how solid (0 to 1). */
const line = (d, colour, w, o = 1) =>
  `<path d="${d}" style="stroke:${colour};stroke-width:${fx(w)};stroke-linecap:round;stroke-linejoin:round${see('stroke', o)}"/>`;
/** A box, `w` x `h` from (x, y), its corners rounded by `q`; `o`: how solid (0 to 1). */
const slab = (x, y, w, h, colour, q = 0, o = 1) =>
  `<rect x="${fx(x)}" y="${fx(y)}" width="${fx(w)}" height="${fx(h)}"${q ? ` rx="${fx(q)}"` : ''} style="fill:${colour}${see('fill', o)}"/>`;
/**
 * An oval about (x, y) as a shape of its own, `rx` to its sides and `ry` up and down (a circle if
 * `ry` is left out); `o`: how solid (0 to 1).
 */
const disc = (x, y, rx, colour, ry = rx, o = 1) =>
  `<ellipse cx="${fx(x)}" cy="${fx(y)}" rx="${fx(rx)}" ry="${fx(ry)}" style="fill:${colour}${see('fill', o)}"/>`;
/** A drawing (`inner`, as SVG) turned `a` degrees about (x, y). */
const turned = (inner, a, x = 0, y = 0) => `<g transform="rotate(${fx(a)} ${fx(x)} ${fx(y)})">${inner}</g>`;
/** A number to one decimal: enough for small things that there are many of. */
const tenth = (n) => Math.round(n * 10) / 10;
/**
 * A path's data (`d`) moved to (x, y), `s` times as big and turned `a` degrees, so that many copies
 * of a shape can share one <path>. (For paths with only M, L, C, Q and Z in them.)
 */
function moved(d, x, y, s = 1, a = 0) {
  const [c, n] = [Math.cos((a * Math.PI) / 180) * s, Math.sin((a * Math.PI) / 180) * s];
  return d.replace(
    /(-?[\d.]+)[ ,]*(-?[\d.]+) */g,
    (_, px, py) => `${tenth(x + px * c - py * n)} ${tenth(y + px * n + py * c)} `
  );
}
/** An oval about (x, y) as path data that `moved` can move: `a` to its sides, `b` up and down. */
const egg = (x, y, a, b) => {
  const [p, q] = [a * 0.552, b * 0.552];
  return `M${fx(x - a)} ${y}C${fx(x - a)} ${fx(y - q)} ${fx(x - p)} ${fx(y - b)} ${x} ${fx(y - b)}C${fx(x + p)} ${fx(y - b)} ${fx(x + a)} ${fx(y - q)} ${fx(x + a)} ${y}C${fx(x + a)} ${fx(y + q)} ${fx(x + p)} ${fx(y + b)} ${x} ${fx(y + b)}C${fx(x - p)} ${fx(y + b)} ${fx(x - a)} ${fx(y + q)} ${fx(x - a)} ${y}Z`;
};
/**
 * Many copies of a small drawing, as one path for each of its colours. `parts`
 * are [path data, style], from the back to the front; `spots` are where they
 * go: [x, y, size, turn].
 */
const copies = (parts, spots) =>
  parts
    .map(
      ([d, style]) =>
        `<path d="${spots.map(([x, y, q, a]) => moved(d, x, y, q, a)).join('')}" style="${style}"/>`
    )
    .join('');
/** Both halves of something the same on either side of x = 0: `inner` is the right one. */
const both = (inner) => inner + put(inner, 0, 0, -1, 1);

// ======================================================================
// Burrow
// ======================================================================

// Gradients for the rooms under the hill and what's in them.
const BURROW_PAINT =
  // the evening sky, and the moon's light in it
  lin('bz-evening', [
    [0, '#2c4a5e'],
    [0.5, '#6b7d6a'],
    [0.8, '#d9a659'],
    [1, '#f0c377'],
  ]) +
  rad('bz-moonlight', [
    [0, '#fff3cf', 0.5],
    [1, '#fff3cf', 0],
  ]) +
  // lamplight on a wall, and the shade in a room's corners
  rad('bz-lamplit', [
    [0, '#fff0b8', 0.75],
    [0.35, '#ffcf73', 0.34],
    [1, '#ffb347', 0],
  ]) +
  rad(
    'bz-corners',
    [
      [0, '#160d04', 0],
      [0.62, '#160d04', 0.06],
      [1, '#160d04', 0.72],
    ],
    0.5,
    0.6,
    0.62
  );

// ---------- who lives there ----------
// Each is drawn about its foot (0, 0), its middle at x = 0, up being minus.

/** An eye shut in sleep, or looking down, its middle at (x, y): `w` wide. */
const shut = (x, y, w, colour = '#3a2618') =>
  line(`M${fx(x - w / 2)} ${fx(y)}Q${fx(x)} ${fx(y + w * 0.5)} ${fx(x + w / 2)} ${fx(y)}`, colour, w * 0.26);
/** An open eye about (x, y), `q` round, with light in it. */
const eye = (x, y, q, colour = '#2a1a12') =>
  disc(x, y, q, colour) + disc(x - q * 0.32, y - q * 0.38, q * 0.36, '#fff');

/**
 * An arm: from the shoulder `a` round the elbow `b` to the wrist `c` ([x, y] each), `w0` thick at the
 * shoulder and `w1` at the wrist, its underside in `shade`. `cuff`: the colour of the sleeve's edge,
 * if it's in one.
 */
function limb(a, b, c, w0, w1, colour, shade, cuff = '') {
  // (a curve through the elbow: this is the point it bends towards)
  const k = [0, 1].map((i) => 2 * b[i] - (a[i] + c[i]) / 2);
  /** A line along it, as points: `off(t)` from its middle, from the shoulder (t = 0) to the wrist (1). 1 and -1 are its edges. */
  const along = (off) =>
    // (seven points, evenly spread from one end to the other)
    Array.from({ length: 7 }, (_, i) => {
      const t = i / 6;
      const [x, y] = [0, 1].map((n) => (1 - t) ** 2 * a[n] + 2 * t * (1 - t) * k[n] + t * t * c[n]);
      const [dx, dy] = [0, 1].map((n) => (1 - t) * (k[n] - a[n]) + t * (c[n] - k[n]));
      const w = ((w0 + (w1 - w0) * t) / 2) * (off(t) / Math.hypot(dx, dy));
      return [x - dy * w, y + dx * w];
    });
  /** A point, for a path. */
  const at = ([x, y]) => `${tenth(x)} ${tenth(y)}`;
  /** The rest of a path along those points, from the second on, with no corners. */
  const curve = (pts) =>
    pts
      .slice(1)
      .map((p, i) => `Q${at(p)} ${at(pts[i + 2] ? [0, 1].map((n) => (p[n] + pts[i + 2][n]) / 2) : p)}`)
      .join('');
  const [one, two] = [along(() => 1), along(() => -1)];
  const back = two.slice().reverse();
  // (the side that's lower at the elbow is the one in the shade, which begins below the shoulder)
  const low = one[3][1] > two[3][1] ? 1 : -1;
  const shaded = along((t) => low * (1 - 0.7 * Math.sin((Math.PI / 2) * Math.min(1, t * 1.5)))).reverse();
  return (
    area(
      `M${at(one[0])}${curve(one)}A${tenth(w1 / 2)} ${tenth(w1 / 2)} 0 0 0 ${at(back[0])}${curve(back)}A${tenth(w0 / 2)} ${tenth(w0 / 2)} 0 0 0 ${at(one[0])}Z`,
      colour
    ) +
    area(
      `M${at(low > 0 ? one[0] : two[0])}${curve(low > 0 ? one : two)}L${at(shaded[0])}${curve(shaded)}Z`,
      shade,
      0.8
    ) +
    (cuff ? line(`M${at(one[6])}L${at(two[6])}`, cuff, Math.max(1.8, w1 * 0.3)) : '')
  );
}
/**
 * A hand round something it holds: its wrist at (0, 0), pointing right, 9 long, four fingers one above
 * another. `claws`: their colour, if it has any.
 */
const grip = (skin, shade, claws = '') => {
  const rows = [-3.3, -1.1, 1.1, 3.3];
  return (
    (claws ? line(rows.map((y) => `M7.6 ${y}H9.4`).join(''), claws, 1.3) : '') +
    area('M-1.5-2.8C1-4.8 3.5-4.8 5-4.400V4.4C3.5 4.8 1 4.800-1.5 2.8Z', skin) +
    line(rows.map((y) => `M4 ${y}H7.3`).join(''), skin, 2.3) +
    line('M4.2-2.2H7M4.2 0H7.2M4.2 2.2H7', shade, 0.6)
  );
};
/** An open hand, held up: its wrist at (0, 0), 9 high. `pad`: the colour of its palm. */
const wave = (skin, pad) =>
  line('M-2-3.5L-3.8-7.300M0-4V-8.300M2-3.500L3.8-7.300M2.400-1.200L5.200-3', skin, 2.1) +
  area('M-2.3 1C-4-2.500-3.200-5.300 0-5.300C3.200-5.300 4-2.500 2.3 1Z', skin) +
  disc(0, -2.5, 1.7, pad);

// A badger's head, 38 wide, about its chin: it moves by itself as he reads.
const BADGER_HEAD =
  both(disc(-13.5, -29, 5.6, '#2f2a33') + disc(-13.2, -28.4, 3, '#d9c7c0')) +
  area('M0-36C10-36 19-29 19-18C19-7 9 0 0 1C-9 0-19-7-19-18C-19-29-10-36 0-36Z', '#f7f1e6') +
  // the black stripes down over his eyes
  both(
    area(
      'M-5.8-35.2C-3.4-29-4.2-22-5.6-15C-6.5-10.5-6.2-7-5-3.5C-9.5-4-13.5-9.5-15.2-16C-16.8-22.5-15.5-31-5.8-35.2Z',
      '#38323d'
    ) + area('M-18.9-19C-18.6-10-13-3-6-.8C-11-.6-18.5-6-18.9-19Z', '#c9b9ac', 0.75)
  ) +
  // the fur of his muzzle, his nose
  area('M-7-9Q0-14 7-9Q9-2 0 1.5Q-9-2-7-9Z', '#fffaf0') +
  disc(0, -6.6, 4, '#2a242e', 2.9) +
  disc(-1.3, -7.6, 1.1, '#8f8794', 0.7) +
  line('M0-4V-2M0-2Q-2.5 0-4.6-1.3M0-2Q2.5 0 4.6-1.3', '#6b5f66', 0.9) +
  // his glasses, his eyes on the page
  both(
    disc(-9.2, -17, 5.4, '#dff2ff', 5.4, 0.2) +
      line('M-12-16.6Q-9.2-13.6-6.5-16.6', '#fff6e6', 1.3) +
      line(ring(-9.2, -17, 5.4), '#efc460', 1.3)
  ) +
  line('M-3.8-17.6Q0-19.4 3.8-17.6', '#efc460', 1.3);

// The armchair and the badger in it, but for his head: 80 wide, 74 tall.
const BADGER_CHAIR =
  disc(0, 0.5, 44, '#120a03', 4, 0.45) +
  both(slab(-31, -6, 6, 6.5, '#5c3a1c', 1)) +
  area('M-31-5V-58Q-31-75-12-75H12Q31-75 31-58V-5Z', '#8d3f35') +
  area('M-26-30V-57Q-26-70-11-70H11Q26-70 26-57V-30Z', '#a94f42') +
  area(
    ring(-13, -60, 1.3) + ring(0, -64, 1.3) + ring(13, -60, 1.3) + ring(-19, -48, 1.3) + ring(19, -48, 1.3),
    '#7a332a'
  ) +
  // his legs and slippers
  area('M-15-20H15V-9H-15Z', '#46587c') +
  both(
    area('M-15-16H-2V-3H-14Z', '#516690') +
      area('M-18 1Q-19-6-12-6Q-3-6-2.5 1Z', '#d18a3a') +
      area('M-16.5-4Q-12-7.5-5-4.5Q-9-2.5-16.5-4Z', '#f1b863')
  ) +
  // his waistcoat and collar
  area('M-19-14V-34Q-18-46 0-46Q18-46 19-34V-14Z', '#d9a13d') +
  area('M-6-46L0-34L6-46Q0-49-6-46Z', '#f7f1e6') +
  line('M0-34V-14', '#a87322', 1.2) +
  // the chair's arms, and his own on them
  both(
    area('M-40-3V-27Q-40-36-32.5-36Q-25-36-25-27V-3Z', '#8d3f35') +
      area('M-38-26Q-38-34-32.5-34Q-27-34-27-26Q-32-29-38-26Z', '#c0604f') +
      disc(-32.5, -25, 5.2, '#a94f42', 5.6)
  ) +
  both(limb([-12, -40], [-26.5, -31.5], [-21, -21.5], 10.5, 7.6, '#eab755', '#c48a2d', '#d9a13d')) +
  // the book he's holding up
  area('M-20-33Q-9-37 0-32Q9-37 20-33V-14Q9-18 0-13Q-9-18-20-14Z', '#2f6a68') +
  area('M-18.5-34.5Q-9-39 0-34Q9-39 18.5-34.5V-31.5Q9-35.5 0-30.5Q-9-35.5-18.5-31.5Z', '#fbf1d6') +
  line('M0-32V-14', '#1f4d4b', 1.6) +
  both(line('M-15.5-28.5Q-10-30.5-4.5-28.3M-15.5-18.5Q-10-20.5-4.5-18.3', '#e7b852', 1.1)) +
  // his paws round it
  both(turned(put(grip('#5a5360', '#3b3640', '#d8cfd2'), -21, -22.5, 0.95), -8, -21, -22.5));

// Three young rabbits in bed: only their heads show, 24 wide, about the chin.
// (Colours: coat, its shade, inside the ears.)
const COATS = {
  fawn: ['#d9b48a', '#b48a60', '#f0b7a6'],
  grey: ['#a9a4b0', '#7f7988', '#e9b3b4'],
  cream: ['#f3e6d0', '#d3bd9c', '#f2b9ac'],
};
/**
 * One of them asleep, its ears lying back over the pillow, in one of COATS: [its coat, the shade on
 * it, the inside of its ears].
 */
const kit = ([coat, shade, inner]) =>
  both(
    `<g transform="translate(-5 -17) rotate(-38)">${area('M-3.8 2C-6-8-4.5-19 0-22C4.5-19 6-8 3.8 2Z', coat)}${area('M-1.9 0C-3-8-2-16 0-18.5C2-16 3-8 1.9 0Z', inner)}</g>`
  ) +
  area('M0-20C8-20 12.5-14.5 12.5-9C12.5-2 7 1.5 0 1.5C-7 1.5-12.5-2-12.5-9C-12.5-14.5-8-20 0-20Z', coat) +
  area('M12-6C11 0 6 1.5 0 1.5C-6 1.5-11 0-12-6C-8-1.5 8-1.5 12-6Z', shade, 0.7) +
  both(shut(-5.6, -9.5, 5, '#4a3122') + disc(-8.2, -5.2, 2.2, '#ef9a8a', 1.4, 0.7)) +
  area('M-1.8-6.8H1.8L0-4.8Z', '#c9686a') +
  line('M0-4.8V-3.4M0-3.4Q-1.7-2-3-2.9M0-3.4Q1.7-2 3-2.9', '#7c5038', 0.7);

// The cook, a mouse in an apron, facing right, on a stool: but for her arm and
// tail, which move. About 40 wide, 66 tall from the floor.
const COOK_TAIL = line('M0 0C-10 2-16-3-15-10C-14-16-7-15-8-10', '#e79a94', 2.2);
const COOK =
  // the stool
  disc(0, 0.5, 15, '#120a03', 2.5, 0.45) +
  line('M-9-1L-6-13M9-1L6-13M-8-6H8', '#7b4f28', 2.6) +
  slab(-11, -16, 22, 4, '#b5824a', 2) +
  // her skirt, body and feet
  area('M-13-20Q-15-16-8-15.5H9Q15-16 12-22L6-38H-6Z', '#7f5fa6') +
  area('M-9-15.5Q-9-19-4-19Q1-19 1-15.5Z', '#e79a94') +
  area('M2-15.5Q2-19 7-19Q12-19 12-15.5Z', '#e79a94') +
  area('M-1-37Q9-36 11-24L12.5-19Q4-17-2-19Q-4-28-1-37Z', '#fff4e0') +
  area('M12.5-19L11-24Q8-20-1-21.5L-2-19Q4-17 12.5-19Z', '#e3cfae') +
  line('M-6.5-32Q-2-30 3-31', '#fff4e0', 1.6) +
  // her head: snout to the right, big round ears
  disc(-9, -55, 8.2, '#a5846f') +
  disc(-8.6, -54.6, 5.4, '#eaa79c') +
  area('M-9-45C-9-54-2-58 5-55C11-52.5 15-47 18-43.5C16-39.5 9-37-1-37.5C-6-38-9-41-9-45Z', '#c0a08a') +
  area('M18-43.5C16-39.5 9-37-1-37.5C-6-38-9-41-9-45C-4-40 8-39 18-43.5Z', '#a5846f', 0.7) +
  disc(3, -56, 8.6, '#b08d77') +
  disc(3.4, -55.6, 5.7, '#f2b4a8') +
  disc(18, -43.8, 2, '#d9686a') +
  eye(9.5, -48.5, 1.7) +
  disc(5.5, -43.5, 2.3, '#ef9a8a', 1.5, 0.6) +
  line('M14-42L20-39M13.5-41.5L18-37.5', '#7a5c48', 0.5) +
  // her cap
  area('M-6-59Q-9-68-1-69Q3-74 8-69Q15-68 11-60Q3-63.5-6-59Z', '#fffaf0') +
  area('M-6.5-58.5Q3-63.5 11.5-59.8L11-56.8Q3-60.5-6-55.8Z', '#e8d6b8');
/** Her arm, its sleeve rolled up, and the spoon in her hand, about the shoulder (0, 0): it stirs. */
const COOK_ARM =
  limb([0, 1.5], [5.2, 8.4], [12.4, 2.6], 6.2, 4.4, '#c0a08a', '#94745f') +
  limb([-0.4, 1.8], [1.2, 5.2], [5, 8.2], 7.8, 7.4, '#8d6cb5', '#6d4f93', '#fff4e0') +
  line('M13-2.600L31 2.200', '#8a5a2e', 2.2) +
  turned(put(grip('#eaa79c', '#c2776f'), 12.2, 2.2, 0.72), -32, 12.2, 2.2);

// A hedgehog in the bath: his head and back, about where the water cuts him off.
const BATHER =
  area(
    'M-15 2L-19-3L-15-5L-20-11L-14.5-12L-17-19L-10.5-18L-10-25L-4-21L0-27L4-21L10-25L10.5-18L17-19L14.5-12L20-11L15-5L19-3L15 2Z',
    '#6b4a34'
  ) +
  area(
    'M-13 2L-15-4L-12-6L-14-12L-9.5-13L-8-19L-3-16L0-21L3-16L8-19L9.5-13L14-12L12-6L15-4L13 2Z',
    '#8a6446'
  ) +
  area('M0-15C7-15 11-10 11-4C11 0 10 2 10 2H-10C-10 2-11 0-11-4C-11-10-7-15 0-15Z', '#f1d3a6') +
  both(
    disc(-9.5, -11.5, 3, '#d9b080') +
      disc(-9.5, -11.3, 1.7, '#c98f6b') +
      shut(-4.8, -5.8, 4.4) +
      disc(-7.2, -2.4, 2.1, '#ef9a8a', 1.4, 0.75)
  ) +
  disc(0, -3.3, 2.3, '#33231a', 1.9) +
  disc(-0.7, -4, 0.7, '#a08d80') +
  line('M0-1.4Q-1.8 .8-3.3-.2M0-1.4Q1.8 .8 3.3-.2', '#8a5f42', 0.8);
// the foam on his head, and along the water
const LATHER = 'M-9-13C-13-14-13-19-9-20C-9-25-3-27 0-24C3-27 9-25 9-20C13-19 13-14 9-13C6-11-6-11-9-13Z';

// An acorn, 11 x 14 about its middle, its stalk up.
const ACORN =
  area('M-4.8-1.5C-4.8 3-2.5 6 0 7.5C2.5 6 4.8 3 4.8-1.5Z', '#c98a3c') +
  area('M1.2-1.5C1.6 2.5 1 5.5 0 7.5C2.5 6 4.8 3 4.8-1.5Z', '#a06624') +
  line('M-2.6 .5Q-2.4 3-1.2 4.5', '#efc27a', 1.1) +
  area('M-5.7-1.2C-6-5-3-6.6 0-6.6C3-6.6 6-5 5.7-1.2Q0 .8-5.7-1.2Z', '#7b5328') +
  line(
    'M-4-3.8L-2-1.2M-1.5-5.6L1.2-.8M1.5-5.8L4-1.6M4-3.8L2-1.2M1.5-5.6L-1.2-.8M-1.5-5.8L-4-1.6',
    '#5a3a18',
    0.5
  ) +
  line('M0-6.4Q0-8 1.2-8.6', '#5a3a18', 1.2);

// The storekeeper, a chipmunk, cheeks full, about 40 wide and 52 tall.
const STOREKEEPER =
  disc(1, 0.5, 17, '#120a03', 2.6, 0.45) +
  // the tail, up behind
  area('M8-6C22-4 27-16 23-28C21-37 12-42 9-36C7-31 14-28 12-20C11-14 6-12 4-9Z', '#b0642c') +
  line('M11-8C20-9 22-18 19.5-27C18-33 13-36 11.5-34', '#4f2a14', 2.2) +
  line('M14-10C21-13 22.5-20 21-27', '#f3d9ac', 1.1) +
  // body, belly, feet
  area('M-11-1C-15-10-12-24 0-25C12-24 15-10 11-1Z', '#c97b3c') +
  area('M-7-1C-9-10-7-19 0-20C7-19 9-10 7-1Z', '#f7e4c0') +
  both(area('M-11 1Q-12-4-7-4.5Q-2-4.5-2 1Z', '#b0642c')) +
  // the head: cheeks out to the sides, stripes over the eyes
  both(disc(-9.5, -45, 4.2, '#b0642c') + disc(-9.3, -44.6, 2.5, '#f0b79a')) +
  area(
    'M0-49C9-49 13-43 13.5-37C19-35 19-25 11-23C5-21.5-5-21.5-11-23C-19-25-19-35-13.5-37C-13-43-9-49 0-49Z',
    '#cf8443'
  ) +
  area('M-2.4-48.8H2.4L1.6-37H-1.6Z', '#5a2f18') +
  both(
    area('M-5.5-47.8C-10-46-12.7-41.5-13-37.5C-10-41-7-42-3.5-41.5Z', '#f7e4c0') +
      area('M-13.2-37.5C-10-40.5-7-41-3-39.5L-3.5-37.5C-7-38.5-11-37-15-34.5Z', '#5a2f18') +
      disc(-11.5, -29, 5.8, '#f0c48c', 5) +
      disc(-13, -28, 2.3, '#ef9a7a', 1.5, 0.8)
  ) +
  disc(-6.2, -37.2, 2.3, '#22140c') +
  disc(-6.9, -38, 0.8, '#fff') +
  disc(6.2, -37.2, 2.3, '#22140c') +
  disc(5.5, -38, 0.8, '#fff') +
  area('M-2-33.5H2L0-31Z', '#4a2618') +
  line('M0-31V-29.3M0-29.3Q-2-27.7-3.6-28.8M0-29.3Q2-27.7 3.6-28.8', '#5a2f18', 0.9) +
  area('M-1.5-28.3H1.5V-26H-1.5Z', '#fffdf4');
/** His arms round an acorn; and flung up, for when they come rolling in. */
const STORE_ARMS =
  put(ACORN, 0, -12, 1.15) +
  both(
    limb([-10, -18], [-14.8, -11.5], [-8.6, -8.4], 6.8, 4.8, '#d98d4b', '#a85f2a') +
      turned(put(grip('#e9a562', '#a85f2a'), -8.8, -8.8, 0.66), -22, -8.8, -8.8)
  );
const STORE_CHEER = both(
  limb([-9, -17.5], [-18.6, -22], [-20.6, -33], 7, 4.6, '#d98d4b', '#a85f2a') +
    turned(put(wave('#d98d4b', '#f0b79a'), -20.8, -33.5, 0.95), -10, -20.8, -33.5)
);

// A mole's head from the front, about its chin: 26 wide. (Moles don't see
// much: small eyes, and a nose that does the work.)
const MOLE_HEAD =
  area('M0-25C9-25 13.5-18 13.5-11C13.5-3 7 1 0 1C-7 1-13.5-3-13.5-11C-13.5-18-9-25 0-25Z', '#6d6379') +
  area('M13.2-8C12-1.5 6 1 0 1C-6 1-12-1.5-13.2-8C-8-3 8-3 13.2-8Z', '#514960') +
  area('M-8-21.5Q0-26 8-21.5Q4-19.5 0-19.5Q-4-19.5-8-21.5Z', '#8d819c', 0.45) +
  disc(0, -8, 8, '#8d819c', 6) +
  disc(0, -11.5, 4.8, '#f28d9c', 3.9) +
  disc(-1.5, -13, 1.5, '#ffd3d6', 1) +
  line('M0-7.5V-5.5M0-5.5Q-2.6-3.3-5-4.8M0-5.5Q2.6-3.3 5-4.8', '#3f384b', 1) +
  both(eye(-7.4, -14.8, 1.7, '#1f1a26') + disc(-10, -8.5, 2.4, '#ef8a92', 1.5, 0.55)) +
  line('M-9-6.5L-15.5-7.5M-9-5L-15-4.2M9-6.5L15.5-7.5M9-5L15-4.2', '#b9aec6', 0.5);
/** One of a mole's big pink hands, palm down over an edge, its middle at (0, 0). */
const MOLE_HAND =
  area('M-5.5 3C-7-2-4-5 0-5C4-5 7-2 5.5 3Z', '#f0a3a0') +
  line('M-4.6 2.5V5M-1.6 3V6M1.6 3V6M4.6 2.5V5', '#fff1e0', 1.9) +
  line('M-3-3V1M0-3.5V1.5M3-3V1', '#cf7a7c', 0.7);

// The miner, a mole with a lamp on its helmet, facing right: all but the arm
// with the pick, which swings. 44 wide, 46 tall.
const MINER =
  disc(-1, 0.5, 18, '#120a03', 2.6, 0.45) +
  // boots, dungarees, body
  area('M-11 1V-7H-2V1ZM2 1V-7H11V1Z', '#6b4426') +
  area('M-12 1Q-13-3-8-3.5Q-2-3.5-1.5 1ZM2 1Q2.5-3.5 8-3.5Q14-3 13.5 1Z', '#8a5a34') +
  area('M-13-6C-16-18-11-28 0-28C11-28 15-18 13-6Z', '#6d6379') +
  area('M-13-6L-13.8-14Q0-17 13.6-14L13-6Z', '#4a6c9a') +
  area('M-7-15.5V-23H7V-15.5Z', '#5b7fae') +
  line('M-6.5-22L-10-27M6.5-22L10-27', '#4a6c9a', 2) +
  area(ring(-5, -20.5, 0.9) + ring(5, -20.5, 0.9), '#f0c866') +
  // the head, turned to the right
  area('M-13-34C-13-44-5-49 3-48C11-47 17-41 19-35.5C18-30 10-26.5 0-27C-8-27.5-13-30-13-34Z', '#6d6379') +
  area('M19-35.5C18-30 10-26.5 0-27C-7-27.4-12-29.5-12.9-33C-6-30 9-30 19-35.5Z', '#514960') +
  area('M8-41C14-42 19-39 20-35.5C19-31.5 13-31 8.5-32.5Z', '#8d819c') +
  disc(19.5, -37, 4, '#f28d9c', 3.4) +
  disc(18.5, -38.2, 1.3, '#ffd3d6', 0.9) +
  eye(8.5, -39.5, 1.7, '#1f1a26') +
  disc(4.5, -34.5, 2.3, '#ef8a92', 1.5, 0.55) +
  line('M12-33L18-30.5M11.5-32L16-28.5', '#b9aec6', 0.5) +
  // the helmet and its lamp
  area('M-13-41C-12-52-2-55 5-53C11-51.5 14-47 14-43.5Q0-46-13-41Z', '#e8b23f') +
  area('M-15-39.5Q0-47 16.5-42.5V-45.5Q0-50-15-42.5Z', '#c98f28') +
  slab(8, -51.5, 6.5, 7, '#59606a', 2) +
  disc(14.5, -48, 2.2, '#fff6cf', 3.2);
// A mole's hand round something.
const MOLE_GRIP = grip('#f0a3a0', '#cf7a7c', '#fff1e0');
/** His arms, about the shoulder (0, 0) of the near one, and the pick in his hands. */
const MINER_ARM =
  // the far arm, up along the handle
  limb([8, -1], [15.5, -0.5], [19, -6.5], 6, 5, '#574e65', '#3f384b') +
  put(
    line('M7-1L25-21', '#8a5a2e', 2.6) +
      area('M12-27Q24-27.5 31-11Q23-19.5 11.5-23.5Z', '#aab4bd') +
      area('M12-27Q24-27.5 31-11Q23-22.5 12-25.5Z', '#dfe6ea'),
    3.5,
    4,
    1
  ) +
  turned(put(MOLE_GRIP, 18.6, -6, 0.6), -28, 18.6, -6) +
  limb([0, 0], [2.6, 8.6], [11, 5], 9.4, 6.4, '#7a7088', '#4a4257') +
  turned(put(MOLE_GRIP, 10.6, 5, 0.86), -30, 10.6, 5);

// The pianist, a mole from behind her shoulder, facing right, sitting: 34 wide.
const PIANIST =
  area('M-11-1C-15-12-11-26 0-26C10-26 13-14 11-1Z', '#6d6379') +
  // a red dress with a white collar
  area('M-13 1C-17-10-13-25-1-25.5C9-25.5 13-12 12.5 1Z', '#c4473f') +
  area('M-9-22Q0-17.5 8-22.5L7-26Q0-23-7-25.5Z', '#fff1dc') +
  put(
    area(
      'M-13-41C-13-49-6-53 2-52C10-51 15.5-46 17.5-40.5C16.5-35 9-31.5-1-32C-9-32.5-13-36-13-41Z',
      '#6d6379'
    ) +
      area('M17.5-40.5C16.5-35 9-31.5-1-32C-8-32.4-12-34.5-12.9-38.5C-6-35 8-35 17.5-40.5Z', '#514960') +
      area('M7-46C13-47 17.5-44 18.5-40.5C17.5-36.5 12-36 7.5-37.5Z', '#8d819c') +
      disc(18, -42, 3.8, '#f28d9c', 3.2) +
      disc(17, -43.2, 1.2, '#ffd3d6', 0.85) +
      shut(7, -44.2, 4.4, '#1f1a26') +
      disc(3.5, -39.5, 2.3, '#ef8a92', 1.5, 0.55) +
      // a bow
      area('M-8-50L-16-55Q-17-49-14-46ZM-8-50L-3-57Q1-53-1-50Z', '#f0c866') +
      disc(-8, -50.5, 2.2, '#d99f35'),
    0,
    6.5,
    1
  );
/** One of her arms, about the shoulder (0, 0), its fingers on the keys. `red`, `dark`: the sleeve, and its underside. */
const pianistArm = (red, dark) =>
  limb([0, 0], [2.6, 7.6], [10.8, 4.2], 8.4, 5.6, red, dark, '#fff1dc') +
  line('M13.5 4V6.800M15.200 4V7.200M16.900 3.800V6.900M18.400 3.200V5.900', '#fff1e0', 1.2) +
  area(
    'M11.200 1.600C13.500 .200 17.500 .400 19 2.800C19.200 4.200 18.600 5 17.500 5.200L12 5.600C11 4.500 10.800 2.800 11.200 1.600Z',
    '#f0a3a0'
  ) +
  line('M14.300 3V5M16 2.800V4.900M17.600 2.600V4.500', '#cf7a7c', 0.6);

// The postman, a mouse in a blue cap, facing left: all but the arm with the letter.
const POSTMAN =
  disc(0, 0.5, 14, '#120a03', 2.4, 0.45) +
  line('M10-9C20-8 22-16 19-22C17-27 22-29 24-26', '#e79a94', 2) +
  area('M-8 1Q-9-3.5-4-3.5Q0-3.5 0 1ZM1 1Q1-3.5 5-3.5Q10-3.5 9 1Z', '#5b3a22') +
  area('M-8-2V-9H9V-2H1.5V-6H-0.5V-2Z', '#37506f') +
  area('M-10-7C-12-18-8-29 1-29C10-29 13-18 11-7Z', '#4f79ad') +
  line('M1-28V-8', '#37506f', 1) +
  area(ring(-1.5, -23, 0.9) + ring(-1.7, -17.5, 0.9) + ring(-1.9, -12, 0.9), '#f0c866') +
  // the bag on its strap
  line('M-6-28L10-12', '#8a5a34', 2) +
  slab(4, -15, 13, 11, '#a26b3c', 2) +
  area('M4-13Q4-15 6-15H15Q17-15 17-13V-10.5Q10.5-7 4-10.5Z', '#c08a52') +
  // his head: snout to the left
  disc(9.5, -47, 7.2, '#8d8791') +
  disc(9.2, -46.6, 4.7, '#eaa79c') +
  area('M10-37C10-45 3.5-49-3-46.5C-9-44-13-39-16-35.5C-14-31.5-7-29.5 2-30C7-30.5 10-33 10-37Z', '#a9a4b0') +
  area('M-16-35.5C-14-31.5-7-29.5 2-30C7-30.5 10-33 10-37C5-32.5-6-31.5-16-35.5Z', '#8d8791', 0.8) +
  disc(-16, -35.8, 1.9, '#d9686a') +
  eye(-8, -40, 1.6) +
  disc(-4.5, -35.5, 2.1, '#ef9a8a', 1.4, 0.6) +
  // the cap
  area('M-11-45Q-11-54-1-54.5Q9-55 10-47Q0-50.5-11-45Z', '#4f79ad') +
  area('M-11.5-44Q0-50 10.5-46V-43.5Q0-47-9-42.5Z', '#37506f') +
  area('M-9-43Q-16-43.5-17.5-41.5Q-13-40-8-41.3Z', '#2b3f58') +
  slab(-5.5, -52, 5, 3.6, '#f0c866', 1) +
  disc(5.5, -46.5, 7.6, '#a9a4b0') +
  disc(5.2, -46.1, 5, '#f2b4a8');
// A letter: an envelope, 12 x 8 about its middle, with a heart to seal it.
const LETTER =
  slab(-6, -4, 12, 8, '#fff6e2', 1) +
  line('M-5.6-3.5L0 .8L5.6-3.5', '#cdb58c', 0.7) +
  area('M0 2.4C-2.4 .6-1.7-.9 0 .1C1.7-.9 2.4 .6 0 2.4Z', '#d9484a');
/** His arm, about the shoulder (0, 0), holding a letter out in front of him. */
const POSTMAN_ARM =
  limb([0, 0], [-4.2, 8.2], [-13, 4.2], 8.6, 5.8, '#5c87bc', '#37506f', '#f0c866') +
  turned(put(LETTER, -21, 0.5, 1.05), -12, -21, 0.5) +
  put(grip('#eaa79c', '#c2776f'), -13.4, 4, -0.72, 0.72);

// The gardener, a toad in a straw hat, facing right: all but the arm with the can.
/** One of her hands, its wrist at (0, 0), pointing down: three fingers with round tips. */
const TOAD_HAND =
  line('M-1.500 1L-3 4.200M0 1.500V5M1.500 1L3 4.200', '#8fae4e', 1.5) +
  area(ring(-3.2, 4.6, 1.25) + ring(0, 5.6, 1.25) + ring(3.2, 4.6, 1.25), '#a5c463') +
  disc(0, 0.6, 2.6, '#8fae4e', 2.2);
const GARDENER =
  disc(0, 0.5, 18, '#120a03', 2.6, 0.45) +
  area('M-16 1C-20-4-15-9-9-8L-2 1ZM16 1C20-4 15-9 9-8L2 1Z', '#6f8c3c') +
  area('M-14-2C-18-16-11-27 0-27C11-27 18-16 14-2Z', '#86a548') +
  area('M-9-2C-11-12-7-20 1-20C9-20 13-12 11-2Z', '#dfe3a4') +
  line('M-13-24L-9-3M12-24L9-3', '#7a4a2a', 2.2) +
  area('M-11-9Q0-11.5 11-9L10-1H-10Z', '#96613a') +
  // the arm that isn't busy, on her hip
  limb([-11, -19.5], [-19, -14.5], [-13, -9.5], 6.8, 4.8, '#92b250', '#6f8c3c') +
  turned(put(TOAD_HAND, -12, -9.6, 0.8), -50, -12, -9.6) +
  // a wide head, eyes on top of it
  area('M-17-32C-18-40-9-44 0-44C9-44 18-40 17-32C16-24 8-22 0-22C-8-22-16-24-17-32Z', '#92b250') +
  area('M17-31C15-24 8-22 0-22C-8-22-15-24-17-31C-9-26 9-26 17-31Z', '#dfe3a4', 0.8) +
  line('M-12-31Q0-24.5 12-31', '#4d6326', 1.3) +
  both(
    disc(-9, -43, 5.4, '#92b250') +
      disc(-9, -43, 3.8, '#f4e7a0') +
      disc(-8.3, -43, 1.7, '#22200f', 2.5) +
      disc(-9.3, -44.5, 0.9, '#fff') +
      disc(-12.5, -32.5, 2.4, '#e8a06a', 1.5, 0.6)
  ) +
  area(ring(-4, -39, 1) + ring(3, -40.5, 0.8) + ring(6.5, -37.5, 0.9), '#6f8c3c') +
  // the hat
  area('M-20-46Q0-55 20-46Q21-43.5 17-44Q0-50-17-44Q-21-43.5-20-46Z', '#c9973f') +
  area('M-10-49.5Q-9-60 0-60Q9-60 10-49.5Q0-53-10-49.5Z', '#e8c26a') +
  area('M-10.3-49.5Q0-53.3 10.3-49.5L10-52.5Q0-56-10-52.5Z', '#c4473f') +
  line('M-15-46.5Q0-52 15-46.5', '#f3dc98', 0.8);
/** Her other arm, about the shoulder (0, 0), holding a watering can up by its handle. */
const WATERING =
  // the can: its spout tipped down to the right
  put(
    turned(
      put(
        area('M2-4H17V11H2Z', '#5f8fa0') +
          area('M12-4H17V11H12Z', '#456f7e') +
          area('M17 7L30-4L32-1.5L17 11Z', '#5f8fa0') +
          area('M28.5-6.5L35 .5L32.5 2.5L27-4.5Z', '#7fb0c0') +
          line('M3-4Q9-15 16-4', '#456f7e', 2.2) +
          line('M1.5-1H17.5', '#8fc0ce', 1.2),
        6,
        0,
        0.92
      ),
      12,
      15,
      -8
    ),
    0.5,
    -7,
    1
  ) +
  limb([0, 0], [8.4, 4.6], [13.8, -10.5], 8.6, 5.8, '#92b250', '#6f8c3c') +
  // her fingers round the handle
  put(
    line('M12.200-7.500L11.800-4.800M14.900-7.600V-4.400M17.500-7.500L18-4.800', '#a5c463', 2) +
      area(ring(11.7, -4.4, 1.4) + ring(14.9, -3.9, 1.4) + ring(18.1, -4.4, 1.4), '#b5d273') +
      disc(14.7, -8, 4.3, '#92b250', 2.5),
    0.5,
    -7,
    1
  );

// The dormouse, curled up asleep in a nest of leaves: 46 wide, 30 tall.
const NEST =
  area('M-25-6C-22 3-10 5 0 5C10 5 22 3 25-6C16-1-16-1-25-6Z', '#6f7f35') +
  line('M-22-4L-28-9M-16 1L-24 1M22-4L28-9M16 1L24 1M-8 4L-13 7M8 4L13 7', '#8d9c45', 2.2);
const DORMOUSE =
  area('M-18-3C-22-14-12-23 1-23C14-23 21-13 18-3C12 2-12 2-18-3Z', '#d89a4a') +
  area('M18-5C16 1 4 1.5-6 1C-13 .8-18-2-18.5-6C-12-3 10-2 18-5Z', '#b5772f') +
  // the tail round over its nose
  line('M17-5C14 3 0 2.5-9-1.5', '#e8b76a', 6) +
  line('M16-4C12 2 0 1.5-8-2.5', '#f6d79a', 1.6) +
  // the face
  area('M-19-6C-20-13-14-17-8-16C-1-15 1-9-1-5C-3 0-16 1-19-6Z', '#e3a856') +
  disc(-14.5, -15.5, 3.6, '#d89a4a') +
  disc(-14.3, -15, 2.1, '#f0b7a0') +
  disc(-3.5, -15.2, 3.8, '#d89a4a') +
  disc(-3.7, -14.7, 2.3, '#f0b7a0') +
  shut(-13.8, -8.5, 4, '#4a2a14') +
  shut(-5.8, -8.2, 4, '#4a2a14') +
  disc(-10, -5, 1.6, '#d9686a', 1.3) +
  disc(-15.5, -4.8, 1.9, '#ef9a7a', 1.2, 0.7) +
  disc(-3.6, -4.6, 1.9, '#ef9a7a', 1.2, 0.7) +
  line('M6-20Q12-18 14-12', '#eebd74', 1.4, 0.8);

// An ant, walking right, 12 x 8, its feet at y = 0 (its parts, for `copies`).
const ANTS = [
  [
    'M-3 -2.8L-5.2 0M-3.5 -2.8L-6.5 -1.2M0 -2.8L-1 0M0.5 -2.8L1.8 0M2.5 -3L4.8 -0.2M2.8 -3L6 -1.5M3.6 -5.2Q5 -7 6.5 -6.6M3.2 -5.4Q4 -7.6 5.3 -7.8',
    'stroke:#1c0f08;stroke-width:.55;stroke-linecap:round',
  ],
  [egg(-4, -3.7, 2.4, 1.7) + egg(2.7, -4.1, 1.8, 1.5), 'fill:#6b3a20'],
  [egg(-0.4, -3.5, 1.5, 1.1), 'fill:#52290f'],
  [egg(3.3, -4.4, 0.45, 0.45), 'fill:#fff'],
];

// ---------- what's in their rooms ----------
// A room is 200 x 124, a nook 84 x 84, cut into the earth: flat floors, round
// tops. Things stand on the floor's top edge.
const ROOM = 'M4 124V60C4 24 24 6 64 4C90 2 114 2 140 4C178 6 196 26 196 60V124Z';
const ROOM_FLOOR = 113;
const NOOK = 'M4 84V44C4 16 20 4 42 4C64 4 80 16 80 44V84Z';
const NOOK_FLOOR = 75;

// An acorn again, for lying about in numbers (see `copies`).
const ACORNS = [
  ['M-4.8 -1.5C-4.8 3 -2.5 6 0 7.5C2.5 6 4.8 3 4.8 -1.5Z', 'fill:#c98a3c;stroke:#4a2d10;stroke-width:.6'],
  ['M1.2 -1.5C1.6 2.5 1 5.5 0 7.5C2.5 6 4.8 3 4.8 -1.5Z', 'fill:#a06624'],
  [
    'M-5.7 -1.2C-6 -5 -3 -6.6 0 -6.6C3 -6.6 6 -5 5.7 -1.2Q0 0.8 -5.7 -1.2Z',
    'fill:#7b5328;stroke:#4a2d10;stroke-width:.6',
  ],
  ['M-4.4 -3C-3.4 -5 -1.4 -5.8 0.6 -5.6C-1.4 -4.8 -2.8 -3.6 -3.4 -2Z', 'fill:#a5763f'],
];
/** A heap of them, `w` wide and `h` high, its foot's middle at (x, y): row by row, the near ones over the far ones. */
function acornHeap(r, x, y, w, h) {
  const n = Math.max(2, Math.round(h / 7.5));
  let heap = area(
    `M${fx(x - w / 2)} ${y}Q${fx(x - w * 0.3)} ${fx(y - h * 0.9)} ${x} ${fx(y - h * 0.95)}Q${fx(x + w * 0.3)} ${fx(y - h * 0.9)} ${fx(x + w / 2)} ${y}Z`,
    '#5a3a18'
  );
  for (let row = 0; row < n; row++) {
    const up = (1 - row / (n - 1)) * (h - 6);
    const half = (w / 2 - 3) * (1 - up / h) ** 0.62;
    const count = Math.max(1, Math.round((half * 2) / 10.5));
    heap += copies(
      ACORNS,
      // an acorn of this row: where it lies, how big it is, and how it's turned
      Array.from({ length: count }, (_, i) => [
        x - half + ((i + 0.5) / count) * half * 2 + between(r, -1.5, 1.5),
        y - 4 - up + between(r, -1.5, 1.5),
        between(r, 1.05, 1.25),
        between(r, -100, 100),
      ])
    );
  }
  return heap;
}

/** Books side by side from x to x + w, standing on y, up to `h` tall. */
function books(r, x, y, w, h) {
  const tones = ['#a8443a', '#d29a3c', '#3f7a74', '#5b6fa8', '#8a5a94', '#c9b184', '#6c8a45'];
  let [spines, bands] = ['', ''];
  for (let at = x; at < x + w - 2.6;) {
    const bw = Math.min(between(r, 3, 5.4), x + w - at);
    const bh = h * between(r, 0.72, 1);
    spines += slab(at, y - bh, bw - 0.5, bh, pick(r, tones), 0.6);
    bands += `M${fx(at + 0.7)} ${fx(y - bh * 0.78)}h${fx(bw - 1.9)}M${fx(at + 0.7)} ${fx(y - bh * 0.24)}h${fx(bw - 1.9)}`;
    at += bw;
  }
  return spines + line(bands, '#f5dfa8', 0.8, 0.7);
}

/** A jar of `jam` (its colour), `w` x `h`, standing on (x, y), with a cloth tied over it. */
const jar = (x, y, w, h, jam, cloth) =>
  slab(x - w / 2, y - h, w, h, '#dff0ea', w * 0.2, 0.35) +
  slab(x - w / 2 + 0.7, y - h * 0.8, w - 1.4, h * 0.8 - 0.7, jam, w * 0.16) +
  line(`M${fx(x - w * 0.28)} ${fx(y - h * 0.72)}V${fx(y - h * 0.2)}`, '#fff', w * 0.1, 0.45) +
  area(
    `M${fx(x - w * 0.62)} ${fx(y - h * 0.86)}Q${fx(x - w * 0.5)} ${fx(y - h * 1.12)} ${fx(x)} ${fx(y - h * 1.12)}Q${fx(x + w * 0.5)} ${fx(y - h * 1.12)} ${fx(x + w * 0.62)} ${fx(y - h * 0.86)}Q${fx(x)} ${fx(y - h * 0.98)} ${fx(x - w * 0.62)} ${fx(y - h * 0.86)}Z`,
    cloth
  );

/** A lantern hanging from (0, 0), 14 wide and 30 tall: its light is put on by the room. */
const LANTERN =
  line('M0 0V7', '#2c2118', 1.2) +
  line('M-4 12C-4 5 4 5 4 12', '#5b4a30', 1.4) +
  area('M-6.5 14L-3.5 9.5H3.5L6.5 14Z', '#7b6238') +
  slab(-5.5, 14, 11, 12, '#ffd98a', 1.5) +
  area('M0 16.5C2.2 19.5 2.4 22.5 0 24.5C-2.4 22.5-2.2 19.5 0 16.5Z', '#fffbe6') +
  line('M-5.5 14V26M5.5 14V26M0 14V26', '#5b4a30', 0.8, 0.8) +
  area('M-7 26H7L6 29H-6Z', '#7b6238');

/** Tiles or boards: lines across a wall from `y0` to `y1`, every `dx` and `dy`, each row set off by half a tile if `brick`. */
function tiling(y0, y1, dx, dy, brick = false) {
  let d = '';
  for (let y = y0, i = 0; y <= y1 + 0.1; y += dy, i++) {
    d += `M0 ${fx(y)}H200`;
    if (y < y1 - 0.1)
      for (let x = brick && i % 2 ? dx / 2 : 0; x < 200; x += dx) d += `M${fx(x)} ${fx(y)}v${fx(dy)}`;
  }
  return d;
}

/** The boards a room's floor is laid with. */
const BOARDS =
  slab(0, ROOM_FLOOR, 200, 12, '#8a5f35') +
  slab(0, ROOM_FLOOR, 200, 1.6, '#c08c52') +
  line('M22 116V124M61 116V124M97 116V124M139 116V124M172 116V124', '#5b3b1d', 1) +
  slab(0, 120, 200, 4, '#6b4726', 0, 0.7);
/** Trodden earth, for the rooms without boards. */
const EARTH_FLOOR =
  slab(0, ROOM_FLOOR, 200, 12, '#7c5d30') +
  slab(0, ROOM_FLOOR, 200, 1.6, '#a9834a') +
  area(
    ring(20, 119, 1.8) +
      ring(58, 118, 1.2) +
      ring(96, 120, 1.6) +
      ring(150, 118.5, 1.4) +
      ring(178, 120, 1.8),
    '#5b431f'
  );
/** Two posts and a beam that hold a room up. */
const PROPS =
  slab(18, 20, 9, 94, '#7d5530', 1) +
  slab(18, 20, 2.6, 94, '#a87a48', 1) +
  slab(173, 20, 9, 94, '#7d5530', 1) +
  slab(173, 20, 2.6, 94, '#a87a48', 1) +
  slab(8, 12, 184, 10, '#8f6438', 1) +
  slab(8, 12, 184, 2.6, '#bd8d55', 1) +
  line('M40 17H66M92 18.5H124M140 16.5H160M22 44V60M177 70V88', '#5e3e20', 0.9) +
  line('M27 40L46 22M173 40L154 22', '#7d5530', 5);

/** The light of a lamp at (x, y), reaching `q`; `o`: how strong (0 to 1). */
const lamplight = (x, y, q, o = 1) =>
  `<circle cx="${x}" cy="${y}" r="${q}" style="fill:url(#bz-lamplit)${see('fill', o)}"/>`;

/**
 * One of the moving things in a room: the class it moves by (`cls`, '' for none), its box in the
 * room's units ([x, y, w, h]), its drawing (`inner`), its CSS variables (`vars`), and the point it
 * turns about (`about`).
 */
const part = (cls, box, inner, vars = {}, about = null) => ({ cls, box, inner, vars, about });

const LAMPSHADE =
  area('M155 47L161 29H175L181 47Z', '#ffdf96') +
  area('M155 47L161 29H165L161 47Z', '#fff3c9') +
  line('M155 47H181', '#c9973f', 1.5);
// A bed for the rabbits' room, 118 wide from its headboard at x = 0, its
// blanket's top at y = 0: the pillow, the quilt (drawn over whoever's in it) and the frame.
const PILLOW =
  area('M4 1C2-9 6-13 14-12.5C22-14 31-13.5 35-12C39-8 38-2 36 2Z', '#f6efe0') +
  area('M4 1C3-5 5-8 8-7C16-3 28-4 37-6C38-3 37 0 36 2Z', '#d8cbb4');
/** A patchwork quilt from x0 to x1 at the top of a bed: its patches in `tones`. */
function quilt(x0, x1, tones) {
  const n = 7;
  const w = (x1 - x0) / n;
  let [h, seams] = ['', ''];
  for (let i = 0; i < n; i++) {
    const x = x0 + i * w;
    h += area(`M${fx(x)} -3H${fx(x + w + 0.3)}V9H${fx(x)}Z`, tones[(i + 1) % tones.length]);
    seams += `M${fx(x)} -2V8`;
  }
  return (
    h +
    area(
      `M${x0} -2Q${fx(x0 + w * 0.5)} -9 ${fx(x0 + w * 1.6)} -6.5Q${fx((x0 + x1) / 2)} -12 ${fx(x1 - w)} -6Q${fx(x1)} -5 ${x1} -2Z`,
      tones[0]
    ) +
    line(`${seams}M${x0} -2H${x1}`, '#fff4d8', 0.7, 0.6) +
    area(`M${x0} -2.5Q${fx(x0 + 5)} -8.5 ${fx(x0 + 11)} -6L${fx(x0 + 9)} 9H${x0}Z`, '#f6efe0')
  );
}
/** A star about (x, y) as path data, `q` from its middle to its points. */
const star = (x, y, q) => {
  const pts = Array.from({ length: 10 }, (_, i) => go(x, y, i * 36, i % 2 ? q * 0.45 : q));
  return `M${pts.map(([a, b]) => `${fx(a)} ${fx(b)}`).join('L')}Z`;
};

/** A crotchet or a pair of quavers for the music room, about (0, 0). */
const NOTE = area(
  'M-3.5 4.5C-3.5 2.5-.5 1.5 1.5 2.5V-7L3-7.5C3-5 6.5-4.5 6-0.5C5-2.5 4-3 3-3V4.5C3 7-3.5 7.5-3.5 4.5Z',
  '#fff0c4'
);
const NOTES = area(
  'M-6.5 5C-6.5 3-4 2.3-2.5 3V-7L6.5-9V2.5C6.5 5 1.5 5.5 1.5 3C1.5 1.2 3.5 .5 5 1V-4.5L-1 -3.2V5C-1 7.5-6.5 7.7-6.5 5Z',
  '#fff0c4'
);

// A soap bubble, 10 across about (0, 0).
const BUBBLE =
  disc(0, 0, 5, '#dff6ff', 5, 0.28) +
  `<circle r="4.6" style="stroke:#f2fcff;stroke-width:.8;stroke-opacity:.85"/>` +
  line('M-2.8-1.5Q-2.2-3-.8-3.2', '#fff', 0.9);

/**
 * One small mouse singing, about its feet: 16 wide, 24 tall. Its coat, the shade on it, and its
 * frock.
 */
const singer = (coat, shade, frock) =>
  area('M-5.5 0Q-6.5-10 0-11Q6.5-10 5.5 0Z', frock) +
  both(disc(-6, -20.5, 4.3, shade) + disc(-5.9, -20.2, 2.7, '#f2b4a8')) +
  area('M0-22C5.5-22 8-18.5 7.5-15C7-11 3-9.5 0-9.5C-3-9.5-7-11-7.5-15C-8-18.5-5.5-22 0-22Z', coat) +
  both(shut(-3.3, -16.3, 2.9, '#3a2618')) +
  disc(0, -14.2, 1.1, '#d9686a', 0.9) +
  disc(0, -11.7, 1.5, '#7a2f35', 1.8) +
  line('M-3.5-7.5L-5-4M3.5-7.5L5-4', shade, 1.7);

/**
 * A mushroom growing from (x, y): `h` tall, its cap `w` across, in the colours `cap` and `spots`.
 */
const mushroom = (x, y, h, w, cap, spots) =>
  area(
    `M${fx(x - w * 0.14)} ${y}Q${fx(x - w * 0.1)} ${fx(y - h * 0.5)} ${fx(x - w * 0.12)} ${fx(y - h * 0.7)}H${fx(x + w * 0.12)}Q${fx(x + w * 0.1)} ${fx(y - h * 0.5)} ${fx(x + w * 0.16)} ${y}Z`,
    '#f3e6cb'
  ) +
  area(
    `M${fx(x - w / 2)} ${fx(y - h * 0.6)}C${fx(x - w / 2)} ${fx(y - h * 1.1)} ${fx(x + w / 2)} ${fx(y - h * 1.1)} ${fx(x + w / 2)} ${fx(y - h * 0.6)}Q${x} ${fx(y - h * 0.5)} ${fx(x - w / 2)} ${fx(y - h * 0.6)}Z`,
    cap
  ) +
  area(
    ring(x - w * 0.2, y - h * 0.75, w * 0.07) +
      ring(x + w * 0.08, y - h * 0.86, w * 0.08) +
      ring(x + w * 0.27, y - h * 0.7, w * 0.06),
    spots
  );

/** A carrot, 6 across and 20 long, hanging from its top at (0, 0). */
const CARROT =
  area('M-3.5 0C-3.5 8-1.5 16 0 20C1.5 16 3.5 8 3.5 0Q0-2-3.5 0Z', '#ee8a35') +
  line('M-2.5 4H.5M0 8H2.3M-1.6 12H.4', '#c4661c', 0.7) +
  area('M1.5-.8C2 6 1 14 0 20C1.5 16 3.5 8 3.5 0Z', '#c4661c', 0.5);
const CARROT_TOP =
  area(
    'M0 0C-4-4-8-5-10-4C-7-2-3 0-1 1ZM0 0C-2-6-3-10-1-13C1-10 1.5-5 1 0ZM0 0C4-4 8-5 10-4C7-2 3 0 1 1Z',
    '#7fb043'
  ) + area('M0 0C-3-5-6-9-8-9C-7-5-3-1 0 1ZM0 0C3-5 6-9 8-9C7-5 3-1 0 1Z', '#5e9132');

// ---------- the rooms ----------
// art: what's still in it; lit: what glows, put on over the shade in its
// corners; moves: what moves.
const ROOMS = {
  // a badger in his armchair, with a book
  study: {
    art:
      slab(0, 0, 200, 124, '#40604c') +
      area(
        Array.from({ length: 60 }, (_, i) => {
          // a sprig of the wallpaper: two little leaves (every other row is half a step along)
          const [x, y] = [8 + (i % 12) * 17 + (Math.floor(i / 12) % 2) * 8.5, 14 + Math.floor(i / 12) * 15];
          return `M${x} ${y}Q${x - 4} ${y - 3} ${x - 3} ${y - 7}Q${x} ${y - 5} ${x} ${y}ZM${x} ${y}Q${x + 4} ${y - 3} ${x + 3} ${y - 7}Q${x} ${y - 5} ${x} ${y}Z`;
        }).join(''),
        '#547a60'
      ) +
      slab(0, 84, 200, 30, '#6b4526') +
      slab(0, 82, 200, 3, '#a4713f') +
      line('M16 88V112M50 88V112M84 88V112M118 88V112M152 88V112M186 88V112', '#4b2e17', 1) +
      BOARDS +
      // the bookcase
      slab(12, 24, 46, 90, '#5a381b', 2) +
      slab(15, 27, 40, 86, '#3a230f') +
      [46, 66, 87, 109]
        .map((y, i) => books(seeded(31 + i), 16, y, 38, 17) + slab(14, y, 42, 2.6, '#8f6034'))
        .join('') +
      // an acorn's portrait
      slab(74, 17, 26, 30, '#c9973f', 1.5) +
      slab(76.5, 19.5, 21, 25, '#e8d6ae') +
      put(ACORN, 87, 32.5, 1.35) +
      // the rug, a table with his next books, the lamp
      disc(112, 118, 50, '#9b4a3b', 4.5) +
      disc(112, 118, 42, '#dcb26c', 3.6) +
      disc(112, 118, 35, '#9b4a3b', 2.9) +
      line('M168 45V112', '#b98a3f', 1.8) +
      area('M160 114Q160 110 168 110Q176 110 176 114Z', '#b98a3f') +
      slab(150, 90, 24, 3, '#a4713f', 1) +
      line('M154 93L152 113M170 93L172 113', '#7b5028', 2.4) +
      slab(153, 87, 13, 3, '#a8443a', 0.8) +
      slab(154.5, 84, 11, 3, '#3f7a74', 0.8) +
      slab(153.5, 81, 12, 3, '#d29a3c', 0.8) +
      put(BADGER_CHAIR, 112, ROOM_FLOOR, 0.92),
    lit: lamplight(168, 40, 74) + LAMPSHADE,
    moves: [
      part(
        'bz-nod',
        [90, 40, 44, 38],
        put(BADGER_HEAD, 112, ROOM_FLOOR - 38.6, 0.92),
        { '--d': '6s', '--turn': '2.4deg' },
        [112, 74]
      ),
    ],
  },
  // three young rabbits asleep in their bunks
  bunks: {
    art:
      slab(0, 0, 200, 124, '#35487a') +
      area(
        [
          [24, 22, 2.2],
          [52, 12, 1.6],
          [84, 20, 2.4],
          [112, 11, 1.7],
          [140, 24, 2],
          [176, 40, 2.2],
          [160, 62, 1.6],
          [186, 66, 1.8],
          [12, 52, 1.8],
          [158, 88, 1.5],
        ]
          .map(([x, y, q]) => star(x, y, q))
          .join(''),
        '#f3dc98',
        0.7
      ) +
      slab(0, 100, 200, 14, '#2a3861') +
      BOARDS +
      // the far posts and headboards, the mattresses
      slab(22, 34, 5, 80, '#7a4f29', 1) +
      slab(139, 34, 5, 80, '#7a4f29', 1) +
      slab(24, 42, 6, 24, '#a4713f', 1) +
      slab(24, 86, 6, 24, '#a4713f', 1) +
      slab(26, 58, 116, 9, '#efe4cd', 3) +
      slab(26, 101, 116, 8, '#efe4cd', 3) +
      put(PILLOW, 28, 58, 1) +
      put(PILLOW, 28, 101, 1) +
      put(PILLOW, 60, 101, 1) +
      // a chest of drawers with a jar of fireflies, and slippers
      slab(154, 88, 34, 25, '#a4713f', 1.5) +
      slab(156.5, 91, 29, 9, '#8a5a30', 1) +
      slab(156.5, 102, 29, 9, '#8a5a30', 1) +
      area(ring(171, 95.5, 1.2) + ring(171, 106.5, 1.2), '#f0cd7c') +
      slab(151, 85.5, 40, 3.5, '#bd8a50', 1),
    lit: lamplight(166, 78, 46) + lamplight(60, 40, 60, 0.35),
    moves: [
      ...[
        [48, 56, COATS.fawn, 0],
        [47, 99, COATS.grey, 1.6],
        [78, 99, COATS.cream, 2.9],
      ].map(([x, y, coat, d]) =>
        // (one of them, breathing; `d`: how many seconds ahead of the others)
        part('bz-doze', [x - 24, y - 40, 48, 44], put(kit(coat), x, y, 0.86), { '--delay': `${-d}s` }, [x, y])
      ),
      // the quilts over them, with the near side of the bunk
      part(
        'bz-doze',
        [20, 42, 130, 26],
        put(quilt(36, 114, ['#c9566a', '#e8b34d', '#4f8f8b', '#7f6bb0']), 26, 58, 1),
        {},
        [90, 68]
      ),
      part(
        'bz-doze',
        [20, 86, 130, 26],
        put(quilt(64, 114, ['#4f8f8b', '#e88a5a', '#e8c86a', '#5b78b8']), 26, 101, 1),
        { '--delay': '-1.6s' },
        [110, 112]
      ),
      part(
        '',
        [18, 30, 134, 86],
        slab(20, 65, 124, 5, '#a4713f', 1) +
          slab(20, 107, 124, 5, '#a4713f', 1) +
          slab(18, 32, 6, 82, '#b98149', 1.5) +
          slab(141, 32, 6, 82, '#b98149', 1.5) +
          disc(21, 32, 3.8, '#d19a5c') +
          disc(144, 32, 3.8, '#d19a5c') +
          line(
            'M126 44V113M136 44V113M126 56H136M126 68H136M126 80H136M126 92H136M126 104H136',
            '#d19a5c',
            2.4
          )
      ),
      part(
        'bz-swing',
        [144, 7, 36, 46],
        line('M162 8V23M150 25H174M150 25V35M162 25V41M174 25V33M150 25Q162 21 174 25', '#d9c48f', 0.7) +
          area(star(150, 38, 4) + star(174, 36, 3.6), '#ffdf8a') +
          area(
            'M165 40C161 41 159 45 161 48.5C163 51.5 167 51.5 169 49.5C165 49.5 163 46.5 163.5 44C164 42 164.5 41 165 40Z',
            '#ffdf8a'
          ),
        { '--turn': '5deg', '--d': '4.5s' },
        [162, 8]
      ),
      part(
        '',
        [160, 66, 22, 22],
        slab(164, 69, 14, 17, '#dff0ea', 3, 0.3) +
          slab(165, 66.5, 12, 3.5, '#8a5a30', 1) +
          line('M167 72V82', '#fff', 1, 0.6)
      ),
      part('bz-glimmer', [164, 70, 14, 15], area(ring(168, 76, 1.1) + ring(174, 80, 1.2), '#f4ffb0'), {
        '--d': '2.6s',
      }),
      part('bz-glimmer', [164, 70, 14, 15], area(ring(173, 74, 1.1) + ring(169, 82, 1.2), '#f4ffb0'), {
        '--d': '3.4s',
        '--delay': '-1.3s',
      }),
    ],
  },
  // a mouse at the stove, on tiptoe
  kitchen: {
    art:
      slab(0, 0, 200, 124, '#8a5a3c') +
      line(tiling(58, 113, 12, 9, true), '#5f3a24', 0.8, 0.8) +
      slab(0, 55, 200, 3, '#b98149') +
      BOARDS +
      // shelves of jam
      [
        [
          24,
          [
            ['#b8323a', '#f0cfcf'],
            ['#e08a2c', '#cfe0e8'],
            ['#6b3f8a', '#f3dfa8'],
            ['#7c9a35', '#f0cfcf'],
          ],
        ],
        [
          47,
          [
            ['#e8b13c', '#cfe0c0'],
            ['#b8323a', '#f3dfa8'],
            ['#4a6b2c', '#cfe0e8'],
          ],
        ],
      ]
        .map(
          ([y, jars], j) =>
            slab(16, y + 8, 62, 3, '#7a4f29', 1) +
            slab(16, y + 8, 62, 1, '#c08c52', 1) +
            jars.map(([jam, cloth], i) => jar(25 + i * 14.5 + j * 3, y + 8, 11, 14, jam, cloth)).join('') +
            (j
              ? area('M64 55V46L77 50V55Z', '#f0c04a') +
                area('M64 46L77 50L70 44Z', '#ffe08a') +
                area(ring(68, 52, 1.2) + ring(73, 53, 0.9), '#c9922c')
              : '')
        )
        .join('') +
      // a table with a pie on it
      slab(12, 86, 52, 4, '#c08c52', 1) +
      line('M17 90V113M59 90V113', '#8a5f35', 3.6) +
      slab(14, 90, 48, 5, '#8a5f35') +
      area('M22 86L25 79H47L50 86Z', '#b9c4cc') +
      area('M22 79.5Q24 71 36 71Q48 71 50 79.5Q36 82 22 79.5Z', '#d9973f') +
      line('M27 77L33 72.5M33 78L40 72M40 78L46 74', '#f0c878', 1.5) +
      area('M53 86Q51 80 55.5 79.5Q60 80 58 86Z', '#c4473f') +
      line('M55.5 79.5V77', '#4a6b2c', 1) +
      // garlic and mushrooms on strings
      line('M92 4V30M104 4V24', '#d9c48f', 0.7) +
      [12, 19, 26]
        // one of the mushrooms on the string
        .map((y) =>
          area(
            `M88 ${y + 3}Q88 ${y - 1} 92 ${y - 3}Q96 ${y - 1} 96 ${y + 3}Q92 ${y + 6} 88 ${y + 3}Z`,
            '#f1e8da'
          )
        )
        .join('') +
      [10, 17, 24]
        .map(
          (y) =>
            area(`M99.5 ${y}Q100 ${y - 4} 104 ${y - 4}Q108 ${y - 4} 108.5 ${y}Z`, '#b8704a') +
            slab(102.8, y, 2.4, 3, '#efe0c4', 1)
        )
        .join('') +
      // the stove, its pipe, the crate she stands on
      slab(151, 0, 10, 70, '#3a3f47') +
      slab(149, 34, 14, 4, '#565d68', 1) +
      slab(151, 0, 2.6, 70, '#6a727e', 0, 0.7) +
      slab(130, 84, 56, 5, '#565d68', 1.5) +
      slab(133, 88, 50, 25, '#3a3f47', 1) +
      line('M136 113V117M180 113V117', '#2a2e35', 3) +
      slab(133, 88, 50, 2.5, '#6a727e', 0, 0.6) +
      slab(143, 93, 30, 14, '#1f2126', 2) +
      slab(145, 95, 26, 10, '#ff8a3a', 1.5) +
      area(
        'M146 105C146 99 149 100 150 96C153 99 153 101 155 99C157 97 158 97 158 95.5C162 99 161 101 163 100C166 98 169 102 170 105Z',
        '#ffd75e'
      ) +
      line('M149 95V105M154 95V105M159 95V105M164 95V105M169 95V105', '#1f2126', 1.2) +
      slab(98, 105, 26, 8, '#a87a48', 1) +
      line('M99 109H123M107 105V113M115 105V113', '#6b4726', 0.9) +
      // the pot's back rim (its front goes on over the spoon)
      disc(145, 70, 13, '#2a2e35', 2.6) +
      disc(145, 70.3, 11, '#d8642f', 1.9),
    lit: lamplight(158, 98, 40, 0.9) + lamplight(120, 34, 74, 0.55),
    moves: [
      part('bz-swish', [86, 74, 20, 18], put(COOK_TAIL, 100, 85, 1), { '--d': '3.2s' }, [100, 85]),
      part('', [92, 26, 44, 82], put(COOK, 111, 105, 1)),
      part('bz-stir', [108, 64, 40, 34], put(COOK_ARM, 113, 70, 1), { '--d': '2.4s' }, [113, 70]),
      part(
        '',
        [130, 66, 32, 20],
        area('M132 70.5Q132 85 139 85H151Q158 85 158 70.5Q145 75 132 70.5Z', '#4a515c') +
          area('M135 74Q136 82 140 84H144Q139 80 138 74.5Z', '#8a94a2', 0.7) +
          line('M131 73Q128 74 129 77M159 73Q162 74 161 77', '#4a515c', 1.6)
      ),
      // three wisps of steam, one after another
      ...[0, 1, 2].map((i) =>
        part(
          'bz-steam',
          [138 + i * 5, 46, 10, 22],
          line(
            `M${143 + i * 5} 66C${139 + i * 5} 60 ${147 + i * 5} 55 ${143 + i * 5} 48`,
            '#fff4e0',
            2.4,
            0.75
          ),
          { '--delay': `${-i * 1.1}s` }
        )
      ),
    ],
  },
  // the store: acorns to the ceiling, and the chipmunk who counts them
  store: {
    art:
      slab(0, 0, 200, 124, '#6e5228') +
      area(
        ring(40, 40, 3) + ring(70, 34, 2) + ring(128, 44, 2.6) + ring(160, 36, 2) + ring(104, 30, 1.6),
        '#5a421e'
      ) +
      EARTH_FLOOR +
      PROPS +
      acornHeap(seeded(5), 42, 118, 62, 46) +
      acornHeap(seeded(9), 156, 118, 44, 26) +
      // a basket of carrots, and one of berries on a crate
      [-9, 0, 9]
        .map((x) =>
          turned(
            put(CARROT_TOP, 157 + x * 0.8, 81, 1.25) + put(CARROT, 157 + x * 0.8, 80, 1.15),
            x * 1.5,
            157,
            96
          )
        )
        .join('') +
      area('M143 86H171L167 104H147Z', '#b98149') +
      line('M144 91H170M145.5 96H168.5M147 101H167M150 86L152 104M157 86V104M164 86L162 104', '#7a4f29', 1),
    lit: lamplight(98, 40, 84),
    moves: [
      part('bz-lamp', [88, 20, 20, 32], put(LANTERN, 98, 21, 1), { '--turn': '3deg', '--d': '5s' }, [98, 21]),
      part(
        'bz-bob bz-keeper',
        [72, 60, 56, 58],
        put(STOREKEEPER + STORE_ARMS, 99, 115, 1),
        { '--d': '2.8s' },
        [99, 115]
      ),
    ],
  },
  // bath night for the hedgehog
  bath: {
    art:
      slab(0, 0, 200, 124, '#2f6a70') +
      line(tiling(8, 113, 14, 14), '#4d8a8d', 0.9, 0.7) +
      slab(0, 62, 200, 6, '#d8c48c') +
      area(
        Array.from({ length: 15 }, (_, i) => `M${i * 14} 62L${i * 14 + 7} 68L${i * 14 + 14} 62Z`).join(''),
        '#c4614a'
      ) +
      slab(0, ROOM_FLOOR, 200, 12, '#c9b184') +
      line(
        'M20 113L14 124M50 113L46 124M80 113L78 124M110 113V124M140 113L143 124M170 113L176 124',
        '#8f7a4e',
        0.9
      ) +
      // a towel on its rail, a mirror, a shelf of soap
      line('M16 40H46', '#e8d6ae', 2) +
      area('M20 40H42V74H20Z', '#f3ead8') +
      area('M20 46H42V51H20ZM20 55H42V60H20Z', '#d9608a') +
      line('M21 74V77M25 74V77M29 74V77M33 74V77M37 74V77M41 74V77', '#f3ead8', 1.2) +
      disc(104, 36, 15, '#c9973f') +
      disc(104, 36, 12.5, '#a8d4dc') +
      line('M97 38L107 28M101 42L111 32', '#e6f7fa', 2, 0.7) +
      slab(150, 46, 34, 3, '#e8d6ae', 1) +
      slab(155, 34, 6, 12, '#d9608a', 1.5) +
      slab(156.5, 31, 3, 4, '#f3ead8') +
      slab(165, 39, 11, 7, '#f0c866', 3) +
      // the mat, the tub's far edge and the pipe
      disc(104, 118, 52, '#e8967a', 4) +
      disc(104, 118, 45, '#f3ead8', 3, 0.5) +
      line('M160 113V66Q160 60 154 60H150V65', '#d9b25a', 3) +
      disc(104, 80, 48, '#d8ccb4', 4.6) +
      disc(104, 80.5, 44, '#7fc4cf', 3.5),
    lit: lamplight(60, 20, 70, 0.7),
    moves: [
      part(
        'bz-bob',
        [80, 36, 48, 42],
        put(BATHER, 104, 73, 1.02) +
          area('M92 73H116V84H92Z', '#f1d3a6') +
          put(
            area(LATHER, '#fbfeff') +
              area(ring(-6, -17, 2.4) + ring(3, -21, 2.8) + ring(7, -16, 1.8), '#d6eef4'),
            104,
            73,
            1.02
          ),
        { '--d': '4s' },
        [104, 81]
      ),
      part(
        'bz-bob',
        [124, 62, 22, 20],
        put(
          area('M-8-1C-10-6-7-8-4-6C-4-13 5-13 5-7C9-7 10-3 7 0Z', '#ffcf3f') +
            area('M4.5-9L9.5-8.5L5-6.5Z', '#ef7a30') +
            eye(1.5, -9, 0.9),
          135,
          80,
          1
        ),
        { '--d': '3.1s', '--delay': '-1s' },
        [135, 80]
      ),
      part(
        '',
        [52, 72, 104, 46],
        // foam along the water, the tub in front of him, its feet
        area(
          'M60 82C56 78 62 74 66 77C68 73 75 73 77 77C80 73 87 74 88 78C92 75 97 77 98 79C102 76 109 76 111 79C115 75 121 76 122 79C126 76 132 77 133 80C138 77 145 78 147 82Q104 90 60 82Z',
          '#f4fdff'
        ) +
          area('M55 80Q104 92 153 80C153 98 143 108 126 109H82C65 108 55 98 55 80Z', '#f6eedd') +
          area('M126 109C143 108 153 98 153 80Q148 82 142 83C142 98 134 107 118 109Z', '#d3c3a4') +
          line('M54 80Q104 92 154 80', '#fffaf0', 3) +
          line('M63 90Q66 100 76 104', '#fff', 2, 0.8) +
          area(
            'M72 107Q66 108 66 114H74Q74 111 80 109ZM136 107Q142 108 142 114H134Q134 111 128 109Z',
            '#d9b25a'
          )
      ),
      // soap bubbles: where each comes up, when, how big it is, and how long it takes
      ...[
        [76, 0, 1, 5],
        [120, -2.2, 0.7, 4.4],
        [140, -3.4, 0.85, 5.6],
        [92, -1.3, 0.55, 4],
      ].map(([x, d, q, secs]) =>
        part('bz-bubble', [x - 6, 66, 12, 12], put(BUBBLE, x, 72, q), {
          '--d': `${secs}s`,
          '--delay': `${d}s`,
          '--dx': `${(x % 3) * 6 - 6}px`,
        })
      ),
    ],
  },
  // an evening's music: a mole at the piano, two mice singing
  music: {
    art:
      slab(0, 0, 200, 124, '#6a3a5e') +
      line(Array.from({ length: 14 }, (_, i) => `M${i * 15 + 3} 0V113`).join(''), '#7d4a70', 5, 0.75) +
      slab(0, 90, 200, 24, '#4a2a3f') +
      slab(0, 88, 200, 3, '#c9973f') +
      BOARDS +
      // bunting
      line('M14 34Q58 50 100 28Q144 50 188 34', '#f3dc98', 0.9) +
      [
        [30, 39, 6],
        [47, 41.5, 2],
        [64, 40, -4],
        [81, 35.5, -12],
        [119, 35.5, 12],
        [136, 40, 4],
        [153, 41.5, -2],
        [170, 39, -6],
      ]
        // a little flag of the bunting
        .map(([x, y, a], i) =>
          turned(
            area(
              `M${x - 5} ${y}H${x + 5}L${x} ${y + 10}Z`,
              ['#d9604a', '#e8b34d', '#5fa39c', '#d98ab0'][i % 4]
            ),
            a,
            x,
            y
          )
        )
        .join('') +
      // the rug, the piano: its side, the keys, the music on it
      disc(96, 118, 62, '#3f6f7a', 4.6) +
      disc(96, 118, 53, '#e8b34d', 3.7) +
      disc(96, 118, 47, '#3f6f7a', 3.1) +
      area('M122 113V62Q122 58 126 58H178Q182 58 182 62V113Z', '#7a4524') +
      slab(119, 55, 66, 5, '#a4643a', 1.5) +
      slab(126, 63, 52, 18, '#5e3318', 1.5) +
      area('M108 82H124V92H112Q108 92 108 88Z', '#a4643a') +
      slab(107, 79.5, 18, 4, '#fff6e2', 0.8) +
      line('M110 79.5V81.7M113 79.5V81.7M118 79.5V81.7M121 79.5V81.7', '#2a1a16', 1.3) +
      slab(111, 92, 4, 21, '#7a4524') +
      slab(126, 98, 50, 3, '#5e3318', 1) +
      turned(
        slab(112, 62, 15, 15, '#fff6e2', 0.6) + line('M114 66H125M114 69H125M114 72H125', '#8a6a4a', 0.6),
        8,
        119,
        70
      ) +
      line('M150 63V81M138 70Q150 66 162 70', '#8a4f2a', 1, 0.8) +
      // the stool
      slab(74, 92, 26, 4.5, '#c4473f', 2) +
      line('M79 96L76 113M95 96L98 113', '#7a4524', 2.6) +
      // a stand of candles
      line('M30 113V56M18 58Q18 68 30 68Q42 68 42 58', '#c9973f', 2.2) +
      area('M22 114Q22 109 30 109Q38 109 38 114Z', '#c9973f') +
      slab(15.7, 46, 4.6, 11, '#fff4dc', 0.8) +
      slab(27.7, 42, 4.6, 13, '#fff4dc', 0.8) +
      slab(39.7, 46, 4.6, 11, '#fff4dc', 0.8),
    lit:
      lamplight(30, 42, 66) +
      [
        [18, 45],
        [30, 41],
        [42, 45],
      ]
        .map(
          // a candle's flame, and the lighter part inside it
          ([x, y]) =>
            area(
              `M${x} ${y - 9}C${x + 3} ${y - 5} ${x + 2.6} ${y} ${x} ${y}C${x - 2.6} ${y} ${x - 3} ${y - 5} ${x} ${y - 9}Z`,
              '#ffd367'
            ) +
            area(
              `M${x} ${y - 6}C${x + 1.5} ${y - 3} ${x + 1.3} ${y} ${x} ${y}C${x - 1.3} ${y} ${x - 1.5} ${y - 3} ${x} ${y - 6}Z`,
              '#fffbe6'
            )
        )
        .join(''),
    moves: [
      // (her far hand, a little later than the near one)
      part(
        'bz-tap',
        [88, 66, 28, 20],
        put(pianistArm('#a93a33', '#7d2822'), 93, 72.5, 0.98),
        { '--d': '0.6s', '--delay': '-0.6s' },
        [93, 72.5]
      ),
      part(
        'bz-nod',
        [68, 34, 42, 60],
        put(PIANIST, 87, 93, 0.98),
        { '--d': '2.4s', '--turn': '2deg' },
        [87, 93]
      ),
      part(
        'bz-tap',
        [84, 68, 28, 20],
        put(pianistArm('#d4564c', '#93302b'), 89, 74, 0.98),
        { '--d': '0.6s' },
        [89, 74]
      ),
      part(
        'bz-bob',
        [130, 28, 22, 28],
        put(singer('#c9b09a', '#a5846f', '#5fa39c'), 141, 55, 1),
        { '--d': '1.2s' },
        [141, 55]
      ),
      part(
        'bz-bob',
        [152, 30, 22, 26],
        put(singer('#b9b4c0', '#8d8791', '#e8b34d'), 163, 55, 0.88),
        { '--d': '1.2s', '--delay': '-0.6s' },
        [163, 55]
      ),
      ...[
        [113, 45, NOTE, 0, 1.1],
        [122, 34, NOTES, -1.5, 1],
        [150, 26, NOTE, -2.7, 1],
      ].map(([x, y, g, d, q]) =>
        part('bz-note', [x - 9, y - 11, 18, 20], put(g, x, y, q), { '--d': '4.2s', '--delay': `${d}s` })
      ),
    ],
  },
  // the moles' new tunnel
  dig: {
    art:
      slab(0, 0, 200, 124, '#5f4722') +
      // rough earth ahead of the pick, with stones and gems in it
      area('M200 0V124H150C158 112 148 100 156 88C164 74 150 62 158 48C164 36 152 22 160 0Z', '#80642f') +
      area('M200 0V124H163C170 112 160 100 168 88C176 74 162 62 170 48C176 36 164 22 172 0Z', '#96773c') +
      area('M176 34L183 30L188 36L184 43L177 41ZM178 84L186 80L191 87L185 94L179 91Z', '#8d8474') +
      area('M176 34L183 30L182 36L177 41ZM178 84L186 80L184 87L179 91Z', '#b3a994') +
      area('M170 60L175 55L180 60L175 67Z', '#6fd6d0') +
      area('M170 60L175 55V67Z', '#b7f3ea') +
      area('M186 60L190 56L194 60L190 66Z', '#f08aa8') +
      area('M186 60L190 56V66Z', '#ffc4d3') +
      area('M164 100L168 96L172 100L168 106Z', '#ffd35e') +
      area('M164 100L168 96V106Z', '#fff0b0') +
      EARTH_FLOOR +
      slab(30, 18, 9, 96, '#7d5530', 1) +
      slab(30, 18, 2.6, 96, '#a87a48', 1) +
      slab(132, 18, 9, 96, '#7d5530', 1) +
      slab(132, 18, 2.6, 96, '#a87a48', 1) +
      slab(4, 10, 146, 10, '#8f6438', 1) +
      slab(4, 10, 146, 2.6, '#bd8d55', 1) +
      line('M39 36L56 20M132 36L115 20', '#7d5530', 5) +
      // the rails, and a barrow full of finds
      line('M0 118H150', '#6a727e', 2) +
      line(
        'M12 115V122M30 115V122M48 115V122M66 115V122M84 115V122M102 115V122M120 115V122M138 115V122',
        '#5b3b1d',
        3.4
      ) +
      area('M24 92L31 82L40 86L47 78L57 85L64 81L70 92Z', '#80642f') +
      area('M38 86L43 80L48 86L43 92Z', '#6fd6d0') +
      area('M38 86L43 80V92Z', '#b7f3ea') +
      area('M53 87L57 82L61 87L57 92Z', '#ffd35e') +
      area('M53 87L57 82V92Z', '#fff0b0') +
      area('M20 90H74L66 107H30Z', '#4f7f8a') +
      area('M20 90H74L72.8 93H21.5Z', '#7fb0c0') +
      line('M66 104L84 92M30 104L24 114M60 106L62 114', '#8a5f35', 3) +
      disc(38, 112, 6.5, '#3a3f47') +
      disc(38, 112, 2.6, '#8a94a2'),
    lit: lamplight(86, 44, 66) + lamplight(150, 70, 52, 0.8),
    moves: [
      part(
        'bz-lamp',
        [76, 18, 20, 32],
        put(LANTERN, 86, 19, 1),
        { '--turn': '4deg', '--d': '4.4s' },
        [86, 19]
      ),
      part('', [106, 54, 48, 62], put(MINER, 126, 115, 1.08)),
      part('bz-dig', [120, 52, 48, 50], put(MINER_ARM, 128, 90, 1.08), { '--d': '1.8s' }, [128, 90]),
      // crumbs of earth that fly off at every stroke of the pickaxe
      ...[
        ['M0-1.5L1.6 0L0 1.7L-1.5 .2Z', 9, -14, 0],
        ['M0-1.2L1.3 .3L-.3 1.3L-1.4 0Z', -4, -19, 0.06],
        ['M0-1.3L1.4 0L0 1.4L-1.2 .1Z', -12, -11, 0.1],
      ].map(([d, dx, dy, t]) =>
        part('bz-crumb', [163, 88, 6, 6], put(area(d, '#c09a55'), 166, 91, 1.3), {
          '--d': '1.8s',
          '--dx': `${dx * 7}%`,
          '--dy': `${dy * 9}%`,
          '--delay': `${t}s`,
        })
      ),
    ],
  },
  // the post office: a letter for everyone under the hill
  post: {
    art:
      slab(0, 0, 200, 124, '#4d6076') +
      area(
        Array.from({ length: 40 }, (_, i) =>
          ring(10 + (i % 10) * 20 + (Math.floor(i / 10) % 2) * 10, 16 + Math.floor(i / 10) * 20, 1.5)
        ).join(''),
        '#66798f'
      ) +
      slab(0, 92, 200, 22, '#3a4a5c') +
      slab(0, 90, 200, 2.6, '#a4713f') +
      BOARDS +
      // the pigeonholes
      slab(12, 18, 78, 78, '#7a4f29', 2) +
      Array.from({ length: 20 }, (_, i) => {
        // one pigeonhole: empty, or with a letter in it that has its stamp on
        const [x, y] = [15 + (i % 5) * 14.7, 21 + Math.floor(i / 5) * 18.5];
        const full = [1, 0, 1, 1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1][i];
        return (
          slab(x, y, 13, 16.5, '#3f2813', 0.8) +
          (full
            ? turned(
                slab(x + 1.5, y + 6, 10, 9.5, ['#fff6e2', '#f0d9b0', '#cfe3ee'][i % 3], 0.6) +
                  slab(x + 8, y + 7.5, 2.2, 2.6, ['#d9484a', '#5f9a58', '#4f79ad'][(i * 2) % 3], 0.3),
                (i % 3) * 4 - 4,
                x + 6,
                y + 12
              )
            : '')
        );
      }).join('') +
      slab(10, 95, 82, 4.5, '#b98149', 1) +
      slab(14, 99, 74, 14, '#7a4f29', 1) +
      line('M39 99V113M63 99V113', '#5b381a', 1) +
      // parcels, a sack of letters
      slab(150, 91, 30, 22, '#c9995c', 1) +
      line('M165 91V113M150 102H180', '#d9484a', 1.6) +
      slab(155, 76, 21, 15, '#a9774a', 1) +
      line('M165.5 76V91M155 83.5H176', '#f3dc98', 1.3) +
      area('M165.5 76C160 70 158 76 165.5 76C173 76 171 70 165.5 76Z', '#f3dc98') +
      // a clock
      disc(122, 30, 13, '#c9973f') +
      disc(122, 30, 10.8, '#fff6e2') +
      line('M122 30V22.5M122 30L128 33', '#2b3f58', 1.5) +
      area([0, 90, 180, 270].map((a) => ring(...go(122, 30, a, 8.8), 0.7)).join(''), '#2b3f58'),
    lit: lamplight(106, 30, 80, 0.8),
    moves: [
      part('', [96, 54, 50, 62], put(POSTMAN, 118, 114, 1.05)),
      part('bz-sort', [86, 74, 40, 34], put(POSTMAN_ARM, 119, 90, 1.05), { '--d': '3.6s' }, [119, 90]),
    ],
  },
  // the toad's mushroom beds
  farm: {
    art:
      slab(0, 0, 200, 124, '#57431f') +
      area(
        ring(36, 30, 2.6) + ring(74, 22, 1.8) + ring(166, 30, 2.2) + ring(14, 66, 2.2) + ring(186, 58, 2),
        '#463517'
      ) +
      EARTH_FLOOR +
      // two shelves of beds along the back, and one in front
      slab(108, 58, 84, 9, '#7a4f29', 1) +
      slab(108, 58, 84, 3, '#3a2a12') +
      slab(116, 67, 4, 46, '#6b4524') +
      slab(180, 67, 4, 46, '#6b4524') +
      mushroom(120, 59, 17, 17, '#d9604a', '#fff0dc') +
      mushroom(138, 59, 12, 13, '#e8a04a', '#fff0dc') +
      mushroom(154, 59, 19, 18, '#c9527a', '#ffe2ea') +
      mushroom(174, 59, 14, 15, '#d9604a', '#fff0dc') +
      slab(96, 98, 98, 16, '#8a5f35', 1.5) +
      slab(96, 98, 98, 4, '#3a2a12') +
      line('M120 102V114M145 102V114M170 102V114', '#5b3b1d', 1) +
      mushroom(112, 99, 22, 22, '#d9604a', '#fff0dc') +
      mushroom(131, 99, 13, 13, '#c9527a', '#ffe2ea') +
      mushroom(149, 99, 25, 24, '#e8a04a', '#fff0dc') +
      mushroom(170, 99, 15, 15, '#c9527a', '#ffe2ea') +
      mushroom(185, 99, 20, 18, '#d9604a', '#fff0dc') +
      // his barrow of picked ones
      area('M10 100H42L37 113H16Z', '#a87a48') +
      line('M12 104H40M14 108.5H38', '#7a4f29', 1) +
      [
        [16, 100],
        [26, 99],
        [35, 100],
      ]
        .map(([x, y], i) => mushroom(x, y, 12, 13, ['#e8a04a', '#d9604a', '#c9527a'][i], '#fff0dc'))
        .join(''),
    lit: lamplight(60, 26, 60) + lamplight(150, 34, 62, 0.9),
    moves: [
      part(
        'bz-lamp',
        [140, 6, 20, 32],
        put(LANTERN, 150, 6, 0.9),
        { '--turn': '3deg', '--d': '5.2s' },
        [150, 6]
      ),
      part(
        'bz-lamp',
        [50, 8, 20, 32],
        put(LANTERN, 60, 9, 0.9),
        { '--turn': '3deg', '--d': '4.6s', '--delay': '-2s' },
        [60, 9]
      ),
      part('', [40, 48, 48, 68], put(GARDENER, 64, 114, 1.04)),
      part('bz-pour', [68, 62, 46, 48], put(WATERING, 76.5, 93.2, 0.86), { '--d': '3.4s' }, [76.5, 93.2]),
      // drops from the watering can, one after another
      ...[0, 1, 2, 3].map((i) =>
        part(
          'bz-drop',
          [104 + (i % 2) * 3, 93, 4, 6],
          put(area('M0-2C1.3 0 1 2 0 2C-1 2-1.3 0 0-2Z', '#a5e2f0'), 106 + (i % 2) * 3, 96, 1),
          { '--d': '3.4s', '--delay': `${fx(i * 0.18)}s` }
        )
      ),
    ],
  },
};

/** A ladybird, walking right, 12 across, its feet at y = 0. */
const LADYBIRD =
  line('M-3-1L-4 .5M0-1V.6M3-1L4 .5', '#1c1210', 0.8) +
  area('M-5.5-1C-6-7-2-8.5 0-8.5C3-8.5 5.5-6 5-1Z', '#d9402f') +
  area('M5-1C5.5-4 5-6 3.6-7C6-7 8-4.5 7.5-1.5Z', '#241814') +
  area(ring(-2.6, -5, 1) + ring(0.8, -3, 1) + ring(1, -6.5, 0.9), '#241814') +
  line('M-1-8.3Q-1.5-4-1-1', '#8f2318', 0.5) +
  disc(6, -4.5, 0.6, '#fff') +
  line('M6.5-6Q7.5-8 9-7.8M7.3-5Q9-6 10-5', '#241814', 0.5);

// ---------- the nooks: small rooms, 84 x 84 ----------
const NOOKS = {
  // the dormouse, asleep until spring
  dormouse: {
    art:
      slab(0, 0, 84, 84, '#5a4a7a') +
      area(
        [
          [14, 34, 1.3],
          [28, 18, 1.7],
          [54, 14, 1.3],
          [70, 32, 1.6],
          [62, 46, 1.2],
          [20, 50, 1.3],
        ]
          .map(([x, y, q]) => star(x, y, q))
          .join(''),
        '#f3dc98',
        0.7
      ) +
      slab(0, NOOK_FLOOR, 84, 10, '#8a5f35') +
      slab(0, NOOK_FLOOR, 84, 1.5, '#c08c52') +
      disc(42, 78, 34, '#4a3a68', 3) +
      put(NEST, 42, 71, 1.15),
    lit: lamplight(60, 27, 42, 0.9),
    moves: [
      part(
        'bz-lamp',
        [51, 5, 18, 28],
        put(LANTERN, 60, 6, 0.85),
        { '--turn': '4deg', '--d': '5.4s' },
        [60, 6]
      ),
      part('bz-doze', [14, 40, 56, 36], put(DORMOUSE, 42, 71, 1.15), {}, [42, 74]),
      part(
        '',
        [6, 64, 72, 14],
        put(
          area('M-25-6C-22 3-10 5 0 5C10 5 22 3 25-6C16-1-16-1-25-6Z', '#7f9040') +
            line('M-20-3L-14 2M-8 0L-6 4M6 1L3 4M20-3L13 2', '#a3b356', 1.6),
          42,
          71,
          1.15
        )
      ),
    ],
  },
  // the ants' larder
  larder: {
    art:
      slab(0, 0, 84, 84, '#63491f') +
      area(ring(16, 34, 2) + ring(66, 28, 2.4) + ring(38, 16, 1.6), '#4f3916') +
      slab(0, NOOK_FLOOR, 84, 10, '#7c5d30') +
      slab(0, NOOK_FLOOR, 84, 1.5, '#a9834a') +
      // a strawberry, a slice of cheese, crumbs
      area('M30 70C20 58 22 44 34 42C46 40 54 50 48 62C44 72 36 76 30 70Z', '#d9384a') +
      area('M48 62C44 72 36 76 30 70C34 72 44 66 47 50C50 54 50 58 48 62Z', '#a82438', 0.7) +
      area('M30 44C26 38 32 38 34 41C34 35 40 36 38.5 41C43 37 47 41 42 44Q36 47 30 44Z', '#6f9a3a') +
      area(
        [
          [30, 52],
          [38, 50],
          [34, 58],
          [42, 57],
          [31, 64],
          [39, 65],
        ]
          .map(
            ([x, y]) =>
              `M${x} ${y}C${x + 1} ${y + 1} ${x + 1} ${y + 2.5} ${x} ${y + 2.5}C${x - 1} ${y + 2.5} ${x - 1} ${y + 1} ${x} ${y}Z`
          )
          .join(''),
        '#ffd98a'
      ) +
      area('M54 75V64L74 70V75Z', '#f0c04a') +
      area('M54 64L74 70L66 62Z', '#ffe08a') +
      area(ring(59, 71, 1.4) + ring(66, 72, 1), '#c9922c') +
      area(ring(16, 73, 1.5) + ring(20, 74, 1) + ring(12, 74, 1.1), '#e8c98a') +
      copies(ANTS, [
        [18, 67, 1.05, 0],
        [62, 61.5, 1, 0],
        [27, 45, 1, -62],
      ]),
    lit: lamplight(42, 30, 40, 0.5),
    moves: [
      part('bz-pace', [0, 64, 22, 12], copies(ANTS, [[10, 75, 1.15, 0]]), { '--dx': '245%', '--d': '7s' }),
    ],
  },
  // a shelf of glow-worm jars, to read by
  lights: {
    art:
      slab(0, 0, 84, 84, '#2f5a5c') +
      line(tiling(20, 75, 12, 11, true).replaceAll('H200', 'H84'), '#3f7274', 0.8, 0.8) +
      slab(0, NOOK_FLOOR, 84, 10, '#8a5f35') +
      slab(0, NOOK_FLOOR, 84, 1.5, '#c08c52') +
      slab(12, 46, 60, 3.5, '#a4713f', 1) +
      line('M18 49.5V54M66 49.5V54', '#7b5028', 2) +
      books(seeded(7), 50, 46, 16, 15) +
      books(seeded(12), 14, NOOK_FLOOR, 20, 17) +
      slab(44, 63, 26, 12, '#a4713f', 1) +
      slab(42, 60.5, 30, 3.5, '#bd8a50', 1),
    lit: lamplight(26, 34, 34, 0.9) + lamplight(57, 50, 26, 0.7),
    moves: [
      part(
        '',
        [16, 24, 34, 38],
        slab(18, 28, 16, 18, '#dff0ea', 3.5, 0.3) +
          slab(19.5, 25, 13, 3.6, '#8a5a30', 1) +
          line('M21 31V41', '#fff', 1.1, 0.6)
      ),
      part(
        '',
        [48, 42, 20, 20],
        slab(50, 46, 13, 14.5, '#dff0ea', 3, 0.3) +
          slab(51, 43.5, 11, 3.2, '#8a5a30', 1) +
          line('M52.5 49V57', '#fff', 1, 0.6)
      ),
      part(
        'bz-glimmer',
        [18, 28, 16, 18],
        area(ring(23, 34, 1.4) + ring(29, 39, 1.5) + ring(25, 42.5, 1.2), '#f4ffb0'),
        { '--d': '2.8s' }
      ),
      part('bz-glimmer', [18, 28, 16, 18], area(ring(29, 32.5, 1.3) + ring(22, 39, 1.2), '#f4ffb0'), {
        '--d': '3.6s',
        '--delay': '-1.4s',
      }),
      part(
        'bz-glimmer',
        [50, 46, 13, 15],
        area(ring(54, 51, 1.3) + ring(59, 55, 1.4) + ring(55, 57, 1.1), '#f4ffb0'),
        { '--d': '3.1s', '--delay': '-0.8s' }
      ),
    ],
  },
  // the front hall: boots, coats and an umbrella
  hall: {
    art:
      slab(0, 0, 84, 84, '#8a5a3c') +
      line(Array.from({ length: 7 }, (_, i) => `M${i * 13 + 4} 0V75`).join(''), '#9c6a49', 3.6, 0.7) +
      slab(0, 58, 84, 18, '#5e3b1f') +
      slab(0, 56, 84, 2.5, '#b98149') +
      slab(0, NOOK_FLOOR, 84, 10, '#c9b184') +
      slab(0, NOOK_FLOOR, 84, 1.5, '#e8d6ae') +
      slab(12, 25, 50, 3, '#5e3b1f', 1) +
      area(ring(18, 27, 1.6) + ring(37, 27, 1.6) + ring(56, 27, 1.6), '#d9b25a') +
      // a yellow mackintosh, a green scarf, a red cap
      area('M18 27C14 28 11 33 10 54H28C27 33 23 28 18 27Z', '#e8b23f') +
      line('M19 31V54', '#b9862a', 0.9) +
      area('M12 38L8 48L12 49L14 40ZM26 38L29 47L26 49L23 40Z', '#d19c30') +
      area('M35 27H40L43 50H37L37.5 33L35 55H29Z', '#6f9a3a') +
      area(
        'M31 42L36.2 43L35.8 46L30.6 45ZM30.2 48.5L35.6 49.5L35.2 52L29.7 51ZM37.6 41H42L42.4 44H37.4Z',
        '#e8d98a'
      ) +
      line('M29.5 55.5V58M32 55.5V58M34.5 55.5V58M37.5 50.5V53M40 50.5V53M42.5 50.5V53', '#6f9a3a', 1) +
      area('M49 34Q49 26 56 26Q63 26 63 34Z', '#c4473f') +
      area('M48 33H66Q65 36 60 35.5H48Z', '#8f2f2a') +
      // boots, and an umbrella in its pot
      [17, 30]
        .map(
          (x) =>
            area(`M${x} 75V61H${x + 7}V70Q${x + 12} 70 ${x + 12} 75Z`, '#4f7f8a') +
            slab(x - 0.5, 60, 8, 3, '#7fb0c0', 1) +
            line(`M${x} 74.5H${x + 12}`, '#2f5560', 1.2)
        )
        .join('') +
      area('M60 75L58 58H74L72 75Z', '#5f8fa0') +
      line('M58.5 62H73.5', '#a9d0da', 1.4) +
      line('M64 58L60 36Q59.5 31 64 31.5', '#7b5028', 1.8) +
      area('M64 59L59.5 44Q64 40 68 43L69 59Z', '#a9527c'),
    lit: lamplight(42, 18, 46, 0.75),
    moves: [],
  },
  // two ladybirds at tea
  tea: {
    art:
      slab(0, 0, 84, 84, '#6c7f3e') +
      area(
        Array.from({ length: 24 }, (_, i) =>
          ring(8 + (i % 6) * 14 + (Math.floor(i / 6) % 2) * 7, 14 + Math.floor(i / 6) * 14, 1.7)
        ).join(''),
        '#86994f'
      ) +
      slab(0, NOOK_FLOOR, 84, 10, '#8a5f35') +
      slab(0, NOOK_FLOOR, 84, 1.5, '#c08c52') +
      // a toadstool for a table, a pot and two cups
      mushroom(42, 76, 26, 42, '#d9604a', '#fff0dc') +
      area('M36 53Q34 45 42 45Q50 45 48 53Z', '#5fa39c') +
      area('M48 48L53 45L52 47L48.5 51.5Z', '#5fa39c') +
      line('M36 47Q32 48 35.5 52', '#5fa39c', 1.3) +
      disc(42, 44.5, 1.2, '#f3dc98') +
      area(
        'M24.5 53.5Q24.5 58.5 28.5 58.5Q32.5 58.5 32.5 53.5ZM52 53.5Q52 58.5 56 58.5Q60 58.5 60 53.5Z',
        '#8fc4e0'
      ) +
      line('M24.5 53.5H32.5M52 53.5H60', '#e6f5fb', 0.9) +
      mushroom(13, 76, 11, 13, '#e8a04a', '#fff0dc') +
      mushroom(71, 76, 11, 13, '#e8a04a', '#fff0dc'),
    lit: lamplight(42, 22, 46, 0.9),
    moves: [
      part(
        'bz-lamp',
        [33, 3, 18, 26],
        put(LANTERN, 42, 4, 0.75),
        { '--turn': '4deg', '--d': '4.8s' },
        [42, 4]
      ),
      part('bz-bob', [2, 50, 24, 18], put(LADYBIRD, 13, 66, 1.15), { '--d': '2.6s' }, [13, 66]),
      part(
        'bz-bob',
        [59, 50, 24, 18],
        put(LADYBIRD, 71, 66, -1.15, 1.15),
        { '--d': '2.6s', '--delay': '-1.3s' },
        [71, 66]
      ),
      part('bz-steam', [38, 30, 8, 14], line('M42 43C39.5 40 44.5 37 42 33', '#fff4e0', 1.8, 0.7)),
    ],
  },
};

// ---------- what lies in the earth between the rooms, each about (0, 0), 60 or so across ----------
/** An ammonite, `q` from its middle to its rim: ribs across a coil that winds in to nothing. */
function ammonite(q) {
  const TURNS = 3;
  /** How far out the coil's edge is, `t` turns from its mouth. */
  const out = (t) => q * 0.42 ** t;
  let [coil, ribs] = ['', ''];
  for (let i = 0; i <= TURNS * 24; i++) {
    const [x, y] = go(0, 0, 100 - i * 15, out(i / 24));
    coil += `${i ? 'L' : 'M'}${fx(x)} ${fx(y)}`;
    if (i % 2 || i > TURNS * 20) continue;
    const [a, b] = [
      go(0, 0, 100 - i * 15, out(i / 24) * 0.96),
      go(0, 0, 106 - i * 15, out(i / 24 + 1) * 1.1),
    ];
    ribs += `M${fx(a[0])} ${fx(a[1])}L${fx(b[0])} ${fx(b[1])}`;
  }
  return (
    area(`${coil}Z`, '#b8a67e') +
    line(ribs, '#d9c9a0', q * 0.07) +
    line(coil, '#7c6b45', q * 0.06) +
    area(ring(0, 0, q * 0.08), '#7c6b45')
  );
}
const FINDS = [
  // an ammonite, and shells
  ammonite(23) +
    put(
      area('M-34 20C-38 14-30 10-26 14C-22 10-16 14-20 20Q-27 26-34 20Z', '#a3916a') +
        line('M-27 23V15M-31 21L-29 14M-23 21L-25 14', '#7c6b45', 0.9),
      -7,
      0,
      1
    ),
  // a teapot with a chip in it, a key, a coin
  area('M-20 12C-26-2-18-14-4-14C10-14 17-2 11 12Q-4 17-20 12Z', '#7fa8b0') +
    area('M11-3C19-3 20-10 25-13L28-10C24-6 21 4 12 5Z', '#7fa8b0') +
    line('M-20-6C-30-10-32 4-21 6', '#7fa8b0', 3.6) +
    area('M-11-14Q-4-19 3-14Z', '#5f8892') +
    disc(-4, -18, 2.2, '#5f8892') +
    area('M-9-3C-12-8-6-10-5-6C-4-10 2-8-1-3L-5 1Z', '#d9c48f') +
    area('M8-10L12-15L15-9L11-5Z', '#54401d') +
    line('M22 14L36 21M33 19.5L31 24M36.5 21.5L34.5 25.5', '#c9973f', 2.2) +
    line(ring(18.5, 12, 4), '#c9973f', 2.2) +
    disc(-32, 18, 5, '#d9b25a') +
    disc(-32, 18, 3.3, '#f0cd7c'),
  // a boot that somebody lost, marbles
  area('M-14-20H2V-2C2 2 12 3 17 7C20 10 19 15 18 16H-14Z', '#7a4a2c') +
    area('M-15-21H3V-15H-15Z', '#9c6640') +
    slab(-15, 16, 34, 3.5, '#3a2413', 1) +
    line('M-4-10L3-12M-4-5L3-7M-3 0L4-2', '#d9c48f', 1.3) +
    disc(28, 14, 5, '#6fb0c0') +
    line('M25 12Q28 17 31 12', '#e8f6fa', 1.4) +
    disc(28 - 1.6, 12, 1.2, '#fff') +
    disc(36, 19, 3.6, '#d98ab0') +
    line('M34 18Q36 21 38 18', '#fff0f6', 1.1),
];

/**
 * A room (or nook) cut out of the earth: what's in it (`inside`), shaded at the corners, and the
 * edge all round. `shape`: its outline; `clip`: the id of the clip path of the same shape; `lit`:
 * light that goes over the shade.
 */
const chamber = (shape, clip, inside, lit = '') =>
  line(shape, '#1d1206', 11, 0.55) +
  line(shape, '#2a1b0a', 7) +
  `<g clip-path="url(#${clip})">${inside}${area(shape, 'url(#bz-corners)')}${lit}</g>` +
  line(shape, '#8f6f3c', 1.6, 0.9);

const ROOM_CLIPS = `<clipPath id="bz-room"><path d="${ROOM}"/></clipPath><clipPath id="bz-nook"><path d="${NOOK}"/></clipPath>`;

/** Everything that moves in a room (or nook) whose corner is at (x, y), `k` px to its unit; `flip`: a room turned round, left for right. */
const movesOf = ({ moves }, x, y, k, flip = false) =>
  moves
    // one moving part, at its place on the screen (mirrored, in a room that's turned round)
    .map(({ cls, box: [a, b, w, h], inner, vars, about }) =>
      sprite(
        cls || 'bz-still',
        x + (flip ? 200 - a - w : a) * k,
        y + b * k,
        w * k,
        h * k,
        `${a} ${b} ${w} ${h}`,
        flip ? put(inner, 2 * a + w, 0, -1, 1) : inner,
        {
          ...vars,
          ...(about && {
            'transform-origin': `${fx((flip ? a + w - about[0] : about[0] - a) * k)}px ${fx((about[1] - b) * k)}px`,
          }),
        }
      )
    )
    .join('');

// The rooms in the order they're handed out, from the top of the hill down (the store is always the
// last: it's where the tunnels end), and the same for the nooks.
const ROOM_ORDER = ['bunks', 'study', 'kitchen', 'music', 'bath', 'post', 'dig', 'farm'];
const NOOK_ORDER = ['dormouse', 'tea', 'lights', 'hall', 'larder'];

/**
 * Where everything under the hill goes, in a window of this shape and size. The rooms are in rows. A
 * tunnel runs down across the hill under each row but the last, one to the right, the next to the
 * left, and a shaft at the end of each leads past the next row to the one below. All sizes are in
 * `u`, the px to a unit of the drawings.
 */
function burrowPlan() {
  const { W, H, M, wide } = view();
  const sod = H * (wide ? 0.165 : 0.148); // where the grass is
  // a row: its rooms, then the ground down to its tunnel, the tunnel and how far that drops, and more ground
  const [ROW, LAST] = [172, 134];
  const [TOP, FOOT] = [15, 7];
  /** How tall `n` rows are together. */
  const tall = (n) => TOP + ROW * (n - 1) + LAST + FOOT;
  // as many rows as make a room about half the window wide on a phone, and a fifth or so on a big
  // screen, but never so many that nobody can tell who's in them
  const want = Math.max(0.85, M * (wide ? 0.0017 : 0.0028), Math.sqrt((W * (H - sod)) / 560000));
  let rows = Math.max(2, Math.round((H - sod) / (want * 172)));
  let u = (H - sod) / tall(rows);
  while (W / u < 336 && rows < 12) u = (H - sod) / tall(++rows); // (a narrow window: a room and a nook have to fit)
  const wideness = W / u;
  const SHAFT = 27;
  const shafts = [];
  const tunnels = [];
  const places = []; // [what, name, x, y] of each room, nook and find
  const nooks = [...NOOK_ORDER];
  const rooms = [...ROOM_ORDER];
  let finds = 0;
  for (let i = 0; i < rows; i++) {
    const side = i % 2 ? 1 : -1; // which side its shaft is on: left, then right
    const top = sod + (TOP + ROW * i) * u;
    const last = i === rows - 1;
    const sx = side < 0 ? 17 : wideness - 17;
    // as many as fit, rooms and nooks in turn, starting beside the shaft
    const list = [];
    let left = wideness - SHAFT - 9;
    let big = last || wideness > 520;
    while (left > 84) {
      if (big && left < 200 + 8) big = false;
      list.push(big ? 200 : 84);
      left -= (big ? 200 : 84) + 9;
      big = !big;
    }
    const gap = 9 + Math.max(0, left) / list.length;
    let x = SHAFT + gap * 0.7;
    list.forEach((w, j) => {
      // what goes here: a room (each in its turn, and the store where the tunnels end), a nook, or,
      // once those have run out, something to find
      const at = side < 0 ? x : wideness - x - w;
      let kind = 'room';
      let name;
      if (w === 200) name = last && !j ? 'store' : rooms.push(rooms[0]) && rooms.shift();
      else if ((name = nooks.shift())) kind = 'nook';
      else {
        kind = 'find';
        name = finds++ % FINDS.length;
        if (finds >= FINDS.length) nooks.push(...NOOK_ORDER); // (a very wide window: round again)
      }
      places.push([kind, name, at * u, top + (w === 200 ? 0 : 40) * u]);
      x += w + gap;
    });
    // the shaft down past this row, and the tunnel under it
    const from = i ? tunnels[i - 1].y1 : sod;
    const floor = top + 124 * u;
    const to = last ? top + 62 * u : floor + 22 * u;
    shafts.push({ x: sx * u, y0: from, y1: to, side });
    if (!last) {
      const [x0, x1] = side < 0 ? [sx, wideness - 17] : [sx, 17];
      tunnels.push({ x0: x0 * u, x1: x1 * u, y0: floor + 22 * u, y1: floor + 32 * u });
    }
  }
  return { W, H, M, wide, u, sod, rows, places, shafts, tunnels };
}

/**
 * How high the grass is at `x`, for a plan ({ sod, M, W }): the hilltop rises and falls a little.
 */
const sodAt = ({ sod, M, W }, x) =>
  sod + M * 0.012 * Math.sin((x / W) * 7 + 0.6) - M * 0.006 * Math.sin((x / W) * 17);

/**
 * The sky over the hill at the end of the day, and what stands far off against it. `p`:
 * burrowPlan()'s plan, here and below.
 */
function burrowSky(r, p) {
  const { W, M, sod } = p;
  let stars = '';
  for (let i = 0; i < 26; i++) stars += ring(r() * W, sod * 0.62 * r(), M * between(r, 0.0012, 0.0026));
  const [mx, my] = [W * 0.78, sod * 0.3];
  /** A far line of hills, `h` over the grass, and `n` trees along it. */
  const hills = (h, colour, n) => {
    const pts = Array.from({ length: n + 1 }, (_, i) => [(i / n) * W, sod - h * between(r, 0.45, 1)]);
    let trees = '';
    for (let i = 0; i < n * 2; i++) {
      const x = r() * W;
      trees += oval(x, sod - h * 0.62, h * between(r, 0.12, 0.24), h * between(r, 0.2, 0.36));
    }
    return area(
      `M0 ${fx(sod + 20)}L${pts.map(([x, y]) => `${fx(x)} ${fx(y)}`).join('L')}V${fx(sod + 20)}Z${trees}`,
      colour
    );
  };
  return (
    `<rect width="${W}" height="${fx(sod + M * 0.04)}" style="fill:url(#bz-evening)"/>` +
    area(stars, '#fff3cf', 0.8) +
    disc(mx, my, M * 0.09, 'url(#bz-moonlight)') +
    area(
      moved(
        'M4 -9C-3 -8 -8 -3 -8 3C-8 9 -3 13 3 12C-2 10 -4 6 -4 2C-4 -3 -1 -7 4 -9Z',
        mx,
        my,
        M * 0.0036,
        -18
      ),
      '#fff6da'
    ) +
    hills(sod * 0.36, '#7d7a55', 5) +
    hills(sod * 0.22, '#55683a', 7)
  );
}

/** The earth: its layers, stones, and the roots that come down into it. */
function burrowEarth(r, p) {
  const { W, H, M, u, sod } = p;
  const across = Math.ceil(W / (M * 0.12));
  /** The hill from `depth` px under the grass down, its top edge wavering by `q`. */
  const layer = (depth, q, colour) => {
    const pts = Array.from({ length: across + 1 }, (_, i) => {
      // a point of its top edge: as far under the grass as the layer is, and a little uneven
      const x = (i / across) * W;
      return `${fx(x)} ${fx(sodAt(p, x) + depth + between(r, -q, q))}`;
    });
    return area(`M0 ${fx(H)}V${pts[0].split(' ')[1]}L${pts.join('L')}V${fx(H)}Z`, colour);
  };
  const deep = H - sod;
  let art =
    layer(0, 0, '#3d2c12') +
    layer(u * 9, u * 1.6, '#664a1f') +
    layer(deep * 0.25, u * 5, '#725521') +
    layer(deep * 0.48, u * 6, '#67491b') +
    layer(deep * 0.73, u * 6, '#573c16');
  // darker veins, flat stones, crumbs
  let [veins, stones, lit] = ['', '', ''];
  const crumbs = ['', '', '']; // small, middling and big (each a dot: a line of no length)
  for (let i = 0; i < (W * deep) / (M * M * 0.05); i++) {
    const [x, y, l] = [r() * W, sod + deep * between(r, 0.06, 1), u * between(r, 14, 44)];
    veins += `M${fx(x)} ${fx(y)}q${fx(l / 2)} ${fx(u * between(r, -4, 4))} ${fx(l)} 0`;
  }
  for (let i = 0; i < (W * deep) / (u * u * 900); i++)
    crumbs[i % 3] += `M${tenth(r() * W)} ${tenth(sod + deep * between(r, 0.04, 1))}h.01`;
  for (let i = 0; i < (W * deep) / (u * u * 3600); i++) {
    const [x, y, q] = [r() * W, sod + deep * between(r, 0.05, 1), u * between(r, 3, 7.5)];
    stones += oval(x, y, q, q * 0.66, between(r, -20, 20));
    lit += oval(x - q * 0.2, y - q * 0.2, q * 0.5, q * 0.24, between(r, -20, 10));
  }
  return (
    art +
    line(veins, '#46300f', u * 1.5, 0.35) +
    crumbs.map((d, i) => line(d, '#94733a', u * (1.4 + i * 0.8), 0.55)).join('') +
    area(stones, '#857a63') +
    area(lit, '#aea286', 0.8)
  );
}

/**
 * A root growing down from (x, y) in direction `a` (degrees, 180 is straight down), `long` px:
 * `thick`, then thin, with smaller ones off it (`depth`: how many it has come off itself).
 */
function root(r, x, y, a, long, thick, depth = 0) {
  let h = '';
  const n = 5;
  let [px, py] = [x, y];
  let path = `M${fx(x)} ${fx(y)}`;
  for (let i = 0; i < n; i++) {
    a += between(r, -17, 17) + (180 - a) * 0.12;
    const [nx, ny] = go(px, py, a, long / n);
    const [cx, cy] = go(px, py, a + between(r, -24, 24), long / n / 2);
    path += `Q${fx(cx)} ${fx(cy)} ${fx(nx)} ${fx(ny)}`;
    [px, py] = [nx, ny];
    if (depth < 2 && i > 0)
      h += root(
        r,
        nx,
        ny,
        a + (i % 2 ? 1 : -1) * between(r, 30, 60),
        long * between(r, 0.22, 0.4),
        thick * 0.45,
        depth + 1
      );
    h += line(path, '#7b5a2e', thick * (1 - i / (n + 0.6)));
    path = `M${fx(nx)} ${fx(ny)}`;
  }
  return h;
}

/** A mole up out of its hill, his hands on the edge of it, about the level of the edge: 34 wide. `wears`: something on his head. */
const moleUp = (wears = '') =>
  area('M-13 18C-15 0-9-8 0-8C9-8 15 0 13 18Z', '#6d6379') +
  area('M-8 18C-9 4-5-3 0-3C5-3 9 4 8 18Z', '#857a93') +
  both(limb([-9, -2.5], [-14.4, -1.4], [-13, 4], 7, 6.4, '#7a7088', '#7a7088')) +
  put(MOLE_HEAD + wears, 0, -4, 1.05) +
  both(put(MOLE_HAND, -12.3, 5, 0.95));
// What the moles have on for the win (over MOLE_HEAD): a daisy, a hard hat, a party hat, a bobble hat, glasses.
const MOLE_HATS = [
  put(
    area(
      [0, 45, 90, 135, 180, 225, 270, 315].map((a) => oval(...go(0, 0, a, 4.2), 1.7, 3.2, a)).join(''),
      '#fffaf0'
    ) + disc(0, 0, 2.5, '#ffcf3f'),
    8,
    -24,
    1
  ),
  area('M-13.5-17C-13-28-6-32 0-32C6-32 13-28 13.5-17Q0-22-13.5-17Z', '#e8b23f') +
    area('M-16-15.5Q0-22 16-15.5V-18.5Q0-25-16-18.5Z', '#c98f28') +
    slab(-4, -30, 8, 7, '#59606a', 2) +
    disc(0, -26.5, 2.6, '#fff6cf'),
  area('M-9-21Q0-25 9-21L1-42Z', '#5fa39c') +
    area(
      'M-7.2-26Q0-29.5 7-26.2L5.6-30Q0-32.5-5.5-30.2ZM-3.8-34.5Q0-36 4-34.7L2.6-38Q.5-38.5-1.6-38.2Z',
      '#f3dc98'
    ) +
    disc(1, -42.5, 2.9, '#e0503f'),
  area('M-13-18C-13-29-7-33 0-33C7-33 13-29 13-18Q0-23-13-18Z', '#c4473f') +
    area('M-14.5-16Q0-23 14.5-16L14-20.5Q0-27-14-20.5Z', '#fff1dc') +
    disc(0, -34.5, 3.6, '#fff1dc'),
  both(line(ring(-7.4, -14.8, 4.8), '#efc460', 1.5)) + line('M-2.7-15.5Q0-17 2.7-15.5', '#efc460', 1.5),
];
/** The hill of loose earth a mole has thrown up, 46 wide, its foot at y = 0. */
const MOLEHILL =
  area('M-23 3C-21-3-17-5-15-9C-11-14-6-13-3-16C2-19 7-16 10-12C14-10 17-6 19-3C22-1 22 1 23 3Z', '#7a5826') +
  area('M23 3C22 1 22-1 19-3C17-6 14-10 10-12C11-7 10-2 3 0C-5 2-15 1-23 3Z', '#5a3f18') +
  area(
    ring(-12, -7, 2.2) +
      ring(-5, -12, 2.5) +
      ring(3, -13, 2) +
      ring(-16, -1, 1.8) +
      ring(-7, -4, 1.7) +
      ring(-1, -8, 1.9),
    '#94703a'
  ) +
  area(ring(12, -6, 1.7) + ring(6, -4, 1.5) + ring(17, 0, 1.5) + ring(1, 0, 1.3), '#40290e');
/** ...and its near edge, put on over him. */
const MOLE_EDGE =
  area('M-23 4C-20-1-15-3-11-6C-5-3 5-3 11-6C15-3 20-1 23 4Z', '#7a5826') +
  area('M23 4C20-1 15-3 11-6C10-2 2 1-23 4Z', '#5a3f18', 0.8) +
  area(ring(-14, 0, 2) + ring(-5, 0, 1.7) + ring(4, 1, 1.9), '#94703a');

/** The front door, in the foot of the oak: 24 wide, 34 tall, its step at (0, 0). */
const FRONT_DOOR =
  area('M-13 0V-20C-13-30-7-35 0-35C7-35 13-30 13-20V0Z', '#2a1b0a') +
  area('M-10.5 0V-19.5C-10.5-28-5.5-32.5 0-32.5C5.5-32.5 10.5-28 10.5-19.5V0Z', '#4f7f8a') +
  line('M-5.5 0V-30M0 0V-32M5.5 0V-30', '#37616b', 0.9) +
  line('M-10-7H10M-10-22H10', '#2f3a40', 1.7) +
  area('M-4-21C-4-26 4-26 4-21V-17H-4Z', '#ffd98a') +
  line('M0-24.5V-17M-4-20.5H4', '#2f3a40', 0.9) +
  disc(7, -12, 1.5, '#f0cd7c') +
  area('M-16 2.5V0H16V2.5Z', '#a39880');

/** Clothes pegged out on a line, 92 wide, each about the peg it hangs from: they move a little in the breeze. */
const WASHING = [
  // a small red jumper, a sock and its pair, a spotted cloth, a blue shirt
  [
    -36,
    area('M-7 0H7L13 9L9 12L6.5 9V20H-6.5V9L-9 12L-13 9Z', '#d9604a') +
      line('M-6.5 12H6.5M-6.5 16H6.5', '#f3dc98', 1.5),
  ],
  [-16, area('M-3 0H3V11Q9 11 8.5 15.5H-1.5Q-3 14-3 11Z', '#e8b34d') + area('M-3 0H3V3H-3Z', '#fff0dc')],
  [-3, area('M-3 0H3V11Q9 11 8.5 15.5H-1.5Q-3 14-3 11Z', '#e8b34d') + area('M-3 0H3V3H-3Z', '#fff0dc')],
  [
    18,
    area('M-9 0H9V15Q4.5 18 0 15Q-4.5 18-9 15Z', '#f3ead8') +
      area(
        ring(-5, 4, 1.5) + ring(1, 7, 1.5) + ring(6, 3, 1.5) + ring(-3, 11, 1.5) + ring(5, 11.5, 1.5),
        '#d98ab0'
      ),
  ],
  [
    37,
    area('M-6 0H6L11 8L7.5 10.5L6 8V18H-6V8L-7.5 10.5L-11 8Z', '#6f9ac4') + line('M0 1V17', '#4f79ad', 0.9),
  ],
];

/**
 * Grass along the hilltop: blades from x0 to x1, `tall` px at most and about `step` apart, each in
 * one of `tones`.
 */
function turf(r, p, x0, x1, tall, tones, step) {
  const lots = tones.map(() => '');
  for (let x = x0; x < x1; x += step * between(r, 0.6, 1.4)) {
    const [y, h, lean] = [sodAt(p, x) + 1, tall * between(r, 0.45, 1), tall * between(r, -0.4, 0.4)];
    lots[Math.floor(r() * tones.length)] +=
      `M${fx(x - step * 0.45)} ${fx(y)}Q${fx(x)} ${fx(y - h * 0.6)} ${fx(x + lean)} ${fx(y - h)}Q${fx(x + step * 0.3)} ${fx(y - h * 0.5)} ${fx(x + step * 0.5)} ${fx(y)}Z`;
  }
  return lots.map((d, i) => area(d, tones[i])).join('');
}

/** Flowers of the lawn, about their feet: a daisy, a poppy, a buttercup and a dandelion clock. */
const LAWN_FLOWERS = [
  line('M0 0Q-.5-7 0-13', '#6f9a3a', 1) +
    area(
      [0, 45, 90, 135, 180, 225, 270, 315].map((a) => oval(...go(0, -13.5, a, 2.7), 1.1, 2.1, a)).join(''),
      '#fffaf0'
    ) +
    disc(0, -13.5, 1.6, '#ffcf3f'),
  line('M0 0Q1.5-8 0-15', '#6f9a3a', 1) +
    area('M-4.5-17C-5.5-21-2-22.5 0-20.5C2-22.5 5.5-21 4.5-17C4-14-4-14-4.5-17Z', '#e0503f') +
    area('M-3-16C-1-18.5 1-18.5 3-16C1.5-14.5-1.5-14.5-3-16Z', '#8f2318'),
  line('M0 0Q-1.5-5 0-10', '#6f9a3a', 0.9) +
    area('M-3.5-12C-3.5-14.5 3.5-14.5 3.5-12C3.5-9-3.5-9-3.5-12Z', '#ffd23f') +
    area('M-2-12.5Q0-10.5 2-12.5L1.4-10.5H-1.4Z', '#e0a21a'),
  line('M0 0Q1-9 0-17', '#7fa04a', 0.9) +
    disc(0, -19, 4.6, '#fffaf0', 4.6, 0.45) +
    line(
      Array.from(
        { length: 12 },
        // one of the clock's twelve hairs
        (_, i) =>
          `M0-19L${go(0, -19, i * 30, 4.2)
            .map(fx)
            .join(' ')}`
      ).join(''),
      '#fffaf0',
      0.45,
      0.9
    ) +
    disc(0, -19, 1, '#b9a36a'),
];

/**
 * The oak at the left of the hill, its trunk's middle at (x, y) and `u` px to its unit, up past the
 * top of the window: its bark, its boughs and their leaves. `W`: how wide the window is, as the
 * boughs reach half-way over it.
 */
function oak(r, x, y, u, W) {
  const up = y / u + 10; // (how far there is to go, in units)
  let [bark, back, front, lit] = ['', '', '', ''];
  for (let i = 0; i < 9; i++) {
    const bx = between(r, -18, 20);
    const by = -up * between(r, 0.25, 0.95);
    bark += `M${fx(bx)} ${fx(by)}q${fx(between(r, -3, 3))} ${fx(up * 0.08)} ${fx(between(r, -2, 2))} ${fx(up * 0.17)}`;
  }
  // leaves in clumps along the boughs, thicker towards the trunk
  const reach = Math.min((W / u) * 0.52, 230);
  for (let i = 0; i < 46; i++) {
    const far = r() ** 1.3;
    const lx = -30 + far * (reach + 30);
    const ly = -up + (1 - far) * up * 0.3 * r() + between(r, -4, 13);
    const q = between(r, 9, 17) * (1 - far * 0.35);
    const clump = [0, 72, 144, 216, 288]
      .map((a) => ring(...go(lx, ly, a + i * 20, q * 0.55), q * between(r, 0.5, 0.72)))
      .join('');
    if (i % 3 === 0) back += clump;
    else front += clump;
    lit += oval(lx - q * 0.3, ly - q * 0.1, q * 0.42, q * 0.24, -20);
  }
  let hanging = '';
  [
    [34, 0.4],
    [52, 0.33],
    [66, 0.42],
    [92, 0.3],
    [112, 0.35],
    [140, 0.22],
    [156, 0.27],
  ].forEach(
    // an acorn, hanging from a bough by its stalk
    ([ax, ay], i) =>
      (hanging +=
        line(`M${ax} ${fx(-up + up * ay - 14)}v8`, '#4a3115', 0.8) +
        turned(put(ACORN, ax, -up + up * ay, 0.85), (i % 3) * 7 - 7, ax, -up + up * ay))
  );
  return put(
    area(back, '#33501f') +
      area(`M-24 4C-22-16-20-40-22 ${fx(-up)}H22C20-40 24-18 40 5C28 1 22-2 17 2C6-3-8-3-24 4Z`, '#6b4a27') +
      area(`M8-2C12-20 10-50 12 ${fx(-up)}H22C20-40 24-18 40 5C28 1 22-2 17 2Z`, '#4f3519') +
      line(
        `M16 ${fx(-up * 0.66)}C40 ${fx(-up * 0.86)} 70 ${fx(-up * 0.84)} ${fx(reach * 0.8)} ${fx(-up * 0.95)}`,
        '#5c3f1f',
        7
      ) +
      line(bark, '#4a3115', 1.5, 0.8) +
      area(front, '#466b2a') +
      area(lit, '#6b9440', 0.75) +
      hanging,
    x,
    y,
    u
  );
}

/** What's on top of the hill: the grass and its flowers, the oak with the front door in its foot, carrots in their row, the washing. */
function burrowLawn(r, p) {
  const { W, M, u, wide, places } = p;
  const grass = M * 0.034;
  const [door] = [17 * u];
  let art = '';
  // carrots grow where there's earth enough under them: over the first row's nooks
  const beds = places.filter(([kind, , , y]) => kind === 'nook' && y < p.sod + 60 * u);
  for (const [, , x] of beds)
    for (const dx of [18, 34, 50, 66]) {
      const cx = x + dx * u;
      const cy = sodAt(p, cx) + 3 * u;
      art +=
        turned(put(CARROT, 0, 0, u * between(r, 0.95, 1.25)), between(r, -6, 6)).replace(
          '<g transform="',
          `<g transform="translate(${fx(cx)} ${fx(cy)}) `
        ) + put(CARROT_TOP, cx, cy, u * 1.15);
    }
  // the turf: roots in the dark earth, then two rows of blades
  art += turf(r, p, -4, W + 4, grass * 1.15, ['#3f6424', '#4a7329', '#35561d'], M * 0.011);
  // the washing, on two posts
  const [lx, half] = [wide ? W * 0.56 : W * 0.7, 48 * u * (wide ? 1.05 : 0.86)];
  const k = half / 48;
  const [ya, yb] = [sodAt(p, lx - half) + 2, sodAt(p, lx + half) + 2];
  const post = 40 * k;
  art +=
    line(
      `M${fx(lx - half)} ${fx(ya)}V${fx(ya - post)}M${fx(lx + half)} ${fx(yb)}V${fx(yb - post)}`,
      '#7b5a2e',
      2.6 * k
    ) +
    line(
      `M${fx(lx - half)} ${fx(ya - post + 2 * k)}Q${fx(lx)} ${fx((ya + yb) / 2 - post + 9 * k)} ${fx(lx + half)} ${fx(yb - post + 2 * k)}`,
      '#efe0c0',
      0.9 * k
    );
  // each piece of washing: where it hangs on the line (which is lowest in its middle), and its
  // drawing
  const washing = WASHING.map(([dx, art]) => [
    lx + dx * k,
    (ya + yb) / 2 - post + (2 + 3.5 * (1 - (dx / 48) ** 2)) * k,
    k,
    art,
  ]);
  // flowers, thick and thin
  const n = Math.round(W / (M * 0.075));
  for (let i = 0; i < n; i++) {
    const x = ((i + between(r, 0.1, 0.9)) / n) * W;
    if (x < 62 * u) continue;
    art += put(pick(r, LAWN_FLOWERS), x, sodAt(p, x) + 2, u * between(r, 0.75, 1.15));
  }
  // (the far moles' hills: the win's come up through these)
  const hills = [];
  const spots = wide ? [0.19, 0.36, 0.44, 0.7, 0.82, 0.94] : [0.36, 0.52, 0.2, 0.7, 0.9];
  for (const t of spots) hills.push([t * W, sodAt(p, t * W) + 3 * u]);
  p.looking = wide ? 2 : 1; // (how many of them are there all the time)
  art += hills
    .slice(0, p.looking)
    .map(([x, y]) => put(MOLEHILL, x, y, u * 0.95))
    .join('');
  art += turf(r, p, -4, W + 4, grass * 0.62, ['#6f9a3a', '#5d8a30', '#83ad47'], M * 0.012);
  art += oak(r, door + 3 * u, sodAt(p, door) + 3 * u, u, W);
  art +=
    put(FRONT_DOOR, door, sodAt(p, door) + 4 * u, u) +
    disc(door, sodAt(p, door) - 17 * u, 30 * u, 'url(#bz-lamplit)', 30 * u, 0.55);
  return { art, washing, hills };
}

/** The tunnels and shafts, dug one way and then the other down through the hill: ladders in the shafts, and the lamps that light the way. */
function burrowTunnels(p) {
  const { u, places, tunnels, shafts, sod } = p;
  const q = 10 * u; // half a tunnel's height
  // all of them as one hole: their middles, drawn with a thick line
  const hatches = places
    .filter(([kind, , , y]) => kind !== 'find' && y + 130 * u < tunnels.at(-1).y1)
    .map(([kind, , x, y]) => {
      const hx = x + (kind === 'room' ? 58 : 42) * u;
      const way = tunnels.find((t) => t.y1 > y);
      return `M${fx(hx)} ${fx(y + (kind === 'room' ? 120 : 80) * u)}V${fx(way.y0 + ((way.y1 - way.y0) * (hx - way.x0)) / (way.x1 - way.x0))}`;
    })
    .join('');
  const { x: hx, y1: hy, side } = shafts.at(-1);
  const [, , storeX] = places.find(([, name]) => name === 'store');
  const ways =
    `M${fx(hx)} ${fx(hy)}H${fx(storeX + (side < 0 ? 12 : 188) * u)}` +
    shafts.map(({ x, y0, y1 }, i) => `M${fx(x)} ${fx(i ? y0 : sod - 4)}V${fx(y1)}`).join('') +
    tunnels.map((t) => `M${fx(t.x0)} ${fx(t.y0)}L${fx(t.x1)} ${fx(t.y1)}`).join('');
  let [floors, shade, ladders, rungs, lamps, posts] = ['', '', '', '', '', ''];
  for (const { x0, x1, y0, y1 } of tunnels) {
    const s = Math.sign(x1 - x0);
    floors += `M${fx(x0 + s * q * 0.4)} ${fx(y0 + q * 0.95)}L${fx(x1 - s * q * 1.05)} ${fx(y1 + q * 0.9)}`;
    shade += `M${fx(x0 + s * q)} ${fx(y0 - q * 0.75)}L${fx(x1 - s * q * 0.4)} ${fx(y1 - q * 0.75)}`;
    const n = Math.max(1, Math.round(Math.abs(x1 - x0) / (150 * u)));
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      const [x, y] = [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t];
      lamps +=
        disc(x, y - q * 0.1, q * 2.6, 'url(#bz-lamplit)', q * 1.5, 0.75) +
        put(LANTERN, x, y - q * 0.95, u * 0.36);
      posts += [-1, 1]
        .map(
          (k) =>
            `M${fx(x + k * 38 * u)} ${fx(y + (y1 - y0) * ((k * s * 38 * u) / Math.abs(x1 - x0)) + q * 0.9)}v${fx(-q * 1.8)}`
        )
        .join('');
    }
  }
  shafts.forEach(({ x, y0, y1 }, i) => {
    // a shaft's ladder: its two poles, and the rungs between them
    const [top, foot] = [
      (i ? y0 : sod - 2) - (i ? q * 0.2 : 0),
      y1 + (i === shafts.length - 1 ? 0 : q * 0.9),
    ];
    ladders += `M${fx(x - 5 * u)} ${fx(top)}V${fx(foot)}M${fx(x + 5 * u)} ${fx(top)}V${fx(foot)}`;
    for (let y = top + 5 * u; y < foot; y += 8 * u) rungs += `M${fx(x - 5 * u)} ${fx(y)}h${fx(10 * u)}`;
  });
  return (
    line(ways, '#1d1206', q * 2 + u * 9, 0.5) +
    line(hatches, '#2a1b0a', u * 17) +
    line(ways, '#2a1b0a', q * 2 + u * 5) +
    line(hatches, '#8f6f3c', u * 13.6) +
    line(ways, '#8f6f3c', q * 2 + u * 1.6) +
    line(hatches, '#4d3817', u * 12) +
    line(ways, '#4d3817', q * 2) +
    line(shade, '#1d1206', q * 0.5, 0.45) +
    line(floors, '#a9834a', u * 2) +
    line(posts, '#7d5530', u * 3) +
    line(ladders, '#8a5f35', u * 1.8) +
    line(rungs, '#a87a48', u * 1.5) +
    lamps
  );
}

/** Where the last shaft comes into the store: a hole in its wall and the wooden chute down from it, coming from the left (about the hole's middle). */
const CHUTE =
  area('M-10-11H4C9-11 11-7 11-1C11 5 9 9 4 9H-10Z', '#2a1b0a') +
  line('M-10-11H4C9-11 11-7 11-1C11 5 9 9 4 9H-10', '#8f6f3c', 1.6) +
  area('M-10 4L27 14L26 21L-10 11Z', '#7a4f29') +
  area('M-10 4L27 14L26.6 16.5L-10 6.8Z', '#b98149') +
  line('M14 17V26', '#5e3e20', 2.6);

// What the ants carry over their backs: a leaf, a berry, a crumb of cheese (parts, for `copies`).
const LOADS = [
  null,
  [
    ['M-7 -8C-4 -14 4 -15 9 -12C6 -7 -1 -5 -7 -8Z', 'fill:#8fbf4a'],
    ['M-7 -8Q1 -10 9 -12', 'stroke:#5d8a30;stroke-width:.7'],
  ],
  null,
  [
    [egg(0, -8.5, 3.4, 3.4), 'fill:#c9384a'],
    [egg(-1.1, -9.6, 1, 1), 'fill:#f5a3a3'],
  ],
  null,
  [['M-4 -6L4 -6L3 -11L-3 -10Z', 'fill:#f0c04a']],
];
/**
 * The ants on their way along a tunnel, from (x0, y0) to (x1, y1), `u` px to their unit, each some
 * way behind the next; the row moves on by one lot of them, and starts again.
 */
function antTrail({ x0, x1, y0, y1 }, u) {
  const s = Math.sign(x1 - x0);
  const slope = (y1 - y0) / Math.abs(x1 - x0);
  const [from, long] = [Math.min(x0, x1) + 11 * u, Math.abs(x1 - x0) - 22 * u];
  const lot = 190; // units from one lot of ants to the next
  const spots = LOADS.map(() => []);
  for (let at = -lot; at < long / u + lot; at += lot)
    LOADS.forEach((_, i) => {
      // the ant with this load, at its place in the lot and on the slope
      const x = (at + i * 17 + (i % 2) * 3) * u;
      spots[i].push([x, slope * x, u * 0.95, (Math.atan(slope) * 180) / Math.PI]);
    });
  const ants =
    LOADS.map((load, i) => (load ? copies(load, spots[i]) : '')).join('') + copies(ANTS, spots.flat());
  // (drawn going right; the whole box is turned round for a tunnel that goes left)
  const top = Math.min(y0, y1) - 11 * u;
  const h = Math.abs(y1 - y0) + 22 * u;
  const floor = y0 + 9 * u - top + slope * 11 * u;
  return el(
    'bz-way',
    {
      left: `${fx(from)}px`,
      top: `${fx(top)}px`,
      width: `${fx(long)}px`,
      height: `${fx(h)}px`,
      ...(s < 0 && { transform: 'scaleX(-1)' }),
    },
    sprite('bz-march', 0, 0, long, h, `0 ${fx(-floor)} ${fx(long)} ${fx(h)}`, ants, {
      '--dx': `${fx(lot * u)}px`,
      '--dy': `${fx(lot * u * slope)}px`,
      '--d': '19s',
    })
  );
}

/**
 * A mole that comes up out of the hill at (x, y) as `cls` says, cut off where the hill's near edge
 * hides him. `wears`: something on his head; `vars`: his animation's CSS variables; `edge`: how the
 * near edge moves.
 */
const moleHole = (x, y, u, cls, wears, vars, edge = 'bz-still') =>
  el(
    'bz-way',
    {
      left: `${fx(x - 20 * u)}px`,
      top: `${fx(y - 74 * u)}px`,
      width: `${fx(40 * u)}px`,
      height: `${fx(72 * u)}px`,
    },
    sprite(cls, 0, 0, 40 * u, 72 * u, '-20 -60 40 72', moleUp(wears), vars)
  ) + sprite(edge, x - 24 * u, y - 8 * u, 48 * u, 13 * u, '-24 -8 48 13', MOLE_EDGE, vars);

/**
 * Burrow: a hillside cut open at the end of the day. An oak with a front door
 * in its foot, washing on the line, and under the grass room after room of
 * animals at home: a badger with his book, rabbits asleep, a mouse at the
 * stove, tunnels with ants on their way along them, and at the bottom the
 * store, where a chipmunk keeps the acorns.
 */
function burrow(r) {
  const p = burrowPlan();
  const { W, H, M, u, sod, places, tunnels, shafts } = p;
  layout.burrow = p;
  let still = burrowSky(r, p) + burrowEarth(r, p);
  // the oak's roots, and a smaller tree's that must stand just past the edge
  for (const [x, a, l, q] of [
    [2, 196, 120, 8],
    [30, 160, 190, 9],
    [40, 128, 170, 7],
    [W / u - 6, 186, 230, 8],
    [W / u + 4, 208, 170, 7],
  ])
    still += root(r, x * u, sod + 3 * u, a, l * u, q * u);
  still += burrowTunnels(p);
  const lawn = burrowLawn(r, p);
  still += lawn.art;
  p.hills = lawn.hills;
  let moves = lawn.washing
    // a piece of washing, swinging on its line
    .map(([x, y, k, art], i) =>
      sprite('bz-swing', x - 14 * k, y - k, 28 * k, 24 * k, '-14 -1 28 24', art, {
        '--turn': '4deg',
        '--d': `${3 + (i % 3) * 0.6}s`,
        '--delay': `${-i * 0.7}s`,
        'transform-origin': `50% ${fx(k)}px`,
      })
    )
    .join('');
  moves += tunnels.map((t) => antTrail(t, u)).join('');
  p.hills.slice(0, p.looking).forEach(
    // a mole that looks out of its hole now and then
    ([x, y], i) =>
      (moves += moleHole(x, y, u, 'bz-peek', MOLE_HATS[i ? 0 : 4], {
        '--d': `${15 + i * 4}s`,
        '--delay': `${-3 - i * 8}s`,
      }))
  );
  const end = shafts.at(-1);
  for (const [kind, name, x, y] of places) {
    if (kind === 'find') {
      still += put(FINDS[name], x + 42 * u, y + 48 * u, u * 0.9);
      continue;
    }
    const [room, w, shape, clip] =
      kind === 'room' ? [ROOMS[name], 200, ROOM, 'bz-room'] : [NOOKS[name], 84, NOOK, 'bz-nook'];
    const flip = name === 'store' && end.side > 0; // (its heap goes under the chute)
    /** The room's drawing (`art`), turned round if it has to be. */
    const way = (art) => (flip ? put(art, w, 0, -1, 1) : art);
    still += put(chamber(shape, clip, way(room.art), way(room.lit)), x, y, u);
    if (name === 'store') {
      still += put(CHUTE, x + (flip ? 196 : 4) * u, end.y1, flip ? -u : u, u);
      p.store = [x, y, flip];
    }
    moves += movesOf(room, x, y, u, flip);
  }
  return defs(BURROW_PAINT + ROOM_CLIPS) + screen(still) + moves;
}

/**
 * Acorns rolling down a tunnel, from (x0, y0) to (x1, y1), one after another, big and small, `u` px
 * to their unit: the first come in at its top end at `t` seconds, and the rest follow. (Each turns
 * as many whole times as it rolls on by, so the row can start again without a jump.)
 */
function acornRun({ x0, x1, y0, y1 }, u, t) {
  const s = Math.sign(x1 - x0);
  const slope = (y1 - y0) / Math.abs(x1 - x0);
  const [from, long] = [Math.min(x0, x1) - 9 * u, Math.abs(x1 - x0) + 18 * u];
  const lot = 88; // units from one pair to the next: two turns of the big one, three of the small
  const speed = Math.min(300, Math.max(215, long / u / 1.6)); // units a second
  const secs = lot / speed;
  const start = Math.min(long / u, speed * 1.5); // (how far there still is to go when they come into sight)
  let row = '';
  for (let at = -lot; at < long / u; at += lot)
    for (const [dx, q, turns] of [
      [0, 1.12, 2],
      [47, 0.78, 3],
    ]) {
      const [x, size] = [(at + dx) * u, 18 * q * u];
      row += sprite(
        'bz-tumble',
        x - size / 2,
        9 * u - 7 * q * u + slope * x - size / 2,
        size,
        size,
        '-9 -9 18 18',
        put(ACORN, 0, 0.5, 1.03),
        { '--d': `${fx(secs / turns)}s` }
      );
    }
  const top = Math.min(y0, y1) - 12 * u;
  const h = Math.abs(y1 - y0) + 22 * u;
  /** So far along the tunnel (`d`, in units), as CSS variables. */
  const along = (d) => ({ '--dx': `${fx(d * u)}px`, '--dy': `${fx(d * u * slope)}px` });
  return el(
    'bz-way',
    {
      left: `${fx(from)}px`,
      top: `${fx(top)}px`,
      width: `${fx(long)}px`,
      height: `${fx(h)}px`,
      ...(s < 0 && { transform: 'scaleX(-1)' }),
    },
    el(
      'bz-rollin',
      { top: `${fx(y0 - top)}px`, ...along(-start), '--d': `${fx(start / speed)}s`, '--t': `${fx(t)}s` },
      el('bz-roll', { ...along(lot), '--d': `${fx(secs)}s`, '--t': `${fx(t + start / speed)}s` }, row)
    )
  );
}

/** Acorns dropping down a shaft from y0 to y1, its middle at x, `u` px to their unit. */
function acornFall(r, x, y0, y1, u) {
  const lot = 62;
  const spots = [];
  for (let at = -lot; at < (y1 - y0) / u + lot; at += lot)
    spots.push(
      [between(r, -3, 3), at, between(r, 0.95, 1.15), between(r, -160, 160)],
      [between(r, -3, 3), at + 27, between(r, 0.7, 0.85), between(r, -160, 160)]
    );
  // (each lot the same as the last, or they'd change as it starts again)
  spots.forEach(
    (spot, i) => i > 1 && spot.splice(0, 4, spots[i % 2][0], spot[1], spots[i % 2][2], spots[i % 2][3])
  );
  return el(
    'bz-way',
    { left: `${fx(x - 9 * u)}px`, top: `${fx(y0)}px`, width: `${fx(18 * u)}px`, height: `${fx(y1 - y0)}px` },
    sprite('bz-fall', 0, 0, 18 * u, y1 - y0, `-9 0 18 ${fx((y1 - y0) / u)}`, copies(ACORNS, spots), {
      '--dy': `${fx(lot * u)}px`,
    })
  );
}

/**
 * The win: acorns come rolling down every tunnel and drop from one to the next, all the way to the
 * store, where the heap lifts the chipmunk up on top of it; and moles come up all over the lawn.
 */
function burrowWin(r) {
  const p = layout.burrow;
  if (!p) return '';
  const { u, tunnels, shafts, hills, looking, store } = p;
  let h = '';
  shafts.forEach(({ x, y0, y1 }, i) => (h += acornFall(r, x, i ? y0 : p.sod + 6 * u, y1, u)));
  tunnels.forEach((t, i) => (h += acornRun(t, u, 0.15 + i * 0.2)));
  // the store: they drop off the end of the chute, and the heap grows
  const [sx, sy, flip] = store;
  const at = (x) => sx + (flip ? 200 - x : x) * u; // (a place in the store, however it's turned)
  h += acornFall(r, at(33), shafts.at(-1).y1 + 12 * u, sy + 92 * u, u);
  const heap = acornHeap(seeded(21), 0, 0, 122, 62);
  h += el(
    'bz-way',
    {
      left: `${fx(at(82) - 66 * u)}px`,
      top: `${fx(sy + 4 * u)}px`,
      width: `${fx(132 * u)}px`,
      height: `${fx(116 * u)}px`,
    },
    sprite('bz-heap', 0, 0, 132 * u, 116 * u, '-66 -116 132 116', heap) +
      sprite('bz-lifted', 38 * u, 6 * u, 56 * u, 58 * u, '-27 -55 56 58', STOREKEEPER + STORE_CHEER)
  );
  // moles, one after another (those of the hills that are there already come up by themselves: see .bz-peek)
  hills.slice(looking).forEach(([x, y], i) => {
    const t = 0.15 + ((i * 2) % 5) * 0.16;
    const bits = Array.from({ length: 9 }, () => {
      // a bit of the earth it throws up: how far that flies, how big it is, and its look
      const [bx, by] = go(0, 0, between(r, -62, 62), u * between(r, 10, 34));
      return [bx, by, u * between(r, 3, 6.5), dot('#a87f42', '122, 88, 38', 1)];
    });
    h +=
      sprite('bz-heave', x - 24 * u, y - 20 * u, 48 * u, 26 * u, '-24 -20 48 26', MOLEHILL, {
        '--t': `${fx(t)}s`,
      }) +
      moleHole(x, y, u, 'bz-popup', MOLE_HATS[i % MOLE_HATS.length], { '--t': `${fx(t)}s` }, 'bz-heave') +
      cluster('bz-clods', x, y - 12 * u, bits, { '--t': `${fx(t + 0.1)}s`, '--fall': `${fx(u * 26)}px` });
  });
  return h;
}

// ======================================================================
// Needlework
// ======================================================================

// ---------- stitches ----------
/** The outline of a path (`d`: M, L, C, Q and Z only) as points [x, y] along it, `n` to a curve. */
function traced(d, n = 9) {
  const pts = [];
  for (const [, c, args] of d.matchAll(/([MLCQZ])([^MLCQZ]*)/g)) {
    const v = (args.match(/-?\d*\.?\d+/g) || []).map(Number);
    const step = { M: 2, L: 2, C: 6, Q: 4, Z: 0 }[c];
    for (let i = 0; step && i < v.length; i += step) {
      const p = v.slice(i, i + step);
      if (step === 2) {
        pts.push(p);
        continue;
      }
      const [x0, y0] = pts[pts.length - 1];
      for (let j = 1; j <= n; j++) {
        const [t, m] = [j / n, 1 - j / n];
        /** The curve's place at t along one axis: 0 for x, 1 for y. */
        const at = (k, from) =>
          step === 4
            ? m * m * from + 2 * m * t * p[k] + t * t * p[2 + k]
            : m ** 3 * from + 3 * m * m * t * p[k] + 3 * m * t * t * p[2 + k] + t ** 3 * p[4 + k];
        pts.push([at(0, x0), at(1, y0)]);
      }
    }
  }
  return pts;
}
/**
 * Threads laid side by side across a shape (`pts`: the points of its outline), in direction `a`
 * (degrees, 0 is up), `gap` apart: [x0, y0, x1, y1] each.
 */
function laid(pts, a, gap) {
  const [c, s] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
  // turned so that the threads run straight up and down
  const turnedPts = pts.map(([x, y]) => [x * c + y * s, y * c - x * s]);
  const xs = turnedPts.map(([x]) => x);
  const out = [];
  for (let x = Math.min(...xs) + gap * 0.5; x < Math.max(...xs); x += gap) {
    const cuts = [];
    turnedPts.forEach(([x0, y0], i) => {
      // where the edge from this corner to the next one crosses the thread at x
      const [x1, y1] = turnedPts[(i + 1) % turnedPts.length];
      if (x0 <= x !== x1 <= x) cuts.push(y0 + ((x - x0) / (x1 - x0)) * (y1 - y0));
    });
    cuts.sort((p, q) => p - q);
    for (let i = 0; i + 1 < cuts.length; i += 2) {
      const [y0, y1] = [cuts[i], cuts[i + 1]];
      out.push([x * c - y0 * s, y0 * c + x * s, x * c - y1 * s, y1 * c + x * s]);
    }
  }
  return out;
}
/** A list of threads ([x0, y0, x1, y1] each) as path data. */
const strands = (list) =>
  list.map(([a, b, c, d]) => `M${tenth(a)} ${tenth(b)}L${tenth(c)} ${tenth(d)}`).join('');

const THREAD = 1.7; // how thick a thread is, in the cloth's units
// Skeins of thread: [in the shade, the thread, where it shines].
const SKEINS = {
  cream: ['#c9a98a', '#f7e6cc', '#fffaf0'],
  gold: ['#b06a12', '#f5b22e', '#ffe08a'],
  orange: ['#a8431a', '#f0803a', '#ffb878'],
  coral: ['#a82c3c', '#f2636a', '#ffa39a'],
  pink: ['#b04a80', '#f59ac0', '#ffd0e2'],
  leaf: ['#3a6a32', '#7dbb55', '#bfe48a'],
  moss: ['#1f5a48', '#3f9a78', '#86d3aa'],
  sky: ['#2f6aa0', '#6db8e8', '#bfe6ff'],
  blue: ['#2f3f8f', '#5b78dc', '#a5baff'],
  brown: ['#6a3a1c', '#b87440', '#e8b27a'],
  mulberry: ['#4a1640', '#8a3a7c', '#b562a5'],
};

/**
 * A shape (path data, or its points) filled with satin stitch: threads side by side from edge to
 * edge in direction `a`, `w` thick and `gap` apart, in one of SKEINS (or three colours like one),
 * shining along their middles (`shine`: how much of each).
 */
function satin(shape, a, skein, { gap = THREAD * 0.92, w = THREAD, shine = 0.42 } = {}) {
  const pts = typeof shape === 'string' ? traced(shape) : shape;
  const [dark, thread, light] = SKEINS[skein] || skein;
  const all = laid(pts, a, gap);
  /** The middle `t` of a thread. */
  const middle = ([x0, y0, x1, y1], t) => {
    const [m, n] = [(1 - t) / 2, (1 + t) / 2];
    return [x0 + (x1 - x0) * m, y0 + (y1 - y0) * m, x0 + (x1 - x0) * n, y0 + (y1 - y0) * n];
  };
  return (
    `<path d="M${pts.map(([x, y]) => `${tenth(x)} ${tenth(y)}`).join('L')}Z" style="fill:${dark};stroke:${dark};stroke-width:${THREAD * 0.7};stroke-linejoin:round"/>` +
    line(strands(all.filter((_, i) => i % 2)), thread, w) +
    line(strands(all.filter((_, i) => !(i % 2))), mix(thread, dark, 0.22), w) +
    line(strands(all.filter((_, i) => i % 3 !== 1).map((s) => middle(s, shine))), light, w * 0.62, 0.75)
  );
}
/**
 * A big shape filled with rows of short stitches, like fur: in direction `a`, each about `long`,
 * `gap` apart, in one of SKEINS.
 */
function fur(r, shape, a, skein, long = 9, gap = THREAD * 0.86) {
  const pts = typeof shape === 'string' ? traced(shape) : shape;
  const [dark, thread, light] = SKEINS[skein] || skein;
  const lots = [[], [], []];
  for (const [x0, y0, x1, y1] of laid(pts, a, gap)) {
    const far = Math.hypot(x1 - x0, y1 - y0);
    for (let t = -r() * long; t < far;) {
      const l = long * between(r, 0.65, 1.3);
      const [p, q] = [Math.max(0, t) / far, Math.min(far, t + l) / far];
      if (q > p)
        lots[Math.floor(r() * 2.6)].push([
          x0 + (x1 - x0) * p,
          y0 + (y1 - y0) * p,
          x0 + (x1 - x0) * q,
          y0 + (y1 - y0) * q,
        ]);
      t += l;
    }
  }
  return (
    `<path d="M${pts.map(([x, y]) => `${tenth(x)} ${tenth(y)}`).join('L')}Z" style="fill:${mix(thread, dark, 0.5)};stroke:${dark};stroke-width:${THREAD * 0.7};stroke-linejoin:round"/>` +
    line(strands(lots[0]), thread, THREAD) +
    line(strands(lots[1]), mix(thread, dark, 0.28), THREAD) +
    line(strands(lots[2]), light, THREAD * 0.85)
  );
}
/**
 * A line of stem stitch along points, `w` thick: short slanting stitches, each lying a little over
 * the last, like a cord.
 */
function cord(pts, skein, w = THREAD * 1.5) {
  const [dark, thread, light] = SKEINS[skein] || skein;
  let [stitches, shine] = ['', ''];
  let [px, py] = pts[0];
  let left = 0;
  for (const [x, y] of pts.slice(1)) {
    const far = Math.hypot(x - px, y - py);
    const [ux, uy] = [(x - px) / (far || 1), (y - py) / (far || 1)];
    for (let t = left; t < far; t += w * 1.5) {
      const [mx, my] = [px + ux * t, py + uy * t];
      const [ax, ay] = [ux * w * 1.05 - uy * w * 0.3, uy * w * 1.05 + ux * w * 0.3];
      stitches += `M${tenth(mx - ax)} ${tenth(my - ay)}L${tenth(mx + ax)} ${tenth(my + ay)}`;
      shine += `M${tenth(mx - ax * 0.4)} ${tenth(my - ay * 0.4)}L${tenth(mx + ax * 0.4)} ${tenth(my + ay * 0.4)}`;
      left = t + w * 1.5 - far;
    }
    [px, py] = [x, y];
  }
  return (
    line(`M${pts.map(([x, y]) => `${tenth(x)} ${tenth(y)}`).join('L')}`, dark, w * 1.5) +
    line(stitches, thread, w * 0.92) +
    line(shine, light, w * 0.42, 0.8)
  );
}
/** French knots at each of `spots` ([x, y]), `q` round: a little coil of thread. */
const knots = (spots, skein, q = 1.7) => {
  const [dark, thread, light] = SKEINS[skein] || skein;
  return (
    area(spots.map(([x, y]) => ring(x, y, q * 1.12)).join(''), dark) +
    area(spots.map(([x, y]) => ring(x - q * 0.08, y - q * 0.1, q * 0.92)).join(''), thread) +
    line(
      spots
        .map(
          ([x, y]) =>
            `M${tenth(x - q * 0.5)} ${tenth(y + q * 0.1)}Q${tenth(x - q * 0.3)} ${tenth(y - q * 0.6)} ${tenth(x + q * 0.35)} ${tenth(y - q * 0.35)}`
        )
        .join(''),
      light,
      q * 0.36,
      0.9
    )
  );
};

// ---------- what's sewn ----------
/** A petal's outline: `long` from its root at (0, 0) up, `wide` across, `blunt` (0 to 1) at its tip. */
const petal = (long, wide, blunt = 0.6) =>
  `M0 0C${fx(-wide * 0.35)} ${fx(-long * 0.2)} ${fx(-wide * 0.62)} ${fx(-long * 0.52)} ${fx(-wide * 0.5)} ${fx(-long * (0.62 + blunt * 0.2))}C${fx(-wide * 0.42)} ${fx(-long * (0.8 + blunt * 0.2))} ${fx(-wide * 0.2 * blunt)} ${fx(-long)} 0 ${fx(-long)}C${fx(wide * 0.2 * blunt)} ${fx(-long)} ${fx(wide * 0.42)} ${fx(-long * (0.8 + blunt * 0.2))} ${fx(wide * 0.5)} ${fx(-long * (0.62 + blunt * 0.2))}C${fx(wide * 0.62)} ${fx(-long * 0.52)} ${fx(wide * 0.35)} ${fx(-long * 0.2)} 0 0Z`;
/**
 * A shape (`d`, path data) turned `a` degrees about (0, 0), `q` times as big and moved to (x, y),
 * as points: so that its stitches can be laid at an angle of their own.
 */
const placed = (d, a, x = 0, y = 0, q = 1) => traced(moved(d, x, y, q, a), 7);

/**
 * The shadow something sewn throws on the cloth: its outline (`d`, path data) again, a little down
 * and to the right; `o`: how dark (0 to 1).
 */
const raised = (d, o = 0.28) =>
  `<path transform="translate(1.2 1.8)" d="${d}" style="fill:#22061c;fill-opacity:${o};stroke:#22061c;stroke-opacity:${o};stroke-width:2.2;stroke-linejoin:round"/>`;

/**
 * A round flower of `n` petals, `q` from its middle to their tips: two rings of petals, `outer` and
 * `inner`, and a heart of knots (each in one of SKEINS).
 */
function rosette(q, n, outer, inner, heart) {
  let h = raised(ring(0, 0, q * 0.95));
  for (let i = 0; i < n; i++)
    h += satin(placed(petal(q, (q * 5) / n, 0.85), (i * 360) / n), (i * 360) / n, outer);
  for (let i = 0; i < n; i++)
    h += satin(
      placed(petal(q * 0.56, (q * 2.6) / n, 0.4), ((i + 0.5) * 360) / n),
      ((i + 0.5) * 360) / n,
      inner
    );
  const spots = [[0, 0], ...Array.from({ length: 6 }, (_, i) => go(0, 0, i * 60, q * 0.14))];
  return h + disc(0, 0, q * 0.23, SKEINS[heart][0]) + knots(spots, heart, q * 0.075);
}
/** A daisy: `n` long thin petals, `q` from its middle to their tips, round a big heart. */
function daisy(q, n, petals, heart) {
  let h = raised(ring(0, 0, q * 0.8), 0.18);
  for (let i = 0; i < n; i++)
    h += satin(placed(petal(q, (q * 4.4) / n, 0.7), (i * 360) / n), (i * 360) / n, petals, { gap: THREAD });
  const spots = [
    [0, 0],
    ...Array.from({ length: 6 }, (_, i) => go(0, 0, i * 60, q * 0.16)),
    ...Array.from({ length: 10 }, (_, i) => go(0, 0, i * 36 + 12, q * 0.3)),
  ];
  return h + disc(0, 0, q * 0.36, SKEINS[heart][0]) + knots(spots, heart, q * 0.082);
}
/**
 * A leaf sewn in two halves, their stitches slanting up from its rib: `long` from its root at (0,
 * 0) up, `wide` across, in one of SKEINS.
 */
function leaf(long, wide, skein) {
  /** One side of it (`s`): 1 the right, -1 the left. */
  const half = (s) =>
    `M0 0C${fx(s * wide * 0.42)} ${fx(-long * 0.16)} ${fx(s * wide * 0.62)} ${fx(-long * 0.55)} 0 ${fx(-long)}Z`;
  const [dark, thread, light] = SKEINS[skein];
  return (
    raised(`${half(-1)}${half(1)}`) +
    satin(half(-1), -38, skein, { shine: 0.5 }) +
    satin(half(1), 38, [dark, mix(thread, dark, 0.3), thread], { shine: 0.5 }) +
    line(`M0 0V${fx(-long * 0.96)}`, light, THREAD * 0.7, 0.9)
  );
}
/**
 * A tulip from the side, its root at (0, 0): two petals curling out (`sides`) and one between
 * (`middle`), and three knots on threads over it (`dots`), each in one of SKEINS.
 */
const tulip = (sides, middle, dots) =>
  line('M0-26L-7-39M0-26V-43M0-26L7-39', SKEINS[dots][1], THREAD * 0.7) +
  knots(
    [
      [-7.5, -40.5],
      [0, -45],
      [7.5, -40.5],
    ],
    dots,
    2.4
  ) +
  raised('M0 0C-14-1-22-14-19-32C-12-28-6-22 0-31C6-22 12-28 19-32C22-14 14-1 0 0Z') +
  satin('M0 0C-14 -1 -22 -14 -19 -32C-10 -26 -4 -14 0 0Z', -22, sides) +
  satin('M0 0C14 -1 22 -14 19 -32C10 -26 4 -14 0 0Z', 22, sides) +
  satin('M0 0C-11 -8 -10 -24 0 -32C10 -24 11 -8 0 0Z', 0, middle) +
  knots(
    [
      [0, -9],
      [0, -15],
      [0, -21],
    ],
    dots,
    1.5
  );
/** A bud in one of SKEINS on the end of its stalk at (0, 0), 20 long: `green` at its foot. */
const bud = (skein, green) =>
  raised(petal(20, 13, 0.3)) +
  satin(petal(20, 13, 0.3), 0, skein) +
  satin('M0 1C-7 -1 -8 -8 -6 -12C-3 -8 3 -8 6 -12C8 -8 7 -1 0 1Z', 0, green);
/**
 * A bellflower in one of SKEINS hanging from (0, 0), 24 long, with three knots under it (`dots`).
 */
const bell = (skein, dots) =>
  raised('M0 0C-8 2-8 12-13 22C-8 25-5 21 0 25C5 21 8 25 13 22C8 12 8 2 0 0Z') +
  satin('M0 0C-8 2 -8 12 -13 22C-8 25 -5 21 -2 24C-3 14 -2 6 0 0Z', 12, skein) +
  satin('M0 0C8 2 8 12 13 22C8 25 5 21 2 24C3 14 2 6 0 0Z', -12, skein) +
  satin('M0 0C-4 8 -4 18 0 25C4 18 4 8 0 0Z', 0, skein) +
  knots(
    [
      [-5, 28],
      [0, 30],
      [5, 28],
    ],
    dots,
    1.6
  );

// A bird, facing right, its feet at (0, 0): 90 wide and 70 tall. Its wing is by itself, about the shoulder.
const BIRD_BODY =
  'M-24 -20C-20 -36 -4 -44 8 -42C10 -54 22 -60 31 -54C38 -49 37 -40 33 -34C30 -16 14 -7 -4 -9C-16 -10 -24 -14 -24 -20Z';
const BIRD = [
  // tail, legs
  ...[
    [272, 44, 'gold'],
    [259, 46, 'coral'],
    [246, 42, 'cream'],
    [234, 34, 'moss'],
  ].map(([a, l, c]) => satin(placed(petal(l, 11, 0.5), a, -19, -20), a, c)),
  cord(traced('M4 -9L2 -1M12 -10L12 -1'.replace('M12 -10L12 -1', '')), 'gold', 1.8) +
    cord(
      [
        [13, -11],
        [13, -1],
      ],
      'gold',
      1.8
    ),
  raised(BIRD_BODY),
  // back, breast, cheek
  fur(seeded(3), BIRD_BODY, 72, 'blue', 9),
  satin('M33 -36C31 -17 15 -8 -3 -9.5C10 -13 18 -22 21 -34C25 -38 30 -38 33 -36Z', 118, 'orange'),
  satin('M17 -45C18 -53 26 -56 31 -51C34 -47 33 -40 28 -38C22 -37 17 -39 17 -45Z', 96, 'sky'),
  // beak, eye, crest
  satin('M34 -50L47 -44.5L34.5 -41Z', 100, 'gold'),
  disc(27, -47, 3.6, '#fff4dc') + knots([[27.3, -47]], ['#170a1c', '#2b1430', '#8f7fa6'], 2),
  line('M17-55L11-64M20-57L18-67M24-58L26-67', SKEINS.coral[1], THREAD * 0.8) +
    knots(
      [
        [10.5, -65],
        [18, -68.5],
        [26.5, -68.5],
      ],
      'coral',
      2.2
    ),
  // a collar of knots
  knots(
    [
      [13, -39],
      [15.5, -34.5],
      [19, -31],
      [23.5, -29],
      [28.5, -28.5],
    ],
    'cream',
    1.5
  ),
].join('');
const BIRD_WING =
  raised('M8 -34C-6 -44 -30 -38 -44 -22C-30 -16 -8 -14 6 -20C14 -24 14 -30 8 -34Z') +
  satin('M8 -34C-6 -44 -30 -38 -44 -22C-30 -16 -8 -14 6 -20C14 -24 14 -30 8 -34Z', 80, 'moss') +
  [
    [-8, -22, 262, 34],
    [-3, -25, 266, 30],
    [3, -27, 272, 24],
  ]
    .map(([x, y, a, l], i) => satin(placed(petal(l, 10, 0.6), a, x, y), a, ['cream', 'gold', 'coral'][i]))
    .join('') +
  satin('M9 -34C2 -39 -7 -37 -10 -30C-9 -23 0 -19 6 -21C13 -24 14 -30 9 -34Z', 60, 'leaf') +
  knots(
    [
      [-4, -30],
      [0, -27],
      [4, -30],
      [1, -33],
    ],
    'cream',
    1.4
  );

// A hare sitting up, facing right, its feet at y = 0: 80 wide, 100 tall. Its ears are by themselves, about their roots.
const HARE_BODY =
  'M-31 0C-40 -10 -39 -30 -27 -40C-16 -49 0 -47 10 -43C18 -39 22 -30 21 -20C20 -12 20 -6 21 0Z';
const HARE_HEAD =
  'M5 -42C1 -56 12 -66 23 -63C32 -60 40 -52 39 -46.5C38 -41 28 -38 19 -37C12 -36.5 7 -38 5 -42Z';
const HARE = [
  // the tail: short stitches all round
  knots([[-34, -11]], 'cream', 6.5) +
    line(
      Array.from({ length: 22 }, (_, i) => {
        // one stitch of the tail, from near its middle out
        const [x, y] = go(-35, -11, i * 16.4, 8.5 + (i % 3));
        const [p, q] = go(-35, -11, i * 16.4, 2.5);
        return `M${tenth(p)} ${tenth(q)}L${tenth(x)} ${tenth(y)}`;
      }).join(''),
      '#fffaf0',
      THREAD
    ),
  raised(`${HARE_BODY}${HARE_HEAD}`),
  fur(seeded(8), HARE_BODY, 62, 'cream', 10),
  // front leg, haunch, hind foot
  fur(seeded(9), 'M9 0C10 -12 6 -24 12 -34C18 -34 22 -28 21 -20C20 -12 21 -6 25 0Z', 6, 'cream', 9),
  fur(
    seeded(10),
    'M-30 0C-38 -12 -32 -32 -15 -32C0 -32 6 -15 -1 0Z',
    20,
    ['#c9a98a', '#fff3df', '#ffffff'],
    10
  ),
  satin('M-25 1C-24 -7 -8 -7 8 -3.5C11 -2 11 1 8 1Z', 88, 'cream'),
  // a flower on its haunch
  line('M-15-5V-13', SKEINS.moss[1], THREAD) +
    put(rosette(8.5, 6, 'coral', 'gold', 'cream').replace(/^<path[^>]*>/, ''), -15, -18, 1) +
    satin(placed(petal(8, 5, 0), -60, -15, -6), -60, 'moss') +
    satin(placed(petal(8, 5, 0), 60, -15, -6), 60, 'moss'),
  // the head, cheek and nose, an eye
  fur(seeded(11), HARE_HEAD, 78, 'cream', 7),
  satin('M10 -44C12 -49 19 -50 22 -45C22 -40 13 -38 10 -44Z', 80, 'pink', { gap: THREAD * 1.1 }),
  disc(26, -53.5, 3.9, '#fffaf0') + knots([[26.4, -53.3]], ['#2a0f1c', '#4a2030', '#d9b8b0'], 2.5),
  satin('M36 -50C39.5 -50 40.5 -46.5 38.5 -44.5C36 -45 35 -48 36 -50Z', 80, 'pink'),
  line('M34-44L46-41M34-45.5L47-46M33-43L43-37', '#fffaf0', 0.7, 0.9),
  // a collar
  line('M6-39Q14-31 22-36', SKEINS.moss[0], THREAD * 2.3) +
    knots(
      [
        [8, -37],
        [12, -34.3],
        [16.5, -33.7],
        [20.5, -35],
      ],
      'gold',
      1.7
    ),
].join('');
const HARE_EARS = [
  satin(placed(petal(46, 13, 0.35), -26, 12, -58), -26, ['#a8876a', '#e6d0b2', '#f7e6cc']),
  satin(placed(petal(48, 14, 0.35), -8, 17, -60), -8, 'cream') +
    satin(placed(petal(38, 7, 0.3), -8, 17, -63), -8, 'pink'),
].join('');

// A butterfly from above, its wings about its middle (0, 0): one side of it, 26 wide.
const FLUTTER_WING =
  raised('M1-2C6-16 22-20 26-12C27-4 16 1 1 1ZM1 1C12 0 20 6 18 13C14 19 5 13 1 3Z') +
  satin('M1 -2C6 -16 22 -20 26 -12C27 -4 16 1 1 1Z', 60, 'gold') +
  satin('M1 1C12 0 20 6 18 13C14 19 5 13 1 3Z', 125, 'orange') +
  knots(
    [
      [18, -11.5],
      [12, -8],
    ],
    'coral',
    2
  ) +
  knots([[12.5, 8.5]], 'cream', 1.7);
const FLUTTER_BODY =
  satin('M-1.6 -8C-1.6 -10 1.6 -10 1.6 -8L1.2 9L0 12L-1.2 9Z', 90, 'brown') +
  line('M-.6-9Q-3-15-7-16M.6-9Q3-15 7-16', SKEINS.brown[1], 0.9) +
  knots(
    [
      [-7.5, -16.5],
      [7.5, -16.5],
    ],
    'gold',
    1.3
  );

/**
 * One of the motifs below, put at (x, y), `q` times as big and turned `a` degrees; `flip` -1:
 * turned over, left for right.
 */
const stamp = (name, x, y, q = 1, a = 0, flip = 1) =>
  `<use href="#bz-motif-${name}" transform="translate(${tenth(x)} ${tenth(y)}) rotate(${tenth(a)}) scale(${+(q * flip).toFixed(2)} ${+q.toFixed(2)})"/>`;

// What's sewn more than once: drawn here, and stamped where it's wanted.
const SEWN = {
  leaf: () => leaf(34, 19, 'leaf'), // a leaf
  moss: () => leaf(34, 19, 'moss'), // the same leaf in moss green
  rose: () => rosette(34, 8, 'coral', 'gold', 'cream'), // a big coral rose
  blue: () => rosette(22, 6, 'sky', 'cream', 'gold'), // a small sky-blue flower
  pinks: () => rosette(26, 7, 'pink', 'coral', 'gold'), // a pink one, a little bigger
  daisy: () => daisy(19, 12, 'cream', 'gold'), // a daisy
  tulip: () => tulip('coral', 'orange', 'gold'), // a coral tulip
  violet: () => tulip('blue', 'sky', 'cream'), // the same tulip in blue
  bud: () => bud('pink', 'leaf'), // a pink bud
  golden: () => bud('gold', 'moss'), // a golden bud
  bell: () => bell('sky', 'gold'), // a bellflower
};

/** Points along a stem that winds from (x0, y0) to (x1, y1), `q` to each side, `n` bends. */
function winding(x0, y0, x1, y1, q, n) {
  const steps = Math.max(12, Math.round(Math.hypot(x1 - x0, y1 - y0) / 9));
  const [dx, dy] = [x1 - x0, y1 - y0];
  const far = Math.hypot(dx, dy);
  return Array.from({ length: steps + 1 }, (_, i) => {
    // the point a part `t` of the way along: on the straight line, moved to one side of it
    const t = i / steps;
    const off = Math.sin(t * Math.PI * n) * q;
    return [x0 + dx * t - (dy / far) * off, y0 + dy * t + (dx / far) * off];
  });
}
/**
 * Leaves by turns on both sides of a stem (`pts`: its points), every `every` units from `from` on,
 * each about `size` times as big as they're drawn.
 */
function leaves(pts, every, from, size, r) {
  let h = '';
  let [run, next, side] = [0, from, 1];
  for (let i = 1; i < pts.length; i++) {
    const [[x0, y0], [x1, y1]] = [pts[i - 1], pts[i]];
    run += Math.hypot(x1 - x0, y1 - y0);
    if (run < next) continue;
    const way = (Math.atan2(x1 - x0, y0 - y1) * 180) / Math.PI;
    h += stamp(
      side > 0 ? 'leaf' : 'moss',
      x1,
      y1,
      size * between(r, 0.82, 1.1),
      way + side * between(r, 46, 66)
    );
    next += every;
    side = -side;
  }
  return h;
}

/** Where things go on the cloth, in a window of this shape and size (in its own units, `u` px each). */
function clothPlan() {
  const { W, H, M, wide } = view();
  const u = M / (wide ? 500 : 412);
  const [w, h] = [W / u, H / u];
  return {
    W,
    H,
    M,
    wide,
    u,
    w,
    h,
    perch: [wide ? 74 : 50, h * (wide ? 0.6 : 0.572)],
    bird: wide ? 1 : 0.84,
    hare: wide ? 1 : 0.9,
    apart: wide ? 78 : 64,
  };
}

/**
 * The left side of the cloth, for clothPlan()'s plan: a vine up its edge, flowers in the corners
 * and along the top. (The right side is the same, turned round.)
 */
function clothSide(r, { w, h, wide, perch: [bx, by] }) {
  const vine = winding(26, h - 60, 26, 64, 9, wide ? 3 : 5);
  const garland = winding(58, 22, w / 2, 20, 7, Math.max(2, Math.round(w / 190)));
  const branch = traced(`M24 ${by + 26}C36 ${by + 16} 50 ${by + 6} ${bx + 40} ${by + 3}`);
  let art =
    cord(garland, 'moss') +
    leaves(garland, 27, 22, 0.72, r) +
    cord(vine, 'moss', THREAD * 1.8) +
    leaves(vine, 29, 26, 0.84, r) +
    cord(branch, 'brown', THREAD * 1.7) +
    stamp('leaf', bx + 38, by + 4, 0.62, 62) +
    stamp('moss', bx + 24, by + 5, 0.6, 128) +
    stamp('golden', bx + 41, by + 3, 0.62, 96);
  // along the garland: daisies and buds by turns, hanging a little under it
  const n = Math.max(2, Math.round((w / 2 - 90) / 62));
  for (let i = 0; i < n; i++) {
    const x = 96 + ((i + 0.35) * (w / 2 - 100)) / n;
    art += i % 2 ? stamp('bell', x, 27, 0.8, between(r, -8, 8)) : stamp('daisy', x, 24, 0.82);
  }
  // up the vine
  for (const [id, x, t, q, a] of [
    ['blue', 24, wide ? 0.38 : 0.26, 0.86, 0],
    ['bell', 38, wide ? 0.27 : 0.355, 0.9, -14],
    ['daisy', 20, wide ? 0.47 : 0.45, 0.95, 0],
    ['pinks', 24, wide ? 0.745 : 0.69, 0.84, 0],
    // (one more where there's room for it above the corner)
    ...(wide || h < 540 ? [] : [['blue', 22, 0.795, 0.7, 0]]),
  ])
    art += stamp(id, x, h * t, q, a);
  // the corners
  art +=
    [70, 104, 138, 172]
      .map((a, i) => stamp(i % 2 ? 'leaf' : 'moss', ...go(34, 34, a, 24), 1.05, a))
      .join('') +
    stamp('golden', 78, 50, 0.9, 118) +
    stamp('rose', 34, 34, 1.06) +
    [-14, 22, 58, 92]
      .map((a, i) => stamp(i % 2 ? 'moss' : 'leaf', ...go(38, h - 42, a, 24), 1.1, a))
      .join('') +
    cord(winding(70, h - 4, 82, h - 44, 3, 1), 'moss') +
    stamp('tulip', 82, h - 42, wide ? 1 : 0.86, 7) +
    stamp('moss', 74, h - 14, 0.75, 62) +
    stamp('pinks', 38, h - 40, 1.4);
  return art;
}

/**
 * What grows along the bottom between a corner and the hares, where there's room for it, for the
 * same plan.
 */
function clothMeadow(r, { w, h, apart, hare }) {
  const [from, to] = [112, w / 2 - apart - 58 * hare];
  const n = Math.floor((to - from) / 40);
  let art = '';
  for (let i = 0; i < n; i++) {
    const x = from + ((i + 0.5) * (to - from)) / n;
    const tall = [62, 38, 74, 46, 56][i % 5];
    const top = h - 6 - tall;
    art +=
      cord(winding(x - 3, h - 5, x, top, 3, 1), 'moss', THREAD * 1.3) +
      stamp('leaf', x - 1, h - 8 - tall * 0.3, 0.72, -52) +
      stamp('moss', x, h - 8 - tall * 0.5, 0.66, 54);
    art += [
      stamp('daisy', x, top, 0.95),
      stamp('violet', x, top + 4, 0.7),
      stamp('pinks', x, top, 0.8),
      stamp('tulip', x, top + 4, 0.74),
      stamp('blue', x, top, 0.9),
    ][i % 5];
  }
  return art;
}

// ---------- the needle at work ----------
// The needle, its point at (0, 0), 68 long, and its thread: from the eye, round and into the cloth where the last stitch went.
const NEEDLE =
  `<path d="M0-61C15-73 27-52 18-33C11-17-13-22-15 0V4" style="stroke:#22061c;stroke-opacity:.3;stroke-width:3.2;transform:translate(1.5px,2px)"/><path d="M0-61C15-73 27-52 18-33C11-17-13-22-15 0V4" class="bz-yarn" style="stroke-width:2.3;stroke-linecap:round"/>` +
  area(
    'M0 1C-1.4-14-2.7-40-2.7-56C-2.7-65-1.5-68.5 0-68.5C1.5-68.5 2.7-65 2.7-56C2.7-40 1.4-14 0 1Z',
    '#cfd6e2'
  ) +
  area('M0 1C.3-14 .6-40 .6-68C2-67 2.7-63 2.7-56C2.7-40 1.4-14 0 1Z', '#8b94a8') +
  line('M-1.3-20L-1.7-50', '#fff', 0.9) +
  area('M0-66C-1.3-65-1.3-57 0-56C1.3-57 1.3-65 0-66Z', '#3a1433') +
  `<path d="M-.8-61.5H1" class="bz-yarn" style="stroke-width:2.3"/>`;

/** A heart, 34 wide, about its middle, in five bands of stitches: for sewing one after another. */
const HEART = (() => {
  const whole = traced('M0 15C-10 7 -19 0 -17 -8C-15 -16 -4 -16 0 -8C4 -16 15 -16 17 -8C19 0 10 7 0 15Z');
  /** The part of the heart between x0 and x1. */
  const slice = (x0, x1) => laid(whole, 0, THREAD * 0.92).filter(([x]) => x >= x0 && x < x1);
  return [-18, -10.5, -3.6, 3.6, 10.5].map((x0, i) => {
    // one band from x0 on, in pink or coral by turns: its stitches, and where the needle goes in
    // for it
    const list = slice(x0, x0 + 7.3);
    const [dark, thread, light] = SKEINS[i % 2 ? 'coral' : 'pink'];
    const mid = list[Math.floor(list.length / 2)];
    return [
      line(strands(list), dark, THREAD * 1.7) +
        line(strands(list), thread, THREAD) +
        line(
          strands(list.map(([x, y, , y1]) => [x, y + (y1 - y) * 0.3, x, y + (y1 - y) * 0.62])),
          light,
          THREAD * 0.6,
          0.8
        ),
      [mid[2], mid[3]],
    ];
  });
})();

/**
 * A flower of `n` petals to be sewn one at a time, `q` from its middle to their tips: its stitches in
 * the order they're made, each [drawing, where the needle goes in, its thread (if it isn't the
 * flower's own)]. The threads (from SKEINS) of its petals (`outer`), of a smaller ring of them if it
 * has one (`inner`), and of the knots in its middle (`heart`). `leafy`: it has two leaves.
 */
function sewingOrder(q, n, outer, inner, heart, leafy = false) {
  const list = [];
  // (the leaves first: the petals go over their ends)
  if (leafy)
    for (const a of [114, -114])
      list.push([turned(leaf(q * 1.65, q * 0.85, 'leaf'), a), go(0, 0, a, q * 1.65), 'leaf']);
  for (let i = 0; i < n; i++)
    list.push([
      satin(placed(petal(q, (q * 5) / n, 0.8), (i * 360) / n), (i * 360) / n, outer),
      go(0, 0, (i * 360) / n, q),
    ]);
  if (inner)
    for (let i = 0; i < 2; i++) {
      const half = Array.from({ length: Math.ceil((n - i) / 2) }, (_, j) => ((j * 2 + i + 0.5) * 360) / n);
      list.push([
        half.map((a) => satin(placed(petal(q * 0.56, (q * 2.6) / n, 0.4), a), a, inner)).join(''),
        go(0, 0, half[0], q * 0.55),
      ]);
    }
  const spots = [[0, 0], ...Array.from({ length: 6 }, (_, i) => go(0, 0, i * 60, q * 0.16))];
  list.push([disc(0, 0, q * 0.27, SKEINS[heart][0]) + knots(spots, heart, q * 0.085), [0, 0]]);
  return list;
}

/**
 * What the needle sews, and where (in the cloth's units), for the same plan: { x, y, skein, steps
 * }. The first is between the hares.
 */
function samplers({ w, h, wide }) {
  const mid = wide ? 0.47 : 0.553;
  const side = wide ? 0.08 : 0.12; // how far the next two are from the middle
  return [
    { x: w / 2, y: h - 64, skein: 'gold', steps: sewingOrder(23, 8, 'gold', 'coral', 'cream') },
    {
      x: w * (0.5 - side),
      y: h * mid,
      skein: 'sky',
      steps: sewingOrder(15, 6, 'sky', null, 'gold', true),
    },
    {
      x: w * (0.5 + side),
      y: h * mid,
      skein: 'cream',
      steps: sewingOrder(15.5, 9, 'cream', null, 'orange', true),
    },
    { x: w / 2, y: wide ? 62 : 56, skein: 'coral', steps: HEART },
  ];
}

/**
 * Needlework: keep the needle in the scene in `box` going. Stitch by stitch it goes down through
 * the cloth, comes up at the next place, and what it has sewn is there; it does one flower, goes on
 * to the next, and when all of them are done it rests, they're unpicked, and it begins again.
 * Returns what stops it.
 */
function keepSewing(box) {
  const needle = box.querySelector('.bz-needle');
  const shuttle = needle?.querySelector('.bz-shuttle');
  if (!shuttle?.animate) return;
  const pieces = [...box.querySelectorAll('.bz-sewn')];
  const STITCH = 900; // ms
  let timer = 0;
  let moving = null; // the animation that's playing
  /** After `ms`, go on with `then` (if the cloth is still there). */
  const wait = (ms, then) => (timer = setTimeout(() => needle.isConnected && then(), ms));
  /** Where the needle goes in for a piece, as a transform. */
  const spot = (piece) => `translate(${piece.dataset.at}) rotate(24deg)`;
  /** Put the needle at a piece, with that piece's thread in it. */
  const goTo = (piece) => {
    needle.style.transform = spot(piece);
    needle.style.setProperty('--yarn', piece.dataset.yarn);
  };
  /** One stitch: in where the needle is, out at piece `i`, and pulled tight; then the next one. */
  const stitch = (i) => {
    const under = { transform: 'translateY(84%)' };
    // (with the last one still there, for a moment, the browser would leave this one to the page: 60
    // frames a second for the whole of the stitch)
    moving?.cancel();
    moving = shuttle.animate(
      [
        { transform: 'none', easing: 'ease-in' },
        { ...under, offset: 0.36 },
        { ...under, offset: 0.5, easing: 'ease-out' },
        { transform: 'none' },
      ],
      { duration: STITCH }
    );
    wait(STITCH * 0.42, () => {
      // (the needle is under the cloth now) out at the piece's place
      goTo(pieces[i]);
      wait(STITCH * 0.2, () => {
        // up again: what it has sewn is there
        pieces[i].classList.add('bz-done');
        wait(STITCH * 0.38, () => next(i + 1));
      });
    });
  };
  /** On to piece `i`: a stitch, after going across the cloth if it's in another flower. */
  const next = (i) => {
    if (i >= pieces.length) return wait(9000, unpick);
    if (i === 0 || pieces[i].dataset.of === pieces[i - 1].dataset.of) return stitch(i);
    const from = needle.style.transform;
    goTo(pieces[i]);
    moving = needle.animate([{ transform: from }, { transform: spot(pieces[i]) }], {
      duration: 1600,
      easing: 'ease-in-out',
    });
    wait(1600, () => stitch(i));
  };
  /** All of it undone, and from the beginning again. */
  const unpick = () => {
    pieces.forEach((piece) => piece.classList.remove('bz-done'));
    goTo(pieces[0]);
    wait(1600, () => next(0));
  };
  unpick();
  // (what stops it)
  return () => {
    clearTimeout(timer);
    moving?.cancel();
  };
}

/**
 * A sewn butterfly, `q` px to its unit, flitting about a place (x, y) as far as `far` px ([across,
 * down]) in `secs`, `delay` seconds from the start: its wings beat by themselves.
 */
const flutterer = (x, y, q, far, secs, delay) =>
  el(
    'bz-flit',
    {
      left: `${fx(x)}px`,
      top: `${fx(y)}px`,
      '--dx': `${fx(far[0])}px`,
      '--dy': `${fx(far[1])}px`,
      '--d': `${secs}s`,
      '--delay': `${delay}s`,
    },
    [1, -1]
      // the wing on the right (1) and the one on the left (-1)
      .map((s) =>
        sprite(
          'bz-wingbeat',
          s > 0 ? 0 : -29 * q,
          -20 * q,
          29 * q,
          38 * q,
          `${s > 0 ? 0 : -29} -20 29 38`,
          put(FLUTTER_WING, 0, 0, s, 1),
          { 'transform-origin': s > 0 ? '0 50%' : '100% 50%' }
        )
      )
      .join('') + sprite('bz-still', -10 * q, -19 * q, 20 * q, 33 * q, '-10 -19 20 33', FLUTTER_BODY)
  );

/**
 * Needlework: flowers, birds and hares sewn in bright thread on a mulberry
 * cloth, satin stitch and knots, with a hem of running stitches; two
 * butterflies that have come loose, and a needle always sewing in one flower
 * more.
 */
function needlework(r) {
  const p = clothPlan();
  const { W, H, u, w, h, wide, apart, hare, perch, bird } = p;
  layout.needlework = p;
  const side = clothSide(r, p) + clothMeadow(r, p);
  // the hem: a line of running stitches all round
  const hem = `M9 6H${tenth(w - 9)}Q${tenth(w - 6)} 6 ${tenth(w - 6)} 9V${tenth(h - 9)}Q${tenth(w - 6)} ${tenth(h - 6)} ${tenth(w - 9)} ${tenth(h - 6)}H9Q6 ${tenth(h - 6)} 6 ${tenth(h - 9)}V9Q6 6 9 6Z`;
  const running = 'stroke-dasharray:7 5.5';
  // the stalk of the first flower that's sewn is there already
  const stalk =
    cord(winding(w / 2 - 1, h - 8, w / 2, h - 60, 3, 1), 'moss', THREAD * 1.6) +
    stamp('leaf', w / 2 - 1, h - 14, 0.85, -44) +
    stamp('moss', w / 2, h - 22, 0.8, 46);
  const still =
    `<g transform="scale(${+u.toFixed(4)})">` +
    `<rect width="${tenth(w)}" height="${tenth(h)}" style="fill:url(#bz-sprigs)"/>` +
    `<path transform="translate(.8 1.4)" d="${hem}" style="stroke:#2a0a24;stroke-opacity:.45;stroke-width:2.4;stroke-linecap:round;${running}"/><path d="${hem}" style="stroke:${SKEINS.cream[1]};stroke-width:2;stroke-linecap:round;${running}"/>` +
    `<g id="bz-side">${side}</g><use href="#bz-side" transform="translate(${tenth(w)} 0) scale(-1 1)"/>${stalk}</g>`;
  let moves = '';
  // what the needle sews, a piece for each stitch
  const work = samplers(p);
  work.forEach(({ x, y, skein, steps }, i) => {
    // all the pieces of one flower, with what keepSewing needs to know about each: where the needle
    // goes in for it, which flower it's of, and the colour of its thread
    const q = 26;
    for (const [art, [ax, ay], thread = skein] of steps)
      moves += sprite(
        'bz-sewn',
        (x - q) * u,
        (y - q) * u,
        q * 2 * u,
        q * 2 * u,
        `${-q} ${-q} ${q * 2} ${q * 2}`,
        art
      ).replace(
        '<div ',
        `<div data-at="${fx((x + ax) * u)}px,${fx((y + ay) * u)}px" data-of="${i}" data-yarn="${SKEINS[thread][1]}" `
      );
  });
  for (const s of [1, -1]) {
    // a bird, its feet on the branch, its wing by itself, and the thread it trails when it flies
    const [x, y] = [s > 0 ? perch[0] : w - perch[0], perch[1] + 6];
    const q = bird * u;
    /** One of its layers: the class it moves by (`cls`), and its drawing. */
    const layer = (cls, art) =>
      `<div class="${cls}"><svg viewBox="-70 -74 140 80">${put(art, 0, 0, s, 1)}</svg></div>`;
    moves += el(
      'bz-bird',
      {
        left: `${fx(x * u - 70 * q)}px`,
        top: `${fx(y * u - 74 * q)}px`,
        width: `${fx(140 * q)}px`,
        height: `${fx(80 * q)}px`,
        '--m': s,
        '--w': `${W}px`,
        '--h': `${H}px`,
      },
      layer(
        'bz-trail',
        line('M-52-18C-66-34-76 4-92-14S-116-30-128-10S-152 0-160-16', SKEINS.gold[0], 3) +
          line('M-52-18C-66-34-76 4-92-14S-116-30-128-10S-152 0-160-16', SKEINS.gold[1], 2)
      ) +
        layer('bz-still', BIRD) +
        layer('bz-wing', BIRD_WING)
    );
    const [hx, hy, k] = [(w / 2 - s * apart) * u, (h - 9) * u, hare * u];
    moves += el(
      'bz-hare',
      {
        left: `${fx(hx - 54 * k)}px`,
        top: `${fx(hy - 112 * k)}px`,
        width: `${fx(108 * k)}px`,
        height: `${fx(118 * k)}px`,
        '--m': s,
        '--delay': `${s > 0 ? 0 : -3.4}s`,
      },
      `<div class="bz-ears" style="transform-origin:${s > 0 ? 64 : 36}% 45%"><svg viewBox="-54 -112 108 118">${put(HARE_EARS, 0, 0, s, 1)}</svg></div><svg viewBox="-54 -112 108 118">${put(HARE, 0, 0, s, 1)}</svg>`
    );
  }
  moves +=
    flutterer(W * 0.3, H * (wide ? 0.3 : 0.5), u * 0.62, [W * 0.28, -H * 0.05], 17, -3) +
    // (this one below the garland)
    flutterer(
      W * 0.7,
      wide ? H * 0.2 : Math.max(H * 0.115, 86 * u),
      u * 0.54,
      [-W * 0.34, H * 0.045],
      21,
      -11
    );
  // the needle, over all of it, in a box whose foot is the cloth: it goes out of sight there
  const { x, y, steps } = work[0];
  const [ax, ay] = steps[0][1];
  moves += el(
    'bz-needle',
    {
      '--yarn': SKEINS[work[0].skein][1],
      transform: `translate(${fx((x + ax) * u)}px,${fx((y + ay) * u)}px) rotate(24deg)`,
    },
    el(
      'bz-pierced',
      {
        left: `${fx(-32 * u)}px`,
        top: `${fx(-80 * u)}px`,
        width: `${fx(64 * u)}px`,
        height: `${fx(80 * u)}px`,
      },
      sprite('bz-shuttle', 0, 0, 64 * u, 80 * u, '-32 -80 64 80', NEEDLE)
    )
  );
  const sprig =
    [0, 90, 180, 270]
      .map((a) => satin(placed(petal(7, 5.5, 0.5), a + 45, 0, 0), a + 45, 'mulberry', { shine: 0 }))
      .join('') + knots([[0, 0]], 'mulberry', 1.5);
  const scene =
    defs(
      `<pattern id="bz-sprigs" width="64" height="84" patternUnits="userSpaceOnUse"><g transform="translate(16 21)">${sprig}</g><g transform="translate(48 63)">${sprig}</g></pattern>` +
        Object.entries(SEWN)
          .map(([name, sewn]) => `<g id="bz-motif-${name}">${sewn()}</g>`)
          .join('')
    ) +
    el('bz-cloth', { '--thread': `${fx(Math.max(2, u * 2.1))}px` }) +
    `<svg class="bg-full" viewBox="0 0 ${W} ${H}">${still}</svg>` +
    moves;
  return { html: scene, after: keepSewing };
}

// ---------- the win ----------
/**
 * A reel of thread in one of SKEINS, 44 across, seen from one end and a little to the side: all but
 * its near end, which turns.
 */
const reel = (skein) => {
  const [dark, thread, light] = SKEINS[skein];
  return (
    disc(-10, -3, 19, '#8a5528') +
    disc(-10, -3, 19, '#5e3716', 19, 0.35) +
    disc(-9, -3, 17.5, '#a96d38') +
    line('M-8-2.5L-1-.3', dark, 32) +
    line('M-7.5-2.3L-1-.3', thread, 30) +
    line(
      Array.from(
        { length: 5 },
        (_, i) => `M${-10.5 + i * 2.3} ${-17.3 + i * 0.6}A15 15 0 0 0 ${-10.5 + i * 2.3} ${12.3 + i * 0.6}`
      ).join(''),
      dark,
      0.9,
      0.7
    ) +
    line('M-16-11Q-13-15.5-8-16.5', light, 2, 0.7)
  );
};
/** ...and its near end: turned wood, a hole, and the maker's label in the thread's colour. */
const REEL_END = (skein) =>
  disc(0, 0, 19, '#7a4a22') +
  disc(0, 0, 17.8, '#d9a263') +
  disc(0, 0, 17.8, '#b87f43', 17.8, 0.35) +
  disc(0, 0, 13.2, '#f6e8cc') +
  area(
    [0, 60, 120, 180, 240, 300].map((a) => oval(...go(0, 0, a, 8.3), 1.9, 3.6, a)).join(''),
    SKEINS[skein][1]
  ) +
  `<circle r="12" style="stroke:${SKEINS[skein][0]};stroke-width:1"/>` +
  disc(0, 0, 4.2, '#7a4a22') +
  disc(0, 0, 3.1, '#2a0f1f') +
  line('M-15.5-4Q-13-12-5-15', '#f3cf95', 1.5, 0.9);

/**
 * Thread in one of SKEINS that has come off a reel in loops, from x = 0 to `long`, lying on y = 0.
 */
function loops(r, long, skein) {
  const [dark, thread, light] = SKEINS[skein];
  let d = 'M-10 0';
  const [step, q] = [between(r, 58, 72), between(r, 11, 15)];
  // (a circle rolled along: each loop goes up, back over itself, and on)
  for (let i = 1; i <= (long + 40) * 0.5; i++) {
    const x = -10 + i * 2;
    const a = (x / step) * Math.PI * 2;
    d += `L${tenth(x + Math.sin(a) * q * 1.5)} ${tenth(-q + Math.cos(a) * q)}`;
  }
  return (
    `<path transform="translate(1 2)" d="${d}" style="stroke:#22061c;stroke-opacity:.35;stroke-width:3.4;stroke-linejoin:round"/>` +
    line(d, dark, 3.2) +
    line(d, thread, 2.2) +
    `<path d="${d}" style="stroke:${light};stroke-width:.9;stroke-dasharray:3 4"/>`
  );
}

/**
 * The win: reels of thread roll across from both sides, coming undone in loops behind them, the sewn
 * birds take off from the cloth with a thread still trailing, and the hares hop.
 */
function needleworkWin(r) {
  const p = layout.needlework;
  if (!p) return '';
  const { W, H, u, wide } = p;
  const q = u * (wide ? 1.15 : 1);
  const edge = 34 * q; // (they start and end this far past the edges)
  const run = W + edge * 2;
  return (
    wide
      ? [
          [0.93, 1, 'gold', 0],
          [0.74, -1, 'sky', 0.35],
          [0.5, 1, 'coral', 0.6],
          [0.27, -1, 'cream', 0.15],
          [0.1, 1, 'pink', 0.45],
        ]
      : [
          [0.955, 1, 'gold', 0],
          [0.875, -1, 'sky', 0.35],
          [0.6, 1, 'coral', 0.6],
          [0.225, -1, 'cream', 0.2],
          [0.095, 1, 'pink', 0.45],
        ]
  )
    .map(([t, s, skein, wait]) => {
      // a row that comes undone: its loops go, and a reel rolls along it and winds up the thread.
      // t: how far down the screen it is; s: does the reel come from the left (1) or the right
      // (-1)?
      const secs = 2.3;
      const vars = { '--t': `${wait}s`, '--d': `${secs}s` };
      const box = 46 * q;
      return el(
        'bz-run',
        {
          left: `${fx(-edge)}px`,
          top: `${fx(H * t - box / 2)}px`,
          width: `${fx(run)}px`,
          height: `${fx(box)}px`,
          ...(s < 0 && { transform: 'scaleX(-1)' }),
        },
        el(
          'bz-undone',
          vars,
          sprite('bz-undoing', 0, 0, run, box, `0 -30 ${tenth(run / q)} 46`, loops(r, run / q, skein), vars)
        ) +
          el(
            'bz-reel',
            {
              left: `${fx(-box / 2)}px`,
              width: `${fx(box)}px`,
              height: `${fx(box)}px`,
              '--far': `${fx(run)}px`,
              ...vars,
            },
            sprite('bz-still', 0, 0, box, box, '-30 -23 46 46', reel(skein)) +
              sprite('bz-wheel', 0, 0, box, box, '-30 -23 46 46', REEL_END(skein), {
                'transform-origin': `${fx((30 / 46) * 100)}% 50%`,
                '--a': deg((run / q / (Math.PI * 2 * 19)) * 360),
                ...vars,
              })
          )
      );
    })
    .join('');
}

// ======================================================================
// Shortwave
// ======================================================================

// The paint, glass and light on the set.
const SET_PAINT =
  // its olive panels, lit from above, and the wall behind it
  lin('bz-drab', [
    [0, '#686b44'],
    [0.14, '#585b38'],
    [1, '#454828'],
  ]) +
  lin('bz-wall', [
    [0, '#1f1e0f'],
    [1, '#39331a'],
  ]) +
  // the light of a valve, of the one with mercury in it, and behind the dial
  rad('bz-ember', [
    [0, '#ffe2a0', 0.95],
    [0.22, '#ffab4a', 0.6],
    [0.6, '#ff7a1c', 0.17],
    [1, '#ff6a10', 0],
  ]) +
  rad('bz-mercury', [
    [0, '#efeaff', 0.95],
    [0.3, '#9a94ff', 0.6],
    [0.65, '#6466ff', 0.18],
    [1, '#4a4cff', 0],
  ]) +
  rad(
    'bz-backlit',
    [
      [0, '#b86a1a'],
      [0.5, '#7e4310'],
      [1, '#3a1d08'],
    ],
    0.5,
    0.6,
    0.7
  ) +
  lin('bz-chrome', [
    [0, '#f3f0df'],
    [0.4, '#a9a792'],
    [0.55, '#65644f'],
    [1, '#c9c6b0'],
  ]) +
  lin('bz-black', [
    [0, '#45443d'],
    [0.16, '#282722'],
    [1, '#131310'],
  ]) +
  lin('bz-face', [
    [0, '#f2d79c'],
    [1, '#c99346'],
  ]) +
  rad('bz-screenlit', [
    [0, '#2f7a4a'],
    [0.65, '#173d22'],
    [1, '#07140a'],
  ]) +
  rad('bz-night', [
    [0, '#20321d'],
    [1, '#0d160c'],
  ]) +
  rad('bz-gleam', [
    [0, '#c9ffd2', 0.85],
    [0.3, '#86f2a0', 0.4],
    [1, '#86f2a0', 0],
  ]) +
  rad('bz-target', [
    [0, '#d8ffe0'],
    [0.45, '#6ff59a'],
    [1, '#2fb562'],
  ]);

// ---------- lettering ----------
// The words and numbers on the set: each letter is a few strokes, 6 units high and so many wide, as
// an engraver's machine cuts them. All the words in a colour are then one path, and look the same on
// every device.
const STROKES = {
  A: [4, 'M0 6L2 0L4 6M.8 4L3.2 4'],
  B: [4, 'M0 0L0 6L2.4 6Q4 6 4 4.5Q4 3 2.4 3L0 3M0 0L2.2 0Q3.6 0 3.6 1.5Q3.6 3 2.2 3'],
  C: [4, 'M4 1.2Q3.4 0 2 0Q0 0 0 3Q0 6 2 6Q3.4 6 4 4.8'],
  D: [4, 'M0 0L0 6L1.8 6Q4 6 4 3Q4 0 1.8 0Z'],
  E: [3.6, 'M3.6 0L0 0L0 6L3.6 6M0 3L3 3'],
  F: [3.6, 'M3.6 0L0 0L0 6M0 3L3 3'],
  G: [4, 'M4 1.2Q3.4 0 2 0Q0 0 0 3Q0 6 2 6Q4 6 4 4L4 3.3L2.3 3.3'],
  H: [4, 'M0 0L0 6M4 0L4 6M0 3L4 3'],
  I: [0.6, 'M.3 0L.3 6'],
  J: [3.2, 'M3.2 0L3.2 4.4Q3.2 6 1.6 6Q.2 6 0 4.6'],
  K: [4, 'M0 0L0 6M3.8 0L0 3.6M1.5 2.4L4 6'],
  L: [3.4, 'M0 0L0 6L3.4 6'],
  M: [4.6, 'M0 6L0 0L2.3 3.6L4.6 0L4.6 6'],
  N: [4, 'M0 6L0 0L4 6L4 0'],
  O: [4.2, 'M2.1 0Q0 0 0 3Q0 6 2.1 6Q4.2 6 4.2 3Q4.2 0 2.1 0Z'],
  P: [4, 'M0 6L0 0L2.3 0Q4 0 4 1.7Q4 3.4 2.3 3.4L0 3.4'],
  Q: [4.2, 'M2.1 0Q0 0 0 3Q0 6 2.1 6Q4.2 6 4.2 3Q4.2 0 2.1 0ZM2.6 4.4L4.3 6.4'],
  R: [4, 'M0 6L0 0L2.3 0Q4 0 4 1.7Q4 3.4 2.3 3.4L0 3.4M2.1 3.4L4 6'],
  S: [4, 'M3.8 1.1Q3.2 0 2 0Q.2 0 .2 1.5Q.2 2.7 2 3Q4 3.3 4 4.5Q4 6 2 6Q.5 6 0 4.9'],
  T: [4, 'M0 0L4 0M2 0L2 6'],
  U: [4, 'M0 0L0 4Q0 6 2 6Q4 6 4 4L4 0'],
  V: [4, 'M0 0L2 6L4 0'],
  W: [5.2, 'M0 0L1.3 6L2.6 1.5L3.9 6L5.2 0'],
  X: [4, 'M0 0L4 6M4 0L0 6'],
  Y: [4, 'M0 0L2 3L4 0M2 3L2 6'],
  Z: [4, 'M0 0L4 0L0 6L4 6'],
  0: [3.8, 'M1.9 0Q0 0 0 3Q0 6 1.9 6Q3.8 6 3.8 3Q3.8 0 1.9 0Z'],
  1: [2, 'M.2 1.3L1.6 0L1.6 6'],
  2: [3.8, 'M.1 1.4Q.4 0 2 0Q3.8 0 3.8 1.7Q3.8 2.8 2.6 3.9L0 6L3.9 6'],
  3: [3.8, 'M.2 .9Q.8 0 2 0Q3.7 0 3.7 1.5Q3.7 2.9 1.8 2.9Q3.9 2.9 3.9 4.4Q3.9 6 2 6Q.6 6 0 4.9'],
  4: [3.9, 'M3 6L3 0L0 4.2L3.9 4.2'],
  5: [3.8, 'M3.6 0L.5 0L.2 2.8Q1 2.2 2 2.2Q3.9 2.2 3.9 4Q3.9 6 1.9 6Q.6 6 0 5'],
  6: [3.8, 'M3.6 .8Q3 0 2.1 0Q0 0 0 3.6Q0 6 2 6Q3.9 6 3.9 4.2Q3.9 2.5 2.1 2.5Q.4 2.5 0 4'],
  7: [3.8, 'M0 0L3.9 0L1.5 6'],
  8: [
    3.8,
    'M2 2.8Q.3 2.8 .3 1.4Q.3 0 2 0Q3.7 0 3.7 1.4Q3.7 2.8 2 2.8Q0 2.8 0 4.4Q0 6 2 6Q4 6 4 4.4Q4 2.8 2 2.8Z',
  ],
  9: [3.8, 'M.4 5.2Q1 6 1.9 6Q3.9 6 3.9 2.4Q3.9 0 2 0Q0 0 0 1.8Q0 3.5 1.9 3.5Q3.5 3.5 3.9 2'],
  '.': [0.4, 'M.2 5.9L.2 6'],
  '+': [3.6, 'M0 3L3.6 3M1.8 1.2L1.8 4.8'],
};
const LETTER_GAP = 1.8; // between two letters
/** How wide some words (`text`) are in letters `q` high. */
const wordsWide = (text, q) =>
  ([...text].reduce((sum, c) => sum + (STROKES[c]?.[0] ?? 2) + LETTER_GAP, -LETTER_GAP) * q) / 6;
/**
 * Words (`text`) as path data, in letters `q` high standing on y. `to`: they begin at x (0), are
 * centred on it (0.5) or end there (1).
 */
function lettered(text, x, y, q, to = 0) {
  let at = x - wordsWide(text, q) * to;
  return [...text]
    .map((c) => {
      // one letter, at its place; the next one starts where it ends
      const [w, d] = STROKES[c] ?? [2, ''];
      const letter = moved(d, at, y - q, q / 6);
      at += ((w + LETTER_GAP) * q) / 6;
      return letter;
    })
    .join('');
}

// ---------- pencils for round things ----------
/** Part of a circle of `q` about (x, y): from angle a round to b (degrees, 0 is up, clockwise). */
const arc = (x, y, q, a, b) =>
  `M${go(x, y, a, q).map(fx).join(' ')}A${fx(q)} ${fx(q)} 0 ${b - a > 180 ? 1 : 0} 1 ${go(x, y, b, q).map(fx).join(' ')}`;
/**
 * Marks round a circle about (x, y): a short line at each of `angles`, from radius q0 out to q1.
 */
const marks = (x, y, angles, q0, q1) =>
  angles
    .map((a) => `M${go(x, y, a, q0).map(tenth).join(' ')}L${go(x, y, a, q1).map(tenth).join(' ')}`)
    .join('');
/** `n` numbers from a to b, evenly spaced. */
const evenly = (a, b, n) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1));
/**
 * Light in a round pool about (x, y), in one of the lights above (`id`): it reaches `q` to its
 * sides and `ry` up and down; `o`: how strong (0 to 1).
 */
const pool = (id, x, y, q, o = 1, ry = q) =>
  `<ellipse cx="${fx(x)}" cy="${fx(y)}" rx="${fx(q)}" ry="${fx(ry)}" style="fill:url(#${id})${see('fill', o)}"/>`;
const CREAM = '#efe6c4'; // the paint in the engraving

// ---------- valves ----------
// Each stands on (0, 0): what's in the glass (`guts`), the glass itself, where it glows ([x, y,
// how far]) and in which light.
const BASE =
  slab(-18, -5, 36, 6, '#191914', 2) +
  slab(-13, -21, 26, 18, 'url(#bz-black)', 2.5) +
  slab(-13, -21, 26, 1.8, '#a5a28c', 0.9);
const VALVES = {
  // the one with a waist
  bottle: {
    guts:
      BASE +
      line('M-7-20V-36M7-20V-36M-2.5-20V-34M2.5-20V-34M-6-67V-77M6-67V-77', '#8f8d80', 0.9) +
      area('M-11-64H11L13-58V-38L11-33H-11L-13-38V-58Z', '#454339') +
      slab(-2, -63, 4, 29, '#ffb45a') +
      line('M-9.5-62V-35M9.5-62V-35M-5.8-63V-34M5.8-63V-34', '#6a675a', 1.1) +
      slab(-14, -67, 28, 2.4, '#dedbc8', 1, 0.8) +
      slab(-13, -33.5, 26, 2, '#dedbc8', 1, 0.6) +
      area('M-15-84C-14-93-7-98 0-98C7-98 14-93 15-84C8-79-8-79-15-84Z', '#e6e6da', 0.55),
    glass:
      'M-11-20C-12-27-21-31-21-45C-21-57-15-60-15-69V-84C-15-93-7-98 0-98C7-98 15-93 15-84V-69C15-60 21-57 21-45C21-31 12-27 11-20Z',
    shine: 'M-17-50C-17-57-11.5-61-11.5-70V-84',
    glow: [0, -48, 34],
  },
  // a straight one, its two wires showing at the ends of its plate
  tall: {
    guts:
      slab(-20, -5, 40, 6, '#191914', 2) +
      slab(-16, -17, 32, 14, 'url(#bz-black)', 2) +
      slab(-16.5, -19, 33, 4, 'url(#bz-chrome)', 1) +
      line('M-8-18V-28M8-18V-28M0-18V-28', '#8f8d80', 1) +
      slab(-10, -80, 20, 52, '#3f3d35', 1.5) +
      line('M-7-79V-29M7-79V-29M-3.3-79V-29M3.3-79V-29', '#625f52', 1) +
      slab(-15, -29, 5, 1.6, '#8f8d80') +
      slab(10, -29, 5, 1.6, '#8f8d80') +
      line('M-1.5-28V-23L1.5-20M-1.5-81V-87L1.5-89', '#ffcf7a', 1.8) +
      line('M0-76V-32', '#ff9c3e', 1.6, 0.8) +
      slab(-13, -83, 26, 2.4, '#dedbc8', 1, 0.8) +
      slab(-13, -28, 26, 2, '#dedbc8', 1, 0.6) +
      area('M-15-94C-14-102-7-105 0-105C7-105 14-102 15-94C8-90-8-90-15-94Z', '#dfe0d6', 0.5),
    glass: 'M-15-19V-92C-15-101-8-105 0-105C8-105 15-101 15-92V-19Z',
    shine: 'M-11-28V-91',
    glow: [0, -54, 36],
  },
  // a little one, with a point on top
  small: {
    guts:
      slab(-13, -6, 26, 7, 'url(#bz-chrome)', 2) +
      line('M-5-6V-13M0-6V-13M5-6V-13', '#8f8d80', 0.9) +
      slab(-7, -36, 6, 23, '#4a483e', 1) +
      slab(1, -36, 6, 23, '#4a483e', 1) +
      line('M-4-13V-10M4-13V-10M-4-36V-39M4-36V-39', '#ffcf7a', 1.7) +
      slab(-8.5, -38, 17, 1.8, '#dedbc8', 0.9, 0.8) +
      slab(-8.5, -14, 17, 1.6, '#dedbc8', 0.8, 0.6) +
      area('M-9.5-46C-8-50-3-52 0-52C3-52 8-50 9.5-46C5-44-5-44-9.5-46Z', '#dfe0d6', 0.5),
    glass: 'M-10-6V-44C-10-49-5-51.5-1.5-52L0-57L1.5-52C5-51.5 10-49 10-44V-6Z',
    shine: 'M-6.5-12V-43',
    glow: [0, -25, 22],
  },
  // a big round one with mercury in it, which lights up blue
  mercury: {
    guts:
      BASE +
      line('M-4-20V-37M4-20V-37', '#8f8d80', 1) +
      area('M-6-37H6L4.5-44H-4.5Z', '#6b6958') +
      line('M-3.5-45Q0-49 3.5-45', '#ffd08a', 2) +
      line('M0-101V-70', '#a5a28c', 1.6) +
      area('M-10-62H10L7.5-71H-7.5Z', '#55534a') +
      slab(-10, -63.5, 20, 2.2, '#8f8d80', 1),
    glass: 'M-10-20C-10-27-22-34-23-52C-24-72-11-79-7-84V-99H7V-84C11-79 24-72 23-52C22-34 10-27 10-20Z',
    shine: 'M-18-50C-18-62-11-71-8-74',
    glow: [0, -52, 36],
    light: 'bz-mercury',
    cap: slab(-8, -104, 16, 7, 'url(#bz-black)', 2) + slab(-5, -109, 10, 6, 'url(#bz-chrome)', 1.5),
  },
};
/** A valve (one of VALVES) as it stands there: all of it but its glow. */
const valve = ({ guts, glass, shine, cap = '' }) =>
  guts +
  area(glass, '#d9ecd0', 0.12) +
  line(glass, '#eef5e2', 0.9, 0.4) +
  line(shine, '#fff', 2.6, 0.5) +
  cap;

// ---------- the cat on top, where it's warm ----------
// Asleep, its foot at y = 0: about 130 wide. Its head and tail move by themselves.
const CAT_FUR = ['#bdb5a4', '#8f8677', '#786f61', '#efe9db']; // its coat, the shade on it, its stripes, and the white parts
const CAT_BODY = 'M-58 0C-69-20-57-42-27-46C4-49.5 35-44 45-24C51-12 51-4 47 0Z';
const CAT =
  area(CAT_BODY, CAT_FUR[0]) +
  area('M-60-4C-62-9-62-14-61-19C-42-5 18-2 48.5-11C50-5 49-2 47 0H-58Z', CAT_FUR[1], 0.7) +
  area(
    'M-36-45C-31-37-31-29-36-23C-42-29-44-37-43-43.5ZM-20-47C-15-38-15-29-20-23C-26-30-28-39-27-46ZM-3-47.6C2-39 2-29-3-23C-9-30-11-39-10-47.8ZM14-46C19-38 18-29 13-23C8-30 6-39 7-47ZM29-41C32-35 31-29 27-24C23-29 21-36 23-43.5Z',
    CAT_FUR[2],
    0.85
  ) +
  // its back leg tucked under, and the light of the valves along its back
  area('M-47 0C-54-18-38-30-23-25C-11-21-8-10-13 0Z', CAT_FUR[0]) +
  line('M-47-1C-54-18-38-30-23-25C-13-21.5-9-12-11.5-4', CAT_FUR[2], 1.4, 0.7) +
  disc(-13, -2.5, 11, CAT_FUR[3], 3.4) +
  line('M-59.5-20C-56-34-44-44-27-46', '#ffd9a0', 2.2, 0.7);
/** Its head, about its chin, with its eyes as in `eyes`. */
const catHead = (eyes) =>
  both(
    area('M5-16.5L19-28C21-22 21-14 18-8Z', CAT_FUR[0]) +
      area('M9.5-16.5L17.5-23.5C18.5-19 18.5-15 16.5-11Z', '#d79a90')
  ) +
  area('M-20-4C-20-14-12-19.5 0-19.5C12-19.5 20-14 20-4C20 7 11 12 0 12C-11 12-20 7-20-4Z', CAT_FUR[0]) +
  area('M-19.5-1C-17 8-9 12 0 12C9 12 17 8 19.5-1C16 5 8 7.5 0 7.5C-8 7.5-16 5-19.5-1Z', CAT_FUR[1], 0.55) +
  area(
    'M-1.8-19.5L-.8-10.5H.8L1.8-19.5ZM-8.5-18L-5.5-10.5L-3.8-11.5L-5-19ZM8.5-18L5.5-10.5L3.8-11.5L5-19Z',
    CAT_FUR[2],
    0.9
  ) +
  both(line('M19.5-3L14-2.5M19 1.5L13.8 1.5', CAT_FUR[2], 1.4, 0.8)) +
  both(disc(3.8, 4.6, 5.2, CAT_FUR[3], 4.3)) +
  area('M-2.5 .2H2.5L0 3Z', '#d98a80') +
  line('M0 3V4.8M0 4.8Q-2 6.8-4.4 5.8M0 4.8Q2 6.8 4.4 5.8', '#6b5f55', 0.9) +
  both(line('M8 4L23 1M8 5.5L23 6.5', '#fff', 0.5, 0.7)) +
  both(eyes);
const CAT_ASLEEP = catHead(shut(8.8, -5, 8, '#4a4038'));
const CAT_AWAKE = catHead(
  disc(8.8, -4.5, 4.3, '#e9d256') + disc(8.8, -4.5, 1.3, '#1d1a14', 3.7) + disc(7.6, -6.2, 1.1, '#fff')
);
const CAT_PAWS = [34, 53]
  .map(
    // one of the two front paws
    (x) =>
      disc(x, -1.5, 8, CAT_FUR[1], 4.8) +
      disc(x, -2.2, 7.6, CAT_FUR[3], 4.3) +
      line(`M${x - 2.5}-1V1M${x + 2.5}-1V1`, CAT_FUR[1], 0.9)
  )
  .join('');
const TAIL = 'M4-7C-9-8-11 6-9 20C-7 36-14 44-8 56';
const CAT_TAIL =
  line(TAIL, CAT_FUR[0], 9.5) +
  // (flat ends, or its rings look like beads on a string)
  `<path d="${TAIL}" style="stroke:${CAT_FUR[2]};stroke-width:9.5;stroke-opacity:.85;stroke-linecap:butt;stroke-dasharray:5 7.5"/>` +
  line('M-10 49C-9.5 52-9 54-8 56', CAT_FUR[2], 9.5);

// ---------- cards on the wall, from people it has talked to ----------
// Each picture is 42 x 26 about (0, 0).
const CARDS = [
  // a palm on a beach, hills, a sailing boat, a lighthouse, a cactus in the desert
  slab(-21, -13, 42, 26, '#8fd0d8') +
    disc(11, -5, 4, '#fff1b8') +
    area('M-21 6Q-6 1 21 7V13H-21Z', '#ecd296') +
    line('M-8 8Q-9 0-6-5', '#8a5f35', 1.8) +
    area(
      'M-6-5Q-13-9-17-3Q-11-5-6-5Q-13 0-13 4Q-8 0-6-5Q0 0 1 4Q0-3-6-5Q1-7 5-2Q2-10-6-5Q-6-11-11-12Q-7-9-6-5Z',
      '#3f8f4a'
    ),
  slab(-21, -13, 42, 26, '#f2c27a') +
    area('M-21 13V3L-9-9L2 4L9-3L21 8V13Z', '#7f6f9c') +
    area('M-13.2-4.8L-9-9L-5.2-4.5L-8-3L-10.5-5Z', '#fff'),
  slab(-21, -13, 42, 26, '#a9d3ea') +
    slab(-21, 5, 42, 8, '#3f7fa8') +
    area('M-9 3H9L6 7.5H-6Z', '#b5452f') +
    area('M0-10V2H8ZM-1.2-7V2H-7Z', '#fff') +
    line('M0-11V3', '#5b3b1d', 0.9),
  slab(-21, -13, 42, 26, '#39507e') +
    area('M4-7L21-12V-3Z', '#ffe9a0', 0.7) +
    area('M-21 13V7Q-6 2 10 9L13 13Z', '#5a6b4c') +
    area('M-3-5H3L4.5 6H-4.5Z', '#f4efe2') +
    area('M-3.4-1H3.4L3.9 2.5H-3.9Z', '#c9463a') +
    slab(-3, -9, 6, 4, '#ffd76a') +
    area('M-4-9H4L0-12.5Z', '#c9463a'),
  slab(-21, -13, 42, 26, '#f0b56b') +
    disc(-10, -4, 4.5, '#fff0c0') +
    area('M-21 13V6Q0 1 21 7V13Z', '#c9763a') +
    line('M7 8V-7M7 2H2V-3M7 0H12V-5', '#4d8a4a', 3.4),
];
/**
 * One of CARDS (`i`: which) pinned to the wall at (x, y), turned `a` degrees and `k` times as big.
 */
const pinned = (i, x, y, a, k = 1) =>
  turned(
    slab(x - 24.5 * k, y - 15.5 * k, 49 * k, 33 * k, '#0c0b05', 1, 0.45) +
      put(
        slab(-25, -17, 50, 34, '#e6dcc0', 1.5) +
          CARDS[i % CARDS.length] +
          disc(0.6, -14.2, 2.4, '#0c0b05', 2.4, 0.5) +
          disc(0, -15, 2.3, ['#c9463a', '#5f9a4a', '#d9a23c'][i % 3]),
        x,
        y,
        k
      ),
    a,
    x,
    y
  );

// ---------- the panels ----------
const SCREW =
  disc(0, 0.7, 4, '#1c1d0e', 4, 0.8) +
  disc(0, 0, 3.5, '#a09f83') +
  disc(-0.5, -0.6, 2.7, '#c4c2a6', 2.7, 0.7) +
  line('M-2.4 0H2.4', '#3a3a24', 1.1);
/** What the panels and the speaker are made of, for <defs>: wrinkled paint (light on one side of each fold, shade on the other), holes, and a screw. */
function setPieces(r) {
  const folds = Array.from({ length: 120 }, () => `M${tenth(r() * 56)} ${tenth(r() * 56)}h.01`).join('');
  return (
    `<pattern id="bz-crackle" width="56" height="56" patternUnits="userSpaceOnUse">${line(folds, '#000', 1.7, 0.13)}<g transform="translate(-.7 -.9)">${line(folds, '#fff', 1.3, 0.1)}</g></pattern>` +
    `<pattern id="bz-holes" width="7" height="7" patternUnits="userSpaceOnUse">${area(ring(1.75, 1.75, 1.45) + ring(5.25, 5.25, 1.45), '#0a0a06')}${line('M.6 2.6A1.5 1.5 0 0 0 2.9 2.6M4.1 6.1A1.5 1.5 0 0 0 6.4 6.1', '#6d6b4d', 0.5, 0.7)}</pattern>` +
    `<g id="bz-screw">${SCREW}</g>`
  );
}
/** A panel of the set, w x h from (x, y): olive paint on steel, worn at the edges, and a screw in each corner (unless `screws` is false). */
function plate(r, x, y, w, h, screws = true) {
  // chips in the paint: small, sharp and mostly near a corner
  let worn = '';
  for (let i = 0; i < 9; i++) {
    const [cx, cy] =
      r() < 0.6
        ? [x + (r() < 0.5 ? 0 : w) + between(r, -7, 7), y + (r() < 0.5 ? 1.5 : h - 1.5)]
        : [x + between(r, 12, w - 12), y + (r() < 0.5 ? 1 : h - 1)];
    const q = between(r, 1.2, 3.6);
    if (cx < x + 2 || cx > x + w - 2) continue;
    worn += `M${fx(cx - q)} ${fx(cy)}L${fx(cx - q * 0.3)} ${fx(cy - q * 0.4)}L${fx(cx + q)} ${fx(cy - q * 0.1)}L${fx(cx + q * 0.2)} ${fx(cy + q * 0.45)}Z`;
  }
  /** Paint all over it: a gradient or a pattern. */
  const all = (paint) =>
    `<rect x="${fx(x)}" y="${fx(y)}" width="${fx(w)}" height="${fx(h)}" rx="5" style="fill:${paint}"/>`;
  return (
    slab(x - 1.5, y - 0.5, w + 3, h + 3.5, '#14150a', 6.5, 0.75) +
    all('url(#bz-drab)') +
    all('url(#bz-crackle)') +
    line(`M${fx(x + 5)} ${fx(y + 0.9)}H${fx(x + w - 5)}`, '#b2b386', 1.1, 0.7) +
    line(`M${fx(x + 5)} ${fx(y + h - 0.9)}H${fx(x + w - 5)}`, '#20210f', 1.1, 0.7) +
    area(worn, '#b5b194', 0.75) +
    (screws ? [0, 1, 2, 3] : [])
      .map(
        (i) =>
          `<use href="#bz-screw" transform="translate(${fx(x + (i % 2 ? w - 8 : 8))} ${fx(y + (i < 2 ? 8 : h - 8))}) rotate(${Math.round(between(r, -90, 90))})"/>`
      )
      .join('')
  );
}

// ---------- the dial ----------
// Names of cities that are the same in English and in Spanish.
const PLACES = [
  'LIMA',
  'OSLO',
  'DAKAR',
  'QUITO',
  'PERTH',
  'DELHI',
  'MADRID',
  'NAIROBI',
  'MANILA',
  'HONOLULU',
  'LAGOS',
  'DARWIN',
  'OSAKA',
  'CARACAS',
  'HELSINKI',
  'LA PAZ',
  'BOSTON',
  'RIGA',
  'ANKARA',
  'COLOMBO',
  'MONTREAL',
  'SUVA',
  'HOBART',
  'RABAT',
  'DENVER',
  'LUANDA',
  'SANTIAGO',
  'APIA',
  'OMSK',
  'DURBAN',
];
// The bands, each a row of the dial: how many metres, and where its numbers begin.
const BANDS = [
  ['49', 5.4],
  ['41', 6.8],
  ['31', 9.2],
  ['25', 11.4],
  ['19', 14.8],
  ['16', 17.2],
];
const OURS = 0.62; // where our own station is, as a part of the way along the dial

/**
 * The dial, w x h with its top left at (0, 0): its glass and frame, the bands with their numbers and
 * the names of cities. `run`: where the needle can go ([from, to] in x); `ours`: where our station's
 * name is.
 */
function dial(r, w, h) {
  const rows = Math.max(3, Math.min(BANDS.length, Math.floor((h - 14) / 27)));
  const run = [34, w - 18];
  const long = run[1] - run[0];
  const tall = (h - 16) / rows;
  let names = shuffled(r, PLACES);
  const mine = Math.floor(rows / 2);
  let [text, numbers, lines, dots] = ['', '', '', ''];
  let ours;
  for (let i = 0; i < rows; i++) {
    const y = 8 + tall * (i + 0.56);
    const [metres, from] = BANDS[i];
    const n = Math.max(4, Math.round(long / 66)); // how many numbers
    lines += `M${run[0]} ${fx(y)}H${fx(run[1])}` + marksAlong(run[0], long, y, n);
    text += lettered(metres, 13, y + 3.5, 7);
    for (let j = 0; j < n; j++)
      numbers += lettered(
        (from + j * (n > 7 ? 0.1 : 0.2)).toFixed(1),
        run[0] + (long * (j + 0.5)) / n,
        y + 10.5,
        5.2,
        0.5
      );
    // cities along it, wherever there's room
    const taken = i === mine ? [run[0] + long * OURS - 50, run[0] + long * OURS + 50] : [Infinity, Infinity];
    if (i === mine) ours = [run[0] + long * OURS, y];
    let x = run[0] + between(r, 4, 26);
    for (;;) {
      if (!names.length) names = shuffled(r, PLACES); // (a wide dial has room for them all, and more)
      const wide = wordsWide(names[0], 5.6);
      if (x + wide > taken[0] && x < taken[1]) x = taken[1] + between(r, 0, 10);
      if (x + wide > run[1] - 2) break;
      text += lettered(names.shift(), x, y - 4.6, 5.6);
      dots += ring(x + wide / 2, y, 1.7);
      x += wide + between(r, 14, 44);
    }
  }
  const [ox, oy] = ours;
  const art =
    slab(-7, -7, w + 14, h + 14, '#1b1c0e', 9, 0.8) +
    slab(-5, -5, w + 10, h + 10, 'url(#bz-chrome)', 8) +
    slab(-2.5, -2.5, w + 5, h + 5, '#1a0f05', 6) +
    `<rect width="${fx(w)}" height="${fx(h)}" rx="4.5" style="fill:url(#bz-backlit)"/>` +
    line(lines, '#ffb658', 0.8, 0.75) +
    line(numbers, '#ffb95e', 0.8, 0.75) +
    line(text, '#ffd998', 0.9, 0.78) +
    area(dots, '#ffe6ae') +
    line(lettered('LETTERSPHERE', ox, oy - 4.6, 5.6, 0.5), '#ffd998', 0.9, 0.78) +
    area(
      `M${fx(ox - 3)} ${fx(oy - 2.6)}L${fx(ox + 3)} ${fx(oy - 2.6)}L${fx(ox)} ${fx(oy + 2.2)}Z`,
      '#ff8a5a'
    );
  // the light on the glass
  const shine = area(
    `M${fx(w * 0.1)} 0H${fx(w * 0.3)}L${fx(w * 0.3 - h * 0.5)} ${fx(h)}H${fx(w * 0.1 - h * 0.5 > 0 ? w * 0.1 - h * 0.5 : 0)}ZM${fx(w * 0.34)} 0H${fx(w * 0.37)}L${fx(w * 0.37 - h * 0.5)} ${fx(h)}H${fx(w * 0.34 - h * 0.5)}Z`,
    '#fff',
    0.06
  );
  return { art: art + shine, run, ours };
}
/** The dial's needle, `h` tall, about x = 0. */
const dialNeedle = (h) =>
  slab(-6, 1, 12, h - 2, '#ff5a30', 6, 0.16) +
  slab(-1.2, 1, 2.4, h - 2, '#ff4a26') +
  slab(-0.5, 1, 0.9, h - 2, '#ffc0a0') +
  area(`M-5 1H5L0 8ZM-5 ${fx(h - 1)}H5L0 ${fx(h - 8)}Z`, '#ff6a3c');
/**
 * The marks along a band at `y`, `long` from x, for `n` numbers: a tall one at each, small ones
 * between.
 */
function marksAlong(x, long, y, n) {
  let d = '';
  for (let i = 0; i <= n * 5; i++) {
    const at = x + (long * i) / (n * 5);
    const tall = i % 5 === 0 ? 2 : (i * 2) % 5 === 0 ? 3.4 : 2.2;
    d += `M${tenth(at)} ${tenth(y)}v${tall}`;
  }
  return d;
}

// ---------- the instruments ----------
// Each fills a square of 110 about (0, 0): `still` is what doesn't move, and `moves` (if there is
// any) what does, for a place on the screen (x, y) and a size (`k` px to a unit).

/**
 * Something from an instrument that turns by itself, as the class `cls` says: its box [a, b, w, h]
 * and where it turns (`about`) are in the instrument's units, whose middle is at (x, y) on the
 * screen, `k` px to a unit. `vars`: more CSS for it.
 */
const turning = (cls, x, y, k, [a, b, w, h], about, art, vars = {}) =>
  sprite(cls, x + a * k, y + b * k, w * k, h * k, `${a} ${b} ${w} ${h}`, art, {
    ...vars,
    'transform-origin': `${fx((about[0] - a) * k)}px ${fx((about[1] - b) * k)}px`,
  });

/**
 * A meter: `numbers` along its scale, what it measures (`unit`), and the class its needle moves by
 * (`cls`).
 */
const meter = (numbers, unit, cls) => {
  const angles = evenly(-38, 38, numbers.length);
  return {
    still:
      slab(-51, -43, 102, 92, '#14150a', 10, 0.55) +
      slab(-50, -46, 100, 92, 'url(#bz-black)', 9) +
      line('M-43-44.5H43', '#8b897b', 1, 0.6) +
      slab(-43, -39, 86, 56, '#0d0c08', 5) +
      slab(-42, -38, 84, 54, 'url(#bz-face)', 4) +
      line(arc(0, 28, 46, -38, 38), '#3a2a14', 1.1) +
      line(marks(0, 28, evenly(-38, 38, numbers.length * 4 - 3), 46, 49), '#3a2a14', 0.8) +
      line(marks(0, 28, angles, 46, 51), '#3a2a14', 1.2) +
      line(arc(0, 28, 43.5, 15, 38), '#c23a26', 3) +
      line(
        // (long ones a little smaller and further in, clear of the frame)
        numbers
          .map((n, i) =>
            n.length > 2
              ? lettered(n, ...go(0, 30.5, angles[i] * 0.95, 56), 4.2, 0.3)
              : lettered(n, ...go(0, 30.5, angles[i], 56.5), 5, 0.5)
          )
          .join(''),
        '#3a2a14',
        0.9
      ) +
      line(lettered(unit, 0, 7, 7.5, 0.5), '#3a2a14', 1.2) +
      // the cover over the needle's end
      area('M-50 16H-15Q0 4 15 16H50V37Q50 46 41 46H-41Q-50 46-50 37Z', 'url(#bz-black)') +
      line('M-50 16.5H-15Q0 4.5 15 16.5H50', '#77756a', 0.9, 0.7) +
      put(`<use href="#bz-screw"/>`, 0, 25, 1.3) +
      area('M-40-36H4L-22 14H-40Z', '#fff', 0.13),
    /** Its needle. */
    moves: (x, y, k) =>
      turning(
        cls,
        x,
        y,
        k,
        [-4, -28, 8, 42],
        [0, 28],
        line('M1 0V-24', '#000', 1.4, 0.25) + line('M0 12V-26', '#a02418', 1.6)
      ),
  };
};

/** A round knob of radius `q` about (x, y), its pointer at angle `a`. */
const knobTop = (x, y, q, a) =>
  disc(x + q * 0.1, y + q * 0.26, q * 1.06, '#0c0d05', q * 1.06, 0.5) +
  disc(x, y, q, 'url(#bz-black)') +
  line(marks(x, y, evenly(0, 345, 24), q * 0.86, q * 0.98), '#0c0c09', q * 0.075) +
  disc(x, y, q * 0.74, '#33322c') +
  `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(q * 0.74)}" style="stroke:#6d6b60;stroke-width:${fx(q * 0.05)};stroke-opacity:.8"/>` +
  line(marks(x, y, [a], q * 0.2, q * 0.94), '#f4eed6', q * 0.15) +
  line(arc(x, y, q * 0.6, -70, -15), '#fff', q * 0.08, 0.35);
/** The same with marks round it, and its name (if it has one) under it. */
const knob = (x, y, q, a, name = '') =>
  line(marks(x, y, evenly(-140, 140, 11), q * 1.2, q * 1.42), CREAM, q * 0.075, 0.8) +
  knobTop(x, y, q, a) +
  line(lettered(name, x, y + q * 2, q * 0.42, 0.5), CREAM, q * 0.075);
/** A switch at (x, y), up or down, with its name under it. */
const toggle = (x, y, up, name) =>
  disc(x, y + 1.5, 9, '#0c0d05', 9, 0.45) +
  disc(x, y, 8.5, 'url(#bz-chrome)') +
  area(
    `M${[30, 90, 150, 210, 270, 330].map((a) => go(x, y, a, 6.5).map(fx).join(' ')).join('L')}Z`,
    '#8a8873'
  ) +
  disc(x, y, 3.8, '#1b1b15') +
  put(
    area('M-2-1L-3.6-13.5C-3.6-17 3.6-17 3.6-13.5L2-1Z', 'url(#bz-chrome)') +
      line('M-1.5-3L-2.4-13', '#fff', 0.9, 0.7),
    x,
    y,
    1,
    up ? 1 : -1
  ) +
  line(lettered(name, x, y + 27, 6, 0.5), CREAM, 1);
/**
 * A small lamp about (x, y), lit, `q` round in a chrome ring: its `colour`, and that of its bright
 * middle (`light`).
 */
const lamp = (x, y, q, colour, light) =>
  disc(x, y, q * 2.5, colour, q * 2.5, 0.07) +
  disc(x, y, q * 2, colour, q * 2, 0.09) +
  disc(x, y, q * 1.65, colour, q * 1.65, 0.12) +
  disc(x, y + q * 0.14, q * 1.32, '#0c0d05', q * 1.32, 0.5) +
  disc(x, y, q * 1.26, 'url(#bz-chrome)') +
  disc(x, y, q, mix(colour, '#000000', 0.35)) +
  disc(x, y, q * 0.82, colour) +
  line(marks(x, y, evenly(0, 315, 8), q * 0.36, q * 0.78), light, q * 0.1, 0.5) +
  disc(x, y, q * 0.34, light) +
  disc(x - q * 0.36, y - q * 0.4, q * 0.2, '#fff', q * 0.14, 0.9);
/** A socket for a plug, about (x, y). */
const jack = (x, y) =>
  disc(x, y + 1, 7.6, '#0c0d05', 7.6, 0.5) +
  disc(x, y, 7.2, 'url(#bz-chrome)') +
  disc(x, y, 4.6, '#77745f') +
  disc(x, y, 3.4, '#0a0a07');
/**
 * A lead between two sockets, from (x0, y0) to (x1, y1), sagging `drop` in the middle, with a plug
 * at each end.
 */
const lead = ([x0, y0], [x1, y1], drop, colour) => {
  const d = `M${x0} ${y0}C${x0} ${y0 + drop} ${x1} ${y1 + drop} ${x1} ${y1}`;
  return (
    `<path transform="translate(1.5 3)" d="${d}" style="stroke:#0c0d05;stroke-width:5;stroke-opacity:.4;stroke-linecap:round"/>` +
    line(d, mix(colour, '#000000', 0.4), 4.6) +
    line(d, colour, 3.2) +
    [
      [x0, y0],
      [x1, y1],
    ]
      .map(
        ([x, y]) =>
          disc(x, y, 5.4, '#1a1a15') + disc(x, y, 3.6, '#3d3c34') + disc(x - 1, y - 1.2, 1.3, '#8b897b')
      )
      .join('')
  );
};

// What the lamp says over and over, in Morse code: LETTERSPHERE.
const MORSE = '.-.. . - - . .-. ... .--. .... . .-. .';
/** The same as dots and dashes to read, `q` to a dot, in two rows centred on (x, y). */
function morseWritten(x, y, q) {
  const signs = MORSE.split(' ');
  return [signs.slice(0, 6), signs.slice(6)]
    .map((row, i) => {
      // one of the two rows, with its middle at x
      let [d, at] = ['', 0];
      for (const c of row.join(' ')) {
        if (c !== ' ') d += `M${tenth(at)} 0h${c === '-' ? tenth(q * 2.2) : 0.01}`;
        at += q * (c === ' ' ? 1.8 : c === '-' ? 4 : 1.9);
      }
      return `<path transform="translate(${fx(x - (at - q * 1.9) / 2)} ${fx(y + (i - 0.5) * q * 3.4)})" d="${d}" style="stroke:${CREAM};stroke-width:${fx(q)};stroke-linecap:round;stroke-opacity:.85"/>`;
    })
    .join('');
}

const INSTRUMENTS = {
  // how strong the station is, in S units; and what the set gives out
  strength: meter(['1', '3', '5', '7', '9', '+20', '+40'], 'S', 'bz-gauge'),
  output: meter(['20', '10', '5', '0', '3'], 'DB', 'bz-level'),
  current: meter(['0', '50', '100', '150', '200'], 'MA', 'bz-level'),
  // the magic eye, which closes on a station, and the lamp
  signal: {
    still:
      line(lettered('MORSE', 29, 14, 6.5, 0.5), CREAM, 1) +
      disc(-22, -10, 27, '#0c0d05', 27, 0.5) +
      disc(-22, -12, 26, 'url(#bz-chrome)') +
      disc(-22, -12, 22.5, '#0b0f08') +
      disc(29, -15, 17.5, '#0c0d05', 17.5, 0.5) +
      disc(29, -17, 16.5, 'url(#bz-chrome)') +
      disc(29, -17, 13, '#4a1208') +
      disc(29, -17, 11, '#6e1c0e') +
      line(marks(29, -17, evenly(0, 315, 8), 4, 10), '#a8432c', 1.2, 0.6) +
      disc(25, -21.5, 2.6, '#fff', 1.8, 0.6) +
      slab(-46, 25, 92, 21, '#1c1c14', 3) +
      line('M-43 26H43', '#0a0a06', 1) +
      line('M-43 45.5H43', '#7d7e58', 0.8, 0.8) +
      morseWritten(0, 35.5, 1.8),
    // the eye's two lids, which open and close over its light, and the lamp while it's sending
    moves: (x, y, k) => {
      const q = 21 * k;
      const half = '<path d="M-1-19.5H0A19.5 19.5 0 0 1 0 19.5H-1Z" style="fill:url(#bz-target)"/>';
      return (
        el(
          'bz-eye',
          {
            left: `${fx(x - 22 * k - q)}px`,
            top: `${fx(y - 12 * k - q)}px`,
            width: `${fx(q * 2)}px`,
            height: `${fx(q * 2)}px`,
          },
          [1, -1]
            .map(
              (s) =>
                `<div class="bz-lid" style="--s:${-s}"><svg viewBox="-21 -21 42 42">${s > 0 ? half : put(half, 0, 0, -1, 1)}</svg></div>`
            )
            .join('') +
            `<svg viewBox="-21 -21 42 42">${disc(0, 0, 6.5, '#10130d') + disc(-1.5, -2, 2.6, '#4c5644', 2) + area('M-17-6Q-14-16-4-18Q-12-13-14-5Z', '#fff', 0.35)}</svg>`
        ) +
        sprite(
          'bz-sending',
          x + 3 * k,
          y - 43 * k,
          52 * k,
          52 * k,
          '-26 -26 52 52',
          pool('bz-ember', 0, 0, 26) +
            disc(0, 0, 11.5, '#ff5a30') +
            line(marks(0, 0, evenly(0, 315, 8), 4, 10), '#ffd08a', 1.2, 0.8) +
            disc(0, 0, 5.5, '#ffe9b8') +
            disc(-4, -4.5, 2.6, '#fff', 1.8)
        )
      );
    },
  },
  // a round screen with a wave going by
  scope: {
    still:
      disc(1.5, 3, 51, '#0c0d05', 51, 0.5) +
      disc(0, 0, 50, 'url(#bz-black)') +
      `<circle r="49" style="stroke:#6d6b60;stroke-width:1.2;stroke-opacity:.7"/>` +
      [45, 135, 225, 315].map((a) => put('<use href="#bz-screw"/>', ...go(0, 0, a, 44.5), 0.8)).join('') +
      disc(0, 0, 40.5, '#070806') +
      disc(0, 0, 39, 'url(#bz-screenlit)') +
      line(
        [-26, -13, 0, 13, 26]
          .map((v) => {
            // a line down and a line across, as long as the round glass has room for
            const c = Math.sqrt(38 * 38 - v * v);
            return `M${v} ${fx(-c)}V${fx(c)}M${fx(-c)} ${v}H${fx(c)}`;
          })
          .join(''),
        '#7fe89a',
        0.7,
        0.28
      ),
    // the wave, on its way across the glass
    moves: (x, y, k) => {
      const q = 39 * k;
      // a wave that swells and shrinks: it's the same again after one width of the screen
      const wave = `M${evenly(0, 156, 209)
        .map(
          (v) =>
            `${tenth(v)} ${tenth(39 + Math.sin((v / 78) * Math.PI * 12) * (8 + 10 * Math.sin((v / 78) * Math.PI) ** 2))}`
        )
        .join('L')}`;
      return el(
        'bz-screen',
        { left: `${fx(x - q)}px`, top: `${fx(y - q)}px`, width: `${fx(q * 2)}px`, height: `${fx(q * 2)}px` },
        `<div class="bz-swell"><div class="bz-wave"><svg viewBox="0 0 156 78">${line(wave, '#6dff97', 5, 0.18) + line(wave, '#b4ffc6', 1.5)}</svg></div></div><svg viewBox="-39 -39 78 78">${area('M-33-10C-31-24-18-34-4-34C-16-29-26-20-28-6Z', '#fff', 0.22)}</svg>`
      );
    },
  },
  // the tuning knob, which turns as the needle goes along the dial
  tuning: {
    still:
      line(marks(0, 0, evenly(0, 354, 60), 47, 50.5), CREAM, 0.9, 0.7) +
      line(marks(0, 0, evenly(0, 330, 12), 47, 53), CREAM, 1.5, 0.9) +
      disc(3, 7, 42, '#0c0d05', 42, 0.55),
    // the knob, and its shine, which stays where it is while the knob turns
    moves: (x, y, k) => {
      // (its edge has scallops for the fingers, and there's a dimple to spin it by)
      const rim = `M${Array.from(
        { length: 24 },
        (_, i) =>
          go(0, 0, i * 15, 43)
            .map(tenth)
            .join(' ') +
          `Q${go(0, 0, i * 15 + 7.5, 38.5)
            .map(tenth)
            .join(' ')} `
      ).join('')}${go(0, 0, 0, 43).map(tenth).join(' ')}Z`;
      return (
        turning(
          'bz-knob',
          x,
          y,
          k,
          [-44, -44, 88, 88],
          [0, 0],
          area(rim, '#24231e') +
            disc(0, 0, 36, '#38372f') +
            `<circle r="36" style="stroke:#0f0f0b;stroke-width:1.5"/><circle r="30" style="stroke:#55534a;stroke-width:.8"/>` +
            disc(0, -20, 8, '#1a1a15') +
            disc(0, -18.8, 6.6, '#2c2b25') +
            line('M0-43V-37', '#f4eed6', 2.4)
        ) +
        sprite(
          'bz-still',
          x - 44 * k,
          y - 44 * k,
          88 * k,
          88 * k,
          '-44 -44 88 88',
          disc(0, 0, 13, 'url(#bz-chrome)') +
            disc(0, 0, 10.5, '#7c7a66') +
            area(`${arc(0, 0, 40, -62, -18)}L0 0Z${arc(0, 0, 40, 118, 162)}L0 0Z`, '#fff', 0.1)
        )
      );
    },
  },
  // where the sound comes out
  speaker: {
    still:
      disc(1.5, 3, 52, '#0c0d05', 52, 0.5) +
      disc(0, 0, 51, 'url(#bz-black)') +
      `<circle r="50" style="stroke:#6d6b60;stroke-width:1.2;stroke-opacity:.7"/>` +
      disc(0, 0, 44, '#1d1c14') +
      pool('bz-ember', 0, 0, 40, 0.18) +
      disc(0, 0, 44, 'url(#bz-holes)') +
      evenly(0, 315, 8)
        .map((a) => put('<use href="#bz-screw"/>', ...go(0, 0, a + 22.5, 47.5), 0.62))
        .join(''),
  },
  knobs: {
    still:
      knob(-26, -29, 13.5, -60, 'AF') +
      knob(26, -29, 13.5, 35, 'RF') +
      knob(-26, 23, 13.5, 100, 'BFO') +
      knob(26, 23, 13.5, -15, 'AVC'),
  },
  switches: {
    still:
      lamp(-32, -36, 6, '#e8452e', '#ffd2b8') +
      lamp(0, -36, 6, '#e9a02c', '#fff0b8') +
      lamp(32, -36, 6, '#4fbf5e', '#dcffd6') +
      toggle(-32, 0, true, 'AM') +
      toggle(0, 0, false, 'CW') +
      toggle(32, 0, true, 'SSB') +
      slab(-44, 37, 88, 9, '#1c1c14', 2) +
      line('M-40 41.5H-20M-14 41.5H6M12 41.5H32', '#6b6c49', 2.4),
  },
  jacks: {
    still:
      [-30, 0, 30].map((x) => jack(x, -30) + jack(x, 4)).join('') +
      lead([-30, -30], [0, 4], 46, '#c24a34') +
      lead([30, -30], [0, -30], 34, '#d9a441'),
  },
};

// ---------- the map ----------
// Where there's land, from 168 W round to 192 E and from 76 N down to 52 S: a row at a time, each
// letter or number four places (16 says which of them, as in 0-9 and a-f). Made from Natural Earth's
// outlines, which anyone may use (naturalearthdata.com).
const LANDS =
  '0004303fe0000c1fc1800 003ff83fc000113ff8800 780ede3fc01e05fffff00 ffffffffffe0e08000003 ffffffffffc1800000001 7fffc31c007fffffffff8 7bff860000fffffffff40 20ffc780026fffffff080 007ff7c0067fffffff180 007fffc003ffffffff800 003fff2003ffffffff000 003fff0001fcdffffe800 003ffc00072ffffff8000 001ffc0006cbffffe9000 000ff80007c1fffff4000 0007b00007fffffff0000 000300000ffee7ffe0000 0003a4001ffff8f780000 0001e0001fff70e710000 000010001fffc04380000 000017800fffe00200000 000007e0047fc00020000 00000ff0007f800260000 00000ffe003f800111800 000007fe003f000040c00 000007fc003f800002000 000007fc003fe0001fc28 000001fc003e60003fc00 000001f0001e40003fe00 000001f0001e00003fe00 000003e0001c00003be00 000003c00000000000c00 000003800000000000008 000003000000000000010 000003000000000000000 000002000000000000000'.split(
    ' '
  );
const ACROSS = 84; // how many places across...
const DOWN = LANDS.length; // ...and down
// Cities, in the map's places: across, down.
const CITIES = {
  lima: [21.2, 25.4],
  quito: [20.9, 22.6],
  caracas: [23.6, 20.1],
  boston: [22.6, 12],
  denver: [14.7, 12.8],
  honolulu: [2.4, 17.5],
  santiago: [22.7, 30.7],
  dakar: [35.1, 19.1],
  lagos: [40, 21.1],
  madrid: [38.3, 12.6],
  oslo: [41.7, 6.5],
  nairobi: [47.8, 22.9],
  delhi: [57.2, 15.7],
  osaka: [70.8, 14.1],
  manila: [67.4, 19.1],
  perth: [66.2, 30.3],
  darwin: [69.7, 25.5],
  hobart: [73.6, 33.3],
  rio: [29.1, 28],
  durban: [46.4, 29.8],
  omsk: [56.3, 8.2],
};
/**
 * The land between two places across the map (`from`, and up to `to`) as path data: a dot (a line
 * of no length) for each bit of it, `s` apart from (x, y).
 */
function lands(x, y, s, from = 0, to = ACROSS) {
  let d = '';
  LANDS.forEach((row, j) => {
    // one row of the map: a hex digit for every four bits of it, each land (1) or sea (0)
    for (let i = from; i < to; i++)
      if ((parseInt(row[i >> 2], 16) >> (3 - (i & 3))) & 1)
        d += `M${tenth(x + (i + 0.5) * s)} ${tenth(y + (j + 0.5) * s)}h.01`;
  });
  return d;
}

// ---------- the whole set ----------
/**
 * Where the set's parts go in a window of this shape, in its own units (`u` px each). On a phone
 * held upright: the valves on top, the dial, two rows of instruments, and the map at the foot, where
 * a win can be seen best. On its side: the dial along the top, the map in the middle below it, and
 * the instruments on both sides.
 */
function setPlan() {
  const { W, H, wide } = view();
  const u = wide ? H / 640 : Math.min(W / 400, H / 860);
  const [w, h] = [W / u, H / u];
  const shelf = wide ? 136 : h * 0.15; // the top of the set
  const top = shelf + 9;
  const plates = []; // [x, y, w, h]
  const places = []; // instruments: [name, x, y, size]
  const strips = []; // rows of small things: [x, y, w, h]
  let [dialAt, mapAt] = [null, null];
  /**
   * A panel of instruments (`names`, from INSTRUMENTS), `pw` x `ph` from (x, y): as many as fit, in
   * the order given.
   */
  const bank = (names, x, y, pw, ph) => {
    plates.push([x, y, pw, ph]);
    const across = Math.max(1, Math.round((pw - 8) / 132));
    const down = Math.max(1, Math.round((ph - 8) / 140));
    const [cw, ch] = [(pw - 8) / across, (ph - 8) / down];
    for (let j = 0; j < down; j++)
      for (let i = 0; i < across; i++)
        places.push([
          names[(j * across + i) % names.length],
          x + 4 + cw * (i + 0.5),
          y + 4 + ch * (j + 0.5),
          Math.min(cw, ch, 160) / 122,
        ]);
  };
  if (wide) {
    const [first, second] = [150, 640 - top - 150 - 10];
    const side = 158;
    bank(['strength', 'knobs', 'switches'], 5, top, side, first);
    bank(['signal', 'output', 'jacks'], w - 5 - side, top, side, first);
    dialAt = [side + 9, top, w - (side + 9) * 2, first];
    const y = top + first + 4;
    const s = Math.min((second - 34) / DOWN, (w - 250 - 34) / ACROSS);
    const mw = s * ACROSS + 34;
    const edge = (w - mw) / 2;
    mapAt = [edge, y, mw, s * DOWN + 34, s];
    const spare = second - (s * DOWN + 34);
    if (spare > 34) {
      plates.push([edge, y + s * DOWN + 38, mw, spare - 4]);
      strips.push([edge, y + s * DOWN + 38, mw, spare - 4]);
    } else mapAt[3] = second;
    bank(
      edge > 260 ? ['knobs', 'scope', 'tuning', 'switches', 'output', 'jacks'] : ['scope', 'tuning'],
      5,
      y,
      edge - 9,
      second
    );
    bank(
      edge > 260 ? ['speaker', 'knobs', 'jacks', 'current', 'switches', 'speaker'] : ['speaker', 'knobs'],
      w - edge + 4,
      y,
      edge - 9,
      second
    );
  } else {
    let y = top;
    // the map is as wide as the set, if that doesn't make it too tall; the dial has what the rest leaves
    const map = Math.min(((w - 40) / ACROSS) * DOWN + 28, h * 0.285);
    const rest = h - top - map - 21;
    const row = Math.min(w / 3, rest * 0.268);
    const rows = [Math.min(rest * 0.913 - row * 2, 250), row, rest * 0.087, row];
    dialAt = [5, y, w - 10, rows[0]];
    y += rows[0] + 4;
    bank(
      w > 470
        ? w > 720
          ? ['strength', 'switches', 'signal', 'knobs', 'jacks', 'output']
          : ['strength', 'signal', 'knobs', 'output']
        : ['strength', 'signal', 'output'],
      5,
      y,
      w - 10,
      rows[1]
    );
    y += rows[1] + 4;
    plates.push([5, y, w - 10, rows[2]]);
    strips.push([5, y, w - 10, rows[2]]);
    y += rows[2] + 4;
    bank(
      w > 470
        ? w > 720
          ? ['scope', 'knobs', 'tuning', 'speaker', 'switches', 'scope']
          : ['scope', 'tuning', 'knobs', 'speaker']
        : ['scope', 'tuning', 'speaker'],
      5,
      y,
      w - 10,
      rows[3]
    );
    y += rows[3] + 4;
    const tall = h - y - 5;
    const s = Math.min((w - 10 - 30) / ACROSS, (tall - 28) / DOWN);
    const mw = w - (s * ACROSS + 30) < 170 ? w - 10 : s * ACROSS + 30;
    mapAt = [(w - mw) / 2, y, mw, tall, s];
    if (mw < w - 10) {
      const edge = (w - mw) / 2 - 9;
      bank(['speaker', 'knobs', 'switches'], 5, y, edge, tall);
      bank(['jacks', 'speaker', 'knobs'], w - 5 - edge, y, edge, tall);
    }
  }
  return { W, H, u, w, h, wide, shelf, plates, places, strips, dialAt, mapAt };
}

/**
 * The wall behind the set and what stands on top of it, for setPlan()'s plan: cards, valves, and
 * the cat. Gives [what's still, what moves]: the valves' glows, and the cat.
 */
function setTop(r, { u, w, shelf, wide }) {
  const foot = shelf - 1;
  const cat = wide ? w * 0.705 : w - 84;
  // where the valves stand: [kind, x], left of the cat, and right of it if there's room
  const kinds = [
    'tall',
    'bottle',
    'small',
    'mercury',
    'tall',
    'small',
    'bottle',
    'bottle',
    'small',
    'tall',
    'mercury',
    'small',
  ];
  const spots = [];
  let x = wide ? 40 : 27;
  for (const kind of [...kinds, ...kinds]) {
    const half = kind === 'small' ? 16 : 25;
    if (x + half * 2 > (wide ? w / 2 - 128 : cat - 74)) break;
    spots.push([kind, x + half - 20]);
    x += half * 2 + (wide ? 6 : 1.5);
  }
  if (wide)
    for (let i = 0, x1 = w - 34; x1 > cat + 100; i++, x1 -= 54)
      spots.push([['bottle', 'tall', 'mercury', 'bottle'][i % 4], x1]);
  let still = `<rect width="${fx(w)}" height="${fx(shelf)}" style="fill:url(#bz-wall)"/>`;
  // boards on the wall
  still += line(
    Array.from({ length: Math.ceil(w / 62) }, (_, i) => `M${i * 62 + 30} 0V${fx(shelf)}`).join(''),
    '#121106',
    1.6,
    0.55
  );
  // the cards, each where the tall valves hide it least, near its place in the row; one that would be
  // mostly behind them isn't there
  const cards = Math.max(3, Math.round(w / 118));
  const half = wide ? 25 : 22.5; // (half a card's width)
  let pictures = '';
  let end = 0; // (where the last one ends)
  for (let i = 0; i < cards; i++) {
    const place = ((i + 0.5) * w) / cards + between(r, -12, 12);
    const [down, tilt] = [between(r, 24, 44), between(r, -8, 8)];
    /** How much of a card at `at` is behind the valves (px), and a little for how far it is from its place. */
    const cost = (at) =>
      spots.reduce(
        (sum, [kind, vx]) => sum + (kind === 'small' ? 0 : Math.max(0, half + 13 - Math.abs(at - vx))),
        0
      ) +
      Math.abs(at - place) * 0.06;
    let best = null;
    for (
      let at = Math.max(end + half + 5, half + 6, place - 62);
      at < Math.min(w - half - 6, place + 62);
      at += 3
    )
      if (best === null || cost(at) < cost(best)) best = at;
    if (best === null || cost(best) > half * 0.9) continue;
    end = best + half;
    pictures += pinned(i, best, down, tilt, wide ? 1 : 0.9);
  }
  still += `<g style="opacity:.8">${pictures}</g>`;
  // the light of the valves on it
  for (const [kind, vx] of spots) still += pool(VALVES[kind].light ?? 'bz-ember', vx, foot - 48, 74, 0.26);
  if (wide) still += put(EARPHONES, w * 0.5 + 6, foot, 1) + put(KEY, w * 0.5 - 78, foot, 1);
  // the lid it all stands on, with slots to let the heat out
  still +=
    slab(-4, shelf - 2, w + 8, 12, '#15160a') +
    `<rect x="-4" y="${fx(shelf - 3)}" width="${fx(w + 8)}" height="8" style="fill:url(#bz-drab)"/>` +
    slab(-4, shelf - 3, w + 8, 1.5, '#c4c49a', 0, 0.8);
  let moves = '';
  for (const [kind, vx] of spots) {
    const v = VALVES[kind];
    still +=
      disc(vx, foot, kind === 'small' ? 15 : 22, '#0c0b05', 3, 0.6) +
      `<use href="#bz-valve-${kind}" transform="translate(${fx(vx)} ${fx(foot)})"/>`;
    const [gx, gy, q] = v.glow;
    moves += sprite(
      'bz-ember',
      (vx + gx - q) * u,
      (foot + gy - q * 1.3) * u,
      q * 2 * u,
      q * 2.6 * u,
      `${-q} ${-q * 1.3} ${q * 2} ${q * 2.6}`,
      pool(v.light ?? 'bz-ember', 0, 0, q, 0.85, q * 1.3),
      timing(r, 3, 6)
    );
  }
  still += disc(cat, foot + 1, 62, '#0c0b05', 4, 0.5);
  const q = u * (wide ? 1.08 : 0.98);
  const [cx, cy] = [cat * u, (foot + 0.5) * u];
  moves += turning('bz-tail', cx - 50 * q, cy, q, [-22, -12, 34, 76], [2, -6], CAT_TAIL);
  moves += turning('bz-doze', cx, cy, q, [-70, -52, 124, 53], [0, 0], CAT);
  moves += el(
    'bz-cathead',
    {
      left: `${fx(cx + 20 * q)}px`,
      top: `${fx(cy - 42 * q)}px`,
      width: `${fx(50 * q)}px`,
      height: `${fx(46 * q)}px`,
    },
    [CAT_ASLEEP, CAT_AWAKE]
      .map(
        (art, i) =>
          `<div class="${i ? 'bz-awake' : 'bz-still'}"><svg viewBox="-25 -30 50 46">${art}</svg></div>`
      )
      .join('')
  );
  moves += sprite('bz-still', cx, cy - 12 * q, 70 * q, 18 * q, '0 -12 70 18', CAT_PAWS);
  if (wide)
    moves += turning('bz-arm', (w * 0.5 - 78) * u, foot * u, u, [-46, -34, 92, 34], [14, -13], KEY_ARM);
  return [still, moves];
}
// The key that sends the code (its arm by itself: it goes down with every dot and dash), and a pair of earphones.
const KEY =
  slab(-46, -7, 92, 7, '#5b3b1d', 2) +
  slab(-46, -7, 92, 1.6, '#a9763c', 1) +
  slab(8, -17, 12, 10, 'url(#bz-chrome)', 1.5) +
  slab(-30, -11, 10, 4, 'url(#bz-chrome)', 1) +
  slab(34, -12, 8, 5, 'url(#bz-chrome)', 1) +
  line('M42-5C54-6 58-1 70-2', '#1a1a14', 2.4);
const KEY_ARM =
  slab(-30, -15.5, 74, 3.6, '#d9a441', 1.5) +
  slab(-30, -15.5, 74, 1.2, '#ffe09a', 0.6) +
  slab(-27, -20, 5, 5, '#b8862e') +
  disc(-24.5, -22, 11, '#1c1b16', 3.4) +
  disc(-24.5, -23.4, 10, '#3b3a32', 2.6) +
  disc(37, -17, 3.4, 'url(#bz-chrome)');
const EARPHONES =
  line('M-22-24C-24-62 24-62 22-24', '#1c1b16', 6) +
  line('M-22-24C-24-62 24-62 22-24', '#4b4031', 3) +
  line('M-17.5-44C-10-54 10-54 17.5-44', '#8a7350', 1.2) +
  [-1, 1]
    .map(
      // one of the two earphones
      (s) =>
        slab(s * 22 - 3, -34, 6, 14, 'url(#bz-chrome)', 1.5) +
        disc(s * 23, -14, 13, '#15140f') +
        disc(s * 24, -14, 11.5, 'url(#bz-black)') +
        disc(s * 24, -14, 7, '#8a8873') +
        disc(s * 24, -14, 5.4, '#2b2a24')
    )
    .join('') +
  line('M-24-2C-40 4-46-4-62-2', '#1a1a14', 2);

/**
 * Shortwave: an old radio set from close by, olive paint and glass: valves aglow on top of it and a
 * cat asleep in their warmth, an amber dial whose needle goes from station to station, with the
 * knob turning, the magic eye closing and the meter rising as it finds each; a lamp that says
 * LETTERSPHERE in Morse code, and a dark map of the world.
 */
function shortwave(r) {
  const p = setPlan();
  const { W, H, u, w, h, plates, places, strips, dialAt, mapAt } = p;
  layout.shortwave = p;
  let [still, moves] = setTop(r, p);
  still += slab(-4, p.shelf + 6, w + 8, h - p.shelf, '#191a0c');
  for (const at of plates) still += plate(r, ...at);
  // the dial, its needle, and our own station lit up, for the win
  const [dx, dy, dw, dh] = dialAt;
  const glass = [dx + 17, dy + 16, dw - 34, dh - 32];
  const { art, run, ours } = dial(r, glass[2], glass[3]);
  still += plate(r, ...dialAt) + put(art, glass[0], glass[1], 1);
  p.ours = [(glass[0] + ours[0]) * u, (glass[1] + ours[1]) * u];
  moves += sprite(
    'bz-tuned',
    (glass[0] + run[0] - 7) * u,
    glass[1] * u,
    14 * u,
    glass[3] * u,
    `-7 0 14 ${fx(glass[3])}`,
    dialNeedle(glass[3]),
    { '--run': `${fx((run[1] - run[0]) * u)}px` }
  );
  // the instruments
  for (const [name, x, y, k] of places) {
    still += put(INSTRUMENTS[name].still, x, y, k);
    moves += INSTRUMENTS[name].moves?.(x * u, y * u, k * u) ?? '';
  }
  for (const at of strips) still += controls(...at);
  // the map: land, the lines on the globe, and a frame
  const [mx, my, mw, mh, s] = mapAt;
  const [lx, ly] = [mx + (mw - s * ACROSS) / 2, my + (mh - s * DOWN) / 2];
  p.map = { x: lx * u, y: ly * u, s: s * u };
  still +=
    plate(r, mx, my, mw, mh, Math.max(lx - mx, ly - my) > 20) + // (or the frame is over them)
    slab(lx - 7, ly - 7, s * ACROSS + 14, s * DOWN + 14, '#1b1c0e', 9, 0.8) +
    slab(lx - 5.5, ly - 5.5, s * ACROSS + 11, s * DOWN + 11, 'url(#bz-chrome)', 8) +
    slab(lx - 3.5, ly - 3.5, s * ACROSS + 7, s * DOWN + 7, '#0a0f08', 6) +
    `<rect x="${fx(lx - 2.5)}" y="${fx(ly - 2.5)}" width="${fx(s * ACROSS + 5)}" height="${fx(s * DOWN + 5)}" rx="5" style="fill:url(#bz-night)"/>` +
    line(
      [1, 2, 3, 4, 5]
        .map((i) => `M${fx(lx + (s * ACROSS * i) / 6)} ${fx(ly)}V${fx(ly + s * DOWN)}`)
        .join('') +
        [0.22, 0.44, 0.61, 0.8]
          .map((i) => `M${fx(lx)} ${fx(ly + s * DOWN * i)}H${fx(lx + s * ACROSS)}`)
          .join(''),
      '#86f2a0',
      0.6,
      0.12
    ) +
    line(lands(lx, ly, s), '#4d7048', s * 0.62) +
    line(
      Object.values(CITIES)
        .map(([cx, cy]) => `M${tenth(lx + cx * s)} ${tenth(ly + cy * s)}h.01`)
        .join(''),
      '#d9a441',
      s * 0.8,
      0.9
    );
  // some of its cities answer, one after another
  ['quito', 'lagos', 'delhi', 'boston', 'darwin', 'oslo'].forEach((name, i) => {
    const [cx, cy] = CITIES[name];
    const q = s * 2.4;
    moves += sprite(
      'bz-answer',
      (lx + cx * s - q) * u,
      (ly + cy * s - q) * u,
      q * 2 * u,
      q * 2 * u,
      '-10 -10 20 20',
      pool('bz-gleam', 0, 0, 10) + disc(0, 0, 2.2, '#e6ffe8'),
      { '--delay': `${fx(i * -2.3)}s` }
    );
  });
  const scene =
    defs(
      SET_PAINT +
        setPieces(r) +
        Object.entries(VALVES)
          .map(([kind, v]) => `<g id="bz-valve-${kind}">${valve(v)}</g>`)
          .join('')
    ) +
    `<svg class="bg-full" viewBox="0 0 ${W} ${H}"><g transform="scale(${+u.toFixed(4)})">${still}</g></svg>` +
    moves;
  return { html: scene, after: transmit };
}
/** A row of small knobs, switches and lamps, w x h from (x, y). */
function controls(x, y, w, h) {
  const k = h / 46;
  const n = Math.floor((w - 30) / (42 * k));
  const kinds = ['lamp', 'knob', 'toggle', 'jack', 'lamp', 'knob', 'jack', 'toggle', 'knob', 'lamp'];
  let out = '';
  for (let i = 0; i < n; i++) {
    const cx = x + 12 * k + ((i + 0.5) * (w - 24 * k)) / n;
    const cy = y + h / 2;
    const kind = kinds[i % kinds.length];
    out += put(
      kind === 'lamp'
        ? lamp(0, 0, 6.5, ['#e8452e', '#4fbf5e', '#e9a02c'][i % 3], '#fff0d0')
        : kind === 'knob'
          ? knob(0, 0, 12.5, i * 67 - 90)
          : kind === 'jack'
            ? jack(0, 0)
            : toggle(0, 0, i % 4 === 2, ''),
      cx,
      cy,
      k
    );
  }
  return out;
}

/** Shortwave: keep the lamp (and the key) in the scene in `box` sending. Returns what stops it. */
function transmit(box) {
  // on and off, as [how long in dots, is it on?]
  const signs = [...MORSE].flatMap((c) =>
    c === ' '
      ? [[2, 0]]
      : [
          [c === '-' ? 3 : 1, 1],
          [1, 0],
        ]
  );
  signs.push([13, 0]); // a rest before it says it again
  const total = signs.reduce((sum, [n]) => sum + n, 0);
  /** Keyframes that hold `on` or `off` for each sign. */
  const frames = (on, off) => {
    let at = 0;
    const list = signs.map(([n, lit]) => {
      // the lamp is on or off from here on, for as long as this sign takes
      const frame = { ...(lit ? on : off), offset: at / total, easing: 'steps(1, end)' };
      at += n;
      return frame;
    });
    return [...list, { ...off, offset: 1 }];
  };
  const DOT = 200; // ms: never more than three flashes a second
  const sending = [...box.querySelectorAll('.bz-sending')].map((lit) =>
    lit.animate(frames({ opacity: 1 }, { opacity: 0 }), { duration: total * DOT, iterations: Infinity })
  );
  for (const arm of box.querySelectorAll('.bz-arm'))
    sending.push(
      arm.animate(frames({ transform: 'rotate(-4deg)' }, { transform: 'none' }), {
        duration: total * DOT,
        iterations: Infinity,
      })
    );
  // (what stops it)
  return () => sending.forEach((animation) => animation.cancel());
}

// ---------- the win ----------
// How the signals go round the world: each list from city to city, all from the same one at first.
const ROUTES = [
  ['dakar', 'caracas', 'boston', 'denver', 'honolulu'],
  ['dakar', 'rio', 'santiago', 'lima', 'quito'],
  ['dakar', 'madrid', 'oslo', 'omsk', 'osaka'],
  ['dakar', 'lagos', 'nairobi', 'delhi', 'manila'],
  ['dakar', 'durban', 'perth', 'hobart', 'darwin'],
];
/**
 * A signal leaping from (x0, y0) to (x1, y1) px in `secs`, starting at `t`: a spark `q` px across
 * with a bright line behind it, both `colour`. It's made lying flat, going right, and then turned
 * to where it goes.
 */
function leap([x0, y0], [x1, y1], q, t, secs, colour) {
  const far = Math.hypot(x1 - x0, y1 - y0);
  const up = Math.max(q * 1.8, far * 0.3);
  const [pad, back] = [q * 0.6, x1 < x0]; // (going left, it's turned over, so that it still leaps up)
  const tall = up + pad * 2;
  const path = `M0 0Q${fx(far / 2)} ${fx(-up * 2)} ${fx(far)} 0`;
  return el(
    'bz-leap',
    {
      left: `${fx(x0)}px`,
      top: `${fx(y0 - up - pad)}px`,
      width: `${fx(far)}px`,
      height: `${fx(tall)}px`,
      'transform-origin': `0 ${fx(up + pad)}px`,
      transform: `rotate(${deg((Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI)})${back ? ' scaleY(-1)' : ''}`,
      '--t': `${fx(t)}s`,
      '--d': `${secs}s`,
    },
    el(
      'bz-undone',
      {},
      sprite(
        'bz-undoing',
        0,
        0,
        far,
        tall,
        `0 ${fx(-up - pad)} ${fx(far)} ${fx(tall)}`,
        line(path, colour, q * 0.42, 0.3) + line(path, mix(colour, '#ffffff', 0.35), q * 0.16)
      )
    ) +
      el(
        'bz-spark',
        { top: `${fx(up + pad)}px`, '--far': `${fx(far)}px` },
        `<i style="--up:${fx(-up)}px;--q:${fx(q)}px;--glow:${colour}"></i>`
      )
  );
}

/**
 * The map lighting up, and signals leaping from city to city right round the world, all from the same
 * one. `map`: where it is ({ x, y, s: px from one place to the next }). `t`: when it starts (s).
 */
function roundTheWorld(map, t) {
  /** Where a city is on the screen. */
  const at = (name) => [map.x + CITIES[name][0] * map.s, map.y + CITIES[name][1] * map.s];
  const home = CITIES[ROUTES[0][0]][0];
  let h = '';
  // the land, a strip at a time, from there outwards
  const step = 12;
  for (let i = 0; i < ACROSS; i += step)
    h += sprite(
      'bz-lit',
      map.x + i * map.s,
      map.y,
      step * map.s,
      DOWN * map.s,
      `0 0 ${step} ${DOWN}`,
      line(lands(-i, 0, 1, i, i + step), '#a6ffb6', 0.7),
      { '--t': `${fx(t + Math.abs(i + step / 2 - home) * 0.013)}s` }
    );
  // the signals, and a ring wherever one lands
  const [q, secs] = [Math.max(7, map.s * 2.1), 0.42];
  ROUTES.forEach((route, i) => {
    // a signal goes from city to city along this route, in a colour of its own
    const colour = ['#7dffa0', '#ffc65c', '#8fe6ff', '#ff9a6b', '#d6ff7a'][i];
    for (let j = 1; j < route.length; j++) {
      const off = t + 0.15 + (j - 1) * secs + i * 0.04;
      const [x, y] = at(route[j]);
      h +=
        leap(at(route[j - 1]), [x, y], q, off, secs, colour) +
        el('bz-ping', {
          left: `${fx(x - q * 2)}px`,
          top: `${fx(y - q * 2)}px`,
          width: `${fx(q * 4)}px`,
          height: `${fx(q * 4)}px`,
          '--glow': colour,
          '--t': `${fx(off + secs * 0.94)}s`,
        });
    }
  });
  return h;
}

/**
 * The win: the needle flies along the dial and finds our own station; LETTERSPHERE lights up on the
 * glass, the magic eye closes, the meters jump, the valves flare and the cat wakes; then the map
 * lights up, and signals leap from city to city right round the world.
 */
function shortwaveWin() {
  const p = layout.shortwave;
  if (!p) return '';
  const { u, map, ours } = p;
  const FOUND = 1.1; // when the station is found (s)
  // waves going out from the first city, over everything
  const [hx, hy] = CITIES[ROUTES[0][0]];
  const waves = rings(
    // three waves: where they start, when, their colour, and how thick they are
    [0, 0.4, 0.8].map((late, i) => [
      fx(map.x + hx * map.s),
      fx(map.y + hy * map.s),
      FOUND + late,
      i % 2 ? '#ffd27a' : '#86f2a0',
      fx(u * (3.4 - i * 0.5)),
    ])
  );
  // the name on the dial
  const half = wordsWide('LETTERSPHERE', 5.6) / 2 + 16;
  const name = lettered('LETTERSPHERE', 0, 0, 5.6, 0.5);
  const lit = sprite(
    'bz-lit',
    ours[0] - half * u,
    ours[1] - 22 * u,
    half * 2 * u,
    32 * u,
    `${fx(-half)} -17.4 ${fx(half * 2)} 32`,
    pool('bz-ember', 0, -3, half, 1, 15) + line(name, '#ff9a3c', 3, 0.5) + line(name, '#fff6dc', 1.3),
    { '--t': `${FOUND - 0.25}s` }
  );
  return waves + lit + roundTheWorld(map, FOUND);
}

export const COZY_DESIGNS = { burrow, needlework, shortwave };
export const COZY_WINS = {
  burrow: { speed: 2, draw: burrowWin },
  needlework: { speed: 1.6, draw: needleworkWin },
  shortwave: { speed: 1, draw: shortwaveWin },
};
export const COZY_SEEDS = { burrow: 101, needlework: 102, shortwave: 103 };
