/*! Porcelain, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// Blue and white china: a scalloped rim, a plate, vines with peonies climbing
// the sides, a wall of painted tiles, and swallows crossing. It's all SVG,
// moved by CSS.
//
// To use it in a project of your own, copy this file and porcelain.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="porcelain.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, swallow } from './porcelain.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = swallow(160); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, plate, peonyFlower, leaf, climbingVine, tile,
// wallOfTiles, rim, swallow, greatFlower.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(46), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="porcelain porcelain-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px">${drawing}</div>`,
    n
  );
}

/**
 * Porcelain: a blue-and-white plate: a scalloped rim, a faint centre medallion,
 * vines, a band of tiles, a glint and swallows.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  // how many tiles go across the bottom, and how far down they start (a row and a bit)
  const n = Math.max(3, Math.round(W / (M * 0.24)));
  const top = H - (W / n) * 1.25;
  // the plate fits between the rim and the tiles
  const under = M * 0.111;
  const R = Math.min(W * 0.46, H * 0.36, (top - under) * 0.48);
  const art =
    scallopedRim(W, M) +
    // the plate, faint: it sits behind the crossword
    `<g style="opacity:.6">${plateMiddle(W / 2, Math.min(H * 0.42, (under + top) / 2), R, 0.55)}</g>` +
    // vines climbing both sides
    vine(r, M * 0.1, H, M, 1) +
    vine(r, W - M * 0.1, H, M, -1) +
    tileWall(W, H, top, n) +
    `<path d="M0 ${fx(top - 4)}H${fx(W)}" style="${BRUSH};stroke-width:2"/>`;
  let h =
    el('porcelain-glow', {
      background: 'radial-gradient(ellipse at 50% 40%, #fdfeff, #eef2f8 60%, #e2e8f2)',
    }) + screen(art);
  // a glint of light gliding across the glaze now and then
  h += el('porcelain-glint', { '--d': '22s' });
  // swallows
  for (let i = 0; i < 3; i++) {
    const s = M * between(r, 0.11, 0.15);
    const ltr = i !== 1;
    const y0 = H * between(r, 0.12, 0.55);
    const y1 = y0 + H * between(r, -0.18, 0.12);
    h += el(
      'porcelain-swallow',
      {
        left: '0',
        top: '0',
        width: `${fx(s)}px`,
        height: `${fx(s * 0.6)}px`,
        '--x0': ltr ? `${fx(-s * 1.4)}px` : `${fx(W + s * 0.4)}px`,
        '--x1': ltr ? `${fx(W + s * 0.4)}px` : `${fx(-s * 1.4)}px`,
        '--xm': `${fx(W * between(r, 0.35, 0.65))}px`,
        '--y0': `${fx(y0)}px`,
        '--ym': `${fx(Math.min(y0, y1) - H * between(r, 0.04, 0.1))}px`,
        '--y1': `${fx(y1)}px`,
        '--flip': ltr ? '1' : '-1',
        '--d': `${fx(between(r, 16, 24))}s`,
        '--delay': `${fx(-r() * 8 - i * 7)}s`,
        '--fd': `${fx(between(r, 0.3, 0.42))}s`,
      },
      SWALLOW_BODY + `<div class="porcelain-wings">${SWALLOW_WINGS}</div>`
    );
  }
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. A great blue
 * flower unfurls petal by petal, blossoms open round the edges, and swallows
 * burst out.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.porcelain-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 3);
  const layer = document.createElement('div');
  layer.className = 'porcelain-win';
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

/** Win: a great blue flower unfurls petal by petal, blossoms open round the edges and swallows burst out. */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  const cx = W / 2;
  const cy = H * 0.46;
  const big = Math.max(W, H) * 0.42;
  let h = '';
  for (const [ring, [n, len, fill]] of GREAT_RINGS.entries()) {
    for (let k = 0; k < n; k++) {
      const a = (k / n) * 360 + (ring % 2 ? 180 / n : 0);
      const L = big * len;
      h += el(
        'porcelain-petal',
        {
          left: `${fx(cx - L * 0.22)}px`,
          top: `${fx(cy - L)}px`,
          width: `${fx(L * 0.44)}px`,
          height: `${fx(L)}px`,
          '--a': `${fx(a)}deg`,
          '--t': `${fx(0.05 + ring * 0.3 + k * 0.03)}s`,
        },
        `<svg viewBox="0 0 44 100" preserveAspectRatio="none">${greatPetal(fill)}</svg>`
      );
    }
  }
  h += el(
    'porcelain-bud',
    {
      left: `${fx(cx - M * 0.07)}px`,
      top: `${fx(cy - M * 0.07)}px`,
      width: `${fx(M * 0.14)}px`,
      height: `${fx(M * 0.14)}px`,
      '--t': '0.9s',
    },
    `<svg viewBox="-50 -50 100 100">${peony(0, 0, 44)}</svg>`
  );
  // blossoms opening all round the edges
  const inset = M * 0.12;
  const [across, down] = [W - inset * 2, H - inset * 2];
  const begin = r();
  for (let i = 0; i < 8; i++) {
    // so far along the four sides, one after another from the top left
    let far = ((i + begin + between(r, -0.2, 0.2) + 8) % 8) * ((across + down) / 4);
    const s = { x: inset, y: inset };
    if (far < across) s.x += far;
    else if ((far -= across) < down) Object.assign(s, { x: W - inset, y: inset + far });
    else if ((far -= down) < across) Object.assign(s, { x: W - inset - far, y: H - inset });
    else s.y = H - inset - (far - across);
    const size = M * between(r, 0.12, 0.17);
    h += el(
      'porcelain-bud',
      {
        left: `${fx(s.x - size / 2)}px`,
        top: `${fx(s.y - size / 2)}px`,
        width: `${fx(size)}px`,
        height: `${fx(size)}px`,
        '--t': `${fx(0.4 + i * 0.15)}s`,
      },
      `<svg viewBox="-50 -50 100 100">${peony(0, 0, 44)}</svg>`
    );
  }
  // swallows bursting out from the middle
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + r() * 0.4;
    const s = M * between(r, 0.1, 0.14);
    const ltr = Math.cos(a) >= 0;
    h += el(
      'porcelain-burst',
      {
        left: `${fx(cx - s / 2)}px`,
        top: `${fx(cy - s * 0.3)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s * 0.6)}px`,
        '--x': `${fx(Math.cos(a) * Math.max(W, H) * 0.75)}px`,
        '--y': `${fx(Math.sin(a) * Math.max(W, H) * 0.75)}px`,
        '--flip': ltr ? '1' : '-1',
        '--t': `${fx(0.8 + r() * 0.5)}s`,
        '--fd': '0.22s',
      },
      SWALLOW_BODY + `<div class="porcelain-wings">${SWALLOW_WINGS}</div>`
    );
  }
  return h;
}

// ---------------- one thing at a time ----------------

/** The plate, `size` px across. */
export const plate = (size) =>
  box(
    size,
    size,
    screen(
      `<circle cx="${fx(size / 2)}" cy="${fx(size / 2)}" r="${fx(size * 0.485)}" style="fill:#fcfdff;stroke:${COBALT.mid};stroke-width:${fx(size * 0.014)}"/>` +
        plateMiddle(size / 2, size / 2, size * 0.445, 1)
    )
  );

/** A peony, `size` px across. */
export const peonyFlower = (size) => box(size, size, screen(peony(size / 2, size / 2, size * 0.46)));

/** A leaf, `size` px long, on its slant. */
export const leaf = (size) =>
  box(size, size, screen(porcelainLeaf(size * 0.14, size * 0.82, -0.72, size * 0.95)));

/** A vine with leaves, tendrils and peonies, climbing through a box of `w` x `h` px. Another `seed` turns its leaves another way. */
export function climbingVine(w, h, seed = 46) {
  const M = Math.min(w, h) * 2.2;
  return box(w, h, screen(vine(seeded(seed), w / 2, Math.max(M * 2.14, h), M, 1)), 'porcelain-cut');
}

/** One painted tile, `size` px across. motif: 0 is a tulip, 1 a bird, 2 a boat, 3 a flower. */
export function tile(size, motif = 0) {
  const s = size * 0.94;
  const m = size * 0.03;
  const corners = [0, 1, 2, 3].map((i) => TILE_CORNER((i % 2) * s, (i >> 1) * s, s / 90)).join('');
  const inside =
    `<rect width="${fx(s)}" height="${fx(s)}" style="fill:#fafbfe;stroke:#aebbd3;stroke-width:2"/>` +
    put(TILE_MOTIFS[motif % TILE_MOTIFS.length], s * 0.18, s * 0.18, (s * 0.64) / 100) +
    corners;
  return box(
    size,
    size,
    `<div class="porcelain-tile" style="left:${fx(m)}px;top:${fx(m)}px;width:${fx(s)}px;height:${fx(s)}px">${screen(inside)}</div>`
  );
}

/** A wall of painted tiles, filling a box of `w` x `h` px. */
export function wallOfTiles(w, h) {
  const across = Math.max(80, Math.min(w, h) * 0.5); // (about how big a tile is)
  return box(w, h, screen(tileWall(w, h, 0, Math.max(3, Math.round(w / across)))), 'porcelain-cut');
}

/** The scalloped rim, across a box of `w` x `h` px. */
export function rim(w, h) {
  const M = Math.min(h * 5, w * 2.6);
  const top = (h - M * 0.111) / 2; // (it's M * 0.111 high)
  const band = `<rect width="${fx(w)}" height="${fx(top + 1)}" style="fill:${COBALT.mid}"/>`;
  return box(w, h, screen(band + put(scallopedRim(w, M), 0, top, 1)), 'porcelain-cut');
}

/** A swallow, `size` px long, beating its wings where it is. */
export const swallow = (size) =>
  box(
    size,
    size,
    el(
      'porcelain-hover',
      { top: `${fx(size * 0.2)}px`, width: `${fx(size)}px`, height: `${fx(size * 0.6)}px`, '--fd': '.36s' },
      `${SWALLOW_BODY}<div class="porcelain-wings">${SWALLOW_WINGS}</div>`
    )
  );

/** The great flower of the win, `size` px across, turning slowly. */
export function greatFlower(size) {
  let petals = '';
  for (const [ring, [n, len, fill]] of GREAT_RINGS.entries())
    for (let k = 0; k < n; k++) {
      const turn = (k / n) * 360 + (ring % 2 ? 180 / n : 0);
      petals += `<g transform="rotate(${fx(turn)}) scale(${fx((len * 48) / 100)}) translate(-22 -100)">${greatPetal(fill)}</g>`;
    }
  return box(
    size,
    size,
    el(
      'porcelain-turn',
      { width: `${fx(size)}px`, height: `${fx(size)}px` },
      `<svg viewBox="-50 -50 100 100">${petals}${put(peony(0, 0, 44), 0, 0, 0.2)}</svg>`
    )
  );
}

// ---------------- how they're drawn ----------------

const COBALT = { deep: '#1b3a8a', mid: '#2f5bb5', light: '#7f9dd6', pale: '#c3d2ee' };

const BRUSH = `stroke:${COBALT.deep};stroke-linecap:round;stroke-linejoin:round`;

/** Motifs for the tiles, painted in a 100-unit box. */
const TILE_MOTIFS = [
  // a tulip
  `<path d="M50 88C50 70 49 60 50 46" style="fill:none;${BRUSH};stroke-width:2.4"/>` +
    `<path d="M50 74C40 70 33 60 34 50 44 56 49 64 50 74ZM50 80C60 75 67 66 66 56 56 61 51 70 50 80Z" style="fill:${COBALT.light};${BRUSH};stroke-width:1.6"/>` +
    `<path d="M38 26C38 40 44 47 50 47 56 47 62 40 62 26 57 32 54 33 50 24 46 33 43 32 38 26Z" style="fill:${COBALT.mid};${BRUSH};stroke-width:1.8"/>`,
  // a little bird on a twig
  `<path d="M18 70C35 66 60 68 84 60" style="fill:none;${BRUSH};stroke-width:2.2"/>` +
    `<path d="M30 58C30 46 40 38 52 40 58 34 66 36 66 42L72 44 66 46C64 56 52 64 40 62L26 70 30 60Z" style="fill:${COBALT.light};${BRUSH};stroke-width:1.8"/>` +
    `<path d="M40 50C46 46 54 48 56 54" style="fill:none;${BRUSH};stroke-width:1.4"/><circle cx="62" cy="41" r="1.6" style="fill:${COBALT.deep}"/>` +
    `<path d="M70 62C74 56 72 52 76 50M24 72C22 66 26 64 24 60" style="fill:none;${BRUSH};stroke-width:1.4"/>`,
  // a sailing boat on little waves
  `<path d="M24 66H78L70 76H32Z" style="fill:${COBALT.mid};${BRUSH};stroke-width:1.8"/>` +
    `<path d="M50 64V20M50 22L74 60H50ZM48 28L30 60H48Z" style="fill:${COBALT.pale};${BRUSH};stroke-width:1.8"/>` +
    `<path d="M14 84C20 80 26 80 32 84S44 88 50 84 62 80 68 84 80 88 86 84" style="fill:none;${BRUSH};stroke-width:1.8"/>`,
  // a rosette
  (() => {
    let d = '';
    for (let k = 0; k < 8; k++) {
      d += `<path d="M50 50C44 40 44 28 50 22 56 28 56 40 50 50Z" transform="rotate(${k * 45} 50 50)" style="fill:${k % 2 ? COBALT.pale : COBALT.light};${BRUSH};stroke-width:1.5"/>`;
    }
    return d + `<circle cx="50" cy="50" r="7" style="fill:${COBALT.mid};${BRUSH};stroke-width:1.5"/>`;
  })(),
];

/** A corner ornament where four tiles meet (a small four-leafed flourish). */
const TILE_CORNER = (x, y, k) =>
  `<g transform="translate(${fx(x)} ${fx(y)}) scale(${fx(k)})">` +
  [0, 90, 180, 270]
    .map(
      (a) =>
        `<path d="M0 0C3-4 8-6 12-3 8-2 5 0 0 0Z" transform="rotate(${a + 45})" style="fill:${COBALT.mid};stroke:${COBALT.deep};stroke-width:.8"/>`
    )
    .join('') +
  `<circle r="2" style="fill:${COBALT.deep}"/></g>`;

/** A peony seen from the front, `s` from its middle to its edge: rings of round petals, each ring's in the gaps of the last. */
function peony(x, y, s) {
  let g = '';
  for (const [i, [k, n, fill]] of [
    [1, 9, COBALT.pale],
    [0.74, 8, COBALT.light],
    [0.47, 6, COBALT.mid],
  ].entries()) {
    let d = '';
    let creases = '';
    /** A point `out` of the way to this ring's edge, `turn` petals round. */
    const at = (turn, out) => {
      const a = ((turn + i / 2) / n) * Math.PI * 2;
      return `${fx(x + Math.cos(a) * s * k * out)} ${fx(y + Math.sin(a) * s * k * out)}`;
    };
    for (let p = 0; p < n; p++) {
      d += `${p ? '' : `M${at(0, 0.84)}`}C${at(p - 0.06, 1.08)} ${at(p + 0.3, 1.1)} ${at(p + 0.5, 1)}C${at(p + 0.7, 1.1)} ${at(p + 1.06, 1.08)} ${at(p + 1, 0.84)}`;
      creases += `M${at(p + 1, 0.84)}Q${at(p + 0.96, 0.72)} ${at(p + 1, 0.6)}`;
    }
    g += `<path d="${d}Z" style="fill:${fill};${BRUSH};stroke-width:1.4"/><path d="${creases}" style="fill:none;${BRUSH};stroke-width:1"/>`;
  }
  return g + `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(s * 0.15)}" style="fill:${COBALT.deep}"/>`;
}

/** A pointed leaf at (x, y), turned `a` radians, `len` long. */
function porcelainLeaf(x, y, a, len) {
  const w = len * 0.38;
  return (
    `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx((a * 180) / Math.PI)})">` +
    `<path d="M0 0C${fx(len * 0.3)} ${fx(-w)} ${fx(len * 0.75)} ${fx(-w * 0.8)} ${fx(len)} 0 ${fx(len * 0.75)} ${fx(w * 0.8)} ${fx(len * 0.3)} ${fx(w)} 0 0Z" style="fill:${COBALT.light};${BRUSH};stroke-width:1.4"/>` +
    `<path d="M${fx(len * 0.08)} 0Q${fx(len * 0.5)} ${fx(-w * 0.12)} ${fx(len * 0.88)} 0" style="fill:none;${BRUSH};stroke-width:1"/></g>`
  );
}

/** A vine climbing the side of the screen at about `x0`, with tendrils, leaves and peonies. */
function vine(r, x0, H, M, dir) {
  const pts = [];
  const amp = M * 0.035;
  const steps = 14;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    pts.push([x0 + Math.sin(t * Math.PI * 3 + dir) * amp * dir, H * (1.02 - t * 1.06)]);
  }
  let d = `M${fx(pts[0][0])} ${fx(pts[0][1])}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2;
    const my = (pts[i][1] + pts[i + 1][1]) / 2;
    d += `Q${fx(pts[i][0])} ${fx(pts[i][1])} ${fx(mx)} ${fx(my)}`;
  }
  let g = `<path d="${d}" style="fill:none;${BRUSH};stroke-width:${fx(M * 0.008)}"/>`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i];
    const out = (i % 2 ? 1 : -1) * dir;
    // a tendril, growing up out of the vine on the side away from the leaf and curling in on itself
    let sp = '';
    const tr = M * between(r, 0.025, 0.04);
    for (let k = 0; k <= 30; k++) {
      const a = 0.9 + (k / 30) * Math.PI * 3;
      const rr = tr * Math.pow(1 - k / 34, 1.3);
      sp += `${k ? 'L' : 'M'}${fx(x - out * tr * (0.62 - Math.cos(a) * (rr / tr)))} ${fx(y - tr * 0.78 + Math.sin(a) * rr)}`;
    }
    g += `<path d="${sp}" style="fill:none;${BRUSH};stroke-width:1.2"/>`;
    g += porcelainLeaf(
      x,
      y,
      out > 0 ? -0.5 + between(r, -0.3, 0.3) : Math.PI + 0.5 + between(r, -0.3, 0.3),
      M * between(r, 0.07, 0.1)
    );
    if (i % 4 === 2) g += peony(x + out * M * 0.07, y - M * 0.04, M * between(r, 0.055, 0.075));
  }
  return g;
}

/** A swallow in flight (wings in their own layer so they can beat). */
const SWALLOW_BODY =
  '<svg viewBox="-50 -30 100 60">' +
  `<path d="M-30 2C-18-4 6-7 22-4 28-6 33-4 35-1 31 1 27 2 22 3 8 8-10 8-22 5L-46 14-36 5-48 0Z" style="fill:${COBALT.deep}"/>` +
  `<path d="M-12 5C0 8 12 6 20 3" style="fill:none;stroke:#f3f6fb;stroke-width:2;stroke-linecap:round"/>` +
  '</svg>';

const SWALLOW_WINGS =
  '<svg viewBox="-50 -30 100 60">' +
  `<path d="M2-3C-4-14-14-24-30-28-18-18-12-8-8 0Z" style="fill:${COBALT.mid};stroke:${COBALT.deep};stroke-width:1.2"/>` +
  `<path d="M6-2C2-10-4-18-14-22-8-14-6-8-2 0Z" style="fill:${COBALT.deep}"/>` +
  '</svg>';

/** The rim along the top, `W` px across: a band of blue, a row of scallops with curls, and a line. */
function scallopedRim(W, M) {
  const rimY = M * 0.035;
  const sc = M * 0.08; // how wide a scallop is
  let scallops = '';
  for (let x = -sc / 2; x < W + sc; x += sc) {
    scallops += `<path d="M${fx(x)} ${fx(rimY)}Q${fx(x + sc / 2)} ${fx(rimY + sc * 0.9)} ${fx(x + sc)} ${fx(rimY)}" style="fill:${COBALT.pale};${BRUSH};stroke-width:1.3"/>`;
    scallops += `<path d="M${fx(x + sc * 0.5)} ${fx(rimY + sc * 0.5)}c${fx(-sc * 0.12)} 0 ${fx(-sc * 0.14)} ${fx(-sc * 0.18)} 0 ${fx(-sc * 0.2)}" style="fill:none;${BRUSH};stroke-width:1.2"/>`;
  }
  return (
    `<rect width="${fx(W)}" height="${fx(rimY)}" style="fill:${COBALT.mid}"/>` +
    scallops +
    `<path d="M0 ${fx(rimY + sc * 0.95)}H${fx(W)}" style="${BRUSH};stroke-width:1"/>`
  );
}

/** The middle of a plate, its rim R from (cx, cy): rings, a band of petals, and a flower in the centre (this solid: 0 to 1). */
function plateMiddle(cx, cy, R, solid) {
  let plate = `<circle cx="${fx(cx)}" cy="${fx(cy)}" r="${fx(R)}" style="fill:none;stroke:${COBALT.light};stroke-width:2"/>`;
  plate += `<circle cx="${fx(cx)}" cy="${fx(cy)}" r="${fx(R * 0.93)}" style="fill:none;stroke:${COBALT.light};stroke-width:1"/>`;
  const n = 24;
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2;
    const x = cx + Math.cos(a) * R * 0.82;
    const y = cy + Math.sin(a) * R * 0.82;
    plate += `<path d="M0 -${fx(R * 0.09)}C${fx(R * 0.05)} -${fx(R * 0.04)} ${fx(R * 0.05)} ${fx(R * 0.04)} 0 ${fx(R * 0.09)} -${fx(R * 0.05)} ${fx(R * 0.04)} -${fx(R * 0.05)} -${fx(R * 0.04)} 0 -${fx(R * 0.09)}Z" transform="translate(${fx(x)} ${fx(y)}) rotate(${fx((a * 180) / Math.PI + 90)})" style="fill:${COBALT.pale};stroke:${COBALT.light};stroke-width:1"/>`;
  }
  plate += `<circle cx="${fx(cx)}" cy="${fx(cy)}" r="${fx(R * 0.7)}" style="fill:none;stroke:${COBALT.light};stroke-width:1.2"/>`;
  return `${plate}<g style="opacity:${solid}">${peony(cx, cy, R * 0.32)}</g>`;
}

/** A wall of tiles from `top` down to `H`: `n` across `W` px, each with a motif, and a flourish where four meet. */
function tileWall(W, H, top, n) {
  const T = W / n;
  const rows = Math.ceil((H - top) / T - 0.01);
  let tiles = `<rect x="0" y="${fx(top)}" width="${fx(W)}" height="${fx(H - top)}" style="fill:#f8fafd"/>`;
  let grout = '';
  let corners = '';
  for (let row = 0; row < rows; row++) {
    const y = top + row * T;
    grout += `M0 ${fx(y)}H${fx(W)}`;
    for (let c = 0; c < n; c++)
      tiles += `<g transform="translate(${fx((c + 0.2) * T)} ${fx(y + T * 0.2)}) scale(${fx((T * 0.6) / 100)})">${TILE_MOTIFS[(c + row * 2) % TILE_MOTIFS.length]}</g>`;
  }
  for (let c = 0; c <= n; c++) grout += `M${fx(c * T)} ${fx(top)}V${fx(H)}`;
  for (let c = 0; c <= n; c++)
    for (let row = 0; row < rows; row++) corners += TILE_CORNER(c * T, top + row * T, T / 90);
  return `${tiles}<path d="${grout}" style="stroke:#aebbd3;stroke-width:1.5"/>${corners}`;
}

// The great flower's petals, in rings from the back to the front: [how many, how long, colour].
const GREAT_RINGS = [
  [12, 1, COBALT.pale],
  [12, 0.72, COBALT.light],
  [8, 0.45, COBALT.mid],
];

/** One of its petals, in a 44 x 100 box, its foot at the bottom. */
const greatPetal = (fill) =>
  `<path d="M22 100C6 80 0 50 4 26 8 10 16 2 22 0 28 2 36 10 40 26 44 50 38 80 22 100Z" style="fill:${fill};${BRUSH};stroke-width:1.6;vector-effect:non-scaling-stroke"/><path d="M22 96V12M22 70 12 40M22 70 32 40" style="fill:none;${BRUSH};stroke-width:1;vector-effect:non-scaling-stroke"/>`;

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
const fx = (n) => Math.round(n * 100) / 100;
/** An absolutely positioned element with CSS variables for its animation. */
function el(cls, vars, inner = '') {
  const style = Object.entries(vars)
    .map(([k, v]) => `${k}:${v}`)
    .join(';');
  return `<div class="${cls}" style="${style}">${inner}</div>`;
}
/** A random number from a to b. */
const between = (r, a, b) => a + r() * (b - a);
/** An SVG as big as the scene, drawn in its pixels. */
const screen = (inner, cls = 'porcelain-full') =>
  `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;
/** SVG drawn in its own units, put at (x, y) and scaled by s (sx, sy to stretch or flip). */
const put = (inner, x, y, sx, sy = sx) =>
  `<g transform="translate(${fx(x)} ${fx(y)}) scale(${+sx.toFixed(4)} ${+sy.toFixed(4)})">${inner}</g>`;

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="porcelain ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#fbfcff, #eef2f8 60%, #e0e7f2)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'plate', name: { en: 'Plate', es: 'Plato' }, draw: (s) => plate(s) },
  { id: 'swallow', name: { en: 'Swallow', es: 'Golondrina' }, draw: (s) => swallow(s) },
  {
    id: 'tiles',
    name: { en: 'Painted tiles', es: 'Azulejos pintados' },
    fills: true,
    wide: true,
    draw: (w, h) => wallOfTiles(w, h),
  },
  { id: 'peony', name: { en: 'Peony', es: 'Peonía' }, draw: (s) => peonyFlower(s) },
  { id: 'vine', name: { en: 'Vine', es: 'Enredadera' }, fills: true, draw: (w, h) => climbingVine(w, h) },
  { id: 'tulip-tile', name: { en: 'Tulip tile', es: 'Azulejo del tulipán' }, draw: (s) => tile(s, 0) },
  { id: 'bird-tile', name: { en: 'Bird tile', es: 'Azulejo del pájaro' }, draw: (s) => tile(s, 1) },
  {
    id: 'rim',
    name: { en: 'Scalloped rim', es: 'Borde festoneado' },
    fills: true,
    wide: true,
    draw: (w, h) => rim(w, h),
  },
  { id: 'boat-tile', name: { en: 'Boat tile', es: 'Azulejo del barco' }, draw: (s) => tile(s, 2) },
  { id: 'flower-tile', name: { en: 'Flower tile', es: 'Azulejo de la flor' }, draw: (s) => tile(s, 3) },
  { id: 'leaf', name: { en: 'Leaf', es: 'Hoja' }, draw: (s) => leaf(s) },
  {
    id: 'great-flower',
    name: { en: 'Great blue flower', es: 'Gran flor azul' },
    draw: (s) => greatFlower(s),
  },
];
