/*! Lavender, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// Provence in summer: clouds, hills with a farmhouse between two cypresses,
// rows of lavender running to the horizon, tall stalks swaying in front, and
// bees. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and lavender.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="lavender.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, bee } from './lavender.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = bee(160); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, lavenderPlant, tallLavender, bee, farm,
// cypressTree, field, hillsAndTrees, cloud, bud, budsOnTheWind.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(50), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="lavender lavender-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px">${drawing}</div>`,
    n
  );
}

/** Lavender: Provence: clouds, hills with a farmhouse and cypresses, and rows of lavender running to the horizon. */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const hz = H * 0.44; // the horizon
  let art =
    `<defs><radialGradient id="lavender-sun" cx="${fx(W * 0.82)}" cy="${fx(H * 0.08)}" r="${fx(Math.max(W, H) * 0.55)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff4d6" stop-opacity=".9"/><stop offset="1" stop-color="#fff4d6" stop-opacity="0"/></radialGradient></defs>` +
    `<rect width="${fx(W)}" height="${fx(H)}" style="fill:url(#lavender-sun)"/>`;
  // a few clouds, one in each quarter of the sky
  for (let i = 0; i < 4; i++)
    art += softCloud(
      (W * (i + between(r, 0.2, 0.8))) / 4,
      H * (i % 2 ? between(r, 0.2, 0.29) : between(r, 0.07, 0.15)),
      M * between(r, 0.24, 0.42)
    );
  // hills in the distance, then nearer, olive ones with a farmhouse between two cypresses
  const w = M * 0.13;
  const x = W * between(r, 0.68, 0.8);
  const y = hz - M * 0.006;
  art +=
    `<path d="${hills(r, W, hz - M * 0.06, M * 0.035, H)}" style="fill:#b7b2d9"/>` +
    `<path d="${hills(r, W, hz - M * 0.015, M * 0.02, H)}" style="fill:#aab49a"/>` +
    cypress(x - w * 0.35, y, w * 0.97) +
    cypress(x + w * 1.2, y, w * 0.8) +
    farmhouse(x, y, w) +
    treeLine(r, W, hz, M, x + w / 2, w * 1.05) +
    lavenderField(r, W, H, hz, M, W * between(r, 0.4, 0.6));
  let h = el('lavender-glow', { background: 'linear-gradient(#c0d0ef, #e6e2f4 40%, #fbe9dc)' }) + screen(art);
  // a ripple of light running through the rows now and then, as the breeze passes
  h += el('lavender-ripple', {
    top: `${fx(hz + (H - hz) * 0.15)}px`,
    width: `${fx(M * 0.7)}px`,
    height: `${fx((H - hz) * 0.7)}px`,
    '--d': '13s',
  });
  // tall lavender along the bottom, swaying
  for (let gi = 0; gi < 5; gi++) {
    const gw = W * 0.34;
    const gh = M * 0.3;
    h += el(
      'lavender-blades',
      {
        left: `${fx(gi * W * 0.22 - W * 0.06)}px`,
        width: `${fx(gw)}px`,
        height: `${fx(gh)}px`,
        '--d': `${fx(between(r, 3.6, 5))}s`,
        '--delay': `${fx(-gi * 0.7)}s`,
      },
      `<svg width="100%" height="100%" style="overflow:visible">${lavenderStalks(r, gw, gh, 14)}</svg>`
    );
  }
  // bees wandering about
  for (let i = 0; i < 3; i++) {
    h += el(
      'lavender-shape lavender-float',
      {
        left: `${fx(between(r, 8, 82))}%`,
        top: `${fx(between(r, 48, 80))}%`,
        width: '6cqmin',
        height: '4.5cqmin',
        '--dx': `${fx(between(r, -26, 26))}cqmin`,
        '--dy': `${fx(between(r, -16, 6))}cqmin`,
        ...{ '--d': `${fx(between(r, 6, 10))}s`, '--delay': `${fx(-r() * 10)}s` },
      },
      `<div class="lavender-bee" style="transform:scaleX(${i % 2 ? -1 : 1})">${BEE}</div>`
    );
  }
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. Bees spiral up out
 * of the field, and lavender buds blow across on a gust.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.lavender-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 3);
  const layer = document.createElement('div');
  layer.className = 'lavender-win';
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

/** Win: bees spiral up out of the field and lavender buds blow across. */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  let h = '';
  for (let i = 0; i < 44; i++) {
    const s = between(r, 1.8, 3.6);
    const t0 = r() * 360;
    h += el(
      'lavender-gust',
      {
        top: `${fx(between(r, 0, 95))}%`,
        width: `${fx(s)}cqmin`,
        height: `${fx(s)}cqmin`,
        '--dy': `${fx(between(r, -30, 10))}cqh`,
        '--t': `${fx(r() * 1.9)}s`,
        '--d': `${fx(between(r, 1.4, 2.4))}s`,
      },
      el(
        'lavender-tumble',
        {
          '--sx': '1.5cqmin',
          '--r0': deg(t0),
          '--r1': deg(t0 + 320),
          '--sd': `${fx(between(r, 0.35, 0.7))}s`,
          '--sdelay': '0s',
        },
        BUD
      )
    );
  }
  for (let i = 0; i < 9; i++) {
    const s = M * between(r, 0.06, 0.08);
    h += el(
      'lavender-swirl',
      {
        left: `${fx(W * between(r, 0.1, 0.9))}px`,
        top: `${fx(H * between(r, 0.6, 0.95))}px`,
        '--dx': `${fx(between(r, -20, 20))}cqw`,
        '--t': `${fx(r() * 1.2)}s`,
        '--d': `${fx(between(r, 2.2, 3))}s`,
      },
      el(
        'lavender-orbit',
        { '--od': `${fx(between(r, 0.8, 1.3))}s`, '--rad': `${fx(M * between(r, 0.04, 0.09))}px` },
        `<div class="lavender-bee" style="width:${fx(s)}px;height:${fx(s * 0.75)}px;margin-top:${fx(-s * 0.37)}px">${BEE}</div>`
      )
    );
  }
  return h;
}

// ---------------- one thing at a time ----------------

/** A few stalks of lavender growing from one root, `size` px tall, swaying. Another `seed` colours their buds another way. */
export function lavenderPlant(size, seed = 5) {
  const r = seeded(seed);
  let stalks = '';
  // [how far it leans, how tall it is], in parts of the size, from the back to the front
  for (const [lean, tall] of [
    [-0.16, 0.88],
    [0.17, 0.9],
    [-0.33, 0.72],
    [0.34, 0.7],
    [0.01, 0.95],
    [-0.23, 0.56],
    [0.25, 0.54],
    [-0.07, 0.68],
    [0.1, 0.66],
  ])
    stalks += lavenderStalk(
      r,
      size * (0.5 + lean * 0.14),
      size * 0.99,
      size * tall,
      size * lean,
      size * 0.0175
    );
  return box(
    size,
    size,
    el(
      'lavender-lean',
      { left: '0', top: '0', width: `${fx(size)}px`, height: `${fx(size)}px` },
      `<svg width="100%" height="100%">${stalks}</svg>`
    )
  );
}

/** Lavender standing in a row and swaying, along the bottom of a box of `w` x `h` px. */
export function tallLavender(w, h) {
  const r = seeded(9);
  const tall = Math.min(h * 0.9, w * 1.1);
  const n = Math.max(2, Math.round(w / (tall * 0.42)));
  const wide = w / n;
  let stalks = '';
  for (let i = -1; i <= n; i++)
    stalks += el(
      'lavender-blades',
      {
        left: `${fx(i * wide)}px`,
        width: `${fx(wide * 1.4)}px`,
        height: `${fx(tall)}px`,
        '--d': `${fx(between(r, 3.6, 5))}s`,
        '--delay': `${fx(-i * 0.7)}s`,
      },
      `<svg width="100%" height="100%" style="overflow:visible">${lavenderStalks(r, wide * 1.4, tall, 7, tall * 0.0155)}</svg>`
    );
  return box(w, h, stalks, 'lavender-cut');
}

/** A bee, `size` px across, hovering with its wings buzzing. */
export const bee = (size) =>
  box(
    size,
    size,
    el(
      'lavender-hover',
      {
        left: `${fx(size * 0.02)}px`,
        top: `${fx(size * 0.14)}px`,
        width: `${fx(size * 0.96)}px`,
        height: `${fx(size * 0.72)}px`,
      },
      `<div class="lavender-bee">${BEE}</div>`
    )
  );

/** The farmhouse between its two cypresses, `size` px across. */
export const farm = (size) => {
  const w = size * 0.6;
  const x = (size - w * 0.95) / 2;
  const y = size * 0.78;
  return box(
    size,
    size,
    screen(
      `<ellipse cx="${fx(size / 2)}" cy="${fx(y)}" rx="${fx(size * 0.49)}" ry="${fx(size * 0.035)}" style="fill:#aab49a"/>` +
        cypress(x - w * 0.22, y, w * 0.97) +
        cypress(x + w * 1.16, y, w * 0.8) +
        farmhouse(x, y, w)
    )
  );
};

/** A cypress, `size` px tall. */
export const cypressTree = (size) => box(size, size, screen(cypress(size / 2, size * 0.98, size * 0.96)));

/** The field running to the horizon, with hills behind it, filling a box of `w` x `h` px. */
export function field(w, h) {
  const r = seeded(50);
  const hz = h * 0.34;
  const M = Math.min(w, h * 1.6);
  return box(
    w,
    h,
    screen(
      `<path d="${hills(r, w, hz - M * 0.06, M * 0.035, h)}" style="fill:#b7b2d9"/>` +
        `<path d="${hills(r, w, hz - M * 0.015, M * 0.02, h)}" style="fill:#aab49a"/>` +
        treeLine(r, w, hz, M) +
        lavenderField(r, w, h, hz, M, w * 0.46)
    ),
    'lavender-cut'
  );
}

/** Hills with a line of trees at their foot, filling a box of `w` x `h` px. Another `seed` makes other ones. */
export function hillsAndTrees(w, h, seed = 11) {
  const r = seeded(seed);
  const up = Math.min(w, h * 1.3); // (what their heights are parts of)
  const y = h * 0.76;
  return box(
    w,
    h,
    screen(
      `<path d="${hills(r, w, y - up * 0.3, up * 0.08, h)}" style="fill:#cbc5e4"/>` +
        `<path d="${hills(r, w, y - up * 0.18, up * 0.07, h)}" style="fill:#b7b2d9"/>` +
        `<path d="${hills(r, w, y - up * 0.05, up * 0.025, h)}" style="fill:#aab49a"/>` +
        treeLine(r, w, y, up * 3) +
        `<rect y="${fx(y)}" width="${fx(w)}" height="${fx(h - y)}" style="fill:#bcc6a8"/>`
    ),
    'lavender-cut'
  );
}

/** A cloud, `size` px across, drifting to and fro. */
export const cloud = (size) =>
  box(
    size,
    size,
    el(
      'lavender-drift',
      { left: '0', top: '0', width: `${fx(size)}px`, height: `${fx(size)}px` },
      `<svg width="100%" height="100%">${softCloud(size / 2, size * 0.54, size * 0.92)}</svg>`
    )
  );

/** One lavender bud, `size` px tall. */
export const bud = (size) =>
  box(size, size, `<div class="lavender-one" style="width:${fx(size)}px;height:${fx(size)}px">${BUD}</div>`);

/** Buds blowing past, across a box of `w` x `h` px. */
export function budsOnTheWind(w, h) {
  const r = seeded(6);
  const n = Math.round(7 + (4 * Math.max(w, h)) / Math.min(w, h));
  let out = '';
  for (let i = 0; i < n; i++) {
    const size = between(r, 9, 15);
    const from = r() * 360;
    const d = between(r, 5, 8);
    out += el(
      'lavender-blow',
      {
        top: `${fx((i + r()) * (96 / n))}cqh`,
        width: `${fx(size)}cqmin`,
        height: `${fx(size)}cqmin`,
        '--dy': `${fx(between(r, -22, 10))}cqh`,
        '--r0': deg(from),
        '--r1': deg(from + 400),
        '--d': `${fx(d)}s`,
        '--delay': `${fx(-((i * 0.618) % 1) * d)}s`,
      },
      BUD
    );
  }
  return box(w, h, out, 'lavender-cut');
}

// ---------------- how they're drawn ----------------

const LAV = { deep: '#5b3d9a', mid: '#7d5fc2', light: '#a487de', pale: '#c8b5ee', stem: '#7f9270' };

/** A stalk of lavender from its foot at (x, y), `tall` px high and leaning `lean` px over: a thin stem and a spike of buds, each `bud` px or so. */
function lavenderStalk(r, x, y, tall, lean, bud) {
  const [tx, ty] = [x + lean, y - tall];
  let g = `<path d="M${fx(x)} ${fx(y)}Q${fx(x + lean * 0.3)} ${fx(y - tall * 0.5)} ${fx(tx)} ${fx(ty)}" style="fill:none;stroke:${LAV.stem};stroke-width:${fx(Math.max(1, bud * 0.6))};stroke-linecap:round"/>`;
  // two narrow leaves low down
  for (const side of [-1, 1]) {
    const [lx, ly] = [x + lean * 0.12, y - tall * between(r, 0.1, 0.26)];
    const long = tall * between(r, 0.16, 0.24);
    g += `<path d="M${fx(lx)} ${fx(ly)}Q${fx(lx + side * long * 0.16)} ${fx(ly - long * 0.7)} ${fx(lx + side * long * 0.42)} ${fx(ly - long)}Q${fx(lx + side * long * 0.42)} ${fx(ly - long * 0.4)} ${fx(lx)} ${fx(ly)}Z" style="fill:#8fa37c"/>`;
  }
  // the spike: little buds in pairs, smaller towards the tip
  const spike = tall * between(r, 0.28, 0.38);
  const buds = { [LAV.deep]: '', [LAV.mid]: '', [LAV.light]: '' }; // (the light ones in front)
  const n = 9;
  for (let k = 0; k < n; k++) {
    const t = k / (n - 1);
    // this far down the stem, on its curve, and which way it leans there
    const u = (t * spike) / tall;
    const bx = (1 - u) * (1 - u) * tx + 2 * u * (1 - u) * (x + lean * 0.3) + u * u * x;
    const by = ty + t * spike;
    const tilt = Math.atan((lean * (1.4 - 0.8 * u)) / tall);
    const s = (0.88 + t) * bud;
    for (const side of [-1, 1])
      buds[pick(r, [LAV.mid, LAV.light, LAV.deep, LAV.mid])] += oval(
        bx + Math.cos(tilt) * side * s * 0.7,
        by + Math.sin(tilt) * side * s * 0.7,
        s * 0.75,
        s * 1.15,
        (tilt * 180) / Math.PI + side * 25
      );
  }
  buds[LAV.light] += oval(tx, ty - bud, bud * 0.5, bud * 0.9); // (and one at the tip)
  for (const [color, d] of Object.entries(buds)) g += `<path d="${d}" style="fill:${color}"/>`;
  return g;
}

/** n lavender stalks standing in a w x h box, their feet along the bottom, with buds `bud` px or so. */
function lavenderStalks(r, w, h, n, bud = w * 0.009) {
  let g = '';
  // (one in each of n strips, so there are no gaps)
  for (let i = 0; i < n; i++)
    g += lavenderStalk(
      r,
      ((i + r()) / n) * w,
      h,
      h * between(r, 0.55, 1),
      between(r, -h * 0.1, h * 0.1),
      bud
    );
  return g;
}

/** A bee (wings in their own layer, buzzing). */
const BEE =
  '<svg viewBox="-12 -9 24 18">' +
  '<ellipse cx="1" cy="1" rx="7.5" ry="5" style="fill:#f2c23a"/>' +
  '<path d="M7.6.2 11.2 1.7 7.6 2.8Z" style="fill:#3b2b18"/>' +
  '<path d="M-1.6-3.7C-2.8-1-2.8 3-1.6 5.7L.2 5.95C-1 3-1-1 .2-3.95ZM2.4-3.9C1.2-1 1.2 3 2.4 5.9L4.2 5.5C3 3 3-1 4.2-3.5ZM6-2.7C5-.5 5 2.5 6 4.7L7.2 3.8C6.6 2.3 6.6-.3 7.2-1.8Z" style="fill:#3b2b18"/>' +
  '<circle cx="-7" cy="0" r="3.4" style="fill:#3b2b18"/><circle cx="-8.2" cy="-.6" r=".9" style="fill:#fff"/>' +
  '<path d="M-8.6-2.6-10.6-6M-6.6-3-7.4-6.6" style="stroke:#3b2b18;stroke-width:.8;stroke-linecap:round"/>' +
  '</svg>' +
  '<i class="lavender-beewings"><svg viewBox="-12 -9 24 18"><ellipse cx="-1" cy="-5.5" rx="4.2" ry="3" style="fill:#e9f1ff;fill-opacity:.8;stroke:#9fb0c9;stroke-width:.5"/><ellipse cx="3" cy="-5" rx="3.4" ry="2.4" style="fill:#e9f1ff;fill-opacity:.7;stroke:#9fb0c9;stroke-width:.5"/></svg></i>';

/** A lavender bud (for the win's gust). */
const BUD = `<svg viewBox="-10 -10 20 20"><ellipse rx="4" ry="8" style="fill:${LAV.mid}"/><ellipse cx="-1" cy="-2" rx="1.6" ry="4" style="fill:${LAV.pale};fill-opacity:.7"/></svg>`;

/** A soft line of hills across the width, its top near `base`. */
function hills(r, W, base, amp, H) {
  let d = `M0 ${fx(H)}V${fx(base)}`;
  const n = 5;
  let py = base;
  for (let i = 1; i <= n; i++) {
    const x = (i / n) * W;
    const y = base + between(r, -amp, amp);
    d += `Q${fx(x - W / n / 2)} ${fx(Math.min(py, y) - amp * between(r, 0.2, 0.9))} ${fx(x)} ${fx(y)}`;
    py = y;
  }
  return d + `V${fx(H)}Z`;
}

/** A soft cloud `w` px wide, its middle at (x, y): white puffs over their own shade. */
function softCloud(x, y, w) {
  const puffs = [
    [-0.33, 0.02, 0.16, 0.08],
    [-0.15, -0.04, 0.18, 0.13],
    [0.08, -0.08, 0.2, 0.17],
    [0.3, -0.01, 0.17, 0.1],
    [0, 0.05, 0.4, 0.07],
  ];
  /** Every puff at once, `k` of its size and `up` px higher. */
  const all = (k, up, c) =>
    `<g style="fill:${c}">${puffs.map(([px, py, rx, ry]) => `<ellipse cx="${fx(x + px * w)}" cy="${fx(y + py * w - up)}" rx="${fx(rx * w * k)}" ry="${fx(ry * w * k)}"/>`).join('')}</g>`;
  return `<g style="opacity:.8">${all(1, 0, '#dcd7ee')}${all(0.95, w * 0.018, '#fff')}</g>`;
}

/** A cypress: narrow, dark and pointed, its foot at (x, y), `h` px tall. */
const cypress = (x, y, h) => {
  const w = h * 0.105;
  /** Its outline, or only the part right of `from` (the side in the shade). */
  const side = (from) =>
    `M${fx(x)} ${fx(y - h)}C${fx(x + w * 0.9)} ${fx(y - h * 0.62)} ${fx(x + w * 1.1)} ${fx(y - h * 0.26)} ${fx(x + w * 0.7)} ${fx(y - h * 0.08)}Q${fx(x + w * 0.5)} ${fx(y - h * 0.035)} ${fx(x)} ${fx(y - h * 0.035)}Q${fx(x + from * w * 0.5)} ${fx(y - h * 0.035)} ${fx(x + from * w * 0.7)} ${fx(y - h * 0.08)}C${fx(x + from * w * 1.1)} ${fx(y - h * 0.26)} ${fx(x + from * w * 0.9)} ${fx(y - h * 0.62)} ${fx(x)} ${fx(y - h)}Z`;
  return (
    `<path d="M${fx(x)} ${fx(y - h * 0.06)}V${fx(y)}" style="stroke:#6d5642;stroke-width:${fx(w * 0.36)}"/>` +
    `<path d="${side(-1)}" style="fill:#5b7350"/><path d="${side(0.1)}" style="fill:#465a3f"/>`
  );
};

/** A farmhouse `w` px wide standing at (x, y): cream walls, terracotta roofs, a door and windows with shutters. */
function farmhouse(x, y, w) {
  const h = w * 0.42;
  /** A box from (a, b) to (c, d), in parts of the house's width and height, from its bottom left. */
  const part = (a, b, c, d, fill) =>
    `<rect x="${fx(x + a * w)}" y="${fx(y - d * h)}" width="${fx((c - a) * w)}" height="${fx((d - b) * h)}" style="fill:${fill}"/>`;
  /** A roof: four corners, the same way. */
  const roof = (points, fill) =>
    `<path d="M${points.map(([a, b]) => `${fx(x + a * w)} ${fx(y - b * h)}`).join('L')}Z" style="fill:${fill}"/>`;
  let windows = '';
  for (const a of [0.13, 0.38])
    windows += part(a - 0.045, 0.37, a + 0.145, 0.65, '#8aa3b8') + part(a, 0.37, a + 0.1, 0.65, '#5f7488');
  return (
    part(0.5, 1.3, 0.56, 1.62, '#d9c5a2') +
    part(0.49, 1.6, 0.57, 1.66, '#b9643f') +
    part(0, 0, 1, 0.72, '#efe1c6') +
    part(0, 0, 0.66, 1.02, '#f3e7cf') +
    part(0.62, 0, 1, 0.74, '#e4d2b2') +
    windows +
    part(0.74, 0, 0.87, 0.48, '#8a6a4a') +
    roof(
      [
        [-0.05, 1],
        [0.05, 1.45],
        [0.61, 1.45],
        [0.71, 1],
      ],
      '#c8714a'
    ) +
    roof(
      [
        [-0.05, 1],
        [-0.035, 1.07],
        [0.695, 1.07],
        [0.71, 1],
      ],
      '#a95935'
    ) +
    roof(
      [
        [0.58, 0.72],
        [0.66, 1.06],
        [0.95, 1.06],
        [1.05, 0.72],
      ],
      '#b9643f'
    )
  );
}

/** Round trees along a line at `y`, W px across; none within `clear` px of x. M sets their size. */
function treeLine(r, W, y, M, x = -1e4, clear = 0) {
  let g = '';
  for (let at = -10; at < W + 10; at += M * between(r, 0.03, 0.08)) {
    const tr = M * between(r, 0.01, 0.018);
    if (Math.abs(at - x) < clear) continue;
    g += `<ellipse cx="${fx(at)}" cy="${fx(y - tr * 0.6)}" rx="${fx(tr * 1.2)}" ry="${fx(tr)}" style="fill:#7d8f6c"/>`;
  }
  return g;
}

/**
 * A field of lavender from the horizon (hz) down to H: rows running to a point
 * on it (vx), each with a light side and a side in the shade, bushy edges, and
 * spikes of flowers standing up out of it. M sets how big those are near us.
 */
function lavenderField(r, W, H, hz, M, vx) {
  const deep = H - hz;
  const row = W / 3; // how wide a row is along the bottom
  /** Across a row's edge: t = 0 at the horizon, 1 at the bottom, where the edge is at xb. */
  const at = (xb, t) => vx + (xb - vx) * t;
  // what's painted in each colour: strips, the bushes along their edges, and the flowers by thickness
  const strips = { [LAV.mid]: '', [LAV.light]: '', [LAV.deep]: '' };
  const bushes = { [LAV.light]: '', [LAV.deep]: '' };
  const flowers = {};
  // (the outer rows are only seen far off, where they reach the sides of the window)
  for (let i = -24; i < 24; i++) {
    const L = vx + (i + 0.12) * row;
    const R = vx + (i + 0.88) * row;
    /** A strip from the point on the horizon to x0..x1 along the bottom. */
    const wedge = (x0, x1, c) =>
      (strips[c] += `M${fx(vx - 0.4)} ${fx(hz)}H${fx(vx + 0.4)}L${fx(x1)} ${fx(H)}H${fx(x0)}Z`);
    wedge(L, R, LAV.mid);
    wedge(L, L + (R - L) * 0.3, LAV.light);
    wedge(R - (R - L) * 0.22, R, LAV.deep);
    // bushes bulging over the soil, bigger as they come closer
    for (let k = 1; k <= 26; k++) {
      const t = Math.pow(k / 26, 1.6);
      const rr = 0.3 + t * M * 0.022;
      const y = hz + deep * t - rr * 0.3;
      for (const [edge, c] of [
        [at(L, t), LAV.light],
        [at(R, t), LAV.deep],
      ]) {
        if (edge < -rr || edge > W + rr) continue;
        const b = fx(rr * between(r, 0.8, 1.1));
        bushes[c] +=
          `M${fx(edge - b)} ${fx(y)}a${b} ${b} 0 1 0 ${fx(b * 2)} 0a${b} ${b} 0 1 0 ${fx(-b * 2)} 0Z`;
      }
    }
    // more flowers (and smaller) towards the horizon
    for (let k = 0; k < 90; k++) {
      const t = Math.pow(r(), 0.55);
      const x = at(L + (R - L) * r(), t);
      if (x < -10 || x > W + 10) continue;
      const len = 0.8 + t * M * 0.02;
      const look = `stroke:${pick(r, [LAV.deep, LAV.light, '#9276d6'])};stroke-width:${fx(0.5 + Math.round(t * 5) * 0.44)}`;
      flowers[look] =
        (flowers[look] || '') +
        `M${fx(x)} ${fx(hz + deep * t)}l${fx(between(r, -0.15, 0.15) * len)} ${fx(-len)}`;
    }
  }
  /** One path for everything in a colour. */
  const paint = (of, how) =>
    Object.entries(of)
      .map(([look, d]) => `<path d="${d}" style="${how(look)}"/>`)
      .join('');
  return (
    // the soil (in the distance the rows blur together, so the ground there is lavender too)
    `<defs><linearGradient id="lavender-soil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a82cc"/><stop offset=".3" stop-color="#9886b8"/><stop offset="1" stop-color="#8f80a6"/></linearGradient>` +
    `<linearGradient id="lavender-haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c3aee6" stop-opacity=".8"/><stop offset="1" stop-color="#c3aee6" stop-opacity="0"/></linearGradient></defs>` +
    `<rect y="${fx(hz)}" width="${fx(W)}" height="${fx(deep)}" style="fill:url(#lavender-soil)"/>` +
    paint(strips, (c) => `fill:${c}`) +
    paint(bushes, (c) => `fill:${c}`) +
    `<g style="fill:none;stroke-linecap:round">${paint(flowers, (look) => look)}</g>` +
    // haze over the far end
    `<rect y="${fx(hz - 1)}" width="${fx(W)}" height="${fx(deep * 0.26)}" style="fill:url(#lavender-haze)"/>`
  );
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
const fx = (n) => Math.round(n * 100) / 100;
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
/** One of a list, at random. */
const pick = (r, list) => list[Math.floor(r() * list.length)];
/** An SVG as big as the scene, drawn in its pixels. */
const screen = (inner, cls = 'lavender-full') =>
  `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="lavender ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#cfdaf3, #e9e4f5 55%, #fbece0)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'plant', name: { en: 'Lavender', es: 'Lavanda' }, draw: (s) => lavenderPlant(s) },
  { id: 'bee', name: { en: 'Bee', es: 'Abeja' }, draw: (s) => bee(s) },
  {
    id: 'field',
    name: { en: 'Lavender field', es: 'Campo de lavanda' },
    fills: true,
    wide: true,
    draw: (w, h) => field(w, h),
  },
  { id: 'farm', name: { en: 'Farmhouse', es: 'Casa de campo' }, draw: (s) => farm(s) },
  { id: 'cypress', name: { en: 'Cypress', es: 'Ciprés' }, draw: (s) => cypressTree(s) },
  { id: 'cloud', name: { en: 'Cloud', es: 'Nube' }, draw: (s) => cloud(s) },
  { id: 'bud', name: { en: 'Bud', es: 'Capullo' }, draw: (s) => bud(s) },
  {
    id: 'tall-lavender',
    name: { en: 'Tall lavender', es: 'Lavanda alta' },
    fills: true,
    wide: true,
    draw: (w, h) => tallLavender(w, h),
  },
  {
    id: 'hills',
    name: { en: 'Hills and trees', es: 'Colinas y árboles' },
    fills: true,
    draw: (w, h) => hillsAndTrees(w, h),
  },
  {
    id: 'buds',
    name: { en: 'Buds on the wind', es: 'Capullos al viento' },
    fills: true,
    draw: (w, h) => budsOnTheWind(w, h),
  },
];
