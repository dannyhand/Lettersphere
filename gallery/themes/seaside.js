/*! Seaside, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A beach from above: a sunshade over a towel, a sandcastle, a bucket and
// spade, a ball, a crab scuttling, baby turtles on their way to the water,
// shells and footprints in the sand, gulls gliding over, and waves with lacy
// edges taking turns to wash in. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and seaside.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="seaside.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, starfish } from './seaside.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = starfish(160); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, scallop, whelk, sandDollar, starfish,
// sunshade, towel, sandcastle, bucketAndSpade, beachBall, crab, babyTurtles,
// seaTurtle, messageInABottle, rubberRing, flipFlops, seaweed, pebbles, gull,
// waves, sand, bareFootprints, gullFootprints, sunlitSea.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(47), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="seaside seaside-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Seaside: a beach from above: a sunshade over a towel, a sandcastle, a ball, a
 * crab, baby turtles on their way to the water, shells and footprints, and
 * waves taking turns to wash in.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const shore = H * 0.8; // where the waves reach, about
  let art =
    drySand(r, W, shore, Math.round(5 + ((W * H) / (M * M)) * 3)) + wetSand(W, shore - H * 0.1, H * 0.3);

  // ---- the big things: [across, down, size] ----
  const shade = [W * (wide ? 0.07 : 0.05), H * (wide ? 0.13 : 0.075), M * (wide ? 0.5 : 0.58)]; // (the sunshade)
  const towel = [W * (wide ? 0.185 : 0.1), H * (wide ? 0.33 : 0.265), M * (wide ? 0.2 : 0.19)];
  const flops = [W * (wide ? 0.265 : 0.3), H * (wide ? 0.4 : 0.32), M * 0.075];
  const castle = [W * (wide ? 0.885 : 0.86), H * (wide ? 0.26 : 0.45), M * (wide ? 0.26 : 0.28)];
  const bucket = [W * (wide ? 0.785 : 0.85), H * (wide ? 0.42 : 0.595), M * (wide ? 0.15 : 0.17)];
  const ball = [W * (wide ? 0.32 : 0.9), H * (wide ? 0.12 : 0.17), M * (wide ? 0.13 : 0.15)];
  const bottle = [W * (wide ? 0.6 : 0.9), H * (wide ? 0.755 : 0.735), M * 0.13];
  const scuttle = [W * (wide ? 0.33 : 0.2), H * (wide ? 0.6 : 0.7), M * (wide ? 0.1 : 0.12)]; // (the crab)
  // a walk down to the water, a gull's along the shore, and seaweed on the tide line
  art += footsteps(
    towel[0] + towel[2] * 0.75,
    towel[1] + towel[2] * 1.15,
    W * (wide ? 0.4 : 0.42),
    shore + H * 0.02,
    M * 0.078
  );
  const big = [
    shade,
    [towel[0], towel[1], towel[2] * 1.7],
    flops,
    castle,
    bucket,
    ball,
    bottle,
    [scuttle[0] + W * 0.05, scuttle[1] + scuttle[2] * 0.4, scuttle[2] + W * 0.1],
  ];
  /** Is (x, y) within `room` px of one of the big things? */
  const taken = (x, y, room) => big.some(([bx, by, size]) => Math.hypot(bx - x, by - y) < size * 0.55 + room);
  art += gullTracks(W * 0.45, shore - H * 0.1, W, between(r, -0.3, -0.2), M, (x, y) => taken(x, y, M * 0.02));
  for (let i = 0; i < Math.round((W / M) * 3); i++)
    art += wrack(
      r,
      W * ((i * 0.618 + 0.3) % 1),
      shore - H * between(r, 0.055, 0.075),
      M * between(r, 0.09, 0.14),
      pick(r, ['#7f8f4a', '#9a7b45', '#6f8a55'])
    );
  // shells, starfish and pebbles, wherever there's room near the edges
  const things = [
    SCALLOP,
    STARFISH,
    WHELK,
    SAND_DOLLAR,
    PEBBLE('#b9b2a6'),
    SCALLOP,
    PEBBLE('#9c968c'),
    STARFISH,
    WHELK,
    PEBBLE('#c8bfae'),
  ];
  const spots = [];
  for (let tries = 0; tries < 400 && spots.length < things.length; tries++) {
    const s = M * between(r, 0.085, 0.13);
    const [x, y] = [between(r, s * 0.6, W - s * 0.6), between(r, s * 0.6, shore - H * 0.09)];
    if (x > W * 0.24 && x < W * 0.76 && y > H * 0.11) continue;
    if (taken(x, y, s * 0.55) || spots.some(([sx, sy, q]) => Math.hypot(sx - x, sy - y) < (s + q) * 0.72))
      continue;
    spots.push([x, y, s]);
  }
  spots.forEach(([x, y, s], i) => (art += lying(things[i], x, y, s, between(r, -40, 40))));
  layout.seaside = { keep: [...big, ...spots] }; // (where the win puts nothing down)
  /** One of the big things, drawn `across` units wide about (0, 0), turned. */
  const laid = (what, [x, y, size], across, turn) =>
    `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${turn}) scale(${fx((size / across) * 100) / 100})">${what}</g>`;
  art +=
    laid(TOWEL, towel, 100, wide ? 24 : 12) +
    laid(FLIP_FLOPS, flops, 60, wide ? 38 : 20) +
    laid(SANDCASTLE, castle, 150, wide ? -8 : 9) +
    laid(BUCKET, bucket, 150, wide ? 14 : -8) +
    laid(BEACH_BALL, ball, 100, 0);
  let h = el('seaside-glow', { background: 'linear-gradient(#fbf0da, #f7e6c5 60%, #f0d9ae)' }) + screen(art);

  // baby turtles going down to the sea, the crab, and the bottle the last tide left
  const nest = [W * (wide ? 0.68 : 0.64), H * (wide ? 0.5 : 0.56)];
  h += hatchlings(
    r,
    nest[0],
    nest[1],
    wide ? 5 : 4,
    M * 0.058,
    [W * (wide ? 0.045 : 0.06), shore + H * 0.045 - nest[1]],
    44
  );
  h += crabAt(...scuttle, W * (wide ? 0.1 : 0.16), 17);
  h += washingWaves(r, W, H, shore, M);
  h += sprite(
    'seaside-adrift',
    bottle[0] - bottle[2] * 0.55,
    bottle[1] - bottle[2] * 0.3,
    bottle[2] * 1.1,
    bottle[2] * 0.6,
    '-60 -33 120 66',
    BOTTLE,
    { '--turn': '5deg', '--from': wide ? '-24deg' : '-16deg', '--by': `${fx(M * 0.006)}px`, '--d': '4.5s' }
  );
  const float = M * (wide ? 0.13 : 0.17);
  h += sprite(
    'seaside-adrift',
    W * (wide ? 0.14 : 0.2) - float / 2,
    H - H * 0.075 - float / 2,
    float,
    float,
    '-56 -56 112 116',
    RUBBER_RING,
    { '--turn': '9deg', '--from': '0deg', '--by': `${fx(M * 0.014)}px`, '--d': '6.5s' }
  );
  // the sun glinting on the water
  for (let i = 0; i < 5; i++) {
    const s = between(r, 1.8, 3.4);
    h += el(
      'seaside-shape seaside-twinkle',
      {
        left: `${fx(((i * 0.618 + 0.35) % 1) * 96)}%`,
        top: `${fx(between(r, shore + H * 0.09, H * 0.98))}px`,
        width: `${fx(s)}cqmin`,
        height: `${fx(s)}cqmin`,
        ...{ '--d': `${fx(between(r, 2, 4))}s`, '--delay': `${fx(-r() * 4)}s` },
      },
      SUN_GLINT
    );
  }
  // the sunshade, stirring in the breeze
  const sun = parasol('#ee7a63', '#fff8ea');
  h += sprite(
    'seaside-stir',
    shade[0] - shade[2] * 0.52,
    shade[1] - shade[2] * 0.52,
    shade[2] * 1.22,
    shade[2] * 1.22,
    '-104 -104 244 244',
    `<path d="${sun.d}" transform="translate(30 30)" style="fill:#8a6a3c;fill-opacity:.24"/>${sun.art}`,
    { 'transform-origin': '42.6% 42.6%' }
  );
  // gulls gliding over
  for (let i = 0; i < 2; i++) {
    const s = M * between(r, 0.2, 0.26);
    const ltr = i === 0;
    const y0 = H * between(r, 0.1, 0.6);
    h += el(
      'seaside-gull',
      {
        left: '0',
        top: '0',
        width: `${fx(s)}px`,
        height: `${fx(s * 0.67)}px`,
        '--x0': ltr ? `${fx(-s * 1.2)}px` : `${fx(W + s * 0.2)}px`,
        '--x1': ltr ? `${fx(W + s * 0.2)}px` : `${fx(-s * 1.2)}px`,
        '--xm': `${fx(W * 0.5)}px`,
        '--y0': `${fx(y0)}px`,
        '--ym': `${fx(y0 + H * between(r, -0.08, 0.08))}px`,
        '--y1': `${fx(y0 + H * between(r, -0.15, 0.15))}px`,
        '--rot': deg(ltr ? 90 : -90),
        '--shx': ltr ? '24px' : '-24px',
        '--shy': ltr ? '-18px' : '18px',
        '--bank': deg(between(r, -14, 14)),
        '--d': `${fx(between(r, 20, 28))}s`,
        '--delay': `${fx(-r() * 10 - i * 11)}s`,
      },
      GULL
    );
  }
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. A big wave sweeps
 * up over the whole beach, with turtles and shoals of fish swimming in it, then
 * draws back and leaves new shells and the sand sparkling.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.seaside-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 2);
  const layer = document.createElement('div');
  layer.className = 'seaside-win';
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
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

/** Win: a big wave sweeps up over the whole beach, with turtles and shoals of fish swimming in it, then draws back and leaves new shells and the sand sparkling. */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  let h = '';
  // what the wave will leave: there once the water is over it
  const gifts = [STARFISH, SCALLOP, SAND_DOLLAR, WHELK, SCALLOP, STARFISH, SAND_DOLLAR, WHELK];
  const down = [...layout.seaside.keep];
  for (let tries = 0, i = 0; tries < 60 && i < gifts.length; tries++) {
    const s = M * between(r, 0.1, 0.15);
    const [x, y] = [W * between(r, 0.1, 0.9), H * between(r, 0.08, 0.7)];
    if (down.some(([dx, dy, size]) => Math.hypot(dx - x, dy - y) < (size + s) * 0.58)) continue;
    down.push([x, y, s]);
    h += sprite(
      'seaside-gift',
      x - s / 2,
      y - s / 2,
      s,
      s,
      '0 0 108 108',
      lying(gifts[i++], 50, 50, 100, between(r, -40, 40))
    );
  }
  // the wave, and what swims in it
  let swimmers = '';
  for (let i = 0; i < 2; i++) {
    const s = M * (i ? 0.19 : 0.27);
    const way = i ? -1 : 1;
    swimmers += el(
      'seaside-swimby',
      {
        left: `${fx(W / 2 - s / 2)}px`,
        top: `${fx(H * (i ? 0.66 : 0.4))}px`,
        width: `${fx(s)}px`,
        height: `${fx(s * 0.933)}px`,
        '--x0': `${fx(-way * (W / 2 + s))}px`,
        '--x1': `${fx(way * (W / 2 + s))}px`,
        '--y0': `${fx(M * 0.1)}px`,
        '--y1': `${fx(-M * 0.14)}px`,
        '--turn': deg(way * 72),
        '--d': `${i ? 2.7 : 3}s`,
        '--t': `${i ? 0.5 : 0.2}s`,
      },
      swimmingTurtle()
    );
  }
  for (let i = 0; i < 4; i++) {
    const [w, tall] = [M * 0.34, M * 0.24];
    const way = i % 2 ? -1 : 1;
    let shoal = '';
    for (let k = 0; k < 9; k++)
      shoal += `<g transform="translate(${fx(w * (0.12 + ((k * 0.618) % 1) * 0.76))} ${fx(tall * (0.12 + ((k + 0.5) / 9) * 0.76))}) rotate(${way * 78}) scale(${fx((M / 400) * between(r, 0.8, 1.2))})">${FISH_ABOVE}</g>`;
    swimmers += el(
      'seaside-swimby',
      {
        left: `${fx(W / 2 - w / 2)}px`,
        top: `${fx(H * [0.26, 0.54, 0.8, 0.94][i])}px`,
        width: `${fx(w)}px`,
        height: `${fx(tall)}px`,
        '--x0': `${fx(-way * (W / 2 + w))}px`,
        '--x1': `${fx(way * (W / 2 + w))}px`,
        '--y0': `${fx(M * 0.06)}px`,
        '--y1': `${fx(-M * 0.08)}px`,
        '--turn': '0deg',
        '--d': `${fx(between(r, 1.7, 2.2))}s`,
        '--t': `${fx(0.5 + i * 0.22)}s`,
      },
      `<svg viewBox="0 0 ${fx(w)} ${fx(tall)}">${shoal}</svg>`
    );
  }
  h += el('seaside-bigwave', {}, seaEdge(r, W, H * 1.3, 'seaside-sea3', M, 0.3) + swimmers);
  for (let i = 0; i < 18; i++) {
    const s = between(r, 1.8, 4);
    h += el(
      'seaside-sparkle',
      {
        left: `${fx(((i * 0.618 + 0.1) % 1) * 96)}%`,
        top: `${fx(((i + r()) / 18) * 92)}%`,
        width: `${fx(s)}cqmin`,
        height: `${fx(s)}cqmin`,
        '--t': `${fx(1.9 + r() * 1.4)}s`,
      },
      SUN_GLINT
    );
  }
  return h;
}

// ---------------- one thing at a time ----------------

/** A scallop shell on the sand, `size` px across. */
export const scallop = (size) => onSand(SCALLOP, size, -18);

/** A whelk on the sand, `size` px across. */
export const whelk = (size) => onSand(WHELK, size, 28);

/** A sand dollar, `size` px across. */
export const sandDollar = (size) => onSand(SAND_DOLLAR, size, 12);

/** A starfish, `size` px across. */
export const starfish = (size) => onSand(STARFISH, size, 14);

/** A sunshade seen from above, `size` px across, stirring in the breeze. a, b: its colours. */
export function sunshade(size, a = '#ee7a63', b = '#fff8ea') {
  const { d, art } = parasol(a, b);
  return box(
    size,
    size,
    sprite(
      'seaside-stir',
      0,
      0,
      size,
      size,
      '-103 -103 224 224',
      `<path d="${d}" transform="translate(18 18)" style="fill:#8a6a3c;fill-opacity:.24"/>${art}`,
      {
        'transform-origin': '46% 46%',
      }
    )
  );
}

/** A towel with a straw hat, sunglasses and a book on it, `size` px long. */
export const towel = (size) =>
  box(size, size, `<svg viewBox="-106 -106 212 212"><g transform="rotate(14)">${TOWEL}</g></svg>`);

/** A sandcastle from above, `size` px across. */
export const sandcastle = (size) => box(size, size, `<svg viewBox="-82 -78 164 164">${SANDCASTLE}</svg>`);

/** A bucket on its side and a spade, `size` px across. */
export const bucketAndSpade = (size) => box(size, size, `<svg viewBox="-84 -76 178 178">${BUCKET}</svg>`);

/** A beach ball, `size` px across. */
export const beachBall = (size) => box(size, size, `<svg viewBox="-55 -55 122 122">${BEACH_BALL}</svg>`);

/** A crab, `size` px across, scuttling a little way and back. */
export const crab = (size) => box(size, size, crabAt(size * 0.04, size * 0.2, size * 0.72, size * 0.2, 6));

/** Baby turtles crawling down a box of `w` x `h` px to the water. */
export function babyTurtles(w, h) {
  const r = seeded(4);
  const H = h * 2.4; // (what the waves' sizes are parts of)
  const size = Math.min(w, h) * 0.2;
  const shore = h * 0.62;
  return box(
    w,
    h,
    el('seaside-sand', { inset: '0' }) +
      screen(drySand(r, w, h, 3) + wetSand(w, shore - H * 0.09, H)) +
      hatchlings(r, w * 0.44, h * 0.16, 5, size, [w * 0.05, h * 0.66], 16) +
      washingWaves(r, w, H, shore, Math.min(w, h * 1.3)),
    'seaside-cut'
  );
}

/** A sea turtle seen from above, `size` px long, swimming. */
export const seaTurtle = (size) =>
  box(
    size,
    size,
    screen(
      `<circle cx="${fx(size / 2)}" cy="${fx(size / 2)}" r="${fx(size * 0.49)}" style="fill:#5cc7cf"/>`
    ) +
      el(
        'seaside-cruise',
        {
          left: `${fx(size * 0.09)}px`,
          top: `${fx(size * 0.13)}px`,
          width: `${fx(size * 0.8)}px`,
          height: `${fx(size * 0.747)}px`,
        },
        swimmingTurtle()
      )
  );

/** A message in a bottle, `size` px long, rocking. */
export const messageInABottle = (size) =>
  box(
    size,
    size,
    sprite('seaside-adrift', size * 0.03, size * 0.24, size * 0.94, size * 0.517, '-60 -33 120 66', BOTTLE, {
      '--turn': '5deg',
      '--from': '-22deg',
      '--by': `${fx(size * 0.012)}px`,
      '--d': '3.4s',
    })
  );

/** A rubber ring on the water, `size` px across, turning this way and that. */
export const rubberRing = (size) =>
  box(
    size,
    size,
    screen(
      `<circle cx="${fx(size / 2)}" cy="${fx(size / 2)}" r="${fx(size * 0.49)}" style="fill:#5cc7cf"/>`
    ) +
      sprite(
        'seaside-adrift',
        size * 0.1,
        size * 0.09,
        size * 0.8,
        size * 0.8,
        '-56 -56 112 112',
        RUBBER_RING,
        { '--turn': '12deg', '--from': '0deg', '--by': `${fx(size * 0.02)}px`, '--d': '4.5s' }
      )
  );

/** A pair of flip-flops, `size` px across. */
export const flipFlops = (size) => box(size, size, `<svg viewBox="-38 -39 78 78">${FLIP_FLOPS}</svg>`);

/** Seaweed washed up on the sand, `size` px across. */
export const seaweed = (size, colour = '#6f8a55') =>
  box(size, size, screen(wrack(seeded(6), size / 2, size * 0.5, size * 0.86, colour)));

/** Three pebbles lying together, in a box `size` px across. */
export const pebbles = (size) =>
  box(
    size,
    size,
    screen(
      lying(PEBBLE('#c8bfae'), size * 0.62, size * 0.33, size * 0.56, -14) +
        lying(PEBBLE('#9c968c'), size * 0.32, size * 0.56, size * 0.62, 24) +
        lying(PEBBLE('#b9b2a6'), size * 0.69, size * 0.7, size * 0.5, -8)
    )
  );

/** A gull seen from above, `size` px across, gliding where it is, with its shadow on the sand. */
export const gull = (size) =>
  box(
    size,
    size,
    el(
      'seaside-glide',
      {
        top: `${fx(size * 0.167)}px`,
        width: `${fx(size)}px`,
        height: `${fx(size * 0.667)}px`,
        '--shx': '25px',
        '--shy': '14px',
      },
      GULL
    )
  );

/** Waves washing in over the sand, filling a box of `w` x `h` px. */
export function waves(w, h) {
  const r = seeded(47);
  const H = h * 2.6; // (what the waves' sizes are parts of: this way they always reach the bottom)
  const shore = h * 0.46;
  return box(
    w,
    h,
    el('seaside-sand', { inset: '0' }) +
      screen(drySand(r, w, h, 2) + wetSand(w, shore - H * 0.09, H)) +
      washingWaves(r, w, H, shore, Math.min(w, h * 1.3)),
    'seaside-cut'
  );
}

/** Dry sand the wind has rippled, filling a box of `w` x `h` px. Another `seed` ripples it another way. */
export function sand(w, h, seed = 3) {
  const r = seeded(seed);
  const patches = Math.round(3 + (3 * Math.max(w, h)) / Math.min(w, h));
  return box(w, h, el('seaside-sand', { inset: '0' }) + screen(drySand(r, w, h, patches)), 'seaside-cut');
}

/** Bare footprints across the sand, filling a box of `w` x `h` px. */
export function bareFootprints(w, h) {
  const size = Math.min(w * 0.22, h * 0.3);
  const down = h > w;
  return box(
    w,
    h,
    el('seaside-sand', { inset: '0' }) +
      screen(
        drySand(seeded(5), w, h, 2) +
          (down
            ? footsteps(w * 0.36, h * 1.06, w * 0.62, -h * 0.06, size)
            : footsteps(-w * 0.04, h * 0.66, w * 1.04, h * 0.36, size))
      ),
    'seaside-cut'
  );
}

/** A gull's footprints across the sand, filling a box of `w` x `h` px. */
export function gullFootprints(w, h) {
  const M = Math.min(w * 1.9, h * 3.6); // (what their size is a part of)
  const a = -Math.min(0.5, Math.atan2(h * 0.4, w));
  return box(
    w,
    h,
    el('seaside-sand', { inset: '0' }) +
      screen(drySand(seeded(8), w, h, 1) + gullTracks(-20, h / 2 - Math.tan(a) * (w / 2 + 20), w, a, M)),
    'seaside-cut'
  );
}

/** The sun glinting on the sea, filling a box of `w` x `h` px. */
export function sunlitSea(w, h) {
  const r = seeded(12);
  const s = Math.min(w, h) * 0.1;
  const n = Math.max(6, Math.min(40, Math.round((w * h) / (s * s * 14))));
  let glints = '';
  for (let i = 0; i < n; i++) {
    const size = s * between(r, 0.5, 1.1);
    glints += el(
      'seaside-shape seaside-twinkle',
      {
        // one in each of so many equal strips, so they never bunch together
        left: `${fx(w * (0.06 + ((i * 0.618034 + 0.4) % 1) * 0.88) - size / 2)}px`,
        top: `${fx(h * (0.05 + ((i + r()) / n) * 0.9) - size / 2)}px`,
        width: `${fx(size)}px`,
        height: `${fx(size)}px`,
        '--d': `${fx(between(r, 2, 4))}s`,
        '--delay': `${fx(-r() * 4)}s`,
      },
      SUN_GLINT
    );
  }
  return box(w, h, el('seaside-water', { inset: '0' }) + glints, 'seaside-cut');
}

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

/** A scallop shell: a fan of ribs with a wavy edge, its hinge at the bottom. */
const SCALLOP = (() => {
  const n = 9; // ribs
  /** A point on the fan: t (0 to 1) of the way across it, k of the way out to its edge. */
  const at = (t, k) => {
    const a = (t - 0.5) * 2.3;
    const out = (70 - 14 * Math.pow(Math.abs(t - 0.5) * 2, 2)) * k;
    return `${fx(50 + Math.sin(a) * out)} ${fx(80 - Math.cos(a) * out)}`;
  };
  let d = `M50 88L${at(0, 0.95)}`;
  let ribs = '';
  for (let i = 0; i < n; i++) {
    d += `Q${at((i + 0.5) / n, 1.16)} ${at((i + 1) / n, i === n - 1 ? 0.95 : 1)}`;
    if (i) ribs += `M50 86L${at(i / n, 0.98)}`;
  }
  d += 'Z';
  /** A band where it stopped growing for a while, k of the way out. */
  const growth = (k) => 'M' + Array.from({ length: 17 }, (_, i) => at(0.04 + (i / 16) * 0.92, k)).join('L');
  return {
    d,
    art:
      `<path d="M36 90 40 78H60L64 90Q50 95 36 90Z" style="fill:#e8b39a;stroke:#d08f70;stroke-width:2;stroke-linejoin:round"/>` +
      `<path d="${d}" style="fill:#f8d3bd;stroke:#d08f70;stroke-width:2;stroke-linejoin:round"/>` +
      `<path d="${growth(0.52)}${growth(0.78)}" style="fill:none;stroke:#f0b394;stroke-width:6;stroke-opacity:.55;stroke-linejoin:round"/>` +
      `<path d="${ribs}" style="stroke:#dfa084;stroke-width:1.8;stroke-linecap:round"/>`,
  };
})();

/** A whelk: turns getting smaller up to a point, and the opening its owner lived in. */
const WHELK = (() => {
  const body =
    'M23 55C22 41 36 34 51 35 67 36 79 45 78 59 77 74 62 82 57 95 53 98 47 97 45 93 44 82 25 74 23 55Z';
  const line = 'stroke:#c29a6c;stroke-width:2;stroke-linejoin:round';
  /** One turn of the spire: its middle, and half its width and height. */
  const turn = (y, w, h) =>
    `M${50 - w} ${y + 1}C${50 - w} ${y - h} ${50 - w * 0.4} ${y - h * 1.2} ${50 + w * 0.1} ${y - h}C${50 + w * 0.8} ${y - h * 0.8} ${50 + w} ${y - 2} ${50 + w} ${y + 2}C${50 + w * 0.8} ${y + h * 1.3} ${50 - w * 0.8} ${y + h * 1.2} ${50 - w} ${y + 1}Z`;
  // each part and the stripes on it, from the tip down
  const parts = [
    [turn(9, 5, 5), ''],
    [turn(17, 11, 7), 'M42.6 17Q50 21.6 57.6 18.6'],
    [turn(28, 18, 9), 'M36 28Q49 35.4 64.4 30.4'],
    [body, 'M28.6 48Q37 55.6 48 57M27.6 62Q37 70 46 71'],
  ];
  return {
    d: parts.map(([d]) => d).join(''),
    art:
      parts
        .map(
          ([d, stripes]) =>
            `<path d="${d}" style="fill:#f6e8cf"/><path d="${stripes}" style="fill:none;stroke:#dfb685;stroke-width:4.5;stroke-linecap:round"/><path d="${d}" style="fill:none;${line}"/>`
        )
        .join('') +
      `<path d="M53 54C61 46 73 49 72 59 71 71 59 78 54 90 48 80 45 64 53 54Z" style="fill:#e9b493;${line}"/>` +
      '<path d="M57 57C62 52 68 54 67 61 66 68 60 72 56 79 53 71 52 63 57 57Z" style="fill:#c98766"/>',
  };
})();

/** A sand dollar, with the flower of five petals on its back. */
const SAND_DOLLAR = {
  d: 'M50 10A40 40 0 1 1 50 90 40 40 0 1 1 50 10Z',
  art:
    '<circle cx="50" cy="50" r="40" style="fill:#f0e8d9;stroke:#cdbf9f;stroke-width:2"/><circle cx="50" cy="50" r="34" style="fill:none;stroke:#fbf6ec;stroke-width:3"/>' +
    [0, 72, 144, 216, 288]
      .map(
        (a) =>
          `<g transform="rotate(${a} 50 50)"><path d="M50 47C44 40 44 28 50 20 56 28 56 40 50 47Z" style="fill:#ddd0b5;stroke:#c4b48f;stroke-width:1.2"/><path d="M50 72V79" style="stroke:#c4b48f;stroke-width:3.4;stroke-linecap:round"/></g>`
      )
      .join('') +
    '<circle cx="50" cy="50" r="2.6" style="fill:#b9a77f"/>',
};

/** A starfish: five round-ended arms, none quite straight, with rows of bumps. */
const STARFISH = (() => {
  let d = '';
  let bumps = '';
  const bend = [3, -6, 5, -3, 6];
  /** A point at `turn` arms round, `out` from the middle. */
  const at = (turn, out, by = 0) => {
    const a = -Math.PI / 2 + turn * Math.PI * 0.4 + (by * Math.PI) / 180;
    return [fx(50 + Math.cos(a) * out), fx(52 + Math.sin(a) * out)];
  };
  for (let k = 0; k < 5; k++) {
    d += `${k ? 'L' : 'M'}${at(k - 0.5, 15).join(' ')}Q${at(k - 0.22, 19, bend[k] * 0.4).join(' ')} ${at(k - 0.014, 40, bend[k]).join(' ')}L${at(k + 0.014, 40, bend[k]).join(' ')}Q${at(k + 0.22, 19, bend[k] * 0.4).join(' ')} ${at(k + 0.5, 15).join(' ')}`;
    for (const [i, out] of [9, 17, 25, 33, 40].entries()) {
      const [x, y] = at(k, out, (bend[k] * out) / 40);
      bumps += `<circle cx="${x}" cy="${y}" r="${fx(2.6 - i * 0.28)}"/>`;
    }
  }
  d += 'Z';
  return {
    d,
    art:
      `<path d="${d}" style="fill:#cf6a3a;stroke:#cf6a3a;stroke-width:11;stroke-linejoin:round"/>` +
      `<path d="${d}" style="fill:#f0915d;stroke:#f0915d;stroke-width:7;stroke-linejoin:round"/>` +
      `<g style="fill:#fbcb98">${bumps}<circle cx="50" cy="52" r="3"/></g>`,
  };
})();

/** A pebble in colour c, with a shine. */
const PEBBLE = (c) => ({
  d: 'M16 54C15 40 32 28 52 28 72 28 85 40 84 52 83 68 66 77 48 76 30 75 17 67 16 54Z',
  art: `<path d="M16 54C15 40 32 28 52 28 72 28 85 40 84 52 83 68 66 77 48 76 30 75 17 67 16 54Z" style="fill:${c}"/><path d="M27 46C32 38 44 34 56 35 60 36 60 41 55 42 46 43 39 45 34 50 29 54 24 51 27 46Z" style="fill:#fff;fill-opacity:.32"/>`,
});

/** One of these lying on the sand: its middle at (x, y), `size` px across, turned, with its shadow down and to the right. */
function lying({ d, art }, x, y, size, turn) {
  /** The same turn and size at a place a little way off. */
  const at = (by) =>
    `translate(${fx(x + by)} ${fx(y + by)}) rotate(${fx(turn)}) scale(${+(size / 100).toFixed(4)}) translate(-50 -50)`;
  return (
    `<path d="${d}" transform="${at(size * 0.045)}" style="opacity:.22;fill:#8a6a3c;stroke:#8a6a3c;stroke-width:4;stroke-linejoin:round"/>` +
    `<g transform="${at(0)}">${art}</g>`
  );
}

/** A gull from above, gliding, with its shadow on the sand below. */
const GULL = (() => {
  const wing = 'M0-9C8-12 16-17 25-16 37-15 49-9 58 1 48-2 38-3 28-1 18 1 10 5 4 9L0 9Z';
  const body =
    'M0-24C4-24 5.4-21 5.2-18 6.6-13 7.4-6 6.6 1 6 8 4.4 12 3.4 15L6.6 25Q0 28-6.6 25L-3.4 15C-4.4 12-6 8-6.6 1-7.4-6-6.6-13-5.2-18-5.4-21-4-24 0-24Z';
  /** Both wings. */
  const both = (inner) => `${inner}<g transform="scale(-1 1)">${inner}</g>`;
  return (
    '<svg viewBox="-60 -40 120 80">' +
    // its shadow, always down and to the right on the sand whichever way it flies (--shx, --shy)
    `<g style="opacity:.16;fill:#8a6a3c;transform:translate(var(--shx), var(--shy))">${both(`<path d="${wing}"/>`)}<path d="${body}"/></g>` +
    both(
      `<path d="${wing}" style="fill:#c9d1dc"/>` +
        '<path d="M58 1C49-7 45-11 39-13.4 41-9 41.6-5 41-2.6 47-2.6 53-1.2 58 1Z" style="fill:#3b3f48"/><circle cx="51" cy="-3.6" r="1.3" style="fill:#fff"/>' +
        // the white edge at the back of the wing
        '<path d="M41-1.8C36-2.2 32-1.6 28-.4 19 2 11 6 4 9.4" style="fill:none;stroke:#fff;stroke-width:2.6"/>'
    ) +
    `<path d="${body}" style="fill:#fdfdff"/>` +
    '<path d="M-5.6-9C-3-13 3-13 5.6-9 7-3 6 6 3 11 1 13-1 13-3 11-6 6-7-3-5.6-9Z" style="fill:#c9d1dc"/>' +
    '<path d="M-1.6-23.4 0-30 1.6-23.4Z" style="fill:#f2b33d"/><path d="M-3.4-20.4h.1M3.4-20.4h.1" style="stroke:#3b3f48;stroke-width:1.7;stroke-linecap:round"/>' +
    '</svg>'
  );
})();

/** Where the sun throws the shadow of something lying on the sand: down and to the right, `by` px. */
function shadowed(d, by) {
  return `<path d="${d}" transform="translate(${fx(by)} ${fx(by)})" style="fill:#8a6a3c;fill-opacity:.2"/>`;
}

/** A beach umbrella seen from above, its middle at (0, 0), 200 across, in the colours a and b by turns. */
function parasol(a, b) {
  const n = 12;
  /** A point on it: `turn` panels round, q out. */
  const at = (turn, q) =>
    go(0, 0, turn * (360 / n), q)
      .map(fx)
      .join(' ');
  let edge = `M${at(0, 98)}`;
  let [panels, seams] = ['', ''];
  for (let i = 0; i < n; i++) {
    edge += `Q${at(i + 0.5, 90)} ${at(i + 1, 98)}`;
    // (lit from the top left, so the panels away from there are a little darker)
    const dim = 0.13 * (1 - Math.cos(((i + 0.5) / n) * Math.PI * 2 + Math.PI / 4)) * 0.5;
    panels += `<path d="M0 0L${at(i, 98)}Q${at(i + 0.5, 90)} ${at(i + 1, 98)}Z" style="fill:${mix(i % 2 ? b : a, '#6a3a3a', dim)}"/>`;
    seams += `M0 0L${at(i, 98)}`;
  }
  let hem = `M${at(0, 86)}`;
  for (let i = 0; i < n; i++) hem += `Q${at(i + 0.5, 79)} ${at(i + 1, 86)}`;
  return {
    d: `${edge}Z`,
    art: `${panels}<path d="${hem}" style="fill:none;stroke:#6a3a3a;stroke-opacity:.16;stroke-width:2"/><path d="${seams}" style="stroke:#6a3a3a;stroke-opacity:.2;stroke-width:1.500"/><path d="M0 0L${at(9.5, 90)}A90 90 0 0 1 ${at(11.5, 90)}Z" style="fill:#fff;fill-opacity:.12"/><circle r="7" style="fill:${mix(a, '#6a3a3a', 0.25)}"/><circle cx="-1.500" cy="-1.500" r="4.500" style="fill:#fff3dc"/>`,
  };
}

/** A towel laid out on the sand, its middle at (0, 0), 100 wide and 190 long, with a straw hat, sunglasses and a book on it. */
const TOWEL = (() => {
  const cloth =
    'M-50-90C-51-60-48-30-50 0C-52 30-49 60-50 90C-20 91.500 20 88.500 50 90C51 60 48 30 50 0C52-30 49-60 50-90C20-88.500-20-91.500-50-90Z';
  let stripes = '';
  for (const [x, w, c] of [
    [-41, 12, '#1ba3b8'],
    [-23, 6, '#f6c955'],
    [-10, 20, '#1ba3b8'],
    [17, 6, '#f6c955'],
    [29, 12, '#1ba3b8'],
  ])
    stripes += `<path d="M${x}-90.300H${x + w}V90.300H${x}Z" style="fill:${c}"/>`;
  let fringe = '';
  for (let x = -48; x <= 48; x += 6) fringe += `M${x}-90v-6M${x} 90v6`;
  return (
    `<path d="${fringe}" style="stroke:#fffaf0;stroke-width:2;stroke-linecap:round"/>${shadowed(cloth, 5)}<path d="${cloth}" style="fill:#fffaf0"/><clipPath id="seaside-towel"><path d="${cloth}"/></clipPath><g clip-path="url(#seaside-towel)">${stripes}<path d="M-50-34Q0-26 50-36V-28Q0-18-50-26ZM-50 40Q0 34 50 44V50Q0 40-50 46Z" style="fill:#5a4a3a;fill-opacity:.08"/></g>` +
    // the hat
    '<ellipse cx="6" cy="-52" rx="35" ry="32" style="fill:#5a4a3a;fill-opacity:.25"/><ellipse cy="-58" rx="35" ry="32" style="fill:#ecc987"/><g style="fill:none;stroke:#d3a95f;stroke-width:1.200"><ellipse cy="-58" rx="31" ry="28"/><ellipse cy="-58" rx="26" ry="23.500"/></g><ellipse cx="2" cy="-56" rx="18.500" ry="16.500" style="fill:#c99a52"/><ellipse cy="-59" rx="18" ry="16" style="fill:#e8604f"/><ellipse cx="-.500" cy="-60.500" rx="15.500" ry="13.500" style="fill:#f3d79c"/><path d="M-12-61Q0-54 11-61M-8-68Q0-62 8-68" style="fill:none;stroke:#d3a95f;stroke-width:1.200"/>' +
    // sunglasses and an open book
    '<g transform="translate(20 -4) rotate(18)"><path d="M-15-2L-19-15M15-2L19-15M-4-1Q0-4 4-1" style="fill:none;stroke:#3a2a3a;stroke-width:2.200;stroke-linecap:round"/><path d="M-17-3H-3Q-2 7-10 7.500Q-18 7-17-3ZM17-3H3Q2 7 10 7.500Q18 7 17-3Z" style="fill:#4a3550"/><path d="M-14-1L-9-1L-13 4ZM6-1L11-1L7 4Z" style="fill:#fff;fill-opacity:.4"/></g>' +
    '<g transform="translate(-14 44) rotate(-14)"><path d="M-23-14H25V18H-21Z" style="fill:#5a4a3a;fill-opacity:.22"/><path d="M-24-17H24V15H-24Z" style="fill:#e8604f"/><path d="M-22-16Q-11-19 0-15Q11-19 22-16V13Q11 10 0 14Q-11 10-22 13Z" style="fill:#fffdf6"/><path d="M0-15V14" style="stroke:#d9cdb8;stroke-width:1.200"/><path d="M-18-10q8-2 14 .5M-18-5q8-2 14 .5M-18 0q8-2 14 .5M-18 5q6-1.500 9-.5M4-9.500q8-2.500 14-.5M4-4.500q8-2.500 14-.5M4 .5q8-2.500 14-.5M4 5.500q8-2.500 14-.5" style="fill:none;stroke:#b9ab94;stroke-width:1.300;stroke-linecap:round"/></g>'
  );
})();

/** A pair of flip-flops, about (0, 0), 60 across. */
const FLIP_FLOPS = (() => {
  const sole =
    'M-8-27C2-29 9-20 8-8C7.500-1 5 6 6 14C7 23 2 28-3 28C-9 28-12 22-11 14C-10 5-14-2-15-11C-16-20-14-26-8-27Z';
  /** One of them. */
  const one = `${shadowed(sole, 3)}<path d="${sole}" style="fill:#e8604f"/><path d="M-8-24C0-25.500 6-18 5-8C4.500-1 2 6 3 14C3.500 21 0 25-3 25C-7 25-9 20-8 14C-7 5-11-2-12-11C-13-18-12-23-8-24Z" style="fill:#ff8a73"/><path d="M-4-17C-9-12-12-5-10 3M-4-17C2-13 5-6 3.500 3" style="fill:none;stroke:#fff3dc;stroke-width:3;stroke-linecap:round"/><circle cx="-4" cy="-17" r="2" style="fill:#fff3dc"/>`;
  return `<g transform="translate(-14 2) rotate(-10)">${one}</g><g transform="translate(17-2) rotate(16) scale(-1 1)">${one}</g>`;
})();

/** A beach ball about (0, 0), 100 across. */
const BEACH_BALL = (() => {
  const [px, py] = [-13, -17]; // where its panels meet
  let panels = '';
  const colours = ['#e8604f', '#fffaf0', '#f6c955', '#fffaf0', '#1ba3b8', '#fffaf0'];
  for (let i = 0; i < 6; i++) {
    /** The point the i-th seam reaches at the edge, and the one it bends towards. */
    const seam = (k) => [go(0, 0, k * 60 + 12, 50), go(px * 0.7, py * 0.7, k * 60 + 2, 34)];
    const [[a, ca], [b, cb]] = [seam(i), seam(i + 1)];
    panels += `<path d="M${px} ${py}Q${ca.map(fx).join(' ')} ${a.map(fx).join(' ')}A50 50 0 0 1 ${b.map(fx).join(' ')}Q${cb.map(fx).join(' ')} ${px} ${py}Z" style="fill:${colours[i]}"/>`;
  }
  return (
    `<ellipse cx="13" cy="15" rx="50" ry="47" style="fill:#8a6a3c;fill-opacity:.25"/>${panels}<path d="M50 0A50 50 0 1 1-37-34C-46 6-10 44 26 33C38 28 47 16 50 0Z" style="fill:#5a3a5a;fill-opacity:.13"/>` +
    `<circle cx="${px}" cy="${py}" r="6" style="fill:#fffaf0;stroke:#e6dcc8;stroke-width:1"/><path d="M-37-12C-36-24-28-35-17-39C-24-31-30-22-32-11Z" style="fill:#fff;fill-opacity:.6"/>`
  );
})();

/** A bucket tipped over, sand spilling out of it, and a spade: about (0, 0), 150 across. */
const BUCKET =
  // the spade
  '<g transform="translate(40 8) rotate(38)"><path d="M-2-56H6V10H-2Z" transform="translate(4 4)" style="fill:#8a6a3c;fill-opacity:.22"/><path d="M-9 8H17V32Q17 48 4 50Q-9 48-9 32Z" transform="translate(4 4)" style="fill:#8a6a3c;fill-opacity:.22"/><path d="M-1-50H5V12H-1Z" style="fill:#f6c955"/><path d="M-10-58H14V-50H-10Z" style="fill:#f6c955;stroke:#f6c955;stroke-width:5;stroke-linejoin:round"/><path d="M-11 9H15V32Q15 47 2 49Q-11 47-11 32Z" style="fill:#f9d873"/><path d="M-4 14V38M8 14V38" style="stroke:#e0ae35;stroke-width:3;stroke-linecap:round"/></g>' +
  // the sand that has run out, then the bucket on its side
  '<path d="M-24 22C-40 16-66 22-72 36C-74 48-50 54-30 50C-14 48-12 30-24 22Z" style="fill:#d9b57e"/><path d="M-26 20C-42 16-62 22-66 33C-66 43-48 47-32 44C-18 42-14 28-26 20Z" style="fill:#f0d6a4"/>' +
  '<path d="M-30-34L36-30C44-10 40 16 30 26L-32 34Z" transform="translate(6 7)" style="fill:#8a6a3c;fill-opacity:.22"/><path d="M-30-33L34-24C41-10 39 8 30 18L-30 33Z" style="fill:#e8604f"/><path d="M-30 6L36 2C35 9 33 14 30 18L-30 33Z" style="fill:#c94a3c"/><path d="M34-24C41-10 39 8 30 18C24 10 24-14 34-24Z" style="fill:#d9574c"/>' +
  '<ellipse cx="-30" rx="12.500" ry="34" style="fill:#f2806f"/><ellipse cx="-30" rx="9" ry="29" style="fill:#8f3530"/><path d="M-32 28C-38 22-39 8-37-2C-32 4-24 10-21.500 12C-22 20-26 28-32 28Z" style="fill:#e6c48c"/>' +
  '<path d="M-29-33C-14-58 22-56 33-27" style="fill:none;stroke:#fffaf0;stroke-width:4.500;stroke-linecap:round"/><path d="M3-14L6-5.500L15-5L8 .5L10.500 9.500L3 4.500L-4.500 9.500L-2 .5L-9-5L0-5.500Z" style="fill:#ffe08a"/>';

/** A sandcastle from above, about (0, 0), 150 across: four round towers joined by walls, one more in the middle with a flag, shells on it, and a moat. */
const SANDCASTLE = (() => {
  /** A round tower at (x, y), q across each way: its side, its top, and the notches round it. */
  const tower = (x, y, q) => {
    let teeth = '';
    for (let i = 0; i < 8; i++)
      teeth += oval(...go(x, y, i * 45 + 22, q * 0.8), q * 0.2, q * 0.17, i * 45 + 22);
    return (
      `<circle cx="${x + q * 0.42}" cy="${y + q * 0.42}" r="${fx(q * 1.04)}" style="fill:#8a6a3c;fill-opacity:.25"/><circle cx="${x + 1.5}" cy="${y + 1.5}" r="${fx(q * 1.08)}" style="fill:#c99c5f"/><circle cx="${x}" cy="${y}" r="${q}" style="fill:#e2bf86"/>` +
      `<path d="${teeth}" style="fill:#fbe9c6"/><circle cx="${x + 0.8}" cy="${y + 0.8}" r="${fx(q * 0.6)}" style="fill:#c99c5f"/><circle cx="${x + 1.6}" cy="${y + 1.8}" r="${fx(q * 0.55)}" style="fill:#e8c993"/>`
    );
  };
  const walls = 'M-36-36H36V36H-36Z';
  let shells = '';
  for (const [x, y, a, c] of [
    [-16, 45, 10, '#f8d3bd'],
    [15, 46, -14, '#fff3dc'],
    [46, 6, 80, '#f8d3bd'],
  ])
    shells += `<path d="M0 5L-6-3Q0-9 6-3Z" transform="translate(${x} ${y}) rotate(${a})" style="fill:${c};stroke:#dfa084;stroke-width:1;stroke-linejoin:round"/>`;
  const bank = 'M-58-46C-44-72 40-74 60-46C76-22 74 28 58 52C36 74-38 74-60 50C-76 24-74-22-58-46Z';
  return (
    `<path d="${bank}" transform="translate(3 4)" style="fill:#c99c5f;fill-opacity:.45"/><path d="${bank}" style="fill:#ecd1a0"/><path d="${bank}" transform="scale(.88)" style="fill:#d9b47a"/><path d="${bank}" transform="translate(1.500 2) scale(.84)" style="fill:#e6c690"/>` +
    `<path d="${walls}" transform="translate(5 5)" style="fill:#8a6a3c;fill-opacity:.22"/><path d="M-36-36H36V36H-36Z" style="fill:#d5ad70"/><path d="${walls}" style="fill:none;stroke:#c99c5f;stroke-width:17"/><path d="${walls}" transform="translate(-1.500-1.500)" style="fill:none;stroke:#efd3a0;stroke-width:13"/><path d="${walls}" transform="translate(-1.500-1.500)" style="fill:none;stroke:#fbe9c6;stroke-width:3.500;stroke-dasharray:5 4.500"/>` +
    // the gate
    `<path d="M-8 28H8V46H-8Z" style="fill:#a87b45"/><path d="M-6 29H6V46H-6Z" style="fill:#8f6538"/>` +
    tower(-37, -37, 16) +
    tower(37, -37, 16) +
    tower(-37, 37, 16) +
    tower(37, 37, 16) +
    tower(0, -2, 21) +
    shells +
    '<path d="M2 0L23 21" style="stroke:#8a6a3c;stroke-opacity:.35;stroke-width:3;stroke-linecap:round"/><path d="M0-2L10-32" style="stroke:#a9835a;stroke-width:2.600;stroke-linecap:round"/><path d="M10-32L33-30L8-19Z" style="fill:#e8604f"/>'
  );
})();

/** A bottle with a message in it, lying on its side, about (0, 0), 110 across. */
const BOTTLE =
  '<path d="M-44-15C-50-14-50 14-44 15H14C24 14 27 6 36 5.500H48V-5.500H36C27-6 24-14 14-15Z" transform="translate(4 6)" style="fill:#5a6a4a;fill-opacity:.25"/>' +
  '<path d="M-44-15C-50-14-50 14-44 15H14C24 14 27 6 36 5.500H48V-5.500H36C27-6 24-14 14-15Z" style="fill:#a8dcc0"/><path d="M-37-7C-40-6-40 7-37 8L6 9C9 8 9-7 6-8Z" style="fill:#fff6df"/><path d="M6-8C9-7 9 8 6 9C3 8 3-7 6-8Z" style="fill:#e3cfa4"/><path d="M-20-7.500V8.500" style="stroke:#e8604f;stroke-width:3.500"/>' +
  '<path d="M-44-15C-50-14-50 14-44 15H14C24 14 27 6 36 5.500H48V-5.500H36C27-6 24-14 14-15Z" style="fill:#7fc9a4;fill-opacity:.35;stroke:#5aa583;stroke-width:1.800"/><path d="M-40-10.500H10M36-3H45" style="stroke:#fff;stroke-opacity:.75;stroke-width:2.600;stroke-linecap:round"/><path d="M47-6.500H57V6.500H47Z" style="fill:#c98f55"/><path d="M47 1H57V6.500H47Z" style="fill:#a87238"/>';

/** A rubber ring floating on the water, about (0, 0), 100 across. */
const RUBBER_RING = (() => {
  let bands = '';
  for (let i = 0; i < 4; i++) {
    const [a, b] = [i * 90 + 20, i * 90 + 65];
    /** A point on it at angle t, q out. */
    const at = (t, q) => go(0, 0, t, q).map(fx).join(' ');
    bands += `<path d="M${at(a, 50)}A50 50 0 0 1 ${at(b, 50)}L${at(b, 24)}A24 24 0 0 0 ${at(a, 24)}Z" style="fill:#fffaf0"/>`;
  }
  return `<path d="${oval(5, 7, 52, 52)}${oval(5, 7, 22, 22)}" style="fill:#16708a;fill-opacity:.3;fill-rule:evenodd"/><path d="${oval(0, 0, 50, 50)}${oval(0, 0, 24, 24)}" style="fill:#f0708a;fill-rule:evenodd"/>${bands}<circle r="43" style="fill:none;stroke:#8a3a5a;stroke-opacity:.12;stroke-width:14;stroke-dasharray:135 135;stroke-dashoffset:-20"/><path d="M-37-20A42 42 0 0 1-10-41" style="fill:none;stroke:#fff;stroke-opacity:.7;stroke-width:5;stroke-linecap:round"/>`;
})();

/** A crab from above, about (0, 0), 100 across: everything but its legs. */
const CRAB =
  '<path d="M-25-12C-34-18-40-26-38-36C-35-42-27-42-24-37L-30-32L-22-31C-20-25-20-19-19-14ZM25-12C34-18 40-26 38-36C35-42 27-42 24-37L30-32L22-31C20-25 20-19 19-14Z" style="fill:#e8604f;stroke:#c2432f;stroke-width:1.500;stroke-linejoin:round"/>' +
  '<path d="M-31-4C-30-19-15-24 0-24C15-24 30-19 31-4C31 10 16 20 0 20C-16 20-31 10-31-4Z" style="fill:#c2432f"/><path d="M-31-6C-30-20-15-25 0-25C15-25 30-20 31-6C30 7 16 16 0 16C-16 16-30 7-31-6Z" style="fill:#ee7360"/><path d="M-22-12C-14-19-4-20 4-19" style="fill:none;stroke:#ffb09c;stroke-width:4;stroke-linecap:round"/><path d="M-12 4q12 7 24 0" style="fill:none;stroke:#c2432f;stroke-width:1.800;stroke-linecap:round"/>' +
  '<path d="M-8-23V-30M8-23V-30" style="stroke:#c2432f;stroke-width:3"/><circle cx="-8" cy="-32" r="5" style="fill:#fff"/><circle cx="8" cy="-32" r="5" style="fill:#fff"/><circle cx="-8" cy="-33" r="2.600" style="fill:#2c1a1e"/><circle cx="8" cy="-33" r="2.600" style="fill:#2c1a1e"/>';

/** Its legs, two on each side in each of two sets, which step by turns. */
const CRAB_LEGS = [
  'M-26-2L-42-10L-50-2M-20 12L-34 22L-36 32M26 4L44 4L51 14M12 16L22 28L20 36',
  'M-27 4L-44 4L-51 14M-12 16L-22 28L-20 36M26-2L42-10L50-2M20 12L34 22L36 32',
];

/** A crab scuttling sideways along the sand from (x, y), `size` px across, as far as `far` px and back. */
function crabAt(x, y, size, far, secs) {
  const at = ['-54 -48 108 90', { left: '0', top: '0', width: '100%', height: '100%' }];
  /** One set of its legs. */
  const legs = (d, delay) =>
    el(
      'seaside-legs',
      { '--delay': `${delay}s` },
      `<svg viewBox="${at[0]}"><path d="${d}" style="fill:none;stroke:#d9503d;stroke-width:4.500;stroke-linecap:round;stroke-linejoin:round"/></svg>`
    );
  return el(
    'seaside-scuttle',
    {
      left: `${fx(x)}px`,
      top: `${fx(y)}px`,
      width: `${fx(size)}px`,
      height: `${fx((size * 90) / 108)}px`,
      '--far': `${fx(far)}px`,
      '--d': `${secs}s`,
    },
    `<svg viewBox="${at[0]}"><ellipse cx="6" cy="8" rx="42" ry="26" style="fill:#8a6a3c;fill-opacity:.25"/></svg>${legs(CRAB_LEGS[0], 0)}${legs(CRAB_LEGS[1], -0.15)}<svg viewBox="${at[0]}">${CRAB}</svg>`
  );
}

/** A turtle from above, its head to the top, about (0, 0), 100 long: its back flippers and tail, its front flippers, its shell and head. tones: [skin, its spots, shell, the shell's plates]. */
function turtleParts([skin, spots, shell, plates]) {
  const front = `<path d="M-19-17C-33-28-47-26-56-10C-46-14-36-10-24-3ZM19-17C33-28 47-26 56-10C46-14 36-10 24-3Z" style="fill:${skin}"/><path d="M-32-19h.1M-41-17h.1M-29-13h.1M32-19h.1M41-17h.1M29-13h.1" style="stroke:${spots};stroke-width:4;stroke-linecap:round"/>`;
  const back = `<path d="M-17 24C-26 28-30 36-28 44C-20 42-13 36-9 30ZM17 24C26 28 30 36 28 44C20 42 13 36 9 30ZM-3 33L0 42L3 33Z" style="fill:${skin}"/>`;
  const top =
    `<path d="M-7-30C-10-40-8-50 0-51C8-50 10-40 7-30Z" style="fill:${skin}"/><circle cx="-5" cy="-42" r="1.600" style="fill:#1c2a24"/><circle cx="5" cy="-42" r="1.600" style="fill:#1c2a24"/>` +
    `<path d="M0-34C16-34 26-18 26 0C26 18 13 35 0 37C-13 35-26 18-26 0C-26-18-16-34 0-34Z" style="fill:${mix(shell, '#1c2a24', 0.3)}"/><path d="M0-34C15-34 24-18 24-1C24 16 12 32 0 34C-12 32-24 16-24-1C-24-18-15-34 0-34Z" style="fill:${shell}"/>` +
    `<path d="M0-29L8-22L6-12H-6L-8-22ZM-6-9H6L9 0L6 9H-6L-9 0ZM-6 12H6L7 21L0 29L-7 21ZM-10-19L-9-9L-13-1L-21-6C-20-13-16-19-12-22ZM10-19L9-9L13-1L21-6C20-13 16-19 12-22ZM-13 3L-9 12L-10 21C-16 17-20 10-21 1ZM13 3L9 12L10 21C16 17 20 10 21 1Z" style="fill:${plates};stroke:${plates};stroke-width:1.500;stroke-linejoin:round"/>`;
  return [back, front, top];
}

const HATCHLING = turtleParts(['#5a6b62', '#3f4d46', '#6f7f6a', '#8c9b7f']);

const TURTLE = turtleParts(['#6fae8a', '#3f7d62', '#7a6a3f', '#b39a58']);

/** Baby turtles on their way down the sand to the sea from (x, y), `n` of them, each `size` px long; far: [how far across, how far down] they go. */
function hatchlings(r, x, y, n, size, [dx, dy], secs) {
  const turn = 180 - (Math.atan2(dx, dy) * 180) / Math.PI;
  let h = '';
  for (let i = 0; i < n; i++) {
    const [ox, oy] = [
      [0, 0],
      [1.15, -0.75],
      [-0.6, -1.35],
      [0.75, -2.1],
      [-0.35, -2.9],
    ][i].map((v) => size * (v + between(r, -0.12, 0.12)));
    h += el(
      'seaside-wiggle',
      {
        left: `${fx(ox)}px`,
        top: `${fx(oy)}px`,
        width: `${fx(size)}px`,
        height: `${fx(size)}px`,
        '--turn': deg(turn),
        '--delay': `${fx(-i * 0.37)}s`,
      },
      `<svg viewBox="-60 -56 120 112"><ellipse cx="6" cy="6" rx="32" ry="38" style="fill:#8a6a3c;fill-opacity:.25"/>${HATCHLING.join('')}</svg>`
    );
  }
  return el(
    'seaside-hatch',
    {
      left: `${fx(x)}px`,
      top: `${fx(y)}px`,
      '--dx': `${fx(dx)}px`,
      '--dy': `${fx(dy)}px`,
      '--d': `${secs}s`,
    },
    h
  );
}

// The mark of a bare right foot, its toes to the top, about (0, 0), 50 long.
const FOOTPRINT = `M-2.500-13C3.500-15.500 8-12 8.500-6C9 0 6 4.500 6 10.500C7 17 5 24-1 24.500C-7 24.500-8.500 18-7 11C-6 5-8.500 0-8.500-6.500C-8.500-11-6.500-12-2.500-13Z${oval(-5.6, -18.6, 2.9, 3.7, -8)}${oval(-0.2, -20.4, 1.9, 2.5)}${oval(3.6, -19.2, 1.7, 2.2, 10)}${oval(6.6, -17, 1.5, 2, 18)}${oval(8.9, -13.8, 1.3, 1.8, 26)}`;

/** Bare footprints from (x0, y0) to (x1, y1), `size` px long each. */
function footsteps(x0, y0, x1, y1, size) {
  const a = (Math.atan2(x1 - x0, y0 - y1) * 180) / Math.PI;
  const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / (size * 1.25));
  let h = '';
  for (let i = 0; i <= n; i++) {
    const side = i % 2 ? 1 : -1;
    const [x, y] = go(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, a + 90, side * size * 0.24);
    h += `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(a + side * 7)}) scale(${fx((size / 50) * side * 100) / 100} ${fx((size / 50) * 100) / 100})"><path d="${FOOTPRINT}" transform="translate(${side * 1.4} 1.400)" style="fill:#fffaf0;fill-opacity:.8"/><path d="${FOOTPRINT}" style="fill:#c79f66;fill-opacity:.5"/></g>`;
  }
  return h;
}

/** Seaweed washed up at (x, y), about `size` px across. */
function wrack(r, x, y, size, colour) {
  let d = '';
  let bladders = '';
  for (let i = 0; i < 5; i++) {
    const a = between(r, 60, 120) + (i % 2 ? 180 : 0);
    let [px, py] = [x + size * between(r, -0.08, 0.08), y];
    d += `M${fx(px)} ${fx(py)}`;
    for (let k = 0; k < 4; k++) {
      const [mx, my] = go(px, py, a + (k % 2 ? 38 : -38), size * 0.09);
      const [qx, qy] = go(px, py, a + between(r, -12, 12), size * 0.13);
      d += `Q${fx(mx)} ${fx(my)} ${fx(qx)} ${fx(qy)}`;
      [px, py] = [qx, qy];
      if (k % 2) bladders += oval(px, py + size * 0.012, size * 0.018, size * 0.014);
    }
  }
  return `<path d="${d}" transform="translate(${fx(size * 0.02)} ${fx(size * 0.025)})" style="fill:none;stroke:#8a6a3c;stroke-opacity:.25;stroke-width:${fx(size * 0.035)};stroke-linecap:round"/><path d="${d}" style="fill:none;stroke:${colour};stroke-width:${fx(size * 0.032)};stroke-linecap:round"/><path d="${bladders}" style="fill:${mix(colour, '#ffffff', 0.25)}"/>`;
}

/** The front of a wave: how high the water's edge is at x, waving gently, about y = 0 (px). M sets its size. */
function swash(r, M) {
  const list = [
    [0.055, 1.7],
    [0.028, 4.1],
    [0.012, 9.7],
  ].map(([amp, k]) => [M * amp * between(r, 0.7, 1.2), (k * between(r, 0.8, 1.2)) / M, r() * 6.3]);
  return (x) => list.reduce((y, [amp, k, p]) => y + amp * Math.sin(x * k * 2 + p), 0);
}

/** The edge of the sea: water with a lacy band of foam along its top (w x hh; M: what the foam's size is a part of). It can't be seen through from `deep` of the way down. */
function seaEdge(r, w, hh, id, M, deep = 1) {
  const top = M * 0.1;
  const line = swash(r, M);
  let edge = '';
  for (let x = -4; x <= w + 8; x += 8)
    edge += `${edge ? 'L' : 'M'}${x} ${fx(top + line(x) + between(r, -0.8, 0.8))}`;
  // the foam: two white bands with holes in them, like lace: small holes near the edge, and big ones that leave only threads
  /** A band of foam from `from` to `to` px behind the edge, with rows of holes: [how far behind it, half a hole's width, how far apart]. */
  const lace = (from, to, rows) => {
    let d = '';
    for (let x = -4; x <= w + 8; x += 8) d += `${d ? 'L' : 'M'}${x} ${fx(top + line(x) + from)}`;
    for (let x = w + 8; x >= -4; x -= M * 0.035)
      d += `L${fx(x)} ${fx(top + line(x) + to + M * between(r, -0.012, 0.012))}`;
    d += 'Z';
    for (const [back, q, apart] of rows)
      for (let x = apart * r(); x < w + apart; x += apart * between(r, 0.92, 1.12))
        d += oval(
          x,
          top + line(x) + back + M * between(r, -0.003, 0.003),
          q * between(r, 0.85, 1.1),
          q * between(r, 0.68, 0.84),
          between(r, -14, 14)
        );
    return d;
  };
  const near = lace(0, M * 0.046, [
    [M * 0.013, M * 0.0065, M * 0.0185],
    [M * 0.0285, M * 0.0085, M * 0.022],
  ]);
  const far = lace(M * 0.04, M * 0.125, [
    [M * 0.057, M * 0.0165, M * 0.0385],
    [M * 0.086, M * 0.021, M * 0.049],
    [M * 0.118, M * 0.021, M * 0.052],
  ]);
  let bubbles = '';
  for (let i = 0; i < w / 16; i++) {
    const [x, q] = [r() * w, between(r, 0.7, 2)];
    bubbles += oval(x, top + line(x) + M * between(r, 0.12, 0.2), q, q);
  }
  const water = `${edge}V${fx(hh)}H-4Z`;
  return (
    `<svg width="100%" height="100%" viewBox="0 0 ${fx(w)} ${fx(hh)}" preserveAspectRatio="none">` +
    `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8f1ee" stop-opacity=".5"/><stop offset="${fx(deep * 30)}%" stop-color="#79d5d6" stop-opacity=".72"/><stop offset="${fx(deep * 100)}%" stop-color="${deep < 1 ? '#4bb6c4' : '#2a9bb5'}" stop-opacity="${deep < 1 ? 0.86 : 1}"/><stop offset="1" stop-color="#2a9bb5"/></linearGradient></defs>` +
    // (a thin dark line of wet sand and shadow in front of it)
    `<path d="${edge}" transform="translate(0 ${fx(-M * 0.006)})" style="fill:none;stroke:#a87f45;stroke-opacity:.35;stroke-width:${fx(M * 0.012)}"/>` +
    `<path d="${water}" style="fill:url(#${id})"/>` +
    `<g style="fill:#fff;fill-rule:evenodd"><path d="${far}" style="fill-opacity:.34"/><path d="${near}" style="fill-opacity:.72"/></g>` +
    `<path d="${edge}" style="fill:none;stroke:#fff;stroke-width:${fx(Math.max(3, M * 0.011))};stroke-linejoin:round;stroke-linecap:round"/><path d="${bubbles}" style="fill:#fff;fill-opacity:.75"/>` +
    '</svg>'
  );
}

/** The sea itself, W x hh px (M: what the net's size is a part of): deeper and bluer further out, with a net of sunlight wavering in it. */
function openSea(r, W, hh, id, M) {
  let net = '';
  const step = M * 0.085;
  for (let y = -step; y < hh + step; y += step * 0.62) {
    let d = '';
    for (let x = -step; x <= W + step; x += step)
      d += `${d ? 'Q' : 'M'}${d ? `${fx(x - step / 2)} ${fx(y + between(r, -0.42, 0.42) * step)} ` : ''}${fx(x)} ${fx(y + between(r, -0.22, 0.22) * step)}`;
    net += d;
  }
  return (
    `<svg width="100%" height="100%" viewBox="0 0 ${fx(W)} ${fx(hh)}" preserveAspectRatio="none"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fdedb" stop-opacity="0"/><stop offset=".3" stop-color="#5cc7cf" stop-opacity=".9"/><stop offset=".7" stop-color="#38acc2"/><stop offset="1" stop-color="#2a9bb5"/></linearGradient></defs>` +
    `<rect width="${fx(W)}" height="${fx(hh)}" style="fill:url(#${id})"/><path d="${net}" style="fill:none;stroke:#fff;stroke-opacity:.2;stroke-width:${fx(M * 0.006)};stroke-linecap:round"/></svg>`
  );
}

/** Dry sand W x H px, with grains in it, hollows, and patches the wind has rippled (`patches`: how many). */
function drySand(r, W, H, patches) {
  const T = 180; // the grains repeat every so many px
  const M = Math.min(W, H);
  let grains = '';
  for (const c of ['#d8b98a', '#c9a676', '#fff6e2', '#b99868'])
    for (const size of [1.2, 2]) {
      let d = '';
      for (let i = 0; i < 38; i++) d += `M${fx(r() * T)} ${fx(r() * T)}h.1`;
      grains += `<path d="${d}" style="stroke:${c};stroke-width:${size};stroke-opacity:.7;stroke-linecap:round"/>`;
    }
  let hollows = '';
  for (let i = 0; i < patches * 1.6; i++)
    hollows += `<path d="${oval(W * ((i * 0.618 + 0.2) % 1), H * r(), M * between(r, 0.14, 0.3), M * between(r, 0.06, 0.12), between(r, -18, 18))}" style="fill:url(#seaside-hollow${i % 2})"/>`;
  let [light, dark] = ['', ''];
  for (let i = 0; i < patches; i++) {
    const [cx, cy] = [W * ((i * 0.618 + 0.05) % 1), H * ((i + r()) / patches)];
    const [long, gap, slant] = [M * between(r, 0.1, 0.2), M * 0.02, between(r, -0.16, 0.16)];
    const n = 4 + Math.floor(r() * 3);
    for (let k = 0; k < n; k++) {
      // (the lines in the middle of a patch are the longest)
      const half = long * Math.sin(((k + 0.7) / (n + 0.4)) * Math.PI) * between(r, 0.8, 1.1);
      const y = cy + (k - n / 2) * gap;
      let d = '';
      for (let j = 0; j <= 6; j++) {
        const x = cx - half + (half * j) / 3;
        d += `${j ? 'L' : 'M'}${fx(x)} ${fx(y + (x - cx) * slant + Math.sin(j * 1.9 + k + i) * M * 0.0045)}`;
      }
      light += d;
      dark += d;
    }
  }
  return (
    `<defs><pattern id="seaside-grain" width="${T}" height="${T}" patternUnits="userSpaceOnUse">${grains}</pattern>${rad(
      'seaside-hollow0',
      [
        [0, '#e2c08a', 0.4],
        [1, '#e2c08a', 0],
      ]
    )}${rad('seaside-hollow1', [
      [0, '#fffaf0', 0.75],
      [1, '#fffaf0', 0],
    ])}</defs>${hollows}` +
    `<rect width="${fx(W)}" height="${fx(H)}" style="fill:url(#seaside-grain)"/>` +
    `<g style="fill:none;stroke-linecap:round;stroke-linejoin:round"><path d="${dark}" transform="translate(0 ${fx(M * 0.006)})" style="stroke:#d3ac74;stroke-opacity:.34;stroke-width:${fx(M * 0.006)}"/><path d="${light}" style="stroke:#fffaf0;stroke-opacity:.6;stroke-width:${fx(M * 0.0055)}"/></g>`
  );
}

/** The sea across the bottom, `W` px wide, and two waves taking turns to wash up to `shore` px down. H sets how far they go, M how big their foam is. */
function washingWaves(r, W, H, shore, M) {
  const tall = H * 0.3 + M * 0.1;
  let h = el(
    'seaside-deep',
    { top: `${fx(shore + H * 0.055)}px` },
    openSea(r, W, H * 0.25, 'seaside-sea0', M)
  );
  for (let i = 0; i < 2; i++) {
    h += el(
      'seaside-wave',
      {
        top: `${fx(shore - M * 0.1 + H * 0.016 + i * H * 0.03)}px`,
        height: `${fx(tall)}px`,
        '--in': `${fx(-H * (0.07 - i * 0.025))}px`,
        '--out': `${fx(H * 0.06)}px`,
        '--d': '9s',
        '--delay': `${fx(-i * 4.5)}s`,
      },
      seaEdge(r, W, tall, `seaside-sea${i + 1}`, M)
    );
  }
  return h;
}

/** The sun catching the water: a white star of four points. */
const SUN_GLINT =
  '<svg viewBox="-10 -10 20 20"><path d="M0-10C1-2 2-1 10 0 2 1 1 2 0 10-1 2-2 1-10 0-2-1-1-2 0-10Z" style="fill:#fff"/></svg>';

/** Sand the waves have wet, darker, from `y` px down. */
const wetSand = (W, y, h) =>
  `<defs><linearGradient id="seaside-wet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9cf9f" stop-opacity="0"/><stop offset=".25" stop-color="#dcbc86"/><stop offset="1" stop-color="#c9a56c"/></linearGradient></defs>` +
  `<rect y="${fx(y)}" width="${fx(W)}" height="${fx(h)}" style="fill:url(#seaside-wet)"/>`;

/** A gull's footprints, from (x, y) to the right edge W, climbing at angle a; none where `skip(x, y)` says so. M sets their size. */
function gullTracks(x, y, W, a, M, skip = () => false) {
  let tracks = '';
  for (let k = 0; x < W + 10; k++) {
    x += Math.cos(a) * M * 0.035;
    y += Math.sin(a) * M * 0.035;
    const side = k % 2 ? 1 : -1;
    if (skip(x, y)) continue;
    // three toes ahead and a short one behind
    tracks += `<path d="M-.3 0H1.1M0 0 .85-.62M0 0 .85.62" transform="translate(${fx(x)} ${fx(y + side * M * 0.012)}) rotate(${fx((a * 180) / Math.PI + side * 6)}) scale(${fx(M * 0.016)})"/>`;
  }
  return `<g style="stroke:#a88a5c;stroke-opacity:.5;stroke-width:.11;stroke-linecap:round;fill:none">${tracks}</g>`;
}

/** A small fish seen from above, swimming up, about (0, 0), 24 long. */
const FISH_ABOVE =
  '<path d="M0-11C3.500-8 4 1 1.400 7L3.600 12.500L0 10.500L-3.600 12.500L-1.400 7C-4 1-3.500-8 0-11Z" style="fill:#1d7c94"/><path d="M0-9C1.400-6 1.400 2 .4 6H-.4C-1.400 2-1.400-6 0-9Z" style="fill:#8fdfe6"/>';

/** A turtle swimming, seen from above: its front flippers row. */
const swimmingTurtle = () => {
  const [back, front, top] = TURTLE;
  /** One layer of it. */
  const layer = (cls, inner) => `<svg class="${cls}" viewBox="-60 -56 120 112">${inner}</svg>`;
  return (
    layer('', `<ellipse cx="9" cy="11" rx="33" ry="40" style="fill:#0f5a70;fill-opacity:.25"/>${back}`) +
    layer('seaside-row', front) +
    layer('', top)
  );
};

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
const screen = (inner, cls = 'seaside-full') =>
  `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;
/** A small picture as its own element: its top left at (x, y), w wide and h tall, the SVG in a `box` viewBox. */
const sprite = (cls, x, y, w, h, box, inner, vars = {}) =>
  el(
    cls,
    { left: `${fx(x)}px`, top: `${fx(y)}px`, width: `${fx(w)}px`, height: `${fx(h)}px`, ...vars },
    `<svg viewBox="${box}" style="width:100%;height:100%">${inner}</svg>`
  );
/** Two colours ('#rrggbb') mixed: t = 0 is all a, 1 all b. */
function mix(a, b, t) {
  const A = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const B = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `#${A.map((v, i) =>
    Math.round(v + (B[i] - v) * t)
      .toString(16)
      .padStart(2, '0')
  ).join('')}`;
}
/** A round colour gradient for <defs>: its middle at (cx, cy) and its reach r, in parts of the shape. */
const rad = (id, stops, cx = 0.5, cy = 0.5, r = 0.5) =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${gradientStops(stops)}</radialGradient>`;
/** The stops of a gradient: [offset, colour, opacity] each. */
const gradientStops = (stops) =>
  stops
    .map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}"${a < 1 ? ` stop-opacity="${a}"` : ''}/>`)
    .join('');
/** A point `d` away from (x, y) in direction `a` (degrees, 0 is up, clockwise). */
function go(x, y, a, d) {
  return [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];
}

/** One of the things that lie on the sand, in a box of its own `size` px across, turned a little. */
const onSand = (thing, size, turn) =>
  box(size, size, screen(lying(thing, size * 0.49, size * 0.49, size * 0.94, turn)));

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="seaside ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#fbf0da, #f5e3c0 60%, #eed6aa)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'sunshade', name: { en: 'Sunshade', es: 'Sombrilla' }, draw: (s) => sunshade(s) },
  { id: 'crab', name: { en: 'Crab', es: 'Cangrejo' }, draw: (s) => crab(s) },
  { id: 'waves', name: { en: 'Waves', es: 'Olas' }, fills: true, wide: true, draw: (w, h) => waves(w, h) },
  { id: 'sandcastle', name: { en: 'Sandcastle', es: 'Castillo de arena' }, draw: (s) => sandcastle(s) },
  { id: 'scallop', name: { en: 'Scallop shell', es: 'Vieira' }, draw: (s) => scallop(s) },
  { id: 'turtle', name: { en: 'Sea turtle', es: 'Tortuga marina' }, draw: (s) => seaTurtle(s) },
  {
    id: 'baby-turtles',
    name: { en: 'Baby turtles', es: 'Crías de tortuga' },
    fills: true,
    wide: true,
    draw: (w, h) => babyTurtles(w, h),
  },
  { id: 'towel', name: { en: 'Beach towel', es: 'Toalla de playa' }, draw: (s) => towel(s) },
  { id: 'starfish', name: { en: 'Starfish', es: 'Estrella de mar' }, draw: (s) => starfish(s) },
  { id: 'ball', name: { en: 'Beach ball', es: 'Pelota de playa' }, draw: (s) => beachBall(s) },
  { id: 'gull', name: { en: 'Gull', es: 'Gaviota' }, draw: (s) => gull(s) },
  { id: 'bucket', name: { en: 'Bucket and spade', es: 'Cubo y pala' }, draw: (s) => bucketAndSpade(s) },
  {
    id: 'bare-footprints',
    name: { en: 'Footprints', es: 'Huellas' },
    fills: true,
    wide: true,
    draw: (w, h) => bareFootprints(w, h),
  },
  { id: 'whelk', name: { en: 'Whelk', es: 'Caracola' }, draw: (s) => whelk(s) },
  {
    id: 'bottle',
    name: { en: 'Message in a bottle', es: 'Mensaje en una botella' },
    draw: (s) => messageInABottle(s),
  },
  { id: 'ring', name: { en: 'Rubber ring', es: 'Flotador' }, draw: (s) => rubberRing(s) },
  { id: 'sand-dollar', name: { en: 'Sand dollar', es: 'Dólar de arena' }, draw: (s) => sandDollar(s) },
  { id: 'flip-flops', name: { en: 'Flip-flops', es: 'Chanclas' }, draw: (s) => flipFlops(s) },
  {
    id: 'footprints',
    name: { en: 'Gull footprints', es: 'Huellas de gaviota' },
    fills: true,
    wide: true,
    draw: (w, h) => gullFootprints(w, h),
  },
  { id: 'pebbles', name: { en: 'Pebbles', es: 'Guijarros' }, draw: (s) => pebbles(s) },
  { id: 'seaweed', name: { en: 'Seaweed', es: 'Algas' }, draw: (s) => seaweed(s) },
  {
    id: 'sunlit-sea',
    name: { en: 'Sunlit sea', es: 'Mar al sol' },
    fills: true,
    draw: (w, h) => sunlitSea(w, h),
  },
  { id: 'sand', name: { en: 'Rippled sand', es: 'Arena ondulada' }, fills: true, draw: (w, h) => sand(w, h) },
];
