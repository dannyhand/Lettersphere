// Balloons: up in the air at sunrise, in the basket of a hot-air balloon. Its burner is above
// you, its ropes run down past both sides of the window to the wicker at the bottom, and all
// round you other balloons rise and sink, with animals in them. Far below are fields like a
// patchwork, a river, a village and some mist. In the win your burner roars, the balloons light
// up like lanterns, and dozens more rise from the fields.
//
// A balloon is made of upright panels (`gores`), as wide as each looks from the side of a ball,
// with a pattern laid over them. The fields are worked out as flat ground and seen from high up
// (`ground`), so that they get smaller toward the horizon.
//
// Laid out in screen pixels, so it's in PIXEL_DESIGNS (js/backgrounds.js). Its styles are in
// css/backgrounds-balloons.css: only transform and opacity animate.
import {
  between,
  defs,
  deg,
  el,
  fx,
  lin,
  mix,
  oval as ring0,
  pick,
  poly,
  put,
  rad,
  sprite,
  stays,
  strip,
  view,
} from './bg-kit.js';
import { guest } from './backgrounds-fair.js';
import { area, box, line, oval } from './backgrounds-rooms.js';

// where the scene put things, for its win to line up with them
const layout = {};

// ---------- a balloon ----------

const GORES = 12; // panels on the side that's seen
/** Where the edge of a panel is, `u` from -1 (left) to 1, at a height on the balloon (y from -112 to 0): its x. */
function gore(u, y) {
  // half as wide as the balloon is there
  const t = (y + 112) / 112; // 0 at the top, 1 at the mouth
  const half =
    t < 0.43
      ? 50 * Math.sqrt(Math.max(0, 1 - ((0.43 - t) / 0.43) ** 2))
      : 11 + 39 * Math.max(0, Math.cos(((t - 0.43) / 0.57) * Math.PI * 0.5)) ** 1.12;
  return half * Math.sin(u * Math.PI * 0.5);
}
// The heights at which its edges are worked out: close together at the top, where it's nearly flat (with
// even steps it had corners there)
const STEPS = [
  ...Array.from({ length: 13 }, (_, i) => -112 + 48.16 * (1 - Math.cos((i / 13) * Math.PI * 0.5))),
  ...Array.from({ length: 17 }, (_, i) => -64 + i * 4),
];
/** How much lower the middle of a line round the balloon is than its ends: it's round, so those above its middle curve up and those below curve down. */
const sag = (y) => {
  const t = (y + 112) / 112;
  return -6.5 * Math.cos(Math.min(1, t / 0.86) * Math.PI) * Math.sin(t * Math.PI);
};
/** A place on the balloon, `u` across (see gore) and y down, as it's seen. */
const onSkin = (u, y) => `${fx(gore(u, y))} ${fx(y + sag(y) * Math.cos(u * Math.PI * 0.5))}`;
/** A panel from u = a to b between two heights, as path data. */
function panel(a, b, y0 = -112, y1 = 0) {
  const down = [y0, ...STEPS.filter((y) => y > y0 && y < y1), y1];
  const n = Math.ceil((b - a) / 0.17); // (its top and bottom are curved too)
  const over = Array.from({ length: n - 1 }, (_, i) => a + ((i + 1) / n) * (b - a));
  return `M${[
    ...down.map((y) => onSkin(a, y)),
    ...over.map((u) => onSkin(u, y1)),
    ...down.toReversed().map((y) => onSkin(b, y)),
    ...over.toReversed().map((u) => onSkin(u, y0)),
  ].join('L')}Z`;
}
// Its outline, 100 wide and 112 tall: the top at y = -112, the mouth at y = 0.
const SKIN = panel(-1, 1);
/** The patterns that a balloon can have: each says what goes over its first colour, from its other colours. */
const PATTERNS = {
  /** Every other panel in another colour. */
  stripes: ([, b, c]) =>
    Array.from({ length: GORES }, (_, i) => {
      // (one panel)
      const [u0, u1] = [-1 + (i * 2) / GORES, -1 + ((i + 1) * 2) / GORES];
      return i % 2 ? area(panel(u0, u1), i % 4 === 1 ? b : c) : '';
    }).join(''),
  /** Bands across it, with a zigzag in the middle one. */
  zigzag: ([, b, c]) => {
    let zig = '';
    for (let i = 0; i < GORES; i++) {
      const [u0, u1] = [-1 + (i * 2) / GORES, -1 + ((i + 1) * 2) / GORES];
      const mid = (u0 + u1) / 2;
      zig += `M${onSkin(u0, -54)}L${onSkin(mid, -72)}L${onSkin(u1, -54)}L${onSkin(u1, -44)}L${onSkin(mid, -62)}L${onSkin(u0, -44)}Z`;
    }
    return area(panel(-1, 1, -90, -80), c) + area(panel(-1, 1, -34, -26), c) + area(zig, b);
  },
  /** Squares, each row a step on from the one above: a rainbow going round. */
  steps: (colours) => {
    let h = '';
    for (let j = 0; j < 8; j++)
      for (let i = 0; i < GORES; i++) {
        const colour = colours[(i + j) % colours.length];
        if (colour !== colours[0])
          h += area(
            panel(-1 + (i * 2) / GORES, -1 + ((i + 1) * 2) / GORES, -112 + j * 14, -98 + j * 14),
            colour
          );
      }
    return h;
  },
  /** A big sun on it. */
  sun: ([, b, c]) => {
    let rays = '';
    for (let i = 0; i < 16; i++) {
      const [a, w] = [(i / 16) * Math.PI * 2, i % 2 ? 0.1 : 0.14];
      const long = i % 2 ? 27 : 33;
      rays += `M${fx(Math.cos(a - w) * 17)} ${fx(-64 + Math.sin(a - w) * 17)}L${fx(Math.cos(a) * long)} ${fx(-64 + Math.sin(a) * long)}L${fx(Math.cos(a + w) * 17)} ${fx(-64 + Math.sin(a + w) * 17)}Z`;
    }
    return (
      area(panel(-1, 1, -22, 0), c) + area(rays, b) + oval(0, -64, 15, b) + oval(0, -64, 11.5, c, 11.5, 0.55)
    );
  },
  /** Stars, here and there. */
  stars: ([, b, c]) =>
    area(panel(-1, 1, -28, -20), c) +
    [
      [-26, -70, 8],
      [2, -52, 10],
      [27, -74, 8.5],
      [0, -90, 7.5],
      [-22, -44, 6],
      [24, -46, 6],
    ]
      // (one star)
      .map(([x, y, q]) =>
        put(
          area(
            'M0-10L2.900-3.400L10-3.100L4.500 1.500L6.200 8.500L0 4.700L-6.200 8.500L-4.500 1.500L-10-3.100L-2.900-3.400Z',
            b
          ),
          x,
          y,
          q / 10
        )
      )
      .join(''),
  /** A heart. */
  heart: ([, b, c]) =>
    area(panel(-1, 1, -20, 0), c) +
    area(panel(-1, 1, -104, -96), c) +
    area('M0-40C-10-50-28-58-28-72C-28-88-6-90 0-76C6-90 28-88 28-72C28-58 10-50 0-40Z', b) +
    area('M-21-72C-21-79-15-82-11-80', b),
};
/** A balloon's skin in some colours (the first one all over it) and a pattern. */
const skin = (pattern, colours) =>
  area(SKIN, colours[0]) +
  PATTERNS[pattern](colours) +
  // the seams, and its shape: light from the right, where the sun comes up
  line(
    Array.from({ length: GORES - 1 }, (_, i) => {
      // (one seam)
      const u = -1 + ((i + 1) * 2) / GORES;
      return `M${STEPS.map((y) => onSkin(u, y)).join('L')}`;
    }).join(''),
    '#5a2d4a',
    0.5,
    0.22
  ) +
  area(SKIN, 'url(#bi-hshade)') +
  area(SKIN, 'url(#bi-hlight)') +
  area('M-11 0Q0 3.500 11 0L9.500 5Q0 8 -9.500 5Z', mix(colours[1], '#5a2d4a', 0.2));

// Who flies in which: the pattern, the colours, and who's in the basket.
const FLYERS = [
  ['stripes', ['#ff7f66', '#fff3dd', '#ffc65c'], ['fox', 'rabbit']],
  ['steps', ['#f9655b', '#ff9a4d', '#ffd05c', '#6cc6a4', '#4fa8d8', '#9a7fd6'], ['bear']],
  ['sun', ['#3fa9c9', '#ffd05c', '#ff8a5c'], ['lion', 'mouse']],
  ['zigzag', ['#fff3dd', '#e8596b', '#3f9fb5'], ['panda']],
  ['stars', ['#7d6bc9', '#ffe08a', '#ff9ab5'], ['raccoon', 'cat']],
  ['heart', ['#ffd3cf', '#ef5b70', '#fff3dd'], ['pig', 'sheep']],
  ['stripes', ['#35a79c', '#ffe3a1', '#fff3dd'], ['frog', 'koala']],
  ['zigzag', ['#ffc65c', '#ff7352', '#fff3dd'], ['dog', 'cow']],
];
/** A wicker basket, 26 wide and 17 tall with the middle of its rim at (0, 0). */
const BASKET =
  area('M-13 0H13L11 15Q11 17 9 17H-9Q-11 17-11 15Z', '#c98a4b') +
  area('M4 0H13L11 15Q11 17 9 17H3Q6 8 4 0Z', '#8f5527', 0.45) +
  line('M-12 4.500H12M-11.600 8.500H11.600M-11.200 12.500H11.200', '#9a5f2f', 0.9) +
  line('M-9 1L-8 16M-4.500 1L-4 16M0 1V16M4.500 1L4 16M9 1L8 16', '#e6b678', 0.8) +
  line('M-13 0H13', '#7a431f', 3) +
  line('M-13-.7H12', '#e6b678', 0.9);
/** Balloon number `i` with its basket and whoever's in it, 100 wide with the mouth of the balloon at (0, 0) and the basket's bottom at y = 45. */
function flyer(i) {
  const [pattern, colours, who] = FLYERS[i % FLYERS.length];
  return (
    line('M-10 3L-11 27M10 3L11 27M-4 5L-5 27M4 5L5 27', '#7a5a4a', 0.7) +
    who.map((name, j) => put(guest(name), who.length === 1 ? 0 : j ? 5.6 : -5.6, 24.5, 0.98)).join('') +
    put(BASKET, 0, 28, 1) +
    skin(pattern, colours)
  );
}
/** One that's far off: only its shape and a few stripes, 100 wide on (0, 0). */
const farFlyer = (a, b) =>
  area(SKIN, a) +
  area(panel(-0.72, -0.36) + panel(0, 0.3) + panel(0.6, 0.84), b) +
  area(SKIN, 'url(#bi-hshade)') +
  line('M-9 2L-9 28M9 2L9 28', '#8a6a6a', 1.2) +
  area('M-12 27H12L10 43H-10Z', '#b0774a');

// ---------- the ground, far below ----------

const FIELDS = [
  '#a9cf6b',
  '#8fbf5f',
  '#d8d36a',
  '#e9c867',
  '#bfd983',
  '#7fb36a',
  '#f0dc92',
  '#c9a86a',
  '#9ccc88',
  '#dbe39a',
];
/** A tiny tree seen from above and from the side, 10 across on (0, 0), with its shadow. */
const treeDot = (x, y, s, c) =>
  oval(x - s * 0.5, y + s * 0.25, s * 0.75, '#3b5a3e', s * 0.28, 0.3) +
  oval(x, y - s * 0.4, s * 0.6, c, s * 0.62) +
  oval(x + s * 0.18, y - s * 0.58, s * 0.3, '#d9f0a0', s * 0.28, 0.55);

/** A house of the village, 31 wide with its front (18 wide) on (0, 0), seen a little from the right. */
const HOUSE = (roof) =>
  oval(-1, 0.6, 15, '#3b5a3e', 3, 0.28) +
  area('M-9 0V-9L0-15L9-9V0Z', '#fff6e4') +
  area('M9 0V-9L0-15L12-16L19-10V0Z', '#e6d3bd') +
  area('M0-17L12-18L21-9.500L18-8.800L10.500-9.500Z', roof) +
  area('M-11-8L0-17L10.800-8.200L9.200-7L0-14.600L-9.500-7Z', mix(roof, '#7a2f2a', 0.18)) +
  box(-4, -7, 4.4, 7, '#8f6a52') +
  box(2.6, -6.4, 3.4, 3.4, '#9db9c4') +
  box(12, -6, 3.4, 3.4, '#8aa3ad');
/** Its church, 46 wide and 62 tall: a tower with a clock and a pointed roof, and the nave to the right of it. */
const CHURCH =
  oval(-1, 0.8, 25, '#3b5a3e', 4, 0.28) +
  area('M-8 0V-15H24V0Z', '#f3e3cb') +
  area('M-10-14L-4-25H20L27-14Z', '#d8604a') +
  area('M-10-14L-9.200-15.500H26L27-14Z', '#a8453a', 0.7) +
  ['M-1 0', 'M8 0', 'M17 0']
    .map((at) => area(`${at}m-1.800-4V-9.200a1.800 1.800 0 0 1 3.600 0V-4Z`, '#8aa3ad'))
    .join('') +
  area('M-21 0V-34H-7V0Z', '#fffaf0') +
  area('M-10.500 0V-34H-7V0Z', '#e6d3bd') +
  area('M-23-33L-14-58L-5-33Z', '#5f7fa6') +
  area('M-14-58L-5-33H-10.500Z', '#48648a') +
  line('M-14-58V-62', '#48648a', 1.2) +
  oval(-14.6, -26.5, 3, '#48648a') +
  oval(-14.6, -26.5, 2.2, '#fffaf0') +
  line('M-14.600-26.500V-28M-14.600-26.500H-13.500', '#48648a', 0.5) +
  area('M-17.500 0V-7.500a2.900 2.900 0 0 1 5.800 0V0Z', '#8f6a52') +
  area('M-16-14.500V-18.200a1.400 1.400 0 0 1 2.800 0V-14.500Z', '#8aa3ad');

/**
 * The land: hills far off, fields with rows in them, a river and a village. hz: how far down the horizon is.
 * A place on the ground is [across, ahead]: at `ahead` = 1 a unit across is the window's shorter side.
 */
function land(r, { W, H, M, wide, hz }) {
  /** A place on the ground in px. */
  const ground = (x, z) => [W / 2 + (x * M) / z, hz + ((H - hz) * 0.92) / z];
  let h = '';
  // the farthest land, blue with distance
  for (const [up, colour, step] of [
    [0.085, '#b9c3dc', 0.34],
    [0.055, '#a7bfcb', 0.27],
    [0.03, '#9cc3ae', 0.22],
  ]) {
    let d = `M-9 ${fx(hz + 4)}`;
    for (let x = -M * step * r(); x <= W + M * step; x += M * step)
      d += `Q${fx(x + M * step * 0.5)} ${fx(hz - M * up * between(r, 0.55, 1.3))} ${fx(x + M * step)} ${fx(hz - M * up * between(r, 0.12, 0.45))}`;
    h += area(`${d}V${fx(hz + 6)}Z`, colour);
  }
  h += box(0, hz, W, H - hz, '#cfe0bb');
  // fields: a crooked grid, each with its own colour, and some with rows
  const rows = [44, 27, 18, 13, 9.5, 6.6, 4.9, 3.75, 2.95, 2.35, 1.9, 1.55, 1.27, 1.04, 0.84];
  /** The river's middle at `z`. */
  const river = (z) => 0.2 * Math.sin(z * 1.05 + 0.7) * z ** 0.75 + 0.1 * z - 0.13;
  const grid = rows.map((z, j) => {
    // the corners along one of the grid's lines
    const step = 0.42 * Math.max(1, z / 11); // (the farthest fields are put together)
    const n = Math.ceil(((W / 2 / M) * z) / step) + 2;
    // (the corners along this line)
    return Array.from({ length: n * 2 + 1 }, (_, i) => [
      (i - n) * step + between(r, -0.08, 0.08) + (j % 2) * 0.1,
      z * between(r, 0.96, 1.04),
      i - n,
    ]);
  });
  let hedges = '';
  for (let j = 0; j + 1 < rows.length; j++) {
    const [a, b] = [grid[j], grid[j + 1]];
    /** The corner number `i` of one of the lines, if it has it. */
    const find = (list, i) => list.find((at) => at[2] === i);
    for (const [, , i] of b) {
      const corners = [find(a, i), find(a, i + 1), find(b, i + 1), find(b, i)];
      if (corners.some((c) => !c)) continue;
      const pts = corners.map(([x, z]) => ground(x, z));
      // (paler with distance)
      const colour = mix(pick(r, FIELDS), '#cfe0bb', Math.min(0.75, Math.max(0, rows[j] - 4) / 26));
      h += poly(pts, `fill:${colour}`);
      const [p0, p1, p2, p3] = pts;
      const kind = r();
      if (kind < 0.62 && rows[j] < 10) {
        // rows, one way or the other
        const n = 5 + Math.floor(r() * 4);
        let d = '';
        for (let k = 1; k < n; k++) {
          const t = k / n;
          const [q0, q1, q2, q3] = kind < 0.32 ? [p0, p1, p3, p2] : [p0, p3, p1, p2];
          d += `M${fx(q0[0] + (q1[0] - q0[0]) * t)} ${fx(q0[1] + (q1[1] - q0[1]) * t)}L${fx(q2[0] + (q3[0] - q2[0]) * t)} ${fx(q2[1] + (q3[1] - q2[1]) * t)}`;
        }
        h += line(
          d,
          mix(colour, kind < 0.2 ? '#fff3c4' : '#5f8a45', 0.42),
          Math.max(0.7, (M * 0.0075) / rows[j + 1]),
          0.75
        );
      }
      if (rows[j] < 14)
        hedges += `M${fx(p3[0])} ${fx(p3[1])}L${fx(p2[0])} ${fx(p2[1])}M${fx(p1[0])} ${fx(p1[1])}L${fx(p2[0])} ${fx(p2[1])}`;
    }
  }
  h += line(hedges, '#6a9a58', M * 0.0028, 0.75);
  // a road, and the river with the sky in it
  /** A winding strip along the ground, `w` wide, as corners. */
  const winding = (mid, w, z0, z1) => {
    const zs = Array.from({ length: 160 }, (_, i) => 1 / (1 / z0 + ((1 / z1 - 1 / z0) * i) / 159));
    return [...zs.map((z) => ground(mid(z) - w, z)), ...zs.map((z) => ground(mid(z) + w, z)).reverse()];
  };
  /** The road's middle at `z`. */
  const road = (z) => -0.42 - 0.13 * z + 0.12 * Math.sin(z * 1.7);
  h += poly(winding(road, 0.02, 24, 0.8), 'fill:#f4e2bd');
  h +=
    poly(winding(river, 0.088, 26, 0.78), 'fill:#6a9a58') +
    poly(winding(river, 0.072, 26, 0.78), 'fill:url(#bi-hriver)');
  // ---- what stands on it: [how far off, drawing] of each, for those farther off to go behind the nearer ones
  const standing = [];
  // the village, with a church at the back of its square
  const [vx, vz] = wide ? [0.97, 2.65] : [0.56, 2.6];
  const front = wide ? 0.6 : 0.28; // (how much nearer its front row is: a wide window sees it flatter)
  /** Something of the village at (x, z) from its middle, with its shadow. */
  const build = (art, x, z) => {
    const [a, b] = ground(vx + x, vz + z);
    standing.push([vz + z, put(art, a, b, (M * 0.0044) / (vz + z))]);
  };
  build(CHURCH, 0.02, 0.34);
  [
    [-0.385, 0.1],
    [-0.225, 0.2],
    [0.2, 0.2],
    [0.38, 0.06],
    [-0.27, 0.06 - front],
    [-0.08, -front - 0.02],
    [0.12, 0.02 - front],
    [0.31, -front],
  ].forEach(([x, z], i) => build(HOUSE(i % 3 ? '#e0694f' : '#c9553f'), x, z));
  // trees: along the river, in small woods, and by themselves, but never on the road, in the water or on a house
  /** Is there room for a tree at (x, z)? All of it is looked at, from its foot up to its top. */
  const free = (x, z) => {
    if (Math.abs(x - vx) < 0.5 && z - vz > -front - 0.14 && z - vz < 0.62) return false;
    const [a, b] = ground(x, z);
    const s = (M * 0.036) / z;
    return [0, 0.5, 1].every((up) => {
      // (how far off the ground is that's seen behind this part of it, and what's there)
      const far = ((H - hz) * 0.92) / Math.max(1, b - up * s - hz);
      return [
        [road, 0.024],
        [river, 0.09],
      ].every(([mid, w]) => Math.abs(a - ground(mid(far), far)[0]) > (w * M) / far + s * 0.64);
    });
  };
  /** One more tree, if there's room. */
  const plant = (x, z) => {
    if (!free(x, z)) return;
    const [a, b] = ground(x, z);
    standing.push([z, treeDot(a, b, (M * 0.036) / z, pick(r, ['#5f9a52', '#4f8a4c', '#76ab58', '#6ba35f']))]);
  };
  for (let i = 0; i < (wide ? 230 : 145); i++) {
    const z = 0.95 / (0.1 + r() ** 1.3 * 0.9);
    const by = r();
    const x =
      by < 0.35
        ? river(z) + (r() < 0.5 ? -1 : 1) * between(r, 0.115, 0.17)
        : between(r, -1, 1) * (W / M) * 0.56 * z;
    plant(x, z);
    if (by > 0.86) for (let k = 0; k < 6; k++) plant(x + between(r, -0.09, 0.09), z * between(r, 0.98, 1.03));
  }
  h += standing
    .sort((a, b) => b[0] - a[0])
    .map(([, art]) => art)
    .join('');
  return h;
}

// ---------- our own balloon ----------

/** The basket's rim and wicker across the bottom, the uprights, the burner, and the mouth of the balloon over our heads. */
function ourBasket(p) {
  const { W, H, M, rim } = p;
  let h = '';
  const deep = H - rim + 20;
  /** How far down the rim is at x: it's nearest in the middle. */
  const at = (x) => rim + (1 - (1 - Math.abs((x - W / 2) / (W / 2)) ** 2)) * -M * 0.028;
  const edge = Array.from({ length: 21 }, (_, i) => [(W * i) / 20, at((W * i) / 20)]);
  const top = edge.map(([x, y]) => `${fx(x)} ${fx(y)}`).join('L');
  h += area(`M${top}L${W} ${fx(rim + deep)}L0 ${fx(rim + deep)}Z`, '#a86a35');
  // the weave: short bars that go over and under
  const bar = M * 0.05;
  let light = '';
  let dark = '';
  for (let j = 0; j * bar * 0.42 < deep; j++)
    for (let i = -1; i * bar < W + bar; i++) {
      const x = i * bar + (j % 2 ? bar / 2 : 0);
      const y = at(x + bar / 2) + M * 0.03 + j * bar * 0.42;
      light += `M${fx(x + bar * 0.06)} ${fx(y)}q${fx(bar * 0.44)} ${fx(-bar * 0.2)} ${fx(bar * 0.88)} 0v${fx(bar * 0.3)}q${fx(-bar * 0.44)} ${fx(-bar * 0.2)} ${fx(-bar * 0.88)} 0Z`;
      dark += `M${fx(x + bar * 0.06)} ${fx(y + bar * 0.21)}q${fx(bar * 0.44)} ${fx(-bar * 0.2)} ${fx(bar * 0.88)} 0v${fx(bar * 0.09)}q${fx(-bar * 0.44)} ${fx(-bar * 0.2)} ${fx(-bar * 0.88)} 0Z`;
    }
  h += area(light, '#d9a263') + area(dark, '#8a5128', 0.75);
  h += box(0, rim - M * 0.03, W, deep + M * 0.03, 'url(#bi-hbasket)');
  // the rim, padded with leather and stitched
  const t = M * 0.052;
  h +=
    line(`M-20 ${fx(at(0))}L${top}L${W + 20} ${fx(at(W))}`, '#5f3018', t * 1.12) +
    line(`M-20 ${fx(at(0))}L${top}L${W + 20} ${fx(at(W))}`, '#8f4d28', t);
  h += line(
    `M-20 ${fx(at(0) - t * 0.24)}L${edge.map(([x, y]) => `${fx(x)} ${fx(y - t * 0.24)}`).join('L')}L${W + 20} ${fx(at(W) - t * 0.24)}`,
    '#c9814c',
    t * 0.2,
    0.9
  );
  let stitches = '';
  for (let x = M * 0.02; x < W; x += M * 0.036)
    stitches += `M${fx(x)} ${fx(at(x) + t * 0.26)}h${fx(M * 0.018)}`;
  h += line(stitches, '#f3d3a3', M * 0.0042, 0.95);
  return { h, at, t };
}

/** Ropes from the basket's corners up to the balloon's mouth, with a sleeve of leather at the bottom. */
function ropes(p, at) {
  const { W, H, M, wide, mouth } = p;
  let h = '';
  for (const s of [-1, 1])
    for (const [x0, x1, w] of [
      [0.055, wide ? 0.3 : 0.2, 0.0165],
      [wide ? 0.02 : -0.05, wide ? 0.2 : 0.09, 0.012],
    ]) {
      const [a, b] = [s < 0 ? W * x0 : W * (1 - x0), s < 0 ? W * x1 : W * (1 - x1)];
      const y0 = at(a);
      const d = `M${fx(a)} ${fx(y0)}L${fx(b)} ${fx(mouth)}`;
      h += line(d, '#8a6844', M * w) + line(d, '#d9b98a', M * w * 0.66);
      // its twist
      const n = Math.round((y0 - mouth) / (M * w * 1.3));
      let twist = '';
      for (let i = 0; i < n; i++) {
        const t = i / n;
        const [x, y] = [a + (b - a) * t, y0 + (mouth - y0) * t];
        twist += `M${fx(x - M * w * 0.36)} ${fx(y)}l${fx(M * w * 0.72)} ${fx(-M * w * 0.6)}`;
      }
      h += line(twist, '#8a6844', M * w * 0.14, 0.8);
      const [c, e] = [a + (b - a) * 0.09, y0 + (mouth - y0) * 0.09];
      h +=
        line(`M${fx(a)} ${fx(y0)}L${fx(c)} ${fx(e)}`, '#5f3018', M * w * 1.5) +
        line(`M${fx(a)} ${fx(y0)}L${fx(c)} ${fx(e)}`, '#a65c33', M * w * 1.15);
    }
  return h;
}
/** The mouth of our balloon at the top of the window, seen from below: its skirt in colours, with scallops. */
function mouthOf({ W, M, mouth }) {
  const COLOURS = ['#ff7f66', '#fff3dd', '#ffc65c', '#fff3dd', '#4fb3c4', '#fff3dd'];
  const n = 14;
  let h = '';
  for (let i = -1; i <= n; i++) {
    // it's an arch, lower at the sides
    const [x0, x1] = [(W * i) / n, (W * (i + 1)) / n];
    /** How far down it comes at x. */
    const low = (x) => mouth * (0.62 + 0.5 * Math.abs((x - W / 2) / (W / 2)) ** 2.2);
    const mid = (x0 + x1) / 2;
    const out = (x) => W / 2 + (x - W / 2) * 1.5; // (its panels spread upward)
    const c = COLOURS[((i % 6) + 6) % 6];
    h += area(
      `M${fx(out(x0))} -20L${fx(x0)} ${fx(low(x0))}Q${fx(mid)} ${fx(low(mid) + M * 0.035)} ${fx(x1)} ${fx(low(x1))}L${fx(out(x1))} -20Z`,
      c
    );
    h += line(
      `M${fx(x0)} ${fx(low(x0))}Q${fx(mid)} ${fx(low(mid) + M * 0.035)} ${fx(x1)} ${fx(low(x1))}`,
      mix(c, '#7a3b3b', 0.3),
      M * 0.006
    );
    h += line(`M${fx(out(x0))} -20L${fx(x0)} ${fx(low(x0))}`, '#7a3b3b', 1, 0.25);
  }
  return h + box(0, 0, W, mouth * 1.2, 'url(#bi-hmouth)');
}
/** The burner on its frame, 120 wide about (0, 0): two steel cans with their coils of copper pipe, their nozzles up, a lever under each, and hoses to the sides. Their flames are apart. */
const BURNER =
  line('M-15 17Q-17 33-36 25T-60 9M15 17Q17 33 36 25T60 9', '#3b4450', 3) +
  line('M-60 6L-30 1H30L60 6', '#5f6c79', 6) +
  line('M-60 4.600L-30-.4H30L60 4.600', '#dfe7ec', 1.8) +
  [-15, 15]
    .map(
      // (one of the two)
      (x) =>
        // its lever, with a red grip
        line(`M${x} 17L${x * 1.5} 27`, '#8b98a5', 2.6) +
        line(`M${x * 1.36} 24L${x * 1.72} 31.500`, '#d3483c', 4.6) +
        box(x - 6, 7, 12, 11, '#4f5b68', 2) +
        box(x - 6, 7, 5, 11, '#77848f', 2) +
        area(`M${x - 11}-14V7Q${x} 11 ${x + 11} 7V-14Z`, '#aab6c0') +
        area(`M${x - 11}-14V7Q${x - 8} 8.500 ${x - 5} 8.900V-12Z`, '#eef3f6', 0.85) +
        area(`M${x + 4}-12V8.900Q${x + 8} 8.500 ${x + 11} 7V-14Z`, '#66737f', 0.7) +
        [-8.5, -3.5, 1.5]
          // (one turn of the coil)
          .map(
            (y) =>
              line(`M${x - 11.4} ${y}Q${x} ${y + 4.4} ${x + 11.4} ${y}`, '#b86a34', 2.7) +
              line(`M${x - 10.6} ${y - 0.3}Q${x - 5} ${y + 2} ${x + 1} ${y + 2}`, '#f2b27c', 1)
          )
          .join('') +
        oval(x, -14, 11.4, '#66737f', 3.4) +
        oval(x, -14, 9, '#2b3038', 2.4) +
        oval(x, -13.6, 5.6, '#ff9a4d', 1.3)
    )
    .join('');
/** A flame from a nozzle, 24 wide and 70 tall with its foot at (0, 0): blue at the bottom. */
const JET =
  area('M-10 0C-16-22-8-34-3-52Q0-62 1-70Q5-52 9-40Q16-20 10 0Z', '#ff9a4d', 0.9) +
  area('M-7 0C-11-18-5-28-1-42Q1-50 1-54Q5-40 7-30Q11-14 7 0Z', '#ffd86b') +
  area('M-4.500 0C-7-12-2-20 0-30Q4-20 5-10Q6-4 4.500 0Z', '#fffbe0') +
  area('M-10 0Q-12-10-7-14Q0-6 7-14Q12-10 10 0Z', '#5fb7f0', 0.85);
/** What hangs on the outside of our basket: a sandbag, 24 wide and 34 tall from (0, 0). */
const SANDBAG =
  line('M0-8V4', '#d9b98a', 2.2) +
  area('M-5 4H5Q6 8 4 9Q13 14 12 26Q11 35 0 35T-12 26Q-13 14-4 9Q-6 8-5 4Z', '#e6d2a8') +
  area('M2 9Q13 14 12 26Q11 35 0 35Q8 24 2 9Z', '#b99a66', 0.7) +
  line('M-5 9H5', '#c25a45', 2.2);

/** A goose flying right, seen from the side and a little from below, 18 wide about (0, 0). */
const GOOSE =
  area(
    'M-7.500 .6Q-3-1 1-.6L6-2.200Q7.600-2.800 8.200-1.900L9.400-1.300L8-.9Q6 .4 3.500 1.200Q-1 2.800-4.500 1.500L-8 2Z',
    '#5d5470'
  ) +
  area('M2.200 0Q-1.500-3-5.500-6.400Q-4.500-1.500-1.500 .8Z', '#7d7391') +
  area('M2.600 .2Q1.500-3.500 2-6.200Q-1.500-3-1 .8Z', '#4a4260');
/** Where things are: hz, the horizon; rim, the edge of our basket; mouth, how far down our balloon's mouth comes. */
function balloonPlan() {
  const { W, H, M, wide } = view();
  return {
    W,
    H,
    M,
    wide,
    hz: H * (wide ? 0.6 : 0.6),
    rim: H * (wide ? 0.9 : 0.925),
    mouth: H * (wide ? 0.095 : 0.075),
  };
}

/**
 * Balloons: a sunrise seen from the basket of a hot-air balloon: our burner and ropes, balloons
 * rising and sinking all round with animals in them, clouds going by, and the fields far below.
 */
function balloons(r) {
  const p = balloonPlan();
  layout.balloons = p;
  const { W, H, M, wide, hz, rim, mouth } = p;
  const sun = (p.sun = [W * (wide ? 0.655 : 0.5), hz - M * (wide ? 0.05 : 0.075)]);
  let h = defs(BALLOON_PAINT);

  // ---- the sky, the sun and the land
  let sky =
    box(0, 0, W, hz + 4, 'url(#bi-hsky)') +
    oval(sun[0], sun[1], M * 0.95, 'url(#bi-hdawn)', M * 0.62) +
    oval(sun[0], sun[1], M * 0.062, '#fffbe6');
  sky += land(r, p);
  // light over the fields from the sun
  sky += oval(sun[0], hz, W * 0.75, 'url(#bi-hdawn)', (H - hz) * 0.55, 0.6);
  h += strip(sky, 0, H);
  // ---- clouds that drift
  /** One of them, `w` px wide: long and soft. */
  const cloud = (w) => {
    let s = '';
    for (let i = 0; i < 9; i++) {
      const t = i / 8;
      const q = w * (0.05 + 0.1 * Math.sin(t * Math.PI) * between(r, 0.7, 1.2));
      s += ring0(w * (0.12 + t * 0.76), w * 0.2 - q * 0.82, q, q * 0.82);
    }
    return area(
      `${s}M${fx(w * 0.12)} ${fx(w * 0.12)}H${fx(w * 0.88)}V${fx(w * 0.2)}H${fx(w * 0.12)}Z`,
      'url(#bi-hcloud)'
    );
  };
  for (const [x, y, k, secs, late] of wide
    ? [
        [0.02, 0.2, 0.42, 90, 10],
        [0.4, 0.33, 0.3, 120, 60],
        [0.72, 0.16, 0.5, 100, 40],
        [0.2, 0.46, 0.26, 140, 90],
      ]
    : [
        [-0.1, 0.17, 0.6, 90, 10],
        [0.55, 0.28, 0.5, 120, 60],
        [0.05, 0.45, 0.42, 110, 40],
      ]) {
    const w = M * k;
    h += sprite('bi-hdrifts', x * W, y * H, w, w * 0.24, `0 0 ${fx(w)} ${fx(w * 0.24)}`, cloud(w), {
      '--dx': `${fx(M * 0.16)}px`,
      '--d': `${secs}s`,
      '--delay': `${-late}s`,
    });
  }
  // ---- balloons far off, low over the land
  for (const [x, y, k, a, b, late] of wide
    ? [
        [0.08, 0.5, 0.05, '#f59a86', '#ffe9cf', 3],
        [0.17, 0.41, 0.036, '#8fb6d8', '#fff', 9],
        [0.36, 0.53, 0.042, '#f2c66d', '#fff', 14],
        [0.55, 0.46, 0.034, '#b79ad6', '#ffe9cf', 6],
        [0.64, 0.55, 0.05, '#7fc0a8', '#fff', 1],
        [0.88, 0.5, 0.044, '#f08a9a', '#fff', 11],
      ]
    : [
        [0.07, 0.53, 0.075, '#f59a86', '#ffe9cf', 3],
        [0.24, 0.47, 0.052, '#8fb6d8', '#fff', 9],
        [0.45, 0.545, 0.064, '#f2c66d', '#fff', 14],
        [0.94, 0.5, 0.07, '#7fc0a8', '#fff', 1],
      ]) {
    const u = (M * k) / 100;
    h += sprite(
      'bi-hfloats',
      x * W - 52 * u,
      y * H - 114 * u,
      104 * u,
      160 * u,
      '-52 -114 104 160',
      farFlyer(a, b),
      { '--dy': `${fx(M * 0.02)}px`, '--turn': '0deg', '--d': `${13 + (late % 5)}s`, '--delay': `${-late}s` }
    );
  }
  // mist in the valley
  for (const [x, y, w, secs, late] of [
    [-0.15, 0.03, 0.9, 40, 5],
    [0.45, 0.11, 0.85, 52, 30],
    [0.1, 0.24, 0.7, 46, 18],
  ])
    h += el('bi-hmist', {
      left: `${fx(x * W)}px`,
      top: `${fx(hz + (H - hz) * y - M * 0.05)}px`,
      width: `${fx(w * W)}px`,
      height: `${fx(M * 0.12)}px`,
      '--dx': `${fx(M * 0.12)}px`,
      '--d': `${secs}s`,
      '--delay': `${-late}s`,
    });
  h += '<div class="bi-hfar bg-full"></div>';

  // ---- the ones near us: [which, x and y of the balloon's mouth, how wide, how late]
  // (Nobody is behind one of our ropes, or behind another balloon: see `ropes`. On a tablet and in a
  // square window they're smaller, as there's less height for them.)
  const fit = wide ? 1 : Math.max(0.56, Math.min(1, H / W / 2.1));
  p.near = (
    wide
      ? [
          [4, 0.605, 0.36, 0.15, 5],
          [6, 0.32, 0.31, 0.13, 2],
          [1, 0.95, 0.38, 0.17, 7],
          [5, 0.075, 0.38, 0.19, 1],
          [3, 0.44, 0.52, 0.22, 11],
          [0, 0.205, 0.62, 0.29, 0],
          [2, 0.8, 0.585, 0.3, 4],
        ]
      : [
          [4, 0.55 + (1 - fit) * 0.36, 0.235 + (1 - fit) * 0.17, 0.17, 5], // (beside the burner there)
          [6, 0.903, 0.335, 0.24, 9],
          [1, 0.56, 0.43, 0.25, 7],
          [0, 0.245, 0.365, 0.36, 0],
          [2, 0.81, 0.62, 0.4, 4],
          [5, 0.2, 0.67, 0.3, 12],
        ]
  ).map(([which, x, y, k, late]) => [which, x, y, k * fit, late]);
  p.near.forEach(([i, x, y, k, late], n) => {
    // (one balloon)
    const u = (M * k) / 100;
    h += el(
      'bi-hfloats',
      {
        left: `${fx(x * W - 54 * u)}px`,
        top: `${fx(y * H - 114 * u)}px`,
        width: `${fx(108 * u)}px`,
        height: `${fx(162 * u)}px`,
        'transform-origin': '50% 30%',
        '--dy': `${fx(M * (0.012 + k * 0.06))}px`,
        '--turn': deg(n % 2 ? 1.6 : -1.6),
        '--d': `${fx(8 + (n % 4) * 1.7)}s`,
        '--delay': `${-late}s`,
        '--late': `${fx(0.35 + (n % 5) * 0.16)}s`,
      },
      sprite('', 0, 0, 108 * u, 162 * u, '-54 -114 108 162', flyer(i)) +
        // light inside it, from its burner: now and then, and all through the win
        sprite('bi-hlit', 0, 0, 108 * u, 118 * u, '-54 -114 108 118', area(SKIN, 'url(#bi-hburn)'), {
          '--d': `${11 + n * 2.3}s`,
          '--delay': `${-n * 3.7}s`,
        })
    );
  });
  h += '<div class="bi-hover bg-full"></div>';
  // geese, on their way in a V
  const goose = M * (wide ? 0.034 : 0.042);
  h += el(
    'bi-hbirds',
    {
      left: `${fx(-goose * 6)}px`,
      top: `${fx(H * (wide ? 0.24 : 0.3))}px`,
      '--dx': `${fx(W + goose * 13)}px`,
      '--dy': `${fx(-H * 0.09)}px`,
    },
    [
      [4.4, 1.4],
      [3.3, 0.7],
      [3.2, 2.2],
      [2.2, 0],
      [2, 3],
      [1.1, -0.6],
    ]
      // (one goose)
      .map(([x, y], i) =>
        sprite('bi-hflaps', x * goose, y * goose, goose, goose * 0.6, '-10 -7 20 12', GOOSE, {
          '--delay': `${fx(-i * 0.23)}s`,
        })
      )
      .join('')
  );

  // ---- our own: ropes, burner, mouth and basket
  const { h: wicker, at, t } = ourBasket(p);
  const bk = (p.burnerK = (M * (wide ? 0.26 : 0.3)) / 120);
  const burner = (p.burner = [W / 2, mouth + 26 * bk]);
  // (the burner's frame is tied to the inner ropes)
  const tied = burner[1] + 6 * bk;
  const [x0, x1] = [wide ? 0.3 : 0.2, 0.055].map((x) => W * x);
  const end = x1 + ((x0 - x1) * (at(x1) - tied)) / (at(x1) - mouth);
  const frame = `M${fx(end)} ${fx(tied - 4 * bk)}L${fx(burner[0] - 58 * bk)} ${fx(tied)}M${fx(W - end)} ${fx(tied - 4 * bk)}L${fx(burner[0] + 58 * bk)} ${fx(tied)}`;
  h += stays(
    strip(line(frame, '#6d7a88', 5 * bk) + line(frame, '#dfe7ec', 1.6 * bk) + ropes(p, at), 0, rim + 4)
  );
  h += strip(mouthOf(p), 0, mouth * 1.3);
  for (const s of [-1, 1])
    h += sprite(
      'bi-hjet',
      burner[0] + (s * 15 - 14) * bk,
      burner[1] - 84 * bk,
      28 * bk,
      74 * bk,
      '-14 -72 28 74',
      JET,
      { 'transform-origin': '50% 97%', '--delay': `${s * 0.07}s` }
    );
  h += sprite('', burner[0] - 64 * bk, burner[1] - 22 * bk, 128 * bk, 70 * bk, '-64 -22 128 70', BURNER);
  let front = wicker;
  const sk = M * 0.0026;
  for (const x of wide ? [0.12, 0.3, 0.7, 0.88] : [0.14, 0.86])
    front += put(SANDBAG, x * W, at(x * W) + t * 0.75, sk);
  h += strip(front, rim - M * 0.07, H + 10);
  return h;
}

// ---------- the win ----------

/** The win: our burner roars, light fills the balloons, and more and more of them rise from the fields. */
function balloonsWin(r) {
  const p = layout.balloons;
  if (!p) return '';
  const { W, H, M, wide, hz, burner, burnerK: bk, sun } = p;
  // ---- behind the near ones: the sun's rays, and balloons that come up, the small far ones first
  const far = Math.hypot(Math.max(sun[0], W - sun[0]), Math.max(sun[1], H - sun[1]));
  let rays = '';
  for (let i = 0; i < 16; i++) {
    const [a, b] = [((i - 0.2) / 16) * Math.PI * 2, ((i + 0.2) / 16) * Math.PI * 2];
    rays += `M0 0L${fx(Math.cos(a) * 100)} ${fx(Math.sin(a) * 100)}L${fx(Math.cos(b) * 100)} ${fx(Math.sin(b) * 100)}Z`;
  }
  let back = sprite(
    'bi-hrays',
    sun[0] - far,
    sun[1] - far,
    far * 2,
    far * 2,
    '-100 -100 200 200',
    area(rays, 'url(#bi-hray)'),
    { '--dots': 1 }
  );
  /** One that rises. k: how wide, from the ground at y0 up out of sight. */
  const rises = (k, x, y0, t, secs, art, lit) => {
    const u = (M * k) / 100;
    return el(
      'bi-hrises',
      {
        left: `${fx(x * W - 54 * u)}px`,
        top: `${fx(y0 - 114 * u)}px`,
        width: `${fx(108 * u)}px`,
        height: `${fx(162 * u)}px`,
        '--up': `${fx(-(y0 + 70 * u) * between(r, 0.72, 1.06))}px`,
        '--dx': `${fx(M * between(r, -0.07, 0.07))}px`,
        '--t': `${fx(t)}s`,
        '--d': `${fx(secs)}s`,
      },
      sprite(
        '',
        0,
        0,
        108 * u,
        162 * u,
        '-54 -114 108 162',
        art + (lit ? area(SKIN, 'url(#bi-hburn)', 0.8) : '')
      )
    );
  };
  const n = wide ? 22 : 15;
  const TINTS = [
    ['#ff8f7c', '#ffe9cf'],
    ['#7fb8dc', '#fff'],
    ['#f5c25f', '#fff3dd'],
    ['#ab8fd6', '#ffe3ee'],
    ['#6cc0a4', '#fff3dd'],
    ['#ee7f94', '#fff'],
  ];
  for (let i = 0; i < n; i++) {
    const k = between(r, 0.055, 0.1) * (wide ? 0.8 : 1.15);
    back += rises(
      k,
      ((i * 0.618) % 1) * 0.96 + 0.02,
      hz + (H - hz) * between(r, 0.08, 0.3),
      0.1 + (i / n) * 1.5,
      between(r, 2, 2.4),
      farFlyer(...pick(r, TINTS)),
      true
    );
  }
  // ---- in front of them: a few big ones, and bits of light from our burner
  let front = '';
  for (const [i, x, k, t] of wide
    ? [
        [7, 0.36, 0.22, 0.5],
        [0, 0.68, 0.2, 0.9],
        [4, 0.93, 0.24, 1.2],
        [6, 0.05, 0.2, 1.4],
      ]
    : [
        [7, 0.44, 0.27, 0.5],
        [6, 0.86, 0.25, 1],
        [4, 0.14, 0.26, 1.4],
      ])
    front += rises(k, x, H * 1.12, t, 2.5, flyer(i), true);
  let own = '';
  own += el('bi-hglow', {
    left: `${fx(burner[0] - M * 0.6)}px`,
    top: `${fx(burner[1] - M * 0.62)}px`,
    width: `${fx(M * 1.2)}px`,
    height: `${fx(M * 1.2)}px`,
  });
  for (const s of [-1, 1])
    own += sprite(
      'bi-hroar',
      burner[0] + (s * 15 - 24) * bk,
      burner[1] - 134 * bk,
      48 * bk,
      124 * bk,
      '-14 -72 28 74',
      JET,
      { 'transform-origin': '50% 97%', '--delay': `${s * 0.06}s` }
    );
  for (let i = 0; i < 26; i++) {
    const s = M * between(r, 0.012, 0.028);
    own += el('bi-hspark', {
      left: `${fx(burner[0] + between(r, -0.13, 0.13) * M)}px`,
      top: `${fx(burner[1] - between(r, 0, 30) * bk)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--dx': `${fx(between(r, -0.55, 0.55) * W)}px`,
      '--dy': `${fx(H * between(r, 0.3, 0.85))}px`,
      '--d': `${fx(between(r, 1.5, 2.2))}s`,
      '--t': `${fx(0.15 + (i % 13) * 0.12)}s`,
    });
  }
  return [back, front, own];
}

export const BALLOON_DESIGNS = { balloons };
export const BALLOON_WINS = {
  balloons: { speed: 1.6, draw: balloonsWin, into: ['.bi-hfar', '.bi-hover'] },
};
export const BALLOON_SEEDS = { balloons: 112 };

const BALLOON_PAINT =
  lin('bi-hsky', [
    [0, '#8fcdf0'],
    [0.42, '#c4e4f3'],
    [0.72, '#ffe9d2'],
    [0.9, '#ffd0ab'],
    [1, '#ffbd93'],
  ]) +
  rad('bi-hdawn', [
    [0, '#fff6cf', 0.95],
    [0.25, '#ffe3a3', 0.5],
    [0.6, '#ffc58a', 0.16],
    [1, '#ffc58a', 0],
  ]) +
  lin('bi-hriver', [
    [0, '#ffe3c2'],
    [0.3, '#a9d8ea'],
    [1, '#5fb4dc'],
  ]) +
  lin('bi-hcloud', [
    [0, '#ffffff', 0.98],
    [0.7, '#fff3ea', 0.9],
    [1, '#ffd9c2', 0.75],
  ]) +
  lin(
    'bi-hshade',
    [
      [0, '#5a2d6a', 0.4],
      [0.3, '#5a2d6a', 0.13],
      [0.55, '#5a2d6a', 0],
      [1, '#5a2d6a', 0.05],
    ],
    [0, 0, 1, 0]
  ) +
  rad(
    'bi-hlight',
    [
      [0, '#fff', 0.5],
      [0.5, '#fff', 0.14],
      [1, '#fff', 0],
    ],
    0.72,
    0.26,
    0.34
  ) +
  rad(
    'bi-hburn',
    [
      [0, '#fff6bd', 0.95],
      [0.35, '#ffd86b', 0.6],
      [0.75, '#ffb347', 0.16],
      [1, '#ffb347', 0.03],
    ],
    0.5,
    0.9,
    0.72
  ) +
  lin('bi-hbasket', [
    [0, '#5f3018', 0],
    [0.35, '#5f3018', 0.08],
    [1, '#4a2210', 0.5],
  ]) +
  lin('bi-hmouth', [
    [0, '#7a3b3b', 0.28],
    [1, '#7a3b3b', 0],
  ]) +
  '<radialGradient id="bi-hray" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="100"><stop offset="0" stop-color="#fffbe0" stop-opacity=".85"/><stop offset=".45" stop-color="#fff0b8" stop-opacity=".4"/><stop offset="1" stop-color="#fff0b8" stop-opacity="0"/></radialGradient>';
