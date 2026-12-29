/*! Fireworks, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// Fireworks over a river at night: shells bursting in balls, rings, palms,
// hearts and gold willows, each one mirrored in the water, with a lit-up city,
// a big wheel, a bridge hung with lamps, a river boat, and animals watching
// from the bank. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and fireworks.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="fireworks.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, firework } from './fireworks.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = firework(320, 'heart', 'rose'); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, firework, riverCity, bigWheel, riverBoat,
// animals, watcher, sparkler, crowd.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(85), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="fireworks fireworks-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Fireworks: a display over a river at night: rockets climbing and bursting
 * above the city in balls, rings, hearts and willows of light, each one
 * mirrored in the water; a big wheel, a bridge hung with lamps, a river boat,
 * and animals watching from the near bank.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const water = H * (wide ? 0.68 : 0.72); // the waterline
  layout.water = water;
  const q = Math.max(0.8, M * 0.0025);

  // ---- the city across the river, and its lights ----
  const far = skyline(r, -M * 0.04, W, water, M, 0.95);
  const near = skyline(r, -M * 0.03, W, water, M);
  const bridge = [wide ? W * 0.6 : W * 0.46, W + M * 0.12];
  const city =
    `<path d="${far.shape}" style="fill:#1b173c"/><path d="${far.warm}${far.cool}" style="fill:#8f7fc4;fill-opacity:.4"/>` +
    `<path d="${near.shape}" style="fill:#0c0a1e"/><path d="${near.warm}" style="fill:#ffcf7a;fill-opacity:.88"/><path d="${near.cool}" style="fill:#a9d4ff;fill-opacity:.8"/>` +
    near.crowns
      .filter((_, i) => i % 2 === 0)
      .map(
        (d, i) =>
          `<path d="${d}" style="fill:none;stroke:${['#ff5d73', '#5fd9ff', '#ffc552'][i % 3]};stroke-opacity:.9;stroke-width:${fx(q * 0.9)}"/>`
      )
      .join('') +
    lampBridge(...bridge, water - M * 0.035, wide ? 2 : 1, M * 0.17, M * 0.04);
  let art =
    `<defs>${shellPaint()}${lin('fireworks-river', [
      [0, '#221d4e'],
      [0.3, '#151238'],
      [1, '#080716'],
    ])}${lin('fireworks-gleam', [
      [0, '#ffd98a', 0.5],
      [1, '#ffd98a', 0],
    ])}</defs>` +
    starDust(r, Math.round(90 + (W / M) * 50), () => [r() * W, r() * water * 0.85], [0.8, 2], [0.15, 0.6]) +
    `<g id="fireworks-city">${city}</g><rect y="${fx(water)}" width="${fx(W)}" height="${fx(H - water)}" style="fill:url(#fireworks-river)"/>`;
  {
    // the river: the city upside down in it, its lights drawn out long, and
    // ripples of dark water across them
    const deep = H - water;
    let gleams = '';
    for (let i = Math.round((W / M) * 17); i > 0; i--) {
      const w = M * between(r, 0.004, 0.011);
      gleams += `<rect x="${fx(r() * W)}" y="${fx(water)}" width="${fx(w)}" height="${fx(deep * between(r, 0.22, 0.62))}" style="fill:url(#fireworks-gleam);fill-opacity:${fx(between(r, 0.4, 0.9))}"/>`;
    }
    let dark = '';
    let light = '';
    for (let y = water + M * 0.006, k = 0; y < H; y += M * (0.007 + k * 0.0007), k++) {
      for (let x = -M * r() * 0.2; x < W;) {
        const len = M * between(r, 0.08, 0.3);
        dark += `M${fx(x)} ${fx(y)}q${fx(len / 2)} ${fx(-q * (0.9 + k * 0.05))} ${fx(len)} 0q${fx(-len / 2)} ${fx(q * (0.9 + k * 0.05))} ${fx(-len)} 0Z`;
        x += len * between(r, 0.8, 1.5);
      }
      if (r() < 0.5) light += `M${fx(r() * W)} ${fx(y)}h${fx(M * between(r, 0.02, 0.07))}`;
    }
    art +=
      `<g clip-path="url(#fireworks-wet)"><use href="#fireworks-city" transform="translate(0 ${fx(water * 1.75)}) scale(1 -.75)" style="opacity:.42"/></g><clipPath id="fireworks-wet"><rect y="${fx(water)}" width="${fx(W)}" height="${fx(deep)}"/></clipPath>` +
      `${gleams}<path d="${dark}" style="fill:#110e2e;fill-opacity:.8"/><path d="${light}" style="stroke:#8f88cc;stroke-opacity:.35;stroke-width:${fx(q * 0.7)};stroke-linecap:round"/>` +
      `<path d="M0 ${fx(water)}H${fx(W)}" style="stroke:#4a4486;stroke-opacity:.6;stroke-width:${fx(q * 0.8)}"/>`;
  }

  // ---- now the layers, back to front ----
  const share = (water / H) * 100;
  let h = el('fireworks-glow', {
    background: `linear-gradient(#070611, #100d2a ${fx(share * 0.6)}%, #2c2256 ${fx(share)}%, #080716 ${fx(share + 1)}%)`,
  });
  h += screen(art);
  // the red lamps on top of the masts, winking together
  h += el(
    'fireworks-beacons',
    {},
    screen(
      `<path d="${[...near.tips].map(([x, y]) => oval(x, y, q * 1.3, q * 1.3)).join('')}" style="fill:#ff5d63"/><path d="${[...near.tips].map(([x, y]) => oval(x, y, q * 3.4, q * 3.4)).join('')}" style="fill:#ff5d63;fill-opacity:.3"/>`
    )
  );
  h += wheelByTheRiver(W * (wide ? 0.2 : 0.21), water + M * 0.004, M * (wide ? 0.24 : 0.22));
  // The rockets. Each place in the sky fires two different shells, turn about.
  // A shell is four pieces: the rocket's trail going up, the burst opening and
  // sagging as it fades, a flash of its colour, and that colour on the water.
  const places = wide ? 6 : 4;
  const names = Object.keys(SHELLS);
  for (let i = 0; i < places; i++) {
    const period = between(r, 7, 9.5);
    for (let k = 0; k < 2; k++) {
      const name = names[(i * 2 + k * 3 + (i % 2)) % names.length];
      const x = W * ((i + 0.5) / places) + between(r, -0.08, 0.08) * W;
      const y = Math.max(M * 0.16, water * between(r, 0.16, 0.48));
      const R = M * between(r, 0.21, 0.32);
      const vars = {
        '--d': `${fx(period)}s`,
        '--delay': `${fx(-(i * 1.7 + k * period * 0.5 + r() * 0.8))}s`,
      };
      const kind = SHELL_KINDS[(i * 3 + k * 5) % SHELL_KINDS.length];
      h +=
        shellLaunch(
          r,
          x,
          y,
          R,
          water - M * 0.06,
          M,
          kind,
          kind === 'willow' ? 'gold' : name,
          vars,
          k === 0 && i % 2 === 0
        ) +
        el(
          'fireworks-mirror',
          {
            left: `${fx(x - R * 0.7)}px`,
            top: `${fx(water + M * 0.012)}px`,
            width: `${fx(R * 1.4)}px`,
            height: `${fx((H - water) * 0.66)}px`,
            ...vars,
          },
          waterGlints(r, R * 1.4, (H - water) * 0.66, kind === 'willow' ? 'gold' : name)
        );
    }
  }
  // smoke left hanging where shells have burst
  for (let i = 0; i < 3; i++) {
    const s = M * between(r, 0.34, 0.5);
    h += el('fireworks-shape fireworks-float fireworks-haze', {
      left: `${fx(W * between(r, 0, 0.7))}px`,
      top: `${fx(water * between(r, 0.12, 0.45))}px`,
      width: `${fx(s)}px`,
      height: `${fx(s * 0.5)}px`,
      '--dx': `${fx(M * between(r, 0.08, 0.16))}px`,
      '--dy': `${fx(M * 0.02)}px`,
      '--d': `${fx(between(r, 30, 46))}s`,
      '--delay': `${fx(-r() * 30)}s`,
    });
  }
  // a boat out on the water, lit, going slowly by
  {
    const bw = M * (wide ? 0.2 : 0.22);
    h += el(
      'fireworks-boat',
      {
        top: `${fx(water + (H - water) * 0.24 - bw * 0.34)}px`,
        width: `${fx(bw)}px`,
        height: `${fx((bw * 40) / 90)}px`,
        '--w': `${fx(bw)}px`,
        '--d': '120s',
        '--delay': '-40s',
        '--rs': 0.3,
      },
      `<svg viewBox="0 0 90 40" style="width:100%;height:100%">${RIVER_BOAT}</svg>`
    );
  }
  h += strip(W, H, watchers(r, W, H + M * 0.012, M * 0.0021), H - M * 0.17);
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The finale: shell
 * after shell across the whole sky, then great gold willows, and gold rain
 * falling through it all.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.fireworks-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 1.6);
  const layer = document.createElement('div');
  layer.className = 'fireworks-win';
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

/** Win: the finale: shell after shell across the whole sky, then great gold willows, and gold rain falling through it all. */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const water = layout.water || H * 0.7;
  const names = shuffled(r, Object.keys(SHELLS));
  const kinds = shuffled(
    r,
    SHELL_KINDS.filter((kind) => kind !== 'willow' && kind !== 'heart')
  );
  let h = '';
  /** One shell at (x, y), R its reach, at `t` seconds. */
  const fire = (x, y, R, t, kind, name) => {
    const { rgb } = SHELLS[name];
    const F = Math.min(R, M * 0.3) * 1.15; // (how far its flash reaches: big see-through pieces cost the most)
    h +=
      el('fireworks-flash fireworks-once', {
        left: `${fx(x - F)}px`,
        top: `${fx(y - F)}px`,
        width: `${fx(F * 2)}px`,
        height: `${fx(F * 2)}px`,
        background: `radial-gradient(closest-side, rgba(${rgb}, .55), rgba(${rgb}, .15) 52%, transparent)`,
        '--t': `${fx(t)}s`,
      }) +
      sprite(
        'fireworks-burst fireworks-once',
        x - R,
        y - R,
        R * 2,
        R * 2,
        '-100 -100 200 200',
        burst(r, kind, name),
        {
          '--sag': `${fx(R * 0.2)}px`,
          '--t': `${fx(t)}s`,
        }
      );
  };
  const n = wide ? 7 : 6;
  for (let i = 0; i < n; i++) {
    const R = M * between(r, 0.22, 0.33);
    const x = W * ((((i * 3) % n) + 0.5) / n) + between(r, -0.04, 0.04) * W;
    // (a heart in the middle of it all)
    fire(
      x,
      Math.max(R * 0.7, water * between(r, 0.16, 0.6)),
      R,
      0.1 + i * 0.27 + r() * 0.1,
      i === 3 ? 'heart' : kinds[i % kinds.length],
      i === 3 ? 'rose' : names[i % names.length]
    );
  }
  for (const [x, y, t] of wide
    ? [
        [0.24, 0.42, 1.95],
        [0.76, 0.4, 2.05],
        [0.5, 0.34, 1.8],
      ]
    : [
        [0.24, 0.3, 1.95],
        [0.78, 0.42, 1.8],
      ])
    fire(W * x, water * y, M * 0.42, t, 'willow', 'gold');
  // gold rain: each sheet of it is one piece, falling and fading
  for (let i = 0; i < 4; i++) {
    const bits = [];
    const pw = W / 4;
    for (let k = 0; k < 14; k++) {
      bits.push([
        between(r, 0.04, 0.96) * pw,
        between(r, 0, 1) * water * 0.5,
        M * between(r, 0.006, 0.014),
        dot('#fffbe0', '255, 209, 102'),
      ]);
    }
    h += cluster('fireworks-rain', i * pw, water * 0.1, bits, {
      '--fall': `${fx(water * between(r, 0.3, 0.45))}px`,
      '--t': `${fx(1.1 + i * 0.4 + r() * 0.3)}s`,
    });
  }
  return h;
}

// ---------------- one thing at a time ----------------

/**
 * A firework going up and bursting, over and over, `size` px across. kind:
 * 'ball', 'aster', 'ringed', 'willow', 'palm', 'heart', 'crackle' or 'daisy';
 * colour: 'rose', 'gold', 'ice', 'violet', 'mint' or 'amber'.
 */
export function firework(size, kind = 'ball', colour = 'rose', seed = 11) {
  const r = seeded(seed);
  const y = size * (kind === 'willow' ? 0.4 : 0.47);
  return box(
    size,
    size,
    defs(shellPaint()) +
      shellLaunch(
        r,
        size / 2,
        y,
        size * 0.44,
        size * 0.96,
        size * 2.4,
        kind,
        colour,
        { '--d': '4.600s', '--delay': '-1.400s' },
        true
      ),
    'fireworks-cut'
  );
}

/** A city by a river at night, a bridge hung with lamps, filling a box of `w` x `h` px. */
export function riverCity(w, h, seed = 17) {
  const r = seeded(seed);
  const m = Math.min(w, h) * 1.5;
  const water = h * 0.66;
  const far = skyline(r, -m * 0.04, w, water, m, 0.95);
  const near = skyline(r, -m * 0.03, w, water, m);
  const lights = `<path d="${near.warm}" style="fill:#ffcf7a;fill-opacity:.88"/><path d="${near.cool}" style="fill:#a9d4ff;fill-opacity:.8"/>`;
  let ripples = '';
  for (let y = water + m * 0.012; y < h; y += m * 0.014)
    for (let x = -m * r() * 0.2; x < w; x += m * between(r, 0.1, 0.3))
      ripples += `M${fx(x)} ${fx(y)}h${fx(m * between(r, 0.06, 0.2))}`;
  return box(
    w,
    h,
    el('fireworks-full', {
      background: `linear-gradient(#0b0920, #2c2256 ${fx((water / h) * 100)}%, #1a1540 ${fx((water / h) * 100)}%, #0a0819)`,
    }) +
      screen(
        `${starDust(r, Math.round((w * h) / 1300), () => [r() * w, r() * water * 0.8], [0.8, 2], [0.2, 0.7])}<g id="fireworks-town"><path d="${far.shape}" style="fill:#1f1a45"/><path d="${far.warm}${far.cool}" style="fill:#8f7fc4;fill-opacity:.4"/><path d="${near.shape}" style="fill:#0c0a1e"/>${lights}${near.crowns.map((d, i) => `<path d="${d}" style="fill:none;stroke:${['#ff5d73', '#5fd9ff', '#ffc552'][i % 3]};stroke-width:${fx(m * 0.003)}"/>`).join('')}${lampBridge(w * 0.56, w + m * 0.1, water - m * 0.035, w > h ? 2 : 1, m * 0.17, m * 0.04)}</g>` +
          `<use href="#fireworks-town" transform="translate(0 ${fx(water * 1.75)}) scale(1 -.75)" style="opacity:.4"/><path d="${ripples}" style="stroke:#130f33;stroke-width:${fx(m * 0.004)}"/><path d="M0 ${fx(water)}H${fx(w)}" style="stroke:#4a4486;stroke-width:${fx(m * 0.003)}"/>`
      ) +
      el(
        'fireworks-beacons fireworks-full',
        {},
        screen(
          `<path d="${near.tips.map(([x, y]) => oval(x, y, m * 0.0045, m * 0.0045)).join('')}" style="fill:#ff5d63"/>`
        )
      ),
    'fireworks-cut'
  );
}

/** A big wheel lit up all round, turning, `size` px across. */
export const bigWheel = (size) => box(size, size, wheelByTheRiver(size / 2, size * 0.985, size * 0.86));

/** A river boat with its lights on, going gently up and down, `size` px across. */
export const riverBoat = (size) =>
  box(
    size,
    size,
    sprite(
      'fireworks-afloat',
      size * 0.02,
      size * 0.3,
      size * 0.96,
      (size * 0.96 * 40) / 90,
      '0 0 90 40',
      RIVER_BOAT
    )
  );

/** Animals watching the fireworks, seen from behind, the sky flashing over them, filling a box of `w` x `h` px. */
export const animals = (w, h, seed = 4) =>
  box(
    w,
    h,
    litSky(w, h) + screen(watchers(seeded(seed), w, h * 1.03, Math.min(w, h) * 0.0072)),
    'fireworks-cut'
  );

/**
 * One of them by itself on a little hill, `size` px tall: 'bears', 'cats', 'deer', 'dog', 'elephant', 'fox',
 * 'giraffe', 'hedgehog', 'lion', 'penguin', 'rabbit', 'raccoon' or 'squirrel'.
 */
export function watcher(size, who = 'bears') {
  const [drawing, left, right] = WATCHERS[who];
  const s = size / 84;
  const { rgb } = SHELLS.gold;
  return box(
    size,
    size,
    el('fireworks-skylight', {
      left: '0',
      top: '0',
      width: `${fx(size)}px`,
      height: `${fx(size)}px`,
      background: `radial-gradient(closest-side, rgba(${rgb}, .5), rgba(${rgb}, .14) 55%, transparent)`,
      '--delay': '-0.600s',
    }) +
      screen(
        `<g style="${INKED}">${put(drawing + `<path d="M${fx(-37 + (right - left) / 2)} 0q37-10 74 0q-37 11-74 0Z"/>`, size / 2 + (s * (left - right)) / 2, size * 0.93, s)}</g>`
      )
  );
}

/** A sparkler, fizzing, `size` px across. */
export function sparkler(size, seed = 6) {
  const r = seeded(seed);
  const [x, y] = [size * 0.52, size * 0.38];
  let fizz = '';
  for (let k = 0; k < 3; k++) {
    let rays = '';
    let stars = '';
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2 + between(r, -0.1, 0.1);
      const far = between(r, 26, 96);
      const [c, s] = [Math.cos(a), Math.sin(a)];
      rays += `M${fx(c * 6)} ${fx(s * 6)}L${fx(c * far)} ${fx(s * far)}`;
      const q = between(r, 3, 7);
      const [sx, sy] = [c * far, s * far];
      stars += `M${fx(sx - q)} ${fx(sy)}h${fx(q * 2)}M${fx(sx)} ${fx(sy - q)}v${fx(q * 2)}M${fx(sx - q * 0.6)} ${fx(sy - q * 0.6)}l${fx(q * 1.2)} ${fx(q * 1.2)}M${fx(sx - q * 0.6)} ${fx(sy + q * 0.6)}l${fx(q * 1.2)} ${fx(-q * 1.2)}`;
    }
    fizz += sprite(
      'fireworks-fizz',
      x - size * 0.38,
      y - size * 0.38,
      size * 0.76,
      size * 0.76,
      '-100 -100 200 200',
      `<path d="${rays}" style="stroke:#ffc861;stroke-opacity:.75;stroke-width:1;stroke-linecap:round"/><path d="${stars}" style="stroke:#fff3cf;stroke-width:1.300;stroke-linecap:round"/>`,
      { '--delay': `${fx(-k * 0.16)}s` }
    );
  }
  return box(
    size,
    size,
    el('fireworks-shine', {
      left: `${fx(x - size * 0.5)}px`,
      top: `${fx(y - size * 0.5)}px`,
      width: `${fx(size)}px`,
      height: `${fx(size)}px`,
    }) +
      screen(
        `<path d="M${fx(size * 0.3)} ${fx(size * 0.99)}L${fx(x)} ${fx(y)}" style="stroke:#6f6a8c;stroke-width:${fx(size * 0.011)};stroke-linecap:round"/><path d="M${fx(size * 0.41)} ${fx(size * 0.685)}L${fx(x)} ${fx(y)}" style="stroke:#3a3654;stroke-width:${fx(size * 0.024)};stroke-linecap:round"/>`
      ) +
      fizz +
      sprite(
        '',
        x - size * 0.07,
        y - size * 0.07,
        size * 0.14,
        size * 0.14,
        '-10 -10 20 20',
        '<circle r="9" style="fill:#ffc861;fill-opacity:.35"/><circle r="5.500" style="fill:#ffe7a6;fill-opacity:.8"/><circle r="3" style="fill:#fff"/>'
      )
  );
}

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

// A shell's colours: its stars, their bright hearts, and the same as "r, g, b" for its glow.
const SHELLS = {
  rose: { star: '#ff5d73', heart: '#ffd9de', rgb: '255, 93, 115' },
  gold: { star: '#ffc552', heart: '#fff4cf', rgb: '255, 203, 96' },
  ice: { star: '#5fd9ff', heart: '#e6fbff', rgb: '105, 222, 255' },
  violet: { star: '#ab84ff', heart: '#efe6ff', rgb: '176, 140, 255' },
  mint: { star: '#69eb99', heart: '#e6ffee', rgb: '118, 238, 160' },
  amber: { star: '#ff8f3f', heart: '#ffe9d4', rgb: '255, 148, 72' },
};

/** The gradients that shells' trails are painted with, one for each colour: nothing at the middle, brightest at the ends. */
const shellPaint = () =>
  Object.entries(SHELLS)
    .map(
      ([name, { star, heart }]) =>
        `<radialGradient id="fireworks-fire-${name}" cx="0" cy="0" r="100" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${heart}" stop-opacity=".7"/><stop offset=".16" stop-color="${star}" stop-opacity=".12"/><stop offset=".55" stop-color="${star}" stop-opacity=".62"/><stop offset=".92" stop-color="${heart}"/></radialGradient>`
    )
    .join('');

// The kinds of shell there are.
const SHELL_KINDS = ['ball', 'aster', 'ringed', 'willow', 'palm', 'heart', 'crackle', 'daisy'];

/**
 * A shell burst, drawn in a box from -100 to 100 each way, in one of SHELLS'
 * colours (its page needs shellPaint). kind: 'ball', a round ball of stars;
 * 'aster', a ball of long fine trails; 'ringed', a ball with a ring round it;
 * 'willow', long gold trails drooping; 'palm', a few thick ones with feathered
 * ends; 'heart'; 'crackle', trails that split at their ends; 'daisy', a ball
 * of twinkling stars.
 */
function burst(r, kind, name) {
  const { star, heart } = SHELLS[name];
  let trails = '';
  let stars = '';
  const glows = ['', '']; // (faint and wide, and closer in)
  let extra = '';
  /** A star at (x, y), `q` in radius, and the glow round it. */
  const light = (x, y, q) => {
    stars += oval(x, y, q, q);
    glows[0] += oval(x, y, q * 2.7, q * 2.7);
    glows[1] += oval(x, y, q * 1.7, q * 1.7);
  };
  /** A trail from (x0, y0) to its star at (x1, y1), `w` wide there and nothing at the start, bending down by `sag`. */
  const trail = (x0, y0, x1, y1, w, sag = 0) => {
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    const [nx, ny] = [(-(y1 - y0) / len) * w, ((x1 - x0) / len) * w];
    const [mx, my] = [(x0 + x1) / 2, (y0 + y1) / 2 - sag];
    trails += `M${fx(x0)} ${fx(y0)}Q${fx(mx + nx * 0.5)} ${fx(my + ny * 0.5)} ${fx(x1 + nx)} ${fx(y1 + ny)}L${fx(x1 - nx)} ${fx(y1 - ny)}Q${fx(mx - nx * 0.5)} ${fx(my - ny * 0.5)} ${fx(x0)} ${fx(y0)}Z`;
  };
  /** n directions spread evenly over a ball, as seen from the side: each(x, y, q), from -1 to 1 and q how far from the middle. */
  const ball = (n, each) => {
    for (let i = 0; i < n; i++) {
      const z = 1 - (2 * (i + 0.5)) / n;
      const q = Math.sqrt(1 - z * z) * between(r, 0.93, 1.02);
      const a = i * 2.39996 + between(r, -0.12, 0.12);
      each(Math.cos(a) * q, Math.sin(a) * q, q);
    }
  };
  if (kind === 'ball') {
    ball(74, (x, y, q) => {
      trail(x * 48, y * 48, x * 92, y * 92 + q * 3, 0.5 + q * 0.8, 2);
      light(x * 92, y * 92 + q * 3, 0.9 + q * 1.1);
    });
    ball(24, (x, y) => (extra += oval(x * 40, y * 40, 1.5, 1.5)));
  } else if (kind === 'aster') {
    ball(118, (x, y, q) => {
      const far = between(r, 78, 95);
      trail(x * 10, y * 10, x * far, y * far + q * 6, 0.35 + q * 0.45, 3);
      if (q > 0.5) light(x * far, y * far + q * 6, 0.8 + q * 0.4);
    });
  } else if (kind === 'ringed') {
    ball(46, (x, y, q) => {
      trail(x * 22, y * 22, x * 52, y * 52, 0.4 + q * 0.7);
      light(x * 52, y * 52, 0.9 + q);
    });
    for (let i = 0; i < 34; i++) {
      const a = (i / 34) * Math.PI * 2;
      const [x, y] = [Math.cos(a) * 94, Math.sin(a) * 25];
      const [rx, ry] = [x * 0.95 - y * 0.32, x * 0.32 + y * 0.95];
      extra += oval(rx, ry, 1.9, 1.9);
      trail(rx * 0.86, ry * 0.86, rx, ry, 0.9);
    }
  } else if (kind === 'willow') {
    ball(56, (x, y, q) => {
      const [x1, y1] = [x * 86, y * 46 + 24 + q * 24];
      trail(x * 6, y * 6, x1, y1, 0.8, 26 + q * 12);
      light(x1, y1, 1.1);
      // glitter shed on the way down
      for (const t of [0.62, 0.8])
        extra += oval(x1 * t + between(r, -3, 3), y1 * t * t - (1 - t) * 20 + between(r, -2, 6), 0.8, 0.8);
    });
  } else if (kind === 'palm') {
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2 + 0.2;
      const far = between(r, 70, 84);
      const [x, y] = [Math.cos(a) * far, Math.sin(a) * far * 0.9 + 10];
      trail(Math.cos(a) * 5, Math.sin(a) * 5, x, y, 2.4, 12);
      for (const turn of [-0.62, -0.3, 0, 0.3, 0.62]) {
        const b = Math.atan2(y - 4, x) + turn;
        const out = between(r, 13, 19) * (1 - Math.abs(turn) * 0.3);
        trail(x, y, x + Math.cos(b) * out, y + Math.sin(b) * out + 3, 0.8);
        light(x + Math.cos(b) * out, y + Math.sin(b) * out + 3, 1);
      }
      light(x, y, 2);
    }
  } else if (kind === 'heart') {
    for (const [size, n, q] of [
      [5.4, 42, 1.9],
      [3.1, 24, 1.3],
    ])
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const x = 16 * Math.sin(a) ** 3 * size;
        const y =
          -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * size - 6;
        light(x, y, q);
        if (q > 1.5) trail(x * 0.74, y * 0.74, x, y, 1);
      }
  } else if (kind === 'crackle') {
    ball(17, (x, y, q) => {
      const [x1, y1] = [x * 73, y * 73];
      trail(x * 8, y * 8, x1, y1, 0.9 + q * 0.5, 3);
      const turn = r() * Math.PI;
      for (let k = 0; k < 6; k++) {
        const b = turn + (k * Math.PI) / 3;
        const [x2, y2] = [x1 + Math.cos(b) * 19, y1 + Math.sin(b) * 19 + 2];
        trail(x1, y1, x2, y2, 0.8);
        light(x2, y2, 1.1);
      }
    });
  } else {
    ball(40, (x, y, q) => {
      const k = 0.35 + q * 0.4;
      glows[0] += oval(x * 90, y * 90, k * 6.5, k * 6.5);
      glows[1] += oval(x * 90, y * 90, k * 4, k * 4);
      extra += `M${fx(x * 90)} ${fx(y * 90 - 10 * k)}Q${fx(x * 90 + 0.9 * k)} ${fx(y * 90 - 0.9 * k)} ${fx(x * 90 + 10 * k)} ${fx(y * 90)}Q${fx(x * 90 + 0.9 * k)} ${fx(y * 90 + 0.9 * k)} ${fx(x * 90)} ${fx(y * 90 + 10 * k)}Q${fx(x * 90 - 0.9 * k)} ${fx(y * 90 + 0.9 * k)} ${fx(x * 90 - 10 * k)} ${fx(y * 90)}Q${fx(x * 90 - 0.9 * k)} ${fx(y * 90 - 0.9 * k)} ${fx(x * 90)} ${fx(y * 90 - 10 * k)}Z`;
      if (q > 0.55) trail(x * 30, y * 30, x * 84, y * 84, 0.6);
    });
  }
  return (
    `<path d="${trails}" style="fill:url(#fireworks-fire-${name})"/><path d="${glows[0]}" style="fill:${star};fill-opacity:.16"/><path d="${glows[1]}" style="fill:${star};fill-opacity:.3"/><path d="${stars}" style="fill:${heart}"/>` +
    (extra ? `<path d="${extra}" style="fill:${kind === 'ringed' ? '#fff6d8' : heart}"/>` : '') +
    `<circle r="7" style="fill:${star};fill-opacity:.14"/><circle r="2.500" style="fill:${heart};fill-opacity:.55"/>`
  );
}

/** What a shell's light does on the water, w x h px: broken into glints, long and thin, fewer the nearer they come. */
function waterGlints(r, w, h, name) {
  const lots = ['', ''];
  for (let i = 0; i < 17; i++) {
    const t = (i + 0.5) / 17;
    const spread = w * (0.2 + 0.28 * Math.sin(Math.PI * Math.min(1, t + 0.25)));
    for (let k = r() < 0.6 ? 2 : 1; k > 0; k--) {
      const len = w * between(r, 0.12, 0.36) * (0.6 + t * 0.6);
      const x = w / 2 + between(r, -1, 1) * spread - len / 2;
      const [y, q] = [h * t ** 1.25, 0.7 + h * 0.012 * (0.4 + t)];
      lots[t < 0.5 ? 0 : 1] +=
        `M${fx(x)} ${fx(y)}q${fx(len / 2)} ${fx(-q)} ${fx(len)} 0q${fx(-len / 2)} ${fx(q)} ${fx(-len)} 0Z`;
    }
  }
  const { star, heart } = SHELLS[name];
  return `<svg viewBox="0 0 ${fx(w)} ${fx(h)}"><path d="${lots[0]}" style="fill:${heart};fill-opacity:.5"/><path d="${lots[1]}" style="fill:${star};fill-opacity:.42"/></svg>`;
}

/**
 * One building of the city as path data, standing on (x, base), w wide and h
 * high: { shape, lit: [warm windows, cool windows], crown: a line along its
 * top for a sign of light, tip: the top of its mast, if it has one }.
 */
function cityBlock(r, x, base, w, h, M) {
  const top = base - h;
  const tall = h > M * 0.17;
  const kind = tall
    ? pick(r, ['steps', 'spire', 'slant', 'crown', 'steps'])
    : pick(r, ['flat', 'flat', 'tank', 'slant', 'dome']);
  let shape = '';
  let crown = '';
  let tip = null;
  /** A plain box of it: from x + a to x + b, `up` px above the building's top down to the ground. */
  const part = (a, b, up) => `M${fx(x + a)} ${fx(base)}V${fx(top - up)}H${fx(x + b)}V${fx(base)}Z`;
  const [q, mid] = [M * 0.01, x + w / 2];
  if (kind === 'steps') {
    shape =
      part(0, w, -h * 0.2) +
      part(w * 0.14, w * 0.86, -h * 0.08) +
      part(w * 0.28, w * 0.72, 0) +
      `M${fx(mid - q * 0.12)} ${fx(top)}V${fx(top - q * 4)}H${fx(mid + q * 0.12)}V${fx(top)}Z`;
    tip = [mid, top - q * 4];
    crown = `M${fx(x + w * 0.28)} ${fx(top)}H${fx(x + w * 0.72)}`;
  } else if (kind === 'spire') {
    shape = `${part(0, w, -h * 0.12)}M${fx(x)} ${fx(top + h * 0.12)}L${fx(x + w * 0.34)} ${fx(top)}H${fx(x + w * 0.66)}L${fx(x + w)} ${fx(top + h * 0.12)}ZM${fx(mid - q * 0.4)} ${fx(top)}L${fx(mid)} ${fx(top - q * 7)}L${fx(mid + q * 0.4)} ${fx(top)}Z`;
    tip = [mid, top - q * 7];
  } else if (kind === 'slant') {
    shape = `M${fx(x)} ${fx(base)}V${fx(top + w * 0.35)}L${fx(x + w)} ${fx(top)}V${fx(base)}Z`;
    crown = `M${fx(x)} ${fx(top + w * 0.35)}L${fx(x + w)} ${fx(top)}`;
  } else if (kind === 'crown') {
    shape = `${part(0, w, 0)}${part(w * 0.1, w * 0.2, q)}${part(w * 0.8, w * 0.9, q)}${part(w * 0.36, w * 0.64, q * 1.6)}`;
    crown = `M${fx(x)} ${fx(top + q * 0.5)}H${fx(x + w)}`;
  } else if (kind === 'dome') {
    shape = `${part(0, w, -w * 0.16)}M${fx(x + w * 0.12)} ${fx(top + w * 0.17)}A${fx(w * 0.38)} ${fx(w * 0.4)} 0 0 1 ${fx(x + w * 0.88)} ${fx(top + w * 0.17)}Z`;
  } else {
    shape = part(0, w, 0);
    if (kind === 'tank')
      shape += `M${fx(x + w * 0.56)} ${fx(top)}V${fx(top - q * 1.1)}H${fx(x + w * 0.6)}V${fx(top)}ZM${fx(x + w * 0.8)} ${fx(top)}V${fx(top - q * 1.1)}H${fx(x + w * 0.84)}V${fx(top)}ZM${fx(x + w * 0.52)} ${fx(top - q)}V${fx(top - q * 2.7)}L${fx(x + w * 0.7)} ${fx(top - q * 3.5)}L${fx(x + w * 0.88)} ${fx(top - q * 2.7)}V${fx(top - q)}Z`;
    else shape += part(w * 0.14, w * 0.44, q * 0.9);
  }
  // its windows, a style and a share of them lit for each building
  const lit = ['', ''];
  const cool = r() < 0.3 ? 1 : 0;
  const share = between(r, 0.22, 0.6);
  const [ww, wh, gx, gy] = pick(r, [
    [0.0055, 0.0075, 0.0125, 0.0165],
    [0.0075, 0.0045, 0.0135, 0.0125],
    [0.0045, 0.0045, 0.0095, 0.0115],
  ]).map((v) => v * M);
  const across = Math.max(1, Math.floor((w * 0.8 + gx - ww) / gx));
  const x0 = x + (w - across * gx + (gx - ww)) / 2;
  for (let y = top + h * (tall ? 0.24 : 0) + M * 0.02; y < base - M * 0.02; y += gy) {
    const floor = r() < 0.12 ? 0.95 : share; // (now and then a whole floor is lit)
    for (let k = 0; k < across; k++)
      if (r() < floor)
        lit[r() < 0.12 ? 1 - cool : cool] += `M${fx(x0 + k * gx)} ${fx(y)}h${fx(ww)}v${fx(wh)}h${fx(-ww)}Z`;
  }
  return { shape, lit, crown, tip };
}

/** A city's skyline from x0 to x1, standing on `base`: { shape, warm, cool, crowns, tips } (see cityBlock). high: how tall it is, 1 for the nearest. */
function skyline(r, x0, x1, base, M, high = 1) {
  const all = { shape: '', warm: '', cool: '', crowns: [], tips: [] };
  let since = 2; // (buildings since the last tower)
  for (let x = x0; x < x1; since++) {
    const w = M * between(r, 0.045, 0.09);
    const tower = since > 1 && r() < 0.42;
    if (tower) since = -1;
    const b = cityBlock(
      r,
      x,
      base,
      w,
      M * high * (tower ? between(r, 0.19, 0.33) : between(r, 0.06, 0.15)),
      M
    );
    all.shape += b.shape;
    all.warm += b.lit[0];
    all.cool += b.lit[1];
    if (b.crown) all.crowns.push(b.crown);
    if (b.tip) all.tips.push(b.tip);
    x += w * between(r, 1, 1.16);
  }
  return all;
}

/** A suspension bridge from x0 to x1 with its deck at y, strung with lamps: `n` towers, each `up` px above the deck; down: how far below the deck the towers stand. */
function lampBridge(x0, x1, y, n, up, down) {
  const span = (x1 - x0) / n;
  const q = up * 0.045;
  let steel = '';
  let ropes = '';
  let cable = '';
  let lamps = '';
  for (let i = 0; i < n; i++) {
    const x = x0 + span * (i + 0.5);
    // a tower: two legs, braces between them, and its foot in the water
    for (const side of [-1, 1])
      steel += `M${fx(x + side * q * 2.2 - q * 0.6)} ${fx(y + down)}L${fx(x + side * q * 1.6 - q * 0.45)} ${fx(y - up)}h${fx(q * 0.9)}L${fx(x + side * q * 2.2 + q * 0.6)} ${fx(y + down)}Z`;
    for (const f of [0.06, 0.4, 0.72])
      steel += `M${fx(x - q * 2.4)} ${fx(y - up * (1 - f) - q * 0.4)}h${fx(q * 4.8)}v${fx(q * 0.9)}h${fx(-q * 4.8)}Z`;
    steel += `M${fx(x - q * 3.6)} ${fx(y + down)}h${fx(q * 7.2)}v${fx(q * 1.3)}h${fx(-q * 7.2)}Z`;
  }
  // the cables, sagging from tower to tower (and down at each end), with
  // ropes from them to the deck and a lamp at each
  for (let i = 0; i <= n; i++) {
    const [a, b] = [x0 + span * (i - 0.5), x0 + span * (i + 0.5)];
    for (let k = 0; k < 14; k++) {
      const t = k / 14;
      const x = a + (b - a) * t;
      if (x < x0 || x > x1) continue;
      const cy = y - up * (0.12 + 0.88 * (2 * t - 1) ** 2);
      if (k) ropes += `M${fx(x)} ${fx(cy)}V${fx(y)}`;
      cable += `${cable ? 'L' : 'M'}${fx(x)} ${fx(cy)}`;
      lamps += oval(x, cy, q * 0.42, q * 0.42);
    }
  }
  let road = '';
  for (let x = x0; x < x1; x += span / 11) road += oval(x, y - q * 0.7, q * 0.5, q * 0.5);
  return (
    `<path d="${ropes}" style="fill:none;stroke:#5a5494;stroke-opacity:.5;stroke-width:${fx(Math.max(0.5, q * 0.14))}"/>` +
    `<path d="${cable}" style="fill:none;stroke:#7a73bd;stroke-opacity:.8;stroke-width:${fx(Math.max(0.6, q * 0.22))}"/>` +
    `<path d="${steel}M${fx(x0)} ${fx(y)}H${fx(x1)}V${fx(y + q * 1.6)}H${fx(x0)}ZM${fx(x0 - q * 7)} ${fx(y + down)}L${fx(x0 - q * 4)} ${fx(y)}H${fx(x0 + q * 3)}L${fx(x0 + q * 4)} ${fx(y + down)}Z" style="fill:#322d63"/><path d="M${fx(x0)} ${fx(y)}H${fx(x1)}" style="stroke:#6f68b0;stroke-width:${fx(Math.max(0.7, q * 0.3))}"/>` +
    `<path d="${lamps}" style="fill:#fff0bd"/><path d="${road}" style="fill:#ffc97a"/>`
  );
}

/** A big wheel about (0, 0), 100 across, lit up all round. */
const litWheel = () => {
  let bulbs = '';
  let cabins = '';
  let spokes = '';
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    spokes += `M0 0L${fx(c * 44)} ${fx(s * 44)}`;
    cabins += `<circle cx="${fx(c * 47)}" cy="${fx(s * 47)}" r="3.4" style="fill:${['#ff5d73', '#ffd166', '#6fe3ff', '#b592ff'][i % 4]}"/>`;
    for (const t of [0.35, 0.6, 0.82]) bulbs += oval(c * 44 * t, s * 44 * t, 0.9, 0.9);
  }
  return `<circle r="44" style="fill:none;stroke:#ff9ab0;stroke-width:1.500"/><circle r="39" style="fill:none;stroke:#8b7fd0;stroke-width:.7"/><path d="${spokes}" style="fill:none;stroke:#8b7fd0;stroke-width:.8"/><path d="${bulbs}" style="fill:#ffe9b8"/>${cabins}<circle r="5" style="fill:#ffd166"/>`;
};

/** The big wheel where it stands: `s` px across, its foot at (x, base). It turns, all but its legs. */
const wheelByTheRiver = (x, base, s) =>
  sprite(
    '',
    x - s / 2,
    base - s * 1.12,
    s,
    s * 1.12,
    '-50 -50 100 112',
    '<path d="M0 0L-22 62M0 0L22 62M-11 31H11" style="fill:none;stroke:#4a4486;stroke-width:3;stroke-linecap:round"/>'
  ) +
  sprite('fireworks-spin', x - s / 2, base - s * 1.12, s, s, '-50 -50 100 100', litWheel(), { '--d': '70s' });

/** A river boat, its lights on, in a 90 x 40 box: the water is along y = 31. */
const RIVER_BOAT =
  '<path d="M12 9L46 0L80 11" style="fill:none;stroke:#8f88cc;stroke-width:.5"/><path d="M46 0V13" style="stroke:#6f68b0;stroke-width:1"/><path d="M46 .5L53 2.500L46 4.500Z" style="fill:#ff5d73"/>' +
  '<g style="fill:#ffe9a8"><circle cx="20" cy="6.900" r="1"/><circle cx="28.500" cy="4.700" r="1"/><circle cx="37" cy="2.400" r="1"/><circle cx="55" cy="2.900" r="1"/><circle cx="63.500" cy="5.600" r="1"/><circle cx="72" cy="8.300" r="1"/></g>' +
  '<path d="M26 12H64L67 18.500H22Z" style="fill:#3a3570"/><path d="M14 18H76L78 25H11Z" style="fill:#4a4486"/><path d="M24 12H66" style="stroke:#8f88cc;stroke-width:1.200"/>' +
  '<path d="M29 13.800h5v3h-5ZM37 13.800h5v3h-5ZM45 13.800h5v3h-5ZM53 13.800h5v3h-5ZM18 20h5v3.200h-5ZM26 20h5v3.200h-5ZM34 20h5v3.200h-5ZM42 20h5v3.200h-5ZM50 20h5v3.200h-5ZM58 20h5v3.200h-5ZM66 20h5v3.200h-5Z" style="fill:#ffd98a"/>' +
  '<path d="M3 24.500H87C85 28 82 31 79 31H12C7 31 4 28 3 24.500Z" style="fill:#1c1840"/><path d="M4.500 26.500H85.500" style="stroke:#ff5d73;stroke-width:1"/>' +
  // its lights on the water
  '<path d="M16 33.500h14M34 33.500h20M60 33.500h14M24 36h18M50 36h16M32 38.500h12M56 38.500h6" style="stroke:#ffd98a;stroke-opacity:.6;stroke-width:1;stroke-linecap:round"/><path d="M0 32Q4 30.500 8 32M80 32Q86 30.500 91 32.500" style="fill:none;stroke:#8f88cc;stroke-opacity:.8;stroke-width:.8;stroke-linecap:round"/>';

const UNLIT = '#07060f';

const EDGE = 0.9;

const INKED = `fill:${UNLIT};stroke:#4a4486;stroke-opacity:.75;stroke-width:${EDGE};stroke-linejoin:round`;

/** A tail, an arm or an antler along the line `d`, `w` thick, with the same edge as the rest of a watcher. */
function limb(d, w) {
  return (
    `<path d="${d}" style="fill:none;stroke-width:${fx(w + EDGE * 2)};stroke-linecap:round"/>` +
    `<path d="${d}" style="fill:none;stroke:${UNLIT};stroke-opacity:1;stroke-width:${w};stroke-linecap:round"/>`
  );
}

/** Lines on a watcher's fur, along `d`. */
function markings(d) {
  return `<path d="${d}" style="fill:none;stroke-linecap:round"/>`;
}

/** Something woolly, round about (x, y): `n` tufts on a circle `q` in size. */
function tufts(x, y, q, n) {
  const bend = fx((Math.PI / n) * q * 1.15);
  let d = '';
  for (let i = 0; i <= n; i++) {
    const a = ((i + 0.5) / n) * Math.PI * 2;
    d += `${i ? `A${bend} ${bend} 0 0 1 ` : 'M'}${fx(x + Math.cos(a) * q)} ${fx(y + Math.sin(a) * q)}`;
  }
  return d + 'Z';
}

// a hedgehog's back, 24 high, all spines
const SPINES = (() => {
  const n = 15;
  let d = '';
  /** The point at the angle `a` on its back (0: the right), `far` times as far out. */
  const at = (a, far) => `${fx(Math.cos(a) * 17 * far)} ${fx(-2 - Math.sin(a) * 24 * far)}`;
  for (let i = 0; i <= n; i++) {
    const a = Math.PI * (1.08 - (i / n) * 1.16);
    d += `${i ? 'L' : 'M'}${at(a, 0.88)}${i < n ? `L${at(a - (Math.PI * 0.5) / n, 1.1)}` : ''}`;
  }
  return d + 'V2H-15Z';
})();

// a cat, its tail out to the left
const SITTING_CAT =
  limb('M-8-6C-20-3-25-11-22-18C-20-23-23-27-26.5-24.5', 3.2) +
  '<path d="M-11 2C-13-10-10-20-4.5-23C-8-25.5-9.3-29-9-32.5L-9.8-42.5L-3.5-38.2Q0-39 3.5-38.2L9.8-42.5L9-32.5C9.3-29 8-25.5 4.5-23C10-20 13-10 11 2Z"/>';

// The animals watching, seen from behind, each standing on y = 0 (their feet
// out of sight) and up to 76 tall: [the drawing, how far it reaches to the left
// and to the right, how near it is: 1 for those with something on their right
// that shouldn't be hidden, and 2 for the small ones, in front of everyone].
// They stand in this order, from the left: on a phone there's one of each.
const WATCHERS = {
  // a dog, wagging its tail
  dog: [
    limb('M10-6C20-6 25-14 23-24', 3.4) +
      '<path d="M-14 2C-16-12-12-21-5-24H5C12-21 16-12 14 2Z"/><path d="M-9-33C-9-40-5-43 0-43S9-40 9-33C9-26 5-22.5 0-22.5S-9-26-9-33Z"/><path d="M-6-41.5C-11-43.5-14.5-39-15.5-32C-16-26-13.5-22-11-23C-8-25-7.5-34-6-41.5ZM6-41.5C11-43.5 14.5-39 15.5-32C16-26 13.5-22 11-23C8-25 7.5-34 6-41.5Z"/>' +
      markings('M-6-21.5Q0-19 6-21.5'),
    15,
    22,
  ],
  // two cats, their heads together
  cats: [
    `<g transform="translate(-11.5 1) rotate(8)">${SITTING_CAT}</g><g transform="translate(11.5 1) rotate(-8) scale(-1 1)">${SITTING_CAT}</g>`,
    33,
    33,
    2,
  ],
  // a giraffe
  giraffe: [
    limb('M-3.5-66V-71M3.5-66V-71', 1.6) +
      '<path d="M-15 2C-17-11-13-19-5.5-24L-4-53H4L5.5-24C13-19 17-11 15 2Z"/><path d="M-5.5-60C-10-64-14-63.5-16-61C-14-57.5-10-56-5.5-57.5ZM5.5-60C10-64 14-63.5 16-61C14-57.5 10-56 5.5-57.5Z"/><path d="M-6-59C-6-64.5-3.5-67 0-67S6-64.5 6-59C6-54 4-50.5 0-50.5S-6-54-6-59Z"/>' +
      '<path d="M-5.6-73.5a2.1 2.1 0 1 0 4.2 0a2.1 2.1 0 1 0-4.2 0M1.4-73.5a2.1 2.1 0 1 0 4.2 0a2.1 2.1 0 1 0-4.2 0"/>' +
      markings(
        'M-2.7-45L.5-46.5L1.2-42.5L-1.8-41ZM1.8-38L4-39M1.6-38L1.4-34L4.3-32.5M-3.6-36.5L-1.2-35.5L-1.5-31L-3.9-30.5M-.5-27.5L3-28L4-23.5L.5-21L-2.5-23.5ZM-9-19L-5-20.5L-3.5-16L-7-12.5L-10.5-14.5ZM3.5-16L8-18.5L11-14L8-10.5L4.5-11.5Z'
      ),
    15,
    15,
  ],
  // a fox filming it on a phone (its screen turned well down, so that it doesn't draw the eye)
  fox: [
    '<path d="M-8 2C-24 1-33-9-31.5-22C-30.5-29-27-34-22.5-37.5C-21.5-32-16.5-28-15-20C-14-13-11-9-6-7Z"/>' +
      markings('M-30.5-26L-27.5-24L-25.5-27L-22.5-24.5L-19.8-27.5') +
      '<path d="M-14 2C-16-13-13-22-5-25L-13-31.5C-12.3-35-12-38-11.5-41L-12-54L-3.8-45Q0-46 3.8-45L12-54L11.5-41C12-38 12.3-35 13-31.5L5-25C13-22 16-13 14 2Z"/>' +
      limb('M8-19L17.5-35', 3.4) +
      '<path d="M13-49.5H23.5V-36.5H13Z"/><path d="M14.6-48H21.9V-38.5H14.6Z" style="fill:#8fdcff;fill-opacity:.2;stroke:none"/>',
    30,
    24,
    1,
  ],
  // a hedgehog
  hedgehog: [
    `<path d="${SPINES}"/>` +
      markings(
        'M-7-15l1.5-4M0-19v-4.5M7-15l-1.5-4M-3.5-10l.8-4M3.5-10l-.8-4M-10.5-8l1.5-3.5M10.5-8l-1.5-3.5'
      ),
    17,
    17,
    2,
  ],
  // a bear with a cub on its shoulders, arms in the air
  bears: [
    '<path d="M-22 2C-24-15-19-26-9.5-29.5C-12-33-12.8-37-11.5-41A4.7 4.7 0 1 1-6-47.5Q0-49.5 6-47.5A4.7 4.7 0 1 1 11.5-41C12.8-37 12-33 9.5-29.5C19-26 24-15 22 2Z"/>' +
      limb('M-5.5-55L-13.5-68', 3.4) +
      limb('M5.5-55L14.5-67', 3.4) +
      '<path d="M-8.5-40C-10-49-8-56-4-58C-6-60.5-6.5-63-5.9-65.3A2.7 2.7 0 1 1-2.9-69Q0-70 2.9-69A2.7 2.7 0 1 1 5.9-65.3C6.5-63 6-60.5 4-58C8-56 10-49 8.5-40Q0-36-8.5-40Z"/>',
    22,
    22,
  ],
  // a rabbit, one ear folded over
  rabbit: [
    '<path d="M-13 2C-15-13-11-22-5-24.5C-8.8-28-9-34-5.8-37.5C-9-46-9.5-57-6-60C-2-59-.8-48-1-39.7H1C1.2-47 3.5-55.5 8-58C13-57.5 17-52 18-46.5C14.5-48.8 11-49.5 9-48C8-44.5 7-41 5.8-37.5C9-34 8.8-28 5-24.5C11-22 15-13 13 2Z"/>' +
      markings('M9-48C9.2-51 9.2-53 8.6-55') +
      `<path d="${tufts(0, -13.5, 3.8, 7)}"/>`,
    13,
    15,
  ],
  // a young elephant, a balloon's string round its trunk
  elephant: [
    limb('M4-31C15-28 22-32 21.5-40C21-44 23-46 26-45', 5) +
      '<path d="M-17 2C-19-12-15-21-8-23.5H8C15-21 19-12 17 2Z"/><path d="M-8-36C-14-43-25-41-26.5-32C-27.5-24-21-17-13-20C-9-22-7-26-7-29ZM8-36C14-43 25-41 26.5-32C27.5-24 21-17 13-20C9-22 7-26 7-29Z"/><path d="M-9.5-30C-9.5-38-5-42 0-42S9.5-38 9.5-30C9.5-24 6-20.5 0-20.5S-9.5-24-9.5-30Z"/>' +
      markings('M0-20.5V-11M0-11L-1.6-7.5M0-11L1.6-7.5') +
      '<path d="M25-45.5Q28-50 25.5-55" style="fill:none;stroke:#8f88cc;stroke-width:.7"/><path d="M25.5-54.5C18.5-57.5 16.5-64 19.5-69C21.5-74 30.5-73 32.5-67C34.5-61 30.5-55.5 25.5-54.5Z" style="fill:#e0445c;stroke:none"/><path d="M21.5-66Q22.5-70 26-70.5" style="fill:none;stroke:#ffc2cb;stroke-width:1.2;stroke-linecap:round"/>',
    25,
    26,
    1,
  ],
  // a squirrel
  squirrel: [
    '<path d="M1 2C-2-6 2-13 6-18C10-24 6-32 10-40C14-48 26-49 30-41C33-34 28-28 22.5-31C27-26 29-15 25-7C22 0 14 3 1 2Z"/>' +
      markings('M12-5C20-9 19-18 16.5-26C15-32 17.5-38 22-38') +
      '<path d="M-14 2C-16-9-13-16-7.5-18.5C-10.5-21-11.5-24.5-10.5-28C-12-31-12.3-34-11-36.5C-8.5-36-7-34.5-6-32Q-3-33 0-32C1-34.5 2.5-36 5-36.5C6.3-34 6-31 4.5-28C5.5-24.5 4.5-21 1.5-18.5C7-16 9-9 7 2Z"/>',
    14,
    27,
    1,
  ],
  // a lion
  lion: [
    limb('M12-6C24-4 30-14 25.5-24C24-28 25-31 27-33', 3) +
      '<path d="M27-31C22.5-34 23-40 27.5-43.5C31.5-41 33.5-35 30.5-31.5Z"/><path d="M-18 2C-19-14-15-24-7-27H7C15-24 19-14 18 2ZM-12-45A4.5 4.5 0 1 1-5-52ZM12-45A4.5 4.5 0 1 0 5-52Z"/>' +
      `<path d="${tufts(0, -37, 14, 12)}"/>` +
      markings('M-7-37Q-6-44 0-45Q6-44 7-37M-3-34Q-2.5-38 0-38.5Q2.5-38 3-34'),
    18,
    27,
  ],
  // a penguin, pointing up
  penguin: [
    limb('M8-22L21.5-37.5', 4.8) +
      '<path d="M-10-24C-17-20-22-12-21.5-5C-16-6-11-11-10-17Z"/><path d="M-13 2C-17.5-11-15.5-22-9.5-27.5C-11.5-33-10.5-41-4-44.5C1-47 6.5-45.5 9-42L18-47.5C17-43 13.5-39 9.8-37.5C10-33.5 9.6-30 8.7-27.5C14.5-22 16.5-11 13 2Z"/>' +
      markings('M-9.5-27.5Q-6-25.5-3-27.5M9.7-34Q6-33 5.5-29'),
    19,
    19,
    1,
  ],
  // a deer
  deer: [
    limb(
      'M-4-42C-7-48-13-50-13.5-60M-9.5-50C-9-54-7.5-56-7.5-59.5M-12.5-54.5C-15.5-55-18-57-18.5-61M4-42C7-48 13-50 13.5-60M9.5-50C9-54 7.5-56 7.5-59.5M12.5-54.5C15.5-55 18-57 18.5-61',
      1.6
    ) +
      '<path d="M-14 2C-16-13-12-21-5.5-24V-27C-8-30-8.5-34-7.5-38C-12-36.5-17.5-38-19.5-42C-16-45.5-10-45-6-41.5Q0-45.5 6-41.5C10-45 16-45.5 19.5-42C17.5-38 12-36.5 7.5-38C8.5-34 8-30 5.5-27V-24C12-21 16-13 14 2Z"/><path d="M0-7C-4-10-3.5-15 0-17.5C3.5-15 4-10 0-7Z"/>',
    17,
    17,
  ],
  // a raccoon
  raccoon: [
    '<path d="M-8 2C-20 3-28-5-27-17C-26.5-25-23-31-18-33C-13-31-13.5-23-14-17C-14-10-10-7-6-7Z"/>' +
      markings('M-26.5-20Q-20-17.5-14-20M-24.5-26.5Q-19-24.5-13.8-26.5M-26-12.5Q-19-10.5-13.3-13') +
      '<path d="M-13 2C-15-11-11-19-5-21.5C-9-23-12-25-13-27C-11.5-29-11-31-10.5-33C-13-38-11.5-41-9-41.5C-6-41.5-4-40-3-38Q0-38.7 3-38C4-40 6-41.5 9-41.5C11.5-41 13-38 10.5-33C11-31 11.5-29 13-27C12-25 9-23 5-21.5C11-19 15-11 13 2Z"/>',
    26,
    13,
    2,
  ],
};

/** The animals along the near bank, w px of them, standing on `base` and `s` times as big as they're drawn. */
function watchers(r, w, base, s) {
  const everyone = Object.values(WATCHERS);
  const row = [];
  const rows = ['', '', '']; // (from the back to the front)
  for (let x = -s * between(r, 0, 8); x < w + s * 4;) {
    // one of each, and then anybody who isn't close by already
    const one =
      everyone[row.length] ??
      pick(
        r,
        everyone.filter((other) => !row.slice(-7).includes(other))
      );
    row.push(one);
    const [drawing, left, right, near = 0] = one;
    const flip = r() < 0.5 && near !== 1;
    x += s * (flip ? right : left);
    rows[near] += put(
      drawing,
      x,
      base + s * (near === 2 ? between(r, -5, -2) : between(r, 0, 6)),
      flip ? -s : s,
      s
    );
    x += s * ((flip ? left : right) - (near === 1 ? 0 : between(r, 2, 9)));
  }
  return `<g style="${INKED}">${rows.join('')}</g>`;
}

/**
 * A rocket going up and its shell bursting at (x, y), R its reach: the trail
 * from `from` (where it's fired, down the picture), a flash of its colour, and
 * the burst. vars: how often, and when ('--d', '--delay'). rests: is it one that
 * stays lit where less motion is asked for?
 */
function shellLaunch(r, x, y, R, from, M, kind, name, vars, rests = false) {
  const { heart, rgb } = SHELLS[name];
  return (
    el('fireworks-trail', {
      left: `${fx(x - M * 0.003)}px`,
      top: `${fx(from)}px`,
      width: `${fx(Math.max(2, M * 0.006))}px`,
      height: `${fx(M * 0.09)}px`,
      background: `linear-gradient(${heart}, rgba(${rgb}, .5) 30%, transparent)`,
      '--rise': `${fx(y - from)}px`,
      ...vars,
    }) +
    el('fireworks-flash', {
      left: `${fx(x - R * 1.15)}px`,
      top: `${fx(y - R * 1.15)}px`,
      width: `${fx(R * 2.3)}px`,
      height: `${fx(R * 2.3)}px`,
      background: `radial-gradient(closest-side, rgba(${rgb}, .5), rgba(${rgb}, .13) 52%, transparent)`,
      ...vars,
    }) +
    sprite(
      `fireworks-burst${rests ? ' fireworks-rest' : ''}`,
      x - R,
      y - R,
      R * 2,
      R * 2,
      '-100 -100 200 200',
      burst(r, kind, name),
      { '--sag': `${fx(R * 0.16)}px`, ...vars }
    )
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
 * A <div> of a scene, as HTML (fireworks.css places it absolutely). `cls`: its classes;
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
const screen = (inner, cls = 'fireworks-full') =>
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
    `fireworks-cluster ${cls}`,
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
/** An SVG in the scene's own pixels, but only its part from `top` down to `bottom`: the phone needn't keep a picture of the rest. */
const strip = (W, H, inner, top, bottom = H) => {
  const y = Math.max(0, Math.floor(top));
  const h = Math.ceil(bottom) - y;
  return `<svg style="position:absolute;left:0;top:${y}px;width:100%;height:${h}px" viewBox="0 ${y} ${fx(W)} ${h}" preserveAspectRatio="none">${inner}</svg>`;
};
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

/** A night sky that lights up in one colour after another, in a box of `w` x `h` px. */
function litSky(w, h) {
  const m = Math.min(w, h);
  let glow = '';
  for (const [colour, x, delay] of [
    ['rose', 0.25, 0],
    ['gold', 0.72, -1.6],
    ['ice', 0.48, -3.2],
  ])
    glow += el('fireworks-skylight', {
      left: `${fx(w * x - m * 0.7)}px`,
      top: `${fx(-m * 0.35)}px`,
      width: `${fx(m * 1.4)}px`,
      height: `${fx(m * 1.4)}px`,
      background: `radial-gradient(closest-side, rgba(${SHELLS[colour].rgb}, .55), rgba(${SHELLS[colour].rgb}, .16) 55%, transparent)`,
      '--delay': `${delay}s`,
    });
  return el('fireworks-full', { background: 'linear-gradient(#0b0920, #1d1744)' }) + glow;
}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="fireworks ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- extras ----------------
// (These aren't in the scene, and nothing above needs them. To do without them, delete this part, the
// one at the end of fireworks.css, and their lines in the list of items below.)

/** The people who watched before the animals came, filling a box of `w` x `h` px. */
export const crowd = (w, h, seed = 4) =>
  box(
    w,
    h,
    litSky(w, h) + screen(onlookers(seeded(seed), w, h * 1.01, Math.min(w, h) * 0.0072)),
    'fireworks-cut'
  );

// How they're drawn.

// The people watching, seen from behind, each standing on y = 0 (their feet out
// of sight): [their shape, what shines on them (a phone, a balloon...)].
const PEOPLE = [
  // a man, a hand in his hair
  ['M-17 2C-18-17-14-26-5-28V-31A8 8.500 0 1 1 5-31V-28C14-26 18-17 17 2Z'],
  // a woman, her hair up
  [
    'M-13 2C-14-15-11-23-4-25V-28A7 7.500 0 1 1 4-28V-25C11-23 14-15 13 2ZM-4-41A4.200 4.200 0 1 1 4-41A4.200 4.200 0 1 1-4-41',
  ],
  // a child on somebody's shoulders, arms in the air
  [
    'M-18 2C-19-17-15-27-6-29V-32A8 8.500 0 1 1 6-32V-29C15-27 19-17 18 2ZM-8-34C-9-46-7-53-3-54V-56A5.500 6 0 1 1 3-56V-54C7-53 9-46 8-34ZM-6-50L-16-66L-13-68L-2-52ZM6-50L15-67L12-69L2-52Z',
  ],
  // someone filming it on a phone
  [
    'M-15 2C-16-16-13-25-5-27V-30A7.500 8 0 1 1 5-30V-27C13-25 17-16 16 2ZM10-22L19-39L16-41L6-26ZM13-49H23V-37H13Z',
    '<path d="M14.500-47.500H21.500V-39H14.500Z" style="fill:#8fdcff"/>',
  ],
  // a couple, their heads together
  ['M-25 2C-26-15-22-24-13-26L-12-29A7.500 8 0 1 1-2-33L-1-27A7 7.500 0 1 1 11-29L11-26C20-24 24-15 23 2Z'],
  // long hair
  ['M-13 2C-14-14-12-21-8-23C-11-30-9-42 0-42C9-42 11-30 8-23C12-21 14-14 13 2Z'],
  // a child with a balloon
  [
    'M-9 2C-10-10-8-16-3-17.500V-19A5.500 6 0 1 1 3-19V-17.500C8-16 10-10 9 2ZM7-10L14-24L16-23L9-7Z',
    '<path d="M15-23.500Q18-38 14-50" style="fill:none;stroke:#8f88cc;stroke-width:.6"/><path d="M14-50C7-53 5-60 8-65C11-70 19-69 21-63C23-57 19-51 14-50Z" style="fill:#e0445c"/><path d="M10-62Q11-66 14.500-66.500" style="fill:none;stroke:#ffc2cb;stroke-width:1.200;stroke-linecap:round"/>',
  ],
  // a man in a cap, pointing up
  [
    'M-17 2C-18-17-14-26-5-28V-31C-9-34-9-42-2-44H12L6-40C9-36 8-33 5-31V-28C14-26 18-17 17 2ZM11-21L24-46L27-45L17-16Z',
  ],
  // and a dog, sitting
  ['M-8 2C-10-8-7-15-2-17C-4-21-3-26 1-27L1-31L5-28C10-27 12-23 11-19C14-13 13-5 12 2Z'],
];

/** The people along the near bank, w px of them, standing on `base` and `s` times as big as they're drawn. */
function onlookers(r, w, base, s) {
  let shapes = '';
  let last = -1;
  for (let x = s * between(r, 4, 20); x < w + s * 10;) {
    let which = Math.floor(r() * PEOPLE.length);
    if (which === last) which = (which + 1) % PEOPLE.length;
    last = which;
    const [d, shine = ''] = PEOPLE[which];
    shapes += put(
      `<path d="${d}"/>${shine}`,
      x,
      base + s * between(r, 0, 7),
      r() < 0.5 && !shine ? -s : s,
      s
    );
    x += s * between(r, 27, 46);
  }
  return `<g style="fill:#07060f;stroke:#4a4486;stroke-opacity:.75;stroke-width:.9">${shapes}</g>`;
}

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'radial-gradient(circle, #241d4e, #0b0919)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'heart', name: { en: 'Heart', es: 'Corazón' }, draw: (s) => firework(s, 'heart', 'rose') },
  {
    id: 'city',
    name: { en: 'River city', es: 'Ciudad junto al río' },
    fills: true,
    wide: true,
    draw: (w, h) => riverCity(w, h),
  },
  { id: 'willow', name: { en: 'Willow', es: 'Sauce' }, draw: (s) => firework(s, 'willow', 'gold') },
  { id: 'wheel', name: { en: 'Big wheel', es: 'Noria' }, draw: (s) => bigWheel(s) },
  { id: 'palm', name: { en: 'Palm', es: 'Palmera' }, draw: (s) => firework(s, 'palm', 'ice') },
  { id: 'sparkler', name: { en: 'Sparkler', es: 'Bengala' }, draw: (s) => sparkler(s) },
  {
    id: 'ringed',
    name: { en: 'Ringed ball', es: 'Bola con anillo' },
    draw: (s) => firework(s, 'ringed', 'violet'),
  },
  { id: 'aster', name: { en: 'Aster', es: 'Áster' }, draw: (s) => firework(s, 'aster', 'amber') },
  {
    id: 'animals',
    name: { en: 'Animals watching', es: 'Animales mirando' },
    fills: true,
    wide: true,
    draw: (w, h) => animals(w, h),
  },
  { id: 'crackle', name: { en: 'Crackle', es: 'Chisporroteo' }, draw: (s) => firework(s, 'crackle', 'mint') },
  { id: 'bears', name: { en: 'Bear and cub', es: 'Oso y osezno' }, draw: (s) => watcher(s, 'bears') },
  { id: 'boat', name: { en: 'River boat', es: 'Barco de río' }, draw: (s) => riverBoat(s) },
  {
    id: 'ball',
    name: { en: 'Ball of stars', es: 'Bola de estrellas' },
    draw: (s) => firework(s, 'ball', 'rose', 5),
  },
  { id: 'elephant', name: { en: 'Little elephant', es: 'Elefantito' }, draw: (s) => watcher(s, 'elephant') },
  { id: 'daisy', name: { en: 'Daisy', es: 'Margarita' }, draw: (s) => firework(s, 'daisy', 'gold') },
  { id: 'cats', name: { en: 'Two cats', es: 'Dos gatos' }, draw: (s) => watcher(s, 'cats') },
  {
    id: 'crowd',
    name: { en: 'The crowd', es: 'El público' },
    fills: true,
    wide: true,
    draw: (w, h) => crowd(w, h),
  },
];
