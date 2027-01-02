// Two themes across the road from each other, at dusk and later that night.
//
// Diner: you sit in a roadside diner while the sun goes down. A bear flips pancakes behind the
// counter, animals sit at it with their backs to you, and through the window you see the
// drive-in on the other side of the road. In front of you stands the jukebox. In a level its
// record is right behind the letter wheel (`letterSpot` in js/bg-kit.js), so the glass tubes
// with their bubbles go round the letters. In the win it throws out records, and everybody
// at the counter spins round on their stools.
//
// Drive-In: that same drive-in from behind the wheel of a car, by night.
//
// Laid out in screen pixels, so both are in PIXEL_DESIGNS (js/backgrounds.js). Their styles are
// in css/backgrounds-roadside.css: only transform and opacity animate.
import {
  LETTERS,
  between,
  defs,
  deg,
  el,
  fx,
  letterSpot,
  limb,
  lin,
  mix,
  poly,
  put,
  rad,
  sprite,
  starDust,
  stays,
  strip,
  view,
} from './bg-kit.js';
import { HEADS, both, guest } from './backgrounds-fair.js';
import { area, box, line, oval } from './backgrounds-rooms.js';

// where the scenes put things, for their wins to line up with them
const layout = {};

// ======================================================================
// What both have
// ======================================================================

// The letters that LETTERS (js/bg-kit.js) hasn't got, drawn the same way.
const SIGN_LETTERS = {
  ...LETTERS,
  D: 'M-6-10H-2A8 10 0 0 1-2 10H-6Z',
  I: 'M0-10V10',
  N: 'M-6 10V-10L6 10V-10',
  V: 'M-7-10L0 10L7-10',
  '-': 'M-4 0H4',
};
/** A word in those letters, each 20 apart, its middle at (0, 0). `w`: how thick the lines are. */
const word = (text, colour, w, o = 1) =>
  [...text]
    .map(
      (c, i) =>
        `<g transform="translate(${fx((i - (text.length - 1) / 2) * 20)} 0)">${line(SIGN_LETTERS[c], colour, w, o)}</g>`
    )
    .join('');
/** Neon tubes in the shape `d`: a wide soft light, the tube, and its white heart. */
const neon = (d, colour, w = 3) =>
  line(d, colour, w * 4.5, 0.14) +
  line(d, colour, w * 2.4, 0.26) +
  line(d, colour, w) +
  line(d, '#fff', w * 0.4, 0.85);

// The cherry-red sign by the drive-in's gate, 120 wide with the foot of its pole at (0, 0): an
// arrow that bends over it, with a star on top. Its bulbs are apart: they run along it.
const SIGN_ARROW = 'M-46-150H46Q62-150 62-134V-84H76L52-54L28-84H42V-122Q42-130 34-130H-46Z';
const DRIVE_SIGN =
  area('M-34 0V-98H-28V0ZM28 0V-60H34V0Z', '#2a1c3d') +
  area('M-52-126H26V-92H-52Z', '#f6ead2') +
  area('M-52-98H26V-92H-52Z', '#cdbba2') +
  area(SIGN_ARROW, '#d3323f') +
  area('M-46-150H46Q62-150 62-134V-130Q60-143 46-143H-46Z', '#ff7a72', 0.8) +
  put(word('DRIVE-IN', '#8f1f2e', 4.6), -13, -109, 0.46) +
  area('M0-182L5-168L20-168L8-159L12-145L0-154L-12-145L-8-159L-20-168L-5-168Z', '#ffd27a');
// where the bulbs are, in the order in which they light: along the arrow to its point
const SIGN_BULBS = [
  [-38, -140],
  [-22, -140],
  [-6, -140],
  [10, -140],
  [26, -140],
  [42, -139],
  [52, -128],
  [52, -112],
  [52, -96],
  [52, -80],
  [52, -65],
];

/** An old car seen from its left side, driving left, 120 long with its wheels on y = 0. */
const roadCar = (body, dark, roof) =>
  oval(0, 1, 62, '#120c22', 4, 0.5) +
  area('M-30-30Q-22-46-4-47H18Q34-46 42-30Z', roof) +
  area('M-24-31Q-17-42-4-43H4V-31ZM8-43H17Q29-42 35-31H8Z', '#ffd9a0', 0.75) +
  area('M-60-12Q-61-25-46-28Q-32-31-28-31H42Q56-31 62-27L60-10Q59-7 55-7H-56Q-60-7-60-12Z', body) +
  area('M-60-13H60L59-8Q58-7 55-7H-56Q-60-7-60-12Z', dark) +
  line('M-56-17H58', '#f4fbff', 1.6, 0.9) +
  [-36, 36]
    .map((x) => oval(x, -8, 10.5, '#14101c') + oval(x, -8, 6.4, '#f6ead2') + oval(x, -8, 3.4, '#8f9fa8'))
    .join('') +
  oval(-58, -20, 3, '#fff6cf', 3.6) +
  oval(60, -20, 2.2, '#ff5a4a', 3.4);

// ======================================================================
// Diner
// ======================================================================

const CHERRY = '#d3323f';
const CREAM = '#f6ead2';

/**
 * Where everything in the diner goes. The `y`s: how far down the window, the counters and the floor are.
 * In a wide window also what's left of the jukebox, which nobody may sit behind: `g`: how much
 * closer together everything there is; `guests`: how many sit there; `beyond`: whether there's a
 * seat for one more on the jukebox's other side.
 */
function dinerPlan() {
  const { W, H, M } = view();
  const wide = W >= H * 1.2; // (when letterSpot has the wheel, and so the jukebox, on the right)
  const [cx, cy, q] = letterSpot(W, H);
  const at = wide
    ? { pane: 0.115, sill: 0.4, back: 0.505, top: 0.565, edge: 0.605, seat: 0.67, foot: 0.8 }
    : { pane: 0.115, sill: 0.292, back: 0.366, top: 0.41, edge: 0.436, seat: 0.482, foot: 0.58 };
  for (const k in at) at[k] *= H;
  // one unit of the animals at the counter (a head is 8 of them)
  let s = Math.min((at.seat - at.sill) / 27, W * (wide ? 0.0085 : 0.0165));
  let [g, guests, beyond] = [1, 5, false];
  if (wide) {
    const room = cx - q * 1.34;
    /** How close together they have to be when the last one there sits at `last` (with g = 1). */
    const close = (last) => {
      const by = (room - s * 7.2) / (last * W);
      // (not so close that they'd have to be smaller, or else both)
      return Math.min(1, s <= by * W * 0.0072 ? by : room / (W * (last + 0.0518)));
    };
    beyond = cx + q * 1.34 + s * 7 < W * 0.868;
    g = beyond ? close(0.425) : close(0.52);
    if (beyond || g < 0.87) [g, guests] = [close(0.425), 4];
    s = Math.min(s, W * g * 0.0072);
  }
  return { W, H, M, wide, cx, cy, q, ...at, s, g, guests, beyond };
}

// ---------- who's there ----------

// The animals at the counter from behind, in the units that HEADS has: chin at
// (0, 0), the seat of the stool at y = 15. [ears and head, tail]; the tail hangs from (0, 0).
/** What each wears, and its fur: [its shirt, the darker one for the folds, its trousers, the fur on its arms, that in shadow]. */
const WEAR = {
  fox: ['#4f8fbf', '#2f5f8f', '#3a3350', '#5a3a42', '#3d262e'],
  rabbit: ['#f3b7c4', '#d0808f', '#7a5068', '#d2ab8b', '#b08a6b'],
  raccoon: ['#f0bf55', '#c08a2a', '#394a63', '#6b6172', '#4c4353'],
  cat: ['#9c86d8', '#6d58ab', '#4a3a6b', '#f0a04d', '#cb7a2c'],
  mouse: ['#d3525a', '#97303c', '#2f4a5c', '#b9bdcd', '#9297ab'],
};
/** A back in a shirt with braces, from the collar down to the seat, and the arms, whose elbows are on the counter: the colours are those in WEAR. */
const backOf = (shirt, shade, legs, fur, furDark) =>
  // the arms: a sleeve, and an arm that goes away from us
  both(
    area(limb([-6.7, 5.6], [-8.9, 8.9], [-4, 9.7], 2.6, 2.2), fur) +
      line('M-8.500 8.200Q-7.500 10.600-4.500 10.600', furDark, 0.5, 0.6) +
      area(
        'M-4.900 1.300Q-7 1.900-7.900 4.700Q-8.500 6.500-8.400 7.100Q-7 8.100-5.300 7.300Q-4.700 5-3.900 3.200Z',
        mix(shirt, shade, 0.18)
      ) +
      line('M-8.300 6.400Q-7 7.400-5.200 6.600', shade, 0.6, 0.9)
  ) +
  // the trousers
  area(
    'M-6.300 15.200Q-7.300 11.600-5 10.900H5Q7.300 11.600 6.300 15.200Q3 16.700 0 16.300Q-3 16.700-6.300 15.200Z',
    legs
  ) +
  area(
    'M2.500 11H5Q7.300 11.600 6.300 15.200Q4.900 15.900 3.500 16.100Q5.600 13 2.500 11Z',
    '#1a1526',
    0.18
  ) +
  // the shirt
  area(
    'M-5.300 2.100Q-3.900-.9 0-.9T5.300 2.100Q6.300 6.500 5.300 12.600Q0 14.200-5.300 12.600Q-6.300 6.500-5.300 2.100Z',
    shirt
  ) +
  area(
    'M2.300-.6Q4.700 0 5.300 2.100Q6.300 6.500 5.300 12.600Q4 13.100 2.700 13.300Q4.800 6.500 2.300-.6Z',
    shade,
    0.5
  ) +
  // the braces, which cross, and the collar
  line('M-3.300-.1L2.500 12.700M3.300-.1L-2.500 12.700', shade, 0.85, 0.85) +
  area('M0 5.200L1.300 7.100L0 9L-1.300 7.100Z', shade) +
  area('M-3.100-.4Q0 1.700 3.100-.4L2.600 1.300Q0 2.700-2.600 1.300Z', mix(shirt, '#ffffff', 0.42));
const CAT_TAIL = 'M0 0C-1 6 1 9 5 9.600S11 6.600 8.400 4.400';
const BACKS = {
  fox: [
    backOf(...WEAR.fox) +
      both(
        area('M-1.2-7L-4.4-11.2Q-5.2-8-4.6-4.4Z', '#e9753a') + area('M-3.6-10L-4.4-11.2L-4.9-8.8Z', '#4a3038')
      ) +
      oval(0, -3.8, 4.7, '#e9753a', 4.2) +
      area('M-4.5-2.4Q0-.6 4.5-2.4Q3.6 .6 0 .6T-4.5-2.4Z', '#c95a28'),
    area('M0 0Q7 1 9 6Q11.4 12 7 17Q5.600 13 3 11Q-1.6 7-1.6 1Z', '#e9753a') +
      area('M7 17Q11.4 12 9.400 7Q8.6 10 5 13Q6.600 15 7 17Z', '#fff3e2'),
  ],
  rabbit: [
    backOf(...WEAR.rabbit) +
      both(
        area(
          'M-.8-7Q-2-10-2.300-14Q-2.100-16.600-3.500-16.600Q-5-16.200-4.800-12.600Q-4.600-9.200-3.200-6Z',
          '#c9a184'
        )
      ) +
      oval(0, -3.8, 4.4, '#d2ab8b', 4) +
      area('M-4.200-2.300Q0-.6 4.200-2.300Q3.400 .5 0 .5T-4.200-2.300Z', '#b98d6c'),
    [
      [0, 0],
      [-1.8, 1],
      [1.8, 1],
      [0, 2.2],
    ]
      .map(([x, y]) => oval(x, y + 1, 2, '#fff8ee'))
      .join(''),
  ],
  raccoon: [
    backOf(...WEAR.raccoon) +
      both(
        area('M-1.400-7.200Q-3-10.400-4.600-9.600Q-5.600-8-4.700-5Z', '#6d6577') +
          area('M-2.400-7.600Q-3.200-9.300-4.200-8.900Q-4.700-7.900-4.300-6.300Z', '#a9a3b1')
      ) +
      oval(0, -3.8, 4.8, '#8b8496', 4.1) +
      area('M-4.500-2.400Q0-.6 4.500-2.400Q3.600 .6 0 .6T-4.500-2.400Z', '#6d6577'),
    area('M-1.400 0Q-1 6 3 9.400Q6 12.400 9.600 11.400Q11 8 7.600 5.600Q4 3 2.600-.4Z', '#8b8496') +
      line(
        'M.2 4.800Q2.600 4.600 4 2.800M3 9Q5 7.600 5.400 4.800M7.200 11.600Q8.400 9.600 7.800 6.200',
        '#4c4353',
        1.5
      ),
  ],
  cat: [
    backOf(...WEAR.cat) +
      both(area('M-1-7L-4.200-10.800Q-5.200-7.600-4.600-4.400Z', '#f0a04d')) +
      oval(0, -3.8, 4.7, '#f0a04d', 4.1) +
      line('M0-7.700V-5.400M-1.800-7.300L-1.500-5.500M1.800-7.300L1.500-5.500', '#c56f26', 0.8) +
      line('M-4.400-3.600H-2.800M-4.200-2.200H-2.900M4.400-3.600H2.800M4.200-2.200H2.900', '#c56f26', 0.7),
    line(CAT_TAIL, '#f0a04d', 2.1) +
      // (its bands: the same line, in dashes)
      `<path d="${CAT_TAIL}" style="stroke:#c56f26;stroke-width:2.1;stroke-linecap:butt;stroke-dasharray:1 1.9;stroke-dashoffset:-2"/>`,
  ],
  mouse: [
    backOf(...WEAR.mouse) +
      both(oval(-4.3, -7.3, 2.9, '#9da2b6') + oval(-4.3, -7.3, 1.9, '#8a8fa5')) +
      oval(0, -3.7, 4.4, '#b9bdcd', 4) +
      area('M-4.200-2.300Q0-.6 4.200-2.300Q3.400 .5 0 .5T-4.200-2.300Z', '#9da2b6'),
    line('M0 0C1 7 6 5 7 10S12 14 13 10', '#eaa3a0', 0.9),
  ],
};
/** One of them from the front, in the same units, on its stool with a milkshake in its paws and its legs hanging down to y = 25. */
function frontOf(who, shake) {
  const [shirt, shade, legs, fur, furDark] = WEAR[who];
  const dark = mix(legs, '#1a1526', 0.35);
  return (
    // shins and shoes, and in front of them the thighs, which point at us
    both(
      area(limb([-3, 16.5], [-3.3, 19], [-3, 21.8], 3.8, 3), dark) +
        area('M-5.500 24.400Q-5.800 21.400-3.100 21.400T-.7 24.400Q-3.100 25.400-5.500 24.400Z', CREAM) +
        area(
          'M-2.400 21.500Q-.8 22-.7 24.400Q-1.500 24.800-2.300 24.900Q-1.500 23-2.400 21.500Z',
          '#cdbba2',
          0.8
        ) +
        line('M-5.400 24.500Q-3.100 25.400-.8 24.500', CHERRY, 0.7)
    ) +
    both(
      area('M-5.700 12H.2V16.800Q-.4 18.900-3 18.900Q-6 18.900-6.300 16.200Q-6.500 14-5.700 12Z', legs) +
        oval(-3.2, 16.3, 2.3, mix(legs, '#ffffff', 0.08), 1.9)
    ) +
    line('M0 13.600V17.200', dark, 0.5) +
    // the shirt, with braces and a collar
    area(
      'M-5.800 13.200Q-7.400 6.400-5.700 1.900Q-4-.7 0-.7T5.700 1.900Q7.400 6.400 5.800 13.200Q0 14.700-5.800 13.200Z',
      shirt
    ) +
    area(
      'M2.600-.4Q5-.1 5.700 1.900Q7.400 6.400 5.800 13.200Q4.200 13.800 2.800 13.900Q5.200 7 2.600-.4Z',
      shade,
      0.5
    ) +
    line('M-3.700 .1L-3.900 13.500M3.700 .1L3.900 13.500', shade, 0.9, 0.9) +
    both(area('M0 .2L-3.300 .5L-2.500 3.100L0 1.500Z', mix(shirt, '#ffffff', 0.45))) +
    HEADS[who] +
    put(SHAKE(shake), 0, 13.9, 0.146) +
    // its arms: a sleeve, the arm, and a paw round the glass
    both(
      area(limb([-7.3, 7.3], [-7.7, 11.2], [-2.3, 10.1], 2.5, 1.9), fur) +
        line('M-7.900 9.800Q-6.200 12-3 11.050', furDark, 0.45, 0.55) +
        area(
          'M-5.400 1.500Q-7.600 2-8.300 5Q-9 7.600-8.900 8.100Q-7.500 9-5.800 8.200Q-5.300 6-4.400 4.200Z',
          mix(shirt, shade, 0.12)
        ) +
        line('M-8.800 7.300Q-7.400 8.200-5.700 7.400', shade, 0.6, 0.9) +
        oval(-1.9, 10, 1.45, fur, 1.55) +
        line('M-1.500 9.200H-.6M-1.400 10.050H-.4M-1.500 10.900H-.6', furDark, 0.35, 0.8)
    )
  );
}
// (the milkshake that each of them has, by turns)
const SHAKES = ['#f7a9bd', '#f3dfb4', '#8a5a3c'];
/** One of them at the counter with the seat of its stool at (x, y): its tail, which hangs to the `left` or the right, and two pictures of it, from behind and (in the win) from the front. */
function sitter(who, x, y, s, i, left) {
  const [back, tail] = BACKS[who];
  /** A picture of it, 26 units wide and `tall`. */
  const view13 = (cls, tall, art) => sprite(cls, 0, 0, 26 * s, tall * s, `-13 -20 26 ${tall}`, art);
  return (
    el(
      'bi-sits',
      {
        left: `${fx(x - 13 * s)}px`,
        top: `${fx(y - 35 * s)}px`,
        width: `${fx(26 * s)}px`,
        height: `${fx(38 * s)}px`,
        'transform-origin': `50% ${fx(35 * s)}px`,
        '--turn': deg(0.9 + (i % 3) * 0.4),
        '--d': `${3.1 + ((i * 1.7) % 2)}s`,
        '--delay': `${fx(-i * 1.3)}s`,
        '--late': `${fx((i % 3) * 0.12)}s`,
      },
      view13('bi-facing', 48, frontOf(who, SHAKES[i % 3])) + view13('bi-back', 38, back)
    ) +
    // (toward the middle, where there's room)
    sprite(
      'bi-swish',
      x - 13 * s,
      y - 3 * s,
      26 * s,
      20 * s,
      '-13 -1.500 26 20',
      left ? put(tail, 0, 0, -1, 1) : tail,
      {
        'transform-origin': '50% 8%',
        '--turn': deg((who === 'rabbit' ? 3 : 13) * (left ? -1 : 1)),
        '--d': `${2.3 + (i % 3) * 0.7}s`,
        '--delay': `${fx(-i * 0.9)}s`,
      }
    )
  );
}
// The bear behind the counter, in the same units: his chin at (0, 0), the counter in front of him at y = 13.
const BEAR = ['#9a6540', '#6f4527']; // (his fur, and that in shadow)
const CHEF =
  // his left arm, that leans on the counter
  area(limb([-7.9, 7], [-8.6, 10], [-6.9, 12.7], 2.9, 2.3), BEAR[0]) +
  area('M-7.500 14Q-8.600 5-5.600 1Q-3.400-1 0-1T5.600 1Q8.600 5 7.500 14Z', '#fffaf0') +
  area('M3-.4Q8.600 2 7.500 14H4.600Q6.600 6 3-.4Z', '#cfd9dc', 0.8) +
  area('M-3.800 3.600H3.800L5 14H-5Z', CHERRY) +
  area('M2.400 3.600H3.800L5 14H3.200Q3.600 8 2.400 3.600Z', '#8f1f2e', 0.45) +
  area('M-2.600 8.200H2.600V10.600Q0 12.800-2.600 10.600Z', '#e2606a') +
  line('M-2.600 8.200H2.600', '#8f1f2e', 0.4, 0.6) +
  line('M-3.800 3.800L-3-.3M3.800 3.800L3-.3', CHERRY, 0.9) +
  area(
    'M-5.200 1.200Q-8 1.900-9 5Q-9.700 7.400-9.500 8.200Q-8 9.200-6.200 8.200Q-5.900 6-4.700 4Z',
    '#fffaf0'
  ) +
  line('M-9.500 7.700Q-8 8.700-6.200 7.700', '#cfd9dc', 0.8) +
  line('M-6 7Q-5.800 5.600-4.900 4.200', '#cfd9dc', 0.45) +
  oval(-6.5, 13, 1.9, BEAR[0], 1.35) +
  line('M-6 12.700L-5.300 13.500M-6.800 12.900L-6.400 13.900', BEAR[1], 0.4, 0.8) +
  put(HEADS.bear, 0, 0, 1.06) +
  // his paper hat
  area('M-4.400-7.400L-3.600-11.400H3.600L4.400-7.400Q0-6.400-4.400-7.400Z', '#fffaf0') +
  area('M-4.400-7.400L-4.150-8.700Q0-7.700 4.150-8.700L4.400-7.400Q0-6.400-4.400-7.400Z', CHERRY) +
  area('M1.600-11.400H3.600L4.300-8Q3-7.500 2.400-7.500Z', '#cfd9dc', 0.8);
// his right arm, about his shoulder at (0, 0): he holds the pan up high, clear of the heads of those at the
// counter. (And a pancake about its own middle.)
const PAN_ARM =
  area(limb([3.4, 0.6], [3.5, -3.5], [4.3, -9.4], 3.2, 2.2), BEAR[0]) +
  line('M4.800-2.400Q5.300-5.500 5.400-8.600', BEAR[1], 0.45, 0.55) +
  line('M3.300-10.500L8.100-12.300', '#2b2230', 1.2) +
  line('M3.300-10.700L7.900-12.500', '#6b5f6e', 0.35) +
  area('M7.100-14.800H18.100Q17.700-11.600 15.100-11.400H10.100Q7.500-11.600 7.100-14.800Z', '#3b4550') +
  area('M7.100-14.800H18.100L17.900-13.900H7.300Z', '#8fa3ad') +
  // the sleeve, rolled up to his elbow
  area(
    'M-1.600-3.200Q-.2-3.700 1.200-2.500Q3.100-1.500 5.400-2.100Q6 .7 4.400 2.200Q2.400 3.700-.6 2.900Q-2 1.600-1.600-3.200Z',
    '#fffaf0'
  ) +
  area(
    'M-.9 2.700Q2.400 3.700 4.400 2.200Q5.700 1 5.600-.7Q3.800 1.700 .2 1.300Q-.8 1.600-.9 2.700Z',
    '#cfd9dc',
    0.9
  ) +
  line('M1.200-2.500Q3.100-1.500 5.400-2.100', '#cfd9dc', 0.8) +
  // and his paw round the handle
  oval(4.3, -10.8, 1.9, BEAR[0], 1.75) +
  line('M3.600-12.100V-10.800M4.600-12.300V-11M5.500-11.900V-10.800', BEAR[1], 0.4, 0.8);
const PANCAKE =
  oval(0, 0.35, 4.4, '#b06a2c', 1.2) + oval(0, 0, 4.4, '#e5ab5c', 1.1) + oval(-0.6, -0.15, 3, '#f4cb86', 0.6);

// ---------- what's on the counters ----------

/** A tall milkshake, 26 wide and 70 tall with its foot at (0, 0): `shake` is its colour. */
const SHAKE = (shake) =>
  line('M5-58L12-82', '#fffaf0', 4) +
  line('M6-61.500L7-65M8.600-70L9.600-73.500', CHERRY, 4) +
  oval(0, -1, 11, '#cfe3e6', 3) +
  area('M-3-8H3L4-1H-4Z', '#cfe3e6') +
  area('M-12-52H12L7.500-8Q0-5-7.500-8Z', shake) +
  area('M4-52H12L7.500-8Q5-6.600 3-6.400Z', '#3a1020', 0.16) +
  area('M-9.500-50H-6L-4.500-10L-6-9Z', '#fff', 0.5) +
  area('M-13-52Q-16-60-8-61Q-9-69 0-69T9-61Q16-60 13-52Q0-48-13-52Z', '#fffaf0') +
  area('M3-68Q9-67 9-61Q16-60 13-52Q8-50.500 3-50.200Q10-58 3-68Z', '#d9c9c4', 0.6) +
  oval(-1, -71, 4.6, CHERRY) +
  oval(-2.4, -72.6, 1.3, '#ffb3ad') +
  line('M-.6-75Q0-81 4-82', '#5f7a3a', 1.2);
// a glass case of pies, 120 wide and 96 tall on (0, 0); the pies on its two shelves are apart: they go round
const PIE_CASE = [
  // behind the pies
  area('M-58 0V-70Q-58-94-34-94H34Q58-94 58-70V0Z', '#f9e2b6', 0.32) +
    area('M-58-46H58V-43H-58Z', '#f4fbff', 0.8) +
    area('M-58-2H58V2H-58Z', '#c9d8de'),
  // in front of them
  area('M-52-8V-68Q-52-88-34-88H-30L-44-8Z', '#fff', 0.24) +
    line('M-58 0V-70Q-58-94-34-94H34Q58-94 58-70V0', '#dbe8ec', 3.6) +
    line('M-56 0V-70Q-56-92-34-92H34', '#fff', 1.2, 0.8) +
    area('M-64-2H64V5H-64Z', '#9db4bd') +
    area('M-64-2H64V0H-64Z', '#f4fbff') +
    oval(0, -97, 6, CHERRY, 4),
];
/** A pie on its stand, 46 wide on (0, 0): `fruit` shows through the lattice. */
const pie = (fruit) =>
  area('M-3-7H3L6 0H-6Z', '#b9ccd3') +
  oval(0, -7, 22, '#dbe8ec', 3) +
  area('M-19-8L-22-17H22L19-8Q0-5-19-8Z', '#d9964a') +
  area('M-22-17Q-17-25 0-25T22-17Q0-12-22-17Z', fruit) +
  line('M-14-21L6-14.500M-3-24.500L16-17M-6-14.500L12-22.500M-17-17L2-24.500', '#eeb869', 2.6) +
  line('M-22-17Q0-11.500 22-17', '#eeb869', 3.6) +
  line('M-20-16.800h.01M-12-15h.01M-4-14.200h.01M4-14.200h.01M12-15h.01M20-16.800h.01', '#c97f35', 1.8);
// a coffee machine, 92 wide and 100 tall on (0, 0), with two glass pots
const BREWER =
  area('M-46 0V-8H46V0Z', '#5c747e') +
  area('M-42-8V-92Q-42-100-34-100H34Q42-100 42-92V-8H30V-58H-30V-8Z', '#a9bec6') +
  area('M-42-92Q-42-100-34-100H34Q42-100 42-92V-86H-42Z', '#f4fbff') +
  area('M32-86H42V-8H32Z', '#5c747e', 0.55) +
  area('M-30-58H30V-8H-30Z', '#27414a') +
  box(-26, -80, 52, 13, CHERRY, 4) +
  put(word('LETTERSPHERE', CREAM, 3), 0, -73.5, 0.2) +
  [-15, 15]
    .map(
      // (one wheel)
      (x) =>
        area(`M${x - 5}-58H${x + 5}L${x + 3}-52H${x - 3}Z`, '#8fa3ad') +
        area(
          `M${x - 7}-44H${x + 7}L${x + 11}-14Q${x + 11}-8 ${x + 6}-8H${x - 6}Q${x - 11}-8 ${x - 11}-14Z`,
          '#dbe8ec',
          0.5
        ) +
        area(
          `M${x - 9}-29H${x + 9}L${x + 11}-14Q${x + 11}-8 ${x + 6}-8H${x - 6}Q${x - 11}-8 ${x - 11}-14Z`,
          '#4a2415'
        ) +
        area(`M${x - 8}-47H${x + 8}V-43H${x - 8}Z`, x < 0 ? '#e0793a' : '#2b2230') +
        line(`M${x - 6}-27L${x - 7.5}-13`, '#fff', 1.4, 0.5)
    )
    .join('') +
  oval(-32, -73, 2.4, '#7ff0b0') +
  oval(32, -73, 2.4, '#ffd27a');
// the mixer for the milkshakes, 34 wide and 96 tall on (0, 0). Its cup is apart: it shakes.
const MIXER =
  area('M-17 0Q-17-8-9-8H9Q17-8 17 0Z', '#7fc9b8') +
  area('M8-6V-84Q8-96-3-96H-10Q-17-96-17-88V-82H-3Q0-82 0-78V-6Z', '#7fc9b8') +
  area('M3-6V-84Q3-92-4-93Q8-95 8-84V-6Z', '#4c9686') +
  line('M-13-91H-6', '#d9fff4', 2, 0.8) +
  line('M-10-82V-60', '#dbe8ec', 2);
const MIXER_CUP =
  area('M-19-62H-1L-4-8H-16Z', '#c9d8de') +
  area('M-8-62H-1L-4-8H-9Z', '#7f97a1', 0.7) +
  area('M-17-60H-14L-13-10H-15Z', '#fff', 0.8) +
  area('M-20-64H0V-60.500H-20Z', '#f4fbff');
/** A pile of cups on (0, 0), 30 wide: `n` of them. */
const cups = (n) =>
  Array.from({ length: n }, (_, i) => {
    // (one cup, upside down on the one below it)
    const y = -i * 9;
    return (
      area(`M-12 ${y}Q-12 ${y - 15} -8 ${y - 16}H8Q12 ${y - 15} 12 ${y}Z`, CREAM) +
      area(`M4 ${y}Q8 ${y - 9} 5 ${y - 16}H8Q12 ${y - 15} 12 ${y}Z`, '#cbb79c', 0.8) +
      line(`M-12 ${y - 2.4}H12`, '#2f8f8c', 1.8)
    );
  }).join('');
// sauce bottles and a napkin box, on (0, 0) each
const bottleOf = (colour, dark) =>
  area('M-7 0Q-9-2-8.500-26Q-8-33-3-35L-1.500-44H1.500L3-35Q8-33 8.500-26Q9-2 7 0Z', colour) +
  area('M2-35Q8-33 8.500-26Q9-2 7 0H3Q6-20 2-35Z', dark) +
  line('M-5-28V-8', '#fff', 1.8, 0.5);
const NAPKINS =
  area('M-15-30L-9-42Q0-46 9-42L14-30Z', '#fffaf0') +
  line('M-6-41L-3-31M2-43L3-31', '#d3c8bb', 1.1) +
  box(-17, -32, 34, 32, '#a9bec6', 4) +
  box(-17, -32, 34, 6, '#f4fbff', 3) +
  box(9, -30, 8, 30, '#5c747e', 3, 0.6) +
  box(-10, -21, 17, 13, CHERRY, 2);
/** What the diner's neon signs show, each about (0, 0) and 40 or so wide: [d, colour] of each tube. */
const NEONS = {
  cup: [
    ['M-15-6H11V6Q11 15 2 15H-6Q-15 15-15 6ZM11-3H15Q20-3 20 2T15 7H11M-20 20H16', '#ff8f7c'],
    ['M-8-12Q-12-16-8-20T-8-28M0-12Q-4-16 0-20T0-28M8-12Q4-16 8-20T8-28', '#fff0c9'],
  ],
  shake: [
    ['M-11-8H11L6 18H-6ZM-9 22H9', '#ff9ac0'],
    ['M-13-8Q-13-17-4-17Q0-24 6-17Q14-15 12-8M4-18L10-32', '#8ff0dc'],
  ],
  star: [['M0-22L6-7L22-7L9 3L14 19L0 9L-14 19L-9 3L-22-7L-6-7Z', '#ffd27a']],
};

// ---------- the room ----------

/**
 * What's outside, between the top of the window (`pane`) and its foot (`sill`): the last of the sun, clouds and
 * hills. Returns { h: its HTML, hz: how far down the horizon is, sun: how far across the sun, tall: the window's height }.
 */
function outside(r, { W, H, M, wide, pane, sill }) {
  const tall = sill - pane;
  const hz = sill - tall * 0.27;
  const sun = W * (wide ? 0.13 : 0.2);
  let h = box(0, pane - 4, W, tall + 8, 'url(#bi-dusk)');
  h += starDust(r, 26, () => [r() * W, pane + r() * tall * 0.36], [0.8, 1.9], [0.35, 0.9]);
  h += oval(sun, hz, tall * 1.3, 'url(#bi-sunset)', tall * 0.95);
  // long thin clouds, lit from below
  for (const [x, y, w] of [
    [0.1, 0.36, 0.5],
    [0.62, 0.25, 0.46],
    [0.46, 0.5, 0.32],
    [0.88, 0.47, 0.4],
  ]) {
    const [a, b, c] = [W * (x - w / 2), pane + tall * y, W * w];
    h += area(
      `M${fx(a)} ${fx(b)}q${fx(c * 0.3)} ${fx(-tall * 0.055)} ${fx(c * 0.55)} ${fx(-tall * 0.03)}t${fx(c * 0.45)} ${fx(tall * 0.02)}q${fx(-c * 0.5)} ${fx(tall * 0.035)} ${fx(-c)} ${fx(tall * 0.01)}Z`,
      y < 0.3 ? '#8a4a86' : '#ff9a7e',
      0.62
    );
  }
  // the hills
  /** A row of them, one every `step` px, about `up` of the window's height high. */
  const row = (up, colour, step) => {
    let d = `M-5 ${fx(hz + 3)}`;
    for (let x = 0; x <= W + step; x += step)
      d += `Q${fx(x + step * 0.5)} ${fx(hz - tall * up * between(r, 0.4, 1.25))} ${fx(x + step)} ${fx(hz - tall * up * between(r, 0.1, 0.4))}`;
    return area(`${d}V${fx(hz + 4)}Z`, colour);
  };
  h += row(0.2, '#7d3f78', M * 0.3) + row(0.1, '#54305f', M * 0.2);
  h += box(0, hz, W, sill - hz + 6, '#3b2750');
  return { h, hz, sun, tall };
}

/** The drive-in's screen, seen from the diner: [its middle, its foot, how wide]. */
const farScreen = ({ W, wide }, hz, tall) =>
  wide ? [W * 0.345, hz + 2, tall * 0.86] : [W * 0.34, hz + 1, tall * 0.68];

/** The wall with the window in it, the back counter, and what stands there. */
function dinerWall(p) {
  const { W, H, M, wide, pane, sill, back, top, s } = p;
  const bar = M * (wide ? 0.012 : 0.016); // how thick the window's frames are
  // the ceiling comes down in steps over the counter, with a strip of light under it
  let h = box(0, 0, W, pane, '#164a52');
  h += box(0, 0, W, pane * 0.34, '#0f363d') + box(0, pane * 0.34, W, 2, '#7fc9b8', 0, 0.5);
  h +=
    box(0, pane * 0.7, W, pane * 0.16, 'url(#bi-chrome)') +
    box(0, pane * 0.86, W, pane * 0.14 + 1, '#0f363d');
  for (let x = M * 0.03; x < W; x += M * 0.052)
    h += box(x, pane * 0.4, M * 0.006, pane * 0.24, '#0f363d', 0, 0.75);
  // a pink neon tube runs along it
  h += neon(`M-9 ${fx(pane * 0.93)}H${fx(W + 9)}`, '#ff7aa8', Math.max(2, pane * 0.036));
  // the window's frame: along the top and bottom, and upright every so often
  const every = wide ? W * 0.2 : W * 0.47;
  const first = wide ? W * 0.045 : W * 0.03;
  for (let x = first; x < W + bar; x += every)
    h +=
      box(x - bar / 2, pane, bar, sill - pane, 'url(#bi-stoolpost)') +
      box(x + bar / 2, pane, bar * 0.5, sill - pane, '#1a1030', 0, 0.22);
  h +=
    box(0, pane - 1, W, bar * 0.8, 'url(#bi-chrome)') + box(0, sill - bar * 0.4, W, bar, 'url(#bi-chrome)');
  // light on the glass
  for (let x = first; x < W; x += every) {
    const [a, w] = [x + every * 0.16, every * 0.1];
    h += poly(
      [
        [a + w * 2.6, pane],
        [a + w * 3.8, pane],
        [a + w * 1.5, sill],
        [a + w * 0.3, sill],
      ],
      'fill:#fff;fill-opacity:.09'
    );
    h += poly(
      [
        [a + w * 4.4, pane],
        [a + w * 4.8, pane],
        [a + w * 2.5, sill],
        [a + w * 2.1, sill],
      ],
      'fill:#fff;fill-opacity:.09'
    );
  }
  // tiles below it, and the counter along the wall
  h += box(0, sill + bar * 0.6, W, top - sill, '#2f8f8c');
  const tile = Math.max(9, (back - sill) / 5);
  let grid = '';
  for (let y = sill + bar * 0.6 + tile, k = 0; y < back; y += tile, k++) grid += `M0 ${fx(y)}H${W}`;
  for (let x = 0; x < W; x += tile * 1.9) grid += `M${fx(x)} ${fx(sill + bar)}V${fx(back)}`;
  h += line(grid, '#1f6f70', 1.2, 0.8);
  h += box(0, sill + bar * 0.6, W, (back - sill) * 0.24, '#0c3138', 0, 0.3);
  h += box(0, back, W, H * 0.008, 'url(#bi-chrome)') + box(0, back + H * 0.008, W, top - back, '#154a52');
  // [what, where across, how big (in the animals' units), and lower: how far it's sunk]
  const k = s * (wide ? 0.115 : 0.122);
  for (const [what, x, z = 1] of p.goods)
    h += put(
      { brewer: BREWER, mixer: MIXER, cups3: cups(3), cups4: cups(4), case: PIE_CASE[0] }[what],
      x * W,
      back + 2,
      k * z
    );
  return { h, k };
}

/** The counter you see the front of, and the floor: chrome, teal panels, a checkered floor that runs away from you. */
function dinerCounter(p) {
  const { W, H, M, wide, top, edge, foot, cx } = p;
  let h = box(0, top, W, edge - top, '#f2dfc2') + box(0, top, W, (edge - top) * 0.3, '#fffaf0', 0, 0.8);
  h += box(0, edge, W, H * 0.016, 'url(#bi-chrome)');
  for (const y of [0.35, 0.62]) h += box(0, edge + H * 0.016 * y, W, 1.2, '#4b626c', 0, 0.6);
  const [a, b] = [edge + H * 0.016, foot];
  h += box(0, a, W, b - a, '#1c5f66');
  const panel = M * (wide ? 0.17 : 0.235);
  for (let x = -panel * 0.4; x < W; x += panel) {
    h += box(x + panel * 0.07, a + (b - a) * 0.1, panel * 0.86, (b - a) * 0.74, '#2f8f8c', M * 0.012);
    h += box(x + panel * 0.12, a + (b - a) * 0.17, panel * 0.76, (b - a) * 0.6, '#247a7b', M * 0.009);
    for (let i = 0; i < 3; i++)
      h += box(
        x + panel * 0.07,
        a + (b - a) * (0.32 + i * 0.13),
        panel * 0.86,
        Math.max(1.4, (b - a) * 0.022),
        '#dbe8ec',
        0,
        0.75
      );
  }
  h +=
    box(0, a, W, (b - a) * 0.14, '#0a2930', 0, 0.4) + box(0, b - (b - a) * 0.1, W, (b - a) * 0.1, '#0c3138');
  // a rail for feet
  h += box(0, b - (b - a) * 0.22, W, Math.max(2.4, H * 0.005), 'url(#bi-chrome)');
  // the floor
  h += box(0, foot, W, H - foot, '#e9dcc0');
  const eye = foot - (H - foot) * 0.75; // where its lines run to
  const across = M * (wide ? 0.13 : 0.17); // a tile's width at the window's bottom edge
  const rows = 9;
  /** How far down the edge between two rows of tiles is. */
  const rowAt = (i) => eye + (foot - eye) / (1 - (i / rows) * (1 - (foot - eye) / (H - eye)));
  let dark = '';
  for (let i = 0; i < rows; i++) {
    const [y0, y1] = [rowAt(i), rowAt(i + 1)];
    const [k0, k1] = [(y0 - eye) / (H - eye), (y1 - eye) / (H - eye)];
    const n = Math.ceil(W / 2 / (across * k0)) + 1;
    for (let j = -n; j < n; j++)
      if ((i + j) & 1)
        dark += `M${fx(W / 2 + j * across * k0)} ${fx(y0)}H${fx(W / 2 + (j + 1) * across * k0)}L${fx(W / 2 + (j + 1) * across * k1)} ${fx(y1)}H${fx(W / 2 + j * across * k1)}Z`;
  }
  h += area(dark, '#1f6b70') + box(0, foot, W, H - foot, 'url(#bi-tiles)');
  // polished: the evening shines in it, and the jukebox
  h += box(0, foot, W, (H - foot) * 0.5, 'url(#bi-shine)');
  h += oval(cx, H, M * (wide ? 0.85 : 0.62), 'url(#bi-glowing)', (H - foot) * 1.1);
  return h;
}

/** A stool, its seat at (x, y) and its foot on the floor at `f`. s: the animals' unit. */
const stool = (x, y, f, s) =>
  oval(x, f + s * 0.6, s * 6.2, '#0a1f26', s * 1.5, 0.4) +
  oval(x, f, s * 4.8, '#7f97a1', s * 1.2) +
  oval(x, f - s * 0.4, s * 4.4, '#dbe8ec', s) +
  box(x - s * 0.9, y + s, s * 1.8, f - y - s, 'url(#bi-stoolpost)') +
  oval(x, y + (f - y) * 0.6, s * 3.6, '#8fa3ad', s * 0.7) +
  box(x - s * 6.6, y - s * 0.4, s * 13.2, s * 2, 'url(#bi-chrome)', s * 0.9) +
  area(
    `M${fx(x - s * 6.4)} ${fx(y)}Q${fx(x - s * 6.8)} ${fx(y - s * 2)} ${fx(x - s * 4)} ${fx(y - s * 2.1)}H${fx(x + s * 4)}Q${fx(x + s * 6.8)} ${fx(y - s * 2)} ${fx(x + s * 6.4)} ${fx(y)}Z`,
    CHERRY
  ) +
  line(`M${fx(x - s * 5)} ${fx(y - s * 1.4)}H${fx(x)}`, '#ff8d88', s * 0.4, 0.8);

/** A lamp that hangs from the ceiling, its shade 44 wide with the bulb at (0, 0), and its cord going up 200. */
const PENDANT =
  line('M0-200V-26', '#0c2a30', 1.6) +
  area('M-5-28H5L7-20H-7Z', '#dbe8ec') +
  area('M-7-20H7Q20-14 23 0H-23Q-20-14-7-20Z', CHERRY) +
  area('M2-20H7Q20-14 23 0H12Q12-13 2-20Z', '#8f1f2e', 0.7) +
  line('M-16-7Q-13-13-7-16', '#ffb3ad', 2, 0.9) +
  oval(0, 0, 23, '#fff2c9', 3.4) +
  oval(0, 1, 6, '#fff');

// ---------- the jukebox ----------

/** An arch as path data: `R` from (cx, cy) to its round top, with straight sides down to `foot`. */
const arch = (cx, cy, R, foot) =>
  `M${fx(cx - R)} ${fx(foot)}V${fx(cy)}A${fx(R)} ${fx(R)} 0 0 1 ${fx(cx + R)} ${fx(cy)}V${fx(foot)}Z`;
/** What's between two arches. */
const hoop = (cx, cy, R0, R1, foot, colour, o = 1) =>
  `<path d="${arch(cx, cy, R0, foot)}${arch(cx, cy, R1, foot)}" style="fill:${colour};fill-rule:evenodd${o < 1 ? `;fill-opacity:${o}` : ''}"/>`;

// how far from its middle the parts of the jukebox reach, in parts of the letter wheel's radius
const TUBE = [1.195, 1.085]; // the glass tube with the bubbles
/** Its case: wood, chrome, the tube, a fan of red and gold behind the record, and (where there's room) the keys. */
function jukebox({ cx, cy, q, H }) {
  const foot = H + 20;
  /** An arch of the jukebox, `k` radii of the letter wheel out. */
  const a = (k, colour) => area(arch(cx, cy, q * k, foot), colour);
  let h = area(arch(cx, cy, q * 1.31, foot), '#061a20', 0.34);
  h +=
    a(1.262, 'url(#bi-chromes)') +
    a(1.248, '#7a1c2a') +
    a(1.232, '#a92a39') +
    a(1.215, '#5d1220') +
    a(TUBE[0] + 0.012, 'url(#bi-chromes)');
  h += a(TUBE[0], 'url(#bi-tube)');
  h +=
    hoop(cx, cy, q * 1.182, q * 1.16, foot, '#fff', 0.5) +
    hoop(cx, cy, q * 1.106, q * TUBE[1], foot, '#7a1c2a', 0.3);
  h += a(TUBE[1], 'url(#bi-chromes)') + a(TUBE[1] - 0.014, '#8f1f2e');
  // the fan
  const n = 44;
  const far = q * 1.07;
  let rays = '';
  let gold = '';
  for (let i = 0; i < n; i++) {
    const [t0, t1, t2] = [0, 0.5, 0.62].map((k) => ((i + k) / n) * Math.PI * 2);
    /** The end of a ray: on the arch, or as far down as it goes. */
    const end = (t) => {
      const [c, sn] = [Math.cos(t), Math.sin(t)];
      const long = sn > 0 ? Math.min(Math.abs(far / (c || 1e-6)), (foot - cy) / sn) : far;
      return `${fx(cx + c * long)} ${fx(cy + sn * long)}`;
    };
    rays += `M${fx(cx)} ${fx(cy)}L${end(t0)}L${end(t1)}Z`;
    gold += `M${fx(cx)} ${fx(cy)}L${end(t1)}L${end(t2)}Z`;
  }
  h += area(rays, '#d3323f') + area(gold, '#ffd27a');
  // the record's place
  h +=
    oval(cx, cy, q * 1.03, '#3d0b16', q * 1.03, 0.55) +
    oval(cx, cy, q * 1.012, 'url(#bi-chromes)') +
    oval(cx, cy, q * 0.985, '#0b1016');
  const room = H - cy - q * 1.06;
  if (room > q * 0.22) {
    // a panel of keys, one for each letter of the alphabet, and strips with the songs' names
    const [w, x, y] = [q * 1.5, cx - q * 0.75, cy + q * 1.07];
    const tall = Math.min(room - 6, q * 0.42);
    h +=
      box(x, y, w, tall, 'url(#bi-chrome)', q * 0.03) +
      box(x + q * 0.015, y + q * 0.015, w - q * 0.03, tall - q * 0.03, '#123b42', q * 0.024);
    const key = (w - q * 0.1) / 13;
    for (let i = 0; i < 26; i++) {
      const [kx, ky] = [x + q * 0.05 + (i % 13) * key, y + q * 0.045 + Math.floor(i / 13) * key * 1.12];
      h +=
        box(kx + key * 0.07, ky + key * 0.1, key * 0.86, key * 0.92, '#a08d6b', key * 0.18) +
        box(kx + key * 0.07, ky, key * 0.86, key * 0.9, CREAM, key * 0.18);
    }
    h += `<text x="${fx(x)}" y="${fx(y)}" style="font:700 ${fx(key * 0.56)}px system-ui,sans-serif;fill:#8f1f2e;text-anchor:middle">${[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((c, i) => `<tspan x="${fx(x + q * 0.05 + ((i % 13) + 0.5) * key)}" y="${fx(y + q * 0.045 + Math.floor(i / 13) * key * 1.12 + key * 0.66)}">${c}</tspan>`).join('')}</text>`;
    const y2 = y + q * 0.06 + key * 2.3;
    for (let i = 0; i < 6; i++) {
      const [sx, sy, sw, sh] = [
        x + q * 0.06 + ((i % 3) * (w - q * 0.12)) / 3,
        y2 + Math.floor(i / 3) * q * 0.075,
        (w - q * 0.12) / 3 - q * 0.02,
        q * 0.058,
      ];
      if (sy + sh > y + tall - q * 0.02) break;
      h +=
        box(sx, sy, sw, sh, '#fffaf0', q * 0.008) +
        box(sx, sy + sh * 0.4, sw, sh * 0.2, CHERRY, 0, 0.8) +
        line(
          `M${fx(sx + sw * 0.1)} ${fx(sy + sh * 0.22)}h${fx(sw * 0.6)}M${fx(sx + sw * 0.1)} ${fx(sy + sh * 0.8)}h${fx(sw * 0.45)}`,
          '#4b4152',
          sh * 0.12
        );
    }
  }
  return h;
}
/** Its record, 200 across about (0, 0): grooves, and a label with the game's name round it. */
const RECORD = (label = CHERRY) =>
  oval(0, 0, 100, '#12131c') +
  [93, 88, 82, 77, 71, 66, 60, 55, 49]
    .map(
      (q, i) =>
        `<circle r="${q}" style="stroke:${i % 3 ? '#262a3a' : '#3a4058'};stroke-width:${i % 3 ? 1 : 1.6}"/>`
    )
    .join('') +
  oval(0, 0, 40, label) +
  `<circle r="36.500" style="stroke:${CREAM};stroke-width:1.2"/><circle r="17" style="stroke:${CREAM};stroke-width:1.2"/>` +
  [...'LETTERSPHERE']
    .map(
      (c, i) =>
        `<g transform="rotate(${i * 30}) translate(0 -26.800) scale(.5)">${line(LETTERS[c], CREAM, 4)}</g>`
    )
    .join('') +
  oval(0, 0, 11, CREAM) +
  oval(0, 0, 3.4, '#12131c');
/** Light on a record, which stays where it is while that turns. */
const SHEEN =
  area('M0 0L-34-94A100 100 0 0 0-68-73.300ZM0 0L34 94A100 100 0 0 0 68 73.300Z', '#cfe0ff', 0.2) +
  area('M0 0L-46-88.800A100 100 0 0 0-56-82.800ZM0 0L46 88.800A100 100 0 0 0 56 82.800Z', '#fff', 0.24);
/** What the jukebox wears on top, 150 wide with its foot at (0, 0): wings of chrome, and a plate with the game's name. */
const CREST =
  both(
    area('M-4 2Q-30 2-74-2Q-60-12-42-14Q-56-20-52-24Q-34-25-24-20Q-30-28-24-32Q-10-29-4-18Z', '#5c747e') +
      area(
        'M-4 0Q-30 0-72-3Q-58-11-38-13L-4-9ZM-4-12L-36-15Q-50-20-49-23Q-32-23-20-18L-4-14ZM-4-18L-18-20Q-26-27-22-30Q-10-27-4-20Z',
        '#dbe8ec'
      )
  ) +
  area('M-15 6V-20Q-15-38 0-38T15-20V6Z', '#8f1f2e') +
  area('M-11.500 6V-20Q-11.500-34.500 0-34.500T11.500-20V6Z', '#ffd27a') +
  line('M-3.500-9V-25L6-28V-12', '#7a1c2a', 2.6) +
  oval(-5.7, -8.5, 3.5, '#7a1c2a', 2.7) +
  oval(3.8, -11.5, 3.5, '#7a1c2a', 2.7);

/** The jukebox with all that moves on it: its record, the bubbles in its tubes, and the light in them. (cx, cy) is the record's middle, q the letter wheel's radius, H how far down it goes. */
function jukeboxPlays(r, { cx, cy, q, H }) {
  const R = q * 1.32;
  const [bx, by, bw] = [cx - R, cy - R, R * 2];
  const bh = H - by;
  let h = '';
  /** A picture that covers the jukebox. */
  const over = (cls, art, vars) => sprite(cls, bx, by, bw, bh, [bx, by, bw, bh].map(fx).join(' '), art, vars);
  h += over('bg-stays', jukebox({ cx, cy, q, H }) + put(CREST, cx, cy - q * 1.25, q / 165));
  // (`--dots`: each of these is nearly all empty, and with the win's a phone would have three of them to keep)
  h += over(
    'bi-hue',
    hoop(cx, cy, q * TUBE[0], q * TUBE[1], H + 20, 'url(#bi-tube2)') +
      hoop(cx, cy, q * 1.182, q * 1.16, H + 20, '#fff', 0.5),
    { '--delay': '0s', '--dots': 2 }
  );
  h += over(
    'bi-hue',
    hoop(cx, cy, q * TUBE[0], q * TUBE[1], H + 20, 'url(#bi-tube3)') +
      hoop(cx, cy, q * 1.182, q * 1.16, H + 20, '#fff', 0.5),
    { '--delay': '-6s', '--dots': 2 }
  );
  const onPlate = [cx - q * 0.97, cy - q * 0.97, q * 1.94, q * 1.94, '-100 -100 200 200'];
  h += sprite('bi-record', ...onPlate, RECORD(), { '--dots': 2.6 });
  h += sprite('', ...onPlate, SHEEN, { '--dots': 2 });
  // bubbles, up the sides and round to the top
  const mid = (q * (TUBE[0] + TUBE[1])) / 2;
  const n = 6;
  for (let i = 0; i < n * 2; i++) {
    const side = i % 2 ? 1 : -1;
    const b = q * between(r, 0.034, 0.072);
    const secs = between(r, 6.5, 10);
    h += el(
      'bi-rises',
      {
        left: `${fx(cx)}px`,
        top: `${fx(cy)}px`,
        '--low': `${fx(H - cy + 12)}px`,
        '--round': deg(-side * 86),
        '--d': `${fx(secs)}s`,
        '--delay': `${fx((-secs * (i + between(r, 0, 0.8))) / (n * 2))}s`,
      },
      `<i style="left:${fx(side * mid - b / 2 + between(r, -0.018, 0.018) * q)}px;top:${fx(-b / 2)}px;width:${fx(b)}px;height:${fx(b)}px"></i>`
    );
  }
  return h;
}

/** The pies that go round in their glass case, and its glass, on (x, foot). (PIE_CASE[0] goes behind them.) */
function piesGoRound(x, foot, k) {
  let h = '';
  // pies that go round: each slides from one side of the case to the other, and passes behind the others
  const kinds = ['#c4363f', '#4f3f86', '#e08a35', '#8f1f4a'];
  for (let row = 0; row < 2; row++)
    for (let i = 0; i < 2; i++)
      h += sprite(
        'bi-pie',
        x - 24 * k,
        foot - (row ? 72 : 30) * k,
        48 * k,
        30 * k,
        '-24 -28 48 30',
        pie(kinds[row * 2 + i]),
        { '--x': `${fx(30 * k)}px`, '--d': '15s', '--delay': `${fx(-row * 4 - i * 7.5)}s` }
      );
  h += sprite('', x - 66 * k, foot - 104 * k, 132 * k, 112 * k, '-66 -104 132 112', PIE_CASE[1]);
  return h;
}
/** One of the neon signs (see NEONS) about (x, y). It falters every `secs` seconds. */
function neonSign(name, x, y, k, secs, late) {
  let h = '';
  NEONS[name].forEach(([d, colour], i) => {
    // (one of its tubes)
    h += sprite('bi-neon', x - 32 * k, y - 38 * k, 64 * k, 68 * k, '-32 -38 64 68', neon(d, colour, 2.4), {
      '--d': `${fx(secs + i * 2)}s`,
      '--delay': `${fx(late)}s`,
    });
  });
  return h;
}
/** The bulbs that run along the arrow of the drive-in's sign, with its foot at (x, y). */
function bulbsRun(x, y, k) {
  let h = '';
  for (let n = 0; n < 3; n++)
    h += sprite(
      'bi-signbulbs',
      x - 80 * k,
      y - 160 * k,
      160 * k,
      110 * k,
      '-80 -160 160 110',
      line(
        SIGN_BULBS.filter((_, i) => i % 3 === n)
          .map(([a, b]) => `M${a} ${b}h.01`)
          .join(''),
        '#fff3c4',
        8
      ),
      { '--delay': `${fx(n * 0.4 - 1.2)}s` }
    );
  return h;
}
/** The bear, who tosses his pancake over and over: his chin at (x, y), `s` px to a unit. */
function bearCooks([x, y], s) {
  let h = '';
  h += sprite('bi-chef', x - 12 * s, y - 14 * s, 24 * s, 30 * s, '-12 -14 24 30', CHEF, {
    'transform-origin': '50% 90%',
  });
  h += sprite('bi-pan', x + 1.6 * s, y - 12 * s, 28 * s, 22 * s, '-4 -17 28 22', PAN_ARM, {
    'transform-origin': '14.300% 77.300%',
  });
  h += sprite('bi-pancake', x + 13.2 * s, y - 11.2 * s, 10 * s, 3.4 * s, '-5 -1.500 10 3.400', PANCAKE, {
    '--up': `${fx(-12 * s)}px`,
  });
  return h;
}
/** A lamp over the counter with its light, the bulb at (x, y). `i` sets how it sways. */
function lampSways(x, y, k, i) {
  return (
    sprite(
      '',
      x - 90 * k,
      y - 40 * k,
      180 * k,
      180 * k,
      '-90 -40 180 180',
      area('M-22 0H22L74 140H-74Z', 'url(#bi-lampcone)') + oval(0, 2, 60, 'url(#bi-lamplight)', 40)
    ) +
    sprite('bv-sway', x - 24 * k, y - 200 * k, 48 * k, 206 * k, '-24 -200 48 206', PENDANT, {
      'transform-origin': '50% 0',
      '--turn': deg(0.8),
      '--d': `${5 + i}s`,
      '--delay': `${-i * 2}s`,
    })
  );
}

/**
 * Diner: a roadside diner as the sun goes down: a bear frying pancakes behind the counter, guests with
 * their backs to us, the drive-in through the window, and the jukebox playing in front.
 */
function diner(r) {
  const p = dinerPlan();
  layout.diner = p;
  const { W, H, M, wide, cx, cy, q, pane, sill, back, top, edge, seat, foot, s } = p;
  /** Closer together, for what's left of the jukebox in a wide window: a list of things, each with where it is across at `i`. */
  const closer = (list, i) =>
    list.map((thing) => thing.map((v, j) => (wide && j === i && v < 0.65 ? v * p.g : v)));
  // what stands along the wall: [what, where across, how big]
  p.goods = wide
    ? [
        ['case', 0.09],
        ['cups4', 0.175],
        ['brewer', 0.245],
        ['mixer', 0.46],
        ['cups3', 0.5],
        ['case', 0.585],
        ['brewer', 0.93],
      ]
    : W > H * 0.62
      ? [
          ['case', 0.1],
          ['cups4', 0.2],
          ['brewer', 0.3],
          ['mixer', 0.66],
          ['cups3', 0.72],
          ['case', 0.86],
        ]
      : [
          ['case', 0.12],
          ['cups3', 0.3],
          ['mixer', 0.68],
          ['brewer', 0.86],
        ];
  p.goods = closer(p.goods, 1);
  let h = defs(DINER_PAINT);

  // ---- outside
  const { h: view1, hz, tall } = outside(r, p);
  const [fx0, fy0, fw] = farScreen(p, hz, tall);
  const fh = fw * 0.52;
  p.far = [fx0, fy0 - fh * 1.32, fw, fh];
  // the drive-in: the screen on its legs, and a few cars in front of it
  let there = area(
    `M${fx(fx0 - fw * 0.42)} ${fx(fy0)}V${fx(fy0 - fh)}h${fx(fw * 0.05)}V${fx(fy0)}ZM${fx(fx0 + fw * 0.37)} ${fx(fy0)}V${fx(fy0 - fh)}h${fx(fw * 0.05)}V${fx(fy0)}Z`,
    '#2a1c3d'
  );
  there +=
    box(fx0 - fw * 0.53, fy0 - fh * 1.36, fw * 1.06, fh * 1.08, '#2a1c3d', 2) +
    box(fx0 - fw / 2, fy0 - fh * 1.32, fw, fh, '#b9c6e6');
  const signK = (tall * 0.62) / 180;
  const signAt = [wide ? W * 0.52 : W > H * 0.62 ? W * 0.67 : fx0 + fw * 0.53 + 78 * signK, hz + tall * 0.05];
  there += put(DRIVE_SIGN, ...signAt, signK);
  // the road, right outside
  const road = hz + tall * 0.1;
  there += box(0, road, W, sill - road + 6, '#2b2143') + box(0, road, W, 1.6, '#c98a86', 0, 0.5);
  let dashes = '';
  for (let x = 0; x < W; x += M * 0.09)
    dashes += `M${fx(x)} ${fx(road + (sill - road) * 0.42)}h${fx(M * 0.045)}`;
  there += line(dashes, '#ffd27a', Math.max(1.2, tall * 0.012), 0.7);
  h += strip(view1 + there, pane - 4, sill + 8);
  // the film's light on the screen, and on the ground before it
  h += el('bi-filmflick', {
    left: `${fx(fx0 - fw / 2)}px`,
    top: `${fx(fy0 - fh * 1.32)}px`,
    width: `${fx(fw)}px`,
    height: `${fx(fh)}px`,
    background: 'linear-gradient(120deg,#fff,#dfe8ff 60%,#fff)',
  });
  h += sprite(
    '',
    fx0 - fw / 2,
    fy0 - fh * 1.32,
    fw,
    fh,
    '0 0 100 52',
    `<g>${oval(70, 18, 9, '#8797c4') + area('M0 40Q24 28 50 40T100 36V52H0Z', '#6d7cab')}</g><g transform="translate(34 30) rotate(34)">${area('M0-14Q7-6 5 6H-5Q-7-6 0-14ZM-5 1L-10 9L-4 7ZM5 1L10 9L4 7Z', '#46527c')}</g>`
  );
  h += bulbsRun(...signAt, signK);
  // now and then a car comes by
  const ck = (tall * 0.2) / 47;
  for (const [body, dark, roof, y, secs, late, back1] of [
    ['#5fb7ae', '#2f7a78', '#f6ead2', 0.36, 19, 3, 0],
    ['#e6804f', '#a34a2e', '#fff3dc', 0.86, 23, 14, 1],
  ]) {
    const w = 190 * ck;
    h += sprite(
      'bi-drives',
      back1 ? -w : W,
      road + (sill - road) * y - 50 * ck,
      w,
      56 * ck,
      '-125 -50 190 56',
      `${area('M-62-20L-125-34V-2Z', 'url(#bi-headlight)')}${roadCar(body, dark, roof)}`,
      {
        '--dx': `${fx((W + w) * (back1 ? 1 : -1))}px`,
        '--flip': back1 ? -1 : 1,
        '--d': `${secs}s`,
        '--delay': `${-late}s`,
      }
    );
  }

  // ---- the wall and what stands there
  const { h: wall, k } = dinerWall(p);
  h += stays(strip(wall, 0, top + 4));
  for (const [what, x, z = 1] of p.goods) {
    const [gx, gk] = [x * W, k * z];
    if (what === 'case') {
      h += piesGoRound(gx, back + 2, gk);
    } else if (what === 'mixer')
      h += sprite(
        'bi-shakes',
        gx - 22 * gk,
        back + 2 - 68 * gk,
        24 * gk,
        64 * gk,
        '-22 -68 24 64',
        MIXER_CUP
      );
    else if (what === 'brewer')
      for (let i = 0; i < 2; i++)
        h += sprite(
          'bi-steam',
          gx - 14 * gk,
          back - 142 * gk,
          28 * gk,
          44 * gk,
          '-14 -44 28 44',
          line('M-3 0Q-9-10-3-20T-3-40', '#eaf7f5', 3.4, 0.6),
          { '--delay': `${fx(-i * 2.4)}s` }
        );
  }
  // neon on the glass
  const signs = wide
    ? [
        ['cup', 0.145, 0.34],
        ['shake', 0.61, 0.36],
      ]
    : [['cup', 0.8, 0.36]];
  for (const [name, x, y] of signs) {
    const ns = (tall * (wide ? 0.34 : 0.4)) / 60;
    const [nx, ny] = [x * W, pane + tall * y];
    h += neonSign(name, nx, ny, ns, 7 + x * 5, -x * 9);
  }

  // ---- the bear and his pancake
  p.chef = [W * (wide ? 0.332 * p.g : 0.49), top - 12.5 * s];
  const { chef } = p;
  h += bearCooks(chef, s);

  // ---- the counter, the floor and the stools
  let near = dinerCounter(p);
  const spots = wide
    ? [
        ...[0.055, 0.15, 0.245, 0.425, 0.52].slice(0, p.guests).map((x) => x * p.g),
        ...(p.beyond ? [0.868] : []),
      ]
    : W > H * 0.62
      ? [0.08, 0.24, 0.39, 0.66, 0.81, 0.95]
      : [0.115, 0.32, 0.725, 0.925];
  const who = wide
    ? ['fox', 'rabbit', 'mouse', 'cat', 'raccoon']
    : W > H * 0.62
      ? ['mouse', 'fox', 'rabbit', 'cat', 'raccoon', 'mouse']
      : ['fox', 'rabbit', 'cat', 'raccoon'];
  const ck2 = s * 0.115;
  const on = top + (edge - top) * 0.62;
  const things = wide
    ? [
        [0.102, SHAKE('#f7a9bd')],
        [0.198, NAPKINS],
        [0.292, bottleOf('#d3323f', '#8f1f2e')],
        [0.306, bottleOf('#f0b93f', '#b97f1e')],
        [0.472, SHAKE('#f3dfb4')],
        [0.008, SHAKE('#8a5a3c')],
        [0.63, NAPKINS],
      ]
    : [
        [0.222, SHAKE('#f7a9bd')],
        [0.4, bottleOf('#d3323f', '#8f1f2e')],
        [0.44, bottleOf('#f0b93f', '#b97f1e')],
        [0.572, NAPKINS],
        [0.786, SHAKE('#f3dfb4')],
        [0.985, SHAKE('#8a5a3c')],
        [0.02, NAPKINS],
      ];
  for (const [x, art] of closer(things, 0)) near += put(art, x * W, on, ck2);
  for (const x of spots) near += stool(x * W, seat, foot + (H - foot) * 0.06, s);
  h += stays(strip(near, top - 86 * ck2, H));
  spots.forEach((x, i) => {
    h += sitter(who[i], x * W, seat - s * 1.6, s, i, !wide && x > 0.85);
  });
  // lamps over the counter
  const lk = (M * (wide ? 0.075 : 0.112)) / 46;
  // (where each lamp hangs)
  p.lamps = (wide ? [0.045, 0.245, 0.445, 0.645] : [0.09, 0.5, 0.95]).map((x) => [
    x * W,
    pane * (wide ? 1.42 : 1.5),
  ]);
  p.lamps.forEach(([x, y], i) => {
    // (one lamp)
    h += lampSways(x, y, lk, i);
  });

  // ---- the jukebox (its win starts behind it)
  h += '<div class="bi-behind bg-full"></div>';
  h += jukeboxPlays(r, p);
  return h;
}

// a note, or two of them, about (0, 0) and 30 or so tall
const NOTES = [
  'M4-15V7A6 4.600 0 1 1 1 3.400V-15ZM1-15Q11-12 11-3Q9-9 1-9Z',
  'M-9-11L11-15V6A5.600 4.400 0 1 1 8 2.400V-9L-6-6.200V10A5.600 4.400 0 1 1-9 6.400Z',
];
const PARTY = ['#ffd27a', '#ff8fc0', '#8ff0dc', '#ff8573', '#c9b4ff', '#fff6e6'];

/** The win: the jukebox throws out its records in a whirl of light and notes, and the bear his pancakes. (The stools spin in the stylesheet.) */
function dinerWin(r) {
  const p = layout.diner;
  if (!p) return '';
  const { W, H, M, wide, cx, cy, q, chef, s } = p;
  // ---- behind it: a fan of beams that sways, and notes
  const far = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy));
  let beams = '';
  for (let i = 0; i < 7; i++) {
    // (from the left over the top to the right: what's lower is behind the jukebox)
    const [a, b] = [-0.27, 0.27].map((c) => ((i - 3 + c) / 12) * Math.PI * 2 - Math.PI / 2);
    beams += area(
      `M0 0L${fx(Math.cos(a) * 100)} ${fx(Math.sin(a) * 100)}L${fx(Math.cos(b) * 100)} ${fx(Math.sin(b) * 100)}Z`,
      `url(#bi-jray${i % 3})`
    );
  }
  const long = far * 0.76; // (what turns costs the more to draw the bigger it is)
  let back = sprite('bi-beams', cx - long, cy - long, long * 2, long, '-100 -100 200 100', beams, {
    '--dots': 1.2,
  });
  for (let i = 0; i < 12; i++) {
    const a = ((i + between(r, 0.1, 0.9)) / 12 - 0.5) * (wide ? 2.6 : 2);
    const size = M * between(r, 0.055, 0.1);
    back += sprite(
      'bi-notefly',
      cx + Math.sin(a) * q * 1.1 - size / 2,
      cy - Math.cos(a) * q * 1.1 - size / 2,
      size,
      size,
      '-16 -18 32 32',
      area(NOTES[i % 2], PARTY[i % PARTY.length]),
      {
        '--dx': `${fx(Math.sin(a) * between(r, 0.3, 0.75) * M)}px`,
        '--dy': `${fx(-between(r, 0.32, 0.72) * H)}px`,
        '--a': deg(between(r, -28, 28)),
        '--d': `${fx(between(r, 1.7, 2.3))}s`,
        '--t': `${fx(0.15 + (i % 8) * 0.2)}s`,
      }
    );
  }
  // ---- in front: light runs through the tubes, records fly out all round, and pancakes come down
  const R = q * 1.32;
  const [bx, by, bh] = [cx - R, cy - R, H - cy + R];
  let h = sprite(
    'bi-blink',
    bx,
    by,
    R * 2,
    bh,
    [bx, by, R * 2, bh].map(fx).join(' '),
    hoop(cx, cy, q * TUBE[0], q * TUBE[1], H + 20, '#fffbe8'),
    { '--dots': 1.5 }
  );
  const n = 9;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + between(r, -0.14, 0.14);
    const size = M * between(r, 0.24, 0.36);
    const out = far * between(r, 0.92, 1.12);
    h += sprite(
      'bi-flies',
      cx - size / 2,
      cy - size / 2,
      size,
      size,
      '-100 -100 200 200',
      RECORD(PARTY[i % 5]) + SHEEN,
      {
        '--dx': `${fx(Math.cos(a) * out)}px`,
        '--dy': `${fx(Math.sin(a) * out * 0.92)}px`,
        '--a': deg(between(r, -38, 38)),
        '--flat': fx(between(r, 0.36, 0.72)),
        '--spin': deg(between(r, 500, 900) * (i % 2 ? 1 : -1)),
        '--d': `${fx(between(r, 1.5, 2))}s`,
        '--t': `${fx(0.1 + ((i * 5) % n) * 0.2)}s`,
        '--dots': 3.5, // (it grows to nearly twice its size)
      }
    );
  }
  for (let i = 0; i < 6; i++) {
    const size = s * 10;
    h += sprite(
      'bi-tossed',
      chef[0] + 13 * s - size / 2,
      chef[1] - 11 * s,
      size,
      size * 0.34,
      '-5 -1.500 10 3.400',
      PANCAKE,
      {
        '--dx': `${fx(M * [-0.3, 0.16, -0.12, 0.3, 0.04, -0.42][i])}px`,
        '--up': `${fx(-(chef[1] - 6 * s - H * 0.03) * [0.92, 0.75, 1, 0.8, 0.95, 0.7][i])}px`,
        '--down': `${fx(H * 0.62)}px`,
        '--turn': deg([-620, 540, -460, 700, 520, -560][i]),
        '--t': `${fx(0.2 + i * 0.22)}s`,
      }
    );
  }
  return [back, h];
}

const DINER_PAINT =
  lin('bi-dusk', [
    [0, '#2c2a66'],
    [0.32, '#6a3f88'],
    [0.6, '#cf5f80'],
    [0.82, '#ff9d6c'],
    [1, '#ffd08c'],
  ]) +
  lin('bi-shine', [
    [0, '#ff9d9c', 0.34],
    [1, '#ff9d6c', 0],
  ]) +
  rad('bi-glowing', [
    [0, '#ff7a6a', 0.55],
    [0.55, '#ff6a7a', 0.22],
    [1, '#ff6a7a', 0],
  ]) +
  rad('bi-sunset', [
    [0, '#fff0bd', 0.95],
    [0.22, '#ffd08c', 0.65],
    [1, '#ff9d6c', 0],
  ]) +
  lin('bi-chrome', [
    [0, '#f8fdff'],
    [0.3, '#b9ccd3'],
    [0.52, '#5c747e'],
    [0.66, '#9db4bd'],
    [1, '#e6f1f4'],
  ]) +
  lin(
    'bi-stoolpost',
    [
      [0, '#5c747e'],
      [0.28, '#f4fbff'],
      [0.6, '#9db4bd'],
      [1, '#4b626c'],
    ],
    [0, 0, 1, 0]
  ) +
  lin(
    'bi-chromes',
    [
      [0, '#5c747e'],
      [0.1, '#f4fbff'],
      [0.3, '#8fa3ad'],
      [0.5, '#fff'],
      [0.7, '#8fa3ad'],
      [0.9, '#f4fbff'],
      [1, '#5c747e'],
    ],
    [0, 0, 1, 0]
  ) +
  lin('bi-tiles', [
    [0, '#0a2930', 0.62],
    [0.5, '#0a2930', 0.34],
    [1, '#0a2930', 0.5],
  ]) +
  lin(
    'bi-headlight',
    [
      [0, '#fff3c4', 0],
      [1, '#fff3c4', 0.7],
    ],
    [0, 0, 1, 0]
  ) +
  lin('bi-lampcone', [
    [0, '#ffe9b0', 0.34],
    [1, '#ffe9b0', 0],
  ]) +
  rad('bi-lamplight', [
    [0, '#fff0c0', 0.75],
    [0.4, '#ffdc96', 0.28],
    [1, '#ffdc96', 0],
  ]) +
  // (the beams of the win fade from the middle of the drawing, not of each beam)
  ['#ffd27a', '#ff8fc0', '#7fe8e0']
    .map(
      (c, i) =>
        `<radialGradient id="bi-jray${i}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="100"><stop offset="0" stop-color="${c}" stop-opacity=".6"/><stop offset=".6" stop-color="${c}" stop-opacity=".42"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`
    )
    .join('') +
  lin('bi-tube', [
    [0, '#ffd15c'],
    [0.4, '#ff8a4a'],
    [0.75, '#f2506a'],
    [1, '#c22f6a'],
  ]) +
  lin('bi-tube2', [
    [0, '#ff8fc0'],
    [0.45, '#b06cf0'],
    [1, '#5a5ee6'],
  ]) +
  lin('bi-tube3', [
    [0, '#b8f58a'],
    [0.45, '#3fd6a8'],
    [1, '#22a3c4'],
  ]);

// ======================================================================
// Drive-In
// ======================================================================

/** Where everything at the drive-in goes. hz: the horizon; dash: the top of the dashboard; film: the screen's box. */
function drivePlan() {
  const { W, H, M, wide } = view();
  const [cx, cy, q] = letterSpot(W, H);
  const hz = H * (wide ? 0.5 : 0.43);
  const dash = H * (wide ? 0.7 : 0.615);
  const w = wide ? Math.min(W * 0.5, H * 0.74) : Math.min(W * 0.78, H * 0.35);
  const h = w * 0.5625;
  const film = [W * (wide ? 0.5 : 0.475) - w / 2, wide ? H * 0.1 : H * 0.383 - h, w, h];
  // the steering wheel: round the letters on a phone, and in front of you, on the left, on a wide screen
  const steer = wide ? [W * 0.2, H * 0.99, H * 0.4] : [cx, cy, q * 1.22];
  return { W, H, M, wide, hz, dash, film, steer };
}

// ---------- the film ----------
// It has three shots of 8 seconds, in silvery greys, 160 x 90 each.
const FILM = { light: '#eaf0ff', pale: '#c5d0ec', mid: '#8b99c4', deep: '#46527c', ink: '#1b2140' };
/** A rocket with a mouse in it, 60 tall about (0, 0) and flying up. The colours: its body, the side in shadow, its fins and nose, those in shadow, and the mouse's. */
const rocket = (body, shade, fin, dark, mouse) =>
  area('M-9 14Q-20 18-21 32Q-14 25-7 25ZM9 14Q20 18 21 32Q14 25 7 25Z', fin) +
  area('M9 14Q20 18 21 32Q16 27 11 25Z', dark) +
  area('M0-32Q14-16 12 8Q11 20 7 27H-7Q-11 20-12 8Q-14-16 0-32Z', body) +
  area('M0-32Q14-16 12 8Q11 20 7 27H2Q9 6 0-32Z', shade) +
  area('M0-32Q7-24 9.600-14.500Q0-11-9.600-14.500Q-7-24 0-32Z', fin) +
  area('M0-32Q7-24 9.600-14.500Q7-13.300 4.500-12.900Q5-22 0-32Z', dark) +
  area('M-7 27H7L5 31H-5Z', dark) +
  oval(0, -1, 8.2, dark) +
  oval(0, -1, 6.8, '#fff') +
  oval(0, -1, 6.8, mouse, 6.8, 0.24) +
  both(oval(-3.7, -4.2, 2.2, mouse)) +
  oval(0, 0, 4.2, mouse, 3.9) +
  oval(-1.5, -0.7, 0.7, '#1b2140') +
  oval(1.5, -0.7, 0.7, '#1b2140') +
  oval(0, 1.4, 0.9, '#1b2140', 0.7) +
  area('M0 14Q3 16 2.600 27H-2.600Q-3 16 0 14Z', fin);
// and the colours that it has once it's out of the film
const ROCKET_COLORS = ['#fff6e6', '#d8c3d6', '#ff5a5f', '#a8323f', '#b9bdcd'];
const FILM_ROCKET = rocket(FILM.light, FILM.pale, FILM.deep, FILM.ink, FILM.mid);
const FLAME_OUT = area('M-5 0Q-8 10 0 22Q8 10 5 0Z', FILM.pale) + area('M-3 0Q-4 6 0 13Q4 6 3 0Z', '#fff');
/** The moon with a face, 60 across about (0, 0). Its eyes are apart: it winks. */
const FILM_MOON =
  oval(0, 0, 30, FILM.light) +
  area('M12-27.500A30 30 0 0 1 12 27.500A34 34 0 0 0 12-27.500Z', FILM.pale) +
  oval(-17, -14, 4, FILM.pale, 3.2) +
  oval(15, 14, 5, FILM.pale, 4) +
  oval(-4, 23, 3, FILM.pale, 2) +
  oval(-13, 6, 4.6, FILM.pale, 3) +
  oval(13, 5, 4.6, FILM.pale, 3) +
  area('M-3.500 2Q0-4 3.500 2Q4 6 0 6T-3.500 2Z', FILM.pale) +
  area('M-10 10Q0 14 10 10Q8 19 0 19T-10 10Z', FILM.ink) +
  area('M-5 17Q0 13.500 5 17Q3 19 0 19T-5 17Z', FILM.mid);
const FILM_EYES = both(oval(-8, -5, 4, '#fff', 5) + oval(-7, -4, 2, FILM.ink, 2.8));
/** The mouse on the moon, in its space suit, 34 tall with its feet at (0, 0). */
const FILM_MOUSE =
  line('M-4-5L-5-1M4-5L5-1', FILM.pale, 4.6) +
  area('M-8-5Q-9-15 0-15T8-5Q4-3 0-3T-8-5Z', FILM.light) +
  line('M-6-12L-13-8M6-12L13-17', FILM.pale, 3.8) +
  box(-4, -11, 8, 5, FILM.mid, 1) +
  both(oval(-6, -28, 4.4, FILM.mid)) +
  oval(0, -22, 9.5, '#fff', 8.8, 0.95) +
  oval(0, -21, 6.6, FILM.mid, 6) +
  oval(-2.4, -22, 1.1, FILM.ink) +
  oval(2.4, -22, 1.1, FILM.ink) +
  oval(0, -19, 1.3, FILM.ink, 1) +
  area('M-7-27Q-4-31 1-30.500Q-4-29-6-24Z', '#fff');

/** Stars for a shot's sky, as one path. */
const filmStars = (r, n) =>
  line(
    Array.from({ length: n }, () => `M${fx(r() * 160)} ${fx(r() * 78)}h.01`).join(''),
    FILM.light,
    1.3,
    0.85
  );

/** The film on its screen: the three shots one after the other, the flicker, and a scratch. */
function film(r, [x, y, w, h]) {
  const k = w / 160;
  /** A shot: what stands still in it, and what moves. */
  const shot = (n, still, moving) =>
    el(
      'bi-shot bg-full',
      { '--delay': `${n * 8 - 24}s` },
      `<svg class="bg-full" viewBox="0 0 160 90">${still}</svg>${moving}`
    );
  /** A piece of a shot: a drawing in its own box [left, top, w, h], about the place (px, py) in the shot. */
  const piece = (cls, px, py, [a, b, c, d], art, z = 1, vars = {}) =>
    sprite(cls, (px + a * z) * k, (py + b * z) * k, c * z * k, d * z * k, `${a} ${b} ${c} ${d}`, art, {
      '--u': `${fx(k)}px`,
      ...vars,
    });
  const night = box(0, 0, 160, 90, FILM.ink);
  // 1: the rocket goes by, and the moon winks at it
  let h1 =
    piece('bi-turnsup', 118, 38, [-32, -32, 64, 64], FILM_MOON) +
    piece('bi-wink', 118, 38, [-32, -32, 64, 64], FILM_EYES);
  h1 += piece(
    'bi-flyby',
    0,
    62,
    [-24, -36, 48, 96],
    `<g transform="rotate(68)">${put(FLAME_OUT, 0, 30, 1)}${FILM_ROCKET}</g>`,
    0.8
  );
  // 2: the mouse hops over the moon
  const craters = [
    [20, 80, 12],
    [64, 85, 16],
    [112, 78, 11],
    [146, 86, 14],
  ]
    .map(([a, b, c]) => oval(a, b, c, FILM.mid, c * 0.26) + oval(a, b + 0.8, c * 0.86, FILM.deep, c * 0.18))
    .join('');
  const land2 =
    night +
    filmStars(r, 40) +
    oval(34, 26, 14, FILM.mid) +
    area('M24 20Q30 14 36 18Q40 22 34 25Q26 28 24 20ZM34 31Q42 28 45 33Q40 40 33 38Z', FILM.light) +
    area('M0 74Q40 66 80 71T160 68V90H0Z', FILM.pale) +
    craters +
    put(FILM_ROCKET, 139, 52, 0.7);
  const h2 = piece('bi-hops', 14, 78, [-18, -36, 36, 40], FILM_MOUSE, 1);
  // 3: its title
  const card =
    box(0, 0, 160, 90, FILM.deep) +
    Array.from({ length: 16 }, (_, i) => {
      // (rays behind the name)
      const [a, b] = [(i / 16) * Math.PI * 2, ((i + 0.5) / 16) * Math.PI * 2];
      return area(
        `M80 45L${fx(80 + Math.cos(a) * 100)} ${fx(45 + Math.sin(a) * 100)}L${fx(80 + Math.cos(b) * 100)} ${fx(45 + Math.sin(b) * 100)}Z`,
        FILM.mid,
        0.4
      );
    }).join('') +
    box(7, 25, 146, 40, FILM.ink, 6) +
    `<rect x="9" y="27" width="142" height="36" rx="4.500" style="stroke:${FILM.light};stroke-width:1"/>` +
    put(word('LETTERSPHERE', FILM.light, 4.4), 80, 45, 0.52) +
    line('M80 72h.01M68 72h.01M92 72h.01M80 18h.01M68 18h.01M92 18h.01', FILM.light, 3);
  const h3 =
    piece('bi-titled', 24, 76, [-24, -36, 48, 72], `<g transform="rotate(24)">${FILM_ROCKET}</g>`, 0.42) +
    piece('bi-titled', 136, 76, [-24, -36, 48, 72], `<g transform="rotate(-24)">${FILM_ROCKET}</g>`, 0.42);
  return el(
    'bi-film',
    { left: `${fx(x)}px`, top: `${fx(y)}px`, width: `${fx(w)}px`, height: `${fx(h)}px` },
    shot(0, card, h3) +
      shot(1, night + filmStars(r, 60), h1) +
      shot(2, land2, h2) +
      '<div class="bi-frames bg-full"></div><div class="bi-scratch"></div>'
  );
}

// ---------- the cars in front, from behind ----------

/** An old car from behind, 132 wide with its wheels on y = 0: [body, darker, its fins]. Its back window is dark; whoever sits in it goes on top. */
const REAR = (body, dark, pale) =>
  oval(0, 0, 70, '#05060f', 6, 0.55) +
  both(box(-55, -17, 19, 18, '#0b0c16', 4)) +
  // the roof and the back window
  area('M-38-58Q-32-82-22-84Q0-88 22-84Q32-82 38-58Z', body) +
  area('M-31-59Q-26-77-19-78.500Q0-81.500 19-78.500Q26-77 31-59Z', '#141a33') +
  // the body, its fins, and the chrome
  area(
    'M-62-14V-44Q-64-60-57-66L-51-56Q-26-62 0-62T51-56L57-66Q64-60 62-44V-14Q60-9 54-9H-54Q-60-9-62-14Z',
    body
  ) +
  area('M-62-14V-28Q0-22 62-28V-14Q60-9 54-9H-54Q-60-9-62-14Z', dark) +
  area('M-57-66L-51-56Q-26-62 0-62T51-56L57-66Q58-62 53-53Q26-59 0-59T-53-53Q-58-62-57-66Z', pale) +
  line('M-46-50Q0-56 46-50', dark, 1.2, 0.8) +
  box(-13, -36, 26, 11, '#e9dcc0', 1.5) +
  line('M-9-30.500H9', '#46527c', 3, 0.7) +
  box(-66, -20, 132, 8.5, '#c4cfe4', 4) +
  box(-66, -20, 132, 3, '#f4f8ff', 1.5) +
  both(
    oval(-55, -40, 6.5, '#5b0f1c', 7.5) + oval(-55, -40, 4.6, '#ff3f3f', 5.6) + oval(-56, -42, 1.7, '#ffc2b5')
  );
/** The same car with its roof down: whoever sits in it goes between these two. */
const OPEN_REAR = (body, dark, pale) => [
  oval(0, 0, 70, '#05060f', 6, 0.55) +
    both(box(-55, -17, 19, 18, '#0b0c16', 4)) +
    area('M-40-62Q-36-78-32-79H32Q36-78 40-62Z', '#9fb0d6', 0.3) +
    line('M-40-62Q-36-78-32-79H32Q36-78 40-62', '#c4cfe4', 1.8),
  area('M-46-54Q-46-66-38-66H-6Q-2-66-2-60V-50H-46ZM46-54Q46-66 38-66H6Q2-66 2-60V-50H46Z', '#efe4cc') +
    area(
      'M-62-14V-44Q-64-60-57-66L-51-54Q-26-58 0-58T51-54L57-66Q64-60 62-44V-14Q60-9 54-9H-54Q-60-9-62-14Z',
      body
    ) +
    area('M-62-14V-28Q0-22 62-28V-14Q60-9 54-9H-54Q-60-9-62-14Z', dark) +
    area('M-57-66L-51-54Q-26-58 0-58T51-54L57-66Q58-62 53-51Q26-55 0-55T-53-51Q-58-62-57-66Z', pale) +
    box(-13, -36, 26, 11, '#e9dcc0', 1.5) +
    line('M-9-30.500H9', '#46527c', 3, 0.7) +
    box(-66, -20, 132, 8.5, '#c4cfe4', 4) +
    box(-66, -20, 132, 3, '#f4f8ff', 1.5) +
    both(
      oval(-55, -40, 6.5, '#5b0f1c', 7.5) +
        oval(-55, -40, 4.6, '#ff3f3f', 5.6) +
        oval(-56, -42, 1.7, '#ffc2b5')
    ),
];
/** A pickup from behind, its tailgate down: whoever sits in the back goes on top. */
const TRUCK = (body, dark, pale) =>
  oval(0, 0, 66, '#05060f', 6, 0.55) +
  both(box(-54, -20, 18, 21, '#0b0c16', 4)) +
  area('M-40-62Q-37-94-30-96Q0-100 30-96Q37-94 40-62Z', body) +
  area('M-32-66Q-30-88-25-89.500Q0-92.500 25-89.500Q30-88 32-66Z', '#141a33') +
  area('M-60-14V-56Q-60-62-54-62H-46V-26H46V-62H54Q60-62 60-56V-14Z', body) +
  area('M-46-56H46V-24H-46Z', dark) +
  area('M-60-56Q-60-62-54-62H-46V-58H-56ZM60-56Q60-62 54-62H46V-58H56Z', pale) +
  // hay, and a blanket over it
  area('M-44-24V-34Q-36-40-28-36Q-18-42-8-37Q4-42 14-37Q26-42 34-36Q42-38 44-32V-24Z', '#d9b45e') +
  line('M-38-36L-34-28M-22-38L-24-29M-4-38L-8-30M12-38L16-30M28-38L24-30M38-35L40-28', '#a9823a', 1.6) +
  area('M-60-26H60V-12Q60-9 56-9H-56Q-60-9-60-12Z', body) +
  area('M-60-18H60V-12Q60-9 56-9H-56Q-60-9-60-12Z', dark) +
  box(-12, -24, 24, 10, '#e9dcc0', 1.5) +
  both(box(-58, -42, 8, 13, '#5b0f1c', 2) + box(-57, -41, 6, 11, '#ff3f3f', 1.5));

// ---------- inside our car ----------

// the digits on the dice, each 6 wide and 12 tall about (0, 0)
const DIGITS = {
  0: 'M0-6Q3-6 3 0T0 6T-3 0T0-6Z',
  1: 'M-2-3.500L.5-6V6',
  2: 'M-3-3.200Q-3-6 0-6T3-3Q3-.6-3 6H3',
  3: 'M-2.800-5Q-1.600-6 0-6Q3-6 3-3T0 0Q3 0 3 3T0 6Q-1.800 6-3 4.600',
  4: 'M1.500 6V-6L-3.200 2.600H3.200',
  7: 'M-3-6H3L-1 6',
  8: 'M0 0Q-2.700 0-2.700-3T0-6T2.700-3T0 0Q-3 0-3 3T0 6T3 3T0 0Z',
  9: 'M3-2.600Q3 .6 0 .6T-3-2.700T0-6T3-2.600Q3 3-1.600 6',
};
/** A number in those, its middle at (0, 0). */
const numeral = (n, colour, w) =>
  [...`${n}`]
    .map((c, i, all) => put(line(DIGITS[c], colour, w), (i - (all.length - 1) / 2) * 8, 0, 1))
    .join('');
/**
 * A die with twenty sides, 30 tall about (0, 0), looking straight at one of them. numbers: the one on it, and
 * the three next to it (from the right, clockwise). colours: its own, from light to dark, and the numbers'.
 */
function d20(numbers, colours, ink) {
  /** A corner: `q` out from the middle, `a` degrees round from the top. */
  const at = (q, a) => [Math.sin((a * Math.PI) / 180) * q, -Math.cos((a * Math.PI) / 180) * q];
  const [out, near] = [15, 15 * 0.618]; // (how far out its corners are, and those of the side that faces us)
  /** A side, by its three corners. */
  const side = (corners, tone) =>
    poly(corners, `fill:${colours[tone]};stroke:${colours[3]};stroke-width:.5;stroke-linejoin:round`);
  const inner = [0, 120, 240].map((a) => at(near, a));
  let h = '';
  [0, 1, 2].forEach((k) => {
    // (two sides at each of its three corners, and the one between this corner and the next)
    const a = k * 120;
    const next = inner[(k + 1) % 3];
    h += side([inner[k], at(out, a), at(out, a - 60)], [1, 2, 1][k]);
    h += side([inner[k], at(out, a), at(out, a + 60)], [1, 3, 2][k]);
    h += side([inner[k], next, at(out, a + 60)], [1, 2, 0][k]);
    const [x, y] = at(out * 0.68, a + 60);
    h += `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${a + 60 - 180}) scale(.3)">${numeral(numbers[k + 1], ink, 2.2)}</g>`;
  });
  return h + side(inner, 0) + put(numeral(numbers[0], ink, 2.1), 0, 1.2, 0.56);
}
/** A pair of them on their strings, hanging from (0, 0): 46 wide and 80 tall. (On a real one, these are the numbers beside the 20 and the 1.) */
const DICE =
  line('M0 0L-10 36M0 0L11 46', '#e9dcc0', 1) +
  put(d20([20, 8, 14, 2], ['#fff6e6', '#f0dfcd', '#d6bfc0', '#b79fae'], '#d3323f'), -10, 48, 1) +
  `<g transform="translate(12 60) rotate(14)">${d20([1, 7, 13, 19], ['#e8505a', '#d3323f', '#a82434', '#7d1a2a'], '#fff6e6')}</g>`;
/** The mirror's frame, 128 x 40 about (0, 0), and what's seen in it: the back seat and the road behind. */
const MIRROR_BACK =
  line('M0-22V-40', '#8b99c4', 6) +
  box(-66, -22, 132, 44, '#8b99c4', 16) +
  box(-66, -22, 132, 22, '#dfe7fb', 16, 0.9) +
  box(-62, -18.5, 124, 37, '#10142c', 13) +
  area('M-46-14Q0-19 46-14L52 5H-52Z', '#26305c') +
  line('M-30-10h.01M-12-12h.01M10-8h.01M28-11h.01M40-5h.01M-40-3h.01', '#cfe0ff', 1.2, 0.9) +
  area('M-62 6Q0-1 62 6V8Q62 18.500 50 18.500H-50Q-62 18.500-62 8Z', '#7d1d2b');
const MIRROR_FRONT = area(
  'M-50-18.500H-34L-48 18.500H-50Q-62 18.500-62 8V-6Q-62-18.500-50-18.500ZM-24-18.500H-18L-32 18.500H-38Z',
  '#fff',
  0.13
);
/** Popcorn in its box, 44 wide and 74 tall on (0, 0). */
const POPCORN = (() => {
  // the heap: puffs, each with a darker side
  const puffs = [
    [-15, -52],
    [-5, -56],
    [6, -55],
    [16, -51],
    [-10, -62],
    [1, -65],
    [11, -61],
    [-1, -72],
    [-18, -57],
    [19, -56],
  ];
  return (
    puffs.map(([x, y]) => oval(x, y, 7, '#e9c97c')).join('') +
    puffs.map(([x, y]) => oval(x - 1.2, y - 1.2, 5.6, '#fff6dc')).join('') +
    line('M-12-53h.01M4-58h.01M13-54h.01M-6-64h.01M6-67h.01', '#f0b93f', 2.6) +
    area('M-22-50H22L17 0H-17Z', '#fff6e6') +
    area(
      'M-22-50H-13.200L-10.200 0H-17ZM-4.400-50H4.400L3.400 0H-3.400ZM13.200-50H22L17 0H10.200Z',
      '#d3323f'
    ) +
    area('M10-50H22L17 0H8Z', '#1a0a20', 0.25) +
    line(
      'M-22-50Q-19.500-46-17.600-50T-13.200-50T-8.800-50T-4.400-50T0-50T4.400-50T8.800-50T13.200-50T17.600-50T22-50',
      '#fff6e6',
      2.4
    )
  );
})();
// one that has popped, about (0, 0)
const PUFF = oval(0, 0, 6, '#e9c97c') + oval(-1, -1, 5, '#fff6dc');
/** The speaker that hangs in the window, 44 wide and 62 tall from its hook at (0, 0). */
const SPEAKER =
  line('M-4 52Q-14 90-30 120', '#151a33', 3.4) +
  area('M-6-6H6V10H-6Z', '#5a668f') +
  box(-22, 4, 44, 52, '#5a668f', 9) +
  box(-22, 4, 44, 48, '#aeb9d8', 9) +
  box(-19, 7, 38, 5, '#e6ecfb', 2.5) +
  oval(0, 27, 14.5, '#3a4468') +
  [0, 1, 2, 3, 4]
    // (one slot of the grille)
    .map((i) =>
      line(
        `M${-Math.sqrt(170 - (i * 5 - 10) ** 2).toFixed(1)} ${17 + i * 5}H${Math.sqrt(170 - (i * 5 - 10) ** 2).toFixed(1)}`,
        '#c5d0ec',
        1.8
      )
    )
    .join('') +
  oval(0, 46, 4, '#d3323f') +
  line('M0 46L2.400 43.600', '#fff', 1.2);
/** A soda with a straw, 30 wide and 60 tall on (0, 0). */
const SODA =
  line('M3-44L9-70', '#fff6e6', 3.6) +
  line('M4.200-49L5.200-53M6.600-59.500L7.600-64', '#d3323f', 3.6) +
  area('M-15-44H15L11 0H-11Z', '#2f8f8c') +
  area('M4-44H15L11 0H5Z', '#144a52', 0.7) +
  area('M-14-32H14L13-20H-13Z', '#fff6e6') +
  put(area('M0-10L3-3H10L4 1L6.500 8.500L0 4L-6.500 8.500L-4 1L-10-3H-3Z', '#d3323f'), 0, -26, 0.5) +
  box(-17, -48, 34, 5, '#e6ecfb', 2);

/** The steering wheel, its middle at (0, 0) and its rim 100 out: ivory and chrome, with a star in the middle. */
const STEERING = (() => {
  /** A ring `w` thick round the middle. */
  const ring1 = (q, colour, w, o = 1) =>
    `<circle r="${q}" style="stroke:${colour};stroke-width:${w}${o < 1 ? `;stroke-opacity:${o}` : ''}"/>`;
  // grips for the fingers, on the inside of the rim
  let grips = '';
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    grips += `M${fx(Math.cos(a) * 87.6)} ${fx(Math.sin(a) * 87.6)}L${fx(Math.cos(a) * 90.6)} ${fx(Math.sin(a) * 90.6)}`;
  }
  const spoke =
    area('M-88-5Q-50-7-22-13V13Q-50 9-88 7Z', '#cbbd9f') +
    area('M-88-5Q-50-7-22-13V-6Q-50-1-88 0Z', '#efe4cc');
  return (
    both(spoke) +
    area('M-9 20Q-5 50-7 88H7Q5 50 9 20Z', '#cbbd9f') +
    area('M-9 20Q-5 50-7 88H-1Q-1 50-1 20Z', '#efe4cc') +
    // the ring for the horn
    ring1(56, '#1b2140', 5.4, 0.45) +
    ring1(56, '#8b99c4', 4) +
    ring1(56.8, '#f4f8ff', 1.3) +
    oval(0, 0, 25, '#8b99c4') +
    oval(0, 0, 23, '#f4f8ff') +
    oval(0, 0, 20.5, '#7d1d2b') +
    area(
      'M0-15L4.300-4.800L15-4.800L6.500 2.200L9.600 13L0 6.500L-9.600 13L-6.500 2.200L-15-4.800L-4.300-4.800Z',
      '#ffd27a'
    ) +
    // the rim
    ring1(94, '#0a0c1a', 14.5, 0.45) +
    ring1(94, '#b3a584', 12.4) +
    ring1(94.6, '#efe4cc', 9.6) +
    ring1(97, '#fffaf0', 2, 0.85) +
    line(grips, '#8f8262', 2) +
    ring1(100, '#6f6448', 0.9, 0.8)
  );
})();

/** A dial that glows, 60 across about (0, 0): marks from left over the top to the right, and with `miles`, how far the car has been. Its needle is apart (NEEDLE). */
const GAUGE = (miles) =>
  oval(0, 0, 30, '#8b99c4') +
  oval(0, 0, 28, '#f4f8ff', 28, 0.7) +
  oval(0, 0, 26.5, '#0f1a2c') +
  oval(0, 0, 26.5, 'url(#bi-dialglow)') +
  Array.from({ length: 21 }, (_, i) => {
    // (one mark, every fifth a long one)
    const a = ((-210 + i * 12) * Math.PI) / 180;
    const [c, s, long] = [Math.cos(a), Math.sin(a), i % 5 ? 21.5 : 18.5];
    return line(`M${fx(c * 24)} ${fx(s * 24)}L${fx(c * long)} ${fx(s * long)}`, '#aef3e0', i % 5 ? 0.8 : 1.5);
  }).join('') +
  (miles
    ? [...miles]
        .map(
          (n, i) =>
            box(-14.6 + i * 6, 9.4, 5.2, 8, '#dff5ec', 0.8) +
            put(numeral(n, '#14302f', 1.8), -12 + i * 6, 13.4, 0.46)
        )
        .join('')
    : // (or a petrol pump)
      area('M-4.500 17V9.500Q-4.500 8.500-3.500 8.500H1.500Q2.500 8.500 2.500 9.500V17Z', '#aef3e0', 0.75) +
      box(-3, 10, 4, 2.6, '#10202c') +
      line('M2.500 12.500H4V15.500Q5.500 16.500 5.500 14.500V10.500L4 9', '#aef3e0', 0.9, 0.75));
/** The needle of a dial, on its middle at (0, 0), pointing up. */
const NEEDLE =
  area('M-1.500 5L-.5-21H.5L1.500 5Z', '#ff6a5a') + oval(0, 0, 3.6, '#f4f8ff') + oval(0, 0, 2, '#8b99c4');
/** The radio, 120 x 44 about (0, 0): its dial glows, with keys below. The needle is apart. */
const RADIO =
  box(-62, -24, 124, 50, '#8b99c4', 6) +
  box(-62, -24, 124, 24, '#f4f8ff', 6, 0.75) +
  box(-59, -21, 118, 44, '#10142c', 4) +
  box(-54, -17, 108, 19, '#2b4a3a', 2) +
  box(-54, -17, 108, 19, 'url(#bi-dialglow)', 2) +
  line(
    'M-48-4V-8M-40-4V-6M-32-4V-6M-24-4V-8M-16-4V-6M-8-4V-6M0-4V-8M8-4V-6M16-4V-6M24-4V-8M32-4V-6M40-4V-6M48-4V-8',
    '#c9ffe9',
    1.1
  ) +
  [-44, -22, 0, 22, 44]
    .map((x) => box(x - 9, 7, 18, 10, '#5a668f', 2) + box(x - 9, 7, 18, 7, '#e9dcc0', 2))
    .join('');

/** The diner across the road: a low building with lit windows and a red stripe, 120 wide on (0, 0). Its neon is apart. */
const CAFE =
  area('M-60 0V-24Q-60-30-54-30H54Q60-30 60-24V0Z', '#2b6b72') +
  area('M-60-24Q-60-30-54-30H54Q60-30 60-24V-22H-60Z', '#dfe7fb') +
  [-48, -30, -12, 18, 36].map((a) => box(a, -19, 14, 10, '#ffd98f', 1)).join('') +
  box(5, -20, 9, 20, '#ffb45e', 1) +
  box(-60, -6, 65, 2.4, '#ff5a5f') +
  box(14, -6, 46, 2.4, '#ff5a5f') +
  line('M-34-30V-42M34-30V-42', '#dfe7fb', 1.5);
const CAFE_NEON =
  neon('M-42-53H42M-36-46H36', '#ff7aa8', 1.8) + put(word('DINER', '#9af5e6', 3.4), 0, -47, 0.56);

/** What's outside: the night, hills and trees, the big screen on its frame, and the diner across the road. */
function driveNight(r, p) {
  const {
    W,
    H,
    M,
    wide,
    hz,
    dash,
    film: [x, y, w, h],
  } = p;
  let s = box(0, 0, W, hz + 4, 'url(#bi-night)');
  // the Milky Way: soft clouds and a lot of small stars, from the lower left to the upper right
  for (let i = 0; i < 9; i++) {
    const t = (i + between(r, 0, 0.6)) / 9;
    s += oval(
      W * (t * 1.2 - 0.1),
      hz * (0.86 - t * 0.9) + between(r, -0.04, 0.04) * H,
      M * between(r, 0.16, 0.3),
      'url(#bi-milky)',
      M * between(r, 0.08, 0.13)
    );
  }
  s += starDust(r, wide ? 230 : 170, () => [r() * W, r() * hz * 0.96], [0.7, 2.3], [0.25, 0.95]);
  s += starDust(
    r,
    90,
    () => {
      // (a place along the Milky Way)
      const t = r();
      return [W * (t * 1.2 - 0.1), hz * (0.86 - t * 0.9) + (r() + r() - 1) * M * 0.14];
    },
    [0.6, 1.3],
    [0.3, 0.8]
  );
  /** A row of hills. */
  const hills = (up, colour, step) => {
    let d = `M-5 ${fx(hz + 4)}`;
    for (let a = 0; a <= W + step; a += step)
      d += `Q${fx(a + step * 0.5)} ${fx(hz - M * up * between(r, 0.5, 1.3))} ${fx(a + step)} ${fx(hz - M * up * between(r, 0.15, 0.5))}`;
    return area(`${d}V${fx(hz + 5)}Z`, colour);
  };
  s += hills(0.13, '#1c2450', M * 0.36) + hills(0.07, '#141a3c', M * 0.24);
  // the diner
  const t = w * 0.02; // (how wide the screen's frame is)
  let dk = (M * (wide ? 0.2 : 0.205)) / 120;
  const cafeX = W * (wide ? 0.86 : 0.845);
  // (where its sign would reach over the screen, it's small enough to stand below it)
  if (cafeX - 56 * dk < x + w + t) dk = Math.min(dk, (hz + 3 - (y + h + t)) / 61);
  const at = (p.cafe = [cafeX, hz + 3, dk]);
  s += oval(at[0], at[1] - 14 * dk, 120 * dk, 'url(#bi-cafelight)', 56 * dk);
  s += put(CAFE, ...at);
  // the screen: its frame and its legs
  s += [0.12, 0.37, 0.63, 0.88]
    .map(
      // (one leg of the screen, with its strut)
      (a) =>
        box(x + w * a - t * 0.7, y + h, t * 1.4, hz - y - h + H * 0.02, '#0c1028') +
        line(
          `M${fx(x + w * a)} ${fx(y + h)}L${fx(x + w * (a + (a < 0.5 ? 0.12 : -0.12)))} ${fx(hz + H * 0.01)}`,
          '#0c1028',
          t * 0.8
        )
    )
    .join('');
  s +=
    box(x - t, y - t, w + t * 2, h + t * 2, '#0c1028', 3) +
    box(x - t * 0.45, y - t * 0.45, w + t * 0.9, h + t * 0.9, '#dfe7fb', 2) +
    box(x, y, w, h, FILM.ink);
  // the ground, in rows, with the posts for the speakers
  s += box(0, hz, W, dash - hz + 30, 'url(#bi-ground)');
  for (const [k, o] of [
    [0.1, 0.2],
    [0.27, 0.24],
    [0.55, 0.3],
  ])
    s += area(
      `M0 ${fx(hz + (dash - hz) * k)}Q${fx(W / 2)} ${fx(hz + (dash - hz) * (k - 0.03))} ${W} ${fx(hz + (dash - hz) * k)}v${fx(M * 0.02 * (0.4 + k * 2))}Q${fx(W / 2)} ${fx(hz + (dash - hz) * (k + 0.03))} 0 ${fx(hz + (dash - hz) * k + M * 0.012)}Z`,
      '#3a4478',
      o
    );
  // trees at both sides
  for (const side of [0, 1])
    for (let i = 0; i < (wide ? 9 : 5); i++) {
      const tx = side ? W - (wide ? W * 0.27 : W * 0.24) - i * M * 0.05 : i * M * 0.052 - M * 0.01;
      if (side && !wide) break;
      const th = M * between(r, 0.07, 0.13) * (wide ? 1.1 : 1);
      s += area(
        `M${fx(tx)} ${fx(hz - th)}L${fx(tx + th * 0.24)} ${fx(hz + 5)}H${fx(tx - th * 0.24)}Z`,
        i % 2 ? '#0c1130' : '#10163a'
      );
    }
  return s;
}

/** A row of cars: [which kind, where across (0 to 1), who's in it, its colours] each, with their wheels at `foot` and `k` px to a unit. Where they are goes into `tails`. */
function carRow(list, W, foot, k, i0, tails) {
  let h = '';
  list.forEach(([kind, x, who, colours], i) => {
    // (one car)
    const cx = x * W;
    tails.push([cx, foot, k]);
    /** A picture of the whole car. */
    const whole = (art, cls = '') =>
      sprite(cls, cx - 70 * k, foot - 104 * k, 140 * k, 112 * k, '-70 -104 140 112', art);
    const [low, z] = kind === 'truck' ? [-52, 2.7] : kind === 'open' ? [-68, 2.7] : [-61, 2.2];
    const heads = who
      .map((name, j) => {
        // (its head and shoulders, behind the seat)
        const hx =
          cx + (who.length === 1 ? 0 : (j - (who.length - 1) / 2) * (kind === 'truck' ? 34 : 30)) * k;
        const u = z * k;
        return sprite(
          'bi-looks',
          hx - 12 * u,
          foot + low * k - 18 * u,
          24 * u,
          (kind === 'truck' ? 33 : 24) * u,
          `-12 -18 24 ${kind === 'truck' ? 33 : 24}`,
          BACKS[name][0],
          {
            'transform-origin': `50% ${kind === 'truck' ? 88 : 80}%`,
            '--turn': deg(1.6 + ((i + j) % 3)),
            '--d': `${fx(2.6 + ((i * 2 + j * 3 + i0) % 5) * 0.6)}s`,
            '--delay': `${fx(-(i + j * 1.7 + i0))}s`,
            '--late': `${fx(((i * 3 + j * 2 + i0) % 5) * 0.09)}s`,
          }
        );
      })
      .join('');
    if (kind === 'open') {
      const [behind, front] = OPEN_REAR(...colours);
      h += whole(behind) + heads + whole(front);
    } else if (kind === 'truck') h += whole(TRUCK(...colours)) + heads;
    else
      h +=
        whole(REAR(...colours)) +
        `<div class="bi-inside" style="left:${fx(cx - 30 * k)}px;top:${fx(foot - 80 * k)}px;width:${fx(60 * k)}px;height:${fx(21 * k)}px"><div class="bg-full" style="left:${fx(-cx + 30 * k)}px;top:${fx(-foot + 80 * k)}px">${heads}</div></div>`;
  });
  return h;
}

/** Our own car, from the driver's seat: its hood, the frame round the windshield, and the dashboard. */
function ourCar(p) {
  const {
    W,
    H,
    M,
    wide,
    dash,
    steer: [sx, sy, sq],
  } = p;
  const rise = M * (wide ? 0.085 : 0.1); // how far the hood shows over the dashboard
  let h = area(
    `M${fx(-W * 0.02)} ${fx(dash + 12)}V${fx(dash - rise * 0.35)}Q${fx(W * 0.16)} ${fx(dash - rise * 0.98)} ${fx(W * 0.5)} ${fx(dash - rise)}T${fx(W * 1.02)} ${fx(dash - rise * 0.35)}V${fx(dash + 12)}Z`,
    'url(#bi-hood)'
  );
  h +=
    area(
      `M${fx(W * 0.4)} ${fx(dash + 12)}L${fx(W * 0.455)} ${fx(dash - rise * 0.98)}Q${fx(W * 0.5)} ${fx(dash - rise * 1.2)} ${fx(W * 0.545)} ${fx(dash - rise * 0.98)}L${fx(W * 0.6)} ${fx(dash + 12)}Z`,
      '#5c1522'
    ) +
    line(
      `M${fx(W * 0.4)} ${fx(dash + 12)}L${fx(W * 0.455)} ${fx(dash - rise * 0.98)}M${fx(W * 0.6)} ${fx(dash + 12)}L${fx(W * 0.545)} ${fx(dash - rise * 0.98)}`,
      '#e08a94',
      1.4,
      0.45
    );
  // a chrome rocket on it
  h += put(
    area('M0-26Q5-18 5-8L12 4H4L3 8H-3L-4 4H-12L-5-8Q-5-18 0-26Z', '#8b99c4') +
      area('M0-26Q-5-18-5-8L-12 4H-4L-3 8H0Z', '#f4f8ff'),
    W * 0.5,
    dash - rise * 1.16,
    M * (wide ? 0.0016 : 0.0021)
  );
  // the windshield's frame
  const post = M * (wide ? 0.06 : 0.05);
  const bar = area(`M0 0H${W}V${fx(M * 0.035)}Q${fx(W / 2)} ${fx(M * 0.065)} 0 ${fx(M * 0.035)}Z`, '#0c0e20');
  const posts = [1, -1].map((s) => {
    // (one side of it)
    /** How far across something is that's `x` px in from this side. */
    const at = (x) => fx(s > 0 ? x : W - x);
    return (
      area(
        `M${at(0)} 0H${at(post * 0.4)}Q${at(post * 0.5)} ${fx(dash * 0.5)} ${at(post * 1.5)} ${fx(dash + 14)}H${at(0)}Z`,
        '#0c0e20'
      ) +
      line(
        `M${at(post * 0.42)} 0Q${at(post * 0.52)} ${fx(dash * 0.5)} ${at(post * 1.52)} ${fx(dash + 14)}`,
        '#8b99c4',
        M * 0.005,
        0.8
      )
    );
  });
  // the dashboard: its padded top, and painted metal with a strip of chrome
  h +=
    area(`M0 ${fx(dash)}Q${fx(W / 2)} ${fx(dash - M * 0.035)} ${W} ${fx(dash)}V${H}H0Z`, '#1a0d1c') +
    area(
      `M0 ${fx(dash + 1)}Q${fx(W / 2)} ${fx(dash - M * 0.034)} ${W} ${fx(dash + 1)}V${fx(dash + 5)}Q${fx(W / 2)} ${fx(dash - M * 0.026)} 0 ${fx(dash + 5)}Z`,
      '#8fa0d8',
      0.5
    );
  const face = dash + M * 0.045;
  h += area(
    `M0 ${fx(face)}Q${fx(W / 2)} ${fx(face - M * 0.03)} ${W} ${fx(face)}V${H}H0Z`,
    'url(#bi-dashpaint)'
  );
  const strip1 = face + (H - face) * (wide ? 0.6 : 0.5);
  h += box(0, strip1, W, H - strip1, '#efe4cc') + box(0, strip1, W, H - strip1, 'url(#bi-dashshade)');
  h += box(0, strip1 - M * 0.012, W, M * 0.02, 'url(#bi-chrome)');
  for (let x = M * 0.02; x < W; x += M * 0.03)
    h += line(`M${fx(x)} ${fx(strip1 + M * 0.03)}V${H}`, '#6f6448', 1.2, 0.4);
  // the column that the steering wheel is on
  h += area(
    `M${fx(sx - sq * 0.16)} ${fx(sy)}L${fx(sx - sq * 0.24)} ${H}H${fx(sx + sq * 0.24)}L${fx(sx + sq * 0.16)} ${fx(sy)}Z`,
    '#3f0f1a'
  );
  p.face = face;
  p.strip1 = strip1;
  // (the frame comes in three narrow pieces: as one, it'd be a layer as big as the window, nearly all of it empty)
  const side = post * 1.62;
  p.frame = [
    [bar, 0, W, M * 0.052],
    [posts[0], 0, side, dash],
    [posts[1], W - side, side, dash],
  ]
    // (one of the pieces: what's in it, how far across, how wide, how tall)
    .map(([art, x, w, h1]) => stays(sprite('bi-pillar', x, 0, w, h1, [x, 0, w, h1].map(fx).join(' '), art)))
    .join('');
  p.hood = dash - rise * 1.75;
  return h;
}

/** The box of popcorn on (x, y), one of which pops up now and then. */
const popcornPops = (x, y, k) =>
  sprite('bi-pop', x - 7 * k, y - 76 * k, 14 * k, 14 * k, '-7 -7 14 14', PUFF, {
    '--dx': `${fx(9 * k)}px`,
    '--dy': `${fx(-46 * k)}px`,
  }) + sprite('', x - 26 * k, y - 82 * k, 52 * k, 84 * k, '-26 -82 52 84', POPCORN);
/** The speaker on its hook at (x, y), its sound coming out in rings. side: 1, or -1 for its cord on the other side. */
function speakerPlays(x, y, k, side) {
  let h = '';
  h += sprite('', x - 40 * k, y - 8 * k, 80 * k, 130 * k, '-40 -8 80 130', put(SPEAKER, 0, 0, side, 1));
  for (let i = 0; i < 2; i++)
    h += sprite(
      'bi-sound',
      x - 34 * k,
      y - 7 * k,
      68 * k,
      68 * k,
      '-34 -34 68 68',
      `<circle r="28" style="stroke:#dfe7fb;stroke-width:2"/>`,
      { '--delay': `${-i * 1.5}s` }
    );
  return h;
}
/** The mirror with the two in the back seat, and the dice that hang from it, about (x, y). */
function mirrorSwings(x, y, k) {
  let h = '';
  h += sprite('bi-dice', x - 30 * k, y + 16 * k, 60 * k, 80 * k, '-30 0 60 80', DICE, {
    'transform-origin': '50% 0',
  });
  h += sprite('', x - 68 * k, y - 42 * k, 136 * k, 66 * k, '-68 -42 136 66', MIRROR_BACK);
  h += `<div class="bi-glass" style="left:${fx(x - 62 * k)}px;top:${fx(y - 18.5 * k)}px;width:${fx(124 * k)}px;height:${fx(37 * k)}px">`;
  [-26, 26].forEach(
    // (one of the two)
    (a, i) =>
      (h += sprite(
        'bi-kid',
        (62 + a - 20) * k,
        3 * k,
        40 * k,
        46 * k,
        '-10.500 -11 21 24',
        guest(i ? 'cat' : 'raccoon'),
        { '--d': `${2.6 + i * 0.7}s`, '--delay': `${-i * 1.1}s` }
      ))
  );
  h +=
    `${sprite('', 50 * k, 9 * k, 24 * k, 40 * k, '-26 -80 52 84', POPCORN)}</div>` +
    sprite('', x - 68 * k, y - 42 * k, 136 * k, 66 * k, '-68 -42 136 66', MIRROR_FRONT);
  return h;
}
/**
 * Drive-In: that drive-in by night, from behind the wheel of a car: the film on the big screen over the
 * rows of cars, the diner across the road, and our own dashboard, mirror and popcorn.
 */
function driveIn(r) {
  const p = drivePlan();
  layout.drive = p;
  p.tails = []; // where the cars are: [across, down, how big]
  const {
    W,
    H,
    M,
    wide,
    hz,
    dash,
    film: box1,
    steer: [sx, sy, sq],
  } = p;
  const [x, y, w, h0] = box1;
  let h = defs(DRIVE_PAINT);
  h += strip(driveNight(r, p), 0, dash + 30);
  // stars that twinkle, and now and then one that falls
  for (let i = 0; i < 9; i++) {
    const s = M * between(r, 0.016, 0.03);
    const [a, b] = [
      W * between(r, 0.05, 0.95),
      i % 2 ? y * between(r, 0.2, 0.9) : hz * between(r, 0.12, 0.8),
    ];
    if (a > x - s && a < x + w + s && b > y - s) continue;
    h += sprite(
      'bi-twinkle',
      a - s,
      b - s,
      s * 2,
      s * 2,
      '-20 -20 40 40',
      area('M0-20C.9-4 4-.9 20 0C4 .9 .9 4 0 20C-.9 4-4 .9-20 0C-4-.9-.9-4 0-20Z', '#fff'),
      { '--d': `${fx(between(r, 2.6, 5))}s`, '--delay': `${fx(-between(r, 0, 5))}s` }
    );
  }
  h += el('bi-falls', {
    left: `${fx(W * 0.72)}px`,
    top: `${fx(H * 0.05)}px`,
    width: `${fx(M * 0.2)}px`,
    '--dx': `${fx(-M * 0.62)}px`,
    '--dy': `${fx(M * 0.3)}px`,
  });
  // the diner's neon, humming
  const [ax, ay, dk] = p.cafe;
  h += sprite('bi-neon', ax - 50 * dk, ay - 62 * dk, 100 * dk, 30 * dk, '-50 -62 100 30', CAFE_NEON, {
    '--d': '9s',
    '--delay': '-3s',
  });
  // ---- the film, and its light on everything round it
  h += film(r, box1);
  h += el('bi-spill', {
    left: `${fx(x - w * 0.45)}px`,
    top: `${fx(y - h0 * 0.6)}px`,
    width: `${fx(w * 1.9)}px`,
    height: `${fx(h0 * 2.6)}px`,
  });
  // the projector is behind us: its light goes over our car to the screen, and flickers with the film
  h += sprite(
    'bi-beam',
    0,
    0,
    W,
    y + h0 * 0.4,
    `0 0 ${fx(W)} ${fx(y + h0 * 0.4)}`,
    [
      [-0.62, 1.62, 0.5],
      [-0.2, 0.34, 0.6],
      [0.72, 1.06, 0.6],
    ]
      // (one ray: from where to where at the top of the window, in the screen's width, and how strong)
      .map(([a, b, o]) =>
        area(
          `M${fx(x + w * a)} 0H${fx(x + w * b)}L${fx(x + w * (0.5 + (b - 0.5) * 0.44))} ${fx(y + h0 * 0.4)}H${fx(x + w * (0.5 + (a - 0.5) * 0.44))}Z`,
          'url(#bi-beamed)',
          o
        )
      )
      .join('')
  );
  h += '<div class="bi-sky bg-full"></div>';
  // ---- the cars
  const RED = ['#a8323f', '#641b2a', '#e58a8f'];
  const TEAL = ['#2f8f8c', '#175058', '#9ae0d4'];
  const CREAMY = ['#d9c7a0', '#8f7d5e', '#fff3d6'];
  const PLUM = ['#6a4a8f', '#3a2858', '#b79ae0'];
  const GOLD = ['#d99a3a', '#8a5a1e', '#ffd98f'];
  const [far, near] = [hz + (dash - hz) * (wide ? 0.3 : 0.27), dash - M * (wide ? 0.035 : 0.045)];
  const [kf, kn] = wide
    ? [M * 0.0013, M * 0.0026]
    : [Math.min(M * 0.0016, (dash - hz) / 247), Math.min(M * 0.0031, (dash - hz) / 127)];
  h += '<div class="bi-lights bg-full"></div><div class="bi-lot bg-full">';
  h += carRow(
    wide
      ? [
          ['car', 0.09, ['cat', 'mouse'], PLUM],
          ['open', 0.25, ['rabbit', 'rabbit'], CREAMY],
          ['car', 0.41, ['fox'], TEAL],
          ['truck', 0.59, ['raccoon', 'mouse'], RED],
          ['car', 0.75, ['cat', 'fox'], GOLD],
          ['open', 0.92, ['mouse', 'rabbit'], TEAL],
        ]
      : [
          ['open', 0.13, ['rabbit', 'cat'], CREAMY],
          ['car', 0.38, ['fox', 'mouse'], PLUM],
          ['truck', 0.62, ['raccoon', 'mouse'], TEAL],
          ['car', 0.87, ['cat', 'rabbit'], GOLD],
        ],
    W,
    far,
    kf,
    0,
    p.tails
  );
  h += carRow(
    wide
      ? [
          ['truck', 0.15, ['fox', 'rabbit'], TEAL],
          ['open', 0.4, ['raccoon', 'cat'], RED],
          ['car', 0.65, ['mouse', 'rabbit'], CREAMY],
        ]
      : [
          ['open', 0.2, ['fox', 'raccoon'], RED],
          ['truck', 0.79, ['cat', 'rabbit'], CREAMY],
        ],
    W,
    near,
    kn,
    3,
    p.tails
  );
  h += '</div>';
  // the night lies over them, but for the light from the screen
  h += `<div class="bi-dim" style="top:${fx(hz - M * 0.12)}px;height:${fx(dash - hz + M * 0.12 + 30)}px"></div>`;
  for (let i = 0; i < (wide ? 9 : 7); i++) {
    const s = M * between(r, 0.012, 0.02);
    h += el('bi-firefly', {
      left: `${fx(W * between(r, 0.04, 0.96))}px`,
      top: `${fx(hz + (dash - hz) * between(r, 0.05, 0.75))}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--dx': `${fx(M * between(r, -0.09, 0.09))}px`,
      '--dy': `${fx(-M * between(r, 0.02, 0.09))}px`,
      '--d': `${fx(between(r, 5, 9))}s`,
      '--delay': `${fx(-between(r, 0, 9))}s`,
    });
  }
  h += '<div class="bi-over bg-full"></div>';

  // ---- our own car
  const car = ourCar(p);
  const { face, strip1 } = p;
  let on = '';
  const gk = M * (wide ? 0.0019 : 0.0024);
  // gauges behind the steering wheel, and the radio
  const gauges = wide
    ? [
        [sx - M * 0.1, face + (strip1 - face) * 0.46, gk * 1.35],
        [sx + M * 0.1, face + (strip1 - face) * 0.46, gk * 1.35],
      ]
    : [
        [sx - M * 0.17, sy - sq * 0.42, gk * 1.2],
        [sx + M * 0.17, sy - sq * 0.42, gk * 1.2],
      ];
  gauges.forEach(([a, b, k], i) => (on += put(GAUGE(i ? '' : '00142'), a, b, k)));
  const radio = wide
    ? [W * 0.5, face + (strip1 - face) * 0.5, M * 0.0024]
    : [W * 0.5, H - (H - sy) * 0.16, M * 0.0015];
  on += put(RADIO, ...radio);
  h += stays(strip(car + on, p.hood, H)) + p.frame;
  // (the car stands still, its tank nearly full. In the win the needles swing round)
  gauges.forEach(([a, b, k], i) => {
    // (one needle)
    h += sprite('bi-needle', a - 24 * k, b - 24 * k, 48 * k, 48 * k, '-24 -24 48 48', NEEDLE, {
      '--rest': deg(i ? 74 : -118),
      '--swing': deg(i ? -40 : 96),
      '--late': `${i * 0.12}s`,
    });
  });
  h += sprite(
    'bi-tunes',
    radio[0] - 54 * radio[2],
    radio[1] - 18 * radio[2],
    108 * radio[2],
    21 * radio[2],
    '-54 -18 108 21',
    line('M-40-15V1', '#ff6a5a', 1.8),
    { '--x': `${fx(80 * radio[2])}px` }
  );
  // the soda and the popcorn
  const tk = M * (wide ? 0.0021 : 0.0022);
  const [px, py] = [W * (wide ? 0.665 : 0.865), dash + M * 0.018];
  const soda = [W * (wide ? 0.735 : 0.125), dash + M * 0.018];
  h +=
    popcornPops(px, py, tk) +
    sprite('', soda[0] - 18 * tk, soda[1] - 72 * tk, 36 * tk, 74 * tk, '-18 -72 36 74', SODA);
  p.popcorn = [px, py - 60 * tk, tk];
  // the speaker in the window: its sound comes out in rings
  const [vx, vy, vk] = [W * (wide ? 0.955 : 0.078), H * (wide ? 0.34 : 0.44), M * (wide ? 0.0021 : 0.0021)];
  h += speakerPlays(vx, vy, vk, wide ? -1 : 1);
  // the mirror with the two in the back seat, and the dice on it
  const [mx, my, mk] = [W * (wide ? 0.5 : 0.7), H * (wide ? 0.052 : 0.112), M * (wide ? 0.0019 : 0.0023)];
  h += mirrorSwings(mx, my, mk);
  // the steering wheel
  h += sprite('', sx - sq * 1.04, sy - sq * 1.04, sq * 2.08, sq * 2.08, '-104 -104 208 208', STEERING);
  return h;
}

/** The popcorn that goes up all over the car in the win, from its box at (x, y). */
function popcornFlies(r, [x, y, k], W, H) {
  let pop = '';
  for (let i = 0; i < 12; i++) {
    const s = 14 * k * between(r, 0.85, 1.3);
    pop += sprite('bi-bursts', x - s / 2 + between(r, -14, 14) * k, y - s / 2, s, s, '-7 -7 14 14', PUFF, {
      '--dx': `${fx(-between(r, -0.12, 0.62) * W)}px`,
      '--up': `${fx(-between(r, 0.12, 0.42) * H)}px`,
      '--down': `${fx(H * 0.5)}px`,
      '--turn': deg(between(r, -500, 500)),
      '--t': `${fx(0.4 + (i % 9) * 0.2)}s`,
    });
  }
  return pop;
}

/** The way the rocket goes in the win: `at(t)` is where it is at t (0 to 1), as [x, y, how tall it is]. It comes out of the film, loops over the cars and goes off over our heads. */
function rocketWay({ W, H, M, wide, film: [x, y, w, h] }) {
  const tall = M * (wide ? 0.3 : 0.4);
  const stops = [
    [x + w * 0.45, y + h * 0.62, w * 0.24],
    [x + w * 0.62, y + h * 0.4, w * 0.3],
    [W * 0.86, H * (wide ? 0.3 : 0.32), tall * 0.62],
    [W * 0.8, H * (wide ? 0.56 : 0.5), tall * 0.75],
    [W * 0.42, H * (wide ? 0.6 : 0.535), tall * 0.86],
    [W * 0.12, H * (wide ? 0.42 : 0.42), tall * 0.95],
    [W * 0.24, H * 0.2, tall * 1.1],
    [W * 0.62, H * (wide ? 0.2 : 0.22), tall * 1.5],
    [W * 1.12, H * -0.12, tall * 2.3],
    [W * 1.5, H * -0.4, tall * 2.8],
  ];
  return (t) => {
    // (a smooth line through the stops)
    const u = Math.min(0.9999, Math.max(0, t)) * (stops.length - 1);
    const i = Math.floor(u);
    const f = u - i;
    /** The stop `n` places on, or the last one there is. */
    const stop = (n) => stops[Math.min(stops.length - 1, Math.max(0, i + n))];
    return [0, 1, 2].map((k) => {
      // (across, down and size, each by itself)
      const [a, b, c, d] = [-1, 0, 1, 2].map((n) => stop(n)[k]);
      return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)));
    });
  };
}

/** The win: the rocket flies out of the film, in colour, and loops over the cars, whose lights flash. Popcorn everywhere. */
function driveWin(r) {
  const p = layout.drive;
  if (!p) return '';
  const {
    W,
    H,
    M,
    film: [x, y, w, h0],
    tails,
  } = p;
  // ---- behind the cars: light that bursts from the screen
  const far = Math.hypot(W, H) * 0.62;
  let rays = '';
  for (let i = 0; i < 14; i++) {
    const [a, b] = [((i - 0.2) / 14) * Math.PI * 2, ((i + 0.2) / 14) * Math.PI * 2];
    rays += `M0 0L${fx(Math.cos(a) * 100)} ${fx(Math.sin(a) * 100)}L${fx(Math.cos(b) * 100)} ${fx(Math.sin(b) * 100)}Z`;
  }
  const sky = sprite(
    'bi-beams',
    x + w / 2 - far,
    y + h0 / 2 - far,
    far * 2,
    far * 2,
    '-100 -100 200 200',
    area(rays, 'url(#bi-filmray)'),
    { '--dots': 1.2 }
  );
  // ---- their headlights on the ground ahead of them, and their red lights: every other car's together, by turns
  /** What `art` draws for a car, on the spot, for the ones whose turn it is: up to `above` and down to `below` its wheels. */
  const flashes = (turn, art, above, below) => {
    const theirs = tails.filter((_, i) => i % 2 === turn);
    const y0 = Math.min(...theirs.map(([, foot, k]) => foot - above * k));
    const y1 = Math.max(...theirs.map(([, foot, k]) => foot - below * k));
    return sprite(
      'bi-headflash',
      0,
      y0,
      W,
      y1 - y0,
      [0, y0, W, y1 - y0].map(fx).join(' '),
      theirs.map(([cx, foot, k]) => put(art, cx, foot, k)).join(''),
      { '--t': `${0.35 + turn * 0.3}s` }
    );
  };
  const heads = oval(0, -50, 108, 'url(#bi-headlamp)', 36);
  const lights = flashes(0, heads, 88, 12) + flashes(1, heads, 88, 12);
  // ---- over them: the rocket with the stars it leaves behind
  const at = rocketWay(p);
  const [t0, secs] = [0.25, 3.3];
  const reds = both(oval(-55, -40, 17, 'url(#bi-redlight)', 18));
  let over = flashes(0, reds, 59, 21) + flashes(1, reds, 59, 21);
  let way = '';
  let was = null;
  for (let i = 0; i <= 50; i++) {
    const t = i / 50;
    const [a, b, size] = at(t);
    const [c, d] = at(Math.min(1, t + 0.012));
    let turn = (Math.atan2(c - a, b - d) * 180) / Math.PI;
    if (was !== null) turn += Math.round((was - turn) / 360) * 360; // (the short way round)
    was = turn;
    way += `${i * 2}%{transform:translate(${fx(a)}px,${fx(b)}px) rotate(${fx(turn)}deg) scale(${(size / 100).toFixed(3)})}`;
  }
  for (let i = 0; i < 24; i++) {
    const t = 0.05 + (i / 24) * 0.86;
    const [a, b, size] = at(t);
    const s = Math.max(M * 0.04, size * between(r, 0.16, 0.34));
    over += sprite(
      'bi-left',
      a - s / 2 + between(r, -0.12, 0.12) * size,
      b - s / 2 + between(r, -0.12, 0.12) * size,
      s,
      s,
      '-20 -20 40 40',
      area('M0-18L5-6L18-6L8 2.500L11.500 16L0 8L-11.500 16L-8 2.500L-18-6L-5-6Z', PARTY[i % PARTY.length]),
      {
        '--dy': `${fx(M * between(r, 0.05, 0.16))}px`,
        '--a': deg(between(r, -90, 90)),
        '--t': `${fx(t0 + t * secs)}s`,
      }
    );
  }
  /** The rocket in some colours, in its own box. */
  const shape = (cls, colours) =>
    sprite(cls, -38, -50, 76, 100, '-38 -44 76 100', put(FLAME_OUT, 0, 30, 1.2) + rocket(...colours));
  over += `<style>@keyframes bi-way{${way}}</style>${el('bi-way', { '--d': `${secs}s`, '--t': `${t0}s` }, shape('', ROCKET_COLORS) + shape('bi-fades', [FILM.light, FILM.pale, FILM.deep, FILM.ink, FILM.mid]))}`;
  // ---- in our car: the popcorn goes up
  return [sky, lights, over, popcornFlies(r, p.popcorn, W, H)];
}

const DRIVE_PAINT =
  lin('bi-night', [
    [0, '#070a1e'],
    [0.5, '#101a44'],
    [0.85, '#263a78'],
    [1, '#4a5a9a'],
  ]) +
  // (the light from the screen in the win: it fades from the middle of the drawing)
  '<radialGradient id="bi-filmray" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="100"><stop offset="0" stop-color="#eaf0ff" stop-opacity=".46"/><stop offset=".45" stop-color="#b9caff" stop-opacity=".16"/><stop offset="1" stop-color="#b9caff" stop-opacity="0"/></radialGradient>' +
  rad('bi-headlamp', [
    [0, '#fff3c4', 0.9],
    [0.4, '#ffe08f', 0.45],
    [1, '#ffe08f', 0],
  ]) +
  rad('bi-redlight', [
    [0, '#ffd9cf'],
    [0.25, '#ff5a4a', 0.9],
    [1, '#ff3f3f', 0],
  ]) +
  rad('bi-milky', [
    [0, '#8fa4e6', 0.26],
    [0.5, '#7a8fd6', 0.1],
    [1, '#7a8fd6', 0],
  ]) +
  lin('bi-ground', [
    [0, '#2a3466'],
    [0.3, '#1a2148'],
    [1, '#0d1128'],
  ]) +
  rad('bi-cafelight', [
    [0, '#ffb98a', 0.55],
    [0.4, '#ff7aa8', 0.2],
    [1, '#ff7aa8', 0],
  ]) +
  lin('bi-beamed', [
    [0, '#dbe4ff', 0.05],
    [0.6, '#dbe4ff', 0.24],
    [1, '#dbe4ff', 0],
  ]) +
  rad('bi-dialglow', [
    [0, '#7ff5d2', 0.42],
    [0.6, '#5fe0c0', 0.24],
    [1, '#3fae9c', 0.12],
  ]) +
  lin('bi-hood', [
    [0, '#c05564'],
    [0.16, '#7d1d2b'],
    [1, '#3a0d18'],
  ]) +
  lin('bi-dashpaint', [
    [0, '#7d1d2b'],
    [0.5, '#5c1522'],
    [1, '#3f0f1a'],
  ]) +
  lin('bi-dashshade', [
    [0, '#140a1c', 0.5],
    [1, '#140a1c', 0.78],
  ]) +
  lin('bi-chrome', [
    [0, '#dfe7fb'],
    [0.3, '#8b99c4'],
    [0.55, '#2b3560'],
    [0.7, '#6f7fae'],
    [1, '#b9c6e6'],
  ]);

export const ROADSIDE_DESIGNS = { diner, 'drive-in': driveIn };
export const ROADSIDE_WINS = {
  diner: { speed: 2.2, draw: dinerWin, into: '.bi-behind' },
  'drive-in': { speed: 1.4, draw: driveWin, into: ['.bi-sky', '.bi-lights', '.bi-over'] },
};
export const ROADSIDE_SEEDS = { diner: 110, 'drive-in': 111 };
