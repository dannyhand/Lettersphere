// Background and win effect for Valentine's Day (a token theme among the Special
// ones): a river on the evening of the fourteenth of February. Two cats watch the
// sun go down from an old bridge, two otters drift by asleep, paw in paw, two swans
// meet, and roses grow along the banks. In a win a barn owl dressed as Cupid lets
// fly an arrow that draws a heart in the sky. Same rules as the other background
// files: only transform and opacity animate, the layout comes from a seeded random
// generator so it always looks the same, and what moves is kept small.
// Styles: css/backgrounds-valentine.css (classes start with bp-). How the theme draws
// the squares (chocolates) and the wheel (lace): css/themes-special.css.

import {
  fx,
  oval,
  el,
  between,
  deg,
  put,
  sprite,
  mix,
  view,
  strip,
  lin,
  rad,
  defs,
  ring,
  screen,
  land,
  stays,
} from './bg-kit.js';

// Where things the win effect starts from were drawn (set by the design: a win
// only plays over its own theme's background, so the design ran first).
const layout = {};

const INK = '#33162f'; // eyes, noses, and the lamps' iron in this light
const RED = '#d92b4b';
const ROSE = '#f0567e';
const BLUSH = '#ffb3c4';
const CREAM = '#fff1e6';
const GOLD = '#ffc978';

/** Text for a style: one flat colour (and how solid it is). */
const ink = (c, o = 1) => `style="fill:${c}${o < 1 ? `;fill-opacity:${o}` : ''}"`;
/** Text for a style: a line of one colour, `w` thick, with round ends. */
const pen = (c, w, o = 1) =>
  `style="fill:none;stroke:${c};stroke-width:${w};stroke-linecap:round;stroke-linejoin:round${o < 1 ? `;stroke-opacity:${o}` : ''}"`;

/** A heart as path data: its middle at (x, y), `q` from there to its sides. */
const heart = (x, y, q) => {
  /** A point of it, in px. */
  const p = (u, v) => `${fx(x + u * q)} ${fx(y + v * q)}`;
  return `M${p(0, 0.92)}C${p(-0.5, 0.52)} ${p(-1, 0.14)} ${p(-1, -0.34)}C${p(-1, -0.7)} ${p(-0.74, -0.9)} ${p(-0.5, -0.9)}C${p(-0.26, -0.9)} ${p(-0.08, -0.76)} ${p(0, -0.54)}C${p(0.08, -0.76)} ${p(0.26, -0.9)} ${p(0.5, -0.9)}C${p(0.74, -0.9)} ${p(1, -0.7)} ${p(1, -0.34)}C${p(1, 0.14)} ${p(0.5, 0.52)} ${p(0, 0.92)}Z`;
};

/** A drawing turned over, left to right, about x = 0. */
const turned = (inner) => `<g transform="scale(-1 1)">${inner}</g>`;

/** A place that things turn about, (x, y) px from the corner of what it's in: an element with no size, and `inside` in it. */
const joint = (cls, x, y, inside, vars = {}) =>
  el(`bp-part${cls && ` ${cls}`}`, { left: `${fx(x)}px`, top: `${fx(y)}px`, ...vars }, inside);
/**
 * A picture that turns about a point: `inner` is drawn about (0, 0), which goes at (x, y) in px, at q px
 * to each of its units; [l, u, r, d]: how far it reaches from there (left, up, right, down, in its
 * units).
 */
const piece = (cls, x, y, q, [l, u, r, d], inner, vars = {}) =>
  sprite(`bp-part${cls && ` ${cls}`}`, x - l * q, y - u * q, (l + r) * q, (u + d) * q, `${-l} ${-u} ${l + r} ${u + d}`, inner, { 'transform-origin': `${fx(l * q)}px ${fx(u * q)}px`, ...vars }); // prettier-ignore

// ---------- who's there ----------

// The two cats' colours: coat, stripes, and the evening light on their edges.
const COATS = [
  ['#4a3150', '#2f1c38', '#ffb98c'],
  ['#e58c4c', '#b85a2c', '#ffe0a8'],
];
/** A cat's tail, from where it starts, (0, 0), down over the wall: with the other cat's it makes a heart. */
const catTail = ([c, d]) =>
  `<path d="M0 0C-22-5-35 14-24 33C-15 48 10 52 31 74" ${pen(c, 7.5)}/><path d="M-23 10l-7-2M-24 23l-7 2M-15 37l-5 5M-1 45l-3 6M15 54l-4 6" ${pen(d, 3.4)}/>`;
/** A cat sitting, seen from behind: its body, its foot at (0, 0). */
const catBody = ([c, d, l]) =>
  `<path d="M-32-2Q-37-22-26-38Q-18-49-4-48Q11-44 15-26Q18-12 15-1Q-10 4-32-2Z" ${ink(c)}/>
  <path d="M-11-46Q-9-24-9-3M-22-37l5 3M-26-28l8 3M-28-18l9 3M1-42l-5 5M8-33l-9 4M11-22l-11 4" ${pen(d, 3.2)}/><path d="M-33-4Q-36-22-26-38" ${pen(l, 1.8, 0.85)}/>`;
/** Its head, from behind, its neck at (0, 0). */
const catHead = ([c, d, l]) =>
  `<path d="M-17-20L-18-37L-6-29ZM11-24L19-37L22-19Z" ${ink(c)}/><path d="M-14.500-22L-15-31L-8-27ZM14-25L18.300-32L19.500-21Z" ${ink(d, 0.55)}/>
  <ellipse cx="2" cy="-14" rx="20.500" ry="17.500" transform="rotate(8 2 -14)" ${ink(c)}/><path d="M3-31V-20M-4-30l1 7M10-29l-2 7" ${pen(d, 3)}/>
  <path d="M-18-14Q-17-25-8-29M-17.500-21L-18-37L-8-30" ${pen(l, 1.8, 0.85)}/>`;

/** The two cats side by side, leaning on each other, their foot at (x, y), at q px to each of their units. They sway their tails, and now and then one lays its head on the other's. */
function theCats(x, y, q) {
  let h = '';
  for (const k of [0, 1]) {
    const side = k ? 1 : -1; // (the second one is the first turned over)
    /** Their drawings, as they are for this one. */
    const way = (inner) => (k ? turned(inner) : inner);
    /** A box that reaches [out, up, in, down] from a point, for this side. */
    const box = ([o, u, i, d]) => (k ? [i, u, o, d] : [o, u, i, d]);
    const at = x + side * 21 * q;
    h += piece(
      'bp-catstail',
      at + side * 11 * q,
      y - 6 * q,
      q,
      box([36, 6, 36, 80]),
      way(catTail(COATS[k])),
      {
        '--turn': deg(side * -3),
      }
    );
    h += piece('', at, y, q, box([38, 50, 18, 4]), way(catBody(COATS[k])));
    h += piece('bp-nuzzle', at + side * 1 * q, y - 46 * q, q, box([22, 40, 25, 5]), way(catHead(COATS[k])), {
      '--turn': deg(side * -7),
      '--delay': `${-k * 5.5}s`,
    });
  }
  return h;
}

/** A swan on the water (its waterline is y = 0), its breast near x = 0, looking right with its head bowed: half of the heart that it makes with another one. */
const swan = () =>
  `<path d="M-6-3C-24 8-96 10-128-4C-150-14-158-34-166-46C-150-46-140-42-132-44C-138-52-138-58-142-66C-128-64-116-56-104-56C-80-66-44-58-26-42Z" ${ink('#fff6f4')}/>
  <path d="M-128-4C-150-14-158-34-166-46C-150-46-140-42-132-44C-122-28-92-14-52-16C-32-17-18-10-6-3C-24 8-96 10-128-4Z" ${ink('#f4bccb')}/>
  <path d="M-142-66C-128-64-116-56-104-56C-84-64-58-60-42-52C-36-30-66-18-92-24C-116-30-130-44-142-66Z" ${ink('#ffffff')}/>
  <path d="M-126-58C-112-44-96-38-78-38M-112-55C-100-46-86-43-68-45M-122-45C-108-34-92-29-74-29" ${pen('#f0c3d0', 3.2)}/>
  <path d="M-18-10C2-18-2-40-20-56C-50-82-62-112-44-134C-30-150-8-146-4-128" ${pen('#fff6f4', 19)}/>
  <path d="M-24-6C-9-20-10-38-27-53C-58-80-71-114-51-139" ${pen('#f4bccb', 4, 0.8)}/>
  <ellipse cx="-5" cy="-125" rx="11.500" ry="14.500" transform="rotate(-14 -5 -125)" ${ink('#fff6f4')}/>
  <path d="M-10-115L9-88Q12-92 7-118Z" ${ink('#ff8a4a')}/><path d="M-11-118Q-8-104-1-101Q3-109 7-119Q-2-125-11-118Z" ${ink('#33162f')}/><circle cx="-8" cy="-127" r="2.200" ${ink('#33162f')}/>`;

// One of the swans with its reflection, and how far that reaches from its breast: [back, up, front, down].
const mirrored = () => `<g transform="scale(1 -.62)" style="opacity:.3">${swan()}</g>${swan()}`;
const SWAN = [170, 154, 14, 98];

/** Two swans that meet, their necks a heart between them, on the water at (x, y), at q px to each of their units. Every so often they part a little and meet again, and a heart goes up. */
function theSwans(x, y, q) {
  const rings = `<path d="M-190 2h70M-60 9h120M120 3h76M-150 16h60M96 18h54M-34 24h66" ${pen('#ffe3e0', 2.6, 0.55)}/>`;
  return (
    piece('', x, y, q, [194, 4, 200, 30], rings) +
    piece('bp-swan', x - 9 * q, y, q, SWAN, mirrored(), {
      '--part': `${fx(-16 * q)}px`,
      '--turn': '-1.5deg',
    }) +
    piece('bp-swan', x + 9 * q, y, q, [SWAN[2], SWAN[1], SWAN[0], SWAN[3]], turned(mirrored()), {
      '--part': `${fx(16 * q)}px`,
      '--turn': '1.5deg',
    }) +
    piece(
      'bp-kiss',
      x,
      y - 150 * q,
      q,
      [16, 16, 16, 16],
      `<path d="${heart(0, 0, 14)}" ${ink('#ff5c80')}/><path d="${oval(-6, -6, 2.4, 3.6, 30)}" ${ink('#ffffff', 0.6)}/>`,
      { '--up': `${fx(-64 * q)}px` }
    )
  );
}

/** An otter on its back in the water, its head to the left, about 100 long: `c` its coat, `f` its face and belly. side: 1 when its free paw is the upper one, -1 for the lower. */
const otter = (c, f, side) =>
  `<path d="M58-3Q82-10 100-2Q84 7 58 6Z" ${ink(mix(c, '#2a1024', 0.18))}/><path d="M50-10Q66-21 71-13Q70-6 54-3ZM50 10Q67 19 71 12Q69 5 54 3Z" ${ink(mix(c, '#2a1024', 0.25))}/>
  <path d="M-34-12Q8-22 46-13Q62-8 62 0Q62 9 46 13Q8 21-34 12Z" ${ink(c)}/><path d="M-30-7Q8-13 42-8Q52-5 52 0Q52 5 42 8Q8 13-30 7Z" ${ink(f)}/>
  <circle cx="-54" cy="-16" r="5.500" ${ink(c)}/><circle cx="-54" cy="16" r="5.500" ${ink(c)}/><circle cx="-54" cy="-16" r="2.700" ${ink(f)}/><circle cx="-54" cy="16" r="2.700" ${ink(f)}/>
  <ellipse cx="-46" cy="0" rx="20" ry="19" ${ink(c)}/><ellipse cx="-37" cy="0" rx="12.500" ry="13.500" ${ink(f)}/>
  <ellipse cx="-40.500" cy="0" rx="3.600" ry="4.800" ${ink('#33162f')}/><path d="M-37 0h3.500M-33.500 0q3-1 3-5M-33.500 0q3 1 3 5" ${pen('#33162f', 1.7)}/>
  <path d="M-47-10q-4 3 0 6M-47 4q-4 3 0 6" ${pen('#33162f', 2.1)}/><path d="M-36-10l5-3.500M-34.500-8l6-2M-36 10l5 3.500M-34.500 8l6 2" ${pen('#33162f', 0.9, 0.5)}/>
  <path d="M-20 ${-11 * side}Q-6 ${-9 * side}-2 ${-2 * side}" ${pen(c, 7)}/><circle cx="-1" cy="${-1 * side}" r="4" ${ink(mix(c, '#2a1024', 0.25))}/>`;

/** The two otters asleep, holding paws so that the river can't part them, with the rings they make in the water. */
const otters = () =>
  `<path d="${oval(8, 0, 104, 46)}" ${pen('#ffe3e0', 2.6, 0.45)}/><path d="${oval(8, 0, 128, 58)}" ${pen('#ffe3e0', 2, 0.25)}/>
  ${put(otter('#7a4a3a', '#f3cfae', 1), 0, -20, 1)}${put(otter('#5d3a45', '#e9c3b4', -1), 2, 21, 0.96)}
  <path d="M-14-11Q-11-4-9 0" ${pen('#7a4a3a', 7.5)}/><path d="M-12 12Q-10 6-9 2" ${pen('#5d3a45', 7.5)}/><circle cx="-9" cy=".5" r="5" ${ink('#53303a')}/>`;

/** One of the mice in the balloon's basket, from the waist up (y = 0), looking out: `c` its fur, `s` its scarf. */
const mouse = (c, s) =>
  `<circle cx="-9" cy="-25" r="8" ${ink(c)}/><circle cx="9" cy="-25" r="8" ${ink(c)}/><circle cx="-9" cy="-25" r="4.800" ${ink('#ffb0be')}/><circle cx="9" cy="-25" r="4.800" ${ink('#ffb0be')}/>
  <path d="M-9 0Q-10-10 0-10Q10-10 9 0Z" ${ink(c)}/><ellipse cx="0" cy="-16" rx="10.500" ry="9.500" ${ink(c)}/><path d="M-8.500-8.500Q0-4.500 8.500-8.500L8-4.500Q0-1-8-4.500Z" ${ink(s)}/>
  <circle cx="-4" cy="-17" r="1.700" ${ink('#33162f')}/><circle cx="4" cy="-17" r="1.700" ${ink('#33162f')}/><circle cx="0" cy="-13" r="1.700" ${ink('#ff7f98')}/>`;

/** A hot air balloon in the shape of a heart, with two mice in its basket; its foot is (0, 0) and it's some 214 high. */
const balloon = () => {
  const [x, y, q] = [0, -132, 84];
  return `<clipPath id="bp-balloon"><path d="${heart(x, y, q)}"/></clipPath>
  <path d="M-17-22L-40-90M17-22L40-90M-9-22L-14-64M9-22L14-64" ${pen('#6b3044', 1.8)}/>
  <g clip-path="url(#bp-balloon)"><path d="M-90-230H90V-40H-90Z" ${ink('#ef4468')}/>
  <path d="M0-180C-34-226-60-214-62-180C-62-130-26-92-3-54H3C26-92 62-130 62-180C60-214 34-226 0-180Z" ${ink('#ffd9d9')}/>
  <path d="M0-180C-16-216-30-208-30-178C-28-130-12-92-2-54H2C12-92 28-130 30-178C30-208 16-216 0-180Z" ${ink('#ef4468')}/>
  <path d="M34-230H96V-40H-6C40-88 74-140 34-230Z" ${ink('#7a1240', 0.24)}/><path d="${oval(-52, -174, 13, 24, 28)}" ${ink('#ffffff', 0.34)}/></g>
  ${put(mouse('#cdb7c4', '#ffc978'), -8, -20, 0.62)}${put(mouse('#8d6a7c', '#ef4468'), 8.5, -20, 0.62)}
  <path d="M-19-23H19L15-1Q0 2-15-1Z" ${ink('#b06a3c')}/><path d="M-19-23H19L18.200-18H-18.200Z" ${ink('#d8925a')}/><path d="M-16-12Q0-9 16-12M-9-18L-7.500-1M0-18V0M9-18L7.500-1" ${pen('#7d4226', 1.3, 0.7)}/>`;
};

// ---------- the banks ----------

/** A rose from above, `q` from its middle to its edge: `c` its colour. */
const rose = (x, y, q, c, turn = 0) => {
  const dark = mix(c, '#4a0a2a', 0.42);
  let petals = '';
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    petals += oval(Math.cos(a) * 5.6, Math.sin(a) * 5.6, 5.6, 4.9, (a * 180) / Math.PI + 90);
  }
  return `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${turn}) scale(${fx(q / 10.4)})"><path d="${petals}" ${ink(mix(c, '#4a0a2a', 0.18))}/><path d="${ring(0, 0, 7.4)}" ${ink(c)}/>
  <path d="M-6.600-2.600Q-3.500-7.800 2.600-6.900M6.900-1.200Q7 4.800 1.600 7M-6.800 1.400Q-5.400 5.600-1.800 6.800" ${pen(dark, 1.1, 0.75)}/><path d="${ring(0.2, 0, 4.4)}" ${ink(mix(c, '#ffffff', 0.2))}/>
  <path d="M-3.600 .6Q-3.400-3.600 .6-3.700Q4-3.200 3.600 .6Q2.800 3.200-.2 2.800Q-2.200 2-1.400 0Q-.4-1.500 1.300-.5" ${pen(dark, 1.2)}/></g>`;
};

/** A bush of roses: leaves in a heap about (x, y), `w` wide and `h` high, with n roses on it. big: about how big a rose is, from its middle to its edge. */
function roseBush(r, x, y, w, h, n, big = Math.min(w, h * 1.5) * 0.095) {
  const leaves = ['', '', ''];
  for (let i = 0; i < n * 11; i++) {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r());
    leaves[i % 3] += oval(
      x + Math.cos(a) * d * w * 0.52,
      y + Math.sin(a) * d * h * 0.52,
      big * 0.58 + 3,
      big * 0.32 + 1.8,
      r() * 180
    );
  }
  let art =
    `<path d="${oval(x, y, w * 0.5, h * 0.5)}" ${ink('#1f2f3a')}/>` +
    leaves.map((d, i) => `<path d="${d}" ${ink(['#1d3b3c', '#2b5a49', '#3d7a58'][i])}/>`).join('');
  const spots = [];
  for (let tries = 0; spots.length < n && tries < 500; tries++) {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r()) * 0.46;
    const q = between(r, 0.8, 1.2) * big;
    const [u, v] = [x + Math.cos(a) * d * w, y + Math.sin(a) * d * h];
    if (spots.some(([a2, b2, q2]) => Math.hypot(a2 - u, b2 - v) < (q + q2) * 0.86)) continue;
    spots.push([u, v, q]);
  }
  spots.forEach(
    ([u, v, q], i) => (art += rose(u, v, q, [RED, '#ff7d9c', '#e23d63', '#ffd3d6'][i % 4], fx(r() * 360)))
  );
  return art;
}

/** A lamp on the bank, `h` high above y, with a heart of glass at the top, and its foot `more` px below y, at x. (Its light is a piece of its own: lampLight.) */
const lamp = (x, y, h, more = 0) =>
  put(
    `<path d="M0 ${fx((more * 104) / h)}V-76" ${pen('#2c1034', 4)}/><path transform="translate(0 ${fx((more * 104) / h)})" d="M-7 0H7L4-8H-4Z" ${ink('#2c1034')}/><path d="M-9-72Q0-66 9-72" ${pen('#2c1034', 2.6)}/>
    <path d="${heart(0, -88, 15)}" ${ink('#ffe3a6')}/><path d="${heart(0, -87, 9.5)}" ${ink('#fff8e2')}/><path d="${heart(0, -88, 15)}" ${pen('#2c1034', 2.4)}/>`,
    x,
    y,
    h / 104
  );

/** The light round a lamp's heart, which grows and fades a little: the lamp's foot is at (x, y), and it's `h` high. */
const lampLight = (x, y, h, delay) =>
  piece('bp-light', x, y - (88 * h) / 104, h / 104, [42, 42, 42, 42], '<circle r="42" style="fill:url(#bp-warmth)"/>', { '--delay': `${delay}s` }); // prettier-ignore

/**
 * Hearts on a string, as a picture that sways: from (x0, y0) to (x1, y1), hanging down `sag` px in the
 * middle, n of them, `q` big, in these colours by turns.
 */
function garland([x0, y0], [x1, y1], sag, n, q, colours, delay) {
  /** A place along it. */
  const at = (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + sag * 4 * t * (1 - t)];
  let h = `<path d="M${fx(x0)} ${fx(y0)}Q${fx((x0 + x1) / 2)} ${fx((y0 + y1) / 2 + sag * 2)} ${fx(x1)} ${fx(y1)}" ${pen('#ffd9c8', Math.max(1, q * 0.12), 0.8)}/>`;
  const lots = colours.map(() => ['', '']);
  for (let i = 0; i < n; i++) {
    const [x, y] = at((i + 0.5) / n);
    lots[i % colours.length][0] += heart(x, y + q * 0.75, q);
    lots[i % colours.length][1] += oval(x - q * 0.46, y + q * 0.4, q * 0.16, q * 0.24, 30);
  }
  lots.forEach(
    ([a, b], i) => (h += `<path d="${a}" ${ink(colours[i])}/><path d="${b}" ${ink('#ffffff', 0.5)}/>`)
  );
  const top = Math.min(y0, y1) - q * 0.2;
  const box = [x0 - q, top, x1 - x0 + q * 2, Math.max(y0, y1) + sag + q * 1.8 - top];
  return sprite('bp-swag', ...box, box.map(fx).join(' '), h, { '--delay': `${fx(delay)}s` });
}

/** The colours and lights that the pictures share. */
const PAINT = () =>
  lin('bp-dusk', [
    [0, '#2f1249'],
    [0.2, '#5d1d61'],
    [0.42, '#a83068'],
    [0.66, '#ea6076'],
    [0.86, '#ff9f86'],
    [1, '#ffcf9a'],
  ]) +
  lin('bp-river', [
    [0, '#ffc398'],
    [0.1, '#f98d86'],
    [0.34, '#c44a75'],
    [0.7, '#6d2465'],
    [1, '#3c1549'],
  ]) +
  lin('bp-stone', [
    [0, '#9a5d78'],
    [1, '#5a2c58'],
  ]) +
  rad('bp-sun', [
    [0, '#fff2cf', 1],
    [0.2, '#ffe0a0', 0.75],
    [0.55, '#ffb27c', 0.28],
    [1, '#ff9a78', 0],
  ]) +
  rad('bp-warmth', [
    [0, '#ffe9b0', 0.85],
    [0.4, '#ffc27a', 0.35],
    [1, '#ff9a78', 0],
  ]) +
  lin('bp-paper', [
    [0, '#ff6f8b'],
    [0.6, '#ff9a86'],
    [1, '#ffe08a'],
  ]);

/** A cloud of puffs about (x, y), `q` big, lit from below, drifting a little; `shape`: 'heart', or a plain long one. */
function cloud(r, x, y, q, shape, c, light) {
  let [top, low] = ['', ''];
  const n = shape === 'heart' ? 22 : 11;
  for (let i = 0; i < n; i++) {
    let [u, v, s] = [0, 0, 0];
    if (shape === 'heart') {
      const t = (i / n) * Math.PI * 2;
      u = (16 * Math.sin(t) ** 3) / 17;
      v = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17;
      s = between(r, 0.2, 0.29);
    } else {
      u = (i / (n - 1)) * 2 - 1;
      v = -0.16 * (1 - u * u) * between(r, 0.4, 1.4);
      s = 0.1 + 0.2 * (1 - u * u) * between(r, 0.7, 1.2);
    }
    low += ring(u * 100, v * 100 + 5, s * 100);
    top += ring(u * 100, v * 100 - 2, s * 94);
  }
  const fill = shape === 'heart' ? heart(0, -2, 98) : '';
  const box = shape === 'heart' ? [128, 112, 128, 128] : [132, 66, 132, 46];
  return piece('bp-puff', x, y, q / 100, box, `<path d="${low}${fill}" ${ink(light)}/><path d="${top}${fill}" ${ink(c)}/>`, { '--dx': `${fx(q * between(r, 0.12, 0.2) * (r() < 0.5 ? -1 : 1))}px`, '--d': `${fx(between(r, 26, 40))}s`, '--delay': `${fx(-r() * 40)}s` }); // prettier-ignore
}

/** The town on the far bank: little houses with lights on, about the line y. s: how wide a house is. */
function town(r, x0, x1, y, s) {
  let [walls, roofs, lights] = ['', '', ''];
  for (let x = x0; x < x1; x += s * between(r, 0.82, 1.2)) {
    const [w, h] = [s * between(r, 0.7, 0.95), s * between(r, 0.5, 1.05)];
    walls += `M${fx(x)} ${fx(y + 4)}V${fx(y - h)}h${fx(w)}V${fx(y + 4)}Z`;
    roofs += `M${fx(x - s * 0.07)} ${fx(y - h)}L${fx(x + w / 2)} ${fx(y - h - s * between(r, 0.3, 0.5))}L${fx(x + w + s * 0.07)} ${fx(y - h)}Z`;
    for (const u of [0.2, 0.58])
      if (r() < 0.8)
        lights += `M${fx(x + w * u)} ${fx(y - h * 0.72)}h${fx(w * 0.2)}v${fx(s * 0.2)}h${fx(-w * 0.2)}Z`;
  }
  return `<path d="${walls}" ${ink('#7b2c62')}/><path d="${roofs}" ${ink('#5f2056')}/><path d="${lights}" ${ink('#ffd98f')}/>`;
}

/** Round trees along a line, some of them hearts: n between x0 and x1, their feet at y, about s big. */
function trees(r, x0, x1, y, s, n) {
  let [a, b, trunks] = ['', '', ''];
  for (let i = 0; i < n; i++) {
    const x = x0 + ((x1 - x0) * (i + between(r, 0.2, 0.8))) / n;
    const q = s * between(r, 0.75, 1.15);
    trunks += `M${fx(x)} ${fx(y + 2)}V${fx(y - q)}`;
    if (i % 3 === 1) {
      a += heart(x, y - q * 1.25, q * 0.68);
      b += heart(x - q * 0.1, y - q * 1.32, q * 0.48);
    } else {
      a += oval(x, y - q * 1.2, q * 0.5, q * 0.62);
      b += oval(x - q * 0.1, y - q * 1.3, q * 0.34, q * 0.42);
    }
  }
  return `<path d="${trunks}" ${pen('#4a1a45', Math.max(1.5, s * 0.09))}/><path d="${a}" ${ink('#8c2f66')}/><path d="${b}" ${ink('#b4456f')}/>`;
}

/**
 * The bridge from side to side, W px: the top of its wall at y, `t` thick there, over an arch (its middle at cx, `aw` from there to
 * its sides, reaching down to the water at `water`), of big stones. Gives its picture (art) and how high its top is at x (top).
 */
function bridge(r, W, y, t, water, cx, aw) {
  /** How high its top is at x: it rises a little to the middle. */
  const top = (x) => y + t * 0.5 * ((x - cx) / (W * 0.5)) ** 2;
  let line = '';
  for (let i = 0; i <= 24; i++) line += `${i ? 'L' : 'M'}${fx((W * i) / 24)} ${fx(top((W * i) / 24))}`;
  const spring = water + 2;
  const high = spring - (y + t * 1.12);
  const arch = `M${fx(cx - aw)} ${fx(spring)}A${fx(aw)} ${fx(high)} 0 0 1 ${fx(cx + aw)} ${fx(spring)}`;
  let art = `<path d="${line}V${fx(spring)}H${fx(cx + aw)}A${fx(aw)} ${fx(high)} 0 0 0 ${fx(cx - aw)} ${fx(spring)}H0Z" style="fill:url(#bp-stone)"/>`;
  let [dark, lit] = ['', ''];
  for (let i = 0; i < 70; i++) {
    const [x, v] = [r() * W, r()];
    const yy = top(x) + t * 0.5 + v * (spring - y - t * 0.6);
    // (none in the arch, or half under water)
    const inside = ((x - cx) / (aw * 1.14)) ** 2 + ((yy - spring) / (high * 1.18)) ** 2 < 1;
    if (inside || yy > spring - t * 0.1) continue;
    const w = t * between(r, 0.3, 0.62);
    if (i % 2) dark += oval(x, yy, w, t * 0.15);
    else lit += oval(x, yy, w, t * 0.14);
  }
  art += `<path d="${dark}" ${ink('#6d3763')}/><path d="${lit}" ${ink('#a86a83', 0.75)}/>`;
  art += `<path d="${arch}" ${pen('#c98a93', t * 0.22)}/><path d="${arch}" style="fill:none;stroke:#7d4568;stroke-linecap:butt;stroke-width:${fx(t * 0.22)};stroke-dasharray:${fx(t * 0.05)} ${fx(t * 0.3)}"/>`;
  art += `<path d="${line}" ${pen('#e9a79a', t * 0.26)}/><path d="${line}" transform="translate(0 ${fx(-t * 0.08)})" ${pen('#ffd3b0', t * 0.07)}/>`;
  return { art, top };
}

/** Light of the low sun on the water about cx, from the river's end at `line` down to H: two pictures that take turns. M: the shorter side of the place it's in. */
function glitter(r, cx, line, H, M) {
  const far = M * 0.36;
  let h = '';
  for (const k of [0, 1]) {
    let d = '';
    for (let i = 0; i < 26; i++) {
      const v = r() ** 1.4;
      const w = M * (0.02 + v * 0.07) * between(r, 0.6, 1.3);
      d += `M${fx(cx + (r() - 0.5) * M * (0.16 + v * 0.42) - w)} ${fx(line + 3 + v * (H - line) * 0.9)}h${fx(w * 2)}`;
    }
    const box = [cx - far, line, far * 2, H - line];
    h += sprite('bp-glitter', ...box, box.map(fx).join(' '), `<path d="${d}" ${pen('#ffe6b8', M * 0.006, 0.7)}/>`, { '--delay': `${-k * 3}s` }); // prettier-ignore
  }
  return h;
}

/** Rose petals coming down over a place W x H px, three at a time, turning. M: its shorter side. */
function petalFall(r, W, H, M) {
  let h = '';
  const lots = Math.round(Math.min(11, Math.max(6, (W * H) / 62000)));
  for (let i = 0; i < lots; i++) {
    const s = M * 0.12 + 18;
    let inner = '';
    for (let k = 0; k < 3; k++) {
      const [x, y, q] = [between(r, 14, 86), between(r, 14, 86), between(r, 0.8, 1.25)];
      inner += `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(r() * 360)}) scale(${fx(q)})"><path d="M0 6.500C-6.500 3-7-5.500-2-6.800Q0-5.400 2-6.800C7-5.500 6.500 3 0 6.500Z" ${ink([RED, '#ff8fa9', ROSE, BLUSH][(i + k) % 4])}/><path d="M0 5Q-2.500 0-1-5" ${pen('#ffffff', 0.9, 0.4)}/></g>`;
    }
    h += sprite('bp-petals', ((i + between(r, 0.1, 0.9)) / lots) * W - s / 2, 0, s, s, '0 0 100 100', inner, {
      '--from': `${fx(-s)}px`,
      '--to': `${fx(H)}px`,
      '--drift': `${fx(between(r, -90, 40))}px`,
      '--turn': deg(between(r, -260, 260)),
      '--rest': fx(((i * 0.618) % 1) * 0.86),
      '--d': `${fx(between(r, 15, 24))}s`,
      '--delay': `${fx(-r() * 24)}s`,
    });
  }
  return h;
}

/** How fast the river takes the otters along: so many of their units a second. */
const FLOW = 9;

/** The two otters, drifting across W px at the height y, at q px to each of their units. rest: how far across they are when nothing moves (0 to 1). */
function theOtters(W, y, q, rest) {
  const [l, u, w, d] = [126, 62, 142, 62];
  const vars = {
    '--from': `${fx(W + l * q)}px`,
    '--to': `${fx(-w * q)}px`,
    '--rest': `${fx(W * rest)}px`,
    '--d': `${fx((W + (l + w) * q) / (FLOW * q))}s`,
    '--delay': `${fx(-(W * (1 - rest) + l * q) / (FLOW * q))}s`,
  };
  return joint('bp-drift', 0, y, piece('bp-bob', 0, 0, q, [l, u, w, d], otters()), vars);
}
/**
 * Valentine's Day: a river on the evening of the fourteenth. Cats on the bridge, otters and
 * swans on the water, a balloon with two mice, roses on the banks and paper hearts overhead.
 */
function valentine(r) {
  const { W, H, M, wide } = view();
  const line = H * (wide ? 0.62 : 0.552); // (where the river ends, far off)
  const cx = W * (wide ? 0.532 : 0.5); // (the middle of the bridge, with the cats and the sun)
  let h = defs(PAINT());

  // ---- what keeps still: the sky, the hills with a town, and the river
  let far = `<path d="M0 0H${fx(W)}V${fx(line + 2)}H0Z" style="fill:url(#bp-dusk)"/>`;
  let stars = '';
  for (let i = 0; i < 46; i++) stars += ring(r() * W, H * 0.3 * r() ** 1.3, between(r, 0.5, 1.4));
  far += `<path d="${stars}" ${ink('#ffe9dc', 0.7)}/>`;
  const sun = [cx, line - H * (wide ? 0.05 : 0.035), M * (wide ? 0.085 : 0.12)];
  far += `<circle cx="${fx(sun[0])}" cy="${fx(sun[1])}" r="${fx(sun[2] * 5)}" style="fill:url(#bp-sun)"/><path d="${ring(...sun)}" ${ink('#fff0c6')}/>`;
  /** A line of hills, `up` px above the river's end. */
  const hills = (up, bumps) =>
    Array.from({ length: 9 }, (_, i) => [(W * i) / 8, line - up * (0.62 + 0.38 * Math.sin(i * bumps + 1))]);
  far += land(hills(H * 0.085, 1.1), W, line, '#c94f76') + land(hills(H * 0.05, 1.9), W, line, '#a23a6b');
  const s = M * (wide ? 0.04 : 0.06);
  const foot = line - H * 0.004;
  far += town(r, W * 0.02, W * (wide ? 0.42 : 0.34), foot, s);
  far += town(r, W * (wide ? 0.7 : 0.66), W * 1.02, foot, s);
  far += trees(r, 0, W * 0.4, line, s * 1.05, wide ? 9 : 5);
  far += trees(r, W * 0.64, W, line, s * 1.05, wide ? 7 : 5);
  far += `<path d="M0 ${fx(line)}H${fx(W)}V${fx(H + 4)}H0Z" style="fill:url(#bp-river)"/>`;
  let waves = '';
  for (let i = 0; i < 60; i++) {
    const v = r() ** 1.2;
    const w = M * (0.015 + v * 0.05) * between(r, 0.6, 1.3);
    waves += `M${fx(r() * W - w)} ${fx(line + 4 + v * (H - line) * 0.97)}h${fx(w * 2)}`;
  }
  far += `<path d="${waves}" ${pen('#ffb7b4', M * 0.0036, 0.3)}/>`;
  h += screen(far);

  // ---- the clouds: one of them is a heart
  const c = Math.min(M, H * 0.6); // (smaller in a window that's nearly square, or they'd run into each other)
  if (wide) {
    h += cloud(r, W * 0.12, H * 0.36, M * 0.2, 'long', '#b84673', '#f98b8b');
    h += cloud(r, W * 0.82, H * 0.2, M * 0.2, 'long', '#a83d72', '#ee7d8a');
    h += cloud(r, W * 0.66, H * 0.42, M * 0.13, 'long', '#dd6681', '#ffb093');
    h += cloud(r, W * 0.36, H * 0.24, M * 0.11, 'heart', '#d5587f', '#ff9d96');
  } else {
    h += cloud(r, W * 0.6, H * 0.13, c * 0.2, 'long', '#8a2f6c', '#d9627f');
    h += cloud(r, W * 0.85, H * 0.34, c * 0.24, 'long', '#cd527b', '#ff9a90');
    h += cloud(r, W * 0.1, H * 0.4, c * 0.2, 'long', '#d5587f', '#ffa693');
    h += cloud(r, W * 0.27, H * 0.21, c * 0.15, 'heart', '#c94c7a', '#ff9d96');
  }

  // ---- the balloon, and the light on the water
  const [bx, by, bq] = wide ? [W * 0.6, H * 0.36, M * 0.00125] : [W * 0.83, H * 0.225, c * 0.00098];
  h += piece('bp-balloon', bx, by, bq, [90, 218, 90, 4], balloon(), { '--u': `${fx(bq)}px` });
  h += glitter(r, cx, line, H, M);

  // ---- the bridge, with paper hearts along its wall, and the cats on it
  const t = M * (wide ? 0.05 : 0.068);
  const y = H * (wide ? 0.575 : 0.531);
  const water = H * (wide ? 0.74 : 0.648);
  const { art, top } = bridge(r, W, y, t, water, cx, W * (wide ? 0.17 : 0.36));
  h += stays(strip(art, y - t, water + 6));
  const n = wide ? 7 : 5;
  for (let i = 0; i < n; i++) {
    const [x0, x1] = [(W * i) / n, (W * (i + 1)) / n];
    h += garland([x0, top(x0) + t * 0.2], [x1, top(x1) + t * 0.2], t * 0.42, wide ? 5 : 4, t * 0.17, [CREAM, '#ff7f9c', RED], -i * 1.3); // prettier-ignore
  }
  const cq = (M * (wide ? 0.105 : 0.128)) / 80;
  h += theCats(cx, y - t * 0.1, cq);

  // ---- on the water (in a square window the swans are smaller, to leave the cats' tails in sight)
  let [sx, sy, sq] = wide
    ? [W * (0.775 - Math.max(0, 1.6 - W / H) * 0.2), H * 0.81, Math.min(M * 0.00165, W * 0.00108)]
    : [W * 0.5, 0, Math.min(M * 0.00205, H * 0.00138)];
  if (!wide) sy = Math.max(H * 0.83, y - t * 0.1 + 66 * cq + 158 * sq); // (their heads are below the cats' tails)
  h += theSwans(sx, sy, sq);
  // (the otters go by nearer to us, below the swans' reflection)
  const oy = wide ? H * 0.925 : Math.min(H * 0.97, Math.max(H * 0.95, sy + 98 * sq));
  h += theOtters(W, oy, (wide ? M : c) * (wide ? 0.001 : 0.0009), wide ? 0.3 : 0.36);
  h += '<div class="bp-river"></div>'; // (the win's heart of stars, and its lanterns)

  // ---- the banks: lamps, and roses
  const lh = M * (wide ? 0.42 : 0.44);
  const ly = H * (wide ? 0.93 : 0.86);
  const lamps = wide ? [0.025, 0.975] : [0.035, 0.965];
  // (on a tall screen the roses are lower than that: the lamps' feet are behind them)
  const more = wide ? 0 : H * 0.125 - M * 0.08;
  let banks = lamps.map((u) => lamp(W * u, ly, lh, more)).join('');
  const bw = wide ? Math.min(M * 0.4, W * 0.26) : M * 0.46;
  banks += roseBush(r, W * 0.01, H * 0.985, bw, bw * 0.62, 13);
  banks += roseBush(r, W * 0.99, H * 0.985, bw, bw * 0.62, 13);
  if (wide) {
    banks += roseBush(r, W * 0.16, H * 1.03, bw * 0.8, bw * 0.4, 9);
    banks += roseBush(r, W * 0.5, H * 1.05, bw * 0.9, bw * 0.36, 9);
  }
  lamps.forEach((u, i) => (h += lampLight(W * u, ly, lh, -i * 2.2)));
  h += stays(strip(banks, ly - lh, H));

  // ---- paper hearts across the top, and petals on the wind
  const g = M * (wide ? 0.017 : 0.021);
  const m = wide ? 4 : 2;
  for (let i = 0; i < m; i++) {
    const [y0, y1] = i % 2 ? [H * 0.012, -H * 0.004] : [-H * 0.004, H * 0.012];
    h += garland([(W * i) / m, y0], [(W * (i + 1)) / m, y1], H * (wide ? 0.065 : 0.045), wide ? 11 : 9, g, [ROSE, CREAM, RED, BLUSH, GOLD], -i * 1.7); // prettier-ignore
  }
  h += petalFall(r, W, H, M);
  layout.valentine = { M, wide, line, water, cats: [cx, y, cq], swans: [sx, sy, sq] };
  return h;
}

// ---------- the win ----------

/** Cupid's arrow, 60 long, its point at (0, 0), flying to the right. */
const ARROW = `<path d="M-52 0H-10" ${pen('#ffd98a', 3)}/><path d="M-60-7L-52 0L-60 7M-54-7L-46 0L-54 7" ${pen('#ff9db3', 3)}/><path d="${heart(0, 0, 9)}" transform="translate(-6 0) rotate(-90)" ${ink('#ff3f68')}/><path d="M-9-5q-2 1-2 3" ${pen('#ffd0da', 1.6)}/>`;

/** One of the owl's wings, spread, from his shoulder at (0, 0) out to the right. */
const owlWing = () =>
  `<path d="M-2 4C12-24 40-36 66-32Q64-25 54-20Q57-14 46-9Q47-3 34 1Q33 7 20 8Q10 14 0 12Z" ${ink('#c98545')}/><path d="M-2 4C12-24 40-36 66-32Q50-26 34-18Q18-8 10 4Z" ${ink('#eab16c')}/>
  <path d="M54-20Q44-16 34-15M46-9Q36-6 27-7M34 1Q26 2 19 0" ${pen('#8f5527', 1.6, 0.7)}/><path d="M12-8l3 2M22-15l3 2M32-21l3 2M20-4l3 2" ${pen('#fff3e0', 2, 0.9)}/>`;

/** Cupid's bow, held at (40, -2): `drawn` with the arrow on its string, or let go. */
const bow = (drawn) =>
  `<path d="${drawn ? 'M31-31L9-2L31 27' : 'M31-31V27'}" ${pen('#fff3e0', 1.5)}/><path d="M31-31Q36-35 33-38M31 27Q36 31 33 34M31-31C46-24 40-8 41-2C40 4 46 20 31 27" ${pen('#b9772c', 5)}/><path d="M31-31C46-24 40-8 41-2C40 4 46 20 31 27" ${pen('#ffd27a', 2.6)}/>${drawn ? `<g transform="translate(62 -2) scale(.9)">${ARROW}</g>` : ''}`;

/** A barn owl from the front, its middle at (0, 0) and some 100 high, with a wreath of roses and a sash: Cupid, but for his wings and his bow. */
const owl = () => {
  let wreath = '';
  for (let i = 0; i < 7; i++) {
    const a = ((i - 3) / 3) * 0.98;
    const [x, y] = [Math.sin(a) * 26, -36 - Math.cos(a) * 21];
    wreath += `<path d="${oval(x - 4, y + 1, 4.6, 2.2, (a * 180) / Math.PI - 30)}${oval(x + 4, y + 1, 4.6, 2.2, (a * 180) / Math.PI + 30)}" ${ink('#ffc95e')}/>`;
    if (i % 2 === 0) wreath += rose(x, y, 4.4, [RED, '#ff8fa9'][(i / 2) % 2]);
  }
  return `<path d="M-10 22L-15 45L-6 41L0 48L6 41L15 45L10 22Z" ${ink('#c98545')}/><path d="M-5 24L-6 41M5 24L6 41M0 24V46" ${pen('#8f5527', 1.4, 0.7)}/>
  <path d="M-22-24Q-28 8-13 26Q0 36 13 26Q28 8 22-24Z" ${ink('#eab16c')}/><path d="M-16-24Q-20 6-10 22Q0 30 10 22Q20 6 16-24Z" ${ink('#fff6ea')}/>
  <path d="M-8 6l.1 2M0 12l.1 2M7 7l.1 2M-4 19l.1 2M5 18l.1 2M-11-1l.1 2M11-2l.1 2" ${pen('#d9a066', 2.2)}/>
  <path d="M-21-18Q-2-8 17 16" ${pen('#c0203f', 8)}/><path d="M-21-19.500Q-2-9.500 18 14" ${pen('#ff6f8b', 2.2, 0.8)}/><path d="${heart(-2, -5.5, 6.5)}" ${ink('#ffd27a')}/><path d="M-6-8.500q.5-1.500 2-1.700" ${pen('#fff8e2', 1.4)}/>
  <ellipse cx="0" cy="-36" rx="28" ry="23.500" ${ink('#eab16c')}/><path d="M-26-30Q-20-14 0-12Q20-14 26-30Q22-18 0-15Q-22-18-26-30Z" ${ink('#c98545')}/>
  <path d="${heart(0, -33, 23)}" ${ink('#c98545')}/><path d="${heart(0, -33.3, 21)}" ${ink('#fffaf2')}/>
  <path d="M-3-29Q0-32 3-29L0-20Z" ${ink('#ffb08a')}/><path d="M0-30V-21" ${pen('#e0835c', 0.9)}/><path d="${ring(-15, -27, 3.6)}${ring(15, -27, 3.6)}" ${ink('#ff9db3', 0.7)}/>${wreath}`;
};
/** The owl's eyes: 'open', or shut with joy. */
const owlEyes = (how) =>
  how === 'open'
    ? `<path d="${oval(-9.5, -36.5, 4.8, 5.6)}${oval(9.5, -36.5, 4.8, 5.6)}" ${ink(INK)}/><path d="${ring(-11, -38.6, 1.7)}${ring(8, -38.6, 1.7)}${ring(-8, -34.6, 0.8)}${ring(11, -34.6, 0.8)}" ${ink('#ffffff')}/>`
    : `<path d="M-14.500-35Q-9.500-41-4.500-35M4.500-35Q9.500-41 14.500-35" ${pen(INK, 2.6)}/>`;

/** One of the owl's legs, along this path, and the foot at its end, (x, y). */
const leg = (d, x, y) =>
  `<path d="${d}" ${pen('#b9732f', 8.6)}/><path d="${d}" ${pen('#f0bd7c', 5.6)}/><path d="${ring(x, y, 4.6)}" ${ink('#ffb08a')}/><path d="M${x - 2.4} ${y - 1.6}v3.600M${x + 1.2} ${y - 1.8}v3.800" ${pen('#d9784e', 1.1)}/>`;
/** The bow as the owl holds it, in one foot: `drawn`, with the arrow on its string in the other, or let go. */
const heldBow = (drawn) =>
  `${drawn ? '' : leg('M-9 25Q-10 29-10 31', -10, 32)}${bow(drawn)}${leg('M11 25Q30 26 40 2', 41, -2)}${drawn ? leg('M-9 25Q-6 6 6 0', 8, -2) : ''}`;

/** The owl in the air, his middle at (0, 0), at q px to each of his units, beating his wings: with his bow drawn and let go, and his eyes open and shut, one over the other (the styles say which of them shows). */
function flyingOwl(q) {
  const all = [44, 74, 72, 50];
  const wing = [6, 42, 70, 18];
  const parts =
    piece('bp-wing', 17 * q, -16 * q, q, wing, owlWing(), { '--turn': '34deg' }) +
    piece('bp-wing', -17 * q, -16 * q, q, [wing[2], wing[1], wing[0], wing[3]], turned(owlWing()), { '--turn': '-34deg' }) +
    piece('', 0, 0, q, all, owl()) +
    piece('bp-eyes', 0, 0, q, all, owlEyes('open')) +
    piece('bp-glad', 0, 0, q, all, owlEyes('shut')) +
    piece('bp-aim', 0, 0, q, all, heldBow(true)) +
    piece('bp-loose', 0, 0, q, all, heldBow(false)); // prettier-ignore
  return joint('bp-hover', 0, 0, parts);
}

/** A paper lantern in the shape of a heart, lit from inside, some 40 across, about (0, 0). */
const LANTERN = `<circle r="44" style="fill:url(#bp-warmth);fill-opacity:.8"/><path d="${heart(0, 0, 20)}" style="fill:url(#bp-paper)"/><path d="${heart(0, 3, 11)}" ${ink('#fff3c4', 0.75)}/><path d="M0-10.800Q-9-2 0 18.400Q9-2 0-10.800" ${pen('#d94a6a', 1.1, 0.6)}/><path d="${heart(0, 0, 20)}" ${pen('#ffd9a0', 1.4)}/><path d="M0 18.400v5M-3 23.400h6" ${pen('#8a3a4a', 1.6)}/>`;

/** The outline of the sky's heart as places, evenly from its dip round to the right: n of them, in parts of its half width. */
function outline(n) {
  // (the right side, in curves as `heart` has them, then the left one)
  const curves = [
    [0, -0.54, 0.08, -0.76, 0.26, -0.9, 0.5, -0.9],
    [0.5, -0.9, 0.74, -0.9, 1, -0.7, 1, -0.34],
    [1, -0.34, 1, 0.14, 0.5, 0.52, 0, 0.92],
  ];
  const right = [];
  for (const [ax, ay, bx, by, gx, gy, dx, dy] of curves)
    for (let i = 0; i < 40; i++) {
      const [t, u] = [i / 40, 1 - i / 40];
      const [a, b, c, d] = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
      right.push([a * ax + b * bx + c * gx + d * dx, a * ay + b * by + c * gy + d * dy]);
    }
  const all = [...right, [0, 0.92], ...right.reverse().map(([x, y]) => [-x, y])];
  const far = [0];
  for (let i = 1; i < all.length; i++)
    far.push(far[i - 1] + Math.hypot(all[i][0] - all[i - 1][0], all[i][1] - all[i - 1][1]));
  return Array.from({ length: n }, (_, k) => all[far.findIndex((d) => d >= (far[far.length - 1] * k) / n)]);
}

/** A star that shines: four thin rays, in a 40 x 40 box about (0, 0). */
const STAR = `<circle r="9" ${ink('#ffb3c4', 0.5)}/><path d="M0-20C1.200-4.500 4.500-1.200 20 0C4.500 1.200 1.200 4.500 0 20C-1.200 4.500-4.500 1.200-20 0C-4.500-1.200-1.200-4.500 0-20Z" ${ink('#fffbea')}/>`;

// When the arrow is at the heart's dip, and when it has been all the way round (seconds into the win: the keyframes of bp-arrow go by these too).
const ROUND = [1.2, 2.3];

/** The heart in the sky, about (x, y), `q` px from there to its sides: stars that come out where the arrow (`from`: the bow, seen from the heart's middle, and s its size) goes by, and then it beats, twice. */
function skyHeart(r, x, y, q, from, s) {
  const spots = outline(32);
  const big = Math.min(q, 260);
  let inner = piece('bp-blush', 0, 0, q / 100, [104, 94, 104, 96], `<path d="${heart(0, 0, 100)}" ${ink('#ff7f9c', 0.34)}/><path d="${heart(0, 0, 100)}" ${pen('#ffd9e0', 1.6, 0.8)}/>`); // prettier-ignore
  /** When the arrow goes by the star i. */
  const when = (i) => ({ '--t': `${fx(ROUND[0] + ((ROUND[1] - ROUND[0]) * i) / spots.length)}s` });
  // every other star is a big one, that comes out by itself; the little ones between come two at a time, as one picture
  for (let i = 0; i < spots.length; i += 2)
    inner += piece('bp-star', spots[i][0] * q, spots[i][1] * q, big * between(r, 0.0054, 0.007), [20, 20, 20, 20], STAR, when(i)); // prettier-ignore
  for (let i = 1; i < spots.length; i += 4) {
    const two = [spots[i], spots[i + 2]].map(([u, v]) => [u * q, v * q, big * between(r, 0.0032, 0.0042)]);
    const [xs, ys] = [0, 1].map((k) => two.map((star) => star[k]));
    const [x0, y0] = [Math.min(...xs) - 20, Math.min(...ys) - 20];
    const [w, h] = [Math.max(...xs) + 20 - x0, Math.max(...ys) + 20 - y0];
    inner += sprite('bp-part bp-dust', x0, y0, w, h, `${fx(x0)} ${fx(y0)} ${fx(w)} ${fx(h)}`, two.map(([x1, y1, k]) => put(STAR, x1, y1, k)).join(''), when(i + 1)); // prettier-ignore
  }
  const arrow = piece('bp-arrow', 0, 0, s, [64, 12, 6, 12], ARROW, {
    '--u': `${fx(q)}px`,
    '--from-x': `${fx(from[0])}px`,
    '--from-y': `${fx(from[1])}px`,
    '--aim': deg((Math.atan2(-0.54 * q - from[1], -from[0]) * 180) / Math.PI),
  });
  let burst = '';
  for (let i = 0; i < 12; i++) {
    const [a, d] = [(i / 12) * Math.PI * 2 + r(), between(r, 26, 46)];
    burst += `<path d="${heart(Math.cos(a) * d, Math.sin(a) * d, between(r, 2.4, 4.6))}" ${ink([RED, '#ff8fa9', CREAM, GOLD][i % 4])}/>`;
  }
  inner += piece('bp-burst', 0, 0, q / 80, [52, 52, 52, 52], burst);
  return joint('bp-sky-heart', x, y, inner) + joint('', x, y, arrow);
}

/** A little heart that goes up from (x, y), `size` px across, at `t` seconds. up: how far. */
const rising = (r, x, y, size, t, up) =>
  piece('bp-rise', x, y, size / 28, [15, 15, 15, 15], `<path d="${heart(0, 0, 14)}" ${ink([RED, '#ff8fa9', BLUSH, '#ff5c80'][Math.floor(r() * 4)])}/>`, { '--t': `${fx(t)}s`, '--up': `${fx(-up)}px`, '--dx': `${fx(up * between(r, -0.3, 0.3))}px`, '--turn': deg(between(r, -30, 30)) }); // prettier-ignore

/**
 * Valentine's Day's win: a barn owl dressed as Cupid flies in and lets go an arrow. It flies all the way
 * round a big heart, with stars coming out behind it, and into its middle; the heart beats, lanterns rise from the
 * river, and hearts go up from the cats and the swans.
 */
function valentineWin(r, W, H) {
  const { M, wide, water, cats, swans } = layout.valentine;
  // the heart goes round the Level Complete card on a wide screen, and round the top of it on a tall one
  const [hx, hy, hq] = wide
    ? [W * 0.5, H * 0.46, Math.min(H * 0.43, W * 0.4)]
    : [W * 0.5, H * 0.3, Math.min(W * 0.445, H * 0.25)];
  // the owl, up on the left; his arrow leaves from (62, -2) on him
  const [ox, oy, oq] = wide
    ? [Math.max(W * 0.13, H * 0.13), H * 0.27, M * 0.00165]
    : [W * 0.19, H * 0.118, Math.min(W * 0.0025, H * 0.00125)];
  const sky = skyHeart(r, hx, hy, hq, [ox + 62 * oq - hx, oy - 2 * oq - hy], oq * 0.9);

  // the lanterns, off the river, from the far ones to the near
  let lanterns = '';
  const n = wide ? 13 : 9;
  for (let i = 0; i < n; i++) {
    const near = i / (n - 1);
    const q = M * (0.0009 + near * 0.0012) * between(r, 0.9, 1.15);
    const x = W * (((i * 0.618 + 0.13) % 1) * 0.96 + 0.02);
    const y = water + (H - water) * near * 0.86;
    lanterns += piece('bp-lantern', x, y, q, [44, 44, 44, 44], LANTERN, {
      '--up': `${fx(-(y + 50 * q) * between(r, 0.86, 1))}px`,
      '--dx': `${fx(W * between(r, -0.07, 0.07))}px`,
      '--t': `${fx(0.25 + ((i * 0.382) % 1) * 0.9)}s`,
      '--d': `${fx(2.7)}s`,
      '--turn': deg(between(r, 4, 9) * (i % 2 ? 1 : -1)),
    });
  }

  // hearts from the cats, all along, and from the swans when the big heart beats
  let top = '';
  for (let i = 0; i < 6; i++)
    top += rising(r, cats[0] + cats[2] * between(r, -30, 30), cats[1] - cats[2] * 66, cats[2] * between(r, 15, 24), 0.375 + i * 0.4375, M * between(r, 0.13, 0.2)); // prettier-ignore
  for (let i = 0; i < 5; i++)
    top += rising(r, swans[0] + swans[2] * between(r, -34, 34), swans[1] - swans[2] * 120, swans[2] * between(r, 22, 36), 1.75 + i * 0.25, M * between(r, 0.16, 0.26)); // prettier-ignore
  // the owl: he comes in from `--in` px away, draws his bow, lets go, and flies off again `--out` px up
  top += joint('bp-cupid', ox, oy, flyingOwl(oq), {
    '--in-x': `${fx(-(ox + 90 * oq))}px`,
    '--in-y': `${fx(H * 0.1)}px`,
    '--out-x': `${fx(W * 0.12)}px`,
    '--out-y': `${fx(-(oy + 60 * oq))}px`,
    '--u': `${fx(oq)}px`,
  });
  return [sky, lanterns, top];
}

export const VALENTINE_DESIGNS = { valentine };
// One fixed seed per theme, so its layout never changes between visits.
export const VALENTINE_SEEDS = { valentine: 214 };
export const VALENTINE_WINS = {
  // Cupid, a barn owl, shoots an arrow that draws a heart in stars, and lanterns rise off the river
  valentine: { speed: 2, draw: valentineWin, into: ['.bp-river', '.bp-river', null] },
};
