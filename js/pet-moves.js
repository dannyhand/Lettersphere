// How each pet moves: what its parts do, and when.
//
// The parts (head, wing, tail...) are named groups in js/pet-art.js.
//
// A move is { ms, parts }: how long it takes, and for each part a list of
// steps [when, transform, opacity, easing]. `when` runs from 0 to 1. A step with
// no opacity leaves it alone, and one with no easing starts and ends gently
// (smooth() makes them even). Every move starts and ends at rest, so any move
// can follow any other. The tricks a pet learns (js/pet-tricks.js) and its rides
// (js/pet-rides.js) are moves too, made with the helpers here.
//
// Each pet has:
//   fidgets  small, quick things it does every few seconds: a blink, a sniff
//   acts     the bigger ones, played one at a time in a shuffled order
//            (at least three each, so they stay interesting)
//   fly      (the ones with wings) what they do on the way to another square
//
// SHARED holds the moves any pet can do. Breathing isn't here: it's a plain CSS
// animation of the whole picture (css/pets.css), which costs a phone almost
// nothing, while moving a part means drawing the pet again each frame.

/** A move: its length in milliseconds and what each part does. */
export const move = (ms, parts) => ({ ms, parts });

/**
 * Steps for a part that rocks from side to side `times` times between `from`
 * and `to` (0 to 1), by `amount`, starting and ending at rest.
 * `how`: turns an amount into a transform (turning in degrees unless told).
 */
export function rock(times, amount, from = 0, to = 1, how = (v) => `rotate(${v}deg)`) {
  const out = [[0, how(0)]];
  if (from > 0) out.push([from, how(0)]);
  const n = times * 2;
  for (let i = 0; i < n; i++) out.push([from + ((to - from) * (i + 0.5)) / n, how(i % 2 ? -amount : amount)]);
  if (to < 1) out.push([to, how(0)]);
  out.push([1, how(0)]);
  return out;
}

/** rock(), sideways, in the picture's units. */
export const shuffleX = (times, amount, from, to) =>
  rock(times, amount, from, to, (v) => `translateX(${v}px)`);
/** rock(), up and down. */
export const bob = (times, amount, from, to) => rock(times, amount, from, to, (v) => `translateY(${v}px)`);
/** Holds one pose from `a` to `b`, easing in and out of it over `ease`. */
export const hold = (pose, a, b, ease = 0.08) => [
  [0, 'none'],
  [a, 'none'],
  [a + ease, pose],
  [b - ease, pose],
  [b, 'none'],
  [1, 'none'],
];
/** The same steps at an even speed, with no slowing down at each one: for a path made of many. */
export const smooth = (steps) =>
  steps.map(([when, transform, opacity]) => [when, transform, opacity, 'linear']);
/**
 * Follows a path from `a` to `b` in `n` even steps: fn(u) gives [transform,
 * opacity] (or only the transform) for u from 0 to 1.
 */
export const along = (fn, a = 0, b = 1, n = 12) =>
  smooth(
    Array.from({ length: n + 1 }, (_, i) => {
      const at = fn(i / n);
      return [a + ((b - a) * i) / n, ...(Array.isArray(at) ? at : [at])];
    })
  );
/** Lifts a foot `h` units, `times` times; `second`: on the other beat, for the other foot. */
export const step = (times, h, second = false) => {
  const out = [];
  for (let i = 0; i <= times * 2; i++)
    out.push([
      i / (times * 2),
      i % 2 !== Number(second) && i % (times * 2) ? `translateY(${-h}px)` : 'translateY(0)',
    ]);
  return out;
};
/** Shuts the eyes from `a` to `b`. */
export const shut = (a, b) => hold('scaleY(.12)', a, b, 0.03);
/** A quick blink. */
const blink = move(260, {
  eyes: [
    [0, 'none'],
    [0.45, 'scaleY(.1)'],
    [1, 'none'],
  ],
});
/**
 * A prop that floats up from its place and fades (notes, Zs, the heart): it appears at `a` and is
 * gone at `b` (0 to 1), by then (dx, dy) further on.
 */
export const float = (a, b, dx = 6, dy = -26) => [
  [0, 'scale(.3)', 0],
  [a, 'scale(.3)', 0],
  [a + (b - a) * 0.25, `translate(${dx * 0.3}px,${dy * 0.25}px) scale(1)`, 1],
  [a + (b - a) * 0.7, `translate(${dx * 0.7}px,${dy * 0.7}px) scale(1.05)`, 1],
  [b, `translate(${dx}px,${dy}px) scale(.9)`, 0],
  [1, 'scale(.3)', 0],
];
/** The three Zs of a nap, one after another, between `a` and `b`. */
export const snore = (a, b) => {
  const s = (b - a) / 4;
  return {
    z1: float(a, a + s * 2, 4, -10),
    z2: float(a + s, a + s * 3, 5, -10),
    z3: float(a + s * 2, b, 4, -12),
  };
};
/** One jump, `h` units high, between `a` and `b`, with a squash at each end. */
export const jump = (h, a = 0, b = 1) => {
  /** A moment of the jump (0 to 1) as one of the whole move. */
  const at = (t) => a + (b - a) * t;
  return [
    ...(a > 0 ? [[0, 'none']] : []),
    [a, 'none'],
    [at(0.2), 'translateY(0) scale(1.1,.86)'],
    [at(0.5), `translateY(${-h}px) scale(.95,1.07)`],
    [at(0.78), 'translateY(0) scale(1.08,.9)'],
    [b, 'none'],
    ...(b < 1 ? [[1, 'none']] : []),
  ];
};
/** Two sets of steps one after the other (the first ends where the second starts). */
export const oneThenOther = (one, two) => [
  ...one.filter(([t]) => t < 0.999 || one.length < 2),
  ...two.filter(([t]) => t > 0.001),
];

/** The owl's head turned about its middle, not its neck, so it can go all the way round. */
const turnHead = (deg) => `translateY(-22px) rotate(${deg}deg) translateY(22px)`;

/** Moves every pet can do. */
export const SHARED = {
  // a win: two happy jumps
  cheer: move(1300, { all: oneThenOther(jump(24, 0, 0.5), jump(30, 0.5, 1)) }),
  // jumping to another square, `ms` in the air: stretched on the way, and a
  // bounce as it lands
  leap: (ms) => {
    const all = ms + 260;
    const land = ms / all;
    return move(all, {
      all: [
        [0, 'scale(1.1,.85)'],
        [land * 0.3, 'scale(.95,1.08)'],
        [land * 0.9, 'scale(.97,1.05)'],
        [land + (1 - land) * 0.35, 'scale(1.12,.85)'],
        [1, 'none'],
      ],
    });
  },
  // patted: a heart
  heart: move(1300, {
    heart: float(0, 1, 0, -14),
    all: [
      [0, 'none'],
      [0.12, 'scale(1.07,.93)'],
      [0.3, 'scale(.97,1.04)'],
      [0.45, 'none'],
      [1, 'none'],
    ],
  }),
};

export const MOVES = {
  octopus: {
    fidgets: [
      blink,
      move(900, { armB: rock(1, 7), armE: rock(1, -6) }),
      move(900, { armA: rock(1, 5), armC: rock(1, 8) }),
    ],
    acts: {
      // waves hello with its tallest arm
      wave: move(2200, {
        armA: rock(4, 13),
        armB: rock(2, 6),
        all: hold('rotate(4deg)', 0, 1),
      }),
      // squashes flat, then springs up with its arms out
      spring: move(1500, {
        all: [
          [0, 'none'],
          [0.3, 'scale(1.18,.72)'],
          [0.55, 'translateY(-30px) scale(.9,1.14)'],
          [0.8, 'translateY(0) scale(1.12,.86)'],
          [1, 'none'],
        ],
        armB: [
          [0, 'none'],
          [0.3, 'rotate(-8deg)'],
          [0.55, 'rotate(20deg)'],
          [0.8, 'rotate(-6deg)'],
          [1, 'none'],
        ],
        armC: [
          [0, 'none'],
          [0.3, 'rotate(-6deg)'],
          [0.55, 'rotate(18deg)'],
          [1, 'none'],
        ],
        armE: [
          [0, 'none'],
          [0.3, 'rotate(6deg)'],
          [0.55, 'rotate(-18deg)'],
          [1, 'none'],
        ],
      }),
      // a surprised puff of ink
      ink: move(2000, {
        all: [
          [0, 'none'],
          [0.15, 'scale(1.08,.94)'],
          [0.3, 'translateX(-14px) rotate(-7deg)'],
          [0.7, 'translateX(-12px) rotate(-5deg)'],
          [1, 'none'],
        ],
        eyes: [
          [0, 'none'],
          [0.12, 'none'],
          [0.2, 'scale(1.35)'],
          [0.65, 'scale(1.35)'],
          [0.8, 'none'],
          [1, 'none'],
        ],
        ink: [
          [0, 'scale(.1)', 0],
          [0.2, 'scale(.1)', 0],
          [0.35, 'scale(1)', 1],
          [0.7, 'translate(10px,-6px) scale(1.3)', 0.7],
          [0.9, 'translate(16px,-10px) scale(1.5)', 0],
          [1, 'scale(.1)', 0],
        ],
      }),
      // all arms at once
      dance: move(2600, {
        armA: rock(4, 9),
        armB: rock(4, -10),
        armC: rock(4, 12),
        armD: rock(4, -10),
        armE: rock(4, 11),
        all: rock(2, 5),
      }),
    },
  },

  penguin: {
    fidgets: [
      blink,
      move(1000, { head: rock(1, 5) }),
      move(800, { wingA: hold('rotate(-14deg)', 0, 1, 0.3), wingB: hold('rotate(14deg)', 0, 1, 0.3) }),
    ],
    acts: {
      waddle: move(2400, {
        all: rock(4, 8),
        footA: step(4, 5),
        footB: step(4, 5, true),
        wingA: hold('rotate(-22deg)', 0, 1),
        wingB: hold('rotate(22deg)', 0, 1),
      }),
      flap: move(1700, {
        wingA: rock(5, 24, 0, 1, (v) => `rotate(${-Math.abs(v) + (v < 0 ? -26 : 0)}deg)`),
        wingB: rock(5, 24, 0, 1, (v) => `rotate(${Math.abs(v) + (v < 0 ? 26 : 0)}deg)`),
        all: jump(12, 0.35, 0.9),
        head: hold('rotate(7deg)', 0.1, 0.95),
      }),
      // flops down and slides on its belly
      slide: move(2800, {
        all: [
          [0, 'none'],
          [0.1, 'rotate(6deg)'],
          [0.24, 'translate(46px,-22px) rotate(-82deg)'],
          [0.45, 'translate(20px,-22px) rotate(-84deg)'],
          [0.7, 'translate(56px,-22px) rotate(-80deg)'],
          [0.86, 'rotate(5deg)'],
          [1, 'none'],
        ],
        head: hold('rotate(38deg)', 0.14, 0.82),
        wingA: hold('rotate(-40deg)', 0.14, 0.82),
        footA: rock(3, 14, 0.25, 0.7),
        footB: rock(3, -14, 0.25, 0.7),
      }),
      sing: move(2400, {
        head: hold('rotate(16deg)', 0, 1, 0.12),
        eyes: shut(0.1, 0.9),
        beak: rock(4, 5, 0.15, 0.85),
        note: float(0.15, 0.85, -8, -18),
        all: rock(2, 3),
      }),
    },
  },

  hedgehog: {
    fidgets: [
      blink,
      move(700, { nose: rock(2, 1.6, 0, 1, (v) => `translate(${v}px,${-Math.abs(v)}px)`) }),
      move(800, { quills: rock(2, 1.5) }),
    ],
    acts: {
      // curls up and rolls about
      roll: move(3000, {
        whole: [
          [0, 'none', 1],
          [0.1, 'scale(.92,.86)', 1],
          [0.16, 'translateY(-4px) scale(.8)', 0],
          [0.84, 'translateY(-4px) scale(.8)', 0],
          [0.9, 'scale(.92,.86)', 1],
          [1, 'none', 1],
        ],
        ball: [
          [0, 'scale(.85)', 0],
          [0.1, 'scale(.85)', 0],
          [0.16, 'scale(1)', 1],
          [0.38, 'translateX(-30px) rotate(-75deg)', 1],
          [0.65, 'translateX(26px) rotate(65deg)', 1],
          [0.84, 'translateX(0) rotate(0deg)', 1],
          [0.9, 'scale(.85)', 0],
          [1, 'scale(.85)', 0],
        ],
      }),
      sneeze: move(1800, {
        head: [
          [0, 'none'],
          [0.2, 'rotate(8deg)'],
          [0.42, 'rotate(15deg)'],
          [0.5, 'rotate(-12deg)'],
          [0.7, 'rotate(-4deg)'],
          [1, 'none'],
        ],
        eyes: shut(0.3, 0.66),
        sneeze: [
          [0, 'scale(.2)', 0],
          [0.46, 'scale(.2)', 0],
          [0.54, 'scale(1)', 1],
          [0.75, 'translate(-12px,4px) scale(1.4)', 0],
          [1, 'scale(.2)', 0],
        ],
        all: [
          [0, 'none'],
          [0.46, 'none'],
          [0.53, 'translateX(7px)'],
          [0.7, 'translateX(3px)'],
          [1, 'none'],
        ],
        quills: rock(3, 3, 0.48, 0.8),
      }),
      // puffs up its quills and shakes them
      bristle: move(1700, {
        quills: rock(5, 3.5, 0.1, 0.9, (v) => `scale(${v ? 1.07 : 1}) rotate(${v}deg)`),
        back: hold('scale(1.06)', 0, 1, 0.12),
        head: hold('translate(5px,2px)', 0, 1, 0.12),
      }),
      // sniffs along the ground
      sniff: move(2400, {
        head: [
          [0, 'none'],
          [0.2, 'rotate(-12deg)'],
          [0.4, 'translateX(-3px) rotate(-9deg)'],
          [0.6, 'translateX(-1px) rotate(-13deg)'],
          [0.8, 'rotate(8deg)'],
          [1, 'none'],
        ],
        nose: rock(7, 1.6, 0.15, 0.75, (v) => `translate(${v}px,${-Math.abs(v)}px)`),
      }),
    },
  },

  rabbit: {
    fidgets: [
      blink,
      move(700, { nose: bob(3, 1.3) }),
      move(600, { earA: rock(1, 9) }),
      move(600, { earB: rock(1, -8) }),
      move(500, { tail: shuffleX(2, 2) }),
    ],
    acts: {
      ears: move(2000, {
        earA: rock(3, 17),
        earB: rock(3, -14),
        head: rock(1, 4),
      }),
      hops: move(1700, {
        all: oneThenOther(jump(26, 0, 0.5), jump(34, 0.5, 1)),
        earA: [
          [0, 'none'],
          [0.12, 'rotate(-10deg)'],
          [0.28, 'rotate(18deg)'],
          [0.5, 'rotate(-12deg)'],
          [0.76, 'rotate(20deg)'],
          [1, 'none'],
        ],
        earB: [
          [0, 'none'],
          [0.12, 'rotate(-6deg)'],
          [0.28, 'rotate(14deg)'],
          [0.5, 'rotate(-8deg)'],
          [0.76, 'rotate(16deg)'],
          [1, 'none'],
        ],
      }),
      // eats a carrot, a bite at a time
      munch: move(3400, {
        carrot: [
          [0, 'translate(-16px,16px) scale(.4)', 0],
          [0.12, 'translate(-2px,0) scale(1)', 1],
          [0.3, 'translate(4px,0) scale(.86,1)', 1],
          [0.5, 'translate(6px,0) scale(.66,.95)', 1],
          [0.7, 'translate(8px,-2px) scale(.4,.8)', 1],
          [0.82, 'translate(8px,-6px) scale(.1)', 0],
          [1, 'translate(-16px,16px) scale(.4)', 0],
        ],
        nose: bob(9, 1.8, 0.14, 0.92),
        head: bob(5, 1.2, 0.14, 0.9),
        eyes: shut(0.84, 0.96),
      }),
      // shakes its tail
      wiggle: move(1500, {
        tail: shuffleX(6, 4),
        all: shuffleX(6, 1.6),
        head: hold('rotate(8deg)', 0, 1, 0.15),
      }),
    },
  },

  turtle: {
    fidgets: [blink, move(1200, { head: rock(1, 5) }), move(700, { tail: rock(2, 12) })],
    acts: {
      // pulls everything into its shell, peeks, and comes out
      hide: move(3600, {
        head: [
          [0, 'none'],
          [0.12, 'translate(44px,0) scale(.45)'],
          [0.7, 'translate(44px,0) scale(.45)'],
          [0.8, 'translate(14px,2px) scale(.84)'],
          [0.92, 'translate(-2px,-1px) scale(1.04)'],
          [1, 'none'],
        ],
        // (its hat waits on top of the shell, and its scarf goes in with it)
        top: hold('translate(38px,-27px)', 0.02, 0.96, 0.11),
        wrap: [
          [0, 'none', 1],
          [0.1, 'scale(.3)', 0],
          [0.82, 'scale(.3)', 0],
          [0.93, 'none', 1],
          [1, 'none', 1],
        ],
        tail: hold('translate(-24px,4px) scale(.3)', 0.02, 0.9, 0.1),
        legF: hold('translate(42px,-22px) scale(.5,.3)', 0.02, 0.88, 0.1),
        legM: hold('translate(6px,-22px) scale(.6,.3)', 0.02, 0.88, 0.1),
        legB: hold('translate(-12px,-22px) scale(.5,.3)', 0.02, 0.88, 0.1),
        belly: hold('translate(4px,-14px) scale(.55,.4)', 0.02, 0.88, 0.1),
        all: [
          [0, 'none'],
          [0.13, 'translateY(27px)'],
          [0.62, 'translateY(27px)'],
          [0.66, 'translateY(27px) rotate(3deg)'],
          [0.7, 'translateY(27px) rotate(-2deg)'],
          [0.84, 'none'],
          [1, 'none'],
        ],
        peek: [
          [0, 'scale(1,.1)', 0],
          [0.26, 'scale(1,.1)', 0],
          [0.3, 'none', 1],
          [0.4, 'translateX(-2px)', 1],
          [0.44, 'translateX(-2px) scale(1,.1)', 1],
          [0.48, 'translateX(1px)', 1],
          [0.6, 'translateX(1px)', 1],
          [0.66, 'scale(1,.1)', 0],
          [1, 'scale(1,.1)', 0],
        ],
      }),
      // cranes its neck for a look round
      stretch: move(2600, {
        head: [
          [0, 'none'],
          [0.2, 'scale(1.09) rotate(-4deg)'],
          [0.45, 'scale(1.11) rotate(10deg)'],
          [0.7, 'scale(1.09) rotate(-5deg)'],
          [1, 'none'],
        ],
        tail: rock(3, 12),
      }),
      // steps from foot to foot
      stomp: move(2200, {
        all: rock(4, 4),
        legF: step(4, 6),
        legM: step(4, 6, true),
        legB: step(4, 2),
        shell: rock(4, -3),
        head: rock(4, 5),
      }),
      nap: move(4200, {
        eyes: shut(0.06, 0.92),
        head: hold('translate(2px,6px) rotate(-6deg)', 0.02, 0.94, 0.1),
        shell: bob(3, -1.6, 0.12, 0.9),
        ...snore(0.14, 0.9),
      }),
    },
  },

  snail: {
    fidgets: [
      move(400, {
        eyeA: [
          [0, 'none'],
          [0.45, 'scaleY(.12)'],
          [1, 'none'],
        ],
        eyeB: [
          [0, 'none'],
          [0.45, 'scaleY(.12)'],
          [1, 'none'],
        ],
      }),
      move(1300, { stalkA: rock(1, 9) }),
      move(1300, { stalkB: rock(1, -9) }),
      move(1100, { stalkA: hold('scaleY(.8)', 0, 1, 0.3) }),
    ],
    acts: {
      // pulls in one eye, then the other, then pops both up
      peekaboo: move(2600, {
        stalkA: [
          [0, 'none'],
          [0.15, 'scale(1.05,.25)'],
          [0.55, 'scale(1.05,.25)'],
          [0.68, 'scale(.95,1.14)'],
          [0.8, 'none'],
          [1, 'none'],
        ],
        stalkB: [
          [0, 'none'],
          [0.28, 'none'],
          [0.42, 'scale(1.05,.25)'],
          [0.55, 'scale(1.05,.25)'],
          [0.68, 'scale(.95,1.14)'],
          [0.8, 'none'],
          [1, 'none'],
        ],
      }),
      // goes right inside its shell and comes back out
      hide: move(3400, {
        body: [
          [0, 'none', 1],
          [0.12, 'translate(12px,-12px) scale(.55)', 1],
          [0.17, 'translate(18px,-16px) scale(.3)', 0],
          [0.66, 'translate(18px,-16px) scale(.3)', 0],
          [0.72, 'translate(12px,-12px) scale(.55)', 1],
          [0.86, 'scale(1.04)', 1],
          [1, 'none', 1],
        ],
        shell: [
          [0, 'none'],
          [0.2, 'translateY(12px)'],
          [0.32, 'translateY(12px) rotate(9deg)'],
          [0.44, 'translateY(12px) rotate(-8deg)'],
          [0.56, 'translateY(12px) rotate(4deg)'],
          [0.66, 'translateY(12px)'],
          [0.84, 'none'],
          [1, 'none'],
        ],
      }),
      // a slow slide forward and back, leaving a shiny trail
      glide: move(3600, {
        all: [
          [0, 'none'],
          [0.4, 'translateX(-22px)'],
          [0.55, 'translateX(-22px)'],
          [1, 'none'],
        ],
        body: rock(4, 0.05, 0, 1, (v) => `scale(${1 + v},${1 - v * 0.6})`),
        shell: rock(4, -3),
        stalkA: hold('rotate(-10deg)', 0.02, 0.5, 0.1),
        stalkB: hold('rotate(-8deg)', 0.02, 0.5, 0.1),
        trail: [
          [0, 'scaleX(0)', 0],
          [0.08, 'scaleX(.1)', 0.9],
          [0.4, 'scaleX(.8)', 0.9],
          [0.75, 'scaleX(.6)', 0.5],
          [0.95, 'scaleX(.3)', 0],
          [1, 'scaleX(0)', 0],
        ],
      }),
      // its eyes look everywhere at once
      looking: move(2400, {
        stalkA: rock(2, 20),
        stalkB: rock(2, -17),
      }),
    },
  },

  snake: {
    fidgets: [
      blink,
      move(600, { tongue: rock(2, 0.4, 0, 1, (v) => `scaleX(${1 - Math.abs(v) * (v > 0 ? 2 : 0)})`) }),
      move(800, { tail: rock(2, 9) }),
      move(1400, { head: rock(1, 4) }),
    ],
    acts: {
      // sways to music only it can hear
      sway: move(3200, {
        head: rock(3, 10),
        tail: rock(6, 10),
        note: float(0.12, 0.75, 6, -20),
        eyes: shut(0.2, 0.8),
      }),
      hiss: move(1900, {
        head: [
          [0, 'none'],
          [0.2, 'rotate(8deg)'],
          [0.32, 'translate(-7px,3px) rotate(-7deg)'],
          [0.75, 'translate(-7px,3px) rotate(-7deg)'],
          [1, 'none'],
        ],
        tongue: [
          [0, 'none'],
          [0.2, 'scale(.1)'],
          [0.34, 'scale(1.35)'],
          [0.42, 'scale(1.35) rotate(9deg)'],
          [0.5, 'scale(1.35) rotate(-9deg)'],
          [0.58, 'scale(1.35) rotate(9deg)'],
          [0.66, 'scale(1.35) rotate(-9deg)'],
          [0.8, 'scale(.1)'],
          [1, 'none'],
        ],
      }),
      rattle: move(1700, {
        tail: rock(9, 13),
        all: shuffleX(9, 0.9),
        head: hold('rotate(7deg)', 0, 1, 0.12),
      }),
      nap: move(4200, {
        head: hold('translate(3px,24px) rotate(-7deg)', 0, 0.96, 0.14),
        eyes: shut(0.08, 0.86),
        tongue: hold('scale(.05)', 0.02, 0.92, 0.05),
        ...snore(0.18, 0.88),
      }),
    },
  },

  dragon: {
    fidgets: [
      blink,
      move(1000, { tail: rock(1, 7) }),
      move(900, { whisker: rock(2, 9) }),
      move(800, { claw: rock(2, 7) }),
    ],
    acts: {
      fire: move(2200, {
        head: [
          [0, 'none'],
          [0.25, 'translate(4px,-1px) rotate(10deg)'],
          [0.36, 'translate(-5px,1px) rotate(-6deg)'],
          [0.75, 'translate(-5px,1px) rotate(-6deg)'],
          [1, 'none'],
        ],
        fire: [
          [0, 'scale(.1)', 0],
          [0.32, 'scale(.1)', 0],
          [0.42, 'scale(1.05,1)', 1],
          [0.5, 'scale(.85,1.15)', 1],
          [0.58, 'scale(1.1,.95)', 1],
          [0.66, 'scale(.9,1.12)', 1],
          [0.74, 'scale(1,.9)', 1],
          [0.82, 'scale(.3)', 0],
          [1, 'scale(.1)', 0],
        ],
        tongue: hold('scale(.6)', 0.3, 0.85),
        all: hold('scale(1.03,.98)', 0.28, 0.85),
      }),
      wave: move(2000, {
        claw: rock(5, 14),
        head: hold('rotate(5deg)', 0, 1, 0.12),
        tail: rock(2, 8),
      }),
      // rears up and shakes its mane
      roar: move(2200, {
        all: [
          [0, 'none'],
          [0.2, 'scale(1.06,.9)'],
          [0.38, 'scale(.96,1.1)'],
          [0.75, 'scale(.97,1.08)'],
          [1, 'none'],
        ],
        head: rock(5, 5, 0.32, 0.8),
        whisker: rock(5, 12, 0.32, 0.8),
        tongue: hold('scale(1.25)', 0.3, 0.82),
        tail: hold('rotate(12deg)', 0.25, 0.85),
      }),
      nap: move(4200, {
        head: hold('translate(-2px,9px) rotate(-9deg)', 0, 0.96, 0.12),
        eyes: shut(0.08, 0.88),
        tail: hold('rotate(-8deg)', 0, 0.96, 0.2),
        ...snore(0.16, 0.88),
      }),
    },
  },

  bat: {
    fly: { wingA: rock(4, 16), wingB: rock(4, -16) },
    fidgets: [
      blink,
      move(700, {
        wingA: rock(2, 13, 0, 1, (v) => `rotate(${v > 0 ? v : v * 0.6}deg)`),
        wingB: rock(2, -13, 0, 1, (v) => `rotate(${v < 0 ? v : v * 0.6}deg)`),
      }),
    ],
    acts: {
      // one loop in the air
      loop: move(1900, {
        all: [
          [0, 'none'],
          [0.15, 'translateY(6px)'],
          [0.35, 'translate(-62px,-64px) rotate(-90deg)'],
          [0.5, 'translate(0,-118px) rotate(-180deg)'],
          [0.65, 'translate(62px,-64px) rotate(-270deg)'],
          [0.85, 'translateY(6px) rotate(-360deg)'],
          [1, 'rotate(-360deg)'],
        ],
        wingA: rock(5, 16),
        wingB: rock(5, -16),
      }),
      // hangs upside down for a rest
      hang: move(4000, {
        all: [
          [0, 'none'],
          [0.14, 'translateY(-126px) rotate(-180deg)'],
          [0.3, 'translateY(-126px) rotate(-176deg)'],
          [0.5, 'translateY(-126px) rotate(-184deg)'],
          [0.7, 'translateY(-126px) rotate(-176deg)'],
          [0.84, 'translateY(-126px) rotate(-180deg)'],
          [1, 'rotate(-360deg)'],
        ],
        wingA: hold('scale(.42,.92) rotate(-24deg)', 0.08, 0.9, 0.08),
        wingB: hold('scale(.42,.92) rotate(24deg)', 0.08, 0.9, 0.08),
        eyes: shut(0.26, 0.76),
      }),
      squeak: move(1800, {
        echo: [
          [0, 'scale(.3)', 0],
          [0.16, 'scale(.3)', 0],
          [0.3, 'scale(.8)', 1],
          [0.45, 'scale(1.15)', 0],
          [0.5, 'scale(.3)', 0],
          [0.62, 'scale(.8)', 1],
          [0.8, 'scale(1.15)', 0],
          [1, 'scale(.3)', 0],
        ],
        all: oneThenOther(jump(8, 0.08, 0.45), jump(8, 0.45, 0.85)),
        wingA: rock(4, 12),
        wingB: rock(4, -12),
      }),
      // flutters up and floats back down
      flutter: move(2200, {
        all: [
          [0, 'none'],
          [0.4, 'translateY(-34px)'],
          [0.55, 'translate(-8px,-34px) rotate(-5deg)'],
          [0.75, 'translate(7px,-16px) rotate(5deg)'],
          [1, 'none'],
        ],
        wingA: rock(7, 20, 0, 0.6),
        wingB: rock(7, -20, 0, 0.6),
      }),
    },
  },

  owl: {
    fly: {
      wingA: rock(3, 22, 0, 0.8, (v) => `rotate(${v ? 34 + v : 0}deg)`),
      wingB: rock(3, 22, 0, 0.8, (v) => `rotate(${v ? -34 - v : 0}deg)`),
    },
    fidgets: [
      // both eyes shut for a moment
      move(300, {
        lids: [
          [0, 'none', 0],
          [0.2, 'none', 1],
          [0.75, 'none', 1],
          [1, 'none', 0],
        ],
      }),
      move(1300, { head: rock(1, 9) }),
      move(1000, { pupils: shuffleX(1, 3.5) }),
      move(600, { earA: rock(2, 8), earB: rock(2, -8) }),
    ],
    acts: {
      // tilts its head a long way, then turns it right round, as if owls could
      spin: move(2600, {
        head: [
          [0, turnHead(0)],
          [0.18, turnHead(28)],
          [0.32, turnHead(28)],
          [0.75, turnHead(-368)],
          [0.86, turnHead(-356)],
          [1, turnHead(-360)],
        ],
      }),
      ruffle: move(1700, {
        wingA: rock(4, 20, 0, 1, (v) => `rotate(${v ? 24 + v * 0.5 : 0}deg)`),
        wingB: rock(4, 20, 0, 1, (v) => `rotate(${v ? -24 - v * 0.5 : 0}deg)`),
        all: rock(6, 0.03, 0, 1, (v) => `scale(${v ? 1.06 + v : 1},${v ? 1.02 : 1})`),
        head: shuffleX(6, 1.6),
      }),
      // nods off, and wakes with a start
      doze: move(4600, {
        lids: [
          [0, 'none', 0],
          [0.1, 'none', 1],
          [0.8, 'none', 1],
          [0.82, 'none', 0],
          [1, 'none', 0],
        ],
        head: [
          [0, 'none'],
          [0.2, 'translateY(4px) rotate(-7deg)'],
          [0.45, 'translateY(5px) rotate(-11deg)'],
          [0.6, 'translateY(4px) rotate(-8deg)'],
          [0.8, 'translateY(6px) rotate(-13deg)'],
          [0.84, 'translateY(-4px) rotate(3deg)'],
          [1, 'none'],
        ],
        pupils: [
          [0, 'none'],
          [0.81, 'none'],
          [0.84, 'scale(.75)'],
          [0.94, 'scale(.75)'],
          [1, 'none'],
        ],
        all: [
          [0, 'none'],
          [0.8, 'none'],
          [0.84, 'translateY(-9px)'],
          [0.9, 'none'],
          [1, 'none'],
        ],
        ...snore(0.16, 0.78),
      }),
      hoot: move(2000, {
        beak: rock(2, 0.22, 0.12, 0.8, (v) => `scale(${1 + Math.abs(v)},${1 + v})`),
        head: [
          [0, 'none'],
          [0.14, 'translateY(-3px)'],
          [0.3, 'translateY(2px)'],
          [0.46, 'translateY(-3px)'],
          [0.7, 'translateY(2px)'],
          [1, 'none'],
        ],
        note: float(0.12, 0.85, 8, -16),
        all: hold('scale(1.05,.98)', 0.05, 0.85, 0.12),
      }),
    },
  },

  mouse: {
    fidgets: [
      blink,
      move(600, { nose: bob(3, 1.2), whiskers: rock(3, 5) }),
      move(900, { tail: rock(1, 7) }),
      move(500, { earA: rock(2, 6), earB: rock(2, -6) }),
    ],
    acts: {
      // washes its face with both paws
      wash: move(2600, {
        paws: [
          [0, 'translateY(14px)', 0],
          [0.1, 'translateY(4px)', 1],
          [0.22, 'translateY(-8px)', 1],
          [0.34, 'translateY(4px)', 1],
          [0.46, 'translateY(-9px)', 1],
          [0.58, 'translateY(4px)', 1],
          [0.7, 'translateY(-8px)', 1],
          [0.84, 'translateY(6px)', 1],
          [0.92, 'translateY(14px)', 0],
          [1, 'translateY(14px)', 0],
        ],
        legs: hold('translateY(-6px) scale(.8,.1)', 0.02, 0.95, 0.08),
        head: rock(3, 4, 0.1, 0.86),
        eyes: shut(0.12, 0.86),
      }),
      // nibbles a piece of cheese until it's gone
      cheese: move(3400, {
        cheese: [
          [0, 'translate(-14px,8px) scale(.4)', 0],
          [0.1, 'translate(6px,-6px) scale(1)', 1],
          [0.3, 'translate(7px,-7px) scale(.85)', 1],
          [0.5, 'translate(8px,-9px) scale(.65)', 1],
          [0.7, 'translate(9px,-11px) scale(.4)', 1],
          [0.82, 'translate(10px,-14px) scale(.1)', 0],
          [1, 'translate(-14px,8px) scale(.4)', 0],
        ],
        head: rock(9, 2.4, 0.12, 0.84),
        mouth: bob(9, 1.4, 0.12, 0.84),
        tail: rock(3, 7),
      }),
      // scurries left and right
      scurry: move(1700, {
        all: [
          [0, 'none'],
          [0.1, 'translateX(5px) scale(1.05,.95)'],
          [0.35, 'translateX(-28px) rotate(-3deg)'],
          [0.45, 'translateX(-28px)'],
          [0.75, 'translateX(16px) rotate(3deg)'],
          [1, 'none'],
        ],
        tail: rock(5, 9),
        whiskers: rock(4, 6),
      }),
      // stands up for a look round
      stand: move(2400, {
        all: hold('translate(-4px,-7px) rotate(17deg)', 0, 1, 0.16),
        head: [
          [0, 'none'],
          [0.2, 'rotate(-12deg)'],
          [0.45, 'rotate(6deg)'],
          [0.7, 'rotate(-14deg)'],
          [1, 'none'],
        ],
        nose: bob(6, 1.4, 0.15, 0.85),
        whiskers: rock(6, 5, 0.15, 0.85),
        tail: rock(2, 8),
      }),
    },
  },

  parrot: {
    fly: { wing: rock(4, 24, 0, 0.85, (v) => `rotate(${v ? -40 - v : 0}deg)`) },
    fidgets: [
      blink,
      move(1000, { head: rock(1, 8) }),
      move(500, { tail: rock(2, 5) }),
      move(500, { jaw: rock(2, 6), wing: rock(1, -4) }),
    ],
    acts: {
      // bobs its head to a tune
      dance: move(2800, {
        head: rock(5, 11, 0, 1, (v) => `translate(${-Math.abs(v) * 0.3}px,${v * 0.4}px) rotate(${v}deg)`),
        all: rock(5, 4),
        footA: step(5, 4),
        footB: step(5, 4, true),
        note: float(0.1, 0.6, -6, -14),
        note2: float(0.4, 0.95, -6, -18),
      }),
      flap: move(1700, {
        wing: rock(5, 24, 0, 1, (v) => `rotate(${v ? -40 - v : 0}deg)`),
        all: jump(18, 0.2, 0.9),
        tail: rock(3, 5),
      }),
      squawk: move(1700, {
        head: [
          [0, 'none'],
          [0.18, 'rotate(10deg)'],
          [0.3, 'translate(-4px,2px) rotate(-8deg)'],
          [0.42, 'rotate(2deg)'],
          [0.56, 'translate(-4px,2px) rotate(-8deg)'],
          [1, 'none'],
        ],
        beak: [
          [0, 'none'],
          [0.24, 'none'],
          [0.3, 'scale(1.14)'],
          [0.42, 'none'],
          [0.56, 'scale(1.14)'],
          [0.72, 'none'],
          [1, 'none'],
        ],
        note2: float(0.25, 0.85, -8, -16),
        wing: rock(3, -6, 0.2, 0.8),
      }),
      // turns to tidy the feathers on its wing
      preen: move(2600, {
        head: [
          [0, 'none'],
          [0.2, 'translate(2px,5px) rotate(-34deg)'],
          [0.32, 'translate(2px,8px) rotate(-38deg)'],
          [0.44, 'translate(2px,5px) rotate(-33deg)'],
          [0.56, 'translate(2px,8px) rotate(-38deg)'],
          [0.68, 'translate(2px,5px) rotate(-33deg)'],
          [1, 'none'],
        ],
        eyes: shut(0.16, 0.78),
        wing: rock(3, -7, 0.2, 0.75),
      }),
    },
  },

  otter: {
    fidgets: [
      blink,
      move(700, { nose: bob(3, 1.1), whiskers: rock(3, 4) }),
      move(1100, { tail: rock(1, 8) }),
      move(800, { footA: rock(2, -7), footB: rock(2, 6) }),
    ],
    acts: {
      // rocks like a little boat
      rock: move(2800, {
        all: rock(3, 9),
        head: rock(3, -6),
        tail: rock(3, -9),
        footA: rock(3, 6),
        footB: rock(3, 6),
      }),
      // taps its shell open with a pebble, and has what's inside
      snack: move(3800, {
        pebble: [
          [0, 'translate(16px,-8px) scale(.3)', 0],
          [0.08, 'translate(8px,-10px)', 1],
          // (three knocks: up, and down on the shell)
          ...[0.16, 0.26, 0.36].flatMap((a) => [
            [a - 0.04, 'translate(8px,-12px)', 1],
            [a, 'translate(-6px,4px)', 1],
          ]),
          [0.44, 'translate(8px,-10px)', 1],
          [0.5, 'translate(18px,-8px) scale(.3)', 0],
          [1, 'translate(16px,-8px) scale(.3)', 0],
        ],
        pawB: [
          [0, 'none'],
          // (the paw that has it goes along)
          ...[0.16, 0.26, 0.36].flatMap((a) => [
            [a - 0.04, 'rotate(13deg)'],
            [a, 'rotate(-8deg)'],
          ]),
          [0.48, 'none'],
          [1, 'none'],
        ],
        shell: [
          [0, 'none', 1],
          // (it jumps a little at each knock)
          ...[0.16, 0.26, 0.36].flatMap((a) => [
            [a, 'none', 1],
            [a + 0.02, 'translateY(3px) scale(1.06,.9)', 1],
            [a + 0.05, 'none', 1],
          ]),
          [0.48, 'none', 1],
          [0.56, 'translate(-7px,-6px)', 1],
          [0.8, 'translate(-7px,-6px)', 1],
          [0.88, 'none', 1],
          [1, 'none', 1],
        ],
        pawA: hold('rotate(-7deg)', 0.48, 0.88),
        nose: bob(6, 1.7, 0.56, 0.86),
        whiskers: rock(6, 5, 0.56, 0.86),
        eyes: shut(0.6, 0.86),
        footA: rock(3, -9, 0.6, 0.96),
        footB: rock(3, 8, 0.6, 0.96),
      }),
      // right over and round, as otters do
      roll: move(2000, {
        all: [
          [0, 'none'],
          [0.12, 'scale(1.08,.86)'],
          ...along(
            (u) =>
              `translate(${-14 * Math.sin(u * Math.PI)}px,${-88 * u * (1 - u) - 40}px) rotate(${-360 * u}deg) translateY(40px)`,
            0.18,
            0.76,
            12
          ),
          [0.77, 'none'],
          [0.84, 'scale(1.1,.86)'],
          [1, 'none'],
        ],
        tail: hold('rotate(-14deg)', 0.1, 0.86, 0.1),
        eyes: shut(0.2, 0.74),
      }),
      // claps, with its feet
      clap: move(2200, {
        footA: rock(5, 13, 0, 1, (v) => `rotate(${v ? -13 - v : 0}deg)`),
        footB: rock(5, 11, 0, 1, (v) => `rotate(${v ? 11 + v : 0}deg)`),
        head: rock(2, 5),
        tail: rock(5, 4),
        all: rock(5, 1.6),
      }),
    },
  },

  skunk: {
    fidgets: [
      blink,
      move(700, { nose: bob(3, 1.2) }),
      move(600, { ear: rock(2, 9) }),
      move(1300, { tail: rock(1, 7) }),
    ],
    acts: {
      // stamps its front feet, as skunks do for a warning
      stomp: move(2100, {
        legA: step(5, 8),
        legB: step(5, 8, true),
        all: rock(5, 1.8),
        tail: hold('rotate(-12deg) scale(1.05)', 0, 1, 0.12),
        head: hold('rotate(6deg)', 0, 1, 0.1),
      }),
      // ... and what comes after a warning. It fans it away, very sorry
      whiff: move(3400, {
        tail: [
          [0, 'none'],
          [0.12, 'rotate(-16deg)'],
          [0.2, 'rotate(9deg)'],
          [0.42, 'rotate(5deg)'],
          ...[0.5, 0.58, 0.66, 0.74, 0.82].map((a, i) => [a, `rotate(${i % 2 ? -9 : 15}deg)`]),
          [0.92, 'none'],
          [1, 'none'],
        ],
        whiff: [
          [0, 'translate(-26px,14px) scale(.1)', 0],
          [0.17, 'translate(-26px,14px) scale(.1)', 0],
          [0.27, 'none', 0.95],
          [0.46, 'translate(4px,-6px) scale(1.12)', 0.95],
          [0.62, 'translate(16px,-14px) scale(1.25)', 0.7],
          [0.8, 'translate(36px,-24px) scale(1.4)', 0],
          [1, 'translate(-26px,14px) scale(.1)', 0],
        ],
        all: [
          [0, 'none'],
          [0.14, 'scale(1.04,.95)'],
          [0.2, 'translateX(-5px) scale(.98,1.03)'],
          [0.3, 'none'],
          [1, 'none'],
        ],
        eyes: shut(0.34, 0.84),
        head: [
          [0, 'none'],
          [0.24, 'none'],
          [0.36, 'rotate(9deg)'],
          [0.84, 'rotate(9deg)'],
          [1, 'none'],
        ],
        nose: bob(4, 1.3, 0.36, 0.7),
      }),
      // shows off its tail
      swish: move(2400, {
        tail: rock(3, 14),
        all: rock(3, -2),
        head: rock(3, 4),
      }),
      // a flower comes up, and it has to smell it
      sniff: move(3600, {
        flower: [
          [0, 'scale(.05)', 0],
          [0.05, 'scale(.05)', 1],
          [0.18, 'scale(1.12)', 1],
          [0.24, 'none', 1],
          [0.42, 'rotate(5deg)', 1],
          [0.56, 'rotate(-3deg)', 1],
          [0.7, 'rotate(5deg)', 1],
          [0.86, 'none', 1],
          [0.95, 'scale(.05)', 0],
          [1, 'scale(.05)', 0],
        ],
        head: [
          [0, 'none'],
          [0.26, 'none'],
          [0.36, 'translate(-4px,3px) rotate(-7deg)'],
          [0.68, 'translate(-4px,3px) rotate(-7deg)'],
          [0.78, 'rotate(8deg)'],
          [1, 'none'],
        ],
        nose: bob(7, 1.5, 0.34, 0.68),
        eyes: shut(0.42, 0.9),
        tail: [
          [0, 'none'],
          [0.68, 'none'],
          [0.76, 'rotate(10deg)'],
          [0.84, 'rotate(-8deg)'],
          [0.92, 'rotate(6deg)'],
          [1, 'none'],
        ],
      }),
    },
  },

  goat: {
    fidgets: [
      blink,
      move(600, { earA: rock(2, 11) }),
      move(600, { earB: rock(2, -12) }),
      move(1100, { mouth: shuffleX(3, 1.5), beard: rock(3, 5) }),
      move(500, { tail: rock(3, 12) }),
    ],
    acts: {
      // paws the ground, puts its head down and charges
      charge: move(2600, {
        legB: [
          [0, 'none'],
          // (three stamps, as a warning)
          ...[0.08, 0.2, 0.32].flatMap((a) => [
            [a, 'translateY(-6px) rotate(14deg)'],
            [a + 0.06, 'rotate(-12deg)'],
          ]),
          [0.44, 'none'],
          [1, 'none'],
        ],
        head: [
          [0, 'none'],
          [0.12, 'rotate(-13deg)'],
          [0.42, 'rotate(-16deg)'],
          [0.56, 'rotate(-20deg)'],
          [0.62, 'rotate(6deg)'],
          [0.74, 'none'],
          [1, 'none'],
        ],
        all: [
          [0, 'none'],
          [0.38, 'none'],
          [0.45, 'translateX(9px) scale(1.05,.94)'],
          [0.56, 'translateX(-38px) rotate(-6deg)'],
          [0.6, 'translateX(-33px) rotate(4deg)'],
          [0.68, 'translateX(-33px)'],
          [0.78, 'translate(-22px,-9px)'],
          [0.86, 'translate(-10px,0)'],
          [0.93, 'translate(-4px,-6px)'],
          [1, 'none'],
        ],
        legA: rock(3, 12, 0.44, 0.6),
        legC: rock(3, -14, 0.44, 0.6),
        tail: rock(4, 12, 0.4, 0.8),
      }),
      // eats a tin can, as goats are said to
      can: move(3800, {
        can: [
          [0, 'translate(-20px,14px) scale(.4)', 0],
          [0.1, 'translate(-3px,-4px)', 1],
          [0.26, 'translate(1px,-4px) scale(.84,1)', 1],
          [0.42, 'translate(4px,-5px) scale(.64,.94)', 1],
          [0.56, 'translate(7px,-6px) scale(.4,.8)', 1],
          [0.64, 'translate(9px,-7px) scale(.1)', 0],
          [1, 'translate(-20px,14px) scale(.4)', 0],
        ],
        mouth: shuffleX(9, 2, 0.1, 0.8),
        beard: rock(9, 7, 0.1, 0.8),
        head: [
          [0, 'none'],
          [0.1, 'rotate(-4deg)'],
          [0.62, 'rotate(-3deg)'],
          [0.8, 'none'],
          // (and a small burp)
          [0.86, 'rotate(9deg)'],
          [0.9, 'rotate(-3deg)'],
          [1, 'none'],
        ],
        eyes: shut(0.83, 0.96),
        all: [
          [0, 'none'],
          [0.84, 'none'],
          [0.88, 'scale(1.05,.95)'],
          [0.93, 'scale(.98,1.02)'],
          [1, 'none'],
        ],
        earA: rock(5, 6, 0.14, 0.76),
      }),
      // kicks up its heels
      buck: move(2200, {
        all: [
          [0, 'none'],
          [0.1, 'scale(1.06,.88)'],
          [0.24, 'translateY(-20px) rotate(-17deg)'],
          [0.36, 'scale(1.06,.9)'],
          [0.5, 'translateY(-16px) rotate(13deg)'],
          [0.62, 'scale(1.06,.9)'],
          [0.76, 'translateY(-24px) rotate(-19deg)'],
          [0.9, 'scale(1.06,.9)'],
          [1, 'none'],
        ],
        legC: [
          [0, 'none'],
          [0.12, 'none'],
          [0.24, 'rotate(-34deg)'],
          [0.36, 'none'],
          [0.64, 'none'],
          [0.76, 'rotate(-38deg)'],
          [0.88, 'none'],
          [1, 'none'],
        ],
        legA: hold('rotate(20deg)', 0.38, 0.62, 0.1),
        legB: hold('rotate(26deg)', 0.38, 0.62, 0.1),
        beard: rock(5, 10),
        tail: rock(6, 14),
      }),
      // says what goats say, at length
      bleat: move(2200, {
        head: [
          [0, 'none'],
          [0.14, 'rotate(15deg)'],
          ...Array.from({ length: 14 }, (_, i) => [0.18 + i * 0.045, `rotate(${i % 2 ? 12 : 17}deg)`]),
          [0.9, 'none'],
          [1, 'none'],
        ],
        mouth: [
          [0, 'none'],
          [0.14, 'none'],
          ...Array.from({ length: 14 }, (_, i) => [0.18 + i * 0.045, `scale(1.05,${i % 2 ? 1 : 1.5})`]),
          [0.86, 'none'],
          [1, 'none'],
        ],
        baa: [
          [0, 'scale(.4)', 0],
          [0.15, 'scale(.4)', 0],
          // (the lines come out and fade, four times)
          ...[0.2, 0.36, 0.52, 0.68].flatMap((a) => [
            [a, 'scale(.8)', 1],
            [a + 0.1, 'scale(1.15)', 1],
            [a + 0.13, 'scale(1.25)', 0],
          ]),
          [1, 'scale(.4)', 0],
        ],
        beard: rock(8, 11, 0.16, 0.82),
        eyes: shut(0.16, 0.8),
        tail: rock(5, 9, 0.2, 0.8),
      }),
    },
  },
};
