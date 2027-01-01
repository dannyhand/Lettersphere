// Backgrounds and win effects for Tavern, Theater and Potion Shop: three
// rooms, seen straight on. Same rules as js/backgrounds.js: only transform and
// opacity animate, positions come from the seeded r(). Their styles are the br-
// classes in css/backgrounds-rooms.css.
//
// The things in a room (a mug, a bottle, the cat) are drawn once each in a small
// box of their own units, and `put` stands them where the room wants them. Sizes
// in the room are parts of M, the window's shorter side.
//
// Where things go: on a phone, the wheel and later the Level Complete card
// cover the middle, so each room keeps its liveliest part (the fire, the
// stage, the cauldron) in the bottom quarter, which the card leaves clear.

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
  mix,
  pick,
  put,
  rad,
  ring,
  screen,
  seeded,
  sprite,
  strip,
  timing,
  view,
  stays,
} from './bg-kit.js';

// where each room put things, for its win effect to start from
const layout = {};

// ---------- pencils: the shapes most of the drawings are made of ----------
/** How solid a shape is, as a bit of CSS (nothing when it's fully solid). */
const see = (name, o) => (o < 1 ? `;${name}-opacity:${o}` : '');
/** A filled shape. `o`: how solid (0 to 1). */
export const area = (d, colour, o = 1) => `<path d="${d}" style="fill:${colour}${see('fill', o)}"/>`;
/** A line `w` thick, round at its ends. o: how strong. */
export const line = (d, colour, w, o = 1) =>
  `<path d="${d}" style="stroke:${colour};stroke-width:${fx(w)};stroke-linecap:round;stroke-linejoin:round${see('stroke', o)}"/>`;
/** A box, its corners rounded by `q`. o: how strong. */
export const box = (x, y, w, h, colour, q = 0, o = 1) =>
  `<rect x="${fx(x)}" y="${fx(y)}" width="${fx(w)}" height="${fx(h)}"${q ? ` rx="${fx(q)}"` : ''} style="fill:${colour}${see('fill', o)}"/>`;
/** An oval (a circle if `ry` is left out). o: how strong. */
export const oval = (x, y, rx, colour, ry = rx, o = 1) =>
  `<ellipse cx="${fx(x)}" cy="${fx(y)}" rx="${fx(rx)}" ry="${fx(ry)}" style="fill:${colour}${see('fill', o)}"/>`;

// Gradients the rooms' things share. br-round makes a thing look round: laid
// over it, it darkens both edges and leaves a line of light. br-ball does that
// for a ball, lit from the upper left. (The colour changes where nothing of it
// shows: a gradient from white straight to black goes through a chalky grey.)
const PAINT =
  lin(
    'br-round',
    [
      [0, '#140904', 0.45],
      [0.13, '#140904', 0],
      [0.13, '#fff', 0],
      [0.26, '#fff', 0.24],
      [0.44, '#fff', 0],
      [0.44, '#140904', 0],
      [1, '#140904', 0.56],
    ],
    [0, 0, 1, 0]
  ) +
  rad(
    'br-ball',
    [
      [0, '#fff', 0.34],
      [0.3, '#fff', 0],
      [0.3, '#140904', 0],
      [1, '#140904', 0.6],
    ],
    0.34,
    0.28,
    0.78
  ) +
  // the sky outside the window, and the moon's light in it
  lin('br-frost', [
    [0, '#0f1d40'],
    [0.6, '#345a94'],
    [1, '#7fa0cf'],
  ]) +
  rad('br-moonlight', [
    [0, '#dfe9ff', 0.6],
    [1, '#dfe9ff', 0],
  ]) +
  // the tavern's fire on the bricks behind it, the soot at the top, the shade along the floor's edge
  rad(
    'br-brickglow',
    [
      [0, '#d9622a'],
      [0.45, '#8a3517'],
      [1, '#1c0f09'],
    ],
    0.5,
    1,
    0.95
  ) +
  lin('br-soot', [
    [0, '#0b0503'],
    [0.24, '#0b0503', 0.95],
    [0.6, '#0b0503', 0],
  ]) +
  lin('br-foot', [
    [0, '#1a0c05', 0.6],
    [1, '#1a0c05', 0],
  ]) +
  // a pool of light (as a hole cut in the dark: see gloom), the table's top
  rad('br-pool', [
    [0, '#000'],
    [0.35, '#000', 0.75],
    [1, '#000', 0],
  ]) +
  lin('br-table', [
    [0, '#7a4c26'],
    [1, '#a56d3a'],
  ]) +
  // a bubble, and a candle flaring up, in the tavern's win
  rad('br-bead', [
    [0.55, '#ffd682', 0],
    [0.75, '#ffd682', 0.4],
    [1, '#ffd682', 0.4],
  ]) +
  rad('br-star', [
    [0, '#ffffff'],
    [0.3, '#fffdf2'],
    [1, '#ffe3a0'],
  ]) +
  // the theater's: a fold of velvet, and the footlights' light on the curtain
  lin(
    'br-fold',
    [
      [0, '#1c0206', 0.78],
      [0.2, '#1c0206', 0.28],
      [0.33, '#1c0206', 0],
      [0.33, '#ffb3a4', 0],
      [0.47, '#ffb3a4', 0.34],
      [0.62, '#ffb3a4', 0],
      [0.62, '#1c0206', 0],
      [1, '#1c0206', 0.8],
    ],
    [0, 0, 1, 0]
  ) +
  lin('br-highshade', [
    [0, '#12030a', 0.5],
    [0.7, '#12030a', 0],
  ]) +
  lin('br-footlit', [
    [0, '#ffb066', 0],
    [1, '#ffb066', 0.4],
  ]) +
  rad('br-spot', [
    [0, '#fff3d0', 0.34],
    [0.8, '#ffe3ac', 0.26],
    [1, '#ffe3ac', 0],
  ]) +
  rad('br-lampglow', [
    [0, '#ffe9b0', 0.95],
    [0.22, '#ffd98a', 0.5],
    [1, '#ffb347', 0],
  ]) +
  // the potion shop's cauldron: its iron, and the brew
  rad(
    'br-iron',
    [
      [0, '#8b97ab', 0.5],
      [0.35, '#8b97ab', 0],
      [0.35, '#05060a', 0],
      [1, '#05060a', 0.85],
    ],
    0.3,
    0.2,
    0.85
  ) +
  lin('br-dusk', [
    [0, '#141a4a'],
    [0.55, '#43348a'],
    [1, '#a45fa8'],
  ]) +
  rad('br-pool-green', [
    [0, '#eafff0'],
    [0.35, '#8dffb4'],
    [1, '#2fbf6c'],
  ]) +
  rad('br-lamplit', [
    [0, '#fff6d0'],
    [0.6, '#ffc766', 0.8],
    [1, '#c9772a', 0.9],
  ]);

// ======================================================================
// Tavern (its candles, flames and stones, and the dark, are used by the other
// rooms as well)
// ======================================================================

// A mug's foam: a heap of round blobs over the rim of a mug 46 wide, one drip down its side.
const FOAM =
  area(
    'M1 4C-4 2-4-6 2-7C2-13 10-15 14-12C17-18 27-18 30-12C35-16 44-13 44-7C50-6 51 2 46 4C45 5 44 6 43 6V15Q40.5 19 38 15V7Q24 9 10 7Q4 7 1 4Z',
    '#fff3dc'
  ) +
  area('M4 3Q14 6.5 24 6T44 2.5Q45 5 43 6V13Q42.4 9 38 7Q24 9 10 7Q5 6.5 4 3Z', '#e8cfa6') +
  area(ring(12, -6, 3) + ring(27, -9, 3.4) + ring(38, -6, 2.4) + ring(19, -2, 2), '#ffffff', 0.75);

// Mugs, each standing in a 74 x 60 box, its handle at the right: staves of oak
// with iron hoops, pewter, and glazed clay.
const MUGS = {
  oak:
    line('M46 13H56Q66 13 66 24V35Q66 48 53 48H48', '#4a2c18', 8) +
    line('M46 11.5H56Q66.5 12 67 24', '#8a5a36', 2.5) +
    area('M3 0H46L49.5 60H-.5Z', '#8f5f39') +
    line('M10.5 1L8.5 59M18 1L17 59M25 1V59M32 1L33 59M39 1L41 59', '#5b3820', 1.1) +
    area('M2.4 9H46.6L47.2 17H1.9ZM.6 42H48.6L49.1 50H.1Z', '#767f88') +
    area('M2.4 9H46.6L46.8 11H2.3ZM.6 42H48.6L48.8 44H.5Z', '#b9c2c9') +
    area('M3 0H46L49.5 60H-.5Z', 'url(#br-round)'),
  pewter:
    line('M45 14C58 8 68 16 66 28C65 40 58 47 48 48', '#59656f', 6.5) +
    line('M47 12C58 8 66 14 65.6 24', '#a9b6bf', 2) +
    area('M4 0H45C44 14 47 22 48.5 32C50 46 47 56 46 60H3C2 56-1 46 .5 32C2 22 5 14 4 0Z', '#8d9aa4') +
    area('M3.8 0H45.2V5H3.8ZM1.2 53H47.8Q47 57 46 60H3Q2 57 1.2 53Z', '#a7b3bc') +
    line('M1.6 26Q24 31 47.4 26M.8 30Q24 35 48.2 30', '#5f6b75', 1.2) +
    area('M4 0H45C44 14 47 22 48.5 32C50 46 47 56 46 60H3C2 56-1 46 .5 32C2 22 5 14 4 0Z', 'url(#br-round)'),
  clay:
    line('M46 12C60 10 68 18 66 30C64 42 56 48 47 49', '#6f3522', 7.5) +
    line('M48 10.6C59 9.6 66 16 65.8 25', '#c98363', 2.2) +
    area('M3 0H46Q49 30 46 60H3Q0 30 3 0Z', '#a85a3c') +
    area('M1.6 18Q24 23 47.4 18L47.7 34Q24 39 1.3 34Z', '#e0c08e') +
    line('M4 28L10 22L16 29.5L22 23L28 30L34 23L40 29L46 22', '#7c3a26', 2) +
    area('M3 0H46L46.3 4H2.7Z', '#c97b57') +
    area('M3 0H46Q49 30 46 60H3Q0 30 3 0Z', 'url(#br-round)'),
};

// A barrel lying down, seen end on, 100 across about (0, 0): its staves' ends,
// the hoop, the planks of its lid, and a tap.
const BARREL =
  oval(0, 0, 50, '#5a3820') +
  oval(0, 0, 48, '#7d5230') +
  oval(0, 0, 45.5, '#4b545c') +
  oval(0, 0, 41.5, '#2c1a0f') +
  oval(0, 0, 39.5, '#8d5f38') +
  line('M-13-37V37M0-39.4V39.4M13-37V37M-26-29.6V29.6M26-29.6V29.6', '#5f3c22', 1.5) +
  area('M-38-10H38V-1H-38Z', '#7a4f2d') +
  line('M-38-10H38M-38-1H38', '#573620', 1.2) +
  line('M-30-31Q0-46 30-31', '#c9d1d6', 1.6, 0.55) +
  oval(0, 0, 50, 'url(#br-ball)') +
  // the tap: its spout, and the handle across it
  area('M-5 14H5V25H3.5V33H-3.5V25H-5Z', '#c9973f') +
  area('M-5 14H-1.5V25H-1.8V33H-3.5V25H-5Z', '#f0cd7c') +
  area('M-11 8.5Q0 5.5 11 8.5V13Q0 10.5-11 13Z', '#dcae55');

// A barrel standing up, in a 64 x 84 box: it bulges, and three hoops hold it.
const CASK_SIDE = 'M7 6Q32 2 57 6Q66 42 57 80Q32 85 7 80Q-2 42 7 6Z';
const CASK =
  area(CASK_SIDE, '#8a5c36') +
  line('M17 5Q11 42 17 80M27 4Q24 42 27 81M37 4Q40 42 37 81M47 5Q53 42 47 80', '#5b3820', 1.3) +
  area(
    'M4.9 14Q32 19 59.1 14L60.4 22Q32 27 3.6 22ZM2.7 38Q32 43 61.3 38L61.3 46Q32 51 2.7 46ZM3.8 64Q32 69.5 60.2 64L58.9 72Q32 77.5 5.1 72Z',
    '#59636c'
  ) +
  line('M5.3 15.5Q32 20.5 58.7 15.5M2.9 39.5Q32 44.5 61.1 39.5M4.2 65.5Q32 71 59.8 65.5', '#aab5bd', 1.1) +
  area(CASK_SIDE, 'url(#br-round)') +
  // its lid
  oval(32, 6, 25, '#6b4427', 4.2) +
  oval(32, 5.6, 22.5, '#a5723f', 3.1) +
  line('M20 3.2V8M32 2.5V8.7M44 3.2V8', '#6b4427', 0.9);

// A lute, hanging by its head: 62 wide, 176 tall.
const LUTE =
  area('M26 34H36L35 84H27Z', '#6a3f22') +
  line('M27 44H35M27 52H35M27 60H35M27 67H35M27 74H35', '#d9b36a', 0.9) +
  // its head, bent back, and the pegs
  area('M25 36L18 10L27 6L37 36Z', '#4e2c17') +
  line('M20 14L12 16M22 21L14 23M24 28L16 30M29 13L38 9M31 20L40 16M33 27L42 23', '#2f1a0d', 2.6) +
  // the bowl, its edge, the carved rose and the bridge
  area('M31 78C46 82 62 104 62 132C62 158 48 174 31 174C14 174 0 158 0 132C0 104 16 82 31 78Z', '#7a4722') +
  area(
    'M31 81C44 85 58.5 106 58.5 132C58.5 156 46 170.5 31 170.5C16 170.5 3.5 156 3.5 132C3.5 106 18 85 31 81Z',
    '#d79a4e'
  ) +
  oval(31, 122, 11, '#5a3216') +
  line(
    ring(31, 122, 8) + ring(31, 122, 4) + 'M31 111V133M20 122H42M23.2 114.2L38.8 129.8M38.8 114.2L23.2 129.8',
    '#c98c43',
    1
  ) +
  line(ring(31, 122, 11), '#8a5426', 1.6) +
  box(17, 152, 28, 4.5, '#5a3216', 1.5) +
  line('M28 36V153M30 36V153M32 36V153M34 36V153', '#fbf0d2', 0.5, 0.85) +
  area(
    'M31 81C44 85 58.5 106 58.5 132C58.5 156 46 170.5 31 170.5C16 170.5 3.5 156 3.5 132C3.5 106 18 85 31 81Z',
    'url(#br-ball)'
  );

// The landlord's big fish, on a board: 128 x 56. (Lying to the left.)
const FISH_BODY = 'M9 29C18 17 38 10 62 12C82 13.5 96 20 106 26L106 33C96 38 82 44 62 45C38 46 18 41 9 29Z';
const FISH_BOARD =
  area('M14 0H114Q128 0 128 14V42Q128 56 114 56H14Q0 56 0 42V14Q0 0 14 0Z', '#4a2a17') +
  area('M15 3H113Q125 3 125 15V41Q125 53 113 53H15Q3 53 3 41V15Q3 3 15 3Z', '#7d4f2b') +
  line('M12 12H70M40 8H112M16 48H60M70 50H110M96 44H118', '#5f3a1e', 1, 0.8);
// (its front and its back are apart, as it bends between them, at (80, 28.8), when it sings in a win)
const FISH_SKIN =
  area(FISH_BODY, '#6f8a5c') +
  area('M9 29C18 41 38 46 62 45C82 44 96 38 106 33L106 30C92 34 78 36 60 36C38 36 22 33 9 29Z', '#e2d6a8') +
  area(
    ring(40, 20, 1.5) +
      ring(50, 17.5, 1.3) +
      ring(58, 22, 1.6) +
      ring(68, 18, 1.4) +
      ring(76, 23, 1.5) +
      ring(86, 22, 1.2) +
      ring(47, 25, 1.2) +
      ring(94, 26, 1.1),
    '#3d5138'
  );
const FISH_BACK =
  area('M104 29L121 13Q117 29 121 46ZM80 43Q84 50 92 48L90 40Z', '#5c7450') +
  line('M107 28L118 18M107 29.5H117M107 31L118 41', '#3d5138', 1) +
  FISH_SKIN;
const FISH_FRONT =
  area('M52 13Q62 2 78 8L74 14ZM46 44Q52 53 62 51L60 44Z', '#5c7450') +
  FISH_SKIN +
  // gill, eye, mouth, a fin at its side
  line('M31 16.5Q38 28 30 42', '#4a6040', 1.5) +
  oval(21, 25, 3.3, '#f6e7b0') +
  oval(20.7, 25, 1.7, '#1c1a14') +
  line('M9 29Q14 31.5 19 31', '#4a6040', 1.3) +
  area('M38 30Q48 28 54 34Q46 39 39 35Z', '#54694a');
const FISH = FISH_BOARD + FISH_BACK + FISH_FRONT;

// Notes of music in gold, about 20 tall, the middle of each one's foot at (0, 0): one with a tail, and two joined.
const NOTES = [
  'M-4.6 1.7C-5.6-.7-2.6-3.7.6-3.8C1.6-3.9 2.5-3.6 3.1-3.1V-20.5H4.9C5.4-15.8 11.4-13.8 9.4-6.4C9-10.6 6.8-11.6 4.9-12V-1.4C5 1.4 1.4 3.7-1.4 3.7C-3 3.7-4.2 2.9-4.6 1.7Z',
  'M-10.2 1.9C-11-.4-8.2-3-5.4-3.1C-4.6-3.1-3.9-2.9-3.4-2.5V-17.6L11.4-20.8V-3.6C11.4-1 8.2 1 5.8 1C4.3 1 3.3.3 3-.8C2.2-3 5-5.6 7.8-5.7C8.5-5.7 9.1-5.6 9.6-5.3V-15.1L-1.6-12.7V-.6C-1.6 1.8-4.8 3.7-7.2 3.7C-8.7 3.7-9.8 3-10.2 1.9Z',
].map((d) => line(d, '#5f3513', 3) + area(d, '#ffe3a0'));

// The tavern's cat, curled up asleep: 120 x 60.
const CAT =
  oval(61, 55.5, 57, '#120904', 4.5, 0.4) +
  area('M12 53C4 43 11 26 30 17C48 7 82 3 101 18C117 30 120 46 111 53C104 58 18 58 12 53Z', '#c8762f') +
  line('M50 11.5Q55 20 52 30M64 8.5Q70 18 67 29M79 9Q86 18 84 29M94 14.5Q102 22 101 32', '#99501f', 3.6) +
  // its back leg, drawn up, and the shade along the ground
  area('M72 55C62 42 72 27 89 28C104 29 112 43 107 55Z', '#d6863b') +
  line('M72 54C63 42 72 28.5 88 28.5', '#99501f', 1.6, 0.8) +
  area('M12 53C40 47 84 48 113 48Q114 51 111 53C104 58 18 58 12 53Z', '#8d4718', 0.45) +
  // the tail, brought round to the front, rings on it and a dark tip (a pale
  // one would look like a third paw)
  line('M109 47C113 57 92 57 74 55C60 53.5 52 53 44 54.5', '#c8762f', 8.4) +
  line('M96 52.5L95.2 59M84 52L82.8 59M72 50.8L70.8 58.3', '#99501f', 2.6) +
  line('M53 53.6Q49 53.7 45 54.4', '#99501f', 7.6) +
  // the head on its paws
  area('M12 27L8.5 10.5L22 19ZM34 18.5L46.5 9.5L45 27Z', '#dc8e42') +
  area('M13.8 22.5L11.5 14.5L18.8 19.2ZM37.8 18.4L44 14L43 22Z', '#e9a58a') +
  area(
    'M9.5 36C8.5 25.5 16 18 27.5 18C39 18 46.5 25.5 45.5 36C44.5 46 37 50.5 27.5 50.5C18 50.5 10.5 46 9.5 36Z',
    '#d6863b'
  ) +
  line('M27.5 19V25M21.5 20L22.5 25.5M33.5 20L32.5 25.5M11 33L15 34M44 33L40 34', '#99501f', 2) +
  oval(22.6, 42.4, 6.4, '#fbe6c6', 5) +
  oval(32.4, 42.4, 6.4, '#fbe6c6', 5) +
  line('M15 34.5Q19 38 23 34.5M32 34.5Q36 38 40 34.5', '#4a2410', 1.7) +
  area('M25 38.2H30L27.5 41Z', '#d9756b') +
  line('M27.5 41V43M27.5 43Q25 45.2 22.8 44M27.5 43Q30 45.2 32.2 44', '#7c4a2c', 0.9) +
  line('M18 42L6 40M18 44L7 45.5M37 42L49 40M37 44L48 45.5', '#fff3dc', 0.7, 0.8) +
  oval(20, 53.5, 7.5, '#fbe6c6', 3.8) +
  oval(34, 53.5, 7.5, '#fbe6c6', 3.8);

// A candle's flame, about 11 x 17, its foot at (0, 0).
const LICK =
  area('M0-15C5.5-6 5 1 0 1.5C-5 1-5.5-6 0-15Z', '#ffb347') +
  area('M0-11C3.6-5 3.4 .6 0 1C-3.4 .6-3.6-5 0-11Z', '#ffe08a') +
  area('M0-6.5Q2.2-2 0 .5Q-2.2-2 0-6.5Z', '#fffbe6');

/**
 * A candle standing on (0, 0), `w` wide and `h` tall, wax run down its side. colour: its wax's,
 * between a light side and a dark one.
 */
const wax = (w, h, colour = '#f3e4c4') =>
  area(`M${fx(-w / 2)} 0V${fx(-h)}Q0 ${fx(-h - w * 0.28)} ${fx(w / 2)} ${fx(-h)}V0Z`, colour) +
  area(
    `M${fx(-w / 2)} ${fx(-h)}Q0 ${fx(-h - w * 0.28)} ${fx(w / 2)} ${fx(-h)}V${fx(-h * 0.62)}Q${fx(w * 0.36)} ${fx(-h * 0.5)} ${fx(w * 0.22)} ${fx(-h * 0.66)}V${fx(-h * 0.82)}H${fx(-w * 0.16)}V${fx(-h * 0.7)}Q${fx(-w * 0.34)} ${fx(-h * 0.56)} ${fx(-w / 2)} ${fx(-h * 0.72)}Z`,
    '#fffaea'
  ) +
  area(`M${fx(w * 0.2)} 0V${fx(-h)}L${fx(w / 2)} ${fx(-h)}V0Z`, '#b98f5c', 0.45) +
  line(`M0 ${fx(-h - w * 0.1)}V${fx(-h - w * 0.42)}`, '#3a2414', Math.max(0.8, w * 0.12));

/**
 * A candle chandelier: an old cart wheel on chains, 200 wide, hung from (0, 0),
 * the wheel 96 below. Returns [the wheel and its candles, where each flame goes].
 */
function cartwheel() {
  const [cy, rx, ry] = [96, 92, 15];
  const spots = [22, 62, 118, 158, 216, 270, 324].map((a) => [
    Math.cos((a * Math.PI) / 180) * rx,
    cy + Math.sin((a * Math.PI) / 180) * ry,
  ]);
  /** One candle in its iron cup, on the rim at (x, y). */
  const stand = ([x, y]) =>
    area(`M${fx(x - 7)} ${fx(y - 6)}H${fx(x + 7)}L${fx(x + 4)} ${fx(y + 1)}H${fx(x - 4)}Z`, '#3a424a') +
    put(wax(7.4, 21), x, y - 6, 1);
  const back = spots.filter(([, y]) => y < cy);
  const front = spots.filter(([, y]) => y >= cy);
  const g =
    // the chains, and the ring they hang from
    line(`M0 8L${fx(-rx * 0.93)} ${cy - 4}M0 8L${fx(rx * 0.93)} ${cy - 4}M0 8V${cy - 14}`, '#2a3036', 2.6) +
    `<path d="M0 8L${fx(-rx * 0.93)} ${cy - 4}M0 8L${fx(rx * 0.93)} ${cy - 4}M0 8V${cy - 14}" style="stroke:#69757f;stroke-width:1.4;stroke-dasharray:4 3"/>` +
    line(ring(0, 5, 5), '#4b545c', 2.6) +
    // the far side of the wheel, its spokes and hub, then the near side
    `<ellipse cx="0" cy="${cy}" rx="${rx}" ry="${ry}" style="stroke:#3b2415;stroke-width:9"/>` +
    back.map(stand).join('') +
    line(
      `M${-rx} ${cy}H${rx}M${fx(-rx * 0.62)} ${fx(cy - ry * 0.78)}L${fx(rx * 0.62)} ${fx(cy + ry * 0.78)}M${fx(rx * 0.62)} ${fx(cy - ry * 0.78)}L${fx(-rx * 0.62)} ${fx(cy + ry * 0.78)}`,
      '#5b3820',
      4.5
    ) +
    oval(0, cy, 13, '#6f4627', 5.5) +
    `<path d="M${-rx} ${cy}A${rx} ${ry} 0 0 0 ${rx} ${cy}" style="stroke:#7d5230;stroke-width:9"/>` +
    `<path d="M${-rx} ${cy - 3}A${rx} ${ry} 0 0 0 ${rx} ${cy - 3}" style="stroke:#b07c4c;stroke-width:1.6;stroke-opacity:.8"/>` +
    `<path d="M${-rx} ${cy + 3.5}A${rx} ${ry} 0 0 0 ${rx} ${cy + 3.5}" style="stroke:#4b545c;stroke-width:2"/>` +
    front.map(stand).join('');
  return [g, spots.map(([x, y]) => [x, y - 6 - 23])];
}

// Things for the shelves, each standing on (0, 0).
const CROCKERY = {
  plate:
    oval(0, -19, 19, '#73808a') +
    oval(0, -19, 17.5, '#9eabb4') +
    oval(0, -19, 11.5, '#7f8c96') +
    oval(0, -19, 10.5, '#aab6be') +
    oval(0, -19, 19, 'url(#br-ball)'),
  jug:
    line('M13-40C27-42 27-16 12-14', '#2f5359', 5) +
    area('M-9-48H8L11-40C19-30 20-14 13-3Q11 0 6 0H-8Q-13 0-15-3C-22-14-21-30-13-40Z', '#4f8088') +
    area(
      'M-9-48H8L11-40C14-36 16-32 17-27Q12-33 8-26Q3-20-2-27Q-8-34-12-25Q-16-21-18.5-27C-17.5-32-16-36-13-40Z',
      '#e9dcbd'
    ) +
    area('M-9-48H8L11-40C19-30 20-14 13-3Q11 0 6 0H-8Q-13 0-15-3C-22-14-21-30-13-40Z', 'url(#br-round)') +
    oval(-0.5, -48, 8.7, '#23383b', 2),
  bowls:
    area('M-20-24H20Q18-13 8-11H-8Q-18-13-20-24Z', '#b5733f') +
    area('M-18-16H18Q16-6 7-4.5H-7Q-16-6-18-16Z', '#9a5d31') +
    area('M-16-8.5H16Q14 0 6 0H-6Q-14 0-16-8.5Z', '#84492a') +
    area(
      'M-20-24H20Q18-13 8-11H-8Q-18-13-20-24ZM-18-16H18Q16-6 7-4.5H-7Q-16-6-18-16ZM-16-8.5H16Q14 0 6 0H-6Q-14 0-16-8.5Z',
      'url(#br-round)'
    ) +
    line('M-20-24H20', '#d99a63', 1.6),
  cheese:
    area('M-28-20Q0-29 28-20V-3Q0 4-28-3Z', '#c98724') +
    area('M-28-20Q0-29 28-20Q0-12-28-20Z', '#f4cf63') +
    area('M-4-16.2L-22-21.7Q-28-20.8-28-20V-3L-4 .4Z', '#b97a1e') +
    area('M-4-16.2L-27-20.5V-3.4L-4 .2Z', '#fbe08a') +
    area(ring(-11, -8, 2.4) + ring(-20, -13, 1.9) + ring(-18, -6, 1.5) + ring(-8.5, -13, 1.3), '#dba93e'),
  loaf:
    area('M-30 0C-36-10-30-24-14-26C-4-28 14-28 22-25C35-21 36-8 30 0Z', '#b86f33') +
    area('M-29-8C-31-17-24-23-13-24.5C-4-26 14-26 21-23.5C28-21 31-14 30-9C14-15-14-15-29-8Z', '#d9944d') +
    line('M-17-22Q-11-17-13-10M-3-24Q3-18 1-11M12-23.5Q18-18 15-11', '#f4cf97', 3.2),
};

// A lantern of iron and glass on its ring, 34 x 62, hung from (0, 0).
const TAVERN_LAMP =
  line('M0 0V7', '#2a3036', 1.6) +
  line('M-8 16C-8 4 8 4 8 16', '#4b545c', 2) +
  area('M-12 22L-6 14H6L12 22Z', '#4b545c') +
  box(-10.5, 22, 21, 30, '#ffcf7a', 1, 0.9) +
  box(-10.5, 22, 21, 30, 'url(#br-lamplit)', 1) +
  put(wax(6, 11), 0, 52, 1) +
  put(LICK, 0, 39, 0.9) +
  line('M-10.5 22V52M10.5 22V52M-10.5 37H10.5', '#3a424a', 2) +
  area('M-13 52H13V57H-13ZM-13 21H13V24H-13Z', '#59636c');

// The night outside the tavern's window, 100 x 124: snow on the hills and the
// pines, a cottage with its light on, and the moon.
const WINTER =
  box(0, 0, 100, 124, 'url(#br-frost)') +
  oval(61, 31, 28, 'url(#br-moonlight)') +
  oval(61, 31, 6.6, '#f3f6ff') +
  area(ring(59, 29.5, 1.4) + ring(63, 33.5, 1) + ring(62.5, 28, 0.8), '#cfdcf5') +
  area(
    ring(14, 14, 0.8) +
      ring(34, 8, 0.6) +
      ring(26, 30, 0.7) +
      ring(48, 20, 0.8) +
      ring(90, 10, 0.7) +
      ring(8, 42, 0.6) +
      ring(46, 42, 0.6) +
      ring(93, 46, 0.7),
    '#e6eeff'
  ) +
  area('M0 76Q18 60 38 72T78 64Q92 60 100 68V124H0Z', '#6f8fc0') +
  area('M0 90Q26 76 54 88T100 82V124H0Z', '#9db8dd') +
  // the cottage: its roof under snow, smoke, one window lit
  area('M55 80L66 71L77 80V95H55Z', '#2b2a3c') +
  area('M51 82L66 69L81 82L78 84L66 74.5L54 84Z', '#e8f0ff') +
  area('M71 68H75V77L71 73.5Z', '#2b2a3c') +
  area('M63 85H69V91H63Z', '#ffd06a') +
  line('M66 85V91M63 88H69', '#2b2a3c', 0.8) +
  line('M73 66Q70 60 74 55T72 45', '#c6d5ee', 2, 0.5) +
  // two pines, snow lying on their boughs
  [
    [20, 106, 1],
    [90, 112, 1.15],
    [37, 101, 0.62],
  ]
    .map(([x, y, k]) =>
      put(
        area('M-2 0H2V-6H-2Z', '#1c1a24') +
          area('M0-52L9-33H5L14-19H8L18-5H-18L-8-19H-14L-5-33H-9Z', '#1f3a4a') +
          area(
            'M0-52L9-33Q5-36 2-33Q-2-37-9-33ZM5-33L14-19Q8-23 4-19Q-2-24-14-19L-5-33Q0-30 5-33ZM8-19L18-5Q10-10 4-5Q-4-11-18-5L-8-19Q0-15 8-19Z',
            '#dfeaff',
            0.92
          ),
        x,
        y,
        k
      )
    )
    .join('') +
  area('M0 108Q30 97 60 106T100 101V124H0Z', '#dbe7fb');

// One of the window's curtains, 34 x 118, hung from (0, 0) at its outer edge and
// tied back; the other is this, mirrored.
const CURTAIN =
  area('M0 0H34C32 26 26 48 10 66C14 82 14 98 12 118H-4C-6 80-6 40 0 0Z', '#9c3a30') +
  line(
    'M7 0C6 24 4 44 1 62M15 0C14 24 10 44 5 64M23 0C21 24 16 46 8 65M30 0C28 24 22 46 9 66M-3 82Q4 84 13 80M-3.5 94Q4 96 13.5 92M-4 106Q4 108 13 104',
    '#c9594a',
    2.2,
    0.75
  ) +
  line('M-1 14Q16 18 33 12M-2.5 28Q14 32 30 26M-3.5 42Q10 46 24 40', '#c9594a', 2.2, 0.75) +
  area('M-5 62Q4 60 13 63L12 70Q4 67-5 69Z', '#e6b45c') +
  line('M22 2C20 28 14 48 6 62', '#5f1d18', 1.6, 0.5);

// The window, 124 x 160, but for the view through it (100 x 124 at (12, 12)):
// snow heaped on the ledge outside, leaded panes, checked curtains, the timber
// round it and a deep sill.
const WINDOW_FRAME =
  // frost creeping in from the corners, and the snow on the ledge
  area('M12 12H50Q26 18 22 40Q18 56 12 60ZM112 12H86Q104 20 104 38Q106 50 112 54Z', '#eaf3ff', 0.3) +
  area('M12 136V126Q24 118 38 123Q54 128 66 121Q84 113 98 122Q106 126 112 123V136Z', '#f4f8ff') +
  area('M12 136V131Q30 124 46 129T80 127T112 129V136Z', '#c4d6f2') +
  // the leads: a lattice of lines 25 apart, each cut off where the glass ends
  line(
    [1, 2, 3, 4, 5, 6, 7, 8]
      .map((i) => {
        const t = i * 25; // where the line down to the left starts: along the top edge, or past it
        const [a, b] = [Math.min(100, t), Math.max(0, t - 124)];
        const u = 224 - t; // (and the one down to the right, its mirror)
        const [c, d] = [Math.max(0, 100 - u), Math.min(100, 224 - u)];
        return `M${12 + a} ${12 + t - a}L${12 + b} ${12 + t - b}M${12 + c} ${12 + u - 100 + c}L${12 + d} ${12 + u - 100 + d}`;
      })
      .join(''),
    '#20242c',
    1.5
  ) +
  put(CURTAIN, 8, 8, 1) +
  put(CURTAIN, 116, 8, -1, 1) +
  // the timber round it, and the post down the middle
  area('M0 0H124V148H0ZM12 12V136H112V12Z', '#6b4427') +
  area('M58.5 12H65.5V136H58.5Z', '#5b3820') +
  line('M59.2 12V136', '#8d5f38', 1) +
  line('M1.5 148V1.5H122.5', '#96653c', 2) +
  line('M12 136V12H112', '#33200f', 1.6) +
  line('M112 12V136H12', '#9b6a40', 1.2) +
  // the sill
  area('M-7 144H131L134 153H-10Z', '#8d5f38') +
  area('M-10 153H134V160H-10Z', '#5b3820') +
  line('M-6.5 144.6H130.5', '#c08a55', 1.4);

// The notice board: 104 x 80, papers pinned to it with little drawings.
const NOTICES =
  box(0, 0, 104, 80, '#4a2a17', 3) +
  box(5, 5, 94, 70, '#a8794a', 1) +
  area(ring(20, 60, 1) + ring(48, 70, 1) + ring(88, 40, 1) + ring(60, 12, 1) + ring(34, 40, 0.8), '#7d5330') +
  line('M2 2H102', '#7d4f2b', 2) +
  // a map, a key, a mug, a star, and one with only writing
  [
    [9, 10, 34, 27, -4, '#f0dcae', 'M5 20Q10 12 15 15T24 8', 'M25 4L30 9M30 4L25 9'],
    [48, 9, 20, 27, 3, '#f7ead0', 'M6 20L13 13', 'M6 6h8M6 24h8'],
    [73, 12, 22, 24, -3, '#e9cf9a', 'M5 7H17M5 11H15M5 15H17M5 19H12', ''],
    [13, 43, 22, 27, 3, '#f7ead0', 'M6 9H14V20H6ZM14 11Q18 11 18 15T14 18', 'M5 8Q8 5 10 7Q13 5 15 8'],
    [42, 42, 30, 25, -2, '#eed6a2', 'M7 7H23M7 11H23M7 15H20M7 19H14', ''],
    [
      77,
      44,
      20,
      25,
      4,
      '#f7ead0',
      'M10 6L11.8 11H17L12.8 14.2L14.3 19.2L10 16.2L5.7 19.2L7.2 14.2L3 11H8.2Z',
      '',
    ],
  ]
    .map(
      ([x, y, w, h, a, c, ink, red]) =>
        `<g transform="translate(${x} ${y}) rotate(${a} ${w / 2} 0)">` +
        area(`M1 1.5H${w + 1}V${h + 1.5}H1Z`, '#3a2010', 0.45) +
        area(`M0 0H${w}V${h - 5}L${w - 5} ${h}H0Z`, c) +
        area(`M${w} ${h - 5}L${w - 5} ${h}V${h - 5}Z`, '#c9a566') +
        line(ink, '#6a4526', 1.3) +
        (red ? line(red, '#b23a2c', 1.5) : '') +
        oval(w / 2, 1.5, 1.9, '#c0392b') +
        oval(w / 2 - 0.5, 1, 0.7, '#f2a497') +
        '</g>'
    )
    .join('');

// Hung from the beam: a string of onions, a bunch of herbs, a ham, a copper pan.
const LARDER = {
  onions:
    line('M0 0V12', '#c9ab72', 2.4) +
    [
      [-5, 14],
      [6, 18],
      [-6, 25],
      [5, 30],
      [-5, 37],
      [5, 42],
      [0, 50],
    ]
      .map(
        ([x, y], i) =>
          line(`M0 ${y - 9}L${x} ${y - 5}`, '#d9c08a', 1.6) +
          put(
            area(
              'M0-7C2-4 7-3 7 2C7 6 4 8 0 8C-4 8-7 6-7 2C-7-3-2-4 0-7Z',
              i % 3 === 1 ? '#a8506a' : '#d08a3c'
            ) +
              line('M0-6C3-2 3 4 1 7M0-6C-3-2-4 3-2.5 6.5', i % 3 === 1 ? '#7c3349' : '#a86524', 0.8) +
              area('M-4.5-1Q-3-3-1-3.5Q-3.5 0-4 3Q-5.5 1-4.5-1Z', '#fff', 0.35),
            x,
            y,
            1
          )
      )
      .join(''),
  herbs:
    line('M0 0V10', '#c9ab72', 1.8) +
    line('M0 10L-9 44M0 10L-4 48M0 10L1 50M0 10L6 47M0 10L11 42', '#5f7a3c', 1.4) +
    area(
      [
        [-9, 44, 20],
        [-4, 48, 8],
        [1, 50, -4],
        [6, 47, -12],
        [11, 42, -24],
        [-7, 34, 26],
        [-2.5, 37, 4],
        [4, 36, -10],
        [8.5, 32, -28],
        [-4.5, 26, 30],
        [2, 27, -14],
      ]
        .map(([x, y, a]) => {
          const [c, d] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
          /** A point of a leaf 13 long, turned by a about its stalk. */
          const p = (u, v) => `${fx(x + u * c - v * d)} ${fx(y + u * d + v * c)}`;
          return `M${p(0, -6)}Q${p(4.5, 0)} ${p(0, 8)}Q${p(-4.5, 0)} ${p(0, -6)}Z`;
        })
        .join(''),
      '#7c9a4c'
    ) +
    area('M-4 9H4V14H-4Z', '#c0392b'),
  ham:
    line('M0 0V8', '#c9ab72', 1.8) +
    area('M-2.5 6H2.5V18H-2.5Z', '#efe2c4') +
    oval(-2, 6, 2.6, '#f7eed8') +
    oval(2, 6, 2.6, '#f7eed8') +
    area('M-3 16H3C5 24 15 30 15 43C15 53 8 58 0 58C-8 58-15 53-15 43C-15 30-5 24-3 16Z', '#a8492f') +
    area('M3 16C5 24 15 30 15 43C15 53 8 58 0 58C8 50 9 36 0 26Z', '#7f3220') +
    line('M-9 34L4 46M-11 43L-1 53M-4 28L9 40', '#e6b48c', 1.2, 0.6) +
    area('M-10 38Q-9 31-4 27Q-7 34-7 42Q-10 42-10 38Z', '#fff', 0.25),
  pan:
    line('M0 0V6', '#2a3036', 1.6) +
    line(ring(0, 8, 2.5), '#c98a5a', 1.8) +
    area('M-2.2 10H2.2L3 30H-3Z', '#a8653a') +
    oval(0, 44, 17, '#c97a45') +
    oval(0, 44, 13.5, '#8a4a26') +
    oval(0, 44, 17, 'url(#br-ball)') +
    line('M-12 36Q-8 30 0 29', '#ffd9b0', 1.6, 0.8),
};

// A boot drying, 26 x 40, its toe to the right, standing on y = 40.
const BOOT =
  area('M2 0H15L14 21Q22 23 24.5 31Q25.5 37 23 38H2Q0 20 2 0Z', '#6b4226') +
  area('M15 0L14 21Q22 23 24.5 31Q25.5 37 23 38H14Q17 30 11 24Q10 12 11 0Z', '#4e2d18') +
  area('M1.6 0H15.2L14.8 7Q8 9 1.4 7Z', '#a3714a') +
  area('M1.4 36.5H24.4V40H16L15 38.6H9.5L9 40H1.4Z', '#23140b') +
  line('M8.5 12L13.5 11M8 16.5L13.3 15.5M8 21L13.5 20', '#e0bd8a', 1);

// A little ship in a bottle, on its stand: 66 wide, standing on (0, 0).
const SHIP =
  area('M-20-6H-13L-11 0H-24ZM10-6H17L21 0H8Z', '#5b3820') +
  area('M-27-25H12C19-25 21-20.5 27-20H33V-11H27C21-10.5 19-6 12-6H-27Q-34-15.5-27-25Z', '#a9dbe0', 0.3) +
  area('M-29.5-10.5Q-22-13-14-10.5T2-10.5T18-10L12-6H-27Z', '#3f86a8') +
  area('M-17-12.5H7L3-8.5H-13Z', '#7a4722') +
  line('M-10-12.5V-22.5M-1-12.5V-23.5', '#4e2c17', 0.9) +
  area('M-9.5-22Q-3.5-18-9.5-14ZM-.5-23Q6.5-18-.5-14ZM-10.5-20Q-16-16-14.5-13.5H-10.5Z', '#fdf3dc') +
  line('M-26-22.5H11', '#ffffff', 1.2, 0.7) +
  area('M33-21H38V-10H33Z', '#b98a55');

// The dartboard, 40 round about (0, 0), three darts in it.
const DARTS = (() => {
  /**
   * The board's 20 slices between two circles (q1 and q2 out from the middle), every other one,
   * starting from slice `odd`.
   */
  const slices = (q1, q2, odd) => {
    let d = '';
    for (let i = odd; i < 20; i += 2) {
      const [a, b] = [i * 18 - 9, i * 18 + 9].map((t) => (t * Math.PI) / 180);
      /** The point `q` out from the middle, `t` radians round from the top. */
      const at = (t, q) => `${fx(Math.sin(t) * q)} ${fx(-Math.cos(t) * q)}`;
      d += `M${at(a, q1)}L${at(a, q2)}L${at(b, q2)}L${at(b, q1)}Z`;
    }
    return d;
  };
  return (
    oval(0, 0, 41, '#1d1512') +
    oval(0, 0, 33, '#e8d6ac') +
    area(slices(4, 33, 0), '#2a211c') +
    area(slices(18, 21, 0) + slices(30, 33, 0), '#b23a2c') +
    area(slices(18, 21, 1) + slices(30, 33, 1), '#3f7d4a') +
    oval(0, 0, 5, '#3f7d4a') +
    oval(0, 0, 2.4, '#b23a2c') +
    oval(0, 0, 41, 'url(#br-ball)', 41, 0.7) +
    [
      [-3, 2, '#4d8fc4'],
      [9, -16, '#d9a441'],
      [14, 9, '#d9a441'],
    ]
      .map(
        ([x, y, c]) =>
          line(`M${x} ${y}L${x + 9} ${y + 5}`, '#cfd6da', 1.8) +
          area(
            `M${x + 8} ${y + 4.5}L${x + 17} ${y + 5}L${x + 14} ${y + 8}L${x + 14.5} ${y + 12}L${x + 8} ${y + 5.5}Z`,
            c
          )
      )
      .join('')
  );
})();

// A stool, 50 x 44, standing on (0, 0).
const STOOL =
  area('M-12-34H-6L-3 0H-7.5ZM6-34H12L7.5 0H3Z', '#3f2513') +
  area('M-21-36H-14L-19 2H-25ZM14-36H21L25 2H19Z', '#6b4427') +
  line('M-19.5-13H19.5', '#5b3820', 3) +
  oval(0, -37, 25, '#7d5230', 6.5) +
  oval(0, -39.5, 25, '#a87443', 6) +
  line('M-18-40.5H12M-8-37.5H20', '#8a5a34', 1);

/** A bottle of dark glass, `h` tall, standing on (0, 0). */
const wine = (h, glass, label) => {
  const [w, neck] = [h * 0.27, h * 0.085];
  const d = `M${fx(-neck)} ${-h}H${fx(neck)}V${fx(-h * 0.7)}Q${fx(w / 2)} ${fx(-h * 0.62)} ${fx(w / 2)} ${fx(-h * 0.48)}V0H${fx(-w / 2)}V${fx(-h * 0.48)}Q${fx(-w / 2)} ${fx(-h * 0.62)} ${fx(-neck)} ${fx(-h * 0.7)}Z`;
  return (
    area(d, glass) +
    box(-w / 2, -h * 0.38, w, h * 0.22, label) +
    area(d, 'url(#br-round)') +
    box(-neck * 0.8, -h * 1.05, neck * 1.6, h * 0.08, '#b98a55', neck * 0.3)
  );
};

/** A shape through `pts` with its corners rounded off by `q`: a stone, a wedge of an arch. (Path commands, so many can share one <path>.) */
function pebble(pts, q) {
  const n = pts.length;
  /** The point `q` along the edge from corner i towards corner j. */
  const along = (i, j) => {
    const [[ax, ay], [bx, by]] = [pts[i], pts[j]];
    const t = Math.min(0.45, q / (Math.hypot(bx - ax, by - ay) || 1));
    return `${fx(ax + (bx - ax) * t)} ${fx(ay + (by - ay) * t)}`;
  };
  let d = '';
  for (let i = 0; i < n; i++) {
    d += `${i ? 'L' : 'M'}${along(i, (i + n - 1) % n)}Q${fx(pts[i][0])} ${fx(pts[i][1])} ${along(i, (i + 1) % n)}`;
  }
  return `${d}Z`;
}

/**
 * Stones laid in rows over the box [x, y, w, h], each row about `row` high and
 * no two stones quite alike. `tones`: the colours they come in; `mortar`: what
 * shows between them. The box can be narrower at the top by `lean` px a side.
 */
function masonry(r, [x, y, w, h], row, tones, mortar, lean = 0) {
  const n = Math.max(1, Math.round(h / row));
  const rh = h / n;
  const gap = Math.max(1, rh * 0.07);
  const paths = tones.map(() => '');
  let light = '';
  for (let i = 0; i < n; i++) {
    const top = y + i * rh;
    /** The box's left edge at height `v`. */
    const edge = (v) => x + lean * (1 - (v - y) / h);
    let s = 0;
    const wide = w - lean * 2 * (1 - (i + 0.5) / n);
    while (s < wide - 1) {
      let sw = rh * between(r, 1.05, 2.3);
      if (wide - s - sw < rh * 0.8) sw = wide - s;
      /** A little up or down, so no edge is quite level. */
      const j = () => between(r, -0.05, 0.05) * rh;
      const [a, b] = [edge(top), edge(top + rh)];
      const pts = [
        [a + s + gap, top + gap + j()],
        [a + s + sw - gap, top + gap + j()],
        [b + s + sw - gap, top + rh - gap + j()],
        [b + s + gap, top + rh - gap + j()],
      ];
      paths[Math.floor(r() * tones.length)] += pebble(pts, rh * between(r, 0.18, 0.34));
      light += `M${fx(pts[0][0] + rh * 0.25)} ${fx(pts[0][1] + rh * 0.09)}L${fx(pts[1][0] - rh * 0.3)} ${fx(pts[1][1] + rh * 0.09)}`;
      s += sw;
    }
  }
  return (
    area(`M${fx(x + lean)} ${fx(y)}H${fx(x + w - lean)}L${fx(x + w)} ${fx(y + h)}H${fx(x)}Z`, mortar) +
    paths.map((d, i) => (d ? area(d, tones[i]) : '')).join('') +
    line(light, '#ffe9cc', rh * 0.06, 0.2)
  );
}

// Flames of three shapes, 40 x 60, each standing on the middle of its foot: one
// straight, one with its tip blown to the left, one that forks.
const FLAMES = [
  'M20 0C25 13 38 23 36 39C35 51 28 60 20 60C12 60 5 51 4 39C2 25 15 16 20 0Z',
  'M13 0C14 10 30 15 35 31C39 47 31 60 20 60C9 60 2 51 4 38C5 28 13 25 11 14C10.5 8 11 4 13 0Z',
  'M25 0C24 9 38 21 36 40C35 52 28 60 19 60C10 60 3 52 4 41C5 31 11 28 9 17C15 21 17 25 17 29C22 22 22 10 25 0Z',
];

/**
 * One tongue of fire, `w` wide and `h` tall, its foot at (x, y), leaning `tilt` degrees. It
 * flickers every `d` seconds, `delay` seconds into it. shape: which of FLAMES; cls: one more class.
 */
const tongue = (shape, x, y, w, h, tilt, fill, d, delay, cls = '') =>
  el(
    `bw-tongue ${cls}`,
    {
      left: `${fx(x - w / 2)}px`,
      top: `${fx(y - h)}px`,
      width: `${fx(w)}px`,
      height: `${fx(h)}px`,
      transform: `rotate(${tilt}deg)`,
    },
    el(
      'bw-flame',
      { '--d': `${d}s`, '--delay': `${delay}s` },
      `<svg viewBox="0 0 40 60" preserveAspectRatio="none"><path d="${FLAMES[shape]}" style="fill:${fill}"/></svg>`
    )
  );

/** A candle's flame and the glow round it, its foot at (x, y); `k`: its size beside LICK. */
function candleLight(r, x, y, k) {
  const s = k * 62;
  return sprite('br-candle', x - s / 2, y - s * 0.6, s, s, '-31 -37 62 62', LICK, timing(r, 1.6, 2.6));
}

/** Where the parts of the tavern go, in a window of this shape and size. */
function tavernPlan() {
  const { W, H, M, wide } = view();
  const cx = W / 2;
  const hw = M * (wide ? 0.66 : 0.8); // the hearth, side to side
  const fy = H * (wide ? 0.77 : 0.865); // where the floor meets the wall
  const [ow, oh, rise] = [hw * 0.58, hw * 0.42, hw * 0.1]; // the fire's opening: its width, its height, how far its top curves up
  const arch = hw * 0.085; // how deep the arch's stones are
  const under = fy - oh - arch - hw * 0.045; // the mantel's underside
  return {
    W,
    H,
    M,
    wide,
    cx,
    hw,
    fy,
    ow,
    oh,
    rise,
    arch,
    under,
    mantel: under - hw * 0.068, // its top, which things stand on
    beam: M * (wide ? 0.085 : 0.1), // the ceiling beam's lower edge
    rail: fy - M * (wide ? 0.25 : 0.33), // the top of the wall's panelling
    left: cx - hw / 2, // the hearth's two sides
    right: cx + hw / 2,
    table: [H * (wide ? 0.885 : 0.94), H * (wide ? 0.95 : 0.973)], // the table top's far edge and near one
  };
}

/**
 * The tavern's wall: old plaster, panelling along its foot, and the beam across the ceiling. (Where
 * everything goes: see tavernPlan.)
 */
function tavernWall(r, { W, M, cx, fy, beam, rail }) {
  // old strokes of the trowel, just showing
  let strokes = '';
  for (let i = 0, n = Math.round((W * fy) / (M * M * 0.07)); i < n; i++) {
    const [x, y, l] = [r() * W, between(r, beam, rail), M * between(r, 0.06, 0.16)];
    strokes += `M${fx(x)} ${fx(y)}q${fx(l / 2)} ${fx(-M * 0.014)} ${fx(l)} 0q${fx(-l / 2)} ${fx(M * 0.008)} ${fx(-l)} 0Z`;
  }
  // the panelling's boards, a groove and a line of light at each join
  const pw = M * 0.062;
  let [grooves, shine] = ['', ''];
  for (let x = cx % pw; x < W + pw; x += pw) {
    grooves += `M${fx(x)} ${fx(rail)}V${fx(fy)}`;
    shine += `M${fx(x + pw * 0.12)} ${fx(rail)}V${fx(fy)}`;
  }
  // the grain of the beam, and the iron straps round it
  let [grain, straps, studs] = ['', '', ''];
  for (let x = -M * 0.1; x < W; x += M * between(r, 0.12, 0.26)) {
    const y = beam * between(r, 0.3, 0.9);
    grain += `M${fx(x)} ${fx(y)}q${fx(M * 0.05)} ${fx(-beam * 0.06)} ${fx(M * 0.1)} 0`;
  }
  for (let x = cx - Math.ceil(cx / (M * 0.36)) * M * 0.36 - M * 0.18; x < W + M * 0.1; x += M * 0.36) {
    straps += `M${fx(x)} 0H${fx(x + M * 0.028)}V${fx(beam)}H${fx(x)}Z`;
    studs += ring(x + M * 0.014, beam * 0.4, M * 0.005) + ring(x + M * 0.014, beam * 0.78, M * 0.005);
  }
  return (
    box(0, 0, W, fy + 2, '#7d5c3e') +
    area(strokes, '#96744f', 0.35) +
    // the panelling, its rail and the skirting board
    box(0, rail, W, fy - rail + 2, '#64401f') +
    line(grooves, '#3a2210', M * 0.0045) +
    line(shine, '#8a5c31', M * 0.0025, 0.8) +
    box(0, fy - M * 0.03, W, M * 0.032, '#4a2d17') +
    box(0, rail - M * 0.014, W, M * 0.026, '#7a5029', M * 0.004) +
    box(0, rail - M * 0.014, W, M * 0.006, '#a87443', M * 0.003) +
    // the beam, and its shadow on the wall
    box(0, beam, W, M * 0.03, '#000', 0, 0.28) +
    box(0, 0, W, beam, '#5f3b1f') +
    box(0, 0, W, beam * 0.22, '#3f2612') +
    line(grain, '#472a14', M * 0.003) +
    box(0, beam - M * 0.007, W, M * 0.007, '#3a210f') +
    line(`M0 ${fx(beam * 0.24)}H${W}`, '#8a5a31', M * 0.0035) +
    area(straps, '#3d444b') +
    area(studs, '#8c98a1')
  );
}

const HEARTH_STONES = ['#75695f', '#857869', '#665b53', '#8f8070', '#7b6e69'];

/**
 * The stone hearth and its chimney, the arch over the fire and the mantel (see tavernPlan for where
 * they go). The fire itself moves: it's put on later.
 */
function tavernHearth(r, { cx, hw, fy, ow, oh, rise, arch, under, mantel, beam, left, M }) {
  const bw = hw * 0.62; // the chimney, side to side
  let art =
    box(cx + bw / 2, beam, M * 0.025, mantel - beam, '#000', 0, 0.2) +
    box(left + hw, under, M * 0.025, fy - under, '#000', 0, 0.2) +
    masonry(r, [cx - bw / 2, beam, bw, mantel - beam + 1], hw * 0.075, HEARTH_STONES, '#2c231c', hw * 0.02) +
    masonry(r, [left, under, hw, fy - under], hw * 0.082, HEARTH_STONES, '#2c231c');
  // the opening: bricks at the back that catch the firelight, soot above
  const a = ow / 2;
  const R = (a * a + rise * rise) / (2 * rise);
  const top = fy - oh; // its highest point
  const mouth = `M${fx(cx - a)} ${fx(fy)}V${fx(top + rise)}A${fx(R)} ${fx(R)} 0 0 1 ${fx(cx + a)} ${fx(top + rise)}V${fx(fy)}Z`;
  const bh = oh * 0.085;
  const b = a * 0.84; // half the back wall: the sides slope in to it
  let bricks = '';
  for (let y = fy - bh * 1.5, i = 0; y > top + rise; y -= bh, i++) {
    bricks += `M${fx(cx - b)} ${fx(y)}H${fx(cx + b)}`;
    for (let x = cx - b + (i % 2 ? bh * 1.2 : 0); x < cx + b; x += bh * 2.4)
      bricks += `M${fx(x)} ${fx(y)}v${fx(bh)}`;
  }
  art +=
    area(mouth, '#1c0f09') +
    box(cx - b, top + rise, b * 2, oh - rise - bh * 0.5, 'url(#br-brickglow)') +
    line(bricks, '#1d0d07', Math.max(1, bh * 0.13), 0.85) +
    area(mouth, 'url(#br-soot)');
  // the arch, wedge by wedge, and the big stones down its sides
  const cyA = top + R; // the middle of the circle the arch is part of
  const half = (Math.asin(a / R) * 180) / Math.PI;
  const tones = ['', '', ''];
  let shine = '';
  /** A point `q` from the middle of the arch's circle, at `t` degrees. */
  const at = (t, q) => go(cx, cyA, t, q);
  const n = 9;
  for (let i = 0; i < n; i++) {
    const key = i === (n - 1) / 2; // the keystone stands a little proud
    const gap = (half * 2) / n / 22;
    const [t0, t1] = [-half + (i / n) * half * 2 + gap, -half + ((i + 1) / n) * half * 2 - gap];
    const [q0, q1] = [R - hw * 0.004, R + arch * (key ? 1.25 : 1)];
    tones[key ? 2 : i % 2] += pebble([at(t0, q0), at(t0, q1), at(t1, q1), at(t1, q0)], arch * 0.14);
    const [p, s] = [at(t0 + gap * 4, q1 - arch * 0.14), at(t1 - gap * 4, q1 - arch * 0.14)];
    shine += `M${fx(p[0])} ${fx(p[1])}L${fx(s[0])} ${fx(s[1])}`;
  }
  const jh = (oh - rise) / 4;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const [x0, x1] = [cx + side * (a - hw * 0.004), cx + side * (a + arch * (i % 2 ? 1.05 : 1.5))];
      const [y0, y1] = [fy - jh * (i + 1) + jh * 0.05, fy - jh * i - jh * 0.05];
      tones[i % 2] += pebble(
        [
          [x0, y0],
          [x1, y0],
          [x1, y1],
          [x0, y1],
        ],
        arch * 0.15
      );
      shine += `M${fx(Math.min(x0, x1) + arch * 0.15)} ${fx(y0 + jh * 0.13)}H${fx(Math.max(x0, x1) - arch * 0.15)}`;
    }
  }
  art +=
    `<path d="${tones.join('')}" style="fill:#2c231c;stroke:#2c231c;stroke-width:${fx(hw * 0.012)}"/>` +
    area(tones[0], '#968674') +
    area(tones[1], '#a59581') +
    area(tones[2], '#b7a68f') +
    line(shine, '#ffeccd', arch * 0.06, 0.35);
  // the mantel: a thick beam on two stone brackets
  const mw = hw * 1.1;
  const mh = under - mantel;
  for (const side of [-1, 1]) {
    const [x, q] = [cx + side * hw * 0.43, hw * 0.044];
    /** One course of the bracket: from `y0` to `y1` below the mantel, `w0` wide at its top and `w1` at its foot (all in parts of q). */
    const course = (y0, y1, w0, w1) =>
      `M${fx(x - q * w0)} ${fx(under + q * y0)}H${fx(x + q * w0)}L${fx(x + q * w1)} ${fx(under + q * y1)}H${fx(x - q * w1)}Z`;
    art +=
      area(course(0, 2.05, 1.12, 0.62), '#2c231c') +
      area(course(0, 0.55, 1, 1), '#b7a68f') +
      area(course(0.62, 1.25, 0.95, 0.74), '#a59581') +
      area(course(1.32, 1.92, 0.68, 0.5), '#968674');
  }
  /** A line of the wood's grain along the mantel: from `from` to `to` (parts of its length), `down` it. */
  const grain = (from, to, down) => `M${fx(cx + mw * from)} ${fx(mantel + mh * down)}H${fx(cx + mw * to)}`;
  return (
    art +
    box(cx - mw / 2, under, mw, hw * 0.022, '#000', 0, 0.35) +
    box(cx - mw / 2, mantel, mw, mh, '#6b4224', mh * 0.12) +
    box(cx - mw / 2, mantel, mw, mh * 0.3, '#94602f', mh * 0.12) +
    line(
      grain(-0.46, -0.1, 0.55) + grain(-0.02, 0.36, 0.72) + grain(0.12, 0.47, 0.48),
      '#4a2b14',
      mh * 0.05
    ) +
    area(
      [-0.47, -0.16, 0.16, 0.47].map((t) => ring(cx + mw * t, mantel + mh * 0.62, mh * 0.09)).join(''),
      '#2a2f35'
    )
  );
}

/**
 * The tavern's floor: boards running away from the player, the hearth's stone step and the rug.
 * (Where everything goes: see tavernPlan.)
 */
function tavernFloor(r, { W, H, M, cx, hw, fy, table }) {
  const vy = fy - M * 0.55; // where the boards would meet if they ran on
  const b = M * 0.09; // a board's width at the wall
  const grow = (H - vy) / (fy - vy);
  const boards = ['', '', ''];
  let seams = '';
  for (let i = -Math.ceil(W / 2 / b) - 1; i <= W / 2 / b; i++) {
    const [x0, x1] = [i * b, (i + 1) * b];
    boards[Math.floor(r() * 3)] +=
      `M${fx(cx + x0)} ${fx(fy)}H${fx(cx + x1)}L${fx(cx + x1 * grow)} ${fx(H)}H${fx(cx + x0 * grow)}Z`;
    seams += `M${fx(cx + x0)} ${fx(fy)}L${fx(cx + x0 * grow)} ${fx(H)}`;
    // (one end-to-end join on each)
    const y = fy + (H - fy) * between(r, 0.08, 0.6);
    const t = (y - vy) / (fy - vy);
    seams += `M${fx(cx + x0 * t)} ${fx(y)}H${fx(cx + x1 * t)}`;
  }
  const sw = hw * 0.58; // half the step
  const [s0, s1, s2] = [fy - M * 0.012, fy + M * 0.012, fy + M * 0.032];
  // the rug: rings of braided rag
  const [gx, gy, gw, gh] = [
    cx + M * 0.05,
    (fy + M * 0.032 + table[0]) / 2 + M * 0.004,
    M * 0.37,
    (table[0] - fy) * 0.36,
  ];
  const rings = [
    [1, '#7c2f28'],
    [0.86, '#d9b27a'],
    [0.72, '#2f5d62'],
    [0.58, '#d9b27a'],
    [0.44, '#8e3a2e'],
    [0.28, '#d9b27a'],
    [0.14, '#2f5d62'],
  ];
  return (
    area(boards[0], '#7a4f2c') +
    area(boards[1], '#6f4626') +
    area(boards[2], '#845732') +
    line(seams, '#3a2210', M * 0.0035) +
    box(0, fy, W, M * 0.03, 'url(#br-foot)') +
    oval(gx, gy + M * 0.006, gw * 1.02, '#1a0d06', gh * 1.06, 0.45) +
    rings.map(([k, c]) => oval(gx, gy, gw * k, c, gh * k)).join('') +
    rings
      .map(
        ([k]) =>
          `<ellipse cx="${fx(gx)}" cy="${fx(gy)}" rx="${fx(gw * (k - 0.07))}" ry="${fx(gh * (k - 0.07))}" style="stroke:#1a0d06;stroke-opacity:.3;stroke-width:${fx(gh * 0.13)};stroke-dasharray:${fx(M * 0.003)} ${fx(M * 0.011)}"/>`
      )
      .join('') +
    // the stone step in front of the fire
    area(
      `M${fx(cx - sw)} ${fx(s0)}H${fx(cx + sw)}L${fx(cx + sw * 1.03)} ${fx(s1)}H${fx(cx - sw * 1.03)}Z`,
      '#a08f7b'
    ) +
    box(cx - sw * 1.03, s1, sw * 2.06, s2 - s1, '#6a5f54') +
    line(
      [-0.55, -0.1, 0.42]
        .map((t) => `M${fx(cx + sw * t)} ${fx(s0)}L${fx(cx + sw * t * 1.03)} ${fx(s1)}V${fx(s2)}`)
        .join(''),
      '#3f362e',
      M * 0.003
    ) +
    line(`M${fx(cx - sw * 1.03)} ${fx(s1)}H${fx(cx + sw * 1.03)}`, '#c9b79c', M * 0.003)
  );
}

/** A mug (from MUGS) standing on (0, 0), its middle there. */
const mug = (kind) => put(MUGS[kind], -26, -60, 1);

// What stands on the tavern's shelves: [drawing, how wide it is], a row for each shelf.
const SHELVES = [
  [
    [CROCKERY.plate, 42],
    [wine(47, '#3f6b4a', '#e9dcbd'), 18],
    [CROCKERY.jug, 46],
    [wine(52, '#7a3218', '#d9b36a'), 19],
    [CROCKERY.bowls, 44],
  ],
  [
    [mug('clay'), 60],
    [mug('oak'), 64],
    [mug('pewter'), 62],
    [CROCKERY.plate, 42],
  ],
  [
    [CROCKERY.cheese, 58],
    [wine(50, '#4a5a8a', '#e9dcbd'), 18],
    [CROCKERY.loaf, 66],
    [CROCKERY.jug, 46],
  ],
  [
    [CROCKERY.bowls, 44],
    [wine(44, '#7a3218', '#d9b36a'), 17],
    [wine(52, '#3f6b4a', '#e9dcbd'), 19],
    [mug('clay'), 60],
    [CROCKERY.plate, 42],
  ],
];

/**
 * Shelves, the first one's board at `y` and the next `step` below it, from x
 * and `w` wide, with as many things on each as there's room for.
 */
function shelves(x, y, w, step, n) {
  const k = (step * 0.74) / 60; // (a mug, 60 tall, nearly fills the gap)
  const t = step * 0.1;
  let art = '';
  for (let i = 0; i < n; i++) {
    const by = y + i * step;
    const row = [];
    let used = 0;
    for (const [g, gw] of SHELVES[i % SHELVES.length]) {
      if (used + gw * k > w - step * 0.1) break;
      row.push([g, gw]);
      used += gw * k;
    }
    const gap = (w - used) / (row.length + 1);
    let gx = x + gap;
    art += box(x + t, by - step * 0.74, w - t, step * 0.74, '#000', step * 0.05, 0.14); // (their shade on the wall)
    for (const [g, gw] of row) {
      art += put(g, gx + (gw * k) / 2, by, k);
      gx += gw * k + gap;
    }
    for (const bx of [x + w * 0.12, x + w * 0.88]) {
      art += area(
        `M${fx(bx - t * 0.3)} ${fx(by + t)}H${fx(bx + t * 0.3)}V${fx(by + t * 3)}Q${fx(bx)} ${fx(by + t * 3.6)} ${fx(bx - t * 0.3)} ${fx(by + t * 3)}Z`,
        '#3d444b'
      );
    }
    art +=
      box(x - t * 0.6, by, w + t * 1.2, t, '#8a5a31', t * 0.2) +
      box(x - t * 0.6, by, w + t * 1.2, t * 0.32, '#b98550', t * 0.15) +
      box(x, by + t, w, t * 0.9, '#000', 0, 0.28);
  }
  return art;
}

/**
 * What hangs on the tavern's wall and stands along it, and where its window
 * and candles went: { art, pane: [x, y, scale] of the window, song: where the
 * lute is that plays by itself in a win, on a screen that isn't wide }.
 */
function tavernThings({ M, W, wide, cx, hw, fy, mantel, beam, rail, left, right }) {
  let art = '';
  let pane;
  let song;
  /** Hang things from the beam at x, one after another, `gap` apart. */
  const hang = (names, x, gap) =>
    names.map((n, i) => put(LARDER[n], x + i * gap, beam - M * 0.004, (M * 0.155) / 60)).join('');
  const board = (M * (wide ? 0.27 : 0.205)) / 104; // the notice board's scale
  if (wide) {
    // from the hearth outwards, as far as there's room
    const ww = Math.min(M * 0.3, left - M * 0.09);
    pane = [left - M * 0.055 - ww, rail - (ww / 124) * 160 - M * 0.012, ww / 124];
    const sw = Math.min(M * 0.37, left - M * 0.09);
    art += shelves(right + M * 0.055, beam + M * 0.145, sw, M * 0.135, 3);
    if (left > M * 0.69) {
      art += put(NOTICES, left - M * 0.675, beam + M * 0.19, board);
      art += put(LUTE, right + M * 0.5, beam + M * 0.075, (M * 0.33) / 176);
      art += hang(['onions', 'herbs', 'ham'], left - M * 0.62, M * 0.09);
    }
    if (left > M * 0.84) {
      art += put(DARTS, right + M * 0.79, beam + M * 0.29, (M * 0.09) / 41);
      art += hang(['pan', 'herbs'], right + M * 0.76, M * 0.09);
    }
    // on the floor: barrels, a stool, a cask with a mug on it
    const q = M * 0.088;
    const [bx, by] = [Math.max(q * 1.4, left - M * 0.47), fy + M * 0.02 - q];
    art +=
      oval(bx - q, by + q, q * 2.3, '#000', q * 0.18, 0.3) +
      put(BARREL, bx - q * 2.02, by, q / 50) +
      put(BARREL, bx, by, q / 50) +
      put(BARREL, bx - q * 1.01, by - q * 1.75, q / 50);
    art +=
      oval(left - M * 0.17, fy + M * 0.052, M * 0.075, '#000', M * 0.01, 0.35) +
      put(STOOL, left - M * 0.17, fy + M * 0.05, (M * 0.13) / 50);
    const cw = (M * 0.17) / 64;
    const kx = right + M * 0.12;
    art +=
      oval(kx + cw * 32, fy + M * 0.045, cw * 36, '#000', M * 0.012, 0.35) +
      put(CASK, kx, fy + M * 0.045 - 82 * cw, cw) +
      put(mug('pewter'), kx + cw * 26, fy + M * 0.045 - 77 * cw, (M * 0.075) / 60);
    if (left > M * 0.6) {
      const bx2 = right + M * 0.52;
      art +=
        oval(bx2 + q, by + q, q * 2.3, '#000', q * 0.18, 0.3) +
        put(BARREL, bx2, by, q / 50) +
        put(BARREL, bx2 + q * 2.02, by, q / 50) +
        put(CROCKERY.jug, bx2 + q * 0.1, by - q * 0.97, (M * 0.085) / 48);
    }
  } else {
    // down the two sides of the chimney
    const col = cx - hw * 0.31; // how wide each side is
    const room = mantel - beam;
    const mid = col * 0.47;
    art += hang(['onions', 'herbs'], col * 0.27, M * 0.1) + hang(['ham', 'pan'], W - col * 0.7, M * 0.105);
    let y = beam + M * 0.2;
    const ww = M * 0.19;
    if (room > M * 0.5) {
      pane = [mid - ww / 2, y, ww / 124];
      y += (ww / 124) * 160 + M * 0.085;
    }
    if (room > M * 0.75) {
      art += put(NOTICES, mid - board * 52, y, board);
      y += board * 80 + M * 0.06;
    }
    if (room > M * 1.12) {
      const k = (M * 0.3) / 176;
      art += put(LUTE, mid - M * 0.055, y, k);
      song = [mid - M * 0.055 + 31 * k, y + 118 * k];
    }
    const n = Math.min(5, Math.floor((room - M * 0.32) / (M * 0.135)));
    const sw = col * 0.84;
    if (n > 0) art += shelves(W - col * 0.5 - sw / 2, beam + M * 0.31, sw, M * 0.135, n);
    const dy = beam + M * (0.31 + 0.135 * n + 0.105);
    if (dy + M * 0.17 < mantel) art += put(DARTS, W - col * 0.5, dy, (M * 0.082) / 41);
    // by the hearth: boots drying on its step, and a cask with a jug on it
    const bk = (M * 0.085) / 40;
    art +=
      put(BOOT, cx - hw * 0.578, fy - M * 0.085, bk) +
      put(BOOT, cx - hw * 0.578 + 23 * bk, fy - M * 0.082, bk);
    const cw = (M * 0.17) / 64;
    const kx = W - M * 0.115;
    art +=
      oval(kx + cw * 32, fy + M * 0.036, cw * 36, '#000', M * 0.012, 0.35) +
      put(CASK, kx, fy + M * 0.036 - 82 * cw, cw) +
      put(CROCKERY.jug, kx + cw * 25, fy + M * 0.036 - 76 * cw, (M * 0.085) / 48);
  }
  return { art, pane, song };
}

/** What stands on the mantel: [drawing, where along it (parts of its length, from the middle), size (parts of M, its height), its height in units]. */
const ON_MANTEL = [
  [CROCKERY.plate, -0.28, 0.085, 38],
  [mug('oak'), -0.14, 0.07, 60],
  [SHIP, 0.06, 0.066, 27],
  [wine(48, '#3f6b4a', '#e9dcbd'), 0.24, 0.085, 48],
  [mug('clay'), 0.34, 0.066, 60],
];

/** A mug full to the brim, standing on (0, 0), 60 tall without its foam. */
const full = (kind) => put(MUGS[kind] + put(FOAM, 1, 2, 1), -26, -60, 1);

/**
 * A full mug as a piece of its own, its foot at (x, foot), `tall` px high without its foam. In a win
 * it jumps and clinks with another one: see .br-mug in css/backgrounds-rooms.css. m: which way that
 * one is, 1 (to its right) or -1; its handle is on the other side. vars: more for the CSS, cls: more
 * classes for it.
 */
const mugOf = (kind, x, foot, tall, m, vars, cls = '') => {
  const k = tall / 60;
  return sprite(
    `br-mug ${cls}`,
    x - 48 * k,
    foot - 78 * k,
    96 * k,
    80 * k,
    '-48 -78 96 80',
    m > 0 ? put(full(kind), 0, 0, -1, 1) : full(kind),
    { '--m': m, ...vars }
  );
};
/** How far apart two mugs stand for their rims to touch as they lean over. talls: px, both their heights together. */
const armsLength = (talls) => talls * 0.55;

// A place in the tavern for a part of its win. There are two: behind the table, for the fire and the
// cat, and on it, for one more mug that comes sliding along.
const AISLE = '<div class="br-aisle"></div>';

/**
 * The long table in front, right across the screen (t0: its far edge, t1: its
 * near one), and what's on it: mugs at both ends, dice, bread and cheese, a
 * candle in a bottle. Returns { art: the table, with the shadows on it; things:
 * what stands on it, which jumps in a win; flame: where the candle burns }, and
 * for the win: { mugs: where they stand; up: how high they jump; guest: one more,
 * to go beside the last; dice: the top of both }.
 */
function tavernTable(r, { W, H, M, table: [t0, t1], wide }) {
  const edge = M * 0.022;
  let grain = '';
  for (let i = 0; i < W / M / 0.09; i++) {
    const [x, y] = [r() * W, between(r, t0 + (t1 - t0) * 0.15, t1 - (t1 - t0) * 0.1)];
    grain += `M${fx(x)} ${fx(y)}h${fx(M * between(r, 0.05, 0.16))}`;
  }
  const seam = t0 + (t1 - t0) * 0.42; // the join between its two planks
  let art =
    box(0, t1 + edge, W, H - t1 - edge + 2, '#23130a') +
    box(0, t1 + edge, W, M * 0.02, '#000', 0, 0.4) +
    box(0, t0, W, t1 - t0 + 1, 'url(#br-table)') +
    line(grain, '#6f4522', M * 0.0025, 0.8) +
    line(`M0 ${fx(seam)}H${W}`, '#40240f', M * 0.004) +
    line(`M0 ${fx(t0)}H${W}`, '#d09a5c', M * 0.003, 0.7) +
    box(0, t1, W, edge, '#6a4120') +
    box(0, t1, W, edge * 0.2, '#c98f52');
  /** The shadow of something `tall` px high that stands at (x, y). wideness: how far it goes to each side, in parts of that height. */
  const shade = (x, y, tall, wideness = 0.4) =>
    oval(x + tall * 0.05, y, tall * wideness, '#2a1407', tall * 0.07, 0.5);
  const [far, near] = [t0 + (t1 - t0) * 0.36, t0 + (t1 - t0) * 0.86];
  const m = M * (wide ? 0.13 : 0.135);
  const s = wide ? M * 0.12 : 0; // (in from the sides on a wide screen)
  // the mugs: [what it's made of, where it stands, its foot, how tall it is]
  const mugs = {
    clay: ['clay', s + M * 0.235, far, m * 0.92],
    oak: ['oak', s + M * 0.115, near, m],
    pewter: ['pewter', W - s - M * 0.105, near, m],
  };
  const cheese = [W - s - M * 0.235, near, M * 0.055];
  const loaf = [W - s - M * 0.32, far, M * 0.062];
  for (const [, ...at] of Object.values(mugs)) art += shade(...at);
  art += shade(...cheese, 1) + (W > M * 1.5 ? shade(...loaf, 1) : '');
  // the candle in a bottle, wax run down it (clear of the irons that hold the fire)
  const cx = W / 2 - M * (wide ? 0.19 : 0.155);
  const tall = M * (wide ? 0.13 : 0.1);
  art += shade(cx, far, tall, 0.25) + put(CANDLE_BOTTLE, cx, far, tall / 60);
  // the dice, near the middle (they jump in a win: not in front of the cat's face)
  const d = (M * 0.047) / 20;
  const dx = W / 2 + M * (wide ? -0.07 : 0.08);
  art += DICE.map(([x, y]) => put(oval(x + 1.5, y, 14, '#2a1407', 2.8, 0.5), dx, near, d)).join('');
  // how high the mugs jump in a win
  const up = M * (wide ? 0.25 : 0.2);
  // (--gap: how far to the side each of the first two goes, so that they meet)
  const gap = (mugs.clay[1] - mugs.oak[1] - armsLength(m * 1.92)) / 2;
  const first = { '--up': `${fx(up)}px`, '--gap': `${fx(gap)}px`, '--t': '0s' };
  const second = { '--up': `${fx(up)}px`, '--gap': '0px', '--t': '0.25s' };
  /** Food on the table, `units` tall in its own box and up to 40 to each side. */
  const food = (g, [x, y, high], units) => {
    const k = high / units;
    return sprite('br-jolt', x - 40 * k, y - 34 * k, 80 * k, 38 * k, '-40 -34 80 38', g);
  };
  const things =
    mugOf(...mugs.clay, -1, first) +
    (W > M * 1.5 ? food(CROCKERY.loaf, loaf, 28) : '') +
    AISLE +
    mugOf(...mugs.oak, 1, first) +
    mugOf(...mugs.pewter, -1, second) +
    food(CROCKERY.cheese, cheese, 26) +
    diceAt(dx, near, d);
  return {
    art,
    things,
    flame: [cx, far - tall * (79 / 60)],
    mugs,
    up,
    guest: mugOf('clay', 0, 0, m * 0.92, 1, second),
    dice: [dx + 14 * d, near - 20 * d],
  };
}

/**
 * The faces of a twenty-sided die that we see, as it lies on another of them: worked out in three
 * dimensions, once. `from`: how far round it is turned, and from how high we look, in degrees. Each is
 * { corners: on the screen, about its middle, `size` to an edge; front: how squarely it's turned to us
 * (1: we look straight at it); light: how much falls on it, 0 to 1; at: the matrix that lays a number
 * on it, upright, with 1 to an edge }. The first is the one on top.
 */
function twentyFaces(size, [round, high]) {
  const g = (1 + Math.sqrt(5)) / 2;
  /** One corner less another. */
  const less = (a, b) => a.map((v, i) => v - b[i]);
  /** What stands square on two directions. */
  const cross = (a, b) =>
    [0, 1, 2].map((i) => a[(i + 1) % 3] * b[(i + 2) % 3] - a[(i + 2) % 3] * b[(i + 1) % 3]);
  /** How far two directions agree. */
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  /** A direction, 1 long. */
  const unit = (a) => a.map((v) => v / Math.hypot(...a));
  /** Halfway between some corners. */
  const middle = (list) => [0, 1, 2].map((i) => list.reduce((sum, c) => sum + c[i], 0) / list.length);
  // its twelve corners (its edges are 2 long)
  const corners = [];
  for (const a of [1, -1]) for (const b of [g, -g]) corners.push([0, a, b], [a, b, 0], [b, 0, a]);
  /** Are two of them next to each other? */
  const near = (a, b) => Math.hypot(...less(a, b)) < 2.1;
  // the faces: every three that are
  const faces = [];
  for (let i = 0; i < 12; i++)
    for (let j = i + 1; j < 12; j++)
      for (let k = j + 1; k < 12; k++) {
        const three = [corners[i], corners[j], corners[k]];
        if (near(three[0], three[1]) && near(three[0], three[2]) && near(three[1], three[2]))
          faces.push(three);
      }
  // turned until the first face is on top, with a corner of it away from us, then as `from` says
  const up = unit(middle(faces[0]));
  const back = unit(less(faces[0][0], middle(faces[0])));
  const side = cross(back, up);
  const [turn, tip] = [round, high].map((d) => (d * Math.PI) / 180);
  /** A point of it as we see it: [to the right, down, towards us]. */
  const seen = (p) => {
    const [x, y, z] = [side, up, back].map((axis) => dot3(p, axis));
    const [rx, rz] = [x * Math.cos(turn) - z * Math.sin(turn), x * Math.sin(turn) + z * Math.cos(turn)];
    return [rx, -(y * Math.cos(tip) + rz * Math.sin(tip)), y * Math.sin(tip) - rz * Math.cos(tip)].map(
      (v) => (v * size) / 2
    );
  };
  return (
    faces
      .map((face) => face.map(seen))
      // what there is to know of each, as said above
      .map((face) => {
        const c = middle(face);
        const out = unit(c);
        // the corner that's highest on the screen is the top of its number
        const top = face.slice().sort((a, b) => a[1] - b[1])[0];
        const y = unit(less(c, top));
        const x = cross(y, out);
        return {
          corners: face,
          front: out[2],
          light: Math.max(0, dot3(out, unit([-0.45, -0.8, 0.5]))),
          at: [x[0], x[1], y[0], y[1]].map((v) => fx(v * size)).join(' ') + ` ${fx(c[0])} ${fx(c[1])}`,
        };
      })
      .filter(({ front }) => front > 0.05)
  );
}

// The figures on the dice, each a line in a box 4 wide and 7 high about (0, 0).
const FIGURES = {
  0: 'M0-3.5C-2.6-3.5-2.6 3.5 0 3.5C2.6 3.5 2.6-3.5 0-3.5Z',
  1: 'M-1.2-2.2L.4-3.5V3.5',
  2: 'M-1.8-1.8C-1.6-4.2 2-4 1.8-1.6C1.7 .2-1 1.4-2 3.4H2',
  3: 'M-1.8-2.8C-.4-4.2 2-3.4 1.6-1.6C1.4-.5 .2-.2-.5-.2C1-.2 2 .6 1.8 1.9C1.5 4-1.2 3.8-2 2.5',
  4: 'M1 3.5V-3.5L-2 1.6H2.2',
  7: 'M-2-3.4H2L-.6 3.5',
  8: 'M0-.3C-2.2-.8-2-3.5 0-3.5C2-3.5 2.2-.8 0-.3C-2.7 .3-2.4 3.5 0 3.5C2.4 3.5 2.7 .3 0-.3Z',
};
/** A number for a face of a die, about (0, 0), 0.3 high. */
const figures = (n) =>
  [...`${n}`]
    .map(
      (c, i, all) =>
        `<g transform="scale(.043) translate(${fx((i - (all.length - 1) / 2) * 5)} 0)"><path d="${FIGURES[c]}"/></g>`
    )
    .join('');

/**
 * A twenty-sided die lying on (0, 0), about 26 wide and high, `n` on top and others on the faces next to
 * it. look: { faces: from twentyFaces, tones: its colour in the shade, in the light, along its edges
 * and of its numbers }.
 */
const die = (n, { faces, tones: [dark, light, edge, ink] }) =>
  put(
    faces
      .map(
        ({ corners, light: lit }) =>
          `<path d="M${corners.map(([x, y]) => `${fx(x)} ${fx(y)}`).join('L')}Z" style="fill:${mix(dark, light, lit)};stroke:${edge};stroke-width:.35;stroke-linejoin:round"/>`
      )
      .join('') +
      `<g style="stroke:${ink};stroke-width:1.25;stroke-linecap:round;stroke-linejoin:round">${faces
        // (a number on top, big; and small ones on the others that we see well)
        .map(({ at, front }, i) =>
          i && front < 0.55
            ? ''
            : `<g transform="matrix(${at})"${i ? ' opacity=".6"' : ''}><g transform="translate(0 .04)${i ? ' scale(.75)' : ' scale(1.2)'}">${figures(i ? [14, 8, 2, 11, 4][i % 5] : n)}</g></g>`
        )
        .join('')}</g>`,
    0,
    -12,
    1
  );
// The two dice: [where one stands, the number it shows, how it looks] each. (In a win both come down on a 20.)
const DICE = [
  [0, 0, 17, { faces: twentyFaces(15.5, [15, 55]), tones: ['#5e0f1c', '#e2414b', '#f27d76', '#ffe7a8'] }],
  [28, 2, 3, { faces: twentyFaces(15.5, [-19, 55]), tones: ['#123a57', '#3f9cc4', '#7cc4de', '#fff6e0'] }],
];

/**
 * The dice, each a piece of its own, the first standing on (x, foot), `k` px to a unit. In a win they
 * jump and spin: see .br-die in css/backgrounds-rooms.css.
 */
const diceAt = (x, foot, k) =>
  // one of them
  DICE.map(([dx, dy, n, look], i) =>
    el(
      'br-die',
      {
        left: `${fx(x + (dx - 15) * k)}px`,
        top: `${fx(foot + (dy - 27) * k)}px`,
        width: `${fx(30 * k)}px`,
        height: `${fx(30 * k)}px`,
        '--m': i ? 1 : -1,
      },
      // (with the 20 over it that the win turns up)
      [n, 20].map((shown) => `<svg viewBox="-15 -27 30 30">${die(shown, look)}</svg>`).join('')
    )
  ).join('');

// A candle stuck in an old bottle: 60 tall without the candle, standing on (0, 0).
const CANDLE_BOTTLE =
  put(wine(56, '#2f5a3e', '#d9b36a'), 0, 0, 1) +
  put(wax(9, 22), 0, -54, 1) +
  area('M-6-57Q0-60 6-57V-44Q4.5-40 3-44V-50Q1-46-1-50V-38Q-2.5-34-4-38V-47Q-5-44-6-47Z', '#f3e4c4');

// The logs of the fire, 120 x 40, standing on y = 0: what's behind the flames
// (a log, the bed of embers), and what's in front (two more, and the irons).
/** The sawn end of a log, its middle at (x, y) and q from there to its edge, with its rings. */
const LOG_END = (x, y, q) =>
  oval(x, y, q, '#a8703f', q * 1.05) + line(ring(x, y, q * 0.62) + ring(x, y, q * 0.28), '#6b4224', q * 0.14);
const LOGS_BACK =
  oval(0, -4, 50, '#ff7a2a', 7) +
  area('M-46-24L42-30L44-16L-44-10Z', '#3a2112') +
  line('M-40-20L36-26M-38-14L20-18', '#22120a', 1.5);
const LOGS_FRONT =
  // embers, some still bright
  area('M-52 0Q-46-9-36-7Q-28-12-18-8Q-8-13 2-8Q12-13 22-8Q32-12 40-7Q48-8 53 0Z', '#5a2210') +
  area(
    ring(-40, -4, 3) +
      ring(-24, -5, 3.5) +
      ring(-6, -4, 3) +
      ring(10, -5, 3.6) +
      ring(27, -4.5, 3) +
      ring(43, -3, 2.5),
    '#ff8a35'
  ) +
  area(
    ring(-32, -3, 2) + ring(-15, -4, 2.2) + ring(3, -3, 2) + ring(19, -4, 2) + ring(36, -3, 2),
    '#ffd27a'
  ) +
  area('M-44-17L34-9Q38-3 33 1L-45-6Q-49-12-44-17Z', '#4e2d18') +
  line('M-38-13L28-6M-34-9L10-4.5', '#2c180c', 1.3) +
  line('M-42-16.5L30-9.2', '#ff9a4a', 1.2, 0.8) +
  LOG_END(33.5, -4, 5.4) +
  area('M44-19L-20-7Q-24-1-19 2L46-8Q49-14 44-19Z', '#5f381d') +
  line('M38-14.5L-10-5M34-10.5L4-4.5', '#331c0e', 1.3) +
  line('M42-18.5L-16-7.5', '#ffb066', 1.2, 0.8) +
  LOG_END(-19.5, -2.6, 5) +
  // the irons that hold them, brass knobs on top
  [-56, 56]
    .map(
      (x) =>
        line(`M${x} 2V-24`, '#23282d', 4.5) +
        line(`M${x - 6} 3H${x + 6}`, '#23282d', 4) +
        line(`M${x - 1} 0V-22`, '#59636c', 1) +
        oval(x, -28, 4.6, '#c9973f') +
        oval(x - 1.3, -29.5, 1.5, '#ffeab0')
    )
    .join('');

/** The hearth's fire, its foot at (x, y), `w` wide: flames from the back to the front, the logs, and sparks going up. */
function hearthFire(r, x, y, w, M) {
  const u = w / 120;
  /**
   * One flame, `dx` to the side of the fire's middle, `fw` wide and `fh` tall, all in parts of the
   * fire's width (for the rest see `tongue`).
   */
  const f = (shape, dx, fw, fh, tilt, fill, d, delay) =>
    tongue(shape, x + dx * w, y - w * 0.03, fw * w, fh * w, tilt, fill, d, delay);
  let h =
    sprite('br-still', x - 60 * u, y - 32 * u, 120 * u, 36 * u, '-60 -32 120 36', LOGS_BACK) +
    f(1, -0.3, 0.26, 0.4, -7, '#d9421a', 1.5, -0.4) +
    f(2, 0.3, 0.27, 0.44, 6, '#d9421a', 1.3, -0.9) +
    f(0, -0.13, 0.32, 0.6, -3, '#ea5a1e', 1.6, -0.2) +
    f(2, 0.12, 0.34, 0.68, 3, '#ea5a1e', 1.45, -1.1) +
    f(1, -0.22, 0.22, 0.34, -6, '#ff8a2e', 1.2, -0.6) +
    f(0, 0, 0.3, 0.5, 0, '#ff8a2e', 1.25, 0) +
    f(1, 0.22, 0.22, 0.38, 5, '#ff8a2e', 1.1, -0.7) +
    f(2, -0.1, 0.2, 0.3, -2, '#ffc24d', 0.95, -0.3) +
    f(0, 0.09, 0.2, 0.34, 2, '#ffc24d', 0.9, -0.6) +
    f(0, 0, 0.12, 0.2, 0, '#fff0bf', 0.75, -0.1) +
    sprite('br-still', x - 64 * u, y - 36 * u, 128 * u, 42 * u, '-64 -36 128 42', LOGS_FRONT);
  for (let i = 0; i < 9; i++) {
    const s = M * between(r, 0.005, 0.009);
    h += el('bw-spark', {
      left: `${fx(x + between(r, -0.3, 0.3) * w)}px`,
      top: `${fx(y - w * between(r, 0.15, 0.4))}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      background: pick(r, ['#ffd27a', '#ffb347', '#ff8a3d']),
      '--mx': `${fx(w * between(r, -0.12, 0.12))}px`,
      '--dx': `${fx(w * between(r, -0.18, 0.18))}px`,
      '--dy': `${fx(-w * between(r, 0.35, 0.6))}px`,
      '--d': `${fx(between(r, 2.2, 4))}s`,
      '--delay': `${fx(-r() * 4)}s`,
    });
  }
  return h;
}

/**
 * Something hung from (x, y) that sways a little, `turn` degrees to each side
 * (`secs`: how long it takes from one side to the other): `inner` is drawn
 * about its hook at (0, 0) and reaches [left, right, down] (units) from there,
 * `k` px a unit. `flames`: where its candles burn.
 */
function hung(r, x, y, [l, rt, d], k, inner, flames, { turn = 0.7, secs = 7 } = {}) {
  const lit = flames.map(([a, b]) => candleLight(r, (l + a) * k, b * k, k)).join('');
  return el(
    'bv-sway',
    {
      left: `${fx(x - l * k)}px`,
      top: `${fx(y)}px`,
      width: `${fx((l + rt) * k)}px`,
      height: `${fx(d * k)}px`,
      'transform-origin': `${fx(l * k)}px 0`,
      '--turn': deg(turn),
      '--d': `${secs}s`,
      '--delay': `${fx(-r() * secs)}s`,
    },
    `<svg viewBox="${-l} 0 ${l + rt} ${d}" style="width:100%;height:100%">${inner}</svg>${lit}`
  );
}

/**
 * A sheet of falling snow, w x h, `n` flakes to a tile of it, each `q` px or
 * so round. It falls (and drifts) by exactly one tile, over and over.
 */
function snowSheet(r, w, h, n, q, o, secs) {
  const [tw, th] = [w * 0.34, h * 0.8];
  let d = '';
  for (let i = 0; i < n; i++) {
    const [x, y, s] = [r() * tw, r() * th, q * between(r, 0.6, 1.25)];
    for (let a = 0; a < 5; a++) for (let b = 0; b < 3; b++) d += ring(x + a * tw, y + b * th, s);
  }
  return el(
    'br-snow',
    {
      left: `${fx(-tw)}px`,
      top: `${fx(-th)}px`,
      width: `${fx(tw * 5)}px`,
      height: `${fx(th * 3)}px`,
      '--dx': `${fx(tw)}px`,
      '--dy': `${fx(th)}px`,
      '--d': `${secs}s`,
    },
    `<svg viewBox="0 0 ${fx(tw * 5)} ${fx(th * 3)}" style="width:100%;height:100%">${area(d, '#fff', o)}</svg>`
  );
}

/** The number `t` of the way (0 to 1) from a to b. */
const mixAt = (a, b, t) => a + (b - a) * t;

/** The dark that lies over a room but for pools of light: `lights` are [x, y, how far, how bright (0 to 1)]. */
function gloom(id, W, H, colour, o, lights) {
  const pools = lights
    .map(
      ([x, y, q, b]) =>
        `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(q)}" style="fill:url(#br-pool);fill-opacity:${b}"/>`
    )
    .join('');
  return (
    `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${fx(W)}" height="${fx(H)}">${box(0, 0, W, H, '#fff')}${pools}</mask>` +
    `<rect width="${fx(W)}" height="${fx(H)}" mask="url(#${id})" style="fill:${colour};fill-opacity:${o}"/>`
  );
}

/**
 * A tavern on a snowy night: a stone hearth with its fire lit, the cat asleep
 * on the rug, mugs on the long table in front, and the window over the snow.
 */
function tavern(r) {
  const p = tavernPlan();
  const { W, H, M, wide, cx, hw, fy, ow, mantel, beam } = p;
  const things = tavernThings(p);
  const { art: table, things: onTable, flame, ...laid } = tavernTable(r, p);
  // the candles on the mantel: [x, how tall]
  const mw = hw * 1.1;
  const candles = [
    [cx - mw * 0.44, M * 0.075],
    [cx - mw * 0.385, M * 0.05],
    [cx + mw * 0.44, M * 0.066],
  ];
  const lights = [
    [cx, fy - M * 0.08, M * 0.95, 0.95],
    [cx, fy + M * 0.05, M * 0.6, 0.6],
    ...candles.map(([x]) => [x, mantel - M * 0.09, M * 0.3, 0.5]),
    [...flame, M * 0.35, 0.6],
  ];
  if (wide) for (const side of [-1, 1]) lights.push([cx + side * M * 0.3, beam + M * 0.11, M * 0.42, 0.6]);
  else lights.push([cx, beam + M * 0.16, M * 0.78, 0.62]);
  if (things.pane)
    lights.push([things.pane[0] + things.pane[2] * 62, things.pane[1] + things.pane[2] * 80, M * 0.26, 0.5]);
  // (the fish clear of what's on the mantel, however low the ceiling)
  const fish = [
    cx - M * (wide ? 0.115 : 0.16),
    wide ? beam + M * 0.03 : Math.min(beam + (mantel - beam) * 0.6, mantel - M * 0.25),
    (M * (wide ? 0.23 : 0.32)) / 128,
  ];
  const mantelpiece =
    ON_MANTEL.map(([g, at, tall, units]) => put(g, cx + mw * at, mantel + 1, (M * tall) / units)).join('') +
    candles
      .map(
        ([x, tall]) =>
          oval(x, mantel, M * 0.018, '#59636c', M * 0.005) +
          put(wax(8, (tall * 8) / (M * 0.019)), x, mantel, (M * 0.019) / 8)
      )
      .join('') +
    put(FISH, ...fish);
  let h =
    defs(PAINT) +
    screen(
      tavernWall(r, p) +
        tavernFloor(r, p) +
        tavernHearth(r, p) +
        (things.pane
          ? put(
              WINTER,
              things.pane[0] + 12 * things.pane[2],
              things.pane[1] + 12 * things.pane[2],
              things.pane[2]
            )
          : '') +
        things.art +
        mantelpiece +
        gloom('br-dark', W, H, '#120704', 0.8, lights)
    );
  // snow falling past the window, behind its panes and curtains
  if (things.pane) {
    const [x, y, k] = things.pane;
    h += el(
      'br-pane',
      {
        left: `${fx(x + 12 * k)}px`,
        top: `${fx(y + 12 * k)}px`,
        width: `${fx(100 * k)}px`,
        height: `${fx(124 * k)}px`,
      },
      snowSheet(r, 100 * k, 124 * k, 9, k * 0.75, 0.75, 9) +
        snowSheet(r, 100 * k, 124 * k, 6, k * 1.25, 0.95, 6)
    );
    h += sprite('br-still', x - 12 * k, y, 148 * k, 162 * k, '-12 0 148 162', WINDOW_FRAME);
  }
  // the fire, and its light on the room
  h += el('bw-firelight', {
    left: `${fx(cx - M * 0.72)}px`,
    top: `${fx(fy - M * 0.6)}px`,
    width: `${fx(M * 1.44)}px`,
    height: `${fx(M * 0.95)}px`,
  });
  h += hearthFire(r, cx, fy - M * 0.004, ow * 0.76, M);
  h += candles.map(([x, tall]) => candleLight(r, x, mantel - tall - M * 0.009, (M * 0.026) / 15)).join('');
  // where all the flames are, for the win: [x, y, how large they flare up]
  const flames = candles.map(([x, tall]) => [x, mantel - tall - M * 0.02, M * 0.13]);
  flames.push([flame[0], flame[1] - M * 0.013, M * 0.14]);
  if (wide) {
    const k = (M * 0.15) / 62;
    for (const x of [cx - M * 0.3, cx + M * 0.3]) {
      h += hung(r, x, beam - 2, [20, 20, 60], k, TAVERN_LAMP, [], { turn: 1.4, secs: 6 });
      flames.push([x, beam - 2 + 36 * k, M * 0.17]);
    }
  } else if (mantel - beam > M * 0.5) {
    const k = (M * 0.54) / 200;
    const [g, lit] = cartwheel();
    h += hung(r, cx, beam - 2, [104, 104, 118], k, g, lit);
    for (const [x, y] of lit) flames.push([cx + x * k, beam - 2 + (y - 7) * k, M * 0.13]);
  }
  // the cat on the rug, breathing
  const cw = M * 0.27;
  const cat = [cx - M * (wide ? -0.03 : 0.06), fy + (p.table[0] - fy) * 0.9 - cw * 0.5, cw, cw * 0.51];
  h += sprite('br-breathe', ...cat, '0 0 120 61', CAT) + AISLE;
  h += stays(strip(table, flame[1])) + onTable + candleLight(r, ...flame, (M * 0.03) / 15);
  flames.sort((a, b) => a[0] - b[0]);
  layout.tavern = { ...p, laid, pane: things.pane, song: things.song, fish, flames, cat };
  return h;
}

// The cat's face when it's awake, over its sleeping one (the same box as CAT).
const CAT_AWAKE =
  area('M11 27L6.5 8L21.5 18ZM34 17.5L48.5 7.5L46 27Z', '#dc8e42') +
  area('M13.2 22L10 12.5L18.5 18.5ZM37.6 17.8L45.6 12.2L43.5 22Z', '#e9a58a') +
  area(
    'M9.5 36C8.5 24.5 16 17 27.5 17C39 17 46.5 24.5 45.5 36C44.5 46 37 50.5 27.5 50.5C18 50.5 10.5 46 9.5 36Z',
    '#d6863b'
  ) +
  line('M27.5 18V23.5M21.5 19L22.5 24M33.5 19L32.5 24M10.8 35L14 35.6M44.2 35L41 35.6', '#99501f', 2) +
  oval(22.6, 42.4, 6.4, '#fbe6c6', 5) +
  oval(32.4, 42.4, 6.4, '#fbe6c6', 5) +
  oval(19.5, 32.5, 5, '#fff6d8', 5.4) +
  oval(35.5, 32.5, 5, '#fff6d8', 5.4) +
  area('M25 38.2H30L27.5 41Z', '#d9756b') +
  line('M27.5 41V43M27.5 43Q25 45.2 22.8 44M27.5 43Q30 45.2 32.2 44', '#7c4a2c', 0.9) +
  line('M18 42L6 40M18 44L7 45.5M37 42L49 40M37 44L48 45.5', '#fff3dc', 0.7, 0.8);
// ...and what it looks round with.
const CAT_EYES =
  oval(19.7, 31.8, 4, '#8fbf4a', 4.6) +
  oval(35.3, 31.8, 4, '#8fbf4a', 4.6) +
  oval(19.7, 31.4, 2.3, '#1c1208', 3.7) +
  oval(35.3, 31.4, 2.3, '#1c1208', 3.7) +
  oval(18.7, 29.7, 1.1, '#ffffff') +
  oval(34.3, 29.7, 1.1, '#ffffff');

/**
 * The splash where two mugs meet: a crown of foam, with the ale thrown up behind it, 100 or so wide
 * and 70 tall, standing on (0, 0). Each finger of it ends in a drop.
 */
function splashCrown(r) {
  /** `n` fingers side by side, up to `reach` high: [their shapes, and the drops that have come off them]. */
  const fingers = (n, reach, wide) => {
    let [d, loose] = ['', ''];
    for (let i = 0; i < n; i++) {
      const at = (i / (n - 1)) * 2 - 1; // (-1 at the left to 1 at the right)
      const a = at * 58 + between(r, -5, 5);
      const len = reach * (1 - 0.4 * at * at) * between(r, 0.72, 1.05);
      const w = wide * between(r, 0.8, 1.15);
      const [bx, by] = [at * 22, 3];
      const q = w * between(r, 0.5, 0.72); // the drop at its end
      const [tx, ty] = go(bx, by, a, len);
      const [lx, ly] = go(tx, ty, a - 145, q);
      const [rx, ry] = go(tx, ty, a + 145, q);
      const [mx, my] = go(bx, by, a * 0.72, len * 0.55); // (it bends outwards)
      d +=
        `M${fx(bx - w)} ${fx(by)}Q${fx(mx - w * 0.3)} ${fx(my)} ${fx(lx)} ${fx(ly)}` +
        `A${fx(q)} ${fx(q)} 0 1 1 ${fx(rx)} ${fx(ry)}Q${fx(mx + w * 0.3)} ${fx(my)} ${fx(bx + w)} ${fx(by)}Z`;
      const [ox, oy] = go(tx, ty, a + between(r, -8, 8), q * between(r, 2.4, 3.6));
      if (i % 2) loose += ring(ox, oy, q * between(r, 0.4, 0.7));
    }
    return [d, loose];
  };
  const [ale, aleDrops] = fingers(6, 50, 7);
  const [back, backDrops] = fingers(8, 60, 7.5);
  const [front, frontDrops] = fingers(7, 44, 8.5);
  return (
    area(ale + aleDrops, '#f3b045') +
    area(back + backDrops, '#f1d9a9') +
    oval(0, 2, 27, '#fffaf0', 9) +
    area(front + frontDrops, '#fffaf0')
  );
}

/**
 * Drops of foam and ale flying out from (0, 0), where two mugs met: `n` of them, up to `q` from
 * there, some drawn out along their way. Grown from nothing and pulled down, they move as thrown
 * drops do.
 */
function splashDrops(r, n, q) {
  const [foam, ale] = [
    ['', ''],
    ['', ''],
  ];
  for (let i = 0; i < n; i++) {
    const a = between(r, -86, 86);
    const [x, y] = go(0, 0, a, q * between(r, 0.3, 1));
    const s = q * between(r, 0.018, 0.052);
    const lot = i % 3 ? foam : ale;
    if (i % 2) lot[0] += ring(x, y, s);
    else {
      const [tx, ty] = go(x, y, a + 180, s * between(r, 2.4, 4));
      const [lx, ly] = go(x, y, a - 90, s);
      const [rx, ry] = go(x, y, a + 90, s);
      lot[0] += `M${fx(tx)} ${fx(ty)}L${fx(lx)} ${fx(ly)}A${fx(s)} ${fx(s)} 0 0 1 ${fx(rx)} ${fx(ry)}Z`;
    }
    lot[1] += ring(x - s * 0.3, y - s * 0.3, s * 0.32);
  }
  return (
    area(ale[0], '#f0a83c') + area(ale[1], '#ffe6ac') + area(foam[0], '#fff3d8') + area(foam[1], '#ffffff')
  );
}

// A star of light, as a candle seen through half-shut eyes: 40 across, about (0, 0).
const GLINT = area(
  'M0-20C1.2-5 5-1.2 20 0C5 1.2 1.2 5 0 20C-1.2 5-5 1.2-20 0C-5-1.2-1.2-5 0-20Z',
  'url(#br-star)'
);

// The colours of the fireworks outside: a burst's, its stars', and the glow's round it.
const ROCKETS = [
  ['#ffc75a', '#fff2c4', '255, 190, 90'],
  ['#ff7488', '#ffd9dc', '255, 110, 130'],
  ['#6fe3b4', '#dcfff0', '100, 230, 180'],
  ['#86bdff', '#e3f0ff', '120, 180, 255'],
  ['#c795ff', '#f0e2ff', '190, 140, 255'],
];

/** A firework's burst, 100 across about (0, 0): two rings of trails, a star at the end of each. */
function shellBurst(r, [trail, star]) {
  let d = '';
  let stars = '';
  for (const [n, q, from] of [
    [18, 46, 12],
    [11, 27, 7],
  ]) {
    const turn = r() * 360;
    for (let i = 0; i < n; i++) {
      const a = turn + ((i + between(r, -0.2, 0.2)) / n) * 360;
      const [x, y] = go(0, 0, a, q * between(r, 0.86, 1.04));
      d += `M${go(0, 0, a, from).map(fx).join(' ')}L${fx(x)} ${fx(y)}`;
      stars += ring(x, y, 1.7);
    }
  }
  return line(d, trail, 1.3, 0.9) + area(stars, star);
}

/** The fireworks of a win, over the snow outside the window: they go in its pane, `k` px to a unit of WINTER. */
const fireworksOutside = (r, k) =>
  // [the middle of a burst, how large it is, when, and which of ROCKETS]
  [
    [32, 40, 0.86, 0.25, 0],
    [68, 58, 0.7, 0.75, 2],
    [50, 26, 1.02, 1.25, 4],
    [28, 62, 0.66, 1.75, 2],
    [66, 34, 0.94, 2.25, 4],
    [42, 50, 0.8, 2.75, 1],
  ]
    .map(([x, y, size, t, kind]) => {
      const q = 100 * k * size;
      return sprite(
        'br-shell',
        x * k - q / 2,
        y * k - q / 2,
        q,
        q,
        '-50 -50 100 100',
        shellBurst(r, ROCKETS[kind]),
        { '--t': `${t}s`, '--glow': ROCKETS[kind][2] }
      );
    })
    .join('');

/** One more mug, that comes sliding along the table in a win and jumps with the last one on it. */
function guestMug({ W, M, laid: { mugs, guest } }) {
  const [, last, , tall] = mugs.pewter;
  const [x, foot] = [last - armsLength(tall * 1.92), mugs.clay[2]];
  const from = { '--far': `${fx(W - x + M * 0.12)}px` };
  return (
    el('br-shade', {
      left: `${fx(x - tall * 0.36)}px`,
      top: `${fx(foot - tall * 0.06)}px`,
      width: `${fx(tall * 0.76)}px`,
      height: `${fx(tall * 0.13)}px`,
      ...from,
    }) +
    // (this slides, and the mug in it jumps)
    el('br-guest', { left: `${fx(x)}px`, top: `${fx(foot)}px`, width: 0, height: 0, ...from }, guest)
  );
}

/** Bubbles, each at [x, y, its radius]: a bright skin, and the light that it catches. */
const bubbles = (list) => {
  const all = list.map((b) => ring(...b)).join('');
  const lights = list
    .map(([x, y, q]) => ring(x - q * 0.38, y - q * 0.45, q * 0.2) + ring(x + q * 0.45, y + q * 0.5, q * 0.1))
    .join('');
  return (
    area(all, list.length > 1 ? 'rgba(255, 214, 130, 0.25)' : 'url(#br-bead)') +
    line(all, '#ffe7b0', Math.max(1, list[0][2] * 0.07), 0.9) +
    area(lights, '#ffffff')
  );
};
/** Four small bubbles close together, in a box of 100 x 100. */
const fewBubbles = (r) => {
  const turn = r() * 360;
  return [0, 95, 190, 285].map((a) => [...go(50, 50, turn + a, between(r, 26, 38)), between(r, 6, 12)]);
};

/**
 * What flies up in a win wherever two mugs meet: foam and drops, and bubbles that float away. For each
 * pair of mugs it's drawn once, and shown three times: see br-crown and br-spray in
 * css/backgrounds-rooms.css.
 */
function splashes(r, { M, wide, laid: { mugs, up } }) {
  const { oak, clay, pewter } = mugs;
  const q = M * (wide ? 0.17 : 0.15);
  let h = '';
  // [the middle of the pair, their foot, how much later it is there]
  for (const [x, foot, later] of [
    [(oak[1] + clay[1]) / 2, oak[2], 0],
    [pewter[1] - armsLength(pewter[3] * 0.96), pewter[2], 0.25],
  ]) {
    const rims = foot - pewter[3] * 0.9;
    const vars = { '--t': `${later}s`, '--up': `${fx(up)}px`, '--fall': `${fx(q * 1.5)}px` };
    h +=
      sprite('br-crown', x - q * 0.6, rims - q * 0.85, q * 1.2, q, '-60 -85 120 100', splashCrown(r), vars) +
      sprite('br-spray', x - q, rims - q, q * 2, q * 2, '-100 -100 200 200', splashDrops(r, 30, 96), vars);
    // large bubbles, and small ones that keep together: [when, how high the mugs are then, their size, which]
    for (const [i, [t, high, size, list]] of [
      [0.75, 0.62, 0.05, [[50, 50, 48]]],
      [1, 0.62, 0.15, fewBubbles(r)],
      [1.75, 1, 0.065, [[50, 50, 48]]],
      [2, 1, 0.15, fewBubbles(r)],
    ].entries()) {
      const b = M * size;
      const y = rims - up * high - b;
      const side = i % 2 ? -1 : 1;
      const secs = Math.min(2, 4 - later - t); // (none is left when the win is over)
      h += sprite(
        'br-bead',
        x + side * M * between(r, 0, 0.07) - b / 2,
        y,
        b,
        b,
        '0 0 100 100',
        bubbles(list),
        {
          '--t': `${later + t}s`,
          '--d': `${secs}s`,
          '--rise': `${fx(-y * between(r, 0.23, 0.47) * secs)}px`,
          '--dx': `${fx(M * between(r, 0.015, 0.045) * side)}px`,
        }
      );
    }
  }
  return h;
}

/** The music of a win: on a wide screen the landlord's fish sings, on others the lute plays by itself (if there's room for it). */
function tavernMusic(r, { M, wide, fish: [x, y, k], song }) {
  let h = '';
  if (wide) {
    /** A piece of the fish that turns by itself: what's between `x0` and `x1`. */
    const half = (cls, x0, x1, inner) => {
      const w = x1 - x0;
      return sprite(`br-board ${cls}`, x + x0 * k, y - 14 * k, w * k, 84 * k, `${x0} -14 ${w} 84`, inner);
    };
    h +=
      sprite('br-board', x, y, 128 * k, 56 * k, '0 0 128 56', FISH_BOARD) +
      // (the back starts where the fish bends, on a round piece as high as the fish is there, which
      // shows where the two come apart)
      half(
        'br-tail',
        64,
        132,
        oval(80, 28.8, 13.8, '#6f8a5c') +
          `<svg x="79" y="-14" width="53" height="84" viewBox="79 -14 53 84" style="overflow:hidden">${FISH_BACK}</svg>` +
          area('M67.7 35A13.8 13.8 0 0 0 92.3 35Z', '#e2d6a8')
      ) +
      half(
        'br-head',
        -4,
        81,
        FISH_FRONT + area('M8.4 28.6Q14 28 19.5 30.6Q15 34 10.5 35.4Q8.6 33 10.6 31.4Z', '#6d2f2a')
      );
  }
  const from = wide ? [x + 8 * k, y + 24 * k] : song;
  for (let i = 0; from && i < 6; i++) {
    const q = M * between(r, 0.042, 0.06);
    h += sprite('br-note', from[0] - q / 2, from[1] - q / 2, q, q, '-13 -23 26 28', NOTES[i % 2], {
      '--t': `${[0.5, 0.75, 1.25, 1.5, 2, 2.25][i]}s`,
      '--rise': `${fx(-M * (wide ? between(r, 0.02, 0.13) : between(r, 0.3, 0.5)))}px`,
      '--x': `${fx(M * (wide ? between(r, -0.34, -0.12) : between(r, -0.02, 0.06)))}px`,
      '--dx': `${fx(M * (i % 2 ? 0.02 : -0.02))}px`,
    });
  }
  return h;
}

/**
 * The win: the tavern has a party of its own. The mugs on the table jump up and clink, one more comes
 * sliding along to join them, and the dice come down on two twenties (what was on the table already moves
 * by css/backgrounds-rooms.css: see tavernTable). The fire roars, every candle flares up, fireworks go
 * off outside the window, there's music, and the cat wakes to see what the noise is.
 */
function tavernWin(r, W, H) {
  const p = layout.tavern;
  if (!p) return '';
  const { M, cx, fy, ow, laid, pane, flames, cat } = p;
  // the fire's light swells, and flames leap up
  let room = el('br-blaze', {
    left: `${fx(cx - M * 0.85)}px`,
    top: `${fx(fy - M * 1.0)}px`,
    width: `${fx(M * 1.7)}px`,
    height: `${fx(M * 1.35)}px`,
  });
  const y = fy - M * 0.004;
  const w = ow * 0.76;
  const high = w * 1.1;
  // (in two lots, the ones in front a moment later: [shape, dx, width, height, tilt, colour, how long
  // it takes to flicker], as in hearthFire)
  [
    [
      [1, -0.26, 0.4, 0.72, -5, '#e2491c', 1.1],
      [2, 0.27, 0.42, 0.8, 5, '#e2491c', 1.05],
      [0, -0.06, 0.5, 1.02, -2, '#f0641f', 1.2],
    ],
    [
      [2, 0.1, 0.4, 0.82, 3, '#ff8a2e', 0.95],
      [1, -0.14, 0.32, 0.6, -3, '#ffb13f', 0.85],
      [0, 0.04, 0.28, 0.48, 1, '#ffe08a', 0.8],
    ],
  ].forEach((lot, i) => {
    room += el(
      'br-roar',
      {
        left: `${fx(cx - w / 2)}px`,
        top: `${fx(y - w * 0.06 - high)}px`,
        width: `${fx(w)}px`,
        height: `${fx(high)}px`,
        '--t': `${i * 0.25}s`,
      },
      lot
        .map(([shape, dx, fw, fh, ...look]) =>
          tongue(shape, w * (0.5 + dx), high, fw * w, fh * w, ...look, -look[2] * 0.3)
        )
        .join('')
    );
  });
  // the cat wakes, and looks from one pair of mugs to the other
  const [left, top, width, height] = cat.map((n) => `${fx(n)}px`);
  room += el(
    'br-awake',
    { left, top, width, height },
    `<svg viewBox="0 0 120 61">${CAT_AWAKE}</svg><svg class="br-looks" viewBox="0 0 120 61">${CAT_EYES}</svg>`
  );
  // embers stream up out of the fire, in front of everything
  let h = '';
  for (let i = 0; i < 8; i++) {
    const bits = [];
    for (let j = 0; j < 16; j++) {
      const [bx, by] = go(0, 0, r() * 360, M * 0.17 * Math.sqrt(r()));
      bits.push([
        bx,
        by * 1.3,
        M * between(r, 0.009, j % 4 ? 0.016 : 0.027),
        dot(pick(r, ['#fff6d8', '#ffe29a', '#ffc25e']), '255, 150, 60', 0.8),
      ]);
    }
    const side = i % 2 ? 1 : -1;
    h += cluster('br-ember', cx + between(r, -0.18, 0.18) * w, y - w * 0.4, bits, {
      '--t': `${i * 0.25}s`,
      '--rise': `${fx(-(y - w * 0.4) * between(r, 0.82, 1.08))}px`,
      '--x': `${fx(side * Math.min(W * 0.4, M * 0.62) * between(r, 0.15, 1))}px`,
      '--dx': `${fx(side * M * between(r, 0.03, 0.08))}px`,
    });
  }
  // the candles flare up, one after another from the left; and a glint on the dice, when both show a 20
  const glints = flames.map(([gx, gy, q], i) => [
    gx,
    gy,
    q,
    1 + Math.floor((i / flames.length) * 5) * 0.25,
    1,
  ]);
  glints.push([...laid.dice, M * 0.1, 2.75, 0.5]);
  for (const [gx, gy, q, t, d] of glints) {
    h += sprite('br-glint', gx - q / 2, gy - q / 2, q, q, '-20 -20 40 40', GLINT, {
      '--t': `${t}s`,
      '--d': `${d}s`,
    });
  }
  h += splashes(r, p) + tavernMusic(r, p);
  // (each lot in its place: see tavern in ROOM_WINS)
  return [pane ? fireworksOutside(r, pane[2]) : '', room, guestMug(p), h];
}

// ======================================================================
// Theater
// ======================================================================

// A gold chandelier hung with crystal: 200 wide and 168 tall, from (0, 0).
const LUSTRE = (() => {
  // its two rings of lamps: [half its width, how deep the ring looks, its height, how many lamps]
  const tiers = [
    [44, 7, 66, 5],
    [82, 13, 104, 9],
  ];
  const lamps = tiers.flatMap(([rx, ry, y, n]) =>
    Array.from({ length: n }, (_, i) => {
      const a = ((i / (n - 1)) * 184 - 2) * (Math.PI / 180);
      return [-Math.cos(a) * rx, y + Math.sin(a) * ry];
    })
  );
  /** A string of crystals from one point to another, hanging `sag` low. */
  const beads = (x0, y0, x1, y1, sag) =>
    `M${fx(x0)} ${fx(y0)}Q${fx((x0 + x1) / 2)} ${fx((y0 + y1) / 2 + sag * 2)} ${fx(x1)} ${fx(y1)}`;
  let [arms, strings, drops] = ['', '', ''];
  for (const [x, y] of lamps) {
    const up = y < 85 ? 66 : 104;
    arms += `M0 ${up - 8}Q${fx(x * 0.35)} ${fx(y + 26)} ${fx(x * 0.86)} ${fx(y + 11)}T${fx(x)} ${fx(y)}`;
    drops += `M${fx(x)} ${fx(y + 6)}L${fx(x + 2.2)} ${fx(y + 12)}L${fx(x)} ${fx(y + 17)}L${fx(x - 2.2)} ${fx(y + 12)}Z`;
  }
  for (const [rx, , y] of tiers) {
    for (const s of [-1, 1]) {
      strings += beads(s * 9, 24, s * rx, y, y * 0.14) + beads(s * 6, 28, s * rx * 0.55, y + 4, y * 0.14);
    }
  }
  const lower = lamps.slice(5);
  for (let i = 1; i < lower.length; i++) strings += beads(...lower[i - 1], ...lower[i], 9);
  for (const s of [-1, -0.5, 0, 0.5, 1]) strings += beads(s * 60, 122 - Math.abs(s) * 8, 0, 152, 6);
  const crystal = `stroke-linecap:round;stroke-dasharray:0 4.6`;
  return {
    lamps,
    art:
      line('M0 0V14', '#8a6420', 2.4) +
      area('M-13 14H13L9 22Q0 27-9 22Z', '#e9c25f') +
      area('M4 14H13L9 22Q6 24.5 3 25Z', '#a87a26') +
      `<path d="${strings}" style="stroke:#d9e6f2;stroke-width:3.4;${crystal}"/><path d="${strings}" style="stroke:#ffffff;stroke-width:1.5;${crystal}"/>` +
      // the stem: an urn, a ball, a bowl
      area('M-3 24H3V40Q12 46 8 56Q5 62 3 66H-3Q-5 62-8 56Q-12 46-3 40Z', '#d8aa48') +
      area('M0 24H3V40Q12 46 8 56Q5 62 3 66H0Z', '#99701f') +
      area('M-4 66H4V92Q15 98 13 108Q8 120 0 122Q-8 120-13 108Q-15 98-4 92Z', '#d8aa48') +
      area('M0 66H4V92Q15 98 13 108Q8 120 0 122Z', '#99701f') +
      line(arms, '#8a6420', 3.6) +
      line(arms, '#efcb6e', 1.5) +
      area(drops, '#e6f1fb', 0.9) +
      area('M0 150L4.5 158L0 168L-4.5 158Z', '#ffffff', 0.95) +
      // the lamps: a gold cup, a candle
      lamps
        .map(
          ([x, y]) =>
            area(
              `M${fx(x - 5.5)} ${fx(y - 2)}H${fx(x + 5.5)}Q${fx(x + 4)} ${fx(y + 5)} ${fx(x)} ${fx(y + 5.5)}Q${fx(x - 4)} ${fx(y + 5)} ${fx(x - 5.5)} ${fx(y - 2)}Z`,
              '#efcb6e'
            ) +
            box(x - 2, y - 13, 4, 11.5, '#fff4dc') +
            put(LICK, x, y - 14, 0.62)
        )
        .join(''),
  };
})();

// The two masks of the theater, laughing and crying, on a gold cartouche: 150 x 84, its middle at (0, 0).
const MASKS = (() => {
  /** A mask 40 wide, its face and its shade: laughing (`glad`) or crying. */
  const face = (glad) =>
    area('M-20-22Q0-29 20-22C23-6 19 12 8 21Q0 27-8 21C-19 12-23-6-20-22Z', '#fff1d2') +
    area('M6-26Q14-25 20-22C23-6 19 12 8 21Q4 24 0 25C12 12 14-8 6-26Z', '#d9b98a') +
    area(
      glad
        ? 'M-14-6Q-9-13-3.5-6Q-9-9-14-6ZM14-6Q9-13 3.5-6Q9-9 14-6Z'
        : 'M-14-9Q-9-5-3.5-10Q-6-2-10-2.5Q-13-3-14-9ZM14-9Q9-5 3.5-10Q6-2 10-2.5Q13-3 14-9Z',
      '#4a1a16'
    ) +
    line(glad ? 'M-15-13Q-9-18-4-14M15-13Q9-18 4-14' : 'M-15-12Q-9-14-4-18M15-12Q9-14 4-18', '#8a5a30', 1.8) +
    line('M0-6Q-3 2-1 4H2', '#b98f60', 1.5) +
    area(
      glad ? 'M-12 6Q0 13 12 6Q9 19 0 19.5Q-9 19-12 6Z' : 'M-10 18Q-7 7 0 7Q7 7 10 18Q0 11-10 18Z',
      '#4a1a16'
    ) +
    line('M-20-22Q0-29 20-22C23-6 19 12 8 21Q0 27-8 21C-19 12-23-6-20-22Z', '#c9973f', 1.6);
  return (
    // scrolls to both sides
    [-1, 1]
      .map((s) =>
        put(
          area(
            'M10-30C34-44 54-36 60-22C66-6 52 2 45-6C41-12 48-18 52-14C50-24 38-26 32-14C40 8 60 6 74 22C54 22 36 24 22 36L4 40Z',
            '#d8aa48'
          ) +
            line('M14-26C36-38 52-32 57-20M34-6C44 8 58 8 70 20', '#fbe6a4', 1.8) +
            line('M20 34C34 23 50 20 66 20', '#8a6420', 1.8),
          0,
          0,
          s,
          1
        )
      )
      .join('') +
    area('M0-40Q26-40 30-14Q32 14 0 42Q-32 14-30-14Q-26-40 0-40Z', '#7d1420') +
    line('M0-40Q26-40 30-14Q32 14 0 42Q-32 14-30-14Q-26-40 0-40Z', '#efcb6e', 3) +
    `<g transform="translate(17 5) rotate(13) scale(.86)">${face(false)}</g>` +
    `<g transform="translate(-15 -3) rotate(-11) scale(.94)">${face(true)}</g>`
  );
})();

// The animals in the dark of a box, 42 x 40, up from y = 0, looking to the right:
// [their outlines, where one of them holds a fan: x, y (if one does)].
const GUESTS = [
  // a rabbit with one ear bent, fanning herself, and a bear
  [
    'M0 0Q0-9 6-11.5Q3.5-14 4.5-18Q5-20 6.300-21.300Q4-27 5-33.500Q6.300-37 8.200-33.800Q9.800-28 9.700-22.700Q10.300-28.500 12.300-33Q14.300-35.500 16-32.500Q17.500-30.200 20.500-30.700Q22-29 19.300-27.500Q16-26 13.800-22Q16.500-20.500 17.800-17.800Q18.800-15 16.500-13.700Q15-13 13.500-13Q17.500-10.500 18 0Z' +
      'M20 0Q19.500-10.500 25-13.500Q22-16.500 22.300-21Q20.500-23 21.700-25.500Q24-27.500 26.300-25.600Q29.500-27 32.700-25.600Q35.500-27.300 37.300-25Q38.300-22.500 36.800-20.800Q41-18.500 41.500-15.800Q41-13.500 36-13.200Q41.500-10 41.500 0Z',
    17,
    -2.4,
  ],
  // a crocodile in a top hat, and a mouse
  [
    'M0 0Q0-12 4-18Q2.500-23 5-27.500H2V-29.500H5L4.500-40H15.500L15-29.500H18V-27.500H15.500Q18-27.500 19.500-25.500L31-24.800Q33-27.300 35.500-26Q37.800-23.800 36-21.800L34-21L33-19.300L31.500-21L29.500-19.200L28-20.900L25.800-18.900L24-20.600L20-18.300L16.500-18.500Q17.500-9 17.500 0Z' +
      'M23 0Q23-5.500 25.800-7.200Q24-8 23.300-10Q20.800-11.500 21.500-14Q23-16.500 26-15.300Q27.700-14.500 28-12.800Q29-15.800 32-15.300Q35-14 34.200-11Q38-9 39.800-6.800Q37.500-5.600 34.500-5.800Q37-3.500 37 0Z',
  ],
  // a giraffe with her head up under the drapes, and a hedgehog
  [
    'M0 0Q1-8 5-13Q6-22 6.500-28Q5-29.500 4-31.500Q6.500-32 8-31Q7.700-33.500 7-35.500Q8-37 9.200-35.800L10-32.500L11.500-32.700Q11.300-35 11.200-36.700Q12.700-37.800 13.700-36.300L14-32.300Q18-30 20.500-26.800Q21-24.500 18.500-23.800Q15-23.500 12.800-24.500Q12.500-17 15-12Q18-8 18 0Z' +
      'M21.500 0L19.500-2.500L22-4L19.800-7L23-8L21.700-11.500L25-11.700L24.800-15.300L28-14.500L29-18L31.500-16.200L33.700-19L35-15.500Q37-13.500 37.500-11.500Q40.500-10.300 42.500-8Q41.500-6.500 38-6.300Q39.500-4 39.500 0Z',
  ],
  // an elephant with a fan in its trunk, and a bird on its head
  [
    'M2 0Q1-10 6-13Q0-15 .5-21.500Q2-28.500 8.500-28Q12-31 17.500-30Q23-28.500 23.500-22Q24-17.500 26-16Q28.500-15.800 29-19Q29-22.500 32-24Q34.500-24 33.500-22Q32.300-21 32.500-18Q32.300-11.500 27-10.800Q24-10.800 22.500-12.500Q26-8 26 0Z' +
      'M12.500-29.500Q10-31 7.500-34.500Q11-34.500 13-33Q13-36.500 16-37Q18-37 18.500-35.300L21-34.700L18.600-33.700Q18.500-30.500 16-29.500Z',
    33,
    -22,
  ],
  // a stag, and a fox
  [
    'M0 0Q0-9 6-12Q8-15 7.500-18.500Q4.500-19 2.500-21Q5.500-22 8-20.800Q6.500-24.500 4-26.500Q1.500-29 2-34L3.300-30.500Q4.500-29 6-28.300Q5-32 6.500-36L7.300-29.500Q9-26 9.500-22.300Q11-26 12.500-29.500L13.500-36.500Q15.500-32 14.200-28.500Q16-29 17-30.500L18.500-33.500Q19-28.500 16.300-26.200Q13.500-24.500 12.500-21.500Q18-19 21.300-15Q21.500-13 19.500-12.500Q15.500-12.500 13.500-13.500Q17.500-9 18 0Z' +
      'M22 0Q22-8 26.500-11Q24.500-13.500 25-17L24.500-24L29-20Q31-20.300 32.500-19.700L36.500-24L36.500-17.500Q39.500-14.500 43.500-12.800Q43.500-11 41-10.800Q37.500-10.300 35-10.500Q39-7 39 0Z',
  ],
];
/** Where a place in the drawings of GUESTS is in a box on the left (s: -1) or right (1) of the stage: they all look at it. */
const inBox = (s, x, y) => [50 + s * (25 - x * 1.25), 75 + y * 1.25];

/**
 * A box at the side of the theater, 100 x 118 (the top of its alcove at y = 0): drapes, animals in the dark, a
 * gold front with a lamp on it. who: which of GUESTS; s: -1 on the left of the stage, 1 on the right.
 */
const theaterBox = (who, s = -1) =>
  // the alcove, its gold arch and red drapes
  area('M8 78V34Q8 2 50 2Q92 2 92 34V78Z', '#c9973f') +
  area('M12.5 78V35Q12.5 6.5 50 6.5Q87.5 6.5 87.5 35V78Z', '#2a0a10') +
  oval(50, 64, 36, '#a34a2a', 36, 0.75) +
  // (each with the light of the stage along its edge)
  put(area(GUESTS[who][0], '#d9763f', 0.8), ...inBox(s, 0.55, -0.35), -s * 1.25, 1.25) +
  put(area(GUESTS[who][0], '#170508'), ...inBox(s, 0, 0), -s * 1.25, 1.25) +
  // (a drape at each side)
  [1, -1]
    .map((side) =>
      put(
        area('M12.5 78V35Q12.5 6.5 50 6.5Q36 14 31 32Q26 48 17 54Q20 66 19 78Z', '#8f1b28') +
          line('M44 8Q28 16 24 36Q21 48 15 53M33 11Q20 20 18 40M17 60Q18.5 68 16.5 77', '#c9404c', 1.6, 0.8) +
          area('M12.5 52Q18 51 19.5 54L18.5 57.5Q15 55.5 12.5 56Z', '#efcb6e'),
        side > 0 ? 0 : 100,
        0,
        side,
        1
      )
    )
    .join('') +
  area(
    'M12.5 35Q12.5 6.5 50 6.5Q87.5 6.5 87.5 35Q80 20 66 24Q58 16 50 24Q42 16 34 24Q20 20 12.5 35Z',
    '#a8202e'
  ) +
  line('M12.5 35Q20 20 34 24Q42 16 50 24Q58 16 66 24Q80 20 87.5 35', '#efcb6e', 1.8) +
  // the front: it bulges out, with a velvet rail along its top
  area('M2 76Q50 84 98 76L95 103Q50 118 5 103Z', '#d8b56a') +
  area('M2 76Q50 84 98 76L97.5 82Q50 90.5 2.5 82Z', '#a87a26') +
  area('M10 87Q28 90.5 44 91V107Q26 106 12 101ZM56 91Q72 90.5 90 87L88 101Q74 106 56 107Z', '#f3dfae') +
  line('M14 91Q20 101 28 94Q36 102 41 95M59 95Q64 102 72 94Q80 101 86 91', '#c08f3a', 2) +
  area(ring(28, 93, 2.2) + ring(72, 93, 2.2), '#a8202e') +
  area('M5 103Q50 118 95 103L93 107Q50 123 7 107Z', '#8a6420') +
  area('M44 113.5Q50 114.5 56 113.5Q54 122 50 124Q46 122 44 113.5Z', '#c9973f') +
  area('M0 71Q50 79 100 71V77Q50 85.5 0 77Z', '#a8202e') +
  line('M1 72.5Q50 80.5 99 72.5', '#de5a62', 1.5) +
  // the lamp: two globes on a gold bracket
  line('M50 101V93M43 90Q43 96 50 96Q57 96 57 90', '#8a6420', 1.8) +
  oval(43, 86.5, 4, '#fff3cf') +
  oval(57, 86.5, 4, '#fff3cf');
/** One of the conductor's paws, held up, its middle at (x, y). */
const paw = (x, y) =>
  oval(x, y, 5.4, '#d9984a', 5.6) +
  line(`M${fx(x - 1.8)} ${fx(y - 5)}v2.6M${fx(x + 1.8)} ${fx(y - 5)}v2.6`, '#a8692a', 1.1);
// The conductor, a lion seen from behind, standing on (0, 0): his body, and what moves by itself:
// his tail (from where it grows), the arm with the baton (about the shoulder) and his head.
const CONDUCTOR =
  area('M-19 0L-21-36Q-21-47-9-51H9Q21-47 21-36L19 0Z', '#1c0d13') +
  area('M-19 0L-21-36Q-21-47-9-51H-2V0Z', '#2c151d') +
  line('M0-46V-2', '#0d0508', 1.2) +
  // his left arm, held out over the players
  line('M-16-43L-32-41L-39-58', '#2c151d', 8.5) +
  line('M-39.5-60L-40-62.5', '#f7ecd8', 7.5) +
  paw(-41, -68);
const LION_TAIL =
  line('M12-6Q36 0 41-17Q44-27 40-34', '#d9984a', 3.4) +
  area('M40-32Q34-37 38-47Q40-42 44-46Q47-37 42-32Q41-31 40-32Z', '#8a4518');
const BATON_ARM =
  line('M16-43L31-47L37-64', '#1c0d13', 8.5) +
  line('M37.5-66L38-68.5', '#f7ecd8', 7.5) +
  line('M37.5-72L53-95', '#fff6e0', 1.7) +
  paw(38.5, -74);
const LION_HEAD =
  // his ears, dark at the back, and his mane, down over his collar
  [-1, 1]
    .map((s) => oval(s * 14, -79.5, 5.8, '#d9984a', 5.6) + oval(s * 14.7, -80.2, 3.4, '#5a2f18', 3.2))
    .join('') +
  area(
    'M0-83C-12-84-19-77-20.500-67C-21.500-59-20.500-54-25-48.500Q-19-47.500-16.500-50Q-16.500-45.500-19.500-41.500Q-12.500-41.500-9.500-46Q-7.500-41-10-36.500Q-3-38.500-1-44.500Q2-39.500 7.500-37Q7-42 8.500-46Q12.500-41 19-41Q16.500-45.500 16.500-50Q19.500-47.500 25-48.500Q20.500-54 20.500-67C19-77 12-84 0-83Z',
    '#8a4518'
  ) +
  area(
    'M0-81C-9-81.500-15-75.500-16-66.500C-16.500-60-16-56.500-19-52.500Q-14.500-52-12.500-54.500Q-12.500-50.500-14-47.500Q-8.500-48-6.500-52Q-4.500-48-1-44.500Q-.5-48.500 2.500-52Q5-48 11-47Q9.500-50.500 10.500-54.500Q13.500-52 18.500-52.500Q15.500-56.500 15.500-66.500C14.500-75.500 9-81.500 0-81Z',
    '#b05f27'
  ) +
  area(
    'M0-79C-6-79-10.500-74-11-67C-11.500-61.500-10.500-59-12.500-56Q-8.500-56-7-58.500Q-6-54.500-3.500-52Q-2.500-55.500-1-58Q1.500-54 5-52.500Q5-56 6-58.500Q8.500-56 12-56Q10.500-59 10.500-67C10-74 6-79 0-79Z',
    '#cf8338'
  ) +
  line('M-1-76Q-7-71-7.500-62M1-76Q0-69-1.500-63M3-75.500Q7.500-70 7-62', '#a65a24', 1.3);

// A seat of the stalls from behind, 56 x 66: its top at y = 0.
const SEAT =
  area('M2 66V18Q2 0 28 0Q54 0 54 18V66Z', '#a87a26') +
  area('M4.5 66V18.5Q4.5 2.8 28 2.8Q51.5 2.8 51.5 18.5V66Z', '#e9c25f') +
  area('M7.5 66V20Q7.5 6 28 6Q48.5 6 48.5 20V66Z', '#7d1420') +
  area('M10.5 66V22Q10.5 9 28 9Q45.5 9 45.5 22V66Z', '#a3202e') +
  area('M10.5 40V22Q10.5 9 28 9Q38 9 42 13Q28 12 20 20Q14 28 13.5 44Z', '#cf4450', 0.55) +
  line('M19 24L28 32L37 24M19 42L28 34L37 42M28 34V32', '#7d1420', 1.2, 0.8) +
  area(
    ring(19, 23, 1.5) + ring(37, 23, 1.5) + ring(28, 33, 1.5) + ring(19, 43, 1.5) + ring(37, 43, 1.5),
    '#efcb6e'
  );

// A footlight's gold shell, 30 x 19, its foot in the middle at (0, 0) (its lamp is behind it).
const SHELL =
  area('M-6 0C-16-1-17-13-11-16C-8-19-4-18.5-3-18Q0-20.5 3-18C4-18.5 8-19 11-16C17-13 16-1 6 0Z', '#d8aa48') +
  line('M-3 0L-9.5-14M-1-1L-3-17M1-1L3-17M3 0L9.5-14', '#8a6420', 1.4) +
  line('M-13-12Q-9-17.5-4-17Q0-19.5 4-17Q9-17.5 13-12', '#fff0b8', 1.3) +
  box(-8, -2, 16, 3.5, '#a87a26', 1);

/** A swag of velvet hung between x0 and x1 at height y, `deep` px low in the middle, fringed with gold. */
function swag(x0, x1, y, deep) {
  const [mid, w] = [(x0 + x1) / 2, x1 - x0];
  /** The sweep of one fold: `e` px in from each side, `d` px low in the middle. */
  const curve = (e, d) => `M${fx(x0 + e)} ${fx(y)}Q${fx(mid)} ${fx(y + d * 2)} ${fx(x1 - e)} ${fx(y)}`;
  const tones = ['#7a121d', '#b52a37', '#8f1a26', '#c63945', '#9c1f2b', '#d14c57'];
  const fringe = deep * 0.13;
  return (
    `<path d="${curve(0, deep)}" style="stroke:#a87a26;stroke-width:${fx(fringe)};stroke-linecap:butt"/>` +
    `<path d="${curve(0, deep)}" style="stroke:#f6dc92;stroke-width:${fx(fringe)};stroke-linecap:butt;stroke-dasharray:${fx(fringe * 0.16)} ${fx(fringe * 0.2)}"/>` +
    tones.map((c, i) => area(`${curve(w * 0.028 * i, deep * (0.96 - i * 0.16))}Z`, c)).join('')
  );
}

/** The tail of velvet that hangs between two swags, its middle at x, `w` wide and `h` long, with a tassel in front. */
function jabot(x, y, w, h) {
  /** A point of it: `u` widths from the middle, `v` of the way down. */
  const p = (u, v) => `${fx(x + w * u)} ${fx(y + h * v)}`;
  const hem = `M${p(-0.5, 0.56)}L${p(-0.26, 0.7)}L${p(-0.2, 0.66)}L${p(0, 0.82)}L${p(0.2, 0.66)}L${p(0.26, 0.7)}L${p(0.5, 0.56)}`;
  const tw = w * 0.2;
  return (
    line(hem, '#efcb6e', w * 0.1) +
    area(`${hem}V${fx(y)}H${fx(x - w * 0.5)}Z`, '#a8202e') +
    area(
      `M${p(-0.26, 0)}V${fx(y + h * 0.7)}L${p(-0.2, 0.66)}V${fx(y)}ZM${p(0.26, 0)}V${fx(y + h * 0.7)}L${p(0.2, 0.66)}V${fx(y)}Z`,
      '#5f0c16'
    ) +
    area(
      `M${p(-0.5, 0)}V${fx(y + h * 0.56)}L${p(-0.42, 0.607)}V${fx(y)}ZM${p(-0.06, 0)}V${fx(y + h * 0.77)}L${p(0.04, 0.785)}V${fx(y)}Z`,
      '#d14c57',
      0.65
    ) +
    // the cord, its ball and its skirt
    line(`M${fx(x)} ${fx(y)}V${fx(y + h * 0.74)}`, '#c9973f', w * 0.05) +
    area(
      `M${fx(x - tw * 0.55)} ${fx(y + h * 0.82)}H${fx(x + tw * 0.55)}L${fx(x + tw)} ${fx(y + h * 1.08)}Q${fx(x)} ${fx(y + h * 1.13)} ${fx(x - tw)} ${fx(y + h * 1.08)}Z`,
      '#e9c25f'
    ) +
    line(
      [-0.5, -0.17, 0.17, 0.5]
        .map(
          (u) => `M${fx(x + tw * u * 0.8)} ${fx(y + h * 0.86)}L${fx(x + tw * u * 1.3)} ${fx(y + h * 1.08)}`
        )
        .join(''),
      '#a87a26',
      w * 0.02
    ) +
    oval(x, y + h * 0.79, tw * 0.62, '#f6dc92') +
    box(x - tw * 0.6, y + h * 0.83, tw * 1.2, h * 0.03, '#a87a26')
  );
}

/**
 * Half of the stage curtain, over [x, y, w, h]: `n` folds of red velvet with a
 * gold border near the hem and a fringe along it.
 */
function velvet(r, [x, y, w, h], n) {
  const hem = w * 0.018; // how far each fold's foot dips
  const widths = Array.from({ length: n }, () => between(r, 0.75, 1.3));
  const sum = widths.reduce((a, b) => a + b, 0);
  let [foot, shade] = ['', ''];
  let fold = x;
  for (const u of widths) {
    const fw = (u / sum) * w;
    foot += `Q${fx(fold + fw / 2)} ${fx(y + h + hem * 2)} ${fx(fold + fw)} ${fx(y + h)}`;
    shade += `<path d="M${fx(fold)} ${fx(y)}V${fx(y + h)}Q${fx(fold + fw / 2)} ${fx(y + h + hem * 2)} ${fx(fold + fw)} ${fx(y + h)}V${fx(y)}Z" style="fill:url(#br-fold)"/>`;
    fold += fw;
  }
  const shape = `M${fx(x)} ${fx(y)}V${fx(y + h)}${foot}V${fx(y)}Z`;
  const gold = w * 0.1;
  return (
    area(shape, '#ad1f2d') +
    box(x, y + h - gold * 2.1, w, gold * 0.95, '#c9973f') +
    box(x, y + h - gold * 2.25, w, gold * 0.12, '#f6dc92') +
    box(x, y + h - gold * 1.1, w, gold * 0.12, '#f6dc92') +
    `<path d="M${fx(x + gold * 0.4)} ${fx(y + h - gold * 1.63)}H${fx(x + w)}" style="stroke:#fff0b8;stroke-width:${fx(gold * 0.4)};stroke-linecap:round;stroke-dasharray:0 ${fx(gold * 0.78)}"/>` +
    line(`M${fx(x)} ${fx(y + h)}${foot}`, '#d8aa48', gold * 0.34) +
    shade
  );
}

/** Where the parts of the theater go, in a window of this shape and size. */
function theaterPlan() {
  const { W, H, M, wide } = view();
  const cx = W / 2;
  // the stage's opening leaves room for a column of boxes at each side
  const ow = wide ? Math.min(M * 1.24, W - M * 0.66) : W * 0.66;
  const frame = M * 0.042; // the gold round it, thick
  const stage = H * (wide ? 0.8 : 0.868); // the stage's front edge
  const top = wide ? H * 0.12 : Math.max(M * 0.37, H * 0.19); // the opening's top
  return {
    W,
    H,
    M,
    wide,
    cx,
    ow,
    x0: cx - ow / 2,
    x1: cx + ow / 2,
    frame,
    stage,
    top,
    drop: M * (wide ? 0.15 : 0.14), // how low the swags along the top hang
    hem: stage - M * 0.026, // where the curtain meets the boards
    seats: H * (wide ? 0.905 : 0.948), // the top of the front row
    side: (W - ow) / 2 - frame, // the wall at each side
  };
}

/** The velvet over the stage: both halves of the curtain ([left, right]), and the swags along the top of the opening. */
function theaterVelvet({ x0, x1, cx, ow, top, drop, hem, M }) {
  const r = seeded(17); // (numbers of its own, so the win draws the very same curtain)
  const n = Math.max(6, Math.round(ow / 2 / (M * 0.052)));
  const half = [x0, cx].map((x) => [x, top, ow / 2, hem - top]);
  const count = Math.max(3, Math.round(ow / (M * 0.24)));
  const sw = ow / count;
  let swags =
    box(x0, top, ow, drop * 0.5, '#5f0c16') + box(x0, top + drop * 0.5, ow, drop * 1.1, 'url(#br-foot)');
  for (let i = 0; i < count; i++) swags += swag(x0 + sw * i, x0 + sw * (i + 1), top, drop * 0.82);
  for (let i = 0; i <= count; i++) swags += jabot(x0 + sw * i, top, sw * 0.34, drop);
  swags +=
    box(x0, top - M * 0.002, ow, drop * 0.14, '#a87a26') +
    box(x0, top - M * 0.002, ow, drop * 0.05, '#f6dc92') +
    `<path d="M${fx(x0)} ${fx(top + drop * 0.095)}H${fx(x1)}" style="stroke:#fff0b8;stroke-width:${fx(drop * 0.05)};stroke-linecap:round;stroke-dasharray:0 ${fx(drop * 0.11)}"/>`;
  return { halves: half.map((b) => velvet(r, b, n)), swags };
}

/** The gold round the stage's opening, and the masks over the middle of it. */
function theaterFrame({ x0, x1, top, frame, stage, cx, M }) {
  const q = frame * 1.6; // the round of its corners
  const foot = stage - frame; // (inside the blocks it stands on)
  /** A line all the way round the opening, `d` px out from it. */
  const round = (d) =>
    `M${fx(x0 - d)} ${fx(foot)}V${fx(top - d + q)}Q${fx(x0 - d)} ${fx(top - d)} ${fx(x0 - d + q)} ${fx(top - d)}H${fx(x1 + d - q)}Q${fx(x1 + d)} ${fx(top - d)} ${fx(x1 + d)} ${fx(top - d + q)}V${fx(foot)}`;
  /** One moulding of it, `d` px out and `w` px thick. */
  const rim = (d, w, c, dash = ';stroke-linecap:butt') =>
    `<path d="${round(d)}" style="stroke:${c};stroke-width:${fx(w)}${dash}"/>`;
  return (
    rim(frame * 0.5, frame * 1.25, '#7a5318') +
    rim(frame * 0.5, frame, '#c9973f') +
    rim(frame * 0.16, frame * 0.2, '#8a6420') +
    rim(frame * 0.1, frame * 0.1, '#fbe6a4') +
    rim(frame * 0.9, frame * 0.16, '#fbe6a4') +
    rim(frame * 0.52, frame * 0.4, '#e9c25f') +
    rim(
      frame * 0.52,
      frame * 0.26,
      '#fff3c9',
      `;stroke-linecap:round;stroke-dasharray:0 ${fx(frame * 0.62)}`
    ) +
    [x0 - frame * 0.5, x1 + frame * 0.5]
      .map(
        (x) =>
          box(x - frame * 0.85, stage - frame * 1.5, frame * 1.7, frame * 1.5, '#c9973f', frame * 0.1) +
          box(x - frame * 0.85, stage - frame * 1.5, frame * 1.7, frame * 0.3, '#fbe6a4', frame * 0.1) +
          box(x - frame * 0.55, stage - frame * 1.05, frame * 1.1, frame * 0.8, '#8f1b28', frame * 0.1)
      )
      .join('') +
    put(MASKS, cx, top - frame * 0.5, (M * 0.29) / 150)
  );
}

// A player's stand, a little lamp lighting its music: 27 wide, the foot of the music at (0, 0).
const STAND =
  area('M-13-14L-11-1H11L13-14Z', '#e9cf9a') +
  line('M-9-10.5H9M-8.5-7H8.5M-8-3.5H8M0-13.5V-1', '#8a6a48', 0.9) +
  line('M0 0V16', '#0d0406', 2) +
  line('M-13.5-14.5H13.5', '#0d0406', 1.6) +
  oval(0, -16, 2, '#ffe7a8');

/** The house round the stage: its walls and ceiling, the boxes, the stage's edge and footlights, the pit and the front row. */
function theaterHouse(r, p) {
  const { W, H, M, wide, cx, x0, x1, frame, stage, top, side, hem, seats } = p;
  // damask on the walls
  let motif = '';
  const step = M * 0.075;
  for (let y = 0, j = 0; y < stage + step; y += step * 0.72, j++) {
    for (let x = (cx % step) - (j % 2 ? step / 2 : 0); x < W + step; x += step) {
      if (x > x0 && x < x1 && y > top) continue;
      const q = step * 0.2;
      motif += `M${fx(x)} ${fx(y - q * 1.4)}Q${fx(x + q * 1.1)} ${fx(y - q * 0.2)} ${fx(x)} ${fx(y + q * 1.4)}Q${fx(x - q * 1.1)} ${fx(y - q * 0.2)} ${fx(x)} ${fx(y - q * 1.4)}Z`;
    }
  }
  let back = box(0, 0, W, H, '#66202a') + area(motif, '#8a3440', 0.5);
  // the ceiling: a painted dome the chandelier hangs from
  const [dw, dh] = [M * (wide ? 0.95 : 0.62), wide ? top * 0.62 : top * 0.56];
  back +=
    box(0, 0, W, dh * 0.5, '#4c141c') +
    oval(cx, 0, dw, '#c9973f', dh) +
    oval(cx, 0, dw * 0.975, '#5f1c2c', dh * 0.955) +
    oval(cx, 0, dw * 0.9, '#e9c25f', dh * 0.86) +
    oval(cx, 0, dw * 0.885, '#35203f', dh * 0.835);
  let stars = '';
  for (let i = 0; i < 34; i++) {
    const [t, q] = [r() * Math.PI, Math.sqrt(r()) * 0.8];
    stars += ring(cx + Math.cos(t) * dw * q, Math.sin(t) * dh * q, M * between(r, 0.0015, 0.0034));
  }
  back += area(stars, '#f6dc92', 0.85);
  // the boxes, tier above tier, out to the edges of the window (each a little taller than it's wide: on a
  // wide window they're small enough for the two tiers to stay clear of each other)
  const tiers = wide ? [H * 0.115, H * 0.455] : [];
  const bw = wide ? Math.min(M * 0.36, side * 0.98, (tiers[1] - tiers[0]) / 1.2) : side * 1.5;
  const k = bw / 100;
  if (!wide) for (let y = stage - bw * 1.75; y > top * 0.7; y -= bw * 1.62) tiers.push(y);
  const [lamps, fans] = [[], []];
  let boxes = '';
  const columns = wide ? Math.max(1, Math.round(side / (bw * 1.08))) : 1;
  tiers.forEach((y, j) => {
    // a gold ledge along the wall, under each tier
    for (const [a, w] of [
      [0, x0 - frame],
      [x1 + frame, W - x1 - frame],
    ]) {
      boxes += box(a, y + k * 92, w, k * 7, '#8a6420') + box(a, y + k * 92, w, k * 2.2, '#efcb6e');
    }
    for (let c = 0; c < columns; c++) {
      for (const s of [-1, 1]) {
        const x = wide
          ? cx +
            s *
              (p.ow / 2 +
                frame +
                side * 0.5 * (columns > 1 ? 0 : 1) +
                (columns > 1 ? bw * (0.54 + c * 1.08) : 0))
          : s < 0
            ? side - bw * 0.46
            : W - side + bw * 0.46;
        const who = (j * 2 + (s > 0 ? 1 : 0) + c * 4) % GUESTS.length; // (never the same ones next to each other)
        boxes += put(theaterBox(who, s), x - bw / 2, y, k);
        lamps.push([x, y + k * 86.5]);
        const [, ...fan] = GUESTS[who];
        if (fan.length) {
          const [fanX, fanY] = inBox(s, ...fan);
          fans.push([x + k * (fanX - 50), y + k * fanY, k]);
        }
      }
    }
  });
  // the stage: its boards, and the front of it
  const face = M * 0.05;
  let boards = '';
  for (let i = -16; i <= 16; i++) {
    const x = cx + (i / 16) * (p.ow / 2 + frame);
    boards += `M${fx(cx + (x - cx) * 0.965)} ${fx(hem - M * 0.03)}L${fx(x)} ${fx(stage)}`;
  }
  const [sx, sw] = [x0 - frame * 1.7, p.ow + frame * 3.4];
  const front =
    box(x0 - frame * 0.5, hem - M * 0.03, p.ow + frame, stage - hem + M * 0.03, '#a86a3a') +
    line(boards, '#6b3d1e', M * 0.0025) +
    box(sx, stage, sw, face, '#5a121c') +
    box(sx, stage, sw, face * 0.2, '#efcb6e') +
    box(sx, stage + face * 0.86, sw, face * 0.14, '#a87a26');
  let panels = '';
  const pn = Math.round(sw / (M * 0.16));
  for (let i = 0; i < pn; i++) {
    const w = sw / pn;
    panels += `M${fx(sx + w * (i + 0.12))} ${fx(stage + face * 0.36)}h${fx(w * 0.76)}v${fx(face * 0.34)}h${fx(-w * 0.76)}Z`;
  }
  // the footlights' shells
  const sn = Math.round(p.ow / (M * 0.082));
  let shells = '';
  for (let i = 0; i < sn; i++)
    shells += put(SHELL, x0 + ((i + 0.5) / sn) * p.ow, stage + face * 0.1, (M * 0.052) / 30);
  // the pit: players' stands, their little lamps lighting the music
  const py = stage + face;
  let pit = box(0, py, W, H - py, '#1a070b');
  const stands = [];
  const reach = p.ow / 2 + frame;
  for (const t of [-0.86, -0.62, -0.38, 0.38, 0.62, 0.86])
    stands.push([cx + reach * t, py + (seats - py) * (Math.abs(t) > 0.7 ? 0.55 : 0.8)]);
  const mk = (M * 0.085) / 30;
  pit += stands.map(([x, y]) => put(STAND, x, y, mk)).join('');
  // the front row of the stalls
  const seat = M * (wide ? 0.13 : 0.142);
  const rows = Math.ceil(W / seat / 2 + 0.5);
  let stalls = '';
  for (let i = -rows; i < rows; i++) stalls += put(SEAT, cx + i * seat, seats, (seat * 0.99) / 56);
  return {
    back,
    boxes,
    front: front + area(panels, '#8f1b28') + line(panels, '#c9973f', M * 0.0018),
    shells,
    pit,
    stalls,
    lamps,
    fans,
    stands,
  };
}

// A fan, 24 wide, held at (0, 0); and a spotlight, 34 x 26, its lens at (0, 0), pointing down to the right.
const FAN =
  area('M0 0L-11-5Q-9-14 0-15.5Q9-14 11-5Z', '#a88b62') +
  line('M0 0L-9-6.5M0 0L-5.5-11.5M0 0V-14M0 0L5.5-11.5M0 0L9-6.5', '#6d1621', 0.9) +
  line('M-11-5Q-9-14 0-15.5Q9-14 11-5', '#7a5a28', 1.4);
const SPOTLIGHT =
  line('M-9-9V-22', '#2b2430', 2.6) +
  `<g transform="rotate(38)">${box(-23, -7.5, 20, 15, '#2b2430', 3) + box(-21, -5.5, 16, 3, '#564a60', 1.5) + area('M-4-8.5L2-10.5V10.5L-4 8.5Z', '#3d3344') + oval(2, 0, 2.4, '#fff6da', 9.5)}</g>`;

/**
 * A beam of light from a lamp at (x, y) to a spot at (tx, ty), `q` px round: it swings a little
 * about the lamp. cls: the class that moves it.
 */
function beam(r, x, y, tx, ty, q, secs, cls = 'bv-sway') {
  const d = Math.hypot(tx - x, ty - y);
  const [ux, uy] = [(tx - x) / d, (ty - y) / d];
  const pad = q * 1.3; // the piece holds the whole beam, with the lamp at (0, 0) in it
  const [l, rt] = [Math.max(0, x - tx) + pad, Math.max(0, tx - x) + pad];
  const [up, dn] = [pad * 0.2, ty - y + pad];
  const id = `br-beam${tx > x ? 'l' : 'r'}`;
  const end = [ux * d, uy * d];
  const w = q * 0.96;
  const shape = `M${fx(-uy * q * 0.06)} ${fx(ux * q * 0.06)}L${fx(end[0] - uy * w)} ${fx(end[1] + ux * w)}L${fx(end[0] + uy * w)} ${fx(end[1] - ux * w)}L${fx(uy * q * 0.06)} ${fx(-ux * q * 0.06)}Z`;
  return sprite(
    cls,
    x - l,
    y - up,
    l + rt,
    up + dn,
    `${fx(-l)} ${fx(-up)} ${fx(l + rt)} ${fx(up + dn)}`,
    `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${fx(end[0])}" y2="${fx(end[1])}"><stop offset="0" stop-color="#fff3d0" stop-opacity=".5"/><stop offset=".6" stop-color="#ffe3ac" stop-opacity=".17"/><stop offset="1" stop-color="#ffe3ac" stop-opacity="0"/></linearGradient></defs>` +
      area(shape, `url(#${id})`) +
      oval(end[0], end[1], q, 'url(#br-spot)', q * 0.86),
    {
      'transform-origin': `${fx(l)}px ${fx(up)}px`,
      '--turn': '3deg',
      '--d': `${secs}s`,
      '--delay': `${fx(-r() * secs)}s`,
    }
  );
}

/** A theater before the show, from the stalls: velvet, gold boxes, a chandelier, footlights and two spotlights. */
function theater(r) {
  const p = theaterPlan();
  const { W, H, M, wide, cx, ow, x0, x1, frame, stage, top, hem, seats } = p;
  const house = theaterHouse(r, p);
  const { halves, swags } = theaterVelvet(p);
  const gold = theaterFrame(p);
  // one big chandelier over the arch, or (where that would hide the masks) a
  // smaller one to each side of them: [x of each], px a unit
  const lk = wide ? (M * 0.27) / 200 : Math.min((M * 0.42) / 200, (top - M * 0.105) / 168);
  const apart = Math.max(ow * 0.29, M * 0.265); // (clear of the masks)
  const lustres = wide ? [cx - apart, cx + apart] : [cx];
  const lights = [
    [cx, hem, ow * 0.62, 0.9],
    [cx - ow * 0.3, stage, M * 0.42, 0.7],
    [cx + ow * 0.3, stage, M * 0.42, 0.7],
    ...lustres.map((x) => [x, lk * 90, M * (wide ? 0.5 : 0.72), wide ? 0.75 : 0.9]),
    ...house.lamps.map(([x, y]) => [x, y, M * 0.26, 0.6]),
  ];
  // the lamps' glow, painted once
  const sn = Math.round(ow / (M * 0.082));
  const glows =
    house.lamps.map(([x, y]) => oval(x, y, M * 0.062, 'url(#br-lampglow)')).join('') +
    house.stands
      .map(([x, y]) => oval(x, y - M * 0.045, M * 0.05, 'url(#br-lampglow)', M * 0.05, 0.7))
      .join('') +
    Array.from({ length: sn }, (_, i) =>
      oval(x0 + ((i + 0.5) / sn) * ow, stage - M * 0.022, M * 0.05, 'url(#br-lampglow)', M * 0.05, 0.85)
    ).join('');
  layout.theater = { ...p, lustres, lk, lamps: house.lamps };
  let h =
    defs(PAINT) +
    screen(
      house.back +
        halves.join('') +
        box(x0, top, ow, hem - top, 'url(#br-highshade)') +
        box(x0, hem - M * 0.3, ow, M * 0.3, 'url(#br-footlit)') +
        house.front +
        swags +
        gold +
        house.boxes +
        lustres.map((x) => put(LUSTRE.art, x, 0, lk)).join('') +
        house.pit +
        gloom('br-dim', W, H, '#14040a', 0.72, lights) +
        glows +
        house.shells
    );
  // the spotlights and their beams, dust drifting through the light
  const sy = wide ? H * 0.045 : top * 0.72;
  const lamps = wide ? [x0 - frame * 2.6, x1 + frame * 2.6] : [W * 0.06, W * 0.94];
  const spots = wide
    ? [
        [cx + ow * 0.16, H * 0.6, M * 0.17],
        [cx - ow * 0.22, H * 0.64, M * 0.16],
      ]
    : [
        [cx + W * 0.09, H * 0.7, M * 0.19],
        [cx - W * 0.1, H * 0.52, M * 0.18],
      ];
  spots.forEach(([tx, ty, q], i) => (h += beam(r, lamps[i], sy, tx, ty, q, [9, 11][i])));
  h += lamps
    .map((x, i) =>
      sprite(
        'br-still',
        x - M * 0.045,
        sy - M * 0.045,
        M * 0.09,
        M * 0.09,
        '-26 -26 52 52',
        i ? put(SPOTLIGHT, 0, 0, -1, 1) : SPOTLIGHT
      )
    )
    .join('');
  for (let i = 0; i < 16; i++) {
    const [tx, ty] = spots[i % 2];
    const t = between(r, 0.2, 1);
    const [x, y] = [
      mixAt(lamps[i % 2], tx, t) + M * between(r, -0.1, 0.1) * t,
      mixAt(sy, ty, t) + M * between(r, -0.1, 0.1) * t,
    ];
    const s = Math.max(1.5, M * between(r, 0.003, 0.0075));
    h += el('br-dust', {
      left: `${fx(x)}px`,
      top: `${fx(y)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--dx': `${fx(M * between(r, -0.07, 0.07))}px`,
      '--dy': `${fx(M * between(r, -0.03, 0.09))}px`,
      ...timing(r, 7, 13),
    });
  }
  // the chandelier's light, never quite still, and its crystals catching it
  for (const x of lustres) {
    h += el('br-lustre', {
      left: `${fx(x - lk * 150)}px`,
      top: `${fx(lk * 85 - lk * 130)}px`,
      width: `${fx(lk * 300)}px`,
      height: `${fx(lk * 260)}px`,
      ...timing(r, 4, 6),
    });
    for (let i = 0; i < (wide ? 5 : 9); i++) {
      const [a, b] = pick(r, LUSTRE.lamps);
      const s = lk * between(r, 9, 15);
      h += sprite(
        'bg-twinkle',
        x + lk * a * 0.96 - s / 2,
        lk * (b + 12) - s / 2,
        s,
        s,
        '-10 -10 20 20',
        area('M0-10Q1.2-1.2 10 0Q1.2 1.2 0 10Q-1.2 1.2-10 0Q-1.2-1.2 0-10Z', '#fffdf2'),
        timing(r, 2.5, 5)
      );
    }
  }
  // the footlights' glow on the hem
  h += el('br-footglow', {
    left: `${fx(x0 + frame * 0.35)}px`,
    top: `${fx(stage - M * 0.17)}px`,
    width: `${fx(ow - frame * 0.7)}px`,
    height: `${fx(M * 0.17)}px`,
  });
  // a fan or two going in the boxes
  house.fans.forEach(([x, y, k], i) => {
    h += sprite('bv-sway', x - 13 * k, y - 17 * k, 26 * k, 19 * k, '-13 -17 26 19', FAN, {
      'transform-origin': '50% 90%',
      '--turn': '13deg',
      '--d': `${[0.9, 1.1, 1][i % 3]}s`,
      '--delay': `${fx(-r())}s`,
    });
  });
  // the conductor, his baton keeping time, and his tail too
  const ck = (M * (wide ? 0.225 : 0.215)) / 98;
  const cy = seats + M * (wide ? 0.07 : 0.03); // (his baton clear of the curtain, which opens in the win)
  const man = [cx - 48 * ck, cy - 98 * ck, 104 * ck, 100 * ck, '-48 -98 104 100'];
  /** A part of him that turns about (x, y), `turn` degrees each way in `secs` seconds. */
  const moving = (art, x, y, turn, secs) =>
    sprite('bv-sway', ...man, art, {
      'transform-origin': `${fx((x + 48) * ck)}px ${fx((y + 98) * ck)}px`,
      '--turn': `${turn}deg`,
      '--d': `${secs}s`,
      '--delay': '0s',
    });
  h += moving(LION_TAIL, 12, -6, 7, 1.1) + sprite('br-still', ...man, CONDUCTOR);
  h += moving(BATON_ARM, 16, -43, 9, 1.1) + moving(LION_HEAD, 0, -50, 2.5, 2.2);
  h += strip(house.stalls, seats - 2);
  return h;
}

// A long-stemmed rose, 30 x 74, its bloom at the top, about its middle (0, 0).
const ROSE =
  line('M0-18Q5 6-1 36', '#3f7a3a', 2.6) +
  area('M2-2Q14-10 17-1Q10 7 2-2ZM1 12Q-12 6-15 14Q-8 22 1 12Z', '#4f9447') +
  line('M3-2.5L14-2.5M0 12.5L-12 14.5', '#2f5f2c', 0.9) +
  area('M-8-20Q0-10 8-20L5-14Q0-10-5-14Z', '#3f7a3a') +
  area('M-12-30C-13-38-6-43 0-42C7-43 13-38 12-29C12-21 6-16 0-16C-7-16-12-21-12-30Z', '#a3142a') +
  area('M-12-30C-9-24-4-22 1-23C6-24 9-28 12-32C13-22 7-16 0-16C-7-16-12-21-12-30Z', '#d3263d') +
  area('M-8-34C-8-40-2-42 2-41C8-40 9-34 6-31C3-28-3-28-5-31Z', '#d3263d') +
  line('M-5-35Q-3-39 1-38.5Q5-37.5 3.5-34.5Q1-32.5-1.5-34.5M-11-29Q-4-22 4-25Q9-27 11.5-31', '#7d0c1d', 1.4) +
  line('M-10-25Q-6-19 1-19', '#f0697a', 1.3, 0.7);

// A little ship of the kind that sails across a stage, 92 x 92, its hull's foot in the middle at (0, 0).
const STAGE_SHIP =
  // masts, sails, flags
  line('M-13-24V-82M17-24V-72', '#6b3d1e', 2.8) +
  area('M-33-32Q-24-48-31-72Q-14-78 5-72Q-1-52 6-32Q-14-27-33-32Z', '#fff3d8') +
  area('M-8-74.8Q0-74.5 5-72Q-1-52 6-32Q-2-29.5-9-29Q-2-52-8-74.8Z', '#e0cba2') +
  area('M7-30Q11-46 6-62Q20-68 34-62Q30-46 36-30Q22-26 7-30Z', '#fff3d8') +
  area('M25-64.5Q30-64 34-62Q30-46 36-30Q31-28 25-27.5Q29-46 25-64.5Z', '#e0cba2') +
  area('M-14-63L-11.5-56H-4.5L-10-51.5L-8-44.5L-14-48.5L-20-44.5L-18-51.5L-23.5-56H-16.5Z', '#c8323f') +
  area(
    'M-13-83Q-6-88 0-83T10-84Q4-79 8-76Q1-74-4-77T-13-75ZM17-73Q23-77 28-73T36-74Q31-70 34-67Q28-66 24-68T17-66Z',
    '#efb94a'
  ) +
  // the hull: high at the stern, a gold rail, round windows
  area('M-43-26H33L46-32Q44-10 28 0H-26Q-40-8-43-26Z', '#8a4a26') +
  area('M-43-26H33L46-32L44.5-24H-42.5Z', '#efb94a') +
  area('M-40.5-14Q-6-6 41-14Q36-5 28 0H-26Q-36-5-40.5-14Z', '#5f2f17') +
  area(
    ring(-24, -18, 2.6) +
      ring(-11, -17.2, 2.6) +
      ring(2, -17, 2.6) +
      ring(15, -17.3, 2.6) +
      ring(28, -18.5, 2.6),
    '#ffe7a0'
  ) +
  line('M44-31L60-40M17-68L58-39M-13-78L17-68', '#6b3d1e', 1.2);

// The moon that hangs over it, asleep, 60 across its middle at (0, 0).
const STAGE_MOON =
  area(
    'M12-28C-10-34-31-18-31 2C-31 22-12 34 10 29C-4 22-10 12-6 3Q-3-2 3-1Q-1-6-2-10C0-18 5-24 12-28Z',
    '#f6cf62'
  ) +
  area('M12-28C-10-34-31-18-31 2C-31 22-12 34 10 29C-14 27-26 14-24-2C-23-14-10-26 12-28Z', '#fff0b0') +
  line('M-17-6Q-13-2-8.5-5.5M-14 11Q-10 14-6.5 11', '#9a6a1c', 1.9) +
  oval(-19, 6, 3, '#eda04a', 2.2, 0.8);

/** A row of painted wooden waves for the stage's sea: `w` wide and `h` tall, each wave `q` px long. */
function boardWaves(w, q, h, colour, crest) {
  const n = Math.ceil(w / q) + 2;
  let [d, foam] = [`M${fx(-q)} ${fx(h)}V${fx(q * 0.34)}`, ''];
  for (let i = -1; i < n; i++) {
    const x = i * q;
    // each rises, curls over and drops
    const top = `C${fx(x + q * 0.28)} ${fx(q * 0.34)} ${fx(x + q * 0.38)} ${fx(-q * 0.02)} ${fx(x + q * 0.74)} ${fx(q * 0.02)}C${fx(x + q * 0.62)} ${fx(q * 0.1)} ${fx(x + q * 0.7)} ${fx(q * 0.34)} ${fx(x + q)} ${fx(q * 0.34)}`;
    d += top;
    foam += `M${fx(x)} ${fx(q * 0.34)}${top}`;
  }
  return area(`${d}V${fx(h)}Z`, colour) + line(foam, crest, q * 0.055);
}

/** A rose petal for a `cluster`: an oval of red, lying one way or the other. */
const petal = (r) =>
  `radial-gradient(${pick(r, ['50% 28%', '30% 50%', '46% 38%'])} at 50% 50%, ${pick(r, ['#ff7f8f', '#ea4a60', '#c92742'])} 88%, transparent)`;

/** The win: the curtain sweeps open on a painted sea, the lights blaze and roses rain onto the stage. */
function theaterWin(r, W, H) {
  const p = layout.theater;
  if (!p) return '';
  const { M, wide, cx, ow, x0, top, hem, stage, lustres, lk, frame, lamps } = p;
  const { halves, swags } = theaterVelvet(p);
  const [w, h] = [ow, hem - top];
  // ---------- the set, behind the curtain ----------
  /**
   * One of the set's pieces: at (x, y) in the opening, `pw` x `ph` px, drawn (`g`) in screen
   * pixels. cls and vars: how it moves.
   */
  const piece = (cls, x, y, pw, ph, g, vars) => sprite(cls, x, y, pw, ph, `0 0 ${fx(pw)} ${fx(ph)}`, g, vars);
  let set = '';
  // where the moon goes (beside the win card, on a wide screen), and how big
  const mq = (M * (wide ? 0.18 : 0.17)) / 60;
  const mx = wide ? w * 0.82 : w * 0.27;
  const my = p.drop + mq * (wide ? 44 : 40);
  // stars on strings (they hang still: the moon does the swinging)
  const strings = Math.max(8, Math.round(w / (M * 0.085)));
  let [cords, stars] = ['', ''];
  for (let i = 0; i < strings; i++) {
    const [x, y] = [
      (w * (i + 0.5 + between(r, -0.25, 0.25))) / strings,
      p.drop + (wide ? H * 0.32 : H * 0.42) * between(r, 0.04, 0.9),
    ];
    const q = M * between(r, 0.014, 0.026);
    if (Math.hypot(x - mx, y - my) < mq * 46) continue; // (that would be on the moon)
    cords += `M${fx(x)} 0V${fx(y - q)}`;
    for (let v = 0; v < 10; v++)
      stars += `${v ? 'L' : 'M'}${go(x, y, v * 36, v % 2 ? q * 0.45 : q)
        .map(fx)
        .join(' ')}`;
    stars += 'Z';
  }
  const low = p.drop + (wide ? H * 0.32 : H * 0.42) + M * 0.03;
  set += piece('br-still', 0, 0, w, low, line(cords, '#c8d4f4', 0.8, 0.6) + area(stars, '#ffd866'));
  set += el(
    'bv-sway',
    {
      left: `${fx(mx - mq * 34)}px`,
      top: '0px',
      width: `${fx(mq * 68)}px`,
      height: `${fx(my + mq * 34)}px`,
      'transform-origin': '50% 0',
      '--turn': '2.4deg',
      '--d': '1.9s',
    },
    `<svg viewBox="0 0 68 ${fx(my / mq + 34)}" style="width:100%;height:100%">${line(`M24 0V${fx(my / mq - 26)}M42 0V${fx(my / mq - 28)}`, '#c8d4f4', 0.8, 0.7)}${put(STAGE_MOON, 34, my / mq, 1)}</svg>`
  );
  // the sea, a row of boards behind another, rocking to and fro, and the ship between them
  const q = M * (wide ? 0.13 : 0.115);
  /** One row of waves, its crests `up` px above the stage, its boards going down to `to` px above it (behind the next row). */
  const row = (up, to, colour, crest, dx, secs) =>
    piece(
      'br-wave',
      -q * 0.9,
      h - up,
      w + q * 1.8,
      up - to,
      boardWaves(w + q * 1.8, q, up - to, colour, crest),
      {
        '--dx': `${fx(dx * q)}px`,
        '--dy': `${fx(q * 0.1)}px`,
        '--d': `${secs}s`,
      }
    );
  const sk = (M * (wide ? 0.23 : 0.25)) / 92;
  const shipX = wide ? w * 0.1 + sk * 50 : w * 0.42;
  set += row(M * 0.2, M * 0.06, '#2f6ea8', '#a9d4ee', 0.5, 1.5);
  set += el(
    'br-sail',
    {
      left: `${fx(shipX - sk * 50)}px`,
      top: `${fx(h - M * 0.125 - sk * 92)}px`,
      width: `${fx(sk * 112)}px`,
      height: `${fx(sk * 96)}px`,
      '--dx': `${fx(w * (wide ? 0.05 : 0.16))}px`,
    },
    sprite('bv-sway', 0, 0, sk * 112, sk * 96, '-50 -92 112 96', STAGE_SHIP, {
      'transform-origin': '45% 94%',
      '--turn': '5deg',
      '--d': '1.05s',
    })
  );
  set +=
    row(M * 0.14, 0, '#2a86b4', '#d2eefa', -0.5, 1.3) +
    row(M * 0.075, -q * 0.4, '#35a3bd', '#ffffff', 0.45, 1.1);
  // ---------- the curtain, sweeping open ----------
  halves.forEach((g, i) => {
    const hw = ow / 2;
    set += sprite(
      `br-curtain${i ? ' br-right' : ''}`,
      i * hw,
      0,
      hw,
      h,
      `${fx(x0 + i * hw)} ${fx(top)} ${fx(hw)} ${fx(h)}`,
      g +
        box(x0 + i * hw, top, hw, h, 'url(#br-highshade)') +
        box(x0 + i * hw, hem - M * 0.3, hw, M * 0.3, 'url(#br-footlit)')
    );
  });
  // the swags, the masks and the chandeliers go back in front of it all
  const deep = p.drop * 1.15;
  set += sprite('br-still', 0, 0, w, deep, `${fx(x0)} ${fx(top)} ${fx(w)} ${fx(deep)}`, swags);
  let out = el(
    'br-set',
    {
      left: `${fx(x0)}px`,
      top: `${fx(top)}px`,
      width: `${fx(w)}px`,
      height: `${fx(h)}px`,
      'border-radius': `${fx(frame * 1.05)}px ${fx(frame * 1.05)}px 0 0`, // (as the gold round it is)
    },
    set
  );
  const [a, b] = [M * 0.15, M * 0.09];
  out += sprite(
    'br-still',
    cx - a,
    top - frame * 0.5 - b,
    a * 2,
    b * 2,
    `${fx(-a)} ${fx(-b)} ${fx(a * 2)} ${fx(b * 2)}`,
    put(MASKS, 0, 0, (M * 0.29) / 150)
  );
  if (wide)
    for (const x of lustres)
      out += sprite('br-still', x - lk * 100, 0, lk * 200, lk * 170, '-100 0 200 170', LUSTRE.art);
  // ---------- the lights blaze ----------
  for (const x of lustres)
    out += el('br-blaze', {
      left: `${fx(x - lk * 210)}px`,
      top: `${fx(-lk * 130)}px`,
      width: `${fx(lk * 420)}px`,
      height: `${fx(lk * 420)}px`,
    });
  out += el('br-footflare', {
    left: `${fx(x0 - M * 0.05)}px`,
    top: `${fx(stage - M * 0.3)}px`,
    width: `${fx(ow + M * 0.1)}px`,
    height: `${fx(M * 0.32)}px`,
  });
  lamps.forEach(([x, y], i) => {
    if (x < -M * 0.05 || x > W + M * 0.05) return;
    out += el('br-lampflare', {
      left: `${fx(x - M * 0.11)}px`,
      top: `${fx(y - M * 0.11)}px`,
      width: `${fx(M * 0.22)}px`,
      height: `${fx(M * 0.22)}px`,
      '--t': `${fx(0.25 + (i % 5) * 0.12)}s`,
    });
  });
  // ---------- roses: some fall from above, some are thrown from the boxes ----------
  const n = 14;
  for (let i = 0; i < n; i++) {
    const thrown = i % 2;
    const s = (M * between(r, 0.085, 0.11)) / 74;
    // (each lands on its own part of the stage's edge)
    const to = [
      x0 + ow * (0.04 + (0.92 * (((i * 5) % n) + r() * 0.7)) / n),
      between(r, hem - M * 0.012, stage + M * 0.004),
    ];
    const side = i % 4 === 1 ? 0 : 1;
    const from = thrown
      ? [
          side ? W - Math.max(0, p.side) * between(r, 0.2, 0.7) : Math.max(0, p.side) * between(r, 0.2, 0.7),
          H * between(r, 0.3, 0.55),
        ]
      : [to[0] + M * between(r, -0.12, 0.12), -M * 0.12];
    out += sprite('br-rose', from[0] - 20 * s, from[1] - 40 * s, 40 * s, 80 * s, '-20 -42 40 80', ROSE, {
      '--dx': `${fx(to[0] - from[0])}px`,
      '--dy': `${fx(to[1] - from[1])}px`,
      '--up': `${fx(thrown ? -M * between(r, 0.12, 0.22) : 0)}px`,
      '--a': deg(between(r, -60, 60)),
      '--b': deg(pick(r, [-1, 1]) * between(r, 430, 470)),
      '--t': `${fx(0.75 + i * 0.15)}s`,
    });
  }
  // petals after them, a few at a time (big loose sheets of them were slow to draw)
  for (let i = 0; i < 7; i++) {
    const bits = [];
    const [pw, ph] = [M * 0.3, M * 0.26];
    for (let j = 0; j < 6; j++)
      bits.push([
        pw * between(r, -0.5, 0.5),
        ph * between(r, -0.5, 0.5),
        M * between(r, 0.014, 0.028),
        petal(r),
      ]);
    out += cluster('br-petals', (W * (((i * 3) % 7) + 0.5 + between(r, -0.3, 0.3))) / 7, -ph * 0.6, bits, {
      '--dy': `${fx(H * between(r, 0.72, 0.96))}px`,
      '--dx': `${fx(M * between(r, -0.14, 0.14))}px`,
      '--t': `${fx(0.6 + i * 0.28)}s`,
    });
  }
  return out;
}

// ======================================================================
// Potion Shop
// ======================================================================

// The potions' colours: [the liquid, its deep end, its pale shine, the same as r, g, b for its glow].
const BREWS = [
  ['#5fe08a', '#1c8a55', '#d3ffdf', '95, 224, 138'], // 0 green
  ['#f07be0', '#a02f94', '#ffdcf9', '240, 123, 224'], // 1 orchid
  ['#ffb84a', '#c4661a', '#fff0c9', '255, 184, 74'], // 2 amber
  ['#59b8ff', '#1f63b8', '#d9f0ff', '89, 184, 255'], // 3 blue
  ['#ff6f66', '#b3262f', '#ffdcd6', '255, 111, 102'], // 4 red
  ['#a98bff', '#5a3cc4', '#e9e1ff', '169, 139, 255'], // 5 violet
  ['#4fe0d0', '#16877f', '#d3fffa', '79, 224, 208'], // 6 sea green
  ['#f9e65c', '#c4921a', '#fffbd2', '249, 230, 92'], // 7 lemon
  ['#b9ec4e', '#5c8f1c', '#f0ffd0', '185, 236, 78'], // 8 lime
  ['#e6ecff', '#93a5dc', '#ffffff', '214, 225, 255'], // 9 moonlight
  ['#4d62e6', '#161a5c', '#c3ceff', '104, 124, 245'], // 10 the night sky
];

// Potions in two layers: [the colour on top, the one it lies on] (places in BREWS).
const LAYERS = [
  [7, 4],
  [3, 1],
  [6, 5],
  [1, 2],
  [8, 3],
  [9, 5],
];

// The potions' gradients, for a bottle of any size: each colour half full
// (br-brew0...) and nearly full (br-full0...), the ones in two layers
// (br-layer0...), with a hard edge at the liquid's surface; and each colour's
// glow (br-glow0...).
const POTION_PAINT = (() => {
  /** Clear glass, then the potion's `colours` from its surface, `up` of the way up the bottle: [how far down it, colour] each. */
  const filled = (id, up, colours) => {
    const at = 1 - up;
    return lin(id, [
      [0, '#eafff8', 0.34],
      [at, '#eafff8', 0.16],
      ...colours.map(([t, colour]) => [+(at + up * t).toFixed(3), colour]),
    ]);
  };
  return (
    BREWS.map(([mid, deep, pale], i) => {
      const plain = [
        [0, pale],
        [0.09, mid],
        [1, deep],
      ];
      const glow = [
        [0, mid, 0.75],
        [0.4, mid, 0.28],
        [1, mid, 0],
      ];
      return (
        filled(`br-brew${i}`, 0.45, plain) + filled(`br-full${i}`, 0.65, plain) + rad(`br-glow${i}`, glow)
      );
    }).join('') +
    LAYERS.map(([a, b], i) => {
      const [[top, , pale], [low, deep]] = [BREWS[a], BREWS[b]];
      return filled(`br-layer${i}`, 0.65, [
        [0, pale],
        [0.08, top],
        [0.4, top],
        [0.6, low],
        [1, deep],
      ]);
    }).join('')
  );
})();

// Everything that can stand on the shop's shelves is marked where it begins and
// where it ends: look for "begins:" to go from one to the next. A potion is put
// together (by `potion`) from its bottle (BOTTLES), its colour (BREWS, and the
// gradients above), what's in it (INSIDE), its label (LABELS) and its stopper
// (STOPPERS): POTIONS says which go together. The other things are in CURIOS.

// What's in some of the potions, about (0, 0) and some 16 across.
const INSIDE = {
  // ---- begins: little stars ----
  // (for the night sky)
  stars: area(
    [
      [-6, -5, 3.2],
      [5, -8, 2.4],
      [8, 2, 3],
      [-1, 1, 2],
      [-9, 5, 2.2],
      [3, 7, 2.4],
    ]
      .map(([x, y, q]) => {
        const s = q * 0.24;
        return `M${x} ${fx(y - q)}L${fx(x + s)} ${fx(y - s)}L${fx(x + q)} ${y}L${fx(x + s)} ${fx(y + s)}L${x} ${fx(y + q)}L${fx(x - s)} ${fx(y + s)}L${fx(x - q)} ${y}L${fx(x - s)} ${fx(y - s)}Z`;
      })
      .join(''),
    '#fff6c9'
  ),
  // ---- ends: little stars ----

  // ---- begins: swirl ----
  swirl: line('M-9 4C-10-7 8-9 8 0C8 7-4 6-3 0C-2.5-3 2-3 2 0', '#ffffff', 1.8, 0.75),
  // ---- ends: swirl ----

  // ---- begins: eyes ----
  eyes:
    area(ring(-4.5, 2, 5) + ring(5.5, -2.5, 4.4), '#fffaf0') +
    area(ring(-3.6, 1.4, 2.7), '#3f8f5a') +
    area(ring(4.6, -2, 2.4), '#b0532c') +
    area(ring(-3.3, 1.2, 1.3) + ring(4.4, -1.8, 1.1), '#14181c'),
  // ---- ends: eyes ----

  // ---- begins: sprig of leaves ----
  leaf:
    line('M0 8C-1 2 1-4 0-10', '#1f5f36', 1.4) +
    area(
      'M0-1C-6-1-9-4-9-8C-4-8 0-6 0-1ZM0 4C6 4 9 1 9-3C4-3 0-1 0 4ZM0-8C-3-9-4-12-2-15C1-13 2-11 0-8Z',
      '#2c7a45'
    ),
  // ---- ends: sprig of leaves ----

  // ---- begins: lightning bolt ----
  bolt: area('M2.5-11L-7 1H-1L-4 10L7-3H1L6-11Z', '#fff6b0'),
  // ---- ends: lightning bolt ----

  // ---- begins: flame ----
  flame:
    area('M0-14C1-8 9-5 8 3C7 9-7 9-8 3C-8.5-1-5-3-5-7C-2-6-1-10 0-14Z', '#ff8a3a') +
    area('M0-6C1-3 5-1 4.5 3.5C4 7-4 7-4.5 3.5C-5 0-1-2 0-6Z', '#ffe38a'),
  // ---- ends: flame ----

  // ---- begins: toadstools ----
  toadstools:
    area('M-6 9L-5 0H-1L0 9ZM3 9L4 3H7L8 9Z', '#fbeed2') +
    area('M-11 1C-10-9 4-9 5 1Q-3 4-11 1ZM0 4C1-3 11-3 12 4Q6 6 0 4Z', '#e2486f') +
    area(ring(-6, -3, 1.4) + ring(-1, -4, 1.5) + ring(5, 1.5, 1.1) + ring(8.5, 2, 1), '#fff3e6'),
  // ---- ends: toadstools ----

  // ---- begins: pearls ----
  pearls:
    area(
      ring(-7, 5, 3) + ring(0, 6, 3.2) + ring(7, 5, 2.8) + ring(-3.5, 1, 2.8) + ring(4, 1, 2.6),
      '#fff4f8'
    ) +
    area(ring(-8, 4, 1) + ring(-1, 5, 1) + ring(6, 4, 0.9) + ring(-4.5, 0, 0.9) + ring(3, 0, 0.8), '#e8b8d8'),
  // ---- ends: pearls ----

  // ---- begins: fireflies ----
  fireflies:
    area(
      ring(-7, -8, 4.5) + ring(6, -3, 5) + ring(-4, 4, 4.5) + ring(3, -14, 4) + ring(9, 7, 4),
      '#fff27a',
      0.3
    ) +
    area(
      ring(-7, -8, 1.8) + ring(6, -3, 2) + ring(-4, 4, 1.8) + ring(3, -14, 1.6) + ring(9, 7, 1.6),
      '#fffbd2'
    ),
  // ---- ends: fireflies ----
};

// The pictures on the labels, about (0, 0) and some 9 across.
const LABELS = {
  // ---- begins: pictures for labels ----
  words: line('M-5-2H5M-5 2H3', '#8a6a48', 1.2),
  moon: area('M1.5-4.5A4.6 4.6 0 1 0 4.4 2.4A3.8 3.8 0 0 1 1.5-4.5Z', '#5d4a9c'),
  star: area('M0-5L1.4-1.6L5-1.4L2.3 1L3.1 4.5L0 2.6L-3.1 4.5L-2.3 1L-5-1.4L-1.4-1.6Z', '#b0532c'),
  drop: area('M0-5C2-2 4 0 4 2A4 3.4 0 0 1-4 2C-4 0-2-2 0-5Z', '#a02f4a'),
  leaf: area('M-4.5 3.5C-5-3 0-5 5-4C5 2 1 5-4.5 3.5Z', '#3c7a48') + line('M-5 4.5L2-2', '#f3e6c4', 0.9),
  skull:
    area('M-4-1C-4-6 4-6 4-1C4 1 3 1.6 2.4 2V4.5H-2.4V2C-3 1.6-4 1-4-1Z', '#4a3a4c') +
    area(ring(-1.7, -1.2, 1.1) + ring(1.7, -1.2, 1.1), '#f3e6c4'),
  // ---- ends: pictures for labels ----
};

// What closes the bottles, each standing on the middle of a mouth 9 wide.
const STOPPERS = {
  // ---- begins: cork ----
  cork: area('M-4.5 0L-5.3-6.5H5.3L4.5 0Z', '#b98a55') + line('M-3.5-4.5H3', '#e3bd8a', 1),
  // ---- ends: cork ----

  // ---- begins: red wax ----
  // (dripped over a cork)
  wax:
    area(
      'M-5.8-6Q-5-9 0-9Q5-9 5.8-6V1Q5.6 5 4 4.6Q3 4 3 1.5Q2 1 1.5 2Q1.4 7-.4 7Q-2 7-2-.5Q-3 0-3.4 3Q-5.6 4-5.8 0Z',
      '#c4323f'
    ) + line('M-3-7Q0-8 2.5-7', '#ff9a94', 1.3),
  // ---- ends: red wax ----

  // ---- begins: glass ball ----
  ball:
    area('M-3 0L-2-4H2L3 0Z', '#d9efff', 0.85) +
    oval(0, -8, 5.4, '#8fc6ff', 5.4, 0.85) +
    oval(-1.8, -9.8, 1.6, '#ffffff'),
  // ---- ends: glass ball ----

  // ---- begins: cut glass ----
  // (coming to a point)
  spire:
    area('M-3 0L-2-3H2L3 0Z', '#e9ddff', 0.85) +
    area('M0-19C-3-13-5.4-10-5.4-7Q-5-3 0-2.6Q5-3 5.4-7C5.4-10 3-13 0-19Z', '#c9b3ff', 0.9) +
    line('M-2.4-6Q-2.4-10 0-14', '#ffffff', 1.3),
  // ---- ends: cut glass ----

  // ---- begins: gold stopper ----
  gold:
    box(-5.8, -5.5, 11.6, 5.5, '#d9a441', 1) +
    area('M-4.4-5.5Q0-11 4.4-5.5Z', '#efcb6e') +
    oval(0, -10, 2.1, '#efcb6e') +
    line('M-3-4.5V-1M0-4.5V-1M3-4.5V-1', '#8a6420', 1),
  // ---- ends: gold stopper ----
};

// The bottles, each standing on (0, 0): its outline (`d`), how wide it is (`w`),
// its mouth (how high it is, half its width, and how far off the middle, if it
// is) and the light on its shoulder (`shine`). Some also have: the middle of
// what's in them (`mid`; else [0, -13]), bubbles of their own (`fizz`; '' for
// none), a label (its middle, width and height), and more on the glass (`more`)
// or behind it (`back`).
const BOTTLES = {
  // ---- begins: round flask ----
  flask: {
    d: 'M-5-49H5V-36C16-32 20-24 20-17C20-6 12 0 0 0C-12 0-20-6-20-17C-20-24-16-32-5-36Z',
    w: 40,
    mouth: [49, 4.5],
    shine: 'M-12-25Q-16-18-13-10',
    mid: [1, -15],
  },
  // ---- ends: round flask ----

  // ---- begins: cone flask ----
  cone: {
    d: 'M-5-51H5V-35L19-6Q20 0 14 0H-14Q-20 0-19-6L-5-35Z',
    w: 40,
    mouth: [51, 4.5],
    shine: 'M-8-26L-14-12',
    mid: [0, -11],
    more: line('M12-8H16M9.5-14H13M7.5-20H10.5', '#ffffff', 1, 0.7),
  },
  // ---- ends: cone flask ----

  // ---- begins: tall bottle ----
  // (with a label)
  tall: {
    d: 'M-5-58H5V-48Q9-45 9-38V-4Q9 0 5 0H-5Q-9 0-9-4V-38Q-9-45-5-48Z',
    w: 20,
    mouth: [58, 4.5],
    shine: 'M-5.5-42V-32',
    label: [0, -22, 18, 14],
  },
  // ---- ends: tall bottle ----

  // ---- begins: decanter ----
  // (cut like a jewel)
  decanter: {
    d: 'M-5-45H5V-38L16-31V-3Q16 0 13 0H-13Q-16 0-16-3V-31L-5-38Z',
    w: 32,
    mouth: [45, 4.5],
    shine: 'M-12-27V-8',
    more: line('M-16-31H16M-6-31V0M6-31V0', '#ffffff', 0.9, 0.45),
  },
  // ---- ends: decanter ----

  // ---- begins: heart ----
  // (on a little foot)
  heart: {
    d: 'M-4-50H4V-41C9-46 21-43 21-31C21-18 8-10 1-3H9V0H-9V-3H-1C-8-10-21-18-21-31C-21-43-9-46-4-41Z',
    w: 42,
    mouth: [50, 3.8],
    shine: 'M-15-36Q-18-29-12-21',
    mid: [0, -23],
    fizz: ring(-3, -14, 1.5) + ring(4, -18, 1.3) + ring(0, -20, 1),
  },
  // ---- ends: heart ----

  // ---- begins: gourd ----
  // (one ball on another)
  gourd: {
    d: 'M-4-58H4V-50C11-47 12-38 7-33C17-30 20-22 19-15C18-5 11 0 0 0C-11 0-18-5-19-15C-20-22-17-30-7-33C-12-38-11-47-4-50Z',
    w: 38,
    mouth: [58, 3.8],
    shine: 'M-12-25Q-16-18-13-10',
    more: line('M-7-33Q0-31 7-33', '#f3e6c4', 2.2),
  },
  // ---- ends: gourd ----

  // ---- begins: drop ----
  // (with a long neck)
  drop: {
    d: 'M-4-59H4C4-44 17-30 17-16C17-5 9 0 0 0C-9 0-17-5-17-16C-17-30-4-44-4-59Z',
    w: 34,
    mouth: [59, 3.8],
    shine: 'M-11-25Q-15-18-12-10',
  },
  // ---- ends: drop ----

  // ---- begins: star ----
  star: {
    d: `M-4.5-54H4.5V-38Q6-34 9.5-32.5L22-30.5Q26-29.5 23.5-26.5L15-17.5Q13.5-15.5 14-13L16.5-3Q17 1.5 12.5-.5L2.5-5.5Q0-6.8-2.5-5.5L-12.5-.5Q-17 1.5-16.5-3L-14-13Q-13.5-15.5-15-17.5L-23.5-26.5Q-26-29.5-22-30.5L-9.5-32.5Q-6-34-4.5-38Z`,
    w: 48,
    mouth: [54, 4.5],
    shine: 'M-17-27L-10-19',
    mid: [0, -18],
    fizz: ring(-3, -12, 1.6) + ring(4, -17, 1.3) + ring(-1, -20, 1) + ring(9, -8, 1.2),
  },
  // ---- ends: star ----

  // ---- begins: crescent moon ----
  // (on a foot)
  moon: {
    d: 'M-7.5-55H1V-45.6Q6-45.6 11-42Q14-40 10.5-39.2C1-37-4-30-3.4-23C-2.6-14 6-9 15-10.5Q19-11 16-8C12.5-4.5 8-3 4-2.4V0H-14V-2.6C-21-7-25-15-24.4-24C-23.8-33-17-41-7.5-44Z',
    w: 42,
    mouth: [55, 4.2, -3.2],
    shine: 'M-19-30Q-21-23-18-15',
    mid: [-10, -17],
    fizz: ring(-13, -10, 1.6) + ring(-8, -15, 1.2) + ring(-15, -18, 1) + ring(0, -7, 1.2),
  },
  // ---- ends: crescent moon ----

  // ---- begins: ring ----
  // (with a hole to see the wall through)
  hoop: {
    d: `M-4.5-54H4.5V-42.6C15-40.6 21.5-32 21.5-22.5C21.5-12.5 15-4.6 6-2V0H-6V-2C-15-4.6-21.5-12.5-21.5-22.5C-21.5-32-15-40.6-4.5-42.6Z${ring(0, -22.5, 8.4)}`,
    w: 43,
    mouth: [54, 4.5],
    shine: 'M-14.5-32Q-18.5-24-15-15',
    mid: [0, -22],
    fizz: ring(-12, -13, 1.6) + ring(12, -15, 1.4) + ring(2, -8, 1.4) + ring(-6, -8, 1) + ring(15, -21, 1),
  },
  // ---- ends: ring ----

  // ---- begins: skull ----
  skull: {
    d: 'M-4.5-52H4.5V-45C15-44 20-37 20-28C20-21 17.5-18 14-16V-5Q14 0 9 0H-9Q-14 0-14-5V-16C-17.5-18-20-21-20-28C-20-37-15-44-4.5-45Z',
    w: 40,
    mouth: [52, 4.5],
    shine: 'M-12.5-38Q-16.5-34-16-28',
    fizz: '',
    more:
      area(
        'M-13-25C-13-32-3-32-3-25C-3-19-13-19-13-25ZM13-25C13-32 3-32 3-25C3-19 13-19 13-25ZM0-18L-3-13H3Z',
        '#0d1a1f',
        0.72
      ) + line('M-6.5-8V-1M0-8V-1M6.5-8V-1', '#0d1a1f', 1.6, 0.6),
  },
  // ---- ends: skull ----

  // ---- begins: gem ----
  gem: {
    d: 'M-4.5-54H4.5V-45L15-38L21-24L9 0H-9L-21-24L-15-38L-4.5-45Z',
    w: 42,
    mouth: [54, 4.5],
    shine: 'M-14-33L-17-25',
    fizz: ring(-2, -9, 1.5) + ring(3, -14, 1.2) + ring(-3, -18, 1),
    more: line('M-21-24H21M-15-38L-8-24L-3 0M15-38L8-24L3 0M-8-24L0-41L8-24', '#ffffff', 1, 0.5),
  },
  // ---- ends: gem ----

  // ---- begins: perfume bottle ----
  // (all curves, with gold round its neck)
  genie: {
    d: 'M-3.5-62H3.5V-49C4-42 7-40 11-35C19-26 18-13 7-7C4-5 5-3 10-1.5V0H-10V-1.5C-5-3-4-5-7-7C-18-13-19-26-11-35C-7-40-4-42-3.5-49Z',
    w: 36,
    mouth: [62, 3.5],
    shine: 'M-9-30Q-14-23-10-15',
    mid: [0, -21],
    fizz: ring(-4, -14, 1.5) + ring(4, -18, 1.2) + ring(0, -22, 1),
    more: line('M-4.6-54H4.6M-5-48.5H5', '#e0b552', 2.2) + line('M-10-1H10', '#e0b552', 2.4),
  },
  // ---- ends: perfume bottle ----

  // ---- begins: twisted pillar ----
  twist: {
    d: 'M-4.5-60H4.5V-52C12-51 14-45 10-41C16-39 17-31 12.5-28C18-25 18.5-17 14-13.5C19-9 16 0 8 0H-8C-16 0-19-9-14-13.5C-18.5-17-18-25-12.5-28C-17-31-16-39-10-41C-14-45-12-51-4.5-52Z',
    w: 34,
    mouth: [60, 4.5],
    shine: 'M-9-37Q-12-34-10-31M-11-24Q-14-20-11.5-16.5',
    more: line('M-10-41Q2-42 12.5-28M-12.5-28Q3-29 14-13.5M-14-13.5Q-2-14 7-1', '#ffffff', 1.6, 0.6),
  },
  // ---- ends: twisted pillar ----

  // ---- begins: jug ----
  // (with a loop to carry it by)
  jug: {
    d: 'M-5-49H5V-43C10-41 21-37 22-25V-5Q22 0 17 0H-17Q-22 0-22-5V-25C-21-37-10-41-5-43Z',
    w: 44,
    mouth: [49, 4.5],
    shine: 'M-14-33Q-17-30-17-24',
    label: [0, -16, 24, 17],
    fizz: ring(-17, -8, 1.6) + ring(16, -12, 1.4) + ring(17, -20, 1) + ring(-16, -18, 1),
    back: line('M6.5-46.5C14-51 21-44.5 14.8-40.6', '#eafff8', 3, 0.6),
  },
  // ---- ends: jug ----

  // ---- begins: little ball ----
  // (its name on a string)
  ball: {
    d: 'M-4-33H4V-25C10-23 14-18 14-13C14-4 8 0 0 0C-8 0-14-4-14-13C-14-18-10-23-4-25Z',
    w: 29,
    mouth: [33, 4],
    shine: 'M-8-18Q-10.5-13-8-8',
    fizz: ring(-3, -6, 1.5) + ring(3, -10, 1.2) + ring(6, -5, 1),
    more:
      line('M-4.4-28H4.4', '#e3c48c', 1.6) +
      line('M4-28Q9-29 10-24', '#e3c48c', 1) +
      area('M6.5-24L10-26L13.5-24V-14H6.5Z', '#f3e6c4') +
      line('M8.5-20.5H11.5M8.5-17.5H11.5', '#8a6a48', 1),
  },
  // ---- ends: little ball ----

  // ---- begins: little square bottle ----
  square: {
    d: 'M-4.5-31H4.5V-26H9Q13-26 13-22V-3Q13 0 10 0H-10Q-13 0-13-3V-22Q-13-26-9-26H-4.5Z',
    w: 26,
    mouth: [31, 4.5],
    shine: 'M-9.5-22V-19',
    label: [0, -10.5, 19, 13],
    fizz: '',
  },
  // ---- ends: little square bottle ----

  // ---- begins: jar ----
  // (for pickled things: a cloth is tied over its mouth, see `cloth`)
  jar: {
    d: 'M-15-32H15V-28Q20-26 20-21V-5Q20 0 15 0H-15Q-20 0-20-5V-21Q-20-26-15-28Z',
    w: 42,
    shine: 'M-16-19V-8',
    mid: [0, -11],
    fizz: ring(-12, -5, 1.4) + ring(13, -8, 1.3) + ring(9, -15, 1),
  },
  // ---- ends: jar ----

  // ---- begins: flask in a basket ----
  basket: {
    d: 'M-5-52H5V-39C15-36 20-28 20-19C20-7 12 0 0 0C-12 0-20-7-20-19C-20-28-15-36-5-39Z',
    w: 40,
    mouth: [52, 4.5],
    shine: 'M-11-31Q-14-28-15-24',
    fizz: '',
    more:
      area('M-20-17Q0-12 20-17C20-6 12 0 0 0C-12 0-20-6-20-17Z', '#c08d4d') +
      line('M-19-12Q0-7 19-12M-15-6Q0-2 15-6', '#8f6330', 1.4) +
      line('M-14-15L-10-2M-7-14L-5-1M0-13.5V0M7-14L5-1M14-15L10-2', '#e2b878', 1.5) +
      line('M-20-17Q0-12 20-17', '#e2b878', 2.6),
  },
  // ---- ends: flask in a basket ----
  // (these two have drawings of their own: tubes() and sand())
  tubes: { w: 54 },
  sand: { w: 35 },

  // ---- begins: dropper bottle ----
  // (brown glass, with a rubber bulb to squeeze)
  dropper: {
    d: 'M-6-33H6V-30Q12-28 12-22V-3Q12 0 9 0H-9Q-12 0-12-3V-22Q-12-28-6-30Z',
    w: 26,
    shine: 'M-8.5-25V-22',
    label: [0, -11, 21, 13],
    fizz: '',
    more:
      box(-7, -39, 14, 7, '#2b2f3a', 1.5) +
      area('M-4.5-39C-7-51 7-51 4.5-39Z', '#d1465c') +
      line('M-2.4-42Q-2.6-46-.6-47', '#ffb3b8', 1.4),
  },
  // ---- ends: dropper bottle ----
};

// ---- begins: cloth over a jar ----
/** The cloth over a jar's mouth, tied with string, in the colour given. */
const cloth = (colour) =>
  area(
    'M-16.5-29Q-19-24-22-22Q-18-19-14-22Q-10-18.5-5-22Q0-18.5 5-22Q10-18.5 14-22Q18-19 22-22Q19-24 16.5-29Q17-37 0-37Q-17-37-16.5-29Z',
    colour
  ) +
  area(
    ring(-9, -33, 1.4) +
      ring(0, -34, 1.4) +
      ring(9, -33, 1.4) +
      ring(-14, -24.5, 1.3) +
      ring(-5, -25, 1.3) +
      ring(5, -25, 1.3) +
      ring(14, -24.5, 1.3),
    '#ffffff',
    0.7
  ) +
  line('M-16.5-29Q0-26 16.5-29', '#f3e6c4', 1.8);
// ---- ends: cloth over a jar ----

// ---- begins: rack of test tubes ----
/** A rack of test tubes: a potion in each, of these four colours. */
const tubes = (colours) =>
  box(-25, -36, 3.4, 34, '#7a5236') +
  box(21.6, -36, 3.4, 34, '#7a5236') +
  colours
    .map((c, i) => {
      const x = -16.5 + i * 11;
      const y = -[24, 16, 27, 20][i];
      const tube = 'V-7Q4.2-3 0-3Q-4.2-3-4.2-7Z';
      return put(
        area(`M-4.2-42H4.2${tube}`, '#eafff8', 0.22) +
          area(`M-4.2 ${y}H4.2${tube}`, BREWS[c][0]) +
          line(`M-3.6 ${y}H3.6`, BREWS[c][2], 1.5) +
          `<path d="M-4.2-42H4.2${tube}" style="stroke:#eafff8;stroke-opacity:.6;stroke-width:1.1"/>` +
          line('M-2-39V-9', '#ffffff', 1.3, 0.6) +
          area('M-3.6-42L-4.4-47.5H4.4L3.6-42Z', '#b98a55'),
        x,
        0,
        1
      );
    })
    .join('') +
  box(-26, -35.5, 52, 4.6, '#a8764c', 1) +
  box(-26, -35.5, 52, 1.5, '#d3a273', 0.7) +
  box(-27, -5.5, 54, 5.5, '#a8764c', 1) +
  box(-27, -5.5, 54, 1.7, '#d3a273', 0.8);
// ---- ends: rack of test tubes ----

// ---- begins: jar of coloured sand ----
/** A jar of coloured sand in waves, of these colours from the top down. */
const sand = (colours) => {
  const step = 32 / colours.length;
  return (
    area('M-15-40H15V-4Q15 0 11 0H-11Q-15 0-15-4Z', '#eafff8', 0.22) +
    colours
      .map((c, i) => {
        const y = fx(-32 + i * step);
        const lift = i % 2 ? 2.6 : -2.6;
        return area(`M-15 ${y}Q-7.5 ${fx(y + lift)} 0 ${y}T15 ${y}V-4Q15 0 11 0H-11Q-15 0-15-4Z`, c);
      })
      .join('') +
    `<path d="M-15-40H15V-4Q15 0 11 0H-11Q-15 0-15-4Z" style="stroke:#eafff8;stroke-opacity:.6;stroke-width:1.2"/>` +
    line('M-11-35V-8', '#ffffff', 2.2, 0.6) +
    box(-17.5, -44, 35, 5, '#d9a441', 1.5) +
    box(-17.5, -44, 35, 1.8, '#f6dc92', 1) +
    oval(0, -46.5, 3.4, '#efcb6e')
  );
};
// ---- ends: jar of coloured sand ----

// Every potion the shop sells. No two on its shelves are the same, until nearly
// all of them have been put up. Each is [its bottle, its colour (a place in
// BREWS), how full it is, and what's special about it]:
//  - how full: 'brew' is half, 'full' nearly to the neck, 'layer' the same in two
//    layers (its colour is a place in LAYERS), and '' has no potion in it
//  - special: what's in it (`inside`, from INSIDE), its stopper (from STOPPERS;
//    else a cork), its label's picture (from LABELS), the cloth over a jar
//    (`tied`), and the colours of test tubes and sand
const POTIONS = [
  // one of every bottle...
  ['flask', 3, 'full', { inside: 'bolt' }], // blue, a lightning bolt in it
  ['star', 7, 'full'], // lemon
  ['tall', 1, 'full', { stopper: 'wax' }], // orchid, sealed with red wax
  ['cone', 0, 'brew'], // green, half full
  ['skull', 5, 'full', { stopper: 'gold' }], // violet, a gold stopper
  ['dropper', 2, 'full', { label: 'leaf' }], // amber, a leaf on its label
  ['jar', 8, 'full', { inside: 'eyes', tied: '#c4465a' }], // lime, eyes in it, a red cloth over it
  ['moon', 10, 'full', { inside: 'stars', stopper: 'ball' }], // night blue, stars in it
  ['ball', 4, 'full'], // red
  ['tubes', 6, '', { colours: [4, 7, 3, 1] }], // red, lemon, blue and orchid
  ['genie', 1, 'full', { stopper: 'spire' }], // orchid, a cut glass stopper
  ['heart', 4, 'full'], // red
  ['twist', 4, 'layer'], // lime over blue
  ['sand', 2, '', { colours: ['#f58be0', '#f7e45e', '#5fc8d8', '#8f6bff', '#ff8a6a'] }], // pink, yellow, blue, violet and orange sand
  ['hoop', 6, 'full'], // sea green
  ['square', 5, 'full', { label: 'star' }], // violet, a star on its label
  ['gourd', 0, 'full'], // green
  ['jug', 2, 'brew', { label: 'moon' }], // amber, half full, a moon on its label
  ['decanter', 9, 'full', { inside: 'pearls', stopper: 'gold' }], // moonlight, pearls in it
  ['gem', 3, 'full'], // blue
  ['basket', 4, 'full'], // red
  ['drop', 5, 'full', { inside: 'swirl' }], // violet, a swirl in it
  // ...and more to fill them with
  ['tall', 6, 'brew', { label: 'moon' }], // sea green, half full, a moon on its label
  ['flask', 2, '', { inside: 'flame' }], // no potion: a flame
  ['cone', 1, 'layer'], // blue over orchid
  ['ball', 8, 'brew'], // lime, half full
  ['star', 1, 'full', { stopper: 'ball' }], // orchid, a glass stopper
  ['jar', 7, '', { inside: 'fireflies', tied: '#4a78c4' }], // no potion: fireflies, a blue cloth over it
  ['square', 4, 'full', { label: 'skull' }], // red, a skull on its label
  ['flask', 10, 'full', { inside: 'stars', stopper: 'ball' }], // night blue, stars in it
  ['drop', 0, 'full', { inside: 'leaf' }], // green, a sprig of leaves in it
  ['dropper', 8, 'full', { label: 'skull' }], // lime, a skull on its label
  ['heart', 3, 'layer'], // orchid over amber
  ['tubes', 0, '', { colours: [0, 5, 9, 2] }], // green, violet, moonlight and amber
  ['skull', 6, 'full'], // sea green
  ['tall', 4, 'brew', { label: 'drop' }], // red, half full, a drop on its label
  ['gem', 8, 'full', { stopper: 'gold' }], // lime, a gold stopper
  ['genie', 2, 'layer', { stopper: 'gold' }], // sea green over violet
  ['hoop', 7, 'full', { stopper: 'gold' }], // lemon, a gold stopper
  ['square', 1, 'brew', { label: 'drop' }], // orchid, half full, a drop on its label
  ['jug', 3, 'full', { label: 'star' }], // blue, a star on its label
  ['twist', 5, 'layer', { stopper: 'spire' }], // moonlight over violet
  ['jar', 4, 'full', { inside: 'toadstools', tied: '#5a9a62' }], // red, toadstools in it, a green cloth over it
  ['basket', 0, 'full'], // green
  ['moon', 2, 'full'], // amber
  ['ball', 5, 'full'], // violet
  ['decanter', 1, 'full'], // orchid
  ['gourd', 0, 'layer', { stopper: 'wax' }], // lemon over red
  ['tall', 9, 'full', { stopper: 'ball', label: 'star' }], // moonlight, a star on its label
  ['flask', 0, 'brew'], // green, half full
];

/** The colour a potion (a row of POTIONS) glows, as a place in BREWS: a layered one's is the one on top. */
const glowOf = ([, brew, fill]) => (fill === 'layer' ? LAYERS[brew][0] : brew);

/** A potion (a row of POTIONS), standing on (0, 0). */
function potion(it) {
  const [kind, brew, fill, { inside, stopper = 'cork', label = 'words', tied, colours } = {}] = it;
  if (kind === 'tubes') return tubes(colours);
  if (kind === 'sand') return sand(colours);
  const b = BOTTLES[kind];
  // (the glass; the hoop's is cut out in the middle)
  const glass = (paint) => `<path fill-rule="evenodd" d="${b.d}" style="${paint}"/>`;
  let out = b.back || '';
  out += glass(fill ? `fill:url(#br-${fill}${brew})` : 'fill:#eafff8;fill-opacity:.2');
  if (inside) out += put(INSIDE[inside], ...(b.mid || [0, -13]), 1);
  out += b.more || '';
  // its bubbles (they'd be in the way of most things that are in one), the
  // glass's edge, a label, and the light on its shoulder
  const fizz =
    b.fizz ?? (inside ? '' : ring(-4, -9, 1.7) + ring(3, -14, 1.2) + ring(-1, -18, 1) + ring(5, -6, 1.3));
  if (fill) out += area(fizz, BREWS[glowOf(it)][2], 0.75);
  out += glass('stroke:#eafff8;stroke-opacity:.55;stroke-width:1.2');
  if (b.label) {
    const [x, y, w, h] = b.label;
    out += box(x - w / 2, y - h / 2, w, h, '#f3e6c4', 1) + put(LABELS[label], x, y, 1);
  }
  out += line(b.shine, '#ffffff', 2.2, 0.8);
  if (tied) out += cloth(tied);
  if (!b.mouth) return out;
  // the lip, and what closes it
  const [top, half, x = 0] = b.mouth;
  return (
    out +
    box(x - half - 2, -top - 1, half * 2 + 4, 3.5, '#eafff8', 1.5, 0.7) +
    put(STOPPERS[stopper], x, -top, half / 4.5)
  );
}

// The other things on the shop's shelves, each standing on (0, 0): [drawing, how wide it is].
const CURIOS = {
  // ---- begins: pile of books ----
  books: [
    area('M-22-7H20V0H-22Z', '#7a3a5e') +
      area('M-19-14H22V-7H-19Z', '#2f6f6a') +
      area('M-21-20H17V-14H-21Z', '#b0803a') +
      area('M16-6H20V-1H16ZM18-13H22V-8H18ZM13-19H17V-15H13Z', '#f3e6c4') +
      line('M-17-3.5H8M-14-10.5H10M-16-17H6', '#ffffff', 1, 0.35),
    46,
  ],
  // ---- ends: pile of books ----

  // ---- begins: hourglass ----
  hourglass: [
    area(
      'M-10-34H10C10-24 3-20 3-17C3-14 10-10 10 0H-10C-10-10-3-14-3-17C-3-20-10-24-10-34Z',
      '#eafff8',
      0.28
    ) +
      area(
        'M-7.5-27H7.5C6-22 1.5-19.5 1-17H-1C-1.5-19.5-6-22-7.5-27ZM-9-2C-8-7 0-10 0-10C0-10 8-7 9-2Z',
        '#ffcf6a'
      ) +
      box(-13, -37, 26, 4, '#8a5a6c', 1) +
      box(-13, -3, 26, 4, '#8a5a6c', 1) +
      line('M-11.5-34V-2M11.5-34V-2', '#5d3a49', 1.8),
    28,
  ],
  // ---- ends: hourglass ----

  // ---- begins: toadstools in a pot ----
  mushrooms: [
    area('M-14-12H14L11 0H-11Z', '#a8603f') +
      area('M-16-15H16V-11H-16Z', '#c67a52') +
      area('M-7-14C-6-22-7-26-7-29H0C0-24 0-20 1-14ZM5-14C6-18 5-22 5-24H10C10-20 10-18 11-14Z', '#f3e6c4') +
      area('M-17-27C-16-40 8-41 10-27Q-3-23-17-27ZM0-22C1-31 16-31 17-22Q8-19 0-22Z', '#d9476a') +
      area(ring(-9, -31, 1.8) + ring(-2, -34, 1.9) + ring(4, -29.5, 1.5) + ring(8, -25.5, 1.2), '#fff3e6'),
    36,
  ],
  // ---- ends: toadstools in a pot ----

  // ---- begins: inkpot and quill ----
  inkpot: [
    area('M-16-14H4L6-3Q6 0 3 0H-15Q-18 0-18-3Z', '#2c3a5c') +
      area('M-12-18H0V-14H-12Z', '#46587f') +
      area('M-4-16C2-34 12-46 18-50C20-38 12-24-1-15Z', '#e9f3ee') +
      line('M-4-15C2-30 10-42 17-49M3-29L11-31M7-36L15-39M1-24L7-25', '#9fb8ae', 1) +
      line('M-14-10V-4', '#ffffff', 1.5, 0.3),
    38,
  ],
  // ---- ends: inkpot and quill ----

  // ---- begins: crystals ----
  crystals: [
    area('M-14 0L-17-14L-11-22L-5-15V0Z', '#a98bff') +
      area('M-11-22L-5-15V0H-10Z', '#7a59e0') +
      area('M-7 0L-6-28L1-40L8-29L8 0Z', '#cbb8ff') +
      area('M1-40L8-29V0H2Z', '#8f70f0') +
      area('M6 0L9-15L15-20L19-12L16 0Z', '#a98bff') +
      area('M15-20L19-12L16 0H12Z', '#6d4bd6') +
      line('M-3-6V-26L0-33M-13.5-4L-14.5-13', '#ffffff', 1.3, 0.7),
    38,
  ],
  // ---- ends: crystals ----

  // ---- begins: pestle and mortar ----
  mortar: [
    area('M-15-20H15C15-8 9-3 7-3L9 0H-9L-7-3C-9-3-15-8-15-20Z', '#8a9a96') +
      area('M3-20H15C15-8 9-3 7-3L9 0H2C6-6 5-12 3-20Z', '#5f6f6b') +
      oval(0, -20, 16, '#c0cfca', 3.6) +
      oval(0, -20, 12.5, '#3f7d4a', 2.5) +
      line('M4-20L15-36', '#c0cfca', 5) +
      line('M15-36L16-37.5', '#eef6f2', 6),
    34,
  ],
  // ---- ends: pestle and mortar ----

  // ---- begins: fern under a glass bell ----
  bell: [
    // a glass bell with a fern under it
    area('M-15-4C-17-30-12-42 0-42C12-42 17-30 15-4Z', '#eafff8', 0.18) +
      line('M0-4C-1-16 1-26 3-32M0-10Q-8-14-10-22M0-15Q7-18 9-26M1-22Q-5-25-6-31', '#5fc072', 2) +
      `<path d="M-15-4C-17-30-12-42 0-42C12-42 17-30 15-4Z" style="stroke:#eafff8;stroke-opacity:.6;stroke-width:1.2"/>` +
      oval(0, -44, 2.5, '#eafff8', 2.5, 0.8) +
      line('M-10-12Q-12-28-6-36', '#ffffff', 1.8, 0.7) +
      area('M-18-4H18V0H-18Z', '#8a5a6c'),
    38,
  ],
  // ---- ends: fern under a glass bell ----
};

// The cauldron: 200 wide, its rim's middle at (0, 0), standing on y = 160. The brew's on a layer above.
const CAULDRON =
  // feet, and the rings at its sides
  area('M-58 118L-72 160H-58L-40 132ZM58 118L72 160H58L40 132ZM-9 140H9L7 162H-7Z', '#14161c') +
  line('M-86 28C-108 30-110 58-92 60M86 28C108 30 110 58 92 60', '#14161c', 9) +
  line('M-87 26.5C-105 29-107 54-92 57M87 26.5C105 29 107 54 92 57', '#5d6573', 2.5) +
  // the belly
  area('M-80 4C-104 38-102 102-62 134Q-34 150 0 150Q34 150 62 134C102 102 104 38 80 4Z', '#262a33') +
  area('M-80 4C-104 38-102 102-62 134Q-34 150 0 150Q34 150 62 134C102 102 104 38 80 4Z', 'url(#br-iron)') +
  // a moon and stars cast on it
  area('M10 46C-12 44-26 58-26 76C-26 94-12 108 10 106C-4 100-10 88-10 76C-10 64-4 52 10 46Z', '#4b5361') +
  line('M10 46C-12 44-26 58-26 76C-26 94-12 108 10 106', '#79839a', 1.6, 0.7) +
  area(
    'M20 64L23 72L31 72L25 77L27 85L20 80L13 85L15 77L9 72L17 72ZM-50 56L-48 61L-43 61L-47 64L-45.5 69L-50 66L-54.5 69L-53 64L-57 61L-52 61ZM52 88L54 93L59 93L55 96L56.5 101L52 98L47.5 101L49 96L45 93L50 93Z',
    '#5d6779'
  ) +
  // light from the brew on its shoulders, and from the fire under it
  line('M-82 18C-94 38-95 62-90 84', '#7dffb0', 3, 0.5) +
  line('M82 18C94 38 95 62 90 84', '#7dffb0', 3, 0.35) +
  line('M-54 137Q-30 148 0 148Q30 148 54 137', '#b9a2ff', 3.5, 0.6) +
  // the rim
  oval(0, 0, 88, '#14161c', 19) +
  oval(0, -2, 87, '#4b5361', 18) +
  oval(0, -2.5, 80, '#0d0f13', 14.5);

// The brew in it: a glowing pool with a swirl.
const BREW =
  oval(0, 0, 78, 'url(#br-pool-green)', 13) +
  line('M-52-1Q-30-8 0-7.5T46-1Q30 6 2 5.5T-32 1Q-18-4 2-3.5T20 0', '#e6ffee', 2, 0.65);

// The cauldron's near lip, in front of whatever comes out of it.
const CAULDRON_LIP =
  area('M-87-2A87 18 0 0 0 87-2L80-2.5A80 14.5 0 0 1-80-2.5Z', '#4b5361') +
  line('M-81-1A81 15 0 0 0 81-1', '#a3b0c4', 1.6, 0.8);

// The shop's raven, 60 x 62, standing on (0, 0): its body, and its head (which turns by itself, about its neck).
const RAVEN =
  line('M-3-10V0M6-10V0M-3 0L-8 1.5M-3 0L-4 2M-3 0L.5 1.5M6 0L2.5 1.5M6 0L6 2M6 0L10.5 1.5', '#8a7a4a', 2.2) +
  area('M-26-2L-12-26C-8-40 6-46 14-40C22-34 20-16 8-9C-2-4-12-10-16-8Z', '#1c2430') +
  area('M-26-2L-12-26C-8-36 2-38 6-30C8-20-2-12-16-8Z', '#2f3d54') +
  line('M-20-8L-8-24M-14-9L0-24M-6-10L4-20', '#4a5f80', 1.6);
const RAVEN_HEAD =
  area('M6-38C2-50 12-60 22-56C30-53 30-42 24-37C18-32 9-32 6-38Z', '#232d3c') +
  area('M27-51L42-45L27-43Q29-47 27-51Z', '#c9a24a') +
  line('M28-46.5L41-45', '#7a5a20', 1) +
  oval(20, -49, 3, '#ffd76a') +
  oval(20.6, -49, 1.6, '#120c04') +
  line('M10-54Q15-58 21-56.5', '#4a5f80', 1.5);
const RAVEN_WINK = oval(20, -49, 3.3, '#2f3d54') + line('M17-48.5Q20-47 23-48.5', '#0f141c', 1);

// The shop's round window over the town at night, 120 across with its middle at (0, 0): moon, stars, crooked roofs.
const ROSE_GLASS = [
  ['#4fe0d0', 0],
  ['#f07be0', 1],
  ['#ffb84a', 2],
]
  .map(([c, i]) => {
    let d = '';
    for (let j = i; j < 24; j += 3) {
      const [a0, a1] = [j * 15 + 1.2, j * 15 + 13.8];
      /** The point `q` out from the middle, at `t` degrees. */
      const p = (t, q) => go(0, 0, t, q).map(fx).join(' ');
      d += `M${p(a0, 42)}L${p(a0, 50)}A50 50 0 0 1 ${p(a1, 50)}L${p(a1, 42)}A42 42 0 0 0 ${p(a0, 42)}Z`;
    }
    return area(d, c, 0.55);
  })
  .join('');
const TOWN =
  oval(0, 0, 51, 'url(#br-dusk)') +
  area(
    ring(-30, -14, 0.9) +
      ring(-22, -30, 1.1) +
      ring(-8, -36, 0.8) +
      ring(30, -22, 0.9) +
      ring(-36, 2, 0.8) +
      ring(-14, -12, 0.7) +
      ring(36, -6, 1) +
      ring(-4, 6, 0.7),
    '#fff6dc'
  ) +
  oval(12, -12, 26, 'url(#br-moonlight)') +
  oval(12, -12, 14, '#fff3cf') +
  area(ring(7, -15, 2.6) + ring(16, -6, 2) + ring(17, -17, 1.5) + ring(10, -5, 1.2), '#ecd9a4');
const ROOFS =
  area(
    'M-39.6 14V9L-34-4L-29 9V16L-24 12L-17 20V8L-10-12L-3 8V22L4 16L13 24V14L22 2L31 14V20L36 14L39 15.6A42 42 0 0 1-39.6 14Z',
    '#15193a'
  ) +
  area(
    'M-36 11H-32V16H-36ZM-12 12H-8V17H-12ZM-12 22H-8V27H-12ZM20 18H24V23H20ZM2 26H6V30H2ZM26 27H30V31H26ZM-26 23H-22V27H-26Z',
    '#ffcf6a'
  );
const ROUND_FRAME =
  ROSE_GLASS +
  line(ring(0, 0, 42) + 'M0-50V50M-50 0H50', '#2a1a28', 2.2) +
  line(ring(0, 0, 53), '#3c222f', 12) +
  line(ring(0, 0, 53), '#7d4d62', 8.5) +
  line(ring(0, 0, 56), '#a86f86', 1.6) +
  line(ring(0, 0, 49.5), '#3c222f', 1.4) +
  // ivy that has grown in round it
  line('M-58 22C-66 0-58-32-34-48C-22-57-8-60 6-57M52-28C62-12 62 10 54 26', '#2f6b4a', 2.4) +
  area(
    [
      [-60, 12, 20],
      [-61, -4, -30],
      [-57, -20, 15],
      [-47, -36, 40],
      [-34, -49, 0],
      [-20, -56, 60],
      [-6, -59, 20],
      [6, -57, 80],
      [55, -22, 10],
      [59, -8, -20],
      [59, 8, 15],
      [55, 22, -10],
    ]
      .map(([x, y, a]) => {
        /** A point of the leaf, turned with it. */
        const p = (u, v) => {
          const [c, d] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
          return `${fx(x + u * c - v * d)} ${fx(y + u * d + v * c)}`;
        };
        return `M${p(0, -6.5)}Q${p(1.6, -2.6)} ${p(5.4, -3.6)}Q${p(4.4, 1.6)} ${p(0, 5)}Q${p(-4.4, 1.6)} ${p(-5.4, -3.6)}Q${p(-1.6, -2.6)} ${p(0, -6.5)}Z`;
      })
      .join(''),
    '#4f9e68'
  );

// The shop's furniture. A chest of little drawers, 108 x 92, standing on y = 0.
const DRAWERS = (() => {
  let [fronts, shade, knobs, tags] = ['', '', '', ''];
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++) {
      const [x, y] = [-48 + i * 24.5, -80 + j * 18.5];
      fronts += `M${x} ${y}h22.5v16h-22.5Z`;
      shade += `M${x} ${y + 13.5}h22.5v2.5h-22.5Z`;
      knobs += ring(x + 11.25, y + 11, 1.9);
      tags += `M${x + 6} ${y + 3}h10.5v4.5h-10.5Z`;
    }
  return (
    area('M-50-4H-42V0H-50ZM42-4H50V0H42Z', '#3c222f') +
    box(-52, -84, 104, 81, '#4e2d3d') +
    area(fronts, '#7d4d62') +
    area(shade, '#5d3749') +
    area(tags, '#efe2c0') +
    area(knobs, '#e0b552') +
    box(-56, -90, 112, 7, '#94607a', 1.5) +
    box(-56, -90, 112, 2.2, '#c08aa3', 1)
  );
})();
// A still on a table, 130 x 124, standing on y = 0: a flask over a spirit lamp, its spout dripping into a bottle.
const STILL =
  // the table
  area('M-56-46H-47L-50 0H-57ZM47-46H56L57 0H50Z', '#5d3749') +
  box(-50, -24, 100, 5, '#4e2d3d') +
  box(-64, -52, 128, 8, '#7d4d62', 1.5) +
  box(-64, -52, 128, 2.4, '#b17d96', 1) +
  // the lamp and the stand
  area('M-36-52H-18L-20-61Q-27-65-34-61Z', '#c9973f') +
  area('M-29-66H-25V-60H-29Z', '#8a6420') +
  line('M-50-52V-104M-50-84H-40', '#59636c', 2.4) +
  line('M-41-84H-13', '#8c98a1', 2.6) +
  // the flask, its long spout, the little bottle under it
  put(
    area(BOTTLES.flask.d, 'url(#br-full1)') +
      `<path d="${BOTTLES.flask.d}" style="stroke:#eafff8;stroke-opacity:.6;stroke-width:1.2"/>` +
      line('M-12-25Q-16-18-13-10', '#ffffff', 2.2, 0.8),
    -27,
    -84,
    0.9
  ) +
  line('M-27-128Q-27-138-16-137Q16-134 32-98L33-90', '#eafff8', 5.5, 0.35) +
  line('M-27-128Q-27-138-16-137Q16-134 32-98L33-90', '#f7a8ec', 2, 0.7) +
  put(
    area(BOTTLES.decanter.d, 'url(#br-brew1)') +
      `<path d="${BOTTLES.decanter.d}" style="stroke:#eafff8;stroke-opacity:.6;stroke-width:1.2"/>`,
    33,
    -52,
    0.72
  );

// A crystal ball on its stand, 40 x 46, standing on (0, 0).
const ORB =
  area('M-13 0L-9-8H9L13 0Z', '#c9973f') +
  area('M-12-9Q0-3 12-9L9-5H-9Z', '#efcb6e') +
  oval(0, -25, 18, '#5a3cc4') +
  oval(0, -25, 18, 'url(#br-glow5)', 18) +
  line('M-11-20Q-6-32 4-28Q12-24 5-18Q-2-14-5-20Q-6-25 0-25', '#e9e1ff', 2, 0.75) +
  oval(-6, -33, 5, '#ffffff', 3, 0.7);

// A little round table with the crystal ball on it, 76 x 104, standing on y = 0.
const ORB_TABLE =
  area('M-4-46H4L6-6H-6Z', '#5d3749') +
  area('M-24 0Q-22-8-4-10H4Q22-8 24 0H16Q12-5 0-5Q-12-5-16 0Z', '#4e2d3d') +
  oval(0, -46, 36, '#4e2d3d', 7) +
  oval(0, -49, 36, '#94607a', 7) +
  // a cloth over it, stars along its hem
  area('M-30-52Q0-58 30-52L33-34L24-39L16-31L8-38L0-29L-8-38L-16-31L-24-39L-33-34Z', '#3d3a86') +
  line('M-33-34L-24-39L-16-31L-8-38L0-29L8-38L16-31L24-39L33-34', '#efcb6e', 1.6) +
  area(ring(-20, -45, 1.3) + ring(-7, -43, 1.3) + ring(8, -44, 1.3) + ring(21, -45, 1.3), '#efcb6e') +
  put(ORB, 0, -53, 1);

// A chart of the moon on old parchment, 84 x 108, hung by its top edge at y = 0.
const MOON_CHART =
  line('M-30 2L0-10L30 2', '#c9ab72', 1.2) +
  area(
    'M-38 2H38Q36 30 39 54Q36 80 38 104Q20 101 0 104Q-20 107-38 103Q-36 80-39 54Q-36 28-38 2Z',
    '#e3cd98'
  ) +
  area(
    'M-38 2H38L37.5 9H-37.5ZM-38 103Q-20 107 0 104Q20 101 38 104L37.3 97Q20 95 0 98Q-20 100-37.3 97Z',
    '#c4a468'
  ) +
  box(-42, -2, 84, 6, '#7d4d62', 3) +
  line(ring(0, 48, 28) + ring(0, 48, 19), '#8a5f3a', 1.2) +
  line('M0 48L0 20M0 48L24.2 34M0 48L24.2 62M0 48L0 76M0 48L-24.2 62M0 48L-24.2 34', '#8a5f3a', 0.7, 0.7) +
  oval(0, 48, 8, '#c98a3a') +
  area(
    ring(0, 24, 4) +
      ring(20.8, 36, 4) +
      ring(20.8, 60, 4) +
      ring(0, 72, 4) +
      ring(-20.8, 60, 4) +
      ring(-20.8, 36, 4),
    '#3d3a5c'
  ) +
  area(
    'M20.8 32A4 4 0 0 1 20.8 40ZM20.8 56A4 4 0 0 0 20.8 64A2 4 0 0 0 20.8 56ZM-20.8 32A4 4 0 0 0-20.8 40ZM-20.8 56A4 4 0 0 1-20.8 64A2 4 0 0 1-20.8 56Z',
    '#f6ead0'
  ) +
  oval(0, 72, 4, '#f6ead0') +
  line('M-26 86H26M-20 91H20', '#8a5f3a', 1.2, 0.7);

// A broom, 40 x 118, standing on y = 0 and leaning to the right.
const BROOM =
  line('M-10-30L16-116', '#8a5a6c', 4) +
  line('M-9-32L15.5-114', '#b98aa0', 1.2) +
  area('M-15-36L-4-32.5L4 0Q-14 4-30-6Z', '#c9973f') +
  line('M-13-32L-24-4M-10-31L-15-1M-7-30L-6 0M-5-30L1-1', '#8a6420', 1.2) +
  line('M-15.5-33L-4-29.5M-16.5-28L-3.5-24', '#7a3a5e', 2.4);

// A tub of toadstools that shine, 64 x 60, standing on y = 0.
const TUB =
  area('M-26-26H26L21 0H-21Z', '#5d3749') +
  line('M-12-26L-10 0M0-26V0M12-26L10 0', '#45283a', 1.3) +
  area('M-27.5-29H27.5L26.5-23H-26.5ZM-23-9H23L22-4H-22Z', '#8c98a1') +
  area(
    'M-16-28C-15-38-17-42-17-46H-9C-9-42-9-38-7-28ZM-1-28C0-40-1-46-2-52H7C7-46 7-40 9-28ZM15-28C16-34 15-38 14-41H21C21-38 21-34 23-28Z',
    '#d3fffa'
  ) +
  area(
    'M-28-44C-27-60 0-61 2-44Q-13-39-28-44ZM-15-50C-13-68 18-69 20-50Q2-45-15-50ZM6-39C7-51 28-52 30-39Q18-35 6-39Z',
    '#35b8ab'
  ) +
  area(
    'M-28-44C-27-60 0-61 2-44Q-6-54-15-54Q-24-53-28-44ZM-15-50C-13-68 18-69 20-50Q12-61 2-61Q-9-60-15-50ZM6-39C7-51 28-52 30-39Q24-46 18-46Q10-45 6-39Z',
    '#7cf0e2'
  ) +
  area(
    ring(-18, -49, 2) +
      ring(-9, -51, 1.7) +
      ring(-5, -56, 2.3) +
      ring(6, -57, 2) +
      ring(13, -52, 1.7) +
      ring(14, -43, 1.5) +
      ring(21, -43, 1.7),
    '#eafffc'
  );

// Hung from the shop's beam: lavender, a string of toadstools, a brass moon with stars.
const HANGINGS = {
  herbs: LARDER.herbs,
  lavender:
    line('M0 0V9', '#c9ab72', 1.8) +
    line('M0 9L-8 26M0 9L-4 29M0 9L0 30M0 9L4 29M0 9L8 26', '#5f8a5a', 1.3) +
    line('M-8 26L-13 40M-4 29L-7 45M0 30V48M4 29L7 45M8 26L13 40', '#9b7be8', 4.2) +
    line('M-9 29L-12.5 39M-4.5 32L-6.5 43M.5 33V45M4.5 32L6.5 43M9 29L12.5 39', '#c9b3ff', 1.5) +
    area('M-4 8H4V13H-4Z', '#e0b552'),
  toadstools:
    line('M0 0V50', '#c9ab72', 1.2) +
    [12, 26, 40, 53]
      .map(
        (y, i) =>
          `<g transform="translate(0 ${y}) rotate(${[-14, 12, -8, 10][i]})">` +
          area('M-2.2 0H2.2L2.8 8H-2.8Z', '#f3e6c4') +
          area('M-9 1C-8.5-8 8.5-8 9 1Q0 3.5-9 1Z', i % 2 ? '#e0904a' : '#d9476a') +
          area(ring(-4, -2.5, 1.2) + ring(1, -4.5, 1.3) + ring(5, -1.5, 1), '#fff3e6') +
          '</g>'
      )
      .join(''),
  moon:
    line('M0 0V14M-12 30V38M7.4 39V46', '#c9ab72', 1) +
    area('M6 14C-10 12-18 22-16 32C-14 42-2 46 8 40C-2 38-6 32-5 26C-4 20 0 16 6 14Z', '#efcb6e') +
    area('M6 14C-10 12-18 22-16 32C-14 42-2 46 8 40C-8 42-14 30-10 23Q-6 15 6 14Z', '#c9973f') +
    area(
      'M-12 38L-10.5 42H-6.5L-9.7 44.5L-8.5 48.5L-12 46L-15.5 48.5L-14.3 44.5L-17.5 42H-13.5ZM7.4 46L9.2 50.5H13.9L10.2 53.5L11.6 58L7.4 55.2L3.2 58L4.6 53.5L.9 50.5H5.6Z',
      '#f6dc92'
    ),
};

/** Where the parts of the potion shop go, in a window of this shape and size. */
function shopPlan() {
  const { W, H, M, wide } = view();
  const cx = W / 2;
  const foot = H * (wide ? 0.955 : 0.972); // what the cauldron stands on
  const py = wide ? H * 0.31 : Math.max(M * 0.4, H * 0.21); // the middle of the round window
  // the cauldron, px a unit: smaller in a window about as wide as it's tall, or it would hide the round one
  const k = Math.min((M * (wide ? 0.5 : 0.56)) / 200, wide ? Infinity : (foot - py - M * 0.175) / 178);
  return {
    W,
    H,
    M,
    wide,
    cx,
    k,
    foot,
    rim: foot - 160 * k, // the middle of its rim
    fy: H * (wide ? 0.83 : 0.895), // where the floor meets the wall
    beam: M * (wide ? 0.075 : 0.09), // the ceiling beam's lower edge
    pane: [cx, py, (M * (wide ? 0.3 : 0.31)) / 120], // the round window: its middle, px a unit
  };
}

/** The shop's wall, papered with moons and stars, its beam, and the flagstones of the floor. */
function shopRoom(r, { W, H, M, cx, fy, beam }) {
  let paper = '';
  const step = M * 0.115;
  for (let y = beam + step * 0.5, j = 0; y < fy; y += step * 0.7, j++) {
    for (let x = (cx % step) - (j % 2 ? step / 2 : 0), i = 0; x < W + step; x += step, i++) {
      const q = step * 0.11;
      paper +=
        (i + j) % 3 === 0
          ? `M${fx(x + q * 0.4)} ${fx(y - q)}A${fx(q)} ${fx(q)} 0 1 0 ${fx(x + q * 0.4)} ${fx(y + q)}A${fx(q * 1.25)} ${fx(q * 1.25)} 0 0 1 ${fx(x + q * 0.4)} ${fx(y - q)}Z`
          : `M${fx(x)} ${fx(y - q * 0.7)}L${fx(x + q * 0.17)} ${fx(y - q * 0.17)}L${fx(x + q * 0.7)} ${fx(y)}L${fx(x + q * 0.17)} ${fx(y + q * 0.17)}L${fx(x)} ${fx(y + q * 0.7)}L${fx(x - q * 0.17)} ${fx(y + q * 0.17)}L${fx(x - q * 0.7)} ${fx(y)}L${fx(x - q * 0.17)} ${fx(y - q * 0.17)}Z`;
    }
  }
  // flagstones: rows that get deeper towards the player, their joints running to a point
  const vy = fy - M * 0.5;
  const rows = [0, 0.14, 0.34, 0.62, 1].map((t) => fy + (H - fy) * t);
  const tones = ['', '', ''];
  const b = M * 0.15;
  for (let j = 0; j < 4; j++) {
    const [y0, y1] = [rows[j], rows[j + 1]];
    const [g0, g1] = [(y0 - vy) / (fy - vy), (y1 - vy) / (fy - vy)];
    for (let i = -Math.ceil(W / 2 / b) - 1; i <= W / 2 / b + 1; i++) {
      const u = (i + (j % 2) * 0.5) * b;
      tones[Math.floor(r() * 3)] += pebble(
        [
          [cx + u * g0 + 1, y0 + 1],
          [cx + (u + b) * g0 - 1, y0 + 1],
          [cx + (u + b) * g1 - 1, y1 - 1],
          [cx + u * g1 + 1, y1 - 1],
        ],
        M * 0.008
      );
    }
  }
  let grain = '';
  for (let x = -M * 0.1; x < W; x += M * between(r, 0.12, 0.26)) {
    grain += `M${fx(x)} ${fx(beam * between(r, 0.3, 0.85))}q${fx(M * 0.05)} ${fx(-beam * 0.07)} ${fx(M * 0.1)} 0`;
  }
  return (
    box(0, 0, W, fy + 2, '#2f6158') +
    area(paper, '#4a8578', 0.7) +
    box(0, fy - M * 0.045, W, M * 0.045, '#5d3749') +
    box(0, fy - M * 0.045, W, M * 0.01, '#94607a') +
    box(0, fy, W, H - fy + 2, '#1c2629') +
    area(tones[0], '#566a6e') +
    area(tones[1], '#4b5e63') +
    area(tones[2], '#61777a') +
    box(0, fy, W, M * 0.03, 'url(#br-foot)') +
    // the beam
    box(0, beam, W, M * 0.03, '#000', 0, 0.28) +
    box(0, 0, W, beam, '#6b4152') +
    box(0, 0, W, beam * 0.22, '#45283a') +
    line(grain, '#4a2b3a', M * 0.003) +
    line(`M0 ${fx(beam * 0.24)}H${W}`, '#94607a', M * 0.003) +
    box(0, beam - M * 0.006, W, M * 0.006, '#3c222f')
  );
}

/** How wide a thing on the shelves is, in its units: a row of POTIONS, or a name from CURIOS. */
const breadth = (it) => (typeof it === 'string' ? CURIOS[it][1] : BOTTLES[it[0]].w);

/**
 * A crooked shelf of the shop, its board from (x, y), `w` wide and tilted
 * `tilt` degrees, `k` px a unit. `next(i, room)` gives the i-th thing for it,
 * no wider than `room` units (a row of POTIONS, or a name from CURIOS), or
 * null when nothing fits. Returns { wood, glass, stand: the potions, with
 * their middles and corks }: the wood lies in the dark of the room, the
 * bottles shine in front of it.
 */
function brewShelf(x, y, w, k, tilt, next) {
  const row = [];
  let used = 0;
  for (;;) {
    const it = next(row.length, (w - used) / k - 5 * (row.length + 1));
    if (!it) break;
    const iw = breadth(it) * k;
    row.push([it, iw]);
    used += iw;
  }
  const gap = (w - used) / (row.length + 1);
  const t = k * 5.5;
  const [cos, sin] = [Math.cos((tilt * Math.PI) / 180), Math.sin((tilt * Math.PI) / 180)];
  /** A point `u` px along the board and `v` px above it, on the screen. */
  const at = (u, v) => [x + w / 2 + (u - w / 2) * cos + v * sin, y + (u - w / 2) * sin - v * cos];
  const turn = `<g transform="translate(${fx(at(0, 0)[0])} ${fx(at(0, 0)[1])}) rotate(${fx(tilt)})">`;
  let [glows, glass, dull] = ['', '', ''];
  const stand = [];
  let u = gap;
  for (const [it, iw] of row) {
    const m = u + iw / 2;
    if (typeof it === 'string') dull += put(CURIOS[it][0], m, 0, k);
    else {
      const c = glowOf(it);
      const [top, , mx = 0] = BOTTLES[it[0]].mouth || [];
      glows += oval(m, -k * 18, k * 38, `url(#br-glow${c})`);
      glass += put(potion(it), m, 0, k);
      // (the ones with a cork can pop it when a level is won)
      const cork = top && !it[3]?.stopper ? at(m + mx * k, top * k) : undefined;
      stand.push({ cork, middle: at(m, k * 18), c, k });
    }
    u += iw + gap;
  }
  const iron = [w * 0.13, w * 0.87]
    .map(
      (bx) =>
        `M${fx(bx - t * 0.3)} ${fx(t)}H${fx(bx + t * 0.3)}V${fx(t * 2.6)}Q${fx(bx)} ${fx(t * 3.2)} ${fx(bx - t * 0.3)} ${fx(t * 2.6)}Z`
    )
    .join('');
  return {
    wood:
      turn +
      box(t * 0.4, t, w - t * 0.8, t * 1.3, '#000', 0, 0.25) +
      area(iron, '#2a2f38') +
      box(-t * 0.6, 0, w + t * 1.2, t, '#7d4d62', t * 0.2) +
      box(-t * 0.6, 0, w + t * 1.2, t * 0.32, '#b17d96', t * 0.15) +
      dull +
      '</g>',
    glass: `${turn}${glows}${glass}</g>`,
    stand,
  };
}

/** A potion shop at night: shelves of glowing bottles round a cauldron that bubbles over a violet fire. */
function potionShop(r) {
  const p = shopPlan();
  const { W, H, M, wide, cx, k, foot, rim, fy, beam, pane } = p;
  // ---------- shelves, in columns to both sides of the window ----------
  const oddments = ['mushrooms', 'books', 'hourglass', 'crystals', 'inkpot', 'bell', 'mortar'];
  let o = Math.floor(r() * 7);
  let queue = [...POTIONS]; // the potions still to be put up
  const last = []; // the last few put up, the newest first
  /** Is this potion unlike the last few: another bottle, and another colour? */
  const fresh = (it) => !last.some((q) => q[0] === it[0] || glowOf(q) === glowOf(it));
  /** What goes on a shelf next: a potion, or (the second thing on some of them) one of the curios. */
  const next = (odd) => (i, room) => {
    if (i === odd && CURIOS[oddments[o % 7]][1] <= room) return oddments[o++ % 7];
    // (when only a few are left, on a very big wall, the rest come round again)
    if (queue.length < 6) queue = [...queue, ...POTIONS.filter((it) => !queue.includes(it))];
    const fits = queue.filter((it) => breadth(it) <= room);
    const it = fits.find(fresh) || fits[0];
    if (!it) return null;
    queue.splice(queue.indexOf(it), 1);
    last.unshift(it);
    last.length = Math.min(last.length, 4);
    return it;
  };
  let [wood, glass] = ['', ''];
  const stand = []; // the potions on them: { middle, cork (where, if it has one), c: colour, k }
  const racks = []; // each shelf's middle and reach, for some light on it
  const cw = wide ? M * 0.4 : W * 0.3; // a column's width
  const inner = wide ? M * 0.215 : W * 0.19; // how far the first starts from the middle
  const bk = (M * (wide ? 0.142 : 0.128)) / 66;
  const base = fy + (H - fy) * 0.16; // where things along the wall stand
  // the shelves hang one above another: below what hangs from the beam, and above
  // what stands by the wall (on a phone, that's the raven's head), as many as
  // there's room for with the tallest bottles on them
  const first = beam + M * (wide ? 0.19 : H > M * 1.2 ? 0.36 : 0.3);
  const lowest = wide ? first + M * 0.19 : base - M * 0.435;
  const rows = Math.max(1, Math.floor((lowest - first) / (M * 0.172)) + 1);
  const apart = Math.min(M * 0.19, (lowest - first) / Math.max(1, rows - 1));
  const boards = Array.from({ length: rows }, (_, i) => first + i * apart);
  for (const s of [-1, 1]) {
    for (let c = 0; inner + c * cw * 1.08 < W / 2 - M * 0.05; c++) {
      boards.forEach((y, j) => {
        const from = inner + c * cw * 1.08;
        const x = s < 0 ? cx - from - cw : cx + from;
        const w = cw * between(r, 0.86, 1);
        const shelf = brewShelf(
          x + (cw - w) * (s < 0 ? 0.7 : 0.3),
          y + M * (between(r, -0.012, 0.012) + (c % 2 ? 0.058 : 0)),
          w,
          bk,
          between(r, -1.8, 1.8),
          next((j + c + (s > 0 ? 1 : 0)) % 2 ? 1 : 9)
        );
        wood += shelf.wood;
        glass += shelf.glass;
        stand.push(...shelf.stand);
        racks.push([x + cw / 2, y - bk * 22, cw * 0.62]);
      });
    }
  }
  // ---------- what stands along the wall, and hangs from the beam ----------
  /**
   * Something (`g`) standing at x with its foot at y, `tall` px high (`units` in its own box), its
   * shadow under it. reach: how far the shadow goes to each side, in parts of its height.
   */
  const place = (g, x, y, tall, units, reach) =>
    oval(x, y, tall * reach, '#000', tall * 0.035, 0.35) + put(g, x, y, tall / units);
  let things = '';
  const chest = M * (wide ? 0.262 : 0.29); // how tall the chest of drawers is
  const perch = [wide ? cx + M * 0.49 : W * 0.905, base - (chest * 90) / 92];
  const still = [cx - M * 0.52, (M * 0.345) / 138]; // the still: where, and px a unit
  const glowing = []; // [x, y, how big, colour]: the tub of toadstools, the crystal ball, the still
  if (wide) {
    things +=
      place(STILL, still[0], base, still[1] * 138, 138, 0.5) +
      place(DRAWERS, perch[0], base, chest, 92, 0.62);
    glowing.push([still[0] - still[1] * 27, base - still[1] * 100, M * 0.12, 1]);
    // further out, while there's room
    if (W / 2 > M * 0.86) {
      things +=
        place(TUB, cx - M * 0.86, base + M * 0.012, M * 0.17, 66, 0.5) +
        place(ORB_TABLE, cx + M * 0.84, base, M * 0.285, 98, 0.34);
      glowing.push(
        [cx - M * 0.86, base - M * 0.12, M * 0.17, 6],
        [cx + M * 0.84, base - (M * 0.285 * 78) / 98, M * 0.15, 5]
      );
    }
    if (W / 2 > M * 1.12) things += place(BROOM, cx - M * 1.1, base, M * 0.345, 118, 0.1);
  } else {
    things +=
      place(DRAWERS, perch[0], base, chest, 92, 0.62) + place(ORB_TABLE, W * 0.105, base, M * 0.33, 98, 0.34);
    glowing.push([W * 0.105, base - (M * 0.33 * 78) / 98, M * 0.17, 5]);
    if (H > M * 1.55) things += put(MOON_CHART, cx, pane[1] + pane[2] * 60 + M * 0.13, (M * 0.27) / 84);
  }
  const hk = (M * (wide ? 0.118 : 0.155)) / 56;
  const hooks = wide
    ? [
        [-0.178, 'moon'],
        [0.19, 'toadstools'],
        [-0.639, 'lavender'],
        [0.645, 'herbs'],
        [-1.063, 'toadstools'],
        [1.058, 'lavender'],
      ].map(([t, g]) => [cx + M * t, g])
    : [
        [0.075, 'lavender'],
        [0.2, 'herbs'],
        [0.8, 'moon'],
        [0.925, 'toadstools'],
      ].map(([t, g]) => [W * t, g]);
  const lights = [
    [cx, rim, M * 0.95, 0.95],
    [cx, foot, M * 0.5, 0.7],
    [pane[0], pane[1], M * 0.36, 0.7],
    ...glowing.map(([x, y, q]) => [x, y, q * 1.3, 0.6]),
    ...hooks.map(([x]) => [x, beam + M * 0.08, M * 0.13, 0.35]),
    ...racks.map(([x, y, q]) => [x, y, q, 0.42]),
  ];
  layout.potion = { ...p, stand };
  let h =
    defs(PAINT + POTION_PAINT) +
    screen(
      shopRoom(r, p) +
        put(TOWN + ROOFS + ROUND_FRAME, ...pane) +
        wood +
        things +
        hooks.map(([x, g]) => put(HANGINGS[g], x, beam - 1, hk)).join('') +
        gloom('br-murk', W, H, '#050d10', 0.76, lights) +
        glowing.map(([x, y, q, c]) => oval(x, y, q, `url(#br-glow${c})`, q, 0.8)).join('') +
        glass
    );
  // a cloud crossing the moon in the window
  {
    const [x, y, q] = [pane[0], pane[1], pane[2] * 42];
    h += el(
      'br-porthole',
      { left: `${fx(x - q)}px`, top: `${fx(y - q)}px`, width: `${fx(q * 2)}px`, height: `${fx(q * 2)}px` },
      sprite(
        'br-cloud',
        -q * 0.9,
        q * 0.42,
        q * 1.3,
        q * 0.46,
        '0 0 60 22',
        area('M4 20C-2 14 6 8 12 11C14 2 28 0 32 8C38 3 48 6 48 12C56 11 61 17 55 20Z', '#8f86c9', 0.75),
        { '--dx': `${fx(q * 2.9)}px` }
      )
    );
    // (the bars go back over it)
    h += sprite(
      'br-still',
      x - q,
      y - q,
      q * 2,
      q * 2,
      '-42 -42 84 84',
      line('M0-42V42M-42 0H42', '#2a1a28', 2.2) + ROOFS
    );
  }
  // some of the bottles glow and fade, each in its own time (of those in the window: a glow that
  // nobody can see makes every frame of a swipe or a win more work)
  const inWindow = stand.filter(({ middle: [x, y] }) => x > 0 && x < W && y > 0 && y < H);
  for (let i = 0; i < Math.min(7, inWindow.length); i++) {
    const { middle, c } = inWindow[Math.floor(((i + r() * 0.8) / 7) * inWindow.length)];
    const q = bk * 46;
    h += el('bg-pulse', {
      left: `${fx(middle[0] - q)}px`,
      top: `${fx(middle[1] - q)}px`,
      width: `${fx(q * 2)}px`,
      height: `${fx(q * 2)}px`,
      background: `radial-gradient(closest-side, rgba(${BREWS[c][3]}, .55), rgba(${BREWS[c][3]}, .16) 55%, transparent)`,
      '--o': 1,
      ...timing(r, 4, 7),
    });
  }
  // the raven on the chest of drawers: it looks about, and winks
  {
    const rk = (M * (wide ? 0.115 : 0.14)) / 62;
    const at = [perch[0] - 30 * rk, perch[1] - 60 * rk, 78 * rk, 64 * rk, '-30 -60 78 64'];
    const whole = `<svg viewBox="-30 -60 78 64" style="width:100%;height:100%">`;
    h += el(
      'br-still',
      {
        left: `${fx(at[0] + (wide ? 0 : -18 * rk))}px`,
        top: `${fx(at[1])}px`,
        width: `${fx(at[2])}px`,
        height: `${fx(at[3])}px`,
        transform: 'scaleX(-1)',
      },
      `${whole}${RAVEN}</svg><div class="br-nod">${whole}${RAVEN_HEAD}</svg><div class="br-wink">${whole}${RAVEN_WINK}</svg></div></div>`
    );
  }
  // the still: its lamp's flame, and what drips from its spout
  if (wide) {
    const [x, u] = still;
    h += candleLight(r, x - 27 * u, base - 66 * u, u * 0.95);
    h += el('br-drip', {
      left: `${fx(x + 31.5 * u)}px`,
      top: `${fx(base - 89 * u)}px`,
      width: `${fx(3.6 * u)}px`,
      height: `${fx(4.6 * u)}px`,
      '--dy': `${fx(22 * u)}px`,
    });
  }
  // the fire: violet, on a bed of stones, its light on the floor
  h += el('br-violet', {
    left: `${fx(cx - k * 150)}px`,
    top: `${fx(foot - k * 62)}px`,
    width: `${fx(k * 300)}px`,
    height: `${fx(k * 100)}px`,
  });
  [
    // (two lick up round the cauldron's sides)
    [1, -70, 40, 74, -16, '#5a35d6', 1.3, -0.4],
    [2, 70, 42, 80, 16, '#5a35d6', 1.15, -0.8],
    [0, -66, 24, 46, -14, '#8f6bff', 1, -0.7],
    [1, 67, 24, 50, 14, '#8f6bff', 1.1, -0.1],
    [0, -20, 40, 56, -3, '#7a52f0', 1.45, 0],
    [2, 18, 40, 58, 3, '#7a52f0', 1.25, -0.3],
    [0, 0, 32, 42, 0, '#a98bff', 0.95, -0.5],
    [1, -30, 22, 30, -4, '#c9b3ff', 0.85, -0.2],
    [0, 30, 20, 28, 4, '#c9b3ff', 0.9, -0.6],
  ].forEach(
    ([shape, dx, w, t, tilt, fill, d, delay]) =>
      (h += tongue(shape, cx + dx * k, foot - 3 * k, w * k, t * k, tilt, fill, d, delay))
  );
  h += sprite(
    'br-still',
    cx - 112 * k,
    rim - 24 * k,
    224 * k,
    192 * k,
    '-112 -24 224 192',
    CAULDRON + put(BREW, 0, -2.5, 1) + CAULDRON_LIP + HEARTHSTONES
  );
  // its glow, the bubbles on the brew, the ones that float off, and the steam
  h += el('br-brewglow', {
    left: `${fx(cx - k * 150)}px`,
    top: `${fx(rim - k * 120)}px`,
    width: `${fx(k * 300)}px`,
    height: `${fx(k * 190)}px`,
  });
  for (let i = 0; i < 7; i++) {
    const s = k * between(r, 11, 22);
    const [a, d] = [r() * Math.PI * 2, Math.sqrt(r())];
    h += el('br-bubble', {
      left: `${fx(cx + Math.cos(a) * d * k * 62 - s / 2)}px`,
      top: `${fx(rim - k * 2.5 + Math.sin(a) * d * k * 8 - s * 0.8)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      ...timing(r, 1.5, 2.9),
    });
  }
  for (let i = 0; i < 7; i++) {
    const s = k * between(r, 7, 15);
    h += el('br-bubble br-adrift', {
      left: `${fx(cx + between(r, -56, 56) * k - s / 2)}px`,
      top: `${fx(rim - k * 6 - s)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--dx': `${fx(k * between(r, -40, 40))}px`,
      '--mx': `${fx(k * between(r, -22, 22))}px`,
      '--dy': `${fx(-k * between(r, 70, 170))}px`,
      '--rest': fx(r()),
      ...timing(r, 5, 9),
    });
  }
  for (let i = 0; i < 6; i++) {
    const s = k * between(r, 54, 78);
    h += el('br-steam', {
      left: `${fx(cx + between(r, -34, 34) * k - s / 2)}px`,
      top: `${fx(rim - k * 12 - s / 2)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--c': i % 3 === 1 ? '240, 150, 230' : '150, 235, 185',
      '--dx': `${fx(k * between(r, -60, 60))}px`,
      '--dy': `${fx(-Math.min(H * 0.42, k * 330) * between(r, 0.8, 1))}px`,
      '--d': '12s',
      '--delay': `${fx(-i * 2)}s`,
      '--rest': fx((i + 0.5) / 6),
    });
  }
  return h;
}

// The ring of stones round the fire, in front of the cauldron's feet (in its units).
const HEARTHSTONES = [
  [-84, 152, 15, '#46565d'],
  [84, 152, 15, '#3f4e55'],
  [-58, 158, 17, '#3f4e55'],
  [58, 158, 17, '#46565d'],
  [-28, 161, 17, '#4b5c63'],
  [30, 161, 16, '#3f4e55'],
  [1, 162, 16, '#46565d'],
]
  .map(
    ([x, y, q, c]) =>
      oval(x, y, q, c, q * 0.62) +
      area(
        `M${fx(x - q * 0.86)} ${fx(y - q * 0.2)}Q${x} ${fx(y - q * 0.95)} ${fx(x + q * 0.86)} ${fx(y - q * 0.2)}Q${x} ${fx(y - q * 0.55)} ${fx(x - q * 0.86)} ${fx(y - q * 0.2)}Z`,
        '#b9a2ff',
        0.7
      )
  )
  .join('');

// Froth boiling over the cauldron's rim, in its units: a heap of it, and what runs down the front.
const FROTH_HEAP =
  area(
    'M-84 4C-98-4-94-22-78-22C-78-38-54-44-44-34C-38-52-10-54-4-40C6-56 36-52 38-36C52-46 78-36 76-20C94-20 98-4 84 4Q44 21 0 21Q-44 21-84 4Z',
    '#c6ffd8'
  ) +
  area('M-84 4C-60 10-20 4 0 8C30 4 60 10 84 4Q44 21 0 21Q-44 21-84 4Z', '#7ff0a8') +
  area(
    ring(-60, -14, 9) +
      ring(-22, -28, 11) +
      ring(20, -30, 12) +
      ring(58, -14, 9) +
      ring(0, -8, 9) +
      ring(-40, -2, 7) +
      ring(38, -4, 7),
    '#ffffff',
    0.55
  ) +
  area(
    ring(-72, -4, 4) + ring(-8, -36, 5) + ring(44, -22, 5) + ring(72, -6, 4) + ring(-34, -20, 4),
    '#7ff0a8',
    0.7
  );
const FROTH_RUNS = [
  // [x, how wide, how far it runs]
  [-58, 17, 52],
  [-26, 21, 88],
  [8, 17, 64],
  [40, 20, 96],
  [66, 13, 40],
];

/** A puff of coloured smoke, 100 across about (0, 0): a heap of round lumps, lighter at the top. */
function puff(r, [mid, deep, pale]) {
  let [body, shade, light] = ['', '', ''];
  const n = 8;
  for (let i = 0; i < n; i++) {
    const [x, y] = go(0, 0, (i / n) * 360 + between(r, -12, 12), between(r, 22, 28));
    const q = between(r, 14, 20);
    body += ring(x, y, q);
    if (y > 4) shade += ring(x + 1, y + 2, q * 0.8);
    if (y < 8) light += ring(x - q * 0.16, y - q * 0.2, q * 0.6);
  }
  return (
    area(body + ring(0, 0, 24), mid) + area(shade, deep, 0.22) + area(light + ring(-3, -6, 13), pale, 0.5)
  );
}

/** The win: the cauldron boils over in coloured smoke, corks pop and the bottles fizz. */
function potionShopWin(r, W, H) {
  const p = layout.potion;
  if (!p) return '';
  const { M, wide, cx, k, rim, stand } = p;
  let h = el('br-boil', {
    left: `${fx(cx - k * 190)}px`,
    top: `${fx(rim - k * 170)}px`,
    width: `${fx(k * 380)}px`,
    height: `${fx(k * 270)}px`,
  });
  // ---------- smoke, billowing up and out in every colour ----------
  // (no greens: the stars on the Level Complete card are green, and it drifts behind them)
  const smoke = [2, 4, 5, 7, 1, 3, 10, 2];
  const reach = wide ? Math.min(W * 0.46, M * 1.05) : W * 0.42;
  for (let i = 0; i < smoke.length; i++) {
    const side = [-0.95, 0.6, -0.5, 1][i % 4]; // (to the left and the right, not up behind the win card's words)
    const s = k * between(r, 88, 114);
    h += sprite(
      'br-billow',
      cx + side * k * 44 - s / 2,
      rim - k * 12 - s / 2,
      s,
      s,
      '-50 -50 100 100',
      puff(r, BREWS[smoke[i]]),
      {
        '--dx': `${fx(side * reach + between(r, -0.08, 0.08) * M)}px`,
        '--dy': `${fx(-H * between(r, wide ? 0.16 : 0.12, wide ? 0.5 : 0.7))}px`,
        '--turn': deg(between(r, -80, 80)),
        '--t': `${fx(0.15 + i * 0.27)}s`,
      }
    );
  }
  // ---------- the cauldron rocks, froth pouring down it ----------
  /** A picture in the rocking cauldron's piece, over just the part [x, y, w, h] of it that it needs (in the cauldron's units). */
  const inside = (cls, [x, y, w, tall], g, vars) =>
    sprite(cls, (x + 112) * k, (y + 60) * k, w * k, tall * k, [x, y, w, tall].map(fx).join(' '), g, vars);
  h += el(
    'br-rumble',
    {
      left: `${fx(cx - 112 * k)}px`,
      top: `${fx(rim - 60 * k)}px`,
      width: `${fx(224 * k)}px`,
      height: `${fx(228 * k)}px`,
    },
    inside('br-still', [-112, -24, 224, 192], CAULDRON + put(BREW, 0, -2.5, 1) + CAULDRON_LIP) +
      FROTH_RUNS.map(([x, w, d], i) => {
        const y = 14 - (x * x) / 520; // (the rim curves)
        const [l, rt, q] = [x - w / 2, x + w / 2, w / 2];
        return inside(
          'br-run',
          [l - 4, y - 8, w + 8, d + 9],
          area(
            `M${fx(l - 4)} ${fx(y - 8)}H${fx(rt + 4)}Q${fx(rt)} ${fx(y)} ${fx(rt)} ${fx(y + 8)}V${fx(y + d - q)}A${q} ${q} 0 0 1 ${fx(l)} ${fx(y + d - q)}V${fx(y + 8)}Q${fx(l)} ${fx(y)} ${fx(l - 4)} ${fx(y - 8)}Z`,
            '#a5f8c2'
          ) + line(`M${fx(x - w * 0.24)} ${fx(y + 8)}V${fx(y + d - w * 0.7)}`, '#ffffff', w * 0.16, 0.7),
          { '--t': `${fx(0.5 + i * 0.13)}s` }
        );
      }).join('') +
      inside('br-froth', [-100, -58, 200, 82], FROTH_HEAP)
  );
  // ---------- corks pop, one bottle after another ----------
  const pops = 8;
  // (from all over the shelves; the ones off the edge of the window left out)
  const seen = stand.filter(({ cork }) => cork && cork[0] > M * 0.03 && cork[0] < W - M * 0.03);
  for (let i = 0; i < Math.min(pops, seen.length); i++) {
    const { cork, c, k: u } = seen[Math.floor((((i * 5) % pops) / pops) * seen.length)];
    const [, , pale, rgb] = BREWS[c];
    const [x, y] = cork;
    const t = 0.35 + i * 0.29;
    const away = pick(r, [-1, 1]);
    // the fizz: a jet of drops, over a glow
    const bits = [
      [
        0,
        u * 14,
        u * 74,
        `radial-gradient(closest-side, rgba(${rgb}, .6), rgba(${rgb}, .2) 55%, transparent)`,
      ],
    ];
    for (let j = 0; j < 13; j++) {
      const [bx, by] = go(0, 0, between(r, -26, 26), u * between(r, 12, 58));
      bits.push([bx, by, u * between(r, 3.5, 8), dot(pale, rgb, 0.95)]);
    }
    h += cluster('br-fizz', x, y - u * 3, bits, { '--t': `${fx(t)}s` });
    // froth over the mouth (it hides the cork that's painted there), and the cork
    h += sprite(
      'br-cap',
      x - 11 * u,
      y - 11 * u,
      22 * u,
      20 * u,
      '-11 -11 22 20',
      area('M-9 5C-12 1-10-5-6-5C-5-10 5-10 6-5C10-5 12 1 9 5C8 8 5 6 4 5Q0 7-4 5C-5 8-8 8-9 5Z', pale) +
        area(ring(-3, -3, 2) + ring(3, -4, 1.6) + ring(0, 1, 1.5), '#ffffff', 0.8),
      { '--t': `${fx(t)}s` }
    );
    h += sprite(
      'br-cork',
      x - 7 * u,
      y - 10 * u,
      14 * u,
      11 * u,
      '-7 -5.5 14 11',
      area('M-4 4L-5-4H5L4 4Z', '#c99a60') + line('M-3-2H3', '#efcd9c', 1.2),
      {
        '--dx': `${fx(away * u * between(r, 34, 80))}px`,
        '--up': `${fx(-u * between(r, 80, 130))}px`,
        '--dy': `${fx(u * between(r, 50, 110))}px`,
        '--a': deg(away * between(r, 420, 760)),
        '--t': `${fx(t)}s`,
      }
    );
  }
  // sparks of magic, up out of the brew
  for (let i = 0; i < 2; i++) {
    const bits = [];
    for (let j = 0; j < 18; j++) {
      const [bx, by] = go(0, 0, between(r, -34, 34), M * between(r, 0.12, 0.5));
      const [, , pale, rgb] = pick(r, BREWS);
      bits.push([bx, by, M * between(r, 0.009, 0.02), dot(pale, rgb, 0.95)]);
    }
    h += cluster('br-burst', cx, rim - k * 14, bits, {
      '--t': `${fx(0.4 + i * 1.1)}s`,
      '--rise': `${fx(-M * 0.12)}px`,
    });
  }
  return h;
}

export const ROOM_DESIGNS = { tavern, theater, 'potion-shop': potionShop };
export const ROOM_WINS = {
  tavern: { speed: 2, draw: tavernWin, into: ['.br-pane', '.br-aisle', '.br-aisle ~ .br-aisle'] },
  theater: { speed: 2.5, draw: theaterWin },
  'potion-shop': { speed: 2.5, draw: potionShopWin },
};
export const ROOM_SEEDS = { tavern: 92, theater: 93, 'potion-shop': 94 };
