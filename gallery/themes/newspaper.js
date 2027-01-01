/*! Newspaper, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// An old newspaper's page: columns of print that can't be read, a place at the
// top for a name, and engraved pictures that move a little: a steam engine, a
// balloon, a ship, a cat on a penny-farthing. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and newspaper.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="newspaper.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, engraving } from './newspaper.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = engraving(200, 200, 'balloon'); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, engraving, front, folded, print, flying.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(62), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="newspaper newspaper-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px">${drawing}</div>`,
    n
  );
}

/**
 * Newspaper: a page with a place for its name (the menu's own title comes
 * there), columns of print that can't be read, and engraved pictures that move
 * a little: a steam engine, a balloon, a ship, a cat on a penny-farthing. Here
 * and there a paragraph is still being set, line by line.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const m = Math.max(12, Math.round(W * 0.03)); // the page's margin
  const n = wide ? (W < 760 ? 4 : W < 1100 ? 6 : W < 1800 ? 8 : 10) : W < 560 ? 3 : W < 1100 ? 4 : 6;
  const gut = Math.max(9, Math.round(W * 0.011)); // between columns
  const cw = (W - 2 * m - gut * (n - 1)) / n;
  /** The left edge of column c. */
  const colX = (c) => m + c * (cw + gut);
  /** How wide `span` columns are, with what's between them. */
  const across = (span) => cw * span + gut * (span - 1);
  const plate = nameplate(W, H, wide, n);
  const last = H - Math.max(10, m * 0.7);
  // what goes where: [picture, its first column, how many columns, how far down (0 to 1)]
  const places = wide
    ? H < 500
      ? [
          ['train', n / 2, 2, 0.13],
          ...(n > 4
            ? [
                ['cycle', n - 1, 1, 0.13],
                ['watch', n - 1, 1, 0.6],
              ]
            : []),
        ]
      : n > 6
        ? [
            ['train', 0, 2, 0.12],
            ['balloon', 0, 1, 0.46],
            ['watch', 1, 1, 0.72],
            ['comic', n / 2 - 1, 2, 0.8],
            ['ship', n - 2, 2, 0.08],
            ['cycle', n - 1, 1, 0.52],
            ['typewriter', n - 2, 1, 0.76],
            ['crossword', n / 2 - 2, 1, 0.52],
          ]
        : [
            ['train', 0, 2, 0.1],
            ['balloon', 0, 1, 0.5],
            ['ship', n - 2, 2, 0.1],
            ['cycle', n - 1, 1, 0.56],
            ['typewriter', 1, 1, 0.76],
            ['watch', n - 2, 1, 0.72],
          ]
    : [
        ['train', 0, 2, plate.y1 / H + 0.115],
        ['ship', n - 1, 1, plate.y1 / H + 0.055],
        ['balloon', 0, 1, 0.755],
        ['cycle', n - 1, 1, 0.76],
        ['typewriter', 1, 1, 0.872],
        ...(n > 3 ? [['watch', 2, 1, 0.8]] : []),
      ];
  const busy = Array.from({ length: n }, () => []); // the parts of each column that aren't for print: [top, bottom]
  let page = '';
  let live = '';
  for (const [name, c, span, down] of places) {
    const [art, moves, tall, y] = printed(name, colX(c), H * down, across(span), last);
    // (no room for it below the one that's there already)
    if (busy[c].some((b) => y - 20 < b[1] && y + tall > b[0])) continue;
    page += art;
    live += moves;
    for (let i = c; i < c + span; i++) busy[i].push([y - 9, y + tall + 7]);
  }
  for (let c = plate.c0; c <= plate.c1; c++) busy[c].push([plate.y0 - 8, plate.y1 + 10]);
  // the print, in what's left of each column, and the lines between them
  const ink = { big: '', small: '' };
  const spots = [];
  let rules = '';
  const top = Math.max(8, H * 0.012);
  const y0 = top + 24;
  for (let c = 0; c < n; c++) {
    let y = y0 + 10;
    for (const [a, b] of [...busy[c].sort((p, q) => p[0] - q[0]), [last, last]]) {
      if (a - y > 22) spots.push(...setType(r, colX(c), cw, y, a, ink));
      y = Math.max(y, b);
    }
  }
  // (a line between two columns, except where something goes across both)
  for (let c = 1; c < n; c++) {
    const x = fx(colX(c) - gut / 2);
    const both = busy[c].filter((b) => busy[c - 1].some((a) => a[0] === b[0] && a[1] === b[1]));
    let y = y0 + 10;
    for (const [a, b] of [...both.sort((p, q) => p[0] - q[0]), [last, last]]) {
      if (a - y > 40) rules += `M${x} ${fx(y)}V${fx(a)}`;
      y = Math.max(y, b);
    }
  }
  // the top of the page, and the lines round the place for the name
  const [px, pw] = [colX(plate.c0), across(plate.c1 - plate.c0 + 1)];
  let heavy = `M${m} ${fx(top)}H${fx(W - m)}`;
  let thin = `M${m} ${fx(top + 4)}H${fx(W - m)}M${m} ${fx(y0)}H${fx(W - m)}`;
  for (const [y, s] of [
    [plate.y0, 1],
    [plate.y1, -1],
  ]) {
    heavy += `M${fx(px)} ${fx(y)}h${fx(pw)}`;
    thin += `M${fx(px)} ${fx(y + s * 4)}h${fx(pw)}`;
  }
  ink.small +=
    smallPrint(r, m, top + 14, W * 0.16, 2.6) + smallPrint(r, W - m - W * 0.16, top + 14, W * 0.16, 2.6);
  const fold = H * 0.5;
  const cup = [W * (wide ? 0.62 : 0.6), H * (wide ? 0.9 : 0.94), M * 0.11]; // (where a coffee cup has stood)
  page =
    defs(inkPaint()) +
    screen(
      `<g style="opacity:.62">${page}</g><path d="${ink.small}" style="fill:none;stroke:${INK};stroke-opacity:.27;stroke-width:2.100"/><path d="${ink.big}" style="fill:${INK};fill-opacity:.42"/>` +
        `<path d="${rules}" style="fill:none;stroke:${INK};stroke-opacity:.2;stroke-width:1"/><path d="${heavy}" style="fill:none;stroke:${INK};stroke-opacity:.6;stroke-width:2.500"/><path d="${thin}" style="fill:none;stroke:${INK};stroke-opacity:.45;stroke-width:1"/>` +
        `<g transform="translate(${cup.slice(0, 2).map(fx).join(' ')})" style="fill:none;stroke:#8a5a2b"><circle r="${fx(cup[2])}" style="stroke-opacity:.16;stroke-width:4"/><circle r="${fx(cup[2] * 1.03)}" style="stroke-opacity:.2;stroke-width:1.500;stroke-dasharray:${fx(cup[2] * 3.4)} ${fx(cup[2] * 0.7)}"/></g>` +
        // the fold across the middle
        `<path d="M0 ${fx(fold - 8)}H${W}V${fx(fold)}H0Z" style="fill:${INK};fill-opacity:.045"/><path d="M0 ${fx(fold)}H${W}" style="fill:none;stroke:${INK};stroke-opacity:.14;stroke-width:1"/><path d="M0 ${fx(fold + 1)}H${W}V${fx(fold + 7)}H0Z" style="fill:#fff;fill-opacity:.35"/>`
    );
  // two or three paragraphs that are still being set: a cover slides off each line in turn
  const setting = spots.filter(([, y, , k]) => k > 3 && k < 9 && y > plate.y1 && y < H * 0.92);
  const D = 16;
  for (const [i, share] of (n > 4 ? [0.12, 0.5, 0.86] : [0.3, 0.8]).entries()) {
    const spot = setting[Math.floor(setting.length * share)];
    if (!spot) continue;
    const [x, y, w, k] = spot;
    for (let j = 0; j < k; j++)
      live += el('newspaper-set', {
        left: `${fx(x - 2)}px`,
        top: `${fx(y + j * 7 - 1.5)}px`,
        width: `${fx(w + 4)}px`,
        '--d': `${D}s`,
        '--delay': `${fx(j * 0.6 - D - i * 5)}s`,
      });
  }
  return page + live;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. Extra, extra!
 * Front pages spin out of nowhere and land with the news, and more papers go
 * tumbling by.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.newspaper-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 3);
  const layer = document.createElement('div');
  layer.className = 'newspaper-win';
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

/** Win: extra, extra! Front pages spin out of nowhere and land on the desk with the news, and more papers go tumbling by. */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  let h = '';
  for (let i = 0; i < 6; i++) {
    const s = M * between(r, 0.17, 0.25);
    const ltr = i % 2 === 0;
    h += sprite('newspaper-paper', 0, 0, s, s * 0.7, '0 0 100 70', foldedPaper(r), {
      '--x0': `${fx(ltr ? -s * 1.2 : W + s * 0.2)}px`,
      '--x1': `${fx(ltr ? W + s * 0.2 : -s * 1.2)}px`,
      '--y0': `${fx(H * between(r, 0.1, 0.9))}px`,
      '--y1': `${fx(H * between(r, 0.05, 0.85))}px`,
      '--lift': `${fx(-H * between(r, 0.08, 0.2))}px`,
      '--turn': deg((ltr ? 1 : -1) * between(r, 540, 900)),
      '--t': `${fx(i * 0.3 + r() * 0.15)}s`,
      '--d': `${fx(between(r, 1.5, 2.1))}s`,
    });
  }
  // the front pages: [where the middle lands (parts of the window), how big (of M), how it lies (degrees)]
  const pages = wide
    ? [
        [0.12, 0.3, 0.38, -11],
        [0.87, 0.33, 0.38, 9],
        [0.17, 0.78, 0.35, 8],
        [0.82, 0.8, 0.35, -10],
      ]
    : [
        [0.18, 0.17, 0.36, -13],
        [0.83, 0.2, 0.36, 11],
        [0.24, 0.87, 0.4, 10],
        [0.77, 0.86, 0.4, -9],
      ];
  const first = Math.floor(r() * 3);
  pages.forEach(([x, y, size, turn], i) => {
    const w = M * size;
    const tall = (w * 142) / 108;
    h += sprite(
      'newspaper-spinin',
      W * x - w / 2,
      H * y - tall / 2,
      w,
      tall,
      '0 0 108 142',
      frontPage(r, (first + i) % 3),
      {
        '--x': `${fx(W * (0.5 - x))}px`,
        '--y': `${fx(H * (0.5 - y))}px`,
        '--turn': deg(turn),
        '--t': `${fx(0.125 + i * 0.375)}s`,
      }
    );
  });
  return h;
}

// ---------------- one thing at a time ----------------

/**
 * One of the paper's pictures, as big as fits in a box of `w` x `h` px. name:
 * 'train', 'balloon', 'ship', 'cycle', 'watch', 'typewriter', 'crossword' or
 * 'comic'.
 */
export function engraving(w, h, name = 'balloon') {
  const { w: pw, h: ph } = PICTURES[name]();
  const wide = Math.min(w * 0.94, ((h * 0.94) / ph) * pw);
  const [art, moves] = printed(name, (w - wide) / 2, (h - (wide * ph) / pw) / 2, wide);
  return box(
    w,
    h,
    defs(inkPaint()) + `<div class="newspaper-ink">${screen(art)}</div>` + moves,
    'newspaper-solid'
  );
}

/** A front page with the day's news, `size` px tall. story: 0 (a trophy), 1 (a rocket) or 2 (a star). */
export function front(size, story = 0) {
  const w = (size * 0.94 * 108) / 142;
  return box(
    size,
    size,
    defs(inkPaint()) +
      sprite(
        'newspaper-lying',
        (size - w) / 2,
        size * 0.03,
        w,
        size * 0.94,
        '0 0 108 142',
        frontPage(seeded(3 + story), story),
        { '--turn': deg([-4, 3, -2][story]) }
      )
  );
}

/** A folded paper, `size` px across. */
export const folded = (size) =>
  box(
    size,
    size,
    defs(inkPaint()) +
      sprite(
        'newspaper-lying',
        size * 0.04,
        size * 0.18,
        size * 0.92,
        size * 0.644,
        '0 0 100 70',
        foldedPaper(seeded(4)),
        { '--turn': '-7deg' }
      )
  );

/** Columns of print, a paragraph in them being set line by line, filling a box of `w` x `h` px. */
export function print(w, h) {
  const r = seeded(14);
  const n = Math.max(2, Math.round(w / 150));
  const gut = 12;
  const m = 14;
  const cw = (w - 2 * m - gut * (n - 1)) / n;
  const ink = { big: '', small: '' };
  let rules = '';
  const spots = [];
  for (let c = 0; c < n; c++) {
    const x = m + c * (cw + gut);
    spots.push(...setType(r, x, cw, 12, h + 30, ink));
    if (c) rules += `M${fx(x - gut / 2)} 12V${fx(h)}`;
  }
  let setting = '';
  const [x, y, across, lines] = spots.find(([, sy, , k]) => k > 3 && sy > h * 0.3) ?? spots[0];
  for (let j = 0; j < lines; j++)
    setting += el('newspaper-set', {
      left: `${fx(x)}px`,
      top: `${fx(y + j * 7 - 1.5)}px`,
      width: `${fx(across + 1)}px`,
      '--d': '12s',
      '--delay': `${fx(j * 0.6 - 12)}s`,
    });
  return box(
    w,
    h,
    el('newspaper-glow', { background: '#e9e5d9' }) +
      screen(
        `<path d="${ink.small}" style="fill:none;stroke:${INK};stroke-opacity:.45;stroke-width:2.100"/><path d="${ink.big}" style="fill:${INK};fill-opacity:.7"/><path d="${rules}" style="fill:none;stroke:${INK};stroke-opacity:.3;stroke-width:1"/>`
      ) +
      setting,
    'newspaper-cut'
  );
}

/** Papers tumbling by, one after another, filling a box of `w` x `h` px. */
export function flying(w, h) {
  const r = seeded(7);
  const M = Math.min(w, h);
  let out = '';
  for (let i = 0; i < 6; i++) {
    const s = M * between(r, 0.34, 0.5);
    const ltr = i % 2 === 0;
    out += sprite('newspaper-paper', 0, 0, s, s * 0.7, '0 0 100 70', foldedPaper(r), {
      '--x0': `${fx(ltr ? -s * 1.2 : w + s * 0.2)}px`,
      '--x1': `${fx(ltr ? w + s * 0.2 : -s * 1.2)}px`,
      '--y0': `${fx(h * between(r, 0.05, 0.7))}px`,
      '--y1': `${fx(h * between(r, 0.05, 0.7))}px`,
      '--lift': `${fx(-h * between(r, 0.08, 0.2))}px`,
      '--turn': deg((ltr ? 1 : -1) * between(r, 360, 540)),
      '--t': `${fx(-i * 1.1)}s`,
      '--d': '6.6s',
    });
  }
  return box(
    w,
    h,
    defs(inkPaint()) +
      el('newspaper-glow', { background: '#e9e5d9' }) +
      `<div class="newspaper-always">${out}</div>`,
    'newspaper-cut'
  );
}

/** A front page's own win: it spins in again. */
function spinIn(scene) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  scene
    .querySelector('.newspaper-lying')
    ?.animate(
      [
        { transform: 'scale(.02) rotate(-1080deg)', easing: 'cubic-bezier(.3,.2,.55,1)' },
        { transform: 'scale(1.09) rotate(3deg)', offset: 0.82, easing: 'ease-in' },
        { transform: 'scale(1) rotate(var(--turn))' },
      ],
      1100
    );
}

// ---------------- how they're drawn ----------------

const INK = '#1c1b19';

const PRESS_RED = '#b3261e';

/** Shading for the engraved pictures: lines close together, as a printer's block has them. (light, middle, dark, and a plain sky) */
const inkPaint = () =>
  `<pattern id="newspaper-fine" width="3.200" height="3.200" patternUnits="userSpaceOnUse" patternTransform="rotate(-28)"><path d="M0 1.600H3.200" style="stroke:${INK};stroke-width:.6"/></pattern>` +
  `<pattern id="newspaper-mid" width="2.200" height="2.200" patternUnits="userSpaceOnUse" patternTransform="rotate(-28)"><path d="M0 1.100H2.200" style="stroke:${INK};stroke-width:.85"/></pattern>` +
  `<pattern id="newspaper-dark" width="2.400" height="2.400" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><path d="M0 1.200H2.400M1.200 0V2.400" style="stroke:${INK};stroke-width:.95"/></pattern>` +
  `<pattern id="newspaper-sky" width="6" height="3.600" patternUnits="userSpaceOnUse"><path d="M0 1.800H6" style="stroke:${INK};stroke-width:.35"/></pattern>`;

// What the drawings below are made of, as styles: outlines, solid black, and
// shaded paper (the shading goes over the paper, so nothing shows through).
const PEN = `fill:none;stroke:${INK};stroke-width:1;stroke-linejoin:round;stroke-linecap:round`;

const HAIR = `fill:none;stroke:${INK};stroke-width:.6;stroke-linecap:round`;

const BLACK = `fill:${INK}`;

const SHADES = { fine: 'url(#newspaper-fine)', mid: 'url(#newspaper-mid)', dark: 'url(#newspaper-dark)' };

/**
 * A shape of paper with a black outline `w` wide, shaded with 'fine', 'mid' or 'dark' lines (or not
 * at all).
 */
function inked(d, shade, w = 1) {
  return `<path d="${d}" style="fill:#f4f1e7;stroke:${INK};stroke-width:${w};stroke-linejoin:round"/>${shade ? `<path d="${d}" style="fill:${SHADES[shade]}"/>` : ''}`;
}

/** A wheel about (x, y), q its radius, with n spokes and a rim `w` thick. */
function spokedWheel(x, y, q, n, w = 1.6) {
  let d = '';
  for (let i = 0; i < n; i++)
    d += `M${fx(x)} ${fx(y)}L${go(x, y, (i * 360) / n, q)
      .map(fx)
      .join(' ')}`;
  return `<path d="${d}" style="${HAIR}"/><path d="${ring(x, y, q - w / 2)}" style="fill:none;stroke:${INK};stroke-width:${w}"/><path d="${ring(x, y, q * 0.16 + 0.6)}" style="${BLACK}"/>`;
}

/** A square sail hanging from (x - a, y) to (x + a, y), h high, full of wind. */
function sail(x, y, a, h) {
  return `M${fx(x - a)} ${y}H${fx(x + a)}Q${fx(x + a + h * 0.36)} ${fx(y + h / 2)} ${fx(x + a)} ${fx(y + h)}Q${x} ${fx(y + h * 0.78)} ${fx(x - a)} ${fx(y + h)}Q${fx(x - a + h * 0.36)} ${fx(y + h / 2)} ${fx(x - a)} ${y}Z`;
}

/**
 * The paper's pictures, which move a little. Each is w x h in units of its own:
 * still is what doesn't move, and moving is a list of what does: [class, [x, y,
 * w, h] (the part of the picture it's in), its drawing, its variables].
 */
const PICTURES = {
  // a steam engine, its wheels going round
  train: () => {
    const puff =
      '<path d="M-12 5Q-19 4-17-2Q-18-9-10-9Q-6-15 1-12Q9-15 12-8Q19-6 16 0Q18 7 10 7Q5 11-1 8Q-8 11-12 5Z" style="fill:#f4f1e7;stroke:#1c1b19;stroke-width:.9"/><path d="M-10 4Q-4 8 4 5M2-8Q9-6 9-1M-13-3Q-12-6-8-6" style="fill:none;stroke:#1c1b19;stroke-width:.6"/>';
    return {
      w: 200,
      h: 112,
      still:
        `<path d="M0 0H200V84H0Z" style="fill:url(#newspaper-sky)"/>` +
        inked('M0 78Q34 58 70 72Q110 56 146 68Q176 58 200 66V97H0Z', 'fine', 0.7) +
        `<path d="M0 97H200V100H0Z" style="${BLACK}"/>` +
        // the tender and its coal, the cab, the boiler
        `<path d="M5 53Q8 45 13 47Q17 42 22 46Q28 43 33 53Z" style="${BLACK}"/>` +
        inked('M4 52H34V86H4Z', 'mid') +
        inked('M36 28H66V86H36Z', 'fine') +
        `<path d="M41 34H60V49H41Z" style="${BLACK}"/><path d="M31 28Q50 19 71 28V30H31Z" style="${BLACK}"/>` +
        inked('M92 47V39Q92 33 99 33Q106 33 106 39V47ZM114 47V42Q114 38 119 38Q124 38 124 42V47Z', 'mid') +
        inked('M66 46H158Q166 47 166 58Q166 70 158 71H66Z', 'fine') +
        `<path d="M66 60H166Q165 70 158 71H66Z" style="fill:url(#newspaper-dark)"/><path d="M84 46V71M108 46V71M132 46V71" style="${PEN}"/>` +
        `<path d="M140 46V29L134 14H158L152 29V46ZM132 9H160V14H132ZM158 46H168V73H158Z" style="${BLACK}"/>` +
        inked('M160 36H169V45H160Z', '') +
        `<path d="M66 74H174V78H66Z" style="${BLACK}"/>` +
        inked('M172 78L192 97H168V78Z', '') +
        `<path d="M172 80L188 97M171 84L183 97M170 88L178 97" style="${PEN}"/>` +
        spokedWheel(12, 90, 7, 8) +
        spokedWheel(27, 90, 7, 8),
      moving: [
        [
          'newspaper-ties',
          [0, 100, 224, 8],
          `<path d="${Array.from({ length: 19 }, (_, i) => `M${i * 12 + 2} 101h8v4h-8Z`).join('')}" style="${BLACK}"/>`,
          { '--dx': `${fx((-12 / 224) * 100)}%` },
        ],
        ...[84, 118].map((x) => ['newspaper-roll', [x - 16, 66, 32, 32], spokedWheel(x, 82, 15, 12, 2), {}]),
        ['newspaper-roll', [140, 78, 20, 20], spokedWheel(150, 88, 9, 8), {}],
        [
          'newspaper-rod',
          [74, 72, 54, 20],
          `<path d="M84 82H118" style="fill:none;stroke:${INK};stroke-width:3;stroke-linecap:round"/><path d="M84 82H118" style="fill:none;stroke:#f4f1e7;stroke-width:1;stroke-linecap:round"/>`,
          { '--r': 6 / 20 },
        ],
        ...[0, 1, 2].map((i) => [
          'newspaper-puff',
          [126, -12, 40, 26],
          `<g transform="translate(146 2)">${puff}</g>`,
          { '--delay': `${-i * 1.6}s` },
        ]),
      ],
    };
  },
  // a balloon over a valley, a cat and a rabbit in its basket, drifting up and down
  balloon: () => ({
    w: 104,
    h: 132,
    still:
      `<path d="M0 0H104V104H0Z" style="fill:url(#newspaper-sky)"/><path d="M8 30Q14 22 22 26Q30 20 34 28M80 78Q86 70 93 75Q100 71 102 78" style="${PEN}"/>` +
      inked('M0 112Q24 94 52 104Q78 92 104 102V132H0Z', 'fine', 0.7) +
      inked('M0 124Q30 110 62 118Q86 112 104 118V132H0Z', 'mid', 0.7) +
      // a church among trees
      inked('M22 110V102L26 90L30 102V110ZM30 110V104H42V110Z', '') +
      `<path d="M29 104L36 98L43 104ZM25 86V91M23.500 88H26.500" style="${PEN}"/><path d="M12 112Q9 104 14 101Q19 104 16 112ZM46 110Q44 104 48 101Q53 104 50 110ZM78 114Q74 105 80 101Q86 105 82 114Z" style="${BLACK}"/>`,
    moving: [
      [
        'newspaper-aloft',
        [12, 2, 80, 108],
        inked('M52 6C76 6 90 24 88 46C86 64 68 76 61 86H43C36 76 18 64 16 46C14 24 28 6 52 6Z', '') +
          '<path d="M52 6C38 20 36 60 46 86H43C20 50 24 22 52 6ZM52 6C66 20 68 60 58 86H61C84 50 80 22 52 6Z" style="fill:url(#newspaper-mid)"/>' +
          `<path d="M52 6C38 20 36 60 46 86M52 6C66 20 68 60 58 86M52 6C24 22 20 50 43 86M52 6C80 22 84 50 61 86" style="${HAIR}"/>` +
          `<path d="M16 43Q52 58 88 43L87.500 52Q52 66 16.500 52Z" style="${BLACK}"/><path d="M52 52.500L53.500 55.300L56.600 55.700L54.300 57.800L54.900 60.900L52 59.400L49.100 60.900L49.700 57.800L47.400 55.700L50.500 55.300ZM30 50L31 52L33 52.300L31.500 53.700L31.900 55.800L30 54.800L28.100 55.800L28.500 53.700L27 52.300L29 52ZM74 50L75 52L77 52.300L75.500 53.700L75.900 55.800L74 54.800L72.100 55.800L72.500 53.700L71 52.300L73 52Z" style="fill:#f4f1e7"/>` +
          `<path d="M44 86L47 98M60 86L57 98M52 86V98" style="${HAIR}"/><path d="${ring(48.9, 95.6, 2.3)}M46.6 95.2L46.300 90.800L48.600 93.200H49.200L51.500 90.800L51.200 95.200Z${ring(55.2, 95.6, 2.2)}M53.700 94.200C52.600 91.500 52.800 88 54 87.600C55.200 88.200 55.300 91 55.100 93.500ZM55.500 93.500C55.500 91 56.300 88.200 57.500 87.900C58.500 88.500 58.100 91.800 56.800 94.300Z" style="${BLACK}"/>` +
          inked('M45 98H59L57 107H47Z', 'dark'),
        {},
      ],
    ],
  }),
  // a ship under full sail, rolling on the waves
  ship: () => {
    const sails = [
      [48, 20, 10, 14],
      [48, 36, 13, 16],
      [48, 54, 15, 13],
      [76, 12, 11, 15],
      [76, 29, 15, 18],
      [76, 49, 17, 18],
      [102, 24, 9, 13],
      [102, 39, 12, 15],
      [102, 56, 14, 11],
    ]
      .map((s) => sail(...s))
      .join('');
    /** A row of waves along y, right across the picture and some way past it (it slides), each `long` px. */
    const waves = (y, long, high) => {
      let d = '';
      for (let x = 0; x < 200; x += long)
        d += `M${x} ${y}q${long * 0.3} ${-high} ${long * 0.62} ${-high * 0.3}q${-long * 0.16} ${-high * 0.1} ${-long * 0.12} ${high * 0.5}M${fx(x + long * 0.62)} ${y}q${long * 0.2} ${high * 0.5} ${long * 0.38} 0`;
      return d;
    };
    return {
      w: 156,
      h: 116,
      still: `<path d="M0 0H156V88H0Z" style="fill:url(#newspaper-sky)"/><path d="M12 26q4-5 8 0q4-5 8 0M126 16q3-4 6 0q3-4 6 0M22 40q3-4 6 0q3-4 6 0" style="${PEN}"/>`,
      moving: [
        [
          'newspaper-swell',
          [12, 0, 138, 98],
          `<path d="M48 74V12M76 74V4M102 74V16M124 70L148 54M48 12L20 72M76 4L48 12M102 16L76 4M148 54L102 16" style="${PEN}"/><path d="M48 12L38 9L48 6ZM76 4L64 1L76-2ZM102 16L92 13L102 10Z" style="${BLACK}"/>` +
            inked(`${sails}M124 67L104 24L142 58Z`, 'fine', 0.8) +
            inked('M20 70L28 90Q30 96 36 96H106Q114 95 119 86L130 66L112 72H30Z', 'dark') +
            '<path d="M26 79H122L119 85H28Z" style="fill:#f4f1e7;stroke:#1c1b19;stroke-width:.7"/>' +
            `<path d="M36 80h4v4h-4ZM50 80h4v4h-4ZM64 80h4v4h-4ZM78 80h4v4h-4ZM92 80h4v4h-4ZM106 80h4v4h-4Z" style="${BLACK}"/>`,
          {},
        ],
        [
          'newspaper-wave',
          [0, 84, 196, 34],
          `<path d="M0 94H196V118H0Z" style="fill:#e9e5d9"/><path d="${waves(94, 20, 6)}${waves(110, 20, 6)}" style="${PEN}"/>`,
          { '--dx': `${fx((-20 / 196) * 100)}%`, '--d': '7s' },
        ],
        [
          'newspaper-wave',
          [-20, 94, 196, 24],
          `<path d="${waves(102, 20, 5).replace(/M(-?[\d.]+) /g, (_, x) => `M${fx(x - 12)} `)}" style="${PEN}"/>`,
          { '--dx': `${fx((20 / 196) * 100)}%`, '--d': '9s' },
        ],
      ],
    };
  },
  // a cat in a top hat on a penny-farthing
  cycle: () => ({
    w: 120,
    h: 136,
    still:
      `<path d="M0 0H120V130H0Z" style="fill:url(#newspaper-sky);fill-opacity:.8"/><path d="M0 130H120" style="${PEN}"/><path d="M4 133h14M24 133h22M52 133h10M70 133h26M102 133h12" style="${HAIR}"/>` +
      // the frame: its backbone over the small wheel, the fork, the handlebars, the saddle
      `<path d="M48 54Q94 52 100 117M46 94L48 50" style="fill:none;stroke:${INK};stroke-width:2.600;stroke-linecap:round"/><path d="M48 51Q42 44 33 48M48 51Q53 45 60 48" style="fill:none;stroke:${INK};stroke-width:1.800;stroke-linecap:round"/><path d="M56 54Q66 48 78 55Q68 57 56 54Z" style="${BLACK}"/>` +
      // the cat
      inked('M59 53Q53 40 61 30Q72 24 80 36Q86 47 79 54Z', 'dark') +
      `<path d="M62 40Q54 43 49 48" style="fill:none;stroke:${INK};stroke-width:4;stroke-linecap:round"/>` +
      inked(
        'M46 24Q45 14 47 11Q51 12 54 15Q58 13 62 15Q65 12 69 11Q71 15 69 24Q67 33 57.500 33Q48 33 46 24Z',
        'mid'
      ) +
      `<path d="M52 21.500v2.600M62 21.500v2.600M57 27.500h1.600M57.800 27.500Q57 30 54.500 29.500M57.800 27.500Q58.600 30 61 29.500M49 26L39 24M49 28L40 30M66.500 26L76 24M66.500 28L75 30" style="${PEN}"/>` +
      `<path d="M47 14H69V11.500H47ZM50.500 12V1.500H65.500V12Z" style="${BLACK}"/><path d="M50.500 9.500H65.500V7H50.500Z" style="fill:#f4f1e7"/>`,
    moving: [
      [
        'newspaper-tail',
        [74, 18, 34, 40],
        `<path d="M78 50Q94 50 94 38Q94 28 102 26" style="fill:none;stroke:${INK};stroke-width:4.200;stroke-linecap:round"/>`,
        {},
      ],
      [
        'newspaper-roll',
        [10, 58, 72, 72],
        `${spokedWheel(46, 94, 35, 22, 2.4)}<path d="M46 94L54 100M50.500 101.500H57.500" style="fill:none;stroke:${INK};stroke-width:2"/>`,
        { '--d': '5s' },
      ],
      ['newspaper-roll', [88, 106, 24, 24], spokedWheel(100, 118, 11, 8, 1.8), { '--d': '1.6s' }],
    ],
  }),
  // a pocket watch
  watch: () => {
    let ticks = '';
    for (let i = 0; i < 60; i++) {
      const long = i % 15 === 0 ? 6 : i % 5 === 0 ? 4.5 : 2;
      ticks += `M${go(45, 66, i * 6, 27)
        .map(fx)
        .join(' ')}L${go(45, 66, i * 6, 27 - long)
        .map(fx)
        .join(' ')}`;
    }
    let chain = '';
    for (let i = 0; i < 9; i++)
      chain += oval(50 + i * 5.2, 16 - Math.sin(i * 0.42) * 7, 3.2, 1.9, i % 2 ? 60 : -8);
    return {
      w: 96,
      h: 106,
      still:
        `<path d="${chain}" style="${PEN}"/><path d="${ring(45, 19, 7)}" style="fill:none;stroke:${INK};stroke-width:2.600"/>` +
        inked('M40 25H50V32H40Z', 'dark') +
        inked(ring(45, 66, 36), 'mid') +
        inked(ring(45, 66, 30), '') +
        `<path d="${ticks}" style="${PEN}"/><path d="${ring(45, 80, 6.5)}M45 80V75" style="${HAIR}"/>`,
      moving: [
        [
          'newspaper-hand',
          [15, 36, 60, 60],
          `<path d="M43 68L45 50L47 68Z" style="${BLACK}"/>`,
          { '--d': '360s', '--from': '-52deg' },
        ],
        [
          'newspaper-hand',
          [15, 36, 60, 60],
          `<path d="M43.800 69L45 41L46.200 69Z" style="${BLACK}"/><path d="${ring(45, 66, 2.4)}" style="${BLACK}"/>`,
          { '--d': '30s', '--from': '60deg' },
        ],
      ],
    };
  },
  // a typewriter, its carriage going along as it types
  typewriter: () => {
    let keys = '';
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 11 - (j % 2); i++)
        keys += ring(26 + j * 0.5 + (j % 2) * 5 + i * 10, 89 + j * 8, 3.1);
    let bars = '';
    for (let a = -76; a <= 76; a += 9.5)
      bars += `M${go(75, 80, a, 7).map(fx).join(' ')}L${go(75, 80, a, 23).map(fx).join(' ')}`;
    const words = [
      [56, 12, 10, 16, 8],
      [56, 20, 14, 7, 12],
      [56, 28, 8, 12, 14],
      [56, 36, 13, 9],
    ]
      .map(([x, y, ...ws]) => {
        let d = '';
        let at = x;
        for (const w of ws) {
          d += `M${at} ${y}h${w}`;
          at += w + 2.6;
        }
        return d;
      })
      .join('');
    return {
      w: 152,
      h: 118,
      still:
        inked('M36 54H116L128 86H24Z', 'mid') +
        inked('M50 82A25 25 0 0 1 100 82Z', '') +
        `<path d="${bars}" style="${PEN}"/>` +
        inked('M20 82H132L142 114H10Z', 'fine') +
        `<path d="${keys}" style="fill:#f4f1e7;stroke:${INK};stroke-width:1.100"/><path d="M48 110H104" style="fill:none;stroke:${INK};stroke-width:3;stroke-linecap:round"/>`,
      moving: [
        [
          'newspaper-carriage',
          [10, 0, 132, 60],
          inked('M50 3H102V50H50Z', '') +
            `<path d="${words}" style="fill:none;stroke:${INK};stroke-opacity:.7;stroke-width:2"/>` +
            inked('M24 45H128V56H24Z', 'dark') +
            `<path d="${ring(20, 50.5, 5)}${ring(132, 50.5, 5)}M24 43L14 38" style="fill:#f4f1e7;stroke:${INK};stroke-width:1.400"/>`,
          {},
        ],
      ],
    };
  },
  // the puzzle page's own crossword, and a pencil
  crossword: () => {
    const black = [
      '0,0',
      '1,0',
      '4,0',
      '7,0',
      '8,0',
      '0,1',
      '4,1',
      '8,1',
      '2,2',
      '6,2',
      '3,3',
      '5,3',
      '0,4',
      '1,4',
      '7,4',
      '8,4',
      '3,5',
      '5,5',
      '2,6',
      '6,6',
      '0,7',
      '4,7',
      '8,7',
      '0,8',
      '1,8',
      '4,8',
      '7,8',
      '8,8',
    ];
    let lines = '';
    for (let i = 0; i <= 9; i++) lines += `M${4 + i * 10} 6V96M4 ${6 + i * 10}H94`;
    return {
      w: 104,
      h: 102,
      still:
        `<path d="M4 6H94V96H4Z" style="fill:#fbfaf5"/><path d="${black
          .map((b) => b.split(','))
          .map(([x, y]) => `M${4 + x * 10} ${6 + y * 10}h10v10h-10Z`)
          .join('')}" style="${BLACK}"/><path d="${lines}" style="${PEN}"/>` +
        inked('M60 70L90 36Q94 32 98 36Q102 39 98 44L68 77L58 80Z', 'fine') +
        `<path d="M58 80L60 74.500L63.500 78Z" style="fill:${PRESS_RED}"/><path d="M60 70L68 77M87 39.500L95 47" style="${PEN}"/>`,
      moving: [],
    };
  },
  // a comic strip: a cat meets a ball of wool
  comic: () => {
    /** The cat's head about (x, y), 26 wide, with these eyes and mouth. */
    const head = (x, y, face) =>
      `<g transform="translate(${x} ${y})">${inked('M-13-2Q-14-13-11-16Q-7-15-5-11Q0-13 5-11Q7-15 11-16Q14-13 13-2Q12 9 0 9Q-12 9-13-2Z', 'fine')}<path d="${face}M-9 3L-18 1M-9 5L-17 7M9 3L18 1M9 5L17 7" style="${PEN}"/></g>`;
    /** A ball of wool about (x, y), q its radius. */
    const wool = (x, y, q) =>
      `${inked(ring(x, y, q), '')}<path d="M${x - q * 0.9} ${y - q * 0.3}Q${x} ${y - q * 1.1} ${x + q * 0.8} ${y - q * 0.4}M${x - q} ${y + q * 0.1}Q${x} ${y - q * 0.7} ${x + q} ${y}M${x - q * 0.8} ${y + q * 0.5}Q${x} ${y - q * 0.3} ${x + q * 0.9} ${y + q * 0.4}M${x - q * 0.5} ${y - q * 0.8}Q${x + q * 0.4} ${y} ${x - q * 0.1} ${y + q}M${x + q * 0.1} ${y - q}Q${x + q * 0.9} ${y} ${x + q * 0.4} ${y + q * 0.9}" style="${HAIR}"/>`;
    return {
      w: 252,
      h: 84,
      still:
        [0, 86, 172].map((x) => inked(`M${x + 1} 1H${x + 79}V83H${x + 1}Z`, '')).join('') +
        [0, 86, 172]
          .map((x) => `<path d="M${x + 1} 66H${x + 79}V83H${x + 1}Z" style="fill:url(#newspaper-fine)"/>`)
          .join('') +
        // it sees one
        inked('M12 68Q10 50 20 48Q32 47 34 60V68Z', 'fine') +
        `<path d="M13 64Q3 62 6 50" style="fill:none;stroke:${INK};stroke-width:3;stroke-linecap:round"/>` +
        head(26, 40, 'M-4-3v3M6-3v3M0 3h2') +
        wool(62, 60, 9) +
        `<path d="M46 16L45 28M44 32V32.500" style="fill:none;stroke:${PRESS_RED};stroke-width:3.400;stroke-linecap:round"/>` +
        // it jumps
        inked('M100 46Q112 30 128 34Q134 40 124 48Q112 54 100 46Z', 'fine') +
        `<path d="M102 46Q92 50 90 60M126 46L140 54M120 50L132 60" style="fill:none;stroke:${INK};stroke-width:3;stroke-linecap:round"/>` +
        head(134, 28, 'M-6-5L-3-2L-6 1M6-5L3-2L6 1M-3 4Q0 8 3 4') +
        wool(148, 62, 9) +
        `<path d="M94 26h8M92 33h7M95 19h9" style="${PEN}"/>` +
        // and is all tied up in it
        inked('M188 74Q186 50 210 50Q236 50 234 74Z', 'fine') +
        head(211, 38, 'M-7-3Q-5-6-3-3M3-3Q5-6 7-3M-3 3Q0 6 3 3') +
        `<path d="M184 62Q206 48 238 64M188 72Q212 54 234 72M196 74Q200 46 226 52M192 34Q212 22 232 36M198 27Q216 40 226 28M238 64Q246 70 240 76Q230 80 222 76" style="fill:none;stroke:${PRESS_RED};stroke-width:1.700;stroke-linecap:round"/>`,
      moving: [],
    };
  },
};

/** Words that can't be read, as print looks from too far away: a line of them w px long from (x, y), `size` px high. */
function smallPrint(r, x, y, w, size) {
  let d = '';
  for (let at = 0; at < w - size;) {
    const long = Math.min(w - at, size * between(r, 0.9, 4.6));
    d += `M${fx(x + at)} ${fx(y)}h${fx(long)}`;
    at += long + size * 0.75;
  }
  return d;
}

/** A headline's words, the same way: blocks for its letters, `size` px high, their feet at y. */
function bigPrint(r, x, y, w, size) {
  let d = '';
  let letters = Math.floor(between(r, 3, 9));
  for (let at = 0; at < w - size * 0.5;) {
    const wide = size * between(r, 0.42, 0.66);
    const high = size * (r() < 0.3 ? 1 : 0.74);
    if (at + wide > w) break;
    d += `M${fx(x + at)} ${fx(y)}v${fx(-high)}h${fx(wide)}v${fx(high)}Z`;
    at += wide + size * 0.12;
    if (--letters === 0) {
      letters = Math.floor(between(r, 2, 9));
      at += size * 0.42;
    }
  }
  return d;
}

/**
 * A column of print from the height y0 down to y1, at x and w px wide:
 * headlines and paragraphs. Adds to `ink` ({ big, small }: paths). Returns
 * where its whole paragraphs are: [x, y, width, how many lines].
 */
function setType(r, x, w, y0, y1, ink) {
  const line = 7; // from one line of text to the next
  const spots = [];
  let y = y0;
  let first = true;
  while (y < y1 - 26) {
    if (first || r() < 0.3) {
      const size = w > 150 ? 10 : 8.5;
      const n = first ? 2 : 1 + Math.floor(r() * 2);
      for (let i = 0; i < n && y < y1 - 12; i++) {
        ink.big += bigPrint(r, x, y + size, i === n - 1 ? w * between(r, 0.5, 0.85) : w, size);
        y += size * 1.32;
      }
      y += 5;
      first = false;
    }
    const n = Math.min(4 + Math.floor(r() * 7), Math.floor((y1 - y) / line));
    if (n < 2) break;
    spots.push([x, y, w, n]);
    for (let i = 0; i < n; i++) {
      const indent = i === 0 ? w * 0.09 : 0;
      ink.small += smallPrint(
        r,
        x + indent,
        y + 1.5,
        (i === n - 1 ? w * between(r, 0.3, 0.8) : w) - indent,
        2.4
      );
      y += line;
    }
    y += 6;
  }
  return spots;
}

/** One of PICTURES with its frame, its top left at (x, down) and w px wide, or higher up if it would end below `last`: [what's still (SVG), what moves (elements), how high it is, its top]. */
function printed(name, x, down, w, last = Infinity) {
  const { w: pw, h: ph, still, moving } = PICTURES[name]();
  const k = w / pw;
  const y = Math.min(down, last - ph * k);
  const [X, Y] = [fx(x), fx(y)];
  const art = `<g transform="translate(${X} ${Y}) scale(${+k.toFixed(4)})">${still}</g>${name === 'comic' || name === 'crossword' ? '' : `<path d="M${X} ${Y}h${fx(w)}v${fx(ph * k)}h${fx(-w)}Z" style="fill:none;stroke:${INK};stroke-width:1"/>`}`;
  // (what moves is cut off at the frame)
  const live = moving.length
    ? `<div class="newspaper-frame" style="left:${X}px;top:${Y}px;width:${fx(w)}px;height:${fx(ph * k)}px">${moving
        .map(([cls, [bx, by, bw, bh], inner, vars]) =>
          sprite(cls, bx * k, by * k, bw * k, bh * k, `${bx} ${by} ${bw} ${bh}`, inner, vars)
        )
        .join('')}</div>`
    : '';
  return [art, live, ph * k, y];
}

/** Where the paper's own name goes: the menu's sign, name and pills land in it: { c0, c1 (the first column and the last), y0, y1 }. */
function nameplate(W, H, wide, n) {
  // (the menu's column is about 735 px high, in the middle of the window)
  const sign = Math.max(75, (H - 735) / 2 + 101);
  if (wide && H < 500) return { c0: 0, c1: Math.floor(n / 2) - 1, y0: H * 0.12, y1: H * 0.79 };
  const half = n > 6 ? Math.ceil(n / 4) : 1;
  return {
    c0: wide ? n / 2 - half : 0,
    c1: wide ? n / 2 + half - 1 : n - 1,
    y0: Math.max(14, sign - 66),
    y1: sign + 168,
  };
}

// The news on the win's front pages: what each picture shows, about (0, 0) and
// 90 across x 62 high.
const NEWS = [
  // a trophy between laurels
  () => {
    let leaves = '';
    for (const side of [-1, 1])
      for (let i = 0; i < 7; i++) {
        const [x, y] = [side * (22 + Math.sin(i * 0.5) * 9), 22 - i * 7.2];
        leaves +=
          oval(x + side * 4, y, 4.6, 1.9, side * (-38 - i * 7)) +
          oval(x - side * 3.4, y - 3, 4.2, 1.8, side * (52 - i * 5));
      }
    return (
      `<path d="${leaves}" style="fill:${INK}"/>` +
      `<path d="M-13-19Q-23-19-21-8Q-19 0-9 1M13-19Q23-19 21-8Q19 0 9 1" style="fill:none;stroke:${INK};stroke-width:2.600"/>` +
      inked('M-14-24H14V-11Q14 3 4 8V14H9L12 23H-12L-9 14H-4V8Q-14 3-14-11Z', 'mid', 1.2) +
      `<path d="M0-18L2.600-12.300L8.800-11.700L4.200-7.500L5.500-1.400L0-4.600L-5.500-1.400L-4.200-7.500L-8.800-11.700L-2.600-12.300Z" style="fill:${PRESS_RED}"/>`
    );
  },
  // a rocket going up
  () =>
    `<path d="M-45 31Q-36 18-24 23Q-14 14-4 21Q6 13 16 21Q26 15 34 23Q42 20 45 27V31Z" style="fill:#f4f1e7;stroke:${INK};stroke-width:1"/><path d="M-7.500 9Q-11 17-6 21Q-5 17.500-3 18.500Q-2.500 24 0 29Q2.500 24 3 18.500Q5 17.500 6 21Q11 17 7.500 9Z" style="fill:${PRESS_RED};stroke:${INK};stroke-width:.8;stroke-linejoin:round"/><path d="M-3.500 9Q-4 15 0 20Q4 15 3.500 9Z" style="fill:#fbfaf5"/><path d="M-32-22l1.200 3 3 1.200-3 1.200-1.200 3-1.200-3-3-1.200 3-1.200ZM30-24l1.200 3 3 1.200-3 1.200-1.200 3-1.200-3-3-1.200 3-1.200ZM26 0l1 2.300 2.300 1-2.300 1-1 2.300-1-2.300-2.300-1 2.300-1ZM-24 2l1 2.300 2.300 1-2.300 1-1 2.300-1-2.300-2.300-1 2.300-1Z" style="fill:${INK}"/>` +
    inked('M-9 0L-18 11V15L-8 9ZM9 0L18 11V15L8 9Z', 'dark', 1.1) +
    inked('M0-30Q11-18 9 9H-9Q-11-18 0-30Z', 'fine', 1.2) +
    inked(ring(0, -9, 4.6), '', 1.4) +
    `<path d="M-7.500-18.500H7.500M-9 4H9" style="fill:none;stroke:${INK};stroke-width:1.200"/>`,
  // a star that shines
  () => {
    let rays = '';
    for (let i = 0; i < 32; i++)
      rays += `M${go(0, 2, i * 11.25, 24)
        .map(fx)
        .join(' ')}L${go(0, 2, i * 11.25, i % 2 ? 31 : 38)
        .map(fx)
        .join(' ')}`;
    return (
      `<path d="${rays}" style="fill:none;stroke:${INK};stroke-width:1.300;stroke-linecap:round"/>` +
      `<path d="M0-21L6.200-7.200L21.200-5.500L10.100 4.700L13.100 19.500L0 12.100L-13.100 19.500L-10.100 4.700L-21.200-5.500L-6.200-7.200Z" style="fill:${PRESS_RED};stroke:${INK};stroke-width:1.400;stroke-linejoin:round"/>` +
      '<path d="M-5.500 0v3M5.500 0v3M-4 6.500Q0 10 4 6.500" style="fill:none;stroke:#fbfaf5;stroke-width:1.800;stroke-linecap:round"/>'
    );
  },
];

/** A front page, 108 x 142, with one of the NEWS (0, 1 or 2) on it. */
function frontPage(r, story) {
  let heads = bigPrint(r, 8, 19, 92, 11) + bigPrint(r, 8, 35, 92, 8);
  let text = '';
  for (let i = 0; i < 3; i++)
    for (let y = 113; y < 136; y += 3.4) text += smallPrint(r, 8 + i * 31.6, y, 28.6, 1.3);
  heads += bigPrint(r, 8, 108, 60, 5.4);
  return (
    '<path d="M3 4H111V145H3Z" style="fill:#1c1b19;fill-opacity:.2"/><path d="M0 0H108V142H0Z" style="fill:#fbfaf5;stroke:#1c1b19;stroke-width:.8"/>' +
    `<path d="M8 5H100M8 23.500H100" style="fill:none;stroke:${INK};stroke-width:1.400"/><path d="${heads}" style="fill:${INK}"/>` +
    `<path d="M9 39H99V101H9Z" style="fill:url(#newspaper-sky);stroke:${INK};stroke-width:.9"/><g transform="translate(54 70)">${NEWS[story]()}</g>` +
    `<path d="${text}" style="fill:none;stroke:${INK};stroke-opacity:.6;stroke-width:1.300"/><path d="M38 111V136M69.600 111V136" style="fill:none;stroke:${INK};stroke-opacity:.5;stroke-width:.5"/>`
  );
}

/** A folded paper, 100 x 70, for the ones that fly by. */
function foldedPaper(r) {
  let text = '';
  for (let y = 26; y < 60; y += 4) text += smallPrint(r, 50, y, 42, 1.8);
  return (
    '<path d="M4 5H100V70H4Z" style="fill:#1c1b19;fill-opacity:.18"/><path d="M0 0H97V66H0Z" style="fill:#fbfaf5;stroke:#1c1b19;stroke-width:1"/>' +
    `<path d="${bigPrint(r, 6, 15, 84, 10)}" style="fill:${INK}"/><path d="M6 19H91" style="fill:none;stroke:${INK};stroke-width:1.200"/><path d="M6 24H44V60H6Z" style="fill:url(#newspaper-mid);stroke:${INK};stroke-width:.8"/><path d="${text}" style="fill:none;stroke:${INK};stroke-opacity:.6;stroke-width:1.700"/>`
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
 * A <div> of a scene, as HTML (newspaper.css places it absolutely). `cls`: its classes;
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
/** An angle for CSS: 12.345 -> "12.35deg". */
const deg = (d) => `${fx(d)}deg`;
/** An SVG as big as the scene, drawn in its pixels. */
const screen = (inner, cls = 'newspaper-full') =>
  `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;
/** A small picture as its own element: its top left at (x, y), w wide and h tall, the SVG in a `box` viewBox. */
const sprite = (cls, x, y, w, h, box, inner, vars = {}) =>
  el(
    cls,
    { left: `${fx(x)}px`, top: `${fx(y)}px`, width: `${fx(w)}px`, height: `${fx(h)}px`, ...vars },
    `<svg viewBox="${box}" style="width:100%;height:100%">${inner}</svg>`
  );
/** An SVG that shows nothing itself: it holds the gradients (and clip paths) a design's other pictures use. */
const defs = (inner) => `<svg style="position:absolute;width:0;height:0"><defs>${inner}</defs></svg>`;
/** A circle as path commands, so many can share one <path>. */
function ring(x, y, q) {
  return `M${fx(x - q)} ${fx(y)}a${fx(q)} ${fx(q)} 0 1 1 ${fx(q * 2)} 0a${fx(q)} ${fx(q)} 0 1 1 ${fx(-q * 2)} 0`;
}
/** A point `d` away from (x, y) in direction `a` (degrees, 0 is up, clockwise). */
function go(x, y, a, d) {
  return [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];
}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="newspaper ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = '#e9e5d9';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  {
    id: 'cycle',
    name: { en: 'Cat on a penny-farthing', es: 'Gato en velocípedo' },
    draw: (s) => engraving(s, s, 'cycle'),
  },
  {
    id: 'balloon',
    name: { en: 'Balloon', es: 'Globo aerostático' },
    draw: (s) => engraving(s, s, 'balloon'),
  },
  {
    id: 'train',
    name: { en: 'Steam engine', es: 'Locomotora de vapor' },
    fills: true,
    wide: true,
    draw: (w, h) => engraving(w, h, 'train'),
  },
  {
    id: 'star-page',
    name: { en: 'Star on the front page', es: 'Estrella en portada' },
    draw: (s) => front(s, 2),
    win: spinIn,
  },
  {
    id: 'ship',
    name: { en: 'Ship under sail', es: 'Barco a toda vela' },
    draw: (s) => engraving(s, s, 'ship'),
  },
  {
    id: 'comic',
    name: { en: 'Comic strip', es: 'Tira cómica' },
    fills: true,
    wide: true,
    draw: (w, h) => engraving(w, h, 'comic'),
  },
  {
    id: 'typewriter',
    name: { en: 'Typewriter', es: 'Máquina de escribir' },
    draw: (s) => engraving(s, s, 'typewriter'),
  },
  {
    id: 'rocket-page',
    name: { en: 'Rocket on the front page', es: 'Cohete en portada' },
    draw: (s) => front(s, 1),
    win: spinIn,
  },
  {
    id: 'print',
    name: { en: 'Columns of print', es: 'Columnas de texto' },
    fills: true,
    wide: true,
    draw: (w, h) => print(w, h),
  },
  {
    id: 'watch',
    name: { en: 'Pocket watch', es: 'Reloj de bolsillo' },
    draw: (s) => engraving(s, s, 'watch'),
  },
  { id: 'crossword', name: { en: 'Crossword', es: 'Crucigrama' }, draw: (s) => engraving(s, s, 'crossword') },
  {
    id: 'flying',
    name: { en: 'Flying papers', es: 'Periódicos al vuelo' },
    fills: true,
    wide: true,
    draw: (w, h) => flying(w, h),
  },
  {
    id: 'trophy-page',
    name: { en: 'Trophy on the front page', es: 'Trofeo en portada' },
    draw: (s) => front(s, 0),
    win: spinIn,
  },
  { id: 'folded', name: { en: 'Folded paper', es: 'Periódico doblado' }, draw: (s) => folded(s) },
];
