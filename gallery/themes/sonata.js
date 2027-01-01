/*! Sonata, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A grand piano from straight above with its lid off: keys, felt hammers,
// strings running away over the soundboard, and a mouse asleep on a cloth. It
// plays the start of the Prelude in C major by J. S. Bach by itself (you see it
// played: there's no sound): each key goes down, its hammer hops and its string
// shines. It's all SVG, moved by CSS, and the tune by a little script.
//
// To use it in a project of your own, copy this file and sonata.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="sonata.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, begin, win, mouse } from './sonata.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     const stop = begin(scene); // starts what a script moves in it (and stop() stops it)
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = mouse(200); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, begin, win, mouse, wake, runningMouse, keyboard,
// hammerRow, hammer, insidePiano, notes, sheet, floor, lyre.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(97), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="sonata sonata-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Start what a script moves in the scene, once it's on the page (nothing,
 * where less motion is asked for). place: the element background() was put
 * in. Returns a function that stops it: call that before you take the scene
 * away, or put another in its place.
 */
export function begin(place) {
  return (!still() && playTune(place)) || (() => {});
}

/**
 * Sonata: a grand piano from above with its lid off, playing by itself: keys
 * going down, felt hammers hopping, strings shining as they're struck, and a
 * mouse asleep on the name board.
 */
function drawScene(r, W, H) {
  const p = pianoPlan(W, H);
  const { M, k, well, pins, strings } = p;
  const mouse = [k * 1.75, p.name - k * 0.18, k * 2.7];
  layout.sonata = { ...p, mouse };
  const played = [...tuneByKey().keys()];
  let h = defs(PIANO_PAINT);
  h += el('sonata-glow sonata-spruce', {});
  h += screen(floorBeyond(r, p) + stringsAndPlate(r, p));
  h += `<div class="sonata-full sonata-strings">${strings
    .filter((s) => !s.black && played.includes(s.key))
    .map((s) => shaking(p, s, 'sonata-ringing'))
    .join('')}</div>`;
  h += screen(
    slab(0, well, W, pins - well + 1, 'url(#sonata-well)') +
      slab(0, well - k * 0.12, W, k * 0.16, '#d9a45a') +
      slab(0, well - k * 0.12, W, k * 0.05, '#f6dcae')
  );
  h += hammers(p);
  h += screen(
    line(
      strings
        .map((s) => `M${fx(s.x)} ${fx(pins)}L${fx(s.x + s.lean * (s.foot - well))} ${fx(well)}`)
        .join(''),
      '#d9c69c',
      Math.max(0.8, M * 0.002),
      0.75
    ) +
      dampers(p) +
      frontOf(p) +
      whiteKeys(p)
  );
  h += `<div class="sonata-full sonata-whites">${played.map((key) => keyDown(p, key)).join('')}</div>`;
  h += screen(blackKeys(p));
  h += mouseAt('sonata-bed', ...mouse, MOUSE_BED) + mouseAt('sonata-mouse', ...mouse, MOUSE_ASLEEP);
  h = `<div class="sonata-full sonata-piano">${h}</div>`;
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The mouse wakes up
 * and races along the keys: each one goes down, its string rings, and notes fly
 * up. Then every string shines at once.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.sonata-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 1);
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
  // The win's pieces come in lots, as some go behind things in the scene. These
  // are the places of the first ones; what's left goes on top of it all.
  const places = ['.sonata-strings', '.sonata-whites', '.sonata-piano'];
  const layers = drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight).map((lot, i) => {
    // (one lot, in a layer of its own at its place)
    const layer = document.createElement('div');
    layer.className = 'sonata-win';
    layer.innerHTML = own(lot, scene.dataset.n);
    (places[i] ? scene.querySelector(places[i]) : scene).append(layer);
    onTheBeat(layer.getAnimations({ subtree: true }));
    return layer;
  });
  setTimeout(() => {
    // (over: the pieces come off, and the scene can play its win again)
    layers.forEach((layer) => layer.remove());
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
 * Win: the mouse wakes, hops down and races up the keys: each goes down under
 * it, its hammer hops and its string shines, and notes fly up from them. Then
 * every string shines at once.
 */
function drawWin(r, W, H) {
  const p = layout.sonata;
  const { n, k, M, kw, strings, mouse, well } = p;
  const secs = runSecs(n);
  let onStrings = el('sonata-sweep', {
    top: 0,
    left: `${fx(-W * 0.4)}px`,
    width: `${fx(W * 0.4)}px`,
    height: `${fx(well)}px`,
    '--far': `${fx(W * 1.4)}px`,
    '--d': `${secs}s`,
  });
  let onKeys = '';
  for (const s of strings) {
    const vars = { '--t': `${fx(runTime(s.x, p))}s` };
    if (s.top < well) onStrings += shaking(p, s, 'sonata-rung', vars);
    if (!s.black) onKeys += keyDown(p, s.key, 'sonata-press', vars);
  }
  onStrings += `<div class="sonata-chorus sonata-full">${strings.map((s) => shaking(p, s, 'sonata-still')).join('')}</div>`;
  // the mouse: down from its bed onto the first key, then away
  const [mx, my, ms] = mouse;
  const [x0, y0] = [kw * 0.2, H - k * 1.45];
  let onTop = mouseAt('sonata-hopdown', mx, my, ms, MOUSE_RUNNING, {
    '--dx': `${fx(x0 - mx)}px`,
    '--dy': `${fx(y0 - my)}px`,
  });
  onTop += el(
    'sonata-scamper',
    { left: 0, top: 0, '--far': `${fx(W + k * 2 - x0)}px`, '--d': `${secs}s` },
    mouseAt('sonata-bound', x0, y0, ms, MOUSE_RUNNING)
  );
  // the notes, up from the keys as it passes
  const many = Math.round(8 + (W / H) * 5);
  for (let i = 0; i < many; i++) {
    const x = ((i + 0.6) / many) * W;
    const s = M * between(r, 0.085, 0.13);
    onTop += sprite(
      'sonata-note',
      x - s * 0.35,
      well - s * 0.4,
      s,
      s * 1.5,
      '-14 -48 40 60',
      NOTES[i % 3](i % 2 ? '#b8801c' : '#8c2038'),
      {
        '--dx': `${fx(between(r, -0.06, 0.1) * M)}px`,
        '--dy': `${fx(-well * between(r, 0.45, 0.85))}px`,
        '--a': deg(between(r, -22, 22)),
        '--d': `${fx(between(r, 1.5, 2))}s`,
        '--t': `${fx(runTime(x, p) + 0.06)}s`,
      }
    );
  }
  // at the end, glints on the gold: on the plate, and on the pins
  const spots = beside(p.side, M * 0.15).filter(([x, y], i) => i % 5 === 2 && x < W && y > 0);
  for (const s of strings) if (s.at % 6 === 3) spots.push([s.x, p.name - k * 0.5]);
  spots.forEach(([x, y], i) => {
    // a glint here, a moment after the one before
    const s = M * between(r, 0.05, 0.09);
    onTop += sprite('sonata-glint', x - s / 2, y - s / 2, s, s, '-20 -20 40 40', GLINT, {
      '--t': `${fx(2.625 + (i % 4) * 0.125)}s`,
    });
  });
  return [onStrings, onKeys, onTop];
}

// ---------------- one thing at a time ----------------

/** The mouse asleep on its cloth, `size` px across. wake() wakes it. */
export function mouse(size) {
  const at = [size / 2, size * 0.51, size * 0.94];
  return box(
    size,
    size,
    `<div class="sonata-nap">${mouseAt('sonata-bed', ...at, MOUSE_BED)}${mouseAt('sonata-mouse', ...at, MOUSE_ASLEEP)}${mouseAt('sonata-dash', ...at, MOUSE_RUNNING)}</div>`,
    'sonata-cut'
  );
}

/** The mouse in `place` (the element mouse() was put in) runs off, comes back round and goes to sleep again. Returns whether it woke. */
export function wake(place) {
  const it = place.querySelector('.sonata-nap');
  if (!it || 'awake' in it.dataset) return false;
  it.dataset.awake = '';
  setTimeout(() => delete it.dataset.awake, 2400);
  return true;
}

/** The mouse running where it is, `size` px across. */
export const runningMouse = (size) =>
  box(size, size, mouseAt('sonata-bound', size / 2, size * 0.54, size * 0.94, MOUSE_RUNNING));

/** Piano keys going down one after another, over a box of `w` x `h` px. */
export function keyboard(w, h) {
  const n = Math.max(5, Math.round(w / (h * 0.235)));
  const k = h / 4.7;
  const slip = h - k * 0.34;
  const p = { W: w, H: h, n, kw: w / n, k, first: 0, keys: slip - k * 4.15, slip };
  let down = '';
  for (let c = 0; c < n; c++)
    down += keyDown(p, c, 'sonata-down sonata-played', {
      '--d': `${fx(n * 0.18 + 0.6)}s`,
      '--delay': `${fx(c * 0.18)}s`,
    });
  return painted(
    w,
    h,
    screen(whiteKeys(p) + slab(0, 0, w, p.keys, '#b32b47')) + down + screen(blackKeys(p)),
    'sonata-cut'
  );
}

/** A row of felt hammers hopping one after another, over a box of `w` x `h` px. */
export function hammerRow(w, h) {
  const n = Math.max(3, Math.round(w / (h * 0.34)));
  const kw = w / n;
  const strings = Array.from({ length: n }, (_, c) => ({ x: (c + 0.5) * kw, lean: 0, foot: h, black: true }));
  const p = { W: w, H: h, n, kw, k: h * 0.38, pins: h * 0.88, strings };
  const wires = strings.map(({ x }) => `M${fx(x)} 0V${fx(h)}`).join('');
  return painted(
    w,
    h,
    screen(slab(0, 0, w, h, 'url(#sonata-well)') + line(wires, '#d9c69c', Math.max(1, h * 0.012), 0.7)) +
      `<div class="sonata-hopping">${hammers(p)}</div>`,
    'sonata-cut'
  );
}

/** One felt hammer, `size` px tall, hopping. */
export const hammer = (size) =>
  painted(size, size, sprite('sonata-knock', 0, 0, size, size, '-19 -21 38 38', HAMMER));

/** Looking into the piano: its strings, struck one after another, over a box of `w` x `h` px. */
export function insidePiano(w, h) {
  const r = seeded(97);
  const p = pianoPlan(w, h * 1.62); // (what's in front of the strings is cut off)
  const struck = p.strings.filter((s, i) => i % 3 === 1 && s.top < p.well - p.M * 0.1);
  // (these take turns, but not from left to right: every fifth one is next)
  const rings = struck.map((s, i) =>
    shaking(p, s, 'sonata-ringing sonata-struck', {
      '--d': `${fx(struck.length * 0.3)}s`,
      '--delay': `${fx((((i * 5) % struck.length) - struck.length) * 0.3)}s`,
    })
  );
  return painted(
    w,
    h,
    el('sonata-glow sonata-spruce', {}) + screen(floorBeyond(r, p) + stringsAndPlate(r, p)) + rings.join(''),
    'sonata-cut'
  );
}

/** Notes of music, `size` px across, bobbing up and down. */
export const notes = (size) =>
  box(
    size,
    size,
    [
      [0.02, 0.34, '#8c2038'],
      [0.64, 0.4, '#8c2038'],
      [0.28, 0.02, '#c78f26'],
    ]
      // (a note: where it is, in parts of the size, and its colour)
      .map(([x, y, colour], i) =>
        sprite(
          'sonata-bob',
          size * x,
          size * y,
          size * 0.38,
          size * 0.57,
          '-14 -48 40 60',
          NOTES[i](colour),
          {
            '--delay': `${fx(-i * 0.7)}s`,
          }
        )
      )
      .join('')
  );

/** A sheet of music, `size` px tall. Another `seed` writes another tune. */
export const sheet = (size, seed = 5) =>
  box(
    size,
    size,
    screen(
      `<g transform="translate(${fx(size / 2)} ${fx(size / 2)}) rotate(6)">${sheetOfMusic(seeded(seed), size * 0.9)}</g>`
    )
  );

/** The floor the piano stands on, some music lying on it, over a box of `w` x `h` px. */
export function floor(w, h) {
  const M = Math.min(w, h) * 1.7;
  // (the piano's side, whose shadow falls on it, is out of sight)
  const far = M * 0.06;
  const side = [
    [-far, -far],
    [-far, h + far],
    [w + far, h + far],
  ];
  return box(w, h, screen(floorBeyond(seeded(4), { W: w, H: h, M, wide: w > h * 1.15, side })), 'sonata-cut');
}

/** The maker's mark from the soundboard, a lyre in two sprays of laurel, `size` px across. */
export const lyre = (size) => box(size, size, screen(put(LYRE, size / 2, size / 2, size * 0.0104)));

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

/** How solid a shape is, as a bit of CSS (nothing when it's fully solid). */
function see(name, o) {
  return o < 1 ? `;${name}-opacity:${o}` : '';
}

/** A filled shape. `o`: how solid (0 to 1). */
function area(d, colour, o = 1) {
  return `<path d="${d}" style="fill:${colour}${see('fill', o)}"/>`;
}

/** A line `w` thick, round at its ends. `o`: how solid. */
function line(d, colour, w, o = 1) {
  return `<path d="${d}" style="stroke:${colour};stroke-width:${fx(w)};stroke-linecap:round;stroke-linejoin:round${see('stroke', o)}"/>`;
}

/** A box, its corners rounded by `q`. `o`: how solid. */
function slab(x, y, w, h, colour, q = 0, o = 1) {
  return `<rect x="${fx(x)}" y="${fx(y)}" width="${fx(w)}" height="${fx(h)}"${q ? ` rx="${fx(q)}"` : ''} style="fill:${colour}${see('fill', o)}"/>`;
}

/** An oval (a circle if `ry` is left out). `o`: how solid. */
function disc(x, y, rx, colour, ry = rx, o = 1) {
  return `<ellipse cx="${fx(x)}" cy="${fx(y)}" rx="${fx(rx)}" ry="${fx(ry)}" style="fill:${colour}${see('fill', o)}"/>`;
}

/** Is there a black key to the right of this white one? (Not after an E or a B.) */
const blackAfter = (i) => ![2, 6].includes(((i % 7) + 7) % 7);

const PIANO_PAINT =
  lin('sonata-gold', [
    [0, '#f8e3a6'],
    [0.5, '#e4bb5f'],
    [1, '#c9963a'],
  ]) +
  lin('sonata-ivory', [
    [0, '#efe0c4'],
    [0.12, '#fbf3e2'],
    [0.9, '#fffdf6'],
    [1, '#f0e2c8'],
  ]) +
  lin('sonata-ebony', [
    [0, '#2a1519'],
    [0.86, '#46282d'],
    [0.88, '#7a565a'],
    [1, '#2a1519'],
  ]) +
  lin('sonata-lacquer', [
    [0, '#8d2740'],
    [0.4, '#6d1a30'],
    [1, '#4a0f20'],
  ]) +
  lin('sonata-well', [
    [0, '#6a2a39'],
    [0.25, '#4a1825'],
    [1, '#2f0d17'],
  ]) +
  lin('sonata-felt', [
    [0, '#fffaf0'],
    [0.7, '#f1e3c9'],
    [1, '#d9c39d'],
  ]) +
  lin('sonata-under', [
    [0, '#5a2a1c', 0.5],
    [1, '#5a2a1c', 0],
  ]);

/**
 * `n` steps along a curve through four corners ([x, y] each: where it starts, two it leans towards,
 * where it ends), as points.
 */
const bend = ([a, b, c, d], n = 48) =>
  Array.from({ length: n + 1 }, (_, i) => {
    // the point a part `t` of the way along the curve
    const t = i / n;
    const u = 1 - t;
    return [0, 1].map(
      (q) => u * u * u * a[q] + 3 * u * u * t * b[q] + 3 * u * t * t * c[q] + t * t * t * d[q]
    );
  });

/** The same line of points moved `far` px to its right-hand side (as you go along it). */
const beside = (pts, far) =>
  pts.map(([x, y], i) => {
    // square to the way the line goes here, which is from the point before to the one after
    const [ax, ay] = pts[Math.max(0, i - 1)];
    const [bx, by] = pts[Math.min(pts.length - 1, i + 1)];
    const long = Math.hypot(bx - ax, by - ay) || 1;
    return [x - ((by - ay) / long) * far, y + ((bx - ax) / long) * far];
  });

/** Points as a path. */
const along = (pts) => `M${pts.map(([x, y]) => `${fx(x)} ${fx(y)}`).join('L')}`;

/** The shape between two lines of points. */
const between2 = (one, two) => `${along(one)}L${along([...two].reverse()).slice(1)}Z`;

/** Where a line going up from (x, y) at `lean` px across for each px up first meets a line of points: its height (or `top`, if it meets none). */
function meets(x, y, lean, pts, top) {
  let found = top;
  for (let i = 1; i < pts.length; i++) {
    const [[ax, ay], [bx, by]] = [pts[i - 1], pts[i]];
    // how far each end of this piece is to the right of the line
    const p = ax - (x + lean * (y - ay));
    const q = bx - (x + lean * (y - by));
    if (p * q > 0 || p === q) continue;
    found = Math.max(found, ay + ((by - ay) * p) / (p - q));
  }
  return found;
}

/** Where everything in the piano goes. */
function pianoPlan(W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const n = Math.max(12, Math.round(W / Math.min(W / 12.7, H * 0.052))); // white keys across
  const kw = W / n;
  const first = Math.floor(4.5 - (n - 1) / 2); // (so that the tune is in the middle)
  const k = Math.min(kw, H * 0.04); // what the heights are measured in
  // the edges of its parts, from the bottom up
  const slip = H - k * 0.34; // the wood in front of the keys
  const keys = slip - k * 4.15;
  const felt = keys - k * 0.24;
  const name = felt - k * 0.95;
  const pins = name - k * 1.6;
  const well = pins - k * 2.15;
  // the side of the case, from the top of the screen down to the right and on past its edge
  const side = bend(
    wide
      ? [
          [W * 0.73, -H * 0.06],
          [W * 0.745, H * 0.25],
          [W * 0.88, H * 0.17],
          [W + M * 0.36, H * 0.88],
        ]
      : [
          [W * 0.57, -H * 0.04],
          [W * 0.6, H * 0.14],
          [W * 0.8, H * 0.09],
          [W + M * 0.5, H * 0.46],
        ]
  );
  const inside = beside(side, M * 0.055); // the case is that thick
  const plate = [beside(side, M * 0.085), beside(side, M * 0.225)]; // the gold plate along it, its outer and inner edge
  const bridge = [beside(side, M * 0.39), beside(side, M * 0.425)];

  // the strings, from left to right. The lowest are wound with copper, and lean across the others
  const bass = Math.round(n * 0.23);
  const strings = [];
  for (let c = 0; c < n; c++)
    for (const black of blackAfter(first + c) ? [false, true] : [false]) {
      const x = (c + (black ? 1 : 0.5)) * kw;
      const lean = c < bass ? 0.17 : 0;
      const foot = pins - k * 0.15;
      const top = Math.min(meets(x, foot, lean, plate[1], -H * 0.02), well);
      strings.push({ x, lean, foot, top, key: first + c, black, bass: c < bass, at: strings.length });
    }
  // the bars of the plate go where two strings are furthest apart: between E and F, or B and C
  const bars = [];
  for (let c = bass + 1; c < n - 1; c++)
    if (!blackAfter(first + c) && (!bars.length || (c + 1) * kw - bars[bars.length - 1] > M * 0.28))
      bars.push((c + 1) * kw);
  return {
    W,
    H,
    M,
    wide,
    n,
    kw,
    k,
    first,
    slip,
    keys,
    felt,
    name,
    pins,
    well,
    side,
    inside,
    plate,
    bridge,
    strings,
    bars,
  };
}

/** One white key's top, `w` x `h`, from its left corner. */
const whiteKey = (x, y, w, h) =>
  `M${fx(x)} ${fx(y)}h${fx(w)}v${fx(h - w * 0.1)}q0 ${fx(w * 0.1)} ${fx(-w * 0.1)} ${fx(w * 0.1)}h${fx(-w * 0.8)}q${fx(-w * 0.1)} 0 ${fx(-w * 0.1)} ${fx(-w * 0.1)}Z`;

/** The white keys, at rest. (For the sizes here and in the next few: see pianoPlan.) */
function whiteKeys({ W, H, n, kw, k, keys, slip }) {
  let tops = '';
  let lips = '';
  for (let c = 0; c < n; c++) {
    tops += whiteKey(c * kw + 0.6, keys, kw - 1.2, slip - keys - k * 0.16);
    lips += `M${fx(c * kw + kw * 0.14)} ${fx(slip - k * 0.34)}h${fx(kw * 0.72)}`;
  }
  return (
    slab(0, keys, W, H - keys, '#9a7d58') +
    `<path d="${tops}" style="fill:url(#sonata-ivory)"/>` +
    line(lips, '#dcc9a6', Math.max(1, k * 0.05)) +
    slab(0, slip, W, H - slip, 'url(#sonata-lacquer)') +
    slab(0, slip, W, Math.max(1, k * 0.06), '#c77288', 0, 0.8)
  );
}

/** The black keys, their shadows on the white ones, and the shadow of the board above them all. */
function blackKeys({ W, n, kw, k, first, keys }) {
  let [shade, tops, shine] = ['', '', ''];
  const [w, h] = [kw * 0.58, k * 2.6];
  for (let c = -1; c < n; c++) {
    if (!blackAfter(first + c)) continue;
    const x = (c + 1) * kw - w / 2;
    shade += `M${fx(x + w)} ${fx(keys)}h${fx(kw * 0.14)}V${fx(keys + h + k * 0.16)}H${fx(x + kw * 0.1)}V${fx(keys + h)}H${fx(x + w)}Z`;
    tops += `<rect x="${fx(x)}" y="${fx(keys - k * 0.02)}" width="${fx(w)}" height="${fx(h)}" rx="${fx(kw * 0.05)}" style="fill:url(#sonata-ebony)"/>`;
    shine += `M${fx(x + w * 0.2)} ${fx(keys + k * 0.2)}V${fx(keys + h * 0.8)}`;
  }
  return (
    area(shade, '#5a3424', 0.26) +
    `<rect y="${fx(keys)}" width="${fx(W)}" height="${fx(k * 0.5)}" style="fill:url(#sonata-under)"/>` +
    tops +
    line(shine, '#a78a8c', Math.max(1, w * 0.09), 0.55)
  );
}

// a hammer lying in the well, about its head's foot: its shank, the wood, the felt with its red core. 10 wide, 34 tall
const HAMMER =
  slab(-1.1, -4, 2.2, 24, '#d8ab70') +
  slab(-1.1, -4, 0.8, 24, '#f0cf9c') +
  area('M-3.200 1L-2.400-7H2.400L3.200 1Z', '#b97f45') +
  area(
    'M-3.800-4.500C-5.400-10-3.800-17 0-18C3.800-17 5.400-10 3.800-4.500C2.600-6.500-2.600-6.500-3.800-4.500Z',
    'url(#sonata-felt)'
  ) +
  area('M-1.900-5.900C-2.500-9-1.500-12 0-12.800C1.500-12 2.500-9 1.900-5.900Z', '#a5283f') +
  line('M-3.300-13.500C-2.500-15.500-1.500-16.600-.2-17', '#fff', 0.7, 0.9);

/** All the hammers in a layer of their own, each under its string. p: the piano's plan. */
function hammers(p) {
  const { strings, kw, k, pins } = p;
  const w = Math.min(kw * 0.44, k * 0.6);
  const h = w * 3.4;
  let out = '';
  for (const s of strings) {
    const y = pins - k * 0.72;
    out += el(
      'sonata-hammer',
      {
        left: `${fx(s.x + s.lean * (s.foot - y) - w * 0.5)}px`,
        top: `${fx(y - w * 1.8)}px`,
        width: `${fx(w)}px`,
        height: `${fx(h * 0.98)}px`,
        '--up': `${fx(-k * 0.42)}px`,
        '--t': `${fx(runTime(s.x, p))}s`,
      },
      `<div class="sonata-strike"${s.black ? '' : ` data-key="${s.key}"`}><svg viewBox="-5 -18 10 34" style="width:100%;height:100%${s.lean ? ';transform:rotate(9.6deg)' : ''}">${HAMMER}</svg></div>`
    );
  }
  return `<div class="sonata-hammers">${out}</div>`;
}

/**
 * How long the run up the `n` keys in the win takes, in seconds: an eighth of one to a key, or less
 * where there are many.
 */
const runSecs = (n) => Math.min(2, Math.ceil(n * (n > 18 ? 0.0625 : 0.125) * 4) / 4);

/** When the mouse reaches the key at `x`, in seconds (it starts on the first key, and runs on past the last). */
const runTime = (x, { W, n, k, kw }) =>
  0.7 + (Math.max(0, x - kw * 0.2) / (W + k * 2 - kw * 0.2)) * runSecs(n);

/** The gold plate with the tuning pins, and the board with the maker's name in front of it. */
function frontOf({ W, H, M, k, kw, keys, felt, name, pins, strings }) {
  let [shade, posts, tops, coils] = ['', '', '', ''];
  const q = Math.min(kw * 0.13, k * 0.17);
  for (const s of strings) {
    const y = name - k * (0.36 + (s.at % 3) * 0.4);
    shade += `M${fx(s.x + q * 0.5)} ${fx(y + q * 0.9)}h.01`;
    posts += `M${fx(s.x)} ${fx(y)}h.01`;
    tops += `M${fx(s.x - q * 0.25)} ${fx(y - q * 0.3)}h.01`;
    coils += `M${fx(s.x)} ${fx(y - q)}L${fx(s.x + s.lean * k * 0.3)} ${fx(pins - k * 0.15)}`;
  }
  const mid = name + (felt - name) * 0.5;
  return (
    // the plate, and the edge its strings run over
    slab(0, pins, W, name - pins, 'url(#sonata-gold)') +
    slab(0, pins, W, Math.max(1, k * 0.09), '#fff3cd') +
    slab(0, pins + k * 0.09, W, k * 0.1, '#a87326', 0, 0.55) +
    line(coils, '#8d7648', Math.max(0.8, k * 0.03)) +
    line(shade, '#7c5417', q * 2.3, 0.5) +
    line(posts, '#77808c', q * 2) +
    line(tops, '#dfe6ee', q * 0.8) +
    // the name board
    slab(0, name, W, felt - name, 'url(#sonata-lacquer)') +
    slab(0, name, W, Math.max(1, k * 0.07), '#d98a9c', 0, 0.75) +
    line(
      `M0 ${fx(name + k * 0.2)}H${fx(W)}M0 ${fx(felt - k * 0.14)}H${fx(W)}`,
      '#e4bb5f',
      Math.max(0.8, k * 0.035),
      0.85
    ) +
    `<text x="${fx(W / 2)}" y="${fx(mid + k * 0.19)}" text-anchor="middle" style="fill:#f3d489;font:italic 600 ${fx(k * 0.5)}px Georgia,'Times New Roman',serif;letter-spacing:.09em">Lettersphere</text>` +
    slab(0, felt, W, keys - felt, '#b32b47') +
    slab(0, felt, W, Math.max(0.8, k * 0.05), '#e06a82', 0, 0.8)
  );
}

/** The dampers: a dark block lying on each string but the highest, its felt showing at both ends. */
function dampers({ strings, kw, k, well, n }) {
  const [w, h] = [Math.min(kw * 0.34, k * 0.46), k * 1.15];
  let out = '';
  for (const s of strings) {
    if (s.at > n * 1.72 * 0.84 || s.top > well - k * 1.7) continue; // (the highest have none, and there may be no room)
    const y = well - k * 0.2 - h;
    const x = s.x + s.lean * (s.foot - y - h / 2);
    out += `<g transform="translate(${fx(x)} ${fx(y + h / 2)}) rotate(${s.lean ? 9.6 : 0})">${slab(-w * 0.32, -h * 0.62, w * 0.64, h * 1.24, '#fbf1dc', w * 0.1)}${slab(-w * 0.32, -h * 0.62, w * 0.64, h * 1.24, '#7a4a30', w * 0.1, 0.16)}${slab(-w / 2, -h / 2, w, h, '#4a1523', w * 0.14)}${slab(-w * 0.36, -h * 0.44, w * 0.2, h * 0.88, '#a34a5f', w * 0.08)}</g>`;
  }
  return out;
}

// the maker's mark printed on the soundboard, 100 x 100 about its middle: a lyre in two sprays of laurel
const LYRE =
  line(
    'M-13 16C-25 4-24-12-14-20C-8-25-12-32-17-30M13 16C25 4 24-12 14-20C8-25 12-32 17-30',
    '#b37a35',
    3.6
  ) +
  line('M-15-19H15M-10 17H10M-8 22H8', '#b37a35', 3) +
  line('M-6-18V16M-2-18V16M2-18V16M6-18V16', '#b37a35', 1) +
  Array.from({ length: 7 }, (_, i) => {
    // a pair of leaves of the laurel, seven times on the way up
    const a = 28 + i * 21;
    return [-1, 1]
      .map((side) => {
        // the leaf on the left (-1) or the right (1)
        const [x, y] = go(0, 0, 180 + side * -a, 40);
        return `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(180 + side * -a + side * 62)})">${area('M0 5C-4.500 1-4-6 0-10C4-6 4.500 1 0 5Z', '#b37a35')}</g>`;
      })
      .join('');
  }).join('');

/**
 * The soundboard's part: the bridge, the strings over it, the plate that holds their far ends, and
 * its bars. p: the piano's plan.
 */
function stringsAndPlate(r, p) {
  const { M, k, kw, well, plate, bridge, strings, bars, inside } = p;
  const thin = Math.max(0.9, M * 0.0024);
  let h = '';
  // the maker's mark, in the middle of what can be seen of the soundboard
  {
    const [x, y] = p.wide ? [p.W * 0.39, well * 0.42] : [p.W * 0.47, well * 0.66];
    h += `<g style="opacity:.5">${put(LYRE, x, y, M * 0.0022)}</g>`;
  }
  // the bridge: maple, a pin for each string that crosses it
  h += `<path d="${between2(...bridge)}" transform="translate(${fx(M * 0.012)} ${fx(M * 0.016)})" style="fill:#a9743a;fill-opacity:.3"/>`;
  h +=
    area(between2(...bridge), '#d8a055') +
    line(along(bridge[0]), '#f3cf94', M * 0.006) +
    line(along(bridge[1]), '#a5713a', M * 0.005);
  // the steel strings, each a fine line with a bright one beside it; then the copper ones over them
  /** The strings of one kind (`which`: are they the copper ones?), moved `off` px to the right. */
  const all = (which, off) =>
    strings
      .filter((s) => s.bass === which)
      .map(
        (s) =>
          `M${fx(s.x + off + s.lean * (s.foot - well))} ${fx(well)}L${fx(s.x + off + s.lean * (s.foot - s.top))} ${fx(s.top)}`
      )
      .join('');
  h += line(all(false, thin * 2.2), '#8a6a3c', thin, 0.18);
  h +=
    line(all(false, -thin * 0.9) + all(false, thin * 0.9), '#a89877', thin * 0.8) +
    line(all(false, 0), '#fffdf4', thin * 0.8);
  let holds = '';
  for (const s of strings) {
    const y = meets(s.x, s.foot, s.lean, beside(p.side, M * 0.407), -99);
    if (y > 0 && y < well) holds += `M${fx(s.x + s.lean * (s.foot - y))} ${fx(y)}h.01`;
  }
  h += line(holds, '#6b4a25', M * 0.008);
  h +=
    line(all(true, thin * 3.2), '#6b3d1c', thin * 2, 0.2) +
    line(all(true, 0), '#b9713a', thin * 2.6) +
    line(all(true, -thin * 0.5), '#f0b98a', thin * 0.8);

  // the plate: gold, with round holes in it, along the inside of the case
  h += `<path d="${between2(...plate)}" transform="translate(${fx(-M * 0.008)} ${fx(M * 0.018)})" style="fill:#8a5a1c;fill-opacity:.32"/>`;
  h += `<path d="${between2(...plate)}" style="fill:url(#sonata-gold)"/>`;
  h +=
    line(along(plate[1]), '#a87326', M * 0.007) +
    line(along(beside(plate[1], -M * 0.007)), '#fff0c4', M * 0.004);
  h += line(along(plate[0]), '#a87326', M * 0.004);
  {
    const mid = beside(p.side, M * 0.148);
    let from = 0;
    for (let i = 1; i < mid.length; i++) {
      from += Math.hypot(mid[i][0] - mid[i - 1][0], mid[i][1] - mid[i - 1][1]);
      if (from < M * 0.135) continue;
      from = 0;
      const [x, y] = mid[i];
      const q = M * 0.036;
      h +=
        disc(x, y, q * 1.22, '#fbe7ae') +
        disc(x + q * 0.08, y + q * 0.1, q * 1.14, '#b8842f') +
        disc(x, y, q, '#8a5f2a') +
        disc(x + q * 0.12, y + q * 0.16, q * 0.86, '#efd5a0');
    }
  }
  // the ends of the strings, hitched to pins along its edge
  let ends = '';
  for (const s of strings)
    if (s.top > 0) ends += `M${fx(s.x + s.lean * (s.foot - s.top))} ${fx(s.top - M * 0.012)}h.01`;
  h += line(ends, '#7c5417', M * 0.012) + line(ends, '#e9eef4', M * 0.006);

  // its bars, from the hammers up to it
  const bw = Math.min(kw * 0.36, M * 0.03);
  for (const x of bars) {
    const top = meets(x, well, 0, beside(p.side, M * 0.2), -M * 0.1);
    const foot = well + k * 0.1;
    if (foot - top < bw * 8) continue; // (no room for one)
    /** The bar's outline, `q` of its width, flaring at both ends, moved `off` px to the right. */
    const bar = (q, off = 0) => {
      const [a, b] = [(bw / 2) * q, bw * 1.15 * q];
      return `M${fx(x - b + off)} ${fx(foot)}C${fx(x - a + off)} ${fx(foot - bw)} ${fx(x - a + off)} ${fx(foot - bw * 2)} ${fx(x - a + off)} ${fx(foot - bw * 3)}V${fx(top + bw * 2)}Q${fx(x - a + off)} ${fx(top + bw)} ${fx(x - b + off)} ${fx(top)}H${fx(x + b + off)}Q${fx(x + a + off)} ${fx(top + bw)} ${fx(x + a + off)} ${fx(top + bw * 2)}V${fx(foot - bw * 3)}C${fx(x + a + off)} ${fx(foot - bw * 2)} ${fx(x + a + off)} ${fx(foot - bw)} ${fx(x + b + off)} ${fx(foot)}Z`;
    };
    h += area(bar(1, bw * 0.55), '#7c5417', 0.28) + area(bar(1), '#dcae52');
    h +=
      slab(x - bw * 0.34, top + bw * 1.5, bw * 0.24, foot - top - bw * 4, '#fdebb8', bw * 0.1) +
      slab(x + bw * 0.22, top + bw * 1.5, bw * 0.2, foot - top - bw * 4, '#b07f2d', bw * 0.1);
    h +=
      disc(x, foot - bw * 0.95, bw * 0.36, '#a5752a') +
      disc(x - bw * 0.05, foot - bw * 1.02, bw * 0.28, '#f6dd9c');
  }

  // the case: lacquer, a line of maple on its inner edge, a shine along the top
  h += `<path d="${between2(p.side, inside)}" style="fill:#741c33"/>`;
  h +=
    line(along(beside(p.side, M * 0.053)), '#e2b06d', M * 0.007) +
    line(along(beside(p.side, M * 0.046)), '#4a0f20', M * 0.006);
  h +=
    line(along(beside(p.side, M * 0.017)), '#c4687f', M * 0.006, 0.85) +
    line(along(p.side), '#3c0b19', M * 0.004);
  return h;
}

/** A sheet of music about its middle, `s` tall, notes and all. Another `r` writes another tune. */
function sheetOfMusic(r, s) {
  const w = s * 0.74;
  let [staves, heads, stems] = ['', '', ''];
  for (let row = 0; row < 5; row++) {
    const y = -s * 0.36 + row * s * 0.172;
    for (let i = 0; i < 5; i++) staves += `M${fx(-w * 0.41)} ${fx(y + i * s * 0.017)}h${fx(w * 0.82)}`;
    for (let x = -w * 0.3; x < w * 0.38; x += w * between(r, 0.075, 0.13)) {
      const ny = y + Math.round(between(r, 0, 8)) * s * 0.0085;
      heads += `M${fx(x)} ${fx(ny)}h.01`;
      stems += `M${fx(x + s * 0.007)} ${fx(ny)}v${fx(-s * 0.052)}`;
    }
  }
  return (
    slab(-w / 2 + s * 0.012, -s / 2 + s * 0.018, w, s, '#8a6238', 0, 0.25) +
    slab(-w / 2, -s / 2, w, s, '#fffdf6') +
    line(staves, '#cbb9a4', Math.max(0.5, s * 0.004)) +
    line(stems, '#4a2a2e', Math.max(0.6, s * 0.006)) +
    line(heads, '#4a2a2e', s * 0.019)
  );
}

/**
 * The floor beyond the piano's side: blocks of pale oak laid in zigzags, and some music that has
 * slid off.
 */
function floorBeyond(r, { W, H, M, wide, side }) {
  const b = M * 0.05; // (a block is b x 4b)
  let [light, dark, gaps] = ['', '', ''];
  const x0 = Math.min(...side.map(([x]) => x)) - M * 0.05;
  const y1 = Math.min(H, side[side.length - 1][1] + M * 0.05);
  for (let row = -2; row * b * 1.414 < y1 + b * 6; row++)
    for (let col = 0; x0 + col * b * 5.657 < W + b * 6; col++)
      for (const way of [0, 1]) {
        const [x, y] = [x0 + (col + way / 2) * b * 5.657, row * b * 1.414];
        const c = Math.SQRT1_2;
        // its four corners, lying at 45 degrees one way or the other
        const [u, v] = way ? [c, c] : [c, -c];
        const pts = [
          [x, y],
          [x + u * 4 * b, y + v * 4 * b],
          [x + u * 4 * b - v * b, y + v * 4 * b + u * b],
          [x - v * b, y + u * b],
        ];
        const d = `${along(pts)}Z`;
        gaps += d;
        if (r() < 0.36) light += d;
        else if (r() < 0.4) dark += d;
      }
  let h = slab(x0 - b, -b, W - x0 + b * 4, y1 + b * 2, '#ecd6b1');
  h +=
    area(light, '#f4e4c6') +
    area(dark, '#e2c89c') +
    `<path d="${gaps}" style="stroke:#cfb084;stroke-width:${fx(Math.max(0.7, M * 0.0018))}"/>`;
  // the shadow the case throws on it
  h += `<path d="${between2(beside(side, -M * 0.05), side)}" style="fill:#6b3a22;fill-opacity:.2"/>`;
  for (const [x, y, s, turn] of wide
    ? [
        [0.9, 0.11, 0.3, 14],
        [0.975, 0.24, 0.3, -17],
      ]
    : [
        [0.86, 0.045, 0.3, 16],
        [1.0, 0.125, 0.3, -12],
      ])
    h += `<g transform="translate(${fx(W * x)} ${fx(H * y)}) rotate(${turn})">${sheetOfMusic(r, M * s)}</g>`;
  // (nothing of it inside the case)
  return `<clipPath id="sonata-beyond"><path d="${along(side)}V${fx(-M)}H${fx(side[0][0])}Z"/></clipPath><g clip-path="url(#sonata-beyond)">${h}</g>`;
}

// The mouse from above, its nose to the right, in a 110 x 60 box from (-10, 0): running, and curled up asleep.
const FUR = ['#b9aba3', '#d8cdc5', '#a3948d'];

const MOUSE_RUNNING =
  disc(46, 34, 40, '#5a2a1c', 17, 0.2) +
  line('M16 31C2 31-2 20-8 27', '#e09a98', 3.4) +
  disc(36, 14, 5, '#efb9b3', 3.4) +
  disc(30, 47, 5, '#efb9b3', 3.4) +
  disc(69, 12, 4.8, '#efb9b3', 3) +
  disc(62, 49, 4.8, '#efb9b3', 3) +
  area('M13 30C13 15 32 11 50 14C68 16 82 24 90 30C82 36 68 44 50 46C32 49 13 45 13 30Z', FUR[0]) +
  area('M18 27C22 18 36 15 50 17.500C62 19 72 23 79 27C62 25 34 23 18 27Z', FUR[1]) +
  disc(61, 14.5, 9, FUR[2]) +
  disc(61, 45.5, 9, FUR[2]) +
  disc(61.5, 15, 5.8, '#f2bdb6') +
  disc(61.5, 45, 5.8, '#f2bdb6') +
  disc(77, 24.6, 2.3, '#2a1a1c') +
  disc(77, 35.4, 2.3, '#2a1a1c') +
  disc(77.8, 23.8, 0.8, '#fff') +
  disc(77.8, 34.6, 0.8, '#fff') +
  disc(90.5, 30, 2.6, '#e0787f') +
  line('M85 27L95 20M85 27.500L98 25M85 33L95 40M85 32.500L98 35', '#86776f', 0.8);

// (its bed is a folded cloth, stitched round the edge)
const MOUSE_BED =
  area('M-4 6Q-6 0 1 0H82Q90 0 88 8L86 52Q86 60 78 60H4Q-4 60-4 52Z', '#5a1626', 0.3) +
  area('M-6 3Q-8-3-1-3H80Q88-3 86 5L84 49Q84 57 76 57H2Q-6 57-6 49Z', '#fbf1dc') +
  area('M-6 40Q38 49 84 38V49Q84 57 76 57H2Q-6 57-6 49Z', '#e9d8b6') +
  `<path d="M-1 2H80L79 51H-1Z" style="stroke:#c78f26;stroke-width:1.2;stroke-dasharray:4 3;stroke-linejoin:round"/>`;

const MOUSE_ASLEEP =
  disc(45, 51, 39, '#6b4a25', 6, 0.25) +
  // its back, round and lit from above, and its hind leg
  area('M17 44C16 20 33 5 53 6C73 7 83 22 80 39C78 50 67 53.500 50 53.500H25C19 53 17 49 17 44Z', FUR[0]) +
  area('M30 17C37 10 45 8 54 9C64 10 72 16 75 24C66 16 47 12 30 17Z', FUR[1]) +
  line('M62 52.500C51 48 51 34 63 31.500', '#8f8078', 1.8) +
  // its head, its nose on its paws: an ear behind, the face, an eye shut, and the ear in front
  disc(20.5, 25, 7.5, FUR[2]) +
  disc(20, 26, 4.8, '#f2bdb6') +
  disc(12, 51, 4.2, '#efb9b3', 3) +
  disc(20, 52, 4.2, '#efb9b3', 3) +
  area(
    'M1.500 44C5 36 13 27.500 24 25C36 22.500 45 30 44 40C43 49 33 53 22 51.500C13 50.500 4 48.500 1.500 44Z',
    '#cfc3bb'
  ) +
  area(
    'M1.500 44C4 48.500 13 50.500 22 51.500C31 52.700 39 50 42.500 44C32 48.500 14 48 1.500 44Z',
    '#e4dad3'
  ) +
  disc(35.5, 25, 10, FUR[2]) +
  disc(35.8, 26, 6.8, '#f2bdb6') +
  line('M14 38Q17.500 41.800 21.500 38.600', '#4a3a38', 1.9) +
  disc(25.5, 43.5, 3.2, '#ee9d98', 2.4, 0.7) +
  disc(2.6, 43.6, 3, '#e0787f', 2.6) +
  line('M8 45.500L-2 50M9 46.500L1 53', '#86776f', 0.8) +
  // and its tail, round the front
  line('M79 42C86 52 74 57 58 56.500C46 56 38 57.500 29 55.500', '#e09a98', 3.6);

/**
 * The mouse (`inner`, one of the drawings above) in a place of its own with its middle at (x, y),
 * `s` long. cls and vars: how it moves.
 */
const mouseAt = (cls, x, y, s, inner, vars = {}) =>
  sprite(cls, x - s * 0.5, y - s * 0.3, s, s * 0.6, '-10 -4 110 66', inner, vars);

// The tune: the beginning of the Prelude in C major by J. S. Bach. Each bar has five notes (as white
// keys, from middle C), played one after another in the order of PATTERN, twice over.
const BARS = [
  [0, 2, 4, 7, 9],
  [0, 1, 5, 8, 10],
  [-1, 1, 4, 8, 10],
  [0, 2, 4, 7, 9],
];

const PATTERN = [0, 1, 2, 3, 4, 2, 3, 4];

const BEAT = 0.28;

/** The tune key by key: key -> [[when it's struck, how long it's held], ...] in seconds. */
function tuneByKey() {
  const notes = new Map();
  // every bar's pattern is played twice, so this goes half a bar at a time
  BARS.flatMap((bar) => [bar, bar]).forEach((bar, half) =>
    PATTERN.forEach((note, i) => {
      // one note: when its key is struck, and how long it's held
      const t = (half * PATTERN.length + i) * BEAT;
      // (the first two of each half are held on under the others)
      const hold = i < 2 ? (PATTERN.length - i) * BEAT - 0.12 : BEAT * 0.8;
      if (!notes.has(bar[note])) notes.set(bar[note], []);
      notes.get(bar[note]).push([t, hold]);
    })
  );
  return notes;
}

/**
 * Play the tune on the piano in `box`, over and over: its keys go down, their hammers hop and their
 * strings shine. Returns what stops it.
 */
function playTune(box) {
  const secs = BARS.length * 2 * PATTERN.length * BEAT;
  const playing = [];
  /** Animate what belongs to a key, of the class `cls`: frames as [when, its style], in order. */
  const play = (cls, key, frames) => {
    for (const it of box.querySelectorAll(`.${cls}[data-key="${key}"]`))
      if (it.animate)
        playing.push(
          it.animate(
            frames.map(([t, style]) => ({ offset: Math.min(1, Math.max(0, t / secs)), ...style })),
            { duration: secs * 1000, iterations: Infinity }
          )
        );
  };
  for (const [key, strikes] of tuneByKey()) {
    const [down, hop, ring] = [[], [], []];
    strikes.forEach(([t, hold], i) => {
      // a strike: the key goes down until it's let go, its hammer hops, and the string rings until
      // it has died away
      const next = strikes[i + 1]?.[0] ?? secs;
      down.push(
        [t, { opacity: 0 }],
        [t + 0.05, { opacity: 1 }],
        [t + hold, { opacity: 1 }],
        [Math.min(next, t + hold + 0.1), { opacity: 0 }]
      );
      hop.push(
        [t, { transform: 'none' }],
        [t + 0.07, { transform: 'translateY(var(--up))' }],
        [t + 0.24, { transform: 'none' }]
      );
      // (a string struck again before it has died away starts from what's left)
      const end = Math.min(next, t + 1.5);
      const left = 1 - (end - t) / 1.5;
      ring.push([t + 0.05, { opacity: 1 }], [end, { opacity: left }]);
      if (end < next) ring.push([next, { opacity: 0 }]);
    });
    /** Those frames, from rest at the start and at rest at the end. */
    const whole = (frames, rest) => [[0, rest], ...frames, [secs, rest]];
    play('sonata-down', key, whole(down, { opacity: 0 }));
    play('sonata-strike', key, whole(hop, { transform: 'none' }));
    play('sonata-ringing', key, whole(ring, { opacity: 0 }));
  }
  // (what stops it)
  return () => playing.forEach((a) => a.cancel());
}

/**
 * A white key held down (`key`: its number), its sides in the shade of the ones beside it. cls and
 * vars: how it comes and goes.
 */
const keyDown = ({ kw, first, keys, slip }, key, cls = 'sonata-down', vars = {}) =>
  el(cls, {
    left: `${fx((key - first) * kw + 0.6)}px`,
    top: `${fx(keys)}px`,
    width: `${fx(kw - 1.2)}px`,
    height: `${fx(slip - keys)}px`,
    ...vars,
  }).replace('<div', `<div data-key="${key}"`);

/**
 * A string of the plan's (`s`) shaking: a long thin glow where it runs over the soundboard. cls and
 * vars: how it comes and goes.
 */
function shaking({ M, well }, s, cls, vars = {}) {
  const long = (well - Math.max(s.top, -M * 0.02)) * Math.hypot(1, s.lean);
  const w = Math.max(5, M * (s.bass ? 0.02 : 0.015));
  return el(
    cls,
    {
      left: `${fx(s.x + s.lean * (s.foot - well) - w / 2)}px`,
      top: `${fx(well - long)}px`,
      width: `${fx(w)}px`,
      height: `${fx(long)}px`,
      ...vars,
    },
    `<svg viewBox="0 0 10 100" preserveAspectRatio="none" style="width:100%;height:100%;transform-origin:50% 100%${s.lean ? ';transform:rotate(9.6deg)' : ''}">${area('M5 0C11 30 11 70 5 100C-1 70-1 30 5 0Z', s.bass ? '#ff8a33' : '#ffae14', 0.62)}${area('M5 0C7.500 30 7.500 70 5 100C2.500 70 2.500 30 5 0Z', '#fffbe8', 0.95)}</svg>`
  ).replace('<div', s.black ? '<div' : `<div data-key="${s.key}"`);
}

// notes to fly up, about their heads: a quaver, a crotchet and two quavers joined, in a 40 x 60 box from (-14, -48)
const NOTES = [
  (c) => `${disc(0, 0, 9, c, 6.6)}${line('M8-1.500V-38C9-28 22-26 19-12C19-20 13-24 8-25', c, 2.6)}`, // a quaver
  (c) => `${disc(0, 0, 9, c, 6.6)}${line('M8-1.500V-40', c, 2.8)}`, // a crotchet
  // two quavers joined
  (c) =>
    `${disc(-4, 2, 8, c, 6)}${disc(17, -2, 8, c, 6)}${line('M3.200 0V-34M24.200-4V-38', c, 2.4)}${area('M2-36L25.400-40.500V-33L2-28.500Z', c)}`,
];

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
 * A <div> of a scene, as HTML (sonata.css places it absolutely). `cls`: its classes;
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
const screen = (inner, cls = 'sonata-full') =>
  `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;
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
/**
 * A colour gradient for <defs>, from (x1, y1) to (x2, y2) in parts of the
 * shape: straight down it, unless told otherwise. stops: [offset 0-1, colour,
 * opacity (1 if left out)] each.
 */
function lin(id, stops, [x1, y1, x2, y2] = [0, 0, 0, 1]) {
  return `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${gradientStops(stops)}</linearGradient>`;
}
/** The stops of a gradient: [offset, colour, opacity] each. */
function gradientStops(stops) {
  return stops
    .map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}"${a < 1 ? ` stop-opacity="${a}"` : ''}/>`)
    .join('');
}
/** An SVG that shows nothing itself: it holds the gradients (and clip paths) a design's other pictures use. */
const defs = (inner) => `<svg style="position:absolute;width:0;height:0"><defs>${inner}</defs></svg>`;
/** A point `d` away from (x, y) in direction `a` (degrees, 0 is up, clockwise). */
function go(x, y, a, d) {
  return [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];
}
/** A star that shines: four thin rays and a round heart, in a 40 x 40 box about (0, 0). */
const GLINT =
  '<path d="M0-20C.9-4 4-.9 20 0C4 .9 .9 4 0 20C-.9 4-4 .9-20 0C-4-.9-.9-4 0-20Z" style="fill:#fff"/>' +
  '<circle r="7" style="fill:#cfe0ff;fill-opacity:.35"/>';

/** A box with the colors that shade the drawings in it. */
const painted = (w, h, inside, cls) => box(w, h, defs(PIANO_PAINT) + inside, cls);

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="sonata ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(160deg, #fdf1d6, #f3dba8)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  {
    id: 'keys',
    name: { en: 'Piano keys', es: 'Teclas de piano' },
    fills: true,
    wide: true,
    draw: (w, h) => keyboard(w, h),
  },
  { id: 'mouse', name: { en: 'Sleeping mouse', es: 'Ratón dormido' }, draw: (s) => mouse(s), win: wake },
  { id: 'notes', name: { en: 'Music notes', es: 'Notas musicales' }, draw: (s) => notes(s) },
  {
    id: 'strings',
    name: { en: 'Inside the piano', es: 'Dentro del piano' },
    fills: true,
    wide: true,
    draw: (w, h) => insidePiano(w, h),
  },
  { id: 'sheet', name: { en: 'Sheet music', es: 'Partitura' }, draw: (s) => sheet(s) },
  { id: 'hammer', name: { en: 'Felt hammer', es: 'Martillo de fieltro' }, draw: (s) => hammer(s) },
  {
    id: 'hammers',
    name: { en: 'Row of hammers', es: 'Fila de martillos' },
    fills: true,
    wide: true,
    draw: (w, h) => hammerRow(w, h),
  },
  { id: 'running', name: { en: 'Running mouse', es: 'Ratón corriendo' }, draw: (s) => runningMouse(s) },
  { id: 'lyre', name: { en: 'Lyre', es: 'Lira' }, draw: (s) => lyre(s) },
  {
    id: 'floor',
    name: { en: 'Wooden floor', es: 'Suelo de madera' },
    fills: true,
    draw: (w, h) => floor(w, h),
  },
];
