// Backgrounds and win effects for Dunes, Autumn and Lighthouse. Same rules as
// the other background files (js/backgrounds.js explains them): only
// transform and opacity animate, layouts come from a seeded random generator
// so a theme always looks the same, and each scene is one still picture (an
// SVG drawn in screen pixels) with a few small things moving over it.
// Styles: css/backgrounds-scenes.css (classes start with bn-).
//
// Each theme here is a design function (`name(r)`, r: the theme's seeded
// random numbers) returning the background's HTML, and a win effect
// (`nameWin(r, W, H)`: W and H the window in px) returning the extra layer's
// HTML. They're exported at the bottom and joined to the rest in
// js/backgrounds.js.

import { fx, el, rings, between, deg, pick, screen } from './bg-kit.js';

// Where things the win effects start from were drawn (set by the designs:
// a win only plays over its own theme's background, so the design ran first).
const layout = {};

/** A smooth line through points [[x, y]...], as the middle of an SVG path (no "M"). */
function curve(pts) {
  let d = '';
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const mx = (x0 + x1) / 2;
    d += `C${fx(mx)} ${fx(y0)} ${fx(mx)} ${fx(y1)} ${fx(x1)} ${fx(y1)}`;
  }
  return d;
}

// ======================================================================
// Dunes
// ======================================================================

/** A camel seen from the side, in a 40 x 30 box, facing right. */
const CAMEL =
  '<ellipse cx="18" cy="14" rx="11" ry="5.2"/>' +
  '<path d="M10.5 11.5Q16 0 22.5 10.5Z"/>' +
  '<path d="M26 12C30.5 12 30.5 6.5 32.5 3L36 3.6C34.6 7 35 13.5 29 17.5Z"/>' +
  '<ellipse cx="36.2" cy="3.6" rx="3.1" ry="1.8"/>' +
  '<path d="M9.4 16.5 8.4 29h1.8l1.9-11.5zM15.5 18l.3 11h1.8l.5-11zM21.6 18l.7 11h1.8l-.3-11zM26 16.5 28.1 29h1.8l-1.5-13.5z"/>' +
  '<path d="M7.2 12.5C5.4 14 5.4 17 5.8 19.5" style="fill:none;stroke-width:1;stroke-linecap:round"/>';

/** A saguaro cactus standing in a 40 x 80 box. */
function cactus(light, dark) {
  const arm = (d) => `<path d="${d}" style="fill:none;stroke:${light};stroke-width:7;stroke-linecap:round"/>`;
  return (
    arm('M20 52H8V34') +
    arm('M20 44H33V26') +
    `<rect x="14" y="6" width="12" height="76" rx="6" style="fill:${light}"/>` +
    `<path d="M22 8v72M30.5 28v14M10.5 36v14" style="stroke:${dark};stroke-width:2.2;stroke-linecap:round;fill:none"/>` +
    `<path d="M17.5 10v70" style="stroke:#fff;stroke-opacity:.18;stroke-width:1.6;stroke-linecap:round;fill:none"/>`
  );
}

/** A tumbleweed: a tangle of dry twigs in a 40 x 40 box. */
function tumbleweed(r) {
  let g = '';
  for (let i = 0; i < 16; i++) {
    const a = r() * Math.PI * 2;
    const b = a + between(r, 1.6, 3.6);
    const ra = between(r, 12, 18);
    const rb = between(r, 10, 18);
    g += `<path d="M${fx(20 + Math.cos(a) * ra)} ${fx(20 + Math.sin(a) * ra)}Q${fx(20 + between(r, -7, 7))} ${fx(20 + between(r, -7, 7))} ${fx(20 + Math.cos(b) * rb)} ${fx(20 + Math.sin(b) * rb)}"/>`;
  }
  return `<svg viewBox="0 0 40 40"><g style="fill:none;stroke:#9a7446;stroke-width:1.3;stroke-linecap:round">${g}</g><circle cx="20" cy="20" r="17" style="fill:none;stroke:#b08a58;stroke-width:1.2;stroke-dasharray:5 3"/></svg>`;
}

/** A soaring bird seen from far below, in a 40 x 14 box. */
const SOARER =
  '<svg viewBox="0 0 40 14"><path d="M1 3C8 3 14 6 20 11C26 6 32 3 39 3C32 6 26 9 20 13.5C14 9 8 6 1 3Z" style="fill:#7a563e"/></svg>';

/** Dunes: a desert in the morning: a big pale sun, mesas far off, dune after dune, cacti, and a line of camels. */
function dunes(r) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const M = Math.min(W, H);
  const hz = H * 0.4; // the horizon
  const sun = [W * 0.2, H * 0.15];
  let art =
    '<defs>' +
    `<radialGradient id="bn-sun" cx="${fx(sun[0])}" cy="${fx(sun[1])}" r="${fx(Math.max(W, H) * 0.6)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff7da" stop-opacity=".95"/><stop offset=".25" stop-color="#ffe9b5" stop-opacity=".5"/><stop offset="1" stop-color="#ffe9b5" stop-opacity="0"/></radialGradient>` +
    '</defs>' +
    `<rect width="${fx(W)}" height="${fx(H)}" style="fill:url(#bn-sun)"/>` +
    `<circle cx="${fx(sun[0])}" cy="${fx(sun[1])}" r="${fx(M * 0.085)}" style="fill:#fffbe9"/>`;
  // flat-topped mesas on the horizon, pale with distance
  for (const [cx, w, hgt] of [
    [W * 0.62, M * 0.3, M * 0.085],
    [W * 0.86, M * 0.2, M * 0.06],
    [W * 0.42, M * 0.12, M * 0.04],
  ]) {
    art += `<path d="M${fx(cx - w / 2)} ${fx(hz + 2)}L${fx(cx - w * 0.36)} ${fx(hz - hgt * 0.55)}L${fx(cx - w * 0.3)} ${fx(hz - hgt)}H${fx(cx + w * 0.26)}L${fx(cx + w * 0.34)} ${fx(hz - hgt * 0.5)}L${fx(cx + w / 2)} ${fx(hz + 2)}Z" style="fill:#e8c9ad"/>`;
    art += `<path d="M${fx(cx + w * 0.05)} ${fx(hz - hgt)}H${fx(cx + w * 0.26)}L${fx(cx + w * 0.34)} ${fx(hz - hgt * 0.5)}L${fx(cx + w / 2)} ${fx(hz + 2)}H${fx(cx + w * 0.12)}Z" style="fill:#dcb698"/>`;
  }
  // The dunes, far to near. Each layer is a line of crests; every crest has a
  // sunlit side and, to its right, a face in shadow.
  const layers = [
    { base: hz, amp: M * 0.006, n: 3, light: '#f3d9b4', dark: '#e6c39a' },
    { base: hz + (H - hz) * 0.16, amp: M * 0.04, n: 3, light: '#f0cc9b', dark: '#dcae7d' },
    { base: hz + (H - hz) * 0.38, amp: M * 0.055, n: 2, light: '#ebbf85', dark: '#d19c66' },
    { base: hz + (H - hz) * 0.66, amp: M * 0.07, n: 2, light: '#e6b272', dark: '#c58a52' },
  ];
  layers.forEach((L, li) => {
    // valleys and peaks in turn, from past the left edge to past the right
    const pts = [];
    const steps = L.n * 2;
    const off = between(r, 0, 0.6);
    for (let i = -1; i <= steps + 1; i++) {
      const peak = (i + li) % 2 === 0;
      pts.push([((i + off) / steps) * W, L.base + (peak ? -L.amp : L.amp) * between(r, 0.6, 1), peak]);
    }
    art += `<path d="M${fx(pts[0][0])} ${fx(pts[0][1])}${curve(pts)}V${fx(H)}H${fx(pts[0][0])}Z" style="fill:${L.light}"/>`;
    if (li === 0) return; // (the far ridge is too distant for shadows)
    for (let i = 0; i < pts.length - 1; i++) {
      if (!pts[i][2]) continue;
      const [px, py] = pts[i];
      const [vx, vy] = pts[i + 1];
      // the face runs down and away at the same slant on every screen: its
      // foot is half as far left of the crest as it is below it
      const drop = (H - L.base) * 0.75 + L.amp;
      art += `<path d="M${fx(px)} ${fx(py)}${curve([pts[i], pts[i + 1]])}L${fx(vx + drop * 0.25)} ${fx(vy + drop)}H${fx(px - drop * 0.5)}Q${fx(px + drop * 0.12)} ${fx(py + drop * 0.45)} ${fx(px)} ${fx(py)}Z" style="fill:${L.dark};fill-opacity:.8"/>`;
    }
  });
  // wind ripples in the nearest sand
  for (let i = 0; i < 9; i++) {
    const y = H * between(r, 0.86, 0.99);
    const x = W * between(r, -0.1, 0.8);
    const w = M * between(r, 0.2, 0.45);
    art += `<path d="M${fx(x)} ${fx(y)}q${fx(w / 4)} ${fx(-M * 0.012)} ${fx(w / 2)} 0t${fx(w / 2)} 0" style="fill:none;stroke:#b98049;stroke-opacity:.35;stroke-width:${fx(Math.max(1, M * 0.004))};stroke-linecap:round"/>`;
  }
  let h =
    el('bg-glow', { background: 'linear-gradient(#bfe0ec, #e7ecdf 24%, #fbe7c4 40%, #f3d9b4)' }) +
    screen(art);
  // the sun's glow, breathing slowly
  h += el('bn-sunglow', {
    left: `${fx(sun[0])}px`,
    top: `${fx(sun[1])}px`,
    width: `${fx(M * 0.5)}px`,
    height: `${fx(M * 0.5)}px`,
  });
  // two birds soaring on the warm air
  for (let i = 0; i < 2; i++) {
    h += el(
      'bg-shape bg-float',
      {
        left: `${fx(between(r, 45, 80))}%`,
        top: `${fx(between(r, 6, 22))}%`,
        width: `${fx(5 + i * 2)}vmin`,
        height: `${fx((5 + i * 2) * 0.35)}vmin`,
        '--dx': `${fx(between(r, -30, -14))}vmin`,
        '--dy': `${fx(between(r, -4, 6))}vmin`,
        '--d': `${fx(between(r, 16, 24))}s`,
        '--delay': `${fx(-r() * 20)}s`,
      },
      SOARER
    );
  }
  // a line of camels crossing the far ridge, very slowly
  {
    const ch = M * 0.05;
    const cw = (ch * 40) / 30;
    let camels = '';
    for (let i = 0; i < 4; i++) {
      camels += `<svg viewBox="0 0 40 30" style="position:absolute;left:${fx(i * cw * 1.25)}px;top:${fx(i % 2 ? ch * 0.03 : 0)}px;width:${fx(cw)}px;height:${fx(ch)}px;fill:#8d5f43;stroke:#8d5f43">${CAMEL}</svg>`;
    }
    h += el(
      'bn-caravan',
      {
        top: `${fx(hz - ch * 0.94)}px`,
        width: `${fx(cw * 5)}px`,
        height: `${fx(ch)}px`,
        '--d': '150s',
        '--rs': 0.55,
      },
      camels
    );
  }
  // wisps of sand blowing off the crests
  for (let i = 0; i < 7; i++) {
    const L = layers[1 + (i % 3)];
    h += el('bn-wisp', {
      left: `${fx(between(r, 0, 80))}%`,
      top: `${fx(L.base - L.amp * between(r, 0.2, 1.1))}px`,
      width: `${fx(between(r, 14, 26))}vmin`,
      '--d': `${fx(between(r, 5, 9))}s`,
      '--delay': `${fx(-r() * 9)}s`,
    });
  }
  // cacti near the edges (clear of the crossword and the wheel), swaying a hair
  const spots = [
    [W * 0.07, H * 0.8, M * 0.2],
    [W * 0.93, H * 0.64, M * 0.15],
    [W * 0.8, H * 0.93, M * 0.11],
  ];
  for (const [x, y, s] of spots) {
    h += el(
      'bn-cactus',
      {
        left: `${fx(x - s * 0.25)}px`,
        top: `${fx(y - s)}px`,
        width: `${fx(s * 0.5)}px`,
        height: `${fx(s)}px`,
      },
      `<svg viewBox="0 0 40 84" style="overflow:visible"><ellipse cx="26" cy="83" rx="20" ry="2.6" style="fill:#a8713f;fill-opacity:.35"/>${cactus('#6f9a67', '#4f7a51')}</svg>`
    );
  }
  // a tumbleweed bowling across the foreground now and then
  h += el(
    'bn-roll',
    {
      top: `${fx(H * 0.9 - M * 0.07)}px`,
      width: `${fx(M * 0.07)}px`,
      height: `${fx(M * 0.07)}px`,
      '--d': '34s',
    },
    `<div class="bn-spin" style="--sd:2.4s">${tumbleweed(r)}</div>`
  );
  return h;
}

/** Win: a gust: sand streams across, tumbleweeds bowl through (the camels hurry, the wisps fly). */
function dunesWin(r, W, H) {
  const M = Math.min(W, H);
  let h = '';
  for (let i = 0; i < 46; i++) {
    const long = i % 3 === 0;
    h += el('bx-gust bn-grain', {
      top: `${fx(between(r, 20, 98))}%`,
      width: `${fx(long ? between(r, 8, 18) : between(r, 0.6, 1.3))}vmin`,
      height: `${fx(long ? 0.4 : between(r, 0.6, 1.3))}vmin`,
      '--dy': `${fx(between(r, -10, 8))}vh`,
      '--t': `${fx(r() * 2.2)}s`,
      '--d': `${fx(between(r, 1, 1.9))}s`,
    });
  }
  for (let i = 0; i < 5; i++) {
    const s = M * between(r, 0.07, 0.12);
    h += el(
      'bx-gust',
      {
        top: `${fx(H * between(r, 0.5, 0.92) - s)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        '--dy': `${fx(between(r, -4, 4))}vh`,
        '--t': `${fx(r() * 1.6)}s`,
        '--d': `${fx(between(r, 1.8, 2.6))}s`,
      },
      `<div class="bn-spin" style="--sd:${fx(between(r, 0.5, 0.8))}s">${tumbleweed(r)}</div>`
    );
  }
  return h;
}

// ======================================================================
// Autumn
// ======================================================================

const FALL = ['#e8722c', '#f2a03d', '#c9432b', '#edc34a', '#d9572b', '#b5352a'];

// the canopy's leaves in shadow, further up
const FALL_DEEP = ['#c4531f', '#a8361f', '#d98a2b', '#b9461f', '#8f2c1c', '#cf6a24'];

// Leaf outlines for the canopy, each about 20 units across, centre 0 0: a
// maple leaf, an oak leaf and a pointed oval one.
const LEAF_SHAPES = [
  'M0-10 2.2-4.6 7.6-7 5.4-1.4 10 1.6 4 3.2 4.6 8.6 0 5.6-4.6 8.6-4 3.2-10 1.6-5.4-1.4-7.6-7-2.2-4.6Z',
  'M0-10C2-9 3-8 2.6-6.4 5-7 6.4-5 5-3.2 7.6-3 8-.4 6 .8 8 2 7 4.6 4.6 4.4 5 7 2.6 8 0 10-2.6 8-5 7-4.6 4.4-7 4.6-8 2-6 .8-8-.4-7.6-3-5-3.2-6.4-5-5-7-2.6-6.4-3-8-2-9 0-10Z',
  'M0-10C5-6 6 2 0 10-6 2-5-6 0-10Z',
];

/** A maple leaf in a 24 x 24 box (centre 0 0), in one of the autumn colours. */
function leaf(color) {
  return (
    `<svg viewBox="-12 -12 24 24"><path d="M0-10 2.2-4.6 7.6-7 5.4-1.4 10 1.6 4 3.2 4.6 8.6 0 5.6-4.6 8.6-4 3.2-10 1.6-5.4-1.4-7.6-7-2.2-4.6Z" style="fill:${color}"/>` +
    '<path d="M0 10.5V-4M0 3 4 0M0 3-4 0" style="fill:none;stroke:#000;stroke-opacity:.22;stroke-width:.8;stroke-linecap:round"/></svg>'
  );
}

/** A tree trunk from the ground at (x, H) up past the top of the screen, w wide at the foot, leaning a little. */
function trunk(r, x, w, H, fill) {
  const lean = between(r, -w, w);
  const top = w * 0.55;
  return `<path d="M${fx(x - w / 2 - w * 0.35)} ${fx(H)}C${fx(x - w / 2)} ${fx(H * 0.9)} ${fx(x - w / 2 + lean * 0.3)} ${fx(H * 0.5)} ${fx(x + lean - top / 2)} -4H${fx(x + lean + top / 2)}C${fx(x + w / 2 + lean * 0.3)} ${fx(H * 0.5)} ${fx(x + w / 2)} ${fx(H * 0.9)} ${fx(x + w / 2 + w * 0.4)} ${fx(H)}Z" style="fill:${fill}"/>`;
}

/** Autumn: a wood in low sun: tall trunks, a canopy turning, light between the trees, and leaves coming down. */
function autumn(r) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const M = Math.min(W, H);
  const sun = [W * 0.68, H * 0.34];
  let art =
    '<defs>' +
    `<radialGradient id="bn-low" cx="${fx(sun[0])}" cy="${fx(sun[1])}" r="${fx(Math.max(W, H) * 0.62)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffd48a" stop-opacity=".75"/><stop offset=".3" stop-color="#f6a04a" stop-opacity=".38"/><stop offset="1" stop-color="#f6a04a" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="bn-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b3a22"/><stop offset="1" stop-color="#3a1f17"/></linearGradient>` +
    '</defs>' +
    `<rect width="${fx(W)}" height="${fx(H)}" style="fill:url(#bn-low)"/>`;
  // trees far back, faint in the haze
  for (let x = between(r, 0, M * 0.08); x < W; x += M * between(r, 0.07, 0.15)) {
    art += trunk(r, x, M * between(r, 0.012, 0.028), H * 0.86, '#8a5236');
  }
  // the forest floor, rising a little to each side
  const floorY = H * 0.84;
  art += `<path d="M0 ${fx(floorY - M * 0.04)}Q${fx(W * 0.5)} ${fx(floorY + M * 0.05)} ${fx(W)} ${fx(floorY - M * 0.05)}V${fx(H)}H0Z" style="fill:url(#bn-floor)"/>`;
  // trees in the middle distance
  for (let i = 0; i < 5; i++) {
    const x = W * (i < 2 ? between(r, 0.14, 0.34) : between(r, 0.6, 0.9));
    art += trunk(r, x, M * between(r, 0.035, 0.055), H * 0.9, '#5b3323');
  }
  // light slanting between the trunks
  let shafts = '';
  for (let i = 0; i < 5; i++) {
    const a = between(r, 0.15, 0.95) * Math.PI;
    const spread = between(r, 0.035, 0.07);
    const far = Math.max(W, H) * 1.3;
    shafts += `<path d="M${fx(sun[0])} ${fx(sun[1])}L${fx(sun[0] + Math.cos(a) * far)} ${fx(sun[1] + Math.sin(a) * far)}L${fx(sun[0] + Math.cos(a + spread) * far)} ${fx(sun[1] + Math.sin(a + spread) * far)}Z"/>`;
  }
  // big trunks close by, at the sides, with a branch or two reaching in
  let near = '';
  const dark = '#2e1912';
  near += trunk(r, W * 0.035, M * 0.15, H, dark);
  near += trunk(r, W * 0.985, M * 0.13, H, dark);
  near += `<path d="M${fx(W * 0.03)} ${fx(H * 0.2)}C${fx(W * 0.14)} ${fx(H * 0.14)} ${fx(W * 0.22)} ${fx(H * 0.1)} ${fx(W * 0.31)} ${fx(H * 0.04)}" style="fill:none;stroke:${dark};stroke-width:${fx(M * 0.022)};stroke-linecap:round"/>`;
  near += `<path d="M${fx(W * 0.2)} ${fx(H * 0.11)}C${fx(W * 0.24)} ${fx(H * 0.07)} ${fx(W * 0.25)} ${fx(H * 0.04)} ${fx(W * 0.3)} ${fx(H * 0.02)}" style="fill:none;stroke:${dark};stroke-width:${fx(M * 0.012)};stroke-linecap:round"/>`;
  near += `<path d="M${fx(W * 0.98)} ${fx(H * 0.27)}C${fx(W * 0.9)} ${fx(H * 0.2)} ${fx(W * 0.84)} ${fx(H * 0.14)} ${fx(W * 0.74)} ${fx(H * 0.05)}" style="fill:none;stroke:${dark};stroke-width:${fx(M * 0.02)};stroke-linecap:round"/>`;
  // the canopy: boughs of turning leaves across the top, deepest in the
  // corners. Shadowed masses first, then leaf upon leaf over them, the
  // lowest ones hanging clear so the edge is ragged, not a line.
  const depth = (x) => (0.06 + Math.abs(x / W - 0.5) * 2 * 0.1) * H; // how far down the leaves reach at x
  let canopy = '<defs>' + LEAF_SHAPES.map((d, i) => `<path id="bn-leaf${i}" d="${d}"/>`).join('') + '</defs>';
  for (let x = -M * 0.05; x < W + M * 0.05; x += M * 0.07) {
    const d = depth(x);
    canopy += `<ellipse cx="${fx(x)}" cy="${fx(d * 0.25)}" rx="${fx(M * between(r, 0.07, 0.1))}" ry="${fx(d * between(r, 0.55, 0.7))}" style="fill:#6e2a1a"/>`;
  }
  // (enough to cover the boughs about three leaves deep)
  const leaves = Math.round(((W * H * 0.11) / (M * M * 0.0045)) * 7);
  const placed = [];
  for (let i = 0; i < leaves; i++) {
    const x = between(r, -0.02, 1.02) * W;
    // (more of them high up, a few hanging low)
    const y = -M * 0.02 + Math.pow(r(), 1.5) * (depth(x) + M * 0.03);
    placed.push([y, x]);
  }
  // back to front: the highest first, so lower leaves overlap them
  placed.sort((p, q) => p[0] - q[0]);
  for (const [y, x] of placed) {
    const s = (M * between(r, 0.05, 0.085)) / 20; // (the shapes are 20 units across)
    const lit = y > depth(x) * 0.5; // the lower leaves catch the low sun
    canopy += `<use href="#bn-leaf${Math.floor(r() * LEAF_SHAPES.length)}" transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(between(r, 0, 360))}) scale(${fx(s)})" style="fill:${pick(r, lit ? FALL : FALL_DEEP)}"/>`;
  }
  // leaves lying on the ground
  let litter = '';
  for (let i = 0; i < Math.round(70 + (W / M) * 40); i++) {
    const x = r() * W;
    const y = between(r, floorY - M * 0.02, H);
    const s = M * between(r, 0.012, 0.024) * (0.6 + ((y - floorY) / (H - floorY)) * 0.7);
    litter += `<ellipse cx="${fx(x)}" cy="${fx(y)}" rx="${fx(s)}" ry="${fx(s * 0.45)}" transform="rotate(${fx(between(r, -40, 40))} ${fx(x)} ${fx(y)})" style="fill:${pick(r, FALL)};fill-opacity:${fx(between(r, 0.55, 0.9))}"/>`;
  }
  art += litter + near + canopy;
  let h =
    el('bg-glow', { background: 'linear-gradient(#8a4b28, #7a4026 35%, #5e3122 70%, #45241b)' }) +
    screen(`<g style="fill:#ffd9a0;fill-opacity:.1">${shafts}</g>`, 'bg-full bn-shafts') +
    screen(art);
  // leaves coming down, turning over as they fall
  for (let i = 0; i < 18; i++) {
    const t0 = r() * 360;
    const size = between(r, 3.2, 6);
    h += el(
      'bx-fall',
      {
        left: `${fx(between(r, -2, 98))}%`,
        width: `${fx(size)}vmin`,
        height: `${fx(size)}vmin`,
        '--y0': '-10vh',
        '--y1': '108vh',
        '--rs': fx(r()),
        '--d': `${fx(between(r, 11, 20))}s`,
        '--delay': `${fx(-r() * 20)}s`,
      },
      el(
        'bx-tumble',
        {
          '--sx': `${fx(between(r, 3, 8))}vmin`,
          '--r0': deg(t0),
          '--r1': deg(t0 + between(r, 90, 220)),
          '--sd': `${fx(between(r, 1.8, 3.4))}s`,
          '--sdelay': `${fx(-r() * 3)}s`,
        },
        leaf(pick(r, FALL))
      )
    );
  }
  return h;
}

/** Win: a gust takes the leaves: a flurry blows across and whirls up off the ground (the falling ones hurry). */
function autumnWin(r, W, H) {
  let h = '';
  for (let i = 0; i < 54; i++) {
    const s = between(r, 3, 6.5);
    const t0 = r() * 360;
    h += el(
      'bx-gust',
      {
        top: `${fx(between(r, 2, 96))}%`,
        width: `${fx(s)}vmin`,
        height: `${fx(s)}vmin`,
        '--dy': `${fx(between(r, -34, 12))}vh`,
        '--t': `${fx(r() * 2.1)}s`,
        '--d': `${fx(between(r, 1.3, 2.4))}s`,
      },
      el(
        'bx-tumble',
        {
          '--sx': '2vmin',
          '--r0': deg(t0),
          '--r1': deg(t0 + 300),
          '--sd': `${fx(between(r, 0.3, 0.65))}s`,
          '--sdelay': '0s',
        },
        leaf(pick(r, FALL))
      )
    );
  }
  return h;
}

// ======================================================================
// Lighthouse
// ======================================================================

/** A row of small waves, w wide: little crests one after another. */
function crests(r, w, step, amp) {
  let d = '';
  for (let x = 0; x < w; x += step * between(r, 0.8, 1.6)) {
    const len = step * between(r, 0.35, 0.6);
    d += `M${fx(x)} ${fx(amp)}q${fx(len / 2)} ${fx(-amp * 1.6)} ${fx(len)} 0`;
  }
  return d;
}

/** Lighthouse: a headland at night: the lamp turning, its beam sweeping the dark, a moon on the water, a ship far out. */
function lighthouse(r) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const M = Math.min(W, H);
  const hz = H * 0.56; // where the sea meets the sky
  const moon = [W * 0.8, H * 0.13];
  // the tower: its foot on the headland at the left, the lamp at the top
  const th = M * 0.34;
  const tx = Math.max(W * 0.15, M * 0.1);
  const foot = hz - M * 0.045;
  const lamp = [tx, foot - th - M * 0.022];
  layout.lamp = lamp;
  let art =
    '<defs>' +
    `<radialGradient id="bn-moon" cx="${fx(moon[0])}" cy="${fx(moon[1])}" r="${fx(M * 0.42)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#cfe0ff" stop-opacity=".5"/><stop offset="1" stop-color="#cfe0ff" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="bn-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14305a"/><stop offset=".35" stop-color="#0d2140"/><stop offset="1" stop-color="#07111f"/></linearGradient>` +
    '</defs>';
  // stars
  for (let i = 0; i < Math.round(60 + (W / M) * 30); i++) {
    art += `<circle cx="${fx(r() * W)}" cy="${fx(r() * hz * 0.95)}" r="${fx(between(r, 0.4, 1.2))}" style="fill:#fff;fill-opacity:${fx(between(r, 0.25, 0.85))}"/>`;
  }
  // the moon, with a bank of cloud across its foot
  art +=
    `<rect width="${fx(W)}" height="${fx(hz)}" style="fill:url(#bn-moon)"/>` +
    `<circle cx="${fx(moon[0])}" cy="${fx(moon[1])}" r="${fx(M * 0.06)}" style="fill:#eef4ff"/>` +
    `<circle cx="${fx(moon[0] - M * 0.018)}" cy="${fx(moon[1] - M * 0.012)}" r="${fx(M * 0.012)}" style="fill:#cfdcf2"/>` +
    `<circle cx="${fx(moon[0] + M * 0.02)}" cy="${fx(moon[1] + M * 0.018)}" r="${fx(M * 0.008)}" style="fill:#cfdcf2"/>`;
  // the sea, and the moon's road across it
  art += `<rect y="${fx(hz)}" width="${fx(W)}" height="${fx(H - hz)}" style="fill:url(#bn-sea)"/>`;
  for (let i = 0; i < 34; i++) {
    const t = Math.pow(r(), 1.4);
    const y = hz + (H - hz) * (0.02 + t * 0.9);
    const w = M * (0.02 + t * 0.14) * between(r, 0.5, 1);
    const x = moon[0] + between(r, -1, 1) * M * (0.02 + t * 0.12);
    art += `<path d="M${fx(x - w / 2)} ${fx(y)}h${fx(w)}" style="stroke:#dfeaff;stroke-opacity:${fx(between(r, 0.25, 0.7))};stroke-width:${fx(1 + t * 1.6)};stroke-linecap:round"/>`;
  }
  // small waves everywhere, closer together towards the horizon
  for (let i = 0; i < 9; i++) {
    const t = (i + 1) / 10;
    const y = hz + (H - hz) * t * t;
    art += `<path transform="translate(${fx(-r() * 40)} ${fx(y)})" d="${crests(r, W + 60, M * (0.05 + t * 0.12), M * (0.003 + t * 0.008))}" style="fill:none;stroke:#7fa3d6;stroke-opacity:${fx(0.12 + t * 0.18)};stroke-width:${fx(1 + t)};stroke-linecap:round"/>`;
  }
  // the keeper's house stands beside the tower (drawn below)
  const kw = M * 0.085;
  const kx = tx + M * 0.05;
  // the headland: dark rock rising out of the sea at the left. Its level top
  // runs to 55% of its width, so it's made wide enough to carry the house.
  const hw = Math.max(W * 0.38, (kx + kw + M * 0.04) / 0.55);
  art +=
    `<path d="M0 ${fx(foot - M * 0.03)}C${fx(hw * 0.2)} ${fx(foot - M * 0.035)} ${fx(hw * 0.4)} ${fx(foot + M * 0.005)} ${fx(hw * 0.55)} ${fx(foot + M * 0.004)}C${fx(hw * 0.7)} ${fx(foot + M * 0.01)} ${fx(hw * 0.76)} ${fx(hz + M * 0.01)} ${fx(hw * 0.86)} ${fx(hz + M * 0.03)}L${fx(hw)} ${fx(hz + M * 0.075)}L${fx(hw * 0.8)} ${fx(hz + M * 0.11)}L${fx(hw * 0.55)} ${fx(hz + M * 0.17)}L${fx(hw * 0.22)} ${fx(hz + M * 0.2)}L0 ${fx(hz + M * 0.25)}Z" style="fill:#0a1220"/>` +
    `<path d="M${fx(hw * 0.55)} ${fx(foot + M * 0.004)}C${fx(hw * 0.7)} ${fx(foot + M * 0.01)} ${fx(hw * 0.76)} ${fx(hz + M * 0.01)} ${fx(hw * 0.86)} ${fx(hz + M * 0.03)}L${fx(hw)} ${fx(hz + M * 0.075)}L${fx(hw * 0.8)} ${fx(hz + M * 0.11)}L${fx(hw * 0.7)} ${fx(hz + M * 0.03)}Z" style="fill:#16233a"/>` +
    // surf at the foot of the rocks
    `<path transform="translate(${fx(hw * 0.2)} ${fx(hz + M * 0.2)})" d="${crests(r, hw * 0.85, M * 0.05, M * 0.006)}" style="fill:none;stroke:#cfe0ff;stroke-opacity:.45;stroke-width:1.6;stroke-linecap:round"/>`;
  // the keeper's house, one window lit
  {
    const kh = kw * 0.5;
    art +=
      `<rect x="${fx(kx)}" y="${fx(foot - kh + M * 0.004)}" width="${fx(kw)}" height="${fx(kh)}" style="fill:#c9d2de"/>` +
      `<path d="M${fx(kx - kw * 0.06)} ${fx(foot - kh + M * 0.004)}L${fx(kx + kw * 0.5)} ${fx(foot - kh * 1.6)}L${fx(kx + kw * 1.06)} ${fx(foot - kh + M * 0.004)}Z" style="fill:#7d2f2a"/>` +
      `<rect x="${fx(kx + kw * 0.58)}" y="${fx(foot - kh * 0.72)}" width="${fx(kw * 0.2)}" height="${fx(kh * 0.34)}" style="fill:#ffd978"/>` +
      `<rect x="${fx(kx + kw * 0.18)}" y="${fx(foot - kh * 0.6)}" width="${fx(kw * 0.18)}" height="${fx(kh * 0.6)}" style="fill:#4a3a36"/>`;
  }
  // the tower: white with two red bands, shaded on the side away from the moon,
  // a gallery, the lamp room and its cap
  {
    const wb = th * 0.2; // width at the foot
    const wt = th * 0.12; // and at the gallery
    const at = (t) => [tx - (wb + (wt - wb) * t) / 2, tx + (wb + (wt - wb) * t) / 2, foot - th * t]; // left, right, y at height t
    const band = (t0, t1, fill) => {
      const [l0, r0, y0] = at(t0);
      const [l1, r1, y1] = at(t1);
      return `<path d="M${fx(l0)} ${fx(y0)}L${fx(l1)} ${fx(y1)}H${fx(r1)}L${fx(r0)} ${fx(y0)}Z" style="fill:${fill}"/>`;
    };
    const [l0, , y0] = at(0);
    const [l1, , y1] = at(1);
    const lr = wt * 0.36; // the lamp room's half width
    const lh = M * 0.04; // and its height
    art +=
      band(0, 1, '#e7ecf3') +
      band(0.18, 0.4, '#c5463c') +
      band(0.62, 0.84, '#c5463c') +
      // the shaded side
      `<path d="M${fx(l0)} ${fx(y0)}L${fx(l1)} ${fx(y1)}H${fx(tx - wt * 0.12)}L${fx(tx - wb * 0.14)} ${fx(y0)}Z" style="fill:#0a1220;fill-opacity:.34"/>` +
      // a door and two small windows
      `<path d="M${fx(tx - wb * 0.11)} ${fx(foot)}v${fx(-th * 0.085)}a${fx(wb * 0.11)} ${fx(wb * 0.11)} 0 0 1 ${fx(wb * 0.22)} 0V${fx(foot)}Z" style="fill:#3a2b2a"/>` +
      `<rect x="${fx(tx - wt * 0.1)}" y="${fx(foot - th * 0.53)}" width="${fx(wt * 0.2)}" height="${fx(th * 0.05)}" rx="${fx(wt * 0.1)}" style="fill:#ffd978"/>` +
      `<rect x="${fx(tx - wt * 0.1)}" y="${fx(foot - th * 0.94)}" width="${fx(wt * 0.2)}" height="${fx(th * 0.045)}" rx="${fx(wt * 0.1)}" style="fill:#33415a"/>` +
      // the gallery and its rail
      `<rect x="${fx(tx - wt * 0.78)}" y="${fx(y1 - M * 0.006)}" width="${fx(wt * 1.56)}" height="${fx(M * 0.008)}" style="fill:#1c2536"/>` +
      `<path d="M${fx(tx - wt * 0.74)} ${fx(y1 - M * 0.006)}v${fx(-M * 0.014)}H${fx(tx + wt * 0.74)}v${fx(M * 0.014)}" style="fill:none;stroke:#1c2536;stroke-width:${fx(Math.max(1, M * 0.003))}"/>` +
      // the lamp room: glass lit from inside
      `<rect x="${fx(tx - lr)}" y="${fx(y1 - M * 0.006 - lh)}" width="${fx(lr * 2)}" height="${fx(lh)}" style="fill:#ffe9a6"/>` +
      `<path d="M${fx(tx - lr)} ${fx(y1 - M * 0.006 - lh)}v${fx(lh)}M${fx(tx)} ${fx(y1 - M * 0.006 - lh)}v${fx(lh)}M${fx(tx + lr)} ${fx(y1 - M * 0.006 - lh)}v${fx(lh)}" style="stroke:#1c2536;stroke-width:${fx(Math.max(1, M * 0.003))}"/>` +
      // the cap and its spike
      `<path d="M${fx(tx - lr * 1.3)} ${fx(y1 - M * 0.006 - lh)}Q${fx(tx)} ${fx(y1 - M * 0.006 - lh - M * 0.04)} ${fx(tx + lr * 1.3)} ${fx(y1 - M * 0.006 - lh)}Z" style="fill:#7d2f2a"/>` +
      `<path d="M${fx(tx)} ${fx(y1 - M * 0.006 - lh - M * 0.018)}v${fx(-M * 0.022)}" style="stroke:#7d2f2a;stroke-width:${fx(Math.max(1, M * 0.004))};stroke-linecap:round"/>`;
    layout.lamp = [tx, y1 - M * 0.006 - lh / 2];
  }
  const [lx, ly] = layout.lamp;
  let h = el('bg-glow', {
    background: `linear-gradient(#071020, #0c1c3a ${fx((hz / H) * 70)}%, #1a3460 ${fx((hz / H) * 100)}%, #0d2140)`,
  });
  // the beam: two shafts of light, opposite each other, turning with the lamp.
  // Seen from the side, a turning shaft shortens to nothing as it swings
  // towards the viewer and lengthens again: that's one scaleX, on one layer.
  const reach = Math.max(W, H) * 0.95;
  const bh = reach * 0.15;
  const shaft = (dir) =>
    `<path d="M${fx(reach)} ${fx(bh / 2)}L${fx(reach + dir * reach)} ${fx(bh * 0.02)}V${fx(bh * 0.98)}Z" style="fill:url(#bn-beam${dir > 0 ? 'R' : 'L'})"/>`;
  h += el(
    'bn-beam',
    {
      left: `${fx(lx - reach)}px`,
      top: `${fx(ly - bh / 2)}px`,
      width: `${fx(reach * 2)}px`,
      height: `${fx(bh)}px`,
      '--d': '9s',
    },
    `<svg viewBox="0 0 ${fx(reach * 2)} ${fx(bh)}" preserveAspectRatio="none" style="width:100%;height:100%"><defs>` +
      `<linearGradient id="bn-beamR" x1="0" x2="1"><stop offset="0" stop-color="#fff0b8" stop-opacity=".5"/><stop offset=".45" stop-color="#fff0b8" stop-opacity=".16"/><stop offset="1" stop-color="#fff0b8" stop-opacity="0"/></linearGradient>` +
      `<linearGradient id="bn-beamL" x1="1" x2="0"><stop offset="0" stop-color="#fff0b8" stop-opacity=".5"/><stop offset=".45" stop-color="#fff0b8" stop-opacity=".16"/><stop offset="1" stop-color="#fff0b8" stop-opacity="0"/></linearGradient>` +
      `</defs>${shaft(1)}${shaft(-1)}</svg>`
  );
  h += screen(art);
  // the lamp flaring as the beam swings past the viewer
  h += el('bn-flare', {
    left: `${fx(lx)}px`,
    top: `${fx(ly)}px`,
    width: `${fx(M * 0.3)}px`,
    height: `${fx(M * 0.3)}px`,
    '--d': '9s',
  });
  // clouds sliding slowly across the sky
  for (let i = 0; i < 4; i++) {
    const cw = between(r, 34, 60);
    let puffs = '';
    for (let k = 0; k < 5; k++) {
      puffs += `<ellipse cx="${fx(15 + k * 17.5)}" cy="${fx(12 - (k % 2) * 4)}" rx="${fx(between(r, 12, 18))}" ry="${fx(between(r, 4.5, 7))}"/>`;
    }
    h += el(
      'bg-shape bg-float',
      {
        left: `${fx(between(r, -10, 80))}%`,
        top: `${fx(i === 0 ? (moon[1] / H) * 100 + 1 : between(r, 3, 40))}%`,
        width: `${fx(cw)}vmin`,
        height: `${fx(cw * 0.2)}vmin`,
        '--dx': `${fx(between(r, 10, 22) * (i % 2 ? -1 : 1))}vmin`,
        '--dy': '0vmin',
        '--d': `${fx(between(r, 40, 70))}s`,
        '--delay': `${fx(-r() * 60)}s`,
      },
      `<svg viewBox="0 0 100 20" preserveAspectRatio="none"><g style="fill:#1b2c4b;fill-opacity:.82">${puffs}</g></svg>`
    );
  }
  // a few stars that twinkle, and glints on the moon's road
  for (let i = 0; i < 12; i++) {
    const onSea = i >= 7;
    const s = onSea ? between(r, 0.8, 1.4) : between(r, 0.5, 0.9);
    h += el('bg-shape bg-twinkle', {
      left: onSea ? `${fx(moon[0] + between(r, -1, 1) * M * 0.09)}px` : `${fx(between(r, 3, 97))}%`,
      top: onSea ? `${fx(hz + (H - hz) * between(r, 0.08, 0.7))}px` : `${fx(between(r, 2, (hz / H) * 80))}%`,
      width: `${fx(s)}vmin`,
      height: `${fx(onSea ? s * 0.35 : s)}vmin`,
      'border-radius': '50%',
      background: '#f1f6ff',
      ...{ '--d': `${fx(between(r, 2.4, 5))}s`, '--delay': `${fx(-r() * 5)}s` },
    });
  }
  // a ship far out, crossing the horizon with its lights on
  {
    const sw = M * 0.09;
    h += el(
      'bn-ship',
      {
        top: `${fx(hz - sw * 0.33)}px`,
        width: `${fx(sw)}px`,
        height: `${fx(sw * 0.36)}px`,
        '--d': '170s',
        '--rs': 0.6,
      },
      '<svg viewBox="0 0 50 18" style="width:100%;height:100%"><path d="M2 12H48L44 17.5H6Z" style="fill:#060c17"/><path d="M14 12V8H30V5H36V12Z" style="fill:#0b1424"/><path d="M33 5V1" style="stroke:#0b1424;stroke-width:1.4"/><circle cx="17" cy="10" r=".9" style="fill:#ffd978"/><circle cx="21" cy="10" r=".9" style="fill:#ffd978"/><circle cx="26" cy="10" r=".9" style="fill:#ffd978"/><circle cx="33" cy="1" r="1.1" style="fill:#ff6b5c"/></svg>'
    );
  }
  // a buoy riding the swell, its green light winking
  {
    const bs = M * 0.055;
    h += el(
      'bn-bob',
      {
        left: `${fx(W * 0.9 - bs / 2)}px`,
        top: `${fx(hz + (H - hz) * 0.5 - bs)}px`,
        width: `${fx(bs)}px`,
        height: `${fx(bs * 1.5)}px`,
        '--d': '3.6s',
      },
      '<svg viewBox="0 0 20 30" style="width:100%;height:100%;overflow:visible"><path d="M10 4V12M5 12H15L17 24H3Z" style="fill:#b23c34;stroke:#b23c34;stroke-width:1.4"/><path d="M4.2 17H15.8" style="stroke:#e7ecf3;stroke-width:2.4"/><ellipse cx="10" cy="25" rx="11" ry="2.2" style="fill:#07111f"/></svg>' +
        '<i class="bn-wink" style="--d:2.2s"></i>'
    );
  }
  return h;
}

/** Win: the lamp blazes: rings of light roll out from it and the sea glitters (the beam sweeps round faster). */
function lighthouseWin(r, W, H) {
  const [lx, ly] = layout.lamp || [W * 0.15, H * 0.3];
  let h = rings([
    [`${fx(lx)}px`, `${fx(ly)}px`, 0.2, '#ffe9a6', 3],
    [`${fx(lx)}px`, `${fx(ly)}px`, 0.9, '#fff6d6', 2],
    [`${fx(lx)}px`, `${fx(ly)}px`, 1.6, '#ffe9a6', 2],
  ]);
  const M = Math.min(W, H);
  for (let i = 0; i < 46; i++) {
    const s = M * between(r, 0.012, 0.03);
    h += el('bn-glint', {
      left: `${fx(r() * W)}px`,
      top: `${fx(H * between(r, 0.57, 0.98))}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--t': `${fx(0.3 + r() * 2.6)}s`,
    });
  }
  return h;
}

// ======================================================================

export const SCENE_DESIGNS = { dunes, autumn, lighthouse };

export const SCENE_WINS = {
  // a gust: sand streams across and tumbleweeds bowl through
  dunes: { speed: 3, draw: dunesWin },
  // a flurry of leaves blows across
  autumn: { speed: 3, draw: autumnWin },
  // rings of light from the lamp and a glittering sea (the beam sweeps faster)
  lighthouse: { speed: 4, draw: lighthouseWin },
};

// One fixed seed per theme, so its layout never changes between visits.
export const SCENE_SEEDS = { dunes: 71, autumn: 72, lighthouse: 73 };
