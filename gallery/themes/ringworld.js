/*! Ringworld, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A great ring world arching up from behind a dark planet as the sun comes up,
// with a banded giant, a moon and passing ships, all seen through a ship's
// display. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and ringworld.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="ringworld.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, ringWorld } from './ringworld.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = ringWorld(320); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, ringWorld, ringPiece, ship, sunrise, giant,
// display, shipsPassing, waves.
//
// (Where a style has `--dots` in it, that does nothing by itself. It tells js/slim.js, in Lettersphere's
// repo, what it can make smaller for a phone with little memory.)

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(39), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="ringworld ringworld-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Ringworld: from a ship's window: a great ring world arching up from behind a
 * dark planet as the sun comes up, a banded giant and a small moon beyond it,
 * ships crossing, and over it all the ship's display, locked on to the ring.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const horizon = H * 0.82; // the top of the planet
  const q = Math.max(W, H) * 1.6;
  const planet = { x: W / 2, y: horizon + q, r: q };
  const sun = { x: W * 0.82, y: planet.y - Math.sqrt(q * q - (W * 0.32) ** 2) - 2 };
  // (in a window about as wide as it's high, its right leg comes down in view, all the way to the planet)
  const low = W > H * 0.6 && W < H * 1.4 ? 0.075 : 0.03;
  const ring = { cx: W * 0.52, cy: H * 0.84, rx: W * 0.62, ry: H * 0.62, rot: -6, low };
  // the sky: a faint band of the galaxy, and stars, thicker along it
  let h = el('ringworld-glow', { background: 'linear-gradient(#040a12, #061220 60%, #0a1a28)' });
  /** A place t (0 to 1) of the way along the band, which crosses the sky at a slant. */
  const across = (t) => [W * (-0.1 + t * 1.2), H * (0.05 + t * 0.5)];
  const [gx, gy] = across(0.5);
  const long = Math.hypot(W * 1.2, H * 0.5) * 1.1;
  h += el('ringworld-haze', {
    left: `${fx(gx - long / 2)}px`,
    top: `${fx(gy - M * 0.19)}px`,
    width: `${fx(long)}px`,
    height: `${fx(M * 0.38)}px`,
    transform: `rotate(${deg((Math.atan2(H * 0.5, W * 1.2) * 180) / Math.PI)})`,
  });
  /** A place somewhere in the band, most often in its middle. */
  const inBand = () => {
    const [x, y] = across(r());
    const off = (r() + r() + r() - 1.5) * M * 0.15;
    return [x + off * 0.45, y - off];
  };
  const many = (W * H) / 1000;
  let sky =
    starDust(r, Math.round(many * 0.45), () => [r() * W, r() * horizon], [0.8, 2.6], [0.3, 1]) +
    starDust(
      r,
      Math.round(many * 0.6),
      inBand,
      [0.7, 1.9],
      [0.25, 0.8],
      ['#ffffff', '#cfeef5', '#9fdfe8', '#ffd9b0']
    );
  // a banded giant far beyond the ring, and a small moon, both lit from where the sun is
  const giant = wide ? [W * 0.12, H * 0.2, M * 0.15] : [W * 0.13, H * 0.125, M * 0.19];
  const moon = wide ? [W * 0.565, H * 0.5, M * 0.045] : [W * 0.3, H * 0.505, M * 0.055];
  sky +=
    put(bandedGiant(), giant[0], giant[1], giant[2] / 100) +
    put(farWorld('moon'), moon[0], moon[1], moon[2] / 100);
  // the ring
  const ribbon = ringRibbon(ring, M);
  const { N, at } = ribbon;
  const land = ringLand(r, ribbon, M);
  layout.ring = { ...ring, shape: land.shape, lamps: land.lamps, horizon };
  sky +=
    `<defs>${shipTrail()}` +
    lin(
      'ringworld-ringlit',
      [
        [0, '#2fd6e0', 0.3],
        [0.55, '#2fd6e0'],
        [1, '#ff9a3c'],
      ],
      [0, 0, W, 0]
    ).replace('<linearGradient ', '<linearGradient gradientUnits="userSpaceOnUse" ') +
    // (the sun is to the right: the ring's left side is in the dark)
    lin(
      'ringworld-dusk',
      [
        [0, '#03080e', 0.66],
        [0.5, '#03080e', 0.26],
        [1, '#03080e', 0],
      ],
      [0, 0, W, 0]
    ).replace('<linearGradient ', '<linearGradient gradientUnits="userSpaceOnUse" ') +
    `<mask id="ringworld-halo-mask">${ringHalo(ring, M, '#fff')}</mask></defs><rect width="${fx(W)}" height="${fx(H)}" mask="url(#ringworld-halo-mask)" style="fill:url(#ringworld-ringlit)"/>${land.back}<path d="${land.shape}${land.wall}" style="fill:url(#ringworld-dusk)"/>`;
  // towns on its dark side
  let towns = '';
  for (let i = 0; i < 26; i++) {
    const [x, y] = at(between(r, 0.6, 0.97) * N, between(r, 0.15, 0.85));
    for (let k = 0; k < 7; k++)
      towns += `M${fx(x + (r() + r() - 1) * M * 0.012)} ${fx(y + (r() + r() - 1) * M * 0.012)}h.01`;
  }
  sky +=
    `<path d="${towns}" style="stroke:#ffcf8f;stroke-opacity:.9;stroke-width:${fx(0.9 + M * 0.0009)};stroke-linecap:round"/>` +
    `<path d="${land.lamps.map(([x, y, , s]) => oval(x, y, s, s)).join('')}" style="fill:#aef6fb"/>` +
    `<path d="${land.outer}" style="fill:none;stroke:url(#ringworld-ringlit);stroke-width:${fx(M * 0.007)}"/><path d="${land.outer}" style="fill:none;stroke:#fff;stroke-opacity:.7;stroke-width:${fx(M * 0.0022)}"/>`;
  // the display: locked on to the ring, reading it out, and on to the moon
  const [tx, ty] = at(Math.round(N * (wide ? 0.37 : 0.4)), 0.5);
  const card = {
    x: Math.min(tx + M * 0.1, W - M * 0.24),
    y: Math.max(ty - M * 0.2, M * (wide ? 0.12 : 0.16)),
  };
  let read = `M${fx(tx + M * 0.045)} ${fx(ty - M * 0.045)}L${fx(card.x)} ${fx(card.y + M * 0.06)}V${fx(card.y)}H${fx(card.x + M * 0.17)}`;
  let faint = `M${fx(card.x)} ${fx(card.y + M * 0.115)}H${fx(card.x + M * 0.17)}`;
  let bars = '';
  for (let k = 0; k < 4; k++)
    bars += `M${fx(card.x + M * 0.014)} ${fx(card.y + M * (0.018 + k * 0.024))}h${fx(M * between(r, 0.05, 0.13))}`;
  /** Four corners round (x, y), s to a side. */
  const corners = (x, y, s) =>
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]
      .map(([u, v]) => `M${fx(x + u * s)} ${fx(y + v * s * 0.55)}V${fx(y + v * s)}H${fx(x + u * s * 0.55)}`)
      .join('');
  const m = moon[2] * 1.7;
  read += `${corners(moon[0], moon[1], m)}M${fx(moon[0] + m)} ${fx(moon[1] - m)}l${fx(M * 0.03)} ${fx(-M * 0.03)}h${fx(M * 0.07)}`;
  // a compass along the top, and a scale of distance down the right-hand side
  for (let k = -12; k <= 12; k++)
    faint += `M${fx(W / 2 + k * M * 0.026)} ${fx(M * 0.035)}v${fx(M * (k % 4 ? 0.012 : 0.026))}`;
  for (let k = 0; k <= 24; k++)
    faint += `M${fx(W - M * 0.055)} ${fx(H * (0.22 + k * 0.022))}h${fx(M * (k % 4 ? 0.012 : 0.026))}`;
  /** The display's corner brackets, at the top or the bottom. */
  const brackets = (low) => {
    const inset = M * 0.03;
    const y = low ? H - inset : inset;
    const y1 = y + M * (low ? -0.1 : 0.1);
    return `<path d="M${fx(inset)} ${fx(y1)}V${fx(y)}H${fx(inset + W * 0.055)}M${fx(W - inset)} ${fx(y1)}V${fx(y)}H${fx(W - inset - W * 0.055)}" style="fill:none;stroke:#2fd6e0;stroke-width:2;stroke-opacity:.35"/>`;
  };
  sky +=
    `<g style="fill:none;stroke:#2fd6e0;stroke-width:1.2"><path d="${read}" style="stroke-opacity:.6"/><path d="${faint}" style="stroke-opacity:.34"/><path d="${bars}" style="stroke-width:${fx(M * 0.0085)};stroke-opacity:.5"/></g><path d="M${fx(W / 2)} ${fx(M * 0.072)}l${fx(M * 0.011)} ${fx(M * 0.018)}h${fx(-M * 0.022)}Z" style="fill:#ff9a3c;fill-opacity:.8"/>` +
    brackets(false);
  // (the ring lights up in `ringworld-behind` in the win, behind the planet. The planet
  // is kept apart from what's behind it all the time, or both would have to be
  // painted again as the win starts and ends)
  h += screen(sky) + el('ringworld-full ringworld-behind', {});
  // the planet, and the sun coming up over it with its glare
  h += band(
    W,
    H,
    'ringworld-planet-by-night',
    {},
    dawnPlanet(r, planet, W, H, M, sun) + brackets(true),
    horizon - H * 0.26
  );
  const place = { left: `${fx(sun.x)}px`, top: `${fx(sun.y)}px` };
  h +=
    el('ringworld-pulse ringworld-sun', { ...place, '--o': 0.95, '--d': '9s', '--rs': 0.9 }) +
    el('ringworld-sun-core', place) +
    el('ringworld-glare', place);
  // a few stars twinkling, clear of the ring
  for (const [x, y] of wide
    ? [
        [0.3, 0.6],
        [0.44, 0.42],
        [0.66, 0.36],
        [0.74, 0.56],
        [0.37, 0.72],
        [0.6, 0.07],
        [0.27, 0.1],
      ]
    : [
        [0.24, 0.37],
        [0.55, 0.33],
        [0.72, 0.44],
        [0.52, 0.6],
        [0.78, 0.59],
        [0.17, 0.66],
        [0.6, 0.07],
        [0.9, 0.13],
      ]) {
    const s = M * between(r, 0.03, 0.055);
    h += sprite(
      'ringworld-twinkle',
      W * x - s / 2,
      H * y - s / 2,
      s,
      s,
      '-20 -20 40 40',
      GLINT,
      timing(r, 3, 7)
    );
  }
  // ships crossing now and then under the ring, three together
  h += el(
    'ringworld-ship',
    { top: `${fx(H * 0.6)}px`, '--d': '46s', '--delay': '-34s', '--rs': 0.3 },
    `<svg viewBox="-104 -30 126 56">${ringShips()}</svg>`
  );
  // the display's moving parts: its lock on the ring, a light on what it reads out, and a line sweeping down
  h += el('ringworld-pulse ringworld-blip', {
    left: `${fx(card.x + M * 0.17)}px`,
    top: `${fx(card.y)}px`,
    '--o': 1,
    '--d': '1.6s',
    '--rs': 0.6,
  });
  const lock = M * 0.16;
  h += sprite('ringworld-spin', tx - lock / 2, ty - lock / 2, lock, lock, '-50 -50 100 100', RETICLE, {
    '--d': '16s',
  });
  return h + el('ringworld-scan', { '--d': '11s' });
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The ring wakes:
 * waves of light spread out under it, its lights run along it, the sun flares
 * and ships rush by.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.ringworld-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 3);
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
  // The win's pieces come in lots, as some go behind things in the scene. These
  // are the places of the first ones; what's left goes on top of it all.
  const places = ['.ringworld-behind'];
  const layers = drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight).map((lot, i) => {
    // (one lot, in a layer of its own at its place)
    const layer = document.createElement('div');
    layer.className = 'ringworld-win';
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
 * Win: the ring wakes: its lights run round it, its whole inside glows, waves
 * of light spread across the space it encloses, the sun flares up, and ships
 * rush by.
 */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  const { cx, cy, rx, ry, rot, shape, lamps, horizon } = layout.ring;
  // (behind the planet) the inside of the ring brightens, and waves of light
  // spread in its plane: circles, on a sheet squashed and turned as it is
  let behind = `<svg class="ringworld-full ringworld-ringpower"><path d="${shape}"/></svg>`;
  behind += el(
    '',
    {
      left: `${fx(cx - rx)}px`,
      top: `${fx(cy - rx)}px`,
      width: `${fx(rx * 2)}px`,
      height: `${fx(rx * 2)}px`,
      transform: `rotate(${rot}deg) scaleY(${fx(ry / rx)})`,
    },
    [
      // (their lines are thin while they're small, so they end up thicker than they look at first)
      [0.25, '#aef6fb', 3.8],
      [0.6, '#2fd6e0', 3.6],
      [0.95, '#aef6fb', 3],
      [1.35, '#ff9a3c', 3.6],
    ]
      // (one circle: when it starts, its colour and its line)
      .map(([t, c, w]) => {
        const q = rx * 0.94;
        return sprite(
          'ringworld-wave',
          rx - q,
          rx - q,
          q * 2,
          q * 2,
          `${fx(-q)} ${fx(-q)} ${fx(q * 2)} ${fx(q * 2)}`,
          `<circle r="${fx(q - w / 2)}" style="fill:none;stroke:${c};stroke-width:${w}"/>`,
          { '--t': `${t}s`, '--dots': 2 }
        );
      })
      .join('')
  );
  // (in front of it) the sun flares, and the ring's lights light up along it, a few at a time
  let h = el('ringworld-flare', { top: `${fx(horizon)}px` });
  h += litWave(
    lamps
      .filter(([x, y]) => x > -20 && x < W + 20 && y > -20 && y < horizon)
      .map(([x, y, f], i) => [
        i % 4 ? 'ringworld-ringdot' : 'ringworld-ringdot ringworld-ringdot-hot',
        x,
        y,
        Math.round(f * 15) / 15,
      ]),
    { secs: 1.8, o: 1, dur: 1.5 }
  );
  // ships, off to see it
  for (let i = 0; i < 4; i++) {
    const w = M * between(r, 0.17, 0.3);
    h += sprite(
      'ringworld-rush',
      -w * 1.1,
      H * between(r, 0.42, 0.62) + i * M * 0.03,
      w,
      w * 0.25,
      '-60 -10 80 20',
      RING_SHIP,
      {
        '--dx': `${fx(W + w * 2.4)}px`,
        '--dy': `${fx(-H * between(r, 0.28, 0.4))}px`,
        '--t': `${fx(0.35 + i * 0.33)}s`,
        '--d': `${fx(between(r, 1.3, 1.7))}s`,
        '--a': deg(-(Math.atan2(H * 0.34, W * 1.3) * 180) / Math.PI),
      }
    );
  }
  return [behind, h];
}

// ---------------- one thing at a time ----------------

/** A whole ring world round its sun, `size` px across, hanging there. Another `seed` gives it other lands and seas. */
export function ringWorld(size, seed = 5) {
  const r = seeded(seed);
  const [N, rx, ry, wide] = [180, 93, 40, 18];
  /** The place on piece i of the far half (0 at its right end, N at its left), f of the way from its upper edge to its lower one. */
  const at = (i, f) => [rx * Math.cos((i / N) * Math.PI), -ry * Math.sin((i / N) * Math.PI) + wide * f];
  /** A number, or a function of i that gives one. */
  const of = (f, i) => (typeof f === 'function' ? f(i) : f);
  /** A line along the far half, f of the way down, from piece i0 to i1. */
  const line = (f, i0 = 0, i1 = N) => {
    let d = '';
    for (let i = i0; i <= i1; i++) d += `${i > i0 ? 'L' : 'M'}${at(i, of(f, i)).map(fx).join(' ')}`;
    return d;
  };
  /** The part of the far half from piece i0 to i1, and from f0 to f1 down. */
  const part = (i0, i1, f0, f1) => {
    const pts = [];
    for (let i = i0; i <= i1; i++) pts.push(at(i, of(f0, i)));
    for (let i = i1; i >= i0; i--) pts.push(at(i, of(f1, i)));
    return `M${pts.map((p) => p.map(fx).join(' ')).join('L')}Z`;
  };
  const land = ringLand(r, { N, at, part, line, width: () => wide }, 230);
  // the near half: the outside of the ring, all metal, with windows in it
  const hull = `M${-rx} 0A${rx} ${ry} 0 0 0 ${rx} 0V${wide}A${rx} ${ry} 0 0 1 ${-rx} ${wide}Z`;
  /** The place on the near half, `a` degrees round from its left end, f of the way down. */
  const near = (a, f) =>
    [-rx * Math.cos((a * Math.PI) / 180), ry * Math.sin((a * Math.PI) / 180) + wide * f].map(fx).join(' ');
  let [seams, dark, windows, warm] = ['', '', '', ''];
  for (let a = 4; a < 178; a += 4) {
    seams += `M${near(a, 0)}L${near(a, 1)}`;
    if (r() < 0.45) dark += `M${near(a, 0.12)}L${near(a + 4, 0.12)}L${near(a + 4, 0.48)}L${near(a, 0.48)}Z`;
    if (r() < 0.4) dark += `M${near(a, 0.55)}L${near(a + 4, 0.55)}L${near(a + 4, 0.9)}L${near(a, 0.9)}Z`;
    for (const f of [0.3, 0.72])
      for (const b of [1, 2.2, 3.3]) {
        if (r() < 0.55) windows += `M${near(a + b, f)}h.01`;
        else if (r() < 0.3) warm += `M${near(a + b, f)}h.01`;
      }
  }
  return box(
    size,
    size,
    el('ringworld-aura', { left: '26%', top: '26%', width: '48%', height: '48%', '--d': '5s' }) +
      sprite(
        'ringworld-hang',
        0,
        0,
        size,
        size,
        '-100 -92 200 200',
        `<g transform="rotate(-15)">${land.back}<path d="${land.outer}" style="stroke:#8ff3f8;stroke-width:1"/><path d="${land.lamps.map(([x, y]) => oval(x, y, 0.8, 0.8)).join('')}" style="fill:#d8ffff"/>` +
          `<defs>${rad('ringworld-star', [
            [0, '#fff'],
            [0.55, '#fff6e0'],
            [1, '#ffc173'],
          ])}${lin('ringworld-hull', [
            [0, '#6b8496'],
            [0.25, '#3d5262'],
            [1, '#17232e'],
          ])}</defs><circle cy="4" r="15" style="fill:url(#ringworld-star)"/>` +
          `<path d="${hull}" style="fill:url(#ringworld-hull)"/><path d="${dark}" style="fill:#0f1a24;fill-opacity:.55"/><path d="${seams}" style="stroke:#0c151d;stroke-width:.5"/>` +
          `<path d="${windows}" style="stroke:#8ff3f8;stroke-width:1.1"/><path d="${warm}" style="stroke:#ffc173;stroke-width:1.2"/>` +
          `<path d="M${-rx} 0A${rx} ${ry} 0 0 0 ${rx} 0" style="stroke:#8ff3f8;stroke-width:1.300"/><path d="M${-rx} ${wide}A${rx} ${ry} 0 0 0 ${rx} ${wide}" style="stroke:#ff9a3c;stroke-width:.8;stroke-opacity:.8"/></g>`
      )
  );
}

/** Part of the ring from nearby, with its seas and lands and the wall along its edge, filling a box of `w` x `h` px. */
export function ringPiece(w, h, seed = 6) {
  const r = seeded(seed);
  const M = Math.min(h * 7.4, w * 5);
  const ring = { cx: w * 0.52, cy: h * 1.62, rx: w * 1.05, ry: h * 1.36, rot: -5 };
  const ribbon = ringRibbon(ring, M);
  const land = ringLand(r, ribbon, M, 1.6);
  const m = Math.min(w, h);
  const sky = starDust(r, Math.round((w * h) / 500), () => [r() * w, r() * h], [0.8, 2.4], [0.35, 1]);
  /** One light on its wall, coming on and going off as the light runs along. */
  const light = ([x, y, f, s]) =>
    el('ringworld-run', {
      left: `${fx(x - s * 2.2)}px`,
      top: `${fx(y - s * 2.2)}px`,
      width: `${fx(s * 4.4)}px`,
      height: `${fx(s * 4.4)}px`,
      '--delay': `${fx(-f * 14)}s`,
    });
  return box(
    w,
    h,
    el('ringworld-full', { background: 'linear-gradient(#040a12, #0a1a28)' }) +
      screen(
        `${sky}${ringHalo(ring, m * 2.4, '#2fd6e0')}${land.back}` +
          `<path d="${land.lamps.map(([x, y, , s]) => oval(x, y, s, s)).join('')}" style="fill:#aef6fb"/><path d="${land.outer}" style="stroke:#2fd6e0;stroke-width:${fx(m * 0.024)}"/><path d="${land.outer}" style="stroke:#fff;stroke-opacity:.8;stroke-width:${fx(m * 0.008)}"/>`
      ) +
      land.lamps
        .filter(([x, y]) => x > -9 && x < w + 9 && y > 0 && y < h)
        .map(light)
        .join(''),
    'ringworld-cut'
  );
}

/** A small ship, `size` px across, its engines burning. */
export const ship = (size) =>
  box(
    size,
    size,
    sprite(
      'ringworld-fly',
      0,
      0,
      size,
      size,
      '-64 -42 86 84',
      `${defs(shipTrail())}<g transform="rotate(-10 -20 0)">${RING_SHIP}</g>`
    )
  );

/** The sun coming up over the dark side of a planet, with the lights of its cities, filling a box of `w` x `h` px. */
export function sunrise(w, h, seed = 8) {
  const r = seeded(seed);
  const m = Math.min(w, h);
  const q = Math.max(w, h) * 1.5;
  const planet = { x: w * 0.46, y: h * 0.56 + q, r: q };
  const sun = { x: w * 0.72, y: planet.y - Math.sqrt(q * q - (w * 0.26) ** 2) - 2 };
  /** Something round the sun: `wide` and `high` px. */
  const at = (cls, wide, high, more = {}) =>
    el(cls, {
      left: `${fx(sun.x - wide / 2)}px`,
      top: `${fx(sun.y - high / 2)}px`,
      width: `${fx(wide)}px`,
      height: `${fx(high)}px`,
      margin: '0',
      ...more,
    });
  return box(
    w,
    h,
    el('ringworld-full', { background: 'linear-gradient(#040a12, #0a1a28)' }) +
      screen(
        starDust(r, Math.round((w * h) / 600), () => [r() * w, r() * h * 0.6], [0.8, 2.4], [0.35, 1]) +
          dawnPlanet(r, planet, w, h, m, sun)
      ) +
      at('ringworld-pulse ringworld-sun', m * 0.5, m * 0.5, { '--o': 0.95, '--d': '6s' }) +
      at('ringworld-sun-core', m * 0.05, m * 0.05, {
        'box-shadow': `0 0 ${fx(m * 0.04)}px #fff, 0 0 ${fx(m * 0.1)}px #ff9a3c`,
      }) +
      at('ringworld-glare', m * 2, Math.max(m * 0.01, 2)),
    'ringworld-cut'
  );
}

/** A giant planet of many bands with a storm on it, `size` px across, hanging there. */
export const giant = (size) =>
  box(size, size, sprite('ringworld-hang', 0, 0, size, size, '-108 -108 216 216', bandedGiant()));

/** A ship's display: a compass, a scale, a target that it turns round and what it reads there, filling a box of `w` x `h` px. */
export function display(w, h, seed = 3) {
  const r = seeded(seed);
  const m = Math.min(w, h);
  const [x, y] = [w / 2 - m * 0.2, h * 0.56];
  let [faint, bright] = ['', ''];
  for (let k = -12; k <= 12; k++)
    faint += `M${fx(w / 2 + k * m * 0.045)} ${fx(m * 0.07)}v${fx(m * (k % 4 ? 0.025 : 0.05))}`;
  for (let k = 0; k <= 20; k++)
    faint += `M${fx(w - m * 0.08)} ${fx(h * 0.22 + (k * h * 0.6) / 20)}h${fx(-m * (k % 5 ? 0.025 : 0.05))}`;
  for (const [u, v] of [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ]) {
    const [cx, cy] = [u ? w - m * 0.04 : m * 0.04, v ? h - m * 0.04 : m * 0.04];
    bright += `M${fx(cx)} ${fx(cy + (v ? -1 : 1) * m * 0.12)}V${fx(cy)}H${fx(cx + (u ? -1 : 1) * m * 0.12)}`;
  }
  // what it reads: a line from the target to a card of bars, each growing and shrinking
  const card = [x + m * 0.3, y - m * 0.26];
  bright += `M${fx(x + m * 0.13)} ${fx(y - m * 0.13)}L${fx(card[0])} ${fx(card[1] + m * 0.12)}V${fx(card[1])}H${fx(card[0] + m * 0.3)}`;
  let bars = '';
  for (let k = 0; k < 4; k++)
    bars += el('ringworld-bar', {
      left: `${fx(card[0] + m * 0.025)}px`,
      top: `${fx(card[1] + m * (0.035 + k * 0.05))}px`,
      width: `${fx(m * between(r, 0.16, 0.27))}px`,
      height: `${fx(m * 0.022)}px`,
      ...timing(r, 2.2, 4),
    });
  const lock = m * 0.44;
  return box(
    w,
    h,
    screen(
      `<path d="${faint}" style="stroke:#2fd6e0;stroke-width:1.4;stroke-opacity:.5"/><path d="${bright}" style="stroke:#2fd6e0;stroke-width:1.8;stroke-opacity:.8"/><path d="M${fx(w / 2)} ${fx(m * 0.15)}l${fx(m * 0.02)} ${fx(m * 0.035)}h${fx(-m * 0.04)}Z" style="fill:#ff9a3c"/>` +
        put(farWorld('moon'), x, y, m * 0.0006)
    ) +
      bars +
      sprite('ringworld-spin', x - lock / 2, y - lock / 2, lock, lock, '-54 -54 108 108', RETICLE, {
        '--d': '14s',
      }) +
      el('ringworld-sweep', { '--d': '5s' }),
    'ringworld-cut'
  );
}

/** Three ships crossing together now and then, others by themselves, filling a box of `w` x `h` px. */
export function shipsPassing(w, h, seed = 4) {
  const r = seeded(seed);
  const m = Math.min(w, h);
  let ships = '';
  /**
   * Something that crosses the box over and over (`inside`: its drawing, seen through `view`),
   * `wide` px wide. y: how far down the box; secs: how long it takes; start: how much of its way it
   * has already gone at the beginning (0 to 1).
   */
  const cross = (y, wide, secs, start, inside, view) =>
    sprite('ringworld-cross', 0, h * y, wide, wide * 0.4, view, inside, {
      '--d': `${secs}s`,
      '--delay': `${fx(-secs * start)}s`,
      '--from': `${fx(-wide * 1.1)}px`,
      '--to': `${fx(w + wide * 0.1)}px`,
    });
  ships += cross(0.08, m * 0.28, 9, 0.35, RING_SHIP, '-64 -17 86 34');
  ships += cross(0.3, m * 0.8, 6.5, 0.6, ringShips(), '-106 -30 130 52');
  ships += cross(0.74, m * 0.4, 7.5, 0.2, RING_SHIP, '-64 -17 86 34');
  return box(
    w,
    h,
    screen(
      defs(shipTrail()) +
        starDust(r, Math.round((w * h) / 500), () => [r() * w, r() * h], [0.8, 2.4], [0.35, 1])
    ) + ships,
    'ringworld-cut'
  );
}

/** Waves of light spreading out from behind a planet, filling a box of `w` x `h` px. */
export function waves(w, h, seed = 2) {
  const r = seeded(seed);
  const m = Math.min(w, h);
  const q = Math.max(w, h) * 1.5;
  const planet = { x: w / 2, y: h * 0.8 + q, r: q };
  const [rx, ry] = [w * 0.42, h * 0.62];
  const colours = ['#aef6fb', '#2fd6e0', '#aef6fb', '#ff9a3c'];
  return box(
    w,
    h,
    el('ringworld-full', { background: 'linear-gradient(#040a12, #0a1a28)' }) +
      screen(starDust(r, Math.round((w * h) / 600), () => [r() * w, r() * h * 0.8], [0.8, 2.4], [0.35, 1])) +
      el(
        '',
        {
          left: `${fx(w / 2 - rx)}px`,
          top: `${fx(h * 0.84 - rx)}px`,
          width: `${fx(rx * 2)}px`,
          height: `${fx(rx * 2)}px`,
          transform: `scaleY(${fx(ry / rx)})`,
        },
        colours
          // (one wave)
          .map((c, i) => {
            const line = Math.max(m * 0.013, 2.5);
            return sprite(
              'ringworld-wave ringworld-again',
              0,
              0,
              rx * 2,
              rx * 2,
              `${fx(-rx)} ${fx(-rx)} ${fx(rx * 2)} ${fx(rx * 2)}`,
              `<circle r="${fx(rx - line / 2)}" style="fill:none;stroke:${c};stroke-width:${fx(line)}"/>`,
              { '--t': `${fx(-i * 0.8)}s`, '--dots': 2 }
            );
          })
          .join('')
      ) +
      screen(dawnPlanet(r, planet, w, h, m, { x: w / 2, y: planet.y - q })),
    'ringworld-cut'
  );
}

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

/**
 * The ribbon of a great ring built round a planet, arching up over us: how to
 * find places on it. ring: its ellipse { cx, cy, rx, ry, rot }; M: the screen's
 * shorter side. It's in N pieces from its right leg (0) over the top to its
 * left leg (N). at(i, f) is the place on piece i a part f of the way across,
 * from its outer edge (0) to its inner one (1); part() is the stretch of
 * it from piece i0 to i1 and from f0 to f1 across, as path commands (f0 and f1
 * can each be a function of i), and line() a line along it.
 */
function ringRibbon({ cx, cy, rx, ry, rot, low = 0.03 }, M) {
  const N = 360;
  // (low: how much further than half round it goes on the right. The legs end off the screen, or behind
  // the planet: further round, they'd come back)
  const [A0, A1] = [-low * Math.PI, 1.03 * Math.PI];
  const [cos, sin] = [Math.cos((rot * Math.PI) / 180), Math.sin((rot * Math.PI) / 180)];
  /** Its angle at piece i (0 is to the right, a quarter turn is the top). */
  const angle = (i) => A0 + (i / N) * (A1 - A0);
  /** How wide it is there: narrow far away at the top, wider as it comes towards us. */
  const width = (i) => M * (0.042 + 0.11 * Math.max(0, 1 - Math.sin(angle(i))) ** 1.3);
  /** The place on piece i, f of the way across. */
  const at = (i, f) => {
    const a = angle(i);
    const off = width(i) * f;
    let nx = Math.cos(a) / rx;
    let ny = -Math.sin(a) / ry;
    const long = Math.hypot(nx, ny);
    [nx, ny] = [nx / long, ny / long];
    const [x, y] = [rx * Math.cos(a) - nx * off, -ry * Math.sin(a) - ny * off];
    return [cx + x * cos - y * sin, cy + x * sin + y * cos];
  };
  /** A number, or a function of i that gives one. */
  const of = (f, i) => (typeof f === 'function' ? f(i) : f);
  /** The part from piece i0 to i1, and from f0 to f1 across. */
  const part = (i0, i1, f0, f1) => {
    const pts = [];
    for (let i = i0; i <= i1; i++) pts.push(at(i, of(f0, i)));
    for (let i = i1; i >= i0; i--) pts.push(at(i, of(f1, i)));
    return `M${pts.map((p) => p.map(fx).join(' ')).join('L')}Z`;
  };
  /** A line along it from piece i0 to i1, f of the way across. */
  const line = (f, i0 = 0, i1 = N) => {
    let d = '';
    for (let i = i0; i <= i1; i++) d += `${i > i0 ? 'L' : 'M'}${at(i, of(f, i)).map(fx).join(' ')}`;
    return d;
  };
  return { N, at, part, line, width };
}

/**
 * The ring itself: seas, land, forest, desert and snow on its inside, clouds
 * over them, and a wall of metal with lights in it along its edge. Gives { back:
 * its drawing, shape: its outline, wall: the wall's, outer: the line along the
 * outside of the wall (as path commands), lamps: the wall's lights, as [x, y,
 * how far along the ring from 0 to 1, size] }. busy: more hills and clouds, for
 * a ring that's seen from nearby.
 */
function ringLand(r, ribbon, M, busy = 1) {
  const { N, at, part, line, width } = ribbon;
  /** Smooth ups and downs along the ring (0 to 1), a new height every `step` pieces. */
  const hills = (step) => {
    const heights = Array.from({ length: Math.ceil(N / step) + 2 }, () => r());
    return (i) => {
      const k = Math.floor(i / step);
      const t = (1 - Math.cos(((i % step) / step) * Math.PI)) / 2;
      return heights[k] * (1 - t) + heights[k + 1] * t;
    };
  };
  const [big, wander, north, south, fine, finer] = [
    hills(28),
    hills(13),
    hills(5),
    hills(5),
    hills(2),
    hills(2),
  ];
  /**
   * Where the ground is higher than `level`, as path commands: wider across the
   * ring where it's higher. grow: how much wider; rough: how ragged its coasts.
   */
  const above = (level, grow, rough = 0.2) => {
    let d = '';
    let run = [];
    /** One stretch of it is done: out along one coast and back along the other. */
    const done = () => {
      if (run.length > 1)
        d += `M${[...run.map(([i, a]) => at(i, a)), ...run.reverse().map(([i, , b]) => at(i, b))].map((p) => p.map(fx).join(' ')).join('L')}Z`;
      run = [];
    };
    for (let i = 0; i <= N; i++) {
      const high = big(i);
      if (high <= level) {
        done();
        continue;
      }
      const half = Math.min(((high - level) / (1 - level)) * grow, 0.48);
      const mid = 0.5 + (wander(i) - 0.5) * 0.5;
      const ragged = Math.min(1, half * 5); // (it comes to a point at its ends)
      run.push([
        i,
        mid - half + ((north(i) - 0.5) * rough + (fine(i) - 0.5) * rough * 0.45) * ragged,
        mid + half + ((south(i) - 0.5) * rough + (finer(i) - 0.5) * rough * 0.45) * ragged,
      ]);
    }
    done();
    return d;
  };
  const [land, desert] = [above(0.34, 1.4), above(0.7, 0.9, 0.3)];
  /** A soft patch on piece i, f of the way across, long along the ring: `long` and `thick` in ring widths. */
  const patchAt = (i, f, long, thick, fill, o) => {
    const [x, y] = at(i, f);
    const [u, v] = at(Math.min(N, i + 1), f);
    const w = width(i);
    return `<ellipse cx="${fx(x)}" cy="${fx(y)}" rx="${fx(w * long)}" ry="${fx(w * thick)}" transform="rotate(${fx((Math.atan2(v - y, u - x) * 180) / Math.PI)} ${fx(x)} ${fx(y)})" style="fill:url(#${fill});fill-opacity:${fx(o)}"/>`;
  };
  // hills and hollows, so that nothing is one flat colour
  let ground = '';
  for (let k = 0; k < (N / 2.4) * busy; k++)
    ground += patchAt(
      Math.floor(r() * N),
      r(),
      between(r, 0.15, 0.6),
      between(r, 0.05, 0.16),
      r() < 0.55 ? 'ringworld-hollow' : 'ringworld-hill',
      between(r, 0.4, 1)
    );
  // clouds: puffs in rows along the ring, thicker in some places than in others
  let clouds = '';
  for (let c = 0; c < (N / 12) * busy; c++) {
    const [i0, f0, slant] = [r() * N, between(r, 0.08, 0.92), between(r, -0.05, 0.05)];
    const n = 4 + Math.floor(r() * 7);
    for (let k = 0; k < n; k++) {
      const i = Math.floor(i0 + k * between(r, 1.6, 3));
      if (i < N)
        clouds += patchAt(
          i,
          f0 + slant * k + between(r, -0.05, 0.05),
          between(r, 0.16, 0.42),
          between(r, 0.05, 0.12),
          'ringworld-cloud',
          between(r, 0.5, 1)
        );
    }
  }
  // the wall along its outer edge: thicker where it's near, in panels of metal, a light on every other one
  /** How far out the wall reaches at piece i, in ring widths. */
  const out = (i) => -(0.17 + 0.2 * (1 - Math.sin((i / N) * Math.PI)) ** 1.2);
  const wall = part(0, N, out, 0);
  const panels = ['', ''];
  let seams = '';
  const lamps = [];
  for (let i = 0; i < N; i += 5) {
    const kind = r();
    if (kind < 0.55)
      panels[kind < 0.28 ? 0 : 1] += part(i, Math.min(N, i + 5), out, (k) => out(k) * between(r, 0.4, 0.6));
    seams += `M${at(i, out(i)).map(fx).join(' ')}L${at(i, 0).map(fx).join(' ')}`;
    if (i % 2) lamps.push([...at(i + 2.5, out(i) * 0.5).map(fx), fx(i / N), fx(width(i) * -out(i) * 0.24)]);
  }
  let ribs = '';
  for (let i = 0; i <= N; i += 20) ribs += `M${at(i, 0).map(fx).join(' ')}L${at(i, 1).map(fx).join(' ')}`;
  const shape = part(0, N, 0, 1);
  /** A stroke along some path: its colour, its width and how strong it is. */
  const pen = (d, c, w, o = 1) =>
    `<path d="${d}" style="fill:none;stroke:${c};stroke-width:${fx(w)};stroke-opacity:${o};stroke-linejoin:round"/>`;
  const back =
    `<defs><clipPath id="ringworld-ground"><path d="${shape}"/></clipPath>${rad('ringworld-hollow', [
      [0, '#04202a', 0.5],
      [1, '#04202a', 0],
    ])}${rad('ringworld-hill', [
      [0, '#e6ffe0', 0.34],
      [1, '#e6ffe0', 0],
    ])}${rad('ringworld-cloud', [
      [0, '#ffffff', 0.95],
      [0.55, '#f0fbff', 0.5],
      [1, '#e2f6ff', 0],
    ])}</defs>` +
    `<path d="${shape}" style="fill:#0e5a70"/><g clip-path="url(#ringworld-ground)">` +
    // (shallows round the coasts)
    pen(land, '#2fa8ad', M * 0.014, 0.4) +
    pen(land, '#57cfc8', M * 0.006, 0.45) +
    `<path d="${land}" style="fill:#5f9a6c"/><path d="${above(0.5, 0.85, 0.34)}" style="fill:#3c7753"/>` +
    pen(desert, '#8f9560', M * 0.007, 0.6) +
    `<path d="${desert}" style="fill:#c39a68"/>` +
    ground +
    clouds +
    // shade along both edges, as the inside of a ring is hollow, and the haze of its air
    `<path d="${part(0, N, 0, 0.16)}${part(0, N, 0.84, 1)}" style="fill:#03131c;fill-opacity:.32"/><path d="${part(0, N, 0, 0.07)}${part(0, N, 0.93, 1)}" style="fill:#03131c;fill-opacity:.4"/>` +
    pen(line(0.13), '#a8f0f2', M * 0.004, 0.28) +
    pen(line(0.87), '#a8f0f2', M * 0.004, 0.22) +
    pen(ribs, '#04121b', 1, 0.4) +
    '</g>' +
    `<path d="${wall}" style="fill:#46606f"/><path d="${panels[0]}" style="fill:#5f7b8c"/><path d="${panels[1]}" style="fill:#33495a"/>` +
    pen(
      line((i) => out(i) * 0.5),
      '#1f3240',
      M * 0.0035
    ) +
    pen(seams, '#1a2a36', 1, 0.9) +
    `<path d="${part(0, N, 1, 1.07)}" style="fill:#3b5263"/>`;
  return { back, shape, wall, lamps, outer: line(out) };
}

/** A soft halo of the colour c along the outer edge of a ring { cx, cy, rx, ry, rot }: an oval of light, a bit bigger than it is. */
function ringHalo({ cx, cy, rx, ry, rot }, M, c) {
  const big = 1 + (M * 0.13) / Math.min(rx, ry);
  const light = rad('ringworld-halo', [
    [0.88 / big, c, 0],
    [0.985 / big, c, 0.3],
    [1.01 / big, c, 0.34],
    [1.04 / big, c, 0.17],
    [1.09 / big, c, 0.06],
    [1, c, 0],
  ]);
  return `<defs>${light}</defs><ellipse rx="${fx(rx * big)}" ry="${fx(ry * big)}" transform="translate(${fx(cx)} ${fx(cy)}) rotate(${rot})" style="fill:url(#ringworld-halo)"/>`;
}

/** The planet's ground by night, seen from just above it: its middle (x, y), q to its edge, W x H the screen; the sun comes up at `sun`. */
function dawnPlanet(r, { x, y, r: q }, W, H, M, sun) {
  /** Its edge's height at px. */
  const limb = (px) => y - Math.sqrt(Math.max(q * q - (px - x) ** 2, 0));
  let h =
    `<defs>${rad(
      'ringworld-air',
      [
        [(q / (q + M * 0.09)) * 1 - 0.002, '#ff9a3c', 0.55],
        [1, '#ff9a3c', 0],
      ],
      x,
      y,
      q + M * 0.09
    ).replace('<radialGradient ', '<radialGradient gradientUnits="userSpaceOnUse" ')}` +
    `<radialGradient id="ringworld-dawn" gradientUnits="userSpaceOnUse" cx="${fx(sun.x)}" cy="${fx(sun.y)}" r="${fx(Math.max(W, H) * 0.7)}" gradientTransform="translate(${fx(sun.x)} ${fx(sun.y)}) scale(1 .22) translate(${fx(-sun.x)} ${fx(-sun.y)})"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".06" stop-color="#ffb066" stop-opacity=".8"/><stop offset=".35" stop-color="#ff9a3c" stop-opacity=".22"/><stop offset="1" stop-color="#ff9a3c" stop-opacity="0"/></radialGradient>` +
    `${rad('ringworld-lit', [
      [0, '#ffc98f', 0.75],
      [0.5, '#e98a45', 0.3],
      [1, '#e98a45', 0],
    ])}${rad('ringworld-dim', [
      [0, '#5d8096', 0.4],
      [0.5, '#4d6d82', 0.16],
      [1, '#4d6d82', 0],
    ])}${rad('ringworld-city', [
      [0, '#ffb45c', 0.42],
      [1, '#ff9a3c', 0],
    ])}</defs>` +
    `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(q + M * 0.09)}" style="fill:url(#ringworld-air)"/>` +
    `<rect width="${fx(W)}" height="${fx(H)}" style="fill:url(#ringworld-dawn)"/>` +
    `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(q)}" style="fill:#060e16"/>`;
  // everything on it lies flatter towards the edge, where we see it from the side
  /** Something soft lying on the ground at px, `down` px below the edge, w wide. */
  const lying = (px, down, w, fill) => {
    const flat = Math.min(0.5, 0.05 + (down / M) * 0.9);
    const turn = (Math.asin(Math.max(-1, Math.min(1, (px - x) / q))) * 180) / Math.PI;
    const py = limb(px) + down;
    return `<ellipse cx="${fx(px)}" cy="${fx(py)}" rx="${fx(w)}" ry="${fx(w * flat)}" transform="rotate(${fx(turn)} ${fx(px)} ${fx(py)})" style="fill:url(#${fill})"/>`;
  };
  const deep = H - limb(W / 2);
  let lamps = '';
  for (let i = 0; i < (W / M) * 14; i++) {
    // towns, with their lights
    const [px, down] = [r() * W, deep * (0.1 + 0.95 * r() ** 0.8)];
    const w = M * between(r, 0.02, 0.06);
    h += lying(px, down, w * 1.5, 'ringworld-city');
    for (let k = 0; k < 16; k++)
      lamps += `M${fx(px + (r() + r() - 1) * w)} ${fx(limb(px) + down + (r() + r() - 1) * w * 0.3)}h.01`;
  }
  h += `<path d="${lamps}" style="stroke:#ffcf8f;stroke-opacity:.85;stroke-width:${fx(1 + M * 0.0012)};stroke-linecap:round"/>`;
  for (let i = 0; i < (W / M) * 46; i++) {
    // clouds, in rows, the ones near the sun lit by it
    const down = deep * (0.015 + r() ** 1.7);
    const px = r() * W;
    const near = Math.hypot(px - sun.x, (limb(px) + down - sun.y) * 2.2) < M * 0.62;
    for (let k = 0; k < 3; k++)
      h += lying(
        px + (r() - 0.5) * M * 0.16,
        down + r() * M * 0.014,
        M * between(r, 0.02, 0.075),
        near ? 'ringworld-lit' : 'ringworld-dim'
      );
  }
  return (
    h +
    `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(q)}" style="fill:none;stroke:#ffb066;stroke-width:1.6;stroke-opacity:.85"/>` +
    // the edge of the day creeping over it near the sun
    `<rect width="${fx(W)}" height="${fx(H)}" style="fill:url(#ringworld-dawn);opacity:.32"/>`
  );
}

/** A ball in space, 100 from its middle to its edge, about (0, 0), lit from its lower right: bands: [[y, colour]...] from the top down, or none for a moon. */
const farWorld = (id, bands) =>
  `<defs><clipPath id="far-${id}"><circle r="100"/></clipPath>${rad(
    `far-${id}-night`,
    [
      [0, '#03080e', 0],
      [0.4, '#03080e', 0.4],
      [0.62, '#03080e', 0.92],
      [1, '#03080e', 0.97],
    ],
    0.93,
    0.95,
    1.05
  )}${lin(
    `far-${id}-rim`,
    [
      [0.55, '#e8fbff', 0],
      [1, '#e8fbff', 0.8],
    ],
    [0, 0, 1, 1]
  )}</defs><g clip-path="url(#far-${id})">${
    bands
      ? bands
          .map(([y, c]) => `<path d="M-110 ${y}Q0 ${y + 26} 110 ${y}V110H-110Z" style="fill:${c}"/>`)
          .join('') +
        '<path d="M-110 10Q0 36 110 10M-110 34Q0 60 110 34M-110 62Q0 88 110 62" style="fill:none;stroke:#dff3ee;stroke-width:2;stroke-opacity:.35"/><ellipse cx="42" cy="39" rx="19" ry="8.500" transform="rotate(-9 42 39)" style="fill:#d98a5a"/><ellipse cx="42" cy="39" rx="11" ry="4.500" transform="rotate(-9 42 39)" style="fill:#efb488"/>'
      : '<circle r="101" style="fill:#c4d3dc"/><circle cx="30" cy="34" r="20" style="fill:#8fa5b3"/><circle cx="58" cy="-8" r="13" style="fill:#8fa5b3"/><circle cx="-6" cy="66" r="15" style="fill:#8fa5b3"/><circle cx="2" cy="12" r="9" style="fill:#8fa5b3"/>'
  }<circle r="101" style="fill:url(#far-${id}-night)"/></g><circle r="99" style="fill:none;stroke:url(#far-${id}-rim);stroke-width:2.500"/>`;

/** A giant planet of many bands, with a storm on it, 100 from its middle to its edge, about (0, 0). */
const bandedGiant = () =>
  farWorld('giant', [
    [-110, '#4e7a88'],
    [-70, '#6fa0a8'],
    [-46, '#3f6675'],
    [-22, '#8fb7b5'],
    [2, '#5a8a95'],
    [24, '#a9c9bd'],
    [44, '#4e7a88'],
    [70, '#7fa9ab'],
  ]);

/** What a ship's trail is painted with. */
const shipTrail = () =>
  lin(
    'ringworld-trail',
    [
      [0, '#2fd6e0', 0],
      [1, '#8ff3f8', 0.85],
    ],
    [0, 0, 1, 0]
  );

/** A ship flying to the right with its engines lit, in an 80 x 20 box from (-60, -10). Its trail is painted with shipTrail. */
const RING_SHIP =
  '<path d="M-60-2.200H-11V-.6H-60ZM-60 .6H-11V2.200H-60Z" style="fill:url(#ringworld-trail)"/><circle cx="-11" cy="-1.400" r="2" style="fill:#d8ffff"/><circle cx="-11" cy="1.400" r="2" style="fill:#d8ffff"/>' +
  '<path d="M-12-3.600L2-3L9-1.400L18 0L9 1.400L2 3L-12 3.600L-9.500 0Z" style="fill:#7d95a6"/><path d="M-9.500 0L18 0L9 1.400L2 3L-12 3.600Z" style="fill:#46596a"/>' +
  '<path d="M-7-3.300L-3-9.400L1-8.600L3-2.900ZM-7 3.300L-3 9.400L1 8.600L3 2.900Z" style="fill:#5d7486"/><path d="M-3-9.400L1-8.600M-3 9.400L1 8.600" style="stroke:#ff9a3c;stroke-width:.9"/><path d="M5-1.100L11-.5L11 .5L5 1.100Z" style="fill:#9ff4fa"/><path d="M-6-1.200H2M-6 1.300H1" style="stroke:#2c3c4a;stroke-width:.6"/>';

/** Three ships flying together, in a 126 x 56 box from (-104, -30). */
const ringShips = () =>
  put(RING_SHIP, 0, -10, 1) + put(RING_SHIP, -34, 9, 0.62) + put(RING_SHIP, -52, -22, 0.55);

/** A display's lock on to something: two broken circles and a cross, with corners inside, 100 across about (0, 0). */
const RETICLE =
  '<g style="fill:none;stroke:#2fd6e0;stroke-opacity:.75"><circle r="46" style="stroke-width:1.6;stroke-dasharray:22 6 4 6"/><circle r="37" style="stroke-width:1;stroke-dasharray:2 5"/><path d="M0-50V-40M0 40V50M-50 0H-40M40 0H50" style="stroke-width:1.8"/><path d="M-20-12V-20H-12M12-20H20V-12M20 12V20H12M-12 20H-20V12" style="stroke:#ff9a3c;stroke-opacity:1;stroke-width:3"/></g>';

// ---------------- small helpers ----------------

let drawings = 0;
/** Give what's in a drawing (its gradients and clip paths) ids that no other drawing on the page has: they end in its number. */
function own(html, n = ++drawings) {
  return html.replace(/( id="|url\(#|href="#)([\w-]+)/g, `$1$2-${n}`);
}

/** A random number from a to b. */
const between = (r, a, b) => a + r() * (b - a);
/** An angle for CSS: 12.345 -> "12.35deg". */
const deg = (d) => `${fx(d)}deg`;
/** An SVG as big as the scene, drawn in its pixels. */
const screen = (inner, cls = 'ringworld-full') =>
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
 * A <div> of a scene, as HTML (ringworld.css places it absolutely). `cls`: its classes;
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
 * A wave of tiles lighting up. Each tile is [cls, left px, top px, f] where f
 * (0..1) is how far along the wave it is; the wave crosses in `secs`.
 * Tiles that light at about the same moment share one animated layer (30
 * steps across the wave), so a big screen animates ~30 layers, not ~1,000 tiles.
 */
function litWave(tiles, { secs = 2, o = 0.5, dur = 1.3 } = {}) {
  const STEPS = 30;
  const groups = new Map();
  for (const [cls, x, y, f] of tiles) {
    const step = Math.round(Math.min(Math.max(f, 0), 1) * STEPS);
    if (!groups.has(step)) groups.set(step, '');
    groups.set(step, groups.get(step) + `<div class="${cls}" style="left:${fx(x)}px;top:${fx(y)}px"></div>`);
  }
  let h = '';
  for (const [step, inner] of groups) {
    h += el(
      'ringworld-glit',
      { '--t': `${fx(0.25 + (step / STEPS) * secs)}s`, '--o': o, '--dur': `${dur}s` },
      inner
    );
  }
  return h;
}
/** One of a list, at random. */
const pick = (r, list) => list[Math.floor(r() * list.length)];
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
const lin = (id, stops, [x1, y1, x2, y2] = [0, 0, 0, 1]) =>
  `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${gradientStops(stops)}</linearGradient>`;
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
/** A part of the scene that moves or fades: an SVG in the scene's own pixels, no bigger than from `top` down to `bottom`. */
function band(W, H, cls, vars, inner, top, bottom = H) {
  const y = Math.max(0, Math.floor(top));
  const h = Math.ceil(bottom) - y;
  return sprite(cls, 0, y, W, h, `0 ${y} ${fx(W)} ${h}`, inner, vars);
}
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
/** A star that shines: four thin rays and a round heart, in a 40 x 40 box about (0, 0). */
const GLINT =
  '<path d="M0-20C.9-4 4-.9 20 0C4 .9 .9 4 0 20C-.9 4-4 .9-20 0C-4-.9-.9-4 0-20Z" style="fill:#fff"/>' +
  '<circle r="7" style="fill:#cfe0ff;fill-opacity:.35"/>';

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="ringworld ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'radial-gradient(circle, #14283a, #050d16)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'ring', name: { en: 'Ring world', es: 'Mundo anillo' }, draw: (s) => ringWorld(s) },
  {
    id: 'piece',
    name: { en: 'Part of the ring', es: 'Parte del anillo' },
    fills: true,
    wide: true,
    draw: (w, h) => ringPiece(w, h),
  },
  { id: 'ship', name: { en: 'Ship', es: 'Nave' }, draw: (s) => ship(s) },
  {
    id: 'sunrise',
    name: { en: 'Sunrise from space', es: 'Amanecer desde el espacio' },
    fills: true,
    draw: (w, h) => sunrise(w, h),
  },
  { id: 'giant', name: { en: 'Giant planet', es: 'Planeta gigante' }, draw: (s) => giant(s) },
  {
    id: 'display',
    name: { en: 'Ship’s display', es: 'Pantalla de la nave' },
    fills: true,
    wide: true,
    draw: (w, h) => display(w, h),
  },
  {
    id: 'ships',
    name: { en: 'Ships passing', es: 'Naves que pasan' },
    fills: true,
    draw: (w, h) => shipsPassing(w, h),
  },
  {
    id: 'waves',
    name: { en: 'Waves of light', es: 'Ondas de luz' },
    fills: true,
    draw: (w, h) => waves(w, h),
  },
];
