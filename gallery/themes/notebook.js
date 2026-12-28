/*! Notebook, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A page of an exercise book: ruled lines, punched holes, doodles colored in
// with crayon that wobble as if drawn again and again, a sticky note, pencils,
// the ring of a coffee cup, and paper airplanes gliding over. It's all SVG,
// moved by CSS.
//
// To use it in a project of your own, copy this file and notebook.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="notebook.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, doodle } from './notebook.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = doodle(160, 'cat'); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, doodle, airplane, toDoNote, pencilOnPaper,
// colorPencils, paperTapes, goldStar, coffeeStain, linedPaper.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(48), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="notebook notebook-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px">${drawing}</div>`,
    n
  );
}

/**
 * Notebook: a ruled page with a red margin and punched holes, doodles coloured
 * in with crayon, a coffee ring, pencils, a sticky to-do note, and paper
 * airplanes gliding over.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const gap = Math.max(24, Math.round(M * 0.07)); // between the rules
  const margin = Math.max(44, Math.round(W * 0.13));
  const hr = Math.max(7, M * 0.026);
  const holes = [0.17, 0.5, 0.83].map((f) => ({ x: margin * 0.42, y: H * f }));
  // the pencil lies across the bottom left corner
  const lying = { x: W * 0.04, y: H * 0.955, len: M * 0.62, a: (-14 * Math.PI) / 180 };
  const thick = M * 0.045;
  const note = M * 0.3;
  const page =
    // (the lines begin a little way down the page)
    ruledPaper(W, H, gap, gap * 2.6, margin) +
    holes.map(({ x, y }) => punchedHole(x, y, hr)).join('') +
    coffeeRing(r, W * between(r, 0.78, 0.9), H * between(r, 0.88, 0.94), M * 0.16) +
    // (two coloured ones beside it: how far along they are, and which side of it)
    `<g transform="translate(${fx(lying.x)} ${fx(lying.y)}) rotate(-14)">${put(colourPencil(lying.len * 0.92, thick, PENCIL_PAINT.blue), -M * 0.09, thick * 2.5, 1)}${put(colourPencil(lying.len * 0.9, thick, PENCIL_PAINT.red), -M * 0.03, thick * 1.24, 1)}${pencil(lying.len, thick)}</g>` +
    // a sticky note near the top right
    `<g transform="translate(${fx(W - note * 1.08)} ${fx(H * 0.075)}) rotate(${fx(between(r, -6, -2))} ${fx(note / 2)} ${fx(note / 2)})">${stickyNote(r, note)}</g>`;
  let h = el('notebook-glow', { background: '#fbf9f2' }) + screen(page);
  // doodles around the edges
  const size = Math.max(46, M * 0.15);
  const names = Object.keys(DOODLES);
  const order = names
    .map((n) => [r(), n])
    .sort((a, b) => a[0] - b[0])
    .map((p) => p[1]);
  const drawn = [];
  edgeSpots(r, W, H, Math.round(Math.max(9, (W * H) / (size * size * 6))), size).forEach((s, i) => {
    // (over a hole: move it along)
    for (const { x, y } of holes)
      if (Math.abs(s.y - y) < size * 0.6 + hr) s.x = Math.max(s.x, x + hr + size * 0.6);
    // (none under the sticky note or the pencil, or on top of another)
    if (s.x > W - note * 1.08 - size * 0.6 && s.y < H * 0.075 + note + size * 0.6) return;
    const [ux, uy] = [Math.cos(lying.a), Math.sin(lying.a)];
    const near = Math.max(0, Math.min(lying.len, (s.x - lying.x) * ux + (s.y - lying.y) * uy));
    if (Math.hypot(s.x - lying.x - ux * near, s.y - lying.y - uy * near) < size * 0.72) return;
    if (drawn.some((d) => Math.hypot(d.x - s.x, d.y - s.y) < size * 1.2)) return;
    drawn.push(s);
    h += boilingDoodle(
      r,
      order[i % order.length],
      s.x,
      s.y,
      size * between(r, 0.85, 1.15),
      between(r, -12, 12)
    );
  });
  // paper airplanes gliding across now and then
  for (let i = 0; i < 2; i++) {
    const s = M * between(r, 0.13, 0.17);
    const ltr = i === 0;
    const y0 = H * between(r, 0.2, 0.7);
    const y1 = y0 + H * between(r, -0.25, 0.1);
    h += el(
      'notebook-plane',
      {
        left: '0',
        top: '0',
        width: `${fx(s)}px`,
        height: `${fx(s * 0.6)}px`,
        '--x0': ltr ? `${fx(-s * 1.3)}px` : `${fx(W + s * 0.3)}px`,
        '--x1': ltr ? `${fx(W + s * 0.3)}px` : `${fx(-s * 1.3)}px`,
        '--xm': `${fx(W * between(r, 0.4, 0.6))}px`,
        '--y0': `${fx(y0)}px`,
        '--ym': `${fx((y0 + y1) / 2 - H * between(r, 0.03, 0.08))}px`,
        '--y1': `${fx(y1)}px`,
        '--flip': ltr ? '1' : '-1',
        '--a0': deg(ltr ? -8 : 8),
        '--a1': deg(ltr ? 10 : -10),
        '--d': `${fx(between(r, 22, 30))}s`,
        '--delay': `${fx(-r() * 10 - i * 12)}s`,
      },
      PLANE
    );
  }
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The pencil draws a
 * great star in one line and a yellow one colors it in, gold star stickers are
 * stamped on, and a fleet of paper airplanes takes off.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.notebook-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 2);
  const layer = document.createElement('div');
  layer.className = 'notebook-win';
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
 * Win: the pencil draws a great star in one line and a yellow one colours it
 * in, gold star stickers are stamped on round the page, and a fleet of paper
 * airplanes takes off.
 */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const R = M * (wide ? 0.4 : 0.42);
  const [cx, cy] = [W / 2, H * (wide ? 0.46 : 0.335)];
  // the star's five points, in the order the line goes through them, with (0, 0) in its middle
  const tips = [0, 144, 288, 72, 216].map((a) => go(0, R * 0.06, a, R));
  const units = tips.map(([x, y]) => [(x / R) * 50, (y / R) * 50]); // (sketch() works in 100 units)
  const outline = `M${units.map((p) => p.map(fx).join(' ')).join('L')}Z`;
  const B = R * 1.1;
  const [DRAWN, INKED] = [1.3, 1.1]; // how long the line takes, and the colouring in (s)
  let h = sprite(
    'notebook-shape',
    cx - B,
    cy - B,
    B * 2,
    B * 2,
    '-55 -55 110 110',
    `<clipPath id="crayon-great"><path d="${outline}"/></clipPath><g clip-path="url(#crayon-great)"><path class="notebook-draw" pathLength="1" d="${scribble(r, units, 9.6)}" style="--t:1.55s;--d:${INKED}s;fill:none;stroke:#ffd65c;stroke-opacity:.8;stroke-width:4.3;stroke-linejoin:round"/></g>` +
      `<path class="notebook-draw" pathLength="1" d="${sketch(r, units, 0.5, true)}" style="--t:.3s;--d:${DRAWN}s;fill:none;stroke:#474c5e;stroke-opacity:.8;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round"/>`
  );
  // the two pencils, each with its point where the line is
  const [long, w] = [M * 0.42, M * 0.042];
  /** One of the two pencils (`drawing`), leaning to the right, its point at (0, 0). */
  const held = (drawing) =>
    `<svg viewBox="${fx(-w)} ${fx(-long)} ${fx(long)} ${fx(long + w)}"><g transform="rotate(126) translate(${fx(-long)} 0)">${drawing}</g></svg>`;
  const box = {
    left: `${fx(cx - w)}px`,
    top: `${fx(cy - long)}px`,
    width: `${fx(long)}px`,
    height: `${fx(long + w)}px`,
  };
  const stops = {};
  [...tips, tips[0]].forEach(([x, y], i) => {
    stops[`--x${i}`] = `${fx(x)}px`;
    stops[`--y${i}`] = `${fx(y)}px`;
  });
  h += el('notebook-drawer', { ...box, ...stops, '--far': `${fx(W / 2 + w * 3)}px` }, held(pencil(long, w)));
  h += el(
    'notebook-crayon',
    {
      ...box,
      '--x0': `${fx(-R)}px`,
      '--y0': `${fx(R * 0.05)}px`,
      '--x1': `${fx(R)}px`,
      '--y1': `${fx(-R * 0.05)}px`,
      '--far': `${fx(W / 2 + w * 3)}px`,
    },
    `<div class="notebook-scrub" style="--dx:${fx(R * 0.24)}px;--dy:${fx(-R * 0.34)}px">${held(colourPencil(long, w, PENCIL_PAINT.gold))}</div>`
  );
  // stickers
  edgeSpots(r, W, H, 10, M * 0.12).forEach((s, i) => {
    const size = M * between(r, 0.08, 0.13);
    h += el(
      'notebook-stamp',
      {
        left: `${fx(s.x - size / 2)}px`,
        top: `${fx(s.y - size / 2)}px`,
        width: `${fx(size)}px`,
        height: `${fx(size)}px`,
        '--r': deg(between(r, -25, 25)),
        '--t': `${fx(0.9 + i * 0.17)}s`,
      },
      STAR_STICKER
    );
  });
  // airplanes
  for (let i = 0; i < 7; i++) {
    const s = M * between(r, 0.12, 0.18);
    const x0 = W * between(r, -0.25, 0.25);
    const y0 = H * between(r, 0.75, 1.05);
    h += el(
      'notebook-launch',
      {
        left: '0',
        top: '0',
        width: `${fx(s)}px`,
        height: `${fx(s * 0.6)}px`,
        '--x0': `${fx(x0)}px`,
        '--y0': `${fx(y0)}px`,
        '--xm': `${fx(x0 + W * between(r, 0.35, 0.6))}px`,
        '--ym': `${fx(y0 - H * between(r, 0.35, 0.55))}px`,
        '--x1': `${fx(W * between(r, 1.05, 1.3))}px`,
        '--y1': `${fx(H * between(r, -0.3, 0.2))}px`,
        '--a0': deg(between(r, -40, -25)),
        '--am': deg(between(r, -30, -10)),
        '--a1': deg(between(r, -25, 5)),
        '--t': `${fx(1 + i * 0.14 + r() * 0.1)}s`,
        '--d': `${fx(between(r, 1.6, 2))}s`,
      },
      PLANE
    );
  }
  return h;
}

// ---------------- one thing at a time ----------------

/** A doodle, `size` px across, colored in with crayon, its lines wobbling. name: 'star', 'cat', 'rocket' or any other in DOODLES. */
export const doodle = (size, name = 'star') =>
  box(size, size, boilingDoodle(seeded(48), name, size / 2, size / 2, size * 0.92, 0));

/** A paper airplane, `size` px long, riding the air. */
export const airplane = (size) =>
  box(
    size,
    size,
    el(
      'notebook-hover',
      {
        left: `${fx(size * 0.02)}px`,
        top: `${fx(size * 0.21)}px`,
        width: `${fx(size * 0.96)}px`,
        height: `${fx(size * 0.58)}px`,
      },
      PLANE
    )
  );

/** A sticky note with a to-do list, `size` px across. */
export const toDoNote = (size) =>
  box(
    size,
    size,
    screen(
      `<g transform="translate(${fx(size * 0.08)} ${fx(size * 0.07)}) rotate(-4 ${fx(size * 0.42)} ${fx(size * 0.42)})">${stickyNote(seeded(4), size * 0.84)}</g>`
    )
  );

/** A pencil lying across a box `size` px wide and tall. */
export const pencilOnPaper = (size) =>
  box(
    size,
    size,
    screen(
      `<g transform="translate(${fx(size * 0.07)} ${fx(size * 0.87)}) rotate(-42)">${pencil(size * 1.17, size * 0.105)}</g>`
    )
  );

/** Colored pencils lying side by side, in a box `size` px wide and tall. */
export function colorPencils(size) {
  const [long, w] = [size * 1.02, size * 0.105];
  const lying = Object.values(PENCIL_PAINT)
    .map((paint, i) =>
      put(
        colourPencil(long * [0.94, 1, 0.9, 0.97][i], w, paint),
        size * [0.02, 0, 0.05, -0.02][i],
        w * 1.24 * (i - 1.5),
        1
      )
    )
    .join('');
  return box(
    size,
    size,
    screen(`<g transform="translate(${fx(size * 0.14)} ${fx(size * 0.8)}) rotate(-40)">${lying}</g>`)
  );
}

/** Strips of patterned paper tape, across a box `size` px wide and tall. */
export const paperTapes = (size) =>
  box(
    size,
    size,
    screen(
      [
        [0.27, -9, ['#7fcfc4', '#ffffff']],
        [0.5, 5, ['#f7a8b8', '#ffffff']],
        [0.73, -4, ['#ffd97a', '#ffffff']],
      ]
        .map(
          ([y, turn, paint]) =>
            `<g transform="translate(${fx(size / 2)} ${fx(size * y)}) rotate(${turn})">${paperTape(size * 0.8, size * 0.15, paint)}</g>`
        )
        .join('')
    )
  );

/** A gold star sticker, `size` px across, stamped on again now and then. */
export const goldStar = (size) =>
  box(
    size,
    size,
    el(
      'notebook-sticker',
      {
        left: `${fx(size * 0.03)}px`,
        top: `${fx(size * 0.03)}px`,
        width: `${fx(size * 0.94)}px`,
        height: `${fx(size * 0.94)}px`,
      },
      STAR_STICKER
    )
  );

/** The ring a coffee cup left, `size` px across. */
export const coffeeStain = (size) =>
  box(size, size, screen(coffeeRing(seeded(11), size / 2, size / 2, size * 0.44)));

/** Ruled paper with its margin and its holes, filling a box of `w` x `h` px. */
export function linedPaper(w, h) {
  const gap = Math.max(18, Math.min(w, h) * 0.11);
  const margin = Math.round(Math.max(gap * 2, w * 0.13));
  const n = Math.max(2, Math.round(h / (gap * 5))); // holes
  let art = ruledPaper(w, h, gap, gap * 1.4, margin);
  for (let i = 0; i < n; i++) art += punchedHole(margin * 0.45, (h * (i + 0.5)) / n, gap * 0.36);
  return box(w, h, el('notebook-page', { inset: '0' }) + screen(art), 'notebook-cut');
}

// ---------------- how they're drawn ----------------

/**
 * A pencil line through `pts` (in a 100-unit box), a little shaky: each
 * segment is split and nudged by up to `j`, so every copy (with its own random
 * numbers) comes out slightly different, like a line drawn again by hand. Its
 * bends are rounded, and its sharp corners stay sharp.
 */
function sketch(r, pts, j = 1.4, closed = false) {
  const all = [];
  for (const p of closed ? [...pts, pts[0]] : pts) {
    const last = all[all.length - 1];
    // (points closer together than the shake would only make a tangle)
    if (!last || Math.hypot(p[0] - last[0], p[1] - last[1]) > j * 1.6) all.push(p);
  }
  const out = [];
  for (let i = 0; i < all.length - 1; i++) {
    const [x0, y0] = all[i];
    const [x1, y1] = all[i + 1];
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 9));
    // the point the line came here from, to see how sharply it turns
    const [xb, yb] = all[i - 1] || [x0, y0];
    const ahead = (x0 - xb) * (x1 - x0) + (y0 - yb) * (y1 - y0);
    const sharp = ahead < 0.6 * Math.hypot(x0 - xb, y0 - yb) * Math.hypot(x1 - x0, y1 - y0);
    for (let k = 0; k < n; k++) {
      const t = k / n;
      out.push([x0 + (x1 - x0) * t + between(r, -j, j), y0 + (y1 - y0) * t + between(r, -j, j)]);
      if (!k && i && sharp) out.push(out[out.length - 1]); // (twice, so the curve goes right to it)
    }
  }
  const [lx, ly] = all[all.length - 1];
  out.push([lx + between(r, -j, j), ly + between(r, -j, j)]);
  // smooth: a curve through the midpoints
  let d = `M${fx(out[0][0])} ${fx(out[0][1])}`;
  for (let i = 1; i < out.length - 1; i++) {
    const mx = (out[i][0] + out[i + 1][0]) / 2;
    const my = (out[i][1] + out[i + 1][1]) / 2;
    d += `Q${fx(out[i][0])} ${fx(out[i][1])} ${fx(mx)} ${fx(my)}`;
  }
  const z = out[out.length - 1];
  return d + `L${fx(z[0])} ${fx(z[1])}`;
}

/** Points round an ellipse (centre cx,cy; radii rx,ry), from angle a0, `turns` times round: n+1 points. */
function ring(cx, cy, rx, ry, n = 24, a0 = 0, turns = 1) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = a0 + (i / n) * Math.PI * 2 * turns;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });
}

/** Points round the outside of some circles [x, y, radius] laid over each other, seen from (cx, cy); nothing lower than `base`. */
function roundThem(cx, cy, circles, base = 100, n = 28) {
  return Array.from({ length: n }, (_, i) => {
    const [ux, uy] = [Math.cos((i / n) * Math.PI * 2), Math.sin((i / n) * Math.PI * 2)];
    let out = 0;
    for (const [x, y, rr] of circles) {
      const along = (x - cx) * ux + (y - cy) * uy;
      const inside = along * along - ((x - cx) ** 2 + (y - cy) ** 2 - rr * rr);
      if (inside > 0) out = Math.max(out, along + Math.sqrt(inside));
    }
    return [cx + ux * out, Math.min(base, cy + uy * out)];
  });
}

/** Doodles, each a list of strokes (point lists; `true` at the end closes one). */
const DOODLES = {
  // a five-pointed star, drawn in one line without lifting the pen
  star: () => {
    const p = [];
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * 4 * Math.PI) / 5;
      p.push([50 + Math.cos(a) * 42, 54 + Math.sin(a) * 42]);
    }
    return [[...p, true]];
  },
  // a spiral winding out from the middle
  spiral: () => [
    Array.from({ length: 60 }, (_, i) => [
      50 + Math.cos(i * 0.32) * i * 0.72,
      50 + Math.sin(i * 0.32) * i * 0.72,
    ]),
  ],
  // a cube in outline: its front square, then the edges of its top and side
  cube: () => [
    [[18, 36], [62, 36], [62, 80], [18, 80], true],
    [
      [38, 18],
      [82, 18],
      [82, 62],
      [62, 80],
    ],
    [
      [18, 36],
      [38, 18],
    ],
    [
      [62, 36],
      [82, 18],
    ],
  ],
  // a heart
  heart: () => [
    Array.from({ length: 33 }, (_, i) => {
      const t = (i / 32) * Math.PI * 2;
      return [
        50 + 2.6 * 16 * Math.sin(t) ** 3,
        46 - 2.6 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)),
      ];
    }),
  ],
  // an arrow curving up to the right, and its head
  arrow: () => [
    [
      [10, 80],
      [30, 50],
      [55, 40],
      [86, 22],
    ],
    [
      [66, 18],
      [86, 22],
      [78, 40],
    ],
  ],
  // a flower: a round middle with six round petals
  flower: () => {
    const s = [ring(50, 50, 10, 10, 14)];
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      s.push(ring(50 + Math.cos(a) * 27, 50 + Math.sin(a) * 27, 15, 15, 16, a));
    }
    return s;
  },
  // a lightning bolt
  bolt: () => [[[56, 6], [30, 52], [50, 52], [40, 94], [72, 40], [52, 40], [66, 6], true]],
  // a smiling face: a circle, two eyes and a curved mouth
  smiley: () => [
    ring(50, 50, 40, 40, 28),
    [
      [36, 38],
      [37, 42],
    ],
    [
      [63, 38],
      [64, 42],
    ],
    ring(50, 54, 22, 18, 10, 0.35, 0.36),
  ],
  // a cloud: four bumps over a flat bottom
  cloud: () => [
    [
      ...roundThem(
        50,
        58,
        [
          [25, 60, 15],
          [42, 44, 18],
          [65, 48, 16],
          [79, 62, 13],
          [50, 62, 20],
        ],
        74
      ),
      true,
    ],
  ],
  // a game of noughts and crosses: the grid, two crosses and a nought
  grid: () => [
    [
      [36, 10],
      [34, 90],
    ],
    [
      [64, 10],
      [66, 90],
    ],
    [
      [10, 36],
      [90, 34],
    ],
    [
      [10, 64],
      [90, 66],
    ],
    [
      [14, 14],
      [28, 28],
    ],
    [
      [28, 14],
      [14, 28],
    ],
    ring(50, 50, 9, 9, 14),
    [
      [72, 72],
      [86, 86],
    ],
    [
      [86, 72],
      [72, 86],
    ],
  ],
  // a planet with a ring round it
  planet: () => [ring(50, 50, 24, 24, 24), ring(50, 52, 46, 12, 28, -0.2)],
  // a sun: a circle with nine rays
  sun: () => {
    const s = [ring(50, 50, 18, 18, 18)];
    for (let k = 0; k < 9; k++) {
      const a = (k / 9) * Math.PI * 2;
      s.push([
        [50 + Math.cos(a) * 28, 50 + Math.sin(a) * 28],
        [50 + Math.cos(a) * 42, 50 + Math.sin(a) * 42],
      ]);
    }
    return s;
  },
  // a house with a door, a window and a chimney
  house: () => [
    [
      [14, 48],
      [50, 16],
      [86, 48],
    ],
    [
      [25, 42],
      [25, 86],
      [75, 86],
      [75, 42],
    ],
    [
      [36, 86],
      [36, 62],
      [50, 62],
      [50, 86],
    ],
    [[57, 54], [68, 54], [68, 65], [57, 65], true],
    [
      [64, 26],
      [64, 12],
      [74, 12],
      [74, 35],
    ],
  ],
  // a fish blowing bubbles
  fish: () => [
    ring(44, 54, 29, 18, 24),
    [
      [72, 50],
      [92, 36],
      [87, 54],
      [92, 72],
      [72, 58],
    ],
    ring(28, 49, 2, 2, 5),
    [
      [39, 42],
      [44, 54],
      [39, 66],
    ],
    ring(9, 36, 3.6, 3.6, 8),
    ring(16, 21, 2.6, 2.6, 7),
  ],
  // a cat's face with whiskers
  cat: () => [
    [
      [20, 44],
      [18, 14],
      [38, 28],
      [62, 28],
      [82, 14],
      [80, 44],
      [80, 60],
      [68, 77],
      [50, 83],
      [32, 77],
      [20, 60],
      true,
    ],
    [
      [36, 46],
      [36, 52],
    ],
    [
      [64, 46],
      [64, 52],
    ],
    [[46, 58], [54, 58], [50, 63], true],
    [
      [50, 63],
      [49, 69],
      [43, 72],
      [38, 69],
    ],
    [
      [49, 69],
      [56, 72],
      [61, 69],
    ],
    [
      [29, 62],
      [6, 57],
    ],
    [
      [29, 67],
      [7, 70],
    ],
    [
      [71, 62],
      [94, 57],
    ],
    [
      [71, 67],
      [93, 70],
    ],
  ],
  // a rocket taking off
  rocket: () => [
    [[50, 5], [64, 24], [67, 54], [61, 70], [39, 70], [33, 54], [36, 24], true],
    ring(50, 36, 8, 8, 12),
    [
      [34, 48],
      [18, 65],
      [20, 80],
      [38, 67],
    ],
    [
      [66, 48],
      [82, 65],
      [80, 80],
      [62, 67],
    ],
    [
      [42, 72],
      [39, 86],
      [46, 80],
      [50, 95],
      [54, 80],
      [61, 86],
      [58, 72],
    ],
  ],
  // two notes joined by a beam
  notes: () => [
    ring(28, 77, 12, 9, 12),
    ring(74, 68, 12, 9, 12),
    [
      [40, 76],
      [40, 22],
    ],
    [
      [86, 67],
      [86, 13],
    ],
    [
      [40, 22],
      [86, 13],
    ],
    [
      [40, 34],
      [86, 25],
    ],
  ],
  // a tree with a round, bumpy top
  tree: () => [
    [
      ...roundThem(50, 38, [
        [50, 20, 14],
        [68, 27, 14],
        [74, 44, 14],
        [60, 56, 13],
        [40, 56, 13],
        [26, 44, 14],
        [32, 27, 14],
      ]),
      true,
    ],
    [
      [43, 68],
      [44, 80],
      [38, 93],
      [62, 93],
      [56, 80],
      [57, 68],
    ],
    [
      [14, 93],
      [86, 93],
    ],
  ],
  // a row of four loops, as in handwriting practice
  loops: () => [
    Array.from({ length: 80 }, (_, i) => {
      const t = (i / 79) * Math.PI * 2 * 4;
      return [8 + i * 1.05 + Math.cos(t) * 9, 52 - Math.sin(t) * 16];
    }),
  ],
};

// What the doodles are coloured in with: [which of its strokes to fill, colour] each. (The others stay plain pencil.)
const CRAYONS = {
  star: [[0, '#ffd24a']],
  cube: [[0, '#8ed8cc']],
  heart: [[0, '#f26d75']],
  flower: [...[1, 2, 3, 4, 5, 6].map((k) => [k, '#f893b6']), [0, '#ffd24a']],
  bolt: [[0, '#ffc62e']],
  smiley: [[0, '#ffdc62']],
  cloud: [[0, '#b2d9f6']],
  planet: [[0, '#bba1ea']],
  sun: [[0, '#ffbb38']],
  house: [
    [1, '#ffe3a0'],
    [0, '#f07262'],
    [2, '#bd9066'],
    [3, '#94ccf2'],
  ],
  fish: [
    [1, '#ff9a55'],
    [0, '#ffb067'],
  ],
  cat: [[0, '#f8ac62']],
  rocket: [
    [4, '#ffb83e'],
    [2, '#f07262'],
    [3, '#f07262'],
    [0, '#e2e8f3'],
    [1, '#86caf4'],
  ],
  notes: [
    [0, '#6c90e6'],
    [1, '#6c90e6'],
  ],
  tree: [
    [1, '#bd9066'],
    [0, '#8fce74'],
  ],
};

/** Crayon strokes to and fro across the box round `pts` ([x, y] each), `gap` apart, as path data. */
function scribble(r, pts, gap) {
  const [xs, ys] = [pts.map((p) => p[0]), pts.map((p) => p[1])];
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys) - gap, Math.max(...ys) + gap];
  const lean = (y1 - y0) * 0.7;
  let d = '';
  for (let x = x0 - lean, up = false; x < x1 + gap; x += gap / 2, up = !up)
    d += `${d ? 'L' : 'M'}${fx(x + (up ? lean : 0) + between(r, -0.2, 0.2) * gap)} ${fx((up ? y0 : y1) + between(r, -0.3, 0.3) * gap)}`;
  return d;
}

/** A doodle's colouring in, in a 100-unit box: crayon inside its lines, more or less. */
function crayoned(r, name) {
  const strokes = DOODLES[name]();
  return (CRAYONS[name] || [])
    .map(([k, colour]) => {
      const pts = strokes[k].filter((p) => p !== true);
      const shape = `M${pts.map((p) => p.map(fx).join(' ')).join('L')}Z`;
      const id = `crayon-${name}${k}`;
      // (paper under it, or what it's drawn over would show between the strokes)
      return `<clipPath id="${id}"><path d="${shape}"/></clipPath><path d="${shape}" style="fill:#fbf9f2"/><g clip-path="url(#${id})"><path d="${shape}" style="fill:${colour};fill-opacity:.42"/><path d="${scribble(r, pts, 7.6)}" style="fill:none;stroke:${colour};stroke-opacity:.82;stroke-width:3.1;stroke-linejoin:round"/></g>`;
    })
    .join('');
}

/** One doodle, coloured in, as three shaky copies of its lines, shown one after another (the "line boil" of hand-drawn cartoons). */
function boilingDoodle(r, name, x, y, size, tilt) {
  const strokes = DOODLES[name]();
  let copies = '';
  for (let c = 0; c < 3; c++) {
    let d = '';
    for (const s of strokes) {
      const closed = s[s.length - 1] === true;
      const pts = closed ? s.slice(0, -1) : s;
      // (little things are drawn with less of a shake)
      const across = Math.max(...pts.map((p) => Math.hypot(p[0] - pts[0][0], p[1] - pts[0][1])));
      d += sketch(r, pts, Math.min(1.5, across / 7), closed);
    }
    copies += `<svg viewBox="0 0 100 100"><path d="${d}" style="fill:none;stroke:#474c5e;stroke-opacity:.62;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round"/></svg>`;
  }
  const at = {
    left: `${fx(x - size / 2)}px`,
    top: `${fx(y - size / 2)}px`,
    width: `${fx(size)}px`,
    height: `${fx(size)}px`,
    transform: `rotate(${deg(tilt)})`,
  };
  const colours = crayoned(r, name);
  return (
    (colours && el('notebook-shape', at, `<svg viewBox="0 0 100 100">${colours}</svg>`)) +
    el('notebook-boil', { ...at, '--delay': `${fx(-r() * 0.6)}s` }, copies)
  );
}

/** A folded paper airplane seen from above, pointing right (100 x 60 box). */
const PLANE =
  '<svg viewBox="0 0 100 60">' +
  '<path d="M96 30L8 4 30 30 8 56Z" style="fill:#5a6070;fill-opacity:.12" transform="translate(5 7)"/>' +
  '<path d="M96 30L8 4 30 30Z" style="fill:#ffffff;stroke:#8f95a6;stroke-width:1;stroke-linejoin:round"/>' +
  '<path d="M96 30L30 30 8 56Z" style="fill:#eef0f5;stroke:#8f95a6;stroke-width:1;stroke-linejoin:round"/>' +
  '<path d="M96 30L36 33 22 44Z" style="fill:#d9dce6"/>' +
  '<path d="M96 30L30 30" style="stroke:#8f95a6;stroke-width:1"/>' +
  '</svg>';

/** A gold star sticker (for the win). */
const STAR_STICKER =
  '<svg viewBox="-12 -12 24 24">' +
  '<path d="M0-10.5 3.1-3.6 10.5-3.1 4.9 1.8 6.6 9.2 0 5.3-6.6 9.2-4.9 1.8-10.5-3.1-3.1-3.6Z" style="fill:#f6c33b;stroke:#d69214;stroke-width:1.1;stroke-linejoin:round"/>' +
  '<path d="M-1.8-6.2-.6-3.4" style="stroke:#fff6c8;stroke-width:1.4;stroke-linecap:round"/>' +
  '</svg>';

/** Ruled lines `gap` px apart, from `y` px down, and the red margin `margin` px in (none at 0). */
function ruledPaper(W, H, gap, y, margin) {
  let rules = '';
  for (; y < H; y += gap) rules += `M0 ${fx(y)}H${fx(W)}`;
  return (
    `<path d="${rules}" style="stroke:#8fb8e3;stroke-opacity:.6;stroke-width:1"/>` +
    (margin
      ? `<path d="M${margin} 0V${fx(H)}M${margin + 3} 0V${fx(H)}" style="stroke:#e98585;stroke-opacity:.75;stroke-width:1"/>`
      : '')
  );
}

/** A hole punched in the paper, `hr` px from its middle to its edge: the top edge throws a shadow into it. */
const punchedHole = (cx, cy, hr) =>
  `<circle cx="${fx(cx)}" cy="${fx(cy)}" r="${fx(hr)}" style="fill:#e4decd"/>` +
  `<path d="M${fx(cx - hr)} ${fx(cy)}A${fx(hr)} ${fx(hr)} 0 0 1 ${fx(cx + hr)} ${fx(cy)}A${fx(hr * 1.12)} ${fx(hr * 1.12)} 0 0 0 ${fx(cx - hr)} ${fx(cy)}Z" style="fill:#c6bfaa"/>`;

/** The ring a coffee cup leaves: a stain darker at its rim, not quite closed. */
function coffeeRing(r, cx, cy, rr) {
  let g = `<circle cx="${fx(cx)}" cy="${fx(cy)}" r="${fx(rr)}" style="fill:#b5844e;fill-opacity:.05"/>`;
  for (let k = 0; k < 3; k++) {
    const a0 = r() * Math.PI * 2;
    const span = between(r, 1.2, 2.2) * Math.PI;
    const rk = rr * between(r, 0.96, 1.03);
    // (more than a full turn is the whole ring)
    const [from, to] = [a0, a0 + Math.min(span, Math.PI * 1.98)].map(
      (a) => `${fx(cx + Math.cos(a) * rk)} ${fx(cy + Math.sin(a) * rk)}`
    );
    g += `<path d="M${from}A${fx(rk)} ${fx(rk)} 0 ${span > Math.PI ? 1 : 0} 1 ${to}" style="fill:none;stroke:#9b6a35;stroke-opacity:${fx(between(r, 0.12, 0.22))};stroke-width:${fx(between(r, 2, 4.5) * Math.max(1, rr / 90))};stroke-linecap:round"/>`;
  }
  return g;
}

/** A pencil `len` px long and `w` px thick, lying along the x axis from its eraser at 0 to its point, with its shadow. */
function pencil(len, w) {
  const h = w / 2;
  const cut = len - w * 2.3; // where it has been sharpened to
  const outline = `M${fx(h * 0.6)} ${fx(-h)}H${fx(cut)}L${fx(len)} 0 ${fx(cut)} ${fx(h)}H${fx(h * 0.6)}Q0 ${fx(h)} 0 0 0 ${fx(-h)} ${fx(h * 0.6)} ${fx(-h)}Z`;
  /** One of the three painted sides we see, from y0 to y1 of its thickness: the paint ends in a curve. */
  const side = (y0, y1, c) =>
    `<path d="M${fx(w * 2.2)} ${fx(y0 * w)}H${fx(cut)}Q${fx(cut + w * 0.42)} ${fx(((y0 + y1) / 2) * w)} ${fx(cut)} ${fx(y1 * w)}H${fx(w * 2.2)}Z" style="fill:${c}"/>`;
  return (
    `<path d="${outline}" transform="translate(${fx(w * 0.12)} ${fx(w * 0.16)})" style="fill:#5a5040;fill-opacity:.18"/>` +
    `<path d="M${fx(cut)} ${fx(-h)}L${fx(len)} 0 ${fx(cut)} ${fx(h)}Z" style="fill:#efd4ad"/>` +
    `<path d="M${fx(cut)} ${fx(h)}L${fx(len)} 0 ${fx(cut)} ${fx(w / 6)}Z" style="fill:#dcb988"/>` +
    `<path d="M${fx(len - w * 0.75)} ${fx(-w * 0.163)}L${fx(len)} 0 ${fx(len - w * 0.75)} ${fx(w * 0.163)}Z" style="fill:#3d3f48"/>` +
    side(-0.5, -1 / 6, '#f8d36a') +
    side(-1 / 6, 1 / 6, '#f3bd2e') +
    side(1 / 6, 0.5, '#d99d1a') +
    `<path d="M${fx(w * 1.2)} ${fx(-h)}H${fx(h * 0.6)}Q0 ${fx(-h)} 0 0 0 ${fx(h)} ${fx(h * 0.6)} ${fx(h)}H${fx(w * 1.2)}Z" style="fill:#f29aa0"/>` +
    `<path d="M${fx(w * 1.2)} ${fx(h)}H${fx(h * 0.6)}Q0 ${fx(h)} 0 ${fx(w * 0.16)}H${fx(w * 1.2)}Z" style="fill:#dd7d86"/>` +
    `<rect x="${fx(w * 1.1)}" y="${fx(-h)}" width="${fx(w * 1.15)}" height="${fx(w)}" style="fill:#c3c6ce"/>` +
    `<rect x="${fx(w * 1.1)}" y="${fx(w / 6)}" width="${fx(w * 1.15)}" height="${fx(w / 3)}" style="fill:#a5a9b3"/>` +
    `<path d="M${fx(w * 1.38)} ${fx(-h)}V${fx(h)}M${fx(w * 1.68)} ${fx(-h)}V${fx(h)}M${fx(w * 1.98)} ${fx(-h)}V${fx(h)}" style="stroke:#8e929c;stroke-width:${fx(w * 0.06)}"/>`
  );
}

/** A coloured pencil `len` px long and `w` px thick, lying as `pencil` does. c: its paint, in the light, in the middle and in shade. */
function colourPencil(len, w, [lit, mid, dark]) {
  const h = w / 2;
  const cut = len - w * 2.1; // where it has been sharpened to
  /** One of the three painted sides we see, from y0 to y1 of its thickness. */
  const side = (y0, y1, c) =>
    `<path d="M0 ${fx(y0 * w)}H${fx(cut)}Q${fx(cut + w * 0.42)} ${fx(((y0 + y1) / 2) * w)} ${fx(cut)} ${fx(y1 * w)}H0Z" style="fill:${c}"/>`;
  return (
    `<path d="M0 ${fx(-h)}H${fx(cut)}L${fx(len)} 0 ${fx(cut)} ${fx(h)}H0Z" transform="translate(${fx(w * 0.12)} ${fx(w * 0.16)})" style="fill:#5a5040;fill-opacity:.18"/>` +
    `<path d="M${fx(cut)} ${fx(-h)}L${fx(len)} 0 ${fx(cut)} ${fx(h)}Z" style="fill:#f3dcb9"/><path d="M${fx(cut)} ${fx(h)}L${fx(len)} 0 ${fx(cut)} ${fx(w / 6)}Z" style="fill:#e0c094"/>` +
    `<path d="M${fx(len - w * 0.95)} ${fx(-w * 0.226)}L${fx(len)} 0 ${fx(len - w * 0.95)} ${fx(w * 0.226)}Q${fx(len - w * 0.8)} 0 ${fx(len - w * 0.95)} ${fx(-w * 0.226)}Z" style="fill:${mid}"/>` +
    side(-0.5, -1 / 6, lit) +
    side(-1 / 6, 1 / 6, mid) +
    side(1 / 6, 0.5, dark) +
    `<path d="M0 ${fx(-h)}H${fx(w * 0.5)}V${fx(h)}H0Z" style="fill:${dark}"/><path d="M${fx(w * 0.8)} ${fx(-h)}V${fx(h)}" style="stroke:#fff;stroke-opacity:.7;stroke-width:${fx(w * 0.12)}"/>`
  );
}

// The coloured pencils' paints.
const PENCIL_PAINT = {
  red: ['#f58a80', '#e2574f', '#b93d3a'],
  blue: ['#8fb4f2', '#5c87dd', '#3f63b4'],
  green: ['#9fdb8c', '#6cb95e', '#4b9345'],
  gold: ['#ffe28a', '#ffc83a', '#e09f16'],
};

/** A strip of patterned paper tape, `w` x `h`, its middle at (0, 0): torn at both ends, and a little see-through. */
function paperTape(w, h, [colour, stripe]) {
  const [x, y] = [w / 2, h / 2];
  let edge = `M${fx(-x)} ${fx(-y)}H${fx(x)}`;
  for (let k = 1; k <= 6; k++) edge += `L${fx(x - (k % 2 ? h * 0.16 : 0))} ${fx(-y + (h * k) / 6)}`;
  edge += `H${fx(-x)}`;
  for (let k = 5; k >= 0; k--) edge += `L${fx(-x + (k % 2 ? h * 0.16 : 0))} ${fx(-y + (h * k) / 6)}`;
  let stripes = '';
  for (let k = -x + h * 0.5; k < x - h * 0.9; k += h * 0.62)
    stripes += `M${fx(k)} ${fx(y)}l${fx(h * 0.55)} ${fx(-h)}h${fx(h * 0.24)}l${fx(-h * 0.55)} ${fx(h)}Z`;
  return `<path d="${edge}Z" transform="translate(1 2)" style="fill:#5a5040;fill-opacity:.12"/><path d="${edge}Z" style="fill:${colour};fill-opacity:.86"/><path d="${stripes}" style="fill:${stripe};fill-opacity:.7"/>`;
}

/** A sticky note `s` px across, taped down, one corner lifting: a to-do list of scribbles (no real words), half of it done. */
function stickyNote(r, s) {
  let note =
    `<path d="M3 5H${fx(s + 3)}V${fx(s * 0.92 + 5)}L${fx(s * 0.85 + 3)} ${fx(s + 6)}H3Z" style="fill:#7a6a2a;fill-opacity:.16"/>` +
    `<path d="M0 0H${fx(s)}V${fx(s * 0.92)}L${fx(s * 0.86)} ${fx(s)}H0Z" style="fill:#ffe98a"/>` +
    `<path d="M${fx(s)} ${fx(s * 0.92)}L${fx(s * 0.86)} ${fx(s)}L${fx(s * 0.88)} ${fx(s * 0.9)}Z" style="fill:#e9cf63"/>` +
    `<rect width="${fx(s)}" height="${fx(s * 0.16)}" style="fill:#f7dc6c"/>`;
  for (let k = 0; k < 4; k++) {
    const y = s * (0.32 + k * 0.17);
    /** A pen stroke on this line, starting `x` of the way across. */
    const pen = (d, x, up, c, w) =>
      `<path d="${d}" transform="translate(${fx(s * x)} ${fx(y - (s * up) / 110)}) scale(${+(s / 110).toFixed(4)})" style="fill:none;stroke:${c};stroke-width:${w};stroke-linecap:round;stroke-linejoin:round"/>`;
    // a box: four straight strokes that don't quite meet
    const [a, b, c, d, e] = Array.from({ length: 5 }, () => [between(r, -0.5, 0.5), between(r, -0.5, 0.5)]);
    note += pen(
      `M${fx(a[0])} ${fx(a[1])}L${fx(9 + b[0])} ${fx(b[1])} ${fx(9 + c[0])} ${fx(9 + c[1])} ${fx(d[0])} ${fx(9 + d[1])} ${fx(e[0])} ${fx(e[1] - 0.6)}`,
      0.1,
      6,
      '#5d5240',
      1.4
    );
    if (k < 2)
      note += pen(
        `M2 ${fx(4 + a[1])}Q3.6 5.6 4.6 ${fx(7.6 + b[1])}Q7 1.4 12.6 ${fx(-3 + c[1])}`,
        0.1,
        6,
        '#d8473f',
        2
      );
    // writing: a wavy line, each wave as tall as it likes
    const len = between(r, 0.4, 0.62);
    let writing = 'M0 0';
    for (let i = 1; i <= 15; i++)
      writing += `Q${fx((i - 0.5) * len * 6.5)} ${fx((i % 2 ? -1 : 1) * between(r, 3, 7.5))} ${fx(i * len * 6.5)} ${fx(between(r, -0.6, 0.6))}`;
    note += pen(writing, 0.26, 2, '#7d7256', 1.3);
  }
  return `${note}<g transform="translate(${fx(s * 0.5)} ${fx(s * 0.015)}) rotate(-4)">${paperTape(s * 0.5, s * 0.15, ['#7fcfc4', '#ffffff'])}</g>`;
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
const fx = (n) => Math.round(n * 100) / 100;
/**
 * A <div> of a scene, as HTML (notebook.css places it absolutely). `cls`: its classes;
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
const screen = (inner, cls = 'notebook-full') =>
  `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;
/** Some spots around the edges of the screen, away from the crossword in the middle. */
function edgeSpots(r, W, H, n, size) {
  const spots = [];
  for (let tries = 0; spots.length < n && tries < n * 60; tries++) {
    const x = between(r, size * 0.6, W - size * 0.6);
    const y = between(r, size * 0.6, H - size * 0.6);
    const edge = x < W * 0.2 || x > W * 0.8 || y < H * 0.13 || y > H * 0.86;
    if (!edge) continue;
    if (spots.some((s) => Math.hypot(s.x - x, s.y - y) < size * 1.25)) continue;
    spots.push({ x, y });
  }
  return spots;
}
/** SVG drawn in its own units, put at (x, y) and scaled by s (sx, sy to stretch or flip). */
const put = (inner, x, y, sx, sy = sx) =>
  `<g transform="translate(${fx(x)} ${fx(y)}) scale(${+sx.toFixed(4)} ${+sy.toFixed(4)})">${inner}</g>`;
/** A small picture as its own element: its top left at (x, y), w wide and h tall, the SVG in a `box` viewBox. */
const sprite = (cls, x, y, w, h, box, inner, vars = {}) =>
  el(
    cls,
    { left: `${fx(x)}px`, top: `${fx(y)}px`, width: `${fx(w)}px`, height: `${fx(h)}px`, ...vars },
    `<svg viewBox="${box}" style="width:100%;height:100%">${inner}</svg>`
  );
/** A point `d` away from (x, y) in direction `a` (degrees, 0 is up, clockwise). */
const go = (x, y, a, d) => [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="notebook ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper =
  'repeating-linear-gradient(transparent 0 27px, rgba(143, 184, 227, 0.5) 27px 28px) #fbf9f2';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'airplane', name: { en: 'Paper airplane', es: 'Avión de papel' }, draw: (s) => airplane(s) },
  { id: 'cat', name: { en: 'Cat', es: 'Gato' }, draw: (s) => doodle(s, 'cat') },
  { id: 'note', name: { en: 'Sticky note', es: 'Nota adhesiva' }, draw: (s) => toDoNote(s) },
  { id: 'rocket', name: { en: 'Rocket', es: 'Cohete' }, draw: (s) => doodle(s, 'rocket') },
  { id: 'pencil', name: { en: 'Pencil', es: 'Lápiz' }, draw: (s) => pencilOnPaper(s) },
  { id: 'pencils', name: { en: 'Colored pencils', es: 'Lápices de colores' }, draw: (s) => colorPencils(s) },
  { id: 'planet', name: { en: 'Planet', es: 'Planeta' }, draw: (s) => doodle(s, 'planet') },
  {
    id: 'lined-paper',
    name: { en: 'Lined paper', es: 'Papel rayado' },
    fills: true,
    wide: true,
    draw: (w, h) => linedPaper(w, h),
  },
  { id: 'gold-star', name: { en: 'Gold star', es: 'Estrella dorada' }, draw: (s) => goldStar(s) },
  { id: 'smiley', name: { en: 'Smiley', es: 'Carita feliz' }, draw: (s) => doodle(s, 'smiley') },
  { id: 'tape', name: { en: 'Paper tape', es: 'Cinta de papel' }, draw: (s) => paperTapes(s) },
  { id: 'fish', name: { en: 'Fish', es: 'Pez' }, draw: (s) => doodle(s, 'fish') },
  { id: 'coffee-ring', name: { en: 'Coffee ring', es: 'Mancha de café' }, draw: (s) => coffeeStain(s) },
  { id: 'house', name: { en: 'House', es: 'Casa' }, draw: (s) => doodle(s, 'house') },
  { id: 'sun', name: { en: 'Sun', es: 'Sol' }, draw: (s) => doodle(s, 'sun') },
  { id: 'heart', name: { en: 'Heart', es: 'Corazón' }, draw: (s) => doodle(s, 'heart') },
  { id: 'music', name: { en: 'Music notes', es: 'Notas musicales' }, draw: (s) => doodle(s, 'notes') },
  { id: 'star', name: { en: 'Star', es: 'Estrella' }, draw: (s) => doodle(s, 'star') },
  { id: 'tree', name: { en: 'Tree', es: 'Árbol' }, draw: (s) => doodle(s, 'tree') },
  { id: 'flower', name: { en: 'Flower', es: 'Flor' }, draw: (s) => doodle(s, 'flower') },
  { id: 'cloud', name: { en: 'Cloud', es: 'Nube' }, draw: (s) => doodle(s, 'cloud') },
  { id: 'bolt', name: { en: 'Lightning bolt', es: 'Rayo' }, draw: (s) => doodle(s, 'bolt') },
  { id: 'spiral', name: { en: 'Spiral', es: 'Espiral' }, draw: (s) => doodle(s, 'spiral') },
  { id: 'cube', name: { en: 'Cube', es: 'Cubo' }, draw: (s) => doodle(s, 'cube') },
  { id: 'tic-tac-toe', name: { en: 'Tic-tac-toe', es: 'Tres en raya' }, draw: (s) => doodle(s, 'grid') },
  { id: 'arrow', name: { en: 'Arrow', es: 'Flecha' }, draw: (s) => doodle(s, 'arrow') },
  { id: 'loops', name: { en: 'Loops', es: 'Bucles' }, draw: (s) => doodle(s, 'loops') },
];
