// Backgrounds and win effects for six of the themes everyone has from the
// start (Mint, Coral, Lilac, Lagoon, Forest and Ember), and for Deep Sea. Same
// rules as the other background files (js/backgrounds.js explains them): only transform and
// opacity animate, and layouts come from a seeded random generator, so a theme
// always looks the same.
//
// The six are a player's first themes, so each is one simple scene in its
// own colours, with only a few moving parts: calmer than the token themes.
// The scenes keep to the edges and the bottom of the screen, where the
// buttons, the crossword and the wheel leave room. (What goes behind the
// crossword, as Lilac's breeze does, is faint.)
// Styles: css/backgrounds-nature.css (classes start with bv-); drifting leaves
// and petals use the shared drifter (js/backgrounds-extra.js).
//
// Each theme here is a design function (`name(r)`, r: the theme's seeded
// random numbers) returning the background's HTML, and a win effect
// (`nameWin(r, W, H)`: W and H the window in px) returning the extra layer's
// HTML. They're exported at the bottom and joined to the rest in
// js/backgrounds.js.

import {
  seeded,
  fx,
  oval,
  el,
  between,
  deg,
  pick,
  screen,
  put,
  sprite,
  cluster,
  dot,
  mix,
  lumps,
  view,
  strip,
  land,
  go,
  lin,
  rad,
  ring,
  rocker,
  poly,
  outOfFocus,
  stays,
} from './bg-kit.js';
import { drifter, butterfly } from './backgrounds-extra.js';

/** A number cut to 1 decimal, for the many points of small shapes: it keeps their paths short. */
const tenth = (n) => Math.round(n * 10) / 10;

// Where things the win effects start from were drawn (set by the designs:
// a win only plays over its own theme's background, so the design ran first).
const layout = {};

// ======================================================================
// Mint
// ======================================================================
/**
 * A mint leaf growing up from (0, 0), `L` long: teeth along its edges, one half
 * in the light and one in the shade, and puckered between its veins, as mint's
 * are. Its colours: the light half, the dark half, the veins, and where it
 * shines. Without the last it's smooth (for a small one), and with only two
 * it's plain (far off).
 */
function mintLeaf(L, [light, dark, vein, shine]) {
  const TEETH = 8;
  /** Half the leaf's width at `t` of the way up: round near the foot, a point at the tip. */
  const wide = (t) => L * 0.325 * Math.sin(Math.PI * Math.min(0.999, t) ** 0.7) ** 0.8;
  /** The edge up one side (side: -1 left, 1 right), a tooth at a time: each comes out to a point and steps back in. */
  const edge = (side) => {
    let d = '';
    for (let i = 0; i < TEETH; i++) {
      const [t0, t1] = [i / TEETH, (i + 1) / TEETH];
      d += `Q${fx(side * wide(t0 + 0.6 / TEETH) * 1.2)} ${fx(-L * (t0 + 0.4 / TEETH))} ${fx(side * wide(t1) * 1.05)} ${fx(-L * (t1 + 0.012))}`;
      if (i < TEETH - 1) d += `L${fx(side * wide(t1) * 0.91)} ${fx(-L * (t1 + 0.006))}`;
    }
    return d;
  };
  // (the light half goes a little way under the dark one, so nothing shows through between them)
  let s = `<path d="M0 0${edge(-1)}L${fx(L * 0.02)} ${fx(-L * 0.93)}V${fx(-L * 0.05)}Z" style="fill:${light}"/><path d="M0 0${edge(1)}Z" style="fill:${dark}"/>`;
  if (!vein) return s;
  let veins = `M0 ${fx(L * 0.02)}Q${fx(L * 0.008)} ${fx(-L * 0.5)} 0 ${fx(-L * 0.92)}`;
  const puckers = { [-1]: '', 1: '' };
  for (let i = 1; i < TEETH; i++) {
    const t = i / TEETH; // the tooth this vein goes to, and where it leaves the middle one
    const from = t - 0.13 + t * 0.03;
    for (const side of [-1, 1]) {
      const w = wide(t);
      veins += `M0 ${fx(-L * from)}Q${fx(side * w * 0.55)} ${fx(-L * (from + 0.035))} ${fx(side * w * 0.95)} ${fx(-L * t)}`;
      if (shine) puckers[side] += oval(side * w * 0.5, -L * (from + 0.085), w * 0.36, L * 0.026, side * -34);
    }
  }
  return (
    s +
    (shine
      ? `<path d="${puckers[-1]}" style="fill:${shine};fill-opacity:.75"/><path d="${puckers[1]}" style="fill:${light};fill-opacity:.5"/>`
      : '') +
    `<path d="${veins}" style="fill:none;stroke:${vein};stroke-width:${fx(Math.max(0.6, L * 0.012))};stroke-linecap:round"/>`
  );
}

/** A dewdrop, `s` across, at (x, y): the leaf shows through it, with a bright spot, and light gathered on the far side. */
const dew = (x, y, s) =>
  `<ellipse cx="${fx(x + s * 0.06)}" cy="${fx(y + s * 0.12)}" rx="${fx(s * 0.52)}" ry="${fx(s * 0.56)}" style="fill:#0b5a45;fill-opacity:.28"/>` +
  `<ellipse cx="${fx(x)}" cy="${fx(y)}" rx="${fx(s * 0.5)}" ry="${fx(s * 0.54)}" style="fill:#d9fff2;fill-opacity:.6"/>` +
  `<path d="M${fx(x - s * 0.18)} ${fx(y + s * 0.4)}Q${fx(x + s * 0.42)} ${fx(y + s * 0.44)} ${fx(x + s * 0.4)} ${fx(y - s * 0.12)}Q${fx(x + s * 0.24)} ${fx(y + s * 0.3)} ${fx(x - s * 0.18)} ${fx(y + s * 0.4)}Z" style="fill:#fff;fill-opacity:.75"/>` +
  `<ellipse cx="${fx(x - s * 0.17)}" cy="${fx(y - s * 0.2)}" rx="${fx(s * 0.14)}" ry="${fx(s * 0.18)}" style="fill:#fff"/>`;

/** Mint in flower: rings of small lilac flowers crowded up a stem from (0, 0), `S` tall, smaller toward the top, where they're still in bud. */
function mintFlowers(r, S) {
  const parts = { '#6fae98': '', '#8f74cf': '', '#a78fe0': '', '#c0abef': '', '#dfd3f9': '', '#7257b0': '' };
  const [cup, deep, dark, lilac, pale, eye] = Object.keys(parts);
  const RINGS = 9;
  for (let i = 0; i < RINGS; i++) {
    const t = i / (RINGS - 1);
    const y = -S * (0.05 + 0.86 * t ** 0.9);
    const w = S * 0.185 * (1 - t * 0.6 - (t > 0.95 ? 0.18 : 0)) * (i ? 1 : 0.8); // half the ring's width
    parts[cup] += oval(0, y + S * 0.012, w * 0.8, S * 0.036 * (1 - t * 0.4));
    // a row at the back and one in front of it, round the stem
    for (const [n, row] of [
      [4, 0],
      [5, 1],
    ])
      for (let k = 0; k < n; k++) {
        const x = w * (((k + 0.5) / n) * 2 - 1) * (row ? 1 : 0.86) + between(r, -0.08, 0.08) * w;
        const q = S * 0.035 * (1 - t * 0.42) * between(r, 0.85, 1.2);
        const at =
          y + (row ? S * 0.014 : -S * 0.022) - (x / w) ** 2 * S * 0.02 + between(r, -0.008, 0.008) * S;
        const tone = row ? pick(r, [dark, lilac, lilac, pale]) : pick(r, [deep, dark]);
        if (t > 0.86)
          parts[tone] += oval(x * 0.8, at, q * 0.8, q * 1.1); // (a bud)
        else {
          for (const [dx, dy] of [
            [-0.6, -0.5],
            [0.6, -0.5],
            [-0.5, 0.6],
            [0.5, 0.6],
          ])
            parts[tone] += ring(x + dx * q, at + dy * q, q * 0.7);
          if (row) parts[eye] += ring(x, at, q * 0.26);
        }
      }
  }
  parts[lilac] += oval(0, -S * 0.95, S * 0.022, S * 0.034);
  return (
    `<path d="M0 0V${fx(-S * 0.9)}" style="stroke:#3f9c7c;stroke-width:${fx(S * 0.03)};stroke-linecap:round"/>` +
    Object.entries(parts)
      .map(([c, d]) => `<path d="${d}" style="fill:${c}"/>`)
      .join('')
  );
}

// A ladybird seen from above, walking up, about 21 tall with its middle on (0, 0).
const LADYBIRD =
  '<path d="M-5.500 -3L-9 -5.500M-6 1.500H-10M-5.500 5.500L-9 8.500M5.500 -3L9 -5.500M6 1.500H10M5.500 5.500L9 8.500M-1.500 -9.500Q-2 -12 -4 -12.500M1.500 -9.500Q2 -12 4 -12.500" style="fill:none;stroke:#24313a;stroke-width:1;stroke-linecap:round"/><ellipse cx="1" cy="2.600" rx="7.200" ry="8" style="fill:#0b5a45;fill-opacity:.3"/><path d="M-4.200 -5.500C-4 -9.500 -2 -10.400 0 -10.400C2 -10.400 4 -9.500 4.200 -5.500Z" style="fill:#24313a"/><circle cx="-2.400" cy="-7.800" r="1" style="fill:#fff"/><circle cx="2.400" cy="-7.800" r="1" style="fill:#fff"/><ellipse cy="1.500" rx="6.800" ry="7.700" style="fill:#ea5145"/><path d="M0 -6.200C3.800 -6.200 6.800 -2.700 6.800 1.500C6.800 5.700 3.800 9.200 0 9.200Z" style="fill:#d23c34"/><path d="M0 -6.200V9.200" style="stroke:#24313a;stroke-width:.8"/><path d="' +
  [
    [-3.4, -1.4, 1.5],
    [3.4, -1.4, 1.5],
    [-3.3, 4.5, 1.4],
    [3.3, 4.5, 1.4],
    [0, -4.3, 1.5],
  ]
    .map(([x, y, q]) => ring(x, y, q))
    .join('') +
  '" style="fill:#24313a"/><ellipse cx="-3.400" cy="-3.400" rx="1.100" ry="1.700" transform="rotate(30 -3.400 -3.400)" style="fill:#fff;fill-opacity:.6"/>';

/**
 * A sprig of mint growing up from (0, 0), `S` tall: a stem that leans, pairs
 * of leaves getting smaller toward the top, and a tuft at the tip. `cols`:
 * the leaves' colours (see mintLeaf), one taken for each leaf; `drops`: how
 * many dewdrops lie on it. bloom: its tip is in flower; ladybird: there's one
 * on a leaf.
 */
function mintSprig(r, S, cols, { bend = 0.12, drops = 0, bloom = false, ladybird = false } = {}) {
  const PAIRS = 5;
  /** The stem, `t` of the way up. */
  const at = (t) => [S * bend * t * t, -S * t];
  const [tx, ty] = at(0.97);
  const plain = cols[0].length < 3;
  const stem = mix(cols[0][1], '#1c6b52', plain ? 0.2 : 0.35);
  let h = `<path d="M0 ${fx(S * 0.04)}Q0 ${fx(-S * 0.5)} ${fx(tx)} ${fx(ty)}" style="fill:none;stroke:${stem};stroke-width:${fx(Math.max(1.5, S * 0.014))};stroke-linecap:round"/>`;
  const beads = [];
  let guest = '';
  for (let i = 0; i < PAIRS; i++) {
    const t = 0.16 + (i / PAIRS) * (bloom ? 0.68 : 0.8);
    const [x, y] = at(t);
    const L = S * (0.36 - i * 0.05) * between(r, 0.92, 1.08);
    const open = 74 - i * 9; // how far out the pair opens
    // young leaves between the pair and the stem
    if (!plain && i < 4)
      for (const side of [-1, 1])
        h += `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(side * (open * 0.42 + between(r, -6, 6)) + bend * 40 * t)})">${mintLeaf(L * 0.46, cols[1].slice(0, 3))}</g>`;
    for (const side of r() < 0.5 ? [-1, 1] : [1, -1]) {
      const a = side * (open + between(r, -7, 7)) + bend * 40 * t;
      h += `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(a)})">${mintLeaf(L, pick(r, cols))}</g>`;
      if (ladybird && i === 2 && !guest) {
        const [lx, ly] = go(x, y, a, L * 0.52);
        guest = `<g transform="translate(${fx(lx)} ${fx(ly)}) rotate(${fx(a + 14)}) scale(${fx(S / 330)})">${LADYBIRD}</g>`;
      } else if (beads.length < drops * 2 && r() < 0.6) {
        const [bx, by] = go(x, y, a + between(r, -9, 9), L * between(r, 0.4, 0.68));
        beads.push([bx, by, L * 0.1], [bx + L * between(r, -0.12, 0.12), by + L * 0.11, L * 0.045]);
      }
    }
  }
  const [x, y] = at(bloom ? 0.72 : 0.95);
  if (bloom)
    h += `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(bend * 90)})">${mintFlowers(r, S * 0.36)}</g>`;
  for (const a of bloom ? [-52, 56] : [-24, 26, 2])
    h += `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${a})">${mintLeaf(S * 0.13, cols[0])}</g>`;
  return h + beads.map((b) => dew(...b)).join('') + guest;
}

const MINT_NEAR = [
  ['#5fcaa6', '#3bb08a', '#b4f0db', '#8fe2c5'],
  ['#4fbf99', '#2fa37e', '#a6ead0', '#7dd8b7'],
  ['#74d4b3', '#48b994', '#c2f4e2', '#a2ead0'],
];
const MINT_FAR = [['#bfe8d8', '#abdcca']];

// The butterfly's colours: its wings, and their edges.
const LEMON = ['#ffe07a', '#f2b632'];
// A mint flower about (0, 0), 20 across.
const MINT_BLOOM = `<path d="${[45, 135, 225, 315].map((a) => oval(...go(0, 0, a, 5), 3.6, 5.2, a)).join('')}" style="fill:#cbb8f3"/><path d="${[45, 135, 225, 315].map((a) => oval(...go(0, 0, a, 4), 1.6, 3, a)).join('')}" style="fill:#e9e0fb"/><circle r="2.200" style="fill:#8a6cc8"/>`;

/**
 * Mint: sprigs of mint growing in from the corners, one in flower, with dew on
 * their leaves and a ladybird, others behind them out of focus in the morning
 * light, a butterfly, and a few leaves drifting down.
 */
function mint(r) {
  const { W, H, M, wide } = view();
  let h = el('bg-glow', {
    background: `radial-gradient(circle at 90% 2%, rgba(255, 222, 130, 0.55), rgba(255, 236, 178, 0.28) ${wide ? 20 : 24}%, transparent ${wide ? 44 : 52}%), linear-gradient(#f3fcf8, #e6f6ef 55%, #cfebdf)`,
  });
  // behind, out of focus: spots of light and pale sprigs, with sunbeams over them
  let spots = ['', '', ''];
  for (let i = 0; i < 15; i++) {
    const [x, y] = [W * (((i * 0.618) % 1) * 1.04 - 0.02), H * between(r, 0.04, 0.98)];
    spots[i % 3] += ring(x, y, M * between(r, 0.025, 0.075));
  }
  let far = ['#c3ecdb', '#ffffff', '#fdf3cf']
    .map((c, i) => `<path d="${spots[i]}" style="fill:${c};fill-opacity:${[0.55, 0.6, 0.6][i]}"/>`)
    .join('');
  const farAt = wide
    ? [
        [0.2, 1.04, 0.9, 8],
        [0.42, 1.08, 0.62, -10],
        [0.6, 1.08, 0.7, 12],
        [0.8, 1.05, 0.95, -8],
        [0.93, -0.06, 0.55, 200],
      ]
    : [
        [0.36, 1.03, 0.78, -9],
        [0.72, 1.02, 0.95, 7],
        [1.04, 0.62, 0.6, -58],
        [-0.04, 0.55, 0.55, 62],
        [0.68, -0.03, 0.46, 172],
      ];
  for (const [x, y, s, a] of farAt)
    far += `<g transform="translate(${fx(W * x)} ${fx(H * y)}) rotate(${a})">${mintSprig(r, M * s, MINT_FAR)}</g>`;
  /** A sunbeam from the corner, `a` degrees round from straight down, `w` degrees wide. */
  const beam = (a, w, o) => {
    const [x, y] = [W * 1.02, -M * 0.05];
    return poly(
      [[x, y], go(x, y, 180 + a, H + W), go(x, y, 180 + a + w, H + W)],
      `fill:url(#bv-beam);fill-opacity:${o}`
    );
  };
  h += screen(
    `<defs><radialGradient id="bv-beam" gradientUnits="userSpaceOnUse" cx="${fx(W)}" cy="0" r="${fx(Math.hypot(W, H) * 0.86)}"><stop offset="0" stop-color="#fff6d2"/><stop offset="1" stop-color="#fff6d2" stop-opacity="0"/></radialGradient></defs>` +
      outOfFocus(W, H, M * 0.0075, far) +
      beam(14, 7, 0.5) +
      beam(30, 5, 0.4) +
      beam(43, 9, 0.5) +
      beam(62, 6, 0.35)
  );
  // the near ones, each rocking a little: [x, y, size, lean, dewdrops, seconds, more about it]
  // (smaller in a square window, or the one above hides the flower below it)
  const fit = wide ? 1 : Math.max(0.74, Math.min(1, H / W / 1.4));
  const near = wide
    ? [
        [0.04, 1.03, 0.92, 14, 4, 8, { bloom: true }],
        [0.13, 1.05, 0.5, 34, 2, 7],
        [0.95, 1.03, 0.92, -13, 4, 9, { ladybird: true }],
        [0.86, 1.05, 0.5, -32, 2, 6.5, { bloom: true }],
        [-0.01, -0.06, 0.42, 146, 2, 7.5],
      ]
    : [
        [0.02, 1.02, 0.94, 15, 4, 8, { bloom: true }],
        [0.24, 1.03, 0.42, 30, 2, 6.5],
        [0.99, 1.02, 0.74, -17, 3, 9, { ladybird: true }],
        [-0.03, -0.02, 0.62 - (1 - fit) * 0.4, 137, 3, 7.5],
      ];
  for (const [x, y, s, a, drops, secs, more] of near) {
    const S = M * s * fit;
    h += rocker(
      W * x,
      H * y,
      [S * 1.15, S * 1.15, S * 1.15, S * (Math.abs(a) > 90 ? 1.15 : 0.45)],
      `<g transform="rotate(${a})">${mintSprig(r, S, MINT_NEAR, { drops, bend: a > 0 ? 0.1 : -0.1, ...more })}</g>`,
      { turn: 1.3, secs, delay: r() * 8 }
    );
  }
  // loose leaves on their way down
  for (let i = 0; i < 4; i++) {
    const s = between(r, 4.2, 6.6);
    h += drifter(
      r,
      {
        x: between(r, 4, 92),
        size: s,
        fall: [24, 38],
        sway: [4, 6],
        swayX: between(r, 2, 5),
        turn: [between(r, -70, -20), between(r, 20, 70)],
        inner: i % 2 ? 'bx-tumble' : 'bx-sway',
        op: 0.85,
      },
      `<svg viewBox="-10 -21 20 22">${mintLeaf(20, pick(r, MINT_NEAR))}</svg>`
    );
  }
  // a butterfly about the flowers
  const s = M * (wide ? 0.066 : 0.074);
  return (
    h +
    el(
      'bg-shape bg-float',
      {
        left: `${fx(W * (wide ? 0.29 : 0.42))}px`,
        top: `${fx(H * (wide ? 0.4 : 0.575))}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        '--dx': `${fx(-M * 0.16)}px`,
        '--dy': `${fx(-M * 0.1)}px`,
        '--d': '9s',
        '--delay': '-2s',
      },
      `<div class="bv-tilt">${el('bx-flap', { '--sd': '.24s' }, butterfly(...LEMON))}</div>`
    )
  );
}

/** The leaves of the wreath's sprig number `i`: three growing up from (0, 0), one along the wreath and one open to each side, 18 long. */
const wreathLeaves = (i) =>
  [
    [-54, 14, 1],
    [52, 14.5, 2],
    [-2, 18.5, 0],
  ]
    .map(
      ([turn, long, c]) =>
        `<g transform="rotate(${turn + (i % 2 ? 5 : -5)})">${mintLeaf(long, MINT_NEAR[(c + i) % 3])}</g>`
    )
    .join('');

/**
 * Win: a gust lifts sprigs out of the corners and lays them in a wreath round
 * the middle; it comes into flower, its dew flashes, butterflies go by, and
 * the wind takes it away again.
 */
function mintWin(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const R = M * (wide ? 0.33 : 0.37);
  const [cx, cy] = [W / 2, H * (wide ? 0.42 : 0.36)];
  const n = 13;
  let wreath = '';
  for (let i = 0; i < n; i++) {
    const a = (i * 360) / n;
    const s = R * 0.9;
    const [x, y] = go(0, 0, a, R); // where it goes in the wreath, from the middle
    // it comes from the corner on its own side, and leaves on the wind
    const from = [
      x < 0 ? -W * between(r, 0.42, 0.55) : W * between(r, 0.42, 0.55),
      H * between(r, 0.62, 0.72),
    ];
    wreath += sprite(
      'bv-gather',
      R * 1.4 + x - s / 2,
      R * 1.4 + y - s / 2,
      s,
      s,
      '-20 -20 40 40',
      `<g transform="rotate(${fx(a + 90)}) translate(0 8)">${wreathLeaves(i)}</g>`,
      {
        '--fx': `${fx(from[0] - x)}px`,
        '--fy': `${fx(from[1] - y)}px`,
        '--spin': deg((x < 0 ? 1 : -1) * between(r, 180, 420)),
        '--ox': `${fx(M * between(r, 0.3, 0.7))}px`,
        '--oy': `${fx(-M * between(r, 0.1, 0.6))}px`,
        '--off': deg(between(r, 90, 260)),
        '--t': `${fx(0.05 + ((i * 5) % n) * 0.045)}s`,
      }
    );
  }
  // the flowers on it, and the dew
  let [blooms, flash] = ['', ''];
  for (let i = 0; i < 10; i++) {
    const [x, y] = go(0, 0, i * 36 + between(r, -6, 6), R * between(r, 0.94, 1.07));
    blooms += `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(r() * 90)}) scale(${fx((M / 412) * between(r, 0.9, 1.3))})">${MINT_BLOOM}</g>`;
    const [gx, gy] = go(0, 0, i * 36 + 18, R * between(r, 0.88, 1.12));
    flash += `<path transform="translate(${fx(gx)} ${fx(gy)}) scale(${fx((M / 412) * between(r, 0.8, 1.4))})" d="M0 -11L1.700 -1.700L11 0L1.700 1.700L0 11L-1.700 1.700L-11 0L-1.700 -1.700Z"/>`;
  }
  const all = [
    R * 0.18,
    R * 0.18,
    R * 2.44,
    R * 2.44,
    `${fx(-R * 1.22)} ${fx(-R * 1.22)} ${fx(R * 2.44)} ${fx(R * 2.44)}`,
  ];
  wreath +=
    sprite('bv-inbloom', ...all, blooms) + sprite('bv-dewflash', ...all, `<g style="fill:#fff">${flash}</g>`);
  let h = el(
    'bv-wreath',
    {
      left: `${fx(cx - R * 1.4)}px`,
      top: `${fx(cy - R * 1.4)}px`,
      width: `${fx(R * 2.8)}px`,
      height: `${fx(R * 2.8)}px`,
    },
    wreath
  );
  // loose leaves on the same gust
  for (let i = 0; i < 4; i++) {
    const left = i % 2 === 0;
    const s = M * between(r, 0.07, 0.11);
    h += sprite(
      'bv-toss',
      W * (left ? between(r, -0.02, 0.2) : between(r, 0.8, 1.02)) - s / 2,
      H * between(r, 0.72, 0.98) - s / 2,
      s,
      s,
      '-12 -22 24 24',
      mintLeaf(20, pick(r, MINT_NEAR)),
      {
        '--dx': `${fx((left ? 1 : -1) * W * between(r, 0.06, 0.55))}px`,
        '--up': `${fx(-H * between(r, 0.4, 0.86))}px`,
        '--spin': deg((left ? 1 : -1) * between(r, 160, 560)),
        '--d': `${fx(between(r, 2.2, 3.1))}s`,
        '--t': `${fx(0.05 + (i >> 1) * 0.13)}s`,
      }
    );
  }
  for (let i = 0; i < 3; i++) {
    const s = M * between(r, 0.065, 0.085);
    h += el(
      'bx-flit',
      {
        left: `${fx(W * [0.12, 0.86, 0.34][i] - s / 2)}px`,
        top: `${fx(H * between(r, 0.7, 0.9))}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        '--dx': `${fx(M * between(r, -0.2, 0.2))}px`,
        '--wx': `${fx(M * between(r, 0.06, 0.12) * (i % 2 ? 1 : -1))}px`,
        '--up': `${fx(-H * between(r, 0.5, 0.8))}px`,
        '--lean': deg(between(r, 10, 24) * (i % 2 ? 1 : -1)),
        '--d': `${fx(between(r, 2.4, 3))}s`,
        '--t': `${fx(0.4 + i * 0.2)}s`,
      },
      el(
        'bx-flap',
        { '--sd': `${fx(between(r, 0.14, 0.2))}s` },
        butterfly(...(i % 2 ? ['#ffffff', '#cfe9de'] : LEMON))
      )
    );
  }
  return h;
}

// ======================================================================
// Coral
// ======================================================================
/** A closed outline that runs smoothly past these points ([x, y] each). */
function around(pts) {
  /** The point halfway between two, as path data. */
  const mid = (a, b) => `${fx((a[0] + b[0]) / 2)} ${fx((a[1] + b[1]) / 2)}`;
  const last = pts[pts.length - 1];
  return `M${mid(last, pts[0])}${pts.map((p, i) => `Q${fx(p[0])} ${fx(p[1])} ${mid(p, pts[(i + 1) % pts.length])}`).join('')}Z`;
}

/**
 * A branching coral growing up from (x, y), `size` tall, as rounded strokes:
 * one path for each thickness. light: the colour where light falls on it, and
 * of the polyps at its tips (none for one that's far off). spread: how many
 * degrees to either side its branches fan out.
 */
function branchCoral(r, x, y, size, colour, spread = 34, light = '') {
  const DEPTH = 5;
  const paths = Array(DEPTH).fill('');
  let tips = '';
  // a branch from (px, py), `len` long at angle a, and the two or three that fork from its end (depth: forks so far)
  const grow = (px, py, a, len, depth) => {
    const [mx, my] = go(px, py, a + between(r, -14, 14), len * 0.5);
    const [ex, ey] = go(px, py, a, len);
    paths[depth] += `M${fx(px)} ${fx(py)}Q${fx(mx)} ${fx(my)} ${fx(ex)} ${fx(ey)}`;
    if (depth + 1 >= DEPTH) {
      tips += ring(ex, ey, size * 0.012);
      return;
    }
    const arms = depth === 0 ? 3 : r() < 0.35 ? 3 : 2;
    for (let i = 0; i < arms; i++) {
      const out = (i / (arms - 1) - 0.5) * 2 * spread + between(r, -9, 9);
      grow(ex, ey, a * 0.75 + out, len * between(r, 0.62, 0.82), depth + 1);
    }
  };
  grow(x, y, 0, size * 0.27, 0);
  /** All the branches in one colour, `k` times as thick as they are. */
  const branches = (c, k) =>
    paths
      .map(
        (d, i) =>
          `<path d="${d}" style="fill:none;stroke:${c};stroke-width:${fx(size * (0.085 - i * 0.012) * k)};stroke-linecap:round;stroke-linejoin:round"/>`
      )
      .join('');
  if (!light) return branches(colour, 1);
  return (
    branches(colour, 1) +
    `<g transform="translate(${fx(-size * 0.011)} ${fx(-size * 0.004)})">${branches(mix(colour, light, 0.75), 0.26)}</g><path d="${tips}" style="fill:${light}"/>`
  );
}

/**
 * A sea fan growing up from (0, 0), `size` tall: ribs that fork again and again on their way to the
 * edge, none of them crossing another, with fine threads between them, and a lobe round the tips.
 */
function seaFan(r, size, face, rib) {
  const RIBS = 11; // (as many as there are lobes)
  const foot = -size * 0.1; // where the ribs come out of the stalk
  const wide = 82; // how many degrees the fan reaches to either side
  const long = Array.from({ length: RIBS }, () => between(r, 0.9, 1)); // how long each lobe is
  /** The angle that's f of the way across the fan (0 to 1). */
  const angle = (f) => (f - 0.5) * 2 * wide;
  /** The point f of the way across the fan and k of the way out to its edge; `more` px further. */
  const at = (f, k, more = 0) => {
    const a = angle(f);
    const lobe = Math.min(RIBS - 1, Math.max(0, f * RIBS - 0.5));
    const i = Math.min(RIBS - 2, Math.floor(lobe));
    const reach = long[i] + (long[i + 1] - long[i]) * (lobe - i);
    return go(0, foot, a, size * (0.66 + 0.24 * Math.cos((a * Math.PI) / 180)) * reach * k + more);
  };
  const [thick, middling, fine] = [[], [], []]; // the ribs, by how thick they are
  let threads = '';
  /** A rib from [across, out] to [across, out]: it sets off straight outwards, and arrives so too. */
  const reachOut = ([f0, k0], [f1, k1]) => {
    const [p, q, s, t] = [
      at(f0, k0),
      at(f0, k0 + (k1 - k0) * 0.5),
      at(f1, k0 + (k1 - k0) * 0.45),
      at(f1, k1),
    ];
    return `M${p.map(fx).join(' ')}C${[q, s, t].map((c) => c.map(fx).join(' ')).join(' ')}`;
  };
  for (let i = 0; i < RIBS; i++) {
    const f = (i + 0.5) / RIBS;
    const half = 0.25 / RIBS; // how far to either side its forks go
    // the ribs next to each other share a stem, but for the one in the middle
    const stem = i === 5 ? 0.5 : (i < 5 ? Math.floor(i / 2) * 2 + 1 : Math.ceil(i / 2) * 2) / RIBS;
    const fork = 0.3 + 0.04 * (i % 3);
    if (i === 5 || i % 2 === (i < 5 ? 0 : 1))
      thick.push(reachOut([0.5 + (stem - 0.5) * 0.45, 0.02], [stem, 0.2]));
    thick.push(reachOut([stem, 0.2], [f, fork]));
    for (const side of [-1, 1]) {
      const g = f + side * half;
      const next = fork + 0.24 + (side > 0 ? 0.05 : 0);
      middling.push(reachOut([f, fork], [g, next]));
      for (const turn of [-1, 1]) {
        const tip = g + (turn * half) / 2;
        fine.push([g, next, tip]);
      }
    }
  }
  /** Where the fine rib [from, where it begins, its tip] is, k of the way out. */
  const along = ([g, begin, tip], k) => {
    const t = (k - begin) / (0.95 - begin);
    return at(g + (tip - g) * t * t * (3 - 2 * t), k);
  };
  // threads from each fine rib to the next, a little further out each time
  fine.forEach((one, i) => {
    const next = fine[i + 1];
    if (!next) return;
    for (let k = Math.max(one[1], next[1]) + 0.05 + (i % 2) * 0.04; k < 0.9; k += 0.085)
      threads += `M${along(one, k).map(fx).join(' ')}L${along(next, k + 0.015)
        .map(fx)
        .join(' ')}`;
  });
  // the edge of the fan: a lobe for each rib
  let edge = `M0 0L${at(0, 0.3).map(fx).join(' ')}L${at(0, 0.9).map(fx).join(' ')}`;
  for (let i = 0; i < RIBS; i++)
    edge += `Q${at((i + 0.5) / RIBS, 1.12)
      .map(fx)
      .join(' ')} ${at((i + 1) / RIBS, 0.98)
      .map(fx)
      .join(' ')}`;
  edge += `L${at(1, 0.3).map(fx).join(' ')}Z`;
  /** The fan's shape, k of its size, for the darker part in its middle. */
  const heart = (k) => `M0 0${around(long.map((_, i) => at((i + 0.5) / RIBS, k)))}`;
  /** Ribs, `w` times the fan's size thick. */
  const drawn = (list, w) =>
    `<path d="${list.join('')}" style="fill:none;stroke:${rib};stroke-width:${fx(Math.max(0.7, size * w))};stroke-linecap:round"/>`;
  return (
    `<path d="${edge}" style="fill:${face}"/><path d="${heart(0.62)}" style="fill:${mix(face, rib, 0.22)}"/>` +
    `<path d="${threads}" style="fill:none;stroke:${rib};stroke-opacity:.45;stroke-width:${fx(Math.max(0.5, size * 0.005))}"/>` +
    drawn(
      fine.map(([g, begin, tip]) => reachOut([g, begin], [tip, 0.95])),
      0.0085
    ) +
    drawn(middling, 0.014) +
    drawn(thick, 0.022) +
    `<path d="M0 ${fx(size * 0.03)}V${fx(-size * 0.12)}" style="stroke:${rib};stroke-width:${fx(size * 0.05)};stroke-linecap:round"/>`
  );
}

/**
 * A clump of tube sponges standing on (x, y), the tallest `size` tall, lit from the left. side,
 * mouth: the colours of their outside, and of the hollow at the top.
 */
function tubes(r, x, y, size, side, mouth) {
  const [lit, dim] = [mix(side, '#ffffff', 0.38), mix(side, mouth, 0.38)];
  let h = '';
  for (const [dx, k] of [
    [-0.2, 0.62],
    [0.22, 0.74],
    [0, 1],
    [-0.36, 0.4],
    [0.4, 0.46],
  ]) {
    const w = size * 0.18;
    const top = y - size * k * between(r, 0.92, 1.05);
    const [x0, x1] = [x + size * dx * 0.7, x + size * dx * 1.25]; // (its foot and its mouth)
    const my = (y + top) / 2;
    /**
     * A line up the tube, f of the way across it (-0.5 to 0.5), a little narrower at its foot.
     * from: 'M' to begin with it, 'L' to go on from another line.
     */
    const up = (f, from = 'M') =>
      `${from}${fx(x0 + w * f * 0.8)} ${fx(y)}Q${fx((x0 + x1) / 2 + w * f * 1.1)} ${fx(my)} ${fx(x1 + w * f)} ${fx(top)}`;
    /** The same line back down, closing the shape. */
    const down = (f) =>
      `L${fx(x1 + w * f)} ${fx(top)}Q${fx((x0 + x1) / 2 + w * f * 1.1)} ${fx(my)} ${fx(x0 + w * f * 0.8)} ${fx(y)}Z`;
    let pores = '';
    for (let i = 0; i < 6; i++) {
      const t = between(r, 0.12, 0.88);
      pores += ring(
        x0 + (x1 - x0) * t + w * between(r, -0.3, 0.12),
        y + (top - y) * t,
        w * between(r, 0.03, 0.06)
      );
    }
    h +=
      `<path d="${up(-0.5)}${down(0.5)}" style="fill:${side}"/><path d="${up(0.14)}${down(0.5)}" style="fill:${dim}"/><path d="${up(-0.34)}" style="fill:none;stroke:${lit};stroke-width:${fx(w * 0.13)};stroke-linecap:round"/><path d="${pores}" style="fill:${dim}"/>` +
      `<ellipse cx="${fx(x1)}" cy="${fx(top)}" rx="${fx(w * 0.6)}" ry="${fx(w * 0.27)}" style="fill:${lit}"/><ellipse cx="${fx(x1)}" cy="${fx(top + w * 0.02)}" rx="${fx(w * 0.4)}" ry="${fx(w * 0.16)}" style="fill:${mouth}"/>`;
  }
  return h;
}

/** A round brain coral sitting on (x, y), `size` across, with its winding furrows. */
function brainCoral(x, y, size, fill, line) {
  const R = size / 2;
  let d = '';
  for (let i = 1; i <= 5; i++) {
    const pts = [];
    const n = 6 + i * 7;
    for (let k = 0; k <= n; k++) {
      const a = Math.PI * (1 - k / n);
      const q = R * (i / 5.5 + (k % 2 ? 0.075 : -0.075));
      pts.push([x + Math.cos(a) * q, y - Math.sin(a) * q * 0.94]);
    }
    d += lumps(pts);
  }
  const id = `bv-brain${Math.round(x)}`;
  return (
    `<clipPath id="${id}"><path d="M${fx(x - R)} ${fx(y)}A${fx(R)} ${fx(R * 0.94)} 0 0 1 ${fx(x + R)} ${fx(y)}Z"/></clipPath>` +
    `<g clip-path="url(#${id})"><rect x="${fx(x - R)}" y="${fx(y - R)}" width="${fx(size)}" height="${fx(R)}" style="fill:${mix(fill, line, 0.5)}"/><ellipse cx="${fx(x - R * 0.16)}" cy="${fx(y - R * 0.12)}" rx="${fx(R * 0.94)}" ry="${fx(R * 0.92)}" style="fill:${fill}"/><ellipse cx="${fx(x - R * 0.34)}" cy="${fx(y - R * 0.52)}" rx="${fx(R * 0.46)}" ry="${fx(R * 0.32)}" style="fill:#fff;fill-opacity:.28"/><path d="${d}" style="fill:none;stroke:${line};stroke-width:${fx(size * 0.024)};stroke-linecap:round;stroke-linejoin:round"/></g>`
  );
}

/** A table coral on its stalk at (x, y), `w` across. */
function tableCoral(x, y, w, colour) {
  const [dark, light] = [mix(colour, '#d4644f', 0.42), mix(colour, '#ffffff', 0.36)];
  let polyps = '';
  for (let i = 0; i < 15; i++)
    polyps += oval(
      x + w * (((i * 0.618) % 1) - 0.5) * 0.86,
      y - w * (0.375 + (((i * 7) % 5) / 5 - 0.4) * 0.05),
      w * 0.012,
      w * 0.006
    );
  /** A point of it, in parts of its width. */
  const p = (a, b) => `${fx(x + w * a)} ${fx(y + w * b)}`;
  return (
    `<path d="M${p(-0.07, 0)}Q${p(-0.03, -0.18)} ${p(-0.15, -0.31)}H${fx(x + w * 0.15)}Q${p(0.04, -0.18)} ${p(0.08, 0)}Z" style="fill:${dark}"/>` +
    `<path d="M${p(-0.5, -0.37)}Q${p(-0.4, -0.3)} ${p(0, -0.27)}Q${p(0.4, -0.3)} ${p(0.5, -0.37)}Z" style="fill:${mix(colour, dark, 0.6)}"/>` +
    `<path d="${oval(x, y - w * 0.37, w * 0.5, w * 0.055)}" style="fill:${colour}"/><path d="${oval(x - w * 0.03, y - w * 0.38, w * 0.4, w * 0.034)}" style="fill:${light}"/><path d="${polyps}" style="fill:${dark}"/>`
  );
}

/** Ribbons of sea grass growing up from (0, 0), the longest about `size` tall. */
function seaGrass(r, size, n, [light, dark]) {
  let [a, b] = ['', ''];
  for (let i = 0; i < n; i++) {
    const x = size * 0.34 * (i / (n - 1) - 0.5) + size * between(r, -0.02, 0.02);
    const tall = size * between(r, 0.55, 1);
    const bend = size * between(r, -0.16, 0.16);
    const w = size * between(r, 0.024, 0.036);
    const blade = `M${fx(x - w)} 0C${fx(x - w - bend * 0.4)} ${fx(-tall * 0.4)} ${fx(x + bend - w)} ${fx(-tall * 0.6)} ${fx(x + bend * 0.7)} ${fx(-tall)}C${fx(x + bend + w)} ${fx(-tall * 0.6)} ${fx(x + w - bend * 0.4)} ${fx(-tall * 0.4)} ${fx(x + w)} 0Z`;
    if (i % 2) a += blade;
    else b += blade;
  }
  return `<path d="${b}" style="fill:${dark}"/><path d="${a}" style="fill:${light}"/>`;
}

/** A starfish lying about (0, 0), 30 across. */
const STARFISH = (() => {
  const pts = [];
  let dots = '';
  for (let i = 0; i < 10; i++) pts.push(go(0, 0, i * 36, i % 2 ? 5 : 19));
  for (let i = 0; i < 5; i++)
    for (const d of [3.5, 6.5, 9.2]) dots += ring(...go(0, 0, i * 72, d), 0.95 - d * 0.04);
  return `<path d="${around(pts)}" transform="translate(1 1.8)" style="fill:#8a3a35;fill-opacity:.25"/><path d="${around(pts)}" style="fill:#f59a4c"/><path d="${dots}" style="fill:#ffd9a6"/>`;
})();

/** A scallop shell lying about (0, 0), 26 across, its hinge down. */
const SCALLOP = (() => {
  let ribs = '';
  let edge = 'M-3 9';
  for (let i = 0; i <= 6; i++) {
    const [x, y] = go(0, 9, -78 + i * 26, 18);
    edge += i
      ? `Q${go(0, 9, -91 + i * 26, 20.5)
          .map(fx)
          .join(' ')} ${fx(x)} ${fx(y)}`
      : `L${fx(x)} ${fx(y)}`;
    if (i && i < 6)
      ribs += `M0 8L${go(0, 9, -78 + i * 26, 16)
        .map(fx)
        .join(' ')}`;
  }
  return `<path d="${edge}L3 9L5 12H-5Z" transform="translate(1 1.6)" style="fill:#8a3a35;fill-opacity:.25"/><path d="${edge}L3 9L5 12H-5Z" style="fill:#fff3e6"/><path d="${ribs}" style="stroke:#f0a58c;stroke-width:1.300;stroke-linecap:round"/>`;
})();

/** A hermit crab in a teal shell, facing left, its feet at y = 0: about 50 x 40. */
const HERMIT =
  '<path d="M-6-3L-15-1M-2-2L-9 1.500M4-2L0 1.500M12-2L11 1.500" style="fill:none;stroke:#d9583f;stroke-width:2.600;stroke-linecap:round"/>' +
  '<path d="M-4-4C-10-22 2-37 17-33C29-29 30-13 21-5C15 0 2 0-4-4Z" style="fill:#4dbdb0"/><path d="M5-1.500C14-6 20-15 18-33C29-29 30-13 21-5C17-1.500 11-.8 5-1.500Z" style="fill:#2f9d92"/><path d="M-3-14C5-11 12-17 13-33M1-3C10-6 17-14 20-31" style="fill:none;stroke:#bfe6df;stroke-width:2;stroke-linecap:round"/><path d="M17-33C20-38 24-39 27-37C25-35 24-33 24-30Z" style="fill:#2f9d92"/>' +
  '<path d="M-3-3C-7-13-16-15-20-9C-22-4-15-1-3-3Z" style="fill:#f0705f"/><path d="M-13-12L-15-20M-9-12.500L-9-20.500" style="stroke:#f0705f;stroke-width:1.800;stroke-linecap:round"/><circle cx="-15.300" cy="-21" r="2.500" style="fill:#fff"/><circle cx="-9" cy="-21.500" r="2.500" style="fill:#fff"/><circle cx="-15.900" cy="-21" r="1.300" style="fill:#3a1f17"/><circle cx="-9.600" cy="-21.500" r="1.300" style="fill:#3a1f17"/>' +
  '<path d="M-17-5C-24-9-27-5-25-1L-21-3.500L-22 1C-17 2-14-1-15-4Z" style="fill:#f7a08f"/><path d="M-17-6.500q2 1.600 4 .4" style="fill:none;stroke:#8f3527;stroke-width:1;stroke-linecap:round"/>';

/** What a pufferfish's face is: a big eye, a small mouth, a cheek. It faces left, about (0, 0). */
const PUFFER_FACE =
  '<circle cx="-13" cy="-6" r="6" style="fill:#fff"/><circle cx="-14.500" cy="-6" r="3.500" style="fill:#3a1f17"/><circle cx="-15.700" cy="-7.300" r="1.200" style="fill:#fff"/><ellipse cx="-13" cy="3.500" rx="3.200" ry="1.900" style="fill:#f0705f;fill-opacity:.55"/>';
/** A pufferfish at ease, facing left, about (0, 0): about 66 x 42. */
const PUFFER =
  '<path d="M23-3C29-7 33-11 37-12C35-6 35 0 37 6C33 5 28 2 23 0Z" style="fill:#f7c56f"/><path d="M4-17C8-23 14-24 18-22C17-18 15-15 13-14ZM4 15C7 20 12 21 15 19C15 16 13 14 11 13Z" style="fill:#f7c56f"/>' +
  '<path d="M-27-1C-25-14-10-20 5-18C17-16 24-9 26-2C22 9 8 16-6 15C-18 14-26 8-27-1Z" style="fill:#f5a94c"/><path d="M-27 0C-14 3 8 5 25-1C21 9 8 16-6 15C-18 14-26 8-27 0Z" style="fill:#fff3df"/>' +
  '<path d="M-2-13q2-2 4 0q-1 3-4 0ZM7-11q2-2 4 0q-1 3-4 0ZM2-6q2-2 4 0q-1 3-4 0ZM12-5q2-2 4 0q-1 3-4 0ZM18-7q1.500-1.500 3 0q-1 2.500-3 0Z" style="fill:#d97b2a"/><path d="M2 2C7-1 12 1 13 5C10 8 5 7 2 2Z" style="fill:#f7c56f"/>' +
  `${PUFFER_FACE}<path d="M-27 0C-30 0-30 4-26.500 4" style="fill:none;stroke:#c96a2a;stroke-width:1.800;stroke-linecap:round"/>`;

/**
 * An angelfish swimming to the right, about (0, 0): 41 x 64, in three colours (its body, its
 * stripes, its fins).
 */
const angelfish = ([body, stripe, fin]) =>
  `<path d="M2-9C-2-22-10-30-20-32C-16-20-13-10-9-4ZM2 9C-2 22-10 30-20 32C-16 20-13 10-9 4Z" style="fill:${fin}"/><path d="M-13 0L-23-8C-21-3-21 3-23 8Z" style="fill:${fin}"/>` +
  `<path d="M-15 0C-9-14 6-16 18 0C6 16-9 14-15 0Z" style="fill:${body}"/><path d="M6-10.500C9-9 11-7.500 13-5.500C10-2 10 2 13 5.500C11 7.500 9 9 6 10.500C2 4 2-4 6-10.500ZM-4-10.800C-1-11.600 1-11.700 3-11.400C-2-4-2 4 3 11.400C1 11.700-1 11.600-4 10.800C-8 4-8-4-4-10.800Z" style="fill:${stripe}"/>` +
  '<circle cx="12" cy="-1.500" r="1.700" style="fill:#3a1f17"/><path d="M17.500-.5L15 1.500" style="stroke:#3a1f17;stroke-width:.9;stroke-linecap:round"/>';

/** A little fish swimming right, `L` long, its middle at (x, y): body, tail and fin colours. */
const smallFish = (x, y, L, body, fin) =>
  `<g transform="translate(${fx(x)} ${fx(y)}) scale(${fx(L / 20)})"><path d="M-5 0L-11 -4.5Q-9 0 -11 4.5Z" style="fill:${fin}"/><path d="M-2.2 -3Q1 -7 4 -3.6Z" style="fill:${fin}"/><path d="M-7 0Q-1 -5.5 5 -3.6Q9 -2 9.5 0Q9 2 5 3.6Q-1 5.5 -7 0Z" style="fill:${body}"/><path d="M1.9 -4.05Q2.5 -4.05 3.1 -3.97Q4.9 0 3.1 3.97Q2.5 4.05 1.9 4.05Q3.7 0 1.9 -4.05Z" style="fill:#fff;fill-opacity:.8"/><circle cx="6.3" cy="-.9" r=".9" style="fill:#3a1f17"/></g>`;
// Where each fish is in a shoal, in parts of its box: in two rows, clear of each other.
const SHOAL = [
  [0.13, 0.3],
  [0.62, 0.52],
  [0.4, 0.22],
  [0.88, 0.7],
  [0.33, 0.68],
  [0.8, 0.26],
];
// The small fish: [body, fins].
const FISH = [
  ['#f0705f', '#f7a08f'],
  ['#2fb5a8', '#7fd6cc'],
  ['#f59a4c', '#fbc48b'],
];

/** Light coming down through the water, over a scene W x H, each beam soft at its edges. (Its page needs bv-beam.) */
const sunbeams = (W, H) =>
  [
    [0.16, 0.1, 0.2],
    [0.4, 0.06, 0.13],
    [0.66, 0.1, 0.22],
    [0.88, 0.05, 0.12],
  ]
    .map(([x, a, b]) =>
      [0, 0.22, 0.4]
        .map(
          (k) =>
            `<path d="M${fx(W * (x + a * k * 0.5))} -4H${fx(W * (x + a * (1 - k * 0.5)))}L${fx(W * (x + b - (b + 0.04) * k * 0.5) - H * 0.16)} ${fx(H * 0.86)}H${fx(W * (x - 0.04 + (b + 0.04) * k * 0.5) - H * 0.16)}Z" style="fill:url(#bv-beam)"/>`
        )
        .join('')
    )
    .join('');
const BEAM = `<linearGradient id="bv-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`;

/**
 * A sheet of paper cut into a valley, open at the top, for a scene W x H: how
 * far it comes in from the sides (px, least at the top and most at the bottom)
 * and up from the bottom. Returns its outline, and the points along its floor
 * and up each side for things to grow from.
 */
function valley(r, W, H, side, bottom) {
  const M = Math.min(W, H);
  const across = Math.max(5, Math.round(W / (M * 0.2)));
  const down = Math.max(5, Math.round((H - bottom) / (M * 0.24)));
  /** n points, each made by one(i, how far along it is). */
  const list = (n, one) => Array.from({ length: n }, (_, i) => one(i, (i + 0.5) / n));
  /** How far a side comes in, t of the way down. */
  const inward = (t) => side * (0.12 + 1.35 * t ** 1.5) * between(r, 0.62, 1.38);
  /** The points down one side. */
  const wall = () => list(down, (i, t) => [inward(t), (H - bottom) * t]);
  const left = wall();
  const right = wall().map(([x, y]) => [W - x, y]);
  const floor = list(across, (i, t) => [side + (W - side * 2) * t, H - bottom * between(r, 0.84, 1.16)]);
  const edge = [[-10, -60], ...left, ...floor, ...[...right].reverse(), [W + 10, -60]];
  return { d: `${lumps(edge)}L${fx(W + 40)}-60V${fx(H + 40)}H-40V-60Z`, floor, left, right };
}

/** A sheet of paper (as valley() gives one), and the shadow it casts on the one behind. M: the scene's shorter side. */
const paperSheet = (sheet, colour, M) =>
  `<path d="${sheet.d}" transform="translate(0 ${fx(M * 0.016)})" style="fill:#b85c48;fill-opacity:.1"/><path d="${sheet.d}" transform="translate(0 ${fx(M * 0.007)})" style="fill:#b85c48;fill-opacity:.12"/><path d="${sheet.d}" style="fill:${colour}"/>`;

/**
 * Coral: a garden of coral in cut paper, sheet behind sheet, pale in the
 * distance and bright close by, with sea fans rocking, small fish, a
 * pufferfish, a hermit crab on the sand, and light from above.
 */
function coral(r) {
  const { W, H, M, wide } = view();
  let h = el('bg-glow', { background: 'linear-gradient(#fffbf7, #fff1e9 40%, #fde0d3 78%, #f9cfbe)' });
  /** Something growing inward from the side of a sheet: way 1 from the left, -1 from the right. */
  const fromSide = ([x, y], way, lean, inner) =>
    `<g transform="translate(${fx(x - way * M * 0.012)} ${fx(y)}) rotate(${way * lean})">${inner}</g>`;

  // ---- far off: pale coral on two sheets, light coming down between them ----
  let art = `<defs>${BEAM}</defs>`;
  {
    const c = '#fce3d8';
    const sheet = valley(r, W, H, W * (wide ? 0.15 : 0.15), M * (wide ? 0.4 : 0.52));
    let things = '';
    sheet.floor.forEach(([x, y], i) => {
      if (i % 3 !== 1) things += branchCoral(r, x, y + M * 0.02, M * between(r, 0.17, 0.27), c, 30);
      else
        things += `<g transform="translate(${fx(x)} ${fx(y + M * 0.02)})">${seaFan(r, M * 0.15, c, c)}</g>`;
    });
    sheet.left.forEach(
      (p, i) =>
        i % 2 && (things += fromSide(p, 1, 58, branchCoral(r, 0, 0, M * between(r, 0.1, 0.15), c, 34)))
    );
    sheet.right.forEach(
      (p, i) =>
        i % 2 || (things += fromSide(p, -1, 58, branchCoral(r, 0, 0, M * between(r, 0.1, 0.15), c, 34)))
    );
    art += things + paperSheet(sheet, c, M);
  }
  art += sunbeams(W, H);
  {
    const c = '#f9cdbd';
    const sheet = valley(r, W, H, W * (wide ? 0.085 : 0.085), M * (wide ? 0.25 : 0.33));
    let things = '';
    sheet.floor.forEach(([x, y], i) => {
      if (i % 3 === 0)
        things += tableCoral(x, y + M * 0.03, M * between(r, 0.2, 0.27), mix(c, '#f0a08c', 0.25));
      else things += branchCoral(r, x, y + M * 0.02, M * between(r, 0.15, 0.23), mix(c, '#f0a08c', 0.12), 38);
    });
    sheet.left.forEach(
      (p, i) =>
        i % 2 ||
        (things += fromSide(
          p,
          1,
          55,
          branchCoral(r, 0, 0, M * between(r, 0.1, 0.16), mix(c, '#f0a08c', 0.12), 36)
        ))
    );
    sheet.right.forEach(
      (p, i) =>
        i % 2 &&
        (things += fromSide(
          p,
          -1,
          55,
          branchCoral(r, 0, 0, M * between(r, 0.1, 0.16), mix(c, '#f0a08c', 0.12), 36)
        ))
    );
    art += things + paperSheet(sheet, c, M);
  }
  h += screen(art);

  // ---- fish between the far coral and the garden ----
  /**
   * Fish that swim right across the screen, over and over: `inner`, drawn facing right in a box `w`
   * x `hh` px, with its middle at height `y`. secs: how long it takes; delay: how far into it they
   * already are (seconds); cls: 'left' to go the other way.
   */
  const crossing = (inner, w, hh, y, secs, delay, cls = '') =>
    el(
      'bv-swim',
      {
        top: `${fx(y - hh / 2)}px`,
        width: `${fx(w)}px`,
        height: `${fx(hh)}px`,
        '--from': cls ? `${fx(W)}px` : `${fx(-w)}px`,
        '--to': cls ? `${fx(-w)}px` : `${fx(W)}px`,
        '--d': `${secs}s`,
        '--delay': `${-delay}s`,
        '--rs': fx(delay / secs),
      },
      `<svg viewBox="0 0 ${fx(w)} ${fx(hh)}" ${cls ? 'class="bv-flip"' : ''}>${inner}</svg>`
    );
  let shoal = '';
  for (let i = 0; i < 6; i++)
    shoal += smallFish(
      M * 0.34 * SHOAL[i][0],
      M * 0.14 * SHOAL[i][1],
      M * 0.062 * between(r, 0.85, 1.15),
      ...FISH[i % 3 === 2 ? 1 : 0]
    );
  h += crossing(shoal, M * 0.34, M * 0.14, H * (wide ? 0.56 : 0.68), 46, 15);
  const angels =
    put(angelfish(['#ffd28a', '#f0705f', '#f7a95a']), M * 0.06, M * 0.08, M * 0.0022) +
    put(angelfish(['#ffe0a8', '#f28a72', '#f9bd72']), M * 0.165, M * 0.11, M * 0.0017);
  h += crossing(angels, M * 0.22, M * 0.18, H * (wide ? 0.3 : 0.2), 62, 40, 'left');
  h += el(
    'bv-swim',
    {
      top: `${fx(H * (wide ? 0.42 : 0.5))}px`,
      width: `${fx(M * 0.17)}px`,
      height: `${fx(M * 0.115)}px`,
      '--from': `${fx(W)}px`,
      '--to': `${fx(-M * 0.17)}px`,
      '--d': '84s',
      '--delay': `${wide ? -34 : -58}s`,
      '--rs': wide ? 0.4 : 0.69,
    },
    `<div class="bv-bob" style="--d:3.6s"><svg viewBox="-32 -25 72 49">${PUFFER}</svg></div>`
  );

  // ---- the garden close by ----
  const near = valley(r, W, H, W * (wide ? 0.032 : 0.035), M * (wide ? 0.11 : 0.13));
  /** How high the garden's floor is at x. */
  const ground = (x) => {
    const pts = near.floor;
    const f = Math.min(pts.length - 1.001, Math.max(0, (x - pts[0][0]) / (pts[1][0] - pts[0][0]) || 0));
    const i = Math.floor(f);
    return pts[i][1] + (pts[i + 1][1] - pts[i][1]) * (f - i);
  };
  const side = wide ? 1 : 0.92;
  /** One plant of the garden: f of the way across, how deep its foot is in the ground, and what draws it at (x, y). */
  const plant = (f, deep, draw) => {
    const x = W * f;
    return draw(x, ground(x) + M * deep);
  };
  // sea fans and grass rock in the swell, behind the rest
  for (const [f, s, inner, turn, secs] of [
    [wide ? 0.05 : 0.03, 0.34, (S) => seaFan(r, S, '#fdc7b5', '#e4806d'), 1.8, 6.5],
    [wide ? 0.95 : 0.86, 0.3, (S) => seaFan(r, S, '#bfe6df', '#45b5a8'), 1.8, 7.5],
    [wide ? 0.6 : 0.56, 0.18, (S) => seaFan(r, S, '#fdc7b5', '#ea8a77'), 2.2, 5.5],
    [wide ? 0.41 : 0.24, 0.3, (S) => seaGrass(r, S, 7, ['#7fd0c4', '#4dbdb0']), 3, 6],
    [wide ? 0.845 : 0.73, 0.24, (S) => seaGrass(r, S, 6, ['#7fd0c4', '#4dbdb0']), 3.4, 5.2],
  ]) {
    const S = M * s;
    const x = W * f;
    h += rocker(x, ground(x) + M * 0.02, [S * 1.1, S * 1.25, S * 1.1, S * 0.1], inner(S), {
      turn,
      secs,
      delay: r() * 6,
    });
  }
  let front = '';
  front += plant(wide ? 0.68 : 0.62, 0.02, (x, y) => tableCoral(x, y, M * 0.24 * side, '#f7a894'));
  front += plant(wide ? 0.9 : 0.94, 0.025, (x, y) =>
    branchCoral(r, x, y, M * 0.38 * side, '#ee7a63', 36, '#ffb8a4')
  );
  front += plant(0.13, 0.025, (x, y) => branchCoral(r, x, y, M * 0.46 * side, '#e8604f', 34, '#ff9a86'));
  front += plant(wide ? 0.8 : 0.79, 0.015, (x, y) => brainCoral(x, y, M * 0.17, '#f9c08f', '#dd8a4e'));
  front += plant(wide ? 0.735 : 0.67, 0.02, (x, y) => tubes(r, x, y, M * 0.15 * side, '#59c3b8', '#1f8d83'));
  front += plant(wide ? 0.215 : 0.3, 0.02, (x, y) => tubes(r, x, y, M * 0.2 * side, '#f2ae5e', '#c9762f'));
  front += plant(wide ? 0.3 : 0.45, 0.012, (x, y) => brainCoral(x, y, M * 0.2, '#f9b8a5', '#e07a68'));
  // small ones growing out of the sides, down to the tops of the big ones
  near.left.forEach((p, i) => {
    if (!(i % 2) || i > near.left.length - 2) return;
    const small = branchCoral(r, 0, 0, M * between(r, 0.09, 0.13), '#ee7a63', 34, '#ffb8a4');
    if (p[1] < ground(0) - M * 0.5 * side) front += fromSide(p, 1, 48, small);
  });
  // (and the same down the other side)
  near.right.forEach((p, i) => {
    if (i % 2 || i > near.right.length - 2) return;
    const small = branchCoral(r, 0, 0, M * between(r, 0.09, 0.13), '#e8604f', 34, '#ff9a86');
    if (p[1] < ground(W) - M * 0.42 * side) front += fromSide(p, -1, 48, small);
  });
  front += paperSheet(near, '#f2a08d', M);
  // the sand: ripples, specks and pebbles, a starfish and shells
  let ripples = '';
  let specks = '';
  let pebbles = '';
  for (let i = 0; i < (W / M) * 26; i++) {
    const x = W * r();
    const y = ground(x) + (H - ground(x)) * between(r, 0.25, 1);
    const q = M * between(r, 0.02, 0.05);
    if (i % 2) ripples += `M${fx(x)} ${fx(y)}q${fx(q)} ${fx(-q * 0.24)} ${fx(q * 2)} 0`;
    else specks += oval(x, y, M * 0.0035, M * 0.002);
    if (i % 9 === 0) pebbles += oval(x, y, M * between(r, 0.008, 0.014), M * 0.007);
  }
  front += `<path d="${ripples}" style="fill:none;stroke:#e08672;stroke-width:${fx(M * 0.005)};stroke-linecap:round"/><path d="${specks}" style="fill:#fbd3c5"/><path d="${pebbles}" style="fill:#d97a67"/>`;
  /** A small thing lying on the sand: f across, t of the way down it, its size and turn. */
  const lying = (what, f, t, s, turn) => {
    const [x, y] = [W * f, ground(W * f) + (H - ground(W * f)) * t];
    return `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${turn}) scale(${fx(M * s)})">${what}</g>`;
  };
  front +=
    lying(STARFISH, wide ? 0.36 : 0.2, 0.42, 0.0021, 14) +
    lying(SCALLOP, wide ? 0.55 : 0.83, 0.5, 0.0019, -22) +
    lying(SCALLOP, wide ? 0.14 : 0.06, 0.6, 0.0014, 30) +
    lying(STARFISH, wide ? 0.87 : 0.93, 0.62, 0.0015, 40);
  h += screen(front);
  // a hermit crab on its way across the sand, in front of all the corals
  const crab = M * (wide ? 0.075 : 0.1);
  h += sprite(
    'bv-crawl',
    W * (wide ? 0.6 : 0.62),
    ground(W * 0.5) + (H - ground(W * 0.5)) * 0.64 - crab * 0.72,
    crab,
    crab * 0.8,
    '-28 -41 60 48',
    `<ellipse cx="2" cy="2" rx="22" ry="3" style="fill:#8a3a35;fill-opacity:.25"/>${HERMIT}`,
    {
      '--far': `${fx(-W * (wide ? 0.16 : 0.24))}px`,
      '--d': '58s',
    }
  );
  layout.coral = { x: W * 0.5, y: H * (wide ? 0.42 : 0.4) };

  // bubbles
  for (let i = 0; i < 7; i++) {
    const s = M * between(r, 0.012, 0.03);
    h += el('bv-bubble', {
      left: `${fx(W * (i % 2 ? between(r, 0.02, 0.3) : between(r, 0.7, 0.98)))}px`,
      top: `${fx(H - M * between(r, 0.1, 0.3))}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--dx': `${fx(M * between(r, -0.05, 0.05))}px`,
      '--up': `${fx(-H * between(r, 0.6, 0.85))}px`,
      '--d': `${fx(between(r, 12, 20))}s`,
      '--delay': `${fx(-r() * 20)}s`,
      '--rs': fx(r()),
    });
  }
  return h;
}

/** A pufferfish blown up like a ball, all its spines out, about (0, 0): 80 across. */
const PUFFED = (() => {
  let spines = '';
  for (let i = 0; i < 22; i++) {
    const a = i * (360 / 22);
    spines += `M${go(0, 0, a - 5, 27)
      .map(fx)
      .join(' ')}L${go(0, 0, a, 36).map(fx).join(' ')}L${go(0, 0, a + 5, 27)
      .map(fx)
      .join(' ')}Z`;
  }
  return (
    '<path d="M26-3C33-7 37-11 41-12C39-6 39 0 41 6C37 5 32 2 26 0Z" style="fill:#f7c56f"/>' +
    `<path d="${spines}" style="fill:#f7c56f"/><circle r="29" style="fill:#f5a94c"/><path d="M-28.800 4C-14 9 14 9 28.800 4C26 19 14 29 0 29C-14 29-26 19-28.800 4Z" style="fill:#fff3df"/>` +
    '<path d="M-2-22q2.500-2.500 5 0q-1.500 3.500-5 0ZM10-17q2.500-2.500 5 0q-1.500 3.500-5 0ZM2-12q2.500-2.500 5 0q-1.500 3.500-5 0ZM16-7q2.500-2.500 5 0q-1.500 3.500-5 0ZM6-2q2.500-2.500 5 0q-1.500 3.500-5 0Z" style="fill:#d97b2a"/><path d="M8 4C14 1 19 4 20 9C16 12 11 10 8 4Z" style="fill:#f7c56f"/>' +
    `<g transform="translate(-3-3)">${PUFFER_FACE}</g><circle cx="-26" cy="4" r="2.600" style="fill:#c96a2a"/>`
  );
})();

/** Win: a rush of bubbles from the garden, shoals of fish darting across, and the pufferfish blows itself up. */
function coralWin(r, W, H) {
  const M = Math.min(W, H);
  let h = '';
  const pale =
    'radial-gradient(closest-side, rgba(255,255,255,.55) 70%, rgba(239,93,79,.75) 78%, rgba(239,93,79,.75) 92%, transparent)';
  const teal =
    'radial-gradient(closest-side, rgba(255,255,255,.55) 70%, rgba(47,181,168,.8) 78%, rgba(47,181,168,.8) 92%, transparent)';
  for (let i = 0; i < 9; i++) {
    const bits = [];
    for (let k = 0; k < 11; k++)
      bits.push([
        M * between(r, -0.13, 0.13),
        M * between(r, -0.2, 0.2),
        M * between(r, 0.016, 0.05),
        r() < 0.7 ? pale : teal,
      ]);
    h += cluster('bv-gush', W * (0.06 + (i / 8) * 0.88), H + M * 0.1, bits, {
      '--up': `${fx(-H * between(r, 0.7, 1.05))}px`,
      '--d': `${fx(between(r, 2.1, 2.8))}s`,
      '--t': `${fx(((i * 4) % 9) * 0.14)}s`,
    });
  }
  for (let i = 0; i < 5; i++) {
    const back = i % 2 === 1;
    const w = M * 0.5;
    const hh = M * 0.16;
    let f = '';
    for (const [x, y] of SHOAL) f += smallFish(w * x, hh * y, M * 0.07, ...pick(r, FISH));
    h += el(
      'bv-dash',
      {
        top: `${fx(H * (0.12 + i * 0.17))}px`,
        width: `${fx(w)}px`,
        height: `${fx(hh)}px`,
        '--from': back ? `${fx(W + 10)}px` : `${fx(-w - 10)}px`,
        '--to': back ? `${fx(-w - 10)}px` : `${fx(W + 10)}px`,
        '--d': `${fx(between(r, 1.7, 2.3))}s`,
        '--t': `${fx(0.35 + i * 0.32)}s`,
      },
      `<svg viewBox="0 0 ${fx(w)} ${fx(hh)}" ${back ? 'class="bv-flip"' : ''}>${f}</svg>`
    );
  }
  // in it swims, up it blows (pop!), and down it goes again
  const s = M * 0.42;
  const { x, y } = layout.coral;
  h += el(
    'bv-visit',
    {
      left: `${fx(x - s / 2)}px`,
      top: `${fx(y - s / 2)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--from': `${fx(W - x + s)}px`,
      '--to': `${fx(-x - s)}px`,
    },
    `<div class="bv-calm"><svg viewBox="-44 -44 88 88">${PUFFER}</svg></div><div class="bv-puffed"><svg viewBox="-44 -44 88 88">${PUFFED}</svg></div>`
  );
  return h;
}

// ======================================================================
// Lilac
// ======================================================================
// (from the shaded side of a cluster to the side in the light)
const LILAC = ['#9176d6', '#a98de8', '#c0a5f8', '#d3bfff', '#e8dcff'];

/** One lilac floret at (x, y), `s` across, turned `a` degrees: four round petals, as part of a path. */
function floret(x, y, s, a) {
  let d = '';
  for (let i = 0; i < 4; i++) {
    const t = a + i * 90;
    const [lx, ly] = go(x, y, t - 50, s * 0.62);
    const [tx, ty] = go(x, y, t, s * 0.56);
    const [rx, ry] = go(x, y, t + 50, s * 0.62);
    d += `M${fx(x)} ${fx(y)}Q${fx(lx)} ${fx(ly)} ${fx(tx)} ${fx(ty)}Q${fx(rx)} ${fx(ry)} ${fx(x)} ${fx(y)}Z`;
  }
  return d;
}

/**
 * A cluster of lilac hanging down from (0, 0), `L` long: a cone of small
 * four-petalled flowers, darker behind and paler in front. One path for each
 * shade, so a cluster of ninety flowers is a few shapes. dusk: how far into
 * the evening's shade it is (0 to 1).
 */
function lilacCluster(r, L, dusk = 0) {
  const dim = (c) => mix(c, '#443a63', dusk); // (a colour, that far into the shade)
  // half the cone's width at `t` of the way down: full near the top, a point at the end
  const half = (t) => L * 0.25 * Math.sin(Math.PI * Math.min(1, t * 0.72 + 0.27)) ** 0.75;
  const shades = LILAC.map(() => '');
  let hearts = '';
  // rows of flowers from the top down, each row a little out of line with the last
  const rows = 13;
  for (let j = 0; j < rows; j++) {
    const t = j / (rows - 1);
    const w = half(t);
    const s = L * (0.155 - t * 0.055);
    const n = Math.max(1, Math.round((w * 2) / (s * 0.62)));
    for (let i = 0; i < n; i++) {
      const u = n === 1 ? 0 : (i / (n - 1)) * 2 - 1;
      const x = u * w + between(r, -0.2, 0.2) * s;
      const y = L * (0.05 + t * 0.92) - Math.abs(u) * L * 0.035 + between(r, -0.2, 0.2) * s;
      // light from the right: the left side is in the shade, the middle and right catch it
      const lit = u * 0.5 + between(r, -0.6, 0.75);
      const k = lit < -0.45 ? 0 : lit < 0.05 ? 1 : lit < 0.5 ? 2 : lit < 0.95 ? 3 : 4;
      shades[k] += floret(x, y, s * between(r, 0.9, 1.1), r() * 90);
      if (k > 1) hearts += `M${fx(x)} ${fx(y)}h.01`;
    }
  }
  let cone = `M0 0`;
  for (let k = 0; k <= 8; k++) cone += `L${fx(half(k / 8) * 0.86)} ${fx(L * (0.03 + (k / 8) * 0.9))}`;
  for (let k = 8; k >= 0; k--) cone += `L${fx(-half(k / 8) * 0.86)} ${fx(L * (0.03 + (k / 8) * 0.9))}`;
  return (
    `<path d="${cone}Z" style="fill:${dim('#7a61b8')}"/>` +
    LILAC.map((c, k) => `<path d="${shades[k]}" style="fill:${dim(c)}"/>`).join('') +
    `<path d="${hearts}" style="fill:none;stroke:${dim('#fff0c2')};stroke-width:${fx(Math.max(1, L * 0.017))};stroke-linecap:round"/>`
  );
}

/** A lilac leaf growing up from (0, 0), `L` long: heart-shaped, with a fold. */
const lilacLeaf = (L, light, dark) =>
  `<path d="M0 0C${fx(-L * 0.5)} ${fx(L * 0.02)} ${fx(-L * 0.46)} ${fx(-L * 0.55)} 0 ${fx(-L)}Z" style="fill:${light}"/><path d="M0 0C${fx(L * 0.5)} ${fx(L * 0.02)} ${fx(L * 0.46)} ${fx(-L * 0.55)} 0 ${fx(-L)}Z" style="fill:${dark}"/>` +
  `<path d="M0 0V${fx(-L * 0.9)}" style="stroke:#fff;stroke-opacity:.16;stroke-width:${fx(Math.max(0.6, L * 0.02))}"/>`;

const LILAC_LEAVES = [
  ['#5f7f78', '#4d6b68'],
  ['#6d8c80', '#58766f'],
];

// The light round Lilac's moon.
const MOONLIGHT = rad('bv-moonlight', [
  [0, '#ffd9c8', 0.5],
  [0.42, '#f3c3c8', 0.24],
  [1, '#f3c3c8', 0],
]);

/** The moon itself: a disc about (x, y), R its radius, with a few faint marks. */
const moonDisc = (x, y, R) =>
  `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(R)}" style="fill:#f6ddd2"/><path d="${ring(x - R * 0.3, y - R * 0.28, R * 0.2)}Z${ring(x + R * 0.36, y - R * 0.05, R * 0.13)}Z${ring(x + R * 0.05, y - R * 0.62, R * 0.1)}Z${ring(x + R * 0.1, y + R * 0.42, R * 0.24)}Z" style="fill:#e9c6c0;fill-opacity:.7"/>`;
// The bushes far off have hundreds of florets and leaves each, so these are ready-made
// pieces of a path, to go after an "M" to where one is: a floret is two short lines
// crossed, whose thick round ends are its four petals; a leaf is heart-shaped, and grows
// from there. A few sizes of them, turned a few ways.
/** The floret `s` across from one line's end to the other's, turned `a` degrees. */
const crossed = (s, a) => {
  const [x, y] = go(0, 0, a, s).map(tenth);
  return `m${tenth(-x / 2)} ${tenth(-y / 2)}l${x} ${y}m${tenth((-x - y) / 2)} ${tenth((x - y) / 2)}l${y} ${-x}`;
};
/** The leaf `L` long that points in direction `a`. */
const heart = (L, a) => {
  /** A point `along` its length and `side` of it, both in shares of L. */
  const at = (side, along) => {
    const [x, y] = go(0, 0, a, along * L);
    return go(x, y, a + 90, side * L);
  };
  /** Where to go from `from` (a point): points one after another, each measured from there. */
  const to = (from, ...points) =>
    points.map(([x, y]) => `${tenth(x - from[0])} ${tenth(y - from[1])}`).join(' ');
  const tip = at(0, 1);
  return `c${to([0, 0], at(-0.56, -0.08), at(-0.44, 0.56), tip)}c${to(tip, at(0.44, 0.56), at(0.56, -0.08), [0, 0])}z`;
};
const FAR_TURNS = 18; // (how many ways a leaf can point)
/** Those pieces for bushes with leaves about `L` long, in a smaller and a bigger size, and florets `s` across. */
const farPieces = (L, s) => ({
  leaves: [0.88, 1.12].map((k) =>
    Array.from({ length: FAR_TURNS }, (_, i) => heart(L * k, (i * 360) / FAR_TURNS))
  ),
  florets: [0, 18, 36, 54, 72].map((a) => crossed(s, a)),
});

/**
 * Where the florets are in a head of flowers standing up from (0, 0), about 27 tall and
 * lit from the left: [x, y, shade] each, from 0 (in the shade) to 3. rows: how many
 * rows of them.
 */
function lilacHead(r, rows) {
  const out = [];
  const big = 21 / rows; // (a floret's size)
  for (let j = 0; j < rows; j++) {
    const t = j / (rows - 1); // (how far up)
    const w = 6.6 * Math.sin(Math.PI * Math.min(1, t * 0.7 + 0.3)) ** 0.8;
    const n = Math.max(1, Math.round((w * 2) / (big * 1.05)) + (j < rows - 1 ? 1 : 0));
    for (let i = 0; i < n; i++) {
      const u = n === 1 ? 0 : (i / (n - 1)) * 2 - 1;
      const lit = -u * 0.62 + t * 0.3 + between(r, -0.62, 0.5);
      out.push([
        u * w + between(r, -0.18, 0.18) * big,
        -2.6 - t * 23 + Math.abs(u) * 1.7 + between(r, -0.2, 0.2) * big,
        lit < -0.5 ? 0 : lit < 0.02 ? 1 : lit < 0.52 ? 2 : 3,
      ]);
    }
  }
  return out;
}

/**
 * A lilac bush far off, standing on (0, 0) and about 100 tall, lit from the left: a
 * crown of leaves on a few stems, covered in heads of flowers. rx: half the crown's
 * width; ry: how far it reaches up from its middle; lean: how lopsided it is; heads:
 * how many it has; kinds: the florets of a few heads (lilacHead) to choose from, each
 * `big`; leaves: how many, 1 being plenty; pieces: what they're made of (farPieces);
 * deep: how many layers of flowers it may have.
 * Its colours are given where it's used: --wood, --g0 to --g3 for the leaves and --f0
 * to --f6 for the flowers, from the shade to the light.
 *
 * All the leaves, or florets, of one shade are a single path in each of its few
 * layers: a browser works out the look of every shape in every bush it draws, and
 * with a shape for each head's shades that took a slow phone half a second.
 */
function lilacBush(r, { rx, ry, lean, heads, kinds, big, leaves, pieces, deep }) {
  const cy = -44; // (the crown's middle)
  const phase = r() * 6;
  /** A place in the crown: in direction `a` from its middle, `k` of the way to its edge. */
  const at = (a, k) => {
    const t = (a * Math.PI) / 180;
    const [sx, sy] = [Math.sin(t), -Math.cos(t)];
    const edge = 1 / Math.hypot(sx / rx, sy / (sy < 0 ? ry : 31));
    return go(0, cy, a, edge * (1 + 0.05 * Math.sin(t * 5 + phase) + lean * Math.sin(t * 2 + 0.6)) * k);
  };
  /** How much light a place gets, 0 to 2: the left and the top get the most. more: added to it. */
  const light = (x, y, more = 0) => {
    const v = (-x / rx) * 0.75 + ((cy - y) / ry) * 0.75 + between(r, -0.4, 0.4) + more;
    return v < -0.15 ? 0 : v < 0.55 ? 1 : 2;
  };
  /** A leaf at (x, y) pointing in direction `a`, for a path. size: 0 or 1, or either. */
  const leaf = (x, y, a, size = r() < 0.5 ? 0 : 1) =>
    `M${tenth(x)} ${tenth(y)}${pieces.leaves[size][((Math.round((a * FAR_TURNS) / 360) % FAR_TURNS) + FAR_TURNS) % FAR_TURNS]}`;
  /** The shades of green (in `list`, from the darkest) as a path each. */
  const greens = (list) => list.map((d, i) => d && `<path d="${d}" style="fill:var(--g${i + 1})"/>`).join('');
  // its stems, fanning out from the ground: [where, which way, how long]
  let stems = '';
  for (const [x, a, L] of [
    [-3, -34, 46],
    [-1.5, -12, 50],
    [1, 9, 52],
    [2.5, 27, 48],
    [4, 44, 40],
  ]) {
    const [mx, my] = go(x * 1.5, 0, a * 0.35, L * 0.4);
    const [ex, ey] = go(mx, my, a, L * 0.6);
    stems += `M${x} 1Q${fx(mx)} ${fx(my)} ${fx(ex)} ${fx(ey)}`;
  }
  // the dark inside the crown (a full turn is 26 points: with two more, the line that's
  // drawn between them meets itself), leaves all round its edge, and more over the front
  // of it (each a sunflower seed's turn from the last, which spreads them evenly)
  const inside = Array.from({ length: 28 }, (_, i) => at((i * 360) / 26, 0.78));
  const crown = ['', '', ''];
  const n = Math.round(leaves * rx);
  for (let i = 0; i < n; i++) {
    const a = -156 + (312 * i) / (n - 1) + between(r, -3, 3);
    const [x, y] = at(a, between(r, 0.76, 0.92));
    crown[light(x, y, 0.05)] += leaf(x, y, a + between(r, -42, 42));
  }
  const m = Math.round(56 * leaves);
  for (let i = 0; i < m; i++) {
    const [x, y] = at(i * 137.5, Math.sqrt((i + 0.5) / m) * 0.86);
    crown[light(x, y, 0.05)] += leaf(x, y, 180 - (x / rx) * 55 + between(r, -65, 65));
  }
  // where its heads of flowers are: spread in the same way, but not over the bottom
  const spots = [];
  for (let i = 0; spots.length < heads && i < heads * 1.5; i++) {
    const [x, y] = at(i * 137.5 + 20, Math.sqrt((i + 0.5) / (heads * 1.42)) * 0.92);
    if (y < cy + 16) spots.push([x + between(r, -3, 3), y + between(r, -3, 3)]);
  }
  // from the top down, each in the first layer that's in front of all the heads it covers
  // (or in the last there may be)
  const layers = [];
  const placed = [];
  const feet = ['', '', '']; // (leaves over the feet of the lowest ones, in front of it all)
  /** Whether a head at (x, y) covers part of one higher up, at (hx, hy). */
  const covers = ([x, y], [hx, hy]) => Math.abs(hx - x) < 10 && y > hy && y - hy < 25;
  spots.sort((p, q) => p[1] - q[1]);
  for (const spot of spots) {
    const [x, y] = spot;
    const l = Math.min(deep - 1, Math.max(0, ...placed.map((q) => (covers(spot, q.spot) ? q.l + 1 : 0))));
    placed.push({ spot, l });
    if (!layers[l]) layers[l] = { behind: ['', '', ''], cones: '', florets: ['', '', '', '', '', ''] };
    const { behind, florets } = layers[l];
    const t = light(x, y, 0.1);
    const a = (x / rx) * 42 + between(r, -11, 11);
    const k = between(r, 0.8, 1.08);
    const [sin, cos] = [Math.sin((a * Math.PI) / 180) * k, Math.cos((a * Math.PI) / 180) * k];
    /** A point of the head, where it is on the bush. */
    const on = (px, py) => `${tenth(x + px * cos - py * sin)} ${tenth(y + px * sin + py * cos)}`;
    // leaves on both sides of it, the dark between its florets, and the florets
    const lowest = !spots.some((q) => covers(q, spot));
    // (low down they're in the shade; higher up, one that dark looks like a hole)
    const green = y > cy - 6 ? Math.max(0, t - 1) : Math.max(1, t);
    for (const side of [-1, 1]) {
      behind[Math.max(0, t - (r() < 0.45 ? 1 : 0))] += leaf(x, y - 1, a + side * between(r, 50, 95));
      if (lowest)
        feet[green] += leaf(
          x + side * between(r, 0.5, 4),
          y - between(r, 1, 4),
          180 + a * 0.4 - side * between(r, 15, 62),
          0
        );
    }
    layers[l].cones +=
      `M${on(-4, 0.5)}Q${on(-7, -3)} ${on(-5.8, -9)}Q${on(-4, -19)} ${on(0, -24)}Q${on(4, -19)} ${on(5.8, -9)}Q${on(7, -3)} ${on(4, 0.5)}Z`;
    for (const [px, py, shade] of pick(r, kinds))
      florets[t + shade] += `M${on(px, py)}${pick(r, pieces.florets)}`;
  }
  /** One layer: the leaves behind its heads of flowers, and the heads. */
  const drawn = ({ behind, cones, florets }) =>
    `${greens(behind)}<path d="${cones}" style="fill:var(--f0)"/>` +
    `<g style="fill:none;stroke-width:${tenth(big * 0.72)};stroke-linecap:round">${florets.map((d, i) => d && `<path d="${d}" style="stroke:var(--f${i + 1})"/>`).join('')}</g>`;
  return (
    `<path d="${stems}" style="fill:none;stroke:var(--wood);stroke-width:3"/>` +
    `<path d="${lumps(inside)}Z" style="fill:var(--g0)"/>${greens(crown)}${layers.map(drawn).join('')}${greens(feet)}`
  );
}

/**
 * The bushes far off, for <defs>, each drawn once: three for the nearest hill (bv-near0 to
 * 2), two with less detail for the one behind it (bv-far0 and 1), and two with less again
 * for the ones behind that (bv-tiny0 and 1).
 */
function lilacBushes(r) {
  /** What the bushes of one size share. rows: how many rows of florets a head has. */
  const detail = (heads, rows, leaves, deep) => ({
    heads,
    leaves,
    deep,
    big: 21 / rows,
    kinds: [1, 2, 3].map(() => lilacHead(r, rows)),
    pieces: farPieces(10.5 / Math.sqrt(leaves), (21 / rows) * 1.12),
  });
  const near = detail(17, 6, 0.9, 3);
  const far = detail(12, 5, 0.45, 2);
  const tiny = detail(9, 4, 0.32, 2);
  const round = { rx: 55, ry: 40, lean: 0 };
  const tall = { rx: 47, ry: 48, lean: 0.05 };
  const wide = { rx: 62, ry: 35, lean: -0.05 };
  return Object.entries({
    'bv-near0': { ...round, ...near },
    'bv-near1': { ...tall, ...near },
    'bv-near2': { ...wide, ...near },
    'bv-far0': { ...round, ...far },
    'bv-far1': { ...tall, ...far },
    'bv-tiny0': { ...round, ...tiny },
    'bv-tiny1': { ...tall, ...tiny },
  })
    .map(([id, looks]) => `<g id="${id}">${lilacBush(r, looks)}</g>`)
    .join('');
}

// The bushes' colours on the nearest hill, on the one behind it, and further off, paler in
// the dusk each time: the wood, the leaves, the flowers, and those of a pinker kind of
// lilac, each from the shade to the light.
const NEAR_LILACS = {
  wood: '#2f2740',
  leaves: ['#2b3448', '#354259', '#43556b', '#58707f'],
  violet: ['#4a3f78', '#584b8c', '#6a5ba2', '#7d6db8', '#9281ca', '#a998da', '#c3b3e6'],
  pink: ['#513b73', '#624886', '#77599c', '#8d6cb1', '#a281c3', '#b799d3', '#cdb5e0'],
};
const FAR_LILACS = {
  wood: '#453b5e',
  leaves: ['#424a68', '#4a5472', '#56627e', '#66738c'],
  violet: ['#5d528a', '#675b95', '#7366a2', '#8174b0', '#9084bc', '#a295c8', '#b8a8d2'],
  pink: ['#634f87', '#705a92', '#7f67a0', '#8f76ad', '#9f87b9', '#af9ac5', '#c2aed0'],
};
const TINY_LILACS = {
  wood: '#564a6e',
  leaves: ['#535675', '#595d7d', '#626886', '#6f7591'],
  violet: ['#685c8f', '#6f6297', '#796ba1', '#8375ac', '#8f82b5', '#9c8fbe', '#ad9dc6'],
  pink: ['#6c598d', '#766295', '#826ca0', '#8e77aa', '#9a84b3', '#a692bc', '#b5a2c4'],
};
// What the bushes on a hill can look like: [the bush (lilacBushes), its colours, the kind
// of flowers, and the ids of its markers (lilacsOn), lit from the left and from the right].
const NEAR_LOOKS = [
  ['bv-near0', NEAR_LILACS, 'violet', ['bv-nearlit0', 'bv-nearlit1']],
  ['bv-near2', NEAR_LILACS, 'pink', ['bv-nearlit2', 'bv-nearlit3']],
  ['bv-near1', NEAR_LILACS, 'violet', ['bv-nearlit4', 'bv-nearlit5']],
  ['bv-near2', NEAR_LILACS, 'violet', ['bv-nearlit6', 'bv-nearlit7']],
  ['bv-near0', NEAR_LILACS, 'violet', ['bv-nearlit0', 'bv-nearlit1']],
];
const FAR_LOOKS = [
  ['bv-far0', FAR_LILACS, 'violet', ['bv-farlit0', 'bv-farlit1']],
  ['bv-far1', FAR_LILACS, 'violet', ['bv-farlit2', 'bv-farlit3']],
  ['bv-far0', FAR_LILACS, 'pink', ['bv-farlit4', 'bv-farlit5']],
];
const TINY_LOOKS = [
  ['bv-tiny0', TINY_LILACS, 'violet', ['bv-tinylit0', 'bv-tinylit1']],
  ['bv-tiny1', TINY_LILACS, 'violet', ['bv-tinylit2', 'bv-tinylit3']],
  ['bv-tiny0', TINY_LILACS, 'pink', ['bv-tinylit4', 'bv-tinylit5']],
];

/**
 * The bushes on a hill, with their shadows on the ground. spots: [x, y, how tall] each,
 * from the furthest to the nearest; looks: what they can look like (above), which they take
 * in turns, so that no two of a kind stand side by side. The moon, at mx, lights them from
 * its side. The ids of the markers they need are added to `used`, for lilacMarkers.
 *
 * Each is a line that goes nowhere, with the bush as the marker at its start. With a copy
 * (<use>) for every bush, the browser works out the look of every shape in every copy, which
 * is a lot for a whole valley of them; with markers it does that once for each look.
 */
function lilacsOn(spots, looks, mx, used) {
  let shadows = '';
  let bushes = '';
  // each bush: its shadow, and the line that shows it
  spots.forEach(([x, y, s], n) => {
    const left = x < mx; // (of the moon: so its light comes from the right)
    const id = looks[n % looks.length][3][left ? 1 : 0];
    used.add(id);
    shadows += oval(x + (left ? -0.12 : 0.12) * s, y + s * 0.01, s * 0.52, s * 0.06);
    // (a marker's size goes by its line's width)
    bushes += `<path d="M${fx(x)} ${fx(y)}h0" style="stroke-width:${(s / 100).toFixed(3)};marker-start:url(#${id})"/>`;
  });
  return `<path d="${shadows}" style="fill:#2a2540;fill-opacity:.42"/>${bushes}`;
}

/** The bushes as markers, for <defs>: the ones whose ids are in `used` (lilacsOn), in their colours. */
function lilacMarkers(used) {
  /** A list of colours as variables: --g0, --g1 and so on. */
  const vars = (name, list) => list.map((c, i) => `;--${name}${i}:${c}`).join('');
  const made = new Map(); // (id -> marker: a look can be in a list more than once)
  for (const [bush, colours, flowers, ids] of [...NEAR_LOOKS, ...FAR_LOOKS, ...TINY_LOOKS])
    // each look twice: lit from the left, and from the right (the same bush, the other way round)
    ids.forEach((id, side) => {
      if (used.has(id))
        made.set(
          id,
          `<marker id="${id}" markerWidth="1" markerHeight="1" style="overflow:visible;--wood:${colours.wood}${vars('g', colours.leaves)}${vars('f', colours[flowers])}"><use href="#${bush}"${side ? ' transform="scale(-1 1)"' : ''}/></marker>`
        );
    });
  return [...made.values()].join('');
}

/**
 * Where the bushes on a hill stand, for lilacsOn: in groups, with open grass between them.
 * top(x): how high the hill is there; s: how tall a bush is; rows: how far down the hill
 * the rows of groups are; most: how many there may be in a group; apart: how far it is to
 * the next group (in parts of s: at least, and at most); free(x, y, s): whether there's room
 * there for one that tall.
 */
function lilacGroups(r, W, { top, s, rows, most, apart }, free) {
  const spots = [];
  for (const down of rows) {
    let x = s * between(r, -1.5, 0.5);
    while (x < W + s * 0.6) {
      // (those in a group are close enough to touch)
      for (let n = 1 + Math.floor(r() * most); n > 0; n--) {
        const tall = s * between(r, 0.76, 1.2);
        const y = top(x) + down * between(r, 0.8, 1.2) + tall * 0.28;
        if (free(x, y, tall)) spots.push([x, y, tall]);
        x += s * between(r, 0.72, 1.15);
      }
      x += s * between(r, ...apart);
    }
  }
  return spots.sort((p, q) => p[1] - q[1]);
}

/**
 * The line along the top of a hill right across the screen: { pts, for `land`: points about
 * `apart` px apart, up to `rough` px above or below y; top(x): how high the hill is there,
 * on the same curve through the points as `lumps` draws; high, low: the highest of them, and
 * the lowest }.
 */
function hillLine(r, W, y, apart, rough) {
  const n = Math.round(W / apart) + 2;
  const pts = Array.from({ length: n + 1 }, (_, i) => [(W * i) / n, y + between(r, -rough, rough)]);
  /** The height of point `i` (past either end: of the last one there). */
  const point = (i) => pts[Math.min(n, Math.max(0, i))][1];
  /** How high the hill is at x. */
  const top = (x) => {
    const i = Math.floor((x / W) * n + 0.5);
    const t = (x / W) * n + 0.5 - i;
    return (point(i - 1) * (1 - t) ** 2 + point(i) * (1 + 2 * t - 2 * t * t) + point(i + 1) * t * t) / 2;
  };
  const heights = pts.map((p) => p[1]);
  return { pts, top, high: Math.min(...heights), low: Math.max(...heights) };
}

/**
 * The part of a path that goes up over one hill: from x0, w0 wide, where it comes out from
 * behind what's in front of it (foot(x): how far down that is), to where it goes over the top
 * (as hillLine's) at x1, w1 wide, swinging `aside` px on the way. Returns
 * { art: its shape, as a path's d; under(x, y, s): whether a bush at (x, y), s tall, would
 * stand on it }.
 */
function pathOver([x0, foot, w0], [x1, w1], top, aside) {
  const [y0, y1] = [foot(x0), top(x1)];
  /** Its middle and how wide it is, `t` of the way up (more of the way when it's further off). */
  const at = (t) => {
    const up = t ** 0.8;
    return [
      x0 + (x1 - x0) * t + Math.sin(t * Math.PI * 1.7) * aside * (1 - t / 2),
      y0 + (y1 - y0) * up,
      w0 + (w1 - w0) * up ** 0.8,
    ];
  };
  // its two sides, and across the top along the hill's edge (which no part of it goes over)
  const left = [];
  const right = [];
  for (let i = 0; i <= 20; i++) {
    const [x, y, w] = at(i / 20);
    for (const [side, edge] of [
      [left, x - w / 2],
      [right, x + w / 2],
    ])
      side.push([edge, i ? Math.max(Math.min(y, foot(edge)), top(edge)) : foot(edge)]);
  }
  right.reverse();
  const over = [0, 1, 2, 3, 4].map((i) => x1 + w1 * (i / 4 - 0.5));
  /** A line through `pts`, going on from where the outline has got to. */
  const goOn = (pts) => lumps(pts).replace('M', 'L');
  return {
    art: `${lumps(left)}${goOn(over.map((x) => [x, top(x)]))}${goOn(right)}Z`,
    /** Whether a bush at (x, y), `s` tall, would stand on it. */
    under(x, y, s) {
      const t = Math.max(0, (y0 - y) / (y0 - y1)) ** 1.25;
      if (t > 1.1) return false;
      const [px, , w] = at(Math.min(1, t));
      return Math.abs(px - x) < w * 0.6 + s * 0.45;
    },
  };
}

/**
 * The gazebo in the valley, on (0, 0), 106 tall to the tip of its roof and 82 wide: lit by the
 * moon from the left, and by a lamp inside.
 */
const GAZEBO_SIZE = 0.2; // (the size of 100 of those, in parts of M)
const GAZEBO = (() => {
  /** Its posts at each x, `w` wide. */
  const posts = (list, w) => list.map((x) => `M${x - w / 2} -9V-58h${w}V-9Z`).join('');
  /** The crossed bars under a rail, from x = a to b. */
  const bars = (a, b) => {
    let d = `M${a} -25H${b}M${a} -13.5H${b}`;
    for (let i = 0; i < 4; i++) {
      const x = a + (i * (b - a)) / 4;
      d += `M${x} -25l${(b - a) / 4} 11.5M${x} -13.5l${(b - a) / 4} -11.5`;
    }
    return d;
  };
  /** The curved piece between a post, at x, and the roof. w: how far it reaches (less than 0: to the left). */
  const brace = (x, w) => `M${x} -46Q${x + w * 0.12} -55 ${x + w} -57H${x}Z`;
  return (
    // the lamp's light round it
    '<circle cy="-40" r="62" style="fill:url(#bv-lamplight)"/>' +
    // the steps
    '<path d="M-37 0L-35-4.5H35L37 0Z" style="fill:#8b7ca6"/><path d="M-34-4.5L-32.5-9H32.5L34-4.5Z" style="fill:#a797c0"/>' +
    '<path d="M-13 0V-9H13V0Z" style="fill:#b9a9cf"/><path d="M-13-4.5H13" style="stroke:#8b7ca6"/>' +
    // the far side of it, in the lamp's light
    '<path d="M-31-9V-58H31V-9Z" style="fill:#ffcf96;fill-opacity:.26"/>' +
    `<path d="${posts([-17, 0, 17], 2)}M-31-24.6H31V-23.4H-31ZM-31-14.6H31V-13.4H-31Z" style="fill:#8a7a9c"/>` +
    // the lamp
    '<path d="M0-58V-51" style="stroke:#5a4c74"/><circle cy="-46" r="17" style="fill:url(#bv-lamplight)"/><path d="M-3-51H3L4-43Q0-40-4-43Z" style="fill:#fff0cc"/>' +
    // the near side
    `<path d="${bars(-31, -12)}${bars(12, 31)}" style="stroke:#d9cce6;stroke-width:1.1"/>` +
    `<path d="${posts([-31, -12, 12, 31], 3)}${brace(-29.5, 7)}${brace(-13.5, -7)}${brace(-10.5, 9)}${brace(10.5, -9)}${brace(13.5, 7)}${brace(29.5, -7)}" style="fill:#e4d8ee"/>` +
    // the roof, in three sides, and the ball on top
    '<path d="M-40-57Q-22-64-11-80Q-5.5-88 0-95Q5.5-88 11-80Q22-64 40-57Z" style="fill:#7a6b99"/>' +
    '<path d="M-40-57Q-22-64-11-80Q-5.5-88 0-95Q-4-84-8-74Q-11-65-14-57Z" style="fill:#b3a2cf"/>' +
    '<path d="M0-95Q-4-84-8-74Q-11-65-14-57H14Q11-65 8-74Q4-84 0-95Z" style="fill:#9686b5"/>' +
    '<path d="M-41-58.5H41V-55.5H-41Z" style="fill:#cbbddc"/>' +
    '<path d="M0-106V-97" style="stroke:#e4d8ee;stroke-width:1.2;stroke-linecap:round"/><circle cy="-97" r="2.4" style="fill:#e4d8ee"/>'
  );
})();

// The light round the gazebo.
const LAMPLIGHT = rad('bv-lamplight', [
  [0, '#ffd59a', 0.5],
  [0.45, '#ffc58e', 0.2],
  [1, '#ffc58e', 0],
]);
// The evening's haze over the hills further off: more of it lower down.
const HAZE = lin('bv-haze', [
  [0, '#8f7c9f', 0],
  [0.4, '#93809f', 0.72],
  [1, '#a28fb0', 1],
]);
// The valley's hills, from the furthest, with sizes in parts of M:
// - y: how far down the screen its top is, on a wide one and on a tall one (parts of H)
// - step, rough: how far apart the points along its top are, and how far they go up or down
// - haze: how much of the evening's haze lies over it
// - looks, s: what its bushes look like, and how tall they are
// - rows: how far down the hill the rows of them are
// - most, apart: as for lilacGroups
// - seed: random numbers of its own, so that it keeps its shape whatever is done to the
//   others (chosen for where the bushes come)
const HILLS = [
  {
    y: [0.555, 0.6],
    step: 0.3,
    rough: 0.03,
    colour: '#77688f',
    haze: 0.46,
    seed: 31,
    looks: TINY_LOOKS,
    s: 0.038,
    rows: [0, 0.032, 0.062],
    most: 5,
    apart: [1, 3.4],
  },
  {
    y: [0.625, 0.655],
    step: 0.26,
    rough: 0.035,
    colour: '#685c84',
    haze: 0.3,
    seed: 32,
    looks: TINY_LOOKS,
    s: 0.06,
    rows: [0.016, 0.066],
    most: 5,
    apart: [1.2, 4],
  },
  {
    y: [0.72, 0.735],
    step: 0.2,
    rough: 0.04,
    colour: '#5a5077',
    haze: 0.24,
    seed: 33,
    looks: FAR_LOOKS,
    s: 0.088,
    rows: [0.02, 0.085],
    most: 3,
    apart: [2, 5],
  },
  {
    y: [0.85, 0.845],
    step: 0.13,
    rough: 0.045,
    colour: '#474064',
    haze: 0,
    seed: 15,
    looks: NEAR_LOOKS,
    s: 0.14,
    rows: [0.03, 0.12],
    most: 2,
    apart: [2.2, 6],
  },
];

/**
 * The valley: hills with groups of lilacs on them, the moon coming up behind, and a path
 * winding up to a gazebo with its lamp lit. Returns { behind, before: its two pictures (the
 * moon and the furthest hill, and the rest), for what's between them; hidden: how far down
 * the screen anything between them is out of sight (px); lamp: where the lamp is, [x, y] }.
 */
function lilacValley({ W, H, M, wide }) {
  const tall = wide ? 0 : 1;
  // (with each one's random numbers, and the line along its top)
  const hills = HILLS.map((hill) => {
    const r = seeded(hill.seed);
    return { ...hill, r, ...hillLine(r, W, H * hill.y[tall], M * hill.step, M * hill.rough) };
  });
  const [gx, gs] = [W * (wide ? 0.665 : 0.745), M * GAZEBO_SIZE];
  const gy = hills[1].top(gx) + M * 0.014;
  // the path to the gazebo from the bottom of the screen: over each hill, [x at its foot and
  // at the top (parts of W), how wide it is at each, how far it swings aside (parts of M)]
  const way = wide
    ? [
        [0.44, 0.5, 0.2, 0.09, 0.05],
        [0.5, 0.6, 0.092, 0.056, -0.055],
        [0.6, gx / W, 0.056, 0.042, 0.03],
      ]
    : [
        [0.44, 0.56, 0.2, 0.095, 0.06],
        [0.55, 0.69, 0.098, 0.058, -0.06],
        [0.685, gx / W, 0.058, 0.042, 0.03],
      ];
  // (each piece starts right behind the edge of the hill in front of it, where the piece on that one ends)
  way.forEach(([x0, x1, w0, w1, aside], i) => {
    const hill = hills[3 - i];
    const next = hills[4 - i];
    const foot = next ? (x) => next.top(x) + M * 0.006 : () => H + 4;
    hill.path = pathOver([W * x0, foot, M * w0], [W * x1, M * w1], hill.top, M * aside);
  });
  const [mx, my, mr] = [W * (wide ? 0.36 : 0.33), H * HILLS[0].y[tall] - M * 0.045, M * 0.082];
  const used = new Set();
  // each hill: its ground, the path over it, the gazebo on the second one, its bushes, and
  // the haze over it all
  const [furthest, ...rest] = hills.map((hill, i) => {
    const { path } = hill;
    const [before, next] = [hills[i - 1], hills[i + 1]];
    /**
     * Whether there's room for a bush at (x, y), `s` tall: where it's seen (one that's nearly
     * all behind the next hill would only leave scraps along its top), and not on the path, in
     * front of the path on the hill behind, or in front of the gazebo.
     */
    const free = (x, y, s) =>
      (!next || next.top(x) > y - s * 0.4) &&
      !path?.under(x, y, s) &&
      ![0.3, 0.6, 0.9].some((up) => before?.path?.under(x, y - s * up, s * 0.85)) &&
      !(i === 1 && y > gy && Math.abs(x - gx) < gs * 0.4 + s * 0.5);
    const spots = lilacGroups(
      hill.r,
      W,
      { ...hill, s: M * hill.s, rows: hill.rows.map((down) => M * down) },
      free
    );
    const foot = next ? next.low : H; // (what's further down is behind the next hill)
    const high = hill.high - M * (i ? 0.03 : 0.07); // (the haze starts above the bushes on top)
    return (
      land(hill.pts, W, foot, hill.colour) +
      (path ? `<path d="${path.art}" style="fill:#a08ea2;fill-opacity:${next ? 0.5 : 0.34}"/>` : '') +
      (i === 1 ? put(GAZEBO, gx, gy, gs / 100) : '') +
      lilacsOn(spots, hill.looks, mx, used) +
      (hill.haze
        ? `<rect y="${fx(high)}" width="${fx(W)}" height="${fx(foot - high + 4)}" style="fill:url(#bv-haze);fill-opacity:${hill.haze}"/>`
        : '')
    );
  });
  const glow = mr * 2.6;
  const hidden = hills[1].low + 4;
  return {
    behind: strip(
      `<defs>${MOONLIGHT}${LAMPLIGHT}${HAZE}${lilacBushes(seeded(92))}${lilacMarkers(used)}</defs>` +
        `<circle cx="${fx(mx)}" cy="${fx(my)}" r="${fx(glow)}" style="fill:url(#bv-moonlight)"/>${moonDisc(mx, my, mr)}${furthest}`,
      my - glow,
      hidden
    ),
    before: strip(rest.join(''), Math.min(gy - gs * 1.1, hills[1].high - M * 0.08)),
    hidden,
    lamp: [gx, gy - gs * 0.42],
  };
}

// The breeze: it carries the lilacs' scent up out of the valley, as a thin ribbon that
// twists on its way, with flowers and petals riding on it. How far along its way it is at
// the start, at its two bends and at the end (the same times as in bv-bends, in the css):
const BENDS = [0, 0.36, 0.62, 1];

/**
 * Where the breeze is, as at(t): [x, y] when it's `t` of the way (0 to 1). It goes along one
 * way at a steady pace, and from side to side the other way, easing into each bend and out
 * of it: up a tall screen in an S, and across a wide one in waves.
 */
function breezeWay({ W, H, wide }) {
  const [from, to, sides] = wide
    ? [-0.03, 1.04, [0.7, 0.31, 0.385, 0.17]]
    : [0.74, 0.17, [0.3, 0.88, 0.2, 1.08]];
  // (i: which part of the way `t` is in, from one bend to the next; u: how far along that)
  return (t) => {
    const i = t < BENDS[1] ? 0 : t < BENDS[2] ? 1 : 2;
    const u = (t - BENDS[i]) / (BENDS[i + 1] - BENDS[i]);
    const along = from + (to - from) * t;
    const side = sides[i] + ((sides[i + 1] - sides[i]) * (1 - Math.cos(Math.PI * u))) / 2;
    return wide ? [along * W, side * H] : [side * W, along * H];
  };
}

/**
 * A see-through ribbon along a way (at(t), t from 0 to 1), up to `half` px above and below
 * it: a thin sheet between two edges, which cross over wherever it's turned side-on, and a
 * line along the inside. turns: how many half turns there are in it; phase: how far into one
 * it starts (radians); paint: the id of its gradient.
 */
function ribbonOf(at, half, turns, phase, paint) {
  const N = 44;
  /** A line along it, `side` of the way from its middle to one edge (1) or the other (-1). */
  const line = (side) =>
    // (w: how far the edge is from the middle there: nothing at both ends, and where it's side-on)
    Array.from({ length: N + 1 }, (_, i) => {
      const [x, y] = at(i / N);
      const w = half * Math.sin((Math.PI * i) / N) ** 0.6 * Math.cos((Math.PI * turns * i) / N + phase);
      return [tenth(x), tenth(y + w * side)];
    });
  const [one, other] = [lumps(line(1)), lumps(line(-1))];
  return (
    `<path d="${one}${lumps(line(-1).reverse()).replace('M', 'L')}Z" style="fill:url(#${paint});fill-opacity:.36"/>` +
    `<path d="${lumps(line(0.2))}" style="stroke:url(#${paint});stroke-opacity:.35"/>` +
    `<path d="${one}${other}" style="stroke:url(#${paint});stroke-opacity:.85;stroke-width:1.8;stroke-linecap:round"/>`
  );
}

/** A single flower of lilac about (0, 0), 22 across, turned `a` degrees: its petals and its heart. */
const looseFlower = (colour, a) =>
  `<path d="${floret(0, 0, 20, a)}" style="fill:${colour}"/><circle r="1.9" style="fill:#fff3cf"/>`;
/** A single petal about (0, 0), 14 long. */
const loosePetal = (colour) => `<path d="M0 7Q-8.5 0 0-7Q8.5 0 0 7Z" style="fill:${colour}"/>`;

/**
 * The breeze over the valley, for between its two pictures; hidden: how far down the screen
 * (px) it's all behind the nearer hills. The ribbon is drawn three times, a third of a turn
 * on from each other, and each fades into the next: so it seems to turn as it goes.
 */
function breeze(r, { W, H, M, wide }, hidden) {
  const at = breezeWay({ W, H, wide });
  const [x0, y0] = at(0);
  const [x1, y1] = at(1);
  const top = Math.floor(H * 0.12); // (all of the ribbon is below this)
  const tall = Math.ceil(hidden) - top;
  let h = '';
  for (let i = 0; i < 3; i++) {
    const art = ribbonOf(at, M * 0.066, wide ? 3.4 : 3.7, 0.5 + (i * Math.PI) / 3, 'bv-scent');
    const paint = i ? '' : `<defs>${lin('bv-scent', BREEZE, wide ? [0, 0, 1, 0] : [0, 1, 0, 0])}</defs>`;
    h += sprite('bv-scent', 0, top, W, tall, `0 ${top} ${fx(W)} ${tall}`, paint + art, {
      '--rest': i ? 0 : 1,
      '--delay': `${-i * 4}s`,
    });
  }
  // what rides on it. Along its way it goes from (x0, y0) by --ax and --ay at a steady pace,
  // and by --x1, --y1 and so on at each bend and the end from side to side.
  const count = wide ? 11 : 9;
  for (let i = 0; i < count; i++) {
    const s = M * between(r, 0.034, 0.056);
    const start = (i + between(r, 0.1, 0.9)) / count; // (where on its way it is to begin with)
    const [ox, oy] = [M * between(r, -0.03, 0.03), M * between(r, -0.045, 0.045)];
    const d = between(r, 30, 36);
    const [rx, ry] = at(start);
    const colour = pick(r, LILAC.slice(1));
    h += sprite(
      'bv-ride',
      x0 + ox - s / 2,
      y0 + oy - s / 2,
      s,
      s,
      '-13 -13 26 26',
      i % 5 < 3 ? looseFlower(colour, r() * 90) : loosePetal(colour),
      {
        '--spin': deg(between(r, 180, 420) * (r() < 0.5 ? -1 : 1)),
        '--d': `${fx(d)}s`,
        '--delay': `${fx(-start * d)}s`,
        '--rx': `${fx(rx - x0)}px`,
        '--ry': `${fx(ry - y0)}px`,
      }
    );
  }
  const way = wide
    ? { '--ax': `${fx(x1 - x0)}px`, '--ay': '0px' }
    : { '--ax': '0px', '--ay': `${fx(y1 - y0)}px` };
  // (from side to side, by each bend and by the end)
  BENDS.slice(1).forEach((t, i) => {
    const [x, y] = at(t);
    way[`--x${i + 1}`] = wide ? '0px' : `${fx(x - x0)}px`;
    way[`--y${i + 1}`] = wide ? `${fx(y - y0)}px` : '0px';
  });
  return el('bv-breeze', { ...way, '--waft': `${fx(M * 0.007)}px` }, h);
}
// The ribbon's colours along its way: hardly there at the start and the end.
const BREEZE = [
  [0, '#e9cdf6', 0.1],
  [0.2, '#e9cdf6', 0.55],
  [0.75, '#cdb8ff', 0.6],
  [1, '#cdb8ff', 0.1],
];

/**
 * Lilac: branches of lilac in flower hanging into the top of a dusky sky and standing at the
 * bottom. Between them a valley of lilacs, with the moon coming up behind its hills and a path
 * winding up to a gazebo with its lamp lit. The scent goes up from it on the breeze, a ribbon
 * that carries flowers, and petals drift down.
 */
function lilac(r) {
  const { W, H, M, wide } = view();
  const horizon = wide ? 56 : 60; // (where the sky is lightest, in % of the way down)
  let h = el('bg-glow', {
    background: `radial-gradient(ellipse 100% 24% at 42% ${horizon}%, rgba(255, 196, 150, 0.27), transparent), linear-gradient(#3b3555, #4a4467 26%, #6a5d86 52%, #6d6089 62%, #3e3858)`,
  });
  // (the breeze comes up from behind the hill that the gazebo is on)
  const valley = lilacValley({ W, H, M, wide });
  h += valley.behind + breeze(seeded(5), { W, H, M, wide }, valley.hidden) + valley.before;
  // the lamp's light, in the gazebo
  const [[lx, ly], glow] = [valley.lamp, M * GAZEBO_SIZE * 0.88];
  h += el('bv-gazebo-light', {
    left: `${fx(lx - glow / 2)}px`,
    top: `${fx(ly - glow / 2)}px`,
    width: `${fx(glow)}px`,
    height: `${fx(glow)}px`,
  });
  // a branch: twigs, leaves and clusters, drawn about its foot (0, 0).
  // items: [distance along (x), how far down (y), kind, size, angle]
  // (three clusters are made, 100 long, and three more in the shade; each place
  // uses one of them, at its own size: making every one afresh took far longer
  // and looked the same)
  const [lit, shaded] = [0, 0.42].map((dusk) => [1, 2, 3].map(() => lilacCluster(r, 100, dusk)));
  let next = 0;
  // the next of those clusters, `s` of M long
  const flower = (from, s) => `<g transform="scale(${fx((M * s) / 100)})">${from[next++ % 3]}</g>`;
  // a branch: its twig (an SVG path in shares of M), and its leaves and flowers (`list`: the items above)
  const branch = (list, twig) => {
    let leaves = '';
    let flowers = '';
    for (const [x, y, kind, s, a = 0] of list) {
      const thing = kind === 'f' ? flower(lit, s) : lilacLeaf(M * s, ...pick(r, LILAC_LEAVES));
      const at = `<g transform="translate(${fx(M * x)} ${fx(M * y)}) rotate(${fx(a)})">${thing}</g>`;
      if (kind === 'f') flowers += at;
      else leaves += at;
    }
    const wood = `<path d="${twig.map((v) => (typeof v === 'number' ? fx(M * v) : v)).join(' ')}" style="fill:none;stroke:#3a3148;stroke-width:${fx(M * 0.014)};stroke-linecap:round"/>`;
    return wood + leaves + flowers;
  };
  const left = [
    [0.1, 0.0, 'l', 0.13, 40],
    [0.2, 0.05, 'l', 0.12, 105],
    [0.04, 0.09, 'l', 0.13, 170],
    [0.34, 0.03, 'l', 0.1, 70],
    [0.26, 0.09, 'l', 0.12, 150],
    [0.21, 0.04, 'f', 0.36, -4],
    [0.35, 0.03, 'f', 0.25, -11],
    [0.07, 0.05, 'f', 0.44, 5],
  ];
  const right = [
    [-0.08, 0.02, 'l', 0.13, -50],
    [-0.2, 0.07, 'l', 0.12, -112],
    [-0.02, 0.12, 'l', 0.12, 190],
    [-0.33, 0.06, 'l', 0.09, -75],
    [-0.25, 0.1, 'l', 0.11, 205],
    [-0.19, 0.07, 'f', 0.31, 4],
    [-0.32, 0.05, 'f', 0.21, 11],
    [-0.06, 0.09, 'f', 0.39, -5],
  ];
  // (a big window has more room than a branch needs)
  const k = wide && M > 480 ? 0.84 : 0.95;
  h += rocker(
    -M * 0.03,
    -M * 0.03,
    [M * 0.2, M * 0.2, M * 0.8, M * 0.8],
    `<g transform="scale(${k})">${branch(left, ['M', -0.05, -0.02, 'Q', 0.18, 0.09, 0.42, 0.0])}</g>`,
    { turn: 0.9, secs: 8, delay: 2 }
  );
  h += rocker(
    W + M * 0.03,
    wide ? -M * 0.03 : M * 0.12,
    [M * 0.8, M * 0.2, M * 0.2, M * 0.8],
    `<g transform="scale(${k})">${branch(right, ['M', 0.05, -0.02, 'Q', -0.18, 0.12, -0.4, 0.02])}</g>`,
    { turn: 0.9, secs: 9, delay: 5 }
  );
  // at the bottom the clusters stand up, as they do on the bush, in the shade
  // (which also keeps the buttons over them easy to see)
  /** The clusters and leaves of one bottom corner. items: as for a branch. */
  const bunch = (items) =>
    items
      .map(
        ([x, y, kind, s, a]) =>
          `<g transform="translate(${fx(M * x)} ${fx(M * y)}) rotate(${fx(a)})">${kind === 'f' ? flower(shaded, s) : lilacLeaf(M * s, ...pick(r, LILAC_LEAVES))}</g>`
      )
      .join('');
  const foot = [
    [0.02, 0, 'l', 0.2, -20],
    [0.1, 0.02, 'l', 0.2, 30],
    [0.24, 0.05, 'l', 0.17, 45],
    [0.35, 0.01, 'l', 0.14, 60],
    [0.3, 0.05, 'f', 0.23, 214],
    [0.17, 0.02, 'f', 0.3, 203],
    [0.05, 0.0, 'f', 0.38, 187],
  ];
  h += rocker(
    0,
    H,
    [M * 0.2, M * 0.5, M * 0.6, M * 0.2],
    `<g transform="scale(${k * 0.88})">${bunch(foot)}</g>`,
    {
      turn: 1.1,
      secs: 7,
      delay: 1,
    }
  );
  h += rocker(
    W,
    H,
    [M * 0.6, M * 0.5, M * 0.2, M * 0.2],
    `<g transform="scale(${-k * 0.88} ${k * 0.88})">${bunch(foot.map(([x, y, kind, s, a]) => [x * 0.9, y + 0.02, kind, s * 0.94, a - 4]))}</g>`,
    { turn: 1.1, secs: 7.6, delay: 4 }
  );
  // petals
  for (let i = 0; i < 6; i++) {
    h += drifter(
      r,
      {
        x: between(r, 2, 96),
        size: between(r, 1.8, 3.2),
        fall: [18, 32],
        sway: [3, 5],
        swayX: between(r, 2, 6),
        turn: [between(r, -90, -20), between(r, 20, 90)],
        inner: 'bx-tumble',
        op: between(r, 0.6, 0.95),
      },
      `<svg viewBox="-7 -14 14 15"><path d="M0 0Q-9-7 0-13Q9-7 0 0Z" style="fill:${pick(r, LILAC)}"/></svg>`
    );
  }
  return h;
}

/** Win: the wind gets up: ribbons of scent rush across, and whole flowers and petals stream along with them, glowing. */
function lilacWin(r, W, H) {
  const M = Math.min(W, H);
  let h = el('bv-dusk', {});
  // the ribbons, longer than the screen is wide: [how far down it is (parts of H), when it
  // comes and how long it takes (s), and where in its waves it starts]
  const L = W + M * 0.5;
  h += `<svg style="position:absolute;width:0;height:0"><defs>${lin(
    'bv-gale',
    [
      [0, '#f0d4ff', 0],
      [0.3, '#f0d4ff', 0.75],
      [0.8, '#d9c8ff', 0.8],
      [1, '#d9c8ff', 0],
    ],
    [0, 0, 1, 0]
  )}</defs></svg>`;
  for (const [y, t, d, phase] of [
    [0.24, 0.05, 2.5, 0.4],
    [0.52, 0.45, 2.3, 1.6],
    [0.72, 1.05, 2.4, 2.7],
  ]) {
    const [wave, half] = [M * 0.09, M * 0.075];
    /** Along the ribbon, in a box as long as it is: two waves, higher at the end that goes first. */
    const at = (u) => [L * u, wave * 2 + Math.sin(u * Math.PI * 4 + phase) * wave * (0.4 + u * 0.6)];
    h += sprite(
      'bv-rush',
      -L,
      H * y - wave * 2,
      L,
      wave * 4,
      `0 0 ${fx(L)} ${fx(wave * 4)}`,
      ribbonOf(at, half, 5, phase, 'bv-gale'),
      {
        '--dx': `${fx(L + W)}px`,
        '--dy': `${fx(H * between(r, -0.08, 0.02))}px`,
        '--d': `${d}s`,
        '--t': `${t}s`,
      }
    );
  }
  for (let i = 0; i < 12; i++) {
    const s = M * between(r, 0.1, 0.17);
    let f = '';
    for (const [x, y, z] of [
      [-6, -4, 11],
      [7, -6, 9],
      [1, 7, 12],
    ])
      f += `<path d="${floret(x, y, z, r() * 90)}" style="fill:${pick(r, LILAC)}"/><circle cx="${x}" cy="${y}" r="1" style="fill:#fff3cf"/>`;
    h += sprite('bv-gust', -s, H * between(r, -0.05, 0.85), s, s, '-15 -15 30 30', f, {
      '--dx': `${fx(W + s * 2)}px`,
      '--dy': `${fx(H * between(r, 0.05, 0.3))}px`,
      '--spin': deg(between(r, 200, 620)),
      '--d': `${fx(between(r, 1.8, 2.8))}s`,
      '--t': `${fx(0.1 + ((i * 5) % 12) * 0.11)}s`,
    });
  }
  for (let i = 0; i < 6; i++) {
    const bits = [];
    for (let k = 0; k < 13; k++)
      bits.push([
        M * between(r, -0.26, 0.26),
        M * between(r, -0.2, 0.2),
        M * between(r, 0.016, 0.034),
        `radial-gradient(ellipse 50% 32%, ${pick(r, LILAC)} 88%, transparent)`,
      ]);
    h += cluster('bv-gust', -M * 0.3, H * (0.05 + i * 0.15), bits, {
      '--dx': `${fx(W + M * 0.6)}px`,
      '--dy': `${fx(H * between(r, 0.04, 0.2))}px`,
      '--spin': deg(between(r, 20, 70)),
      '--d': `${fx(between(r, 1.9, 2.6))}s`,
      '--t': `${fx(0.15 + ((i * 5) % 6) * 0.2)}s`,
    });
  }
  return h;
}

// ======================================================================
// Lagoon
// ======================================================================
/** A palm's frond growing from (0, 0) at angle `a` (0 is up), `L` long, its spine w thick: leaflets along both sides of it. */
function palmFrond(a, L, w, colour) {
  // its spine goes out along its angle, then bends over under its weight: the more, the further it
  // reaches to the side, but never so far that it curls back under itself
  const side = a < 0 ? -1 : 1;
  const over = Math.min(172, Math.abs(a) + 58 + 46 * Math.abs(Math.sin((a * Math.PI) / 180)));
  const n = 19; // (how many steps there are along it)
  /** Which way the spine is going, t of the way along it (0 to 1). */
  const heading = (t) => side * (Math.abs(a) + (over - Math.abs(a)) * t ** 1.25);
  const spine = [[0, 0]];
  for (let k = 1; k <= n; k++) spine.push(go(...spine[k - 1], heading((k - 0.5) / n), (L * 1.1) / n));
  // a leaflet to each side at every step, and one straight ahead at the tip (but none close to the
  // tree, where it's a bare stem)
  let d = '';
  for (let k = 3; k <= n; k++) {
    const t = k / n;
    const [x, y] = spine[k];
    const dir = heading(t);
    const len = L * (0.05 + 0.23 * Math.sin(Math.PI * Math.min(1, 0.14 + t * 0.84)) ** 0.8);
    for (const s of k < n ? [-1, 1] : [0]) {
      // (they lie closer to the spine the nearer they are to its tip, and those on the inside of
      // the bend are shorter, or they'd run into each other)
      const [px, py] = go(x, y, dir + s * (62 - 36 * t), len * (s === side ? 0.84 : 1));
      const [bx, by] = go(x, y, dir, L * 0.036);
      d += `M${fx(x)} ${fx(y)}Q${fx((x + px) / 2 - 0.1 * (py - y) * s)} ${fx((y + py) / 2 + 0.1 * (px - x) * s)} ${fx(px)} ${fx(py + len * 0.1)}Q${fx((bx + px) / 2)} ${fx((by + py) / 2)} ${fx(bx)} ${fx(by)}Z`;
    }
  }
  const stem = spine.map(([x, y], i) => `${i ? 'L' : 'M'}${fx(x)} ${fx(y)}`).join('');
  return `<path d="${stem}" style="fill:none;stroke:${colour};stroke-width:${fx(Math.max(1, w))};stroke-linecap:round;stroke-linejoin:round"/><path d="${d}" style="fill:${colour}"/>`;
}
/** The fronds of a palm whose heart is at (0, 0), each about `R` long. lean: which way the tree leans (-1 or 1). */
export function palmCrown(r, R, lean, colour, back) {
  let far = '';
  let near = '';
  const list = [-128, -100, -72, -46, -18, 14, 44, 70, 98, 126];
  list.forEach((a0, i) => {
    const a = a0 + between(r, -6, 6) + lean * 8;
    const L = R * between(r, 0.84, 1.08) * (1 - Math.abs(a0) / 700);
    const d = palmFrond(a, L, R * 0.022, i % 2 ? back : colour);
    if (i % 2) far += d;
    else near += d;
  });
  return `${far}${near}<circle cx="${fx(R * 0.03)}" cy="${fx(R * 0.07)}" r="${fx(R * 0.05)}" style="fill:${colour}"/><circle cx="${fx(-R * 0.05)}" cy="${fx(R * 0.06)}" r="${fx(R * 0.045)}" style="fill:${colour}"/>`;
}

/** A long thin cloud about (x, y), cw long; o: how strong. */
const thinCloud = (x, y, cw, o) =>
  `<path d="M${fx(x - cw / 2)} ${fx(y)}Q${fx(x - cw * 0.1)} ${fx(y - cw * 0.055)} ${fx(x + cw / 2)} ${fx(y)}Q${fx(x + cw * 0.06)} ${fx(y + cw * 0.03)} ${fx(x - cw / 2)} ${fx(y)}Z" style="fill:#ffc9a4;fill-opacity:${fx(o)}"/>`;
/** An island on the horizon (at height `sea`), from x0 to x1 and `top` high. */
function isle(r, x0, x1, sea, top, colour) {
  const pts = [[x0, sea + 1]];
  for (let i = 1; i < 6; i++)
    pts.push([x0 + ((x1 - x0) * i) / 6, sea - top * Math.sin((Math.PI * i) / 6) * between(r, 0.7, 1.15)]);
  pts.push([x1, sea + 1]);
  return `<path d="${lumps(pts)}Z" style="fill:${colour}"/>`;
}
/** The low sun's light on the water below it: glints with pointed ends, from `sea` down for `deep`, about x, wider, thicker and further apart nearer to us. R: the sun's radius; n: 0 or 1, for the two sets that take turns. */
function sunDashes(r, x, sea, deep, R, n) {
  let d = '';
  for (let i = 0; i < 17; i++) {
    const t = ((i + (n ? 0.5 : 0)) / 17) ** 1.25;
    const half = R * (1.05 + t * 1.5) * between(r, 0.4, 1);
    const mid = x + between(r, -0.35, 0.35) * R * (1 + t);
    const [x0, x1, y, k] = [mid - half, mid + half, sea + R * 0.05 + deep * t, R * (0.07 + t * 0.1)];
    d += `M${fx(x0)} ${fx(y)}Q${fx(mid)} ${fx(y - k)} ${fx(x1)} ${fx(y)}Q${fx(mid)} ${fx(y + k)} ${fx(x0)} ${fx(y)}Z`;
  }
  return d;
}
// A little fish swimming to the right, in a 40 x 20 box.
const LAGOON_FISH =
  '<path d="M13 7Q16 .2 25 1Q23 2.6 24.4 5Z" style="fill:#8fdcd4"/><path d="M8 10L0 3Q3 10 0 17Z" style="fill:#ffb38a"/><path d="M6 10Q18-1 32 5Q38 8 39 10Q38 13 32 15Q18 21 6 10Z" style="fill:#bdf3ec"/><path d="M8 10Q20 5 38 10Q20 21 8 10Z" style="fill:#7fe0d8"/><path d="M28.4 6.4Q26.4 10 28.4 13.6" style="fill:none;stroke:#5cc4bd;stroke-width:1;stroke-linecap:round"/><circle cx="33" cy="8.5" r="1.4" style="fill:#12333a"/>';

/**
 * Lagoon: still water at sunset, seen from under the palms: a low sun with its
 * light on the water, islands, and rings spreading where something touched the
 * surface.
 */
function lagoon(r) {
  const { W, H, M, wide } = view();
  const sea = H * (wide ? 0.58 : 0.515); // where sky and water meet
  const sun = [W * (wide ? 0.47 : 0.5), sea];
  const pct = (y) => fx((y / H) * 100); // (a height in px as a share of the screen, for the gradient)
  let h = el('bg-glow', {
    background:
      `linear-gradient(#23454f, #2f5a61 ${pct(sea * 0.42)}%, #5f7c78 ${pct(sea * 0.74)}%, #b98f7b ${pct(sea * 0.93)}%, #e0a17d ${pct(sea)}%, ` +
      `#8b8c80 ${pct(sea)}%, #47777a ${pct(sea + (H - sea) * 0.2)}%, #2c5a61 ${pct(sea + (H - sea) * 0.55)}%, #1f454d)`,
  });
  // the sun's glow in the sky swells a little; the sun itself is still
  const R = M * 0.085;
  h += el('bv-sunglow', {
    left: `${fx(sun[0] - M * 0.5)}px`,
    top: `${fx(sun[1] - M * 0.5)}px`,
    width: `${fx(M)}px`,
    height: `${fx(M * 0.5)}px`,
  });
  let art = '';
  // long thin clouds
  for (const [x, y, w] of [
    [0.16, 0.6, 0.42],
    [0.78, 0.7, 0.5],
    [0.5, 0.8, 0.36],
    [0.92, 0.46, 0.3],
    [0.04, 0.4, 0.26],
  ]) {
    art += thinCloud(W * x, sea * y, M * w, 0.1 + y * 0.28);
  }
  art += `<path d="M${fx(sun[0] - R)} ${fx(sea)}A${fx(R)} ${fx(R)} 0 0 1 ${fx(sun[0] + R)} ${fx(sea)}Z" style="fill:#ffdcb0"/>`;
  // islands on the horizon, the far ones paler
  art +=
    isle(r, W * 0.62, W * 1.06, sea, M * 0.1, '#7d8a80') +
    isle(r, -W * 0.06, W * 0.3, sea, M * 0.075, '#6d8480');
  art += isle(r, W * 0.8, W * 1.1, sea, M * 0.07, '#3f6a6c');
  // calm water: fine lines, closer together toward the horizon
  let lines = '';
  for (let i = 0; i < Math.round(34 * (W / M)); i++) {
    const t = r() ** 1.4;
    const y = sea + 5 + (H - sea) * t;
    const len = M * (0.02 + t * 0.14) * between(r, 0.6, 1.3);
    const x = r() * W;
    lines += `M${fx(x - len / 2)} ${fx(y)}h${fx(len)}`;
  }
  art += `<path d="${lines}" style="stroke:#a5e4de;stroke-opacity:.2;stroke-width:1.4;stroke-linecap:round"/>`;
  h += screen(art);
  // the sun's light on the water, all the way to us but fainter there: two sets of glints, one
  // bright while the other is dim
  for (const n of [0, 1]) {
    const d = sunDashes(r, sun[0], sea, H - sea, R, n);
    h += el(
      'bv-shimmer',
      { inset: '0', '--delay': `${n * -1.7}s` },
      strip(
        `<defs>${lin(`bv-sunpath${n}`, [
          [0, '#ffdcb0', 1],
          [0.35, '#ffcfa0', 0.8],
          [1, '#ffb98a', 0.3],
        ])}</defs><path d="${d}" style="fill:url(#bv-sunpath${n})"/>`,
        sea
      )
    );
  }
  // rings on the water, flattened as they are seen from the side: [x, how far down the water, size]
  const spots = [
    [wide ? 0.16 : 0.2, 0.3, 0.42],
    [wide ? 0.72 : 0.84, 0.5, 0.56],
    [wide ? 0.34 : 0.26, 0.82, 0.76],
  ];
  layout.lagoon = { sea, sun, R, spots: spots.map(([x, y, s]) => [W * x, sea + (H - sea) * y, M * s]) };
  layout.lagoon.spots.forEach(([x, y, s], i) => {
    for (let k = 0; k < 2; k++)
      h += el('bv-ring', {
        left: `${fx(x - s / 2)}px`,
        top: `${fx(y - s / 2)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        'border-color': i === 1 ? 'rgba(255, 201, 164, 0.75)' : 'rgba(160, 236, 228, 0.7)',
        '--d': '9s',
        '--delay': `${fx(-k * 1.3 - i * 3)}s`,
        '--rs': fx(0.4 + k * 0.35),
      });
  });
  h += '<div class="bg-full bv-water"></div>'; // (the win goes here: behind the palms)
  // palms leaning in from the sides, and grasses at their feet
  const DARK = '#12333a';
  let trunks = '';
  // a palm: its trunk from (x, y) up to (x1, y1), and there its crown, rocking, with fronds about
  // `Rp` long. lean: which way it leans (-1 or 1); secs: how long it takes to rock
  const palm = (x, y, x1, y1, Rp, lean, secs) => {
    const w = M * 0.021;
    trunks += `<path d="M${fx(x)} ${fx(y)}Q${fx(x + (x1 - x) * 0.12)} ${fx(y + (y1 - y) * 0.62)} ${fx(x1)} ${fx(y1)}" style="fill:none;stroke:${DARK};stroke-width:${fx(w)};stroke-linecap:round"/>`;
    return rocker(
      x1,
      y1,
      [Rp * 1.35, Rp * 1.2, Rp * 1.35, Rp * 1.3],
      palmCrown(r, Rp, lean, DARK, '#1c464d'),
      {
        turn: 1.8,
        secs,
        delay: r() * 6,
      }
    );
  };
  const crowns = wide
    ? palm(-W * 0.02, H * 1.02, W * 0.1, H * 0.2, M * 0.34, 1, 7) +
      palm(W * 0.03, H * 1.02, W * 0.2, H * 0.46, M * 0.24, 1, 6) +
      palm(W * 1.02, H * 1.02, W * 0.9, H * 0.3, M * 0.3, -1, 8)
    : palm(-W * 0.06, H * 0.92, W * 0.07, H * 0.16, M * 0.4, 1, 7) +
      palm(W * 1.08, H * 0.98, W * 0.97, H * 0.4, M * 0.32, -1, 8);
  // the bank: a dark hump from x0 to x1, `top` high, running down into the water, with grasses on
  // it (there's one in each bottom corner)
  const bank = (x0, x1, top) => {
    const high = (u) => top * Math.sin(Math.PI * u) ** 0.8; // (how high it is there: u goes from 0 to 1 along it)
    const pts = [[x0, H + 6]];
    for (let i = 1; i <= 5; i++)
      pts.push([x0 + ((x1 - x0) * i) / 6, H - high(i / 6) * between(r, 0.88, 1.12)]);
    pts.push([x1, H + 6]);
    let blades = '';
    for (let i = 0; i < 16; i++) {
      const u = between(r, Math.max(0.1, (-5 - x0) / (x1 - x0)), Math.min(0.9, (W + 5 - x0) / (x1 - x0)));
      const x = x0 + (x1 - x0) * u;
      const y = H - high(u) * 0.8;
      const [ex, ey] = go(x, y, between(r, -34, 34), M * between(r, 0.07, 0.17));
      const [cx, cy] = go(x, y, between(r, -8, 8), M * 0.07);
      blades += `M${fx(x - 2.5)} ${fx(y + 14)}Q${fx(cx)} ${fx(cy)} ${fx(ex)} ${fx(ey)}Q${fx(cx + 3)} ${fx(cy)} ${fx(x + 2.5)} ${fx(y + 14)}Z`;
    }
    return `<path d="${lumps(pts)}Z" style="fill:${DARK}"/><path d="${blades}" style="fill:${DARK}"/>`;
  };
  trunks +=
    bank(-W * 0.12, W * (wide ? 0.27 : 0.42), M * 0.13) + bank(W * (wide ? 0.77 : 0.66), W * 1.12, M * 0.11);
  return h + stays(screen(trunks)) + crowns;
}

/** Win: the sun flares up, rings run out across the water, and little shoals of fish leap out of it. */
function lagoonWin(r, W, H) {
  const M = Math.min(W, H);
  const { sea, sun, spots } = layout.lagoon;
  let h = el('bv-flare', {
    left: `${fx(sun[0] - M * 0.8)}px`,
    top: `${fx(sea - M * 0.8)}px`,
    width: `${fx(M * 1.6)}px`,
    height: `${fx(M * 1.6)}px`,
  });
  // where the fish come out and go back in: [x, y, which way]
  const leaps = [
    [spots[0][0], spots[0][1], 1],
    [spots[1][0], spots[1][1], -1],
    [sun[0], sea + (H - sea) * 0.62, 1],
    [spots[2][0], spots[2][1], 1],
    [W * 0.7, sea + (H - sea) * 0.24, -1],
  ];
  leaps.forEach(([x, y, way], i) => {
    // (one leap: its fish, and the rings they leave)
    const t = 0.2 + i * 0.42;
    const far = M * 0.2 * (0.6 + ((y - sea) / (H - sea)) * 0.7);
    // (a little shoal: one in front, a smaller one behind it, and one nearer to us. [size, how much
    // later, how far ahead, how far down])
    for (const [k, late, ahead, down] of [
      [1, 0, 0, 0],
      [0.72, 0.1, -0.42, -0.05],
      [0.6, 0.18, -0.08, 0.34],
    ]) {
      const s = far * 0.62 * k;
      h += sprite(
        'bv-leap',
        x - (way * far) / 2 - s / 2 + way * ahead * far,
        y - s / 4 + down * far,
        s,
        s / 2,
        '0 0 40 20',
        `<g ${way < 0 ? 'transform="translate(40 0) scale(-1 1)"' : ''}>${LAGOON_FISH}</g>`,
        {
          '--dx': `${fx(way * far)}px`,
          '--up': `${fx(-far * 1.05 * (0.5 + k / 2))}px`,
          '--r0': deg(way * -52),
          '--r1': deg(way * 52),
          '--d': '1.1s',
          '--t': `${fx(t + late)}s`,
        }
      );
    }
    // the rings it leaves, going out and coming in
    for (const [dx, dt] of [
      [-far / 2, 0.02],
      [far / 2, 0.98],
    ]) {
      const rs = M * 0.5;
      h += el('bv-ring-once', {
        left: `${fx(x + way * dx - rs / 2)}px`,
        top: `${fx(y - rs / 2)}px`,
        width: `${fx(rs)}px`,
        height: `${fx(rs)}px`,
        '--d': '1.5s',
        '--t': `${fx(t + dt)}s`,
      });
    }
  });
  return h;
}

// ======================================================================
// Forest
// ======================================================================
/**
 * The outline of a pine standing on (x, y), `h` tall: a trunk, and tiers of
 * boughs one over another, each hanging lower at its tips, with ragged ends.
 * Part of a path. fat: how far the lowest boughs reach, as a part of h.
 */
export function pine(r, x, y, h, fat = 0.2) {
  const tiers = Math.min(13, Math.round(6 + h / 45));
  const leg = h * 0.013;
  let d = `M${fx(x - leg)} ${fx(y)}H${fx(x + leg)}L${fx(x + leg * 0.7)} ${fx(y - h * 0.6)}H${fx(x - leg * 0.7)}Z`;
  const deep = (h * 0.9) / tiers; // one tier to the next
  for (let i = 0; i < tiers; i++) {
    const top = y - h + (i ? deep * (i - 0.8) : 0);
    const low = y - h + deep * (i + 1);
    const reach = h * fat * (0.13 + 0.87 * ((i + 1) / tiers) ** 0.92);
    const [a, b] = [reach * between(r, 0.8, 1.16), reach * between(r, 0.8, 1.16)];
    const [ya, yb] = [low + deep * between(r, 0, 0.3), low + deep * between(r, 0, 0.3)];
    d += `M${fx(x)} ${fx(top)}Q${fx(x - a * 0.3)} ${fx(low - deep * 0.25)} ${fx(x - a)} ${fx(ya)}`;
    // back along underneath, from one tip to the other: ends of boughs hanging down
    const n = 3 + Math.round(reach / (h * 0.045));
    for (let k = 1; k < n * 2; k++) {
      const u = k / (n * 2);
      const arch = 4 * u * (1 - u); // (the middle hangs less than the tips)
      const px = x - a + (a + b) * (u + between(r, -0.012, 0.012));
      const py =
        ya + (yb - ya) * u - deep * 0.3 * arch + (k % 2 ? -deep * 0.2 : deep * between(r, 0.02, 0.2));
      d += `L${fx(px)} ${fx(py)}`;
    }
    d += `L${fx(x + b)} ${fx(yb)}Q${fx(x + b * 0.3)} ${fx(low - deep * 0.25)} ${fx(x)} ${fx(top)}Z`;
  }
  return d;
}
/**
 * A pine bough close to, from (0, 0) reaching right and drooping, L long:
 * twigs thick with needles, and a cone or two. Colours: [needles in the dark,
 * needles in the light, wood].
 */
export function pineBough(r, L, [dark, lit, wood]) {
  /** A place `t` of the way along the main stem. */
  const at = (t) => [L * t, L * (0.02 + 0.2 * t * t)];
  let stems = `M0 0Q${fx(L * 0.5)} ${fx(L * 0.02)} ${at(1).map(fx).join(' ')}`;
  const needles = ['', ''];
  /** Needles along a twig from (x, y) in direction `a`, `len` long. */
  const twig = (x, y, a, len) => {
    const n = Math.round(len / (L * 0.013));
    for (let k = 0; k <= n; k++) {
      const [px, py] = go(x, y, a + 10 * (k / n), (len * k) / n);
      const q = L * 0.075 * (1 - 0.45 * (k / n)) * between(r, 0.8, 1.1);
      for (const side of [-1, 1]) {
        const [ex, ey] = go(px, py, a + side * between(r, 26, 46), q);
        needles[side < 0 && r() < 0.55 ? 1 : 0] += `M${fx(px)} ${fx(py)}L${fx(ex)} ${fx(ey)}`;
      }
    }
  };
  for (let i = 0; i < 9; i++) {
    const t = 0.14 + i * 0.1;
    const [x, y] = at(t);
    const a = i % 2 ? between(r, 52, 74) : between(r, 128, 152);
    const len = L * 0.34 * (1.1 - t * 0.7);
    stems += `M${fx(x)} ${fx(y)}L${go(x, y, a + 5, len)
      .map(fx)
      .join(' ')}`;
    twig(x, y, a, len);
  }
  twig(...at(0.55), 107, L * 0.5);
  let cones = '';
  for (const [t, k] of [
    [0.3, 1],
    [0.62, 0.86],
  ]) {
    const [x, y] = at(t);
    cones += put(PINE_CONE, x + L * 0.01, y + L * 0.02, (L * 0.1 * k) / 40);
  }
  /** Many needles, all in one path. */
  const lot = (d, c) => `<path d="${d}" style="stroke:${c};stroke-width:${fx(L * 0.0085)}"/>`;
  return `${lot(needles[0], dark)}<path d="${stems}" style="stroke:${wood};stroke-width:${fx(L * 0.018)};stroke-linecap:round"/>${lot(needles[1], lit)}${cones}`;
}
/** A pine cone hanging from (0, 0), 40 tall: rows of scales, each catching a little light. */
const PINE_CONE = (() => {
  let h =
    '<path d="M0-2V6" style="stroke:#3a2a1b;stroke-width:3"/><path d="M0 4C10 6 13 16 11 26C9 36 4 41 0 42C-4 41-9 36-11 26C-13 16-10 6 0 4Z" style="fill:#2b1d12"/>';
  for (let j = 0; j < 6; j++)
    for (let i = 0; i < 3; i++) {
      const w = 10.5 * Math.sin((0.25 + (j / 6) * 0.68) * Math.PI) + 1;
      const x = (i - 1 + (j % 2 ? 0.5 : 0)) * w * 0.72;
      if (Math.abs(x) > w) continue;
      h += `<path d="M${fx(x - w * 0.36)} ${fx(8 + j * 5.4)}Q${fx(x)} ${fx(16 + j * 5.4)} ${fx(x + w * 0.36)} ${fx(8 + j * 5.4)}Q${fx(x)} ${fx(5 + j * 5.4)} ${fx(x - w * 0.36)} ${fx(8 + j * 5.4)}Z" style="fill:#5b4027"/>`;
    }
  return h;
})();
/**
 * A stag from the side, looking left, in a 120 x 134 box from (0, -14), its
 * feet at y = 118: its body (with its far legs), and its head and neck, which
 * are a picture of their own that moves.
 */
const STAG_BODY =
  '<path d="M43 74L40 90L39.500 104L38 118H41.500L43 104L46 91L50 80ZM85 78L82 90L84.500 103L84 118H87.500L88 102L86.500 91L92 80Z"/>' +
  '<path d="M34 64L38 72C41 77 44 81 45.500 86L46.500 103L45.500 118H50L51 103L52 90L56 79C64 81.500 74 81 82 77C85 81 89 85 93.500 89L95.500 103L95 118H99.500L100 102L98.500 89C99 82 101 76 101 69L104.500 73C105.500 69 104.500 64 101 60.500C96 55.500 88 54 80 54.500C70 55.500 60 57 52 53.500L42 52Z"/>';
const STAG_HEAD =
  '<path d="M13.500 40.500C13 38.500 14.500 37 17 36C20 34.500 22 32.500 24.500 30.500C26.500 28 29.500 27 32.500 28.500C35 25.500 39.500 23.500 43.500 24.500C42 29 38.500 32 35 33.500C38 40 43 47 52 53.500L47 76C40 72 33 62 28.500 51.500C25.500 49.500 21 47.500 17.500 46C14.500 45 13.800 42.500 13.500 40.500Z"/>' +
  '<path d="M27 29C27.500 20 20 16 18.500 4M25.800 21.500C20 21.500 15 18 12.500 12.500M21 13C16 13 11.500 9.500 10 4.500M30.500 28.500C33 20 40 15 43 3M34 20C39.500 20.500 45 17.500 48 12M39.500 12C44 12 48.500 8.500 51 3" style="fill:none;stroke-width:2.200;stroke-linecap:round"/>';
/** An owl sitting, in a 60 x 80 box, its feet at (30, 76): all but its eyes, which blink. */
const OWL =
  '<path d="M30 7C38 7 44 9 48 5C49 12 48 17 47 21C52 30 54 42 52 54C50 66 42 74 30 75C18 74 10 66 8 54C6 42 8 30 13 21C12 17 11 12 12 5C16 9 22 7 30 7Z" style="fill:#0b1a14"/>' +
  '<path d="M10 40C8 54 12 66 22 73C18 62 16 52 17 38ZM50 40C52 54 48 66 38 73C42 62 44 52 43 38Z" style="fill:#142c22"/>' +
  '<path d="M23 44l3.500 4l3.500-4l3.500 4l3.500-4M21 52l4.500 4l4.500-4l4.500 4l4.500-4M23 60l3.500 4l3.500-4l3.500 4l3.500-4" style="fill:none;stroke:#23483a;stroke-width:1.700;stroke-linecap:round;stroke-linejoin:round"/>' +
  '<circle cx="21" cy="24" r="10.500" style="fill:#142c22"/><circle cx="39" cy="24" r="10.500" style="fill:#142c22"/><path d="M27.500 30H32.500L30 36Z" style="fill:#c9a24a"/><path d="M24 74v4M27 74.500v4M33 74.500v4M36 74v4" style="stroke:#c9a24a;stroke-width:1.800;stroke-linecap:round"/>';

/** A stone 100 wide lying on y = 0, moss over its top. */
const MOSSY_STONE =
  '<ellipse cy="2" rx="53" ry="4.500" style="fill:#07120d;fill-opacity:.55"/><path d="M-43 4C-54 2-52-12-44-21C-38-29-31-34-22-36C-2-42 22-38 36-24C46-15 55 1 43 4Q0 7-43 4Z" style="fill:#2c4d40"/><path d="M-43 4C-54 2-50-14-38-25C-30-10-10-6 12-10C28-12 42-8 49-3Q49 3 43 4Q0 7-43 4Z" style="fill:#1b352b"/>' +
  '<path d="M-44-18C-38-30-30-34-22-36C-2-42 22-38 36-24C32-20 28-25 23-21C19-15 14-24 8-22C2-18-3-27-9-24C-14-17-20-27-26-23C-32-16-37-24-44-18Z" style="fill:#3f8a5c"/><path d="M-30-31C-14-40 12-39 27-30C14-34-12-35-30-31Z" style="fill:#74c48e"/>';
/** A toadstool standing on (0, 0), about 40 tall. */
const TOADSTOOL =
  '<path d="M-4 1C-3-8-3-14-4-22H4C3-14 4-8 5 1Z" style="fill:#c9b896"/><path d="M1 1C2-8 1-14 1-22H4C3-14 4-8 5 1Z" style="fill:#8f7f62"/>' +
  '<path d="M-19-20C-18-33-9-40 0-40S18-33 19-20C12-17-12-17-19-20Z" style="fill:#c9573f"/><path d="M4-39.500C13-37 18-30 19-20C15-18 11-18 7-17.800C11-26 9-34 4-39.500Z" style="fill:#93392c"/><path d="M-19-20C-12-17 12-17 19-20C12-23-12-23-19-20Z" style="fill:#6d5a45"/>' +
  '<circle cx="-8" cy="-29" r="2.600" style="fill:#f3e6cf"/><circle cx="1" cy="-34.500" r="2.200" style="fill:#f3e6cf"/><circle cx="4" cy="-26" r="2" style="fill:#f3e6cf"/><circle cx="-13" cy="-23.500" r="1.500" style="fill:#f3e6cf"/>';

/** A fern: fronds arching out from (0, 0), s long, leaflets down both sides of each. Part of a path. */
function fern(r, s) {
  let d = '';
  for (const a of [-72, -44, -16, 14, 42, 70]) {
    const L = s * between(r, 0.8, 1.1);
    const [mx, my] = go(0, 0, a * 0.55, L * 0.66);
    const [tx, ty] = go(0, 0, a, L * 1.02);
    const n = 13;
    for (let k = 2; k <= n; k++) {
      const t = k / n;
      const px = 2 * t * (1 - t) * mx + t * t * tx;
      const py = 2 * t * (1 - t) * my + t * t * ty;
      const len = L * 0.21 * Math.sin(Math.PI * Math.min(1, 0.16 + t * 0.86)) + L * 0.02;
      const way = a * (0.35 + t * 0.95);
      for (const side of [-1, 1]) {
        const [ex, ey] = go(px, py, way + side * 62, len);
        const [wx, wy] = go(px, py, way, L * 0.055);
        const [bx, by] = go(px, py, way + side * 34, len * 0.62);
        // (all drawn the same way round: where two that aren't lie over each other, there's a hole)
        d +=
          side < 0
            ? `M${fx(px)} ${fx(py)}L${fx(ex)} ${fx(ey)}Q${fx(bx)} ${fx(by)} ${fx(wx)} ${fx(wy)}Z`
            : `M${fx(px)} ${fx(py)}L${fx(wx)} ${fx(wy)}Q${fx(bx)} ${fx(by)} ${fx(ex)} ${fx(ey)}Z`;
      }
    }
    d += `M${fx(-L * 0.012)} 0Q${fx(mx)} ${fx(my)} ${fx(tx)} ${fx(ty)}Q${fx(mx + L * 0.02)} ${fx(my)} ${fx(L * 0.012)} 0Z`;
  }
  return d;
}

/**
 * Forest: tall pines at night in layers with mist and shafts of pale light
 * between them, a stag standing in a clearing, fireflies, and now and then a
 * pair of eyes in the dark. Seen from between two big old trees.
 */
function forest(r) {
  const { W, H, M, wide } = view();
  const [gx, gy] = wide ? [W * 0.55, H * 0.42] : [W * 0.53, H * 0.47]; // where the light comes through
  let h = el('bg-glow', {
    background: `radial-gradient(ellipse ${fx(M * 0.95)}px ${fx(M * (wide ? 0.62 : 0.86))}px at ${fx(gx)}px ${fx(gy)}px, rgba(186, 246, 212, 0.5), rgba(126, 206, 168, 0.25) 42%, transparent), linear-gradient(#0a1512, #10251d 30%, #1a3a2d 58%, #0f241b 80%, #0a1511)`,
  });
  /**
   * Trees along uneven ground, all one colour: base: how far down the ground
   * is; size: [shortest, tallest]; gap: one tree to the next, about; open: the
   * part of the way across that's left clear, if any.
   */
  const row = (base, size, gap, colour, fat, open = [2, 2]) => {
    let d = '';
    for (let x = -gap * between(r, 0, 0.6); x < W + gap; x += gap * between(r, 0.7, 1.35)) {
      const s = between(r, ...size);
      if (x / W < open[0] || x / W > open[1]) d += pine(r, x, base + M * 0.02, s, fat);
    }
    const pts = [];
    const n = Math.max(5, Math.round(W / (M * 0.2)));
    for (let i = 0; i <= n; i++) pts.push([(W * i) / n, base + M * between(r, -0.025, 0.025)]);
    return `<path d="${d}" style="fill:${colour}"/>${land(pts, W, H, colour)}`;
  };
  /** Mist lying between two rows: soft long patches in one piece, sliding slowly. */
  const mist = (y, tall, a, secs) => {
    /** One patch, w % wide, its middle x % across. */
    const blob = (x, w) =>
      `radial-gradient(closest-side, rgba(182, 240, 212, ${a}), rgba(182, 240, 212, ${fx(a * 0.45)}) 55%, transparent) ${x}% 50% / ${w}% 100% no-repeat`;
    return el('bv-mist', {
      top: `${fx(y - tall / 2)}px`,
      height: `${fx(tall)}px`,
      background: [blob(4, 48), blob(46, 40), blob(98, 52)].join(','),
      '--d': `${secs}s`,
    });
  };
  const ground = wide ? [0.62, 0.68, 0.76] : [0.545, 0.585, 0.64];
  h += screen(row(H * ground[0], [H * 0.12, H * 0.2], M * 0.085, '#43816a', 0.19));
  h += mist(H * ground[0], M * 0.3, 0.3, 38);
  h += screen(
    row(H * ground[1], [H * 0.2, H * 0.32], M * 0.15, '#2a5f4b', 0.18, wide ? [0.47, 0.62] : [0.42, 0.66])
  );
  h += mist(H * ground[1], M * 0.3, 0.24, 46);
  // shafts of light slanting down between the trees, each soft at its sides (three, one inside another)
  const [sw, sh] = [M * 1.1, wide ? M * 0.8 : gy * 1.3];
  let shafts = '';
  for (const [x, w, o] of [
    [30, 7, 0.5],
    [43, 13, 0.8],
    [62, 5, 0.6],
    [71, 10, 0.55],
  ])
    for (const k of [1, 0.72, 0.44]) {
      const [c, foot] = [x + w * 0.27, x + w * 0.35 - 24 + (x - 50) * 0.5]; // its middle, at the top and at the bottom
      shafts += `<path d="M${fx(c - w * 0.27 * k)} 0H${fx(c + w * 0.27 * k)}L${fx(foot + w * 0.65 * k)} 100H${fx(foot - w * 0.65 * k)}Z" style="fill:url(#bv-shaft);fill-opacity:${fx(o * 0.42)}"/>`;
    }
  h += el(
    'bv-shafts',
    {
      left: `${fx(gx - sw * 0.5)}px`,
      top: `${fx(wide ? gy - sh * 0.62 : 0)}px`,
      width: `${fx(sw)}px`,
      height: `${fx(sh)}px`,
    },
    `<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="width:100%;height:100%"><defs>${lin(
      'bv-shaft',
      [
        [0, '#d9ffe9', 0],
        [0.35, '#d9ffe9', 0.34],
        [1, '#d9ffe9', 0],
      ]
    )}</defs>${shafts}</svg>`
  );
  // the nearest row, leaving a clearing, where a stag stands
  h += screen(
    row(H * ground[2], [H * 0.36, H * 0.5], M * 0.2, '#16382c', 0.17, wide ? [0.4, 0.66] : [0.17, 0.84])
  );
  // (on a shorter screen than a phone's further to the right, clear of the bough that hangs in there)
  const [dx, dy, ds] = wide
    ? [W * 0.485, H * 0.775, M * 0.17]
    : [W * (H < M * 1.9 ? 0.46 : 0.27), H * 0.65, M * 0.2];
  layout.forest = { stag: [dx, dy, ds], glow: [gx, gy] };
  const stag = [dx - ds * 0.55, dy - ds * 1.1, ds, ds * 1.117, '0 -14 120 134']; // (its feet at (dx, dy))
  h += sprite('', ...stag, `<g style="fill:#0d231b">${STAG_BODY}</g>`);
  h += sprite('bv-graze', ...stag, `<g style="fill:#0d231b;stroke:#0d231b">${STAG_HEAD}</g>`);
  h += mist(H * (ground[2] + 0.03), M * 0.3, 0.13, 54);
  // a pool in the clearing, with the light in it and the trees upside down
  const [px, py, pw] = wide ? [W * 0.6, H * 0.845, M * 0.34] : [W * 0.58, H * 0.712, M * 0.33];
  const shore = Array.from({ length: 18 }, (_, i) => {
    const [x, y] = go(0, 0, i * 20, pw * between(r, 0.88, 1.08));
    return [px + x, py + y * 0.19];
  });
  const pool = `${lumps([...shore, ...shore.slice(0, 3)])}Z`;
  let ripples = '';
  for (let i = 0; i < 9; i++) {
    const t = between(r, -0.8, 0.8);
    const w = pw * between(r, 0.08, 0.3) * Math.sqrt(1 - t * t);
    ripples += `M${fx(px + pw * between(r, -0.5, 0.5) * (1 - Math.abs(t)) - w / 2)} ${fx(py + pw * 0.15 * t)}h${fx(w)}`;
  }
  let mirrored = '';
  for (let i = 0; i < 7; i++)
    mirrored += pine(r, pw * (-0.92 + i * 0.3 + between(r, -0.08, 0.08)), 0, pw * between(r, 0.5, 1), 0.2);
  let near =
    `<defs>${lin('bv-pool', [
      [0, '#8ccfae'],
      [1, '#2a5f4c'],
    ])}<clipPath id="bv-shore"><path d="${pool}"/></clipPath></defs>` +
    `<path d="${pool}" transform="translate(0 ${fx(-M * 0.008)})" style="fill:#0f2a20"/><path d="${pool}" style="fill:url(#bv-pool)"/>` +
    `<g clip-path="url(#bv-shore)"><path d="${mirrored}" transform="translate(${fx(px)} ${fx(py - pw * 0.17)}) scale(1 -.38)" style="fill:#1d4839;fill-opacity:.55"/></g>` +
    `<path d="${ripples}" style="stroke:#dffbee;stroke-opacity:.5;stroke-width:1.200;stroke-linecap:round"/>`;
  const short = H < M * 1.7; // (there's less room than on a phone)
  /** A path of ferns: n of them along y, from x0 to x1, s tall, but only `low` as tall where on a short screen they'd hide the pool, or the stones and toadstools before it. */
  const ferns = (n, x0, x1, y, s, colour, low) =>
    Array.from({ length: n }, (_, i) => {
      // (one fern)
      const x = x0 + ((x1 - x0) * (i + between(r, 0.2, 0.8))) / n;
      const tall = short && Math.abs(x - W * 0.55) < pw * 1.1 + W * 0.05 ? s * low : s;
      return `<path d="${fern(r, tall * between(r, 0.8, 1.15))}" transform="translate(${fx(x)} ${fx(y + M * between(r, -0.01, 0.02))})" style="fill:${colour}"/>`;
    }).join('');
  const across = Math.max(3, Math.round((W / M) * 3));
  // the forest floor nearer by, with ferns growing behind its edge
  const floor = wide ? 0.9 : 0.79;
  near += ferns(Math.round(across * 1.6), 0, W, H * floor + M * 0.035, M * 0.17, '#1a4334', 0.36);
  near += land(
    Array.from({ length: 6 }, (_, i) => [(W * i) / 5, H * floor + M * 0.03 * Math.sin(i * 1.9)]),
    W,
    H,
    '#0f261d'
  );
  // stones with moss on them, and toadstools
  for (const [x, y, w] of wide
    ? [
        [0.33, 0.915, 0.17],
        [0.72, 0.93, 0.12],
      ]
    : [
        [0.3, 0.845, 0.24],
        [0.7, 0.875, 0.15],
      ])
    near += put(MOSSY_STONE, W * x, H * y, (M * w) / 100);
  for (const [x, y, k, a] of wide
    ? [
        [0.405, 0.925, 0.075, -8],
        [0.425, 0.935, 0.05, 10],
        [0.68, 0.94, 0.06, 6],
      ]
    : [
        [0.44, 0.86, 0.1, -8],
        [0.495, 0.872, 0.066, 10],
        [0.6, 0.885, 0.075, 6],
      ])
    near += `<g transform="translate(${fx(W * x)} ${fx(H * y)}) rotate(${a}) scale(${fx((M * k) / 40)})">${TOADSTOOL}</g>`;
  h += strip(near, py - pw * 0.25);
  // two big old trees, one at each side of the screen, their bark catching the light
  let old = '';
  for (const [x, half, side] of wide
    ? [
        [W * -0.005, M * 0.075, 1],
        [W * 1.005, M * 0.07, -1],
      ]
    : [
        [W * -0.012, M * 0.078, 1],
        [W * 1.014, M * 0.07, -1],
      ]) {
    const edge = [];
    for (let y = -10; y <= H + 10; y += M * 0.045) {
      const t = Math.max(0, (y / H - 0.72) / 0.28); // (it spreads into its roots)
      edge.push([
        x + side * (half * (0.82 + 0.18 * (y / H)) + M * 0.11 * t * t + M * between(r, -0.005, 0.005)),
        y,
      ]);
    }
    const line = edge.map(([a, b]) => `${fx(a)} ${fx(b)}`).join('L');
    old += `<path d="M${fx(x - side * M)} -10L${line}L${fx(x - side * M)} ${fx(H + 10)}Z" style="fill:#07110c"/>`;
    let bark = '';
    for (let i = 0; i < 46; i++) {
      const [a, b] = edge[Math.floor(r() * (edge.length - 3))];
      const back = side * half * between(r, 0.05, 0.62);
      bark += `M${fx(a - back)} ${fx(b)}q${fx(M * between(r, -0.008, 0.008))} ${fx(M * 0.03)} ${fx(M * between(r, -0.004, 0.004))} ${fx(M * between(r, 0.05, 0.1))}`;
    }
    let caught = '';
    for (let k = 1; k < edge.length - 2; k++) {
      if (r() < 0.35) continue;
      const [[a, b], [c, d]] = [edge[k], edge[k + 1]];
      caught += `M${fx(a)} ${fx(b)}L${fx(c)} ${fx(d)}L${fx(c - side * M * 0.012)} ${fx(d - M * 0.004)}L${fx(a - side * M * 0.005)} ${fx(b)}Z`;
    }
    old += `<path d="${bark}" style="stroke:#163226;stroke-width:${fx(M * 0.005)};stroke-linecap:round"/><path d="${caught}" style="fill:#3a7a60;fill-opacity:.6"/>`;
  }
  // a dead branch for the owl to sit on
  const [ox, oy, os] = wide ? [W * 0.925, H * 0.44, M * 0.13] : [W * 0.885, H * 0.552, M * 0.12];
  old += `<path d="M${W + 5} ${fx(oy + M * 0.035)}Q${fx(ox + os * 0.5)} ${fx(oy - M * 0.004)} ${fx(ox - os * 0.75)} ${fx(oy + M * 0.004)}L${fx(ox - os * 1.15)} ${fx(oy - M * 0.03)}L${fx(ox - os * 0.92)} ${fx(oy + M * 0.012)}L${fx(ox - os * 1.2)} ${fx(oy + M * 0.026)}L${fx(ox - os * 0.7)} ${fx(oy + M * 0.02)}Q${fx(ox + os * 0.4)} ${fx(oy + M * 0.02)} ${W + 5} ${fx(oy + M * 0.07)}Z" style="fill:#07110c"/>`;
  h += screen(old);
  h += sprite('', ox - os * 0.375, oy - os * 0.95, os * 0.75, os, '0 0 60 80', OWL);
  h += eyes(ox, oy - os * 0.65, os * 0.42, 'bv-owl', {});
  // boughs hanging in from the top corners
  const green = ['#0c1f17', '#2c6350', '#0a1510'];
  for (const [x, y, k, a, way] of wide
    ? [
        [-0.01, 0.07, 0.5, 8, 1],
        [1.01, 0.02, 0.56, 12, -1],
        [-0.01, 0.4, 0.26, 2, 1],
      ]
    : [
        [-0.03, 0.045, 0.62, 8, 1],
        [1.03, 0.015, 0.7, 14, -1],
        [-0.03, 0.44, 0.34, 0, 1],
      ]) {
    const L = M * k;
    const [back, reach] = [L * 0.12, L * 1.15];
    h += rocker(
      W * x,
      H * y,
      way > 0 ? [back, L * 0.4, reach, L * 0.72] : [reach, L * 0.4, back, L * 0.72],
      `<g transform="scale(${way} 1) rotate(${a})">${pineBough(r, L, green)}</g>`,
      { turn: 1.4, secs: between(r, 5, 7), delay: r() * 8 }
    );
  }
  // the nearest ferns, dark, along the bottom
  h += strip(
    `<path d="M-5 ${fx(H - M * 0.05)}Q${fx(W / 2)} ${fx(H - M * 0.09)} ${W + 5} ${fx(H - M * 0.045)}V${H + 5}H-5Z" style="fill:#08130e"/>` +
      ferns(Math.round(across * 1.4), -M * 0.05, W + M * 0.05, H + 2, M * 0.2, '#0a1912', 0.42),
    H - M * 0.3
  );
  // eyes that open in the dark, look about and are gone: [x, y, size]
  const dark = wide
    ? [
        [0.05, 0.66, 1],
        [0.95, 0.7, 0.9],
        [0.16, 0.93, 1.1],
        [0.85, 0.945, 1],
      ]
    : [
        [0.08, 0.73, 1],
        [0.93, 0.74, 0.9],
        [0.9, 0.93, 1.1],
        [0.12, 0.935, 1],
      ];
  Object.assign(layout.forest, { eyes: dark, floor });
  dark.forEach(([x, y, s], i) => {
    h += eyes(W * x, H * y, M * 0.05 * s, 'bv-eyes', {
      '--d': `${24 + i * 5}s`,
      '--delay': `${-i * 9 - 4}s`,
    });
  });
  // fireflies: a spark in a soft glow
  for (let i = 0; i < 13; i++) {
    const s = M * between(r, 0.03, 0.055);
    h += el('bg-firefly bv-fly', {
      left: `${fx(W * between(r, 0.02, 0.96))}px`,
      top: `${fx(H * between(r, 0.42, 0.95))}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--dx': `${fx(M * between(r, -0.12, 0.12))}px`,
      '--dy': `${fx(-M * between(r, 0.04, 0.16))}px`,
      '--d': `${fx(between(r, 5, 9))}s`,
      '--delay': `${fx(-r() * 9)}s`,
    });
  }
  return h;
}

/** A pair of round eyes at (x, y), `s` from one side to the other. */
const eyes = (x, y, s, cls, vars) =>
  sprite(
    cls,
    x - s / 2,
    y - s * 0.22,
    s,
    s * 0.44,
    '0 0 50 22',
    '<circle cx="11" cy="11" r="10" style="fill:#ffe27a"/><circle cx="39" cy="11" r="10" style="fill:#ffe27a"/><ellipse cx="12.5" cy="11" rx="4" ry="6" style="fill:#0a1511"/><ellipse cx="40.5" cy="11" rx="4" ry="6" style="fill:#0a1511"/><circle cx="9.5" cy="7.5" r="2" style="fill:#fff"/><circle cx="37.5" cy="7.5" r="2" style="fill:#fff"/>',
    vars
  );

/** Win: the whole forest wakes: fireflies swarm up, and eyes open everywhere to watch. */
function forestWin(r, W, H) {
  const M = Math.min(W, H);
  let h = '';
  const { eyes: spots, glow, floor } = { ...layout.forest, eyes: [...layout.forest.eyes] };
  // more eyes, but only where it's dark: among the ferns, and in the trees at the sides
  for (let tries = 0; spots.length < 15 && tries < 400; tries++) {
    const x = between(r, 0.05, 0.95);
    const y = between(r, 0.46, 0.96);
    if (y < floor + 0.02 && Math.abs(x - 0.5) < 0.38) continue;
    if (spots.every(([a, b]) => Math.hypot((a - x) * W, (b - y) * H) > M * 0.13))
      spots.push([x, y, between(r, 0.6, 1.2)]);
  }
  // the light through the trees grows
  const S = M * 1.5;
  h += el('bv-flare bv-greenflare', {
    left: `${fx(glow[0] - S / 2)}px`,
    top: `${fx(glow[1] - S / 2)}px`,
    width: `${fx(S)}px`,
    height: `${fx(S)}px`,
  });
  spots.forEach(([x, y, s], i) => {
    h += eyes(W * x, H * y, M * 0.055 * s, 'bv-eyes-once', {
      '--t': `${fx(0.15 + ((i * 7) % 15) * 0.09)}s`,
      '--d': '2.8s',
    });
  });
  for (let i = 0; i < 9; i++) {
    const bits = [];
    for (let k = 0; k < 9; k++)
      bits.push([
        M * between(r, -0.2, 0.2),
        M * between(r, -0.18, 0.18),
        M * between(r, 0.022, 0.045),
        dot('#fffbd0', '230, 255, 122', 0.7),
      ]);
    h += cluster('bv-gush', W * (0.08 + (i / 8) * 0.84), H * between(r, 0.8, 1.05), bits, {
      '--up': `${fx(-H * between(r, 0.4, 0.8))}px`,
      '--d': `${fx(between(r, 2.2, 3))}s`,
      '--t': `${fx(((i * 4) % 9) * 0.13)}s`,
    });
  }
  return h;
}

// ======================================================================
// Ember
// ======================================================================
/**
 * A lump of coal about (cx, cy), `size` from its middle to its edge: rough flat
 * faces, ash on the ones that look up, firelight on those that look down.
 * body: its colour. Gives the lump cold and the same lump hot (as pictures),
 * and its outline and a crack across it (as path commands).
 */
function coal(r, cx, cy, size, body) {
  const n = 7 + Math.floor(r() * 3);
  const a0 = r() * 360;
  const [long, lean] = [between(r, 1, 1.28), r() * Math.PI]; // most are longer one way than the other
  const outer = [];
  const inner = [];
  /** A point (x, y) from its middle, stretched the way it's longer. */
  const stretch = (x, y) => {
    const along = (x * Math.cos(lean) + y * Math.sin(lean)) * (long - 1);
    return [cx + (x + along * Math.cos(lean)) * 0.94, cy + (y + along * Math.sin(lean)) * 0.8];
  };
  const [ox, oy] = [size * between(r, -0.14, 0.08), size * between(r, -0.24, -0.08)]; // where its top is
  for (let i = 0; i < n; i++) {
    const a = a0 + (i * 360) / n + between(r, -14, 14);
    const q = size * between(r, 0.84, 1.12);
    outer.push([...stretch(...go(0, 0, a, q)), a]);
    const [x, y] = go(0, 0, a, q * between(r, 0.38, 0.72));
    inner.push(stretch(x + ox, y + oy));
  }
  /** A flat face through some points. (Its edge is drawn too, or thin gaps would show between faces.) */
  const face = (pts, c) =>
    `<path d="M${pts.map(([x, y]) => `${fx(x)} ${fx(y)}`).join('L')}Z" style="fill:${c};stroke:${c};stroke-width:.6"/>`;
  let cold = '';
  let hot = '';
  for (let i = 0; i < n; i++) {
    const k = (i + 1) % n;
    const pts = [outer[i], outer[k], inner[k], inner[i]];
    const up = Math.cos(((outer[i][2] + 180 / n) * Math.PI) / 180) + between(r, -0.2, 0.2); // 1 looks up, -1 down
    const u = Math.min(1, Math.abs(up));
    cold += face(pts, up > 0 ? mix(body, '#64544c', u * 0.5) : mix(body, '#b8431a', u * 0.55));
    // (some faces of a glowing lump have a black crust left on them)
    hot += face(
      pts,
      r() < (up > 0 ? 0.4 : 0.12)
        ? mix('#4a1c12', '#7a2914', r())
        : mix('#c8421a', '#ff9f45', between(r, 0, 0.35) + (up < 0 ? u * 0.6 : 0))
    );
  }
  cold += face(inner, mix(body, '#7a675d', 0.22));
  hot += face(inner, mix('#e0531f', '#ff8f3a', r()));
  // specks of ash on its top, small and not so small
  const ash = ['', ''];
  for (let i = 0; i < 11; i++) {
    const [x, y] = go(cx + ox, cy + oy * 0.8, r() * 360, size * 0.44 * Math.sqrt(r()));
    ash[i % 3 ? 0 : 1] += `M${fx(x)} ${fx(y)}h.01`;
  }
  /** The specks, in a colour. */
  const specks = (c, o) =>
    ash
      .map(
        (d, i) =>
          `<path d="${d}" style="stroke:${c};stroke-opacity:${o};stroke-width:${fx(size * (i ? 0.1 : 0.05))};stroke-linecap:round"/>`
      )
      .join('');
  // a crack with fire in it: a crooked line most of the way across, thinning to nothing at both ends
  const turn = between(r, -80, 80);
  const up = [];
  const down = [];
  for (let k = 0; k <= 5; k++) {
    const along = (k / 5) * 2 - 1;
    const [px, py] = go(...go(0, 0, turn, along * size * 0.8), turn + 90, size * between(r, -0.17, 0.17));
    const w = size * 0.06 * (1 - along * along) + 0.2;
    up.push(stretch(...go(px, py, turn + 90, w)));
    down.unshift(stretch(...go(px, py, turn - 90, w)));
  }
  /** Points as part of a closed path. */
  const line = (pts) => `M${pts.map(([x, y]) => `${fx(x)} ${fx(y)}`).join('L')}Z`;
  return {
    cold: cold + specks('#a5958b', 0.34),
    hot: hot + specks('#ffe0b0', 0.42),
    outline: line(outer),
    crack: line([...up, ...down]),
  };
}
/**
 * A log burnt black, lying along y = 0 from x = 0 to L, q thick each way: fire
 * inside it, and over that the char, split into plates. end: which end is cut
 * and glowing (1 the right one, -1 the left); the other one is turned away from
 * us, so it's round. Gives [the fire, the char].
 */
function burntLog(r, L, q, end) {
  const [cut, far] = end > 0 ? [L, 0] : [0, L];
  const turn = `A${fx(q * 0.42)} ${fx(q)} 0 0 1`; // (round the far end, clockwise)
  const shape = `M0 ${fx(-q)}Q${fx(L * 0.3)} ${fx(-q * 1.12)} ${fx(L * 0.55)} ${fx(-q * 0.98)}T${fx(L)} ${fx(-q)}${end > 0 ? '' : turn} ${end > 0 ? 'V' : `${fx(L)} `}${fx(q)}Q${fx(L * 0.7)} ${fx(q * 1.08)} ${fx(L * 0.4)} ${fx(q * 0.96)}T0 ${fx(q)}${end > 0 ? `${turn} 0 ${fx(-q)}` : ''}Z`;
  const fire = `<path d="${shape}" style="fill:url(#bv-log)"/><ellipse cx="${fx(cut)}" cy="0" rx="${fx(q * 0.42)}" ry="${fx(q)}" style="fill:#ff8a34"/>`;
  let char = '';
  // plates: along the log and round it, the ones underneath with wider gaps for the fire to show
  const rows = [-1, -0.52, 0.02, 0.5, 1];
  for (let j = 0; j < 4; j++) {
    const gap = q * (0.035 + 0.035 * j);
    const round = q * (j % 3 ? 0.17 : 0.1); // (how far this row goes on round the far end)
    const first = end > 0 ? -round : q * 0.4;
    let x = end > 0 ? first - q * 0.6 * r() : first;
    const last = end > 0 ? L - q * 0.3 : L + round;
    while (x < last) {
      const w = q * between(r, 0.5, 1.5) * (j ? 1 : 1.3);
      const [x0, x1] = [Math.max(x, first) + gap, Math.min(x + w, last) - gap];
      const lean = q * between(r, -0.1, 0.1);
      if (x1 - x0 > q * 0.12) {
        const y0 = rows[j] * q + gap * (j ? 0.6 : 0.1) + (j ? q * between(r, -0.06, 0.06) : 0);
        const y1 = rows[j + 1] * q - gap * 0.6 + (j < 3 ? q * between(r, -0.06, 0.06) : 0);
        const c = mix(['#4a3c36', '#2c211d', '#1f1613', '#1a1210'][j], '#6b5a52', r() * (j ? 0.12 : 0.35));
        char += `<path d="M${fx(x0 + lean)} ${fx(y0)}L${fx((x0 + x1) / 2)} ${fx(y0 - q * between(r, 0, 0.05))}L${fx(x1 + lean)} ${fx(y0 + q * between(r, -0.02, 0.05))}L${fx(x1 - lean)} ${fx(y1)}L${fx(x0 - lean)} ${fx(y1 + q * between(r, -0.05, 0.03))}Z" style="fill:${c};stroke:${c};stroke-width:${fx(q * 0.05)};stroke-linejoin:round"/>`;
      }
      x += w;
    }
  }
  // the char that goes on round the far end
  char += `<path d="M${fx(far)} ${fx(-end * -q)}${turn} ${fx(far)} ${fx(-end * q)}A${fx(q * 0.16)} ${fx(q)} 0 0 0 ${fx(far)} ${fx(-end * -q)}Z" style="fill:#2a1f1b;stroke:#2a1f1b;stroke-width:${fx(q * 0.05)};stroke-linejoin:round"/>`;
  // the cut end: rings of char with fire between them
  for (const [k, w] of [
    [0.9, 0.16],
    [0.62, 0.12],
    [0.34, 0.12],
  ])
    char += `<ellipse cx="${fx(cut)}" cy="0" rx="${fx(q * 0.42 * k)}" ry="${fx(q * k)}" style="fill:none;stroke:#2c1a13;stroke-width:${fx(q * w)}"/>`;
  return [fire, char];
}
// Flames in a 60 x 60 box, standing on its bottom edge: each with several tongues.
const FIRES = [
  'M31 1C32 12 41 18 40.500 29C44 25 44.500 19 43 13C50 20 55 31 54 41C53 53 43 60 30 60C17 60 7 53 6 41C5.500 32 10 26 13 19C13.500 25 15 29 19 31C18 20 29 13 31 1Z',
  'M22 3C21 14 31 20 32 32C36 28 37 22 35 15C44 21 50 30 51 40C52 52 43 60 30 60C17 60 9 52 9 41C9 34 11 30 9 24C13 26 15 29 17 32C14 21 18 12 22 3Z',
  'M36 0C33 11 24 17 23 29C20 26 19 21 20 16C12 23 7 32 7 42C7 53 17 60 30 60C43 60 53 53 53 41C53 32 48 27 46 20C45 25 43 28 40 30C42 19 39 10 36 0Z',
];
const FIRE_COLOURS = ['#e8481a', '#ff7f27', '#ffbe4d', '#fff0b8'];
/** A flame of a wood fire out of doors: four of the same shape, one inside another, from the outside in. i: which of FIRES. */
export const fireOf = (i, colours = FIRE_COLOURS) =>
  [
    [1, 1, 0.72],
    [0.74, 0.76, 0.85],
    [0.5, 0.54, 0.95],
    [0.27, 0.3, 1],
  ]
    .map(
      ([x, y, o], k) =>
        `<path d="${FIRES[i % 3]}" transform="translate(${fx(30 - 30 * x)} ${fx(60 - 60 * y)}) scale(${x} ${y})" style="fill:${colours[k]};fill-opacity:${o}"/>`
    )
    .join('');
// The paints of a hearth's flames, from the outside in: they fade out at the foot, where they come out of the wood.
const HEARTH_PAINTS = `<svg width="0" height="0"><defs>${[
  ['#c9300c', '#ff5f17', '#ff6f1e'],
  ['#ff6a1a', '#ff9a30', '#ffa63c'],
  ['#ffb63f', '#ffe08a', '#fff1bd'],
]
  .map((c, i) =>
    lin(`bv-fire${i}`, [
      [0, c[0], 0.8],
      [0.42, c[1], 0.92],
      [0.64, c[2], 0.9],
      [0.97, c[2], 0],
    ])
  )
  .join('')}</defs></svg>`;
/**
 * Tongues of fire in one shape, standing on y: `list` holds [the middle of its foot, how wide it is
 * there, how tall, how far its tip leans to one side, and how far below y it stands, if it does] for
 * each. Part of a path. k: how wide and how tall they are, of that: smaller for the hotter fire inside them.
 */
const tongues = (list, y, [kw, kh] = [1, 1]) =>
  list
    .map(([x, w0, tall0, lean0, down = 0]) => {
      // (one tongue: up its left side to the tip, and down the right)
      const [w, tall, lean] = [w0 * kw, tall0 * kh, lean0 * kh];
      /** A point `a` px to the side of its foot, `b` of the way up. */
      const p = (a, b) => `${fx(x + a)} ${fx(y + down - tall * b)}`;
      return `M${p(-w * 0.44, 0)}C${p(-w * 0.62, 0.24)} ${p(-w * 0.34 + lean * 0.05, 0.4)} ${p(-w * 0.2 + lean * 0.3, 0.58)}C${p(-w * 0.1 + lean * 0.5, 0.74)} ${p(lean * 0.72, 0.84)} ${p(lean, 1)}C${p(w * 0.1 + lean * 1.12, 0.84)} ${p(w * 0.34 + lean * 0.7, 0.7)} ${p(w * 0.27 + lean * 0.4, 0.52)}C${p(w * 0.28 + lean * 0.2, 0.38)} ${p(w * 0.64, 0.26)} ${p(w * 0.44, 0)}Z`;
    })
    .join('');
/** Those tongues as they're seen: three fires, one inside another. from, to: which of the three. */
const fireInside = (list, y, from = 0, to = 3) =>
  [
    [1, 1],
    [0.68, 0.7],
    [0.38, 0.42],
  ]
    .map(([kw, kh], i) => {
      // (the inner ones burn a little way off the wood)
      const up = i * 0.035 * Math.max(...list.map(([, , tall]) => tall));
      return `<path d="${tongues(list, y - up, [kw, kh])}" style="fill:url(#bv-fire${i})"/>`;
    })
    .slice(from, to)
    .join('');
// Small flames in a 60 x 60 box, a few tongues each.
const LICKS = [
  [
    [19, 22, 36, -5],
    [32, 27, 58, 5],
    [46, 19, 28, 4],
  ],
  [
    [15, 19, 27, -4],
    [28, 28, 48, -7],
    [43, 25, 59, 4],
  ],
  [
    [17, 24, 57, 5],
    [33, 25, 38, -4],
    [46, 21, 47, 5],
  ],
];
/**
 * The fire that burns behind a log, always there: `w` px wide about x, its tallest tongues `tall` high,
 * and its foot at y, following the log (`turn`: how many degrees that slopes down to the right). It's in
 * two parts that flicker by themselves, the hot heart in front.
 */
function hearthFire(r, x, y, w, tall, turn = 0) {
  const slope = Math.tan((turn * Math.PI) / 180);
  const n = Math.max(3, Math.round(w / (tall * 0.42)));
  const list = Array.from({ length: n }, (_, i) => {
    // (one tongue: taller in the middle, and every other one shorter)
    const t = (i + 0.5) / n;
    const high = tall * (0.5 + 0.5 * Math.sin(Math.PI * t)) * (i % 2 ? 0.74 : 1) * between(r, 0.88, 1.08);
    // (they lean in to the middle, where the draught is)
    return [
      w * t,
      (w / n) * 1.9,
      high,
      w * (0.5 - t) * 0.16 + tall * between(r, -0.07, 0.07),
      w * (t - 0.5) * slope,
    ];
  });
  /** One part of it, flickering once in `secs` seconds. */
  const part = (secs, delay, inner) =>
    el(
      'bg-shape',
      {
        left: `${fx(x - w / 2)}px`,
        top: `${fx(y - tall * 1.1)}px`,
        width: `${fx(w)}px`,
        height: `${fx(tall * 1.1)}px`,
      },
      `<div class="bw-flame" style="--d:${fx(secs)}s;--delay:${delay}s"><svg viewBox="0 0 ${fx(w)} ${fx(tall * 1.1)}">${inner}</svg></div>`
    );
  return (
    part(between(r, 1.9, 2.4), 0, fireInside(list, tall * 1.1, 0, 2)) +
    part(between(r, 1.2, 1.6), -0.5, fireInside(list, tall * 1.1, 2, 3))
  );
}
/**
 * A small flame standing at (x, y), `w` wide and `tall` high, that grows and sinks back as it flickers.
 * i: which of LICKS it is; cls, vars: the class that makes it come and go, and its times.
 */
const lick = (i, x, y, w, tall, cls, vars) =>
  el(
    cls,
    {
      left: `${fx(x - w / 2)}px`,
      top: `${fx(y - tall)}px`,
      width: `${fx(w)}px`,
      height: `${fx(tall)}px`,
      ...vars,
    },
    `<div class="bw-flame" style="--d:${vars['--f']}"><svg viewBox="0 0 60 60" preserveAspectRatio="none">${fireInside(LICKS[i % 3], 60)}</svg></div>`
  );

/**
 * Ember: the heart of a fireplace, close up: a bed of coals brightening and
 * dimming as if it breathed, two logs burnt black with fire in their cracks and
 * flames all along behind them, small ones that come and go, sparks and ash
 * drifting up, and the light of it all on the bricks behind.
 */
function ember(r) {
  const { W, H, M, wide } = view();
  /** Where the bed of coals begins at x: it's higher at the sides of the screen. */
  const edge = (x) =>
    H *
    (wide
      ? 0.78 - 0.13 * Math.abs(x / W - 0.46) ** 1.3 * 2
      : 0.655 - 0.1 * (Math.abs(x / W - 0.5) * 2) ** 1.6);
  const top = Math.min(edge(0), edge(W));
  const deep = Math.max(edge(W * 0.46), edge(W * 0.5)); // (and how low that is in the middle)
  const pct = fx((top / H) * 100);
  // the bricks at the back, in four shades of soot, and the light on their lower edges
  const bh = M * 0.062;
  const bw = bh * 2.3;
  const shades = ['', '', '', ''];
  let lit = '';
  for (let j = 0, y = -bh * 0.4; y < deep + M * 0.03; j++, y += bh)
    for (let x = j % 2 ? -bw / 2 : 0; x < W; x += bw) {
      const g = bh * 0.07;
      shades[Math.floor(r() * 4)] +=
        `M${fx(x + g)} ${fx(y + g)}h${fx(bw - g * 2)}v${fx(bh - g * 2)}h${fx(g * 2 - bw)}Z`;
      if (r() < 0.8)
        lit += `M${fx(x + bw * between(r, 0.08, 0.3))} ${fx(y + bh - g * 1.6)}H${fx(x + bw * between(r, 0.7, 0.92))}`;
    }
  let h = el('bg-glow', {
    background: `linear-gradient(#0d0907, #150d0a ${fx(pct * 0.5)}%, #3a1a10 ${fx(pct * 0.9)}%, #7a2d14 ${fx(pct + 4)}%, #a83f17 ${fx(pct + 14)}%, #7a2a10)`,
  });
  h += screen(
    shades
      .map((d, i) => `<path d="${d}" style="fill:${['#2b1a14', '#33201a', '#241510', '#3a241b'][i]}"/>`)
      .join('') + `<path d="${lit}" style="stroke:#b8542a;stroke-opacity:.5;stroke-width:${fx(bh * 0.05)}"/>`
  );
  h += el('bg-glow', {
    background: `linear-gradient(rgba(10, 7, 6, 0.95), rgba(14, 9, 7, 0.86) ${fx(pct * 0.45)}%, rgba(26, 12, 8, 0.45) ${fx(pct * 0.86)}%, rgba(120, 44, 18, 0.12) ${fx(pct + 2)}%, transparent ${fx(pct + 8)}%)`,
  });
  // the heat over them
  h += el('bv-heat', {
    left: '-15%',
    right: '-15%',
    top: `${fx(top - M * 0.4)}px`,
    height: `${fx(M * 0.95)}px`,
  });
  // white-hot places under the coals, each brightening in its own time
  for (const [x, y, s, secs, delay] of [
    [0.1, 0.4, 0.5, 5.5, 0],
    [0.42, 0.62, 0.56, 7, 3],
    [0.68, 0.45, 0.5, 6, 1.5],
    [0.94, 0.5, 0.54, 6.6, 4.4],
  ]) {
    const w = Math.max(M, W * 0.5) * s;
    h += el('bv-hot', {
      left: `${fx(W * x - w / 2)}px`,
      top: `${fx(top + (H - top) * y - w * 0.36)}px`,
      width: `${fx(w)}px`,
      height: `${fx(w * 0.72)}px`,
      '--d': `${secs}s`,
      '--delay': `${-delay}s`,
    });
  }
  // the coals: rows of lumps, bigger toward the front, with gaps the heat shows through
  const behind = ['', '', '']; // the rows behind the logs: cold, and the hot ones in two groups
  const before = ['', '', '']; // and in front of them
  const all = []; // every lump's outline, for the win
  const rows = wide ? 5 : 8;
  for (let j = 0; j < rows; j++) {
    const t = j / (rows - 1);
    const size = M * (0.055 + t * 0.068);
    const body = mix('#38241d', '#17100d', t);
    const lot = t < 0.3 ? behind : before;
    for (let x = -size * between(r, 0, 1); x < W + size; x += size * between(r, 1.5, 1.86)) {
      const y0 = edge(x);
      const y = y0 + (H - y0) * (0.05 + t * 0.97) + size * between(r, -0.28, 0.28);
      const lump = coal(r, x, y, size, body);
      // (its lit underside shows as a rim)
      lot[0] += `<path d="${lump.outline}" transform="translate(0 ${fx(size * 0.09)})" style="fill:#ff9340"/>${lump.cold}`;
      // some glow through and through, and more have fire in their cracks
      const kind = r();
      const g = r() < 0.5 ? 1 : 2;
      if (kind < 0.25) lot[g] += lump.hot;
      else if (kind < 0.72)
        lot[g] +=
          `<path d="${lump.crack}" style="fill:#ffb35c;stroke:#ff6a2a;stroke-opacity:.5;stroke-width:${fx(size * 0.07)};stroke-linejoin:round"/>`;
      all.push(lump.outline);
    }
  }
  const from = top - M * 0.1; // (nothing of the coals is higher than this)
  /** One of the two groups of hot lumps, breathing. */
  const breathing = (g, inner) =>
    el('bv-breathe', { inset: '0', '--d': g ? '6.5s' : '5s', '--delay': `${g * -3}s` }, strip(inner, from));
  h += strip(behind[0], from) + breathing(0, behind[1] + behind[2]);
  // the logs, one each side: [x and y of the end that's off the screen or behind, turn, length, thickness, which end is cut]
  const logs = wide
    ? [
        [W * 0.04, edge(W * 0.04) + M * 0.005, 9, M * 0.62, M * 0.052, 1],
        [W * 0.6, edge(W * 0.6) - M * 0.02, -5, M * 0.6, M * 0.055, -1],
      ]
    : [
        [-M * 0.08, edge(0) + M * 0.03, 13, M * 0.56, M * 0.052, 1],
        [M * 0.56, edge(M * 0.56) - M * 0.005, -11, M * 0.54, M * 0.055, -1],
      ];
  let fire = '';
  let char = `<defs>${lin('bv-log', [
    [0, '#c8441a'],
    [0.45, '#ff8a34'],
    [1, '#ffd27a'],
  ])}</defs>`;
  for (const [x, y, a, L, q, end] of logs) {
    const at = `transform="translate(${fx(x)} ${fx(y)}) rotate(${a})"`;
    const [f, c] = burntLog(r, L, q, end);
    fire += `<g ${at}>${f}</g>`;
    char += `<g ${at}>${c}</g>`;
  }
  // the fire: behind both logs, and lower between them
  h += HEARTH_PAINTS;
  for (const [[x, y, a, L], t, w, tall] of [
    [logs[0], wide ? 0.55 : 0.6, 0.48, 0.3],
    [logs[1], 0.48, 0.48, 0.33],
  ])
    h += hearthFire(r, ...go(x, y, a + 90, L * t), M * w, M * tall, a);
  {
    const x = wide ? W * 0.49 : M * 0.54;
    h += hearthFire(r, x, edge(x) + M * 0.03, M * 0.26, M * 0.19);
  }
  h += strip(fire, from - M * 0.06) + strip(char + before[0], from - M * 0.06);
  h += `<div class="bg-full bv-embers"></div>`; // (where the win makes them all glow)
  h += breathing(0, before[1]) + breathing(1, before[2]);
  // (for the win: where the coals begin at 41 places across. Numbers only: the Gallery keeps them on the page)
  layout.ember = { top, all, line: Array.from({ length: 41 }, (_, i) => Math.round(edge((W * i) / 40))) };
  // small flames that come and go among the coals
  for (let i = 0; i < 6; i++) {
    const x = W * ((i * 0.618 + 0.09) % 1);
    const tall = M * between(r, 0.09, 0.15);
    h += lick(i, x, edge(x) + M * between(r, 0.09, 0.18), tall * between(r, 0.75, 1), tall, 'bv-lick', {
      '--f': `${fx(between(r, 0.9, 1.5))}s`,
      '--d': `${fx(between(r, 5, 9))}s`,
      '--delay': `${fx(-r() * 9)}s`,
    });
  }
  // sparks, and flakes of ash: 24, drifting up two at a time (each thing that moves by itself is work)
  for (let i = 0; i < 12; i++) {
    const x = r();
    const far = M * between(r, 0.05, 0.2); // (how far apart the two are)
    let two = '';
    for (let k = 0; k < 2; k++) {
      const ash = i % 2 && k;
      const s = M * (ash ? between(r, 0.007, 0.014) : between(r, 0.007, 0.017));
      two += el('bv-spark', {
        left: `${fx(k ? far * 0.6 : 0)}px`,
        top: `${fx(k ? -far : 0)}px`,
        width: `${fx(s)}px`,
        height: `${fx(ash ? s * 0.5 : s)}px`,
        'border-radius': ash ? '40% 60%' : '50%',
        background: ash
          ? '#8d7f77'
          : dot('#fff0c0', pick(r, ['255, 138, 60', '255, 122, 69', '255, 180, 92']), 0.9),
      });
    }
    h += el(
      'bg-shape bg-rise',
      {
        left: `${fx(x * 100)}%`,
        top: `${fx(edge(x * W) + M * between(r, 0, 0.3))}px`,
        '--sway': `${fx(between(r, -10, 10))}vmin`,
        '--rs': fx(r()),
        '--d': `${fx(between(r, 9, 19))}s`,
        '--delay': `${fx(-r() * 19)}s`,
      },
      two
    );
  }
  return h;
}

/** Win: someone blows on the coals: they flare white-hot, flames leap up, and showers of sparks go with them. */
function emberWin(r, W, H) {
  const M = Math.min(W, H);
  const { top, all, line } = layout.ember;
  const glow = el(
    'bv-blow',
    { inset: '0' },
    strip(
      // (every lump lit from underneath, far more than before)
      `<defs>${lin('bv-flush', [
        [0, '#ff2f08', 0.42],
        [0.5, '#ff4a0c', 0.8],
        [1, '#ff9a28', 1],
      ])}</defs>${all.map((d) => `<path d="${d}" style="fill:url(#bv-flush)"/>`).join('')}`,
      top - M * 0.1
    )
  );
  let h = '';
  for (let i = 0; i < 9; i++) {
    const x = W * (0.02 + (((i * 5) % 9) / 8) * 0.96);
    const tall = M * between(r, 0.4, 0.8);
    h += lick(
      i,
      x,
      line[Math.round((x / W) * 40)] + M * between(r, 0.06, 0.16),
      tall * between(r, 0.55, 0.75),
      tall,
      'bv-surge',
      {
        '--f': `${fx(between(r, 0.6, 0.9))}s`,
        '--t': `${fx(0.1 + i * 0.09)}s`,
      }
    );
  }
  for (let i = 0; i < 8; i++) {
    const bits = [];
    for (let k = 0; k < 18; k++)
      bits.push([
        M * between(r, -0.16, 0.16),
        M * between(r, -0.26, 0.26),
        M * between(r, 0.009, 0.024),
        dot('#fff1c0', r() < 0.5 ? '255, 138, 60' : '255, 190, 90', 0.9),
      ]);
    h += cluster('bv-gush', W * (0.04 + (i / 7) * 0.92), top + (H - top) * between(r, 0.2, 0.7), bits, {
      '--up': `${fx(-H * between(r, 0.45, 0.95))}px`,
      '--d': `${fx(between(r, 1.7, 2.6))}s`,
      '--t': `${fx(0.1 + ((i * 5) % 8) * 0.17)}s`,
    });
  }
  return [glow, h];
}

// ======================================================================
// Deep Sea
// ======================================================================
// What glows down there: teal, pink, violet and blue, light and full strength.
const GLOW = {
  teal: ['#a8fff4', '#1fd1c1'],
  pink: ['#ffd9ec', '#ff8fc7'],
  violet: ['#ddd4ff', '#8f7bff'],
  blue: ['#cfeaff', '#4aa8ff'],
};

/** Soft round lights in each of GLOW's colours, as gradients to fill a circle with: url(#bv-g-teal) and so on. */
const GLOW_FILLS = Object.entries(GLOW)
  .map(
    ([name, [light, full]]) =>
      `<radialGradient id="bv-g-${name}"><stop offset="0" stop-color="#fff"/><stop offset=".16" stop-color="${light}"/><stop offset=".34" stop-color="${full}" stop-opacity=".5"/><stop offset="1" stop-color="${full}" stop-opacity="0"/></radialGradient>`
  )
  .join('');

/** '#rrggbb' as 'r, g, b', for rgba(). */
const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)).join(', ');

/**
 * A jellyfish hanging about (0, 0), its bell 20 wide: a soft light round it, a
 * see-through bell with its insides showing, frilly arms and long trailing
 * threads. It fits a box from (-22, -20) to (22, 52).
 */
function jelly(r, [light, full], id) {
  let threads = '';
  for (let i = 0; i < 9; i++) {
    const x = -8.4 + (i * 16.8) / 8;
    const L = between(r, 20, 44);
    const w = between(r, 1.2, 2.6) * (i % 2 ? 1 : -1);
    threads += `M${fx(x)} ${fx(1.5 - Math.abs(x) * 0.06)}q${fx(w)} ${fx(L * 0.17)} 0 ${fx(L * 0.34)}t0 ${fx(L * 0.33)}t0 ${fx(L * 0.33)}`;
  }
  let arms = '';
  for (const [x, L] of [
    [-3.4, 17],
    [-0.4, 23],
    [3, 19],
  ]) {
    // a ribbon with a frilled edge down each side
    let down = '';
    let up = '';
    const n = 6;
    for (let k = 0; k < n; k++) {
      const s = 1 - k / n;
      down += `q${fx(2.3 * s)} ${fx(L / n / 2)} ${fx(-0.3 * s + (k % 2 ? 0.7 : -0.6))} ${fx(L / n)}`;
      up = `q${fx(-2.3 * s)} ${fx(-L / n / 2)} ${fx(0.3 * s - (k % 2 ? 0.7 : -0.6))} ${fx(-L / n)}${up}`;
    }
    arms += `M${fx(x)} 0${down}${up}Z`;
  }
  // the bell's edge: seven scallops
  let rim = '';
  for (let i = 0; i < 7; i++) rim += `q${fx(-10 / 7)} 1.9 ${fx(-20 / 7)} 0`;
  const bell = 'M-10 1C-11-15 11-15 10 1';
  return (
    `<defs><radialGradient id="${id}" cx=".5" cy=".3" r=".75"><stop offset="0" stop-color="${light}" stop-opacity=".85"/><stop offset=".45" stop-color="${full}" stop-opacity=".5"/><stop offset="1" stop-color="${full}" stop-opacity=".28"/></radialGradient>` +
    `<radialGradient id="${id}g"><stop offset="0" stop-color="${full}" stop-opacity=".42"/><stop offset=".5" stop-color="${full}" stop-opacity=".13"/><stop offset="1" stop-color="${full}" stop-opacity="0"/></radialGradient></defs>` +
    `<circle cy="-2" r="20" style="fill:url(#${id}g)"/>` +
    `<path d="${threads}" style="fill:none;stroke:${full};stroke-opacity:.6;stroke-width:.5;stroke-linecap:round"/>` +
    `<path d="${arms}" style="fill:${light};fill-opacity:.42"/>` +
    `<path d="${bell}${rim}Z" style="fill:url(#${id});stroke:${light};stroke-opacity:.85;stroke-width:.5;stroke-linejoin:round"/>` +
    // four rings inside, and ribs down the bell
    `<path d="M-4.6-5.4a2.1 1.5 0 1 0 4.2 0a2.1 1.5 0 1 0-4.2 0M.4-5.4a2.1 1.5 0 1 0 4.2 0a2.1 1.5 0 1 0-4.2 0M-2.1-3a2.1 1.5 0 1 0 4.2 0a2.1 1.5 0 1 0-4.2 0M-2.1-7.8a2.1 1.5 0 1 0 4.2 0a2.1 1.5 0 1 0-4.2 0" style="fill:${light};fill-opacity:.25;stroke:${light};stroke-opacity:.8;stroke-width:.45"/>` +
    `<path d="M-6.4 1.6C-7.4-4-5.4-8.6-2.6-10.4M6.4 1.6C7.4-4 5.4-8.6 2.6-10.4" style="fill:none;stroke:${light};stroke-opacity:.35;stroke-width:.4"/>` +
    `<path d="M-6.8-6.4C-5.4-9.2-2.8-10.5-.4-10.6" style="fill:none;stroke:#fff;stroke-opacity:.75;stroke-width:.8;stroke-linecap:round"/>`
  );
}

/**
 * A whale swimming to the right, about 116 long, its middle at (0, 0).
 * lights: null for one far off (hardly lighter than the water), or the names
 * (in GLOW) of the colours of the spots of light along its side.
 */
function whale(colour, lights = null) {
  const body =
    'M-46 .5C-32-7-14-15 14-15C36-15 51-8 52 1C52.5 8 43 14 26 15.5C2 17-22 11-34 5.5C-39 3.6-43 2.6-46 2.5Z';
  let h =
    // flukes, a fin on its back, the far flipper
    `<path d="M-44 1.4C-50-1.5-54-8-62-10.5C-61.5-5-58-1-53.5 1.6C-58 4-61 8-61 13C-54 11.5-49 6-44 2Z" style="fill:${colour}"/>` +
    `<path d="M-17-12.6C-20-16-24-17.4-28-17C-26.4-14-26-11.5-26.6-9.6Z" style="fill:${colour}"/>` +
    `<path d="${body}" style="fill:${colour}"/>`;
  if (!lights) {
    // (its belly, grooves, mouth, eye and near flipper can just be made out)
    const pale = mix(colour, '#2f7d92', 0.3);
    return (
      h +
      `<path d="M51.8 3C49 9.4 41 14.6 26 15.5C2 17-22 11-34 5.5C-12 9.5 14 9.6 28 6.6C38 4.6 46 3 51.8 3Z" style="fill:${pale}"/>` +
      `<path d="M44 5.6C36 10 24 12 10 12.4M48 5.6C41 11 32 13.8 20 14.4M37 5.6C28 8.8 16 10.2 2 10.2M51.8 2.6C44 3.2 38 5 30 5.4" style="fill:none;stroke:${colour};stroke-width:.7;stroke-linecap:round"/>` +
      `<circle cx="27" cy="2.4" r="1" style="fill:#06202c"/><path d="M-38-1C-16-13 24-15 46-6" style="fill:none;stroke:${pale};stroke-opacity:.7;stroke-width:.8;stroke-linecap:round"/>` +
      `<path d="M20 11C17 20 10 27 1 30C1 23 6 14 11 10Z" style="fill:${mix(colour, '#2f7d92', 0.14)}"/>`
    );
  }
  // its paler belly with grooves, its mouth and eye, and the near flipper
  h +=
    `<path d="M51.8 3C49 9.4 41 14.6 26 15.5C2 17-22 11-34 5.5C-12 9.5 14 9.6 28 6.6C38 4.6 46 3 51.8 3Z" style="fill:#1d5566"/>` +
    `<path d="M44 5.6C36 10 24 12 10 12.4M48 5.6C41 11 32 13.8 20 14.4M37 5.6C28 8.8 16 10.2 2 10.2" style="fill:none;stroke:#0f3645;stroke-width:.7;stroke-linecap:round"/>` +
    `<path d="M51.8 2.6C44 3.2 38 5 30 5.4" style="fill:none;stroke:#07212d;stroke-width:.8;stroke-linecap:round"/>` +
    `<circle cx="27" cy="2.4" r="1.15" style="fill:#07212d"/><circle cx="27.3" cy="2.1" r=".4" style="fill:#e0f5fa"/>` +
    `<path d="M18 9C17 18 10 27 0 31C-1 23 5 14 9 8.6Z" style="fill:#13404f"/>`;
  // rows of light: along its back, its side and its flipper
  /**
   * One spot of light about (x, y), in the colour c (a name in GLOW): R in
   * radius, with a faint glow round it.
   */
  const spot = (x, y, R, c) =>
    `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(R * 3.2)}" style="fill:url(#bv-g-${c})"/>`;
  for (let i = 0; i < 15; i++) {
    const t = i / 14;
    h += spot(
      -38 + t * 78,
      -1 - Math.sin(Math.PI * (t * 0.86 + 0.1)) * 9.6,
      0.7 + Math.sin(Math.PI * t) * 0.5,
      lights[i % lights.length]
    );
  }
  for (let i = 0; i < 9; i++)
    h += spot(-28 + i * 5.6, 3.4 - Math.sin((Math.PI * i) / 8) * 4, 0.6, lights[(i + 1) % lights.length]);
  for (let i = 0; i < 4; i++) h += spot(12.5 - i * 3.4, 14 + i * 4.2, 0.55, lights[0]);
  return h;
}

/**
 * An anglerfish facing right, about 40 long, its middle at (0, 0), without the
 * light of its lure (which is at (21, -14)).
 */
const ANGLER =
  // the tail, the back fin, the stalk of its lure
  '<path d="M-13 1C-17-4-21-8-25-8.6C-23.4-5-23-2-23.4 1C-23 4-23.6 7-25 10.4C-21 9.4-17 6-13 2Z" style="fill:#174554;stroke:#2b6b78;stroke-width:.4"/>' +
  '<path d="M-9-7C-10-11-13-14-16-15C-15-12-15.4-9-14-5Z" style="fill:#174554;stroke:#2b6b78;stroke-width:.4"/>' +
  '<path d="M4-10.6C5-19 13-24 18.6-20C20.6-18.4 21-16.6 21-15" style="fill:none;stroke:#3d8390;stroke-width:.8;stroke-linecap:round"/>' +
  // the inside of its mouth, then the body with the great jaws
  '<path d="M5 0L18-4L19 9L8 8Z" style="fill:#02090d"/>' +
  '<path d="M18.6-4.6C15-9.6 9-12.4 2-12C-7-11.4-14-6-15 .6C-15.6 6 -11 11.6-3 13.4C5 15 14 14 19.6 8.4C15.6 8.6 11 7.6 8.4 5.4C6.6 3.8 6 1.6 7 .4C10-.4 15.4-1.6 18.6-4.6Z" style="fill:#0f3443;stroke:#2b6b78;stroke-width:.5;stroke-linejoin:round"/>' +
  '<path d="M19.6 8.4C14 14 5 15-3 13.4C-8 12.2-12 9.6-13.8 6.4C-8 10.4 4 12 12 9.4Z" style="fill:#0a2734"/>' +
  // teeth: long ones, from both jaws
  '<path d="M17.6-3.8L16.9 1L15.7-2.6L14.6 2.6L13.2-1.6L12.2 2L11-.8L10 1.6L9-.2ZM18.4 8.5L18.2 3L16.6 8.3L15.4 2.4L14 7.8L12.9 3.4L11.6 7.1L10.6 4L9.8 6.2Z" style="fill:#dff3ee"/>' +
  // its small eye, the near fin, and spots
  '<circle cx="8.6" cy="-6.2" r="1.9" style="fill:#d9fbf4"/><circle cx="9.2" cy="-6.2" r=".95" style="fill:#02090d"/>' +
  '<path d="M-3 3C-6 3-10 5-11.6 8.4C-8 9-4 8.6-1 6.4Z" style="fill:#1d5464;stroke:#357c89;stroke-width:.4"/>' +
  '<path d="M-6-5h.01M-2-7.6h.01M-9-1h.01M-1.4-2.6h.01M-5.4-.6h.01M2.4-6h.01" style="stroke:#3f8c97;stroke-width:1.1;stroke-linecap:round"/>';

/** A small research submarine facing left, about 38 long, its middle at (0, 0); its lamp is at (-12, 9.4). */
const SUBMARINE =
  // propeller and its ring, the tail fins
  '<path d="M17-1.4h4v2.8h-4Z" style="fill:#7a5a2a"/><rect x="20" y="-6" width="3.4" height="12" rx="1.5" style="fill:#c98a34"/><path d="M12-7L19-11.6V-5ZM12 7L19 11.6V5Z" style="fill:#b97b2c"/>' +
  // skids
  '<path d="M-9 13.4H13M-6 8V13.4M9 8V13.4" style="fill:none;stroke:#7a5a2a;stroke-width:1.5;stroke-linecap:round"/>' +
  // the hatch, with a lamp on it
  '<path d="M-1-9V-13.4H8V-9Z" style="fill:#c98a34"/><rect x="-2.2" y="-14.8" width="11.4" height="2.2" rx="1.1" style="fill:#e9b04c"/>' +
  // the hull, its shaded underside, a band and rivets
  '<path d="M-6-9.4H10C16-9.4 19-5 19 0S16 9.4 10 9.4H-6Z" style="fill:#e9ac45"/>' +
  '<path d="M-6 3H18.6C17.6 7 14.6 9.4 10 9.4H-6Z" style="fill:#c07f2c"/>' +
  '<path d="M4-9.4H7.4V9.4H4Z" style="fill:#fff3d6;fill-opacity:.75"/>' +
  '<path d="M-1-7.4h.01M-1 7.4h.01M10.6-7h.01M10.6 7h.01M15.6-4h.01M15.6 4h.01" style="stroke:#7a5a2a;stroke-width:1;stroke-linecap:round"/>' +
  // the glass dome, warm inside, a cat at the controls
  '<circle cx="-7" r="9.6" style="fill:#0d3a48"/><circle cx="-7" cy="1" r="8.2" style="fill:#ffd98a;fill-opacity:.55"/>' +
  '<g transform="translate(-.3 .7) scale(.95)"><path d="M-11 8.6C-11 4.4-9.2 2.4-6.6 2.2S-2 4.4-2 8.6ZM-10.9-.4L-11.3-6.6L-8.6-4.5Q-6.8-5-5-4.5L-2.3-6.6L-2.7-.4C-2.7 2.2-4.6 3.4-6.8 3.4S-10.9 2.2-10.9-.4Z" style="fill:#0d3a48"/>' +
  '<path d="M-10.4 .9L-12.8 .3M-10.3 1.8L-12.6 2.2M-3.2 .9L-.8 .3M-3.3 1.8L-1 2.2" style="fill:none;stroke:#0d3a48;stroke-width:.35;stroke-linecap:round"/>' +
  '<ellipse cx="-8.6" cy="-.5" rx=".62" ry=".75" style="fill:#ffe9a0"/><ellipse cx="-5" cy="-.5" rx=".62" ry=".75" style="fill:#ffe9a0"/></g>' +
  '<circle cx="-7" r="9.6" style="fill:#aef3ff;fill-opacity:.14;stroke:#d8a13e;stroke-width:1.5"/>' +
  '<path d="M-13.4-3.4C-12.4-6-10.4-7.4-8-7.8" style="fill:none;stroke:#fff;stroke-opacity:.85;stroke-width:1.1;stroke-linecap:round"/>' +
  // its lamp
  '<path d="M-9 8.4L-13.6 7.4L-14.6 11L-9.6 12Z" style="fill:#7a5a2a"/><circle cx="-14" cy="9.4" r="1.9" style="fill:#fffbe0"/>';

// A ship that went down long ago, its middle at (0, 0), about 150 long.
const WRECK =
  '<path d="M-70-12C-66 6-58 14-40 16H40C52 14 60 4 64-16L44-14L40-22L30-14L18-15L12-9L2-15L-14-14L-20-20L-28-13L-46-14L-52-24L-58-13Z" style="fill:#0b2e3e"/><path d="M-66-4C-40 2 30 3 60-6M-62 4C-40 9 28 10 54 2" style="fill:none;stroke:#134456;stroke-width:1.500"/>' +
  '<path d="M-30-14L-34-62M-30-14L-29-62M-52-48L-10-55M14-14L22-50M14-14L16-48M-2-36L38-40" style="fill:none;stroke:#0b2e3e;stroke-width:3;stroke-linecap:round"/><path d="M-50-47C-42-38-24-38-12-53" style="fill:none;stroke:#134456;stroke-width:1.200"/>' +
  '<path d="M-31-60L-66-13M-31-60L12-14M20-49L60-15" style="stroke:#0b2e3e;stroke-width:.9"/><circle cx="-40" cy="4" r="3.400" style="fill:#051926"/><circle cx="-22" cy="5.500" r="3.400" style="fill:#051926"/><circle cx="-4" cy="6" r="3.400" style="fill:#051926"/>' +
  '<circle cx="14" cy="6" r="3.400" style="fill:#051926"/><circle cx="32" cy="5" r="3.400" style="fill:#051926"/><path d="M36 16C34 8 42 4 48 8C52 10 50 14 46 15Z" style="fill:#051926"/><path d="M64-16L84-28L66-10Z" style="fill:#0b2e3e"/>';

/** A knobbly chimney of rock over a vent, s0 tall, standing on (0, 0): narrower at the top, its mouth glowing. */
function chimney(r, s0) {
  const w = s0 * 0.2;
  /** One side of its outline (s: -1 left, 1 right), as points in the order they're drawn. */
  const side = (s) => {
    const d = [];
    for (let k = 0; k <= 5; k++) {
      const t = k / 5;
      d.push([s * w * (1.5 - t * 1.05 + between(r, -0.13, 0.13)), -s0 * t]);
    }
    return s < 0 ? d : d.reverse();
  };
  const outline = [...side(-1), ...side(1)].map((p) => p.map(fx).join(' ')).join('L');
  return (
    `<ellipse cy="${fx(-s0)}" rx="${fx(w * 2.6)}" ry="${fx(w * 2)}" style="fill:url(#bv-vent)"/>` +
    `<path d="M${outline}Z" style="fill:#12384a;stroke:#12384a;stroke-width:${fx(w * 0.3)};stroke-linejoin:round"/>` +
    `<path d="M${fx(w * 0.5)} ${fx(-s0 * 0.92)}L${fx(w * 0.62)} ${fx(-s0 * 0.5)}L${fx(w * 1.05)} ${fx(-s0 * 0.1)}" style="fill:none;stroke:#24586b;stroke-width:${fx(w * 0.22)};stroke-linecap:round;stroke-linejoin:round"/>` +
    `<path d="M${fx(-w * 0.2)} ${fx(-s0 * 0.8)}L${fx(-w * 0.42)} ${fx(-s0 * 0.55)}L${fx(-w * 0.1)} ${fx(-s0 * 0.36)}" style="fill:none;stroke:#ff9a64;stroke-opacity:.9;stroke-width:${fx(w * 0.13)};stroke-linecap:round;stroke-linejoin:round"/>` +
    // rings of crust round it, and a small spire at its foot
    `<path d="M${fx(-w * 0.82)} ${fx(-s0 * 0.62)}Q0 ${fx(-s0 * 0.55)} ${fx(w * 0.86)} ${fx(-s0 * 0.64)}M${fx(-w * 1.12)} ${fx(-s0 * 0.32)}Q0 ${fx(-s0 * 0.23)} ${fx(w * 1.16)} ${fx(-s0 * 0.33)}" style="fill:none;stroke:#0b2836;stroke-width:${fx(w * 0.16)};stroke-linecap:round"/>` +
    `<path d="M${fx(w * 0.9)} 0L${fx(w * 1.35)} ${fx(-s0 * 0.5)}L${fx(w * 1.72)} ${fx(-s0 * 0.51)}L${fx(w * 2.5)} 0Z" style="fill:#103546;stroke:#103546;stroke-width:${fx(w * 0.2)};stroke-linejoin:round"/><ellipse cx="${fx(w * 1.53)}" cy="${fx(-s0 * 0.51)}" rx="${fx(w * 0.24)}" ry="${fx(w * 0.09)}" style="fill:#e07a4a"/>` +
    `<ellipse cy="${fx(-s0)}" rx="${fx(w * 0.5)}" ry="${fx(w * 0.17)}" style="fill:#ffc48a"/>`
  );
}
/** A sea pen standing on (0, 0), s tall: a stalk with a feather of lights, in `full`. */
function seaPen(s, full) {
  let d = `<path d="M0 0V${fx(-s)}" style="fill:none;stroke:${full};stroke-opacity:.5;stroke-width:${fx(s * 0.06)};stroke-linecap:round"/>`;
  for (let j = 1; j <= 5; j++) {
    const yy = -s * (0.25 + j * 0.15);
    const w = s * (0.34 - j * 0.045);
    d += `<path d="M0 ${fx(yy + s * 0.08)}L${fx(-w)} ${fx(yy)}M0 ${fx(yy + s * 0.08)}L${fx(w)} ${fx(yy)}" style="stroke:${full};stroke-opacity:.45;stroke-width:${fx(s * 0.04)};stroke-linecap:round"/><circle cx="${fx(-w)}" cy="${fx(yy)}" r="${fx(s * 0.055)}" style="fill:${full}"/><circle cx="${fx(w)}" cy="${fx(yy)}" r="${fx(s * 0.055)}" style="fill:${full}"/>`;
  }
  return d;
}
/** Tube worms: n white tubes with soft red plumes, fanned out from (0, 0), s tall. */
function tubeWorms(r, n, s) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = -26 + (52 * i) / (n - 1) + between(r, -4, 4);
    const [tx, ty] = go(0, 0, a, s * between(r, 0.62, 1));
    const w = s * 0.075;
    d +=
      `<path d="M${fx(tx * 0.16)} 0Q${fx(tx * 0.3)} ${fx(ty * 0.6)} ${fx(tx)} ${fx(ty)}" style="fill:none;stroke:${mix('#cfe3e2', '#5d8790', r() * 0.7)};stroke-width:${fx(w)};stroke-linecap:round"/>` +
      `<path d="M0 0C${fx(-w * 1.4)} ${fx(-w * 1.3)} ${fx(-w * 0.9)} ${fx(-w * 3.6)} 0 ${fx(-w * 4)}C${fx(w * 0.9)} ${fx(-w * 3.6)} ${fx(w * 1.4)} ${fx(-w * 1.3)} 0 0Z" transform="translate(${fx(tx)} ${fx(ty)}) rotate(${fx(a)})" style="fill:${pick(r, ['#ff6f91', '#ff8fc7', '#e8557d'])}"/>`;
  }
  return d;
}
/** A lanternfish facing right, 14 long, with its row of lights. */
const lanternfish = (x, y, s, c) =>
  put(
    `<path d="M7 0C4-3.4-1-3.2-4-.8L-7.4-3.2L-6.6 0L-7.4 3.2L-4 .8C-1 3.2 4 3.4 7 0Z" style="fill:#1a5666"/><circle cx="4.2" cy="-.6" r=".8" style="fill:#e0f5fa"/><path d="M3 1.7h.01M1 2h.01M-1 1.8h.01M-3 1.1h.01" style="stroke:${c};stroke-width:1.3;stroke-linecap:round"/>`,
    x,
    y,
    s
  );

/**
 * Deep Sea: far below the light, where the animals make their own. Jellyfish
 * rise through the dark, an anglerfish waits over the sea bed with its lure
 * lit, smoke climbs from vents among tube worms, a cat in a small submarine
 * searches with its lamp, a wreck lies on a ridge, and a whale goes by far off.
 */
function deepSea(r) {
  const { W, H, M, wide } = view();
  let h = el('bg-glow', {
    background:
      'radial-gradient(ellipse 80% 34% at 50% 0%, rgba(74, 190, 205, 0.34), transparent), linear-gradient(#0a3547, #06212f 34%, #04141f 66%, #020b12)',
  });
  // the last of the daylight, from far above
  for (let i = 0; i < 3; i++)
    h += el('bv-shaft', {
      left: `${fx(12 + i * 28 + between(r, -6, 6))}%`,
      width: `${fx(M * between(r, 0.14, 0.24))}px`,
      '--turn': deg(between(r, 5, 9)),
      '--d': `${fx(between(r, 11, 16))}s`,
      '--delay': `${fx(-r() * 16)}s`,
    });
  // far off, a whale
  const L = M * (wide ? 0.62 : 0.78);
  h += sprite('bv-swim', 0, H * (wide ? 0.13 : 0.25), L, L * 0.42, '-64 -20 118 52', whale('#0d3a4c'), {
    '--from': `${fx(-L * 1.1)}px`,
    '--to': `${fx(W + L * 0.1)}px`,
    '--d': '85s',
    '--delay': '-41s',
    '--rs': 0.45,
  });

  // ---- the sea bed: far ridge, near ridge with vents and worms, rocks at the front
  /**
   * The points along a ridge: about `y` of the way down the screen, each up to
   * `wob` (of M) higher or lower, and `step` (of M) apart.
   */
  const ridge = (y, wob, step) => {
    const pts = [];
    const n = Math.max(6, Math.round(W / (M * step)));
    for (let i = 0; i <= n; i++) {
      const u = (i / n) * 2 - 1;
      // (higher at the sides, so the middle opens like a valley)
      pts.push([(W * i) / n, H * y - M * 0.1 * u * u + M * between(r, -wob, wob)]);
    }
    return pts;
  };
  /** The height of a ridge (its points) at x. */
  const heightAt = (pts, x) => {
    const f = Math.min(0.9999, Math.max(0, x / W)) * (pts.length - 1);
    const i = Math.floor(f);
    return pts[i][1] + (pts[i + 1][1] - pts[i][1]) * (f - i);
  };
  const far = ridge(wide ? 0.74 : 0.75, 0.035, 0.2);
  const near = ridge(wide ? 0.87 : 0.855, 0.025, 0.24);
  // the vents: chimneys of rock on the near ridge, [x, height, lean]
  const vents = (
    wide
      ? [
          [0.09, 0.24, 3],
          [0.14, 0.16, -4],
          [0.9, 0.2, -3],
        ]
      : [
          [0.1, 0.25, 4],
          [0.2, 0.15, -3],
          [0.91, 0.19, -4],
        ]
  ).map(([x, s, lean]) => ({ x: W * x, y: heightAt(near, W * x) + M * 0.03, s: M * s, lean }));
  let bed = land(far, W, H, '#082735');
  // specks of light on the far ridge
  for (let i = 0; i < 18; i++) {
    const x = r() * W;
    const s = M * between(r, 0.007, 0.015);
    bed += `<circle cx="${fx(x)}" cy="${fx(heightAt(far, x) + M * between(r, 0.015, 0.14))}" r="${fx(s)}" style="fill:url(#bv-g-${pick(r, Object.keys(GLOW))});fill-opacity:.8"/>`;
  }
  // the wreck, lying on the far ridge, a glimmer in two of its ports
  const [shipX, shipW] = wide ? [W * 0.6, M * 0.4] : [W * 0.53, M * 0.46];
  const shipY = heightAt(far, shipX);
  bed = `<g transform="translate(${fx(shipX)} ${fx(shipY - shipW * 0.03)}) rotate(-7) scale(${fx(shipW / 150)})">${WRECK}<circle cx="-22" cy="5.5" r="7" style="fill:url(#bv-g-teal);fill-opacity:.8"/><circle cx="14" cy="6" r="6" style="fill:url(#bv-g-teal);fill-opacity:.6"/></g>${bed}`;
  /** Stones along a ridge: n of them, up to s across, the light on their tops. */
  const stones = (pts, n, s, dark, light) => {
    let d = '';
    for (let i = 0; i < n; i++) {
      const x = W * ((i + r()) / n);
      const w = M * s * between(r, 0.35, 1);
      const y = heightAt(pts, x) + M * 0.012;
      const top = `M${fx(x - w)} ${fx(y)}Q${fx(x - w * 0.9)} ${fx(y - w * 0.85)} ${fx(x - w * 0.1)} ${fx(y - w * 0.8)}T${fx(x + w)} ${fx(y)}`;
      d += `<path d="${top}Z" style="fill:${dark}"/><path d="M${fx(x - w * 0.8)} ${fx(y - w * 0.42)}Q${fx(x - w * 0.5)} ${fx(y - w * 0.74)} ${fx(x)} ${fx(y - w * 0.76)}" style="fill:none;stroke:${light};stroke-width:${fx(M * 0.004)};stroke-linecap:round"/>`;
    }
    return d;
  };
  bed += stones(far, Math.round((W / M) * 5), 0.034, '#0f3b4d', '#22607a');
  let chimneys = '';
  for (const v of vents)
    chimneys += `<g transform="translate(${fx(v.x)} ${fx(v.y)}) rotate(${v.lean})">${chimney(r, v.s)}</g>`;
  const bedTop = Math.min(
    ...far.map((p) => p[1]),
    shipY - shipW * 0.52,
    ...vents.map((v) => v.y - v.s * 1.5)
  );
  h += strip(
    `<defs>${GLOW_FILLS}<radialGradient id="bv-vent"><stop offset="0" stop-color="#ff9a64" stop-opacity=".5"/><stop offset="1" stop-color="#ff8a5c" stop-opacity="0"/></radialGradient></defs>${bed}${chimneys}`,
    bedTop
  );
  // smoke climbing from each vent: soft puffs, three to a vent
  for (const v of vents)
    for (let i = 0; i < 3; i++) {
      const s = v.s * 0.62;
      const top = [v.x + Math.sin((v.lean * Math.PI) / 180) * v.s, v.y - v.s];
      h += el('bv-smoke', {
        left: `${fx(top[0] - s / 2)}px`,
        top: `${fx(top[1] - s * 0.7)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        '--dx': `${fx(M * between(r, 0.02, 0.07))}px`,
        '--up': `${fx(-v.s * 1.5)}px`,
        '--d': '7.5s',
        '--delay': `${fx(-2.5 * i - r())}s`,
        '--rs': fx(0.15 + i * 0.3),
      });
    }

  // ---- the submarine, sinking and rising a little, its beam feeling about
  const sub = M * (wide ? 0.25 : 0.28);
  const k = sub / 40;
  const [sx, sy] = wide ? [W * 0.86, H * 0.2] : [W * 0.83, H * 0.165];
  const reach = M * 0.75;
  h += el(
    'bv-dive',
    {
      left: `${fx(sx - sub / 2)}px`,
      top: `${fx(sy - sub * 0.4)}px`,
      width: `${fx(sub)}px`,
      height: `${fx(sub * 0.78)}px`,
      '--dx': `${fx(-W * 0.05)}px`,
      '--dy': `${fx(H * (wide ? 0.24 : 0.37))}px`,
    },
    // (its lamp is at (-14, 9.4) in the drawing: the beam turns about it)
    sprite(
      'bv-beam',
      sub / 2 - 14 * k - reach,
      sub * 0.4 + 9.4 * k - reach * 0.35,
      reach,
      reach * 0.7,
      '-100 -35 100 70',
      `<defs><linearGradient id="bv-lamp" x1="1" x2="0"><stop offset="0" stop-color="#fff6c8" stop-opacity=".62"/><stop offset=".35" stop-color="#ffeeb0" stop-opacity=".2"/><stop offset="1" stop-color="#ffeeb0" stop-opacity="0"/></linearGradient></defs><path d="M0-1.5L-100-25V25L0 1.5Z" style="fill:url(#bv-lamp)"/><path d="M0-1L-100-13V13L0 1Z" style="fill:url(#bv-lamp);fill-opacity:.6"/>`
    ) +
      `<svg viewBox="-20 -16 40 31.2" style="position:absolute;inset:0;width:100%;height:100%">${SUBMARINE}</svg>` +
      sprite(
        'bv-blink',
        sub / 2 + 3.5 * k - 4 * k,
        sub * 0.4 - 15.6 * k - 4 * k,
        8 * k,
        8 * k,
        '-4 -4 8 8',
        '<circle r="4" style="fill:#ff5f6d;fill-opacity:.3"/><circle r="1.3" style="fill:#ffb3b8"/>'
      )
  );

  // ---- jellyfish, rising: [x %, size (vmin), colour, how far up it is now (0 at the bottom to 1)]
  const kinds = Object.values(GLOW);
  [
    [8, 25, 1, 0.62],
    [wide ? 30 : 62, 17, 0, 0.78],
    [wide ? 72 : 80, 13, 2, 0.4],
    [wide ? 52 : 34, 11, 3, 0.3],
    [wide ? 88 : 2, 14, 0, 0.16],
    [wide ? 14 : 48, 9, 1, 0.93],
  ].forEach(([x, size, c, up], i) => {
    const secs = 70 + size;
    h += el(
      'bx-fall bx-sway',
      {
        left: `${x}%`,
        width: `${size}vmin`,
        height: `${fx(size * 1.64)}vmin`,
        '--y0': '105vh',
        '--y1': '-45vh',
        '--d': `${secs}s`,
        '--delay': `${fx(-secs * up)}s`,
        '--rs': up,
        '--sx': `${fx(between(r, 1.5, 4))}vmin`,
        '--r0': deg(-6),
        '--r1': deg(6),
        '--sd': `${fx(between(r, 7, 11))}s`,
        '--sdelay': `${fx(-r() * 10)}s`,
      },
      el(
        'bv-pulse',
        { '--d': `${fx(2.4 + size * 0.06)}s`, '--delay': `${fx(-r() * 3)}s` },
        `<svg viewBox="-22 -20 44 72">${jelly(r, kinds[c], `bv-j${i}`)}</svg>`
      )
    );
  });

  // ---- a small school of lanternfish, keeping together
  let school = '';
  for (let i = 0; i < 9; i++)
    school += lanternfish(
      -44 + (i % 5) * 20 + between(r, -5, 5),
      -14 + Math.floor(i / 2) * 7 + between(r, -3, 3),
      between(r, 0.55, 0.85),
      GLOW.teal[0]
    );
  h += sprite('bv-swim', 0, H * (wide ? 0.55 : 0.66), M * 0.36, M * 0.17, '-56 -26 112 52', school, {
    '--from': `${fx(-M * 0.4)}px`,
    '--to': `${fx(W + M * 0.05)}px`,
    '--d': '44s',
    '--delay': '-19s',
    '--rs': 0.5,
  });

  // ---- the near ridge, rocks at the very front, with a few glowing things growing on them
  const front = ridge(wide ? 1.0 : 0.985, 0.02, 0.2);
  let rocks =
    stones(near, Math.round((W / M) * 4), 0.055, '#0e3444', '#235a6d') +
    land(near, W, H, '#051a26') +
    stones(front, Math.round((W / M) * 4), 0.06, '#0a2734', '#184556') +
    land(front, W, H, '#020c13');
  for (let i = 0; i < 9; i++) {
    const x = W * ((i + between(r, 0.2, 0.8)) / 9);
    const y = heightAt(front, x) + M * 0.006;
    const s = M * between(r, 0.035, 0.06);
    const [, full] = pick(r, kinds);
    rocks += `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(between(r, -14, 14))})">${seaPen(s, full)}</g>`;
  }
  h += strip(rocks, Math.min(...near.map((p) => p[1])) - M * 0.05);
  // tube worms on the ridge
  /** The heap of rock that a clump s tall grows out of, about (x, y). It's in front of them, and doesn't sway. */
  const heap = (x, y, s) => {
    /** A place in it, in parts of their height. */
    const at = (a, b) => `${fx(x + s * a)} ${fx(y + s * b)}`;
    return (
      `<path d="M${at(-0.36, 0.1)}C${at(-0.33, -0.02)} ${at(-0.2, -0.03)} ${at(-0.15, -0.1)}C${at(-0.07, -0.18)} ${at(0.05, -0.17)} ${at(0.11, -0.11)}C${at(0.17, -0.05)} ${at(0.31, -0.03)} ${at(0.36, 0.1)}Z" style="fill:#0c2f3e"/>` +
      `<path d="M${at(-0.29, 0.005)}C${at(-0.22, -0.03)} ${at(-0.19, -0.06)} ${at(-0.15, -0.1)}C${at(-0.07, -0.18)} ${at(0.05, -0.17)} ${at(0.11, -0.11)}" style="fill:none;stroke:#1d5566;stroke-width:${fx(s * 0.025)};stroke-linecap:round"/>` +
      `<path d="M${at(-0.05, -0.02)}Q${at(0.01, -0.07)} ${at(0.08, -0.03)}M${at(0.15, 0.03)}Q${at(0.2, 0)} ${at(0.25, 0.03)}" style="fill:none;stroke:#174656;stroke-width:${fx(s * 0.02)};stroke-linecap:round"/>`
    );
  };
  let heaps = '';
  /** A clump of them at x. */
  const worms = (x, n, s) => {
    const y = heightAt(near, x) + M * 0.02;
    heaps += heap(x, y, s);
    return rocker(x, y, [s * 0.75, s * 1.4, s * 0.75, s * 0.1], tubeWorms(r, n, s), {
      turn: 2.5,
      secs: between(r, 4, 6),
      delay: r() * 5,
    });
  };
  for (const [x, n, s] of wide
    ? [
        [0.2, 9, 0.13],
        [0.05, 7, 0.1],
        [0.83, 9, 0.12],
        [0.96, 7, 0.1],
      ]
    : [
        [0.3, 7, 0.1],
        [0.05, 7, 0.1],
        [0.8, 9, 0.13],
      ])
    h += worms(W * x, n, M * s);
  h += strip(heaps, Math.min(...near.map((p) => p[1])) - M * 0.02);

  // ---- the anglerfish, over the rocks at the bottom
  const A = M * (wide ? 0.24 : 0.3);
  const [ax, ay] = wide ? [W * 0.46, H * 0.86] : [W * 0.46, H * 0.905];
  const u = A / 52;
  h += el(
    'bv-hover',
    {
      left: `${fx(ax - A / 2)}px`,
      top: `${fx(ay - A * 0.5)}px`,
      width: `${fx(A)}px`,
      height: `${fx(A * 0.8)}px`,
      '--dx': `${fx(M * 0.05)}px`,
      '--dy': `${fx(-M * 0.018)}px`,
    },
    `<svg viewBox="-26 -26 52 41.6" style="width:100%;height:100%">${ANGLER}</svg>` +
      sprite(
        'bv-lure',
        (21 + 26 - 15) * u,
        (-13.4 + 26 - 15) * u,
        30 * u,
        30 * u,
        '-15 -15 30 30',
        `<defs><radialGradient id="bv-lure"><stop offset="0" stop-color="#f2fffb"/><stop offset=".13" stop-color="#9dfff0"/><stop offset=".22" stop-color="#1fd1c1" stop-opacity=".55"/><stop offset=".6" stop-color="#1fd1c1" stop-opacity=".14"/><stop offset="1" stop-color="#1fd1c1" stop-opacity="0"/></radialGradient></defs><circle r="15" style="fill:url(#bv-lure)"/>`
      )
  );

  // ---- specks drifting down (one moving layer), and living sparks that come and go
  let specks = '';
  for (let i = 0; i < 16; i++) {
    const x = fx(between(r, 0, 240));
    const y = between(r, 0, 300);
    const c = `r="${fx(between(r, 0.7, 1.7))}" style="fill:#e0f5fa;fill-opacity:${fx(between(r, 0.15, 0.5))}"`;
    specks += `<circle cx="${x}" cy="${fx(y)}" ${c}/><circle cx="${x}" cy="${fx(y - 300)}" ${c}/>`;
  }
  h += el(
    'bg-pan',
    { '--px': '-240px', '--py': '300px', '--d': '80s' },
    `<svg style="top:-300px;left:0;width:calc(100% + 240px);height:calc(100% + 300px)"><defs><pattern id="bv-snow" width="240" height="300" patternUnits="userSpaceOnUse">${specks}</pattern></defs><rect width="100%" height="100%" fill="url(#bv-snow)"/></svg>`
  );
  for (let g = 0; g < 2; g++) {
    // (each a scatter of sparks, painted as one piece)
    let sparks = '';
    for (let i = 0; i < 9; i++)
      sparks += `<circle cx="${fx(r() * W)}" cy="${fx(H * between(r, 0.05, 0.85))}" r="${fx(M * between(r, 0.009, 0.02))}" style="fill:url(#bv-g-${pick(r, Object.keys(GLOW))})"/>`;
    h += el(
      'bv-breathe',
      { inset: '0', '--d': `${3.4 + g * 1.1}s`, '--delay': `${-g * 2}s` },
      screen(sparks)
    );
  }
  layout.deep = { vents };
  return h;
}

/**
 * Win: a great whale swims across, lit along its side, and the water lights up
 * behind it, with a school of lanternfish in its wake.
 */
function deepSeaWin(r, W, H) {
  const M = Math.min(W, H);
  const L = M * 1.35;
  const y = H * 0.4;
  let h = el('bv-deepglow', {});
  // sparks of living light, set off as the whale goes by
  const cols = Math.max(5, Math.round(W / (M * 0.2)));
  for (let i = 0; i < cols; i++)
    for (const row of [0, 1]) {
      const bits = [];
      for (let j = 0; j < 13; j++) {
        const a = r() * Math.PI * 2;
        const d = M * between(r, 0.03, 0.19);
        const [light, full] = pick(r, [GLOW.teal, GLOW.teal, GLOW.blue, GLOW.pink, GLOW.violet]);
        bits.push([
          Math.cos(a) * d,
          Math.sin(a) * d * 1.25,
          M * between(r, 0.012, 0.034),
          dot(light, rgb(full), 0.55),
        ]);
      }
      const x = (W * (i + between(r, 0.2, 0.8))) / cols;
      h += cluster(
        'bv-puff',
        x,
        y + M * (row ? 1 : -1) * between(r, 0.14, 0.44) + (row ? H * 0.06 : 0),
        bits,
        {
          '--turn': deg(between(r, -30, 30)),
          '--d': '1.7s',
          '--t': `${fx(0.55 + (x / W) * 1.45)}s`,
        }
      );
    }
  // the whale, its tail beating as a gentle rock of the whole body
  h += el(
    'bv-pass',
    {
      top: `${fx(y - L * 0.22)}px`,
      width: `${fx(L)}px`,
      height: `${fx(L * 0.44)}px`,
      '--from': `${fx(-L * 1.05)}px`,
      '--to': `${fx(W + L * 0.05)}px`,
    },
    el(
      'bv-swell',
      {},
      `<svg viewBox="-64 -20 118 52" style="width:100%;height:100%">${whale('#13404f', ['teal', 'pink', 'blue'])}</svg>`
    )
  );
  // lanternfish in its wake: two groups
  for (let g = 0; g < 2; g++) {
    let school = '';
    for (let i = 0; i < 14; i++)
      school += lanternfish(
        -60 + (i % 7) * 20 + between(r, -7, 7),
        -24 + Math.floor(i / 7) * 26 + between(r, -10, 10),
        between(r, 0.8, 1.3),
        g ? GLOW.pink[0] : GLOW.teal[0]
      );
    const w = M * 0.62;
    h += sprite('bv-dash', 0, H * (g ? 0.62 : 0.2), w, w * 0.5, '-80 -40 160 80', school, {
      '--from': `${fx(-w * 1.05)}px`,
      '--to': `${fx(W + w * 0.05)}px`,
      '--d': '2.1s',
      '--t': `${1.2 + g * 0.35}s`,
    });
  }
  return h;
}

export const NATURE_DESIGNS = { mint, coral, lilac, lagoon, forest, ember, 'deep-sea': deepSea };

export const NATURE_WINS = {
  // (speed: the theme's own motion runs this much faster while the win plays)
  mint: { speed: 4, draw: mintWin },
  coral: { speed: 3, draw: coralWin },
  lilac: { speed: 4, draw: lilacWin },
  lagoon: { speed: 2, draw: lagoonWin, into: '.bv-water' },
  forest: { speed: 2, draw: forestWin },
  ember: { speed: 3, draw: emberWin, into: '.bv-embers' },
  'deep-sea': { speed: 3, draw: deepSeaWin },
};

// (any number, fixed for good: it decides where everything is)
export const NATURE_SEEDS = {
  mint: 90,
  coral: 91,
  lilac: 92,
  lagoon: 93,
  forest: 94,
  ember: 95,
  'deep-sea': 34,
};
