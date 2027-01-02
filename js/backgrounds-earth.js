// Backgrounds and win effects for Picnic, Volcano and Crystal Cave. Same
// rules as the other background files (js/backgrounds.js explains them): only
// transform and opacity animate, layouts come from a seeded random generator
// so a theme always looks the same, and a win has few moving pieces (a spray
// of lava or sparks is one piece: `cluster` in js/bg-kit.js).
// Styles: css/backgrounds-earth.css (classes start with be-); a few moving
// things borrow classes from css/backgrounds-wild.css (bw-).
//
// Each theme here is a design function (`name(r)`, r: the theme's seeded
// random numbers) returning the background's HTML, and a win effect
// (`nameWin(r, W, H)`: W and H the window in px) returning the extra layer's
// HTML. They're exported at the bottom and joined to the rest in
// js/backgrounds.js.

import {
  fx,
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
  oval,
  view,
  band,
  lin,
  rad,
  rocker,
  seeded,
  timing,
  go,
  stays,
} from './bg-kit.js';
import { BUTTERFLIES, flit } from './backgrounds-wild.js';
import { palmCrown } from './backgrounds-nature.js';

// Where things the win effects start from were drawn (set by the designs:
// a win only plays over its own theme's background, so the design ran first).
const layout = {};

// ======================================================================
// Picnic
// ======================================================================
// Everything here is seen from straight above, and drawn in its own units
// about (0, 0); `s` is its size.

/** A plate, s across. */
const plate = (s) =>
  `<circle r="${fx(s / 2)}" style="fill:#e7ddd0"/><circle r="${fx(s * 0.47)}" style="fill:#fffdf9"/><circle r="${fx(s * 0.34)}" style="fill:#efe6da"/><circle cx="${fx(s * 0.008)}" cy="${fx(s * 0.012)}" r="${fx(s * 0.322)}" style="fill:#fffdf9"/><path d="M${fx(-s * 0.4)} ${fx(-s * 0.1)}A${fx(s * 0.412)} ${fx(s * 0.412)} 0 0 1 ${fx(-s * 0.1)} ${fx(-s * 0.4)}" style="fill:none;stroke:#fff;stroke-width:${fx(s * 0.025)};stroke-linecap:round"/>`;

/** A sandwich cut corner to corner, s along its long side, lying flat: bread, and the filling showing at the cut. */
const sandwich = (s) =>
  `<path d="M${fx(-s / 2)} ${fx(s * 0.28)}L${fx(s / 2)} ${fx(s * 0.28)}L${fx(-s / 2)} ${fx(-s * 0.4)}Z" style="fill:#f4dba8;stroke:#c99555;stroke-width:${fx(Math.max(0.8, s * 0.035))};stroke-linejoin:round"/>` +
  `<path d="M${fx(-s * 0.46)} ${fx(-s * 0.36)}L${fx(s * 0.44)} ${fx(s * 0.25)}" style="stroke:#6bb04a;stroke-width:${fx(s * 0.07)};stroke-linecap:round"/>` +
  `<path d="M${fx(-s * 0.4)} ${fx(-s * 0.36)}L${fx(s * 0.38)} ${fx(s * 0.2)}" style="stroke:#e8505b;stroke-width:${fx(s * 0.035)};stroke-linecap:round;stroke-dasharray:${fx(s * 0.12)} ${fx(s * 0.1)}"/>`;

/** A wedge of watermelon, s long: rind, flesh and seeds. */
const melon = (s) =>
  `<path d="M${fx(-s / 2)} ${fx(-s * 0.18)}A${fx(s / 2)} ${fx(s * 0.56)} 0 0 0 ${fx(s / 2)} ${fx(-s * 0.18)}Z" style="fill:#3f9a4a"/>` +
  `<path d="M${fx(-s * 0.44)} ${fx(-s * 0.18)}A${fx(s * 0.44)} ${fx(s * 0.49)} 0 0 0 ${fx(s * 0.44)} ${fx(-s * 0.18)}Z" style="fill:#f4f8e6"/>` +
  `<path d="M${fx(-s * 0.4)} ${fx(-s * 0.18)}A${fx(s * 0.4)} ${fx(s * 0.44)} 0 0 0 ${fx(s * 0.4)} ${fx(-s * 0.18)}Z" style="fill:#f0566a"/>` +
  [-0.22, -0.06, 0.1, 0.24, 0.02, -0.14]
    .map(
      (x, i) =>
        `<ellipse cx="${fx(x * s)}" cy="${fx(s * (i < 4 ? -0.06 : 0.1))}" rx="${fx(s * 0.014)}" ry="${fx(s * 0.026)}" style="fill:#3a2228"/>`
    )
    .join('');

/** A slice of lemon, s across. */
const lemon = (s) => {
  let seg = '';
  for (let i = 0; i < 8; i++)
    seg += `<path transform="rotate(${i * 45})" d="M0 0L${fx(s * 0.13)} ${fx(-s * 0.36)}A${fx(s * 0.38)} ${fx(s * 0.38)} 0 0 0 ${fx(-s * 0.13)} ${fx(-s * 0.36)}Z"/>`;
  return `<circle r="${fx(s / 2)}" style="fill:#f2c230"/><circle r="${fx(s * 0.43)}" style="fill:#fff6c9"/><g style="fill:#fbdc55">${seg}</g>`;
};

/** A pair of cherries on their stalks, s across. */
const cherries = (s) =>
  `<path d="M${fx(-s * 0.2)} ${fx(s * 0.1)}Q${fx(-s * 0.1)} ${fx(-s * 0.4)} ${fx(s * 0.1)} ${fx(-s * 0.46)}Q${fx(s * 0.2)} ${fx(-s * 0.2)} ${fx(s * 0.24)} ${fx(s * 0.14)}" style="fill:none;stroke:#5c8a3a;stroke-width:${fx(Math.max(0.8, s * 0.05))};stroke-linecap:round"/>` +
  `<circle cx="${fx(-s * 0.2)}" cy="${fx(s * 0.2)}" r="${fx(s * 0.22)}" style="fill:#c8243c"/><circle cx="${fx(s * 0.24)}" cy="${fx(s * 0.24)}" r="${fx(s * 0.22)}" style="fill:#de3a4f"/>` +
  `<circle cx="${fx(-s * 0.27)}" cy="${fx(s * 0.13)}" r="${fx(s * 0.06)}" style="fill:#fff;fill-opacity:.6"/><circle cx="${fx(s * 0.17)}" cy="${fx(s * 0.17)}" r="${fx(s * 0.06)}" style="fill:#fff;fill-opacity:.6"/>`;

/** A strawberry, s long: its seeds, a shine, and a frill of leaves round its stalk. */
const strawberry = (s) =>
  put(
    '<path d="M0 .5C-.5.1-.42-.34 0-.3 .42-.34.5.1 0 .5Z" style="fill:#e8414f"/>' +
      '<path d="M0 .5C.18.2.3-.06.248-.248 .424-.122.375.2 0 .5Z" style="fill:#c92c3f;fill-opacity:.55"/>' +
      '<ellipse cx="-.2" cy="-.1" rx=".055" ry=".1" transform="rotate(24 -.2 -.1)" style="fill:#fff;fill-opacity:.28"/>' +
      [
        [-0.1, -0.12],
        [0.1, -0.12],
        [-0.27, 0.02],
        [0, 0],
        [0.25, 0],
        [-0.14, 0.11],
        [0.13, 0.11],
        [0, 0.21],
        [-0.14, 0.25],
        [0.12, 0.27],
        [0, 0.36],
      ]
        .map(
          ([x, y]) =>
            `<path d="M${x} ${fx(y - 0.03)}c.02.018.02.045 0 .055-.02-.01-.02-.037 0-.055Z" style="fill:#ffe08a"/>`
        )
        .join('') +
      '<path d="M0-.24C-.1-.17-.25-.18-.36-.27-.26-.35-.15-.38-.06-.35-.11-.42-.11-.49-.07-.53-.02-.49.02-.43.03-.37.12-.41.25-.38.35-.29.24-.18.1-.17 0-.24Z" style="fill:#4c9a3e"/>',
    0,
    0,
    s
  );

/** A daisy, s across. */
const daisy = (s) => {
  let petals = '';
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5;
    petals += oval(Math.sin(a) * s * 0.3, -Math.cos(a) * s * 0.3, s * 0.09, s * 0.2, i * 36);
  }
  return `<path d="${petals}" style="fill:#fff"/><circle r="${fx(s * 0.14)}" style="fill:#f6c33a"/>`;
};

/** The picnic basket (u is the size all the food is measured in): woven, its handle across it, a cloth and a loaf showing under the open lid. */
function picnicBasket(u) {
  const w = u * 1.25;
  const hh = u * 0.9;
  let weave = '';
  for (let y = -hh / 2 + hh * 0.08; y < hh / 2; y += hh * 0.12)
    weave += `M${fx(-w / 2 + w * 0.04)} ${fx(y)}H${fx(w / 2 - w * 0.04)}`;
  let ribs = '';
  for (let x = -w / 2 + w * 0.1; x < w / 2; x += w * 0.1) ribs += `M${fx(x)} ${fx(-hh / 2)}V${fx(hh / 2)}`;
  return (
    `<rect x="${fx(-w / 2)}" y="${fx(-hh / 2)}" width="${fx(w)}" height="${fx(hh)}" rx="${fx(hh * 0.12)}" style="fill:#c99a5b"/>` +
    `<path d="${weave}" style="stroke:#a87a40;stroke-width:${fx(hh * 0.05)};stroke-dasharray:${fx(w * 0.1)} ${fx(w * 0.1)}"/>` +
    `<path d="${ribs}" style="stroke:#b58848;stroke-width:${fx(Math.max(0.8, w * 0.012))}"/>` +
    `<rect x="${fx(-w * 0.02)}" y="${fx(-hh / 2 + hh * 0.07)}" width="${fx(w * 0.46)}" height="${fx(hh * 0.86)}" rx="${fx(hh * 0.06)}" style="fill:#7fb6e0"/>` +
    `<path d="M${fx(w * 0.1)} ${fx(-hh * 0.43)}V${fx(hh * 0.43)}M${fx(w * 0.22)} ${fx(-hh * 0.43)}V${fx(hh * 0.43)}M${fx(w * 0.34)} ${fx(-hh * 0.43)}V${fx(hh * 0.43)}" style="stroke:#fff;stroke-opacity:.6;stroke-width:${fx(w * 0.03)}"/>` +
    `<rect x="${fx(w * 0.06)}" y="${fx(-hh * 0.3)}" width="${fx(w * 0.5)}" height="${fx(hh * 0.2)}" rx="${fx(hh * 0.1)}" style="fill:#e3b06a;stroke:#b98444;stroke-width:${fx(Math.max(0.8, w * 0.012))}"/>` +
    `<path d="M${fx(w * 0.16)} ${fx(-hh * 0.29)}l${fx(w * 0.04)} ${fx(hh * 0.18)}M${fx(w * 0.28)} ${fx(-hh * 0.29)}l${fx(w * 0.04)} ${fx(hh * 0.18)}M${fx(w * 0.4)} ${fx(-hh * 0.29)}l${fx(w * 0.04)} ${fx(hh * 0.18)}" style="stroke:#b98444;stroke-width:${fx(Math.max(0.8, w * 0.014))}"/>` +
    `<rect x="${fx(-w / 2)}" y="${fx(-hh * 0.09)}" width="${fx(w)}" height="${fx(hh * 0.18)}" rx="${fx(hh * 0.09)}" style="fill:#b58848;stroke:#96702f;stroke-width:${fx(Math.max(0.8, w * 0.012))}"/>` +
    `<rect x="${fx(-w / 2)}" y="${fx(-hh / 2)}" width="${fx(w)}" height="${fx(hh)}" rx="${fx(hh * 0.12)}" style="fill:none;stroke:#96702f;stroke-width:${fx(Math.max(1, w * 0.02))}"/>`
  );
}

/** A plate of sandwiches. */
const sandwichPlate = (u) =>
  plate(u * 0.95) +
  `<g transform="translate(${fx(-u * 0.12)} ${fx(-u * 0.08)}) rotate(20)">${sandwich(u * 0.5)}</g><g transform="translate(${fx(u * 0.14)} ${fx(u * 0.1)}) rotate(195)">${sandwich(u * 0.5)}</g>`;

/** A plate with two wedges of watermelon. */
const melonPlate = (u) =>
  plate(u * 1.0) +
  `<g transform="translate(${fx(-u * 0.14)} ${fx(-u * 0.06)}) rotate(-30)">${melon(u * 0.56)}</g><g transform="translate(${fx(u * 0.16)} ${fx(u * 0.12)}) rotate(150)">${melon(u * 0.5)}</g>`;

/** A pie on a plate: red filling under a lattice crust, one slice gone (the plate shows there, with a few crumbs). */
function pie(u) {
  const R = u * 0.44;
  let lattice = '';
  for (let i = -3; i <= 3; i++)
    lattice += `M${fx(i * R * 0.28)} ${fx(-R)}V${fx(R)}M${fx(-R)} ${fx(i * R * 0.28)}H${fx(R)}`;
  return (
    plate(u * 1.05) +
    `<clipPath id="be-pie"><circle r="${fx(R * 1.1)}"/></clipPath>` +
    `<g clip-path="url(#be-pie)"><circle r="${fx(R)}" style="fill:#c9403f"/><path transform="rotate(45)" d="${lattice}" style="stroke:#edc47c;stroke-width:${fx(R * 0.13)}"/><circle r="${fx(R)}" style="fill:none;stroke:#d9a65a;stroke-width:${fx(R * 0.2)}"/>` +
    // the slice that has gone: the plate shows, and a few crumbs
    `<path d="M0 0L${fx(R * 1.2)} ${fx(-R * 0.2)}L${fx(R * 0.75)} ${fx(-R * 0.98)}Z" style="fill:#fffdf9"/></g>` +
    `<circle cx="${fx(R * 0.5)}" cy="${fx(-R * 0.34)}" r="${fx(R * 0.04)}" style="fill:#d9a65a"/><circle cx="${fx(R * 0.66)}" cy="${fx(-R * 0.5)}" r="${fx(R * 0.03)}" style="fill:#c9403f"/>`
  );
}

/** A jug of lemonade from above (its slices of lemon are pieces of their own, turning: see jugLemons). */
const jug = (u) =>
  `<path d="M${fx(u * 0.36)} ${fx(-u * 0.12)}C${fx(u * 0.66)} ${fx(-u * 0.14)} ${fx(u * 0.66)} ${fx(u * 0.14)} ${fx(u * 0.36)} ${fx(u * 0.12)}" style="fill:none;stroke:#bfe3ea;stroke-width:${fx(u * 0.07)}"/>` +
  `<circle r="${fx(u * 0.42)}" style="fill:#d6eef2"/><circle r="${fx(u * 0.36)}" style="fill:#fbe88a"/>` +
  `<rect x="${fx(-u * 0.2)}" y="${fx(u * 0.08)}" width="${fx(u * 0.14)}" height="${fx(u * 0.14)}" rx="${fx(u * 0.03)}" transform="rotate(20)" style="fill:#fff;fill-opacity:.7"/>` +
  `<rect x="${fx(u * 0.04)}" y="${fx(-u * 0.26)}" width="${fx(u * 0.13)}" height="${fx(u * 0.13)}" rx="${fx(u * 0.03)}" transform="rotate(-15)" style="fill:#fff;fill-opacity:.7"/>`;

/** A glass of lemonade from above, with a striped straw of the colour `straw`. */
const glass = (u, straw) =>
  `<circle r="${fx(u * 0.2)}" style="fill:#d6eef2"/><circle r="${fx(u * 0.16)}" style="fill:#fbe88a"/>` +
  `<path d="M${fx(-u * 0.05)} ${fx(u * 0.04)}L${fx(u * 0.3)} ${fx(-u * 0.24)}" style="stroke:${straw};stroke-width:${fx(u * 0.045)};stroke-linecap:round"/>` +
  `<path d="M${fx(-u * 0.05)} ${fx(u * 0.04)}L${fx(u * 0.3)} ${fx(-u * 0.24)}" style="stroke:#fff;stroke-width:${fx(u * 0.045)};stroke-dasharray:${fx(u * 0.04)} ${fx(u * 0.06)}"/>`;

/** A bowl of strawberries, cherries and blueberries, with a sprig of mint. */
function fruitBowl(u) {
  let berries = '';
  for (const [a, d] of [
    [0, 0.285],
    [38, 0.27],
    [82, 0.29],
    [128, 0.275],
    [172, 0.285],
    [214, 0.27],
    [262, 0.29],
    [308, 0.275],
    [336, 0.19],
    [150, 0.15],
    [240, 0.13],
  ])
    berries += `<g transform="translate(${go(0, 0, a, u * d)
      .map(fx)
      .join(
        ' '
      )}) scale(${fx(u * 0.062)})"><circle r="1" style="fill:#5468b8"/><path d="M-.62-.22A.66 .66 0 0 1 .06-.66" style="fill:none;stroke:#94a5e0;stroke-width:.2;stroke-linecap:round"/><path transform="rotate(${a * 2}) translate(.14 .14)" d="M0-.36L.12-.12L.36 0L.12.12L0 .36L-.12.12L-.36 0L-.12-.12Z" style="fill:#34437f"/></g>`;
  let fruit = '';
  for (const [a, d, turn, what] of [
    [62, 0.19, 30, 0],
    [190, 0.2, 160, 0],
    [292, 0.2, 255, 0],
    [128, 0.19, 95, 1],
    [10, 0.1, -40, 0],
  ])
    fruit += `<g transform="translate(${go(0, 0, a, u * d)
      .map(fx)
      .join(' ')}) rotate(${turn})">${what ? cherries(u * 0.25) : strawberry(u * 0.215)}</g>`;
  const mint = `<g transform="translate(${fx(-u * 0.04)} ${fx(-u * 0.02)}) scale(${fx(u * 0.01)})"><path d="M0 0C-9-3-13-11-11-19C-3-16 1-9 0 0Z" style="fill:#5fae4d"/><path d="M0 0C-5-8-4-15 3-20C8-13 6-5 0 0Z" style="fill:#79c462"/><path d="M0 0Q-6-8-10-17M0 0Q2-9 3-18" style="fill:none;stroke:#4a9440;stroke-width:.9;stroke-linecap:round"/></g>`;
  return `<circle r="${fx(u * 0.44)}" style="fill:#5f9fd6"/><circle r="${fx(u * 0.405)}" style="fill:none;stroke:#8cbde6;stroke-width:${fx(u * 0.02)}"/><circle r="${fx(u * 0.37)}" style="fill:#e4eef7"/><circle cx="${fx(u * 0.012)}" cy="${fx(u * 0.018)}" r="${fx(u * 0.35)}" style="fill:#f3f8fc"/>${berries}${fruit}${mint}`;
}

/** A wooden board with a wedge of cheese, three crackers and a bunch of grapes. */
function cheeseBoard(u) {
  let g =
    '<rect x="-.6" y="-.34" width="1.2" height=".68" rx=".1" style="fill:#d9b07a;stroke:#b98a50;stroke-width:.016"/>' +
    '<path d="M-.5-.22C-.2-.26.2-.18.52-.24M-.52-.02C-.24.02.1-.06.54 0M-.5.24C-.1.2.2.28.5.22" style="fill:none;stroke:#c99d63;stroke-width:.012;stroke-linecap:round"/>' +
    '<circle cx="-.53" cy="0" r=".026" style="fill:#a87a44"/>' +
    // the cheese: its rind at the wide end, and holes
    '<path d="M-.46.13-.12-.24-.06.22Z" style="fill:#f7d35c;stroke:#dcaa34;stroke-width:.014;stroke-linejoin:round"/><path d="M-.12-.24-.06.22-.02.2-.08-.25Z" style="fill:#e08c3a"/>' +
    '<circle cx="-.2" cy=".07" r=".034" style="fill:#dcaa34"/><circle cx="-.135" cy="-.06" r=".024" style="fill:#dcaa34"/><circle cx="-.3" cy=".09" r=".018" style="fill:#dcaa34"/>';
  // the crackers, fanned out
  for (let i = 0; i < 3; i++) {
    let holes = '';
    for (const [x, y] of [
      [-0.04, -0.04],
      [0.04, -0.04],
      [0, 0],
      [-0.04, 0.04],
      [0.04, 0.04],
    ])
      holes += `M${x} ${y}h.001`;
    g += `<g transform="translate(${fx(0.12 + i * 0.12)} ${fx(0.19 - i * 0.012)}) rotate(${-12 + i * 13})"><rect x="-.08" y="-.08" width=".16" height=".16" rx=".018" style="fill:#f0d9a8;stroke:#cfae70;stroke-width:.01"/><path d="${holes}" style="stroke:#c29a5a;stroke-width:.016;stroke-linecap:round"/></g>`;
  }
  // the grapes, on their stalk
  g +=
    '<path d="M.3-.14C.32-.2.36-.24.42-.27M.37-.235.35-.28" style="fill:none;stroke:#8a6a3a;stroke-width:.018;stroke-linecap:round"/>';
  for (const [x, y] of [
    [0.18, -0.13],
    [0.27, -0.17],
    [0.36, -0.13],
    [0.45, -0.08],
    [0.225, -0.06],
    [0.315, -0.08],
    [0.4, -0.04],
    [0.29, 0.01],
  ])
    g += `<circle cx="${x}" cy="${y}" r=".054" style="fill:#7d4fa8;stroke:#5a3580;stroke-width:.008"/><circle cx="${fx(x - 0.018)}" cy="${fx(y - 0.02)}" r=".014" style="fill:#fff;fill-opacity:.5"/>`;
  return put(g, 0, 0, u);
}

/** An open book lying face up, with a pair of sunglasses left on it. */
const openBook = (u) =>
  `<rect x="${fx(-u * 0.5)}" y="${fx(-u * 0.34)}" width="${fx(u)}" height="${fx(u * 0.68)}" rx="${fx(u * 0.03)}" style="fill:#2f8f8a"/>` +
  `<rect x="${fx(-u * 0.46)}" y="${fx(-u * 0.3)}" width="${fx(u * 0.45)}" height="${fx(u * 0.6)}" style="fill:#fffdf6"/><rect x="${fx(u * 0.01)}" y="${fx(-u * 0.3)}" width="${fx(u * 0.45)}" height="${fx(u * 0.6)}" style="fill:#fbf6ea"/>` +
  `<path d="${[-0.2, -0.12, -0.04, 0.04, 0.12, 0.2].map((y) => `M${fx(-u * 0.4)} ${fx(u * y)}h${fx(u * 0.33)}M${fx(u * 0.07)} ${fx(u * y)}h${fx(u * 0.33)}`).join('')}" style="stroke:#c9c0b0;stroke-width:${fx(Math.max(0.7, u * 0.012))}"/>` +
  // sunglasses left on it
  `<g transform="translate(${fx(u * 0.2)} ${fx(u * 0.14)}) rotate(-18)"><ellipse cx="${fx(-u * 0.13)}" rx="${fx(u * 0.11)}" ry="${fx(u * 0.085)}" style="fill:#3a3540"/><ellipse cx="${fx(u * 0.13)}" rx="${fx(u * 0.11)}" ry="${fx(u * 0.085)}" style="fill:#3a3540"/><path d="M${fx(-u * 0.03)} 0h${fx(u * 0.06)}" style="stroke:#3a3540;stroke-width:${fx(u * 0.03)}"/></g>`;

/** A napkin with a fork and a knife on it. */
const napkin = (u) =>
  `<rect x="${fx(-u * 0.2)}" y="${fx(-u * 0.26)}" width="${fx(u * 0.4)}" height="${fx(u * 0.52)}" rx="${fx(u * 0.02)}" style="fill:#fff;stroke:#eadfd2;stroke-width:1"/>` +
  put(
    '<path d="M-.11-.2V-.1C-.11-.072-.094-.056-.083-.05L-.09.19C-.09.212-.056.212-.056.19L-.063-.05C-.052-.056-.036-.072-.036-.1V-.2H-.049V-.105H-.067V-.2H-.079V-.105H-.097V-.2Z" style="fill:#a4adb4"/>' +
      '<path d="M.05-.21C.1-.18.115-.1.108-.01H.084L.09.19C.09.212.056.212.056.19Z" style="fill:#a4adb4"/><path d="M.05-.21C.072-.19.082-.1.078-.01H.054Z" style="fill:#cbd2d7"/>',
    0,
    0,
    u
  );

/** A straw hat, s across: woven in rings, with a red ribbon round its crown and the ends of its bow over the brim. */
const strawHat = (s) => {
  /** A ring of straw, `r` out from the middle. */
  const ring = (r, c) =>
    `<circle r="${r}" style="fill:none;stroke:${c};stroke-width:.018;stroke-dasharray:.05 .026"/>`;
  return put(
    '<circle r=".5" style="fill:#e9d49a;stroke:#cdb46e;stroke-width:.012"/>' +
      [0.455, 0.41, 0.365, 0.32].map((r) => ring(r, '#d3bc78')).join('') +
      '<path d="M.15.2.24.44.31.36.41.38.27.12Z" style="fill:#b9362f"/><path d="M.15.2.24.44.31.36Z" style="fill:#d6453f"/>' +
      '<circle r=".275" style="fill:#d6453f"/><circle r=".225" style="fill:#efdca6;stroke:#cdb46e;stroke-width:.012"/>' +
      [0.17, 0.11, 0.05].map((r) => ring(r, '#dcc78a')).join(''),
    0,
    0,
    s
  );
};

/** A beach ball, s across. */
function beachBall(s) {
  let seg = '';
  ['#e8505b', '#fffdf6', '#3f9ad6', '#fffdf6', '#f6c33a', '#fffdf6'].forEach((c, i) => {
    seg += `<path transform="rotate(${i * 60})" d="M0 0L${fx(s / 2)} 0A${fx(s / 2)} ${fx(s / 2)} 0 0 1 ${fx(s / 4)} ${fx(s * 0.433)}Z" style="fill:${c}"/>`;
  });
  return `${seg}<circle r="${fx(s * 0.09)}" style="fill:#fffdf6"/><circle r="${fx(s / 2)}" style="fill:none;stroke:#d9d2c4;stroke-width:1"/>`;
}

// A ladybird from above, walking to the right, in a 20 x 16 box; and a bee, in a 20 x 14 one.
const LADYBIRD_ABOVE =
  '<path d="M5 2.4 4 .8M9.4 1.6 9.6.2M13 2.8 14 1.2M5 13.6 4 15.2M9.4 14.4 9.6 15.8M13 13.2 14 14.8M17.2 5.8 19.2 4.2M17.2 10.2 19.2 11.8" style="fill:none;stroke:#1c1c1c;stroke-width:.7;stroke-linecap:round"/>' +
  '<ellipse cx="9" cy="8" rx="8" ry="6.5" style="fill:#e23b2e"/><path d="M1 8H15" style="stroke:#1c1c1c;stroke-width:.8;stroke-linecap:butt"/><circle cx="5.5" cy="5" r="1.4" style="fill:#1c1c1c"/><circle cx="5.5" cy="11" r="1.4" style="fill:#1c1c1c"/><circle cx="11" cy="4.6" r="1.3" style="fill:#1c1c1c"/><circle cx="11" cy="11.4" r="1.3" style="fill:#1c1c1c"/>' +
  '<path d="M14.6 3.4C19.4 5.2 19.4 10.8 14.6 12.6 15.6 9.6 15.6 6.4 14.6 3.4Z" style="fill:#1c1c1c"/><circle cx="16.4" cy="6" r=".7" style="fill:#fff"/><circle cx="16.4" cy="10" r=".7" style="fill:#fff"/>';
const BEE_ABOVE =
  '<ellipse cx="7" cy="3" rx="4.4" ry="2.4" transform="rotate(18 7 3)" style="fill:#fff;fill-opacity:.8;stroke:#c9d3dc;stroke-width:.25"/><ellipse cx="7" cy="11" rx="4.4" ry="2.4" transform="rotate(-18 7 11)" style="fill:#fff;fill-opacity:.8;stroke:#c9d3dc;stroke-width:.25"/>' +
  '<path d="M16.6 5.8 18.8 4.4M16.6 8.2 18.8 9.6" style="fill:none;stroke:#2a2320;stroke-width:.5;stroke-linecap:round"/><path d="M4.2 6.4 2.4 7 4.2 7.6Z" style="fill:#2a2320"/>' +
  '<ellipse cx="10" cy="7" rx="6" ry="3.6" style="fill:#f6c33a"/><path d="M6.8 3.96V10.04M9.6 3.4V10.6M12.4 3.7V10.3" style="stroke:#2a2320;stroke-width:1.3;stroke-linecap:butt"/><circle cx="15.2" cy="7" r="2.2" style="fill:#2a2320"/>';

/** The slices of lemon in a jug at (x, y), turning slowly as the ice melts. */
function jugLemons(x, y, u) {
  const s = u * 0.3;
  let h = '';
  [
    [-0.1, -0.12, 26],
    [0.12, 0.08, 34],
    [-0.06, 0.16, 30],
  ].forEach(([dx, dy, secs], i) => {
    h += sprite(
      i % 2 ? 'bg-spin-rev be-still' : 'bg-spin be-still',
      x + dx * u - s / 2,
      y + dy * u - s / 2,
      s,
      s,
      `${fx(-s / 2)} ${fx(-s / 2)} ${fx(s)} ${fx(s)}`,
      lemon(s),
      { '--d': `${secs}s` }
    );
  });
  return h;
}

/**
 * A gingham blanket, bw x bh px, its middle at (0, 0): its shadow on the
 * grass, a fringe along its two short sides, the check, a few soft creases, a
 * stitched hem, and one corner turned over. M sets how big the checks are.
 */
function gingham(bw, bh, M) {
  const cell = M * 0.075;
  const [x, y, fold] = [bw / 2, bh / 2, M * 0.1];
  const cloth = `M${fx(-x)} ${fx(-y)}H${fx(x - fold)}L${fx(x)} ${fx(-y + fold)}V${fx(y)}H${fx(-x)}Z`;
  let fringe = '';
  const [side, end] = bw > bh ? [bh, bw] : [bw, bh];
  for (let k = -side / 2 + M * 0.012; k < side / 2; k += M * 0.017)
    for (const way of [-1, 1]) {
      if (way * (bw > bh ? 1 : -1) > 0 && (bw > bh ? -k : k) > side / 2 - fold) continue; // (not where the corner's turned over)
      const [from, to] = [(way * end) / 2, way * (end / 2 + M * 0.022)];
      const slant = way * M * 0.003;
      fringe +=
        bw > bh
          ? `M${fx(from)} ${fx(k)}L${fx(to)} ${fx(k + slant)}`
          : `M${fx(k)} ${fx(from)}L${fx(k + slant)} ${fx(to)}`;
    }
  /** A crease from one place on the cloth to another (as parts of its size): light along one side of it, shade along the other. */
  const crease = (x0, y0, x1, y1, bow) => {
    const [a, b, c, d] = [x0 * bw, y0 * bh, x1 * bw, y1 * bh];
    const [mx, my] = [(a + c) / 2 + (b - d) * bow, (b + d) / 2 + (c - a) * bow];
    const long = Math.hypot(c - a, d - b);
    const [nx, ny] = [((b - d) / long) * M * 0.046, ((c - a) / long) * M * 0.046];
    const start = `M${fx(a)} ${fx(b)}Q${fx(mx)} ${fx(my)} ${fx(c)} ${fx(d)}`;
    return `<path d="${start}Q${fx(mx + nx)} ${fx(my + ny)} ${fx(a)} ${fx(b)}Z" style="fill:#fff;fill-opacity:.4"/><path d="${start}Q${fx(mx - nx)} ${fx(my - ny)} ${fx(a)} ${fx(b)}Z" style="fill:#a8443f;fill-opacity:.07"/>`;
  };
  const hem = M * 0.014;
  return (
    `<defs><pattern id="be-gingham" width="${fx(cell * 2)}" height="${fx(cell * 2)}" patternUnits="userSpaceOnUse">` +
    `<rect width="${fx(cell)}" height="${fx(cell * 2)}" style="fill:#e8505b;fill-opacity:.17"/><rect width="${fx(cell * 2)}" height="${fx(cell)}" style="fill:#e8505b;fill-opacity:.17"/></pattern></defs>` +
    `<path d="${cloth}" transform="translate(${fx(M * 0.012)} ${fx(M * 0.016)})" style="fill:#4f8040;fill-opacity:.32"/><path d="${fringe}" style="stroke:#fff3ea;stroke-width:${fx(M * 0.0065)};stroke-linecap:round"/>` +
    `<path d="${cloth}" style="fill:#fffaf3"/><path d="${cloth}" style="fill:url(#be-gingham)"/>` +
    crease(-0.5, -0.2, -0.08, -0.27, 0.1) +
    crease(0.5, 0.04, 0.1, 0.13, -0.09) +
    crease(-0.16, 0.5, -0.1, 0.17, 0.1) +
    crease(0.2, -0.5, 0.14, -0.2, -0.08) +
    crease(-0.5, 0.22, -0.24, 0.16, -0.1) +
    `<path d="M${fx(-x + hem)} ${fx(-y + hem)}H${fx(x - fold)}M${fx(x - hem)} ${fx(-y + fold)}V${fx(y - hem)}H${fx(-x + hem)}V${fx(-y + hem)}" style="fill:none;stroke:#e8505b;stroke-opacity:.45;stroke-width:1.2;stroke-dasharray:${fx(M * 0.012)} ${fx(M * 0.01)}"/>` +
    // the corner, its other side up
    `<path d="M${fx(x - fold)} ${fx(-y)}L${fx(x)} ${fx(-y + fold)}L${fx(x - fold * 1.12)} ${fx(-y + fold * 1.16)}Z" style="fill:#a8443f;fill-opacity:.18"/><path d="M${fx(x - fold)} ${fx(-y)}L${fx(x)} ${fx(-y + fold)}L${fx(x - fold * 0.98)} ${fx(-y + fold * 0.98)}Z" style="fill:#fbdcd8"/><path d="M${fx(x - fold)} ${fx(-y)}L${fx(x)} ${fx(-y + fold)}L${fx(x - fold * 0.22)} ${fx(-y + fold * 0.94)}L${fx(x - fold * 0.94)} ${fx(-y + fold * 0.22)}Z" style="fill:#f3c3be"/>`
  );
}

/**
 * Grass over a W x H px box: patches of sun and shade, n tufts of blades, and
 * clover here and there. M sets how big it all is. covered(x, y): is there
 * something on top of it at (x, y)? (Then there's no need to draw it.)
 */
function turf(r, W, H, M, n, covered = () => false) {
  let patches = '';
  for (let i = 0; i < Math.round(5 + ((W * H) / (M * M)) * 3); i++) {
    const q = M * between(r, 0.16, 0.34);
    patches += `<ellipse cx="${fx(r() * W)}" cy="${fx(r() * H)}" rx="${fx(q * 1.3)}" ry="${fx(q)}" style="${i % 2 ? 'fill:url(#be-sunny)' : 'fill:url(#be-shady)'}"/>`;
  }
  const greens = { '#8ec56b': '', '#a5d385': '', '#bfe3a2': '' };
  const names = Object.keys(greens);
  let [leaves, marks] = ['', ''];
  for (let i = 0; i < n; i++) {
    const [x, y, s] = [r() * W, r() * H, M * between(r, 0.016, 0.03)];
    const lean = between(r, -0.35, 0.35);
    if (covered(x, y)) continue;
    if (i % 11 === 5) {
      // clover: three leaves, each with its pale mark
      const [q, turn] = [s * 0.42, r() * 120];
      for (const a of [0, 120, 240]) {
        const [lx, ly] = go(x, y, a + turn, q * 0.95);
        leaves += oval(lx, ly, q * 0.78, q * 0.7, a + turn);
        marks += `M${go(lx, ly, a + turn - 62, q * 0.5)
          .map(fx)
          .join(' ')}Q${go(lx, ly, a + turn, q * 0.42)
          .map(fx)
          .join(' ')} ${go(lx, ly, a + turn + 62, q * 0.5)
          .map(fx)
          .join(' ')}`;
      }
      continue;
    }
    for (const a of [-0.55, 0, 0.5]) {
      const [dx, up] = [Math.sin(a + lean) * s, Math.cos(a + lean) * s * (a ? 0.8 : 1)];
      greens[names[(i + (a ? 1 : 0)) % 3]] +=
        `M${fx(x)} ${fx(y)}q${fx(dx * 0.15)} ${fx(-up * 0.6)} ${fx(dx)} ${fx(-up)}`;
    }
  }
  return (
    `<defs>${rad('be-sunny', [
      [0, '#e8f7cd', 0.85],
      [1, '#e8f7cd', 0],
    ])}${rad('be-shady', [
      [0, '#9ccb79', 0.6],
      [1, '#9ccb79', 0],
    ])}</defs>${patches}` +
    names
      .map(
        (c) =>
          `<path d="${greens[c]}" style="fill:none;stroke:${c};stroke-width:${fx(Math.max(1.3, M * 0.0036))};stroke-linecap:round"/>`
      )
      .join('') +
    `<path d="${leaves}" style="fill:#7fbd62"/><path d="${marks}" style="fill:none;stroke:#b5dd9a;stroke-width:${fx(Math.max(0.6, M * 0.0018))}"/>`
  );
}

// A ginger cat curled up asleep, from above, about (0, 0), 100 across: all of it but its head.
const CAT_BODY =
  '<path d="M-30-22C-14-44 22-44 38-22C52-2 46 30 22 40C2 48-24 44-36 28C-46 12-42-8-30-22Z" style="fill:#eda55a"/>' +
  '<path d="M38-22C52-2 46 30 22 40C2 48-24 44-36 28C-20 36 6 38 20 26C36 12 40-6 38-22Z" style="fill:#dd8f45"/>' +
  // the stripes across its back
  '<path d="M-24-28Q-16-22-15-13M-10-36Q-4-28-5-18M5-38Q9-29 6-19M19-36Q20-26 15-17M31-28Q28-19 21-13M41-13Q35-8 27-6M44 2Q37 3 29 1" style="fill:none;stroke:#c97a37;stroke-width:4;stroke-linecap:round"/>' +
  // its hind leg, its tail round it to its nose, and a paw
  '<path d="M4 20C2 4 14-4 25 0C37 5 38 22 26 30C16 35 6 32 4 20Z" style="fill:#f2b26b"/><path d="M4 20C2 4 14-4 25 0" style="fill:none;stroke:#c97a37;stroke-width:1.600;stroke-linecap:round"/>' +
  '<path d="M41 12C42 34 20 47-6 44C-18 42-27 38-31 32" style="fill:none;stroke:#e39a4d;stroke-width:11;stroke-linecap:round"/><path d="M-18 42.300C-24 40.500-28 37-31 32" style="fill:none;stroke:#fff3e2;stroke-width:11;stroke-linecap:round"/><path d="M36 21L42.500 24M27.500 32.500L32 38.500M13.500 39L15 46.500" style="stroke:#c97a37;stroke-width:3.400;stroke-linecap:round"/><ellipse cx="-3" cy="27" rx="9" ry="5.600" transform="rotate(-8 -3 27)" style="fill:#fff3e2"/>';
/** The cat's head, asleep or awake. */
const catHead = (awake) =>
  '<path d="M-38 7L-37-10L-24-1ZM-6 6L-4-11L-18-2Z" style="fill:#eda55a;stroke:#eda55a;stroke-width:3;stroke-linejoin:round"/><path d="M-35.500 4L-35-6L-27.500-.5ZM-8.500 3L-7-7L-15-1Z" style="fill:#f7b9a8"/>' +
  '<ellipse cx="-22" cy="13" rx="18.500" ry="16" style="fill:#f2b26b"/><path d="M-22-2.500V4M-27.500-1.500L-26 4.500M-16.500-1.500L-18 4.500M-40 11L-34.500 12.500M-4 11L-9.500 12.500" style="stroke:#c97a37;stroke-width:2.200;stroke-linecap:round"/><path d="M-22 14C-15 14-12.500 18-13 22C-14 27-18 28.500-22 28.500C-26 28.500-30 27-31 22C-31.500 18-29 14-22 14Z" style="fill:#fff3e2"/>' +
  '<path d="M-24 17.500H-20L-22 20Z" style="fill:#e8788a;stroke:#e8788a;stroke-width:1;stroke-linejoin:round"/><path d="M-22 20.500V22M-22 22Q-24.500 25-27 22.500M-22 22Q-19.500 25-17 22.500" style="fill:none;stroke:#7a4524;stroke-width:1.100;stroke-linecap:round"/><path d="M-33 20L-43 18M-33 22.500L-42 24M-11 20L-1 18M-11 22.500L-2 24" style="stroke:#fff;stroke-width:.8;stroke-linecap:round"/>' +
  (awake
    ? '<ellipse cx="-29.500" cy="11" rx="4.200" ry="4.800" style="fill:#9cc24a"/><ellipse cx="-14.500" cy="11" rx="4.200" ry="4.800" style="fill:#9cc24a"/><ellipse cx="-28.900" cy="10" rx="2.500" ry="3.700" style="fill:#2a2020"/><ellipse cx="-13.900" cy="10" rx="2.500" ry="3.700" style="fill:#2a2020"/><circle cx="-27.800" cy="8.300" r="1.100" style="fill:#fff"/><circle cx="-12.800" cy="8.300" r="1.100" style="fill:#fff"/>'
    : '<path d="M-33.500 11Q-29.500 15-25.500 11.500M-18.500 11.500Q-14.500 15-10.500 11" style="fill:none;stroke:#7a4524;stroke-width:1.600;stroke-linecap:round"/>');
/** The cat's place: a picture with its middle at (x, y), `s` across and turned `turn` degrees, with the class `cls`. */
const catAt = (cls, [x, y, s, turn], inner) =>
  sprite(
    cls,
    x - s * 0.6,
    y - s * 0.6,
    s * 1.2,
    s * 1.2,
    '-60 -60 120 120',
    `<g transform="rotate(${turn})">${inner}</g>`
  );

/** The shade of a leafy branch on whatever is under it, in a 100 x 70 box. */
const BRANCH_SHADE = (() => {
  // [where a leaf starts, how it points (degrees), how long it is]
  const leaves = [
    [8, 40, -62, 17],
    [10, 41, 48, 16],
    [20, 37, -70, 19],
    [22, 37, 38, 18],
    [32, 34, -58, 20],
    [34, 34, 52, 19],
    [45, 31, -72, 19],
    [47, 31, 36, 20],
    [58, 28, -50, 19],
    [60, 28, 58, 18],
    [71, 26, -64, 17],
    [73, 26, 30, 18],
    [83, 24, -32, 15],
    [84, 24, 44, 14],
    [86, 24, 4, 14],
    [38, 46, 74, 16],
    [43, 52, 26, 15],
    [40, 50, 118, 14],
  ];
  /** One leaf: growing from (x, y), turned `a` degrees, `l` long. */
  const one = ([x, y, a, l]) =>
    `<path transform="translate(${x} ${y}) rotate(${a})" d="M0 0C${fx(l * 0.25)} ${fx(-l * 0.34)} ${fx(l * 0.7)} ${fx(-l * 0.3)} ${l} 0 ${fx(l * 0.7)} ${fx(l * 0.3)} ${fx(l * 0.25)} ${fx(l * 0.34)} 0 0Z"/>`;
  return `<svg viewBox="0 0 100 70" style="width:100%;height:100%"><g style="fill:#3d7a35">${leaves.map(one).join('')}<path d="M0 42C24 38 56 30 88 24M34 34Q40 42 43 53" style="fill:none;stroke:#3d7a35;stroke-width:1.6;stroke-linecap:round"/></g></svg>`;
})();

/**
 * A thing (drawn round its own middle) lying on the blanket at (x, y), turned
 * `rot` degrees. Under it, down and to the right, its shadow: `w` x `h` times
 * u, or round and `w` times u across if there is no h.
 */
function laid(thing, x, y, rot, u, w, h) {
  /** Its place, or `off` px down and to the right of it. */
  const at = (off) => `transform="translate(${fx(x + off)} ${fx(y + off * 1.3)}) rotate(${rot})"`;
  const shape = h
    ? `<rect x="${fx((-w * u) / 2)}" y="${fx((-h * u) / 2)}" width="${fx(w * u)}" height="${fx(h * u)}" rx="${fx(u * 0.06)}"/>`
    : `<circle r="${fx((w * u) / 2)}"/>`;
  return `<g ${at(u * 0.035)} style="fill:#a8574f;fill-opacity:.2">${shape}</g><g ${at(0)}>${thing}</g>`;
}

/**
 * Picnic: looking straight down on a gingham blanket in the grass: a spread of
 * food, a jug of lemonade with its slices of lemon turning, a cat asleep at a
 * corner, butterflies and a bee.
 */
function picnic(r) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  // the blanket: most of the screen, a little askew
  const bw = wide ? Math.min(W * 0.74, H * 1.7) : W * 0.9;
  const bh = wide ? H * 0.82 : Math.min(H * 0.8, W * 1.9);
  const turn = wide ? -4 : -5;
  const mid = [W / 2, H * 0.52];
  const slant = (turn * Math.PI) / 180;
  // (a place on the blanket, as parts of its width and height from its middle, in screen px)
  const on = (u, v) => [
    mid[0] + u * bw * Math.cos(slant) - v * bh * Math.sin(slant),
    mid[1] + u * bw * Math.sin(slant) + v * bh * Math.cos(slant),
  ];
  // the size the food is measured in (smaller in a window that's nearly square, to keep apart)
  const u = M * 0.2 * Math.min(1, (wide ? bw : bh) / M / 1.15);
  // where the cat lies: [x, y, how big, how far it's turned]
  const cat = wide
    ? [W * 0.085, H * 0.8, u * 1.2, -12]
    : [W * 0.15, Math.min(H * 0.945, H - u * 0.64), u * 1.15, -6];
  layout.picnic = { mid, bw, bh, cat };

  // ---- the grass ----
  let art = '';
  {
    /** Is (x, y) well under the blanket? */
    const covered = (x, y) => {
      const [dx, dy] = [x - mid[0], y - mid[1]];
      return (
        Math.abs(dx * Math.cos(slant) + dy * Math.sin(slant)) < bw / 2 - M * 0.02 &&
        Math.abs(dy * Math.cos(slant) - dx * Math.sin(slant)) < bh / 2 - M * 0.02
      );
    };
    art += turf(r, W, H, M, Math.round((W * H) / (M * M * 0.0062)), covered);
    // daisies in it, away from the middle (which the blanket covers)
    for (let i = 0; i < Math.round(10 + W / (M * 0.12)); i++) {
      const edge = r() < 0.5;
      const x = edge ? (r() < 0.5 ? between(r, 0, 0.07) : between(r, 0.93, 1)) * W : r() * W;
      const y = edge ? r() * H : (r() < 0.5 ? between(r, 0, 0.06) : between(r, 0.95, 1)) * H;
      art += put(daisy(M * between(r, 0.022, 0.034)), x, y, 1);
    }
  }
  // ---- the blanket and what is laid out on it (drawn square, then turned) ----
  let cloth = '';
  {
    cloth += gingham(bw, bh, M);
    // where it all goes: round the edges, the middle left clear
    // [thing, where (as parts of the blanket's width and height from its middle), how far it's turned, its shadow's size]
    const spread = wide
      ? [
          [picnicBasket(u), -0.36, -0.28, 12, 1.25, 0.9],
          [sandwichPlate(u), -0.38, 0.22, 0, 0.95],
          [napkin(u), -0.25, 0.3, -8, 0.4, 0.52],
          [melonPlate(u), -0.08, 0.34, 0, 1],
          [openBook(u), 0.0, -0.36, 8, 1, 0.68],
          [pie(u), 0.16, 0.33, 0, 1.05],
          [fruitBowl(u), 0.36, 0.26, 0, 0.88],
          [cheeseBoard(u), 0.34, -0.06, 80, 1.2, 0.68],
          [jug(u), 0.3, -0.34, 0, 0.84],
          [glass(u, '#e8505b'), 0.17, -0.38, 0, 0.4],
          [glass(u, '#3f9a4a'), 0.41, -0.2, 40, 0.4],
        ]
      : [
          [picnicBasket(u), -0.2, -0.4, 8, 1.25, 0.9],
          [jug(u), 0.28, -0.42, 0, 0.84],
          [glass(u, '#e8505b'), 0.36, -0.31, 20, 0.4],
          [sandwichPlate(u), 0.3, -0.12, 0, 0.95],
          [melonPlate(u), -0.3, -0.12, 0, 1],
          [napkin(u), -0.36, 0.08, -8, 0.4, 0.52],
          [pie(u), -0.28, 0.3, 0, 1.05],
          [fruitBowl(u), 0.3, 0.24, 0, 0.88],
          [cheeseBoard(u), 0.04, 0.43, 0, 1.2, 0.68],
          [glass(u, '#3f9a4a'), 0.38, 0.4, 200, 0.4],
        ];
    layout.jug = wide ? [0.3, -0.34] : [0.28, -0.42];
    for (const [thing, x, y, rot, w, h] of spread) cloth += laid(thing, x * bw, y * bh, rot, u, w, h);
  }
  art += `<g transform="translate(${fx(mid[0])} ${fx(mid[1])}) rotate(${turn})">${cloth}</g>`;
  // things left on the grass: a straw hat, a ball
  {
    const hs = M * 0.2;
    const [hx, hy] = wide ? [W * 0.06, H * 0.2] : [W * 0.14, H * 0.045];
    /** A round shadow on the grass, `s` across, under something at (x, y). */
    const shade = (x, y, s) =>
      `<circle cx="${fx(x + s * 0.05)}" cy="${fx(y + s * 0.07)}" r="${fx(s / 2)}" style="fill:#5d8f4a;fill-opacity:.32"/>`;
    art += shade(hx, hy, hs) + put(strawHat(hs), hx, hy, 1);
    const bs = M * 0.13;
    const [bx, by] = wide ? [W * 0.94, H * 0.82] : [W * 0.9, H * 0.965];
    art += shade(bx, by, bs) + put(beachBall(bs), bx, by, 1);
  }

  // ---- now the layers, back to front ----
  let h = el('bg-glow', { background: 'linear-gradient(160deg, #cfe9b5, #c2e2a8 50%, #cde8b4)' });
  h += screen(art);
  const [jx, jy] = on(...layout.jug);
  h += jugLemons(jx, jy, u);
  h += catAt(
    'be-asleep',
    cat,
    `<ellipse cx="5" cy="7" rx="46" ry="42" style="fill:#4f8040;fill-opacity:.3"/>${CAT_BODY}${catHead(false)}`
  );
  // a ladybird wandering along the blanket's edge
  {
    const lw = M * 0.03;
    const [x0, y0] = on(-0.46, wide ? -0.44 : 0.2);
    h += sprite('bw-dart', x0, y0, lw, lw * 0.8, '0 0 20 16', LADYBIRD_ABOVE, {
      '--dx': `${fx(M * 0.2)}px`,
      '--dy': `${fx(M * 0.05)}px`,
      '--d': '30s',
      '--delay': '-7s',
    });
  }
  // the shade of a tree, stirring: two leafy branches over one corner
  for (const [x, y, size, a] of wide
    ? [
        [0.78, -0.09, 0.5, 158],
        [0.9, 0.1, 0.44, 196],
      ]
    : [
        [0.5, -0.03, 0.62, 164],
        [0.72, 0.045, 0.5, 200],
      ]) {
    const s = M * size;
    h += el(
      'bg-shape bg-float be-shade',
      {
        left: `${fx(W * x)}px`,
        top: `${fx(H * y)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s * 0.7)}px`,
        '--dx': `${fx(M * between(r, 0.012, 0.025))}px`,
        '--dy': `${fx(M * between(r, -0.015, 0.015))}px`,
        '--d': `${fx(between(r, 3.5, 5))}s`,
        '--delay': `${fx(-r() * 5)}s`,
      },
      `<div style="width:100%;height:100%;transform:rotate(${a}deg)">${BRANCH_SHADE}</div>`
    );
  }
  // two butterflies passing over, and a bee that has found the lemonade
  h += flit(r, ...on(-0.2, 0.05), M * 0.075, M, BUTTERFLIES[0], 21, -4);
  h += flit(r, ...on(0.24, 0.1), M * 0.065, M, BUTTERFLIES[3], 25, -13);
  h += el(
    'be-bee',
    {
      left: `${fx(jx - u * 0.35)}px`,
      top: `${fx(jy - u * 0.35)}px`,
      width: `${fx(u * 0.7)}px`,
      height: `${fx(u * 0.7)}px`,
      '--d': '7s',
    },
    `<svg viewBox="0 0 20 14" class="be-buzz">${BEE_ABOVE}</svg>`
  );
  return h;
}

/** Win: the picnic takes off: fruit, sandwiches and slices of lemon tossed up and tumbling, and petals and daisies after them. The cat wakes up to watch. */
function picnicWin(r, W, H) {
  const M = Math.min(W, H);
  let h = '';
  const s = M * 0.11;
  const food = [
    () => cherries(s),
    () => lemon(s * 0.9),
    () => strawberry(s * 0.9),
    () => sandwich(s * 1.1),
    () => melon(s * 1.2),
    () => daisy(s),
  ];
  for (let i = 0; i < 11; i++) {
    const x = W * (0.06 + (i / 10) * 0.88) + between(r, -0.03, 0.03) * W;
    const left = x < W / 2;
    h += sprite(
      'be-toss',
      x - s,
      H * between(r, 0.5, 0.9) - s,
      s * 2,
      s * 2,
      `${fx(-s)} ${fx(-s)} ${fx(s * 2)} ${fx(s * 2)}`,
      food[i % food.length](),
      {
        '--dx': `${fx((left ? 1 : -1) * M * between(r, 0.05, 0.3))}px`,
        '--up': `${fx(-Math.min(H * 0.55, M * 1.1) * between(r, 0.55, 1))}px`,
        '--spin': deg((left ? 1 : -1) * between(r, 240, 620)),
        '--d': `${fx(between(r, 2.1, 2.9))}s`,
        '--t': `${fx(0.1 + ((i * 3) % 11) * 0.11 + r() * 0.1)}s`,
      }
    );
  }
  // petals and daisies: each puff of them is one piece
  for (let i = 0; i < 5; i++) {
    const reach = M * between(r, 0.18, 0.28);
    const petals = { '#ffffff': '', '#ffd0da': '', '#f6c33a': '', '#f28a92': '' };
    const colours = Object.keys(petals);
    let flowers = '';
    for (let k = 0; k < 13; k++) {
      const [x, y] = go(0, 0, k * 137.5 + between(r, -16, 16), reach * Math.sqrt(between(r, 0.06, 1)));
      if (k % 4 === 0) flowers += put(daisy(M * between(r, 0.05, 0.07)), x, y, 1);
      else
        petals[colours[k % 4]] += oval(
          x,
          y,
          M * between(r, 0.008, 0.012),
          M * between(r, 0.013, 0.019),
          r() * 180
        );
    }
    const b = reach * 1.15;
    h += sprite(
      'be-petals',
      W * (0.12 + i * 0.19) - b,
      H * between(r, 0.3, 0.75) - b,
      b * 2,
      b * 2,
      `${fx(-b)} ${fx(-b)} ${fx(b * 2)} ${fx(b * 2)}`,
      colours.map((c) => `<path d="${petals[c]}" style="fill:${c}"/>`).join('') + flowers,
      {
        '--s': 1,
        '--turn': deg(between(r, -60, 60)),
        '--d': `${fx(between(r, 2, 2.8))}s`,
        '--t': `${fx(0.3 + i * 0.28)}s`,
      }
    );
  }
  h += catAt('be-awake', layout.picnic.cat, catHead(true));
  return h;
}

// ======================================================================
// Volcano
// ======================================================================

/** A fork of lightning in a box 40 wide (from -10) and 36 tall: it jags from side to side on its way down, with one branch off it; a thin bright line over a wider glow. */
function bolt(r) {
  let d = 'M10 0';
  let x = 10;
  for (let k = 1; k <= 9; k++) {
    x += (k % 2 ? 1 : -1) * between(r, 3, 8) + between(r, -1.5, 1.5);
    d += `L${fx(x)} ${k * 4}`;
    if (k === 4) {
      const side = r() < 0.5 ? 1 : -1;
      d += `l${fx(side * between(r, 4, 7))} ${fx(between(r, 3, 5))}l${fx(side * between(r, 1, 4))} ${fx(between(r, 4, 6))}M${fx(x)} ${k * 4}`;
    }
  }
  return (
    `<path d="${d}" style="fill:none;stroke:#c9a8ff;stroke-opacity:.45;stroke-width:2.6;stroke-linejoin:round;stroke-linecap:round"/>` +
    `<path d="${d}" style="fill:none;stroke:#f4e9ff;stroke-width:.9;stroke-linejoin:round;stroke-linecap:round"/>`
  );
}

/**
 * A billow of smoke, in a box from -50 to 50: round heaps, lighter towards the
 * top. heaps: [x, y, how big] each; colours: [the light on their undersides,
 * the smoke, its lighter side, the lightest].
 */
const billow = (heaps, [under, body, light, top]) => {
  /** Every heap in one colour, `k` of its size and moved by dx, dy of that. */
  const all = (colour, k, dx, dy) =>
    `<path d="${heaps.map(([x, y, R]) => oval(x + dx * R, y + dy * R, R * k, R * k)).join('')}" style="fill:${colour}"/>`;
  return (
    all(under, 1, 0, 0) +
    all(body, 0.98, 0, -0.07) +
    all(light, 0.7, -0.16, -0.3) +
    all(top, 0.34, -0.3, -0.56)
  );
};
// ash, the lava's light just touching it from below
const ASH = billow(
  // prettier-ignore
  [[0, 4, 30], [-25, 9, 19], [25, 7, 20], [-14, -15, 21], [15, -17, 20], [0, -27, 14], [-33, -4, 12], [34, -7, 12], [-10, 21, 17], [14, 21, 17]],
  ['#7d4558', '#3c3155', '#4a3e66', '#5b4d79']
);
// steam off the sea
const STEAM = billow(
  // prettier-ignore
  [[0, 10, 27], [-25, 16, 18], [25, 14, 19], [-10, -12, 20], [14, -9, 17]],
  ['#b98291', '#9a87b2', '#b3a2c8', '#cdbfdb']
);

/** Ash climbing out of a crater at (x, y) and away on the wind, `lift` px up: billows about `size` px across, one after another. */
function ashCloud(r, x, y, lift, size) {
  const N = Math.max(9, Math.round((lift / size) * 5.3)); // (enough of them to leave no gaps)
  const secs = N * 3;
  let h = '';
  for (let i = 0; i < N; i++) {
    const s = size * between(r, 0.92, 1.1);
    h += sprite('be-ash', x - s / 2, y - s / 2, s, s, '-52 -52 104 104', ASH, {
      '--dx': `${fx(lift * between(r, 0.5, 0.62))}px`,
      '--dy': `${fx(-lift * between(r, 0.84, 0.98))}px`,
      '--r0': deg(between(r, -40, 40)),
      '--r1': deg(between(r, 10, 60)),
      '--d': `${secs}s`,
      '--delay': `${fx((-i * secs) / N)}s`,
      '--rest': fx((i + 0.5) / N),
      '--dots': 1.3,
    });
  }
  return h;
}

/** Points as a path's corners. */
const corners = (pts) => pts.map(([x, y]) => `${fx(x)} ${fx(y)}`).join('L');

/**
 * The mountain: the middle of its crater at `peak` ([x, y]), its foot at the
 * height `sea`, `half` px out from there to each side; M: what the smaller
 * things on it are measured by. Gives back { crater: its far wall, with the
 * lava lying in it, front: the rest, which hides the bottom of that, middles: a
 * path down the middle of every stream of lava, feet: where each meets the sea
 * (x) }.
 */
function mountain(r, peak, sea, half, M) {
  const cone = sea - peak[1]; // how high it stands
  const cw = M * 0.1; // half the crater's width
  /** A point on the face of the mountain, `u` of the way down it from the rim (1: the sea); lean: -1 its left edge, 1 its right. */
  const on = (lean, u) => {
    const v = 1 - u;
    const out = v * v * v * cw + 3 * v * v * u * cw * 2.2 + 3 * v * u * u * half * 0.5 + u * u * u * half;
    return [peak[0] + lean * out, peak[1] + cone * (3 * v * v * u * 0.3 + 3 * v * u * u * 0.8 + u * u * u)];
  };

  // The lava: streams wandering down from the notches in the crater's lip, each
  // [where it starts (a lean, and how far down), where it meets the sea, how
  // wide]; the last splits off the first. Kept as the points down its middle.
  const streams = [
    [-0.52, 0, -0.42, 1],
    [0.07, 0, 0.16, 0.9],
    [0.6, 0, 0.55, 1],
    [-0.47, 0.6, -0.6, 0.6],
  ].map(([l0, u0, l1, size], si) => {
    const pts = [];
    const n = u0 ? 4 : 8;
    for (let i = 0; i <= n; i++) {
      const u = u0 + ((1 - u0) * i) / n;
      const [x, y] = on(l0 + (l1 - l0) * (i / n), u);
      pts.push([x + (i ? between(r, -0.026, 0.026) * M * (0.4 + u) : 0), i ? y : y + M * 0.016]);
    }
    return { pts, size, si };
  });
  // (the last starts where the first is, so there's no gap between them)
  streams[3].pts[0] = [...streams[0].pts[5]];
  const middles = streams.map((s) => lumps(s.pts)).join('');
  const feet = streams.map((s) => s.pts[s.pts.length - 1][0]);

  // the crater: its far wall, lit by the lava lying in it
  /** Points across the crater, each [a lean, how far below the rim]. */
  const across = (list) => list.map(([x, y]) => [peak[0] + x * cw, peak[1] + y * M]);
  // prettier-ignore
  const far = across([[-1, 0], [-0.7, -0.017], [-0.42, -0.021], [-0.2, -0.031], [0.12, -0.027], [0.36, -0.035], [0.66, -0.02], [1, -0.006]]);
  // (three notches in its near lip, where the streams run out)
  // prettier-ignore
  const lip = across([[-1, 0], [-0.86, 0.013], [-0.66, 0.018], [-0.59, 0.034], [-0.46, 0.035], [-0.4, 0.019], [-0.1, 0.016], [-0.01, 0.037], [0.14, 0.037], [0.21, 0.018], [0.46, 0.014], [0.54, 0.034], [0.66, 0.033], [0.75, 0.012], [0.9, 0.009], [1, -0.006]]);
  const crater =
    `<defs>${lin('be-wall', [
      [0, '#4a2a45'],
      [0.55, '#a8483f'],
      [1, '#ff9a4d'],
    ])}</defs>` +
    `<path d="M${corners(far)}L${corners([...lip].reverse())}Z" style="fill:url(#be-wall)"/>` +
    `<path d="${oval(peak[0], peak[1] + M * 0.024, cw * 0.9, M * 0.022)}" style="fill:#ffb347"/><path d="${oval(peak[0] - cw * 0.06, peak[1] + M * 0.022, cw * 0.62, M * 0.012)}" style="fill:#ffe08a"/>`;

  // its near side
  let art =
    '<defs>' +
    lin('be-cone', [
      [0, '#4a3658'],
      [0.5, '#33284c'],
      [1, '#231d3e'],
    ]) +
    rad(
      'be-lit',
      [
        [0, '#ff7a3d', 0.55],
        [1, '#ff7a3d', 0],
      ],
      0.5,
      0,
      0.42
    ) +
    '</defs>';
  /** The mountain's side, from the rim down to the sea (dir: -1 the left, 1 the right). */
  const down = (dir) =>
    `C${fx(peak[0] + dir * cw * 2.2)} ${fx(peak[1] + cone * 0.3)} ${fx(peak[0] + dir * half * 0.5)} ${fx(sea - cone * 0.2)} ${fx(peak[0] + dir * half)} ${fx(sea)}`;
  const body = `M${corners(lip)}${down(1)}H${fx(peak[0] - half)}C${fx(peak[0] - half * 0.5)} ${fx(sea - cone * 0.2)} ${fx(peak[0] - cw * 2.2)} ${fx(peak[1] + cone * 0.3)} ${fx(peak[0] - cw)} ${fx(peak[1])}Z`;
  art += `<path d="${body}" style="fill:url(#be-cone)"/>`;
  // spurs and gullies running down it: each a long wedge with a broken edge,
  // the dark ones in shadow, the light ones catching the sunset on their right
  {
    let dark = '';
    let light = '';
    /**
     * The outline of one of those: its left side runs down at `lean` (see `on`), from `u0` to `u1`
     * of the way down, and it's `w` wide at its foot.
     */
    const wedge = (lean, u0, u1, w) => {
      const a = [];
      const b = [];
      for (let i = 0; i <= 6; i++) {
        const t = i / 6;
        const u = u0 + (u1 - u0) * t;
        const jag = i && i < 6 ? (i % 2 ? 0.34 : -0.16) * w : 0;
        a.push(on(lean + jag * t, u));
        b.push(on(lean + w * t + jag * between(r, 0.4, 1) * t, u));
      }
      return `M${corners([...a, ...b.reverse()])}Z`;
    };
    for (const [lean, u0, u1, w] of [
      [-0.98, 0.02, 1, 0.2],
      [-0.78, 0.05, 1, 0.12],
      [-0.3, 0.04, 1, 0.13],
      [-0.1, 0.12, 0.82, 0.1],
      [0.3, 0.03, 1, 0.11],
      [0.42, 0.3, 0.9, 0.06],
      [0.76, 0.05, 1, 0.09],
    ])
      dark += wedge(lean, u0, u1, w);
    for (const [lean, u0, u1, w] of [
      [-0.16, 0.05, 1, 0.07],
      [-0.64, 0.25, 0.95, 0.05],
      [0.42, 0.06, 1, 0.05],
      [0.86, 0.08, 1, 0.08],
    ])
      light += wedge(lean, u0, u1, w);
    art += `<path d="${dark}" style="fill:#171230;fill-opacity:.5"/><path d="${light}" style="fill:#7a4d68;fill-opacity:.34"/>`;
  }
  art += `<path d="${body}" style="fill:url(#be-lit)"/><path d="M${corners(lip)}" style="fill:none;stroke:#ff9a4d;stroke-opacity:.8;stroke-width:${fx(M * 0.0045)};stroke-linejoin:round"/>`;
  // the streams: their light on the slopes, the lava, wider as it goes down, and its bright heart
  {
    /** A stream as a shape, `k` of its width. */
    const ribbon = ({ pts, size }, k) => {
      const l = [];
      const rr = [];
      pts.forEach(([x, y], i) => {
        const w = M * size * (0.0078 + 0.0097 * (i / (pts.length - 1))) * (i % 2 ? 1.12 : 0.92) * k;
        l.push([x - w, y]);
        rr.push([x + w, y]);
      });
      return `${lumps(l)}L${lumps(rr.reverse()).slice(1)}Z`;
    };
    /** All the streams, `k` of their width. */
    const all = (k) => streams.map((s) => ribbon(s, k)).join('');
    art +=
      [0.11, 0.085, 0.062, 0.042, 0.03]
        .map(
          (w) =>
            `<path d="${middles}" style="fill:none;stroke:#ff5a2a;stroke-opacity:.09;stroke-width:${fx(M * w)};stroke-linecap:round;stroke-linejoin:round"/>`
        )
        .join('') +
      `<path d="${all(1)}" style="fill:#f2542d"/><path d="${all(0.66)}" style="fill:#ff8a3d"/><path d="${all(0.3)}" style="fill:#ffcf6b"/>`;
  }
  // jungle along the foot, open where the lava comes through
  {
    let trees = '';
    const step = M * 0.022;
    for (let x = peak[0] - half * 1.02; x < peak[0] + half * 1.02; x += step * between(r, 0.6, 1.1)) {
      if (feet.some((f) => Math.abs(x - f) < M * 0.03)) continue;
      const R = step * between(r, 0.5, 1.05);
      trees += oval(x, sea - R * between(r, 0.1, 0.7), R, R * 0.8);
    }
    art += `<path d="${trees}" style="fill:#191430"/>`;
  }
  return { crater, front: art, middles, feet };
}

/** A long low ripple on the sea about (x, y), `w` across. */
const ripple = (x, y, w) => {
  const k = w * 0.055;
  return `M${fx(x - w / 2)} ${fx(y)}Q${fx(x)} ${fx(y - k)} ${fx(x + w / 2)} ${fx(y)}Q${fx(x)} ${fx(y + k)} ${fx(x - w / 2)} ${fx(y)}Z`;
};

/** The lava moving, in the box [x, y, w, h]: bright patches along the path `d`, in three sets lit one after another. */
function flowing([x, y, w, h], d, M) {
  let out = '';
  for (let set = 0; set < 3; set++)
    out += sprite(
      'be-flow',
      x,
      y,
      w,
      h,
      `${fx(x)} ${fx(y)} ${fx(w)} ${fx(h)}`,
      `<path d="${d}" style="fill:none;stroke:#fff0ba;stroke-width:${fx(M * 0.0065)};stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:${fx(M * 0.03)} ${fx(M * 0.075)};stroke-dashoffset:${fx(-set * M * 0.035)}"/>`,
      { '--delay': `${fx(set * 0.8 - 2.4)}s` }
    );
  return out;
}

// A marine iguana on a rock, looking left at the volcano, in a box 140 x 70
// (its feet near the bottom edge); its head is a piece of its own, which nods
// about (43, 42).
const IGUANA =
  // the tail, its tip curling up, and the bands across it
  '<path d="M88 42C106 42 116 50 124 58C130 64 135 61 136 53C142 62 137 71 126 70C114 69 106 61 88 61Z" style="fill:#4a3a60"/><path d="M103 47L99 60M111 51.4L106 64M119 57L114.6 67" style="stroke:#2f2445;stroke-width:3"/>' +
  '<path d="M38 36C48 27 68 26 82 32C94 37 100 46 97 56C92 65 60 67 45 62C35 58 31 46 38 36Z" style="fill:#54436c"/><path d="M41 54C54 61 80 61 95 53C94 65 60 67 45 62C42.6 60.6 41.4 57.6 41 54Z" style="fill:#7a5c7c"/>' +
  // the crest down its back and along the tail, and the fire's light on it
  '<path d="M37 37L41 21L46 30L50.6 17L55.6 27L61 16L65 26L71 18L74 28.4L80 22.4L82 32L88 28L89 37L96 34.6L96 43L102 41L103 46.6L109.6 45L110 51L116 50.4L116.6 56L90 46L60 34Z" style="fill:#7d3f56"/><path d="M41 21L46 30L50.6 17L55.6 27L61 16L65 26L71 18L74 28.4L80 22.4L82 32L88 28L89 37" style="fill:none;stroke:#ff9a5c;stroke-width:1.5;stroke-linejoin:round;stroke-linecap:round"/>' +
  // its legs, the claws spread
  '<path d="M73 48C82 41 95 46 94 58C93.6 61 92 63 90 64.4L99 69H79C74 64 69 54 73 48Z" style="fill:#66527e"/><path d="M81 69L84 65.4M87.6 69L88.6 65.6M94 69L92 65.8" style="stroke:#2f2445;stroke-width:1.5;stroke-linecap:round"/><path d="M45 46C54 42 61 49 58 57L55 63L62 69H41L47 62.6C41 57 40 50 45 46Z" style="fill:#66527e"/><path d="M45 69L48 65.4M51 69L51.8 65.6M57 69L55 65.8" style="stroke:#2f2445;stroke-width:1.5;stroke-linecap:round"/>';
const IGUANA_HEAD =
  '<path d="M27 23L26 11L32 18.6L35 7L39.4 18L44 9.6L46 24L51 20L50 34L40 36Z" style="fill:#7d3f56"/><path d="M26 11L32 18.6L35 7L39.4 18L44 9.6L46 24L51 20" style="fill:none;stroke:#ff9a5c;stroke-width:1.5;stroke-linejoin:round;stroke-linecap:round"/>' +
  // (its throat hangs a little below the jaw)
  '<path d="M47 33C52 45 46 54 38 53C35 59 28 58 27 51.6C18 51 9 48 5.6 42C3 36.6 4 30.6 9 27.6C14 23 22 20.4 31 21.6C39 22.6 45 27 47 33Z" style="fill:#5f4c77"/><path d="M5.6 42C9 48 18 51 27 51.6C28 58 35 59 38 53C32 52 27 48 21 46.4C15 45 9 45 5.6 42Z" style="fill:#7a5c7c"/><path d="M5 40.4Q17 44.6 29 40" style="fill:none;stroke:#241a38;stroke-width:1.7;stroke-linecap:round"/>' +
  '<path d="M9 27.6C4 30.6 3 36.6 5.6 42C7 44.8 9.4 46.8 12.4 48.3" style="fill:none;stroke:#ff9a5c;stroke-width:1.8;stroke-linecap:round"/><path d="M11.4 25.4a2 2 0 1 1 .1 0ZM16.6 22.8a2.2 2.2 0 1 1 .1 0ZM22.4 21.4a2.2 2.2 0 1 1 .1 0Z" style="fill:#7a6592"/><circle cx="8.6" cy="33" r="1.1" style="fill:#241a38"/>' +
  '<circle cx="21" cy="31.4" r="5" style="fill:#241a38"/><circle cx="20.6" cy="31.2" r="3.4" style="fill:#ffc65c"/><path d="M20 28.4V34" style="stroke:#241a38;stroke-width:1.7;stroke-linecap:round"/>';

/** The iguana, `s` px across, its left and top at (x, y), nodding now and then. */
const iguana = (x, y, s) =>
  el(
    'be-iguana',
    { left: `${fx(x)}px`, top: `${fx(y)}px`, width: `${fx(s)}px`, height: `${fx(s / 2)}px` },
    `<svg viewBox="0 0 140 70">${IGUANA}</svg><svg class="be-nod" viewBox="0 0 140 70">${IGUANA_HEAD}</svg>`
  );

/**
 * Black rock standing on the line `foot` from x0 to x1, about `top` high, its
 * upper edges catching the fire's light. ledge: the corner in the middle of a
 * flat place on it, if somebody sits there. Gives back [the drawing, the corners
 * along its top].
 */
function rocks(r, x0, x1, foot, top, ledge) {
  const n = 7;
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const hill = Math.sin((Math.PI * i) / n) ** 0.7; // (it comes up out of the water)
    pts.push([
      x0 + ((x1 - x0) * (i + (i && i < n ? between(r, -0.2, 0.2) : 0))) / n,
      foot - top * hill * between(r, 0.86, 1.08),
    ]);
  }
  if (ledge) pts[ledge - 1][1] = pts[ledge + 1][1] = pts[ledge][1];
  let art = `<path d="M${fx(x0)} ${fx(foot + 4)}L${corners(pts)}L${fx(x1)} ${fx(foot + 4)}Z" style="fill:#130f26"/>`;
  // (each top a paler face, sloping down towards us)
  for (let i = 0; i < n; i++) {
    const [a, b] = [pts[i], pts[i + 1]];
    const drop = top * between(r, 0.16, 0.34);
    art += `<path d="M${corners([a, b, [b[0] - (b[0] - a[0]) * 0.18, b[1] + drop], [a[0] + (b[0] - a[0]) * 0.3, a[1] + drop * 0.8]])}Z" style="fill:${i % 2 ? '#2a1f3c' : '#221933'}"/>`;
  }
  art += `<path d="M${corners(pts.slice(1, -1))}" style="fill:none;stroke:#c9604a;stroke-opacity:.75;stroke-width:${fx(top * 0.032)};stroke-linejoin:round;stroke-linecap:round"/>`;
  return [art, pts];
}

/**
 * A palm growing from (x, y), `ph` tall, leaning the way of `lean` (1 right, -1
 * left): [its trunk, its crown (a piece of its own, which sways: `secs` each
 * way, `late` seconds into it)].
 */
function palmTree(r, x, y, lean, ph, secs, late) {
  const [tx, ty] = [x + lean * ph * 0.34, y - ph];
  const [mx, my] = [x + lean * ph * 0.03, y - ph * 0.6];
  const w = ph * 0.036;
  const side = lean < 0 ? 1 : -1; // (the side the fire's light is on: the way it leans)
  let rings = '';
  for (let i = 1; i < 12; i++) {
    const t = i / 12;
    const u = 1 - t;
    const [px, py] = [u * u * x + 2 * u * t * mx + t * t * tx, u * u * y + 2 * u * t * my + t * t * ty];
    const k = w * (1 - t * 0.55) * 0.86;
    rings += `M${fx(px - k)} ${fx(py - k * 0.3)}Q${fx(px)} ${fx(py + k * 0.5)} ${fx(px + k)} ${fx(py - k * 0.3)}`;
  }
  // (broad at the foot, thin at the top, ringed where old leaves were)
  const trunk =
    `<path d="M${fx(x - w)} ${fx(y)}Q${fx(mx - w * 0.6)} ${fx(my)} ${fx(tx - w * 0.42)} ${fx(ty)}H${fx(tx + w * 0.42)}Q${fx(mx + w * 0.7)} ${fx(my)} ${fx(x + w)} ${fx(y)}Z" style="fill:#1a1430"/>` +
    `<path d="${rings}" style="fill:none;stroke:#3a2a48;stroke-width:${fx(Math.max(0.8, w * 0.22))}"/>` +
    `<path d="M${fx(x - side * w * 0.9)} ${fx(y - ph * 0.1)}Q${fx(mx - side * w * 0.56)} ${fx(my)} ${fx(tx - side * w * 0.36)} ${fx(ty)}" style="fill:none;stroke:#c9604a;stroke-opacity:.7;stroke-width:${fx(Math.max(0.8, w * 0.2))}"/>`;
  const len = ph * 0.5;
  const crown = rocker(
    tx,
    ty,
    [len * 1.35, len * 1.2, len * 1.35, len * 1.3],
    palmCrown(r, len, lean, '#160f29', '#2b1f3f'),
    { turn: 2.2, secs, delay: late }
  );
  return [trunk, crown];
}

// A little sailing boat, its lamp lit, in a box 40 x 30.
const BOAT =
  '<svg viewBox="0 0 40 30"><path d="M21 19V2C27 6 32 13 33 19Z" style="fill:#5c4468"/><path d="M19.4 19V5C15 8 10 14 8 19Z" style="fill:#46345a"/><path d="M20.2 1V22" style="stroke:#120f24;stroke-width:1.2;stroke-linecap:round"/><path d="M2 21C12 23.4 28 23.4 38 20L34 27Q20 29.6 7 27Z" style="fill:#140f27"/><path d="M2 21C12 23.4 28 23.4 38 20" style="fill:none;stroke:#8d5560;stroke-width:1;stroke-linecap:round"/><circle cx="35.4" cy="17" r="3.4" style="fill:#ffb347;fill-opacity:.35"/><circle cx="35.4" cy="17" r="1.5" style="fill:#ffe39a"/></svg>';

/**
 * Volcano: an island volcano at dusk: lava running down to the sea from the
 * lake of it in the crater, ash climbing away on the wind with lightning in
 * it, a boat out on the water, and palms and an iguana on the near shore.
 */
function volcano(r) {
  const { W, H, M, wide } = view();
  const sea = H * (wide ? 0.68 : 0.7); // the waterline
  const cone = Math.min(M * 0.66, sea * 0.6); // how high the mountain stands
  const peak = [wide ? W * 0.44 : W * 0.5, sea - cone]; // the middle of the crater
  const half = Math.max(M * 0.64, cone * 1.16); // half the mountain's width at the water
  const cw = M * 0.1; // half the crater's width
  const { crater, front: near, middles, feet } = mountain(r, peak, sea, half, M);
  layout.volcano = { crater: peak, sea, middles, cone };

  // ---- the sky ----
  /** A height in px as a percentage of the screen's, for the gradient. */
  const pct = (y) => fx((y / H) * 100);
  let h = el('bg-glow', {
    // (the last of the sunset, low behind the island)
    background: `linear-gradient(#1b1c40, #2f2a56 ${pct(sea * 0.45)}%, #5a3a6a ${pct(sea * 0.76)}%, #a65464 ${pct(sea * 0.93)}%, #dd865c ${pct(sea)}%, #1b1838 ${pct(sea + H * 0.01)}%)`,
  });
  // a few early stars
  for (let i = 0; i < 9; i++) {
    const s = between(r, 0.35, 0.7);
    h += el('bg-shape bg-twinkle', {
      left: `${fx(between(r, 3, 97))}%`,
      top: `${fx(between(r, 2, (sea / H) * 42))}%`,
      width: `${fx(s)}vmin`,
      height: `${fx(s)}vmin`,
      'border-radius': '50%',
      background: '#f3ecff',
      '--d': `${fx(between(r, 2.6, 5))}s`,
      '--delay': `${fx(-r() * 5)}s`,
    });
  }
  // long thin clouds, lit from below, and the islands far off
  {
    let art = '';
    for (const [x, y, w, o] of [
      [0.08, 0.8, 0.5, 0.34],
      [0.94, 0.72, 0.6, 0.3],
      [0.8, 0.86, 0.42, 0.42],
      [0.22, 0.9, 0.34, 0.4],
      [0.98, 0.94, 0.4, 0.45],
      [0.02, 0.62, 0.42, 0.18],
    ]) {
      const [cx, cy, c] = [W * x, sea * y, M * w * (wide ? 1.15 : 1)];
      art += `<path d="M${fx(cx - c / 2)} ${fx(cy)}Q${fx(cx - c * 0.12)} ${fx(cy - c * 0.06)} ${fx(cx + c / 2)} ${fx(cy)}Q${fx(cx + c * 0.06)} ${fx(cy + c * 0.032)} ${fx(cx - c / 2)} ${fx(cy)}Z" style="fill:#e0807a;fill-opacity:${o}"/>`;
    }
    for (const [x, w] of [
      [0.03, 0.42],
      [0.93, 0.5],
      [0.74, 0.3],
    ]) {
      const [cx, c] = [W * x, M * w];
      const pts = [[cx - c / 2, sea + 1]];
      for (let i = 1; i < 6; i++)
        pts.push([
          cx - c / 2 + (c * i) / 6,
          sea - c * 0.17 * Math.sin((Math.PI * i) / 6) * between(r, 0.6, 1.2),
        ]);
      art += `<path d="${lumps([...pts, [cx + c / 2, sea + 1]])}Z" style="fill:#4d3862"/>`;
    }
    h += screen(art);
  }
  // the crater's light on the sky above it
  h += el('be-craterglow', {
    left: `${fx(peak[0] - M * 0.42)}px`,
    top: `${fx(peak[1] - M * 0.4)}px`,
    width: `${fx(M * 0.84)}px`,
    height: `${fx(M * 0.68)}px`,
  });
  // ash climbing out of it, and lightning in the ash now and then
  const lift = Math.min(peak[1] + M * 0.12, M * 0.95);
  h += ashCloud(r, ...peak, lift, M * 0.55);
  for (let i = 0; i < 2; i++) {
    const w = M * 0.15;
    const [x, y] = [peak[0] + lift * (0.08 + i * 0.2), peak[1] - lift * (0.34 + i * 0.22)];
    h += sprite('be-bolt', x - w / 2, y, w, w * 1.8, '-10 0 40 36', bolt(r), {
      '--d': `${i ? 11 : 7.5}s`,
      '--delay': `${i ? -3 : -1}s`,
    });
  }
  h += '<div class="bg-full be-behind"></div>'; // (the win's flash and lightning go here)

  h += stays(screen(crater)); // (its far wall)
  h += '<div class="bg-full be-inside"></div>'; // (the win's fountain goes here: up out of the crater)

  // ---- the mountain, and the sea ----
  let art =
    near +
    '<defs>' +
    lin('be-sea', [
      [0, '#5a3d68'],
      [0.3, '#372c5a'],
      [1, '#1a1737'],
    ]) +
    lin('be-dark', [
      [0, '#15112c', 0.6],
      [1, '#15112c', 0],
    ]) +
    '</defs>';
  art += `<rect y="${fx(sea)}" width="${fx(W)}" height="${fx(H - sea)}" style="fill:url(#be-sea)"/>`;
  // the mountain's dark shape on it, and the fire's light under the crater and each stream
  {
    const deep = Math.min(H - sea, cone * 0.8);
    art += `<path d="M${fx(peak[0] - half)} ${fx(sea)}C${fx(peak[0] - half * 0.5)} ${fx(sea + deep * 0.3)} ${fx(peak[0] - cw * 2)} ${fx(sea + deep * 0.7)} ${fx(peak[0] - cw)} ${fx(sea + deep)}H${fx(peak[0] + cw)}C${fx(peak[0] + cw * 2)} ${fx(sea + deep * 0.7)} ${fx(peak[0] + half * 0.5)} ${fx(sea + deep * 0.3)} ${fx(peak[0] + half)} ${fx(sea)}Z" style="fill:url(#be-dark)"/>`;
    let glow = '';
    let heart = '';
    let waves = '';
    feet.forEach((x, si) => {
      const n = si > 2 ? 7 : 13;
      for (let i = 0; i < n; i++) {
        const t = ((i + 0.4) / n) ** 1.2 * (si > 2 ? 0.5 : 1);
        const w = M * (0.035 + t * 0.12) * between(r, 0.6, 1.1);
        const at = [x + between(r, -0.35, 0.35) * w, sea + (H - sea) * (0.015 + t * 0.72)];
        glow += ripple(...at, w);
        if (i % 2 === 0) heart += ripple(...at, w * 0.45);
      }
    });
    for (let i = 0; i < Math.round(W / 16); i++) {
      const t = Math.pow(r(), 1.3);
      waves += ripple(r() * W, sea + (H - sea) * (0.03 + t * 0.9), M * (0.04 + t * 0.14));
    }
    art +=
      `<path d="${waves}" style="fill:#a58fd0;fill-opacity:.2"/>` +
      `<path d="${glow}" style="fill:#ff7a3d;fill-opacity:.72"/><path d="${heart}" style="fill:#ffcf6b;fill-opacity:.8"/>`;
    // the edge of the water
    let foam = '';
    for (let x = peak[0] - half * 1.06; x < peak[0] + half * 1.06; x += M * between(r, 0.05, 0.09))
      foam += ripple(x, sea + M * 0.003, M * between(r, 0.03, 0.07));
    art += `<path d="${foam}" style="fill:#e7d3ea;fill-opacity:.5"/>`;
  }
  h += stays(screen(art));

  // the lava moving down the streams
  {
    const x0 = Math.max(0, Math.min(...feet) - M * 0.1);
    h += flowing([x0, peak[1], Math.min(W, Math.max(...feet) + M * 0.1) - x0, cone], middles, M);
  }
  // sparks out of the crater, and now and then a lump of lava lobbed clear
  for (let i = 0; i < 7; i++) {
    const s = M * between(r, 0.006, 0.012);
    h += el('bw-spark', {
      left: `${fx(peak[0] + between(r, -1, 1) * cw * 0.6)}px`,
      top: `${fx(peak[1])}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      background: pick(r, ['#ffd27a', '#ffb347', '#ff7a3d']),
      '--mx': `${fx(M * between(r, -0.06, 0.06))}px`,
      '--dx': `${fx(M * between(r, -0.1, 0.14))}px`,
      '--dy': `${fx(-M * between(r, 0.12, 0.3))}px`,
      '--d': `${fx(between(r, 2.2, 4))}s`,
      '--delay': `${fx(-r() * 4)}s`,
    });
  }
  for (let i = 0; i < 4; i++) {
    const s = M * between(r, 0.014, 0.022);
    const dir = i % 2 ? 1 : -1;
    h += el('be-bomb', {
      left: `${fx(peak[0] - s / 2)}px`,
      top: `${fx(peak[1] - s / 2)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--dx': `${fx(dir * M * between(r, 0.12, 0.3))}px`,
      '--up': `${fx(-M * between(r, 0.14, 0.26))}px`,
      '--down': `${fx(cone * between(r, 0.25, 0.5))}px`,
      '--d': `${fx(between(r, 5, 8))}s`,
      '--delay': `${fx(-i * 1.9)}s`,
    });
  }
  // steam where each stream meets the sea
  feet.slice(0, 3).forEach((x, si) => {
    for (let i = 0; i < 2; i++) {
      const s = M * between(r, 0.12, 0.15);
      h += sprite('be-steam', x - s / 2, sea - s * 0.55, s, s, '-52 -52 104 104', STEAM, {
        '--dx': `${fx(M * between(r, 0.05, 0.1))}px`,
        '--dy': `${fx(-M * between(r, 0.1, 0.16))}px`,
        '--r1': deg(between(r, -50, 50)),
        '--d': '8s',
        '--delay': `${fx(-(i * 4 + si * 1.4))}s`,
        '--rest': fx(0.2 + i * 0.3),
      });
    }
  });
  // glints of fire on the water
  feet.slice(0, 3).forEach((x) => {
    for (let i = 0; i < 2; i++) {
      const s = between(r, 1.2, 2);
      h += el('bg-shape bg-twinkle', {
        left: `${fx(x + between(r, -1, 1) * M * 0.08)}px`,
        top: `${fx(sea + (H - sea) * between(r, 0.08, 0.6))}px`,
        width: `${fx(s)}vmin`,
        height: `${fx(s * 0.3)}vmin`,
        'border-radius': '50%',
        background: '#ffe9b8',
        '--d': `${fx(between(r, 2.2, 4.5))}s`,
        '--delay': `${fx(-r() * 4)}s`,
      });
    }
  });
  // a boat with its lamp lit, making for somewhere safer: far enough out to pass above the iguana's back
  const s = M * (wide ? 0.24 : 0.28); // (the iguana, below)
  {
    const bw = M * 0.11;
    h += el(
      'bw-swim',
      {
        top: `${fx(Math.min(sea + (H - sea) * 0.3, H - M * 0.12 - s * 0.46) - bw * 0.62)}px`,
        width: `${fx(bw)}px`,
        height: `${fx(bw * 0.75)}px`,
        '--w': `${fx(bw)}px`,
        '--d': '110s',
        '--delay': '-70s',
        '--rs': 0.7,
      },
      BOAT
    );
  }

  // ---- the near shore ----
  const [left] = rocks(r, -M * 0.06, W * (wide ? 0.25 : 0.42), H, M * 0.13);
  const seat = 3; // (the corner of the rock that the iguana sits on)
  const [right, tops] = rocks(r, W * (wide ? 0.72 : 0.58), W + M * 0.06, H, M * 0.12, seat);
  const palms = [
    palmTree(r, W * (wide ? 0.05 : 0.06), H - M * 0.07, 1, M * (wide ? 0.5 : 0.46), 4.5, 0),
    palmTree(r, W * (wide ? 0.13 : 0.22), H - M * 0.06, 0.6, M * (wide ? 0.32 : 0.27), 5.5, 1.3),
    palmTree(r, W * (wide ? 0.95 : 0.98), H - M * 0.07, -1, M * (wide ? 0.46 : 0.4), 6.5, 2.6),
  ];
  // (the trunks come up from behind the rocks, which hide their feet)
  h +=
    screen(palms.map(([trunk]) => trunk).join('') + left + right) + palms.map(([, crown]) => crown).join('');
  // the iguana on the right-hand rocks, the middle of its feet on that corner
  const [x, y] = tops[seat];
  h += iguana(x - s * 0.5, y - s * 0.487, s);
  return h;
}

// The fountain of an eruption, 100 across and 104 tall, standing on (0, 0): the
// lava, brighter towards its middle, and drops thrown off the top.
const GUSH =
  '<path d="M-11 2C-12 -22 -27 -36 -31 -57C-33 -65 -39 -68 -41 -60C-45 -79 -31 -87 -24 -79C-27 -93 -13 -99 -8 -89C-6 -102 7 -104 9 -90C14 -100 28 -93 25 -80C32 -87 44 -78 41 -61C38 -69 33 -65 31 -57C27 -36 12 -22 11 2Z" style="fill:#f2542d"/>' +
  '<path d="M-8 2C-9 -22 -19 -36 -22 -56C-23 -62 -28 -65 -29 -58C-32 -73 -21 -78 -17 -71C-18 -83 -8 -87 -5 -79C-3 -90 5 -91 6.4 -80C10 -87 19 -82 18 -71C22 -77 32 -71 29 -58C27 -64 23 -62 22 -56C19 -36 9 -22 8 2Z" style="fill:#ff8a3d"/>' +
  '<path d="M-4.6 2C-5 -22 -10 -38 -12 -56C-11 -62 -7 -60 -6 -66C-4 -76 4 -77 6 -66C7 -60 11 -62 12 -56C10 -38 5 -22 4.6 2Z" style="fill:#ffe08a"/>' +
  `<path d="${[
    [-37, -84, 2.6],
    [-19, -97, 2],
    [2, -101, 1.6],
    [20, -98, 2.4],
    [38, -88, 2],
    [-46, -70, 1.7],
    [46, -72, 2.3],
  ]
    .map(([x, y, q]) => oval(x, y, q, q * 1.3))
    .join('')}" style="fill:#ffb347"/>`;
// A lump of lava hitting the sea, 100 across: drops flying up, and the ring it leaves.
const SPLASH =
  '<path d="M-44 0A44 9 0 1 1 44 0A44 9 0 1 1 -44 0Z" style="fill:none;stroke:#ffd9a0;stroke-width:3"/><path d="M-26 0A26 5 0 1 1 26 0A26 5 0 1 1 -26 0Z" style="fill:#ffb347;fill-opacity:.55"/>' +
  '<path d="M-7 0C-12 -12 -20 -18 -28 -22C-20 -10 -18 -4 -16 0ZM7 0C12 -12 20 -18 28 -22C20 -10 18 -4 16 0ZM-6 0C-5 -16 -2 -26 0 -36C2 -26 5 -16 6 0Z" style="fill:#ffe9c4"/><path d="M-32 -27A2.4 2.4 0 1 0 -31.9 -27ZM30 -30A2.8 2.8 0 1 0 30.1 -30ZM4 -42A2.2 2.2 0 1 0 4.1 -42Z" style="fill:#ffe9c4"/>';

/**
 * Win: it erupts: a fountain of lava up out of the crater, the sky behind the
 * mountain lit by it and cracked with lightning, the streams running bright,
 * and lumps of lava flung out to splash into the sea.
 */
function volcanoWin(r, W, H) {
  const M = Math.min(W, H);
  const { crater, sea, middles, cone } = layout.volcano;
  const [x, y] = crater;
  // behind the mountain: the flash, and lightning in the ash
  let behind = el('be-erupt', {
    left: `${fx(x - M * 0.62)}px`,
    top: `${fx(y - M * 0.66)}px`,
    width: `${fx(M * 1.24)}px`,
    height: `${fx(M * 1.14)}px`,
  });
  for (let i = 0; i < 4; i++) {
    const w = M * 0.24;
    const side = i % 2 ? 1 : -1;
    behind += sprite(
      'be-bolt be-strike',
      x + side * M * between(r, 0.14, 0.34) - w / 2,
      Math.max(-w * 0.3, y - M * between(r, 0.42, 0.72)),
      w,
      w * 1.8,
      '-10 0 40 36',
      bolt(r),
      { '--t': `${fx(0.4 + i * 0.7 + r() * 0.2)}s` }
    );
  }
  // up out of the crater: the fountain, and the sprays off it: each is one piece, thrown up, then falling
  const fh = Math.min(M * 0.56, y * 1.15);
  let inside = sprite('be-gush', x - fh * 0.5, y + M * 0.03 - fh, fh, fh, '-52 -104 104 104', GUSH, {
    '--dots': 2,
  });
  let h = '';
  for (let i = 0; i < 7; i++) {
    const bits = [];
    const reach = M * between(r, 0.28, 0.5);
    for (let k = 0; k < 15; k++) {
      const a = between(r, -0.85, 0.85);
      const d = reach * between(r, 0.25, 1);
      bits.push([
        Math.sin(a) * d,
        -Math.cos(a) * d,
        M * between(r, 0.014, 0.032),
        dot(pick(r, ['#fff3c4', '#ffd75e']), pick(r, ['255, 120, 50', '255, 160, 70', '255, 90, 40'])),
      ]);
    }
    const spray = cluster('be-fountain', x, y, bits, {
      '--fall': `${fx(M * between(r, 0.14, 0.3))}px`,
      '--d': `${fx(between(r, 1.7, 2.4))}s`,
      '--t': `${fx(0.1 + i * 0.36 + r() * 0.12)}s`,
    });
    // (some fall behind the mountain, some in front of it)
    if (i % 2) inside += spray;
    else h += spray;
  }
  // the streams run bright, and their light spreads on the sea
  h +=
    sprite(
      'be-surge',
      0,
      y,
      W,
      cone,
      `0 ${fx(y)} ${fx(W)} ${fx(cone)}`,
      `<path d="${middles}" style="fill:none;stroke:#ffb347;stroke-opacity:.5;stroke-width:${fx(M * 0.04)};stroke-linecap:round;stroke-linejoin:round"/><path d="${middles}" style="fill:none;stroke:#fff3c4;stroke-width:${fx(M * 0.014)};stroke-linecap:round;stroke-linejoin:round"/>`
    ) + el('be-sealight', { top: `${fx(sea)}px`, height: `${fx((H - sea) * 0.9)}px` });
  // lumps of lava flung out over the water, a splash where each comes down
  for (let i = 0; i < 7; i++) {
    const s = M * between(r, 0.028, 0.044);
    const t = 0.25 + i * 0.33;
    const to = [W * (0.1 + 0.8 * ((i * 0.381 + 0.12) % 1)), sea + (H - sea) * between(r, 0.08, 0.5)];
    h += el('be-hurl', {
      left: `${fx(x - s / 2)}px`,
      top: `${fx(y - s / 2)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--mx': `${fx((to[0] - x) * 0.45)}px`,
      '--dx': `${fx(to[0] - x)}px`,
      '--up': `${fx(-M * between(r, 0.2, 0.36))}px`,
      '--dy': `${fx(to[1] - y)}px`,
      '--t': `${fx(t)}s`,
    });
    const w = M * (0.1 + 0.1 * ((to[1] - sea) / (H - sea)));
    h += sprite('be-splash', to[0] - w / 2, to[1] - w * 0.48, w, w * 0.6, '-50 -48 100 60', SPLASH, {
      '--t': `${fx(t + 1.25)}s`,
    });
  }
  return [behind, inside, h];
}

// ======================================================================
// Crystal Cave
// ======================================================================

// A four-pointed glint, in a box from -10 to 10.
const GLINT =
  '<path d="M0 -10C1 -2.5 2.5 -1 10 0C2.5 1 1 2.5 0 10C-1 2.5 -2.5 1 -10 0C-2.5 -1 -1 -2.5 0 -10Z" style="fill:#fff"/>';

// The crystals' colours. tone: their shaded face, their middle face, their lit
// face and their point; lit: the same with light passing through them; rgb:
// "r, g, b" for their glow.
const GEMS = {
  amethyst: {
    tone: ['#43298f', '#7450d6', '#ab8cff', '#e0d2ff'],
    lit: ['#7348e6', '#a37dff', '#d3bfff', '#ffffff'],
    rgb: '160, 120, 255',
  },
  aqua: {
    tone: ['#125f82', '#2ba5c9', '#7fdcf2', '#d5f8ff'],
    lit: ['#1f97c4', '#55d3f2', '#b4f2ff', '#ffffff'],
    rgb: '90, 210, 240',
  },
  rose: {
    tone: ['#8c2a66', '#d6589f', '#ff97cb', '#ffdcee'],
    lit: ['#d0479a', '#ff83c4', '#ffc3e2', '#ffffff'],
    rgb: '255, 130, 190',
  },
  citrine: {
    tone: ['#a5630f', '#e69f2a', '#ffd061', '#fff0bf'],
    lit: ['#e39320', '#ffc453', '#ffe69a', '#ffffff'],
    rgb: '255, 200, 90',
  },
};

// The cave's rock, from the darkest of its faces to the ones that catch most light.
const ROCK = ['#070a18', '#0a0f22', '#0f1630', '#151e40', '#1d2851', '#283566'];

/** The gradients the cave is painted with. */
const cavePaint = () =>
  lin('be-pool', [
    [0, '#2f7fae'],
    [0.4, '#1c4c80'],
    [1, '#0e2148'],
  ]) +
  lin('be-daylight', [
    [0, '#f2faff'],
    [0.5, '#c5dfff', 0.75],
    [1, '#9cc4f5', 0],
  ]) +
  // (a crystal's foot, lost in the shadow of the rock it grows from)
  lin(
    'be-rooted',
    [
      [0, '#0a0f22', 0.85],
      [0.42, '#0a0f22', 0],
    ],
    [0, 1, 0, 0]
  ) +
  Object.entries(GEMS)
    .map(
      ([name, { rgb }]) =>
        `<radialGradient id="be-light-${name}"><stop offset="0" stop-color="rgb(${rgb})" stop-opacity=".55"/><stop offset=".5" stop-color="rgb(${rgb})" stop-opacity=".18"/><stop offset="1" stop-color="rgb(${rgb})" stop-opacity="0"/></radialGradient>`
    )
    .join('');

/** One crystal standing on (0, 0), w wide and h long: a six-sided column, three of its faces showing, coming to a point. lit: with light passing through it. Needs cavePaint. */
function crystal(r, w, h, gem, lit) {
  const [dark, mid, light, tip] = GEMS[gem][lit ? 'lit' : 'tone'];
  const [xl, x1, x2, xr] = [-w / 2, -w * between(r, 0.1, 0.2), w * between(r, 0.16, 0.26), w / 2];
  const ax = w * between(r, -0.1, 0.14);
  // where the point begins, on each edge of the column
  const [sl, s1, s2, sr] = [0.74, 0.7, 0.72, 0.78].map((f) => h * (f + between(r, -0.015, 0.015)));
  /**
   * One face of the column, from xa (`ya` high) to xb (`yb` high) in the colour `c`, and above it
   * the slanting face that runs up to the point, in `top`.
   */
  const face = (xa, ya, xb, yb, c, top) =>
    `<path d="M${fx(xa)} 0V${fx(-ya)}L${fx(xb)} ${fx(-yb)}V0Z" style="fill:${c}"/><path d="M${fx(xa)} ${fx(-ya)}L${fx(ax)} ${fx(-h)}L${fx(xb)} ${fx(-yb)}Z" style="fill:${top}"/>`;
  // cracks inside it, catching the light
  const at = between(r, 0.3, 0.6) * h;
  const cracks = `M${fx(x1 * 0.8)} ${fx(-at)}L${fx(x2 * 0.7)} ${fx(-at - w * 0.22)}M${fx(x1 * 0.4)} ${fx(-at - w * 0.5)}L${fx(x2 * 0.8)} ${fx(-at - w * 0.62)}M${fx(x2 + (xr - x2) * 0.2)} ${fx(-at + w * 0.3)}L${fx(xr * 0.9)} ${fx(-at + w * 0.12)}`;
  return (
    face(xl, sl, x1, s1, dark, mid) +
    face(x1, s1, x2, s2, mid, light) +
    face(x2, s2, xr, sr, light, tip) +
    `<path d="M${fx(x1 + (x2 - x1) * 0.35)} ${fx(-h * 0.12)}L${fx(x1 + (x2 - x1) * 0.25)} ${fx(-s1 * 0.97)}L${fx(ax * 0.8)} ${fx(-h * 0.93)}L${fx(x1 + (x2 - x1) * 0.62)} ${fx(-s2 * 0.96)}Z" style="fill:${tip};fill-opacity:${lit ? 0.5 : 0.2}"/>` +
    `<path d="${cracks}" style="fill:none;stroke:#fff;stroke-opacity:${lit ? 0.6 : 0.3};stroke-width:${fx(Math.max(0.5, w * 0.02))};stroke-linecap:round"/>` +
    `<path d="M${fx(x2)} ${fx(-h * 0.08)}V${fx(-s2)}L${fx(ax)} ${fx(-h)}M${fx(x1)} ${fx(-h * 0.2)}V${fx(-s1)}L${fx(ax)} ${fx(-h)}" style="fill:none;stroke:#fff;stroke-opacity:.5;stroke-width:${fx(Math.max(0.6, w * 0.026))}"/>` +
    `<path d="M${fx(xl)} 0V${fx(-sl)}L${fx(ax)} ${fx(-h)}L${fx(xr)} ${fx(-sr)}V0Z" style="fill:url(#be-rooted)"/>`
  );
}

/** A cluster of crystals growing out of (0, 0): n great ones, the longest h, fanned out, the shorter ones in front of them, and small ones all round their feet. lit: with light in them (the same cluster drawn twice, plain and lit, is what shimmers). */
function crystals(r, n, h, gem, lit = false) {
  const list = [];
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0.5 : i / (n - 1);
    const lean = (t - 0.5) * 2;
    const len = h * (1 - Math.abs(lean) * 0.45) * between(r, 0.72, 1);
    list.push({
      a: lean * between(r, 34, 50) + between(r, -6, 6),
      len,
      w: len * between(r, 0.19, 0.27),
      x: lean * h * 0.17,
    });
  }
  for (let i = 0; i < 7; i++) {
    const lean = (i / 6 - 0.5) * 2;
    const len = h * between(r, 0.16, 0.3);
    list.push({
      a: lean * between(r, 36, 56),
      len,
      w: len * between(r, 0.26, 0.34),
      x: lean * h * 0.25 + between(r, -0.02, 0.02) * h,
    });
  }
  return list
    .sort((p, q) => q.len - p.len)
    .map(
      (c) =>
        `<g transform="translate(${fx(c.x)} ${fx(h * 0.03)}) rotate(${fx(c.a)})">${crystal(r, c.w, c.len, gem, lit)}</g>`
    )
    .join('');
}

/** The room a cluster takes up about its root, `h` long and turned by `turn` degrees: [left, top, width, height]. */
function clusterBox({ h, turn }) {
  const a = (turn * Math.PI) / 180;
  const [c, s] = [Math.cos(a), Math.sin(a)];
  // (the corners of its box standing upright, each turned)
  const at = [
    [-0.8, -1.05],
    [0.8, -1.05],
    [0.8, 0.12],
    [-0.8, 0.12],
  ].map(([x, y]) => [(x * c - y * s) * h, (x * s + y * c) * h]);
  const [xs, ys] = [at.map((p) => p[0]), at.map((p) => p[1])];
  const [x, y] = [Math.min(...xs), Math.min(...ys)];
  return [x, y, Math.max(...xs) - x, Math.max(...ys) - y];
}

/** A boulder about (x, y), w to each side and h up and down, its top faces lit by something above it. gem: in that crystal's colour (or none). */
function boulder(r, x, y, w, h, gem) {
  const n = 7;
  const rim = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + between(r, -0.25, 0.25);
    const q = between(r, 0.84, 1.06);
    rim.push([x + Math.cos(a) * w * q, y + Math.sin(a) * h * q]);
  }
  const mid = [x + w * between(r, -0.2, 0.2), y - h * between(r, 0.1, 0.34)];
  let out = '';
  rim.forEach((p, i) => {
    const next = rim[(i + 1) % n];
    const up = (mid[1] - (p[1] + next[1]) / 2) / h; // (how much it faces up: from about -1 to 1)
    const k = Math.max(0, Math.min(5, Math.round(2.2 + up * 2.6 + between(r, -0.6, 0.6))));
    const c = gem && k > 2 ? mix(ROCK[k], GEMS[gem].tone[0], (k - 2) * 0.2) : ROCK[k];
    out += `<path d="M${fx(p[0])} ${fx(p[1])}L${fx(next[0])} ${fx(next[1])}L${fx(mid[0])} ${fx(mid[1])}Z" style="fill:${c};stroke:${c};stroke-width:.6;stroke-linejoin:round"/>`;
  });
  return out;
}

/**
 * The edge of the cave's near rock, in faces: `edge` is a line of points along
 * it, and the rock goes back from there by (wx, wy) px, darker and darker, in
 * `rows` rows of faces.
 */
function rockEdge(r, edge, [wx, wy], rows) {
  const lots = ROCK.map(() => '');
  const size = Math.hypot(wx, wy) / rows;
  const grid = edge.map(([x, y], i) =>
    Array.from({ length: rows + 1 }, (_, k) => {
      const loose = k ? size * 0.3 : 0; // (the edge itself stays where it is)
      const end = i === 0 || i === edge.length - 1 ? 0 : 1;
      return [
        x + (wx * k) / rows + between(r, -loose, loose) * end,
        y + (wy * k) / rows + between(r, -loose, loose) * end,
      ];
    })
  );
  /** One face, `tone` from 0 (darkest) to 5. */
  const face = (pts, tone) =>
    (lots[Math.max(0, Math.min(5, Math.round(tone)))] +=
      `M${pts.map((p) => p.map(fx).join(' ')).join('L')}Z`);
  for (let i = 0; i + 1 < grid.length; i++)
    for (let k = 0; k < rows; k++) {
      const [a, b, c, d] = [grid[i][k], grid[i + 1][k], grid[i + 1][k + 1], grid[i][k + 1]];
      const tone = 3.9 - (k * 3.6) / rows;
      const flip = r() < 0.5;
      face(flip ? [a, b, c] : [a, b, d], tone + between(r, -0.8, 1.1));
      face(flip ? [a, c, d] : [b, c, d], tone + between(r, -1.7, 0.2));
    }
  return lots
    .map((d, i) =>
      d
        ? `<path d="${d}" style="fill:${ROCK[i]};stroke:${ROCK[i]};stroke-width:.8;stroke-linejoin:round"/>`
        : ''
    )
    .join('');
}

/** Stone built up drop by drop: hanging from (x, y) `h` long, or standing there (h below 0), w to each side. Returns path data: [the whole of it, its lit side, rings round it]. */
function dripstone(r, x, y, w, h) {
  const tip = x + w * between(r, -0.12, 0.12);
  const [a, b] = [between(r, 0.24, 0.36), between(r, 0.24, 0.36)];
  const body = `M${fx(x - w)} ${fx(y)}C${fx(x - w * a)} ${fx(y + h * 0.16)} ${fx(tip - w * 0.2)} ${fx(y + h * 0.6)} ${fx(tip)} ${fx(y + h)}C${fx(tip + w * 0.2)} ${fx(y + h * 0.6)} ${fx(x + w * b)} ${fx(y + h * 0.16)} ${fx(x + w)} ${fx(y)}Z`;
  const side = `M${fx(x + w * 0.3)} ${fx(y)}C${fx(x + w * 0.06)} ${fx(y + h * 0.2)} ${fx(tip)} ${fx(y + h * 0.6)} ${fx(tip)} ${fx(y + h)}C${fx(tip + w * 0.2)} ${fx(y + h * 0.6)} ${fx(x + w * b)} ${fx(y + h * 0.16)} ${fx(x + w)} ${fx(y)}Z`;
  let bands = '';
  // (how far down each is, and how wide the stone is there)
  for (const [t, f] of [
    [0.143, 0.58],
    [0.257, 0.42],
    [0.41, 0.28],
    [0.58, 0.17],
  ])
    bands += `M${fx(x - w * f)} ${fx(y + h * t)}q${fx(w * f)} ${fx(w * 0.18 * Math.sign(h))} ${fx(w * f * 2)} 0`;
  return [body, side, bands];
}

/** Several dripstones as an SVG, in three colours: the stone, its lit side, and the rings. */
const dripstones = (list, [stone, side, rings]) => {
  /**
   * One of those three (k: 0 the stone, 1 its lit side, 2 the rings), of all the dripstones
   * together, as one path.
   */
  const all = (k) => list.map((d) => d[k]).join('');
  return `<path d="${all(0)}" style="fill:${stone}"/><path d="${all(1)}" style="fill:${side}"/><path d="${all(2)}" style="fill:none;stroke:${rings};stroke-width:1"/>`;
};

/** An axolotl swimming left, 96 x 40. */
const AXOLOTL =
  // the fin along its back and tail, and its far legs
  '<path d="M36 12C48 6 62 5 76 9C84 11 90 15 96 21C88 25 78 27 66 26C54 24 44 19 36 12Z" style="fill:#ffd9e6;fill-opacity:.6"/><path d="M38 25L32 34L36 35L43 27ZM56 25L53 33L57 34L61 26Z" style="fill:#d97a9f"/>' +
  // its body, tapering off to its tail, and its near legs
  '<path d="M14 17C22 9 38 9 52 12C66 15 80 18 93 21C80 23 68 26 56 27C40 29 24 30 14 26Z" style="fill:#ffb3cb"/><path d="M16 26C28 28 42 26 56 23C70 21 82 20 93 21C80 23 68 26 56 27C40 29 24 31 16 26Z" style="fill:#f28fb2"/><path d="M29 27L21 36L25 38L35 29ZM49 27L45 36L49 38L55 28Z" style="fill:#ffa6c2"/>' +
  // its gills: three feathers on each side
  '<path d="M22 12C24 5 29 1 35-1M25 14C31 8 37 6 43 6M25 21C32 20 38 21 43 24" style="fill:none;stroke:#ff6f9f;stroke-width:3;stroke-linecap:round"/><path d="M26 6L24 2M29 3L28-1M32 1L33 5M31 9L30 5M35 7L35 3M38 6L39 10M32 20L33 16M36 21L37 25M39 22L41 18" style="stroke:#ff9abb;stroke-width:1.300;stroke-linecap:round"/>' +
  // its head: a wide smile
  '<path d="M2 19C2 11 9 7 17 8C25 9 29 14 28 20C27 27 20 31 13 30C6 29 2 25 2 19Z" style="fill:#ffc4d7"/><circle cx="9" cy="15.500" r="1.800" style="fill:#3a1f33"/><circle cx="19" cy="14.500" r="1.800" style="fill:#3a1f33"/><circle cx="9.500" cy="15" r=".6" style="fill:#fff"/><circle cx="19.500" cy="14" r=".6" style="fill:#fff"/><path d="M5.500 21C9 25 18 25 22.500 20" style="fill:none;stroke:#c4577f;stroke-width:1.200;stroke-linecap:round"/><ellipse cx="6.500" cy="19.500" rx="1.800" ry="1.100" style="fill:#ff8fb0;fill-opacity:.7"/><ellipse cx="22" cy="18" rx="1.800" ry="1.100" style="fill:#ff8fb0;fill-opacity:.7"/>';

/** A bat asleep, hanging from (0, 0), 26 x 49, wrapped in its wings. */
const SLEEPING_BAT =
  '<path d="M-3.500 0V5M3.500 0V5" style="stroke:#3a3468;stroke-width:2.200;stroke-linecap:round"/>' +
  // its ears, its head, and its sleepy face
  '<path d="M-6.500 39L-10.500 49L-1.500 44.500ZM6.500 39L10.500 49L1.500 44.500Z" style="fill:#4a4282"/><path d="M-6 41L-9 47L-3.500 44.500ZM6 41L9 47L3.500 44.500Z" style="fill:#a08fd6"/>' +
  '<path d="M-7.500 32C-8.500 38-6.500 43-3.500 44.500C-1 45.700 1 45.700 3.500 44.500C6.500 43 8.500 38 7.500 32C4 29-4 29-7.500 32Z" style="fill:#6a5fae"/><path d="M-5 38.500q1.500-1.600 3 0M2 38.500q1.500-1.600 3 0" style="fill:none;stroke:#1a1638;stroke-width:1.100;stroke-linecap:round"/><ellipse cy="41.200" rx="1.300" ry="1" style="fill:#1a1638"/>' +
  // its wings, folded round it like an umbrella
  '<path d="M2 3C10 3 14 13 12.500 23C11.500 30 7 34 2 35.500H-2C-7 34-11.500 30-12.500 23C-14 13-10 3-2 3Z" style="fill:#352f62"/><path d="M-1 3C-10 3-14 13-12.500 23C-11.500 30-6 35.500 1 35.500C-3 26-3 12 2 3Z" style="fill:#4a4282"/><path d="M-2 4C-8 10-10.500 18-9.500 28M0 4C-5 12-6.500 23-4.500 33.500M4 4.500C8 11 10 19 9 29" style="fill:none;stroke:#7d72c0;stroke-width:.9;stroke-linecap:round"/>';

/**
 * The threads glow-worms hang from the roof to catch their dinner, across `w` px from x: [threads, lights]
 * as path data. `roofAt(x)`: how far down the rock comes there, which is where they sit.
 */
function glowWorms(r, x, w, roofAt, long, M) {
  let threads = '';
  let lights = '';
  for (let i = Math.round((w / M) * 34); i > 0; i--) {
    const tx = x + r() * w;
    const ty = roofAt(tx) - M * between(r, 0, 0.018);
    const len = long * between(r, 0.25, 1);
    threads += `M${fx(tx)} ${fx(ty)}v${fx(len)}`;
    lights += oval(tx, ty, M * 0.0035, M * 0.0035);
    for (let k = 1; k < 4; k++) if (r() < 0.6) threads += `M${fx(tx)} ${fx(ty + (len * k) / 4)}h.01`;
  }
  return [threads, lights];
}

/** Where each cluster of crystals grows in a cave W x H: { x, y, n: how many great ones, h: how long, gem, turn: which way up }, with `floor` where the floor begins and `roof` how far down the roof comes. */
function gemPlaces(W, H, M, wide, floor, roof) {
  const part = wide ? 1 : Math.min(1, H / (M * 1.4)); // (smaller where they'd reach each other: in a square window)
  return wide
    ? [
        { x: W * 0.15, y: floor + M * 0.07, n: 7, h: M * 0.46, gem: 'amethyst', turn: 7 },
        { x: M * 0.03, y: H * 0.36, n: 4, h: M * 0.24, gem: 'aqua', turn: 104 },
        { x: W * 0.31, y: roof + M * 0.02, n: 5, h: M * 0.27, gem: 'rose', turn: 182 },
        { x: W * 0.74, y: roof + M * 0.015, n: 5, h: M * 0.27, gem: 'amethyst', turn: 176 },
        { x: W - M * 0.02, y: H * 0.38, n: 4, h: M * 0.24, gem: 'citrine', turn: -100 },
        { x: W * 0.85, y: floor + M * 0.08, n: 7, h: M * 0.43, gem: 'aqua', turn: -7 },
        { x: W * 0.64, y: floor + M * 0.035, n: 4, h: M * 0.17, gem: 'citrine', turn: 6 },
        { x: W * 0.31, y: floor + M * 0.04, n: 4, h: M * 0.19, gem: 'rose', turn: -8 },
      ]
    : [
        { x: W * 0.14, y: floor + M * 0.07, n: 7, h: M * 0.47 * part, gem: 'amethyst', turn: 9 },
        { x: M * 0.035, y: H * (0.45 - 0.12 * (1 - part)), n: 4, h: M * 0.25 * part, gem: 'aqua', turn: 84 },
        { x: W * 0.24, y: roof + M * 0.02, n: 5, h: M * 0.29 * part, gem: 'rose', turn: 182 },
        { x: W * 0.8, y: roof + M * 0.02, n: 5, h: M * 0.27 * part, gem: 'amethyst', turn: 175 },
        {
          x: W - M * 0.03,
          y: H * (0.355 + 0.25 * (1 - part)),
          n: 4,
          h: M * 0.23 * part,
          gem: 'rose',
          turn: -84,
        },
        { x: W * 0.88, y: floor + M * 0.08, n: 6, h: M * 0.42 * part, gem: 'aqua', turn: -10 },
        { x: W * 0.57, y: floor + M * 0.03, n: 3, h: M * 0.15 * part, gem: 'citrine', turn: 4 },
      ];
}

/**
 * Crystal Cave: a cavern where great crystals grow from the floor, the walls
 * and the roof, light passing through them: daylight coming down a hole in
 * the roof, glow-worms, bats asleep, and a still pool with an axolotl in it and
 * water dripping into it.
 */
function crystalCave(r) {
  const { W, H, M, wide } = view();
  const floor = H - Math.max(M * 0.22, H * 0.17); // where the cave's floor begins
  const roof = Math.max(M * 0.09, H * 0.065); // how far down the roof's rock comes
  const hole = [W * (wide ? 0.52 : 0.52), M * 0.1]; // the hole in the roof: its middle, and how wide
  const pool = {
    x: W * (wide ? 0.5 : 0.52),
    y: floor + (H - floor) * 0.56,
    rx: Math.min(W * 0.36, M * 0.56),
    ry: (H - floor) * 0.25,
  };
  const clusters = gemPlaces(W, H, M, wide, floor, roof);
  layout.pool = pool;
  layout.gems = clusters.map((c) => {
    // (its middle, a little way out along the way it points)
    const a = ((c.turn - 90) * Math.PI) / 180;
    return { x: c.x + Math.cos(a) * c.h * 0.5, y: c.y + Math.sin(a) * c.h * 0.5, h: c.h, gem: c.gem };
  });

  // ---- the back of the cave: far walls, pillars and dripstone, paler with distance ----
  let back = `<defs>${cavePaint()}</defs>`;
  let overhead = []; // (the points along the nearer wall's roof)
  for (const [shade, side, ring, up, down, wide1] of [
    ['#22306a', '#2b3b7c', '#1c2859', 0.3, 0.34, 0.03],
    ['#182250', '#202c62', '#131b42', 0.2, 0.2, 0.042],
  ]) {
    const [top, base] = [[], []];
    const n = Math.max(6, Math.round(W / (M * 0.17)));
    const list = [];
    for (let i = 0; i <= n; i++) {
      const x = (W * i) / n + between(r, -0.03, 0.03) * W;
      const out = Math.abs(i / n - 0.5) * 2; // (0 in the middle, 1 at the sides, where the walls come further in)
      top.push([x, roof + M * (between(r, 0.02, 0.08) + up * 0.6 * out ** 2)]);
      base.push([x, floor - M * (between(r, 0.02, 0.07) + down * 0.7 * out ** 2)]);
      if (r() < 0.75)
        list.push(
          dripstone(r, x, top[i][1] - M * 0.02, M * wide1 * between(r, 0.7, 1.3), M * up * between(r, 0.4, 1))
        );
      if (r() < 0.6)
        list.push(
          dripstone(
            r,
            x + M * between(r, -0.05, 0.05),
            base[i][1] + M * 0.02,
            M * wide1 * between(r, 0.8, 1.4),
            -M * down * between(r, 0.3, 0.7)
          )
        );
    }
    overhead = top;
    // (a pillar here and there, where one from above has met one from below)
    for (const f of shade === '#22306a' ? [0.37, 0.7] : [0.18, 0.84]) {
      const [x, q] = [W * f, M * wide1 * 1.5];
      const waist = H * between(r, 0.42, 0.55);
      list.push(
        dripstone(r, x, roof, q, (waist - roof) * 1.25),
        dripstone(r, x + q * 0.1, floor + M * 0.02, q * 1.15, (waist - floor) * 1.25)
      );
    }
    back +=
      `<path d="${lumps([[-M * 0.1, -4], ...top.map((p) => p), [W + M * 0.1, -4]])}Z${lumps([[-M * 0.1, H], ...base, [W + M * 0.1, H]])}Z" style="fill:${shade}"/>` +
      dripstones(list, [shade, side, ring]);
  }
  // glow-worms, thickest away from the daylight
  /** How far down the roof's rock comes at x. */
  const roofAt = (x) => {
    const i = Math.max(
      1,
      overhead.findIndex((p) => p[0] >= x)
    );
    const [[x0, y0], [x1, y1]] = [overhead[i - 1], overhead[i]];
    return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  };
  const worms = [
    glowWorms(r, W * 0.04, W * 0.38, roofAt, M * 0.13, M),
    glowWorms(r, W * 0.64, W * 0.32, roofAt, M * 0.13, M),
  ];
  back += `<path d="${worms.map((w) => w[0]).join('')}" style="stroke:#8fe3ff;stroke-opacity:.3;stroke-width:${fx(Math.max(0.6, M * 0.0018))};stroke-linecap:round"/>`;

  // ---- the floor, and the pool lying in it ----
  let ground = '';
  const shore = [];
  for (let i = 0; i < 15; i++) {
    const a = (i / 14) * Math.PI * 2;
    const q = i % 14 ? between(r, 0.94, 1.05) : 1;
    shore.push([pool.x + Math.cos(a) * pool.rx * q, pool.y + Math.sin(a) * pool.ry * q]);
  }
  const water = `${lumps([...shore.slice(-2, -1), ...shore, shore[1]])}Z`;
  {
    const pts = [];
    const n = Math.max(7, Math.round(W / (M * 0.13)));
    for (let i = 0; i <= n; i++)
      pts.push([(W * 1.04 * i) / n - W * 0.02, floor + M * between(r, -0.015, 0.025)]);
    ground += `<path d="M${pts.map((p) => p.map(fx).join(' ')).join('L')}V${fx(H + 4)}H${fx(-W * 0.02)}Z" style="fill:${ROCK[1]}"/>${rockEdge(r, pts, [0, H - floor + M * 0.05], 4)}`;
    // the water, and the two great clusters upside down in it
    const mirrored = clusters
      .map((c, i) => [c, i])
      .filter(([c]) => Math.abs(c.turn) < 20)
      .map(
        ([c, i]) =>
          `<g transform="translate(${fx(c.x)} ${fx(pool.y - pool.ry * 0.92)}) scale(1 -.62) rotate(${c.turn})">${crystals(gemNumbers(i), c.n, c.h, c.gem)}</g>`
      )
      .join('');
    let ripples = '';
    for (let i = 0; i < 24; i++) {
      const t = between(r, -0.86, 0.86);
      const len = M * between(r, 0.03, 0.1);
      const [x, y] = [
        pool.x + t * pool.rx - len / 2,
        pool.y + between(r, -0.8, 0.8) * pool.ry * Math.sqrt(1 - t * t),
      ];
      ripples += `M${fx(x)} ${fx(y)}q${fx(len / 2)} ${fx(-M * 0.0035)} ${fx(len)} 0q${fx(-len / 2)} ${fx(M * 0.0035)} ${fx(-len)} 0Z`;
    }
    ground +=
      `<clipPath id="be-shore"><path d="${water}"/></clipPath><path d="${water}" style="fill:#050815;stroke:#050815;stroke-width:${fx(M * 0.03)};stroke-linejoin:round"/><path d="${water}" style="fill:url(#be-pool)"/>` +
      `<g clip-path="url(#be-shore)"><g style="opacity:.42">${mirrored}</g><ellipse cx="${fx(pool.x)}" cy="${fx(pool.y)}" rx="${fx(pool.rx * 0.5)}" ry="${fx(pool.ry * 0.7)}" style="fill:#bfe6ff;fill-opacity:.13"/></g>` +
      `<path d="${ripples}" style="fill:#c6ecff;fill-opacity:.4"/><path d="${water}" style="fill:none;stroke:#7fc4e8;stroke-opacity:.5;stroke-width:${fx(M * 0.003)}"/>`;
  }
  // the clusters themselves, plain (light passes through them in pictures of their own, below)
  for (const [i, c] of clusters.entries())
    ground += `<g transform="translate(${fx(c.x)} ${fx(c.y)}) rotate(${c.turn})">${crystals(gemNumbers(i), c.n, c.h, c.gem)}</g>`;

  // ---- the near rock: roof, walls, what the clusters grow out of, and stones along the front ----
  let front = '';
  {
    /** A line of points from [x, y] to [x, y], `n` steps of it, each up to `loose` px off to the side. */
    const ragged = ([x0, y0], [x1, y1], n, loose) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const off = between(r, -loose, loose);
        const len = Math.hypot(x1 - x0, y1 - y0);
        return [
          x0 + ((x1 - x0) * i) / n - ((y1 - y0) / len) * off,
          y0 + ((y1 - y0) * i) / n + ((x1 - x0) / len) * off,
        ];
      });
    const step = M * 0.075;
    const wall = M * 0.045; // how far in the walls come
    const [hx, hw] = hole;
    // (the roof in two parts, one either side of the hole)
    front +=
      rockEdge(
        r,
        ragged(
          [-M * 0.02, roof * 1.25],
          [hx - hw * 0.62, roof * 0.86],
          Math.round((hx + M * 0.02) / step),
          M * 0.022
        ),
        [0, -roof * 1.5],
        3
      ) +
      rockEdge(
        r,
        ragged(
          [hx + hw * 0.62, roof * 0.86],
          [W + M * 0.02, roof * 1.25],
          Math.round((W - hx) / step),
          M * 0.022
        ),
        [0, -roof * 1.5],
        3
      ) +
      rockEdge(
        r,
        ragged(
          [wall, roof * 0.7],
          [wall * 1.3, floor + M * 0.1],
          Math.round((floor - roof) / step),
          M * 0.022
        ),
        [-wall * 2, 0],
        2
      ) +
      rockEdge(
        r,
        ragged(
          [W - wall, roof * 0.7],
          [W - wall * 1.3, floor + M * 0.1],
          Math.round((floor - roof) / step),
          M * 0.022
        ),
        [wall * 2, 0],
        2
      );
    // dripstone hanging from the near roof
    const hang = [];
    for (let x = M * 0.08; x < W - M * 0.05; x += M * between(r, 0.06, 0.13)) {
      if (
        Math.abs(x - hx) < hw * 0.95 ||
        clusters.some((c) => c.y < H * 0.2 && Math.abs(c.x - x) < c.h * 0.5)
      )
        continue;
      hang.push(dripstone(r, x, roof * 0.9, M * between(r, 0.016, 0.034), M * between(r, 0.05, 0.17)));
    }
    front += dripstones(hang, [ROCK[2], ROCK[4], ROCK[1]]);
    // what each cluster grows out of: boulders round its foot, in its light
    for (const c of clusters) {
      let stones = '';
      for (const [f, q] of [
        [-0.42, 0.13],
        [0.44, 0.12],
        [-0.2, 0.17],
        [0.22, 0.16],
        [0.01, 0.15],
      ])
        stones += boulder(
          r,
          c.h * (f + between(r, -0.03, 0.03)),
          c.h * (0.1 + q * 0.35),
          c.h * q * between(r, 0.95, 1.2),
          c.h * q * 0.72,
          c.gem
        );
      front += `<g transform="translate(${fx(c.x)} ${fx(c.y)}) rotate(${c.turn})">${stones}<ellipse cy="${fx(c.h * 0.08)}" rx="${fx(c.h * 0.62)}" ry="${fx(c.h * 0.2)}" style="fill:url(#be-light-${c.gem});fill-opacity:.5"/></g>`;
    }
    // stones round the near side of the pool, and along the bottom
    for (let i = 0; i <= 8; i++) {
      const a = Math.PI * (0.02 + 0.12 * i);
      const s = M * between(r, 0.018, 0.034);
      front += boulder(
        r,
        pool.x + Math.cos(a) * pool.rx * 1.05,
        pool.y + Math.sin(a) * pool.ry * 1.12,
        s,
        s * 0.6
      );
    }
    const stand = [];
    for (let x = M * 0.02; x < W; x += M * between(r, 0.05, 0.11))
      stand.push(
        dripstone(
          r,
          x,
          H + M * 0.01,
          M * between(r, 0.02, 0.036),
          -M * (Math.abs(x - pool.x) < pool.rx * 0.8 ? between(r, 0.03, 0.05) : between(r, 0.05, 0.13))
        )
      );
    front += dripstones(stand, [ROCK[0], ROCK[2], ROCK[1]]);
    // bats asleep under the roof
    for (const [x, k] of wide
      ? [
          [0.42, 1],
          [0.446, 0.8],
          [0.61, 0.9],
        ]
      : [
          [0.4, 0.9],
          [0.63, 1],
        ])
      front += put(SLEEPING_BAT, W * x, roof * 0.98, M * 0.0014 * k);
  }

  // ---- now the layers, back to front ----
  let h = el('bg-glow', {
    background: `radial-gradient(ellipse 70% 55% at 50% 48%, #35479a, #1f2b66 45%, #0f1632 85%)`,
  });
  h += screen(back);
  // the glow-worms' lights, coming and going
  h += band(
    'be-worms',
    {},
    `<path d="${worms.map((w) => w[1]).join('')}" style="fill:#c9f6ff"/>`,
    roof - M * 0.01,
    roof + M * 0.22
  );
  // daylight coming down the hole in the roof
  {
    const [x, w] = hole;
    /** One of the sheets of light the shaft is made of, `f` times as wide as the hole. */
    const sheet = (f, o) =>
      `<path d="M${fx(x - w * 0.42 * f)} 0H${fx(x + w * 0.42 * f)}L${fx(x + w * (0.7 + 1.2 * f))} ${fx(H * 0.86)}H${fx(x - w * (1.5 * f - 0.5))}Z" style="fill:url(#be-shaft);fill-opacity:${o}"/>`;
    const [left, across] = [x - w * 1.25, w * 3.35]; // (all the room they take)
    h += sprite(
      'be-day',
      left,
      0,
      across,
      H * 0.86,
      `${fx(left)} 0 ${fx(across)} ${fx(H * 0.86)}`,
      `<defs>${lin('be-shaft', [
        [0, '#dff1ff', 0.6],
        [0.35, '#b9dcff', 0.26],
        [1, '#a9d0ff', 0],
      ])}</defs><path d="M${fx(x - w * 0.4)} 0H${fx(x + w * 0.4)}L${fx(x + w * 0.72)} ${fx(roof * 1.5)}H${fx(x - w * 0.72)}Z" style="fill:url(#be-daylight)"/>${sheet(1.15, 0.3)}${sheet(0.85, 0.35)}${sheet(0.5, 0.4)}`
    );
  }
  // each cluster's glow on the rock behind it, breathing
  for (const g of layout.gems) {
    const s = g.h * 1.7;
    const { rgb } = GEMS[g.gem];
    h += el('be-aura', {
      left: `${fx(g.x - s / 2)}px`,
      top: `${fx(g.y - s / 2)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      background: `radial-gradient(closest-side, rgba(${rgb}, .5), rgba(${rgb}, .14) 55%, transparent)`,
      '--d': `${fx(between(r, 4, 7))}s`,
      '--delay': `${fx(-r() * 7)}s`,
    });
  }
  h += screen(ground);
  // the same clusters with light in them, coming and going over the plain ones
  clusters.forEach((c, i) => {
    const [x, y, w, tall] = clusterBox(c);
    h += sprite(
      'be-shine',
      c.x + x,
      c.y + y,
      w,
      tall,
      `${fx(x)} ${fx(y)} ${fx(w)} ${fx(tall)}`,
      `<g transform="rotate(${c.turn})">${crystals(gemNumbers(i), c.n, c.h, c.gem, true)}</g>`,
      { '--d': `${fx(between(r, 3.5, 6))}s`, '--delay': `${fx(-r() * 6)}s` }
    );
  });
  // the axolotl, going up and down its pool
  {
    const w = M * 0.12;
    const far = Math.min(pool.rx * (wide ? 1.1 : 0.72), M * 0.6); // (clear of the rocks at the pool's ends)
    h += el(
      'be-paddle',
      {
        left: `${fx(pool.x + far / 2 - w / 2)}px`,
        top: `${fx(pool.y - w * 0.16)}px`,
        width: `${fx(w)}px`,
        height: `${fx((w * 40) / 96)}px`,
        '--far': `${fx(-far)}px`,
        '--d': '46s',
        '--delay': '-9s',
      },
      `<svg viewBox="0 0 96 40">${AXOLOTL}</svg>`
    );
  }
  h += screen(front);
  // glints at the crystals' points
  layout.gems.forEach((g, i) => {
    for (let k = 0; k < (i === 0 || i === 5 ? 2 : 1); k++) {
      const s = M * between(r, 0.035, 0.06);
      h += sprite(
        'be-glint',
        g.x + between(r, -0.4, 0.4) * g.h - s / 2,
        g.y + between(r, -0.4, 0.4) * g.h - s / 2,
        s,
        s,
        '-10 -10 20 20',
        GLINT,
        timing(r, 2.6, 5)
      );
    }
  });
  // water dripping from the roof into the pool, and the ring each drop leaves
  for (const f of [-0.34, 0.3]) {
    const x = pool.x + pool.rx * f;
    const [d, delay] = [between(r, 3.4, 5.2), -r() * 5];
    const rw = pool.rx * 0.5;
    h +=
      el('be-drop', {
        left: `${fx(x)}px`,
        top: `${fx(roof)}px`,
        '--fall': `${fx(pool.y - roof)}px`,
        '--d': `${fx(d)}s`,
        '--delay': `${fx(delay)}s`,
      }) +
      el('be-ripple', {
        left: `${fx(x - rw / 2)}px`,
        top: `${fx(pool.y - rw * 0.13)}px`,
        width: `${fx(rw)}px`,
        height: `${fx(rw * 0.26)}px`,
        '--d': `${fx(d)}s`,
        '--delay': `${fx(delay)}s`,
      });
  }
  // dust in the daylight
  for (let i = 0; i < 6; i++) {
    const s = M * between(r, 0.0045, 0.008);
    const y = between(r, 0.14, 0.7);
    h += el('bg-twinkle', {
      left: `${fx(hole[0] + hole[1] * between(r, -0.6, 0.9) * (0.5 + y))}px`,
      top: `${fx(H * y)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      'border-radius': '50%',
      background: '#e6f2ff',
      ...timing(r, 3, 6),
    });
  }
  return h;
}

/** Random numbers of its own for cluster `i`, always the same ones: it is drawn three times (plain, lit, and in the water), and they have to match. */
const gemNumbers = (i) => seeded(1000 + i * 77);

/**
 * Win: light leaps from crystal to crystal, all the way round the cave, each
 * cluster flashing as it's reached; then they all blaze together, throwing off
 * sparks, and the pool rings with it.
 */
function crystalCaveWin(r, W, H) {
  const M = Math.min(W, H);
  const gems = layout.gems || [];
  // (round the cave from where the first one grows)
  const round = gems
    .map((g) => ({ ...g, a: Math.atan2(g.y - H * 0.5, g.x - W * 0.5) }))
    .sort((p, q) => p.a - q.a);
  const HOP = 0.23; // (seconds from one to the next)
  let h = '';
  round.forEach(({ x, y, h: gh, gem }, i) => {
    const { rgb } = GEMS[gem];
    const t = 0.1 + i * HOP;
    // (the big ones' light is held in: large see-through pieces cost a phone the most)
    const s = Math.min(gh * 1.9, M * 0.72);
    h += el('be-flare', {
      left: `${fx(x - s / 2)}px`,
      top: `${fx(y - s / 2)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      background: `radial-gradient(closest-side, rgba(255, 255, 255, .75), rgba(${rgb}, .55) 26%, rgba(${rgb}, .14) 60%, transparent)`,
      '--t': `${fx(t)}s`,
    });
    // the ray to the next one (and from the last back to the first)
    const next = round[(i + 1) % round.length];
    const thick = M * 0.045;
    h += el('be-ray', {
      left: `${fx(x)}px`,
      top: `${fx(y - thick / 2)}px`,
      width: `${fx(Math.hypot(next.x - x, next.y - y))}px`,
      height: `${fx(thick)}px`,
      background: `linear-gradient(transparent, rgba(${rgb}, .4) 32%, #fff 47%, #fff 53%, rgba(${rgb}, .4) 68%, transparent)`,
      '--a': deg((Math.atan2(next.y - y, next.x - x) * 180) / Math.PI),
      '--t': `${fx(t + 0.06)}s`,
    });
    // and at the end they all blaze at once, and throw off sparks
    const last = 0.1 + round.length * HOP;
    const blaze = Math.min(gh * 1.9, M * 0.52);
    h += el('be-flare', {
      left: `${fx(x - blaze / 2)}px`,
      top: `${fx(y - blaze / 2)}px`,
      width: `${fx(blaze)}px`,
      height: `${fx(blaze)}px`,
      background: `radial-gradient(closest-side, rgba(255, 255, 255, .5), rgba(${rgb}, .5) 24%, rgba(${rgb}, .15) 60%, transparent)`,
      '--t': `${fx(last)}s`,
    });
    const bits = [];
    for (let k = 0; k < 9; k++) {
      const a = r() * Math.PI * 2;
      const d = Math.min(gh, M * 0.36) * between(r, 0.35, 1.05);
      bits.push([Math.cos(a) * d, Math.sin(a) * d, M * between(r, 0.012, 0.026), dot('#fff', rgb)]);
    }
    h += cluster('be-shower', x, y, bits, {
      '--turn': deg(between(r, -40, 40)),
      '--d': `${fx(between(r, 1.5, 1.9))}s`,
      '--t': `${fx(last + 0.05 + r() * 0.12)}s`,
    });
  });
  const p = layout.pool;
  if (p)
    for (let k = 0; k < 3; k++)
      h += el('be-ripple be-once', {
        left: `${fx(p.x - p.rx * 0.8)}px`,
        top: `${fx(p.y - p.ry * 0.8)}px`,
        width: `${fx(p.rx * 1.6)}px`,
        height: `${fx(p.ry * 1.6)}px`,
        '--t': `${fx(0.6 + k * 0.7)}s`,
      });
  return h;
}

export const EARTH_DESIGNS = { picnic, volcano, 'crystal-cave': crystalCave };

export const EARTH_WINS = {
  // fruit, sandwiches and lemon slices tossed up and tumbling, petals after them
  picnic: { speed: 5, draw: picnicWin },
  // it erupts: a fountain of lava, lightning in the ash, lumps of lava splashing into the sea
  volcano: { speed: 3, into: ['.be-behind', '.be-inside'], draw: volcanoWin },
  // every cluster flashes and throws beams of its colour across the cave, sparks shower
  'crystal-cave': { speed: 3, draw: crystalCaveWin },
};

// (any numbers, fixed for good: they decide where everything is drawn)
export const EARTH_SEEDS = { picnic: 86, volcano: 87, 'crystal-cave': 88 };
