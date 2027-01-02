// Backgrounds and win effects for Dunes, Autumn, Lighthouse, Citrus, Library,
// Glowshrooms, Origami, Canyon and Constellations. Same rules as the other
// background files (js/backgrounds.js explains them): only transform and
// opacity animate, layouts come from a seeded random generator so a theme
// always looks the same, and each scene is a still picture (SVG drawn in screen
// pixels) with small things moving over it. Styles: css/backgrounds-scenes.css
// (classes start with bn-).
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
  shuffled,
  mix,
  timing,
  view,
  defs,
  lin,
  rad,
  poly,
  put,
  oval,
  lumps,
  sprite,
  strip,
  band,
  starDust,
  GLINT,
  go,
  land,
  ring,
  rocker,
  stays,
} from './bg-kit.js';
import { palmCrown } from './backgrounds-nature.js';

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

/** A camel seen from the side, in a 40 x 30 box, facing right, a cloth on its hump ([its colour, its band's]): everything but its legs. */
const camelArt = ([cloth, trim]) =>
  '<path d="M7.8 12.6C6 14 5.7 16.4 6.1 18.4" style="fill:none;stroke:#8d5f43;stroke-width:.9;stroke-linecap:round"/><path d="M6.1 17.6C6.9 18.6 7 20 6.4 21.2 5.6 20.2 5.4 18.8 6.1 17.6Z" style="fill:#6d4631"/>' +
  '<path d="M7.4 13.6C7.6 10.8 9.6 9.6 12 9 13.6 5.2 16.2 2.6 18.4 2.8 20.8 3 22.4 6.4 24 9.2 25.4 10.6 26.8 10.9 27.8 10.4 29.7 9.5 30.2 7.2 30.9 4.6 31.3 3.1 32 2 33.4 1.7 33.4 1.1 33.8.6 34.3.7 34.7.9 34.7 1.4 34.5 1.8 36 2 38 2.8 38.9 3.8 39.4 4.5 39 5.4 38.2 5.5 36.8 5.7 35.4 5.6 34.3 5.6 33.7 7.9 33.4 10.8 32 13.4 30.6 15.9 28.4 17.5 26.2 18.2 21 19.8 14.6 19.4 10.4 17.8 8.4 17 7.2 15.6 7.4 13.6Z" style="fill:#9b6b4c"/>' +
  // the blanket: a band across it, and a fringe
  `<path d="M10.4 17.8C14.6 19.4 21 19.8 26.2 18.2C27.500 17.800 28.700 17.200 29.700 16.400C24 17.600 15 17.300 9 14.800C9 16 9.500 17.200 10.400 17.800Z" style="fill:#7c513a;fill-opacity:.55"/><path d="M12.4 8.8C14 5 16.4 2.7 18.4 2.8 20.8 3 22.4 6.2 23.9 9L24.5 14.6H11.7Z" style="fill:${cloth}"/><path d="M12 11.4H24.2L24.5 13.4H11.8Z" style="fill:${trim}"/><path d="M12.6 14.6v1.3M14.6 14.6v1.3M16.6 14.6v1.3M18.6 14.6v1.3M20.6 14.6v1.3M22.6 14.6v1.3" style="stroke:${trim};stroke-width:.7"/>` +
  // the shut, long-lashed eye, and the mouth
  '<path d="M34.9 3.3 35.8 3.5M36.9 4.9 38.7 4.8" style="stroke:#4c2f20;stroke-width:.45;stroke-linecap:round"/>';

// Its legs, in the same box, as two pairs: a back leg and a front leg each, the far side's first.
// A camel paces: both legs of one side step together, then both of the other.
const CAMEL_LEGS = [
  'M12.8 16C12.6 18.6 13 20.4 12.9 22.2L12.4 28.2C11.9 28.5 11.8 29.2 12 29.6H15C15.1 28.9 14.8 28.4 14.3 28.2L14.8 22.4C15.6 20.6 16.6 18.6 16.4 16ZM22.4 16C22.6 18.6 22.5 20.6 22.6 22.2L22.4 28.2C22 28.5 21.9 29.2 22 29.6H25C25.1 28.9 24.8 28.4 24.3 28.2L24.5 22.4C25.2 20.4 26 18.6 25.8 16Z',
  'M8.2 14.5C8 18 8.6 20.4 8.5 22.2L7.9 28.2C7.4 28.5 7.3 29.2 7.5 29.6H10.6C10.7 28.9 10.3 28.4 9.9 28.2L10.5 22.4C11.4 20.6 13 18.4 13.2 15.5ZM25.4 16C25.7 18.6 25.6 20.6 25.7 22.2L25.6 28.2C25.2 28.5 25.1 29.2 25.2 29.6H28.3C28.4 28.9 28 28.4 27.5 28.2L27.7 22.4C28.4 20.2 30 17.8 30.2 14.8Z',
];
// Where the legs join the body (down the box), how far they swing each way
// (degrees), and how long they are (as a part of the camel's height).
const CAMEL_HIP = 17 / 30;
const CAMEL_SWING = 15;
const CAMEL_LEG = 12 / 30;

/** A prickly pear: flat round pads growing out of each other, some with a pink fruit, in a 60 x 52 box. */
const PRICKLY_PEAR = (() => {
  // [middle x, y, half its width, half its height, how far it leans, dark?], from the back to the front
  const pads = [
    [42.6, 22.6, 7.4, 10, 32, true],
    [17, 22.2, 6.8, 9.4, -34, true],
    [30.2, 16.4, 6.6, 8.6, 4, false],
    [30, 37, 10, 14, 0, false],
  ];
  // [the pad's number, how far round its top (degrees)]
  const fruit = [
    [0, 14],
    [0, -26],
    [1, 22],
    [1, -14],
    [2, 24],
    [2, -16],
  ];
  return (
    fruit
      .map(([n, a]) => {
        const [x, y, rx, ry, turn] = pads[n];
        return `<ellipse cx="0" cy="${fx(-ry - 1)}" rx="1.7" ry="2.5" transform="translate(${x} ${y}) rotate(${turn + a})" style="fill:#d9577a"/>`;
      })
      .join('') +
    pads
      .map(([x, y, rx, ry, turn, far]) => {
        let spines = '';
        for (const [a, b] of [
          [-0.5, -0.45],
          [0.1, -0.62],
          [0.52, -0.2],
          [-0.1, -0.1],
          [-0.55, 0.15],
          [0.3, 0.32],
          [-0.2, 0.5],
        ])
          spines += `M${fx(a * rx - 0.6)} ${fx(b * ry - 0.6)}l1.2 1.2M${fx(a * rx + 0.6)} ${fx(b * ry - 0.6)}l-1.2 1.2`;
        return `<g transform="translate(${x} ${y}) rotate(${turn})"><ellipse rx="${rx}" ry="${ry}" style="fill:${far ? '#5f8b5c' : '#6f9a67'}"/><path d="M${fx(rx * 0.3)} ${fx(-ry * 0.95)}A${rx} ${ry} 0 0 1 ${fx(rx * 0.3)} ${fx(ry * 0.95)}Q${fx(rx * 0.95)} 0 ${fx(rx * 0.3)} ${fx(-ry * 0.95)}Z" style="fill:#4f7a51;fill-opacity:.55"/><path d="${spines}" style="stroke:#dfe9bd;stroke-width:.55;stroke-linecap:round"/></g>`;
      })
      .join('')
  );
})();

/** A tumbleweed: a ball of dry twigs, each curling round it, in a 40 x 40 box. */
function tumbleweed(r) {
  const twigs = ['', ''];
  for (let i = 0; i < 30; i++) {
    // part of the way round a ring that leans its own way, all within the ball
    const lean = r() * Math.PI;
    const wide = between(r, 13, 18.4);
    const narrow = wide * between(r, 0.12, 0.95);
    const from = r() * Math.PI * 2;
    const far = between(r, 2, 4.4);
    /** The point a turns round that ring. */
    const at = (a) => {
      const [x, y] = [Math.cos(a) * wide, Math.sin(a) * narrow];
      return `${fx(20 + x * Math.cos(lean) - y * Math.sin(lean))} ${fx(20 + x * Math.sin(lean) + y * Math.cos(lean))}`;
    };
    twigs[i % 2] +=
      `M${at(from)}A${fx(wide)} ${fx(narrow)} ${fx((lean * 180) / Math.PI)} ${far > Math.PI ? 1 : 0} 1 ${at(from + far)}`;
  }
  return `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16.5" style="fill:#a47e4e;fill-opacity:.22"/><g style="fill:none;stroke-width:1.1;stroke-linecap:round"><path d="${twigs[0]}" style="stroke:#8a653b"/><path d="${twigs[1]}" style="stroke:#b28c5a"/></g></svg>`;
}

/** A point t of the way (0 to 1) along a curve: its start, its two handles and its end. */
const onBezier = ([a, b, c, d], t) =>
  [0, 1].map(
    (k) => (1 - t) ** 3 * a[k] + 3 * (1 - t) ** 2 * t * b[k] + 3 * (1 - t) * t * t * c[k] + t ** 3 * d[k]
  );
/** Such a curve as path data, drawn on from its start (or back from its end). */
const curveTo = ([a, b, c, d], back = false) => `C${(back ? [c, b, a] : [b, c, d]).flat().map(fx).join(' ')}`;

/**
 * A sand dune on the ground at (x, y): `tall` px high, `w` px wide, the sun on
 * its left. Its crest winds down towards us from the peak, to `deep` px in
 * front of it: one side in the light, the other in shadow. colours: [lit side,
 * shadow, the ground it stands on]; ripples: how many lines the wind has drawn
 * on it. id: names its gradients.
 */
function dune(r, { x, y, w, tall, deep, id, colours: [light, dark, ground], ripples = 0 }) {
  const peak = [x, y - tall];
  const left = [peak, [x - w * 0.13, y - tall * 0.97], [x - w * 0.3, y - tall * 0.06], [x - w * 0.62, y]];
  const right = [peak, [x + w * 0.07, y - tall * 0.8], [x + w * 0.2, y - tall * 0.12], [x + w * 0.46, y]];
  const bend = between(r, 0.8, 1.2);
  const crest = [
    peak,
    [x + w * 0.15 * bend, y - tall * 0.42],
    [x - w * 0.26 * bend, y - tall * 0.06],
    [x - w * between(r, 0, 0.12), y + deep],
  ];
  const [foot, corner] = [crest[3], right[3]];
  const fall = [corner, [x + w * 0.3, y + deep * 0.34], [x + w * 0.12, y + deep * 0.9], foot];
  const sweep = [left[3], [x - w * 0.44, y + deep * 0.3], [foot[0] - w * 0.2, y + deep * 0.86], foot];
  let lines = '';
  for (let i = 1; i <= ripples; i++) {
    const t = 0.16 + (0.8 * i) / ripples;
    const [a, b] = [onBezier(crest, t * 0.94), onBezier(left, t * 0.98)];
    const pts = [];
    for (let k = 0; k <= 9; k++) {
      const u = k / 9;
      const wave = Math.sin(k * 2.1 + i * 1.3) * tall * 0.012 + Math.sin(u * Math.PI) * tall * 0.05;
      pts.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + wave]);
    }
    lines += lumps(pts.slice(i % 2 ? 0 : 1, i % 3 ? 10 : 8));
  }
  const start = `M${fx(x)} ${fx(y - tall)}`;
  /** Its gradient, down from the peak to `to`. */
  const shade = (name, to, stops) =>
    `<linearGradient id="${name}" gradientUnits="userSpaceOnUse" x1="0" y1="${fx(y - tall)}" x2="0" y2="${fx(to)}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  return (
    `<defs>${shade(`${id}-lit`, y, [
      [0, light],
      [1, ground],
    ])}${shade(`${id}-dim`, y + deep, [
      [0, dark],
      [0.45, mix(dark, ground, 0.35)],
      [1, ground],
    ])}</defs>` +
    `<path d="${start}${curveTo(left)}${curveTo(sweep)}${curveTo(crest, true)}Z" style="fill:url(#${id}-lit)"/>` +
    (lines &&
      `<path d="${lines}" style="fill:none;stroke:${dark};stroke-opacity:.42;stroke-width:${fx(Math.max(0.7, tall * 0.012))};stroke-linecap:round"/>`) +
    `<path d="${start}${curveTo(right)}${curveTo(fall)}${curveTo(crest, true)}Z" style="fill:url(#${id}-dim)"/>` +
    `<path d="${start}${curveTo(crest)}" style="fill:none;stroke:${mix(light, '#ffffff', 0.45)};stroke-opacity:.8;stroke-width:${fx(Math.max(0.8, tall * 0.014))};stroke-linecap:round"/>`
  );
}

// The sand, from the far dunes to the near ones: [lit side, shadow, ground].
const SAND = [
  ['#fbe6c2', '#e6bd92', '#f5d7a8'],
  ['#f9d9a6', '#d9a473', '#f0c588'],
  ['#f6ca8c', '#c98b54', '#e9b36e'],
  ['#f2bd78', '#b9763f', '#dfa05a'],
];

/**
 * Row after row of dunes, from the horizon (hz) down to the bottom of a scene
 * W x H, far to near. Returns the picture of each row, and every dune's peak.
 * id: names their gradients.
 */
function duneRows(r, W, H, hz, id) {
  const M = Math.min(W, H);
  const D = H - hz;
  const size = M * 0.55 + D * 0.45;
  const peaks = [];
  // [how far down, how tall, how wide, how far apart, how long its crest is, ripples]
  const rows = [
    [0.05, 0.075, 0.5, 0.36, 0.1, 0],
    [0.27, 0.13, 0.95, 0.66, 0.2, 0],
    [0.55, 0.19, 1.35, 1, 0.3, 7],
    [0.9, 0.22, 1.7, 1.35, 0.2, 9],
  ].map(([down, tall, w, apart, deep, ripples], row) => {
    const y = hz + D * down;
    const n = Math.ceil(W / (M * apart)) + 1;
    const off = [0.35, 0.06, 0.62, 0.1][row];
    const pts = [];
    for (let i = 0; i <= 6; i++) pts.push([(W * i) / 6, y + D * 0.012 * Math.sin(i * 2.3 + row)]);
    const list = [];
    for (let i = 0; i < n; i++)
      list.push([
        (i + off - 0.25 + between(r, -0.12, 0.12)) * M * apart,
        between(r, 0.72, 1.1),
        between(r, 0.85, 1.12),
      ]);
    // (the shorter ones stand further back, so they're drawn first)
    list.sort((a, b) => a[1] - b[1]);
    let art = land(pts, W, H, SAND[row][2]);
    list.forEach(([x, k, wide], i) => {
      art += dune(r, {
        x,
        y: y + D * 0.012,
        w: M * w * wide,
        tall: size * tall * k,
        deep: D * deep,
        id: `${id}${row}${i}`,
        colours: SAND[row],
        ripples,
      });
      peaks.push([x, y - size * tall * k, row]);
    });
    return art;
  });
  return { rows, peaks };
}

/** A town of mud brick a long way off, `w` px wide, its middle on the ground at (x, y): walls, and towers with stepped tops. */
function kasbah(x, y, w) {
  const [LIT, SHADE, HOLE] = ['#f1d3b0', '#e0b893', '#c79a78'];
  let h = `<path d="M4 0V-17H96V0Z" style="fill:${SHADE}"/><path d="M4 0V-17H60V0Z" style="fill:${LIT}"/>`;
  let holes = 'M47 0V-7A4.500 4.500 0 0 1 56 -7V0Z';
  for (const [tx, tw, th] of [
    [0, 13, 27],
    [18, 10, 21],
    [34, 13, 35],
    [62, 11, 24],
    [74, 9, 19],
    [87, 13, 30],
  ]) {
    /** Its outline from f of the way across it to the right side, with a stepped top. */
    const block = (f, c) =>
      `<path d="M${fx(tx + tw * f)} 0L${fx(tx + 0.8 + (tw - 1.6) * f)} ${-th}H${fx(tx + tw - 0.8)}L${tx + tw} 0Z" style="fill:${c}"/>`;
    let teeth = '';
    for (let i = 0; i < 3; i++) {
      const cx = tx + tw * (0.18 + i * 0.32);
      teeth += `M${fx(cx - 1.7)} ${-th}v-1.500h.8v-1.500h1.800v1.500h.8v1.500Z`;
    }
    h += `${block(0, LIT)}${block(0.62, SHADE)}<path d="${teeth}" style="fill:${LIT}"/>`;
    holes += `M${fx(tx + tw * 0.28)} ${fx(-th * 0.7)}h1.600v3h-1.600ZM${fx(tx + tw * 0.62)} ${fx(-th * 0.7)}h1.600v3h-1.600ZM${fx(tx + tw * 0.45)} ${fx(-th * 0.42)}h1.600v3h-1.600Z`;
    h += `<path d="M${fx(tx + 1)} ${fx(-th + 3)}H${fx(tx + tw - 1)}" style="stroke:${HOLE};stroke-width:.7;stroke-dasharray:1.200 1"/>`;
  }
  return put(`${h}<path d="${holes}" style="fill:${HOLE}"/>`, x - w / 2, y, w / 100);
}

/** A date palm growing at (x, y), `tall` px high, leaning the way of `lean` (1 right, -1 left): [its trunk, its crown (a piece of its own, which sways)]. */
function datePalm(r, x, y, tall, lean, secs) {
  const [tx, ty] = [x + lean * tall * 0.16, y - tall * 0.72];
  const line = [
    [x, y],
    [x + lean * tall * 0.01, y - tall * 0.3],
    [x + lean * tall * 0.07, y - tall * 0.55],
    [tx, ty],
  ];
  const w = tall * 0.028;
  let scales = '';
  for (let i = 1; i < 15; i++) {
    const [px, py] = onBezier(line, i / 15);
    const k = w * (1.1 - (i / 15) * 0.35);
    scales += `M${fx(px - k)} ${fx(py - k * 0.7)}L${fx(px)} ${fx(py)}L${fx(px + k)} ${fx(py - k * 0.7)}`;
  }
  const d = `M${fx(x)} ${fx(y)}${curveTo(line)}`;
  const trunk =
    `<path d="M${fx(x - w * 2)} ${fx(y + w * 0.3)}Q${fx(x - w)} ${fx(y - w)} ${fx(x - w * 0.8)} ${fx(y - w * 3)}H${fx(x + w * 0.8)}Q${fx(x + w)} ${fx(y - w)} ${fx(x + w * 2)} ${fx(y + w * 0.3)}Z" style="fill:#8f6440"/>` +
    `<path d="${d}" style="fill:none;stroke:#8f6440;stroke-width:${fx(w * 2)}"/><path d="${d}" transform="translate(${fx(-w * 0.45)} 0)" style="fill:none;stroke:#b98a5a;stroke-width:${fx(w * 0.7)}"/><path d="${scales}" style="fill:none;stroke:#6d4a2e;stroke-width:${fx(w * 0.28)}"/>`;
  const R = tall * 0.36;
  // the dates hang under the crown in bunches
  let dates = '';
  for (const [a, k] of [
    [-150, 0.3],
    [172, 0.34],
    [140, 0.28],
  ])
    for (let i = 0; i < 9; i++) {
      const [px, py] = go(0, 0, a, R * k);
      dates += oval(px + R * between(r, -0.055, 0.055), py + R * between(r, -0.08, 0.1), R * 0.022, R * 0.03);
    }
  const crown = `<path d="${dates}" style="fill:#c2682b"/>${palmCrown(r, R, lean * 0.4, '#6a9a52', '#477a43')}`;
  return [
    trunk,
    rocker(tx, ty, [R * 1.25, R * 1.15, R * 1.25, R * 0.95], crown, { turn: 1.8, secs, delay: r() * secs }),
  ];
}

/** A round tent of pale cloth with red bands and a pennant, standing on (0, 0): 60 across and 56 high. */
const TENT = (() => {
  // the folds of its roof and wall, light and shaded by turns
  const foot = [-29, -20, -10, 1, 11, 21, 29];
  let folds = '';
  for (let i = 0; i < 6; i++) {
    const [a, b] = [foot[i], foot[i + 1]];
    const c = ['#fff3df', '#f6e2c4', '#fff3df', '#f3dcbb', '#ecd0aa', '#e2c096'][i];
    folds += `<path d="M0-45Q${fx(a * 0.26)}-27 ${a}-17Q${fx((a + b) / 2)}-14.500 ${b}-17Q${fx(b * 0.26)}-27 0-45Z" style="fill:${c}"/><path d="M${fx(a * 0.88)}-16.500H${fx(b * 0.88)}V0H${fx(a * 0.88)}Z" style="fill:${c}"/>`;
  }
  let zigzag = 'M-25.500-6';
  for (let i = 1; i <= 17; i++) zigzag += `L${fx(-25.5 + i * 3)} ${i % 2 ? -9 : -6}`;
  return (
    `<ellipse cx="8" cy="0" rx="35" ry="3.200" style="fill:#8f5a30;fill-opacity:.3"/>${folds}<path d="M-25.500-15.500H25.500V-11.500H-25.500Z" style="fill:#7a4a30;fill-opacity:.18"/>` +
    `<path d="${zigzag}M-25.500-3.500H25.500" style="fill:none;stroke:#b9493a;stroke-width:1.500;stroke-linejoin:round"/>` +
    '<path d="M-8 0Q-3-6 0-16Q3-6 8 0Z" style="fill:#6b3f2a"/><path d="M-8 0Q-3-6 0-16Q-7-11-11 0Z" style="fill:#fff8ea"/>' +
    // the bands round its roof
    '<path d="M-19-22.300Q0-17 19-22.300L16.500-24.300Q0-19.500-16.500-24.300ZM-11-28.500Q0-25 11-28.500L9.700-30Q0-27-9.700-30Z" style="fill:#b9493a"/><path d="M-29-17Q-24.500-14.500-20-17Q-15-14.500-10-17Q-4.500-14.500 1-17Q6-14.500 11-17Q16-14.500 21-17Q25-14.500 29-17" style="fill:none;stroke:#b9493a;stroke-width:1.600"/>' +
    '<path d="M0-45V-55" style="stroke:#8f6440;stroke-width:1.300;stroke-linecap:round"/><path d="M.5-55L11-52L.5-48.500Z" style="fill:#1f93a0"/><circle cy="-45" r="1.800" style="fill:#f2c14e"/>'
  );
})();

/** A long low tent of dark woven cloth, its front open on rugs and cushions, standing on (0, 0): 92 across and 34 high. */
const LONG_TENT =
  '<ellipse cx="6" cy="1" rx="50" ry="3.600" style="fill:#8f5a30;fill-opacity:.3"/>' +
  // its ropes
  '<path d="M-36-13L-47 1M36-13L49 1M-18-29L-31-15M20-31L34-14" style="stroke:#a9835a;stroke-width:.8"/>' +
  // inside: its back wall, a rug, cushions and a lamp
  '<path d="M-35 0V-13H36V0Z" style="fill:#5a3226"/><path d="M-29 1L-24-3.500H26L31 1Z" style="fill:#b9493a"/><path d="M-23.500-1H28M-25-2.400H26.500" style="stroke:#f0c765;stroke-width:.7;stroke-dasharray:2 1.400"/><path d="M-20-3Q-22-8-17-8.500Q-11-9-11-3ZM12-3Q11-8 16-8.500Q22-8.500 21-3Z" style="fill:#1f93a0"/><path d="M-13-3Q-14-7.500-9-7.500Q-4-7.500-5-3Z" style="fill:#f2ae3e"/><circle cx="4" cy="-10" r="4.500" style="fill:#ffd98a;fill-opacity:.35"/><path d="M4-15V-12.500M2.600-12.500H5.400L6.200-9.500L4-7.500L1.800-9.500Z" style="fill:#ffe3a0;stroke:#c9923f;stroke-width:.6"/>' +
  // the roof, held up on two poles, with its woven bands
  '<path d="M-38-12C-32-17-25-24-18-30C-10-24-2-23 3-24C9-25 15-28 20-32C27-25 33-18 39-12C35-9.500 31-11 27-12.500C22-9.500 17-10.500 13-12.500C8-9.500 3-10.500-1-12.500C-6-9.500-11-10.500-15-12.500C-20-9.500-25-10.500-28-12.500C-31-10.500-35-9.500-38-12Z" style="fill:#7d4034"/>' +
  '<path d="M20-32C27-25 33-18 39-12C35-9.500 31-11 27-12.500C28-18 25-26 20-32Z" style="fill:#5f2f28"/>' +
  '<path d="M-31-17.500C-20-21-2-17.500 6-18.500C16-19.500 26-20.500 33-17.500M-25-23.500C-14-24.500 0-20.500 7-21.500C14-22.500 21-26 26-25.500" style="fill:none;stroke:#e9c48f;stroke-width:1.500"/><path d="M-18-30V-33M20-32V-35" style="stroke:#a9835a;stroke-width:1.300;stroke-linecap:round"/>';

/** A pool in the sand, `w` px wide, its middle at (x, y), with the sky in it. */
function pool(x, y, w) {
  /** Its outline `k` times its size, `down` px lower: three ovals running into one another. */
  const shape = (k, down = 0) =>
    oval(x - w * 0.16 * k, y + down, w * 0.34 * k, w * 0.09 * k) +
    oval(x + w * 0.13 * k, y + down + w * 0.022, w * 0.37 * k, w * 0.082 * k) +
    oval(x + w * 0.02 * k, y + down - w * 0.03, w * 0.26 * k, w * 0.08 * k);
  return `<path d="${shape(1.07, w * 0.012)}" style="fill:#cf9552"/><path d="${shape(1)}" style="fill:#3d9aa3"/><path d="${shape(0.93, w * 0.012)}" style="fill:#5fbcc0"/><path d="${shape(0.68, w * 0.022)}" style="fill:#93d6d3"/><path d="M${fx(x - w * 0.3)} ${fx(y + w * 0.03)}q${fx(w * 0.08)} ${fx(-w * 0.01)} ${fx(w * 0.16)} 0M${fx(x + w * 0.02)} ${fx(y + w * 0.062)}q${fx(w * 0.06)} ${fx(-w * 0.008)} ${fx(w * 0.12)} 0M${fx(x + w * 0.12)} ${fx(y - w * 0.01)}q${fx(w * 0.08)} ${fx(-w * 0.01)} ${fx(w * 0.17)} 0" style="fill:none;stroke:#fff;stroke-opacity:.85;stroke-width:${fx(w * 0.011)};stroke-linecap:round"/>`;
}

/** A tuft of grass growing at (0, 0), `size` px tall: n blades, by turns in two colours. */
function tuft(r, size, [light, dark], n = 11) {
  const d = ['', ''];
  for (let i = 0; i < n; i++) {
    const a = -52 + (104 * i) / (n - 1) + between(r, -7, 7);
    const [ex, ey] = go(0, 0, a, size * between(r, 0.62, 1) * (1 - Math.abs(a) / 260));
    const [mx, my] = go(0, 0, a * 0.35, size * 0.55);
    const w = size * 0.028;
    d[i % 2] +=
      `M${fx(-w)} 0Q${fx(mx - w)} ${fx(my)} ${fx(ex)} ${fx(ey)}Q${fx(mx + w)} ${fx(my)} ${fx(w)} 0Z`;
  }
  return `<path d="${d[0]}" style="fill:${dark}"/><path d="${d[1]}" style="fill:${light}"/>`;
}

// A fennec, the little fox of the desert, sitting with its feet on (0, 0), in a box from (-34, -86) 70 x 90: its tail, itself, and its ears.
const FENNEC_BOX = '-34 -86 70 90';
const FENNEC_TAIL =
  '<path d="M4-9C14-7 22-10 23.500-18C24-22 25-27 29.500-31C34-26 36.500-19 34.500-11C31.500 0 17 3 5 0Z" style="fill:#e9b877"/><path d="M23.800-20.500C24.500-24 26-28 29.500-31C33-27 35.300-22 35.200-17C32-14.500 26.500-16 23.800-20.500Z" style="fill:#7a5236"/>';
const FENNEC =
  '<ellipse cx="2" cy="0" rx="25" ry="3" style="fill:#8f5a30;fill-opacity:.35"/>' +
  '<path d="M-12 0C-15-14-12-31-2-35C11-33 21-15 17 0Z" style="fill:#f2c88f"/><path d="M3 0C1-11 8-18 14-15C20-11 21-4 18 0Z" style="fill:#e9b877"/><path d="M-10.500-3C-13-15-10-28-3.500-32C2-25 1-9-1-1Z" style="fill:#fff3df"/>' +
  '<path d="M-11 0C-12-6-11-13-9-18M-2 0C-2-6-2-13-3-18" style="fill:none;stroke:#f2c88f;stroke-width:5;stroke-linecap:round"/><path d="M-14 0.500a2.800 2.200 0 0 1 5.600 0ZM-5 0.500a2.800 2.200 0 0 1 5.600 0Z" style="fill:#fff3df"/>' +
  '<path d="M-20-47C-19-55-11-59-4-59C4-59 12-55 13-47C12-41 3-36-4-31.500C-10-36-19-41-20-47Z" style="fill:#f2c88f"/><path d="M-19.500-45C-14-46-8-42-4-36C0-42 7-46 12.500-45C9-39 2-35-4-31.500C-10-35-16-39-19.500-45Z" style="fill:#fff3df"/>' +
  '<ellipse cx="-11" cy="-47" rx="2.300" ry="2.800" style="fill:#2c1a12"/><ellipse cx="4" cy="-47" rx="2.300" ry="2.800" style="fill:#2c1a12"/><circle cx="-11.700" cy="-48" r=".8" style="fill:#fff"/><circle cx="3.300" cy="-48" r=".8" style="fill:#fff"/><path d="M-6.200-36.500Q-4-38-1.800-36.500Q-3-34-4-34Q-5-34-6.200-36.500Z" style="fill:#2c1a12"/>';
/** One of the fennec's big ears: side -1 its left as we see it, 1 its right. */
const fennecEar = (side) =>
  `<g transform="translate(-3.500 0) scale(${side} 1)"><path d="M2-56C3-70 12-80 20-83C25-76 24-61 13.500-50Z" style="fill:#f2c88f"/><path d="M5-57C6.500-68 13-75 18.500-78C21.500-72 20-62 12-54Z" style="fill:#f7c4ab"/></g>`;
/** The fennec with its feet at (x, y), `tall` px high: it swishes its tail and turns an ear now and then. */
function fennec(x, y, tall) {
  const [w, h] = [(tall * 70) / 90, tall];
  const at = [x - (w * 34) / 70, y - (h * 86) / 90, w, h, FENNEC_BOX];
  return (
    sprite('bn-brush', ...at, FENNEC_TAIL, { 'transform-origin': '63% 89%' }) +
    sprite('bn-ear', ...at, fennecEar(-1), {
      'transform-origin': '34% 36%',
      '--turn': '-9deg',
      '--delay': '-2s',
    }) +
    sprite('bn-ear', ...at, fennecEar(1), {
      'transform-origin': '53% 36%',
      '--turn': '12deg',
      '--delay': '-5.5s',
    }) +
    stays(sprite('bg-shape', ...at, FENNEC))
  );
}

/** A bird soaring, seen from below, in a 40 x 16 box. */
const SOARER =
  '<svg viewBox="0 0 40 16"><path d="M.6 4.500C6 1.500 12 2.400 16.800 5.600L18.300 4L20 2.800L21.700 4L23.200 5.600C28 2.400 34 1.500 39.400 4.500L36.500 4.900L37.800 6.200L34.700 6L35.500 7.300L32.500 6.900C29.500 7.700 25.500 9.600 22 11.300L23.400 14.800L20 14L16.600 14.800L18 11.300C14.500 9.600 10.500 7.700 7.500 6.900L4.500 7.300L5.300 6L2.200 6.200L3.500 4.900Z" style="fill:#8a5f45"/></svg>';

// The camels' cloths: [cloth, its band].
const CLOTHS = [
  ['#b9493a', '#f0c765'],
  ['#1f93a0', '#fbe6c2'],
  ['#d98a2b', '#8f3527'],
  ['#8b4a7e', '#f0c765'],
];
/** One camel, `ch` px tall, its left and top at (x, y), taking a step every `pace` seconds, `late` seconds into it. cloth: which of CLOTHS it wears. */
function camelAt(x, y, ch, pace, late, cloth = 0) {
  const legs = CAMEL_LEGS.map(
    (d, pair) =>
      `<svg class="bn-leg" viewBox="0 0 40 30" style="--a:${CAMEL_SWING}deg;--hip:${fx(CAMEL_HIP * 100)}%;--d:${fx(pace)}s;--delay:${fx(-late - pair * pace * 0.5)}s"><path d="${d}" style="fill:${pair ? '#9b6b4c' : '#7c513a'}"/></svg>`
  );
  return `<i class="bn-camel" style="left:${fx(x)}px;top:${fx(y)}px;width:${fx((ch * 40) / 30)}px;height:${fx(ch)}px"><svg viewBox="0 0 40 30" style="overflow:visible"><ellipse cx="22" cy="29.300" rx="17" ry="1.500" style="fill:#8f5a30;fill-opacity:.32"/></svg>${legs[0]}<svg viewBox="0 0 40 30">${camelArt(CLOTHS[cloth % 4])}</svg>${legs[1]}</i>`;
}

/** n camels in a line, `ch` px tall, crossing `W` px in `cross` seconds with their feet at y. M: 100vmin in px. */
function caravan(n, ch, y, W, M, cross) {
  const cw = (ch * 40) / 30;
  // They walk rather than slide: while a foot is down it is carried back
  // exactly as fast as the camel moves forward, so it stays where it was
  // put. That fixes how long a step takes: a foot goes from full forward to
  // full back in half of it. (The caravan travels the screen's width and
  // 44vmin more: see bn-cross.)
  const reach = 2 * CAMEL_LEG * ch * Math.tan((CAMEL_SWING * Math.PI) / 180);
  const pace = (2 * reach * cross) / (W + M * 0.44);
  let camels = '';
  // (each camel a little out of step with the one in front)
  for (let i = 0; i < n; i++)
    camels += camelAt(i * cw * 1.25, i % 2 ? ch * 0.03 : 0, ch, pace, pace * i * 0.29, n - 1 - i);
  return el(
    'bn-caravan',
    {
      top: `${fx(y - ch * 0.94)}px`,
      width: `${fx(cw * n * 1.25)}px`,
      height: `${fx(ch)}px`,
      '--d': `${cross}s`,
      '--rs': 0.55,
    },
    camels
  );
}

/**
 * Dunes: a desert in the morning: a pale sun, a town of mud brick on the
 * horizon, dune after dune with their crests winding down, a line of camels
 * crossing, tents and palms by a pool, and a fennec in the grass close by.
 */
function dunes(r) {
  const { W, H, M, wide } = view();
  const hz = H * (wide ? 0.4 : 0.42); // the horizon
  const D = H - hz;
  const sun = [W * (wide ? 0.2 : 0.22), H * 0.15];
  let art =
    '<defs>' +
    `<radialGradient id="bn-sun" cx="${fx(sun[0])}" cy="${fx(sun[1])}" r="${fx(Math.max(W, H) * 0.6)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff7da" stop-opacity=".95"/><stop offset=".25" stop-color="#ffe9b5" stop-opacity=".5"/><stop offset="1" stop-color="#ffe9b5" stop-opacity="0"/></radialGradient>` +
    '</defs>' +
    `<rect width="${fx(W)}" height="${fx(H)}" style="fill:url(#bn-sun)"/>`;
  // long thin clouds, high up
  let clouds = '';
  for (let i = 0; i < 6; i++) {
    const [x, y, q] = [W * ((i * 0.618 + 0.3) % 1), H * between(r, 0.04, 0.3), M * between(r, 0.2, 0.42)];
    clouds += `M${fx(x - q)} ${fx(y)}Q${fx(x - q * 0.2)} ${fx(y - q * 0.09)} ${fx(x + q)} ${fx(y - q * 0.03)}Q${fx(x + q * 0.1)} ${fx(y + q * 0.045)} ${fx(x - q)} ${fx(y)}Z`;
  }
  art += `<path d="${clouds}" style="fill:#fffaf0;fill-opacity:.4"/><circle cx="${fx(sun[0])}" cy="${fx(sun[1])}" r="${fx(M * 0.085)}" style="fill:#fffbe9"/>`;
  // bare hills on the horizon, pale with distance, and the town in front of them
  for (const [colour, top, n, k] of [
    ['#f0d9c3', 0.13, 5, 0.6],
    ['#ecceb1', 0.08, 7, 1.7],
  ]) {
    const pts = [];
    const steps = Math.max(5, Math.round((W / M) * n));
    for (let i = 0; i <= steps; i++)
      pts.push([
        (W * i) / steps,
        hz - M * top * (0.35 + 0.65 * Math.abs(Math.sin(i * 1.9 + k))) * between(r, 0.7, 1.1),
      ]);
    art += land(pts, W, H, colour);
  }
  const town = [W * (wide ? 0.77 : 0.72), hz + D * 0.035, M * (wide ? 0.34 : 0.4)];
  art += kasbah(...town);
  for (const [k, s] of [
    [-0.6, 0.1],
    [-0.52, 0.075],
    [0.55, 0.085],
    [0.63, 0.11],
  ]) {
    const [px, s0] = [town[0] + town[2] * k, town[2] * s * 2.4];
    art += `<path d="M${fx(px)} ${fx(town[1])}Q${fx(px + s0 * 0.06)} ${fx(town[1] - s0 * 0.5)} ${fx(px + s0 * 0.12)} ${fx(town[1] - s0 * 0.7)}" style="fill:none;stroke:#c9a583;stroke-width:${fx(s0 * 0.07)}"/><g transform="translate(${fx(px + s0 * 0.12)} ${fx(town[1] - s0 * 0.7)})">${palmCrown(r, s0 * 0.42, 0.3, '#b9b98a', '#a5aa7c')}</g>`;
  }
  // (sand that lies up against the foot of it all, where the dune in front dips)
  {
    const [tx, ty, tw] = town;
    /** A place in it: across in parts of the town's width, and up in parts of the same. */
    const at = (a, b) => `${fx(tx + tw * a)} ${fx(ty - tw * b)}`;
    art += `<path d="M${at(-0.95, -0.03)}C${at(-0.8, 0.02)} ${at(-0.62, 0.045)} ${at(-0.48, 0.03)}S${at(-0.2, 0.015)} ${at(-0.06, 0.035)}S${at(0.24, 0.01)} ${at(0.36, 0.03)}S${at(0.62, 0.05)} ${at(0.74, 0.03)}S${at(0.9, 0)} ${at(1.05, -0.03)}V${fx(ty + tw * 0.3)}H${fx(tx - tw * 0.95)}Z" style="fill:#ecceb1"/>`;
  }
  const { rows, peaks } = duneRows(r, W, H, hz, 'sand-dune');
  // the caravan walks between the second row and the third
  const path = hz + D * 0.36;
  const behind = art + rows[0] + rows[1];

  let h =
    el('bg-glow', { background: 'linear-gradient(#b4dcea, #dcebe2 22%, #fdecc9 36%, #fbdcae 44%)' }) +
    screen(behind);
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
        width: `${fx(6 + i * 2.6)}vmin`,
        height: `${fx((6 + i * 2.6) * 0.4)}vmin`,
        '--dx': `${fx(between(r, -30, -14))}vmin`,
        '--dy': `${fx(between(r, -4, 6))}vmin`,
        '--d': `${fx(between(r, 16, 24))}s`,
        '--delay': `${fx(-r() * 20)}s`,
      },
      SOARER
    );
  }
  /** Sand blowing off the crests of the dunes in rows `from` to `to` (0: the farthest). */
  const plumes = (from, to) => {
    for (const [i, [x, y, row]] of peaks.entries()) {
      if (row < from || row > to || i % 2 || x < 0 || x > W) continue;
      const w = M * (0.12 + row * 0.05);
      h += el('bn-wisp', {
        left: `${fx(x)}px`,
        top: `${fx(y - w * 0.09)}px`,
        width: `${fx(w)}px`,
        height: `${fx(w * 0.14)}px`,
        ...timing(r, 5, 9),
      });
    }
  };
  plumes(0, 1);
  h += caravan(4, M * 0.075, path, W, M, 130);

  // ---- close by: the oasis, the near dunes, and what grows on them ----
  let front = rows[2];
  // (smaller on a tablet and in a square window, or its palms and tents would hide the caravan)
  const oasis = {
    x: W * (wide ? 0.2 : 0.27),
    y: hz + D * (wide ? 0.63 : 0.6),
    s: M * (wide ? 0.3 : 0.4 * Math.max(0.6, Math.min(1, H / W / 2))),
  };
  let crowns = '';
  /** Plant a palm at the oasis: where (in parts of its size), how tall, which way it leans. */
  const palm = (dx, dy, tall, lean, secs) => {
    const [trunk, crown] = datePalm(
      r,
      oasis.x + oasis.s * dx,
      oasis.y + oasis.s * dy,
      oasis.s * tall,
      lean,
      secs
    );
    front += trunk;
    crowns += crown;
  };
  /**
   * Put a tent up there (`what`, drawn `across` units wide), (dx, dy) from the oasis's middle and
   * `size` wide, all three in parts of the oasis's own size.
   */
  const pitch = (dx, dy, size, what, across) =>
    (front += put(what, oasis.x + oasis.s * dx, oasis.y + oasis.s * dy, (oasis.s * size) / across));
  palm(-0.42, -0.1, 0.82, -1, 6);
  pitch(0.95, -0.14, 0.4, TENT, 60);
  palm(-0.2, -0.13, 1, 0.8, 7.2);
  pitch(0.6, -0.01, 0.66, LONG_TENT, 92);
  front += pool(oasis.x, oasis.y, oasis.s * 0.92);
  let grass = '';
  for (const [dx, dy, s] of [
    [-0.5, 0.02, 0.12],
    [-0.4, 0.09, 0.1],
    [0.44, 0.07, 0.11],
    [0.5, 0.01, 0.13],
    [-0.1, -0.11, 0.09],
    [0.12, -0.11, 0.1],
  ])
    grass += put(
      tuft(r, 100, ['#8fae58', '#5f8a45']),
      oasis.x + oasis.s * dx,
      oasis.y + oasis.s * dy,
      (oasis.s * s) / 100
    );
  front += grass;
  palm(0.36, 0.09, 0.68, 1, 5.4);
  front += rows[3];
  // stones and dry grass on the nearest sand, and a prickly pear
  let [stones, tops] = ['', ''];
  for (let i = 0; i < Math.round((W / M) * 7); i++) {
    const [x, y, q] = [
      W * ((i * 0.618 + 0.13) % 1),
      H - D * between(r, 0.01, 0.1),
      M * between(r, 0.008, 0.018),
    ];
    stones += oval(x, y, q, q * 0.6);
    tops += oval(x - q * 0.2, y - q * 0.2, q * 0.6, q * 0.3);
  }
  front += `<path d="${stones}" style="fill:#a9693a"/><path d="${tops}" style="fill:#d99f68"/>`;
  const pear = M * (wide ? 0.13 : 0.15);
  const plants = [];
  let near = ''; // (what's nearer than the tumbleweed's way: it goes by behind this)
  const DRY = [
    ['#d9bd6b', '#a98a45'],
    ['#c9b765', '#94803f'],
  ];
  for (const [fxx, up, s, moves] of [
    [0.03, 0.1, 0.15, true],
    [0.11, 0.035, 0.11, false],
    [wide ? 0.955 : 0.97, 0.12, 0.13, true],
    [wide ? 0.72 : 0.56, 0.03, 0.09, false],
    [0.4, 0.02, 0.08, false],
  ]) {
    const [x, y, size] = [W * fxx, H - D * up, M * s];
    const inner = tuft(r, size, pick(r, DRY), 13);
    const shade = `<path d="${oval(x + size * 0.2, y, size * 0.5, size * 0.07)}" style="fill:#8f5a30;fill-opacity:.3"/>`;
    if (moves) {
      front += shade;
      plants.push(
        rocker(x, y, [size * 0.95, size * 1.05, size * 0.95, size * 0.06], inner, {
          turn: 3,
          secs: between(r, 3.6, 5),
          delay: r() * 4,
        })
      );
    } else near += `${shade}<g transform="translate(${fx(x)} ${fx(y)})">${inner}</g>`;
  }
  const cactusAt = [W * (wide ? 0.24 : 0.2), H - D * (wide ? 0.05 : 0.03)];
  near += `<path d="${oval(cactusAt[0] + pear * 0.2, cactusAt[1], pear * 0.42, pear * 0.05)}" style="fill:#8f5a30;fill-opacity:.3"/>${put(`<g transform="translate(-30 -51)">${PRICKLY_PEAR}</g>`, ...cactusAt, pear / 60)}`;
  const top = Math.min(...peaks.filter(([, , row]) => row > 1).map(([, y]) => y), oasis.y - oasis.s);
  h += strip(front, top - 4) + crowns + plants.join('');
  plumes(2, 3);
  // a tumbleweed bowling across the foreground now and then
  h += el(
    'bn-roll',
    {
      top: `${fx(H - D * 0.1 - M * 0.07)}px`,
      width: `${fx(M * 0.07)}px`,
      height: `${fx(M * 0.07)}px`,
      '--d': '34s',
    },
    `<div class="bn-spin" style="--sd:2.4s">${tumbleweed(r)}</div>`
  );
  h += '<div class="bg-full bn-between"></div>'; // (the win's tumbleweeds go here)
  // nearer than those: the cactus, some of the grass, and the fennec
  h += stays(strip(near, cactusAt[1] - pear * 0.95));
  const fox = [W * 0.86, H - D * (wide ? 0.05 : 0.035), M * (wide ? 0.21 : 0.23)];
  h += fennec(...fox);
  // where the win's flowers don't come up, so that they hide nobody: [left, top, right, bottom]
  layout.dunes = {
    hz,
    keep: [
      [oasis.x - oasis.s * 0.8, oasis.y - oasis.s * 0.95, oasis.x + oasis.s * 1.2, oasis.y + oasis.s * 0.13],
      [0, path - M * 0.08, W, path + M * 0.01],
      [fox[0] - fox[2] * 0.4, fox[1] - fox[2], fox[0] + fox[2] * 0.42, fox[1]],
    ],
  };
  return h;
}

// The flowers that come up in the desert's win: petals, heart.
const DESERT_BLOOMS = [
  ['#f0628a', '#ffe08a'],
  ['#f59a3c', '#8f3527'],
  ['#a06bd6', '#ffe08a'],
  ['#ffd23e', '#c9762f'],
  ['#fff4e6', '#f2ae3e'],
];
/** A patch of flowers about (0, 0), `w` px wide: `n` of them on short stems, of two kinds. */
function bloomPatch(r, w, n, kinds) {
  let [stems, leaves] = ['', ''];
  const heads = [];
  for (let i = 0; i < n; i++) {
    const [x, y] = [w * 0.42 * (((i + 0.5) / n) * 2 - 1), w * between(r, -0.13, 0)];
    const [tall, lean] = [w * between(r, 0.09, 0.2), w * between(r, -0.03, 0.03)];
    stems += `M${fx(x)} ${fx(y)}Q${fx(x)} ${fx(y - tall * 0.6)} ${fx(x + lean)} ${fx(y - tall)}`;
    leaves +=
      oval(x - w * 0.022, y - tall * 0.25, w * 0.034, w * 0.011, 32) +
      oval(x + w * 0.022, y - tall * 0.32, w * 0.034, w * 0.011, -32);
    heads.push([x + lean, y - tall, w * between(r, 0.036, 0.05), kinds[i % 3 ? 0 : 1]]);
  }
  heads.sort((a, b) => a[1] - b[1]);
  let h = '';
  for (const [x, y, q, [petal, heart]] of heads) {
    const turn = r() * 72;
    let d = '';
    for (let k = 0; k < 5; k++)
      d += oval(...go(x, y, turn + k * 72, q * 0.62), q * 0.46, q * 0.62, turn + k * 72);
    h += `<path d="${d}" style="fill:${petal}"/><path d="${ring(x, y, q * 0.34)}" style="fill:${heart}"/>`;
  }
  return `<path d="${stems}" style="fill:none;stroke:#5f8a45;stroke-width:${fx(w * 0.009)};stroke-linecap:round"/><path d="${leaves}" style="fill:#7ba253"/>${h}`;
}

/** Win: a warm wind streams across, and behind it the desert comes into flower (the camels hurry, the sand flies). */
function dunesWin(r, W, H) {
  const M = Math.min(W, H);
  const { hz, keep } = layout.dunes;
  let h = '';
  // patches of flowers, small far off and big close by, coming up from the left to the right
  for (let row = 0; row < 8; row++) {
    const t = 0.14 + row * 0.118; // (how near)
    const w = M * (0.13 + t * 0.26);
    const n = Math.max(2, Math.round(W / (w * 1.6)));
    for (let i = 0; i < n; i++) {
      let [x, y] = [0, 0];
      let clear = false;
      for (let tries = 0; tries < 6 && !clear; tries++) {
        x = (W * (i + 0.5 + between(r, -0.3, 0.3) + (row % 2 ? 0.25 : -0.2))) / n;
        y = hz + (H - hz) * (t + between(r, -0.05, 0.05));
        clear = !keep.some(
          ([x0, y0, x1, y1]) => x + w * 0.45 > x0 && x - w * 0.45 < x1 && y > y0 && y - w * 0.36 < y1
        );
      }
      if (!clear) continue;
      const kinds = [pick(r, DESERT_BLOOMS), pick(r, DESERT_BLOOMS)];
      h += sprite(
        'bn-bloom',
        x - w / 2,
        y - w * 0.42,
        w,
        w * 0.46,
        `${fx(-w / 2)} ${fx(-w * 0.42)} ${fx(w)} ${fx(w * 0.46)}`,
        bloomPatch(r, w, 9 + Math.floor(r() * 4), kinds),
        {
          '--t': `${fx(0.4 + (x / W) * 1.1 + r() * 0.15)}s`,
          '--turn': deg(between(r, 1.2, 2.4) * (r() < 0.5 ? -1 : 1)),
        }
      );
    }
  }
  // the wind: grains and streaks of sand, a gust at a time
  for (let i = 0; i < 9; i++) {
    const [w, tall] = [M * 0.7, M * 0.2];
    let [streaks, grains] = ['', ''];
    for (let k = 0; k < 5; k++) {
      const [x, y, long] = [w * r() * 0.7, tall * between(r, 0.06, 0.94), w * between(r, 0.14, 0.3)];
      streaks += `M${fx(x)} ${fx(y)}q${fx(long / 2)} ${fx(-tall * 0.05)} ${fx(long)} 0`;
    }
    for (let k = 0; k < 9; k++)
      grains += ring(w * r(), tall * between(r, 0.06, 0.94), M * between(r, 0.003, 0.007));
    h += sprite(
      'bn-gale',
      -w,
      H * (0.14 + ((i * 0.618) % 1) * 0.72),
      w,
      tall,
      `0 0 ${fx(w)} ${fx(tall)}`,
      `<path d="${streaks}" style="fill:none;stroke:#fff3d9;stroke-width:${fx(M * 0.005)};stroke-linecap:round"/><path d="${grains}" style="fill:#fff3d9"/>`,
      {
        '--dy': `${fx(H * between(r, -0.08, 0.06))}px`,
        '--far': `${fx(W + w)}px`,
        '--t': `${fx(i * 0.2)}s`,
        '--d': `${fx(between(r, 1.3, 1.9))}s`,
      }
    );
  }
  let weeds = '';
  for (let i = 0; i < 3; i++) {
    const s = M * between(r, 0.06, 0.09);
    weeds += el(
      'bx-gust',
      {
        top: `${fx(H * between(r, 0.6, 0.92) - s)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        '--dy': `${fx(between(r, -4, 4))}vh`,
        '--t': `${fx(0.2 + i * 0.6)}s`,
        '--d': `${fx(between(r, 1.8, 2.6))}s`,
      },
      `<div class="bn-spin" style="--sd:${fx(between(r, 0.5, 0.8))}s">${tumbleweed(r)}</div>`
    );
  }
  // (the tumbleweeds go behind the fennec: see SCENE_WINS)
  return [weeds, h];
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
  'M0 -10L1.3 -7.1L3 -7.9L2.5 -3.9L5.3 -6.4L5.9 -5L9.4 -5.8L8.1 -3L9.7 -1.8L5.3 1.2L6.6 2.4L8.6 3.4L6 4.5L5.6 6L0.9 4.7L-0.9 4.7L-5.6 6L-6 4.5L-8.6 3.4L-6.6 2.4L-5.3 1.2L-9.7 -1.8L-8.1 -3L-9.4 -5.8L-5.9 -5L-5.3 -6.4L-2.5 -3.9L-3 -7.9L-1.3 -7.1Z',
  'M0-10C2-9 3-8 2.6-6.4 5-7 6.4-5 5-3.2 7.6-3 8-.4 6 .8 8 2 7 4.6 4.6 4.4 5 7 2.6 8 0 10-2.6 8-5 7-4.6 4.4-7 4.6-8 2-6 .8-8-.4-7.6-3-5-3.2-6.4-5-5-7-2.6-6.4-3-8-2-9 0-10Z',
  'M0-10C5-6 6 2 0 10-6 2-5-6 0-10Z',
];

/** A maple leaf about (0, 0), some 20 units across, in one of the autumn colours. */
const leafArt = (color) =>
  `<path d="${LEAF_SHAPES[0]}" style="fill:${color}"/>` +
  '<path d="M0 10.5V-7.4M0 4.6 6.6-3.6M0 4.6-6.6-3.6M0 4.6 5.8 4M0 4.6-5.8 4" style="fill:none;stroke:#000;stroke-opacity:.22;stroke-width:.75;stroke-linecap:round"/>';
/** That leaf as a picture by itself. */
const leaf = (color) => `<svg viewBox="-12 -12 24 24">${leafArt(color)}</svg>`;

/**
 * A tree trunk, from its roots at (x, foot) up past the top of the screen, w
 * wide, its top `lean` px to one side. side: which side the sun is on (1: its
 * right), which is painted in the colour `lit`; bark: how many lines of bark
 * it has; spread: how far its roots reach out.
 */
function trunk(r, { x, w, foot, lean, fill, lit, side, bark = 0, spread = 1 }) {
  /** A point: `u` trunk widths across from its middle, `v` widths up from its foot. */
  const at = (u, v) => `${fx(x + u * w)} ${fx(foot - v * w)}`;
  /** One of its edges (q: -1 the left, 1 the right; or in between), from above the roots up to the top. */
  const edge = (q) => [
    `${fx(x + q * w * 0.51)} ${fx(foot * 0.9)}`,
    `${fx(x + q * w * 0.5 + lean * 0.3)} ${fx(foot * 0.5)}`,
    `${fx(x + lean + q * w * 0.275)} -4`,
  ];
  const [a1, a2, a3] = edge(-1);
  const [b1, b2, b3] = edge(1);
  const [c1, c2, c3] = edge(side);
  const [d1, d2, d3] = edge(side * 0.5);
  const out = 0.5 + spread * 0.8; // how far out its roots end
  let lines = '';
  for (let i = 0; i < bark; i++) {
    const u = -0.32 + (i / Math.max(1, bark - 1)) * 0.6;
    const y = between(r, 0.08, 0.62) * foot;
    const long = between(r, 0.12, 0.28) * foot;
    const [x0, x1] = [y, y + long].map(
      (v) => trunkAt({ x, w, foot, lean }, v) + u * w * (0.6 + (v / foot) * 0.4)
    );
    lines += `M${fx(x0)} ${fx(y)}Q${fx((x0 + x1) / 2 + w * between(r, -0.05, 0.05))} ${fx(y + long * 0.5)} ${fx(x1)} ${fx(y + long)}`;
  }
  return (
    `<path d="M${at(-out, -0.12)}C${at(-0.86, 0.04)} ${at(-0.58, 0.4)} ${at(-0.52, 1)}C${a1} ${a2} ${a3}L${b3}C${b2} ${b1} ${at(0.52, 1)}` +
    `C${at(0.58, 0.4)} ${at(0.86, 0.04)} ${at(out, -0.14)}Q${at(0.76, -0.08)} ${at(0.5, -0.3)}Q${at(0.2, -0.07)} ${at(-0.06, -0.34)}Q${at(-0.4, -0.05)} ${at(-out, -0.12)}Z" style="fill:${fill}"/>` +
    `<path d="M${at(side * out, -0.13)}C${at(side * 0.86, 0.04)} ${at(side * 0.58, 0.4)} ${at(side * 0.52, 1)}C${c1} ${c2} ${c3}L${d3}C${d2} ${d1} ${at(side * 0.27, 1)}C${at(side * 0.34, 0.42)} ${at(side * 0.66, 0.06)} ${at(side * out, -0.13)}Z" style="fill:${lit}"/>` +
    (lines &&
      `<path d="${lines}" style="fill:none;stroke:${lit};stroke-width:${fx(w * 0.024)};stroke-linecap:round"/>`)
  );
}
/** Where the middle of a trunk (as given to `trunk`) is, y px down the screen. */
function trunkAt({ x, w, foot, lean }, y) {
  /** How far down (or across) a curve is, t of the way along: from a to d, bent towards b and c. */
  const on = (t, a, b, c, d) =>
    (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d;
  let [low, high] = [0, 1];
  for (let i = 0; i < 14; i++) {
    const t = (low + high) / 2;
    if (on(t, foot - w, foot * 0.9, foot * 0.5, -4) > y) low = t;
    else high = t;
  }
  return on(low, x, x, x + lean * 0.3, x + lean);
}
/** A point of a curve from p0 to p1 that bends towards c, t (0 to 1) of the way along. */
const onCurve = ([p0, c, p1], t) =>
  [0, 1].map((k) => (1 - t) ** 2 * p0[k] + 2 * (1 - t) * t * c[k] + t * t * p1[k]);
/** A bough along a curve ([p0, c, p1], see onCurve), w0 wide where it starts and w1 at its end. */
function bough(curve, w0, w1, fill) {
  const [p0, c, p1] = curve;
  const sides = [[], []];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const [x, y] = onCurve(curve, t);
    const [dx, dy] = [0, 1].map((k) => (1 - t) * (c[k] - p0[k]) + t * (p1[k] - c[k]));
    const k = (w0 + (w1 - w0) * t) / 2 / Math.hypot(dx, dy);
    sides[0].push([x - dy * k, y + dx * k]);
    sides[1].unshift([x + dy * k, y - dx * k]);
  }
  return poly(sides.flat(), `fill:${fill}`);
}

/** A toadstool growing at (0, 0), 30 tall, its red cap spotted with white. */
const TOADSTOOL =
  '<ellipse cy="0" rx="9" ry="1.8" style="fill:#1c0d08;fill-opacity:.45"/>' +
  '<path d="M-3 0C-3.6 -5 -2.6 -10 -2.2 -16H2.2C2.6 -10 3.6 -5 3 0Q0 1.6 -3 0Z" style="fill:#f3e3c8"/><path d="M.6 -16H2.2C2.6 -10 3.6 -5 3 0Q2 .7 .8 .8C1.6 -5 1 -10 .6 -16Z" style="fill:#c9a47c"/>' +
  '<path d="M-4.4 -13.6Q0 -10.6 4.4 -13.6L3 -16H-3Z" style="fill:#e8d2b0"/>' +
  '<path d="M-13 -16C-13 -25 -7 -30.4 0 -30.4C7 -30.4 13 -25 13 -16C9 -13.6 -9 -13.6 -13 -16Z" style="fill:#d8392c"/><path d="M4 -29.6C9.4 -27.6 13 -22.6 13 -16C11 -14.8 7 -14.3 3 -14.2C7.6 -18.6 8 -24.6 4 -29.6Z" style="fill:#a5241f"/>' +
  `<path d="${oval(-6.4, -21.6, 2.3, 1.8)}${oval(1.4, -26, 2.4, 1.7)}${oval(6.4, -19.4, 1.9, 1.6)}${oval(-1.2, -18.6, 1.8, 1.3)}${oval(-10, -17, 1.2, 1)}" style="fill:#fff4e4"/>`;

/** A fox sitting on (0, 0) looking at us, 58 tall; its tail is FOX_TAIL, drawn by itself so that it can swish. */
const FOX =
  '<path d="M-12.4 0C-16 -7 -14 -17 -8.6 -25C-5 -29.6 5 -29.6 8.6 -25C14 -17 16 -7 12.4 0Q0 2.8 -12.4 0Z" style="fill:#d9692c"/>' +
  '<path d="M-12.6 .2C-16 -6 -13 -12.4 -8.6 -12.4C-5 -12 -4 -6 -5.4 .9Q-9 1.2 -12.6 .2ZM12.6 .2C16 -6 13 -12.4 8.6 -12.4C5 -12 4 -6 5.4 .9Q9 1.2 12.6 .2Z" style="fill:#c2571f"/>' +
  // its white bib, and its dark stockings
  '<path d="M0 -30C7 -28 8.4 -18 5.4 -8.6L3 -11.4L1.8 -7L0 -10L-1.8 -7L-3 -11.4L-5.4 -8.6C-8.4 -18 -7 -28 0 -30Z" style="fill:#fff0dc"/>' +
  '<path d="M-6.4 -11C-6.6 -6 -6.2 -3 -7 .6C-6.4 2.4 -1.6 2.4 -1 .8C-1.6 -3 -1.2 -7 -1.6 -10.6C-3 -8.6 -5 -9 -6.4 -11ZM6.4 -11C6.6 -6 6.2 -3 7 .6C6.4 2.4 1.6 2.4 1 .8C1.6 -3 1.2 -7 1.6 -10.6C3 -8.6 5 -9 6.4 -11Z" style="fill:#4f2a1f"/>' +
  // ears, dark at the back and pink inside
  '<path d="M-13 -40.6C-13.6 -47 -13 -53 -11.6 -58C-7.4 -55.4 -4 -51 -2.6 -45.6ZM13 -40.6C13.6 -47 13 -53 11.6 -58C7.4 -55.4 4 -51 2.6 -45.6Z" style="fill:#d9692c"/><path d="M-12.7 -51.6C-12.5 -54 -12.1 -56 -11.6 -58C-9.4 -56.6 -7.6 -55 -6.2 -53Q-9 -51 -12.7 -51.6ZM12.7 -51.6C12.5 -54 12.1 -56 11.6 -58C9.4 -56.6 7.6 -55 6.2 -53Q9 -51 12.7 -51.6Z" style="fill:#4f2a1f"/><path d="M-11.2 -43C-11.4 -47 -11 -50 -10.4 -52.4C-8 -50.8 -6 -48.4 -5 -45.6ZM11.2 -43C11.4 -47 11 -50 10.4 -52.4C8 -50.8 6 -48.4 5 -45.6Z" style="fill:#7a3b2c"/>' +
  // the head: a pointed face with white cheeks
  '<path d="M0 -26.6C-3.4 -27.4 -5 -30.4 -9 -32.2C-12.4 -33.8 -15 -35.2 -17 -38.4L-13.8 -38.8C-14 -44.6 -7.6 -48.6 0 -48.6C7.6 -48.6 14 -44.6 13.8 -38.8L17 -38.4C15 -35.2 12.4 -33.8 9 -32.2C5 -30.4 3.4 -27.4 0 -26.6Z" style="fill:#e67a35"/>' +
  '<path d="M0 -26.6C-3.4 -27.4 -5 -30.4 -9 -32.2C-12.4 -33.8 -15 -35.2 -17 -38.4L-13.8 -38.8C-9 -39.2 -4.6 -37 -2.4 -32.6Q0 -31 2.4 -32.6C4.6 -37 9 -39.2 13.8 -38.8L17 -38.4C15 -35.2 12.4 -33.8 9 -32.2C5 -30.4 3.4 -27.4 0 -26.6Z" style="fill:#fff0dc"/>' +
  '<path d="M-2.4 -31.2C-1.4 -32.4 1.4 -32.4 2.4 -31.2C2.2 -29.6 1 -28.4 0 -28.2C-1 -28.4 -2.2 -29.6 -2.4 -31.2Z" style="fill:#2b1712"/><path d="M-3.4 -27.9Q-1.4 -26.8 0 -28.2Q1.4 -26.8 3.4 -27.9" style="fill:none;stroke:#2b1712;stroke-width:.7;stroke-linecap:round"/>' +
  '<path d="M-8.6 -39.4C-7.4 -41.6 -4.6 -41.4 -3.8 -38.8C-5.2 -37.6 -7.4 -37.8 -8.6 -39.4ZM8.6 -39.4C7.4 -41.6 4.6 -41.4 3.8 -38.8C5.2 -37.6 7.4 -37.8 8.6 -39.4Z" style="fill:#2b1712"/><path d="M-6.8 -40.2h.01M5.4 -40.2h.01" style="stroke:#fff;stroke-width:1.2;stroke-linecap:round"/>';
// The fox's tail, from where it sits at (0, 0) round to its right: thick, and white at its tip.
const FOX_TAIL =
  '<path d="M4 0C10 3.4 24 4 29 -6C33 -15 29 -25 21 -29C22.6 -22 19.6 -17.6 15 -14C10 -10 6 -7 4 0Z" style="fill:#c95f26"/><path d="M8 -2C14 .6 23 0 26.4 -7C29 -13.4 27.6 -20 24 -25C24 -18 20.6 -14 16.4 -10.6C12.6 -7.6 9.6 -5.4 8 -2Z" style="fill:#e67a35"/>' +
  '<path d="M21 -29C29 -25 33 -15 29.6 -7.4L27 -12.4L25.6 -8.8L23.4 -14.4L20.8 -11.8L19.4 -17.6C21.8 -20.6 22.4 -24.4 21 -29Z" style="fill:#fff0dc"/>';

/** Autumn: a wood in low sun: tall trunks, a canopy turning, light between the trees, a fox in the leaves, and more leaves coming down. */
function autumn(r) {
  const { W, H, M, wide } = view();
  const sun = [W * 0.68, H * 0.34];
  let h =
    defs(
      `<radialGradient id="bn-low" cx="${fx(sun[0])}" cy="${fx(sun[1])}" r="${fx(Math.max(W, H) * 0.62)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffd48a" stop-opacity=".75"/><stop offset=".3" stop-color="#f6a04a" stop-opacity=".38"/><stop offset="1" stop-color="#f6a04a" stop-opacity="0"/></radialGradient>` +
        lin('bn-floor', [
          [0, '#7a4326'],
          [0.35, '#57301f'],
          [1, '#3a1f17'],
        ]) +
        rad('bn-sunpatch', [
          [0, '#ffb45c', 0.55],
          [1, '#ffb45c', 0],
        ]) +
        LEAF_SHAPES.map((d, i) => `<path id="bn-leaf${i}" d="${d}"/>`).join('')
    ) + el('bg-glow', { background: 'linear-gradient(#8a4b28, #7a4026 35%, #5e3122 70%, #45241b)' });
  /** A trunk with the sun on the side of it that faces it. */
  const tree = (t) => trunk(r, { lean: between(r, -t.w, t.w), side: t.x < sun[0] ? 1 : -1, ...t });
  // the forest floor rises a little to each side
  const floorY = H * 0.84;
  /** How far down the floor begins at x. */
  const ground = (x) => {
    const t = x / W;
    return (
      (1 - t) ** 2 * (floorY - M * 0.04) + 2 * t * (1 - t) * (floorY + M * 0.05) + t * t * (floorY - M * 0.05)
    );
  };
  // trees far back, faint in the haze, their roots just over the edge of it
  let far = `<rect width="${fx(W)}" height="${fx(H)}" style="fill:url(#bn-low)"/>`;
  for (let x = between(r, 0, M * 0.08); x < W; x += M * between(r, 0.07, 0.15)) {
    const w = M * between(r, 0.012, 0.028);
    far += tree({ x, w, foot: ground(x) - w * 0.1, fill: '#8a5236', lit: '#a8683f' });
  }
  // the floor, and the sun on it
  let art =
    `<path d="M0 ${fx(floorY - M * 0.04)}Q${fx(W * 0.5)} ${fx(floorY + M * 0.05)} ${fx(W)} ${fx(floorY - M * 0.05)}V${fx(H)}H0Z" style="fill:url(#bn-floor)"/>` +
    `<ellipse cx="${fx(sun[0] - M * 0.08)}" cy="${fx(ground(sun[0]) + M * 0.035)}" rx="${fx(M * 0.42)}" ry="${fx(M * 0.05)}" style="fill:url(#bn-sunpatch)"/>`;
  // trees in the middle distance, two to the left and three to the right, far enough apart that they
  // don't lean into each other; their shadows reach away from the sun
  const middle = [];
  for (let i = 0; i < 5; i++)
    middle.push([W * (i < 2 ? between(r, 0.14, 0.34) : between(r, 0.6, 0.9)), M * between(r, 0.035, 0.055)]);
  for (const [group, end] of [
    [middle.slice(0, 2), W * 0.34],
    [middle.slice(2), W * 0.9],
  ]) {
    const [room, last] = [M * 0.12, group.length - 1];
    group.sort((a, b) => a[0] - b[0]);
    for (let i = 1; i <= last; i++) group[i][0] = Math.max(group[i][0], group[i - 1][0] + room);
    const over = Math.max(0, group[last][0] - end); // (pushed too far: back again, all that are in the way)
    group[last][0] -= over;
    for (let i = last - 1; i >= 0; i--) group[i][0] = Math.min(group[i][0], group[i + 1][0] - room);
  }
  for (const [x, w] of middle) {
    const foot = ground(x) + M * 0.03 + w * 0.2;
    const away = (x - sun[0]) / W + (x < sun[0] ? -0.25 : 0.25);
    art += poly(
      [
        [x - w * 0.6, foot],
        [x + w * 0.6, foot],
        [x + w * 0.9 + away * M * 0.5, H],
        [x - w * 1.1 + away * M * 0.5, H],
      ],
      'fill:#2a140e;fill-opacity:.2'
    );
    art += tree({ x, w, foot, fill: '#5b3323', lit: '#8f5430' });
  }
  // light slanting between the trunks
  let shafts = '';
  for (let i = 0; i < 5; i++) {
    const a = between(r, 0.15, 0.95) * Math.PI;
    const spread = between(r, 0.035, 0.07);
    const reach = Math.max(W, H) * 1.3;
    shafts += `<path d="M${fx(sun[0])} ${fx(sun[1])}L${fx(sun[0] + Math.cos(a) * reach)} ${fx(sun[1] + Math.sin(a) * reach)}L${fx(sun[0] + Math.cos(a + spread) * reach)} ${fx(sun[1] + Math.sin(a + spread) * reach)}Z"/>`;
  }
  // big trunks close by, at the sides, with a branch or two reaching in
  const dark = '#2e1912';
  const close = { fill: dark, lit: '#57301f', foot: H * 0.985, bark: 5, spread: 0.55 };
  const left = { ...close, x: W * 0.035, w: M * 0.15, lean: M * (wide ? 0.09 : 0) };
  const right = { ...close, x: W * 0.985, w: M * 0.13, lean: M * (wide ? -0.05 : 0) };
  const [bl, br] = [trunkAt(left, H * 0.27), trunkAt(right, H * 0.32)]; // (where their branches begin)
  const boughs = [
    [
      [bl, H * 0.27],
      [bl + W * 0.12, H * 0.18],
      [W * 0.31, H * 0.03],
    ],
    [
      [br, H * 0.32],
      [br - W * 0.1, H * 0.21],
      [W * 0.74, H * 0.04],
    ],
  ];
  const near =
    boughs
      .map((curve) => {
        // (and a smaller one growing from each)
        const [x, y] = onCurve(curve, 0.45);
        const twig = [
          [x, y],
          [x, y - H * 0.06],
          [x + W * 0.02, H * 0.01],
        ];
        return bough(curve, M * 0.05, M * 0.012, dark) + bough(twig, M * 0.021, M * 0.008, dark);
      })
      .join('') +
    tree(left) +
    tree(right);
  // the canopy: boughs of turning leaves across the top, deepest in the
  // corners. Shadowed masses first, then leaf upon leaf over them, the
  // lowest ones hanging clear so the edge is ragged, not a line.
  const depth = (x) => (0.06 + Math.abs(x / W - 0.5) * 2 * 0.1) * H; // how far down the leaves reach at x
  let canopy = '';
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
  // leaves lying on the ground, seen at a slant: just specks further off, and
  // the nearest ones last
  const lying = Array.from({ length: Math.round(90 + (W / M) * 50) }, () => {
    const x = r() * W;
    return [between(r, ground(x) + M * 0.006, H), x];
  }).sort((p, q) => p[0] - q[0]);
  let litter = '';
  for (const [y, x] of lying) {
    const t = (y - floorY) / (H - floorY); // (0 at the back, 1 at the front)
    const s = M * between(r, 0.02, 0.034) * (0.4 + Math.max(0, t) * 0.9);
    const look = `fill:${pick(r, t > 0.25 ? FALL : FALL_DEEP)};fill-opacity:${fx(between(r, 0.75, 1))}`;
    litter +=
      t < 0.3
        ? `<ellipse cx="${fx(x)}" cy="${fx(y)}" rx="${fx(s * 0.8)}" ry="${fx(s * 0.32)}" style="${look}"/>`
        : `<use href="#bn-leaf${Math.floor(r() * LEAF_SHAPES.length)}" transform="translate(${fx(x)} ${fx(y)}) scale(${fx(s / 10)} ${fx(s / 22)}) rotate(${fx(between(r, 0, 360))})" style="${look}"/>`;
  }
  // toadstools at the feet of the near trees: [x, y, how big]
  const stools = [
    [W * 0.035 + M * 0.17, H * 0.965, 1],
    [W * 0.035 + M * 0.235, H * 0.985, 0.66],
    [W * 0.985 - M * 0.17, H * 0.975, 0.8],
    ...(wide ? [[W * 0.985 - M * 0.235, H * 0.985, 0.55]] : []),
  ];
  h += screen(`<g style="fill:#ffd9a0;fill-opacity:.1">${shafts}</g>`, 'bg-full bn-shafts') + screen(far);
  h += '<div class="bg-full bn-between"></div>'; // (the win's light comes through here, behind the nearer trees)
  h += stays(
    screen(
      art + litter + near + stools.map(([x, y, k]) => put(TOADSTOOL, x, y, M * 0.0032 * k)).join('') + canopy
    )
  );
  // the fox
  const [x, y, k] = [W * (wide ? 0.36 : 0.36), H * (wide ? 0.95 : 0.935), M * 0.0031];
  /** A piece of the fox, in its own box of 90 x 66 units about where it sits. */
  const piece = (cls, inner, vars) =>
    sprite(cls, x - 45 * k, y - 60 * k, 90 * k, 66 * k, '-45 -60 90 66', inner, vars);
  h +=
    piece('bg-shape', '<ellipse cx="4" cy="1" rx="26" ry="3.6" style="fill:#1c0d08;fill-opacity:.5"/>') +
    piece('bn-swish', FOX_TAIL) +
    piece('bg-shape', FOX);
  // leaves coming down, turning over as they fall
  for (let i = 0; i < 18; i++) {
    const t0 = r() * 360;
    const size = between(r, 3.2, 6);
    // (one element that falls and tumbles at once: .bx-fall in css/backgrounds-extra.css)
    h += el(
      'bx-fall bx-tumble',
      {
        left: `${fx(between(r, -2, 98))}%`,
        width: `${fx(size)}vmin`,
        height: `${fx(size)}vmin`,
        '--y0': '-10vh',
        '--y1': '108vh',
        '--rs': fx(r()),
        '--d': `${fx(between(r, 11, 20))}s`,
        '--delay': `${fx(-r() * 20)}s`,
        '--sx': `${fx(between(r, 3, 8))}vmin`,
        '--r0': deg(t0),
        '--r1': deg(t0 + between(r, 90, 220)),
        '--sd': `${fx(between(r, 1.8, 3.4))}s`,
        '--sdelay': `${fx(-r() * 3)}s`,
      },
      leaf(pick(r, FALL))
    );
  }
  return h;
}

/**
 * The sun blazing up in a win: a glow that swells out from (x, y) and rays that
 * open with it, reaching `far` px. glow: a CSS gradient; rays: a path whose
 * rays are 100 units long from 0,0; ink: the colours along them (as for `rad`).
 * Both are made a third of their size and stretched: they're soft anyway. (On a
 * phone they become small pictures as well: that's what `--dots` is for.)
 */
function sunburst([x, y], far, glow, rays, ink) {
  const R = far / 3;
  return (
    el('bn-sunburst', {
      left: `${fx(x - R)}px`,
      top: `${fx(y - R)}px`,
      width: `${fx(R * 2)}px`,
      height: `${fx(R * 2)}px`,
      background: glow,
    }) +
    sprite(
      'bn-rays',
      x - R,
      y - R,
      R * 2,
      R * 2,
      '-100 -100 200 200',
      `<defs>${rad('bn-ray', ink)}</defs><path d="${rays}" style="fill:url(#bn-ray)"/>`,
      { '--dots': 2.6 }
    )
  );
}

/**
 * Win: the sun bursts through the trees and a gust takes the leaves: a flurry
 * blows across, then whirls up off the ground.
 */
function autumnWin(r, W, H) {
  const M = Math.min(W, H);
  const sun = [W * 0.68, H * 0.34];
  // the light: a glow round the sun, and rays fanning out from it
  let rays = '';
  for (let i = 0; i < 16; i++) {
    const a = ((i + between(r, -0.25, 0.25)) / 16) * Math.PI * 2;
    const half = between(r, 0.03, 0.075);
    rays += `M${fx(Math.cos(a - half) * 12)} ${fx(Math.sin(a - half) * 12)}L${fx(Math.cos(a - half) * 100)} ${fx(Math.sin(a - half) * 100)}L${fx(Math.cos(a + half) * 100)} ${fx(Math.sin(a + half) * 100)}L${fx(Math.cos(a + half) * 12)} ${fx(Math.sin(a + half) * 12)}Z`;
  }
  const light = sunburst(
    sun,
    Math.max(W, H) * 0.8,
    'radial-gradient(closest-side, rgba(255, 238, 190, 0.95), rgba(255, 206, 120, 0.6) 14%, rgba(255, 170, 80, 0.28) 45%, transparent)',
    rays,
    [
      [0, '#ffe6ac', 0.7],
      [0.5, '#ffd080', 0.3],
      [1, '#ffd080', 0],
    ]
  );
  let h = '';
  for (let i = 0; i < 24; i++) {
    const s = between(r, 3, 6.5);
    const t0 = r() * 360;
    h += el(
      'bx-gust',
      {
        top: `${fx(between(r, 2, 96))}%`,
        width: `${fx(s)}vmin`,
        height: `${fx(s)}vmin`,
        '--dy': `${fx(between(r, -34, 12))}vh`,
        '--t': `${fx(r() * 1.9)}s`,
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
  // the whirl: handfuls of leaves, each climbing from the ground while it swings
  // from side to side and turns
  for (let i = 0; i < 11; i++) {
    const s = M * between(r, 0.15, 0.21);
    const wide = M * between(r, 0.08, 0.32);
    let some = '';
    for (let k = 0; k < 3; k++) {
      const a = ((k + between(r, 0.1, 0.6)) / 3) * Math.PI * 2;
      const d = between(r, 13, 19);
      some += `<g transform="translate(${fx(Math.cos(a) * d)} ${fx(Math.sin(a) * d)}) rotate(${fx(r() * 360)}) scale(${fx(between(r, 0.65, 1.05))})">${leafArt(pick(r, FALL))}</g>`;
    }
    h += el(
      'bn-climb',
      {
        left: `${fx(W * 0.5 - s / 2)}px`,
        top: `${fx(H * 0.93 - s / 2)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        '--up': `${fx(-H * between(r, 0.7, 1))}px`,
        '--t': `${fx(0.5 + (i / 11) * 1.5)}s`,
        '--d': `${fx(between(r, 1.7, 2.2))}s`,
      },
      el(
        'bn-whirl',
        {
          '--x': `${fx(i % 2 ? wide : -wide)}px`,
          '--sd': `${fx(between(r, 0.42, 0.62))}s`,
          '--r': deg(between(r, 120, 260)),
        },
        `<svg viewBox="-30 -30 60 60">${some}</svg>`
      )
    );
  }
  return [light, h];
}

// ======================================================================
// Lighthouse
// ======================================================================

/** A row of small waves, w wide: little crests about `amp` high, one after another, `step` or so apart. */
function crests(r, w, step, amp) {
  let d = '';
  for (let x = 0; x < w; x += step * between(r, 0.8, 1.6)) {
    const len = step * between(r, 0.35, 0.6);
    d += `M${fx(x)} ${fx(amp)}q${fx(len / 2)} ${fx(-amp * 1.6)} ${fx(len)} 0`;
  }
  return d;
}

/** What the lighthouse, the house, the moon and the clouds are painted with. */
const harbourPaint = () =>
  // (the shade on a round tower: the moon is to its right)
  lin(
    'bn-round',
    [
      [0, '#0a1430', 0.72],
      [0.34, '#0a1430', 0.4],
      [0.72, '#0a1430', 0.06],
      [0.9, '#0a1430', 0],
      [1, '#0a1430', 0.22],
    ],
    [0, 0, 1, 0]
  ) +
  lin(
    'bn-cap',
    [
      [0, '#5c2226'],
      [0.6, '#b04a3e'],
      [1, '#7d3230'],
    ],
    [0, 0, 1, 0]
  ) +
  rad('bn-lampglow', [
    [0, '#fff'],
    [0.4, '#fff3c0'],
    [1, '#ffd569'],
  ]) +
  rad(
    'bn-moonface',
    [
      [0, '#ffffff'],
      [0.7, '#eaf1ff'],
      [1, '#c6d6f2'],
    ],
    0.55,
    0.45,
    0.6
  ) +
  rad('bn-moonhaze', [
    [0, '#cfe0ff', 0.55],
    [0.18, '#cfe0ff', 0.34],
    [0.5, '#b4ccf6', 0.12],
    [1, '#b4ccf6', 0],
  ]) +
  lin('bn-puff', [
    // (no star shows through it)
    [0, '#7b98c6'],
    [0.3, '#3a5480'],
    [1, '#1c2f54'],
  ]);

/** A full moon, 100 from its middle to its edge, about (0, 0). (Its page needs harbourPaint.) */
const SEA_MOON =
  '<circle r="100" style="fill:url(#bn-moonface)"/><path d="M-62-38a24 20 0 1 0 48 0a24 20 0 1 0-48 0ZM-26-8a20 16 0 1 0 40 0a20 16 0 1 0-40 0ZM18 34a25 19 0 1 0 50 0a25 19 0 1 0-50 0ZM32-46a14 11 0 1 0 28 0a14 11 0 1 0-28 0ZM-58 34a15 12 0 1 0 30 0a15 12 0 1 0-30 0ZM-14 62a11 8 0 1 0 22 0a11 8 0 1 0-22 0Z" style="fill:#a9bfe4;fill-opacity:.55"/>';

/** A cloud lit from above by the moon, 100 wide, its flat foot at y = 0. (Its page needs harbourPaint.) */
function nightCloud(r) {
  let d = 'M8 0a4.500 4.500 0 0 1 0-9H92a4.500 4.500 0 0 1 0 9Z';
  for (let i = 0; i < 6; i++) {
    const x = 15 + i * 14 + between(r, -3, 3);
    const q = (1 - Math.abs(i - 2.5) / 4.6) * between(r, 10, 14.5);
    d += oval(x, -Math.max(4 + q * 0.62, q), q * 1.18, q); // (none hangs out below the foot)
  }
  return `<path d="${d}" style="fill:url(#bn-puff)"/>`;
}

/** The lighthouse, standing on (0, 0): 200 up to its gallery, 262 to the tip of its rod, 40 across at its foot. Its lamp is at (0, -216). (Its page needs harbourPaint.) */
function lighthouseArt() {
  /** Half its width, y up. */
  const half = (y) => 20 - y * 0.04;
  /** A stripe of it from y0 up to y1, its edges bent as they are round a tower. */
  const stripe = (y0, y1, c) => {
    const [a, b, s0, s1] = [half(y0), half(y1), y0 / 45, y1 / 45];
    return `<path d="M${-a} ${-y0}Q0 ${fx(-y0 - s0)} ${a} ${-y0}L${b} ${-y1}Q0 ${fx(-y1 - s1)} ${-b} ${-y1}Z" style="fill:${c}"/>`;
  };
  /** A window at height y, lit or dark, with its sill. */
  const pane = (x, y, lit) =>
    `<path d="M${x - 2.4} ${-y}v-7a2.400 2.400 0 0 1 4.800 0v7Z" style="fill:${lit ? '#ffd978' : '#22304c'}"/><path d="M${x - 3.6} ${-y + 0.8}h7.200" style="stroke:#8fa0bb;stroke-width:1.600"/>`;
  return (
    // its foot, the tower with its red bands, and the shade round it
    `<path d="M-24 1L-22-7H22L24 1Z" style="fill:#aab6c8"/>${stripe(6, 190, '#f1f5fb')}${stripe(38, 80, '#cf4a3d')}${stripe(118, 160, '#cf4a3d')}` +
    `<path d="M${-half(6)}-6L${-half(190)}-190H${half(190)}L${half(6)}-6Z" style="fill:url(#bn-round)"/><path d="M-24 1L-22-7H22L24 1Z" style="fill:url(#bn-round)"/>` +
    `<path d="M${half(8) - 0.8}-8L${half(188) - 0.8}-188" style="stroke:#fff;stroke-opacity:.6;stroke-width:1.200"/>` +
    // the door, with a lamp over it, and the windows up the stairs
    '<path d="M-5.500 0V-15A5.500 5.500 0 0 1 5.500-15V0Z" style="fill:#5a3a30"/><path d="M-5.500 0V-15A5.500 5.500 0 0 1 5.500-15V0" style="fill:none;stroke:#8fa0bb;stroke-width:1.500"/><circle cx="3" cy="-9" r=".9" style="fill:#ffd978"/><circle cy="-25" r="1.800" style="fill:#fff0b8"/><path d="M-9 1H9M-11 3H11" style="stroke:#c3cede;stroke-width:1.600"/>' +
    pane(3, 58, true) +
    pane(-1, 98, true) +
    pane(2, 138, false) +
    pane(0, 172, true) +
    // the gallery: what holds it up, its floor and rails
    '<path d="M-12.500-190L-19-200H19L12.500-190Z" style="fill:#3b4a66"/><path d="M-21-202.500H21V-199H-21Z" style="fill:#5c6d8c"/><path d="M-21-199H21" style="stroke:#1a2438;stroke-width:1"/>' +
    '<path d="M-20-202.500V-213H20V-202.500M-20-208H20M-15-202.500V-213M-10-202.500V-213M10-202.500V-213M15-202.500V-213" style="fill:none;stroke:#7d90b2;stroke-width:1"/>' +
    // the lamp room: a big lens behind glass, a cap, and a rod
    '<path d="M-9.500-203V-228H9.500V-203Z" style="fill:url(#bn-lampglow)"/><ellipse cy="-216" rx="4.500" ry="8.500" style="fill:#fff"/><path d="M-4.300-219H4.300M-4.500-216H4.500M-4.300-213H4.300" style="stroke:#f0c765;stroke-width:.8"/>' +
    '<path d="M-9.500-203V-228M-4.800-203V-228M4.800-203V-228M9.500-203V-228M-9.500-215.500H9.500" style="stroke:#26324a;stroke-width:1.100"/>' +
    '<path d="M-12.500-228H12.500L11-231C9-241 4-244.500 0-245C-4-244.500-9-241-11-231Z" style="fill:url(#bn-cap)"/><path d="M-12.500-228H12.500" style="stroke:#3a1a1e;stroke-width:1.600"/><path d="M0-245V-262" style="stroke:#8fa0bb;stroke-width:1.300;stroke-linecap:round"/><circle cy="-248" r="2.400" style="fill:#c9a24c"/>'
  );
}

/** The keeper's house, standing on (0, 0), 100 across: whitewashed, its windows lit. (Its page needs harbourPaint.) */
const KEEPERS_HOUSE =
  '<path d="M20-66H34V-92H20Z" style="fill:#7d5148"/><path d="M27-66H34V-92H27Z" style="fill:#a56b5c"/><path d="M17.500-95H36.500V-90H17.500Z" style="fill:#c3cede"/>' +
  '<path d="M-46-44H46V0H-46Z" style="fill:#c3cfdf"/><path d="M-46-44H-8V0H-46Z" style="fill:#8f9cb4"/><path d="M-46-5H46V0H-46Z" style="fill:#5f6d86"/>' +
  '<path d="M-52-43L-31-76H33L53-43Z" style="fill:#a44a3c"/><path d="M-52-43L-31-76H-8L-22-43Z" style="fill:#702f30"/><path d="M-26-68H37M-32-59.500H43M-39-51.500H48" style="stroke:#4e2026;stroke-opacity:.5;stroke-width:1.600"/><path d="M-31-76H33" style="stroke:#e08a70;stroke-width:2;stroke-linecap:round"/><path d="M-52-43H53" style="stroke:#3a1a1e;stroke-opacity:.6;stroke-width:2.400"/>' +
  '<path d="M8 0V-28H24V0Z" style="fill:#3f5a7a"/><path d="M8 0V-28H24V0" style="fill:none;stroke:#eef3fa;stroke-width:2"/><circle cx="20.500" cy="-13" r="1.300" style="fill:#ffd978"/>' +
  '<path d="M-34-32H-16V-14H-34ZM30-32H42V-16H30Z" style="fill:#ffd978"/><path d="M-34-32H-16V-14H-34ZM30-32H42V-16H30ZM-25-32V-14M-34-23H-16M36-32V-16M30-24H42" style="fill:none;stroke:#eef3fa;stroke-width:1.800"/>';

/** A steamer on the horizon, lit up, 100 long: its waterline is y = 0. */
const STEAMER =
  '<path d="M-48-11H34L50-15L42 0H-41Z" style="fill:#0d1930"/><path d="M-44-5H45L42 0H-41Z" style="fill:#7a3038"/><path d="M-48-11H34L50-15" style="fill:none;stroke:#7f9cca;stroke-width:1.200"/>' +
  '<path d="M-30-11V-19H26V-11ZM-22-19V-26H16V-19Z" style="fill:#c3cfe4"/><path d="M8-26H16V-31H6Z" style="fill:#c3cfe4"/><path d="M-14-26V-40H-6V-26ZM-2-26V-39H5V-26Z" style="fill:#cf4a3d"/><path d="M-14-40H-6V-36H-14ZM-2-39H5V-35H-2Z" style="fill:#0d1930"/><path d="M28-11V-40M-34-11V-36" style="stroke:#5c6d8c;stroke-width:1.200"/>' +
  '<path d="M-26-15h.01M-20-15h.01M-14-15h.01M-8-15h.01M-2-15h.01M4-15h.01M10-15h.01M16-15h.01M22-15h.01M-17-22.500h.01M-10-22.500h.01M-3-22.500h.01M4-22.500h.01M11-22.500h.01" style="stroke:#ffd978;stroke-width:2.600;stroke-linecap:round"/><circle cx="28" cy="-41" r="1.800" style="fill:#fff6d6"/><circle cx="-34" cy="-37" r="1.600" style="fill:#ff6b5c"/>';

/** A buoy with a bell, floating at (0, 0), 44 across and 74 high; its light is at (0, -70). */
const BELL_BUOY =
  '<ellipse cy="1" rx="25" ry="4" style="fill:#06101f;fill-opacity:.7"/><path d="M-20-12H20L16 2Q0 6-16 2Z" style="fill:#cf4a3d"/><path d="M4-12H20L16 2Q10 4 4 4.400Z" style="fill:#f0705c"/><path d="M-21-15H21V-11H-21Z" style="fill:#eef3fa"/>' +
  '<path d="M-15-15L-5-60H5L15-15M-12-30L12-30M-9-44H9M-12-30L9-44M12-30L-9-44M-15-15L12-30M15-15L-12-30" style="fill:none;stroke:#cf4a3d;stroke-width:2.200;stroke-linejoin:round"/><path d="M-4.500-28Q-4.500-38 0-38T4.500-28H6V-26H-6V-28Z" style="fill:#e0b34f"/><path d="M-7-63H7V-59H-7Z" style="fill:#eef3fa"/><path d="M-3.500-63V-70a3.500 3.500 0 0 1 7 0V-63Z" style="fill:#3ddc84"/>';

/** A rowing boat, floating at (0, 0), 90 long, a lantern on its bow. */
const ROWING_BOAT =
  '<path d="M-44-15Q0-3 44-17L36-2Q0 7-33-1Z" style="fill:#5a3f36"/><path d="M-44-15Q0-3 44-17L42-12Q0 1-41-10Z" style="fill:#b98a5e"/><path d="M-24-9.500H-8M10-9.500H26" style="stroke:#8a6244;stroke-width:3"/><path d="M-14-14L18 3" style="stroke:#d9b48a;stroke-width:2;stroke-linecap:round"/><path d="M36-17V-30" style="stroke:#5a3f36;stroke-width:1.800"/><circle cx="36" cy="-32" r="4" style="fill:#ffd978"/><circle cx="36" cy="-32" r="9" style="fill:#ffd978;fill-opacity:.25"/>';

/** A dolphin in the middle of a leap to the right, 146 long, its middle at (0, 0), lit along its back by the moon. */
const DOLPHIN =
  '<path d="M-56 15C-64 9-74 7-83 10C-75 13-71 17-68 21C-71 28-76 34-79 41C-68 36-60 28-53 19Z" style="fill:#33506f"/><path d="M4-17C-1-25-8-31-16-34C-13-27-13-21-17-12Z" style="fill:#33506f"/>' +
  '<path d="M-57 17C-42-1-20-19 8-19C25-19 38-12 46-4C52-3 58-1 63 3Q65 5.500 61 6.500C56 8 51 8 47 8C36 16 16 15 0 11C-20 7-40 12-55 20Z" style="fill:#4a6f95"/>' +
  '<path d="M62 6.200C56 8 51 8 47 8C36 16 16 15 0 11C-18 7.500-36 11-50 17C-34 6-14 3 6 5C22 7 36 7 45 3.500C51 5.500 57 6 62 6.200Z" style="fill:#d3e4f4"/><path d="M22 8C19 19 11 26 1 29C5 21 6 14 7 7Z" style="fill:#33506f"/>' +
  '<path d="M-44 6C-28-10-10-17 8-17C22-17 33-12 41-6" style="fill:none;stroke:#cfe2fa;stroke-opacity:.85;stroke-width:1.800;stroke-linecap:round"/><circle cx="42" cy="0" r="1.700" style="fill:#0b1626"/><path d="M61 5Q53 5.600 47 3" style="fill:none;stroke:#22384f;stroke-width:1;stroke-linecap:round"/>';

/** The place t of the way along a line through points [[x, y]...] (0 to 1, an even share for each part of it). */
function along(pts, t) {
  const at = Math.min(t, 0.9999) * (pts.length - 1);
  const i = Math.floor(at);
  const [[x0, y0], [x1, y1]] = [pts[i], pts[i + 1]];
  return [x0 + (x1 - x0) * (at - i), y0 + (y1 - y0) * (at - i)];
}

/**
 * Rock, in faces that catch the moonlight or don't, between a top edge and a
 * foot (lines of points from left to right): n faces along, `rows` down. The
 * nearer to its right-hand end, the more of them are lit.
 */
function rockFace(r, top, foot, n, rows, M) {
  const tones = ['#0a1322', '#0e1a2d', '#13223a', '#1a2d4b', '#24395d', '#33507a'];
  const lots = tones.map(() => '');
  const grid = Array.from({ length: n + 1 }, (_, i) => {
    const [a, b] = [along(top, i / n), along(foot, i / n)];
    return Array.from({ length: rows + 1 }, (_, k) => {
      const v = k / rows;
      const loose = k && k < rows ? M * 0.018 : 0; // (its edges stay where they are)
      return [
        a[0] + (b[0] - a[0]) * v + between(r, -loose, loose),
        a[1] + (b[1] - a[1]) * v + between(r, -loose, loose) * 0.7,
      ];
    });
  });
  /** One face, `lit` from 0 (dark) to 1. */
  const face = (pts, lit) =>
    (lots[Math.max(0, Math.min(5, Math.round(lit * 5)))] +=
      `M${pts.map((p) => p.map(fx).join(' ')).join('L')}Z`);
  for (let i = 0; i < n; i++)
    for (let k = 0; k < rows; k++) {
      const [a, b, c, d] = [grid[i][k], grid[i + 1][k], grid[i + 1][k + 1], grid[i][k + 1]];
      const lit = 0.08 + 0.5 * ((i + 0.5) / n) ** 1.6 + (k ? 0 : 0.1) - (k === rows - 1 ? 0.08 : 0);
      if (r() < 0.5) {
        face([a, b, c], lit + between(r, 0, 0.32));
        face([a, c, d], lit + between(r, -0.2, 0.1));
      } else {
        face([a, b, d], lit + between(r, -0.2, 0.12));
        face([b, c, d], lit + between(r, -0.02, 0.3));
      }
    }
  return lots
    .map(
      (d, i) =>
        `<path d="${d}" style="fill:${tones[i]};stroke:${tones[i]};stroke-width:.7;stroke-linejoin:round"/>`
    )
    .join('');
}

/** A rock in the sea at (x, y), w wide, with the water white round its foot. */
function seaRock(r, x, y, w, M) {
  const h = w * between(r, 0.45, 0.75);
  const top = [
    [x - w / 2, y],
    [x - w * 0.3, y - h * 0.65],
    [x + w * between(r, -0.12, 0.05), y - h],
    [x + w * 0.3, y - h * 0.55],
    [x + w / 2, y],
  ];
  const foot = [
    [x - w / 2, y],
    [x - w * 0.2, y + w * 0.05],
    [x + w * 0.2, y + w * 0.05],
    [x + w / 2, y],
  ];
  return (
    rockFace(r, top, foot, 5, 2, M * 0.35) +
    `<path d="M${fx(x - w * 0.62)} ${fx(y + w * 0.02)}Q${fx(x - w * 0.3)} ${fx(y + w * 0.1)} ${fx(x)} ${fx(y + w * 0.06)}T${fx(x + w * 0.64)} ${fx(y + w * 0.01)}" style="fill:none;stroke:#cfe0ff;stroke-opacity:.6;stroke-width:${fx(M * 0.0045)};stroke-linecap:round"/>`
  );
}

/**
 * Lighthouse: a headland at night: the lamp turning, its beam sweeping the
 * dark, the keeper's house with its fire lit, a moon on the water, surf round
 * the rocks, and a steamer far out that comes and goes behind the headland.
 */
function lighthouse(r) {
  const { W, H, M, wide } = view();
  const hz = H * 0.56; // where the sea meets the sky
  const moon = [W * 0.8, H * 0.13];
  // the tower: its foot on the headland at the left, the lamp at the top
  const th = M * 0.34;
  const u = th / 200;
  const tx = Math.max(W * 0.15, M * 0.1);
  const foot = hz - M * 0.045;
  const [lx, ly] = [tx, foot - 216 * u];
  layout.lamp = [lx, ly];
  layout.sea = { hz, moon: moon[0] };
  // the sky, with the moon
  let h =
    el('bg-glow', {
      background: `linear-gradient(#060e1d, #0c1c3a ${fx((hz / H) * 60)}%, #1d3866 ${fx((hz / H) * 100)}%, #0d2140)`,
    }) +
    screen(
      `<defs>${harbourPaint()}</defs>${starDust(r, Math.round((W * hz) / 1500), () => [r() * W, r() ** 1.2 * hz * 0.97], [0.8, 2.3], [0.3, 1])}` +
        `<circle cx="${fx(moon[0])}" cy="${fx(moon[1])}" r="${fx(M * 0.55)}" style="fill:url(#bn-moonhaze)"/>${put(SEA_MOON, moon[0], moon[1], M * 0.00062)}`
    );
  // a few stars that twinkle, clear of the moon
  for (let i = 0; i < 8; i++) {
    const q = M * between(r, 0.02, 0.036);
    const [x, y] = [
      W * (0.04 + 0.64 * ((0.13 + i * 0.618) % 1)),
      hz * (0.04 + 0.42 * ((0.3 + i * 0.382) % 1)),
    ];
    h += sprite('bg-twinkle', x - q / 2, y - q / 2, q, q, '-20 -20 40 40', GLINT, {
      '--d': `${fx(between(r, 3, 6))}s`,
      '--delay': `${fx(-r() * 6)}s`,
    });
  }
  // the beam: two shafts of light, opposite each other, turning with the lamp.
  // Seen from the side, a turning shaft shortens to nothing as it swings
  // towards the viewer and lengthens again: that's one scaleX, on one layer.
  const reach = Math.max(W, H) * 0.95;
  const bh = reach * 0.15;
  /** One shaft of light: a thin triangle from the lamp out to the right (dir 1) or the left (-1), fading as it goes. */
  const shaft = (dir) =>
    `<path d="M${fx(reach)} ${fx(bh / 2)}L${fx(reach + dir * reach)} ${fx(bh * 0.02)}V${fx(bh * 0.98)}Z" style="fill:url(#bn-beam${dir > 0 ? 'R' : 'L'})"/><path d="M${fx(reach)} ${fx(bh / 2)}L${fx(reach + dir * reach)} ${fx(bh * 0.3)}V${fx(bh * 0.7)}Z" style="fill:url(#bn-beam${dir > 0 ? 'R' : 'L'})"/>`;
  const fade = [
    [0, '#fff0b8', 0.55],
    [0.3, '#fff0b8', 0.2],
    [1, '#fff0b8', 0],
  ];
  // (clouds sliding across, lit by the moon, behind it: none in front of the tower)
  for (let i = 0; i < 4; i++) {
    // (smaller in a window about as wide as it's high, or they'd lie over each other)
    const cw =
      M *
      (i ? between(r, 0.34, 0.56) : 0.44) *
      (W < H * 1.3 ? Math.min(1, Math.max(0.66, hz / (M * 1.1))) : 1);
    const x = i ? W * [0, 0.36, 0.62, 0.86][i] : moon[0] - cw * 0.62;
    const y = i ? hz * [0, 0.42, 0.62, 0.8][i] : moon[1] + M * 0.075;
    h += sprite('bg-float', x - cw / 2, y - cw * 0.24, cw, cw * 0.28, '0 -24 100 28', nightCloud(r), {
      '--dx': `${fx(M * between(r, 0.07, 0.16) * (i % 2 ? -1 : 1))}px`,
      '--dy': '0px',
      '--d': `${fx(between(r, 34, 60))}s`,
      '--delay': `${fx(-r() * 50)}s`,
    });
  }
  h += el(
    'bn-beam',
    {
      left: `${fx(lx - reach)}px`,
      top: `${fx(ly - bh / 2)}px`,
      width: `${fx(reach * 2)}px`,
      height: `${fx(bh)}px`,
      '--d': '9s',
    },
    `<svg viewBox="0 0 ${fx(reach * 2)} ${fx(bh)}" preserveAspectRatio="none" style="width:100%;height:100%"><defs>${lin('bn-beamR', fade, [0, 0, 1, 0])}${lin('bn-beamL', fade, [1, 0, 0, 0])}</defs>${shaft(1)}${shaft(-1)}</svg>`
  );
  // the sea, darker towards us, with the moon's light on it
  let sea = `<defs>${lin('bn-sea', [
    [0, '#1d4070'],
    [0.12, '#14305a'],
    [0.45, '#0c2040'],
    [1, '#060f1e'],
  ])}${rad(
    'bn-road',
    [
      [0, '#a9c6f5', 0.42],
      [1, '#a9c6f5', 0],
    ],
    0,
    0,
    1
  ).replace(
    '<radialGradient ',
    '<radialGradient gradientUnits="userSpaceOnUse" '
  )}</defs><rect y="${fx(hz)}" width="${fx(W)}" height="${fx(H - hz)}" style="fill:url(#bn-sea)"/><path transform="translate(${fx(moon[0])} ${fx(hz)}) scale(${fx(M * 0.3)} ${fx((H - hz) * 0.85)})" d="M-1 0A1 1 0 0 0 1 0Z" style="fill:url(#bn-road)"/>`;
  sea += `<path d="M0 ${fx(hz)}H${fx(W)}" style="stroke:#6f95cc;stroke-opacity:.5;stroke-width:1.2"/>`;
  for (let i = 0; i < 12; i++) {
    const t = (i + 1) / 13;
    const y = hz + (H - hz) * t * t;
    sea += `<path transform="translate(${fx(-r() * 40)} ${fx(y)})" d="${crests(r, W + 60, M * (0.04 + t * 0.12), M * (0.002 + t * 0.009))}" style="fill:none;stroke:#86abde;stroke-opacity:${fx(0.14 + t * 0.12)};stroke-width:${fx(0.8 + t * 1.2)};stroke-linecap:round"/>`;
  }
  h += strip(sea, hz - 1);
  // the moon's road: dashes of light, in three lots that glitter by turns
  for (let k = 0; k < 3; k++) {
    let d = '';
    for (let i = 0; i < 17; i++) {
      const t = r() ** 1.5;
      const y = hz + (H - hz) * (0.015 + t * 0.85);
      const w = M * (0.016 + t * 0.12) * between(r, 0.5, 1);
      const x = moon[0] + between(r, -1, 1) * M * (0.018 + t * 0.13);
      const q = 0.6 + t * 1.5;
      d += `M${fx(x - w / 2)} ${fx(y)}Q${fx(x)} ${fx(y - q)} ${fx(x + w / 2)} ${fx(y)}Q${fx(x)} ${fx(y + q)} ${fx(x - w / 2)} ${fx(y)}Z`;
    }
    h += band(
      'bn-glitter',
      { '--d': `${3 + k * 0.7}s`, '--delay': `${-k * 1.4}s` },
      `<path d="${d}" style="fill:#e6efff;fill-opacity:.8"/>`,
      hz,
      hz + (H - hz) * 0.9
    );
  }
  // swell: three rows of waves rolling slowly to and fro, bigger towards us
  for (const [t, step, amp] of [
    [0.16, 0.09, 0.006],
    [0.4, 0.14, 0.009],
    [0.74, 0.2, 0.013],
  ]) {
    const y = hz + (H - hz) * t;
    h += sprite(
      'bg-float',
      -M * 0.12,
      y - M * 0.03,
      W + M * 0.24,
      M * 0.06,
      `0 ${fx(-M * 0.03)} ${fx(W + M * 0.24)} ${fx(M * 0.06)}`,
      `<path d="${crests(r, W + M * 0.24, M * step, M * amp)}" style="fill:none;stroke:#a9c6f0;stroke-opacity:.5;stroke-width:${fx(1.1 + t * 1.2)};stroke-linecap:round"/>`,
      {
        '--dx': `${fx(M * 0.09)}px`,
        '--dy': `${fx(M * 0.008)}px`,
        '--d': `${fx(7 + t * 5)}s`,
        '--delay': `${fx(-t * 6)}s`,
      }
    );
  }
  // The headland: dark rock rising out of the sea at the left, grass on its
  // level top. That runs to 55% of its width, so it's made wide enough to
  // carry the house.
  const kw = M * 0.11;
  const kx = tx + M * 0.115;
  const hw = Math.max(W * 0.38, (kx + kw * 0.5 + M * 0.05) / 0.55);
  // A steamer far out, its lights on. It comes in from the right along the
  // horizon, slips behind the headland, turns round there out of sight, and
  // sails back out the way it came (css: bn-ship). It never crosses the rock:
  // the land is drawn over it.
  {
    const sw = M * 0.115;
    // Where it stops, its whole length behind the headland's level top (which
    // stands higher than the ship's mast), and where it's just off the right
    // edge.
    const [hide, away] = [hw * 0.55 - sw, W + M * 0.04];
    const speed = (W + M * 0.2) / 170; // px a second: slow, it's a long way off
    h += el(
      'bn-ship',
      {
        top: `${fx(hz - sw * 0.42)}px`,
        width: `${fx(sw)}px`,
        height: `${fx(sw * 0.5)}px`,
        '--hide': `${fx(hide)}px`,
        '--away': `${fx(away)}px`,
        '--d': `${fx((away - hide) / speed / 0.45)}s`,
        '--rs': 0.6,
      }, // (each way is 45% of the loop)
      `<svg viewBox="-51 -43 102 51">${STEAMER}<path d="M-40 3H-10M0 5H30M-24 7H8" style="stroke:#ffd978;stroke-opacity:.45;stroke-width:1.400;stroke-linecap:round"/></svg>`
    );
  }
  // The land, over the ship. Its picture is only as big as the headland and
  // the tower (drawn in the same screen pixels as the rest), so the extra layer
  // the phone keeps for it is small.
  const edge = [
    [-M * 0.05, foot - M * 0.03],
    [hw * 0.2, foot - M * 0.022],
    [hw * 0.4, foot - M * 0.004],
    [hw * 0.55, foot + M * 0.004],
    [hw * 0.67, foot + M * 0.016],
    [hw * 0.77, hz + M * 0.004],
    [hw * 0.87, hz + M * 0.032],
    [hw, hz + M * 0.078],
  ];
  const waterline = [
    [-M * 0.05, hz + M * 0.256],
    [hw * 0.22, hz + M * 0.215],
    [hw * 0.42, hz + M * 0.195],
    [hw * 0.58, hz + M * 0.165],
    [hw * 0.72, hz + M * 0.14],
    [hw * 0.84, hz + M * 0.112],
    [hw * 0.94, hz + M * 0.096],
    [hw, hz + M * 0.082],
  ];
  /** Points as an SVG line. */
  const path = (pts) => `M${pts.map((p) => p.map(fx).join(' ')).join('L')}`;
  let land = rockFace(r, edge, waterline, Math.round(9 + (hw / M) * 9), 4, M);
  // grass along the top, hanging over the edge here and there, lit by the moon
  let turf = `M${fx(-M * 0.05)} ${fx(foot - M * 0.032)}`;
  for (const [x, y] of edge.slice(1, 7)) turf += `L${fx(x)} ${fx(y - M * 0.002)}`;
  for (let t = 0.86; t > 0; t -= 0.035) {
    const [x, y] = along(edge, t);
    // (thinner and thinner towards its end, down the slope)
    const thin = Math.min(1, (0.89 - t) / 0.3);
    turf += `L${fx(x)} ${fx(y + M * between(r, 0.008, 0.03) * (1.1 - t * 0.7) * thin)}`;
  }
  land += `<path d="${turf}Z" style="fill:#1c3b47"/><path d="${path(edge.slice(0, 7))}" style="fill:none;stroke:#7fa6b8;stroke-opacity:.75;stroke-width:${fx(M * 0.0032)};stroke-linejoin:round"/>`;
  let tufts = '';
  for (let i = 0; i < 26; i++) {
    const [x, y] = along(edge, between(r, 0, 0.8));
    const s = M * between(r, 0.006, 0.012);
    tufts += `M${fx(x)} ${fx(y)}l${fx(-s * 0.4)} ${fx(-s)}M${fx(x + s * 0.2)} ${fx(y)}v${fx(-s * 1.2)}M${fx(x + s * 0.4)} ${fx(y)}l${fx(s * 0.5)} ${fx(-s * 0.9)}`;
  }
  land += `<path d="${tufts}" style="fill:none;stroke:#4f7886;stroke-width:${fx(M * 0.002)};stroke-linecap:round"/>`;
  // a fence, the house and the tower
  let fence = '';
  for (let i = 0; i < 6; i++)
    fence += `M${fx(kx + kw * 0.62 + i * M * 0.017)} ${fx(foot + M * (0.002 + i * 0.0014))}v${fx(-M * 0.02)}`;
  fence += `M${fx(kx + kw * 0.6)} ${fx(foot - M * 0.012)}l${fx(M * 0.094)} ${fx(M * 0.008)}M${fx(kx + kw * 0.6)} ${fx(foot - M * 0.006)}l${fx(M * 0.094)} ${fx(M * 0.008)}`;
  land += `<path d="${fence}" style="fill:none;stroke:#93a8c4;stroke-width:${fx(M * 0.0032)};stroke-linecap:round"/>${put(KEEPERS_HOUSE, kx, foot + M * 0.003, kw / 100)}${put(lighthouseArt(), tx, foot, u)}`;
  // a landing stage at the foot of the rocks, with steps down to it
  const [jx, jy] = [hw * 0.76, hz + M * 0.128];
  land +=
    `<path d="${path([
      [hw * 0.62, foot + M * 0.02],
      [hw * 0.68, hz + M * 0.03],
      [hw * 0.64, hz + M * 0.06],
      [hw * 0.72, hz + M * 0.09],
      [jx, jy - M * 0.008],
    ])}" style="fill:none;stroke:#7d97ba;stroke-opacity:.75;stroke-linecap:butt;stroke-width:${fx(M * 0.0085)};stroke-dasharray:${fx(M * 0.0028)} ${fx(M * 0.0034)}"/>` +
    `<path d="M${fx(jx + M * 0.02)} ${fx(jy)}v${fx(M * 0.022)}M${fx(jx + M * 0.06)} ${fx(jy)}v${fx(M * 0.022)}M${fx(jx + M * 0.1)} ${fx(jy)}v${fx(M * 0.022)}" style="stroke:#2a2430;stroke-width:${fx(M * 0.005)}"/><path d="M${fx(jx - M * 0.02)} ${fx(jy - M * 0.004)}h${fx(M * 0.128)}v${fx(M * 0.007)}h${fx(-M * 0.128)}Z" style="fill:#6a5146"/><path d="M${fx(jx - M * 0.02)} ${fx(jy - M * 0.004)}h${fx(M * 0.128)}" style="stroke:#c9a88a;stroke-width:${fx(M * 0.002)}"/>`;
  for (const [x, y, w] of [
    [hw * 1.1, hz + M * 0.1, 0.05],
    [hw * 0.5, hz + M * 0.222, 0.075],
    [hw * 0.3, hz + M * 0.262, 0.06],
  ])
    land += seaRock(r, x, y, M * w, M);
  const top = Math.floor(foot - 270 * u);
  const across = Math.ceil(Math.min(W, hw * 1.1 + M * 0.06));
  const down = Math.ceil(Math.min(H, hz + M * 0.3) - top);
  h += `<svg style="left:0;top:${top}px" width="${across}" height="${down}" viewBox="0 ${top} ${across} ${down}">${land}</svg>`;
  // surf washing up round the rocks, and drawing back: two lots by turns
  for (let k = 0; k < 2; k++) {
    let d = '';
    for (let t = k * 0.03; t < 1; t += between(r, 0.025, 0.07)) {
      if (r() < 0.2) continue;
      const [[x0, y0], [x1, y1]] = [
        along(waterline, t),
        along(waterline, Math.min(1, t + between(r, 0.02, 0.07))),
      ];
      const [q, out] = [M * between(r, 0.002, 0.008), M * between(r, -0.002, 0.014)]; // (how thick, and how far out)
      const [mx, my] = [(x0 + x1) / 2, (y0 + y1) / 2 + out];
      // (not over the landing stage: it stands in front of the rocks there)
      const over = x1 > jx - M * 0.025 && x0 < jx + M * 0.112 && Math.abs(my - jy) < M * 0.016;
      if (!over)
        d += `M${fx(x0)} ${fx(y0 + out)}Q${fx(mx)} ${fx(my - q)} ${fx(x1)} ${fx(y1 + out)}Q${fx(mx)} ${fx(my + q * 1.6)} ${fx(x0)} ${fx(y0 + out)}Z`;
      if (r() < 0.5)
        d += oval(mx + M * between(r, -0.02, 0.02), my + M * between(r, 0.008, 0.02), M * 0.0022, M * 0.0014);
    }
    h += band(
      'bn-surf',
      { '--d': '4.6s', '--delay': `${-k * 2.3}s`, '--dy': `${fx(M * 0.008)}px` },
      `<path d="${d}" style="fill:#dce9ff;fill-opacity:.7"/>`,
      hz + M * 0.07,
      hz + M * 0.28
    );
  }
  // the rowing boat at the landing stage, and smoke from the chimney
  const bw = M * 0.1;
  h += sprite(
    'bn-bob',
    jx + M * 0.115,
    jy + M * 0.024 - bw * 0.42,
    bw,
    bw * 0.55,
    '-50 -42 100 55',
    ROWING_BOAT,
    { '--d': '4.2s' }
  );
  for (let i = 0; i < 2; i++)
    h += sprite(
      'bn-smoke',
      kx + kw * 0.19,
      foot - kw * 1.42,
      kw * 0.36,
      kw * 0.5,
      '-18 -50 36 50',
      '<path d="M-3 0C-10-9 5-15-1-25C-6-34 4-39 1-49C10-41 5-33 8-25C11-15 0-11 5 0Z" style="fill:#c3cfe4;fill-opacity:.55"/>',
      { '--d': '6s', '--delay': `${-i * 3}s` }
    );
  // the lamp flaring as the beam swings past the viewer
  h += el('bn-flare', {
    left: `${fx(lx)}px`,
    top: `${fx(ly)}px`,
    width: `${fx(M * 0.3)}px`,
    height: `${fx(M * 0.3)}px`,
    '--d': '9s',
  });
  // a buoy riding the swell, its green light winking
  const bs = M * 0.075;
  const [bx, by] = [W * (wide ? 0.88 : 0.9), hz + (H - hz) * 0.5];
  return (
    h +
    el(
      'bn-bob',
      {
        left: `${fx(bx - bs * 0.45)}px`,
        top: `${fx(by - bs * 1.12)}px`,
        width: `${fx(bs * 0.9)}px`,
        height: `${fx(bs * 1.24)}px`,
        '--d': '3.6s',
      },
      `<svg viewBox="-27 -78 54 84" style="overflow:visible">${BELL_BUOY}</svg><i class="bn-wink" style="--d:2.2s"></i>`
    )
  );
}

/**
 * Win: the lamp blazes and the beam whirls round, and dolphins leap out of the
 * sea across the moon's road, throwing up spray, while the water glitters.
 */
function lighthouseWin(r, W, H) {
  const M = Math.min(W, H);
  const [lx, ly] = layout.lamp;
  const { hz } = layout.sea;
  const q = M * 1.1;
  let h = el('bn-lampblaze', {
    left: `${fx(lx - q / 2)}px`,
    top: `${fx(ly - q / 2)}px`,
    width: `${fx(q)}px`,
    height: `${fx(q)}px`,
  });
  for (let i = 0; i < 26; i++) {
    const s = M * between(r, 0.014, 0.034);
    h += el('bn-glint', {
      left: `${fx(r() * W)}px`,
      top: `${fx(H * between(r, 0.57, 0.98))}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--t': `${fx(0.3 + r() * 2.6)}s`,
    });
  }
  // each dolphin: along, up and down again, and turning over as it goes (on a
  // wide screen, well out from the headland)
  const deep = Math.min(M, (H - hz) * 1.05);
  for (const [x, wideX, y, s, t] of [
    [0.36, 0.56, 0.2, 0.19, 0.35],
    [0.52, 0.7, 0.3, 0.25, 0.8],
    [0.28, 0.5, 0.44, 0.29, 1.35],
    [0.56, 0.74, 0.23, 0.2, 1.85],
    [0.4, 0.6, 0.38, 0.27, 2.3],
  ]) {
    const [cx, cy, w] = [W * (W > H * 1.15 ? wideX : x), hz + (H - hz) * y, deep * s];
    const far = w * 1.9; // (from where it comes out to where it goes in)
    h += splash(r, cx, cy, w * 0.5, t) + splash(r, cx + far, cy, w * 0.6, t + 1.05);
    h += el(
      'bn-leap',
      {
        left: `${fx(cx - w / 2)}px`,
        top: `${fx(cy - w * 1.9)}px`,
        width: `${fx(w + far)}px`,
        height: `${fx(w * 1.95)}px`,
        '--t': `${t}s`,
        '--far': `${fx(far)}px`,
        '--high': `${fx(-w * 0.95)}px`,
      },
      `<div class="bn-leap-x"><div class="bn-leap-y"><svg viewBox="-86 -44 160 90" style="width:${fx(w)}px;height:${fx(w * 0.5625)}px;margin-top:${fx(w * 1.5)}px">${DOLPHIN}</svg></div></div>`
    );
  }
  return h;
}

/** Spray thrown up at (x, y), w wide, at t seconds, and a ring spreading on the water. */
function splash(r, x, y, w, t) {
  let drops = '';
  for (let i = 0; i < 11; i++) {
    const a = between(r, -72, 72);
    const far = between(r, 18, 46);
    const [dx, dy] = [Math.sin((a * Math.PI) / 180) * far, -Math.cos((a * Math.PI) / 180) * far];
    drops += `<circle cx="${fx(dx)}" cy="${fx(dy)}" r="${fx(between(r, 1.6, 4))}"/>`;
  }
  return (
    sprite(
      'bn-ripple',
      x - w / 2,
      y - w * 0.12,
      w,
      w * 0.24,
      '-50 -12 100 24',
      '<ellipse rx="46" ry="9.500" style="fill:none;stroke:#dce9ff;stroke-width:3"/><ellipse rx="28" ry="5.500" style="fill:#dce9ff;fill-opacity:.4"/>',
      { '--t': `${t}s` }
    ) +
    sprite(
      'bn-spray',
      x - w / 2,
      y - w * 0.55,
      w,
      w * 0.6,
      '-50 -52 100 57',
      `<g style="fill:#eaf3ff;fill-opacity:.9">${drops}<path d="M-20 3Q-15-20-9 1Q-3-34 2 1Q9-26 14 2Q18-10 22 3Z"/></g>`,
      { '--t': `${t}s` }
    )
  );
}

// ======================================================================
// Citrus
// ======================================================================

// The fruit: rind (and its darker cut edge), the white pith, the flesh (and
// the line round each segment), the pale juice sacs, and how many pips.
const CITRUS = {
  orange: {
    rind: '#f39a1f',
    edge: '#e2800f',
    pith: '#fff3d6',
    flesh: '#ffb347',
    line: '#f59a2a',
    sac: '#ffdba3',
    pips: 2,
  },
  lemon: {
    rind: '#f7d42e',
    edge: '#e4ba1a',
    pith: '#fffbe0',
    flesh: '#ffe96e',
    line: '#f1d142',
    sac: '#fff8c4',
    pips: 2,
  },
  lime: {
    rind: '#7fbb2c',
    edge: '#62a01e',
    pith: '#f3fad6',
    flesh: '#c4e068',
    line: '#a4cc47',
    sac: '#eaf6b2',
    pips: 0,
  },
  grapefruit: {
    rind: '#f5b452',
    edge: '#e39b36',
    pith: '#ffeedd',
    flesh: '#ff8f79',
    line: '#f17462',
    sac: '#ffc7b9',
    pips: 1,
  },
  blood: {
    rind: '#ee8a26',
    edge: '#d9731a',
    pith: '#ffe8d6',
    flesh: '#e4514f',
    line: '#c93b44',
    sac: '#f8958a',
    pips: 1,
  },
};

/**
 * A slice of citrus fruit, cut across: rind, pith, nine to eleven segments
 * with their juice sacs, a pip or two, a wet shine. In a 104 x 104 box
 * (centre 0 0). No two come out the same.
 */
function citrusSlice(r, kind) {
  const c = CITRUS[kind];
  const n = Math.round(between(r, 9, 11));
  const step = (Math.PI * 2) / n;
  const a0 = r() * step;
  // the point `rad` out from the middle at the angle `a`, as path data
  const at = (rad, a) => `${fx(Math.cos(a) * rad)} ${fx(Math.sin(a) * rad)}`;
  const R = 41; // how far out the flesh reaches
  let segs = '';
  let sacs = '';
  for (let i = 0; i < n; i++) {
    // a segment: a point near the middle, widening to a rounded outer edge
    const a = a0 + i * step + 0.07;
    const b = a0 + (i + 1) * step - 0.07;
    const mid = (a + b) / 2;
    const k = 0.1; // (how far round the corners' curves reach)
    segs += `<path d="M${at(5, mid)}L${at(R - 5, a)}Q${at(R, a)} ${at(R, a + k)}A${R} ${R} 0 0 1 ${at(R, b - k)}Q${at(R, b)} ${at(R - 5, b)}Z"/>`;
    // juice sacs: short pale strokes pointing at the middle, kept inside the
    // segment (which narrows towards the middle)
    for (let s = 0; s < 6; s++) {
      const r0 = between(r, 12, 33);
      const t = mid + between(r, -1, 1) * (b - a) * 0.4 * Math.min(1, r0 / 30);
      sacs += `M${at(r0, t)}L${at(r0 + between(r, 2.5, 6), t)}`;
    }
  }
  // pips, each in a segment of its own, pointing at the middle
  let pips = '';
  const first = Math.floor(r() * n);
  for (let p = 0; p < c.pips; p++) {
    const mid = a0 + ((first + p * Math.ceil(n / 2)) % n) * step + step / 2;
    pips += `<ellipse cx="${fx(between(r, 15, 19))}" rx="3.3" ry="1.7" transform="rotate(${fx((mid * 180) / Math.PI)})" style="fill:#fff8de;stroke:#d9c088;stroke-width:.5"/>`;
  }
  // a few bubbles clinging to it
  let bubbles = '';
  for (let i = 0; i < 5; i++) {
    const a = r() * Math.PI * 2;
    bubbles += `<circle cx="${fx(Math.cos(a) * between(r, 10, 46))}" cy="${fx(Math.sin(a) * between(r, 10, 46))}" r="${fx(between(r, 0.9, 2.4))}" style="fill:#fff;fill-opacity:.45;stroke:#fff;stroke-opacity:.9;stroke-width:.5"/>`;
  }
  return (
    '<svg viewBox="-52 -52 104 104">' +
    // (a soft shadow, as if it hung in the drink)
    '<circle cx="1.4" cy="2.2" r="50" style="fill:#b47a16;fill-opacity:.16"/>' +
    `<circle r="50" style="fill:${c.edge}"/><circle r="48.6" style="fill:${c.rind}"/><circle r="45" style="fill:${c.pith}"/>` +
    `<g style="fill:${c.flesh};stroke:${c.line};stroke-width:.9;stroke-linejoin:round">${segs}</g>` +
    `<path d="${sacs}" style="fill:none;stroke:${c.sac};stroke-width:1.5;stroke-linecap:round;stroke-opacity:.9"/>` +
    pips +
    `<circle r="4" style="fill:${c.pith}"/>` +
    // the shine: a bright arc on the rind and a wet patch across the flesh
    `<path d="M${at(47.2, -2.55)}A47.2 47.2 0 0 1 ${at(47.2, -1.55)}" style="fill:none;stroke:#fff;stroke-opacity:.65;stroke-width:1.8;stroke-linecap:round"/>` +
    '<ellipse cx="-13" cy="-17" rx="21" ry="11" transform="rotate(-38 -13 -17)" style="fill:#fff;fill-opacity:.14"/>' +
    bubbles +
    '</svg>'
  );
}

/** A mint leaf in a 24 x 48 box (centre 0 0), with teeth along its edges and one half in the shade. */
const MINT = (() => {
  const teeth = 8;
  /** Half the leaf's width at t of the way down it (0 to 1). */
  const wide = (t) => 10.4 * Math.sin(Math.PI * Math.pow(t, 0.8));
  // one edge, from the tip to the stalk: each tooth steps out, pointing at the tip, then the edge curves back in
  let edge = '';
  let veins = '';
  for (let i = 0; i < teeth; i++) {
    const [a, b] = [i / teeth, (i + 1) / teeth];
    const [ya, yb] = [a, b].map((t) => -22 + t * 41);
    if (i) edge += `L${fx(wide(a) + 1.1)} ${fx(ya - 0.9)}`;
    edge += `Q${fx(wide((a + b) / 2) + 1.5)} ${fx((ya + yb) / 2 + 0.4)} ${fx(Math.max(0.5, wide(b) - 0.4))} ${fx(yb)}`;
    if (i > 0 && i < teeth - 1)
      veins += `M0 ${fx(yb + 2.4)}Q${fx(wide(b) * 0.4)} ${fx(yb + 0.6)} ${fx(wide(b) * 0.76)} ${fx(yb - 2.4)}`;
  }
  const half = `<path d="M0-23L.4-22${edge}L0 19.5Z"/>`;
  return (
    '<svg viewBox="-12 -24 24 48"><path d="M0 18Q.4 21.5-.8 23.6" style="fill:none;stroke:#5f9a46;stroke-width:1.5;stroke-linecap:round"/>' +
    `<g transform="scale(-1 1)" style="fill:#6bb853">${half}</g><g style="fill:#4f9c3b">${half}</g>` +
    `<g style="fill:none;stroke:#e9f7cf;stroke-opacity:.7;stroke-width:.7;stroke-linecap:round"><path d="M0-21V19"/><path d="${veins}"/><path d="${veins}" transform="scale(-1 1)"/></g></svg>`
  );
})();

/** A four-pointed glint of light. */
const FIZZ_GLINT =
  '<svg viewBox="-10 -10 20 20"><path d="M0-10Q1.2-1.2 10 0Q1.2 1.2 0 10Q-1.2 1.2-10 0Q-1.2-1.2 0-10Z" style="fill:#fff;stroke:#f3cf5b;stroke-opacity:.55;stroke-width:.6"/></svg>';

/**
 * The surface of the drink along the top, `sh` px deep: a rocking line with
 * the bubbles that have gathered under it. Two screens (W) wide and the same in
 * each, so sliding it one screen to the side brings it back to where it began.
 */
function drinkSurface(r, W, sh) {
  const y0 = sh * 0.55;
  let line = '';
  for (let i = 0; i < 8; i++) line += `q${fx(W / 8)} ${fx(i % 2 ? -sh * 0.3 : sh * 0.3)} ${fx(W / 4)} 0`;
  let foam = '';
  for (let i = 0; i < Math.round((W * 2.5) / sh); i++) {
    const rad = sh * between(r, 0.053, 0.16);
    const x = r() * W;
    const y = sh * between(r, 0.66, 0.94);
    // (the same bubbles in both halves)
    for (const off of [0, W]) {
      foam += `<circle cx="${fx(x + off)}" cy="${fx(y)}" r="${fx(rad)}" style="fill:#fff;fill-opacity:.55;stroke:#e6c452;stroke-opacity:.55;stroke-width:${fx(Math.max(0.6, sh * 0.02))}"/>`;
    }
  }
  return el(
    'bn-surface',
    { height: `${fx(sh)}px`, '--d': '26s' },
    `<svg viewBox="0 0 ${fx(W * 2)} ${fx(sh)}" preserveAspectRatio="none">` +
      `<path d="M0 0V${fx(y0)}${line}V0Z" style="fill:#fffef6"/>` +
      `<path d="M0 ${fx(y0)}${line}" style="fill:none;stroke:#f0d66c;stroke-opacity:.75;stroke-width:${fx(Math.max(1, sh * 0.053))}"/>` +
      `${foam}</svg>`
  );
}

/** A cube of ice in the drink, in a 100 x 100 box (centre 0 0): clear, with a crack and some bubbles in it, and light along its edges. */
const ICE_CUBE =
  '<svg viewBox="-50 -50 100 100"><g style="stroke-linejoin:round;stroke-width:9"><path d="M0-40L36-20L34 20L0 41L-34 20L-36-20Z" style="fill:#d9f1f4;fill-opacity:.55;stroke:#d9f1f4;stroke-opacity:.55"/></g>' +
  '<path d="M0-41L37-20.500L0 1L-37-20.500Z" style="fill:#fff;fill-opacity:.62;stroke:#fff;stroke-opacity:.62;stroke-width:5;stroke-linejoin:round"/><path d="M-36-15L-3 4V39L-33 20Z" style="fill:#fff;fill-opacity:.28;stroke:#fff;stroke-opacity:.28;stroke-width:4;stroke-linejoin:round"/><path d="M36-15L3 4V39L33 20Z" style="fill:#a9d9e2;fill-opacity:.38;stroke:#a9d9e2;stroke-opacity:.38;stroke-width:4;stroke-linejoin:round"/>' +
  '<path d="M-37-21L0 1L37-21M0 1V41" style="fill:none;stroke:#fff;stroke-opacity:.9;stroke-width:2.400;stroke-linecap:round;stroke-linejoin:round"/><path d="M-25-20L-7-30M-29-8L-27 12M-22-3L-21 4" style="fill:none;stroke:#fff;stroke-width:3.400;stroke-linecap:round"/><path d="M12 14L19 20L16 27M19 20L26 17" style="fill:none;stroke:#fff;stroke-opacity:.7;stroke-width:1.300;stroke-linecap:round"/>' +
  `<path d="${[
    [-12, 19, 2.4],
    [-7, 27, 1.5],
    [-16, 24, 1.2],
    [11, 32, 1.9],
    [25, 3, 1.5],
    [10, -20, 1.9],
    [16, -15, 1.2],
  ]
    .map(([x, y, q]) => oval(x, y, q, q))
    .join('')}" style="fill:#fff;fill-opacity:.75"/></svg>`;

/** A striped paper straw standing in the drink, `w` px thick, from (x0, y0) down to (x1, y1), pale as things are in a drink; solid: how strong its colours are (1: it's out of it, and has no shadow in it). */
function paperStraw(x0, y0, x1, y1, w, solid = 0.72) {
  const long = Math.hypot(x1 - x0, y1 - y0);
  const turn = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI;
  let stripes = '';
  for (let x = -w; x < long + w; x += w * 1.5)
    stripes += `M${fx(x)} ${fx(-w / 2)}h${fx(w * 0.75)}l${fx(w * 0.8)} ${fx(w)}h${fx(-w * 0.75)}Z`;
  return (
    `<g transform="translate(${fx(x0)} ${fx(y0)}) rotate(${fx(turn)})" style="opacity:${solid}">${solid < 1 ? `<path d="M0 ${fx(-w * 0.42)}H${fx(long)}V${fx(w * 0.7)}H0Z" style="fill:#b47a16;fill-opacity:.14"/>` : ''}` +
    `<path d="M0 ${fx(-w / 2)}H${fx(long)}V${fx(w / 2)}H0Z" style="fill:#fffaf0"/><path d="${stripes}" style="fill:#ff9f8a"/>` +
    `<path d="M0 ${fx(-w / 2)}H${fx(long)}V${fx(-w * 0.28)}H0Z" style="fill:#b47a16;fill-opacity:.12"/><path d="M0 ${fx(w * 0.02)}H${fx(long)}V${fx(w * 0.2)}H0Z" style="fill:#fff;fill-opacity:.55"/><path d="M0 ${fx(w * 0.36)}H${fx(long)}V${fx(w / 2)}H0Z" style="fill:#b47a16;fill-opacity:.2"/></g>`
  );
}

/**
 * Citrus: inside a glass of something cold and fizzy: slices of orange,
 * lemon, lime, grapefruit and blood orange turning slowly, cubes of ice, a
 * striped straw, mint leaves, bubbles streaming up to the surface.
 */
function citrus(r) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const M = Math.min(W, H);
  const wide = W / M > 1.3;
  // light falling through the drink: soft bright patches
  let art =
    '<defs><radialGradient id="bn-lit"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>';
  for (let i = 0; i < 6; i++) {
    const rx = M * between(r, 0.25, 0.5);
    art += `<ellipse cx="${fx(r() * W)}" cy="${fx(r() * H)}" rx="${fx(rx)}" ry="${fx(rx * between(r, 0.45, 0.8))}" transform="rotate(${fx(between(r, -30, 30))} ${fx(W / 2)} ${fx(H / 2)})" style="fill:url(#bn-lit);fill-opacity:${fx(between(r, 0.45, 0.8))}"/>`;
  }
  const straw = [W * (wide ? 0.84 : 0.87), -M * 0.02, W * (wide ? 0.72 : 0.69), H + M * 0.02, M * 0.048];
  art += paperStraw(...straw);
  let h =
    el('bg-glow', { background: 'linear-gradient(#fffdf0, #fff4c4 42%, #f6f3b4 78%, #eef2ac)' }) +
    screen(art);
  // ice, most of it up at the surface: [x, y, size (as for the slices), how it's turned]
  for (const [x, y, size, turn] of wide
    ? [
        [0.355, 0.12, 0.2, -12],
        [0.625, 0.13, 0.24, 9],
        [0.29, 0.86, 0.17, 14],
        [0.86, 0.36, 0.17, -8],
      ]
    : [
        [0.41, 0.085, 0.2, -12],
        [0.76, 0.095, 0.24, 8],
        [0.19, 0.655, 0.17, 14],
      ]) {
    const s = M * size;
    h += el(
      'bg-shape bn-drift bn-rock',
      {
        left: `${fx(W * x - s / 2)}px`,
        top: `${fx(H * y - s / 2)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        '--dx': `${fx(between(r, -2.5, 2.5))}vmin`,
        '--dy': `${fx(between(r, -1.6, 1.6))}vmin`,
        '--d': `${fx(between(r, 7, 11))}s`,
        '--delay': `${fx(-r() * 9)}s`,
        '--r0': deg(turn - 5),
        '--r1': deg(turn + 5),
        '--sd': `${fx(between(r, 5, 8))}s`,
      },
      ICE_CUBE
    );
  }
  // The slices: [x, y (parts of the screen), size (parts of its short side),
  // fruit, whole or half]. The big ones hang off the edges, clear of the
  // crossword and the wheel; a wide screen has room for more.
  const slices = [
    [0.04, 0.07, 0.54, 'orange'],
    [0.97, wide ? 0.16 : 0.22, 0.36, 'lime'],
    [0.03, wide ? 0.5 : 0.47, 0.3, 'lemon'],
    [0.99, wide ? 0.62 : 0.56, 0.44, 'grapefruit'],
    [0.1, 0.93, 0.46, 'blood'],
    [0.82, 0.97, 0.36, 'lemon'],
    [wide ? 0.5 : 0.58, wide ? 0.1 : 0.07, 0.26, 'lemon', 'half'],
    [0.46, 0.605, 0.2, 'lime'],
    [0.3, 0.3, 0.17, 'orange', 'half'],
    ...(wide
      ? [
          [0.4, 0.99, 0.28, 'orange'],
          [0.745, 0.05, 0.26, 'grapefruit'],
          [0.52, 0.42, 0.2, 'lemon'],
          [0.24, 0.62, 0.19, 'lime', 'half'],
          [0.74, 0.6, 0.2, 'blood', 'half'],
        ]
      : []),
  ];
  layout.citrus = [];
  // (smaller in a square window, where those at the edges would lie one over another)
  const fit = wide ? 1 : Math.max(0.78, Math.min(1, H / W / 1.4));
  /** One slice, or half of one, drifting and turning. */
  slices.forEach(([x, y, size, kind, form], i) => {
    const s = M * size * fit;
    layout.citrus.push({ x: x * W, y: y * H, s, kind });
    const svg = citrusSlice(r, kind);
    // (one piece that drifts and turns at once: .bn-drift in css/backgrounds-scenes.css)
    h += el(
      `bg-shape bn-drift bn-spin${i % 2 ? ' bn-rev' : ''}`,
      {
        left: `${fx(x * W - s / 2)}px`,
        top: `${fx(y * H - s / 2)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        '--dx': `${fx(between(r, -3, 3))}vmin`,
        '--dy': `${fx(between(r, -4.5, 4.5))}vmin`,
        '--d': `${fx(between(r, 13, 22))}s`,
        '--delay': `${fx(-r() * 20)}s`,
        '--sd': `${fx(between(r, 70, 150))}s`,
        '--sdelay': `${fx(-r() * 150)}s`,
      },
      // (a half slice is the top half of a whole one, tipped, so that they don't all lie level with Less motion)
      form === 'half'
        ? `<div class="bn-half" style="transform:rotate(${((i * 37) % 61) - 30}deg)">${svg}</div>`
        : svg
    );
  });
  // mint leaves drifting among them
  const leaves = wide ? 8 : 6;
  for (let i = 0; i < leaves; i++) {
    const s = between(r, 7, 11);
    const t0 = r() * 360;
    h += el(
      'bg-shape bn-drift bn-rock',
      {
        left: `${fx(between(r, 4, 90))}%`,
        top: `${fx(between(r, 8, 90))}%`,
        width: `${fx(s / 2)}vmin`,
        height: `${fx(s)}vmin`,
        '--dx': `${fx(between(r, -6, 6))}vmin`,
        '--dy': `${fx(between(r, -8, 4))}vmin`,
        '--d': `${fx(between(r, 11, 19))}s`,
        '--delay': `${fx(-r() * 19)}s`,
        '--r0': deg(t0),
        '--r1': deg(t0 + between(r, 30, 80)),
        '--sd': `${fx(between(r, 7, 12))}s`,
      },
      MINT
    );
  }
  // Bubbles streaming up, wobbling as they go: in twos and threes that rise
  // together, each little group one moving piece (see bubbleGroups).
  const bubbles = [];
  for (let i = Math.round(26 + (W / M) * 8); i > 0; i--) {
    const s = between(r, 0.9, 3.4);
    const d = between(r, 7, 15) * (1 - s * 0.08); // (big bubbles rise faster)
    bubbles.push({
      s,
      x: between(r, 1, 98),
      d,
      delay: -r() * d,
      rs: r(),
      sx: between(r, 0.6, 2.2),
      sd: between(r, 1.1, 2.3),
      sdelay: -r() * 2,
    });
  }
  h += bubbleGroups(bubbles, 3, 'bn-bubble', (b) => ({ '--d': `${fx(b.d)}s`, '--delay': `${fx(b.delay)}s` }));
  // glints where the light catches
  for (let i = 0; i < 9; i++) {
    const s = between(r, 2.4, 4.6);
    h += el(
      'bg-shape bg-twinkle',
      {
        left: `${fx(between(r, 4, 94))}%`,
        top: `${fx(between(r, 6, 94))}%`,
        width: `${fx(s)}vmin`,
        height: `${fx(s)}vmin`,
        '--d': `${fx(between(r, 2.6, 5))}s`,
        '--delay': `${fx(-r() * 5)}s`,
      },
      FIZZ_GLINT
    );
  }
  const deep = M * 0.075; // (the surface)
  h += drinkSurface(r, W, deep);
  // the end of the straw sticks out of it, bright, and a little to the side of the rest: water bends light
  const out = deep * 0.62;
  const [x0, y0, x1, y1, w] = straw;
  const box = [x0 - w * 1.6, 0, w * 3.2, out]; // (no bigger than it has to be: it's a layer of its own)
  h += sprite('', ...box, box.map(fx).join(' '), paperStraw(x0 + w * 0.14, y0, x1 + w * 0.14, y1, w, 1), {
    overflow: 'hidden',
  });
  return h;
}

/**
 * Bubbles in little groups: each group is ONE moving piece (it rises,
 * wobbling) with its bubbles a little apart inside it. Every moving piece
 * costs the browser a little on each frame it draws, and a piece of its own
 * for every bubble (two, in fact: one to rise and one inside it to wobble)
 * made Citrus one of the slowest themes to swipe over; bubbles do rise in
 * clusters, so it looks the same.
 * `list`: the bubbles ({ s: size in vmin, x: % across, rs: 0-1, sx, sd,
 * sdelay: the wobble }), taken `size` at a time: the first of each group
 * places and times the group (`vars(b)` gives its timing as CSS variables),
 * the others ride with it, beside and below it.
 */
function bubbleGroups(list, size, cls, vars) {
  let h = '';
  for (let i = 0; i < list.length; i += size) {
    const lead = list[i];
    const dots = list
      .slice(i, i + size)
      .map((b, k) => {
        // (the others: up to 5 vmin to either side of the first, and 3 to 13 vmin below it)
        const dx = k ? (b.x / 100 - 0.5) * 10 : 0;
        const dy = k ? 3 + b.rs * 10 : 0;
        return `<i style="left:${fx(dx - b.s / 2)}vmin;top:${fx(dy - b.s / 2)}vmin;width:${fx(b.s)}vmin;height:${fx(b.s)}vmin"></i>`;
      })
      .join('');
    h += el(
      cls,
      {
        left: `${fx(lead.x)}%`,
        '--rs': fx(lead.rs),
        '--sx': `${fx(lead.sx)}vmin`,
        '--sd': `${fx(lead.sd)}s`,
        '--sdelay': `${fx(lead.sdelay)}s`,
        ...vars(lead),
      },
      dots
    );
  }
  return h;
}

/** Juice squirting out of a slice all round, its rim `q` px from the middle at (0, 0), as drops with their tails behind them. */
function juice(r, kind, q) {
  const c = CITRUS[kind];
  const drops = { [c.flesh]: '', [c.sac]: '', [c.line]: '' };
  const colours = Object.keys(drops);
  for (let k = 0; k < 40; k++) {
    const a = k * 9 + between(r, -4, 4);
    const from = q * between(r, 1.02, 1.6);
    const w = q * between(r, 0.02, 0.055);
    const head = go(0, 0, a, from + q * between(r, 0.08, 0.3));
    drops[colours[k % 3]] += `M${go(0, 0, a, from).map(fx).join(' ')}L${go(...head, a - 90, w)
      .map(fx)
      .join(' ')}A${fx(w)} ${fx(w)} 0 0 1 ${go(...head, a + 90, w)
      .map(fx)
      .join(' ')}Z`;
  }
  return Object.entries(drops)
    .map(([colour, d]) => `<path d="${d}" style="fill:${colour}"/>`)
    .join('');
}

/**
 * Win: fresh slices plunge into the drink, trailing bubbles, the biggest ones
 * there squirt juice, and it all fizzes over (and everything turns and rises
 * faster).
 */
function citrusWin(r, W, H) {
  const M = Math.min(W, H);
  let h = '';
  // the three biggest slices squirt, one after another
  const big = [...(layout.citrus || [])].sort((a, b) => b.s - a.s).slice(0, 3);
  big.forEach(({ x, y, s, kind }, i) => {
    const b = s * 0.98;
    h += sprite(
      'bn-squirt',
      x - b,
      y - b,
      b * 2,
      b * 2,
      `${fx(-b)} ${fx(-b)} ${fx(b * 2)} ${fx(b * 2)}`,
      juice(r, kind, s * 0.5),
      {
        '--t': `${fx(0.15 + i * 0.6)}s`,
      }
    );
  });
  // slices from above: each comes down fast, slows in the drink and hangs there, its bubbles going up past it
  const wide = W / M > 1.3;
  [
    ['lime', 0.24, 0.44, 0.25],
    ['orange', 0.7, 0.3, 0.3],
    ['blood', 0.42, 0.72, 0.27],
    ['lemon', wide ? 0.88 : 0.78, 0.66, 0.24],
  ].forEach(([kind, x, y, size], i) => {
    const s = M * size;
    const t = 0.3 + i * 0.36;
    const [w, tall] = [s * 0.9, H * 0.3];
    let trail = '';
    for (let k = 0; k < 16; k++) {
      const q = M * between(r, 0.007, 0.024);
      const at = r();
      trail += oval(w * (0.5 + (r() - 0.5) * (0.35 + at * 0.45)), q + (tall - q * 2) * (1 - at), q, q);
    }
    h += sprite(
      'bn-trail',
      W * x - w / 2,
      H * y - tall,
      w,
      tall,
      `0 0 ${fx(w)} ${fx(tall)}`,
      `<path d="${trail}" style="fill:#fff;fill-opacity:.8;stroke:#dda925;stroke-opacity:.8;stroke-width:${fx(M * 0.0028)}"/>`,
      {
        '--up': `${fx(-H * 0.16)}px`,
        '--t': `${fx(t + 0.06)}s`,
      }
    );
    h += el(
      'bn-dunk',
      {
        left: `${fx(W * x - s / 2)}px`,
        top: `${fx(H * y - s / 2)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        '--from': `${fx(-H * y - s)}px`,
        '--by': `${fx(-M * 0.05)}px`,
        '--spin': deg((i % 2 ? -1 : 1) * between(r, 150, 260)),
        '--t': `${fx(t)}s`,
      },
      citrusSlice(r, kind)
    );
  });
  // 60 bubbles in 12 rushes of five
  const fizz = [];
  for (let i = 0; i < 60; i++) {
    fizz.push({
      s: between(r, 1.4, 5.6),
      x: i % 5 ? between(r, 0, 97) : ((i / 5) * 0.618 * 97 + 6) % 97,
      d: between(r, 1, 1.9),
      t: ((i / 60) * 2.5 + r() * 0.2) % 2.5,
      rs: r(),
      sx: between(r, 0.5, 1.8),
      sd: between(r, 0.3, 0.6),
      sdelay: 0,
    });
  }
  h += bubbleGroups(fizz, 5, 'bn-bubble bn-fizz', (b) => ({ '--d': `${fx(b.d)}s`, '--t': `${fx(b.t)}s` }));
  // glints, like sun on a shaken glass
  for (let i = 0; i < 10; i++) {
    const s = M * between(r, 0.06, 0.12);
    h += el(
      'bn-flash',
      {
        left: `${fx(W * ((i * 0.618 + 0.1) % 1) - s / 2)}px`,
        top: `${fx(H * ((i + r()) / 10) - s / 2)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        '--t': `${fx(0.3 + ((i * 7) % 10) * 0.24)}s`,
      },
      FIZZ_GLINT
    );
  }
  return h;
}

// ======================================================================
// Library
// ======================================================================

// Spines: cloth and leather in old colours. The last two are pale, so what's
// stamped on them is dark, not gilt.
const SPINES = [
  '#7c2f3a',
  '#2f5d50',
  '#2c4770',
  '#a87b32',
  '#2f6f7a',
  '#5a3a6a',
  '#9a4f2c',
  '#6b6b34',
  '#4d5566',
  '#8a3b2e',
  '#3b5a3a',
  '#73452f',
  '#cdbb92',
  '#b9ad8f',
];
const PALE = new Set(['#cdbb92', '#b9ad8f']);
const GILT = '#e2c170';
const BRASS = '#b8923e';

/**
 * A book standing on a shelf, seen spine on: x its left edge, base its foot.
 * `style` is how the spine is dressed: 0 double gilt lines top and bottom,
 * 1 a title label, 2 raised bands, 3 an emblem, 4 a darker head.
 */
function spine(x, base, w, h, color, style) {
  const deco = PALE.has(color) ? '#5b3f25' : GILT;
  const y = base - h;
  // a line across the spine, `t` of the way down it (0 its top, 1 its foot)
  const across = (t) => `M${fx(x + w * 0.12)} ${fx(y + h * t)}h${fx(w * 0.76)}`;
  const lines = [
    across(0.09) + across(0.13) + across(0.87) + across(0.91),
    across(0.07) + across(0.93),
    across(0.18) + across(0.36) + across(0.54) + across(0.72) + across(0.9),
    across(0.1) + across(0.9),
    across(0.22) + across(0.25),
  ][style];
  let g = `<rect x="${fx(x)}" y="${fx(y)}" width="${fx(w)}" height="${fx(h)}" rx="${fx(Math.min(1.6, w * 0.12))}" style="fill:${color}"/>`;
  if (style === 1) {
    g += `<rect x="${fx(x + w * 0.14)}" y="${fx(y + h * 0.18)}" width="${fx(w * 0.72)}" height="${fx(h * 0.22)}" style="fill:${PALE.has(color) ? '#7c2f3a' : '#ead9ad'}"/>`;
  } else if (style === 3) {
    g += `<circle cx="${fx(x + w / 2)}" cy="${fx(y + h * 0.3)}" r="${fx(w * 0.2)}" style="fill:${deco}"/>`;
  } else if (style === 4) {
    g += `<rect x="${fx(x)}" y="${fx(y)}" width="${fx(w)}" height="${fx(h * 0.2)}" rx="${fx(Math.min(1.6, w * 0.12))}" style="fill:#000;fill-opacity:.25"/>`;
  }
  return (
    g +
    `<path d="${lines}" style="stroke:${deco};stroke-opacity:.85;stroke-width:${fx(Math.max(0.6, w * 0.07))}"/>` +
    // a spine is round: darker towards one edge, a line of light near the other
    `<rect x="${fx(x)}" y="${fx(y)}" width="${fx(w * 0.22)}" height="${fx(h)}" style="fill:#000;fill-opacity:.2"/>` +
    `<rect x="${fx(x + w * 0.74)}" y="${fx(y)}" width="${fx(w * 0.1)}" height="${fx(h)}" style="fill:#fff;fill-opacity:.11"/>`
  );
}

/** Books lying flat in a pile `len` long, `n` high. Returns the picture and how high it stands. */
function pile(r, x, base, len, n, M) {
  let g = '';
  let y = base;
  for (let i = 0; i < n; i++) {
    const t = M * between(r, 0.017, 0.027);
    const l = len * between(r, 0.8, 1);
    const x0 = x + (len - l) * r();
    const color = pick(r, SPINES);
    y -= t;
    // a line across the lying book's spine, `f` of the way along it
    const across = (f) => `M${fx(x0 + l * f)} ${fx(y)}v${fx(t)}`;
    g +=
      `<rect x="${fx(x0)}" y="${fx(y)}" width="${fx(l)}" height="${fx(t)}" rx="1.2" style="fill:${color}"/>` +
      `<path d="${across(0.1) + across(0.14) + across(0.86) + across(0.9)}" style="stroke:${PALE.has(color) ? '#5b3f25' : GILT};stroke-opacity:.8;stroke-width:${fx(Math.max(0.6, t * 0.08))}"/>` +
      `<rect x="${fx(x0)}" y="${fx(y)}" width="${fx(l)}" height="${fx(t * 0.22)}" style="fill:#fff;fill-opacity:.1"/>` +
      `<rect x="${fx(x0)}" y="${fx(y + t * 0.74)}" width="${fx(l)}" height="${fx(t * 0.26)}" style="fill:#000;fill-opacity:.22"/>`;
  }
  return [g, base - y];
}

// The world's lands for the globe, on a strip 200 x 100 units: each a list of
// its corners, longitude and latitude in turn.
const LANDS = [
  // North America and Greenland
  [
    -166, 66, -140, 70, -115, 70, -95, 73, -82, 69, -78, 62, -64, 60, -55, 51, -66, 44, -75, 38, -81, 26, -84,
    30, -97, 27, -97, 20, -88, 21, -79, 9, -88, 13, -105, 20, -114, 31, -123, 38, -125, 49, -135, 58, -152,
    60, -165, 55,
  ],
  [-56, 82, -26, 83, -20, 72, -42, 60, -53, 67],
  // South America
  [
    -78, 8, -62, 11, -50, 1, -35, -7, -40, -22, -56, -35, -66, -45, -69, -54, -75, -48, -71, -30, -71, -18,
    -81, -5,
  ],
  // Africa and Madagascar
  [
    -17, 14, -16, 24, -7, 35, 10, 37, 20, 31, 32, 31, 38, 20, 44, 11, 51, 11, 41, -4, 40, -16, 33, -27, 26,
    -34, 18, -34, 12, -17, 9, 1, 4, 6, -8, 5,
  ],
  [44, -24, 47, -25, 50, -15, 46, -16],
  // Europe and Asia, with Britain, Japan and the islands to the south
  [
    -9, 37, -9, 43, -2, 44, -3, 48, 5, 53, 9, 57, 5, 61, 15, 69, 28, 71, 45, 67, 68, 72, 100, 77, 140, 73,
    178, 69, 163, 60, 157, 52, 153, 59, 138, 54, 133, 43, 127, 36, 121, 38, 122, 30, 110, 20, 107, 10, 103, 2,
    98, 12, 90, 22, 80, 15, 77, 8, 72, 20, 60, 25, 57, 20, 45, 13, 35, 30, 36, 36, 27, 37, 24, 38, 19, 41, 13,
    45, 17, 39, 9, 44, 0, 39, -5, 36,
  ],
  [-5, 50, 1, 52, -3, 58, -6, 56],
  [131, 32, 140, 36, 143, 43, 138, 38],
  [96, 5, 105, -5, 114, -8, 106, -3],
  [109, 1, 117, 6, 116, -4],
  [131, -1, 143, -4, 150, -10, 139, -8],
  // Australia and New Zealand
  [
    114, -23, 123, -17, 131, -12, 136, -15, 142, -11, 146, -19, 153, -27, 150, -37, 140, -38, 131, -32, 116,
    -35,
  ],
  [167, -46, 174, -41, 177, -38, 172, -44],
  // Antarctica
  [-180, -76, -120, -73, -60, -66, 0, -70, 60, -67, 140, -67, 180, -76, 180, -90, -180, -90],
];
const WORLD = LANDS.map((land) => {
  let d = '';
  for (let i = 0; i < land.length; i += 2)
    d += `${i ? 'L' : 'M'}${fx((land[i] + 180) / 1.8)} ${fx((90 - land[i + 1]) / 1.8)}`;
  return `${d}Z`;
}).join('');

// Things kept on the shelves among the books. Each is drawn standing on
// `base` around `cx`, sized to a shelf `s` high, and takes `w` shelf-heights
// of room. A moving part is pushed onto `live` (HTML put over the picture, and over the wall's
// shade: `dark` is how dark that is there).
const ORNAMENTS = {
  // a bracket clock, its pendulum swinging behind a little window
  clock: {
    w: 0.62,
    draw(r, cx, base, s, live) {
      const cw = s * 0.5;
      const sh = s * 0.56; // where the case's shoulders are
      const dy = base - sh - s * 0.04;
      let ticks = '';
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        ticks += `M${fx(cx + Math.cos(a) * cw * 0.27)} ${fx(dy + Math.sin(a) * cw * 0.27)}L${fx(cx + Math.cos(a) * cw * 0.33)} ${fx(dy + Math.sin(a) * cw * 0.33)}`;
      }
      const wy = base - s * 0.36; // the window's top
      const pl = s * 0.24; // the pendulum's length
      live.push(
        el(
          'bn-pend',
          {
            left: `${fx(cx - s * 0.05)}px`,
            top: `${fx(wy + s * 0.01)}px`,
            width: `${fx(s * 0.1)}px`,
            height: `${fx(pl)}px`,
          },
          `<svg viewBox="0 0 20 48"><path d="M10 0V36" style="stroke:${GILT};stroke-width:1.6"/><circle cx="10" cy="39" r="7" style="fill:${GILT}"/><circle cx="8" cy="37" r="2.4" style="fill:#fff;fill-opacity:.5"/></svg>`
        )
      );
      return (
        `<rect x="${fx(cx - cw * 0.6)}" y="${fx(base - s * 0.05)}" width="${fx(cw * 1.2)}" height="${fx(s * 0.05)}" style="fill:#4f2f1d"/>` +
        `<path d="M${fx(cx - cw / 2)} ${fx(base - s * 0.05)}V${fx(base - sh)}A${fx(cw / 2)} ${fx(cw / 2)} 0 0 1 ${fx(cx + cw / 2)} ${fx(base - sh)}V${fx(base - s * 0.05)}Z" style="fill:#7d4c2e;stroke:#4a2b1a;stroke-width:${fx(Math.max(1, s * 0.014))}"/>` +
        `<circle cx="${fx(cx)}" cy="${fx(dy)}" r="${fx(cw * 0.37)}" style="fill:#f3e6c4;stroke:${GILT};stroke-width:${fx(Math.max(1, s * 0.02))}"/>` +
        `<path d="${ticks}" style="stroke:#3a2416;stroke-width:${fx(Math.max(0.7, s * 0.008))}"/>` +
        `<path d="M${fx(cx)} ${fx(dy)}L${fx(cx - cw * 0.14)} ${fx(dy - cw * 0.11)}M${fx(cx)} ${fx(dy)}L${fx(cx + cw * 0.2)} ${fx(dy - cw * 0.14)}" style="stroke:#2b1a12;stroke-width:${fx(Math.max(1, s * 0.016))};stroke-linecap:round"/>` +
        `<rect x="${fx(cx - cw * 0.27)}" y="${fx(wy)}" width="${fx(cw * 0.54)}" height="${fx(s * 0.27)}" rx="2" style="fill:#1b110f;stroke:${GILT};stroke-opacity:.7;stroke-width:${fx(Math.max(0.7, s * 0.01))}"/>`
      );
    },
  },
  // a globe on a brass stand, turning
  globe: {
    w: 0.7,
    draw(r, cx, base, s, live) {
      const gr = s * 0.27;
      const cy = base - s * 0.47;
      live.push(
        el(
          'bn-globe',
          {
            left: `${fx(cx - gr)}px`,
            top: `${fx(cy - gr)}px`,
            width: `${fx(gr * 2)}px`,
            height: `${fx(gr * 2)}px`,
            '--d': '36s',
          },
          // (the world twice, end to end, so that the turning never shows a join)
          `<svg viewBox="0 0 400 100"><rect width="400" height="100" style="fill:#2f7391"/><path d="M0 26.7H400M0 50H400M0 73.3H400" style="stroke:#fff;stroke-opacity:.16;stroke-width:.7"/><g style="fill:#9cbd72;stroke:#9cbd72;stroke-width:1.6;stroke-linejoin:round"><path d="${WORLD}"/><path d="${WORLD}" transform="translate(200 0)"/></g></svg>`
        )
      );
      return (
        `<ellipse cx="${fx(cx)}" cy="${fx(base - s * 0.025)}" rx="${fx(s * 0.17)}" ry="${fx(s * 0.03)}" style="fill:#8a6a2c"/>` +
        `<rect x="${fx(cx - s * 0.018)}" y="${fx(base - s * 0.2)}" width="${fx(s * 0.036)}" height="${fx(s * 0.18)}" style="fill:${BRASS}"/>` +
        `<circle cx="${fx(cx)}" cy="${fx(cy)}" r="${fx(gr * 1.1)}" style="fill:none;stroke:${BRASS};stroke-width:${fx(Math.max(1, s * 0.025))}"/>` +
        `<circle cx="${fx(cx)}" cy="${fx(cy)}" r="${fx(gr)}" style="fill:#2f7391"/>`
      );
    },
  },
  // a candle in a brass holder, its flame alive
  candle: {
    w: 0.42,
    draw(r, cx, base, s, live) {
      const top = base - s * 0.44; // the top of the wax
      const fw = s * 0.11;
      const fh = s * 0.21;
      const R = s * 0.62;
      live.push(
        el('bn-warm', {
          left: `${fx(cx - R)}px`,
          top: `${fx(top - fh * 0.6 - R)}px`,
          width: `${fx(R * 2)}px`,
          height: `${fx(R * 2)}px`,
          '--d': `${fx(between(r, 1.4, 2.2))}s`,
          '--delay': `${fx(-r() * 2)}s`,
        }),
        el(
          'bn-flame',
          {
            left: `${fx(cx - fw / 2)}px`,
            top: `${fx(top - s * 0.025 - fh)}px`,
            width: `${fx(fw)}px`,
            height: `${fx(fh)}px`,
            '--d': `${fx(between(r, 0.5, 0.8))}s`,
          },
          '<svg viewBox="0 0 20 40"><path d="M10 0C16 12 20 20 20 28A10 11 0 0 1 0 28C0 20 4 12 10 0Z" style="fill:#ffb13b"/><path d="M10 12C14 20 15.5 25 15.5 30A5.5 7 0 0 1 4.5 30C4.5 25 6 20 10 12Z" style="fill:#fff3bf"/></svg>'
        )
      );
      return (
        `<ellipse cx="${fx(cx)}" cy="${fx(base - s * 0.02)}" rx="${fx(s * 0.15)}" ry="${fx(s * 0.03)}" style="fill:#8f6f2c"/>` +
        `<path d="M${fx(cx - s * 0.07)} ${fx(base - s * 0.02)}L${fx(cx - s * 0.055)} ${fx(base - s * 0.09)}H${fx(cx + s * 0.055)}L${fx(cx + s * 0.07)} ${fx(base - s * 0.02)}Z" style="fill:${BRASS}"/>` +
        `<circle cx="${fx(cx + s * 0.16)}" cy="${fx(base - s * 0.05)}" r="${fx(s * 0.035)}" style="fill:none;stroke:${BRASS};stroke-width:${fx(Math.max(1, s * 0.016))}"/>` +
        `<rect x="${fx(cx - s * 0.045)}" y="${fx(top)}" width="${fx(s * 0.09)}" height="${fx(s * 0.36)}" rx="${fx(s * 0.01)}" style="fill:#f3e8ce"/>` +
        `<rect x="${fx(cx + s * 0.012)}" y="${fx(top)}" width="${fx(s * 0.033)}" height="${fx(s * 0.36)}" style="fill:#b99a68;fill-opacity:.45"/>` +
        // wax that ran down, and the wick
        `<path d="M${fx(cx - s * 0.045)} ${fx(top)}v${fx(s * 0.14)}q${fx(s * 0.012)} ${fx(s * 0.03)} ${fx(s * 0.024)} 0V${fx(top)}Z" style="fill:#fff7e3"/>` +
        `<path d="M${fx(cx)} ${fx(top)}v${fx(-s * 0.03)}" style="stroke:#2b1a12;stroke-width:${fx(Math.max(0.8, s * 0.01))}"/>`
      );
    },
  },
  // ivy in a clay pot, trailing down over the shelf below
  ivy: {
    w: 0.5,
    draw(r, cx, base, s, live, dark = 0) {
      // one ivy leaf at (x, y), turned `a` degrees and `k` times its size
      const leaf = (x, y, a, k) =>
        `<path transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(a)}) scale(${fx(k)})" d="M0 0C-5-3-6-9 0-13C6-9 5-3 0 0Z"/>`;
      /** `colour` as dark as the wall is there, for the part that trails. */
      const shade = (colour) => mix(colour, '#0e0608', dark * 0.85);
      let vines = '';
      let leaves = '';
      for (let v = 0; v < 4; v++) {
        const x0 = 30 + (v - 1.5) * 7;
        const len = between(r, 50, 96);
        const sway = between(r, 5, 11) * (v % 2 ? 1 : -1);
        vines += `M${fx(x0)} 4C${fx(x0 + sway)} ${fx(len * 0.3)} ${fx(x0 - sway)} ${fx(len * 0.65)} ${fx(x0 + sway * 0.4)} ${fx(len)}`;
        for (let k = 1; k <= 7; k++) {
          const t = k / 7;
          // (a point on that curve)
          const u = 1 - t;
          const x =
            u * u * u * x0 +
            3 * u * u * t * (x0 + sway) +
            3 * u * t * t * (x0 - sway) +
            t * t * t * (x0 + sway * 0.4);
          const y = u * u * u * 4 + 3 * u * u * t * len * 0.3 + 3 * u * t * t * len * 0.65 + t * t * t * len;
          leaves += leaf(
            x,
            y,
            (k % 2 ? 1 : -1) * between(r, 60, 120),
            between(r, 0.5, 0.85) * (1.1 - t * 0.35)
          );
        }
      }
      live.push(
        el(
          'bn-ivy',
          {
            left: `${fx(cx - s * 0.3)}px`,
            top: `${fx(base - s * 0.27)}px`,
            width: `${fx(s * 0.6)}px`,
            height: `${fx(s)}px`,
            '--d': `${fx(between(r, 4.5, 6.5))}s`,
            '--delay': `${fx(-r() * 6)}s`,
            '--a': '2deg',
          },
          `<svg viewBox="0 0 60 100" style="overflow:visible"><path d="${vines}" style="fill:none;stroke:${shade('#3c6b3a')};stroke-width:1.2;stroke-linecap:round"/><g style="fill:${shade('#5b9a53')}">${leaves}</g></svg>`
        )
      );
      // the pot, and the leaves standing up out of it: side by side like a fan, taller and darker ones
      // between them at the back, each with a vein down its middle
      const [behind, front] = [[], []];
      /** One that stands `t` of the way from the middle (-0.5: left, 0.5: right), `k` times its size. */
      const upright = (t, k, colour) =>
        `<g transform="translate(${fx(cx + t * s * 0.2)} ${fx(base - s * 0.24)}) rotate(${fx(t * 118)}) scale(${fx((k * s) / 100)})">` +
        `<path d="M0 0C-5-3-6-9 0-13C6-9 5-3 0 0Z" style="fill:${colour}"/>` +
        `<path d="M0 0V-10" style="stroke:#24482a;stroke-width:.6;stroke-opacity:.6"/></g>`;
      for (let i = 0; i < 7; i++) {
        const t = (i + between(r, 0.3, 0.7)) / 7 - 0.5;
        front.push(upright(t, between(r, 1, 1.4), r() < 0.5 ? '#4a8446' : '#5b9a53'));
        if (i) behind.push(upright(i / 7 - 0.5, i % 2 ? 1.55 : 1.85, i % 2 ? '#386b39' : '#2f5c31'));
      }
      const up = behind.join('') + front.join('');
      return (
        up +
        `<path d="M${fx(cx - s * 0.14)} ${fx(base - s * 0.24)}H${fx(cx + s * 0.14)}L${fx(cx + s * 0.1)} ${fx(base)}H${fx(cx - s * 0.1)}Z" style="fill:#b5653a"/>` +
        `<rect x="${fx(cx - s * 0.155)}" y="${fx(base - s * 0.27)}" width="${fx(s * 0.31)}" height="${fx(s * 0.05)}" rx="1.5" style="fill:#c9774a"/>` +
        `<path d="M${fx(cx + s * 0.03)} ${fx(base - s * 0.22)}H${fx(cx + s * 0.14)}L${fx(cx + s * 0.1)} ${fx(base)}H${fx(cx + s * 0.05)}Z" style="fill:#000;fill-opacity:.18"/>`
      );
    },
  },
  // a bronze owl that blinks now and then
  owl: {
    w: 0.52,
    draw(r, cx, base, s, live) {
      const er = s * 0.062; // an eye's radius
      const ey = base - s * 0.5;
      // (rows of feathers down its breast: three, two, then three again)
      let feathers = '';
      for (let row = 0; row < 4; row++) {
        const n = row % 2 ? 2 : 3;
        for (let k = 0; k < n; k++) {
          const x = cx + (k - (n - 1) / 2) * s * 0.062;
          const y = base - s * 0.335 + row * s * 0.062;
          feathers += `M${fx(x - s * 0.027)} ${fx(y)}q${fx(s * 0.027)} ${fx(s * 0.045)} ${fx(s * 0.054)} 0`;
        }
      }
      for (const side of [-1, 1]) {
        live.push(
          el('bn-lid', {
            left: `${fx(cx + side * s * 0.085 - er)}px`,
            top: `${fx(ey - er)}px`,
            width: `${fx(er * 2)}px`,
            height: `${fx(er * 2)}px`,
            '--delay': `${fx(-r() * 2)}s`,
          })
        );
      }
      return (
        `<rect x="${fx(cx - s * 0.16)}" y="${fx(base - s * 0.04)}" width="${fx(s * 0.32)}" height="${fx(s * 0.04)}" rx="1" style="fill:#3d2a1c"/>` +
        // ear tufts, body, its paler breast, wings and claws (in units of a hundredth of a shelf)
        `<g transform="translate(${fx(cx)} ${fx(base)}) scale(${+(s / 100).toFixed(4)})">` +
        '<path d="M-16 -50L-17 -68L-5 -60ZM16 -50L17 -68L5 -60Z" style="fill:#7a5a2e"/>' +
        '<path d="M0 -63C22 -63 20 -20 13 -4H-13C-20 -20 -22 -63 0 -63Z" style="fill:#94703a"/>' +
        '<path d="M0 -41C10 -41 12.4 -30 11 -19C10 -11 6 -6 0 -5C-6 -6 -10 -11 -11 -19C-12.4 -30 -10 -41 0 -41Z" style="fill:#b08a4c"/>' +
        '<path d="M-16.8 -42C-19.6 -26 -17.4 -12 -12.4 -4.6C-9.4 -14 -9 -30 -16.8 -42ZM16.8 -42C19.6 -26 17.4 -12 12.4 -4.6C9.4 -14 9 -30 16.8 -42Z" style="fill:#6c4f28"/>' +
        '<path d="M-14.6 -14L-11.4 -19M-15.8 -21L-12 -26.6M-16.2 -28.4L-12.8 -33.6M14.6 -14L11.4 -19M15.8 -21L12 -26.6M16.2 -28.4L12.8 -33.6" style="fill:none;stroke:#8f6d39;stroke-width:1;stroke-linecap:round"/>' +
        '<path d="M-7.6 -4V-6.6M-5.4 -4V-7M-3.2 -4V-6.6M7.6 -4V-6.6M5.4 -4V-7M3.2 -4V-6.6" style="stroke:#d6aa4a;stroke-width:1.8;stroke-linecap:round"/>' +
        '<path d="M-16.4 -59.6C-11 -58.6 -4 -55.6 0 -50.4C4 -55.6 11 -58.6 16.4 -59.6C12 -56 6 -52 1.6 -46.4H-1.6C-6 -52 -12 -56 -16.4 -59.6Z" style="fill:#7a5a2e"/></g>' +
        `<path d="${feathers}" style="fill:none;stroke:#6c4f28;stroke-width:${fx(Math.max(0.7, s * 0.012))};stroke-linecap:round"/>` +
        // eyes and beak
        [-1, 1]
          .map(
            (side) =>
              `<circle cx="${fx(cx + side * s * 0.085)}" cy="${fx(ey)}" r="${fx(er)}" style="fill:#f6e7b6;stroke:${GILT};stroke-width:${fx(Math.max(0.8, s * 0.014))}"/>` +
              `<circle cx="${fx(cx + side * s * 0.085)}" cy="${fx(ey)}" r="${fx(er * 0.48)}" style="fill:#1c1410"/>`
          )
          .join('') +
        `<path d="M${fx(cx - s * 0.025)} ${fx(ey + s * 0.04)}H${fx(cx + s * 0.025)}L${fx(cx)} ${fx(ey + s * 0.1)}Z" style="fill:#d6aa4a"/>`
      );
    },
  },
  // an hourglass, part run through
  hourglass: {
    w: 0.4,
    draw(r, cx, base, s) {
      const a = s * 0.1; // half the glass's width
      const n = s * 0.012; // half the neck's
      const y1 = base - s * 0.52;
      const y2 = base - s * 0.05;
      const ym = (y1 + y2) / 2;
      // one of the hourglass's two wooden ends: a bar across at height y
      const bar = (y) =>
        `<rect x="${fx(cx - s * 0.14)}" y="${fx(y)}" width="${fx(s * 0.28)}" height="${fx(s * 0.045)}" rx="1.5" style="fill:#6a4530"/><rect x="${fx(cx - s * 0.13)}" y="${fx(y + s * 0.005)}" width="${fx(s * 0.26)}" height="${fx(s * 0.011)}" rx="1" style="fill:#a1744f"/>`;
      return (
        `<path d="M${fx(cx - s * 0.12)} ${fx(y1)}V${fx(y2)}M${fx(cx + s * 0.12)} ${fx(y1)}V${fx(y2)}" style="stroke:#8a5e3c;stroke-width:${fx(Math.max(1, s * 0.02))}"/>` +
        // sand below (a heap), above (what's left) and falling
        `<path d="M${fx(cx - a * 0.86)} ${fx(y2)}Q${fx(cx)} ${fx(y2 - s * 0.2)} ${fx(cx + a * 0.86)} ${fx(y2)}Z" style="fill:#e6c57c"/>` +
        `<path d="M${fx(cx - a * 0.5)} ${fx(ym - s * 0.09)}H${fx(cx + a * 0.5)}L${fx(cx)} ${fx(ym - s * 0.005)}Z" style="fill:#e6c57c"/>` +
        `<path d="M${fx(cx)} ${fx(ym)}V${fx(y2 - s * 0.08)}" style="stroke:#e6c57c;stroke-width:${fx(Math.max(0.7, s * 0.008))}"/>` +
        `<path d="M${fx(cx - a)} ${fx(y1)}C${fx(cx - a)} ${fx(ym - s * 0.08)} ${fx(cx - n)} ${fx(ym - s * 0.04)} ${fx(cx - n)} ${fx(ym)}C${fx(cx - n)} ${fx(ym + s * 0.04)} ${fx(cx - a)} ${fx(ym + s * 0.08)} ${fx(cx - a)} ${fx(y2)}H${fx(cx + a)}C${fx(cx + a)} ${fx(ym + s * 0.08)} ${fx(cx + n)} ${fx(ym + s * 0.04)} ${fx(cx + n)} ${fx(ym)}C${fx(cx + n)} ${fx(ym - s * 0.04)} ${fx(cx + a)} ${fx(ym - s * 0.08)} ${fx(cx + a)} ${fx(y1)}Z" style="fill:#cfe8ef;fill-opacity:.2;stroke:#e6f3f6;stroke-opacity:.6;stroke-width:${fx(Math.max(0.7, s * 0.01))}"/>` +
        bar(y1 - s * 0.045) +
        bar(y2)
      );
    },
  },
  // a small painting in a gilt frame, leaning back against the wall
  frame: {
    w: 0.56,
    draw(r, cx, base, s) {
      const w = s * 0.44;
      const h = s * 0.54;
      const x = cx - w / 2;
      const y = base - h;
      const m = w * 0.13; // the frame's width
      return (
        `<g transform="rotate(${fx(between(r, -4, 4))} ${fx(cx)} ${fx(base)})">` +
        `<rect x="${fx(x)}" y="${fx(y)}" width="${fx(w)}" height="${fx(h)}" rx="1.5" style="fill:${BRASS}"/>` +
        `<rect x="${fx(x + m * 0.4)}" y="${fx(y + m * 0.4)}" width="${fx(w - m * 0.8)}" height="${fx(h - m * 0.8)}" style="fill:none;stroke:#e9cf86;stroke-width:${fx(Math.max(0.6, m * 0.16))}"/>` +
        `<rect x="${fx(x + m)}" y="${fx(y + m)}" width="${fx(w - m * 2)}" height="${fx(h - m * 2)}" style="fill:#a9cbd3"/>` +
        `<circle cx="${fx(x + w * 0.64)}" cy="${fx(y + h * 0.36)}" r="${fx(w * 0.08)}" style="fill:#f6d57a"/>` +
        `<path d="M${fx(x + m)} ${fx(y + h * 0.62)}Q${fx(x + w * 0.36)} ${fx(y + h * 0.42)} ${fx(x + w * 0.56)} ${fx(y + h * 0.6)}T${fx(x + w - m)} ${fx(y + h * 0.56)}V${fx(y + h - m)}H${fx(x + m)}Z" style="fill:#5f8a5a"/>` +
        `<path d="M${fx(x + m)} ${fx(y + h * 0.74)}Q${fx(x + w * 0.5)} ${fx(y + h * 0.62)} ${fx(x + w - m)} ${fx(y + h * 0.76)}V${fx(y + h - m)}H${fx(x + m)}Z" style="fill:#3f6b46"/>` +
        '</g>'
      );
    },
  },
  // an inkwell with a quill standing in it
  inkwell: {
    w: 0.5,
    draw(r, cx, base, s) {
      const bw = s * 0.2;
      const bh = s * 0.15;
      const x = cx - s * 0.08;
      // the quill: from the bottle's mouth, up and away to the right
      const qx = x;
      const qy = base - bh - s * 0.03;
      return (
        `<g transform="rotate(24 ${fx(qx)} ${fx(qy)})">` +
        `<path d="M${fx(qx)} ${fx(qy + s * 0.03)}V${fx(qy - s * 0.56)}" style="stroke:#e9dfc6;stroke-width:${fx(Math.max(0.8, s * 0.012))};stroke-linecap:round"/>` +
        `<path d="M${fx(qx)} ${fx(qy - s * 0.12)}C${fx(qx - s * 0.09)} ${fx(qy - s * 0.2)} ${fx(qx - s * 0.085)} ${fx(qy - s * 0.44)} ${fx(qx)} ${fx(qy - s * 0.58)}C${fx(qx + s * 0.085)} ${fx(qy - s * 0.44)} ${fx(qx + s * 0.09)} ${fx(qy - s * 0.2)} ${fx(qx)} ${fx(qy - s * 0.12)}Z" style="fill:#f4ecd6"/>` +
        `<path d="M${fx(qx)} ${fx(qy - s * 0.12)}C${fx(qx + s * 0.09)} ${fx(qy - s * 0.2)} ${fx(qx + s * 0.085)} ${fx(qy - s * 0.44)} ${fx(qx)} ${fx(qy - s * 0.58)}Z" style="fill:#d9ceb2"/>` +
        '</g>' +
        `<rect x="${fx(x - bw / 2)}" y="${fx(base - bh)}" width="${fx(bw)}" height="${fx(bh)}" rx="${fx(s * 0.02)}" style="fill:#1f2a44"/>` +
        `<rect x="${fx(x - bw * 0.3)}" y="${fx(base - bh - s * 0.04)}" width="${fx(bw * 0.6)}" height="${fx(s * 0.05)}" rx="1" style="fill:#2c3a5c"/>` +
        `<rect x="${fx(x - bw * 0.36)}" y="${fx(base - bh * 0.8)}" width="${fx(bw * 0.14)}" height="${fx(bh * 0.6)}" style="fill:#fff;fill-opacity:.22"/>`
      );
    },
  },
};
// (the ones that can turn up anywhere; the rest are placed, one or two each)
const SMALL_ORNAMENTS = ['hourglass', 'frame', 'inkwell'];

/**
 * One shelf's contents between x0 and x1, standing on `base` with `clear`
 * head room: books upright (singly, in matching sets, now and then one
 * leaning on its neighbours), piles lying flat, small things, gaps.
 * `special` is an ornament that must be there (at the `side` end); `plain`
 * keeps other ornaments off the shelf, and `behind` ([from, to]) out of the
 * way of the ladder, which would hide them. `dark`: how dark the wall's shade is there (0-1).
 */
function shelfRun(r, x0, x1, base, clear, M, live, special, side, plain = false, behind = [0, 0], dark = 0) {
  let g = '';
  let x = x0 + M * 0.005;
  let end = x1 - M * 0.005;
  const gap = M * 0.012;
  if (special) {
    const w = ORNAMENTS[special].w * clear;
    if (side === 'start') {
      g += ORNAMENTS[special].draw(r, x + w / 2, base, clear, live, dark);
      x += w + gap;
    } else {
      g += ORNAMENTS[special].draw(r, end - w / 2, base, clear, live, dark);
      end -= w + gap;
    }
  }
  let set = null; // a run of matching volumes still to draw
  let small = !!special || plain; // (one ornament a shelf is plenty; none where `plain`)
  let last = 0; // the height of the book just drawn (0: none to lean on)
  while (x < end - M * 0.02) {
    const left = end - x;
    if (set) {
      g += spine(x, base, set.w, set.h, set.color, set.style);
      x += set.w;
      last = set.h;
      if (--set.n <= 0) set = null;
      continue;
    }
    const roll = r();
    if (roll < 0.13 && left > M * 0.14) {
      set = {
        n: 3 + Math.floor(r() * 4),
        w: M * between(r, 0.024, 0.036),
        h: clear * between(r, 0.7, 0.92),
        color: pick(r, SPINES),
        style: Math.floor(r() * 5),
      };
      continue;
    }
    if (roll < 0.2 && left > M * 0.13) {
      const len = Math.min(left - gap, M * between(r, 0.085, 0.12));
      g += pile(r, x + gap * 0.5, base, len, 2 + Math.floor(r() * 3), M)[0];
      x += len + gap * 1.5;
      last = 0;
      continue;
    }
    if (roll < 0.27 && !small) {
      const kind = pick(r, SMALL_ORNAMENTS);
      const w = ORNAMENTS[kind].w * clear;
      if (left > w + gap && (x > behind[1] || x + w < behind[0])) {
        g += ORNAMENTS[kind].draw(r, x + gap * 0.5 + w / 2, base, clear, live);
        x += w + gap;
        small = true;
        last = 0;
        continue;
      }
    }
    if (roll < 0.31) {
      x += M * between(r, 0.008, 0.03);
      last = 0;
      continue;
    }
    const w = M * between(r, 0.02, 0.04);
    const h = clear * between(r, 0.58, 0.94);
    // now and then a book has slumped against the ones before it
    const lean = between(r, 9, 16);
    const reach = h * Math.sin((lean * Math.PI) / 180);
    if (r() < 0.1 && last > h * 0.8 && left > reach + w + gap) {
      g += `<g transform="rotate(${fx(-lean)} ${fx(x + reach)} ${fx(base)})">${spine(x + reach, base, w, h, pick(r, SPINES), Math.floor(r() * 5))}</g>`;
      x += reach + w + gap * 0.6;
      last = 0;
      continue;
    }
    if (w > left) break;
    g += spine(x, base, w, h, pick(r, SPINES), Math.floor(r() * 5));
    x += w;
    last = h;
  }
  return g;
}

/**
 * Library: a wall of books by lamplight: shelf upon shelf, a rolling ladder
 * on its brass rail, wall lamps, a clock ticking, a globe turning, candles,
 * ivy, and dust drifting in the light.
 */
function library(r) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const M = Math.min(W, H);
  const uw = M * 0.024; // an upright's width
  const top = M * 0.052; // the cornice
  const foot = M * 0.066; // the plinth
  const bays = Math.max(2, Math.round(W / (M * 0.47)));
  const rows = Math.max(3, Math.round((H - top - foot) / (M * 0.235)));
  const bw = (W - uw * (bays + 1)) / bays;
  const ch = (H - top - foot) / rows; // a shelf's height, board and all
  const bt = M * 0.017; // a board's thickness
  const clear = ch - bt;
  const live = [];
  const lx = uw + Math.floor(bays / 2) * (bw + uw) + bw * 0.34; // where the ladder stands
  const wb = M * 0.13; // its width at the foot
  // the wall lamps: one on each outer upright, between the crossword and the wheel
  const sy = H * (W < H ? 0.59 : 0.45);
  const lamps = [
    [uw + M * 0.062, 1],
    [W - uw - M * 0.062, -1],
  ];
  layout.lamps = lamps.map(([x]) => [x, sy]); // (they flare up in the win)
  const lampRow = Math.min(rows - 1, Math.max(0, Math.floor((sy - top) / ch)));
  // Where the bigger things go: [bay, how far down (0-1), what]. They stand
  // at the outer ends of the outer bays, where the game covers them least.
  const special = new Map();
  // (a lamp close below the board above it: what's on that one would seem to stand on the lamp)
  const perched = sy - M * 0.06 < top + lampRow * ch;
  /** Whether the shelf `row` in `bay` is free for `what`: no lamp in the way, and ivy only hangs down over books. */
  const fits = (bay, row, what) => {
    const outer = bay === 0 || bay === bays - 1;
    if (special.has(`${bay},${row}`)) return false;
    if (outer && (row === lampRow || (perched && row === lampRow - 1))) return false;
    return what === 'ivy' ? !special.has(`${bay},${row + 1}`) : special.get(`${bay},${row - 1}`) !== 'ivy';
  };
  // Give one of the bigger things (`what`) a shelf in `bay`, about `down` of
  // the way down the wall (0 top, 1 bottom), or else the next one below it
  // that's free for it. With only a few shelves, there may be none: then it's left out.
  const place = (bay, down, what) => {
    let row = Math.min(rows - 1, Math.max(0, Math.round(down * (rows - 1))));
    for (let tries = 0; tries < rows; tries++, row = (row + 1) % rows)
      if (fits(bay, row, what)) {
        special.set(`${bay},${row}`, what);
        return;
      }
  };
  place(0, 0.1, 'ivy');
  place(0, 0.72, 'clock');
  place(0, 0.95, 'candle');
  place(bays - 1, 0.3, 'globe');
  place(bays - 1, 0.78, 'candle');
  place(bays - 1, 1, 'ivy');
  place(bays > 2 ? 1 : bays - 1, 0, 'owl');
  if (bays > 2) place(bays - 2, 0.5, 'ivy');

  const wood = '#6a4530';
  let art =
    '<defs>' +
    '<linearGradient id="bn-shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c0506" stop-opacity=".62"/><stop offset="1" stop-color="#0c0506" stop-opacity="0"/></linearGradient>' +
    '<linearGradient id="bn-dim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0e0608" stop-opacity=".6"/><stop offset=".24" stop-color="#0e0608" stop-opacity="0"/><stop offset=".72" stop-color="#0e0608" stop-opacity="0"/><stop offset="1" stop-color="#0e0608" stop-opacity=".66"/></linearGradient>' +
    `<linearGradient id="bn-mid" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0e0608" stop-opacity="0"/><stop offset=".5" stop-color="#0e0608" stop-opacity="${fx(Math.min(0.42, Math.max(0, (W / M - 1) * 0.3)))}"/><stop offset="1" stop-color="#0e0608" stop-opacity="0"/></linearGradient>` +
    '<radialGradient id="bn-lamp"><stop offset="0" stop-color="#ffcf86" stop-opacity=".5"/><stop offset=".45" stop-color="#ffb060" stop-opacity=".17"/><stop offset="1" stop-color="#ffb060" stop-opacity="0"/></radialGradient>' +
    `<linearGradient id="bn-rail" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1d58c"/><stop offset="1" stop-color="#96712a"/></linearGradient>` +
    '</defs>' +
    // the back of the case
    `<rect width="${fx(W)}" height="${fx(H)}" style="fill:#2a1613"/>`;
  // shelf by shelf: the books, then the shadow of the board above them
  let shades = '';
  for (let b = 0; b < bays; b++) {
    const x0 = uw + b * (bw + uw);
    for (let row = 0; row < rows; row++) {
      const base = top + (row + 1) * ch - bt;
      const what = special.get(`${b},${row}`);
      // (only books on a shelf that has a wall lamp in front of it)
      const lit = row === lampRow && (b === 0 || b === bays - 1);
      // (as dark as bn-dim, below, is just under this shelf)
      const down = Math.min(1, (base + clear * 0.2) / H);
      const dark = Math.max(0, 0.6 * (1 - down / 0.24), 0.66 * ((down - 0.72) / 0.28));
      const behind = [lx - wb * 0.6, lx + wb * 0.6];
      art += shelfRun(
        r,
        x0,
        x0 + bw,
        base,
        clear,
        M,
        live,
        what,
        b === 0 ? 'start' : 'end',
        lit,
        behind,
        dark
      );
      shades += `<rect x="${fx(x0)}" y="${fx(base - clear)}" width="${fx(bw)}" height="${fx(clear * 0.42)}"/>`;
    }
  }
  art += `<g style="fill:url(#bn-shade)">${shades}</g>`;
  // the boards, each with a lit front edge and a shadow line under it
  for (let row = 0; row <= rows; row++) {
    const y = top + row * ch - bt;
    if (row === 0) continue;
    art +=
      `<rect y="${fx(y)}" width="${fx(W)}" height="${fx(bt)}" style="fill:${wood}"/>` +
      `<rect y="${fx(y)}" width="${fx(W)}" height="${fx(bt * 0.22)}" style="fill:#9a6d4a"/>` +
      `<rect y="${fx(y + bt * 0.8)}" width="${fx(W)}" height="${fx(bt * 0.2)}" style="fill:#2f1c14"/>`;
  }
  // the uprights between the bays
  for (let b = 0; b <= bays; b++) {
    const x = b * (bw + uw);
    art +=
      `<rect x="${fx(x)}" y="${fx(top)}" width="${fx(uw)}" height="${fx(H - top)}" style="fill:#5d3b28"/>` +
      `<rect x="${fx(x)}" y="${fx(top)}" width="${fx(uw * 0.18)}" height="${fx(H - top)}" style="fill:#8a5f40"/>` +
      `<rect x="${fx(x + uw * 0.8)}" y="${fx(top)}" width="${fx(uw * 0.2)}" height="${fx(H - top)}" style="fill:#2f1c14"/>` +
      `<path d="M${fx(x + uw * 0.42)} ${fx(top)}V${fx(H)}M${fx(x + uw * 0.6)} ${fx(top)}V${fx(H)}" style="stroke:#3f281b;stroke-width:${fx(Math.max(0.6, uw * 0.05))}"/>`;
  }
  // the cornice (with a row of dentils) and the plinth (a panel under each bay)
  {
    let dentils = '';
    const dw = M * 0.012;
    for (let x = dw * 0.5; x < W; x += dw * 2) {
      dentils += `<rect x="${fx(x)}" y="${fx(top * 0.56)}" width="${fx(dw)}" height="${fx(top * 0.22)}"/>`;
    }
    art +=
      `<rect width="${fx(W)}" height="${fx(top)}" style="fill:#4b2d1e"/>` +
      `<rect width="${fx(W)}" height="${fx(top * 0.2)}" style="fill:#7a5237"/>` +
      `<rect y="${fx(top * 0.34)}" width="${fx(W)}" height="${fx(top * 0.1)}" style="fill:#2f1c14"/>` +
      `<g style="fill:#7a5237">${dentils}</g>` +
      `<rect y="${fx(top * 0.9)}" width="${fx(W)}" height="${fx(top * 0.1)}" style="fill:#2a1712"/>` +
      `<rect y="${fx(H - foot)}" width="${fx(W)}" height="${fx(foot)}" style="fill:#4b2d1e"/>` +
      `<rect y="${fx(H - foot)}" width="${fx(W)}" height="${fx(foot * 0.14)}" style="fill:#7a5237"/>`;
    for (let b = 0; b < bays; b++) {
      const x0 = uw + b * (bw + uw);
      art += `<rect x="${fx(x0 + bw * 0.06)}" y="${fx(H - foot * 0.72)}" width="${fx(bw * 0.88)}" height="${fx(foot * 0.5)}" rx="1.5" style="fill:#3a2218;stroke:#6a4530;stroke-width:${fx(Math.max(0.8, M * 0.003))}"/>`;
    }
  }
  // the brass rail the ladder runs on, held off the case by a bracket at each upright
  const railY = top + ch - bt - M * 0.012;
  {
    const rt = M * 0.011;
    for (let b = 0; b <= bays; b++) {
      const x = b * (bw + uw) + uw / 2;
      art += `<rect x="${fx(x - rt * 0.6)}" y="${fx(railY - rt * 0.3)}" width="${fx(rt * 1.2)}" height="${fx(rt * 1.6)}" rx="1" style="fill:#8a6a2c"/>`;
    }
    art += `<rect y="${fx(railY)}" width="${fx(W)}" height="${fx(rt)}" rx="${fx(rt / 2)}" style="fill:url(#bn-rail)"/>`;
    // the ladder: hooked over the rail, wheels on the floor, a soft shadow
    // on the books behind it
    const wt = wb * 0.86; // and at the top
    const y0 = railY - M * 0.012;
    const y1 = H - foot * 0.12;
    const rail = M * 0.014;
    // The ladder's shape (two side rails that spread towards the foot, and its
    // rungs), moved by (dx, dy) and filled with `fill` at the opacity `op`:
    // drawn twice below, once as its shadow on the books and once as the
    // ladder.
    const ladder = (dx, dy, fill, op) => {
      let g = '';
      for (const side of [-1, 1]) {
        g += `<path d="M${fx(lx + (side * wt) / 2 - rail / 2 + dx)} ${fx(y0 + dy)}H${fx(lx + (side * wt) / 2 + rail / 2 + dx)}L${fx(lx + (side * wb) / 2 + rail / 2 + dx)} ${fx(y1 + dy)}H${fx(lx + (side * wb) / 2 - rail / 2 + dx)}Z"/>`;
      }
      const n = Math.round((y1 - y0) / (M * 0.07));
      for (let i = 1; i < n; i++) {
        const t = i / n;
        const w = wt + (wb - wt) * t;
        g += `<rect x="${fx(lx - w / 2 + dx)}" y="${fx(y0 + (y1 - y0) * t - rail * 0.4 + dy)}" width="${fx(w)}" height="${fx(rail * 0.8)}" rx="${fx(rail * 0.3)}"/>`;
      }
      return `<g style="fill:${fill};fill-opacity:${op}">${g}</g>`;
    };
    art += ladder(M * 0.012, M * 0.006, '#0c0506', 0.4) + ladder(0, 0, '#a2714a', 1);
    // a lit edge on each side rail, the hooks and the wheels
    for (const side of [-1, 1]) {
      art +=
        `<path d="M${fx(lx + (side * wt) / 2 - rail / 2)} ${fx(y0)}L${fx(lx + (side * wb) / 2 - rail / 2)} ${fx(y1)}" style="stroke:#d09a69;stroke-width:${fx(Math.max(0.8, rail * 0.22))}"/>` +
        `<path d="M${fx(lx + (side * wt) / 2)} ${fx(y0 + M * 0.01)}V${fx(railY - M * 0.012)}a${fx(M * 0.008)} ${fx(M * 0.008)} 0 0 1 ${fx(M * 0.016)} 0V${fx(railY + M * 0.012)}" style="fill:none;stroke:${GILT};stroke-width:${fx(Math.max(1, M * 0.005))}"/>` +
        `<circle cx="${fx(lx + (side * wb) / 2)}" cy="${fx(y1)}" r="${fx(M * 0.012)}" style="fill:#1c1210;stroke:#8a6a2c;stroke-width:${fx(Math.max(0.8, M * 0.003))}"/>`;
    }
  }
  // the light: dim towards the top and the foot (and, on a wide wall, the
  // middle), warm round each lamp
  art +=
    `<rect width="${fx(W)}" height="${fx(H)}" style="fill:url(#bn-dim)"/>` +
    `<rect width="${fx(W)}" height="${fx(H)}" style="fill:url(#bn-mid)"/>`;
  for (const [lx] of lamps) {
    const R = M * 0.72;
    art += `<rect x="${fx(lx - R)}" y="${fx(sy - R)}" width="${fx(R * 2)}" height="${fx(R * 2)}" style="fill:url(#bn-lamp)"/>`;
  }
  // the lamps themselves: a brass plate and arm, a glass globe alight
  for (const [lx, dir] of lamps) {
    const px = lx - dir * M * 0.05; // the plate, on the upright
    const gr = M * 0.03;
    art +=
      `<ellipse cx="${fx(px)}" cy="${fx(sy + M * 0.05)}" rx="${fx(M * 0.012)}" ry="${fx(M * 0.034)}" style="fill:${BRASS}"/>` +
      `<path d="M${fx(px)} ${fx(sy + M * 0.05)}Q${fx(lx)} ${fx(sy + M * 0.085)} ${fx(lx)} ${fx(sy + gr * 1.3)}" style="fill:none;stroke:${BRASS};stroke-width:${fx(Math.max(1.2, M * 0.008))};stroke-linecap:round"/>` +
      `<path d="M${fx(lx - gr * 0.6)} ${fx(sy + gr * 0.95)}H${fx(lx + gr * 0.6)}L${fx(lx + gr * 0.3)} ${fx(sy + gr * 1.5)}H${fx(lx - gr * 0.3)}Z" style="fill:#d2aa52"/>` +
      `<circle cx="${fx(lx)}" cy="${fx(sy)}" r="${fx(gr)}" style="fill:#ffe5a8;stroke:#e9bf63;stroke-width:${fx(Math.max(0.8, M * 0.003))}"/>` +
      `<circle cx="${fx(lx)}" cy="${fx(sy + gr * 0.1)}" r="${fx(gr * 0.56)}" style="fill:#fff8e2"/>`;
  }
  let h = screen(art);
  // each lamp's glow, wavering a little like gaslight
  for (const [lx] of lamps) {
    const R = M * 0.3;
    h += el('bn-warm', {
      left: `${fx(lx - R)}px`,
      top: `${fx(sy - R)}px`,
      width: `${fx(R * 2)}px`,
      height: `${fx(R * 2)}px`,
      '--d': `${fx(between(r, 2.6, 3.8))}s`,
      '--delay': `${fx(-r() * 3)}s`,
    });
  }
  h += live.join('');
  // dust in the lamplight, drifting and catching the light by turns
  const motes = Math.round(22 + (W / M) * 6);
  for (let i = 0; i < motes; i++) {
    const [lx] = lamps[i % 2];
    const a = r() * Math.PI * 2;
    const far = M * between(r, 0.04, 0.46);
    const s = between(r, 0.5, 1.2);
    // (one element that drifts and brightens at once: .bn-mote in css/backgrounds-scenes.css)
    h += el('bg-shape bn-mote', {
      left: `${fx(Math.min(W - 4, Math.max(4, lx + Math.cos(a) * far)))}px`,
      top: `${fx(sy + Math.sin(a) * far)}px`,
      width: `${fx(s)}vmin`,
      height: `${fx(s)}vmin`,
      '--dx': `${fx(between(r, -7, 7))}vmin`,
      '--dy': `${fx(between(r, -9, 5))}vmin`,
      '--d': `${fx(between(r, 9, 20))}s`,
      '--delay': `${fx(-r() * 20)}s`,
      '--sd': `${fx(between(r, 3, 7))}s`,
      '--sdelay': `${fx(-r() * 7)}s`,
    });
  }
  return h;
}

/** A loose page with writing on it, 40 x 52 units. */
const PAGE =
  '<svg viewBox="0 0 40 52"><path d="M2 4Q20 -1 38 3V48Q20 44 2 50Z" style="fill:#f7ecd0"/><path d="M27 1.4Q33 1.6 38 3V48Q33 47 27 46.8Z" style="fill:#d9c398;fill-opacity:.6"/><path d="M7 11.6Q20 8 32 10M7 18.6Q20 15 32 17M7 25.6Q20 22 32 24M7 32.6Q20 29 32 31M7 39.6Q15 37 22 37.4" style="fill:none;stroke:#8a6a4a;stroke-width:1.7;stroke-linecap:round"/></svg>';

/**
 * Win: the lamps flare up and the books give up their words: gilt letters drift
 * up off the shelves, and a few loose pages with them (the clock races, the
 * flames dance).
 */
function libraryWin(r, W, H) {
  const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const R = Math.min(W, H) * 0.85;
  let h = '';
  for (const [x, y] of layout.lamps)
    h += el('bn-flareup', {
      left: `${fx(x - R)}px`,
      top: `${fx(y - R)}px`,
      width: `${fx(R * 2)}px`,
      height: `${fx(R * 2)}px`,
    });
  /** What makes something rise off the shelves: how high, how it turns, and when. */
  const rising = (dy) => {
    const t0 = between(r, -30, 30);
    return {
      left: `${fx(between(r, 2, 92))}%`,
      top: `${fx(between(r, 22, 96))}%`,
      '--dx': `${fx(between(r, -8, 8))}vmin`,
      '--dy': `${fx(-between(r, ...dy))}vmin`,
      '--r0': deg(t0),
      '--r1': deg(t0 + between(r, -40, 40)),
      '--d': `${fx(between(r, 1.8, 2.8))}s`,
      '--t': `${fx(r() * 1.5)}s`,
    };
  };
  for (let i = 0; i < 9; i++) {
    const s = between(r, 8, 13);
    h += el(
      'bn-letter',
      { ...rising([40, 80]), width: `${fx(s)}vmin`, height: `${fx(s * 1.3)}vmin` },
      el(
        'bx-tumble',
        {
          width: '100%',
          height: '100%',
          '--sx': '2.4vmin',
          '--r0': '-16deg',
          '--r1': '18deg',
          '--sd': `${fx(between(r, 0.5, 0.9))}s`,
          '--sdelay': `${fx(-r())}s`,
        },
        PAGE
      )
    );
  }
  for (let i = 0; i < 36; i++)
    h += el(
      'bn-letter',
      { ...rising([22, 52]), '--fs': `${fx(between(r, 4, 9))}vmin` },
      ABC[Math.floor(r() * 26)]
    );
  return h;
}

// ======================================================================
// Glowshrooms
// ======================================================================

// The three lights in the wood: a cap's colour, its brightest and its
// deepest, and the same colour as "r, g, b" for glows.
const GLOW = {
  lime: { cap: '#b9f15a', hi: '#f1ffc9', deep: '#4c8a24', rgb: '185, 241, 90' },
  aqua: { cap: '#5fe9e0', hi: '#d6fffb', deep: '#1b7c85', rgb: '95, 233, 224' },
  violet: { cap: '#d58bff', hi: '#f7e0ff', deep: '#6c36a4', rgb: '213, 139, 255' },
};

// Where a bracket grows out of the bark: it fades away into it.
const TUCKED = [
  [0.06, '#fff', 0],
  [0.24, '#fff'],
];

/** The gradients the mushrooms are painted with, in each of the three lights, and the masks that fade the backs of the brackets. */
function glowPaint() {
  let out = '';
  for (const [hue, c] of Object.entries(GLOW)) {
    out +=
      // a cap glows from underneath: bright at the rim, deep on top
      `<radialGradient id="bn-cap-${hue}" cx=".5" cy="1" r="1"><stop offset="0" stop-color="${c.hi}"/><stop offset=".42" stop-color="${c.cap}"/><stop offset="1" stop-color="${c.deep}"/></radialGradient>` +
      `<linearGradient id="bn-stem-${hue}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.hi}" stop-opacity=".98"/><stop offset=".4" stop-color="${c.cap}" stop-opacity=".88"/><stop offset="1" stop-color="${c.deep}" stop-opacity=".8"/></linearGradient>` +
      `<radialGradient id="bn-halo-${hue}"><stop offset="0" stop-color="rgb(${c.rgb})" stop-opacity=".5"/><stop offset=".45" stop-color="rgb(${c.rgb})" stop-opacity=".16"/><stop offset="1" stop-color="rgb(${c.rgb})" stop-opacity="0"/></radialGradient>`;
  }
  return (
    out +
    lin('bn-tucked-right', TUCKED, [0, 0, 1, 0]) +
    lin('bn-tucked-left', TUCKED, [1, 0, 0, 0]) +
    '<mask id="bn-tuck-right" maskContentUnits="objectBoundingBox"><rect width="1" height="1" style="fill:url(#bn-tucked-right)"/></mask>' +
    '<mask id="bn-tuck-left" maskContentUnits="objectBoundingBox"><rect width="1" height="1" style="fill:url(#bn-tucked-left)"/></mask>'
  );
}

/** Where the end of a stalk `len` long is, standing at (x, y) and leaning `lean` degrees. */
const tipOf = (x, y, len, lean) => [
  x + len * Math.sin((lean * Math.PI) / 180),
  y - len * Math.cos((lean * Math.PI) / 180),
];

// Where a parasol's spots are: [across (parts of the cap's width), up (parts of its height there), size].
const CAP_SPOTS = [
  [-0.02, 0.86, 0.75],
  [-0.2, 0.68, 1],
  [0.18, 0.72, 0.85],
  [-0.35, 0.4, 0.7],
  [0.01, 0.5, 1.2],
  [0.33, 0.42, 0.85],
  [-0.17, 0.27, 0.7],
  [0.19, 0.24, 0.6],
];

/**
 * A parasol mushroom standing at (x, y): h to the cap's rim, the cap cw wide. hue: the light it
 * gives, one of GLOW; lean: how far it leans (degrees).
 */
function parasol(r, x, y, h, cw, hue, lean) {
  const c = GLOW[hue];
  const ch = cw * 0.44; // the cap's height
  const sw = cw * 0.1; // the stem's width under the cap
  const t = -h;
  let spots = '';
  for (const [across, up, size] of CAP_SPOTS) {
    const u = (across + between(r, -0.025, 0.025)) * cw;
    const dome = ch * Math.sqrt(1 - (u / (cw / 2)) ** 2);
    const rx = cw * 0.052 * size * between(r, 0.75, 1.05);
    // (flatter, and turned with the cap, towards its edges)
    spots += oval(
      u,
      t - dome * (up + between(r, -0.04, 0.04)),
      rx * (1 - Math.abs(across) * 0.9),
      rx * 0.74,
      across * 100
    );
  }
  // the gills, fanning out from the stem to the edge of the cap's underside
  let gills = '';
  for (let a = -84; a <= 84; a += 8) {
    const [sin, cos] = [Math.sin((a * Math.PI) / 180), Math.cos((a * Math.PI) / 180)];
    gills += `M${fx(sin * sw * 0.5)} ${fx(t + ch * 0.06)}L${fx(sin * cw * 0.455)} ${fx(t + ch * (0.07 + 0.2 * cos))}`;
  }
  const f = t * 0.8; // (where the frill hangs from)
  return (
    `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(lean)})">` +
    // the stem, flaring a little at the foot, and the frill round it
    `<path d="M${fx(-sw / 2)} ${fx(t)}C${fx(-sw * 0.7)} ${fx(t * 0.6)} ${fx(-sw * 0.9)} ${fx(t * 0.25)} ${fx(-sw * 1.3)} 0H${fx(sw * 1.3)}C${fx(sw * 0.9)} ${fx(t * 0.25)} ${fx(sw * 0.7)} ${fx(t * 0.6)} ${fx(sw / 2)} ${fx(t)}Z" style="fill:url(#bn-stem-${hue})"/>` +
    `<path d="M${fx(-sw * 0.55)} ${fx(f)}Q0 ${fx(f + sw * 0.2)} ${fx(sw * 0.55)} ${fx(f)}L${fx(sw * 1.1)} ${fx(f + sw * 0.8)}Q${fx(sw * 0.82)} ${fx(f + sw * 0.72)} ${fx(sw * 0.6)} ${fx(f + sw * 1.02)}Q${fx(sw * 0.28)} ${fx(f + sw * 0.86)} 0 ${fx(f + sw * 1.14)}Q${fx(-sw * 0.28)} ${fx(f + sw * 0.86)} ${fx(-sw * 0.6)} ${fx(f + sw * 1.02)}Q${fx(-sw * 0.82)} ${fx(f + sw * 0.72)} ${fx(-sw * 1.1)} ${fx(f + sw * 0.8)}Z" style="fill:${c.hi};fill-opacity:.72"/>` +
    // under the cap: the gills, lit from within
    `<ellipse cy="${fx(t + ch * 0.07)}" rx="${fx(cw * 0.465)}" ry="${fx(ch * 0.21)}" style="fill:${c.deep}"/>` +
    `<path d="${gills}" style="stroke:${c.hi};stroke-opacity:.6;stroke-width:${fx(Math.max(0.5, cw * 0.008))}"/>` +
    // the cap with a sheen on it, its spots, and its rim (the brightest line of all)
    `<path d="M${fx(-cw / 2)} ${fx(t)}C${fx(-cw / 2)} ${fx(t - ch * 1.35)} ${fx(cw / 2)} ${fx(t - ch * 1.35)} ${fx(cw / 2)} ${fx(t)}Q0 ${fx(t + ch * 0.26)} ${fx(-cw / 2)} ${fx(t)}Z" style="fill:url(#bn-cap-${hue})"/>` +
    `<path d="M${fx(-cw * 0.42)} ${fx(t - ch * 0.42)}C${fx(-cw * 0.36)} ${fx(t - ch * 0.84)} ${fx(-cw * 0.14)} ${fx(t - ch * 1)} ${fx(cw * 0.08)} ${fx(t - ch * 0.97)}C${fx(-cw * 0.12)} ${fx(t - ch * 0.88)} ${fx(-cw * 0.3)} ${fx(t - ch * 0.72)} ${fx(-cw * 0.42)} ${fx(t - ch * 0.42)}Z" style="fill:${c.hi};fill-opacity:.4"/>` +
    `<path d="${spots}" style="fill:${c.hi};fill-opacity:.66"/>` +
    `<path d="M${fx(-cw / 2)} ${fx(t)}Q0 ${fx(t + ch * 0.26)} ${fx(cw / 2)} ${fx(t)}" style="fill:none;stroke:${c.hi};stroke-opacity:.9;stroke-width:${fx(Math.max(0.8, cw * 0.018))};stroke-linecap:round"/>` +
    '</g>'
  );
}

/**
 * A bell mushroom standing at (x, y): a tall ribbed cap, cw wide, on a thin bent stem h high. hue,
 * lean: as for a parasol.
 */
function bell(r, x, y, h, cw, hue, lean) {
  const c = GLOW[hue];
  const ch = cw * 1.12;
  const sw = cw * 0.09;
  const t = -h;
  const bend = between(r, -1, 1) * cw * 0.3;
  let ribs = '';
  for (let k = -3; k <= 3; k++) {
    ribs += `M0 ${fx(t - ch * 0.96)}Q${fx(k * cw * 0.1)} ${fx(t - ch * 0.5)} ${fx(k * cw * 0.15)} ${fx(t + ch * 0.03 * (1 - Math.abs(k) / 3))}`;
  }
  return (
    `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(lean)})">` +
    `<path d="M${fx(-sw / 2)} ${fx(t)}Q${fx(bend - sw / 2)} ${fx(t * 0.5)} ${fx(-sw * 0.8)} 0H${fx(sw * 0.8)}Q${fx(bend + sw / 2)} ${fx(t * 0.5)} ${fx(sw / 2)} ${fx(t)}Z" style="fill:url(#bn-stem-${hue})"/>` +
    `<ellipse cy="${fx(t + ch * 0.02)}" rx="${fx(cw * 0.46)}" ry="${fx(ch * 0.075)}" style="fill:${c.deep}"/>` +
    `<path d="M${fx(-cw / 2)} ${fx(t)}C${fx(-cw * 0.5)} ${fx(t - ch * 0.55)} ${fx(-cw * 0.26)} ${fx(t - ch)} 0 ${fx(t - ch)}C${fx(cw * 0.26)} ${fx(t - ch)} ${fx(cw * 0.5)} ${fx(t - ch * 0.55)} ${fx(cw / 2)} ${fx(t)}Q0 ${fx(t + ch * 0.1)} ${fx(-cw / 2)} ${fx(t)}Z" style="fill:url(#bn-cap-${hue})"/>` +
    `<path d="${ribs}" style="fill:none;stroke:${c.deep};stroke-opacity:.55;stroke-width:${fx(Math.max(0.6, cw * 0.02))}"/>` +
    `<path d="M${fx(-cw / 2)} ${fx(t)}Q0 ${fx(t + ch * 0.1)} ${fx(cw / 2)} ${fx(t)}" style="fill:none;stroke:${c.hi};stroke-opacity:.9;stroke-width:${fx(Math.max(0.8, cw * 0.03))};stroke-linecap:round"/>` +
    '</g>'
  );
}

/** A little round mushroom, s across, standing at (x, y). hue, lean: as for a parasol. */
function button(x, y, s, hue, lean = 0) {
  return (
    `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(lean)})">` +
    `<rect x="${fx(-s * 0.12)}" y="${fx(-s * 0.56)}" width="${fx(s * 0.24)}" height="${fx(s * 0.56)}" rx="${fx(s * 0.08)}" style="fill:url(#bn-stem-${hue})"/>` +
    `<path d="M${fx(-s / 2)} ${fx(-s * 0.5)}A${fx(s / 2)} ${fx(s * 0.46)} 0 0 1 ${fx(s / 2)} ${fx(-s * 0.5)}Q0 ${fx(-s * 0.36)} ${fx(-s / 2)} ${fx(-s * 0.5)}Z" style="fill:url(#bn-cap-${hue})"/>` +
    '</g>'
  );
}

/** A bracket fungus growing out of a trunk at (x, y), w long, to the right (dir 1) or the left (-1): lit underneath, with rings on top, its back fading into the bark. */
function bracket(x, y, w, hue, dir) {
  const c = GLOW[hue];
  /** A distance out along the bracket, as a part `f` of its length: to the right or the left, by `dir`. */
  const X = (f) => fx(dir * w * f);
  /** And down it. */
  const Y = (f) => fx(w * f);
  return (
    `<g transform="translate(${fx(x)} ${fx(y)})" style="mask:url(#${dir > 0 ? 'bn-tuck-right' : 'bn-tuck-left'})">` +
    // its lit underside with its pores, then the shelf itself with its rings
    `<path d="M${X(-0.14)} ${Y(0.08)}C${X(0.3)} ${Y(0.15)} ${X(0.74)} ${Y(0.14)} ${X(1)} ${Y(0)}C${X(0.8)} ${Y(0.27)} ${X(0.3)} ${Y(0.36)} ${X(-0.14)} ${Y(0.27)}Z" style="fill:${c.hi};fill-opacity:.85"/>` +
    `<path d="M${X(0.1)} ${Y(0.21)}h.01M${X(0.26)} ${Y(0.22)}h.01M${X(0.42)} ${Y(0.21)}h.01M${X(0.58)} ${Y(0.19)}h.01M${X(0.74)} ${Y(0.14)}h.01M${X(0.18)} ${Y(0.27)}h.01M${X(0.34)} ${Y(0.27)}h.01M${X(0.5)} ${Y(0.25)}h.01" style="stroke:${c.deep};stroke-opacity:.5;stroke-width:${fx(w * 0.035)};stroke-linecap:round"/>` +
    `<path d="M${X(-0.14)} ${Y(-0.1)}C${X(0.42)} ${Y(-0.26)} ${X(1)} ${Y(-0.15)} ${X(1)} ${Y(0)}C${X(0.76)} ${Y(0.17)} ${X(0.3)} ${Y(0.19)} ${X(-0.14)} ${Y(0.13)}Z" style="fill:url(#bn-cap-${hue})"/>` +
    `<path d="M${X(0)} ${Y(-0.03)}Q${X(0.3)} ${Y(-0.1)} ${X(0.42)} ${Y(0)}Q${X(0.3)} ${Y(0.07)} ${X(0)} ${Y(0.06)}M${X(0.2)} ${Y(-0.12)}Q${X(0.62)} ${Y(-0.14)} ${X(0.7)} ${Y(-0.01)}Q${X(0.56)} ${Y(0.09)} ${X(0.24)} ${Y(0.1)}" style="fill:none;stroke:${c.deep};stroke-opacity:.45;stroke-width:${fx(Math.max(0.6, w * 0.022))};stroke-linecap:round"/>` +
    `<path d="M${X(0.98)} ${Y(-0.03)}C${X(0.76)} ${Y(0.16)} ${X(0.3)} ${Y(0.18)} ${X(-0.1)} ${Y(0.12)}" style="fill:none;stroke:${c.hi};stroke-opacity:.9;stroke-width:${fx(Math.max(0.8, w * 0.03))};stroke-linecap:round"/>` +
    '</g>'
  );
}

/**
 * A branch along a curve from p0 to p2 (bent towards p1), w0 thick at the start
 * and w1 at the end. Returns its outline and the points along its upper side
 * (where things can grow). n: how many steps the curve is drawn in.
 */
function limb(p0, p1, p2, w0, w1, n = 14) {
  const up = [];
  const down = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const u = 1 - t;
    const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
    const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
    // the way the curve is heading here, and the direction square to it (upwards)
    const dx = 2 * u * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]);
    const dy = 2 * u * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]);
    const len = Math.hypot(dx, dy) || 1;
    let nx = -dy / len;
    let ny = dx / len;
    if (ny > 0) [nx, ny] = [-nx, -ny];
    const w = (w0 + (w1 - w0) * t) / 2;
    up.push([x + nx * w, y + ny * w]);
    down.push([x - nx * w, y - ny * w]);
  }
  // points as path data, joined by straight lines: "x y L x y L …"
  const line = (pts) => pts.map((p) => `${fx(p[0])} ${fx(p[1])}`).join('L');
  return [`M${line(up)}L${line([...down].reverse())}Z`, up];
}

/**
 * A fern: `n` fronds fanning out from a point, each `len` long, in a box
 * len*1.6 wide and len high (its foot at the middle of the bottom).
 */
function fern(r, len, n) {
  let g = '';
  for (let f = 0; f < n; f++) {
    const a = ((f / (n - 1 || 1)) * 2 - 1) * 58 + between(r, -6, 6); // degrees from upright
    const L = len * between(r, 0.7, 1);
    const droop = (a / 58) * L * 0.35;
    // the midrib: up and out, drooping at the tip
    const p0 = [0, 0];
    const p1 = [Math.sin((a * Math.PI) / 180) * L * 0.55, -Math.cos((a * Math.PI) / 180) * L * 0.75];
    const p2 = [Math.sin((a * Math.PI) / 180) * L + droop, -Math.cos((a * Math.PI) / 180) * L * 0.86];
    let leaflets = '';
    const pairs = 11;
    for (let k = 1; k <= pairs; k++) {
      const t = k / (pairs + 1);
      const u = 1 - t;
      const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      const dir =
        (Math.atan2(
          2 * u * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]),
          2 * u * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0])
        ) *
          180) /
        Math.PI;
      const s = L * 0.17 * Math.sin(Math.PI * (0.12 + t * 0.84)); // longest in the middle of the frond
      for (const side of [-1, 1]) {
        leaflets += `<path transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(dir + side * 62)})" d="M0 0Q${fx(s * 0.5)} ${fx(-s * 0.2)} ${fx(s)} 0Q${fx(s * 0.5)} ${fx(s * 0.2)} 0 0Z"/>`;
      }
    }
    g +=
      `<g style="fill:${f % 2 ? '#123a31' : '#0d2a25'}">${leaflets}</g>` +
      `<path d="M0 0Q${fx(p1[0])} ${fx(p1[1])} ${fx(p2[0])} ${fx(p2[1])}" style="fill:none;stroke:#1a4a3d;stroke-width:${fx(Math.max(0.8, len * 0.012))};stroke-linecap:round"/>`;
  }
  return `<svg viewBox="${fx(-len * 0.8)} ${fx(-len)} ${fx(len * 1.6)} ${fx(len)}" style="overflow:visible">${g}</svg>`;
}

/** A hanging vine `len` long in a strip `w` wide, with a few glowing buds towards its end. */
function vine(r, w, len, hue) {
  const c = GLOW[hue];
  const steps = 5;
  let d = `M${fx(w / 2)} 0`;
  let px = w / 2;
  let leaves = '';
  let buds = '';
  for (let i = 1; i <= steps; i++) {
    const y0 = ((i - 1) / steps) * len;
    const y1 = (i / steps) * len;
    const x = w / 2 + (i % 2 ? 1 : -1) * w * between(r, 0.12, 0.32);
    d += `C${fx(px)} ${fx((y0 + y1) / 2)} ${fx(x)} ${fx((y0 + y1) / 2)} ${fx(x)} ${fx(y1)}`;
    const s = w * between(r, 0.2, 0.3);
    const way = i % 2 ? 1 : -1;
    leaves += `<g transform="translate(${fx(x)} ${fx(y1 - len * 0.02)}) rotate(${way * 24 + (way > 0 ? 0 : 180)}) scale(${fx(s / 10)} ${fx((way * s) / 10)})"><path d="M0 0C4-7 13-7 20-1C14 5 5 6 0 0Z"/><path d="M1 0Q10-2 17-1" style="fill:none;stroke:#2f7a62;stroke-opacity:.8;stroke-width:.8"/></g>`;
    if (i >= steps - 2) {
      const br = w * between(r, 0.09, 0.14);
      buds +=
        `<circle cx="${fx(x)}" cy="${fx(y1 + br)}" r="${fx(br * 5)}" style="fill:url(#bn-halo-${hue})"/>` +
        `<circle cx="${fx(x)}" cy="${fx(y1 + br)}" r="${fx(br)}" style="fill:${c.cap}"/>` +
        `<circle cx="${fx(x - br * 0.25)}" cy="${fx(y1 + br * 0.7)}" r="${fx(br * 0.4)}" style="fill:${c.hi}"/>`;
    }
    px = x;
  }
  return `<svg viewBox="0 0 ${fx(w)} ${fx(len)}" style="overflow:visible"><path d="${d}" style="fill:none;stroke:#14332c;stroke-width:${fx(Math.max(1, w * 0.045))};stroke-linecap:round"/><g style="fill:#123a31">${leaves}</g>${buds}</svg>`;
}

/** A snail with a glowing shell, in a 60 x 38 box, heading right. */
const SNAIL =
  '<svg viewBox="0 0 60 38" style="overflow:visible">' +
  '<circle cx="25" cy="18" r="30" style="fill:url(#bn-halo-aqua)"/>' +
  '<path d="M1 35.500C8 31 20 32 32 31C42 30 48 27 50 20C51 15.500 52 13 54.500 13C58 13 59.500 16.500 58.500 21C57 29 52 36 43 36.500H6Q2 36.500 1 35.500Z" style="fill:#4d7390"/>' +
  '<path d="M8 35.200H42C50 34 55 28 56.500 21" style="fill:none;stroke:#8fc4d4;stroke-opacity:.6;stroke-width:1.200;stroke-linecap:round"/>' +
  '<path d="M53.500 14 51.500 5.500M56.500 14 59.500 6.500" style="fill:none;stroke:#4d7390;stroke-width:1.700;stroke-linecap:round"/>' +
  '<circle cx="51.300" cy="4.800" r="1.700" style="fill:#d6fffb"/><circle cx="59.800" cy="5.800" r="1.700" style="fill:#d6fffb"/>' +
  '<path d="M40 24C41 10 33 2 24 2.500C14 3 8.500 11 10 20C11.500 28 18 32 26 31.500H37Q39.500 29 40 24Z" style="fill:#1f8f95"/><path d="M38 14C35 6 29 3 23.500 3.700C15.500 4.500 10.500 11 11.200 18.500C14 10 27 5 38 14Z" style="fill:#5fe9e0;fill-opacity:.55"/>' +
  '<path d="M38.500 24C39.500 9 14 7 14 19.500C14 29.500 33 29 33 19.500C33 12 19 12 19 19.500C19 25.500 28.500 25 28.500 19.500C28.500 16 23.500 16 23.500 19.500" style="fill:none;stroke:#d6fffb;stroke-width:1.900;stroke-linecap:round"/>' +
  '</svg>';

/** A little frog with glowing spots, in a 60 x 44 box, looking up to the right. */
const FROG =
  '<ellipse cx="29" cy="42" rx="26" ry="3" style="fill:#05050c;fill-opacity:.5"/>' +
  // its back leg, body and pale throat
  '<path d="M7 41C1 35 5 23 15 20C24 17 30 24 28 32C27 37 23 39 19 39H28Q29 41.500 27 42H10Q8 42 7 41Z" style="fill:#1c5f56"/>' +
  '<path d="M9 33C7 24 15 15 27 10C35 6.500 47 7 53 13C57 17 56 22 51 25C46 28 44 31 43 35C40 38 30 39 24 38C16 38 10 37 9 33Z" style="fill:#2c8573"/>' +
  '<path d="M55 17C54 23 50 25 47 27.500C43 31 43.500 34 42 36C36 37 33 34 34 29C35 23 45 22 55 17Z" style="fill:#c9f0b0"/>' +
  // front legs and toes
  '<path d="M36 27C41 29 42 35 41 39L46 41Q47 42.500 45 42.500H37Q35 42 35.500 39Q35 34 31 31Z" style="fill:#236d60"/>' +
  '<path d="M17 25C24 22 29 28 27 34C26 37 22 39 19 39" style="fill:none;stroke:#174b45;stroke-width:1.200;stroke-linecap:round"/>' +
  // spots that glow
  '<circle cx="22" cy="19" r="8" style="fill:url(#bn-halo-lime)"/><circle cx="31" cy="15" r="7" style="fill:url(#bn-halo-lime)"/>' +
  '<g style="fill:#b9f15a"><circle cx="22" cy="19" r="2.200"/><circle cx="31" cy="15" r="1.900"/><circle cx="14.500" cy="25" r="1.700"/><circle cx="29" cy="22" r="1.500"/><circle cx="15" cy="32" r="1.800"/></g>' +
  // its smile and its eye
  '<path d="M55 17.500C51 21 46 21 41 20.500" style="fill:none;stroke:#174b45;stroke-width:1.200;stroke-linecap:round"/>' +
  '<circle cx="42" cy="10" r="6" style="fill:#2c8573"/><circle cx="42.800" cy="9.600" r="4.300" style="fill:#f1ffc9"/><ellipse cx="43.600" cy="9.600" rx="2.300" ry="3" style="fill:#0b1a1c"/><circle cx="44.500" cy="8.400" r=".9" style="fill:#fff"/>';

/** A wet stone, its middle at (x, y) and s from there to its end, with the light on its top. */
const wetStone = (x, y, s) =>
  `<g transform="translate(${fx(x)} ${fx(y)}) scale(${fx(s / 20)})">` +
  '<path d="M-20 3C-20-7-11-12-1-12C10-12 20-7 20 2C20 9 11 12 0 12C-12 12-20 9-20 3Z" style="fill:#121130"/>' +
  '<path d="M-18-1C-16-8-9-12-1-12C9-12 17-8 19-1C14 3 7 1 0 3C-7 5-13 3-18-1Z" style="fill:#2b2d63"/>' +
  '<path d="M-14-5Q-8-10.500 0-10.500Q7-10.500 11-8" style="fill:none;stroke:#8fa4e6;stroke-opacity:.7;stroke-width:1.500;stroke-linecap:round"/></g>';

/** A straight piece of wood from [x, y] to [x, y], w0 wide at the start and w1 at the end, as path data (always wound the same way, so pieces can overlap in one path). */
function stick([x0, y0], [x1, y1], w0, w1) {
  const len = Math.hypot(x1 - x0, y1 - y0) || 1;
  const [nx, ny] = [-(y1 - y0) / len / 2, (x1 - x0) / len / 2];
  return `M${fx(x0 + nx * w0)} ${fx(y0 + ny * w0)}L${fx(x1 + nx * w1)} ${fx(y1 + ny * w1)}L${fx(x1 - nx * w1)} ${fx(y1 - ny * w1)}L${fx(x0 - nx * w0)} ${fx(y0 - ny * w0)}Z`;
}

/** A bare tree in the mist, as path data: its foot at (x, y), w wide there, reaching up past the top of the screen, leaning `lean` px, with a few broken branches. */
function mistTree(r, x, y, w, lean) {
  const top = [x + lean, -10];
  /** The point a part `t` of the way up it. */
  const at = (t) => [x + lean * t, y + (top[1] - y) * t];
  let d =
    stick([x, y], top, w, w * 0.62) +
    stick([x - w * 0.9, y + w * 0.1], at(w / y), w * 0.7, w * 0.5) +
    stick([x + w * 0.9, y + w * 0.1], at(w / y), w * 0.7, w * 0.5);
  for (let i = Math.floor(between(r, 0, 3.4)); i > 0; i--) {
    const side = r() < 0.5 ? -1 : 1;
    const [bx, by] = at(between(r, 0.2, 0.85));
    const len = w * between(r, 1.3, 3);
    const tip = [bx + side * len, by - len * between(r, 0.4, 1)];
    d +=
      stick([bx, by], tip, w * 0.3, w * 0.1) +
      stick(
        [bx + side * len * 0.5, by + (tip[1] - by) * 0.5],
        [bx + side * len * 0.7, tip[1] - len * 0.3],
        w * 0.16,
        w * 0.05
      );
  }
  return d;
}

/** A pointed leaf as path data: from (x, y), `len` long and `w` wide, pointing `a` degrees round from the right. */
function pointedLeaf(x, y, a, len, w) {
  const [cos, sin] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
  /** A point `f` of the way along it and `g` to its side. */
  const at = (f, g) => `${fx(x + cos * len * f - sin * w * g)} ${fx(y + sin * len * f + cos * w * g)}`;
  return `M${fx(x)} ${fx(y)}C${at(0.25, -0.7)} ${at(0.7, -0.55)} ${at(1, 0)}C${at(0.7, 0.55)} ${at(0.25, 0.7)} ${fx(x)} ${fx(y)}Z`;
}

/** The trees standing back in the mist, across `w` px, their feet at `foot`: the furthest first, and palest. `M` is the shorter side of the picture. */
function mistyTrees(r, w, foot, M) {
  let out = '';
  for (const [shade, every, thick] of [
    ['#262456', 0.09, 0.022],
    ['#1b1846', 0.17, 0.045],
  ]) {
    let trees = '';
    for (let x = M * between(r, 0, every * 0.6); x < w; x += M * every * between(r, 0.6, 1.4)) {
      const tw = M * thick * between(r, 0.65, 1.2);
      trees += mistTree(r, x, foot, tw, between(r, -tw, tw) * 1.5);
    }
    out += `<path d="${trees}" style="fill:${shade}"/>`;
  }
  return out;
}

/** Moonlight slanting down through the leaves, across a picture w x h px. */
function moonbeams(r, w, h, M) {
  let out = '';
  for (let i = 0; i < 5; i++) {
    const x = w * between(r, 0.3, 0.95);
    const bw = M * between(r, 0.04, 0.1);
    const slant = h * between(r, 0.25, 0.4);
    out += `<path d="M${fx(x)} 0H${fx(x + bw)}L${fx(x + bw * 1.6 - slant)} ${fx(h * 0.8)}H${fx(x - slant - bw * 0.6)}Z" style="fill:#9aa8ff;fill-opacity:${fx(between(r, 0.025, 0.05))}"/>`;
  }
  return out;
}

/** A moth with long tails on glowing wings, 100 x 100 about its middle: its wings beat by themselves (bn-wings). Its page needs the halos' colours (bn-halo-...). */
function moth(hue) {
  const c = GLOW[hue];
  // one side's wings, to the right of its body
  const wing =
    `<path d="M2 2C13 0 25 8 25 18C25 28 22 33 26 47C16 42 14 30 11 22C7 15 3 10 2 2Z" style="fill:${c.deep}"/><path d="M4 5C12 5 21 10 21 18C21 27 20 33 23 43C17 37 16 28 13 20C10 14 6 10 4 5Z" style="fill:${c.cap};fill-opacity:.75"/>` +
    `<path d="M1-3C9-23 31-33 46-28C45-14 28 3 2 4Z" style="fill:${c.cap}"/><path d="M1-3C9-23 31-33 46-28" style="fill:none;stroke:${c.hi};stroke-width:2.200;stroke-linecap:round"/><path d="M6-3Q22-10 40-21M6 0Q20-3 32-8" style="fill:none;stroke:${c.deep};stroke-opacity:.5;stroke-width:1"/><circle cx="25" cy="-14" r="4.200" style="fill:${c.hi}"/><circle cx="25" cy="-14" r="1.900" style="fill:${c.deep}"/><circle cx="16" cy="17" r="2.800" style="fill:${c.hi}"/>`;
  return (
    `<svg viewBox="-50 -50 100 100" style="overflow:visible"><circle r="62" style="fill:url(#bn-halo-${hue})"/></svg>` +
    `<svg class="bn-wings" viewBox="-50 -50 100 100" style="overflow:visible">${wing}<g transform="scale(-1 1)">${wing}</g></svg>` +
    `<svg viewBox="-50 -50 100 100"><path d="M-2-9Q-8-22-15-24M2-9Q8-22 15-24" style="fill:none;stroke:${c.hi};stroke-width:1.500;stroke-linecap:round"/><ellipse cy="3" rx="3.400" ry="12" style="fill:${c.hi}"/><circle cy="-8" r="3.400" style="fill:${c.hi}"/></svg>`
  );
}

/**
 * Glowshrooms: a wood at night, lit only by what grows in it: parasols,
 * bells and brackets glowing lime, aqua and violet among the roots, on a
 * bough, along a ridge; ferns, hanging vines, mist, moths, and spores drifting
 * up.
 */
function glowshrooms(r) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const M = Math.min(W, H);
  const wide = W / M > 1.3;
  const caps = []; // the big caps: { x, y, R, hue } (halos, spores and the win start here)
  const paint =
    glowPaint() +
    `<radialGradient id="bn-moonlit" cx="${fx(W * 0.62)}" cy="${fx(-H * 0.06)}" r="${fx(Math.max(W, H) * 0.75)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#8f9bff" stop-opacity=".3"/><stop offset="1" stop-color="#8f9bff" stop-opacity="0"/></radialGradient>` +
    '<linearGradient id="bn-mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ea2ff" stop-opacity="0"/><stop offset=".6" stop-color="#8ea2ff" stop-opacity=".13"/><stop offset="1" stop-color="#8ea2ff" stop-opacity="0"/></linearGradient>' +
    `<linearGradient id="bn-slope" x1="0" y1="${fx(H * 0.58)}" x2="0" y2="${fx(H)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#14123a"/><stop offset=".35" stop-color="#0e0d28"/><stop offset="1" stop-color="#08081a"/></linearGradient>` +
    '<linearGradient id="bn-earth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d0d20"/><stop offset="1" stop-color="#05050c"/></linearGradient>' +
    lin('bn-haze', [
      [0, '#8ea2ff', 0],
      [0.45, '#8ea2ff', 0.17],
      [1, '#8ea2ff', 0],
    ]) +
    lin('bn-fold', [
      [0, '#8ea2ff', 0.13],
      [0.16, '#8ea2ff', 0],
    ]) +
    lin('bn-brook', [
      [0, '#5a68b8'],
      [0.12, '#343f8c'],
      [0.5, '#191f55'],
      [1, '#0b0f2c'],
    ]) +
    // (the light on the trunks' inner edges: strongest beside the mushrooms, gone by the roots)
    `<linearGradient id="bn-rim" x1="0" y1="${fx(H * 0.2)}" x2="0" y2="${fx(H * 0.97)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="rgb(${GLOW.aqua.rgb})" stop-opacity="0"/><stop offset=".5" stop-color="rgb(${GLOW.aqua.rgb})" stop-opacity=".2"/><stop offset=".8" stop-color="rgb(${GLOW.lime.rgb})" stop-opacity=".22"/><stop offset="1" stop-color="rgb(${GLOW.lime.rgb})" stop-opacity="0"/></linearGradient>`;
  let far = `<defs>${paint}</defs><rect width="${fx(W)}" height="${fx(H)}" style="fill:url(#bn-moonlit)"/>`;
  // moonlight slanting down through the leaves
  far += moonbeams(r, W, H, M);
  // the ridge across the middle (level enough for a snail to walk), and
  // behind it, trees going back into the mist
  const ridge = H * (W < H ? 0.6 : 0.66);
  // the ridge's height at x: nearly level, rising and falling a little
  const ry = (x) => ridge + M * 0.006 * Math.sin((x / W) * 11 + 2);
  far += mistyTrees(r, W, ridge + M * 0.02, M);
  far +=
    `<rect y="${fx(ridge - H * 0.26)}" width="${fx(W)}" height="${fx(H * 0.32)}" style="fill:url(#bn-mist)"/>` +
    // (a glow from over the ridge: more of them, out of sight)
    `<ellipse cx="${fx(W * 0.45)}" cy="${fx(ridge)}" rx="${fx(W * 0.6)}" ry="${fx(M * 0.13)}" style="fill:url(#bn-halo-lime);fill-opacity:.5"/>`;
  const rpts = [];
  for (let i = -1; i <= 13; i++) rpts.push([(i / 12) * W, ry((i / 12) * W)]);
  let mid = `<path d="M${fx(rpts[0][0])} ${fx(rpts[0][1])}${curve(rpts)}V${fx(H)}H${fx(rpts[0][0])}Z" style="fill:url(#bn-slope)"/>`;
  // (the ground behind it, paler in the mist)
  let beyond = '';
  for (let x = 0; x < W + M * 0.1; x += M * between(r, 0.1, 0.2)) {
    beyond += oval(x, ridge + M * 0.01, M * between(r, 0.09, 0.17), M * between(r, 0.03, 0.06));
  }
  mid = `<path d="${beyond}" style="fill:#1f1d4e"/>${mid}`;
  // the slope comes down to us in folds, each with a little light on its top
  for (const t of [0.13, 0.3, 0.5, 0.73]) {
    const y = ridge + t * (H - M * 0.06 - ridge);
    const fold = [];
    for (let i = -1; i <= 9; i++) fold.push([(i / 8) * W, y + M * between(r, -0.02, 0.022) * (0.6 + t)]);
    const d = `M${fx(fold[0][0])} ${fx(fold[0][1])}${curve(fold)}V${fx(H)}H${fx(fold[0][0])}Z`;
    mid += `<path d="${d}" style="fill:${mix('#131138', '#0a0a1f', t)}"/><path d="${d}" style="fill:url(#bn-fold);fill-opacity:${fx(1.1 - t)}"/>`;
  }
  // mossy humps break up its edge
  let humps = '';
  for (let x = between(r, 0, M * 0.1); x < W; x += M * between(r, 0.07, 0.18)) {
    humps += oval(x, ry(x) + M * 0.014, M * between(r, 0.04, 0.12), M * between(r, 0.018, 0.045));
  }
  mid += `<path d="${humps}" style="fill:#14123a"/>`;
  // a brook, winding down from the ridge towards us and widening on its way,
  // with the lights of the wood on it
  const foot = H - M * 0.06; // (hidden by the ground close by)
  /** The brook at a part `t` of the way down to us: [its middle, its width]. */
  const brook = (t) => [
    W * (wide ? 0.6 : 0.53) + M * (wide ? 0.13 : 0.1) * Math.sin(t * 6.2 + 0.4) * (0.35 + t),
    M * (0.003 + 0.281 * t ** 1.15),
  ];
  {
    const left = [];
    const right = [];
    for (let i = 0; i <= 14; i++) {
      const [x, w] = brook(i / 14);
      const y = ridge + (i / 14) * (foot - ridge);
      left.push([x - (w / 2) * between(r, 0.9, 1.1), y]);
      right.push([x + (w / 2) * between(r, 0.9, 1.1), y]);
    }
    const water = `${lumps(left)}L${lumps([...right].reverse()).slice(1)}Z`;
    let shine = '';
    let ripples = '';
    for (let i = 0; i < 9; i++) {
      const t = 0.1 + i * 0.1;
      const [x, w] = brook(t);
      const y = ridge + t * (foot - ridge);
      const side = i % 2 ? 1 : -1;
      shine += `<ellipse cx="${fx(x + side * w * 0.34)}" cy="${fx(y)}" rx="${fx(w * 0.42)}" ry="${fx(M * (0.03 + t * 0.06))}" style="fill:url(#bn-halo-${['lime', 'aqua', 'aqua', 'violet'][i % 4]})"/>`;
      for (let k = 0; k < 5; k++) {
        const rx = x + w * between(r, -0.42, 0.3);
        ripples += `M${fx(rx)} ${fx(y + M * between(r, -0.03, 0.03))}q${fx(w * 0.07)} ${fx(-M * 0.004)} ${fx(w * between(r, 0.12, 0.2))} 0`;
      }
    }
    mid +=
      `<clipPath id="bn-brook-edge"><path d="${water}"/></clipPath>` +
      `<path d="${water}" style="fill:#0a0a20;stroke:#0a0a20;stroke-width:${fx(M * 0.016)}"/><path d="${water}" style="fill:url(#bn-brook)"/>` +
      `<g clip-path="url(#bn-brook-edge)">${shine}</g>` +
      `<path d="${ripples}" style="fill:none;stroke:#cfe0ff;stroke-opacity:.32;stroke-width:${fx(Math.max(0.8, M * 0.0028))};stroke-linecap:round"/>`;
    // stones along its banks, wet on top
    for (let i = 0; i < 9; i++) {
      const t = 0.08 + i * 0.1 + between(r, 0, 0.05);
      const [x, w] = brook(t);
      const s = M * (0.01 + 0.03 * t) * between(r, 0.7, 1.3);
      mid += wetStone(x + (i % 2 ? 1 : -1) * w * 0.52, ridge + t * (foot - ridge), s);
    }
  }
  // (on a tablet held upright the ridge is just behind the frog, who sits on the biggest mushroom: see `stand` below)
  const level = H - ridge > M * 0.47 && H - ridge < M * 0.61;
  // mushrooms along the ridge, each with its own patch of light
  const along = wide ? [0.2, 0.3, 0.37, 0.47, 0.56, 0.63, 0.72, 0.8] : [0.2, 0.32, 0.44, 0.58, 0.7, 0.8];
  for (const [i, f] of along.entries()) {
    const x = W * (f + between(r, -0.025, 0.025));
    const hue = ['aqua', 'lime', 'violet'][i % 3];
    const h = M * between(r, 0.05, 0.1);
    const cw = M * between(r, 0.05, 0.085);
    const lean = between(r, -10, 10);
    const [cx, cy] = tipOf(x, ry(x), h + cw * 0.2, lean);
    const drawn =
      `<circle cx="${fx(cx)}" cy="${fx(cy)}" r="${fx(cw * 1.7)}" style="fill:url(#bn-halo-${hue})"/>` +
      `<ellipse cx="${fx(x)}" cy="${fx(ry(x) + M * 0.004)}" rx="${fx(cw * 1.7)}" ry="${fx(cw * 0.26)}" style="fill:url(#bn-halo-${hue});fill-opacity:.75"/>` +
      (hue === 'violet'
        ? bell(r, x, ry(x), h, cw * 0.55, hue, lean)
        : parasol(r, x, ry(x), h, cw, hue, lean)) +
      button(x + cw * 0.8, ry(x + cw * 0.8), cw * 0.42, hue, between(r, -12, 12)) +
      button(x - cw * 0.7, ry(x - cw * 0.7), cw * 0.3, hue, between(r, -12, 12));
    if (i === 0 && level) continue; // (it would be the frog's hat)
    mid += drawn;
    caps.push({ x: cx, y: cy, R: cw * 1.5, hue, small: true });
  }
  // more of them scattered down the slope towards us, bigger as they come nearer
  {
    const slope = [];
    const room = H - M * 0.16 - ridge;
    const n = Math.max(0, Math.round((room / (M * 0.085)) * (wide ? 1.8 : 1.2)));
    for (let i = 0; i < n; i++) {
      let x = W * between(r, 0.14, 0.86);
      const t = between(r, 0.12, 0.92);
      // (on the bank, not in the brook)
      const [bx, bw] = brook((room * t) / (foot - ridge));
      const keep = bw / 2 + M * (0.05 + 0.05 * t);
      if (Math.abs(x - bx) < keep) x = bx + (x < bx ? -1 : 1) * keep;
      // (nor behind the frog, on the biggest mushroom: see `stand` below)
      const y = ridge + room * t;
      if (Math.abs(x - W * 0.2) > M * 0.19 || y < H - M * 0.62) slope.push([y, x, t]);
    }
    slope.sort((p, q) => p[0] - q[0]);
    for (const [y, x, t] of slope) {
      const hue = pick(r, ['aqua', 'lime', 'violet', 'aqua', 'lime']);
      const cw = M * (0.05 + 0.06 * t) * between(r, 0.8, 1.15);
      const h = cw * between(r, 0.9, 1.5);
      const lean = between(r, -11, 11);
      const tall = hue === 'violet';
      const [cx, cy] = tipOf(x, y, h + cw * (tall ? 0.3 : 0.2), lean);
      mid +=
        `<circle cx="${fx(cx)}" cy="${fx(cy)}" r="${fx(cw * 1.7)}" style="fill:url(#bn-halo-${hue})"/>` +
        `<ellipse cx="${fx(x)}" cy="${fx(y + M * 0.004)}" rx="${fx(cw * 1.9)}" ry="${fx(cw * 0.3)}" style="fill:url(#bn-halo-${hue});fill-opacity:.75"/>` +
        (tall ? bell(r, x, y, h, cw * 0.55, hue, lean) : parasol(r, x, y, h, cw, hue, lean)) +
        button(x + cw * 0.75, y + M * 0.004, cw * 0.36, hue, between(r, -12, 12));
      caps.push({ x: cx, y: cy, R: cw * 1.5, hue, small: true });
    }
  }
  // tufts of grass along the ridge
  let tufts = '';
  for (let x = 0; x < W; x += M * between(r, 0.015, 0.04)) {
    const len = M * between(r, 0.012, 0.03);
    tufts += `M${fx(x)} ${fx(ry(x) + 1)}q${fx(between(r, -0.3, 0.3) * len)} ${fx(-len * 0.6)} ${fx(between(r, -0.6, 0.6) * len)} ${fx(-len)}`;
  }
  // and on the slope, longer as they come nearer
  for (let i = Math.round((W / M) * 26); i > 0; i--) {
    const t = between(r, 0.05, 0.9);
    const [bx, bw] = brook(t);
    const x = W * r();
    if (Math.abs(x - bx) < bw * 0.55) continue;
    const y = ridge + t * (foot - ridge);
    for (const a of [-0.5, -0.15, 0.2, 0.55]) {
      const len = M * (0.012 + 0.035 * t) * between(r, 0.7, 1.2);
      tufts += `M${fx(x + a * len * 0.3)} ${fx(y)}q${fx(a * len * 0.2)} ${fx(-len * 0.6)} ${fx(a * len)} ${fx(-len)}`;
    }
  }
  mid +=
    `<path d="${tufts}" style="fill:none;stroke:#1d4a3f;stroke-opacity:.8;stroke-width:${fx(Math.max(0.8, M * 0.0035))};stroke-linecap:round"/>` +
    // mist lying along the ridge
    `<rect y="${fx(ridge - M * 0.09)}" width="${fx(W)}" height="${fx(M * 0.24)}" style="fill:url(#bn-haze)"/>`;

  // the near ground, rising to the roots at each side
  const gy = (x) =>
    H - M * 0.1 - M * 0.018 * Math.sin((x / W) * 7 + 1) - M * 0.05 * (Math.abs(x / W - 0.5) * 2) ** 2;
  const gpts = [];
  for (let i = -1; i <= 13; i++) gpts.push([(i / 12) * W, gy((i / 12) * W)]);
  /** The ground from its edge, `low` px further down, to the bottom of the screen. */
  const earth = (low) =>
    `<path transform="translate(0 ${fx(low)})" d="M${fx(gpts[0][0])} ${fx(gpts[0][1])}${curve(gpts)}V${fx(H)}H${fx(gpts[0][0])}Z" style="fill:url(#bn-earth)"/>`;
  let near = '';
  // a bough reaching out from the right-hand trunk across the top, mushrooms
  // growing along it and moss hanging from it
  {
    const p0 = [W - M * 0.03, H * (wide ? 0.42 : 0.4)]; // (inside the trunk, which is drawn over it)
    const p1 = [W * 0.74, H * 0.13];
    const p2 = [W * 0.4, H * 0.115];
    const [outline, up] = limb(p0, p1, p2, M * 0.046, M * 0.008);
    let moss = '';
    let on = '';
    for (let i = 2; i < up.length - 1; i++) {
      const [x, y] = up[i];
      const k = 1 - i / up.length; // (smaller towards the end of the bough)
      if (i % 2 === 0) {
        const hue = i % 4 ? 'aqua' : 'lime';
        const cw = M * (0.035 + 0.04 * k) * between(r, 0.8, 1.1);
        const h = cw * between(r, 0.8, 1.3);
        const lean = between(r, -14, 14);
        const [cx, cy] = tipOf(x, y, h + cw * 0.2, lean);
        on +=
          `<circle cx="${fx(cx)}" cy="${fx(cy)}" r="${fx(cw * 1.7)}" style="fill:url(#bn-halo-${hue})"/>` +
          parasol(r, x, y + 1, h, cw, hue, lean);
        caps.push({ x: cx, y: cy, R: cw * 1.5, hue, small: true });
      } else {
        on += button(x, y + 1, M * 0.02 * between(r, 0.8, 1.3), 'aqua', between(r, -15, 15));
      }
      const drop = M * between(r, 0.015, 0.05) * (0.5 + k);
      moss += `M${fx(x + between(r, -4, 4))} ${fx(y + M * (0.008 + 0.026 * k))}v${fx(drop)}`;
    }
    near +=
      `<path d="${moss}" style="fill:none;stroke:#14332c;stroke-width:${fx(Math.max(1, M * 0.004))};stroke-linecap:round"/>` +
      `<path d="${outline}" style="fill:#120d26"/>` +
      `<path d="M${up.map((p) => `${fx(p[0])} ${fx(p[1])}`).join('L')}" style="fill:none;stroke:rgba(${GLOW.aqua.rgb}, .3);stroke-width:${fx(Math.max(1, M * 0.004))};stroke-linecap:round"/>` +
      on;
  }
  // two great trunks, one at each side, the light catching their inner edges
  const trunks = [
    [1, M * 0.13],
    [-1, M * 0.11],
  ];
  for (const [dir, a] of trunks) {
    // an x measured from this trunk's own edge of the screen: as it is for the
    // left one, mirrored for the right
    const X = (x) => fx(dir > 0 ? x : W - x);
    const g0 = gy(dir > 0 ? a : W - a);
    /** Its inner edge, from the top down into its roots, or a line of bark a part `f` of the way out to it. */
    const edge = (f) =>
      `M${X(a * f)} -4C${X((a - M * 0.035) * f)} ${fx(H * 0.3)} ${X((a - M * 0.055) * f)} ${fx(H * 0.5)} ${X((a - M * 0.025) * f)} ${fx(g0 - M * 0.17)}C${X(a * f)} ${fx(g0 - M * 0.06)} ${X((a + M * 0.07) * f)} ${fx(g0 - M * 0.015)} ${X((a + M * 0.16) * f)} ${fx(g0 + M * 0.02)}`;
    near += `<path d="${edge(1)}V${fx(H)}H${X(-4)}V-4Z" style="fill:#080612"/>`;
    // the light round its side: soft lines, one inside the other
    for (const [f, w, o] of [
      [0.66, 0.05, 0.35],
      [0.78, 0.045, 0.45],
      [0.88, 0.028, 0.55],
    ])
      near += `<path d="${edge(f)}" style="fill:none;stroke:#1f1840;stroke-opacity:${o};stroke-width:${fx(M * w)}"/>`;
    // its bark: ridges running down into the roots, some of them broken
    for (const f of [0.14, 0.3, 0.44, 0.58, 0.72, 0.86]) {
      const gap = `${fx(M * between(r, 0.12, 0.3))} ${fx(M * between(r, 0.01, 0.03))}`;
      near += `<path d="${edge(f + between(r, -0.03, 0.03))}" style="fill:none;stroke:#06040d;stroke-width:${fx(M * between(r, 0.005, 0.009))};stroke-dasharray:${gap}"/><path d="${edge(f + 0.045)}" style="fill:none;stroke:#3d3270;stroke-opacity:${fx(0.2 + f * 0.4)};stroke-width:${fx(Math.max(0.8, M * 0.0025))};stroke-dasharray:${gap}"/>`;
    }
    near += `<path d="${edge(1)}" style="fill:none;stroke:url(#bn-rim);stroke-width:${fx(Math.max(1.2, M * 0.006))};stroke-linecap:round"/>`;
    // moss on the top of its root, in patches
    let mossy = '';
    for (let t = 0.04; t < 1; t += 0.02) {
      const u = 1 - t;
      const mx =
        u ** 3 * (a - M * 0.025) +
        3 * u * u * t * a +
        3 * u * t * t * (a + M * 0.07) +
        t ** 3 * (a + M * 0.16);
      const my = g0 - M * (u ** 3 * 0.17 + 3 * u * u * t * 0.06 + 3 * u * t * t * 0.015 - t ** 3 * 0.02);
      const s = M * 0.013 * Math.abs(Math.sin(t * 10 + dir)) * between(r, 0.6, 1.1);
      if (s > M * 0.003) mossy += oval(X(mx - s * 0.7), my + s * 0.7, s * 1.1, s * 0.7);
    }
    near += `<path d="${mossy}" style="fill:#13332d"/>`;
    // bracket fungi up the trunk, lighting the bark round them
    const n = W < H ? 5 : 3;
    for (let i = 0; i < n; i++) {
      const y = H * (0.2 + (i / n) * 0.42 + between(r, 0, 0.05));
      // (the trunk's edge here, near enough)
      const t = Math.min(1, Math.max(0, (y - H * 0.1) / (g0 - M * 0.17 - H * 0.1)));
      const ex = a - M * 0.05 * Math.sin(t * Math.PI * 0.9);
      const w = M * between(r, 0.055, 0.1);
      const hue = dir > 0 ? (i % 2 ? 'lime' : 'aqua') : i % 2 ? 'aqua' : 'violet';
      const bx = dir > 0 ? ex - M * 0.012 : W - ex + M * 0.012;
      near +=
        `<circle cx="${fx(bx + dir * w * 0.5)}" cy="${fx(y + w * 0.12)}" r="${fx(w * 1.25)}" style="fill:url(#bn-halo-${hue})"/>` +
        bracket(bx, y, w, hue, dir);
      caps.push({ x: bx + dir * w * 0.5, y: y + w * 0.1, R: w * 1.1, hue, small: true });
    }
  }
  // leaves closing in overhead, thickest in the corners: the ones behind a
  // little lighter, and a few in front lit by what glows below
  const leaves = ['', '', ''];
  for (let i = Math.round(12 + (W / M) * 9); i > 0; i--) {
    const x = r() * W;
    const side = Math.abs(x / W - 0.5) * 2;
    const y = M * (side * 0.05 - 0.02);
    leaves[1] += oval(x, y - M * 0.02, M * between(r, 0.07, 0.12), M * between(r, 0.03, 0.05));
    for (let a = 12; a <= 168; a += between(r, 11, 19)) {
      const len = M * between(r, 0.045, 0.085) * (0.8 + side * 0.5);
      const layer = r() < 0.34 ? 0 : r() < 0.93 ? 1 : 2;
      leaves[layer] += pointedLeaf(x + M * 0.0006 * (90 - a), y, a, len * (layer ? 1 : 1.25), len * 0.32);
    }
  }
  near += `<path d="${leaves[0]}" style="fill:#13102c"/><path d="${leaves[1]}" style="fill:#07060f"/><path d="${leaves[2]}" style="fill:#16382f"/>`;
  near += earth(0);
  // The mushrooms close by: [kind, x (part of the width), height and cap
  // width (parts of the screen's short side), colour, lean]. Lime parasols by
  // the left-hand roots, violet bells by the right, aqua between.
  const stand = [
    ['parasol', 0.2, 0.31, 0.27, 'lime', -3],
    ['parasol', 0.065, 0.21, 0.17, 'lime', -11],
    ['parasol', 0.34, 0.13, 0.125, 'lime', 9],
    ['bell', 0.83, 0.33, 0.11, 'violet', 4],
    ['bell', 0.945, 0.3, 0.1, 'violet', 9],
    ['bell', 0.76, 0.2, 0.085, 'violet', -8],
    ['bell', 0.895, 0.16, 0.075, 'violet', -3],
    ['parasol', 0.655, 0.16, 0.155, 'aqua', 5],
    ['parasol', 0.565, 0.095, 0.1, 'aqua', -8],
    ['parasol', 0.455, 0.075, 0.085, 'aqua', 4],
    ...(wide
      ? [
          ['bell', 0.41, 0.18, 0.08, 'violet', 6],
          ['bell', 0.385, 0.11, 0.065, 'violet', -9],
          ['parasol', 0.51, 0.2, 0.19, 'lime', -4],
          ['parasol', 0.28, 0.09, 0.09, 'aqua', -6],
        ]
      : []),
  ]
    .map(([kind, xf, hf, cf, hue, lean]) => ({ kind, x: xf * W, h: hf * M, cw: cf * M, hue, lean }))
    // (the ones standing further back first)
    .sort((p, q) => p.h - q.h);
  let stood = '';
  let pools = '';
  for (const s of stand) {
    const y = gy(s.x) + M * 0.012;
    const capH = s.kind === 'bell' ? s.cw * 0.55 : s.cw * 0.22;
    const [cx, cy] = tipOf(s.x, y, s.h + capH, s.lean);
    const R = s.kind === 'bell' ? s.cw * 2.3 : s.cw * 1.25;
    pools += `<ellipse cx="${fx(s.x)}" cy="${fx(y)}" rx="${fx(R * 1.5)}" ry="${fx(R * 0.24)}" style="fill:url(#bn-halo-${s.hue});fill-opacity:.8"/>`;
    stood +=
      s.kind === 'bell'
        ? bell(r, s.x, y, s.h, s.cw, s.hue, s.lean)
        : parasol(r, s.x, y, s.h, s.cw, s.hue, s.lean);
    caps.push({ x: cx, y: cy, R, hue: s.hue });
    // (a frog sits on the biggest cap)
    if (s.h === 0.31 * M) {
      const [px, py] = tipOf(s.x, y, s.h + s.cw * 0.43, s.lean);
      const k = M * 0.0019;
      stood += `<g transform="translate(${fx(px + s.cw * 0.06)} ${fx(py)}) rotate(4)">${put(FROG, -30 * k, -41 * k, k)}</g>`;
    }
    // little ones round its foot
    for (let i = 0; i < 3; i++) {
      const bx = s.x + between(r, -1, 1) * s.cw * 0.9;
      stood += button(bx, gy(bx) + M * 0.014, s.cw * between(r, 0.14, 0.26), s.hue, between(r, -14, 14));
    }
  }
  near += pools + stood;
  // grass in front of them, dark against the glow: two shades of it
  const blades = ['', ''];
  for (let x = 0; x < W; x += M * between(r, 0.007, 0.018)) {
    const [len, w] = [M * between(r, 0.025, 0.07), M * between(r, 0.004, 0.0075)];
    const [y, lean] = [gy(x) + M * 0.022, between(r, -0.55, 0.55) * len];
    blades[r() < 0.6 ? 0 : 1] +=
      `M${fx(x - w)} ${fx(y)}Q${fx(x - w * 0.4 + lean * 0.2)} ${fx(y - len * 0.6)} ${fx(x + lean)} ${fx(y - len)}Q${fx(x + w * 0.9 + lean * 0.25)} ${fx(y - len * 0.5)} ${fx(x + w)} ${fx(y)}Z`;
  }
  // (and the ground again, a little lower, over the feet of it all)
  near += `<path d="${blades[1]}" style="fill:#174038"/><path d="${blades[0]}" style="fill:#0a1f1e"/>${earth(M * 0.02)}${pools}`;
  layout.caps = caps;

  let h =
    el('bg-glow', { background: 'linear-gradient(#090716, #110d29 40%, #131a33 68%, #0a1218)' }) +
    screen(far) +
    screen(mid);
  // ferns on the ridge, swaying
  for (const [xf, len] of [[0.13, level ? 0.1 : 0.17], [0.9, 0.2], ...(wide ? [[0.52, 0.13]] : [])]) {
    const L = M * len;
    h += el(
      'bn-frond',
      {
        left: `${fx(xf * W - L * 0.8)}px`,
        top: `${fx(ry(xf * W) + M * 0.01 - L)}px`,
        width: `${fx(L * 1.6)}px`,
        height: `${fx(L)}px`,
        '--d': `${fx(between(r, 4.5, 6.5))}s`,
        '--delay': `${fx(-r() * 6)}s`,
        '--a': '1.6deg',
      },
      fern(r, L, 5)
    );
  }
  // a snail making its way along the ridge, in no hurry at all
  {
    const sw = M * 0.085;
    const x0 = W * 0.17;
    h += el(
      'bn-snail',
      {
        left: `${fx(x0)}px`,
        top: `${fx(ridge - sw * 0.6)}px`,
        width: `${fx(sw)}px`,
        height: `${fx(sw * 0.633)}px`,
        '--dx': `${fx(W * 0.6)}px`,
        '--d': `${fx(Math.max(90, (W * 0.6) / (M * 0.0045)))}s`,
        '--rs': 0.3,
      },
      SNAIL
    );
  }
  h += screen(near);
  // ferns in the bottom corners, in front of everything
  for (const xf of [0.02, 0.99]) {
    const L = M * 0.26;
    h += el(
      'bn-frond',
      {
        left: `${fx(xf * W - L * 0.8)}px`,
        top: `${fx(H + M * 0.02 - L)}px`,
        width: `${fx(L * 1.6)}px`,
        height: `${fx(L)}px`,
        '--d': `${fx(between(r, 5, 7))}s`,
        '--delay': `${fx(-r() * 7)}s`,
        '--a': '2deg',
      },
      fern(r, L, 6)
    );
  }
  // vines hanging from overhead, their buds alight
  const hang = wide ? [0.17, 0.3, 0.5, 0.63, 0.85] : [0.2, 0.36, 0.86];
  hang.forEach((xf, i) => {
    const vw = M * 0.1;
    const len = H * between(r, 0.14, 0.3);
    h += el(
      'bn-vine',
      {
        left: `${fx(xf * W - vw / 2)}px`,
        top: `${fx(-M * 0.01)}px`,
        width: `${fx(vw)}px`,
        height: `${fx(len)}px`,
        '--d': `${fx(between(r, 5, 8))}s`,
        '--delay': `${fx(-r() * 8)}s`,
        '--a': `${fx(between(r, 2, 3.5))}deg`,
      },
      vine(r, vw, len, ['aqua', 'lime', 'violet'][i % 3])
    );
  });
  // two moths, wandering about on glowing wings
  for (const [x, y, dir, hue] of wide
    ? [
        [0.4, 0.42, 1, 'aqua'],
        [0.68, 0.34, -1, 'lime'],
      ]
    : [
        [0.3, 0.44, 1, 'aqua'],
        [0.66, 0.36, -1, 'lime'],
      ]) {
    const s = M * 0.085;
    h += el(
      'bn-moth',
      {
        left: `${fx(W * x)}px`,
        top: `${fx(H * y)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        '--w': `${fx(M * 0.2 * dir)}px`,
        '--h': `${fx(H * 0.09)}px`,
        '--d': `${fx(between(r, 13, 18))}s`,
      },
      moth(hue)
    );
  }
  // every big cap breathes light
  for (const c of caps) {
    if (c.small) continue;
    const R = c.R * 1.1;
    h += el('bn-halo', {
      left: `${fx(c.x - R)}px`,
      top: `${fx(c.y - R)}px`,
      width: `${fx(R * 2)}px`,
      height: `${fx(R * 2)}px`,
      background: `radial-gradient(circle, rgba(${GLOW[c.hue].rgb}, .36), rgba(${GLOW[c.hue].rgb}, .12) 45%, transparent 70%)`,
      '--d': `${fx(between(r, 3, 6))}s`,
      '--delay': `${fx(-r() * 6)}s`,
    });
  }
  // Spores lifting off some of the caps and wandering up into the dark, a few
  // at a time: each little puff is ONE moving piece with its spores a little
  // apart inside it, since every moving piece costs the browser a little on
  // each frame it draws (a piece for every spore made this one of the slowest
  // themes to swipe over).
  const from = shuffled(r, caps);
  for (const c of [
    ...from.filter((c) => !c.small).slice(0, 5),
    ...from.filter((c) => c.small).slice(0, wide ? 9 : 7),
  ]) {
    const glow = `radial-gradient(circle, ${GLOW[c.hue].hi}, rgba(${GLOW[c.hue].rgb}, .7) 40%, transparent 72%)`;
    let dots = '';
    for (let k = 0; k < 4; k++) {
      const s = between(r, 0.5, 1.2);
      dots += `<i style="left:${fx(between(r, -4, 4))}vmin;top:${fx(k * between(r, 1.8, 2.8))}vmin;width:${fx(s)}vmin;height:${fx(s)}vmin;background:${glow}"></i>`;
    }
    const d = between(r, 9, 17);
    h += el(
      'bn-spore',
      {
        left: `${fx(c.x + between(r, -0.5, 0.5) * c.R)}px`,
        top: `${fx(c.y - c.R * 0.2)}px`,
        '--dy': `${fx(-between(r, 26, 62))}vmin`,
        '--d': `${fx(d)}s`,
        '--delay': `${fx(-r() * d)}s`,
        '--rs': fx(between(r, 0.15, 0.9)),
        '--sx': `${fx(between(r, 1, 3.4))}vmin`,
        '--sd': `${fx(between(r, 2.4, 4.6))}s`,
        '--sdelay': `${fx(-r() * 4)}s`,
      },
      dots
    );
  }
  return h;
}

// The win's pieces are kept few. A cloud of spores is one piece with its dots
// painted on it, growing out of its cap; a piece for every spore (there are
// some two hundred) made the win stutter on phones, where each moving piece
// costs a little every frame. The clouds are also laid out at this part of
// their full size and grown the rest of the way by the animation, which
// quarters the memory they take. They are soft glows: it doesn't show.
const PUFF_SCALE = 0.5;

/** One cloud of spores from the cap c: n dots that end up fanned out above it, `far` away or so. */
function sporeCloud(r, c, n, far, M, t0) {
  const g = GLOW[c.hue];
  const k = PUFF_SCALE;
  // where each dot ends up, measured from the cap: [x, y, size]
  const dots = [];
  for (let i = 0; i < n; i++) {
    const a = between(r, -1.2, 1.2); // up, fanning out
    const reach = far * between(r, 0.45, 1.2);
    dots.push([Math.sin(a) * reach, -Math.cos(a) * reach, M * between(r, 0.01, 0.026)]);
  }
  // the box that just holds them all (and the cap, which it grows out of)
  const x0 = Math.min(0, ...dots.map(([x, , s]) => x - s / 2));
  const y0 = Math.min(0, ...dots.map(([, y, s]) => y - s / 2));
  const x1 = Math.max(0, ...dots.map(([x, , s]) => x + s / 2));
  const y1 = Math.max(0, ...dots.map(([, y, s]) => y + s / 2));
  const spots = dots.map(
    ([x, y, s]) =>
      `radial-gradient(closest-side, ${g.hi}, rgba(${g.rgb}, .8) 64%, transparent) ${fx((x - s / 2 - x0) * k)}px ${fx((y - s / 2 - y0) * k)}px / ${fx(s * k)}px ${fx(s * k)}px no-repeat`
  );
  // (The dots are on a sheet inside the piece that moves, not on the piece
  // itself: the browser looks again at a moving piece's style every frame,
  // and this long list of dots is slow to look at.)
  return el(
    'bn-puff',
    {
      left: `${fx(c.x + x0 * k)}px`,
      top: `${fx(c.y + y0 * k)}px`,
      width: `${fx((x1 - x0) * k)}px`,
      height: `${fx((y1 - y0) * k)}px`,
      'transform-origin': `${fx(-x0 * k)}px ${fx(-y0 * k)}px`,
      '--s': fx(1 / k),
      // (the cloud curls outwards as it thins)
      '--turn': `${fx((r() < 0.5 ? -1 : 1) * between(r, 4, 10))}deg`,
      '--d': `${fx(between(r, 1.4, 2.2))}s`,
      '--t': `${fx(t0 + r() * 0.2)}s`,
    },
    `<i style="background:${spots.join(',')}"></i>`
  );
}

/**
 * Win: every cap puffs: a flash of light and a cloud of spores from each, the
 * biggest ones twice, and moths fly up out of them (and they all breathe
 * faster).
 */
function glowshroomsWin(r, W, H) {
  const M = Math.min(W, H);
  const caps = layout.caps || [];
  const big = caps.filter((c) => !c.small);
  // (the big ones, and enough of the small ones to light the whole wood)
  const from = [...big, ...caps.filter((c) => c.small)].slice(0, 18);
  const twice = new Set([...big].sort((a, b) => b.R - a.R).slice(0, 4));
  let h = '';
  // (each cap's flash, and its spores)
  from.forEach((c, ci) => {
    const g = GLOW[c.hue];
    const t0 = 0.15 + (ci % 6) * 0.2 + r() * 0.2;
    // (Glows this size cover a good part of the screen between them, and
    // every bit of screen a see-through piece covers has to be mixed again
    // each frame: so the flash stays near its cap, and the widest is held in.)
    const R = Math.min(c.R * (c.small ? 1.7 : 1.2), M * 0.3);
    h += el('bn-capglow', {
      left: `${fx(c.x - R)}px`,
      top: `${fx(c.y - R)}px`,
      width: `${fx(R * 2)}px`,
      height: `${fx(R * 2)}px`,
      background: `radial-gradient(closest-side, rgba(${g.rgb}, .7), rgba(${g.rgb}, .22) 57%, transparent)`,
      '--t': `${fx(t0)}s`,
    });
    if (c.small) {
      h += sporeCloud(r, c, 7, M * 0.15, M, t0);
    } else {
      // a bigger cap throws its spores further
      const far = Math.max(M * 0.16, Math.min(M * 0.34, c.R * 1.4));
      h += sporeCloud(r, c, 15, far, M, t0);
      // and from the biggest, a second, thinner puff
      if (twice.has(c)) h += sporeCloud(r, c, 10, far, M, t0 + 1.35);
    }
  });
  // moths, up from the big caps and away, each on a bend of its own
  shuffled(r, big)
    .slice(0, 5)
    .forEach((c, i) => {
      const s = M * between(r, 0.09, 0.14);
      const way = c.x < W / 2 ? 1 : -1;
      h += el(
        'bn-fly',
        {
          left: `${fx(c.x - s / 2)}px`,
          top: `${fx(c.y - s / 2)}px`,
          width: `${fx(s)}px`,
          height: `${fx(s)}px`,
          '--dx': `${fx(way * W * between(r, 0.05, 0.42))}px`,
          '--dy': `${fx(-H * between(r, 0.45, 0.75))}px`,
          '--bend': `${fx(-way * M * between(r, 0.08, 0.2))}px`,
          '--t': `${fx(0.45 + i * 0.22)}s`,
          '--d': `${fx(between(r, 2, 2.5))}s`,
        },
        moth(c.hue)
      );
    });
  return h;
}

// ======================================================================
// Origami
// ======================================================================

// Origami paper: each colour as [light, mid, dark], for the faces of a
// folded shape that catch the light, lie flat, or turn away.
const WASHI = {
  red: ['#f2705c', '#d7263d', '#a51c31'],
  indigo: ['#6c8ad6', '#34509f', '#243a78'],
  teal: ['#63cbbd', '#2a9d8f', '#1d7269'],
  gold: ['#f8d67c', '#e9b44c', '#be8829'],
  pink: ['#fbd0da', '#f4a6b8', '#d77e95'],
  plum: ['#b874b5', '#8e4585', '#682e61'],
  leaf: ['#acd964', '#7cb518', '#588a0e'],
  sky: ['#aee2f7', '#6cc5e9', '#3d9ac2'],
};
const WASHI_NAMES = Object.keys(WASHI);

/**
 * Flat faces: [[points, fill]...] as SVG polygons, with a hairline of the same
 * colour so no gaps show between them.
 */
const faces = (list) =>
  list
    .map(
      ([pts, fill]) =>
        `<polygon points="${pts}" style="fill:${fill};stroke:${fill};stroke-width:.5;stroke-linejoin:round"/>`
    )
    .join('');

/** A paper crane seen from the side, flying left, in a 100 x 80 box. */
function crane(name) {
  const [lt, mid, dk] = WASHI[name];
  return (
    '<svg viewBox="0 0 100 80">' +
    faces([
      // the far wing, the tail, the neck and head, the body, the near wing
      ['40,54 58,54 34,7', dk],
      ['53,52 64,58 97,24', mid],
      ['53,52 59,50 97,24', lt],
      ['36,58 47,52 8,28', mid],
      ['36,58 40,58 8,28', dk],
      ['8,28 -1,38 14,34.4', dk],
      ['35,57 50,57 50,74', mid],
      ['50,57 65,57 50,74', dk],
      ['36,57.5 51,57.5 64,3', lt],
      ['51,57.5 64.5,57.5 64,3', mid],
    ]) +
    // creases
    '<path d="M51 57 64 3M35 57H65M50 57V74" style="fill:none;stroke:#fff;stroke-opacity:.45;stroke-width:.7"/>' +
    '</svg>'
  );
}

/** A paper boat in a 100 x 70 box. */
function boat(name) {
  const [lt, mid, dk] = WASHI[name];
  return (
    '<svg viewBox="0 0 100 70">' +
    faces([
      ['36,36 50,36 50,6', lt],
      ['50,36 64,36 50,6', mid],
      ['4,36 50,36 50,64 27,64', lt],
      ['50,36 96,36 73,64 50,64', mid],
      ['4,36 96,36 89,44 11,44', dk],
    ]) +
    '<path d="M50 6V64M11 44H89" style="fill:none;stroke:#fff;stroke-opacity:.45;stroke-width:.7"/>' +
    '</svg>'
  );
}

/** A pinwheel's head in a 100 x 100 box (centre 0 0): four folded sails round a pin. */
function pinwheel(a, b) {
  const [, midA, dkA] = WASHI[a];
  const [ltB, midB] = WASHI[b];
  let g = '';
  for (let k = 0; k < 4; k++) {
    g +=
      `<g transform="rotate(${k * 90})">` +
      faces([
        ['0,0 -46,-46 0,-46', midA],
        ['0,0 -23,-23 0,-46', dkA],
        ['0,0 0,-46 25,-25', ltB],
        ['0,0 25,-25 12,-12', midB],
      ]) +
      '</g>';
  }
  return `<svg viewBox="-50 -50 100 100">${g}<circle r="5" style="fill:#fff"/><circle r="2.6" style="fill:#c9b79a"/></svg>`;
}

/** A folded lucky star in a 100 x 100 box (centre 0 0): ten faces, light and dark by turns. */
function luckyStar(name) {
  const [lt, mid] = WASHI[name];
  const list = [];
  for (let i = 0; i < 10; i++) {
    const a0 = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const a1 = ((i + 1) / 10) * Math.PI * 2 - Math.PI / 2;
    const r0 = i % 2 ? 20 : 46;
    const r1 = i % 2 ? 46 : 20;
    list.push([
      `0,0 ${fx(Math.cos(a0) * r0)},${fx(Math.sin(a0) * r0)} ${fx(Math.cos(a1) * r1)},${fx(Math.sin(a1) * r1)}`,
      i % 2 ? mid : lt,
    ]);
  }
  return `<svg viewBox="-50 -50 100 100">${faces(list)}</svg>`;
}

/**
 * A string of cranes to hang from the top of the screen, `len` long in a
 * strip `w` wide: the thread, a crane every so often (facing left and right
 * by turns), a bead and a tassel at the end.
 */
function craneString(r, w, len, cw) {
  const n = Math.max(1, Math.floor((len - cw * 0.5) / (cw * 1.08))); // (as many as fit clear of each other)
  let g = `<path d="M${fx(w / 2)} 0V${fx(len - cw * 0.3)}" style="stroke:#b9a88c;stroke-width:${fx(Math.max(0.8, w * 0.012))}"/>`;
  const names = shuffled(r, WASHI_NAMES);
  for (let i = 0; i < n; i++) {
    const y = ((i + 0.55) / n) * (len - cw * 0.5);
    const flip = (i + (r() < 0.5 ? 1 : 0)) % 2 ? -1 : 1;
    // (each crane hangs by its back, tipped a little)
    g += `<g transform="translate(${fx(w / 2)} ${fx(y)}) rotate(${fx(between(r, -8, 8))}) scale(${fx((flip * cw) / 100)} ${fx(cw / 100)}) translate(-50 -46)">${crane(names[i % names.length]).replace(/<\/?svg[^>]*>/g, '')}</g>`;
  }
  const end = len - cw * 0.3;
  g +=
    `<circle cx="${fx(w / 2)}" cy="${fx(end)}" r="${fx(cw * 0.05)}" style="fill:#d7263d"/>` +
    `<path d="M${fx(w / 2)} ${fx(end)}v${fx(cw * 0.3)}M${fx(w / 2)} ${fx(end + cw * 0.04)}l${fx(-cw * 0.04)} ${fx(cw * 0.26)}M${fx(w / 2)} ${fx(end + cw * 0.04)}l${fx(cw * 0.04)} ${fx(cw * 0.26)}" style="fill:none;stroke:#d7263d;stroke-width:${fx(Math.max(0.8, cw * 0.016))};stroke-linecap:round"/>`;
  return `<svg viewBox="0 0 ${fx(w)} ${fx(len)}" style="overflow:visible">${g}</svg>`;
}

/**
 * A sheet of paper, `W` x `H` px, that has been folded into squares `g` px
 * across and smoothed flat again: its creases divide it into triangles, each
 * catching the light a little differently, and fibres run through it.
 */
function creasedSheet(r, W, H, g) {
  const cols = Math.ceil(W / g) + 1;
  const rows = Math.ceil(H / g) + 1;
  const x0 = (W - cols * g) / 2;
  const y0 = (H - rows * g) / 2;
  let tris = '';
  let creases = '';
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const x = x0 + i * g;
      const y = y0 + j * g;
      const c = [x + g / 2, y + g / 2];
      const corners = [
        [x, y],
        [x + g, y],
        [x + g, y + g],
        [x, y + g],
      ];
      for (let k = 0; k < 4; k++) {
        const a = corners[k];
        const b = corners[(k + 1) % 4];
        const shade = r();
        tris += `<polygon points="${fx(a[0])},${fx(a[1])} ${fx(b[0])},${fx(b[1])} ${fx(c[0])},${fx(c[1])}" style="fill:${shade < 0.5 ? '#8a7350' : '#fff'};fill-opacity:${fx(shade < 0.5 ? shade * 0.09 : (shade - 0.5) * 0.9)}"/>`;
      }
      creases += `M${fx(x)} ${fx(y)}l${fx(g)} ${fx(g)}M${fx(x + g)} ${fx(y)}l${fx(-g)} ${fx(g)}M${fx(x)} ${fx(y)}h${fx(g)}M${fx(x)} ${fx(y)}v${fx(g)}`;
    }
  }
  let fibres = '';
  for (let i = 0; i < Math.round((W * H * 14) / (g * g)); i++) {
    const len = g * between(r, 0.022, 0.083);
    const a = r() * Math.PI;
    fibres += `M${fx(r() * W)} ${fx(r() * H)}l${fx(Math.cos(a) * len)} ${fx(Math.sin(a) * len)}`;
  }
  return (
    tris +
    // each crease: a soft dark line with a line of light beside it
    `<path d="${creases}" style="fill:none;stroke:#7d6848;stroke-opacity:.1;stroke-width:${fx(Math.max(1, g * 0.0083))}"/>` +
    `<path transform="translate(1 1)" d="${creases}" style="fill:none;stroke:#fff;stroke-opacity:.75;stroke-width:${fx(Math.max(0.8, g * 0.0056))}"/>` +
    `<path d="${fibres}" style="fill:none;stroke:#b49f7c;stroke-opacity:.28;stroke-width:${fx(Math.max(0.6, g * 0.0042))};stroke-linecap:round"/>`
  );
}

/**
 * A mountain folded from pale paper, `w` px wide, its middle at x, its top at
 * `y - h` and its foot at y: a lit side, a side in shade and a cap of snow.
 * `tone` (0 to 2) picks its paper.
 */
function paperMountain(x, y, w, h, tone) {
  const [lit, shade] = [
    ['#e7ecf8', '#c3cee9'],
    ['#dfe6f6', '#b3c1e3'],
    ['#eef1fa', '#ccd5ee'],
  ][tone];
  const top = [x + w * 0.04, y - h];
  const L = [x - w / 2, y];
  const Rt = [x + w / 2, y];
  const foot = [x + w * 0.12, y]; // where the ridge between the two sides comes down
  // the point `t` of the way from a to b, and `down` px lower
  const at = (a, b, t, down = 0) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + down];
  // points as "x,y x,y" (for a polygon)
  const pts = (...list) => list.map((q) => `${fx(q[0])},${fx(q[1])}`).join(' ');
  const s1 = at(top, L, 0.3);
  const s2 = at(top, foot, 0.36);
  const s3 = at(top, Rt, 0.3);
  const cast = w * 0.022;
  return (
    // (the shadow it casts on the sheet)
    `<polygon points="${pts([L[0] + cast, L[1]], [top[0] + cast, top[1] + cast * 0.7], [Rt[0] + cast * 1.2, Rt[1]])}" style="fill:#6b5a3c;fill-opacity:.12"/>` +
    faces([
      [pts(L, top, foot), lit],
      [pts(foot, top, Rt), shade],
      [pts(s1, top, s2, at(s1, s2, 0.5, w * 0.022)), '#ffffff'],
      [pts(s2, top, s3, at(s2, s3, 0.5, w * 0.022)), '#e9eefb'],
    ])
  );
}

/** The sun: a round of pleated paper with a button in the middle, in a 100 x 100 box (centre 0 0). */
const PAPER_SUN = (() => {
  let pleats = '';
  const n = 32;
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2;
    const a1 = ((i + 1) / n) * Math.PI * 2;
    const r0 = i % 2 ? 48 : 44;
    const r1 = i % 2 ? 44 : 48;
    pleats += `<polygon points="0,0 ${fx(Math.cos(a0) * r0)},${fx(Math.sin(a0) * r0)} ${fx(Math.cos(a1) * r1)},${fx(Math.sin(a1) * r1)}" style="fill:${i % 2 ? '#f9dc8e' : '#f3c765'}"/>`;
  }
  return `<svg viewBox="-50 -50 100 100"><circle cx="1.5" cy="2" r="48" style="fill:#6b5a3c;fill-opacity:.13"/>${pleats}<circle r="9" style="fill:#fbe9b7"/><circle r="3" style="fill:#e9b44c"/></svg>`;
})();

/**
 * A strip of paper pleated into waves, its crests at `top`, `sh` px high, with
 * `below` px of plain paper under them, sliding sideways. It is two screens (W)
 * wide, a whole number of pleats of about `pleat` px, so one screen's slide
 * brings it back to where it began. `back`: it slides the other way.
 */
function paperWaves(W, top, sh, below, pleat, [lit, dark], secs, back) {
  const n = Math.max(4, Math.round((W * 2) / pleat)) & ~1; // (an even number: half of them cross one screen)
  const p = (W * 2) / n;
  let near = '';
  let far = '';
  for (let k = 0; k < n; k++) {
    const x = k * p;
    near += `M${fx(x)} ${fx(sh)}V${fx(sh * 0.42)}L${fx(x + p * 0.5)} 0V${fx(sh)}Z`;
    far += `M${fx(x + p * 0.5)} ${fx(sh)}V0L${fx(x + p)} ${fx(sh * 0.42)}V${fx(sh)}Z`;
  }
  return el(
    `bn-surface${back ? ' bn-rev' : ''}`,
    { top: `${fx(top)}px`, height: `${fx(sh + below)}px`, '--d': `${secs}s` },
    `<svg viewBox="0 0 ${fx(W * 2)} ${fx(sh + below)}" preserveAspectRatio="none"><path d="${near}" style="fill:${lit}"/><path d="${far}" style="fill:${dark}"/><rect y="${fx(sh - 0.5)}" width="${fx(W * 2)}" height="${fx(below + 1)}" style="fill:${dark}"/></svg>`
  );
}

// The sea's three papers, from the far strip to the near one: [lit side, side in shade].
const SEA_PAPERS = [
  ['#b9e6f5', '#8fd0ea'],
  ['#83c3e6', '#5ea6d4'],
  ['#5b8fd0', '#3f6fb8'],
];

/** A paper boat `s` px long in the colour `name`, bobbing, its middle at x and the water at y. */
const bobbing = (name, x, y, s, secs) =>
  el(
    'bn-bob',
    {
      left: `${fx(x - s / 2)}px`,
      top: `${fx(y - s * 0.52)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s * 0.7)}px`,
      '--d': `${fx(secs)}s`,
    },
    boat(name)
  );

// The folded animals' papers: [light, mid, dark].
const FOX_PAPER = ['#f9ae66', '#ee7f33', '#c55c1b'];
const RABBIT_PAPER = ['#ffffff', '#f3eff6', '#d8d2e2'];

/** A fox folded from orange paper, sitting, in an 80 x 78 box. */
const PAPER_FOX = faces([
  // its tail and the tail's tip, its back, its chest, and its face between two ears
  ['4,77 30,77 13,38', FOX_PAPER[2]],
  ['13,38 4,77 16,62', FOX_PAPER[1]],
  ['13,38 8.700,56 19,52', '#fff'],
  ['20,77 46,77 45,30', FOX_PAPER[1]],
  ['45,30 46,77 60,77 57,40', FOX_PAPER[0]],
  ['45,40 50,77 58,77 57,42', '#fdf3ea'],
  ['36,23 33,3 47,15', FOX_PAPER[2]],
  ['66,23 69,3 55,15', FOX_PAPER[2]],
  ['36,23 47,15 51,33', FOX_PAPER[0]],
  ['66,23 55,15 51,33', FOX_PAPER[1]],
  ['47,15 55,15 51,33', FOX_PAPER[1]],
  ['36,23 51,33 51,49', '#fff'],
  ['66,23 51,33 51,49', '#e6e3ea'],
  ['48,43.500 54,43.500 51,49', '#2a2833'],
  ['41.300,31.300 43.600,26.800 46,31.900', '#2a2833'],
  ['60.700,31.300 58.400,26.800 56,31.900', '#2a2833'],
]);
/** A rabbit folded from white paper, looking left, in an 80 x 78 box. */
const PAPER_RABBIT = faces([
  ['33,31 37,1 43,33', RABBIT_PAPER[2]],
  ['36,27 37.500,8 40.500,30', '#f4a6b8'],
  ['24,33 21,2 34,30', RABBIT_PAPER[0]],
  ['25.500,28 23.500,11 30.500,28', '#fbd0da'],
  ['31,45 53,34 49,77 27,77', RABBIT_PAPER[0]],
  ['53,34 73,60 71,77 49,77', RABBIT_PAPER[1]],
  ['49,77 54,55 70,58 71,77', RABBIT_PAPER[2]],
  ['69,63 79,58 77,71', RABBIT_PAPER[0]],
  ['12,43 25,29 30,52', RABBIT_PAPER[0]],
  ['25,29 43,33 30,52', RABBIT_PAPER[1]],
  ['43,33 40,49 30,52', RABBIT_PAPER[2]],
  ['12,43 16,42 15,46', '#f4a6b8'],
  ['23,38 27,37 26,41.500', '#2a2833'],
]);
/** A fir tree folded from three sheets of green, in a 60 x 88 box. */
const PAPER_FIR = faces([
  ['27,70 33,70 33,87 27,87', '#a07a4e'],
  ['30,34 3,76 30,70', '#7cc06a'],
  ['30,34 57,76 30,70', '#4f9d55'],
  ['30,17 8,54 30,49', '#8fcd78'],
  ['30,17 52,54 30,49', '#5dab5d'],
  ['30,2 13,33 30,29', '#a4d98a'],
  ['30,2 47,33 30,29', '#6cb867'],
]);
/** A whale folded from blue paper, swimming to the right, in a 120 x 70 box. */
const PAPER_WHALE = faces([
  ['20,36 1,12 24,22', '#3f5cae'],
  ['20,36 24,22 42,5', '#6c8ad6'],
  ['20,36 46,15 58,41', '#5674c4'],
  ['46,15 92,13 58,41', '#7d99de'],
  ['92,13 115,31 112,39 58,41', '#6683cf'],
  ['58,41 112,39 97,57', '#f6f8fe'],
  ['58,41 97,57 56,60', '#dde5f7'],
  ['20,36 58,41 56,60', '#c6d2ee'],
  ['62,47 84,49 60,69', '#4a68b8'],
  ['95.500,31.500 98,28.800 100.500,31.500 98,34.200', '#1f2a4d'],
]);

/** A cloud of pleated paper, in a 100 x 48 box: three fans in a row along a flat foot. */
const PAPER_CLOUD = (() => {
  let shadow = '';
  let fans = '';
  for (const [cx, q, n] of [
    [25, 18, 8],
    [76, 19, 8],
    [50, 30, 12],
  ]) {
    const rim = Array.from({ length: n + 1 }, (_, i) =>
      go(cx, 40, -90 + (i * 180) / n, q * (i % 2 ? 1 : 0.94)).map(fx)
    );
    shadow += `<polygon points="${rim.map(([x, y]) => `${fx(x + 1.4)},${fx(y + 2.2)}`).join(' ')}"/>`;
    fans += faces(rim.slice(1).map((p, i) => [`${cx},40 ${rim[i]} ${p}`, i % 2 ? '#dfe8f6' : '#fdfeff']));
  }
  return `<svg viewBox="0 0 100 48"><g style="fill:#6b5a3c;opacity:.13">${shadow}</g>${fans}</svg>`;
})();

/** A hill folded from green paper, `w` px wide and `t` tall, its foot at y: from the left edge x going right (way 1), or from the right edge going left (-1). */
function paperHill(x, y, w, t, way) {
  /** A corner of its folds, in parts of its width and height. */
  const at = (u, v) => `${fx(x + way * u * w)},${fx(y - v * t)}`;
  const lit =
    way > 0 ? ['#c5e39a', '#a8d17c', '#8fbf66', '#7bae57'] : ['#b9dc8e', '#c9e6a0', '#9dcb74', '#86b75e'];
  return faces([
    [`${at(0, 0)} ${at(0, 0.8)} ${at(0.38, 0.4)}`, lit[2]],
    [`${at(0, 0.8)} ${at(0.32, 1)} ${at(0.38, 0.4)}`, lit[0]],
    [`${at(0.32, 1)} ${at(0.68, 0.62)} ${at(0.38, 0.4)}`, lit[1]],
    [`${at(0.68, 0.62)} ${at(1, 0)} ${at(0.38, 0.4)}`, lit[2]],
    [`${at(1, 0)} ${at(0, 0)} ${at(0.38, 0.4)}`, lit[3]],
  ]);
}

/**
 * Origami: a world folded from paper: strings of cranes hanging overhead, a
 * pleated sun and clouds, mountains, green hills with a fox, a rabbit and
 * pinwheels on them, boats on folded waves, lucky stars, all on a sheet that
 * has been creased and smoothed flat again.
 */
function origami(r) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const M = Math.min(W, H);
  const wide = W / M > 1.3;
  let art = creasedSheet(r, W, H, M * 0.36);
  // the sea line, and mountains standing behind it (the highest at the back)
  const sea = H - M * 0.13;
  const peaks = wide
    ? [
        [0.08, 0.3, 0.2],
        [0.27, 0.44, 0.3],
        [0.47, 0.34, 0.22],
        [0.66, 0.5, 0.33],
        [0.87, 0.36, 0.25],
      ]
    : [
        [0.1, 0.55, 0.26],
        [0.42, 0.66, 0.34],
        [0.8, 0.62, 0.3],
      ];
  // (their feet are a little under the first waves)
  const foot = M * 0.03;
  art += peaks
    .map(([x, w, high], i) => [high, paperMountain(x * W, sea + foot, w * M, high * M + foot, i % 3)])
    .sort((p, q) => q[0] - p[0])
    .map((p) => p[1])
    .join('');
  let h = el('bg-glow', { background: 'linear-gradient(#fdfaf3, #fbf5ea 60%, #f6eedf)' }) + screen(art);
  // the sun, turning very slowly
  const sun = M * 0.4;
  h += el(
    '',
    {
      left: `${fx(W * 0.83 - sun / 2)}px`,
      top: `${fx(H * 0.19 - sun / 2)}px`,
      width: `${fx(sun)}px`,
      height: `${fx(sun)}px`,
    },
    `<div class="bn-spin" style="--sd:240s">${PAPER_SUN}</div>`
  );
  // clouds of the same pleated paper, drifting a little: [x, y, how wide (of M)]
  for (const [i, [x, y, w]] of (wide
    ? [
        [0.755, 0.36, 0.3],
        [0.31, 0.3, 0.24],
        [0.53, 0.47, 0.2],
      ]
    : [
        [0.66, 0.255, 0.3],
        [0.33, 0.4, 0.25],
      ]
  ).entries())
    h += el(
      'bg-shape bg-float',
      {
        left: `${fx(W * x - (M * w) / 2)}px`,
        top: `${fx(H * y - M * w * 0.24)}px`,
        width: `${fx(M * w)}px`,
        height: `${fx(M * w * 0.48)}px`,
        '--dx': `${fx(M * (i % 2 ? 0.035 : -0.035))}px`,
        '--dy': '0px',
        '--d': `${13 + i * 4}s`,
        '--delay': `${-i * 5}s`,
      },
      PAPER_CLOUD
    );
  // lucky stars scattered across the sheet, rocking (clear of each other, and
  // of the strings: under the short ones, between the long ones)
  const stars = wide ? 6 : 5;
  for (let i = 0; i < stars; i++) {
    const s = between(r, 4.5, 8);
    const t0 = r() * 72;
    h += el(
      'bg-shape bg-float',
      {
        left: `${fx(14 + 70 * ((0.2 + i * 0.618) % 1) + between(r, -2, 2))}%`,
        top: `${fx((wide ? 40 : 34) + (wide ? 26 : 36) * ((i + r() * 0.6) / stars))}%`,
        width: `${fx(s)}vmin`,
        height: `${fx(s)}vmin`,
        '--dx': `${fx(between(r, -3, 3))}vmin`,
        '--dy': `${fx(between(r, -4, 4))}vmin`,
        '--d': `${fx(between(r, 9, 16))}s`,
        '--delay': `${fx(-r() * 16)}s`,
      },
      `<div class="bn-rock" style="--r0:${deg(t0 - 14)};--r1:${deg(t0 + 14)};--sd:${fx(between(r, 3, 6))}s">${luckyStar(WASHI_NAMES[i % WASHI_NAMES.length])}</div>`
    );
  }
  // cranes gliding across, one behind another: [color, how far across it is at
  // first, how far down]
  for (const [color, from, down] of [
    ['indigo', 0.33, 0.3],
    ['red', 0.54, 0.46],
    ['teal', 0.65, 0.56],
  ]) {
    const s = M * between(r, 0.1, 0.15);
    const d = between(r, 46, 70);
    h += el(
      'bn-glide',
      {
        top: `${fx(H * (down + between(r, -0.02, 0.02)))}px`,
        width: `${fx(s)}px`,
        height: `${fx(s * 0.8)}px`,
        '--d': `${fx(d)}s`,
        '--delay': `${fx(-from * d)}s`,
        '--rs': fx(1.04 - from * 1.28),
      },
      `<div class="bn-rock" style="--r0:-5deg;--r1:6deg;--sd:${fx(between(r, 1.6, 2.6))}s">${crane(color)}</div>`
    );
  }
  // pinwheels on their sticks, one each side, standing on the hills
  const [hill, high] = [M * (wide ? 0.46 : 0.42), M * 0.13]; // how wide a hill is, and how high
  for (const [x, size, a, b, secs] of [
    [hill * 0.32, 0.24, 'red', 'gold', 9],
    [W - hill * 0.3, 0.18, 'indigo', 'sky', 13],
  ]) {
    const s = M * size;
    const top = sea - high - s * 1.2;
    h +=
      el('bn-stick', {
        left: `${fx(x - M * 0.005)}px`,
        top: `${fx(top + s / 2)}px`,
        width: `${fx(M * 0.01)}px`,
        height: `${fx(sea - top - s / 2)}px`,
      }) +
      el(
        '',
        { left: `${fx(x - s / 2)}px`, top: `${fx(top)}px`, width: `${fx(s)}px`, height: `${fx(s)}px` },
        `<div class="bn-spin" style="--sd:${secs}s">${pinwheel(a, b)}</div>`
      );
  }
  // the hills (in front of the sticks' feet), with fir trees, a fox and a rabbit
  const k = M / 1000;
  /** The shadow at the feet of one of them, folded too, `w` units long from (x, y). */
  const under = (x, y, w, q) =>
    put(
      `<path d="M-3 0H${w}L${w + 20} 6L${w * 0.5} 11L8 7Z" style="fill:#2f5d34;fill-opacity:.28"/>`,
      x,
      y,
      q
    );
  h += strip(
    put(PAPER_FIR, hill * 0.6 - 24 * k, sea - high * 0.6 - 96 * k, 1.35 * k) +
      put(PAPER_FIR, W - hill * 0.62 - 30 * k, sea - high * 0.56 - 88 * k, 1.25 * k) +
      put(PAPER_FIR, W - hill * 0.76 - 22 * k, sea - high * 0.4 - 66 * k, 0.95 * k) +
      paperHill(0, sea + foot, hill, high + foot, 1) +
      paperHill(W, sea + foot, hill, high + foot, -1) +
      under(hill * 0.4, sea - high * 0.36, 58, 1.15 * k) +
      put(PAPER_FOX, hill * 0.4, sea - high * 0.36 - 78 * k * 1.15, 1.15 * k) +
      under(W - hill * 0.62 + 24 * k, sea - high * 0.36, 46, 0.9 * k) +
      put(PAPER_RABBIT, W - hill * 0.62, sea - high * 0.36 - 78 * k * 0.9, 0.9 * k),
    sea - high - M * 0.1,
    sea + foot
  );
  // the sea: three strips of waves sliding past each other, with boats riding between them
  const strips = SEA_PAPERS.map((papers, i) =>
    paperWaves(
      W,
      sea - M * 0.017 + i * M * 0.047,
      M * 0.085,
      H - sea,
      M * (0.11 + i * 0.02),
      papers,
      30 + i * 13,
      i % 2
    )
  );
  h += strips[0];
  // (one boat sails right across, behind the middle strip; it starts in the
  // gap between two of the others)
  const s = M * 0.13;
  h += el(
    'bn-caravan',
    {
      top: `${fx(sea - s * 0.5)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s * 0.7)}px`,
      '--d': '95s',
      'animation-delay': wide ? '-45s' : '-52s',
      '--rs': 0.62,
    },
    `<div class="bn-bob" style="inset:0;--d:3.1s">${boat('gold')}</div>`
  );
  h += strips[1];
  const water = sea + M * 0.047;
  h += bobbing('red', W * 0.3, water, M * 0.15, 2.6) + bobbing('plum', W * 0.7, water, M * 0.12, 3.1);
  if (wide) h += bobbing('leaf', W * 0.5, water, M * 0.1, 3.6);
  h += strips[2];
  // the strings of cranes, swaying: long ones at the sides, short ones between
  const hang = wide
    ? [
        [0.05, 0.42],
        [0.2, 0.3],
        [0.4, 0.22],
        [0.6, 0.26],
        [0.74, 0.2],
        [0.96, 0.44],
      ]
    : [
        [0.07, 0.5],
        [0.3, 0.2],
        [0.94, 0.43],
      ];
  /** One string of them. */
  hang.forEach(([xf, lf]) => {
    const cw = M * between(r, 0.13, 0.16);
    const w = cw * 1.2;
    // (clear of the sea, and one at the edge clear of the pinwheel that stands under it)
    const len = Math.min(H * lf, sea - M * (xf < 0.1 ? 0.46 : xf > 0.9 ? 0.4 : 0.2));
    h += el(
      'bn-vine',
      {
        left: `${fx(xf * W - w / 2)}px`,
        top: `${fx(-M * 0.01)}px`,
        width: `${fx(w)}px`,
        height: `${fx(len)}px`,
        '--d': `${fx(between(r, 4.5, 7))}s`,
        '--delay': `${fx(-r() * 7)}s`,
        '--a': `${fx(between(r, 1.4, 2.6))}deg`,
      },
      craneString(r, w, len, cw)
    );
  });
  return h;
}

/**
 * Win: a sheet of paper is folded in half, and in half again, and opens out as
 * a crane, which flies up and away with a flock after it and squares of paper
 * fluttering behind (the pinwheels whirl), and a paper whale leaps from the sea.
 */
function origamiWin(r, W, H) {
  const { M, wide } = { M: Math.min(W, H), wide: W > H * 1.3 };
  const S = M * 0.46;
  const [cx, cy] = [W / 2, H * (wide ? 0.42 : 0.38)];
  const at = {
    left: `${fx(cx - S / 2)}px`,
    top: `${fx(cy - S / 2)}px`,
    width: `${fx(S)}px`,
    height: `${fx(S)}px`,
  };
  /** A quarter of the sheet, which stands on one corner: its middle, and the corners at a and b. */
  const quarter = (cls, a, b, c) =>
    `<svg class="${cls}" viewBox="-50 -50 100 100">${faces([[`0,0 ${a} ${b}`, c]])}</svg>`;
  const [lt, mid, dk] = WASHI.red;
  const [top, right, down, left] = ['0,-50', '50,0', '0,50', '-50,0'];
  let h = el(
    'bn-sheet',
    at,
    quarter('bn-quarter', left, top, mid) +
      quarter('bn-quarter bn-under', left, down, dk) +
      quarter('bn-quarter bn-across', top, right, lt) +
      quarter('bn-quarter bn-across', right, down, mid) +
      // (its other side is paler)
      quarter('bn-quarter bn-over', top, right, '#fbe3dd') +
      quarter('bn-quarter bn-over bn-under', right, down, '#f6d3cb') +
      quarter('bn-quarter bn-upward', left, down, '#f6d3cb') +
      quarter('bn-quarter bn-onto', left, down, lt)
  );
  h += el(
    'bn-born',
    { ...at, height: `${fx(S * 0.8)}px`, '--dx': `${fx(W / 2 + S)}px`, '--dy': `${fx(-H * 0.42)}px` },
    `<div class="bn-beat" style="--sd:.3s">${crane('red')}</div>`
  );
  // the whale, out of the waves and back
  const s = M * 0.42;
  h += sprite('bv-leap', W * 0.5 - s * 0.95, H - M * 0.12, s, s * 0.584, '0 0 120 70', PAPER_WHALE, {
    '--dx': `${fx(s * 0.9)}px`,
    '--up': `${fx(-M * 0.36)}px`,
    '--r0': '-50deg',
    '--r1': '52deg',
    '--d': '1.7s',
    '--t': '1.9s',
  });
  // the flock
  for (let i = 0; i < 14; i++) {
    const q = between(r, 7, 14);
    h += el(
      'bx-gust',
      {
        top: `${fx(12 + ((i * 0.618) % 1) * 78)}%`,
        width: `${fx(q)}vmin`,
        height: `${fx(q * 0.8)}vmin`,
        '--dy': `${fx(between(r, -46, -6))}vh`,
        '--t': `${fx(1.2 + (i / 14) * 1.1)}s`,
        '--d': `${fx(between(r, 1.4, 1.8))}s`,
      },
      // (they face left as drawn: turned round to fly right, wings beating)
      `<div class="bn-beat" style="--sd:${fx(between(r, 0.16, 0.26))}s">${crane(WASHI_NAMES[i % WASHI_NAMES.length])}</div>`
    );
  }
  // squares of paper, a handful to a piece
  for (let i = 0; i < 5; i++) {
    let lot = '';
    for (let k = 0; k < 7; k++) {
      const [light, dark] = WASHI[WASHI_NAMES[(i * 3 + k) % WASHI_NAMES.length]];
      const q = between(r, 2.4, 4.4);
      const turned = `translate(${fx(6 + ((k * 0.618) % 1) * 88)} ${fx(6 + ((k + r()) / 7) * 48)}) rotate(${fx(r() * 360)}) scale(${fx(q * between(r, 0.4, 1))} ${fx(q)})`;
      lot += `<g transform="${turned}"><path d="M-1-1H1L-1 1Z" style="fill:${light}"/><path d="M1-1V1H-1Z" style="fill:${dark}"/></g>`;
    }
    h += sprite(
      'bx-waft',
      -M * 0.7,
      H * (0.06 + ((i * 0.618) % 1) * 0.74),
      M * 0.7,
      M * 0.42,
      '0 0 100 60',
      lot,
      {
        '--far': `${fx(W + M * 0.7)}px`,
        '--dy': `${fx(H * between(r, -0.14, 0.05))}px`,
        '--t': `${fx(1.1 + i * 0.22)}s`,
        '--d': `${fx(between(r, 1.6, 1.9))}s`,
      }
    );
  }
  return h;
}

// ======================================================================
// Canyon
// ======================================================================

// Sandstone, layer on layer.
const STRATA = [
  '#c2502f',
  '#d96c39',
  '#b03d33',
  '#e5874b',
  '#a43838',
  '#cf5d3a',
  '#ee9d5a',
  '#94303a',
  '#dd7a44',
];

/** A colour part-way from one "#rrggbb" to another (t: 0 the first, 1 the second). */
function blend(a, b, t) {
  // part i of a "#rrggbb" colour as a number: 0 red, 1 green, 2 blue
  const n = (hex, i) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  return `#${[0, 1, 2]
    .map((i) =>
      Math.round(n(a, i) + (n(b, i) - n(a, i)) * t)
        .toString(16)
        .padStart(2, '0')
    )
    .join('')}`;
}

/** A hawk seen from below, wings spread, in a 60 x 24 box. */
const HAWK =
  '<svg viewBox="0 0 60 24"><path d="M30 9C24 5 14 1 1 3C8 7 14 9 20 11C14 12 8 14 3 17C13 18 22 16 28 14L30 21L32 14C38 16 47 18 57 17C52 14 46 12 40 11C46 9 52 7 59 3C46 1 36 5 30 9Z" style="fill:#2b1230"/></svg>';

/** A small bird on the wing (for the win's flock), in a 40 x 16 box. */
const SWIFT =
  '<svg viewBox="0 0 40 16"><path d="M1 3C9 2 15 5 20 10C25 5 31 2 39 3C32 5 26 8 20 15C14 8 8 5 1 3Z" style="fill:#2b1230"/></svg>';

/**
 * One wall of the canyon, as a cut-out standing at some depth: from its rim
 * it steps down, cliff and ledge by turns, to its foot by the river.
 * `dir` 1 is a wall on the left (its distances are from the left edge), -1
 * on the right. `rim` and `foot` are [distance from the edge, y]; `depth`
 * 0 (near) to 1 (far) pales it with distance; `bare`: a ledge with no scrub on
 * it (counted from the rim). Returns its picture and its profile (screen points
 * from the rim down to the foot).
 */
function canyonWall(r, id, W, H, M, dir, rim, foot, steps, depth, bare = 0) {
  // a distance from this wall's own edge of the screen, as a screen x
  const X = (d) => (dir > 0 ? d : W - d);
  // the profile, from the rim down: [distance from the edge, y]
  const prof = [[rim[0], rim[1]]];
  let d = rim[0];
  let y = rim[1];
  for (let i = 0; i < steps; i++) {
    const last = i === steps - 1;
    const y1 = last ? foot[1] : y + ((foot[1] - rim[1]) / steps) * between(r, 0.8, 1.15);
    const d1 = d + M * between(r, 0.004, 0.018); // (a cliff leans out a touch as it drops)
    prof.push([last ? foot[0] : d1, y1]);
    if (last) break;
    d = d1 + ((foot[0] - rim[0]) / steps) * between(r, 0.75, 1.25);
    y = y1 + M * between(r, 0.006, 0.02);
    prof.push([d, y]);
  }
  // a point of the profile ([distance from the edge, y]) as path data
  const pt = (p) => `${fx(X(p[0]))} ${fx(p[1])}`;
  const outline =
    `M${fx(X(-8))} ${fx(rim[1] - M * 0.012)}L${prof.map(pt).join('L')}` +
    // back along its base to the edge (a near wall's foot is below the screen)
    `L${fx(X(-8))} ${fx(foot[1] + M * 0.05)}Z`;
  // what the far haze does to a colour
  const far = (c) => blend(c, '#d98aa2', depth * 0.55);
  // the layers of rock: bands right across, cut to the wall's shape
  let bands = '';
  for (let by = rim[1] - M * 0.03; by < Math.min(H, foot[1] + M * 0.06);) {
    const t = M * between(r, 0.012, 0.05) * (1 - depth * 0.4);
    bands += `<rect x="${fx(dir > 0 ? -8 : W - foot[0] - 8)}" y="${fx(by)}" width="${fx(foot[0] + 16)}" height="${fx(t + 1)}" style="fill:${far(pick(r, STRATA))}"/>`;
    if (r() < 0.5) {
      bands += `<rect x="${fx(dir > 0 ? -8 : W - foot[0] - 8)}" y="${fx(by + t * 0.78)}" width="${fx(foot[0] + 16)}" height="${fx(Math.max(1, t * 0.1))}" style="fill:#5a1f36;fill-opacity:${fx(0.35 * (1 - depth * 0.5))}"/>`;
    }
    by += t;
  }
  // each cliff: a shadow under the ledge above it, cracks down its face
  let marks = '';
  let lit = '';
  for (let i = 0; i + 1 < prof.length; i += 2) {
    const [d0, y0] = prof[i];
    const [d1, y1] = prof[i + 1];
    marks += `<path d="M${fx(X(-8))} ${fx(y0)}H${fx(X(d0))}L${fx(X(d0 + (d1 - d0) * 0.12))} ${fx(y0 + (y1 - y0) * 0.12)}H${fx(X(-8))}Z" style="fill:#3b1638;fill-opacity:${fx(0.32 * (1 - depth * 0.5))}"/>`;
    const cracks = Math.round(between(r, 2, 5) * (1 - depth * 0.5));
    for (let k = 0; k < cracks; k++) {
      const cd = d0 * between(r, 0.1, 0.95);
      let c = `M${fx(X(cd))} ${fx(y0 + (y1 - y0) * between(r, 0.05, 0.3))}`;
      for (let s = 0; s < 4; s++)
        c += `l${fx(between(r, -1, 1) * M * 0.008)} ${fx((y1 - y0) * between(r, 0.08, 0.2))}`;
      marks += `<path d="${c}" style="fill:none;stroke:#4a1a34;stroke-opacity:${fx(0.4 * (1 - depth * 0.5))};stroke-width:${fx(Math.max(0.8, M * 0.003))}"/>`;
    }
    // the last of the sun along the ledge's lip and down the cliff's edge
    lit += `M${fx(X(i ? prof[i - 1][0] : -8))} ${fx(i ? prof[i - 1][1] : rim[1] - M * 0.012)}L${pt(prof[i])}L${pt(prof[i + 1])}`;
  }
  // scrub on the ledges
  let scrub = '';
  for (let i = 2; i < prof.length; i += 2) {
    const [d0, y0] = prof[i];
    const [dp] = prof[i - 1];
    for (let k = 0; k < 2 && i !== bare * 2; k++) {
      const bd = dp + (d0 - dp) * between(r, 0.15, 0.85);
      const s = M * between(r, 0.012, 0.024) * (1 - depth * 0.45);
      const by = prof[i - 1][1] + (y0 - prof[i - 1][1]) * ((bd - dp) / (d0 - dp || 1));
      for (const [ox, oy, k2] of [
        [-0.6, -0.35, 0.6],
        [0.55, -0.4, 0.65],
        [0, -0.75, 0.75],
      ]) {
        scrub += `<circle cx="${fx(X(bd) + ox * s)}" cy="${fx(by + oy * s)}" r="${fx(s * k2)}"/>`;
      }
    }
  }
  const svg =
    `<clipPath id="bn-wall${id}"><path d="${outline}"/></clipPath>` +
    `<g clip-path="url(#bn-wall${id})">${bands}${marks}` +
    // the deep of the canyon is already in shade
    `<rect x="${fx(dir > 0 ? -8 : W - foot[0] - 8)}" y="${fx(rim[1] - M * 0.03)}" width="${fx(foot[0] + 16)}" height="${fx(Math.max(1, foot[1] + M * 0.06 - rim[1]))}" style="fill:url(#bn-deep);fill-opacity:${fx(1 - depth * 0.45)}"/></g>` +
    `<path d="${lit}" style="fill:none;stroke:#ffd28a;stroke-opacity:${fx(0.7 - depth * 0.3)};stroke-width:${fx(Math.max(1, M * 0.004 * (1 - depth * 0.4)))};stroke-linejoin:round"/>` +
    `<g style="fill:${far('#3b2f3a')}">${scrub}</g>`;
  return { svg, prof: prof.map((p) => [X(p[0]), p[1]]) };
}

/**
 * A butte far off on the plain: x its middle, standing w wide and h high on
 * `base`. `sun` 1 if the sun is to its right.
 */
function butte(x, base, w, h, fill, lit, sun) {
  // a point of the butte: `f` of its width to the right of its middle
  // (negative: left), `g` of its height up
  const p = (f, g) => `${fx(x + w * f)} ${fx(base - h * g)}`;
  return (
    `<path d="M${p(-0.62, 0)}L${p(-0.38, 0.42)}L${p(-0.33, 0.5)}L${p(-0.31, 0.93)}L${p(-0.26, 1)}H${fx(x + w * 0.25)}L${p(0.31, 0.9)}L${p(0.33, 0.5)}L${p(0.4, 0.4)}L${p(0.62, 0)}Z" style="fill:${fill}"/>` +
    // the side that still has the sun on it
    (sun > 0
      ? `<path d="M${p(0.25, 1)}L${p(0.31, 0.9)}L${p(0.33, 0.5)}L${p(0.4, 0.4)}L${p(0.62, 0)}H${fx(x + w * 0.44)}L${p(0.27, 0.42)}L${p(0.2, 0.96)}Z" style="fill:${lit}"/>`
      : `<path d="M${p(-0.26, 1)}L${p(-0.31, 0.93)}L${p(-0.33, 0.5)}L${p(-0.38, 0.42)}L${p(-0.62, 0)}H${fx(x - w * 0.44)}L${p(-0.27, 0.42)}L${p(-0.2, 0.96)}Z" style="fill:${lit}"/>`)
  );
}

/** A river's middle and its half-width at a height y: [x, half], from its course ([x, y, half] each, far to near). */
function riverAt(course, y) {
  const k = Math.max(
    1,
    course.findIndex((c) => c[1] >= y)
  );
  const [p, q] = [course[k - 1], course[k]];
  const t = Math.min(1, Math.max(0, (y - p[1]) / (q[1] - p[1] || 1)));
  return [p[0] + (q[0] - p[0]) * t, p[2] + (q[2] - p[2]) * t];
}

/**
 * A river's shape, as path data, from its course: its banks `wider(t)` px
 * further out (t: 0 far off, 1 close by). Smooth lines through the course's
 * points, down one side and back up the other.
 */
function riverShape(course, wider) {
  const down = course.map(([x, y, half], i) => [x, y, half + wider(i / (course.length - 1))]);
  const up = [...down].reverse();
  /** Along a bank (side: -1 or 1), from each point to the next. */
  const bank = (pts, side) =>
    pts
      .slice(1)
      .map(([x1, y1, h1], i) => {
        const [x0, y0, h0] = pts[i];
        const ym = fx((y0 + y1) / 2);
        return `C${fx(x0 + side * h0)} ${ym} ${fx(x1 + side * h1)} ${ym} ${fx(x1 + side * h1)} ${fx(y1)}`;
      })
      .join('');
  const [x0, y0, h0] = down[0];
  const [x1, y1, h1] = up[0];
  return `M${fx(x0 - h0)} ${fx(y0)}${bank(down, -1)}L${fx(x1 + h1)} ${fx(y1)}${bank(up, 1)}Z`;
}
/** A river (needs the bn-river paint), with sand along its banks, light lines following its current, and a stream running into it (its path). */
function riverPicture(course, M, stream = '') {
  /** A line down the river, `off` of its half width from the middle. */
  const line = (off) =>
    course
      .map(([x1, y1, h1], i) => {
        if (!i) return `M${fx(x1 + off * h1)} ${fx(y1)}`;
        const [x0, y0, h0] = course[i - 1];
        const ym = fx((y0 + y1) / 2);
        return `C${fx(x0 + off * h0)} ${ym} ${fx(x1 + off * h1)} ${ym} ${fx(x1 + off * h1)} ${fx(y1)}`;
      })
      .join('');
  return (
    // the sand, wet at the water's edge, then the water
    `<path d="${riverShape(course, (t) => M * (0.003 + t * 0.024))}" style="fill:#d08a72;fill-opacity:.6"/>` +
    (stream &&
      `<path d="${stream}" style="fill:url(#bn-river);stroke:#b0687a;stroke-width:${fx(M * 0.006)}"/>`) +
    `<path d="${riverShape(course, (t) => M * (0.0015 + t * 0.009))}" style="fill:#8a4058;fill-opacity:.55"/>` +
    (stream && `<path d="${stream}" style="fill:url(#bn-river)"/>`) +
    `<path d="${riverShape(course, () => 0)}" style="fill:url(#bn-river)"/>` +
    [-0.45, 0.1, 0.5]
      .map(
        (off) =>
          `<path d="${line(off)}" style="fill:none;stroke:#fff;stroke-opacity:.2;stroke-width:${fx(Math.max(1, M * 0.004))};stroke-dasharray:${fx(M * 0.05)} ${fx(M * 0.07)}"/>`
      )
      .join('')
  );
}

/** A boulder lying at (x, y), about 3 * q across: k (0 to 2) says which of its three shapes it has. */
function boulder(x, y, q, k) {
  const [shape, top, side] = [
    [
      'M-15 0L-13 -8L-6 -13L4 -14L12 -9L15 0Z',
      'M-13 -8L-6 -13L4 -14L6 -9L-4 -6Z',
      'M4 -14L12 -9L15 0H7L6 -9Z',
    ],
    ['M-14 0L-12 -6L-3 -10L7 -8L14 0Z', 'M-12 -6L-3 -10L7 -8L2 -4.6Z', 'M7 -8L14 0H4L2 -4.6Z'],
    ['M-12 0L-13 -9L-4 -16L6 -14L13 -5L12 0Z', 'M-13 -9L-4 -16L6 -14L1 -8Z', 'M6 -14L13 -5L12 0H3L1 -8Z'],
  ][k];
  return put(
    `<ellipse cx="2" cy="0" rx="18" ry="3.4" style="fill:#2a0f30;fill-opacity:.55"/><path d="${shape}" style="fill:#7d2f4b"/><path d="${top}" style="fill:#c56a5c"/><path d="${side}" style="fill:#562040"/>`,
    x,
    y,
    q / 10
  );
}

/** A yucca in flower against the sky, standing on (0, 0), 100 tall. */
const YUCCA = (() => {
  let blades = '';
  for (let k = -5; k <= 5; k++) {
    const a = (k * 15 * Math.PI) / 180;
    const l = 42 - Math.abs(k) * 1.8;
    const [x, y] = [Math.sin(a) * l, -Math.cos(a) * l];
    // (each blade a long thin point)
    blades += `M${fx(-Math.cos(a) * 2.6)} ${fx(-Math.sin(a) * 2.6)}L${fx(x)} ${fx(y)}L${fx(Math.cos(a) * 2.6)} ${fx(Math.sin(a) * 2.6)}Z`;
  }
  let bells = '';
  for (let i = 0; i < 17; i++) {
    const t = i / 16;
    const out = (1 - t) * 11 + 1.6;
    const x = (i % 2 ? 1 : -1) * out * (i % 4 < 2 ? 1 : 0.45);
    bells += `<ellipse cx="${fx(x)}" cy="${fx(-52 - t * 46)}" rx="${fx(3.6 - t)}" ry="${fx(4.8 - t * 1.4)}" transform="rotate(${fx(x * -2.4)} ${fx(x)} ${fx(-52 - t * 46)})" style="fill:${['#f7e2cc', '#e9b9ac'][i % 3 ? 0 : 1]}"/>`;
  }
  return `<path d="M-1.3 0L-.7 -98H.7L1.3 0Z" style="fill:#2b1230"/>${bells}<path d="${blades}" style="fill:#2b1230"/>`;
})();

/** A twisted juniper against the sky, standing on (0, 0), 100 tall. */
const JUNIPER =
  '<path d="M-6 1C-3 -4 -4 -12 -6 -20C-8 -28 -3 -36 3 -42C6 -46 4 -54 -2 -64L4 -66C10 -56 13 -48 9 -40C6 -33 3 -27 5 -18C6 -10 6 -4 9 1ZM0 -36C-8 -44 -18 -46 -27 -45C-34 -46 -38 -52 -40 -58L-36 -60C-33 -54 -30 -51 -25 -50C-16 -50 -6 -48 4 -41Z" style="fill:#2b1230"/>' +
  `<path d="${[
    [-40, -64, 15, 8],
    [-29, -71, 14, 8],
    [-50, -58, 9, 5],
    [0, -74, 18, 10],
    [-12, -84, 15, 9],
    [13, -83, 14, 9],
    [3, -93, 12, 7],
    [19, -66, 11, 6],
  ]
    .map((e) => oval(...e))
    .join('')}" style="fill:#2b1230"/>`;

/** A bighorn ram standing on (0, 0), looking right, 48 tall: its body, and its head (which nods) about its neck at (15, -30). */
const RAM = {
  body:
    '<ellipse cy="0" rx="21" ry="2.2" style="fill:#2a0f30;fill-opacity:.5"/>' +
    '<path d="M-14 -13L-16.4 0H-12.6L-9.6 -12ZM8 -13L6.6 0H10.4L12.4 -12Z" style="fill:#6d3a3a"/>' +
    '<path d="M-19 -25C-18 -31 -9 -33 0 -32C6 -31.4 10 -33 13 -36L20 -29C18 -22 16 -16 11 -12.6C3 -10.6 -7 -10.6 -14 -12.6C-18 -15 -19.6 -20 -19 -25Z" style="fill:#a5654c"/>' +
    '<path d="M-19 -25C-18 -20 -14 -18 -11 -12C-15 -12 -19.8 -17 -19 -25Z" style="fill:#f3dcc4"/><path d="M-11 -12.4C-4 -14 5 -14 11 -12.6C3 -10.4 -7 -10.4 -11 -12.4Z" style="fill:#f3dcc4"/>' +
    '<path d="M-17.6 -16L-14.4 0H-10.6L-10 -15ZM5.6 -14.6L4 0H7.8L12.6 -14Z" style="fill:#8a4e41"/><path d="M-14.9 -2.4L-14.4 0H-10.6L-10.5 -2.4ZM4.3 -2.4L4 0H7.8L8.7 -2.4Z" style="fill:#2b1230"/>' +
    '<path d="M-18.6 -26L-21.4 -23.4L-18.8 -22Z" style="fill:#6d3a3a"/><path d="M-17 -28.6C-11 -32 -2 -32.4 6 -31.4C9.6 -31.6 11.6 -34 13 -36" style="fill:none;stroke:#ffc68a;stroke-width:1.2;stroke-linecap:round"/>',
  head:
    '<path d="M12 -32C12 -39 16 -44 21 -45C25 -45 29.4 -40.6 32.4 -36C33 -33.6 31 -32.4 28.6 -33C25 -34 22 -32 19 -28.4Z" style="fill:#a5654c"/><path d="M29.4 -40.2L32.4 -36C33 -33.6 31 -32.4 28.6 -33C27.4 -33.6 27.6 -37 29.4 -40.2Z" style="fill:#f3dcc4"/><path d="M25 -40.6h.01" style="stroke:#1c0c1f;stroke-width:1.9;stroke-linecap:round"/>' +
    // the great curled horn
    '<path d="M23 -44.6C19 -50.6 10 -50 7.4 -43C5.4 -36 10.6 -30 17 -31.6C21.6 -33 22.4 -38.4 18.8 -40C16.4 -40.8 14.4 -39 15 -37C16.4 -38 18.4 -37 17.6 -35.4C15.6 -33.6 11.8 -35.8 12.2 -40C13 -45 18.6 -46.4 21.6 -42.8Z" style="fill:#e8c79c"/>' +
    '<path d="M18.6 -47.6L18.4 -44.4M14 -47.6L15.2 -44.8M10 -45.2L12.8 -43.2M7.6 -41L12 -40.2M8 -36.4L12.6 -37.4M11 -32.8L14 -35.2" style="stroke:#a87c54;stroke-width:.9;stroke-linecap:round"/>',
};

/** A streak of evening cloud, w long: dusk above, the sun's colour underneath. */
const cloudStreak = (x, y, w, h) =>
  `<ellipse cx="${fx(x)}" cy="${fx(y)}" rx="${fx(w / 2)}" ry="${fx(h)}" style="fill:#6c2f72;fill-opacity:.6"/>` +
  `<ellipse cx="${fx(x + w * 0.04)}" cy="${fx(y + h * 0.55)}" rx="${fx(w * 0.42)}" ry="${fx(h * 0.45)}" style="fill:#ff9d6c;fill-opacity:.8"/>`;

/**
 * Canyon: looking down a red-rock canyon as the sun sets at its far end:
 * walls stepping away into the haze, buttes on the plain beyond, a river
 * catching the sky, a waterfall coming down from ledge to ledge, hawks turning on
 * the last warm air.
 */
function canyon(r) {
  const { W, H, M } = view();
  const hz = H * 0.46; // the horizon
  const sun = [W * 0.51, hz - M * 0.018];
  layout.canyon = { sun, river: [], edges: [] };
  let sky =
    '<defs>' +
    `<radialGradient id="bn-set" cx="${fx(sun[0])}" cy="${fx(sun[1])}" r="${fx(Math.max(W, H) * 0.6)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff0b8" stop-opacity=".95"/><stop offset=".16" stop-color="#ffc56e" stop-opacity=".6"/><stop offset=".5" stop-color="#ff8a5a" stop-opacity=".2"/><stop offset="1" stop-color="#ff8a5a" stop-opacity="0"/></radialGradient>` +
    '<linearGradient id="bn-deep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a1640" stop-opacity="0"/><stop offset=".35" stop-color="#3a1640" stop-opacity=".12"/><stop offset="1" stop-color="#2c1038" stop-opacity=".8"/></linearGradient>' +
    `<linearGradient id="bn-floor2" x1="0" y1="${fx(hz)}" x2="0" y2="${fx(H)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#c95a5c"/><stop offset=".25" stop-color="#8a3352"/><stop offset="1" stop-color="#351536"/></linearGradient>` +
    `<linearGradient id="bn-river" x1="0" y1="${fx(hz)}" x2="0" y2="${fx(H)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffe1a6"/><stop offset=".22" stop-color="#ff9f73"/><stop offset=".5" stop-color="#5fb7b0"/><stop offset="1" stop-color="#1c7484"/></linearGradient>` +
    '</defs>';
  // the first stars, high up
  for (let i = 0; i < Math.round(26 + (W / M) * 12); i++) {
    sky += `<circle cx="${fx(r() * W)}" cy="${fx(r() * hz * 0.5)}" r="${fx(between(r, 0.4, 1.1))}" style="fill:#fff;fill-opacity:${fx(between(r, 0.2, 0.7))}"/>`;
  }
  // the sun going down, rays fanning out from it, streaks of cloud
  sky += `<rect width="${fx(W)}" height="${fx(H)}" style="fill:url(#bn-set)"/>`;
  let rays = '';
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI * between(r, 0.08, 0.92);
    const spread = between(r, 0.03, 0.07);
    const far = Math.max(W, H) * 1.2;
    rays += `<path d="M${fx(sun[0])} ${fx(sun[1])}L${fx(sun[0] + Math.cos(a) * far)} ${fx(sun[1] + Math.sin(a) * far)}L${fx(sun[0] + Math.cos(a + spread) * far)} ${fx(sun[1] + Math.sin(a + spread) * far)}Z"/>`;
  }
  sky += `<circle cx="${fx(sun[0])}" cy="${fx(sun[1])}" r="${fx(M * 0.088)}" style="fill:#fff6d0"/>`;
  for (let i = 0; i < 9; i++) {
    const w = M * between(r, 0.2, 0.55);
    sky += cloudStreak(r() * W, hz * between(r, 0.18, 0.82), w, w * between(r, 0.03, 0.05));
  }
  // the plain beyond the canyon's mouth: buttes one behind another, and an arch
  {
    const n = Math.round(5 + (W / M) * 3);
    for (let i = 0; i < n; i++) {
      const x = W * (0.3 + 0.4 * ((i + between(r, 0.1, 0.9)) / n));
      const w = M * between(r, 0.05, 0.11);
      sky += butte(x, hz + 2, w, w * between(r, 0.5, 1.1), '#c85f78', '#ee8e6e', x < sun[0] ? 1 : -1);
    }
    for (const [xf, wf, hf] of [
      [0.36, 0.13, 0.11],
      [0.445, 0.05, 0.13],
      [0.6, 0.15, 0.13],
      [0.67, 0.045, 0.1],
    ]) {
      sky += butte(xf * W, hz + 3, wf * M, hf * M, '#9e3d5e', '#e2714f', xf * W < sun[0] ? 1 : -1);
    }
    // (the arch: a wall of rock with the sky showing through it)
    const ax = W * 0.405;
    const aw = M * 0.075;
    const ah = M * 0.07;
    sky += `<path fill-rule="evenodd" d="M${fx(ax - aw * 0.7)} ${fx(hz + 3)}L${fx(ax - aw * 0.5)} ${fx(hz - ah * 0.8)}L${fx(ax - aw * 0.3)} ${fx(hz - ah)}H${fx(ax + aw * 0.4)}L${fx(ax + aw * 0.55)} ${fx(hz - ah * 0.7)}L${fx(ax + aw * 0.7)} ${fx(hz + 3)}ZM${fx(ax - aw * 0.25)} ${fx(hz + 3)}V${fx(hz - ah * 0.35)}A${fx(aw * 0.25)} ${fx(ah * 0.35)} 0 0 1 ${fx(ax + aw * 0.25)} ${fx(hz - ah * 0.35)}V${fx(hz + 3)}Z" style="fill:#9e3d5e"/>`;
  }
  // The walls, far to near: [left or right, rim, foot (each: distance from
  // that edge as a part of the width, y as a part of the height), steps, depth]
  const walls = [
    [1, [0.33, 0.405], [0.44, 0.6], 2, 1],
    [-1, [0.35, 0.375], [0.45, 0.585], 2, 1],
    [1, [0.2, 0.33], [0.38, 0.8], 3, 0.5],
    [-1, [0.22, 0.385], [0.36, 0.765], 3, 0.5],
    [1, [0.09, 0.2], [0.3, 1.03], 4, 0],
    [-1, [0.075, 0.295], [0.27, 1.03], 4, 0],
  ].map(([dir, rim, foot, steps, depth], i) =>
    canyonWall(
      r,
      i,
      W,
      H,
      M,
      dir,
      [rim[0] * W, rim[1] * H],
      [foot[0] * W, foot[1] * H],
      steps,
      depth,
      i === 4 ? 1 : 0
    )
  );
  layout.canyon.edges = walls.map((wall) => wall.prof);
  const perch = walls[4].prof.slice(1, 3); // the ledge the ram stands on
  // the river winding down the floor towards us: [x, y, half its width], far to near
  const course = [
    [0.522, hz, 0.0008],
    [0.515, hz + (H - hz) * 0.05, 0.005],
    [0.47, hz + (H - hz) * 0.2, 0.022],
    [0.55, hz + (H - hz) * 0.42, 0.05],
    [0.45, hz + (H - hz) * 0.7, 0.1],
    [0.52, H * 1.04, 0.17],
  ].map(([xf, y, half]) => [xf * W, y, half * M]);
  layout.canyon.river = course;
  // Water coming over the rim of the middle wall on the right, and down it from ledge to ledge: where
  // each fall is, from the top one down, the water on the way to it, and the stream that runs from the
  // pool under the last to the river.
  const cliffs = walls[3].prof;
  const cascade = [0, 2, 4].map((i, k) => {
    // (one fall: over the edge of the cliff that begins at point i of the wall)
    const [lip, base] = [cliffs[i], cliffs[i + 1]];
    const w = M * [0.024, 0.031, 0.04][k];
    // (from the foot of the fall above, or along the rim)
    const from = i ? [cliffs[i - 1][0] + M * 0.02, cliffs[i - 1][1]] : [W + 8, lip[1] - M * 0.012];
    return {
      ...{ w, from, lip, x: lip[0] + w * 0.3, top: lip[1] - M * 0.007 },
      foot: base[1] + M * (k < 2 ? 0.002 : 0.012),
    };
  });
  const falls = cascade[2];
  const mouth = falls.foot + M * 0.055;
  const [mx] = riverAt(course, mouth);
  const stream = `M${fx(falls.x - M * 0.014)} ${fx(falls.foot)}C${fx(falls.x - M * 0.02)} ${fx(mouth - M * 0.014)} ${fx(mx + M * 0.1)} ${fx(mouth - M * 0.018)} ${fx(mx)} ${fx(mouth - M * 0.012)}V${fx(mouth + M * 0.016)}C${fx(mx + M * 0.12)} ${fx(mouth + M * 0.006)} ${fx(falls.x + M * 0.01)} ${fx(mouth + M * 0.014)} ${fx(falls.x + M * 0.022)} ${fx(falls.foot)}Z`;
  // boulders along the floor, the furthest first
  const boulders = [];
  for (let i = 0; i < 30; i++) {
    const t = between(r, 0.1, 1);
    const y = hz + (H - hz) * t;
    const x = W * between(r, 0.2, 0.8);
    const q = M * (0.005 + t * 0.015) * between(r, 0.6, 1.25);
    // (they keep to the banks, and out of the stream)
    const [mid, half] = riverAt(course, y);
    if (Math.abs(x - mid) < half * 1.25 + M * 0.035 + q * 1.6) continue;
    if (x > mid && x < falls.x + M * 0.07 && Math.abs(y - mouth + M * 0.02) < M * 0.05) continue;
    boulders.push([x, y, q, i % 3]);
  }
  boulders.sort((p, q) => p[1] - q[1]);
  const land =
    `<rect y="${fx(hz)}" width="${fx(W)}" height="${fx(H - hz)}" style="fill:url(#bn-floor2)"/>` +
    riverPicture(course, M, stream) +
    boulders.map((spot) => boulder(...spot)).join('') +
    walls
      .map((wall, i) => {
        // (one wall)
        if (i !== 3) return wall.svg;
        // (the water on the rim and the ledges goes on this one, behind the nearer walls)
        const wet = cascade
          .map(
            ({ from, lip }) =>
              `M${fx(from[0])} ${fx(from[1] - M * 0.003)}L${fx(lip[0])} ${fx(lip[1] - M * 0.003)}`
          )
          .join('');
        return `${wall.svg}<path d="${wet}" style="fill:none;stroke:#58a9ad;stroke-width:${fx(M * 0.009)};stroke-linecap:round"/><path d="${wet}" style="fill:none;stroke:#cfeeea;stroke-opacity:.8;stroke-width:${fx(M * 0.003)};stroke-linecap:round"/>`;
      })
      .join('') +
    // on the near rims, dark against the sky: a twisted juniper and a yucca in flower
    put(JUNIPER, W * 0.968, H * 0.295 - M * 0.009, M * 0.00125) +
    put(YUCCA, W * 0.045, H * 0.2 - M * 0.006, M * 0.00135) +
    // the pool the falls land in
    `<ellipse cx="${fx(falls.x)}" cy="${fx(falls.foot + M * 0.004)}" rx="${fx(M * 0.058)}" ry="${fx(M * 0.014)}" style="fill:url(#bn-river)"/><ellipse cx="${fx(falls.x)}" cy="${fx(falls.foot + M * 0.002)}" rx="${fx(M * 0.036)}" ry="${fx(M * 0.007)}" style="fill:#d6f0ec;fill-opacity:.7"/>`;
  let h =
    el('bg-glow', {
      background: `linear-gradient(#24163f, #4b2466 ${fx((hz / H) * 28)}%, #a03870 ${fx((hz / H) * 62)}%, #ef6f43 ${fx((hz / H) * 88)}%, #ffc873 ${fx((hz / H) * 100)}%, #6b2a4c)`,
    }) +
    screen(sky) +
    screen(`<g style="fill:#ffe9b0;fill-opacity:.09">${rays}</g>`, 'bg-full bn-shafts');
  // the sun's glow, breathing
  h += el('bn-sunglow', {
    left: `${fx(sun[0])}px`,
    top: `${fx(sun[1])}px`,
    width: `${fx(M * 0.5)}px`,
    height: `${fx(M * 0.5)}px`,
  });
  // clouds sliding across the evening
  for (let i = 0; i < 3; i++) {
    const cw = between(r, 30, 52);
    h += el(
      'bg-shape bg-float',
      {
        left: `${fx(between(r, -5, 75))}%`,
        top: `${fx(between(r, 5, (hz / H) * 70))}%`,
        width: `${fx(cw)}vmin`,
        height: `${fx(cw * 0.14)}vmin`,
        '--dx': `${fx(between(r, 10, 20) * (i % 2 ? -1 : 1))}vmin`,
        '--dy': '0vmin',
        '--d': `${fx(between(r, 40, 70))}s`,
        '--delay': `${fx(-r() * 60)}s`,
      },
      `<svg viewBox="0 0 100 14" preserveAspectRatio="none">${cloudStreak(50, 6, 96, 4.2)}</svg>`
    );
  }
  h += '<div class="bg-full bn-beyond"></div>'; // (the win's blaze goes here, behind the walls)
  h += stays(screen(land));
  // the falls: the water itself (streaks sliding down inside a narrow window) and the mist where it lands
  {
    let streaks = '';
    for (let i = 0; i < 30; i++)
      streaks += `<rect x="${fx(between(r, 0, 37))}" y="${fx(i * 6.6)}" width="${fx(between(r, 1.2, 3.4))}" height="${fx(between(r, 12, 34))}" rx="1"/>`;
    const water = `<g style="fill:#fff;fill-opacity:.75">${streaks}${streaks.replace(/y="([\d.]+)"/g, (m, v) => `y="${fx(+v - 200)}"`)}</g>`;
    cascade.forEach(({ x, w, top, foot }, i) => {
      // (one fall, and a little mist where it lands on a ledge)
      h += el(
        'bn-falls',
        {
          left: `${fx(x - w / 2)}px`,
          top: `${fx(top)}px`,
          width: `${fx(w)}px`,
          height: `${fx(foot - top)}px`,
        },
        `<svg viewBox="0 0 40 200" preserveAspectRatio="none" style="--d:${fx(Math.min(1.8, Math.max(0.9, (foot - top) / (M * 0.17))))}s">${water}</svg>`
      );
      if (i > 1) return;
      const s = w * 2.6;
      h += el('bn-halo', {
        left: `${fx(x - s * 0.55)}px`,
        top: `${fx(foot - s * 0.5)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s * 0.66)}px`,
        background:
          'radial-gradient(closest-side, rgba(255, 255, 255, .7), rgba(255, 224, 208, .22) 55%, transparent)',
        '--d': '2.1s',
        '--delay': `${-i}s`,
      });
    });
    const { x, foot } = falls;
    for (let i = 0; i < 3; i++) {
      const s = M * [0.13, 0.08, 0.07][i];
      h += el('bn-halo', {
        left: `${fx(x + M * [0, -0.034, 0.036][i] - s / 2)}px`,
        top: `${fx(foot - s * [0.42, 0.5, 0.46][i])}px`,
        width: `${fx(s)}px`,
        height: `${fx(s * 0.72)}px`,
        background:
          'radial-gradient(closest-side, rgba(255, 255, 255, .62), rgba(255, 224, 208, .24) 55%, transparent)',
        '--d': `${[2.4, 1.7, 2][i]}s`,
        '--delay': `${-i * 0.7}s`,
      });
    }
  }
  // the ram on its ledge, its head up and down now and then
  {
    const k = M * 0.0021;
    const [[x0, y0], [x1, y1]] = perch;
    const x = x0 + Math.max(M * 0.03, (x1 - x0) * 0.42);
    const y = y0 + (y1 - y0) * 0.5;
    /** A piece of it, in its own box of 60 x 56 units about where it stands. */
    const piece = (cls, inner) => sprite(cls, x - 24 * k, y - 52 * k, 60 * k, 56 * k, '-24 -52 60 56', inner);
    h += piece('bg-shape', RAM.body) + piece('bn-graze', RAM.head);
  }
  // light dancing on the river
  for (let i = 0; i < 12; i++) {
    const river = layout.canyon.river;
    const k = 1 + Math.floor(r() * (river.length - 1));
    const t = r();
    const x = river[k - 1][0] + (river[k][0] - river[k - 1][0]) * t;
    const y = river[k - 1][1] + (river[k][1] - river[k - 1][1]) * t;
    const half = river[k - 1][2] + (river[k][2] - river[k - 1][2]) * t;
    if (y > H) continue;
    // (never wider than the river is there)
    const s = Math.min(between(r, 0.7, 1.5), (half / M) * 50);
    h += el('bg-shape bg-twinkle', {
      left: `${fx(x + between(r, -0.7, 0.7) * half - s * M * 0.012)}px`,
      top: `${fx(y)}px`,
      width: `${fx(s * 2.4)}vmin`,
      height: `${fx(s * 0.5)}vmin`,
      'border-radius': '50%',
      background: '#fff3d0',
      '--d': `${fx(between(r, 1.8, 3.6))}s`,
      '--delay': `${fx(-r() * 4)}s`,
    });
  }
  // a few stars coming out, twinkling
  for (let i = 0; i < 7; i++) {
    const s = between(r, 0.5, 0.9);
    h += el('bg-shape bg-twinkle', {
      left: `${fx(between(r, 3, 97))}%`,
      top: `${fx(between(r, 2, (hz / H) * 38))}%`,
      width: `${fx(s)}vmin`,
      height: `${fx(s)}vmin`,
      'border-radius': '50%',
      background: '#fff',
      '--d': `${fx(between(r, 2.4, 5))}s`,
      '--delay': `${fx(-r() * 5)}s`,
    });
  }
  // hawks wheeling over the canyon: across and back while rising and
  // falling, the two out of step, which takes them round in a ring
  for (let i = 0; i < 2; i++) {
    const s = M * (0.085 - i * 0.025);
    const d = between(r, 9, 13);
    h += el(
      'bn-wheel',
      {
        left: `${fx(W * (0.3 + i * 0.32) - s / 2)}px`,
        top: `${fx(H * (0.17 + i * 0.09))}px`,
        width: `${fx(s)}px`,
        height: `${fx(s * 0.4)}px`,
        '--dx': `${fx(M * (0.16 - i * 0.05))}px`,
        '--d': `${fx(d)}s`,
        '--delay': `${fx(-r() * d)}s`,
      },
      `<div class="bn-wheel2" style="--dy:${fx(M * (0.05 - i * 0.015))}px;--d:${fx(d)}s;--delay:${fx(-r() * d - d / 2)}s">${HAWK}</div>`
    );
  }
  return h;
}

/**
 * Win: the last of the sun blazes up at the canyon's end and its light runs
 * down the walls towards us, the river glitters, and a flock rises off the rims
 * (the hawks wheel faster, the falls run harder).
 */
function canyonWin(r, W, H) {
  const M = Math.min(W, H);
  const { sun, river, edges } = layout.canyon;
  // the blaze, behind the walls: a glow, and rays that open out
  let rays = '';
  for (let i = 0; i < 15; i++) {
    const a = -Math.PI * ((i + between(r, 0.2, 0.8)) / 15);
    const half = between(r, 0.02, 0.05);
    rays += `M0 0L${fx(Math.cos(a - half) * 100)} ${fx(Math.sin(a - half) * 100)}L${fx(Math.cos(a + half) * 100)} ${fx(Math.sin(a + half) * 100)}Z`;
  }
  const blaze = sunburst(
    sun,
    Math.max(W, H) * 0.75,
    'radial-gradient(closest-side, #fff8dc 5%, rgba(255, 226, 150, 0.85) 12%, rgba(255, 170, 90, 0.4) 34%, rgba(255, 140, 90, 0.12) 70%, transparent)',
    rays,
    [
      [0, '#fff0bd', 0.75],
      [0.55, '#ffd58a', 0.24],
      [1, '#ffd58a', 0],
    ]
  );
  // the light on the walls' edges, the furthest first
  let h = '';
  edges.forEach((prof, i) => {
    const near = Math.floor(i / 2); // (0 the furthest walls, 2 the nearest)
    const w = M * [0.006, 0.009, 0.013][near];
    const d = `M${prof.map(([x, y]) => `${fx(x)} ${fx(y)}`).join('L')}`;
    const [xs, ys] = [0, 1].map((k) => prof.map((p) => p[k]));
    const [x, y] = [Math.min(...xs) - w * 2, Math.min(...ys) - w * 2];
    const box = [x, y, Math.max(...xs) - x + w * 2, Math.min(H, Math.max(...ys)) - y + w * 2].map(fx);
    /** The line again, this wide. */
    const line = (color, o, wide) =>
      `<path d="${d}" style="fill:none;stroke:${color};stroke-opacity:${o};stroke-width:${fx(wide)};stroke-linejoin:round;stroke-linecap:round"/>`;
    for (const [start, o] of [
      [0, 1],
      [1.7, 0.8],
    ])
      h += sprite('bg-lit', ...box, box.join(' '), line('#ffb35c', 0.4, w * 2.6) + line('#fff3c4', 1, w), {
        '--t': `${fx(start + near * 0.45 + 0.25)}s`,
        '--o': o,
        '--dur': '1.1s',
      });
  });
  for (let i = 0; i < 34 && river.length > 1; i++) {
    const k = 1 + Math.floor(r() * (river.length - 1));
    const t = r();
    const x = river[k - 1][0] + (river[k][0] - river[k - 1][0]) * t;
    const y = Math.min(H * 0.99, river[k - 1][1] + (river[k][1] - river[k - 1][1]) * t);
    const half = river[k - 1][2] + (river[k][2] - river[k - 1][2]) * t;
    const s = M * between(r, 0.012, 0.03);
    h += el('bn-glint', {
      left: `${fx(x + between(r, -0.8, 0.8) * half - s / 2)}px`,
      top: `${fx(y - s / 2)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--t': `${fx(0.3 + r() * 2.7)}s`,
    });
  }
  for (let i = 0; i < 22; i++) {
    const s = between(r, 3, 6);
    h += el(
      'bx-gust',
      {
        top: `${fx(between(r, 12, 60))}%`,
        width: `${fx(s)}vmin`,
        height: `${fx(s * 0.4)}vmin`,
        '--dy': `${fx(between(r, -34, -4))}vh`,
        '--t': `${fx(r() * 1.8)}s`,
        '--d': `${fx(between(r, 1.7, 2.7))}s`,
      },
      `<div class="bn-flapwing" style="--sd:${fx(between(r, 0.14, 0.22))}s">${SWIFT}</div>`
    );
  }
  return [blaze, h];
}

// ======================================================================
// Constellations
// ======================================================================

// The figures. Each: `h`, its stars' height for a width of 1; its stars as
// [x, y, brightness 1-3] (y down); the lines between them as pairs of star
// numbers, in the order they're drawn; and `art`, what people saw in it, as
// the old charts engraved it: lines in hundredths of that width, inside `box`
// ([left, top, right, bottom], in the same).
const FIGURES = {
  // Orion
  hunter: {
    h: 1.25,
    box: [-8, -32, 112, 122],
    art: 'M40.500 5A7.500 8.500 0 1 1 55.500 5A7.500 8.500 0 1 1 40.500 5M40.700 2.500Q48 5.500 55.300 2.500M42 10Q48 18 54 10M45 13L44 17C36 18 29 18 24 21M51.500 13L53 16.500C60 17.500 66 19 71 22M29 28C33 38 35 48 36.500 57M67 30C65 38 62 46 61 51M36.500 57.500L61 50.500L62 57L37.500 64ZM37.500 64C35 72 32 79 30 85C42 90 60 87 73 78C69 71 65 64 62 57M43 64L41 87M50 62L52 88M56 60L64 83M34 87C32 94 28 99 28 106C27 114 26 118 24 122H35C35 116 35 110 36 105C38 98 41 94 43 88M60 86C64 92 71 95 74 101C77 108 78 112 79 117L90 114C87 107 84 102 81 96C77 89 73 84 70 80M24 21C18 15 13 8 9 0M31 18C25 11 20 4 16-3M10 2C3-6-2-15-6-25C-5-32 5-33 8-27C10-16 13-9 17-3M71 22C78 23 86 26 93 31M68 31C76 32 83 34 91 37M93 31Q97 34 91 37M97 3C114 16 113 48 95 64M97 3L92.500 34L95 64M50 60L46 80M45.500 65L53 67',
    stars: [
      [0.26, 0.2, 3],
      [0.7, 0.22, 2],
      [0.48, 0.06, 1],
      [0.4, 0.6, 2],
      [0.49, 0.57, 2],
      [0.58, 0.54, 2],
      [0.3, 1.05, 2],
      [0.78, 1, 3],
    ],
    lines: [
      [2, 0],
      [2, 1],
      [0, 1],
      [0, 3],
      [1, 5],
      [3, 4],
      [4, 5],
      [3, 6],
      [5, 7],
      [6, 7],
    ],
  },
  // the Plough, in the Great Bear's back and tail
  bear: {
    h: 0.56,
    box: [0, -6, 169, 92],
    art: 'M55 25C58 12 74 7 92 9C108 10 119 4 129 3C130-5 140-6 142 0C149 2 154 8 157 13C163 15 168 18 167 23C166 28 160 30 154 29C150 32 146 34 144 37C140 44 138 50 138 58C138 70 140 78 145 86H130C126 78 122 70 119 62C106 67 94 67 84 64C84 74 84 80 88 88H72C68 78 64 70 58 62C50 50 50 36 55 25C46 19 38 14 30 8C22 4 12 8 2 17C1 23 4 27 8 25C18 20 28 20 38 24C45 27 49 30 51.500 35M119 62C119 72 117 80 115 88H102C105 80 106 73 106 65.500M58 62C54 72 49 80 45 88H32C39 78 45 68 52.500 54M145 12a1.400 1.400 0 1 1 2.800 0a1.400 1.400 0 1 1-2.800 0M161 15Q163 18 167 19M154 29Q157 25 161 25M133 3Q136-2 139 2M122 14C118 24 119 34 124 42M67 22C60 32 61 42 67 50M76 14L72 19M88 14L84 19M100 14L96 19M112 12L108 17M76 86v3M80 86.500v3M134 84v3M138 84v3M106 86v3M110 86v3M36 86v3M40 86v3',
    stars: [
      [0.02, 0.2, 2],
      [0.22, 0.1, 2],
      [0.38, 0.17, 2],
      [0.55, 0.25, 1],
      [0.6, 0.5, 2],
      [0.9, 0.52, 2],
      [0.96, 0.22, 3],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 3],
    ],
  },
  // Cassiopeia, whose W makes a crown
  crown: {
    h: 0.62,
    box: [-4, -4, 104, 96],
    art: 'M2 12L12 86Q50 100 89 86L98 8M2 12L25 52L48 20L72 58L98 8M10 71Q50 85 91 71M-2.5 7a4.5 4.5 0 1 1 9.0 0a4.5 4.5 0 1 1 -9.0 0M43.5 14.5a4.5 4.5 0 1 1 9.0 0a4.5 4.5 0 1 1 -9.0 0M93.5 2.5a4.5 4.5 0 1 1 9.0 0a4.5 4.5 0 1 1 -9.0 0M50 80.500L56 85.500L50 91L44 85.500ZM28 78L33 82.500L28 88L23 82.500ZM73 78L78 82.500L73 88L68 82.500ZM11 40L25 63L48 32L72 69L89 41M12.500 64Q25 71 38 73M62 73Q76 72 89.500 64',
    stars: [
      [0.02, 0.12, 2],
      [0.25, 0.52, 2],
      [0.48, 0.2, 3],
      [0.72, 0.58, 2],
      [0.98, 0.08, 2],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
    ],
  },
  // Cygnus
  swan: {
    h: 1.1,
    box: [-16, -8, 112, 120],
    art: 'M61 12C68 22 66 38 57 50C52 58 49 66 47 76C45 87 42 93 38 99C38 106 33 110 28 109L18 118C20 112 21 107 24 103C28 97 34 94 37 86C41 74 42 64 41 54C40 40 47 22 61 12M61 12L53 1L60 5L65-6L69 5L78 1L66 20M28 109Q28 105 24 103M31 101.500a1.200 1.200 0 1 1 2.400 0a1.200 1.200 0 1 1-2.400 0M43 50C32 50 20 46 8 36C0 30-8 28-14 26C-8 21-2 21 3 23C2 17 8 14 14 17C14 12 20 10 25 13C27 9 33 9 36 13C40 11 45 13 49 20M2 29C14 31 30 32 44 40M56 53C66 55 78 62 88 72C94 78 102 82 110 82C105 77 103 73 103 69C109 67 109 61 103 58C104 52 100 49 95 50C95 44 89 41 84 43C82 37 76 35 71 38C70 33 67 30 65 30M103 77C94 66 80 54 63 46',
    stars: [
      [0.62, 0.04, 3],
      [0.52, 0.36, 2],
      [0.42, 0.7, 1],
      [0.3, 1.06, 2],
      [0.14, 0.3, 2],
      [0.33, 0.33, 1],
      [0.72, 0.44, 1],
      [0.92, 0.56, 2],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [4, 5],
      [5, 1],
      [1, 6],
      [6, 7],
    ],
  },
  // Leo
  lion: {
    h: 0.78,
    box: [-18, -8, 118, 94],
    art: 'M94 0L87-7L82-1L73-5L71 4L61 2L62 12L52 13L57 22L49 27L57 33L53 41L63 42L63 51L72 46L77 54L82 45L90 48L90 39M94 0C98-5 104-2 102 3C106 8 108 11 114 15C117 19 115 24 109 24C108 29 104 31 99 31C96 35 93 38 90 39M94 0C92 4 93 8 97 9M100 13a1.300 1.300 0 1 1 2.600 0a1.300 1.300 0 1 1-2.600 0M114 15C112 18 110 18 109 16M109 24Q104 25 101 21M52 28C44 29 37 28 30 30C21 33 17 39 17 47C17 57 20 63 18 72C17 80 13 85 10 92H24C26 86 31 78 35 72C37 68 38 65 37 62C46 66 56 68 64 66C66 74 68 82 65 92H79C80 84 81 78 83 70C87 63 90 55 90 47M18 42C10 37 4 42 4 50C4 57-2 60-6 56C-10 60-17 57-15 51C-13 47-8 48-6 51C-3 50-2 47-1 44C2 37 8 33 14 34M35 72C40 78 38 86 38 92H49C48 84 48 74 47 65.500M85 66C92 66 98 70 104 75L112 76C116 79 113 85 107 84L97 83C92 78 88 75 83 74M36 38C31 44 31 52 36 58',
    stars: [
      [0.8, 0.72, 3],
      [0.76, 0.5, 1],
      [0.66, 0.36, 2],
      [0.7, 0.2, 1],
      [0.84, 0.08, 1],
      [0.95, 0.17, 2],
      [0.3, 0.34, 2],
      [0.05, 0.5, 2],
      [0.3, 0.58, 1],
    ],
    lines: [
      [5, 4],
      [4, 3],
      [3, 2],
      [2, 1],
      [1, 0],
      [2, 6],
      [6, 7],
      [7, 8],
      [8, 0],
      [8, 6],
    ],
  },
  // Scorpius
  scorpion: {
    h: 1,
    box: [2, -22, 116, 100],
    art: 'M80 13C87 19 85 30 77 37C69 44 63 52 55 60C49 65 40 61 40 53C41 45 48 38 54 31C62 21 70 11 80 13ZM74 13C80 20 82 26 81 32M65 18.500C71 24 75 31 74.500 39.500M57 27.500C63 32 67 39 66 48M49 36.500C55 40 59 47 58.500 57M37 66A6.500 6.500 0 1 1 50 66A6.500 6.500 0 1 1 37 66M36 77A6 6 0 1 1 48 77A6 6 0 1 1 36 77M32 87A6 6 0 1 1 44 87A6 6 0 1 1 32 87M22 93A5.500 5.500 0 1 1 33 93A5.500 5.500 0 1 1 22 93M11 91A5.500 5.500 0 1 1 22 91A5.500 5.500 0 1 1 11 91M4 82A5 5 0 1 1 14 82A5 5 0 1 1 4 82M4 72A4.500 4.500 0 1 1 13 72A4.500 4.500 0 1 1 4 72M6 68C5 58 14 53 25 59C19 59 16 63 14 68M81 13C82 4 88-1 95-4M86 22C87 14 91 6 98 1M95-4C91-12 97-21 107-21C102-17 101-13 104-10C108-13 112-13 115-10C111-1 103 3 98 1M85 29C92 30 97 36 99 43M79 36C86 38 92 42 95 48M99 43C108 41 115 48 115 57C111 52 107 52 105 54C107 58 107 62 104 65C96 62 93 54 95 48M68 17C62 10 56 7 49 9L45 14M59 25C52 19 45 18 38 21L35 27M50 36C44 32 36 33 30 38L29 45M79 37C85 45 87 53 84 61L79 65M70 45C77 53 78 61 74 69L68 72M61 55C67 62 67 71 62 78L56 80',
    stars: [
      [0.84, 0.06, 2],
      [0.87, 0.18, 2],
      [0.85, 0.32, 1],
      [0.7, 0.24, 1],
      [0.62, 0.3, 3],
      [0.55, 0.4, 1],
      [0.46, 0.56, 2],
      [0.42, 0.7, 1],
      [0.4, 0.83, 1],
      [0.3, 0.92, 2],
      [0.16, 0.9, 1],
      [0.07, 0.78, 2],
      [0.1, 0.66, 1],
      [0.19, 0.6, 2],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [1, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 8],
      [8, 9],
      [9, 10],
      [10, 11],
      [11, 12],
      [12, 13],
    ],
  },
  // Lyra
  lyre: {
    h: 1,
    box: [12, 2, 108, 110],
    art: 'M40 84C40 100 52 109 62 107C74 107 82 99 79 87C70 95 50 93 40 84ZM40 84C30 70 34 52 30 38C28 26 18 20 13 9C22 5 32 14 36 26M36 32C39 46 38 62 47 77M79 87C90 75 84 57 88 45C90 33 100 28 107 20C98 14 88 20 83 34M82 40C79 52 82 66 74 81M26 25L95 37.500L94 42.500L25 30ZM44 33.500L48 89M50 34.500L54 91.500M56 35.500L60 93M62 36.500L66 93M68 38L72 91.500M20 12h.1M100 21h.1M52 100Q60 103 68 100',
    stars: [
      [0.3, 0.08, 3],
      [0.56, 0.14, 1],
      [0.44, 0.34, 1],
      [0.68, 0.4, 1],
      [0.72, 0.9, 2],
      [0.46, 0.84, 2],
    ],
    lines: [
      [0, 1],
      [0, 2],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 2],
    ],
  },
  // the Southern Cross, as the sticks of a kite
  kite: {
    h: 1.2,
    box: [4, 0, 92, 166],
    art: 'M52 4L88 40L46 114L8 46ZM51.500 12L80 41L46.500 100L17 47ZM30 25L48.500 60L70 22M27 80L48.500 60L68 76M46 114C38 124 54 130 46 140C40 148 52 154 46 164M46 127L34 121V133L46 127L58 121V133ZM46.500 148L36 142V154L46.500 148L57 142V154Z',
    stars: [
      [0.52, 0.04, 2],
      [0.46, 1.14, 3],
      [0.08, 0.46, 3],
      [0.88, 0.4, 2],
      [0.64, 0.68, 1],
    ],
    lines: [
      [0, 1],
      [2, 3],
    ],
  },
  // Gemini
  twins: {
    h: 1,
    box: [-8, -10, 94, 102],
    art: 'M6 25C-2 31-6 39-4 46C-3 52 3 57 9 60M9 36C5 40 4 43 6 47C8 51 12 54 14 57M9 60Q14 62 14 57M57 11C65 12 72 18 74 27C76 37 72 46 66 51M56 22C61 23 65 27 66 32C67 38 64 43 61 46M66 51Q61 52 61 46M31 18C35 19 38 21 40 25M28 25C26 30 27 34 30 37M8.1 7.7A6.2 7.1 -15.9 1 1 19.9 4.3A6.2 7.1 -15.9 1 1 8.1 7.7M8.5 8.6C5.9 5.3 6.2 -0.7 10.7 -2C15.1 -4.2 19.7 -1.6 20.1 5.2C16.9 2.2 14 2.5 12.3 3.5C9.6 4.3 9.2 6.4 8.5 8.6M13.1 13.4L13.7 17C8.9 19.3 6.4 21 5.6 25.2M18.6 11.8L20.1 15.1C25.3 14.6 28.3 14.8 31.2 17.9M12.2 34.2C14.1 37.6 15.1 41.2 15.3 45.1L16 61.7Q30.3 63.1 41.6 54.4L33.5 39.9C31.6 36.5 30.6 32.9 30.4 29M14.6 41.4Q24.2 41.6 32.1 36.4M15.3 45.1Q25.3 45.7 33.5 39.9M20.6 46.6L23 61.7M26.2 45.5L30.7 61M30.7 43.7L36.7 57.8M21.6 62.1L26.5 77.5L28.7 88.7C25.3 90.7 24 93 24.5 94.9L36.4 91.5L32.5 77.8L29 62M37.1 57.7L41.1 73.4L45.1 84.1C49 83.9 51.4 85.2 51.9 87.1L40 90.4L36.1 76.7L30.8 61.5M13.2 17.1Q18.2 20.6 20.5 15M30.1 4.7A6.5 7.5 -24.8 1 1 41.9 -0.7A6.5 7.5 -24.8 1 1 30.1 4.7M30.7 5.6C27.5 2.6 26.8 -3.7 31.3 -5.8C35.4 -8.8 40.7 -6.8 42.2 0.2C38.4 -2.4 35.4 -1.6 33.8 -0.3C31.1 1 31 3.2 30.7 5.6M36.3 9.8L37.4 13.5C32.9 16.7 30.6 18.8 30.4 23.3M41.7 7.3L43.8 10.5C49.2 9.1 52.3 8.8 55.8 11.6M38.7 31.6C41.3 34.8 42.9 38.5 43.7 42.5L47.2 59.6Q62.2 58.7 72.6 47.9L61.9 34.1C59.3 30.9 57.6 27.3 56.8 23.2M42.4 38.7Q52.4 37.4 59.8 30.7M43.7 42.5Q54.2 41.5 61.9 34.1M49.5 43.1L54.4 58.5M55.2 41.1L62.3 56.5M59.5 38.5L68 52.2M53 59.1L60.6 74.3L64.7 85.7C61.5 88.2 60.6 90.9 61.4 92.7L73.2 87.3L66.9 73.6L60.7 57.8M68.5 52L75.1 67.6L81.1 78.1C85.1 77.3 87.8 78.3 88.6 80.1L76.8 85.6L70.5 72L62.5 57M37 13.7Q42.7 16.5 44.2 10.3',
    stars: [
      [0.14, 0.08, 2],
      [0.36, 0.04, 3],
      [0.22, 0.34, 1],
      [0.3, 0.62, 1],
      [0.38, 0.92, 2],
      [0.5, 0.3, 1],
      [0.62, 0.56, 1],
      [0.74, 0.86, 2],
      [0.04, 0.42, 1],
      [0.62, 0.18, 1],
    ],
    lines: [
      [0, 2],
      [2, 3],
      [3, 4],
      [1, 5],
      [5, 6],
      [6, 7],
      [2, 5],
      [2, 8],
      [5, 9],
    ],
  },
  // Pegasus, the right way up
  horse: {
    h: 0.82,
    box: [-12, -36, 132, 104],
    art: 'M-7 25C-3 16 4 8 12 1L13-8L20-2C32 2 42 12 50 20C62 24 74 21 86 26C98 30 104 42 102 56C106 66 112 78 113 90L115 102H105L104 92C104 82 98 76 94 68C92 76 88 84 88 92L85 102H75L78 92C74 82 80 74 78 66C68 72 54 72 40 66C30 68 20 72 10 79C5 82 0 76 4 71C14 63 24 58 30 54C24 48 16 46 7 46.500C1 46 1 38 7 37C18 38 26 40 31 44C25 37 23 32 20 28C14 28 8 31 1 33C-5 35-10 30-7 25ZM20-2C27-3 29 2 28 5C34 3 37 7 36 11C42 9 46 14 45 18M10 13a1.300 1.300 0 1 1 2.600 0a1.300 1.300 0 1 1-2.600 0M-6 27.500Q-4 27-3.500 25M9 37.500L11 46M8 80L4 71M77 96H87M104 96H114M101 40C112 36 120 45 118 60C117 70 121 76 127 79C113 83 106 71 108 59C108 53 106 50 102.500 49M43 34C46 14 56-8 84-24C104-34 120-35 131-31C122-25 120-20 122-14C114-15 110-10 110-4C102-6 98 0 98 6C90 4 86 8 84 14C76 12 68 20 62 30C58 37 48 41 43 34ZM52 30C60 10 84-10 122-14M54 32C64 16 82 0 110-4M57 33C68 20 80 10 98 6M59 33C68 24 76 18 84 14',
    stars: [
      [0.38, 0.12, 2],
      [0.4, 0.56, 2],
      [0.8, 0.6, 3],
      [0.78, 0.12, 2],
      [0.2, 0.06, 1],
      [0.02, 0.24, 2],
      [0.22, 0.66, 1],
      [0.06, 0.76, 1],
      [0.24, 0.44, 1],
      [0.08, 0.42, 1],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [0, 4],
      [4, 5],
      [1, 6],
      [6, 7],
      [1, 8],
      [8, 9],
    ],
  },
};

/** A star with four rays, for the brightest ones. */
const RAYED = 'M0-10Q.9-.9 10 0Q.9.9 0 10Q-.9.9-10 0Q-.9-.9 0-10Z';

// The figures are drawn on a beat: STAR_LINE seconds a line, STAR_BEATS beats
// a round (after which each figure's turn comes again). A figure is drawn
// line by line, stays for STAR_HOLD beats from its start, and fades over
// STAR_FADE beats.
const STAR_BEATS = 40;
const STAR_LINE = 1.1;
const STAR_HOLD = 17;
const STAR_FADE = 4;

/**
 * Constellations: run the figures (once the background is on the page). Each
 * figure in its turn is drawn line by line, its stars lighting as the pen
 * reaches them, holds, and fades.
 *
 * This used to be an endless CSS animation on every line and every star (some
 * 140 of them), each one "running" for the whole round even while it showed
 * nothing or stood still. Every moving piece costs the browser a little on
 * each frame it draws, so swiping letters over this theme was the slowest of
 * all. Now one timer keeps the beat. On each beat, the pieces whose moment it
 * is are switched on (the class "on": drawn, and staying so) with a short
 * animation of being drawn, and a figure whose time is up fades as one box
 * and is switched off again. A handful of pieces move at any time, and all
 * that starts on a beat starts in the same frame.
 *
 * What it needs to know is on the pieces: a figure's --turn is the beat of the
 * round at which its turn starts, and a star's (or the engraving's) --beat the
 * beat of that turn at which it lights.
 */
function runFigures(box) {
  const figures = [...box.querySelectorAll('.bn-figure')];
  if (!figures.length || !figures[0].animate) return;
  const BEAT = STAR_LINE * 1000;
  const begun = performance.now();
  /** A number noted in a piece's style. */
  const note = (el, name) => Number(el.style.getPropertyValue(name));
  const turns = figures.map((fig) => note(fig, '--turn'));
  // each figure's pieces: [element, the beat of its turn at which it's drawn, its drawing as keyframes]
  const pieces = figures.map((fig) => [
    ...[...fig.querySelectorAll('.bn-line')].map((line, i) => {
      const turned = `rotate(${line.style.getPropertyValue('--a')})`;
      return [line, i, [{ transform: `${turned} scaleX(0)` }, { transform: `${turned} scaleX(1)` }]];
    }),
    ...[...fig.querySelectorAll('.bn-lit')].map((star) => [
      star,
      note(star, '--beat'),
      [
        { transform: 'scale(0.3)', opacity: 0 },
        { transform: 'scale(1.35)', opacity: 1, offset: 0.34 },
        { transform: 'scale(1)', opacity: 1 },
      ],
    ]),
    // (what the figure is comes up last, when all its lines are there)
    ...[...fig.querySelectorAll('.bn-engraved')].map((art) => [
      art,
      note(art, '--beat'),
      [{ opacity: 0 }, { opacity: 1 }],
    ]),
  ]);
  const fades = figures.map(() => null); // a figure's fade, while it's fading
  /** Put a figure away: its pieces hidden again, its box back to full strength, until its next turn. */
  const putAway = (n) => {
    for (const [el] of pieces[n]) el.classList.remove('on');
    fades[n]?.cancel();
    fades[n] = null;
  };
  /** Start a figure's fade, `into` ms into it (0: from the start). */
  const fade = (n, into = 0) => {
    fades[n]?.cancel();
    fades[n] = figures[n].animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: STAR_FADE * BEAT,
      delay: -into,
      fill: 'forwards',
    });
  };
  /** Which beat of its turn figure n is on at beat `beat` of the round (0 to STAR_BEATS - 1). */
  const turnBeat = (n, beat) => (((beat - turns[n]) % STAR_BEATS) + STAR_BEATS) % STAR_BEATS;
  let last = -1; // the last beat done
  /** Everything as it should be at this moment, without the drawing-in (at the start, and after time away). */
  const sync = () => {
    const at = (performance.now() - begun) / BEAT;
    last = Math.floor(at);
    figures.forEach((_, n) => {
      const b = turnBeat(n, last);
      putAway(n);
      if (b >= STAR_HOLD + STAR_FADE) return; // waiting for its turn
      for (const [el, when] of pieces[n]) if (when <= b) el.classList.add('on');
      if (b >= STAR_HOLD) fade(n, (b - STAR_HOLD + (at - last)) * BEAT);
    });
  };
  /** One beat on: what's due is drawn in, a figure whose time is up starts to fade, a faded one is put away. */
  const tick = () => {
    if (document.hidden) return; // (nothing is drawn while the game is out of sight: sync() on the way back)
    const beat = Math.round((performance.now() - begun) / BEAT);
    if (beat === last) return;
    if (beat !== last + 1) return sync(); // beats were missed (the timer was held up): catch up
    last = beat;
    figures.forEach((_, n) => {
      const b = turnBeat(n, beat);
      if (b === STAR_HOLD) fade(n);
      else if (b === STAR_HOLD + STAR_FADE) putAway(n);
      else if (b < STAR_HOLD)
        for (const [el, when, drawing] of pieces[n]) {
          if (when !== b) continue;
          el.classList.add('on');
          el.animate(drawing, { duration: BEAT, easing: 'linear' });
        }
    });
  };
  sync();
  const timer = setInterval(tick, BEAT);
  // back from another app or tab: pick the round up where it has got to
  const back = () => {
    if (!document.hidden) sync();
  };
  document.addEventListener('visibilitychange', back);
  // (how to stop it all, for when another background takes its place)
  return () => {
    clearInterval(timer);
    document.removeEventListener('visibilitychange', back);
    figures.forEach((_, n) => putAway(n));
  };
}

/** How a figure is put on the chart: its middle at (x, y), `k` px for a width of 1, turned `tilt` degrees. Returns { at: that as an SVG transform (for its `art`), stars: where they are in px }. */
function charted(fig, x, y, k, tilt) {
  const [mx, my] = [(fig.box[0] + fig.box[2]) / 200, (fig.box[1] + fig.box[3]) / 200];
  const [cos, sin] = [Math.cos((tilt * Math.PI) / 180), Math.sin((tilt * Math.PI) / 180)];
  return {
    at: `translate(${fx(x)} ${fx(y)}) rotate(${fx(tilt)}) scale(${Math.round(k * 100) / 10000}) translate(${fx(-mx * 100)} ${fx(-my * 100)})`,
    stars: fig.stars.map(([sx, sy, bright]) => {
      const [dx, dy] = [(sx - mx) * k, (sy - my) * k];
      return [x + dx * cos - dy * sin, y + dx * sin + dy * cos, bright];
    }),
  };
}

/** The lines between a figure's stars, as path data. */
const starLines = (fig, stars) =>
  fig.lines
    .map(([i, j]) => `M${fx(stars[i][0])} ${fx(stars[i][1])}L${fx(stars[j][0])} ${fx(stars[j][1])}`)
    .join('');

/**
 * What a figure is, as an engraving: its lines `width` px thick, `at` its place on the chart and
 * `k` its size there (both: see charted), style: the rest of its look, as CSS.
 */
const engraving = (fig, at, k, width, style) =>
  `<path transform="${at}" d="${fig.art}" style="fill:none;stroke-width:${fx((width * 100) / k)};stroke-linejoin:round;stroke-linecap:round;${style}"/>`;

/** A star of the chart, drawn by how bright it is: a dot in a ring, a small cross of light, or a great one. */
function chartStar([x, y, bright], M) {
  const s = M * (0.0035 + bright * 0.0022);
  return (
    (bright > 1
      ? `<path transform="translate(${fx(x)} ${fx(y)}) scale(${fx(s / (bright > 2 ? 3 : 4.2))})" d="${RAYED}" style="fill:#fff"/>`
      : `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(s * 2)}" style="fill:none;stroke:${CHART_GOLD};stroke-opacity:.6;stroke-width:${fx(Math.max(0.6, M * 0.0016))}"/>`) +
    (bright > 2
      ? `<path transform="translate(${fx(x)} ${fx(y)}) rotate(45) scale(${fx(s / 5.5)})" d="${RAYED}" style="fill:#ffe9b8"/>`
      : '') +
    `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(s * (bright > 1 ? 0.85 : 0.95))}" style="fill:#fff"/>`
  );
}

const CHART_GOLD = '#dcc48f';

/** The gradient of the light round a star that blazes. */
const starGlow = () =>
  rad('bn-starlight', [
    [0, '#ffffff', 0.95],
    [0.3, '#cdd8ff', 0.55],
    [1, '#96afff', 0],
  ]);

/** The gradients of the chart's own lights: the Milky Way's haze (cool and warm), the moon, and the ringed planet. */
const chartPaint = () =>
  rad('bn-milk', [
    [0, '#a9b6ff', 0.2],
    [0.6, '#a9b6ff', 0.07],
    [1, '#a9b6ff', 0],
  ]) +
  rad('bn-rose', [
    [0, '#dba6e8', 0.17],
    [0.6, '#c79af0', 0.05],
    [1, '#c79af0', 0],
  ]) +
  rad(
    'bn-ringed',
    [
      [0, '#fff0cb'],
      [0.45, '#e6c78e'],
      [0.8, '#a97c4a'],
      [1, '#6d4a34'],
    ],
    0.34,
    0.28,
    0.8
  ) +
  lin(
    'bn-moonface',
    [
      [0, '#fff3cf'],
      [0.55, '#ead296'],
      [1, '#b08d53'],
    ],
    [1, 0, 0, 1]
  );

/** The Milky Way: haze and faint stars in a band across a chart w x h px, turned `tilt` degrees; `M` is the chart's shorter side. */
function milkyWay(r, w, h, M, tilt) {
  const long = Math.hypot(w, h) * 0.62;
  /** How far off the band's middle: mostly near it. */
  const off = () => (r() + r() + r() - 1.5) * M * 0.2;
  let haze = `<ellipse rx="${fx(long)}" ry="${fx(M * 0.24)}" style="fill:url(#bn-milk)"/>`;
  for (let i = 0; i < 13; i++) {
    const rx = M * between(r, 0.16, 0.36);
    haze += `<ellipse cx="${fx(((i + r()) / 6.5 - 1) * long)}" cy="${fx(off() * 0.7)}" rx="${fx(rx)}" ry="${fx(rx * between(r, 0.3, 0.55))}" style="fill:url(#${i % 3 ? 'bn-milk' : 'bn-rose'})"/>`;
  }
  return (
    `<g transform="translate(${fx(w / 2)} ${fx(h / 2)}) rotate(${tilt})">${haze}` +
    starDust(
      r,
      Math.round(520 + (long / M) * 260),
      () => [between(r, -1, 1) * long, off()],
      [0.7, 1.9],
      [0.3, 0.85]
    ) +
    '</g>'
  );
}

/** The lit part of the moon at `t` of its month (0 new, .5 full), `R` across to each side, about (0, 0). */
function moonPhase(t, R) {
  const waxing = t < 0.5; // (then its right side is lit)
  const inner = fx(Math.abs(Math.cos(t * Math.PI * 2)) * R);
  const crescent = t < 0.25 || t > 0.75;
  return `M0 ${-R}A${R} ${R} 0 0 ${waxing ? 1 : 0} 0 ${R}A${inner} ${R} 0 0 ${waxing === crescent ? 0 : 1} 0 ${-R}Z`;
}

/** One ring of the dial, about (0, 0): two circles, `n` marks round it (every `every`-th one longer) and what's set round the outside, `set` of them, each drawn by `gem(i)`. */
function dialRing(rad, n, every, set, gem) {
  let ticks = '';
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    const r1 = i % every ? rad - 2.2 : rad - 5;
    ticks += `M${fx(Math.cos(t) * rad)} ${fx(Math.sin(t) * rad)}L${fx(Math.cos(t) * r1)} ${fx(Math.sin(t) * r1)}`;
  }
  let gems = '';
  for (let i = 0; i < set; i++)
    gems += `<g transform="rotate(${fx((i / set) * 360)}) translate(0 ${fx(-rad - 3.6)})">${gem(i)}</g>`;
  return `<circle r="${rad}"/><circle r="${rad - 6}" style="stroke-opacity:.5"/><path d="${ticks}"/>${gems}`;
}

/** The dial's outer ring, with a gem at each hour. */
const outerDial = () =>
  dialRing(44, 72, 6, 12, (i) =>
    i % 3
      ? `<path d="M0-1.600 1.100 0 0 1.600-1.100 0Z" style="fill:${CHART_GOLD};stroke:none"/>`
      : `<path d="M0-2.800 1.700 0 0 2.800-1.700 0Z" style="fill:#ffe9b8;stroke:none"/>`
  );

/** Its inner ring, with the moon's month round it and a compass star in the middle, each point lit on one side. */
const innerDial = () => {
  let star = '';
  for (let i = 0; i < 8; i++) {
    const [long, half] = i % 2 ? [11, 2] : [19, 3.2];
    star += `<g transform="rotate(${i * 45})"><path d="M0 0 ${-half} ${-half}L0 ${-long}Z" style="fill:#f6e2b0;fill-opacity:.85"/><path d="M0 0 ${half} ${-half}L0 ${-long}Z" style="fill:#8f7440;fill-opacity:.85"/></g>`;
  }
  // (the short points under the long ones)
  const [under, over] = [1, 0].map((odd) =>
    star
      .split('<g transform')
      .slice(1)
      .filter((_, i) => i % 2 === odd)
      .map((point) => `<g transform${point}`)
      .join('')
  );
  return `${dialRing(28, 48, 4, 8, (i) => `<circle r="2.500" style="fill:#141c45;stroke-opacity:.5"/><path d="${moonPhase(i / 8 || 0.001, 2.5)}" style="fill:#fff3cf;stroke:none"/>`)}<g style="stroke:none">${under}${over}<circle r="1.800" style="fill:#1a2150"/><circle r="1" style="fill:#ffe9b8"/></g>`;
};

/** A turning layer of the dial, `s` px across about (x, y), holding the drawing `inner`: once round every `secs` seconds, backwards with the class ' bn-rev'. */
const turning = (inner, x, y, s, secs, cls = '') =>
  el(
    '',
    { left: `${fx(x - s / 2)}px`, top: `${fx(y - s / 2)}px`, width: `${fx(s)}px`, height: `${fx(s)}px` },
    `<div class="bn-spin${cls}" style="--sd:${secs}s"><svg viewBox="-50 -50 100 100"><g style="fill:none;stroke:${CHART_GOLD};stroke-opacity:.6;stroke-width:.4">${inner}</g></svg></div>`
  );

/** A planet with rings, 100 x 60 about (0, 0), and two of its moons. Needs chartPaint. */
const RINGED_PLANET =
  '<g transform="rotate(-16)">' +
  '<ellipse rx="45" ry="11.500" style="fill:none;stroke:#cdb27f;stroke-opacity:.6;stroke-width:4.500"/><ellipse rx="38" ry="9.500" style="fill:none;stroke:#efdcae;stroke-opacity:.55;stroke-width:2"/>' +
  '<circle r="19" style="fill:url(#bn-ringed)"/>' +
  '<path d="M-18.700-3.500Q0 2.500 18.700-3.500L18.100-5.800Q0 0-18.100-5.800ZM-17-8.600Q0-3.600 17-8.600L16-10.300Q0-5.700-16-10.300ZM-15.600 11Q0 16.600 15.600 11L16.900 8.700Q0 14-16.900 8.700Z" style="fill:#8f6238;fill-opacity:.4"/>' +
  '<path d="M-19 1.500Q0 12.500 19 1.500L18.600 4.500Q0 15.500-18.600 4.500Z" style="fill:#3b2a2a;fill-opacity:.4"/>' +
  '<path d="M-45 0A45 11.500 0 0 0 45 0" style="fill:none;stroke:#f3dfb2;stroke-width:4.500"/><path d="M-38 0A38 9.500 0 0 0 38 0" style="fill:none;stroke:#c9a871;stroke-width:2"/><path d="M-41.500 0A41.500 10.400 0 0 0 41.500 0" style="fill:none;stroke:#5a4636;stroke-opacity:.6;stroke-width:.6"/>' +
  '</g><circle cx="33" cy="-22" r="2" style="fill:#efe3c8"/><circle cx="-38" cy="20" r="1.400" style="fill:#c9b896"/>';

/** The moon as a crescent with a face, looking right, 44 x 44 about (0, 0). Needs chartPaint. */
const MOON_FACE =
  '<path d="M9-20A21 21 0 1 0 9 20C4 18 .5 15.500 .5 12C.5 10 3 9.500 3 8.200C3 7.200 1.500 7 1.500 6.300C1.500 5.500 3.600 5.400 3.600 4.400C3.600 3.400 1.600 3 2 2C2.800 1 6.500 1 6.700-.6C6.700-2 3-4.500 2-7.500C1-11 3.500-16 9-20Z" style="fill:url(#bn-moonface)"/>' +
  '<path d="M-14-13Q-19-6-18 2M-9.500-14Q-15.500-7-14.500 3M-12 12Q-8 16-3 17.500M-15 8Q-12 13.500-7 17" style="fill:none;stroke:#8f6f3a;stroke-opacity:.55;stroke-width:.8;stroke-linecap:round"/>' +
  '<path d="M-5.500-4Q-2.500-1.600 .5-3.400M-6-7Q-3-9.500 .5-7.600M1.500 6.300Q-.5 6.800-2 5.800" style="fill:none;stroke:#5c4524;stroke-width:1;stroke-linecap:round"/><path d="M-6 3.500a2.400 1.700 0 1 0 .1 0Z" style="fill:#e79a78;fill-opacity:.35"/>';

/**
 * Where everything goes on a chart W x H: each figure's place [middle x, y]
 * and the room it has [w, h], the dial's middle and its size across, and the
 * middles and sizes of the ringed planet and the moon. In parts of the
 * screen, and sizes in parts of its shorter side.
 */
function chartPlan(W, H) {
  const a = W / H;
  // two columns of four on a phone, with a gap across the middle for the dial
  if (a < 0.66)
    return {
      room: [0.455, 0.172],
      spots: [
        [0.27, 0.12],
        [0.74, 0.15],
        [0.26, 0.295],
        [0.75, 0.33],
        [0.25, 0.655],
        [0.75, 0.69],
        [0.26, 0.83],
        [0.735, 0.868],
      ],
      dial: [0.5, 0.49, 0.4],
      planet: [0.87, 0.51, 0.2],
      moon: [0.125, 0.475, 0.16],
    };
  // round the edge of a squarer one
  if (a < 1.45)
    return {
      room: [0.29, 0.285],
      spots: [
        [0.185, 0.185],
        [0.5, 0.165],
        [0.815, 0.2],
        [0.175, 0.5],
        [0.825, 0.52],
        [0.185, 0.815],
        [0.5, 0.84],
        [0.815, 0.835],
      ],
      dial: [0.5, 0.5, 0.36],
      planet: [0.675, 0.677, 0.125],
      moon: [0.322, 0.678, 0.095],
    };
  // on a wide one four at each side, and the dial between them
  const beside = 0.225 + (0.275 - 0.23 / a) / 2; // (the middle of the gap between the outer ones and the dial)
  return {
    room: [Math.min(0.2, 0.36 / a), 0.385],
    spots: [
      [0.125, 0.265],
      [0.335, 0.23],
      [0.665, 0.23],
      [0.875, 0.265],
      [0.125, 0.735],
      [0.335, 0.775],
      [0.665, 0.775],
      [0.875, 0.735],
    ],
    dial: [0.5, 0.5, 0.45],
    // (on a phone on its side the game's name is where the moon would be)
    planet: a < 1.9 ? [1 - beside, 0.51, 0.17] : [0.5, 0.89, 0.16],
    moon: [a < 1.9 ? beside : 1 - beside, 0.5, 0.13],
  };
}

/**
 * Constellations: an old star chart come alive: the Milky Way across a
 * field of stars, rings and rulings in faded gold, a dial slowly turning,
 * the moon, a ringed planet, a comet now and then; and one after another the
 * figures are drawn in, star to star, until what they are lights up too;
 * then they fade.
 */
function constellations(r) {
  const { W, H, M } = view();
  const plan = chartPlan(W, H);
  const mid = [W * plan.dial[0], H * plan.dial[1]]; // the chart's pole
  let art = `<defs>${chartPaint()}</defs>${milkyWay(r, W, H, M, W < H ? -58 : -24)}`;
  // the chart's rulings: rings round the pole, lines out from it, a slanted
  // ring for the sun's path, a frame, and a scale in each corner
  {
    const reach = Math.hypot(W, H);
    let rule = '';
    for (let rad = M * 0.17; rad < reach * 0.75; rad += M * 0.17)
      rule += `<circle cx="${fx(mid[0])}" cy="${fx(mid[1])}" r="${fx(rad)}"/>`;
    let spokes = '';
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      spokes += `M${fx(mid[0] + Math.cos(a) * M * 0.17)} ${fx(mid[1] + Math.sin(a) * M * 0.17)}L${fx(mid[0] + Math.cos(a) * reach)} ${fx(mid[1] + Math.sin(a) * reach)}`;
    }
    const inset = M * 0.022;
    let corners = '';
    for (const [cx, cy, a0] of [
      [inset, inset, 0],
      [W - inset, inset, 90],
      [W - inset, H - inset, 180],
      [inset, H - inset, 270],
    ]) {
      let ticks = '';
      for (let d = 0; d <= 90; d += 5) {
        const a = ((a0 + d) * Math.PI) / 180;
        const r0 = M * 0.2;
        const r1 = M * (d % 15 ? 0.212 : 0.226);
        ticks += `M${fx(cx + Math.cos(a) * r0)} ${fx(cy + Math.sin(a) * r0)}L${fx(cx + Math.cos(a) * r1)} ${fx(cy + Math.sin(a) * r1)}`;
      }
      // a quarter circle of the radius `rad` round this corner
      const arc = (rad) => {
        const s = (a0 * Math.PI) / 180;
        const e = ((a0 + 90) * Math.PI) / 180;
        return `M${fx(cx + Math.cos(s) * rad)} ${fx(cy + Math.sin(s) * rad)}A${fx(rad)} ${fx(rad)} 0 0 1 ${fx(cx + Math.cos(e) * rad)} ${fx(cy + Math.sin(e) * rad)}`;
      };
      corners += `<path d="${arc(M * 0.2)}${arc(M * 0.23)}${ticks}"/>`;
    }
    art +=
      `<g style="fill:none;stroke:${CHART_GOLD};stroke-opacity:.085;stroke-width:${fx(Math.max(0.8, M * 0.002))}">${rule}<path d="${spokes}"/></g>` +
      `<ellipse cx="${fx(mid[0])}" cy="${fx(mid[1])}" rx="${fx(M * 0.56)}" ry="${fx(M * 0.4)}" transform="rotate(-23 ${fx(mid[0])} ${fx(mid[1])})" style="fill:none;stroke:${CHART_GOLD};stroke-opacity:.2;stroke-width:${fx(Math.max(0.8, M * 0.0022))};stroke-dasharray:${fx(M * 0.012)} ${fx(M * 0.012)}"/>` +
      `<g style="fill:none;stroke:${CHART_GOLD};stroke-opacity:.26;stroke-width:${fx(Math.max(0.8, M * 0.0022))}">${corners}<rect x="${fx(inset)}" y="${fx(inset)}" width="${fx(W - inset * 2)}" height="${fx(H - inset * 2)}" rx="${fx(M * 0.012)}"/><rect x="${fx(inset * 1.5)}" y="${fx(inset * 1.5)}" width="${fx(W - inset * 3)}" height="${fx(H - inset * 3)}" rx="${fx(M * 0.008)}" style="stroke-opacity:.13"/></g>`;
  }
  // the field of stars: mostly white, some warm, some blue
  art += starDust(
    r,
    Math.round(150 + (W / M) * 70),
    () => [r() * W, r() * H],
    [0.9, 3],
    [0.35, 0.95],
    ['#ffffff', '#ffffff', '#dfe7ff', '#ffe9c4', '#ffd2b0', '#cfe0ff']
  );
  // The figures, each in a place of its own on the chart: always there
  // faintly, as if printed on it, and the pieces that light up in its turn.
  const chosen = shuffled(r, Object.values(FIGURES)).slice(0, plan.spots.length);
  const turn = shuffled(r, chosen.keys()); // (which is drawn when)
  const fine = Math.max(0.8, M * 0.0024);
  layout.figures = [];
  let printed = '';
  let live = '';
  chosen.forEach((fig, n) => {
    const [bw, bh] = [fig.box[2] - fig.box[0], fig.box[3] - fig.box[1]];
    const k = Math.min(M * 0.62, (W * plan.room[0] * 100) / bw, (H * plan.room[1] * 100) / bh);
    const [x, y] = [W * plan.spots[n][0], H * plan.spots[n][1]];
    const { at, stars } = charted(fig, x, y, k, between(r, -7, 7));
    const lines = starLines(fig, stars);
    printed +=
      engraving(fig, at, k, fine * 0.8, `stroke:${CHART_GOLD};stroke-opacity:.24`) +
      `<path d="${lines}" style="fill:none;stroke:#aebcff;stroke-opacity:.24;stroke-width:${fx(fine)}"/>` +
      stars.map((star) => chartStar(star, M)).join('');
    // Its own pieces (its lines, its stars' glows, and its engraving in brighter
    // gold) go in a box that just holds it: the box is what fades when its time is up.
    const half = Math.max(bw, bh) * (k / 200) + M * 0.04;
    const [left, top] = [x - half, y - half];
    const lit = new Map(); // star -> the beat at which the pen first reaches it
    let pieces = el(
      'bn-engraved',
      { '--beat': fig.lines.length },
      `<svg viewBox="${fx(left)} ${fx(top)} ${fx(half * 2)} ${fx(half * 2)}">${engraving(fig, at, k, fine * 1.1, 'stroke:#ffe3a3;stroke-opacity:.85')}</svg>`
    );
    fig.lines.forEach(([i, j], li) => {
      const [[x0, y0], [x1, y1]] = [stars[i], stars[j]];
      if (!lit.has(i)) lit.set(i, li); // where the line starts: as it starts
      if (!lit.has(j)) lit.set(j, li + 1); // where it ends: as it gets there
      pieces += el('bn-line', {
        left: `${fx(x0 - left)}px`,
        top: `${fx(y0 - top)}px`,
        width: `${fx(Math.hypot(x1 - x0, y1 - y0))}px`,
        '--a': deg((Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI),
      });
    });
    stars.forEach(([sx, sy, bright], i) => {
      const g = M * (0.016 + bright * 0.006);
      pieces += el('bn-lit', {
        left: `${fx(sx - g - left)}px`,
        top: `${fx(sy - g - top)}px`,
        width: `${fx(g * 2)}px`,
        height: `${fx(g * 2)}px`,
        '--beat': lit.get(i) ?? 0,
      });
    });
    live += el(
      'bn-figure',
      {
        left: `${fx(left)}px`,
        top: `${fx(top)}px`,
        width: `${fx(half * 2)}px`,
        height: `${fx(half * 2)}px`,
        '--turn': Math.round((turn[n] / chosen.length) * STAR_BEATS), // (when in the round its turn begins)
      },
      pieces
    );
    layout.figures.push({
      left,
      top,
      size: half * 2,
      at,
      k,
      name: Object.keys(FIGURES).find((key) => FIGURES[key] === fig),
      stars,
    });
  });
  let h =
    el('bg-glow', {
      background: `radial-gradient(circle at ${fx(plan.dial[0] * 100)}% ${fx(plan.dial[1] * 100)}%, #1b2557, #0d1438 55%, #060818)`,
    }) + screen(art + printed);
  // the dial at the pole: two rings turning opposite ways
  const s = M * plan.dial[2];
  h += turning(outerDial(), ...mid, s, 360) + turning(innerDial(), ...mid, s, 260, ' bn-rev');
  h += live;
  // a ringed planet to one side of it and the moon to the other
  const [p, m] = [M * plan.planet[2], M * plan.moon[2]];
  h +=
    sprite(
      'bg-float',
      W * plan.planet[0] - p / 2,
      H * plan.planet[1] - p * 0.3,
      p,
      p * 0.6,
      '-50 -30 100 60',
      RINGED_PLANET,
      { '--dx': '-1.5vmin', '--dy': '-1.5vmin', '--d': '38s', '--delay': '-9s' }
    ) +
    sprite('bg-float', W * plan.moon[0] - m / 2, H * plan.moon[1] - m / 2, m, m, '-26 -22 44 44', MOON_FACE, {
      '--dx': '1vmin',
      '--dy': '1.6vmin',
      '--d': '31s',
      '--delay': '-4s',
    });
  // stars that twinkle
  for (let i = 0; i < 12; i++) {
    const size = M * between(r, 0.016, 0.032);
    h += sprite(
      'bg-twinkle',
      W * between(r, 0.03, 0.95),
      H * between(r, 0.03, 0.95),
      size,
      size,
      '-10 -10 20 20',
      `<path d="${RAYED}" style="fill:#fff"/>`,
      timing(r, 2.4, 5.5)
    );
  }
  // a comet, crossing now and then
  h += sprite('bn-comet', W * 0.95, H * 0.06, M * 0.36, M * 0.045, '0 0 160 20', COMET, {
    '--d': '38s',
    '--delay': '-20s',
  });
  // (the figures are drawn by script once the page has them: runFigures)
  return { html: h, after: runFigures };
}

/** A comet, flying left, 160 x 20: a bright head and two tails. */
const COMET =
  `<defs>${lin(
    'bn-tail',
    [
      [0, '#fff'],
      [0.12, '#cfe0ff', 0.8],
      [1, '#cfe0ff', 0],
    ],
    [0, 0, 1, 0]
  )}</defs>` +
  '<path d="M4 12C16 5 96 5 160 9C96 13 16 18 4 12Z" style="fill:url(#bn-tail)"/><path d="M6 9C24 1 80-1 140-4C84 6 30 11 8 13Z" style="fill:url(#bn-tail);fill-opacity:.6"/><circle cx="9" cy="11.500" r="8" style="fill:#cfe0ff;fill-opacity:.25"/><circle cx="8" cy="11.500" r="4.200" style="fill:#fff"/>';

/**
 * Win: the figures blaze, one after another, in starlight and gold, while
 * meteors rain across the chart (and the figures are drawn faster).
 */
function constellationsWin(r) {
  const { M } = view();
  const fine = Math.max(1, M * 0.003);
  let h = '';
  shuffled(r, layout.figures || []).forEach(({ left, top, size, at, k, name, stars }, i) => {
    const fig = FIGURES[name];
    const t = 0.1 + i * 0.24;
    const place = [left, top, size, size, `${fx(left)} ${fx(top)} ${fx(size)} ${fx(size)}`];
    const lines = starLines(fig, stars);
    const lights = stars
      .map(
        ([x, y, bright]) =>
          `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(M * (0.02 + bright * 0.008))}" style="fill:url(#bn-starlight)"/><path transform="translate(${fx(x)} ${fx(y)}) scale(${fx(M * (0.0012 + bright * 0.0007))})" d="${RAYED}" style="fill:#fff"/>`
      )
      .join('');
    // (two pieces for each: first its stars and lines, then what it is)
    h +=
      sprite(
        'bn-blazing',
        ...place,
        `<path d="${lines}" style="fill:none;stroke:#8fa8ff;stroke-opacity:.35;stroke-width:${fx(fine * 4)};stroke-linecap:round"/><path d="${lines}" style="fill:none;stroke:#fff;stroke-width:${fx(fine * 1.3)};stroke-linecap:round"/>${lights}`,
        { '--t': `${fx(t)}s` }
      ) +
      sprite(
        'bn-blazing bn-blazing-gold',
        ...place,
        engraving(fig, at, k, fine * 4.5, 'stroke:#ffc861;stroke-opacity:.22') +
          engraving(fig, at, k, fine * 1.1, 'stroke:#ffedbd'),
        { '--t': `${fx(t + 0.3)}s` }
      );
  });
  h += defs(starGlow());
  for (let i = 0; i < 12; i++) {
    h += el('bg-meteor', {
      left: `${fx(between(r, -10, 75))}%`,
      top: `${fx(between(r, -6, 60))}%`,
      '--d': `${fx(between(r, 0.6, 1.1))}s`,
      '--t': `${fx(0.2 + r() * 2.8)}s`,
    });
  }
  return h;
}

// ======================================================================

export const SCENE_DESIGNS = {
  dunes,
  autumn,
  lighthouse,
  citrus,
  library,
  glowshrooms,
  origami,
  canyon,
  constellations,
};

export const SCENE_WINS = {
  // a gust: sand streams across, and tumbleweeds bowl through behind the fennec
  dunes: { speed: 3, into: ['.bn-between', null], draw: dunesWin },
  // a flurry of leaves blows across
  autumn: { speed: 3, into: '.bn-between', draw: autumnWin },
  // rings of light from the lamp and a glittering sea (the beam sweeps faster)
  lighthouse: { speed: 4, draw: lighthouseWin },
  // the drink fizzes over and the slices squirt (everything turns and rises faster)
  citrus: { speed: 4, draw: citrusWin },
  // gilt letters drift up off the shelves (the clock races, the flames dance)
  library: { speed: 2.5, draw: libraryWin },
  // every cap flashes and puffs out spores (and they all breathe faster)
  glowshrooms: { speed: 3, draw: glowshroomsWin },
  // a flock of cranes takes off and paper squares flutter after it (the pinwheels whirl)
  origami: { speed: 5, draw: origamiWin },
  // rings of gold from the sun, a glittering river and a flock off the rims
  canyon: { speed: 3, into: '.bn-beyond', draw: canyonWin },
  // every figure blazes at once and meteors rain across the chart
  constellations: { speed: 3, draw: constellationsWin },
};

// One fixed seed per theme, so its layout never changes between visits.
export const SCENE_SEEDS = {
  dunes: 71,
  autumn: 72,
  lighthouse: 73,
  citrus: 74,
  library: 75,
  glowshrooms: 76,
  origami: 77,
  canyon: 78,
  constellations: 79,
};
