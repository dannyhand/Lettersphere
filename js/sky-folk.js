// Who's at Sky Harbor: a fox and a rabbit who sit at the end of the pier and watch the ships, the flagship's crew, and some birds.
// (js/backgrounds-sky-harbor.js puts them in the scene.)
import { clamp, colours } from './pixel-paint.js';
import { ball, beastDots, keeper, limb, point } from './pixel-beasts.js';

// ---------------- colours ----------------
// each from dark to light, as they are at dusk
const RUST = colours('#3f1d4a #6f2f52 #a84d4c #d9794e #f7ad74');
const SNOW = colours('#6b63a8 #978fc8 #c6bfe2 #e9e2f2 #fff8f4');
const SOOT = colours('#1a1440 #2a2154 #41346c #5c4c86');
const HAZEL = colours('#3a2a5c #5f477a #8c6d94 #b99cae #e4cfc8');
const PINK = colours('#7c4a86 #b06f98 #dc9eb0');
const WOOL = colours('#7a2a6a #ad3f7c #dd6a88 #f7a3a0'); // the fox's scarf
const KNIT = colours('#1c4a78 #2f7a98 #56aeb0 #98dcc8'); // and the rabbit's
const GLOW = [255, 196, 160]; // the sunset, along their edges
const INK = { k: [26, 18, 48], w: [255, 255, 255] };

// ---------------- the two on the pier ----------------

/**
 * The fox as it sits, seen from behind. look: it turns its head (-1: to the left, 1: to the right); tail: where its tail's tip is (-1 to 1); up: it has jumped
 * up (0 or 1), wave: how far up its arm is (-1 to 1); breath: 0 or 1.
 */
function foxParts(look, tail, up, wave, breath) {
  const y = up ? 0.2 : 0;
  const b = breath * 0.012;
  const head = [0.03 * look, 0.74 + y + b];
  return [
    // its tail lies on the planks beside it, or stands up
    ...limb(
      up
        ? [[0.1, 0.24], [0.34, 0.2], [0.5 + tail * 0.05, 0.42], [0.46 + tail * 0.12, 0.72]]
        : [[0.08, 0.1], [0.36, 0.08], [0.6, 0.15 + Math.max(0, tail) * 0.03], [0.74, 0.34 + tail * 0.06]], // prettier-ignore
      0.085, (f) => 0.9 + 1.1 * Math.sin(Math.PI * clamp(f * 0.95 + 0.05)) * (f > 0.9 ? 0.75 : 1), 0.5, (f) => (f > 0.74 ? SNOW : RUST)), // prettier-ignore
    ...(up ? [ball(-0.1, 0.12, 0.075, 0.14, 0, SOOT), ball(0.1, 0.12, 0.075, 0.14, 0, SOOT)] : []),
    ball(-0.13, 0.15 + y * 0.6, 0.16, 0.15, 0.2, RUST),
    ball(0.13, 0.15 + y * 0.6, 0.16, 0.15, 0.2, RUST),
    ball(0, 0.34 + y, 0.21, 0.27, 0.3, RUST),
    ball(-0.17, 0.33 + y, 0.065, 0.19, 0.36, RUST, { turn: 0.02, dim: 0.06 }),
    ...(wave
      ? limb([[0.15, 0.46 + y], [0.32, 0.62 + y], [0.4 + wave * 0.08, 0.9 + y]], 0.06, 0.066, 0.9, (f) => (f > 0.66 ? SOOT : RUST)) // prettier-ignore
      : [ball(0.17, 0.33 + y, 0.065, 0.19, 0.36, RUST, { turn: -0.02, dim: 0.06 })]),
    // its scarf, with an end that blows about
    ball(0, 0.575 + y, 0.175, 0.07, 0.7, WOOL),
    ...limb([[-0.1, 0.56 + y], [-0.2, 0.5 + y], [-0.33 - tail * 0.03, 0.5 + y + tail * 0.03]], 0.045, 0.05, 0.75, WOOL), // prettier-ignore
    // its head, its snout where it's turned to one side, and its ears
    ball(...head, 0.215, 0.175, 0.8, RUST),
    ...(Math.abs(look) > 0.4
      ? [ball(head[0] + look * 0.2, head[1] - 0.05, 0.11, 0.065, 0.82, SNOW), ball(head[0] + look * 0.29, head[1] - 0.03, 0.032, 0.03, 1, SOOT), ball(head[0] + look * 0.13, head[1] - 0.07, 0.09, 0.08, 0.84, SNOW)] // prettier-ignore
      : []),
    ...[-1, 1].map((way) =>
      point([[head[0] + way * 0.205, head[1] + 0.05], [head[0] + way * 0.19 + look * 0.02, head[1] + 0.36], [head[0] + way * 0.04, head[1] + 0.14]], 1.2, RUST, { more: 0.06 })), // prettier-ignore
    ...[-1, 1].map((way) =>
      point([[head[0] + way * 0.2, head[1] + 0.26], [head[0] + way * 0.19 + look * 0.02, head[1] + 0.37], [head[0] + way * 0.13, head[1] + 0.25]], 1.3, SOOT)), // prettier-ignore
  ];
}
/** The rabbit, the same way. flop: how far its left ear hangs (0 to 1). */
function rabbitParts(look, flop, up, wave, breath) {
  const y = up ? 0.15 : 0;
  const b = breath * 0.012;
  const head = [0.03 * look, 0.56 + y + b];
  const ear = head[1] + 0.3;
  return [
    ...(up ? [ball(-0.09, 0.08, 0.07, 0.1, 0, HAZEL), ball(0.09, 0.08, 0.07, 0.1, 0, HAZEL)] : []),
    ball(-0.12, 0.13 + y * 0.6, 0.14, 0.13, 0.2, HAZEL),
    ball(0.12, 0.13 + y * 0.6, 0.14, 0.13, 0.2, HAZEL),
    ball(0, 0.25 + y, 0.175, 0.22, 0.3, HAZEL),
    ball(0, 0.1 + y * 0.8, 0.075, 0.07, 1, SNOW),
    ball(0.145, 0.25 + y, 0.055, 0.14, 0.36, HAZEL, { turn: -0.02, dim: 0.06 }),
    ...(wave
      ? limb([[-0.13, 0.34 + y], [-0.27, 0.48 + y], [-0.33 - wave * 0.08, 0.7 + y]], 0.05, 0.056, 0.9, HAZEL) // prettier-ignore
      : [ball(-0.145, 0.25 + y, 0.055, 0.14, 0.36, HAZEL, { turn: 0.02, dim: 0.06 })]),
    ball(0, 0.425 + y, 0.145, 0.06, 0.7, KNIT),
    ball(...head, 0.165, 0.15, 0.8, HAZEL),
    ...(Math.abs(look) > 0.4
      ? [ball(head[0] + look * 0.13, head[1] - 0.04, 0.075, 0.065, 0.84, SNOW), ball(head[0] + look * 0.195, head[1] - 0.02, 0.022, 0.02, 1.2, PINK)] // prettier-ignore
      : []),
    ball(head[0] + 0.075, ear, 0.052, 0.2, 0.9, HAZEL, { turn: -0.02 }),
    ...(flop > 0.5
      ? [ball(head[0] - 0.09, ear - 0.04, 0.05, 0.13, 0.9, HAZEL, { turn: 0.03 }), ball(head[0] - 0.16, ear + 0.03, 0.09, 0.05, 0.95, HAZEL, { turn: 0.06 })] // prettier-ignore
      : [ball(head[0] - 0.075, ear, 0.052, 0.2, 0.9, HAZEL, { turn: 0.02 })]),
  ];
}
/** An eye, for a head that's turned to us that far. */
const eye = (x, y, look) =>
  Math.abs(look) > 0.4
    ? [{ x: x + look * 0.1, y, rows: ['kw', 'kk'], small: ['k'], from: 24, ink: INK }]
    : [];
const light = { left: GLOW, right: GLOW, top: GLOW, strong: 0.5 };
/** The fox's dots, `tall` dots high, for what it's doing (see foxParts). */
export const foxSits = keeper(
  (tall, look, tail, up, wave, breath) =>
  beastDots(foxParts(look, tail, up, wave, breath), tall, { light, marks: eye(0.03 * look, 0.77 + (up ? 0.2 : 0), look) }) // prettier-ignore
);
/** And the rabbit's. */
export const rabbitSits = keeper(
  (tall, look, flop, up, wave, breath) =>
  beastDots(rabbitParts(look, flop, up, wave, breath), tall, { light, marks: eye(0.03 * look, 0.59 + (up ? 0.15 : 0), look) }) // prettier-ignore
);

// ---------------- the crew ----------------
// Who looks over the flagship's rail, in rows of dots, for a large ship and a small one: b brown and l light brown, g grey, w white, o
// orange, p pink, n navy, y gold, k black.
export const CREW_INK = {
  b: [122, 74, 96],
  l: [176, 122, 118],
  g: [128, 122, 172],
  w: [246, 238, 244],
  o: [226, 130, 84],
  p: [236, 150, 160],
  n: [52, 46, 128],
  y: [250, 200, 110],
  k: [30, 22, 54],
};
export const CREW = {
  // a bear in a captain's cap, a cat, and a goose
  bear: {
    large: [['..nnnn..', '.nnyynn.', 'b.wwww.b', 'bbkbbkbb', 'bbllllbb', '.blkklb.', 'nnnllnnn', 'nynnnnyn'], ['..nnnn..', '.nnyynn.', 'b.wwww.b', 'bbkbbkbb', 'bbllllbb', '.blkklb.', 'nnnllnnn', 'nynnnnyn']], // prettier-ignore
    small: [['.nyn.', 'bwwwb', 'bkbkb', '.lkl.', 'nnnnn']],
  },
  cat: {
    large: [['o....o', 'oo..oo', 'oooooo', 'okooko', 'owppwo', '.oooo.', 'wwwwww'], ['o....o', 'oo..oo', 'oooooo', 'oooooo', 'owppwo', '.oooo.', 'wwwwww']], // prettier-ignore
    small: [['o.o', 'ooo', 'kok', 'www']],
  },
  goose: {
    large: [['.ww..', 'wwkw.', 'wwwyy', '.ww..', '.ww..', '.ww..', 'wwwww'], ['.ww..', 'wwkw.', 'wwwyy', '.ww..', '.ww..', '.ww..', 'wwwww']], // prettier-ignore
    small: [['ww.', 'wky', 'ww.', 'www']],
  },
};
// A bird far off: its wings up, level, and down.
export const BIRD = [
  ['x...x', '.x.x.', '..x..'],
  ['.....', 'xx.xx', '..x..'],
  ['.....', '.xxx.', 'x...x'],
];
