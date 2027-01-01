// The tricks pets learn: three each, at 15, 45 and 85 hearts (js/pets.js), on
// top of the four every pet knows (js/pet-moves.js). The third is its best.
//
// TRICKS[pet] is a list of { name, ms, parts, props }: a move, as in
// js/pet-moves.js, and what appears in the picture for it. props() gives a
// list of [where, SVG text]: 'over' or 'under' the pet, staying put when it
// jumps; 'front' or 'back', going with it; or the name of a part it goes with
// (js/pet-show.js addProps). They're made when the trick starts and taken away
// when it ends, so a pet that isn't doing one costs no more than before.
//
//   ground   this far down, the pet goes out of sight (into a hole, or a hat)
//   says     props(word) is given a word to say
//   floor    it puts something on the ground beside the pet, and is only done where
//            there's floor for that: 'front' (on the side it faces), or 'both' sides
//
// Everything is on the pet's 128-unit square, and the pets face left.
import { shape, line, oval, dot, box, put, part, prop, starPath, heartPath, n2 } from './pet-draw.js';
import { ART } from './pet-art.js';
import {
  rock,
  along,
  smooth,
  bob,
  hold,
  step,
  shut,
  float,
  oneThenOther,
  shuffleX,
  snore,
} from './pet-moves.js';

// ---------- timing ----------
/** Hidden before its first step and after its last, and in sight between. */
const shown = (steps, fade = 0.03) => {
  const [first, last] = [steps[0], steps.at(-1)];
  return [
    [0, first[1], 0],
    [Math.max(0, first[0] - fade), first[1], 0],
    ...steps.map(([when, transform, opacity = 1, easing]) => [when, transform, opacity, easing]),
    [Math.min(1, last[0] + fade), last[1], 0],
    [1, last[1], 0],
  ];
};
/** Pops up at `a`, stays, and is gone at `b`. big: how big it is once it's up. */
const popUp = (a, b, big = 1) => [
  [0, 'scale(.1)', 0],
  [a, 'scale(.1)', 0],
  [a + 0.05, `scale(${n2(big * 1.14)})`, 1],
  [a + 0.08, `scale(${big})`, 1],
  [b - 0.05, `scale(${big})`, 1],
  [b, 'scale(.1)', 0],
  [1, 'scale(.1)', 0],
];
/**
 * Fades in at `a` and out at `b`, where it is. over: how long the fading takes (all as parts of the
 * trick, 0 to 1).
 */
const fade = (a, b, over = 0.03) => [
  [0, 'none', 0],
  [a, 'none', 0],
  [a + over, 'none', 1],
  [b - over, 'none', 1],
  [b, 'none', 0],
  [1, 'none', 0],
];
/** Fades in at `a` and stays (it goes when what it's drawn on does). */
const appear = (a) => [
  [0, 'none', 0],
  [a, 'none', 0],
  [a + 0.015, 'none', 1],
  [1, 'none', 1],
];
/**
 * A burst at `a`: out fast from its middle to `big` times its size, then gone, all in `long` (a
 * share of the trick's time).
 */
const burst = (a, long = 0.16, big = 1) => [
  [0, 'scale(.1)', 0],
  [a, 'scale(.1)', 0],
  [a + long * 0.1, `scale(${n2(big * 0.4)})`, 1],
  [a + long * 0.55, `scale(${big})`, 1],
  [a + long, `scale(${n2(big * 1.15)})`, 0],
  [1, 'scale(.1)', 0],
];
/**
 * One of `n` things being juggled, the `k`th: it goes from (x1, y1) to (x2, y2)
 * and back, `high` up between them, `flights` times from `a` to `b`. It's
 * drawn round (0, 0).
 */
const juggled = (k, n, [x1, y1], [x2, y2], high, flights, a, b) =>
  shown(
    along(
      (u) => {
        const t = u * flights + (k * 2) / n;
        const back = Math.floor(t) % 2;
        const f = t % 1;
        const x = back ? x2 + (x1 - x2) * f : x1 + (x2 - x1) * f;
        const y = (back ? y2 + (y1 - y2) * f : y1 + (y2 - y1) * f) - 4 * high * f * (1 - f);
        return `translate(${n2(x)}px,${n2(y)}px) rotate(${n2(t * 240)}deg)`;
      },
      a,
      b,
      flights * 6
    )
  );
/** The whole pet turned about its middle (`mid` above its feet), `up` in the air. */
const turned = (up, deg, mid) =>
  `translateY(${n2(-up)}px) translateY(${-mid}px) rotate(${n2(deg)}deg) translateY(${mid}px)`;
/**
 * The whole pet turned by `deg` about the point (x, y) of its drawing, a paw it stands on, and then
 * moved by (dx, dy). foot: how far down the drawing its feet are.
 */
const tipped = (x, y, foot, deg, dx = 0, dy = 0) => {
  const a = (deg * Math.PI) / 180;
  const [fx, fy] = [x - 64, y - foot]; // (a part turns about the middle of its feet)
  const left = fx - (fx * Math.cos(a) - fy * Math.sin(a)) + dx;
  const down = fy - (fx * Math.sin(a) + fy * Math.cos(a)) + dy;
  return `translate(${n2(left)}px,${n2(down)}px) rotate(${n2(deg)}deg)`;
};
/**
 * Going out of sight and back: the pet is hidden from `a` to `b`, squeezed small as it goes. ease:
 * how long it takes to go, and to come back.
 */
const away = (a, b, ease = 0.04) => [
  [0, 'none', 1],
  [a - ease, 'none', 1],
  [a, 'scale(.6)', 0],
  [b, 'scale(.6)', 0],
  [b + ease, 'scale(1.08,.94)', 1],
  [Math.min(1, b + ease * 2.5), 'none', 1],
  [1, 'none', 1],
];

// ---------- things used by several ----------
/** A small star, for a sparkle. */
const sparkle = (name, x, y, r, colour = '#ffd34d') =>
  prop(name, x, y, shape(starPath(x, y, r, 0.4, 4), colour, 'stroke="#ffffff" stroke-width="1"'));
/** A music note at (x, y). */
const note = (name, x, y, colour) =>
  prop(
    name,
    x,
    y,
    `<g stroke="#24304a" stroke-width="1.6" stroke-linejoin="round">${line(`M${x + 2} ${y + 7}V${y - 11}l12-3V${y + 4}`, '#24304a', 5.4)}${line(`M${x + 2} ${y + 7}V${y - 11}l12-3V${y + 4}`, colour, 2.6)}${oval(x - 1.6, y + 7.4, 4.8, 3.7, colour)}${oval(x + 10.4, y + 4.4, 4.8, 3.7, colour)}</g>`
  );
/** A puff of cloud about `r` across from its middle. */
const cloud = (x, y, r, light = '#ffffff', dark = '#dfe6f2') =>
  [
    [-0.75, 0.1, 0.5],
    [0.8, 0.15, 0.45],
    [-0.2, 0.35, 0.55],
    [0.35, 0.35, 0.5],
  ]
    .map(([dx, dy, s]) => dot(x + dx * r, y + dy * r + r * 0.12, s * r, dark))
    .join('') +
  [
    [-0.7, 0, 0.5],
    [-0.15, -0.3, 0.6],
    [0.45, -0.15, 0.52],
    [0.8, 0.1, 0.4],
    [0, 0.2, 0.55],
  ]
    .map(([dx, dy, s]) => dot(x + dx * r, y + dy * r, s * r, light))
    .join('');
/**
 * Rays with a dot at the end of each, for a firework or a pop. from: how far out they begin (1: at
 * the dots).
 */
const rays = (x, y, r, n, colour, from = 0.35) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + 0.2;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    return (
      line(
        `M${n2(x + c * r * from)} ${n2(y + s * r * from)}L${n2(x + c * r * 0.82)} ${n2(y + s * r * 0.82)}`,
        colour,
        r * 0.09
      ) + dot(x + c * r, y + s * r, r * 0.09, colour)
    );
  }).join('');
/** A butterfly round (0, 0), its wings a part (`wings`) that can flap. */
const butterfly = (wings, colour, spots) =>
  part(
    wings,
    0,
    0,
    shape('M0 0C-4-14-20-16-18-5-17 1-8 2 0 0ZM0 0C4-14 20-16 18-5 17 1 8 2 0 0Z', colour) +
      shape('M0 0C-6 1-15 5-11 11-7 14-1 7 0 0ZM0 0C6 1 15 5 11 11 7 14 1 7 0 0Z', colour) +
      dot(-11, -6, 2.6, spots) +
      dot(11, -6, 2.6, spots)
  ) +
  oval(0, 0, 1.8, 7, '#3a2c3f') +
  line('M-.6-6L-4-12M.6-6L4-12', '#3a2c3f', 1);
/** Its wings going `times` times. */
const flap = (times) => rock(times, 0.35, 0, 1, (v) => `scaleX(${n2(0.68 + v)})`);

// ---------- drawings used only once, but long ----------
/** A scallop shell round (0, 0). */
const scallop = (colour, dark) =>
  shape(
    'M0 10C-4 10-6 7-7 5-14 0-13-8-8-9-6-13-2-13 0-11 2-13 6-13 8-9 13-8 14 0 7 5 6 7 4 10 0 10Z',
    colour
  ) + line('M0 7V-8M-3 6L-7-6M3 6L7-6', dark, 1.5);

/** A row of an igloo's blocks between heights `low` and `high` above the ground, on a round roof `r` high. */
const iceRow = (r, low, high, blocks, shift) => {
  /** Half the igloo's width, `h` above the ground. */
  const half = (h) => Math.sqrt(Math.max(0, r * r - h * h));
  const [a, b] = [half(low), half(high)];
  /** That height, counted down the picture. */
  const y = (h) => 122 - h;
  const joints = Array.from({ length: blocks - 1 }, (_, i) => {
    const f = ((i + 1 + shift) / blocks) * 2 - 1;
    return Math.abs(f) < 0.97 ? `M${n2(64 + a * f)} ${y(low)}L${n2(64 + b * f)} ${y(high)}` : '';
  }).join('');
  const mid = half((low + high) / 2);
  return (
    shape(
      `M${n2(64 - a)} ${y(low)}Q${n2(64 - mid - 2)} ${y((low + high) / 2)} ${n2(64 - b)} ${y(high)}` +
        (high >= r ? '' : `H${n2(64 + b)}`) +
        `Q${n2(64 + mid + 2)} ${y((low + high) / 2)} ${n2(64 + a)} ${y(low)}Z`,
      '#eaf6ff',
      'stroke="#9cc8e8" stroke-width="2" stroke-linejoin="round"'
    ) + line(joints, '#9cc8e8', 2)
  );
};

/** A flower round (x, y), with petals in `colour`. */
const flower = (name, x, y, r, colour) =>
  prop(
    name,
    x,
    y,
    shape(
      `M${x} ${y}q-${r} ${n2(r * 1.7)}-${n2(r * 1.7)} ${n2(r * 0.6)}q${n2(r * 0.5)}-${r} ${n2(r * 1.7)}-${n2(r * 0.6)}z`,
      '#5fb04a'
    ) +
      [0, 1, 2, 3, 4]
        .map((i) => {
          const a = (i / 5) * Math.PI * 2 - 0.3;
          return dot(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.5, colour);
        })
        .join('') +
      dot(x, y, r * 0.36, '#ffcf3f')
  );
const FLOWERS = [
  [38, 46, 10, '#ff8fc0'],
  [60, 38, 11, '#ffffff'],
  [84, 36, 11, '#ffb03a'],
  [106, 48, 10, '#b48cff'],
  [58, 60, 9, '#ff6f7d'],
  [80, 60, 11, '#ff8fc0'],
  [103, 70, 10, '#ffffff'],
  [84, 82, 9, '#ffb03a'],
  [114, 90, 8, '#ff6f7d'],
];

// the turtle's shell, as it is in its drawing
const SHELL =
  'M66.25 25.28c-13.93 0.62-24.38 7.52-29.57 15.06-3.1 4.5-4.65 7.74-4.65 7.74s4.81 0.14 9.15 2.46c5 2.67 10.8 5.56 14.61 18.13 2.87 9.5 3.98 18.53 11.44 20.52 8.45 2.25 28.16 1.13 37.59-8.02s11.26-16.05 8.87-25.06-13.17-25.05-28.16-29.28c-6.47-1.83-12.95-1.83-19.28-1.55';
/** The mirrors of the disco ball that the shell becomes. */
const MIRRORS = () => {
  const tints = ['#dfe8ff', '#8f9cc4', '#ffd0ef', '#b9c6ea', '#a4f0ff', '#7482ad', '#fff3b0', '#c9d4f5'];
  let out = '';
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 10; c++)
      out += box(28 + c * 9, 20 + r * 9, 8, 8, 1, tints[(r * 3 + c * 5 + ((r * c) % 3)) % tints.length]);
  return out;
};

const SNAKE = { edge: '#7f9423', skin: '#bed04a', belly: '#e4dda2' };
/** A snake along the path d, `w` thick, seen from above: an edge, the skin, and pale marks. */
const snakeAlong = (d, w = 15) =>
  line(d, SNAKE.edge, w + 4) +
  line(d, SNAKE.skin, w) +
  line(d, SNAKE.belly, w * 0.42, `stroke-dasharray="1 ${n2(w * 1.25)}"`);
/** Its head at (x, y), looking `turn` degrees round from left. */
const snakeHead = (x, y, turn) =>
  put(
    x,
    y,
    turn,
    1,
    line('M-14 1L-24 3M-24 3l-6-3M-24 3l-5 5', '#ff6e2e', 3),
    oval(-2, 0, 16, 12.5, SNAKE.edge),
    oval(-2, 0, 14, 10.5, SNAKE.skin),
    oval(-6, -4, 2.7, 3.3, '#2f2f2f'),
    oval(-6, 4.4, 2.7, 3.3, '#2f2f2f')
  );

/** One of the bat's little ones, round (0, 0): the wings are a part (`wee`) that flaps. */
const littleBat = () =>
  part(
    'wee',
    0,
    -2,
    shape(
      'M0-2C-5-10-15-11-21-3-17-4-14-2-13 2-10-1-7 0-5 4-3 2-1 1 0 1 1 1 3 2 5 4 7 0 10-1 13 2 14-2 17-4 21-3 15-11 5-10 0-2Z',
      '#6b4a40'
    )
  ) +
  shape('M-5-6L-4.4-12-1.5-8.5H1.5L4.4-12 5-6C6 1 3 6 0 6S-6 1-5-6Z', '#8a6558') +
  dot(-2, -3.6, 1.2, '#1c1512') +
  dot(2, -3.6, 1.2, '#1c1512');

// the stars of the owl's own picture: where they are, and which are joined
const OWL_STARS = [
  [40, -70],
  [50, -62],
  [64, -58],
  [78, -62],
  [88, -70],
  [86, -44],
  [76, -22],
  [64, -16],
  [52, -22],
  [42, -44],
];

/** Where the otter's water slide is, `u` of the way down it (0 to 1): [x, y]. */
const CHUTE = (u) => {
  const v = 1 - u;
  const at = [
    [140, 16],
    [96, 14],
    [98, 108],
    [2, 112],
  ];
  const share = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u];
  return [0, 1].map((k) => at.reduce((sum, spot, i) => sum + spot[k] * share[i], 0));
};
// the otter's friend is a little greyer: { the otter's colour: the friend's }
const FRIEND = {
  '#875b4e': '#a48676',
  '#6a493b': '#80665a',
  '#6e4d44': '#8b7065',
  '#765247': '#927668',
  '#50362d': '#66503f',
  '#52322a': '#6b5548',
  '#b68d76': '#cdb3a3',
  '#a87f6a': '#c0a494',
  '#9c7464': '#b59a8c',
};
/** How far from where it stands the skunk is, `u` of the way round its flight: [across, up or down]. */
const LOOP = (u) => {
  const w = u * Math.PI * 2;
  return [-62 * Math.sin(w), -50 * (1 - Math.cos(w))];
};
/** And how big: the higher it is, the farther away it looks. */
const FAR = (u) => 1 - 0.42 * Math.sin(Math.PI * u);
// the goat's way up its mountain: three ledges and the top
const LEDGES = [
  [131, 88],
  [34, 65],
  [103, 49],
  [68, 8],
];

export const TRICKS = {
  octopus: [
    {
      // three shells, from arm to arm
      name: 'juggle',
      ms: 4000,
      parts: {
        s1: juggled(0, 3, [16, 12], [116, 18], 44, 8, 0.07, 0.93),
        s2: juggled(1, 3, [16, 12], [116, 18], 44, 8, 0.07, 0.93),
        s3: juggled(2, 3, [16, 12], [116, 18], 44, 8, 0.07, 0.93),
        armA: rock(8, 9),
        armB: rock(4, 5),
        armE: rock(8, -5),
        eyes: rock(4, 1.6, 0.05, 0.95, (v) => `translate(${v}px,-2px)`),
        all: rock(4, 2.5),
      },
      /** The three shells. */
      props: () => [
        [
          'over',
          prop('s1', 0, 0, scallop('#ffb35c', '#d97a1f')) +
            prop('s2', 0, 0, scallop('#8fd8ff', '#3f93c9')) +
            prop('s3', 0, 0, scallop('#d9a8ff', '#8e5bc4')),
        ],
      ],
    },
    {
      // a stream of bubbles, big and small
      name: 'bubbles',
      ms: 4200,
      parts: {
        ...Object.fromEntries(
          [
            [0.08, 8, -34],
            [0.18, -14, -52],
            [0.28, 22, -40],
            [0.38, -2, -66],
            [0.48, 30, -58],
            [0.56, -24, -36],
          ].map(([a, x, y], i) => [
            `b${i}`,
            [
              [0, 'scale(.1)', 0],
              [a, 'scale(.1)', 0],
              [a + 0.06, 'translate(3px,-3px) scale(.7)', 1],
              ...along(
                (u) =>
                  `translate(${n2(3 + x * u + 5 * Math.sin(u * 9))}px,${n2(-3 + (y - 40) * u)}px) scale(${n2(0.7 + 0.3 * u)})`,
                a + 0.08,
                a + 0.36,
                8
              ).map(([w, tr, , e]) => [w, tr, 1, e]),
              [a + 0.38, `translate(${n2(3 + x)}px,${y - 43}px) scale(1.5)`, 0],
              [1, 'scale(.1)', 0],
            ],
          ])
        ),
        all: rock(6, 0.04, 0.06, 0.62, (v) => `scale(${n2(1 + v)},${n2(1 - v)})`),
        eyes: hold('translate(1px,-3px)', 0.05, 0.95),
        armA: rock(3, 6),
        armC: rock(3, 7),
      },
      /** Six bubbles, each with a line of light on it. */
      props: () => [
        [
          'over',
          [8, 6, 10, 7, 12, 6]
            .map((r, i) =>
              prop(
                `b${i}`,
                88,
                72,
                dot(88, 72, r, '#9fe0ff', 'fill-opacity=".45" stroke="#4aa8e0" stroke-width="1.6"') +
                  line(
                    `M${88 - r * 0.5} ${n2(72 - r * 0.2)}Q${88 - r * 0.4} ${n2(72 - r * 0.6)} ${88} ${n2(72 - r * 0.62)}`,
                    '#ffffff',
                    1.8
                  )
              )
            )
            .join(''),
        ],
      ],
    },
    {
      // drums, a trumpet, a cymbal and two maracas, all at once
      name: 'band',
      ms: 6000,
      parts: {
        drum: rock(12, 0.05, 0.14, 0.88, (v) => `scale(${n2(1 + v)})`).map(([w, tr]) => [
          w,
          tr,
          w < 0.05 || w > 0.95 ? 0 : 1,
        ]),
        kit: popUp(0.02, 0.98),
        horn: [
          [0, 'scale(.1)', 0],
          [0.08, 'scale(.1)', 0],
          [0.14, 'none', 1],
          ...[0.24, 0.4, 0.56, 0.72].flatMap((a) => [
            [a, 'none', 1],
            [a + 0.04, 'rotate(-9deg) scale(1.1)', 1],
            [a + 0.1, 'rotate(-7deg) scale(1.04)', 1],
          ]),
          [0.88, 'none', 1],
          [0.94, 'scale(.1)', 0],
          [1, 'scale(.1)', 0],
        ],
        stickA: rock(12, 17, 0.14, 0.88).map(([w, tr]) => [w, tr, w < 0.05 || w > 0.95 ? 0 : 1]),
        stickB: rock(12, -17, 0.14, 0.88).map(([w, tr]) => [w, tr, w < 0.05 || w > 0.95 ? 0 : 1]),
        cymbal: rock(12, 7, 0.14, 0.88),
        mar: fade(0.06, 0.94),
        shake: rock(16, 14, 0.12, 0.9),
        armA: rock(8, 12, 0.1, 0.92),
        armB: rock(6, -7, 0.1, 0.92),
        all: bob(12, -3, 0.14, 0.88),
        eyes: shut(0.3, 0.5),
        m1: float(0.2, 0.5, 26, -40),
        m2: float(0.4, 0.7, 6, -52),
        m3: float(0.6, 0.9, 30, -46),
      },
      /** The maracas in two of its arms, the trumpet at its mouth, the drums and sticks in front, and the notes. */
      props: () => [
        [
          'armA',
          prop(
            'mar',
            17,
            18,
            part(
              'shake',
              17,
              18,
              line('M17 20L11 4', '#8a5a2c', 3.4) +
                put(8, -5, -20, 1, oval(0, 0, 7.5, 10, '#ffb03a') + line('M-6-2H6M-6 3H6', '#e4483f', 2))
            )
          ),
        ],
        [
          'front',
          prop(
            'mar',
            115,
            24,
            part(
              'shake',
              115,
              24,
              line('M115 26L121 10', '#8a5a2c', 3.4) +
                put(124, 1, 20, 1, oval(0, 0, 7.5, 10, '#39c2a4') + line('M-6-2H6M-6 3H6', '#ffe27a', 2))
            )
          ) +
            prop(
              'horn',
              88,
              74,
              line('M88 74H114M96 74v7h12v-7', '#e0a020', 4) +
                line('M99 74v-5M103.5 74v-5M108 74v-5', '#fff0a8', 2.4) +
                shape('M110 74C118 73 122 68 128 60V88C122 80 118 75 110 74Z', '#ffc83d') +
                oval(128, 74, 3.4, 14, '#e0a020')
            ),
        ],
        [
          'over',
          prop(
            'kit',
            64,
            122,
            line('M116 122L120 92M110 122l6-8 7 8', '#8c98ad', 2.6) +
              part('cymbal', 120, 92, oval(120, 92, 19, 4, '#ffcf4a') + oval(120, 90.6, 6, 2.6, '#e0a020')) +
              box(18, 98, 28, 18, 3, '#2f7fd0') +
              oval(32, 98, 14, 4, '#f7f3e6') +
              line('M22 116l-4 6M42 116l4 6', '#8c98ad', 2.6)
          ) +
            prop(
              'drum',
              70,
              104,
              dot(70, 104, 21, '#d8344a') +
                dot(70, 104, 17, '#f7f3e6') +
                shape(starPath(70, 105, 10, 0.5), '#ffb03a') +
                line('M52 118l-5 5M88 118l5 5', '#8c98ad', 3)
            ) +
            prop('stickA', 14, 86, line('M14 86L32 97', '#c98a4a', 3.2) + dot(32, 97, 2.6, '#f7e2c0')) +
            prop('stickB', 98, 78, line('M98 78L114 90', '#c98a4a', 3.2) + dot(114, 90, 2.6, '#f7e2c0')) +
            note('m1', 128, 52, '#ffd166') +
            note('m2', 60, 4, '#7fd6ff') +
            note('m3', 126, 50, '#ff8fb8'),
        ],
      ],
    },
  ],

  penguin: [
    {
      // a fish leaps up, and straight into its beak
      name: 'fish',
      ms: 3200,
      parts: {
        fish: shown(
          along(
            (u) => {
              const x = -34 + 71 * u;
              const y = 118 - 118 * u - 4 * 92 * u * (1 - u);
              const slope = -118 - 368 * (1 - 2 * u);
              return `translate(${n2(x)}px,${n2(y)}px) rotate(${n2((Math.atan2(slope, 71) * 180) / Math.PI)}deg)`;
            },
            0.08,
            0.44,
            14
          ).concat([[0.5, 'translate(38px,12px) rotate(84deg) scale(.4)', 1, 'linear']]),
          0.02
        ),
        head: [
          [0, 'none'],
          [0.18, 'none'],
          [0.36, 'rotate(32deg)'],
          [0.5, 'rotate(32deg)'],
          [0.58, 'rotate(-6deg)'],
          [0.7, 'none'],
          [1, 'none'],
        ],
        beak: hold('scale(1.12,1.5)', 0.3, 0.52, 0.05),
        wingA: oneThenOther(hold('rotate(-20deg)', 0.2, 0.5), rock(3, -20, 0.62, 0.95)),
        wingB: oneThenOther(hold('rotate(20deg)', 0.2, 0.5), rock(3, 20, 0.62, 0.95)),
        eyes: shut(0.56, 0.86),
        all: [
          [0, 'none'],
          [0.44, 'none'],
          [0.52, 'scale(1.05,.95)'],
          [0.6, 'scale(.97,1.04)'],
          [0.7, 'none'],
          [0.8, 'translateY(-7px)'],
          [0.9, 'none'],
          [1, 'none'],
        ],
      },
      /** The fish. */
      props: () => [
        [
          'over',
          prop(
            'fish',
            0,
            0,
            shape('M-12 0L-22-8C-19-3-19 3-22 8Z', '#3f8fd0') +
              shape('M-14 0C-8-10 8-11 17 0 8 11-8 10-14 0Z', '#6cb8ee') +
              shape('M-14 0C-8 10 8 11 17 0 8 5-6 5-14 0Z', '#e8f4ff') +
              shape('M-2-7.4L6-13 8-6.6Z', '#3f8fd0') +
              dot(10, -2, 2, '#1c2a3a') +
              line('M5-5C3-2 3 2 5 5', '#3f8fd0', 1.4)
          ),
        ],
      ],
    },
    {
      // winds up, throws a snowball and is very pleased about it
      name: 'snowball',
      ms: 3000,
      parts: {
        wingB: [
          [0, 'none'],
          [0.12, 'rotate(16deg)'],
          [0.3, 'rotate(168deg)'],
          [0.36, 'rotate(172deg)'],
          [0.44, 'rotate(60deg)'],
          [0.56, 'rotate(30deg)'],
          [0.7, 'none'],
          [1, 'none'],
        ],
        held: [
          [0, 'scale(.1)', 0],
          [0.05, 'scale(.1)', 0],
          [0.13, 'none', 1],
          [0.4, 'none', 1],
          [0.401, 'none', 0],
          [1, 'none', 0],
        ],
        snow: shown(
          along((u) => `translate(${n2(-6 - 56 * u)}px,${n2(18 + 46 * u * u - 14 * u)}px)`, 0.41, 0.55, 5),
          0.004
        ),
        splat: burst(0.55, 0.2),
        head: [
          [0, 'none'],
          [0.3, 'rotate(10deg)'],
          [0.44, 'rotate(-8deg)'],
          [0.6, 'none'],
          [1, 'none'],
        ],
        eyes: shut(0.66, 0.94),
        all: [
          [0, 'none'],
          [0.3, 'rotate(7deg)'],
          [0.44, 'rotate(-7deg)'],
          [0.6, 'none'],
          [0.68, 'translateY(-6px)'],
          [0.75, 'none'],
          [0.82, 'translateY(-6px)'],
          [0.9, 'none'],
          [1, 'none'],
        ],
      },
      /** The snowball in its wing, the same one flying, and the splat where it lands. */
      props: () => [
        ['wingB', prop('held', 30, 98, dot(29, 98, 10, '#ffffff', 'stroke="#b9d3e8" stroke-width="1.6"'))],
        [
          'over',
          prop('snow', 0, 0, dot(0, 0, 10, '#ffffff', 'stroke="#b9d3e8" stroke-width="1.6"')) +
            prop(
              'splat',
              -64,
              50,
              rays(-64, 50, 26, 9, '#d9ecfa', 0.3) +
                shape(starPath(-64, 50, 17, 0.62, 8), '#ffffff', 'stroke="#b9d3e8" stroke-width="1.6"')
            ),
        ],
      ],
    },
    {
      // builds an igloo round itself, looks out of the door, and bursts out
      name: 'igloo',
      ms: 6600,
      parts: {
        ...Object.fromEntries(
          [0.05, 0.14, 0.23, 0.33].map((a, i) => [
            `row${i}`,
            [
              [0, 'translateY(-46px)', 0],
              [a, 'translateY(-46px)', 0],
              [a + 0.05, 'none', 1],
              [a + 0.065, 'translateY(-3px)', 1],
              [a + 0.08, 'none', 1],
              [0.82, 'none', 1],
              [0.9, `translateY(${-20 - i * 24}px) scale(${n2(1.1 + i * 0.1)})`, 0],
              [1, 'none', 0],
            ],
          ])
        ),
        door: fade(0.42, 0.84),
        face: [
          [0, 'translate(24px,8px)', 0],
          [0.48, 'translate(24px,8px)', 0],
          [0.49, 'translate(24px,8px)', 1],
          [0.56, 'none', 1],
          [0.64, 'translateX(-3px)', 1],
          [0.7, 'translateX(3px)', 1],
          [0.76, 'none', 1],
          [0.8, 'translateY(4px) scale(1.06,.9)', 1],
          [0.82, 'translateY(4px)', 0],
          [1, 'none', 0],
        ],
        blink: rock(1, 0.45, 0.6, 0.64, (v) => `scaleY(${n2(1 - Math.abs(v) * 2)})`),
        wingA: oneThenOther(rock(3, -22, 0.03, 0.36), hold('rotate(-60deg)', 0.8, 1, 0.06)),
        wingB: oneThenOther(rock(3, 22, 0.03, 0.36), hold('rotate(60deg)', 0.8, 1, 0.06)),
        head: rock(3, 6, 0.03, 0.32),
        all: [
          [0, 'none'],
          [0.3, 'none'],
          [0.36, 'scale(.8,.5)'],
          [0.8, 'scale(.8,.5)'],
          [0.89, 'translateY(-46px) scale(.97,1.05)'],
          [0.96, 'scale(1.08,.9)'],
          [1, 'none'],
        ],
      },
      /** The four rows of ice, the door, and its face looking out of it. */
      props: () => [
        [
          'over',
          prop('row0', 64, 122, iceRow(76, 0, 21, 6, 0)) +
            prop('row1', 64, 122, iceRow(76, 21, 42, 5, 0)) +
            prop('row2', 64, 122, iceRow(76, 42, 61, 4, 0)) +
            prop(
              'row3',
              64,
              122,
              iceRow(76, 61, 76, 1, 0) +
                line('M64 46V26', '#8a5a2c', 2.6) +
                shape('M64 26L84 32 64 38Z', '#e4483f')
            ) +
            `<defs><clipPath id="~ig"><path d="M46 122V104A18 18 0 0 1 82 104V122Z"/></clipPath></defs>` +
            prop(
              'door',
              64,
              122,
              shape('M40 122V104A24 24 0 0 1 88 104V122Z', '#f7fcff', 'stroke="#9cc8e8" stroke-width="2"') +
                shape('M46 122V104A18 18 0 0 1 82 104V122Z', '#2a4766')
            ) +
            `<g clip-path="url(#~ig)">` +
            prop(
              'face',
              64,
              108,
              shape('M48 128C48 104 52 95 64 95S80 104 80 128Z', '#4e4e4e') +
                shape('M55 128C55 116 58 112 64 112S73 116 73 128Z', '#ffffff') +
                part(
                  'blink',
                  64,
                  103,
                  dot(59, 103, 2.5, '#ffffff') +
                    dot(69, 103, 2.5, '#ffffff') +
                    dot(59, 103, 1.5, '#111111') +
                    dot(69, 103, 1.5, '#111111')
                ) +
                shape('M60 106H68L64 111.6Z', '#ff9a2a')
            ) +
            '</g>',
        ],
      ],
    },
  ],

  hedgehog: [
    {
      // an apple lands on its back; it keeps it there, then tosses it up and eats it
      name: 'apple',
      ms: 4200,
      parts: {
        apple: [
          [0, 'translateY(-90px)', 0],
          [0.04, 'translateY(-90px)', 1],
          [0.16, 'none', 1],
          [0.2, 'translateY(-10px)', 1],
          [0.24, 'none', 1],
          [0.32, 'translateX(-7px) rotate(-14deg)', 1],
          [0.42, 'translateX(7px) rotate(14deg)', 1],
          [0.52, 'translateX(-6px) rotate(-12deg)', 1],
          [0.6, 'none', 1],
          ...along(
            (u) => [
              `translate(${n2(-78 * u)}px,${n2(52 * u - 4 * 44 * u * (1 - u))}px) rotate(${n2(-300 * u)}deg)`,
              1,
            ],
            0.63,
            0.78,
            7
          ),
          [0.86, 'translate(-74px,52px) rotate(-300deg) scale(.55)', 1],
          [0.94, 'translate(-70px,52px) rotate(-300deg) scale(.1)', 0],
          [1, 'none', 0],
        ],
        quills: oneThenOther(
          hold('scale(1.03,.95)', 0.14, 0.24, 0.03),
          hold('scale(1.02,1.05)', 0.58, 0.72, 0.04)
        ),
        all: oneThenOther(rock(2, 4, 0.24, 0.55), hold('scale(1.03,.95)', 0.56, 0.64, 0.03)),
        head: [
          [0, 'none'],
          [0.24, 'rotate(6deg)'],
          [0.56, 'rotate(6deg)'],
          [0.74, 'rotate(14deg)'],
          [0.8, 'rotate(-3deg)'],
          [1, 'none'],
        ],
        nose: rock(4, 1.8, 0.8, 0.97, (v) => `translate(${v}px,${-Math.abs(v)}px)`),
        eyes: shut(0.82, 0.97),
      },
      /** The apple. */
      props: () => [
        [
          'front',
          prop(
            'apple',
            86,
            26,
            shape(
              'M86 16C80 11 72 15 73 25 74 34 80 38 86 35 92 38 98 34 99 25 100 15 92 11 86 16Z',
              '#e4483f'
            ) +
              line('M78 20C77 23 77 26 78 28', '#ff9a8f', 2.4) +
              line('M86 16C86 12 87 10 89 8', '#7a4b22', 2.2) +
              shape('M88 11C92 6 97 7 99 8 97 12 92 13 88 11Z', '#5fb04a')
          ),
        ],
      ],
    },
    {
      // two turns in the air, and a landing to be proud of
      name: 'somersault',
      ms: 2600,
      parts: {
        all: [
          [0, 'none'],
          [0.12, 'scale(1.1,.8)'],
          ...along((u) => turned(4 * 72 * u * (1 - u), -720 * u, 38), 0.18, 0.62, 16),
          [0.62, 'none'],
          [0.67, 'scale(1.14,.8)'],
          [0.75, 'scale(.96,1.06)'],
          [0.82, 'none'],
          [1, 'none'],
        ],
        head: hold('rotate(12deg)', 0.7, 1, 0.06),
        eyes: shut(0.74, 0.96),
        p1: burst(0.64, 0.24),
        p2: burst(0.7, 0.24),
        p3: burst(0.67, 0.24),
        quills: rock(3, 3, 0.64, 0.86),
      },
      /** Three sparkles for the landing. */
      props: () => [
        [
          'over',
          sparkle('p1', -2, 48, 12) + sparkle('p2', 128, 36, 14) + sparkle('p3', 64, 6, 11, '#ff8fc0'),
        ],
      ],
    },
    {
      // a little rain, and flowers come up all over its back
      name: 'flowers',
      ms: 6600,
      parts: {
        cloud: [
          [0, 'translateX(60px)', 0],
          [0.08, 'none', 1],
          [0.32, 'translateX(-10px)', 1],
          [0.42, 'translateX(-60px)', 0],
          [1, 'translateX(60px)', 0],
        ],
        rain: smooth([
          [0, 'none', 0],
          [0.09, 'none', 0],
          ...[0.1, 0.16, 0.22, 0.28].flatMap((a) => [
            [a, 'translateY(0)', 1],
            [a + 0.055, 'translateY(38px)', 0.2],
            [a + 0.0551, 'translateY(0)', 0],
          ]),
          [1, 'none', 0],
        ]),
        ...Object.fromEntries(
          FLOWERS.map((_, i) => {
            const a = 0.3 + ((i * 4) % 9) * 0.03;
            return [
              `f${i}`,
              [
                [0, 'scale(0)', 0],
                [a, 'scale(0)', 1],
                [a + 0.06, 'scale(1.25) rotate(20deg)', 1],
                [a + 0.09, 'none', 1],
                [0.72, 'rotate(-10deg)', 1],
                [0.82, 'rotate(8deg)', 1],
                [0.9, 'scale(1.1)', 1],
                [0.96, 'translateY(-14px) scale(.2)', 0],
                [1, 'scale(0)', 0],
              ],
            ];
          })
        ),
        fly: shown(
          along(
            (u) =>
              `translate(${n2(130 - 120 * u + 14 * Math.sin(u * 14))}px,${n2(-10 + 26 * Math.sin(u * 6.5) + 8 * Math.cos(u * 15))}px) rotate(${n2(-14 + 12 * Math.sin(u * 10))}deg)`,
            0.56,
            0.94,
            18
          )
        ),
        flap: flap(26),
        eyes: oneThenOther(shut(0.12, 0.3), shut(0.62, 0.86)),
        head: oneThenOther(hold('rotate(-6deg)', 0.08, 0.32), rock(2, 7, 0.5, 0.92)),
        quills: rock(3, 2, 0.3, 0.6),
        all: rock(2, 2, 0.5, 0.95),
      },
      /** The flowers on its back, the cloud and its rain, and a butterfly. */
      props: () => [
        ['quills', FLOWERS.map((f, i) => flower(`f${i}`, ...f)).join('')],
        [
          'over',
          prop('rain', 80, 0, line('M56-2l-2 8M70 4l-2 8M84-2l-2 8M98 4l-2 8M112-2l-2 8', '#5cb4ec', 3)) +
            prop('cloud', 84, -18, cloud(84, -18, 32, '#cfd8e6', '#a9b6cb')) +
            prop('fly', 0, 0, put(0, 0, 0, 0.8, butterfly('flap', '#ff9a3c', '#ffe27a'))),
        ],
      ],
    },
  ],

  rabbit: [
    {
      // five turns of a skipping rope
      name: 'rope',
      ms: 4000,
      parts: (() => {
        // the rope is one curve, stretched from below the feet to above the ears. It
        // comes down in front of the rabbit and goes up behind it.
        const front = [[0, 'scaleY(-1.9)', 0]];
        const behind = [[0, 'scaleY(-1.9)', 0]];
        const hops = [[0, 'none']];
        const turns = 5;
        const each = 0.86 / turns;
        for (let i = 0; i < turns; i++) {
          const a = 0.07 + i * each;
          for (let k = 0; k <= 8; k++) {
            const w = (k / 8) * Math.PI; // top to bottom
            const tall = Math.cos(w) > 0 ? -1.9 * Math.cos(w) : -Math.cos(w);
            front.push([a + (each / 2) * (k / 8), `scaleY(${n2(tall)})`, 1]);
            behind.push([a + (each / 2) * (1 + (8 - k) / 8), `scaleY(${n2(tall)})`, 1]);
          }
          hops.push(
            [a + each * 0.22, 'scale(1.06,.92)'],
            [a + each * 0.5, 'translateY(-24px) scale(.97,1.04)'],
            [a + each * 0.8, 'scale(1.04,.95)']
          );
        }
        /** In order, and out of sight for the half of each turn when it's the other one's. */
        const halves = (list, first) => {
          const out = [];
          const sorted = list.slice(1).sort((p, q) => p[0] - q[0]);
          for (let i = 0; i < turns; i++) {
            const half = sorted.slice(i * 9, i * 9 + 9);
            const [a, b] = [half[0], half[8]];
            out.push([a[0] - 0.0005, a[1], 0], ...half, [b[0] + 0.0005, b[1], 0]);
          }
          return smooth([[0, first, 0], ...out, [1, first, 0]]);
        };
        return {
          ropeF: halves(front, 'scaleY(-1.9)'),
          ropeB: halves(behind, 'scaleY(1)'),
          grip: fade(0.03, 0.96),
          all: [...hops, [1, 'none']],
          earA: rock(5, 12, 0.07, 0.93),
          earB: rock(5, -10, 0.07, 0.93),
          eyes: shut(0.76, 0.92),
        };
      })(),
      /** The rope twice, behind the rabbit and in front (one shows at a time), and its two handles. */
      props: () => {
        /** The whole rope, hanging down. */
        const rope = (name) =>
          prop(
            name,
            64,
            80,
            line('M0 80Q64 184 128 80', '#7a2436', 5) + line('M0 80Q64 184 128 80', '#ff5a7a', 3)
          );
        return [
          ['under', rope('ropeB')],
          ['over', rope('ropeF') + prop('grip', 64, 80, line('M-3 74L1 84M131 74L127 84', '#ffd34d', 6))],
        ];
      },
    },
    {
      // digs a hole, vanishes down it, has a look round and jumps out
      name: 'dig',
      ms: 5000,
      ground: 123,
      parts: {
        all: [
          [0, 'none'],
          ...[0, 1, 2, 3, 4].flatMap((i) => [
            [0.04 + i * 0.05, `translateY(${i * 3}px) rotate(-9deg)`],
            [0.065 + i * 0.05, `translateY(${2 + i * 3}px) rotate(-3deg)`],
          ]),
          [0.3, 'translateY(-14px) rotate(-14deg)'],
          [0.4, 'translateY(132px) rotate(-6deg)'],
          [0.48, 'translateY(132px)'],
          [0.53, 'translateY(80px)'],
          [0.62, 'translateY(80px)'],
          [0.66, 'translateY(56px)'],
          [0.78, 'translateY(56px)'],
          [0.8, 'translateY(72px)'],
          [0.89, 'translateY(-46px) scale(.96,1.05)'],
          [0.96, 'scale(1.08,.9)'],
          [1, 'none'],
        ],
        earA: rock(3, 14, 0.52, 0.8),
        earB: rock(3, -12, 0.52, 0.8),
        eyes: rock(1, 2.4, 0.66, 0.78, (v) => `translateX(${v}px)`),
        nose: bob(5, 1.4, 0.64, 0.8),
        tail: shuffleX(6, 3, 0.02, 0.3),
        hole: fade(0.08, 0.96),
        heap: popUp(0.04, 0.99),
        ...Object.fromEntries(
          [
            [-46, -34, 0.05],
            [40, -46, 0.09],
            [-30, -54, 0.14],
            [52, -30, 0.19],
            [-54, -20, 0.24],
            [30, -40, 0.82],
            [-34, -44, 0.83],
          ].map(([x, y, a], i) => [
            `clod${i}`,
            shown(
              along(
                (u) =>
                  `translate(${n2(x * u)}px,${n2(4 * y * u * (1 - u) + 6 * u)}px) rotate(${n2(x * 6 * u)}deg)`,
                a,
                a + 0.13,
                6
              ),
              0.01
            ),
          ])
        ),
      },
      /** The hole, the heap of earth in front of it, and the clods that fly. */
      props: () => [
        ['under', prop('hole', 64, 121, oval(64, 121, 40, 6, '#3a2618'))],
        [
          'over',
          prop(
            'heap',
            64,
            124,
            shape(
              'M14 127C18 117 27 114 34 119 40 122 46 124 64 124.4S90 122 96 118C104 113 111 118 114 127Z',
              '#8a5a36'
            ) +
              shape('M14 127C24 124 34 125 44 126L64 126.4 84 126C96 125 106 124 114 127Z', '#6b4326') +
              dot(28, 119, 2, '#b07a4c') +
              dot(103, 119, 2.2, '#b07a4c')
          ) +
            [0, 1, 2, 3, 4, 5, 6]
              .map((i) =>
                prop(
                  `clod${i}`,
                  64,
                  118,
                  shape('M58 116l5-4 7 2 1 6-6 4-6-2z', i % 2 ? '#8a5a36' : '#6b4326')
                )
              )
              .join(''),
        ],
      ],
    },
    {
      // into a top hat, and out of it again with flowers and stars
      name: 'magic',
      ms: 7000,
      ground: 119,
      parts: {
        hat: [
          [0, 'scale(.1)', 0],
          [0.02, 'scale(.1)', 0],
          [0.07, 'scale(1.1)', 1],
          [0.1, 'none', 1],
          [0.38, 'none', 1],
          [0.4, 'scale(1.06,.9)', 1],
          [0.43, 'none', 1],
          [0.46, 'rotate(5deg)', 1],
          [0.49, 'rotate(-5deg)', 1],
          [0.52, 'rotate(4deg)', 1],
          [0.55, 'none', 1],
          [0.92, 'none', 1],
          [0.98, 'scale(.1)', 0],
          [1, 'scale(.1)', 0],
        ],
        wand: [
          [0, 'translate(-20px,20px) rotate(-40deg)', 0],
          [0.08, 'none', 1],
          [0.13, 'rotate(24deg)', 1],
          [0.18, 'rotate(-20deg)', 1],
          [0.23, 'rotate(24deg)', 1],
          [0.3, 'none', 1],
          [0.5, 'none', 1],
          [0.54, 'rotate(26deg)', 1],
          [0.58, 'none', 1],
          [0.76, 'rotate(26deg)', 1],
          [0.8, 'none', 1],
          [0.92, 'none', 1],
          [0.97, 'translate(-20px,20px)', 0],
          [1, 'none', 0],
        ],
        p1: burst(0.14, 0.12),
        p2: burst(0.22, 0.12),
        p3: burst(0.54, 0.14, 1.2),
        all: [
          [0, 'none'],
          [0.04, 'scale(1.06,.9)'],
          [0.08, 'translateY(-44px) scale(.62)'],
          [0.11, 'translateY(-38px) scale(.62)'],
          [0.26, 'translateY(-38px) scale(.62)'],
          [0.32, 'translateY(-72px) scale(.6)'],
          [0.4, 'translateY(66px) scale(.5)'],
          [0.7, 'translateY(66px) scale(.5)'],
          [0.74, 'translateY(6px) scale(.56)'],
          [0.8, 'translateY(6px) scale(.56)'],
          [0.82, 'translateY(16px) scale(.56)'],
          [0.9, 'translateY(-76px) scale(.86,.94)'],
          [0.97, 'scale(1.08,.88)'],
          [1, 'none'],
        ],
        earA: rock(3, 14, 0.7, 0.86),
        earB: rock(3, -12, 0.7, 0.86),
        posy: [
          [0, 'translateY(60px)', 0],
          [0.55, 'translateY(44px) scale(.4)', 0],
          [0.56, 'translateY(44px) scale(.4)', 1],
          [0.6, 'translateY(-6px)', 1],
          [0.63, 'none', 1],
          [0.68, 'rotate(6deg)', 1],
          [0.72, 'translateY(-46px) rotate(-8deg)', 0.9],
          [0.76, 'translateY(-70px)', 0],
          [1, 'translateY(60px)', 0],
        ],
        q1: burst(0.86, 0.13, 1.1),
        q2: burst(0.88, 0.12, 1.1),
        q3: burst(0.87, 0.13, 1.1),
      },
      /** The flowers, the hat, the wand and the stars. */
      props: () => {
        const posy =
          line('M64 78L54 50M64 78L64 44M64 78L75 51', '#5fb04a', 3) +
          [
            [53, 47, '#ff8fc0'],
            [64, 39, '#ffb03a'],
            [76, 48, '#b48cff'],
          ]
            .map(
              ([x, y, c]) =>
                [0, 1, 2, 3, 4]
                  .map((i) => dot(x + Math.cos(i * 1.257) * 5, y + Math.sin(i * 1.257) * 5, 4, c))
                  .join('') + dot(x, y, 3, '#fff3b0')
            )
            .join('');
        return [
          ['under', prop('hat', 64, 122, oval(64, 84, 45, 8, '#14151d')) + prop('posy', 64, 78, posy)],
          [
            'over',
            prop(
              'hat',
              64,
              122,
              shape('M33 87C44 92 84 92 95 87L88 119C80 124 48 124 40 119Z', '#2b2d3a') +
                shape('M80 90.4C86 90 92 88.6 95 87L88 119C84 121.6 78 122.6 72 122.8Z', '#1b1c26') +
                shape('M34.4 93.4C46 98 82 98 93.6 93.4L91.4 103.4C80 108 48 108 36.6 103.4Z', '#d8344a') +
                shape('M19 84C22 95 106 95 109 84 104 90 24 90 19 84Z', '#3b3e50')
            ) +
              prop(
                'wand',
                4,
                66,
                line('M4 66L-8 34', '#ffffff', 7.4) +
                  line('M3 63L-7 37', '#1b1c26', 4.6, 'style="stroke-linecap:butt"')
              ) +
              sparkle('p1', -10, 24, 13) +
              sparkle('p2', 24, 50, 11, '#7fd6ff') +
              sparkle('p3', 64, 62, 17) +
              sparkle('q1', 4, 30, 13, '#ff8fc0') +
              sparkle('q2', 124, 22, 15) +
              sparkle('q3', 110, 70, 11, '#7fd6ff'),
          ],
        ];
      },
    },
  ],

  turtle: [
    {
      // round and round on its back, as fast as it can
      name: 'spin',
      ms: 3800,
      parts: {
        all: [
          [0, 'none'],
          [0.07, 'scale(1.08,.86)'],
          [0.13, 'translateY(-70px) scaleX(1) rotate(90deg)'],
          [0.19, 'translateY(-97px) scaleX(1) rotate(180deg)'],
          ...along(
            (u) =>
              `translateY(-97px) scaleX(${n2(Math.cos(Math.PI * 2 * (6 * u - 1.6 * u * u + 0.6 * u * u * u)))}) rotate(180deg)`,
            0.22,
            0.8,
            44
          ),
          [0.8, 'translateY(-97px) scaleX(1) rotate(180deg)'],
          [0.88, 'translateY(-74px) scaleX(1) rotate(270deg)'],
          [0.94, 'translateY(0) scale(1.08,.9) rotate(360deg)'],
          [1, 'rotate(360deg)'],
        ],
        legF: rock(6, 12, 0.15, 0.85),
        legM: rock(6, -12, 0.15, 0.85),
        legB: rock(6, 12, 0.15, 0.85),
        tail: rock(6, 14, 0.15, 0.85),
        whirl: rock(8, 0.12, 0.22, 0.8, (v) => `scaleX(${n2(1 + v)})`).map(([w, tr]) => [
          w,
          tr,
          w > 0.21 && w < 0.81 ? 1 : 0,
        ]),
      },
      /** The lines that show how fast it turns. */
      props: () => [
        [
          'over',
          prop(
            'whirl',
            72,
            116,
            line(
              'M20 112C40 122 104 122 124 112M36 122C54 128 90 128 108 122',
              '#ffffff',
              3,
              'opacity=".75"'
            ) + line('M4 104l8 4M140 104l-8 4', '#ffffff', 3, 'opacity=".75"')
          ),
        ],
      ],
    },
    {
      // a butterfly comes down on its nose, and it holds very still
      name: 'butterfly',
      ms: 5000,
      parts: {
        fly: shown(
          [
            ...along(
              (u) =>
                `translate(${n2(110 - 104 * u + 26 * Math.sin(u * 8) * (1 - u))}px,${n2(-34 + 92 * u - 24 * Math.sin(u * 9) * (1 - u))}px) rotate(${n2(-16 * Math.sin(u * 8) * (1 - u) - 14 * u)}deg)`,
              0.06,
              0.42,
              16
            ),
            [0.72, 'translate(6px,58px) rotate(-14deg)', 1],
            ...along(
              (u) =>
                `translate(${n2(6 - 44 * u + 12 * Math.sin(u * 7))}px,${n2(58 - 96 * u)}px) rotate(${n2(-14 + 10 * Math.sin(u * 8))}deg)`,
              0.74,
              0.94,
              9
            ),
          ].filter((v, i, all) => !i || v[0] > all[i - 1][0])
        ),
        flap: [
          ...rock(14, 0.35, 0, 0.42, (v) => `scaleX(${n2(0.68 + v)})`).filter(([w]) => w <= 0.42),
          [0.5, 'scaleX(1)'],
          [0.56, 'scaleX(.4)'],
          [0.63, 'scaleX(1)'],
          [0.7, 'scaleX(.4)'],
          ...rock(9, 0.35, 0.72, 0.99, (v) => `scaleX(${n2(0.68 + v)})`).filter(([w]) => w > 0.72),
        ],
        head: [
          [0, 'none'],
          [0.14, 'rotate(9deg)'],
          [0.3, 'rotate(2deg)'],
          [0.42, 'rotate(-1deg)'],
          [0.45, 'translateY(2px)'],
          [0.5, 'none'],
          [0.74, 'none'],
          [0.84, 'rotate(10deg)'],
          [1, 'none'],
        ],
        eyes: [
          [0, 'none'],
          [0.12, 'translate(2px,-3px)'],
          [0.3, 'translate(0,-3px)'],
          [0.44, 'translate(-3px,-1px)'],
          [0.74, 'translate(-3px,-1px)'],
          [0.84, 'translate(-2px,-3px)'],
          [1, 'none'],
        ],
        tail: rock(3, 14, 0.46, 0.74),
      },
      /** The butterfly. */
      props: () => [['over', prop('fly', 0, 0, butterfly('flap', '#5aa9ff', '#ffe27a'))]],
    },
    {
      // the lights go down, and its shell is a disco ball
      name: 'disco',
      ms: 7000,
      parts: {
        mirror: fade(0.05, 0.96, 0.05),
        g1: [0, 1, 2, 3].reduce(
          (s, i) => [...s.slice(0, -1), ...burst(0.12 + i * 0.2, 0.12).slice(1)],
          [
            [0, 'scale(.1)', 0],
            [1, 'scale(.1)', 0],
          ]
        ),
        g2: [0, 1, 2, 3].reduce(
          (s, i) => [...s.slice(0, -1), ...burst(0.18 + i * 0.2, 0.12).slice(1)],
          [
            [0, 'scale(.1)', 0],
            [1, 'scale(.1)', 0],
          ]
        ),
        g3: [0, 1, 2, 3].reduce(
          (s, i) => [...s.slice(0, -1), ...burst(0.24 + i * 0.18, 0.12).slice(1)],
          [
            [0, 'scale(.1)', 0],
            [1, 'scale(.1)', 0],
          ]
        ),
        beams: smooth([
          [0, 'rotate(0deg)', 0],
          [0.06, 'rotate(12deg)', 0],
          [0.12, 'rotate(24deg)', 1],
          [0.88, 'rotate(168deg)', 1],
          [0.95, 'rotate(180deg)', 0],
          [1, 'rotate(180deg)', 0],
        ]),
        all: rock(8, 5, 0.08, 0.94),
        legF: step(8, 7),
        legM: step(8, 7, true),
        head: rock(8, 9, 0.08, 0.94),
        shell: rock(8, -4, 0.08, 0.94),
        tail: rock(12, 14, 0.08, 0.94),
        eyes: shut(0.4, 0.62),
        m1: float(0.14, 0.46, -14, -30),
        m2: float(0.5, 0.84, 12, -34),
      },
      /** Beams of light behind it, the mirrors on its shell, their glints, and two notes. */
      props: () => [
        [
          'under',
          prop(
            'beams',
            82,
            56,
            ['#ff5a9a', '#ffd34d', '#4bd0ff', '#8cff8a', '#b48cff', '#ff9a3c']
              .map((c, i) => {
                const a = (i / 6) * Math.PI * 2;
                /** A point on the edge, `w` round from the middle of this beam. */
                const p = (w) => `${n2(82 + Math.cos(a + w) * 98)} ${n2(56 + Math.sin(a + w) * 98)}`;
                return shape(`M82 56L${p(-0.2)}L${p(0.2)}Z`, c, 'opacity=".5"');
              })
              .join('')
          ),
        ],
        [
          'shell',
          `<defs><clipPath id="~ds"><path d="${SHELL}"/></clipPath></defs>` +
            prop('mirror', 82, 56, shape(SHELL, '#5d6890') + `<g clip-path="url(#~ds)">${MIRRORS()}</g>`) +
            sparkle('g1', 62, 38, 13, '#ffffff') +
            sparkle('g2', 98, 58, 12, '#ffffff') +
            sparkle('g3', 78, 74, 10, '#ffffff'),
        ],
        ['over', note('m1', 6, 26, '#ff8fb8') + note('m2', 116, 20, '#7fd6ff')],
      ],
    },
  ],

  snail: [
    {
      // a bubble of gum that gets too big
      name: 'gum',
      ms: 3600,
      parts: {
        gum: [
          [0, 'scale(.05)', 0],
          [0.06, 'scale(.05)', 1],
          [0.18, 'scale(.34)', 1],
          [0.24, 'scale(.28)', 1],
          [0.38, 'scale(.66)', 1],
          [0.44, 'scale(.6)', 1],
          [0.58, 'scale(1)', 1],
          [0.64, 'scale(1.04,.97)', 1],
          [0.68, 'scale(1.1)', 1],
          [0.69, 'scale(1.3)', 0],
          [1, 'scale(.05)', 0],
        ],
        pop: burst(0.68, 0.14),
        mess: [
          [0, 'scale(.4)', 0],
          [0.68, 'scale(.4)', 0],
          [0.7, 'scale(1.1)', 1],
          [0.74, 'none', 1],
          [0.88, 'scale(1,1.1)', 1],
          [0.95, 'scale(.8,.2)', 0],
          [1, 'scale(.4)', 0],
        ],
        stalkA: [
          [0, 'none'],
          [0.3, 'rotate(6deg)'],
          [0.64, 'rotate(18deg)'],
          [0.69, 'scale(1.05,.4)'],
          [0.8, 'scale(1.05,.4)'],
          [0.9, 'scale(.96,1.1)'],
          [1, 'none'],
        ],
        stalkB: [
          [0, 'none'],
          [0.3, 'rotate(6deg)'],
          [0.64, 'rotate(20deg)'],
          [0.69, 'scale(1.05,.4)'],
          [0.8, 'scale(1.05,.4)'],
          [0.9, 'scale(.96,1.1)'],
          [1, 'none'],
        ],
        body: hold('scale(1.02,.98)', 0.1, 0.66, 0.1),
        all: [
          [0, 'none'],
          [0.68, 'none'],
          [0.71, 'translateX(6px) scale(1.03,.97)'],
          [0.85, 'none'],
          [1, 'none'],
        ],
      },
      /** The bubble, the pop, and the gum left on its face. */
      props: () => [
        [
          'body',
          prop(
            'mess',
            33,
            66,
            shape(
              'M17 62C16 55 25 54 28 57 32 52 41 54 42 59 50 59 51 66 46 69 47 77 40 78 38 73 35 80 28 79 28 73 21 76 14 70 17 62Z',
              '#ff8fc0'
            )
          ) +
            prop(
              'gum',
              30,
              66,
              dot(12, 66, 27, '#ff8fc0', 'fill-opacity=".88" stroke="#e85a9a" stroke-width="1.8"') +
                line('M-6 58C-4 50 2 46 9 45', '#ffffff', 4.4, 'opacity=".8"')
            ) +
            prop('pop', 12, 66, rays(12, 66, 32, 10, '#ff8fc0', 0.6)),
        ],
      ],
    },
    {
      // paints a rainbow over itself, one long stroke
      name: 'rainbow',
      ms: 5000,
      parts: {
        bow: smooth([
          [0, 'rotate(180deg)', 0],
          [0.1, 'rotate(180deg)', 1],
          [0.5, 'rotate(0deg)', 1],
          [0.86, 'rotate(0deg)', 1],
          [0.96, 'rotate(0deg)', 0],
          [1, 'rotate(0deg)', 0],
        ]),
        brush: shown(
          along(
            (u) => {
              const a = Math.PI * u;
              return `translate(${n2(64 + 80 * Math.cos(a))}px,${n2(119 - 80 * Math.sin(a))}px) rotate(${n2(-30 * Math.cos(a))}deg)`;
            },
            0.1,
            0.5,
            14
          )
        ),
        stalkA: [
          [0, 'none'],
          [0.12, 'rotate(22deg)'],
          [0.3, 'none'],
          [0.5, 'rotate(-22deg)'],
          [0.62, 'none'],
          [0.7, 'scaleY(1.12)'],
          [0.8, 'none'],
          [1, 'none'],
        ],
        stalkB: [
          [0, 'none'],
          [0.12, 'rotate(24deg)'],
          [0.3, 'rotate(2deg)'],
          [0.5, 'rotate(-18deg)'],
          [0.62, 'none'],
          [0.7, 'scaleY(1.12)'],
          [0.8, 'none'],
          [1, 'none'],
        ],
        all: [
          [0, 'none'],
          [0.1, 'translateX(8px)'],
          [0.5, 'translateX(-14px)'],
          [0.62, 'translateX(-14px)'],
          [0.9, 'none'],
          [1, 'none'],
        ],
        c1: burst(0.52, 0.2),
        c2: burst(0.58, 0.2),
      },
      /** The rainbow, the brush, and a cloud at each end. */
      props: () => [
        [
          'under',
          '<defs><clipPath id="~rb"><path d="M-60-60H190V118.6H-60Z"/></clipPath></defs><g clip-path="url(#~rb)">' +
            prop(
              'bow',
              64,
              120,
              ['#ff4d57', '#ff9a2a', '#ffd93b', '#4fc46a', '#3f9bf0', '#9a63e0']
                .map((c, i) => {
                  const r = 96 - i * 6;
                  return `<path d="M${64 - r} 120A${r} ${r} 0 0 1 ${64 + r} 120" fill="none" stroke="${c}" stroke-width="6.4"/>`;
                })
                .join('')
            ) +
            '</g>',
        ],
        [
          'over',
          prop(
            'brush',
            0,
            0,
            line('M4 12L18 44', '#c98a4a', 5) +
              line('M1 5L5 14', '#aeb9cc', 8, 'style="stroke-linecap:butt"') +
              shape('M-6 3C-10-8 0-14 2-18 6-10 10-6 7 1Z', '#ff5a9a')
          ) +
            sparkle('c1', 4, 40, 12) +
            sparkle('c2', 122, 34, 12),
        ],
      ],
    },
    {
      // its shell is a little house, and somebody's home
      name: 'house',
      ms: 7200,
      parts: {
        shell: oneThenOther(rock(3, 3, 0.02, 0.14), rock(2, 1.6, 0.46, 0.74)),
        roof: [
          [0, 'translateY(-60px)', 0],
          [0.12, 'translateY(-60px)', 0],
          [0.13, 'translateY(-56px)', 1],
          [0.19, 'translateY(2px)', 1],
          [0.21, 'none', 1],
          [0.9, 'none', 1],
          [0.96, 'translateY(-30px)', 0],
          [1, 'translateY(-60px)', 0],
        ],
        chimney: [
          [0, 'translateY(26px)', 0],
          [0.2, 'translateY(26px)', 0],
          [0.21, 'translateY(26px)', 1],
          [0.26, 'none', 1],
          [0.87, 'none', 1],
          [0.92, 'translateY(26px)', 0],
          [1, 'translateY(26px)', 0],
        ],
        win: popUp(0.24, 0.94),
        porch: popUp(0.29, 0.94),
        lit: fade(0.38, 0.86, 0.02),
        gate: [
          [0, 'none'],
          [0.46, 'none'],
          [0.51, 'scaleX(.16)'],
          [0.76, 'scaleX(.16)'],
          [0.81, 'none'],
          [1, 'none'],
        ],
        kid: [
          [0, 'translateX(16px)', 0],
          [0.51, 'translateX(16px)', 1],
          [0.56, 'none', 1],
          [0.6, 'rotate(-8deg)', 1],
          [0.64, 'rotate(8deg)', 1],
          [0.68, 'rotate(-8deg)', 1],
          [0.72, 'none', 1],
          [0.76, 'translateX(16px)', 1],
          [0.77, 'translateX(16px)', 0],
          [1, 'translateX(16px)', 0],
        ],
        w1: float(0.3, 0.52, 10, -22),
        w2: float(0.46, 0.68, 6, -26),
        w3: float(0.62, 0.84, 12, -22),
        stalkA: [
          [0, 'none'],
          [0.3, 'rotate(16deg)'],
          [0.4, 'rotate(24deg)'],
          [0.74, 'rotate(24deg)'],
          [0.86, 'none'],
          [1, 'none'],
        ],
        stalkB: [
          [0, 'none'],
          [0.3, 'rotate(12deg)'],
          [0.4, 'rotate(20deg)'],
          [0.74, 'rotate(20deg)'],
          [0.86, 'none'],
          [1, 'none'],
        ],
      },
      /** The chimney and its smoke, the windows, the door with somebody behind it, and the roof. */
      props: () => {
        /** A window with its middle at (x, y), and the light that comes on in it. */
        const pane = (x, y) =>
          prop(
            'win',
            x,
            y,
            box(x - 9, y - 9, 18, 18, 3, '#fff3dc') +
              box(x - 6.6, y - 6.6, 13.2, 13.2, 1.4, '#3f5a78') +
              prop('lit', x, y, box(x - 6.6, y - 6.6, 13.2, 13.2, 1.4, '#ffd95a')) +
              line(`M${x} ${y - 6.6}V${y + 6.6}M${x - 6.6} ${y}H${x + 6.6}`, '#fff3dc', 1.8)
          );
        return [
          [
            'back',
            prop(
              'chimney',
              100,
              26,
              box(94, 0, 13, 32, 1.6, '#a5523f') + box(91.6, -4, 17.8, 6.4, 1.6, '#c96a52')
            ) + ['w1', 'w2', 'w3'].map((n) => prop(n, 101, -10, cloud(101, -10, 9))).join(''),
          ],
          [
            'shell',
            pane(56, 50) +
              pane(101, 50) +
              `<defs><clipPath id="~hs"><path d="M66 100V80A13 13 0 0 1 92 80V100Z"/></clipPath></defs>` +
              prop(
                'porch',
                79,
                100,
                shape('M62.6 101.6V80A16.4 16.4 0 0 1 95.4 80V101.6Z', '#fff3dc') +
                  shape('M66 100V80A13 13 0 0 1 92 80V100Z', '#ffd95a') +
                  '<g clip-path="url(#~hs)">' +
                  prop(
                    'kid',
                    79,
                    100,
                    line('M75 86V78M81 86V78', '#e9bb91', 3) +
                      dot(75, 76.6, 2.4, '#3a3a3a') +
                      dot(81, 76.6, 2.4, '#3a3a3a') +
                      shape('M70 102V90A8 7 0 0 1 86 90V102Z', '#e9bb91') +
                      line('M75.6 91.6q2.4 2.6 4.8 0', '#c96a52', 1.8)
                  ) +
                  '</g>' +
                  part(
                    'gate',
                    66,
                    90,
                    shape('M66 100V80A13 13 0 0 1 92 80V100Z', '#2f8f7a') +
                      line('M75 70V100M83.4 70V100', '#226b5b', 1.4) +
                      dot(88, 88, 1.9, '#ffd34d')
                  )
              ) +
              prop(
                'roof',
                78,
                34,
                shape(
                  'M28 36C40 32 62 10 78-4 94 10 116 32 128 36 124 42 118 43 114 41 92 34 64 34 42 41 38 43 32 42 28 36Z',
                  '#d8503f'
                ) +
                  shape('M78-4C94 10 116 32 128 36 124 42 118 43 114 41 106 38.6 98 37 90 36.2Z', '#b23a2f') +
                  line('M52 27C68 22 88 22 104 27M64 14C73 11 83 11 92 14', '#f08a72', 2)
              ),
          ],
        ];
      },
    },
  ],

  snake: [
    {
      // ties itself in a knot, and has to think about it
      name: 'knot',
      ms: 3800,
      parts: {
        all: [
          [0, 'none', 1],
          [0.08, 'rotate(8deg) scale(.95,1.06)', 1],
          [0.15, 'rotate(-10deg) scale(1.06,.94)', 1],
          [0.21, 'scale(.7)', 1],
          [0.22, 'scale(.7)', 0],
          [0.82, 'scale(.7)', 0],
          [0.83, 'scale(.8)', 1],
          [0.89, 'scale(.94,1.12)', 1],
          [0.95, 'scale(1.06,.95)', 1],
          [1, 'none', 1],
        ],
        knot: [
          [0, 'scale(.7)', 0],
          [0.21, 'scale(.7)', 0],
          [0.22, 'scale(.75)', 1],
          [0.28, 'scale(1.08,.96)', 1],
          [0.33, 'none', 1],
          [0.42, 'rotate(7deg)', 1],
          [0.52, 'rotate(-7deg)', 1],
          [0.62, 'rotate(6deg)', 1],
          [0.68, 'none', 1],
          [0.74, 'scale(1.06,.94)', 1],
          [0.8, 'scale(.8)', 1],
          [0.83, 'scale(.7)', 0],
          [1, 'scale(.7)', 0],
        ],
        look: rock(2, 10, 0.32, 0.72),
        d1: shown(
          along(
            (u) => `translate(${n2(20 * Math.cos(u * 19))}px,${n2(5 * Math.sin(u * 19))}px)`,
            0.36,
            0.72,
            20
          )
        ),
        d2: shown(
          along(
            (u) => `translate(${n2(20 * Math.cos(u * 19 + 3.14))}px,${n2(5 * Math.sin(u * 19 + 3.14))}px)`,
            0.36,
            0.72,
            20
          )
        ),
      },
      /** The knot, with its head looking out of it, and two sparkles. */
      props: () => [
        [
          'over',
          prop(
            'knot',
            64,
            121,
            snakeAlong('M112 112C84 118 30 104 32 74 33 52 58 50 65 68 74 92 84 110 40 108') +
              snakeAlong('M60 78C66 52 96 46 100 72 102 90 84 100 66 96C50 92 48 66 40 44') +
              part('look', 40, 44, snakeHead(36, 34, 12))
          ) +
            sparkle('d1', 34, 10, 7) +
            sparkle('d2', 34, 10, 7),
        ],
      ],
    },
    {
      // keeps a hoop going round its middle
      name: 'hoop',
      ms: 4400,
      parts: (() => {
        const hoop = [
          [0, 'translateY(-96px)', 0],
          [0.05, 'translateY(-90px)', 1],
          [0.16, 'none', 1],
          ...along(
            (u) => {
              const w = u * Math.PI * 16;
              return [
                `translate(${n2(8 * Math.sin(w))}px,${n2(2 * Math.cos(w) - 2)}px) rotate(${n2(6 * Math.sin(w + 0.6))}deg)`,
                1,
              ];
            },
            0.17,
            0.82,
            64
          ),
          [0.9, 'translateY(46px) scale(1.15,1)', 1],
          [0.96, 'translateY(46px) scale(1.15,1)', 0],
          [1, 'translateY(-96px)', 0],
        ];
        return {
          hoopA: hoop,
          hoopB: hoop,
          head: rock(8, -7, 0.17, 0.82),
          all: shuffleX(8, 4, 0.17, 0.82),
          tail: rock(8, 9, 0.17, 0.82),
          eyes: shut(0.4, 0.62),
        };
      })(),
      /** The hoop in two halves, one behind it and one in front. */
      props: () => {
        /** Half of the hoop: `far` is the half behind the snake. */
        const half = (name, far) => {
          const d = `M8 68A46 12 0 0 ${far ? 1 : 0} 100 68`;
          return prop(
            name,
            54,
            68,
            line(d, '#ff5a9a', 6) +
              line(d, '#ffe27a', 6, 'stroke-dasharray="9 15" style="stroke-linecap:butt"')
          );
        };
        return [
          ['back', half('hoopB', true)],
          ['front', half('hoopA', false)],
        ];
      },
    },
    {
      // spells a word, a letter at a time. (WOW, as it's the same from both sides:
      // half the time the snake is facing the other way)
      name: 'letters',
      ms: 5800,
      parts: (() => {
        /** One letter, from `a` to `b`: it twists into shape and out of it. */
        const letter = (a, b) => [
          [0, 'scale(.5)', 0],
          [a, 'scale(.5) rotate(-14deg)', 0],
          [a + 0.012, 'scale(.6) rotate(-12deg)', 1],
          [a + 0.05, 'scale(1.1) rotate(4deg)', 1],
          [a + 0.08, 'scale(1) rotate(0deg)', 1],
          [b - 0.04, 'scale(1.03) rotate(0deg)', 1],
          [b - 0.002, 'scale(.6) rotate(12deg)', 1],
          [b + 0.01, 'scale(.5) rotate(14deg)', 0],
          [1, 'scale(.5)', 0],
        ];
        return {
          all: away(0.08, 0.86),
          l1: letter(0.08, 0.33),
          l2: letter(0.335, 0.59),
          l3: letter(0.595, 0.86),
          tw1: burst(0.68, 0.16),
          tw2: burst(0.72, 0.16),
        };
      })(),
      /** The snake as a W, an O and a W, and two sparkles. */
      props: () => {
        const w =
          snakeAlong(
            'M8 34C12 60 18 90 32 108 40 116 48 108 52 92L62 62 74 94C80 114 92 116 98 102 106 84 110 62 112 44'
          ) + snakeHead(110, 34, 28);
        return [
          [
            'over',
            prop('l1', 64, 76, w) +
              prop(
                'l2',
                64,
                76,
                snakeAlong(
                  'M58 32C24 32 12 58 16 82 20 108 44 118 68 116 98 113 114 92 112 68 110 50 98 38 86 32'
                ) + snakeHead(80, 28, 14)
              ) +
              prop('l3', 64, 76, w) +
              sparkle('tw1', -4, 20, 13) +
              sparkle('tw2', 132, 66, 12, '#7fd6ff'),
          ],
        ];
      },
    },
  ],

  dragon: [
    {
      // cooks a marshmallow just right
      name: 'marshmallow',
      ms: 5000,
      parts: {
        treat: [
          [0, 'translate(20px,30px) rotate(-30deg)', 0],
          [0.08, 'none', 1],
          [0.2, 'none', 1],
          [0.3, 'translateY(-3px)', 1],
          [0.4, 'translateY(2px)', 1],
          [0.5, 'none', 1],
          [0.62, 'translate(12px,4px) rotate(14deg)', 1],
          [0.7, 'translate(34px,6px) rotate(20deg)', 1],
          [0.86, 'translate(34px,6px) rotate(20deg)', 1],
          [0.94, 'translate(20px,30px) rotate(-10deg)', 0],
          [1, 'none', 0],
        ],
        puffy: [
          [0, 'none'],
          [0.2, 'none'],
          [0.46, 'scale(1.22)'],
          [0.7, 'scale(1.15)'],
          [0.74, 'scale(.8)'],
          [0.78, 'scale(.4)'],
          [0.8, 'scale(0)'],
          [1, 'scale(0)'],
        ],
        toast: [
          [0, 'none', 0],
          [0.24, 'none', 0],
          [0.48, 'none', 1],
          [1, 'none', 1],
        ],
        fire: [
          [0, 'scale(.1)', 0],
          [0.18, 'scale(.1)', 0],
          [0.23, 'scale(.8,.7)', 1],
          [0.28, 'scale(.7,.85)', 1],
          [0.33, 'scale(.85,.7)', 1],
          [0.38, 'scale(.7,.85)', 1],
          [0.43, 'scale(.8,.7)', 1],
          [0.48, 'scale(.3)', 0],
          [1, 'scale(.1)', 0],
        ],
        head: [
          [0, 'none'],
          [0.14, 'translate(4px,-1px) rotate(8deg)'],
          [0.22, 'translateX(-3px)'],
          [0.46, 'translateX(-3px)'],
          [0.56, 'none'],
          [0.7, 'translate(-2px,1px) rotate(-4deg)'],
          [0.76, 'rotate(3deg)'],
          [0.82, 'rotate(-2deg)'],
          [0.88, 'rotate(3deg)'],
          [1, 'none'],
        ],
        claw: hold('rotate(-6deg)', 0.02, 0.92, 0.08),
        eyes: shut(0.76, 0.96),
        tail: rock(3, 8, 0.6, 1),
      },
      /** The marshmallow on its stick, white, and toasted over that. */
      props: () => [
        [
          'over',
          prop(
            'treat',
            8,
            74,
            line('M10 78L-24 46', '#8a5a2c', 3) +
              part(
                'puffy',
                -26,
                43,
                put(
                  -26,
                  43,
                  -44,
                  1,
                  box(-9, -8, 18, 16, 5, '#ffffff', 'stroke="#d5cfc4" stroke-width="1.4"') +
                    prop(
                      'toast',
                      0,
                      0,
                      box(-9, -8, 18, 16, 5, '#e9b566', 'stroke="#a8692a" stroke-width="1.4"') +
                        line('M-5-3H4M-4 3H5', '#a8692a', 2)
                    )
                )
              )
          ),
        ],
      ],
    },
    {
      // smoke rings, and a heart to finish
      name: 'rings',
      ms: 4600,
      parts: {
        ...Object.fromEntries(
          [0.12, 0.28, 0.44, 0.62].map((a, i) => [
            `r${i}`,
            [
              [0, 'scale(.15)', 0],
              [a, 'scale(.15)', 0],
              [a + 0.04, 'translate(-6px,-2px) scale(.4)', 1],
              [a + 0.18, `translate(${-26 - i * 3}px,-18px) scale(.8)`, 1],
              [Math.min(0.99, a + 0.34), `translate(${-40 + i * 4}px,${-46 - i * 4}px) scale(1.25)`, 0],
              [1, 'scale(.15)', 0],
            ],
          ])
        ),
        head: [
          [0, 'none'],
          ...[0.12, 0.28, 0.44, 0.62].flatMap((a) => [
            [a - 0.05, 'translate(3px,0) rotate(12deg)'],
            [a + 0.02, 'translate(-3px,1px) rotate(4deg)'],
          ]),
          [0.8, 'rotate(8deg)'],
          [1, 'none'],
        ],
        eyes: shut(0.7, 0.92),
        whisker: rock(4, 9),
        tail: rock(3, 7),
      },
      /** The smoke rings, the last of them a heart. */
      props: () => [
        [
          'over',
          [0, 1, 2]
            .map((i) =>
              prop(
                `r${i}`,
                14,
                32,
                put(
                  14,
                  32,
                  -24,
                  1,
                  oval(0, 0, 13, 17, 'none', 'stroke="#8d97ab" stroke-width="8"') +
                    oval(0, 0, 13, 17, 'none', 'stroke="#dbe1ec" stroke-width="5"')
                )
              )
            )
            .join('') +
            prop(
              'r3',
              14,
              32,
              shape(
                heartPath(14, 32, 17),
                'none',
                'stroke="#d0607f" stroke-width="8" stroke-linejoin="round"'
              ) +
                shape(
                  heartPath(14, 32, 17),
                  'none',
                  'stroke="#ffc2d2" stroke-width="5" stroke-linejoin="round"'
                )
            ),
        ],
      ],
    },
    {
      // breathes fireworks
      name: 'fireworks',
      ms: 6200,
      parts: (() => {
        const shots = [
          [0.14, -26, -48],
          [0.32, 58, -72],
          [0.5, 4, -86],
          [0.68, 104, -50],
        ];
        const out = {};
        shots.forEach(([a, x, y], i) => {
          out[`shot${i}`] = shown(
            along(
              (u) => `translate(${n2((x - 24) * u)}px,${n2((y - 14) * (1 - (1 - u) ** 2))}px)`,
              a,
              a + 0.09,
              6
            ),
            0.005
          );
          out[`boom${i}`] = burst(a + 0.09, 0.2);
        });
        const puff = shots.flatMap(([a]) => [
          [a - 0.04, 'scale(.1)', 0],
          [a, 'scale(.55,.8)', 1],
          [a + 0.06, 'scale(.1)', 0],
        ]);
        return {
          ...out,
          fire: [[0, 'scale(.1)', 0], ...puff, [1, 'scale(.1)', 0]],
          head: [
            [0, 'none'],
            ...shots.flatMap(([a]) => [
              [a - 0.05, 'translate(3px,2px) rotate(22deg)'],
              [a, 'translate(-2px,-2px) rotate(34deg)'],
              [a + 0.08, 'rotate(28deg)'],
            ]),
            [0.9, 'rotate(20deg)'],
            [1, 'none'],
          ],
          all: rock(4, 0.03, 0.08, 0.78, (v) => `scale(${n2(1 - v)},${n2(1 + v)})`),
          tail: rock(5, 9),
          claw: rock(5, 9),
        };
      })(),
      /** The four sparks going up, and the bursts they turn into. */
      props: () => {
        /** One burst, in two colours. */
        const bang = (name, x, y, one, two) =>
          prop(
            name,
            x,
            y,
            rays(x, y, 34, 12, one, 0.45) + rays(x, y, 19, 8, two, 0.2) + dot(x, y, 4, '#ffffff')
          );
        return [
          [
            'over',
            [0, 1, 2, 3]
              .map((i) => prop(`shot${i}`, 24, 14, dot(24, 14, 4, '#ffd34d') + dot(24, 14, 2, '#ffffff')))
              .join('') +
              bang('boom0', -26, -48, '#ff4d6d', '#ffd34d') +
              bang('boom1', 58, -72, '#3fa9ff', '#a8f0ff') +
              bang('boom2', 4, -86, '#ffb02e', '#ff6b3d') +
              bang('boom3', 104, -50, '#a45cff', '#ff8fd0'),
          ],
        ];
      },
    },
  ],

  bat: [
    {
      // wraps its wings round for a hug
      name: 'hug',
      ms: 3600,
      parts: {
        wingA: hold('scale(.34,.86) rotate(-16deg)', 0.02, 0.96, 0.12),
        wingB: hold('scale(.34,.86) rotate(16deg)', 0.02, 0.96, 0.12),
        wrapA: [
          [0, 'scaleX(.1)', 0],
          [0.08, 'scaleX(.1)', 0],
          [0.17, 'scaleX(1.08)', 1],
          [0.22, 'none', 1],
          [0.82, 'none', 1],
          [0.9, 'scaleX(.1)', 0],
          [1, 'scaleX(.1)', 0],
        ],
        wrapB: [
          [0, 'scaleX(.1)', 0],
          [0.11, 'scaleX(.1)', 0],
          [0.2, 'scaleX(1.08)', 1],
          [0.25, 'none', 1],
          [0.8, 'none', 1],
          [0.88, 'scaleX(.1)', 0],
          [1, 'scaleX(.1)', 0],
        ],
        all: rock(3, 0.05, 0.24, 0.8, (v) => `scale(${n2(1 - v)},${n2(1 + v * 0.6)})`),
        eyes: shut(0.26, 0.8),
        h1: float(0.3, 0.68, -14, -34),
        h2: float(0.44, 0.84, 14, -40),
        h3: float(0.56, 0.94, 0, -46),
      },
      /** Its two wings wrapped round its front, and the hearts. */
      props: () => {
        /** A heart to float up. */
        const heart = (name, x, y, r) =>
          prop(
            name,
            x,
            y,
            shape(heartPath(x, y, r), '#ff5a7a', 'stroke="#ffffff" stroke-width="2" stroke-linejoin="round"')
          );
        return [
          [
            'front',
            prop(
              'wrapA',
              44,
              74,
              shape(
                'M46 60C36 66 34 84 42 104 50 108 58 104 60 98 66 104 74 102 76 96 80 84 70 68 46 60Z',
                '#74524a'
              ) + line('M46 61C54 72 58 86 60 98', '#5a3d36', 1.8)
            ) +
              prop(
                'wrapB',
                84,
                74,
                shape(
                  'M82 60C92 66 94 84 86 104 78 108 70 104 68 98 62 104 54 102 52 96 48 84 58 68 82 60Z',
                  '#8a6358'
                ) + line('M82 61C74 72 70 86 68 98M82 61C70 68 58 80 54 97', '#6b4a40', 1.8)
              ),
          ],
          ['over', heart('h1', 34, 34, 8) + heart('h2', 94, 32, 9) + heart('h3', 64, 20, 10)],
        ];
      },
    },
    {
      // throws a star from wing to wing
      name: 'catch',
      ms: 4200,
      parts: {
        ball: shown(
          along(
            (u) => {
              const t = u * 5;
              const back = Math.floor(t) % 2;
              const f = t % 1;
              const x = back ? 104 - 80 * f : 24 + 80 * f;
              return `translate(${n2(u >= 1 ? 104 : x)}px,${n2(32 - 4 * 58 * f * (1 - f))}px) rotate(${n2(u * 900)}deg)`;
            },
            0.08,
            0.8,
            40
          ).concat([[0.84, 'translate(104px,32px) rotate(900deg) scale(.4)', 0]])
        ),
        spark: burst(0.8, 0.18, 1.2),
        wingA: rock(5, 11, 0.06, 0.82),
        wingB: rock(5, 11, 0.06, 0.82),
        all: [
          [0, 'none'],
          ...[0, 1, 2, 3, 4].map((i) => [
            0.15 + i * 0.144,
            `translateX(${i % 2 ? -7 : 7}px) rotate(${i % 2 ? -4 : 4}deg)`,
          ]),
          [0.86, 'translateY(-10px)'],
          [0.93, 'none'],
          [1, 'none'],
        ],
        eyes: rock(2, 1.4, 0.08, 0.8, (v) => `translate(${v}px,-1.4px)`),
      },
      /** The star it throws, and the flash as it catches it. */
      props: () => [
        [
          'over',
          prop(
            'ball',
            0,
            0,
            shape(
              starPath(0, 0, 13, 0.52),
              '#ffd34d',
              'stroke="#e59a12" stroke-width="2" stroke-linejoin="round"'
            )
          ) + prop('spark', 104, 32, rays(104, 32, 20, 8, '#ffd34d', 0.4)),
        ],
      ],
    },
    {
      // turns into a whole cloud of little bats, and back again
      name: 'swarm',
      ms: 6000,
      parts: {
        all: away(0.1, 0.88, 0.03),
        smoke: [
          [0, 'scale(.2)', 0],
          [0.05, 'scale(.2)', 0],
          [0.1, 'scale(1)', 1],
          [0.17, 'scale(1.4)', 0],
          [0.18, 'scale(.2)', 0],
          [0.82, 'scale(.2)', 0],
          [0.88, 'scale(1)', 1],
          [0.96, 'scale(1.4)', 0],
          [1, 'scale(.2)', 0],
        ],
        ...Object.fromEntries(
          Array.from({ length: 9 }, (_, i) => [
            `bat${i}`,
            shown(
              along(
                (u) => {
                  const a = (i / 9) * Math.PI * 2 + u * Math.PI * (i % 2 ? 3 : 2.4);
                  const r = (58 + (i % 3) * 16) * Math.sin(Math.PI * Math.min(1, Math.max(0, u))) ** 0.7;
                  return `translate(${n2(64 + r * Math.cos(a))}px,${n2(58 + r * 0.8 * Math.sin(a))}px) scale(${n2(0.7 + 0.65 * Math.sin(Math.PI * u))})`;
                },
                0.1,
                0.88,
                22
              ),
              0.01
            ),
          ])
        ),
        wee: rock(24, 0.42, 0, 1, (v) => `scaleY(${n2(0.62 + v)})`),
      },
      /** The puff of smoke, and the little bats. */
      props: () => [
        [
          'over',
          Array.from({ length: 9 }, (_, i) => prop(`bat${i}`, 0, 0, littleBat())).join('') +
            prop('smoke', 64, 66, cloud(64, 66, 40, '#e9e6f5', '#b9b2d6')),
        ],
      ],
    },
  ],

  owl: [
    {
      // can't put it down
      name: 'read',
      ms: 5400,
      parts: {
        tome: [
          [0, 'translateY(30px) scale(.4)', 0],
          [0.07, 'translateY(-3px) scale(1)', 1],
          [0.1, 'none', 1],
          [0.92, 'none', 1],
          [0.98, 'translateY(30px) scale(.4)', 0],
          [1, 'none', 0],
        ],
        leaf: [
          [0, 'none', 0],
          ...[0.36, 0.66].flatMap((a) => [
            [a, 'scaleX(1) skewY(0deg)', 0],
            [a + 0.001, 'scaleX(1) skewY(0deg)', 1],
            [a + 0.04, 'scaleX(.1) skewY(-14deg)', 1],
            [a + 0.08, 'scaleX(-1) skewY(0deg)', 1],
            [a + 0.081, 'scaleX(-1) skewY(0deg)', 0],
          ]),
          [1, 'none', 0],
        ],
        pupils: [
          [0, 'none'],
          [0.1, 'translate(-4px,4px)'],
          ...[0.1, 0.18, 0.26, 0.46, 0.54, 0.76, 0.84].flatMap((a) => [
            [a + 0.005, 'translate(-4px,4px)', undefined, 'linear'],
            [a + 0.07, 'translate(4px,4px)'],
          ]),
          [0.95, 'none'],
          [1, 'none'],
        ],
        lids: [
          [0, 'none', 0],
          [0.4, 'none', 0],
          [0.41, 'none', 1],
          [0.43, 'none', 1],
          [0.44, 'none', 0],
          [1, 'none', 0],
        ],
        wingA: hold('rotate(-26deg)', 0, 1, 0.1),
        wingB: hold('rotate(26deg)', 0, 1, 0.1),
        head: [
          [0, 'none'],
          [0.12, 'translateY(2px)'],
          [0.6, 'translateY(2px)'],
          [0.66, 'translateY(-2px) rotate(-5deg)'],
          [0.74, 'translateY(2px)'],
          [0.9, 'translateY(2px)'],
          [1, 'none'],
        ],
      },
      /** The book, and the page that turns. */
      props: () => [
        [
          'front',
          prop(
            'tome',
            64,
            98,
            shape(
              'M24 80C38 76 54 78 64 84 74 78 90 76 104 80V114C90 110 74 112 64 118 54 112 38 110 24 114Z',
              '#b23a4a'
            ) +
              shape('M27 77C40 73 55 75 64 81V114C55 108 40 106 27 110Z', '#fbf3dd') +
              shape('M101 77C88 73 73 75 64 81V114C73 108 88 106 101 110Z', '#efe3c4') +
              line(
                'M33 83C42 81 51 82 58 85M33 90C42 88 51 89 58 92M33 97C42 95 51 96 58 99M95 83C86 81 77 82 70 85M95 90C86 88 77 89 70 92M95 97C86 95 77 96 70 99',
                '#a08e68',
                1.8
              ) +
              line('M64 81V114', '#c9b88e', 1.6) +
              prop(
                'leaf',
                64,
                97,
                shape(
                  'M100 77C88 73 73 75 64 81V114C73 108 88 106 100 110Z',
                  '#fffaf0',
                  'stroke="#d9c9a2" stroke-width="1"'
                )
              )
          ),
        ],
      ],
    },
    {
      // writes a letter, seals it, and off it goes
      name: 'letter',
      ms: 6000,
      parts: {
        paper: [
          [0, 'scale(.2)', 0],
          [0.03, 'scale(.2)', 0],
          [0.08, 'scale(1.08)', 1],
          [0.1, 'none', 1],
          [0.56, 'none', 1],
          [0.61, 'scale(1,.1)', 1],
          [0.615, 'scale(1,.1)', 0],
          [1, 'scale(.2)', 0],
        ],
        w1: smooth([
          [0, 'scaleX(0)'],
          [0.14, 'scaleX(0)'],
          [0.24, 'scaleX(1)'],
          [1, 'scaleX(1)'],
        ]),
        w2: smooth([
          [0, 'scaleX(0)'],
          [0.27, 'scaleX(0)'],
          [0.37, 'scaleX(1)'],
          [1, 'scaleX(1)'],
        ]),
        w3: smooth([
          [0, 'scaleX(0)'],
          [0.4, 'scaleX(0)'],
          [0.48, 'scaleX(1)'],
          [1, 'scaleX(1)'],
        ]),
        quill: [
          [0, 'translate(30px,-10px)', 0],
          [0.12, 'none', 1],
          ...[
            [0.14, 0.24, 0, 38],
            [0.27, 0.37, 8, 38],
            [0.4, 0.48, 16, 26],
          ].flatMap(([a, b, y, far]) =>
            along(
              (u) => [
                `translate(${n2(far * u)}px,${n2(y + (u * 8 - Math.floor(u * 8) > 0.45 ? -1.6 : 1))}px) rotate(${n2(5 * Math.sin(u * 24))}deg)`,
                1,
              ],
              a,
              b,
              14
            )
          ),
          [0.55, 'translate(40px,-6px)', 0],
          [1, 'none', 0],
        ],
        post: [
          [0, 'scale(1,.1)', 0],
          [0.61, 'scale(1,.1)', 0],
          [0.612, 'scale(1,.1)', 1],
          [0.66, 'scale(1.06)', 1],
          [0.69, 'none', 1],
          [0.75, 'translateY(3px) scale(1.04,.94)', 1],
          [0.82, 'translate(-20px,-40px) rotate(-10deg)', 1],
          [0.92, 'translate(-60px,-104px) rotate(-16deg) scale(.7)', 0],
          [1, 'scale(1,.1)', 0],
        ],
        seal: popUp(0.66, 0.99),
        wingB: [
          [0, 'none'],
          [0.12, 'rotate(28deg)'],
          [0.24, 'rotate(18deg)'],
          [0.27, 'rotate(28deg)'],
          [0.37, 'rotate(18deg)'],
          [0.4, 'rotate(28deg)'],
          [0.5, 'rotate(20deg)'],
          [0.74, 'none'],
          [0.82, 'rotate(-60deg)'],
          [0.88, 'rotate(-40deg)'],
          [0.94, 'rotate(-60deg)'],
          [1, 'none'],
        ],
        wingA: hold('rotate(-24deg)', 0.02, 0.74, 0.08),
        pupils: [
          [0, 'none'],
          [0.14, 'translate(-3px,4px)'],
          [0.24, 'translate(4px,4px)'],
          [0.27, 'translate(-3px,4px)'],
          [0.37, 'translate(4px,4px)'],
          [0.4, 'translate(-3px,4px)'],
          [0.5, 'translate(3px,4px)'],
          [0.74, 'translate(0,4px)'],
          [0.86, 'translate(-4px,-4px)'],
          [1, 'none'],
        ],
        head: hold('translateY(-2px) rotate(6deg)', 0.76, 1, 0.08),
      },
      /** The paper, the envelope, its seal and the pen. */
      props: () => [
        [
          'front',
          prop(
            'paper',
            64,
            96,
            box(38, 76, 52, 40, 2.4, '#fbf3dd', 'stroke="#d9c9a2" stroke-width="1.4"') +
              ['w1', 'w2', 'w3']
                .map((n, i) =>
                  part(
                    n,
                    45,
                    86 + i * 9,
                    line(
                      `M45 ${86 + i * 9}q2.4-3 4.8 0t4.8 0 4.8 0 4.8 0 4.8 0${i < 2 ? ' 4.8 0 4.8 0 4.8 0' : ''}`,
                      '#3b4a78',
                      1.8
                    )
                  )
                )
                .join('')
          ) +
            prop(
              'post',
              64,
              96,
              box(38, 80, 52, 34, 2.6, '#fff8e8', 'stroke="#cdbb92" stroke-width="1.6"') +
                line('M39 82L64 101 89 82M39 113L57 97M89 113L71 97', '#cdbb92', 1.8) +
                prop('seal', 64, 99, shape(heartPath(64, 99, 7), '#e4483f'))
            ) +
            prop(
              'quill',
              45,
              86,
              line('M45 86L52 74', '#6b5430', 1.8) +
                shape(
                  'M50 78C50 62 60 48 76 42 78 58 70 74 53 79Z',
                  '#ffffff',
                  'stroke="#b9c3d6" stroke-width="1.2"'
                ) +
                line('M51 78C56 66 64 54 74 45', '#b9c3d6', 1.4)
            ),
        ],
      ],
    },
    {
      // draws an owl in the stars
      name: 'stars',
      ms: 7000,
      parts: {
        sky: [
          [0, 'scale(.05)', 0],
          [0.04, 'scale(.05)', 0],
          [0.11, 'scale(1.05)', 1],
          [0.14, 'none', 1],
          [0.92, 'none', 1],
          [0.98, 'scale(.05)', 0],
          [1, 'scale(.05)', 0],
        ],
        t1: fade(0.02, 0.97, 0.02),
        t2: fade(0.05, 0.95, 0.02),
        ...Object.fromEntries(
          OWL_STARS.map((_, i) => [
            `s${i}`,
            [
              [0, 'scale(0)', 0],
              [0.15 + i * 0.036, 'scale(0)', 0],
              [0.17 + i * 0.036, 'scale(1.9)', 1],
              [0.2 + i * 0.036, 'none', 1],
              [1, 'none', 1],
            ],
          ])
        ),
        ...Object.fromEntries(OWL_STARS.map((_, i) => [`j${i}`, appear(0.19 + i * 0.036)])),
        glow: [
          [0, 'none', 0],
          [0.54, 'none', 0],
          [0.6, 'none', 1],
          [1, 'none', 1],
        ],
        wink: rock(1, 0.45, 0.76, 0.81, (v) => `scaleY(${n2(1 - Math.abs(v) * 2)})`),
        wingB: [
          [0, 'none'],
          [0.12, 'rotate(-112deg)'],
          ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => [
            0.17 + i * 0.036,
            `rotate(${i % 2 ? -126 : -106}deg)`,
          ]),
          [0.56, 'rotate(-112deg)'],
          [0.64, 'none'],
          [1, 'none'],
        ],
        pupils: [
          [0, 'none'],
          [0.1, 'translate(0,-4px)'],
          [0.3, 'translate(4px,-4px)'],
          [0.5, 'translate(-3px,-4px)'],
          [0.7, 'translate(0,-4px)'],
          [0.92, 'translate(0,-4px)'],
          [1, 'none'],
        ],
        head: rock(1, 5, 0.7, 0.92),
      },
      /**
       * A piece of night sky, joined to its head by two dots like a thought:
       * the stars, the lines between them and the owl's glow.
       */
      props: () => {
        /** A star's place, for a path. */
        const at = ([x, y]) => `${x} ${y}`;
        return [
          [
            'over',
            prop('t1', 86, 6, dot(86, 6, 3.4, '#17203f', 'stroke="#6b7cc0" stroke-width="1.6"')) +
              prop('t2', 80, -3, dot(80, -3, 5, '#17203f', 'stroke="#6b7cc0" stroke-width="1.6"')) +
              prop(
                'sky',
                64,
                0,
                box(20, -92, 88, 86, 26, '#17203f', 'stroke="#6b7cc0" stroke-width="2.4"') +
                  [
                    [31, -32],
                    [98, -82],
                    [97, -26],
                    [33, -80],
                    [64, -84],
                  ]
                    .map(([x, y]) => dot(x, y, 1.1, '#8f9dd6'))
                    .join('') +
                  prop(
                    'glow',
                    64,
                    -42,
                    shape(`M${OWL_STARS.map(at).join('L')}Z`, '#ffe9a0', 'opacity=".34"') +
                      part(
                        'wink',
                        64,
                        -46,
                        dot(55, -46, 5.4, '#ffe9a0') +
                          dot(73, -46, 5.4, '#ffe9a0') +
                          dot(55, -46, 2.6, '#17203f') +
                          dot(73, -46, 2.6, '#17203f')
                      ) +
                      shape('M61-40H67L64-34Z', '#ffb03a')
                  ) +
                  OWL_STARS.map((s, i) =>
                    prop(`j${i}`, 0, 0, line(`M${at(OWL_STARS.at(i - 1))}L${at(s)}`, '#8fa2ea', 1.5))
                  ).join('') +
                  OWL_STARS.map(([x, y], i) =>
                    prop(`s${i}`, x, y, shape(starPath(x, y, 5, 0.42, 4), '#fff6c9'))
                  ).join('')
              ),
          ],
        ];
      },
    },
  ],

  mouse: [
    {
      // cheese on its nose, for as long as it can stand it
      name: 'balance',
      ms: 4200,
      parts: {
        head: [
          [0, 'none'],
          [0.1, 'rotate(24deg)'],
          [0.66, 'rotate(24deg)'],
          [0.7, 'rotate(12deg)'],
          [0.74, 'rotate(28deg)'],
          [0.84, 'rotate(22deg)'],
          [0.9, 'none'],
          [1, 'none'],
        ],
        wedge: [
          [0, 'translateY(-90px) rotate(-24deg)', 0],
          [0.06, 'translateY(-80px) rotate(-24deg)', 1],
          [0.17, 'rotate(-24deg)', 1],
          [0.2, 'translateY(-7px) rotate(-22deg)', 1],
          [0.24, 'rotate(-24deg)', 1],
          [0.32, 'rotate(-36deg)', 1],
          [0.42, 'rotate(-13deg)', 1],
          [0.52, 'rotate(-34deg)', 1],
          [0.6, 'rotate(-20deg)', 1],
          [0.68, 'rotate(-24deg)', 1],
          [0.76, 'translate(6px,-54px) rotate(-200deg)', 1],
          [0.84, 'translate(4px,12px) rotate(-384deg) scale(.7)', 1],
          [0.89, 'translate(8px,16px) rotate(-384deg) scale(.1)', 0],
          [1, 'none', 0],
        ],
        mouth: bob(4, 1.6, 0.84, 0.99),
        eyes: oneThenOther(
          rock(2, 1.6, 0.24, 0.66, (v) => `translate(${v}px,-1.6px)`),
          shut(0.86, 0.98)
        ),
        all: rock(3, 3, 0.24, 0.68),
        tail: rock(5, 12, 0.2, 0.7),
      },
      /** The cheese. */
      props: () => [
        [
          'head',
          prop(
            'wedge',
            24,
            58,
            shape('M8 47L30 34 42 45V57H8Z', '#ffc83d') +
              shape('M8 47L30 34 42 45Z', '#ffe08a') +
              dot(17, 52.4, 2.4, '#e09a12') +
              dot(32, 51.4, 3, '#e09a12') +
              dot(29, 41, 1.8, '#e09a12')
          ),
        ],
      ],
    },
    {
      // a tune on a very small guitar
      name: 'guitar',
      ms: 5000,
      parts: {
        axe: [
          [0, 'translateY(24px) scale(.3)', 0],
          [0.06, 'translateY(-3px) scale(1.05)', 1],
          [0.09, 'none', 1],
          ...[0.2, 0.36, 0.52, 0.68].flatMap((a) => [
            [a, 'rotate(5deg)', 1],
            [a + 0.08, 'rotate(-4deg)', 1],
          ]),
          [0.9, 'none', 1],
          [0.97, 'translateY(24px) scale(.3)', 0],
          [1, 'none', 0],
        ],
        strum: bob(11, 5, 0.1, 0.88),
        legs: hold('translateY(-6px) scale(.8,.1)', 0.01, 0.97, 0.05),
        head: rock(6, 7, 0.1, 0.9),
        eyes: shut(0.16, 0.84),
        all: hold('translate(-2px,-3px) rotate(9deg)', 0, 1, 0.08),
        tail: rock(6, 9, 0.1, 0.9),
        earA: rock(6, 6, 0.1, 0.9),
        m1: float(0.14, 0.42, -16, -34),
        m2: float(0.36, 0.64, 8, -44),
        m3: float(0.58, 0.88, -20, -40),
      },
      /** The guitar, with its paws on it, and the notes. */
      props: () => [
        [
          'front',
          prop(
            'axe',
            56,
            88,
            line('M58 86L10 68', '#7a4b22', 5.4) +
              line('M12 69L4 66', '#4e2f14', 8) +
              shape(
                'M46 78C54 72 62 78 66 82 74 78 88 82 87 94 86 106 72 108 64 102 58 106 46 106 43 98 40 90 41 82 46 78Z',
                '#e08a3a'
              ) +
              shape(
                'M46 78C54 72 62 78 66 82 74 78 88 82 87 94 86 106 72 108 64 102 58 106 46 106 43 98 40 90 41 82 46 78Z',
                'none',
                'stroke="#9a561c" stroke-width="2"'
              ) +
              dot(60, 90, 6, '#4e2f14') +
              line('M80 97L10 68M79 99L9 70', '#f7e9cf', 0.9) +
              line('M76 91L72 102', '#4e2f14', 3) +
              // its paws: one on the strings by the head, one strumming
              line('M44 80C38 80 32 77 29 74', '#cfcfcd', 7) +
              dot(28, 73.6, 4.4, '#ffa8a6') +
              part(
                'strum',
                62,
                90,
                line('M76 76C74 82 68 86 63 88', '#dcdcda', 7) + dot(62, 88.4, 4.6, '#ffa8a6')
              )
          ),
        ],
        [
          'over',
          note('m1', 14, 36, '#ffd166') + note('m2', 60, 14, '#7fd6ff') + note('m3', 8, 40, '#ff8fb8'),
        ],
      ],
    },
    {
      // up it jumps, and down it floats
      name: 'umbrella',
      ms: 6000,
      parts: {
        all: [
          [0, 'none'],
          [0.06, 'scale(1.1,.8)'],
          [0.17, 'translate(0,-92px) rotate(0deg) scale(.96,1.05)'],
          [0.22, 'translate(0,-92px) rotate(0deg)'],
          ...along(
            (u) =>
              `translate(${n2(-20 * Math.sin(u * Math.PI * 3.5) * (1 - u * 0.4))}px,${n2(-92 + 92 * u ** 1.15)}px) rotate(${n2(9 * Math.sin(u * Math.PI * 3.5 + 0.9) * (1 - u))}deg)`,
            0.24,
            0.86,
            18
          ).slice(1, -1),
          [0.87, 'none'],
          [0.9, 'scale(1.06,.92)'],
          [0.95, 'none'],
          [1, 'none'],
        ],
        brolly: [
          [0, 'none', 0],
          [0.15, 'none', 0],
          [0.16, 'none', 1],
          [0.93, 'none', 1],
          [0.97, 'none', 0],
          [1, 'none', 0],
        ],
        canopy: [
          [0, 'scale(.16,1.1)'],
          [0.17, 'scale(.16,1.1)'],
          [0.22, 'scale(1.12,.94)'],
          [0.25, 'none'],
          [0.88, 'none'],
          [0.93, 'scale(.16,1.1)'],
          [1, 'scale(.16,1.1)'],
        ],
        legs: rock(5, 10, 0.2, 0.84),
        tail: rock(5, 12, 0.18, 0.86),
        head: hold('rotate(8deg)', 0.18, 0.86),
        whiskers: rock(8, 5, 0.2, 0.84),
      },
      /** The umbrella. */
      props: () => [
        [
          'front',
          prop(
            'brolly',
            26,
            84,
            line('M26 84V-18', '#8a5a2c', 3.2) +
              line('M26 84c0 7 9 7 9 0', '#8a5a2c', 3.2) +
              part(
                'canopy',
                26,
                -4,
                shape(
                  'M-28 0C-28-30 0-40 26-40S80-30 80 0C74-6 66-6 62 0 56-6 48-7 44 0 38-7 14-7 8 0 4-7-4-6-10 0-14-6-22-6-28 0Z',
                  '#e4483f'
                ) +
                  shape('M8 0C8-20 16-36 26-40 36-36 44-20 44 0 38-7 14-7 8 0Z', '#ffd34d') +
                  shape('M62 0C60-20 48-36 26-40 58-40 80-26 80 0 74-6 66-6 62 0Z', '#b93029') +
                  line('M26-40v-6', '#8a5a2c', 3.2)
              ) +
              line('M46 82C38 82 32 80 28 78', '#cfcfcd', 7) +
              dot(26, 77, 4.6, '#ffa8a6')
          ),
        ],
      ],
    },
  ],

  parrot: [
    {
      // fruit, from beak to wing and back
      name: 'juggle',
      ms: 4000,
      parts: {
        j1: juggled(0, 3, [6, 22], [96, 30], 48, 8, 0.07, 0.93),
        j2: juggled(1, 3, [6, 22], [96, 30], 48, 8, 0.07, 0.93),
        j3: juggled(2, 3, [6, 22], [96, 30], 48, 8, 0.07, 0.93),
        head: rock(8, 9, 0.06, 0.94),
        wing: [
          [0, 'none'],
          [0.06, 'rotate(-72deg)'],
          ...[0, 1, 2, 3, 4, 5, 6, 7].flatMap((i) => [
            [0.1 + i * 0.105, 'rotate(-62deg)'],
            [0.14 + i * 0.105, 'rotate(-84deg)'],
          ]),
          [0.94, 'rotate(-70deg)'],
          [1, 'none'],
        ],
        footA: step(6, 4),
        footB: step(6, 4, true),
        tail: rock(6, 5),
      },
      /** The three fruits. */
      props: () => [
        [
          'over',
          prop(
            'j1',
            0,
            0,
            dot(0, 0, 9.5, '#ff9a2a') +
              shape('M0-9C4-14 9-13 10-12 8-8 4-7 0-9Z', '#5fb04a') +
              dot(-3, -3, 2, '#ffc27a')
          ) +
            prop(
              'j2',
              0,
              0,
              shape('M-10-7C-9 5 1 11 11 7 12 5 11 3 9 3 1 4-5-1-7-8-8-10-10-10-10-7Z', '#ffd93b') +
                line('M9 5C1 8-6 2-8-6', '#d9a516', 1.6)
            ) +
            prop(
              'j3',
              0,
              0,
              shape('M0 11C-9 5-11-3-7-7-4-9-2-8 0-7 2-8 4-9 7-7 11-3 9 5 0 11Z', '#ff4d6d') +
                shape('M-7-7C-3-11 3-11 7-7 3-5-3-5-7-7Z', '#5fb04a') +
                [
                  [-4, -2],
                  [3, -1],
                  [0, 4],
                ]
                  .map(([x, y]) => dot(x, y, 1, '#ffe27a'))
                  .join('')
            ),
        ],
      ],
    },
    {
      // says the last word the player found
      name: 'speak',
      ms: 3800,
      says: true,
      parts: {
        bubble: [
          [0, 'scale(.1)', 0],
          [0.12, 'scale(.1)', 0],
          [0.2, 'scale(1.08)', 1],
          [0.24, 'none', 1],
          [0.86, 'none', 1],
          [0.94, 'scale(.1)', 0],
          [1, 'scale(.1)', 0],
        ],
        head: [
          [0, 'none'],
          [0.1, 'rotate(12deg)'],
          [0.18, 'translate(-4px,2px) rotate(-6deg)'],
          [0.28, 'rotate(3deg)'],
          [0.36, 'translate(-4px,2px) rotate(-6deg)'],
          [0.5, 'none'],
          [0.62, 'rotate(10deg)'],
          [0.8, 'rotate(10deg)'],
          [1, 'none'],
        ],
        beak: [
          [0, 'none'],
          [0.14, 'none'],
          [0.18, 'scale(1.14)'],
          [0.28, 'none'],
          [0.36, 'scale(1.14)'],
          [0.5, 'none'],
          [1, 'none'],
        ],
        wing: rock(3, -7, 0.1, 0.6),
        eyes: shut(0.64, 0.78),
      },
      /** The word in a speech bubble. */
      props: (word) => {
        // the bubble grows with the word; a long word gets smaller letters
        const size = Math.min(34, 250 / Math.max(1, word.length));
        const w = Math.max(56, word.length * size * 0.74 + 24);
        const right = 14 + w * 0.46;
        const left = right - w;
        const mid = right - w / 2;
        return [
          [
            'over',
            prop(
              'bubble',
              14,
              22,
              shape(
                `M${n2(right - 15)}-50H${n2(left + 15)}a15 15 0 0 0-15 15v14a15 15 0 0 0 15 15H4L14 14 22-6H${n2(right - 15)}a15 15 0 0 0 15-15v-14a15 15 0 0 0-15-15Z`,
                '#ffffff',
                'stroke="#24304a" stroke-width="2.6" stroke-linejoin="round"'
              ) +
                `<g class="same-way" style="transform-origin:${n2(mid)}px -28px"><text x="${n2(mid)}" y="${n2(-28 + size * 0.36)}" font-size="${n2(size)}" font-weight="800" text-anchor="middle" fill="#24304a">${word}</text></g>`
            ),
          ],
        ];
      },
    },
    {
      // knows where the treasure is
      name: 'treasure',
      ms: 6600,
      parts: {
        chest: [
          [0, 'scale(.1)', 0],
          [0.02, 'scale(.1)', 0],
          [0.08, 'scale(1.08)', 1],
          [0.11, 'none', 1],
          [0.2, 'none', 1],
          [0.215, 'scale(1.04,.95)', 1],
          [0.23, 'none', 1],
          [0.29, 'none', 1],
          [0.305, 'scale(1.04,.95)', 1],
          [0.32, 'none', 1],
          [0.92, 'none', 1],
          [0.98, 'scale(.1)', 0],
          [1, 'scale(.1)', 0],
        ],
        lid: [
          [0, 'none'],
          [0.34, 'none'],
          [0.4, 'rotate(76deg)'],
          [0.43, 'rotate(66deg)'],
          [0.84, 'rotate(66deg)'],
          [0.89, 'none'],
          [1, 'none'],
        ],
        shine: smooth([
          [0, 'none', 0],
          [0.36, 'rotate(0deg)', 0],
          [0.42, 'rotate(8deg)', 1],
          [0.8, 'rotate(60deg)', 1],
          [0.86, 'rotate(68deg)', 0],
          [1, 'none', 0],
        ]),
        ...Object.fromEntries(
          [
            [-40, 92, 0.4],
            [24, 104, 0.43],
            [-18, 120, 0.46],
            [44, 84, 0.49],
            [-52, 76, 0.53],
            [10, 126, 0.56],
            [-30, 104, 0.6],
            [34, 110, 0.63],
          ].map(([x, h, a], i) => [
            `coin${i}`,
            shown(
              along(
                (u) =>
                  `translate(${n2(x * u)}px,${n2(-4 * h * u * (1 - u) + 14 * u)}px) scaleX(${n2(Math.cos(u * 14))})`,
                a,
                a + 0.2,
                14
              ),
              0.01
            ),
          ])
        ),
        head: [
          [0, 'none'],
          [0.14, 'rotate(8deg)'],
          [0.21, 'translate(-6px,10px) rotate(-26deg)'],
          [0.25, 'rotate(2deg)'],
          [0.3, 'translate(-6px,10px) rotate(-26deg)'],
          [0.36, 'rotate(8deg)'],
          ...[0.5, 0.58, 0.66, 0.74].flatMap((a) => [
            [a - 0.04, 'rotate(-9deg)'],
            [a, 'rotate(9deg)'],
          ]),
          [0.86, 'none'],
          [1, 'none'],
        ],
        wing: rock(6, 24, 0.42, 0.82, (v) => `rotate(${v ? -40 - v : 0}deg)`),
        all: bob(4, -9, 0.42, 0.82),
        eyes: shut(0.56, 0.7),
      },
      /** The chest and its lid, the light that comes out of it, and the coins and gems. */
      props: () => {
        /** A gold coin, or a gem of colour `gem`. */
        const coin = (name, gem) =>
          prop(
            name,
            -10,
            92,
            gem
              ? shape(`M-10 84L-2 91-10 101-18 91Z`, gem, 'stroke="#ffffff" stroke-width="1.4"')
              : dot(-10, 92, 7.4, '#ffc62e', 'stroke="#c98a12" stroke-width="1.8"') +
                  line('M-10 88.4V95.6', '#c98a12', 1.8)
          );
        return [
          [
            'over',
            prop(
              'shine',
              -10,
              94,
              Array.from({ length: 9 }, (_, i) => {
                const a = (i / 9) * Math.PI * 2;
                /** A point `r` out, `w` round from the middle of this ray. */
                const p = (w, r) => `${n2(-10 + Math.cos(a + w) * r)} ${n2(94 + Math.sin(a + w) * r)}`;
                return shape(
                  `M${p(-0.05, 14)}L${p(-0.14, 52)}L${p(0.14, 52)}L${p(0.05, 14)}Z`,
                  '#ffe27a',
                  'opacity=".55"'
                );
              }).join('')
            ) +
              [null, '#ff4d6d', null, null, '#3fa9ff', null, '#4fd08a', null]
                .map((g, i) => coin(`coin${i}`, g))
                .join('') +
              prop(
                'chest',
                -10,
                122,
                part(
                  'lid',
                  20,
                  96,
                  shape('M-40 98V94C-40 82-28 78-10 78S20 82 20 94V98Z', '#a5622c') +
                    shape(
                      'M-40 98V94C-40 82-28 78-10 78S20 82 20 94V98H12V92C12 84 4 82-10 82S-32 84-32 92V98Z',
                      '#7a4318'
                    ) +
                    line('M-40 97H20', '#ffc62e', 3)
                ) +
                  oval(-10, 98, 26, 5, '#ffc62e') +
                  box(-40, 98, 60, 25, 2.6, '#a5622c') +
                  box(-40, 98, 8, 25, 2, '#7a4318') +
                  box(12, 98, 8, 25, 2, '#7a4318') +
                  line('M-39 100H19', '#ffc62e', 3) +
                  box(-16, 97, 12, 12, 2, '#ffc62e') +
                  dot(-10, 102, 1.8, '#5c3415') +
                  line('M-10 102v3', '#5c3415', 1.8)
              ),
          ],
        ];
      },
    },
  ],

  otter: [
    {
      // finds something in its shell that isn't lunch
      name: 'pearl',
      ms: 4200,
      parts: {
        clam: popUp(0.03, 0.95),
        lid: [
          [0, 'none'],
          [0.13, 'none'],
          [0.16, 'rotate(5deg)'],
          [0.2, 'rotate(-5deg)'],
          [0.24, 'rotate(4deg)'],
          [0.28, 'none'],
          [0.36, 'scaleY(-.46)'],
          [0.4, 'scaleY(-.38)'],
          [0.82, 'scaleY(-.4)'],
          [0.89, 'none'],
          [1, 'none'],
        ],
        pearl: [
          [0, 'scale(.7)', 0],
          [0.29, 'scale(.7)', 0],
          [0.3, 'scale(.7)', 1],
          [0.42, 'none', 1],
          [0.52, 'translateY(-26px) scale(1.35)', 1],
          [0.6, 'translateY(-23px) scale(1.35)', 1],
          [0.68, 'translateY(-26px) scale(1.35)', 1],
          [0.76, 'translateY(-24px) scale(1.35)', 1],
          [0.84, 'none', 1],
          [0.88, 'scale(.7)', 0],
          [1, 'scale(.7)', 0],
        ],
        glow: smooth([
          [0, 'scale(.3)', 0],
          [0.44, 'scale(.3)', 0],
          [0.54, 'rotate(12deg)', 1],
          [0.76, 'rotate(40deg)', 1],
          [0.82, 'rotate(48deg) scale(.4)', 0],
          [1, 'scale(.3)', 0],
        ]),
        t1: burst(0.5, 0.16),
        t2: burst(0.58, 0.16),
        t3: burst(0.66, 0.16),
        eyes: oneThenOther(hold('scale(1.3)', 0.34, 0.6, 0.04), shut(0.62, 0.84)),
        head: hold('rotate(7deg)', 0.34, 0.9, 0.08),
        footA: rock(4, -10, 0.54, 0.96),
        footB: rock(4, 10, 0.54, 0.96),
        tail: rock(3, 8, 0.5, 0.98),
      },
      /** The shell: its back half, the light, the pearl, its front half, and three sparkles. */
      props: () => [
        [
          'front',
          prop(
            'clam',
            80,
            84,
            put(80, 66, 0, 1.75, scallop('#ffd9cc', '#e59a88')) +
              prop('glow', 80, 42, rays(80, 42, 30, 12, '#ffe27a', 0.62)) +
              prop(
                'pearl',
                80,
                68,
                dot(80, 68, 9, '#fdf6ff', 'stroke="#cdb7e0" stroke-width="1.4"') +
                  shape('M86 61.5A9 9 0 0 1 73.5 74.2C80 75 87 70 86 61.5Z', '#e3d3f2') +
                  dot(76.8, 64.6, 2.7, '#ffffff')
              ) +
              part('lid', 80, 83, put(80, 66, 0, 1.75, scallop('#ff9f8f', '#d9574c')))
          ),
        ],
        [
          'over',
          sparkle('t1', 116, 26, 12) +
            sparkle('t2', 56, 14, 11, '#ffffff') +
            sparkle('t3', 118, 62, 10, '#d9a8ff'),
        ],
      ],
    },
    {
      // up to the top, and down on its back
      name: 'slide',
      floor: 'both',
      ms: 5600,
      parts: (() => {
        /** Where the otter is with its underside at (x, y), turned by `turn` degrees, `size` times as big as usual. */
        const on = ([x, y], turn = 0, size = 0.54) =>
          `translate(${n2(x - 64)}px,${n2(y - 118)}px) rotate(${n2(turn)}deg) scale(${size})`;
        /** A hop from one place to another, from `a` to `b`, that many times as big at the start and the end. */
        const hop = ([x1, y1], [x2, y2], high, s1, s2, a, b) =>
          // (`u` of the way there: up in an arc, and growing or shrinking on the way)
          along(
            (u) =>
              on(
                [x1 + (x2 - x1) * u, y1 + (y2 - y1) * u - 4 * high * u * (1 - u)],
                0,
                n2(s1 + (s2 - s1) * u)
              ),
            a,
            b,
            8
          );
        const top = CHUTE(0);
        const pool = [-16, 119];
        return {
          chute: popUp(0.01, 0.97),
          side: fade(0.27, 0.8, 0.015),
          all: [
            [0, 'none'],
            [0.08, 'none'],
            [0.1, 'scale(1.06,.88)'],
            ...hop([64, 118], [top[0], top[1] - 3], 34, 1, 0.54, 0.12, 0.25),
            [0.29, on([top[0], top[1] - 3], 7)],
            [0.33, on([top[0], top[1] - 3], -5)],
            // (slowly at first, then faster and faster)
            ...along(
              (u) => {
                const v = u ** 1.7;
                const [x, y] = CHUTE(v);
                const [x2, y2] = CHUTE(Math.min(1, v + 0.02));
                const [x1, y1] = CHUTE(Math.max(0, v - 0.02));
                return on([x, y - 3], (-Math.atan2(y2 - y1, x1 - x2) * 180) / Math.PI);
              },
              0.35,
              0.55,
              14
            ),
            [0.585, on([-8, 126], 6)],
            [0.63, on([pool[0], 114], -5)],
            [0.68, on([pool[0], 120], 4)],
            [0.73, on([pool[0], 116], -4)],
            [0.78, on(pool)],
            ...hop(pool, [64, 118], 26, 0.54, 1, 0.8, 0.9),
            [0.94, 'scale(1.1,.86)'],
            [1, 'none'],
          ],
          eyes: oneThenOther(hold('scale(1.35)', 0.26, 0.56, 0.03), shut(0.62, 0.78)),
          footA: rock(6, 11, 0.36, 0.78),
          footB: rock(6, -11, 0.36, 0.78),
          tail: rock(4, 9, 0.36, 0.78),
          splash: burst(0.565, 0.2, 1.15),
          pool: rock(5, 0.07, 0.56, 0.84, (v) => `scale(${n2(1 + v)},${n2(1 - v)})`),
        };
      })(),
      /** The slide with its ladder and pool behind the otter; the slide's near side, the water and the splash in front. */
      props: () => {
        // (25 places along it, joined up)
        const way = Array.from({ length: 25 }, (_, i) =>
          CHUTE(i / 24)
            .map(n2)
            .join(' ')
        );
        /** The slide's own line, `down` lower. */
        const bed = (down) => `<g transform="translate(0 ${down})">`;
        return [
          [
            'under',
            prop(
              'chute',
              64,
              118,
              line('M131 24L137 118M151 24L157 118', '#8c98ad', 3.6) +
                line(
                  'M132.5 42H152.5M133.6 58H153.6M134.7 74H154.7M135.8 90H155.8M137 106H157',
                  '#aab4c6',
                  2.8
                ) +
                line('M97 34L101 118', '#8c98ad', 3.6) +
                box(124, 18, 34, 5.6, 2.6, '#ff8a2a') +
                line('M126 18V2H156V18', '#ff8a2a', 3) +
                line(`M${way.join('L')}`, '#1f6fc0', 19) +
                line(`M${way.join('L')}`, '#6cc3f7', 12) +
                line(`M${way.join('L')}`, '#d8f1ff', 2, 'stroke-dasharray="7 11"') +
                part('pool', -16, 118, oval(-16, 117, 36, 8, '#2f8fe0') + oval(-16, 116, 31, 5.6, '#6cc3f7'))
            ),
          ],
          [
            'over',
            prop(
              'side',
              64,
              118,
              `${bed(8.4)}${line(`M${way.join('L')}`, '#2f8fe0', 4.6)}</g>` +
                part(
                  'pool',
                  -16,
                  118,
                  shape(
                    'M-52 117C-46 112-40 121-30 118-20 114-12 121-2 118 6 114 14 119 20 116 21 122 4 127-16 127S-53 122-52 117Z',
                    '#4fb0f2'
                  ) + line('M-40 120.5c5-2 8-2 12 0M-6 121c5 2 10 1 14-1', '#d8f1ff', 1.8)
                )
            ) +
              prop(
                'splash',
                -14,
                112,
                [
                  [-34, 84, -34],
                  [-22, 70, -16],
                  [-8, 64, 4],
                  [6, 72, 22],
                  [16, 86, 40],
                  [-44, 98, -58],
                ]
                  // (a drop at each place, flying the way it's turned)
                  .map(([x, y, turn]) =>
                    put(
                      x,
                      y,
                      turn,
                      1,
                      shape(
                        'M0-8C4-2 5.5 1 5.5 4A5.5 5.5 0 0 1-5.5 4C-5.5 1-4-2 0-8Z',
                        '#8fd3ff',
                        'stroke="#ffffff" stroke-width="1.2"'
                      )
                    )
                  )
                  .join('')
              ),
          ],
        ];
      },
    },
    {
      // sea otters hold paws while they sleep, so they don't drift apart
      name: 'paws',
      floor: 'both',
      ms: 8200,
      parts: (() => {
        /** Rocking on the water at `x`, small, from `a` to `b`. way: -1 for the one that faces right. */
        const afloat = (x, a, b, way = 1) =>
          along(
            (u) =>
              `translate(${x}px,${n2(-18 - 2.5 * Math.sin(u * Math.PI * 8))}px) rotate(${n2(way * (6 + 2.5 * Math.sin(u * Math.PI * 8 + 0.9)))}deg) scale(${n2(way * 0.6)},.6)`,
            a,
            b,
            24
          );
        // each reaches out to the other with its near arm, holds on, and waves goodbye with it
        const out = 'rotate(-96deg) scale(1,1.34)';
        const arm = [
          [0, 'none'],
          [0.19, 'none'],
          [0.245, out],
          [0.8, out],
          // (the wave: up and down, up and down)
          ...[0.83, 0.855, 0.88, 0.905, 0.93].map((a, i) => [
            a,
            `rotate(${i % 2 ? -76 : -46}deg) scale(1,1.12)`,
          ]),
          [0.965, 'none'],
          [1, 'none'],
        ];
        return {
          sea: [
            [0, 'translateY(16px)', 0],
            [0.02, 'translateY(16px)', 0],
            [0.08, 'none', 1],
            ...[0.2, 0.32, 0.44, 0.56, 0.68, 0.8].map((a, i) => [a, `translateX(${i % 2 ? -7 : 7}px)`, 1]),
            [0.92, 'none', 1],
            [0.97, 'translateY(16px)', 0],
            [1, 'translateY(16px)', 0],
          ],
          all: [[0, 'none'], [0.03, 'none'], ...afloat(34, 0.1, 0.9), [0.97, 'none'], [1, 'none']],
          pal: [
            [0, 'translate(-104px,-16px) rotate(-6deg) scale(-.6,.6)', 0],
            [0.08, 'translate(-104px,-16px) rotate(-6deg) scale(-.6,.6)', 0],
            [0.12, 'translate(-88px,-18px) rotate(-3deg) scale(-.6,.6)', 1],
            [0.21, 'translate(-34px,-18px) rotate(-6deg) scale(-.6,.6)', 1],
            ...afloat(-34, 0.22, 0.8, -1).map(([when, how]) => [when, how, 1, 'linear']),
            [0.92, 'translate(-88px,-18px) rotate(-9deg) scale(-.6,.6)', 1],
            [0.96, 'translate(-104px,-16px) rotate(-6deg) scale(-.6,.6)', 0],
            [1, 'translate(-104px,-16px) rotate(-6deg) scale(-.6,.6)', 0],
          ],
          pawA: arm,
          pawATwo: arm,
          head: hold('rotate(-4deg)', 0.34, 0.77),
          headTwo: hold('rotate(-4deg)', 0.32, 0.79),
          eyes: shut(0.36, 0.74),
          eyesTwo: shut(0.34, 0.76),
          h1: float(0.25, 0.42, -10, -34),
          h2: float(0.29, 0.46, 9, -40),
          h3: float(0.75, 0.92, 0, -38),
          ...snore(0.4, 0.76),
          tail: rock(4, 8, 0.1, 0.95),
          tailTwo: rock(4, -8, 0.1, 0.95),
        };
      })(),
      /** The sea behind and in front, the friend (another otter, a little greyer), and three hearts. */
      props: () => {
        const friend = Object.entries(FRIEND).reduce(
          (svg, [from, to]) => svg.replaceAll(from, to),
          ART.otter.svg.replace(/class="p-(\w+)"/g, 'class="p-$1Two"')
        );
        const wave =
          'M-56 119C-48 111-36 111-26 116-14 122 0 112 12 116 26 121 40 112 52 116 66 121 80 112 92 116 106 121 120 112 132 116 146 121 162 111 176 116 188 120 188 134 174 134H-44C-58 134-62 126-56 119Z';
        return [
          ['under', prop('sea', 64, 124, `<g transform="translate(9 -20)">${shape(wave, '#2f8fe0')}</g>`)],
          [
            'over',
            prop('pal', 64, 118, friend) +
              prop(
                'sea',
                64,
                124,
                `<g transform="translate(0 -15)">${shape(wave, '#4fb0f2')}${line('M-34 121c6-4 12-4 18-1M30 122c8 3 14 1 22-2M112 122c7-4 13-4 20-1', '#d8f1ff', 2)}</g>`
              ) +
              [
                ['h1', 60],
                ['h2', 68],
                ['h3', 64],
              ]
                // (three hearts, each with a move of its own)
                .map(([name, x]) =>
                  prop(
                    name,
                    x,
                    42,
                    shape(
                      heartPath(x, 42, 8),
                      '#ff5a7a',
                      'stroke="#ffffff" stroke-width="2.2" stroke-linejoin="round"'
                    )
                  )
                )
                .join(''),
          ],
        ];
      },
    },
  ],

  skunk: [
    {
      // three puffs of its favourite perfume, to be on the safe side
      name: 'perfume',
      floor: 'front',
      ms: 4400,
      parts: {
        bottle: popUp(0.02, 0.9),
        ...Object.fromEntries(
          // (three puffs of it, one after another, each drifting off)
          [0.2, 0.34, 0.48].map((a, i) => [
            `m${i}`,
            [
              [0, 'scale(.15)', 0],
              [a, 'scale(.15)', 0],
              [a + 0.03, 'translateX(6px) scale(.5)', 1],
              [a + 0.13, `translate(${34 + i * 10}px,${4 - i * 9}px) scale(1.5)`, 0.85],
              [a + 0.26, `translate(${62 + i * 12}px,${-6 - i * 16}px) scale(2.1)`, 0],
              [1, 'scale(.15)', 0],
            ],
          ])
        ),
        bulb: [
          [0, 'none'],
          // (squeezed for each puff)
          ...[0.2, 0.34, 0.48].flatMap((a) => [
            [a - 0.03, 'none'],
            [a, 'scale(.72,.86)'],
            [a + 0.04, 'none'],
          ]),
          [1, 'none'],
        ],
        eyes: shut(0.22, 0.7),
        head: [
          [0, 'none'],
          [0.18, 'none'],
          [0.24, 'rotate(9deg)'],
          [0.6, 'rotate(11deg)'],
          [0.72, 'none'],
          [1, 'none'],
        ],
        nose: bob(5, 1.3, 0.28, 0.66),
        tail: rock(4, 13, 0.36, 0.98),
        h1: float(0.5, 0.8, 8, -30),
        h2: float(0.6, 0.9, -6, -34),
        h3: float(0.68, 0.98, 12, -28),
        all: [
          [0, 'none'],
          [0.74, 'none'],
          [0.78, 'scale(1.05,.92)'],
          [0.85, 'translateY(-12px) scale(.98,1.03)'],
          [0.92, 'scale(1.05,.93)'],
          [1, 'none'],
        ],
      },
      /** The bottle with its rubber bulb, three clouds of perfume, and three hearts. */
      props: () => [
        [
          'over',
          prop(
            'bottle',
            -18,
            122,
            shape(
              'M-34 100C-34 90-28 86-21 86H-15C-8 86-2 90-2 100V113C-2 119-6 122-12 122H-24C-30 122-34 119-34 113Z',
              '#e4d0ff',
              'stroke="#8e5bc4" stroke-width="2"'
            ) +
              shape(
                'M-32.8 101C-26 98-14 104-3.2 100V113C-3.2 118-7 120.8-12 120.8H-24C-29 120.8-32.8 118-32.8 113Z',
                '#b48cff'
              ) +
              shape(heartPath(-18, 109, 5), '#ffffff') +
              line('M-29.5 97V106', '#ffffff', 2, 'opacity=".8"') +
              box(-24, 78, 12, 8.6, 2, '#ffcf4a') +
              line('M-18 75H-6', '#e09a12', 5) +
              part(
                'bulb',
                -30,
                75,
                line('M-20 75C-26 75-28 74-31 75', '#8e5bc4', 2.8) +
                  oval(-38, 75, 8.6, 7, '#ff8fb8') +
                  oval(-40.5, 72.5, 2.6, 1.8, '#ffd0e2')
              )
          ) +
            [0, 1, 2].map((i) => prop(`m${i}`, 0, 74, cloud(0, 74, 10, '#ffe0ef', '#ffb9d8'))).join('') +
            [
              ['h1', 60, 40, '#ff8fb8'],
              ['h2', 40, 62, '#ff5a7a'],
              ['h3', 84, 26, '#b48cff'],
            ]
              // (three hearts, each with a move of its own)
              .map(([name, x, y, colour]) =>
                prop(
                  name,
                  x,
                  y,
                  shape(
                    heartPath(x, y, 7),
                    colour,
                    'stroke="#ffffff" stroke-width="2" stroke-linejoin="round"'
                  )
                )
              )
              .join(''),
        ],
      ],
    },
    {
      // walks on its front paws, as spotted skunks can
      name: 'handstand',
      ms: 4200,
      parts: {
        all: [
          [0, 'none'],
          [0.07, 'scale(1.05,.9)'],
          [0.17, tipped(45, 121, 122, -70, 0, -9)],
          [0.22, tipped(45, 121, 122, -58, 0, -8)],
          ...along(
            (u) =>
              tipped(45, 121, 122, -62 + 4 * Math.sin(u * Math.PI * 8), -20 * Math.sin(u * Math.PI * 2), -8),
            0.26,
            0.78,
            18
          ),
          [0.82, tipped(45, 121, 122, -52, 0, -7)],
          [0.89, 'scale(1.09,.86)'],
          [0.94, 'scale(.97,1.04)'],
          [1, 'none'],
        ],
        // (its head stays the right way up)
        head: [
          [0, 'none'],
          [0.07, 'none'],
          [0.18, 'rotate(56deg)'],
          [0.82, 'rotate(54deg)'],
          [0.9, 'none'],
          [1, 'none'],
        ],
        legA: rock(8, 9, 0.24, 0.8),
        legB: rock(8, -9, 0.24, 0.8),
        legC: [
          [0, 'none'],
          [0.12, 'none'],
          ...[0.2, 0.32, 0.44, 0.56, 0.68, 0.8].map((a, i) => [a, `rotate(${i % 2 ? -46 : -20}deg)`]),
          [0.9, 'none'],
          [1, 'none'],
        ],
        tail: [
          [0, 'none'],
          [0.18, 'rotate(20deg)'],
          ...[0.3, 0.42, 0.54, 0.66, 0.78].map((a, i) => [a, `rotate(${i % 2 ? 26 : 10}deg)`]),
          [0.9, 'rotate(-8deg)'],
          [1, 'none'],
        ],
        p1: burst(0.88, 0.12),
        p2: burst(0.9, 0.1),
      },
      /** Two sparkles for the landing. */
      props: () => [['over', sparkle('p1', 2, 70, 11) + sparkle('p2', 124, 66, 12, '#ff8fc0')]],
    },
    {
      // is it a bird? No, birds smell better
      name: 'hero',
      ms: 6400,
      /** All of its parts, while it's in the air and before and after. */
      parts: (() => {
        const [from, to] = [0.24, 0.72]; // when it's in the air
        return {
          cape: rock(12, 6, 0.06, 0.96, (v) => `skewY(${v}deg) scaleX(${n2(1 + Math.abs(v) * 0.008)})`),
          suit: popUp(0.03, 0.97),
          jet: [
            [0, 'scale(.1)', 0],
            [0.15, 'scale(.1)', 0],
            [0.17, 'scale(.5,.8)', 1],
            [0.19, 'scale(.3)', 1],
            [0.21, 'scale(.8,1)', 1],
            // (it flickers all the way round)
            ...Array.from({ length: 17 }, (_, i) => [
              from + ((to - from) * i) / 17,
              i % 2 ? 'scale(1.15,.92)' : 'scale(.9,1.1)',
              1,
            ]),
            [to, 'scale(.4)', 1],
            [to + 0.02, 'scale(.1)', 0],
            [1, 'scale(.1)', 0],
          ],
          all: [
            [0, 'none'],
            [0.1, 'none'],
            [0.15, 'scale(1.07,.86)'],
            [0.18, 'translateX(-3px) scale(1.03,.93)'],
            [0.21, 'translateX(3px) scale(1.07,.88)'],
            // up, over, and home again
            ...along(
              (u) =>
                `translate(${n2(LOOP(u)[0])}px,${n2(LOOP(u)[1] - 50)}px) scale(${n2(FAR(u))}) rotate(${n2(360 * u)}deg) translateY(50px)`,
              from,
              to,
              24
            ),
            [to + 0.001, 'none'],
            [to + 0.05, 'scale(1.14,.82)'],
            [to + 0.1, 'scale(.97,1.05)'],
            [to + 0.15, 'none'],
            [1, 'none'],
          ],
          ...Object.fromEntries(
            // (the clouds it leaves behind: each comes as it passes, and spreads out)
            Array.from({ length: 8 }, (_, i) => {
              const a = from + ((to - from) * (i + 0.7)) / 8;
              return [
                `c${i}`,
                [
                  [0, 'scale(.2)', 0],
                  [a, 'scale(.2)', 0],
                  [a + 0.025, 'scale(1)', 0.95],
                  [a + 0.14, 'scale(1.35)', 0.6],
                  [a + 0.22, 'scale(1.5)', 0],
                  [1, 'scale(.2)', 0],
                ],
              ];
            })
          ),
          tail: oneThenOther(hold('rotate(26deg)', 0.2, to, 0.05), rock(3, 10, to + 0.06, 0.98)),
          head: hold('rotate(8deg)', to + 0.06, 0.98, 0.05),
          legA: hold('rotate(24deg)', 0.22, to, 0.04),
          legB: hold('rotate(24deg)', 0.22, to, 0.04),
          legC: hold('rotate(-30deg)', 0.22, to, 0.04),
          p1: burst(to + 0.05, 0.16),
          p2: burst(to + 0.08, 0.16),
        };
      })(),
      /** The cape and the mask, the jet, the clouds it leaves on its way round, and two sparkles. */
      props: () => {
        const trail = Array.from({ length: 8 }, (_, i) => {
          // where its back end is as it passes: out from its middle, turned as it is there
          const u = (i + 0.4) / 8;
          const w = u * Math.PI * 2;
          const [x, y] = LOOP(u);
          const [back, low] = [34 * FAR(u), 14 * FAR(u)];
          return [
            64 + x + back * Math.cos(w) - low * Math.sin(w),
            72 + y + back * Math.sin(w) + low * Math.cos(w),
            FAR(u),
          ];
        });
        return [
          [
            'under',
            trail
              .map(([x, y, r], i) => prop(`c${i}`, x, y, cloud(x, y, 13 * r, '#cbe78a', '#93c644')))
              .join(''),
          ],
          [
            'back',
            prop(
              'jet',
              82,
              88,
              // (green gas, coming out like the flames of a rocket)
              shape(
                'M76 74C92 64 108 64 124 68 118 72 120 75 128 76 140 78 152 83 164 92 150 91 142 94 138 97 130 95 126 97 128 103 114 110 94 111 76 102Z',
                '#8cc63f',
                'fill-opacity=".92"'
              ) +
                shape(
                  'M76 80C90 74 100 74 110 79 118 81 128 85 138 91 124 91 118 94 112 98 100 102 88 101 76 97Z',
                  '#e6f7b4'
                )
            ),
          ],
          [
            'front',
            prop(
              'suit',
              60,
              80,
              part(
                'cape',
                40,
                80,
                shape(
                  'M39 80C46 68 58 60 74 62 90 64 104 65 124 56 119 66 117 76 110 87 99 84 88 92 76 91 64 90 52 94 44 90Z',
                  '#e4483f'
                ) +
                  shape(
                    'M39 80C42 86 52 86 64 83 82 79 98 80 115 74 113.5 79 112 83 110 87 99 84 88 92 76 91 64 90 52 94 44 90Z',
                    '#b92f28'
                  )
              ) + line('M38.5 80.5C40 86 42 90 46 93', '#ffcf4a', 4)
            ),
          ],
          [
            'head',
            prop(
              'suit',
              24,
              88,
              shape(
                'M10 83C13 77 21 78 24.5 83.5 30 79.5 38 83 39.5 89 38 97 28 98.5 24 92.5 18.5 93.5 11 91 10 83Z',
                '#2f6fe0'
              ) +
                oval(30.6, 90, 3.5, 3.7, '#ffffff') +
                oval(16.8, 84.4, 3, 3.3, '#ffffff') +
                dot(29.8, 90, 1.8, '#141414') +
                dot(16.2, 84.4, 1.6, '#141414')
            ),
          ],
          ['over', sparkle('p1', 0, 54, 13) + sparkle('p2', 126, 40, 13, '#7fd6ff')],
        ];
      },
    },
  ],

  goat: [
    {
      // some goats go stiff and fall over when they're startled. It doesn't hurt them
      name: 'faint',
      ms: 5200,
      parts: {
        boo: popUp(0.03, 0.2),
        all: [
          [0, 'none'],
          [0.05, 'none'],
          [0.09, 'translateY(-15px) scale(.97,1.05)'],
          [0.13, 'none'],
          [0.21, 'none'],
          // (over it goes, stiff as a board)
          [0.27, 'translate(-6px,-3px) rotate(8deg)'],
          [0.31, 'translate(-6px,-2px) rotate(5deg)'],
          [0.41, 'translate(-50px,-46px) rotate(90deg)'],
          [0.45, 'translate(-50px,-52px) rotate(84deg)'],
          [0.49, 'translate(-50px,-46px) rotate(90deg)'],
          [0.76, 'translate(-50px,-46px) rotate(90deg)'],
          [0.8, 'translate(-46px,-44px) rotate(78deg)'],
          [0.89, 'scale(1.03,.93)'],
          [0.94, 'none'],
          [1, 'none'],
        ],
        eyes: [
          [0, 'none', 1],
          [0.05, 'none', 1],
          [0.08, 'scale(1.4)', 1],
          [0.4, 'scale(1.4)', 1],
          [0.41, 'scale(1.4)', 0],
          [0.79, 'none', 0],
          [0.8, 'none', 1],
          [1, 'none', 1],
        ],
        out: fade(0.4, 0.8, 0.01),
        legA: hold('rotate(16deg)', 0.08, 0.86, 0.03),
        legB: hold('rotate(5deg)', 0.08, 0.86, 0.03),
        legC: hold('rotate(-16deg)', 0.08, 0.86, 0.03),
        tail: hold('rotate(-16deg)', 0.08, 0.86, 0.03),
        ...Object.fromEntries(
          // (three stars going round its head)
          [0, 1, 2].map((k) => [
            `o${k}`,
            shown(
              along(
                (u) => {
                  // (three times round, on a ring seen from the side: the near half of it is bigger)
                  const w = (u * 3 + k / 3) * Math.PI * 2;
                  return `translate(${n2(96 + 30 * Math.cos(w))}px,${n2(27 + 9 * Math.sin(w))}px) scale(${n2(1 + 0.25 * Math.sin(w))})`;
                },
                0.45,
                0.76,
                30
              )
            ),
          ])
        ),
        head: rock(4, 7, 0.88, 0.99),
        beard: rock(4, 9, 0.88, 0.99),
      },
      /** What startled it, its eye when it's out, and the stars it sees. */
      props: () => [
        [
          'over',
          prop(
            'boo',
            64,
            -14,
            shape(
              starPath(64, -16, 21, 0.62, 10),
              '#ffd34d',
              'stroke="#e58a12" stroke-width="2" stroke-linejoin="round"'
            ) +
              line('M64-26V-15', '#24304a', 5) +
              dot(64, -7, 2.8, '#24304a')
          ) +
            [0, 1, 2]
              // (a star each)
              .map((k) =>
                prop(
                  `o${k}`,
                  0,
                  0,
                  shape(
                    starPath(0, 0, 7.5, 0.48),
                    '#ffd34d',
                    'stroke="#e58a12" stroke-width="1.4" stroke-linejoin="round"'
                  )
                )
              )
              .join(''),
        ],
        ['head', prop('out', 51.7, 47.6, line('M47 43L56.4 52.2M56.4 43L47 52.2', '#2e2e2e', 3.2))],
      ],
    },
    {
      // eats the last word the player found, a letter at a time, and something disagrees with it
      name: 'words',
      ms: 6000,
      says: true,
      parts: {
        strip: [
          [0, 'translateX(-14px)', 0],
          [0.03, 'translateX(-14px)', 0],
          [0.09, 'none', 1],
          [0.17, 'none', 1],
          // (eight bites: it moves on into the goat's mouth, and waits)
          ...[0, 1, 2, 3, 4, 5, 6, 7].flatMap((i) => [
            [0.2 + i * 0.07, `translateX(${14.5 * (i + 1)}px)`, 1],
            [0.24 + i * 0.07, `translateX(${14.5 * (i + 1)}px)`, 1],
          ]),
          [0.76, 'translateX(118px)', 0],
          [1, 'translateX(118px)', 0],
        ],
        crumb: [
          [0, 'none', 0],
          // (some crumbs fall at every bite)
          ...[0, 1, 2, 3, 4, 5, 6].flatMap((i) => [
            [0.195 + i * 0.07, 'scale(.4)', 0],
            [0.205 + i * 0.07, 'scale(.6)', 1],
            [0.258 + i * 0.07, 'translateY(9px) scale(1.2)', 0],
          ]),
          [1, 'none', 0],
        ],
        mouth: shuffleX(8, 2.2, 0.18, 0.8),
        beard: rock(8, 8, 0.18, 0.8),
        head: [
          [0, 'none'],
          [0.14, 'rotate(-3deg)'],
          // (a nod to every bite)
          ...[0, 1, 2, 3, 4, 5, 6, 7].flatMap((i) => [
            [0.19 + i * 0.07, 'rotate(-5deg)'],
            [0.225 + i * 0.07, 'rotate(1deg)'],
          ]),
          [0.8, 'none'],
          [0.84, 'rotate(13deg)'],
          [0.87, 'rotate(-7deg)'],
          [0.93, 'none'],
          [1, 'none'],
        ],
        eyes: oneThenOther(shut(0.5, 0.78), hold('scale(1.35)', 0.8, 0.96, 0.03)),
        all: [
          [0, 'none'],
          [0.8, 'none'],
          [0.84, 'scale(.95,1.06)'],
          [0.87, 'translateX(5px) scale(1.06,.94)'],
          [0.93, 'none'],
          [1, 'none'],
        ],
        earA: rock(6, 7, 0.2, 0.76),
        // (one letter comes back up)
        hic: [
          [0, 'scale(.2)', 0],
          [0.85, 'scale(.2)', 0],
          [0.865, 'translate(-4px,-3px) scale(.6)', 1, 'linear'],
          [0.9, 'translate(-24px,-22px) rotate(-90deg)', 1, 'linear'],
          [0.94, 'translate(-44px,-10px) rotate(-200deg)', 1, 'linear'],
          [0.98, 'translate(-58px,38px) rotate(-320deg)', 0],
          [1, 'scale(.2)', 0],
        ],
      },
      /** The word on a row of tiles, which go out of sight at the goat's mouth, crumbs, and the letter that comes back. */
      props: (word) => {
        const letters = [...word];
        const size = Math.min(26, 112 / Math.max(1, letters.length));
        const [right, y] = [20, 57];
        const mid = right - (letters.length * size) / 2;
        /** A tile with a letter on it, its middle at (x, y), `r` across. */
        const tile = (letter, x, r = size) =>
          box(
            x - r / 2 + 0.6,
            y - r / 2,
            r - 1.2,
            r,
            r * 0.2,
            '#fff6df',
            'stroke="#24304a" stroke-width="1.6"'
          ) +
          `<text x="${n2(x)}" y="${n2(y + r * 0.27)}" font-size="${n2(r * 0.76)}" font-weight="800" text-anchor="middle" fill="#24304a">${letter}</text>`;
        return [
          [
            'over',
            `<defs><clipPath id="~e1"><path d="M-160 0H23V128H-160Z"/></clipPath></defs><g clip-path="url(#~e1)">` +
              prop(
                'strip',
                right,
                y,
                `<g class="same-way" style="transform-origin:${n2(mid)}px ${y}px">${letters.map((letter, i) => tile(letter, right - (letters.length - i - 0.5) * size)).join('')}</g>`
              ) +
              '</g>' +
              prop(
                'crumb',
                20,
                66,
                [
                  [16, 66],
                  [22, 70],
                  [11, 71],
                  [18, 75],
                ]
                  .map(([cx, cy]) => dot(cx, cy, 1.9, '#fff6df', 'stroke="#24304a" stroke-width=".8"'))
                  .join('')
              ) +
              prop(
                'hic',
                right,
                y,
                `<g class="same-way" style="transform-origin:${right}px ${y}px">${tile(letters[0] || '', right, 22)}</g>`
              ),
          ],
        ];
      },
    },
    {
      // it's what mountain goats are for
      name: 'summit',
      floor: 'both',
      ms: 8000,
      /** The climb, from ledge to ledge, and all that goes with it. */
      parts: (() => {
        const SMALL = 0.42;
        /** The goat with its feet at (x, y), that small; way: 1 facing left, -1 right. */
        const on = ([x, y], way = 1, size = SMALL) =>
          `translate(${n2(x - 64)}px,${n2(y - 123)}px) scale(${n2(way * size)},${n2(size)})`;
        const [one, two, three, peak] = LEDGES;
        /** A hop from one place to the next, from `a` to `b`. */
        const hop = ([x1, y1], [x2, y2], a, b, way = 1, s1 = SMALL, s2 = SMALL) =>
          along(
            (u) =>
              on([x1 + (x2 - x1) * u, y1 + (y2 - y1) * u - 4 * 20 * u * (1 - u)], way, s1 + (s2 - s1) * u),
            a,
            b,
            7
          );
        const down = 132; // how far the mountain goes into the ground
        return {
          rock: [
            [0, `translateY(${down}px)`],
            [0.02, `translateY(${down}px)`],
            [0.13, 'translateY(-4px)'],
            [0.15, 'none'],
            [0.82, 'none'],
            [0.92, `translateY(${down}px)`],
            [1, `translateY(${down}px)`],
          ],
          all: [
            [0, 'none'],
            [0.03, 'scale(1.06,.9)'],
            ...hop([64, 123], one, 0.06, 0.17, 1, 1, SMALL),
            [0.21, on(one)],
            ...hop(one, two, 0.22, 0.31),
            [0.345, on(two)],
            [0.35, on(two, -1)],
            ...hop(two, three, 0.36, 0.44, -1),
            [0.475, on(three, -1)],
            [0.48, on(three)],
            ...hop(three, peak, 0.49, 0.58),
            [0.6, on(peak, 1, SMALL * 0.94)],
            [0.62, on(peak)],
            [0.82, on(peak)],
            // (down again with the mountain, and the last bit by itself)
            [0.905, on([peak[0], 112])],
            [0.93, 'translateY(-26px) scale(.72)'],
            [0.965, 'scale(1.08,.88)'],
            [1, 'none'],
          ],
          flag: [
            [0, 'scale(.1)', 0],
            [0.6, 'translateY(-14px) scale(.6)', 0],
            [0.625, 'translateY(2px)', 1],
            [0.64, 'none', 1],
            [0.82, 'none', 1],
            [0.86, 'translateY(40px)', 0],
            [1, 'scale(.1)', 0],
          ],
          banner: rock(6, 9, 0.62, 0.84, (v) => `skewY(${v}deg)`),
          sun: [
            [0, 'translateY(40px) scale(.6)', 0],
            [0.56, 'translateY(40px) scale(.6)', 0],
            [0.66, 'none', 1],
            [0.8, 'rotate(24deg)', 1],
            [0.86, 'translateY(40px) scale(.6)', 0],
            [1, 'translateY(40px) scale(.6)', 0],
          ],
          mistA: shown([
            [0.16, 'translateX(-24px)', 0],
            [0.24, 'translateX(-14px)', 0.95],
            [0.76, 'translateX(14px)', 0.95],
            [0.84, 'translateX(24px)', 0],
          ]),
          mistB: shown([
            [0.2, 'translateX(24px)', 0],
            [0.28, 'translateX(12px)', 0.95],
            [0.74, 'translateX(-14px)', 0.95],
            [0.82, 'translateX(-24px)', 0],
          ]),
          baa: [
            [0, 'scale(.4)', 0],
            [0.66, 'scale(.4)', 0],
            [0.69, 'scale(.8)', 1],
            [0.78, 'scale(1.3)', 1],
            [0.8, 'scale(1.4)', 0],
            [1, 'scale(.4)', 0],
          ],
          head: hold('rotate(14deg)', 0.64, 0.82, 0.03),
          eyes: shut(0.67, 0.8),
          beard: rock(6, 9, 0.66, 0.8),
          tail: rock(8, 11, 0.1, 0.9),
        };
      })(),
      /** The sun, the mountain, a flag for its top, and two banks of mist. */
      props: () => {
        const [, , , [px, py]] = LEDGES;
        return [
          [
            'under',
            prop('sun', px, 4, rays(px, 4, 44, 14, '#ffd34d', 0.68) + dot(px, 4, 25, '#ffe27a')) +
              // (it comes up out of the ground: nothing of it shows below that)
              `<defs><clipPath id="~e1"><path d="M-160-200H290V123H-160Z"/></clipPath></defs><g clip-path="url(#~e1)">` +
              part(
                'rock',
                64,
                124,
                shape(
                  'M-26 126L-10 100 4 96 14 70 24 65H48L54 34 60 11 68 7 78 11 86 32 92 49H112L118 66 124 84 144 91 158 126Z',
                  '#8f98ad'
                ) +
                  shape(
                    'M68 7L78 11 86 32 92 49H112L118 66 124 84 144 91 158 126H96L104 100 88 84 92 62 76 46Z',
                    '#727c94'
                  ) +
                  shape('M54 34L60 11 68 7 78 11 86 32 79 27 72 36 65 28 58 38Z', '#ffffff') +
                  shape('M68 7L78 11 86 32 79 27 74.5 32.8Z', '#dbe4f2') +
                  LEDGES.slice(0, 3)
                    // (grass on each ledge)
                    .map(([x, y]) =>
                      shape(
                        `M${x - 17} ${y - 0.5}Q${x} ${y - 4} ${x + 17} ${y - 0.5}L${x + 13} ${y + 5}Q${x} ${y + 2} ${x - 13} ${y + 5}Z`,
                        '#6fae5a'
                      )
                    )
                    .join('')
              ) +
              '</g>' +
              prop(
                'flag',
                px + 17,
                py + 2,
                line(`M${px + 17} ${py + 2}V${py - 34}`, '#6a4a30', 2.6) +
                  part(
                    'banner',
                    px + 17,
                    py - 28,
                    shape(`M${px + 18} ${py - 35}L${px + 42} ${py - 28}L${px + 18} ${py - 20}Z`, '#e4483f') +
                      shape(starPath(px + 25, py - 27.5, 4, 0.48), '#ffffff')
                  )
              ),
          ],
          ['over', prop('mistA', 18, 48, cloud(14, 50, 17)) + prop('mistB', 112, 26, cloud(118, 30, 15))],
        ];
      },
    },
  ],
};
