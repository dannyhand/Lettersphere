/*! Daylight, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A bright windy morning above the clouds: kites pulling at their strings, the
// sun turning its rays, clouds going by. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and daylight.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="daylight.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, kite } from './daylight.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = kite(200, 'delta'); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, sun, cloud, clouds, kite.

const COLOURS = {
  blue: '#3d6df2',
  gold: '#ffb020',
  red: '#f2605a',
  teal: '#22b8a6',
  white: '#ffffff',
  navy: '#27459f',
};

// ---------------- the whole background ----------------

/** Where the sun is in a scene of `W` x `H` px. */
const sunPlace = (W, H) => (W > H * 1.15 ? [W * 0.84, H * 0.2] : [W * 0.83, H * 0.13]);

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const r = seeded(11); // (the same numbers every time, so it always looks the same)
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const id = newId();
  const [sx, sy] = sunPlace(W, H);
  let h =
    CLOUD_PAINT(id) +
    `<div class="daylight-sky" style="background:radial-gradient(circle at ${fx(sx)}px ${fx(sy)}px, rgba(255, 226, 150, .85), rgba(255, 236, 190, .35) ${fx(M * 0.3)}px, transparent ${fx(M * 0.72)}px), linear-gradient(#a9c8ff, #cfe0ff 34%, #eaf1ff 66%, #fbfcff)"></div>` +
    sunAt(sx, sy, M * 0.15);

  // small clouds going by, far off: [x, y, length, how solid]
  const passing = wide
    ? [
        [0.14, 0.2, 0.3, 0.8],
        [0.5, 0.13, 0.22, 0.7],
        [0.68, 0.42, 0.26, 0.8],
        [0.3, 0.5, 0.2, 0.7],
      ]
    : [
        [0.2, 0.2, 0.42, 0.9],
        [0.7, 0.33, 0.36, 0.8],
        [0.12, 0.45, 0.4, 0.8],
        [0.72, 0.565, 0.5, 0.9],
      ];
  for (const [x, y, w, solid] of passing) h += cloudAt(r, W * x, H * y, M * w, solid, M, id);

  // the clouds below: one bank standing still, two in front of it sliding by
  const back = bank(r, W, H * 0.83, M, 0.32, `${id}far`);
  h += piece('', 0, H * 0.83 - M * 0.34, W, H * 0.17 + M * 0.34, back);

  // the kites: [x, y, size, tilt, shape, colours, the way the tail blows, where the string goes to (x)]
  const { blue, gold, red, teal, white, navy } = COLOURS;
  const kites = wide
    ? [
        [0.1, 0.34, 0.24, -16, 'diamond', [blue, gold, red], -1, 0.2],
        [0.93, 0.62, 0.22, 18, 'six', [red, white, gold], 1, 0.8],
        [0.24, 0.72, 0.17, 12, 'delta', [teal, gold, blue], 1, 0.3],
        [0.56, 0.3, 0.13, -10, 'delta', [blue, white, red], -1, 0.6],
        [0.05, 0.8, 0.12, 14, 'six', [gold, red, white], 1, 0.12],
      ]
    : [
        [0.17, 0.115, 0.25, -14, 'diamond', [blue, gold, red], 1, 0.4],
        [0.86, 0.485, 0.2, 16, 'six', [red, white, gold], -1, 0.62],
        [0.13, 0.535, 0.17, -12, 'delta', [teal, gold, blue], 1, 0.34],
        [0.94, 0.83, 0.15, 14, 'diamond', [gold, red, blue], -1, 0.8],
        [0.05, 0.82, 0.13, 12, 'six', [blue, white, gold], 1, 0.2],
        [0.55, 0.53, 0.09, -8, 'delta', [navy, blue, gold], -1, 0.5],
      ];
  // their strings, down to somewhere below the clouds
  let strings = '';
  for (const [x, y, , , , , , to] of kites)
    strings += `M${fx(W * x)} ${fx(H * y)}Q${fx(W * (x * 0.4 + to * 0.6))} ${fx(H * (y + (1 - y) * 0.45))} ${fx(W * to)} ${fx(H * 1.02)}`;
  h += piece('', 0, 0, W, H, `<path d="${strings}" style="stroke:#5f78b8;stroke-opacity:.36"/>`);

  const front = bank(r, W, H * 0.915, M, 0.36, `${id}near`);
  const near = bank(r, W, H, M, 0.38, `${id}near`);
  for (const [i, clouds] of [front, near].entries()) {
    const top = H * (i ? 1 : 0.915) - M * 0.38;
    h += piece('daylight-float', 0, top, W, H - top, clouds, {
      '--dx': `${fx((i ? 1 : -1) * M * 0.05)}px`,
      '--d': `${i ? 21 : 27}s`,
      '--delay': `${-i * 8}s`,
    });
  }
  for (const [x, y, s, tilt, shape, colours, blows] of kites)
    h += kiteAt(W * x, H * y, M * s, shape, colours, blows, 'daylight-kite', {
      '--tilt': `${tilt}deg`,
      '--dx': `${fx(M * between(r, -0.014, 0.014))}px`,
      '--dy': `${fx(M * between(r, -0.02, -0.012))}px`,
      '--d': `${fx(between(r, 2.6, 4))}s`,
      '--delay': `${fx(-r() * 6)}s`,
    });
  return `<div class="daylight daylight-scene" style="width:${fx(W)}px;height:${fx(H)}px">${h}</div>`;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. A flock
 * of kites goes up from below the clouds, and the sun flares.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.daylight-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 3);
  const layer = document.createElement('div');
  layer.className = 'daylight-win';
  layer.innerHTML = winDrawing(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight);
  scene.append(layer);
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
 * When a piece of the win sets off and how long it takes (seconds), moved to
 * the nearest beat: pieces that start and stop at the same moments are much
 * less work for a phone.
 */
function beat(start, secs) {
  const t = Math.round(start * 8) / 8;
  return { '--t': `${t}s`, '--d': `${Math.max(0.25, Math.round((start + secs) * 4) / 4 - t)}s` };
}

/** What the win adds to the scene: the sun's flare, and kites going up from below the clouds with their tails streaming. */
function winDrawing(r, W, H) {
  const M = Math.min(W, H);
  const [x, y] = sunPlace(W, H);
  const S = M * 0.95;
  let h = `<div class="daylight-flare" style="left:${fx(x - S / 2)}px;top:${fx(y - S / 2)}px;width:${fx(S)}px;height:${fx(S)}px"></div>`;
  const { blue, gold, red, teal, white } = COLOURS;
  const looks = [
    [blue, gold, red],
    [red, white, gold],
    [teal, gold, blue],
    [gold, red, blue],
    [blue, white, gold],
  ];
  for (let i = 0; i < 11; i++) {
    const size = M * between(r, 0.13, 0.24);
    const blows = r() < 0.5 ? -1 : 1;
    const at = W * ((i * 0.618 + r() * 0.1) % 1); // (spread about: no two in a row side by side)
    const kind = pick(r, ['diamond', 'delta', 'six']);
    h += kiteAt(at, H + size * 0.8, size, kind, pick(r, looks), blows, 'daylight-launch', {
      '--tilt': `${fx(between(r, -16, 16))}deg`,
      '--dx': `${fx(M * between(r, 0.1, 0.35) * -blows)}px`,
      '--up': `${fx(-H * between(r, 1.15, 1.4) - size)}px`,
      ...beat(0.02 + i * 0.09, between(r, 2.5, 3.1)),
    });
  }
  return h;
}

// ---------------- one thing at a time ----------------

/** The sun, `size` px across, its rays turning. */
export const sun = (size) => box(size, size, sunAt(size / 2, size / 2, size / 2));

/** A small cloud in a square of `size` px, drifting from side to side. Another `seed` gives another cloud. */
export function cloud(size, seed = 4) {
  const id = newId();
  return box(
    size,
    size,
    CLOUD_PAINT(id) + cloudAt(seeded(seed), size * 0.47, size * 0.6, size * 0.78, 1, size * 0.4, id)
  );
}

/** Clouds from above, filling the lower part of a box of `w` x `h` px: banks of them sliding past each other. */
export function clouds(w, h, seed = 11) {
  const r = seeded(seed);
  const id = newId();
  const M = Math.min(h * 1.15, w); // (what the clouds' sizes are parts of)
  const top = h * 0.62; // where the furthest bank stands, and how many there are in front of it
  const n = Math.max(2, Math.round((h * 1.06 - top) / (M * 0.2)));
  let out = CLOUD_PAINT(id) + piece('', 0, 0, w, h, bank(r, w, top, M, 0.36, `${id}far`));
  for (let i = 1; i <= n; i++)
    out += piece(
      'daylight-float',
      0,
      0,
      w,
      h,
      bank(r, w, top + ((h * 1.06 - top) * i) / n, M, 0.38, `${id}near`),
      {
        '--dx': `${fx((i % 2 ? -1 : 1) * M * 0.05)}px`,
        '--d': `${30 - (i / n) * 9}s`,
        '--delay': `${-i * 5}s`,
      }
    );
  return box(w, h, out, 'daylight-cut');
}

/**
 * A kite and its tail in a square of `size` px, pulling about in the wind.
 * shape: 'diamond', 'delta' or 'six'; colours: three of them, for the sail;
 * blows: the way its tail goes, 1 to the right or -1 to the left.
 */
export function kite(
  size,
  shape = 'diamond',
  colours = [COLOURS.blue, COLOURS.gold, COLOURS.red],
  blows = 1
) {
  const S = size * 0.47;
  const [x, y] = [size * (0.5 - 0.09 * blows), size * 0.24];
  return box(
    size,
    size,
    kiteAt(x, y, S, shape, colours, blows, 'daylight-kite', {
      '--tilt': `${-8 * blows}deg`,
      '--dx': `${fx(S * 0.05 * blows)}px`,
      '--dy': `${fx(-S * 0.07)}px`,
      '--d': '3.4s',
    })
  );
}

// ---------------- how they're drawn ----------------

/** The sun at (x, y): its rays reach `R` px. */
function sunAt(x, y, R) {
  const id = newId();
  let rays = '';
  for (let i = 0; i < 16; i++) {
    const w = i % 2 ? 2.6 : 3.6; // (long and short, by turns)
    rays += `<path d="M${-w} -56L0 ${i % 2 ? -78 : -96}L${w} -56Z" transform="rotate(${i * 22.5})" style="fill:#ffc548;fill-opacity:.8"/>`;
  }
  const at = [x - R, y - R, R * 2, R * 2];
  const face = `<defs><radialGradient id="${id}"><stop offset="0" stop-color="#fff6d8"/><stop offset=".55" stop-color="#ffe08a"/><stop offset="1" stop-color="#ffc244"/></radialGradient></defs><circle r="46" style="fill:url(#${id})"/>`;
  return (
    piece('daylight-spin', ...at, rays, { '--d': '90s' }, '-100 -100 200 200') +
    piece('', ...at, face, {}, '-100 -100 200 200')
  );
}

/** What clouds are painted with, for the drawings after it: near ones (`id`near) and ones further off (`id`far). */
const CLOUD_PAINT = (id) =>
  `<svg class="daylight-paint"><defs>` +
  `<radialGradient id="${id}near" cx=".38" cy=".26" r=".82"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="#fbfcff"/><stop offset="1" stop-color="#c6d6f8"/></radialGradient>` +
  `<radialGradient id="${id}far" cx=".4" cy=".3" r=".78"><stop offset="0" stop-color="#f3f7ff"/><stop offset=".45" stop-color="#e6eefe"/><stop offset="1" stop-color="#c3d4f8"/></radialGradient>` +
  `</defs></svg>`;

/**
 * A fair-weather cloud, w long and about h high, sitting on (0, 0): puffs,
 * biggest near the middle, each lit from the upper left. paint: the id of what
 * they're painted with (CLOUD_PAINT).
 */
function puffs(r, w, h, paint) {
  const n = Math.max(6, Math.round((w / h) * 4.2));
  const list = [];
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const hump = Math.sin(Math.PI * t) ** 0.7;
    const R = h * (0.2 + 0.3 * hump) * between(r, 0.8, 1.2);
    list.push([(t - 0.5) * w * 0.9, -h * hump * between(r, 0.12, 0.62), R]);
  }
  list.sort((a, b) => a[1] - b[1]); // (the lower ones in front)
  return list
    .map(([x, y, R]) => `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(R)}" style="fill:url(#${paint})"/>`)
    .join('');
}

/** A small cloud `w` px long at (x, y), going slowly back and forth. solid: how solid it looks (0 to 1). M: how far it goes. */
function cloudAt(r, x, y, w, solid, M, id) {
  const shape = `<g style="opacity:${solid}">${puffs(r, w, w * 0.3, `${id}near`)}</g>`;
  const dx = M * between(r, 0.12, 0.2);
  const d = 24 + r() * 12;
  return piece(
    'daylight-float',
    x - w * 0.6,
    y - w * 0.4,
    w * 1.2,
    w * 0.5,
    shape,
    { '--dx': `${fx(dx)}px`, '--d': `${fx(d)}s`, '--delay': `${fx(-r() * d)}s` },
    [-w * 0.6, -w * 0.4, w * 1.2, w * 0.5].map(fx).join(' ')
  );
}

/** A bank of big clouds across `W` px, standing about `y` px down, each `M` * `s` px high. Drawn in the scene's own pixels. */
function bank(r, W, y, M, s, paint) {
  const n = Math.max(3, Math.round(W / (M * 0.55)));
  let b = '';
  for (let i = 0; i <= n; i++) {
    const [x, dy] = [(W * (i + between(r, -0.2, 0.2))) / n, M * between(r, -0.03, 0.03)];
    b += `<g transform="translate(${fx(x)} ${fx(y + dy)})">${puffs(r, M * between(r, 0.7, 0.95), M * s, paint)}</g>`;
  }
  return b;
}

const SPAR = 'stroke:#fff;stroke-width:2.6;stroke-opacity:.75'; // a kite's sticks
const SHADE = '#0b1c4a;fill-opacity:.12'; // the half of a kite turned from the sun
// The kites' sails, drawn about (0, 0), some 170 high. Each: [how far below the
// middle its tail is tied on, what draws it in three colours].
const SAILS = {
  diamond: [
    92,
    (a, b) =>
      shape('0,-84 0,-14 -60,-14', a) +
      shape('0,-84 60,-14 0,-14', b) +
      shape('-60,-14 0,-14 0,92', b) +
      shape('0,-14 60,-14 0,92', a) +
      shape('0,-84 60,-14 0,92 0,-14', SHADE) +
      `<path d="M0 -84V92M-60 -14H60" style="${SPAR}"/>`,
  ],
  delta: [
    68,
    (a, b, c) =>
      shape('0,-58 -104,44 0,26 104,44', a) +
      shape('-35,-24 -62,3 -22,30 0,26 22,30 62,3 35,-24 0,4', b) +
      shape('-26,30 0,70 26,30 0,26', c) +
      shape('0,-58 104,44 0,26', SHADE) +
      `<path d="M0 -58V68M0 -58L-104 44M0 -58L104 44" style="${SPAR}"/>`,
  ],
  six: [
    80,
    (a, b, c) =>
      shape('0,-80 56,-40 56,40 0,80 -56,40 -56,-40', a) +
      `<circle r="36" style="fill:${b}"/><circle r="17" style="fill:${c}"/>` +
      shape('0,-80 56,-40 56,40 0,80', SHADE) +
      `<path d="M0 -80V80M-56 -40H56M-56 40H56" style="${SPAR}"/>`,
  ],
};
/** A flat shape with these corners, in this colour. */
const shape = (corners, colour) => `<polygon points="${corners}" style="fill:${colour}"/>`;

/**
 * A kite's ribbon tail, tied on at (0, 0) and blowing down to one side (L: 1
 * right, -1 left), with bows along it.
 */
function tail([a, b, c], L) {
  let bows = '';
  // (each is on the ribbon, and across it: [x, y, how it's turned])
  for (const [i, [x, y, turn]] of [
    [0, 40, 15],
    [24, 92, -44],
    [51, 130, 4],
    [36, 178, 8],
    [71, 218, -58],
  ].entries())
    bows += `<path d="M0 0L-13 -8V8ZM0 0L13 -8V8Z" transform="translate(${x * L} ${y}) rotate(${turn * L})" style="fill:${i % 2 ? c : b}"/>`;
  return `<path d="M0 0C${18 * L} 26 ${-20 * L} 48 ${10 * L} 78S${66 * L} 118 ${42 * L} 160S${70 * L} 214 ${104 * L} 236" style="stroke:${a};stroke-width:3"/>${bows}`;
}

/**
 * A kite at (x, y), `S` px across, its tail swinging and blowing to one side
 * (blows: 1 right, -1 left). cls and vars: how the whole of it moves.
 */
function kiteAt(x, y, S, kind, colours, blows, cls, vars) {
  const k = S / 200;
  const [foot, sail] = SAILS[kind];
  // the tail's own box: from where it's tied, 140 to the side it blows and 30 to the other
  const left = blows > 0 ? -30 : -140;
  const ribbon = piece(
    'daylight-tail',
    S * 0.6 + left * k,
    S * 0.6 + foot * k,
    170 * k,
    245 * k,
    tail(colours, blows),
    { 'transform-origin': `${fx(-left * k)}px 0` },
    `${left} 0 170 245`
  );
  const style = Object.entries(vars)
    .map(([name, v]) => `;${name}:${v}`)
    .join('');
  return (
    `<div class="${cls}" style="left:${fx(x - S * 0.6)}px;top:${fx(y - S * 0.6)}px;width:${fx(S * 1.2)}px;height:${fx(S * 1.2)}px${style}">` +
    `${ribbon}<svg viewBox="-120 -120 240 240">${sail(...colours)}</svg></div>`
  );
}

// ---------------- small helpers ----------------

let ids = 0;
/** A name for a gradient that nothing else on the page has. */
const newId = () => `daylight${++ids}`;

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
/** A random number from a to b. */
const between = (r, a, b) => a + r() * (b - a);
/** One of a list, at random. */
const pick = (r, list) => list[Math.floor(r() * list.length)];
/** A number cut to 2 decimals, to keep the HTML short. */
const fx = (n) => Math.round(n * 100) / 100;

/**
 * A picture as its own element, so it can move: its top left at (x, y), `w` x
 * `h` px. vars: styles for it; units: the drawing's viewBox (else pixels, as
 * the scene's: (0, 0) is the scene's top left).
 */
function piece(cls, x, y, w, h, drawing, vars = {}, units = [x, y, w, h].map(fx).join(' ')) {
  const style = Object.entries(vars)
    .map(([k, v]) => `;${k}:${v}`)
    .join('');
  return `<div class="${cls}" style="left:${fx(x)}px;top:${fx(y)}px;width:${fx(w)}px;height:${fx(h)}px${style}"><svg viewBox="${units}">${drawing}</svg></div>`;
}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  `<div class="daylight ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`;

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#a9c8ff, #dfe9ff 70%, #f2f6ff)';

const { blue, gold, red, teal, white, navy } = COLOURS;
/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'sun', name: { en: 'Sun', es: 'Sol' }, draw: (s) => sun(s) },
  { id: 'cloud', name: { en: 'Cloud', es: 'Nube' }, draw: (s) => cloud(s) },
  {
    id: 'blue-diamond-kite',
    name: { en: 'Blue diamond kite', es: 'Cometa rombo azul' },
    draw: (s) => kite(s, 'diamond', [blue, gold, red]),
  },
  {
    id: 'gold-diamond-kite',
    name: { en: 'Gold diamond kite', es: 'Cometa rombo dorada' },
    draw: (s) => kite(s, 'diamond', [gold, red, blue], -1),
  },
  {
    id: 'clouds',
    name: { en: 'Sea of clouds', es: 'Mar de nubes' },
    fills: true,
    wide: true,
    draw: (w, h) => clouds(w, h),
  },
  {
    id: 'teal-delta-kite',
    name: { en: 'Teal delta kite', es: 'Cometa delta turquesa' },
    draw: (s) => kite(s, 'delta', [teal, gold, blue]),
  },
  {
    id: 'navy-delta-kite',
    name: { en: 'Navy delta kite', es: 'Cometa delta azul marino' },
    draw: (s) => kite(s, 'delta', [navy, blue, gold], -1),
  },
  {
    id: 'red-hexagon-kite',
    name: { en: 'Red hexagon kite', es: 'Cometa hexagonal roja' },
    draw: (s) => kite(s, 'six', [red, white, gold], -1),
  },
  {
    id: 'blue-hexagon-kite',
    name: { en: 'Blue hexagon kite', es: 'Cometa hexagonal azul' },
    draw: (s) => kite(s, 'six', [blue, white, gold]),
  },
];
