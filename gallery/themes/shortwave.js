/*! Shortwave, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// An old radio set from close by: glowing valves (vacuum tubes) and a cat
// asleep in their warmth on top, an amber dial whose needle goes from station
// to station, with the knob turning, the magic eye closing and the meter rising
// as it finds each, a lamp that says LETTERSPHERE in Morse code, and a dark map
// of the world. It's all SVG, moved by CSS and a little JavaScript (the lamp:
// see begin()).
//
// To use it in a project of your own, copy this file and shortwave.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="shortwave.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, begin, win, vacuumTube } from './shortwave.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     const stop = begin(scene); // starts what a script moves in it (and stop() stops it)
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = vacuumTube(240); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, begin, win, vacuumTube, cat, tuningDial,
// instrument, worldMap, morseKey, headphones, postcard, engraved.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(103), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="shortwave shortwave-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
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
  return (!still() && transmit(place)) || (() => {});
}

/**
 * Shortwave: an old radio set from close by, olive paint and glass: valves aglow on top of it and a
 * cat asleep in their warmth, an amber dial whose needle goes from station to station, with the
 * knob turning, the magic eye closing and the meter rising as it finds each; a lamp that says
 * LETTERSPHERE in Morse code, and a dark map of the world.
 */
function drawScene(r, W, H) {
  const p = setPlan(W, H);
  const { u, w, h, plates, places, strips, dialAt, mapAt } = p;
  layout.shortwave = p;
  let [still, moves] = setTop(r, p);
  still += slab(-4, p.shelf + 6, w + 8, h - p.shelf, '#191a0c');
  for (const at of plates) still += plate(r, ...at);
  // the dial, its needle, and our own station lit up, for the win
  const [dx, dy, dw, dh] = dialAt;
  const glass = [dx + 17, dy + 16, dw - 34, dh - 32];
  const { art, run, ours } = dial(r, glass[2], glass[3]);
  still += plate(r, ...dialAt) + put(art, glass[0], glass[1], 1);
  p.ours = [(glass[0] + ours[0]) * u, (glass[1] + ours[1]) * u];
  moves += sprite(
    'shortwave-tuned',
    (glass[0] + run[0] - 7) * u,
    glass[1] * u,
    14 * u,
    glass[3] * u,
    `-7 0 14 ${fx(glass[3])}`,
    dialNeedle(glass[3]),
    { '--run': `${fx((run[1] - run[0]) * u)}px` }
  );
  // the instruments
  for (const [name, x, y, k] of places) {
    still += put(INSTRUMENTS[name].still, x, y, k);
    moves += INSTRUMENTS[name].moves?.(x * u, y * u, k * u) ?? '';
  }
  for (const at of strips) still += controls(...at);
  // the map: land, the lines on the globe, and a frame
  const [mx, my, mw, mh, s] = mapAt;
  const [lx, ly] = [mx + (mw - s * ACROSS) / 2, my + (mh - s * DOWN) / 2];
  p.map = { x: lx * u, y: ly * u, s: s * u };
  still +=
    plate(r, mx, my, mw, mh, Math.max(lx - mx, ly - my) > 20) + // (or the frame is over them)
    slab(lx - 7, ly - 7, s * ACROSS + 14, s * DOWN + 14, '#1b1c0e', 9, 0.8) +
    slab(lx - 5.5, ly - 5.5, s * ACROSS + 11, s * DOWN + 11, 'url(#shortwave-chrome)', 8) +
    slab(lx - 3.5, ly - 3.5, s * ACROSS + 7, s * DOWN + 7, '#0a0f08', 6) +
    `<rect x="${fx(lx - 2.5)}" y="${fx(ly - 2.5)}" width="${fx(s * ACROSS + 5)}" height="${fx(s * DOWN + 5)}" rx="5" style="fill:url(#shortwave-night)"/>` +
    line(
      [1, 2, 3, 4, 5]
        .map((i) => `M${fx(lx + (s * ACROSS * i) / 6)} ${fx(ly)}V${fx(ly + s * DOWN)}`)
        .join('') +
        [0.22, 0.44, 0.61, 0.8]
          .map((i) => `M${fx(lx)} ${fx(ly + s * DOWN * i)}H${fx(lx + s * ACROSS)}`)
          .join(''),
      '#86f2a0',
      0.6,
      0.12
    ) +
    line(lands(lx, ly, s), '#4d7048', s * 0.62) +
    line(
      Object.values(CITIES)
        .map(([cx, cy]) => `M${tenth(lx + cx * s)} ${tenth(ly + cy * s)}h.01`)
        .join(''),
      '#d9a441',
      s * 0.8,
      0.9
    );
  // some of its cities answer, one after another
  ['quito', 'lagos', 'delhi', 'boston', 'darwin', 'oslo'].forEach((name, i) => {
    const [cx, cy] = CITIES[name];
    const q = s * 2.4;
    moves += sprite(
      'shortwave-answer',
      (lx + cx * s - q) * u,
      (ly + cy * s - q) * u,
      q * 2 * u,
      q * 2 * u,
      '-10 -10 20 20',
      pool('shortwave-gleam', 0, 0, 10) + disc(0, 0, 2.2, '#e6ffe8'),
      { '--delay': `${fx(i * -2.3)}s` }
    );
  });
  const scene =
    defs(
      SET_PAINT +
        setPieces(r) +
        Object.entries(VALVES)
          .map(([kind, v]) => `<g id="shortwave-valve-${kind}">${valve(v)}</g>`)
          .join('')
    ) +
    `<svg class="shortwave-full" viewBox="0 0 ${W} ${H}"><g transform="scale(${+u.toFixed(4)})">${still}</g></svg>` +
    moves;
  return scene;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The needle flies
 * along the dial and finds our own station: LETTERSPHERE lights up, the magic
 * eye closes, the valves flare and the cat wakes; then the map lights up, and
 * signals leap from city to city right round the world.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.shortwave-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 1);
  const layer = document.createElement('div');
  layer.className = 'shortwave-win';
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
 * The win: the needle flies along the dial and finds our own station; LETTERSPHERE lights up on the
 * glass, the magic eye closes, the meters jump, the valves flare and the cat wakes; then the map
 * lights up, and signals leap from city to city right round the world.
 */
function drawWin(r, W, H) {
  const p = layout.shortwave;
  if (!p) return '';
  const { u, map, ours } = p;
  const FOUND = 1.1; // when the station is found (s)
  // waves going out from the first city, over everything
  const [hx, hy] = CITIES[ROUTES[0][0]];
  const waves = rings(
    // three waves: where they start, when, their colour, and how thick they are
    [0, 0.4, 0.8].map((late, i) => [
      fx(map.x + hx * map.s),
      fx(map.y + hy * map.s),
      FOUND + late,
      i % 2 ? '#ffd27a' : '#86f2a0',
      fx(u * (3.4 - i * 0.5)),
    ])
  );
  // the name on the dial
  const half = wordsWide('LETTERSPHERE', 5.6) / 2 + 16;
  const name = lettered('LETTERSPHERE', 0, 0, 5.6, 0.5);
  const lit = sprite(
    'shortwave-lit',
    ours[0] - half * u,
    ours[1] - 22 * u,
    half * 2 * u,
    32 * u,
    `${fx(-half)} -17.4 ${fx(half * 2)} 32`,
    pool('shortwave-ember', 0, -3, half, 1, 15) + line(name, '#ff9a3c', 3, 0.5) + line(name, '#fff6dc', 1.3),
    { '--t': `${FOUND - 0.25}s` }
  );
  return waves + lit + roundTheWorld(map, FOUND);
}

// ---------------- one thing at a time ----------------

/** A glowing vacuum tube, `size` px tall: 'bottle' (the one with a waist), 'tall', 'small' or 'mercury' (which glows blue). */
export function vacuumTube(size, kind = 'bottle') {
  const it = VALVES[kind];
  const k = (size * 0.94) / (kind === 'small' ? 64 : 112);
  const [x, y] = [size / 2, size * 0.96];
  const [gx, gy, q] = it.glow;
  return painted(
    size,
    size,
    screen(
      pool(it.light ?? 'shortwave-ember', x, y + gy * k, 62 * k, 0.45) +
        put(disc(0, 0.5, 21, '#0c0b05', 2.6, 0.6) + valve(it), x, y, k)
    ) +
      sprite(
        'shortwave-ember',
        x + (gx - q) * k,
        y + (gy - q * 1.3) * k,
        q * 2 * k,
        q * 2.6 * k,
        `${-q} ${-q * 1.3} ${q * 2} ${q * 2.6}`,
        pool(it.light ?? 'shortwave-ember', 0, 0, q, 0.85, q * 1.3),
        { '--d': '3.4s', '--delay': '0s' }
      )
  );
}

/** A cat asleep, `size` px across, its tail hanging down. */
export function cat(size) {
  const k = (size * 0.96) / 134;
  const [x, y] = [size / 2 - 2 * k, size * 0.56];
  return painted(
    size,
    size,
    screen(
      `<path d="M0 ${fx(y - k)}H${fx(size)}V${fx(y + 5 * k)}H0Z" style="fill:url(#shortwave-drab)"/><path d="M0 ${fx(y - k)}H${fx(size)}" style="stroke:#c4c49a;stroke-width:${fx(k)}"/>`
    ) +
      turning('shortwave-tail', x - 50 * k, y, k, [-22, -12, 34, 76], [2, -6], CAT_TAIL) +
      turning('shortwave-doze', x, y, k, [-70, -52, 124, 53], [0, 0], CAT) +
      sprite('shortwave-cathead', x + 20 * k, y - 42 * k, 50 * k, 46 * k, '-25 -30 50 46', CAT_ASLEEP) +
      sprite('shortwave-still', x, y - 12 * k, 70 * k, 18 * k, '0 -12 70 18', CAT_PAWS)
  );
}

/** The dial, lit from behind, filling a box of `w` x `h` px, its needle going from station to station. */
export function tuningDial(w, h) {
  const k = Math.min(w / 270, h / 118);
  const [gw, gh] = [w / k - 20, h / k - 20];
  const { art, run } = dial(seeded(5), gw, gh);
  return painted(
    w,
    h,
    screen(put(art, 10 * k, 10 * k, k)) +
      sprite(
        'shortwave-tuned',
        (10 + run[0] - 7) * k,
        10 * k,
        14 * k,
        gh * k,
        `-7 0 14 ${fx(gh)}`,
        dialNeedle(gh),
        { '--run': `${fx((run[1] - run[0]) * k)}px` }
      ),
    'shortwave-cut shortwave-panel'
  );
}

/**
 * One of the set's instruments, `size` px across: 'strength', 'output' or 'current' (meters), 'signal' (the magic eye
 * and the Morse lamp), 'scope' (a round screen), 'tuning' (the big knob), 'speaker', 'knobs', 'switches' or 'jacks'.
 */
export function instrument(size, which = 'strength') {
  const it = INSTRUMENTS[which];
  const k = (size * 0.96) / 112;
  return painted(
    size,
    size,
    screen(put(it.still, size / 2, size / 2, k)) + (it.moves?.(size / 2, size / 2, k) ?? '')
  );
}
/** Set the lamp of the 'signal' instrument sending LETTERSPHERE, over and over, in the element it's in. */
function sendMorse(scene) {
  if (scene.dataset.sending || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  scene.dataset.sending = 1;
  transmit(scene);
}

/** The world in dots of light, filling a box of `w` x `h` px, its cities answering one another now and then. */
export function worldMap(w, h) {
  const s = Math.min(w / (ACROSS + 5), h / (DOWN + 3));
  const [x, y] = [(w - s * ACROSS) / 2, (h - s * DOWN) / 2];
  const cities = Object.values(CITIES).map(([cx, cy]) => `M${tenth(x + cx * s)} ${tenth(y + cy * s)}h.01`);
  let out = screen(
    line(lands(x, y, s), '#578553', s * 0.62) + line(cities.join(''), '#d9a441', s * 0.8, 0.9)
  );
  Object.values(CITIES)
    .slice(0, 12)
    .forEach(([cx, cy], i) => {
      // a light at this city that comes and goes, each at another time
      const q = s * 2.4;
      out += sprite(
        'shortwave-answer',
        x + cx * s - q,
        y + cy * s - q,
        q * 2,
        q * 2,
        '-10 -10 20 20',
        pool('shortwave-gleam', 0, 0, 10) + disc(0, 0, 2.2, '#e6ffe8'),
        { '--delay': `${fx(i * -1.15)}s` }
      );
    });
  return painted(w, h, out, 'shortwave-cut shortwave-dusk').replace(
    '<div ',
    `<div data-map="${fx(x)},${fx(y)},${fx(s)}" `
  );
}
/** The map's own win: signals go round the world. */
function goRound(scene) {
  const map = scene.querySelector('[data-map]');
  if (
    !map ||
    scene.querySelector('.shortwave-round') ||
    matchMedia('(prefers-reduced-motion: reduce)').matches
  )
    return;
  const [x, y, s] = map.dataset.map.split(',').map(Number);
  const layer = document.createElement('div');
  layer.className = 'shortwave-round';
  layer.innerHTML = roundTheWorld({ x, y, s }, 0.1);
  map.append(layer);
  setTimeout(() => layer.remove(), 3700);
}

/** A telegraph key, `size` px across, tapping. */
export function morseKey(size) {
  const k = (size * 0.94) / 118;
  const [x, y] = [size / 2 - 9 * k, size * 0.62];
  return painted(
    size,
    size,
    screen(put(disc(6, 1, 56, '#0c0b05', 3, 0.5) + KEY, x, y, k)) +
      turning('shortwave-tapping', x, y, k, [-46, -34, 92, 34], [14, -13], KEY_ARM)
  );
}

/** A pair of headphones, `size` px across. */
export const headphones = (size) =>
  painted(
    size,
    size,
    `<svg class="shortwave-whole" viewBox="-42 -66 84 84">${disc(0, 0, 38, '#0c0b05', 3, 0.45)}${EARPHONES}</svg>`
  );

/** A card from someone far away, pinned up, `size` px across: a palm (0), mountains (1), a boat (2), a lighthouse (3) or a cactus (4). */
export const postcard = (size, which = 0) =>
  painted(
    size,
    size,
    `<svg class="shortwave-whole shortwave-pinned" viewBox="-28 -28 56 56">${pinned(which, 0, 0, -4)}</svg>`
  );

/** Words engraved on a panel of the set, over a box of `w` x `h` px: capital letters, numbers, '.' and '+'. */
export function engraved(w, h, words = 'CQ CQ CQ') {
  const k = Math.min(w, h) / 130;
  const [pw, ph] = [w / k, h / k];
  const q = Math.min(30, (18 * (pw - 60)) / wordsWide(words, 18));
  const at = [pw / 2, ph / 2 + q / 2, q, 0.5];
  return painted(
    w,
    h,
    screen(
      put(
        plate(seeded(8), 4, 4, pw - 8, ph - 9) +
          `<path transform="translate(.6 .9)" d="${lettered(words, ...at)}" style="stroke:#1f200f;stroke-width:${fx(q * 0.17)}"/>` +
          line(lettered(words, ...at), CREAM, q * 0.15) +
          lamp(24, 25, 6, '#e8452e', '#ffd2b8') +
          lamp(pw - 24, 25, 6, '#4fbf5e', '#dcffd6'),
        0,
        0,
        k
      )
    ),
    'shortwave-cut shortwave-panel'
  );
}

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

/**
 * How solid a shape is (`o`, 0 to 1), as a bit of CSS for its `fill` or its `stroke` (`name`);
 * nothing when it's fully solid.
 */
function see(name, o) {
  return o < 1 ? `;${name}-opacity:${o}` : '';
}

/** A filled shape: its path data, its colour, and how solid it is (`o`, 0 to 1). */
function area(d, colour, o = 1) {
  return `<path d="${d}" style="fill:${colour}${see('fill', o)}"/>`;
}

/** A line `w` thick along some path data, round at its ends; `o`: how solid (0 to 1). */
function line(d, colour, w, o = 1) {
  return `<path d="${d}" style="stroke:${colour};stroke-width:${fx(w)};stroke-linecap:round;stroke-linejoin:round${see('stroke', o)}"/>`;
}

/** A box, `w` x `h` from (x, y), its corners rounded by `q`; `o`: how solid (0 to 1). */
function slab(x, y, w, h, colour, q = 0, o = 1) {
  return `<rect x="${fx(x)}" y="${fx(y)}" width="${fx(w)}" height="${fx(h)}"${q ? ` rx="${fx(q)}"` : ''} style="fill:${colour}${see('fill', o)}"/>`;
}

/**
 * An oval about (x, y) as a shape of its own, `rx` to its sides and `ry` up and down (a circle if
 * `ry` is left out); `o`: how solid (0 to 1).
 */
function disc(x, y, rx, colour, ry = rx, o = 1) {
  return `<ellipse cx="${fx(x)}" cy="${fx(y)}" rx="${fx(rx)}" ry="${fx(ry)}" style="fill:${colour}${see('fill', o)}"/>`;
}

/** A drawing (`inner`, as SVG) turned `a` degrees about (x, y). */
const turned = (inner, a, x = 0, y = 0) => `<g transform="rotate(${fx(a)} ${fx(x)} ${fx(y)})">${inner}</g>`;

/** A number to one decimal: enough for small things that there are many of. */
function tenth(n) {
  return Math.round(n * 10) / 10;
}

/**
 * A path's data (`d`) moved to (x, y), `s` times as big and turned `a` degrees, so that many copies
 * of a shape can share one <path>. (For paths with only M, L, C, Q and Z in them.)
 */
function moved(d, x, y, s = 1, a = 0) {
  const [c, n] = [Math.cos((a * Math.PI) / 180) * s, Math.sin((a * Math.PI) / 180) * s];
  return d.replace(
    /(-?[\d.]+)[ ,]*(-?[\d.]+) */g,
    (_, px, py) => `${tenth(x + px * c - py * n)} ${tenth(y + px * n + py * c)} `
  );
}

/** Both halves of something the same on either side of x = 0: `inner` is the right one. */
function both(inner) {
  return inner + put(inner, 0, 0, -1, 1);
}

/** An eye shut in sleep, or looking down, its middle at (x, y): `w` wide. */
function shut(x, y, w, colour = '#3a2618') {
  return line(
    `M${fx(x - w / 2)} ${fx(y)}Q${fx(x)} ${fx(y + w * 0.5)} ${fx(x + w / 2)} ${fx(y)}`,
    colour,
    w * 0.26
  );
}

// The paint, glass and light on the set.
const SET_PAINT =
  // its olive panels, lit from above, and the wall behind it
  lin('shortwave-drab', [
    [0, '#686b44'],
    [0.14, '#585b38'],
    [1, '#454828'],
  ]) +
  lin('shortwave-wall', [
    [0, '#1f1e0f'],
    [1, '#39331a'],
  ]) +
  // the light of a valve, of the one with mercury in it, and behind the dial
  rad('shortwave-ember', [
    [0, '#ffe2a0', 0.95],
    [0.22, '#ffab4a', 0.6],
    [0.6, '#ff7a1c', 0.17],
    [1, '#ff6a10', 0],
  ]) +
  rad('shortwave-mercury', [
    [0, '#efeaff', 0.95],
    [0.3, '#9a94ff', 0.6],
    [0.65, '#6466ff', 0.18],
    [1, '#4a4cff', 0],
  ]) +
  rad(
    'shortwave-backlit',
    [
      [0, '#b86a1a'],
      [0.5, '#7e4310'],
      [1, '#3a1d08'],
    ],
    0.5,
    0.6,
    0.7
  ) +
  lin('shortwave-chrome', [
    [0, '#f3f0df'],
    [0.4, '#a9a792'],
    [0.55, '#65644f'],
    [1, '#c9c6b0'],
  ]) +
  lin('shortwave-black', [
    [0, '#45443d'],
    [0.16, '#282722'],
    [1, '#131310'],
  ]) +
  lin('shortwave-face', [
    [0, '#f2d79c'],
    [1, '#c99346'],
  ]) +
  rad('shortwave-screenlit', [
    [0, '#2f7a4a'],
    [0.65, '#173d22'],
    [1, '#07140a'],
  ]) +
  rad('shortwave-night', [
    [0, '#20321d'],
    [1, '#0d160c'],
  ]) +
  rad('shortwave-gleam', [
    [0, '#c9ffd2', 0.85],
    [0.3, '#86f2a0', 0.4],
    [1, '#86f2a0', 0],
  ]) +
  rad('shortwave-target', [
    [0, '#d8ffe0'],
    [0.45, '#6ff59a'],
    [1, '#2fb562'],
  ]);

// The words and numbers on the set: each letter is a few strokes, 6 units high and so many wide, as
// an engraver's machine cuts them. All the words in a colour are then one path, and look the same on
// every device.
const STROKES = {
  A: [4, 'M0 6L2 0L4 6M.8 4L3.2 4'],
  B: [4, 'M0 0L0 6L2.4 6Q4 6 4 4.5Q4 3 2.4 3L0 3M0 0L2.2 0Q3.6 0 3.6 1.5Q3.6 3 2.2 3'],
  C: [4, 'M4 1.2Q3.4 0 2 0Q0 0 0 3Q0 6 2 6Q3.4 6 4 4.8'],
  D: [4, 'M0 0L0 6L1.8 6Q4 6 4 3Q4 0 1.8 0Z'],
  E: [3.6, 'M3.6 0L0 0L0 6L3.6 6M0 3L3 3'],
  F: [3.6, 'M3.6 0L0 0L0 6M0 3L3 3'],
  G: [4, 'M4 1.2Q3.4 0 2 0Q0 0 0 3Q0 6 2 6Q4 6 4 4L4 3.3L2.3 3.3'],
  H: [4, 'M0 0L0 6M4 0L4 6M0 3L4 3'],
  I: [0.6, 'M.3 0L.3 6'],
  J: [3.2, 'M3.2 0L3.2 4.4Q3.2 6 1.6 6Q.2 6 0 4.6'],
  K: [4, 'M0 0L0 6M3.8 0L0 3.6M1.5 2.4L4 6'],
  L: [3.4, 'M0 0L0 6L3.4 6'],
  M: [4.6, 'M0 6L0 0L2.3 3.6L4.6 0L4.6 6'],
  N: [4, 'M0 6L0 0L4 6L4 0'],
  O: [4.2, 'M2.1 0Q0 0 0 3Q0 6 2.1 6Q4.2 6 4.2 3Q4.2 0 2.1 0Z'],
  P: [4, 'M0 6L0 0L2.3 0Q4 0 4 1.7Q4 3.4 2.3 3.4L0 3.4'],
  Q: [4.2, 'M2.1 0Q0 0 0 3Q0 6 2.1 6Q4.2 6 4.2 3Q4.2 0 2.1 0ZM2.6 4.4L4.3 6.4'],
  R: [4, 'M0 6L0 0L2.3 0Q4 0 4 1.7Q4 3.4 2.3 3.4L0 3.4M2.1 3.4L4 6'],
  S: [4, 'M3.8 1.1Q3.2 0 2 0Q.2 0 .2 1.5Q.2 2.7 2 3Q4 3.3 4 4.5Q4 6 2 6Q.5 6 0 4.9'],
  T: [4, 'M0 0L4 0M2 0L2 6'],
  U: [4, 'M0 0L0 4Q0 6 2 6Q4 6 4 4L4 0'],
  V: [4, 'M0 0L2 6L4 0'],
  W: [5.2, 'M0 0L1.3 6L2.6 1.5L3.9 6L5.2 0'],
  X: [4, 'M0 0L4 6M4 0L0 6'],
  Y: [4, 'M0 0L2 3L4 0M2 3L2 6'],
  Z: [4, 'M0 0L4 0L0 6L4 6'],
  0: [3.8, 'M1.9 0Q0 0 0 3Q0 6 1.9 6Q3.8 6 3.8 3Q3.8 0 1.9 0Z'],
  1: [2, 'M.2 1.3L1.6 0L1.6 6'],
  2: [3.8, 'M.1 1.4Q.4 0 2 0Q3.8 0 3.8 1.7Q3.8 2.8 2.6 3.9L0 6L3.9 6'],
  3: [3.8, 'M.2 .9Q.8 0 2 0Q3.7 0 3.7 1.5Q3.7 2.9 1.8 2.9Q3.9 2.9 3.9 4.4Q3.9 6 2 6Q.6 6 0 4.9'],
  4: [3.9, 'M3 6L3 0L0 4.2L3.9 4.2'],
  5: [3.8, 'M3.6 0L.5 0L.2 2.8Q1 2.2 2 2.2Q3.9 2.2 3.9 4Q3.9 6 1.9 6Q.6 6 0 5'],
  6: [3.8, 'M3.6 .8Q3 0 2.1 0Q0 0 0 3.6Q0 6 2 6Q3.9 6 3.9 4.2Q3.9 2.5 2.1 2.5Q.4 2.5 0 4'],
  7: [3.8, 'M0 0L3.9 0L1.5 6'],
  8: [
    3.8,
    'M2 2.8Q.3 2.8 .3 1.4Q.3 0 2 0Q3.7 0 3.7 1.4Q3.7 2.8 2 2.8Q0 2.8 0 4.4Q0 6 2 6Q4 6 4 4.4Q4 2.8 2 2.8Z',
  ],
  9: [3.8, 'M.4 5.2Q1 6 1.9 6Q3.9 6 3.9 2.4Q3.9 0 2 0Q0 0 0 1.8Q0 3.5 1.9 3.5Q3.5 3.5 3.9 2'],
  '.': [0.4, 'M.2 5.9L.2 6'],
  '+': [3.6, 'M0 3L3.6 3M1.8 1.2L1.8 4.8'],
};

const LETTER_GAP = 1.8;

/** How wide some words (`text`) are in letters `q` high. */
function wordsWide(text, q) {
  return ([...text].reduce((sum, c) => sum + (STROKES[c]?.[0] ?? 2) + LETTER_GAP, -LETTER_GAP) * q) / 6;
}

/**
 * Words (`text`) as path data, in letters `q` high standing on y. `to`: they begin at x (0), are
 * centred on it (0.5) or end there (1).
 */
function lettered(text, x, y, q, to = 0) {
  let at = x - wordsWide(text, q) * to;
  return [...text]
    .map((c) => {
      // one letter, at its place; the next one starts where it ends
      const [w, d] = STROKES[c] ?? [2, ''];
      const letter = moved(d, at, y - q, q / 6);
      at += ((w + LETTER_GAP) * q) / 6;
      return letter;
    })
    .join('');
}

/** Part of a circle of `q` about (x, y): from angle a round to b (degrees, 0 is up, clockwise). */
function arc(x, y, q, a, b) {
  return `M${go(x, y, a, q).map(fx).join(' ')}A${fx(q)} ${fx(q)} 0 ${b - a > 180 ? 1 : 0} 1 ${go(x, y, b, q).map(fx).join(' ')}`;
}

/**
 * Marks round a circle about (x, y): a short line at each of `angles`, from radius q0 out to q1.
 */
function marks(x, y, angles, q0, q1) {
  return angles
    .map((a) => `M${go(x, y, a, q0).map(tenth).join(' ')}L${go(x, y, a, q1).map(tenth).join(' ')}`)
    .join('');
}

/** `n` numbers from a to b, evenly spaced. */
function evenly(a, b, n) {
  return Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1));
}

/**
 * Light in a round pool about (x, y), in one of the lights above (`id`): it reaches `q` to its
 * sides and `ry` up and down; `o`: how strong (0 to 1).
 */
function pool(id, x, y, q, o = 1, ry = q) {
  return `<ellipse cx="${fx(x)}" cy="${fx(y)}" rx="${fx(q)}" ry="${fx(ry)}" style="fill:url(#${id})${see('fill', o)}"/>`;
}

const CREAM = '#efe6c4';

// Each stands on (0, 0): what's in the glass (`guts`), the glass itself, where it glows ([x, y,
// how far]) and in which light.
const BASE =
  slab(-18, -5, 36, 6, '#191914', 2) +
  slab(-13, -21, 26, 18, 'url(#shortwave-black)', 2.5) +
  slab(-13, -21, 26, 1.8, '#a5a28c', 0.9);

const VALVES = {
  // the one with a waist
  bottle: {
    guts:
      BASE +
      line('M-7-20V-36M7-20V-36M-2.5-20V-34M2.5-20V-34M-6-67V-77M6-67V-77', '#8f8d80', 0.9) +
      area('M-11-64H11L13-58V-38L11-33H-11L-13-38V-58Z', '#454339') +
      slab(-2, -63, 4, 29, '#ffb45a') +
      line('M-9.5-62V-35M9.5-62V-35M-5.8-63V-34M5.8-63V-34', '#6a675a', 1.1) +
      slab(-14, -67, 28, 2.4, '#dedbc8', 1, 0.8) +
      slab(-13, -33.5, 26, 2, '#dedbc8', 1, 0.6) +
      area('M-15-84C-14-93-7-98 0-98C7-98 14-93 15-84C8-79-8-79-15-84Z', '#e6e6da', 0.55),
    glass:
      'M-11-20C-12-27-21-31-21-45C-21-57-15-60-15-69V-84C-15-93-7-98 0-98C7-98 15-93 15-84V-69C15-60 21-57 21-45C21-31 12-27 11-20Z',
    shine: 'M-17-50C-17-57-11.5-61-11.5-70V-84',
    glow: [0, -48, 34],
  },
  // a straight one, its two wires showing at the ends of its plate
  tall: {
    guts:
      slab(-20, -5, 40, 6, '#191914', 2) +
      slab(-16, -17, 32, 14, 'url(#shortwave-black)', 2) +
      slab(-16.5, -19, 33, 4, 'url(#shortwave-chrome)', 1) +
      line('M-8-18V-28M8-18V-28M0-18V-28', '#8f8d80', 1) +
      slab(-10, -80, 20, 52, '#3f3d35', 1.5) +
      line('M-7-79V-29M7-79V-29M-3.3-79V-29M3.3-79V-29', '#625f52', 1) +
      slab(-15, -29, 5, 1.6, '#8f8d80') +
      slab(10, -29, 5, 1.6, '#8f8d80') +
      line('M-1.5-28V-23L1.5-20M-1.5-81V-87L1.5-89', '#ffcf7a', 1.8) +
      line('M0-76V-32', '#ff9c3e', 1.6, 0.8) +
      slab(-13, -83, 26, 2.4, '#dedbc8', 1, 0.8) +
      slab(-13, -28, 26, 2, '#dedbc8', 1, 0.6) +
      area('M-15-94C-14-102-7-105 0-105C7-105 14-102 15-94C8-90-8-90-15-94Z', '#dfe0d6', 0.5),
    glass: 'M-15-19V-92C-15-101-8-105 0-105C8-105 15-101 15-92V-19Z',
    shine: 'M-11-28V-91',
    glow: [0, -54, 36],
  },
  // a little one, with a point on top
  small: {
    guts:
      slab(-13, -6, 26, 7, 'url(#shortwave-chrome)', 2) +
      line('M-5-6V-13M0-6V-13M5-6V-13', '#8f8d80', 0.9) +
      slab(-7, -36, 6, 23, '#4a483e', 1) +
      slab(1, -36, 6, 23, '#4a483e', 1) +
      line('M-4-13V-10M4-13V-10M-4-36V-39M4-36V-39', '#ffcf7a', 1.7) +
      slab(-8.5, -38, 17, 1.8, '#dedbc8', 0.9, 0.8) +
      slab(-8.5, -14, 17, 1.6, '#dedbc8', 0.8, 0.6) +
      area('M-9.5-46C-8-50-3-52 0-52C3-52 8-50 9.5-46C5-44-5-44-9.5-46Z', '#dfe0d6', 0.5),
    glass: 'M-10-6V-44C-10-49-5-51.5-1.5-52L0-57L1.5-52C5-51.5 10-49 10-44V-6Z',
    shine: 'M-6.5-12V-43',
    glow: [0, -25, 22],
  },
  // a big round one with mercury in it, which lights up blue
  mercury: {
    guts:
      BASE +
      line('M-4-20V-37M4-20V-37', '#8f8d80', 1) +
      area('M-6-37H6L4.5-44H-4.5Z', '#6b6958') +
      line('M-3.5-45Q0-49 3.5-45', '#ffd08a', 2) +
      line('M0-101V-70', '#a5a28c', 1.6) +
      area('M-10-62H10L7.5-71H-7.5Z', '#55534a') +
      slab(-10, -63.5, 20, 2.2, '#8f8d80', 1),
    glass: 'M-10-20C-10-27-22-34-23-52C-24-72-11-79-7-84V-99H7V-84C11-79 24-72 23-52C22-34 10-27 10-20Z',
    shine: 'M-18-50C-18-62-11-71-8-74',
    glow: [0, -52, 36],
    light: 'shortwave-mercury',
    cap:
      slab(-8, -104, 16, 7, 'url(#shortwave-black)', 2) +
      slab(-5, -109, 10, 6, 'url(#shortwave-chrome)', 1.5),
  },
};

/** A valve (one of VALVES) as it stands there: all of it but its glow. */
const valve = ({ guts, glass, shine, cap = '' }) =>
  guts +
  area(glass, '#d9ecd0', 0.12) +
  line(glass, '#eef5e2', 0.9, 0.4) +
  line(shine, '#fff', 2.6, 0.5) +
  cap;

// Asleep, its foot at y = 0: about 130 wide. Its head and tail move by themselves.
const CAT_FUR = ['#bdb5a4', '#8f8677', '#786f61', '#efe9db'];

const CAT_BODY = 'M-58 0C-69-20-57-42-27-46C4-49.5 35-44 45-24C51-12 51-4 47 0Z';

const CAT =
  area(CAT_BODY, CAT_FUR[0]) +
  area('M-60-4C-62-9-62-14-61-19C-42-5 18-2 48.5-11C50-5 49-2 47 0H-58Z', CAT_FUR[1], 0.7) +
  area(
    'M-36-45C-31-37-31-29-36-23C-42-29-44-37-43-43.5ZM-20-47C-15-38-15-29-20-23C-26-30-28-39-27-46ZM-3-47.6C2-39 2-29-3-23C-9-30-11-39-10-47.8ZM14-46C19-38 18-29 13-23C8-30 6-39 7-47ZM29-41C32-35 31-29 27-24C23-29 21-36 23-43.5Z',
    CAT_FUR[2],
    0.85
  ) +
  // its back leg tucked under, and the light of the valves along its back
  area('M-47 0C-54-18-38-30-23-25C-11-21-8-10-13 0Z', CAT_FUR[0]) +
  line('M-47-1C-54-18-38-30-23-25C-13-21.5-9-12-11.5-4', CAT_FUR[2], 1.4, 0.7) +
  disc(-13, -2.5, 11, CAT_FUR[3], 3.4) +
  line('M-59.5-20C-56-34-44-44-27-46', '#ffd9a0', 2.2, 0.7);

/** Its head, about its chin, with its eyes as in `eyes`. */
function catHead(eyes) {
  return (
    both(
      area('M5-16.5L19-28C21-22 21-14 18-8Z', CAT_FUR[0]) +
        area('M9.5-16.5L17.5-23.5C18.5-19 18.5-15 16.5-11Z', '#d79a90')
    ) +
    area('M-20-4C-20-14-12-19.5 0-19.5C12-19.5 20-14 20-4C20 7 11 12 0 12C-11 12-20 7-20-4Z', CAT_FUR[0]) +
    area('M-19.5-1C-17 8-9 12 0 12C9 12 17 8 19.5-1C16 5 8 7.5 0 7.5C-8 7.5-16 5-19.5-1Z', CAT_FUR[1], 0.55) +
    area(
      'M-1.8-19.5L-.8-10.5H.8L1.8-19.5ZM-8.5-18L-5.5-10.5L-3.8-11.5L-5-19ZM8.5-18L5.5-10.5L3.8-11.5L5-19Z',
      CAT_FUR[2],
      0.9
    ) +
    both(line('M19.5-3L14-2.5M19 1.5L13.8 1.5', CAT_FUR[2], 1.4, 0.8)) +
    both(disc(3.8, 4.6, 5.2, CAT_FUR[3], 4.3)) +
    area('M-2.5 .2H2.5L0 3Z', '#d98a80') +
    line('M0 3V4.8M0 4.8Q-2 6.8-4.4 5.8M0 4.8Q2 6.8 4.4 5.8', '#6b5f55', 0.9) +
    both(line('M8 4L23 1M8 5.5L23 6.5', '#fff', 0.5, 0.7)) +
    both(eyes)
  );
}

const CAT_ASLEEP = catHead(shut(8.8, -5, 8, '#4a4038'));

const CAT_AWAKE = catHead(
  disc(8.8, -4.5, 4.3, '#e9d256') + disc(8.8, -4.5, 1.3, '#1d1a14', 3.7) + disc(7.6, -6.2, 1.1, '#fff')
);

const CAT_PAWS = [34, 53]
  .map(
    // one of the two front paws
    (x) =>
      disc(x, -1.5, 8, CAT_FUR[1], 4.8) +
      disc(x, -2.2, 7.6, CAT_FUR[3], 4.3) +
      line(`M${x - 2.5}-1V1M${x + 2.5}-1V1`, CAT_FUR[1], 0.9)
  )
  .join('');

const TAIL = 'M4-7C-9-8-11 6-9 20C-7 36-14 44-8 56';

const CAT_TAIL =
  line(TAIL, CAT_FUR[0], 9.5) +
  // (flat ends, or its rings look like beads on a string)
  `<path d="${TAIL}" style="stroke:${CAT_FUR[2]};stroke-width:9.5;stroke-opacity:.85;stroke-linecap:butt;stroke-dasharray:5 7.5"/>` +
  line('M-10 49C-9.5 52-9 54-8 56', CAT_FUR[2], 9.5);

// Each picture is 42 x 26 about (0, 0).
const CARDS = [
  // a palm on a beach, hills, a sailing boat, a lighthouse, a cactus in the desert
  slab(-21, -13, 42, 26, '#8fd0d8') +
    disc(11, -5, 4, '#fff1b8') +
    area('M-21 6Q-6 1 21 7V13H-21Z', '#ecd296') +
    line('M-8 8Q-9 0-6-5', '#8a5f35', 1.8) +
    area(
      'M-6-5Q-13-9-17-3Q-11-5-6-5Q-13 0-13 4Q-8 0-6-5Q0 0 1 4Q0-3-6-5Q1-7 5-2Q2-10-6-5Q-6-11-11-12Q-7-9-6-5Z',
      '#3f8f4a'
    ),
  slab(-21, -13, 42, 26, '#f2c27a') +
    area('M-21 13V3L-9-9L2 4L9-3L21 8V13Z', '#7f6f9c') +
    area('M-13.2-4.8L-9-9L-5.2-4.5L-8-3L-10.5-5Z', '#fff'),
  slab(-21, -13, 42, 26, '#a9d3ea') +
    slab(-21, 5, 42, 8, '#3f7fa8') +
    area('M-9 3H9L6 7.5H-6Z', '#b5452f') +
    area('M0-10V2H8ZM-1.2-7V2H-7Z', '#fff') +
    line('M0-11V3', '#5b3b1d', 0.9),
  slab(-21, -13, 42, 26, '#39507e') +
    area('M4-7L21-12V-3Z', '#ffe9a0', 0.7) +
    area('M-21 13V7Q-6 2 10 9L13 13Z', '#5a6b4c') +
    area('M-3-5H3L4.5 6H-4.5Z', '#f4efe2') +
    area('M-3.4-1H3.4L3.9 2.5H-3.9Z', '#c9463a') +
    slab(-3, -9, 6, 4, '#ffd76a') +
    area('M-4-9H4L0-12.5Z', '#c9463a'),
  slab(-21, -13, 42, 26, '#f0b56b') +
    disc(-10, -4, 4.5, '#fff0c0') +
    area('M-21 13V6Q0 1 21 7V13Z', '#c9763a') +
    line('M7 8V-7M7 2H2V-3M7 0H12V-5', '#4d8a4a', 3.4),
];

/**
 * One of CARDS (`i`: which) pinned to the wall at (x, y), turned `a` degrees and `k` times as big.
 */
const pinned = (i, x, y, a, k = 1) =>
  turned(
    slab(x - 24.5 * k, y - 15.5 * k, 49 * k, 33 * k, '#0c0b05', 1, 0.45) +
      put(
        slab(-25, -17, 50, 34, '#e6dcc0', 1.5) +
          CARDS[i % CARDS.length] +
          disc(0.6, -14.2, 2.4, '#0c0b05', 2.4, 0.5) +
          disc(0, -15, 2.3, ['#c9463a', '#5f9a4a', '#d9a23c'][i % 3]),
        x,
        y,
        k
      ),
    a,
    x,
    y
  );

const SCREW =
  disc(0, 0.7, 4, '#1c1d0e', 4, 0.8) +
  disc(0, 0, 3.5, '#a09f83') +
  disc(-0.5, -0.6, 2.7, '#c4c2a6', 2.7, 0.7) +
  line('M-2.4 0H2.4', '#3a3a24', 1.1);

/** What the panels and the speaker are made of, for <defs>: wrinkled paint (light on one side of each fold, shade on the other), holes, and a screw. */
function setPieces(r) {
  const folds = Array.from({ length: 120 }, () => `M${tenth(r() * 56)} ${tenth(r() * 56)}h.01`).join('');
  return (
    `<pattern id="shortwave-crackle" width="56" height="56" patternUnits="userSpaceOnUse">${line(folds, '#000', 1.7, 0.13)}<g transform="translate(-.7 -.9)">${line(folds, '#fff', 1.3, 0.1)}</g></pattern>` +
    `<pattern id="shortwave-holes" width="7" height="7" patternUnits="userSpaceOnUse">${area(ring(1.75, 1.75, 1.45) + ring(5.25, 5.25, 1.45), '#0a0a06')}${line('M.6 2.6A1.5 1.5 0 0 0 2.9 2.6M4.1 6.1A1.5 1.5 0 0 0 6.4 6.1', '#6d6b4d', 0.5, 0.7)}</pattern>` +
    `<g id="shortwave-screw">${SCREW}</g>`
  );
}

/** A panel of the set, w x h from (x, y): olive paint on steel, worn at the edges, and a screw in each corner (unless `screws` is false). */
function plate(r, x, y, w, h, screws = true) {
  // chips in the paint: small, sharp and mostly near a corner
  let worn = '';
  for (let i = 0; i < 9; i++) {
    const [cx, cy] =
      r() < 0.6
        ? [x + (r() < 0.5 ? 0 : w) + between(r, -7, 7), y + (r() < 0.5 ? 1.5 : h - 1.5)]
        : [x + between(r, 12, w - 12), y + (r() < 0.5 ? 1 : h - 1)];
    const q = between(r, 1.2, 3.6);
    if (cx < x + 2 || cx > x + w - 2) continue;
    worn += `M${fx(cx - q)} ${fx(cy)}L${fx(cx - q * 0.3)} ${fx(cy - q * 0.4)}L${fx(cx + q)} ${fx(cy - q * 0.1)}L${fx(cx + q * 0.2)} ${fx(cy + q * 0.45)}Z`;
  }
  /** Paint all over it: a gradient or a pattern. */
  const all = (paint) =>
    `<rect x="${fx(x)}" y="${fx(y)}" width="${fx(w)}" height="${fx(h)}" rx="5" style="fill:${paint}"/>`;
  return (
    slab(x - 1.5, y - 0.5, w + 3, h + 3.5, '#14150a', 6.5, 0.75) +
    all('url(#shortwave-drab)') +
    all('url(#shortwave-crackle)') +
    line(`M${fx(x + 5)} ${fx(y + 0.9)}H${fx(x + w - 5)}`, '#b2b386', 1.1, 0.7) +
    line(`M${fx(x + 5)} ${fx(y + h - 0.9)}H${fx(x + w - 5)}`, '#20210f', 1.1, 0.7) +
    area(worn, '#b5b194', 0.75) +
    (screws ? [0, 1, 2, 3] : [])
      .map(
        (i) =>
          `<use href="#shortwave-screw" transform="translate(${fx(x + (i % 2 ? w - 8 : 8))} ${fx(y + (i < 2 ? 8 : h - 8))}) rotate(${Math.round(between(r, -90, 90))})"/>`
      )
      .join('')
  );
}

// Names of cities that are the same in English and in Spanish.
const PLACES = [
  'LIMA',
  'OSLO',
  'DAKAR',
  'QUITO',
  'PERTH',
  'DELHI',
  'MADRID',
  'NAIROBI',
  'MANILA',
  'HONOLULU',
  'LAGOS',
  'DARWIN',
  'OSAKA',
  'CARACAS',
  'HELSINKI',
  'LA PAZ',
  'BOSTON',
  'RIGA',
  'ANKARA',
  'COLOMBO',
  'MONTREAL',
  'SUVA',
  'HOBART',
  'RABAT',
  'DENVER',
  'LUANDA',
  'SANTIAGO',
  'APIA',
  'OMSK',
  'DURBAN',
];

// The bands, each a row of the dial: how many metres, and where its numbers begin.
const BANDS = [
  ['49', 5.4],
  ['41', 6.8],
  ['31', 9.2],
  ['25', 11.4],
  ['19', 14.8],
  ['16', 17.2],
];

const OURS = 0.62;

/**
 * The dial, w x h with its top left at (0, 0): its glass and frame, the bands with their numbers and
 * the names of cities. `run`: where the needle can go ([from, to] in x); `ours`: where our station's
 * name is.
 */
function dial(r, w, h) {
  const rows = Math.max(3, Math.min(BANDS.length, Math.floor((h - 14) / 27)));
  const run = [34, w - 18];
  const long = run[1] - run[0];
  const tall = (h - 16) / rows;
  let names = shuffled(r, PLACES);
  const mine = Math.floor(rows / 2);
  let [text, numbers, lines, dots] = ['', '', '', ''];
  let ours;
  for (let i = 0; i < rows; i++) {
    const y = 8 + tall * (i + 0.56);
    const [metres, from] = BANDS[i];
    const n = Math.max(4, Math.round(long / 66)); // how many numbers
    lines += `M${run[0]} ${fx(y)}H${fx(run[1])}` + marksAlong(run[0], long, y, n);
    text += lettered(metres, 13, y + 3.5, 7);
    for (let j = 0; j < n; j++)
      numbers += lettered(
        (from + j * (n > 7 ? 0.1 : 0.2)).toFixed(1),
        run[0] + (long * (j + 0.5)) / n,
        y + 10.5,
        5.2,
        0.5
      );
    // cities along it, wherever there's room
    const taken = i === mine ? [run[0] + long * OURS - 50, run[0] + long * OURS + 50] : [Infinity, Infinity];
    if (i === mine) ours = [run[0] + long * OURS, y];
    let x = run[0] + between(r, 4, 26);
    for (;;) {
      if (!names.length) names = shuffled(r, PLACES); // (a wide dial has room for them all, and more)
      const wide = wordsWide(names[0], 5.6);
      if (x + wide > taken[0] && x < taken[1]) x = taken[1] + between(r, 0, 10);
      if (x + wide > run[1] - 2) break;
      text += lettered(names.shift(), x, y - 4.6, 5.6);
      dots += ring(x + wide / 2, y, 1.7);
      x += wide + between(r, 14, 44);
    }
  }
  const [ox, oy] = ours;
  const art =
    slab(-7, -7, w + 14, h + 14, '#1b1c0e', 9, 0.8) +
    slab(-5, -5, w + 10, h + 10, 'url(#shortwave-chrome)', 8) +
    slab(-2.5, -2.5, w + 5, h + 5, '#1a0f05', 6) +
    `<rect width="${fx(w)}" height="${fx(h)}" rx="4.5" style="fill:url(#shortwave-backlit)"/>` +
    line(lines, '#ffb658', 0.8, 0.75) +
    line(numbers, '#ffb95e', 0.8, 0.75) +
    line(text, '#ffd998', 0.9, 0.78) +
    area(dots, '#ffe6ae') +
    line(lettered('LETTERSPHERE', ox, oy - 4.6, 5.6, 0.5), '#ffd998', 0.9, 0.78) +
    area(
      `M${fx(ox - 3)} ${fx(oy - 2.6)}L${fx(ox + 3)} ${fx(oy - 2.6)}L${fx(ox)} ${fx(oy + 2.2)}Z`,
      '#ff8a5a'
    );
  // the light on the glass
  const shine = area(
    `M${fx(w * 0.1)} 0H${fx(w * 0.3)}L${fx(w * 0.3 - h * 0.5)} ${fx(h)}H${fx(w * 0.1 - h * 0.5 > 0 ? w * 0.1 - h * 0.5 : 0)}ZM${fx(w * 0.34)} 0H${fx(w * 0.37)}L${fx(w * 0.37 - h * 0.5)} ${fx(h)}H${fx(w * 0.34 - h * 0.5)}Z`,
    '#fff',
    0.06
  );
  return { art: art + shine, run, ours };
}

/** The dial's needle, `h` tall, about x = 0. */
const dialNeedle = (h) =>
  slab(-6, 1, 12, h - 2, '#ff5a30', 6, 0.16) +
  slab(-1.2, 1, 2.4, h - 2, '#ff4a26') +
  slab(-0.5, 1, 0.9, h - 2, '#ffc0a0') +
  area(`M-5 1H5L0 8ZM-5 ${fx(h - 1)}H5L0 ${fx(h - 8)}Z`, '#ff6a3c');

/**
 * The marks along a band at `y`, `long` from x, for `n` numbers: a tall one at each, small ones
 * between.
 */
function marksAlong(x, long, y, n) {
  let d = '';
  for (let i = 0; i <= n * 5; i++) {
    const at = x + (long * i) / (n * 5);
    const tall = i % 5 === 0 ? 2 : (i * 2) % 5 === 0 ? 3.4 : 2.2;
    d += `M${tenth(at)} ${tenth(y)}v${tall}`;
  }
  return d;
}

/**
 * Something from an instrument that turns by itself, as the class `cls` says: its box [a, b, w, h]
 * and where it turns (`about`) are in the instrument's units, whose middle is at (x, y) on the
 * screen, `k` px to a unit. `vars`: more CSS for it.
 */
function turning(cls, x, y, k, [a, b, w, h], about, art, vars = {}) {
  return sprite(cls, x + a * k, y + b * k, w * k, h * k, `${a} ${b} ${w} ${h}`, art, {
    ...vars,
    'transform-origin': `${fx((about[0] - a) * k)}px ${fx((about[1] - b) * k)}px`,
  });
}

/**
 * A meter: `numbers` along its scale, what it measures (`unit`), and the class its needle moves by
 * (`cls`).
 */
function meter(numbers, unit, cls) {
  const angles = evenly(-38, 38, numbers.length);
  return {
    still:
      slab(-51, -43, 102, 92, '#14150a', 10, 0.55) +
      slab(-50, -46, 100, 92, 'url(#shortwave-black)', 9) +
      line('M-43-44.5H43', '#8b897b', 1, 0.6) +
      slab(-43, -39, 86, 56, '#0d0c08', 5) +
      slab(-42, -38, 84, 54, 'url(#shortwave-face)', 4) +
      line(arc(0, 28, 46, -38, 38), '#3a2a14', 1.1) +
      line(marks(0, 28, evenly(-38, 38, numbers.length * 4 - 3), 46, 49), '#3a2a14', 0.8) +
      line(marks(0, 28, angles, 46, 51), '#3a2a14', 1.2) +
      line(arc(0, 28, 43.5, 15, 38), '#c23a26', 3) +
      line(
        // (long ones a little smaller and further in, clear of the frame)
        numbers
          .map((n, i) =>
            n.length > 2
              ? lettered(n, ...go(0, 30.5, angles[i] * 0.95, 56), 4.2, 0.3)
              : lettered(n, ...go(0, 30.5, angles[i], 56.5), 5, 0.5)
          )
          .join(''),
        '#3a2a14',
        0.9
      ) +
      line(lettered(unit, 0, 7, 7.5, 0.5), '#3a2a14', 1.2) +
      // the cover over the needle's end
      area('M-50 16H-15Q0 4 15 16H50V37Q50 46 41 46H-41Q-50 46-50 37Z', 'url(#shortwave-black)') +
      line('M-50 16.5H-15Q0 4.5 15 16.5H50', '#77756a', 0.9, 0.7) +
      put(`<use href="#shortwave-screw"/>`, 0, 25, 1.3) +
      area('M-40-36H4L-22 14H-40Z', '#fff', 0.13),
    /** Its needle. */
    moves: (x, y, k) =>
      turning(
        cls,
        x,
        y,
        k,
        [-4, -28, 8, 42],
        [0, 28],
        line('M1 0V-24', '#000', 1.4, 0.25) + line('M0 12V-26', '#a02418', 1.6)
      ),
  };
}

/** A round knob of radius `q` about (x, y), its pointer at angle `a`. */
function knobTop(x, y, q, a) {
  return (
    disc(x + q * 0.1, y + q * 0.26, q * 1.06, '#0c0d05', q * 1.06, 0.5) +
    disc(x, y, q, 'url(#shortwave-black)') +
    line(marks(x, y, evenly(0, 345, 24), q * 0.86, q * 0.98), '#0c0c09', q * 0.075) +
    disc(x, y, q * 0.74, '#33322c') +
    `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(q * 0.74)}" style="stroke:#6d6b60;stroke-width:${fx(q * 0.05)};stroke-opacity:.8"/>` +
    line(marks(x, y, [a], q * 0.2, q * 0.94), '#f4eed6', q * 0.15) +
    line(arc(x, y, q * 0.6, -70, -15), '#fff', q * 0.08, 0.35)
  );
}

/** The same with marks round it, and its name (if it has one) under it. */
function knob(x, y, q, a, name = '') {
  return (
    line(marks(x, y, evenly(-140, 140, 11), q * 1.2, q * 1.42), CREAM, q * 0.075, 0.8) +
    knobTop(x, y, q, a) +
    line(lettered(name, x, y + q * 2, q * 0.42, 0.5), CREAM, q * 0.075)
  );
}

/** A switch at (x, y), up or down, with its name under it. */
function toggle(x, y, up, name) {
  return (
    disc(x, y + 1.5, 9, '#0c0d05', 9, 0.45) +
    disc(x, y, 8.5, 'url(#shortwave-chrome)') +
    area(
      `M${[30, 90, 150, 210, 270, 330].map((a) => go(x, y, a, 6.5).map(fx).join(' ')).join('L')}Z`,
      '#8a8873'
    ) +
    disc(x, y, 3.8, '#1b1b15') +
    put(
      area('M-2-1L-3.6-13.5C-3.6-17 3.6-17 3.6-13.5L2-1Z', 'url(#shortwave-chrome)') +
        line('M-1.5-3L-2.4-13', '#fff', 0.9, 0.7),
      x,
      y,
      1,
      up ? 1 : -1
    ) +
    line(lettered(name, x, y + 27, 6, 0.5), CREAM, 1)
  );
}

/**
 * A small lamp about (x, y), lit, `q` round in a chrome ring: its `colour`, and that of its bright
 * middle (`light`).
 */
function lamp(x, y, q, colour, light) {
  return (
    disc(x, y, q * 2.5, colour, q * 2.5, 0.07) +
    disc(x, y, q * 2, colour, q * 2, 0.09) +
    disc(x, y, q * 1.65, colour, q * 1.65, 0.12) +
    disc(x, y + q * 0.14, q * 1.32, '#0c0d05', q * 1.32, 0.5) +
    disc(x, y, q * 1.26, 'url(#shortwave-chrome)') +
    disc(x, y, q, mix(colour, '#000000', 0.35)) +
    disc(x, y, q * 0.82, colour) +
    line(marks(x, y, evenly(0, 315, 8), q * 0.36, q * 0.78), light, q * 0.1, 0.5) +
    disc(x, y, q * 0.34, light) +
    disc(x - q * 0.36, y - q * 0.4, q * 0.2, '#fff', q * 0.14, 0.9)
  );
}

/** A socket for a plug, about (x, y). */
function jack(x, y) {
  return (
    disc(x, y + 1, 7.6, '#0c0d05', 7.6, 0.5) +
    disc(x, y, 7.2, 'url(#shortwave-chrome)') +
    disc(x, y, 4.6, '#77745f') +
    disc(x, y, 3.4, '#0a0a07')
  );
}

/**
 * A lead between two sockets, from (x0, y0) to (x1, y1), sagging `drop` in the middle, with a plug
 * at each end.
 */
function lead([x0, y0], [x1, y1], drop, colour) {
  const d = `M${x0} ${y0}C${x0} ${y0 + drop} ${x1} ${y1 + drop} ${x1} ${y1}`;
  return (
    `<path transform="translate(1.5 3)" d="${d}" style="stroke:#0c0d05;stroke-width:5;stroke-opacity:.4;stroke-linecap:round"/>` +
    line(d, mix(colour, '#000000', 0.4), 4.6) +
    line(d, colour, 3.2) +
    [
      [x0, y0],
      [x1, y1],
    ]
      .map(
        ([x, y]) =>
          disc(x, y, 5.4, '#1a1a15') + disc(x, y, 3.6, '#3d3c34') + disc(x - 1, y - 1.2, 1.3, '#8b897b')
      )
      .join('')
  );
}

// What the lamp says over and over, in Morse code: LETTERSPHERE.
const MORSE = '.-.. . - - . .-. ... .--. .... . .-. .';

/** The same as dots and dashes to read, `q` to a dot, in two rows centred on (x, y). */
function morseWritten(x, y, q) {
  const signs = MORSE.split(' ');
  return [signs.slice(0, 6), signs.slice(6)]
    .map((row, i) => {
      // one of the two rows, with its middle at x
      let [d, at] = ['', 0];
      for (const c of row.join(' ')) {
        if (c !== ' ') d += `M${tenth(at)} 0h${c === '-' ? tenth(q * 2.2) : 0.01}`;
        at += q * (c === ' ' ? 1.8 : c === '-' ? 4 : 1.9);
      }
      return `<path transform="translate(${fx(x - (at - q * 1.9) / 2)} ${fx(y + (i - 0.5) * q * 3.4)})" d="${d}" style="stroke:${CREAM};stroke-width:${fx(q)};stroke-linecap:round;stroke-opacity:.85"/>`;
    })
    .join('');
}

const INSTRUMENTS = {
  // how strong the station is, in S units; and what the set gives out
  strength: meter(['1', '3', '5', '7', '9', '+20', '+40'], 'S', 'shortwave-gauge'),
  output: meter(['20', '10', '5', '0', '3'], 'DB', 'shortwave-level'),
  current: meter(['0', '50', '100', '150', '200'], 'MA', 'shortwave-level'),
  // the magic eye, which closes on a station, and the lamp
  signal: {
    still:
      line(lettered('MORSE', 29, 14, 6.5, 0.5), CREAM, 1) +
      disc(-22, -10, 27, '#0c0d05', 27, 0.5) +
      disc(-22, -12, 26, 'url(#shortwave-chrome)') +
      disc(-22, -12, 22.5, '#0b0f08') +
      disc(29, -15, 17.5, '#0c0d05', 17.5, 0.5) +
      disc(29, -17, 16.5, 'url(#shortwave-chrome)') +
      disc(29, -17, 13, '#4a1208') +
      disc(29, -17, 11, '#6e1c0e') +
      line(marks(29, -17, evenly(0, 315, 8), 4, 10), '#a8432c', 1.2, 0.6) +
      disc(25, -21.5, 2.6, '#fff', 1.8, 0.6) +
      slab(-46, 25, 92, 21, '#1c1c14', 3) +
      line('M-43 26H43', '#0a0a06', 1) +
      line('M-43 45.5H43', '#7d7e58', 0.8, 0.8) +
      morseWritten(0, 35.5, 1.8),
    // the eye's two lids, which open and close over its light, and the lamp while it's sending
    moves: (x, y, k) => {
      const q = 21 * k;
      const half = '<path d="M-1-19.5H0A19.5 19.5 0 0 1 0 19.5H-1Z" style="fill:url(#shortwave-target)"/>';
      return (
        el(
          'shortwave-eye',
          {
            left: `${fx(x - 22 * k - q)}px`,
            top: `${fx(y - 12 * k - q)}px`,
            width: `${fx(q * 2)}px`,
            height: `${fx(q * 2)}px`,
          },
          [1, -1]
            .map(
              (s) =>
                `<div class="shortwave-lid" style="--s:${-s}"><svg viewBox="-21 -21 42 42">${s > 0 ? half : put(half, 0, 0, -1, 1)}</svg></div>`
            )
            .join('') +
            `<svg viewBox="-21 -21 42 42">${disc(0, 0, 6.5, '#10130d') + disc(-1.5, -2, 2.6, '#4c5644', 2) + area('M-17-6Q-14-16-4-18Q-12-13-14-5Z', '#fff', 0.35)}</svg>`
        ) +
        sprite(
          'shortwave-sending',
          x + 3 * k,
          y - 43 * k,
          52 * k,
          52 * k,
          '-26 -26 52 52',
          pool('shortwave-ember', 0, 0, 26) +
            disc(0, 0, 11.5, '#ff5a30') +
            line(marks(0, 0, evenly(0, 315, 8), 4, 10), '#ffd08a', 1.2, 0.8) +
            disc(0, 0, 5.5, '#ffe9b8') +
            disc(-4, -4.5, 2.6, '#fff', 1.8)
        )
      );
    },
  },
  // a round screen with a wave going by
  scope: {
    still:
      disc(1.5, 3, 51, '#0c0d05', 51, 0.5) +
      disc(0, 0, 50, 'url(#shortwave-black)') +
      `<circle r="49" style="stroke:#6d6b60;stroke-width:1.2;stroke-opacity:.7"/>` +
      [45, 135, 225, 315]
        .map((a) => put('<use href="#shortwave-screw"/>', ...go(0, 0, a, 44.5), 0.8))
        .join('') +
      disc(0, 0, 40.5, '#070806') +
      disc(0, 0, 39, 'url(#shortwave-screenlit)') +
      line(
        [-26, -13, 0, 13, 26]
          .map((v) => {
            // a line down and a line across, as long as the round glass has room for
            const c = Math.sqrt(38 * 38 - v * v);
            return `M${v} ${fx(-c)}V${fx(c)}M${fx(-c)} ${v}H${fx(c)}`;
          })
          .join(''),
        '#7fe89a',
        0.7,
        0.28
      ),
    // the wave, on its way across the glass
    moves: (x, y, k) => {
      const q = 39 * k;
      // a wave that swells and shrinks: it's the same again after one width of the screen
      const wave = `M${evenly(0, 156, 209)
        .map(
          (v) =>
            `${tenth(v)} ${tenth(39 + Math.sin((v / 78) * Math.PI * 12) * (8 + 10 * Math.sin((v / 78) * Math.PI) ** 2))}`
        )
        .join('L')}`;
      return el(
        'shortwave-screen',
        { left: `${fx(x - q)}px`, top: `${fx(y - q)}px`, width: `${fx(q * 2)}px`, height: `${fx(q * 2)}px` },
        `<div class="shortwave-swell"><div class="shortwave-wave"><svg viewBox="0 0 156 78">${line(wave, '#6dff97', 5, 0.18) + line(wave, '#b4ffc6', 1.5)}</svg></div></div><svg viewBox="-39 -39 78 78">${area('M-33-10C-31-24-18-34-4-34C-16-29-26-20-28-6Z', '#fff', 0.22)}</svg>`
      );
    },
  },
  // the tuning knob, which turns as the needle goes along the dial
  tuning: {
    still:
      line(marks(0, 0, evenly(0, 354, 60), 47, 50.5), CREAM, 0.9, 0.7) +
      line(marks(0, 0, evenly(0, 330, 12), 47, 53), CREAM, 1.5, 0.9) +
      disc(3, 7, 42, '#0c0d05', 42, 0.55),
    // the knob, and its shine, which stays where it is while the knob turns
    moves: (x, y, k) => {
      // (its edge has scallops for the fingers, and there's a dimple to spin it by)
      const rim = `M${Array.from(
        { length: 24 },
        (_, i) =>
          go(0, 0, i * 15, 43)
            .map(tenth)
            .join(' ') +
          `Q${go(0, 0, i * 15 + 7.5, 38.5)
            .map(tenth)
            .join(' ')} `
      ).join('')}${go(0, 0, 0, 43).map(tenth).join(' ')}Z`;
      return (
        turning(
          'shortwave-knob',
          x,
          y,
          k,
          [-44, -44, 88, 88],
          [0, 0],
          area(rim, '#24231e') +
            disc(0, 0, 36, '#38372f') +
            `<circle r="36" style="stroke:#0f0f0b;stroke-width:1.5"/><circle r="30" style="stroke:#55534a;stroke-width:.8"/>` +
            disc(0, -20, 8, '#1a1a15') +
            disc(0, -18.8, 6.6, '#2c2b25') +
            line('M0-43V-37', '#f4eed6', 2.4)
        ) +
        sprite(
          'shortwave-still',
          x - 44 * k,
          y - 44 * k,
          88 * k,
          88 * k,
          '-44 -44 88 88',
          disc(0, 0, 13, 'url(#shortwave-chrome)') +
            disc(0, 0, 10.5, '#7c7a66') +
            area(`${arc(0, 0, 40, -62, -18)}L0 0Z${arc(0, 0, 40, 118, 162)}L0 0Z`, '#fff', 0.1)
        )
      );
    },
  },
  // where the sound comes out
  speaker: {
    still:
      disc(1.5, 3, 52, '#0c0d05', 52, 0.5) +
      disc(0, 0, 51, 'url(#shortwave-black)') +
      `<circle r="50" style="stroke:#6d6b60;stroke-width:1.2;stroke-opacity:.7"/>` +
      disc(0, 0, 44, '#1d1c14') +
      pool('shortwave-ember', 0, 0, 40, 0.18) +
      disc(0, 0, 44, 'url(#shortwave-holes)') +
      evenly(0, 315, 8)
        .map((a) => put('<use href="#shortwave-screw"/>', ...go(0, 0, a + 22.5, 47.5), 0.62))
        .join(''),
  },
  knobs: {
    still:
      knob(-26, -29, 13.5, -60, 'AF') +
      knob(26, -29, 13.5, 35, 'RF') +
      knob(-26, 23, 13.5, 100, 'BFO') +
      knob(26, 23, 13.5, -15, 'AVC'),
  },
  switches: {
    still:
      lamp(-32, -36, 6, '#e8452e', '#ffd2b8') +
      lamp(0, -36, 6, '#e9a02c', '#fff0b8') +
      lamp(32, -36, 6, '#4fbf5e', '#dcffd6') +
      toggle(-32, 0, true, 'AM') +
      toggle(0, 0, false, 'CW') +
      toggle(32, 0, true, 'SSB') +
      slab(-44, 37, 88, 9, '#1c1c14', 2) +
      line('M-40 41.5H-20M-14 41.5H6M12 41.5H32', '#6b6c49', 2.4),
  },
  jacks: {
    still:
      [-30, 0, 30].map((x) => jack(x, -30) + jack(x, 4)).join('') +
      lead([-30, -30], [0, 4], 46, '#c24a34') +
      lead([30, -30], [0, -30], 34, '#d9a441'),
  },
};

// Where there's land, from 168 W round to 192 E and from 76 N down to 52 S: a row at a time, each
// letter or number four places (16 says which of them, as in 0-9 and a-f). Made from Natural Earth's
// outlines, which anyone may use (naturalearthdata.com).
const LANDS =
  '0004303fe0000c1fc1800 003ff83fc000113ff8800 780ede3fc01e05fffff00 ffffffffffe0e08000003 ffffffffffc1800000001 7fffc31c007fffffffff8 7bff860000fffffffff40 20ffc780026fffffff080 007ff7c0067fffffff180 007fffc003ffffffff800 003fff2003ffffffff000 003fff0001fcdffffe800 003ffc00072ffffff8000 001ffc0006cbffffe9000 000ff80007c1fffff4000 0007b00007fffffff0000 000300000ffee7ffe0000 0003a4001ffff8f780000 0001e0001fff70e710000 000010001fffc04380000 000017800fffe00200000 000007e0047fc00020000 00000ff0007f800260000 00000ffe003f800111800 000007fe003f000040c00 000007fc003f800002000 000007fc003fe0001fc28 000001fc003e60003fc00 000001f0001e40003fe00 000001f0001e00003fe00 000003e0001c00003be00 000003c00000000000c00 000003800000000000008 000003000000000000010 000003000000000000000 000002000000000000000'.split(
    ' '
  );

const ACROSS = 84;

const DOWN = LANDS.length;

// Cities, in the map's places: across, down.
const CITIES = {
  lima: [21.2, 25.4],
  quito: [20.9, 22.6],
  caracas: [23.6, 20.1],
  boston: [22.6, 12],
  denver: [14.7, 12.8],
  honolulu: [2.4, 17.5],
  santiago: [22.7, 30.7],
  dakar: [35.1, 19.1],
  lagos: [40, 21.1],
  madrid: [38.3, 12.6],
  oslo: [41.7, 6.5],
  nairobi: [47.8, 22.9],
  delhi: [57.2, 15.7],
  osaka: [70.8, 14.1],
  manila: [67.4, 19.1],
  perth: [66.2, 30.3],
  darwin: [69.7, 25.5],
  hobart: [73.6, 33.3],
  rio: [29.1, 28],
  durban: [46.4, 29.8],
  omsk: [56.3, 8.2],
};

/**
 * The land between two places across the map (`from`, and up to `to`) as path data: a dot (a line
 * of no length) for each bit of it, `s` apart from (x, y).
 */
function lands(x, y, s, from = 0, to = ACROSS) {
  let d = '';
  LANDS.forEach((row, j) => {
    // one row of the map: a hex digit for every four bits of it, each land (1) or sea (0)
    for (let i = from; i < to; i++)
      if ((parseInt(row[i >> 2], 16) >> (3 - (i & 3))) & 1)
        d += `M${tenth(x + (i + 0.5) * s)} ${tenth(y + (j + 0.5) * s)}h.01`;
  });
  return d;
}

/**
 * Where the set's parts go in a window of this shape, in its own units (`u` px each). On a phone
 * held upright: the valves on top, the dial, two rows of instruments, and the map at the foot, where
 * a win can be seen best. On its side: the dial along the top, the map in the middle below it, and
 * the instruments on both sides.
 */
function setPlan(W, H) {
  const wide = W > H * 1.15;
  const u = wide ? H / 640 : Math.min(W / 400, H / 860);
  const [w, h] = [W / u, H / u];
  const shelf = wide ? 136 : h * 0.15; // the top of the set
  const top = shelf + 9;
  const plates = []; // [x, y, w, h]
  const places = []; // instruments: [name, x, y, size]
  const strips = []; // rows of small things: [x, y, w, h]
  let [dialAt, mapAt] = [null, null];
  /**
   * A panel of instruments (`names`, from INSTRUMENTS), `pw` x `ph` from (x, y): as many as fit, in
   * the order given.
   */
  const bank = (names, x, y, pw, ph) => {
    plates.push([x, y, pw, ph]);
    const across = Math.max(1, Math.round((pw - 8) / 132));
    const down = Math.max(1, Math.round((ph - 8) / 140));
    const [cw, ch] = [(pw - 8) / across, (ph - 8) / down];
    for (let j = 0; j < down; j++)
      for (let i = 0; i < across; i++)
        places.push([
          names[(j * across + i) % names.length],
          x + 4 + cw * (i + 0.5),
          y + 4 + ch * (j + 0.5),
          Math.min(cw, ch, 160) / 122,
        ]);
  };
  if (wide) {
    const [first, second] = [150, 640 - top - 150 - 10];
    const side = 158;
    bank(['strength', 'knobs', 'switches'], 5, top, side, first);
    bank(['signal', 'output', 'jacks'], w - 5 - side, top, side, first);
    dialAt = [side + 9, top, w - (side + 9) * 2, first];
    const y = top + first + 4;
    const s = Math.min((second - 34) / DOWN, (w - 250 - 34) / ACROSS);
    const mw = s * ACROSS + 34;
    const edge = (w - mw) / 2;
    mapAt = [edge, y, mw, s * DOWN + 34, s];
    const spare = second - (s * DOWN + 34);
    if (spare > 34) {
      plates.push([edge, y + s * DOWN + 38, mw, spare - 4]);
      strips.push([edge, y + s * DOWN + 38, mw, spare - 4]);
    } else mapAt[3] = second;
    bank(
      edge > 260 ? ['knobs', 'scope', 'tuning', 'switches', 'output', 'jacks'] : ['scope', 'tuning'],
      5,
      y,
      edge - 9,
      second
    );
    bank(
      edge > 260 ? ['speaker', 'knobs', 'jacks', 'current', 'switches', 'speaker'] : ['speaker', 'knobs'],
      w - edge + 4,
      y,
      edge - 9,
      second
    );
  } else {
    let y = top;
    // the map is as wide as the set, if that doesn't make it too tall; the dial has what the rest leaves
    const map = Math.min(((w - 40) / ACROSS) * DOWN + 28, h * 0.285);
    const rest = h - top - map - 21;
    const row = Math.min(w / 3, rest * 0.268);
    const rows = [Math.min(rest * 0.913 - row * 2, 250), row, rest * 0.087, row];
    dialAt = [5, y, w - 10, rows[0]];
    y += rows[0] + 4;
    bank(
      w > 470
        ? w > 720
          ? ['strength', 'switches', 'signal', 'knobs', 'jacks', 'output']
          : ['strength', 'signal', 'knobs', 'output']
        : ['strength', 'signal', 'output'],
      5,
      y,
      w - 10,
      rows[1]
    );
    y += rows[1] + 4;
    plates.push([5, y, w - 10, rows[2]]);
    strips.push([5, y, w - 10, rows[2]]);
    y += rows[2] + 4;
    bank(
      w > 470
        ? w > 720
          ? ['scope', 'knobs', 'tuning', 'speaker', 'switches', 'scope']
          : ['scope', 'tuning', 'knobs', 'speaker']
        : ['scope', 'tuning', 'speaker'],
      5,
      y,
      w - 10,
      rows[3]
    );
    y += rows[3] + 4;
    const tall = h - y - 5;
    const s = Math.min((w - 10 - 30) / ACROSS, (tall - 28) / DOWN);
    const mw = w - (s * ACROSS + 30) < 170 ? w - 10 : s * ACROSS + 30;
    mapAt = [(w - mw) / 2, y, mw, tall, s];
    if (mw < w - 10) {
      const edge = (w - mw) / 2 - 9;
      bank(['speaker', 'knobs', 'switches'], 5, y, edge, tall);
      bank(['jacks', 'speaker', 'knobs'], w - 5 - edge, y, edge, tall);
    }
  }
  return { W, H, u, w, h, wide, shelf, plates, places, strips, dialAt, mapAt };
}

/**
 * The wall behind the set and what stands on top of it, for setPlan(W, H)'s plan: cards, valves, and
 * the cat. Gives [what's still, what moves]: the valves' glows, and the cat.
 */
function setTop(r, { u, w, shelf, wide }) {
  const foot = shelf - 1;
  const cat = wide ? w * 0.705 : w - 84;
  // where the valves stand: [kind, x], left of the cat, and right of it if there's room
  const kinds = [
    'tall',
    'bottle',
    'small',
    'mercury',
    'tall',
    'small',
    'bottle',
    'bottle',
    'small',
    'tall',
    'mercury',
    'small',
  ];
  const spots = [];
  let x = wide ? 40 : 27;
  for (const kind of [...kinds, ...kinds]) {
    const half = kind === 'small' ? 16 : 25;
    if (x + half * 2 > (wide ? w / 2 - 128 : cat - 74)) break;
    spots.push([kind, x + half - 20]);
    x += half * 2 + (wide ? 6 : 1.5);
  }
  if (wide)
    for (let i = 0, x1 = w - 34; x1 > cat + 100; i++, x1 -= 54)
      spots.push([['bottle', 'tall', 'mercury', 'bottle'][i % 4], x1]);
  let still = `<rect width="${fx(w)}" height="${fx(shelf)}" style="fill:url(#shortwave-wall)"/>`;
  // boards on the wall
  still += line(
    Array.from({ length: Math.ceil(w / 62) }, (_, i) => `M${i * 62 + 30} 0V${fx(shelf)}`).join(''),
    '#121106',
    1.6,
    0.55
  );
  // the cards, each where the tall valves hide it least, near its place in the row; one that would be
  // mostly behind them isn't there
  const cards = Math.max(3, Math.round(w / 118));
  const half = wide ? 25 : 22.5; // (half a card's width)
  let pictures = '';
  let end = 0; // (where the last one ends)
  for (let i = 0; i < cards; i++) {
    const place = ((i + 0.5) * w) / cards + between(r, -12, 12);
    const [down, tilt] = [between(r, 24, 44), between(r, -8, 8)];
    /** How much of a card at `at` is behind the valves (px), and a little for how far it is from its place. */
    const cost = (at) =>
      spots.reduce(
        (sum, [kind, vx]) => sum + (kind === 'small' ? 0 : Math.max(0, half + 13 - Math.abs(at - vx))),
        0
      ) +
      Math.abs(at - place) * 0.06;
    let best = null;
    for (
      let at = Math.max(end + half + 5, half + 6, place - 62);
      at < Math.min(w - half - 6, place + 62);
      at += 3
    )
      if (best === null || cost(at) < cost(best)) best = at;
    if (best === null || cost(best) > half * 0.9) continue;
    end = best + half;
    pictures += pinned(i, best, down, tilt, wide ? 1 : 0.9);
  }
  still += `<g style="opacity:.8">${pictures}</g>`;
  // the light of the valves on it
  for (const [kind, vx] of spots)
    still += pool(VALVES[kind].light ?? 'shortwave-ember', vx, foot - 48, 74, 0.26);
  if (wide) still += put(EARPHONES, w * 0.5 + 6, foot, 1) + put(KEY, w * 0.5 - 78, foot, 1);
  // the lid it all stands on, with slots to let the heat out
  still +=
    slab(-4, shelf - 2, w + 8, 12, '#15160a') +
    `<rect x="-4" y="${fx(shelf - 3)}" width="${fx(w + 8)}" height="8" style="fill:url(#shortwave-drab)"/>` +
    slab(-4, shelf - 3, w + 8, 1.5, '#c4c49a', 0, 0.8);
  let moves = '';
  for (const [kind, vx] of spots) {
    const v = VALVES[kind];
    still +=
      disc(vx, foot, kind === 'small' ? 15 : 22, '#0c0b05', 3, 0.6) +
      `<use href="#shortwave-valve-${kind}" transform="translate(${fx(vx)} ${fx(foot)})"/>`;
    const [gx, gy, q] = v.glow;
    moves += sprite(
      'shortwave-ember',
      (vx + gx - q) * u,
      (foot + gy - q * 1.3) * u,
      q * 2 * u,
      q * 2.6 * u,
      `${-q} ${-q * 1.3} ${q * 2} ${q * 2.6}`,
      pool(v.light ?? 'shortwave-ember', 0, 0, q, 0.85, q * 1.3),
      timing(r, 3, 6)
    );
  }
  still += disc(cat, foot + 1, 62, '#0c0b05', 4, 0.5);
  const q = u * (wide ? 1.08 : 0.98);
  const [cx, cy] = [cat * u, (foot + 0.5) * u];
  moves += turning('shortwave-tail', cx - 50 * q, cy, q, [-22, -12, 34, 76], [2, -6], CAT_TAIL);
  moves += turning('shortwave-doze', cx, cy, q, [-70, -52, 124, 53], [0, 0], CAT);
  moves += el(
    'shortwave-cathead',
    {
      left: `${fx(cx + 20 * q)}px`,
      top: `${fx(cy - 42 * q)}px`,
      width: `${fx(50 * q)}px`,
      height: `${fx(46 * q)}px`,
    },
    [CAT_ASLEEP, CAT_AWAKE]
      .map(
        (art, i) =>
          `<div class="${i ? 'shortwave-awake' : 'shortwave-still'}"><svg viewBox="-25 -30 50 46">${art}</svg></div>`
      )
      .join('')
  );
  moves += sprite('shortwave-still', cx, cy - 12 * q, 70 * q, 18 * q, '0 -12 70 18', CAT_PAWS);
  if (wide)
    moves += turning(
      'shortwave-arm',
      (w * 0.5 - 78) * u,
      foot * u,
      u,
      [-46, -34, 92, 34],
      [14, -13],
      KEY_ARM
    );
  return [still, moves];
}

// The key that sends the code (its arm by itself: it goes down with every dot and dash), and a pair of earphones.
const KEY =
  slab(-46, -7, 92, 7, '#5b3b1d', 2) +
  slab(-46, -7, 92, 1.6, '#a9763c', 1) +
  slab(8, -17, 12, 10, 'url(#shortwave-chrome)', 1.5) +
  slab(-30, -11, 10, 4, 'url(#shortwave-chrome)', 1) +
  slab(34, -12, 8, 5, 'url(#shortwave-chrome)', 1) +
  line('M42-5C54-6 58-1 70-2', '#1a1a14', 2.4);

const KEY_ARM =
  slab(-30, -15.5, 74, 3.6, '#d9a441', 1.5) +
  slab(-30, -15.5, 74, 1.2, '#ffe09a', 0.6) +
  slab(-27, -20, 5, 5, '#b8862e') +
  disc(-24.5, -22, 11, '#1c1b16', 3.4) +
  disc(-24.5, -23.4, 10, '#3b3a32', 2.6) +
  disc(37, -17, 3.4, 'url(#shortwave-chrome)');

const EARPHONES =
  line('M-22-24C-24-62 24-62 22-24', '#1c1b16', 6) +
  line('M-22-24C-24-62 24-62 22-24', '#4b4031', 3) +
  line('M-17.5-44C-10-54 10-54 17.5-44', '#8a7350', 1.2) +
  [-1, 1]
    .map(
      // one of the two earphones
      (s) =>
        slab(s * 22 - 3, -34, 6, 14, 'url(#shortwave-chrome)', 1.5) +
        disc(s * 23, -14, 13, '#15140f') +
        disc(s * 24, -14, 11.5, 'url(#shortwave-black)') +
        disc(s * 24, -14, 7, '#8a8873') +
        disc(s * 24, -14, 5.4, '#2b2a24')
    )
    .join('') +
  line('M-24-2C-40 4-46-4-62-2', '#1a1a14', 2);

/** A row of small knobs, switches and lamps, w x h from (x, y). */
function controls(x, y, w, h) {
  const k = h / 46;
  const n = Math.floor((w - 30) / (42 * k));
  const kinds = ['lamp', 'knob', 'toggle', 'jack', 'lamp', 'knob', 'jack', 'toggle', 'knob', 'lamp'];
  let out = '';
  for (let i = 0; i < n; i++) {
    const cx = x + 12 * k + ((i + 0.5) * (w - 24 * k)) / n;
    const cy = y + h / 2;
    const kind = kinds[i % kinds.length];
    out += put(
      kind === 'lamp'
        ? lamp(0, 0, 6.5, ['#e8452e', '#4fbf5e', '#e9a02c'][i % 3], '#fff0d0')
        : kind === 'knob'
          ? knob(0, 0, 12.5, i * 67 - 90)
          : kind === 'jack'
            ? jack(0, 0)
            : toggle(0, 0, i % 4 === 2, ''),
      cx,
      cy,
      k
    );
  }
  return out;
}

/** Shortwave: keep the lamp (and the key) in the scene in `box` sending. Returns what stops it. */
function transmit(box) {
  // on and off, as [how long in dots, is it on?]
  const signs = [...MORSE].flatMap((c) =>
    c === ' '
      ? [[2, 0]]
      : [
          [c === '-' ? 3 : 1, 1],
          [1, 0],
        ]
  );
  signs.push([13, 0]); // a rest before it says it again
  const total = signs.reduce((sum, [n]) => sum + n, 0);
  /** Keyframes that hold `on` or `off` for each sign. */
  const frames = (on, off) => {
    let at = 0;
    const list = signs.map(([n, lit]) => {
      // the lamp is on or off from here on, for as long as this sign takes
      const frame = { ...(lit ? on : off), offset: at / total, easing: 'steps(1, end)' };
      at += n;
      return frame;
    });
    return [...list, { ...off, offset: 1 }];
  };
  const DOT = 200; // ms: never more than three flashes a second
  const sending = [...box.querySelectorAll('.shortwave-sending')].map((lit) =>
    lit.animate(frames({ opacity: 1 }, { opacity: 0 }), { duration: total * DOT, iterations: Infinity })
  );
  for (const arm of box.querySelectorAll('.shortwave-arm'))
    sending.push(
      arm.animate(frames({ transform: 'rotate(-4deg)' }, { transform: 'none' }), {
        duration: total * DOT,
        iterations: Infinity,
      })
    );
  // (what stops it)
  return () => sending.forEach((animation) => animation.cancel());
}

// How the signals go round the world: each list from city to city, all from the same one at first.
const ROUTES = [
  ['dakar', 'caracas', 'boston', 'denver', 'honolulu'],
  ['dakar', 'rio', 'santiago', 'lima', 'quito'],
  ['dakar', 'madrid', 'oslo', 'omsk', 'osaka'],
  ['dakar', 'lagos', 'nairobi', 'delhi', 'manila'],
  ['dakar', 'durban', 'perth', 'hobart', 'darwin'],
];

/**
 * A signal leaping from (x0, y0) to (x1, y1) px in `secs`, starting at `t`: a spark `q` px across
 * with a bright line behind it, both `colour`. It's made lying flat, going right, and then turned
 * to where it goes.
 */
function leap([x0, y0], [x1, y1], q, t, secs, colour) {
  const far = Math.hypot(x1 - x0, y1 - y0);
  const up = Math.max(q * 1.8, far * 0.3);
  const [pad, back] = [q * 0.6, x1 < x0]; // (going left, it's turned over, so that it still leaps up)
  const tall = up + pad * 2;
  const path = `M0 0Q${fx(far / 2)} ${fx(-up * 2)} ${fx(far)} 0`;
  return el(
    'shortwave-leap',
    {
      left: `${fx(x0)}px`,
      top: `${fx(y0 - up - pad)}px`,
      width: `${fx(far)}px`,
      height: `${fx(tall)}px`,
      'transform-origin': `0 ${fx(up + pad)}px`,
      transform: `rotate(${deg((Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI)})${back ? ' scaleY(-1)' : ''}`,
      '--t': `${fx(t)}s`,
      '--d': `${secs}s`,
    },
    el(
      'shortwave-undone',
      {},
      sprite(
        'shortwave-undoing',
        0,
        0,
        far,
        tall,
        `0 ${fx(-up - pad)} ${fx(far)} ${fx(tall)}`,
        line(path, colour, q * 0.42, 0.3) + line(path, mix(colour, '#ffffff', 0.35), q * 0.16)
      )
    ) +
      el(
        'shortwave-spark',
        { top: `${fx(up + pad)}px`, '--far': `${fx(far)}px` },
        `<i style="--up:${fx(-up)}px;--q:${fx(q)}px;--glow:${colour}"></i>`
      )
  );
}

/**
 * The map lighting up, and signals leaping from city to city right round the world, all from the same
 * one. `map`: where it is ({ x, y, s: px from one place to the next }). `t`: when it starts (s).
 */
function roundTheWorld(map, t) {
  /** Where a city is on the screen. */
  const at = (name) => [map.x + CITIES[name][0] * map.s, map.y + CITIES[name][1] * map.s];
  const home = CITIES[ROUTES[0][0]][0];
  let h = '';
  // the land, a strip at a time, from there outwards
  const step = 12;
  for (let i = 0; i < ACROSS; i += step)
    h += sprite(
      'shortwave-lit',
      map.x + i * map.s,
      map.y,
      step * map.s,
      DOWN * map.s,
      `0 0 ${step} ${DOWN}`,
      line(lands(-i, 0, 1, i, i + step), '#a6ffb6', 0.7),
      { '--t': `${fx(t + Math.abs(i + step / 2 - home) * 0.013)}s` }
    );
  // the signals, and a ring wherever one lands
  const [q, secs] = [Math.max(7, map.s * 2.1), 0.42];
  ROUTES.forEach((route, i) => {
    // a signal goes from city to city along this route, in a colour of its own
    const colour = ['#7dffa0', '#ffc65c', '#8fe6ff', '#ff9a6b', '#d6ff7a'][i];
    for (let j = 1; j < route.length; j++) {
      const off = t + 0.15 + (j - 1) * secs + i * 0.04;
      const [x, y] = at(route[j]);
      h +=
        leap(at(route[j - 1]), [x, y], q, off, secs, colour) +
        el('shortwave-ping', {
          left: `${fx(x - q * 2)}px`,
          top: `${fx(y - q * 2)}px`,
          width: `${fx(q * 4)}px`,
          height: `${fx(q * 4)}px`,
          '--glow': colour,
          '--t': `${fx(off + secs * 0.94)}s`,
        });
    }
  });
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
    // the next number (this way of making them is called mulberry32)
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** A list's things in another order, chosen by `r` (the list itself stays as it was). Sorting by random numbers would come out differently in each browser. */
function shuffled(r, list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
/** A number cut to 2 decimals, to keep the HTML short. */
function fx(n) {
  return Math.round(n * 100) / 100;
}
/**
 * A <div> of a scene, as HTML (shortwave.css places it absolutely). `cls`: its classes;
 * `vars`: what goes in its style attribute, CSS properties (left, width...) and the variables its
 * animation reads (--d, --delay...); `inner`: what's in it.
 */
function el(cls, vars, inner = '') {
  const style = Object.entries(vars)
    .map(([k, v]) => `${k}:${v}`)
    .join(';');
  return `<div class="${cls}" style="${style}">${inner}</div>`;
}
/**
 * Timing variables: a duration of `min` to `max` seconds, and a negative delay so elements start
 * out of step.
 */
function timing(rand, min, max) {
  const d = min + rand() * (max - min);
  return { '--d': `${fx(d)}s`, '--delay': `${fx(-rand() * d)}s` };
}
/**
 * Rings of light spreading out, as circles in one SVG whose radius grows (one
 * layer for all of them). Big scaled-up elements looked the same but made the
 * phone hold a screen-sized image per ring, which stuttered.
 * Each ring: [x, y (CSS lengths), start (s), colour, line width].
 */
function rings(list) {
  const circles = list
    .map(
      ([x, y, t, color, width]) =>
        `<circle cx="${x}" cy="${y}" style="stroke:${color};stroke-width:${width};--t:${fx(t)}s"/>`
    )
    .join('');
  return `<svg class="shortwave-full shortwave-rings">${circles}</svg>`;
}
/** A random number from a to b. */
const between = (r, a, b) => a + r() * (b - a);
/** An angle for CSS: 12.345 -> "12.35deg". */
const deg = (d) => `${fx(d)}deg`;
/** An SVG as big as the scene, drawn in its pixels. */
const screen = (inner, cls = 'shortwave-full') =>
  `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;
/** SVG drawn in its own units, put at (x, y) and scaled by s (sx, sy to stretch or flip). */
function put(inner, x, y, sx, sy = sx) {
  return `<g transform="translate(${fx(x)} ${fx(y)}) scale(${+sx.toFixed(4)} ${+sy.toFixed(4)})">${inner}</g>`;
}
/** A small picture as its own element: its top left at (x, y), w wide and h tall, the SVG in a `box` viewBox. */
function sprite(cls, x, y, w, h, box, inner, vars = {}) {
  return el(
    cls,
    { left: `${fx(x)}px`, top: `${fx(y)}px`, width: `${fx(w)}px`, height: `${fx(h)}px`, ...vars },
    `<svg viewBox="${box}" style="width:100%;height:100%">${inner}</svg>`
  );
}
/** Two colours ('#rrggbb') mixed: t = 0 is all a, 1 all b. */
function mix(a, b, t) {
  const A = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const B = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `#${A.map((v, i) =>
    // (red, green or blue: part of the way from a's to b's, as two hex digits)
    Math.round(v + (B[i] - v) * t)
      .toString(16)
      .padStart(2, '0')
  ).join('')}`;
}
/**
 * A colour gradient for <defs>, from (x1, y1) to (x2, y2) in parts of the
 * shape: straight down it, unless told otherwise. stops: [offset 0-1, colour,
 * opacity (1 if left out)] each.
 */
function lin(id, stops, [x1, y1, x2, y2] = [0, 0, 0, 1]) {
  return `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${gradientStops(stops)}</linearGradient>`;
}
/** A round colour gradient for <defs>: its middle at (cx, cy) and its reach r, in parts of the shape. */
function rad(id, stops, cx = 0.5, cy = 0.5, r = 0.5) {
  return `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${gradientStops(stops)}</radialGradient>`;
}
/** The stops of a gradient: [offset, colour, opacity] each. */
function gradientStops(stops) {
  return stops
    .map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}"${a < 1 ? ` stop-opacity="${a}"` : ''}/>`)
    .join('');
}
/** An SVG that shows nothing itself: it holds the gradients (and clip paths) a design's other pictures use. */
const defs = (inner) => `<svg style="position:absolute;width:0;height:0"><defs>${inner}</defs></svg>`;
/** A circle as path commands, so many can share one <path>. */
const ring = (x, y, q) =>
  `M${fx(x - q)} ${fx(y)}a${fx(q)} ${fx(q)} 0 1 1 ${fx(q * 2)} 0a${fx(q)} ${fx(q)} 0 1 1 ${fx(-q * 2)} 0`;
/** A point `d` away from (x, y) in direction `a` (degrees, 0 is up, clockwise). */
function go(x, y, a, d) {
  return [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];
}

/** A box with the paints, lights, valves and screws that the drawings in it use. */
const painted = (w, h, inside, cls) => box(w, h, defs(SET_PAINT + setPieces(seeded(103))) + inside, cls);

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="shortwave ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#4d4f31, #2e2f1a)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'tube', name: { en: 'Vacuum tube', es: 'Válvula' }, draw: (s) => vacuumTube(s) },
  { id: 'cat', name: { en: 'Sleeping cat', es: 'Gato dormido' }, draw: (s) => cat(s) },
  { id: 'dial', name: { en: 'Dial', es: 'Dial' }, fills: true, wide: true, draw: (w, h) => tuningDial(w, h) },
  {
    id: 'eye',
    name: { en: 'Magic eye and Morse lamp', es: 'Ojo mágico y luz de morse' },
    draw: (s) => instrument(s, 'signal'),
    win: sendMorse,
  },
  {
    id: 'mercury',
    name: { en: 'Mercury tube', es: 'Válvula de mercurio' },
    draw: (s) => vacuumTube(s, 'mercury'),
  },
  {
    id: 'map',
    name: { en: 'World map', es: 'Mapamundi' },
    fills: true,
    wide: true,
    draw: (w, h) => worldMap(w, h),
    win: goRound,
  },
  {
    id: 'meter',
    name: { en: 'Signal meter', es: 'Medidor de señal' },
    draw: (s) => instrument(s, 'strength'),
  },
  { id: 'scope', name: { en: 'Oscilloscope', es: 'Osciloscopio' }, draw: (s) => instrument(s, 'scope') },
  { id: 'key', name: { en: 'Telegraph key', es: 'Manipulador telegráfico' }, draw: (s) => morseKey(s) },
  { id: 'headphones', name: { en: 'Headphones', es: 'Auriculares' }, draw: (s) => headphones(s) },
  {
    id: 'tuning',
    name: { en: 'Tuning knob', es: 'Perilla de sintonía' },
    draw: (s) => instrument(s, 'tuning'),
  },
  { id: 'speaker', name: { en: 'Speaker', es: 'Altavoz' }, draw: (s) => instrument(s, 'speaker') },
  {
    id: 'words',
    name: { en: 'Engraved words', es: 'Letras grabadas' },
    fills: true,
    wide: true,
    draw: (w, h) => engraved(w, h),
  },
  { id: 'switches', name: { en: 'Switches', es: 'Interruptores' }, draw: (s) => instrument(s, 'switches') },
  { id: 'jacks', name: { en: 'Patch cords', es: 'Cables' }, draw: (s) => instrument(s, 'jacks') },
  { id: 'postcard', name: { en: 'Postcard', es: 'Postal' }, draw: (s) => postcard(s) },
  { id: 'lighthouse', name: { en: 'Lighthouse card', es: 'Postal del faro' }, draw: (s) => postcard(s, 3) },
];
