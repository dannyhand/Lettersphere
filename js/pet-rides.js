// The pets' special items: things to ride, each earned from one pet at 100
// hearts (js/pets.js) and then good for any of them. The one a pet has chosen
// comes out now and then, and when a level is won: the pet hops on, goes for a
// ride and hops off again.
//
//   rideMove(id, foot, ride)   the whole ride as a move (see js/pet-moves.js),
//                              with the ride's drawing as its props
//   rideItem(ride)             the drawing by itself, for the pet's page
//
// Rides are drawn on the pets' own 128-unit square, facing left like them.
// Each has: back and front (what's behind the pet and in front of it), seat
// (how far down its feet are), base (how far down the ride itself reaches: that
// stands where the pet's feet do), ms, and trip, where it goes. The rest are
// moves of the parts named in the drawing.
import { shape, line, oval, dot, box, part, n2 } from './pet-draw.js';
import { rock, along, smooth, shuffleX } from './pet-moves.js';

// The pet is on its ride from ON to OFF (0 to 1); before and after, it hops on and off.
const ON = 0.17;
const OFF = 0.85;
const SMALL = 0.8; // how big the pet is while it rides

// Each pet's middle, and the bottom of its feet.
const FEET = {
  octopus: [60, 121],
  penguin: [66, 120],
  hedgehog: [56, 115],
  rabbit: [62, 122],
  turtle: [58, 117],
  snail: [60, 118],
  snake: [66, 120],
  dragon: [70, 118],
  bat: [64, 108],
  owl: [64, 121],
  mouse: [62, 104],
  parrot: [60, 120],
  otter: [66, 117],
  skunk: [58, 121],
  goat: [68, 122],
};

/** Steps for the time it's riding (0 to 1 of that), with rest before and after. */
const riding = (steps) => [
  [0, 'none'],
  [ON, 'none'],
  ...steps.map(([when, ...rest]) => [ON + (OFF - ON) * when, ...rest]),
  [OFF, 'none'],
  [1, 'none'],
];
/** One place on the way: moved, facing (1: ahead, -1: turned round) and tilted. */
const at = (x, y = 0, face = 1, tilt = 0) =>
  `translate(${n2(x)}px,${n2(y)}px) scaleX(${face}) rotate(${n2(tilt)}deg)`;
/** Off to the left, round, back past the middle, round again and home. `tilt`: leaning back as it sets off. */
const thereAndBack = (far, tilt = 0) => [
  [0, at(0)],
  [0.08, at(2, 0, 1, tilt)],
  [0.3, at(-far, 0, 1, tilt / 2)],
  [0.4, at(-far)],
  [0.45, at(-far, 0, -1)],
  [0.52, at(-far + 2, 0, -1, tilt)],
  [0.78, at(far * 0.8, 0, -1, tilt / 2)],
  [0.86, at(far * 0.8, 0, -1)],
  [0.91, at(far * 0.8)],
  [1, at(0)],
];
/**
 * A loop the loop: up and over to the left, `r` across half of it, between moments `a` and `b` of
 * the ride (0 to 1).
 */
const loop = (r, a, b) =>
  along(
    (u) => {
      const w = u * Math.PI * 2;
      return at(-r * Math.sin(w), -r * (1 - Math.cos(w)), 1, u * 360);
    },
    a,
    b,
    16
  );
/** Drifting in the air: up by `high`, and `wide` from side to side, `times` times. */
const drift = (wide, high, times, tilt) =>
  along(
    (u) => {
      const up = Math.min(1, u / 0.15, (1 - u) / 0.15);
      const w = u * Math.PI * 2 * times;
      return at(-wide * Math.sin(w) * up, -high * up - 4 * Math.sin(w * 2) * up, 1, tilt * Math.cos(w) * up);
    },
    0,
    1,
    18
  );
/**
 * Something small that comes and goes `times` times: a puff, a sparkle. Each time it grows, drifts
 * by (x, y) and fades. `first`: the moment of the ride the first one comes at (0 to 1).
 */
const puffs = (times, x, y, first = 0) => {
  const out = [];
  for (let i = 0; i < times; i++) {
    const a = first + ((1 - first) * i) / times;
    const d = (1 - first) / times;
    out.push(
      [a, 'scale(.2)', 0],
      [a + d * 0.2, `translate(${x * 0.3}px,${y * 0.3}px) scale(.8)`, 1],
      [a + d * 0.9, `translate(${x}px,${y}px) scale(1.3)`, 0]
    );
  }
  return [...out, [1, 'scale(.2)', 0]];
};

/** A wheel that can turn: its hub has a bar across, or nobody would see it turning. */
const wheel = (x, y, r, hub = '#dfe6f2') =>
  part(
    'wheel',
    x,
    y,
    dot(x, y, r, '#23262f') +
      dot(x, y, r * 0.55, hub) +
      line(
        `M${n2(x - r * 0.5)} ${y}H${n2(x + r * 0.5)}M${x} ${n2(y - r * 0.5)}V${n2(y + r * 0.5)}`,
        '#23262f',
        r * 0.16
      )
  );
/** Wheels turning as thereAndBack goes (turned round, the same way is still ahead). */
const rolling = [
  [0, 'rotate(0deg)'],
  [0.35, 'rotate(-540deg)'],
  [0.46, 'rotate(-560deg)'],
  [0.82, 'rotate(-1240deg)'],
  [1, 'rotate(-1440deg)'],
];
/** The water under the surfboard and the boat. */
const WAVE_SHAPE =
  'M-6 127C0 116 16 114 26 119 38 125 50 117 62 120 76 124 90 116 104 120 118 124 130 117 135 124 139 131 128 135 116 135H12C-2 135-10 133-6 127Z';

/** The cloud's round tops: x, y and radius. */
const PUFFS = [
  [18, 120, 13],
  [42, 119, 16],
  [70, 121, 17],
  [98, 118, 16],
  [118, 123, 9.6],
];

/** The strips of the balloon, from its left side to its right: where each starts and ends (-1 to 1). */
const GORES = [-1, -0.8, -0.48, -0.16, 0.16, 0.48, 0.8, 1].flatMap((a, i, all) =>
  i ? [[all[i - 1], a]] : []
);

const RIDES = {
  // a surfboard, and the wave it rides
  octopus: {
    ms: 5600,
    seat: 111,
    base: 134,
    back: part(
      'swell',
      70,
      126,
      shape('M-2 126C6 104 30 96 52 104 78 113 96 92 88 78 112 80 133 98 135 126Z', '#2f8fe0') +
        shape('M88 78C112 80 133 98 135 126H112C116 106 108 92 88 78Z', '#6cc3f7') +
        shape('M88 78c8-2 18 2 26 9-9-3-17-6-26-9z', '#ffffff')
    ),
    front:
      `<g transform="rotate(-6 64 114)">${oval(64, 114, 54, 6.4, '#ffd34d')}${shape('M10 114C30 110 98 110 118 114 98 116.6 30 116.6 10 114Z', '#ff6b4a')}</g>` +
      part(
        'water',
        64,
        126,
        shape(WAVE_SHAPE, '#4fb0f2') + line('M4 121c6-4 12-4 18-1M66 122c8 3 14 1 22-2', '#d8f1ff', 2)
      ),
    trip: along(
      (u) => {
        const w = u * Math.PI * 4;
        const in0 = Math.min(1, u / 0.1, (1 - u) / 0.1);
        return at(-16 * Math.sin(w) * in0, -5 * Math.abs(Math.sin(w)) * in0, 1, 7 * Math.sin(w + 0.8) * in0);
      },
      0,
      1,
      20
    ),
    parts: { water: shuffleX(5, 5), swell: rock(3, 0.07, 0, 1, (v) => `scale(1,${1 + v})`) },
  },

  // a sled
  penguin: {
    ms: 5000,
    seat: 109,
    base: 128,
    back: '',
    front:
      line('M118 124H24C10 124 6 112 16 108M104 124V113M76 124V113M44 124V113', '#d8344a', 4.6) +
      box(22, 108, 98, 6.4, 3, '#c98a4a') +
      shape('M22 112.6H120V111a3 3 0 0 1-3 3.4H25a3 3 0 0 1-3-3.4z', '#9a6433') +
      part(
        'snow',
        122,
        126,
        dot(122, 122, 5, '#ffffff') + dot(131, 116, 3.4, '#e6f2ff') + dot(132, 125, 4, '#ffffff')
      ),
    trip: thereAndBack(38, 5),
    parts: { snow: puffs(6, 16, -10) },
  },

  // a scooter
  hedgehog: {
    ms: 5200,
    seat: 112,
    base: 130,
    back: '',
    front:
      box(24, 111, 80, 6, 3, '#39c2a4') +
      line('M28 114L13 72', '#8c98ad', 4.6) +
      line('M3 71L23 74', '#23262f', 5.4) +
      shape('M96 112C104 104 114 108 117 116L108 116Z', '#2a9a82') +
      wheel(24, 121, 8.6) +
      wheel(106, 121, 8.6),
    trip: thereAndBack(36, 9),
    parts: { wheel: rolling },
  },

  // a trampoline
  rabbit: {
    ms: 5200,
    seat: 114,
    base: 133,
    back:
      line('M14 118L8 131M114 118L120 131M42 122L38 133M86 122L90 133', '#8c98ad', 4.4) +
      oval(64, 115, 59, 10, '#2f62b4') +
      part('mesh', 64, 114, oval(64, 114, 51, 7.6, '#1f2536')),
    front:
      line('M5 115a59 10 0 0 0 118 0', '#4f8bea', 5) +
      line('M20 121l3-3M40 124l2-3.6M64 125V121M88 124l-2-3.6M108 121l-3-3', '#ffffff', 1.6),
    trip: [],
    // three bounces, higher each time, with a somersault in the last
    bounces: [
      [0, 0.26, 34, 0],
      [0.26, 0.58, 58, 0],
      [0.58, 1, 82, -360],
    ],
    parts: {
      mesh: smooth([
        [0, 'none'],
        [0.05, 'translateY(3px) scaleY(1.3)'],
        [0.09, 'none'],
        [0.24, 'none'],
        [0.28, 'translateY(4px) scaleY(1.45)'],
        [0.32, 'none'],
        [0.56, 'none'],
        [0.6, 'translateY(5px) scaleY(1.6)'],
        [0.64, 'none'],
        [0.97, 'none'],
        [1, 'translateY(2px) scaleY(1.2)'],
      ]),
    },
  },

  // a skateboard: a jump on the way out, the board turning over under it
  turtle: {
    ms: 5200,
    seat: 112,
    base: 131,
    back: '',
    front: part(
      'deck',
      64,
      116,
      shape(
        'M4 104C10 113 16 113 24 113H104C112 113 118 113 124 104L127 107C121 118 114 119 104 119H24C14 119 7 118 1 107Z',
        '#ff6b4a'
      ) +
        shape('M24 113H104V115.4H24Z', '#23262f', 'opacity=".35"') +
        wheel(33, 124, 7, '#ffd34d') +
        wheel(95, 124, 7, '#ffd34d')
    ),
    trip: thereAndBack(36, 6),
    bounces: [
      [0.12, 0.34, 46, 0],
      [0.56, 0.78, 46, 0],
    ],
    parts: {
      wheel: rolling,
      deck: [
        [0, 'none'],
        [0.12, 'none'],
        [0.17, 'translateY(-14px) scaleY(1) rotate(10deg)'],
        [0.21, 'translateY(-24px) scaleY(-1) rotate(4deg)'],
        [0.26, 'translateY(-22px) scaleY(1) rotate(0deg)'],
        [0.34, 'none'],
        [0.56, 'none'],
        [0.61, 'translateY(-14px) scaleY(1) rotate(10deg)'],
        [0.65, 'translateY(-24px) scaleY(-1) rotate(4deg)'],
        [0.7, 'translateY(-22px) scaleY(1) rotate(0deg)'],
        [0.78, 'none'],
        [1, 'none'],
      ],
    },
  },

  // a rocket
  snail: {
    ms: 5600,
    seat: 103,
    base: 134,
    back: part(
      'flame',
      104,
      114,
      shape('M104 101C116 98 128 105 137 114 127 119 116 124 104 126Z', '#ff8a2a') +
        shape('M104 106C112 104 119 109 125 114 118 117 111 120 104 121Z', '#ffe27a')
    ),
    front:
      shape('M-4 114C8 100 30 98 60 98H106V130H60C30 130 8 128-4 114Z', '#eef2f8') +
      shape('M60 116H106V130H60C30 130 8 128-4 114 14 118 34 117 60 116Z', '#cbd4e2') +
      shape('M-4 114C3 106 12 102 22 100.4V127.6C12 126 3 122-4 114Z', '#e4483f') +
      shape('M88 98L112 88V104L104 108ZM88 130L112 139V124L104 120Z', '#e4483f') +
      [44, 68].map((x) => dot(x, 114, 8, '#2f62b4') + dot(x, 114, 5.2, '#8fd3ff')).join(''),
    // it shakes, goes up and over, and comes down where it was
    trip: [
      ...smooth([0, 1, 2, 3, 4, 5, 6, 7].map((i) => [i * 0.022, at(i % 2 ? 1.6 : i ? -1.6 : 0)])),
      ...loop(46, 0.18, 0.88),
      [0.94, at(0, -4, 1, 360)],
      [1, at(0, 0, 1, 360)],
    ],
    parts: { flame: rock(14, 0.28, 0, 1, (v) => `scale(${1 + v},${1 - v / 2})`) },
  },

  // a magic carpet
  snake: {
    ms: 5800,
    seat: 112,
    base: 124,
    back: '',
    front: part(
      'cloth',
      64,
      114,
      line('M3 113l-7 3M3.4 117l-6 5M125 113l7 3M124.6 117l6 5', '#ffd34d', 2) +
        shape(
          'M2 110C22 100 42 120 64 111S106 101 126 110L124 120C104 112 86 130 64 121S24 112 4 121Z',
          '#7a3fb0'
        ) +
        line('M6 114C24 106 42 124 64 116S104 107 122 114', '#ffd34d', 2) +
        shape('M56 113l8-4 8 4-8 4z', '#ffd34d') +
        shape('M26 111l6-3 6 4-6 3zM90 112l6-4 6 2-6 4z', '#ff9fc0')
    ),
    trip: drift(26, 26, 2, 6),
    parts: { cloth: rock(6, 3, 0, 1, (v) => `skewY(${v}deg)`) },
  },

  // a cloud
  dragon: {
    ms: 6000,
    seat: 114,
    base: 134,
    back: part(
      'puffA',
      64,
      116,
      dot(28, 112, 16, '#b4c6e2') +
        dot(96, 110, 18, '#b4c6e2') +
        dot(62, 108, 19, '#b4c6e2') +
        dot(28, 112, 15, '#dfe9f7') +
        dot(96, 110, 17, '#dfe9f7') +
        dot(62, 108, 18, '#dfe9f7')
    ),
    front: part(
      'puffB',
      64,
      124,
      // (a faint edge first, all the way round: white on a light theme)
      PUFFS.map(([x, y, r]) => dot(x, y, r + 1.4, '#b4c6e2')).join('') +
        box(13, 118, 108, 16.4, 8, '#b4c6e2') +
        PUFFS.map(([x, y, r]) => dot(x, y, r, '#ffffff')).join('') +
        box(14, 118, 106, 15, 7.5, '#ffffff') +
        shape('M10 126C40 132 90 132 124 126 122 133 118 133 112 133.4H22C14 133.4 10 131 10 126Z', '#c9d8ee')
    ),
    trip: drift(24, 34, 1.5, 3),
    parts: {
      puffA: rock(3, 0.05, 0, 1, (v) => `scale(${1 + v},${1 - v})`),
      puffB: rock(3, 0.03, 0, 1, (v) => `scale(${1 - v},${1 + v})`),
    },
  },

  // a broom
  bat: {
    ms: 5400,
    seat: 112,
    base: 124,
    back: '',
    front:
      line('M2 118L92 112', '#a5672f', 5) +
      shape('M88 104C104 98 126 100 138 108 134 112 134 116 138 122 124 126 104 122 89 119Z', '#e8b64c') +
      line('M98 108L132 109M98 113L133 114M99 117L131 120', '#b98324', 1.6) +
      shape('M86 105.6L94 103V120L87 118.6Z', '#d8344a') +
      part(
        'spark',
        140,
        112,
        shape(
          'M146 100l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM152 116l1.4 3.6 3.6 1.4-3.6 1.4-1.4 3.6-1.4-3.6-3.6-1.4 3.6-1.4z',
          '#ffe27a'
        )
      ),
    trip: [
      [0, at(0)],
      [0.1, at(6, -8, 1, 14)],
      [0.24, at(-34, -44, 1, 20)],
      [0.36, at(-44, -52, 1, -4)],
      [0.42, at(-44, -52, -1, -4)],
      [0.56, at(6, -30, -1, -16)],
      [0.7, at(40, -56, -1, 14)],
      [0.78, at(40, -56, 1, 0)],
      [0.92, at(4, -8, 1, -14)],
      [1, at(0)],
    ],
    parts: { spark: puffs(8, 14, 6) },
  },

  // a paper airplane folded from a page of a book
  owl: {
    ms: 5800,
    seat: 111,
    base: 130,
    back:
      shape('M-14 112L142 88 112 112Z', '#e6d8b8') +
      line(
        'M46 105.6L126 93.4M60 106.6L122 97.4M76 107.8L117 101.6',
        '#b9a67d',
        1.5,
        'stroke-dasharray="13 4 7 4 10 4"'
      ),
    front:
      shape('M-14 112L112 111 96 131Z', '#cdbb92') +
      shape('M-14 112L112 111 140 125 128 128Z', '#fbf3dd') +
      line('M112 111L-14 112 128 128', '#d9c9a2', 1.2) +
      line(
        'M38 114.2L112 114.4M52 117L120 118.4M74 120.6L126 122.4',
        '#8f7f5c',
        1.7,
        'stroke-dasharray="10 4 15 4 7 4"'
      ) +
      line('M100 125L122 126.4', '#b5553c', 1.7),
    // off it glides: up, round in a loop, and down in a long swoop
    trip: [
      [0, at(0)],
      [0.12, at(10, -22, 1, 14)],
      [0.24, at(-10, -34, 1, 0), undefined, 'linear'],
      ...along(
        (u) => {
          const w = u * Math.PI * 2;
          return at(-10 - 34 * Math.sin(w), -34 - 34 * (1 - Math.cos(w)), 1, u * 360);
        },
        0.26,
        0.62,
        14
      ),
      [0.74, at(-38, -26, 1, 348)],
      [0.86, at(-20, -34, 1, 372)],
      [1, at(0, 0, 1, 360)],
    ],
    parts: {},
  },

  // a toy car
  mouse: {
    ms: 5200,
    seat: 115,
    base: 131,
    back: shape('M36 98C34 82 26 80 22 84L30 104Z', '#a9d8f5', 'opacity=".85"'),
    front:
      part('puff', 134, 118, dot(136, 118, 5, '#c9ced8') + dot(143, 114, 3.6, '#dfe3ea')) +
      shape('M-2 120C-4 106 8 102 22 101L32 98H100C116 98 128 105 128 120Z', '#e4483f') +
      shape('M-2 120C-3 112 1 108 6 105 40 112 90 112 126 110 128 113 128 116 128 120Z', '#b92f28') +
      dot(4, 112, 3.6, '#ffe9a0') +
      box(118, 107, 9, 5, 2.4, '#ffb74a') +
      wheel(26, 121, 10.4) +
      wheel(100, 121, 10.4),
    trip: thereAndBack(40, 7),
    parts: { wheel: rolling, puff: puffs(8, 14, -8) },
  },

  // a little sailing boat
  parrot: {
    ms: 5800,
    seat: 114,
    base: 136,
    back:
      line('M98 112V40', '#8a5a2c', 4) +
      part(
        'sail',
        100,
        70,
        shape('M101 42C124 54 128 78 126 96L101 98Z', '#ffffff') +
          shape('M101 62C115 66 125 74 127 84L101 82Z', '#ff6b4a')
      ),
    front:
      shape('M-2 102H130C126 122 114 130 98 130H30C14 130 2 122-2 102Z', '#b06f35') +
      shape('M2 112C40 116 90 116 126 112 122 124 112 130 98 130H30C14 130 6 124 2 112Z', '#8a5226') +
      box(-5, 99, 138, 6.4, 3.2, '#d6924e') +
      part(
        'water',
        64,
        130,
        `<g transform="translate(0 3)">${shape(WAVE_SHAPE, '#4fb0f2')}${line('M8 122c6-3 12-3 18 0M74 123c8 3 14 1 22-2', '#d8f1ff', 2)}</g>`
      ),
    trip: along(
      (u) => {
        const w = u * Math.PI * 6;
        const in0 = Math.min(1, u / 0.1, (1 - u) / 0.1);
        return at(
          -14 * Math.sin(u * Math.PI * 2) * in0,
          -3 * Math.sin(w * 2) * in0,
          1,
          7 * Math.sin(w) * in0
        );
      },
      0,
      1,
      24
    ),
    parts: { water: shuffleX(6, 6), sail: rock(5, 0.08, 0, 1, (v) => `scaleX(${1 + v})`) },
  },

  // an inflatable duck
  otter: {
    ms: 5600,
    seat: 114,
    base: 135,
    back: part(
      'duck',
      64,
      124,
      shape('M108 110C122 107 131 98 137 88C141 102 136 116 120 121Z', '#ffd34d') +
        shape(
          'M4 114C4 104 32 99 66 99S128 104 128 114L112 116C108 110 88 107 66 107S24 110 20 116Z',
          '#e9ae2e'
        )
    ),
    front:
      part(
        'duck',
        64,
        124,
        shape(
          'M1 109C1 126 30 133 66 133S131 126 131 109C124 114.5 97 117 66 117S8 114.5 1 109Z',
          '#ffd34d'
        ) +
          shape(
            'M3 118C8 128 34 133 66 133S124 128 129 118C120 124.5 96 128 66 128S12 124.5 3 118Z',
            '#e9ae2e'
          ) +
          line('M36 119.6C56 121.4 82 121.2 102 118.8', '#fff3c4', 2.2) +
          shape('M-4 118C-9 104-7 94-4 86H17C16 98 20 108 30 119C18 123 4 122-4 118Z', '#ffd34d') +
          dot(6, 80, 16, '#ffd34d') +
          shape('M21 85C20 98 23 109 30 119C25 121 19 121.6 14 121.4C20 110 20 96 16 92.5Z', '#e9ae2e') +
          shape('M-7 78C-14 75-21 77-24 81.5C-20 87-12 89-6 87.5Z', '#ff8a2a') +
          line('M-23 81.8C-17 83.6-12 83.6-7 82.6', '#d9660d', 1.5) +
          dot(1.5, 75.5, 3, '#20232e') +
          dot(0.5, 74.5, 1, '#ffffff')
      ) +
      part(
        'water',
        64,
        130,
        `<g transform="translate(0 6)">${shape(WAVE_SHAPE, '#4fb0f2')}${line('M20 121c7-4 13-4 20-1M78 122c8 3 14 1 22-2', '#d8f1ff', 2)}</g>`
      ),
    trip: thereAndBack(30, 5),
    parts: { water: shuffleX(6, 6), duck: rock(6, 3) },
  },

  // a hot-air balloon, in its own black and white
  skunk: {
    ms: 6400,
    seat: 101,
    base: 131,
    back:
      line('M55 36L35 98M73 36L93 98M61 38L52 98M67 38L76 98', '#8f6440', 1.8) +
      // (each strip of it, dark and light by turns)
      GORES.map(([a, b], i) =>
        shape(
          `M64-58C${n2(64 + a * 62)}-58 ${n2(64 + a * 59)}-3 ${n2(64 + a * 11)} 33H${n2(64 + b * 11)}C${n2(64 + b * 59)}-3 ${n2(64 + b * 62)}-58 64-58Z`,
          i % 2 ? '#f4f4f8' : '#4a4858'
        )
      ).join('') +
      shape('M53 30H75L73 38H55Z', '#ff8fb8') +
      part(
        'flame',
        64,
        52,
        shape('M57.5 50C56 43 63 41 63 33C68 39 72 43 70.5 50C68 55 60 55 57.5 50Z', '#ff8a2a') +
          shape('M61 50C60.5 46 64 45 64.5 41C67 45 68 47 67 50C65.5 53 62.5 53 61 50Z', '#ffe27a')
      ),
    front:
      shape('M30 97H98L91 131H37Z', '#c98f55') +
      shape('M80 97H98L91 131H75Z', '#a8733d') +
      line('M32 106H96M34 114H94.5M35.5 122.5H92.5', '#8f6440', 1.7) +
      line('M44 100L48 130M58 100L59.5 130M71 100L70 130M85 100L81 130', '#8f6440', 1.3) +
      box(26, 93, 76, 7.4, 3.7, '#8f6440') +
      line('M31 95.4H97', '#c79a6a', 1.5) +
      // (bags of sand)
      [24, 104]
        .map(
          (x) =>
            line(`M${x} 100V106`, '#8f6440', 1.6) +
            oval(x, 112, 5.6, 7, '#e0c48e') +
            line(`M${x - 3} 106.5H${x + 3}`, '#8f6440', 1.8)
        )
        .join(''),
    // up and away, smaller and smaller, and home again
    trip: [
      [0, 'none'],
      [0.06, 'translateY(1px) scale(1.01,.98)'],
      [0.18, 'translate(-6px,-18px) scale(.92) rotate(-2deg)'],
      [0.33, 'translate(-32px,-50px) scale(.72) rotate(2deg)'],
      [0.46, 'translate(-44px,-68px) scale(.61) rotate(-1deg)'],
      [0.58, 'translate(8px,-74px) scale(.57) rotate(1deg)'],
      [0.7, 'translate(42px,-62px) scale(.63) rotate(-2deg)'],
      [0.82, 'translate(26px,-34px) scale(.8) rotate(2deg)'],
      [0.94, 'translate(3px,-4px) scale(.97)'],
      [1, 'none'],
    ],
    parts: { flame: rock(15, 0.24, 0, 1, (v) => `scale(${1 - v / 2},${1 + v})`) },
  },

  // a unicycle: goats can stand on anything, but it isn't easy
  goat: {
    ms: 5600,
    seat: 80,
    base: 132,
    back: '',
    front:
      part(
        'wheel',
        64,
        110,
        dot(64, 110, 19.8, 'none', 'stroke="#23262f" stroke-width="4.6"') +
          dot(64, 110, 16.6, 'none', 'stroke="#dfe6f2" stroke-width="2"') +
          line('M64 94V126M48 110H80M52.7 98.7L75.3 121.3M75.3 98.7L52.7 121.3', '#aab4c6', 1.2)
      ) +
      line('M64 110V84', '#d8344a', 5.2) +
      shape(
        'M38 79C45 74 56 78 66 77.4C78 76.8 89 71 93 75C95.5 82 84 87 74 87H58C47 87 38 85 38 79Z',
        '#2b2d3a'
      ) +
      line('M44 79.5C52 78 62 80.6 70 79.8', '#5d6178', 1.8) +
      part(
        'pedals',
        64,
        110,
        line('M52 105L76 115', '#8c98ad', 4.2) +
          dot(64, 110, 4, '#dfe6f2') +
          box(43, 101, 14, 5, 2.2, '#ffc83d') +
          box(71, 114, 14, 5, 2.2, '#ffc83d')
      ),
    // it leans one way and the other all the way there and back
    trip: [
      [0, at(0)],
      [0.07, at(5, 0, 1, 9)],
      [0.16, at(-8, 0, 1, -9)],
      [0.28, at(-34, 0, 1, 7)],
      [0.36, at(-40, 0, 1, -13)],
      [0.42, at(-37, 0, 1, 5)],
      [0.47, at(-37, 0, -1, 0)],
      [0.55, at(-26, 0, -1, 10)],
      [0.67, at(10, 0, -1, -8)],
      [0.78, at(34, 0, -1, 7)],
      [0.85, at(39, 0, -1, -12)],
      [0.9, at(36, 0, -1, 4)],
      [0.94, at(36, 0, 1, 0)],
      [1, at(0)],
    ],
    parts: { wheel: rolling, pedals: rolling },
  },
};

/**
 * Where the pet is while it rides: the function this gives says it for each
 * moment, as a CSS transform: `up` above the seat, turned by `turn` degrees
 * about its middle, `wide` times as wide as usual (and as much lower). Every
 * step is written the same way, so the browser can go evenly from one to the
 * next. [fx, fy]: the pet's middle and the bottom of its feet (see FEET); foot,
 * seat: how far down its square its feet and the seat are.
 */
const seated = ([fx, fy], foot, seat) => {
  const x = -(fx - 64) * SMALL;
  const y = seat - foot - (fy - foot) * SMALL;
  return (up = 0, turn = 0, wide = 1) =>
    `translate(${n2(x)}px,${n2(y - up)}px) scale(${n2(SMALL * wide)},${n2(SMALL / wide)}) translateY(-46px) rotate(${turn}deg) translateY(46px)`;
};

/**
 * The whole ride as a move (see js/pet-moves.js) for pet `id`, whose feet are `foot` down its
 * square. `ride`: which one, by the pet it's earned from.
 */
export function rideMove(id, foot, ride) {
  const r = RIDES[ride];
  const low = foot - r.base; // (so the ride, not the pet, stands on the square)
  const pose = seated(FEET[id], foot, r.seat + low);
  /** A moment of the ride itself (0 to 1) as one of the whole move. */
  const on = (when) => ON + (OFF - ON) * when;
  const pet = [
    [0, 'none'],
    [0.04, 'scale(1.08,.88)'],
    [0.1, 'translateY(-34px) scale(.92,1)'],
    [ON - 0.02, pose(0, 0, 1.06)],
    [ON, pose()],
  ];
  for (const [a, b, high, turn] of r.bounces || []) {
    // up fast, down fast, slow at the top
    pet.push([on(a), pose(0, 0, 1.08)]);
    pet.push(...along((u) => pose(4 * high * u * (1 - u), turn * u), on(a) + 0.01, on(b) - 0.01, 10));
    pet.push([on(b), pose(0, turn, 1.08)]);
    if (turn) pet.push([on(b), pose(0, 0, 1.08)]); // (all the way round is no turn at all)
  }
  pet.push(
    [OFF + 0.01, pose()],
    [0.92, 'translateY(-30px) scale(.94,1)'],
    [0.97, 'scale(1.08,.9)'],
    [1, 'none']
  );
  const gear = [
    [0, 'scale(.1)', 0],
    [0.04, 'scale(.1)', 0],
    [0.11, 'scale(1.08)', 1],
    [0.14, 'none', 1],
    [0.9, 'none', 1],
    [0.97, 'scale(.1)', 0],
    [1, 'scale(.1)', 0],
  ];
  const parts = { all: pet, gear, trip: riding(r.trip) };
  for (const [name, steps] of Object.entries(r.parts)) parts[name] = riding(steps);
  // (the group inside `gear` moves the drawing down or up to the pet's own ground)
  const drawn = (svg) =>
    part('gear', 64, foot, `<g transform="translate(0 ${n2(low)})">${svg}</g>`).replace(
      'px">',
      'px;opacity:0">'
    );
  return {
    ms: r.ms,
    parts,
    props: [
      ['under', drawn(r.back)],
      ['over', drawn(r.front)],
    ],
  };
}

// How much of the drawing each ride needs by itself, where it isn't the usual.
const VIEWS = {
  octopus: '-8 74 146 66',
  hedgehog: '-2 62 124 72',
  snail: '-8 84 150 58',
  mouse: '-8 76 160 60',
  parrot: '-10 36 148 104',
  dragon: '2 86 128 52',
  otter: '-28 60 172 80',
  skunk: '4 -62 120 196',
  goat: '26 66 76 70',
};
/** A ride by itself: { view (its viewBox), svg (what goes in it) }. */
export const rideItem = (ride) => ({
  view: VIEWS[ride] || '-14 84 156 54',
  svg: RIDES[ride].back + RIDES[ride].front,
});
