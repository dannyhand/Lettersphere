// Backgrounds and win effects for the newer Special themes: Newspaper,
// Blueprint, Prism and Winter Lights (token themes), and Night Red's still
// one. (Color-safe has none, to keep it clear.) Same rules as the other
// background files: only transform and opacity animate, layouts come from a
// seeded random generator so a theme always looks the same, and what moves is
// kept small.
// Styles: css/backgrounds-special.css (classes start with bs-).
//
// Each theme here is a design function (`name(r)`, r: the theme's seeded
// random numbers) returning the background's HTML, and a win effect
// (`nameWin(r, W, H)`: W and H the window in px) returning the extra layer's
// HTML. They're exported at the bottom and joined to the rest in
// js/backgrounds.js, which explains both and how a win plays.
// How these themes draw the squares and wheel: css/themes-special.css.

import { fx, el, rings, between, deg, pick, screen, edgeSpots } from './bg-kit.js';

/** The window: width, height and the smaller of the two (px). */
const win = () => [window.innerWidth, window.innerHeight, Math.min(window.innerWidth, window.innerHeight)];

// ======================================================================
// Night Red
// ======================================================================

/** Night Red: a thin moon and a few dim stars. Nothing moves and nothing is bright. */
function nightRed(r) {
  const [W, H, M] = win();
  let sky = '';
  for (let i = 0; i < 46; i++) {
    sky += `<circle cx="${fx(r() * W)}" cy="${fx(r() * H)}" r="${fx(between(r, 0.6, 1.5))}" style="fill:#d63a30;fill-opacity:${fx(between(r, 0.12, 0.38))}"/>`;
  }
  // the moon: a disc with a slightly bigger black one over it, leaving a crescent
  const mr = M * 0.085;
  const mx = W * 0.8;
  const my = H * 0.13;
  sky +=
    `<circle cx="${fx(mx)}" cy="${fx(my)}" r="${fx(mr)}" style="fill:#8f1f18"/>` +
    `<circle cx="${fx(mx - mr * 0.42)}" cy="${fx(my - mr * 0.14)}" r="${fx(mr * 0.94)}" style="fill:#000"/>`;
  return screen(sky);
}

// ======================================================================
// Newspaper
// ======================================================================

const INK = '#1c1b19';

/** A folded newspaper (for the win): 100 x 70 box. */
const PAPER =
  '<svg viewBox="0 0 100 70">' +
  '<rect x="3" y="4" width="96" height="66" style="fill:#1c1b19;fill-opacity:.16"/>' +
  '<rect width="96" height="66" style="fill:#fbfaf5;stroke:#1c1b19;stroke-width:1"/>' +
  '<rect x="6" y="5" width="84" height="9" style="fill:#1c1b19"/>' +
  '<path d="M6 18H90" style="stroke:#1c1b19;stroke-width:1"/>' +
  '<rect x="6" y="22" width="38" height="24" style="fill:#1c1b19;fill-opacity:.3"/>' +
  '<path d="M50 24H90M50 29H90M50 34H90M50 39H90M50 44H78M6 51H90M6 56H90M6 61H64" style="stroke:#1c1b19;stroke-opacity:.55;stroke-width:1.6"/>' +
  '</svg>';

/**
 * Newspaper: a printed page behind the game. A nameplate between rules at the
 * top, then columns of headlines, grey lines of text and halftone pictures
 * (no real words). Here and there a paragraph is still being set: its lines
 * type themselves in, hold, and clear.
 */
function newspaper(r) {
  const [W, H, M] = win();
  const m = Math.max(12, Math.round(W * 0.045)); // page margin
  let page = '';
  let live = '';
  // a halftone dot pattern for the pictures
  page +=
    '<defs><pattern id="bsHalf" width="5" height="5" patternUnits="userSpaceOnUse">' +
    `<circle cx="2.5" cy="2.5" r="1.25" style="fill:${INK}"/></pattern></defs>`;
  // the nameplate: a heavy bar between a double rule above and below, with
  // two small blocks either side (the date and the price)
  const top = Math.max(10, H * 0.018);
  const plateH = Math.max(14, M * 0.05);
  const plateW = Math.min(W * 0.5, M * 0.62);
  page +=
    `<path d="M${m} ${fx(top)}H${W - m}" style="stroke:${INK};stroke-opacity:.5;stroke-width:2.5"/>` +
    `<path d="M${m} ${fx(top + 5)}H${W - m}" style="stroke:${INK};stroke-opacity:.4;stroke-width:1"/>` +
    `<rect x="${fx((W - plateW) / 2)}" y="${fx(top + 12)}" width="${fx(plateW)}" height="${fx(plateH)}" style="fill:${INK};fill-opacity:.2"/>` +
    `<rect x="${m}" y="${fx(top + 12 + plateH * 0.3)}" width="${fx(W * 0.13)}" height="${fx(plateH * 0.4)}" style="fill:${INK};fill-opacity:.12"/>` +
    `<rect x="${fx(W - m - W * 0.13)}" y="${fx(top + 12 + plateH * 0.3)}" width="${fx(W * 0.13)}" height="${fx(plateH * 0.4)}" style="fill:${INK};fill-opacity:.12"/>`;
  const y0 = top + plateH + 22;
  page +=
    `<path d="M${m} ${fx(y0)}H${W - m}" style="stroke:${INK};stroke-opacity:.4;stroke-width:1"/>` +
    `<path d="M${m} ${fx(y0 + 4)}H${W - m}" style="stroke:${INK};stroke-opacity:.5;stroke-width:2.5"/>`;

  // the columns
  const n = W < 520 ? 3 : W < 900 ? 4 : W < 1300 ? 6 : 8;
  const gut = Math.max(10, Math.round(W * 0.025));
  const cw = (W - 2 * m - gut * (n - 1)) / n;
  const lh = 7; // from one line of text to the next
  let text = '';
  let heads = '';
  let rules = '';
  // which columns have a paragraph being set (the outer ones show best)
  const liveCols = new Set(n <= 4 ? [0, n - 1] : [0, n - 1, Math.floor(n / 2)]);
  for (let c = 0; c < n; c++) {
    const x = m + c * (cw + gut);
    if (c > 0) rules += `M${fx(x - gut / 2)} ${fx(y0 + 14)}V${fx(H - m)}`;
    let y = y0 + 18;
    let liveLeft = liveCols.has(c) ? 1 : 0;
    let k = 0;
    while (y < H - m - 20) {
      const kind = r();
      if (k === 0 || kind < 0.22) {
        // a headline: two or three heavy lines, the last one short
        const lines = k === 0 && c % 2 === 0 ? 3 : 2;
        for (let i = 0; i < lines; i++) {
          const w = i === lines - 1 ? cw * between(r, 0.45, 0.8) : cw;
          heads += `M${fx(x)} ${fx(y + 3)}h${fx(w)}`;
          y += 10;
        }
        y += 4;
      } else if (kind < 0.36 && y < H - m - cw * 0.7) {
        // a picture: a halftone block with a caption line under it
        const ph = cw * between(r, 0.5, 0.72);
        page +=
          `<rect x="${fx(x)}" y="${fx(y)}" width="${fx(cw)}" height="${fx(ph)}" style="fill:${INK};fill-opacity:.07"/>` +
          `<rect x="${fx(x)}" y="${fx(y)}" width="${fx(cw)}" height="${fx(ph)}" fill="url(#bsHalf)" style="fill-opacity:.2"/>`;
        y += ph + 8;
        text += `M${fx(x)} ${fx(y)}h${fx(cw * 0.7)}`;
        y += lh + 6;
      } else {
        // a paragraph: full lines, the first set in a little and the last cut short
        const lines = 4 + Math.floor(r() * 7);
        const isLive = liveLeft > 0 && y > H * 0.16 && y < H * 0.7 && lines <= 8 && r() < 0.6;
        if (isLive) liveLeft--;
        const D = 13;
        const phase = r() * D;
        for (let i = 0; i < lines && y < H - m; i++) {
          const indent = i === 0 ? cw * 0.1 : 0;
          const w = (i === lines - 1 ? cw * between(r, 0.3, 0.8) : cw) - indent;
          if (isLive) {
            // (a negative delay: line i starts 0.55 s after line i - 1, in step from the first frame)
            live += el('bs-type', {
              left: `${fx(x + indent)}px`,
              top: `${fx(y - 1.25)}px`,
              width: `${fx(w)}px`,
              '--d': `${D}s`,
              '--delay': `${fx(i * 0.55 - D - phase)}s`,
            });
          } else text += `M${fx(x + indent)} ${fx(y)}h${fx(w)}`;
          y += lh;
        }
        y += 7;
      }
      k++;
    }
  }
  page +=
    `<path d="${text}" style="stroke:${INK};stroke-opacity:.17;stroke-width:2.5"/>` +
    `<path d="${heads}" style="stroke:${INK};stroke-opacity:.3;stroke-width:6"/>` +
    `<path d="${rules}" style="stroke:${INK};stroke-opacity:.16;stroke-width:1"/>`;
  // the fold across the middle: a soft shadow with a lighter edge under it
  page +=
    `<rect x="0" y="${fx(H * 0.5 - 7)}" width="${W}" height="7" style="fill:${INK};fill-opacity:.035"/>` +
    `<rect x="0" y="${fx(H * 0.5)}" width="${W}" height="1" style="fill:${INK};fill-opacity:.12"/>` +
    `<rect x="0" y="${fx(H * 0.5 + 1)}" width="${W}" height="5" style="fill:#fff;fill-opacity:.35"/>`;
  return screen(page) + live;
}

/** Win: extra, extra! Papers come tumbling across the page. */
function newspaperWin(r, W, H) {
  const M = Math.min(W, H);
  let h = '';
  for (let i = 0; i < 10; i++) {
    const s = M * between(r, 0.2, 0.3);
    const ltr = i % 2 === 0;
    h += el(
      'bs-paper',
      {
        left: '0',
        top: '0',
        width: `${fx(s)}px`,
        height: `${fx(s * 0.7)}px`,
        '--x0': `${fx(ltr ? -s * 1.2 : W + s * 0.2)}px`,
        '--x1': `${fx(ltr ? W + s * 0.2 : -s * 1.2)}px`,
        '--y0': `${fx(H * between(r, 0.1, 0.9))}px`,
        '--y1': `${fx(H * between(r, 0.05, 0.85))}px`,
        '--lift': `${fx(-H * between(r, 0.08, 0.2))}px`,
        '--turn': deg((ltr ? 1 : -1) * between(r, 540, 900)),
        '--t': `${fx(i * 0.2 + r() * 0.15)}s`,
        '--d': `${fx(between(r, 1.5, 2.1))}s`,
      },
      PAPER
    );
  }
  return h;
}

// ======================================================================
// Blueprint
// ======================================================================

const LINE = 'fill:none;stroke:#f4f8ff;stroke-linecap:round;stroke-linejoin:round';
// a drawing's line weights: outline, fine detail, centre line (dash-dot), dimension line
const OUT = `${LINE};stroke-width:1.5`;
const FINE = `${LINE};stroke-width:.8`;
const CENTRE = `${LINE};stroke-width:.6;stroke-dasharray:7 2 1.5 2;stroke-opacity:.8`;
const DIM = `${LINE};stroke-width:.6;stroke-opacity:.85`;

/** A dimension line from (x0,y0) to (x1,y1), vertical or horizontal: end ticks and arrowheads. */
function dimension(x0, y0, x1, y1) {
  const v = x0 === x1;
  const t = 3; // half a tick; an arrowhead's size
  // the short stroke across the line's end at (x, y)
  const tick = (x, y) => (v ? `M${x - t} ${y}h${t * 2}` : `M${x} ${y - t}v${t * 2}`);
  // an arrowhead whose point is at (x, y), opening towards the middle of the
  // line (`s` is 1 at the start, -1 at the end)
  const head = (x, y, s) =>
    v
      ? `M${x - 1.6} ${y + s * t}L${x} ${y}L${x + 1.6} ${y + s * t}`
      : `M${x + s * t} ${y - 1.6}L${x} ${y}L${x + s * t} ${y + 1.6}`;
  return `<path d="M${x0} ${y0}L${x1} ${y1}${tick(x0, y0)}${tick(x1, y1)}${head(x0, y0, 1)}${head(x1, y1, -1)}" style="${DIM}"/>`;
}

/** The game's own things as technical drawings (100 x 100 boxes). */
const DRAWINGS = {
  // a rocket in side view, with its centre line and height
  rocket: () =>
    `<path d="M50 6C62 20 66 38 66 60H34C34 38 38 20 50 6Z" style="${OUT}"/>` +
    `<circle cx="50" cy="34" r="6.5" style="${OUT}"/><circle cx="50" cy="34" r="3.5" style="${FINE}"/>` +
    `<path d="M34 46L20 70 34 64M66 46L80 70 66 64" style="${OUT}"/>` +
    `<path d="M42 60L40 70H60L58 60M38 50H62" style="${FINE}"/>` +
    `<path d="M44 73Q50 92 56 73" style="${FINE};stroke-dasharray:2.5 2.5"/>` +
    `<path d="M50 1V97" style="${CENTRE}"/>` +
    dimension(90, 6, 90, 70) +
    `<path d="M68 6H93M82 70H93" style="${DIM};stroke-opacity:.45"/>`,
  // a light bulb, with its width
  bulb: () =>
    `<path d="M39 64C29 56 24 46 24 38A26 26 0 0 1 76 38C76 46 71 56 61 64Z" style="${OUT}"/>` +
    `<path d="M40 64H60V71H40ZM42 71H58V77H42ZM46 77Q50 82 54 77" style="${OUT}"/>` +
    `<path d="M41 67.5H59M43 74H57" style="${FINE}"/>` +
    `<path d="M44 64V50L47 42 50 50 53 42 56 50V64" style="${FINE}"/>` +
    `<path d="M50 6V90M16 38H84" style="${CENTRE}"/>` +
    dimension(24, 96, 76, 96) +
    `<path d="M24 42V99M76 42V99" style="${DIM};stroke-opacity:.45"/>`,
  // a five-pointed star set out on its two circles
  star: () => {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 ? 16 : 40;
      pts.push(`${fx(50 + Math.cos(a) * rr)} ${fx(50 + Math.sin(a) * rr)}`);
    }
    let spokes = '';
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
      spokes += `M50 50L${fx(50 + Math.cos(a) * 46)} ${fx(50 + Math.sin(a) * 46)}`;
    }
    return (
      `<circle cx="50" cy="50" r="40" style="${FINE};stroke-dasharray:3 3"/>` +
      `<circle cx="50" cy="50" r="16" style="${FINE};stroke-dasharray:3 3"/>` +
      `<path d="${spokes}" style="${CENTRE}"/>` +
      `<path d="M${pts.join('L')}Z" style="${OUT}"/>` +
      `<path d="M50 50L${fx(50 + 40 * Math.cos(-0.3))} ${fx(50 + 40 * Math.sin(-0.3))}" style="${DIM}"/>`
    );
  },
  // a letter square: the tile's plan with its rounded corners and centre marks
  tile: () =>
    `<rect x="18" y="18" width="64" height="64" rx="14" style="${OUT}"/>` +
    `<rect x="26" y="26" width="48" height="48" rx="8" style="${FINE};stroke-dasharray:3 3"/>` +
    `<path d="M50 8V92M8 50H92" style="${CENTRE}"/>` +
    `<circle cx="50" cy="50" r="5" style="${FINE}"/>` +
    dimension(18, 94, 82, 94) +
    dimension(94, 18, 94, 82),
};

/** A gear wheel: `teeth` teeth round a hub with spokes (turns slowly). */
function gear(teeth = 12) {
  let d = '';
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    // a point of this tooth: `rr` out from the wheel's middle (50, 50), `da`
    // radians round from the tooth's centre line
    const p = (rr, da) => `${fx(50 + Math.cos(a + da) * rr)} ${fx(50 + Math.sin(a + da) * rr)}`;
    d += `${i ? 'L' : 'M'}${p(36, -step * 0.28)}L${p(44, -step * 0.16)}L${p(44, step * 0.16)}L${p(36, step * 0.28)}`;
  }
  let spokes = '';
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    spokes += `M${fx(50 + Math.cos(a) * 10)} ${fx(50 + Math.sin(a) * 10)}L${fx(50 + Math.cos(a) * 28)} ${fx(50 + Math.sin(a) * 28)}`;
  }
  return (
    `<svg viewBox="0 0 100 100"><path d="${d}Z" style="${OUT}"/>` +
    `<circle cx="50" cy="50" r="28" style="${FINE}"/><circle cx="50" cy="50" r="10" style="${OUT}"/>` +
    `<circle cx="50" cy="50" r="3.5" style="${FINE}"/><path d="${spokes}" style="${FINE}"/></svg>`
  );
}

/** A pair of compasses, needle at (30,90) and pencil at (70,90): it turns about the needle. */
const COMPASSES =
  '<svg viewBox="0 0 100 100">' +
  `<path d="M50 14L30 90M50 14L70 84" style="${OUT}"/>` +
  `<path d="M70 84L70 90" style="${LINE};stroke-width:2.4"/>` +
  `<circle cx="50" cy="12" r="4.5" style="${OUT}"/><path d="M50 7.5V2" style="${OUT}"/>` +
  `<path d="M39 56H61" style="${FINE}"/>` +
  '</svg>';

/** A rocket for the win, pointing up: a white outline with a dashed trail (100 x 160 box). */
const BP_ROCKET =
  '<svg viewBox="0 0 100 160">' +
  '<path d="M50 6C62 20 66 38 66 60H34C34 38 38 20 50 6Z" style="fill:#173f8a;fill-opacity:.85;stroke:#f4f8ff;stroke-width:2.4;stroke-linejoin:round"/>' +
  '<circle cx="50" cy="34" r="6.5" style="fill:none;stroke:#f4f8ff;stroke-width:2"/>' +
  '<path d="M34 46L20 70 34 64M66 46L80 70 66 64M42 60L40 70H60L58 60" style="fill:none;stroke:#f4f8ff;stroke-width:2.4;stroke-linejoin:round;stroke-linecap:round"/>' +
  '<path d="M50 76V156M42 80V130M58 80V130" style="fill:none;stroke:#ffd84a;stroke-width:2;stroke-dasharray:6 6;stroke-linecap:round"/>' +
  '</svg>';

/**
 * Blueprint: a drawing sheet. A fine grid inside a border with a title block,
 * and drawings of the game's own things round the edges (a rocket, a light
 * bulb, a star, a letter square), each with its dimension lines. A gear turns
 * and a pair of compasses goes round its circle.
 */
function blueprint(r) {
  const [W, H, M] = win();
  const g = 20; // the fine grid; every fifth line is heavier
  let sheet =
    '<defs>' +
    `<pattern id="bsBpS" width="${g}" height="${g}" patternUnits="userSpaceOnUse"><path d="M${g} 0H0V${g}" style="fill:none;stroke:#f4f8ff;stroke-opacity:.07;stroke-width:1"/></pattern>` +
    `<pattern id="bsBpL" width="${g * 5}" height="${g * 5}" patternUnits="userSpaceOnUse"><rect width="${g * 5}" height="${g * 5}" fill="url(#bsBpS)"/><path d="M${g * 5} 0H0V${g * 5}" style="fill:none;stroke:#f4f8ff;stroke-opacity:.13;stroke-width:1"/></pattern>` +
    '</defs><rect width="100%" height="100%" fill="url(#bsBpL)"/>';
  // the sheet's border, and its title block in the bottom right corner
  const b = Math.max(7, Math.round(M * 0.02));
  sheet += `<rect x="${b}" y="${b}" width="${W - 2 * b}" height="${H - 2 * b}" style="fill:none;stroke:#f4f8ff;stroke-opacity:.4;stroke-width:1.5"/>`;
  const tw = Math.min(W * 0.46, M * 0.5);
  const th = tw * 0.32;
  const tx = W - b - tw;
  const ty = H - b - th;
  sheet +=
    `<rect x="${fx(tx)}" y="${fx(ty)}" width="${fx(tw)}" height="${fx(th)}" style="fill:#173f8a;fill-opacity:.6;stroke:#f4f8ff;stroke-opacity:.4;stroke-width:1.2"/>` +
    `<path d="M${fx(tx)} ${fx(ty + th * 0.5)}h${fx(tw)}M${fx(tx + tw * 0.6)} ${fx(ty)}v${fx(th)}M${fx(tx + tw * 0.8)} ${fx(ty + th * 0.5)}v${fx(th * 0.5)}" style="stroke:#f4f8ff;stroke-opacity:.35;stroke-width:1"/>` +
    // (lines standing for the lettering: no real words)
    `<path d="M${fx(tx + tw * 0.05)} ${fx(ty + th * 0.26)}h${fx(tw * 0.42)}M${fx(tx + tw * 0.05)} ${fx(ty + th * 0.74)}h${fx(tw * 0.3)}M${fx(tx + tw * 0.65)} ${fx(ty + th * 0.26)}h${fx(tw * 0.25)}M${fx(tx + tw * 0.64)} ${fx(ty + th * 0.74)}h${fx(tw * 0.1)}M${fx(tx + tw * 0.84)} ${fx(ty + th * 0.74)}h${fx(tw * 0.1)}" style="stroke:#f4f8ff;stroke-opacity:.45;stroke-width:${fx(Math.max(2, th * 0.08))};stroke-linecap:round"/>`;
  let h = screen(sheet);

  // the drawings, round the edges (clear of the title block)
  const size = Math.max(84, M * 0.26);
  const names = ['rocket', 'bulb', 'gear', 'star', 'compasses', 'tile'];
  const spots = edgeSpots(r, W, H, Math.round(Math.max(6, (W * H) / (size * size * 5))), size).filter(
    (s) => !(s.x > tx - size * 0.5 && s.y > ty - size * 0.5)
  );
  spots.forEach((s, i) => {
    const name = names[i % names.length];
    const sz = size * between(r, 0.85, 1.1);
    const box = {
      left: `${fx(s.x - sz / 2)}px`,
      top: `${fx(s.y - sz / 2)}px`,
      width: `${fx(sz)}px`,
      height: `${fx(sz)}px`,
    };
    if (name === 'gear') {
      h += el(
        `bs-draw ${i % 2 ? 'bg-spin' : 'bg-spin-rev'}`,
        { ...box, '--d': `${fx(between(r, 50, 80))}s` },
        gear(10 + 2 * Math.floor(r() * 3))
      );
    } else if (name === 'compasses') {
      // the circle it draws (centre: the needle), then the compasses turning on it
      h += el(
        'bs-draw',
        box,
        `<svg viewBox="0 0 100 100"><circle cx="30" cy="90" r="40" style="${FINE};stroke-dasharray:3 3"/><path d="M24 90H36M30 84V96" style="${FINE}"/></svg>`
      );
      h += el(
        'bs-draw bs-compasses',
        { ...box, '--d': `${fx(between(r, 36, 50))}s`, '--delay': `${fx(-r() * 30)}s` },
        COMPASSES
      );
    } else {
      h += el(
        'bs-draw',
        { ...box, transform: `rotate(${deg(pick(r, [0, 0, -90, 90]) * (name === 'rocket' ? 0 : 1))})` },
        `<svg viewBox="0 0 100 100">${DRAWINGS[name]()}</svg>`
      );
    }
  });
  return h;
}

/** Win: the rockets leave the drawing board, and circles are struck from the middle. */
function blueprintWin(r, W, H) {
  const M = Math.min(W, H);
  let h = rings([0.1, 0.7, 1.3].map((t) => ['50%', '50%', t, 'rgba(244,248,255,.55)', '1.5px']));
  for (let i = 0; i < 8; i++) {
    const s = M * between(r, 0.1, 0.16);
    h += el(
      'bs-liftoff',
      {
        left: `${fx(between(r, 0.04, 0.96) * W - s / 2)}px`,
        top: '0',
        width: `${fx(s)}px`,
        height: `${fx(s * 1.6)}px`,
        '--y0': `${fx(H + s * 0.2)}px`,
        '--y1': `${fx(-s * 1.8)}px`,
        '--dx': `${fx(between(r, -0.08, 0.08) * W)}px`,
        '--t': `${fx(i * 0.22 + r() * 0.2)}s`,
        '--d': `${fx(between(r, 1.3, 1.9))}s`,
      },
      BP_ROCKET
    );
  }
  return h;
}

// ======================================================================
// Prism
// ======================================================================

/** A cut crystal hanging on a thread (100 x 150 box; the thread runs up out of the box). */
const CRYSTAL =
  '<svg viewBox="0 0 100 150">' +
  // the facets, pale and a little different from each other
  '<path d="M50 30L80 58 50 146 20 58Z" style="fill:#ffffff;fill-opacity:.85"/>' +
  '<path d="M50 30L20 58 38 62Z" style="fill:#dfe8fb"/>' +
  '<path d="M50 30L80 58 62 62Z" style="fill:#f1e6fb"/>' +
  '<path d="M50 30L38 62H62Z" style="fill:#fbfdff"/>' +
  '<path d="M20 58L38 62 50 146Z" style="fill:#cfdcf6"/>' +
  '<path d="M80 58L62 62 50 146Z" style="fill:#e3d5f4"/>' +
  '<path d="M38 62H62L50 146Z" style="fill:#eef4ff"/>' +
  '<path d="M50 30L80 58 50 146 20 58ZM20 58L38 62H62L80 58M50 30L38 62 50 146 62 62Z" style="fill:none;stroke:#7f8bb8;stroke-opacity:.9;stroke-width:1.6;stroke-linejoin:round"/>' +
  // the cap it hangs from, and a glint
  '<circle cx="50" cy="24" r="6" style="fill:#c9cfdf;stroke:#8f9bc4;stroke-width:1.2"/>' +
  '<path d="M30 60L34 52M44 40L47 36" style="stroke:#ffffff;stroke-width:2.4;stroke-linecap:round"/>' +
  '</svg>';

let spectrumPic = ''; // (the picture, once it has been painted)
/**
 * A band of the spectrum as a small picture (a data URL), soft at its ends
 * and along its edges. Painted once: a CSS gradient with a mask over it
 * looked the same, but a phone then had to apply the mask to every drifting
 * rainbow on every frame.
 */
function spectrum() {
  if (spectrumPic) return spectrumPic;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d');
  const across = ctx.createLinearGradient(0, 0, 256, 0);
  [
    [0, '255,70,90', 0],
    [0.1, '255,70,90', 0.8],
    [0.26, '255,150,40', 0.8],
    [0.42, '250,215,50', 0.8],
    [0.58, '70,200,110', 0.8],
    [0.74, '60,150,255', 0.8],
    [0.9, '150,90,235', 0.8],
    [1, '150,90,235', 0],
  ].forEach(([at, rgb, a]) => across.addColorStop(at, `rgba(${rgb},${a})`));
  ctx.fillStyle = across;
  ctx.fillRect(0, 0, 256, 64);
  // fade it out toward its long edges
  const down = ctx.createLinearGradient(0, 0, 0, 64);
  down.addColorStop(0, 'rgba(0,0,0,0)');
  down.addColorStop(0.38, '#000');
  down.addColorStop(0.62, '#000');
  down.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalCompositeOperation = 'destination-in';
  ctx.fillStyle = down;
  ctx.fillRect(0, 0, 256, 64);
  spectrumPic = c.toDataURL();
  return spectrumPic;
}

/**
 * Prism: a white room with crystals hanging in the window. They sway on
 * their threads and throw small rainbows that drift across the walls.
 */
function prism(r) {
  const [W, H, M] = win();
  let h = '';
  let bows = '';
  // the rainbows: each one a tilted band (the tilt is on the outside, so the
  // drift inside it stays a plain move)
  const n = Math.round(Math.max(9, (W * H) / 52000));
  for (let i = 0; i < n; i++) {
    const w = M * between(r, 0.2, 0.42);
    const bh = w * between(r, 0.2, 0.3);
    bows += el(
      'bs-tilt',
      {
        left: `${fx(r() * (W + w) - w)}px`,
        top: `${fx(r() * H)}px`,
        width: `${fx(w)}px`,
        height: `${fx(bh)}px`,
        transform: `rotate(${deg(between(r, -38, -8))})`,
      },
      el('bs-spectrum', {
        '--dx': `${fx(between(r, 4, 10))}vmin`,
        '--dy': `${fx(between(r, -3, 3))}vmin`,
        '--o': fx(between(r, 0.45, 1)),
        '--d': `${fx(between(r, 16, 30))}s`,
        '--delay': `${fx(-r() * 30)}s`,
      })
    );
  }
  // (the picture is given once, to the box they're all in)
  h += `<div class="bs-room" style="--spec:url(${spectrum()})">${bows}</div>`;
  // the crystals, hanging from the top on threads of different lengths
  const count = W < 520 ? 3 : W < 1000 ? 4 : 6;
  for (let i = 0; i < count; i++) {
    const s = M * between(r, 0.1, 0.14);
    const x = (W * (i + 0.5)) / count + between(r, -0.04, 0.04) * W;
    const thread = H * between(r, 0.03, 0.17);
    h += el(
      'bs-hang',
      {
        left: `${fx(x - s / 2)}px`,
        top: '0',
        width: `${fx(s)}px`,
        height: `${fx(thread + s * 1.5)}px`,
        '--a': deg(between(r, 2.5, 5)),
        '--d': `${fx(between(r, 5, 8))}s`,
        '--delay': `${fx(-r() * 8)}s`,
      },
      `<i style="height:${fx(thread + s * 0.2)}px"></i>` +
        el('bs-gem', { top: `${fx(thread)}px`, height: `${fx(s * 1.5)}px` }, CRYSTAL)
    );
  }
  return h;
}

/** Win: the whole spectrum sweeps across the room, one colour after another. */
function prismWin() {
  const colors = [
    '255,70,90',
    '255,150,40',
    '250,215,50',
    '70,200,110',
    '60,150,255',
    '110,90,235',
    '190,80,220',
  ];
  return colors
    .map((c, i) =>
      el('bs-band', {
        background: `linear-gradient(90deg, rgba(${c},0), rgba(${c},.34) 50%, rgba(${c},0))`,
        '--t': `${fx(0.1 + i * 0.16)}s`,
      })
    )
    .join('');
}

// ======================================================================
// Winter Lights
// ======================================================================

const BULBS = ['#ff5a4f', '#ffcf5a', '#5fd08a', '#6db4ff'];

/** A pine tree with snow on its branches (100 x 130 box). */
const PINE =
  '<svg viewBox="0 0 100 130">' +
  '<rect x="45" y="108" width="10" height="20" style="fill:#3b2a22"/>' +
  '<path d="M50 6L74 46H60L82 80H64L90 112H10L36 80H18L40 46H26Z" style="fill:#1f4a3c"/>' +
  '<path d="M50 6L62 26Q56 22 50 26 44 22 38 26ZM40 46Q50 40 60 46L66 55Q58 49 50 54 42 49 34 55ZM36 80Q50 72 64 80L72 90Q61 83 50 88 39 83 28 90Z" style="fill:#f2f7ff"/>' +
  '</svg>';

/** A snow crystal for the win: six arms with side branches. */
const CRYSTAL_FLAKE = (() => {
  let d = '';
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    // a point `rr` out along this arm, or `da` radians to one side of it
    const p = (rr, da = 0) => `${fx(Math.cos(a + da) * rr)} ${fx(Math.sin(a + da) * rr)}`;
    d += `M0 0L${p(46)}M${p(22)}L${p(33, 0.3)}M${p(22)}L${p(33, -0.3)}M${p(34)}L${p(42, 0.2)}M${p(34)}L${p(42, -0.2)}`;
  }
  return `<svg viewBox="-50 -50 100 100"><path d="${d}" style="fill:none;stroke:#f2f7ff;stroke-width:4;stroke-linecap:round"/></svg>`;
})();

/** A snowy hill line across the bottom: from `base` (px from the top), `amp` px high. */
function snowHill(r, W, H, base, amp) {
  const f1 = between(r, 0.8, 1.5);
  const p1 = r() * 6;
  let d = `M0 ${H}`;
  for (let x = 0; x <= W + 24; x += 24) {
    const y =
      base -
      amp * (0.5 + 0.5 * Math.sin((x / W) * Math.PI * 2 * f1 + p1)) -
      amp * 0.2 * Math.sin((x / W) * 17 + p1);
    d += `L${fx(x)} ${fx(y)}`;
  }
  return `${d}L${W} ${H}Z`;
}

/**
 * Winter Lights: a snowy evening. Strings of coloured lights hang across the
 * top and twinkle, pines stand on the hills with lights of their own, and
 * snow falls.
 */
function winterLights(r) {
  const [W, H, M] = win();
  // the sky, a little lighter toward the hills, with a few stars
  let h = el('bg-glow', { background: 'linear-gradient(#0f1c36, #1a2f55 65%, #29477a)' });
  let scene = '';
  for (let i = 0; i < 40; i++) {
    scene += `<circle cx="${fx(r() * W)}" cy="${fx(r() * H * 0.7)}" r="${fx(between(r, 0.5, 1.3))}" style="fill:#f2f7ff;fill-opacity:${fx(between(r, 0.2, 0.6))}"/>`;
  }
  // two rows of hills
  scene += `<path d="${snowHill(r, W, H, H * 0.86, H * 0.07)}" style="fill:#8fa8cc"/>`;
  const frontBase = H * 0.93;
  const front = snowHill(r, W, H, frontBase, H * 0.05);
  // pines on the back hills, toward the sides, with small lights on them
  const trees = W < 520 ? 4 : W < 1000 ? 6 : 9;
  let treeLights = ['', ''];
  for (let i = 0; i < trees; i++) {
    const side = i % 2 === 0;
    const x = W * (side ? between(r, 0.02, 0.3) : between(r, 0.7, 0.98));
    const s = M * between(r, 0.13, 0.22);
    const y = H * between(r, 0.86, 0.9) - s * 1.25;
    scene += `<svg x="${fx(x - s / 2)}" y="${fx(y)}" width="${fx(s)}" height="${fx(s * 1.3)}" viewBox="0 0 100 130">${PINE.replace(/<\/?svg[^>]*>/g, '')}</svg>`;
    for (let k = 0; k < 6; k++) {
      // a light somewhere on the tree: lower down, the tree is wider
      const fy = between(r, 0.25, 0.8);
      const lx = x + (r() - 0.5) * s * 0.62 * fy;
      const ly = y + s * 1.3 * fy;
      treeLights[k % 2] +=
        `<circle cx="${fx(lx)}" cy="${fx(ly)}" r="${fx(Math.max(1.6, s * 0.022))}" style="fill:${pick(r, BULBS)}"/>`;
    }
  }
  scene += `<path d="${front}" style="fill:#dfe9f7"/>`;
  h += screen(scene);
  // the trees' lights, in two sets that take turns
  const band = `left:0;top:${fx(H * 0.6)}px;width:100%;height:${fx(H * 0.4)}px`;
  treeLights.forEach((dots, k) => {
    h += `<div class="bs-lights" style="${band};--d:3.2s;--delay:${-k * 1.6}s"><svg width="100%" height="100%" viewBox="0 ${fx(H * 0.6)} ${W} ${fx(H * 0.4)}" preserveAspectRatio="none">${dots}</svg></div>`;
  });

  // strings of lights across the top: each hangs between its ends in a curve
  const zone = H * 0.2; // the strip the strings are in
  let wires = '';
  const sets = ['', '', ''];
  let nth = 0;
  for (const [ya, yb, sag] of [
    [0.015, 0.05, 0.075],
    [0.07, 0.02, 0.09],
  ]) {
    const y0 = H * ya;
    const y1 = H * yb;
    const dip = H * sag;
    // a point `t` (0-1) along the string: a quadratic curve through its lowest point
    const at = (t) => [W * t, (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * ((y0 + y1) / 2 + dip) + t * t * y1];
    wires += `<path d="M0 ${fx(y0)}Q${fx(W / 2)} ${fx((y0 + y1) / 2 + dip)} ${W} ${fx(y1)}" style="fill:none;stroke:#2f6b4a;stroke-width:1.5"/>`;
    const count = Math.max(7, Math.round(W / 46));
    for (let i = 0; i < count; i++) {
      const [x, y] = at((i + 0.5) / count);
      const c = BULBS[nth % BULBS.length];
      const rr = Math.max(3.2, M * 0.011);
      // the bulb hangs under the wire: a soft glow, the bulb and its cap
      sets[nth % 3] +=
        `<circle cx="${fx(x)}" cy="${fx(y + rr * 1.5)}" r="${fx(rr * 2.6)}" style="fill:${c};fill-opacity:.18"/>` +
        `<ellipse cx="${fx(x)}" cy="${fx(y + rr * 1.5)}" rx="${fx(rr * 0.8)}" ry="${fx(rr * 1.15)}" style="fill:${c}"/>`;
      wires += `<rect x="${fx(x - rr * 0.4)}" y="${fx(y - 0.5)}" width="${fx(rr * 0.8)}" height="${fx(rr * 0.7)}" style="fill:#2f6b4a"/>`;
      nth++;
    }
  }
  const strip = `left:0;top:0;width:100%;height:${fx(zone)}px`;
  const box = `width="100%" height="100%" viewBox="0 0 ${W} ${fx(zone)}" preserveAspectRatio="none"`;
  h += `<div style="${strip}"><svg ${box}>${wires}</svg></div>`;
  sets.forEach((bulbs, k) => {
    h += `<div class="bs-lights" style="${strip};--d:2.7s;--delay:${fx(-k * 0.9)}s"><svg ${box}>${bulbs}</svg></div>`;
  });

  // falling snow
  const flakes = Math.round(Math.min(48, Math.max(28, (W * H) / 11000)));
  for (let i = 0; i < flakes; i++) {
    const s = between(r, 2, 5.5);
    const d = between(r, 9, 18) * (6 / (s + 2)); // small (far) flakes fall more slowly
    h += el('bs-snow', {
      left: `${fx(r() * W)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      opacity: fx(between(r, 0.5, 0.95)),
      '--fall': `${fx(H + 20)}px`,
      '--sway': `${fx(between(r, -30, 30))}px`,
      '--rest': fx(r()), // where it hangs if motion is reduced
      '--d': `${fx(d)}s`,
      '--delay': `${fx(-r() * d)}s`,
    });
  }
  return h;
}

/** Win: a flurry of big snow crystals turning as they fall, and the lights glow warm. */
function winterLightsWin(r, W, H) {
  const M = Math.min(W, H);
  let h = '<div class="bs-warm"></div>';
  for (let i = 0; i < 22; i++) {
    const s = M * between(r, 0.05, 0.11);
    h += el(
      'bs-flurry',
      {
        left: `${fx(r() * W - s / 2)}px`,
        top: '0',
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        '--y0': `${fx(-s * 1.2)}px`,
        '--y1': `${fx(H * between(r, 0.6, 1.1))}px`,
        '--dx': `${fx(between(r, -0.12, 0.12) * W)}px`,
        '--turn': deg(between(r, -260, 260)),
        '--t': `${fx(r() * 1.5)}s`,
        '--d': `${fx(between(r, 2, 2.6))}s`,
      },
      CRYSTAL_FLAKE
    );
  }
  return h;
}

export const SPECIAL_DESIGNS = {
  'night-red': nightRed,
  newspaper,
  blueprint,
  prism,
  'winter-lights': winterLights,
};

// One fixed seed per theme, so its layout never changes between visits.
export const SPECIAL_SEEDS = {
  'night-red': 61,
  newspaper: 62,
  blueprint: 63,
  prism: 64,
  'winter-lights': 65,
};

export const SPECIAL_WINS = {
  // extra, extra: papers tumble across, and the paragraphs set themselves faster
  newspaper: { speed: 3, draw: newspaperWin },
  // rockets lift off the drawing board; the gears and compasses spin
  blueprint: { speed: 6, draw: blueprintWin },
  // the spectrum sweeps across the room while the rainbows race along the walls
  prism: { speed: 5, draw: prismWin },
  // a flurry of snow crystals, a warm glow from the lights, and faster twinkling
  'winter-lights': { speed: 3, draw: winterLightsWin },
};
