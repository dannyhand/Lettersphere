// Who's in Silk Yard, in pixel art: a young elephant in its festive best, a goat who eats whatever hangs low enough, and parakeets. Each is made of round parts
// (js/pixel-beasts.js). The cat is one of Alleycat's (js/alley-cats.js).
//
// Their places are in heights of their own, from the ground under their middle: x to the right, y up. They look to the left.
import { colours } from './pixel-paint.js';
import { ball, beastDots, keeper, limb, point } from './pixel-beasts.js';

// ---------------- colours ----------------
// each from dark to light, as they are with the low sun behind them
const HIDE = colours('#2f2048 #463460 #614e7c #82709c #a898ba #d2c6d8');
const INSIDE = colours('#5a3058 #86486e #b46a84 #dc94a0');
const CLOTH = colours('#8e1456 #c81f78 #f0489c #ff8cc0');
const THREAD = colours('#a8541e #e0902a #ffc23e #ffe58c');
const FLOWER = colours('#b8431c #ec7a18 #ffa726 #ffd050 #ffee9c');
const FLEECE = colours('#6c4a72 #a07c98 #d0b0b8 #f2dcd2 #fff6e8');
const PATCH = colours('#4a2340 #743a48 #a25c52 #cc8660 #eab27e');
const HORN = colours('#4c3048 #80605e #b89a82');
const GREEN = colours('#1d4a3a #2c7a40 #54ac48 #94d85c #d0f08e');
const ROSE = colours('#a82a4e #e0526a #ff8a80');
export const PINK = [255, 150, 190]; // the light that comes off the silk, along their left edges
export const SUN = [255, 214, 140]; // ...and the sun's, along their right ones
const INK = { k: [30, 16, 40], w: [255, 255, 255], p: [240, 130, 160], r: [214, 60, 90], t: [250, 232, 220], y: [255, 206, 90], h: [70, 40, 66] }; // prettier-ignore
const LIGHT = { left: PINK, right: SUN, top: SUN, strong: 0.5 };
/** An animal's dots, `one` dots high. */
const made = (parts, one, marks = []) => beastDots(parts, one, { light: LIGHT, marks, sun: [0.16, 0.26], ink: [40, 14, 50] }); // prettier-ignore
/** Two parts, on the left and on the right: part(-1) and part(1). */
const both = (part) => [part(-1), part(1)].flat();

// ---------------- the young elephant ----------------
// How it holds its trunk: the points that go through its middle.
const TRUNKS = {
  low: [[-0.34, 0.6], [-0.44, 0.44], [-0.52, 0.27], [-0.62, 0.2], [-0.69, 0.27]], // prettier-ignore
  out: [[-0.34, 0.6], [-0.48, 0.47], [-0.66, 0.42], [-0.8, 0.5], [-0.84, 0.63]], // prettier-ignore
  up: [[-0.34, 0.62], [-0.52, 0.56], [-0.72, 0.66], [-0.8, 0.88], [-0.74, 1.08]], // prettier-ignore
};
/** Points between two rows of them, t of the way. */
const halfway = (a, b, t) => a.map((p, n) => p.map((c, k) => c + (b[n][k] - c) * t));
/**
 * The young elephant, `one` dots high. trunk: how high it holds its trunk (0: low, 1: out, 2: up over its head), curl: how far the trunk's end is rolled in (-1 to 1), ear: how
 * far its ears are out (0 to 1), step: where it is in a stride (0 to 1; null: it stands), shut: are its eyes shut? glad: is its mouth open? tail: -1 to 1.
 */
export const elephantStands = keeper((one, trunk, curl, ear, step, shut, glad, tail) => {
  const nose = trunk < 1 ? halfway(TRUNKS.low, TRUNKS.out, trunk) : halfway(TRUNKS.out, TRUNKS.up, trunk - 1); // prettier-ignore
  const [tip, before] = [nose[4], nose[3]];
  nose[4] = [tip[0] + curl * 0.06, tip[1] + curl * 0.02];
  nose[3] = [before[0] + curl * 0.02, before[1]];
  /** A leg at x, `at` of a stride after the first. far: one on its other side. */
  const leg = (x, at, far) => {
    const a = step == null ? 0 : (step + at) * Math.PI * 2;
    const swing = step == null ? 0 : Math.cos(a) * 0.055;
    const lift = step == null ? 0 : Math.max(0, Math.sin(a)) * 0.05;
    const dim = far ? 0.2 : 0;
    const z = far ? -1 : 0.5;
    return [
      ...limb([[x, 0.46], [x + swing * 0.5, 0.24], [x + swing, 0.08 + lift]], 0.115, 0.1, z, HIDE, { dim }), // prettier-ignore
      ball(x + swing - 0.005, 0.055 + lift, 0.115, 0.058, z + 0.05, HIDE, { dim }),
    ];
  };
  const bob = step == null ? 0 : Math.abs(Math.sin(step * Math.PI * 2)) * 0.012;
  const wide = 0.15 + ear * 0.06; // its ears, seen from in front
  return made(
    [
      ...limb([[0.66, 0.66], [0.75, 0.56], [0.75 + tail * 0.05, 0.4]], 0.028, 0.018, -0.5, HIDE), // prettier-ignore
      ball(0.755 + tail * 0.055, 0.37, 0.03, 0.045, -0.4, HIDE, { dim: 0.3 }),
      ...leg(0.13, 0.5, true),
      ...leg(0.43, 0, true),
      ball(0.24, 0.57 + bob, 0.38, 0.27, 0, HIDE),
      ball(0.46, 0.57 + bob, 0.25, 0.265, 0.05, HIDE),
      ball(0.0, 0.57 + bob, 0.24, 0.26, 0.05, HIDE),
      ...leg(-0.03, 0, false),
      ...leg(0.53, 0.5, false),
      // the cloth on its back, with a golden edge, and a flower in its middle
      ball(0.27, 0.665 + bob, 0.235, 0.215, 0.62, THREAD, { flat: 0.4 }),
      ball(0.27, 0.68 + bob, 0.21, 0.205, 0.68, CLOTH, { flat: 0.3 }),
      ball(0.27, 0.66 + bob, 0.06, 0.06, 0.95, THREAD, { flat: 0.6, edge: false }),
      // a string of marigolds round its neck
      ...Array.from({ length: 9 }, (_, n) => {
        const a = (n / 8) * Math.PI;
        return ball(-0.27 - Math.cos(a) * 0.26, 0.56 - Math.sin(a) * 0.17 + bob, 0.044, 0.044, 1.1, n % 2 ? FLOWER : THREAD); // prettier-ignore
      }),
      // its ears, its head, and its cheeks
      ...both((s) => ball(-0.28 + s * (0.2 + wide * 0.72), 0.77 + bob - ear * 0.01, wide, 0.215, 0.9, HIDE, { flat: 0.3, dim: 0.06 })), // prettier-ignore
      ...both((s) => ball(-0.28 + s * (0.2 + wide * 0.72), 0.77 + bob - ear * 0.01, wide * 0.68, 0.15, 1.1, INSIDE, { flat: 0.5, edge: false })), // prettier-ignore
      ball(-0.28, 0.78 + bob, 0.225, 0.215, 1.4, HIDE),
      ...both((s) => ball(-0.28 + s * 0.075, 0.9 + bob, 0.13, 0.1, 1.42, HIDE)),
      ball(-0.3, 0.64 + bob, 0.165, 0.13, 1.45, HIDE),
      ...(glad ? [ball(-0.24, 0.53 + bob, 0.085, 0.062, 1.62, INSIDE, { flat: 0.8, dim: 0.3, edge: false }), ball(-0.24, 0.505 + bob, 0.055, 0.03, 1.7, ROSE, { flat: 0.8, edge: false })] : []), // prettier-ignore
      // (the painted patch on its forehead)
      point([[-0.35, 0.945 + bob], [-0.21, 0.945 + bob], [-0.28, 0.8 + bob]], 1.78, THREAD, { edge: false }), // prettier-ignore
      point([[-0.325, 0.935 + bob], [-0.235, 0.935 + bob], [-0.28, 0.84 + bob]], 1.8, CLOTH, { edge: false }), // prettier-ignore
      ...limb(nose.map(([x, y]) => [x, y + bob]), 0.088, 0.046, 1.85, HIDE, {}), // prettier-ignore
    ],
    one,
    [
      // (its eyes)
      ...both((s) => ({
        x: -0.28 + s * 0.135,
        y: 0.765 + bob,
        rows: shut ? (glad ? ['.kk.', 'k..k'] : ['k..k', '.kk.']) : ['.kk', 'wkk', 'kkk'],
        small: shut ? ['kk'] : ['wk', 'kk'],
        from: 36,
        ink: INK,
      })),
      ...both((s) => ({ x: -0.28 + s * 0.2, y: 0.675 + bob, rows: ['pp'], small: ['p'], from: 36, ink: INK })), // prettier-ignore
      // (its toenails)
      ...[-0.03, 0.53].flatMap((x) => (step == null && one > 30 ? [-0.065, 0, 0.055].map((a) => ({ x: x + a - 0.01, y: 0.025, rows: ['t'], ink: INK })) : [])), // prettier-ignore
    ]
  );
});

// How it holds its trunk when its head is seen from the side.
const SIDEWAYS = {
  low: [[-0.44, 0.7], [-0.57, 0.56], [-0.64, 0.38], [-0.68, 0.24], [-0.8, 0.22]], // prettier-ignore
  out: [[-0.44, 0.72], [-0.62, 0.62], [-0.8, 0.6], [-0.94, 0.7], [-0.93, 0.87]], // prettier-ignore
  up: [[-0.44, 0.76], [-0.64, 0.74], [-0.8, 0.88], [-0.83, 1.1], [-0.68, 1.22]], // prettier-ignore
};
/**
 * The young elephant as a shadow, `one` dots high: with its head from the side, as that's how anybody can tell what it is. (Its colours don't matter.) The rest: as for
 * elephantStands.
 */
export const elephantShade = keeper((one, trunk, curl, ear, step, tail) => {
  const nose = trunk < 1 ? halfway(SIDEWAYS.low, SIDEWAYS.out, trunk) : halfway(SIDEWAYS.out, SIDEWAYS.up, trunk - 1); // prettier-ignore
  nose[4] = [nose[4][0] + curl * 0.07, nose[4][1] + curl * 0.03];
  return made(
    [
      ...limb([[0.66, 0.66], [0.79, 0.58], [0.84 + tail * 0.05, 0.38]], 0.03, 0.022, 0, HIDE), // prettier-ignore
      ball(0.84 + tail * 0.06, 0.36, 0.04, 0.055, 0, HIDE),
      ball(0.24, 0.57, 0.38, 0.27, 0, HIDE),
      ball(0.46, 0.57, 0.25, 0.265, 0, HIDE),
      ball(0.0, 0.57, 0.24, 0.26, 0, HIDE),
      // its legs, in a stride
      ...[[-0.03, 0], [0.13, 0.5], [0.43, 0], [0.53, 0.5]].flatMap(([x, at]) => limb([[x, 0.46], [x + (step == null ? 0 : Math.cos((step + at) * 6.283) * 0.055), 0.06]], 0.11, 0.1, 0, HIDE)), // prettier-ignore
      // its head: a high forehead, a jaw, and an ear that stands off when it flaps
      ball(-0.27, 0.8, 0.2, 0.2, 0, HIDE),
      ball(-0.35, 0.87, 0.14, 0.13, 0, HIDE),
      ball(-0.33, 0.64, 0.13, 0.12, 0, HIDE),
      ball(-0.08 + ear * 0.03, 0.78 + ear * 0.09, 0.13 + ear * 0.05, 0.2, 0, HIDE, { turn: -0.04 - ear * 0.05 }), // prettier-ignore
      ...limb(nose, 0.095, 0.045, 0, HIDE), // prettier-ignore
    ],
    one
  );
});

// ---------------- the goat ----------------
/**
 * The goat, a kid, `one` dots high. tug: how hard it pulls at something (0 to 1; it leans back), chew: 0 or 1, ear: 0 or 1, up: how far it has lifted its head (0 to 1),
 * open: is its mouth open? shut: are its eyes?
 */
export const goatNibbles = keeper((one, tug, chew, ear, up, open, shut) => {
  const [lx, ly] = [tug * 0.07, -tug * 0.02];
  const [hx, hy] = [-0.33 + lx + up * 0.03, 0.66 + ly + up * 0.1];
  const gape = open ? 0.045 : 0;
  /** A leg from a hip at x. far: one on its other side. */
  const leg = (x, far, lean) => {
    const dim = far ? 0.18 : 0;
    const z = far ? -1 : 0.4;
    return [
      ...limb([[x + lx * 0.8, 0.36], [x + lean * 0.5, 0.2], [x + lean, 0.05]], 0.068, 0.042, z, FLEECE, { dim }), // prettier-ignore
      ball(x + lean - 0.008, 0.028, 0.05, 0.03, z + 0.05, HORN, { dim: 0.2 }),
    ];
  };
  return made(
    [
      ball(0.48 + lx, 0.6 + ly + (chew ? 0.01 : 0), 0.05, 0.08, 0.3, FLEECE, { turn: -0.06 }),
      ...leg(0.0, true, -0.04 - tug * 0.05),
      ...leg(0.3, true, 0.02 - tug * 0.06),
      ball(0.15 + lx, 0.45 + ly, 0.3, 0.19, 0, FLEECE),
      ball(0.32 + lx, 0.47 + ly, 0.18, 0.185, 0.05, FLEECE),
      ball(0.35 + lx, 0.52 + ly, 0.13, 0.12, 0.25, PATCH, { flat: 0.3 }),
      ball(0.12 + lx, 0.56 + ly, 0.09, 0.065, 0.32, PATCH, { flat: 0.3 }),
      ball(-0.07 + lx, 0.48 + ly, 0.17, 0.19, 0.05, FLEECE),
      ...leg(-0.1, false, -0.05 - tug * 0.05),
      ...leg(0.4, false, 0.02 - tug * 0.06),
      ...limb([[-0.1 + lx, 0.52 + ly], [(-0.2 + hx) / 2 + lx * 0.5, (0.58 + hy) / 2], [hx + 0.05, hy - 0.02]], 0.145, 0.13, 0.3, PATCH), // prettier-ignore
      // its horns, and ears that hang
      ...both((s) => limb([[hx + 0.02 + s * 0.065, hy + 0.15], [hx + 0.05 + s * 0.09, hy + 0.24], [hx + 0.12 + s * 0.095, hy + 0.29]], 0.038, 0.018, 1.3, HORN)), // prettier-ignore
      ...both((s) => limb([[hx + 0.02 + s * 0.16, hy + 0.09], [hx + 0.03 + s * (0.25 + ear * 0.03), hy + 0.02 + ear * 0.05], [hx + 0.03 + s * (0.235 + ear * 0.07), hy - 0.16 + ear * 0.08]], 0.045, 0.056, 1.2, PATCH)), // prettier-ignore
      ball(hx, hy + 0.03, 0.18, 0.165, 1, PATCH),
      ball(hx - 0.03, hy - 0.02, 0.1, 0.16, 1.25, FLEECE, { flat: 0.3 }), // (the white down its face)
      ball(hx - 0.05, hy - 0.105 - (open ? 0 : chew * 0.01), 0.112, 0.088, 1.4, FLEECE),
      ...(open ? [ball(hx - 0.045, hy - 0.185, 0.066, 0.05, 1.45, INSIDE, { flat: 0.8, dim: 0.2, edge: false })] : []), // prettier-ignore
      point([[hx - 0.07, hy - 0.17 - gape], [hx + 0.015, hy - 0.17 - gape], [hx - 0.02, hy - 0.27 - gape]], 1.3, FLEECE), // prettier-ignore
    ],
    one,
    [
      ...both((s) => ({ x: hx - 0.012 + s * 0.105, y: hy + 0.045, rows: shut ? ['k.k', '.k.'] : ['wk', 'kk'], small: shut ? ['kk'] : ['k', 'k'], from: 24, ink: INK })), // prettier-ignore
      { x: hx - 0.055, y: hy - 0.08, rows: ['p.p'], small: ['p'], from: 24, ink: INK },
      { x: hx - 0.055, y: hy - 0.13, rows: open ? ['k'] : ['kkk'], small: ['k'], from: 24, ink: INK },
    ]
  );
});
/** Where its mouth is, in heights of its own: [x, y]. */
export const GOAT_BITES = [-0.4, 0.54];
/** Where the end of the young elephant's trunk is when it holds it up: [x, y]. */
export const TRUNK_ENDS = [-0.72, 1.1];

// ---------------- parakeets ----------------
/** A parakeet on its perch, `one` dots high (without its tail, which hangs down behind). nod: how far it bows (0 to 1), turn: does it look back? shut: is its eye shut? */
export const parakeetSits = keeper((one, nod, turn, shut) => {
  const way = turn ? -1 : 1;
  const [hx, hy] = [-0.06 - nod * 0.12 + (turn ? 0.06 : 0), 0.76 - nod * 0.14];
  return made(
    [
      ...limb([[0.1, 0.24], [0.2, -0.2], [0.27, -0.66]], 0.1, 0.035, -0.4, GREEN, { dim: 0.1 }), // prettier-ignore
      ball(0.03, 0.36, 0.2, 0.33, 0, GREEN, { turn: -0.03 }),
      ball(0.13, 0.32, 0.13, 0.28, 0.3, GREEN, { turn: -0.05, dim: 0.14 }), // (its wing)
      ball(hx, hy, 0.2, 0.19, 0.6, GREEN),
      ball(hx, hy - 0.15, 0.19, 0.045, 0.85, ROSE, { edge: false, flat: 0.5 }),
      point([[hx - way * 0.15, hy + 0.06], [hx - way * 0.34, hy - 0.05], [hx - way * 0.15, hy - 0.1]], 1, ROSE), // prettier-ignore
    ],
    one,
    [
      {
        x: hx - way * 0.07,
        y: hy + 0.04,
        rows: shut ? ['kk'] : ['wk', 'kk'],
        small: ['k'],
        from: 14,
        ink: INK,
      },
    ]
  );
});
/** One in flight, `one` dots as it would be high if it sat. flap: -1 (its wings are down) to 1 (up). */
export const parakeetFlies = keeper((one, flap) =>
  made(
    [
      ...limb([[0.3, 0.02], [0.62, 0.06], [0.98, 0.04]], 0.09, 0.03, -0.3, GREEN, { dim: 0.1 }), // prettier-ignore
      ...limb([[0.04, 0.05], [0.1, 0.05 + flap * 0.28], [0.22, 0.05 + flap * 0.52]], 0.12, 0.05, -0.6, GREEN, { dim: 0.22 }), // prettier-ignore
      ball(0.06, 0, 0.32, 0.15, 0, GREEN),
      ball(-0.28, 0.06, 0.17, 0.15, 0.3, GREEN),
      point([[-0.4, 0.12], [-0.58, 0.02], [-0.4, -0.03]], 0.4, ROSE), // prettier-ignore
      ...limb([[-0.02, 0.05], [0.02, 0.05 + flap * 0.34], [0.16, 0.06 + flap * 0.62]], 0.15, 0.06, 0.6, GREEN), // prettier-ignore
    ],
    one,
    [{ x: -0.32, y: 0.09, rows: ['k'], ink: INK }]
  )
);
