/*! Neon Blue, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A city by the water at night, drawn in neon: towers trimmed with light,
// signs, a great moon, an airship, streams of flying cars, a train crossing the
// bay, and all of it mirrored in the water. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and neon-blue.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="neon-blue.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, neonTower } from './neon-blue.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = neonTower(200, 'spire'); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, neonTower, lookout, sign, cityMoonAt, airship,
// carp, flyingCars, skyline, train.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(36), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="neon-blue neon-blue-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Neon Blue: a city by the water at night: towers trimmed with light, signs, a
 * great moon, an airship and streams of flying cars above, a train crossing the
 * bay, and all of it mirrored in the water.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const water = Math.round(H * (wide ? 0.76 : 0.615));
  const R = wide ? M * 0.2 : Math.min(M * 0.21, H * 0.165);
  let h =
    defs(moonPaint() + bayPaint(water, H)) +
    el('neon-blue-glow', {
      background: `linear-gradient(#01040f, #031433 ${fx((water / H) * 55)}%, #0a3a78 ${fx((water / H) * 100)}%, #020a1c ${fx((water / H) * 100)}%)`,
    });
  // the sky: stars and the moon
  const stars = ['', ''];
  for (let i = 0; i < 70; i++) stars[i % 2] += ring(r() * W, water * 0.7 * r() ** 1.3, between(r, 0.4, 1));
  const moon = [W * (wide ? 0.74 : 0.73), H * (wide ? 0.27 : 0.2)];
  h += pane(
    W,
    0,
    water,
    `<path d="${stars[0]}" style="fill:#dff4ff;fill-opacity:.7"/><path d="${stars[1]}" style="fill:#9fd4ff;fill-opacity:.4"/><g transform="translate(${moon.map(fx).join(' ')})">${cityMoon(R)}</g>`
  );
  // an airship going by, high enough for the towers
  const ship = M * (wide ? 0.24 : 0.3);
  h += sprite(
    'neon-blue-airship',
    0,
    wide ? H * 0.13 : H * 0.25 - ship * 0.42,
    ship,
    ship * 0.45,
    '-53 -20 113 45',
    AIRSHIP,
    {
      '--from': `${fx(W + ship * 0.3)}px`,
      '--to': `${fx(-ship * 1.3)}px`,
      '--rs': `${fx(W * (wide ? 0.12 : 0.05))}px`, // where it rests if motion is reduced
    }
  );
  h += '<div class="neon-blue-oversky"></div>'; // (the win's searchlights go here)
  // the towers: a far row in the haze, then the near one, higher towards the sides
  const cell = Math.max(4, M * (wide ? 0.0095 : 0.0125));
  const far = cityRow(r, -8, W + 8, water, {
    w: wide ? [M * 0.04, M * 0.075] : [M * 0.05, M * 0.1],
    h: wide ? [H * 0.2, H * 0.47] : [H * 0.16, H * 0.34],
    lit: 0.16,
    fill: '#0c3468',
    edge: 0.28,
    cell: cell * 0.8,
  });
  const near = cityRow(r, -14, W + 14, water, {
    w: wide ? [M * 0.065, M * 0.115] : [M * 0.085, M * 0.16],
    h: wide ? [H * 0.16, H * 0.38] : [H * 0.13, H * 0.3],
    middle: 0.62,
    lit: 0.34,
    fill: '#04122e',
    edge: 0.85,
    cell,
  });
  const landmark = [W * (wide ? 0.38 : 0.36), H * (wide ? 0.5 : 0.36)]; // (its x, and how high it is)
  // the signs, each on the front of a tower
  const names = Object.keys(SIGNS);
  const s = M * (wide ? 0.052 : 0.082);
  const plates = near.towers
    .filter(([x, w, tall]) => w > s * 1.12 && tall > s * 2 && x > 0 && x + w < W)
    .filter((_, i, all) => all.length < 8 || i % 2 === 0)
    .map(([x, w, tall]) => [x + w / 2, water - tall * between(r, 0.42, 0.62)]);
  const signs = plates
    .map(([x, y], i) => neonSign(names[(i * 3) % names.length], x, y, s, i % 2 ? TEAL : SKY_BLUE))
    .join('');
  // the windows for the win to light: not the ones behind a sign
  /** Is this window in sight? */
  const seen = ([x, y, w, h]) =>
    !plates.some(
      ([sx, sy]) =>
        x + w > sx - s / 2 - 1 && x < sx + s / 2 + 1 && y + h > sy - s / 2 - 1 && y < sy + s / 2 + 1
    );
  layout.neonBlue = { water, M, wide, windows: near.windows.filter(seen) };
  // the beam that the train runs along, on its legs in the water
  const rail = water - Math.max(14, H * 0.03);
  let legs = '';
  for (let x = W * 0.06; x < W; x += Math.max(70, M * 0.2)) legs += `M${fx(x)} ${fx(rail)}V${fx(water)}`;
  const railway = `<path d="${legs}" style="fill:none;stroke:#03102b;stroke-width:5"/><path d="${legs}" style="fill:none;stroke:${SKY_BLUE};stroke-opacity:.5;stroke-width:1"/><path d="M0 ${fx(rail + 2)}H${W}" style="fill:none;stroke:#03102b;stroke-width:5"/><path d="M0 ${fx(rail)}H${W}M0 ${fx(rail + 4)}H${W}" style="fill:none;stroke:${SKY_BLUE};stroke-width:1"/>`;
  const city =
    far.art +
    `<path d="M0 ${fx(water * 0.45)}H${W}V${fx(water)}H0Z" style="fill:url(#neon-blue-haze)"/><g transform="translate(${fx(landmark[0])} ${fx(water)})">${deckTower(landmark[1])}</g>` +
    near.art +
    signs +
    railway;
  h += stays(pane(W, water * 0.2, water, `<g id="neon-blue-city">${city}</g>`));
  h += '<div class="neon-blue-oncity"></div>'; // (and the lights that come on)
  // the lamps on top of the tallest towers, blinking
  [...near.towers]
    .sort((a, b) => b[2] - a[2])
    .slice(0, 3)
    .forEach(([, , , [x, y]], i) => {
      h += sprite(
        'neon-blue-twinkle',
        x - 5,
        y - 5,
        10,
        10,
        '-5 -5 10 10',
        `<circle r="5" style="fill:#ff4d6d;fill-opacity:.3"/><circle r="2" style="fill:#ff9aac"/>`,
        {
          '--d': '3s',
          '--delay': `${-i}s`,
        }
      );
    });
  // flying cars, one stream each way
  h += carStream(r, W, H * (wide ? 0.4 : 0.375), 1, SKY_BLUE, M * 0.16, M * 0.045, wide ? 46 : 26);
  h += carStream(r, W, H * (wide ? 0.45 : 0.405), -1, TEAL, M * 0.21, M * 0.045, wide ? 38 : 21);
  // the same upside down in the water, with ripples across it
  h += pane(
    W,
    water,
    H,
    `<use href="#neon-blue-city" transform="translate(0 ${fx(water * 1.8)}) scale(1 -.8)" style="opacity:.55"/><path d="M0 ${fx(water)}H${W}V${H}H0Z" style="fill:url(#neon-blue-deep)"/>${tube(`M0 ${fx(water)}H${W}`, SKY_BLUE, 1.4, 0.8)}`
  );
  // the train, and the same in the water
  const train = Math.max(120, M * (wide ? 0.28 : 0.36));
  const off = {
    '--from': `${fx(-train * 1.4)}px`,
    '--to': `${fx(W + train * 0.2)}px`,
    '--rs': `${fx(W * 0.4)}px`,
  };
  h += sprite(
    'neon-blue-train',
    0,
    rail - train * 0.118,
    train * 1.32,
    train * 0.12,
    '-61 -14.200 158.400 14.400',
    MONORAIL,
    off
  );
  h += sprite(
    'neon-blue-train neon-blue-mirrored',
    0,
    water + (water - rail) * 0.8,
    train * 1.32,
    train * 0.12,
    '-61 -.2 158.400 14.400',
    `<g transform="scale(1 -1)">${MONORAIL}</g>`,
    off
  );
  for (const i of [0, 1])
    h += sprite(
      'neon-blue-ripple',
      -W * 0.05,
      water,
      W * 1.1,
      H - water,
      `${fx(-W * 0.05)} ${fx(water)} ${fx(W * 1.1)} ${fx(H - water)}`,
      `<path d="${ripples(r, W, water, H)}" style="fill:none;stroke:${i ? '#2aa6ff' : '#010714'};stroke-opacity:${i ? 0.2 : 0.6};stroke-width:${i ? 1 : 2.2}"/>`,
      { '--d': `${i ? 11 : 15}s`, '--dx': `${i ? 2.4 : -2.4}%`, '--delay': `${-i * 4}s` }
    );
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The city lights up
 * window by window, searchlights sweep the sky, and a great carp made of light
 * swims over the towers.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.neon-blue-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 5);
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
  // The win's pieces come in lots, as some go behind things in the scene. These
  // are the places of the first ones; what's left goes on top of it all.
  const places = ['.neon-blue-oversky', '.neon-blue-oncity'];
  const layers = drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight).map((lot, i) => {
    // (one lot, in a layer of its own at its place)
    const layer = document.createElement('div');
    layer.className = 'neon-blue-win';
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
 * Win: the city lights up window by window, searchlights sweep the sky, and a
 * great carp made of light swims over the towers. In three lots: behind the
 * towers, on them, and in front.
 */
function drawWin(r, W, H) {
  const { water, M, wide, windows } = layout.neonBlue;
  let sky = defs(
    `<linearGradient id="neon-blue-search" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${PALE}" stop-opacity=".75"/><stop offset="1" stop-color="${SKY_BLUE}" stop-opacity="0"/></linearGradient>${carpPaint()}`
  );
  // the searchlights
  const long = water * 1.05;
  for (const [i, x] of (wide ? [0.1, 0.3, 0.55, 0.9] : [0.12, 0.5, 0.9]).entries()) {
    const w = M * 0.3;
    sky += sprite(
      'neon-blue-search',
      W * x - w / 2,
      water - long,
      w,
      long,
      '0 0 100 100" preserveAspectRatio="none',
      '<path d="M48 100L0 0H100L52 100Z" style="fill:url(#neon-blue-search)"/>',
      { '--a': deg(i % 2 ? 24 : -24), '--d': `${fx(between(r, 1.7, 2.3))}s` }
    );
  }
  // the windows, from left to right (on a huge screen only some of them, to keep it light)
  const step = Math.ceil(windows.length / 1500);
  const lights = litShapes(
    windows
      .filter((_, i) => i % step === 0)
      .map(([x, y, w, h]) => [
        [
          [x, y],
          [x + w, y],
          [x + w, y + h],
          [x, y + h],
        ],
        x / W,
        r() < 0.6 ? PALE : r() < 0.5 ? SKY_BLUE : TEAL,
      ]),
    W,
    H,
    { secs: 1.6, o: 1, dur: 2.2 }
  );
  // the carp, and its light in the water
  const w = M * (wide ? 0.62 : 0.86);
  const y = H * (wide ? 0.3 : 0.24);
  const swim = { '--from': `${fx(W + w * 0.55)}px`, '--to': `${fx(-w * 0.6)}px` };
  const carp =
    el('neon-blue-swim', { left: 0, top: `${fx(y)}px`, ...swim }, swimmingCarp(w)) +
    el(
      'neon-blue-swim neon-blue-mirrored',
      { left: 0, top: `${fx(water + (water - y) * 0.55)}px`, ...swim },
      `<svg style="left:${fx(-w / 2)}px;top:${fx(-w * 0.23)}px;width:${fx(w)}px;height:${fx(w * 0.46)}px" viewBox="-125 -59.800 260 119.600"><use href="#neon-blue-carp" transform="scale(1 -1)"/></svg>`
    );
  return [sky, lights, carp];
}

// ---------------- one thing at a time ----------------

/** One of the city's towers, `size` px tall. kind: 'block', 'steps', 'spire', 'dome', 'slant' or 'rings'; colour: its windows' and edges' light. */
export function neonTower(size, kind = 'spire', colour = PALE) {
  const [w, h] = [size * 0.38, size * (kind === 'slant' ? 0.86 : 0.67)]; // (the others have a mast on top)
  const { body, trims, panes } = TOWERS[kind](w, h);
  const r = seeded(kind.length + kind.charCodeAt(0));
  // its windows in three lots, which go on and off in turn
  const lots = ['', '', ''];
  const cell = size * 0.052;
  for (const [x, y, pw, ph] of panes) {
    const across = Math.max(1, Math.floor(pw / cell));
    const gap = pw / across;
    for (let j = 0; j < Math.floor(ph / (cell * 1.25)); j++)
      for (let i = 0; i < across; i++)
        if (r() < 0.62)
          lots[Math.floor(r() * 3)] +=
            `M${fx(x + i * gap + gap * 0.18)} ${fx(y + j * cell * 1.25)}h${fx(gap * 0.64)}v${fx(cell * 0.7)}h${fx(-gap * 0.64)}Z`;
  }
  /** Something in the tower's own place. */
  const at = (inner) => `<g transform="translate(${fx((size - w) / 2)} ${fx(size * 0.97)})">${inner}</g>`;
  return box(
    size,
    size,
    screen(
      at(
        `<path d="${body}" style="fill:#04122e"/><path d="${lots[0]}" style="fill:${colour};fill-opacity:.8"/>${tube(trims, SKY_BLUE, Math.max(0.8, size * 0.006))}`
      )
    ) +
      lots
        .slice(1)
        .map((d, i) =>
          el(
            'neon-blue-lamps',
            { inset: '0', '--d': `${7 + i * 4}s`, '--delay': `${-i * 5}s` },
            screen(at(`<path d="${d}" style="fill:${colour};fill-opacity:.8"/>`))
          )
        )
        .join('')
  );
}

/** The tall tower with a round deck, `size` px tall. */
export const lookout = (size) =>
  box(
    size,
    size,
    screen(`<g transform="translate(${fx(size / 2)} ${fx(size * 0.98)})">${deckTower(size * 0.95)}</g>`) +
      sprite(
        'neon-blue-twinkle',
        size / 2 - size * 0.04,
        0,
        size * 0.08,
        size * 0.08,
        '-5 -5 10 10',
        '<circle r="5" style="fill:#ff4d6d;fill-opacity:.3"/><circle r="2" style="fill:#ff9aac"/>',
        {
          '--d': '3s',
          '--delay': '0s',
        }
      )
  );

/** A neon sign, `size` px across, that buzzes now and then. name: 'fish', 'bowl', 'cup', 'umbrella', 'star', 'bolt', 'moon' or 'note'. */
export const sign = (size, name = 'fish', colour = TEAL) =>
  box(
    size,
    size,
    el(
      'neon-blue-buzz',
      { inset: '0', '--delay': `${-name.length * 2}s` },
      screen(neonSign(name, size / 2, size / 2, size * 0.86, colour))
    )
  );

/** The moon over the city, `size` px across. */
export const cityMoonAt = (size) =>
  box(
    size,
    size,
    defs(moonPaint()) +
      screen(`<g transform="translate(${fx(size / 2)} ${fx(size / 2)})">${cityMoon(size * 0.36)}</g>`)
  );

/** The airship, `size` px long, floating on the spot. */
export const airship = (size) =>
  box(
    size,
    size,
    sprite(
      'neon-blue-float',
      size * 0.02,
      size * 0.31,
      size * 0.96,
      size * 0.382,
      '-53 -20 113 45',
      AIRSHIP,
      { '--dx': `${fx(size * 0.02)}px`, '--dy': `${fx(-size * 0.04)}px`, '--d': '4s', '--delay': '0s' }
    )
  );

/** The carp made of light, swimming on the spot, in a box of `w` x `h` px. */
export function carp(w, h) {
  const r = seeded(6);
  const size = Math.min(w * 0.92, h * 1.9);
  let stars = '';
  for (let i = 0; i < 30 + (w * h) / 2500; i++) stars += ring(r() * w, r() * h, between(r, 0.4, 1.1));
  return box(
    w,
    h,
    defs(carpPaint()) +
      el('neon-blue-glow', { background: 'linear-gradient(#01040f, #0a2f66)' }) +
      screen(`<path d="${stars}" style="fill:#c4ecff;fill-opacity:.45"/>`) +
      `<div class="neon-blue-school" style="left:${fx(w / 2)}px;top:${fx(h / 2)}px">${swimmingCarp(size)}</div>`,
    'neon-blue-cut'
  );
}

/** Streams of flying cars going both ways, filling a box of `w` x `h` px. */
export function flyingCars(w, h) {
  const r = seeded(12);
  const m = Math.min(w, h);
  let out = '';
  const rows = Math.max(3, Math.round(h / (m * 0.2)));
  for (let i = 0; i < rows; i++) {
    const near = (i + 1) / rows; // (the lower ones are nearer, and go faster)
    out += carStream(
      r,
      w,
      h * (0.12 + (0.78 * i) / (rows - 1)),
      i % 2 ? -1 : 1,
      i % 2 ? TEAL : SKY_BLUE,
      m * (0.2 + 0.25 * near),
      m * (0.05 + 0.13 * near),
      16 - 9 * near
    );
  }
  return box(
    w,
    h,
    el('neon-blue-glow', { background: 'linear-gradient(#01040f, #0a3a78)' }) + out,
    'neon-blue-cut'
  );
}

/** The city and its light in the water, filling a box of `w` x `h` px. */
export function skyline(w, h) {
  const r = seeded(21);
  const water = Math.round(h * 0.68);
  const M = Math.min(w, h * 1.7);
  const far = cityRow(r, -8, w + 8, water, {
    w: [M * 0.05, M * 0.09],
    h: [h * 0.28, h * 0.56],
    lit: 0.16,
    fill: '#0c3468',
    edge: 0.28,
    cell: M * 0.011,
  });
  const near = cityRow(r, -14, w + 14, water, {
    w: [M * 0.08, M * 0.14],
    h: [h * 0.18, h * 0.42],
    middle: 0.62,
    lit: 0.34,
    fill: '#04122e',
    edge: 0.85,
    cell: M * 0.014,
  });
  const out = `${far.art}<path d="M0 ${fx(water * 0.45)}H${fx(w)}V${fx(water)}H0Z" style="fill:url(#neon-blue-haze)"/>${near.art}`;
  return box(
    w,
    h,
    defs(bayPaint(water, h)) +
      el('neon-blue-glow', { background: 'linear-gradient(#01040f, #0a3a78 68%, #020a1c 68%)' }) +
      pane(w, 0, water, `<g id="neon-blue-city">${out}</g>`) +
      pane(
        w,
        water,
        h,
        `<use href="#neon-blue-city" transform="translate(0 ${fx(water * 1.8)}) scale(1 -.8)" style="opacity:.55"/><path d="M0 ${fx(water)}H${fx(w)}V${fx(h)}H0Z" style="fill:url(#neon-blue-deep)"/>${tube(`M0 ${fx(water)}H${fx(w)}`, SKY_BLUE, 1.4, 0.8)}`
      ) +
      sprite(
        'neon-blue-ripple',
        -w * 0.05,
        water,
        w * 1.1,
        h - water,
        `${fx(-w * 0.05)} ${fx(water)} ${fx(w * 1.1)} ${fx(h - water)}`,
        `<path d="${ripples(r, w, water, h)}" style="fill:none;stroke:#010714;stroke-opacity:.6;stroke-width:2.2"/>`,
        { '--d': '13s', '--dx': '2.4%', '--delay': '0s' }
      ),
    'neon-blue-cut'
  );
}

/** The train crossing the water on its beam, again and again, filling a box of `w` x `h` px. */
export function train(w, h) {
  const r = seeded(4);
  const long = Math.min(w * 0.72, h * 2.2);
  const rail = h * 0.52;
  const water = rail + long * 0.13;
  let legs = '';
  for (let x = w * 0.08; x < w; x += long * 0.42) legs += `M${fx(x)} ${fx(rail)}V${fx(water)}`;
  const k = long / 158.4; // (how much bigger than its drawing)
  const off = {
    '--from': `${fx(-long * 1.1)}px`,
    '--to': `${fx(w + long * 0.1)}px`,
    '--rs': `${fx((w - long) * 0.4)}px`,
  };
  const beam = `<path d="${legs}" style="fill:none;stroke:#03102b;stroke-width:${fx(k * 5)}"/><path d="${legs}" style="fill:none;stroke:${SKY_BLUE};stroke-opacity:.5;stroke-width:1"/><path d="M0 ${fx(rail + k * 2.4)}H${fx(w)}" style="fill:none;stroke:#03102b;stroke-width:${fx(k * 4.8)}"/><path d="M0 ${fx(rail)}H${fx(w)}M0 ${fx(rail + k * 4.8)}H${fx(w)}" style="fill:none;stroke:${SKY_BLUE};stroke-width:1.2"/>`;
  return box(
    w,
    h,
    defs(bayPaint(water, h)) +
      el('neon-blue-glow', {
        background: `linear-gradient(#01040f, #0a3a78 ${fx((water / h) * 100)}%, #020a1c ${fx((water / h) * 100)}%)`,
      }) +
      pane(
        w,
        0,
        h,
        `<g id="neon-blue-beam">${beam}</g><use href="#neon-blue-beam" transform="translate(0 ${fx(water * 2)}) scale(1 -1)" style="opacity:.3"/>`
      ) +
      sprite(
        'neon-blue-train',
        0,
        rail - k * 14.2,
        long,
        k * 14.4,
        '-61 -14.200 158.400 14.400',
        MONORAIL,
        off
      ) +
      sprite(
        'neon-blue-train neon-blue-mirrored',
        0,
        water * 2 - rail - k * 0.2,
        long,
        k * 14.4,
        '-61 -.2 158.400 14.400',
        `<g transform="scale(1 -1)">${MONORAIL}</g>`,
        off
      ) +
      pane(
        w,
        water,
        h,
        `<path d="M0 ${fx(water)}H${fx(w)}V${fx(h)}H0Z" style="fill:url(#neon-blue-deep)"/>${tube(`M0 ${fx(water)}H${fx(w)}`, SKY_BLUE, 1.4, 0.8)}<path d="${ripples(r, w, water, h)}" style="fill:none;stroke:#2aa6ff;stroke-opacity:.25;stroke-width:1.2"/>`
      ),
    'neon-blue-cut'
  );
}

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

/** A neon tube that follows the line `d`: the light in it, nearly white, and its glow in `colour`. w: how thick it is; o: how bright (0 to 1). */
function tube(d, colour, w, o = 1) {
  return [
    [colour, 0.09, w * 8],
    [colour, 0.2, w * 4.2],
    [colour, 0.55, w * 2],
    [mix(colour, '#ffffff', 0.62), 1, w],
  ]
    .map(
      ([c, a, k]) =>
        `<path d="${d}" style="fill:none;stroke:${c};stroke-opacity:${fx(a * o)};stroke-width:${fx(k)};stroke-linecap:round;stroke-linejoin:round"/>`
    )
    .join('');
}

/** A still picture right across a place W wide, from the height `top` down to `bottom` (px). */
const pane = (W, top, bottom, inner) =>
  `<svg style="position:absolute;left:0;top:${fx(top)}px;width:${fx(W)}px;height:${fx(bottom - top)}px" viewBox="0 ${fx(top)} ${fx(W)} ${fx(bottom - top)}">${inner}</svg>`;

const SKY_BLUE = '#1fb4ff';

const TEAL = '#00ffc8';

const PALE = '#c4ecff';

/**
 * The towers of the city, each w px wide and h high with its foot's left end at
 * (0, 0): body is its outline; trims, the lines of light along its edges;
 * panes, where it has windows ([x, y, width, height] each); tip, the end of its
 * mast.
 */
const TOWERS = {
  // a plain block with a mast
  block: (w, h) => ({
    body: `M0 0V${fx(-h)}H${fx(w)}V0Z`,
    trims: `M0 0V${fx(-h)}H${fx(w)}V0M${fx(w * 0.3)} ${fx(-h)}v${fx(-w * 0.16)}h${fx(w * 0.3)}v${fx(w * 0.16)}M${fx(w * 0.72)} ${fx(-h)}v${fx(-w * 0.6)}`,
    panes: [[w * 0.12, -h + w * 0.14, w * 0.76, h - w * 0.2]],
    tip: [w * 0.72, -h - w * 0.6],
  }),
  // three steps up to a mast
  steps: (w, h) => ({
    body: `M0 0V${fx(-h * 0.6)}H${fx(w * 0.14)}V${fx(-h * 0.84)}H${fx(w * 0.3)}V${fx(-h)}H${fx(w * 0.7)}V${fx(-h * 0.84)}H${fx(w * 0.86)}V${fx(-h * 0.6)}H${fx(w)}V0Z`,
    trims: `M0 0V${fx(-h * 0.6)}H${fx(w * 0.14)}V${fx(-h * 0.84)}H${fx(w * 0.3)}V${fx(-h)}H${fx(w * 0.7)}V${fx(-h * 0.84)}H${fx(w * 0.86)}V${fx(-h * 0.6)}H${fx(w)}V0M${fx(w * 0.5)} ${fx(-h)}v${fx(-w * 0.7)}`,
    panes: [
      [w * 0.12, -h * 0.57, w * 0.76, h * 0.55],
      [w * 0.24, -h * 0.82, w * 0.52, h * 0.22],
      [w * 0.38, -h * 0.98, w * 0.24, h * 0.13],
    ],
    tip: [w / 2, -h - w * 0.7],
  }),
  // a pointed top, its edges lit
  spire: (w, h) => ({
    body: `M0 0V${fx(-h * 0.7)}L${fx(w / 2)} ${fx(-h)}L${fx(w)} ${fx(-h * 0.7)}V0Z`,
    trims: `M0 0V${fx(-h * 0.7)}L${fx(w / 2)} ${fx(-h)}L${fx(w)} ${fx(-h * 0.7)}V0M0 ${fx(-h * 0.7)}H${fx(w)}M${fx(w / 2)} ${fx(-h * 0.7)}V${fx(-h - w * 0.5)}M${fx(w * 0.25)} ${fx(-h * 0.7)}L${fx(w / 2)} ${fx(-h)}L${fx(w * 0.75)} ${fx(-h * 0.7)}`,
    panes: [[w * 0.12, -h * 0.67, w * 0.76, h * 0.65]],
    tip: [w / 2, -h - w * 0.5],
  }),
  // a dome
  dome: (w, h) => ({
    body: `M0 0V${fx(-h + w * 0.5)}A${fx(w / 2)} ${fx(w / 2)} 0 0 1 ${fx(w)} ${fx(-h + w * 0.5)}V0Z`,
    trims: `M0 0V${fx(-h + w * 0.5)}A${fx(w / 2)} ${fx(w / 2)} 0 0 1 ${fx(w)} ${fx(-h + w * 0.5)}V0M0 ${fx(-h + w * 0.5)}H${fx(w)}M${fx(w * 0.25)} ${fx(-h + w * 0.5)}Q${fx(w * 0.27)} ${fx(-h + w * 0.16)} ${fx(w / 2)} ${fx(-h)}Q${fx(w * 0.73)} ${fx(-h + w * 0.16)} ${fx(w * 0.75)} ${fx(-h + w * 0.5)}M${fx(w / 2)} ${fx(-h)}v${fx(-w * 0.35)}`,
    panes: [[w * 0.12, -h + w * 0.6, w * 0.76, h - w * 0.66]],
    tip: [w / 2, -h - w * 0.35],
  }),
  // a slanting roof
  slant: (w, h) => ({
    body: `M0 0V${fx(-h)}L${fx(w)} ${fx(-h + w * 0.7)}V0Z`,
    trims: `M0 0V${fx(-h)}L${fx(w)} ${fx(-h + w * 0.7)}V0M${fx(w * 0.12)} ${fx(-h + w * 0.26)}L${fx(w * 0.88)} ${fx(-h + w * 0.79)}`,
    panes: [[w * 0.12, -h + w * 0.94, w * 0.76, h - w]],
    tip: [0, -h],
  }),
  // a round tower with rings round its top
  rings: (w, h) => ({
    body: `M${fx(w * 0.1)} 0V${fx(-h)}H${fx(w * 0.9)}V0Z`,
    trims: `M${fx(w * 0.1)} 0V${fx(-h)}M${fx(w * 0.9)} ${fx(-h)}V0M${fx(w * 0.5)} ${fx(-h)}v${fx(-w * 0.5)}${[0, 0.17, 0.34].map((k) => `M0 ${fx(-h + w * k)}H${fx(w)}`).join('')}`,
    panes: [[w * 0.2, -h + w * 0.5, w * 0.6, h - w * 0.56]],
    tip: [w * 0.5, -h - w * 0.5],
  }),
};

/** A tall thin tower with a round deck near its top, its foot at (0, 0), h px high. */
function deckTower(h) {
  const w = h * 0.1;
  const y = -h * 0.74;
  const legs = `M${fx(-w * 0.75)} 0Q${fx(-w * 0.16)} ${fx(y * 0.5)} ${fx(-w * 0.14)} ${fx(y)}M${fx(w * 0.14)} ${fx(y)}Q${fx(w * 0.16)} ${fx(y * 0.5)} ${fx(w * 0.75)} 0`;
  const solid = `M${fx(-w * 0.75)} 0Q${fx(-w * 0.16)} ${fx(y * 0.5)} ${fx(-w * 0.14)} ${fx(y)}H${fx(w * 0.14)}Q${fx(w * 0.16)} ${fx(y * 0.5)} ${fx(w * 0.75)} 0Z`;
  const deck = `M${fx(-w * 0.3)} ${fx(y)}L${fx(-w * 1.05)} ${fx(y - w * 0.42)}Q0 ${fx(y - w * 1.5)} ${fx(w * 1.05)} ${fx(y - w * 0.42)}L${fx(w * 0.3)} ${fx(y)}Z`;
  const mast = `M${fx(-w * 0.12)} ${fx(y - w * 0.95)}L0 ${fx(-h)}L${fx(w * 0.12)} ${fx(y - w * 0.95)}`;
  let braces = '';
  for (let i = 1; i < 9; i++) {
    const t = i / 9;
    const half = w * (0.75 * (1 - t) ** 2 + 0.32 * t * (1 - t) + 0.14 * t * t);
    braces += `M${fx(-half)} ${fx(y * t)}H${fx(half)}`;
  }
  return (
    `<path d="${solid}${deck}${mast}Z" style="fill:#04122e"/><path d="${braces}" style="fill:none;stroke:${SKY_BLUE};stroke-opacity:.6;stroke-width:1"/>` +
    tube(legs + mast, SKY_BLUE, 1) +
    tube(`${deck}M${fx(-w * 0.78)} ${fx(y - w * 0.62)}H${fx(w * 0.78)}`, TEAL, 1.1)
  );
}

/** The pictures on the city's neon signs, each about (0, 0) and 20 across, as lines. */
const SIGNS = {
  fish: 'M-9 0Q-3-7 4 0Q-3 7-9 0ZM4 0L9-4.500Q7.500 0 9 4.500ZM-5-1V-.9M-1.500-3Q.8 0-1.500 3',
  bowl: 'M-9-1H9Q8 7 3 7.500H-3Q-8 7-9-1ZM-4-4Q-5.500-6-4-8M0-4Q-1.500-6 0-8M4-4Q2.500-6 4-8',
  cup: 'M-7-3H5V2Q5 8-1 8Q-7 8-7 2ZM5-1Q10-1.500 9 2Q8.500 4.500 4.500 4.500M-3-5.500Q-4.500-7.500-3-9.500M1-5.500Q-.5-7.500 1-9.500',
  umbrella:
    'M-9 0Q-8-8 0-8.500Q8-8 9 0Q6-2.500 4.500 0Q2-2.500 0 0Q-2-2.500-4.500 0Q-6-2.500-9 0ZM0 0V6.500Q0 9-2 9Q-4 9-4 7',
  star: 'M0-9L2.600-3L9-2.700L4 1.500L5.700 8L0 4.300L-5.700 8L-4 1.500L-9-2.700L-2.600-3Z',
  bolt: 'M2-9L-6 1.500H-.5L-2 9L6-2H.5Z',
  moon: 'M3-8.500A8.700 8.700 0 1 0 8.500 4A7 7 0 0 1 3-8.500Z',
  note: 'M-3 6V-7L6-8.500V4M-3 6a2.700 2.300 0 1 1-5.400 0a2.700 2.300 0 1 1 5.400 0M6 4a2.700 2.300 0 1 1-5.400 0a2.700 2.300 0 1 1 5.400 0M-3-3.500L6-5',
};

/** A neon sign with a picture on it (a name in SIGNS), its middle at (x, y) and s px across. */
const neonSign = (name, x, y, s, colour) =>
  `<g transform="translate(${fx(x)} ${fx(y)}) scale(${fx(s / 28)})"><rect x="-14" y="-14" width="28" height="28" rx="4" style="fill:#020816;fill-opacity:.9"/><rect x="-14" y="-14" width="28" height="28" rx="4" style="fill:none;stroke:${colour};stroke-opacity:.55;stroke-width:.9"/>${tube(SIGNS[name], colour, 1.2)}</g>`;

/**
 * A row of towers from x0 to x1, their feet at the height `foot`. w: [the
 * narrowest, the widest], h: [the lowest, the highest], in px; middle: how high
 * they are in the middle of the row, next to its ends (1: the same); lit: the
 * share of the windows that are lit; fill: the towers' colour; edge: how bright
 * their edges are; cell: how big a window is. Returns { art, windows: every
 * window as [x, y, width, height], towers: [its left edge, width, height, the
 * end of its mast] each }.
 */
function cityRow(r, x0, x1, foot, { w: [w0, w1], h: [h0, h1], middle = 1, lit, fill, edge, cell }) {
  const kinds = Object.keys(TOWERS);
  const windows = [];
  const towers = [];
  const light = { [PALE]: '', [SKY_BLUE]: '', [TEAL]: '' };
  let body = '';
  let trims = '';
  let last = -1;
  for (let x = x0; x < x1;) {
    const w = between(r, w0, w1);
    const side = Math.abs((x + w / 2 - x0) / (x1 - x0) - 0.5) * 2; // (0 in the middle, 1 at the ends)
    const h = Math.max(w * 1.3, between(r, h0, h1) * (middle + (1 - middle) * side));
    let k = Math.floor(r() * kinds.length);
    if (k === last) k = (k + 1) % kinds.length; // (no two the same side by side)
    last = k;
    const tower = TOWERS[kinds[k]](w, h);
    const at = `transform="translate(${fx(x)} ${fx(foot)})"`;
    body += `<path ${at} d="${tower.body}"/>`;
    trims += `<path ${at} d="${tower.trims}"/>`;
    // its windows: small squares, long rows, or tall strips
    const kind = r();
    const [cw, ch] =
      kind < 0.5 ? [cell, cell * 1.3] : kind < 0.8 ? [cell * 2.4, cell * 1.1] : [cell * 0.9, cell * 3];
    const colour = [PALE, SKY_BLUE, TEAL][Math.floor(r() * 3)];
    for (const [px, py, pw, ph] of tower.panes) {
      const across = Math.max(1, Math.floor(pw / cw));
      const gap = pw / across;
      for (let j = 0; j < Math.floor(ph / ch); j++)
        for (let i = 0; i < across; i++) {
          const pane = [x + px + i * gap + gap * 0.18, foot + py + j * ch, gap * 0.64, ch * 0.56];
          windows.push(pane);
          if (r() < lit)
            light[r() < 0.75 ? colour : PALE] +=
              `M${fx(pane[0])} ${fx(pane[1])}h${fx(pane[2])}v${fx(pane[3])}h${fx(-pane[2])}Z`;
        }
    }
    towers.push([x, w, h, [x + tower.tip[0], foot + tower.tip[1]]]);
    x += w + between(r, 0, w0 * 0.25);
  }
  return {
    windows,
    towers,
    art:
      `<g style="fill:${fill}">${body}</g>` +
      Object.entries(light)
        .map(([c, d]) => `<path d="${d}" style="fill:${c};fill-opacity:.62"/>`)
        .join('') +
      `<g style="fill:none;stroke:${SKY_BLUE};stroke-linejoin:round"><g style="stroke-opacity:${fx(edge * 0.2)};stroke-width:4">${trims}</g><g style="stroke-opacity:${fx(edge)};stroke-width:1.100">${trims}</g></g>`,
  };
}

// Where the moon's craters are: [x, y, radius], in parts of the moon's own radius.
const CRATERS = [
  [-0.34, -0.3, 0.2],
  [0.32, 0.14, 0.26],
  [-0.24, 0.46, 0.14],
  [0.2, -0.54, 0.11],
  [-0.66, 0.08, 0.1],
  [0.64, -0.24, 0.12],
  [0.02, -0.12, 0.07],
  [-0.06, 0.18, 0.06],
  [0.4, 0.62, 0.09],
  [-0.56, 0.42, 0.055],
  [-0.05, -0.76, 0.06],
  [0.72, 0.2, 0.05],
];

/** The big moon over the city, about (0, 0), R its radius. (Its page needs moonPaint.) */
function cityMoon(R) {
  let dark = '';
  let rims = '';
  for (const [x, y, q] of CRATERS) {
    // (squashed a little, more so near the moon's edge)
    const flat = 1 - 0.35 * Math.hypot(x, y) ** 2;
    const turn = (Math.atan2(y, x) * 180) / Math.PI;
    dark += oval(R * x, R * y, R * q * flat, R * q, turn);
    rims += oval(R * (x + q * 0.1), R * (y + q * 0.12), R * q * flat * 1.04, R * q * 1.04, turn);
  }
  return `<circle r="${fx(R * 1.9)}" style="fill:url(#neon-blue-moonglow)"/><circle r="${fx(R)}" style="fill:url(#neon-blue-moon)"/><path d="${rims}" style="fill:#7cc8ff;fill-opacity:.28"/><path d="${dark}" style="fill:#0d4687;fill-opacity:.75"/>${tube(ring(0, 0, R), SKY_BLUE, 1.2, 0.9)}`;
}

/** An airship with a screen on its side, flying left: about (0, 0), 100 across. */
const AIRSHIP =
  '<path d="M-50 0Q-46-15-10-17Q30-18 44-3L52-14L56-13L52 0L56 13L52 14L44 3Q30 18-10 17Q-46 15-50 0Z" style="fill:#051a3c"/>' +
  '<path d="M-20 16.500H8L5 23H-16Z" style="fill:#03102b"/><path d="M-16 19.500H4" style="fill:none;stroke:#c4ecff;stroke-width:1.600;stroke-dasharray:2.500 1.800"/>' +
  '<path d="M-49-2Q-10-8 44-1M-49 2Q-10 8 44 1" style="fill:none;stroke:#1fb4ff;stroke-opacity:.35;stroke-width:.7"/>' +
  tube(
    'M-50 0Q-46-15-10-17Q30-18 44-3L52-14L56-13L52 0L56 13L52 14L44 3Q30 18-10 17Q-46 15-50 0Z',
    SKY_BLUE,
    0.7,
    0.85
  ) +
  `<rect x="-24" y="-9.500" width="38" height="19" rx="2" style="fill:#00342f;stroke:${TEAL};stroke-width:.8"/>` +
  // (on the screen, the game's own sign: three letters joined by a swipe)
  `<path d="M-14 4H5L-3-5" style="fill:none;stroke:${TEAL};stroke-width:1.800;stroke-linejoin:round"/><path d="M-17 4a3 3 0 1 0 6 0a3 3 0 1 0-6 0M2 4a3 3 0 1 0 6 0a3 3 0 1 0-6 0M-6-4.800a3 3 0 1 0 6 0a3 3 0 1 0-6 0" style="fill:${PALE}"/>`;

/** A train on its beam, going right, about (0, 0) and 120 across, its wheels at 0. */
const MONORAIL =
  '<path d="M-60-1V-9Q-60-12-57-12H44Q54-11 60-3V-1Z" style="fill:#0a2c5c;stroke:#1fb4ff;stroke-width:.9"/>' +
  '<path d="M-56-9.500h9v4.500h-9ZM-45-9.500h9v4.500h-9ZM-34-9.500h9v4.500h-9ZM-20-9.500h9v4.500h-9ZM-9-9.500h9v4.500h-9ZM2-9.500h9v4.500h-9ZM16-9.500h9v4.500h-9ZM27-9.500h9v4.500h-9ZM39-9.500H44Q50-8.500 53.500-5H39Z" style="fill:#e6fbff"/><path d="M-60-2.700H59" style="fill:none;stroke:#00ffc8;stroke-width:1.300"/><path d="M-22.500-12V-1M13.500-12V-1" style="fill:none;stroke:#03102b;stroke-width:1.500"/><path d="M58-4L96-1L58 1Z" style="fill:#e6fbff;fill-opacity:.25"/>';

/** What the moon is painted with. */
const moonPaint = () =>
  rad(
    'neon-blue-moon',
    [
      [0, '#2f86cf'],
      [0.7, '#1a62ab'],
      [1, '#114a8c'],
    ],
    0.38,
    0.34,
    0.75
  ) +
  rad('neon-blue-moonglow', [
    [0.5, '#2f9cff', 0.34],
    [0.72, '#2f9cff', 0.1],
    [1, '#2f9cff', 0],
  ]);

/** What the haze over the city and the water are painted with. (Heights in px: the waterline and the bottom.) */
const bayPaint = (water, H) =>
  `<linearGradient id="neon-blue-haze" gradientUnits="userSpaceOnUse" x1="0" y1="${fx(water * 0.45)}" x2="0" y2="${fx(water)}"><stop offset="0" stop-color="#1b7fd6" stop-opacity="0"/><stop offset="1" stop-color="#1b9be0" stop-opacity=".5"/></linearGradient>` +
  `<linearGradient id="neon-blue-deep" gradientUnits="userSpaceOnUse" x1="0" y1="${fx(water)}" x2="0" y2="${fx(H)}"><stop offset="0" stop-color="#020a1c" stop-opacity=".25"/><stop offset=".35" stop-color="#020a1c" stop-opacity=".62"/><stop offset="1" stop-color="#020a1c" stop-opacity=".95"/></linearGradient>`;

/**
 * A stream of flying cars W wide, going right (way 1) or left (-1), at the
 * height y: `every` px or so apart, `long` px each with its light, taking
 * `secs` to cross the screen.
 */
function carStream(r, W, y, way, colour, every, long, secs) {
  const n = Math.max(3, Math.round((W * 0.6) / every));
  const lap = n * every; // (it's drawn again after this far, so it can go round for ever)
  let tails = '';
  let heads = '';
  const spots = Array.from({ length: n }, (_, i) => [(i + between(r, 0, 0.7)) * every, between(r, 3, 9)]);
  for (let x0 = 0; x0 < W + lap; x0 += lap)
    for (const [x, dy] of spots) {
      tails += `M${fx(x0 + x)} ${fx(dy)}h${fx(-way * long)}`;
      heads += `M${fx(x0 + x)} ${fx(dy)}h${fx(way * long * 0.16)}`;
    }
  const w = Math.ceil(W / lap + 1) * lap;
  return sprite(
    'neon-blue-stream',
    way > 0 ? -lap : 0,
    y - 6,
    w,
    12,
    `0 0 ${fx(w)} 12`,
    `<path d="${tails}" style="fill:none;stroke:${colour};stroke-opacity:.42;stroke-width:1.600;stroke-linecap:round"/><path d="${heads}" style="fill:none;stroke:#fff;stroke-width:2.200;stroke-linecap:round"/>`,
    { '--dx': `${fx(way * lap)}px`, '--d': `${fx((secs * lap) / W)}s` }
  );
}

/** Ripples on water W wide, from `top` to `bottom`: dashes, further apart the nearer they are to us. */
function ripples(r, W, top, bottom) {
  let d = '';
  const deep = bottom - top;
  for (let y = 3; y < deep; y += 3 + y * 0.055) {
    const long = 18 + y * 0.32;
    for (let x = -long * r() * 2 - W * 0.05; x < W * 1.05; x += long * between(r, 1.3, 3.2))
      d += `M${fx(x)} ${fx(top + y)}h${fx(long * between(r, 0.5, 1.2))}`;
  }
  return d;
}

/** A carp made of light, swimming left: about (0, 0), 250 across. */
function lightCarp() {
  // rows of scales, as far as its back and its belly
  let scales = '';
  for (let i = 0; i < 17; i++) {
    const x = -68 + i * 8.6;
    const up = 31 * Math.sqrt(Math.max(0, 1 - ((x + 24) / 116) ** 2)) - 6;
    for (let y = -up + (i % 2) * 4.5; y < up * 0.86; y += 9) scales += `M${fx(x)} ${fx(y - 4.5)}q6 4.500 0 9`;
  }
  const body = 'M-112 2Q-104-16-78-24Q-30-40 20-27Q58-16 84-5V7Q50 20 10 27Q-40 34-80 22Q-104 14-112 2Z';
  const fins =
    'M-40-31Q-14-60 34-54Q24-40 38-22M82-4Q106-34 130-42Q116-14 114 0Q118 22 132 44Q104 32 82 6M-62 24Q-52 50-22 56Q-28 38-32 29M2 28Q12 50 34 52Q30 36 28 24M48 15Q58 32 76 31Q70 20 68 11';
  const rays =
    'M-22-34L-4-54M-4-34L14-55M14-29L28-50M92 0H112M92-6L120-32M92 6L122 34M-50 27L-34 48M12 27L24 46';
  return (
    `<path d="${body}${fins}" style="fill:${SKY_BLUE};fill-opacity:.2"/>` +
    // its patches
    `<path d="M-84-22Q-58-34-36-34Q-34-18-50-8Q-70-6-84-22ZM-10-33Q14-32 30-24Q34-8 14-4Q-8-8-10-33ZM48-17Q66-12 78-6Q74 4 58 2Q48-6 48-17ZM-30 14Q-12 6 4 14Q2 26-12 29Q-28 28-30 14Z" style="fill:${TEAL};fill-opacity:.42"/>` +
    `<path d="${scales}${rays}" style="fill:none;stroke:${PALE};stroke-opacity:.5;stroke-width:.8"/>` +
    tube(
      `${body}${fins}M-78-22Q-64 0-79 21M-112 2Q-105 6-101 4M-104 9Q-110 20-122 21M-97 14Q-100 26-109 32`,
      SKY_BLUE,
      1.1
    ) +
    '<circle cx="-94" cy="-6" r="4.200" style="fill:#fff"/><circle cx="-95" cy="-6" r="2" style="fill:#02122b"/>'
  );
}

/**
 * The carp swimming on the spot, w px across, its middle at (0, 0): in slices
 * that go up and down one after another, each leaning (--lean) so that it
 * meets the next. (Its page needs carpPaint.)
 */
function swimmingCarp(w) {
  const N = 14;
  const h = w * 0.46;
  const each = w / N;
  const LAG = 0.24; // how far each slice is behind the one before: a part of a wave, in radians
  let out = '';
  for (let i = 0; i < N; i++) {
    const far = w * (0.004 + 0.046 * (i / N) ** 1.6); // how far it goes: more towards the tail
    out += `<div class="neon-blue-slice" style="left:${fx(i * each - w / 2)}px;top:${fx(-h / 2)}px;width:${fx(each + 0.5)}px;height:${fx(h)}px;--dy:${fx(far)}px;--lean:${deg((Math.atan((far * LAG) / each) * -180) / Math.PI)};--delay:${fx(-1.4 + (i * LAG * 1.4) / (Math.PI * 2))}s"><svg viewBox="${fx(-125 + (i * 260) / N)} -59.800 ${fx((260 * (each + 0.5)) / w)} 119.600" style="width:100%;height:100%"><use href="#neon-blue-carp"/></svg></div>`;
  }
  return out;
}

/** The carp itself, for its slices to show. */
const carpPaint = () => `<g id="neon-blue-carp">${lightCarp()}</g>`;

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
 * A <div> of a scene, as HTML (neon-blue.css places it absolutely). `cls`: its classes;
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
const screen = (inner, cls = 'neon-blue-full') =>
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
    // (red, green or blue: part of the way from a's to b's, as two hex digits)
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
/** An SVG that shows nothing itself: it holds the gradients (and clip paths) a design's other pictures use. */
const defs = (inner) => `<svg style="position:absolute;width:0;height:0"><defs>${inner}</defs></svg>`;
/** A circle as path commands, so many can share one <path>. */
const ring = (x, y, q) =>
  `M${fx(x - q)} ${fx(y)}a${fx(q)} ${fx(q)} 0 1 1 ${fx(q * 2)} 0a${fx(q)} ${fx(q)} 0 1 1 ${fx(-q * 2)} 0`;
/**
 * A still part of a scene (one element, such as `strip` and `screen` give), in a layer of its own from the
 * start: for the first one after a place where a win puts its pieces. Otherwise it shares a layer with what's under it, until those pieces
 * come between them: then it gets a new one, and a phone may show a frame before it has painted that, with
 * the part gone.
 */
const stays = (part) =>
  part.replace(
    /^<(\w+)(?: class="([^"]*)")?/,
    (_, tag, cls) => `<${tag} class="${cls ? `${cls} ` : ''}neon-blue-stays"`
  );
/**
 * As litWave, for shapes that aren't boxes. Each is [its corners ([x, y] in
 * px), f (0..1, how far along the wave it lights), its colour]. (Boxes cut to
 * shape with clip-path came up at full strength in Safari's engine, however
 * faint their layer was.) Shapes that are wholly outside the window (W x H)
 * are left out: to the browser, a layer with nothing but those isn't one, and it
 * then looks at all the others again in every frame of the win.
 */
function litShapes(shapes, W, H, { secs = 2, o = 0.5, dur = 1.3 } = {}) {
  const STEPS = 30;
  const steps = new Map(); // step -> { d: colour -> path, box: [left, top, right, bottom] }
  for (const [pts, f, colour] of shapes) {
    const [xs, ys] = [0, 1].map((i) => pts.map((at) => at[i]));
    if (Math.max(...xs) <= 0 || Math.min(...xs) >= W || Math.max(...ys) <= 0 || Math.min(...ys) >= H)
      continue;
    const step = Math.round(Math.min(Math.max(f, 0), 1) * STEPS);
    if (!steps.has(step)) steps.set(step, { d: {}, box: [Infinity, Infinity, -Infinity, -Infinity] });
    const { d, box } = steps.get(step);
    d[colour] = `${d[colour] || ''}M${pts.map(([x, y]) => `${fx(x)} ${fx(y)}`).join('L')}Z`;
    for (const [x, y] of pts) {
      box[0] = Math.min(box[0], x);
      box[1] = Math.min(box[1], y);
      box[2] = Math.max(box[2], x);
      box[3] = Math.max(box[3], y);
    }
  }
  let h = '';
  for (const [step, { d, box }] of steps) {
    const [x, y, w, tall] = [box[0], box[1], box[2] - box[0], box[3] - box[1]];
    h += sprite(
      'neon-blue-lit',
      x,
      y,
      w,
      tall,
      [x, y, w, tall].map(fx).join(' '),
      Object.entries(d)
        .map(([colour, path]) => `<path d="${path}" style="fill:${colour}"/>`)
        .join(''),
      { '--t': `${fx(0.25 + (step / STEPS) * secs)}s`, '--o': o, '--dur': `${dur}s` }
    );
  }
  return h;
}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="neon-blue ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#020a1c, #0a2f66)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  {
    id: 'carp',
    name: { en: 'Carp made of light', es: 'Carpa de luz' },
    fills: true,
    wide: true,
    draw: (w, h) => carp(w, h),
  },
  { id: 'spire', name: { en: 'Pointed tower', es: 'Torre puntiaguda' }, draw: (s) => neonTower(s) },
  { id: 'fish-sign', name: { en: 'Fish sign', es: 'Letrero de pez' }, draw: (s) => sign(s) },
  {
    id: 'skyline',
    name: { en: 'City by the water', es: 'Ciudad junto al agua' },
    fills: true,
    wide: true,
    draw: (w, h) => skyline(w, h),
  },
  { id: 'moon', name: { en: 'Moon', es: 'Luna' }, draw: (s) => cityMoonAt(s) },
  { id: 'airship', name: { en: 'Airship', es: 'Dirigible' }, draw: (s) => airship(s) },
  {
    id: 'noodle-sign',
    name: { en: 'Noodle sign', es: 'Letrero de fideos' },
    draw: (s) => sign(s, 'bowl', SKY_BLUE),
  },
  { id: 'lookout', name: { en: 'Lookout tower', es: 'Torre mirador' }, draw: (s) => lookout(s) },
  {
    id: 'train',
    name: { en: 'Train over the bay', es: 'Tren sobre la bahía' },
    fills: true,
    wide: true,
    draw: (w, h) => train(w, h),
  },
  {
    id: 'dome',
    name: { en: 'Domed tower', es: 'Torre con cúpula' },
    draw: (s) => neonTower(s, 'dome', TEAL),
  },
  { id: 'cup-sign', name: { en: 'Cup sign', es: 'Letrero de taza' }, draw: (s) => sign(s, 'cup') },
  {
    id: 'flying-cars',
    name: { en: 'Flying cars', es: 'Coches voladores' },
    fills: true,
    wide: true,
    draw: (w, h) => flyingCars(w, h),
  },
  { id: 'steps', name: { en: 'Stepped tower', es: 'Torre escalonada' }, draw: (s) => neonTower(s, 'steps') },
  {
    id: 'umbrella-sign',
    name: { en: 'Umbrella sign', es: 'Letrero de paraguas' },
    draw: (s) => sign(s, 'umbrella', SKY_BLUE),
  },
  { id: 'star-sign', name: { en: 'Star sign', es: 'Letrero de estrella' }, draw: (s) => sign(s, 'star') },
  {
    id: 'slant',
    name: { en: 'Slanted tower', es: 'Torre inclinada' },
    draw: (s) => neonTower(s, 'slant', SKY_BLUE),
  },
  {
    id: 'bolt-sign',
    name: { en: 'Lightning sign', es: 'Letrero de rayo' },
    draw: (s) => sign(s, 'bolt', SKY_BLUE),
  },
  {
    id: 'rings',
    name: { en: 'Ringed tower', es: 'Torre con anillos' },
    draw: (s) => neonTower(s, 'rings', TEAL),
  },
  { id: 'moon-sign', name: { en: 'Moon sign', es: 'Letrero de luna' }, draw: (s) => sign(s, 'moon') },
  { id: 'block', name: { en: 'Square tower', es: 'Torre cuadrada' }, draw: (s) => neonTower(s, 'block') },
  {
    id: 'note-sign',
    name: { en: 'Music sign', es: 'Letrero de música' },
    draw: (s) => sign(s, 'note', SKY_BLUE),
  },
];
