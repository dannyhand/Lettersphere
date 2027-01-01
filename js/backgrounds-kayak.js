// Kayak: fishing from a wooden kayak at first light. You sit in it: its deck of cedar strips
// runs ahead of you to the bow, the rod leans out over the water, and the lake is deep and dark
// blue under it all. Far off there's a sand bar with a tent on it, and spruces behind. In the
// win a trout takes the bait and leaps on the line while the sun comes up over the trees.
//
// The kayak is worked out in metres and seen through a camera at your eyes (`seat`), so that
// its strips, cords and paddle all run to the bow the way they should, whatever the window's
// shape. The rod is a chain of short pieces, each hanging on the one below: turning every
// piece a little bends it (`rodAt` says where its tip gets to).
//
// Laid out in screen pixels, so it's in PIXEL_DESIGNS (js/backgrounds.js). Its styles are in
// css/backgrounds-kayak.css: only transform and opacity animate.
import {
  band,
  between,
  defs,
  deg,
  el,
  fx,
  land,
  lin,
  lumps,
  mix,
  pick,
  poly,
  put,
  rad,
  screen,
  sprite,
  stays,
  strip,
  view,
} from './bg-kit.js';
import { area, line, oval } from './backgrounds-rooms.js';

// where the scene put things, for its win to line up with them
const layout = {};

// ---------- the far shore ----------

/** A spruce `h` tall with its foot at (x, y), as path data: ragged boughs that get wider going down. */
function spruce(r, x, y, h, w = 0.36) {
  const tiers = 9;
  /** One side of it, from the top down (s: -1 or 1). */
  const side = (s) => {
    const pts = [];
    for (let i = 1; i <= tiers; i++) {
      const t = i / tiers;
      const out = h * w * 0.5 * t ** 0.85 * between(r, 0.8, 1.15);
      const down = y - h * (1 - t * 0.93);
      pts.push([x + s * out, down], [x + s * out * 0.5, down - h * 0.018]);
    }
    return pts;
  };
  const all = [[x, y - h], ...side(1), [x + h * 0.014, y - h * 0.06], [x + h * 0.014, y]];
  all.push([x - h * 0.014, y], [x - h * 0.014, y - h * 0.06], ...side(-1).reverse());
  return `M${all.map(([a, b]) => `${fx(a)} ${fx(b)}`).join('L')}Z`;
}

/** A wood of spruces from x0 to x1 with their feet at `foot(x)`, as path data. `tall(x)`: how high they get there; `gap`: how far apart they stand. */
function wood(r, x0, x1, foot, tall, gap) {
  let d = '';
  for (let x = x0; x < x1; x += gap * between(r, 0.55, 1.35)) {
    const h = tall(x) * between(r, 0.62, 1.08);
    d += spruce(r, x, foot(x) + 1, h, between(r, 0.3, 0.42));
  }
  return d;
}

/** The tent, 120 wide on (0, 0): lit from inside, its door half open. */
const TENT =
  oval(2, 3, 78, '#1b2c44', 7, 0.35) +
  area('M-60 0L-8-62L4-64L64 0Z', 'url(#bj-tent)') +
  area('M4-64L64 0H30Z', '#b4512c') +
  area('M-60 0L-8-62L4-64L30 0Z', '#ffdc8e', 0.16) +
  area('M-26 0L-4-50L12 0Z', '#fff0c2') +
  area('M-26 0L-4-50Q-10-22-13 0Z', '#e0793a') +
  area('M12 0L-4-50Q4-24 5 0Z', '#e98a44') +
  line('M-60 0L-8-62L4-64L64 0', '#8a3a22', 1.6) +
  line('M4-64L30 0', '#8a3a22', 1.4, 0.7) +
  line('M-8-62L-82 4M4-64L86 4', '#e9d9bd', 0.9, 0.6) +
  // a lantern inside, seen through the door
  line('M-3-34V-27', '#8a3a22', 0.9) +
  oval(-3, -22, 4.6, '#fffbe6', 5.6);
/** The fire at the camp, on (0, 0). Its flame is apart: it flickers. */
const LOGS =
  oval(0, 2, 20, '#4b3b33', 4, 0.6) +
  line('M-13 1L11-5M13 1L-11-5', '#4a2c1e', 4.4) +
  [-17, -9, 0, 9, 17].map((x, i) => oval(x, 3.4 + (i % 2), 4.4, i % 2 ? '#7c8089' : '#646872', 3)).join('');
const FLAME =
  area('M0-32C4-22 13-18 12-7C11.4 0 6 3 0 3S-11.4 0-12-7C-13-15-5-17-6-25C-2-23 0-28 0-32Z', '#ff8a3a') +
  area('M1-20C3-13 8-11 7-4C6.4 1 3.6 3 0 3S-6.4 1-7-4C-7.6-10-2-10-2-16C0-15 1-18 1-20Z', '#ffd56a') +
  area('M0-9C1-6 4-5 3.4-1.6C3 1.4 1.8 2.6 0 2.6S-3 1.4-3.4-1.6C-3.8-5-1-5 0-9Z', '#fff6cf');
// The bear at the camp, 40 tall on (0, 0): sitting on a log with a mug, and up on its feet for the win.
const bearHead = (y) =>
  oval(-6.4, y - 6, 3.4, '#4a2f22') +
  oval(6.4, y - 6, 3.4, '#4a2f22') +
  oval(-6.4, y - 6, 1.7, '#8a5c40') +
  oval(6.4, y - 6, 1.7, '#8a5c40') +
  oval(0, y, 8.6, '#5c3b2a', 7.8) +
  oval(0, y + 3, 4.6, '#c39a70', 3.5) +
  oval(0, y + 1.4, 1.8, '#1d120d', 1.3) +
  oval(-3.4, y - 1.4, 1, '#1d120d') +
  oval(3.4, y - 1.4, 1, '#1d120d');
const BEAR_SITS =
  line('M-22-3H22', '#8a6a4e', 8) +
  oval(22, -3, 4, '#c4a27c', 4) +
  area('M-11-4Q-13-22-7-25H7Q13-22 11-4Q10 0 0 0T-11-4Z', '#5c3b2a') +
  oval(0, -11, 6.6, '#7a5239', 8) +
  oval(-7.6, 0.4, 4.6, '#4a2f22', 3.4) +
  oval(7.6, 0.4, 4.6, '#4a2f22', 3.4) +
  // a red scarf
  line('M-6.4-23.6Q0-20.6 6.4-23.6', '#d8473f', 3.8) +
  line('M4.6-22L6.6-14', '#c03a34', 3) +
  line('M-9.4-19Q-13-12-5-11M9.4-19Q13-12 5-11', '#4a2f22', 5) +
  `<path d="M-4-14.6H4V-7.8Q4-6 2.2-6H-2.2Q-4-6-4-7.8Z" style="fill:#3f86b8"/>` +
  line('M-4-14.4H4', '#e8f3fa', 1.2) +
  bearHead(-31);
const BEAR_CHEERS =
  line('M-22-3H22', '#8a6a4e', 8) +
  oval(22, -3, 4, '#c4a27c', 4) +
  line('M-5-4V0M5-4V0', '#4a2f22', 7) +
  area('M-10-6Q-12-30-7-34H7Q12-30 10-6Q9-1 0-1T-10-6Z', '#5c3b2a') +
  oval(0, -16, 6.4, '#7a5239', 10) +
  line('M-8-30Q-16-37-17-48M8-30Q16-37 17-48', '#4a2f22', 5.4) +
  line('M-6.4-32.6Q0-29.6 6.4-32.6', '#d8473f', 3.8) +
  line('M4.6-31L8-23', '#c03a34', 3) +
  bearHead(-40) +
  area('M-2.6-34.6H2.6Q1.6-31.6 0-31.6T-2.6-34.6Z', '#7a1f22');

// ---------- on the water ----------

/** A loon swimming to the right, 110 wide with the water at y = 0. `chick`: with one on its back. */
const loon = (chick) =>
  (chick
    ? area('M-24-19Q-26-32-14-33Q-9-41-1-38Q6-35 3-27L-2-19Z', '#6b5444') +
      oval(-3, -33, 6, '#7a604d', 5.4) +
      area('M2-34L9-32L2-31Z', '#33302f') +
      oval(-1.6, -34.4, 1, '#141414')
    : '') +
  // its body, low in the water
  area('M-54-7Q-46-10-40-15Q-20-25 10-20Q28-17 33-6Q34 1 26 2H-34Q-50 1-54-7Z', '#1d2733') +
  area('M12 2Q28 1 32-7Q34 1 26 2ZM-30 2Q0-4 26 2Z', '#eef4f7') +
  // rows of white squares, and smaller spots below them
  [0, 1, 2]
    .map((k) =>
      Array.from({ length: 8 - k }, (_, i) => {
        // (one white square)
        const x = -30 + i * 6.6 + k * 3.4;
        const y = -18.6 + k * 4.4 + (x + 6) ** 2 * 0.0052;
        return `<rect x="${fx(x)}" y="${fx(y)}" width="4" height="2.7" rx=".6" style="fill:#e9f1f5"/>`;
      }).join('')
    )
    .join('') +
  // neck and head, the striped collar, and a red eye
  area('M18-12Q22-24 21-33Q21-44 32-44Q42-44 42-36Q42-31 37-28Q34-22 35-10Q28-2 18-12Z', '#0f1822') +
  area('M40-39.6L62-34.4L41-32.6Z', '#26313d') +
  [20, 23.4, 26.8, 30.2, 33.6].map((x) => line(`M${x}-22.4L${x + 0.6}-16.6`, '#eef4f7', 1.5)).join('') +
  area('M17-12Q27-9 35-12Q38-4 32 1Q22 2 17-4Z', '#eef4f7') +
  oval(35, -38, 2, '#e23c34') +
  oval(35.4, -38.4, 0.7, '#ffd9d2');

/** A fish deep down, seen from above and swimming to the right, 100 long about (0, 0). */
const DEEP_FISH =
  area('M50 0Q42-8 22-9Q-6-9-34-2.4L-52-8Q-46 0-52 8L-34 2.4Q-6 9 22 9Q42 8 50 0Z', '#0a1c38') +
  area(
    'M26-8Q20-15 10-16Q14-11 14-8ZM26 8Q20 15 10 16Q14 11 14 8ZM-10-6Q-14-10-20-10.6Q-18-7-18-5ZM-10 6Q-14 10-20 10.6Q-18 7-18 5Z',
    '#0a1c38'
  ) +
  area('M44-1Q20-4-28-.6Q20 2 44-1Z', '#3d6791', 0.5);

/** The float on the line, with the water at y = 0: 12 across, red over white. */
const FLOAT =
  line('M0-9V-19', '#f3efe4', 1.8) +
  area('M-7.4 0A7.4 9 0 0 1 7.4 0Z', '#e8463a') +
  area('M-7.4 0A7.4 9 0 0 1-2.2-8.6Q-4.4-4-4 0Z', '#ff8a78') +
  area('M-7.4 0H7.4Q6.6 3.4 0 3.4T-7.4 0Z', '#fff7ea') +
  line('M-7.2-.4H7.2', '#5a1a18', 1);

/** A dragonfly at rest, seen from above with its head up, 60 across the wings about (0, 0). Its wings are apart (they beat). */
const DRAGONFLY =
  line('M0-4V26', '#2f7fc4', 2.6) +
  line('M0 0V24', '#9fdcff', 0.9, 0.8) +
  line('M-1.2 5H1.2M-1.2 10H1.2M-1.2 15H1.2M-1.2 20H1.2', '#154a7c', 0.7) +
  oval(0, -4.6, 3, '#1c5c96', 4.4) +
  oval(0, -10.4, 2.6, '#123c66', 2.2) +
  oval(-1.9, -11, 1.9, '#3fa9d6', 1.7) +
  oval(1.9, -11, 1.9, '#3fa9d6', 1.7);
const WINGS = area(
  'M0-5Q-16-15-30-12Q-26-5 0-3.4ZM0-5Q16-15 30-12Q26-5 0-3.4ZM0-2Q-15-1-27 6Q-18 9 0 .6ZM0-2Q15-1 27 6Q18 9 0 .6Z',
  '#dff4ff',
  0.6
);

// ---------- the kayak ----------

/** Where you sit and what you see: the window's sizes, and `eye`, which turns a place in metres (across, up from the water, ahead) into px. */
function seat() {
  const { W, H, M, wide } = view();
  const hy = H * (wide ? 0.36 : 0.335); // the far edge of the water
  const cx = W * 0.5;
  const tipY = H * (wide ? 0.6 : 0.595); // the tip of the bow
  const UP = 0.85; // your eyes, above the water
  const BOW = 2.7; // the tip, ahead of you
  const F = ((tipY - hy) * BOW) / (UP - 0.38);
  const near = (F * 0.54) / (H - hy); // the part of the deck at the window's bottom edge
  const beam = Math.min(0.3, (W * 0.5 * near) / F);
  /** A place in px. */
  const eye = (x, up, z) => [cx + (F * x) / z, hy + (F * (UP - up)) / z];
  /** How far along the deck z is: 0 at the tip, 1 at the window's bottom edge. */
  const along = (z) => Math.max(0, (BOW - z) / (BOW - near));
  /** Half as wide as the deck is at z. */
  const half = (z) =>
    beam * Math.sin(Math.min(1, along(z)) * Math.PI * 0.5) ** 0.92 * (1 + 0.06 * Math.max(0, along(z) - 1));
  /** How high the deck is there: q goes from -1 (its left edge) to 1. It has a ridge down the middle. */
  const deckUp = (q, z) => {
    const s = along(z);
    return 0.24 + 0.14 * Math.max(0, 1 - s) ** 2.2 + 0.075 * Math.min(1, s * 1.6) * (1 - Math.abs(q) ** 1.5);
  };
  /** A place on the deck, `over` metres above it, in px. */
  const deck = (q, z, over = 0) => eye(q * half(z), deckUp(q, z) + over, z);
  return { W, H, M, wide, hy, cx, tipY, F, BOW, near, beam, eye, deck, half, deckUp };
}

const CEDAR = ['#9a5530', '#a9623a', '#8a4728', '#b57043', '#7d3f24', '#a55c34', '#94502e', '#bb7a4a'];

/**
 * What years on the lake did to the deck: patches where the varnish went dull, scratches, dents,
 * and an edge that has lost some of its paint. Places on it are
 * [q, u]: q as in `seat`, u from 0 at the tip of the bow to 1 at the window's bottom edge.
 */
function wear({ M, F, BOW, near, deck }) {
  /** The place [q, u] in px. */
  const at = (q, u) => deck(q, BOW - u * (BOW - near));
  let h = '';
  for (const [q, u, w, long] of [
    [0.5, 0.86, 0.24, 0.12],
    [-0.74, 0.8, 0.2, 0.14],
    [0.34, 0.52, 0.26, 0.12],
    [0.72, 0.66, 0.2, 0.1],
    [-0.3, 0.94, 0.24, 0.06],
    [0.12, 0.2, 0.4, 0.1],
  ])
    h += poly(
      Array.from({ length: 24 }, (_, i) => {
        // (a place on its outline)
        const a = (i / 12) * Math.PI;
        return at(q + Math.cos(a) * w, u + Math.sin(a) * long);
      }),
      'fill:url(#bj-worn)'
    );
  // scratches: [q, u, how far across, how far along]
  const scratches = [
    [0.27, 0.66, 0.05, 0.15],
    [0.32, 0.71, 0.03, 0.08],
    [0.56, 0.78, -0.06, 0.1],
    [0.64, 0.48, 0.03, 0.13],
    [0.2, 0.4, 0.09, 0.07],
    [0.27, 0.42, 0.06, 0.04],
    [-0.7, 0.7, 0.03, 0.15],
    [-0.76, 0.75, 0.02, 0.09],
    [-0.5, 0.86, 0.05, 0.08],
    [0.42, 0.28, -0.05, 0.1],
    [0.84, 0.84, -0.03, 0.09],
  ]
    .map(([q, u, dq, du]) => {
      // (it bends a little)
      const [a, b, c] = [at(q, u), at(q + dq * 0.35, u + du * 0.5), at(q + dq, u + du)];
      return `M${a.map(fx).join(' ')}Q${b.map(fx).join(' ')} ${c.map(fx).join(' ')}`;
    })
    .join('');
  h += line(scratches, '#3a180c', M * 0.0024, 0.35) + line(scratches, '#ffd9a8', M * 0.0012, 0.6);
  // chips, dark with light on the side toward you: [q, u, how big, which way it slants]
  for (const [q, u, k, slant] of [
    [0.44, 0.6, 1, 0.5],
    [0.47, 0.615, 0.6, 0.2],
    [-0.62, 0.87, 1.1, -0.4],
    [0.66, 0.9, 1.1, 0.6],
    [-0.88, 0.6, 0.8, -0.8],
    [0.13, 0.34, 0.7, 0.3],
  ]) {
    const [x, y] = at(q, u);
    const s = (F * 0.0055 * k) / (BOW - u * (BOW - near));
    /** The chip, `down` px lower. */
    const chip = (down) =>
      `M${fx(x - s)} ${fx(y + down - s * slant)}q${fx(s * 1.1)} ${fx(s * (slant - 0.35))} ${fx(s * 2)} ${fx(s * slant * 2)}q${fx(-s * 1.3)} ${fx(s * (0.5 - slant))} ${fx(-s * 2)} ${fx(-s * slant * 2)}Z`;
    h += area(chip(s * 0.32), '#f3c592', 0.75) + area(chip(0), '#35150a', 0.85);
  }
  // the deck's edge, rubbed down to the bare wood here and there: slivers, thin at both ends
  for (const [s, a, b] of [
    [-1, 0.28, 0.38],
    [-1, 0.63, 0.8],
    [1, 0.16, 0.24],
    [1, 0.44, 0.6],
    [1, 0.72, 0.79],
  ]) {
    /** One side of the sliver, `k` wide. */
    const side = (k) =>
      Array.from({ length: 9 }, (_, i) =>
        /* (a place along it) */
        at(s * (1 - k * Math.sin((i / 8) * Math.PI)), a + ((b - a) * i) / 8)
      );
    h += poly([...side(-0.004), ...side(0.032).reverse()], 'fill:#f0cd9a;fill-opacity:.85');
  }
  return h;
}

/** The kayak's deck, W x H px: cedar strips that run to the bow, varnish with the sky in it, cords, a paddle and the rim of the cockpit. */
function deckOf(r, p) {
  const { H, M, BOW, near, deck, eye, half, deckUp } = p;
  // from the tip to past the bottom of the window, at steps that look even
  const N = 22;
  const zs = Array.from({ length: N + 1 }, (_, i) => 1 / (1 / BOW + ((1 / (near * 0.86) - 1 / BOW) * i) / N));
  /** A strip of the deck from q0 to q1, as corners. */
  const plank = (q0, q1, from = 0, to = N) => {
    const part = zs.slice(from, to + 1);
    return [...part.map((z) => deck(q0, z)), ...part.map((z) => deck(q1, z)).reverse()];
  };
  /** A line along the deck at q. */
  const run = (q, over = 0) => `M${zs.map((z) => deck(q, z, over).map(fx).join(' ')).join('L')}`;
  let h = '';
  // the dark water right beside it, where it keeps the light off
  const edge = plank(-1, 1);
  for (let i = 0; i < 7; i++)
    h += `<polygon points="${edge.map((at) => at.map(fx).join()).join(' ')}" style="fill:none;stroke:#07142b;stroke-opacity:.09;stroke-width:${fx(M * 0.018 * (i + 1))};stroke-linejoin:round"/>`;
  // the strips
  const n = 9;
  const seams = [];
  for (const s of [-1, 1])
    for (let i = 0; i < n; i++) {
      const [a, b] = [0.07 + (0.93 * i) / n, 0.07 + (0.93 * (i + 1)) / n];
      const pale = i === n - 2;
      h += poly(
        plank(s * a, s * b),
        `fill:${pale ? '#e2b478' : CEDAR[(i * 3 + (s > 0 ? 2 : 0)) % CEDAR.length]}`
      );
      seams.push(run(s * b));
    }
  h +=
    poly(plank(-0.075, 0.075), 'fill:#5a2d1a') +
    poly(plank(-0.05, 0.05), 'fill:#e6bd84') +
    poly(plank(-0.022, 0.022), 'fill:#5a2d1a');
  h += line(seams.join(''), '#4d2412', M * 0.0016, 0.55);
  // the grain of the wood
  let grain = '';
  for (let i = 0; i < 46; i++) {
    const q = between(r, -0.97, 0.97);
    if (Math.abs(q) < 0.09) continue;
    const a = Math.floor(between(r, 3, N - 5));
    const part = zs.slice(a, a + Math.floor(between(r, 3, 9)));
    grain += `M${part
      .map((z, k) =>
        /* (it wanders a little) */
        deck(q + Math.sin(k + i) * 0.006, z)
          .map(fx)
          .join(' ')
      )
      .join('L')}`;
  }
  h += line(grain, '#5b2c17', M * 0.0014, 0.3);
  // light on it from the sky ahead, and the side that's turned away from the sun
  h += poly(plank(0.06, 1), 'fill:#2a1020;fill-opacity:.2');
  h +=
    poly(plank(0.62, 1), 'fill:#1d0c1c;fill-opacity:.24') +
    poly(plank(-1, -0.8), 'fill:#1d0c1c;fill-opacity:.2');
  h +=
    poly(plank(-0.62, -0.2), 'fill:url(#bj-gloss)') +
    poly(plank(-0.5, -0.32), 'fill:url(#bj-gloss)') +
    poly(plank(0.16, 0.26), 'fill:url(#bj-gloss)');
  // the edge where the deck meets the hull
  h +=
    line(run(-1) + run(1), '#4a2212', M * 0.012) +
    line(run(-1, 0.004) + run(1, 0.004), '#e9b985', M * 0.0036, 0.85);

  h += wear(p);

  // the paddle lies flat on the left half of the deck, its blade under the cords, and its shaft
  // comes to you over the cockpit
  const [b0, b1] = [near * 1.32, Math.min(near * 2, BOW * 0.86)];
  const [xNear, xFar] = [-half(near) * 0.27, -half(b1) * 0.6];
  const broad = half((b0 + b1) / 2) * 0.32;
  /** Its middle at z, in metres across. */
  const mid = (z) => xNear + ((xFar - xNear) * (z - near)) / (b1 - near);
  /** Half as wide as the blade is, `t` of the way from the shaft to its round end. */
  const bladeAt = (t) =>
    broad *
    (t < 0.62
      ? 0.2 + 0.8 * Math.sin((t / 0.62) * Math.PI * 0.5) ** 1.3
      : Math.sqrt(Math.max(0, 1 - ((t - 0.62) / 0.38) ** 2.4)));
  // the shaft: straight, from where it lies on the blade to where it rests on the rim, and on
  const [s0, s1] = [near * 1.02, b0 + (b1 - b0) * 0.34];
  const [up0, up1] = [deckUp(-0.27, s0) + 0.046, deckUp(mid(s1) / half(s1), s1) + 0.016];
  /** How high it is at z. */
  const shaftUp = (z) => up0 + ((up1 - up0) * (z - s0)) / (s1 - s0);
  /** The shaft between two places ahead, from x = a to b (in parts of its thickness), `dx(z)` metres to the right. `tip`: how thick its far end is. */
  const pole = (za, zb, a, b, dx = () => 0, tip = 1) => {
    /** A corner of it. */
    const at = (z, k) => eye(mid(z) + half(near) * 0.042 * k + dx(z), shaftUp(z), z);
    return [at(za, a), at(zb, a * tip), at(zb, b * tip), at(za, b)];
  };
  /** The shaft drawn, from za to zb. */
  const shaft = (za, zb, tip) =>
    [
      [-1.14, 1.14, '#4f2814'],
      [-1, 1, '#c58d55'],
      [-0.72, -0.1, '#efcf9e'],
      [0.5, 1, '#99633a'],
    ]
      .map(([a, b, colour], i) =>
        /* (the dark edge stops just short of its end, so that it shows no seam) */
        poly(pole(za, i ? zb : zb - 0.006, a, b, undefined, tip), `fill:${colour}`)
      )
      .join('');
  /** Its shadow, further off the higher it is. */
  const shade = (za, zb) =>
    poly(
      pole(za, zb, -1, 1, (z) => (half(near) * 0.075 * (s1 - z)) / (s1 - s0)),
      'fill:#1a0a10;fill-opacity:.35'
    );
  /** The blade from x = a to b (in parts of its width at each place), and from t0 to t1 along it. It follows the deck, but for the end that the shaft holds up. */
  const blade = (a, b, t0 = 0, t1 = 1, dx = 0) => {
    const steps = Array.from({ length: 25 }, (_, i) => t0 + ((t1 - t0) * i) / 24);
    /** Its edge at `k` of its width. */
    const side = (k) =>
      steps.map((t) => {
        // (a place on that edge)
        const z = b0 + (b1 - b0) * t;
        const over = dx ? 0 : Math.max(0.012, shaftUp(z) - deckUp(mid(z) / half(z), z) - 0.005);
        return deck((mid(z) + bladeAt(t) * k + dx * Math.min(1, t * 2.5)) / half(z), z, over);
      });
    return [...side(a), ...side(b).reverse()];
  };
  h +=
    poly(blade(-1, 1, 0, 1, broad * 0.2), 'fill:#1a0a10;fill-opacity:.4') +
    poly(blade(-1, 1), 'fill:#d8a467') +
    poly(blade(-1, -0.42), 'fill:#efcb95') +
    poly(blade(-0.42, -0.3), 'fill:#8a4d2a') +
    poly(blade(0.3, 0.42), 'fill:#8a4d2a') +
    poly(blade(0.42, 1), 'fill:#c48a52') +
    // (its end is painted red, or was)
    poly(blade(-1, 1, 0.76, 0.8), 'fill:#fbeed3') +
    poly(blade(-1, 1, 0.8), 'fill:#c2463a') +
    poly(blade(0.2, 1, 0.8), 'fill:#7d2426;fill-opacity:.45') +
    poly(blade(-1, 1), `fill:none;stroke:#4f2814;stroke-width:${fx(M * 0.0026)};stroke-linejoin:round`);
  // it has been used too: scratches along the blade, and chips out of its end
  h +=
    line(
      [
        [-0.7, 0.42, -0.62, 0.6],
        [-0.6, 0.46, -0.55, 0.56],
        [0.1, 0.5, 0.02, 0.74],
        [0.62, 0.52, 0.7, 0.68],
        [-0.2, 0.7, 0.16, 0.8],
      ]
        .map(([a, t0, b, t1]) => {
          // (one scratch, from a place on the blade to another)
          const [from, to] = [blade(a, a, t0, t0)[0], blade(b, b, t1, t1)[0]];
          return `M${from.map(fx).join(' ')}L${to.map(fx).join(' ')}`;
        })
        .join(''),
      '#7a4526',
      M * 0.0015,
      0.55
    ) +
    poly(blade(0.25, 0.6, 0.965, 1), 'fill:#e6c08c') +
    poly(blade(-0.75, -0.3, 0.9, 0.95), 'fill:#e6c08c;fill-opacity:.7') +
    poly(blade(-1, -0.8, 0.82, 0.93), 'fill:#e6c08c;fill-opacity:.8');
  h += shaft(s1 - 0.03, s1 + (b1 - b0) * 0.22, 0.12) + shade(near * 1.2, s1) + shaft(near * 1.2, s1);

  // cords over the deck, through little loops at its edges
  const [z0, z1] = [near * 1.42, near * 1.8].map((z) => Math.min(z, BOW * 0.86));
  /** A cord over the deck from (q, z) to another place. It goes up over the paddle. */
  const cord = ([qa, za], [qb, zb]) =>
    `M${Array.from({ length: 29 }, (_, i) => {
      // (a place on the way, just over the wood)
      const t = i / 28;
      const [q, z] = [qa + (qb - qa) * t, za + (zb - za) * t];
      const off = Math.min(1, Math.abs(q * half(z) - mid(z)) / (broad * 1.8));
      return deck(q, z, 0.012 + 0.02 * Math.cos((off * Math.PI) / 2) ** 2 * Math.sin(t * Math.PI) ** 0.6)
        .map(fx)
        .join(' ');
    }).join('L')}`;
  const cords = [
    [
      [-0.8, z0],
      [0.8, z0],
    ],
    [
      [-0.8, z1],
      [0.8, z1],
    ],
    [
      [-0.8, z0],
      [0.8, z1],
    ],
    [
      [0.8, z0],
      [-0.8, z1],
    ],
  ].map(([a, b]) => cord(a, b));
  h += line(cords.join(''), '#10131c', M * 0.009) + line(cords.join(''), '#e58a4a', M * 0.0022, 0.9);
  for (const [q, z] of [
    [-0.8, z0],
    [0.8, z0],
    [-0.8, z1],
    [0.8, z1],
  ]) {
    const [x, y] = deck(q, z, 0.01);
    h +=
      oval(x, y, (p.F * 0.016) / z, '#1a1d28', (p.F * 0.009) / z) +
      oval(x, y - 0.6, (p.F * 0.008) / z, '#8d98a8', (p.F * 0.004) / z);
  }

  // the cockpit: its rim, bent from pale wood, and the dark inside
  /** The rim as an oval on the deck, `k` times its size (only the half that's ahead of you), and on down past the window. */
  const rim = (k, over) => {
    const pts = Array.from({ length: 41 }, (_, i) => {
      // (a place on the oval, from the left side round to the right)
      const a = (i / 40) * Math.PI - Math.PI / 2;
      const q = Math.sin(a) * 0.74 * k;
      return eye(
        q * half(near),
        deckUp(q, near) + over,
        near * (0.7 + Math.max(0, Math.cos(a)) ** 0.8 * 0.37 * k)
      );
    });
    return [...pts, [pts[40][0], H * 1.3], [pts[0][0], H * 1.3]];
  };
  const inside = rim(0.95, 0.03);
  h += poly(rim(1.09, 0.005), 'fill:#2a1010;fill-opacity:.4') + poly(rim(1.05, 0.03), 'fill:#8a5a34');
  h +=
    poly(rim(1.03, 0.034), 'fill:#e8bd86') +
    poly(rim(0.985, 0.034), 'fill:#b57c49') +
    poly(inside, 'fill:#120d16');
  // the rim's varnish has gone where hands and the paddle rub it, and it has a few nicks
  const top = rim(1.008, 0.034);
  for (const [a, b] of [
    [7, 13],
    [22, 25],
    [29, 34],
  ])
    h += line(
      `M${top
        .slice(a, b + 1)
        .map((at) => at.map(fx).join(' '))
        .join('L')}`,
      '#f8e0b8',
      M * 0.006,
      0.6
    );
  for (const i of [9, 17, 24, 27, 32]) {
    const [[x, y], [u, v]] = [rim(1.03, 0.034)[i], top[i]];
    h += line(`M${fx(x)} ${fx(y)}L${fx((x + u) / 2)} ${fx((y + v) / 2)}`, '#7c4a28', M * 0.004, 0.8);
  }
  // a wool blanket over your knees
  const a = p.cx - inside[0][0];
  const lap = inside[20][1] + (Math.min(H * 1.02, inside[0][1]) - inside[20][1]) * 0.42;
  /** A place on the blanket, in parts of the cockpit's half width. */
  const at = (x, y) => `${fx(p.cx + a * x)} ${fx(lap + a * y)}`;
  const blanket = `M${at(-1.02, 3)}V${fx(lap + a * 0.5)}C${at(-0.84, 0.1)} ${at(-0.6, -0.02)} ${at(-0.4, 0)}S${at(-0.12, 0.13)} ${at(0, 0.15)}S${at(0.2, 0)} ${at(0.4, 0)}S${at(0.84, 0.1)} ${at(1.02, 0.5)}V${fx(lap + a * 3)}Z`;
  h += `<clipPath id="bj-in">${poly(inside, '')}</clipPath><g style="clip-path:url(#bj-in)">${area(blanket, '#a5382f')}${area(blanket, 'url(#bj-plaid)')}${area(blanket, 'url(#bj-folds)')}${line(blanket, '#e8d3b4', M * 0.0036, 0.75)}</g>`;
  // the rest of the paddle's shaft: over the rim, the opening and your knees
  h += shade(near * 0.6, near * 1.2) + shaft(near * 0.6, near * 1.24);

  // a loop of cord to carry it by, at the tip
  const [tx, ty] = deck(0, BOW * 0.985);
  const k = (p.F * 0.02) / BOW;
  h += line(
    `M${fx(tx)} ${fx(ty)}q${fx(-k * 1.6)} ${fx(-k * 1.8)} 0 ${fx(-k * 2)}t0 ${fx(k * 2)}`,
    '#e8dcc4',
    Math.max(1, k * 0.34)
  );
  return h;
}

// ---------- the rod ----------

const PIECES = 8; // that the rod is made of
/** Where the rod's tip is when it leans by `lean` degrees and each piece is turned `bend` times its share. */
function rodAt({ x, y, long, lean }, bend) {
  let [a, px, py] = [lean, x, y];
  for (let i = 0; i < PIECES; i++) {
    a += bend * share(i);
    px += (Math.sin((a * Math.PI) / 180) * long) / PIECES;
    py -= (Math.cos((a * Math.PI) / 180) * long) / PIECES;
  }
  return [px, py];
}
/** How much of the bending the rod's piece `i` does: the thin end more than the thick one (all of them together: 1). */
const share = (i) => (i * 2) / (PIECES * (PIECES - 1));

/** The reel, drawn as if the rod were 2 thick and upright, its foot on it at (0, 0). */
const REEL =
  line('M0 2V-2.4M0 0H3.6', '#39455a', 1.5) +
  line('M5.4 1.4L9 4.4', '#aebccb', 0.9) +
  area('M9-0.2Q10.6 1 9.8 3.4Q9 5.2 8 4.4Q7-0.6 9-0.2Z', '#c69a68') +
  area('M3.2-2.6Q3-4 4.6-4H7Q8.6-4 8.4-2.4L8 2Q7.8 3.6 6.4 3.6H5Q3.6 3.6 3.5 2Z', '#39455a') +
  area('M3.6-2.4Q3.5-3.4 4.6-3.4H5.4L5 3H4.8Q4 3 3.9 2Z', '#7f8fa6') +
  area('M3.4-4.4H8.2L7.8-9H3.8Z', '#e8d9a8') +
  line('M3.6-5.4H8M3.7-6.6H7.9M3.8-7.8H7.8', '#b59b5c', 0.35) +
  area('M3-9.8Q3-10.6 3.8-10.6H7.8Q8.6-10.6 8.6-9.8V-8.8H3Z', '#d5a443') +
  area('M3-9.8Q3-10.6 3.8-10.6H5V-8.8H3Z', '#f6dc92') +
  area('M2.6-4.6H9V-3.6H2.6Z', '#d5a443') +
  line('M2.9-4Q1.4-7.6 3.6-9.6', '#c9d5e1', 0.5);
/** The rod, as pieces that hang on each other. `rod`: { x, y, long, lean, bend: how it rests, pull: how far it bends in the win, w: how thick it is }. */
function rodOf(rod) {
  const step = rod.long / PIECES;
  /** How thick it is, `t` of the way up. */
  const thick = (t) => rod.w * (1 - 0.8 * t ** 0.8);
  /** Piece `i`, with all that's above it. */
  const part = (i) => {
    if (i === PIECES) return '';
    const [a, b] = [thick(i / PIECES), thick((i + 1) / PIECES)];
    let art =
      area(`M${fx(-a)} 0L${fx(-b)} ${fx(-step - 1)}H${fx(b)}L${fx(a)} 0Z`, '#5b2430') +
      area(
        `M${fx(-a * 0.7)} 0L${fx(-b * 0.7)} ${fx(-step - 1)}H${fx(-b * 0.1)}L${fx(-a * 0.1)} 0Z`,
        '#d98a70',
        0.75
      );
    const w = rod.w;
    if (i === 0)
      // the cork handle, and the reel beside it
      art +=
        put(REEL, 0, -w * 6, w) +
        area(
          `M${fx(-w * 1.9)} ${fx(w * 4)}L${fx(-w * 1.6)} ${fx(-w * 13)}H${fx(w * 1.6)}L${fx(w * 1.9)} ${fx(w * 4)}Z`,
          '#c69a68'
        ) +
        area(
          `M${fx(-w * 1.4)} ${fx(w * 4)}L${fx(-w * 1.1)} ${fx(-w * 13)}H${fx(-w * 0.2)}V${fx(w * 4)}Z`,
          '#ecc997'
        ) +
        [1, 3, 5.6, 8, 10.4]
          .map((k) => line(`M${fx(-w * 1.6)} ${fx(-w * k)}H${fx(w * 1.6)}`, '#8f673d', w * 0.2, 0.6))
          .join('') +
        area(`M${fx(-w * 1.7)} ${fx(-w * 13)}H${fx(w * 1.7)}V${fx(-w * 14)}H${fx(-w * 1.7)}Z`, '#d8dfe8');
    else {
      // a ring for the line, bound on with thread
      const q = Math.max(1.6, w * (1.5 - i * 0.1));
      const reach = i === PIECES - 1 ? `L0 ${fx(-step)}` : `V${fx(-step - w * 2)}`;
      art += line(`M${fx(-q - a)} ${fx(-w * 2)}${reach}`, '#e6f1fa', Math.max(0.6, w * 0.13), 0.6); // (the line, on to the next)
      art +=
        line(`M0 ${fx(-w)}V${fx(-w * 3)}`, '#f0b45c', a * 2.3) +
        `<ellipse cx="${fx(-q - a)}" cy="${fx(-w * 2)}" rx="${fx(q * 0.7)}" ry="${fx(q)}" style="stroke:#cfd9e4;stroke-width:${fx(Math.max(0.8, w * 0.28))}"/>`;
    }
    return el(
      'bj-piece',
      {
        top: i ? `${fx(-step)}px` : '0px',
        '--rest': deg(rod.bend * share(i)),
        '--pull': deg(rod.pull * share(i)),
      },
      `<svg width="1" height="1">${art}</svg>${part(i + 1)}`
    );
  };
  return el(
    'bj-rod',
    { left: `${fx(rod.x)}px`, top: `${fx(rod.y)}px`, transform: `rotate(${deg(rod.lean)})` },
    part(0)
  );
}

// ---------- the scene ----------

/**
 * Kayak: a lake at first light, seen from a wooden kayak: its deck running ahead to the bow, the rod
 * over the water, a tent on a sand bar, and spruces behind it.
 */
function kayak(r) {
  const p = seat();
  const { W, H, M, wide, hy, eye } = p;
  // where the sun will come up (a gap in the trees), and the camp
  const sun = W * (wide ? 0.33 : 0.27);
  const camp = [W * (wide ? 0.86 : 0.74), hy + M * 0.052];

  // ---- the sky, with the morning star and thin clouds lit from below
  let sky =
    `<rect width="${fx(W)}" height="${fx(hy + 4)}" style="fill:url(#bj-sky)"/>` +
    oval(sun, hy, W * (wide ? 0.42 : 0.8), 'url(#bj-dawn)', hy * 0.62);
  const stars = [
    [0.1, 0.12],
    [0.3, 0.05],
    [0.55, 0.16],
    [0.68, 0.06],
    [0.9, 0.2],
    [0.42, 0.24],
  ];
  sky += `<path d="${stars.map(([x, y]) => `M${fx(W * x)} ${fx(hy * y)}h.01`).join('')}" style="stroke:#fff;stroke-opacity:.55;stroke-width:1.6;stroke-linecap:round"/>`;
  const bars = wide
    ? [
        [0.16, 0.5, 0.2],
        [0.42, 0.62, 0.26],
        [0.3, 0.74, 0.16],
        [0.86, 0.4, 0.2],
        [0.66, 0.56, 0.12],
      ]
    : [
        [0.2, 0.46, 0.36],
        [0.62, 0.56, 0.4],
        [0.86, 0.36, 0.34],
        [0.24, 0.66, 0.26],
      ];
  for (const [x, y, w] of bars) {
    const [a, b, c, t] = [W * x, hy * y, W * w, hy * 0.022];
    /** The cloud, `dy` px further down and `k` times as wide. */
    const bank = (dy, k) =>
      `M${fx(a - c * 0.5 * k)} ${fx(b + dy)}Q${fx(a - c * 0.2)} ${fx(b + dy - t * 2.2)} ${fx(a)} ${fx(b + dy - t * 0.9)}T${fx(a + c * 0.5 * k)} ${fx(b + dy)}Q${fx(a + c * 0.1)} ${fx(b + dy + t * 1.5)} ${fx(a - c * 0.5 * k)} ${fx(b + dy)}Z`;
    sky += area(bank(0, 1), '#8197b4', 0.5) + area(bank(t * 0.6, 0.86), '#f3b99a', 0.32 + y * 0.4);
  }
  let h = defs(PAINT + PLAID_AND_RAYS) + screen(sky);
  // geese, far off
  const g = M * 0.011;
  const geese = [0, 1, 2, 3, 4, 5, 6].map((i) => [Math.abs(i - 2) * 2.6, (i - 2) * 1.5]);
  h += sprite(
    'bj-geese',
    -g * 24,
    hy * 0.3,
    g * 22,
    g * 14,
    '-2 -5 22 14',
    line(
      geese.map(([x, y]) => `M${fx(16 - x - 1)} ${fx(y - 0.5)}q.6-.5 1 .3q.5-.9 1.2-.5`).join(''),
      '#26405f',
      0.34
    ),
    { '--dx': `${fx(W + g * 60)}px` }
  );
  h += el('bj-sunrise', { height: `${fx(hy + 4)}px` });

  // ---- the shore: hills, woods and the sand bar, and the lake under them
  const past = W * 0.05;
  /** A line of hills: [x, how high above the water] in parts of the window's width and shorter side. */
  const ridge = (list, colour) =>
    land(
      list.map(([x, y]) => [W * x, hy - M * y]),
      W,
      hy + 2,
      colour
    );
  const hills =
    ridge(
      [
        [0, 0.1],
        [0.12, 0.17],
        [0.26, 0.09],
        [0.4, 0.075],
        [0.55, 0.14],
        [0.72, 0.21],
        [0.88, 0.15],
        [1, 0.19],
      ],
      '#7f97b0'
    ) +
    ridge(
      [
        [0, 0.12],
        [0.1, 0.085],
        [0.22, 0.04],
        [0.34, 0.03],
        [0.48, 0.07],
        [0.62, 0.12],
        [0.8, 0.09],
        [1, 0.13],
      ],
      '#5d7a97'
    );
  /** How high the trees get at x: hardly at all where the sun will be. */
  const gapAt = (x) =>
    Math.min(1, Math.max(0, Math.abs(x - sun) / W - (wide ? 0.05 : 0.07)) * (wide ? 7 : 4.5));
  const farWood = wood(
    r,
    -past,
    W + past,
    () => hy,
    (x) => M * (0.045 + 0.055 * gapAt(x)),
    M * 0.016
  );
  const nearFrom = W * (wide ? 0.47 : 0.44);
  const nearWood = wood(
    r,
    nearFrom,
    W + past,
    (x) => hy + M * 0.012,
    (x) => M * (0.1 + 0.16 * Math.min(1, (x - nearFrom) / (W * 0.24))),
    M * 0.034
  );
  const front = wood(
    r,
    nearFrom + W * 0.06,
    W + past,
    () => hy + M * 0.016,
    (x) => M * (0.07 + 0.09 * Math.min(1, (x - nearFrom) / (W * 0.3))),
    M * 0.06
  );
  const left = wood(
    r,
    -past,
    W * (wide ? 0.14 : 0.09),
    () => hy + M * 0.004,
    (x) => M * (0.2 - 0.14 * Math.max(0, x / (W * (wide ? 0.14 : 0.09)))),
    M * 0.026
  );
  const trees = area(farWood, '#3f5e7c') + area(left + nearWood, '#1f3c55') + area(front, '#16304a');
  // the lake, and all that upside down in it
  let shore = `<rect y="${fx(hy)}" width="${fx(W)}" height="${fx(H - hy)}" style="fill:url(#bj-lake)"/>`;
  shore += oval(sun, hy, W * (wide ? 0.2 : 0.34), 'url(#bj-dawn)', M * 0.3, 0.75);
  shore += `<g transform="matrix(1 0 0 -.82 0 ${fx(hy * 1.82)})" style="opacity:.42">${hills}${trees}</g>`;
  shore += hills + trees;
  // the camp's place, and the sand bar under all of it: a low tongue of sand, with pale water
  // over the sand that goes on under it
  const c = M * (wide ? 0.00165 : 0.0019);
  const tent = [camp[0] + 30 * c, camp[1]];
  const fire = [camp[0] - 78 * c, camp[1] + 12 * c];
  const bear = [camp[0] - 128 * c, camp[1] + 10 * c];
  const end = bear[0] - 32 * c; // (where the bear's log ends, and a little more)
  const [sx0, sx1] = [Math.min(W * (wide ? 0.44 : 0.3), end - 60 * c), W + past];
  /** The sand's outline, let out by `k` toward us. */
  const bar = (k) =>
    lumps([
      [sx0 - k * M * 0.7, hy + M * 0.036 + k * M * 0.1],
      [W * 0.52, hy + M * 0.014],
      [W * 0.75, hy + M * 0.008],
      [sx1, hy + M * 0.004],
      [sx1 + 4, hy + M * 0.06],
      [sx1, camp[1] + 28 * c + k * M * 0.42],
      [tent[0], camp[1] + 32 * c + k * M * 0.4],
      [fire[0], camp[1] + 31 * c + k * M * 0.36],
      [end, camp[1] + 27 * c + k * M * 0.3],
      [sx0 + (end - sx0) * 0.45, hy + M * 0.066 + k * M * 0.18],
      [sx0 - k * M * 0.7, hy + M * 0.036 + k * M * 0.1],
    ]) + 'Z';
  shore +=
    area(bar(0.34), '#5fa7ad', 0.2) + area(bar(0.17), '#8cc6bd', 0.3) + area(bar(0.05), '#5b4d49', 0.5);
  shore += area(bar(0), 'url(#bj-sand)');
  // ripples in the sand, pebbles, driftwood and tufts of grass
  let marks = '';
  let stones = '';
  for (let i = 0; i < 26; i++) {
    const t = r() ** 0.7;
    const x = sx0 + (W - sx0) * (0.18 + 0.8 * t);
    const y = hy + M * between(r, 0.026, 0.03 + 0.056 * Math.min(1, t * 1.5));
    if (i % 3)
      marks += `M${fx(x)} ${fx(y)}q${fx(M * 0.016)} ${fx(-M * 0.004)} ${fx(M * between(r, 0.03, 0.05))} 0`;
    else stones += `M${fx(x)} ${fx(y)}h${fx(M * 0.003)}`;
  }
  shore += line(marks, '#8d725c', M * 0.0022, 0.5) + line(stones, '#6d625f', M * 0.0056, 0.8);
  let grass = '';
  for (let i = 0; i < 34; i++) {
    const x = W * between(r, 0.56, 1.02);
    const y = hy + M * between(r, 0.012, 0.022);
    for (const a of [-1.2, -0.3, 0.6, 1.4])
      grass += `M${fx(x)} ${fx(y)}q${fx(a * M * 0.002)} ${fx(-M * 0.01)} ${fx(a * M * 0.007)} ${fx(-M * between(r, 0.012, 0.022))}`;
  }
  shore += line(grass, '#3f6358', M * 0.0024, 0.95);
  // light on the water: strokes that get longer and further apart toward us. The bright ones come
  // and go, in two lots; the dark ones are painted on the lake.
  const glints = ['', ''];
  const darks = [];
  const rows = wide ? 34 : 50;
  for (let i = 0; i < rows; i++) {
    const t = (i + r() * 0.8) / rows;
    const y = hy + M * 0.02 + (H - hy) * t ** 1.7;
    const size = 0.012 + 0.09 * t ** 1.2; // of the shorter side
    const many = Math.max(2, Math.round((W / M / size) * 0.13));
    for (let k = 0; k < many; k++) {
      const x = W * between(r, -0.02, 1.02);
      const w = M * size * between(r, 0.6, 1.5);
      if (x > sx0 - M * 0.05 && y < hy + M * 0.135) continue; // (that's sand)
      // a crescent, thin at both ends
      const dip = w * between(r, 0.05, 0.1);
      const d = `M${fx(x - w / 2)} ${fx(y)}Q${fx(x - w * 0.1)} ${fx(y - dip * 2)} ${fx(x + w / 2)} ${fx(y - dip * 0.4)}Q${fx(x)} ${fx(y - dip * 0.7)} ${fx(x - w / 2)} ${fx(y)}Z`;
      const bySun = Math.max(0, 1 - Math.abs(x - sun) / (W * (0.12 + 0.2 * t)));
      const colour =
        r() < bySun * 1.1 ? pick(r, ['#ffd9b0', '#f9c3a0']) : mix('#a9c4d8', '#4f83b4', Math.min(1, t * 1.4));
      if (r() < 0.3) darks.push(area(d, '#091935', 0.45));
      else glints[(i + k) % 2] += area(d, colour, fx(0.8 - 0.32 * t));
    }
  }
  shore += darks.join('');
  // the camp
  shore +=
    oval(fire[0], fire[1] + 2 * c, 92 * c, 'url(#bj-firelight)', 26 * c) +
    oval(tent[0] - 14 * c, tent[1] + 4 * c, 70 * c, 'url(#bj-firelight)', 16 * c);
  shore += put(TENT, ...tent, c) + put(LOGS, ...fire, c);
  h += stays(screen(shore));
  h += sprite(
    'bj-lit',
    tent[0] - 80 * c,
    tent[1] - 90 * c,
    150 * c,
    110 * c,
    '-80 -90 150 110',
    oval(-6, -30, 70, 'url(#bj-firelight)', 56)
  );
  h += sprite('bj-flame', fire[0] - 16 * c, fire[1] - 36 * c, 32 * c, 42 * c, '-16 -36 32 42', FLAME);
  // its smoke
  for (let i = 0; i < 4; i++)
    h += sprite(
      'bj-smoke',
      fire[0] - 24 * c,
      fire[1] - 62 * c,
      48 * c,
      48 * c,
      '-24 -24 48 48',
      oval(0, 0, 24, 'url(#bj-mist)'),
      {
        '--dx': `${fx(M * 0.09)}px`,
        '--dy': `${fx(-M * 0.3)}px`,
        '--delay': `${-i * 3}s`,
      }
    );
  const bearBox = [bear[0] - 28 * c, bear[1] - 54 * c, 56 * c, 60 * c, '-28 -54 56 60'];
  h += sprite('bj-bear', ...bearBox, BEAR_SITS) + sprite('bj-cheer', ...bearBox, BEAR_CHEERS);

  // ---- the light on the water
  glints.forEach((art, i) => {
    // (one of the two)
    h += band(
      'bj-glints',
      { '--dx': `${fx(M * (i ? -0.016 : 0.012))}px`, '--d': `${5 + i * 2.3}s`, '--delay': `${-i * 3.1}s` },
      art,
      hy + M * 0.01
    );
  });
  h += el('bj-lake', { top: `${fx(hy)}px`, height: `${fx(H - hy)}px` });

  // ---- fish, deep down beside the kayak
  const deep = wide
    ? [
        [0.02, 0.9, 0.36, -0.12, 0.17, 31, 0],
        [0.98, 0.78, -0.34, 0.14, 0.14, 37, 14],
        [0.94, 0.98, -0.3, -0.26, 0.2, 34, 23],
      ]
    : [
        [-0.05, 0.74, 0.44, -0.09, 0.2, 29, 0],
        [1.05, 0.56, -0.5, 0.09, 0.15, 36, 13],
        [1.06, 0.8, -0.4, -0.16, 0.24, 33, 24],
      ];
  for (const [x, y, dx, dy, k, secs, late] of deep) {
    const w = M * k;
    const a = (Math.atan2(dy * H, dx * W) * 180) / Math.PI;
    h += sprite(
      'bj-deep',
      W * x - w / 2,
      H * y - w * 0.24,
      w,
      w * 0.48,
      '-56 -27 112 54',
      `<g transform="scale(1 ${Math.abs(a) > 90 ? -1 : 1})">${DEEP_FISH}</g>`,
      {
        '--dx': `${fx(W * dx)}px`,
        '--dy': `${fx(H * dy)}px`,
        '--a': deg(a),
        '--rest': [0.3, 0.12, 0.62][Math.round(late / 12)],
        '--d': `${secs}s`,
        '--delay': `${-late}s`,
      }
    );
  }

  // ---- loons
  const loons = wide
    ? [
        [0.13, 0.52, 0.12, 1, 0.07, 41],
        [0.9, 0.62, 0.15, 0, -0.08, 47],
      ]
    : [
        [0.13, 0.5, 0.2, 1, 0.1, 41],
        [0.91, 0.47, 0.14, 0, -0.05, 47],
      ];
  for (const [x, y, k, chick, by, secs] of loons) {
    const w = M * k;
    const flip = by < 0 ? -1 : 1;
    h += el(
      'bg-float',
      {
        left: `${fx(W * x - w / 2)}px`,
        top: `${fx(H * y - w * 0.4)}px`,
        '--dx': `${fx(W * by)}px`,
        '--dy': `${fx(M * 0.006)}px`,
        '--d': `${secs}s`,
        '--delay': `${-secs * 0.3}s`,
      },
      sprite(
        'bj-bob',
        0,
        0,
        w,
        w * 0.62,
        '-60 -48 124 76.9',
        `<g transform="scale(${flip} 1)"><g transform="translate(0 4) scale(1 -.6)" style="opacity:.3">${loon(chick)}</g>${loon(chick)}<path d="M-58 4Q0 9 40 3M-44 9Q0 14 30 9" style="stroke:#a9c8de;stroke-opacity:.6;stroke-width:1.5;stroke-linecap:round"/></g>`,
        { '--delay': `${fx(-x * 4)}s` }
      )
    );
  }

  // ---- mist over the water by the shore
  for (const [x, y, w, t, by, secs] of [
    [0.2, 0.02, 0.8, 0.07, 0.12, 46],
    [0.62, 0.1, 0.9, 0.08, -0.16, 58],
    [0.05, 0.17, 0.7, 0.06, 0.2, 52],
    [0.95, 0.05, 0.6, 0.06, -0.1, 40],
  ])
    h += el('bj-mist', {
      left: `${fx(W * (x - w / 2))}px`,
      top: `${fx(hy + M * (y - t))}px`,
      width: `${fx(W * w)}px`,
      height: `${fx(M * t * 2)}px`,
      '--dx': `${fx(W * by)}px`,
      '--d': `${secs}s`,
      '--delay': `${-secs * x}s`,
    });

  // ---- the kayak, and what goes with it as it rocks: the rod, the line and the float
  const rod = wide
    ? {
        x: p.cx + Math.min(W * 0.16, H * 0.27),
        y: H * 1.02,
        long: H * 0.82,
        lean: 5,
        bend: -16,
        pull: -74,
        w: M * 0.0068,
      }
    : {
        x: W * 0.9,
        y: H,
        long: H * 0.59,
        lean: -8,
        bend: -14,
        pull: -58,
        w: Math.min(M * 0.0104, H * 0.0052),
      };
  const float = wide ? [W * 0.34, H * 0.61] : [W * 0.27, H * 0.585];
  const [tx, ty] = rodAt(rod, rod.bend);
  layout.kayak = { W, H, M, wide, hy, sun, rod, float };
  const f = M * (wide ? 0.0019 : 0.0024);
  const lineArt = `M${fx(tx)} ${fx(ty)}Q${fx(tx + (float[0] - tx) * 0.62)} ${fx(ty + (float[1] - ty) * 0.72)} ${fx(float[0])} ${fx(float[1] - 18 * f)}`;
  for (let i = 0; i < 2; i++)
    h += sprite(
      'bj-ring',
      float[0] - 40 * f,
      float[1] - 12 * f,
      80 * f,
      24 * f,
      '-40 -12 80 24',
      '<ellipse rx="38" ry="10.6" style="stroke:#bcd6e8;stroke-width:1.6"/>',
      { '--delay': `${-i * 2.4}s` }
    );
  const [bx, by] = p.deck(0, p.BOW * 0.95);
  const d = M * (wide ? 0.0011 : 0.0013);
  h += el(
    'bj-boat bg-full',
    { 'transform-origin': `${fx(p.cx)}px ${fx(H)}px` },
    stays(strip(deckOf(r, p), p.tipY - M * 0.09, H * 1.03)) +
      sprite(
        'bj-line',
        float[0],
        ty - 2,
        tx - float[0] + 2,
        float[1] - ty + 2,
        [float[0], ty - 2, tx - float[0] + 2, float[1] - ty + 2].map(fx).join(' '),
        line(lineArt, '#e6f1fa', Math.max(0.8, M * 0.0018), 0.75)
      ) +
      sprite(
        'bj-float',
        float[0] - 12 * f,
        float[1] - 22 * f,
        24 * f,
        34 * f,
        '-12 -22 24 34',
        `<g transform="scale(1 -.5)" style="opacity:.35">${FLOAT}</g>${FLOAT}`
      ) +
      rodOf(rod) +
      el(
        'bj-visit',
        { left: `${fx(bx)}px`, top: `${fx(by)}px`, '--u': `${fx(M * 0.01)}px` },
        sprite('', -32 * d, -16 * d, 64 * d, 46 * d, '-32 -16 64 46', DRAGONFLY) +
          sprite('bj-wings', -32 * d, -16 * d, 64 * d, 46 * d, '-32 -16 64 46', WINGS)
      )
  );
  return h;
}

// ---------- the win ----------

// A rainbow trout, 200 long about (0, 0), facing right with its mouth at (97, 3). Its tail is apart: it beats.
const TROUT_TAIL =
  area('M-58-9Q-78-12-99-31Q-101-27-92-1Q-101 24-99 29Q-78 12-58 8Z', '#7d8f74') +
  line('M-68-5L-93-22M-70-2L-90-11M-70 2L-90 9M-68 5L-93 20', '#5c6d58', 1.6, 0.8) +
  line('M-76-9h.01M-84-16h.01M-78 5h.01M-87 14h.01M-83-4h.01', '#22302b', 3.4);
// its freckles, big and small, as dots of a line
const FRECKLES =
  line(
    'M52-20h.01M44-14h.01M21-27h.01M8-23h.01M-8-22h.01M-22-18h.01M-38-15h.01M34-16h.01M62-16h.01M20-11h.01',
    '#22302b',
    5,
    0.85
  ) +
  line(
    'M40-24h.01M28-21h.01M14-16h.01M0-18h.01M-14-14h.01M-30-14h.01M-44-9h.01M-52-8h.01M73-16h.01M-4-11h.01',
    '#22302b',
    3.6,
    0.85
  );
const TROUT =
  // its fins: on its back, a little one behind that, and below
  area('M-2-27Q4-47 26-45Q28-36 34-25Z', '#6f8468') +
  area('M-46-14Q-50-25-59-26Q-57-18-54-11Z', '#c97a5e') +
  area('M-14 23Q-20 38-34 42Q-34 30-32 18ZM-40 15Q-46 27-58 30Q-58 20-54 11Z', '#e58f77') +
  // its body, dark above and white below, and the pink along its side
  area(
    'M99-1Q88-20 62-26Q20-36-24-25Q-50-18-66-9Q-75 0-66 8Q-40 20-8 26Q40 34 74 20Q93 13 97 5L88 4Z',
    'url(#bj-trout)'
  ) +
  area('M74 20Q40 34-8 26Q-40 20-66 8Q-70 6-69 3Q-30 14 8 17Q50 19 78 10Z', '#f6f1e2') +
  area('M70-7Q30-13-14-9Q-46-6-66-3Q-73 0-66 3Q-40 6-4 7Q36 9 68 5Z', '#f0808c', 0.85) +
  area('M66-4Q30-8-14-5Q-40-3-58-1Q-30 1 0 1Q36 1 66 0Z', '#ffc2bd', 0.7) +
  // its head: the gill cover, the mouth, the eye
  area('M70-23Q58-12 60 4Q62 18 72 21Q90 14 96 6L88 4L99-1Q90-17 70-23Z', '#8fa58b', 0.75) +
  area('M64-10Q74-14 78-4Q78 8 68 13Q60 6 64-10Z', '#f0808c', 0.7) +
  line('M71-22Q59-10 61 5Q63 16 71 20', '#4c5f50', 1.8, 0.8) +
  line('M99-1L87 4L96 6', '#4c5f50', 2) +
  oval(82, -9, 5, '#f3d98e') +
  oval(82.6, -9, 3, '#12181a') +
  oval(83.8, -10.4, 1, '#fff') +
  FRECKLES +
  // the fin by its gills, and light on its back
  area('M52 10Q44 26 28 30Q32 16 44 7Z', '#e58f77') +
  line('M66-22Q24-31-22-20', '#e9f6e4', 2, 0.5);

// A trout that's small and far away: the same shape, without what can't be seen from there.
const LITTLE_TROUT =
  area(
    'M-58-9Q-78-12-99-31Q-101-27-92-1Q-101 24-99 29Q-78 12-58 8ZM-2-27Q4-47 26-45Q28-36 34-25Z',
    '#7d8f74'
  ) +
  area('M-14 23Q-20 38-34 42Q-34 30-32 18ZM-40 15Q-46 27-58 30Q-58 20-54 11Z', '#e58f77') +
  area(
    'M99-1Q88-20 62-26Q20-36-24-25Q-50-18-66-9Q-75 0-66 8Q-40 20-8 26Q40 34 74 20Q93 13 97 5L88 4Z',
    'url(#bj-trout)'
  ) +
  area('M70-7Q30-13-14-9Q-46-6-66-3Q-73 0-66 3Q-40 6-4 7Q36 9 68 5Z', '#f0808c', 0.85) +
  area('M52 10Q44 26 28 30Q32 16 44 7Z', '#e58f77') +
  FRECKLES +
  oval(82, -9, 5, '#f3d98e') +
  oval(82.6, -9, 3, '#12181a');

/** One jet of a splash, as path data: from (x, 4), `w` wide, bending over to a round end at (tx, ty). */
const jet = (x, w, tx, ty) => {
  const q = w * 0.3;
  const [cx, cy] = [x + (tx - x) * 0.3, ty * 0.62]; // (where it bends)
  return `M${fx(x - w)} 4Q${fx(cx - w * 0.5)} ${fx(cy)} ${fx(tx - q)} ${fx(ty)}A${fx(q)} ${fx(q)} 0 0 1 ${fx(tx + q)} ${fx(ty)}Q${fx(cx + w * 0.5)} ${fx(cy)} ${fx(x + w)} 4Z`;
};
/** Water that jumps up where something goes in or out: 140 wide and 96 tall, on (0, 6). */
const CROWN =
  area(
    [
      [-34, 9, -64, -34],
      [-22, 9, -40, -60],
      [-6, 9, -15, -80],
      [10, 9, 20, -72],
      [24, 9, 44, -52],
      [36, 9, 65, -28],
    ]
      .map((j) => jet(...j))
      .join(''),
    '#a9d0ea',
    0.7
  ) +
  area(
    [
      [-30, 8, -50, -22],
      [-15, 8, -27, -46],
      [1, 8, 2, -62],
      [16, 8, 31, -42],
      [30, 8, 52, -18],
    ]
      .map((j) => jet(...j))
      .join(''),
    '#e9f6fe',
    0.9
  ) +
  oval(0, 4, 46, '#f6fbff', 7, 0.9) +
  line('M-56-48h.01M-28-74h.01M8-84h.01M36-66h.01M58-42h.01', '#fff', 5.6, 0.9);

/** A splash at (x, y): rings, a crown of water and `n` drops. `s`: how big, `at`: when (s). */
function splash(r, x, y, s, at, n = 14) {
  let h = '';
  for (let i = 0; i < 2; i++)
    h += sprite(
      'bj-rings',
      x - s,
      y - s * 0.28,
      s * 2,
      s * 0.56,
      '-50 -14 100 28',
      '<ellipse rx="47" ry="12.4" style="stroke:#e2f1fb;stroke-width:2.2"/>',
      { '--t': `${fx(at + i * 0.22)}s` }
    );
  h += sprite('bj-crown', x - s * 0.7, y - s * 0.92, s * 1.4, s, '-70 -92 140 100', CROWN, {
    '--t': `${fx(at)}s`,
  });
  for (let i = 0; i < n; i++) {
    const a = (i + between(r, 0.1, 0.9)) / n - 0.5; // (which way: -0.5 to 0.5)
    const q = s * between(r, 0.03, 0.075);
    h += el('bj-drop', {
      left: `${fx(x + a * s * 0.5)}px`,
      top: `${fx(y - q)}px`,
      width: `${fx(q)}px`,
      height: `${fx(q)}px`,
      '--dx': `${fx(a * s * between(r, 1.6, 3))}px`,
      '--dy': `${fx(-s * between(r, 0.7, 1.5) * (1 - Math.abs(a)))}px`,
      '--d': `${fx(between(r, 0.75, 1.05))}s`,
      '--t': `${fx(at + between(r, 0, 0.1))}s`,
    });
  }
  return h;
}

/** The win's sun: the sky gets light, and it comes up over the hills in its rays. */
function sunrise(r, { W, M, hy, sun }) {
  const R = M * 0.09;
  const y = hy - M * 0.115;
  const far = Math.hypot(Math.max(sun, W - sun), y) * 1.02; // (to the corner that's farthest off)
  let rays = '';
  for (let i = 0; i < 15; i++) {
    const a = ((i + between(r, -0.25, 0.25)) / 15) * Math.PI * 2;
    const b = between(r, 0.035, 0.085);
    rays += `M0 0L${fx(Math.cos(a - b) * 100)} ${fx(Math.sin(a - b) * 100)}L${fx(Math.cos(a + b) * 100)} ${fx(Math.sin(a + b) * 100)}Z`;
  }
  return (
    el('bj-day', { height: `${fx(hy + 4)}px` }) +
    sprite('bj-rays', sun - far, y - far, far * 2, far * 2, '-100 -100 200 200', area(rays, 'url(#bj-ray)')) +
    sprite(
      'bj-sun',
      sun - R * 3.4,
      y - R * 3.4,
      R * 6.8,
      R * 6.8,
      '-34 -34 68 68',
      oval(0, 0, 34, 'url(#bj-dawn)') + oval(0, 0, 10, '#fff3cf'),
      { '--by': `${fx(M * 0.24)}px` }
    )
  );
}

/** What the win does to the lake: the sun's light runs over it toward us, row after row, and small fish jump. */
function brightLake(r, { W, H, M, wide, hy, sun }) {
  let h = '';
  const rows = 9;
  for (let i = 0; i < rows; i++) {
    const t = i / (rows - 1);
    const y0 = hy + M * 0.012 + (H - hy) * t ** 1.6;
    const deep = M * (0.02 + 0.1 * t);
    const spread = W * (0.05 + (wide ? 0.13 : 0.24) * t) * 1.5;
    let art = '';
    for (let k = 0; k < 19; k++) {
      const x = sun + (r() + r() - 1) * spread;
      const y = y0 + between(r, 0, deep);
      const w = M * (0.03 + 0.1 * t) * between(r, 0.5, 1.4);
      const dip = w * 0.05;
      art += `M${fx(x - w / 2)} ${fx(y)}Q${fx(x)} ${fx(y - dip * 2)} ${fx(x + w / 2)} ${fx(y - dip * 0.3)}Q${fx(x)} ${fx(y + dip)} ${fx(x - w / 2)} ${fx(y)}Z`;
    }
    const at = [sun - spread - M * 0.12, y0 - M * 0.03, spread * 2 + M * 0.24, deep + M * 0.05];
    h += sprite('bj-path', ...at, at.map(fx).join(' '), area(art, i % 3 ? '#ffdc9e' : '#fff0cc', 0.95), {
      '--t': `${fx(0.45 + t * 1.1)}s`,
    });
  }
  // the fish that jump: [x, y, how long it is, how far it goes, when]
  const jumps = wide
    ? [
        [0.08, 0.5, 0.08, 0.06, 0.75],
        [0.3, 0.47, 0.06, -0.05, 1.05],
        [0.7, 0.58, 0.1, 0.07, 1.3],
        [0.14, 0.78, 0.14, 0.08, 1.6],
        [0.83, 0.66, 0.12, -0.08, 1.95],
        [0.92, 0.84, 0.15, -0.09, 1.15],
        [0.05, 0.93, 0.16, 0.09, 2.3],
      ]
    : [
        [0.6, 0.5, 0.1, 0.12, 0.8],
        [0.95, 0.54, 0.12, -0.14, 1.25],
        [0.56, 0.42, 0.07, -0.09, 1.7],
        [0.04, 0.72, 0.17, 0.13, 1.55],
        [0.95, 0.74, 0.17, -0.12, 2.1],
        [0.03, 0.47, 0.09, 0.12, 2.3],
      ];
  for (const [x, down, k, far, at] of jumps) {
    const w = M * k;
    // (so far down that it stays clear of the sand bar all the way)
    const sandy = Math.max(x, x + far) > (wide ? 0.42 : 0.26);
    const y = sandy ? Math.max(down, (hy + M * (0.125 + k * 1.3)) / H) : down;
    const s = far < 0 ? -1 : 1;
    h += splash(r, W * x, H * y, w * 0.62, at, 3) + splash(r, W * (x + far), H * y, w * 0.62, at + 0.72, 3);
    h += sprite(
      'bj-hop',
      W * x - w / 2,
      H * y - w * 0.25,
      w,
      w * 0.5,
      '-102 -51 204 102',
      `<g transform="scale(${s} 1)">${LITTLE_TROUT}</g>`,
      {
        '--dx': `${fx(W * far)}px`,
        '--up': `${fx(-w * 1.15)}px`,
        '--a': deg(-58 * s),
        '--t': `${fx(at)}s`,
      }
    );
  }
  return h;
}

/** The trout that took the bait, leaping on the line: [its splashes, which belong to the lake, and it with the line]. */
function onTheLine(r, { W, H, M, wide, rod, float }) {
  const long = wide ? M * 0.42 : Math.min(M * 0.52, H * 0.3);
  const [x0, x1] = wide ? [W * 0.16, W * 0.41] : [W * 0.13, W * 0.45]; // where it comes out, and goes in again
  const water = H * (wide ? 0.68 : 0.585);
  const high = H * (wide ? 0.5 : 0.3); // how high its middle gets
  const [out, back] = [0.55, 2.35]; // when it does (s)
  /** Where it is at `t` seconds: its middle, and how far it's turned (degrees). It shakes its head as it goes. */
  const at = (t) => {
    const u = Math.min(1.08, Math.max(0, (t - out) / (back - out)));
    return [
      x0 + (x1 - x0) * u,
      water + long * 0.62 - 4 * (high + long * 0.62) * u * (1 - u),
      -72 + 140 * u + Math.sin(u * 19) * 9,
    ];
  };
  /** The end of the line then: from the float to where the trout comes out, and then in its mouth. */
  const mouth = (t) => {
    if (t <= out) {
      const u = Math.max(0, (t - 0.12) / (out - 0.12));
      return [float[0] + (x0 - float[0]) * u, float[1] + (water - float[1]) * u];
    }
    const [x, y, a] = at(t);
    const [c, s] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
    return [x + ((97 * c - 3 * s) * long) / 200, Math.min(water, y + ((97 * s + 3 * c) * long) / 200)];
  };
  // Both moves are worked out here, with a stop every 50 ms, so that the line always ends at
  // its mouth. (The rod's tip gets to where it's pulled in the first half second: bj-pull.)
  const [from, to] = [rodAt(rod, rod.bend), rodAt(rod, rod.pull)];
  let leap = '';
  let taut = '';
  for (let i = 0; i <= 80; i++) {
    const t = i / 20;
    const [x, y, a] = at(t);
    leap += `${i * 1.25}%{transform:translate(${fx(x)}px,${fx(y)}px) rotate(${fx(a)}deg)}`;
    const u = Math.min(1, t / 0.5);
    const [ax, ay] = [from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u];
    const [bx, by] = mouth(t);
    const turn = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
    taut += `${i * 1.25}%{transform:translate(${fx(ax)}px,${fx(ay)}px) rotate(${fx(turn < 0 ? turn + 360 : turn)}deg) scaleX(${fx(Math.hypot(bx - ax, by - ay) / 100)});opacity:${t > back ? 0 : 1}}`;
  }
  const k = long / 200;
  /** The trout or its tail, about (0, 0). */
  const piece = (cls, art) => sprite(cls, -104 * k, -52 * k, 208 * k, 104 * k, '-104 -52 208 104', art);
  let h = `<style>@keyframes bj-leap{${leap}}@keyframes bj-taut{${taut}}</style>`;
  h += splash(r, ...float, M * 0.09, 0.08, 5);
  h += el('bj-taut', { height: `${fx(Math.max(1.2, M * 0.0028))}px` });
  h += el(
    'bj-above',
    { height: `${fx(water)}px` },
    el('bj-leap', {}, piece('bj-tail', TROUT_TAIL) + piece('bj-body', TROUT))
  );
  // water that drips off it on its way
  for (let i = 0; i < 9; i++) {
    const t = out + 0.12 + i * 0.16;
    const [x, y] = at(t);
    const q = long * between(r, 0.02, 0.042);
    h += el('bj-drip', {
      left: `${fx(x - long * between(r, -0.1, 0.35))}px`,
      top: `${fx(y)}px`,
      width: `${fx(q)}px`,
      height: `${fx(q)}px`,
      '--dx': `${fx(M * between(r, -0.05, 0.05))}px`,
      '--dy': `${fx(Math.max(20, water - y))}px`,
      '--t': `${fx(t)}s`,
    });
  }
  return [
    splash(r, x0, water, long * 0.5, out - 0.05, 11) + splash(r, x1, water, long * 0.62, back - 0.2, 14),
    h,
  ];
}

/**
 * The win: the float goes under, the rod bends, and a trout leaps on the line while the sun
 * comes up. (The rod and the bear do their part in the stylesheet.) Three lots: the sky, the
 * lake, and what's in front, which rocks with the kayak.
 */
function kayakWin(r) {
  const p = layout.kayak;
  if (!p) return '';
  const [splashes, trout] = onTheLine(r, p);
  // (the lake's place starts at its far edge, and all of this is in the window's px)
  const lake = el('bj-over', { top: `${fx(-p.hy)}px`, height: `${fx(p.H)}px` }, brightLake(r, p) + splashes);
  return [sunrise(r, p), lake, trout];
}

export const KAYAK_DESIGNS = { kayak };
export const KAYAK_WINS = {
  kayak: { speed: 1.8, draw: kayakWin, into: ['.bj-sunrise', '.bj-lake', '.bj-boat'] },
};
export const KAYAK_SEEDS = { kayak: 109 };

const PAINT =
  lin('bj-sky', [
    [0, '#24446f'],
    [0.42, '#446c9b'],
    [0.74, '#8fa9be'],
    [0.92, '#e5bfa4'],
    [1, '#f6d3a8'],
  ]) +
  rad('bj-dawn', [
    [0, '#ffe2b0', 0.95],
    [0.3, '#ffc79a', 0.55],
    [0.65, '#f7a98d', 0.18],
    [1, '#f7a98d', 0],
  ]) +
  lin('bj-lake', [
    [0, '#93aec1'],
    [0.07, '#5f88ab'],
    [0.22, '#2f5b8c'],
    [0.5, '#183c6d'],
    [1, '#0c2348'],
  ]) +
  lin('bj-sand', [
    [0, '#d8c09a'],
    [0.6, '#c9a981'],
    [1, '#a5846a'],
  ]) +
  lin('bj-tent', [
    [0, '#f08a3c'],
    [0.6, '#ffb452'],
    [1, '#ffd684'],
  ]) +
  rad('bj-firelight', [
    [0, '#ffd890', 0.8],
    [0.4, '#ffb258', 0.34],
    [1, '#ffb258', 0],
  ]) +
  rad('bj-mist', [
    [0, '#dfe9f2', 0.5],
    [0.5, '#dfe9f2', 0.2],
    [1, '#dfe9f2', 0],
  ]) +
  lin('bj-trout', [
    [0, '#5a7355'],
    [0.32, '#8fa684'],
    [0.6, '#d5ddd2'],
    [1, '#f3f1e6'],
  ]) +
  lin('bj-gloss', [
    [0, '#ffe6cc', 0.5],
    [0.35, '#d5e4f5', 0.2],
    [1, '#b5d0ee', 0.04],
  ]) +
  rad('bj-worn', [
    [0, '#e3c4a0', 0.42],
    [0.55, '#d9b48c', 0.24],
    [1, '#d9b48c', 0],
  ]) +
  lin('bj-folds', [
    [0, '#1a0a14', 0],
    [0.3, '#1a0a14', 0.1],
    [1, '#1a0a14', 0.7],
  ]);
// ...and two that those can't make: the sun's rays, which fade from the middle of the drawing and
// not of each ray, and the blanket's plaid
const PLAID_AND_RAYS =
  '<radialGradient id="bj-ray" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="100"><stop offset="0" stop-color="#fff0c4" stop-opacity=".75"/><stop offset=".3" stop-color="#ffd9a0" stop-opacity=".4"/><stop offset="1" stop-color="#ffd9a0" stop-opacity="0"/></radialGradient>' +
  '<pattern id="bj-plaid" width="44" height="44" patternUnits="userSpaceOnUse" patternTransform="rotate(6)"><path d="M0 0H22V44H0Z" style="fill:#1b1420;fill-opacity:.5"/><path d="M0 0H44V22H0Z" style="fill:#1b1420;fill-opacity:.5"/><path d="M33 0V44M0 33H44" style="stroke:#f0d9b8;stroke-opacity:.35;stroke-width:1.6"/></pattern>';
