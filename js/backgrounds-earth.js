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

import { fx, el, between, deg, pick, screen, put, sprite, cluster, dot, mix, lumps } from './bg-kit.js';
import { BUTTERFLIES, flit } from './backgrounds-wild.js';

// Where things the win effects start from were drawn (set by the designs:
// a win only plays over its own theme's background, so the design ran first).
const layout = {};

// ======================================================================
// Picnic
// ======================================================================
// Everything here is seen from straight above, and drawn in its own units
// about (0, 0); `s` is its size.

/** A number to three places, for things drawn a unit across. */
const fx2 = (n) => +n.toFixed(3);

/** A plate, s across. */
const plate = (s) =>
  `<circle r="${fx(s / 2)}" style="fill:#e7ddd0"/><circle r="${fx(s * 0.47)}" style="fill:#fffdf9"/><circle r="${fx(s * 0.33)}" style="fill:none;stroke:#efe6da;stroke-width:${fx(Math.max(0.8, s * 0.02))}"/>`;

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
            `<path d="M${x} ${fx2(y - 0.03)}c.02.018.02.045 0 .055-.02-.01-.02-.037 0-.055Z" style="fill:#ffe08a"/>`
        )
        .join('') +
      '<path d="M0-.24C-.1-.17-.25-.18-.36-.27-.26-.35-.15-.38-.06-.35-.11-.42-.11-.49-.07-.53-.02-.49.02-.43.03-.37.12-.41.25-.38.35-.29.24-.18.1-.17 0-.24Z" style="fill:#4c9a3e"/>',
    0,
    0,
    s
  );

/** A daisy, s across. */
const daisy = (s) => {
  let p = '';
  for (let i = 0; i < 10; i++)
    p += `<ellipse transform="rotate(${i * 36})" cy="${fx(-s * 0.3)}" rx="${fx(s * 0.09)}" ry="${fx(s * 0.2)}"/>`;
  return `<g style="fill:#fff">${p}</g><circle r="${fx(s * 0.14)}" style="fill:#f6c33a"/>`;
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

/** A bowl of cherries and strawberries. */
function fruitBowl(u) {
  let fruit = '';
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const d = i === 6 ? 0 : u * 0.2;
    fruit += `<g transform="translate(${fx(Math.cos(a) * d)} ${fx(Math.sin(a) * d)}) rotate(${fx(i * 57)})">${i % 2 ? strawberry(u * 0.2) : cherries(u * 0.24)}</g>`;
  }
  return `<circle r="${fx(u * 0.44)}" style="fill:#5f9fd6"/><circle r="${fx(u * 0.37)}" style="fill:#f3f8fc"/>${fruit}`;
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
    g += `<g transform="translate(${fx2(0.12 + i * 0.12)} ${fx2(0.19 - i * 0.012)}) rotate(${-12 + i * 13})"><rect x="-.08" y="-.08" width=".16" height=".16" rx=".018" style="fill:#f0d9a8;stroke:#cfae70;stroke-width:.01"/><path d="${holes}" style="stroke:#c29a5a;stroke-width:.016;stroke-linecap:round"/></g>`;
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
    g += `<circle cx="${x}" cy="${y}" r=".054" style="fill:#7d4fa8;stroke:#5a3580;stroke-width:.008"/><circle cx="${fx2(x - 0.018)}" cy="${fx2(y - 0.02)}" r=".014" style="fill:#fff;fill-opacity:.5"/>`;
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

/** A gingham blanket, bw x bh px, its middle at (0, 0): its shadow on the grass, the cloth, the check and a stitched hem. M sets how big the checks are. */
function gingham(bw, bh, M) {
  const cell = M * 0.075;
  return (
    `<defs><pattern id="be-gingham" width="${fx(cell * 2)}" height="${fx(cell * 2)}" patternUnits="userSpaceOnUse">` +
    `<rect width="${fx(cell)}" height="${fx(cell * 2)}" style="fill:#e8505b;fill-opacity:.17"/><rect width="${fx(cell * 2)}" height="${fx(cell)}" style="fill:#e8505b;fill-opacity:.17"/></pattern></defs>` +
    `<rect x="${fx(-bw / 2 + M * 0.012)}" y="${fx(-bh / 2 + M * 0.016)}" width="${fx(bw)}" height="${fx(bh)}" rx="${fx(M * 0.012)}" style="fill:#5d8f4a;fill-opacity:.3"/>` +
    `<rect x="${fx(-bw / 2)}" y="${fx(-bh / 2)}" width="${fx(bw)}" height="${fx(bh)}" rx="${fx(M * 0.01)}" style="fill:#fffaf3"/>` +
    `<rect x="${fx(-bw / 2)}" y="${fx(-bh / 2)}" width="${fx(bw)}" height="${fx(bh)}" rx="${fx(M * 0.01)}" style="fill:url(#be-gingham)"/>` +
    `<rect x="${fx(-bw / 2 + M * 0.014)}" y="${fx(-bh / 2 + M * 0.014)}" width="${fx(bw - M * 0.028)}" height="${fx(bh - M * 0.028)}" rx="${fx(M * 0.006)}" style="fill:none;stroke:#e8505b;stroke-opacity:.45;stroke-width:1.2;stroke-dasharray:${fx(M * 0.012)} ${fx(M * 0.01)}"/>`
  );
}

/** Blades of grass, n of them, over a W x H px box. M sets how long they are. */
function grassBlades(r, W, H, M, n) {
  let blades = '';
  for (let i = 0; i < n; i++) {
    const x = r() * W;
    const y = r() * H;
    const s = M * between(r, 0.012, 0.026);
    const a = between(r, -0.6, 0.6);
    blades += `M${fx(x)} ${fx(y)}l${fx(Math.sin(a) * s)} ${fx(-Math.cos(a) * s)}`;
  }
  return `<path d="${blades}" style="stroke:#a9d68a;stroke-width:1.6;stroke-linecap:round"/>`;
}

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
  /** One leaf. */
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

/** Picnic: looking straight down on a gingham blanket in the grass: a spread of food, a jug of lemonade with its slices of lemon turning, butterflies and a bee. */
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
  const rad = (turn * Math.PI) / 180;
  // (a place on the blanket, as parts of its width and height from its middle, in screen px)
  const on = (u, v) => [
    mid[0] + u * bw * Math.cos(rad) - v * bh * Math.sin(rad),
    mid[1] + u * bw * Math.sin(rad) + v * bh * Math.cos(rad),
  ];
  layout.picnic = { mid, bw, bh };

  // ---- the grass ----
  let art = '';
  {
    art += grassBlades(r, W, H, M, Math.round((W * H) / 2600));
    // daisies and clover in it, away from the middle (which the blanket covers)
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
    const u = M * 0.2; // the size the food is measured in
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
  h += jugLemons(jx, jy, M * 0.2);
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
      left: `${fx(jx - M * 0.07)}px`,
      top: `${fx(jy - M * 0.07)}px`,
      width: `${fx(M * 0.14)}px`,
      height: `${fx(M * 0.14)}px`,
      '--d': '7s',
    },
    `<svg viewBox="0 0 20 14" class="be-buzz">${BEE_ABOVE}</svg>`
  );
  return h;
}

/** Win: the picnic takes off: fruit, sandwiches and slices of lemon tossed up and tumbling, and petals after them. */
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
  // petals: each puff of them is one piece
  for (let i = 0; i < 5; i++) {
    const bits = [];
    const reach = M * between(r, 0.2, 0.34);
    for (let k = 0; k < 12; k++) {
      const a = r() * Math.PI * 2;
      const d = reach * Math.sqrt(between(r, 0.05, 1));
      const c = pick(r, ['255, 255, 255', '255, 214, 222', '246, 195, 58', '232, 80, 91']);
      bits.push([
        Math.cos(a) * d,
        Math.sin(a) * d,
        M * between(r, 0.014, 0.03),
        `radial-gradient(closest-side, rgb(${c}) 60%, rgba(${c}, .4) 80%, transparent)`,
      ]);
    }
    h += cluster('be-petals', W * (0.12 + i * 0.19), H * between(r, 0.3, 0.75), bits, {
      '--turn': deg(between(r, -60, 60)),
      '--d': `${fx(between(r, 2, 2.8))}s`,
      '--t': `${fx(0.3 + i * 0.28)}s`,
    });
  }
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

/** Volcano: an island volcano at dusk: lava running down to the sea, ash climbing out of the crater with lightning in it, palms on the near shore. */
function volcano(r) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const sea = H * (wide ? 0.68 : 0.7); // the waterline
  const cone = Math.min(M * 0.66, sea * 0.6); // how high the mountain stands
  const peak = [wide ? W * 0.44 : W * 0.5, sea - cone]; // the middle of the crater
  const half = Math.max(M * 0.8, cone * 1.3); // half the mountain's width at the water
  const cw = M * 0.1; // half the crater's width
  layout.crater = peak;
  layout.sea = sea;

  // The lava: three streams from the crater's lip to the sea, each a line of
  // points wandering down the slope.
  const streams = [-0.55, 0.1, 0.62].map((lean, si) => {
    const pts = [[peak[0] + lean * cw * 0.9, peak[1] + M * 0.012]];
    const steps = 7;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      // (the slope flattens out towards the foot, so the stream runs further sideways)
      const x =
        peak[0] +
        lean * (cw * 0.9 + half * 0.62 * Math.pow(t, 1.5)) +
        between(r, -0.035, 0.035) * M * (si === 1 ? 1.6 : 1);
      pts.push([x, peak[1] + (sea - peak[1]) * t]);
    }
    return pts;
  });
  // a lava stream's path through its points: a smooth, slightly lumpy line
  // (bg-kit's lumps)
  const line = (pts) => lumps(pts);

  // ---- the island ----
  let art =
    '<defs>' +
    `<linearGradient id="be-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3766"/><stop offset=".5" stop-color="#2b2550"/><stop offset="1" stop-color="#1b1838"/></linearGradient>` +
    `<linearGradient id="be-cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2b4c"/><stop offset="1" stop-color="#221d3c"/></linearGradient>` +
    '</defs>';
  // other islands, far off
  for (let i = 0; i < 3; i++) {
    const x = W * [0.08, 0.86, 0.66][i];
    const w = M * between(r, 0.2, 0.36);
    art += `<path d="M${fx(x - w / 2)} ${fx(sea)}Q${fx(x - w * 0.1)} ${fx(sea - w * between(r, 0.16, 0.3))} ${fx(x + w / 2)} ${fx(sea)}Z" style="fill:#4a3a68"/>`;
  }
  // the mountain: slopes that steepen towards the top, a notched crater
  const slope = (dir) =>
    `C${fx(peak[0] + dir * cw * 2.2)} ${fx(peak[1] + cone * 0.3)} ${fx(peak[0] + dir * half * 0.5)} ${fx(sea - cone * 0.2)} ${fx(peak[0] + dir * half)} ${fx(sea)}`;
  const rim = `M${fx(peak[0] - cw)} ${fx(peak[1])}L${fx(peak[0] - cw * 0.5)} ${fx(peak[1] + M * 0.022)}L${fx(peak[0])} ${fx(peak[1] + M * 0.012)}L${fx(peak[0] + cw * 0.45)} ${fx(peak[1] + M * 0.026)}L${fx(peak[0] + cw)} ${fx(peak[1] - M * 0.006)}`;
  art +=
    `<path d="M${fx(peak[0] - half)} ${fx(sea)}C${fx(peak[0] - half * 0.5)} ${fx(sea - cone * 0.2)} ${fx(peak[0] - cw * 2.2)} ${fx(peak[1] + cone * 0.3)} ${fx(peak[0] - cw)} ${fx(peak[1])}${rim.replace(/^M[^L]+/, '')}${slope(1)}Z" style="fill:url(#be-cone)"/>` +
    // its shadowed side, and gullies down it
    `<path d="M${fx(peak[0] - half)} ${fx(sea)}C${fx(peak[0] - half * 0.5)} ${fx(sea - cone * 0.2)} ${fx(peak[0] - cw * 2.2)} ${fx(peak[1] + cone * 0.3)} ${fx(peak[0] - cw)} ${fx(peak[1])}L${fx(peak[0] - cw * 0.5)} ${fx(peak[1] + M * 0.022)}C${fx(peak[0] - cw * 1.2)} ${fx(peak[1] + cone * 0.4)} ${fx(peak[0] - half * 0.3)} ${fx(sea - cone * 0.1)} ${fx(peak[0] - half * 0.42)} ${fx(sea)}Z" style="fill:#1b1733;fill-opacity:.55"/>`;
  {
    let gullies = '';
    for (let i = 0; i < 12; i++) {
      const lean = between(r, -0.95, 0.95);
      const t0 = between(r, 0.15, 0.6);
      const t1 = t0 + between(r, 0.15, 0.35);
      // the point `t` of the way down the cone's side (0 the rim, 1 the foot),
      // on the side the gully leans to: the slope flattens out as it goes down
      const at = (t) => [peak[0] + lean * (cw + half * 0.8 * Math.pow(t, 1.6)), peak[1] + cone * t];
      const [x0, y0] = at(t0);
      const [x1, y1] = at(Math.min(1, t1));
      gullies += `M${fx(x0)} ${fx(y0)}Q${fx((x0 + x1) / 2 + lean * M * 0.01)} ${fx((y0 + y1) / 2)} ${fx(x1)} ${fx(y1)}`;
    }
    art += `<path d="${gullies}" style="fill:none;stroke:#17132c;stroke-opacity:.6;stroke-width:${fx(Math.max(1, M * 0.004))};stroke-linecap:round"/>`;
  }
  // the lava in the crater, and the streams: a wide glow, the orange body, a yellow heart
  art += `<path d="M${fx(peak[0] - cw * 0.8)} ${fx(peak[1] + M * 0.016)}L${fx(peak[0] - cw * 0.5)} ${fx(peak[1] + M * 0.022)}L${fx(peak[0])} ${fx(peak[1] + M * 0.012)}L${fx(peak[0] + cw * 0.45)} ${fx(peak[1] + M * 0.026)}L${fx(peak[0] + cw * 0.8)} ${fx(peak[1] + M * 0.012)}L${fx(peak[0])} ${fx(peak[1] + M * 0.05)}Z" style="fill:#ffb347"/>`;
  streams.forEach((pts) => {
    const d = line(pts);
    art +=
      `<path d="${d}" style="fill:none;stroke:#ff5a2a;stroke-opacity:.28;stroke-width:${fx(M * 0.05)};stroke-linecap:round;stroke-linejoin:round"/>` +
      `<path d="${d}" style="fill:none;stroke:#ff6a33;stroke-width:${fx(M * 0.02)};stroke-linecap:round;stroke-linejoin:round"/>` +
      `<path d="${d}" style="fill:none;stroke:#ffc65c;stroke-width:${fx(M * 0.008)};stroke-linecap:round;stroke-linejoin:round"/>`;
  });
  // the sea, the fire's light on it under each stream, and a few waves
  art += `<rect y="${fx(sea)}" width="${fx(W)}" height="${fx(H - sea)}" style="fill:url(#be-sea)"/>`;
  {
    let glow = '';
    let waves = '';
    streams.forEach((pts) => {
      const x = pts[pts.length - 1][0];
      for (let i = 0; i < 14; i++) {
        const t = Math.pow(r(), 1.3);
        const w = M * (0.02 + t * 0.1) * between(r, 0.5, 1);
        glow += `M${fx(x + between(r, -1, 1) * M * (0.02 + t * 0.08) - w / 2)} ${fx(sea + (H - sea) * (0.03 + t * 0.8))}h${fx(w)}`;
      }
    });
    for (let i = 0; i < Math.round(W / 14); i++) {
      const t = Math.pow(r(), 1.4);
      waves += `M${fx(r() * W)} ${fx(sea + (H - sea) * (0.04 + t * 0.9))}h${fx(M * (0.02 + t * 0.08))}`;
    }
    art +=
      `<path d="${waves}" style="stroke:#8f7fc0;stroke-opacity:.3;stroke-width:1.2;stroke-linecap:round"/>` +
      `<path d="${glow}" style="stroke:#ff9a4d;stroke-opacity:.6;stroke-width:1.6;stroke-linecap:round"/>`;
  }
  // the near shore: black rock, and palms leaning out from it (their fronds are pieces that sway)
  const palms = [];
  let front = '';
  {
    // a hump of black rock along the bottom edge from x0 to x1, about `top`
    // high in its middle, its outline a little uneven
    const rockAt = (x0, x1, top) => {
      const pts = [[x0, H + 4]];
      const n = 6;
      for (let i = 0; i <= n; i++)
        pts.push([
          x0 + ((x1 - x0) * i) / n,
          H - top * Math.sin((Math.PI * (i + 0.5)) / (n + 1)) * between(r, 0.7, 1.1),
        ]);
      pts.push([x1, H + 4]);
      return `<path d="${lumps(pts)}Z" style="fill:#120f24"/>`;
    };
    front +=
      rockAt(-M * 0.05, W * (wide ? 0.26 : 0.42), M * 0.13) +
      rockAt(W * (wide ? 0.74 : 0.62), W + M * 0.05, M * 0.11);
    // a palm's trunk from (x, y), `ph` tall and bending the way of `lean` (1
    // right, -1 left); its top is noted in `palms`, where the fronds (pieces
    // of their own, which sway) are put later
    const palm = (x, y, lean, ph) => {
      const top = [x + lean * ph * 0.34, y - ph];
      front += `<path d="M${fx(x)} ${fx(y)}Q${fx(x + lean * ph * 0.04)} ${fx(y - ph * 0.6)} ${fx(top[0])} ${fx(top[1])}" style="fill:none;stroke:#120f24;stroke-width:${fx(Math.max(2, ph * 0.045))};stroke-linecap:round"/>`;
      palms.push([top[0], top[1], ph * 0.5, lean]);
    };
    palm(W * (wide ? 0.08 : 0.1), H - M * 0.06, 1, M * (wide ? 0.42 : 0.36));
    palm(W * (wide ? 0.15 : 0.24), H - M * 0.05, 0.5, M * 0.26);
    palm(W * (wide ? 0.92 : 0.9), H - M * 0.05, -1, M * (wide ? 0.4 : 0.32));
  }

  // ---- now the layers, back to front ----
  const seaPct = (sea / H) * 100;
  let h = el('bg-glow', {
    // (the last of the sunset, low behind the island)
    background: `linear-gradient(#1c1d42, #2f2a56 ${fx(seaPct * 0.45)}%, #5e3c6c ${fx(seaPct * 0.78)}%, #b85a62 ${fx(seaPct * 0.95)}%, #e08a5a ${fx(seaPct)}%, #1b1838 ${fx(seaPct + 1)}%)`,
  });
  // a few early stars
  for (let i = 0; i < 6; i++) {
    const s = between(r, 0.45, 0.85);
    h += el('bg-shape bg-twinkle', {
      left: `${fx(between(r, 3, 97))}%`,
      top: `${fx(between(r, 2, seaPct * 0.4))}%`,
      width: `${fx(s)}vmin`,
      height: `${fx(s)}vmin`,
      'border-radius': '50%',
      background: '#f3ecff',
      '--d': `${fx(between(r, 2.6, 5))}s`,
      '--delay': `${fx(-r() * 5)}s`,
    });
  }
  // the crater's light on the sky above it
  h += el('be-craterglow', {
    left: `${fx(peak[0] - M * 0.4)}px`,
    top: `${fx(peak[1] - M * 0.42)}px`,
    width: `${fx(M * 0.8)}px`,
    height: `${fx(M * 0.6)}px`,
  });
  // ash climbing out of it and trailing away on the wind
  {
    const lift = Math.min(peak[1] + M * 0.1, M * 0.9);
    for (let i = 0; i < 9; i++) {
      const s = M * between(r, 0.12, 0.17);
      h += el('be-ash', {
        left: `${fx(peak[0] - s / 2 + between(r, -1, 1) * cw * 0.3)}px`,
        top: `${fx(peak[1] - s * 0.5)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        '--dx': `${fx(lift * between(r, 0.4, 0.62))}px`,
        '--dy': `${fx(-lift * between(r, 0.7, 0.95))}px`,
        '--d': '18s',
        '--delay': `${fx(-i * 2)}s`,
        '--rest': fx((i + 0.5) / 9),
      });
    }
    // lightning in the ash, now and then
    for (let i = 0; i < 2; i++) {
      const bw2 = M * 0.16;
      const bx = peak[0] + lift * (0.14 + i * 0.16);
      const by = peak[1] - lift * (0.36 + i * 0.2);
      h += sprite('be-bolt', bx - bw2 / 2, by, bw2, bw2 * 1.8, '-10 0 40 36', bolt(r), {
        '--d': `${i ? 11 : 7.5}s`,
        '--delay': `${i ? -3 : -1}s`,
      });
    }
  }
  h += screen(art);
  // the lava moving: two sets of bright dashes down the streams, taking turns
  for (let set = 0; set < 2; set++) {
    let d = '';
    streams.forEach((pts) => {
      d += line(pts);
    });
    h += `<svg class="bg-full be-flow" style="--delay:${set ? -1.1 : 0}s"><path d="${d}" style="fill:none;stroke:#fff3c4;stroke-width:${fx(M * 0.008)};stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:${fx(M * 0.03)} ${fx(M * 0.07)};stroke-dashoffset:${fx(set * M * 0.05)}"/></svg>`;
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
  streams.forEach((pts, si) => {
    const [x] = pts[pts.length - 1];
    for (let i = 0; i < 2; i++) {
      const s = M * between(r, 0.07, 0.1);
      h += el('bw-smoke', {
        left: `${fx(x - s / 2)}px`,
        top: `${fx(sea - s * 0.6)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        '--dx': `${fx(M * between(r, 0.04, 0.1))}px`,
        '--dy': `${fx(-M * between(r, 0.12, 0.2))}px`,
        '--d': '9s',
        '--delay': `${fx(-(i * 4.5 + si * 1.6))}s`,
        '--rest': fx(0.2 + i * 0.3),
      });
    }
  });
  // glints of fire on the water
  streams.forEach((pts) => {
    const [x] = pts[pts.length - 1];
    for (let i = 0; i < 2; i++) {
      const s = between(r, 0.9, 1.6);
      h += el('bg-shape bg-twinkle', {
        left: `${fx(x + between(r, -1, 1) * M * 0.08)}px`,
        top: `${fx(sea + (H - sea) * between(r, 0.08, 0.6))}px`,
        width: `${fx(s)}vmin`,
        height: `${fx(s * 0.35)}vmin`,
        'border-radius': '50%',
        background: '#ffd9a0',
        '--d': `${fx(between(r, 2.2, 4.5))}s`,
        '--delay': `${fx(-r() * 4)}s`,
      });
    }
  });
  // a boat making for somewhere safer
  {
    const bw2 = M * 0.1;
    h += el(
      'bw-swim',
      {
        top: `${fx(sea + (H - sea) * 0.3 - bw2 * 0.5)}px`,
        width: `${fx(bw2)}px`,
        height: `${fx(bw2 * 0.6)}px`,
        '--w': `${fx(bw2)}px`,
        '--d': '110s',
        '--delay': '-70s',
        '--rs': 0.7,
      },
      '<svg viewBox="0 0 40 24"><path d="M2 17H38L33 23H7Z" style="fill:#120f24"/><path d="M20 16V2L32 15Z" style="fill:#2a2444"/><path d="M19 16V5L10 15Z" style="fill:#221d3c"/></svg>'
    );
  }
  h += screen(front);
  // the palms' heads
  palms.forEach(([x, y, len, lean], pi) => {
    let fronds = '';
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (i - 3) * 0.5 + lean * 0.25;
      const droop = Math.abs(i - 3) * 0.12;
      const x1 = Math.cos(a) * len;
      const y1 = Math.sin(a) * len + droop * len;
      fronds += `M0 0Q${fx(Math.cos(a) * len * 0.6)} ${fx(Math.sin(a) * len * 0.75)} ${fx(x1)} ${fx(y1)}Q${fx(Math.cos(a) * len * 0.5)} ${fx(Math.sin(a) * len * 0.45)} 0 0Z`;
    }
    h += sprite(
      'bw-sway',
      x - len,
      y - len,
      len * 2,
      len * 1.6,
      `${fx(-len)} ${fx(-len)} ${fx(len * 2)} ${fx(len * 1.6)}`,
      `<path d="${fronds}" style="fill:#120f24"/><circle r="${fx(len * 0.08)}" style="fill:#120f24"/>`,
      {
        'transform-origin': `50% ${fx((1 / 1.6) * 100)}%`,
        '--d': `${fx(4 + pi)}s`,
        '--delay': `${fx(-pi * 1.3)}s`,
        '--turn': deg(3),
      }
    );
  });
  return h;
}

/** Win: it erupts: a fountain of lava out of the crater, a great flash, a ring of shock through the air, and lightning in the ash. */
function volcanoWin(r, W, H) {
  const M = Math.min(W, H);
  const [x, y] = layout.crater || [W / 2, H * 0.3];
  let h = '';
  h += el('be-erupt', {
    left: `${fx(x - M * 0.45)}px`,
    top: `${fx(y - M * 0.5)}px`,
    width: `${fx(M * 0.9)}px`,
    height: `${fx(M * 0.8)}px`,
  });
  for (let k = 0; k < 2; k++) {
    const size = M * 1.1;
    h += el('be-shock', {
      left: `${fx(x - size / 2)}px`,
      top: `${fx(y - size / 2)}px`,
      width: `${fx(size)}px`,
      height: `${fx(size)}px`,
      '--t': `${fx(0.1 + k * 0.5)}s`,
    });
  }
  // the fountain: each spray of lava is one piece, thrown up, then falling
  for (let i = 0; i < 7; i++) {
    const bits = [];
    const reach = M * between(r, 0.28, 0.5);
    for (let k = 0; k < 15; k++) {
      const a = between(r, -0.85, 0.85);
      const d = reach * between(r, 0.25, 1);
      bits.push([
        Math.sin(a) * d,
        -Math.cos(a) * d,
        M * between(r, 0.016, 0.04),
        dot(pick(r, ['#fff3c4', '#ffd75e']), pick(r, ['255, 120, 50', '255, 160, 70', '255, 90, 40'])),
      ]);
    }
    h += cluster('be-fountain', x, y, bits, {
      '--fall': `${fx(M * between(r, 0.14, 0.3))}px`,
      '--d': `${fx(between(r, 1.7, 2.4))}s`,
      '--t': `${fx(0.1 + i * 0.36 + r() * 0.12)}s`,
    });
  }
  // lightning
  for (let i = 0; i < 3; i++) {
    const bw2 = M * 0.22;
    h += sprite(
      'be-bolt be-strike',
      x + M * between(r, -0.3, 0.4) - bw2 / 2,
      Math.max(0, y - M * between(r, 0.5, 0.9)),
      bw2,
      bw2 * 1.8,
      '-10 0 40 36',
      bolt(r),
      { '--t': `${fx(0.5 + i * 0.8 + r() * 0.3)}s` }
    );
  }
  return h;
}

// ======================================================================
// Crystal Cave
// ======================================================================

// A crystal's colours: [its shaded face, its middle face, its lit face, its point, the same as "r, g, b" for its glow].
const GEMS = {
  amethyst: ['#4b3396', '#7b58d6', '#b79cff', '#e6dcff', '160, 120, 255'],
  aqua: ['#1b6f8f', '#36b3d2', '#93e6f7', '#e0fbff', '90, 210, 240'],
  rose: ['#9a3a72', '#dc68a8', '#ffa9d4', '#ffe3f1', '255, 130, 190'],
  citrine: ['#b9781a', '#f0b23c', '#ffdc7a', '#fff5d1', '255, 200, 90'],
};

/** One crystal standing on (0, 0), w wide and h long: a six-sided column, three of its faces showing, coming to a point. */
function crystal(w, h, tone, bright = 0) {
  const s = h * 0.76; // where the point begins
  const [xl, x1, x2, xr] = [-w / 2, -w * 0.14, w * 0.22, w / 2];
  const ax = w * 0.04;
  // a colour, lightened towards white by `bright` (0: as it is)
  const lift = (c) => (bright ? mix(c, '#ffffff', bright) : c);
  // one face of the column from xa to xb in the colour `c`, and above it the
  // slanting face that runs up to the point, in `tip`
  const face = (xa, xb, c, tip) =>
    `<path d="M${fx(xa)} 0V${fx(-s)}H${fx(xb)}V0Z" style="fill:${lift(c)}"/><path d="M${fx(xa)} ${fx(-s)}L${fx(ax)} ${fx(-h)}L${fx(xb)} ${fx(-s)}Z" style="fill:${lift(tip)}"/>`;
  return (
    face(xl, x1, tone[0], tone[1]) +
    face(x1, x2, tone[1], tone[2]) +
    face(x2, xr, tone[2], tone[3]) +
    `<path d="M${fx(x2)} 0V${fx(-s)}L${fx(ax)} ${fx(-h)}" style="fill:none;stroke:#fff;stroke-opacity:.5;stroke-width:${fx(Math.max(0.7, w * 0.03))}"/>`
  );
}

/** A cluster of crystals growing out of (0, 0): the longest h, fanned out, the small ones behind. `bright` lightens them (the same cluster twice, plain and bright, makes it shimmer). */
function crystals(r, n, h, tone, bright = 0) {
  const list = [];
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0.5 : i / (n - 1);
    const lean = (t - 0.5) * 2;
    list.push({
      a: lean * between(r, 34, 52) + between(r, -6, 6),
      len: h * (1 - Math.abs(lean) * 0.45) * between(r, 0.7, 1),
      x: lean * h * 0.16,
    });
  }
  // (the shortest first: they are behind)
  return list
    .sort((p, q) => p.len - q.len)
    .map(
      (c) =>
        `<g transform="translate(${fx(c.x)} 0) rotate(${fx(c.a)})">${crystal(c.len * between(r, 0.2, 0.26), c.len, tone, bright)}</g>`
    )
    .join('');
}

// A four-pointed glint, in a box from -10 to 10.
const GLINT =
  '<path d="M0 -10C1 -2.5 2.5 -1 10 0C2.5 1 1 2.5 0 10C-1 2.5 -2.5 1 -10 0C-2.5 -1 -1 -2.5 0 -10Z" style="fill:#fff"/>';

/** Crystal Cave: a cavern where great crystals grow from the floor and roof, glowing: a still pool between them, water dripping into it. */
function crystalCave(r) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const floor = H - Math.max(M * 0.2, H * 0.16); // where the cave's floor begins
  const roof = Math.max(M * 0.1, H * 0.07); // how far down the roof's rock comes

  // ---- the rock ----
  let back =
    '<defs><linearGradient id="be-shaft" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe6ff" stop-opacity=".22"/><stop offset="1" stop-color="#cfe6ff" stop-opacity="0"/></linearGradient>' +
    '<linearGradient id="be-pool" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f4a7a"/><stop offset="1" stop-color="#0d1c3c"/></linearGradient></defs>';
  // the far wall: pillars and hollows, a little lighter than the near rock
  {
    const pts = [[-M * 0.1, H]];
    const n = Math.max(6, Math.round(W / (M * 0.16)));
    for (let i = 0; i <= n; i++)
      pts.push([
        (W * i) / n + between(r, -0.03, 0.03) * W,
        floor - M * between(r, 0.06, 0.3) - Math.abs(i / n - 0.5) * M * 0.3,
      ]);
    pts.push([W + M * 0.1, H]);
    back += `<path d="${lumps(pts)}Z" style="fill:#131a3a"/>`;
  }
  // the roof, hung with stalactites
  const drips = []; // the tips that drip into the pool
  {
    let d = `M0 0H${fx(W)}V${fx(roof)}`;
    for (let x = W; x > 0;) {
      const w = M * between(r, 0.035, 0.09);
      const long = r() < 0.4;
      const tip = roof + M * (long ? between(r, 0.1, 0.24) : between(r, 0.02, 0.08));
      d += `L${fx(x - w * 0.5)} ${fx(tip)}L${fx(x - w)} ${fx(roof + M * between(r, -0.01, 0.02))}`;
      if (long && x > W * 0.3 && x < W * 0.72) drips.push([x - w * 0.5, tip]);
      x -= w;
    }
    back += `<path d="${d}Z" style="fill:#0a0e20"/>`;
  }
  // the floor, and the pool lying in it
  const pool = {
    x: W * (wide ? 0.5 : 0.52),
    y: floor + (H - floor) * 0.46,
    rx: Math.min(W * 0.34, M * 0.5),
    ry: (H - floor) * 0.26,
  };
  layout.pool = pool;
  let ground = '';
  {
    const pts = [[-M * 0.1, H + 4]];
    const n = Math.max(6, Math.round(W / (M * 0.14)));
    for (let i = 0; i <= n; i++) pts.push([(W * i) / n, floor + M * between(r, -0.02, 0.03)]);
    pts.push([W + M * 0.1, H + 4]);
    ground += `<path d="${lumps(pts)}Z" style="fill:#0c1126"/>`;
    ground +=
      `<ellipse cx="${fx(pool.x)}" cy="${fx(pool.y)}" rx="${fx(pool.rx * 1.06)}" ry="${fx(pool.ry * 1.12)}" style="fill:#080b1a"/>` +
      `<ellipse cx="${fx(pool.x)}" cy="${fx(pool.y)}" rx="${fx(pool.rx)}" ry="${fx(pool.ry)}" style="fill:url(#be-pool)"/>`;
    // the crystals' colours lying on the water
    let streaks = '';
    for (let i = 0; i < 26; i++) {
      const t = between(r, -0.85, 0.85);
      const y = pool.y + between(r, -0.7, 0.7) * pool.ry * Math.sqrt(1 - t * t);
      const c = t < -0.2 ? GEMS.amethyst[2] : t > 0.25 ? GEMS.aqua[2] : GEMS.rose[2];
      streaks += `<path d="M${fx(pool.x + t * pool.rx - M * 0.02)} ${fx(y)}h${fx(M * between(r, 0.02, 0.06))}" style="stroke:${c};stroke-opacity:${fx(between(r, 0.25, 0.6))};stroke-width:1.4;stroke-linecap:round"/>`;
    }
    ground += streaks;
    // stalagmites along the front
    let d = '';
    for (let x = -M * 0.02; x < W;) {
      const w = M * between(r, 0.04, 0.09);
      const inPool = Math.abs(x + w / 2 - pool.x) < pool.rx * 0.8;
      const tall = H - M * (inPool ? between(r, 0.01, 0.03) : between(r, 0.04, 0.13));
      d += `M${fx(x)} ${fx(H + 2)}L${fx(x + w * 0.5)} ${fx(tall)}L${fx(x + w)} ${fx(H + 2)}Z`;
      x += w * between(r, 0.7, 1.2);
    }
    ground += `<path d="${d}" style="fill:#070a17"/>`;
  }

  // ---- the crystals: where each cluster grows, how big, which way up ----
  const clusters = wide
    ? [
        { x: W * 0.14, y: floor + M * 0.06, n: 7, h: M * 0.44, gem: 'amethyst', turn: 8 },
        { x: W * 0.86, y: floor + M * 0.07, n: 7, h: M * 0.4, gem: 'aqua', turn: -8 },
        { x: W * 0.32, y: roof - M * 0.02, n: 5, h: M * 0.24, gem: 'rose', turn: 180 },
        { x: W * 0.72, y: roof - M * 0.02, n: 5, h: M * 0.26, gem: 'amethyst', turn: 176 },
        { x: W * 0.6, y: floor + M * 0.02, n: 4, h: M * 0.16, gem: 'citrine', turn: 6 },
        { x: W * 0.3, y: floor + M * 0.03, n: 4, h: M * 0.18, gem: 'rose', turn: -10 },
        { x: W * 0.03, y: roof + M * 0.1, n: 4, h: M * 0.2, gem: 'aqua', turn: 120 },
      ]
    : [
        { x: W * 0.14, y: floor + M * 0.06, n: 7, h: M * 0.46, gem: 'amethyst', turn: 10 },
        { x: W * 0.88, y: floor + M * 0.07, n: 6, h: M * 0.4, gem: 'aqua', turn: -12 },
        { x: W * 0.26, y: roof - M * 0.02, n: 5, h: M * 0.26, gem: 'rose', turn: 184 },
        { x: W * 0.8, y: roof - M * 0.02, n: 5, h: M * 0.24, gem: 'amethyst', turn: 174 },
        { x: W * 0.02, y: H * 0.45, n: 4, h: M * 0.22, gem: 'aqua', turn: 78 },
        { x: W * 0.98, y: H * 0.36, n: 4, h: M * 0.2, gem: 'rose', turn: -80 },
        { x: W * 0.56, y: floor + M * 0.01, n: 3, h: M * 0.13, gem: 'citrine', turn: 4 },
      ];
  layout.gems = clusters.map((c) => {
    // (its middle, a little way out along the way it points)
    const a = ((c.turn - 90) * Math.PI) / 180;
    return [c.x + Math.cos(a) * c.h * 0.45, c.y + Math.sin(a) * c.h * 0.45, c.h, GEMS[c.gem][4], c.turn];
  });

  // ---- now the layers, back to front ----
  let h = el('bg-glow', {
    background: `radial-gradient(ellipse 70% 55% at 50% 46%, #223062, #151d42 55%, #0b1024)`,
  });
  h += screen(back);
  // light coming down a crack in the roof
  {
    const sw = M * 0.3;
    h += el(
      'bw-shaft',
      {
        left: `${fx(W * (wide ? 0.56 : 0.5) - sw / 2)}px`,
        width: `${fx(sw)}px`,
        height: `${fx(H * 0.8)}px`,
        '--a': '-10deg',
        '--o': 0.9,
        '--d': '11s',
        '--delay': '-3s',
      },
      '<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="width:100%;height:100%"><path d="M40 0H60L100 100H0Z" style="fill:url(#be-shaft)"/></svg>'
    );
  }
  // each cluster's glow on the rock behind it, breathing
  clusters.forEach((c, i) => {
    const [gx, gy] = layout.gems[i];
    const s = c.h * 1.5;
    h += el('be-aura', {
      left: `${fx(gx - s / 2)}px`,
      top: `${fx(gy - s / 2)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      background: `radial-gradient(closest-side, rgba(${GEMS[c.gem][4]}, .42), rgba(${GEMS[c.gem][4]}, .1) 60%, transparent)`,
      '--d': `${fx(between(r, 4, 7))}s`,
      '--delay': `${fx(-r() * 7)}s`,
    });
  });
  h += screen(ground);
  // The clusters. Each is drawn twice from the same numbers, once plain and
  // once brighter: the bright one comes and goes over the plain one, which is
  // light passing through the crystal.
  clusters.forEach((c, i) => {
    const box = c.h * 1.2;
    // the cluster's markup, plain (0) or lightened by `bright`
    const draw = (bright) => {
      // (the same seed for both, so the two pictures line up)
      let a = 1000 + i * 77;
      // a small random generator of its own, started from the cluster's
      // number: the same numbers come out for both pictures
      const rr = () => {
        a = (a * 16807) % 2147483647;
        return (a - 1) / 2147483646;
      };
      return `<g transform="rotate(${c.turn})">${crystals(rr, c.n, c.h, GEMS[c.gem], bright)}</g>`;
    };
    const place = [
      c.x - box,
      c.y - box,
      box * 2,
      box * 2,
      `${fx(-box)} ${fx(-box)} ${fx(box * 2)} ${fx(box * 2)}`,
    ];
    h += sprite('be-still', ...place, draw(0));
    h += sprite('be-shine', ...place, draw(0.38), {
      '--d': `${fx(between(r, 3.5, 6))}s`,
      '--delay': `${fx(-r() * 6)}s`,
    });
  });
  // glints at their points
  layout.gems.forEach(([gx, gy, gh], i) => {
    for (let k = 0; k < (i < 2 ? 3 : 1); k++) {
      const s = M * between(r, 0.035, 0.06);
      h += sprite(
        'be-glint',
        gx + between(r, -0.4, 0.4) * gh - s / 2,
        gy + between(r, -0.4, 0.4) * gh - s / 2,
        s,
        s,
        '-10 -10 20 20',
        GLINT,
        {
          '--d': `${fx(between(r, 2.6, 5))}s`,
          '--delay': `${fx(-r() * 5)}s`,
        }
      );
    }
  });
  // water dripping from the roof into the pool, and the ring each drop leaves
  drips.slice(0, 3).forEach(([x, y], i) => {
    const px = Math.max(pool.x - pool.rx * 0.7, Math.min(pool.x + pool.rx * 0.7, x));
    const d = between(r, 3.4, 5.2);
    const delay = -r() * 5;
    h += el('be-drop', {
      left: `${fx(px)}px`,
      top: `${fx(y)}px`,
      '--fall': `${fx(pool.y - y)}px`,
      '--d': `${fx(d)}s`,
      '--delay': `${fx(delay)}s`,
    });
    const rw = pool.rx * 0.5;
    h += el('be-ripple', {
      left: `${fx(px - rw / 2)}px`,
      top: `${fx(pool.y - rw * 0.16)}px`,
      width: `${fx(rw)}px`,
      height: `${fx(rw * 0.32)}px`,
      '--d': `${fx(d)}s`,
      '--delay': `${fx(delay)}s`,
    });
    if (i === 0) layout.drip = [px, pool.y];
  });
  // dust in the shaft of light
  for (let i = 0; i < 8; i++) {
    const s = between(r, 0.35, 0.7);
    h += el('bg-shape bg-twinkle', {
      left: `${fx(between(r, 30, 72))}%`,
      top: `${fx(between(r, 14, 70))}%`,
      width: `${fx(s)}vmin`,
      height: `${fx(s)}vmin`,
      'border-radius': '50%',
      background: '#e6f2ff',
      '--d': `${fx(between(r, 3, 6))}s`,
      '--delay': `${fx(-r() * 6)}s`,
    });
  }
  return h;
}

/** Win: the crystals blaze: each cluster flashes and throws beams of its own colour across the cave, and sparks shower from them. */
function crystalCaveWin(r, W, H) {
  const M = Math.min(W, H);
  const gems = layout.gems || [[W / 2, H / 2, M * 0.3, '160, 120, 255', 0]];
  let h = '';
  gems.forEach(([x, y, gh, rgb, turn], i) => {
    const t0 = 0.12 + i * 0.22;
    const s = gh * 1.8;
    h += el('be-flare', {
      left: `${fx(x - s / 2)}px`,
      top: `${fx(y - s / 2)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      background: `radial-gradient(closest-side, rgba(255, 255, 255, .6), rgba(${rgb}, .5) 30%, rgba(${rgb}, .12) 62%, transparent)`,
      '--t': `${fx(t0)}s`,
    });
    // two beams from the big clusters, one from the small: along the way the cluster points, a little either side
    const n = i < 4 ? 2 : 1;
    for (let k = 0; k < n; k++) {
      const len = Math.max(W, H) * between(r, 0.5, 0.8);
      h += el('be-beam', {
        left: `${fx(x)}px`,
        top: `${fx(y - M * 0.012)}px`,
        width: `${fx(len)}px`,
        height: `${fx(M * 0.024)}px`,
        background: `linear-gradient(90deg, rgba(${rgb}, .7), rgba(${rgb}, 0))`,
        '--a': deg(turn - 90 + (n === 1 ? between(r, -14, 14) : (k ? 1 : -1) * between(r, 10, 30))),
        '--t': `${fx(t0 + 0.1 + k * 0.25)}s`,
      });
    }
    if (i < 5) {
      const bits = [];
      for (let k = 0; k < 10; k++) {
        const a = r() * Math.PI * 2;
        const d = gh * between(r, 0.3, 1.1);
        bits.push([Math.cos(a) * d, Math.sin(a) * d, M * between(r, 0.01, 0.024), dot('#fff', rgb)]);
      }
      h += cluster('be-shower', x, y, bits, {
        '--turn': deg(between(r, -40, 40)),
        '--d': `${fx(between(r, 1.8, 2.5))}s`,
        '--t': `${fx(t0 + 0.15)}s`,
      });
    }
  });
  // and the pool rings with it
  const p = layout.pool;
  if (p) {
    for (let k = 0; k < 3; k++) {
      h += el('be-ripple be-once', {
        left: `${fx(p.x - p.rx * 0.8)}px`,
        top: `${fx(p.y - p.ry * 0.8)}px`,
        width: `${fx(p.rx * 1.6)}px`,
        height: `${fx(p.ry * 1.6)}px`,
        '--t': `${fx(0.4 + k * 0.6)}s`,
      });
    }
  }
  return h;
}

export const EARTH_DESIGNS = { picnic, volcano, 'crystal-cave': crystalCave };

export const EARTH_WINS = {
  // fruit, sandwiches and lemon slices tossed up and tumbling, petals after them
  picnic: { speed: 5, draw: picnicWin },
  // it erupts: a fountain of lava, a flash, a ring of shock, lightning in the ash
  volcano: { speed: 3, draw: volcanoWin },
  // every cluster flashes and throws beams of its colour across the cave, sparks shower
  'crystal-cave': { speed: 3, draw: crystalCaveWin },
};

// (any numbers, fixed for good: they decide where everything is drawn)
export const EARTH_SEEDS = { picnic: 86, volcano: 87, 'crystal-cave': 88 };
