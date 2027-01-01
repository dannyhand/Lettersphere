// Three themes aboard one big wooden ship:
//   Starboard Serenity  its deck by day, looking out over the starboard rail (so the bow is off to the
//                       left): the sea, an island with trees that sway, clouds going by
//   Portbound           its helm at dusk, with a harbour ahead whose lights are coming on
//   Chart Table         below deck at night: a map and what's used with it, by lantern light and moonlight
//
// The ship is the same in all three: its planks, turned rails, ropes and lanterns are drawn by the
// same functions, in the colours of the hour (HOURS). The map in Chart Table shows the other two's
// island and harbour.
//
// Laid out in screen pixels, so they're in PIXEL_DESIGNS (js/backgrounds.js). Their styles are the by-
// classes in css/backgrounds-ship.css: only transform and opacity animate.
import {
  band,
  between,
  deg,
  darkness,
  defs,
  el,
  fx,
  go,
  LETTERS,
  lin,
  lumps,
  mix,
  pick,
  poly,
  put,
  rad,
  ring,
  screen,
  strip,
  seeded,
  sprite,
  stays,
  view,
} from './bg-kit.js';
import { area, box, line, oval } from './backgrounds-rooms.js';

// ======================================================================
// The ship: what all three have
// ======================================================================

// What the ship is made of, by day, at dusk and at night: planks, the seams between them, the rail
// (its face, its top in the light, and in shade), rope, tarred rope, iron and brass.
const HOURS = {
  day: {
    plank: '#cf9a62',
    plankLit: '#e2b57e',
    plankDark: '#b27c48',
    worn: '#f1c98f',
    seam: '#6f4526',
    rail: '#94552d',
    railLit: '#d99a5c',
    railDark: '#663516',
    rope: '#c9a56c',
    ropeLit: '#f0d9a4',
    ropeDark: '#8a673a',
    tar: '#5b4532',
    tarLit: '#8a6e50',
    iron: '#4a4f58',
    ironLit: '#8b929d',
    brass: '#d9a441',
    brassLit: '#ffe39a',
    brassDark: '#8f6420',
  },
  dusk: {
    plank: '#80545a',
    plankLit: '#a87063',
    plankDark: '#5f3d4d',
    worn: '#cf957a',
    seam: '#2f1c34',
    rail: '#5e3442',
    railLit: '#e59563',
    railDark: '#341d33',
    rope: '#a27a66',
    ropeLit: '#eab98d',
    ropeDark: '#573b46',
    tar: '#2b1b35',
    tarLit: '#8a5058',
    iron: '#2f2a42',
    ironLit: '#8c7488',
    brass: '#cf9040',
    brassLit: '#ffe09a',
    brassDark: '#6f4327',
  },
  night: {
    plank: '#62422b',
    plankLit: '#80583a',
    plankDark: '#432b1a',
    worn: '#a57649',
    seam: '#1f130b',
    rail: '#54331f',
    railLit: '#b47a45',
    railDark: '#2a180d',
    rope: '#947549',
    ropeLit: '#ddbd80',
    ropeDark: '#4d3a20',
    tar: '#241a12',
    tarLit: '#5c4630',
    iron: '#2b2a30',
    ironLit: '#74707a',
    brass: '#c79239',
    brassLit: '#ffe3a0',
    brassDark: '#6b4719',
  },
};

/** Rope along the line `d`, `w` thick: its shaded side, its light one, and the turns of its strands. */
const rope = (d, w, c) =>
  line(d, c.ropeDark, w) +
  line(d, c.rope, w * 0.72) +
  `<path d="${d}" style="stroke:${c.ropeLit};stroke-width:${fx(w * 0.5)};stroke-dasharray:${fx(w * 0.45)} ${fx(w * 0.75)};stroke-opacity:.75"/>`;

/** A coil of rope hung on a pin at (x, y): `q` px across and twice as long. */
function hungCoil(x, y, q, c) {
  let h = '';
  for (let i = 0; i < 5; i++) {
    const [w, tall] = [q * (0.2 + i * 0.075), q * (0.72 + i * 0.09)];
    h += rope(
      `M${fx(x)} ${fx(y)}C${fx(x - w * 2)} ${fx(y + tall * 0.5)} ${fx(x - w * 1.6)} ${fx(y + tall * 1.5)} ${fx(x)} ${fx(y + tall * 1.55)}C${fx(x + w * 1.6)} ${fx(y + tall * 1.5)} ${fx(x + w * 2)} ${fx(y + tall * 0.5)} ${fx(x)} ${fx(y)}`,
      q * 0.11,
      c
    );
  }
  // (the turn that holds it together)
  return (
    h +
    rope(
      `M${fx(x - q * 0.34)} ${fx(y + q * 0.42)}Q${fx(x)} ${fx(y + q * 0.56)} ${fx(x + q * 0.34)} ${fx(y + q * 0.4)}`,
      q * 0.13,
      c
    )
  );
}

/** A coil of rope lying on the deck, its middle at (x, y), q px from there to its edge, seen from the side: `flat` as high as it's wide. */
function flatCoil(x, y, q, flat, c) {
  let h = oval(x + q * 0.08, y + q * flat * 0.32, q * 1.12, '#2a1406', q * flat * 1.1, 0.28);
  for (let layer = 0; layer < 3; layer++) {
    const up = y - layer * q * 0.13;
    for (let i = 0; i < 4 - layer; i++) {
      const w = q * (1 - i * 0.2 - layer * 0.07);
      h += rope(
        `M${fx(x - w)} ${fx(up)}A${fx(w)} ${fx(w * flat)} 0 1 1 ${fx(x + w)} ${fx(up)}A${fx(w)} ${fx(w * flat)} 0 1 1 ${fx(x - w)} ${fx(up)}`,
        q * 0.17,
        c
      );
    }
  }
  return h;
}

/**
 * Turned balusters, standing at each of `xs`, from y0 down to y1, `w` px at their thickest: one path for
 * each tone, however many there are.
 */
function balusters(xs, y0, y1, w, c) {
  const tall = y1 - y0;
  // half its outline: [how far down (0 to 1), how far out (parts of w/2)]
  const turned = [
    [0, 0.8], [0.09, 0.8], [0.11, 0.42], [0.17, 0.42], [0.19, 0.66], [0.23, 0.66], [0.25, 0.4], [0.36, 0.52],
    [0.52, 0.86], [0.66, 1], [0.76, 0.82], [0.83, 0.42], [0.86, 0.66], [0.9, 0.66], [0.91, 0.8], [1, 0.8],
  ]; // prettier-ignore
  /** The part of all of them between two sides (-1 the left edge, 1 the right). */
  const slice = (a, b) =>
    xs
      // (one baluster)
      .map((x) => {
        const one = [...turned.map(([t, q]) => [a * q, t]), ...turned.map(([t, q]) => [b * q, t]).reverse()];
        return `M${one.map(([q, t]) => `${fx(x + (q * w) / 2)} ${fx(y0 + t * tall)}`).join('L')}Z`;
      })
      .join('');
  return (
    area(slice(-1, 1), c.rail) +
    area(slice(-1, -0.35), c.railDark, 0.75) +
    area(slice(0.35, 0.8), c.railLit, 0.7)
  );
}

/** Its lantern: brass, with glass of the colour `glass` (`light`: where the flame is), about (0, 0) where it hangs, 56 wide and 104 tall. */
const lantern = (glass, light, c) =>
  line('M-13 14A13 13 0 1 1 13 14', c.brassDark, 3.4) +
  area('M-8 13H8L20 27H-20Z', c.brass) +
  area('M-8 13H-1L-6 27H-20Z', c.brassLit, 0.7) +
  box(-23, 27, 46, 6, c.brassDark, 2) +
  box(-23, 27, 46, 2.4, c.brassLit, 1.2, 0.8) +
  area('M-19 33H19L23 84H-23Z', glass) +
  oval(0, 62, 15, light, 20, 0.55) +
  oval(0, 64, 7, '#ffffff', 12, 0.75) +
  area('M-15 36H-9L-12 81H-18.5Z', '#ffffff', 0.35) +
  // (its bars)
  line('M-19 33L-23 84M19 33L23 84M0 33V84', c.brassDark, 3) +
  line('M-21 58H21', c.brassDark, 2.4) +
  box(-26, 84, 52, 7, c.brass, 2) +
  box(-26, 84, 52, 2.6, c.brassLit, 1.3, 0.85) +
  box(-19, 91, 38, 8, c.brassDark, 2);

/** A smooth closed line that goes round `pts` ([x, y] each), passing between them. */
const round = (pts) => {
  /** Halfway from the i-th to the next one. */
  const half = (i) => {
    const [a, b] = [pts[i % pts.length], pts[(i + 1) % pts.length]];
    return `${fx((a[0] + b[0]) / 2)} ${fx((a[1] + b[1]) / 2)}`;
  };
  return `M${half(pts.length - 1)}${pts.map((p, i) => `Q${fx(p[0])} ${fx(p[1])} ${half(i)}`).join('')}Z`;
};

/**
 * What years at sea have done to a piece of wood: paler stretches where it's worn smooth, knots, cracks along
 * its grain, nicks, and scuffs. q: how wide the piece is (a plank, a rail), px: its marks stay within it.
 * `at(a, b)`: where a place on it is in the picture, a px along its grain and b across it; `spot()`: the middle of a
 * plank somewhere in view, [a, b]; n: how many of each. It's meant to be seen only by someone who looks.
 */
export function wear(r, at, spot, q, { worn = 0, knots = 0, cracks = 0, nicks = 0, scuffs = 0 }, c) {
  /** An oval round (a, b), `long` to each side along the grain and `deep` across it, not quite even. */
  const patch = (a, b, long, deep) =>
    round(
      // (one point of its edge)
      Array.from({ length: 9 }, (_, i) => {
        const t = (i / 9) * Math.PI * 2;
        const k = between(r, 0.82, 1.14);
        return at(a + Math.cos(t) * long * k, b + Math.sin(t) * deep * k);
      })
    );
  /** A sliver from (a, b), `long` px along the grain and `deep` at its thickest, turned by `turn` (radians). */
  const sliver = (a, b, long, deep, turn = 0) => {
    const [x, y] = [Math.cos(turn), Math.sin(turn)];
    const [p, u, v, e] = [
      [a, b],
      [a + (x * long) / 2 - y * deep, b + (y * long) / 2 + x * deep],
      [a + (x * long) / 2 + y * deep, b + (y * long) / 2 - x * deep],
      [a + x * long, b + y * long],
    ].map(([i, j]) => at(i, j).map(fx).join(' '));
    return `M${p}Q${u} ${e}Q${v} ${p}Z`;
  };
  let [pale, dark, rims, thin, lit] = ['', '', '', '', ''];
  /** One of those places, moved across the plank by up to `k` of its width. */
  const beside = (k) => {
    const [a, b] = spot();
    return [a, b + between(r, -k, k) * q];
  };
  for (let i = 0; i < worn; i++) {
    const [a, b] = beside(0.04);
    const [long, deep] = [q * between(r, 1.6, 3.4), q * between(r, 0.26, 0.38)];
    pale += patch(a, b, long, deep) + patch(a + long * 0.1, b, long * 0.7, deep * 0.55);
  }
  for (let i = 0; i < knots; i++) {
    const [a, b] = beside(0.14);
    const k = q * between(r, 0.13, 0.22);
    dark += patch(a, b, k * 0.8, k * 0.5);
    rims += patch(a, b, k * 1.5, k * 0.95) + patch(a, b, k * 2.4, k * 1.35);
  }
  for (let i = 0; i < cracks; i++) {
    const [a, b] = beside(0.34);
    const long = q * between(r, 0.9, 2.4);
    const thick = Math.max(0.5, q * 0.026);
    dark +=
      sliver(a, b, long, thick, between(r, -0.02, 0.02)) +
      sliver(a + long * 0.55, b + q * 0.06, long * 0.6, thick * 0.7);
  }
  for (let i = 0; i < nicks; i++) {
    const [a, b] = beside(0.36);
    const [long, turn] = [q * between(r, 0.14, 0.32), between(r, -0.9, 0.9)];
    dark += sliver(a, b, long, q * 0.04, turn);
    lit += sliver(a + q * 0.01, b + q * 0.045, long * 0.9, q * 0.024, turn);
  }
  for (let i = 0; i < scuffs; i++) {
    const [a, b] = beside(0.2);
    const turn = between(r, -0.3, 0.3);
    for (let k = 0; k < 3; k++) {
      const long = q * between(r, 0.35, 0.95);
      const [x, y] = [a + between(r, 0, q * 0.3), b + (k - 1) * q * between(r, 0.06, 0.11)];
      thin += `M${at(x, y).map(fx).join(' ')}L${at(x + Math.cos(turn) * long, y + Math.sin(turn) * long)
        .map(fx)
        .join(' ')}`;
    }
  }
  return (
    (pale && area(pale, c.worn, 0.17)) +
    (rims && line(rims, c.seam, 1, 0.38)) +
    (dark && area(dark, c.seam, 0.62)) +
    (lit && area(lit, c.worn, 0.6)) +
    (thin && line(thin, c.worn, 1.1, 0.5))
  );
}

/** Chips out of the edge of a rail or a beam: `n` of them between x0 and x1, down from its edge at y. q: how big. */
export function chips(r, x0, x1, y, q, n, c) {
  let [out, raw] = ['', ''];
  for (let i = 0; i < n; i++) {
    const [x, w, d] = [between(r, x0, x1), q * between(r, 0.7, 1.7), q * between(r, 0.28, 0.5)];
    out += `M${fx(x)} ${fx(y - 0.6)}L${fx(x + w * 0.22)} ${fx(y + d)}L${fx(x + w * 0.6)} ${fx(y + d * 0.7)}L${fx(x + w)} ${fx(y - 0.6)}Z`;
    raw += `M${fx(x + w * 0.22)} ${fx(y + d)}L${fx(x + w * 0.6)} ${fx(y + d * 0.7)}L${fx(x + w)} ${fx(y - 0.6)}`;
  }
  return area(out, c.railDark, 0.75) + line(raw, c.worn, 1, 0.7);
}

/** A plank that has been mended: a paler piece let into it from a0 to a1 along the grain and b0 to b1 across it, with a nail in each corner. at: see `wear`; q: how big a nail's head is. */
export function mended(at, [a0, a1], [b0, b1], q, c) {
  const corners = [[a0, b0], [a1, b0], [a1, b1], [a0, b1]].map(([a, b]) => at(a, b)); // prettier-ignore
  const [ia, ib] = [(a1 - a0) * 0.09, (b1 - b0) * 0.22];
  let nails = '';
  for (const a of [a0 + ia, a1 - ia]) for (const b of [b0 + ib, b1 - ib]) nails += ring(...at(a, b), q);
  let grain = '';
  for (const t of [0.35, 0.62]) {
    const b = b0 + (b1 - b0) * t;
    grain += `M${at(a0 + ia * 2, b)
      .map(fx)
      .join(' ')}L${at(a1 - ia * (t < 0.5 ? 4 : 2), b)
      .map(fx)
      .join(' ')}`;
  }
  const edge = `M${corners.map((p) => p.map(fx).join(' ')).join('L')}Z`;
  return (
    area(edge, c.worn, 0.55) +
    line(grain, c.plankDark, 1, 0.6) +
    line(edge, c.seam, 1.6, 0.9) +
    area(nails, c.seam, 0.85)
  );
}

/**
 * Places on a flat deck, for `wear` and `mended`: at(a, b) is a px along its planks and b across them, both as big
 * as they'd look at y1, where the deck is nearest to us (y0: its far edge; hz: the horizon). n: how many planks; plank: how
 * wide one is, for a deck whose planks run away from us, the middle one straight ahead of cx (left out, they run
 * from side to side). Returns { at, spot: the middle of a plank somewhere in view, plank, deep: how far the deck goes }.
 */
export function deckPlaces(r, { cx, W, y0, y1, hz, n, plank }) {
  const [far, near] = [1 / (y0 - hz), 1 / (y1 - hz)];
  const deep = (y1 - y0) * 1.7;
  /** How far below the horizon is what's b px along, towards us. */
  const drop = (b) => 1 / (far + ((near - far) * b) / deep);
  /** The place x px to the right of the middle and b towards us. */
  const flat = (x, b) => [cx + (x * drop(b)) / (y1 - hz), hz + drop(b)];
  if (!plank) {
    /** The middle of a row, somewhere in view. */
    const spot = () => {
      const b = ((Math.floor(r() * n) + 0.5) * deep) / n;
      return [((between(r, 0.02, 0.98) * W - cx) * (y1 - hz)) / drop(b), b];
    };
    return { at: flat, spot, plank: deep / n, deep };
  }
  /** The middle of a plank, somewhere in view. */
  const spot = () => {
    const a = r() * deep;
    const side = Math.min((n - 1) / 2, Math.floor((((W / 2) * (y1 - hz)) / drop(a) - plank / 2) / plank));
    return [a, plank * Math.round(between(r, -side, side))];
  };
  // (at: the same, along the planks first)
  return { at: (a, b) => flat(b, a), spot, plank, deep };
}

// how many planks there are from the rail to us, when we look across the deck
const DECK_ROWS = 7;

/**
 * The deck as it is when we look across it: its planks run from side to side, wider the nearer they are,
 * with here and there the end of one. From y0 down to y1; hz: the height of the horizon.
 */
function deckAcross(r, W, y0, y1, hz, c) {
  const ROWS = DECK_ROWS;
  /** How far down the edge of row i is, counted from the far one. */
  const at = (i) => {
    // (as far away as the edges of planks of one width look, on a flat deck)
    const [far, near] = [1 / (y0 - hz), 1 / (y1 - hz)];
    return hz + 1 / (far + ((near - far) * i) / ROWS);
  };
  let [tones, seams, ends, pegs, grain] = ['', '', '', '', ''];
  for (let i = 0; i < ROWS; i++) {
    const [a, b] = [at(i), at(i + 1)];
    const deep = b - a;
    seams += `M-6 ${fx(b)}H${fx(W + 6)}`;
    // (where its planks end, about as far apart whatever the row)
    const long = (b - hz) * 2.1;
    let x = -long * r();
    while (x < W) {
      const to = x + long * between(r, 0.8, 1.2);
      // (an end leans towards the point straight ahead)
      const lean = (px) => ((px - W / 2) * deep) / (b - hz);
      const tone = r();
      tones += area(
        `M${fx(x - lean(x))} ${fx(a)}H${fx(to - lean(to))}L${fx(to)} ${fx(b)}H${fx(x)}Z`,
        tone < 0.5 ? c.plankLit : c.plankDark,
        Math.abs(tone - 0.5) * 0.75
      );
      ends += `M${fx(to - lean(to))} ${fx(a)}L${fx(to)} ${fx(b)}`;
      for (const s of [-1, 1])
        for (const t of [0.28, 0.74]) {
          const px = to + s * deep * 0.24;
          pegs += ring(px - lean(px) * (1 - t), a + deep * t, Math.max(0.7, deep * 0.045));
        }
      for (let k = 0; k < 3; k++) {
        const gy = a + deep * between(r, 0.2, 0.85);
        const gx = between(r, x, to);
        const gl = long * between(r, 0.12, 0.34);
        grain += `M${fx(gx)} ${fx(gy)}q${fx(gl / 2)} ${fx(deep * between(r, -0.07, 0.07))} ${fx(gl)} 0`;
      }
      x = to;
    }
  }
  return (
    box(-6, y0, W + 12, y1 - y0 + 2, c.plank) +
    tones +
    line(grain, c.plankDark, 1, 0.55) +
    line(seams + ends, c.seam, 1.6, 0.9) +
    `<path d="${seams}" transform="translate(0 1.4)" style="stroke:${c.plankLit};stroke-width:1;stroke-opacity:.7"/>` +
    area(pegs, c.seam, 0.75)
  );
}

// where things are in the scene that's on the screen, for its win: { starboard, portbound, chart }
const layout = {};

/** A part of a scene that moves by itself: `inner` is drawn in px of the window, and the part is the box [x, y, w, h] of it. cls: how it moves (css/backgrounds-ship.css); vars: what that reads. */
const part = (cls, [x, y, w, h], inner, vars) =>
  sprite(cls, x, y, w, h, `${fx(x)} ${fx(y)} ${fx(w)} ${fx(h)}`, inner, vars);

// ======================================================================
// Starboard Serenity
// ======================================================================

/** What Starboard Serenity is painted with: its gradients. */
const dayPaint = () =>
  defs(
    lin('by-sea', [
      [0, '#2f8fc0'],
      [0.12, '#3aa3cb'],
      [0.45, '#35b4c6'],
      [1, '#1f93ad'],
    ]) +
      lin('by-cloud', [
        [0, '#ffffff'],
        [0.55, '#f8fcff'],
        [1, '#c8dff0'],
      ]) +
      lin('by-far', [
        [0, '#8fb9c9'],
        [1, '#b7d8df'],
      ]) +
      lin(
        'by-hill',
        [
          [0, '#5f9d86'],
          [0.55, '#7ab88b'],
          [1, '#a3d39a'],
        ],
        [0, 0, 1, 0]
      ) +
      lin('by-wood', [
        [0, '#2f8a55'],
        [1, '#1e6a49'],
      ]) +
      lin('by-sand', [
        [0, '#fbe9b9'],
        [1, '#e8c98a'],
      ]) +
      lin(
        'by-mast',
        [
          [0, '#5d3115'],
          [0.3, '#a9683a'],
          [0.62, '#d59a60'],
          [1, '#7d4721'],
        ],
        [0, 0, 1, 0]
      ) +
      lin(
        'by-sail',
        [
          [0, '#e6d2aa'],
          [0.4, '#fbf2dd'],
          [1, '#fffaf0'],
        ],
        [0, 1, 0.7, 0]
      ) +
      lin('by-face', [
        [0, '#a8653a'],
        [0.5, '#8a4c27'],
        [1, '#6b3719'],
      ]) +
      rad('by-sun', [
        [0, '#fffef6', 0.95],
        [0.3, '#fffdf0', 0.5],
        [1, '#fffdf0', 0],
      ]) +
      rad('by-green', [
        [0, '#8dffae', 0.6],
        [0.4, '#6ff29a', 0.26],
        [1, '#6ff29a', 0],
      ])
  );

/**
 * A heaped cloud, `w` px wide, its flat foot at (0, 0) and its middle there: a row of round heads, the
 * highest near the middle, with light on their upper right and shade between them.
 */
function heap(r, w) {
  const n = Math.max(5, Math.round(between(r, 6, 8.4)));
  const peak = between(r, 0.38, 0.62);
  // (one round top of the cloud)
  const tops = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const rise = Math.sin(
      Math.PI * Math.min(1, t < peak ? (t / peak) * 0.5 : 0.5 + ((t - peak) / (1 - peak)) * 0.5)
    );
    return [(t - 0.5) * w * 0.9, -w * (0.03 + 0.27 * rise ** 1.25 * between(r, 0.82, 1.1))];
  });
  /** Its outline through those tops, `k` as high as they are, `dx` to the side. */
  const outline = (k, dx = 0, q = 0.62) => {
    let d = `M${fx(-w * 0.5 + dx)} 0`;
    let [px, py] = [-w * 0.5 + dx, 0];
    for (const [x, y] of [...tops, [w * 0.5, 0]]) {
      const [nx, ny] = [x + dx, y * k];
      const far = Math.hypot(nx - px, ny - py);
      d += `A${fx(far * q)} ${fx(far * q)} 0 0 1 ${fx(nx)} ${fx(ny)}`;
      [px, py] = [nx, ny];
    }
    return `${d}Q${fx(w * 0.52 + dx)} ${fx(w * 0.035)} ${fx(w * 0.4 + dx)} ${fx(w * 0.035)}H${fx(-w * 0.4 + dx)}Q${fx(-w * 0.52 + dx)} ${fx(w * 0.035)} ${fx(-w * 0.5 + dx)} 0Z`;
  };
  return (
    area(outline(1), 'url(#by-cloud)') +
    area(outline(0.62, -w * 0.02), '#d9e9f5', 0.75) +
    area(outline(0.5, w * 0.035), '#ffffff', 0.85) +
    area(outline(0.24, -w * 0.03), '#c3daec', 0.7)
  );
}

/**
 * A clump of trees, about `q` px across, its foot at (x, y): a lumpy top, dark below, with the sun on its
 * right shoulder.
 */
function treetop(r, x, y, q, [dark, mid, lit]) {
  /** A lumpy round: `k` as big as the clump, its middle at (cx, cy). */
  const lump = (cx, cy, k, colour, n = 7) => {
    let d = '';
    for (let i = 0; i <= n; i++) {
      const a = Math.PI + (Math.PI * i) / n;
      const [px, py] = [
        cx + Math.cos(a) * q * 0.5 * k,
        cy + Math.sin(a) * q * 0.62 * k * between(r, 0.92, 1.06),
      ];
      const w = q * k * between(r, 0.15, 0.2);
      d += i ? `A${fx(w)} ${fx(w)} 0 0 1 ${fx(px)} ${fx(py)}` : `M${fx(px)} ${fx(py)}`;
    }
    return area(`${d}Q${fx(cx)} ${fx(cy + q * 0.16 * k)} ${fx(cx - q * 0.5 * k)} ${fx(cy)}Z`, colour);
  };
  return (
    lump(x, y, 1, dark) +
    lump(x + q * 0.07, y - q * 0.1, 0.78, mid) +
    lump(x + q * 0.17, y - q * 0.27, 0.42, lit, 5)
  );
}

/** A palm on the shore, its foot at (x, y), `tall` px high, leaning `lean` px to the side: { trunk, crown: its leaves, about its top `at` }. */
function shorePalm(r, x, y, tall, lean) {
  const at = [x + lean, y - tall];
  const trunk = line(
    `M${fx(x)} ${fx(y)}Q${fx(x + lean * 0.15)} ${fx(y - tall * 0.6)} ${fx(at[0])} ${fx(at[1])}`,
    '#8a6238',
    Math.max(1.2, tall * 0.055)
  );
  let crown = '';
  for (let i = 0; i < 9; i++) {
    const a = -190 + i * 25 + between(r, -7, 7); // (0: to the right, -90: up)
    const long = tall * between(r, 0.4, 0.52);
    const [c, s] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
    const [ex, ey] = [c * long, s * long * 0.62 + long * 0.42];
    const [mx, my] = [c * long * 0.62, s * long * 0.85 - long * 0.06];
    crown += area(
      `M0 0Q${fx(mx)} ${fx(my - long * 0.1)} ${fx(ex)} ${fx(ey)}Q${fx(mx * 0.86)} ${fx(my + long * 0.17)} 0 0Z`,
      c > 0.1 ? '#4fb05f' : i % 2 ? '#2b8450' : '#38975a'
    );
  }
  return { trunk, crown, at };
}

/**
 * The island, with its beach on the water at (cx, y), `w` px wide, in the order its pieces lie: { behind: its
 * mountain; woods: [{ box, art }], treetops that sway together; front: the beach, rocks and trunks; crowns: [{ at, art, tall }], the
 * palms' leaves, each about the top of its trunk }.
 */
function island(r, cx, y, w) {
  /** A place on it: parts of its width from its middle, and up from the water. */
  const at = (u, v) => [cx + u * w, y - v * w];
  /** Land through these places, closed along the water. */
  const hill = (pts, colour) => {
    const all = pts.map(([u, v]) => at(u, v));
    return area(`${lumps(all)}V${fx(y)}H${fx(all[0][0])}Z`, colour);
  };
  let h = '';
  // its mountain, with the light on its right side
  h += hill(
    [[-0.36, 0], [-0.27, 0.07], [-0.17, 0.17], [-0.08, 0.27], [-0.03, 0.305], [0.02, 0.28], [0.1, 0.2], [0.22, 0.11], [0.36, 0.03], [0.4, 0]],
    'url(#by-hill)'
  ); // prettier-ignore
  h += area(
    `M${at(-0.03, 0.3).map(fx).join(' ')}L${at(-0.05, 0.22).map(fx).join(' ')}L${at(-0.01, 0.17).map(fx).join(' ')}L${at(-0.045, 0.1).map(fx).join(' ')}L${at(0.0, 0).map(fx).join(' ')}H${fx(at(-0.36, 0)[0])}Q${at(-0.26, 0.06).map(fx).join(' ')} ${at(-0.17, 0.17).map(fx).join(' ')}Q${at(-0.09, 0.27).map(fx).join(' ')} ${at(-0.03, 0.3).map(fx).join(' ')}Z`,
    '#3f7f74',
    0.55
  );
  // woods on its lower slopes: one row of treetops behind another, lighter the farther off
  const ROWS = [
    { n: 9, from: -0.3, to: 0.32, up: 0.06, high: 0.05, q: 0.1, c: ['#4d9478', '#5da583', '#7dbd90'] },
    { n: 10, from: -0.35, to: 0.37, up: 0.03, high: 0.036, q: 0.105, c: ['#2f8059', '#3d9362', '#5fb06d'] },
    { n: 11, from: -0.38, to: 0.385, up: 0.01, high: 0.014, q: 0.09, c: ['#1f6a49', '#2b7f50', '#4ba25a'] },
  ];
  const behind = h;
  h = '';
  const woods = [];
  for (const { n, from, to, up, high, q, c } of ROWS) {
    // (every other tree of a row sways with another gust)
    const lots = ['', ''];
    for (let i = 0; i <= n; i++) {
      const u = from + ((to - from) * i) / n;
      const v = up + high * Math.cos(((u * 1.15) / 0.42) * (Math.PI / 2)) * between(r, 0.7, 1.15);
      lots[i % 2] += treetop(r, ...at(u + between(r, -0.012, 0.012), v), w * q * between(r, 0.78, 1.3), c);
    }
    const [x, top] = at(-0.44, up + high + q * 0.9);
    for (const art of lots) woods.push({ box: [x, top, w * 0.88, y - top], art });
  }
  const crowns = [];
  // the beach, and the water breaking on it
  h += area(
    `M${at(-0.5, 0).map(fx).join(' ')}Q${at(-0.42, 0.016).map(fx).join(' ')} ${at(-0.3, 0.014).map(fx).join(' ')}T${at(0, 0.017).map(fx).join(' ')}T${at(0.34, 0.016).map(fx).join(' ')}Q${at(0.44, 0.012).map(fx).join(' ')} ${at(0.52, 0).map(fx).join(' ')}Z`,
    'url(#by-sand)'
  );
  // rocks at its left end
  for (const [u, v, q] of [[-0.47, 0.004, 0.026], [-0.44, 0.012, 0.034], [-0.405, 0.006, 0.022], [0.48, 0.003, 0.018]]) {
    const [x, ry] = at(u, v);
    h += poly([[x - q * w * 0.6, ry + q * w * 0.4], [x - q * w * 0.35, ry - q * w * 0.4], [x + q * w * 0.1, ry - q * w * 0.62], [x + q * w * 0.5, ry - q * w * 0.1], [x + q * w * 0.62, ry + q * w * 0.4]], 'fill:#6d7c7e');
    h += poly([[x + q * w * 0.1, ry - q * w * 0.62], [x + q * w * 0.5, ry - q * w * 0.1], [x + q * w * 0.62, ry + q * w * 0.4], [x + q * w * 0.12, ry + q * w * 0.4]], 'fill:#a5b1ab');
  } // prettier-ignore
  for (const [u, tall, lean] of [[-0.34, 0.11, -0.04], [-0.29, 0.135, 0.025], [0.2, 0.12, -0.03], [0.27, 0.15, 0.045], [0.33, 0.12, 0.06], [0.4, 0.1, 0.05]]) {
    const { trunk, crown, at: top } = shorePalm(r, ...at(u, 0.006), w * tall, w * lean);
    h += trunk;
    crowns.push({ at: top, art: crown, tall: w * tall });
  } // prettier-ignore
  h += line(
    `M${at(-0.5, -0.002).map(fx).join(' ')}H${fx(at(0.52, 0)[0])}`,
    '#ffffff',
    Math.max(1.2, w * 0.006),
    0.9
  );
  h += line(
    `M${at(-0.44, -0.011).map(fx).join(' ')}H${fx(at(0.4, 0)[0])}`,
    '#c9f3ee',
    Math.max(1, w * 0.004),
    0.7
  );
  return { behind, woods, front: h, crowns };
}

/**
 * A row of swells right across the window, which roll by: their crests about `y`, each `long` px from one to the
 * next and `amp` high, filled down to `foot` in `colour`, the light on their crests in `lit`. late: how much of one it
 * starts further along. It's a whole one longer than the window, for it moves by one and starts again.
 */
function swells(W, y, foot, long, amp, colour, lit, late) {
  let d = '';
  let shine = '';
  let foam = '';
  const from = -long * late;
  // (the foam is on every other one: so it moves by two)
  const n = 2 * Math.ceil((W + long * (2 + late)) / (2 * long));
  for (let i = 0; i < n; i++) {
    const x = from + i * long;
    // (steep in front, long behind: they run from right to left)
    d += `C${fx(x + long * 0.2)} ${fx(y - amp * 0.1)} ${fx(x + long * 0.28)} ${fx(y - amp)} ${fx(x + long * 0.4)} ${fx(y - amp)}S${fx(x + long * 0.78)} ${fx(y + amp * 0.18)} ${fx(x + long)} ${fx(y)}`;
    shine += `M${fx(x + long * 0.24)} ${fx(y - amp * 0.56)}Q${fx(x + long * 0.33)} ${fx(y - amp * 1.04)} ${fx(x + long * 0.44)} ${fx(y - amp * 0.97)}T${fx(x + long * 0.66)} ${fx(y - amp * 0.42)}`;
    if (i % 2)
      foam += `M${fx(x + long * 0.3)} ${fx(y - amp * 0.78)}Q${fx(x + long * 0.37)} ${fx(y - amp * 1.12)} ${fx(x + long * 0.47)} ${fx(y - amp * 0.9)}Q${fx(x + long * 0.39)} ${fx(y - amp * 0.82)} ${fx(x + long * 0.3)} ${fx(y - amp * 0.78)}Z`;
  }
  const top = y - amp * 1.3;
  return part(
    'by-swells',
    [from, top, n * long, foot - top],
    area(`M${fx(from)} ${fx(y)}${d}V${fx(foot)}H${fx(from)}Z`, colour) +
      line(shine, lit, Math.max(1, amp * 0.2), 0.75) +
      area(foam, '#ffffff', 0.95),
    { '--far': `${fx(-2 * long)}px`, '--up': `${fx(amp * 0.2)}px` }
  );
}

/** The island's treetops (its `woods`), leaning in the wind one lot after another. */
const leaning = (woods) =>
  woods
    // (one lot)
    .map(({ box: at, art }, i) =>
      part('by-woods', at, art, {
        '--turn': deg(1.7 + (i % 3) * 0.35),
        '--d': `${fx(3.1 + ((i * 7) % 5) * 0.32)}s`,
        '--delay': `${fx(-i * 1.37)}s`,
      })
    )
    .join('');

/** Its palms' leaves (`crowns`), waving about the tops of their trunks. */
const waving = (crowns) =>
  crowns
    // (one palm's)
    .map(({ at: [x, y], art, tall }, i) => {
      const q = tall * 0.62;
      return part('by-crown', [x - q, y - q, q * 2, q * 2], put(art, x, y, 1), {
        '--d': `${fx(2.6 + (i % 3) * 0.4)}s`,
        '--delay': `${fx(-i * 0.9)}s`,
      });
    })
    .join('');

/** Light on the water: `n` short dashes between y0 (the horizon) and y1, longer the nearer they are. */
function glints(r, x0, x1, y0, y1, n, long) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const t = r() ** 1.5;
    const l = long * (0.18 + t) * between(r, 0.5, 1.2);
    d += `M${fx(between(r, x0, x1) - l / 2)} ${fx(y0 + 2 + (y1 - y0) * t)}h${fx(l)}`;
  }
  return d;
}

/** The ship's side as we see it from its deck: a rail on turned balusters, on a low wall of planks. */
function starboardRail(r, { W, M, cap, mid, foot }, c) {
  const t = M * 0.03; // how thick the rail is
  const step = M * 0.058;
  const every = 7; // (a post after so many balusters)
  const posts = [];
  const xs = [];
  const n = Math.ceil(W / step) + 1;
  const off = ((W * 0.66) % step) - step;
  const first = Math.round((W * 0.66 - off) / step) % every;
  for (let i = 0; i <= n + 1; i++) (i % every === first ? posts : xs).push(off + i * step);
  let h = balusters(xs, cap + t, mid, M * 0.032, c);
  // the wall under them: two broad planks, and the edge they stand on
  h += box(-6, mid, W + 12, foot - mid, 'url(#by-face)');
  h += line(`M-6 ${fx(mid + (foot - mid) * 0.52)}H${fx(W + 6)}`, c.railDark, 1.6, 0.9);
  h +=
    box(-6, mid - M * 0.006, W + 12, M * 0.016, c.railLit) +
    box(-6, mid + M * 0.006, W + 12, M * 0.006, c.railDark, 0, 0.8);
  // (where the water runs off: a slot by each post)
  for (const x of posts)
    h +=
      box(x + step * 2.4, foot - M * 0.03, step * 1.7, M * 0.017, '#2c6f80', M * 0.006) +
      box(x + step * 2.4, foot - M * 0.03, step * 1.7, M * 0.006, c.railDark, M * 0.003);
  // the posts
  const pw = M * 0.05;
  for (const x of posts) {
    h += box(x - pw / 2, cap + t * 0.6, pw, foot - cap - t * 0.6, c.rail);
    h += box(x - pw / 2, cap + t * 0.6, pw * 0.26, foot - cap - t * 0.6, c.railDark, 0, 0.7);
    h += box(x + pw * 0.24, cap + t * 0.6, pw * 0.16, foot - cap - t * 0.6, c.railLit, 0, 0.6);
    h += box(
      x - pw * 0.22,
      cap + (foot - cap) * 0.34,
      pw * 0.44,
      (foot - cap) * 0.4,
      c.railDark,
      pw * 0.08,
      0.5
    );
  }
  // the rail: its top, which the sun is on, and its face
  h += box(-6, cap - t * 0.55, W + 12, t * 0.62, c.railLit);
  h += line(`M-6 ${fx(cap - t * 0.5)}H${fx(W + 6)}`, '#ffe2b0', 1.4, 0.8);
  h += box(-6, cap, W + 12, t, 'url(#by-face)');
  h += line(`M-6 ${fx(cap + t)}H${fx(W + 6)}`, c.railDark, 1.6);
  let grain = '';
  for (let i = 0; i < W / 40; i++)
    grain += `M${fx(r() * W)} ${fx(cap - t * between(r, 0.1, 0.42))}h${fx(between(r, 14, 50))}`;
  h += line(grain, c.rail, 1, 0.5);
  return { h, posts, t, pw };
}

/** What the years have done to the deck and the rail: each has marks of its own (the same ones each time). */
function starboardWear({ W, M, cap, mid, foot }, H, hz, { t }, c) {
  const r = seeded(7);
  const many = Math.max(1, W / M); // (a wider window has more of it)
  const { at, spot, plank } = deckPlaces(r, { cx: W / 2, W, y0: foot, y1: H, hz, n: DECK_ROWS });
  let h = wear(
    r,
    at,
    spot,
    plank,
    { worn: 4 * many, knots: 3 * many, cracks: 4 * many, nicks: 5 * many, scuffs: 4 * many },
    c
  );
  // (a mended plank)
  const from = W * (W > M ? 0.12 : 0.24);
  h += mended(at, [from, from + M * 0.3], [plank * 4, plank * 5], M * 0.0042, c);
  // the front of the rail, and of the two planks of the wall under it
  h += wear(
    r,
    (a, b) => [a, cap + b],
    () => [r() * W, t * 0.5],
    t,
    { cracks: 3 * many, nicks: 5 * many },
    c
  );
  const wall = foot - mid;
  h += wear(
    r,
    (a, b) => [a, mid + b],
    () => [r() * W, wall * (r() < 0.5 ? 0.35 : 0.72)],
    wall * 0.42,
    { knots: 2 * many, cracks: 3 * many, nicks: 4 * many, scuffs: 2 * many },
    c
  );
  // the rail's top, worn pale where hands and ropes go over it
  let pale = '';
  for (let i = 0; i < 4 * many; i++)
    pale += `M${fx(r() * W)} ${fx(cap - t * 0.24)}h${fx(M * between(r, 0.06, 0.16))}`;
  return h + line(pale, '#ffe6bd', t * 0.3, 0.34) + chips(r, 0, W, cap, M * 0.014, 4 * many, c);
}

/** What the rail does to the sunlight on the deck: its shadow, lying towards us and to the left. */
function railShadow({ W, M, foot }, { posts, t }, reach) {
  const step = M * 0.058;
  const lean = -reach * 0.62;
  let d = '';
  for (let x = posts[0] - step * 8; x < W + reach; x += step) {
    const w = posts.some((p) => Math.abs(p - x) < 1) ? M * 0.05 : M * 0.024;
    d += `M${fx(x - w / 2)} ${fx(foot)}h${fx(w)}L${fx(x + w * 0.75 + lean)} ${fx(foot + reach)}h${fx(-w * 1.5)}Z`;
  }
  const band = t * 1.5;
  d += `M-6 ${fx(foot + reach - 1)}H${fx(W + 6)}v${fx(band)}H-6Z`;
  return area(d, '#5a2f16', 0.24) + box(-6, foot, W + 12, M * 0.016, '#3f1f0d', 0, 0.35);
}

/**
 * Shrouds: tarred ropes from the ship's side (their feet at `feet`, [x, y] each) up to the mast, where
 * they'd meet at `top`, with the ratlines between them that the crew climbs by.
 */
function shrouds(feet, top, w, c, gap) {
  /** A place on the i-th: t from its foot (0) to where they meet (1). */
  const on = (i, t) => feet[i].map((from, k) => from + (top[k] - from) * t);
  let up = '';
  for (let i = 0; i < feet.length; i++) up += `M${on(i, 0).map(fx).join(' ')}L${on(i, 1).map(fx).join(' ')}`;
  let across = '';
  for (let t = gap; t < 0.97; t += gap * (1 - t * 0.55)) {
    const pts = feet.map((_, i) => on(i, t));
    for (let i = 1; i < pts.length; i++) {
      const [[x0, y0], [x1, y1]] = [pts[i - 1], pts[i]];
      across += `M${fx(x0)} ${fx(y0)}Q${fx((x0 + x1) / 2)} ${fx((y0 + y1) / 2 + (x1 - x0) * 0.09)} ${fx(x1)} ${fx(y1)}`;
    }
  }
  let h =
    line(across, c.tar, w * 0.55) +
    line(up, c.tar, w) +
    `<path d="${up}" transform="translate(${fx(w * 0.2)} 0)" style="stroke:${c.tarLit};stroke-width:${fx(w * 0.3)}"/>`;
  // the deadeyes at their feet: a block above and one below, and the lines between them
  for (let i = 0; i < feet.length; i++) {
    const [x, by] = on(i, 0.045);
    const [fxAt, y] = feet[i];
    const q = w * 1.9;
    h += line(
      [-0.5, 0, 0.5].map((k) => `M${fx(x + k * q)} ${fx(by)}L${fx(fxAt + k * q)} ${fx(y)}`).join(''),
      c.rope,
      w * 0.32
    );
    for (const [ox, oy] of [
      [x, by],
      [fxAt, y - q * 0.4],
    ]) {
      h += oval(ox, oy, q, c.railDark) + oval(ox + q * 0.12, oy - q * 0.12, q * 0.72, c.rail);
      for (const [a, b] of [
        [-0.34, 0.2],
        [0.34, 0.2],
        [0, -0.34],
      ])
        h += oval(ox + a * q, oy + b * q, q * 0.14, '#2a1406');
    }
  }
  return h;
}

/** The mast on our right, its middle at x and `w` px thick, from the top of the window to its foot at y: iron hoops, a collar of pins, and rope. */
function mast(x, w, y, c) {
  let h = oval(x, y + w * 0.05, w * 0.86, '#3f1f0d', w * 0.2, 0.35);
  h += area(
    `M${fx(x - w * 0.47)} -4H${fx(x + w * 0.47)}L${fx(x + w * 0.53)} ${fx(y)}Q${fx(x)} ${fx(y + w * 0.2)} ${fx(x - w * 0.53)} ${fx(y)}Z`,
    'url(#by-mast)'
  );
  let cracks = '';
  for (const [a, b, l] of [[-0.2, 0.12, 0.2], [0.05, 0.3, 0.14], [0.25, 0.2, 0.22], [-0.05, 0.55, 0.12], [-0.3, 0.62, 0.1], [0.3, 0.6, 0.12]]) cracks += `M${fx(x + a * w)} ${fx(y * b)}v${fx(y * l)}`; // prettier-ignore
  h += line(cracks, c.railDark, 1.2, 0.5);
  // (its own marks, along its grain: up and down)
  const own = seeded(11);
  h += wear(
    own,
    (a, b) => [x + b, a],
    () => [between(own, 0.02, 0.66) * y, 0],
    w * 0.92,
    { worn: 3, knots: 3, cracks: 5, nicks: 6, scuffs: 3 },
    c
  );
  /** Something round it: from the height a to b, in these colours. */
  const hoop = (a, b, colour, lit) => {
    const k = w * 0.55;
    const sag = w * 0.13;
    const d = `M${fx(x - k)} ${fx(a)}Q${fx(x)} ${fx(a + sag * 2)} ${fx(x + k)} ${fx(a)}V${fx(b)}Q${fx(x)} ${fx(b + sag * 2)} ${fx(x - k)} ${fx(b)}Z`;
    return (
      area(d, colour) +
      line(`M${fx(x - k)} ${fx(a)}Q${fx(x)} ${fx(a + sag * 2)} ${fx(x + k)} ${fx(a)}`, lit, 1.6)
    );
  };
  for (const at of [0.08, 0.31, 0.5]) h += hoop(y * at, y * at + w * 0.12, c.iron, c.ironLit);
  // rope wound round it
  for (let i = 0; i < 7; i++) {
    const ry = y * 0.2 + i * w * 0.095;
    h += rope(
      `M${fx(x - w * 0.54)} ${fx(ry)}Q${fx(x)} ${fx(ry + w * 0.27)} ${fx(x + w * 0.54)} ${fx(ry)}`,
      w * 0.1,
      c
    );
  }
  // the collar, with its pins and their coils
  const cy = y * 0.735;
  h += hoop(cy, cy + w * 0.2, c.rail, c.railLit);
  for (const [u, long] of [[-0.42, 1.0], [0.0, 1.15], [0.42, 1.0]]) {
    const [px, py] = [x + u * w, cy + w * (0.24 - Math.abs(u) * 0.26)];
    h += line(`M${fx(px)} ${fx(py - w * 0.2)}V${fx(py + w * 0.26)}`, c.railDark, w * 0.085) + line(`M${fx(px + w * 0.015)} ${fx(py - w * 0.2)}V${fx(py - w * 0.02)}`, c.railLit, w * 0.04);
    h += hungCoil(px, py - w * 0.02, w * 0.36 * long, c);
  } // prettier-ignore
  return h;
}

/** The foot of a sail that fills the top right corner: from (x0, 0) at the top to (W, y1) at the side. */
function sailCorner(x0, W, y1, M, c) {
  const clew = [W * 0.985, y1];
  // (its edge bellies down between the two)
  const edge = `M${fx(x0)} -4C${fx(x0 + (W - x0) * 0.2)} ${fx(y1 * 0.72)} ${fx(x0 + (W - x0) * 0.62)} ${fx(y1 * 1.02)} ${clew.map(fx).join(' ')}`;
  let h = area(`${edge}L${fx(W + 6)} ${fx(y1 * 0.98)}V-4Z`, 'url(#by-sail)');
  // its seams, and the shade in its folds
  let seams = '';
  for (let i = 1; i < 7; i++) {
    const t = i / 7;
    const u = 1 - t;
    /** The point t of the way along that edge (one of its coordinates). */
    const on = (a, b, d, e) => u ** 3 * a + 3 * u * u * t * b + 3 * u * t * t * d + t ** 3 * e;
    const [ex, ey] = [
      on(x0, x0 + (W - x0) * 0.2, x0 + (W - x0) * 0.62, clew[0]),
      on(-4, y1 * 0.72, y1 * 1.02, clew[1]),
    ];
    seams += `M${fx(ex)} ${fx(ey)}Q${fx(ex + M * 0.03)} ${fx(ey * 0.4)} ${fx(ex + M * 0.045)} -4`;
  }
  h += line(seams, '#d8c095', 1.3, 0.8);
  h += `<path d="${edge}" transform="translate(${fx(M * 0.012)} ${fx(-M * 0.02)})" style="stroke:#d8c095;stroke-width:1.2"/>`;
  h += rope(edge, M * 0.011, c);
  return { h, clew };
}

/** Starboard Serenity: the view over the starboard rail by day: a sea that rolls by, and an island whose treetops sway. */
function starboard(r) {
  const { W, H, M, wide } = view();
  const c = HOURS.day;
  const hz = H * (wide ? 0.42 : 0.415);
  const cap = H * (wide ? 0.655 : 0.625);
  const mid = cap + M * (wide ? 0.115 : 0.125);
  const foot = mid + M * (wide ? 0.065 : 0.075);
  const side = { W, M, cap, mid, foot };
  let h = dayPaint();
  h += el('bg-glow', {
    background: `linear-gradient(#5fb4e6, #9ad4ee ${fx((hz / H) * 55)}%, #dff4f6 ${fx((hz / H) * 100)}%)`,
  });

  // ---- the sky: the sun's glow from the upper right, and clouds going by, the far ones slower ----
  h += strip(oval(W * (wide ? 0.7 : 0.8), H * 0.03, M * 0.75, 'url(#by-sun)'), 0, hz);
  const clouds = wide
    ? [[0.5, 0.31, 0.2], [0.93, 0.33, 0.2], [0.3, 0.35, 0.13], [0.13, 0.24, 0.24], [0.44, 0.17, 0.3], [0.7, 0.25, 0.26]]
    : [[0.2, 0.355, 0.3], [0.96, 0.35, 0.3], [0.52, 0.32, 0.22], [0.8, 0.255, 0.5], [0.24, 0.215, 0.56], [0.62, 0.115, 0.46]]; // prettier-ignore
  const heaps = clouds.map(([x, y, w]) => put(heap(r, (wide ? W * 0.8 : W) * w), W * x, H * y, 1));
  h += band('by-clouds', { '--far': `${fx(-W * 0.035)}px`, '--d': '70s' }, heaps.slice(0, 3).join(''), H * 0.2, hz); // prettier-ignore
  h += band(
    'by-clouds',
    { '--far': `${fx(-W * 0.085)}px`, '--d': '64s' },
    heaps.slice(3).join(''),
    0,
    H * 0.27
  );

  // ---- the sea, a far islet, and the island ----
  let sea = box(-6, hz, W + 12, mid - hz, 'url(#by-sea)');
  const isletX = W * (wide ? 0.36 : 0.16);
  sea += area(
    `M${fx(isletX - M * 0.13)} ${fx(hz)}Q${fx(isletX - M * 0.07)} ${fx(hz - M * 0.035)} ${fx(isletX - M * 0.02)} ${fx(hz - M * 0.042)}T${fx(isletX + M * 0.06)} ${fx(hz - M * 0.02)}T${fx(isletX + M * 0.15)} ${fx(hz)}Z`,
    'url(#by-far)'
  );
  sea += line(`M-6 ${fx(hz)}H${fx(W + 6)}`, '#d6f4f6', 1.4, 0.7);
  const iw = wide ? M * 0.72 : W * 0.72;
  const [ix, iy] = [W * (wide ? 0.63 : 0.62), hz + M * 0.022];
  // (the shallows round it, and what it does to the light on the water)
  sea += oval(ix, iy + M * 0.012, iw * 0.62, '#7fe0d3', M * 0.026, 0.65);
  const { behind, woods, front, crowns } = island(r, ix, iy, iw);
  h += strip(sea + behind, hz - M * 0.27, mid + 2);
  h += leaning(woods);
  // (light on the water: half of it comes and goes)
  const lights = [0, 1].map(() => line(glints(r, 0, W, hz, mid, Math.round(W / 18), M * 0.07), '#ffffff', 1.3, 0.8)); // prettier-ignore
  h += strip(front + `<g style="opacity:.6">${lights[0]}</g>`, hz - M * 0.16, mid + 2);
  h += waving(crowns);
  h += band('by-glints', {}, lights[1], hz, mid);

  // ---- the swells, and gulls over them ----
  const deep = mid - hz;
  const ROWS = [
    [0.2, 0.1, 0.02, '#36a9c6', '#a8e6ea'],
    [0.36, 0.16, 0.035, '#2fa2c0', '#b4ecec'],
    [0.56, 0.24, 0.055, '#2a9aba', '#c3f1ef'],
    [0.8, 0.34, 0.08, '#238fb0', '#d2f6f3'],
  ];
  ROWS.forEach(([at, long, amp, colour, lit], i) => {
    // (each goes down to where the next one hides it)
    const next = ROWS[i + 1];
    const down = next ? hz + deep * next[0] + M * next[2] * 0.5 : mid + 2;
    h += swells(W, hz + deep * at, down, M * long, M * amp * 0.5, colour, lit, i * 0.31);
    // (a win's dolphins leap from behind the nearest one)
    if (i === 2) h += '<div class="bg-full by-water"></div>';
  });
  const [gx, gy] = [W * (wide ? 0.44 : 0.36), H * (wide ? 0.25 : 0.29)];
  h += part(
    'by-gulls',
    [gx - M * 0.03, gy - M * 0.06, M * 0.17, M * 0.09],
    gulls([
      [gx, gy, M * 0.026],
      [gx + M * 0.07, gy - M * 0.035, M * 0.019],
      [gx + M * 0.115, gy + M * 0.012, M * 0.015],
    ]),
    { '--x': `${fx(M * 0.16)}px`, '--y': `${fx(-M * 0.05)}px` }
  );

  // ---- the ship: the shrouds, up from outside the rail; its side, the deck, and what's on it ----
  const feet = (wide ? [0.03, 0.075, 0.12, 0.165] : [-0.02, 0.08, 0.18, 0.28]).map((x) => [
    x * W,
    cap - M * 0.005,
  ]);
  const apex = wide ? [W * 0.3, -H * 0.5] : [W * 0.52, -H * 0.42];
  let ship = shrouds(feet, apex, M * (wide ? 0.0085 : 0.0115), c, wide ? 0.05 : 0.047);
  const rail = starboardRail(r, side, c);
  ship += rail.h;
  ship += deckAcross(r, W, foot, H, hz, c) + starboardWear(side, H, hz, rail, c);
  ship += railShadow(side, rail, M * 0.13);
  const { onRail, sail, near } = mastAndLines({ ...side, H, wide, hz, c, rail });
  h += stays(screen(ship + onRail)) + sail + screen(near);
  layout.starboard = { M, wide, hz, cap, deep };
  return `<div class="bg-full by-aboard">${h}</div>`;
}

/** Gulls a long way off: [x, y, how wide] each. */
const gulls = (list) =>
  list
    .map(
      // (one gull)
      ([x, y, w]) =>
        area(
          `M${fx(x - w)} ${fx(y - w * 0.16)}Q${fx(x - w * 0.52)} ${fx(y - w * 0.5)} ${fx(x)} ${fx(y)}Q${fx(x + w * 0.5)} ${fx(y - w * 0.56)} ${fx(x + w)} ${fx(y - w * 0.3)}Q${fx(x + w * 0.52)} ${fx(y - w * 0.3)} ${fx(x + w * 0.1)} ${fx(y + w * 0.14)}Q${fx(x)} ${fx(y + w * 0.24)} ${fx(x - w * 0.1)} ${fx(y + w * 0.12)}Q${fx(x - w * 0.5)} ${fx(y - w * 0.26)} ${fx(x - w)} ${fx(y - w * 0.16)}Z`,
          '#ffffff'
        ) +
        line(
          `M${fx(x - w * 0.94)} ${fx(y - w * 0.17)}l${fx(w * 0.16)} ${fx(-w * 0.1)}M${fx(x + w * 0.94)} ${fx(y - w * 0.31)}l${fx(-w * 0.18)} ${fx(-w * 0.03)}`,
          '#4b5a68',
          Math.max(1, w * 0.07)
        )
    )
    .join('');

/** A hatch in the deck with a grating over it: its far edge at y0, its near one at y1, `half` px to each side of cx at the near one. hz: the horizon's height; W: the window's width. */
function hatch(cx, y0, y1, half, hz, W, c) {
  /** A place on it: u from its left (-1) to its right (1), v from its far edge (0) to its near one (1). */
  const at = (u, v, lift = 0) => {
    const d = 1 / (1 / (y0 - hz) + (1 / (y1 - hz) - 1 / (y0 - hz)) * v);
    const k = d / (y1 - hz);
    return [W / 2 + (cx - W / 2 + u * half) * k, hz + d - lift * k];
  };
  /** A four-sided piece of it, from (u0, v0) to (u1, v1). */
  const slab = (u0, v0, u1, v1, colour, lift = 0) =>
    poly([at(u0, v0, lift), at(u1, v0, lift), at(u1, v1, lift), at(u0, v1, lift)], `fill:${colour}`);
  const rise = (y1 - y0) * 0.13;
  let h = poly(
    [at(-1.1, 0.0), at(1.02, 0), at(1.02, 1.06), at(-1.12, 1.07)],
    'fill:#3f1f0d;fill-opacity:.35'
  );
  // its frame: the near side of it, then its top, and the dark below
  h += poly([at(-1, 1, rise), at(1, 1, rise), at(1, 1), at(-1, 1)], 'fill:url(#by-face)');
  h += slab(-1, 0, 1, 1, c.railLit, rise) + slab(-0.87, 0.1, 0.87, 0.9, '#2b1408', rise);
  const N = 7;
  for (let i = 0; i < N; i++) {
    const u = -0.87 + (1.74 * (i + 0.5)) / N;
    h += slab(u - 0.045, 0.1, u + 0.045, 0.9, c.rail, rise);
  }
  for (let i = 0; i < 5; i++) {
    const v = 0.1 + (0.8 * (i + 0.5)) / 5;
    h +=
      slab(-0.87, v - 0.034, 0.87, v + 0.034, c.plankDark, rise) +
      slab(-0.87, v - 0.034, 0.87, v - 0.014, c.plankLit, rise);
  }
  return h;
}

/**
 * What's nearest to us in Starboard Serenity, in three lots, the first behind the others: { onRail: the lantern and coils of rope on the
 * rail; sail: the corner of the sail, a part that moves; near: its line, the mast, and things on the deck }.
 */
function mastAndLines({ W, H, M, wide, cap, foot, hz, c, rail }) {
  let h = '';
  // the green lantern, for starboard, on the rail
  const lx = rail.posts.reduce((a, b) => (Math.abs(b - W * 0.66) < Math.abs(a - W * 0.66) ? b : a));
  const k = (M * 0.125) / 100;
  h += oval(lx, cap - 40 * k, 105 * k, 'url(#by-green)');
  h += put(lantern('#2fae62', '#c8ffd2', c), lx, cap - rail.t * 0.5 - 99 * k, k);
  /** A pin through the rail at x, with a coil of rope on it. */
  const pinned = (x) =>
    line(`M${fx(x)} ${fx(cap - rail.t)}V${fx(cap + rail.t * 1.9)}`, c.railDark, M * 0.011) +
    line(`M${fx(x + 1)} ${fx(cap - rail.t)}V${fx(cap - rail.t * 0.5)}`, c.railLit, M * 0.006) +
    hungCoil(x, cap + rail.t * 0.2, M * 0.055, c);
  for (const x of wide ? [0.212, 0.24] : [0.38, 0.455]) h += pinned(x * W);
  const mx = W * (wide ? 0.945 : 1.0);
  const mw = M * (wide ? 0.15 : 0.16);
  const my = foot + (H - foot) * (wide ? 0.46 : 0.34);
  const [sx, sy] = [W * (wide ? 0.56 : 0.3), H * (wide ? 0.24 : 0.15)];
  const { h: cloth, clew } = sailCorner(sx, W, sy, M, c);
  const sail = part('by-sail', [sx, 0, W - sx, sy], cloth);
  const onRail = h;
  h = '';
  // the line from the sail's corner to the rail
  const px = W * (wide ? 0.8 : 0.83);
  h +=
    rope(
      `M${clew.map(fx).join(' ')}Q${fx(W * (wide ? 0.85 : 0.87))} ${fx(H * 0.44)} ${fx(px)} ${fx(cap - rail.t)}`,
      M * 0.011,
      c
    ) + pinned(px);
  h += mast(mx, mw, my, c);
  // on the deck: a coil of rope, and where it's deep enough a hatch
  if (!wide) h += hatch(W * 0.46, foot + (H - foot) * 0.5, foot + (H - foot) * 0.92, W * 0.36, hz, W, c);
  h += flatCoil(
    W * (wide ? 0.13 : 0.14),
    foot + (H - foot) * (wide ? 0.5 : 0.24),
    M * (wide ? 0.09 : 0.095),
    0.34,
    c
  );
  return { onRail, sail, near: h };
}

// ======================================================================
// Portbound
// ======================================================================

/** What Portbound is painted with: its gradients. */
const duskPaint = () =>
  defs(
    lin('by-sea', [
      [0, '#e58a6e'],
      [0.1, '#a75f80'],
      [0.4, '#604678'],
      [1, '#392b57'],
    ]) +
      lin('by-far', [
        [0, '#8a5a87'],
        [1, '#b8707f'],
      ]) +
      lin('by-near', [
        [0, '#57407a'],
        [1, '#3d2c5c'],
      ]) +
      lin(
        'by-mast',
        [
          [0, '#3a2036'],
          [0.35, '#6d3d49'],
          [0.75, '#8d5150'],
          [1, '#452539'],
        ],
        [0, 0, 1, 0]
      ) +
      lin('by-face', [
        [0, '#77434a'],
        [0.5, '#54303f'],
        [1, '#38203a'],
      ]) +
      lin('by-canvas', [
        [0, '#8c6a80'],
        [0.55, '#a87c84'],
        [1, '#f0aa7e'],
      ]) +
      lin('by-helm', [
        [0, '#d98450'],
        [0.4, '#9b5140'],
        [1, '#5b2c36'],
      ]) +
      rad('by-sun', [
        [0, '#fff3cf', 0.95],
        [0.16, '#ffd08a', 0.75],
        [0.5, '#ff9a68', 0.3],
        [1, '#ff8a66', 0],
      ]) +
      rad('by-warm', [
        [0, '#ffe6a6', 0.85],
        [0.35, '#ffb35c', 0.36],
        [1, '#ff9a4a', 0],
      ]) +
      rad('by-green', [
        [0, '#a6ffc6', 0.8],
        [0.35, '#54e08c', 0.34],
        [1, '#54e08c', 0],
      ]) +
      rad('by-red', [
        [0, '#ffb0a0', 0.85],
        [0.35, '#ff5a4e', 0.36],
        [1, '#ff5a4e', 0],
      ])
  );

/** A long flat cloud of the evening, `w` px wide about (x, y): dark above, and lit from below where the sun is. */
function streak(r, x, y, w, dark, lit) {
  const tall = w * between(r, 0.05, 0.08);
  /** One lens of it, `k` as long, moved by (dx, dy). */
  const lens = (k, dx, dy, colour, o) => {
    const [cx, cy, half] = [x + dx, y + dy, (w / 2) * k];
    return area(
      `M${fx(cx - half)} ${fx(cy)}C${fx(cx - half * 0.5)} ${fx(cy - tall * k)} ${fx(cx - half * 0.2)} ${fx(cy - tall * 1.3 * k)} ${fx(cx)} ${fx(cy - tall * k)}S${fx(cx + half * 0.6)} ${fx(cy - tall * 0.8 * k)} ${fx(cx + half)} ${fx(cy - tall * 0.1)}C${fx(cx + half * 0.5)} ${fx(cy + tall * 0.35)} ${fx(cx - half * 0.4)} ${fx(cy + tall * 0.3)} ${fx(cx - half)} ${fx(cy)}Z`,
      colour,
      o
    );
  };
  return (
    lens(1, 0, tall * 0.16, lit, 0.95) +
    lens(0.98, 0, -tall * 0.1, dark, 0.95) +
    lens(0.52, -w * 0.2, -tall * 0.6, dark, 0.8) +
    lens(0.4, w * 0.22, tall * 0.55, lit, 0.6)
  );
}

/**
 * The harbour town on its hill, from x0 to the right side of the window (x1), its quay on the water at y.
 * Its bell tower stays below `top`, where the sails are.
 * Returns { art, lights: its windows and lamps as [x, y, size] }, for the lights are drawn over it.
 */
function town(r, x0, x1, y, M, top = 0) {
  const w = x1 - x0;
  /** How high the hill is, `t` of the way along (0 to 1). */
  const rise = (t) => M * (0.012 + 0.125 * Math.sin(Math.min(1, t * 1.08) * Math.PI * 0.5) ** 1.7);
  const lights = [];
  // the hills behind it
  let art = area(
    `${lumps(Array.from({ length: 9 }, (_, i) => [x0 - w * 0.25 + (w * 1.35 * i) / 8, y - M * (i ? 0.07 + 0.16 * Math.sin((i / 8) * 1.9) + 0.02 * Math.sin(i * 2.4) : 0)]))}V${fx(y)}Z`,
    'url(#by-far)'
  );
  art += area(
    `${lumps(Array.from({ length: 11 }, (_, i) => [x0 + (w * 1.04 * i) / 10, i ? y - rise(i / 10) - M * 0.012 : y]))}V${fx(y)}Z`,
    'url(#by-near)'
  );
  // the houses, row behind row, those at the top first
  const WALLS = ['#94668a', '#ab7282', '#7c5789', '#c08583', '#6d4e80'];
  const ROOFS = ['#5a2f56', '#6f3a55', '#4a2a55'];
  for (let row = 3; row >= 0; row--) {
    const s = M * (0.0285 - row * 0.003);
    for (let x = x0 + w * (0.05 + row * 0.13) + r() * s; x < x1 + s; x += s * between(r, 1.0, 1.7)) {
      const t = (x - x0) / w;
      const up = (rise(t) * (row + 0.05)) / 3.7;
      const foot = y - up;
      // (here and there trees, where a house could be)
      if (r() < 0.24) {
        art +=
          oval(x, foot - s * 0.3, s * 0.42, '#38285a', s * 0.46) +
          oval(x + s * 0.4, foot - s * 0.2, s * 0.32, '#433066', s * 0.36);
        continue;
      }
      const [hw, tall] = [s * between(r, 0.44, 0.66), s * between(r, 0.55, 0.95)];
      const deep = Math.min(tall + s * 0.7, y - foot + tall);
      art += box(x - hw, foot - tall, hw * 2, deep, pick(r, WALLS));
      art += box(x + hw * 0.35, foot - tall, hw * 0.65, deep, '#3b2752', 0, 0.32);
      art += poly(
        [
          [x - hw * 1.2, foot - tall],
          [x - hw * 0.5, foot - tall - s * 0.42],
          [x + hw * 0.5, foot - tall - s * 0.42],
          [x + hw * 1.2, foot - tall],
        ],
        `fill:${pick(r, ROOFS)}`
      );
      for (const u of [-0.5, 0, 0.5]) if (r() < 0.36) lights.push([x + u * hw, foot - tall * 0.55, s * 0.1]);
    }
  }
  // a bell tower over the roofs
  const [bx, by] = [x0 + w * 0.58, y - rise(0.58) * 0.62];
  const q = Math.min(M * 0.017, (by - top) / 12.4);
  art +=
    box(bx - q, by - q * 7, q * 2, q * 8, '#a77083') +
    box(bx + q * 0.2, by - q * 7, q * 0.8, q * 8, '#4a2f5e', 0, 0.45);
  art +=
    box(bx - q * 1.25, by - q * 7.3, q * 2.5, q * 0.5, '#d99a86') +
    box(bx - q * 0.85, by - q * 9.4, q * 1.7, q * 2.2, '#8a5a7e');
  art += area(
    `M${fx(bx - q * 0.5)} ${fx(by - q * 7.4)}v${fx(-q * 0.9)}a${fx(q * 0.5)} ${fx(q * 0.5)} 0 0 1 ${fx(q)} 0v${fx(q * 0.9)}Z`,
    '#ffcf7e'
  );
  art += poly(
    [
      [bx - q * 1.2, by - q * 9.3],
      [bx, by - q * 12.4],
      [bx + q * 1.2, by - q * 9.3],
    ],
    'fill:#5a2f56'
  );
  // the quay, with lamps, and the masts of the ships that lie there
  art +=
    box(x0 + w * 0.02, y - M * 0.012, w, M * 0.014, '#3a2852') +
    line(`M${fx(x0 + w * 0.02)} ${fx(y - M * 0.012)}H${fx(x1)}`, '#c07a78', 1, 0.7);
  for (let i = 0; i < 6; i++) lights.push([x0 + w * (0.07 + i * 0.17), y - M * 0.022, M * 0.0024]);
  let masts = '';
  for (const [t, k] of [[0.16, 0.8], [0.4, 1], [0.76, 0.9]]) {
    const [mx, u] = [x0 + w * t, M * 0.075 * k];
    art += area(`M${fx(mx - u * 0.62)} ${fx(y - u * 0.17)}Q${fx(mx)} ${fx(y - u * 0.05)} ${fx(mx + u * 0.66)} ${fx(y - u * 0.24)}L${fx(mx + u * 0.5)} ${fx(y + u * 0.05)}H${fx(mx - u * 0.5)}Z`, '#2c1c40');
    for (const [dx, tall] of [[-0.3, 0.95], [0.08, 1.25], [0.4, 0.85]]) {
      const x = mx + dx * u;
      masts += `M${fx(x)} ${fx(y - u * 0.1)}V${fx(y - u * tall)}M${fx(x - u * 0.17)} ${fx(y - u * tall * 0.8)}h${fx(u * 0.34)}M${fx(x - u * 0.22)} ${fx(y - u * tall * 0.55)}h${fx(u * 0.44)}`;
    }
  } // prettier-ignore
  art += line(masts, '#2c1c40', Math.max(1, M * 0.003));
  return { art, lights };
}

/** A little harbour light at the end of its breakwater: the wall comes in from x0, and the tower stands at (x, y). */
function harbourLight(x0, x, y, M) {
  const q = M * 0.011;
  let h = area(`M${fx(x0)} ${fx(y - q * 0.9)}L${fx(x + q * 2.2)} ${fx(y - q * 1.1)}L${fx(x + q * 3)} ${fx(y + 1)}H${fx(x0)}Z`, '#3a2852');
  h += line(`M${fx(x0)} ${fx(y - q * 0.9)}L${fx(x + q * 2.2)} ${fx(y - q * 1.1)}`, '#d08478', 1, 0.8);
  h += oval(x, y - q * 7.4, q * 9, 'url(#by-warm)');
  h += poly([[x - q, y - q], [x - q * 0.7, y - q * 6], [x + q * 0.7, y - q * 6], [x + q, y - q]], 'fill:#a86d80') + poly([[x + q * 0.1, y - q], [x + q * 0.1, y - q * 6], [x + q * 0.7, y - q * 6], [x + q, y - q]], 'fill:#4c3162;fill-opacity:.6');
  h += box(x - q * 1.05, y - q * 6.4, q * 2.1, q * 0.5, '#4c3162') + box(x - q * 0.55, y - q * 8, q * 1.1, q * 1.7, '#fff0bd') + poly([[x - q * 0.9, y - q * 8], [x, y - q * 9.3], [x + q * 0.9, y - q * 8]], 'fill:#4c3162');
  return h;
} // prettier-ignore

/** The deck as it is when we look along it: from the far edge at y0 down to y1, its planks running to the point straight ahead, (cx, hz). half: how far it goes to each side at y1. */
function deckAhead(r, cx, half, y0, y1, hz, n, c) {
  const k = (y0 - hz) / (y1 - hz);
  /** A place on it: u from its left edge (-1) to its right one, at the height y. */
  const at = (u, y) => [cx + (u * half * (y - hz)) / (y1 - hz), y];
  let h = poly([at(-1, y0), at(1, y0), at(1, y1), at(-1, y1)], `fill:${c.plank}`);
  let seams = '';
  let ends = '';
  for (let i = 0; i < n; i++) {
    const [u0, u1] = [-1 + (2 * i) / n, -1 + (2 * (i + 1)) / n];
    const tone = r();
    h += poly(
      [at(u0, y0), at(u1, y0), at(u1, y1), at(u0, y1)],
      `fill:${tone < 0.5 ? c.plankLit : c.plankDark};fill-opacity:${fx(Math.abs(tone - 0.5) * 0.8)}`
    );
    seams += `M${at(u0, y0).map(fx).join(' ')}L${at(u0, y1).map(fx).join(' ')}`;
    // (where a plank ends: as far apart as they'd look, going away)
    for (let d = r() * 0.5 + 0.1; d < 1; d += 0.55) {
      const y = hz + (y1 - hz) * (1 / (1 / k + (1 - 1 / k) * d));
      ends += `M${at(u0, y).map(fx).join(' ')}L${at(u1, y).map(fx).join(' ')}`;
    }
  }
  return h + line(seams, c.seam, 1.5, 0.85) + line(ends, c.seam, 1.4, 0.7);
}

/** A yard with its sail rolled up on it: its middle at (x, y), `half` px long to each side, `t` thick. */
function furled(r, x, y, half, t, c) {
  let h = area(
    `M${fx(x - half)} ${fx(y - t * 0.22)}Q${fx(x)} ${fx(y - t * 0.62)} ${fx(x + half)} ${fx(y - t * 0.22)}V${fx(y + t * 0.1)}Q${fx(x)} ${fx(y + t * 0.4)} ${fx(x - half)} ${fx(y + t * 0.1)}Z`,
    c.railDark
  );
  h += line(
    `M${fx(x - half)} ${fx(y - t * 0.16)}Q${fx(x)} ${fx(y - t * 0.52)} ${fx(x + half)} ${fx(y - t * 0.16)}`,
    c.tarLit,
    1.2,
    0.8
  );
  // the canvas, hanging in a roll between its ties
  const n = 9;
  const reach = half * 0.9;
  let roll = `M${fx(x - reach)} ${fx(y)}`;
  let folds = '';
  let ties = '';
  for (let i = 0; i < n; i++) {
    const [a, b] = [x - reach + (2 * reach * i) / n, x - reach + (2 * reach * (i + 1)) / n];
    const fat = t * (0.8 + 0.75 * Math.sin((Math.PI * (i + 0.5)) / n)) * between(r, 0.9, 1.1);
    roll += `Q${fx((a + b) / 2)} ${fx(y + fat * 1.5)} ${fx(b)} ${fx(y + t * 0.3)}`;
    folds += `M${fx(a + (b - a) * 0.12)} ${fx(y + t * 0.35)}Q${fx((a + b) / 2)} ${fx(y + fat * 0.72)} ${fx(b - (b - a) * 0.12)} ${fx(y + t * 0.32)}`;
    if (i) ties += `M${fx(a)} ${fx(y - t * 0.5)}Q${fx(a + t * 0.16)} ${fx(y)} ${fx(a)} ${fx(y + t * 0.42)}`;
  }
  roll += `L${fx(x + reach)} ${fx(y - t * 0.1)}Q${fx(x)} ${fx(y - t * 0.5)} ${fx(x - reach)} ${fx(y - t * 0.1)}Z`;
  return (
    h +
    area(roll, 'url(#by-canvas)') +
    line(folds, '#6b4c6c', 1.2, 0.6) +
    line(ties, c.ropeDark, Math.max(1.4, t * 0.13))
  );
}

/**
 * The ship's wheel, its rim 100 units from its middle at (0, 0) to its outer edge: eight spokes with their
 * handles past the rim, a brass band round it, and rope on the one that's up when we steer straight ahead.
 */
function helm(c) {
  // one spoke, straight up: half its outline, as [how far out, how wide]
  const spoke = [
    [16, 5], [30, 5], [33, 3.4], [44, 3.2], [54, 5.4], [62, 6], [70, 4.2], [73, 5.4], [88, 5.4], [102, 5.6], [104, 3.4], [107, 3], [112, 4.8], [119, 5.6], [126, 4.4], [129, 1.6],
  ]; // prettier-ignore
  /** The part of it between two sides (-1 its left edge, 1 its right). */
  const slice = (a, b) =>
    `M${[...spoke.map(([d, q]) => [a * q, -d]), ...spoke.map(([d, q]) => [b * q, -d]).reverse()].map(([x, y]) => `${fx(x)} ${fx(y)}`).join('L')}Z`;
  let spokes = '';
  let rimJoints = '';
  let studs = '';
  for (let i = 0; i < 8; i++) {
    const turn = i * 45;
    // (the light is ahead of us, low: it catches the upper side of each)
    const side = turn > 0 && turn < 180 ? -1 : 1;
    spokes += `<g transform="rotate(${turn})">${area(slice(-1, 1), '#7d4038')}${area(side < 0 ? slice(-1, -0.2) : slice(0.2, 1), '#c9734a', 0.8)}${area(slice(-0.12, 0.12), '#f0a468', 0.35)}</g>`;
    const a = ((turn + 22.5) * Math.PI) / 180;
    rimJoints += `M${fx(Math.sin(a) * 80.5)} ${fx(-Math.cos(a) * 80.5)}L${fx(Math.sin(a) * 99.5)} ${fx(-Math.cos(a) * 99.5)}`;
    for (const da of [-0.075, 0.075]) studs += ring(Math.sin(a + da) * 90, -Math.cos(a + da) * 90, 1.3);
  }
  /** A ring from q0 out from the middle to q1. */
  const hoop = (q0, q1, colour, o = 1) =>
    `<path d="${ring(0, 0, q0)}${ring(0, 0, q1)}" style="fill:${colour};fill-rule:evenodd;fill-opacity:${o}"/>`;
  let h = spokes;
  h += hoop(100, 80, '#4b2432') + hoop(98.6, 81.6, 'url(#by-helm)') + hoop(98.6, 96.4, '#ffc58a', 0.55);
  h += hoop(92.4, 87.6, c.brassDark) + hoop(91.9, 88.4, c.brass) + hoop(91.9, 90.9, c.brassLit, 0.8);
  h += line(rimJoints, '#4b2432', 1.4) + area(studs, '#4b2432', 0.7);
  // worn pale where hands hold it, and marks all round
  const own = seeded(14);
  /** Part of a circle about its middle: `q` out, from the angle a to b (degrees, 0 is up). */
  const arc = (q, a, b) =>
    `M${go(0, 0, a, q).map(fx).join(' ')}A${q} ${q} 0 0 1 ${go(0, 0, b, q).map(fx).join(' ')}`;
  h +=
    line(arc(95.6, 28, 62) + arc(95.6, 298, 332), '#ffd3a2', 4.2, 0.36) +
    line(arc(84.6, 34, 57) + arc(84.6, 303, 326), '#ffd3a2', 3, 0.3);
  let marks = '';
  for (let i = 0; i < 22; i++) {
    const [a, q] = [own() * 360, own() < 0.6 ? between(own, 93.6, 97.6) : between(own, 82.6, 86.6)];
    marks += arc(fx(q), a, a + between(own, 1.5, 6));
  }
  h += line(marks, '#4b2432', 0.9, 0.55);
  // the spokes' feet over the rim's inside, the hub and its plate
  h += oval(0, 0, 25, '#4b2432') + oval(0, 0, 23.4, 'url(#by-helm)') + hoop(20, 18.6, '#4b2432', 0.7);
  h += oval(0, 0, 14, c.brassDark) + oval(0, 0, 13, c.brass) + oval(-2.4, -3.4, 8, c.brassLit, 7, 0.55);
  h += area(
    Array.from(
      { length: 8 },
      (_, i) =>
        `M0 0L${fx(Math.sin((i * Math.PI) / 4 - 0.3) * 4)} ${fx(-Math.cos((i * Math.PI) / 4 - 0.3) * 4)}L${fx(Math.sin((i * Math.PI) / 4) * (i % 2 ? 8 : 11.4))} ${fx(-Math.cos((i * Math.PI) / 4) * (i % 2 ? 8 : 11.4))}Z`
    ).join(''),
    c.brassDark,
    0.9
  );
  // the rope on the spoke that's up
  for (let i = 0; i < 4; i++)
    h += rope(`M-6 ${-109 - i * 4.2}Q0 ${-107 - i * 4.2} 6 ${-109 - i * 4.2}`, 4, c);
  return h;
}

/** Portbound: at the helm at dusk, the ship ahead of us and a harbour ahead of the ship. */
function portbound(r) {
  const { W, H, M, wide } = view();
  const c = HOURS.dusk;
  const cx = W / 2;
  const hz = H * (wide ? 0.44 : 0.425);
  let h = duskPaint();
  h += el('bg-glow', {
    background: `linear-gradient(#2b2458, #4a3377 ${fx((hz / H) * 32)}%, #8d4c82 ${fx((hz / H) * 62)}%, #df7a70 ${fx((hz / H) * 85)}%, #ffbe82 ${fx((hz / H) * 100)}%)`,
  });

  // ---- what's outside the ship ----
  // the sky: stars, some of which twinkle, the moon, the sun that has just gone, and clouds lit from below
  let out = '';
  const some = ['', '', ''];
  // (the moon clear of the yards)
  const [ax, ay, aq] = [W * (wide ? 0.93 : 0.91), H * (wide ? 0.12 : 0.1), M * (wide ? 0.03 : 0.035)];
  for (let i = 0; i < 46; i++) {
    const [x, y, q] = [r() * W, hz * 0.62 * r() ** 1.5, between(r, 0.5, 1.25)];
    // (none on the moon, nor on its dark side)
    if (Math.hypot(x - ax, y - ay) > aq * 1.25) some[i % 3] += ring(x, y, q);
  }
  const sunX = W * (wide ? 0.27 : 0.22);
  const moon = area(
    `M${fx(ax)} ${fx(ay - aq)}A${fx(aq)} ${fx(aq)} 0 1 0 ${fx(ax + aq * 0.95)} ${fx(ay + aq * 0.3)}A${fx(aq * 0.82)} ${fx(aq * 0.82)} 0 1 1 ${fx(ax)} ${fx(ay - aq)}Z`,
    '#fff0d2'
  );
  out += strip(area(some[0], '#ffeedd', 0.75) + moon + oval(sunX, hz, M * 0.62, 'url(#by-sun)'), 0, hz + 1);
  for (const i of [1, 2])
    out += band('by-twinkle', { '--d': `${2 + i * 1.3}s` }, area(some[i], '#ffeedd', 0.95), 0, hz * 0.64);
  let clouds = '';
  for (const [x, y, w] of wide
    ? [[0.2, 0.2, 0.34], [0.62, 0.17, 0.3], [0.92, 0.27, 0.26], [0.42, 0.285, 0.3], [0.08, 0.33, 0.24], [0.7, 0.32, 0.22]]
    : [[0.16, 0.165, 0.56], [0.82, 0.21, 0.6], [0.3, 0.27, 0.5], [0.94, 0.3, 0.44], [0.1, 0.345, 0.42], [0.62, 0.335, 0.4]])
    clouds += streak(r, W * x, H * y, W * w, mix('#5a3d7c', '#a8587e', Math.min(1, (H * y) / hz)), mix('#c86a80', '#ffc48c', Math.min(1, (H * y) / hz))); // prettier-ignore
  out += band('by-clouds', { '--far': `${fx(-W * 0.05)}px`, '--d': '80s' }, clouds, H * 0.12, hz);

  // the sea, the sun on it, the harbour, and the town's lights in the water
  const quayFar = H * (wide ? 0.625 : 0.6); // where our own rail begins
  const sun = oval(sunX, hz - M * 0.012, M * 0.042, '#fff3cf');
  const [quayX, quayY] = [W * (wide ? 0.6 : 0.56), hz + M * 0.006];
  // (the town's tower stays below the big sail where that's in front of it)
  const sail = cx + (wide ? M : W) * 0.46 + M * 0.03;
  const top = quayX + (W - quayX) * 0.58 < sail ? H * 0.19 + M * 0.09 : 0;
  const { art, lights } = town(r, quayX, W, quayY, wide ? M : M * 0.95, top);
  const shine = ['', ''];
  for (let i = 0; i < 26; i++) {
    const t = (i / 26) ** 1.3;
    const l = M * (0.05 + t * 0.16) * between(r, 0.5, 1.15);
    shine[i % 2] +=
      `M${fx(sunX - l / 2 + between(r, -1, 1) * M * 0.02)} ${fx(hz + 3 + t * H * 0.2)}h${fx(l)}`;
  }
  const dashes = [0, 1].map(() => glints(r, 0, W, hz, hz + H * 0.22, Math.round(W / 28), M * 0.09));
  const lampX = W * (wide ? 0.43 : 0.4);
  // (windows: some are always lit, and some come on, and go out again, by turns)
  const [drops, panes] = [
    ['', ''],
    ['', '', '', ''],
  ];
  const ripples = seeded(17);
  // (one window or lamp, and its light on the water if it's low enough: in pieces, no two lights' at
  // the same height, or they'd stand in rows)
  lights.forEach(([x, y, q], i) => {
    panes[i % 7 === 0 ? 1 : i % 7 === 2 ? 2 : i % 7 === 4 ? 3 : 0] += `M${fx(x - q)} ${fx(y - q * 1.2)}h${fx(q * 2)}v${fx(q * 2.6)}h${fx(-q * 2)}Z`;
    if (y > hz - M * 0.06 && r() < 0.6)
      for (let k = 0; k < 4; k++) {
        const l = M * between(r, 0.006, 0.018);
        drops[k % 2] += `M${fx(x - l / 2 + between(r, -1, 1) * M * 0.004)} ${fx(hz + M * (0.016 + k * 0.014 + between(ripples, -0.006, 0.007)))}h${fx(l)}`;
      }
  }); // prettier-ignore
  /** Light on the water, one of its two lots. */
  const onWater = (i) =>
    line(shine[i], '#ffcf94', 1.8, 0.85) + line(dashes[i], '#f7a98a', 1.3, 0.5) + line(drops[i], '#ffcf7e', 1.6, 0.85); // prettier-ignore
  out += strip(
    sun +
      box(-6, hz, W + 12, H - hz, 'url(#by-sea)') +
      art +
      harbourLight(-8, lampX, quayY, M) +
      area(panes[0], '#ffd98a'),
    hz - M * 0.27,
    wide ? H : H * 0.76
  );
  const townBox = [quayX, hz - M * 0.2, W - quayX, M * 0.21];
  for (const i of [1, 2, 3]) out += part('by-lit', townBox, area(panes[i], '#ffd98a'), { '--d': `${17 + i * 5}s`, '--delay': `${-i * 7.3}s` }); // prettier-ignore
  for (const i of [0, 1]) out += band('by-shimmer', { '--delay': `${-i * 1.6}s`, '--far': `${fx(M * 0.012)}px` }, onWater(i), hz, hz + H * 0.24); // prettier-ignore
  // (its lamp)
  const lamp = [lampX, quayY - M * 0.0814];
  out += part('by-beacon', [lamp[0] - M * 0.12, lamp[1] - M * 0.12, M * 0.24, M * 0.24], oval(...lamp, M * 0.12, 'url(#by-warm)')); // prettier-ignore
  out += '<div class="bg-full by-harbour"></div>';
  h += `<div class="bg-full by-outside">${out}</div>`;

  // ---- the ship ahead of us ----
  const ship = shipAhead(r, { W, H, M, wide, cx, hz, c, rail: quayFar });
  h += stays(screen(ship.art)) + '<div class="bg-full by-aloft"></div>';
  // the lanterns' light, which flickers, and the lanterns over it
  ship.lanterns.forEach(({ x, y, k, glow }, i) => {
    const q = 130 * k;
    h += part('by-lamplight', [x - q, y - q, q * 2, q * 2], oval(x, y, q, `url(#${glow})`), { '--delay': `${-i * 1.9}s` }); // prettier-ignore
  });
  const lamps = ship.lanterns[0];
  h += stays(strip(ship.lanterns.map(({ art: lit }) => lit).join(''), lamps.y - 70 * lamps.k, lamps.y + 50 * lamps.k)); // prettier-ignore
  // the wheel: it eases to one side and the other
  const { R, hy } = ship.wheel;
  const q = R * 1.32;
  const wheel = sprite('by-helm', 0, 0, q * 2, q * 2, '-132 -132 264 264', helm(c));
  h += el('by-spin', { left: `${fx(cx - q)}px`, top: `${fx(hy - q)}px`, width: `${fx(q * 2)}px`, height: `${fx(q * 2)}px` }, wheel); // prettier-ignore
  layout.portbound = {
    M,
    wide,
    hz,
    rail: quayFar,
    cx,
    lights,
    townBox,
    lamp,
    moon: [[ax - aq * 1.2, ay - aq * 1.2, aq * 2.4, aq * 2.4], moon],
  };
  return `<div class="bg-full by-aboard">${h}</div>`;
}

/** What the years, and whoever stood at the helm, have done to its deck. plank: how wide a plank is where it's nearest to us; n: how many there are. */
function helmDeckWear({ W, H, M, cx, foot, hz, plank, n }, c) {
  const r = seeded(12);
  const many = Math.max(1, W / M);
  const { at, spot, deep } = deckPlaces(r, { cx, W, y0: foot, y1: H, hz, n, plank });
  let h = wear(
    r,
    at,
    spot,
    plank,
    { worn: 5 * many, knots: 4 * many, cracks: 5 * many, nicks: 7 * many, scuffs: 4 * many },
    c
  );
  // (a mended plank to the left of the wheel; there's an odd number, so their edges are half planks from the middle)
  const side = plank * (n > 11 ? -4.5 : -3.5);
  h += mended(at, [deep * 0.42, deep * 0.66], [side, side + plank], M * 0.0042, c);
  return h;
}

/**
 * Everything of the ship that we see from its helm. rail: how high our rail is. Returns { art: the deck and the
 * masts ahead, and our own deck; lanterns: [{ x, y, k, glow, art }], the middle of each one's light, how big it is drawn, its glow's
 * gradient, and itself; wheel: { R, hy }, how big the wheel is and how high its middle }.
 */
function shipAhead(r, { W, H, M, wide, cx, hz, c, rail }) {
  let h = '';
  // the main deck, lower than ours, narrowing to the bow
  const wr = wide ? M * 0.44 : W * 0.44; // half as wide as the ship is, by our rail
  const bow = hz + M * 0.03;
  const low = rail + M * 0.1;
  /** The line of its side, from the bow round to our rail, `k` as far out and `dy` lower. s: which side (-1 or 1). */
  const sideOf = (s, k, dy) =>
    `C${fx(cx + s * wr * 0.42 * k)} ${fx(bow + dy * 0.4)} ${fx(cx + s * wr * 0.86 * k)} ${fx(bow + (rail - bow) * 0.4 + dy)} ${fx(cx + s * wr * k)} ${fx(rail + dy)}`;
  /** The same line the other way, from our rail back to the bow. */
  const back = (s, k, dy) =>
    `L${fx(cx + s * wr * k)} ${fx(rail + dy)}C${fx(cx + s * wr * 0.86 * k)} ${fx(bow + (rail - bow) * 0.4 + dy)} ${fx(cx + s * wr * 0.42 * k)} ${fx(bow + dy * 0.4)} ${fx(cx)} ${fx(bow + dy * 0.2)}`;
  const inside = `M${fx(cx)} ${fx(bow)}${sideOf(-1, 1, 0)}V${fx(low)}H${fx(cx + wr)}V${fx(rail)}${back(1, 1, 0)}Z`;
  h += area(inside, c.railDark);
  // the wall of its sides, and its planks
  h += area(
    `M${fx(cx)} ${fx(bow + M * 0.02)}${sideOf(-1, 0.93, M * 0.075)}V${fx(low)}H${fx(cx + wr * 0.93)}V${fx(rail + M * 0.075)}${back(1, 0.93, M * 0.075)}Z`,
    c.plank
  );
  let seams = '';
  for (let i = -6; i <= 6; i++)
    seams += `M${fx(cx + i * wr * 0.012)} ${fx(bow + M * 0.045)}L${fx(cx + i * wr * 0.15)} ${fx(low)}`;
  h += line(seams, c.seam, 1.2, 0.6);
  for (const s of [-1, 1]) {
    let frames = '';
    for (const t of [0.3, 0.44, 0.58, 0.72, 0.86]) {
      const u = 1 - t;
      /** A place t of the way along that side, by its four points. */
      const on = (a, b, d, e) => u ** 3 * a + 3 * u * u * t * b + 3 * u * t * t * d + t ** 3 * e;
      const x = on(cx, cx + s * wr * 0.42, cx + s * wr * 0.86, cx + s * wr);
      const y = on(bow, bow, bow + (rail - bow) * 0.4, rail);
      frames += `M${fx(x)} ${fx(y)}L${fx(x - s * wr * 0.05 * t)} ${fx(y + M * 0.075 * t)}`;
    }
    h += line(frames, c.rail, M * 0.007);
    h +=
      line(`M${fx(cx)} ${fx(bow)}${sideOf(s, 1, 0)}`, c.railDark, M * 0.02) +
      line(
        `M${fx(cx)} ${fx(bow - M * 0.004)}${sideOf(s, 1, -M * 0.004)}`,
        s < 0 ? c.railLit : '#b56a5c',
        M * 0.009
      );
  }
  // the raised deck at the bow, with a lit window on each side of its door
  const [fy, fw, ft] = [bow + M * 0.05, wr * 0.4, M * 0.062];
  h += area(
    `M${fx(cx - fw)} ${fx(fy)}H${fx(cx + fw)}L${fx(cx + fw * 1.05)} ${fx(fy + ft)}H${fx(cx - fw * 1.05)}Z`,
    'url(#by-face)'
  );
  h += box(cx - fw * 1.04, fy - M * 0.008, fw * 2.08, M * 0.012, c.railLit, 0, 0.85);
  for (const s of [-1, 1])
    h +=
      box(cx + s * fw * 0.62 - M * 0.014, fy + ft * 0.3, M * 0.028, ft * 0.42, '#ffcf7e', 2) +
      line(`M${fx(cx + s * fw * 0.62)} ${fx(fy + ft * 0.3)}v${fx(ft * 0.42)}`, c.railDark, 1.2);
  // the hatch amidships
  h +=
    poly(
      [
        [cx - wr * 0.2, fy + ft + M * 0.028],
        [cx + wr * 0.2, fy + ft + M * 0.028],
        [cx + wr * 0.26, fy + ft + M * 0.075],
        [cx - wr * 0.26, fy + ft + M * 0.075],
      ],
      `fill:${c.railDark}`
    ) +
    poly(
      [
        [cx - wr * 0.18, fy + ft + M * 0.032],
        [cx + wr * 0.18, fy + ft + M * 0.032],
        [cx + wr * 0.235, fy + ft + M * 0.07],
        [cx - wr * 0.235, fy + ft + M * 0.07],
      ],
      'fill:#241430'
    );

  // the masts: the far one shows on both sides of the near one, by its yards
  const tops = wide
    ? { far: [0.29, 0.155], near: [0.19, 0.03] }
    : { far: [0.29, 0.21], near: [0.185, 0.075] };
  const mw = M * 0.056;
  /** Where the shrouds of a mast are fixed on the side s: places t of the way along its line. */
  const feetOf = (s, ts, k) =>
    // (a place on the line that sideOf draws)
    ts.map((t) => {
      const u = 1 - t;
      return [u ** 3 * cx + 3 * u * u * t * (cx + s * wr * 0.42) + 3 * u * t * t * (cx + s * wr * 0.86) + t ** 3 * (cx + s * wr), u ** 3 * bow + 3 * u * u * t * bow + 3 * u * t * t * (bow + (rail - bow) * 0.4) + t ** 3 * rail - k];
    }); // prettier-ignore
  for (const s of [-1, 1])
    h += shrouds(
      feetOf(s, [0.36, 0.42, 0.48], 0),
      [cx + s * mw * 0.2, H * (tops.far[1] - 0.05)],
      M * 0.0042,
      c,
      0.07
    );
  h += area(
    `M${fx(cx - mw * 0.34)} 0H${fx(cx + mw * 0.34)}L${fx(cx + mw * 0.42)} ${fx(fy)}H${fx(cx - mw * 0.42)}Z`,
    'url(#by-mast)'
  );
  const long = wide ? M * 0.5 : W * 0.5;
  h +=
    furled(r, cx, H * tops.far[1], long * 0.42, M * 0.03, c) +
    furled(r, cx, H * tops.far[0], long * 0.58, M * 0.036, c);
  for (const s of [-1, 1])
    h += shrouds(
      feetOf(s, [0.8, 0.87, 0.94, 1], 0),
      [cx + s * mw * 0.3, -H * 0.03],
      M * (wide ? 0.0066 : 0.0085),
      c,
      0.055
    );
  h += area(
    `M${fx(cx - mw * 0.46)} -4H${fx(cx + mw * 0.46)}L${fx(cx + mw * 0.58)} ${fx(low)}H${fx(cx - mw * 0.58)}Z`,
    'url(#by-mast)'
  );
  const own = seeded(13);
  h += wear(
    own,
    (a, b) => [cx + b, a],
    () => [between(own, 0.05, 0.75) * low, 0],
    mw * 0.9,
    { worn: 3, knots: 3, cracks: 6, nicks: 7, scuffs: 3 },
    c
  );
  for (const at of [0.36, 0.47, 0.56])
    h +=
      box(cx - mw * 0.55, H * at, mw * 1.1, M * 0.014, c.iron) +
      box(cx - mw * 0.55, H * at, mw * 1.1, M * 0.004, c.ironLit);
  h +=
    furled(r, cx, H * tops.near[1], long * 0.66, M * 0.044, c) +
    furled(r, cx, H * tops.near[0], long * 0.92, M * 0.056, c);

  // ---- our own deck: its rail across, the sides, the planks, the wheel ----
  const t = M * 0.028;
  const mid = rail + M * 0.095;
  const foot = mid + M * 0.03;
  const near = (H - hz) / (foot - hz); // how much nearer the bottom of the window is than the rail
  h += deckAhead(r, cx, wr * near, foot, H, hz, wide ? 15 : 11, c);
  h += helmDeckWear(
    { W, H, M, cx, foot, hz, plank: (2 * wr * near) / (wide ? 15 : 11), n: wide ? 15 : 11 },
    c
  );
  /** The rail along our side s, from the corner on towards us. */
  const alongside = (s) => {
    /** A place on it, `k` times as near as the corner: [x, y] of what's at the height y0 there. */
    const at = (k, y0) => [cx + s * wr * k, hz + (y0 - hz) * k];
    // (on to where the rail leaves the window: at its side, or below it)
    const K = Math.min(((H - hz) / (rail - hz)) * 1.15, (W / 2 + 40) / wr);
    let g = poly([at(1, mid), at(K, mid), at(K, foot), at(1, foot)], 'fill:url(#by-face)');
    for (let d = 1; d > 1 / K; d -= 0.052) {
      const [x, y] = at(1 / d, rail);
      g += balusters([x], y + t / d, at(1 / d, mid)[1], (M * 0.02) / d, c);
    }
    g += poly([at(1, mid - M * 0.004), at(K, mid - M * 0.004), at(K, mid + M * 0.008), at(1, mid + M * 0.008)], `fill:${c.railLit};fill-opacity:.8`);
    g += poly([at(1, rail), at(K, rail), at(K, rail + t), at(1, rail + t)], `fill:${c.railDark}`);
    const [a, b] = [at(1, rail), at(K, rail)];
    return g + poly([[a[0] - s * M * 0.012, a[1]], [b[0] - s * M * 0.012 * K, b[1]], [b[0] + s * M * 0.02 * K, b[1] - t * 0.3 * K], [a[0] + s * M * 0.02, a[1] - t * 0.3]], `fill:${s < 0 ? c.railLit : '#b56a5c'}`);
  }; // prettier-ignore
  if (wr < W / 2 - 4) h += alongside(-1) + alongside(1);
  const step = M * 0.05;
  const xs = [];
  for (let x = cx + step / 2; x < cx + wr - step * 0.5; x += step) xs.push(x, cx * 2 - x);
  h += balusters(xs, rail + t, mid, M * 0.028, c);
  h +=
    box(cx - wr, mid, wr * 2, foot - mid, 'url(#by-face)') +
    box(cx - wr, mid - M * 0.004, wr * 2, M * 0.01, c.railLit, 0, 0.85);
  h +=
    box(cx - wr - M * 0.012, rail, wr * 2 + M * 0.024, t, 'url(#by-face)') +
    box(cx - wr - M * 0.012, rail - t * 0.45, wr * 2 + M * 0.024, t * 0.5, c.railLit);
  h += line(`M${fx(cx - wr)} ${fx(rail - t * 0.42)}H${fx(cx + wr)}`, '#ffd0a0', 1.2, 0.8);
  h += wear(
    own,
    (a, b) => [a, rail + b],
    () => [between(own, cx - wr, cx + wr * 0.9), t * 0.5],
    t,
    { cracks: 4, nicks: 7 },
    c
  );
  h += wear(
    own,
    (a, b) => [a, mid + b],
    () => [between(own, cx - wr, cx + wr * 0.9), (foot - mid) * 0.6],
    (foot - mid) * 0.7,
    { cracks: 3, nicks: 5, scuffs: 2 },
    c
  );
  h += chips(own, cx - wr, cx + wr, rail, M * 0.013, wide ? 7 : 5, c);
  // the posts at its ends, with the red lantern to port and the green one to starboard
  const lanterns = [];
  const pw = M * 0.045;
  const k = (M * (wide ? 0.115 : 0.125)) / 100;
  for (const [s, glass, light, glow] of [[-1, '#d63b36', '#ffd2b8', 'by-red'], [1, '#2aa05e', '#d2ffe0', 'by-green']]) {
    const x = cx + s * (wr - pw * 0.1);
    h += box(x - pw / 2, rail - t * 0.6, pw, foot - rail + t * 0.6, c.rail) + box(x - pw / 2, rail - t * 0.6, pw * 0.3, foot - rail + t * 0.6, s < 0 ? c.railLit : c.railDark, 0, 0.55);
    h += box(x - pw * 0.66, rail - t * 0.95, pw * 1.32, t * 0.5, c.railLit);
    lanterns.push({ x, y: rail - 40 * k, k, glow, art: put(lantern(glass, light, c), x, rail - t * 0.95 - 99 * k, k) });
  } // prettier-ignore

  // the binnacle: a cabinet with the compass in it, its lamp lit, beyond the wheel
  const R = wide ? H * 0.2 : Math.min(W * 0.4, H * 0.185) * 1.16;
  const hy = H * (wide ? 0.8 : 0.79);
  if (wide) {
    const [bw, by] = [M * 0.075, rail + M * 0.02];
    h +=
      box(cx - bw, by + M * 0.05, bw * 2, H * 0.3, 'url(#by-face)', 4) +
      box(cx - bw * 1.1, by + M * 0.045, bw * 2.2, M * 0.014, c.railLit, 3);
    h +=
      area(
        `M${fx(cx - bw * 0.8)} ${fx(by + M * 0.046)}V${fx(by + M * 0.02)}Q${fx(cx)} ${fx(by - M * 0.045)} ${fx(cx + bw * 0.8)} ${fx(by + M * 0.02)}V${fx(by + M * 0.046)}Z`,
        c.brass
      ) + oval(cx, by + M * 0.024, bw * 0.5, '#fff0bd', M * 0.016);
  }
  h += oval(cx, hy, R * 1.5, 'url(#by-warm)', R * 1.5, 0.5);
  // the wheel's stand
  h +=
    area(
      `M${fx(cx - R * 0.13)} ${fx(hy)}L${fx(cx - R * 0.3)} ${fx(H + 6)}H${fx(cx + R * 0.3)}L${fx(cx + R * 0.13)} ${fx(hy)}Z`,
      'url(#by-face)'
    ) + line(`M${fx(cx - R * 0.13)} ${fx(hy)}L${fx(cx - R * 0.3)} ${fx(H + 6)}`, c.railLit, 2, 0.6);
  return { art: h, lanterns, wheel: { R, hy } };
}

// ======================================================================
// Chart Table
// ======================================================================

/** What Chart Table is painted with: its gradients. */
const nightPaint = () =>
  defs(
    lin('by-sky', [
      [0, '#0e1a3a'],
      [0.6, '#24406e'],
      [1, '#4a6f98'],
    ]) +
      lin('by-sea', [
        [0, '#35577f'],
        [0.35, '#1d365d'],
        [1, '#0f2040'],
      ]) +
      rad('by-moon', [
        [0, '#f4f8ff', 0.75],
        [0.2, '#cfe0ff', 0.36],
        [1, '#9dbcf0', 0],
      ]) +
      rad('by-warm', [
        [0, '#ffe9b4', 0.9],
        [0.3, '#ffbe62', 0.4],
        [1, '#ff9d3c', 0],
      ]) +
      lin('by-wall', [
        [0, '#38241a'],
        [1, '#5a3a24'],
      ]) +
      lin('by-beam', [
        [0, '#2b1a10'],
        [0.7, '#4a2e1b'],
        [1, '#7d5230'],
      ]) +
      lin('by-table', [
        [0, '#6f4729'],
        [0.4, '#8d5c35'],
        [1, '#6a4225'],
      ]) +
      rad(
        'by-paper',
        [
          [0, '#fbeac1'],
          [0.6, '#eed49b'],
          [1, '#cda667'],
        ],
        0.42,
        0.4,
        0.72
      ) +
      lin(
        'by-brass',
        [
          [0, '#7a5220'],
          [0.3, '#d8a347'],
          [0.45, '#fff0b8'],
          [0.62, '#c98f36'],
          [1, '#6b4517'],
        ],
        [0, 0, 1, 0]
      ) +
      lin('by-tube', [
        [0, '#7a5220'],
        [0.25, '#fff0b8'],
        [0.5, '#d29a40'],
        [1, '#5f3d14'],
      ]) +
      lin('by-leather', [
        [0, '#4a2214'],
        [0.25, '#a65a38'],
        [0.5, '#743620'],
        [1, '#32150b'],
      ]) +
      lin(
        'by-ink',
        [
          [0, '#1a2440'],
          [0.25, '#5f7fb2'],
          [0.5, '#24365e'],
          [1, '#0d1428'],
        ],
        [0, 0, 1, 0]
      ) +
      lin(
        'by-wax',
        [
          [0, '#c9a976'],
          [0.4, '#fff4d6'],
          [1, '#b8935c'],
        ],
        [0, 0, 1, 0]
      ) +
      lin(
        'by-vane',
        [
          [0, '#fffaf0'],
          [0.6, '#efe2cb'],
          [1, '#b9a384'],
        ],
        [0, 0, 1, 1]
      )
  );

/**
 * A flat thing seen from above and in front: { on: where a place on it is on the screen, laid: a small drawing
 * put flat on it }. Its far edge is `half` px to each side of cx at the height y0, its near one is at y1, and
 * eye is the height at which it would vanish. A place is [u, v]: u from its left edge (-1) to its right one (1),
 * v from the far edge (0) to the near one (1).
 */
function lying(cx, half, y0, y1, eye) {
  const near = (y0 - eye) / (y1 - eye);
  /** Where a place on it is. */
  const on = ([u, v]) => {
    const k = 1 / (1 + (near - 1) * v);
    return [cx + u * half * k, eye + (y0 - eye) * k];
  };
  return on;
}

/**
 * A place on the map, in its own units ((0, 0) its middle), on the table: `on` is the table's (see lying), and
 * the map lies there a little askew, w and h to each side of (u, v). chart: one of CHARTS.
 */
const mapAt = (on, { hw, hh }, { u, v, w, h, turn }) => {
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  // (turned, and then put on the table)
  return ([x, y]) => on([u + ((x * c - y * s) / hw) * w, v + ((x * s + y * c) / hh) * h]);
};

/** A small drawing put flat on what `at` describes, about the place (x, y) there, `k` times as big as it's drawn: it's leaned as the paper is. */
function laid(at, inner, x, y, k = 1) {
  const e = 0.5;
  const [o, a, b] = [at([x, y]), at([x + e, y]), at([x, y + e])];
  const m = [a[0] - o[0], a[1] - o[1], b[0] - o[0], b[1] - o[1]].map((n) => (n / e) * k);
  return `<g transform="matrix(${m.map((n) => +n.toFixed(4)).join(' ')} ${fx(o[0])} ${fx(o[1])})">${inner}</g>`;
}

// The map's two lands: the island, and the coast with the harbour (on the right, off the paper's edge).
const ISLAND = [[-92, -8], [-84, -24], [-66, -31], [-52, -27], [-40, -33], [-27, -22], [-20, -6], [-30, 6], [-44, 9], [-52, 19], [-70, 21], [-86, 12]]; // prettier-ignore
const COAST = [[140, -78], [118, -82], [104, -70], [108, -56], [92, -46], [84, -30], [96, -20], [88, -8], [70, 2], [74, 12], [92, 12], [98, 24], [90, 40], [106, 52], [116, 70], [140, 76]]; // prettier-ignore
/** The harbour's coast, as the upright map has it: narrower, and longer. */
const upCoast = ([x, y]) => [x - 50, y * 1.22 - 14];
/** The island, as the upright map has it: lower down, on the left. */
const upIsland = ([x, y]) => [(x + 56) * 1.04 - 45, (y + 6) * 1.2 + 42];

/**
 * How the map is laid out, in its own units: twice hw by twice hh, with (0, 0) its middle. `across` is for
 * windows on their side and tablets, `upright` for phones, where the other would have to be stretched to fill the
 * table. Hills, the ship, the whale and the title: [x, y, how big]; trees and houses: [x, y].
 */
const CHARTS = {
  across: {
    hw: 150,
    hh: 100,
    island: ISLAND,
    coast: COAST,
    hills: [[-62, -8, 1.35], [-48, -10, 0.9], [118, -48, 1.2], [128, -34, 0.9], [122, 34, 1]],
    trees: [[-76, 2], [-70, 7], [-60, 8], [-38, -3], [-33, -11], [-80, -10], [106, -34], [112, 48], [120, 56], [126, 8]],
    houses: [[86, 1], [94, -2], [93, 6], [102, 2], [106, -6], [110, 5]],
    course: [[-20, 2], [-4, 20], [20, 30], [44, 22], [58, 8], [70, 7]],
    ship: [24, 19, 1.25],
    whale: [14, -38, 1.1],
    rose: [-96, 58, 1.15],
    title: [0, -72, 1],
    stains: [[-118, 62, 17], [52, -70, 12], [128, 82, 20]],
  }, // prettier-ignore
  upright: {
    hw: 100,
    hh: 135,
    island: ISLAND.map(upIsland),
    coast: COAST.map(upCoast),
    hills: [...[[-62, -8, 1.35], [-48, -10, 0.9]].map(([x, y, k]) => [...upIsland([x, y]), k]), [68, -73, 1.2], [78, -54, 0.9], [72, 28, 1]],
    trees: [...[[-76, 2], [-70, 7], [-60, 8], [-38, -3], [-33, -11], [-80, -10]].map(upIsland), [58, -58], [62, 46], [72, 56], [80, 2]],
    houses: [[36, -13], [44, -17], [43, -7], [52, -12], [57, -21], [60, -8]],
    course: [[-8, 46], [4, 60], [22, 56], [24, 34], [8, 18], [6, 2], [20, -9]],
    ship: [15, 24, 1.35],
    whale: [-42, -48, 1.45],
    rose: [-52, 97, 1.15],
    title: [0, -108, 1.16],
    stains: [[-74, -96, 15], [44, 96, 19], [70, -20, 11]],
  }, // prettier-ignore
};

// the ship on the map, about its middle: some 20 wide and as tall
const MAP_SHIP =
  area('M-9 3Q0 7 10 1L7 7H-6Z', '#8a4f2a') +
  area('M-5 1V-11Q2-9 1 1ZM2 0V-13Q10-9 8 0Z', '#fdf3d6') +
  line('M-9 3Q0 7 10 1L7 7H-6ZM-5 1V-11Q2-9 1 1ZM2 0V-13Q10-9 8 0Z', '#5d3a1d', 1.1);

/** The map: paper with its edges worn, the two lands, a course between them, a compass rose and the game's name. at: see mapAt; chart: one of CHARTS. */
function seaChart(r, at, chart, M) {
  const { hw, hh } = chart;
  /** A line through these places on the map (a smooth one: `soft`), closed or not. */
  const through = (pts, { soft = true, close = false } = {}) => {
    const p = pts.map(at);
    if (!soft) return `M${p.map(([x, y]) => `${fx(x)} ${fx(y)}`).join('L')}${close ? 'Z' : ''}`;
    return close ? round(p) : lumps(p);
  };
  const INK = '#5d3a1d';
  const thin = Math.max(0.8, M * 0.0016);
  // the paper: its edge isn't straight any more
  const edge = [];
  for (const [[ax, ay], [bx, by]] of [
    [[-hw, -hh], [hw, -hh]],
    [[hw, -hh], [hw, hh]],
    [[hw, hh], [-hw, hh]],
    [[-hw, hh], [-hw, -hh]],
  ])
    for (let i = 0; i < 12; i++) {
      const t = i / 12;
      const q = i ? between(r, -1.7, 1.7) : 0;
      edge.push([ax + (bx - ax) * t + (ay === by ? 0 : q), ay + (by - ay) * t + (ay === by ? q : 0)]);
    } // prettier-ignore
  const sheet = through(edge, { soft: false, close: true });
  let h = `<path d="${sheet}" transform="translate(${fx(M * 0.012)} ${fx(M * 0.016)})" style="fill:#1c0f06;fill-opacity:.5"/>`;
  h += area(sheet, 'url(#by-paper)') + line(sheet, '#a87d43', thin * 1.4, 0.8);
  // stains, and where it was folded
  for (const [x, y, q] of chart.stains) h += laid(at, oval(0, 0, q, '#a9793c', q * 0.8, 0.14) + `<path d="${ring(0, 0, q)}" style="stroke:#8f6330;stroke-width:1;stroke-opacity:.22"/>`, x, y); // prettier-ignore
  h += line([-hw / 3, hw / 3].map((x) => through([[x, -hh], [x, hh]], { soft: false })).join('') + through([[-hw, 0], [hw, 0]], { soft: false }), '#a47a42', thin, 0.5); // prettier-ignore
  // the frame, black and white by turns
  const frame = (q) => through([[-hw + q, -hh + q], [hw - q, -hh + q], [hw - q, hh - q], [-hw + q, hh - q]], { soft: false, close: true }); // prettier-ignore
  h += line(frame(7) + frame(11), INK, thin);
  let ticks = '';
  // (as many as come out even, about 12 long)
  const [nx, ny] = [Math.round((hw - 9) / 12), Math.round((hh - 9) / 12)];
  const [lx, ly] = [(hw - 9) / nx, (hh - 9) / ny];
  for (let i = 0; i < nx; i++) for (const y of [9 - hh, hh - 9]) { const x = 9 - hw + i * 2 * lx; ticks += through([[x, y - 1.7], [x + lx, y - 1.7], [x + lx, y + 1.7], [x, y + 1.7]], { soft: false, close: true }); } // prettier-ignore
  for (let i = 0; i < ny; i++) for (const x of [9 - hw, hw - 9]) { const y = 9 - hh + i * 2 * ly; ticks += through([[x - 1.7, y], [x + 1.7, y], [x + 1.7, y + ly], [x - 1.7, y + ly]], { soft: false, close: true }); } // prettier-ignore
  h += area(ticks, INK, 0.85);
  // lines from the rose to every quarter
  const [ox, oy, big] = chart.rose;
  let winds = '';
  for (let i = 0; i < 16; i++) {
    const [dx, dy] = go(0, 0, i * 22.5, 1);
    let far = 300;
    // (as far as the frame)
    if (dx) far = Math.min(far, ((dx > 0 ? hw - 12 : 12 - hw) - ox) / dx);
    if (dy) far = Math.min(far, ((dy > 0 ? hh - 12 : 12 - hh) - oy) / dy);
    winds += through([[ox + dx * 18, oy + dy * 18], [ox + dx * far, oy + dy * far]], { soft: false }); // prettier-ignore
  }
  h += line(winds, '#96683a', thin * 0.8, 0.45);
  // the lands: the shallows round them, then the ground, its shore, and what grows there
  for (const [land, open] of [[chart.island, false], [chart.coast, true]]) {
    const shore = open ? `${lumps(land.map(at))}Z` : through(land, { close: true });
    h += line(shore, '#8fb3a4', M * 0.026, 0.4) + line(shore, '#7aa598', M * 0.012, 0.45);
    h += area(shore, '#dcb873') + line(open ? lumps(land.map(at)) : shore, INK, thin * 1.8);
  } // prettier-ignore
  const HILL =
    area('M-9 0Q-4-11 0-13Q5-10 9 0Z', '#c99d58') +
    line('M-9 0Q-4-11 0-13Q5-10 9 0', INK, 1.3) +
    line('M2-10L4-2M4.500-8L6.500-1.500', INK, 0.9);
  const TREE = oval(0, -5, 3.2, '#7f9a5a', 3.6) + line('M0-1V2M-3.200-5A3.200 3.600 0 1 1 3.200-5', INK, 1);
  const HOUSE = area('M-3.500 3V-2L0-5L3.500-2V3Z', '#c4704a') + line('M-3.500 3V-2L0-5L3.500-2V3Z', INK, 1);
  for (const [x, y, k] of chart.hills) h += laid(at, HILL, x, y, k);
  for (const [x, y] of chart.trees) h += laid(at, TREE, x, y, 1.1);
  for (const [x, y] of chart.houses) h += laid(at, HOUSE, x, y, 1.2);
  // the course, from the island to the harbour
  const course = lumps(chart.course.map(at));
  h += `<path d="${course}" style="stroke:#2f6d7e;stroke-width:${fx(M * 0.0055)};stroke-dasharray:${fx(M * 0.014)} ${fx(M * 0.011)};stroke-linecap:round"/>`;
  // a whale
  h += laid(at, area('M-14 4Q-12-7 0-7Q11-6 14 1Q19 0 21-6Q24-1 19 5Q10 9-2 8Q-12 8-14 4Z', '#8aa7a3') + line('M-14 4Q-12-7 0-7Q11-6 14 1Q19 0 21-6Q24-1 19 5Q10 9-2 8Q-12 8-14 4ZM-4-10Q-5-15-9-14M-3-10Q-2-16 2-15M-9 1h.1', INK, 1.1), ...chart.whale); // prettier-ignore
  // the compass rose
  let rose = `<path d="${ring(0, 0, 13)}" style="fill:#efd9a6;stroke:${INK};stroke-width:1.2"/>`;
  for (const [n, long, half, colour] of [[45, 13, 3, '#2f6d7e'], [0, 20, 4, '#b4552f']])
    for (let i = 0; i < 4; i++) {
      const a = n + i * 90;
      const [[x, y], [lx, ly], [rx, ry]] = [go(0, 0, a, long), go(0, 0, a - 45, half), go(0, 0, a + 45, half)];
      rose += poly([[0, 0], [lx, ly], [x, y]], `fill:${colour}`) + poly([[0, 0], [rx, ry], [x, y]], `fill:#fdf0cc;stroke:${INK};stroke-width:.6`);
    } // prettier-ignore
  h += laid(at, rose, ox, oy, big);
  // the game's name, in a frame at the top
  const [tx, ty, tk] = chart.title;
  const plate = through([[-62, -12], [62, -12], [67, 0], [62, 12], [-62, 12], [-67, 0]].map(([x, y]) => [tx + x * tk, ty + y * tk]), { soft: false, close: true }); // prettier-ignore
  h += area(plate, '#f8e6b9') + line(plate, INK, thin * 1.4);
  [...'LETTERSPHERE'].forEach(
    (l, i) => (h += laid(at, line(LETTERS[l], INK, 3), tx + (i * 10 - 55) * tk, ty, 0.5 * tk))
  );
  return h;
}

/** An inkwell with its quill in it, standing on (0, 0): the well is 60 wide, the feather's tip some 190 up. The two apart, for the quill moves. */
const INKWELL = {
  well:
    oval(3, 1, 36, '#150b04', 9, 0.5) +
    area('M-29-3Q-31-26-18-32H18Q31-26 29-3Q0 8-29-3Z', 'url(#by-ink)') +
    area('M-24-6Q-26-22-16-28H-10Q-18-20-17-4Z', '#a9c6ee', 0.5) +
    area('M-14-42H14V-31Q0-26-14-31Z', 'url(#by-brass)') +
    oval(0, -42, 14, '#f3cf7c', 4.6) +
    oval(0, -42, 9.5, '#0b1020', 3),
  quill:
    area('M4-46Q9-96 40-148Q58-178 82-190Q86-160 72-124Q58-88 26-66Q14-58 8-46Z', 'url(#by-vane)') +
    area('M8-52Q22-104 82-190Q86-160 72-124Q58-88 26-66Q14-58 8-46Z', '#a58d6c', 0.35) +
    line('M3-40Q14-104 80-188', '#fffaf0', 2.6) +
    line('M22-92L37-93M28-108L47-108M37-125L58-124M47-142L68-139M58-158L77-153', '#a58d6c', 1.3, 0.8) +
    line('M17-90L20-100M26-114L31-123M41-141L47-150', '#cbb692', 1.3, 0.9),
};

/** A compass in a brass bowl, seen from above and in front, about (0, 0): 100 wide. The needle apart, for it moves: it's drawn flat, and leaned as the face is. */
const COMPASS = {
  bowl:
    oval(5, 11, 53, '#150b04', 31, 0.5) +
    area('M-50 0V9A50 29 0 0 0 50 9V0Z', 'url(#by-brass)') +
    oval(0, 0, 50, '#f3cf7c', 29) +
    oval(0, 0.8, 46.5, '#7a5220', 26.6) +
    oval(0, 1.6, 43, '#f6e7c1', 24.4) +
    `<g transform="translate(0 1.6) scale(1 .567)">` +
    `<path d="${ring(0, 0, 38)}${ring(0, 0, 27)}" style="stroke:#6b4a26;stroke-width:1"/>` +
    line(
      // (one mark of the dial, a longer one at every fourth)
      Array.from({ length: 32 }, (_, i) => {
        const [a, b] = [go(0, 0, i * 11.25, i % 4 ? 35 : 31), go(0, 0, i * 11.25, 38)];
        return `M${a.map(fx).join(' ')}L${b.map(fx).join(' ')}`;
      }).join(''),
      '#6b4a26',
      1.2
    ) +
    [0, 90, 180, 270]
      .map(
        (a) =>
          `<g transform="rotate(${a})">${area('M0-26L4-4H0Z', '#8a6234')}${area('M0-26L-4-4H0Z', '#cfa969')}</g>`
      )
      .join('') +
    '</g>',
  needle:
    area('M0-31L4.500 0H-4.500Z', '#c2402c') +
    area('M0 31L4.500 0H-4.500Z', '#31506b') +
    oval(0, 0, 4, '#f3cf7c'),
  glass:
    area('M-36-9A40 22 0 0 1 6-20Q-18-14-27 3Z', '#ffffff', 0.4) +
    line('M-46 6A46 26 0 0 0 20 24', '#fff0b8', 1.6, 0.5),
};

/** A candle in a brass holder, standing on (0, 0): 74 wide, its wick 92 up. */
const CANDLE =
  oval(4, 3, 44, '#150b04', 11, 0.5) +
  oval(0, -2, 37, '#7a5220', 10) +
  oval(0, -5, 37, 'url(#by-brass)', 9.5) +
  oval(0, -5.5, 29, '#a5732a', 6.4) +
  line('M35-8Q54-14 50-2Q46 6 34-1', '#d8a347', 4) +
  area('M-13-24H13L11-7Q0-2-11-7Z', 'url(#by-brass)') +
  oval(0, -24, 13, '#f3cf7c', 3.8) +
  area('M-9.500-82Q0-86 9.500-82V-24Q0-20-9.500-24Z', 'url(#by-wax)') +
  area('M-9.500-82Q-11-66-9-56Q-6-52-5.500-60Q-5-72-3-76Q0-66 3-68Q5-78 9.500-80V-84H-9.500Z', '#fff7e0') +
  line('M0-84V-91', '#2b1a10', 1.8);
const FLAME =
  area('M0-126Q10-108 7-99Q5-91 0-91Q-6-91-7-99Q-8-108 0-126Z', '#ffb63d') +
  area('M0-116Q5-106 4-99Q3-93 0-93Q-4-93-4-99Q-4-106 0-116Z', '#fff4c0');

/** A spyglass lying on the table, 200 long from its eyepiece at (0, 0) to the right, and 26 thick at its wide end. */
const SPYGLASS =
  area('M4 13H198L204 20H10Z', '#150b04', 0.45) +
  box(-4, -6.5, 9, 13, 'url(#by-tube)', 2.5) +
  box(5, -7.5, 46, 15, 'url(#by-tube)') +
  box(48, -9.5, 52, 19, 'url(#by-tube)', 1.5) +
  box(97, -12, 80, 24, 'url(#by-leather)', 1.5) +
  box(174, -14, 24, 28, 'url(#by-tube)', 3) +
  box(94, -13, 7, 26, 'url(#by-tube)', 2) +
  box(46, -10.5, 5, 21, 'url(#by-tube)', 2) +
  oval(198, 0, 4.4, '#26406a', 12) +
  oval(199, -3, 1.6, '#a9c6ee', 5);

/** A pair of dividers for measuring on the map, open, their points 60 apart at y = 0 and their hinge 96 up. */
const DIVIDERS =
  line('M-28 2L10-66L32 2', '#3a2412', 4, 0.28) +
  poly([[-30, 0], [-4, -84], [3, -84], [-26, -6]], 'fill:#c8ccd4') +
  poly([[30, 0], [4, -84], [-3, -84], [26, -6]], 'fill:#8d929d') +
  poly([[-13, -52], [-6, -88], [5, -88], [-6, -50]], 'fill:#e3b45a') +
  poly([[13, -52], [6, -88], [-5, -88], [6, -50]], 'fill:#a9762c') +
  oval(0, -88, 8, '#7a5220') + oval(-1, -89, 6, '#f3cf7c') + oval(0, -88, 2, '#7a5220'); // prettier-ignore

/** A chart rolled up, 150 long from (0, 0) to the right and 24 thick, tied with a ribbon. */
const ROLLED =
  area('M4 12H152L158 19H10Z', '#150b04', 0.45) +
  box(0, -12, 150, 24, 'url(#by-wax)', 3) +
  area('M0-12H150V-6H0Z', '#8f6c3a', 0.35) +
  area('M0 5H150V12H0Z', '#5f431e', 0.45) +
  oval(150, 0, 4.500, '#d9bd86', 12) + `<path d="M150-8A3 8 0 0 1 150 8A2 5 0 0 1 150-4" style="stroke:#8f6c3a;stroke-width:1.2"/>` +
  box(66, -12.6, 11, 25.2, '#8c2f2a', 1) + area('M70 12Q60 22 62 30L69 26L73 32Q76 22 74 12Z', '#a83c34'); // prettier-ignore

// how many planks the table is made of
const TABLE_ROWS = 6;

/** What years of use have done to the table: scuffs and nicks, a pale ring where a mug stood, wax by the candle and ink by the inkwell. */
function tableWear({ W, H, M, wide }, on, c) {
  const r = seeded(15);
  // (its places in px: as wide as it is at the bottom of the window, and half as deep again as it looks)
  const [long, deep] = [on([1, 1])[0] - on([-1, 1])[0], H * 0.75];
  /** A place on it, for `wear`: a px along it, b towards us. */
  const at = (a, b) => on([-1 + (2 * a) / long, b / deep]);
  /** The middle of one of its planks, in the window and mostly beside the map, which would hide it. */
  const spot = () => {
    for (let i = 0; ; i++) {
      const p = [r() * long, ((Math.floor(r() * TABLE_ROWS) + 0.5) * deep) / TABLE_ROWS];
      const [x] = at(...p);
      if (i > 60 || (x > -W * 0.02 && x < W * 0.98 && Math.abs(p[0] / long - 0.5) > 0.22)) return p;
    }
  };
  const many = wide ? 1.7 : 1;
  let h = wear(
    r,
    at,
    spot,
    deep / TABLE_ROWS,
    { worn: 4 * many, knots: 3 * many, cracks: 5 * many, nicks: 9 * many, scuffs: 7 * many },
    c
  );
  /** A round mark on it about [u, v], `q` px. */
  const spotAt = ([u, v], q, k = 0) => { const [a, b] = [((u + 1) / 2) * long, v * deep]; return round(Array.from({ length: 10 }, (_, i) => at(a + Math.cos(i * 0.6283) * q * between(r, 1 - k, 1 + k), b + Math.sin(i * 0.6283) * q * between(r, 1 - k, 1 + k)))); }; // prettier-ignore
  // where a mug stood
  const mug = wide ? [-0.8, 0.86] : [-0.64, 0.42];
  h +=
    line(spotAt(mug, M * 0.05), '#2a180d', M * 0.0075, 0.3) +
    line(spotAt([mug[0] + 0.045, mug[1] + 0.05], M * 0.05), '#2a180d', M * 0.004, 0.2);
  // drops of wax, and of ink
  const [wax, ink] = wide ? [[-0.63, 0.27], [0.6, 0.25]] : [[-0.42, 0.045], [0.32, 0.035]]; // prettier-ignore
  let [drops, blots] = ['', ''];
  for (const [du, dv, q] of [[0, 0, 0.013], [0.04, 0.035, 0.008], [-0.05, 0.05, 0.006]]) drops += spotAt([wax[0] + du, wax[1] + dv], M * q, 0.2); // prettier-ignore
  for (const [du, dv, q] of [[0, 0, 0.012], [-0.045, 0.03, 0.006], [0.03, 0.055, 0.0045], [-0.015, -0.03, 0.004]]) blots += spotAt([ink[0] + du, ink[1] + dv], M * q, 0.24); // prettier-ignore
  return h + area(drops, '#e8cf9c', 0.85) + area(blots, '#14203f', 0.8);
}

/** Chart Table: below deck at night, a map on the table in front of us, and the sea and the moon through the windows in the stern. The ship rolls a little: what's outside goes up and down, and the lantern swings. */
function chartTable(r) {
  const { W, H, M, wide } = view();
  const c = HOURS.night;
  const cx = W / 2;
  let h = nightPaint();

  // ---- outside: the moon over the sea ----
  const wy0 = H * (wide ? 0.13 : 0.125);
  const wy1 = H * (wide ? 0.44 : 0.4);
  const hz = wy0 + (wy1 - wy0) * 0.6;
  // (it rises and falls, so it's drawn a little past the windows)
  let sky = box(-6, 0, W + 12, hz, 'url(#by-sky)');
  const stars = ['', '', ''];
  for (let i = 0; i < 70; i++) stars[i % 3] += ring(r() * W, wy0 + (hz - wy0) * r() ** 1.3, between(r, 0.5, 1.3)); // prettier-ignore
  sky += area(stars[0], '#dbe7ff', 0.8);
  const [mx, my, mq] = [W * (wide ? 0.644 : 0.803), wy0 + (hz - wy0) * (wide ? 0.42 : 0.4), M * 0.036];
  sky += oval(mx, my, M * 0.3, 'url(#by-moon)') + oval(mx, my, mq, '#f7f6ea') + oval(mx - mq * 0.3, my - mq * 0.2, mq * 0.2, '#dcdccf') + oval(mx + mq * 0.25, my + mq * 0.3, mq * 0.27, '#e2e2d4') + oval(mx + mq * 0.3, my - mq * 0.4, mq * 0.13, '#dcdccf'); // prettier-ignore
  sky += box(-6, hz, W + 12, wy1 - hz + M * 0.03, 'url(#by-sea)');
  // (its island, far off)
  const ix = W * (wide ? 0.4 : 0.3);
  sky += area(
    `M${fx(ix - M * 0.1)} ${fx(hz + 1)}Q${fx(ix - M * 0.05)} ${fx(hz - M * 0.02)} ${fx(ix - M * 0.012)} ${fx(hz - M * 0.045)}Q${fx(ix + M * 0.03)} ${fx(hz - M * 0.012)} ${fx(ix + M * 0.11)} ${fx(hz + 1)}Z`,
    '#152748'
  );
  let out = strip(sky, 0, wy1 + M * 0.03);
  for (const i of [1, 2]) out += band('by-twinkle', { '--d': `${2.2 + i * 1.4}s` }, area(stars[i], '#dbe7ff', 0.95), wy0 - M * 0.01, hz); // prettier-ignore
  // the moon's road on the water, in two lots that take turns
  const road = ['', ''];
  for (let i = 0; i < 24; i++) {
    const t = i / 24;
    const l = M * (0.03 + t * 0.12) * between(r, 0.4, 1.1);
    road[i % 2] +=
      `M${fx(mx - l / 2 + between(r, -1, 1) * M * 0.03)} ${fx(hz + 2 + t * (wy1 - hz))}h${fx(l)}`;
  }
  for (const i of [0, 1]) {
    const inner = line(road[i], '#d8e6ff', 1.5, 0.85) + line(glints(r, 0, W, hz, wy1, Math.round(W / 28), M * 0.06), '#6f95c2', 1.2, 0.6); // prettier-ignore
    out += band('by-shimmer', { '--delay': `${-i * 1.6}s`, '--far': `${fx(M * 0.01)}px` }, inner, hz, wy1 + M * 0.02); // prettier-ignore
  }
  h += `<div class="bg-full by-heave" style="--up:${fx(M * 0.011)}px">${out}</div>`;

  // ---- the stern: a wall with windows ----
  const n = wide ? 5 : 3;
  const [from, to] = wide
    ? [cx - Math.min(W * 0.36, M * 0.74), cx + Math.min(W * 0.36, M * 0.74)]
    : [W * 0.045, W * 0.955];
  const each = (to - from) / n;
  const gap = M * 0.03;
  /** The outline of window i, `q` px bigger than its glass. */
  const opening = (i, q) => {
    const [a, b] = [from + i * each + gap / 2 - q, from + (i + 1) * each - gap / 2 + q];
    const spring = wy0 + (b - a) * 0.22;
    return `M${fx(a)} ${fx(wy1 + q)}V${fx(spring)}Q${fx(a)} ${fx(wy0 - q)} ${fx((a + b) / 2)} ${fx(wy0 - q)}T${fx(b)} ${fx(spring)}V${fx(wy1 + q)}Z`;
  };
  const table = H * (wide ? 0.575 : 0.55);
  let wall = '';
  let holes = '';
  for (let i = 0; i < n; i++) holes += opening(i, 0);
  wall += `<path d="M-6 0H${fx(W + 6)}V${fx(table + 4)}H-6Z${holes}" style="fill:url(#by-wall);fill-rule:evenodd"/>`;
  // its planks (not over the glass)
  let seams = '';
  for (let y = wy1 + M * 0.05; y < table; y += M * 0.05) seams += `M-6 ${fx(y)}H${fx(W + 6)}`;
  if (wide)
    for (let y = H * 0.1; y < wy1 + M * 0.05; y += M * 0.05)
      seams += `M-6 ${fx(y)}H${fx(from - M * 0.03)}M${fx(to + M * 0.03)} ${fx(y)}H${fx(W + 6)}`;
  wall += line(seams, c.seam, 1.5, 0.75);
  // bars between the panes, and the frames
  let bars = '';
  for (let i = 0; i < n; i++) {
    const [a, b] = [from + i * each + gap / 2, from + (i + 1) * each - gap / 2];
    for (const t of wide ? [1 / 3, 2 / 3] : [1 / 3, 2 / 3])
      bars += `M${fx(a + (b - a) * t)} ${fx(wy0 + (b - a) * 0.06)}V${fx(wy1)}`;
    for (const t of [0.3, 0.53, 0.77]) bars += `M${fx(a)} ${fx(wy0 + (wy1 - wy0) * t)}H${fx(b)}`;
  }
  wall +=
    line(bars, c.railDark, M * 0.009) +
    `<path d="${bars}" transform="translate(${fx(M * 0.002)} ${fx(-M * 0.002)})" style="stroke:#7f8fb0;stroke-width:1.1;stroke-opacity:.6"/>`;
  for (let i = 0; i < n; i++)
    wall +=
      line(opening(i, M * 0.006), c.railDark, M * 0.022) +
      line(opening(i, M * 0.008), c.rail, M * 0.013) +
      line(opening(i, M * 0.012), c.railLit, M * 0.0035, 0.8);
  // the sill under them, with books and rolled charts on it
  const sy = wy1 + M * 0.03;
  wall +=
    box(from - M * 0.05, sy, to - from + M * 0.1, M * 0.02, c.railLit, 2, 0.9) +
    box(from - M * 0.05, sy + M * 0.012, to - from + M * 0.1, M * 0.018, c.railDark, 2);
  // the beams overhead, the nearest the biggest, on their knees at the sides
  let beams = '';
  for (const [y, t] of wide ? [[0.082, 0.035], [0.022, 0.06]] : [[0.083, 0.024], [0.05, 0.03], [-0.004, 0.044]]) {
    beams += box(-6, H * y, W + 12, H * t, 'url(#by-beam)') + line(`M-6 ${fx(H * (y + t))}H${fx(W + 6)}`, '#a87243', 1.4, 0.8) + box(-6, H * (y + t), W + 12, M * 0.012, '#0d0704', 0, 0.4);
  } // prettier-ignore
  const own = seeded(16);
  const low = wy1 + M * 0.06;
  wall += wear(
    own,
    (a, b) => [a, low + b],
    () => [own() * W, M * 0.05 * (Math.floor(own() * Math.max(1, (table - low) / (M * 0.05))) + 0.3)],
    M * 0.05,
    { knots: 4, cracks: 5, nicks: 7, scuffs: 4 },
    c
  );
  const [by, bt] = wide ? [0.082, 0.035] : [0.083, 0.024];
  beams += wear(
    own,
    (a, b) => [a, H * by + b],
    () => [own() * W, H * bt * 0.5],
    H * bt,
    { knots: 3, cracks: 6, nicks: 6 },
    c
  );
  wall += beams;

  // ---- the table ----
  const eye = H * (wide ? -0.35 : -0.15);
  const on = lying(cx, wide ? Math.min(W * 0.47, M * 0.86) : W * 0.58, table, H * 1.04, eye);
  let top = '';
  /** A four-sided piece of the table, from (u0, v0) to (u1, v1). */
  const quad = (u0, v0, u1, v1, style) =>
    poly([on([u0, v0]), on([u1, v0]), on([u1, v1]), on([u0, v1])], style);
  top += quad(-1.03, -0.035, 1.03, 1, `fill:${c.railDark}`);
  top += quad(-1, 0, 1, 1, 'fill:url(#by-table)');
  const N = TABLE_ROWS;
  for (let i = 0; i < N; i++) {
    const tone = r();
    top += quad(
      -1,
      i / N,
      1,
      (i + 1) / N,
      `fill:${tone < 0.5 ? c.plankLit : c.plankDark};fill-opacity:${fx(Math.abs(tone - 0.5) * 0.7)}`
    );
    if (i)
      top += line(
        `M${on([-1, i / N])
          .map(fx)
          .join(' ')}L${on([1, i / N])
          .map(fx)
          .join(' ')}`,
        c.seam,
        1.6,
        0.8
      );
  }
  let grain = '';
  for (let i = 0; i < 46; i++) {
    const [u, v] = [between(r, -1, 0.8), r()];
    const [[x0, y], [x1]] = [on([u, v]), on([u + between(r, 0.08, 0.3), v])];
    grain += `M${fx(x0)} ${fx(y)}q${fx((x1 - x0) / 2)} ${fx(between(r, -2, 2))} ${fx(x1 - x0)} 0`;
  }
  top += line(grain, c.plankDark, 1, 0.6);
  top += tableWear({ W, H, M, wide }, on, c);
  // (the raised edge that keeps things from sliding off when the ship rolls)
  const rim = [on([-1.02, -0.02]), on([1.02, -0.02])];
  top +=
    box(rim[0][0], rim[0][1] - M * 0.022, rim[1][0] - rim[0][0], M * 0.028, 'url(#by-beam)', 3) +
    box(rim[0][0], rim[0][1] - M * 0.022, rim[1][0] - rim[0][0], M * 0.007, c.railLit, 2, 0.9);
  top += chips(
    seeded(17),
    Math.max(0, rim[0][0]),
    Math.min(W, rim[1][0]),
    rim[0][1] - M * 0.021,
    M * 0.014,
    wide ? 8 : 5,
    c
  );
  // the map
  const upright = H > W * 1.5;
  const chart = CHARTS[upright ? 'upright' : 'across'];
  const place = wide
    ? { u: 0, v: 0.47, w: 0.56, h: 0.42, turn: -0.03 }
    : upright
      ? { u: 0, v: 0.5, w: 0.54, h: 0.385, turn: -0.035 }
      : { u: 0, v: 0.5, w: 0.55, h: 0.31, turn: -0.03 };
  const at = mapAt(on, chart, place);
  top += seaChart(r, at, chart, M);

  // ---- what's on it ----
  /** A place on the table in px, and how big things are there: `size` px to 100 of their units where the far edge is, and more the nearer they are. */
  const spotOf = ([u, v], size) => {
    const [x, y] = on([u, v]);
    return { x, y, k: (((y - eye) / (table - eye)) * size) / 100 };
  };
  /** Something standing (or lying) at a place on the table: see spotOf. */
  const stand = (inner, where, size, turn = 0) => {
    const { x, y, k } = spotOf(where, size);
    return `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${turn}) scale(${k.toFixed(4)})">${inner}</g>`;
  };
  const u = wide ? M * 0.17 : Math.min(W * 0.2, H * 0.105);
  // (where the candle, the inkwell and the compass are, and how big)
  const put3 = wide
    ? [[[-0.76, 0.17], u], [[0.72, 0.17], u * 0.95], [[0.735, 0.5], u * 1.05]]
    : [[[-0.62, 0.1], u], [[0.52, 0.09], u * 0.86], [[-0.02, 0.035], u * 0.95]]; // prettier-ignore
  let things = stand(CANDLE, ...put3[0]) + stand(INKWELL.well, ...put3[1]);
  if (wide)
    things += stand(ROLLED, [-0.86, 0.6], u * 0.95, -14) + stand(SPYGLASS, [0.5, 0.93], u * 0.95, -12);
  else things += stand(ROLLED, [-0.49, 0.98], u * 0.9, -7) + stand(SPYGLASS, [0.02, 0.93], u * 0.86, -9);
  things += stand(COMPASS.bowl, ...put3[2]) + stand(DIVIDERS, ...(wide ? [[0.14, 0.86], u * 0.6, 24] : [[upright ? 0.09 : 0.2, 0.76], u * 0.62, 24])); // prettier-ignore
  const [candle, well, bowl] = put3.map((p) => spotOf(...p));
  h += screen(wall + top + things);
  // the ship on the map, which leaves it in a win
  const [ax, ay, size] = chart.ship;
  const [shipX, shipY] = at([ax, ay]);
  const across = (at([ax + 1, ay])[0] - shipX) * size; // (px to a unit of its drawing, from side to side)
  h += part('by-mapship', [shipX - across * 13, shipY - across * 15, across * 26, across * 26], laid(at, MAP_SHIP, ax, ay, size)); // prettier-ignore
  // the compass's needle, which never quite settles, under its glass
  const cq = 36 * bowl.k;
  h += el(
    'by-dial',
    { left: `${fx(bowl.x - cq)}px`, top: `${fx(bowl.y + 1.6 * bowl.k - cq)}px`, width: `${fx(cq * 2)}px`, height: `${fx(cq * 2)}px` },
    `<div class="by-spun"><svg class="by-needle" viewBox="-36 -36 72 72">${COMPASS.needle}</svg></div>`
  ); // prettier-ignore
  h += part('bg-stays', [bowl.x - 50 * bowl.k, bowl.y - 30 * bowl.k, 100 * bowl.k, 60 * bowl.k], put(COMPASS.glass, bowl.x, bowl.y, bowl.k)); // prettier-ignore
  // the quill in the inkwell (its nib is at (3, -42) of the well)
  const nib = [well.x + 3 * well.k, well.y - 42 * well.k];
  h += part(
    'by-quill',
    [well.x - 6 * well.k, well.y - 194 * well.k, 96 * well.k, 154 * well.k],
    put(INKWELL.quill, well.x, well.y, well.k),
    { 'transform-origin': `${fx(9 * well.k)}px ${fx(152 * well.k)}px`, ...quillPath(chart, at, nib) }
  );

  // ---- the light: the lantern over the table, the candle, and the moon ----
  const [lx, ly] = wide ? [cx - M * 0.02, H * 0.085] : [W * 0.2, H * 0.095];
  const lk = (M * (wide ? 0.19 : 0.24)) / 100;
  const flame = [candle.x, candle.y - 105 * candle.k];
  h += el('by-gloom', {
    background: darkness(W, H, 0, '#0a0503', 0.6, [
      [lx, ly + 60 * lk, M * (wide ? 0.95 : 1.15), 0.95],
      [cx, H * (wide ? 0.85 : 0.76), M * (wide ? 0.75 : 0.8), 0.85],
      [...flame, M * 0.42, 0.8],
      [mx, my, M * 0.34, 0.7],
    ]),
  });
  /** A round of light about (x, y), q px to each side, which does what `cls` says. */
  const glow = (cls, x, y, q, o) =>
    part(cls, [x - q, y - q, q * 2, q * 2], oval(x, y, q, 'url(#by-warm)', q, o));
  h += glow('by-candlelight', ...flame, M * 0.3, 0.8);
  const fq = 22 * candle.k;
  h += part('by-flame', [candle.x - fq, candle.y - 130 * candle.k, fq * 2, 40 * candle.k], put(FLAME, candle.x, candle.y, candle.k)); // prettier-ignore
  // (the lantern hangs straight down while the ship rolls, and its light goes with it over the table)
  h += glow('by-pool', cx, H * (wide ? 0.8 : 0.74), M * 0.5, 0.3);
  const lq = M * 0.42;
  h += part(
    'by-lantern',
    [lx - lq, 0, lq * 2, ly + 62 * lk + lq],
    line(`M${fx(lx)} -9V${fx(ly + 2)}`, c.iron, 2.4) +
      oval(lx, ly + 62 * lk, lq, 'url(#by-warm)', lq, 0.85) +
      put(lantern('#ffb845', '#fff3c4', c), lx, ly, lk)
  );
  layout.chart = { M, course: chart.course.map(at), ship: [shipX, shipY], across, moon: [mx, my] };
  return `<div class="bg-full by-aboard">${h}</div>`;
}

/** The place t of the way (0 to 1) along the course through `pts`, which goes as `lumps` draws it: [x, y]. */
function onCourse(pts, t) {
  const last = pts.length - 1;
  const f = Math.min(t, 0.9999) * last;
  const i = Math.floor(f);
  const u = f % 1;
  /** Halfway from the k-th point to the next one. */
  const half = (k) => [0, 1].map((d) => (pts[k][d] + pts[k + 1][d]) / 2);
  const from = i ? half(i) : pts[0];
  if (i === last - 1) return from.map((n, d) => n + (pts[last][d] - n) * u);
  const to = half(i + 1);
  return from.map((n, d) => (1 - u) ** 2 * n + 2 * u * (1 - u) * pts[i + 1][d] + u * u * to[d]);
}

/**
 * The way the quill goes in a win, as variables for the stylesheet: from its well to the start of the course on the map,
 * along that in seven steps, and back (--x0 to --x7 and --y0 to --y7, px from where it stands). nib: where its point is.
 */
function quillPath(chart, at, [nx, ny]) {
  const pts = chart.course.map(at);
  const vars = {};
  for (let i = 0; i <= 7; i++) {
    const [x, y] = onCourse(pts, i / 7);
    vars[`--x${i}`] = `${fx(x - nx)}px`;
    vars[`--y${i}`] = `${fx(y - ny)}px`;
  }
  return vars;
}

// ======================================================================
// The wins
// ======================================================================

/** A dolphin at the top of its leap to the right, 160 long, its middle at (0, 0), in the sun. */
const LEAPER =
  area('M-55 14C-64 9-75 9-87 14C-78 18-73 22-70 28C-72 36-77 43-82 50C-69 43-60 33-53 20Z', '#3d6580') +
  area('M6-22C2-33-7-41-17-45C-13-35-13-28-17-18Z', '#3d6580') +
  area('M-59 16C-42-8-16-26 12-25C32-24 46-14 54-5C61-4 68 1 75 8Q77 12 71 12.500C64 13 58 12 52 11C38 17 18 15 0 8C-20 2-42 10-56 21Z', '#54839f') +
  area('M71 12.500C64 13 58 12 52 11C38 17 18 15 0 8C-18 2.500-38 7-52 16C-36 1-14-6 8-3C26 0 40 4 50 3C58 6 66 9 71 12.500Z', '#a9cbd8') +
  area('M71 12.500C64 13 58 12 52 11C38 17 18 15 0 8C-14 3.500-30 5.500-43 11C-28 3-12 0 6 3C24 7 40 8 50 6.500C58 9 66 11 71 12.500Z', '#f2f9f8') +
  area('M27 10C25 22 17 31 5 35C9 27 10 18 10 9Z', '#3d6580') +
  line('M-44 1C-26-13-8-20 11-20C26-20 38-13 47-6', '#d8eff6', 2.200, 0.85) +
  oval(47, 0.5, 2.100, '#14303f') +
  line('M70 9.500Q61 9.500 54 7', '#2b4d63', 1.200); // prettier-ignore

/** Water thrown up at (x, y), `w` px wide, at `t` seconds: a crown of it, and drops. */
function spray(r, x, y, w, t) {
  let drops = '';
  for (let i = 0; i < 13; i++) {
    const [dx, dy] = go(0, 0, between(r, -64, 64), between(r, 22, 50));
    drops += ring(dx, dy, between(r, 1.5, 3.8));
  }
  return sprite(
    'by-spray',
    x - w / 2,
    y - w * 0.56,
    w,
    w * 0.64,
    '-50 -56 100 64',
    oval(0, 2, 40, '#e6fbfb', 5, 0.75) +
      area('M-30 4Q-28-14-20-22Q-18-8-12-2Q-10-26-3-38Q0-18 3-4Q8-24 17-32Q16-12 19-4Q24-14 31-17Q30-4 30 4Z', '#ffffff', 0.92) +
      area(drops, '#ffffff', 0.95),
    { '--t': `${fx(t)}s` }
  ); // prettier-ignore
}

/** A wing of a gull, raised, about where it's joined: its feathers in `colour`. */
const gullWing = (colour) =>
  area('M-5 1C-4-11 5-23 27-30C23-19 16-7 8 2Z', colour) +
  area('M27-30C19-27 14-24 10.500-21L17.500-14.500C21-19 24-24 27-30Z', '#3d4c59');
/** A gull flying to the left, about its middle, 60 wide: its far wing, its body, and its near wing. */
const GULL = {
  far: gullWing('#cbd8e0'),
  body:
    area('M-15.500 0C-12-4.500-5-5 4-3C12-1.500 19-.5 26 .5L25.500 4C16 4.800 5 5.600-5 4.800C-11 4.300-15 3-15.500 0Z', '#ffffff') +
    area('M-11 3.400C-2 5 12 4 25.800 2.200L25.500 4C16 4.800 5 5.600-5 4.800C-8 4.500-10 4-11 3.400Z', '#c3d5df') +
    area('M-15.200-.8L-20 1.400L-14.800 2.200Z', '#f2a53b') +
    oval(-11.800, -0.7, 0.900, '#22313c'),
  near: gullWing('#f4f9fb'),
}; // prettier-ignore

/** A gull's three pictures, one over the other, for a by-beat, which makes its wings beat. box: how much of the drawing's place they show. */
const gullParts = (box) =>
  `<svg class="by-far" viewBox="${box}">${GULL.far}</svg><svg viewBox="${box}">${GULL.body}</svg><svg class="by-near" viewBox="${box}">${GULL.near}</svg>`;

/**
 * Win for Starboard Serenity: the wind fills the sail (that's in the stylesheet), a pod of dolphins leaps along beside the ship,
 * gulls go up past the rail, and the sun glitters on the sea.
 */
function starboardWin(r, W, H) {
  const { M, wide, hz, deep, cap } = layout.starboard;
  // ---- in the water, behind the nearest swell ----
  let water = '';
  for (let i = 0; i < 26; i++) {
    const t = r();
    const q = M * (0.012 + 0.024 * t);
    water += el('by-sparkle', { left: `${fx(r() * W - q)}px`, top: `${fx(hz + deep * (0.03 + 0.7 * t) - q)}px`, width: `${fx(q * 2)}px`, height: `${fx(q * 2)}px`, '--t': `${fx(0.25 + r() * 2.9)}s` }); // prettier-ignore
  }
  const line0 = hz + deep * 0.86; // where they come out of the water
  // each: where along the window it comes out, how far down the sea, how big, and when
  const pod = wide
    ? [[0.62, 0.72, 0.2, 0.25], [0.86, 0.9, 0.27, 0.5], [0.5, 0.9, 0.24, 1], [0.72, 0.8, 0.22, 1.5], [0.92, 0.94, 0.27, 1.875]]
    : [[0.72, 0.72, 0.26, 0.25], [1.02, 0.88, 0.36, 0.5], [0.64, 0.86, 0.32, 1], [0.94, 0.76, 0.28, 1.5], [0.86, 0.94, 0.38, 1.875]]; // prettier-ignore
  for (const [x, down, size, t] of pod) {
    const w = M * size;
    const y = hz + (line0 - hz) * down;
    const [x0, far] = [W * x, w * 1.75];
    const high = w * 0.98;
    water += spray(r, x0, y, w * 0.5, t) + spray(r, x0 - far, y, w * 0.62, t + 0.95);
    water += el(
      'by-leap',
      { left: `${fx(x0 - far - w * 0.6)}px`, top: `${fx(y - w * 2)}px`, width: `${fx(far + w * 1.2)}px`, height: `${fx(w * 2)}px`, '--t': `${t}s`, '--far': `${fx(-far)}px`, '--high': `${fx(-high)}px` },
      `<div class="by-along"><div class="by-over"><svg viewBox="-90 -50 180 105" style="left:${fx(far + w * 0.04)}px;top:${fx(w * 1.72)}px;width:${fx(w * 1.12)}px;height:${fx(w * 0.6533)}px">${`<g transform="scale(-1 1)">${LEAPER}</g>`}</svg></div></div>`
    ); // prettier-ignore
  }
  // ---- in the air, over everything: gulls going up to the left, as if we had startled them ----
  let air = '';
  const flock = wide
    ? [[0.98, 0.7, 0.062, 0.3], [1.02, 0.5, 0.05, 0.5], [1.03, 0.82, 0.07, 0.7], [1.0, 0.6, 0.042, 0.95], [1.04, 0.4, 0.055, 1.15]]
    : [[1.05, 0.72, 0.105, 0.3], [1.08, 0.5, 0.08, 0.5], [1.1, 0.82, 0.12, 0.7], [1.05, 0.6, 0.07, 0.95], [1.1, 0.38, 0.09, 1.15]]; // prettier-ignore
  for (const [x, y, size, t] of flock) {
    const q = M * size;
    air += el(
      'by-startled',
      { left: `${fx(W * x)}px`, top: `${fx(cap * y - q)}px`, width: `${fx(q * 2)}px`, height: `${fx(q * 2)}px`, '--x': `${fx(-W * 1.25)}px`, '--y': `${fx(-H * between(r, 0.2, 0.34))}px`, '--t': `${t}s` },
      `<div class="by-beat" style="--d:${fx(between(r, 0.2, 0.26))}s">${gullParts('-30 -30 60 60')}</div>`
    ); // prettier-ignore
  }
  return [water, air];
}

/** Stars that join up into a compass: where its points are, as [how far out (of its radius), angle, how big a star], its long points first. */
const COMPASS_STARS = [
  ...[0, 90, 180, 270].map((a) => [1, a, 1]),
  ...[45, 135, 225, 315].map((a) => [0.62, a, 0.72]),
  ...[22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map((a) => [0.215, a, 0.45]),
];

/**
 * The compass of stars, `R` px from its middle to its long points, as what goes in its by-rose: its stars, which come from all
 * over a sky W px wide and `high` px tall above its middle, and what joins them up. M: the window's shorter side (how thick its
 * lines are); q: how big its biggest stars are.
 */
function starRose(r, R, { W, high, M, q }) {
  /** Where a star is, in px from the middle. */
  const at = ([far, a]) => go(0, 0, a, far * R);
  /** One of its eight points, from the middle out to `tip`, its two sides lit differently. */
  const point = (tip) => {
    const a = tip[1];
    const [t, l, g] = [at(tip), at([0.215, a - 22.5]), at([0.215, a + 22.5])];
    const art = `${poly([[0, 0], l, t], 'fill:#fff3cf;fill-opacity:.62')}${poly([[0, 0], g, t], 'fill:#ffc36b;fill-opacity:.3')}${line(`M${l.map(fx).join(' ')}L${t.map(fx).join(' ')}L${g.map(fx).join(' ')}`, '#ffe7b0', Math.max(1.6, M * 0.004))}`; // prettier-ignore
    // (its box, no bigger than it is)
    const [xs, ys] = [0, 1].map((d) => [0, t[d], l[d], g[d]]);
    const [x, y] = [Math.min(...xs) - 4, Math.min(...ys) - 4];
    return { box: [x, y, Math.max(...xs) + 4 - x, Math.max(...ys) + 4 - y], art };
  };
  let rose = '';
  const round = R * 1.12;
  const lines = line(`${ring(0, 0, R * 0.78)}${ring(0, 0, R * 0.84)}`, '#ffe7b0', Math.max(1.2, M * 0.003), 0.6); // prettier-ignore
  rose += part('by-joined', [-round, -round, round * 2, round * 2], oval(0, 0, round, 'url(#by-warm)', round, 0.5) + lines, { '--t': '1.5s' }); // prettier-ignore
  // (the short ones lie under the long ones)
  [4, 5, 6, 7, 0, 1, 2, 3].forEach((i) => {
    const { box: where, art } = point(COMPASS_STARS[i]);
    rose += part('by-joined', where, art, { '--t': `${(i < 4 ? 1 : 1.25) + (i % 4) * 0.125}s` });
  });
  // the stars, from all over the sky
  for (const [i, tip] of COMPASS_STARS.entries()) {
    const [x, sy] = at(tip);
    const big = q * tip[2];
    const [fromX, fromY] = [between(r, -0.52, 0.52) * W - x, between(r, -1, 0.35) * high - sy];
    rose += el('by-star', {
      left: `${fx(x - big)}px`, top: `${fx(sy - big)}px`, width: `${fx(big * 2)}px`, height: `${fx(big * 2)}px`,
      '--x': `${fx(fromX)}px`, '--y': `${fx(fromY)}px`, '--t': `${fx(0.125 + (i % 6) * 0.06)}s`,
    }); // prettier-ignore
  }
  return rose;
}

/**
 * Win for Portbound: the wheel spins hard over (that's in the stylesheet), every window in the harbour lights up, and
 * as the sky darkens its stars come together and join up into a compass, which swings to and fro and
 * settles on north.
 */
function portboundWin(r, W, H) {
  const { M, wide, hz, rail, cx, lights, townBox, lamp, moon } = layout.portbound;
  // ---- the town: all of its windows, in four lots from the quay's near end ----
  // (first the dark, behind them, and the moon again over it)
  let town =
    el('by-nightfall by-behind', { '--hz': `${fx(hz)}px`, height: `${fx(rail + M * 0.2)}px` }) +
    part('by-alight', ...moon, { '--t': '0.125s' });
  const lots = ['', '', '', ''];
  for (const [x, y, q] of lights) {
    const i = Math.min(3, Math.floor(((x - townBox[0]) / townBox[2]) * 4));
    lots[Math.max(0, i)] += `M${fx(x - q)} ${fx(y - q * 1.2)}h${fx(q * 2)}v${fx(q * 2.6)}h${fx(-q * 2)}Z`;
  }
  lots.forEach((d, i) => {
    town += part('by-alight', townBox, line(d, '#ffc766', M * 0.007, 0.45) + area(d, '#fff0bd'), { '--t': `${0.25 + i * 0.2}s` }); // prettier-ignore
  });
  town += part('by-alight', [lamp[0] - M * 0.2, lamp[1] - M * 0.2, M * 0.4, M * 0.4], oval(...lamp, M * 0.2, 'url(#by-warm)'), { '--t': '0.25s' }); // prettier-ignore

  // ---- the compass of stars, over the ship ----
  const [y, R] = wide ? [H * 0.33, M * 0.29] : [H * 0.27, M * 0.38];
  let sky = el('by-nightfall', { '--hz': `${fx(hz)}px`, height: `${fx(rail + M * 0.2)}px` });
  const rose = starRose(r, R, { W, high: y, M, q: M * 0.034 * (wide ? 0.9 : 1.1) });
  sky += `<div class="by-rose" style="left:${fx(cx)}px;top:${fx(y)}px">${rose}</div>`;
  return [town, sky];
}

/** The ship that sails up off the map, about its middle, some 130 wide and 140 tall, going to the right: drawn as the map's own is, in ink on paper. */
const PAPER_SHIP =
  area('M-58 34Q-20 46 22 42Q44 39 60 24L48 58Q0 70-44 58Z', '#8a4f2a') +
  area('M-58 34Q-20 46 22 42Q44 39 60 24L57 32Q40 46 20 49Q-20 53-55 42Z', '#c47d48') +
  area('M-36 34C-26 14-26-14-36-34C-14-32 2-16 4 36Q-16 40-36 34Z', '#fdf3d6') +
  area('M-14-30C0-34 4-38 4-40C26-30 40-4 38 32Q22 38 8 37C8 8 2-14-14-30Z', '#f6e3b4') +
  area('M-34-40C-30-50-30-58-34-66C-20-64-10-56-10-38Q-22-34-34-40Z', '#f6e3b4') +
  area('M2-46C6-56 6-64 2-72C18-70 28-60 28-42Q14-38 2-46Z', '#fdf3d6') +
  line('M-34 38V-72M4 42V-80M40 34L70 12', '#5d3a1d', 3) +
  line('M-58 34Q-20 46 22 42Q44 39 60 24L48 58Q0 70-44 58ZM-36 34C-26 14-26-14-36-34C-14-32 2-16 4 36Q-16 40-36 34ZM4-40C26-30 40-4 38 32Q22 38 8 37M-34-40C-30-50-30-58-34-66C-20-64-10-56-10-38Q-22-34-34-40ZM2-46C6-56 6-64 2-72C18-70 28-60 28-42Q14-38 2-46Z', '#5d3a1d', 2.2) +
  area('M4-80L20-86L4-90ZM-34-72L-20-77L-34-81Z', '#b4552f'); // prettier-ignore

/**
 * Win for Chart Table: the quill leaves its well and draws the course on the map again, in gold (it's moved in the stylesheet: see quillPath);
 * then the little ship rises off the paper, sails up over the table, and away into the moonlight.
 */
function chartWin(r, W, H) {
  const { M, course, ship, across, moon } = layout.chart;
  let h = '';
  // ---- the course, dash after dash behind the quill's nib ----
  const N = 24;
  for (let i = 0; i < N; i++) {
    const [a, b] = [onCourse(course, i / N), onCourse(course, (i + 1) / N)];
    const pad = M * 0.03;
    const [x, y] = [Math.min(a[0], b[0]) - pad, Math.min(a[1], b[1]) - pad];
    const d = `M${a.map(fx).join(' ')}L${b.map(fx).join(' ')}`;
    h += part(
      'by-gilt',
      [x, y, Math.abs(a[0] - b[0]) + pad * 2, Math.abs(a[1] - b[1]) + pad * 2],
      line(d, '#ffb347', M * 0.03, 0.22) +
        line(d, '#ffd277', M * 0.015, 0.55) +
        line(d, '#fffbe6', M * 0.0065),
      { '--t': `${fx(0.625 + (i / N) * 1.2)}s` }
    );
  }
  // ---- the ship: from its place on the map, over the table, and off to the moon ----
  const big = M * 0.36; // how wide it is at its nearest
  const k0 = (across * 20) / big;
  const [sx, sy] = ship;
  // its way: a turn towards us, then up to the window: [x, y, scale]
  const way = [
    [sx, sy, k0],
    [sx + W * 0.03, sy - M * 0.1, k0 * 1.9],
    [W * 0.5, H * 0.63, 0.92],
    [W * 0.42, H * 0.46, 1],
    [W * 0.55, H * 0.32, 0.56],
    [moon[0], moon[1] + M * 0.03, 0.12],
  ];
  // stars in its wake
  for (let i = 0; i < 30; i++) {
    const f = r() * (way.length - 1.001);
    const [a, b] = [way[Math.floor(f)], way[Math.floor(f) + 1]];
    const u = f % 1;
    const wide = big * (a[2] + (b[2] - a[2]) * u);
    const q = M * between(r, 0.016, 0.036);
    const x = a[0] + (b[0] - a[0]) * u + between(r, -0.42, 0.42) * wide;
    const y = a[1] + (b[1] - a[1]) * u + between(r, 0.1, 0.5) * wide;
    h += el('by-sparkle by-gold', { left: `${fx(x - q)}px`, top: `${fx(y - q)}px`, width: `${fx(q * 2)}px`, height: `${fx(q * 2)}px`, '--t': `${fx(1.9 + (f / (way.length - 1)) * 1.45)}s` }); // prettier-ignore
  }
  const vars = {};
  // (a place on its way, and how big it is there)
  way.forEach(([x, y, k], i) => {
    vars[`--x${i}`] = `${fx(x)}px`;
    vars[`--y${i}`] = `${fx(y)}px`;
    vars[`--k${i}`] = k.toFixed(4);
  });
  h += el(
    'by-voyage',
    vars,
    `<div class="by-bob">${sprite('', -big * 0.9, -big * 0.9, big * 1.8, big * 1.8, '-117 -125 234 234', oval(0, -10, 112, 'url(#by-warm)', 112, 0.6) + PAPER_SHIP)}</div>`
  );
  return h;
}

export const SHIP_DESIGNS = { starboard, portbound, 'chart-table': chartTable };
export const SHIP_WINS = {
  starboard: { speed: 1.6, draw: starboardWin, into: ['.by-water'] },
  portbound: { speed: 1.4, draw: portboundWin, into: ['.by-harbour', '.by-aloft'] },
  'chart-table': { draw: chartWin, into: '.by-aboard' },
};
export const SHIP_SEEDS = { starboard: 101, portbound: 102, 'chart-table': 103 };
