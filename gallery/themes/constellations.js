/*! Constellations, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// An old star chart come alive: the Milky Way, a dial with the moon's month
// round it, a ringed planet, and the constellations, drawn star by star until
// the lion, the bear and the rest of them light up in gold. It's all SVG, moved
// by CSS, and a short script that draws the constellations one after another.
//
// To use it in a project of your own, copy this file and constellations.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="constellations.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, begin, win, constellation } from './constellations.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     const stop = begin(scene); // starts what a script moves in it (and stop() stops it)
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = constellation(300, 'lion'); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, begin, win, constellation, dial, ringedPlanet,
// moon, comet, starryBand.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(79), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="constellations constellations-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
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
  return (!still() && runFigures(place)) || (() => {});
}

/**
 * Constellations: an old star chart come alive: the Milky Way across a
 * field of stars, rings and rulings in faded gold, a dial slowly turning,
 * the moon, a ringed planet, a comet now and then; and one after another the
 * figures are drawn in, star to star, until what they are lights up too;
 * then they fade.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const plan = chartPlan(W, H);
  const mid = [W * plan.dial[0], H * plan.dial[1]]; // the chart's pole
  let art = `<defs>${chartPaint()}</defs>${milkyWay(r, W, H, M, W < H ? -58 : -24)}`;
  // the chart's rulings: rings round the pole, lines out from it, a slanted
  // ring for the sun's path, a frame, and a scale in each corner
  {
    const reach = Math.hypot(W, H);
    let rule = '';
    for (let rad = M * 0.17; rad < reach * 0.75; rad += M * 0.17)
      rule += `<circle cx="${fx(mid[0])}" cy="${fx(mid[1])}" r="${fx(rad)}"/>`;
    let spokes = '';
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      spokes += `M${fx(mid[0] + Math.cos(a) * M * 0.17)} ${fx(mid[1] + Math.sin(a) * M * 0.17)}L${fx(mid[0] + Math.cos(a) * reach)} ${fx(mid[1] + Math.sin(a) * reach)}`;
    }
    const inset = M * 0.022;
    let corners = '';
    for (const [cx, cy, a0] of [
      [inset, inset, 0],
      [W - inset, inset, 90],
      [W - inset, H - inset, 180],
      [inset, H - inset, 270],
    ]) {
      let ticks = '';
      for (let d = 0; d <= 90; d += 5) {
        const a = ((a0 + d) * Math.PI) / 180;
        const r0 = M * 0.2;
        const r1 = M * (d % 15 ? 0.212 : 0.226);
        ticks += `M${fx(cx + Math.cos(a) * r0)} ${fx(cy + Math.sin(a) * r0)}L${fx(cx + Math.cos(a) * r1)} ${fx(cy + Math.sin(a) * r1)}`;
      }
      // a quarter circle of the radius `rad` round this corner
      const arc = (rad) => {
        const s = (a0 * Math.PI) / 180;
        const e = ((a0 + 90) * Math.PI) / 180;
        return `M${fx(cx + Math.cos(s) * rad)} ${fx(cy + Math.sin(s) * rad)}A${fx(rad)} ${fx(rad)} 0 0 1 ${fx(cx + Math.cos(e) * rad)} ${fx(cy + Math.sin(e) * rad)}`;
      };
      corners += `<path d="${arc(M * 0.2)}${arc(M * 0.23)}${ticks}"/>`;
    }
    art +=
      `<g style="fill:none;stroke:${CHART_GOLD};stroke-opacity:.085;stroke-width:${fx(Math.max(0.8, M * 0.002))}">${rule}<path d="${spokes}"/></g>` +
      `<ellipse cx="${fx(mid[0])}" cy="${fx(mid[1])}" rx="${fx(M * 0.56)}" ry="${fx(M * 0.4)}" transform="rotate(-23 ${fx(mid[0])} ${fx(mid[1])})" style="fill:none;stroke:${CHART_GOLD};stroke-opacity:.2;stroke-width:${fx(Math.max(0.8, M * 0.0022))};stroke-dasharray:${fx(M * 0.012)} ${fx(M * 0.012)}"/>` +
      `<g style="fill:none;stroke:${CHART_GOLD};stroke-opacity:.26;stroke-width:${fx(Math.max(0.8, M * 0.0022))}">${corners}<rect x="${fx(inset)}" y="${fx(inset)}" width="${fx(W - inset * 2)}" height="${fx(H - inset * 2)}" rx="${fx(M * 0.012)}"/><rect x="${fx(inset * 1.5)}" y="${fx(inset * 1.5)}" width="${fx(W - inset * 3)}" height="${fx(H - inset * 3)}" rx="${fx(M * 0.008)}" style="stroke-opacity:.13"/></g>`;
  }
  // the field of stars: mostly white, some warm, some blue
  art += starDust(
    r,
    Math.round(150 + (W / M) * 70),
    () => [r() * W, r() * H],
    [0.9, 3],
    [0.35, 0.95],
    ['#ffffff', '#ffffff', '#dfe7ff', '#ffe9c4', '#ffd2b0', '#cfe0ff']
  );
  // The figures, each in a place of its own on the chart: always there
  // faintly, as if printed on it, and the pieces that light up in its turn.
  const chosen = shuffled(r, Object.values(FIGURES)).slice(0, plan.spots.length);
  const turn = shuffled(r, chosen.keys()); // (which is drawn when)
  const fine = Math.max(0.8, M * 0.0024);
  layout.figures = [];
  let printed = '';
  let live = '';
  chosen.forEach((fig, n) => {
    const [bw, bh] = [fig.box[2] - fig.box[0], fig.box[3] - fig.box[1]];
    const k = Math.min(M * 0.62, (W * plan.room[0] * 100) / bw, (H * plan.room[1] * 100) / bh);
    const [x, y] = [W * plan.spots[n][0], H * plan.spots[n][1]];
    const { at, stars } = charted(fig, x, y, k, between(r, -7, 7));
    const lines = starLines(fig, stars);
    printed +=
      engraving(fig, at, k, fine * 0.8, `stroke:${CHART_GOLD};stroke-opacity:.24`) +
      `<path d="${lines}" style="fill:none;stroke:#aebcff;stroke-opacity:.24;stroke-width:${fx(fine)}"/>` +
      stars.map((star) => chartStar(star, M)).join('');
    // Its own pieces (its lines, its stars' glows, and its engraving in brighter
    // gold) go in a box that just holds it: the box is what fades when its time is up.
    const half = Math.max(bw, bh) * (k / 200) + M * 0.04;
    const [left, top] = [x - half, y - half];
    const lit = new Map(); // star -> the beat at which the pen first reaches it
    let pieces = el(
      'constellations-engraved',
      { '--beat': fig.lines.length },
      `<svg viewBox="${fx(left)} ${fx(top)} ${fx(half * 2)} ${fx(half * 2)}">${engraving(fig, at, k, fine * 1.1, 'stroke:#ffe3a3;stroke-opacity:.85')}</svg>`
    );
    fig.lines.forEach(([i, j], li) => {
      const [[x0, y0], [x1, y1]] = [stars[i], stars[j]];
      if (!lit.has(i)) lit.set(i, li); // where the line starts: as it starts
      if (!lit.has(j)) lit.set(j, li + 1); // where it ends: as it gets there
      pieces += el('constellations-line', {
        left: `${fx(x0 - left)}px`,
        top: `${fx(y0 - top)}px`,
        width: `${fx(Math.hypot(x1 - x0, y1 - y0))}px`,
        '--a': deg((Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI),
      });
    });
    stars.forEach(([sx, sy, bright], i) => {
      const g = M * (0.016 + bright * 0.006);
      pieces += el('constellations-lit', {
        left: `${fx(sx - g - left)}px`,
        top: `${fx(sy - g - top)}px`,
        width: `${fx(g * 2)}px`,
        height: `${fx(g * 2)}px`,
        '--beat': lit.get(i) ?? 0,
      });
    });
    live += el(
      'constellations-figure',
      {
        left: `${fx(left)}px`,
        top: `${fx(top)}px`,
        width: `${fx(half * 2)}px`,
        height: `${fx(half * 2)}px`,
        '--turn': Math.round((turn[n] / chosen.length) * STAR_BEATS), // (when in the round its turn begins)
      },
      pieces
    );
    layout.figures.push({
      left,
      top,
      size: half * 2,
      at,
      k,
      name: Object.keys(FIGURES).find((key) => FIGURES[key] === fig),
      stars,
    });
  });
  let h =
    el('constellations-glow', {
      background: `radial-gradient(circle at ${fx(plan.dial[0] * 100)}% ${fx(plan.dial[1] * 100)}%, #1b2557, #0d1438 55%, #060818)`,
    }) + screen(art + printed);
  // the dial at the pole: two rings turning opposite ways
  const s = M * plan.dial[2];
  h += turning(outerDial(), ...mid, s, 360) + turning(innerDial(), ...mid, s, 260, ' constellations-rev');
  h += live;
  // a ringed planet to one side of it and the moon to the other
  const [p, m] = [M * plan.planet[2], M * plan.moon[2]];
  h +=
    sprite(
      'constellations-float',
      W * plan.planet[0] - p / 2,
      H * plan.planet[1] - p * 0.3,
      p,
      p * 0.6,
      '-50 -30 100 60',
      RINGED_PLANET,
      { '--dx': '-1.5cqmin', '--dy': '-1.5cqmin', '--d': '38s', '--delay': '-9s' }
    ) +
    sprite(
      'constellations-float',
      W * plan.moon[0] - m / 2,
      H * plan.moon[1] - m / 2,
      m,
      m,
      '-26 -22 44 44',
      MOON_FACE,
      {
        '--dx': '1cqmin',
        '--dy': '1.6cqmin',
        '--d': '31s',
        '--delay': '-4s',
      }
    );
  // stars that twinkle
  for (let i = 0; i < 12; i++) {
    const size = M * between(r, 0.016, 0.032);
    h += sprite(
      'constellations-twinkle',
      W * between(r, 0.03, 0.95),
      H * between(r, 0.03, 0.95),
      size,
      size,
      '-10 -10 20 20',
      `<path d="${RAYED}" style="fill:#fff"/>`,
      timing(r, 2.4, 5.5)
    );
  }
  // a comet, crossing now and then
  h += sprite('constellations-comet', W * 0.95, H * 0.06, M * 0.36, M * 0.045, '0 0 160 20', COMET, {
    '--d': '38s',
    '--delay': '-20s',
  });
  // (the figures are drawn by script once the page has them: runFigures)
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The constellations
 * blaze up one after another, in starlight and in gold, while meteors rain
 * across the chart.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.constellations-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 3);
  const layer = document.createElement('div');
  layer.className = 'constellations-win';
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
 * Win: the figures blaze, one after another, in starlight and gold, while
 * meteors rain across the chart (and the figures are drawn faster).
 */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  const fine = Math.max(1, M * 0.003);
  let h = '';
  shuffled(r, layout.figures || []).forEach(({ left, top, size, at, k, name, stars }, i) => {
    const fig = FIGURES[name];
    const t = 0.1 + i * 0.24;
    const place = [left, top, size, size, `${fx(left)} ${fx(top)} ${fx(size)} ${fx(size)}`];
    const lines = starLines(fig, stars);
    const lights = stars
      .map(
        ([x, y, bright]) =>
          `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(M * (0.02 + bright * 0.008))}" style="fill:url(#constellations-starlight)"/><path transform="translate(${fx(x)} ${fx(y)}) scale(${fx(M * (0.0012 + bright * 0.0007))})" d="${RAYED}" style="fill:#fff"/>`
      )
      .join('');
    // (two pieces for each: first its stars and lines, then what it is)
    h +=
      sprite(
        'constellations-blazing',
        ...place,
        `<path d="${lines}" style="fill:none;stroke:#8fa8ff;stroke-opacity:.35;stroke-width:${fx(fine * 4)};stroke-linecap:round"/><path d="${lines}" style="fill:none;stroke:#fff;stroke-width:${fx(fine * 1.3)};stroke-linecap:round"/>${lights}`,
        { '--t': `${fx(t)}s` }
      ) +
      sprite(
        'constellations-blazing constellations-blazing-gold',
        ...place,
        engraving(fig, at, k, fine * 4.5, 'stroke:#ffc861;stroke-opacity:.22') +
          engraving(fig, at, k, fine * 1.1, 'stroke:#ffedbd'),
        { '--t': `${fx(t + 0.3)}s` }
      );
  });
  h += defs(starGlow());
  for (let i = 0; i < 12; i++) {
    h += el('constellations-meteor', {
      left: `${fx(between(r, -10, 75))}%`,
      top: `${fx(between(r, -6, 60))}%`,
      '--d': `${fx(between(r, 0.6, 1.1))}s`,
      '--t': `${fx(0.2 + r() * 2.8)}s`,
    });
  }
  return h;
}

// ---------------- one thing at a time ----------------

/**
 * A constellation and what people saw in it, lighting up and fading, `size` px
 * across: 'hunter' (Orion), 'bear' (the Great Bear), 'crown' (Cassiopeia),
 * 'swan' (Cygnus), 'lion' (Leo), 'scorpion' (Scorpius), 'lyre' (Lyra), 'kite'
 * (the Southern Cross), 'twins' (Gemini) or 'horse' (Pegasus).
 */
export function constellation(size, name = 'lion') {
  const fig = FIGURES[name];
  const k = (size * 92) / Math.max(fig.box[2] - fig.box[0], fig.box[3] - fig.box[1]);
  const { at, stars } = charted(fig, size / 2, size / 2, k, 0);
  const lines = starLines(fig, stars);
  const fine = Math.max(1, size * 0.0065);
  const glows = stars
    .map(
      ([x, y, bright]) =>
        `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(size * (0.03 + bright * 0.012))}" style="fill:url(#constellations-starlight)"/>`
    )
    .join('');
  return box(
    size,
    size,
    screen(
      engraving(fig, at, k, fine * 0.8, `stroke:${CHART_GOLD};stroke-opacity:.34`) +
        `<path d="${lines}" style="fill:none;stroke:#aebcff;stroke-opacity:.3;stroke-width:${fx(fine)}"/>` +
        stars.map((star) => chartStar(star, size * 2.1)).join('')
    ) +
      el(
        'constellations-wax',
        {},
        screen(
          `<defs>${starGlow()}</defs>${engraving(fig, at, k, fine * 3.6, 'stroke:#ffc861;stroke-opacity:.16')}${engraving(fig, at, k, fine * 1.1, 'stroke:#ffe3a3')}<path d="${lines}" style="fill:none;stroke:#dfe7ff;stroke-width:${fx(fine * 1.4)};stroke-linecap:round"/>${glows}`
        )
      )
  );
}

/** The dial: the moon's month and a compass star, turning inside the hours, `size` px across. */
export const dial = (size) =>
  box(
    size,
    size,
    turning(outerDial(), size / 2, size / 2, size, 60) +
      turning(innerDial(), size / 2, size / 2, size, 44, ' constellations-rev')
  );

/** A planet with rings among a few stars, drifting, `size` px across. */
export function ringedPlanet(size) {
  const r = seeded(4);
  const w = size * 0.94;
  return box(
    size,
    size,
    screen(
      `<defs>${chartPaint()}</defs>${starDust(r, 40, () => [r() * size, r() * size], [size * 0.006, size * 0.016], [0.3, 0.9])}`
    ) +
      sprite(
        'constellations-float',
        size * 0.03,
        size * 0.5 - w * 0.3,
        w,
        w * 0.6,
        '-50 -30 100 60',
        RINGED_PLANET,
        { '--dx': `${fx(size * 0.02)}px`, '--dy': `${fx(-size * 0.04)}px`, '--d': '9s' }
      )
  );
}

/** The moon as a crescent, asleep, `size` px across. */
export const moon = (size) =>
  box(
    size,
    size,
    defs(chartPaint()) +
      sprite(
        'constellations-asleep',
        size * 0.06,
        size * 0.06,
        size * 0.88,
        size * 0.88,
        '-26 -22 44 44',
        MOON_FACE
      )
  );

/** A comet, its tails streaming, `size` px across. */
export function comet(size) {
  const r = seeded(6);
  const w = size * 0.98;
  let passing = '';
  for (let i = 0; i < 9; i++) {
    const s = size * between(r, 0.03, 0.07);
    passing += sprite(
      'constellations-pass',
      size,
      size * between(r, 0.05, 0.92),
      s,
      s,
      '-10 -10 20 20',
      `<path d="${RAYED}" style="fill:#fff"/>`,
      { '--far': `${fx(-size * 1.15)}px`, '--up': `${fx(size * 0.3)}px`, ...timing(r, 5, 9) }
    );
  }
  return box(
    size,
    size,
    passing +
      sprite(
        'constellations-stream',
        size * 0.01,
        size * 0.5 - w * 0.0625,
        w,
        w * 0.125,
        '0 0 160 20',
        COMET
      ),
    'constellations-cut'
  );
}

/** The Milky Way, filling a box of `w` x `h` px. */
export function starryBand(w, h, seed = 3) {
  const r = seeded(seed);
  const m = Math.min(w, h);
  let twinkles = '';
  for (let i = 0; i < 12; i++) {
    const s = m * between(r, 0.03, 0.08);
    twinkles += sprite(
      'constellations-twinkle',
      w * between(r, 0.02, 0.95),
      h * between(r, 0.02, 0.92),
      s,
      s,
      '-10 -10 20 20',
      `<path d="${RAYED}" style="fill:#fff"/>`,
      timing(r, 2.4, 5.5)
    );
  }
  return box(
    w,
    h,
    el('constellations-full', {
      background: 'radial-gradient(circle at 50% 45%, #1b2557, #0d1438 60%, #080b22)',
    }) +
      screen(
        `<defs>${chartPaint()}</defs>${milkyWay(r, w, h, m * 1.3, h > w ? -58 : -24)}${starDust(r, Math.round(60 + (w * h) / 2600), () => [r() * w, r() * h], [1, 3], [0.35, 0.95], ['#ffffff', '#ffffff', '#dfe7ff', '#ffe9c4', '#ffd2b0', '#cfe0ff'])}`
      ) +
      twinkles,
    'constellations-cut'
  );
}

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

// The figures. Each: `h`, its stars' height for a width of 1; its stars as
// [x, y, brightness 1-3] (y down); the lines between them as pairs of star
// numbers, in the order they're drawn; and `art`, what people saw in it, as
// the old charts engraved it: lines in hundredths of that width, inside `box`
// ([left, top, right, bottom], in the same).
const FIGURES = {
  // Orion
  hunter: {
    h: 1.25,
    box: [-8, -32, 112, 122],
    art: 'M40.500 5A7.500 8.500 0 1 1 55.500 5A7.500 8.500 0 1 1 40.500 5M40.700 2.500Q48 5.500 55.300 2.500M42 10Q48 18 54 10M45 13L44 17C36 18 29 18 24 21M51.500 13L53 16.500C60 17.500 66 19 71 22M29 28C33 38 35 48 36.500 57M67 30C65 38 62 46 61 51M36.500 57.500L61 50.500L62 57L37.500 64ZM37.500 64C35 72 32 79 30 85C42 90 60 87 73 78C69 71 65 64 62 57M43 64L41 87M50 62L52 88M56 60L64 83M34 87C32 94 28 99 28 106C27 114 26 118 24 122H35C35 116 35 110 36 105C38 98 41 94 43 88M60 86C64 92 71 95 74 101C77 108 78 112 79 117L90 114C87 107 84 102 81 96C77 89 73 84 70 80M24 21C18 15 13 8 9 0M31 18C25 11 20 4 16-3M10 2C3-6-2-15-6-25C-5-32 5-33 8-27C10-16 13-9 17-3M71 22C78 23 86 26 93 31M68 31C76 32 83 34 91 37M93 31Q97 34 91 37M97 3C114 16 113 48 95 64M97 3L92.500 34L95 64M50 60L46 80M45.500 65L53 67',
    stars: [
      [0.26, 0.2, 3],
      [0.7, 0.22, 2],
      [0.48, 0.06, 1],
      [0.4, 0.6, 2],
      [0.49, 0.57, 2],
      [0.58, 0.54, 2],
      [0.3, 1.05, 2],
      [0.78, 1, 3],
    ],
    lines: [
      [2, 0],
      [2, 1],
      [0, 1],
      [0, 3],
      [1, 5],
      [3, 4],
      [4, 5],
      [3, 6],
      [5, 7],
      [6, 7],
    ],
  },
  // the Plough, in the Great Bear's back and tail
  bear: {
    h: 0.56,
    box: [0, -6, 169, 92],
    art: 'M55 25C58 12 74 7 92 9C108 10 119 4 129 3C130-5 140-6 142 0C149 2 154 8 157 13C163 15 168 18 167 23C166 28 160 30 154 29C150 32 146 34 144 37C140 44 138 50 138 58C138 70 140 78 145 86H130C126 78 122 70 119 62C106 67 94 67 84 64C84 74 84 80 88 88H72C68 78 64 70 58 62C50 50 50 36 55 25C46 19 38 14 30 8C22 4 12 8 2 17C1 23 4 27 8 25C18 20 28 20 38 24C45 27 49 30 51.500 35M119 62C119 72 117 80 115 88H102C105 80 106 73 106 65.500M58 62C54 72 49 80 45 88H32C39 78 45 68 52.500 54M145 12a1.400 1.400 0 1 1 2.800 0a1.400 1.400 0 1 1-2.800 0M161 15Q163 18 167 19M154 29Q157 25 161 25M133 3Q136-2 139 2M122 14C118 24 119 34 124 42M67 22C60 32 61 42 67 50M76 14L72 19M88 14L84 19M100 14L96 19M112 12L108 17M76 86v3M80 86.500v3M134 84v3M138 84v3M106 86v3M110 86v3M36 86v3M40 86v3',
    stars: [
      [0.02, 0.2, 2],
      [0.22, 0.1, 2],
      [0.38, 0.17, 2],
      [0.55, 0.25, 1],
      [0.6, 0.5, 2],
      [0.9, 0.52, 2],
      [0.96, 0.22, 3],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 3],
    ],
  },
  // Cassiopeia, whose W makes a crown
  crown: {
    h: 0.62,
    box: [-4, -4, 104, 96],
    art: 'M2 12L12 86Q50 100 89 86L98 8M2 12L25 52L48 20L72 58L98 8M10 71Q50 85 91 71M-2.5 7a4.5 4.5 0 1 1 9.0 0a4.5 4.5 0 1 1 -9.0 0M43.5 14.5a4.5 4.5 0 1 1 9.0 0a4.5 4.5 0 1 1 -9.0 0M93.5 2.5a4.5 4.5 0 1 1 9.0 0a4.5 4.5 0 1 1 -9.0 0M50 80.500L56 85.500L50 91L44 85.500ZM28 78L33 82.500L28 88L23 82.500ZM73 78L78 82.500L73 88L68 82.500ZM11 40L25 63L48 32L72 69L89 41M12.500 64Q25 71 38 73M62 73Q76 72 89.500 64',
    stars: [
      [0.02, 0.12, 2],
      [0.25, 0.52, 2],
      [0.48, 0.2, 3],
      [0.72, 0.58, 2],
      [0.98, 0.08, 2],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
    ],
  },
  // Cygnus
  swan: {
    h: 1.1,
    box: [-16, -8, 112, 120],
    art: 'M61 12C68 22 66 38 57 50C52 58 49 66 47 76C45 87 42 93 38 99C38 106 33 110 28 109L18 118C20 112 21 107 24 103C28 97 34 94 37 86C41 74 42 64 41 54C40 40 47 22 61 12M61 12L53 1L60 5L65-6L69 5L78 1L66 20M28 109Q28 105 24 103M31 101.500a1.200 1.200 0 1 1 2.400 0a1.200 1.200 0 1 1-2.400 0M43 50C32 50 20 46 8 36C0 30-8 28-14 26C-8 21-2 21 3 23C2 17 8 14 14 17C14 12 20 10 25 13C27 9 33 9 36 13C40 11 45 13 49 20M2 29C14 31 30 32 44 40M56 53C66 55 78 62 88 72C94 78 102 82 110 82C105 77 103 73 103 69C109 67 109 61 103 58C104 52 100 49 95 50C95 44 89 41 84 43C82 37 76 35 71 38C70 33 67 30 65 30M103 77C94 66 80 54 63 46',
    stars: [
      [0.62, 0.04, 3],
      [0.52, 0.36, 2],
      [0.42, 0.7, 1],
      [0.3, 1.06, 2],
      [0.14, 0.3, 2],
      [0.33, 0.33, 1],
      [0.72, 0.44, 1],
      [0.92, 0.56, 2],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [4, 5],
      [5, 1],
      [1, 6],
      [6, 7],
    ],
  },
  // Leo
  lion: {
    h: 0.78,
    box: [-18, -8, 118, 94],
    art: 'M94 0L87-7L82-1L73-5L71 4L61 2L62 12L52 13L57 22L49 27L57 33L53 41L63 42L63 51L72 46L77 54L82 45L90 48L90 39M94 0C98-5 104-2 102 3C106 8 108 11 114 15C117 19 115 24 109 24C108 29 104 31 99 31C96 35 93 38 90 39M94 0C92 4 93 8 97 9M100 13a1.300 1.300 0 1 1 2.600 0a1.300 1.300 0 1 1-2.600 0M114 15C112 18 110 18 109 16M109 24Q104 25 101 21M52 28C44 29 37 28 30 30C21 33 17 39 17 47C17 57 20 63 18 72C17 80 13 85 10 92H24C26 86 31 78 35 72C37 68 38 65 37 62C46 66 56 68 64 66C66 74 68 82 65 92H79C80 84 81 78 83 70C87 63 90 55 90 47M18 42C10 37 4 42 4 50C4 57-2 60-6 56C-10 60-17 57-15 51C-13 47-8 48-6 51C-3 50-2 47-1 44C2 37 8 33 14 34M35 72C40 78 38 86 38 92H49C48 84 48 74 47 65.500M85 66C92 66 98 70 104 75L112 76C116 79 113 85 107 84L97 83C92 78 88 75 83 74M36 38C31 44 31 52 36 58',
    stars: [
      [0.8, 0.72, 3],
      [0.76, 0.5, 1],
      [0.66, 0.36, 2],
      [0.7, 0.2, 1],
      [0.84, 0.08, 1],
      [0.95, 0.17, 2],
      [0.3, 0.34, 2],
      [0.05, 0.5, 2],
      [0.3, 0.58, 1],
    ],
    lines: [
      [5, 4],
      [4, 3],
      [3, 2],
      [2, 1],
      [1, 0],
      [2, 6],
      [6, 7],
      [7, 8],
      [8, 0],
      [8, 6],
    ],
  },
  // Scorpius
  scorpion: {
    h: 1,
    box: [2, -22, 116, 100],
    art: 'M80 13C87 19 85 30 77 37C69 44 63 52 55 60C49 65 40 61 40 53C41 45 48 38 54 31C62 21 70 11 80 13ZM74 13C80 20 82 26 81 32M65 18.500C71 24 75 31 74.500 39.500M57 27.500C63 32 67 39 66 48M49 36.500C55 40 59 47 58.500 57M37 66A6.500 6.500 0 1 1 50 66A6.500 6.500 0 1 1 37 66M36 77A6 6 0 1 1 48 77A6 6 0 1 1 36 77M32 87A6 6 0 1 1 44 87A6 6 0 1 1 32 87M22 93A5.500 5.500 0 1 1 33 93A5.500 5.500 0 1 1 22 93M11 91A5.500 5.500 0 1 1 22 91A5.500 5.500 0 1 1 11 91M4 82A5 5 0 1 1 14 82A5 5 0 1 1 4 82M4 72A4.500 4.500 0 1 1 13 72A4.500 4.500 0 1 1 4 72M6 68C5 58 14 53 25 59C19 59 16 63 14 68M81 13C82 4 88-1 95-4M86 22C87 14 91 6 98 1M95-4C91-12 97-21 107-21C102-17 101-13 104-10C108-13 112-13 115-10C111-1 103 3 98 1M85 29C92 30 97 36 99 43M79 36C86 38 92 42 95 48M99 43C108 41 115 48 115 57C111 52 107 52 105 54C107 58 107 62 104 65C96 62 93 54 95 48M68 17C62 10 56 7 49 9L45 14M59 25C52 19 45 18 38 21L35 27M50 36C44 32 36 33 30 38L29 45M79 37C85 45 87 53 84 61L79 65M70 45C77 53 78 61 74 69L68 72M61 55C67 62 67 71 62 78L56 80',
    stars: [
      [0.84, 0.06, 2],
      [0.87, 0.18, 2],
      [0.85, 0.32, 1],
      [0.7, 0.24, 1],
      [0.62, 0.3, 3],
      [0.55, 0.4, 1],
      [0.46, 0.56, 2],
      [0.42, 0.7, 1],
      [0.4, 0.83, 1],
      [0.3, 0.92, 2],
      [0.16, 0.9, 1],
      [0.07, 0.78, 2],
      [0.1, 0.66, 1],
      [0.19, 0.6, 2],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [1, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 8],
      [8, 9],
      [9, 10],
      [10, 11],
      [11, 12],
      [12, 13],
    ],
  },
  // Lyra
  lyre: {
    h: 1,
    box: [12, 2, 108, 110],
    art: 'M40 84C40 100 52 109 62 107C74 107 82 99 79 87C70 95 50 93 40 84ZM40 84C30 70 34 52 30 38C28 26 18 20 13 9C22 5 32 14 36 26M36 32C39 46 38 62 47 77M79 87C90 75 84 57 88 45C90 33 100 28 107 20C98 14 88 20 83 34M82 40C79 52 82 66 74 81M26 25L95 37.500L94 42.500L25 30ZM44 33.500L48 89M50 34.500L54 91.500M56 35.500L60 93M62 36.500L66 93M68 38L72 91.500M20 12h.1M100 21h.1M52 100Q60 103 68 100',
    stars: [
      [0.3, 0.08, 3],
      [0.56, 0.14, 1],
      [0.44, 0.34, 1],
      [0.68, 0.4, 1],
      [0.72, 0.9, 2],
      [0.46, 0.84, 2],
    ],
    lines: [
      [0, 1],
      [0, 2],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 2],
    ],
  },
  // the Southern Cross, as the sticks of a kite
  kite: {
    h: 1.2,
    box: [4, 0, 92, 166],
    art: 'M52 4L88 40L46 114L8 46ZM51.500 12L80 41L46.500 100L17 47ZM30 25L48.500 60L70 22M27 80L48.500 60L68 76M46 114C38 124 54 130 46 140C40 148 52 154 46 164M46 127L34 121V133L46 127L58 121V133ZM46.500 148L36 142V154L46.500 148L57 142V154Z',
    stars: [
      [0.52, 0.04, 2],
      [0.46, 1.14, 3],
      [0.08, 0.46, 3],
      [0.88, 0.4, 2],
      [0.64, 0.68, 1],
    ],
    lines: [
      [0, 1],
      [2, 3],
    ],
  },
  // Gemini
  twins: {
    h: 1,
    box: [-8, -10, 94, 102],
    art: 'M6 25C-2 31-6 39-4 46C-3 52 3 57 9 60M9 36C5 40 4 43 6 47C8 51 12 54 14 57M9 60Q14 62 14 57M57 11C65 12 72 18 74 27C76 37 72 46 66 51M56 22C61 23 65 27 66 32C67 38 64 43 61 46M66 51Q61 52 61 46M31 18C35 19 38 21 40 25M28 25C26 30 27 34 30 37M8.1 7.7A6.2 7.1 -15.9 1 1 19.9 4.3A6.2 7.1 -15.9 1 1 8.1 7.7M8.5 8.6C5.9 5.3 6.2 -0.7 10.7 -2C15.1 -4.2 19.7 -1.6 20.1 5.2C16.9 2.2 14 2.5 12.3 3.5C9.6 4.3 9.2 6.4 8.5 8.6M13.1 13.4L13.7 17C8.9 19.3 6.4 21 5.6 25.2M18.6 11.8L20.1 15.1C25.3 14.6 28.3 14.8 31.2 17.9M12.2 34.2C14.1 37.6 15.1 41.2 15.3 45.1L16 61.7Q30.3 63.1 41.6 54.4L33.5 39.9C31.6 36.5 30.6 32.9 30.4 29M14.6 41.4Q24.2 41.6 32.1 36.4M15.3 45.1Q25.3 45.7 33.5 39.9M20.6 46.6L23 61.7M26.2 45.5L30.7 61M30.7 43.7L36.7 57.8M21.6 62.1L26.5 77.5L28.7 88.7C25.3 90.7 24 93 24.5 94.9L36.4 91.5L32.5 77.8L29 62M37.1 57.7L41.1 73.4L45.1 84.1C49 83.9 51.4 85.2 51.9 87.1L40 90.4L36.1 76.7L30.8 61.5M13.2 17.1Q18.2 20.6 20.5 15M30.1 4.7A6.5 7.5 -24.8 1 1 41.9 -0.7A6.5 7.5 -24.8 1 1 30.1 4.7M30.7 5.6C27.5 2.6 26.8 -3.7 31.3 -5.8C35.4 -8.8 40.7 -6.8 42.2 0.2C38.4 -2.4 35.4 -1.6 33.8 -0.3C31.1 1 31 3.2 30.7 5.6M36.3 9.8L37.4 13.5C32.9 16.7 30.6 18.8 30.4 23.3M41.7 7.3L43.8 10.5C49.2 9.1 52.3 8.8 55.8 11.6M38.7 31.6C41.3 34.8 42.9 38.5 43.7 42.5L47.2 59.6Q62.2 58.7 72.6 47.9L61.9 34.1C59.3 30.9 57.6 27.3 56.8 23.2M42.4 38.7Q52.4 37.4 59.8 30.7M43.7 42.5Q54.2 41.5 61.9 34.1M49.5 43.1L54.4 58.5M55.2 41.1L62.3 56.5M59.5 38.5L68 52.2M53 59.1L60.6 74.3L64.7 85.7C61.5 88.2 60.6 90.9 61.4 92.7L73.2 87.3L66.9 73.6L60.7 57.8M68.5 52L75.1 67.6L81.1 78.1C85.1 77.3 87.8 78.3 88.6 80.1L76.8 85.6L70.5 72L62.5 57M37 13.7Q42.7 16.5 44.2 10.3',
    stars: [
      [0.14, 0.08, 2],
      [0.36, 0.04, 3],
      [0.22, 0.34, 1],
      [0.3, 0.62, 1],
      [0.38, 0.92, 2],
      [0.5, 0.3, 1],
      [0.62, 0.56, 1],
      [0.74, 0.86, 2],
      [0.04, 0.42, 1],
      [0.62, 0.18, 1],
    ],
    lines: [
      [0, 2],
      [2, 3],
      [3, 4],
      [1, 5],
      [5, 6],
      [6, 7],
      [2, 5],
      [2, 8],
      [5, 9],
    ],
  },
  // Pegasus, the right way up
  horse: {
    h: 0.82,
    box: [-12, -36, 132, 104],
    art: 'M-7 25C-3 16 4 8 12 1L13-8L20-2C32 2 42 12 50 20C62 24 74 21 86 26C98 30 104 42 102 56C106 66 112 78 113 90L115 102H105L104 92C104 82 98 76 94 68C92 76 88 84 88 92L85 102H75L78 92C74 82 80 74 78 66C68 72 54 72 40 66C30 68 20 72 10 79C5 82 0 76 4 71C14 63 24 58 30 54C24 48 16 46 7 46.500C1 46 1 38 7 37C18 38 26 40 31 44C25 37 23 32 20 28C14 28 8 31 1 33C-5 35-10 30-7 25ZM20-2C27-3 29 2 28 5C34 3 37 7 36 11C42 9 46 14 45 18M10 13a1.300 1.300 0 1 1 2.600 0a1.300 1.300 0 1 1-2.600 0M-6 27.500Q-4 27-3.500 25M9 37.500L11 46M8 80L4 71M77 96H87M104 96H114M101 40C112 36 120 45 118 60C117 70 121 76 127 79C113 83 106 71 108 59C108 53 106 50 102.500 49M43 34C46 14 56-8 84-24C104-34 120-35 131-31C122-25 120-20 122-14C114-15 110-10 110-4C102-6 98 0 98 6C90 4 86 8 84 14C76 12 68 20 62 30C58 37 48 41 43 34ZM52 30C60 10 84-10 122-14M54 32C64 16 82 0 110-4M57 33C68 20 80 10 98 6M59 33C68 24 76 18 84 14',
    stars: [
      [0.38, 0.12, 2],
      [0.4, 0.56, 2],
      [0.8, 0.6, 3],
      [0.78, 0.12, 2],
      [0.2, 0.06, 1],
      [0.02, 0.24, 2],
      [0.22, 0.66, 1],
      [0.06, 0.76, 1],
      [0.24, 0.44, 1],
      [0.08, 0.42, 1],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [0, 4],
      [4, 5],
      [1, 6],
      [6, 7],
      [1, 8],
      [8, 9],
    ],
  },
};

/** A star with four rays, for the brightest ones. */
const RAYED = 'M0-10Q.9-.9 10 0Q.9.9 0 10Q-.9.9-10 0Q-.9-.9 0-10Z';

// The figures are drawn on a beat: STAR_LINE seconds a line, STAR_BEATS beats
// a round (after which each figure's turn comes again). A figure is drawn
// line by line, stays for STAR_HOLD beats from its start, and fades over
// STAR_FADE beats.
const STAR_BEATS = 40;

const STAR_LINE = 1.1;

const STAR_HOLD = 17;

const STAR_FADE = 4;

/**
 * Constellations: run the figures (once the background is on the page). Each
 * figure in its turn is drawn line by line, its stars lighting as the pen
 * reaches them, holds, and fades.
 *
 * This used to be an endless CSS animation on every line and every star (some
 * 140 of them), each one "running" for the whole round even while it showed
 * nothing or stood still. Every moving piece costs the browser a little on
 * each frame it draws, so swiping letters over this theme was the slowest of
 * all. Now one timer keeps the beat. On each beat, the pieces whose moment it
 * is are switched on (the class "on": drawn, and staying so) with a short
 * animation of being drawn, and a figure whose time is up fades as one box
 * and is switched off again. A handful of pieces move at any time, and all
 * that starts on a beat starts in the same frame.
 *
 * What it needs to know is on the pieces: a figure's --turn is the beat of the
 * round at which its turn starts, and a star's (or the engraving's) --beat the
 * beat of that turn at which it lights.
 */
function runFigures(box) {
  const figures = [...box.querySelectorAll('.constellations-figure')];
  if (!figures.length || !figures[0].animate) return;
  const BEAT = STAR_LINE * 1000;
  const begun = performance.now();
  /** A number noted in a piece's style. */
  const note = (el, name) => Number(el.style.getPropertyValue(name));
  const turns = figures.map((fig) => note(fig, '--turn'));
  // each figure's pieces: [element, the beat of its turn at which it's drawn, its drawing as keyframes]
  const pieces = figures.map((fig) => [
    ...[...fig.querySelectorAll('.constellations-line')].map((line, i) => {
      const turned = `rotate(${line.style.getPropertyValue('--a')})`;
      return [line, i, [{ transform: `${turned} scaleX(0)` }, { transform: `${turned} scaleX(1)` }]];
    }),
    ...[...fig.querySelectorAll('.constellations-lit')].map((star) => [
      star,
      note(star, '--beat'),
      [
        { transform: 'scale(0.3)', opacity: 0 },
        { transform: 'scale(1.35)', opacity: 1, offset: 0.34 },
        { transform: 'scale(1)', opacity: 1 },
      ],
    ]),
    // (what the figure is comes up last, when all its lines are there)
    ...[...fig.querySelectorAll('.constellations-engraved')].map((art) => [
      art,
      note(art, '--beat'),
      [{ opacity: 0 }, { opacity: 1 }],
    ]),
  ]);
  const fades = figures.map(() => null); // a figure's fade, while it's fading
  /** Put a figure away: its pieces hidden again, its box back to full strength, until its next turn. */
  const putAway = (n) => {
    for (const [el] of pieces[n]) el.classList.remove('on');
    fades[n]?.cancel();
    fades[n] = null;
  };
  /** Start a figure's fade, `into` ms into it (0: from the start). */
  const fade = (n, into = 0) => {
    fades[n]?.cancel();
    fades[n] = figures[n].animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: STAR_FADE * BEAT,
      delay: -into,
      fill: 'forwards',
    });
  };
  /** Which beat of its turn figure n is on at beat `beat` of the round (0 to STAR_BEATS - 1). */
  const turnBeat = (n, beat) => (((beat - turns[n]) % STAR_BEATS) + STAR_BEATS) % STAR_BEATS;
  let last = -1; // the last beat done
  /** Everything as it should be at this moment, without the drawing-in (at the start, and after time away). */
  const sync = () => {
    const at = (performance.now() - begun) / BEAT;
    last = Math.floor(at);
    figures.forEach((_, n) => {
      const b = turnBeat(n, last);
      putAway(n);
      if (b >= STAR_HOLD + STAR_FADE) return; // waiting for its turn
      for (const [el, when] of pieces[n]) if (when <= b) el.classList.add('on');
      if (b >= STAR_HOLD) fade(n, (b - STAR_HOLD + (at - last)) * BEAT);
    });
  };
  /** One beat on: what's due is drawn in, a figure whose time is up starts to fade, a faded one is put away. */
  const tick = () => {
    if (document.hidden) return; // (nothing is drawn while the game is out of sight: sync() on the way back)
    const beat = Math.round((performance.now() - begun) / BEAT);
    if (beat === last) return;
    if (beat !== last + 1) return sync(); // beats were missed (the timer was held up): catch up
    last = beat;
    figures.forEach((_, n) => {
      const b = turnBeat(n, beat);
      if (b === STAR_HOLD) fade(n);
      else if (b === STAR_HOLD + STAR_FADE) putAway(n);
      else if (b < STAR_HOLD)
        for (const [el, when, drawing] of pieces[n]) {
          if (when !== b) continue;
          el.classList.add('on');
          el.animate(drawing, { duration: BEAT, easing: 'linear' });
        }
    });
  };
  sync();
  const timer = setInterval(tick, BEAT);
  // back from another app or tab: pick the round up where it has got to
  const back = () => {
    if (!document.hidden) sync();
  };
  document.addEventListener('visibilitychange', back);
  // (how to stop it all, for when another background takes its place)
  return () => {
    clearInterval(timer);
    document.removeEventListener('visibilitychange', back);
    figures.forEach((_, n) => putAway(n));
  };
}

/** How a figure is put on the chart: its middle at (x, y), `k` px for a width of 1, turned `tilt` degrees. Returns { at: that as an SVG transform (for its `art`), stars: where they are in px }. */
function charted(fig, x, y, k, tilt) {
  const [mx, my] = [(fig.box[0] + fig.box[2]) / 200, (fig.box[1] + fig.box[3]) / 200];
  const [cos, sin] = [Math.cos((tilt * Math.PI) / 180), Math.sin((tilt * Math.PI) / 180)];
  return {
    at: `translate(${fx(x)} ${fx(y)}) rotate(${fx(tilt)}) scale(${Math.round(k * 100) / 10000}) translate(${fx(-mx * 100)} ${fx(-my * 100)})`,
    stars: fig.stars.map(([sx, sy, bright]) => {
      const [dx, dy] = [(sx - mx) * k, (sy - my) * k];
      return [x + dx * cos - dy * sin, y + dx * sin + dy * cos, bright];
    }),
  };
}

/** The lines between a figure's stars, as path data. */
const starLines = (fig, stars) =>
  fig.lines
    .map(([i, j]) => `M${fx(stars[i][0])} ${fx(stars[i][1])}L${fx(stars[j][0])} ${fx(stars[j][1])}`)
    .join('');

/**
 * What a figure is, as an engraving: its lines `width` px thick, `at` its place on the chart and
 * `k` its size there (both: see charted), style: the rest of its look, as CSS.
 */
const engraving = (fig, at, k, width, style) =>
  `<path transform="${at}" d="${fig.art}" style="fill:none;stroke-width:${fx((width * 100) / k)};stroke-linejoin:round;stroke-linecap:round;${style}"/>`;

/** A star of the chart, drawn by how bright it is: a dot in a ring, a small cross of light, or a great one. */
function chartStar([x, y, bright], M) {
  const s = M * (0.0035 + bright * 0.0022);
  return (
    (bright > 1
      ? `<path transform="translate(${fx(x)} ${fx(y)}) scale(${fx(s / (bright > 2 ? 3 : 4.2))})" d="${RAYED}" style="fill:#fff"/>`
      : `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(s * 2)}" style="fill:none;stroke:${CHART_GOLD};stroke-opacity:.6;stroke-width:${fx(Math.max(0.6, M * 0.0016))}"/>`) +
    (bright > 2
      ? `<path transform="translate(${fx(x)} ${fx(y)}) rotate(45) scale(${fx(s / 5.5)})" d="${RAYED}" style="fill:#ffe9b8"/>`
      : '') +
    `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(s * (bright > 1 ? 0.85 : 0.95))}" style="fill:#fff"/>`
  );
}

const CHART_GOLD = '#dcc48f';

/** The gradient of the light round a star that blazes. */
const starGlow = () =>
  rad('constellations-starlight', [
    [0, '#ffffff', 0.95],
    [0.3, '#cdd8ff', 0.55],
    [1, '#96afff', 0],
  ]);

/** The gradients of the chart's own lights: the Milky Way's haze (cool and warm), the moon, and the ringed planet. */
const chartPaint = () =>
  rad('constellations-milk', [
    [0, '#a9b6ff', 0.2],
    [0.6, '#a9b6ff', 0.07],
    [1, '#a9b6ff', 0],
  ]) +
  rad('constellations-rose', [
    [0, '#dba6e8', 0.17],
    [0.6, '#c79af0', 0.05],
    [1, '#c79af0', 0],
  ]) +
  rad(
    'constellations-ringed',
    [
      [0, '#fff0cb'],
      [0.45, '#e6c78e'],
      [0.8, '#a97c4a'],
      [1, '#6d4a34'],
    ],
    0.34,
    0.28,
    0.8
  ) +
  lin(
    'constellations-moonface',
    [
      [0, '#fff3cf'],
      [0.55, '#ead296'],
      [1, '#b08d53'],
    ],
    [1, 0, 0, 1]
  );

/** The Milky Way: haze and faint stars in a band across a chart w x h px, turned `tilt` degrees; `M` is the chart's shorter side. */
function milkyWay(r, w, h, M, tilt) {
  const long = Math.hypot(w, h) * 0.62;
  /** How far off the band's middle: mostly near it. */
  const off = () => (r() + r() + r() - 1.5) * M * 0.2;
  let haze = `<ellipse rx="${fx(long)}" ry="${fx(M * 0.24)}" style="fill:url(#constellations-milk)"/>`;
  for (let i = 0; i < 13; i++) {
    const rx = M * between(r, 0.16, 0.36);
    haze += `<ellipse cx="${fx(((i + r()) / 6.5 - 1) * long)}" cy="${fx(off() * 0.7)}" rx="${fx(rx)}" ry="${fx(rx * between(r, 0.3, 0.55))}" style="fill:url(#${i % 3 ? 'constellations-milk' : 'constellations-rose'})"/>`;
  }
  return (
    `<g transform="translate(${fx(w / 2)} ${fx(h / 2)}) rotate(${tilt})">${haze}` +
    starDust(
      r,
      Math.round(520 + (long / M) * 260),
      () => [between(r, -1, 1) * long, off()],
      [0.7, 1.9],
      [0.3, 0.85]
    ) +
    '</g>'
  );
}

/** The lit part of the moon at `t` of its month (0 new, .5 full), `R` across to each side, about (0, 0). */
function moonPhase(t, R) {
  const waxing = t < 0.5; // (then its right side is lit)
  const inner = fx(Math.abs(Math.cos(t * Math.PI * 2)) * R);
  const crescent = t < 0.25 || t > 0.75;
  return `M0 ${-R}A${R} ${R} 0 0 ${waxing ? 1 : 0} 0 ${R}A${inner} ${R} 0 0 ${waxing === crescent ? 0 : 1} 0 ${-R}Z`;
}

/** One ring of the dial, about (0, 0): two circles, `n` marks round it (every `every`-th one longer) and what's set round the outside, `set` of them, each drawn by `gem(i)`. */
function dialRing(rad, n, every, set, gem) {
  let ticks = '';
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    const r1 = i % every ? rad - 2.2 : rad - 5;
    ticks += `M${fx(Math.cos(t) * rad)} ${fx(Math.sin(t) * rad)}L${fx(Math.cos(t) * r1)} ${fx(Math.sin(t) * r1)}`;
  }
  let gems = '';
  for (let i = 0; i < set; i++)
    gems += `<g transform="rotate(${fx((i / set) * 360)}) translate(0 ${fx(-rad - 3.6)})">${gem(i)}</g>`;
  return `<circle r="${rad}"/><circle r="${rad - 6}" style="stroke-opacity:.5"/><path d="${ticks}"/>${gems}`;
}

/** The dial's outer ring, with a gem at each hour. */
const outerDial = () =>
  dialRing(44, 72, 6, 12, (i) =>
    i % 3
      ? `<path d="M0-1.600 1.100 0 0 1.600-1.100 0Z" style="fill:${CHART_GOLD};stroke:none"/>`
      : `<path d="M0-2.800 1.700 0 0 2.800-1.700 0Z" style="fill:#ffe9b8;stroke:none"/>`
  );

/** Its inner ring, with the moon's month round it and a compass star in the middle, each point lit on one side. */
const innerDial = () => {
  let star = '';
  for (let i = 0; i < 8; i++) {
    const [long, half] = i % 2 ? [11, 2] : [19, 3.2];
    star += `<g transform="rotate(${i * 45})"><path d="M0 0 ${-half} ${-half}L0 ${-long}Z" style="fill:#f6e2b0;fill-opacity:.85"/><path d="M0 0 ${half} ${-half}L0 ${-long}Z" style="fill:#8f7440;fill-opacity:.85"/></g>`;
  }
  // (the short points under the long ones)
  const [under, over] = [1, 0].map((odd) =>
    star
      .split('<g transform')
      .slice(1)
      .filter((_, i) => i % 2 === odd)
      .map((point) => `<g transform${point}`)
      .join('')
  );
  return `${dialRing(28, 48, 4, 8, (i) => `<circle r="2.500" style="fill:#141c45;stroke-opacity:.5"/><path d="${moonPhase(i / 8 || 0.001, 2.5)}" style="fill:#fff3cf;stroke:none"/>`)}<g style="stroke:none">${under}${over}<circle r="1.800" style="fill:#1a2150"/><circle r="1" style="fill:#ffe9b8"/></g>`;
};

/** A turning layer of the dial, `s` px across about (x, y), holding the drawing `inner`: once round every `secs` seconds, backwards with the class ' constellations-rev'. */
const turning = (inner, x, y, s, secs, cls = '') =>
  el(
    '',
    { left: `${fx(x - s / 2)}px`, top: `${fx(y - s / 2)}px`, width: `${fx(s)}px`, height: `${fx(s)}px` },
    `<div class="constellations-spin${cls}" style="--sd:${secs}s"><svg viewBox="-50 -50 100 100"><g style="fill:none;stroke:${CHART_GOLD};stroke-opacity:.6;stroke-width:.4">${inner}</g></svg></div>`
  );

/** A planet with rings, 100 x 60 about (0, 0), and two of its moons. Needs chartPaint. */
const RINGED_PLANET =
  '<g transform="rotate(-16)">' +
  '<ellipse rx="45" ry="11.500" style="fill:none;stroke:#cdb27f;stroke-opacity:.6;stroke-width:4.500"/><ellipse rx="38" ry="9.500" style="fill:none;stroke:#efdcae;stroke-opacity:.55;stroke-width:2"/>' +
  '<circle r="19" style="fill:url(#constellations-ringed)"/>' +
  '<path d="M-18.700-3.500Q0 2.500 18.700-3.500L18.100-5.800Q0 0-18.100-5.800ZM-17-8.600Q0-3.600 17-8.600L16-10.300Q0-5.700-16-10.300ZM-15.600 11Q0 16.600 15.600 11L16.900 8.700Q0 14-16.900 8.700Z" style="fill:#8f6238;fill-opacity:.4"/>' +
  '<path d="M-19 1.500Q0 12.500 19 1.500L18.600 4.500Q0 15.500-18.600 4.500Z" style="fill:#3b2a2a;fill-opacity:.4"/>' +
  '<path d="M-45 0A45 11.500 0 0 0 45 0" style="fill:none;stroke:#f3dfb2;stroke-width:4.500"/><path d="M-38 0A38 9.500 0 0 0 38 0" style="fill:none;stroke:#c9a871;stroke-width:2"/><path d="M-41.500 0A41.500 10.400 0 0 0 41.500 0" style="fill:none;stroke:#5a4636;stroke-opacity:.6;stroke-width:.6"/>' +
  '</g><circle cx="33" cy="-22" r="2" style="fill:#efe3c8"/><circle cx="-38" cy="20" r="1.400" style="fill:#c9b896"/>';

/** The moon as a crescent with a face, looking right, 44 x 44 about (0, 0). Needs chartPaint. */
const MOON_FACE =
  '<path d="M9-20A21 21 0 1 0 9 20C4 18 .5 15.500 .5 12C.5 10 3 9.500 3 8.200C3 7.200 1.500 7 1.500 6.300C1.500 5.500 3.600 5.400 3.600 4.400C3.600 3.400 1.600 3 2 2C2.800 1 6.500 1 6.700-.6C6.700-2 3-4.500 2-7.500C1-11 3.500-16 9-20Z" style="fill:url(#constellations-moonface)"/>' +
  '<path d="M-14-13Q-19-6-18 2M-9.500-14Q-15.500-7-14.500 3M-12 12Q-8 16-3 17.500M-15 8Q-12 13.500-7 17" style="fill:none;stroke:#8f6f3a;stroke-opacity:.55;stroke-width:.8;stroke-linecap:round"/>' +
  '<path d="M-5.500-4Q-2.500-1.600 .5-3.400M-6-7Q-3-9.500 .5-7.600M1.500 6.300Q-.5 6.800-2 5.800" style="fill:none;stroke:#5c4524;stroke-width:1;stroke-linecap:round"/><path d="M-6 3.500a2.400 1.700 0 1 0 .1 0Z" style="fill:#e79a78;fill-opacity:.35"/>';

/**
 * Where everything goes on a chart W x H: each figure's place [middle x, y]
 * and the room it has [w, h], the dial's middle and its size across, and the
 * middles and sizes of the ringed planet and the moon. In parts of the
 * screen, and sizes in parts of its shorter side.
 */
function chartPlan(W, H) {
  const a = W / H;
  // two columns of four on a phone, with a gap across the middle for the dial
  if (a < 0.66)
    return {
      room: [0.455, 0.172],
      spots: [
        [0.27, 0.12],
        [0.74, 0.15],
        [0.26, 0.295],
        [0.75, 0.33],
        [0.25, 0.655],
        [0.75, 0.69],
        [0.26, 0.83],
        [0.735, 0.868],
      ],
      dial: [0.5, 0.49, 0.4],
      planet: [0.87, 0.51, 0.2],
      moon: [0.125, 0.475, 0.16],
    };
  // round the edge of a squarer one
  if (a < 1.45)
    return {
      room: [0.29, 0.285],
      spots: [
        [0.185, 0.185],
        [0.5, 0.165],
        [0.815, 0.2],
        [0.175, 0.5],
        [0.825, 0.52],
        [0.185, 0.815],
        [0.5, 0.84],
        [0.815, 0.835],
      ],
      dial: [0.5, 0.5, 0.36],
      planet: [0.675, 0.677, 0.125],
      moon: [0.322, 0.678, 0.095],
    };
  // on a wide one four at each side, and the dial between them
  const beside = 0.225 + (0.275 - 0.23 / a) / 2; // (the middle of the gap between the outer ones and the dial)
  return {
    room: [Math.min(0.2, 0.36 / a), 0.385],
    spots: [
      [0.125, 0.265],
      [0.335, 0.23],
      [0.665, 0.23],
      [0.875, 0.265],
      [0.125, 0.735],
      [0.335, 0.775],
      [0.665, 0.775],
      [0.875, 0.735],
    ],
    dial: [0.5, 0.5, 0.45],
    // (on a phone on its side the game's name is where the moon would be)
    planet: a < 1.9 ? [1 - beside, 0.51, 0.17] : [0.5, 0.89, 0.16],
    moon: [a < 1.9 ? beside : 1 - beside, 0.5, 0.13],
  };
}

/** A comet, flying left, 160 x 20: a bright head and two tails. */
const COMET =
  `<defs>${lin(
    'constellations-tail',
    [
      [0, '#fff'],
      [0.12, '#cfe0ff', 0.8],
      [1, '#cfe0ff', 0],
    ],
    [0, 0, 1, 0]
  )}</defs>` +
  '<path d="M4 12C16 5 96 5 160 9C96 13 16 18 4 12Z" style="fill:url(#constellations-tail)"/><path d="M6 9C24 1 80-1 140-4C84 6 30 11 8 13Z" style="fill:url(#constellations-tail);fill-opacity:.6"/><circle cx="9" cy="11.500" r="8" style="fill:#cfe0ff;fill-opacity:.25"/><circle cx="8" cy="11.500" r="4.200" style="fill:#fff"/>';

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
const fx = (n) => Math.round(n * 100) / 100;
/**
 * A <div> of a scene, as HTML (constellations.css places it absolutely). `cls`: its classes;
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
/** A random number from a to b. */
const between = (r, a, b) => a + r() * (b - a);
/** An angle for CSS: 12.345 -> "12.35deg". */
const deg = (d) => `${fx(d)}deg`;
/** One of a list, at random. */
const pick = (r, list) => list[Math.floor(r() * list.length)];
/** An SVG as big as the scene, drawn in its pixels. */
const screen = (inner, cls = 'constellations-full') =>
  `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;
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
/** A round colour gradient for <defs>: its middle at (cx, cy) and its reach r, in parts of the shape. */
const rad = (id, stops, cx = 0.5, cy = 0.5, r = 0.5) =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${gradientStops(stops)}</radialGradient>`;
/** The stops of a gradient: [offset, colour, opacity] each. */
function gradientStops(stops) {
  return stops
    .map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}"${a < 1 ? ` stop-opacity="${a}"` : ''}/>`)
    .join('');
}
/** An SVG that shows nothing itself: it holds the gradients (and clip paths) a design's other pictures use. */
const defs = (inner) => `<svg style="position:absolute;width:0;height:0"><defs>${inner}</defs></svg>`;
const STARLIGHT = ['#ffffff', '#dfe8ff', '#b9ceff', '#ffe9c4'];
/**
 * Many stars as a few paths, one for each colour and brightness. spot() says
 * where one goes ([x, y]); size (across) and light are [from, to], and most
 * stars are near the small, faint end.
 */
function starDust(r, n, spot, size, light, colours = STARLIGHT) {
  const lots = new Map(); // 'colour|how big and bright (0 to 4)' -> path
  for (let i = 0; i < n; i++) {
    const [x, y] = spot();
    const key = `${pick(r, colours)}|${Math.round(r() ** 2.4 * 4)}`;
    lots.set(key, `${lots.get(key) ?? ''}M${fx(x)} ${fx(y)}h.01`); // (a dot: its round ends)
  }
  let h = '';
  for (const [key, d] of lots) {
    const [colour, step] = key.split('|');
    /** As much of a [from, to] as this lot has. */
    const of = ([from, to]) => fx(from + ((to - from) * step) / 4);
    h += `<path d="${d}" style="stroke:${colour};stroke-opacity:${of(light)};stroke-width:${of(size)}"/>`;
  }
  return `<g style="fill:none;stroke-linecap:round">${h}</g>`;
}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="constellations ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'radial-gradient(circle, #1f2a62, #0a0f2a)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'lion', name: { en: 'Leo', es: 'Leo' }, draw: (s) => constellation(s, 'lion') },
  {
    id: 'milky-way',
    name: { en: 'Milky Way', es: 'Vía Láctea' },
    fills: true,
    wide: true,
    draw: (w, h) => starryBand(w, h),
  },
  { id: 'dial', name: { en: 'Star dial', es: 'Reloj de estrellas' }, draw: (s) => dial(s) },
  { id: 'bear', name: { en: 'Great Bear', es: 'Osa Mayor' }, draw: (s) => constellation(s, 'bear') },
  { id: 'swan', name: { en: 'Cygnus', es: 'Cisne' }, draw: (s) => constellation(s, 'swan') },
  { id: 'moon', name: { en: 'Sleeping moon', es: 'Luna dormida' }, draw: (s) => moon(s) },
  { id: 'hunter', name: { en: 'Orion', es: 'Orión' }, draw: (s) => constellation(s, 'hunter') },
  { id: 'horse', name: { en: 'Pegasus', es: 'Pegaso' }, draw: (s) => constellation(s, 'horse') },
  { id: 'planet', name: { en: 'Ringed planet', es: 'Planeta con anillos' }, draw: (s) => ringedPlanet(s) },
  { id: 'scorpion', name: { en: 'Scorpius', es: 'Escorpio' }, draw: (s) => constellation(s, 'scorpion') },
  { id: 'lyre', name: { en: 'Lyra', es: 'Lira' }, draw: (s) => constellation(s, 'lyre') },
  { id: 'comet', name: { en: 'Comet', es: 'Cometa' }, draw: (s) => comet(s) },
  { id: 'crown', name: { en: 'Cassiopeia', es: 'Casiopea' }, draw: (s) => constellation(s, 'crown') },
  { id: 'twins', name: { en: 'Gemini', es: 'Géminis' }, draw: (s) => constellation(s, 'twins') },
  { id: 'kite', name: { en: 'Southern Cross', es: 'Cruz del Sur' }, draw: (s) => constellation(s, 'kite') },
];
