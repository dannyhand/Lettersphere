/*! Porcelain, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// Blue and white china: a plate with a canal and a windmill painted on it,
// whose sails turn, a scalloped rim, vines with peonies climbing the sides, a
// wall of painted tiles, and swallows crossing. It's all SVG, moved by CSS.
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
// What's in it: background, win, plate, windmill, peonyFlower, leaf,
// climbingVine, tile, wallOfTiles, rim, swallow, greatFlower.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(46), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="porcelain porcelain-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Porcelain: a blue-and-white plate hung on a glazed wall, with a canal and a
 * windmill painted on it, whose sails turn; a scalloped rim, vines, a band of
 * painted tiles, a glint and swallows.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  // how many tiles go across the bottom, and how far down they start (a row and a bit)
  const n = Math.max(3, Math.round(W / (M * 0.24)));
  const top = H - (W / n) * 1.25;
  // the plate fits between the rim and the tiles
  const under = M * 0.111;
  const R = Math.min(W * 0.41, H * 0.36, (top - under) * 0.48);
  const climb = Math.min(M * 0.1, W / 2 - R - M * 0.045); // (how far in the vines are: beside the plate)
  const [cx, cy] = [W / 2, Math.min(H * 0.42, (under + top) / 2)];
  const FAINT = 0.42; // (its paint is pale: it hangs behind the crossword)
  layout.porcelain = { cx, cy, R, top, n };
  const art =
    `<defs>${platePaint()}</defs>` +
    scallopedRim(W, M) +
    chinaPlate(cx, cy, R, FAINT) +
    // vines climbing both sides
    vineAt(r, climb, H, M, 1) +
    vineAt(r, W - climb, H, M, -1) +
    tileWall(W, H, top, n) +
    `<path d="M0 ${fx(top - 4)}H${fx(W)}" style="${BRUSH};stroke-width:2"/>`;
  let h =
    el('porcelain-glow', {
      background: 'radial-gradient(ellipse at 50% 40%, #f7f9fe, #eaf0f9 60%, #dbe4f2)',
    }) +
    screen(art) +
    millSails(cx, cy, R, FAINT, 24);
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
 * Play the win: what the game does when a level is finished. The painting comes
 * to life: the plate takes on its full color and its windmill whirls, gold runs
 * round its rim and through the tiles, peonies open round the edges, and
 * swallows burst out.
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
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
  layer.innerHTML = own(
    drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight),
    scene.dataset.n
  );
  scene.append(layer);
  onTheBeat(layer.getAnimations({ subtree: true }));
  setTimeout(() => {
    // (over: the pieces come off, and the scene can play its win again)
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
 * Win: the painting comes to life: the plate's colours grow strong (but not so
 * strong that the words over them can't be read) and its windmill whirls, gold
 * runs round its rim and through the tiles, peonies open round the edges, and
 * swallows burst out.
 */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  const { cx, cy, R, top, n } = layout.porcelain;
  /** A picture 2 * q px across with its middle on the plate's, drawn about (0, 0). */
  const onPlate = (cls, q, inner, vars) =>
    sprite(cls, cx - q, cy - q, q * 2, q * 2, `${fx(-q)} ${fx(-q)} ${fx(q * 2)} ${fx(q * 2)}`, inner, vars);
  let h = onPlate('porcelain-ink', R * 1.09, chinaPlate(0, 0, R, 0.74), { '--d': '3.9s' });
  h += millSails(cx, cy, R, 0.74, 0.9, 'porcelain-whirl');
  // gold round the rim and round the picture, with light running along it
  const gold = lin('porcelain-gold', [
    [0, '#9c7224'],
    [0.42, '#e2b957'],
    [0.5, '#fff3c9'],
    [0.58, '#e2b957'],
    [1, '#9c7224'],
  ]);
  h += onPlate(
    'porcelain-gild',
    R * 1.02,
    `<defs>${gold}</defs><circle r="${fx(R * 0.985)}" style="fill:none;stroke:url(#porcelain-gold);stroke-width:${fx(R * 0.032)}"/><circle r="${fx(R * 0.708)}" style="fill:none;stroke:url(#porcelain-gold);stroke-width:${fx(R * 0.026)}"/>`
  );
  // and through the tiles
  const T = W / n;
  let gilt = '';
  for (let c = 0; c < n; c++)
    gilt += `<circle cx="${fx((c + 0.5) * T)}" cy="${fx(T / 2)}" r="${fx(T * 0.42)}"/>`;
  for (let c = 0; c <= n; c++)
    for (const y of [0, T])
      gilt += `<path d="M0 ${fx(-T * 0.16)}Q0 0 ${fx(T * 0.16)} 0Q0 0 0 ${fx(T * 0.16)}Q0 0 ${fx(-T * 0.16)} 0Q0 0 0 ${fx(-T * 0.16)}Z" transform="translate(${fx(c * T)} ${fx(y)})" style="fill:#d9ab45"/>`;
  h += sprite(
    'porcelain-ink',
    0,
    top,
    W,
    H - top,
    `0 0 ${fx(W)} ${fx(H - top)}`,
    `<g style="fill:none;stroke:#d9ab45;stroke-width:${fx(T * 0.022)}">${gilt}</g>`,
    { '--d': '3s', '--t': '.7s' }
  );
  // peonies opening all round the edges
  const inset = M * 0.1;
  const down = top - inset * 2;
  for (let i = 0; i < 8; i++) {
    const s = M * between(r, 0.13, 0.19);
    const x = i % 2 ? W - inset : inset;
    const y = inset * 1.3 + down * (((i >> 1) + between(r, 0.2, 0.8)) / 4);
    h += sprite(
      'porcelain-bud',
      x + M * between(r, -0.03, 0.03) - s / 2,
      y - s / 2,
      s,
      s,
      '-50 -50 100 100',
      `${peonyAt(0, 0, 44)}<circle r="7" style="fill:#e2b957"/>`,
      { '--t': `${fx(0.3 + ((i * 5) % 8) * 0.15)}s` }
    );
  }
  // swallows bursting out from the plate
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

/** The plate, `size` px across: the sails of the windmill on it turn. */
export const plate = (size) =>
  box(
    size,
    size,
    screen(`<defs>${platePaint()}</defs>${chinaPlate(size / 2, size * 0.485, size * 0.46, 1)}`) +
      millSails(size / 2, size * 0.485, size * 0.46, 1, 16)
  );

/** A windmill, `size` px tall, its sails turning. */
export function windmill(size) {
  const k = size / 104;
  const s = 84 * k;
  return box(
    size,
    size,
    screen(
      put(
        washed('M-34 1C-16-6 16-6 34 1C16 6-16 6-34 1Z', 'pale') +
          paint('M-38 1C-16-6 16-6 38 1', '', 1.2) +
          MILL,
        size / 2,
        size * 0.94,
        k
      )
    ) +
      sprite(
        'porcelain-sails',
        size / 2 - s / 2,
        size * 0.94 - 48 * k - s / 2,
        s,
        s,
        '-42 -42 84 84',
        MILL_SAILS,
        { '--d': '14s' }
      )
  );
}

/** A peony, `size` px across. */
export const peonyFlower = (size) => box(size, size, screen(peonyAt(size / 2, size / 2, size * 0.46)));

/** A leaf, `size` px long, on its slant. */
export const leaf = (size) =>
  box(size, size, screen(porcelainLeaf(size * 0.14, size * 0.82, -0.72, size * 0.95)));

/** A vine with leaves, tendrils and peonies, climbing through a box of `w` x `h` px. Another `seed` turns its leaves another way. */
export function climbingVine(w, h, seed = 46) {
  const M = Math.min(w, h) * 2.2;
  return box(w, h, screen(vineAt(seeded(seed), w / 2, Math.max(M * 2.14, h), M, 1)), 'porcelain-cut');
}

/** One painted tile, `size` px across. motif: 0 is a windmill, 1 tulips in a jug, 2 a ship, 3 a bird, 4 a heron, 5 a fish, 6 a cottage. */
export function tile(size, motif = 0) {
  const s = size * 0.94;
  const m = size * 0.03;
  return box(
    size,
    size,
    `<div class="porcelain-tile" style="left:${fx(m)}px;top:${fx(m)}px;width:${fx(s)}px;height:${fx(s)}px">${screen(`<rect width="${fx(s)}" height="${fx(s)}" style="fill:#fafbfe;stroke:#aebbd3;stroke-width:2"/>${paintedTile(s, motif)}`)}</div>`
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

/** The great flower, `size` px across, turning slowly: it opened in the theme's first win. */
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
      `<svg viewBox="-50 -50 100 100">${petals}${put(peonyAt(0, 0, 44), 0, 0, 0.2)}</svg>`
    )
  );
}

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

const COBALT = { deep: '#1b3a8a', mid: '#2f5bb5', light: '#7f9dd6', pale: '#c3d2ee', wash: '#e3ebf8' };

const BRUSH = `stroke:${COBALT.deep};stroke-linecap:round;stroke-linejoin:round`;

/** A shape painted in one of the blues (c; none: only its outline), with an outline `w` wide in deep blue. */
function paint(d, c, w = 1.4) {
  return `<path d="${d}" style="fill:${c ? COBALT[c] : 'none'};${BRUSH};stroke-width:${w}"/>`;
}

/** Painted without an outline: a wash. */
function washed(d, c) {
  return `<path d="${d}" style="fill:${COBALT[c]}"/>`;
}

/** A windmill's four sails about (0, 0), 40 long: each a frame of lattice beside its pole. */
const MILL_SAILS =
  [0, 90, 180, 270]
    .map(
      (a) =>
        `<g transform="rotate(${a})">${washed('M1-9H10V-39H1Z', 'pale')}${paint('M0 0V-40M1-9H10V-39H1M1-16.500H10M1-24H10M1-31.500H10M5.500-9V-39', '', 1.1)}</g>`
    )
    .join('') + `<circle r="2.600" style="fill:${COBALT.deep}"/>`;

/** A windmill without its sails, its foot at (0, 0) and the sails' middle at (0, -48). */
const MILL =
  washed('M-15 0L-9-44H9L15 0Z', 'light') +
  washed('M2 0L3-44H9L15 0Z', 'mid') +
  paint('M-15 0L-9-44H9L15 0Z') +
  paint('M-10-44C-10-55-4-59 0-59C6-59 10-54 11-44Z', 'mid') +
  paint('M-21-17H21L18-13H-18ZM-18-17V-22M-11-17V-22M11-17V-22M18-17V-22M-20-22H20', 'pale', 1.1) +
  paint('M-4 0V-9C-4-12 4-12 4-9V0ZM-2.500-28H2.500V-34H-2.500Z', 'deep', 0.8);

/** A cottage, its foot at (0, 0), 34 across, with smoke from its chimney. */
const COTTAGE =
  paint('M-14 0V-13H15V0Z', 'wash') +
  paint('M-18-12L-11-26H12L19-12Z', 'mid') +
  paint('M5-26V-32H9V-26', 'pale', 1.1) +
  paint('M-9 0V-8H-4V0M1-9H5V-5H1ZM8-9H12V-5H8Z', 'light', 0.9) +
  paint('M7-35C4-39 11-41 8-46', '', 0.9);

/** A round tree, its foot at (0, 0), 26 tall. */
const TREE =
  paint('M0 0V-12', '', 1.8) +
  washed(
    'M0-27C6-28 9-24 8.500-20C12-17 10-10 5-10.500C2-8-3-8-5-10.500C-10-10-12-17-8.500-20C-9-24-5-28 0-27Z',
    'light'
  ) +
  paint(
    'M0-27C6-28 9-24 8.500-20C12-17 10-10 5-10.500C2-8-3-8-5-10.500C-10-10-12-17-8.500-20C-9-24-5-28 0-27ZM-3-21C-1-23 2-23 3-21M-2-15C1-17 4-17 5-15',
    '',
    1
  );

/** A sailing barge on its waterline at (0, 0), 44 across. */
const BARGE =
  paint('M-3-2V-42M-3-41L18-8H-3M-6-38L-19-10H-6Z', '', 1.2) +
  washed('M-2-39L17-9H-2Z', 'pale') +
  washed('M-6-37L-18-11H-6Z', 'wash') +
  paint('M-2-39L17-9H-2ZM-6-37L-18-11H-6Z', '', 1.1) +
  paint('M-3-42C2-46 6-42 10-45L9-41C5-39 1-42-3-40Z', 'mid', 0.8) +
  paint('M-22-6C-10-3 10-3 22-8L18 0H-18Z', 'mid', 1.2);

/** A tulip on its stem, its foot at (0, 0), 40 tall. */
const TULIP =
  paint('M0 0C1-9-1-16 0-24', '', 1.8) +
  paint('M0-2C-9-6-13-14-11-23C-4-18 0-11 0-2ZM0-4C8-8 11-14 10-21C4-17 0-11 0-4Z', 'light', 1.1) +
  paint('M-8-38C-9-28-5-23 0-23C5-23 9-28 8-38C5-34 3-33 0-40C-3-33-5-34-8-38Z', 'mid', 1.2) +
  paint('M0-40C-3-34-3-28 0-23C3-28 3-34 0-40Z', 'light', 0.9);

/** What's painted on the tiles, each in a 100-unit box. */
const TILE_MOTIFS = [
  // a windmill on its mound, with birds
  washed('M18 78C34 68 66 68 84 78C66 84 34 84 18 78Z', 'pale') +
    paint('M14 79C34 68 66 68 86 79M24 84C34 81 40 86 50 83S66 81 76 84', '', 1.2) +
    put(MILL, 50, 75, 0.86) +
    `<g transform="translate(50 33.700) rotate(24) scale(.7)">${MILL_SAILS}</g>` +
    paint('M15 34Q18 30 20 34Q22 30 25 34M78 24Q80 21 82 24Q84 21 86 24', '', 1.1),
  // three tulips in a jug
  put(TULIP, 50, 60, 0.95) +
    `<g transform="translate(46 60) rotate(-34) scale(.8)">${TULIP}</g><g transform="translate(54 60) rotate(34) scale(.8)">${TULIP}</g>` +
    paint(
      'M40 56H60C58 61 66 66 66 74C66 82 60 86 56 87H44C40 86 34 82 34 74C34 66 42 61 40 56Z',
      'wash',
      1.5
    ) +
    washed('M37 70H63C64 74 63 77 61 79H39C37 77 36 74 37 70Z', 'mid') +
    paint('M36 70H64M38 79H62M41 60H59', '', 1.1) +
    `<path d="M41 74.500Q44 71 47 74.500T53 74.500T59 74.500" style="fill:none;stroke:${COBALT.wash};stroke-width:1.300"/>`,
  // a tall ship under full sail
  paint('M31 62V22M50 64V14M68 61V25M82 58L68 44', '', 1.5) +
    [
      'M22 26Q31 22 40 26Q43 34 40 41Q31 37 22 41Q26 34 22 26Z',
      'M23 44Q31 40 40 44Q43 51 40 57Q31 53 23 57Q26 50 23 44Z',
      'M39 19Q50 15 61 19Q64 28 61 36Q50 32 39 36Q43 28 39 19Z',
      'M39 39Q50 35 61 39Q64 48 61 56Q50 52 39 56Q43 48 39 39Z',
      'M60 29Q68 25 76 29Q79 36 76 42Q68 38 60 42Q63 36 60 29Z',
      'M61 45Q68 41 75 45Q77 51 75 56Q68 53 61 56Q63 50 61 45Z',
    ]
      .map((d, i) => paint(d, i % 2 ? 'pale' : 'wash', 1.2))
      .join('') +
    paint(
      'M31 22C35 19 38 22 42 19V23C38 26 35 23 31 25ZM50 14C54 11 57 14 61 11V15C57 18 54 15 50 17ZM68 25C71 22 74 25 77 22V26C74 28 71 26 68 28Z',
      'mid',
      0.8
    ) +
    paint('M17 60C24 65 34 64 42 65H70C78 64 82 60 87 55L82 74C78 79 30 80 24 75Z', 'mid', 1.4) +
    `<path d="M25 69H82" style="stroke:${COBALT.pale};stroke-width:1.400;stroke-dasharray:2.500 3.500"/>` +
    paint(
      'M10 82C15 78 21 78 26 82S37 86 42 82 53 78 58 82 69 86 74 82 85 78 90 82M20 88C25 85 30 85 35 88S45 91 50 88 60 85 65 88 74 90 78 88',
      '',
      1.3
    ),
  // a bird on a branch in blossom
  paint('M12 72C30 62 56 70 88 54M60 65C66 58 66 52 74 48M30 67C26 60 27 54 22 50', '', 1.8) +
    paint(
      'M34 60C33 46 42 38 53 39C57 31 68 32 70 40L77 42.500L69 45C68 56 55 64 43 62L24 76L31 64Z',
      'light',
      1.4
    ) +
    washed('M52 41C58 40 63 43 68 45C67 54 56 62 45 61C53 57 55 49 52 41Z', 'wash') +
    paint('M37 53C43 46 51 47 55 53C49 58 42 58 37 53ZM40 53C45 51 50 52 54 54', 'mid', 1) +
    `<circle cx="63.500" cy="39.500" r="1.700" style="fill:${COBALT.deep}"/>` +
    [
      [76, 46, 1],
      [21, 47, 0.9],
      [84, 56, 0.75],
      [15, 72, 0.7],
    ]
      .map(
        ([x, y, k]) =>
          `<g transform="translate(${x} ${y}) scale(${k})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cy="-4" rx="3" ry="4" transform="rotate(${a})" style="fill:${COBALT.pale};${BRUSH};stroke-width:.9"/>`).join('')}<circle r="1.700" style="fill:${COBALT.deep}"/></g>`
      )
      .join(''),
  // a heron among reeds
  paint('M10 82C16 79 22 79 27 82S38 85 43 82 54 79 59 82 70 85 75 82 86 79 90 82', '', 1.3) +
    paint('M47 62V80M54 62L56 80', '', 1.5) +
    paint('M76 82C74 62 79 46 78 28M82 82C81 68 86 56 87 44M20 82C22 66 17 54 19 42', '', 1.3) +
    paint(
      'M78 28C75 24 75 17 78 14C81 17 81 24 78 28ZM87 44C84.500 40 84.500 34 87 31C89.500 34 89.500 40 87 44ZM19 42C16.500 38 16.500 32 19 29C21.500 32 21.500 38 19 42Z',
      'mid',
      1
    ) +
    paint(
      'M36 44C40 34 34 28 40 21C44 17 50 20 49 24C47 29 42 31 45 38C54 40 66 48 72 62C62 60 54 66 46 63C38 60 34 53 36 44Z',
      'wash',
      1.4
    ) +
    paint('M46 42C56 44 66 50 71 61C62 59 52 58 46 42Z', 'light', 1.1) +
    paint('M41 21L25 26L42 25Z', 'mid', 1) +
    paint('M48 20C53 17 56 18 60 16', '', 1.2) +
    `<circle cx="43.500" cy="22.500" r="1.200" style="fill:${COBALT.deep}"/>`,
  // a fish leaping
  paint(
    'M10 80C16 75 22 75 28 80S40 85 46 80 58 75 64 80 76 85 82 80 90 77 92 78M18 88C24 84 30 84 35 88S46 91 51 88 62 84 67 88 76 90 80 88',
    '',
    1.4
  ) +
    paint(
      'M27 66C22 44 36 26 58 26C68 26 76 31 80 38C74 44 68 45 62 44C50 43 42 50 40 62L46 74L34 70L22 76Z',
      'light',
      1.5
    ) +
    washed('M80 38C74 44 68 45 62 44C50 43 42 50 40 62C35 56 42 38 62 38C69 38 75 38 80 38Z', 'wash') +
    paint(
      'M66 29C64 34 64 39 66 43M44 30C46 22 54 18 60 20C58 22 58 24 58 26M56 45C56 50 60 53 64 52C62 49 62 47 62 44',
      '',
      1.2
    ) +
    paint(
      'M38 40Q42 40 42 44M46 34Q50 34 50 38M54 31Q57 32 57 36M34 49Q38 49 38 53M43 45Q46 44 47 42',
      '',
      1
    ) +
    `<circle cx="72" cy="35.500" r="1.900" style="fill:${COBALT.deep}"/>` +
    paint('M52 62C51 66 53 67 54 64ZM62 58C61 62 63 63 64 60ZM18 60C17 64 19 65 20 62Z', 'mid', 0.8),
  // a cottage under a tree
  washed('M12 78C32 70 68 70 88 78C68 84 32 84 12 78Z', 'pale') +
    paint('M10 79C32 70 68 70 90 79M20 85C32 82 40 87 52 84S70 82 80 85', '', 1.2) +
    put(TREE, 72, 77, 1.75) +
    put(COTTAGE, 41, 77, 1.35) +
    paint('M18 34Q21 30 23 34Q25 30 28 34', '', 1.1),
];

/** What's painted in a tile's corner, at (0, 0) and 24 along each side: a curling leaf, for the four of them to make a flower where tiles meet. */
const TILE_CORNER =
  paint('M0 0C10 1 17 5 21 13C15 12 12 13 13 21C5 17 1 10 0 0Z', 'mid', 1.1) +
  `<path d="M3 3L10 10" style="stroke:${COBALT.pale};stroke-width:1.300;stroke-linecap:round"/><circle cx="18" cy="18" r="1.700" style="fill:${COBALT.mid}"/>`;

/** One tile, T px across, its corner at (0, 0): its motif in a ring, and its four corners. */
const paintedTile = (T, motif) => {
  const k = T / 100;
  return (
    `<g transform="scale(${fx(k)})"><circle cx="50" cy="50" r="42" style="fill:none;stroke:${COBALT.light};stroke-opacity:.7;stroke-width:1.200"/>` +
    [
      [0, 0, 0],
      [100, 0, 90],
      [100, 100, 180],
      [0, 100, 270],
    ]
      .map(
        ([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a}) translate(3 3)">${TILE_CORNER}</g>`
      )
      .join('') +
    `<g transform="translate(14.500 13.500) scale(.71)">${TILE_MOTIFS[motif % TILE_MOTIFS.length]}</g></g>`
  );
};

/** A peony seen from the front, `s` from its middle to its edge: rings of round petals, each ring's in the gaps of the last. */
function peonyAt(x, y, s) {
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
function vineAt(r, x0, H, M, dir) {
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
    if (i % 4 === 2) g += peonyAt(x + out * M * 0.07, y - M * 0.04, M * between(r, 0.055, 0.075));
  }
  return g;
}

/** A swallow in flight, facing right (its wings in a layer of their own, so that they can beat): a long forked tail, and a pale breast. */
const SWALLOW_BODY =
  '<svg viewBox="-50 -30 100 60">' +
  `<path d="M38-2L31-5C28-9.500 20-10 14-7.500C2-6-12-3.500-23-1.500C-32-4-41-8-50-13C-45-6-39-1-32 2C-37 5-42 9-47 14.500C-38 11-30 7.500-22 5.500C-8 9 9 8.500 19 4.500C26 2.500 31 .5 33-1Z" style="fill:${COBALT.deep}"/>` +
  `<path d="M31-1.500C24-1.500 20 1 14 2.500C2 5-10 4.800-22 4C-8 8 9 7.600 18.500 3.800C24 2 29 .3 31-1.500Z" style="fill:#f3f6fb"/><path d="M31-2C28-.2 24 .8 20 .6C21-2 24-4 28-4.200Z" style="fill:${COBALT.mid}"/><circle cx="27.500" cy="-5" r="1.300" style="fill:#f3f6fb"/>` +
  '</svg>';

const SWALLOW_WINGS =
  '<svg viewBox="-50 -30 100 60">' +
  // the far wing, then the near one with its feathers
  `<path d="M16-6C18-15 14-25 4-30C6-23 5-14 6-5Z" style="fill:${COBALT.mid}"/>` +
  `<path d="M12-3C10-13 0-23-26-29.500C-20-24-17-21-13-19C-15-18.500-17-18.500-19-19C-14-14-11-9-9-1.500C-2 1 6 .5 12-3Z" style="fill:${COBALT.deep}"/>` +
  `<path d="M7-5C2-13-6-19-15-23.500M3-4C-1-10-6-15-11-18M-2-3C-4-7-7-10.500-10-13" style="fill:none;stroke:${COBALT.light};stroke-width:1.200;stroke-linecap:round"/>` +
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

/** The picture painted on the plate, in a circle of 100 about (0, 0): a canal with a windmill, a cottage and barges, clouds over it and tulips in front. (The mill's sails turn, so they're apart: see millSails.) */
const CANAL =
  `<circle r="100" style="fill:#fbfdff"/>` +
  washed(
    'M-74-46A9 9 0 0 1-62-56A14 14 0 0 1-36-61A11 11 0 0 1-19-52A7 7 0 0 1-18-43H-70A5 5 0 0 1-74-46ZM40-70A8 8 0 0 1 51-77A12 12 0 0 1 71-80L78-62H42Z',
    'wash'
  ) +
  paint(
    'M-74-46A9 9 0 0 1-62-56A14 14 0 0 1-36-61A11 11 0 0 1-19-52A7 7 0 0 1-18-43M-58-48A8 8 0 0 1-46-52M40-68A8 8 0 0 1 50-77A12 12 0 0 1 72-80',
    '',
    1
  ) +
  // the far bank: trees and a church
  washed('M-100 12C-92 4-84 6-78 8C-72 0-62 2-58 8C-50 2-42 4-38 9C-28 4-16 6-8 10L20 12V18H-100Z', 'pale') +
  washed('M-30 13V-6L-25.500-24L-21-6V2H-6V13Z', 'light') +
  paint('M-30 13V-6L-25.500-24L-21-6V13M-31-6H-20M-21 2H-8L-6 8', '', 0.9) +
  washed('M-100 17H100V100H-100Z', 'wash') +
  paint('M-100 17H100', '', 1) +
  // the near bank, on the right
  washed('M-16 31C2 21 40 19 100 18V58C74 50 60 40 34 39C10 39-6 37-16 31Z', 'pale') +
  paint(
    'M-16 31C2 21 40 19 100 18M-16 31C-6 37 10 39 34 39C60 40 74 50 100 58M8 30C12 28 16 31 20 29M52 34C58 32 62 36 68 34M80 44C84 42 88 45 92 43',
    '',
    1
  ) +
  put(TREE, 86, 26, 1.4) +
  put(TREE, 70, 24, 1) +
  put(COTTAGE, 9, 28, 0.95) +
  put(MILL, 45, 30, 1.15) +
  put(BARGE, -55, 36, 1.05) +
  put(BARGE, -84, 21, 0.45) +
  // ripples, and a swan
  paint(
    'M-96 27H-86M-40 24H-30M-92 48H-74M-66 42H-42M-34 47H-24M-14 45H2M-84 60H-66M16 48H30M-52 57H-38M-24 60H-4M44 56H60M8 62H22M-70 72H-56M30 68H48M70 66H84',
    '',
    0.9
  ) +
  washed('M-12 62C-14 56-10 54-9 58C-8 61-4 58 1 57C5 56 8 60 4 64C0 68-10 68-12 62Z', 'wash') +
  paint(
    'M-14 60C-16 54-14 50-11 50C-7 51-10 56-9 59C-8 62-3 58 2 57C8 56 9 62 4 65C-1 68-11 68-13 62M-14.500 52L-17 53',
    '',
    1
  ) +
  // tulips along the bottom
  [
    [-62, 92, 0.72, -10],
    [-46, 99, 0.86, 6],
    [-29, 104, 0.92, -5],
    [-10, 107, 1, 5],
    [9, 107, 0.95, -6],
    [27, 104, 0.9, 6],
    [44, 99, 0.84, -6],
    [60, 92, 0.72, 10],
  ]
    .map(([x, y, k, a]) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">${TULIP}</g>`)
    .join('');

/** A plate, its rim R from (cx, cy): a band of lattice with a peony in each of six panels, and the canal in the middle. solid (0 to 1): how strong its paint is. */
function chinaPlate(cx, cy, R, solid) {
  const q = R / 100;
  /** A point so far out (100 is the rim) and `a` degrees round. */
  const at = (out, a) => go(0, 0, a, out).map(fx).join(' ');
  let [lattice, dots, panels] = ['', '', ''];
  const N = 72;
  for (let k = 0; k < N; k++) {
    const a = (k * 360) / N;
    for (const s of [-1, 1]) lattice += `M${at(72, a)}L${at(83.5, a + s * 5)}L${at(95, a)}`;
    if (k % 2) dots += oval(...go(0, 0, a, 83.5), 0.9, 0.9);
  }
  const wide = 19; // how far each way a panel goes round (degrees)
  for (let k = 0; k < 6; k++) {
    const a = k * 60;
    panels +=
      `<path d="M${at(72, a - wide)}A72 72 0 0 1 ${at(72, a + wide)}Q${at(77, a + wide - 2)} ${at(83.5, a + wide + 4)}Q${at(90, a + wide - 2)} ${at(95, a + wide)}A95 95 0 0 0 ${at(95, a - wide)}Q${at(90, a - wide + 2)} ${at(83.5, a - wide - 4)}Q${at(77, a - wide + 2)} ${at(72, a - wide)}Z" style="fill:#fbfdff;stroke:${COBALT.deep};stroke-width:1"/>` +
      `<g transform="rotate(${a}) translate(0 -83.500)">` +
      [-1, 1]
        .map(
          (s) =>
            `<g transform="scale(${s} 1)">${paint('M5 1C11-7 19-6 24-2M14-5C16-10 21-9 21-6', '', 0.9)}${paint('M7 2C11-3 17-2 21 3C16 6 10 6 7 2ZM21-2C22-6 26-7 29-5C28-1 24 1 21-2Z', 'light', 0.8)}</g>`
        )
        .join('') +
      `${put(peonyAt(0, 0, 44), 0, 0, 0.19)}</g>`;
  }
  return (
    // its shadow on the wall, its glaze, and the light in its well
    `<ellipse cx="${fx(cx + R * 0.02)}" cy="${fx(cy + R * 0.05)}" rx="${fx(R * 1.03)}" ry="${fx(R * 1.03)}" style="fill:url(#porcelain-plateshade)"/><g transform="translate(${fx(cx)} ${fx(cy)}) scale(${fx(q)})"><circle r="100" style="fill:#fcfdff"/>` +
    `<g style="opacity:${solid}"><circle r="98.500" style="fill:none;stroke:${COBALT.mid};stroke-width:2.200"/><circle r="95" style="fill:none;stroke:${COBALT.deep};stroke-width:.8"/>` +
    `<path d="${lattice}" style="fill:none;stroke:${COBALT.light};stroke-width:.8"/><path d="${dots}" style="fill:${COBALT.mid}"/>${panels}` +
    `<circle r="72" style="fill:none;stroke:${COBALT.deep};stroke-width:1"/><circle r="69.500" style="fill:none;stroke:${COBALT.mid};stroke-width:2"/><g clip-path="url(#porcelain-well)">${put(CANAL, 0, 0, 0.68)}</g></g>` +
    `<circle r="70.500" style="fill:none;stroke:url(#porcelain-wellshade);stroke-width:7"/></g>`
  );
}

/** What a page with a plate on it needs: the plate's shadows, and the edge of its picture. */
const platePaint = () =>
  rad('porcelain-plateshade', [
    [0.86, '#27437f', 0.3],
    [1, '#27437f', 0],
  ]) +
  lin(
    'porcelain-wellshade',
    [
      [0.1, '#27437f', 0.2],
      [0.5, '#27437f', 0],
      [0.9, '#ffffff', 0.9],
    ],
    [0.2, 0, 0.8, 1]
  ) +
  '<clipPath id="porcelain-well"><circle r="68"/></clipPath>';

/**
 * The sails of the mill on a plate whose rim is R from (cx, cy), going round once in `secs`. solid:
 * how strong they are; cls: the class that turns them.
 */
const millSails = (cx, cy, R, solid, secs, cls = 'porcelain-sails') => {
  const k = (R / 100) * 0.68 * 1.15;
  const s = k * 84;
  return sprite(
    cls,
    cx + R * 0.0068 * 45 - s / 2,
    cy + R * 0.0068 * (30 - 48 * 1.15) - s / 2,
    s,
    s,
    '-42 -42 84 84',
    `<g style="opacity:${solid}">${MILL_SAILS}</g>`,
    { '--d': `${secs}s` }
  );
};

/** A wall of tiles from `top` down to `H`: `n` across `W` px, each painted. */
function tileWall(W, H, top, n) {
  const T = W / n;
  const rows = Math.ceil((H - top) / T - 0.01);
  let tiles = `<rect x="0" y="${fx(top)}" width="${fx(W)}" height="${fx(H - top)}" style="fill:#f8fafd"/>`;
  let [grout, light] = ['', ''];
  for (let row = 0; row < rows; row++) {
    const y = top + row * T;
    grout += `M0 ${fx(y)}H${fx(W)}`;
    for (let c = 0; c < n; c++) {
      tiles += `<g transform="translate(${fx(c * T)} ${fx(y)})">${paintedTile(T, c + row * 3)}</g>`;
      light += `M${fx((c + 0.03) * T)} ${fx(y + T * 0.93)}V${fx(y + T * 0.03)}H${fx((c + 0.93) * T)}`;
    }
  }
  for (let c = 0; c <= n; c++) grout += `M${fx(c * T)} ${fx(top)}V${fx(H)}`;
  return `${tiles}<path d="${grout}" style="stroke:#a9b8d3;stroke-width:${fx(T * 0.018)}"/><path d="${light}" style="fill:none;stroke:#fff;stroke-width:${fx(T * 0.012)}"/>`;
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
    // the next number (this way of making them is called mulberry32)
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
/**
 * An ellipse as path data (its middle, its radii, and how far it's turned, in
 * degrees). Many of one colour can then be a single <path>, which a phone
 * shows much sooner than hundreds of little elements.
 */
function oval(cx, cy, rx, ry, turn = 0) {
  const x = rx * Math.cos((turn * Math.PI) / 180);
  const y = rx * Math.sin((turn * Math.PI) / 180);
  const arc = `A${fx(rx)} ${fx(ry)} ${fx(turn)} 1 1 `;
  return `M${fx(cx - x)} ${fx(cy - y)}${arc}${fx(cx + x)} ${fx(cy + y)}${arc}${fx(cx - x)} ${fx(cy - y)}Z`;
}
/**
 * A <div> of a scene, as HTML (porcelain.css places it absolutely). `cls`: its classes;
 * `vars`: what goes in its style attribute, CSS properties (left, width...) and the variables its
 * animation reads (--d, --delay...); `inner`: what's in it.
 */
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
function put(inner, x, y, sx, sy = sx) {
  return `<g transform="translate(${fx(x)} ${fx(y)}) scale(${+sx.toFixed(4)} ${+sy.toFixed(4)})">${inner}</g>`;
}
/** A small picture as its own element: its top left at (x, y), w wide and h tall, the SVG in a `box` viewBox. */
const sprite = (cls, x, y, w, h, box, inner, vars = {}) =>
  el(
    cls,
    { left: `${fx(x)}px`, top: `${fx(y)}px`, width: `${fx(w)}px`, height: `${fx(h)}px`, ...vars },
    `<svg viewBox="${box}" style="width:100%;height:100%">${inner}</svg>`
  );
/**
 * A colour gradient for <defs>, from (x1, y1) to (x2, y2) in parts of the
 * shape: straight down it, unless told otherwise. stops: [offset 0-1, colour,
 * opacity (1 if left out)] each.
 */
const lin = (id, stops, [x1, y1, x2, y2] = [0, 0, 0, 1]) =>
  `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${gradientStops(stops)}</linearGradient>`;
/** A round colour gradient for <defs>: its middle at (cx, cy) and its reach r, in parts of the shape. */
const rad = (id, stops, cx = 0.5, cy = 0.5, r = 0.5) =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${gradientStops(stops)}</radialGradient>`;
/** The stops of a gradient: [offset, colour, opacity] each. */
const gradientStops = (stops) =>
  stops
    .map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}"${a < 1 ? ` stop-opacity="${a}"` : ''}/>`)
    .join('');
/** A point `d` away from (x, y) in direction `a` (degrees, 0 is up, clockwise). */
const go = (x, y, a, d) => [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];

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
  { id: 'windmill', name: { en: 'Windmill', es: 'Molino de viento' }, draw: (s) => windmill(s) },
  {
    id: 'tiles',
    name: { en: 'Painted tiles', es: 'Azulejos pintados' },
    fills: true,
    wide: true,
    draw: (w, h) => wallOfTiles(w, h),
  },
  { id: 'swallow', name: { en: 'Swallow', es: 'Golondrina' }, draw: (s) => swallow(s) },
  { id: 'peony', name: { en: 'Peony', es: 'Peonía' }, draw: (s) => peonyFlower(s) },
  { id: 'vine', name: { en: 'Vine', es: 'Enredadera' }, fills: true, draw: (w, h) => climbingVine(w, h) },
  { id: 'boat-tile', name: { en: 'Ship tile', es: 'Azulejo del barco' }, draw: (s) => tile(s, 2) },
  { id: 'tulip-tile', name: { en: 'Tulip tile', es: 'Azulejo de los tulipanes' }, draw: (s) => tile(s, 1) },
  { id: 'bird-tile', name: { en: 'Bird tile', es: 'Azulejo del pájaro' }, draw: (s) => tile(s, 3) },
  {
    id: 'rim',
    name: { en: 'Scalloped rim', es: 'Borde festoneado' },
    fills: true,
    wide: true,
    draw: (w, h) => rim(w, h),
  },
  { id: 'heron-tile', name: { en: 'Heron tile', es: 'Azulejo de la garza' }, draw: (s) => tile(s, 4) },
  { id: 'fish-tile', name: { en: 'Fish tile', es: 'Azulejo del pez' }, draw: (s) => tile(s, 5) },
  { id: 'cottage-tile', name: { en: 'Cottage tile', es: 'Azulejo de la casita' }, draw: (s) => tile(s, 6) },
  { id: 'leaf', name: { en: 'Leaf', es: 'Hoja' }, draw: (s) => leaf(s) },
  {
    id: 'great-flower',
    name: { en: 'Great blue flower', es: 'Gran flor azul' },
    draw: (s) => greatFlower(s),
  },
];
