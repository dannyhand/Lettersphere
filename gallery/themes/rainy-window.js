/*! Rainy Window, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A street in the city by night, blurred beyond the wet glass of a window:
// lamps, shops and passing cars, drops landing and running down, and on the
// sill cocoa, books, a candle and a plant. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and rainy-window.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="rainy-window.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, mug } from './rainy-window.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = mug(260); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, mug, street, rainOnGlass, plant, candle,
// paperBoat, books, sunInTheMist, rainyWindowClassic, classicWin.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(49), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="rainy-window rainy-window-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Rainy Window: a street in the city by night, blurred beyond the wet glass of
 * a window: lamps, shops and passing cars, drops landing and running down. On
 * the sill, in the warm light of the room: cocoa, books, a candle and a plant.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const [vx, vy] = wide ? [W * 0.5, H * 0.56] : [W * 0.53, H * 0.5]; // where the street runs to
  const side = M * 0.03;
  const sill = H - Math.max(M * (wide ? 0.13 : 0.12), H * 0.075);
  const [blurred, lights] = rainyStreet(r, W, H, M, [vx, vy]);
  layout.rain = { side, sill };
  let h =
    defs(beamPaint()) +
    el('rainy-window-glow', {
      background: 'linear-gradient(#060a16, #0d1430 30%, #232348 50%, #0b0f1e 62%)',
    }) +
    screen(outOfFocus(W, H, M * 0.0085, blurred) + outOfFocus(W, H, M * 0.0022, lights));
  // a traffic light changing, and cars: some coming, some going
  const [tx, ty, tq] = [vx + (W - vx) * 0.36, vy - vy * 0.1, M * 0.026];
  h += el(
    'rainy-window-signal',
    {
      left: `${fx(tx - tq)}px`,
      top: `${fx(ty - tq)}px`,
      width: `${fx(tq * 2)}px`,
      height: `${fx(tq * 2)}px`,
      '--d': '14s',
    },
    '<i class="rainy-window-red"></i><i class="rainy-window-green"></i>'
  );
  for (let i = 0; i < 4; i++) {
    const coming = i % 2 === 0;
    const s = M * 0.34; // (as big as it is when it's next to us)
    h += el(
      `rainy-window-traffic${coming ? '' : ' rainy-window-going'}`,
      {
        left: `${fx(vx - s / 2)}px`,
        top: `${fx(vy - s * 0.12)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s * 0.75)}px`,
        '--dx': `${fx((coming ? -1 : 1) * Math.min(vx, W - vx) * (wide ? 0.42 : 0.62))}px`,
        '--dy': `${fx((sill - vy) * 1.08)}px`,
        '--d': `${fx(between(r, 10, 13))}s`,
        '--delay': `${fx(-3 - i * 3.4)}s`,
      },
      `<svg viewBox="-100 -24 200 150">${carLights(coming)}</svg>`
    );
  }
  // the glass
  h += screen(`<defs>${dropPaint()}</defs>${wetGlass(r, W, sill, M)}`);
  for (let i = 0; i < 10; i++) {
    // new drops landing on it and growing, now and then
    const q = M * between(r, 0.007, 0.015);
    h += sprite(
      'rainy-window-plink',
      between(r, 0.05, 0.93) * W,
      between(r, 0.05, 0.93) * sill,
      q * 2.4,
      q * 3,
      `${fx(-q * 1.2)} ${fx(-q * 1.5)} ${fx(q * 2.4)} ${fx(q * 3)}`,
      waterDrop(r, 0, 0, q, '#ffcf8a'),
      { '--d': `${fx(between(r, 5, 9))}s`, '--delay': `${fx(-r() * 9)}s` }
    );
  }
  for (let i = 0; i < 7; i++) {
    // and drops running down, stopping and starting
    const s = M * between(r, 0.02, 0.032);
    h += el(
      'rainy-window-run',
      {
        left: `${fx(between(r, 0.05, 0.92) * W)}px`,
        top: `${fx(-s * 5)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s * 5)}px`,
        '--fall': `${fx(sill + s * 5)}px`,
        '--d': `${fx(between(r, 7, 13))}s`,
        '--delay': `${fx(-r() * 13)}s`,
      },
      RUNNER
    );
  }
  // (the win's mist, and what's drawn in it, go here: on the glass, behind the frame)
  h += el('rainy-window-full rainy-window-pane', {});
  // the frame and the sill, and what's on it
  const u = M * (wide ? 0.0012 : 0.00125); // (how big a unit of the drawings is)
  const base = sill + (H - sill) * 0.3;
  /**
   * Something on the sill at x, `size` times as big as it's drawn, with its shadow. w: how far that
   * reaches to either side, about.
   */
  const stand = (art, x, size = 1, w = 40) =>
    `<ellipse cx="${fx(x + w * u * size * 0.25)}" cy="${fx(base)}" rx="${fx(w * u * size * 1.2)}" ry="${fx(w * u * size * 0.16)}" style="fill:#120a07;fill-opacity:.55"/>${put(art, x, base, u * size)}`;
  const mug = wide ? W * 0.085 : W * 0.135;
  const candle = wide ? W * 0.3 : W * 0.4;
  h += stays(
    screen(
      `<defs>${sillPaint()}</defs>${windowFrame(W, H, M, side, sill)}` +
        (wide ? stand(BOOKS, W * 0.19, 1, 78) : '') +
        stand(MUG, mug, 1, 36) +
        stand(PAPER_BOAT, wide ? W * 0.79 : W * 0.66, 0.8, 44) +
        stand(HOUSE_PLANT, wide ? W * 0.9 : W * 0.86, 1.05, 30) +
        stand(CANDLE_GLASS, candle, 0.9, 26) +
        `<ellipse cx="0" cy="${fx(H)}" rx="${fx(M * 0.9)}" ry="${fx(M * 0.5)}" style="fill:url(#rainy-window-lamp)"/>`
    )
  );
  // steam from the mug, and the candle's flame
  for (let i = 0; i < 2; i++)
    h += sprite(
      'rainy-window-steam',
      mug - 22 * u,
      base - 150 * u,
      44 * u,
      70 * u,
      '-22 -70 44 70',
      `<path d="${i ? 'M6 0C-6-14 16-26 4-42C-4-54 8-60 4-68' : 'M-5 0C8-14-14-28-4-44C4-56-8-60-3-69'}" style="fill:none;stroke:#fff;stroke-opacity:.5;stroke-width:6;stroke-linecap:round"/>`,
      { '--d': '5s', '--delay': `${-i * 2.5}s` }
    );
  h += sprite(
    'rainy-window-flameglow',
    candle - 90 * u,
    base - 125 * u,
    180 * u,
    180 * u,
    '-90 -90 180 180',
    '<circle r="90" style="fill:url(#rainy-window-flameglow)"/>',
    { '--d': '2.7s' }
  );
  return (
    h +
    sprite(
      'rainy-window-candleflame',
      candle - 9 * u,
      base - 59 * u,
      18 * u,
      27 * u,
      '-10 -28 20 30',
      CANDLE_FLAME,
      {
        '--d': '1.3s',
      }
    )
  );
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The glass mists
 * over, a finger draws a smiling sun in it with a heart and a star, and the sun
 * lights up.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.rainy-window-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 2.5);
  const layer = document.createElement('div');
  layer.className = 'rainy-window-win';
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
  layer.innerHTML = own(
    drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight),
    scene.dataset.n
  );
  scene.querySelector('.rainy-window-pane').append(layer);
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
 * Win: the glass mists over, a finger draws a smiling sun in it, with a heart
 * and a star, and the sun lights up: warm light spreads from it over the wet
 * glass, and drops run down from where the finger was.
 */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  const { side, sill } = layout.rain;
  const q = M * 0.125; // the sun, from its middle to its edge
  const [x, y] = [W / 2, sill * 0.4];
  let h = el('rainy-window-fog', {
    left: `${fx(side)}px`,
    right: `${fx(side)}px`,
    top: `${fx(side)}px`,
    height: `${fx(sill - side)}px`,
  });
  h += el('rainy-window-sunlight', {
    left: `${fx(x - M * 0.75)}px`,
    top: `${fx(y - M * 0.75)}px`,
    width: `${fx(M * 1.5)}px`,
    height: `${fx(M * 1.5)}px`,
  });
  // the finger's lines: [path, when it starts, how long it takes]
  const lines = [
    [`M${fx(q)} 0A${fx(q)} ${fx(q)} 0 1 1 ${fx(q * 0.985)} ${fx(-q * 0.17)}`, 0.45, 0.6],
    [`M${fx(-q * 0.42)} ${fx(q * 0.24)}Q0 ${fx(q * 0.78)} ${fx(q * 0.42)} ${fx(q * 0.24)}`, 1.1, 0.2],
    [
      `M${fx(-q * 0.34)} ${fx(-q * 0.32)}v${fx(q * 0.16)}M${fx(q * 0.34)} ${fx(-q * 0.32)}v${fx(q * 0.16)}`,
      1.25,
      0.15,
    ],
    ...Array.from({ length: 9 }, (_, i) => {
      const a = ((i * 40 - 90) * Math.PI) / 180;
      const [c, s] = [Math.cos(a), Math.sin(a)];
      return [
        `M${fx(c * q * 1.32)} ${fx(s * q * 1.32)}L${fx(c * q * 1.78)} ${fx(s * q * 1.78)}`,
        1.4 + i * 0.06,
        0.12,
      ];
    }),
  ];
  /** Lines drawn on the misted glass: clear, with a thin wet edge; `lit`: a second set over them, that lights up. */
  const drawn = (some, w, lit) =>
    some
      .map(([d, t, secs]) => {
        const time = `--t:${fx(t)}s;--d:${secs}s`;
        return lit
          ? `<path d="${d}" style="stroke:#ffdf8a;stroke-width:${fx(w * 0.72)}"/>`
          : `<path class="rainy-window-line" pathLength="1" d="${d}" style="${time};stroke:#dfe8f8;stroke-opacity:.5;stroke-width:${fx(w * 1.22)}"/><path class="rainy-window-line" pathLength="1" d="${d}" style="${time};stroke:#141b34;stroke-width:${fx(w)}"/>`;
      })
      .join('');
  const w = M * 0.021;
  const box = q * 2;
  /** The place for a drawing about (cx, cy), s px to each side of it. */
  const place = (cx, cy, s) => [
    cx - s,
    cy - s,
    s * 2,
    s * 2,
    `${fx(-s)} ${fx(-s)} ${fx(s * 2)} ${fx(s * 2)}`,
  ];
  h += sprite('rainy-window-drawing', ...place(x, y, box), drawn(lines, w));
  h += sprite('rainy-window-drawing rainy-window-shining', ...place(x, y, box), drawn(lines, w, true));
  // a heart and a star, smaller, one on each side below it
  const s = M * 0.05;
  const heart = [
    [
      `M0 ${fx(s * 0.95)}C${fx(-s * 1.5)} ${fx(-s * 0.1)} ${fx(-s * 0.95)} ${fx(-s * 1.2)} 0 ${fx(-s * 0.4)}C${fx(s * 0.95)} ${fx(-s * 1.2)} ${fx(s * 1.5)} ${fx(-s * 0.1)} 0 ${fx(s * 0.95)}`,
      2,
      0.4,
    ],
  ];
  const star = [
    [
      `M${[0, 144, 288, 72, 216, 0].map((a) => `${fx(Math.sin((a * Math.PI) / 180) * s * 1.4)} ${fx(-Math.cos((a * Math.PI) / 180) * s * 1.4)}`).join('L')}`,
      2.35,
      0.45,
    ],
  ];
  const off = Math.min(W * 0.3, M * 0.5);
  h += sprite('rainy-window-drawing', ...place(x - off, y + q * 2.7, s * 2), drawn(heart, w * 0.75));
  h += sprite('rainy-window-drawing', ...place(x + off, y + q * 2.5, s * 2), drawn(star, w * 0.75));
  // drops running down from the lines
  for (const [dx, dy, t] of [
    [-q * 0.55, q * 0.84, 1.3],
    [q * 0.36, q * 0.94, 1.6],
    [-off, q * 2.7 + s, 2.5],
    [off - s * 0.68, q * 2.5 + s * 0.95, 2.8],
  ]) {
    const d = M * 0.022;
    h += el(
      'rainy-window-trickle',
      {
        left: `${fx(x + dx - d / 2)}px`,
        top: `${fx(y + dy - d * 4.4)}px`,
        width: `${fx(d)}px`,
        height: `${fx(d * 5)}px`,
        '--fall': `${fx(M * between(r, 0.16, 0.3))}px`,
        '--t': `${t}s`,
      },
      RUNNER
    );
  }
  return h;
}

// ---------------- one thing at a time ----------------

/**
 * Something standing on a table, with its shadow, in a box of `size` px. art: its drawing, `wide` x
 * `high` units, standing on (0, 0); more: what goes over it, such as steam.
 */
const standing = (size, wide, high, art, more = '') =>
  box(
    size,
    size,
    screen(
      `<defs>${sillPaint()}</defs>${put(`<ellipse cx="${wide * 0.06}" rx="${wide * 0.52}" ry="${wide * 0.07}" style="fill:#0a0604;fill-opacity:.55"/>${art}`, size / 2, size * 0.5 + (high * size) / wide / 2.5, size / wide / 1.25)}`
    ) + more
  );

/** A mug of cocoa in a knitted cosy, `size` px across, steaming. */
export function mug(size) {
  const u = size / 140;
  const base = size * 0.5 + (112 * size) / 112 / 2.5;
  let steam = '';
  for (let i = 0; i < 2; i++)
    steam += sprite(
      'rainy-window-steam',
      size / 2 - 22 * u,
      base - 142 * u,
      44 * u,
      62 * u,
      '-22 -70 44 70',
      `<path d="${i ? 'M6 0C-6-14 16-26 4-42C-4-54 8-60 4-68' : 'M-5 0C8-14-14-28-4-44C4-56-8-60-3-69'}" style="fill:none;stroke:#fff;stroke-opacity:.5;stroke-width:6;stroke-linecap:round"/>`,
      { '--d': '5s', '--delay': `${-i * 2.5}s` }
    );
  return standing(size, 112, 112, `<g transform="translate(-10 0)">${MUG}</g>`, steam);
}

/** The street, its lamps and lights out of focus and cars coming and going, filling a box of `w` x `h` px. */
export function street(w, h, seed = 11) {
  const r = seeded(seed);
  const m = Math.min(w, h);
  const [vx, vy] = [w * 0.5, h * 0.52];
  const [blurred, lights] = rainyStreet(r, w, h, m, [vx, vy]);
  let cars = '';
  for (let i = 0; i < 4; i++) {
    const coming = i % 2 === 0;
    const s = m * 0.34;
    cars += el(
      `rainy-window-traffic${coming ? '' : ' rainy-window-going'}`,
      {
        left: `${fx(vx - s / 2)}px`,
        top: `${fx(vy - s * 0.12)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s * 0.75)}px`,
        '--dx': `${fx((coming ? -1 : 1) * w * 0.24)}px`,
        '--dy': `${fx((h - vy) * 1.1)}px`,
        '--d': `${fx(between(r, 7, 9))}s`,
        '--delay': `${fx(-2 - i * 2.4)}s`,
      },
      `<svg viewBox="-100 -24 200 150">${carLights(coming)}</svg>`
    );
  }
  return box(
    w,
    h,
    defs(beamPaint()) +
      el('rainy-window-full', {
        background: 'linear-gradient(#060a16, #0d1430 30%, #232348 50%, #0b0f1e 62%)',
      }) +
      screen(outOfFocus(w, h, m * 0.0085, blurred) + outOfFocus(w, h, m * 0.0022, lights)) +
      cars,
    'rainy-window-cut'
  );
}

/** Rain on a window: drops landing on the glass and running down it, filling a box of `w` x `h` px. */
export function rainOnGlass(w, h, seed = 5) {
  const r = seeded(seed);
  const m = Math.min(w, h);
  let lights = '';
  for (let i = 0; i < 9; i++)
    lights += bokeh(
      w * between(r, 0, 1),
      h * between(r, 0.3, 1),
      m * between(r, 0.08, 0.2),
      pick(r, CITY_LIGHTS),
      between(r, 0.14, 0.3)
    );
  let out = screen(
    `<defs>${dropPaint()}</defs>${outOfFocus(w, h, m * 0.01, lights)}${wetGlass(r, w, h, m * 1.9)}`
  );
  for (let i = 0; i < 8; i++) {
    const q = m * between(r, 0.014, 0.03);
    out += sprite(
      'rainy-window-plink',
      between(r, 0.05, 0.9) * w,
      between(r, 0.05, 0.85) * h,
      q * 2.4,
      q * 3,
      `${fx(-q * 1.2)} ${fx(-q * 1.5)} ${fx(q * 2.4)} ${fx(q * 3)}`,
      waterDrop(r, 0, 0, q, '#ffcf8a'),
      {
        '--d': `${fx(between(r, 5, 9))}s`,
        '--delay': `${fx(-r() * 9)}s`,
      }
    );
  }
  for (let i = 0; i < 6; i++) {
    const s = m * between(r, 0.045, 0.07);
    out += el(
      'rainy-window-run',
      {
        left: `${fx(between(r, 0.05, 0.92) * w)}px`,
        top: `${fx(-s * 5)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s * 5)}px`,
        '--fall': `${fx(h + s * 6)}px`,
        '--d': `${fx(between(r, 5, 9))}s`,
        '--delay': `${fx(-r() * 9)}s`,
      },
      RUNNER
    );
  }
  return box(
    w,
    h,
    el('rainy-window-full', { background: 'linear-gradient(#0a1022, #1b2042 70%, #2c2440)' }) + out,
    'rainy-window-cut'
  );
}

/** A plant in a clay pot, `size` px across. */
export const plant = (size) => standing(size, 150, 155, HOUSE_PLANT);

/** A candle burning in a glass, `size` px across. */
export function candle(size) {
  const u = size / 100;
  const base = size * 0.5 + (76 * size) / 80 / 2.5;
  return standing(
    size,
    80,
    76,
    CANDLE_GLASS,
    sprite(
      'rainy-window-flameglow',
      0,
      base - 95 * u,
      size,
      size,
      '-90 -90 180 180',
      '<circle r="90" style="fill:url(#rainy-window-flameglow)"/>',
      { '--d': '2.7s' }
    ) +
      sprite(
        'rainy-window-candleflame',
        size / 2 - 10 * u,
        base - 65.5 * u,
        20 * u,
        30 * u,
        '-10 -28 20 30',
        CANDLE_FLAME,
        { '--d': '1.3s' }
      )
  );
}

/** A boat folded from paper, `size` px across, on the water. */
export const paperBoat = (size) =>
  box(
    size,
    size,
    sprite('rainy-window-afloat', 0, 0, size, size, '-64 -96 128 128', PAPER_BOAT) +
      sprite(
        '',
        0,
        0,
        size,
        size,
        '-64 -96 128 128',
        '<path d="M-50 2Q-38-4-26 2T-2 2T22 2T46 2M-34 12Q-24 7-14 12T6 12T26 12M-16 21Q-8 17 0 21T16 21" style="fill:none;stroke:#8fb4e8;stroke-opacity:.7;stroke-width:3;stroke-linecap:round"/>'
      )
  );

/** Three books lying on each other, `size` px across. */
export const books = (size) => standing(size, 156, 64, BOOKS);

/** Misted glass, and a finger that draws a sun in it, again and again, filling a box of `w` x `h` px. */
export function sunInTheMist(w, h) {
  const m = Math.min(w, h);
  const q = m * 0.2;
  const line = m * 0.032;
  const parts = [
    [`M${fx(q)} 0A${fx(q)} ${fx(q)} 0 1 1 ${fx(q * 0.985)} ${fx(-q * 0.17)}`, 0.5, 1],
    [`M${fx(-q * 0.42)} ${fx(q * 0.24)}Q0 ${fx(q * 0.78)} ${fx(q * 0.42)} ${fx(q * 0.24)}`, 1.7, 0.4],
    [
      `M${fx(-q * 0.34)} ${fx(-q * 0.32)}v${fx(q * 0.16)}M${fx(q * 0.34)} ${fx(-q * 0.32)}v${fx(q * 0.16)}`,
      2.1,
      0.3,
    ],
    ...Array.from({ length: 9 }, (_, i) => {
      const a = ((i * 40 - 90) * Math.PI) / 180;
      const [c, s] = [Math.cos(a), Math.sin(a)];
      return [
        `M${fx(c * q * 1.32)} ${fx(s * q * 1.32)}L${fx(c * q * 1.78)} ${fx(s * q * 1.78)}`,
        2.5 + i * 0.12,
        0.2,
      ];
    }),
  ];
  let [clear, lit] = ['', ''];
  for (const [d, t, secs] of parts) {
    const time = `--t:${fx(t)}s;--d:${secs}s`;
    clear += `<path class="rainy-window-line" pathLength="1" d="${d}" style="${time};stroke:#dfe8f8;stroke-opacity:.5;stroke-width:${fx(line * 1.22)}"/><path class="rainy-window-line" pathLength="1" d="${d}" style="${time};stroke:#141b34;stroke-width:${fx(line)}"/>`;
    lit += `<path d="${d}" style="stroke:#ffdf8a;stroke-width:${fx(line * 0.72)}"/>`;
  }
  const at = [
    w / 2 - q * 2,
    h / 2 - q * 2,
    q * 4,
    q * 4,
    `${fx(-q * 2)} ${fx(-q * 2)} ${fx(q * 4)} ${fx(q * 4)}`,
  ];
  return box(
    w,
    h,
    el('rainy-window-full', { background: 'linear-gradient(#4a5676, #5f6a8a)' }) +
      el('rainy-window-dawn', {
        left: `${fx(w / 2 - m * 0.7)}px`,
        top: `${fx(h / 2 - m * 0.7)}px`,
        width: `${fx(m * 1.4)}px`,
        height: `${fx(m * 1.4)}px`,
      }) +
      sprite('rainy-window-drawing', ...at, clear) +
      sprite('rainy-window-drawing rainy-window-warming', ...at, lit),
    'rainy-window-cut'
  );
}

// Rainy Window Classic: the theme's first version.
/** A drop of water on its glass (x, y, and q px from its middle to its edge): dark at the rim, the lights behind showing through, a glint on top. */
const classicDrop = (x, y, q, warm) =>
  `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(q)}" style="fill:url(#rainy-window-bead)"/>` +
  `<path d="M${fx(x - q * 0.6)} ${fx(y + q * 0.35)}A${fx(q * 0.7)} ${fx(q * 0.7)} 0 0 0 ${fx(x + q * 0.6)} ${fx(y + q * 0.35)}" style="fill:none;stroke:${warm};stroke-opacity:.55;stroke-width:${fx(Math.max(0.8, q * 0.22))};stroke-linecap:round"/>` +
  `<circle cx="${fx(x - q * 0.32)}" cy="${fx(y - q * 0.38)}" r="${fx(Math.max(0.6, q * 0.22))}" style="fill:#fff;fill-opacity:.75"/>`;
/** One running down it, with the wet trail it leaves above it. */
const CLASSIC_RUNNER =
  '<svg viewBox="-10 -90 20 100" preserveAspectRatio="xMidYMax meet"><path d="M-1.4-88C-1.8-60-.6-30-2.6-4H2.6C.8-30 2-60 1.4-88Z" style="fill:url(#rainy-window-trail)"/><path d="M0-8C-4.5-2-5.6 2-5.6 4.2A5.6 5.6 0 0 0 5.6 4.2C5.6 2 4.5-2 0-8Z" style="fill:#16203a;fill-opacity:.55;stroke:#02040a;stroke-opacity:.6;stroke-width:1"/><path d="M-3.6 5.6A3.8 3.8 0 0 0 3.6 5.6" style="fill:none;stroke:#ffcf8a;stroke-opacity:.6;stroke-width:1.2;stroke-linecap:round"/><circle cx="-1.8" cy="1.4" r="1.2" style="fill:#fff;fill-opacity:.8"/></svg>';

/** Rainy Window Classic: the whole background as it was in the theme's first version, filling a box of `w` x `h` px. */
export function rainyWindowClassic(w, h) {
  const r = seeded(49);
  const m = Math.min(w, h);
  let glow = '';
  let city = '';
  // the glow of lit windows and signs, far off and soft
  for (let i = 0; i < 6; i++) {
    const x = r() * w;
    const n = m * between(r, 0.12, 0.3);
    glow += `<rect x="${fx(x - n / 2)}" y="${fx(h * between(r, 0.15, 0.45))}" width="${fx(n)}" height="${fx(h)}" rx="${fx(n * 0.4)}" style="fill:${pick(r, ['#2a3560', '#3a2f55', '#24425a'])};fill-opacity:.35"/>`;
  }
  // lights out of focus, more of them down in the street
  for (let i = 0; i < 52; i++) {
    const t = Math.pow(r(), 0.7);
    const y = h * (0.12 + t * 0.85);
    const q = m * between(r, 0.025, 0.09) * (0.7 + t * 0.5);
    const [x, c, o] = [r() * w, pick(r, CITY_LIGHTS), between(r, 0.1, 0.3)];
    city += `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(q)}" style="fill:${c};fill-opacity:${fx(o)};stroke:${c};stroke-opacity:${fx(o * 0.9)};stroke-width:${fx(Math.max(1, q * 0.06))}"/>`;
  }
  let out =
    el('rainy-window-full', { background: 'linear-gradient(#060a14, #0c1426 38%, #171a33 70%, #2a1d2e)' }) +
    screen(
      `<defs>${rad(
        'rainy-window-bead',
        [
          [0, '#c9d6ee', 0.1],
          [0.7, '#5d6b88', 0.18],
          [1, '#03060d', 0.7],
        ],
        0.45,
        0.4,
        0.6
      )}${lin('rainy-window-trail', [
        [0, '#b9c8e6', 0],
        [1, '#b9c8e6', 0.28],
      ])}${rad('rainy-window-corner', [
        [0, '#cfd8ea', 0.14],
        [1, '#cfd8ea', 0],
      ])}</defs>${glow}`
    ) +
    // (the win's lightning goes here: behind the lights and the glass)
    el('rainy-window-full rainy-window-old-sky', {}) +
    screen(outOfFocus(w, h, m * 0.006, city));
  // a traffic light changing, and cars passing below
  const [tx, ty, tq] = [w * between(r, 0.15, 0.85), h * between(r, 0.55, 0.7), m * 0.05];
  out += el(
    'rainy-window-signal',
    {
      left: `${fx(tx - tq)}px`,
      top: `${fx(ty - tq)}px`,
      width: `${fx(tq * 2)}px`,
      height: `${fx(tq * 2)}px`,
      '--d': '14s',
    },
    '<i class="rainy-window-red"></i><i class="rainy-window-green"></i>'
  );
  for (let i = 0; i < 2; i++) {
    const s = m * between(r, 0.2, 0.26);
    const [left, right] = [`${fx(-s * 1.2)}px`, `${fx(w + s * 0.2)}px`];
    out += el(
      'rainy-window-old-car',
      {
        left: '0',
        top: `${fx(h * between(r, 0.76, 0.88))}px`,
        width: `${fx(s)}px`,
        height: `${fx(s * 0.3)}px`,
        '--x0': i ? right : left,
        '--x1': i ? left : right,
        '--c': i ? '255, 75, 62' : '255, 241, 208',
        '--d': `${fx(between(r, 11, 16))}s`,
        '--delay': `${fx(-r() * 6 - i * 5)}s`,
      },
      '<i></i><i></i>'
    );
  }
  // the glass: old streaks, drops big and small, mist in the corners
  let glass = '';
  for (let i = 0; i < 9; i++) {
    const x = r() * w;
    const y0 = h * between(r, 0, 0.6);
    let d = `M${fx(x)} ${fx(y0)}`;
    let cx = x;
    for (let y = y0; y < h; y += 24) {
      cx += between(r, -3, 3);
      d += `L${fx(cx)} ${fx(y)}`;
    }
    glass += `<path d="${d}" style="fill:none;stroke:#aebfe0;stroke-opacity:.1;stroke-width:${fx(between(r, 2, 4))};stroke-linecap:round"/>`;
  }
  for (let i = 0; i < Math.round((w * h) / 1500); i++) {
    const big = r() < 0.12;
    glass += classicDrop(
      r() * w,
      r() * h,
      big ? between(r, 4, 8) : between(r, 1, 3),
      pick(r, ['#ffcf8a', '#ffb4b4', '#9fe3ff'])
    );
  }
  glass += `<ellipse cx="0" cy="${fx(h)}" rx="${fx(w * 0.6)}" ry="${fx(h * 0.22)}" style="fill:url(#rainy-window-corner)"/><ellipse cx="${fx(w)}" cy="${fx(h)}" rx="${fx(w * 0.5)}" ry="${fx(h * 0.18)}" style="fill:url(#rainy-window-corner)"/>`;
  out += screen(glass);
  // new drops landing on the glass and growing, and drops running down it
  for (let i = 0; i < 12; i++) {
    const q = between(r, 2.5, 6);
    out += sprite(
      'rainy-window-plink',
      r() * w - q,
      r() * h - q,
      q * 2,
      q * 2,
      `${fx(-q)} ${fx(-q)} ${fx(q * 2)} ${fx(q * 2)}`,
      classicDrop(0, 0, q * 0.9, '#ffcf8a'),
      { '--d': `${fx(between(r, 5, 9))}s`, '--delay': `${fx(-r() * 9)}s` }
    );
  }
  for (let i = 0; i < 7; i++) {
    const s = m * between(r, 0.02, 0.03);
    out += el(
      'rainy-window-run',
      {
        left: `${fx(r() * w)}px`,
        top: `${fx(-s * 5)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s * 5)}px`,
        '--fall': `${fx(h + s * 6)}px`,
        '--d': `${fx(between(r, 7, 13))}s`,
        '--delay': `${fx(-r() * 13)}s`,
      },
      CLASSIC_RUNNER
    );
  }
  return box(w, h, out, 'rainy-window-cut rainy-window-classic');
}

/**
 * Play the win that Rainy Window Classic had: lightning over the city. place:
 * the element rainyWindowClassic() was put in. Asked for again while it's
 * playing, or where less motion is asked for, it does nothing.
 */
export function classicWin(place) {
  const scene = place.querySelector('.rainy-window-classic');
  if (!scene || 'win' in scene.dataset || still()) return;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 3);
  const r = seeded(Math.random() * 1e9);
  const [w, h, m] = [scene.clientWidth, scene.clientHeight, Math.min(scene.clientWidth, scene.clientHeight)];
  const bx = w * between(r, 0.3, 0.7);
  /** The city's roofs, dark against the flash. */
  const roofs = () => {
    let d = `M0 ${fx(h)}`;
    for (let x = 0; x < w;) {
      const n = m * between(r, 0.06, 0.16);
      const top = h * between(r, 0.45, 0.78);
      d += `V${fx(top)}`;
      if (r() < 0.3) d += `H${fx(x + n * 0.45)}V${fx(top - m * 0.05)}H${fx(x + n * 0.55)}V${fx(top)}`;
      x += n;
      d += `H${fx(Math.min(x, w))}`;
    }
    return `${d}V${fx(h)}Z`;
  };
  // the bolt: a crooked line down, with two branches
  let bolt = `M${fx(bx)} 0`;
  const joints = [];
  for (let i = 0, x = bx, y = 0; i < 11; i++) {
    x += between(r, -24, 24);
    y += (h * 0.6) / 11;
    bolt += `L${fx(x)} ${fx(y)}`;
    joints.push([x, y]);
  }
  for (let i = 0; i < 2; i++) {
    let [x, y] = joints[2 + Math.floor(r() * 5)];
    bolt += `M${fx(x)} ${fx(y)}`;
    const way = r() < 0.5 ? -1 : 1;
    for (let k = 0; k < 4; k++) {
      x += way * between(r, 8, 22);
      y += (h * 0.6) / 14;
      bolt += `L${fx(x)} ${fx(y)}`;
    }
  }
  let out = '';
  // (flashes at 0.2 s and 2.1 s, each a double flicker: never more than two a second)
  for (const [t, peak] of [
    [0.2, 1],
    [2.1, 0.6],
  ])
    out += el(
      'rainy-window-old-flash',
      {
        '--t': `${t}s`,
        '--o': peak,
        background: `radial-gradient(ellipse at ${fx(bx)}px 15%, rgba(220, 232, 255, 0.75), rgba(150, 170, 220, 0.35) 45%, rgba(40, 50, 90, 0.2))`,
      },
      screen(`<path d="${roofs()}" style="fill:#070b16;fill-opacity:.92"/>`)
    );
  out += el(
    'rainy-window-old-flash',
    { '--t': '0.2s', '--o': 1 },
    screen(
      `<path d="${bolt}" style="fill:none;stroke:#cfe0ff;stroke-width:6;stroke-opacity:.35;stroke-linejoin:round"/><path d="${bolt}" style="fill:none;stroke:#fff;stroke-width:2.200;stroke-linejoin:round;stroke-linecap:round"/>`
    )
  );
  const layer = document.createElement('div');
  layer.className = 'rainy-window-win';
  layer.innerHTML = out;
  scene.querySelector('.rainy-window-old-sky').append(layer);
  onTheBeat(layer.getAnimations({ subtree: true }));
  setTimeout(() => {
    layer.remove();
    delete scene.dataset.win;
  }, WIN_MS + 100);
}

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

const CITY_LIGHTS = ['#ffb347', '#ffe2b0', '#ff5a4f', '#3fd0c9', '#ff6aa8', '#7aa8ff', '#ffd36b', '#ffb347'];

/** A light that's out of focus: a soft disc with a brighter rim. */
const bokeh = (x, y, q, c, o) =>
  `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(q)}" style="fill:${c};fill-opacity:${fx(o)};stroke:${c};stroke-opacity:${fx(o * 0.9)};stroke-width:${fx(Math.max(1, q * 0.07))}"/>`;

/**
 * A street in the city by night, seen from a window over it and out of focus:
 * towers in the haze, houses on both sides with their windows lit, street lamps
 * and shops, and the wet road they shine on. It all runs to (vx, vy). M: the
 * screen's shorter side. Gives [what's blurred, the round lights in front of
 * it].
 */
function rainyStreet(r, W, H, M, [vx, vy]) {
  let far = '';
  // towers far off, in the city's glow
  for (let i = 0; i < 13; i++) {
    const x = vx + ((i - 6) / 6) * M * 0.62 + between(r, -0.04, 0.04) * M;
    const w = M * between(r, 0.08, 0.16);
    const top = vy - H * between(r, 0.12, 0.36) * (1 - Math.abs(i - 6) / 16);
    far += `<rect x="${fx(x - w / 2)}" y="${fx(top)}" width="${fx(w)}" height="${fx(vy - top)}" style="fill:${pick(r, ['#262c50', '#2e2f58', '#222848'])}"/>`;
    for (let k = 0; k < 9; k++)
      if (r() < 0.6)
        far += `<rect x="${fx(x + between(r, -0.4, 0.3) * w)}" y="${fx(between(r, top + M * 0.02, vy))}" width="${fx(M * 0.011)}" height="${fx(M * 0.014)}" style="fill:${pick(r, ['#ffcf8a', '#ffcf8a', '#a9c6ff'])};fill-opacity:.7"/>`;
  }
  let houses = '';
  let road = '';
  let lights = '';
  const shades = new Map(); // colour -> the gradient its shine on the road is painted with
  /** A light on the wet road: a long soft streak of it, down from (x, y). */
  const shine = (x, y, w, c, o) => {
    if (!shades.has(c)) shades.set(c, `rainy-window-shine${shades.size}`);
    return `<ellipse cx="${fx(x)}" cy="${fx(y + w * 3)}" rx="${fx(w * 1.5)}" ry="${fx(w * 4.4)}" style="fill:url(#${shades.get(c)});fill-opacity:${fx(o)}"/>`;
  };
  for (const side of [-1, 1]) {
    const wide = side < 0 ? vx : W - vx; // how far it is to the edge of the screen
    const slope = (H * 0.93 - vy) / wide; // how steeply the pavement comes down to us
    /** How far down the pavement is, d px from the middle. */
    const foot = (d) => vy + d * slope;
    // the houses, one after another towards us, each darker and bigger than the last
    const edges = [0.05, 0.1, 0.17, 0.28, 0.44, 0.7, 1.08];
    edges.slice(1).forEach((to, i) => {
      const [a, b] = [edges[i] * wide, to * wide];
      const tall = (between(r, 0.5, 0.92) * vy) / wide;
      /** The place `u` of the way along the front (0 to 1) and v of the way down. */
      const at = (u, v) => {
        const d = a * (b / a) ** u;
        const [top, low] = [vy - d * tall, foot(d)];
        return [vx + side * d, top + (low - top) * v];
      };
      /**
       * A part of the front as a shape in the colour `c`: from u0 to u1 along it and from v0 to v1
       * down it (see `at`); o: how solid it is.
       */
      const piece = (u0, u1, v0, v1, c, o = 1) =>
        `<path d="M${[at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)].map((p) => p.map(fx).join(' ')).join('L')}Z" style="fill:${c}${o < 1 ? `;fill-opacity:${fx(o)}` : ''}"/>`;
      houses += piece(0, 1, 0, 1, mix(pick(r, ['#2b2f56', '#33305a', '#272d50']), '#0a0e1c', i / 6 + 0.1));
      const [across, down] = [3 + Math.floor(r() * 2), 7 + Math.floor(r() * 4)];
      for (let v = 0; v < down - 1; v++)
        for (let u = 0; u < across; u++) {
          if (r() > 0.42) continue;
          const c = pick(r, ['#ffbe6a', '#ffd9a0', '#ffa654', '#ffbe6a', '#9fc0ff', '#ff9fc4']);
          houses += piece(
            (u + 0.2) / across,
            (u + 0.78) / across,
            (v + 0.25) / down,
            (v + 0.78) / down,
            c,
            between(r, 0.3, 0.85)
          );
        }
      // a shop in the ground floor of some, lighting the pavement
      if (r() < 0.75) {
        const c = pick(r, ['#ffc77a', '#ff7fb0', '#5fe0d4', '#ffc77a', '#8fb4ff']);
        for (const u of [0.06, 0.38, 0.7])
          if (r() < 0.8)
            houses += piece(
              u,
              u + 0.24,
              1 - 0.78 / down,
              0.97,
              r() < 0.6 ? c : '#ffd9a0',
              between(r, 0.35, 0.7)
            );
        const [x, y] = at(0.5, 1);
        road += shine(x - side * (b - a) * 0.25, y - M * 0.01, Math.min((b - a) * 0.3, M * 0.05), c, 0.6);
      }
    });
    // the street lamps, bigger as they come nearer
    for (const t of [0.09, 0.14, 0.215, 0.33, 0.5, 0.77]) {
      const d = t * wide;
      const [x, y] = [vx + side * d * 0.86, vy - d * ((0.42 * vy) / wide)];
      const q = M * (0.008 + 0.062 * t);
      const c = pick(r, ['#ffbf66', '#ffcf85', '#ffb457']);
      lights += bokeh(x, y, q, c, 0.62 - t * 0.38);
      road += shine(x - side * d * 0.08, foot(d * 0.86) - q, q * 0.9, c, 0.95 - t * 0.5);
    }
    // signs, windows and the lights of parked cars, lower down
    for (let i = 0; i < 9; i++) {
      const t = between(r, 0.12, 1);
      const d = t * wide;
      lights += bokeh(
        vx + side * d,
        foot(d) - d * slope * between(r, 0.05, 0.55),
        M * (0.008 + 0.055 * t) * between(r, 0.7, 1.1),
        pick(r, CITY_LIGHTS),
        between(r, 0.22, 0.5) * (1.1 - t * 0.5)
      );
    }
  }
  // the line down the middle of the road, in dashes, and the glow of the sky on it
  let dashes = '';
  for (let k = 0, y = 0.06; y < 1; k++, y *= 1.42) {
    const [a, b] = [vy + (H - vy) * y, vy + (H - vy) * y * 1.2];
    const w = (H - vy) * 0.011;
    dashes += `M${fx(vx - w * y)} ${fx(a)}H${fx(vx + w * y)}L${fx(vx + w * y * 1.2)} ${fx(b)}H${fx(vx - w * y * 1.2)}Z`;
  }
  const glow = [
    [0, '#ffb27a', 0.62],
    [0.35, '#d98a8a', 0.34],
    [1, '#6a5a9a', 0],
  ];
  const tar = [
    [0, '#4a3d5c'],
    [0.18, '#1c2038'],
    [1, '#0b0f1e'],
  ];
  /** The gradient of one colour's shine. */
  const shade = ([c, id]) =>
    rad(id, [
      [0, c, 0.75],
      [0.4, c, 0.34],
      [1, c, 0],
    ]);
  const blurred =
    `<defs>${rad('rainy-window-cityglow', glow)}${lin('rainy-window-road', tar)}${[...shades].map(shade).join('')}</defs>` +
    `<ellipse cx="${fx(vx)}" cy="${fx(vy)}" rx="${fx(M * 0.8)}" ry="${fx(H * 0.3)}" style="fill:url(#rainy-window-cityglow)"/>${far}` +
    `<ellipse cx="${fx(vx)}" cy="${fx(vy)}" rx="${fx(M * 0.5)}" ry="${fx(H * 0.13)}" style="fill:url(#rainy-window-cityglow)"/>` +
    `<rect y="${fx(vy)}" width="${fx(W)}" height="${fx(H - vy)}" style="fill:url(#rainy-window-road)"/>` +
    `<ellipse cx="${fx(vx)}" cy="${fx(vy)}" rx="${fx(M * 0.2)}" ry="${fx((H - vy) * 0.62)}" style="fill:url(#rainy-window-cityglow);fill-opacity:.5"/>` +
    `<path d="${dashes}" style="fill:#fff0dc;fill-opacity:.4"/>${road}${houses}`;
  return [blurred, lights];
}

/** What the lights of cars shine on the road with: headlights (1), and red ones (2). */
const beamPaint = () =>
  ['#ffe9c4', '#ff4b3e']
    .map((c, i) =>
      rad(`rainy-window-beam${i + 1}`, [
        [0, c, 0.6],
        [0.5, c, 0.2],
        [1, c, 0],
      ])
    )
    .join('');

/** The two lights of a car, blurred, and their shine on the wet road: headlights, or red ones if it's going away. In a 200 x 150 box from (-100, -24). (Its page needs beamPaint.) */
const carLights = (coming) =>
  [-46, 46]
    .map(
      (x) =>
        `<ellipse cx="${x}" cy="56" rx="26" ry="70" style="fill:url(#rainy-window-beam${coming ? 1 : 2})"/><circle cx="${x}" r="19" style="fill:${coming ? '#ffe9c4' : '#ff4b3e'};fill-opacity:.6"/><circle cx="${x}" r="11" style="fill:${coming ? '#fffaf0' : '#ff9a86'};fill-opacity:.7"/>`
    )
    .join('');

/** What drops of water are painted with: dark at the top, the lights behind them upside down at the bottom. */
const dropPaint = () =>
  lin('rainy-window-drop', [
    [0, '#05080f', 0.72],
    [0.5, '#26304c', 0.42],
    [0.8, '#8fa3cc', 0.34],
    [1, '#dfe8fb', 0.5],
  ]) +
  lin('rainy-window-wet', [
    [0, '#b9c8e6', 0],
    [1, '#b9c8e6', 0.26],
  ]);

/** A big drop of water on the glass, q px from its middle to its edge: a bit lopsided, the city's lights upside down in it and a glint on top. (Its page needs dropPaint.) */
function waterDrop(r, x, y, q, c) {
  const [w, h, lean] = [q * between(r, 0.85, 1.1), q * between(r, 1, 1.3), q * between(r, -0.12, 0.12)];
  return (
    `<path d="M${fx(x + lean)} ${fx(y - h)}C${fx(x + w * 0.75)} ${fx(y - h * 0.92)} ${fx(x + w * 1.08)} ${fx(y - h * 0.05)} ${fx(x + w)} ${fx(y + h * 0.3)}C${fx(x + w * 0.9)} ${fx(y + h * 1.12)} ${fx(x - w * 0.9)} ${fx(y + h * 1.12)} ${fx(x - w)} ${fx(y + h * 0.3)}C${fx(x - w * 1.08)} ${fx(y - h * 0.05)} ${fx(x - w * 0.75)} ${fx(y - h * 0.92)} ${fx(x + lean)} ${fx(y - h)}Z" style="fill:url(#rainy-window-drop)"/>` +
    `<path d="M${fx(x - w * 0.62)} ${fx(y + h * 0.42)}Q${fx(x)} ${fx(y + h * 1.02)} ${fx(x + w * 0.62)} ${fx(y + h * 0.42)}Q${fx(x)} ${fx(y + h * 0.72)} ${fx(x - w * 0.62)} ${fx(y + h * 0.42)}Z" style="fill:${c};fill-opacity:.75"/>` +
    `<ellipse cx="${fx(x - w * 0.36)}" cy="${fx(y - h * 0.42)}" rx="${fx(w * 0.2)}" ry="${fx(h * 0.15)}" transform="rotate(-28 ${fx(x - w * 0.36)} ${fx(y - h * 0.42)})" style="fill:#fff;fill-opacity:.9"/>`
  );
}

/**
 * Wet glass, `W` x `H` px: drops big and small, thicker in some places than in
 * others, the tracks of drops that have run down it, and mist in its corners.
 */
function wetGlass(r, W, H, M) {
  const thick = Array.from({ length: 7 }, () => [r() * W, r() * H]);
  /** Somewhere on the glass, more often near one of the thick places. */
  const spot = () => {
    if (r() < 0.45) return [r() * W, r() * H];
    const [x, y] = pick(r, thick);
    return [x + (r() + r() - 1) * M * 0.34, y + (r() + r() - 1) * M * 0.5];
  };
  // tracks: a clear path with a string of small drops left on it
  let tracks = '';
  const beads = [];
  for (let i = 0; i < Math.round((W / M) * 5) + 2; i++) {
    let [x, y] = [r() * W, H * between(r, -0.05, 0.45)];
    const end = y + H * between(r, 0.25, 0.6);
    let d = `M${fx(x)} ${fx(y)}`;
    while (y < end) {
      const [x1, y1] = [x + between(r, -0.007, 0.007) * M, y + M * between(r, 0.03, 0.07)];
      d += `Q${fx(x)} ${fx((y + y1) / 2)} ${fx(x1)} ${fx(y1)}`;
      [x, y] = [x1, y1];
      if (r() < 0.55) beads.push([x, y, M * between(r, 0.002, 0.0055)]);
    }
    tracks += `<path d="${d}" style="fill:none;stroke:#aebfe0;stroke-opacity:.09;stroke-width:${fx(M * between(r, 0.005, 0.009))};stroke-linecap:round"/>`;
    beads.push([x, y, M * between(r, 0.011, 0.016)]); // (where it has stopped)
  }
  // drops: mostly specks, each a dark dot with a light one in it
  const area = (W * H) / (M * M);
  let [dark, bright, warm] = ['', '', ''];
  for (let i = 0; i < 230 * area; i++) {
    const [x, y] = spot();
    const q = M * between(r, 0.0012, 0.0042);
    dark += oval(x, y, q, q);
    bright += oval(x - q * 0.3, y - q * 0.35, q * 0.32, q * 0.32);
    warm += oval(x, y + q * 0.5, q * 0.55, q * 0.28);
  }
  let drops = '';
  for (const [x, y, q] of [
    ...beads,
    ...Array.from({ length: Math.round(46 * area) }, () => [...spot(), M * (0.0045 + 0.0135 * r() ** 2.6)]),
  ])
    drops += waterDrop(r, x, y, q, pick(r, ['#ffcf8a', '#ffbe78', '#ffb4b4', '#9fe3ff', '#ffe3b8']));
  return (
    `<defs>${rad('rainy-window-mist', [
      [0, '#cfd8ea', 0.17],
      [1, '#cfd8ea', 0],
    ])}</defs>${tracks}` +
    `<path d="${dark}" style="fill:#060a14;fill-opacity:.5"/><path d="${warm}" style="fill:#ffd9a4;fill-opacity:.4"/><path d="${bright}" style="fill:#fff;fill-opacity:.8"/>${drops}` +
    [
      [0, 1, 0.75, 0.24],
      [1, 1, 0.7, 0.2],
      [0, 0, 0.4, 0.1],
      [1, 0, 0.45, 0.12],
    ]
      .map(
        ([u, v, rx, ry]) =>
          `<ellipse cx="${fx(W * u)}" cy="${fx(H * v)}" rx="${fx(W * rx)}" ry="${fx(H * ry)}" style="fill:url(#rainy-window-mist)"/>`
      )
      .join('')
  );
}

/** A drop running down the glass: its head, and the wet trail it leaves above it. (Its page needs dropPaint.) */
const RUNNER =
  '<svg viewBox="-10 -90 20 100" preserveAspectRatio="xMidYMax meet"><path d="M-1.4-88C-1.8-60-.6-30-2.6-4H2.6C.8-30 2-60 1.4-88Z" style="fill:url(#rainy-window-wet)"/><path d="M0-9C-4.500-2-5.800 2-5.800 4.200A5.800 5.800 0 0 0 5.800 4.200C5.800 2 4.500-2 0-9Z" style="fill:url(#rainy-window-drop)"/><path d="M-3.800 5Q0 9.400 3.800 5Q0 6.900-3.800 5Z" style="fill:#ffcf8a;fill-opacity:.8"/><ellipse cx="-2" cy=".6" rx="1.100" ry="1.500" transform="rotate(20 -2 .6)" style="fill:#fff;fill-opacity:.9"/></svg>';

// What's on the window sill, each standing on (0, 0), lit from the left by a
// lamp in the room.
/** What it's all painted with. */
const sillPaint = () =>
  lin(
    'rainy-window-cup',
    [
      [0, '#f5e7d0'],
      [0.45, '#d9c5ab'],
      [1, '#7f6f68'],
    ],
    [0, 0, 1, 0]
  ) +
  lin(
    'rainy-window-cosy',
    [
      [0, '#c9574a'],
      [0.5, '#a23f3c'],
      [1, '#5a2630'],
    ],
    [0, 0, 1, 0]
  ) +
  lin(
    'rainy-window-pot',
    [
      [0, '#d98a5c'],
      [0.5, '#ad6040'],
      [1, '#5f3430'],
    ],
    [0, 0, 1, 0]
  ) +
  lin(
    'rainy-window-jar',
    [
      [0, '#fff3dc', 0.5],
      [0.2, '#fff3dc', 0.12],
      [0.8, '#fff3dc', 0.1],
      [1, '#fff3dc', 0.32],
    ],
    [0, 0, 1, 0]
  ) +
  rad('rainy-window-flameglow', [
    [0, '#ffcf7a', 0.75],
    [0.4, '#ffb050', 0.25],
    [1, '#ffb050', 0],
  ]);

/** A mug of cocoa in a knitted cosy, 96 across. */
const MUG =
  '<path d="M31-62C56-67 62-51 58-37C54-24 42-18 27-18L29-30C38-31 45-35 47-42C49-50 43-54 32-51Z" style="fill:#cdb79c"/><path d="M31-62C56-67 62-51 58-37C54-24 42-18 27-18L27.500-21C41-21 51-27 55-38C58-50 53-62 31-58.500Z" style="fill:#8f7a68"/><path d="M-35-78H35L31-9Q30 0 21 0H-21Q-30 0-31-9Z" style="fill:url(#rainy-window-cup)"/>' +
  '<path d="M-34-60L34-60L31.500-18L-31.500-18Z" style="fill:url(#rainy-window-cosy)"/>' +
  `<path d="${[0, 1, 2, 3].map((row) => Array.from({ length: 9 }, (_, i) => `M${-31.5 + i * 7} ${-57 + row * 10}l3.200 7l3.200-7`).join('')).join('')}" style="fill:none;stroke:#f3c9b0;stroke-opacity:.5;stroke-width:1.800;stroke-linejoin:round;stroke-linecap:round"/>` +
  '<path d="M-34-60H34M-31.500-18H31.500" style="stroke:#5a2630;stroke-opacity:.5;stroke-width:2.500"/><ellipse cy="-78" rx="35" ry="7" style="fill:#fff3df"/><ellipse cy="-77" rx="31" ry="5.200" style="fill:#4a2a1e"/><path d="M-14-80a6 3.400 0 1 0 12 0a6 3.400 0 1 0-12 0ZM2-76.500a6 3.200 0 1 0 12 0a6 3.200 0 1 0-12 0ZM8-81a5 2.800 0 1 0 10 0a5 2.800 0 1 0-10 0Z" style="fill:#fff6ea"/>';

/** Three books lying on each other, 150 across. */
const BOOKS = [
  [-72, 68, 0, 22, '#2f5a66', '#1b3640'],
  [-62, 74, -22, 18, '#a86f35', '#5f3c22'],
  [-70, 56, -40, 20, '#7a3b4d', '#43202e'],
]
  .map(
    ([x0, x1, y, h, c, d]) =>
      `<path d="M${x0 + 5} ${y - h}H${x1}V${y}H${x0 + 5}Q${x0} ${y} ${x0} ${y - h / 2}Q${x0} ${y - h} ${x0 + 5} ${y - h}Z" style="fill:${c}"/><path d="M${x0 + (x1 - x0) * 0.62} ${y - h}H${x1}V${y}H${x0 + (x1 - x0) * 0.62}Z" style="fill:${d};fill-opacity:.45"/><path d="M${x0 + 6} ${y - h + 1.5}H${x1}" style="stroke:#fff;stroke-opacity:.22;stroke-width:2"/><path d="M${x0 + 16} ${y - h}V${y}M${x0 + 22} ${y - h}V${y}M${x1 - 14} ${y - h}V${y}M${x1 - 20} ${y - h}V${y}" style="stroke:#f0cf8e;stroke-opacity:.75;stroke-width:2"/><path d="M${x0 + 40} ${y - h / 2}H${x1 - 40}" style="stroke:#f0cf8e;stroke-opacity:.6;stroke-width:3.500;stroke-linecap:round;stroke-dasharray:16 6 26 6"/>`
  )
  .join('');

/** A plant in a clay pot, 110 across: leaves on bending stems. */
const HOUSE_PLANT = (() => {
  let h = '';
  for (const [turn, long, size, c, d] of [
    [-68, 62, 0.92, '#2c5a45', '#1f4336'],
    [66, 58, 0.86, '#214738', '#18352c'],
    [-38, 76, 1, '#3c7a55', '#2a5a42'],
    [40, 74, 0.95, '#2a5a45', '#1e4437'],
    [-8, 88, 1.06, '#4a8f60', '#336b4b'],
    [18, 62, 0.9, '#3a7552', '#285640'],
    [-22, 48, 0.8, '#5aa06c', '#3f7d56'],
  ])
    h += `<g transform="rotate(${turn} 0 -46) translate(0 -46)"><path d="M0 0Q${turn / 14} ${-long / 2} 0 ${-long + 22}" style="fill:none;stroke:#2a5a42;stroke-width:3"/><g transform="translate(0 ${-long + 24}) scale(${size})"><path d="M0 0C-15-4-19-22 0-42C19-22 15-4 0 0Z" style="fill:${c}"/><path d="M0 0C15-4 19-22 0-42Z" style="fill:${d}"/><path d="M0 0V-36" style="stroke:#9fd4a4;stroke-opacity:.35;stroke-width:1.500"/></g></g>`;
  return `${h}<path d="M-27-44H27L21-3Q20.500 0 17 0H-17Q-20.500 0-21-3Z" style="fill:url(#rainy-window-pot)"/><path d="M-31-52H31V-42H-31Z" style="fill:url(#rainy-window-pot)"/><path d="M-31-42H31L30-39H-30Z" style="fill:#3a1d1a;fill-opacity:.4"/>`;
})();

/** A boat folded from paper, 104 across. */
const PAPER_BOAT =
  '<path d="M0-66L-26-23H0Z" style="fill:#f7efe0"/><path d="M0-66L26-23H0Z" style="fill:#c5b9b4"/><path d="M-52-30L0-14L-28 0H-30Z" style="fill:#fff8ea"/><path d="M-52-30L-28 0H28L52-30L0-14Z" style="fill:#ddd0c2"/><path d="M52-30L0-14L28 0Z" style="fill:#a99da0"/><path d="M-52-30L0-14L52-30" style="fill:none;stroke:#fff;stroke-opacity:.55;stroke-width:1.500;stroke-linejoin:round"/>';

/** A candle in a glass, 50 across, without its flame. */
const CANDLE_GLASS =
  '<path d="M-23-50H23V-6Q23 0 16 0H-16Q-23 0-23-6Z" style="fill:#2a1d1c;fill-opacity:.35"/><path d="M-20-30Q0-24 20-30V-7Q20-3 15-3H-15Q-20-3-20-7Z" style="fill:#f1d3a0"/><ellipse cy="-30" rx="20" ry="4" style="fill:#ffe9bd"/><path d="M0-30V-37" style="stroke:#3a2520;stroke-width:2;stroke-linecap:round"/><path d="M-23-50H23V-6Q23 0 16 0H-16Q-23 0-23-6Z" style="fill:url(#rainy-window-jar)"/><ellipse cy="-50" rx="23" ry="4.500" style="fill:none;stroke:#fff3dc;stroke-opacity:.6;stroke-width:1.600"/>';

/** Its flame, in a 20 x 30 box about (0, -12). */
const CANDLE_FLAME =
  '<path d="M0-26C7-16 8-10 6-4C4.500 1-4.500 1-6-4C-8-10-5-14 0-26Z" style="fill:#ffb347"/><path d="M0-17C4-10 4.500-6 3-2.500C2 .3-2 .3-3-2.500C-4.500-6-3-10 0-17Z" style="fill:#fff3c4"/>';

/** The window's frame and sill, round the W x H glass: how thick its sides are, and where the sill starts. */
function windowFrame(W, H, M, side, sill) {
  const wood = ['#1b110e', '#33211a', '#4a3226'];
  /** A bar of the frame, with a lit and a dark edge. */
  const bar = (x, y, w, h, down) =>
    `<rect x="${fx(x)}" y="${fx(y)}" width="${fx(w)}" height="${fx(h)}" style="fill:url(#rainy-window-wood${down ? 2 : 1})"/>`;
  const grain = [0.2, 0.42, 0.66, 0.85]
    .map(
      (t, i) =>
        `M0 ${fx(sill + (H - sill) * t)}Q${fx(W * (0.3 + i * 0.12))} ${fx(sill + (H - sill) * (t + (i % 2 ? -0.1 : 0.08)))} ${fx(W)} ${fx(sill + (H - sill) * t)}`
    )
    .join('');
  return (
    `<defs>${lin('rainy-window-wood1', [
      [0, wood[0]],
      [0.7, wood[1]],
      [1, wood[0]],
    ])}${lin(
      'rainy-window-wood2',
      [
        [0, wood[0]],
        [0.5, wood[1]],
        [1, wood[0]],
      ],
      [0, 0, 1, 0]
    )}${lin('rainy-window-sill', [
      [0, '#6b4833'],
      [0.12, '#523525'],
      [1, '#2a1912'],
    ])}${rad('rainy-window-lamp', [
      [0, '#ffb870', 0.34],
      [1, '#ffb870', 0],
    ])}</defs>` +
    bar(0, 0, W, side) +
    bar(0, 0, side, sill, true) +
    bar(W - side, 0, side, sill, true) +
    // the edge next to the glass
    `<path d="M${fx(side)} ${fx(sill)}V${fx(side)}H${fx(W - side)}V${fx(sill)}" style="fill:none;stroke:${wood[2]};stroke-width:${fx(M * 0.004)}"/>` +
    `<rect y="${fx(sill)}" width="${fx(W)}" height="${fx(H - sill)}" style="fill:url(#rainy-window-sill)"/><path d="${grain}" style="fill:none;stroke:#1f120c;stroke-opacity:.45;stroke-width:${fx(M * 0.003)}"/>` +
    `<path d="M0 ${fx(sill)}H${fx(W)}" style="stroke:#96694a;stroke-width:${fx(M * 0.005)}"/>`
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
 * A <div> of a scene, as HTML (rainy-window.css places it absolutely). `cls`: its classes;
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
/** One of a list, at random. */
const pick = (r, list) => list[Math.floor(r() * list.length)];
/** An SVG as big as the scene, drawn in its pixels. */
const screen = (inner, cls = 'rainy-window-full') =>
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
/**
 * A still picture for an SVG, W x H px from its corner and out of focus by `n`
 * px. It's an image of its own, so the browser blurs it once: with a filter on
 * part of the page, it does it again for every frame in which anything moves.
 * (`inner` can use nothing from outside itself, such as a gradient.)
 */
const outOfFocus = (W, H, n, inner) =>
  `<image width="${fx(W)}" height="${fx(H)}" href="data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${fx(W)}" height="${fx(H)}"><filter id="f" filterUnits="userSpaceOnUse" x="-4%" y="-4%" width="108%" height="108%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="${fx(n)}"/></filter><g filter="url(#f)">${inner}</g></svg>`
  )}"/>`;
/** An SVG that shows nothing itself: it holds the gradients (and clip paths) a design's other pictures use. */
const defs = (inner) => `<svg style="position:absolute;width:0;height:0"><defs>${inner}</defs></svg>`;
/**
 * A still part of a scene (one element, such as `strip` and `screen` give), in a layer of its own from the
 * start: for the first one after a place where a win puts its pieces. Otherwise it shares a layer with what's under it, until those pieces
 * come between them: then it gets a new one, and a phone may show a frame before it has painted that, with
 * the part gone.
 */
const stays = (part) =>
  part.replace(
    /^<(\w+)(?: class="([^"]*)")?/,
    (_, tag, cls) => `<${tag} class="${cls ? `${cls} ` : ''}rainy-window-stays"`
  );

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="rainy-window ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'radial-gradient(circle, #2a2a4a, #0c111f)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'mug', name: { en: 'Mug of cocoa', es: 'Taza de chocolate' }, draw: (s) => mug(s) },
  {
    id: 'street',
    name: { en: 'Street at night', es: 'Calle de noche' },
    fills: true,
    wide: true,
    draw: (w, h) => street(w, h),
  },
  { id: 'plant', name: { en: 'House plant', es: 'Planta de interior' }, draw: (s) => plant(s) },
  {
    id: 'glass',
    name: { en: 'Rain on glass', es: 'Lluvia en el cristal' },
    fills: true,
    draw: (w, h) => rainOnGlass(w, h),
  },
  { id: 'candle', name: { en: 'Candle', es: 'Vela' }, draw: (s) => candle(s) },
  {
    id: 'sun',
    name: { en: 'Sun in the mist', es: 'Sol en el vaho' },
    fills: true,
    draw: (w, h) => sunInTheMist(w, h),
  },
  { id: 'boat', name: { en: 'Paper boat', es: 'Barco de papel' }, draw: (s) => paperBoat(s) },
  { id: 'books', name: { en: 'Books', es: 'Libros' }, draw: (s) => books(s) },
  {
    id: 'classic',
    name: { en: 'Rainy Window Classic', es: 'Ventana con lluvia clásica' },
    fills: true,
    wide: true,
    draw: (w, h) => rainyWindowClassic(w, h),
    win: classicWin,
  },
];
