// The cardinals of Frosted Window: one sitting, puffed up against the cold, and one that flies. Made of round parts
// (js/round-parts.js), so they can be any size, look another way, sing, and beat their wings.
//
// Places are measured from the middle of the body, in halves of its width: x to the right, y up. They look to the left.
import { colours } from './pixel-paint.js';
import { partsSheet } from './round-parts.js';

// each from dark to light
const RED = colours('#7a1024 #ab1a2c #d8303a #f2574c #ff8f74');
const BUFF = colours('#6e5560 #93767a #b99b92 #dcc0ac #f4dfca');
const BEAK = colours('#c2561f #ee7d2c #ffb05a');
const MASK = colours('#1f1524 #332438 #4b3850');
const INK = [22, 14, 26];
const GLOW = [255, 226, 190];

/**
 * A cardinal on a branch, as dots: [column, row, colour] from the middle of its body (rows go down).
 *   q      half its body's width, in dots
 *   hen    she's brown, with a little red
 *   flip   looks to the right
 *   look   how far its head is turned away, -1 to 1
 *   sing   is its beak open?
 *   shut   are its eyes shut?
 *   flick  how far its tail is up, 0 to 1
 */
export function cardinalDots(
  q,
  { hen = false, flip = false, look = 0, sing = false, shut = false, flick = 0 } = {}
) {
  const s = partsSheet(q, { left: 2.1, up: 2.05, down: 1.5, seed: 3, light: flip ? -1 : 1 });
  const coat = hen ? BUFF : RED;
  const tail = [
    [0.55, -0.42],
    [1.25, -0.9 + flick * 0.3],
    [1.72, -1.24 + flick * 0.75],
  ];
  s.limb(tail, 0.24, 0.17, RED, hen ? 0.02 : 0.14);
  s.ball(0.12, -0.06, 0.98, 0.88, coat, { rough: 0.08 });
  s.ball(-0.28, -0.24, 0.62, 0.62, coat, { dim: -0.1 });
  // its wing, a little darker, with the tips of its long feathers
  s.ball(0.5, -0.06, 0.62, 0.42, hen ? RED : coat, { dim: hen ? 0.08 : 0.2, turned: -0.42 });
  const feathers = [
    [0.55, -0.22],
    [1.08, -0.56],
  ];
  s.limb(feathers, 0.16, 0.08, hen ? BUFF : coat, 0.3);
  const hx = -0.46 + look * 0.2;
  const lift = sing ? 0.08 : 0;
  const crest = [
    [hx - 0.34, 0.9 + lift],
    [hx + 0.34, 1.72 + lift * 2],
    [hx + 0.42, 0.72],
  ];
  s.corner(crest, hen ? RED : coat, 0.04);
  s.ball(hx, 0.64 + lift, 0.54, 0.48, coat, { dim: -0.04 });
  s.ball(hx - 0.34, 0.5 + lift, 0.24, 0.27, MASK, { dim: hen ? -0.3 : 0 });
  /** Its beak, or half of it: with its tip this high. */
  const beak = (top, tip, low) =>
    s.corner(
      [
        [hx - 0.36, top + lift],
        [hx - 0.86, tip + lift],
        [hx - 0.36, low + lift],
      ],
      BEAK
    );
  if (sing) {
    beak(0.82, 0.78, 0.52);
    beak(0.5, 0.26, 0.28);
  } else beak(0.74, 0.5, 0.34);
  s.edges(GLOW, INK, 0.4, 0.3);
  const [ex, ey] = [Math.round((hx - 0.06) * q), -Math.round((0.72 + lift) * q)];
  if (shut) for (const i of q > 6 ? [0, 1] : [0]) s.put(ex + i, ey + 1, INK);
  else {
    for (const i of q > 6 ? [0, 1] : [0]) for (const j of [0, 1]) s.put(ex + i, ey + j, INK);
    s.put(ex + (flip ? 1 : 0), ey, [255, 255, 255]);
  }
  // its feet
  for (const x of [-0.22, 0.12])
    for (let n = 0; n < 2; n++) s.put(Math.round(x * q), Math.round(0.9 * q) + n, MASK[1]);
  return s.list(flip);
}

/** A cardinal in the air, as dots: beat: where its wings are, 1 (up) to -1 (down). The rest as above. */
export function flyingDots(q, beat, { hen = false, flip = false } = {}) {
  const s = partsSheet(q, { left: 2.4, up: 2, down: 2, seed: 5, light: flip ? -1 : 1 });
  const coat = hen ? BUFF : RED;
  /** A wing, from its shoulder to its tip: near us, or on the far side. */
  const wing = (near) => {
    const [x, y] = [0.1 + (near ? 0 : 0.18), 0.22];
    const tip = [x + 0.85 - Math.abs(beat) * 0.35, y + beat * 1.45 + (near ? 0 : 0.12)];
    const back = [x + 0.95, y + beat * 0.35 - 0.1];
    s.corner([[x - 0.42, y], tip, back], hen ? RED : coat, near ? 0.06 : 0.26);
    s.limb(
      [[x - 0.3, y + 0.02], [(x + tip[0]) / 2 - 0.2, (y + tip[1]) / 2], tip],
      0.17,
      0.09,
      hen ? RED : coat,
      near ? -0.04 : 0.2
    );
  };
  wing(false);
  s.limb(
    [
      [0.6, 0],
      [1.25, -0.02],
      [2, 0.1],
    ],
    0.26,
    0.2,
    RED,
    0.12
  );
  s.ball(0, 0, 0.95, 0.5, coat, { rough: 0.05 });
  s.corner(
    [
      [-0.98, 0.5],
      [-0.28, 0.98],
      [-0.4, 0.3],
    ],
    hen ? RED : coat,
    0.04
  );
  s.ball(-0.82, 0.24, 0.42, 0.38, coat, { dim: -0.05 });
  s.ball(-1.1, 0.16, 0.2, 0.22, MASK, { dim: hen ? -0.3 : 0 });
  s.corner(
    [
      [-1.14, 0.34],
      [-1.62, 0.12],
      [-1.14, 0],
    ],
    BEAK
  );
  wing(true);
  s.edges(GLOW, INK, 0.34, 0.26);
  s.put(Math.round(-0.86 * q), -Math.round(0.32 * q), INK);
  return s.list(flip);
}
