// Background and win effect for Codebreaker: a desk at night with a cipher
// machine on it, its wheels clicking round, one lamp after another lighting up,
// and a paper tape of dots and dashes running through it. Same rules as the
// other background files (js/backgrounds.js explains them): only transform and
// opacity animate, and positions come from the seeded r().
// Styles: css/backgrounds-codebreaker.css (classes start with bk-).
//
// The machine is made up, and so is its writing: the signs on the wheels are an
// old secret alphabet of corners and dots, so nothing here can be taken for the
// puzzle's letters. (What the tape says in Morse code is no secret: see MESSAGE.)

import {
  between,
  defs,
  deg,
  el,
  fx,
  go,
  lin,
  put,
  rad,
  ring,
  screen,
  shuffled,
  sprite,
  view,
} from './bg-kit.js';
import { area, box, line, oval } from './backgrounds-rooms.js';

// where the desk put things, for its win to line up with
const layout = {};

// ---------- the writing ----------

// The secret alphabet: each sign is the corner of a grid that its letter sits
// in, some with a dot. Here in a 20 x 20 box about (0, 0): [its lines, has it a dot?].
const SIGNS = [
  ['M-7-7H7V7', 0],
  ['M-7-7V7H7V-7', 1],
  ['M7-7H-7V7H7', 0],
  ['M-7 7V-7H7V7', 1],
  ['M-7-7H7V7H-7Z', 0],
  ['M-7-7V7H7', 1],
  ['M-7-7H7V7H-7', 0],
  ['M-8-6L0 7L8-6', 1],
  ['M7-7V7H-7', 0],
  ['M-6-8L7 0L-6 8', 0],
  ['M-7 7V-7H7', 1],
  ['M6-8L-7 0L6 8', 1],
];
/** Sign number `i` in a colour, its lines `w` thick, about (0, 0). */
const sign = (i, colour, w = 2.6) => {
  const [d, dotted] = SIGNS[i % SIGNS.length];
  // (the dot is in the mouth of a V, whichever way that faces)
  const [x, y] = { 7: [0, -4], 11: [4, 0] }[i % SIGNS.length] ?? [0, 0];
  return line(d, colour, w) + (dotted ? area(ring(x, y, 2.1), colour) : '');
};
// A star of five points, 20 across, about (0, 0): what the wheels stop at in the win.
const STAR = `M${Array.from({ length: 10 }, (_, i) =>
  go(0, 0.6, i * 36, i % 2 ? 4.3 : 10.2)
    .map(fx)
    .join(' ')
).join('L')}Z`;

// What the tape says, in Morse code.
const MESSAGE = 'LETTERS MAKE WORDS';
const MORSE = {
  A: '.-',
  D: '-..',
  E: '.',
  K: '-.-',
  L: '.-..',
  M: '--',
  O: '---',
  R: '.-.',
  S: '...',
  T: '-',
  W: '.--',
};
/** A message (`text`) as dots and dashes along y = 0, a dot `u` long: [path, how long it is]. */
function morse(text, u) {
  let x = 0;
  let d = '';
  for (const letter of text) {
    if (letter === ' ') {
      x += 4 * u; // (7 between words, with the 3 after each letter)
      continue;
    }
    for (const c of MORSE[letter]) {
      const l = c === '-' ? 3 * u : u;
      d += `M${fx(x)} 0h${fx(l)}`;
      x += l + u;
    }
    x += 2 * u;
  }
  return [d, x + 4 * u];
}
/** A length of the tape, `times` the message long and a dot `u` long: 16 high about y = 0, with its row of little holes. Returns [drawing, one message's length]. */
function tape(times, u = 3.4) {
  const [d, l] = morse(MESSAGE, u);
  let [marks, holes] = ['', ''];
  for (let i = 0; i < times; i++) marks += d.replace(/M([\d.]+) 0/g, (_, x) => `M${fx(+x + i * l)} -1.5`);
  for (let x = 4; x < l * times; x += 8) holes += `M${fx(x)} 5.2h.01`;
  return [
    box(0, -8, l * times, 16, '#efe3c2') +
      box(0, -8, l * times, 1.6, '#fffaea') +
      box(0, 6.4, l * times, 1.6, '#bfae84') +
      `<path d="${marks}" style="stroke:#33301f;stroke-width:4.2;stroke-linecap:butt"/>` +
      line(holes, '#8f815e', 1.7),
    l,
  ];
}

// ---------- the machine ----------
// 300 wide and 250 tall, from (0, 0) at its top left; its front is square on to
// us and we see a little of its top. What moves is put on by itself: the wheels
// (strips of signs behind the windows at WHEELS), the lamps' light (LAMPS), and the tape.

const DRAB = ['#565c36', '#3b4124', '#7d8452', '#23270f']; // the machine's paint: its colour, its shade, its light, its gaps
const BRASS = ['#c79a42', '#7d5a20', '#f3d58b'];

// The windows that the wheels show in: the middle of each, and the size of them all.
const WHEELS = [0, 1, 2, 3, 4].map((i) => 46 + i * 52);
const WINDOW = { y: 199, w: 34, h: 58 };
// The lamps: the middle of each, in three rows.
const LAMPS = [8, 7, 8].flatMap((n, j) =>
  Array.from({ length: n }, (_, i) => [150 + (i - (n - 1) / 2) * 31, 58 + j * 29])
);

/** A screw head at (x, y), its slot turned by `a` degrees. */
const screw = (x, y, a) => {
  const [p, q] = [go(x, y, a, 2.4), go(x, y, a + 180, 2.4)];
  return (
    oval(x, y, 3.4, BRASS[1]) +
    oval(x - 0.3, y - 0.4, 2.9, BRASS[0]) +
    line(`M${p.map(fx).join(' ')}L${q.map(fx).join(' ')}`, '#5a3f14', 1.1)
  );
};

const MACHINE = (() => {
  // the plate the lamps are in: each a ring of brass round dark glass
  const lamps = LAMPS.map(([x, y], i) => {
    const g = `<g transform="translate(${fx(x)} ${y}) scale(.46)">${sign(i * 5 + 2, '#6f6a48', 2.6)}</g>`;
    return (
      oval(x + 0.6, y + 1.2, 12.4, '#050603', 12.4, 0.7) +
      oval(x, y, 12, BRASS[1]) +
      oval(x, y, 11, BRASS[0]) +
      oval(x, y, 9.2, '#26241a') +
      oval(x, y, 9.2, 'url(#bk-glass)') +
      g
    );
  }).join('');
  // the windows: a brass frame, and a little pilot lamp above each
  const { y, w, h } = WINDOW;
  const windows = WHEELS.map(
    (x) =>
      box(x - w / 2 - 6, y - h / 2 - 6, w + 12, h + 12, '#14160b', 5) +
      box(x - w / 2 - 5, y - h / 2 - 5, w + 10, h + 10, BRASS[1], 4.5) +
      box(x - w / 2 - 5, y - h / 2 - 5, w + 9, h + 9, BRASS[0], 4.5) +
      box(x - w / 2 - 4, y - h / 2 - 4, w + 7.5, 2, BRASS[2], 1, 0.9) +
      box(x - w / 2, y - h / 2, w, h, '#0d0e09', 2) +
      oval(x, y - h / 2 - 16, 5.4, BRASS[1]) +
      oval(x, y - h / 2 - 16.4, 4.8, BRASS[0]) +
      oval(x, y - h / 2 - 16.4, 3.5, '#4a2a14')
  ).join('');
  return (
    // the shadow under it, its feet, then the case: the top we look down on, and the front
    oval(150, 249, 158, '#000', 8, 0.5) +
    area('M20 240H52V250H20ZM248 240H280V250H248Z', '#12130c') +
    area('M22 6H278L296 26H4Z', DRAB[2]) +
    area('M26 8.5H274L286 21H14Z', '#6a7044') +
    area('M4 26H296Q300 26 300 31V238Q300 244 294 244H6Q0 244 0 238V31Q0 26 4 26Z', DRAB[0]) +
    area('M4 26H296Q300 26 300 31V33.5H0V31Q0 26 4 26Z', DRAB[2]) +
    area('M0 226H300V238Q300 244 294 244H6Q0 244 0 238Z', DRAB[1]) +
    area('M288 26H296Q300 26 300 31V238Q300 244 294 244H288Z', DRAB[1], 0.8) +
    // the plate of lamps
    box(17, 39, 266, 98, '#0b0c07', 7) +
    box(18, 40, 264, 96, '#191a11', 6) +
    line('M22 42.5H278', '#3f4129', 1.4) +
    lamps +
    screw(25, 47, 30) +
    screw(275, 47, -20) +
    screw(25, 129, 80) +
    screw(275, 129, 10) +
    // the front, where the wheels are
    line('M8 143.5H292', DRAB[3], 2) +
    line('M8 145.5H292', DRAB[2], 1, 0.7) +
    windows +
    // the wear on its corners
    line('M2 60V34Q2 28 8 28H30M298 60V34', '#a4ab74', 1.2, 0.55) +
    line('M6 239H60M200 239H262', '#5d6338', 1, 0.8)
  );
})();

// The head on top of the machine that reads the tape, 74 wide, its foot in the
// middle at (0, 0); the tape runs through it 15 above. HEAD is behind the tape, HEAD_FRONT in front.
const HEAD =
  box(-37, -5, 74, 6, '#23270f', 1.5) +
  box(-32, -34, 64, 31, DRAB[1], 4) +
  box(-32, -34, 64, 5, DRAB[2], 2.5) +
  box(-28, -26, 56, 21, '#14160b', 2);
const HEAD_FRONT =
  // two rollers that pinch it, a brass arch over them, and a lens
  [-21, 21]
    .map(
      (x) =>
        box(x - 4.5, -29, 9, 27, BRASS[1], 2.5) +
        box(x - 4.5, -29, 5, 27, BRASS[0], 2.5) +
        line(`M${x - 2.6} -26V-5`, BRASS[2], 1.2)
    )
    .join('') +
  area('M-32-28Q-32-41 0-41Q32-41 32-28L27-28Q27-34.5 0-34.5Q-27-34.5-27-28Z', BRASS[0]) +
  line('M-29-31Q-25-39 0-39Q18-39 26-35', BRASS[2], 1.4) +
  oval(0, -17, 12.5, BRASS[1]) +
  oval(0, -17.5, 11.8, BRASS[0]) +
  oval(0, -17, 9, '#12140b') +
  oval(0, -17, 9, 'url(#bk-lens)') +
  line('M-5-21A7 7 0 0 1 0-24', '#ffffff', 1.8, 0.75);

// The reel that the tape comes off, 92 across about (0, 0), and the stand it turns on.
const REEL =
  oval(0, 0, 46, '#1a1b12') +
  oval(0, 0, 44.5, DRAB[1]) +
  oval(0, 0, 36, '#d9c99c') +
  `<path d="${ring(0, 0, 33)}${ring(0, 0, 29.5)}${ring(0, 0, 26)}${ring(0, 0, 22.5)}${ring(0, 0, 19)}" style="stroke:#a89468;stroke-width:1"/>` +
  // its three spokes, over the wound paper
  [0, 120, 240]
    .map((a) => {
      const [p, q] = [go(0, 0, a - 11, 45), go(0, 0, a + 11, 45)];
      const [s, t] = [go(0, 0, a + 40, 13), go(0, 0, a - 40, 13)];
      return (
        area(
          `M${p.map(fx).join(' ')}L${q.map(fx).join(' ')}L${s.map(fx).join(' ')}L${t.map(fx).join(' ')}Z`,
          DRAB[0]
        ) +
        line(
          `M${go(0, 0, a - 8, 42)
            .map(fx)
            .join(' ')}L${go(0, 0, a - 30, 13)
            .map(fx)
            .join(' ')}`,
          DRAB[2],
          1.4
        )
      );
    })
    .join('') +
  `<circle r="45" style="stroke:${DRAB[0]};stroke-width:3.6"/>` +
  `<path d="M-44-9A45 45 0 0 1-14-42.7" style="stroke:${DRAB[2]};stroke-width:2.2;stroke-linecap:round"/>` +
  oval(0, 0, 13, DRAB[0]) +
  oval(0, 0, 7.5, BRASS[1]) +
  oval(-0.5, -0.8, 6.5, BRASS[0]) +
  line('M-3.5 0H3.5M0-3.5V3.5', '#5a3f14', 1.4);

// ---------- what's round it ----------

// A lamp hung from the ceiling, its shade 120 wide, enamel green outside and white within; its flex comes down to (0, 0).
const HANGING_LAMP =
  box(-7, -4, 14, 10, '#1c1d13', 2) +
  area('M-9 5H9L13 12H-13Z', '#2c4a38') +
  area('M-13 12H13C20 26 44 30 58 44H-58C-44 30-20 26-13 12Z', '#2f5a42') +
  area('M4 12H13C20 26 44 30 58 44H20C14 32 8 24 4 12Z', '#1d3b2b') +
  line('M-14 16C-22 28-42 32-53 42', '#6fa283', 2.6) +
  oval(0, 44, 59, '#1d3b2b', 7.5) +
  oval(0, 44.5, 55, '#f6edcf', 6) +
  oval(0, 46, 40, '#fff6d8', 4.6) +
  oval(0, 46.5, 8, '#ffffff', 5);

// A lamp for the desk: a green glass shade on a brass stem, 110 wide and 118 tall, standing on (0, 0).
const DESK_LAMP =
  oval(0, -2, 30, '#0c0d07', 5, 0.5) +
  area('M-26-3Q-26-10-10-11H10Q26-10 26-3Q0 3-26-3Z', BRASS[1]) +
  area('M-24-5Q-22-11-9-12H9Q22-11 24-5Q0 0-24-5Z', BRASS[0]) +
  line('M-18-8Q-8-11 4-10.5', BRASS[2], 1.6) +
  line('M0-10V-70', BRASS[1], 6) +
  line('M-1-10V-70', BRASS[0], 3.6) +
  line('M-2-14V-66', BRASS[2], 1) +
  area(ring(0, -40, 5), BRASS[0]) +
  oval(0, -40, 5, 'url(#bk-ball)') +
  line('M20-72V-50', BRASS[1], 1.2) +
  area(ring(20, -48, 2.4), BRASS[0]) +
  oval(0, -72, 47, '#fff2b8', 5, 0.95) +
  area('M-52-76Q-52-108-30-110H30Q52-108 52-76Q0-66-52-76Z', '#2f8a5c') +
  area('M12-110H30Q52-108 52-76Q34-72 18-71Q28-92 12-110Z', '#1d6240') +
  area('M-44-84Q-42-104-27-106Q-10-107 6-106Q-24-100-30-84Q-38-82-44-84Z', '#8fe0b0', 0.75) +
  line('M-52-76Q0-66 52-76', '#b8f0cc', 2, 0.8) +
  area('M-6-117H6V-109H-6Z', BRASS[0]) +
  oval(0, -118, 4.5, BRASS[0], 3);

// The telephone, black and shiny, 92 wide and 62 tall, standing on (0, 0): its body, and the receiver that jumps when it rings.
const TELEPHONE =
  oval(0, -1, 48, '#000', 5, 0.45) +
  area('M-44-2Q-42-22-26-32L-19-44H19L26-32Q42-22 44-2Q0 5-44-2Z', '#1b1c17') +
  area('M8-44H19L26-32Q42-22 44-2Q28 1 14 1Q26-22 8-44Z', '#0c0d09') +
  line('M-39-6Q-36-22-23-30L-17-41', '#6b7062', 2.4, 0.9) +
  area('M-21-44H-12V-52H-21ZM12-44H21V-52H12Z', '#24261f') +
  oval(0, -19, 17, '#0c0d09', 15.5) +
  oval(0, -19.5, 15.5, '#d8cda6', 14) +
  oval(0, -19.5, 15.5, 'url(#bk-ball)', 14, 0.5) +
  area(
    Array.from({ length: 10 }, (_, i) => {
      const [x, y] = go(0, -19.5, -140 + i * 28, 10.8);
      return ring(x, y * 0.92 - 1.5, 2.2);
    }).join(''),
    '#1b1c17'
  ) +
  oval(0, -19.5, 5.2, '#1b1c17', 4.7) +
  oval(0, -19.5, 3.6, '#a8322e', 3.2);
const RECEIVER =
  area(
    'M-42-50Q-46-62-36-65H36Q46-62 42-50Q38-46 27-47Q25-55 18-56H-18Q-25-55-27-47Q-38-46-42-50Z',
    '#1b1c17'
  ) +
  area('M10-65H36Q46-62 42-50Q38-46 27-47Q25-55 18-56H8Q14-60 10-65Z', '#0c0d09') +
  line('M-36-61.5Q-20-63.5 14-62.5', '#7d8274', 2.2, 0.9);

// A brown teapot in a knitted cosy, 74 wide and 58 tall, standing on (0, 0).
const TEAPOT =
  oval(0, -1, 34, '#000', 4, 0.4) +
  line('M-24-36C-46-40-46-10-24-12', '#5b2f1c', 6) +
  line('M-25-37C-43-39-44-14-27-13', '#a8643c', 1.6, 0.8) +
  area('M22-14C32-16 32-30 42-36L37-42C28-38 26-32 21-30Z', '#7a4226') +
  line('M24-30Q30-34 36-39', '#c98a5a', 1.6, 0.8) +
  area('M-25-4C-34-20-26-42 0-43C26-42 34-20 25-4Q0 2-25-4Z', '#b0503a') +
  // the cosy's stripes, and its stitches
  area('M-29.5-14Q0-7 29.5-14L30-21Q0-14-30-21Z', '#e8d6a6') +
  area('M-28.5-27Q0-20 28.5-27L25.5-33Q0-26-25.5-33Z', '#3f7058') +
  line(
    'M-24-9l3 3l3-3l3 3l3-3l3 3l3-3l3 3l3-3l3 3l3-3l3 3l3-3l3 3l3-3l3 3l3-3M-26-17l3 3l3-3l3 3l3-3l3 3l3-3l3 3l3-3l3 3l3-3l3 3l3-3l3 3l3-3l3 3l3-3l3 3M-18-36l3 3l3-3l3 3l3-3l3 3l3-3l3 3l3-3l3 3l3-3l3 3l3-3',
    '#1a0d06',
    0.9,
    0.4
  ) +
  area('M14-41C30-36 34-20 25-4Q18-1 10 0Q26-22 14-41Z', '#1a0d06', 0.26) +
  area(ring(0, -48, 5.5), '#e8d6a6') +
  line('M-3-52l6 8M3-52l-6 8M-5-48h10', '#b0503a', 1);

// A cup of tea on its saucer, 44 wide and 26 tall, standing on (0, 0).
const TEACUP =
  oval(0, -2, 23, '#c9bd98', 4.5) +
  oval(0, -3, 21.5, '#f4eccd', 3.8) +
  line('M13-19C24-22 24-9 12-9', '#d9cda8', 3) +
  area('M-15-23H15C15-11 9-4 5-3H-5C-9-4-15-11-15-23Z', '#f4eccd') +
  area('M5-23H15C15-11 9-4 5-3H1C8-9 8-17 5-23Z', '#cbbf98') +
  line('M-14-18Q0-14.5 14.5-18', '#3f7058', 1.8) +
  oval(0, -23, 15, '#d9cda8', 3.2) +
  oval(0, -22.7, 13, '#8a4f24', 2.3);

// A clock for the wall, 52 across about (0, 0), saying five past four.
const CLOCK =
  oval(1.5, 3, 27, '#000', 27, 0.35) +
  oval(0, 0, 26, '#3a2616') +
  oval(-0.5, -0.8, 24.5, '#7a5030') +
  oval(0, 0, 21, '#2b1b0f') +
  oval(0, 0, 20, '#f4eccd') +
  `<circle r="16.5" style="stroke:#33301f;stroke-width:3;stroke-dasharray:1.1 ${fx((16.5 * Math.PI) / 6 - 1.1)};stroke-dashoffset:.55;stroke-linecap:butt"/>` +
  line('M0 0L8 4.5M0 0L8-12.5', '#2b2a1c', 2.4) +
  oval(0, 0, 2.4, '#2b2a1c');

/** A stack of small drawers for index cards, `a` across and `b` down, each 24 x 17, standing on (0, 0) at its left foot. `open`: the number of one that's lit up (-1: none). */
const cardBox = (a, b, open = -1) => {
  const [w, h] = [a * 24 + 6, b * 17 + 6];
  let out = box(0, -h, w, h, '#4a3018', 2) + box(0, -h, w, 2.4, '#8a6038', 1);
  for (let i = 0; i < a * b; i++) {
    const [x, y] = [3 + (i % a) * 24, -h + 3 + Math.floor(i / a) * 17];
    out +=
      box(x + 1, y + 1, 22, 15, '#2b1a0c', 1) +
      box(x + 1.5, y + 1, 21, 14, i === open ? '#a87848' : '#7a5030', 1) +
      line(`M${x + 3} ${y + 2.2}H${x + 21}`, '#b98a58', 0.9, 0.8) +
      box(x + 6, y + 4, 12, 5, '#e8dcb4', 0.5) +
      line(`M${x + 8} ${y + 6.5}h${3 + ((i * 5) % 6)}`, '#8a7d58', 1) +
      area(ring(x + 12, y + 12, 1.3), BRASS[0]);
  }
  return out;
};

/** Folders of papers lying in a pile, tied with tape: 66 wide, `n` of them, standing on (0, 0) in the middle. */
const folders = (n) => {
  const tones = ['#a8824a', '#8d9463', '#c9a86a', '#7a6a42', '#a35c3c'];
  let out = '';
  for (let i = 0; i < n; i++) {
    const [y, x, w] = [-i * 7, ((i * 7) % 5) - 2, 62 - ((i * 5) % 7)];
    out +=
      box(x - w / 2, y - 6.5, w, 6.5, tones[i % 5], 1) +
      box(x - w / 2 + 2, y - 4.6, w - 3, 2.7, '#f0e6c4', 0.6) +
      line(`M${x - w / 2 + 1} ${y - 6}h${w - 2}`, '#fff', 0.8, 0.25);
  }
  return out + line(`M-9 0V${-n * 7}M-9 ${-n * 7}q-7-6-9-1t9 1q7-6 9-1t-9 1`, '#a3302c', 2);
};

// A jar of pencils, 26 wide and 74 tall, standing on (0, 0).
const PENCILS =
  oval(0, -30, 13, '#93a3a8', 2.4) +
  oval(0, -30, 11, '#2f3a3d', 1.6) +
  [
    [-6, -12, '#d9a441'],
    [-1, -3, '#a3302c'],
    [5, 10, '#3f7058'],
    [2, 3, '#d9a441'],
  ]
    .map(
      ([x, a, c], i) =>
        `<g transform="translate(${x} -16) rotate(${a})">${box(-2, -38 - i * 2, 4, 38, c)}${box(-2, -38 - i * 2, 1.4, 38, '#fff', 0, 0.3)}${area(`M-2 ${-38 - i * 2}L0 ${-45 - i * 2}L2 ${-38 - i * 2}Z`, '#ecd0a0')}${area(`M-.7 ${-42.6 - i * 2}L0 ${-45 - i * 2}L.7 ${-42.6 - i * 2}Z`, '#2b2a1c')}</g>`
    )
    .join('') +
  area('M-13-30Q0-27 13-30L11 0H-11Z', '#6a7a80') +
  area('M4-28.5Q9-29 13-30L11 0H3Z', '#465459') +
  line('M-9-25L-8-4', '#b7c6ca', 2, 0.8);

/** A sheet of squared paper, `a` squares by `b`, 6 to a square, from (0, 0): `share` of them (0 to 1) filled in with `ink`, a colour. `r` picks which. */
function squares(r, a, b, ink, share) {
  const [w, h] = [a * 6 + 8, b * 6 + 8];
  let [grid, full] = ['', ''];
  for (let i = 0; i <= a; i++) grid += `M${4 + i * 6} 4V${h - 4}`;
  for (let j = 0; j <= b; j++) grid += `M4 ${4 + j * 6}H${w - 4}`;
  for (let j = 0; j < b; j++)
    for (let i = 0; i < a; i++) if (r() < share) full += `M${4 + i * 6} ${4 + j * 6}h6v6h-6Z`;
  return (
    area(`M1.5 2H${w + 1.5}V${h + 2}H1.5Z`, '#000', 0.35) +
    box(0, 0, w, h, '#ece2c0') +
    area(full, ink, 0.85) +
    line(grid, '#8f9a72', 0.6)
  );
}
/** A sheet of writing nobody can read, on paper of a colour: `w` x `h` from (0, 0), some of it underlined in red. (`r`: how long each word is.) */
function writing(r, w, h, colour = '#f0e6c6') {
  let [text, red] = ['', ''];
  for (let y = 8; y < h - 4; y += 5) {
    let x = 5;
    while (x < w - 8) {
      const l = between(r, 3, 9);
      if (r() < 0.12) red += `M${fx(x)} ${y + 1.8}h${fx(l)}`;
      text += `M${fx(x)} ${y}h${fx(Math.min(l, w - 5 - x))}`;
      x += l + 2.6;
    }
  }
  return (
    area(`M1.5 2H${w + 1.5}V${h + 2}H1.5Z`, '#000', 0.35) +
    box(0, 0, w, h, colour) +
    line(text, '#6b6848', 1.3) +
    line(red, '#c2452f', 1.2)
  );
}

/**
 * A board of cork with the case pinned to it by `r`, `w` x `h` units from (0, 0):
 * sheets of squares, notes, a line of signs worked out, and red string from
 * one to the next. As many as there's room for.
 */
function pinboard(r, w, h) {
  let specks = '';
  for (let i = 0; i < (w * h) / 90; i++) specks += `M${fx(r() * w)} ${fx(r() * h)}h.01`;
  // the sheets: a row or two of them, each a little askew
  const rows = Math.max(1, Math.round(h / 74));
  const cols = Math.max(2, Math.round(w / 62));
  const [cw, ch] = [w / cols, h / rows];
  let sheets = '';
  const pins = [];
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const kind = (i * 2 + j * 3) % 5;
      const [x, y] = [(i + 0.5) * cw + between(r, -4, 4), (j + 0.5) * ch + between(r, -4, 4)];
      const [sw, sh, art] = [
        [50, 50, () => squares(r, 7, 7, '#33402a', 0.3)],
        [42, 52, () => writing(r, 42, 52)],
        [56, 38, () => squares(r, 8, 5, '#b0503a', 0.24)],
        // signs, and what they stand for: an arrow, and a line for each
        [
          52,
          42,
          () =>
            area('M1.5 2H53.5V44H1.5Z', '#000', 0.35) +
            box(0, 0, 52, 42, '#e4d8ae') +
            [0, 1, 2, 3].map((n) => put(sign(n * 3 + i, '#3a3a26', 2.6), 9 + n * 11.5, 11, 0.42)).join('') +
            line(
              'M9 18V25M20.5 18V25M32 18V25M43.5 18V25M7.5 23L9 25.5L10.5 23M19 23L20.5 25.5L22 23M30.5 23L32 25.5L33.5 23M42 23L43.5 25.5L45 23',
              '#c2452f',
              1.2
            ) +
            line('M5.5 33H12.5M17 33H24M28.5 33H35.5M40 33H47', '#3a3a26', 2),
        ],
        [44, 48, () => writing(r, 44, 48, '#dfe4c2')],
      ][kind];
      sheets += `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(between(r, -6, 6))}) translate(${-sw / 2} ${-sh / 2})">${art()}</g>`;
      pins.push([x + between(r, -4, 4), y - sh / 2 + 5]);
    }
  // the string: round some of the pins
  const path = shuffled(r, pins).slice(0, Math.min(pins.length, 6));
  return (
    area(`M-5-3H${w + 9}V${h + 9}H-5Z`, '#000', 0.32) +
    box(-6, -6, w + 12, h + 12, '#4a3018', 2) +
    line(`M-5-5H${w + 5}`, '#8a6038', 1.4) +
    box(0, 0, w, h, '#8a6a42') +
    line(specks, '#6b4f2c', 1.6, 0.8) +
    sheets +
    line(`M${path.map(([x, y]) => `${fx(x)} ${fx(y)}`).join('L')}`, '#d8412c', 1.3) +
    pins
      .map(
        ([x, y], i) =>
          oval(x + 0.8, y + 1.2, 2.4, '#000', 2.4, 0.4) +
          oval(x, y, 2.6, ['#d8412c', '#e6c04a', '#4f9a72'][i % 3]) +
          oval(x - 0.8, y - 0.9, 0.9, '#fff', 0.9, 0.85)
      )
      .join('')
  );
}

// ---------- the room ----------

/** The number `t` of the way (0 to 1) from a to b. */
const mixAt = (a, b, t) => a + (b - a) * t;

/** Where the parts of the room go, in a window of this shape and size. */
function deskPlan() {
  const { W, H, M, wide } = view();
  // the machine, px a unit: nearly as wide as a phone, or half as tall as a wide screen
  const k = wide
    ? Math.min((H * 0.47) / 244, (W * 0.42) / 300)
    : Math.min((W * 0.945) / 300, (H * 0.37) / 244);
  const mx = W / 2 - 150 * k;
  const my = H * (wide ? 0.978 : 0.957) - 244 * k;
  return {
    W,
    H,
    M,
    wide,
    k,
    mx, // the machine's left side and its top
    my,
    back: H * (wide ? 0.745 : 0.865), // where the desk meets the wall
    lip: H * (wide ? 0.985 : 0.978), // the desk's front edge
    reels: my - 66 * k, // the top of the reels
    lk: (M * (wide ? 0.34 : 0.4)) / 120, // the lamp over it all, px a unit
    ly: M * (wide ? 0.035 : 0.05), // where its flex ends
  };
}

/** The wall of painted boards, and the desk. */
function deskRoom(r, { W, H, M, back, lip, wide }) {
  // the boards of the wall, not all quite the same colour
  const bw = M * 0.13;
  const tones = ['', '', ''];
  let [seams, lit, nails] = ['', '', ''];
  for (let x = ((W / 2) % bw) - bw * 1.5; x < W; x += bw) {
    tones[Math.floor(r() * 3)] += `M${fx(x)} 0h${fx(bw)}V${fx(back)}h${fx(-bw)}Z`;
    seams += `M${fx(x)} 0V${fx(back)}`;
    lit += `M${fx(x + bw * 0.045)} 0V${fx(back)}`;
    const y = back * between(r, 0.1, 0.9);
    nails += ring(x + bw * 0.2, y, M * 0.0028) + ring(x + bw * 0.8, y, M * 0.0028);
  }
  // the desk's grain
  let grain = '';
  for (let i = 0, n = Math.round((W * (H - back)) / (M * M * 0.012)); i < n; i++) {
    const [x, y, l] = [r() * W, between(r, back, lip), M * between(r, 0.08, 0.3)];
    grain += `M${fx(x)} ${fx(y)}q${fx(l / 2)} ${fx(M * between(r, -0.004, 0.004))} ${fx(l)} 0`;
  }
  const rail = back - M * (wide ? 0.05 : 0.04); // the skirting, just above the desk
  return (
    area(tones[0], '#4a5033') +
    area(tones[1], '#444a2f') +
    area(tones[2], '#505638') +
    line(seams, '#24281a', M * 0.005) +
    line(lit, '#6c7349', M * 0.002, 0.8) +
    area(nails, '#2a2e1e') +
    box(0, rail, W, back - rail, '#3a4027') +
    box(0, rail, W, M * 0.005, '#737a4e') +
    // the desk: its top, its front edge
    box(0, back, W, lip - back, '#5e3f26') +
    line(grain, '#472d19', M * 0.0028, 0.8) +
    box(0, back, W, M * 0.02, '#1a0f07', 0, 0.45) +
    line(`M0 ${fx(back)}H${W}`, '#8a6040', M * 0.003) +
    box(0, lip, W, H - lip + 2, '#3a2413') +
    line(`M0 ${fx(lip)}H${W}`, '#a87a50', M * 0.0045)
  );
}

/** A shelf on two brackets, its board at (x, y), `w` wide and `t` thick, with `things` on it: [drawing, where along it (0 to 1), px a unit] each. */
function shelf(x, y, w, t, things) {
  return (
    box(x, y + t, w, t * 1.2, '#000', 0, 0.3) +
    [0.12, 0.88]
      .map((at) =>
        area(
          `M${fx(x + w * at - t * 0.35)} ${fx(y + t)}h${fx(t * 0.7)}v${fx(t * 2.2)}q${fx(-t * 0.35)} ${fx(t * 0.7)} ${fx(-t * 0.7)} 0Z`,
          '#1f2114'
        )
      )
      .join('') +
    things.map(([art, at, q]) => put(art, x + w * at, y + 0.5, q)).join('') +
    box(x - t * 0.4, y, w + t * 0.8, t, '#6b4a2c', t * 0.15) +
    box(x - t * 0.4, y, w + t * 0.8, t * 0.3, '#a87a4c', t * 0.15)
  );
}

/** The dark that lies over the room, `W` x `H` px, but for pools of light. `lights`: [x, y, how far, how bright (0 to 1), how far up and down] each. */
function lateNight(W, H, lights) {
  return (
    `<mask id="bk-dark" maskUnits="userSpaceOnUse" x="0" y="0" width="${fx(W)}" height="${fx(H)}">${box(0, 0, W, H, '#fff')}${lights.map(([x, y, q, b, ry = q]) => `<ellipse cx="${fx(x)}" cy="${fx(y)}" rx="${fx(q)}" ry="${fx(ry)}" style="fill:url(#bk-pool);fill-opacity:${b}"/>`).join('')}</mask>` +
    `<rect width="${fx(W)}" height="${fx(H)}" mask="url(#bk-dark)" style="fill:#080a04;fill-opacity:.82"/>`
  );
}

/** What's on the wall and the desk (`p`: deskPlan's measurements), and where: { art, steam: [x, y, size] of the tea's, phone: [x, y, px a unit], lamp: the same, if there's one on the desk }. */
function deskThings(r, p) {
  const { W, H, M, wide, k, mx, back, lip, reels } = p;
  if (!wide) {
    // over the machine: the board, and a shelf under it
    const t = M * 0.022;
    const q = M * 0.0029; // px a unit for what stands on the shelf
    const sy = Math.min(reels - M * 0.075, H * 0.49);
    const top = H * 0.145;
    const bh = sy - M * 0.27 - top;
    const u = (W * 0.88) / 250;
    const x = W * 0.05;
    const w = W * 0.9;
    let art = '';
    if (bh > M * 0.2) art = put(pinboard(r, 250, bh / u), W * 0.06, top, u);
    else {
      // a tablet hasn't the height for it: a clock and a smaller board, either side of the lamp
      const b = (W * 0.23) / 128;
      art =
        put(CLOCK, W * 0.155, H * 0.165, M * 0.0034) +
        put(pinboard(r, 128, 118), W * 0.735, H * 0.165 - 59 * b, b);
    }
    art += shelf(x, sy, w, t, [
      [cardBox(3, 2, 2), 0.02, q],
      [folders(4), 0.38, q * 0.92],
      [TEAPOT, 0.595, q],
      [TELEPHONE, 0.87, q * 0.86],
    ]);
    // on the desk: a pencil and a paper clip in front of the machine
    const y = mixAt(p.my + 244 * k, lip, 0.45);
    const pk = M * 0.0024;
    art +=
      `<g transform="translate(${fx(W * 0.2)} ${fx(y)}) rotate(86) scale(${fx(pk)})">${box(-2, 0, 4, 44, '#d9a441')}${box(-2, 0, 1.4, 44, '#f0cd7c')}${area('M-2 0L0-7L2 0Z', '#ecd0a0')}${area('M-.8-4L0-7L.8-4Z', '#2b2a1c')}${box(-2, 44, 4, 3, '#b7c6ca')}${box(-2, 47, 4, 5, '#c97a6a', 1.5)}</g>` +
      put(
        line('M0 0H10Q14 0 14 4T10 8H-3Q-6 8-6 5.5T-3 3H9', '#c9d3d6', 1.4),
        W * 0.78,
        y - 4 * pk,
        pk * 1.2
      );
    const tea = [x + w * 0.595 + 40 * q, sy - 40 * q, M * 0.05]; // (from the spout)
    return { art, steam: tea, phone: [x + w * 0.87, sy, q * 0.86] };
  }
  // a wide screen: the board to the left of the machine, shelves to its right, things on the desk
  const side = mx - M * 0.05; // how much room there is at each side
  const bw = Math.min(side - M * 0.06, M * 0.72);
  const top = H * 0.12;
  const bh = Math.min(H * 0.36, back - top - M * 0.2);
  const u = Math.min(bh / 130, bw / 122);
  let art = put(pinboard(r, bw / u, bh / u), side - bw + M * 0.02, top, u);
  const x0 = W - side - M * 0.02;
  const t = M * 0.016;
  const q = M * 0.0021;
  const [y1, y2] = [H * 0.3, H * 0.52];
  const roomy = bw > M * 0.45;
  art +=
    shelf(x0, y1, bw, t, [
      [cardBox(roomy ? 4 : 3, 2, 2), 0.03, q],
      [folders(5), roomy ? 0.66 : 0.8, q * 0.95],
      ...(roomy ? [[PENCILS, 0.92, q * 0.9]] : []),
    ]) +
    shelf(x0, y2, bw, t, [
      [folders(3), 0.16, q],
      [TEAPOT, roomy ? 0.44 : 0.6, q * 1.1],
      [cardBox(2, 2), roomy ? 0.68 : 0.78, q * 0.9],
    ]);
  const dy = mixAt(back, lip, 0.42); // where things stand on the desk
  const dk = M * 0.0026;
  const lamp = [Math.max(side * 0.36, 60 * dk), dy + M * 0.03, dk * 1.05];
  const phone = [W - side * 0.5, dy + M * 0.045, dk * 0.98];
  const cup = [side * 0.8, dy + M * 0.075, dk];
  art += put(DESK_LAMP, ...lamp) + put(TEACUP, ...cup) + put(TELEPHONE, ...phone);
  // sheets lying on the desk, seen from low down
  const flat = (g, x, y, a) =>
    `<g transform="translate(${fx(x)} ${fx(y)}) scale(${fx(dk)} ${fx(dk * 0.42)}) rotate(${a})">${g}</g>`;
  art =
    art +
    flat(squares(r, 7, 7, '#33402a', 0.3), side * 0.5, dy + M * 0.075, -9) +
    (side > M * 0.45 ? flat(writing(r, 46, 56), W - side * 0.98, dy + M * 0.05, 12) : '');
  return { art, steam: [cup[0], cup[1] - 24 * dk, M * 0.05], phone, lamp };
}

const CELL = 27; // from one sign on a wheel to the next
// The win's wheels stop one after another: when each does (s), and how many
// signs down it the star is that it stops at. (The machine's thumps in the
// CSS, bk-thump, are at the same moments.)
const LOCKS = [0.6, 0.95, 1.3, 1.65, 2];
const STARS = [9, 14, 19, 25, 30];
/** The machine's wheel number `i`, behind its window: a strip of signs that goes by, and a star far down it. `k` px a unit; (ox, oy): the machine's corner, in px. */
function wheel(i, k, ox, oy) {
  const order = [0, 5, 3, 8, 1, 10].map((n) => (n + i * 3) % SIGNS.length); // the six signs it shows, over and over
  const { y, w, h } = WINDOW;
  const last = STARS[i] + 4;
  let art = '';
  let [gaps, edges, mill] = ['', '', ''];
  for (let n = -1; n <= last; n++) {
    const cy = h / 2 + n * CELL;
    gaps += `M2 ${cy - CELL / 2}H${w - 2}`;
    edges += `M2 ${cy - CELL / 2 + 1.3}H${w - 2}`;
    art +=
      n === STARS[i]
        ? put(area(STAR, '#ffd95e'), w / 2, cy, 1.05)
        : put(sign(order[(n + 6) % 6], '#efe6c4', 2.9), w / 2, cy, 0.9);
  }
  // (its edges are milled, like a coin's)
  const [top, tall] = [h / 2 - CELL * 1.5, CELL * (last + 2)];
  for (let v = top + 1.7; v < top + tall; v += 3.375) mill += `M.6 ${fx(v)}h3.4M${w - 4} ${fx(v)}h3.4`;
  return el(
    'bk-window',
    {
      left: `${fx(ox + (WHEELS[i] - w / 2) * k)}px`,
      top: `${fx(oy + (y - h / 2) * k)}px`,
      width: `${fx(w * k)}px`,
      height: `${fx(h * k)}px`,
    },
    sprite(
      'bk-reel',
      0,
      top * k,
      w * k,
      tall * k,
      `0 ${fx(top)} ${w} ${fx(tall)}`,
      box(0, top, w, tall, '#1d1e15') +
        box(4.6, top, w - 9.2, tall, '#2a2b1f') +
        line(mill, '#8d8a6a', 1.2) +
        line(gaps, '#000', 1.6, 0.7) +
        line(edges, '#55573f', 0.7) +
        art,
      {
        '--c': `${fx(CELL * k)}px`,
        '--star': STARS[i],
        '--lock': `${LOCKS[i]}s`,
        '--d': `${[6, 9.6, 14.4, 12, 7.2][i]}s`,
        '--delay': `${-[0, 3.1, 7.7, 1.3, 5.2][i]}s`,
      }
    ) + '<i class="bk-round"></i>'
  );
}

/** The machine's lamp number `i`, lit: its glow, the glass, the sign on it. About (0, 0), 40 across. */
const litLamp = (i) =>
  oval(0, 0, 20, 'url(#bk-glow)') +
  oval(0, 0, 9.4, '#ffe9a0') +
  oval(-1.5, -2, 5.5, '#fffbe2') +
  put(sign(i * 5 + 2, '#a8641c', 3), 0, 0, 0.46);

// The machine is in a box of its own, 340 x 316 units (its reels stick up over
// it). The box's corner is this far to the left of the machine's own, and up.
const OUT = 20;
const UP = 66;
/** The machine at work, its corner at (x, y) px and `k` px a unit: its wheels click round, one lamp after another lights (`r` picks them), and tape runs from reel to reel. */
function cipherMachine(r, x, y, k) {
  const [ox, oy] = [OUT * k, UP * k];
  let m = sprite(
    'bk-still',
    0,
    0,
    340 * k,
    316 * k,
    `${-OUT} ${-UP} 340 316`,
    MACHINE + put(HEAD, 150, 13, 1)
  );
  // the tape across it from one reel to the other
  const [paper, long] = tape(3);
  const from = 36;
  m += el(
    'bk-tape',
    {
      left: `${fx(ox + from * k)}px`,
      top: `${fx(oy - 10 * k)}px`,
      width: `${fx((300 - from * 2) * k)}px`,
      height: `${fx(16 * k)}px`,
    },
    sprite('bk-run', -long * k, 0, long * 3 * k, 16 * k, `0 -8 ${fx(long * 3)} 16`, paper, {
      '--l': `${fx(long * k)}px`,
    })
  );
  for (const at of [from, 300 - from])
    m += sprite('bk-spool', ox + (at - 32) * k, 0, 64 * k, 64 * k, '-46 -46 92 92', REEL);
  m += sprite('bk-still', ox + 108 * k, oy - 32 * k, 84 * k, 50 * k, '-42 -45 84 50', HEAD_FRONT);
  for (let i = 0; i < 5; i++) m += wheel(i, k, ox, oy);
  // a lamp lights up every second, never the same one twice running
  const some = shuffled(r, [...LAMPS.keys()]).slice(0, 12);
  some.forEach((i, n) => {
    const [left, top] = [ox + (LAMPS[i][0] - 20) * k, oy + (LAMPS[i][1] - 20) * k];
    m += sprite('bk-lamp', left, top, 40 * k, 40 * k, '-20 -20 40 40', litLamp(i), { '--delay': `${-n}s` });
  });
  // (and the win's lights go here)
  m += '<div class="bk-lights"></div>';
  return el(
    'bk-machine',
    {
      left: `${fx(x - ox)}px`,
      top: `${fx(y - oy)}px`,
      width: `${fx(340 * k)}px`,
      height: `${fx(316 * k)}px`,
    },
    m
  );
}
/** Steam off hot tea: puffs `s` px across that go up from (x, y), one after another, each its own way (`r`). */
function steaming(r, [x, y, s]) {
  let h = '';
  for (let i = 0; i < 3; i++)
    h += el('bk-steam', {
      left: `${fx(x - s / 2)}px`,
      top: `${fx(y - s / 2)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--dx': `${fx(s * between(r, 0.1, 0.7))}px`,
      '--dy': `${fx(-s * between(r, 1.8, 2.4))}px`,
      '--d': '5.4s',
      '--delay': `${fx(-i * 1.8)}s`,
      '--rest': fx((i + 0.5) / 3),
    });
  return h;
}

/** A desk at night in a codebreakers' office: the machine at work, tape running through it, the case pinned to a board. */
function codebreaker(r) {
  const p = deskPlan();
  const { W, H, M, wide, k, mx, my, lk, ly, back } = p;
  const things = deskThings(r, p);
  layout.code = { ...p, phone: things.phone };
  const cx = W / 2;
  const bulb = ly + 46 * lk;
  const lights = [
    [cx, bulb, M * 0.5, 1, M * 0.2],
    [
      cx,
      mixAt(bulb, my, 0.6),
      wide ? Math.max(M * 0.95, W * 0.54) : M * 0.78,
      0.9,
      (my - bulb) * (wide ? 1.3 : 0.95),
    ],
    [cx, my + 120 * k, wide ? M * 0.8 : M * 0.8, 0.95, 230 * k],
    ...(things.lamp
      ? [[things.lamp[0], things.lamp[1] - 50 * things.lamp[2], M * 0.42, 0.95, M * 0.34]]
      : []),
  ];
  let h =
    defs(PAINT) +
    screen(
      deskRoom(r, p) +
        things.art +
        lateNight(W, H, lights) +
        // the lamp's light, falling
        area(
          `M${fx(cx - 50 * lk)} ${fx(bulb)}H${fx(cx + 50 * lk)}L${fx(cx + (wide ? M * 0.62 : W * 0.62))} ${fx(back)}H${fx(cx - (wide ? M * 0.62 : W * 0.62))}Z`,
          'url(#bk-cone)'
        ) +
        line(`M${fx(cx)} 0V${fx(ly)}`, '#12130c', M * 0.008) +
        put(HANGING_LAMP, cx, ly, lk) +
        oval(cx, bulb, 95 * lk, 'url(#bk-bulb)', 42 * lk) +
        (things.lamp
          ? oval(
              things.lamp[0],
              things.lamp[1] - 66 * things.lamp[2],
              90 * things.lamp[2],
              'url(#bk-bulb)',
              60 * things.lamp[2]
            )
          : '')
    );
  h += steaming(r, things.steam);
  // (the win's first pieces go here, behind the machine: while there are any, its wheels spin and stop at a star)
  h += '<div class="bk-behind"></div>';
  // the telephone's receiver, by itself: it jumps when it rings
  const [px, py, pk] = things.phone;
  h += sprite('bk-receiver', px - 46 * pk, py - 68 * pk, 92 * pk, 26 * pk, '-46 -68 92 26', RECEIVER);
  h += cipherMachine(r, mx, my, k);
  return h;
}

const PAINT =
  // a ball lit from the upper left, dark glass, a lens
  rad(
    'bk-ball',
    [
      [0, '#fff', 0.34],
      [0.35, '#fff', 0],
      [0.35, '#0a0b06', 0],
      [1, '#0a0b06', 0.6],
    ],
    0.34,
    0.28,
    0.78
  ) +
  rad(
    'bk-glass',
    [
      [0, '#8a7a45', 0.75],
      [0.5, '#4a4226', 0.5],
      [1, '#0c0b06', 0.5],
    ],
    0.36,
    0.3,
    0.75
  ) +
  rad(
    'bk-lens',
    [
      [0, '#b9e0c0', 0.75],
      [0.6, '#5c8f72', 0.55],
      [1, '#16281e', 0.9],
    ],
    0.4,
    0.36,
    0.7
  ) +
  // the glow of a lamp, of a bulb; the cone of light under it; a pool of light (a hole in the dark)
  rad('bk-glow', [
    [0, '#ffe08a', 0.95],
    [0.45, '#ffc44d', 0.5],
    [1, '#ffb02e', 0],
  ]) +
  rad('bk-bulb', [
    [0, '#fff3c4', 0.85],
    [0.3, '#ffe39a', 0.35],
    [1, '#ffd873', 0],
  ]) +
  rad('bk-green', [
    [0, '#9dffa0', 0.9],
    [0.4, '#5fe080', 0.4],
    [1, '#5fe080', 0],
  ]) +
  lin('bk-cone', [
    [0, '#ffeaa8', 0.3],
    [0.55, '#ffe08a', 0.1],
    [1, '#ffe08a', 0.02],
  ]) +
  rad('bk-pool', [
    [0, '#000'],
    [0.45, '#000', 0.8],
    [1, '#000', 0],
  ]);

// ---------- the win ----------

/**
 * A curl of tape along the x axis from (0, 0): `n` half turns, `p` along
 * between them, `a` up and down at its loose end (less where it starts), `w`
 * wide. We see its front on the way down and its back on the way up.
 */
function curl(n, p, a, w, front, back) {
  /** Where turn number `i` starts: [x, y]. */
  const at = (i) => [i * p, (i % 2 ? 1 : -1) * a * (0.35 + 0.65 * Math.min(1, i / (n * 0.6)))];
  let [fronts, backs, marks] = ['', '', ''];
  for (let i = 0; i < n; i++) {
    const [[x0, y0], [x1, y1]] = [at(i), at(i + 1)];
    const d = x1 - x0;
    /** The turn's line, `s` along from its edge; `on`: the start of it. */
    const down = (s, on) =>
      `${on}${fx(x0 + s)} ${fx(y0)}C${fx(x0 + s + d * 0.36)} ${fx(y0)} ${fx(x0 + s + d * 0.64)} ${fx(y1)} ${fx(x1 + s)} ${fx(y1)}`;
    const face = `${down(0, 'M')}L${fx(x1 + w)} ${fx(y1)}C${fx(x0 + w + d * 0.64)} ${fx(y1)} ${fx(x0 + w + d * 0.36)} ${fx(y0)} ${fx(x0 + w)} ${fx(y0)}Z`;
    if (i % 2) backs += face;
    else {
      fronts += face;
      marks += down(w * 0.5, 'M');
    }
  }
  const beats = [3, 1.6, 0.8, 1.6, 3, 3, 0.8, 1.6, 3, 1.6, 3, 3].map((v) => fx(v * a * 0.1)).join(' ');
  return (
    area(backs, back) +
    area(fronts, front) +
    `<path d="${marks}" style="stroke:#33301f;stroke-width:${fx(w * 0.19)};stroke-dasharray:${beats}"/>`
  );
}
const TAPES = [
  ['#f4e9cb', '#a89468'],
  ['#ffe07a', '#b8862c'],
  ['#f4e9cb', '#a89468'],
  ['#ff9d74', '#a8482a'],
];
// Scraps of tape, about 30 x 20, each about (0, 0): [paper, its shade] -> drawing.
const SCRAPS = [
  ([c, d]) =>
    area('M-13-7L12-9L14 6L-12 8Z', c) +
    area('M-12 5L14 3L14 6L-12 8Z', d) +
    line('M-8-.5L-1-1M4-1.5H4.5M9-2H9.5', '#33301f', 3),
  ([c, d]) =>
    area('M-14 5Q-8-12 6-8L8 5Q-4 0-8 9Z', c) +
    area('M6-8Q15-4 13 6L8 5Q10-1 6-8Z', d) +
    line('M-6-1L2-4', '#33301f', 3),
  ([c, d]) =>
    area('M-10-9L10-6L8 8L-11 5Z', c) +
    area('M-10.7 2L8.4 5L8 8L-11 5Z', d) +
    line('M-5-2H-4.5M1-1L5-.5', '#33301f', 3),
];

/** What lights up on the machine (`k` px a unit) as it finds the answer: the lamps, in a chase from the middle out, over and over, until they all stay on; and a green light and a glow for each wheel that locks. */
function solving(k) {
  const [ox, oy] = [OUT * k, UP * k];
  let lights = '';
  const columns = new Map(); // x -> the lamps there
  LAMPS.forEach(([x, y], i) => columns.set(x, [...(columns.get(x) || []), [y, i]]));
  for (const [x, list] of columns) {
    const [y0, tall] = [list[0][0] - 20, list[list.length - 1][0] - list[0][0] + 40];
    lights += sprite(
      'bk-lit',
      ox + (x - 20) * k,
      oy + y0 * k,
      40 * k,
      tall * k,
      `-20 ${y0} 40 ${tall}`,
      list.map(([y, i]) => put(litLamp(i), 0, y, 1)).join(''),
      {
        '--t': `${fx((Math.abs(x - 150) / 110) * 0.32)}s`,
      }
    );
  }
  const { y, w, h } = WINDOW;
  WHEELS.forEach((x, i) => {
    lights += sprite(
      'bk-locked',
      ox + (x - 32) * k,
      oy + (y - h / 2 - 30) * k,
      64 * k,
      (h + 46) * k,
      `-32 ${y - h / 2 - 30} 64 ${h + 46}`,
      `<rect x="${-w / 2 - 3}" y="${y - h / 2 - 3}" width="${w + 6}" height="${h + 6}" rx="4" style="stroke:#ffcf4a;stroke-width:9;stroke-opacity:.35"/>` +
        `<rect x="${-w / 2 - 2.5}" y="${y - h / 2 - 2.5}" width="${w + 5}" height="${h + 5}" rx="3.5" style="stroke:#ffe9a0;stroke-width:4"/>` +
        oval(0, y - h / 2 - 16.4, 13, 'url(#bk-green)') +
        oval(0, y - h / 2 - 16.4, 4, '#b8ffb0') +
        oval(-1, y - h / 2 - 17.6, 1.6, '#fff'),
      { '--t': `${LOCKS[i]}s` }
    );
  });
  return lights;
}

/** The win: the wheels spin and lock one by one at a star, the lamps all light, and tape flies out of the machine; the telephone rings with the news. */
function codebreakerWin(r, W, H) {
  const p = layout.code;
  if (!p) return '';
  const { M, wide, k, mx, my, phone } = p;
  const from = [mx + 150 * k, my - 8 * k]; // the head that the tape comes out of
  /** A curl of tape shot out of the machine at `t` (s), towards `a` (degrees, 0 is up), `len` px long, ending `b` degrees further round. `i`: its number, for its colour and how many turns it has. */
  const shot = (t, a, b, len, i) => {
    const n = 13 + (i % 3) * 2;
    const w = 14;
    const [bw, bh] = [n * 15 + w, 50];
    const q = len / bw;
    const s = Math.min(M * 0.0027, q * 0.8);
    return sprite(
      'bk-curl',
      from[0],
      from[1] - (bh * s) / 2,
      bw * q,
      bh * s,
      `0 -25 ${bw} ${bh}`,
      curl(n, 15, 23, w, ...TAPES[i % 4]),
      {
        '--a': deg(a - 90),
        '--b': deg(a - 90 + b),
        '--dy': `${fx(H * between(r, 0.04, 0.12))}px`,
        '--t': `${fx(t)}s`,
      }
    ).replace('<svg ', '<svg preserveAspectRatio="none" ');
  };
  // the room lights up as the last wheel locks
  let behind = el('bk-flood', { inset: 0 });
  // two curls of tape with every wheel that locks, to either side (not
  // straight up: the stars on the Level Complete card are there)
  const reach = wide ? [0.62, 0.8] : [0.44, 0.56];
  LOCKS.forEach((t, i) => {
    const side = i % 2 ? 1 : -1;
    for (let j = 0; j < 2; j++) {
      const a =
        (j ? -side : side) * ((wide ? [66, 44, 78, 34, 56] : [40, 52, 64, 34, 46])[i] + between(r, -4, 4));
      behind += shot(t + j * 0.12, a, Math.sign(a) * between(r, 6, 14), H * between(r, ...reach), i + j * 2);
    }
  });
  // the telephone rings
  const [px, py, pk] = phone;
  behind += sprite(
    'bk-ringing',
    px - 80 * pk,
    py - 100 * pk,
    160 * pk,
    90 * pk,
    '-80 -100 160 90',
    line(
      'M-56-66Q-64-56-60-44M-67-73Q-78-57-71-38M56-66Q64-56 60-44M67-73Q78-57 71-38M-30-78Q-26-84-20-87M30-78Q26-84 20-87',
      '#ffe07a',
      4
    )
  );

  // over everything: tape pours down the front, and scraps of it fly up and flutter down
  let front = '';
  [-152, 150, 128, -124].forEach(
    (a, i) => (front += shot(1.95 + i * 0.12, a, Math.sign(a) * 14, H * between(r, 0.3, 0.4), i + 1))
  );
  const n = wide ? 26 : 22;
  for (let i = 0; i < n; i++) {
    const s = M * between(r, 0.055, 0.09);
    const side = i % 2 ? 1 : -1;
    front += sprite(
      'bk-scrap',
      from[0] - s / 2,
      from[1] - s / 2,
      s,
      s,
      '-16 -16 32 32',
      SCRAPS[i % 3](TAPES[(i * 3) % 4]),
      {
        '--dx': `${fx(side * W * between(r, 0.08, 0.52))}px`,
        '--up': `${fx(-from[1] * between(r, 0.45, 1.02))}px`,
        '--dn': `${fx((H - from[1]) * between(r, 0.1, 1))}px`,
        '--a': deg(side * between(r, 200, 620)),
        '--t': `${fx(i < 8 ? LOCKS[i >> 1] : 2 + r() * 0.3)}s`,
      }
    );
  }
  return [behind, solving(k), front];
}

export const CODE_DESIGNS = { codebreaker };
export const CODE_WINS = {
  codebreaker: { speed: 1, into: ['.bk-behind', '.bk-lights'], draw: codebreakerWin },
};
export const CODE_SEEDS = { codebreaker: 96 };
