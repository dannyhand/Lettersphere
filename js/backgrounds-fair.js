// Backgrounds and win effects for Fairground, Clockwork and Fireworks. Same
// rules as the other background files (js/backgrounds.js explains them): only
// transform and opacity animate, layouts come from a seeded random generator
// so a theme always looks the same, and a win has few moving pieces (a burst
// of confetti or sparks is one piece: `cluster` in js/bg-kit.js).
// Styles: css/backgrounds-fair.css (classes start with bf-).
//
// Each theme here is a design function (`name(r)`, r: the theme's seeded
// random numbers) returning the background's HTML, and a win effect
// (`nameWin(r, W, H)`: W and H the window in px) returning the extra layer's
// HTML. They're exported at the bottom and joined to the rest in
// js/backgrounds.js.

import { fx, el, between, deg, pick, screen, put, sprite, cluster, dot, mix, view } from './bg-kit.js';

// Where things the win effects start from were drawn (set by the designs:
// a win only plays over its own theme's background, so the design ran first).
const layout = {};

// ======================================================================
// Fairground
// ======================================================================

// The fair's paint: bright, but a little chalky, so the game's dark text reads over it.
const FAIR = ['#ec6a5e', '#3bb8b6', '#f48aa6', '#f6c955', '#ab93e8'];

/** A fine line round something pale, `w` px wide, so it doesn't melt into the sky behind it. */
const seam = (d, w) =>
  `<path d="${d}" style="fill:none;stroke:#dcc39c;stroke-width:${fx(Math.max(0.8, w * 0.006))};stroke-linejoin:round"/>`;

/** A striped cone of canvas: its tip at (0, -h), its eaves w wide along y = 0, n stripes of colour c on cream. */
function cone(w, h, n, c) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const x0 = -w / 2 + (w * i) / n;
    s += `<path d="M0 ${fx(-h)}L${fx(x0)} 0H${fx(x0 + w / n)}Z" style="fill:${i % 2 ? '#fff8ec' : c}"/>`;
  }
  return s + seam(`M${fx(-w / 2)} 0L0 ${fx(-h)} ${fx(w / 2)} 0`, w);
}

/** A row of scallops hanging under y = 0, w wide, n of them, in colours c and cream (a tent's or a roundabout's edge). */
function scallops(w, n, depth, c) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const x0 = -w / 2 + (w * i) / n;
    s += `<path d="M${fx(x0)} 0h${fx(w / n)}a${fx(w / n / 2)} ${fx(depth)} 0 0 1 ${fx(-w / n)} 0Z" style="fill:${i % 2 ? c : '#fff8ec'}"/>`;
  }
  return s;
}

/** A show tent standing on (0, 0), w wide and h high: striped roof and walls, a doorway, a pole for its flag. */
function tent(w, h, c) {
  const eaves = -h * 0.52;
  let walls = '';
  const n = 9;
  for (let i = 0; i < n; i++) {
    const x0 = -w * 0.44 + (w * 0.88 * i) / n;
    walls += `<rect x="${fx(x0)}" y="${fx(eaves)}" width="${fx((w * 0.88) / n + 0.5)}" height="${fx(-eaves)}" style="fill:${i % 2 ? mix(c, '#ffffff', 0.25) : '#fff8ec'}"/>`;
  }
  return (
    walls +
    seam(`M${fx(-w * 0.44)} ${fx(eaves)}V0M${fx(w * 0.44)} ${fx(eaves)}V0`, w) +
    // the doorway, its curtains drawn back
    `<path d="M${fx(-w * 0.1)} 0C${fx(-w * 0.1)} ${fx(eaves * 0.7)} ${fx(-w * 0.02)} ${fx(eaves * 0.86)} 0 ${fx(eaves * 0.9)}C${fx(w * 0.02)} ${fx(eaves * 0.86)} ${fx(w * 0.1)} ${fx(eaves * 0.7)} ${fx(w * 0.1)} 0Z" style="fill:${mix(c, '#5a3a4a', 0.5)}"/>` +
    `<g transform="translate(0 ${fx(eaves)})">${cone(w, h * 0.42, 8, c)}${scallops(w, 12, h * 0.05, c)}</g>` +
    `<path d="M0 ${fx(eaves - h * 0.42)}v${fx(-h * 0.08)}" style="stroke:#b9a48c;stroke-width:${fx(Math.max(1, w * 0.012))};stroke-linecap:round"/>`
  );
}

/** A roundabout horse in a 40 x 30 box, leaping to the right: cream, with a tan mane and tail, gold hooves, and a saddle on a cloth. */
const horse = (cloth) => {
  const hair = '#d39a63';
  return (
    `<path d="M10 12.2C7.4 10.4 4.4 11.2 3.1 13.8 2.2 15.8 2.8 18 4.4 19.2 4.4 16.8 6 15.6 7.6 15.4 8.7 15.3 9.5 14.8 10 14.2Z" style="fill:${hair}"/>` +
    '<g style="fill:#fff6e6;stroke:#d8a878;stroke-width:.7;stroke-linejoin:round">' +
    // the legs, then the body, neck and head
    '<path d="M23 17.4 24.8 21.6 22.2 24.8 24 26 27.2 22 26.8 17ZM14 18 12.8 22 10 25.4 11.7 26.9 15 23.2 17.6 18.4ZM11.4 16.6C9.6 18.2 7.6 19.6 6.2 21.8L3.2 23.2 4 25.2 7.6 24.1C9.4 22.3 12.2 21 14.4 18.6ZM25.2 16.2C27.4 16.8 29.6 17.4 31.6 17L34.6 18.5 33.6 20.5 30.8 19.7C28.4 20.2 25.6 19.8 23.6 18.4Z"/>' +
    '<path d="M9.5 14.5C9.5 11.2 12.5 10 16 10.4 19 10.7 21.5 10.8 23.6 9.6 25.6 8.4 26.6 5.6 28.6 3.9 29.6 3.1 30.6 2.8 31.2 2.9L31.8 1 33 3.5C34.6 4.2 36.3 6 37.3 7.8 37.8 8.9 37.2 9.9 36.2 10 35.2 10.2 34.4 9.8 33.6 9.3 32.6 9 31.6 9.2 31 10.2 30.2 11.8 29.6 14 28 16.2 26.4 18.2 23.4 18.9 20 18.8 16.4 18.8 13.4 19.4 11.4 18.4 10 17.6 9.5 16.2 9.5 14.5Z"/></g>' +
    '<path d="M22.2 24.8 24 26 24.9 24.9 23 23.7ZM10 25.4 11.7 26.9 12.7 25.8 10.9 24.3ZM3.2 23.2 4 25.2 5.4 24.8 4.6 22.5ZM34.6 18.5 33.6 20.5 32.2 20.1 33.1 17.8Z" style="fill:#d9a53a"/>' +
    `<path d="M31 2.8C27.6 3.3 25.6 6.3 24.4 8.4 23.8 9.4 22.6 10.1 21.4 10.4 22.4 11.5 24 11.7 25 11 24.9 12.1 25.2 12.7 26.1 13.1 26 11.5 26.6 10.6 27.5 10 27.4 8.8 27.9 7.8 28.9 7.2 29 6 29.7 5 31 4.5Z" style="fill:${hair}"/>` +
    `<path d="M14.4 10.3C16.8 10.8 19.4 10.9 21.6 10.5L22.3 16.2C19.6 16.9 16.6 16.9 13.8 16.4Z" style="fill:${cloth}"/><path d="M13.9 15.5C16.6 16 19.6 16 22.2 15.3" style="fill:none;stroke:#fff3dc;stroke-width:.6"/>` +
    '<path d="M14.9 10.4C15.2 8.7 16.6 8.6 17.3 9.4 18.4 9.8 19.6 9.4 20.3 8.4 21.6 8.5 21.7 9.8 21.3 10.9 19.2 11.5 16.8 11.4 14.9 10.4Z" style="fill:#9a5b3c"/>' +
    `<path d="M22 13.2C24.6 13 27.2 14 28.6 15.2M32.2 9.1 33.1 3.9M34.8 9.8 35.7 5.9M32.7 6.7 35.4 7.1" style="fill:none;stroke:${cloth};stroke-width:.65;stroke-linecap:round"/>` +
    '<circle cx="33.9" cy="5.6" r=".62" style="fill:#5a4030"/>'
  );
};

/** The helter-skelter, standing on (0, 0): a striped tower th high and tw wide at its foot, a slide winding down it to a mat, a cone on top. */
function helterSkelter(tw, th) {
  /** Half the tower's width, `k` of the way up it. */
  const half = (k) => (tw / 2) * (1 - k * 0.42);
  let bands = '';
  let slide = '';
  for (let i = 0; i < 6; i++) {
    const [a, b] = [i / 6, (i + 1) / 6];
    const [y0, y1] = [-th * a, -th * b];
    bands += `<path d="M${fx(-half(a))} ${fx(y0)}L${fx(-half(b))} ${fx(y1)}H${fx(half(b))}L${fx(half(a))} ${fx(y0)}Z" style="fill:${i % 2 ? '#fff8ec' : FAIR[3]}"/>`;
    // the slide: a ribbon crossing each band, with a rail along its outer edge
    slide += `M${fx(-half(a) * 1.12)} ${fx(y0 - th * 0.02)}L${fx(half(b) * 1.12)} ${fx(y1 + th * 0.04)}`;
  }
  const w = th * 0.03;
  return (
    bands +
    // the side away from the sun, and an outline
    `<path d="M${fx(half(0) * 0.3)} 0L${fx(half(1) * 0.3)} ${fx(-th)}H${fx(half(1))}L${fx(half(0))} 0Z" style="fill:#a8742a;fill-opacity:.16"/>` +
    seam(
      `M${fx(-half(0))} 0L${fx(-half(1))} ${fx(-th)}M${fx(half(0))} 0L${fx(half(1))} ${fx(-th)}`,
      tw * 1.6
    ) +
    // where it comes out, and the mat it ends on
    `<path d="M${fx(-half(0) * 1.12)} ${fx(-th * 0.02)}Q${fx(-tw * 0.72)} ${fx(-w * 0.4)} ${fx(-tw * 0.86)} ${fx(-w * 0.3)}" style="fill:none;stroke:${FAIR[0]};stroke-width:${fx(w)};stroke-linecap:round"/>` +
    `<rect x="${fx(-tw * 1.12)}" y="${fx(-w * 0.35)}" width="${fx(tw * 0.34)}" height="${fx(w * 0.45)}" rx="${fx(w * 0.2)}" style="fill:${FAIR[1]}"/>` +
    `<path d="${slide}" style="fill:none;stroke:${FAIR[0]};stroke-width:${fx(w)};stroke-linecap:round"/>` +
    `<path d="${slide}" transform="translate(0 ${fx(-w * 0.32)})" style="fill:none;stroke:#fff;stroke-opacity:.55;stroke-width:${fx(w * 0.16)};stroke-linecap:round"/>` +
    // a window, and the roof
    `<path d="M${fx(-tw * 0.07)} ${fx(-th * 0.885)}v${fx(-th * 0.045)}a${fx(tw * 0.07)} ${fx(tw * 0.07)} 0 0 1 ${fx(tw * 0.14)} 0v${fx(th * 0.045)}Z" style="fill:#7a5a62"/>` +
    `<g transform="translate(0 ${fx(-th)})">${cone(tw * 0.86, th * 0.16, 6, FAIR[0])}${scallops(tw * 0.86, 8, th * 0.016, FAIR[0])}</g>`
  );
}

/** One of the big wheel's cars, in the colour c, in a 24 x 30 box, hanging from the middle of its top. */
const wheelCar = (c) =>
  '<svg viewBox="0 0 24 30" style="width:100%;height:100%">' +
  '<path d="M12 0V7" style="stroke:#c79aa6;stroke-width:1.4"/>' +
  `<path d="M3 13C3 8 7 6 12 6C17 6 21 8 21 13Z" style="fill:${mix(c, '#ffffff', 0.3)}"/>` +
  `<path d="M3.5 19H20.5V25C20.5 27.5 18.5 29 16 29H8C5.5 29 3.5 27.5 3.5 25Z" style="fill:${c}"/>` +
  '<path d="M4.5 13V19M19.5 13V19M12 13V19" style="stroke:#c79aa6;stroke-width:1.2"/>' +
  '</svg>';

/**
 * The big wheel, R from its hub at (x, y) to its rim, going round in `secs`
 * seconds: rim, spokes and bracing turn as one piece; each car hangs from the
 * rim and turns the other way at the same rate, so it stays upright.
 */
function bigWheel(x, y, R, secs) {
  const cars = 10;
  let d = '';
  let brace = '';
  for (let i = 0; i < cars; i++) {
    const a = (i / cars) * Math.PI * 2;
    const b = ((i + 0.5) / cars) * Math.PI * 2;
    const c = ((i + 1) / cars) * Math.PI * 2;
    d += `M0 0L${fx(Math.cos(a) * R * 0.96)} ${fx(Math.sin(a) * R * 0.96)}`;
    brace += `M${fx(Math.cos(a) * R * 0.96)} ${fx(Math.sin(a) * R * 0.96)}L${fx(Math.cos(b) * R * 0.76)} ${fx(Math.sin(b) * R * 0.76)}L${fx(Math.cos(c) * R * 0.96)} ${fx(Math.sin(c) * R * 0.96)}`;
  }
  let inner =
    `<svg viewBox="${fx(-R)} ${fx(-R)} ${fx(R * 2)} ${fx(R * 2)}" style="position:absolute;inset:0;width:100%;height:100%">` +
    `<path d="${d}" style="stroke:#f3a9b8;stroke-width:${fx(Math.max(1, R * 0.014))}"/>` +
    `<path d="${brace}" style="fill:none;stroke:#f3a9b8;stroke-width:${fx(Math.max(1, R * 0.011))};stroke-linejoin:round"/>` +
    `<circle r="${fx(R * 0.96)}" style="fill:none;stroke:#ee7f95;stroke-width:${fx(Math.max(1.5, R * 0.03))}"/>` +
    `<circle r="${fx(R * 0.76)}" style="fill:none;stroke:#f3a9b8;stroke-width:${fx(Math.max(1, R * 0.014))}"/>` +
    `<circle r="${fx(R * 0.3)}" style="fill:none;stroke:#f3a9b8;stroke-width:${fx(Math.max(1, R * 0.014))}"/>` +
    '</svg>';
  const cs = R * 0.24; // a car's width
  for (let i = 0; i < cars; i++) {
    const a = (i / cars) * Math.PI * 2;
    inner += `<div class="bg-spin-rev bf-car" style="left:${fx(R + Math.cos(a) * R * 0.96 - cs / 2)}px;top:${fx(R + Math.sin(a) * R * 0.96)}px;width:${fx(cs)}px;height:${fx(cs * 1.25)}px;--d:${secs}s">${wheelCar(FAIR[i % FAIR.length])}</div>`;
  }
  return el(
    'bg-spin bf-wheel',
    {
      left: `${fx(x - R)}px`,
      top: `${fx(y - R)}px`,
      width: `${fx(R * 2)}px`,
      height: `${fx(R * 2)}px`,
      '--d': `${secs}s`,
    },
    inner
  );
}

/** What the big wheel stands on: its legs from the hub at (x, y) to the ground, and its hub. */
const wheelLegs = (x, y, R, ground) =>
  `<path d="M${fx(x)} ${fx(y)}L${fx(x - R * 0.52)} ${fx(ground)}M${fx(x)} ${fx(y)}L${fx(x + R * 0.52)} ${fx(ground)}" style="stroke:#9db7c6;stroke-width:${fx(Math.max(2, R * 0.045))};stroke-linecap:round"/>` +
  `<path d="M${fx(x - R * 0.3)} ${fx(y + (ground - y) * 0.58)}H${fx(x + R * 0.3)}" style="stroke:#9db7c6;stroke-width:${fx(Math.max(1.5, R * 0.03))}"/>` +
  `<rect x="${fx(x - R * 0.66)}" y="${fx(ground - R * 0.025)}" width="${fx(R * 1.32)}" height="${fx(R * 0.08)}" rx="${fx(R * 0.02)}" style="fill:#8fa9b8"/>` +
  `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(R * 0.09)}" style="fill:${FAIR[3]};stroke:#d9a53a;stroke-width:${fx(Math.max(1, R * 0.02))}"/>`;

/** A pennant `w` px long on its pole at (x, y), flying. */
const pennant = (x, y, w, c, secs, delay = 0) =>
  sprite('bf-flag', x, y, w, w * 0.6, '0 0 20 12', `<path d="M0 0L20 5L0 11Z" style="fill:${c}"/>`, {
    '--d': `${fx(secs)}s`,
    '--delay': `${fx(delay)}s`,
  });

/** Bulbs in two sets that light by turns: [x, y, radius] each. */
function bulbs(list) {
  let h = '';
  for (let set = 0; set < 2; set++) {
    const dots = list
      .filter((_, i) => i % 2 === set)
      .map(([x, y, size]) => `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(Math.max(1.2, size))}"/>`);
    h += `<svg class="bg-full bf-bulbs" style="--delay:${set ? -0.7 : 0}s"><g style="fill:#fff3b8;stroke:#e9b13c;stroke-width:.8">${dots.join('')}</g></svg>`;
  }
  return h;
}

/** Where the bulbs go along the edge of the roundabout's roof (see roundabout()). */
const roofBulbs = (x, y, cw) =>
  Array.from({ length: 14 }, (_, i) => [
    x - cw * 0.54 + ((i + 0.5) / 14) * cw * 1.08,
    y - cw * 0.5117,
    cw * 0.011,
  ]);
/** ...and round the big wheel's hub. */
const hubBulbs = (x, y, R) =>
  Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    return [x + Math.cos(a) * R * 0.15, y + Math.sin(a) * R * 0.15, R * 0.016];
  });

/** The roundabout, `cw` px wide, standing at (x, y): its still parts, the horses going up and down their poles, then the roof over them. */
function roundabout(x, y, cw) {
  const ch = cw * 0.86; // its height
  let h = screen(
    `<ellipse cx="${fx(x)}" cy="${fx(y + cw * 0.02)}" rx="${fx(cw * 0.56)}" ry="${fx(cw * 0.05)}" style="fill:#9fca8a"/>` +
      // the deck, and the step up to it
      `<rect x="${fx(x - cw * 0.5)}" y="${fx(y - cw * 0.05)}" width="${fx(cw)}" height="${fx(cw * 0.06)}" rx="${fx(cw * 0.02)}" style="fill:${FAIR[1]}"/>` +
      `<rect x="${fx(x - cw * 0.46)}" y="${fx(y - cw * 0.085)}" width="${fx(cw * 0.92)}" height="${fx(cw * 0.04)}" style="fill:#2a9a98"/>` +
      // the middle: a drum painted in panels
      `<rect x="${fx(x - cw * 0.11)}" y="${fx(y - ch * 0.62)}" width="${fx(cw * 0.22)}" height="${fx(ch * 0.62 - cw * 0.085)}" style="fill:#fff3dc"/>` +
      `<path d="M${fx(x - cw * 0.04)} ${fx(y - ch * 0.62)}V${fx(y - cw * 0.085)}M${fx(x + cw * 0.04)} ${fx(y - ch * 0.62)}V${fx(y - cw * 0.085)}" style="stroke:${FAIR[2]};stroke-width:${fx(cw * 0.022)}"/>`
  );
  const hw = cw * 0.2;
  [-0.36, -0.14, 0.14, 0.36].forEach((o, i) => {
    const px = x + cw * o;
    // the pole (still), and the horse on it
    h += el('bf-pole', {
      left: `${fx(px - cw * 0.006)}px`,
      top: `${fx(y - ch * 0.62)}px`,
      width: `${fx(Math.max(1.5, cw * 0.012))}px`,
      height: `${fx(ch * 0.62 - cw * 0.085)}px`,
    });
    h += sprite(
      'bf-gallop',
      px - hw * 0.5,
      y - ch * 0.44,
      hw,
      hw * 0.75,
      '0 0 40 30',
      horse(FAIR[(i * 2 + 1) % FAIR.length]),
      {
        '--dy': `${fx(-ch * 0.12)}px`,
        '--d': `${fx(2.6 + (i % 2) * 0.5)}s`,
        '--delay': `${fx(-i * 0.9)}s`,
      }
    );
  });
  return (
    h +
    screen(
      `<g transform="translate(${fx(x)} ${fx(y - ch * 0.62)})">${cone(cw * 1.08, ch * 0.3, 10, FAIR[0])}` +
        `<rect x="${fx(-cw * 0.54)}" y="0" width="${fx(cw * 1.08)}" height="${fx(ch * 0.05)}" style="fill:${FAIR[3]}"/>` +
        `<g transform="translate(0 ${fx(ch * 0.05)})">${scallops(cw * 1.08, 14, ch * 0.04, FAIR[0])}</g>` +
        `<path d="M0 ${fx(-ch * 0.3)}v${fx(-ch * 0.1)}" style="stroke:#b9a48c;stroke-width:${fx(Math.max(1, cw * 0.012))};stroke-linecap:round"/>` +
        `<circle cy="${fx(-ch * 0.3)}" r="${fx(cw * 0.022)}" style="fill:${FAIR[3]}"/></g>`
    ) +
    pennant(x, y - ch * 1.02, cw * 0.118, FAIR[1], 1.1)
  );
}

/**
 * A string of bunting from (x0, y0) to (x1, y1) that hangs `sag` lower in the
 * middle, with `n` small flags along it in the fair's colours, each hanging
 * point down from its place on the string, 2 `s` px wide.
 */
function bunting(x0, y0, x1, y1, sag, n, s) {
  const [cx, cy] = [(x0 + x1) / 2, (y0 + y1) / 2 + sag * 2];
  let g = `<path d="M${fx(x0)} ${fx(y0)}Q${fx(cx)} ${fx(cy)} ${fx(x1)} ${fx(y1)}" style="fill:none;stroke:#c9b79f;stroke-width:${fx(Math.max(1.2, s * 0.1))}"/>`;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const u = 1 - t;
    const x = u * u * x0 + 2 * u * t * cx + t * t * x1;
    const y = u * u * y0 + 2 * u * t * cy + t * t * y1;
    g += `<path d="M${fx(x - s)} ${fx(y)}h${fx(s * 2)}l${fx(-s)} ${fx(s * 2.2)}Z" style="fill:${FAIR[i % FAIR.length]}"/>`;
  }
  return g;
}

/** A picket fence along the bottom of a W x H px box. M sets how big its pickets are. */
function picketFence(W, H, M) {
  let d = '';
  const y0 = H - M * 0.035;
  for (let x = M * 0.02; x < W; x += M * 0.055)
    d += `M${fx(x)} ${fx(H)}V${fx(y0)}l${fx(M * 0.011)} ${fx(-M * 0.014)}l${fx(M * 0.011)} ${fx(M * 0.014)}V${fx(H)}Z`;
  return (
    `<path d="M0 ${fx(H - M * 0.016)}H${fx(W)}" style="stroke:#e3d3bb;stroke-width:${fx(M * 0.008)}"/>` +
    `<path d="${d}" style="fill:#fffaf0;stroke:#dcc8aa;stroke-width:${fx(Math.max(1, M * 0.0015))}"/>`
  );
}

/** Fairground: a fair on a summer afternoon: a big wheel turning, a roundabout with its horses rising and falling, striped tents, bunting and strings of bulbs. */
function fairground(r) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const gy = H - Math.max(M * 0.16, H * 0.12); // the ground
  layout.fairGround = gy;

  // ---- far off: soft hills, and small tents on them ----
  let art = '';
  {
    const pts = [];
    for (let i = 0; i <= 8; i++) pts.push([(W * i) / 8, gy - M * between(r, 0.04, 0.12)]);
    let d = `M0 ${fx(H)}V${fx(pts[0][1])}`;
    for (let i = 1; i < pts.length; i++) {
      const mx = (pts[i - 1][0] + pts[i][0]) / 2;
      d += `C${fx(mx)} ${fx(pts[i - 1][1])} ${fx(mx)} ${fx(pts[i][1])} ${fx(pts[i][0])} ${fx(pts[i][1])}`;
    }
    art += `<path d="${d}V${fx(H)}Z" style="fill:#d9ecc8"/>`;
    for (let i = 0; i < Math.round(W / (M * 0.3)); i++) {
      const s = M * between(r, 0.05, 0.08);
      art += `<g style="opacity:.55">${put(tent(s, s * 0.9, pick(r, FAIR)), W * between(r, 0.04, 0.96), gy - M * between(r, 0.02, 0.07), 1)}</g>`;
    }
  }
  // the ground: trodden grass, and a path of pale gravel across it
  art +=
    `<path d="M0 ${fx(gy)}C${fx(W * 0.3)} ${fx(gy - M * 0.012)} ${fx(W * 0.7)} ${fx(gy + M * 0.012)} ${fx(W)} ${fx(gy)}V${fx(H)}H0Z" style="fill:#bfe0a4"/>` +
    `<path d="M0 ${fx(gy + (H - gy) * 0.5)}C${fx(W * 0.3)} ${fx(gy + (H - gy) * 0.36)} ${fx(W * 0.7)} ${fx(gy + (H - gy) * 0.62)} ${fx(W)} ${fx(gy + (H - gy) * 0.46)}V${fx(H)}H0Z" style="fill:#f3e6cf"/>`;

  // ---- where things stand ----
  const R = Math.min(M * (wide ? 0.36 : 0.4), (gy - Math.max(M * 0.12, H * 0.1)) * 0.46); // the big wheel's radius
  const hub = [wide ? W * 0.27 : W * 0.37, gy - R - M * 0.09];
  const cw = M * 0.38; // the roundabout's width
  const round = [wide ? W * 0.6 : Math.min(W * 0.74, W - cw * 0.52), gy + (H - gy) * 0.3];
  layout.fairWheel = hub;

  // tents behind the rides
  const tents = wide
    ? [
        [W * 0.44, M * 0.3, FAIR[1]],
        [W * 0.85, M * 0.34, FAIR[0]],
        [W * 0.06, M * 0.24, FAIR[4]],
      ]
    : [
        [W * 0.9, M * 0.3, FAIR[0]],
        [W * 0.08, M * 0.24, FAIR[1]],
      ];
  const flags = []; // [x, y, colour]: the pennants, pieces of their own so they can fly
  tents.forEach(([x, s, c]) => {
    art += put(tent(s, s * 0.95, c), x, gy + M * 0.012, 1);
    flags.push([x, gy + M * 0.012 - s * 0.95 * 1.02, c]);
  });
  // a helter-skelter
  const tower = [wide ? W * 0.74 : W * 0.63, M * (wide ? 0.46 : 0.56)];
  art += put(helterSkelter(M * 0.13, tower[1]), tower[0], gy + M * 0.012, 1);
  flags.push([tower[0], gy + M * 0.012 - tower[1] * 1.17, FAIR[0]]);

  // ---- now the layers, back to front ----
  let h = el('bg-glow', { background: 'linear-gradient(#dcf0f6, #eef6ee 46%, #fff5e4 78%)' });
  // clouds
  for (let i = 0; i < 3; i++) {
    const cwd = between(r, 30, 50);
    let puffs = '';
    for (let k = 0; k < 5; k++)
      puffs += `<ellipse cx="${fx(15 + k * 17.5)}" cy="${fx(14 - (k % 2) * 5)}" rx="${fx(between(r, 12, 18))}" ry="${fx(between(r, 5, 8))}"/>`;
    h += el(
      'bg-shape bg-float',
      {
        left: `${fx(between(r, -8, 70))}%`,
        top: `${fx(between(r, 8, 36))}%`,
        width: `${fx(cwd)}vmin`,
        height: `${fx(cwd * 0.22)}vmin`,
        '--dx': `${fx(between(r, 14, 26) * (i % 2 ? -1 : 1))}vmin`,
        '--dy': '0vmin',
        '--d': `${fx(between(r, 50, 80))}s`,
        '--delay': `${fx(-r() * 60)}s`,
      },
      `<svg viewBox="0 0 100 22" preserveAspectRatio="none"><g style="fill:#fff;opacity:.9">${puffs}</g></svg>`
    );
  }
  h += screen(art);
  h += bigWheel(hub[0], hub[1], R, 90) + screen(wheelLegs(hub[0], hub[1], R, gy + M * 0.02));
  // the pennants on the tents, flying
  flags.forEach(([x, y, c], i) => {
    h += pennant(x, y, M * 0.045, c, between(r, 0.9, 1.4), -i * 0.37);
  });
  h += roundabout(round[0], round[1], cw);
  h += bulbs([...roofBulbs(round[0], round[1], cw), ...hubBulbs(hub[0], hub[1], R)]);
  // bunting, looped across the top corners
  {
    const s = M * 0.022;
    const top = Math.max(M * 0.16, H * 0.12);
    // ...and from the top of the helter-skelter down to either side
    const peak = [tower[0], gy + M * 0.012 - tower[1] * 1.16];
    // one string from the top of the helter-skelter out to (x1, y1), with as
    // many flags as its length has room for
    const run = (x1, y1) =>
      bunting(
        peak[0],
        peak[1],
        x1,
        y1,
        M * 0.03,
        Math.round(Math.hypot(x1 - peak[0], y1 - peak[1]) / (M * 0.075)),
        s
      );
    const n = Math.round((W * 0.5) / (M * 0.07));
    h += screen(
      bunting(-M * 0.02, top, W * 0.5, top - M * 0.04, M * 0.07, n, s) +
        bunting(W * 0.5, top - M * 0.04, W + M * 0.02, top + M * 0.01, M * 0.07, n, s) +
        run(W + M * 0.02, gy - M * 0.3) +
        run(peak[0] - Math.min(W * 0.5, M * 0.7), gy - M * 0.16)
    );
  }
  h += screen(picketFence(W, H, M));
  return h;
}

/** Win: confetti bursts up from both sides and falls, streamers fly, and every bulb is lit (the wheel and the horses race). */
function fairgroundWin(r, W, H) {
  const M = Math.min(W, H);
  let h = '';
  const paper = [...FAIR, '#ffffff', '#7fc8f0'];
  // each burst of confetti is one piece: paper squares that fly out, turn, and fall
  for (let i = 0; i < 9; i++) {
    const left = i % 2 === 0;
    const bits = [];
    const reach = M * between(r, 0.34, 0.6);
    for (let k = 0; k < 16; k++) {
      const a = between(r, -0.75, 0.75);
      const d = reach * between(r, 0.2, 1);
      const c = pick(r, paper);
      const s = M * between(r, 0.014, 0.03);
      bits.push([
        Math.sin(a) * d,
        -Math.cos(a) * d,
        s,
        k % 3 ? `linear-gradient(${c}, ${c})` : dot(c, '255, 255, 255', 0),
      ]);
    }
    h += cluster(
      'bf-pop',
      left ? W * between(r, 0, 0.25) : W * between(r, 0.75, 1),
      H * between(r, 0.6, 0.98),
      bits,
      {
        '--lean': deg((left ? 1 : -1) * between(r, 8, 30)),
        '--fall': `${fx(M * between(r, 0.12, 0.3))}px`,
        '--d': `${fx(between(r, 2.4, 3.2))}s`,
        '--t': `${fx(0.1 + i * 0.2 + r() * 0.15)}s`,
      }
    );
  }
  // streamers: ribbons thrown across the top
  for (let i = 0; i < 5; i++) {
    const sw = M * between(r, 0.4, 0.7);
    const c = FAIR[i % FAIR.length];
    h += el(
      'bf-streamer',
      {
        left: `${fx(W * between(r, 0, 0.6))}px`,
        top: `${fx(H * between(r, 0.05, 0.4))}px`,
        width: `${fx(sw)}px`,
        height: `${fx(sw * 0.2)}px`,
        '--a': deg(between(r, -25, 25)),
        '--t': `${fx(0.2 + i * 0.3)}s`,
      },
      `<svg viewBox="0 0 100 20" preserveAspectRatio="none" style="width:100%;height:100%"><path d="M0 10C10 0 18 0 28 10S46 20 56 10S74 0 84 10S96 16 100 10" style="fill:none;stroke:${c};stroke-width:2.6;stroke-linecap:round"/></svg>`
    );
  }
  return h;
}

// ======================================================================
// Clockwork
// ======================================================================

// What a wheel is cut from: [the metal, its lit edge, its shaded edge].
const BRASS = ['#d6a84b', '#f1d489', '#9c7526'];
const COPPER = ['#cf8259', '#efb08c', '#96583a'];
const STEEL = ['#93a8ad', '#cbd8da', '#5f7379'];
const BRONZE = ['#7d8a6a', '#a3ae8c', '#4f5a45'];
// The plate everything is mounted on (the theme's background).
const PLATE = '#1d3835';

/**
 * A gear wheel centred on (0, 0) with n teeth. Its size follows from n (every
 * wheel has teeth of the same size, `pitch` from one to the next, or they
 * wouldn't mesh). Big wheels are cut away between their arms.
 */
function gear(n, pitch, tone) {
  const rp = (n * pitch) / (Math.PI * 2); // where its teeth meet another wheel's
  const m = pitch / Math.PI;
  const ro = rp + m * 0.95;
  const rr = rp - m * 1.15;
  const step = (Math.PI * 2) / n;
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = i * step;
    // a point of this tooth's outline: `rad` out from the middle, `off` of a
    // tooth's width round from the tooth's centre line
    const pt = (rad, off) => `${fx(Math.cos(a + off * step) * rad)} ${fx(Math.sin(a + off * step) * rad)}`;
    d += `${i ? 'L' : 'M'}${pt(rr, -0.27)}L${pt(ro, -0.13)}L${pt(ro, 0.13)}L${pt(rr, 0.27)}`;
  }
  let s = `<path d="${d}Z" style="fill:${tone[0]};stroke:${tone[2]};stroke-width:${fx(Math.max(0.6, m * 0.12))};stroke-linejoin:round"/>`;
  s += `<circle r="${fx(rr - m * 0.5)}" style="fill:none;stroke:${tone[1]};stroke-opacity:.7;stroke-width:${fx(Math.max(0.6, m * 0.14))}"/>`;
  if (n >= 18) {
    // the windows between the arms: the plate shows through
    const arms = n >= 34 ? 6 : n >= 24 ? 5 : 4;
    const r0 = rp * 0.3;
    const r1 = rr - m * 1.5;
    const gapA = 0.22; // half an arm's width, as an angle at the rim
    let win = '';
    for (let k = 0; k < arms; k++) {
      const a0 = (k / arms) * Math.PI * 2 + gapA;
      const a1 = ((k + 1) / arms) * Math.PI * 2 - gapA;
      const b0 = (k / arms) * Math.PI * 2 + gapA * (r1 / r0) * 0.55;
      const b1 = ((k + 1) / arms) * Math.PI * 2 - gapA * (r1 / r0) * 0.55;
      win +=
        `M${fx(Math.cos(a0) * r1)} ${fx(Math.sin(a0) * r1)}A${fx(r1)} ${fx(r1)} 0 0 1 ${fx(Math.cos(a1) * r1)} ${fx(Math.sin(a1) * r1)}` +
        `L${fx(Math.cos(b1) * r0)} ${fx(Math.sin(b1) * r0)}A${fx(r0)} ${fx(r0)} 0 0 0 ${fx(Math.cos(b0) * r0)} ${fx(Math.sin(b0) * r0)}Z`;
    }
    s += `<path d="${win}" style="fill:${PLATE};stroke:${tone[2]};stroke-width:${fx(Math.max(0.6, m * 0.12))};stroke-linejoin:round"/>`;
  }
  // the hub, and the steel arbor through it
  s +=
    `<circle r="${fx(Math.max(m * 1.5, rp * 0.2))}" style="fill:${tone[1]};stroke:${tone[2]};stroke-width:${fx(Math.max(0.6, m * 0.12))}"/>` +
    `<circle r="${fx(Math.max(m * 0.6, rp * 0.075))}" style="fill:#dfe7ea;stroke:#55656b;stroke-width:${fx(Math.max(0.5, m * 0.1))}"/>`;
  return s;
}

/** A screw head, R across, centred on (x, y): blued steel with a slot. */
const screw = (x, y, R, turn) =>
  `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(R)}" style="fill:#5f7fa8;stroke:#2c3f5c;stroke-width:${fx(Math.max(0.6, R * 0.14))}"/>` +
  `<path transform="rotate(${fx(turn)} ${fx(x)} ${fx(y)})" d="M${fx(x - R * 0.8)} ${fx(y)}h${fx(R * 1.6)}" style="stroke:#22314a;stroke-width:${fx(Math.max(0.8, R * 0.22))}"/>`;

/** A jewel bearing, R across, centred on (x, y): a ruby in a gold setting. */
const jewel = (x, y, R) =>
  `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(R)}" style="fill:#e0b85a;stroke:#9c7526;stroke-width:${fx(Math.max(0.5, R * 0.12))}"/>` +
  `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(R * 0.62)}" style="fill:#d2315a"/>` +
  `<circle cx="${fx(x - R * 0.2)}" cy="${fx(y - R * 0.22)}" r="${fx(R * 0.18)}" style="fill:#ffb3c6"/>`;

// A cuckoo's house, about (0, 0), 100 across and 116 tall: copper, brass and a
// slate roof. Its doors are pieces of their own, shut and open.
const CUCKOO_HOUSE =
  '<path d="M-34 -20L0 -48L34 -20V44H-34Z" style="fill:#96583a"/><path d="M8 -41.4L34 -20V44H8Z" style="fill:#7d4730"/>' +
  '<path d="M-28 -14.6V38H28V-14.6L0 -38Z" style="fill:none;stroke:#cf8259;stroke-width:1.6;stroke-linejoin:round"/>' +
  // the roof, its slates and its finial
  '<path d="M0 -62L50 -21L43.4 -13L0 -48.6L-43.4 -13L-50 -21Z" style="fill:#4d6f86"/><path d="M0 -62L50 -21L43.4 -13L0 -48.6Z" style="fill:#3b5870"/><path d="M-40 -23.6L-35 -17.6M-29 -32.8L-24 -26.8M-18 -42L-13 -36M-7.4 -50.8L-3 -45.4M7.4 -50.8L3 -45.4M18 -42L13 -36M29 -32.8L24 -26.8M40 -23.6L35 -17.6" style="stroke:#243a4c;stroke-opacity:.6;stroke-width:1.4;stroke-linecap:round"/>' +
  '<circle cy="-62" r="4.6" style="fill:#d6a84b"/><circle cx="-1.4" cy="-63.4" r="1.4" style="fill:#fff3cf"/>' +
  // a round window in the gable, and the arch round the doors
  '<circle cy="-27.4" r="5.6" style="fill:#d2315a;stroke:#d6a84b;stroke-width:2"/><path d="M-3 -29Q-2 -31.4 .6 -31.2" style="fill:none;stroke:#ffb3c6;stroke-width:1.3;stroke-linecap:round"/>' +
  '<path d="M-20.4 30V2A20.4 20.4 0 0 1 20.4 2V30Z" style="fill:#d6a84b"/><path d="M-16 30V2A16 16 0 0 1 16 2V30Z" style="fill:#12201e"/>' +
  // the ledge under them
  '<path d="M-40 38H40L36 48H-36Z" style="fill:#d6a84b"/><path d="M-40 38H40L38.8 41H-38.8Z" style="fill:#f1d489"/><path d="M-24 48L-20 55H20L24 48Z" style="fill:#9c7526"/><path d="M-24 30H24V33.6H-24Z" style="fill:#f1d489"/>';
const DOORS_SHUT =
  '<path d="M-16 30V2A16 16 0 0 1 -.6 -14V30Z" style="fill:#cf8259"/><path d="M16 30V2A16 16 0 0 0 .6 -14V30Z" style="fill:#b56c47"/><path d="M-12.6 26V3A12.6 12.6 0 0 1 -4 -9V26ZM12.6 26V3A12.6 12.6 0 0 0 4 -9V26Z" style="fill:none;stroke:#7d4730;stroke-width:1.3;stroke-linejoin:round"/><circle cx="-2.7" cy="10" r="1.3" style="fill:#f1d489"/><circle cx="2.7" cy="10" r="1.3" style="fill:#f1d489"/>';
const DOORS_OPEN =
  '<path d="M-16 30V2A16 16 0 0 1 16 2V30Z" style="fill:#12201e"/><path d="M-16 30V2Q-17 -4 -19 -8L-31 -4V35Z" style="fill:#cf8259"/><path d="M16 30V2Q17 -4 19 -8L31 -4V35Z" style="fill:#b56c47"/><path d="M-19 26V3L-28 4.6V30ZM19 26V3L28 4.6V30Z" style="fill:none;stroke:#7d4730;stroke-width:1.3;stroke-linejoin:round"/>';

// The cuckoo, painted wood, perched on (0, 0) and looking right, 46 long; its
// wing is a piece of its own, which flaps about (-3, -12).
const CUCKOO =
  '<path d="M-3 0L-5 6M4 0L2 6" style="stroke:#d6a84b;stroke-width:1.8;stroke-linecap:round"/>' +
  '<path d="M-13 -9L-27 -15L-28 -9.6L-24.6 -8L-26.6 -4L-12 -2.6Z" style="fill:#2f8f94"/>' +
  '<path d="M-15 -8C-15 -17 -7 -20 1 -19.6C1 -28 15 -29 16.4 -20C17 -15.6 14.6 -13 14 -9C13 -1.6 6 1.6 -2 1C-10 .6 -15 -3 -15 -8Z" style="fill:#e8604c"/>' +
  '<path d="M14 -9C13 -1.6 6 1.6 -2 1C-7 .7 -11 -1 -13.4 -3.6C-6 -2.6 4 -4 6.6 -12.6C8 -16 12.6 -16.4 15 -13.6C14.6 -12 14.2 -10.6 14 -9Z" style="fill:#fff0d2"/>' +
  '<path d="M15.4 -22.6L25.4 -21.6L15.8 -17.8Z" style="fill:#f6c955"/><path d="M15.6 -18.4L23 -16.6L14.4 -14.8Z" style="fill:#d9963a"/>' +
  '<circle cx="10.4" cy="-21" r="2.6" style="fill:#fff"/><circle cx="11" cy="-21" r="1.5" style="fill:#1a1c22"/><path d="M4 -26.6L1.4 -31.4M7.6 -27.6L6.6 -32.8" style="stroke:#e8604c;stroke-width:1.8;stroke-linecap:round"/>';
const CUCKOO_WING =
  '<path d="M4.6 -12C2 -17 -6 -17.6 -10 -12.6C-14 -8 -18 -6.6 -22 -6.6C-16 -2 -6 -2.4 0 -5.6C3 -7.2 5 -9.4 4.6 -12Z" style="fill:#3bb8b6"/><path d="M-1 -8.6Q-7 -4.6 -14 -5.2M1.4 -11.6Q-4 -8 -10.6 -8.6" style="fill:none;stroke:#1f7f84;stroke-width:1.2;stroke-linecap:round"/>';
// A note of its song, 20 x 24.
const NOTE =
  '<path d="M7.4 18.6V4.4L16.6 1.6V15.6" style="fill:none;stroke:#ffe39a;stroke-width:2.2;stroke-linejoin:round"/><path d="M7.4 4.4L16.6 1.6V5.4L7.4 8.2Z" style="fill:#ffe39a"/><ellipse cx="4.6" cy="19" rx="3.6" ry="2.7" transform="rotate(-18 4.6 19)" style="fill:#ffe39a"/><ellipse cx="13.8" cy="16" rx="3.6" ry="2.7" transform="rotate(-18 13.8 16)" style="fill:#ffe39a"/>';

/** The cuckoo's house about (x, y), `k` times its drawn size, its doors shut. */
const cuckooHouse = (x, y, k) =>
  sprite('bf-still', x - 54 * k, y - 70 * k, 108 * k, 128 * k, '-54 -70 108 128', CUCKOO_HOUSE + DOORS_SHUT);

/** The cuckoo coming out of that house on its arm and going in again, the doors standing open behind it. */
const cuckooOut = (x, y, k) =>
  sprite('bf-doors', x - 54 * k, y - 70 * k, 108 * k, 128 * k, '-54 -70 108 128', DOORS_OPEN) +
  el(
    'bf-cuckoo',
    {
      left: `${fx(x - 54 * k)}px`,
      top: `${fx(y - 70 * k)}px`,
      width: `${fx(108 * k)}px`,
      height: `${fx(128 * k)}px`,
    },
    `<svg viewBox="-54 -70 108 128"><path d="M-2 22L7 26L-2 30L7 34" style="fill:none;stroke:#cbd8da;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round"/><path d="M-14 20H16" style="stroke:#d6a84b;stroke-width:3.4;stroke-linecap:round"/><g transform="translate(0 14) scale(1.5)">${CUCKOO}</g></svg>` +
      `<svg class="bf-wing" viewBox="-54 -70 108 128"><g transform="translate(0 14) scale(1.5)">${CUCKOO_WING}</g></svg>`
  );

const SECS = 2.2; // how long a wheel takes to turn by one tooth

/**
 * Wheels that mesh, each with the one before it: the first at (x, y), and each
 * [its teeth, its metal, which way the next lies (degrees)]. A meshing wheel
 * turns the other way, faster or slower by the count of teeth, and stands a
 * half tooth round so its teeth fall in the other's gaps. Gives them back as
 * { x, y, n: its teeth, tone, rot: how it starts (degrees), rev: whether it
 * turns backwards }.
 */
function train(x, y, pitch, list) {
  const out = [];
  list.forEach(([n, tone, next], i) => {
    const g = { n, tone, x, y, rot: 0, rev: false };
    if (i) {
      const prev = out[i - 1];
      const a = (list[i - 1][2] * Math.PI) / 180;
      const d = ((prev.n + n) * pitch) / (Math.PI * 2);
      const tA = (Math.PI * 2) / prev.n;
      const tB = (Math.PI * 2) / n;
      const rotA = (prev.rot * Math.PI) / 180;
      g.x = prev.x + Math.cos(a) * d;
      g.y = prev.y + Math.sin(a) * d;
      g.rot = ((a + Math.PI - tB * (0.5 - (a - rotA) / tA)) * 180) / Math.PI;
      g.rev = !prev.rev;
    }
    out.push(g);
  });
  return out;
}

/** One of those wheels, turning in its place. */
function turning(g, pitch) {
  const R = (g.n * pitch) / (Math.PI * 2) + pitch * 0.6;
  return sprite(
    g.rev ? 'bg-spin-rev bf-gear' : 'bg-spin bf-gear',
    g.x - R,
    g.y - R,
    R * 2,
    R * 2,
    `${fx(-R)} ${fx(-R)} ${fx(R * 2)} ${fx(R * 2)}`,
    `<g transform="rotate(${fx(g.rot)})">${gear(g.n, pitch, g.tone)}</g>`,
    { '--d': `${fx(g.n * SECS)}s` }
  );
}

/** A pendulum hung from (x, y), slow and heavy: `len` px down to the middle of its bob, which is about `bob` px out from there to its edge, on a rod `thick` px wide. */
const pendulum = (x, y, len, bob, thick) =>
  sprite(
    'bf-pendulum',
    x - bob,
    y,
    bob * 2,
    len + bob,
    `${fx(-bob)} 0 ${fx(bob * 2)} ${fx(len + bob)}`,
    `<path d="M0 0V${fx(len)}" style="stroke:#8b6d2c;stroke-width:${fx(Math.max(2, thick))}"/>` +
      `<circle cy="${fx(len)}" r="${fx(bob * 0.86)}" style="fill:#b8903c;stroke:#8b6d2c;stroke-width:${fx(bob * 0.073)}"/>` +
      `<circle cy="${fx(len)}" r="${fx(bob * 0.6)}" style="fill:none;stroke:#d9bb6c;stroke-opacity:.7;stroke-width:${fx(bob * 0.055)}"/>` +
      `<circle cx="${fx(-bob * 0.26)}" cy="${fx(len - bob * 0.3)}" r="${fx(bob * 0.14)}" style="fill:#f1dc9c;fill-opacity:.55"/>`,
    { '--d': '2.6s' }
  );

/** The escapement of a clock about (ex, ey): the escape wheel, `er` px out to its teeth, let go one tooth at a time by the anchor rocking over it. */
function escapement(ex, ey, er) {
  let h = '';
  const teeth = 15;
  let d = '';
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    const b = a + (Math.PI * 2) / teeth;
    // a tooth leaning forward, like a wave
    d += `${i ? 'L' : 'M'}${fx(Math.cos(a) * er * 0.72)} ${fx(Math.sin(a) * er * 0.72)}L${fx(Math.cos(a + 0.28) * er)} ${fx(Math.sin(a + 0.28) * er)}L${fx(Math.cos(b - 0.06) * er * 0.72)} ${fx(Math.sin(b - 0.06) * er * 0.72)}`;
  }
  h += sprite(
    'bf-escape',
    ex - er,
    ey - er,
    er * 2,
    er * 2,
    `${fx(-er)} ${fx(-er)} ${fx(er * 2)} ${fx(er * 2)}`,
    `<path d="${d}Z" style="fill:${STEEL[0]};stroke:${STEEL[2]};stroke-width:${fx(Math.max(0.6, er * 0.02))};stroke-linejoin:round"/>` +
      `<circle r="${fx(er * 0.5)}" style="fill:${PLATE};stroke:${STEEL[2]};stroke-width:${fx(er * 0.03)}"/>` +
      `<path d="M${fx(-er * 0.5)} 0H${fx(er * 0.5)}M0 ${fx(-er * 0.5)}V${fx(er * 0.5)}" style="stroke:${STEEL[0]};stroke-width:${fx(er * 0.09)}"/>` +
      `<circle r="${fx(er * 0.12)}" style="fill:#dfe7ea;stroke:#55656b;stroke-width:${fx(er * 0.02)}"/>`,
    { '--d': `${teeth * 1.3}s` }
  );
  // the anchor, astride the top of the wheel
  const ah = er * 1.3;
  h += sprite(
    'bf-anchor',
    ex - er * 1.1,
    ey - er * 1.75,
    er * 2.2,
    ah,
    `${fx(-er * 1.1)} ${fx(-ah * 0.5)} ${fx(er * 2.2)} ${fx(ah)}`,
    `<path d="M${fx(-er * 0.95)} ${fx(ah * 0.42)}L${fx(-er * 0.8)} ${fx(ah * 0.02)}Q0 ${fx(-ah * 0.36)} ${fx(er * 0.8)} ${fx(ah * 0.02)}L${fx(er * 0.95)} ${fx(ah * 0.42)}L${fx(er * 0.68)} ${fx(ah * 0.36)}L${fx(er * 0.6)} ${fx(ah * 0.12)}Q0 ${fx(-ah * 0.12)} ${fx(-er * 0.6)} ${fx(ah * 0.12)}L${fx(-er * 0.68)} ${fx(ah * 0.36)}Z" style="fill:${BRASS[0]};stroke:${BRASS[2]};stroke-width:${fx(Math.max(0.6, er * 0.025))};stroke-linejoin:round"/>` +
      `<circle cy="${fx(-ah * 0.1)}" r="${fx(er * 0.13)}" style="fill:#d2315a;stroke:#9c7526;stroke-width:${fx(er * 0.03)}"/>`,
    { 'transform-origin': `50% ${fx(((ah * 0.4) / ah) * 100)}%`, '--d': '1.3s' }
  );
  return h;
}

/** A balance wheel about (bx, by), `br` px out to its rim, swinging on its hairspring. */
function balance(bx, by, br) {
  let h = '';
  // the spring, coiled at its middle: twelve curves to a turn, each bent
  // towards a point a little outside it
  let spring = `M${fx(br * 0.1)} 0`;
  for (let i = 1; i <= 54; i++) {
    /** A point of the spring, `n` curves along it and `out` times as far from the middle. */
    const at = (n, out) => {
      const a = (n / 12) * Math.PI * 2;
      const rad = br * (0.1 + (n / 54) * 0.42) * out;
      return `${fx(Math.cos(a) * rad)} ${fx(Math.sin(a) * rad)}`;
    };
    spring += `Q${at(i - 0.5, 1 / Math.cos(Math.PI / 12))} ${at(i, 1)}`;
  }
  // the wheel: a rim on three arms
  h += sprite(
    'bf-balance',
    bx - br,
    by - br,
    br * 2,
    br * 2,
    `${fx(-br)} ${fx(-br)} ${fx(br * 2)} ${fx(br * 2)}`,
    `<circle r="${fx(br * 0.9)}" style="fill:none;stroke:${BRASS[0]};stroke-width:${fx(br * 0.11)}"/>` +
      `<circle r="${fx(br * 0.955)}" style="fill:none;stroke:${BRASS[2]};stroke-width:${fx(Math.max(0.6, br * 0.012))}"/>` +
      [0, 120, 240]
        .map(
          (a) =>
            `<path transform="rotate(${a})" d="M0 0V${fx(-br * 0.86)}" style="stroke:${BRASS[0]};stroke-width:${fx(br * 0.07)}"/>`
        )
        .join('') +
      [30, 90, 150, 210, 270, 330]
        .map(
          (a) =>
            `<circle transform="rotate(${a})" cy="${fx(-br * 0.9)}" r="${fx(br * 0.05)}" style="fill:${BRASS[1]};stroke:${BRASS[2]};stroke-width:.6"/>`
        )
        .join('') +
      `<circle r="${fx(br * 0.09)}" style="fill:#d2315a;stroke:#9c7526;stroke-width:${fx(br * 0.02)}"/>`,
    { '--d': '1.3s' }
  );
  h += sprite(
    'bf-spring',
    bx - br * 0.56,
    by - br * 0.56,
    br * 1.12,
    br * 1.12,
    `${fx(-br * 0.56)} ${fx(-br * 0.56)} ${fx(br * 1.12)} ${fx(br * 1.12)}`,
    `<path d="${spring}" style="fill:none;stroke:#7fa6d9;stroke-width:${fx(Math.max(0.8, br * 0.016))}"/>`,
    { '--d': '1.3s' }
  );
  return h;
}

/** A dial about (dx, dy), `dr` px out to its rim, at a little after ten: the seconds hand ticks round it, the others creep. */
function dial(dx, dy, dr) {
  let h = '';
  let marks = '';
  for (let i = 0; i < 60; i++) {
    const five = i % 5 === 0;
    marks += `<path transform="rotate(${i * 6})" d="M0 ${fx(-dr * 0.8)}V${fx(-dr * (five ? 0.66 : 0.74))}" style="stroke:${five ? BRASS[1] : BRASS[2]};stroke-width:${fx(Math.max(0.8, dr * (five ? 0.03 : 0.014)))}"/>`;
  }
  h += sprite(
    'bf-still',
    dx - dr,
    dy - dr,
    dr * 2,
    dr * 2,
    `${fx(-dr)} ${fx(-dr)} ${fx(dr * 2)} ${fx(dr * 2)}`,
    `<circle r="${fx(dr * 0.94)}" style="fill:#16302d;stroke:${BRASS[0]};stroke-width:${fx(dr * 0.09)}"/>` +
      `<circle r="${fx(dr * 0.985)}" style="fill:none;stroke:${BRASS[2]};stroke-width:${fx(Math.max(0.6, dr * 0.014))}"/>` +
      marks
  );
  // one of its hands: `len` of the dial's radius long and `w` of
  // it thick, turning once every `secs` seconds from `from` degrees (`cls` is
  // the kind of turning: smooth, or in ticks). It's drawn at `from` already, so
  // the clock tells a time when nothing moves, too.
  const hand = (cls, len, w, colour, secs, from) =>
    sprite(
      cls,
      dx - dr,
      dy - dr,
      dr * 2,
      dr * 2,
      `${fx(-dr)} ${fx(-dr)} ${fx(dr * 2)} ${fx(dr * 2)}`,
      `<path transform="rotate(${from})" d="M0 ${fx(dr * 0.16)}V${fx(-dr * len)}" style="stroke:${colour};stroke-width:${fx(Math.max(1, dr * w))};stroke-linecap:round"/><circle r="${fx(dr * 0.06)}" style="fill:${colour}"/>`,
      { '--d': `${secs}s` }
    );
  h +=
    hand('bg-spin bf-hand', 0.4, 0.075, BRASS[1], 9360, 305) +
    hand('bg-spin bf-hand', 0.6, 0.05, BRASS[1], 780, 60) +
    hand('bf-second', 0.72, 0.022, '#e8785a', 78, 210);
  return h;
}

/** Clockwork: the works of a great clock: brass wheels turning each other, the escapement ticking, a balance swinging, a pendulum, and a cuckoo's house. */
function clockwork(r) {
  const { W, H, M, wide } = view();
  const pitch = M * 0.03; // from one tooth to the next, on every wheel
  /** Where the teeth of a wheel of `n` teeth meet another wheel's: how far out from its middle. */
  const rp = (n) => (n * pitch) / (Math.PI * 2);

  // ---- the plate: engine-turned circles, bridges screwed down over it ----
  let art = '';
  {
    let rings = '';
    const spots = [
      [W * 0.5, H * 0.46, M * 0.62],
      [W * 0.1, H * 0.2, M * 0.4],
      [W * 0.92, H * 0.78, M * 0.44],
    ];
    spots.forEach(([x, y, R]) => {
      for (let k = 1; k <= 9; k++) rings += `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx((R * k) / 9)}"/>`;
    });
    art += `<g style="fill:none;stroke:#2c4d49;stroke-width:1.2">${rings}</g>`;
    // straight graining across it, very faint
    let grain = '';
    for (let i = 0; i < 40; i++) {
      const y = r() * H;
      grain += `M${fx(r() * W)} ${fx(y)}h${fx(M * between(r, 0.1, 0.5))}`;
    }
    art += `<path d="${grain}" style="stroke:#284742;stroke-width:1"/>`;
  }

  // ---- the trains of wheels ----
  const wheels = [];
  /** Add a train of wheels, the first at (x, y). */
  const add = (x, y, list) => wheels.push(...train(x, y, pitch, list));
  if (wide) {
    add(W * 0.1, H - M * 0.18, [
      [44, BRASS, -38],
      [18, STEEL, 12],
      [30, COPPER, -60],
      [12, STEEL, 0],
    ]);
    add(W - M * 0.14, M * 0.26, [
      [38, COPPER, 150],
      [16, STEEL, 100],
      [26, BRASS, 170],
      [12, STEEL, 0],
    ]);
    add(W * 0.52, H - M * 0.1, [
      [28, BRONZE, 10],
      [14, STEEL, -30],
      [22, BRASS, 0],
    ]);
  } else {
    add(W * 0.12, H - M * 0.2, [
      [44, BRASS, -42],
      [18, STEEL, 8],
      [28, COPPER, -75],
      [12, STEEL, 0],
    ]);
    add(W - M * 0.1, Math.max(M * 0.34, H * 0.2), [
      [36, COPPER, 155],
      [16, STEEL, 95],
      [24, BRASS, 0],
    ]);
    add(W * 0.86, H * 0.62, [
      [26, BRONZE, 200],
      [13, STEEL, 0],
    ]);
  }
  layout.wheels = wheels.map((g) => [g.x, g.y, rp(g.n)]);
  // where the rest goes: the escapement and the balance wheel beside it, the
  // small dial and the pendulum
  const er = M * 0.085;
  const [ex, ey] = wide ? [W * 0.5, Math.max(M * 0.3, H * 0.3)] : [W * 0.24, H * 0.4];
  const br = M * 0.12;
  const [bx, by] = [ex + er + br * 1.02, ey - er * 1.3];
  const dr = M * 0.13;
  const [dx, dy] = wide ? [W * 0.17, Math.max(M * 0.3, H * 0.3)] : [W * 0.22, Math.max(M * 0.3, H * 0.19)];
  const px = W * (wide ? 0.36 : 0.5);
  const len = wide ? H * 0.46 : Math.min(H * 0.6, M * 1.05); // (the pendulum's)
  // what's there: [x, y, how far round it]
  const taken = [
    ...layout.wheels.map(([x, y, R]) => [x, y, R + pitch * 0.7]),
    [ex, ey, er * 1.5],
    [bx, by, br],
    [dx, dy, dr],
  ];
  // (and the pendulum: its bob and its rod, hanging still and at each end of its swing)
  for (const a of [-0.19, 0, 0.19])
    for (const [k, R] of [
      [1, 0.1],
      [0.8, 0.01],
      [0.6, 0.01],
      [0.4, 0.01],
    ])
      taken.push([px + Math.sin(a) * len * k, Math.cos(a) * len * k - M * 0.04, R * M]);
  // the cuckoo's house goes in the roomiest spot left: [x, y, how big]
  {
    let best = [0, 0, -Infinity];
    const [y0, y1] = wide ? [0.4, 0.8] : [0.5, 0.57];
    for (let i = 0; i <= 40; i++)
      for (let k = 0; k <= 12; k++) {
        const [x, y] = [W * (0.14 + (i / 40) * 0.72), H * (y0 + (k / 12) * (y1 - y0))];
        const room = Math.min(...taken.map(([tx, ty, R]) => Math.hypot(x - tx, y - ty) - R), x, W - x);
        if (room > best[2]) best = [x, y, room];
      }
    const [x, y, room] = best;
    layout.house = [x, y, Math.min(M * 0.0021, Math.max(M * 0.0013, room / 66))];
  }
  const [hx, hy, hk] = layout.house;
  taken.push([hx, hy, hk * 66]); // (the screws and jewels keep clear of it all)
  // a bridge under each train: a bar of darker brass from the first arbor to the last, screwed at the ends
  {
    let bars = '';
    let bits = '';
    let from = 0;
    wheels.forEach((g, i) => {
      const last = i + 1 === wheels.length || wheels[i + 1].rev === false;
      if (!last) return;
      const a = wheels[from];
      bars += `<path d="M${fx(a.x)} ${fx(a.y)}L${fx(g.x)} ${fx(g.y)}" style="stroke:#3f5a45;stroke-width:${fx(M * 0.07)};stroke-linecap:round"/>`;
      bars += `<path d="M${fx(a.x)} ${fx(a.y)}L${fx(g.x)} ${fx(g.y)}" style="stroke:#4c6a52;stroke-width:${fx(M * 0.05)};stroke-linecap:round"/>`;
      from = i + 1;
    });
    for (let i = 0; i < Math.round(8 + W / (M * 0.2)); i++) {
      let [x, y] = [0, 0];
      for (let k = 0; k < 40; k++) {
        [x, y] = [between(r, 0.03, 0.97) * W, between(r, 0.03, 0.97) * H];
        if (!taken.some(([tx, ty, R]) => Math.hypot(x - tx, y - ty) < R + M * 0.03)) break;
      }
      taken.push([x, y, M * 0.06]);
      bits +=
        i % 3
          ? screw(x, y, M * between(r, 0.011, 0.016), r() * 180)
          : jewel(x, y, M * between(r, 0.012, 0.017));
    }
    art += bars + bits;
  }

  // ---- now the layers, back to front ----
  let h = el('bg-glow', { background: `radial-gradient(ellipse at 50% 40%, #2a4d48, ${PLATE} 75%)` });
  h += screen(art);
  h += pendulum(px, -M * 0.04, len, M * 0.11, M * 0.012); // (behind the wheels)
  wheels.forEach((g) => (h += turning(g, pitch)));
  h += escapement(ex, ey, er) + balance(bx, by, br) + dial(dx, dy, dr);
  h += cuckooHouse(hx, hy, hk);
  // light catching the brass here and there
  for (let i = 0; i < 6; i++) {
    const g = wheels[(i * 3) % wheels.length];
    const s = between(r, 0.8, 1.4);
    const a = r() * Math.PI * 2;
    h += el('bg-shape bg-twinkle', {
      left: `${fx(g.x + Math.cos(a) * rp(g.n) * 0.7)}px`,
      top: `${fx(g.y + Math.sin(a) * rp(g.n) * 0.7)}px`,
      width: `${fx(s)}vmin`,
      height: `${fx(s)}vmin`,
      'border-radius': '50%',
      background: 'radial-gradient(closest-side, #fff7d6, transparent)',
      '--d': `${fx(between(r, 3, 6))}s`,
      '--delay': `${fx(-r() * 6)}s`,
    });
  }
  return h;
}

/**
 * Win: the works run away: every wheel whirs and flashes, sparks fly where their
 * teeth meet, and the cuckoo comes out of its house and sings.
 */
function clockworkWin(r, W, H) {
  const M = Math.min(W, H);
  const at = layout.wheels;
  let h = '';
  // a flash from each wheel's middle, one after another
  at.forEach(([x, y, R], i) => {
    const size = R * 3;
    for (let k = 0; k < 2; k++)
      h += el('bf-gleam', {
        left: `${fx(x - size / 2)}px`,
        top: `${fx(y - size / 2)}px`,
        width: `${fx(size)}px`,
        height: `${fx(size)}px`,
        background:
          'radial-gradient(closest-side, rgba(255, 246, 208, .9), rgba(255, 214, 120, .45) 30%, rgba(255, 190, 90, .12) 68%, transparent)',
        '--t': `${fx(0.1 + i * 0.13 + k * 1.7)}s`,
      });
  });
  // sparks thrown off the rims: each spray is one piece
  at.slice(0, 9).forEach(([x, y, R], i) => {
    const bits = [];
    const a0 = r() * Math.PI * 2;
    for (let k = 0; k < 14; k++) {
      const a = a0 + between(r, -0.7, 0.7);
      const d = R * between(r, 1.1, 2.6);
      bits.push([
        Math.cos(a) * d - Math.cos(a0) * R,
        Math.sin(a) * d - Math.sin(a0) * R,
        M * between(r, 0.012, 0.03),
        dot('#fffbe0', pick(r, ['255, 214, 110', '255, 170, 90'])),
      ]);
    }
    h += cluster('bf-sparks', x + Math.cos(a0) * R, y + Math.sin(a0) * R, bits, {
      '--turn': deg(between(r, -50, 50)),
      '--d': `${fx(between(r, 1.1, 1.7))}s`,
      '--t': `${fx(0.2 + (i % 5) * 0.45 + r() * 0.3)}s`,
    });
  });
  // the cuckoo comes out, singing
  const [x, y, k] = layout.house;
  h += cuckooOut(x, y, k);
  for (let i = 0; i < 6; i++) {
    const s = M * between(r, 0.055, 0.08);
    h += sprite('bf-note', x + 30 * k - s / 2, y - 12 * k - s / 2, s, s * 1.2, '0 0 20 24', NOTE, {
      '--dx': `${fx(M * between(r, 0.02, 0.3))}px`,
      '--dy': `${fx(-M * between(r, 0.22, 0.44))}px`,
      '--r1': deg(between(r, -24, 24)),
      '--t': `${fx(0.75 + i * 0.38)}s`,
    });
  }
  return h;
}

// ======================================================================
// Fireworks
// ======================================================================

// A rocket's colours: [its stars, their bright hearts, the same as "r, g, b" for its glow].
const SHELLS = [
  ['#ff5d73', '#ffd3da', '255, 93, 115'],
  ['#ffd166', '#fff6d6', '255, 209, 102'],
  ['#6fe3ff', '#e3fbff', '111, 227, 255'],
  ['#b592ff', '#efe6ff', '181, 146, 255'],
  ['#7df0a6', '#e3ffec', '125, 240, 166'],
  ['#ff9a4d', '#ffe6cf', '255, 154, 77'],
];

/**
 * A shell burst, drawn in a box from -100 to 100 each way: its stars thrown
 * out from the middle. kind 0: a round ball of stars on their trails; 1: long
 * fine trails (a chrysanthemum); 2: a ring; 3: a willow, its trails drooping.
 */
function burst(r, kind, [star, heart]) {
  let trails = '';
  let stars = '';
  const n = kind === 1 ? 34 : kind === 2 ? 22 : kind === 3 ? 20 : 26;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + between(r, -0.06, 0.06);
    const far = kind === 2 ? 82 : between(r, kind === 1 ? 70 : 62, 96);
    const x = Math.cos(a) * far;
    const y = Math.sin(a) * far;
    if (kind === 3) {
      // thrown up and out, then falling: the trail bends down
      const x1 = x * 0.82;
      const y1 = y * 0.6 + 34;
      trails += `M${fx(x * 0.12)} ${fx(y * 0.12)}Q${fx(x * 0.7)} ${fx(y * 0.7 - 12)} ${fx(x1)} ${fx(y1)}`;
      stars += `<circle cx="${fx(x1)}" cy="${fx(y1)}" r="2.2"/>`;
      continue;
    }
    if (kind !== 2)
      trails += `M${fx(x * (kind === 1 ? 0.16 : 0.42))} ${fx(y * (kind === 1 ? 0.16 : 0.42))}L${fx(x)} ${fx(y)}`;
    stars += `<circle cx="${fx(x)}" cy="${fx(y)}" r="${kind === 1 ? 1.7 : 3}"/>`;
    // a shorter ring of stars inside the ball
    if (kind === 0 && i % 2) stars += `<circle cx="${fx(x * 0.52)}" cy="${fx(y * 0.52)}" r="2"/>`;
  }
  return (
    `<path d="${trails}" style="fill:none;stroke:${star};stroke-opacity:${kind === 1 ? 0.9 : 0.75};stroke-width:${kind === 1 ? 1.5 : 2.2};stroke-linecap:round"/>` +
    `<g style="fill:${heart}">${stars}</g>` +
    `<circle r="5" style="fill:${heart};fill-opacity:.85"/>`
  );
}

/** Fireworks: a display over a river at night: rockets climbing and bursting above the city, each one mirrored in the water. */
function fireworks(r) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const water = H * (wide ? 0.68 : 0.72); // the waterline
  layout.water = water;

  // ---- the city across the river, and its lights ----
  let art = '';
  {
    // faint stars
    for (let i = 0; i < Math.round(40 + (W / M) * 20); i++) {
      art += `<circle cx="${fx(r() * W)}" cy="${fx(r() * water * 0.8)}" r="${fx(between(r, 0.4, 1))}" style="fill:#fff;fill-opacity:${fx(between(r, 0.15, 0.5))}"/>`;
    }
    let far = '';
    let near = '';
    let lit = '';
    for (let x = -M * 0.02; x < W;) {
      const w = M * between(r, 0.05, 0.11);
      const bh = M * between(r, 0.06, 0.2);
      far += `M${fx(x)} ${fx(water)}v${fx(-bh)}h${fx(w)}V${fx(water)}Z`;
      x += w * between(r, 0.8, 1.1);
    }
    for (let x = -M * 0.03; x < W;) {
      const w = M * between(r, 0.04, 0.09);
      const tall = r() < 0.16;
      const bh = M * (tall ? between(r, 0.2, 0.32) : between(r, 0.04, 0.14));
      near += `M${fx(x)} ${fx(water)}v${fx(-bh)}h${fx(w)}V${fx(water)}Z`;
      if (tall && r() < 0.6)
        near += `M${fx(x + w * 0.4)} ${fx(water - bh)}v${fx(-M * 0.05)}h${fx(w * 0.2)}v${fx(M * 0.05)}Z`;
      // windows: a few lit on each floor
      for (let y = water - bh + M * 0.012; y < water - M * 0.012; y += M * 0.018) {
        for (let wx = x + w * 0.15; wx < x + w * 0.85; wx += M * 0.014) {
          if (r() < 0.32)
            lit += `<rect x="${fx(wx)}" y="${fx(y)}" width="${fx(M * 0.006)}" height="${fx(M * 0.008)}"/>`;
        }
      }
      x += w * between(r, 1, 1.25);
    }
    art +=
      `<path d="${far}" style="fill:#171433"/><path d="${near}" style="fill:#0a0919"/>` +
      `<g style="fill:#ffd98a;fill-opacity:.8">${lit}</g>`;
    // a bridge at one side, its lamps strung along it
    const bx0 = wide ? W * 0.62 : W * 0.5;
    const by = water - M * 0.03;
    let lamps = '';
    let cables = '';
    for (let k = 0; k < 2; k++) {
      const tx = bx0 + (W + M * 0.1 - bx0) * (0.25 + k * 0.5);
      art += `<rect x="${fx(tx - M * 0.008)}" y="${fx(by - M * 0.16)}" width="${fx(M * 0.016)}" height="${fx(M * 0.19)}" style="fill:#0a0919"/>`;
      cables += `M${fx(tx)} ${fx(by - M * 0.16)}Q${fx(tx - (W - bx0) * 0.25)} ${fx(by - M * 0.01)} ${fx(tx - (W - bx0) * 0.3)} ${fx(by)}M${fx(tx)} ${fx(by - M * 0.16)}Q${fx(tx + (W - bx0) * 0.25)} ${fx(by - M * 0.01)} ${fx(tx + (W - bx0) * 0.3)} ${fx(by)}`;
    }
    for (let x = bx0; x < W + M * 0.05; x += M * 0.03)
      lamps += `<circle cx="${fx(x)}" cy="${fx(by - M * 0.006)}" r="${fx(Math.max(0.9, M * 0.003))}"/>`;
    art +=
      `<path d="${cables}" style="fill:none;stroke:#2a2750;stroke-width:1.2"/>` +
      `<rect x="${fx(bx0)}" y="${fx(by)}" width="${fx(W - bx0 + M * 0.1)}" height="${fx(M * 0.012)}" style="fill:#0a0919"/>` +
      `<g style="fill:#ffe9a8">${lamps}</g>`;
    // the river: dark, with the city's lights lying long on it
    art += `<rect y="${fx(water)}" width="${fx(W)}" height="${fx(H - water)}" style="fill:url(#bf-river)"/>`;
    let streaks = '';
    for (let i = 0; i < Math.round(W / 9); i++) {
      const t = Math.pow(r(), 1.5);
      const y = water + (H - water) * (0.02 + t * 0.9);
      const w = M * (0.01 + t * 0.05) * between(r, 0.5, 1);
      streaks += `M${fx(r() * W)} ${fx(y)}h${fx(w)}`;
    }
    art += `<path d="${streaks}" style="stroke:#ffd98a;stroke-opacity:.3;stroke-width:1.2;stroke-linecap:round"/>`;
    art = `<defs><linearGradient id="bf-river" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#15143a"/><stop offset="1" stop-color="#080716"/></linearGradient></defs>${art}`;
  }
  // people watching from the near bank: a rail, and heads along it
  let bank = '';
  {
    const by = H - M * 0.05;
    let heads = '';
    for (let x = M * 0.02; x < W; x += M * between(r, 0.035, 0.07)) {
      const s = M * between(r, 0.016, 0.024);
      const y = by + M * between(r, -0.012, 0.012);
      heads += `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(s)}"/><path d="M${fx(x - s * 1.7)} ${fx(H)}C${fx(x - s * 1.7)} ${fx(y + s * 1.2)} ${fx(x + s * 1.7)} ${fx(y + s * 1.2)} ${fx(x + s * 1.7)} ${fx(H)}Z"/>`;
    }
    bank = `<g style="fill:#05040e">${heads}</g>`;
  }

  // ---- now the layers, back to front ----
  let h = el('bg-glow', {
    background: `linear-gradient(#06050f, #0f0d26 ${fx((water / H) * 70)}%, #231c46 ${fx((water / H) * 100)}%, #080716 ${fx((water / H) * 100 + 1)}%)`,
  });
  h += screen(art);
  // The rockets. Each place in the sky fires two different shells, turn about.
  // A shell is four pieces: the rocket's trail going up, the burst opening and
  // sagging as it fades, a flash of its colour, and that colour on the water.
  const places = wide ? 6 : 4;
  layout.shells = [];
  for (let i = 0; i < places; i++) {
    const period = between(r, 6.5, 9.5);
    for (let k = 0; k < 2; k++) {
      const shell = SHELLS[(i * 2 + k * 3 + (i % 2)) % SHELLS.length];
      const x = W * ((i + 0.5) / places) + between(r, -0.08, 0.08) * W;
      const y = Math.max(M * 0.16, water * between(r, 0.16, 0.5));
      const R = M * between(r, 0.19, 0.31);
      const delay = -(i * 1.7 + k * period * 0.5 + r() * 0.8);
      const vars = { '--d': `${fx(period)}s`, '--delay': `${fx(delay)}s` };
      layout.shells.push([x, y]);
      h += el('bf-trail', {
        left: `${fx(x - 1)}px`,
        top: `${fx(water - M * 0.06)}px`,
        height: `${fx(M * 0.07)}px`,
        background: `linear-gradient(${shell[1]}, transparent)`,
        '--rise': `${fx(y - water + M * 0.06)}px`,
        ...vars,
      });
      h += el('bf-flash', {
        left: `${fx(x - R * 1.1)}px`,
        top: `${fx(y - R * 1.1)}px`,
        width: `${fx(R * 2.2)}px`,
        height: `${fx(R * 2.2)}px`,
        background: `radial-gradient(closest-side, rgba(${shell[2]}, .5), rgba(${shell[2]}, .12) 55%, transparent)`,
        ...vars,
      });
      // (the first shell of every other place stays lit when nothing moves)
      h += sprite(
        `bf-burst${k === 0 && i % 2 === 0 ? ' bf-rest' : ''}`,
        x - R,
        y - R,
        R * 2,
        R * 2,
        '-100 -100 200 200',
        burst(r, (i + k * 2) % 4, shell),
        {
          '--sag': `${fx(R * 0.16)}px`,
          ...vars,
        }
      );
      h += el('bf-mirror', {
        left: `${fx(x - R * 0.7)}px`,
        top: `${fx(water + (H - water) * between(r, 0.04, 0.2))}px`,
        width: `${fx(R * 1.4)}px`,
        height: `${fx((H - water) * 0.6)}px`,
        background: `radial-gradient(closest-side, rgba(${shell[2]}, .4), transparent)`,
        ...vars,
      });
    }
  }
  // smoke left hanging where shells have burst
  for (let i = 0; i < 3; i++) {
    const s = M * between(r, 0.3, 0.44);
    h += el('bg-shape bg-float bf-haze', {
      left: `${fx(W * between(r, 0, 0.7))}px`,
      top: `${fx(water * between(r, 0.12, 0.45))}px`,
      width: `${fx(s)}px`,
      height: `${fx(s * 0.5)}px`,
      '--dx': `${fx(M * between(r, 0.08, 0.16))}px`,
      '--dy': `${fx(M * 0.02)}px`,
      '--d': `${fx(between(r, 30, 46))}s`,
      '--delay': `${fx(-r() * 30)}s`,
    });
  }
  // a boat out on the water, lit, going slowly by
  {
    const bw = M * 0.14;
    h += el(
      'bf-boat',
      {
        top: `${fx(water + (H - water) * 0.22 - bw * 0.3)}px`,
        width: `${fx(bw)}px`,
        height: `${fx(bw * 0.34)}px`,
        '--w': `${fx(bw)}px`,
        '--d': '120s',
        '--delay': '-40s',
        '--rs': 0.3,
      },
      '<svg viewBox="0 0 60 20" style="width:100%;height:100%"><path d="M2 12H58L53 19H7Z" style="fill:#05040e"/><path d="M14 12V7H44V12Z" style="fill:#0c0b20"/><path d="M12 7H46" style="stroke:#ffd98a;stroke-width:1.2;stroke-dasharray:2 3"/><circle cx="50" cy="9" r="1.2" style="fill:#ff7d8c"/></svg>'
    );
  }
  h += screen(bank);
  return h;
}

/** Win: the finale: shell after shell across the whole sky, and gold rain falling through it. */
function fireworksWin(r, W, H) {
  const M = Math.min(W, H);
  const water = layout.water || H * 0.7;
  let h = '';
  const n = W > H * 1.15 ? 11 : 9;
  for (let i = 0; i < n; i++) {
    const shell = SHELLS[i % SHELLS.length];
    const R = M * between(r, 0.2, 0.34);
    const x = W * ((((i * 5) % n) + 0.5) / n) + between(r, -0.04, 0.04) * W;
    const y = Math.max(R * 0.7, water * between(r, 0.14, 0.62));
    const t = 0.1 + i * 0.3 + r() * 0.12;
    h += el('bf-flash bf-once', {
      left: `${fx(x - R * 1.1)}px`,
      top: `${fx(y - R * 1.1)}px`,
      width: `${fx(R * 2.2)}px`,
      height: `${fx(R * 2.2)}px`,
      background: `radial-gradient(closest-side, rgba(${shell[2]}, .55), rgba(${shell[2]}, .14) 55%, transparent)`,
      '--t': `${fx(t)}s`,
    });
    h += sprite('bf-burst bf-once', x - R, y - R, R * 2, R * 2, '-100 -100 200 200', burst(r, i % 4, shell), {
      '--sag': `${fx(R * 0.2)}px`,
      '--t': `${fx(t)}s`,
    });
  }
  // gold rain: each sheet of it is one piece, falling and fading
  for (let i = 0; i < 4; i++) {
    const bits = [];
    const pw = W / 4;
    for (let k = 0; k < 14; k++) {
      bits.push([
        between(r, 0.04, 0.96) * pw,
        between(r, 0, 1) * water * 0.5,
        M * between(r, 0.006, 0.014),
        dot('#fffbe0', '255, 209, 102'),
      ]);
    }
    h += cluster('bf-rain', i * pw, water * 0.1, bits, {
      '--fall': `${fx(water * between(r, 0.3, 0.45))}px`,
      '--t': `${fx(1.1 + i * 0.4 + r() * 0.3)}s`,
    });
  }
  return h;
}

export const FAIR_DESIGNS = { fairground, clockwork, fireworks };

export const FAIR_WINS = {
  // confetti bursts up from both sides and streamers fly (the wheel and the horses race)
  fairground: { speed: 5, draw: fairgroundWin },
  // every wheel whirs, sparks fly from their teeth, the strike rings out
  clockwork: { speed: 9, draw: clockworkWin },
  // the finale: shell after shell across the sky, and gold rain (the display quickens)
  fireworks: { speed: 1.6, draw: fireworksWin },
};

// (any numbers, fixed for good: they decide where everything is drawn)
export const FAIR_SEEDS = { fairground: 83, clockwork: 84, fireworks: 85 };
