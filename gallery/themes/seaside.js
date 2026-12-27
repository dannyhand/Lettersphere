/*! Seaside, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A wild beach from above: a crab scuttling, baby turtles on their way to the
// water, shells, a message in a bottle, gulls gliding over, and waves with lacy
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
// What's in it: background, win, scallop, whelk, sandDollar, starfish, crab,
// babyTurtles, seaTurtle, messageInABottle, pebbles, gull, waves, sand,
// sunlitSea.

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
 * Seaside: a wild beach from above: a crab, baby turtles on their way to the
 * water, shells, a message in a bottle, and waves taking turns to wash in.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const shore = H * 0.8; // where the waves reach, about
  let art =
    drySand(r, W, shore, Math.round(5 + ((W * H) / (M * M)) * 3)) + wetSand(W, shore - H * 0.1, H * 0.3);

  // ---- the big things: [across, down, size] ----
  const bottle = [W * (wide ? 0.6 : 0.9), H * (wide ? 0.755 : 0.735), M * 0.13];
  const scuttle = [W * (wide ? 0.33 : 0.2), H * (wide ? 0.6 : 0.7), M * (wide ? 0.1 : 0.12)]; // (the crab)
  const nest = [W * (wide ? 0.68 : 0.64), H * (wide ? 0.5 : 0.56)]; // (where the baby turtles set off)
  const big = [
    bottle,
    [scuttle[0] + W * 0.05, scuttle[1] + scuttle[2] * 0.4, scuttle[2] + W * 0.1],
    [nest[0] + M * 0.04, nest[1], M * 0.16],
    [nest[0] + M * 0.06, (nest[1] + shore) / 2, M * 0.16],
  ];
  /** Is (x, y) within `room` px of one of the big things? */
  const taken = (x, y, room) => big.some(([bx, by, size]) => Math.hypot(bx - x, by - y) < size * 0.55 + room);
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
  let h = el('seaside-glow', { background: 'linear-gradient(#fbf0da, #f7e6c5 60%, #f0d9ae)' }) + screen(art);

  // baby turtles going down to the sea, the crab, and the bottle the last tide left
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

/** A bottle with a message in it, lying on its side, about (0, 0), 110 across. */
const BOTTLE =
  '<path d="M-44-15C-50-14-50 14-44 15H14C24 14 27 6 36 5.500H48V-5.500H36C27-6 24-14 14-15Z" transform="translate(4 6)" style="fill:#5a6a4a;fill-opacity:.25"/>' +
  '<path d="M-44-15C-50-14-50 14-44 15H14C24 14 27 6 36 5.500H48V-5.500H36C27-6 24-14 14-15Z" style="fill:#a8dcc0"/><path d="M-37-7C-40-6-40 7-37 8L6 9C9 8 9-7 6-8Z" style="fill:#fff6df"/><path d="M6-8C9-7 9 8 6 9C3 8 3-7 6-8Z" style="fill:#e3cfa4"/><path d="M-20-7.500V8.500" style="stroke:#e8604f;stroke-width:3.500"/>' +
  '<path d="M-44-15C-50-14-50 14-44 15H14C24 14 27 6 36 5.500H48V-5.500H36C27-6 24-14 14-15Z" style="fill:#7fc9a4;fill-opacity:.35;stroke:#5aa583;stroke-width:1.800"/><path d="M-40-10.500H10M36-3H45" style="stroke:#fff;stroke-opacity:.75;stroke-width:2.600;stroke-linecap:round"/><path d="M47-6.500H57V6.500H47Z" style="fill:#c98f55"/><path d="M47 1H57V6.500H47Z" style="fill:#a87238"/>';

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
  { id: 'crab', name: { en: 'Crab', es: 'Cangrejo' }, draw: (s) => crab(s) },
  { id: 'waves', name: { en: 'Waves', es: 'Olas' }, fills: true, wide: true, draw: (w, h) => waves(w, h) },
  { id: 'scallop', name: { en: 'Scallop shell', es: 'Vieira' }, draw: (s) => scallop(s) },
  { id: 'turtle', name: { en: 'Sea turtle', es: 'Tortuga marina' }, draw: (s) => seaTurtle(s) },
  {
    id: 'baby-turtles',
    name: { en: 'Baby turtles', es: 'Crías de tortuga' },
    fills: true,
    wide: true,
    draw: (w, h) => babyTurtles(w, h),
  },
  { id: 'starfish', name: { en: 'Starfish', es: 'Estrella de mar' }, draw: (s) => starfish(s) },
  { id: 'gull', name: { en: 'Gull', es: 'Gaviota' }, draw: (s) => gull(s) },
  { id: 'whelk', name: { en: 'Whelk', es: 'Caracola' }, draw: (s) => whelk(s) },
  {
    id: 'bottle',
    name: { en: 'Message in a bottle', es: 'Mensaje en una botella' },
    draw: (s) => messageInABottle(s),
  },
  { id: 'sand-dollar', name: { en: 'Sand dollar', es: 'Dólar de arena' }, draw: (s) => sandDollar(s) },
  { id: 'pebbles', name: { en: 'Pebbles', es: 'Guijarros' }, draw: (s) => pebbles(s) },
  {
    id: 'sunlit-sea',
    name: { en: 'Sunlit sea', es: 'Mar al sol' },
    fills: true,
    draw: (w, h) => sunlitSea(w, h),
  },
  { id: 'sand', name: { en: 'Rippled sand', es: 'Arena ondulada' }, fills: true, draw: (w, h) => sand(w, h) },
];
