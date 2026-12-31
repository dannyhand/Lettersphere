// Bakery: a baker's window on a spring morning. Under the striped awning are shelves of cakes that
// turn on their stands, macarons, bread and sweets. In front, on the table, is the biggest cake of
// all, seen from above. In a level it's right behind the letter wheel (`letterSpot` in
// js/bg-kit.js), so its edge goes round the letters, and a mouse walks along it with a piping bag:
// in one round it does a ring of white rosettes, and in the next a ring of pink ones. In the win,
// layers of cake drop out of the sky and stack up into a wobbly tower, in a rain of sprinkles.
//
// A cake that turns is a strip of its side that slides past behind its shape (`turningCake`).
//
// Laid out in screen pixels, so it's in PIXEL_DESIGNS (js/backgrounds.js). Its styles are in
// css/backgrounds-bakery.css: only transform and opacity animate.
import {
  LETTERS,
  between,
  defs,
  deg,
  el,
  fx,
  letterSpot,
  lin,
  mix,
  poly,
  put,
  sprite,
  stays,
  strip,
  view,
} from './bg-kit.js';
import { HEADS } from './backgrounds-fair.js';
import { area, box, line, oval } from './backgrounds-rooms.js';

// where the scene put things, for its win to line up with them
const layout = {};

const CREAM = '#fff6e8';
const PINK = '#f58ca8';
const BERRY = '#d13a6c';
const PISTACHIO = '#b5d28b';
const LEAF = '#6f9f55';
const COCOA = '#7a4a35';
const LEMON = '#ffd87a';
const BLUE = '#8a97dc';

// ---------- small sweet things ----------

/** A strawberry, 16 wide and 19 tall, its middle at (0, 0). */
const STRAWBERRY =
  area('M0 10C-9 4-10-5-5-7Q0-9 5-7C10-5 9 4 0 10Z', '#e2374f') +
  area('M2-8Q9-7 8 0Q6 6 0 10Q5 1 2-8Z', '#a81f3c', 0.5) +
  line('M-4-3h.01M0-1h.01M4-3h.01M-2 2h.01M2 3h.01M0 6h.01', '#ffd87a', 1.1) +
  area('M0-7L-6-9L-3-10.500L-4-13L0-10.500L4-13L3-10.500L6-9Z', LEAF);
const CHERRY =
  line('M0-6Q2-14 8-16', LEAF, 1.3) +
  oval(0, 0, 6.5, '#d3233f') +
  oval(2, 1.5, 4.2, '#9a1230', 4, 0.35) +
  oval(-2.3, -2.5, 1.9, '#ffb3bd');
/** A rosette of frosting from above, 24 across about (0, 0): folds that turn into the middle. */
const ROSETTE = (pale, mid, dark) => {
  let h = oval(0.8, 1.6, 12, dark, 11.5, 0.4);
  // an outer ring of folds and an inner one, and the way the frosting was turned
  for (const [n, d, q, turn, c, e] of [
    [9, 7.6, 4.5, 0, mid, dark],
    [6, 4, 3.9, 0.4, pale, mid],
  ]) {
    let folds = ''; // (round dots, all in one line)
    let creases = ''; // (beside each, curving in to the middle)
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + turn;
      folds += `M${fx(Math.cos(a) * d)} ${fx(Math.sin(a) * d)}h.01`;
      const [b, z] = [a + Math.PI / n, d + q * 0.62];
      creases += `M${fx(Math.cos(b) * z)} ${fx(Math.sin(b) * z)}Q${fx(Math.cos(b + 0.55) * z * 0.72)} ${fx(Math.sin(b + 0.55) * z * 0.72)} ${fx(Math.cos(b + 0.9) * d * 0.5)} ${fx(Math.sin(b + 0.9) * d * 0.5)}`;
    }
    h += oval(0, 0, d + 1.5, c) + line(folds, c, q * 2) + line(creases, e, 0.8, 0.5);
  }
  return h + oval(0, 0, 3, pale) + oval(-0.7, -0.8, 1.3, '#fff');
};
/** A macaron from the side, 26 wide and 15 tall on (0, 0). */
const macaron = (c, x = 0, y = 0, a = 0) =>
  `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${a})">${area('M-13-9Q-13-15-4-15H4Q13-15 13-9Z', c)}${area('M4-15Q13-15 13-9H7Q8-13 4-15Z', mix(c, '#6a2f3f', 0.35), 0.5)}${line('M-12.500-8.600h.01M-9.500-8.300h.01M-6.500-8.600h.01M-3.500-8.300h.01M-.5-8.600h.01M2.500-8.300h.01M5.500-8.600h.01M8.500-8.300h.01M11.500-8.600h.01', mix(c, '#ffffff', 0.3), 2.2)}${box(-11.5, -8, 23, 3, CREAM, 1.5)}${line('M-12.500-4.700h.01M-9.500-4.400h.01M-6.500-4.700h.01M-3.500-4.400h.01M-.5-4.700h.01M2.500-4.400h.01M5.500-4.700h.01M8.500-4.400h.01M11.500-4.700h.01', mix(c, '#ffffff', 0.3), 2.2)}${area('M-13-4.500H13Q13 0 6 0H-6Q-13 0-13-4.500Z', mix(c, '#6a2f3f', 0.12))}${line('M-8-12.600Q-4-13.600 1-13.400', '#fff', 1.3, 0.65)}</g>`;
/** A cupcake, 34 wide and 44 tall on (0, 0). */
const cupcake = (frost, cup, top = CHERRY) =>
  area('M-13-18H13L9 0H-9Z', cup) +
  line('M-9-18L-6.500 0M-3-18L-2 0M3-18L2 0M9-18L6.500 0', mix(cup, '#4a2433', 0.28), 1.2) +
  area(
    'M-17-19Q-18-26-11-26Q-12-32-5-32.500Q-4-38 0-39Q5-37 5-32.500Q12-32 11-26Q18-26 17-19Q8-15 0-15T-17-19Z',
    frost
  ) +
  line('M-14-21Q-2-17 13-23M-9-27.500Q0-24 9-29.500', mix(frost, '#6a2f3f', 0.25), 1.3, 0.7) +
  line('M-9-29Q-6-31-3-31M-14-23.500Q-13-25-11-25', '#fff', 1.4, 0.7) +
  put(top, 0, -41, 0.72);
/** A croissant, 58 wide and 30 tall on (0, 0). */
const CROISSANT =
  oval(0, 0, 29, '#5a3a24', 3, 0.22) +
  area(
    'M-31-3Q-33-13-21-20Q-10-29 0-29T21-20Q33-13 31-3Q29 1 22 0Q17-4 9-4.500Q0-5-9-4.500Q-17-4-22 0Q-29 1-31-3Z',
    '#d98a3a'
  ) +
  area(
    'M-22 0Q-25-11-19-21.500L-11-25.500Q-14-14-9-4.500Q-17-4-22 0ZM-5-28.500Q-7.500-15-4-4.800Q0-5 4-4.800Q7.500-15 5-28.500Q0-29.500-5-28.500ZM22 0Q25-11 19-21.500L11-25.500Q14-14 9-4.500Q17-4 22 0Z',
    '#f0b061'
  ) +
  line(
    'M-26-12.500Q-24-17-21-19M-9-24.500Q-5-26.500-2-26.800M11-23.500Q15-22 17-20.500',
    '#ffe0a3',
    1.8,
    0.85
  ) +
  line(
    'M-22 0Q-25-11-19-21.500M-9-4.500Q-14-14-11-25.500M9-4.500Q14-14 11-25.500M22 0Q25-11 19-21.500',
    '#a85f22',
    1,
    0.6
  );
/** A round loaf, 60 wide and 34 tall on (0, 0). */
const LOAF =
  area('M-30-6Q-31-32 0-34Q31-32 30-6Q30 0 24 0H-24Q-30 0-30-6Z', '#cf8a45') +
  area('M8-33.500Q31-31 30-6Q30 0 24 0H14Q26-12 8-33.500Z', '#9a5c26', 0.4) +
  line('M-16-27Q-10-18-15-8M-3-31Q4-20 0-7M11-30Q19-20 15-8', '#f8dca8', 4, 0.9) +
  line('M-24-14Q-22-21-18-24', '#ffe9c4', 2, 0.7);
/** A basket with long loaves in it, 60 wide and 92 tall on (0, 0). */
const BAGUETTES =
  [
    [-14, -13, 0],
    [0, 3, 6],
    [13, 14, 2],
  ]
    .map(
      ([x, a, y]) =>
        `<g transform="translate(${x} ${-24 - y}) rotate(${a})">${area('M-7 10V-52Q-7-62 0-62T7-52V10Z', '#d9964d')}${area('M2-62Q7-61 7-52V10H3Z', '#a8662b', 0.5)}${line('M-5-44L5-50M-5-32L5-38M-5-20L5-26M-5-8L5-14', '#f8dca8', 2.8)}</g>`
    )
    .join('') +
  area('M-26-34H26L21 0H-21Z', '#d9a861') +
  line('M-25-26H25M-24-18H24M-23-10H23', '#a87434', 1.6) +
  line('M-18-33L-15-1M-9-33L-7.500-1M0-33V-1M9-33L7.500-1M18-33L15-1', '#f0cf94', 1.6) +
  line('M-27-34H27', '#8f5f28', 4);
/** A glass jar of sweets, 44 wide and 74 tall on (0, 0). */
const jarOf = (colours) => {
  let balls = '';
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 4 - (j % 2) + 0; i++)
      balls +=
        oval(-13.5 + i * 9 + (j % 2) * 4.5, -7 - j * 8, 5, colours[(i * 2 + j) % colours.length]) +
        oval(-15 + i * 9 + (j % 2) * 4.5, -9 - j * 8, 1.3, '#fff', 1.3, 0.7);
  return (
    area('M-20-4V-46Q-20-54-12-56H12Q20-54 20-46V-4Q20 0 15 0H-15Q-20 0-20-4Z', '#ffffff', 0.55) +
    balls +
    area('M-16-10V-46Q-16-50-12-52H-9V-10Z', '#fff', 0.45) +
    `<path d="M-20-4V-46Q-20-54-12-56H12Q20-54 20-46V-4Q20 0 15 0H-15Q-20 0-20-4Z" style="stroke:#a9c9c2;stroke-width:1.600"/>` +
    box(-14, -63, 28, 8, BERRY, 2) +
    box(-14, -63, 28, 3, '#f7a3b9', 1.5) +
    oval(0, -66, 4.5, BERRY, 3.5)
  );
};
/** A pyramid of macarons on a stand, 84 wide and 92 tall on (0, 0). */
const MACARON_TOWER = (() => {
  const tones = [PINK, PISTACHIO, LEMON, BLUE, '#f3b48a', '#c9a2e0'];
  let h =
    area('M-4-10H4L9 0H-9Z', '#dfeef0') +
    oval(0, -11, 41, '#f7fdfd', 5) +
    oval(0, -10, 41, '#b9d3d3', 4, 0.5);
  let n = 0;
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 5 - j; i++) {
      // (they lean on each other)
      h += macaron(
        tones[(n * 5 + j) % 6],
        (i - (4 - j) / 2) * 15.5,
        -12 - j * 12.5,
        ((i * 7 + j * 3) % 5) - 2
      );
      n++;
    }
  return h + put(STRAWBERRY, 0, -84, 0.8);
})();

// ---------- the cakes that turn ----------

// Each: what its side is like (a strip 60 long that repeats, 40 tall, its bottom at y = 0), its icing, and what's on top.
const drips = (c, y, n = 4) => {
  // icing that has run down, over a strip 60 long
  const s = 60 / n;
  let d = `M-60 ${y - 6}V${y}`;
  for (let i = 0; i < n * 3; i++) {
    const long = [9, 15, 6, 12][(i % 4) % n];
    d += `q0 ${long} ${fx(s * 0.3)} ${long}t${fx(s * 0.3)} ${-long}q${fx(s * 0.2)} -4 ${fx(s * 0.4)} 0`;
  }
  return area(`${d}V${y - 6}Z`, c);
};
/** The same thing at each of the places in `list` ([x, y, size]), three times over, 60 apart, so that a strip of it repeats. */
const round60 = (art, list) =>
  [-60, 0, 60].map((far) => list.map(([x, y, k]) => put(art, x + far, y, k)).join('')).join('');
const CAKES = {
  strawberry: {
    side: CREAM,
    band1:
      box(-60, -23, 180, 6, PINK) +
      drips(PINK, -36) +
      round60(STRAWBERRY, [
        [7, -9, 0.62],
        [27, -9, 0.62],
        [47, -9, 0.62],
      ]),
    icing: PINK,
    top:
      [-26, -9, 9, 26]
        .map((x, i) => put(ROSETTE('#fff', '#ffe9ee', '#e5a5b5'), x, i % 3 ? -45 : -42, 0.62))
        .join('') +
      put(STRAWBERRY, -17, -51, 1) +
      put(STRAWBERRY, 0, -54, 1.15) +
      put(STRAWBERRY, 18, -51, 1),
  },
  pistachio: {
    side: PISTACHIO,
    band1:
      round60(oval(0, 0, 5, CREAM), [
        [0, -4, 1],
        [10, -4, 1],
        [20, -4, 1],
        [30, -4, 1],
        [40, -4, 1],
        [50, -4, 1],
      ]) +
      drips(CREAM, -36) +
      round60(
        area(
          'M0 5C-5 1-6-1.500-6-3.500C-6-7-1.500-7.500 0-4.500C1.500-7.500 6-7 6-3.500C6-1.500 5 1 0 5Z',
          BERRY
        ),
        [
          [15, -15, 0.8],
          [45, -15, 0.8],
        ]
      ),
    icing: CREAM,
    top:
      [-24, -8, 8, 24]
        .map((x, i) => put(ROSETTE('#eaf5d3', '#cfe3a8', '#8fb35f'), x, i % 3 ? -46 : -42, 0.66))
        .join('') +
      put(CHERRY, -16, -53, 0.9) +
      put(CHERRY, 0, -56, 1) +
      put(CHERRY, 16, -53, 0.9),
  },
  chocolate: {
    side: '#8f5a40',
    band1:
      box(-60, -22, 180, 5, '#f3d9b4') +
      drips('#5a3224', -36) +
      round60(line('M0-6V6M-6 0H6', LEMON, 2.6), [
        [10, -9, 0.7],
        [30, -9, 0.7],
        [50, -9, 0.7],
      ]),
    icing: '#5a3224',
    top:
      [-24, 0, 24].map((x) => put(ROSETTE('#fff', '#f6e4cf', '#c9a584'), x, -44, 0.72)).join('') +
      line('M-14-52L-8-66M10-50L16-68', '#f3d9b4', 3.4) +
      line('M-13.500-54L-12-57.500M-10.500-60L-9-64M10.800-53L12-57M13.800-61.500L15-65.500', COCOA, 3.4) +
      put(oval(0, 0, 6, BLUE) + oval(-2, -2, 1.7, '#fff', 1.7, 0.7), 0, -53, 1),
  },
  lemon: {
    side: '#fff0c2',
    band1:
      drips(LEMON, -36) +
      round60(oval(0, 0, 4.2, BLUE) + oval(-1.3, -1.4, 1.2, '#fff', 1.2, 0.7), [
        [6, -7, 1],
        [17, -11, 0.85],
        [28, -7, 1],
        [39, -11, 0.85],
        [50, -7, 1],
      ]),
    icing: LEMON,
    top:
      [-25, -8, 9, 25]
        .map((x, i) => put(ROSETTE('#fff', '#fff3d0', '#e0bd6a'), x, i % 3 ? -45 : -42, 0.62))
        .join('') +
      put(
        oval(0, 0, 10, '#f2b93a') +
          oval(0, 0, 8.3, '#fff6d6') +
          line('M0 0V-7M0 0L6-3.500M0 0L6 3.500M0 0V7M0 0L-6 3.500M0 0L-6-3.500', '#f2b93a', 1.5),
        1,
        -55,
        0.95
      ),
  },
};
/** A cake that turns on its stand, its foot at (x, y), `k` px to a unit: 92 units wide and 110 tall. Returns [what's behind its side, its side, what's in front]. */
function turningCake(kind, x, y, k, secs) {
  const c = CAKES[kind];
  const low = 26; // how high the stand's plate is
  const back =
    area('M-5-22H5L7-6L16 0H-16L-7-6Z', '#eef8f8') +
    area('M1-22H5L7-6L16 0H6Q4-8 1-22Z', '#a9c6c9', 0.6) +
    oval(0, -low, 46, '#a9c6c9', 6) +
    oval(0, -low - 1.5, 46, '#f7fdfd', 5.5) +
    oval(0, -low - 1, 35, '#8fb0b4', 4, 0.4);
  const W1 = 68;
  const side = `<div class="bi-kside" style="left:${fx(x - (W1 / 2) * k)}px;top:${fx(y - (low + 41) * k)}px;width:${fx(W1 * k)}px;height:${fx(43 * k)}px;background:${c.side}">${sprite('bi-kturns', 0, 0, W1 * k, 43 * k, `-4 -41 ${W1} 43`, c.band1, { '--dx': `${fx(-60 * k)}px`, '--d': `${secs}s` })}</div>`;
  const front = `<g transform="translate(0 ${-low})">${box(-W1 / 2, -41, W1, 43, 'url(#bi-kround)')}${oval(0, -41, W1 / 2, c.icing, 6.5)}${oval(-4, -42.5, W1 / 2 - 8, '#fff', 3.5, 0.22)}${c.top}</g>`;
  return [
    put(back, x, y, k),
    side,
    sprite('', x - 50 * k, y - 112 * k, 100 * k, 116 * k, '-50 -112 100 116', front),
  ];
}

// ---------- the window ----------

/** Where things are: `awn`, how far down the awning comes; `boards`, the shelves; `table`, the edge of the table; and the big cake: its middle and radius. */
function bakeryPlan() {
  const { W, H, M, wide } = view();
  const [cx, cy, q] = letterSpot(W, H);
  const boards = (wide ? [0.345, 0.56] : [0.247, 0.362, 0.478]).map((y) => y * H);
  return {
    W,
    H,
    M,
    wide,
    cx,
    cy,
    q,
    R: q * 1.24,
    awn: H * (wide ? 0.125 : 0.098),
    boards,
    table: H * (wide ? 0.665 : 0.545),
  };
}

/** The awning: stripes, a shadow under it, and scallops along its edge, 12 of them with a letter each. */
function awning({ W, H, M, awn }) {
  const n = 12;
  const w = W / n;
  const drop = Math.min(w * 0.95, awn * 0.62);
  const y0 = awn - drop * 0.35;
  let h = area(`M0 ${fx(y0)}H${W}V${fx(awn + drop * 1.4)}H0Z`, 'url(#bi-kunder)');
  h += box(0, 0, W, y0, '#7fae6f');
  for (let i = 0; i < n; i++) {
    const c = i % 2 ? CREAM : '#ee6f92';
    const out = (x) => W / 2 + (x - W / 2) * 0.9; // (it slopes away from us toward the wall)
    h += area(
      `M${fx(out(i * w))} -4L${fx(i * w)} ${fx(y0)}H${fx((i + 1) * w + 0.6)}L${fx(out((i + 1) * w) + 0.6)} -4Z`,
      c
    );
  }
  h += box(0, 0, W, y0, 'url(#bi-kawn)');
  for (let i = 0; i < n; i++) {
    const [c, ink] = i % 2 ? ['#fffdf6', BERRY] : ['#e55a82', '#fffdf6'];
    h += area(
      `M${fx(i * w)} ${fx(y0)}H${fx((i + 1) * w)}V${fx(y0 + drop * 0.42)}A${fx(w / 2)} ${fx(drop * 0.58)} 0 0 1 ${fx(i * w)} ${fx(y0 + drop * 0.42)}Z`,
      c
    );
    h += line(
      `M${fx(i * w)} ${fx(y0 + drop * 0.42)}A${fx(w / 2)} ${fx(drop * 0.58)} 0 0 0 ${fx((i + 1) * w)} ${fx(y0 + drop * 0.42)}`,
      mix(c, '#7a2f48', 0.3),
      Math.max(1, M * 0.003)
    );
    h += put(
      line(LETTERS['LETTERSPHERE'[i]], ink, 4.4),
      (i + 0.5) * w,
      y0 + drop * 0.42,
      Math.min(w, drop) / 46
    );
  }
  return h + box(0, y0 - 1.5, W, 3, '#b83a60', 0, 0.55);
}

/** The shop behind the glass: its wall, the shelves, and what stands on them that doesn't move. `goods`: [what, where across, which shelf, how big]. */
function shopWall(p, goods) {
  const { W, H, M, wide, boards, table, awn } = p;
  let h = box(0, 0, W, table + 4, 'url(#bi-kwall)');
  // paper with a small pattern, and light from the left
  const step = M * 0.085;
  let dots = '';
  let sprigs = '';
  for (let j = 0; j * step * 0.6 < table; j++)
    for (let i = 0; i * step < W + step; i++) {
      const [x, y] = [(i + (j % 2) / 2) * step, j * step * 0.6];
      if ((i + j) % 2) dots += `M${fx(x)} ${fx(y)}h.01`;
      else
        sprigs += `M${fx(x)} ${fx(y + step * 0.08)}v${fx(-step * 0.14)}m0 ${fx(step * 0.07)}l${fx(-step * 0.06)} ${fx(-step * 0.06)}m${fx(step * 0.06)} ${fx(step * 0.06)}l${fx(step * 0.06)} ${fx(-step * 0.06)}`;
    }
  h += line(dots, '#f5b3c3', step * 0.075, 0.8) + line(sprigs, '#a9cf8f', step * 0.028, 0.9);
  // the shelves: painted boards on brackets, each with its shadow and a paper lace edge
  const t = M * 0.022;
  for (const y of boards) {
    h +=
      box(0, y + t, W, M * 0.05, 'url(#bi-kshelf)') +
      box(0, y, W, t, '#fffdf6') +
      box(0, y + t * 0.72, W, t * 0.36, '#c9d9b0');
    const n = Math.round(W / (M * 0.07));
    let lace = `M0 ${fx(y + t)}`;
    for (let i = 0; i < n; i++) lace += `a${fx(W / n / 2)} ${fx(M * 0.026)} 0 0 0 ${fx(W / n)} 0`;
    h +=
      area(`${lace}Z`, '#fffdf6') +
      line(
        Array.from({ length: n }, (_, i) => `M${fx(((i + 0.5) * W) / n)} ${fx(y + t + M * 0.011)}h.01`).join(
          ''
        ),
        '#f5b3c3',
        M * 0.008
      );
  }
  const ART = {
    loaf: LOAF,
    baguettes: BAGUETTES,
    macarons: MACARON_TOWER,
    jar1: jarOf([PINK, '#fff', BERRY]),
    jar2: jarOf([LEMON, BLUE, PISTACHIO, PINK]),
    cup1: cupcake('#ffd3de', PISTACHIO),
    cup2: cupcake('#fffaf0', PINK, STRAWBERRY),
    cup3: cupcake('#d9ebb8', LEMON),
    cup4: cupcake('#7a4a35', '#f3d9b4'),
    croissant: CROISSANT,
  };
  for (const [what, x, shelf, k] of goods)
    if (ART[what])
      h +=
        oval(x * W, boards[shelf], 30 * k, '#5a4a3a', 3 * k, 0.16) + put(ART[what], x * W, boards[shelf], k);
  return h;
}

/** The painted frame of the window, and light that slides over the glass. */
function windowFrame({ W, H, M, wide, awn, table }) {
  const w = M * (wide ? 0.03 : 0.028);
  let h = '';
  for (const x of [0, W]) {
    const a = x ? W - w : 0;
    h +=
      box(a, awn * 0.6, w, table - awn * 0.6, '#8fbf7f') +
      box(x ? a : a + w * 0.72, awn * 0.6, w * 0.28, table - awn * 0.6, '#5f8f55') +
      box(x ? a + w * 0.72 : a, awn * 0.6, w * 0.2, table - awn * 0.6, '#c3e0b3');
  }
  for (const [x, k] of wide
    ? [
        [0.1, 1],
        [0.16, 0.35],
        [0.5, 0.8],
        [0.545, 0.3],
      ]
    : [
        [0.3, 1],
        [0.44, 0.34],
      ])
    h += poly(
      [
        [W * x + H * 0.12, awn],
        [W * x + H * (0.12 + 0.06 * k), awn],
        [W * x + H * (-0.08 + 0.06 * k), table],
        [W * x - H * 0.08, table],
      ],
      'fill:#fff;fill-opacity:.2'
    );
  return h;
}

/** The table: a cloth with a check, seen from above more the nearer it is, and its lace edge at the back. */
function tableTop({ W, H, M, table }) {
  let h = box(0, table, W, H - table, '#fffaf0');
  const eye = table - (H - table) * 0.9; // where its lines run to
  const rows = 9;
  /** How far down the edge between two rows of the check is. */
  const rowAt = (i) => eye + (table - eye) / (1 - (i / rows) * (1 - (table - eye) / (H - eye)));
  const across = M * 0.16;
  let bands = '';
  for (let i = 0; i < rows; i += 2) bands += `M0 ${fx(rowAt(i))}H${W}V${fx(rowAt(i + 1))}H0Z`;
  let ways = '';
  const [k0, k1] = [(table - eye) / (H - eye), 1];
  const n = Math.ceil(W / 2 / (across * k0)) + 1;
  for (let j = -n; j < n; j++)
    if (j & 1)
      ways += `M${fx(W / 2 + j * across * k0)} ${fx(table)}H${fx(W / 2 + (j + 1) * across * k0)}L${fx(W / 2 + (j + 1) * across * k1)} ${H}H${fx(W / 2 + j * across * k1)}Z`;
  h += area(bands, '#bcd89a', 0.5) + area(ways, '#bcd89a', 0.5);
  h += box(0, table, W, H * 0.012, 'url(#bi-kshelf)');
  return (
    h +
    box(0, table - M * 0.012, W, M * 0.016, '#fffdf6') +
    box(0, table + M * 0.003, W, M * 0.004, '#c9b79a', 0, 0.6)
  );
}

// ---------- the big cake ----------

/** The big cake from above, without its rosettes: its plate, a side with icing running down, and its top with a pattern in it. */
function bigCake({ cx, cy, R, M }) {
  const deep = R * 0.2; // how much of its side shows
  let h = oval(cx, cy + deep * 1.35, R * 1.13, '#6a5a3a', R * 1.08, 0.2);
  h +=
    oval(cx, cy + deep * 1.15, R * 1.1, '#a9c6c9', R * 1.05) +
    oval(cx, cy + deep, R * 1.1, '#f7fdfd', R * 1.05) +
    oval(cx, cy + deep, R * 1.05, '#d9e9ea', R);
  // its side
  h += area(
    `M${fx(cx - R)} ${fx(cy)}V${fx(cy + deep * 0.9)}A${fx(R)} ${fx(R * 0.97)} 0 0 0 ${fx(cx + R)} ${fx(cy + deep * 0.9)}V${fx(cy)}Z`,
    '#fff0dc'
  );
  h += line(
    `M${fx(cx - R)} ${fx(cy + deep * 0.5)}A${fx(R)} ${fx(R * 0.97)} 0 0 0 ${fx(cx + R)} ${fx(cy + deep * 0.5)}`,
    BERRY,
    deep * 0.17,
    0.8
  );
  // icing that ran over its edge
  let run = `M${fx(cx - R)} ${fx(cy)}`;
  const n = 30;
  for (let i = 0; i <= n; i++) {
    const a = Math.PI - (i / n) * Math.PI;
    const long = deep * [0.3, 0.62, 0.42, 0.75, 0.34, 0.55][i % 6];
    const [x, y] = [cx + Math.cos(a) * R, cy + Math.sin(a) * R * 0.97];
    const b = Math.PI - ((i + 0.5) / n) * Math.PI;
    const [x1, y1] = [cx + Math.cos(b) * R, cy + Math.sin(b) * R * 0.97];
    if (i === n) break;
    const s = (R * Math.PI) / n;
    run += `L${fx(x)} ${fx(y + deep * 0.1)}C${fx(x)} ${fx(y1 + long)} ${fx(x1 - s * 0.05)} ${fx(y1 + long * 1.25)} ${fx(x1 + s * 0.12)} ${fx(y1 + long * 0.8)}`;
  }
  h += area(`${run}L${fx(cx + R)} ${fx(cy)}Z`, '#ffc3d1');
  // its top: pink icing, smoothed round and round
  h += oval(cx, cy, R, '#ffd3de', R * 0.99) + oval(cx, cy, R * 0.985, '#ffdfe7', R * 0.975);
  for (const [k, o] of [
    [0.8, 0.5],
    [0.66, 0.4],
    [0.52, 0.5],
    [0.38, 0.4],
    [0.24, 0.5],
  ])
    h += `<circle cx="${fx(cx)}" cy="${fx(cy)}" r="${fx(R * k)}" style="stroke:#fff;stroke-width:${fx(R * 0.03)};stroke-opacity:${o}"/><circle cx="${fx(cx)}" cy="${fx(cy + R * 0.018)}" r="${fx(R * k)}" style="stroke:#f3a7ba;stroke-width:${fx(R * 0.01)};stroke-opacity:${o}"/>`;
  // a flower of piped lines in the middle
  h += put(
    Array.from(
      { length: 8 },
      (_, i) =>
        `<g transform="rotate(${i * 45})">${line('M0-8C-14-20-12-40 0-48C12-40 14-20 0-8Z', '#fff', 4) + oval(0, -58, 3.6, i % 2 ? PISTACHIO : BERRY)}</g>`
    ).join('') + put(STRAWBERRY, 0, 0, 1.05),
    cx,
    cy,
    (R * 0.55) / 60
  );
  return h;
}

/** The mouse that pipes, 40 tall with its feet at (0, 0), walking to the right; it holds the bag in front of it, the nozzle down. */
const PIPER =
  line('M-7-5C-15-4-16-12-13-14', '#d98f92', 1.8) +
  area('M-8 0Q-10-14-5-19H4Q9-14 8 0Q0 2-8 0Z', '#6f86d6') +
  area('M1-19H4Q9-14 8 0Q6 .8 4 1Q6-9 1-19Z', '#4a5cab', 0.6) +
  area('M-5-15H5L6-1H-6Z', '#fffdf6') +
  area('M-3-8H3V-4Q0-2.500-3-4Z', '#ffd3de') +
  oval(-4, 0.5, 3.6, '#e59a9a', 1.8) +
  oval(4, 0.5, 3.6, '#e59a9a', 1.8) +
  // the bag, with a nozzle
  area('M6-19Q15-24 21-16Q19-8 13.500-1H10.500Q8-10 6-19Z', '#fffdf6') +
  area('M15-21Q19-20 21-16Q19-8 13.500-1H12Q17-11 15-21Z', '#e2cfc4') +
  area('M6-19Q15-24 21-16L19-13Q13-19 7.300-14.500Z', BERRY) +
  area('M10.200-3H14L13 2H11.200Z', '#7f97a1') +
  line('M2-14Q8-8 11-11M5-16Q11-19 15-14', '#6f86d6', 3.6) +
  oval(11.7, -10.7, 2.3, '#e59a9a') +
  oval(15.6, -13.7, 2.3, '#e59a9a') +
  put(HEADS.mouse, 0, -18, 1.35) +
  // a tall hat
  area(
    'M-5.800-27.500Q-11-35-4.500-37.500Q0-43 5-38.500Q12-37 6.500-27.500Q0-29.500-5.800-27.500Z',
    '#e2cfc4'
  ) +
  area('M-5.500-28Q-10-34.500-4-36.500Q0-41.500 4-37.500Q9.500-36.500 5-28.500Q0-30-5.500-28Z', '#fffdf6') +
  line('M-5.300-27.600Q0-29.600 6-27.600', BERRY, 2.2);

const ROUND = 48; // seconds for the mouse to go once round the cake

/**
 * The big cake's ring of rosettes: pink ones, and white ones that the mouse pipes over them, and that go again
 * in the next round. The mouse goes round with its bag. (cx, cy) is the cake's middle, q the letter wheel's radius.
 */
function pipedRing({ cx, cy, q, wide }) {
  let h = '';
  const n = 26;
  const far = q * 1.125;
  const size = ((Math.PI * 2 * far) / n) * 1.12;
  /** Where rosette `i` is, starting at the top and going round clockwise. */
  const spot = (i) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    return [cx + Math.cos(a) * far, cy + Math.sin(a) * far];
  };
  let ring1 = '';
  for (let i = 0; i < n; i++) ring1 += put(ROSETTE('#ffc0d0', '#f58ca8', '#c94f76'), ...spot(i), size / 24);
  const box1 = [cx - far - size, cy - far - size, (far + size) * 2, (far + size) * 2];
  h += sprite('', ...box1, box1.map(fx).join(' '), ring1);
  const at0 = 0.31; // how far round the mouse is when the scene begins
  for (let i = 0; i < n; i++) {
    const [x, y] = spot(i);
    // (in the first of its two rounds the mouse makes it, and in the second it's gone when it gets there)
    const since = (at0 - i / n + 2) % 2;
    h += sprite(
      `bi-kpiped${since < 1 ? ' bi-kmade' : ''}`,
      x - size * 0.56,
      y - size * 0.56,
      size * 1.12,
      size * 1.12,
      '-13.400 -13.400 26.900 26.900',
      ROSETTE('#ffffff', '#fff3e6', '#dcb9a4'),
      { '--d': `${ROUND * 2}s`, '--delay': `${fx(-since * ROUND)}s` }
    );
  }
  // ---- the mouse goes round, always upright
  const mk = (q * (wide ? 0.44 : 0.5)) / 40;
  const [mx, my] = [cx, cy - far];
  h += el(
    'bi-kround',
    {
      left: `${fx(cx)}px`,
      top: `${fx(cy)}px`,
      '--d': `${ROUND}s`,
      '--delay': `${fx(-at0 * ROUND)}s`,
      '--rest': deg(at0 * 360),
    },
    el(
      'bi-kupright',
      {
        left: `${fx(mx - cx)}px`,
        top: `${fx(my - cy)}px`,
        '--d': `${ROUND}s`,
        '--delay': `${fx(-at0 * ROUND)}s`,
        '--rest': deg(-at0 * 360),
      },
      el(
        'bi-kfaces',
        { '--d': `${ROUND}s`, '--delay': `${fx(-at0 * ROUND)}s` },
        sprite('bi-kpipes', -24 * mk, -44 * mk, 48 * mk, 48 * mk, '-24 -44 48 48', PIPER)
      )
    )
  );
  return h;
}

/** The bakery. */
function bakery(r) {
  const p = bakeryPlan();
  layout.bakery = p;
  const { W, H, M, wide, cx, cy, q, R, awn, boards, table } = p;
  // [what, where across, which shelf, how big]. The cakes on stands turn.
  const u = (wide ? (boards[1] - boards[0]) * 0.86 : (boards[1] - boards[0]) * 0.83) / 100;
  const goods = wide
    ? [
        ['strawberry', 0.085, 0, u],
        ['jar1', 0.165, 0, u],
        ['jar2', 0.2, 0, u * 0.9],
        ['pistachio', 0.285, 0, u],
        ['loaf', 0.385, 0, u],
        ['chocolate', 0.485, 0, u],
        ['baguettes', 0.075, 1, u],
        ['cup1', 0.14, 1, u],
        ['cup2', 0.17, 1, u],
        ['cup4', 0.2, 1, u],
        ['lemon', 0.28, 1, u],
        ['macarons', 0.385, 1, u],
        ['croissant', 0.475, 1, u * 0.95],
        ['cup3', 0.53, 1, u],
        ['cup2', 0.56, 1, u],
        ['jar2', 0.95, 0, u],
        ['baguettes', 0.94, 1, u],
      ]
    : [
        ['strawberry', 0.18, 0, u],
        ['jar1', 0.405, 0, u],
        ['pistachio', 0.63, 0, u],
        ['loaf', 0.875, 0, u * 0.9],
        ['baguettes', 0.115, 1, u],
        ['cup2', 0.265, 1, u],
        ['cup3', 0.35, 1, u],
        ['macarons', 0.56, 1, u * 0.98],
        ['chocolate', 0.835, 1, u],
        ['lemon', 0.17, 2, u],
        ['croissant', 0.42, 2, u * 0.95],
        ['jar2', 0.585, 2, u],
        ['cup1', 0.72, 2, u],
        ['cup4', 0.81, 2, u],
        ['cup2', 0.9, 2, u],
      ];
  p.goods = goods;
  let h = defs(BAKERY_PAINT);
  // ---- the shop, and the cakes that turn in it
  const cakes = goods
    .filter(([what]) => CAKES[what])
    .map(([what, x, shelf, k], i) => turningCake(what, x * W, boards[shelf], k, 13 + i * 2));
  h += strip(shopWall(p, goods) + cakes.map(([back]) => back).join(''), 0, table + 4);
  h += cakes.map(([, side, front]) => side + front).join('');
  // steam from the bread that's just out of the oven
  for (const [what, x, shelf, k] of goods)
    if (what === 'loaf' || what === 'croissant')
      for (let i = 0; i < 2; i++)
        h += sprite(
          'bi-steam',
          x * W - 16 * k,
          boards[shelf] - 84 * k,
          32 * k,
          50 * k,
          '-14 -44 28 44',
          line('M-5 0Q-11-10-5-20T-5-40M6 0Q0-10 6-20T6-40', '#ffffff', 3, 0.85),
          { '--delay': `${-i * 2.4 - x * 3}s` }
        );
  h += '<div class="bi-kbehind bg-full"></div>';
  // ---- the table, the window's frame, and what's on the table
  let front = tableTop(p) + windowFrame(p);
  const tk = M * (wide ? 0.0021 : 0.0022);
  const on = wide
    ? [
        [MACARON_TOWER, 0.09, 0.8, 1.6],
        [CROISSANT, 0.215, 0.79, 1.7],
        [cupcake('#ffd3de', PISTACHIO), 0.31, 0.775, 1.6],
        [cupcake('#fffaf0', PINK, STRAWBERRY), 0.365, 0.82, 1.7],
        [cupcake('#d9ebb8', LEMON), 0.42, 0.775, 1.6],
        [LOAF, 0.5, 0.81, 1.5],
        [CROISSANT, 0.14, 0.94, 1.9],
        [macaron(PINK, -16, 0) + macaron(PISTACHIO, 14, 2, 6) + macaron(LEMON, 0, -13, -4), 0.29, 0.945, 1.8],
        [CROISSANT, 0.45, 0.955, 1.8],
      ]
    : [
        [cupcake('#ffd3de', PISTACHIO), 0.075, 0.592, 1.05],
        [cupcake('#d9ebb8', LEMON), 0.175, 0.573, 0.95],
        [macaron(PINK, -11, 0) + macaron(LEMON, 13, 1, 5) + macaron(BLUE, 1, -13, -4), 0.83, 0.572, 0.95],
        [CROISSANT, 0.945, 0.605, 1],
      ];
  for (const [art, x, y, k] of on)
    front += oval(x * W, y * H, 28 * k * tk, '#6a5a3a', 5 * k * tk, 0.2) + put(art, x * W, y * H, tk * k);
  front += bigCake(p);
  h += stays(strip(front, awn * 0.5, H + 4));
  h += pipedRing(p);
  h += '<div class="bi-kfront bg-full"></div>';
  // ---- the awning over it all
  h += stays(strip(awning(p), 0, awn * 2.2));
  return h;
}

// ---------- the win ----------

/** One layer of the tower, `w` wide and `t` thick on (0, 0), with cream that comes out under it. */
const tier = (w, t, cake, icing, dots) => {
  let run = `M${fx(-w / 2 - 1)} ${fx(-t)}`;
  const n = Math.max(5, Math.round(w / 15));
  const s = (w + 2) / n;
  for (let i = 0; i < n; i++)
    run += `v${fx(t * 0.1)}q0 ${fx(t * [0.3, 0.52, 0.22, 0.42][i % 4])} ${fx(s / 2)} ${fx(t * [0.3, 0.52, 0.22, 0.42][i % 4])}t${fx(s / 2)} ${fx(-t * [0.3, 0.52, 0.22, 0.42][i % 4])}v${fx(-t * 0.1)}`;
  return (
    box(-w / 2, -t, w, t, cake, 5) +
    box(-w / 2, -t * 0.42, w, t * 0.13, CREAM, 0, 0.9) +
    box(-w / 2, -t, w, t, 'url(#bi-kround)', 5) +
    area(`${run}Z`, icing) +
    line(
      Array.from({ length: n }, (_, i) => `M${fx(-w / 2 + (i + 0.5) * s)} ${fx(-t * 0.16)}h.01`).join(''),
      dots,
      t * 0.15
    ) +
    oval(0, -t, w / 2 + 1, icing, 5) +
    oval(-w * 0.08, -t - 1.2, w * 0.36, '#fff', 2.4, 0.35)
  );
};

// the tower's layers, from the lowest up: [cake, icing, dots]
const TIERS = [
  [PINK, CREAM, BERRY],
  ['#8f5a40', '#ffc3d1', '#fff'],
  [PISTACHIO, CREAM, BERRY],
  ['#fff0c2', LEMON, BLUE],
  [PINK, '#7a4a35', LEMON],
  [BLUE, CREAM, PINK],
  ['#fff0dc', '#ee6f92', '#fff'],
];
/** The tower, its foot at (cx, foot), `k` px to a unit (it's 150 wide and 250 tall): its layers drop one after the other, and it sways. M sets how far. */
function cakeTower(cx, foot, k, M) {
  let h = '';
  let y = foot;
  TIERS.forEach(([cake, icing, dots], i) => {
    // (one layer)
    const [w, t] = [150 - i * 15, 31 - i * 0.8];
    const at = 0.25 + i * 0.24;
    // (it's moved about the tower's foot, but its box is no bigger than it is, for the phone's sake)
    const [wide, tall] = [(w + 16) * k, (t + 12) * k];
    const top = y - (t + 10) * k;
    h += el(
      'bi-ksways',
      {
        left: `${fx(cx - wide / 2)}px`,
        top: `${fx(top)}px`,
        width: `${fx(wide)}px`,
        height: `${fx(tall)}px`,
        'transform-origin': `50% ${fx(foot - top)}px`,
        '--sway': `${fx(M * 0.0011 * i ** 1.9)}px`,
        '--tilt': deg(0.32 * i),
      },
      sprite(
        'bi-kdrops',
        0,
        0,
        wide,
        tall,
        `${fx(-w / 2 - 8)} ${fx(-t - 10)} ${fx(w + 16)} ${fx(t + 12)}`,
        tier(w, t, cake, icing, dots),
        { '--from': `${fx(-(y + 40 * k))}px`, '--t': `${fx(at)}s` }
      )
    );
    y -= t * k;
  });
  h += el(
    'bi-ksways',
    {
      left: `${fx(cx - 24 * k)}px`,
      top: `${fx(y - 38 * k)}px`,
      width: `${fx(48 * k)}px`,
      height: `${fx(44 * k)}px`,
      'transform-origin': `50% ${fx(foot - y + 38 * k)}px`,
      '--sway': `${fx(M * 0.0011 * 7 ** 1.9)}px`,
      '--tilt': deg(2.4),
    },
    sprite(
      'bi-kdrops',
      0,
      0,
      48 * k,
      44 * k,
      '-24 -38 48 44',
      put(ROSETTE('#fff', '#fff3e6', '#dcb9a4'), 0, -4, 1.3) + put(CHERRY, 0, -17, 1.8),
      { '--from': `${fx(-(y + 60 * k))}px`, '--t': '2.05s' }
    )
  );
  return h;
}

/** The win: layer after layer drops onto the big cake, until there's a wobbly tower with a cherry on top. Sprinkles rain. */
function bakeryWin(r) {
  const p = layout.bakery;
  if (!p) return '';
  const { W, H, M, wide, cx, cy, q, awn } = p;
  const foot = cy + q * 0.62;
  const tall = (foot - awn * 1.5) * (wide ? 0.94 : 0.9);
  const k = tall / 250; // (the tower is 250 tall: its layers, and the cherry)
  let h = sprite(
    'bi-kshade',
    cx - q * 1.05,
    foot - q * 0.12,
    q * 2.1,
    q * 0.3,
    '-100 -15 200 30',
    oval(0, 0, 96, '#a8506a', 12, 0.35)
  );
  h += cakeTower(cx, foot, k, M);
  // ---- bits of cream that fly up where a layer lands
  let back = '';
  const COLOURS = [BERRY, LEMON, '#7fc7a0', BLUE, PINK, '#ffffff', '#f09a5a', '#a97fd6'];
  for (let i = 0; i < (wide ? 64 : 46); i++) {
    const w = M * between(r, 0.011, 0.016) * (wide ? 0.8 : 1);
    const secs = between(r, 1.5, 2.1);
    const one = el('bi-ksprinkle', {
      left: `${fx(W * between(r, 0, 1))}px`,
      top: `${fx(-M * 0.06)}px`,
      width: `${fx(w)}px`,
      height: `${fx(w * 3.4)}px`,
      background: COLOURS[i % COLOURS.length],
      '--dx': `${fx(M * between(r, -0.12, 0.12))}px`,
      '--dy': `${fx(H * 1.1)}px`,
      '--a': deg(between(r, 0, 180)),
      '--spin': deg(between(r, -520, 520)),
      '--d': `${fx(secs)}s`,
      '--t': `${fx((i % 16) * 0.12)}s`,
    });
    if (i % 2) back += one;
    else h += one;
  }
  for (let i = 0; i < 12; i++) {
    const s = q * between(r, 0.16, 0.26);
    const side = i % 2 ? 1 : -1;
    h += sprite(
      'bi-kpops',
      cx + side * q * between(r, 0.4, 0.8) - s / 2,
      foot - q * between(r, 0, 0.9) - s / 2,
      s,
      s,
      '-13.400 -13.400 26.900 26.900',
      i % 3 ? ROSETTE('#ffffff', '#fff3e6', '#dcb9a4') : put(STRAWBERRY, 0, 0, 1.2),
      {
        '--dx': `${fx(side * M * between(r, 0.12, 0.4))}px`,
        '--up': `${fx(-H * between(r, 0.1, 0.3))}px`,
        '--down': `${fx(H * 0.4)}px`,
        '--turn': deg(side * between(r, 160, 420)),
        '--t': `${fx(0.5 + i * 0.15)}s`,
      }
    );
  }
  return [back, h];
}

export const BAKERY_DESIGNS = { bakery };
export const BAKERY_WINS = {
  bakery: { speed: 1.6, draw: bakeryWin, into: ['.bi-kbehind', '.bi-kfront'] },
};
export const BAKERY_SEEDS = { bakery: 114 };

const BAKERY_PAINT =
  lin('bi-kwall', [
    [0, '#e4f0d4'],
    [1, '#f8f8e6'],
  ]) +
  lin('bi-kshelf', [
    [0, '#5a6a3a', 0.24],
    [1, '#5a6a3a', 0],
  ]) +
  lin('bi-kunder', [
    [0, '#5a4a3a', 0.3],
    [1, '#5a4a3a', 0],
  ]) +
  lin('bi-kawn', [
    [0, '#7a2f48', 0.2],
    [0.7, '#7a2f48', 0],
  ]) +
  // what makes a cake look round
  lin(
    'bi-kround',
    [
      [0, '#6a2f3f', 0.34],
      [0.16, '#6a2f3f', 0.06],
      [0.3, '#fff', 0.2],
      [0.46, '#fff', 0],
      [0.7, '#6a2f3f', 0.03],
      [1, '#6a2f3f', 0.42],
    ],
    [0, 0, 1, 0]
  );
