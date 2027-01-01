/*! Ember, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// The heart of a fireplace, close up: a bed of coals brightening and dimming as
// if it breathed, two logs burnt black with fire in their cracks, small flames
// that come and go, sparks and ash drifting up, and the light of it all on the
// bricks behind. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and ember.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="ember.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, flame } from './ember.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = flame(140); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, flame, lump, log, bedOfCoals, sparks,
// bricksByFirelight, smallFire.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(95), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="ember ember-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Ember: the heart of a fireplace, close up: a bed of coals brightening and
 * dimming as if it breathed, two logs burnt black with fire in their cracks and
 * flames all along behind them, small ones that come and go, sparks and ash
 * drifting up, and the light of it all on the bricks behind.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  /** Where the bed of coals begins at x: it's higher at the sides of the screen. */
  const edge = (x) =>
    H *
    (wide
      ? 0.78 - 0.13 * Math.abs(x / W - 0.46) ** 1.3 * 2
      : 0.655 - 0.1 * (Math.abs(x / W - 0.5) * 2) ** 1.6);
  const top = Math.min(edge(0), edge(W));
  const deep = Math.max(edge(W * 0.46), edge(W * 0.5)); // (and how low that is in the middle)
  const pct = fx((top / H) * 100);
  // the bricks at the back, in four shades of soot, and the light on their lower edges
  const bh = M * 0.062;
  const bw = bh * 2.3;
  const shades = ['', '', '', ''];
  let lit = '';
  for (let j = 0, y = -bh * 0.4; y < deep + M * 0.03; j++, y += bh)
    for (let x = j % 2 ? -bw / 2 : 0; x < W; x += bw) {
      const g = bh * 0.07;
      shades[Math.floor(r() * 4)] +=
        `M${fx(x + g)} ${fx(y + g)}h${fx(bw - g * 2)}v${fx(bh - g * 2)}h${fx(g * 2 - bw)}Z`;
      if (r() < 0.8)
        lit += `M${fx(x + bw * between(r, 0.08, 0.3))} ${fx(y + bh - g * 1.6)}H${fx(x + bw * between(r, 0.7, 0.92))}`;
    }
  let h = el('ember-glow', {
    background: `linear-gradient(#0d0907, #150d0a ${fx(pct * 0.5)}%, #3a1a10 ${fx(pct * 0.9)}%, #7a2d14 ${fx(pct + 4)}%, #a83f17 ${fx(pct + 14)}%, #7a2a10)`,
  });
  h += screen(
    shades
      .map((d, i) => `<path d="${d}" style="fill:${['#2b1a14', '#33201a', '#241510', '#3a241b'][i]}"/>`)
      .join('') + `<path d="${lit}" style="stroke:#b8542a;stroke-opacity:.5;stroke-width:${fx(bh * 0.05)}"/>`
  );
  h += el('ember-glow', {
    background: `linear-gradient(rgba(10, 7, 6, 0.95), rgba(14, 9, 7, 0.86) ${fx(pct * 0.45)}%, rgba(26, 12, 8, 0.45) ${fx(pct * 0.86)}%, rgba(120, 44, 18, 0.12) ${fx(pct + 2)}%, transparent ${fx(pct + 8)}%)`,
  });
  // the heat over them
  h += el('ember-heat', {
    left: '-15%',
    right: '-15%',
    top: `${fx(top - M * 0.4)}px`,
    height: `${fx(M * 0.95)}px`,
  });
  // white-hot places under the coals, each brightening in its own time
  for (const [x, y, s, secs, delay] of [
    [0.1, 0.4, 0.5, 5.5, 0],
    [0.42, 0.62, 0.56, 7, 3],
    [0.68, 0.45, 0.5, 6, 1.5],
    [0.94, 0.5, 0.54, 6.6, 4.4],
  ]) {
    const w = Math.max(M, W * 0.5) * s;
    h += el('ember-hot', {
      left: `${fx(W * x - w / 2)}px`,
      top: `${fx(top + (H - top) * y - w * 0.36)}px`,
      width: `${fx(w)}px`,
      height: `${fx(w * 0.72)}px`,
      '--d': `${secs}s`,
      '--delay': `${-delay}s`,
    });
  }
  // the coals: rows of lumps, bigger toward the front, with gaps the heat shows through
  const behind = ['', '', '']; // the rows behind the logs: cold, and the hot ones in two groups
  const before = ['', '', '']; // and in front of them
  const all = []; // every lump's outline, for the win
  const rows = wide ? 5 : 8;
  for (let j = 0; j < rows; j++) {
    const t = j / (rows - 1);
    const size = M * (0.055 + t * 0.068);
    const body = mix('#38241d', '#17100d', t);
    const lot = t < 0.3 ? behind : before;
    for (let x = -size * between(r, 0, 1); x < W + size; x += size * between(r, 1.5, 1.86)) {
      const y0 = edge(x);
      const y = y0 + (H - y0) * (0.05 + t * 0.97) + size * between(r, -0.28, 0.28);
      const lump = coal(r, x, y, size, body);
      // (its lit underside shows as a rim)
      lot[0] += `<path d="${lump.outline}" transform="translate(0 ${fx(size * 0.09)})" style="fill:#ff9340"/>${lump.cold}`;
      // some glow through and through, and more have fire in their cracks
      const kind = r();
      const g = r() < 0.5 ? 1 : 2;
      if (kind < 0.25) lot[g] += lump.hot;
      else if (kind < 0.72)
        lot[g] +=
          `<path d="${lump.crack}" style="fill:#ffb35c;stroke:#ff6a2a;stroke-opacity:.5;stroke-width:${fx(size * 0.07)};stroke-linejoin:round"/>`;
      all.push(lump.outline);
    }
  }
  const from = top - M * 0.1; // (nothing of the coals is higher than this)
  /** One of the two groups of hot lumps, breathing. */
  const breathing = (g, inner) =>
    el(
      'ember-breathe',
      { inset: '0', '--d': g ? '6.5s' : '5s', '--delay': `${g * -3}s` },
      strip(W, H, inner, from)
    );
  h += strip(W, H, behind[0], from) + breathing(0, behind[1] + behind[2]);
  // the logs, one each side: [x and y of the end that's off the screen or behind, turn, length, thickness, which end is cut]
  const logs = wide
    ? [
        [W * 0.04, edge(W * 0.04) + M * 0.005, 9, M * 0.62, M * 0.052, 1],
        [W * 0.6, edge(W * 0.6) - M * 0.02, -5, M * 0.6, M * 0.055, -1],
      ]
    : [
        [-M * 0.08, edge(0) + M * 0.03, 13, M * 0.56, M * 0.052, 1],
        [M * 0.56, edge(M * 0.56) - M * 0.005, -11, M * 0.54, M * 0.055, -1],
      ];
  let fire = '';
  let char = `<defs>${lin('ember-log', [
    [0, '#c8441a'],
    [0.45, '#ff8a34'],
    [1, '#ffd27a'],
  ])}</defs>`;
  for (const [x, y, a, L, q, end] of logs) {
    const at = `transform="translate(${fx(x)} ${fx(y)}) rotate(${a})"`;
    const [f, c] = burntLog(r, L, q, end);
    fire += `<g ${at}>${f}</g>`;
    char += `<g ${at}>${c}</g>`;
  }
  // the fire: behind both logs, and lower between them
  h += HEARTH_PAINTS;
  for (const [[x, y, a, L], t, w, tall] of [
    [logs[0], wide ? 0.55 : 0.6, 0.48, 0.3],
    [logs[1], 0.48, 0.48, 0.33],
  ])
    h += hearthFire(r, ...go(x, y, a + 90, L * t), M * w, M * tall, a);
  {
    const x = wide ? W * 0.49 : M * 0.54;
    h += hearthFire(r, x, edge(x) + M * 0.03, M * 0.26, M * 0.19);
  }
  h += strip(W, H, fire, from - M * 0.06) + strip(W, H, char + before[0], from - M * 0.06);
  h += `<div class="ember-full ember-embers"></div>`; // (where the win makes them all glow)
  h += breathing(0, before[1]) + breathing(1, before[2]);
  // (for the win: where the coals begin at 41 places across. Numbers only: the Gallery keeps them on the page)
  layout.ember = { top, all, line: Array.from({ length: 41 }, (_, i) => Math.round(edge((W * i) / 40))) };
  // small flames that come and go among the coals
  for (let i = 0; i < 6; i++) {
    const x = W * ((i * 0.618 + 0.09) % 1);
    const tall = M * between(r, 0.09, 0.15);
    h += lick(i, x, edge(x) + M * between(r, 0.09, 0.18), tall * between(r, 0.75, 1), tall, 'ember-lick', {
      '--f': `${fx(between(r, 0.9, 1.5))}s`,
      '--d': `${fx(between(r, 5, 9))}s`,
      '--delay': `${fx(-r() * 9)}s`,
    });
  }
  // sparks, and flakes of ash: 24, drifting up two at a time (each thing that moves by itself is work)
  for (let i = 0; i < 12; i++) {
    const x = r();
    const far = M * between(r, 0.05, 0.2); // (how far apart the two are)
    let two = '';
    for (let k = 0; k < 2; k++) {
      const ash = i % 2 && k;
      const s = M * (ash ? between(r, 0.007, 0.014) : between(r, 0.007, 0.017));
      two += el('ember-spark', {
        left: `${fx(k ? far * 0.6 : 0)}px`,
        top: `${fx(k ? -far : 0)}px`,
        width: `${fx(s)}px`,
        height: `${fx(ash ? s * 0.5 : s)}px`,
        'border-radius': ash ? '40% 60%' : '50%',
        background: ash
          ? '#8d7f77'
          : dot('#fff0c0', pick(r, ['255, 138, 60', '255, 122, 69', '255, 180, 92']), 0.9),
      });
    }
    h += el(
      'ember-shape ember-rise',
      {
        left: `${fx(x * 100)}%`,
        top: `${fx(edge(x * W) + M * between(r, 0, 0.3))}px`,
        '--sway': `${fx(between(r, -10, 10))}cqmin`,
        '--rs': fx(r()),
        '--d': `${fx(between(r, 9, 19))}s`,
        '--delay': `${fx(-r() * 19)}s`,
      },
      two
    );
  }
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. Someone blows on
 * the coals: they flare up, flames leap, and showers of sparks go with them.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.ember-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 3);
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
  // The win's pieces come in lots, as some go behind things in the scene. These
  // are the places of the first ones; what's left goes on top of it all.
  const places = ['.ember-embers'];
  const layers = drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight).map((lot, i) => {
    // (one lot, in a layer of its own at its place)
    const layer = document.createElement('div');
    layer.className = 'ember-win';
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

/** Win: someone blows on the coals: they flare white-hot, flames leap up, and showers of sparks go with them. */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  const { top, all, line } = layout.ember;
  const glow = el(
    'ember-blow',
    { inset: '0' },
    strip(
      W,
      H,
      // (every lump lit from underneath, far more than before)
      `<defs>${lin('ember-flush', [
        [0, '#ff2f08', 0.42],
        [0.5, '#ff4a0c', 0.8],
        [1, '#ff9a28', 1],
      ])}</defs>${all.map((d) => `<path d="${d}" style="fill:url(#ember-flush)"/>`).join('')}`,
      top - M * 0.1
    )
  );
  let h = '';
  for (let i = 0; i < 9; i++) {
    const x = W * (0.02 + (((i * 5) % 9) / 8) * 0.96);
    const tall = M * between(r, 0.4, 0.8);
    h += lick(
      i,
      x,
      line[Math.round((x / W) * 40)] + M * between(r, 0.06, 0.16),
      tall * between(r, 0.55, 0.75),
      tall,
      'ember-surge',
      {
        '--f': `${fx(between(r, 0.6, 0.9))}s`,
        '--t': `${fx(0.1 + i * 0.09)}s`,
      }
    );
  }
  for (let i = 0; i < 8; i++) {
    const bits = [];
    for (let k = 0; k < 18; k++)
      bits.push([
        M * between(r, -0.16, 0.16),
        M * between(r, -0.26, 0.26),
        M * between(r, 0.009, 0.024),
        dot('#fff1c0', r() < 0.5 ? '255, 138, 60' : '255, 190, 90', 0.9),
      ]);
    h += cluster('ember-gush', W * (0.04 + (i / 7) * 0.92), top + (H - top) * between(r, 0.2, 0.7), bits, {
      '--up': `${fx(-H * between(r, 0.45, 0.95))}px`,
      '--d': `${fx(between(r, 1.7, 2.6))}s`,
      '--t': `${fx(0.1 + ((i * 5) % 8) * 0.17)}s`,
    });
  }
  return [glow, h];
}

// ---------------- one thing at a time ----------------

/** A flame, `size` px tall, flickering. kind: 0, 1 or 2, its shape; colours: from the outside in. */
export const flame = (size, kind = 0, colours = FIRE_COLOURS) =>
  box(
    size,
    size,
    el(
      'ember-flame',
      {
        '--d': '1.3s',
        position: 'absolute',
        left: `${fx(size * 0.17)}px`,
        top: `${fx(size * 0.1)}px`,
        width: `${fx(size * 0.66)}px`,
        height: `${fx(size * 0.84)}px`,
      },
      `<svg viewBox="0 0 60 60" preserveAspectRatio="none">${fireOf(kind, colours)}</svg>`
    )
  );

/** A lump of coal, `size` px across, with fire in it that comes and goes. hot: whether it glows all over or only in its crack. Another `seed` is another lump. */
export function lump(size, hot = false, seed = 4) {
  const c = size / 2;
  const coalOf = coal(seeded(seed), c, c * 1.04, size * 0.36, '#2a1b16');
  const crack = `<path d="${coalOf.crack}" style="fill:#ffb35c;stroke:#ff6a2a;stroke-opacity:.6;stroke-width:${fx(size * 0.03)};stroke-linejoin:round"/>`;
  return box(
    size,
    size,
    screen(
      `<path d="${coalOf.outline}" transform="translate(0 ${fx(size * 0.035)})" style="fill:#ff9340"/>${coalOf.cold}`
    ) + el('ember-breathe', { inset: '0', '--d': '2.6s' }, screen(hot ? coalOf.hot : crack))
  );
}

/** A log burnt black with fire in its cracks, in a box of `w` x `h` px. Another `seed` cracks it another way. */
export function log(w, h, seed = 6) {
  const q = Math.min(h * 0.17, w * 0.1);
  const L = w * 0.74;
  const [fire, char] = burntLog(seeded(seed), L, q, 1);
  /** One layer of it, lying a little on a slant. */
  const layer = (inner) =>
    screen(`<g transform="translate(${fx(w * 0.11)} ${fx(h * 0.6)}) rotate(4)">${inner}</g>`);
  let flames = '';
  for (const [i, x, k] of [
    [0, 0.26, 0.3],
    [1, 0.5, 0.42],
    [2, 0.72, 0.26],
  ])
    flames += lick(i, w * x, h * 0.57 + w * x * 0.05 - q * 0.4, h * k * 0.8, h * k, 'ember-lick', {
      '--f': `${1 + i * 0.2}s`,
      '--d': `${5 + i}s`,
      '--delay': `${-1.4 - i * 1.6}s`,
    });
  return box(
    w,
    h,
    HEARTH_PAINTS +
      defs(
        lin('ember-log', [
          [0, '#c8441a'],
          [0.45, '#ff8a34'],
          [1, '#ffd27a'],
        ])
      ) +
      layer(fire) +
      layer(char) +
      flames,
    'ember-cut'
  );
}

/** A bed of glowing coals, filling a box of `w` x `h` px. Another `seed` lays them another way. */
export function bedOfCoals(w, h, seed = 3) {
  const r = seeded(seed);
  const m = Math.min(w, h);
  const lots = ['', '', ''];
  const rows = Math.max(5, Math.round((h / m) * 4) + 1); // (more of them in a tall space, or they'd lie far apart)
  for (let j = 0; j < rows; j++) {
    const t = j / (rows - 1); // (they get bigger toward the front)
    const size = m * (0.13 + t * 0.088);
    for (let x = -size * r(); x < w + size; x += size * between(r, 1.5, 1.86)) {
      const y = h * (0.02 + t) + size * between(r, -0.28, 0.28);
      const one = coal(r, x, y, size, mix('#38241d', '#17100d', t));
      lots[0] += `<path d="${one.outline}" transform="translate(0 ${fx(size * 0.09)})" style="fill:#ff9340"/>${one.cold}`;
      const kind = r();
      if (kind < 0.3) lots[1 + (j % 2)] += one.hot;
      else if (kind < 0.75)
        lots[1 + (j % 2)] +=
          `<path d="${one.crack}" style="fill:#ffb35c;stroke:#ff6a2a;stroke-opacity:.5;stroke-width:${fx(size * 0.07)};stroke-linejoin:round"/>`;
    }
  }
  return box(
    w,
    h,
    el('ember-full', { background: 'radial-gradient(circle, #ffb04a, #c04a1c 60%, #7a2a10)' }) +
      screen(lots[0]) +
      el('ember-breathe', { inset: '0', '--d': '3.4s' }, screen(lots[1])) +
      el('ember-breathe', { inset: '0', '--d': '4.3s', '--delay': '-2s' }, screen(lots[2])),
    'ember-cut'
  );
}

/** Sparks going up, filling a box of `w` x `h` px. */
export function sparks(w, h, seed = 8) {
  const r = seeded(seed);
  const m = Math.min(w, h);
  let out = '';
  const n = Math.round((16 * w) / m);
  for (let i = 0; i < n; i++) {
    const s = m * between(r, 0.016, 0.045);
    out += el('ember-bit', {
      left: `${fx(w * r())}px`,
      top: `${fx(h * between(r, 0.75, 1.02))}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      background: dot('#fff0c0', pick(r, ['255, 138, 60', '255, 122, 69', '255, 180, 92']), 0.9),
      '--sway': `${fx(m * between(r, -0.25, 0.25))}px`,
      '--up': `${fx(-h * between(r, 0.7, 1.1))}px`,
      '--d': `${fx(between(r, 2.4, 5))}s`,
      '--delay': `${fx((-5 * i) / n)}s`,
    });
  }
  return box(w, h, out, 'ember-cut');
}

/** Firelight on bricks, coming and going, filling a box of `w` x `h` px. */
export function bricksByFirelight(w, h, seed = 5) {
  const r = seeded(seed);
  const bh = Math.min(w, h) * 0.125;
  const bw = bh * 2.3;
  const shades = ['', '', '', ''];
  let lit = '';
  for (let j = 0, y = -bh * 0.4; y < h; j++, y += bh)
    for (let x = j % 2 ? -bw / 2 : 0; x < w; x += bw) {
      const g = bh * 0.07;
      shades[Math.floor(r() * 4)] +=
        `M${fx(x + g)} ${fx(y + g)}h${fx(bw - g * 2)}v${fx(bh - g * 2)}h${fx(g * 2 - bw)}Z`;
      lit += `M${fx(x + bw * between(r, 0.08, 0.3))} ${fx(y + bh - g * 1.6)}H${fx(x + bw * between(r, 0.7, 0.92))}`;
    }
  return box(
    w,
    h,
    el('ember-full', { background: 'linear-gradient(#1c0f0a, #6a2814)' }) +
      screen(
        shades
          .map((d, i) => `<path d="${d}" style="fill:${['#2b1a14', '#33201a', '#241510', '#3a241b'][i]}"/>`)
          .join('') +
          `<path d="${lit}" style="stroke:#c4602f;stroke-opacity:.7;stroke-width:${fx(bh * 0.05)}"/>`
      ) +
      el('ember-full', { background: 'linear-gradient(rgba(8, 5, 4, 0.8), transparent 80%)' }) +
      el('ember-heat', {
        left: '-20%',
        right: '-20%',
        top: '35%',
        height: '110%',
        'animation-duration': '1.7s',
      }),
    'ember-cut'
  );
}

/** A small fire of two burnt logs, `size` px across, crackling. */
export function smallFire(size) {
  const r = seeded(11);
  const [L, q] = [size * 0.62, size * 0.065];
  const base = size * 0.8;
  let out =
    HEARTH_PAINTS +
    defs(
      lin('ember-log', [
        [0, '#c8441a'],
        [0.45, '#ff8a34'],
        [1, '#ffd27a'],
      ])
    );
  out += hearthFire(r, size * 0.5, base + size * 0.03, size * 0.52, size * 0.68);
  for (const [x, y, a, end] of [
    [0.16, 0.76, 13, 1],
    [0.24, 0.92, -14, -1],
  ]) {
    const [fire, char] = burntLog(r, L, q, end);
    out += screen(
      `<g transform="translate(${fx(size * x)} ${fx(size * y)}) rotate(${a})">${fire}${char}</g>`
    );
  }
  return box(size, size, out);
}

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

/**
 * A lump of coal about (cx, cy), `size` from its middle to its edge: rough flat
 * faces, ash on the ones that look up, firelight on those that look down.
 * body: its colour. Gives the lump cold and the same lump hot (as pictures),
 * and its outline and a crack across it (as path commands).
 */
function coal(r, cx, cy, size, body) {
  const n = 7 + Math.floor(r() * 3);
  const a0 = r() * 360;
  const [long, lean] = [between(r, 1, 1.28), r() * Math.PI]; // most are longer one way than the other
  const outer = [];
  const inner = [];
  /** A point (x, y) from its middle, stretched the way it's longer. */
  const stretch = (x, y) => {
    const along = (x * Math.cos(lean) + y * Math.sin(lean)) * (long - 1);
    return [cx + (x + along * Math.cos(lean)) * 0.94, cy + (y + along * Math.sin(lean)) * 0.8];
  };
  const [ox, oy] = [size * between(r, -0.14, 0.08), size * between(r, -0.24, -0.08)]; // where its top is
  for (let i = 0; i < n; i++) {
    const a = a0 + (i * 360) / n + between(r, -14, 14);
    const q = size * between(r, 0.84, 1.12);
    outer.push([...stretch(...go(0, 0, a, q)), a]);
    const [x, y] = go(0, 0, a, q * between(r, 0.38, 0.72));
    inner.push(stretch(x + ox, y + oy));
  }
  /** A flat face through some points. (Its edge is drawn too, or thin gaps would show between faces.) */
  const face = (pts, c) =>
    `<path d="M${pts.map(([x, y]) => `${fx(x)} ${fx(y)}`).join('L')}Z" style="fill:${c};stroke:${c};stroke-width:.6"/>`;
  let cold = '';
  let hot = '';
  for (let i = 0; i < n; i++) {
    const k = (i + 1) % n;
    const pts = [outer[i], outer[k], inner[k], inner[i]];
    const up = Math.cos(((outer[i][2] + 180 / n) * Math.PI) / 180) + between(r, -0.2, 0.2); // 1 looks up, -1 down
    const u = Math.min(1, Math.abs(up));
    cold += face(pts, up > 0 ? mix(body, '#64544c', u * 0.5) : mix(body, '#b8431a', u * 0.55));
    // (some faces of a glowing lump have a black crust left on them)
    hot += face(
      pts,
      r() < (up > 0 ? 0.4 : 0.12)
        ? mix('#4a1c12', '#7a2914', r())
        : mix('#c8421a', '#ff9f45', between(r, 0, 0.35) + (up < 0 ? u * 0.6 : 0))
    );
  }
  cold += face(inner, mix(body, '#7a675d', 0.22));
  hot += face(inner, mix('#e0531f', '#ff8f3a', r()));
  // specks of ash on its top, small and not so small
  const ash = ['', ''];
  for (let i = 0; i < 11; i++) {
    const [x, y] = go(cx + ox, cy + oy * 0.8, r() * 360, size * 0.44 * Math.sqrt(r()));
    ash[i % 3 ? 0 : 1] += `M${fx(x)} ${fx(y)}h.01`;
  }
  /** The specks, in a colour. */
  const specks = (c, o) =>
    ash
      .map(
        (d, i) =>
          `<path d="${d}" style="stroke:${c};stroke-opacity:${o};stroke-width:${fx(size * (i ? 0.1 : 0.05))};stroke-linecap:round"/>`
      )
      .join('');
  // a crack with fire in it: a crooked line most of the way across, thinning to nothing at both ends
  const turn = between(r, -80, 80);
  const up = [];
  const down = [];
  for (let k = 0; k <= 5; k++) {
    const along = (k / 5) * 2 - 1;
    const [px, py] = go(...go(0, 0, turn, along * size * 0.8), turn + 90, size * between(r, -0.17, 0.17));
    const w = size * 0.06 * (1 - along * along) + 0.2;
    up.push(stretch(...go(px, py, turn + 90, w)));
    down.unshift(stretch(...go(px, py, turn - 90, w)));
  }
  /** Points as part of a closed path. */
  const line = (pts) => `M${pts.map(([x, y]) => `${fx(x)} ${fx(y)}`).join('L')}Z`;
  return {
    cold: cold + specks('#a5958b', 0.34),
    hot: hot + specks('#ffe0b0', 0.42),
    outline: line(outer),
    crack: line([...up, ...down]),
  };
}

/**
 * A log burnt black, lying along y = 0 from x = 0 to L, q thick each way: fire
 * inside it, and over that the char, split into plates. end: which end is cut
 * and glowing (1 the right one, -1 the left); the other one is turned away from
 * us, so it's round. Gives [the fire, the char].
 */
function burntLog(r, L, q, end) {
  const [cut, far] = end > 0 ? [L, 0] : [0, L];
  const turn = `A${fx(q * 0.42)} ${fx(q)} 0 0 1`; // (round the far end, clockwise)
  const shape = `M0 ${fx(-q)}Q${fx(L * 0.3)} ${fx(-q * 1.12)} ${fx(L * 0.55)} ${fx(-q * 0.98)}T${fx(L)} ${fx(-q)}${end > 0 ? '' : turn} ${end > 0 ? 'V' : `${fx(L)} `}${fx(q)}Q${fx(L * 0.7)} ${fx(q * 1.08)} ${fx(L * 0.4)} ${fx(q * 0.96)}T0 ${fx(q)}${end > 0 ? `${turn} 0 ${fx(-q)}` : ''}Z`;
  const fire = `<path d="${shape}" style="fill:url(#ember-log)"/><ellipse cx="${fx(cut)}" cy="0" rx="${fx(q * 0.42)}" ry="${fx(q)}" style="fill:#ff8a34"/>`;
  let char = '';
  // plates: along the log and round it, the ones underneath with wider gaps for the fire to show
  const rows = [-1, -0.52, 0.02, 0.5, 1];
  for (let j = 0; j < 4; j++) {
    const gap = q * (0.035 + 0.035 * j);
    const round = q * (j % 3 ? 0.17 : 0.1); // (how far this row goes on round the far end)
    const first = end > 0 ? -round : q * 0.4;
    let x = end > 0 ? first - q * 0.6 * r() : first;
    const last = end > 0 ? L - q * 0.3 : L + round;
    while (x < last) {
      const w = q * between(r, 0.5, 1.5) * (j ? 1 : 1.3);
      const [x0, x1] = [Math.max(x, first) + gap, Math.min(x + w, last) - gap];
      const lean = q * between(r, -0.1, 0.1);
      if (x1 - x0 > q * 0.12) {
        const y0 = rows[j] * q + gap * (j ? 0.6 : 0.1) + (j ? q * between(r, -0.06, 0.06) : 0);
        const y1 = rows[j + 1] * q - gap * 0.6 + (j < 3 ? q * between(r, -0.06, 0.06) : 0);
        const c = mix(['#4a3c36', '#2c211d', '#1f1613', '#1a1210'][j], '#6b5a52', r() * (j ? 0.12 : 0.35));
        char += `<path d="M${fx(x0 + lean)} ${fx(y0)}L${fx((x0 + x1) / 2)} ${fx(y0 - q * between(r, 0, 0.05))}L${fx(x1 + lean)} ${fx(y0 + q * between(r, -0.02, 0.05))}L${fx(x1 - lean)} ${fx(y1)}L${fx(x0 - lean)} ${fx(y1 + q * between(r, -0.05, 0.03))}Z" style="fill:${c};stroke:${c};stroke-width:${fx(q * 0.05)};stroke-linejoin:round"/>`;
      }
      x += w;
    }
  }
  // the char that goes on round the far end
  char += `<path d="M${fx(far)} ${fx(-end * -q)}${turn} ${fx(far)} ${fx(-end * q)}A${fx(q * 0.16)} ${fx(q)} 0 0 0 ${fx(far)} ${fx(-end * -q)}Z" style="fill:#2a1f1b;stroke:#2a1f1b;stroke-width:${fx(q * 0.05)};stroke-linejoin:round"/>`;
  // the cut end: rings of char with fire between them
  for (const [k, w] of [
    [0.9, 0.16],
    [0.62, 0.12],
    [0.34, 0.12],
  ])
    char += `<ellipse cx="${fx(cut)}" cy="0" rx="${fx(q * 0.42 * k)}" ry="${fx(q * k)}" style="fill:none;stroke:#2c1a13;stroke-width:${fx(q * w)}"/>`;
  return [fire, char];
}

// Flames in a 60 x 60 box, standing on its bottom edge: each with several tongues.
const FIRES = [
  'M31 1C32 12 41 18 40.500 29C44 25 44.500 19 43 13C50 20 55 31 54 41C53 53 43 60 30 60C17 60 7 53 6 41C5.500 32 10 26 13 19C13.500 25 15 29 19 31C18 20 29 13 31 1Z',
  'M22 3C21 14 31 20 32 32C36 28 37 22 35 15C44 21 50 30 51 40C52 52 43 60 30 60C17 60 9 52 9 41C9 34 11 30 9 24C13 26 15 29 17 32C14 21 18 12 22 3Z',
  'M36 0C33 11 24 17 23 29C20 26 19 21 20 16C12 23 7 32 7 42C7 53 17 60 30 60C43 60 53 53 53 41C53 32 48 27 46 20C45 25 43 28 40 30C42 19 39 10 36 0Z',
];

const FIRE_COLOURS = ['#e8481a', '#ff7f27', '#ffbe4d', '#fff0b8'];

/** A flame of a wood fire out of doors: four of the same shape, one inside another, from the outside in. i: which of FIRES. */
const fireOf = (i, colours = FIRE_COLOURS) =>
  [
    [1, 1, 0.72],
    [0.74, 0.76, 0.85],
    [0.5, 0.54, 0.95],
    [0.27, 0.3, 1],
  ]
    .map(
      ([x, y, o], k) =>
        `<path d="${FIRES[i % 3]}" transform="translate(${fx(30 - 30 * x)} ${fx(60 - 60 * y)}) scale(${x} ${y})" style="fill:${colours[k]};fill-opacity:${o}"/>`
    )
    .join('');

// The paints of a hearth's flames, from the outside in: they fade out at the foot, where they come out of the wood.
const HEARTH_PAINTS = `<svg width="0" height="0"><defs>${[
  ['#c9300c', '#ff5f17', '#ff6f1e'],
  ['#ff6a1a', '#ff9a30', '#ffa63c'],
  ['#ffb63f', '#ffe08a', '#fff1bd'],
]
  .map((c, i) =>
    lin(`ember-fire${i}`, [
      [0, c[0], 0.8],
      [0.42, c[1], 0.92],
      [0.64, c[2], 0.9],
      [0.97, c[2], 0],
    ])
  )
  .join('')}</defs></svg>`;

/**
 * Tongues of fire in one shape, standing on y: `list` holds [the middle of its foot, how wide it is
 * there, how tall, how far its tip leans to one side, and how far below y it stands, if it does] for
 * each. Part of a path. k: how wide and how tall they are, of that: smaller for the hotter fire inside them.
 */
const tongues = (list, y, [kw, kh] = [1, 1]) =>
  list
    .map(([x, w0, tall0, lean0, down = 0]) => {
      // (one tongue: up its left side to the tip, and down the right)
      const [w, tall, lean] = [w0 * kw, tall0 * kh, lean0 * kh];
      /** A point `a` px to the side of its foot, `b` of the way up. */
      const p = (a, b) => `${fx(x + a)} ${fx(y + down - tall * b)}`;
      return `M${p(-w * 0.44, 0)}C${p(-w * 0.62, 0.24)} ${p(-w * 0.34 + lean * 0.05, 0.4)} ${p(-w * 0.2 + lean * 0.3, 0.58)}C${p(-w * 0.1 + lean * 0.5, 0.74)} ${p(lean * 0.72, 0.84)} ${p(lean, 1)}C${p(w * 0.1 + lean * 1.12, 0.84)} ${p(w * 0.34 + lean * 0.7, 0.7)} ${p(w * 0.27 + lean * 0.4, 0.52)}C${p(w * 0.28 + lean * 0.2, 0.38)} ${p(w * 0.64, 0.26)} ${p(w * 0.44, 0)}Z`;
    })
    .join('');

/** Those tongues as they're seen: three fires, one inside another. from, to: which of the three. */
const fireInside = (list, y, from = 0, to = 3) =>
  [
    [1, 1],
    [0.68, 0.7],
    [0.38, 0.42],
  ]
    .map(([kw, kh], i) => {
      // (the inner ones burn a little way off the wood)
      const up = i * 0.035 * Math.max(...list.map(([, , tall]) => tall));
      return `<path d="${tongues(list, y - up, [kw, kh])}" style="fill:url(#ember-fire${i})"/>`;
    })
    .slice(from, to)
    .join('');

// Small flames in a 60 x 60 box, a few tongues each.
const LICKS = [
  [
    [19, 22, 36, -5],
    [32, 27, 58, 5],
    [46, 19, 28, 4],
  ],
  [
    [15, 19, 27, -4],
    [28, 28, 48, -7],
    [43, 25, 59, 4],
  ],
  [
    [17, 24, 57, 5],
    [33, 25, 38, -4],
    [46, 21, 47, 5],
  ],
];

/**
 * The fire that burns behind a log, always there: `w` px wide about x, its tallest tongues `tall` high,
 * and its foot at y, following the log (`turn`: how many degrees that slopes down to the right). It's in
 * two parts that flicker by themselves, the hot heart in front.
 */
function hearthFire(r, x, y, w, tall, turn = 0) {
  const slope = Math.tan((turn * Math.PI) / 180);
  const n = Math.max(3, Math.round(w / (tall * 0.42)));
  const list = Array.from({ length: n }, (_, i) => {
    // (one tongue: taller in the middle, and every other one shorter)
    const t = (i + 0.5) / n;
    const high = tall * (0.5 + 0.5 * Math.sin(Math.PI * t)) * (i % 2 ? 0.74 : 1) * between(r, 0.88, 1.08);
    // (they lean in to the middle, where the draught is)
    return [
      w * t,
      (w / n) * 1.9,
      high,
      w * (0.5 - t) * 0.16 + tall * between(r, -0.07, 0.07),
      w * (t - 0.5) * slope,
    ];
  });
  /** One part of it, flickering once in `secs` seconds. */
  const part = (secs, delay, inner) =>
    el(
      'ember-shape',
      {
        left: `${fx(x - w / 2)}px`,
        top: `${fx(y - tall * 1.1)}px`,
        width: `${fx(w)}px`,
        height: `${fx(tall * 1.1)}px`,
      },
      `<div class="ember-flame" style="--d:${fx(secs)}s;--delay:${delay}s"><svg viewBox="0 0 ${fx(w)} ${fx(tall * 1.1)}">${inner}</svg></div>`
    );
  return (
    part(between(r, 1.9, 2.4), 0, fireInside(list, tall * 1.1, 0, 2)) +
    part(between(r, 1.2, 1.6), -0.5, fireInside(list, tall * 1.1, 2, 3))
  );
}

/**
 * A small flame standing at (x, y), `w` wide and `tall` high, that grows and sinks back as it flickers.
 * i: which of LICKS it is; cls, vars: the class that makes it come and go, and its times.
 */
const lick = (i, x, y, w, tall, cls, vars) =>
  el(
    cls,
    {
      left: `${fx(x - w / 2)}px`,
      top: `${fx(y - tall)}px`,
      width: `${fx(w)}px`,
      height: `${fx(tall)}px`,
      ...vars,
    },
    `<div class="ember-flame" style="--d:${vars['--f']}"><svg viewBox="0 0 60 60" preserveAspectRatio="none">${fireInside(LICKS[i % 3], 60)}</svg></div>`
  );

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
 * A <div> of a scene, as HTML (ember.css places it absolutely). `cls`: its classes;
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
const screen = (inner, cls = 'ember-full') => `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;
// A win's clusters are laid out at this part of their full size and grown the
// rest of the way by their animation (--s), which quarters the memory each
// takes. They are small soft things, so it doesn't show.
const CLUSTER = 0.5;
/**
 * Many small things as ONE moving piece: `bits` are [x, y, size, paint],
 * measured from (cx, cy), where they are at full size; paint is a CSS image
 * that fills a bit's square (a gradient, say). The piece grows and turns
 * about (cx, cy). The bits are on a sheet inside the piece that moves, not on
 * the piece itself: the browser looks again at a moving piece's style every
 * frame, and a long list of bits is slow to look at.
 */
function cluster(cls, cx, cy, bits, vars = {}) {
  const k = CLUSTER;
  const x0 = Math.min(0, ...bits.map(([x, , s]) => x - s / 2));
  const y0 = Math.min(0, ...bits.map(([, y, s]) => y - s / 2));
  const x1 = Math.max(0, ...bits.map(([x, , s]) => x + s / 2));
  const y1 = Math.max(0, ...bits.map(([, y, s]) => y + s / 2));
  const sheet = bits
    .map(
      ([x, y, s, paint]) =>
        `${paint} ${fx((x - s / 2 - x0) * k)}px ${fx((y - s / 2 - y0) * k)}px / ${fx(s * k)}px ${fx(s * k)}px no-repeat`
    )
    .join(',');
  return el(
    `ember-cluster ${cls}`,
    {
      left: `${fx(cx + x0 * k)}px`,
      top: `${fx(cy + y0 * k)}px`,
      width: `${fx((x1 - x0) * k)}px`,
      height: `${fx((y1 - y0) * k)}px`,
      'transform-origin': `${fx(-x0 * k)}px ${fx(-y0 * k)}px`,
      '--s': fx(1 / k),
      ...vars,
    },
    `<i style="background:${sheet}"></i>`
  );
}
/**
 * A soft round dot of colour, for `cluster`: `core` (any CSS colour) in the middle, `rgb` ('r, g,
 * b') at the opacity `a` round that, gone at the edge.
 */
const dot = (core, rgb, a = 0.8) =>
  `radial-gradient(closest-side, ${core}, rgba(${rgb}, ${a}) 62%, transparent)`;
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
/** The stops of a gradient: [offset, colour, opacity] each. */
function gradientStops(stops) {
  return stops
    .map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}"${a < 1 ? ` stop-opacity="${a}"` : ''}/>`)
    .join('');
}
/** An SVG that shows nothing itself: it holds the gradients (and clip paths) a design's other pictures use. */
const defs = (inner) => `<svg style="position:absolute;width:0;height:0"><defs>${inner}</defs></svg>`;
/** An SVG in the scene's own pixels, but only its part from `top` down to `bottom`: the phone needn't keep a picture of the rest. */
const strip = (W, H, inner, top, bottom = H) => {
  const y = Math.max(0, Math.floor(top));
  const h = Math.ceil(bottom) - y;
  return `<svg style="position:absolute;left:0;top:${y}px;width:100%;height:${h}px" viewBox="0 ${y} ${fx(W)} ${h}" preserveAspectRatio="none">${inner}</svg>`;
};
/** A point `d` away from (x, y) in direction `a` (degrees, 0 is up, clockwise). */
const go = (x, y, a, d) => [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="ember ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#1a0f0b, #4a1e11)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'flame', name: { en: 'Flame', es: 'Llama' }, draw: (s) => flame(s, 0) },
  { id: 'fire', name: { en: 'Small fire', es: 'Fogata pequeña' }, draw: (s) => smallFire(s) },
  { id: 'log', name: { en: 'Burnt log', es: 'Tronco quemado' }, fills: true, draw: (w, h) => log(w, h) },
  { id: 'coal', name: { en: 'Lump of coal', es: 'Trozo de carbón' }, draw: (s) => lump(s, false) },
  { id: 'hot', name: { en: 'Glowing coal', es: 'Carbón encendido' }, draw: (s) => lump(s, true, 9) },
  {
    id: 'coals',
    name: { en: 'Bed of coals', es: 'Lecho de brasas' },
    fills: true,
    draw: (w, h) => bedOfCoals(w, h),
  },
  {
    id: 'blue',
    name: { en: 'Blue flame', es: 'Llama azul' },
    draw: (s) => flame(s, 1, ['#1f4fd8', '#3f8cff', '#8fd0ff', '#f2fbff']),
  },
  {
    id: 'green',
    name: { en: 'Green flame', es: 'Llama verde' },
    draw: (s) => flame(s, 2, ['#1c8a4a', '#4fcf6a', '#b9f28a', '#fbffe6']),
  },
  { id: 'sparks', name: { en: 'Sparks', es: 'Chispas' }, fills: true, draw: (w, h) => sparks(w, h) },
  {
    id: 'bricks',
    name: { en: 'Firelight on bricks', es: 'Luz del fuego en ladrillos' },
    fills: true,
    draw: (w, h) => bricksByFirelight(w, h),
  },
];
