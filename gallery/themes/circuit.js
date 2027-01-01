/*! Circuit, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A circuit board close to: a brain with its many legs, copper traces running
// from it to chips, resistors and capacitors, gold contacts along the bottom,
// lights that blink, and signals running along the traces. Every trace finds
// its own way round the parts, so a board can be drawn at any size. It's all
// SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and circuit.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="circuit.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, boardOf } from './circuit.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = boardOf(300, 200); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, part, brain, blinkingLight, boardOf, bundle,
// contacts.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(35), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="circuit circuit-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Circuit: a circuit board close to: a brain with its many legs, copper traces
 * running from it to chips, resistors and capacitors, gold contacts along the
 * bottom, lights that blink, and signals running along the traces.
 */
function drawScene(r, W, H) {
  const wide = W > H * 1.15;
  const { G, parts, traces, holes, fingers, screws } = layBoard(r, W, H, wide);
  const [, bx, by] = parts[0];
  layout.board = { traces: traces.map(([pts]) => pts), chip: [bx, by], G };
  let h = el('circuit-glow', {
    background: `radial-gradient(circle at ${fx(bx)}px ${fx(by)}px, rgba(74, 160, 96, 0.5), rgba(38, 92, 58, 0.28) ${fx(G * 14)}px, transparent ${fx(G * 34)}px), linear-gradient(#0c1d13, #0e2417 50%, #0a1a11)`,
  });
  /** Corners as a path. */
  const path = (pts) => `M${pts.map((p) => p.join(' ')).join('L')}`;
  const lots = [1, 2].map((width) =>
    traces
      .filter((t) => t[1] === width)
      .map(([pts]) => path(pts))
      .join('')
  );
  /** Every trace, as a line `k` steps wide (the wide ones wider). more: more CSS for each. */
  const lines = (c, k, more = '') =>
    lots
      .map((d, i) => `<path d="${d}" style="stroke:${c};stroke-width:${fx(G * (k + i * 0.22))}${more}"/>`)
      .join('');
  // the copper: a gap round each trace, then the trace, with light along it
  let copper = `<g style="fill:none;stroke-linejoin:round;stroke-linecap:round">${lines(COPPER.gap, 0.62)}${lines(COPPER.trace, 0.34)}${lines(COPPER.shine, 0.09, ';stroke-opacity:.75')}</g>`;
  // holes through the board: at the ends of some traces, and dotted about to join its two sides
  const dots = Array.from({ length: Math.round((W * H) / (G * G * 34)) }, () => [
    Math.round(r() * (W / G)) * G + G / 2,
    Math.round(r() * (H / G)) * G + G / 2,
  ]);
  copper += `<path d="${dots.map(([x, y]) => `M${fx(x)} ${fx(y)}h.01`).join('')}" style="stroke:#2d6a47;stroke-width:${fx(G * 0.26)};stroke-linecap:round"/>`;
  copper += `<path d="${holes.map(([x, y]) => ring(x, y, G * 0.27)).join('')}" style="fill:#07120c;stroke:${COPPER.gold};stroke-width:${fx(G * 0.17)}"/>`;
  // the contacts along the bottom edge
  copper += `<path d="${fingers.map((x) => `M${fx(x - G * 0.34)} ${fx(H - G * 2.5)}h${fx(G * 0.68)}V${H + 4}h${fx(-G * 0.68)}Z`).join('')}" style="fill:url(#circuit-gold)"/>`;
  // a hole for a screw in each top corner
  for (const at of screws) {
    copper += `<circle cx="${fx(at[0])}" cy="${fx(at[1])}" r="${fx(G * 1.55)}" style="fill:#0a1810;stroke:${COPPER.gold};stroke-width:${fx(G * 0.62)}"/><path d="${Array.from(
      { length: 8 },
      (_, k) =>
        `M${go(...at, k * 45, G * 1.55)
          .map(fx)
          .join(' ')}h.01`
    ).join('')}" style="stroke:#0a1810;stroke-width:${fx(G * 0.26)};stroke-linecap:round"/>`;
  }
  // the parts, on their gold pads, with their names printed beside them
  let soldered = '';
  let pads = '';
  let silk = '';
  const lights = [];
  for (const [kind, x, y, turn, name] of parts) {
    const { half, body, draw, pads: at } = PARTS[kind];
    const [a, b] = turn % 2 ? [half[1], half[0]] : half;
    const put10 = `transform="translate(${fx(x)} ${fx(y)}) rotate(${turn * 90}) scale(${fx(G / 10)})"`;
    if (kind !== 'brain')
      pads += `<path ${put10} d="${at.map(([u, v]) => `M${u * 10 - 4.5} ${v * 10 - 5}h9v10h-9Z`).join('')}" style="fill:${COPPER.gold}"/>`;
    const [sx, sy] = [
      [2, 3.5],
      [3.5, -2],
      [-2, -3.5],
      [-3.5, 2],
    ][turn]; // (to the lower right, however it's turned)
    soldered += `<g ${put10}><rect x="${-body[0] + sx}" y="${-body[1] + sy}" width="${body[0] * 2}" height="${body[1] * 2}" rx="3" style="fill:#000;fill-opacity:.36"/>${draw(r, Number(name.slice(1)))}</g>`;
    silk += `<text x="${fx(x + a * G + G * 0.15)}" y="${fx(y - b * G + G * 0.2)}" style="font:600 ${fx(G * 0.66)}px ui-monospace,Menlo,Consolas,monospace">${name}</text>`;
    if (kind === 'light') lights.push([x, y]);
  }
  h +=
    defsGold() +
    screen(copper) +
    screen(`${pads}<g style="fill:${COPPER.silk};fill-opacity:.5;stroke:none">${silk}</g>${soldered}`);
  // the light is on the brain: further off, the board is in the dark (and quieter behind the game)
  h += el('circuit-glow', {
    background: `radial-gradient(circle at ${fx(bx)}px ${fx(by)}px, transparent ${fx(G * 9)}px, rgba(5, 13, 8, 0.32) ${fx(G * 17)}px, rgba(5, 13, 8, 0.6) ${fx(G * 32)}px)`,
  });
  // the brain's mark lights up, slowly, over and over, and the lights blink
  const S = G * 10;
  h += sprite(
    'circuit-mark',
    bx - S / 2,
    by - S / 2,
    S,
    S,
    '-50 -50 100 100',
    `<g style="fill:none;stroke:#7dff5a;stroke-opacity:.3;stroke-width:5">${BRAIN_MARK}</g><g style="fill:none;stroke:#b9ff9f;stroke-width:1.8">${BRAIN_MARK}</g>`
  );
  lights.slice(0, 9).forEach(([x, y], i) => {
    const s = G * 3.4;
    const c = i % 3 ? '125, 255, 90' : '255, 181, 71';
    h += el('circuit-led', {
      left: `${fx(x - s / 2)}px`,
      top: `${fx(y - s / 2)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      background: `radial-gradient(closest-side, #fff, rgba(${c}, 0.95) 17%, rgba(${c}, 0.34) 34%, rgba(${c}, 0.1) 62%, transparent)`,
      '--d': `${fx(between(r, 1.4, 4.2))}s`,
      '--delay': `${fx(-r() * 4)}s`,
    });
  });
  // signals: sparks running along the longest traces, and a while of nothing before the next. (Each
  // has steps of its own to go through, so they're written out here and not in the styles.)
  let runs = '';
  /** How long a trace is, corner to corner. */
  const length = (pts) =>
    pts.reduce((sum, [x, y], k) => (k ? sum + Math.hypot(x - pts[k - 1][0], y - pts[k - 1][1]) : 0), 0);
  const longest = traces
    .map(([pts]) => [length(pts), pts])
    .filter(([len]) => len > G * 9)
    .sort((p, q) => q[0] - p[0])
    .slice(0, 13);
  longest.forEach(([len, pts], i) => {
    const name = `trace${Math.round(W)}x${Math.round(H)}n${i}`;
    const way = i % 3 ? pts : [...pts].reverse();
    let run = 0;
    let steps = '';
    way.forEach(([x, y], k) => {
      if (k) run += Math.hypot(x - way[k - 1][0], y - way[k - 1][1]);
      steps += `${fx((run / len) * 74)}%{transform:translate(${fx(x)}px,${fx(y)}px);opacity:1}`;
    });
    const [x, y] = way[way.length - 1];
    runs += `@keyframes ${name}{${steps}77%,100%{transform:translate(${fx(x)}px,${fx(y)}px);opacity:0}}`;
    const secs = len / (G * between(r, 9, 15)) / 0.74;
    h += el('circuit-signal', { animation: `${name} ${fx(secs)}s linear ${fx(-r() * secs)}s infinite` });
  });
  return `<style>${runs}</style>${h}`;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. A surge of power:
 * the brain lights up, and the traces after it, outward to the edges of the
 * board.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.circuit-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 4);
  const layer = document.createElement('div');
  layer.className = 'circuit-win';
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

/** Win: a surge of power: the brain lights up, and the traces after it, outward to the edges of the board. */
function drawWin(r, W, H) {
  const { traces, chip, G } = layout.board;
  const STEPS = 16;
  const far = Math.max(...traces.flat().map(([x, y]) => Math.hypot(x - chip[0], y - chip[1])));
  const rings = Array.from({ length: STEPS + 1 }, () => ({
    d: '',
    box: [Infinity, Infinity, -Infinity, -Infinity],
  }));
  for (const pts of traces)
    for (let k = 1; k < pts.length; k++) {
      // (a long run is lit a piece at a time)
      const [[x0, y0], [x1, y1]] = [pts[k - 1], pts[k]];
      const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / (G * 3)));
      for (let i = 0; i < n; i++) {
        const [a, b] = [i / n, (i + 1) / n].map((t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]);
        const step = Math.round(
          (Math.hypot((a[0] + b[0]) / 2 - chip[0], (a[1] + b[1]) / 2 - chip[1]) / far) * STEPS
        );
        const { box } = rings[Math.min(STEPS, step)];
        rings[Math.min(STEPS, step)].d += `M${fx(a[0])} ${fx(a[1])}L${fx(b[0])} ${fx(b[1])}`;
        for (const [x, y] of [a, b]) {
          box[0] = Math.min(box[0], x - G);
          box[1] = Math.min(box[1], y - G);
          box[2] = Math.max(box[2], x + G);
          box[3] = Math.max(box[3], y + G);
        }
      }
    }
  let h = '';
  rings.forEach(({ d, box }, step) => {
    if (!d) return;
    const [x, y] = [Math.max(0, box[0]), Math.max(0, box[1])];
    const [w, tall] = [Math.min(W, box[2]) - x, Math.min(H, box[3]) - y];
    if (w <= 0 || tall <= 0) return;
    h += sprite(
      'circuit-lit',
      x,
      y,
      w,
      tall,
      [x, y, w, tall].map(fx).join(' '),
      `<path d="${d}" style="stroke:#7dff5a;stroke-opacity:.24;stroke-width:${fx(G * 0.95)};stroke-linecap:round"/><path d="${d}" style="stroke:#9dff80;stroke-width:${fx(G * 0.3)};stroke-linecap:round"/>`,
      { '--t': `${fx(0.2 + (step / STEPS) * 2.1)}s`, '--o': 1, '--dur': '1.3s' }
    );
  });
  // the brain, brightest of all
  const S = G * 34;
  return (
    el('circuit-chipglow', {
      left: `${fx(chip[0] - S / 2)}px`,
      top: `${fx(chip[1] - S / 2)}px`,
      width: `${fx(S)}px`,
      height: `${fx(S)}px`,
    }) +
    h +
    sprite(
      'circuit-chipmark',
      chip[0] - G * 5,
      chip[1] - G * 5,
      G * 10,
      G * 10,
      '-50 -50 100 100',
      `<g style="fill:none;stroke:#7dff5a;stroke-opacity:.45;stroke-width:7">${BRAIN_MARK}</g><g style="fill:none;stroke:#f0ffe8;stroke-width:2.4">${BRAIN_MARK}</g>`
    )
  );
}

// ---------------- one thing at a time ----------------

/** One part on its own, `size` px across. kind: any in PARTS ('eight', 'resistor', 'can'...); n: which name it has printed on it. */
export function part(size, kind = 'eight', n = 1, seed = 3) {
  const { half, body, pads, draw } = PARTS[kind];
  const k = (size * 0.44) / Math.max(half[0] * 10 + 5, half[1] * 10 + 5, body[0] + 8);
  return box(
    size,
    size,
    screen(
      `<g transform="translate(${fx(size / 2)} ${fx(size / 2)}) scale(${fx(k)})">` +
        (kind === 'brain'
          ? ''
          : `<path d="${pads.map(([u, v]) => `M${u * 10 - 4.5} ${v * 10 - 5}h9v10h-9Z`).join('')}" style="fill:${COPPER.gold}"/>`) +
        `<rect x="${-body[0] + 2}" y="${-body[1] + 3.5}" width="${body[0] * 2}" height="${body[1] * 2}" rx="3" style="fill:#000;fill-opacity:.36"/>${draw(seeded(seed), n)}</g>`
    )
  );
}

/** The brain of the board, `size` px across, its mark lighting up and going dim. */
export function brain(size) {
  const s = size * 0.733;
  return box(
    size,
    size,
    screen(
      `<g transform="translate(${fx(size / 2)} ${fx(size / 2)}) scale(${fx(s / 100)})"><rect x="-49" y="-47" width="102" height="102" rx="5" style="fill:#000;fill-opacity:.36"/>${PARTS.brain.draw()}</g>`
    ) +
      sprite(
        'circuit-mark',
        (size - s) / 2,
        (size - s) / 2,
        s,
        s,
        '-50 -50 100 100',
        `<g style="fill:none;stroke:#7dff5a;stroke-opacity:.3;stroke-width:5">${BRAIN_MARK}</g><g style="fill:none;stroke:#b9ff9f;stroke-width:1.8">${BRAIN_MARK}</g>`
      )
  );
}

/** A light blinking on its pads, `size` px across. colour: 'r, g, b'. */
export function blinkingLight(size, colour = '125, 255, 90') {
  const s = size * 0.9;
  return box(
    size,
    size,
    screen(
      `<g transform="translate(${fx(size / 2)} ${fx(size / 2)}) scale(${fx(size / 48)})"><path d="M-19-9h9v18h-9ZM10-9h9v18h-9Z" style="fill:${COPPER.gold}"/><rect x="-12" y="-4" width="28" height="14" rx="3" style="fill:#000;fill-opacity:.36"/>${PARTS.light.draw()}</g>`
    ) +
      el('circuit-led', {
        left: `${fx((size - s) / 2)}px`,
        top: `${fx((size - s) / 2)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        background: `radial-gradient(closest-side, #fff, rgba(${colour}, 0.95) 17%, rgba(${colour}, 0.34) 34%, rgba(${colour}, 0.1) 62%, transparent)`,
        '--d': '1.6s',
        '--delay': '0s',
      })
  );
}

/** A piece of a circuit board of your own, filling a box of `w` x `h` px, signals running along it. Another `seed` lays out another. */
export function boardOf(w, h, seed = 4) {
  return box(w, h, drawScene(seeded(seed), w, h), 'circuit-cut');
}

/** Traces side by side with bends in them, and signals going along, filling a box of `w` x `h` px. */
export function bundle(w, h) {
  const G = Math.min(w, h) * 0.085;
  let d = '';
  let ends = '';
  let runs = '';
  let sparks = '';
  for (let i = 0; i < 6; i++) {
    const y = h / 2 + (i - 2.5) * G;
    const up = Math.min(h * 0.17, w * 0.1);
    const [x1, x2] = [w * 0.2 + i * G * 0.41, w * 0.62 + (5 - i) * G * 0.41];
    // (they climb at 45 degrees, go along, and come down again)
    const pts = [
      [-9, y + up],
      [x1, y + up],
      [x1 + up * 2, y - up],
      [x2, y - up],
      [x2 + up * 1.3, y + up * 0.3],
      [w + 9, y + up * 0.3],
    ];
    d += `M${pts.map((p) => p.map(fx).join(' ')).join('L')}`;
    ends += ring(x1 - G * 1.6 * (1 + (i % 2)), y + up, G * 0.24);
    const total = pts.reduce(
      (sum, p, k) => (k ? sum + Math.hypot(p[0] - pts[k - 1][0], p[1] - pts[k - 1][1]) : 0),
      0
    );
    let run = 0;
    const steps = pts.map(([x, py], k) => {
      if (k) run += Math.hypot(x - pts[k - 1][0], py - pts[k - 1][1]);
      return `${fx((run / total) * 90)}%{transform:translate(${fx(x)}px,${fx(py)}px)}`;
    });
    const name = `bundle${Math.round(w)}x${Math.round(h)}n${i}`;
    runs += `@keyframes ${name}{${steps.join('')}100%{transform:translate(${fx(w + 20)}px,${fx(y)}px)}}`;
    sparks += el('circuit-signal', {
      animation: `${name} ${fx(2.4 + ((i * 5) % 6) * 0.35)}s linear ${fx(-i * 0.7)}s infinite`,
    });
  }
  return box(
    w,
    h,
    `<style>${runs}</style>` +
      screen(
        `<g style="fill:none;stroke-linejoin:round"><path d="${d}" style="stroke:${COPPER.gap};stroke-width:${fx(G * 0.62)}"/><path d="${d}" style="stroke:${COPPER.trace};stroke-width:${fx(G * 0.36)}"/><path d="${d}" style="stroke:${COPPER.shine};stroke-width:${fx(G * 0.09)}"/></g><path d="${ends}" style="fill:#07120c;stroke:${COPPER.gold};stroke-width:${fx(G * 0.15)}"/>`
      ) +
      sparks,
    'circuit-cut'
  );
}

/** Gold contacts along the edge of a board, filling a box of `w` x `h` px, light sliding over them. */
export function contacts(w, h) {
  const G = Math.min(w, h) * 0.12;
  let d = '';
  let traces = '';
  for (let x = G * 0.8, i = 0; x < w; x += G, i++) {
    if (i % 12 > 9) continue;
    d += `M${fx(x - G * 0.34)} ${fx(h * 0.42)}h${fx(G * 0.68)}V${h + 4}h${fx(-G * 0.68)}Z`;
    traces += `M${fx(x)} ${fx(h * 0.42)}V${fx(h * 0.32)}l${fx(G * 1.5)} ${fx(-G * 1.5)}V-4`;
  }
  return box(
    w,
    h,
    defsGold() +
      screen(
        `<g style="fill:none;stroke-linejoin:round"><path d="${traces}" style="stroke:${COPPER.gap};stroke-width:${fx(G * 0.62)}"/><path d="${traces}" style="stroke:${COPPER.trace};stroke-width:${fx(G * 0.34)}"/></g><path d="${d}" style="fill:url(#circuit-gold)"/>`
      ) +
      el('circuit-gleam', {
        top: `${fx(h * 0.42)}px`,
        height: `${fx(h * 0.58)}px`,
        width: `${fx(w * 0.4)}px`,
        '--far': `${fx(w * 1.5)}px`,
      }),
    'circuit-cut'
  );
}

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

// The parts of a circuit board, each drawn about (0, 0) with 10 units to a step
// of the board's grid:
//   half   how far it reaches each way, in steps
//   body   half its width and height, in units (the size of its shadow)
//   pads   where its legs are soldered, in steps
//   draw   (r, n) => its picture; n: it's the n-th with its letter (R3, U2...)
// The board's own colours come first.
const COPPER = { gap: '#07120c', trace: '#24593b', shine: '#4a9466', gold: '#d3a047', silk: '#cfe6d6' };

/** Small letters printed on a part, about (x, y). */
function print(text, size, x = 0, y = 0, colour = '#93a39a') {
  return `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" style="fill:${colour};stroke:none;font:700 ${size}px ui-monospace,Menlo,Consolas,monospace">${text}</text>`;
}

/** A chip's legs along two sides (or along all four): at each of `spots`, from `near` to `far` out. */
function legs(spots, near, far, all) {
  return `<path d="${spots.map((x) => `M${x} ${near}V${far}M${x} ${-near}V${-far}${all ? `M${near} ${x}H${far}M${-near} ${x}H${-far}` : ''}`).join('')}" style="stroke:#c5cec8;stroke-width:4.4"/><path d="${spots.map((x) => `M${x - 1.2} ${near}V${far - 1}M${x - 1.2} ${-near}V${-far + 1}${all ? `M${near} ${x - 1.2}H${far - 1}M${-near} ${x - 1.2}H${-far + 1}` : ''}`).join('')}" style="stroke:#f4faf6;stroke-width:1"/>`;
}

const NINE = [-40, -30, -20, -10, 0, 10, 20, 30, 40];

/** A small part with a silver end each side: a body, and what's on it. */
function chipOf(body, on = '') {
  return `<path d="M-14-6.500H14V6.500H-14Z" style="fill:#c5cec8"/><path d="M-8.500-7H8.500V7H-8.500Z" style="fill:${body}"/><path d="M-8.500-7H8.500V-5H-8.500Z" style="fill:#fff;fill-opacity:.16"/>${on}`;
}

const PARTS = {
  // the brain of it, with nine legs a side
  brain: {
    half: [6, 6],
    body: [51, 51],
    pads: NINE.flatMap((v) => [
      [v / 10, 6],
      [v / 10, -6],
      [6, v / 10],
      [-6, v / 10],
    ]),
    draw: () =>
      legs(NINE, 48, 63, true) +
      '<rect x="-51" y="-51" width="102" height="102" rx="5" style="fill:#0f1412;stroke:#36433c;stroke-width:1.4"/><rect x="-45" y="-45" width="90" height="90" rx="3" style="fill:#18201c"/><path d="M-45-42Q-45-45-42-45H42Q45-45 45-42L-42 45Q-45 45-45 42Z" style="fill:#fff;fill-opacity:.035"/><circle cx="-37" cy="37" r="3.4" style="fill:#0c100e;stroke:#36433c;stroke-width:1"/>' +
      `<g style="fill:none;stroke:#7f9187;stroke-width:2">${BRAIN_MARK}</g>` +
      print('LS-2600', 9, 0, 27) +
      print('7 G 0 4', 5.5, 0, 37, '#6b7b72'),
  },
  // eight legs: a timer, an amplifier, a memory
  eight: {
    half: [4, 3],
    body: [39, 17],
    pads: [-3, -1, 1, 3].flatMap((x) => [
      [x, 3],
      [x, -3],
    ]),
    draw: (r, n) =>
      legs([-30, -10, 10, 30], 14, 31) +
      '<rect x="-39" y="-17" width="78" height="34" rx="2.5" style="fill:#141a17;stroke:#36433c;stroke-width:1"/><path d="M-39-14.500Q-39-17-36.500-17H36.500Q39-17 39-14.500V-10H-39Z" style="fill:#fff;fill-opacity:.07"/><path d="M-39-5A5 5 0 0 1-39 5Z" style="fill:#2b3630"/><circle cx="-31" cy="10" r="2.200" style="fill:#36433c"/>' +
      print(['NE555', 'LM358', '24C02', 'LM386', 'TL072'][n % 5], 11),
  },
  // a resistor, its value printed on it (103 is 10, and three noughts)
  resistor: {
    half: [1, 1],
    body: [14, 7],
    pads: [
      [-1, 0],
      [1, 0],
    ],
    draw: (r) =>
      chipOf('#171b1a', print(pick(r, ['103', '472', '220', '331', '1R0', '104']), 7, 0, 0.6, '#e8eeea')),
  },
  // a small brown capacitor
  capacitor: {
    half: [1, 1],
    body: [14, 7],
    pads: [
      [-1, 0],
      [1, 0],
    ],
    draw: () => chipOf('#a88050'),
  },
  // a can seen from above, the vent lines pressed in its lid
  can: {
    half: [3, 3],
    body: [25, 25],
    pads: [
      [-3, 0],
      [3, 0],
    ],
    draw: () =>
      '<path d="M-34-4H34V4H-34Z" style="fill:#c5cec8"/><path d="M-25-25H18L25-18V18L18 25H-25Z" style="fill:#101412;stroke:#36433c;stroke-width:1"/><circle r="22" style="fill:#aab5af"/><circle r="22" style="fill:none;stroke:#dfe7e2;stroke-width:1.600"/><path d="M-13.500-17.400A22 22 0 0 0-13.500 17.400Z" style="fill:#1a211e"/><path d="M-9 0H11M1-11V11" style="stroke:#7e8a84;stroke-width:1.600"/><path d="M-3-17A17.500 17.500 0 0 1 15-9" style="stroke:#fff;stroke-opacity:.75;stroke-width:2.200;stroke-linecap:round"/>' +
      print('100', 6.5, 7, 13, '#4c5752'),
  },
  // a light
  light: {
    half: [1, 1],
    body: [14, 7],
    pads: [
      [-1, 0],
      [1, 0],
    ],
    draw: () => chipOf('#e9efe6', '<circle r="5" style="fill:#c9d6c4"/>'),
  },
  // a crystal, which keeps time for the rest
  crystal: {
    half: [3, 2],
    body: [27, 11],
    pads: [
      [-1, 2],
      [1, 2],
    ],
    draw: () =>
      // (its two legs, bent down onto the pads)
      '<path d="M-10 8V19M10 8V19" style="stroke:#8b9791;stroke-width:3.4;stroke-linecap:round"/><path d="M-10.600 8V18M9.400 8V18" style="stroke:#dfe6e2;stroke-width:1.100;stroke-linecap:round"/>' +
      '<rect x="-27" y="-11" width="54" height="22" rx="11" style="fill:#8b9791"/><rect x="-24" y="-8.500" width="48" height="17" rx="8.500" style="fill:#c2ccc6"/><path d="M-14-5.500H13" style="stroke:#fff;stroke-opacity:.8;stroke-width:2;stroke-linecap:round"/>' +
      print('16.000', 7, 0, 1.6, '#4c5752'),
  },
  // a coil of copper wire in a black block
  coil: {
    half: [2, 2],
    body: [18, 18],
    pads: [
      [-2, 0],
      [2, 0],
    ],
    draw: () =>
      '<path d="M-24-7H24V7H-24Z" style="fill:#c5cec8"/><rect x="-18" y="-18" width="36" height="36" rx="4" style="fill:#232a26;stroke:#3d4a43;stroke-width:1"/><circle r="13.500" style="fill:#2c3530"/><circle r="9.500" style="fill:none;stroke:#b06f35;stroke-width:4.600"/><circle r="9.500" style="fill:none;stroke:#e0a05e;stroke-width:1"/><circle r="5" style="fill:#171c19"/>',
  },
};

/** The mark on the brain: three joined dots in a ring. */
const BRAIN_MARK =
  '<circle cy="-9" r="19"/><path d="M0-19L-9-3.500H9"/><circle cy="-19" r="3.600"/><circle cx="-9" cy="-3.500" r="3.600"/><circle cx="9" cy="-3.500" r="3.600"/>';

/**
 * Lays out a circuit board W x H on a grid: parts, and the copper traces that
 * join them, each found its own way round everything already there, as a
 * board's designer would have it: straight runs, 45 degree bends, and never one
 * across another. Gives { G: the grid's step in px, parts: [kind, x, y, turn,
 * name], traces: [corners, how wide], holes: where traces go through the board,
 * fingers: the gold contacts along its bottom edge, screws: holes for screws }.
 */
function layBoard(r, W, H, wide) {
  const M = Math.min(W, H);
  const G = Math.max(7, M / (wide ? 50 : 37));
  const cols = Math.ceil(W / G) + 1;
  const rows = Math.ceil(H / G) + 1;
  // which places on the grid have a part or a trace on them (1). Each has a number, and the grid a rim
  // of taken places, so nothing has to look whether it's still on the board.
  const across = cols + 2;
  /** The number of the place at step (i, j). */
  const at = (i, j) => (j + 1) * across + i + 1;
  const taken = new Uint8Array(across * (rows + 2)).fill(1);
  for (let j = 0; j < rows; j++) taken.fill(0, at(0, j), at(cols, j));
  /** Whether step (i, j) is on the board. */
  const inside = (i, j) => i >= 0 && j >= 0 && i < cols && j < rows;
  const parts = [];
  const free = []; // pads nothing goes to yet: { i, j, away: [the way out from its part] }
  const names = {};
  /** Put a part with its middle at step (i, j), turned by `turn` quarter turns. Does nothing if there's no room (or, with `sure`, puts it there anyway). */
  const place = (kind, i, j, turn = 0, sure = false) => {
    const { half, pads } = PARTS[kind];
    const [a, b] = turn % 2 ? [half[1], half[0]] : half;
    for (let y = j - b - 1; !sure && y <= j + b + 1; y++)
      for (let x = i - a - 1; x <= i + a + 1; x++) if (!inside(x, y) || taken[at(x, y)]) return false;
    for (let y = j - b; y <= j + b; y++)
      for (let x = i - a; x <= i + a; x++) if (inside(x, y)) taken[at(x, y)] = 1;
    const letter =
      { resistor: 'R', capacitor: 'C', can: 'C', light: 'D', crystal: 'Y', coil: 'L' }[kind] || 'U';
    names[letter] = (names[letter] || 0) + 1;
    parts.push([kind, i * G, j * G, turn, letter + names[letter]]);
    for (const [u, v] of pads) {
      const [x, y] = [
        [u, v],
        [-v, u],
        [-u, -v],
        [v, -u],
      ][turn % 4];
      if (inside(i + x, j + y))
        free.push({
          i: i + x,
          j: j + y,
          away: Math.abs(x) * b > Math.abs(y) * a ? [Math.sign(x), 0] : [0, Math.sign(y)],
          part: parts.length,
        });
    }
    return true;
  };
  // the eight ways a trace can go from a place, clockwise: how far each is in the grid's numbers, what
  // it costs (5 for a step, 7 for a slanting one), and how it goes across and down
  const WAYS = [1, across + 1, across, across - 1, -1, -across - 1, -across, -across + 1];
  const COST = [5, 7, 5, 7, 5, 7, 5, 7];
  const GOES = [
    [1, 0],
    [1, 1],
    [0, 1],
    [-1, 1],
    [-1, 0],
    [-1, -1],
    [0, -1],
    [1, -1],
  ];
  /** Whether a trace can go from a place one step along way k: not onto anything but `end`, and not between two things that touch at their corners. */
  const open = (from, k, end) => {
    const to = from + WAYS[k];
    if (taken[to] && to !== end) return false;
    return !(k & 1 && taken[from + WAYS[k - 1]] && taken[from + WAYS[(k + 1) & 7]]);
  };
  const steps = new Int32Array(taken.length); // how far each place is from where a trace is going
  const traces = [];
  /**
   * Lay a trace from a to b ({ i, j }) by the shortest way with the fewest bends. False if there's
   * none, or only a long way round. width: 1, or 2 for one of the wide ones.
   */
  const join = (a, b, width = 1) => {
    const [from, to] = [at(a.i, a.j), at(b.i, b.j)];
    const limit = 40 + 11 * Math.max(Math.abs(a.i - b.i), Math.abs(a.j - b.j));
    // spreading out from b until a is reached
    steps.fill(0);
    steps[to] = 1;
    const queue = [[], [to], [], [], [], [], [], []]; // the places next to look from, by how far they are (its last digit in eights)
    for (let d = 1, quiet = 0; d < limit && quiet < 8 && steps[from] !== d; d++) {
      const now = queue[d & 7];
      quiet = now.length ? 0 : quiet + 1;
      queue[d & 7] = [];
      for (const here of now) {
        if (steps[here] !== d) continue;
        for (let k = 0; k < 8; k++) {
          const next = here + WAYS[k];
          const cost = d + COST[k];
          const was = steps[next];
          if ((was && was <= cost) || !open(here, k, from)) continue;
          steps[next] = cost;
          queue[cost & 7].push(next);
        }
      }
    }
    if (!steps[from]) return false;
    // then back from a, going straight on wherever that's no longer
    let [i, j, here] = [a.i, a.j, from];
    const corners = [[i, j]];
    let last = a.away ? GOES.findIndex(([x, y]) => x === a.away[0] && y === a.away[1]) : -1;
    while (here !== to) {
      let best = -1;
      let bend = 9;
      for (let k = 0; k < 8; k++) {
        if (steps[here + WAYS[k]] !== steps[here] - COST[k] || !steps[here + WAYS[k]] || !open(here, k, to))
          continue;
        const turn = last < 0 ? 0 : Math.min((k - last + 8) % 8, (last - k + 8) % 8);
        if (turn < bend) [best, bend] = [k, turn];
      }
      if (best < 0) return false;
      if (best !== last && here !== from) corners.push([i, j]);
      last = best;
      i += GOES[best][0];
      j += GOES[best][1];
      here += WAYS[best];
      taken[here] = 1;
    }
    corners.push([i, j]);
    traces.push([corners.map(([x, y]) => [fx(x * G), fx(y * G)]), width]);
    return true;
  };

  // room for a screw in each top corner
  const screws = [3, Math.floor(W / G) - 3].map((i) => [i, 3]);
  for (const [i, j] of screws)
    for (let y = j - 2; y <= j + 2; y++) for (let x = i - 2; x <= i + 2; x++) taken[at(x, y)] = 1;
  // the parts: the brain, then the rest, each near the place given (in parts of the screen)
  /** The step nearest a place given in parts of the screen. */
  const spot = (x, y) => [Math.round((W * x) / G), Math.round((H * y) / G)];
  const brain = spot(...(wide ? [0.555, 0.5] : [0.5, 0.505]));
  place('brain', ...brain, 0, true);
  // (the fingers along the bottom edge: contacts with nothing under them)
  const fingers = [];
  const bottom = Math.floor(H / G) - 2;
  for (let i = 2; i < cols - 2; i++) {
    if (i % 12 > 9) continue;
    fingers.push(i * G);
    for (let j = bottom; j < rows; j++) taken[at(i, j)] = 1;
    free.push({ i, j: bottom, away: [0, -1], part: 'edge' });
  }
  for (const [kind, x, y, turn] of wide
    ? [
        ['eight', 0.13, 0.2, 0],
        ['eight', 0.36, 0.86, 0],
        ['eight', 0.83, 0.13, 0],
        ['eight', 0.075, 0.62, 1],
        ['eight', 0.95, 0.52, 1],
        ['can', 0.3, 0.11, 0],
        ['can', 0.93, 0.84, 1],
        ['can', 0.06, 0.88, 0],
        ['can', 0.985, 0.3, 0],
        ['crystal', 0.6, 0.15, 0],
        ['coil', 0.47, 0.13, 0],
        ['coil', 0.72, 0.89, 0],
      ]
    : [
        ['eight', 0.24, 0.12, 0],
        ['eight', 0.78, 0.28, 0],
        ['eight', 0.2, 0.72, 0],
        ['eight', 0.83, 0.68, 1],
        ['eight', 0.17, 0.35, 1],
        ['can', 0.86, 0.12, 0],
        ['can', 0.13, 0.87, 0],
        ['can', 0.88, 0.86, 1],
        ['crystal', 0.53, 0.35, 0],
        ['coil', 0.52, 0.17, 0],
        ['coil', 0.5, 0.8, 0],
      ])
    place(kind, ...spot(x, y), turn);
  // small ones scattered in between, in rows of two or three
  for (let tries = 0, n = 0; n < (W * H) / (G * G * 105) && tries < 500; tries++) {
    const [i, j] = [Math.floor(r() * cols), Math.floor(r() * (bottom - 3))];
    const kind = pick(r, ['resistor', 'resistor', 'capacitor', 'capacitor', 'light']);
    const turn = r() < 0.5 ? 1 : 0;
    const several = 1 + Math.floor(r() * 3);
    for (let k = 0; k < several; k++)
      if (place(kind, i + (turn ? k * 3 : 0), j + (turn ? 0 : k * 3), turn)) n++;
  }

  // the traces: from every leg of the brain first, then from what's left
  /** How good a place b would be for a trace from a to go to: near, and the way a's leg points. */
  const far = (a, b) => {
    const [x, y] = [b.i - a.i, b.j - a.j];
    const ahead = x * a.away[0] + y * a.away[1];
    return (
      Math.hypot(x, y) * (b.part === 'edge' ? 0.55 : 1) +
      (ahead < 1 ? 60 : 0) +
      Math.abs(x * a.away[1] + y * a.away[0]) * 0.6
    );
  };
  const holes = [];
  /** Take a pad off the list of free ones. */
  const drop = (p) => free.splice(free.indexOf(p), 1);
  /** Join a to the best place there is for it, or failing that to a hole through the board nearby. */
  const connect = (a, reach) => {
    drop(a);
    const best = free
      .filter((b) => b.part !== a.part)
      .map((b) => [far(a, b), b])
      .filter(([d]) => d < reach)
      .sort((p, q) => p[0] - q[0]);
    for (const [, b] of best.slice(0, 3))
      if (join(a, b, a.part !== 1 && r() < 0.16 ? 2 : 1)) {
        drop(b);
        return;
      }
    for (let n = 0; n < 6; n++) {
      const b = {
        i: a.i + a.away[0] * (2 + n) + Math.round(between(r, -2, 2)),
        j: a.j + a.away[1] * (2 + n) + Math.round(between(r, -2, 2)),
      };
      if (!inside(b.i, b.j) || taken[at(b.i, b.j)] || !join(a, b)) continue;
      holes.push([b.i * G, b.j * G]);
      return;
    }
  };
  // (the middle legs of each side go first: the outer ones can go round them)
  const legsOf = free
    .filter((p) => p.part === 1)
    .sort(
      (p, q) =>
        Math.min(Math.abs(p.i - brain[0]), Math.abs(p.j - brain[1])) -
        Math.min(Math.abs(q.i - brain[0]), Math.abs(q.j - brain[1]))
    );
  for (const a of legsOf) connect(a, 90);
  for (const a of free.filter((p) => p.part !== 'edge')) if (free.includes(a)) connect(a, 34);
  // long ones that only pass through: in bundles, from one side to the other
  for (const [x0, y0, x1, y1, n] of wide
    ? [
        [0, 0.33, 0.24, 0, 5],
        [1, 0.68, 0.8, 0, 4],
        [0, 0.76, 0.5, 1, 5],
      ]
    : [
        [0, 0.22, 0.45, 0, 5],
        [1, 0.4, 0.66, 0, 4],
        [0, 0.6, 0.35, 1, 4],
        [1, 0.78, 0.7, 1, 3],
      ])
    for (let k = 0; k < n; k++) {
      /** An end of the bundle's k-th trace, on the edge of the board. */
      const end = (x, y) => {
        const [i, j] = [Math.round((W * x) / G), Math.round((H * y) / G)];
        return x % 1 ? { i: i + k, j: Math.min(rows - 1, j) } : { i: Math.min(cols - 1, i), j: j + k };
      };
      const [a, b] = [end(x0, y0), end(x1, y1)];
      if (inside(a.i, a.j) && inside(b.i, b.j) && !taken[at(a.i, a.j)] && !taken[at(b.i, b.j)]) {
        taken[at(a.i, a.j)] = 1;
        join(a, b);
      }
    }
  return { G, parts, traces, holes, fingers, screws: screws.map(([i, j]) => [i * G, j * G]) };
}

/** The gradient of the gold contacts. */
const defsGold = () =>
  defs(
    lin('circuit-gold', [
      [0, '#f3cf7c'],
      [0.45, '#d3a047'],
      [1, '#a8782c'],
    ])
  );

// ---------------- small helpers ----------------

let drawings = 0;
/** Give what's in a drawing (its gradients and clip paths) ids that no other drawing on the page has: they end in its number. */
function own(html, n = ++drawings) {
  return html.replace(/( id="|url\(#|href="#)([\w-]+)/g, `$1$2-${n}`);
}

/** One of a list, at random. */
function pick(r, list) {
  return list[Math.floor(r() * list.length)];
}
/** A random number from a to b. */
const between = (r, a, b) => a + r() * (b - a);
/** An SVG as big as the scene, drawn in its pixels. */
const screen = (inner, cls = 'circuit-full') =>
  `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;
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
 * A <div> of a scene, as HTML (circuit.css places it absolutely). `cls`: its classes;
 * `vars`: what goes in its style attribute, CSS properties (left, width...) and the variables its
 * animation reads (--d, --delay...); `inner`: what's in it.
 */
function el(cls, vars, inner = '') {
  const style = Object.entries(vars)
    .map(([k, v]) => `${k}:${v}`)
    .join(';');
  return `<div class="${cls}" style="${style}">${inner}</div>`;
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
/** The stops of a gradient: [offset, colour, opacity] each. */
const gradientStops = (stops) =>
  stops
    .map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}"${a < 1 ? ` stop-opacity="${a}"` : ''}/>`)
    .join('');
/** An SVG that shows nothing itself: it holds the gradients (and clip paths) a design's other pictures use. */
const defs = (inner) => `<svg style="position:absolute;width:0;height:0"><defs>${inner}</defs></svg>`;
/** A circle as path commands, so many can share one <path>. */
const ring = (x, y, q) =>
  `M${fx(x - q)} ${fx(y)}a${fx(q)} ${fx(q)} 0 1 1 ${fx(q * 2)} 0a${fx(q)} ${fx(q)} 0 1 1 ${fx(-q * 2)} 0`;
/** A point `d` away from (x, y) in direction `a` (degrees, 0 is up, clockwise). */
const go = (x, y, a, d) => [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="circuit ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#143222, #0b1d13)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'brain', name: { en: 'Processor', es: 'Procesador' }, draw: (s) => brain(s) },
  { id: 'timer', name: { en: 'Timer chip', es: 'Chip temporizador' }, draw: (s) => part(s, 'eight', 5) },
  {
    id: 'board',
    name: { en: 'Circuit board', es: 'Placa de circuito' },
    fills: true,
    wide: true,
    draw: (w, h) => boardOf(w, h),
  },
  { id: 'led', name: { en: 'Blinking light', es: 'Luz intermitente' }, draw: (s) => blinkingLight(s) },
  { id: 'can', name: { en: 'Capacitor', es: 'Condensador' }, draw: (s) => part(s, 'can') },
  {
    id: 'bundle',
    name: { en: 'Copper traces', es: 'Pistas de cobre' },
    fills: true,
    draw: (w, h) => bundle(w, h),
  },
  { id: 'resistor', name: { en: 'Resistor', es: 'Resistencia' }, draw: (s) => part(s, 'resistor') },
  { id: 'coil', name: { en: 'Coil', es: 'Bobina' }, draw: (s) => part(s, 'coil') },
  {
    id: 'contacts',
    name: { en: 'Gold contacts', es: 'Contactos de oro' },
    fills: true,
    draw: (w, h) => contacts(w, h),
  },
  { id: 'crystal', name: { en: 'Crystal', es: 'Cristal de cuarzo' }, draw: (s) => part(s, 'crystal') },
  {
    id: 'amber',
    name: { en: 'Amber light', es: 'Luz ámbar' },
    draw: (s) => blinkingLight(s, '255, 181, 71'),
  },
];
