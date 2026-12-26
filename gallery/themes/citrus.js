/*! Citrus, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// Inside a glass of something cold and fizzy: slices of orange, lemon, lime,
// grapefruit and blood orange turning slowly, mint leaves, and bubbles
// streaming up to the surface. It's all SVG and CSS.
//
// To use it in a project of your own, copy this file and citrus.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="citrus.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, slice } from './citrus.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = slice(160, 'lime'); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, slice, halfSlice, mintLeaf, bubbles, bubble,
// surface, glint.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(74), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="citrus citrus-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Citrus: inside a glass of something cold and fizzy: slices of orange,
 * lemon, lime, grapefruit and blood orange turning slowly, mint leaves,
 * bubbles streaming up to the surface.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W / M > 1.3;
  // light falling through the drink: soft bright patches
  let art =
    '<defs><radialGradient id="citrus-lit"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>';
  for (let i = 0; i < 6; i++) {
    const rx = M * between(r, 0.25, 0.5);
    art += `<ellipse cx="${fx(r() * W)}" cy="${fx(r() * H)}" rx="${fx(rx)}" ry="${fx(rx * between(r, 0.45, 0.8))}" transform="rotate(${fx(between(r, -30, 30))} ${fx(W / 2)} ${fx(H / 2)})" style="fill:url(#citrus-lit);fill-opacity:${fx(between(r, 0.45, 0.8))}"/>`;
  }
  let h =
    el('citrus-glow', { background: 'linear-gradient(#fffdf0, #fff4c4 42%, #f6f3b4 78%, #eef2ac)' }) +
    screen(art);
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
    [wide ? 0.5 : 0.58, 0.035, 0.26, 'lemon', 'half'],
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
  slices.forEach(([x, y, size, kind, form], i) => {
    const s = M * size;
    layout.citrus.push({ x: x * W, y: y * H, s, kind });
    const svg = citrusSlice(r, kind);
    // (one piece that drifts and turns at once: .citrus-drift in citrus.css)
    h += el(
      `citrus-shape citrus-drift citrus-spin${i % 2 ? ' citrus-rev' : ''}`,
      {
        left: `${fx(x * W - s / 2)}px`,
        top: `${fx(y * H - s / 2)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        '--dx': `${fx(between(r, -3, 3))}cqmin`,
        '--dy': `${fx(between(r, -4.5, 4.5))}cqmin`,
        '--d': `${fx(between(r, 13, 22))}s`,
        '--delay': `${fx(-r() * 20)}s`,
        '--sd': `${fx(between(r, 70, 150))}s`,
        '--sdelay': `${fx(-r() * 150)}s`,
      },
      // (a half slice is the top half of a whole one)
      form === 'half' ? `<div class="citrus-half">${svg}</div>` : svg
    );
  });
  // mint leaves drifting among them
  const leaves = wide ? 8 : 6;
  for (let i = 0; i < leaves; i++) {
    const s = between(r, 7, 11);
    const t0 = r() * 360;
    h += el(
      'citrus-shape citrus-drift citrus-rock',
      {
        left: `${fx(between(r, 4, 90))}%`,
        top: `${fx(between(r, 8, 90))}%`,
        width: `${fx(s / 2)}cqmin`,
        height: `${fx(s)}cqmin`,
        '--dx': `${fx(between(r, -6, 6))}cqmin`,
        '--dy': `${fx(between(r, -8, 4))}cqmin`,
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
  h += bubbleGroups(bubbles, 3, 'citrus-bubble', (b) => ({
    '--d': `${fx(b.d)}s`,
    '--delay': `${fx(b.delay)}s`,
  }));
  // glints where the light catches
  for (let i = 0; i < 9; i++) {
    const s = between(r, 2.4, 4.6);
    h += el(
      'citrus-shape citrus-twinkle',
      {
        left: `${fx(between(r, 4, 94))}%`,
        top: `${fx(between(r, 6, 94))}%`,
        width: `${fx(s)}cqmin`,
        height: `${fx(s)}cqmin`,
        '--d': `${fx(between(r, 2.6, 5))}s`,
        '--delay': `${fx(-r() * 5)}s`,
      },
      FIZZ_GLINT
    );
  }
  h += drinkSurface(r, W, M * 0.075);
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The slices burst
 * with juice and the drink fizzes over.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.citrus-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 4);
  const layer = document.createElement('div');
  layer.className = 'citrus-win';
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
  layer.innerHTML = own(
    drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight),
    scene.dataset.n
  );
  scene.append(layer);
  onTheBeat(layer.getAnimations({ subtree: true }));
  setTimeout(() => {
    layer.remove();
    delete scene.dataset.win;
  }, WIN_MS + 100);
  return true;
}

const WIN_MS = 4000;

/** Does the device, or the page, ask for less motion? */
const still = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches || !!document.querySelector('.reduce-motion');

/** Speed the scene's own animations up to `peak` times as fast, and back to normal, in small steps over the win. */
function hurry(animations, peak) {
  const ease = (x) => x * x * (3 - 2 * x); // (gentle at both ends)
  /** At `t` of the way through, go at this much of the peak (0 to 1). */
  const at = (t, much) =>
    setTimeout(() => {
      for (const a of animations) a.updatePlaybackRate(1 + (peak - 1) * ease(much));
    }, t * WIN_MS);
  for (let i = 1; i <= 6; i++) {
    at(i / 24, i / 6); // up, over the first quarter
    at(0.7 + i / 20, 1 - i / 6); // down again, over the last 30%
  }
}

/**
 * Move when each piece of the win starts and ends to the nearest beat (an
 * eighth and a quarter of a second): pieces that start and stop at the same
 * moments are much less work for a phone.
 */
function onTheBeat(animations) {
  for (const { effect } of animations) {
    const { delay, duration, iterations } = effect.getComputedTiming();
    if (!Number.isFinite(duration * iterations)) continue; // (one that never ends)
    const start = Math.round(delay / 125) * 125;
    const end = Math.max(start + 250, Math.round((delay + duration * iterations) / 250) * 250);
    effect.updateTiming({ delay: start, duration: (end - start) / iterations });
  }
}

/**
 * Win: the drink fizzes over: bubbles rush up, the biggest slices squirt juice,
 * light sparkles everywhere (and everything turns and rises faster).
 */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  let h = '';
  // 90 bubbles in 18 rushes of five
  const fizz = [];
  for (let i = 0; i < 90; i++) {
    fizz.push({
      s: between(r, 1.4, 5.6),
      x: between(r, 0, 97),
      d: between(r, 1, 1.9),
      t: r() * 2.5,
      rs: r(),
      sx: between(r, 0.5, 1.8),
      sd: between(r, 0.3, 0.6),
      sdelay: 0,
    });
  }
  h += bubbleGroups(fizz, 5, 'citrus-bubble citrus-fizz', (b) => ({
    '--d': `${fx(b.d)}s`,
    '--t': `${fx(b.t)}s`,
  }));
  // the three biggest slices squirt, one after another: a ring of spray, then drops flying
  const big = [...(layout.citrus || [])].sort((a, b) => b.s - a.s).slice(0, 3);
  big.forEach((sl, bi) => {
    const c = CITRUS[sl.kind];
    const t0 = 0.2 + bi * 0.55;
    const R = sl.s * 0.85;
    h += el('citrus-flash', {
      left: `${fx(sl.x - R)}px`,
      top: `${fx(sl.y - R)}px`,
      width: `${fx(R * 2)}px`,
      height: `${fx(R * 2)}px`,
      background: `radial-gradient(circle, transparent 42%, ${c.sac} 52%, ${c.flesh} 58%, transparent 68%)`,
      '--t': `${fx(t0)}s`,
    });
    for (let i = 0; i < 24; i++) {
      const a = r() * Math.PI * 2;
      const far = sl.s * between(r, 0.5, 1.25);
      const s = M * between(r, 0.02, 0.05);
      h += el('citrus-burst', {
        left: `${fx(sl.x + Math.cos(a) * sl.s * 0.34 - s / 2)}px`,
        top: `${fx(sl.y + Math.sin(a) * sl.s * 0.34 - s / 2)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        'border-radius': '50%',
        background: `radial-gradient(circle at 34% 30%, #fff 0 14%, ${c.sac} 30%, ${c.flesh} 62%, ${c.line})`,
        '--dx': `${fx(Math.cos(a) * far)}px`,
        // (flung out, then falling)
        '--dy': `${fx(Math.sin(a) * far + M * 0.12)}px`,
        '--d': `${fx(between(r, 1, 1.6))}s`,
        '--t': `${fx(t0 + r() * 0.3)}s`,
      });
    }
  });
  // glints all over, like sun on a shaken glass
  for (let i = 0; i < 22; i++) {
    const s = M * between(r, 0.05, 0.11);
    h += el(
      'citrus-flash',
      {
        left: `${fx(r() * W - s / 2)}px`,
        top: `${fx(r() * H - s / 2)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        '--t': `${fx(0.2 + r() * 2.6)}s`,
      },
      FIZZ_GLINT
    );
  }
  return h;
}

// ---------------- one thing at a time ----------------

/** A slice of fruit, `size` px across, turning slowly. kind: 'orange', 'lemon', 'lime', 'grapefruit' or 'blood' (a blood orange). Another `seed` cuts another one. */
export const slice = (size, kind = 'orange', seed = 74) =>
  box(
    size,
    size,
    el(
      'citrus-turn',
      { left: '0', top: '0', width: `${fx(size)}px`, height: `${fx(size)}px` },
      citrusSlice(seeded(seed), kind)
    )
  );

/** Half a slice, `size` px across, rocking. The same kinds as slice(). */
export const halfSlice = (size, kind = 'lemon', seed = 5) =>
  box(
    size,
    size,
    el(
      'citrus-sway',
      { left: '0', top: `${fx(size * 0.22)}px`, width: `${fx(size)}px`, height: `${fx(size)}px` },
      `<div class="citrus-half">${citrusSlice(seeded(seed), kind)}</div>`
    )
  );

/** A mint leaf, `size` px long, on its slant. */
export const mintLeaf = (size) =>
  box(
    size,
    size,
    el(
      'citrus-sway',
      {
        left: `${fx(size * 0.25)}px`,
        top: '0',
        width: `${fx(size * 0.5)}px`,
        height: `${fx(size)}px`,
        '--lean': '34deg',
      },
      MINT
    )
  );

/** Bubbles streaming up, wobbling as they go, in a box of `w` x `h` px. */
export function bubbles(w, h) {
  const r = seeded(9);
  const list = [];
  for (let i = Math.round(20 + (10 * Math.max(w, h)) / Math.min(w, h)); i > 0; i--) {
    const s = between(r, 3, 9);
    const d = between(r, 5, 10) * (1 - s * 0.04); // (big bubbles rise faster)
    list.push({
      s,
      x: ((i * 0.618034) % 1) * 92 + 3,
      d,
      delay: -r() * d,
      rs: r(),
      sx: between(r, 1.5, 4),
      sd: between(r, 1.1, 2.3),
      sdelay: -r() * 2,
    });
  }
  return box(
    w,
    h,
    bubbleGroups(list, 2, 'citrus-bubble', (b) => ({ '--d': `${fx(b.d)}s`, '--delay': `${fx(b.delay)}s` })),
    'citrus-cut'
  );
}

/** One big bubble, `size` px across, wobbling. */
export const bubble = (size) =>
  box(
    size,
    size,
    el('citrus-blob', {
      left: `${fx(size * 0.12)}px`,
      top: `${fx(size * 0.12)}px`,
      width: `${fx(size * 0.76)}px`,
      height: `${fx(size * 0.76)}px`,
    })
  );

/** The rocking surface of the drink, with bubbles gathered under it, filling a box of `w` x `h` px. */
export function surface(w, h) {
  const sh = Math.min(h * 0.4, w * 0.3);
  const top = h * 0.4 - sh * 0.6;
  return box(
    w,
    h,
    el('citrus-air', { inset: '0' }) +
      `<div class="citrus-drink" style="left:0;right:0;top:${fx(top)}px;bottom:0">${drinkSurface(seeded(3), w, sh)}</div>`,
    'citrus-cut'
  );
}

/** A glint of light, `size` px across, twinkling. */
export const glint = (size) =>
  box(
    size,
    size,
    el(
      'citrus-shine',
      {
        left: `${fx(size * 0.05)}px`,
        top: `${fx(size * 0.05)}px`,
        width: `${fx(size * 0.9)}px`,
        height: `${fx(size * 0.9)}px`,
      },
      FIZZ_GLINT
    )
  );

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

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
    'citrus-surface',
    { height: `${fx(sh)}px`, '--d': '26s' },
    `<svg viewBox="0 0 ${fx(W * 2)} ${fx(sh)}" preserveAspectRatio="none">` +
      `<path d="M0 0V${fx(y0)}${line}V0Z" style="fill:#fffef6"/>` +
      `<path d="M0 ${fx(y0)}${line}" style="fill:none;stroke:#f0d66c;stroke-opacity:.75;stroke-width:${fx(Math.max(1, sh * 0.053))}"/>` +
      `${foam}</svg>`
  );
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
        return `<i style="left:${fx(dx - b.s / 2)}cqmin;top:${fx(dy - b.s / 2)}cqmin;width:${fx(b.s)}cqmin;height:${fx(b.s)}cqmin"></i>`;
      })
      .join('');
    h += el(
      cls,
      {
        left: `${fx(lead.x)}%`,
        '--rs': fx(lead.rs),
        '--sx': `${fx(lead.sx)}cqmin`,
        '--sd': `${fx(lead.sd)}s`,
        '--sdelay': `${fx(lead.sdelay)}s`,
        ...vars(lead),
      },
      dots
    );
  }
  return h;
}

// ---------------- small helpers ----------------

let drawings = 0;
/** Give what's in a drawing (its gradients and clip paths) ids that no other drawing on the page has: they end in its number. */
function own(html, n = ++drawings) {
  return html.replace(/( id="|url\(#|href="#)([\w-]+)/g, `$1$2-${n}`);
}

/** Random numbers (0 to 1) from a seed: the same seed always gives the same ones. */
function seeded(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** A number cut to 2 decimals, to keep the HTML short. */
function fx(n) {
  return Math.round(n * 100) / 100;
}
/** An absolutely positioned element with CSS variables for its animation. */
function el(cls, vars, inner = '') {
  const style = Object.entries(vars)
    .map(([k, v]) => `${k}:${v}`)
    .join(';');
  return `<div class="${cls}" style="${style}">${inner}</div>`;
}
/** A random number from a to b. */
const between = (r, a, b) => a + r() * (b - a);
/** An angle for CSS: 12.345 -> "12.35deg". */
const deg = (d) => `${fx(d)}deg`;
/** An SVG as big as the scene, drawn in its pixels. */
const screen = (inner, cls = 'citrus-full') =>
  `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="citrus ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#fff7d2, #fbf0ae 55%, #eaeea0)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'orange', name: { en: 'Orange slice', es: 'Rodaja de naranja' }, draw: (s) => slice(s, 'orange') },
  { id: 'lime', name: { en: 'Lime slice', es: 'Rodaja de lima' }, draw: (s) => slice(s, 'lime') },
  {
    id: 'surface',
    name: { en: 'Top of the drink', es: 'Superficie de la bebida' },
    fills: true,
    wide: true,
    draw: (w, h) => surface(w, h),
  },
  { id: 'lemon', name: { en: 'Lemon slice', es: 'Rodaja de limón' }, draw: (s) => slice(s, 'lemon') },
  { id: 'mint', name: { en: 'Mint leaf', es: 'Hoja de menta' }, draw: (s) => mintLeaf(s) },
  {
    id: 'grapefruit',
    name: { en: 'Grapefruit slice', es: 'Rodaja de pomelo' },
    draw: (s) => slice(s, 'grapefruit'),
  },
  { id: 'bubbles', name: { en: 'Bubbles', es: 'Burbujas' }, fills: true, draw: (w, h) => bubbles(w, h) },
  {
    id: 'blood-orange',
    name: { en: 'Blood orange slice', es: 'Rodaja de naranja sanguina' },
    draw: (s) => slice(s, 'blood'),
  },
  { id: 'half', name: { en: 'Half slice', es: 'Media rodaja' }, draw: (s) => halfSlice(s) },
  { id: 'bubble', name: { en: 'Bubble', es: 'Burbuja' }, draw: (s) => bubble(s) },
  { id: 'glint', name: { en: 'Glint', es: 'Destello' }, draw: (s) => glint(s) },
];
