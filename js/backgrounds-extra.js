// Animated backgrounds and win effects for the extra themes (the ones
// unlocked with theme tokens, see js/unlocks.js). Same rules as
// js/backgrounds.js: only transform and opacity animate (phones run that on the
// graphics chip), colours come from the theme's CSS variables, and layouts come
// from a seeded random generator so a theme always looks the same.
// Styles: css/backgrounds-extra.css (classes start with bx-).
//
// The exports, joined to the rest in js/backgrounds.js (which explains them):
//   EXTRA_DESIGNS  theme id -> (r) => the background's HTML, or { html,
//                  after(box), paint(box) } (r: seeded random numbers, 0-1)
//   EXTRA_WINS     theme id -> { speed, into?, draw(r, W, H) } win effects
//   EXTRA_SEEDS    each theme's seed (its fixed layout), the -more file's too
// File order: shapes and pieces used by the designs, then the designs, then
// pieces shared with the win effects, the seeds, and the win effects.

import { fx, tint, el, timing, litWave, rings, inTurn, pictureOf } from './bg-kit.js';

/** One of `list`, at random. */
const pick = (r, list) => list[Math.floor(r() * list.length)];

// Layouts the win effects must line up with (set when the design is drawn):
// e.g. layout.ring, layout.planet, layout.ribbon for Ringworld. A win effect
// only plays over its own theme's background (Background.celebrate checks),
// so the design has always run, and set these, first.
const layout = {};
const between = (r, a, b) => a + r() * (b - a); // a random number from a to b
const deg = (d) => `${fx(d)}deg`; // degrees for a CSS transform

/**
 * Something drifting across the screen: it travels from --y0 to --y1 (falling
 * or rising) while it sways and turns (`inner`: bx-sway, or bx-tumble for
 * something that flips over as it goes). One element, two animations (see
 * .bx-fall in css/backgrounds-extra.css). --rs is where it rests when motion
 * is reduced.
 */
function drifter(
  r,
  { x, size, y0 = '-12vh', y1 = '112vh', fall, sway, swayX, turn = [0, 0], inner = 'bx-sway', op = 1 },
  svg
) {
  const r0 = turn[0];
  const r1 = turn[1];
  return el(
    `bx-fall ${inner}`,
    {
      left: `${fx(x)}%`,
      width: `${fx(size)}vmin`,
      height: `${fx(size)}vmin`,
      ...(op < 1 && { opacity: fx(op) }), // depth: nothing here animates opacity, so this sticks
      '--y0': y0,
      '--y1': y1,
      '--rs': fx(r()),
      ...timing(r, fall[0], fall[1]),
      '--sx': `${fx(swayX)}vmin`,
      '--r0': deg(r0),
      '--r1': deg(r1),
      '--sd': `${fx(between(r, sway[0], sway[1]))}s`,
      '--sdelay': `${fx(-r() * sway[1])}s`,
    },
    svg
  );
}

/** A full-screen SVG drawn in screen pixels (for designs that must line up with win effects). */
const screen = (inner, cls = 'bg-full') => `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;

// ---------------- shapes ----------------

/** A cherry petal (with its little notch), centred on 0,0, about 18 units tall. */
const PETAL = 'M0 9C-7 4-7-5-2.2-8.4L0-5.6 2.2-8.4C7-5 7 4 0 9Z';

/** A five-petal cherry blossom at x,y. */
function blossomFlower(x, y, s, rot, op) {
  let g = '';
  for (let k = 0; k < 5; k++) {
    g += `<path d="${PETAL}" transform="rotate(${k * 72}) translate(0 -8)" style="fill:var(--accent);fill-opacity:${op}"/>`;
  }
  g += `<circle r="3" style="fill:var(--accent-2);fill-opacity:${fx(op + 0.15)}"/>`;
  return `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(rot)}) scale(${fx(s)})">${g}</g>`;
}

/** A six-armed snowflake (viewBox -10..10). `detail` adds more branches. */
function snowflake(detail = false) {
  let arm = 'M0 0V-9M0-5-2.6-7.2M0-5 2.6-7.2M0-2.5-1.8-3.8M0-2.5 1.8-3.8';
  if (detail) arm += 'M0-7-1.6-8.6M0-7 1.6-8.6M-1.3-4.3-2.3-4.1M1.3-4.3 2.3-4.1';
  let d = '';
  for (let k = 0; k < 6; k++) d += `<path d="${arm}" transform="rotate(${k * 60})"/>`;
  if (detail) d += '<polygon points="0,-2 1.73,-1 1.73,1 0,2 -1.73,1 -1.73,-1"/>';
  return d;
}

/** A four-point sparkle (viewBox -10..10). */
const SPARKLE = 'M0-10C1 -2 2-1 10 0 2 1 1 2 0 10-1 2-2 1-10 0-2-1-1-2 0-10Z';

/** A soft cloud: puffs as overlapping blurry ellipses (CSS gradients), darker underneath. */
function softCloud(r) {
  const puffs = [];
  const n = 5;
  for (let i = 0; i < n; i++) {
    const x = 14 + (i / (n - 1)) * 72 + between(r, -5, 5);
    const w = 18 + Math.sin((i / (n - 1)) * Math.PI) * 16 + r() * 6;
    const y = 62 - Math.sin((i / (n - 1)) * Math.PI) * 18;
    puffs.push(
      `radial-gradient(ellipse ${fx(w)}% ${fx(w * 1.5)}% at ${fx(x)}% ${fx(y)}%, ${tint('surface-2', 70)} 30%, transparent 70%)`
    );
    puffs.push(
      `radial-gradient(ellipse ${fx(w)}% ${fx(w * 1.2)}% at ${fx(x)}% ${fx(y + 14)}%, rgba(0,0,0,.14) 20%, transparent 70%)`
    );
  }
  return puffs.join(',');
}

/** A jagged lightning bolt from (x, 0) down to y = len, with a branch or two (px). */
function bolt(r, x, len) {
  // a zigzag path from (x0, y0): `steps` segments going down, each wandering up to `spread` sideways
  const step = (x0, y0, steps, spread) => {
    let d = `M${fx(x0)} ${fx(y0)}`;
    let cx = x0;
    let cy = y0;
    for (let i = 0; i < steps; i++) {
      cx += between(r, -spread, spread);
      cy += len / steps;
      d += `L${fx(cx)} ${fx(cy)}`;
    }
    return { d, cx, cy };
  };
  const main = step(x, 0, 10, 26);
  let d = main.d;
  for (let b = 0; b < 2; b++) {
    const at = 0.3 + r() * 0.4;
    const br = step(x + between(r, -30, 30), len * at, 4, 22);
    d += br.d.replace(/^M[^L]*/, `M${fx(x + between(r, -18, 18))} ${fx(len * at)}`);
  }
  return d;
}

// Stained glass (Temple). Colours come from the theme, mixed for more hues.
const GLASS = {
  cyan: 'var(--accent)',
  pink: 'var(--accent-2)',
  violet: 'color-mix(in srgb, var(--accent) 45%, var(--accent-2))',
  rose: 'color-mix(in srgb, var(--accent-2) 55%, var(--text))',
  ice: 'color-mix(in srgb, var(--accent) 45%, var(--text))',
  pale: 'var(--text)',
};
const LEAD = 'stroke:var(--bg);stroke-linejoin:round';
/** One piece of glass: path d in GLASS colour c at opacity o, with dark leading round it. */
const pane = (d, c, o) =>
  `<path d="${d}" style="fill:${GLASS[c]};fill-opacity:${o};${LEAD};stroke-width:2"/>`;
let glassIds = 0; // ids for clip paths, unique on the page

/** A stained-glass rose window (viewBox -100..100): rings of coloured glass in dark leading. */
function roseWindow() {
  let g = `<circle r="96" style="fill:var(--surface-2);fill-opacity:.4;stroke:var(--accent);stroke-width:2;stroke-opacity:.5"/>`;
  // the outer ring of small lobes
  for (let k = 0; k < 24; k++) {
    g += `<circle cy="-86" r="7" transform="rotate(${k * 15 + 7.5})" style="fill:${GLASS[k % 2 ? 'rose' : 'ice']};fill-opacity:.5;${LEAD};stroke-width:2"/>`;
  }
  // twelve pointed petals, each split down the middle with a jewel in it
  for (let k = 0; k < 12; k++) {
    const a = k * 30;
    const [c1, c2] = k % 2 ? ['pink', 'rose'] : ['cyan', 'ice'];
    g += `<g transform="rotate(${a})">`;
    g += pane('M0-36C13-46 15-62 0-78V-36Z', c1, 0.5);
    g += pane('M0-36C-13-46-15-62 0-78V-36Z', c2, 0.45);
    g += pane('M0-52a5 5 0 1 0 0.01 0Z', k % 2 ? 'violet' : 'pink', 0.7);
    g += '</g>';
    // small trefoils between the petals
    g += `<circle cy="-70" r="4.5" transform="rotate(${a + 15})" style="fill:${GLASS.violet};fill-opacity:.55;${LEAD};stroke-width:1.6"/>`;
  }
  // the inner ring: little pointed arches
  for (let k = 0; k < 12; k++) {
    g += `<g transform="rotate(${k * 30 + 15})">${pane('M-6-14V-24C-6-30-2-33 0-35 2-33 6-30 6-24V-14Z', k % 2 ? 'violet' : 'cyan', 0.55)}</g>`;
  }
  // the rosette in the middle
  for (let k = 0; k < 6; k++) {
    g += `<g transform="rotate(${k * 60})">${pane('M0-3C5-5 6-11 0-13-6-11-5-5 0-3Z', k % 2 ? 'pink' : 'rose', 0.65)}</g>`;
  }
  g += `<circle r="3.5" style="fill:${GLASS.pale};fill-opacity:.7;${LEAD};stroke-width:1.6"/>`;
  g += `<circle r="36" style="fill:none;${LEAD};stroke-width:3"/><circle r="79" style="fill:none;${LEAD};stroke-width:2.5"/><circle r="96" style="fill:none;${LEAD};stroke-width:3"/>`;
  return g;
}

/** A small quatrefoil roundel (viewBox -50..50). */
function roundel() {
  let g = `<circle r="46" style="fill:var(--surface-2);fill-opacity:.45;${LEAD};stroke-width:3"/>`;
  for (let k = 0; k < 8; k++) {
    g += `<circle cy="-38" r="6" transform="rotate(${k * 45 + 22.5})" style="fill:${GLASS[k % 2 ? 'pink' : 'cyan']};fill-opacity:.5;${LEAD};stroke-width:2"/>`;
  }
  for (let k = 0; k < 4; k++) {
    g += `<circle cy="-15" r="14" transform="rotate(${k * 90})" style="fill:${GLASS[k % 2 ? 'violet' : 'ice']};fill-opacity:.5;${LEAD};stroke-width:2.2"/>`;
  }
  g += `<circle r="9" style="fill:${GLASS.rose};fill-opacity:.65;${LEAD};stroke-width:2.2"/>`;
  return g;
}

/**
 * Where the lancet windows stand: two tall ones at the edges and, on wide
 * screens, two shorter ones inside them (CSS hides those in portrait).
 */
function lancets() {
  const list = [];
  for (const [x, w, inner] of [
    [6, 22, false],
    [94, 22, false],
    [21, 16, true],
    [79, 16, true],
  ]) {
    list.push({
      inner,
      box: {
        left: `calc(${x}% - ${w / 2}vmin)`,
        bottom: '-3vmin',
        width: `${w}vmin`,
        height: `${w * 3.2}vmin`,
      },
    });
  }
  return list;
}

// A lancet window, viewBox 0 0 100 320: an equilateral pointed arch holding
// two lights under a roundel. Each light is a lattice of diamond panes with
// three medallions of coloured glass.
const LANCET = 'M0 320V90A100 100 0 0 1 50 3.4 100 100 0 0 1 100 90V320Z';
/** One tall round-topped window opening (a "light") at x, 36 wide. */
const light = (x) => `M${x} 320V122A36 36 0 0 1 ${x + 18} 90.8 36 36 0 0 1 ${x + 36} 122V320Z`;

/** Colours for each pane of a lancet, chosen once per window. */
function seededPanes(r) {
  const tint = r() < 0.5 ? ['cyan', 'pink'] : ['pink', 'cyan'];
  return { tint, sprinkle: Array.from({ length: 400 }, () => r()) };
}

/** A lancet window's SVG from its colours (seededPanes): two lights of diamond panes and medallions under a roundel. */
function lancetSvg({ tint, sprinkle }) {
  const id = `bx-light${++glassIds}`;
  const groups = {}; // colour -> path data, so each colour is one path
  // add a pane's outline (path data `d`) to the path of its colour `c`
  const add = (c, d) => (groups[c] = (groups[c] || '') + d);
  let lattice = '';
  let rings = '';
  let n = 0;
  for (const [k, x0] of [
    [0, 10],
    [1, 54],
  ]) {
    const cx = x0 + 18;
    const medallions = [150, 210, 270].map((y, m) => ({ y, c: tint[(m + k) % 2] }));
    for (let row = 0; row < 30; row++) {
      const y = 86 + row * 8;
      for (let col = -1; col < 4; col++) {
        const x = x0 + col * 12 + (row % 2 ? 6 : 0);
        const s = sprinkle[n++ % sprinkle.length];
        const med = medallions.find((md) => Math.hypot(x - cx, y - md.y) < 15);
        let c;
        if (med) c = Math.hypot(x - cx, y - med.y) < 7 ? 'pale' : med.c;
        else if (s < 0.12) c = 'violet';
        else if (s < 0.2) c = 'rose';
        else if (s < 0.28) c = 'ice';
        else c = 'grey';
        add(c, `M${x} ${y - 8}L${x + 6} ${y} ${x} ${y + 8} ${x - 6} ${y}Z`);
      }
    }
    for (const md of medallions) rings += `<circle cx="${cx}" cy="${md.y}" r="15"/>`;
    // the diamond lattice
    // (the panes' edges run at 4:3, through every 16 units down the light's side)
    for (let d = 14; d < 390; d += 16) lattice += `M${x0} ${d}l40 53.33M${x0} ${d}l40 -53.33`;
  }
  const op = { pale: 0.7, cyan: 0.6, pink: 0.6, violet: 0.5, rose: 0.5, ice: 0.45, grey: 0.16 };
  let glass = '';
  for (const [c, d] of Object.entries(groups)) {
    glass += `<path d="${d}" style="fill:${c === 'grey' ? 'var(--muted)' : GLASS[c]};fill-opacity:${op[c]}"/>`;
  }
  return (
    `<svg viewBox="0 0 100 320" preserveAspectRatio="none"><defs><clipPath id="${id}"><path d="${light(10)}${light(54)}"/></clipPath></defs>` +
    `<path d="${LANCET}" style="fill:var(--surface-2);fill-opacity:.55"/>` +
    `<g clip-path="url(#${id})">${glass}` +
    `<path d="${lattice}" style="fill:none;stroke:var(--bg);stroke-width:1.3;stroke-opacity:.85"/>` +
    `<g style="fill:none;stroke:var(--bg);stroke-width:2">${rings}</g></g>` +
    // the roundel in the head: a quatrefoil
    '<g transform="translate(50 52)">' +
    `<circle r="20" style="fill:${GLASS.violet};fill-opacity:.35;${LEAD};stroke-width:2.5"/>` +
    [0, 90, 180, 270]
      .map(
        (a, i) =>
          `<circle cy="-9" r="8" transform="rotate(${a})" style="fill:${GLASS[i % 2 ? tint[1] : tint[0]]};fill-opacity:.6;${LEAD};stroke-width:2"/>`
      )
      .join('') +
    `<circle r="4" style="fill:${GLASS.pale};fill-opacity:.7;${LEAD};stroke-width:1.5"/></g>` +
    // the stone: lights, mullion and arch
    `<path d="${light(10)}${light(54)}" style="fill:none;stroke:var(--bg);stroke-width:3.5"/>` +
    `<path d="${LANCET}" style="fill:none;stroke:var(--surface-2);stroke-width:5"/>` +
    `<path d="${LANCET}" style="fill:none;stroke:var(--accent);stroke-width:1;stroke-opacity:.45"/>` +
    '</svg>'
  );
}

/** Light glowing through a lancet's two lights and roundel (for the pulse and the win). */
function lancetGlow(c, o) {
  return (
    `<svg viewBox="0 0 100 320" preserveAspectRatio="none"><g style="fill:${c};fill-opacity:${o}">` +
    `<path d="${light(10)}${light(54)}"/><circle cx="50" cy="52" r="20"/></g></svg>`
  );
}
const LANCET_GLOW = lancetGlow(GLASS.ice, 0.22);

/** A shard of coloured glass with its leading, for the win (viewBox -10..10). */
function glassShard(r, c) {
  const n = 3 + Math.floor(r() * 2);
  const pts = [];
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2 + between(r, -0.4, 0.4);
    const d = between(r, 5, 9.5);
    pts.push(`${fx(Math.cos(a) * d)},${fx(Math.sin(a) * d * 1.3)}`);
  }
  return (
    `<svg viewBox="-10 -13 20 26"><polygon points="${pts.join(' ')}" style="fill:${GLASS[c]};fill-opacity:.85;${LEAD};stroke-width:1.4"/>` +
    `<polyline points="${pts[0]} ${pts[1]}" style="fill:none;stroke:#fff;stroke-opacity:.7;stroke-width:.8"/></svg>`
  );
}

// Feathers (Plumage). Three variants are drawn once, in a hidden <defs>, and
// every feather on screen is a <use> of one of them. A feather hangs from its
// base at 0,0 and is 100 units long, with a rounded tip, a lit side and a
// shadow side, fine barbs inside, a soft fringe of barbs along its edges and a
// split or two in the vane.
/** The shapes of feather variant v (0-2), as SVG path data (worked out once). */
const featherShapes = [];
/** Feather variant v's shapes (made the first time, then reused). */
function featherShape(v) {
  return (featherShapes[v] ??= makeFeatherShape(v));
}
/** Work out feather variant v: its outline, shaded side, shaft, barbs and fringe as path data (0..100 long). */
function makeFeatherShape(v) {
  const notchAt = [13, 16, 19][v]; // which sample the split is at
  const bend = [1.8, -1.4, 2.6][v];
  const cx = (y) => bend * (y / 100) ** 2; // the shaft curves a little
  // widening from the base, then a rounded end
  const half = (y, side) => {
    const w =
      y <= 70
        ? 15 * Math.sin((Math.PI / 2) * (y / 70)) ** 0.6
        : 15 * Math.sqrt(Math.max(0, 1 - ((y - 70) / 32) ** 2));
    return side > 0 ? w : w * 0.88;
  };
  const ys = [];
  for (let y = 0; y <= 100; y += 4) ys.push(y);
  ys.push(102);
  // the outline down one side (1 or -1), with the split in the vane
  const edge = (side) =>
    ys.map((y, i) => {
      let w = half(y, side);
      if (side > 0 && (i === notchAt || i === notchAt + 1)) w *= 0.72; // the split
      if (side < 0 && i === notchAt - 6) w *= 0.8;
      return [cx(y) + side * w, y];
    });
  const line = (pts) => pts.map(([x, y]) => `${fx(x)} ${fx(y)}`).join('L'); // points -> path data
  const R = edge(1);
  const outline = `M${line([...R, ...edge(-1).reverse()])}Z`;
  const shadowSide = `M${line([...R, ...ys.map((y) => [cx(y), y]).reverse()])}Z`;
  let barbs = '';
  let fringe = '';
  for (let y = 6; y < 92; y += 3.5) {
    for (const side of [1, -1]) {
      barbs += `M${fx(cx(y))} ${fx(y)}L${fx(cx(y) + side * half(y, side) * 0.85)} ${fx(y + 9)}`;
    }
  }
  let k = v * 7;
  for (let y = 3; y < 99; y += 1.5) {
    for (const side of [1, -1]) {
      const w = half(y, side);
      const len = (y < 18 ? 2.2 : 1) * (0.5 + ((k++ * 37) % 10) / 12); // uneven, fluffier near the base
      fringe += `M${fx(cx(y) + side * (w - 1.5))} ${fx(y - 0.5)}l${fx(side * 1.6 * len)} ${fx(2.2 * len)}`;
    }
  }
  const shaft = `M0 0L${line(ys.filter((y) => y <= 92).map((y) => [cx(y), y]))}`;
  return { outline, shadowSide, barbs, fringe, shaft };
}

// the three feathers' colours: base, middle, tip (as [colour, colour, share of the first])
const FEATHER_SHADES = [
  [
    ['accent-2', 'bg', 0.75],
    ['accent', 'accent', 1],
    ['accent', '#fff', 0.75],
  ],
  [
    ['accent-2', 'bg', 0.7],
    ['accent', 'accent-2', 0.85],
    ['accent', '#fff', 0.9],
  ],
  [
    ['accent-2', 'bg', 0.85],
    ['accent', 'accent-2', 0.65],
    ['accent', 'accent', 1],
  ],
];

/** A theme colour (CSS variable name, no --) as "r,g,b". */
function featherRgb(name) {
  const c = getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim();
  if (c[0] === '#') {
    const x = c.length === 4 ? [...c.slice(1)].map((d) => d + d).join('') : c.slice(1, 7);
    return [0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16)).join(',');
  }
  return (c.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).join(',');
}

// Plumage's row pictures (object URLs) and the window they were painted for:
// showing the theme again at the same size reuses them instead of painting
// again (over half a second of work on a phone). Freed when the size changes.
let plumageUrls = [];
let plumageKey = '';

/** The theme's feather colours and shapes, ready to draw on a canvas context like `ctx`. */
function featherKit(ctx) {
  // the theme's colours, mixed here (a canvas can't use CSS variables)
  const root = getComputedStyle(document.documentElement);
  // "#abc" / "#aabbcc" -> [r, g, b]; a theme colour (by its variable name, or a #hex) -> [r, g, b];
  // a mix of two colours ([a, b, share of a]) at some opacity -> a canvas colour
  const hex = (c) => {
    const x = c.length === 4 ? [...c.slice(1)].map((d) => d + d).join('') : c.slice(1, 7);
    return [0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16));
  };
  // a theme colour by its variable's name ('accent'), or a "#hex" colour, as
  // [r, g, b]
  const rgb = (name) => {
    const c = name[0] === '#' ? name : root.getPropertyValue(`--${name}`).trim();
    return c[0] === '#' ? hex(c) : (c.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number);
  };
  // two colours mixed (`k` of a, the rest b) at the opacity `alpha`, as a
  // colour a canvas takes: "rgba(…)"
  const mix = ([a, b, k], alpha = 1) => {
    const A = rgb(a);
    const B = rgb(b);
    return `rgba(${A.map((x, i) => Math.round(x * k + B[i] * (1 - k))).join(',')},${alpha})`;
  };
  const shapes = [0, 1, 2].map((v) => {
    const f = featherShape(v);
    const grad = ctx.createLinearGradient(0, 0, 0, 102);
    FEATHER_SHADES[v].forEach((s, i) => grad.addColorStop(i / 2, mix(s)));
    return { grad, ...Object.fromEntries(Object.entries(f).map(([k, d]) => [k, new Path2D(d)])) };
  });
  const shaftColor = mix(['accent', '#fff', 0.5], 0.6);
  // draw feather shapes f onto canvas context c (the caller positions and turns it)
  const draw = (c, f) => {
    c.fillStyle = f.grad;
    c.fill(f.outline);
    c.strokeStyle = f.grad;
    c.lineCap = 'round';
    c.globalAlpha = 0.45;
    c.lineWidth = 0.5;
    c.stroke(f.fringe);
    c.globalAlpha = 0.2;
    c.fillStyle = '#3a1800';
    c.fill(f.shadowSide);
    c.globalAlpha = 0.07;
    c.strokeStyle = '#3a1800';
    c.stroke(f.barbs);
    c.globalAlpha = 1;
    c.strokeStyle = shaftColor;
    c.lineWidth = 1.1;
    c.stroke(f.shaft);
  };
  return { shapes, draw };
}

/**
 * The three feathers drawn once each, as small canvases at `k` pixels per
 * unit; everything else stamps copies of these, which is far quicker than
 * drawing every barb of every feather.
 */
function featherSprites(k) {
  let kit;
  return [0, 1, 2].map((v) => {
    const c = document.createElement('canvas');
    c.width = Math.ceil(44 * k);
    c.height = Math.ceil(108 * k);
    const ctx = c.getContext('2d');
    kit ??= featherKit(ctx); // (its gradients and shapes work on any canvas)
    ctx.setTransform(k, 0, 0, k, 22 * k, 4 * k);
    kit.draw(ctx, kit.shapes[v]);
    return c;
  });
}
/** Draw sprite f (from featherSprites) with its base at the current origin, 100 units long. */
const stamp = (ctx, f) => ctx.drawImage(f, -22, -4, 44, 108);

/** The three feathers as pictures (data URLs), for feathers that fly about. */
function featherPictures() {
  featherPics ??= featherSprites(3).map((c) => c.toDataURL()); // (made once: they never change)
  return featherPics;
}
let featherPics = null;

/**
 * Paints feathers into a canvas (Plumage's rows). A canvas is a plain picture
 * once drawn, so moving it costs the phone almost nothing; SVG feathers with
 * a blur and a shadow made it redo the filters as the rows rippled.
 * `rows` are drawn bottom row first, each casting a soft shadow on the ones
 * under it. Each feather is [x, y, turn (deg), scale, variant].
 */
function paintFeathers(canvas, rows, sprites, { shadowY, shadowBlur, W, H, left, top }) {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5); // a touch below the screen's sharpness: softer edges, and much less to draw
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext('2d');
  const layer = document.createElement('canvas');
  layer.width = canvas.width;
  layer.height = canvas.height;
  const lc = layer.getContext('2d');
  for (const row of rows) {
    // the strip this row covers (its feathers hang about 1.15 lengths, plus its shadow)
    const ys = row.map((f) => f[1]);
    const len = Math.max(...row.map((f) => f[3])) * 100;
    const y0 = Math.max(0, Math.floor((Math.min(...ys) - len * 0.12) * dpr));
    const y1 = Math.min(layer.height, Math.ceil((Math.max(...ys) + len * 1.15) * dpr));
    lc.setTransform(1, 0, 0, 1, 0, 0);
    lc.clearRect(0, y0, layer.width, y1 - y0);
    for (const [x, y, turn, scale, v] of row) {
      lc.setTransform(dpr, 0, 0, dpr, 0, 0);
      lc.translate(x, y);
      lc.rotate((turn * Math.PI) / 180);
      lc.scale(scale, scale);
      stamp(lc, sprites[v]);
    }
    // onto the canvas with its shadow
    ctx.save();
    ctx.shadowColor = 'rgba(42,16,0,.6)';
    ctx.shadowOffsetY = shadowY * dpr;
    ctx.shadowBlur = shadowBlur * dpr * 2;
    ctx.drawImage(layer, 0, y0, layer.width, y1 - y0, 0, y0, layer.width, y1 - y0); // only its strip
    ctx.restore();
  }
  // the light over it all, in screen terms (this canvas starts at left, top):
  // a warm glow from the top left, a warm tint, and darker edges
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  ctx.setTransform(dpr, 0, 0, dpr, -left * dpr, -top * dpr);
  // CSS-style elliptical gradients reaching the farthest corner
  const glow = (fx0, fy0, stops) => {
    const cx = W * fx0;
    const cy = H * fy0;
    const rx = Math.max(cx, W - cx) * Math.SQRT2;
    const ry = Math.max(cy, H - cy) * Math.SQRT2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(rx / ry, 1);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, ry);
    stops.forEach(([o, c]) => g.addColorStop(o, c));
    ctx.fillStyle = g;
    // the whole band, not just the screen: it's wider than the screen so its
    // swaying never shows an edge, and that overhang must be shaded too
    ctx.fillRect(-1e4, -1e4, 2e4, 2e4);
    ctx.restore();
  };
  ctx.fillStyle = 'rgba(74,36,0,.14)';
  ctx.fillRect(-1e4, -1e4, 2e4, 2e4);
  const bg = featherRgb('bg');
  glow(0.5, 0.45, [
    [0.35, `rgba(${bg},0)`],
    [1, `rgba(${bg},.55)`],
  ]);
  glow(0.22, 0.12, [
    [0, 'rgba(255,240,190,.14)'],
    [0.55, 'rgba(255,240,190,0)'],
  ]);
  ctx.restore();
}

// ---------------- Meadow, Swamp and Alleycat pieces ----------------

/** A smooth rolling line across the screen, as the top of a filled shape down to `bottom` (px). */
function hillPath(r, W, base, amp, bottom) {
  const waves = [0, 1, 2].map((k) => ({
    f: (k + 1) * between(r, 0.6, 1.3),
    p: r() * 6.3,
    a: amp / (k + 1.2),
  }));
  let d = '';
  for (let x = -20; x <= W + 20; x += 12) {
    const y = base + waves.reduce((s, w) => s + Math.sin((x / W) * Math.PI * w.f + w.p) * w.a, 0);
    d += `${d ? 'L' : 'M'}${fx(x)} ${fx(y)}`;
  }
  return `${d}L${fx(W + 20)} ${fx(bottom)}L-20 ${fx(bottom)}Z`;
}

let cloudIds = 0; // ids for clip paths, unique on the page
/**
 * A cumulus cloud (viewBox 0 0 100 60): a dome of puffs with a flat bottom,
 * shaded in three tones — blue-grey underneath, then pale, then white on top —
 * each tone following the puffs' outline.
 */
function flatCloud(r) {
  const id = `bx-cloudclip${++cloudIds}`;
  // puffs along a dome: big ones in the middle, small at the ends, all
  // overlapping so the outline is one soft lumpy curve
  const puffs = [];
  const n = 11 + Math.floor(r() * 4);
  const lean = between(r, -0.15, 0.15);
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const dome = Math.pow(
      Math.sin(Math.min(Math.max(t + lean * Math.sin(t * Math.PI), 0), 1) * Math.PI),
      0.8
    );
    const rad = 5 + dome * between(r, 11, 17);
    puffs.push([6 + t * 88 + between(r, -2, 2), 52 - rad * 0.85 - dome * between(r, 4, 9), rad]);
  }
  // a second, smaller dome or two on top
  for (let i = 0; i < 2; i++) {
    if (r() < 0.4) continue;
    puffs.push([between(r, 30, 70), between(r, 14, 22), between(r, 9, 13)]);
  }
  // every puff, moved by dx,dy and scaled by k (one tone of the cloud)
  const shape = (dx, dy, k) =>
    puffs.map(([x, y, rad]) => `<circle cx="${fx(x + dx)}" cy="${fx(y + dy)}" r="${fx(rad * k)}"/>`).join('');
  return (
    `<svg viewBox="0 0 100 60"><defs><clipPath id="${id}"><rect width="100" height="51"/></clipPath></defs>` +
    `<g clip-path="url(#${id})"><g style="fill:#b7d2ee">${shape(0, 0, 1)}</g>` +
    `<g style="fill:#e3effb">${shape(-0.5, -3.5, 0.97)}</g>` +
    `<g style="fill:#ffffff">${shape(-1.5, -6, 0.86)}</g></g></svg>`
  );
}
/** A long thin wisp of cloud (viewBox 0 0 100 10). */
function wisp(r) {
  let g = '';
  for (let i = 0; i < 3; i++) {
    g += `<ellipse cx="${fx(between(r, 35, 65))}" cy="${fx(4 + i * 1.6)}" rx="${fx(between(r, 25, 48))}" ry="${fx(between(r, 1.2, 2))}" style="fill:#fff;fill-opacity:${fx(between(r, 0.45, 0.8))}"/>`;
  }
  return `<svg viewBox="0 0 100 10" preserveAspectRatio="none">${g}</svg>`;
}

/** A soft irregular blob (for leaves and foliage), as a closed path. */
function blob(r, cx, cy, rx, ry, n = 12, jitter = 0.25) {
  const pts = [];
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2;
    const j = 1 - jitter + r() * jitter * 2;
    pts.push([cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j]);
  }
  // the midpoint between point i and the next (the curve passes through these)
  const mid = (i) => {
    const [x1, y1] = pts[i % n];
    const [x2, y2] = pts[(i + 1) % n];
    return [(x1 + x2) / 2, (y1 + y2) / 2];
  };
  let d = `M${fx(mid(0)[0])} ${fx(mid(0)[1])}`;
  for (let i = 1; i <= n; i++)
    d += `Q${fx(pts[i % n][0])} ${fx(pts[i % n][1])} ${fx(mid(i)[0])} ${fx(mid(i)[1])}`;
  return d + 'Z';
}

/**
 * A bald cypress standing in water (px, base at y0): a buttressed trunk,
 * crooked branches holding flat clumps of feathery foliage, Spanish moss
 * hanging in drapes, and a few knees poking out of the water.
 */
function cypress(r, x, y0, s, color, moss) {
  const lean = between(r, -6, 6) * s;
  const H = 150 * s;
  const at = (t) => x + lean * t * t; // the trunk's middle at height t (0..1)
  let L = '';
  let R = '';
  for (let k = 0; k <= 12; k++) {
    const t = k / 12;
    // wide flared base narrowing fast, then a slow taper
    const w = (2.2 + 9 * Math.pow(1 - Math.min(t * 4, 1), 2) + 1.8 * (1 - t)) * s;
    const y = y0 - t * H;
    L += `${k ? 'L' : 'M'}${fx(at(t) - w)} ${fx(y)}`;
    R = `L${fx(at(t) + w)} ${fx(y)}` + R;
  }
  let g = `<path d="${L}${R}Z"/>`;
  // knees around the base
  for (let k = 0; k < 4; k++) {
    const kx = x + between(r, -26, 26) * s;
    const kh = between(r, 3, 7) * s;
    g += `<path d="M${fx(kx - 2.2 * s)} ${fx(y0)}L${fx(kx)} ${fx(y0 - kh)}L${fx(kx + 2.2 * s)} ${fx(y0)}Z"/>`;
  }
  let branches = '';
  let leaves = '';
  let drapes = '';
  const nb = 6 + Math.floor(r() * 3);
  for (let b = 0; b < nb; b++) {
    const t = 0.42 + (b / nb) * 0.55;
    const side = b % 2 ? 1 : -1;
    const bx = at(t);
    const by = y0 - t * H;
    const len = between(r, 14, 30) * s * (1.15 - t * 0.5);
    const ex = bx + side * len;
    const ey = by - between(r, 4, 12) * s;
    branches += `M${fx(bx)} ${fx(by)}Q${fx(bx + side * len * 0.5)} ${fx(by - 2 * s)} ${fx(ex)} ${fx(ey)}`;
    // a clump of foliage on the branch: flat on top, ragged
    const cx = bx + side * len * 0.75;
    for (let k = 0; k < 3; k++) {
      const lx = cx + between(r, -8, 8) * s;
      const ly = ey + between(r, -5, 2) * s;
      const rx = between(r, 9, 15) * s;
      leaves += blob(r, lx, ly, rx, rx * 0.42, 12, 0.3);
      // moss hanging from it in thin wavy strands
      const strands = Math.floor(between(r, 0, 4));
      for (let m = 0; m < strands; m++) {
        const mx = lx + between(r, -rx * 0.7, rx * 0.7);
        const my = ly + rx * 0.2;
        const ml = between(r, 6, 34) * s;
        const wv = between(r, 0.8, 2) * s * (r() < 0.5 ? -1 : 1);
        drapes += `M${fx(mx)} ${fx(my)}q${fx(wv)} ${fx(ml / 4)} 0 ${fx(ml / 2)}t0 ${fx(ml / 2)}`;
      }
    }
  }
  // a crown at the top
  leaves += blob(r, at(1), y0 - H - 2 * s, 14 * s, 6 * s, 12, 0.3);
  return (
    `<g style="fill:${color}">${g}<path d="${leaves}"/></g>` +
    `<path d="${branches}" style="fill:none;stroke:${color};stroke-width:${fx(2.4 * s)};stroke-linecap:round"/>` +
    `<path d="${drapes}" style="fill:none;stroke:${moss};stroke-width:${fx(1.3 * s)};stroke-linecap:round"/>`
  );
}

/** A little daisy-like flower (viewBox -10..10). */
function meadowFlower(petal, middle = '#ffd84a') {
  let g = '';
  for (let k = 0; k < 6; k++)
    g += `<ellipse cy="-5" rx="2.6" ry="4.6" transform="rotate(${k * 60})" style="fill:${petal}"/>`;
  return `<svg viewBox="-10 -10 20 20">${g}<circle r="2.6" style="fill:${middle}"/></svg>`;
}
const MEADOW_PETALS = ['#ffffff', '#f7a8c8', '#ffe066', '#cdb0f5'];

/** A butterfly (viewBox -10..10); the wings flap by squashing sideways. */
function butterfly(c) {
  return (
    `<svg viewBox="-10 -10 20 20"><g style="fill:${c}">` +
    '<path d="M0-1C-4-9-10-8-9-3-8 1-3 1 0 0ZM0-1C4-9 10-8 9-3 8 1 3 1 0 0Z"/>' +
    '<path d="M0 0C-3 1-7 4-5 7-3 8-1 4 0 1ZM0 0C3 1 7 4 5 7 3 8 1 4 0 1Z" style="fill-opacity:.8"/></g>' +
    '<path d="M0-3V5" style="stroke:#3a2a1a;stroke-width:1.2;stroke-linecap:round"/></svg>'
  );
}

/** Rain as a tile that glides down (a bg-pan layer); `id` must be unique. */
function rainTile(r, id, w, hgt, n, op, len) {
  let lines = '';
  for (let i = 0; i < n; i++) {
    const x = between(r, 0, w);
    const y = between(r, 0, hgt);
    lines += `<line x1="${fx(x)}" y1="${fx(y)}" x2="${fx(x - len * 0.12)}" y2="${fx(y + len)}"/>`;
    lines += `<line x1="${fx(x)}" y1="${fx(y - hgt)}" x2="${fx(x - len * 0.12)}" y2="${fx(y - hgt + len)}"/>`;
  }
  return `<svg class="bg-tile" width="200%" height="200%" style="top:-${hgt}px;left:-${w}px"><defs><pattern id="${id}" width="${w}" height="${hgt}" patternUnits="userSpaceOnUse"><g style="stroke:var(--text);stroke-opacity:${op};stroke-width:1.3;stroke-linecap:round">${lines}</g></pattern></defs><rect width="100%" height="100%" fill="url(#${id})"/></svg>`;
}

/**
 * Pixel art: rows of characters drawn as p-sized squares, one colour per
 * character (`colors`), runs merged into single rects. Other characters are
 * left empty.
 */
function pixels(rows, colors, p, x0 = 0, y0 = 0) {
  let out = '';
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      let n = 1;
      while (row[x + n] === ch) n++;
      if (colors[ch])
        out += `<rect x="${fx(x0 + x * p)}" y="${fx(y0 + y * p)}" width="${fx(n * p)}" height="${fx(p)}" style="fill:${colors[ch]}"/>`;
      x += n;
    }
  });
  return out;
}

// Pixel cats. O outline (a darker shade of the fur), B fur, L light fur, P
// pink (ears, nose), E eye, W the eye's shine. Eyes are also drawn in their
// own layer so they can blink; the tail has two frames, so it swishes.
const CAT_SIT = [
  '..O.......O.......',
  '.OPO.....OPO......',
  '.OPBO...OBPO......',
  '.OBBBOOOBBBO......',
  'OBBBBBBBBBBBO.....',
  'OBBBBBBBBBBBO.....',
  'OBWEBBBBBWEBO.....',
  'OBEEBBBBBEEBO.....',
  'OBBBLLPLLBBBO.....',
  '.OBBLLLLLBBO......',
  '..OBBLLLBBBOO.....',
  '..OBLLLBBBBBBO....',
  '.OBBLLLBBBBBBBO...',
  '.OBBLLLBBBBBBBO...',
  '.OBBLLLBBBBBBBBO..',
  '.OBBLLBBBBBBBBBO..',
  '.OBLOLBBBBBBBBBO..',
  '.OLLOLLOBBBBBBBO..',
  '..OOOOOOOOOOOOO...',
];
const CAT_TAILS = [
  [
    '....................',
    '.................OO.',
    '................OBBO',
    '................OBO.',
    '...............OBBO.',
    '..............OBBO..',
    '..............OOO...',
  ],
  [
    '....................',
    '....................',
    '..................O.',
    '.................OBO',
    '................OBO.',
    '..............OOBO..',
    '..............OOO...',
  ],
];
const CAT_LOAF = [
  '..O.......O.........',
  '.OPO.....OPO........',
  '.OPBO...OBPO........',
  '.OBBBOOOBBBOOOOOO...',
  'OBBBBBBBBBBBBBBBBOO.',
  'OBWEBBBBBWEBBBBBBBBO',
  'OBEEBBBBBEEBBBBBBBBO',
  'OBBBLLPLLBBBBBBBBBBO',
  '.OBBLLLLLBBBBBBBBBBO',
  '..OLLOLLOBBBBBBBBBBO',
  '..OOOOOOOOOOOOOOOOO.',
];
// asleep, curled up (eyes shut, so no eye layer)
const CAT_SLEEP = [
  '..O...O.............',
  '.OPO.OPO............',
  '.OBBOBBOOOOOOOO.....',
  'OBBBBBBBBBBBBBBOO...',
  'OBOOBOOBBBBBBBBBBO..',
  'OBBBPBBBBBBBBBBBBBO.',
  'OLLLLLLBBBBBBBBBBBO.',
  '.OLLLLOBBBBBBBBBBBO.',
  '..OOOOBBBBBBBBBBBO..',
  '...OBBBBBBBBBBBOOBO.',
  '....OOOOOOOOOOOBBO..',
  '..............OOO...',
];
const CAT_COATS = [
  { O: '#8a4416', B: '#e5893a', L: '#f8e8d2', W: '#d8ff9a' }, // ginger
  { O: '#4b505c', B: '#959baa', L: '#e0e4ea', W: '#ffe07a' }, // grey
  { O: '#5e5e78', B: '#26262f', L: '#3a3a48', W: '#c6ff5a' }, // black
  { O: '#7d7a72', B: '#ece8df', L: '#ffffff', W: '#9fe8ff' }, // white
  { O: '#5e5e78', B: '#23232c', L: '#f0eee8', W: '#9fe8ff' }, // tuxedo
  { O: '#5a3a22', B: '#a87b52', L: '#e8d5bd', W: '#ffd84a' }, // brown tabby
];
// the win: a neon cat's head that flickers on, and paw prints
const NEON_CAT = [
  '....X...............X....',
  '....XX.............XX....',
  '....X.X...........X.X....',
  '....X..X.........X..X....',
  '....X...XXXXXXXXX...X....',
  '...X.................X...',
  '...X.................X...',
  '..X....YY.......YY....X..',
  '..X....YY.......YY....X..',
  '..X...................X..',
  'WWX.........P.........XWW',
  '..X........P.P........X..',
  'WWWX....P.......P....XWWW',
  '....X....PPPPPPP....X....',
  '.....XX...........XX.....',
  '.......XXXXXXXXXXX.......',
];
const PAW = ['.X.X.', 'X...X', '.XXX.', 'XXXXX', '.XXX.'];
const ZED = ['XXX', '..X', '.X.', 'X..', 'XXX'];

// ---------------- designs ----------------

export const EXTRA_DESIGNS = {
  // Two flowering cherry boughs swaying in the top corners, petals tumbling down.
  blossom(r) {
    // one bough (flip: the mirror one, for the other corner): a branch with flowers along it
    const bough = (flip) => {
      let flowers = '';
      const pts = [
        [70, 52],
        [120, 70],
        [150, 44],
        [205, 98],
        [240, 76],
        [270, 130],
        [300, 112],
        [180, 140],
        [95, 30],
        [330, 150],
      ];
      for (const [x, y] of pts) {
        flowers += blossomFlower(
          x + between(r, -6, 6),
          y + between(r, -6, 6),
          between(r, 0.8, 1.35),
          r() * 72,
          fx(between(r, 0.4, 0.62))
        );
      }
      for (let i = 0; i < 9; i++) {
        flowers += blossomFlower(
          between(r, 40, 340),
          between(r, 30, 160),
          between(r, 0.4, 0.6),
          r() * 72,
          0.3
        );
      }
      const branch =
        `<path d="M-20 10C60 30 120 50 180 80S290 120 360 160" style="fill:none;stroke:var(--text);stroke-opacity:.2;stroke-width:7;stroke-linecap:round"/>` +
        `<path d="M110 52C130 30 150 26 175 20M200 88C215 110 235 120 262 126M70 36C80 60 95 70 110 80M265 118C280 100 300 98 320 92" style="fill:none;stroke:var(--text);stroke-opacity:.17;stroke-width:3.5;stroke-linecap:round"/>`;
      return el(
        `bx-bough ${flip ? 'bx-bough-r' : ''}`,
        { '--d': `${fx(between(r, 9, 13))}s`, '--delay': `${fx(-r() * 10)}s` },
        `<svg viewBox="0 0 400 220"${flip ? ' style="transform:scaleX(-1)"' : ''}>${branch}${flowers}</svg>`
      );
    };
    let h = '';
    // soft dreamy light
    for (let i = 0; i < 5; i++) {
      const s = between(r, 26, 48);
      h += el('bg-shape bg-float', {
        left: `${fx(r() * 90)}%`,
        top: `${fx(20 + r() * 75)}%`,
        width: `${fx(s)}vmin`,
        height: `${fx(s)}vmin`,
        'border-radius': '50%',
        background: `radial-gradient(closest-side, ${tint(i % 2 ? 'accent' : 'accent-2', 9)}, transparent)`,
        '--dx': `${fx(between(r, -6, 6))}vmin`,
        '--dy': `${fx(between(r, -6, 6))}vmin`,
        ...timing(r, 24, 40),
      });
    }
    h += bough(false) + bough(true);
    for (let i = 0; i < 28; i++) {
      const s = between(r, 2.6, 5.4);
      const t0 = r() * 360;
      h += drifter(
        r,
        {
          x: r() * 100,
          size: s,
          fall: [14 + (5.4 - s) * 4, 24 + (5.4 - s) * 5],
          sway: [2.6, 5.5],
          swayX: between(r, 3, 8),
          turn: [t0, t0 + between(r, 140, 300)],
          inner: 'bx-tumble',
        },
        `<svg viewBox="-10 -10 20 20"><path d="${PETAL}" style="fill:var(--accent);fill-opacity:${fx(between(r, 0.38, 0.7))}"/></svg>`
      );
    }
    return h;
  },

  // Snow falling over a faceted ice field, with a slow glint crossing the ice.
  glacier(r) {
    // low-poly ice: a ridge across the bottom, filled with triangles
    let ice = '';
    const top = [];
    for (let x = 0; x <= 1000; x += 100) top.push([x, between(r, 130, 290)]);
    for (let i = 0; i < top.length - 1; i++) {
      const [x0, y0] = top[i];
      const [x1, y1] = top[i + 1];
      const mid = [(x0 + x1) / 2 + between(r, -10, 10), between(r, 300, 360)];
      // a facet's fill: theme colour c at opacity o
      const shade = (o, c = 'accent') => `style="fill:var(--${c});fill-opacity:${fx(o)}"`;
      ice += `<polygon points="${x0},${fx(y0)} ${x1},${fx(y1)} ${fx(mid[0])},${fx(mid[1])}" ${shade(between(r, 0.08, 0.16))}/>`;
      ice += `<polygon points="${x0},${fx(y0)} ${fx(mid[0])},${fx(mid[1])} ${x0},400" ${shade(between(r, 0.05, 0.1))}/>`;
      ice += `<polygon points="${x1},${fx(y1)} ${fx(mid[0])},${fx(mid[1])} ${x1},400" ${shade(between(r, 0.04, 0.09), 'accent-2')}/>`;
      ice += `<polygon points="${fx(mid[0])},${fx(mid[1])} ${x0},400 ${x1},400" ${shade(between(r, 0.1, 0.18))}/>`;
    }
    let h = el('bg-glow', {
      background: `radial-gradient(ellipse at 80% 0%, ${tint('accent-2', 12)}, transparent 60%)`,
    });
    h += el(
      'bx-ice',
      {},
      `<svg viewBox="0 0 1000 400" preserveAspectRatio="none"><g style="stroke:#fff;stroke-opacity:.35;stroke-width:1;stroke-linejoin:round">${ice}</g></svg>`
    );
    // the glint over the ice fades in from above (no hard top edge)
    h += el('bg-sweep', {
      '--d': '14s',
      top: '45%',
      '-webkit-mask-image': 'linear-gradient(transparent, #000 40%)',
      'mask-image': 'linear-gradient(transparent, #000 40%)',
      background: `linear-gradient(100deg, transparent 20%, ${tint('accent', 12)}, rgba(255,255,255,.35), transparent 80%)`,
    });
    for (let i = 0; i < 12; i++) {
      const s = between(r, 1.2, 2.4);
      h += el(
        'bg-shape bg-twinkle',
        {
          left: `${fx(r() * 100)}%`,
          top: `${fx(between(r, 62, 96))}%`,
          width: `${fx(s)}vmin`,
          height: `${fx(s)}vmin`,
          ...timing(r, 2.5, 5),
        },
        `<svg viewBox="-10 -10 20 20"><path d="${SPARKLE}" style="fill:#fff"/></svg>`
      );
    }
    for (let i = 0; i < 30; i++) {
      const s = between(r, 1.8, 6);
      h += drifter(
        r,
        {
          x: r() * 100,
          size: s,
          fall: [18 + (6 - s) * 5, 28 + (6 - s) * 6],
          sway: [4, 8],
          swayX: between(r, 2, 6),
          turn: [0, between(r, 60, 180)],
        },
        `<svg viewBox="-10 -10 20 20"><g style="fill:none;stroke:var(--accent);stroke-opacity:${fx(0.3 + s / 14)};stroke-width:1;stroke-linecap:round">${snowflake(s > 3.6)}</g></svg>`
      );
    }
    return h;
  },

  // A giant sunflower head turning slowly in the bottom-left corner (seeds set
  // at the golden angle, like the real thing), a smaller one top-right, pollen.
  sunflower(r) {
    const W = window.innerWidth;
    const H = window.innerHeight;
    // one sunflower head at cx,cy (radius R): two rings of petals round a disc of `seeds` in spirals
    const head = (cx, cy, R, seeds, spin, rev) => {
      const Rs = R * 0.6; // seed disc
      let svg = '';
      // two rings of petals
      for (let ring = 0; ring < 2; ring++) {
        const n = 34;
        for (let k = 0; k < n; k++) {
          const a = (k + ring * 0.5) * (360 / n);
          const len = R * (ring ? 0.34 : 0.4);
          svg += `<ellipse cx="0" cy="${fx(-(Rs + len * 0.5))}" rx="${fx(R * 0.055)}" ry="${fx(len * 0.5)}" transform="rotate(${fx(a)})" style="fill:var(--accent);fill-opacity:${ring ? 0.13 : 0.2}"/>`;
        }
      }
      svg += `<circle r="${fx(Rs * 1.02)}" style="fill:var(--text);fill-opacity:.05"/>`;
      for (let k = 1; k <= seeds; k++) {
        const q = Math.sqrt(k / seeds);
        const a = k * 2.39996; // golden angle in radians
        const rad = Rs * q;
        const s = 1.4 + q * (R / 70);
        const col = k % 21 < 3 ? 'accent-2' : q < 0.35 ? 'text' : 'accent';
        const op = col === 'accent-2' ? 0.26 : col === 'text' ? 0.14 : 0.3;
        svg += `<circle cx="${fx(Math.cos(a) * rad)}" cy="${fx(Math.sin(a) * rad)}" r="${fx(s)}" style="fill:var(--${col});fill-opacity:${op}"/>`;
      }
      return el(
        `bx-head ${rev ? 'bg-spin-rev' : 'bg-spin'}`,
        {
          left: `${fx(cx - R)}px`,
          top: `${fx(cy - R)}px`,
          width: `${fx(R * 2)}px`,
          height: `${fx(R * 2)}px`,
          '--d': `${spin}s`,
        },
        `<svg viewBox="${fx(-R)} ${fx(-R)} ${fx(R * 2)} ${fx(R * 2)}">${svg}</svg>`
      );
    };
    const M = Math.max(W, H);
    layout.sun = { R: M * 0.62, seeds: 520, cx: W * 0.12, cy: H * 0.9, spin: 320 };
    let h = el('bg-glow', {
      background: `radial-gradient(ellipse at 15% 95%, ${tint('accent', 12)}, transparent 65%)`,
    });
    h += head(W * 0.12, H * 0.9, M * 0.62, 520, layout.sun.spin, false);
    h += head(W * 0.96, H * 0.05, M * 0.26, 200, 240, true);
    for (let i = 0; i < 16; i++) {
      const s = between(r, 0.6, 1.4);
      h += el('bg-shape bg-float', {
        left: `${fx(r() * 100)}%`,
        top: `${fx(r() * 100)}%`,
        width: `${fx(s)}vmin`,
        height: `${fx(s)}vmin`,
        'border-radius': '50%',
        background: `var(--${i % 3 ? 'accent' : 'accent-2'})`,
        opacity: fx(between(r, 0.3, 0.6)),
        '--dx': `${fx(between(r, -8, 8))}vmin`,
        '--dy': `${fx(between(r, -10, 4))}vmin`,
        ...timing(r, 12, 22),
      });
    }
    return h;
  },

  // Curtains of the northern lights rippling over a mountain ridge.
  aurora(r) {
    let stars = '';
    for (let i = 0; i < 90; i++) {
      stars += `<circle cx="${fx(r() * 1000)}" cy="${fx(r() * 650)}" r="${fx(between(r, 0.6, 1.6))}" style="fill:var(--text);fill-opacity:${fx(between(r, 0.25, 0.7))}"/>`;
    }
    let h = `<svg class="bg-full" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice">${stars}</svg>`;
    for (let i = 0; i < 8; i++) {
      h += el('bg-shape bg-twinkle', {
        left: `${fx(r() * 100)}%`,
        top: `${fx(r() * 55)}%`,
        width: '0.7vmin',
        height: '0.7vmin',
        'border-radius': '50%',
        background: 'var(--text)',
        ...timing(r, 3, 6),
      });
    }
    h += auroraCurtains(r, 4, 1);
    // mountains: a far ridge and a near one
    const ridge = (base, a, b, step) => {
      let pts = `0,400 0,${base} `;
      let x = 0;
      while (x < 1000) {
        const w = step * between(r, 0.6, 1.4);
        pts += `${fx(x + w / 2)},${fx(base - between(r, a, b))} ${fx(Math.min(x + w, 1000))},${fx(base - between(r, 0, a / 2))} `;
        x += w;
      }
      return `${pts}1000,400`;
    };
    h += el(
      'bx-ice',
      { height: '34%' },
      `<svg viewBox="0 0 1000 400" preserveAspectRatio="none"><polygon points="${ridge(250, 60, 170, 160)}" style="fill:#000;fill-opacity:.18"/><polygon points="${ridge(320, 40, 120, 120)}" style="fill:#000;fill-opacity:.3"/></svg>`
    );
    return h;
  },

  // Rain in two layers, slow clouds, and now and then lightning far away.
  storm(r) {
    // a tile of n slanted raindrops (w x hgt px, `len` long) that repeats as it falls: one layer of rain
    const rain = (id, w, hgt, n, op, len) => {
      let lines = '';
      for (let i = 0; i < n; i++) {
        const x = between(r, 0, w);
        const y = between(r, 0, hgt);
        lines += `<line x1="${fx(x)}" y1="${fx(y)}" x2="${fx(x - len * 0.18)}" y2="${fx(y + len)}"/>`;
        // the copy that wraps round the tile's bottom edge
        lines += `<line x1="${fx(x)}" y1="${fx(y - hgt)}" x2="${fx(x - len * 0.18)}" y2="${fx(y - hgt + len)}"/>`;
      }
      return `<svg class="bg-tile" width="200%" height="200%" style="top:-${hgt}px;left:-${w}px"><defs><pattern id="${id}" width="${w}" height="${hgt}" patternUnits="userSpaceOnUse"><g style="stroke:var(--text);stroke-opacity:${op};stroke-width:1.3;stroke-linecap:round">${lines}</g></pattern></defs><rect width="100%" height="100%" fill="url(#${id})"/></svg>`;
    };
    let h = el('bg-glow', { background: `linear-gradient(${tint('surface-2', 30)}, transparent 45%)` });
    // far lightning: a soft glow in the clouds and a faint bolt
    // (the glow and the bolt flicker together, so they're one layer, not two)
    h += el(
      'bx-flash',
      {
        '--d': '13s',
        inset: 0,
        background: `radial-gradient(ellipse at 30% 8%, rgba(255,255,255,.28), transparent 55%)`,
      },
      `<svg class="bg-full" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice"><path d="${bolt(r, 300, 330)}" style="fill:none;stroke:var(--accent-2);stroke-opacity:.5;stroke-width:2;stroke-linejoin:round"/></svg>`
    );
    h += el(
      'bg-pan',
      { '--px': '0px', '--py': '180px', '--d': '1.5s' },
      rain('bxRainA', 90, 180, 7, 0.13, 26)
    );
    h += el(
      'bg-pan',
      { '--px': '0px', '--py': '220px', '--d': '0.62s' },
      rain('bxRainB', 120, 220, 6, 0.22, 42)
    );
    for (let i = 0; i < 8; i++) {
      const s = between(r, 60, 110);
      h += el('bg-shape bg-float', {
        left: `${fx(between(r, -40, 85))}%`,
        top: `${fx(between(r, -16, 12))}%`,
        width: `${fx(s)}vmin`,
        height: `${fx(s * 0.5)}vmin`,
        background: softCloud(r),
        '--dx': `${fx(between(r, -16, 16))}vmin`,
        '--dy': '0vmin',
        ...timing(r, 36, 60),
      });
    }
    return h;
  },

  // Paper lanterns drifting up from a still lake into a violet evening sky.
  lantern(r) {
    let h = el('bg-glow', {
      background: `radial-gradient(ellipse at 50% 100%, ${tint('accent', 20)}, transparent 60%), linear-gradient(${tint('surface-2', 25)}, transparent 40%)`,
    });
    // the far shore and the lake, with reflections shimmering
    h += el(
      'bx-ice',
      { height: '16%' },
      `<svg viewBox="0 0 1000 160" preserveAspectRatio="none"><path d="M0 40C120 20 220 48 340 32S560 14 700 34 900 22 1000 30V160H0Z" style="fill:#000;fill-opacity:.25"/></svg>`
    );
    // Glints on the water below, coming and going three at a time: each
    // three is one piece that fades in and out with its glints drawn inside
    // it (fewer moving pieces for the browser to look at on every frame).
    const glints = [];
    for (let i = 0; i < 14; i++) {
      glints.push({
        line: `<i style="left:${fx(r() * 92)}%;top:${fx(between(r, 88, 98))}%;width:${fx(between(r, 5, 14))}vmin"></i>`,
        vars: { '--o': fx(between(r, 0.25, 0.5)), '--rs': fx(r()), ...timing(r, 3, 6) },
      });
    }
    for (let i = 0; i < glints.length; i += 3) {
      h += el(
        'bg-pulse bx-lglints',
        glints[i].vars,
        glints
          .slice(i, i + 3)
          .map((g) => g.line)
          .join('')
      );
    }
    for (let i = 0; i < 18; i++) {
      const near = r();
      const s = 2.2 + near * 5.4;
      h += drifter(
        r,
        {
          x: between(r, 2, 94),
          size: s,
          y0: '108vh',
          y1: '-16vh',
          fall: [70 - near * 34, 90 - near * 40],
          sway: [5, 9],
          swayX: between(r, 1.5, 4),
          turn: [-4, 4],
          op: 0.5 + near * 0.5, // far lanterns are dimmer
        },
        el(
          // (the far lanterns don't flicker: they're small and dim, and it didn't show)
          near < 0.45 ? 'bx-lamp bx-steady' : 'bx-lamp',
          {
            '--d': `${fx(between(r, 1.6, 3))}s`,
            '--delay': `${fx(-r() * 3)}s`,
          },
          LANTERN_SVG
        )
      );
    }
    return h;
  },

  // A spiral galaxy turning slowly among soft nebulas and stars.
  cosmos(r) {
    let stars = '';
    for (let i = 0; i < 170; i++) {
      stars += `<circle cx="${fx(r() * 1000)}" cy="${fx(r() * 1000)}" r="${fx(between(r, 0.5, 1.6))}" style="fill:var(--text);fill-opacity:${fx(between(r, 0.25, 0.75))}"/>`;
    }
    let h = el(
      'bg-drift',
      { '--d': '90s' },
      `<svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice">${stars}</svg>`
    );
    // a soft glowing cloud of colour c, drifting
    const nebula = (x, y, s, c, o) =>
      el('bg-shape bg-float', {
        left: `${x}%`,
        top: `${y}%`,
        width: `${s}vmin`,
        height: `${s * 0.7}vmin`,
        'border-radius': '50%',
        background: `radial-gradient(closest-side, ${tint(c, o)}, transparent)`,
        '--dx': `${fx(between(r, -6, 6))}vmin`,
        '--dy': `${fx(between(r, -4, 4))}vmin`,
        ...timing(r, 30, 50),
      });
    h +=
      nebula(-20, 50, 110, 'accent', 30) +
      nebula(40, -10, 90, 'accent-2', 17) +
      nebula(20, 20, 70, 'accent', 18);
    for (let i = 0; i < 14; i++) {
      h += el('bg-shape bg-twinkle', {
        left: `${fx(r() * 100)}%`,
        top: `${fx(r() * 100)}%`,
        width: '0.8vmin',
        height: '0.8vmin',
        'border-radius': '50%',
        background: `var(--${i % 3 ? 'text' : 'accent-2'})`,
        ...timing(r, 3, 7),
      });
    }
    h += el(
      'bx-galaxy',
      {},
      el('bg-spin bx-fillbox', { '--d': '220s' }, `<svg viewBox="-100 -100 200 200">${galaxy(r, 300)}</svg>`)
    );
    h += el(
      'bx-galaxy bx-galaxy-far',
      {},
      el('bg-spin bx-fillbox', { '--d': '160s' }, `<svg viewBox="-100 -100 200 200">${galaxy(r, 120)}</svg>`)
    );
    return h;
  },

  // Light shafts from the surface, drifting specks, swaying kelp, jellyfish.
  'deep-sea'(r) {
    let h = el('bg-glow', { background: `linear-gradient(${tint('accent', 10)}, transparent 55%)` });
    for (let i = 0; i < 6; i++) {
      h += el('bx-ray', {
        left: `${fx(between(r, -5, 90))}%`,
        width: `${fx(between(r, 8, 20))}vmin`,
        '--r0': deg(between(r, -14, -4)),
        '--r1': deg(between(r, 4, 14)),
        ...timing(r, 9, 16),
      });
    }
    // kelp swaying along the bottom
    for (let i = 0; i < 9; i++) {
      const hgt = between(r, 22, 46);
      let d = 'M10 100';
      for (let y = 100; y > 0; y -= 12) d += `Q${y % 24 ? 4 : 16} ${y - 6} 10 ${y - 12}`;
      h += el(
        'bx-kelp',
        {
          left: `${fx(r() * 96)}%`,
          height: `${fx(hgt)}vh`,
          width: `${fx(hgt * 0.18)}vh`,
          '--r0': deg(between(r, -7, -2)),
          '--r1': deg(between(r, 2, 7)),
          ...timing(r, 5, 9),
        },
        `<svg viewBox="0 0 20 100" preserveAspectRatio="none"><path d="${d}" style="fill:none;stroke:var(--accent);stroke-opacity:.16;stroke-width:3.5;stroke-linecap:round"/></svg>`
      );
    }
    h += el(
      'bx-ice',
      { height: '12%' },
      `<svg viewBox="0 0 1000 120" preserveAspectRatio="none"><path d="M0 50C150 30 260 70 420 48S700 30 820 52 960 40 1000 46V120H0Z" style="fill:#000;fill-opacity:.35"/></svg>`
    );
    // marine snow: specks in a tile that drifts slowly down (one moving layer)
    let specks = '';
    for (let i = 0; i < 14; i++) {
      const x = between(r, 0, 240);
      const y = between(r, 0, 300);
      const c = `r="${fx(between(r, 0.8, 1.8))}" style="fill:var(--text);fill-opacity:${fx(between(r, 0.15, 0.45))}"`;
      specks += `<circle cx="${fx(x)}" cy="${fx(y)}" ${c}/><circle cx="${fx(x)}" cy="${fx(y - 300)}" ${c}/>`;
    }
    h += el(
      'bg-pan',
      { '--px': '-240px', '--py': '300px', '--d': '80s' },
      `<svg class="bg-tile" width="200%" height="200%" style="top:-300px;left:0"><defs><pattern id="bxSnow" width="240" height="300" patternUnits="userSpaceOnUse">${specks}</pattern></defs><rect width="100%" height="100%" fill="url(#bxSnow)"/></svg>`
    );
    for (let i = 0; i < 5; i++) {
      const s = between(r, 10, 19);
      const c = i % 2 ? 'accent' : 'accent-2';
      h += drifter(
        r,
        {
          x: between(r, 4, 86),
          size: s,
          y0: '110vh',
          y1: '-30vh',
          fall: [55, 95],
          sway: [6, 10],
          swayX: between(r, 2, 5),
          turn: [-6, 6],
        },
        el(
          'bx-jelly',
          { '--d': `${fx(between(r, 2.2, 3.4))}s`, '--delay': `${fx(-r() * 3)}s`, color: `var(--${c})` },
          JELLY_SVG
        )
      );
    }
    return h;
  },

  // A circuit board: copper traces from a chip, with signals running along them.
  circuit(r) {
    const { svg, traces, chip } = board(r);
    layout.board = { traces, chip };
    let h = el('bg-glow', {
      background: `radial-gradient(circle at ${chip.x}px ${chip.y}px, ${tint('accent', 10)}, transparent 45%)`,
    });
    h += screen(svg);
    // signals: dots that travel along some traces (animated once they exist)
    const moving = traces.filter((t) => t.len > 160).slice(0, 14);
    let dots = '';
    moving.forEach((t, i) => {
      dots += `<div class="bx-signal" data-i="${i}" style="left:0;top:0;opacity:0"></div>`;
    });
    h += dots;
    return {
      html: h,
      // (once on screen) each signal dot gets its own animation along its trace, made here as keyframes
      after(box) {
        box.querySelectorAll('.bx-signal').forEach((dot) => {
          const t = moving[Number(dot.dataset.i)];
          const frames = [];
          let run = 0;
          const travel = 0.78; // of each cycle; the rest is a pause before the next signal
          t.pts.forEach(([x, y], k) => {
            if (k) run += Math.hypot(x - t.pts[k - 1][0], y - t.pts[k - 1][1]);
            frames.push({
              transform: `translate(${x - 4}px, ${y - 4}px)`,
              opacity: k === 0 ? 0 : 1,
              offset: (run / t.len) * travel,
            });
          });
          frames[frames.length - 1].opacity = 0;
          frames.push({ ...frames[frames.length - 1], offset: 1 });
          const duration = ((t.len / between(r, 90, 160)) * 1000) / travel;
          dot.animate(frames, { duration, iterations: Infinity, delay: -r() * duration, easing: 'linear' });
        });
      },
    };
  },

  // A neon city skyline with lit windows, a neon moon and light trails below.
  'neon-blue'(r) {
    const { svg, windows, height } = skyline(r);
    layout.city = { windows };
    let h = el('bg-glow', { background: `linear-gradient(transparent 40%, ${tint('accent', 12)})` });
    h += el(
      'bg-shape',
      { right: '8%', top: '8%', width: '30vmin', height: '30vmin' },
      `<svg viewBox="-50 -50 100 100" class="bx-glow-2"><circle r="44" style="fill:var(--accent-2);fill-opacity:.05;stroke:var(--accent-2);stroke-opacity:.6;stroke-width:1.4"/><circle r="36" style="fill:none;stroke:var(--accent);stroke-opacity:.25;stroke-width:.8"/></svg>`
    );
    h += el('bx-scan', { '--d': '11s' });
    // the skyline sits on the bottom edge whatever the window's height does
    h += el(
      'bx-city',
      { height: `${height}px` },
      `<svg class="bg-full bx-glow-1" width="100%" height="100%">${svg}</svg>`
    );
    for (let i = 0; i < 9; i++) {
      const back = i % 3 === 0;
      h += el('bx-trail', {
        bottom: `${fx(between(r, 0.6, 3.4))}%`,
        width: `${fx(between(r, 14, 26))}vw`,
        background: `linear-gradient(${back ? 270 : 90}deg, transparent, var(--${back ? 'accent-2' : 'accent'}), #fff)`,
        '--x0': back ? '120vw' : '-40vw',
        '--x1': back ? '-40vw' : '120vw',
        ...timing(r, 2.4, 5),
      });
    }
    return h;
  },

  // An equalizer pumping along the bottom under a turning neon ring.
  'neon-orange'(r) {
    let ticks = '';
    for (let k = 0; k < 60; k++) {
      ticks += `<line y1="-47" y2="${k % 5 ? -44 : -41}" transform="rotate(${k * 6})"/>`;
    }
    let h = el('bg-glow', {
      background: `radial-gradient(circle at 50% 30%, ${tint('accent', 16)}, transparent 45%), linear-gradient(transparent 60%, ${tint('accent', 10)})`,
    });
    h += el(
      'bx-ring',
      { '--d': '2.4s' },
      el(
        'bg-spin bx-fillbox',
        { '--d': '80s' },
        `<svg viewBox="-50 -50 100 100" class="bx-glow-1"><circle r="38" style="fill:none;stroke:var(--accent);stroke-opacity:.75;stroke-width:1.6"/><circle r="30" style="fill:none;stroke:var(--accent-2);stroke-opacity:.4;stroke-width:.8;stroke-dasharray:3 2"/><circle r="20" style="fill:var(--accent);fill-opacity:.06;stroke:var(--accent);stroke-opacity:.35;stroke-width:.6"/><g style="stroke:var(--accent-2);stroke-opacity:.45;stroke-width:.8">${ticks}</g></svg>`
      )
    );
    const BARS = 24;
    for (let i = 0; i < BARS; i++) {
      h += el('bx-bar', {
        left: `${fx((i / BARS) * 100 + 0.6)}%`,
        width: `${fx(100 / BARS - 1.2)}%`,
        '--rs': fx(r()),
        animation: `bx-eq${1 + (i % 4)} ${fx(between(r, 1.1, 2.1))}s ease-in-out ${fx(-r() * 2)}s infinite alternate`,
      });
    }
    for (let i = 0; i < 5; i++) {
      const s = between(r, 8, 16);
      h += el(
        'bg-shape bg-float',
        {
          left: `${fx(r() * 90)}%`,
          top: `${fx(between(r, 5, 60))}%`,
          width: `${fx(s)}vmin`,
          height: `${fx(s)}vmin`,
          '--dx': `${fx(between(r, -8, 8))}vmin`,
          '--dy': `${fx(between(r, -10, -2))}vmin`,
          ...timing(r, 16, 28),
        },
        el(
          'bg-spin bx-fillbox',
          { '--d': `${fx(between(r, 20, 40))}s` },
          `<svg viewBox="0 0 100 100" class="bx-glow-2"><polygon points="50,8 92,82 8,82" style="fill:none;stroke:var(--accent-2);stroke-opacity:.45;stroke-width:3"/></svg>`
        )
      );
    }
    return h;
  },

  // A laser show: beams sweeping from three emitters through haze.
  'neon-yellow'(r) {
    let h = el('bg-glow', {
      background: `radial-gradient(ellipse at 50% 100%, ${tint('accent', 12)}, transparent 60%), radial-gradient(ellipse at 50% 0%, ${tint('accent-2', 8)}, transparent 50%)`,
    });
    h += `<svg class="bg-full"><defs><pattern id="bxDots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="11" cy="11" r="1.1" style="fill:var(--text);fill-opacity:.08"/></pattern></defs><rect width="100%" height="100%" fill="url(#bxDots)"/></svg>`;
    const emitters = [
      [4, 100, -82, -18],
      [96, 100, -162, -98],
      [50, 0, 38, 142],
    ];
    emitters.forEach(([x, y, lo, hi], e) => {
      for (let b = 0; b < 4; b++) {
        const c = (b + e) % 2 ? 'accent-2' : 'accent';
        const a0 = between(r, lo, hi);
        const a1 = between(r, lo, hi);
        h += el('bx-beam', {
          left: `${x}%`,
          top: `${y}%`,
          background: `linear-gradient(90deg, var(--${c}), ${tint(c, 40)} 40%, transparent)`,
          'box-shadow': `0 0 8px ${tint(c, 60)}`,
          opacity: fx(between(r, 0.3, 0.5)),
          '--a0': deg(a0),
          '--a1': deg(a1),
          ...timing(r, 6, 12),
        });
      }
      h += el('bx-emitter', { left: `${x}%`, top: `${y}%` });
    });
    for (let i = 0; i < 16; i++) {
      const s = between(r, 1, 2.2);
      h += el(
        'bg-shape bg-twinkle',
        {
          left: `${fx(r() * 100)}%`,
          top: `${fx(r() * 100)}%`,
          width: `${fx(s)}vmin`,
          height: `${fx(s)}vmin`,
          ...timing(r, 2, 5),
        },
        `<svg viewBox="-10 -10 20 20"><path d="${SPARKLE}" style="fill:var(--${i % 2 ? 'accent' : 'accent-2'})"/></svg>`
      );
    }
    return h;
  },

  // A ringworld rising from the horizon of a dark planet at sunrise: the
  // inside of the ring is a ribbon of seas, lands and clouds, lit on the sun's
  // side and dotted with lights on the night side. Over it a holographic
  // display: a target locked on the ring, turning reticles, corner brackets, a
  // range ladder and a slow scan line. Now and then a ship crosses.
  ringworld(r) {
    const W = window.innerWidth;
    const H = window.innerHeight;
    const M = Math.min(W, H);
    const horizon = H * 0.82; // top of the planet
    const planetR = Math.max(W, H) * 1.6;
    const pcx = W / 2;
    const pcy = horizon + planetR;
    // the planet's edge (a huge circle below the horizon): its height at x
    const limbY = (x) => pcy - Math.sqrt(Math.max(planetR * planetR - (x - pcx) ** 2, 0));
    const ring = { cx: W * 0.52, cy: H * 0.84, rx: W * 0.62, ry: H * 0.62, rot: -6 };
    const sun = { x: W * 0.82, y: limbY(W * 0.82) - 2 };
    layout.ring = ring;
    layout.horizon = horizon;
    layout.sun = sun;
    layout.planet = { x: pcx, y: pcy, r: planetR };
    const cos = Math.cos((ring.rot * Math.PI) / 180);
    const sin = Math.sin((ring.rot * Math.PI) / 180);
    // a point on the ring's rim (a = 0 right, PI/2 top), moved `off` px inwards
    const at = (a, off = 0) => {
      let nx = Math.cos(a) / ring.rx;
      let ny = -Math.sin(a) / ring.ry;
      const nl = Math.hypot(nx, ny);
      nx /= nl;
      ny /= nl;
      const x = ring.rx * Math.cos(a) - nx * off;
      const y = -ring.ry * Math.sin(a) - ny * off;
      return [ring.cx + x * cos - y * sin, ring.cy + x * sin + y * cos];
    };
    // the ribbon is narrow far away at the top and widens as it comes towards us
    const width = (a) => M * (0.042 + 0.11 * Math.pow(1 - Math.sin(a), 1.3));
    const N = 180;
    const A0 = -0.03 * Math.PI; // (the legs end off-screen: further round, they would come back into view)
    const A1 = 1.03 * Math.PI;
    // the ribbon in N segments: segment i's angle round the ring; the point a
    // fraction f across the ribbon's width there (0 inner edge, 1 outer); a point as path data
    const angle = (i) => A0 + (i / N) * (A1 - A0);
    // the point a fraction `f` across the ribbon's width at segment i (0 its
    // inner edge, 1 its outer)
    const across = (i, f) => at(angle(i), width(angle(i)) * f);
    // a point as path data: "x y"
    const P = ([x, y]) => `${fx(x)} ${fx(y)}`;
    // a strip of the ribbon from segment i0 to i1, between fractions f0 and f1 across
    const strip = (i0, i1, f0, f1) => {
      let d = `M${P(across(i0, f0))}`;
      for (let i = i0 + 1; i <= i1; i++) d += `L${P(across(i, f0))}`;
      for (let i = i1; i >= i0; i--) d += `L${P(across(i, f1))}`;
      return d + 'Z';
    };
    // a line along the whole ribbon, fraction f across it
    const edge = (f) => {
      let d = `M${P(across(0, f))}`;
      for (let i = 1; i <= N; i++) d += `L${P(across(i, f))}`;
      return d;
    };
    // smooth noise along the ring, for continents
    const smooth = (step) => {
      const knots = Array.from({ length: Math.ceil(N / step) + 2 }, () => r());
      return (i) => {
        const k = Math.floor(i / step);
        const t = (1 - Math.cos(((i % step) / step) * Math.PI)) / 2;
        return knots[k] * (1 - t) + knots[k + 1] * t;
      };
    };
    // continents: wherever the noise rises past a level, land spreads across
    // the ribbon (wider where it rises higher), its middle wandering; deserts
    // lie inside the biggest ones
    const big = smooth(16);
    const wander = smooth(7);
    const coast = smooth(3);
    // land (or anything) where the noise is above `level`: one path. For each
    // segment, span(i) is the part of the width it covers ([from, to], or null);
    // a run of covered segments becomes one shape (flush)
    const shapes = (level, grow) => {
      // the part of the ribbon's width that is land at segment i: [from, to]
      // as fractions, or null where the noise is below the level
      const span = (i) => {
        const v = big(i) + (coast(i) - 0.5) * 0.12;
        if (v <= level) return null;
        const half = Math.min(((v - level) / (1 - level)) * grow, 0.48);
        const mid = Math.min(Math.max(0.5 + (wander(i) - 0.5) * 0.5, half + 0.02), 0.98 - half);
        return [mid - half, mid + half];
      };
      let d = '';
      let run = [];
      // close the run of covered segments gathered so far into one shape (out
      // along one side, back along the other) and start a new run
      const flush = () => {
        if (run.length > 1) {
          d += `M${P(across(run[0][0], run[0][1]))}`;
          for (const [i, lo] of run) d += `L${P(across(i, lo))}`;
          for (let k = run.length - 1; k >= 0; k--) d += `L${P(across(run[k][0], run[k][2]))}`;
          d += 'Z';
        }
        run = [];
      };
      for (let i = 0; i <= N; i++) {
        const sp = span(i);
        if (sp) run.push([i, sp[0], sp[1]]);
        else flush();
      }
      flush();
      return d;
    };
    const land = shapes(0.36, 1.5);
    const desert = shapes(0.68, 1.1);
    // clouds: thin streaks along the ribbon
    let clouds = '';
    for (let c = 0; c < 26; c++) {
      const i0 = Math.floor(r() * (N - 12));
      const len = 3 + Math.floor(r() * 9);
      const f = between(r, 0.15, 0.85);
      clouds += `M${P(across(i0, f))}`;
      for (let i = i0 + 1; i <= i0 + len; i++) clouds += `L${P(across(i, f + Math.sin(i * 0.9) * 0.05))}`;
    }
    // ribs: the ring is built in sections
    let ribs = '';
    for (let i = 0; i <= N; i += 6) ribs += `M${P(across(i, 0))}L${P(across(i, 1))}`;
    const ribbon = strip(0, N, 0, 1);
    layout.ribbon = ribbon;
    const mix = (a, b, p) => `color-mix(in srgb, var(--${a}) ${p}%, var(--${b}))`; // p% of theme colour a, the rest b
    const sea = mix('accent', 'bg', 46);
    const green = `color-mix(in srgb, ${mix('accent', 'accent-2', 55)} 80%, var(--bg))`;
    const sand = `color-mix(in srgb, ${mix('accent-2', 'text', 60)} 75%, var(--bg))`;
    // the ring's ellipse as a soft line (width w, opacity o)
    const glow = (w, o) =>
      `<ellipse cx="0" cy="0" rx="${fx(ring.rx)}" ry="${fx(ring.ry)}" transform="translate(${fx(ring.cx)} ${fx(ring.cy)}) rotate(${ring.rot})" style="fill:none;stroke:url(#bx-ringlit);stroke-width:${fx(w)};stroke-opacity:${o}"/>`;
    const ringSvg =
      '<defs>' +
      `<linearGradient id="bx-ringlit" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${fx(W)}" y2="0">` +
      '<stop offset="0" stop-color="var(--accent)" stop-opacity=".3"/><stop offset=".55" stop-color="var(--accent)"/>' +
      '<stop offset="1" stop-color="var(--accent-2)"/></linearGradient>' +
      // the sun lights the right-hand side; the left is in shadow
      `<linearGradient id="bx-daylight" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${fx(W)}" y2="0">` +
      '<stop offset="0" stop-color="#fff" stop-opacity=".4"/><stop offset=".5" stop-color="#fff" stop-opacity=".8"/>' +
      '<stop offset="1" stop-color="#fff"/></linearGradient>' +
      `<mask id="bx-daymask" maskUnits="userSpaceOnUse" x="0" y="0" width="${fx(W)}" height="${fx(H)}"><rect width="${fx(W)}" height="${fx(H)}" style="fill:url(#bx-daylight)"/></mask>` +
      '</defs>' +
      glow(M * 0.16, 0.06) +
      glow(M * 0.08, 0.1) +
      '<g mask="url(#bx-daymask)">' +
      `<path d="${ribbon}" style="fill:${sea}"/>` +
      `<path d="${land}" style="fill:${green}"/>` +
      `<path d="${desert}" style="fill:${sand}"/>` +
      `<path d="${clouds}" style="fill:none;stroke:var(--text);stroke-opacity:.42;stroke-width:${fx(M * 0.006)};stroke-linecap:round;stroke-linejoin:round"/>` +
      `<path d="${ribs}" style="stroke:var(--bg);stroke-opacity:.55;stroke-width:1"/>` +
      '</g>' +
      // the rim walls: the outer one catches the light
      `<path d="${edge(1)}" style="fill:none;stroke:var(--bg);stroke-width:${fx(M * 0.005)}"/>` +
      `<path d="${edge(1)}" style="fill:none;stroke:url(#bx-ringlit);stroke-width:1;stroke-opacity:.6"/>` +
      `<path d="${edge(0)}" style="fill:none;stroke:url(#bx-ringlit);stroke-width:${fx(M * 0.008)}"/>` +
      `<path d="${edge(0)}" style="fill:none;stroke:var(--text);stroke-width:${fx(M * 0.002)};stroke-opacity:.85"/>`;
    // the sky: stars, thicker along a faint band of the galaxy
    let stars = '';
    for (let i = 0; i < 120; i++) {
      stars += `<circle cx="${fx(r() * W)}" cy="${fx(r() * horizon)}" r="${fx(between(r, 0.5, 1.3))}" style="fill:var(--text);fill-opacity:${fx(between(r, 0.18, 0.6))}"/>`;
    }
    const band = (t) => [W * (-0.1 + t * 1.2), H * (0.05 + t * 0.5)]; // a point t (0-1) along the galaxy's band, a diagonal
    for (let i = 0; i < 160; i++) {
      const [x, y] = band(r());
      const off = (r() + r() + r() - 1.5) * M * 0.12;
      stars += `<circle cx="${fx(x + off * 0.45)}" cy="${fx(y - off)}" r="${fx(between(r, 0.4, 1))}" style="fill:var(--${i % 5 ? 'text' : 'accent'});fill-opacity:${fx(between(r, 0.15, 0.5))}"/>`;
    }
    const tilt = (Math.atan2(H * 0.5, W * 1.2) * 180) / Math.PI;
    const [gx, gy] = band(0.5);
    let h = el('bx-galaxy', {
      left: `${fx(gx)}px`,
      top: `${fx(gy)}px`,
      width: `${fx(Math.hypot(W * 1.2, H * 0.5) * 1.1)}px`,
      height: `${fx(M * 0.34)}px`,
      transform: `translate(-50%, -50%) rotate(${fx(tilt)}deg)`,
    });
    h += screen(stars + ringSvg);
    // lights on the night side of the ring
    for (let i = 0; i < 14; i++) {
      const k = Math.floor(between(r, 0.62, 0.95) * N);
      const [x, y] = across(k, between(r, 0.15, 0.85));
      if (x < 0 || y < 0 || y > horizon) continue;
      h += el('bg-shape bg-twinkle', {
        left: `${fx(x)}px`,
        top: `${fx(y)}px`,
        width: '0.6vmin',
        height: '0.6vmin',
        'border-radius': '50%',
        background: `var(--${i % 3 ? 'accent-2' : 'text'})`,
        ...timing(r, 2.5, 6),
      });
    }
    // the planet: night below, a thin sunlit limb, bands of cloud, cities
    let planet =
      `<defs><radialGradient id="bx-air" gradientUnits="userSpaceOnUse" cx="${fx(pcx)}" cy="${fx(pcy)}" r="${fx(planetR + M * 0.08)}">` +
      `<stop offset="${fx(planetR / (planetR + M * 0.08) - 0.002)}" stop-color="var(--accent-2)" stop-opacity=".5"/>` +
      '<stop offset="1" stop-color="var(--accent-2)" stop-opacity="0"/></radialGradient>' +
      `<radialGradient id="bx-dawn" gradientUnits="userSpaceOnUse" cx="${fx(sun.x)}" cy="${fx(sun.y)}" r="${fx(Math.max(W, H) * 0.7)}" gradientTransform="translate(${fx(sun.x)} ${fx(sun.y)}) scale(1 .22) translate(${fx(-sun.x)} ${fx(-sun.y)})">` +
      '<stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".06" stop-color="var(--accent-2)" stop-opacity=".75"/>' +
      '<stop offset=".35" stop-color="var(--accent-2)" stop-opacity=".2"/><stop offset="1" stop-color="var(--accent-2)" stop-opacity="0"/></radialGradient></defs>' +
      `<circle cx="${fx(pcx)}" cy="${fx(pcy)}" r="${fx(planetR + M * 0.08)}" style="fill:url(#bx-air)"/>` +
      `<rect width="${fx(W)}" height="${fx(H)}" style="fill:url(#bx-dawn)"/>` +
      `<circle cx="${fx(pcx)}" cy="${fx(pcy)}" r="${fx(planetR)}" style="fill:var(--bg)"/>`;
    for (let k = 1; k <= 5; k++) {
      planet += `<circle cx="${fx(pcx)}" cy="${fx(pcy)}" r="${fx(planetR - M * (0.012 * k * k + 0.01))}" style="fill:none;stroke:var(--surface-2);stroke-width:${fx(M * 0.006)};stroke-opacity:${fx(0.5 - k * 0.07)};stroke-dasharray:${fx(M * between(r, 0.2, 0.6))} ${fx(M * between(r, 0.05, 0.2))}"/>`;
    }
    for (let i = 0; i < 40; i++) {
      const x = r() * W;
      const y = limbY(x) + M * 0.02 + r() * (H - limbY(x));
      planet += `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(between(r, 0.5, 1.2))}" style="fill:var(--accent-2);fill-opacity:${fx(between(r, 0.25, 0.6))}"/>`;
    }
    planet +=
      `<circle cx="${fx(pcx)}" cy="${fx(pcy)}" r="${fx(planetR)}" style="fill:none;stroke:var(--accent-2);stroke-width:1.5;stroke-opacity:.75"/>` +
      // the edge of the day creeping over the limb near the sun
      `<rect width="${fx(W)}" height="${fx(H)}" style="fill:url(#bx-dawn);opacity:.3"/>`;
    h += screen(planet);
    // the sun coming up, and the streak of its glare
    h += el('bg-pulse bx-sun', {
      left: `${fx(sun.x)}px`,
      top: `${fx(sun.y)}px`,
      '--o': 0.95,
      '--d': '9s',
      '--rs': 0.9,
    });
    h += el('bx-sun-core', { left: `${fx(sun.x)}px`, top: `${fx(sun.y)}px` });
    h += el('bx-glare', { left: `${fx(sun.x)}px`, top: `${fx(sun.y)}px` });
    // a few stars twinkling
    for (let i = 0; i < 10; i++) {
      h += el('bg-shape bg-twinkle', {
        left: `${fx(r() * 100)}%`,
        top: `${fx(r() * 70)}%`,
        width: '0.7vmin',
        height: '0.7vmin',
        'border-radius': '50%',
        background: `var(--${i % 3 ? 'text' : 'accent'})`,
        ...timing(r, 3, 7),
      });
    }
    // a ship crossing now and then, high up
    h += el(
      'bx-ship',
      { top: `${fx(between(r, 0.1, 0.2) * H)}px`, '--d': '46s', '--delay': '-30s', '--rs': 0.3 },
      '<svg viewBox="-60 -8 80 16"><defs><linearGradient id="bx-trail" x1="0" x2="1"><stop offset="0" stop-color="var(--accent)" stop-opacity="0"/><stop offset="1" stop-color="var(--accent)" stop-opacity=".7"/></linearGradient></defs>' +
        '<rect x="-58" y="-.7" width="46" height="1.4" rx=".7" style="fill:url(#bx-trail)"/>' +
        '<circle cx="-11" r="2.2" style="fill:var(--accent);fill-opacity:.6"/><circle cx="-11" r="1" style="fill:#fff"/>' +
        '<path d="M-12-3.2L4-1.6 16 0 4 1.6-12 3.2-9.5 0Z" style="fill:var(--surface-2);stroke:var(--muted);stroke-width:.5"/>' +
        '<path d="M-6-3L-1-7 3-2ZM-6 3L-1 7 3 2Z" style="fill:var(--surface-2);stroke:var(--muted);stroke-width:.5"/>' +
        '<circle cx="6" cy="0" r=".8" style="fill:var(--accent-2)"/></svg>'
    );
    // the display: a target locked on the ring, reading out
    const HUD = 'stroke:var(--accent);fill:none';
    const [tx, ty] = across(Math.round(N * 0.56), 0.5);
    const box = { x: tx + M * 0.1, y: Math.max(ty - M * 0.2, M * 0.16) };
    let bars = '';
    for (let k = 0; k < 4; k++) {
      bars += `<rect x="${fx(box.x + M * 0.012)}" y="${fx(box.y + M * (0.014 + k * 0.022))}" width="${fx(M * between(r, 0.05, 0.13))}" height="${fx(M * 0.007)}" style="fill:var(--accent);fill-opacity:${k ? 0.35 : 0.6}"/>`;
    }
    h += screen(
      `<path d="M${fx(tx + M * 0.035)} ${fx(ty - M * 0.035)}L${fx(box.x)} ${fx(box.y + M * 0.05)}V${fx(box.y)}H${fx(box.x + M * 0.17)}" style="${HUD};stroke-width:1;stroke-opacity:.45"/>` +
        `<path d="M${fx(box.x)} ${fx(box.y + M * 0.11)}H${fx(box.x + M * 0.17)}" style="${HUD};stroke-width:1;stroke-opacity:.25"/>` +
        bars +
        // a range ladder down the right-hand edge
        (() => {
          let d = '';
          const x = W - M * 0.06;
          for (let k = 0; k <= 24; k++) {
            const y = H * (0.22 + k * 0.022);
            d += `M${fx(x)} ${fx(y)}h${fx(k % 4 ? M * 0.012 : M * 0.026)}`;
          }
          return `<path d="${d}" style="${HUD};stroke-width:1;stroke-opacity:.3"/>`;
        })()
    );
    h += el('bg-pulse bx-blip', {
      left: `${fx(box.x + M * 0.17)}px`,
      top: `${fx(box.y)}px`,
      '--o': 1,
      '--d': '1.6s',
      '--rs': 0.6,
    });
    // a turning targeting reticle at x,y (spin time d, reversed with rev; `lock` adds corner brackets)
    const reticle = (x, y, size, d, rev, o, lock) =>
      el(
        `bx-reticle ${rev ? 'bg-spin-rev' : 'bg-spin'}`,
        {
          left: x,
          top: y,
          width: `${size}vmin`,
          height: `${size}vmin`,
          margin: `${-size / 2}vmin 0 0 ${-size / 2}vmin`,
          '--d': d,
          opacity: o,
        },
        '<svg viewBox="-50 -50 100 100"><circle r="46" style="fill:none;stroke:var(--accent);stroke-width:1.2;stroke-dasharray:22 6 4 6"/>' +
          '<circle r="36" style="fill:none;stroke:var(--accent);stroke-width:.8;stroke-dasharray:2 5"/>' +
          (lock
            ? '<path d="M-20-12V-20H-12M12-20H20V-12M20 12V20H12M-12 20H-20V12" style="fill:none;stroke:var(--accent-2);stroke-width:2.4"/>'
            : '') +
          '<path d="M0-50V-40M0 40V50M-50 0H-40M40 0H50" style="stroke:var(--accent);stroke-width:1.6"/></svg>'
      );
    h += reticle(`${fx(tx)}px`, `${fx(ty)}px`, 14, '16s', false, 0.55, true);
    h += reticle('14%', '20%', 24, '40s', true, 0.3);
    h += reticle('72%', '64%', 10, '22s', false, 0.25);
    h += el(
      'bx-brackets',
      {},
      '<svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 100 100"><path d="M3 9V3H9M91 3H97V9M97 91V97H91M9 97H3V91" vector-effect="non-scaling-stroke" style="fill:none;stroke:var(--accent);stroke-width:2;stroke-opacity:.35"/></svg>'
    );
    h += el('bx-scan', { '--d': '11s' });
    return h;
  },

  // Twilight, seen through stained glass: a great rose window turning slowly
  // overhead, tall lancet windows down the sides, and coloured light falling
  // from the rose through drifting motes, with stars beyond.
  temple(r) {
    let stars = '';
    for (let i = 0; i < 150; i++) {
      stars += `<circle cx="${fx(r() * 1000)}" cy="${fx(r() * 1000)}" r="${fx(between(r, 0.5, 1.5))}" style="fill:var(--text);fill-opacity:${fx(between(r, 0.2, 0.7))}"/>`;
    }
    let h = el(
      'bg-drift',
      { '--d': '120s' },
      `<svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice">${stars}</svg>`
    );
    for (let i = 0; i < 12; i++) {
      h += el('bg-shape bg-twinkle', {
        left: `${fx(r() * 100)}%`,
        top: `${fx(r() * 100)}%`,
        width: '0.8vmin',
        height: '0.8vmin',
        'border-radius': '50%',
        background: `var(--${i % 3 ? 'text' : 'accent-2'})`,
        ...timing(r, 3, 7),
      });
    }
    // light falling from the rose window, each shaft brightening in turn
    const shafts = [
      [-24, 'accent', 9],
      [-11, 'accent-2', 12],
      [0, 'glass-violet', 14],
      [11, 'accent', 11],
      [24, 'accent-2', 8],
    ];
    shafts.forEach(([a, c, w], i) => {
      const color = c === 'glass-violet' ? GLASS.violet : `var(--${c})`;
      h += el('bg-pulse bx-shaft', {
        '--a': deg(a),
        width: `${w}vmin`,
        margin: `0 0 0 ${-w / 2}vmin`,
        background: `radial-gradient(50% 100% at 50% 0, color-mix(in srgb, ${color} 42%, transparent), color-mix(in srgb, ${color} 14%, transparent) 55%, transparent)`,
        '--o': 0.75,
        '--rs': 0.8,
        '--d': `${fx(between(r, 9, 14))}s`,
        '--delay': `${fx(-i * 2.3)}s`,
      });
    });
    // motes drifting in the light
    for (let i = 0; i < 18; i++) {
      h += el('bg-shape bg-float bx-mote', {
        left: `${fx(between(r, 25, 75))}%`,
        top: `${fx(between(r, 30, 85))}%`,
        '--dx': `${fx(between(r, -3, 3))}vmin`,
        '--dy': `${fx(between(r, -6, -2))}vmin`,
        opacity: fx(between(r, 0.3, 0.8)),
        ...timing(r, 6, 11),
      });
    }
    // the lancet windows down the sides, glowing gently
    layout.panes = [];
    for (const w of lancets()) {
      const inner = w.inner ? ' bx-lancet-inner' : '';
      const panes = seededPanes(r);
      layout.panes.push(panes); // the win lights the same glass
      h += el(`bx-lancet${inner}`, w.box, lancetSvg(panes));
      h += el(
        `bg-pulse bx-lancet${inner}`,
        { ...w.box, '--o': 0.7, '--rs': 0.5, ...timing(r, 7, 11) },
        LANCET_GLOW
      );
    }
    // the rose window overhead, and two small roundels turning the other way
    h += el(
      'bx-rose',
      {},
      el('bg-spin bx-fillbox', { '--d': '240s' }, `<svg viewBox="-100 -100 200 200">${roseWindow()}</svg>`)
    );
    // (up in the corners on wide screens; CSS moves them down the sides in portrait)
    for (const [x, s] of [
      [12, 18],
      [88, 18],
    ]) {
      h += el(
        'bx-roundel bg-spin-rev',
        {
          left: `${x}%`,
          width: `${s}vmin`,
          height: `${s}vmin`,
          margin: `${-s / 2}vmin 0 0 ${-s / 2}vmin`,
          '--d': '160s',
        },
        `<svg viewBox="-50 -50 100 100">${roundel()}</svg>`
      );
    }
    return h;
  },
  // Golden plumage covering the screen, row over row, a breeze ruffling down
  // through it, a sheen of light gliding across and a few loose feathers
  // drifting by.
  plumage(r) {
    const W = window.innerWidth;
    const H = window.innerHeight;
    const M = Math.min(W, H);
    const L = M * 0.46; // a feather's length (they hang down from their base)
    const gap = L * 0.3; // between rows
    const cw = L * 0.18; // between feathers in a row
    const rows = Math.ceil((H + L) / gap) + 1;
    const cols = Math.ceil((W + 2 * Math.max(24, L * 0.15)) / cw) + 2;
    const s = L / 100;
    // the plumage is painted into canvases (see paint below); loose feathers are pictures
    const pics = featherPictures();
    layout.featherPics = pics; // the win uses them too
    let h = '';
    // The rows are painted into three bands (top, middle, bottom), each one
    // picture, so a phone has only three big layers to move and keep in
    // memory (too many made it drop parts of the game from the screen). Each
    // band sways from its top, a little behind the one above, like a breeze.
    // Bottom rows come first, so each row's tips lie over the bases of the
    // row below; the bottom band comes first for the same reason.
    const BANDS = 3;
    const per = Math.ceil(rows / BANDS);
    const bands = [];
    const pad = Math.max(24, L * 0.15); // bands are wider than the screen, so their swaying never shows an edge
    for (let row = rows - 1; row >= 0; row--) {
      const k = Math.floor(row / per);
      if (!bands.length || bands[bands.length - 1].k !== k) {
        const first = k * per; // the band's top row
        const last = Math.min(rows, first + per) - 1;
        bands.push({ k, top: -L * 0.6 + first * gap, height: (last - first) * gap + L * 1.25, rows: [] });
      }
      const band = bands[bands.length - 1];
      const dy = -L * 0.6 + row * gap - band.top;
      const feathers = [];
      for (let c = 0; c < cols; c++) {
        const x = pad + (c - 1) * cw + (row % 2 ? cw / 2 : 0) + between(r, -cw * 0.15, cw * 0.15);
        feathers.push([
          x,
          dy + between(r, 0, gap * 0.2),
          between(r, -10, 10),
          s * between(r, 0.9, 1.1),
          Math.floor(r() * 3),
        ]);
      }
      band.rows.push(feathers);
    }
    for (const band of bands) {
      h += el(
        'bx-frow',
        {
          top: `${fx(band.top)}px`,
          left: `${fx(-pad)}px`,
          width: `${fx(W + 2 * pad)}px`,
          height: `${fx(band.height)}px`,
          '--delay': `${fx(-band.k * 1.3)}s`,
        },
        '<canvas></canvas>'
      );
    }
    h += el('bx-sheen', { '--d': '16s' });
    for (let i = 0; i < 6; i++) {
      const size = between(r, 7, 11);
      const t0 = between(r, -40, 40);
      h += drifter(
        r,
        {
          x: r() * 100,
          size,
          fall: [16, 26],
          sway: [3, 5],
          swayX: between(r, 4, 9),
          turn: [t0, t0 + between(r, 30, 70)],
        },
        `<img src="${pics[i % 3]}" alt="">`
      );
    }
    return {
      html: h,
      // the feathers are drawn into canvases once the HTML is in
      paint(box) {
        // (the warm light and darker edges are painted in too: one layer fewer)
        const opts = { shadowY: L * 0.04, shadowBlur: L * 0.03, W, H, left: -pad };
        // the feathers drawn once, sharp enough for the biggest at this screen's pixel density
        let made = null; // (only when a band has to be painted)
        // the feather pictures, made the first time they're asked for and kept
        const sprites = () =>
          (made ??= featherSprites(s * 1.1 * Math.min(window.devicePixelRatio || 1, 1.5) * 1.05));
        const canvases = [...box.querySelectorAll('.bx-frow > canvas')];
        const key = `${W}x${H}@${window.devicePixelRatio || 1}`;
        if (key === plumageKey && plumageUrls.filter(Boolean).length === canvases.length) {
          canvases.forEach((c, i) => c.replaceWith(pictureOf(plumageUrls[i])));
          return;
        }
        plumageUrls.forEach((u) => u && URL.revokeObjectURL(u)); // the pictures from another size
        const urls = (plumageUrls = new Array(canvases.length));
        plumageKey = key;
        // one band a frame (inTurn), so the game never stops while they're painted
        inTurn(
          canvases.map((c, i) => () => {
            paintFeathers(c, bands[i].rows, sprites(), { ...opts, top: bands[i].top });
            // then swap the canvas for a plain picture of it: phones move
            // pictures around more cheaply than canvases
            c.toBlob((b) => {
              if (!b || urls !== plumageUrls) return; // (painted again since, for another size)
              urls[i] = URL.createObjectURL(b);
              const img = pictureOf(urls[i]);
              img.decode().then(
                () => c.isConnected && c.replaceWith(img),
                () => {}
              );
            });
          }),
          () => canvases[0]?.isConnected
        );
      },
    };
  },
  // A sunny meadow: rolling green hills dotted with flowers under a blue sky,
  // flat white clouds sailing over, grass swaying in front, butterflies.
  meadow(r) {
    const W = window.innerWidth;
    const H = window.innerHeight;
    const M = Math.min(W, H);
    const horizon = H * 0.5;
    let h = el('bg-glow', { background: 'linear-gradient(#7ab8f0, #b9dcfa 42%, #e4f3ff 52%)' });
    // wisps high up and low down, then clouds sailing across: small and slow
    // near the horizon, big up high
    for (let i = 0; i < 4; i++) {
      const w = between(r, 40, 80);
      h += el(
        'bx-cloud',
        {
          top: `${fx(i % 2 ? between(r, 4, 14) : between(r, 30, 40))}%`,
          width: `${fx(w)}vmin`,
          height: `${fx(w * 0.08)}vmin`,
          '--rs': fx(r()),
          ...timing(r, 160, 220),
        },
        wisp(r)
      );
    }
    const clouds = [];
    for (let i = 0; i < 7; i++) clouds.push(between(r, 0.02, 0.4));
    clouds.sort((a, b) => b - a); // the low, far ones first, so the near ones pass in front
    for (const y of clouds) {
      const size = 20 + (0.42 - y) * 120 + r() * 10;
      h += el(
        'bx-cloud',
        {
          top: `${fx(y * 100)}%`,
          width: `${fx(size)}vmin`,
          height: `${fx(size * 0.6)}vmin`,
          '--rs': fx(r()),
          ...timing(r, 130 - size * 0.6, 180 - size * 0.6),
        },
        flatCloud(r)
      );
    }
    // the hills and meadow, with tufts of grass and flowers, bigger as they come closer
    const far = hillPath(r, W, horizon - M * 0.03, M * 0.05, H);
    const mid = hillPath(r, W, horizon + M * 0.03, M * 0.06, H);
    const near = hillPath(r, W, horizon + H * 0.14, M * 0.05, H);
    let tufts = '';
    let flowers = '';
    for (let i = 0; i < (W * H) / 900; i++) {
      const t = Math.sqrt(r());
      const y = horizon + M * 0.02 + t * (H - horizon);
      const x = r() * W;
      const s = (0.5 + t * 2.4) * (M / 400);
      tufts += `<path d="M${fx(x - 2 * s)} ${fx(y)}l${fx(1.5 * s)} ${fx(-4 * s)} ${fx(0.6 * s)} ${fx(3.4 * s)} ${fx(1.4 * s)} ${fx(-5 * s)} ${fx(0.6 * s)} ${fx(4.4 * s)} ${fx(1.6 * s)} ${fx(-3.6 * s)} ${fx(0.4 * s)} ${fx(4.4 * s)}Z" style="fill:${r() < 0.5 ? '#5d9e36' : '#c9ec78'};fill-opacity:.7"/>`;
    }
    for (let i = 0; i < (W * H) / 1500; i++) {
      const t = Math.pow(r(), 0.6);
      const y = horizon + M * 0.03 + t * (H - horizon);
      const x = r() * W;
      const s = (0.6 + t * 2.6) * (M / 400);
      const c = MEADOW_PETALS[Math.floor(r() * MEADOW_PETALS.length)];
      if (s < 1.8) flowers += `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(s)}" style="fill:${c}"/>`;
      else {
        for (let k = 0; k < 5; k++) {
          const a = (k / 5) * Math.PI * 2;
          flowers += `<circle cx="${fx(x + Math.cos(a) * s)}" cy="${fx(y + Math.sin(a) * s * 0.8)}" r="${fx(s * 0.75)}" style="fill:${c}"/>`;
        }
        flowers += `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(s * 0.6)}" style="fill:#ffcf3a"/>`;
      }
    }
    h += screen(
      `<defs><linearGradient id="bx-meadow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b7e061"/><stop offset="1" stop-color="#6fb543"/></linearGradient></defs>` +
        `<path d="${far}" style="fill:#94c9a6"/>` +
        `<path d="${mid}" style="fill:#8acb58"/>` +
        `<path d="${near}" style="fill:url(#bx-meadow)"/>` +
        tufts +
        flowers
    );
    // tall grass along the bottom, swaying in the breeze
    for (let g = 0; g < 5; g++) {
      const gw = W * 0.32;
      const gh = M * 0.2;
      let blades = '';
      for (let i = 0; i < 26; i++) {
        const x = r() * gw;
        const bh = gh * between(r, 0.35, 1);
        const lean = between(r, -gh * 0.12, gh * 0.12);
        blades += `<path d="M${fx(x - 3)} ${fx(gh)}Q${fx(x + lean * 0.4)} ${fx(gh - bh * 0.5)} ${fx(x + lean)} ${fx(gh - bh)}Q${fx(x + 1)} ${fx(gh - bh * 0.5)} ${fx(x + 3)} ${fx(gh)}Z" style="fill:${r() < 0.5 ? '#4f9a35' : '#7cc24a'}"/>`;
      }
      h += el(
        'bx-blades',
        {
          left: `${fx(g * W * 0.22 - W * 0.05)}px`,
          width: `${fx(gw)}px`,
          height: `${fx(gh)}px`,
          '--d': `${fx(between(r, 3.5, 5))}s`,
          '--delay': `${fx(-g * 0.6)}s`,
        },
        `<svg width="100%" height="100%">${blades}</svg>`
      );
    }
    // butterflies wandering about
    ['#ffb02e', '#ffffff', '#f48fc0'].forEach((c, i) => {
      h += el(
        'bg-shape bg-float',
        {
          left: `${fx(between(r, 10, 80))}%`,
          top: `${fx(between(r, 50, 80))}%`,
          width: '5vmin',
          height: '5vmin',
          '--dx': `${fx(between(r, -25, 25))}vmin`,
          '--dy': `${fx(between(r, -14, 4))}vmin`,
          ...timing(r, 7, 11),
        },
        el('bx-flap', { '--sd': `${fx(between(r, 0.18, 0.26))}s` }, butterfly(c))
      );
    });
    return h;
  },

  // A swamp at dusk: cypress trees and their reflections, mist drifting, lily
  // pads bobbing (some in flower), bubbles rising and popping with little
  // rings, reeds and cattails swaying at the sides, fireflies.
  swamp(r) {
    const W = window.innerWidth;
    const H = window.innerHeight;
    const M = Math.min(W, H);
    const horizon = H * 0.42;
    let h = el('bg-glow', {
      background: `radial-gradient(circle at 72% 14%, #e9f0cf 0 2.2vmin, ${tint('accent', 14)} 2.6vmin, transparent 22vmin), linear-gradient(var(--bg), #3c5242 ${fx((horizon / H) * 100)}%, #1f3027 ${fx((horizon / H) * 100)}%, #0f1a14)`,
    });
    // bald cypresses: a misty row far off, then bigger, darker ones nearer
    let trees = '';
    for (let i = 0; i < 7; i++) {
      trees += cypress(
        r,
        ((i + between(r, 0.2, 0.8)) / 7) * W,
        horizon,
        (M / 520) * between(r, 0.7, 1),
        '#38503f',
        'rgba(150,175,140,.3)'
      );
    }
    for (const t of [0.04, 0.3, 0.7, 0.96]) {
      trees += cypress(
        r,
        t * W + between(r, -20, 20),
        horizon,
        (M / 330) * between(r, 0.85, 1.15),
        '#17241c',
        'rgba(130,158,120,.5)'
      );
    }
    h += screen(
      // reflections first (upside down, faint), then the trees and the waterline
      `<g transform="translate(0 ${fx(horizon * 2)}) scale(1 -1)" style="opacity:.22">${trees}</g>` +
        trees +
        `<path d="M0 ${fx(horizon)}H${fx(W)}" style="stroke:#9fb894;stroke-opacity:.25;stroke-width:1.5"/>`
    );
    // Light glinting on the water: fourteen glints, coming and going three
    // at a time (each three is one piece that fades in and out, with its
    // glints drawn inside it: fewer moving pieces for the browser to look at
    // on every frame, and on the water it looks the same).
    const glints = [];
    for (let i = 0; i < 14; i++) {
      const y = horizon + Math.pow(r(), 1.5) * (H - horizon) * 0.9 + 6;
      const w = between(r, 3, 12) * (1 + (y - horizon) / (H - horizon));
      glints.push({
        line: `<i style="left:${fx(r() * 95)}%;top:${fx(y)}px;width:${fx(w)}vmin"></i>`,
        vars: { '--o': 0.35, '--rs': fx(r()), ...timing(r, 4, 8) },
      });
    }
    for (let i = 0; i < glints.length; i += 3) {
      h += el(
        'bg-pulse bx-glints',
        glints[i].vars,
        glints
          .slice(i, i + 3)
          .map((g) => g.line)
          .join('')
      );
    }
    // mist drifting low over the water
    for (let i = 0; i < 4; i++) {
      h += el('bg-shape bg-float', {
        left: `${fx(between(r, -40, 40))}%`,
        top: `${fx(((horizon - M * 0.08) / H) * 100 + i * 7)}%`,
        width: '110vw',
        height: `${fx(between(r, 10, 18))}vmin`,
        background: 'radial-gradient(closest-side, rgba(214,232,200,.13), transparent)',
        '--dx': `${fx(between(r, 15, 35))}vw`,
        '--dy': '0px',
        ...timing(r, 28, 46),
      });
    }
    // lily pads: flattened by distance, bigger near the bottom; some in flower
    const pads = [];
    for (let i = 0; i < 16; i++) {
      const t = (i + r()) / 16;
      pads.push({
        t,
        x: between(r, 0.04, 0.96) * W,
        y: horizon + M * 0.04 + Math.pow(t, 1.3) * (H - horizon - M * 0.06),
      });
    }
    for (const p of pads) {
      const w = M * (0.07 + p.t * 0.2);
      const flat = 0.3 + p.t * 0.18;
      const a1 = between(r, -1.2, 1);
      const a2 = a1 + 0.45;
      const pt = (a) => `${fx(Math.cos(a) * 48)} ${fx(Math.sin(a) * 48 * flat)}`; // the pad's edge at angle a (squashed: seen at a slant)
      let veins = '';
      for (let k = 1; k < 8; k++) veins += `M0 0L${pt(a2 + k * 0.72)}`;
      const flower = r() < 0.35;
      let bloom = '';
      if (flower) {
        for (const [a, l, c] of [
          [-55, 20, 'accent-2'],
          [55, 20, 'accent-2'],
          [-25, 26, 'accent-2'],
          [25, 26, 'accent-2'],
          [0, 30, 'text'],
        ])
          bloom += `<path d="M0 0C-6 -${l * 0.4} -4 -${l * 0.8} 0 -${l}C4 -${l * 0.8} 6 -${l * 0.4} 0 0Z" transform="rotate(${a})" style="fill:var(--${c});fill-opacity:${c === 'text' ? 0.85 : 0.9}"/>`;
        bloom = `<g transform="translate(${fx(between(r, -10, 10))} -2)">${bloom}<circle r="3.5" cy="-4" style="fill:#ffd84a"/></g>`;
      }
      h += el(
        // (the far pads lie still: they're small, and bobbed by a pixel or two, too little to see)
        p.t < 0.5 ? 'bg-shape' : 'bg-shape bg-float',
        {
          left: `${fx(p.x - w / 2)}px`,
          top: `${fx(p.y - w * 0.4)}px`,
          width: `${fx(w)}px`,
          height: `${fx(w * 0.8)}px`,
          '--dx': `${fx(between(r, -0.6, 0.6))}vmin`,
          '--dy': `${fx(between(r, 0.2, 0.5))}vmin`,
          ...timing(r, 3, 5),
        },
        `<svg viewBox="-50 -50 100 80">` +
          `<ellipse cy="${fx(6 * flat)}" rx="50" ry="${fx(50 * flat)}" style="fill:#000;fill-opacity:.25"/>` +
          `<path d="M0 0L${pt(a1)}A48 ${fx(48 * flat)} 0 1 0 ${pt(a2)}Z" style="fill:color-mix(in srgb, var(--accent) 55%, #1f3027);stroke:color-mix(in srgb, var(--accent) 85%, #fff);stroke-width:1.2;stroke-opacity:.6"/>` +
          `<path d="${veins}" style="stroke:#1f3027;stroke-opacity:.35;stroke-width:1"/>` +
          bloom +
          '</svg>'
      );
    }
    // bubbles rising from the water and popping, each with a ring spreading
    for (let i = 0; i < 12; i++) {
      const t = r();
      const y = horizon + M * 0.03 + t * (H - horizon - M * 0.05);
      const s = 1.2 + t * 2.2;
      const tm = timing(r, 3.5, 7);
      const at = { left: `${fx(r() * 96)}%`, top: `${fx(y)}px` };
      h += el('bx-sripple', { ...at, width: `${fx(s * 5)}vmin`, height: `${fx(s * 1.6)}vmin`, ...tm });
      h += el('bx-bubble', { ...at, width: `${fx(s)}vmin`, height: `${fx(s)}vmin`, ...tm });
    }
    // reeds and cattails at both sides
    for (const side of [0, 1]) {
      const rw = W * 0.3;
      const rh = H * 0.34;
      let reeds = '';
      for (let i = 0; i < 16; i++) {
        const x = side ? rw - Math.pow(r(), 1.6) * rw : Math.pow(r(), 1.6) * rw;
        const bh = rh * between(r, 0.4, 1);
        const lean = between(r, -16, 16);
        reeds += `<path d="M${fx(x - 2.5)} ${fx(rh)}Q${fx(x + lean * 0.3)} ${fx(rh - bh * 0.6)} ${fx(x + lean)} ${fx(rh - bh)}Q${fx(x + 1)} ${fx(rh - bh * 0.5)} ${fx(x + 2.5)} ${fx(rh)}Z" style="fill:${i % 3 ? '#2b4630' : '#3c5c3c'}"/>`;
        if (i % 4 === 0) {
          const cx = x + lean * 0.55;
          const cy = rh - bh * 0.72;
          reeds += `<path d="M${fx(x)} ${fx(rh)}Q${fx(x + lean * 0.2)} ${fx(cy + 20)} ${fx(cx)} ${fx(cy - 16)}" style="fill:none;stroke:#3c5c3c;stroke-width:2"/><rect x="${fx(cx - 3.5)}" y="${fx(cy)}" width="7" height="${fx(rh * 0.09)}" rx="3.5" style="fill:#5b3b24"/>`;
        }
      }
      h += el(
        'bx-blades',
        {
          left: side ? 'auto' : '-2vw',
          right: side ? '-2vw' : 'auto',
          width: `${fx(rw)}px`,
          height: `${fx(rh)}px`,
          '--d': `${fx(between(r, 4.5, 6))}s`,
          '--delay': `${fx(-side * 2)}s`,
        },
        `<svg width="100%" height="100%">${reeds}</svg>`
      );
    }
    // fireflies
    for (let i = 0; i < 14; i++) {
      h += el('bg-shape bg-firefly', {
        left: `${fx(r() * 100)}%`,
        top: `${fx(between(r, 25, 85))}%`,
        width: '1vmin',
        height: '1vmin',
        'border-radius': '50%',
        background: '#e6ff8a',
        'box-shadow': '0 0 1.6vmin #d4ff5a',
        '--dx': `${fx(between(r, -8, 8))}vmin`,
        '--dy': `${fx(between(r, -8, 8))}vmin`,
        ...timing(r, 4, 8),
      });
    }
    return h;
  },

  // A derelict city at night in pixel art: rain, towers with a few lit
  // windows, buzzing neon signs, cables strung across, and stray cats sitting
  // about on ledges and air conditioners, blinking and swishing their tails.
  alleycat(r) {
    const W = window.innerWidth;
    const H = window.innerHeight;
    const M = Math.min(W, H);
    const p = Math.max(3, Math.round(M / 100)); // one art pixel
    const GW = Math.ceil(W / p);
    const GH = Math.ceil(H / p);
    // a rectangle in art pixels (each p screen pixels), colour c, opacity o
    const rect = (x, y, w, hh, c, o = 1) =>
      `<rect x="${x * p}" y="${y * p}" width="${w * p}" height="${hh * p}" style="fill:${c}${o < 1 ? `;fill-opacity:${o}` : ''}"/>`;
    const perches = [];
    let h = el('bg-glow', { background: 'linear-gradient(#07080d, #141027 55%, #2a1534 80%, #0b0c12)' });
    let far = '';
    let mid = '';
    // far towers: tall, dim, a few warm or teal windows
    for (let x = -2; x < GW;) {
      const w = 6 + Math.floor(r() * 9);
      const top = Math.floor(GH * between(r, 0.18, 0.5));
      far += rect(x, top, w, GH - top, '#121624');
      if (r() < 0.4) far += rect(x + Math.floor(w / 2), top - 4, 1, 4, '#121624'); // an antenna
      for (let wy = top + 2; wy < GH - 2; wy += 3)
        for (let wx = x + 1; wx < x + w - 1; wx += 2) {
          if (r() < 0.05) far += rect(wx, wy, 1, 1, r() < 0.7 ? '#e8b85a' : '#4fd6c8', 0.5);
        }
      x += w + (r() < 0.3 ? 1 : 0);
    }
    // nearer blocks: lower, darker, ledges along the top, bigger windows; cats sit on the roofs
    for (let x = -3; x < GW;) {
      const w = 10 + Math.floor(r() * 12);
      const top = Math.floor(GH * between(r, 0.48, 0.72));
      // the block, a lit parapet along its roof, and a water tank or vent on some
      mid +=
        rect(x, top, w, GH - top, '#181d2b') +
        rect(x - 1, top, w + 2, 1, '#3a4258') +
        rect(x - 1, top + 1, w + 2, 1, '#0c0f17');
      if (r() < 0.5) {
        const tx = x + 2 + Math.floor(r() * (w - 7));
        mid +=
          rect(tx, top - 5, 4, 4, '#222838') +
          rect(tx, top - 5, 4, 1, '#30384c') +
          rect(tx, top - 1, 1, 1, '#222838') +
          rect(tx + 3, top - 1, 1, 1, '#222838');
      }
      for (let wy = top + 4; wy < GH - 4; wy += 5)
        for (let wx = x + 2; wx < x + w - 3; wx += 4) {
          const lit = r() < 0.08;
          mid += rect(wx, wy, 2, 3, lit ? (r() < 0.6 ? '#f0c060' : '#ff6fac') : '#0f121b', lit ? 0.6 : 1);
        }
      if (x > 2 && x + w < GW - 2 && w > 20)
        perches.push({ x: (x + 1 + r() * (w - 20)) * p, y: top * p, w: 18 * p });
      x += w;
    }
    // the near walls at both sides: ledges, air conditioners, pipes, a neon sign each
    const wallW = Math.max(14, Math.floor(GW * 0.17));
    let near = '';
    const signs = [];
    for (const side of [0, 1]) {
      const x0 = side ? GW - wallW : 0;
      near += rect(x0, 0, wallW, GH, '#090b11');
      const edge = side ? x0 : x0 + wallW - 1;
      near += rect(edge, 0, 1, GH, '#1c2130');
      // a drainpipe
      const px = x0 + (side ? wallW - 4 : 3);
      near += rect(px, 0, 1, GH, '#1a1f2c');
      for (let y = Math.floor(GH * 0.12); y < GH - 8; y += Math.floor(GH * between(r, 0.14, 0.2))) {
        // a ledge sticking out towards the street
        const lx = side ? x0 - 6 : x0;
        near +=
          rect(lx, y, wallW + 6, 1, '#465069') +
          rect(lx, y + 1, wallW + 6, 1, '#2a3144') +
          rect(lx, y + 2, wallW + 6, 1, '#05060a');
        // a cat here sits at the ledge's outer end, facing the street
        perches.push(
          side
            ? { x: (x0 - 6) * p, y: y * p, w: 18 * p, flip: false }
            : { x: (x0 + wallW + 6 - 18) * p, y: y * p, w: 18 * p, flip: true }
        );
        // an air conditioner hanging under it
        if (r() < 0.6) {
          const ax = side ? x0 - 12 : x0 + wallW;
          const ay = y + 6;
          near +=
            rect(ax, ay, 12, 7, '#3a4152') +
            rect(ax, ay, 12, 1, '#5a6378') +
            rect(side ? ax + 11 : ax, ay, 1, 7, '#2a3040');
          for (let g = 2; g < 11; g += 2) near += rect(ax + g, ay + 2, 1, 4, '#23283a');
          near += rect(ax + (side ? 10 : 1), ay + 7, 1, 2, '#1c202c'); // its drip pipe
          perches.push({ x: (ax - (side ? 3 : 0)) * p, y: ay * p, w: 15 * p, flip: !side });
        }
      }
      // the sign: a tall box of glyph-like bars (no real letters)
      const sy = Math.floor(GH * between(r, 0.22, 0.36));
      const sx = side ? x0 - 6 : x0 + wallW + 1;
      signs.push({ x: sx, y: sy, c: side ? '#3fe0d0' : '#ff4f9a' });
    }
    // cables strung across the street, sagging
    let cables = '';
    for (let i = 0; i < 4; i++) {
      const y1 = H * between(r, 0.08, 0.45);
      const y2 = y1 + between(r, -H * 0.08, H * 0.08);
      const sag = between(r, H * 0.04, H * 0.1);
      cables += `M0 ${fx(y1)}Q${fx(W / 2)} ${fx((y1 + y2) / 2 + sag * 2)} ${fx(W)} ${fx(y2)}`;
    }
    // puddles on the street catch the neon
    let street = rect(0, GH - 6, GW, 6, '#0b0d13');
    for (let i = 0; i < 9; i++) {
      street += rect(
        Math.floor(r() * GW),
        GH - 5 + Math.floor(r() * 4),
        3 + Math.floor(r() * 10),
        1,
        i % 2 ? '#ff4f9a' : '#3fe0d0',
        0.35
      );
    }
    h += screen(`<g style="shape-rendering:crispEdges">${far}${mid}</g>`);
    h += el(
      'bg-pan',
      { '--px': '0px', '--py': '160px', '--d': '1.1s' },
      rainTile(r, 'bxAlleyRainA', 80, 160, 6, 0.12, 22)
    );
    h += screen(
      `<g style="shape-rendering:crispEdges">${near}${street}</g><path d="${cables}" style="fill:none;stroke:#04050a;stroke-width:${fx(p * 0.6)}"/>`
    );
    // the signs: glow behind, then the sign, buzzing now and then
    for (const s of signs) {
      let glyphs =
        rect(0, 0, 5, 16, '#0b0d13') +
        rect(0, 0, 5, 1, s.c) +
        rect(0, 15, 5, 1, s.c) +
        rect(0, 0, 1, 16, s.c) +
        rect(4, 0, 1, 16, s.c);
      for (let y = 2; y < 14; y += 3) {
        const shape = Math.floor(r() * 4);
        glyphs +=
          shape === 0
            ? rect(2, y, 1, 2, s.c)
            : shape === 1
              ? rect(1.5, y, 2, 1, s.c) + rect(2, y + 1, 1, 1, s.c)
              : shape === 2
                ? rect(1.5, y, 2, 2, s.c)
                : rect(1.5, y + 1, 2, 1, s.c);
      }
      h += el('bx-neonglow', {
        left: `${(s.x - 4) * p}px`,
        top: `${(s.y - 4) * p}px`,
        width: `${13 * p}px`,
        height: `${24 * p}px`,
        background: `radial-gradient(closest-side, color-mix(in srgb, ${s.c} 35%, transparent), transparent)`,
      });
      h += el(
        'bx-neon',
        {
          left: `${s.x * p}px`,
          top: `${s.y * p}px`,
          width: `${5 * p}px`,
          height: `${16 * p}px`,
          '--d': `${fx(between(r, 5, 9))}s`,
          '--delay': `${fx(-r() * 5)}s`,
        },
        `<svg width="100%" height="100%" style="shape-rendering:crispEdges">${glyphs}</svg>`
      );
    }
    h += el(
      'bg-pan',
      { '--px': '0px', '--py': '220px', '--d': '0.55s' },
      rainTile(r, 'bxAlleyRainB', 110, 220, 5, 0.2, 40)
    );
    // the cats: sitting (blinking, tail swishing), loafing (blinking) or asleep
    const chosen = [];
    // (not on top of the signs)
    const pool = perches.filter(
      (q) =>
        q.y > 20 * p + H * 0.03 && // room for a sitting cat's ears
        q.y < H * 0.97 &&
        !signs.some((s) => Math.abs(q.y / p - (s.y + 8)) < 16 && Math.abs(q.x / p - s.x) < 20)
    );
    while (chosen.length < 6 && pool.length) {
      const q = pool.splice(Math.floor(r() * pool.length), 1)[0];
      if (chosen.some((c) => Math.abs(c.x - q.x) < 22 * p && Math.abs(c.y - q.y) < 22 * p)) continue;
      chosen.push(q);
    }
    const sleepers = [];
    // pixel art (rows of colour letters) as a crisp SVG
    const px = (rows, colors, y0 = 0) =>
      `<svg width="100%" height="100%" style="shape-rendering:crispEdges">${pixels(rows, colors, p, 0, y0)}</svg>`;
    chosen.forEach((q, k) => {
      const coat = CAT_COATS[k % CAT_COATS.length];
      const pose = ['sit', 'loaf', 'sit', 'sleep', 'sit', 'loaf'][k % 6];
      const art = pose === 'sit' ? CAT_SIT : pose === 'loaf' ? CAT_LOAF : CAT_SLEEP;
      const cw = 20 * p;
      const ch = art.length * p;
      const flip = q.flip ?? r() < 0.5;
      const left = q.x - (flip ? cw - q.w : 0); // keep the body over the perch either way
      const colors = { ...coat, P: '#f29bb0', E: '#1a2412' };
      // with the eyes shut: the top row of each eye is fur, the bottom row a lid
      const shut = art.map((row) => (row.includes('W') ? row.replace(/[WE]/g, 'B') : row.replace(/E/g, 'O')));
      let inner = px(shut, colors);
      if (pose !== 'sleep') {
        inner += el(
          'bx-blink',
          { '--d': `${fx(between(r, 4, 8))}s`, '--delay': `${fx(-r() * 6)}s` },
          px(
            art.map((row) => row.replace(/[^WE]/g, '.')),
            colors
          )
        );
      } else sleepers.push([left + (flip ? cw - 4 * p : 4 * p), q.y - ch]);
      if (pose === 'sit') {
        const d = fx(between(r, 1.6, 2.6));
        CAT_TAILS.forEach((t, f) => {
          inner += el(`bx-tail${f ? ' bx-tail-b' : ''}`, { '--d': `${d}s` }, px(t, coat, 12 * p));
        });
      }
      h += el(
        `bx-cat${flip ? ' bx-flip' : ''}`,
        { left: `${fx(left)}px`, top: `${fx(q.y - ch)}px`, width: `${cw}px`, height: `${ch}px` },
        inner
      );
    });
    // Zs drifting up from the sleepers
    for (const [x, y] of sleepers) {
      for (let k = 0; k < 2; k++) {
        h += el(
          'bx-zed',
          {
            left: `${fx(x)}px`,
            top: `${fx(y)}px`,
            width: `${3 * p}px`,
            height: `${5 * p}px`,
            '--d': '4s',
            '--delay': `${-k * 2}s`,
          },
          px(ZED, { X: '#cfd6ff' })
        );
      }
    }
    return h;
  },
};

// ---------------- pieces used by several designs and their win effects ----------------

/** A paper lantern: glowing body, darker caps, a tiny flame below. */
const LANTERN_SVG =
  '<svg viewBox="-10 -14 20 28">' +
  '<rect x="-8" y="-10" width="16" height="20" rx="6" style="fill:var(--accent);fill-opacity:.9"/>' +
  '<ellipse cx="0" cy="1" rx="4.6" ry="7" style="fill:var(--accent-2);fill-opacity:.75"/>' +
  '<path d="M-8-4h16M-8 4h16" style="stroke:var(--accent-text);stroke-opacity:.18;stroke-width:.6"/>' +
  '<rect x="-5" y="-12" width="10" height="2.6" rx="1" style="fill:var(--accent-text);fill-opacity:.55"/>' +
  '<rect x="-4" y="9.6" width="8" height="2.2" rx="1" style="fill:var(--accent-text);fill-opacity:.55"/>' +
  '<circle cy="13" r="1" style="fill:var(--accent-2)"/></svg>';

/** A jellyfish (its colour comes from CSS `color`). */
const JELLY_SVG =
  '<svg viewBox="-12 -12 24 32" style="overflow:visible">' +
  '<path d="M-10 0C-10-13 10-13 10 0 7 2 4-.5 0 1.5-4-.5-7 2-10 0Z" style="fill:currentColor;fill-opacity:.32;stroke:currentColor;stroke-opacity:.6;stroke-width:.6"/>' +
  '<path d="M-5-3C-4-7 4-7 5-3" style="fill:none;stroke:currentColor;stroke-opacity:.45;stroke-width:.6"/>' +
  '<path d="M-6 1C-8 6-4 9-6 15M-2 2C-3 8 0 11-2 18M2 2C3 7 0 11 2 17M6 1C8 6 4 10 6 14" style="fill:none;stroke:currentColor;stroke-opacity:.4;stroke-width:.7;stroke-linecap:round"/>' +
  '</svg>';

/**
 * Aurora curtains (glow: 1 normal, 2 brighter for the win effect), spread
 * between `tops` (% of their container's height).
 */
function auroraCurtains(r, n, glow, tops = [2, 22]) {
  let h = '';
  for (let i = 0; i < n; i++) {
    const c = i % 3 === 1 ? 'accent-2' : 'accent';
    // a wavy ribbon, two identical periods wide so it can slide by half and loop
    const y = between(r, 110, 160);
    const amp = between(r, 60, 105);
    let top = `M0 ${fx(y)}`;
    let bottom = '';
    for (let x = 0; x < 2000; x += 500) {
      top += ` C${x + 125} ${fx(y - amp)} ${x + 375} ${fx(y + amp)} ${x + 500} ${fx(y)}`;
    }
    for (let x = 2000; x > 0; x -= 500) {
      bottom += ` C${x - 125} ${fx(y + 170 + amp)} ${x - 375} ${fx(y + 170 - amp)} ${x - 500} ${fx(y + 170)}`;
    }
    const ribbon = `${top} L2000 ${fx(y + 170)}${bottom} Z`;
    // faint vertical rays over the glow
    let rays = '';
    for (let x = 0; x < 2000; x += 16) {
      rays += `<rect x="${x}" y="0" width="${fx(between(r, 2, 6))}" height="400" style="fill:var(--text);fill-opacity:${fx(between(r, 0.03, 0.12))}"/>`;
    }
    const other = c === 'accent' ? 'accent-2' : 'accent';
    const id = `bxAur${glow}${i}`;
    h += el(
      'bx-curtain',
      {
        top: `${fx(tops[0] + ((tops[1] - tops[0]) * (i + r() * 0.6)) / n)}%`,
        opacity: fx(Math.min(1, (between(r, 0.6, 0.85) + (i === 0 ? 0.15 : 0)) * (glow > 1 ? 1.6 : 1))),
        ...timing(r, 7, 12),
      },
      el(
        'bx-slide',
        { '--d': `${fx(between(r, 70, 120))}s`, '--delay': `${fx(-r() * 100)}s` },
        `<svg viewBox="0 0 2000 400" preserveAspectRatio="none"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--${other})" stop-opacity="0"/><stop offset=".3" stop-color="var(--${other})" stop-opacity=".24"/><stop offset=".72" stop-color="var(--${c})" stop-opacity=".55"/><stop offset=".9" stop-color="var(--${c})" stop-opacity=".82"/><stop offset="1" stop-color="var(--${c})" stop-opacity="0"/></linearGradient><clipPath id="${id}c"><path d="${ribbon}"/></clipPath></defs><g clip-path="url(#${id}c)"><path d="${ribbon}" fill="url(#${id})"/>${rays}</g></svg>`
      )
    );
  }
  return h;
}

/** A spiral galaxy in -100..100: a bright core and two arms of scattered stars. */
function galaxy(r, perArm) {
  let g = '';
  for (const [rad, op] of [
    [26, 0.04],
    [16, 0.07],
    [9, 0.12],
    [5, 0.22],
    [2.4, 0.5],
  ]) {
    g += `<circle r="${rad}" style="fill:var(--accent-2);fill-opacity:${op}"/>`;
  }
  for (let arm = 0; arm < 2; arm++) {
    for (let i = 0; i < perArm; i++) {
      const t = i / perArm;
      const th = arm * Math.PI + t * 3.4 * Math.PI;
      const rad = 6 + t * 88;
      const spread = 2 + t * 9;
      const x = Math.cos(th) * rad + between(r, -spread, spread);
      const y = Math.sin(th) * rad + between(r, -spread, spread);
      const c = t < 0.25 ? 'text' : r() < 0.2 ? 'accent-2' : r() < 0.6 ? 'accent' : 'text';
      g += `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(between(r, 0.3, 0.9) * (1.2 - t * 0.5))}" style="fill:var(--${c});fill-opacity:${fx(between(r, 0.3, 0.85) * (1 - t * 0.4))}"/>`;
    }
  }
  return g;
}

/**
 * A circuit board in screen pixels: a chip with traces leaving its pins and
 * wandering off on a 36px grid (right angles and 45s), pads at the ends.
 */
function board(r) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const G = 36;
  const snap = (v) => Math.round(v / G) * G; // onto the board's grid
  const chip = { x: snap(W * 0.74), y: snap(H * 0.2), w: G * 4, h: G * 3 };
  const traces = [];
  const dirs = [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1],
    [1, 1],
    [-1, 1],
    [1, -1],
    [-1, -1],
  ];
  // a trace from x,y heading `dir`, turning now and then: its corner points
  const walk = (x, y, dir, steps) => {
    const pts = [[x, y]];
    let [dx, dy] = dir;
    for (let s = 0; s < steps; s++) {
      if (r() < 0.35) {
        // turn by 45 or 90 degrees
        const k = dirs.findIndex(([a, b]) => a === dx && b === dy);
        const turn = pick(r, [-2, -1, 1, 2]);
        const order = [0, 4, 1, 5, 2, 6, 3, 7]; // dirs in angle order
        const at = order.indexOf(k);
        [dx, dy] = dirs[order[(at + turn + 8) % 8]];
      }
      const len = G * (1 + Math.floor(r() * 3));
      x += dx * len;
      y += dy * len;
      pts.push([x, y]);
      if (x < -G || y < -G || x > W + G || y > H + G) break;
    }
    let len = 0;
    for (let k = 1; k < pts.length; k++)
      len += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
    traces.push({ pts, len });
  };
  // from the chip's pins
  for (let k = 0; k < 4; k++) {
    walk(chip.x - chip.w / 2 + G * 0.5 + k * G, chip.y + chip.h / 2, [0, 1], 9 + Math.floor(r() * 6));
    walk(chip.x - chip.w / 2, chip.y - chip.h / 2 + G * 0.5 + (k % 3) * G, [-1, 0], 8 + Math.floor(r() * 6));
  }
  for (let k = 0; k < 3; k++) walk(chip.x + chip.w / 2, chip.y - chip.h / 2 + G * 0.5 + k * G, [1, 0], 4);
  // others crossing the board
  for (let k = 0; k < 14; k++)
    walk(snap(r() * W), snap(r() * H), pick(r, dirs.slice(0, 4)), 5 + Math.floor(r() * 8));
  let lines = '';
  let pads = '';
  for (const t of traces) {
    lines += `<polyline points="${t.pts.map((p) => p.join(',')).join(' ')}"/>`;
    const [ex, ey] = t.pts[t.pts.length - 1];
    pads += `<circle cx="${ex}" cy="${ey}" r="5"/>`;
    if (t.pts.length > 3) pads += `<circle cx="${t.pts[2][0]}" cy="${t.pts[2][1]}" r="3"/>`;
  }
  let pins = '';
  for (let k = 0; k < 4; k++) {
    const px = chip.x - chip.w / 2 + G * 0.5 + k * G;
    pins += `<rect x="${px - 4}" y="${chip.y + chip.h / 2 - 2}" width="8" height="9" rx="1"/>`;
    pins += `<rect x="${px - 4}" y="${chip.y - chip.h / 2 - 7}" width="8" height="9" rx="1"/>`;
  }
  const svg =
    `<g style="fill:none;stroke:var(--text);stroke-opacity:.1;stroke-width:2.4;stroke-linejoin:round;stroke-linecap:round">${lines}</g>` +
    `<g style="fill:var(--bg);stroke:var(--accent-2);stroke-opacity:.3;stroke-width:1.5">${pads}</g>` +
    `<g style="fill:var(--accent-2);fill-opacity:.3">${pins}</g>` +
    `<rect x="${chip.x - chip.w / 2}" y="${chip.y - chip.h / 2}" width="${chip.w}" height="${chip.h}" rx="6" style="fill:var(--surface);fill-opacity:.85;stroke:var(--accent);stroke-opacity:.35;stroke-width:1.5"/>` +
    `<circle cx="${chip.x - chip.w / 2 + 12}" cy="${chip.y - chip.h / 2 + 12}" r="3" style="fill:var(--accent);fill-opacity:.4"/>`;
  return { svg, traces, chip };
}

/**
 * A city skyline in screen pixels along the bottom: a dim far row and a near
 * row with neon outlines and windows (some lit). Returns the windows too, for
 * the win effect.
 */
function skyline(r) {
  const W = window.innerWidth;
  const SH = window.innerHeight; // building heights are a share of the screen
  const H = Math.round(SH * 0.44); // the box it's drawn in, on the bottom edge
  const windows = [];
  // a row of buildings across the screen (heights a share of the screen), with lit windows
  const row = (minH, maxH, far) => {
    let g = '';
    let x = -10;
    while (x < W + 10) {
      const w = between(r, 34, 90);
      const h = between(r, minH, maxH) * SH;
      const top = H - h;
      g += `<rect x="${fx(x)}" y="${fx(top)}" width="${fx(w)}" height="${fx(h + 4)}"/>`;
      if (!far && r() < 0.3) {
        g += `<path d="M${fx(x + w / 2)} ${fx(top)}V${fx(top - between(r, 16, 40))}"/>`;
      }
      if (!far) {
        for (let wy = top + 12; wy < H - 14; wy += 18) {
          for (let wx = x + 8; wx < x + w - 12; wx += 13) {
            windows.push([wx, wy, r() < 0.32]);
          }
        }
      }
      x += w + between(r, 2, 10);
    }
    return g;
  };
  const far = row(0.16, 0.34, true);
  const near = row(0.08, 0.3, false);
  let lit = '';
  for (const [x, y, on] of windows) {
    if (on)
      lit += `<rect x="${fx(x)}" y="${fx(y)}" width="6" height="8" style="fill:var(--${r() < 0.7 ? 'accent-2' : 'accent'});fill-opacity:${fx(between(r, 0.3, 0.7))}"/>`;
  }
  const svg =
    `<g style="fill:var(--surface);fill-opacity:.5;stroke:var(--accent);stroke-opacity:.18;stroke-width:1">${far}</g>` +
    `<g style="fill:var(--bg);stroke:var(--accent);stroke-opacity:.7;stroke-width:1.5">${near}</g>${lit}`;
  return { svg, windows, height: H };
}

// ---------------- seeds (one fixed layout per theme) ----------------

export const EXTRA_SEEDS = {
  blossom: 27,
  glacier: 28,
  sunflower: 29,
  aurora: 30,
  storm: 31,
  lantern: 32,
  cosmos: 33,
  'deep-sea': 34,
  circuit: 35,
  'neon-blue': 36,
  'neon-orange': 37,
  'neon-yellow': 38,
  ringworld: 39,
  temple: 40,
  plumage: 41,
  meadow: 42,
  swamp: 43,
  alleycat: 44,
  watercolor: 45,
  porcelain: 46,
  seaside: 47,
  notebook: 48,
  'rainy-window': 49,
  lavender: 50,
};

// ---------------- win effects (see WINS in js/backgrounds.js) ----------------

export const EXTRA_WINS = {
  // a gust sweeps a cloud of petals across while blossoms burst open
  blossom: {
    speed: 3,
    draw(r) {
      let h = '';
      for (let i = 0; i < 48; i++) {
        const s = between(r, 2.4, 5.2);
        const t0 = r() * 360;
        h += el(
          'bx-gust',
          {
            top: `${fx(between(r, -5, 95))}%`,
            width: `${fx(s)}vmin`,
            height: `${fx(s)}vmin`,
            '--dy': `${fx(between(r, -30, 12))}vh`,
            '--t': `${fx(r() * 1.9)}s`,
            '--d': `${fx(between(r, 1.4, 2.4))}s`,
          },
          el(
            'bx-tumble',
            {
              '--sx': '1.5vmin',
              '--r0': deg(t0),
              '--r1': deg(t0 + 320),
              '--sd': `${fx(between(r, 0.35, 0.7))}s`,
              '--sdelay': '0s',
            },
            `<svg viewBox="-10 -10 20 20"><path d="${PETAL}" style="fill:var(--accent);fill-opacity:${fx(between(r, 0.5, 0.9))}"/></svg>`
          )
        );
      }
      for (let i = 0; i < 8; i++) {
        const s = between(r, 12, 24);
        h += el(
          'bx-bloom',
          {
            left: `calc(${fx(between(r, 5, 90))}% - ${fx(s / 2)}vmin)`,
            top: `calc(${fx(between(r, 8, 88))}% - ${fx(s / 2)}vmin)`,
            width: `${fx(s)}vmin`,
            height: `${fx(s)}vmin`,
            '--t': `${fx(0.2 + r() * 1.8)}s`,
          },
          `<svg viewBox="-26 -26 52 52">${blossomFlower(0, 0, 1.5, r() * 72, 0.8)}</svg>`
        );
      }
      return h;
    },
  },

  // frost crystals grow across the screen and the ice glitters
  glacier: {
    speed: 4,
    draw(r) {
      let h = '';
      const spots = [
        [12, 18],
        [86, 30],
        [24, 62],
        [78, 78],
        [50, 44],
      ];
      spots.forEach(([x, y], i) => {
        const s = between(r, 34, 58);
        h += el(
          'bx-crystal',
          {
            left: `calc(${x}% - ${fx(s / 2)}vmin)`,
            top: `calc(${y}% - ${fx(s / 2)}vmin)`,
            width: `${fx(s)}vmin`,
            height: `${fx(s)}vmin`,
            '--t': `${fx(0.15 + i * 0.32)}s`,
          },
          `<svg viewBox="-10 -10 20 20"><g style="fill:none;stroke:var(--accent);stroke-opacity:.55;stroke-width:.32;stroke-linecap:round">${snowflake(true)}</g><g transform="rotate(30) scale(.55)" style="fill:none;stroke:var(--accent-2);stroke-opacity:.45;stroke-width:.5">${snowflake(true)}</g></svg>`
        );
      });
      h += sparkles(r, 30, ['#fff', 'var(--accent)', 'var(--accent-2)']);
      return h;
    },
  },

  // the seeds light up in turn from the centre out while the flower turns
  sunflower: {
    // The flower keeps turning at its normal speed (changing its speed every
    // frame made phones jerk as the effect started and ended). The lit seeds
    // go in a small layer of their own, pinned to the flower's centre and
    // turning with the same animation in step with it, so they stay on their
    // seeds. Only seeds on screen are drawn, so the layers stay screen-sized.
    // (Lighting them inside the huge head itself made ~30 oversized layers.)
    draw(r, W, H) {
      const { R, seeds, cx, cy, spin } = layout.sun;
      const Rs = R * 0.6;
      // where the flower's turn is right now (ms into its animation)
      const head = document.querySelector('#bg .bx-head');
      const anim = head?.getAnimations?.()[0];
      const ms = Number(anim?.currentTime) || 0;
      const turn = ((ms / 1000 / spin) % 1) * Math.PI * 2;
      const tiles = [];
      for (let k = 1; k <= seeds; k += 2) {
        const q = Math.sqrt(k / seeds);
        const a = k * 2.39996;
        const x = Math.cos(a) * Rs * q;
        const y = Math.sin(a) * Rs * q;
        // on screen (with room for the few degrees it turns during the effect)?
        const sx = cx + Math.cos(a + turn) * Rs * q;
        const sy = cy + Math.sin(a + turn) * Rs * q;
        if (sx > -60 && sy > -60 && sx < W + 60 && sy < H + 60)
          tiles.push([k % 4 === 1 ? 'bx-seed' : 'bx-seed bx-seed-b', x, y, q]);
      }
      return (
        el('bx-sunburst', {
          left: `${fx(cx - Rs * 1.3)}px`,
          top: `${fx(cy - Rs * 1.3)}px`,
          width: `${fx(Rs * 2.6)}px`,
          height: `${fx(Rs * 2.6)}px`,
        }) +
        el(
          'bx-seedspin bg-spin',
          {
            left: `${fx(cx)}px`,
            top: `${fx(cy)}px`,
            '--d': `${spin}s`,
            '--delay': `${fx(-ms / 1000)}s`,
          },
          litWave(tiles, { secs: 2.2, o: 0.95, dur: 1.4 })
        )
      );
    },
  },

  // the lights surge: bright new curtains rise and a corona flares overhead
  aurora: {
    speed: 5,
    draw: (r) => '<div class="bx-corona"></div>' + el('bx-surge', {}, auroraCurtains(r, 3, 2, [0, 50])),
  },

  // lightning strikes, three times
  storm: {
    speed: 3,
    draw(r, W, H) {
      let h = '';
      // three strikes, spread across the screen, each a double flicker (never
      // more than two flashes a second, which keeps it safe for photosensitivity)
      [
        [0.3, 0.2, 0.38],
        [1.5, 0.6, 0.8],
        [2.6, 0.4, 0.55],
      ].forEach(([t, a, b]) => {
        const x = W * between(r, a, b);
        const d = bolt(r, x, H * between(r, 0.5, 0.72));
        h += el('bx-strike', {
          '--t': `${t}s`,
          background: `radial-gradient(ellipse at ${fx(x)}px 10%, rgba(255,255,255,.4), rgba(255,255,255,.1) 45%, transparent 75%)`,
        });
        h += el(
          'bx-strike',
          { '--t': `${t}s` },
          `<svg class="bg-full bx-bolt"><path d="${d}" style="fill:none;stroke:var(--accent-2);stroke-width:7;stroke-opacity:.55;stroke-linejoin:round;stroke-linecap:round"/><path d="${d}" style="fill:none;stroke:#fff;stroke-width:2.6;stroke-linejoin:round;stroke-linecap:round"/></svg>`
        );
      });
      return h;
    },
  },

  // a release: dozens of lanterns rise together and the sky warms
  lantern: {
    speed: 2.5,
    draw(r) {
      let h = el('bx-warm', {});
      for (let i = 0; i < 34; i++) {
        const near = r();
        const s = 2.6 + near * 5;
        h += el(
          'bx-launch',
          {
            left: `${fx(between(r, 2, 94))}%`,
            width: `${fx(s)}vmin`,
            height: `${fx(s)}vmin`,
            '--t': `${fx(r() * 1.5)}s`,
            '--d': `${fx(3.6 - near * 1.2)}s`,
          },
          el(
            'bx-sway',
            {
              opacity: fx(0.6 + near * 0.4), // the sway only moves, so this sticks
              '--sx': `${fx(between(r, 1, 3))}vmin`,
              '--r0': '-5deg',
              '--r1': '5deg',
              '--sd': `${fx(between(r, 0.8, 1.4))}s`,
              '--sdelay': '0s',
            },
            el('bx-lamp', { '--d': '1.2s', '--delay': '0s' }, LANTERN_SVG)
          )
        );
      }
      return h;
    },
  },

  // hyperspace: stars streak out from the middle as the galaxy whirls
  cosmos: {
    speed: 10,
    draw(r) {
      let h = '<div class="bx-core"></div>';
      for (let i = 0; i < 140; i++) {
        h += el('bx-warp', {
          '--a': deg(r() * 360),
          '--t': `${fx(0.15 + r() * 2.8)}s`,
          '--d': `${fx(between(r, 0.55, 1.05))}s`,
          background: `linear-gradient(90deg, transparent, var(--${i % 5 ? 'text' : i % 2 ? 'accent' : 'accent-2'}))`,
        });
      }
      return h;
    },
  },

  // a glowing school of fish sweeps by, with a smaller one the other way
  'deep-sea': {
    speed: 3,
    draw(r) {
      // a little glowing fish in theme colour c; a school of n of them crossing at height y0
      const fish = (c) =>
        `<svg viewBox="-13 -6 26 12" class="${c === 'accent' ? 'bx-glow-1' : 'bx-glow-2'}"><ellipse rx="7" ry="3.3" style="fill:var(--${c});fill-opacity:.85"/><polygon points="-6,0 -12,-4.5 -12,4.5" style="fill:var(--${c});fill-opacity:.7"/><circle cx="4" cy="-0.8" r=".8" style="fill:var(--bg)"/></svg>`;
      let h = rings([
        ['50%', '45%', 0.1, tint('accent', 70), '2px'],
        ['50%', '45%', 0.8, tint('accent-2', 60), '2px'],
      ]);
      // add a school of `n` fish in the theme colour `c`, crossing at about
      // `y0` % down the screen; `cls` is which way they swim, `size` their
      // smallest and biggest width (vmin)
      const school = (n, cls, y0, c, size) => {
        for (let i = 0; i < n; i++) {
          const dx = between(r, 0, 34);
          const s = between(r, size[0], size[1]);
          h += el(
            cls,
            {
              top: `${fx(y0 + between(r, -9, 9))}%`,
              width: `${fx(s)}vmin`,
              height: `${fx(s / 2)}vmin`,
              '--t': `${fx(0.1 + dx / 30)}s`,
              '--d': `${fx(between(r, 2.6, 3.1))}s`,
            },
            el('bx-wiggle', { '--sd': `${fx(between(r, 0.25, 0.4))}s` }, fish(c))
          );
        }
      };
      school(40, 'bx-swim', between(r, 30, 45), 'accent', [5, 9]);
      school(18, 'bx-swim bx-swim-back', between(r, 62, 74), 'accent-2', [3.8, 6.4]);
      return h;
    },
  },

  // power surge: the traces light up outward from the chip
  circuit: {
    speed: 4,
    draw() {
      const { traces, chip } = layout.board;
      const STEPS = 24;
      const groups = Array.from({ length: STEPS + 1 }, () => '');
      let far = 1;
      const segs = [];
      for (const t of traces) {
        for (let k = 1; k < t.pts.length; k++) {
          const [x0, y0] = t.pts[k - 1];
          const [x1, y1] = t.pts[k];
          const d = Math.hypot((x0 + x1) / 2 - chip.x, (y0 + y1) / 2 - chip.y);
          far = Math.max(far, d);
          segs.push([x0, y0, x1, y1, d]);
        }
      }
      for (const [x0, y0, x1, y1, d] of segs) {
        groups[Math.round((d / far) * STEPS)] += `<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}"/>`;
      }
      let h = el('bx-chipglow', { left: `${chip.x}px`, top: `${chip.y}px` });
      groups.forEach((lines, step) => {
        if (!lines) return;
        h += el(
          'bg-lit',
          { '--t': `${fx(0.2 + (step / STEPS) * 2.2)}s`, '--o': 1, '--dur': '1.3s' },
          `<svg class="bg-full bx-glow-1"><g style="fill:none;stroke:var(--accent);stroke-width:2.6;stroke-linecap:round">${lines}</g></svg>`
        );
      });
      return h;
    },
  },

  // the city lights up window by window, left to right, with searchlights
  'neon-blue': {
    speed: 5,
    into: '.bx-city',
    draw(r, W) {
      // (on a huge screen, only some of the windows, to keep it light)
      const all = layout.city.windows;
      const step = Math.ceil(all.length / 1400);
      const tiles = all.filter((_, i) => i % step === 0).map(([x, y]) => ['bx-window', x, y, x / W]);
      let h = litWave(tiles, { secs: 2.4, o: 0.95, dur: 1.8 });
      for (const [x, c] of [
        [22, 'accent'],
        [74, 'accent-2'],
      ]) {
        h += el('bx-search', {
          left: `${x}%`,
          background: `linear-gradient(to top, ${tint(c, 45)}, transparent)`,
          '--d': `${fx(between(r, 1.6, 2.2))}s`,
        });
      }
      return h;
    },
  },

  // the bass drops: rings boom out of the speaker ring
  'neon-orange': {
    speed: 5,
    draw() {
      const list = [];
      for (let i = 0; i < 7; i++)
        list.push(['50%', '30%', 0.15 + i * 0.4, tint(i % 2 ? 'accent-2' : 'accent', 85), '4px']);
      return '<div class="bx-boom"></div>' + rings(list);
    },
  },

  // the finale: a fan of lasers sweeps from the stage, glitter everywhere
  'neon-yellow': {
    speed: 4,
    draw(r) {
      let h = '';
      const N = 18;
      for (let i = 0; i < N; i++) {
        const c = i % 2 ? 'accent-2' : 'accent';
        h += el('bx-fan', {
          '--a': deg(-170 + (i / (N - 1)) * 160),
          background: `linear-gradient(90deg, #fff, var(--${c}) 8%, ${tint(c, 30)} 50%, transparent)`,
          'box-shadow': `0 0 10px ${tint(c, 70)}`,
        });
      }
      return h + sparkles(r, 34, ['var(--accent)', 'var(--accent-2)', '#fff']);
    },
  },

  // the ring powers up: its surface brightens, lights race along it from the
  // sun's side, the display rings out and the horizon flares
  ringworld: {
    speed: 3,
    draw(rand, W, H) {
      const { cx, cy, rx, ry, rot } = layout.ring;
      // the whole w x h box with the planet's disc as a hole (clip-rule evenodd): the sky only
      const sky = (w, h) => {
        const { x, y, r } = layout.planet;
        return `M0 0H${fx(w)}V${fx(h)}H0ZM${fx(x - r)} ${fx(y)}a${fx(r)} ${fx(r)} 0 1 0 ${fx(2 * r)} 0a${fx(r)} ${fx(r)} 0 1 0 ${fx(-2 * r)} 0Z`;
      };
      const c = Math.cos((rot * Math.PI) / 180);
      const sn = Math.sin((rot * Math.PI) / 180);
      const M = Math.min(W, H);
      const tiles = [];
      const N = 110;
      for (let i = 0; i <= N; i++) {
        // along the upper half, from the sun's side (right) over to the left,
        // down the middle of the ribbon (about half its width in from the rim)
        const a = (i / N) * Math.PI;
        const w = M * (0.042 + 0.11 * Math.pow(1 - Math.sin(a), 1.3)) * 0.5;
        let nx = Math.cos(a) / rx;
        let ny = -Math.sin(a) / ry;
        const nl = Math.hypot(nx, ny);
        const x0 = rx * Math.cos(a) - (nx / nl) * w;
        const y0 = -ry * Math.sin(a) - (ny / nl) * w;
        const x = cx + x0 * c - y0 * sn;
        const y = cy + x0 * sn + y0 * c;
        if (x < -20 || x > W + 20 || y < -20 || y > layout.horizon) continue;
        tiles.push([i % 4 ? 'bx-ringdot' : 'bx-ringdot bx-ringdot-hot', x, y, i / N]);
      }
      return (
        // (the ring's legs go behind the planet, so the glow stops at the sky)
        `<svg class="bg-full bx-ringpower"><defs><clipPath id="bx-sky"><path d="${sky(W, H)}" style="clip-rule:evenodd"/></clipPath></defs>` +
        `<path d="${layout.ribbon}" clip-path="url(#bx-sky)"/></svg>` +
        el('bx-flare', { top: `${fx(layout.horizon)}px` }) +
        rings([
          [`${fx(layout.sun.x)}px`, `${fx(layout.sun.y)}px`, 0.1, tint('accent-2', 80), '3px'],
          ['50%', '45%', 0.5, tint('accent', 70), '2px'],
          ['50%', '45%', 0.9, tint('accent', 50), '1.5px'],
        ]) +
        litWave(tiles, { secs: 1.8, o: 1, dur: 1.5 })
      );
    },
  },

  // the glass sings: the windows light up one by one, the rose blazes and
  // shards of coloured glass burst out of it
  temple: {
    speed: 2,
    draw(rand) {
      let h = '';
      // the windows light up one after another, left to right
      const order = [0, 3, 1, 2]; // where each window stands, counting from the left
      lancets().forEach((w, k) => {
        h += el(
          `bx-lancet bx-lancet-lit${w.inner ? ' bx-lancet-inner' : ''}`,
          { ...w.box, '--t': `${fx(0.1 + order[k] * 0.3)}s` },
          lancetSvg(layout.panes?.[k] || seededPanes(rand))
        );
      });
      h += el('bx-rose bx-rose-flash', {}, `<svg viewBox="-100 -100 200 200">${roseWindow()}</svg>`);
      h += rings([
        ['50%', '22%', 0.9, tint('accent-2', 70), '2px'],
        ['50%', '22%', 1.25, tint('accent', 70), '2px'],
      ]);
      const colors = ['cyan', 'pink', 'violet', 'rose', 'ice'];
      for (let i = 0; i < 60; i++) {
        const s = between(rand, 4, 8);
        h += el(
          'bx-shard',
          {
            width: `${fx(s)}vmin`,
            height: `${fx(s * 1.3)}vmin`,
            '--a': deg(rand() * 360),
            '--spin': deg(between(rand, -540, 540)),
            '--far': `${fx(between(rand, 45, 90))}vmax`,
            '--t': `${fx(0.9 + rand() * 1.2)}s`,
            '--d': `${fx(between(rand, 1.6, 2.4))}s`,
          },
          glassShard(rand, colors[i % colors.length])
        );
      }
      return h;
    },
  },
  // a puff of feathers bursts out and floats down, with a flash of gold
  plumage: {
    speed: 2,
    draw(rand) {
      const pics = layout.featherPics || featherPictures();
      let h = rings([
        ['50%', '45%', 0.1, tint('accent', 80), '3px'],
        ['50%', '45%', 0.4, tint('accent-2', 70), '2px'],
      ]);
      h += el('bx-goldsweep', {});
      for (let i = 0; i < 40; i++) {
        const a = rand() * Math.PI * 2;
        const far = between(rand, 20, 55);
        const size = between(rand, 13, 22);
        const r0 = between(rand, -180, 180);
        h += el(
          'bx-puff',
          {
            width: `${fx(size * 0.4)}vmin`,
            height: `${fx(size)}vmin`,
            margin: `${fx(-size / 2)}vmin 0 0 ${fx(-size * 0.2)}vmin`,
            '--x': `${fx(Math.cos(a) * far)}vmin`,
            '--y': `${fx(Math.sin(a) * far)}vmin`,
            '--r0': deg(r0),
            '--r1': deg(r0 + between(rand, -160, 160)),
            '--fall': `${fx(between(rand, 25, 45))}vh`,
            '--t': `${fx(rand() * 0.35)}s`,
            '--d': `${fx(between(rand, 2.6, 3.6))}s`,
          },
          `<img src="${pics[i % 3]}" alt="">`
        );
      }
      return h;
    },
  },
  // a breeze sweeps the meadow: petals blow across and flowers pop open
  meadow: {
    speed: 3,
    draw(r) {
      let h = '';
      for (let i = 0; i < 46; i++) {
        const s = between(r, 2.2, 4.6);
        const t0 = r() * 360;
        h += el(
          'bx-gust',
          {
            top: `${fx(between(r, -5, 95))}%`,
            width: `${fx(s)}vmin`,
            height: `${fx(s)}vmin`,
            '--dy': `${fx(between(r, -30, 12))}vh`,
            '--t': `${fx(r() * 1.9)}s`,
            '--d': `${fx(between(r, 1.4, 2.4))}s`,
          },
          el(
            'bx-tumble',
            {
              '--sx': '1.5vmin',
              '--r0': deg(t0),
              '--r1': deg(t0 + 320),
              '--sd': `${fx(between(r, 0.35, 0.7))}s`,
              '--sdelay': '0s',
            },
            `<svg viewBox="-10 -10 20 20"><path d="${PETAL}" style="fill:${MEADOW_PETALS[i % 4]}"/></svg>`
          )
        );
      }
      for (let i = 0; i < 12; i++) {
        const s = between(r, 7, 14);
        h += el(
          'bx-bloom',
          {
            left: `calc(${fx(between(r, 4, 92))}% - ${fx(s / 2)}vmin)`,
            top: `calc(${fx(between(r, 52, 92))}% - ${fx(s / 2)}vmin)`,
            width: `${fx(s)}vmin`,
            height: `${fx(s)}vmin`,
            '--t': `${fx(0.2 + r() * 1.8)}s`,
          },
          meadowFlower(MEADOW_PETALS[i % 4] === '#ffe066' ? '#ffffff' : MEADOW_PETALS[i % 4])
        );
      }
      return h;
    },
  },

  // the swamp bubbles over: bubbles stream up everywhere and fireflies swarm
  swamp: {
    speed: 2,
    draw(r) {
      let h = '';
      for (let i = 0; i < 50; i++) {
        const s = between(r, 1.5, 5);
        h += el('bx-bubup', {
          left: `${fx(r() * 98)}%`,
          top: `${fx(between(r, 60, 100))}%`,
          width: `${fx(s)}vmin`,
          height: `${fx(s)}vmin`,
          '--sx': `${fx(between(r, -4, 4))}vmin`,
          '--t': `${fx(r() * 1.6)}s`,
          '--d': `${fx(between(r, 1.8, 2.8))}s`,
        });
      }
      return h + sparkles(r, 30, ['#e6ff8a', '#d4ff5a', '#fff8b0']);
    },
  },

  // a neon cat's head buzzes on over the street, sparks fly from it, and a
  // trail of paw prints runs across the screen
  alleycat: {
    speed: 3,
    draw(r, W, H) {
      const M = Math.min(W, H);
      const q = Math.max(3, Math.round(M / 70)); // the sign's pixel
      const sw = 25 * q;
      const sh = 16 * q;
      const sx = (W - sw) / 2;
      const sy = H * 0.24 - sh / 2;
      const neon = pixels(NEON_CAT, { X: '#ff4f9a', P: '#ff4f9a', Y: '#3fe0d0', W: '#ffd84a' }, q);
      let h = el('bx-neonflash', {});
      h += el('bx-catsign-glow', {
        left: `${fx(sx - sw * 0.3)}px`,
        top: `${fx(sy - sh * 0.4)}px`,
        width: `${fx(sw * 1.6)}px`,
        height: `${fx(sh * 1.8)}px`,
      });
      h += el(
        'bx-catsign',
        { left: `${fx(sx)}px`, top: `${fx(sy)}px`, width: `${sw}px`, height: `${sh}px` },
        `<svg width="100%" height="100%" style="shape-rendering:crispEdges">${neon}</svg>`
      );
      // sparks: little square pixels flying out once it catches
      for (let i = 0; i < 26; i++) {
        const a = r() * Math.PI * 2;
        const far = between(r, M * 0.12, M * 0.4);
        h += el('bx-spark', {
          left: `${fx(W / 2 + Math.cos(a) * sw * 0.3)}px`,
          top: `${fx(sy + sh / 2 + Math.sin(a) * sh * 0.3)}px`,
          width: `${q}px`,
          height: `${q}px`,
          background: ['#ff4f9a', '#3fe0d0', '#ffd84a', '#fff'][i % 4],
          '--x': `${fx(Math.cos(a) * far)}px`,
          '--y': `${fx(Math.sin(a) * far * 0.7)}px`,
          '--t': `${fx(0.55 + r() * 0.5)}s`,
        });
      }
      // paw prints: a cat trotting across, left paw, right paw
      const pp = Math.max(3, Math.round(M / 110));
      const y0 = H * between(r, 0.62, 0.8);
      const steps = 14;
      for (let i = 0; i < steps; i++) {
        const t = i / (steps - 1);
        const x = W * (-0.04 + t * 1.08);
        const y = y0 - Math.sin(t * Math.PI) * H * 0.12 + (i % 2 ? pp * 3 : -pp * 3);
        h += el(
          'bx-paw',
          {
            left: `${fx(x)}px`,
            top: `${fx(y)}px`,
            width: `${5 * pp}px`,
            height: `${5 * pp}px`,
            '--t': `${fx(0.3 + t * 1.6)}s`,
          },
          `<svg width="100%" height="100%" style="shape-rendering:crispEdges;transform:rotate(90deg)">${pixels(PAW, { X: '#ff8fc0' }, pp)}</svg>`
        );
      }
      return h;
    },
  },
};

/** Sparkles popping all over (for win effects). */
function sparkles(r, n, colors) {
  let h = '';
  for (let i = 0; i < n; i++) {
    const s = between(r, 2, 5);
    h += el(
      'bx-sparkle',
      {
        left: `${fx(r() * 96)}%`,
        top: `${fx(r() * 96)}%`,
        width: `${fx(s)}vmin`,
        height: `${fx(s)}vmin`,
        '--t': `${fx(0.2 + r() * 2.8)}s`,
      },
      `<svg viewBox="-10 -10 20 20"><path d="${SPARKLE}" style="fill:${colors[i % colors.length]}"/></svg>`
    );
  }
  return h;
}
