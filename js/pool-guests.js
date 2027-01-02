// The guests of After Hours' pool: a hippo who's about to jump, an otter asleep in a doughnut, a crocodile with a book, a
// capybara with an orange on its head, a giraffe in swimming rings, a penguin who's the lifeguard, a raccoon, and some ducks.
// (js/backgrounds-after-hours.js puts them in and round the water. The cat is one of Alleycat's: js/alley-cats.js.)
//
// Their places are in metres from the water (or the ground) under their middle: x to the right, y up.
import { colours } from './pixel-paint.js';
import { ball, beastDots, keeper, limb, point } from './pixel-beasts.js';

// ---------------- colours ----------------
// each from dark to light, as they are at dusk by the light of the pool
const HIDE = colours('#4b3a58 #735873 #9c7a8e #c29fa6 #e3c8c0');
const SNOUT = colours('#8a6078 #b58690 #dcaca8 #f6d2c6');
const BROWN = colours('#33293a #55403f #7f5b48 #a97e5c #d3a97e');
const CREAM = colours('#857a78 #b3a594 #dccdaf #f6ead0 #fffaec');
const TAWNY = colours('#3d3038 #6a4c40 #98704f #c0956a #e2c08f');
const GREEN = colours('#173f34 #2a6138 #4a8a40 #7cb54e #b6da7c');
const BELLY = colours('#7f8a70 #b4b887 #e0dda4 #f8f4cc');
const GOLDEN = colours('#7a4f38 #b27a40 #e0a850 #f8cf78 #ffeaa8');
const PATCH = colours('#5a3434 #8a4f38 #b06c42 #cc8a54');
const INKY = colours('#101a2c #1c2b40 #30465a #50697a');
const WHITE = colours('#6d9098 #a3c0be #d6e6dc #f8fbf0 #ffffff');
const ORANGE = colours('#a8502c #dd7a30 #ffa242 #ffcb78');
const LEAF = colours('#1d6a4a #3f9c5e #7fd088');
const CORAL = colours('#a8444c #dc6a62 #ff9a84 #ffcbb0');
const SUNNY = colours('#b07a2c #e6ac3c #ffd75e #fff0a4');
const AQUA = colours('#1a7680 #2ba6a4 #58d0c4 #a8f0e0');
const GREY = colours('#2a3444 #46566a #6d8094 #9eb0ba #d0dad8');
const GLOW = [255, 196, 156]; // the sunset, along their right edges
const POOL = [126, 240, 222]; // ...and the pool, along their left ones
const INK = { k: [20, 20, 38], w: [255, 255, 255], p: [240, 140, 150], t: [255, 248, 226], o: [255, 150, 70], g: [30, 60, 74], a: [120, 226, 214], r: [226, 88, 84], y: [255, 214, 104] }; // prettier-ignore
const LIGHT = { left: POOL, right: GLOW, top: GLOW, strong: 0.34 };
/** An animal's dots, `one` dots to a metre. */
const made = (parts, one, marks = []) => beastDots(parts, one, { light: LIGHT, marks, ink: [12, 40, 52] });
/** Two parts, on the left and on the right: part(-1) and part(1). */
const both = (part) => [part(-1), part(1)].flat();

// ---------------- the hippo ----------------
const GUMS = colours('#6a2440 #a04058 #d06a78 #f09a9c');
/** Its head, its middle at (x, y). open: how far its mouth is open (0 to 1); shut: are its eyes shut? Gives { parts, marks }. */
function hippoHead(x, y, open, shut) {
  const wide = open > 0.3;
  return {
    parts: [
      ball(x, y + 0.14, 0.34, 0.27, 1, HIDE),
      ...both((s) => ball(x + s * 0.31, y + 0.35, 0.075, 0.085, 0.8, HIDE)),
      ...both((s) => ball(x + s * 0.17, y + 0.33, 0.1, 0.1, 1.3, HIDE)),
      ball(x, y - 0.06 + open * 0.05, 0.44, 0.21, 1.9, SNOUT),
      ...(wide
        ? [
            // (the inside of its mouth, its tongue, and its lower jaw)
            ball(x, y - 0.3, 0.37, 0.22, 1.5, GUMS, { flat: 0.9, dim: 0.34, edge: false }),
            ball(x, y - 0.4, 0.24, 0.12, 1.7, GUMS, { flat: 0.5, dim: -0.2, edge: false }),
            ball(x, y - 0.56, 0.4, 0.13, 1.8, SNOUT),
          ]
        : []),
    ],
    marks: [
      ...both((s) => ({ x: x + s * 0.17, y: y + 0.34, rows: shut ? (wide ? ['.kk.', 'k..k'] : ['kkk']) : ['wk', 'kk'], small: shut ? ['kk'] : ['k'], from: wide ? 24 : 12, ink: INK })), // prettier-ignore
      ...both((s) => ({ x: x + s * 0.16, y: y + 0.03 + open * 0.05, rows: ['kk'], small: ['k'], from: 12, ink: INK })), // prettier-ignore
      ...(wide
        ? // (its tusks, or a smile)
          both((s) => ({ x: x + s * 0.25, y: y - 0.45, rows: ['ttt', 'ttt', 'ttt'], small: ['tt', 'tt'], from: 30, ink: INK })) // prettier-ignore
        : [{ x, y: y - 0.16, rows: ['k.....k', '.kkkkk.'], small: ['kkk'], from: 12, ink: INK }]),
    ],
  };
}
/**
 * The hippo on the diving board, in swimming trunks and armbands. crouch: 0 to 1, arms: how high it holds them (0: at its sides, 1: up),
 * look: -1 to 1. climbs: which hand is up, if it's on a ladder (-1 or 1; 0: it isn't).
 */
export const hippoStands = keeper((one, crouch, arms, look, shut, climbs = 0) => {
  const y = -crouch * 0.22;
  /** How high it holds the arm on side s. */
  const held = (s) => (climbs ? (s === climbs ? 1 : 0.55) : arms);
  /** ...and the foot there, in metres. */
  const foot = (s) => (climbs ? (s === climbs ? 0 : 0.2) : 0);
  const head = hippoHead(look * 0.05, 1.5 + y, 0, shut);
  return made(
    [
      ...both((s) => ball(s * 0.25, 0.2 + foot(s), 0.2, 0.22, 0, HIDE)),
      ...both((s) => ball(s * 0.27, 0.06 + foot(s), 0.2, 0.08, 0.3, HIDE)),
      ball(0, 0.78 + y * 0.6, 0.58, 0.56, 0.2, HIDE),
      ball(0, 0.84 + y * 0.6, 0.44, 0.44, 0.4, SNOUT),
      ball(0, 0.47 + y * 0.5, 0.54, 0.26, 0.6, SUNNY),
      ball(0, 0.64 + y * 0.5, 0.52, 0.06, 0.72, CORAL, { flat: 0.6 }),
      ...both((s) =>
        limb([[s * 0.48, 1.08 + y], [s * (0.66 + held(s) * 0.1), 0.86 + y + held(s) * 0.5], [s * (0.6 + held(s) * 0.16), 0.6 + y + held(s) * 1.1]], 0.14, 0.12, 0.8, HIDE)), // prettier-ignore
      ...both((s) => ball(s * (0.64 + held(s) * 0.06), 0.9 + y + held(s) * 0.38, 0.19, 0.15, 1.2, CORAL)),
      ...head.parts,
    ],
    one,
    head.marks
  );
});
/** The hippo in the air: curled up into a ball, its arms round its knees. turn: how far round it has gone (0 to 1). */
export const hippoTucks = keeper((one, turn) => {
  const [c, s] = [Math.cos(turn * 6.283), Math.sin(turn * 6.283)];
  /** Turn a place round the middle of the ball. */
  const at = (x, y) => [x * c - y * s, 0.62 + x * s + y * c];
  const [hx, hy] = at(0, 0.3);
  const head = hippoHead(hx, hy - 0.12, 0, true);
  return made(
    [
      ball(0, 0.62, 0.62, 0.6, 0, HIDE),
      ball(...at(0, -0.34), 0.42, 0.26, 0.3, SUNNY),
      ...both((w) => ball(...at(w * 0.24, -0.16), 0.2, 0.22, 0.6, HIDE)),
      ...both((w) =>
        limb([at(w * 0.5, 0.16), at(w * 0.46, -0.1), at(w * 0.14, -0.2)], 0.13, 0.11, 1.9, HIDE)
      ),
      ...both((w) => ball(...at(w * 0.52, 0.06), 0.17, 0.15, 2.3, CORAL)),
      ...head.parts,
    ],
    one,
    head.marks
  );
});
/** The hippo in the water after its jump: its head, and its armbands. open: how wide its mouth is. */
export const hippoSwims = keeper((one, open, shut) => {
  const head = hippoHead(0, 0.34 + open * 0.2, open, shut);
  return made([...both((s) => ball(s * 0.66, 0.08, 0.2, 0.17, 0.5, CORAL)), ...both((s) => ball(s * 0.5, 0.02, 0.2, 0.14, 0.2, HIDE)), ...head.parts], one, head.marks); // prettier-ignore
});

// ---------------- who floats ----------------
/** The otter on its back in the swimming ring, its head on the left. breath: 0 or 1, tail: -1 to 1, awake: is it? */
export const otterDozes = keeper((one, breath, tail, awake) => {
  const b = breath * 0.02;
  return made(
    [
      ...limb([[0.5, 0.34], [0.78, 0.3], [0.98, 0.1], [1.08, -0.04 + tail * 0.05]], 0.12, 0.05, 0, BROWN), // prettier-ignore
      ball(0.08, 0.4 + b, 0.52, 0.19 + b, 0.3, BROWN),
      ball(0.06, 0.47 + b, 0.42, 0.13 + b, 0.6, TAWNY),
      ...both((s) => ball(0.6 + s * 0.05, 0.55 - s * 0.07, 0.09, 0.08, 0.9 - s * 0.1, BROWN)),
      ...both((s) => ball(-0.5 + s * 0.17, 0.74, 0.055, 0.055, 0.5, BROWN)),
      ball(-0.5, 0.6, 0.22, 0.19, 1, BROWN),
      ball(-0.5, 0.53, 0.13, 0.095, 1.3, CREAM),
      // a coconut on its tummy, and its paws round that
      ball(0.1, 0.66 + b, 0.12, 0.11, 1.1, BROWN),
      ball(0.1, 0.72 + b, 0.095, 0.04, 1.3, WHITE, { flat: 0.6 }),
      ...limb([[-0.26, 0.52 + b], [-0.1, 0.64 + b], [0.02, 0.63 + b]], 0.07, 0.06, 1.4, BROWN), // prettier-ignore
      ...limb([[0.12, 0.74 + b], [0.17, 0.92 + b]], 0.02, 0.02, 1.5, CORAL), // prettier-ignore
    ],
    one,
    [
      ...(awake
        ? both((s) => ({ x: -0.5 + s * 0.09, y: 0.65, rows: ['wk', 'kk'], small: ['k'], from: 14, ink: INK }))
        : [
            {
              x: -0.5,
              y: 0.645,
              rows: ['kkkkkkk', 'kakkkak', '.kk.kk.'],
              small: ['kkkk'],
              from: 17,
              ink: INK,
            },
          ]), // (sunglasses)
      { x: -0.5, y: 0.57, rows: ['kk'], small: ['k'], from: 14, ink: INK },
    ]
  );
});
/** The crocodile on its back on the air bed, its head on the left, reading. page: is it turning one? tail: -1 to 1. */
export const crocodileReads = keeper((one, page, tail, up) => {
  const y = up * 0.1;
  return made(
    [
      ...limb([[0.5, 0.3], [0.9, 0.26], [1.25, 0.12], [1.5, -0.02 + tail * 0.06]], 0.15, 0.04, 0, GREEN), // prettier-ignore
      ball(0.06, 0.3, 0.6, 0.18, 0.2, GREEN),
      ball(0.06, 0.37, 0.52, 0.13, 0.5, BELLY),
      ...limb([[0.42, 0.38], [0.62, 0.66], [0.86, 0.5]], 0.09, 0.08, 0.6, GREEN), // prettier-ignore
      ...limb([[0.36, 0.34], [0.64, 0.5], [0.92, 0.66]], 0.09, 0.085, 0.9, GREEN), // prettier-ignore
      ball(-0.6, 0.46 + y, 0.2, 0.16, 0.8, GREEN),
      ...limb([[-0.66, 0.5 + y], [-0.9, 0.56 + y], [-1.14, 0.56 + y]], 0.115, 0.08, 0.9, GREEN), // prettier-ignore
      ...limb([[-0.68, 0.43 + y], [-0.9, 0.48 + y], [-1.1, 0.49 + y]], 0.075, 0.05, 1, BELLY), // prettier-ignore
      ball(-0.54, 0.64 + y, 0.075, 0.07, 1.1, GREEN),
      ...limb([[-0.26, 0.4], [-0.2, 0.62], [-0.24, 0.8]], 0.06, 0.055, 1.6, GREEN), // prettier-ignore
      // its book
      point(
        [
          [-0.42, 0.72],
          [-0.34, 1.06],
          [-0.16, 0.74],
        ],
        1.4,
        CORAL
      ),
      point(
        [
          [-0.34, 1.06],
          [-0.08, 1.06],
          [-0.16, 0.74],
        ],
        1.4,
        CORAL
      ),
      point(
        [
          [-0.38, 0.76],
          [-0.31, 1.03],
          [-0.25, 0.76],
        ],
        1.45,
        WHITE
      ),
      ...(page
        ? [
            point(
              [
                [-0.25, 0.76],
                [-0.36, 1.1],
                [-0.2, 1.08],
              ],
              1.5,
              WHITE
            ),
          ]
        : []),
    ],
    one,
    [
      { x: -0.55, y: 0.66 + y, rows: ['wk', 'kk'], small: ['k'], from: 14, ink: INK },
      { x: -1.14, y: 0.62 + y, rows: ['k'], ink: INK },
    ]
  );
});
/** The capybara in the water up to its chin, an orange on its head. bob: 0 or 1, open: is an eye open? ear: 0 or 1. */
export const capybaraSoaks = keeper((one, open, ear) =>
  made(
    [
      ball(0.36, -0.02, 0.42, 0.25, 0, TAWNY),
      ball(0.02, 0.05, 0.3, 0.25, 0.2, TAWNY),
      ball(-0.06, 0.28, 0.24, 0.19, 0.6, TAWNY),
      // (its muzzle is long, high and blunt)
      ball(-0.24, 0.27, 0.2, 0.165, 0.7, TAWNY),
      ball(-0.37, 0.25, 0.15, 0.165, 0.8, TAWNY),
      ball(-0.47, 0.27, 0.06, 0.115, 1, BROWN),
      ball(0.1, 0.45 + ear * 0.02, 0.05, 0.05, 1, BROWN),
      ball(0.0, 0.47, 0.045, 0.04, 0.5, BROWN),
      ball(-0.08, 0.55, 0.115, 0.105, 0.9, ORANGE),
      ball(-0.02, 0.67, 0.055, 0.025, 1, LEAF, { turn: 0.06 }),
    ],
    one,
    [
      {
        x: -0.15,
        y: 0.35,
        rows: open ? ['kw', 'kk'] : ['k..k', '.kk.'],
        small: open ? ['k'] : ['kk'],
        from: 20,
        ink: INK,
      },
      { x: -0.48, y: 0.31, rows: ['k'], ink: INK },
      { x: -0.4, y: 0.15, rows: ['kkk'], small: ['k'], from: 20, ink: INK },
    ]
  )
);
/** The giraffe in the deep end, three swimming rings up its neck. look: -1 to 1, shut: are its eyes shut? chew: 0 or 1. */
export const giraffeStands = keeper((one, look, shut, chew) => {
  const lean = look * 0.12;
  const [hx, hy] = [0.02 + lean, 2.62];
  /** A point of its neck, u of the way up. */
  const neck = (u) => [0.06 * Math.sin(u * 2) + lean * u * u, u * 2.5];
  /** A swimming ring round its neck at u, in two colours. */
  const ring = (u, a, b) => {
    const [x, y] = neck(u);
    // (the half of it that's in front: seven round pieces, from left to right)
    return Array.from({ length: 7 }, (_, n) => {
      const t = (n / 6) * 2 - 1;
      return ball(
        x + t * 0.38,
        y - Math.sqrt(1 - t * t * 0.95) * 0.1,
        0.13,
        0.13,
        1.5 + Math.sqrt(1 - t * t * 0.95),
        n % 2 ? a : b
      );
    });
  };
  return made(
    [
      ...limb([0, 0.25, 0.5, 0.75, 1].map(neck), 0.27, 0.17, 0, GOLDEN), // prettier-ignore
      // its patches: how far up each is, and how far aside
      ...[[0.1, -0.1], [0.3, 0.12], [0.44, -0.1], [0.6, 0.06], [0.72, -0.08], [0.84, 0.07], [0.93, -0.05]].map(([u, a]) => {
        const [x, y] = neck(u);
        return ball(x + a, y, 0.075, 0.085, 0.9, PATCH, { flat: 0.5 });
      }), // prettier-ignore
      ...limb(
        [
          [0.14, 0.4],
          [0.3 + lean * 0.3, 1.3],
          [0.24 + lean * 0.9, 2.3],
        ],
        0.05,
        0.05,
        -0.2,
        PATCH
      ), // (its mane) prettier-ignore
      ...ring(0.24, CORAL, WHITE),
      ...ring(0.42, AQUA, WHITE),
      ...ring(0.59, SUNNY, CORAL),
      ball(hx, hy, 0.22, 0.19, 1, GOLDEN),
      ball(hx - 0.2 - chew * 0.01, hy - 0.11 - chew * 0.02, 0.2, 0.125, 1.2, CREAM),
      ...limb([[hx + 0.02, hy + 0.14], [hx + 0.04, hy + 0.34]], 0.035, 0.035, 0.9, (f) => (f > 0.6 ? BROWN : GOLDEN)), // prettier-ignore
      ...limb([[hx + 0.15, hy + 0.12], [hx + 0.19, hy + 0.31]], 0.035, 0.035, 0.8, (f) => (f > 0.6 ? BROWN : GOLDEN)), // prettier-ignore
      point(
        [
          [hx + 0.16, hy + 0.06],
          [hx + 0.46, hy + 0.13],
          [hx + 0.2, hy - 0.04],
        ],
        1.1,
        GOLDEN
      ),
    ],
    one,
    [
      { x: hx - 0.05, y: hy + 0.03, rows: shut ? ['kkk'] : ['kk', 'kk'], small: ['k'], from: 11, ink: INK },
      { x: hx - 0.33, y: hy - 0.07, rows: ['k'], ink: INK },
    ]
  );
});

// ---------------- who's on dry land ----------------
/** The penguin, sitting, in a lifeguard's cap with a whistle. flap: how high its flippers are (0 to 1), look: -1 to 1, blows: does it blow its whistle? */
export const penguinSits = keeper((one, flap, look, blows, shut) => {
  const x = look * 0.05;
  return made(
    [
      ...both((s) => ball(s * 0.13, 0.05, 0.11, 0.05, 1, ORANGE)),
      ball(0, 0.38, 0.27, 0.36, 0, INKY),
      ball(0, 0.34, 0.2, 0.3, 0.4, WHITE),
      ...both((s) => limb([[s * 0.24, 0.58], [s * (0.32 + flap * 0.1), 0.42 + flap * 0.28], [s * (0.3 + flap * 0.16), 0.22 + flap * 0.72]], 0.07, 0.05, 0.6, INKY)), // prettier-ignore
      ball(x, 0.8, 0.21, 0.18, 1, INKY),
      ...both((s) => ball(x + s * 0.08, 0.78, 0.085, 0.1, 1.2, WHITE)),
      point(
        [
          [x - 0.06, 0.76],
          [x + 0.06, 0.76],
          [x + look * 0.06, 0.66],
        ],
        2,
        ORANGE
      ),
      ball(x, 0.92, 0.2, 0.09, 1.4, CORAL),
      ball(x + look * 0.05, 0.885, 0.23, 0.035, 1.6, CORAL, { flat: 0.5 }),
      ball(0.02, 0.5, 0.045, 0.04, 1.3, SUNNY),
    ],
    one,
    both((s) => ({ x: x + s * 0.08, y: 0.8, rows: shut ? ['k'] : ['k', 'k'], small: ['k'], from: 14, ink: INK })) // prettier-ignore
      .concat(blows ? [{ x: x + 0.02, y: 0.68, rows: ['yy'], small: ['y'], from: 14, ink: INK }] : [])
  );
});
/** The raccoon, standing, with a glass that isn't its own. sip: 0 or 1, look: -1 to 1, tail: -1 to 1, wet: did it get splashed? */
export const raccoonSips = keeper((one, sip, look, tail, shut) => {
  const x = look * 0.04;
  return made(
    [
      ...limb([[0.16, 0.16], [0.4, 0.12], [0.58, 0.28 + tail * 0.03], [0.6 + tail * 0.04, 0.5]], 0.1, 0.085, -0.4, (f) => (Math.floor(f * 6) % 2 ? INKY : GREY)), // prettier-ignore
      ...both((s) => ball(s * 0.11, 0.06, 0.1, 0.06, 0.4, INKY)),
      ball(0, 0.32, 0.22, 0.28, 0, GREY),
      ball(0, 0.3, 0.14, 0.2, 0.3, CREAM),
      ...limb([[0.16, 0.44], [0.26, 0.32], [0.24, 0.2]], 0.055, 0.05, 0.5, GREY), // prettier-ignore
      ...limb([[-0.16, 0.44], [-0.27, 0.36 + sip * 0.06], [-0.2 + sip * 0.06, 0.4 + sip * 0.12]], 0.055, 0.055, 1.6, GREY), // prettier-ignore
      ball(x, 0.7, 0.24, 0.18, 1, GREY),
      ...both((s) => point([[x + s * 0.21, 0.74], [x + s * 0.2, 0.96], [x + s * 0.06, 0.84]], 0.95, GREY)), // prettier-ignore
      ...both((s) => ball(x + s * 0.1, 0.7, 0.085, 0.065, 1.3, INKY, { flat: 0.6 })),
      ball(x, 0.62, 0.1, 0.07, 1.4, CREAM),
      // the glass
      point([[-0.26 + sip * 0.07, 0.42 + sip * 0.12], [-0.28 + sip * 0.07, 0.58 + sip * 0.12], [-0.12 + sip * 0.07, 0.58 + sip * 0.12]], 2, ORANGE), // prettier-ignore
      point([[-0.26 + sip * 0.07, 0.42 + sip * 0.12], [-0.12 + sip * 0.07, 0.58 + sip * 0.12], [-0.14 + sip * 0.07, 0.42 + sip * 0.12]], 2, ORANGE), // prettier-ignore
    ],
    one,
    [
      ...both((s) => ({ x: x + s * 0.1, y: 0.71, rows: shut ? ['kk'] : ['w'], ink: INK })),
      { x, y: 0.65, rows: ['k'], ink: INK },
    ]
  );
});

// ---------------- ducks ----------------
/** The mother duck, swimming to the right. wag: -1 to 1. */
export const duckSwims = keeper((one, wag) =>
  made(
    [
      ball(0, 0.1, 0.23, 0.13, 0, WHITE),
      point([[-0.18, 0.14], [-0.33 - wag * 0.01, 0.27 + wag * 0.02], [-0.14, 0.22]], 0.1, WHITE), // prettier-ignore
      ball(-0.03, 0.14, 0.15, 0.085, 0.5, WHITE, { dim: 0.14, turn: 0.03 }),
      ...limb([[0.13, 0.16], [0.18, 0.28], [0.17, 0.38]], 0.07, 0.055, 0.4, WHITE), // prettier-ignore
      ball(0.18, 0.41, 0.085, 0.075, 0.8, WHITE),
      point([[0.24, 0.44], [0.36, 0.39], [0.24, 0.37]], 1, ORANGE), // prettier-ignore
    ],
    one,
    [{ x: 0.2, y: 0.43, rows: ['k'], ink: INK }]
  )
);
/** One of her little ones. */
export const ducklingSwims = keeper((one, wag) =>
  made(
    [
      ball(0, 0.06, 0.125, 0.085, 0, SUNNY),
      point([[-0.09, 0.09], [-0.17, 0.15 + wag * 0.01], [-0.07, 0.13]], 0.1, SUNNY), // prettier-ignore
      ball(0.075, 0.18, 0.075, 0.07, 0.6, SUNNY),
      point([[0.13, 0.2], [0.2, 0.17], [0.13, 0.15]], 0.9, ORANGE), // prettier-ignore
    ],
    one,
    [{ x: 0.095, y: 0.195, rows: ['k'], ink: INK }]
  )
);
