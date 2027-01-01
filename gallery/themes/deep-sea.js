/*! Deep Sea, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// Far below the light, where the animals make their own: jellyfish rise through
// the dark, an anglerfish waits with its lure lit, smoke climbs from vents
// among tube worms, a cat in a small submarine searches with its lamp, a wreck
// lies on a ridge, and a whale goes by far off. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and deep-sea.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="deep-sea.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, jellyfish } from './deep-sea.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = jellyfish(180, 'pink'); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, jellyfish, anglerfish, submarine, litWhale,
// wormClump, vent, lanternfishes, shipwreck, seaPens, octopus.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(34), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="deep-sea deep-sea-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px">${drawing}</div>`,
    n
  );
}

/**
 * Deep Sea: far below the light, where the animals make their own. Jellyfish
 * rise through the dark, an anglerfish waits over the sea bed with its lure
 * lit, smoke climbs from vents among tube worms, a cat in a small submarine
 * searches with its lamp, a wreck lies on a ridge, and a whale goes by far off.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  let h = el('deep-sea-glow', {
    background:
      'radial-gradient(ellipse 80% 34% at 50% 0%, rgba(74, 190, 205, 0.34), transparent), linear-gradient(#0a3547, #06212f 34%, #04141f 66%, #020b12)',
  });
  // the last of the daylight, from far above
  for (let i = 0; i < 3; i++)
    h += el('deep-sea-shaft', {
      left: `${fx(12 + i * 28 + between(r, -6, 6))}%`,
      width: `${fx(M * between(r, 0.14, 0.24))}px`,
      '--turn': deg(between(r, 5, 9)),
      '--d': `${fx(between(r, 11, 16))}s`,
      '--delay': `${fx(-r() * 16)}s`,
    });
  // far off, a whale
  const L = M * (wide ? 0.62 : 0.78);
  h += sprite('deep-sea-swim', 0, H * (wide ? 0.13 : 0.25), L, L * 0.42, '-64 -20 118 52', whale('#0d3a4c'), {
    '--from': `${fx(-L * 1.1)}px`,
    '--to': `${fx(W + L * 0.1)}px`,
    '--d': '85s',
    '--delay': '-41s',
    '--rs': 0.45,
  });

  // ---- the sea bed: far ridge, near ridge with vents and worms, rocks at the front
  /**
   * The points along a ridge: about `y` of the way down the screen, each up to
   * `wob` (of M) higher or lower, and `step` (of M) apart.
   */
  const ridge = (y, wob, step) => {
    const pts = [];
    const n = Math.max(6, Math.round(W / (M * step)));
    for (let i = 0; i <= n; i++) {
      const u = (i / n) * 2 - 1;
      // (higher at the sides, so the middle opens like a valley)
      pts.push([(W * i) / n, H * y - M * 0.1 * u * u + M * between(r, -wob, wob)]);
    }
    return pts;
  };
  /** The height of a ridge (its points) at x. */
  const heightAt = (pts, x) => {
    const f = Math.min(0.9999, Math.max(0, x / W)) * (pts.length - 1);
    const i = Math.floor(f);
    return pts[i][1] + (pts[i + 1][1] - pts[i][1]) * (f - i);
  };
  const far = ridge(wide ? 0.74 : 0.75, 0.035, 0.2);
  const near = ridge(wide ? 0.87 : 0.855, 0.025, 0.24);
  // the vents: chimneys of rock on the near ridge, [x, height, lean]
  const vents = (
    wide
      ? [
          [0.09, 0.24, 3],
          [0.14, 0.16, -4],
          [0.9, 0.2, -3],
        ]
      : [
          [0.1, 0.25, 4],
          [0.2, 0.15, -3],
          [0.91, 0.19, -4],
        ]
  ).map(([x, s, lean]) => ({ x: W * x, y: heightAt(near, W * x) + M * 0.03, s: M * s, lean }));
  let bed = land(far, W, H, '#082735');
  // specks of light on the far ridge
  for (let i = 0; i < 18; i++) {
    const x = r() * W;
    const s = M * between(r, 0.007, 0.015);
    bed += `<circle cx="${fx(x)}" cy="${fx(heightAt(far, x) + M * between(r, 0.015, 0.14))}" r="${fx(s)}" style="fill:url(#deep-sea-g-${pick(r, Object.keys(GLOW))});fill-opacity:.8"/>`;
  }
  // the wreck, lying on the far ridge, a glimmer in two of its ports
  const [shipX, shipW] = wide ? [W * 0.6, M * 0.4] : [W * 0.53, M * 0.46];
  const shipY = heightAt(far, shipX);
  bed = `<g transform="translate(${fx(shipX)} ${fx(shipY - shipW * 0.03)}) rotate(-7) scale(${fx(shipW / 150)})">${WRECK}<circle cx="-22" cy="5.5" r="7" style="fill:url(#deep-sea-g-teal);fill-opacity:.8"/><circle cx="14" cy="6" r="6" style="fill:url(#deep-sea-g-teal);fill-opacity:.6"/></g>${bed}`;
  /** Stones along a ridge: n of them, up to s across, the light on their tops. */
  const stones = (pts, n, s, dark, light) => {
    let d = '';
    for (let i = 0; i < n; i++) {
      const x = W * ((i + r()) / n);
      const w = M * s * between(r, 0.35, 1);
      const y = heightAt(pts, x) + M * 0.012;
      const top = `M${fx(x - w)} ${fx(y)}Q${fx(x - w * 0.9)} ${fx(y - w * 0.85)} ${fx(x - w * 0.1)} ${fx(y - w * 0.8)}T${fx(x + w)} ${fx(y)}`;
      d += `<path d="${top}Z" style="fill:${dark}"/><path d="M${fx(x - w * 0.8)} ${fx(y - w * 0.42)}Q${fx(x - w * 0.5)} ${fx(y - w * 0.74)} ${fx(x)} ${fx(y - w * 0.76)}" style="fill:none;stroke:${light};stroke-width:${fx(M * 0.004)};stroke-linecap:round"/>`;
    }
    return d;
  };
  bed += stones(far, Math.round((W / M) * 5), 0.034, '#0f3b4d', '#22607a');
  let chimneys = '';
  for (const v of vents)
    chimneys += `<g transform="translate(${fx(v.x)} ${fx(v.y)}) rotate(${v.lean})">${chimney(r, v.s)}</g>`;
  const bedTop = Math.min(
    ...far.map((p) => p[1]),
    shipY - shipW * 0.52,
    ...vents.map((v) => v.y - v.s * 1.5)
  );
  h += strip(
    W,
    H,
    `<defs>${GLOW_FILLS}<radialGradient id="deep-sea-vent"><stop offset="0" stop-color="#ff9a64" stop-opacity=".5"/><stop offset="1" stop-color="#ff8a5c" stop-opacity="0"/></radialGradient></defs>${bed}${chimneys}`,
    bedTop
  );
  // smoke climbing from each vent: soft puffs, three to a vent
  for (const v of vents)
    for (let i = 0; i < 3; i++) {
      const s = v.s * 0.62;
      const top = [v.x + Math.sin((v.lean * Math.PI) / 180) * v.s, v.y - v.s];
      h += el('deep-sea-smoke', {
        left: `${fx(top[0] - s / 2)}px`,
        top: `${fx(top[1] - s * 0.7)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        '--dx': `${fx(M * between(r, 0.02, 0.07))}px`,
        '--up': `${fx(-v.s * 1.5)}px`,
        '--d': '7.5s',
        '--delay': `${fx(-2.5 * i - r())}s`,
        '--rs': fx(0.15 + i * 0.3),
      });
    }

  // ---- the submarine, sinking and rising a little, its beam feeling about
  const sub = M * (wide ? 0.25 : 0.28);
  const k = sub / 40;
  const [sx, sy] = wide ? [W * 0.86, H * 0.2] : [W * 0.83, H * 0.165];
  const reach = M * 0.75;
  h += el(
    'deep-sea-dive',
    {
      left: `${fx(sx - sub / 2)}px`,
      top: `${fx(sy - sub * 0.4)}px`,
      width: `${fx(sub)}px`,
      height: `${fx(sub * 0.78)}px`,
      '--dx': `${fx(-W * 0.05)}px`,
      '--dy': `${fx(H * (wide ? 0.24 : 0.37))}px`,
    },
    // (its lamp is at (-14, 9.4) in the drawing: the beam turns about it)
    sprite(
      'deep-sea-beam',
      sub / 2 - 14 * k - reach,
      sub * 0.4 + 9.4 * k - reach * 0.35,
      reach,
      reach * 0.7,
      '-100 -35 100 70',
      `<defs><linearGradient id="deep-sea-lamp" x1="1" x2="0"><stop offset="0" stop-color="#fff6c8" stop-opacity=".62"/><stop offset=".35" stop-color="#ffeeb0" stop-opacity=".2"/><stop offset="1" stop-color="#ffeeb0" stop-opacity="0"/></linearGradient></defs><path d="M0-1.5L-100-25V25L0 1.5Z" style="fill:url(#deep-sea-lamp)"/><path d="M0-1L-100-13V13L0 1Z" style="fill:url(#deep-sea-lamp);fill-opacity:.6"/>`
    ) +
      `<svg viewBox="-20 -16 40 31.2" style="position:absolute;inset:0;width:100%;height:100%">${SUBMARINE}</svg>` +
      sprite(
        'deep-sea-blink',
        sub / 2 + 3.5 * k - 4 * k,
        sub * 0.4 - 15.6 * k - 4 * k,
        8 * k,
        8 * k,
        '-4 -4 8 8',
        '<circle r="4" style="fill:#ff5f6d;fill-opacity:.3"/><circle r="1.3" style="fill:#ffb3b8"/>'
      )
  );

  // ---- jellyfish, rising: [x %, size (vmin), colour, how far up it is now (0 at the bottom to 1)]
  const kinds = Object.values(GLOW);
  [
    [8, 25, 1, 0.62],
    [wide ? 30 : 62, 17, 0, 0.78],
    [wide ? 72 : 80, 13, 2, 0.4],
    [wide ? 52 : 34, 11, 3, 0.3],
    [wide ? 88 : 2, 14, 0, 0.16],
    [wide ? 14 : 48, 9, 1, 0.93],
  ].forEach(([x, size, c, up], i) => {
    const secs = 70 + size;
    h += el(
      'deep-sea-fall deep-sea-sway',
      {
        left: `${x}%`,
        width: `${size}cqmin`,
        height: `${fx(size * 1.64)}cqmin`,
        '--y0': '105cqh',
        '--y1': '-45cqh',
        '--d': `${secs}s`,
        '--delay': `${fx(-secs * up)}s`,
        '--rs': up,
        '--sx': `${fx(between(r, 1.5, 4))}cqmin`,
        '--r0': deg(-6),
        '--r1': deg(6),
        '--sd': `${fx(between(r, 7, 11))}s`,
        '--sdelay': `${fx(-r() * 10)}s`,
      },
      el(
        'deep-sea-pulse',
        { '--d': `${fx(2.4 + size * 0.06)}s`, '--delay': `${fx(-r() * 3)}s` },
        `<svg viewBox="-22 -20 44 72">${jelly(r, kinds[c], `deep-sea-j${i}`)}</svg>`
      )
    );
  });

  // ---- a small school of lanternfish, keeping together
  let school = '';
  for (let i = 0; i < 9; i++)
    school += lanternfish(
      -44 + (i % 5) * 20 + between(r, -5, 5),
      -14 + Math.floor(i / 2) * 7 + between(r, -3, 3),
      between(r, 0.55, 0.85),
      GLOW.teal[0]
    );
  h += sprite('deep-sea-swim', 0, H * (wide ? 0.55 : 0.66), M * 0.36, M * 0.17, '-56 -26 112 52', school, {
    '--from': `${fx(-M * 0.4)}px`,
    '--to': `${fx(W + M * 0.05)}px`,
    '--d': '44s',
    '--delay': '-19s',
    '--rs': 0.5,
  });

  // ---- the near ridge, rocks at the very front, with a few glowing things growing on them
  const front = ridge(wide ? 1.0 : 0.985, 0.02, 0.2);
  let rocks =
    stones(near, Math.round((W / M) * 4), 0.055, '#0e3444', '#235a6d') +
    land(near, W, H, '#051a26') +
    stones(front, Math.round((W / M) * 4), 0.06, '#0a2734', '#184556') +
    land(front, W, H, '#020c13');
  for (let i = 0; i < 9; i++) {
    const x = W * ((i + between(r, 0.2, 0.8)) / 9);
    const y = heightAt(front, x) + M * 0.006;
    const s = M * between(r, 0.035, 0.06);
    const [, full] = pick(r, kinds);
    rocks += `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(between(r, -14, 14))})">${seaPen(s, full)}</g>`;
  }
  h += strip(W, H, rocks, Math.min(...near.map((p) => p[1])) - M * 0.05);
  // tube worms on the ridge
  /** The heap of rock that a clump s tall grows out of, about (x, y). It's in front of them, and doesn't sway. */
  const heap = (x, y, s) => {
    /** A place in it, in parts of their height. */
    const at = (a, b) => `${fx(x + s * a)} ${fx(y + s * b)}`;
    return (
      `<path d="M${at(-0.36, 0.1)}C${at(-0.33, -0.02)} ${at(-0.2, -0.03)} ${at(-0.15, -0.1)}C${at(-0.07, -0.18)} ${at(0.05, -0.17)} ${at(0.11, -0.11)}C${at(0.17, -0.05)} ${at(0.31, -0.03)} ${at(0.36, 0.1)}Z" style="fill:#0c2f3e"/>` +
      `<path d="M${at(-0.29, 0.005)}C${at(-0.22, -0.03)} ${at(-0.19, -0.06)} ${at(-0.15, -0.1)}C${at(-0.07, -0.18)} ${at(0.05, -0.17)} ${at(0.11, -0.11)}" style="fill:none;stroke:#1d5566;stroke-width:${fx(s * 0.025)};stroke-linecap:round"/>` +
      `<path d="M${at(-0.05, -0.02)}Q${at(0.01, -0.07)} ${at(0.08, -0.03)}M${at(0.15, 0.03)}Q${at(0.2, 0)} ${at(0.25, 0.03)}" style="fill:none;stroke:#174656;stroke-width:${fx(s * 0.02)};stroke-linecap:round"/>`
    );
  };
  let heaps = '';
  /** A clump of them at x. */
  const worms = (x, n, s) => {
    const y = heightAt(near, x) + M * 0.02;
    heaps += heap(x, y, s);
    return rocker(x, y, [s * 0.75, s * 1.4, s * 0.75, s * 0.1], tubeWorms(r, n, s), {
      turn: 2.5,
      secs: between(r, 4, 6),
      delay: r() * 5,
    });
  };
  for (const [x, n, s] of wide
    ? [
        [0.2, 9, 0.13],
        [0.05, 7, 0.1],
        [0.83, 9, 0.12],
        [0.96, 7, 0.1],
      ]
    : [
        [0.3, 7, 0.1],
        [0.05, 7, 0.1],
        [0.8, 9, 0.13],
      ])
    h += worms(W * x, n, M * s);
  h += strip(W, H, heaps, Math.min(...near.map((p) => p[1])) - M * 0.02);

  // ---- the anglerfish, over the rocks at the bottom
  const A = M * (wide ? 0.24 : 0.3);
  const [ax, ay] = wide ? [W * 0.46, H * 0.86] : [W * 0.46, H * 0.905];
  const u = A / 52;
  h += el(
    'deep-sea-hover',
    {
      left: `${fx(ax - A / 2)}px`,
      top: `${fx(ay - A * 0.5)}px`,
      width: `${fx(A)}px`,
      height: `${fx(A * 0.8)}px`,
      '--dx': `${fx(M * 0.05)}px`,
      '--dy': `${fx(-M * 0.018)}px`,
    },
    `<svg viewBox="-26 -26 52 41.6" style="width:100%;height:100%">${ANGLER}</svg>` +
      sprite(
        'deep-sea-lure',
        (21 + 26 - 15) * u,
        (-13.4 + 26 - 15) * u,
        30 * u,
        30 * u,
        '-15 -15 30 30',
        `<defs><radialGradient id="deep-sea-lure"><stop offset="0" stop-color="#f2fffb"/><stop offset=".13" stop-color="#9dfff0"/><stop offset=".22" stop-color="#1fd1c1" stop-opacity=".55"/><stop offset=".6" stop-color="#1fd1c1" stop-opacity=".14"/><stop offset="1" stop-color="#1fd1c1" stop-opacity="0"/></radialGradient></defs><circle r="15" style="fill:url(#deep-sea-lure)"/>`
      )
  );

  // ---- specks drifting down (one moving layer), and living sparks that come and go
  let specks = '';
  for (let i = 0; i < 16; i++) {
    const x = fx(between(r, 0, 240));
    const y = between(r, 0, 300);
    const c = `r="${fx(between(r, 0.7, 1.7))}" style="fill:#e0f5fa;fill-opacity:${fx(between(r, 0.15, 0.5))}"`;
    specks += `<circle cx="${x}" cy="${fx(y)}" ${c}/><circle cx="${x}" cy="${fx(y - 300)}" ${c}/>`;
  }
  h += el(
    'deep-sea-pan',
    { '--px': '-240px', '--py': '300px', '--d': '80s' },
    `<svg style="top:-300px;left:0;width:calc(100% + 240px);height:calc(100% + 300px)"><defs><pattern id="deep-sea-snow" width="240" height="300" patternUnits="userSpaceOnUse">${specks}</pattern></defs><rect width="100%" height="100%" fill="url(#deep-sea-snow)"/></svg>`
  );
  for (let g = 0; g < 2; g++) {
    // (each a scatter of sparks, painted as one piece)
    let sparks = '';
    for (let i = 0; i < 9; i++)
      sparks += `<circle cx="${fx(r() * W)}" cy="${fx(H * between(r, 0.05, 0.85))}" r="${fx(M * between(r, 0.009, 0.02))}" style="fill:url(#deep-sea-g-${pick(r, Object.keys(GLOW))})"/>`;
    h += el(
      'deep-sea-breathe',
      { inset: '0', '--d': `${3.4 + g * 1.1}s`, '--delay': `${-g * 2}s` },
      screen(sparks)
    );
  }
  layout.deep = { vents };
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. A great whale
 * swims across, lit along its side, and the water lights up behind it, with a
 * school of lanternfish in its wake.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.deep-sea-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 3);
  const layer = document.createElement('div');
  layer.className = 'deep-sea-win';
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
 * Win: a great whale swims across, lit along its side, and the water lights up
 * behind it, with a school of lanternfish in its wake.
 */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  const L = M * 1.35;
  const y = H * 0.4;
  let h = el('deep-sea-deepglow', {});
  // sparks of living light, set off as the whale goes by
  const cols = Math.max(5, Math.round(W / (M * 0.2)));
  for (let i = 0; i < cols; i++)
    for (const row of [0, 1]) {
      const bits = [];
      for (let j = 0; j < 13; j++) {
        const a = r() * Math.PI * 2;
        const d = M * between(r, 0.03, 0.19);
        const [light, full] = pick(r, [GLOW.teal, GLOW.teal, GLOW.blue, GLOW.pink, GLOW.violet]);
        bits.push([
          Math.cos(a) * d,
          Math.sin(a) * d * 1.25,
          M * between(r, 0.012, 0.034),
          dot(light, rgb(full), 0.55),
        ]);
      }
      const x = (W * (i + between(r, 0.2, 0.8))) / cols;
      h += cluster(
        'deep-sea-puff',
        x,
        y + M * (row ? 1 : -1) * between(r, 0.14, 0.44) + (row ? H * 0.06 : 0),
        bits,
        {
          '--turn': deg(between(r, -30, 30)),
          '--d': '1.7s',
          '--t': `${fx(0.55 + (x / W) * 1.45)}s`,
        }
      );
    }
  // the whale, its tail beating as a gentle rock of the whole body
  h += el(
    'deep-sea-pass',
    {
      top: `${fx(y - L * 0.22)}px`,
      width: `${fx(L)}px`,
      height: `${fx(L * 0.44)}px`,
      '--from': `${fx(-L * 1.05)}px`,
      '--to': `${fx(W + L * 0.05)}px`,
    },
    el(
      'deep-sea-swell',
      {},
      `<svg viewBox="-64 -20 118 52" style="width:100%;height:100%">${whale('#13404f', ['teal', 'pink', 'blue'])}</svg>`
    )
  );
  // lanternfish in its wake: two groups
  for (let g = 0; g < 2; g++) {
    let school = '';
    for (let i = 0; i < 14; i++)
      school += lanternfish(
        -60 + (i % 7) * 20 + between(r, -7, 7),
        -24 + Math.floor(i / 7) * 26 + between(r, -10, 10),
        between(r, 0.8, 1.3),
        g ? GLOW.pink[0] : GLOW.teal[0]
      );
    const w = M * 0.62;
    h += sprite('deep-sea-dash', 0, H * (g ? 0.62 : 0.2), w, w * 0.5, '-80 -40 160 80', school, {
      '--from': `${fx(-w * 1.05)}px`,
      '--to': `${fx(W + w * 0.05)}px`,
      '--d': '2.1s',
      '--t': `${1.2 + g * 0.35}s`,
    });
  }
  return h;
}

// ---------------- one thing at a time ----------------

/** A jellyfish, `size` px tall, its bell closing and opening. colour: 'teal', 'pink', 'violet' or 'blue'. */
export const jellyfish = (size, colour = 'pink') =>
  box(
    size,
    size,
    el(
      'deep-sea-jelly',
      { left: `${fx(size * 0.2)}px`, top: '0', width: `${fx(size * 0.611)}px`, height: `${size}px` },
      `<div class="deep-sea-pulse" style="--d:3s"><svg viewBox="-22 -20 44 72">${jelly(seeded(5), GLOW[colour], `deep-sea-jelly-${colour}`)}</svg></div>`
    )
  );

/** An anglerfish, `size` px across, its lure brightening and dimming. */
export function anglerfish(size) {
  const w = size * 0.86;
  const u = w / 52;
  return box(
    size,
    size,
    el(
      'deep-sea-hover',
      {
        left: `${fx(size * 0.03)}px`,
        top: `${fx(size * 0.17)}px`,
        width: `${fx(w)}px`,
        height: `${fx(w * 0.8)}px`,
        '--dx': `${fx(size * 0.03)}px`,
        '--dy': `${fx(-size * 0.03)}px`,
      },
      `<svg viewBox="-26 -26 52 41.6" style="width:100%;height:100%">${ANGLER}</svg>` +
        sprite(
          'deep-sea-lure',
          (21 + 26 - 15) * u,
          (-13.4 + 26 - 15) * u,
          30 * u,
          30 * u,
          '-15 -15 30 30',
          `<defs>${rad('deep-sea-lure', [
            [0, '#f2fffb'],
            [0.13, '#9dfff0'],
            [0.22, '#1fd1c1', 0.55],
            [0.6, '#1fd1c1', 0.14],
            [1, '#1fd1c1', 0],
          ])}</defs><circle r="15" style="fill:url(#deep-sea-lure)"/>`
        )
    ),
    'deep-sea-cut'
  );
}

/** A small research submarine, a cat at the controls, its lamp feeling about, filling a box of `w` x `h` px. */
export function submarine(w, h) {
  const s = Math.min(h * 0.72, w * 0.42);
  const k = s / 40;
  const [x, y] = [w - s * 0.62, h * 0.36];
  const reach = w;
  return box(
    w,
    h,
    el(
      'deep-sea-hover',
      {
        left: `${fx(x - s / 2)}px`,
        top: `${fx(y - s * 0.4)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s * 0.78)}px`,
        '--dx': `${fx(-s * 0.08)}px`,
        '--dy': `${fx(s * 0.12)}px`,
      },
      sprite(
        'deep-sea-beam',
        s / 2 - 14 * k - reach,
        s * 0.4 + 9.4 * k - reach * 0.35,
        reach,
        reach * 0.7,
        '-100 -35 100 70',
        `<defs>${lin(
          'deep-sea-lamp',
          [
            [0, '#fff6c8', 0.62],
            [0.35, '#ffeeb0', 0.2],
            [1, '#ffeeb0', 0],
          ],
          [1, 0, 0, 0]
        )}</defs><path d="M0-1.5L-100-25V25L0 1.5Z" style="fill:url(#deep-sea-lamp)"/><path d="M0-1L-100-13V13L0 1Z" style="fill:url(#deep-sea-lamp);fill-opacity:.6"/>`
      ) +
        `<svg viewBox="-20 -16 40 31.2" style="position:absolute;inset:0;width:100%;height:100%">${SUBMARINE}</svg>`
    ),
    'deep-sea-cut'
  );
}

/** A great whale lit along its side, in a box of `w` x `h` px. */
export function litWhale(w, h) {
  const L = Math.min(w * 0.94, h * 2);
  return box(
    w,
    h,
    defs(GLOW_FILLS) +
      el(
        '',
        {
          left: `${fx((w - L) / 2)}px`,
          top: `${fx((h - L * 0.44) / 2)}px`,
          width: `${fx(L)}px`,
          height: `${fx(L * 0.44)}px`,
        },
        `<div class="deep-sea-swell deep-sea-on"><svg viewBox="-64 -20 118 52" style="width:100%;height:100%">${whale('#1a5266', ['teal', 'pink', 'blue'])}</svg></div>`
      ),
    'deep-sea-cut'
  );
}

/** A clump of tube worms, `size` px across, swaying. Another `seed` grows another. */
export const wormClump = (size, seed = 3) =>
  box(
    size,
    size,
    rocker(
      size / 2,
      size * 0.97,
      [size * 0.5, size * 0.97, size * 0.5, size * 0.03],
      tubeWorms(seeded(seed), 9, size * 0.66),
      { turn: 3, secs: 3.4 }
    )
  );

/** A vent in the sea bed, smoking, `size` px across. */
export function vent(size, seed = 7) {
  const s = size * 0.46;
  const [x, y] = [size * 0.46, size * 0.97];
  let smoke = '';
  for (let i = 0; i < 4; i++) {
    const q = size * 0.36;
    smoke += el('deep-sea-smoke', {
      left: `${fx(x - q / 2)}px`,
      top: `${fx(y - s - q * 0.7)}px`,
      width: `${fx(q)}px`,
      height: `${fx(q)}px`,
      '--dx': `${fx(size * [0.1, 0.02, 0.14, 0.06][i])}px`,
      '--up': `${fx(-size * 0.42)}px`,
      '--d': '6s',
      '--delay': `${fx(-1.5 * i)}s`,
      '--rs': fx(0.12 + i * 0.24),
    });
  }
  return box(
    size,
    size,
    defs(
      rad('deep-sea-vent', [
        [0, '#ff9a64', 0.5],
        [1, '#ff8a5c', 0],
      ])
    ) +
      screen(`<g transform="translate(${fx(x)} ${fx(y)})">${chimney(seeded(seed), s)}</g>`) +
      smoke,
    'deep-sea-cut'
  );
}

/** Lanternfish going by, one school after another, filling a box of `w` x `h` px. */
export function lanternfishes(w, h, seed = 6) {
  const r = seeded(seed);
  const m = Math.min(w, h);
  let out = '';
  for (let g = 0; g < 3; g++) {
    let school = '';
    for (let i = 0; i < 9; i++)
      school += lanternfish(
        -46 + (i % 5) * 21 + between(r, -6, 6),
        -14 + Math.floor(i / 5) * 20 + between(r, -8, 8),
        between(r, 0.8, 1.25),
        GLOW[['teal', 'pink', 'blue'][g]][0]
      );
    const s = m * 0.86;
    out += sprite('deep-sea-swim', 0, h * [0.02, 0.33, 0.6][g], s, s * 0.44, '-60 -28 120 53', school, {
      '--from': `${fx(-s * 1.05)}px`,
      '--to': `${fx(w + s * 0.05)}px`,
      '--d': `${9 + g * 2}s`,
      '--delay': `${fx(-3.6 - g * 3.4)}s`,
      '--rs': 0.35 + g * 0.2,
    });
  }
  return box(w, h, out, 'deep-sea-cut');
}

/** A ship that went down long ago, in a box of `w` x `h` px. */
export function shipwreck(w, h) {
  const s = Math.min(w * 0.8, h * 1.75);
  return box(
    w,
    h,
    defs(GLOW_FILLS) +
      el('deep-sea-full', {
        background: 'radial-gradient(ellipse 70% 80% at 50% 45%, rgba(70, 175, 190, 0.5), transparent)',
      }) +
      screen(
        `<g transform="translate(${fx(w * 0.48)} ${fx(h * 0.78)}) rotate(-7) scale(${fx(s / 150)})">${WRECK}<circle cx="-22" cy="5.5" r="8" style="fill:url(#deep-sea-g-teal)"/><circle cx="14" cy="6" r="7" style="fill:url(#deep-sea-g-teal)"/></g>` +
          land(
            [
              [0, h * 0.86],
              [w * 0.3, h * 0.82],
              [w * 0.7, h * 0.86],
              [w, h * 0.8],
            ],
            w,
            h,
            '#061c28'
          )
      ),
    'deep-sea-cut'
  );
}

/** Sea pens, glowing, `size` px across. */
export const seaPens = (size) =>
  box(
    size,
    size,
    screen(
      [
        ['pink', 0.27, 0.66, -9],
        ['teal', 0.53, 0.86, 2],
        ['violet', 0.78, 0.58, 11],
      ]
        .map(
          ([c, x, s, a]) =>
            `<g transform="translate(${fx(size * x)} ${fx(size * 0.95)}) rotate(${a})">${seaPen(size * s, GLOW[c][1])}</g>`
        )
        .join('')
    )
  );

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

// What glows down there: teal, pink, violet and blue, light and full strength.
const GLOW = {
  teal: ['#a8fff4', '#1fd1c1'],
  pink: ['#ffd9ec', '#ff8fc7'],
  violet: ['#ddd4ff', '#8f7bff'],
  blue: ['#cfeaff', '#4aa8ff'],
};

/** Soft round lights in each of GLOW's colours, as gradients to fill a circle with: url(#deep-sea-g-teal) and so on. */
const GLOW_FILLS = Object.entries(GLOW)
  .map(
    ([name, [light, full]]) =>
      `<radialGradient id="deep-sea-g-${name}"><stop offset="0" stop-color="#fff"/><stop offset=".16" stop-color="${light}"/><stop offset=".34" stop-color="${full}" stop-opacity=".5"/><stop offset="1" stop-color="${full}" stop-opacity="0"/></radialGradient>`
  )
  .join('');

/** '#rrggbb' as 'r, g, b', for rgba(). */
const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)).join(', ');

/**
 * A jellyfish hanging about (0, 0), its bell 20 wide: a soft light round it, a
 * see-through bell with its insides showing, frilly arms and long trailing
 * threads. It fits a box from (-22, -20) to (22, 52).
 */
function jelly(r, [light, full], id) {
  let threads = '';
  for (let i = 0; i < 9; i++) {
    const x = -8.4 + (i * 16.8) / 8;
    const L = between(r, 20, 44);
    const w = between(r, 1.2, 2.6) * (i % 2 ? 1 : -1);
    threads += `M${fx(x)} ${fx(1.5 - Math.abs(x) * 0.06)}q${fx(w)} ${fx(L * 0.17)} 0 ${fx(L * 0.34)}t0 ${fx(L * 0.33)}t0 ${fx(L * 0.33)}`;
  }
  let arms = '';
  for (const [x, L] of [
    [-3.4, 17],
    [-0.4, 23],
    [3, 19],
  ]) {
    // a ribbon with a frilled edge down each side
    let down = '';
    let up = '';
    const n = 6;
    for (let k = 0; k < n; k++) {
      const s = 1 - k / n;
      down += `q${fx(2.3 * s)} ${fx(L / n / 2)} ${fx(-0.3 * s + (k % 2 ? 0.7 : -0.6))} ${fx(L / n)}`;
      up = `q${fx(-2.3 * s)} ${fx(-L / n / 2)} ${fx(0.3 * s - (k % 2 ? 0.7 : -0.6))} ${fx(-L / n)}${up}`;
    }
    arms += `M${fx(x)} 0${down}${up}Z`;
  }
  // the bell's edge: seven scallops
  let rim = '';
  for (let i = 0; i < 7; i++) rim += `q${fx(-10 / 7)} 1.9 ${fx(-20 / 7)} 0`;
  const bell = 'M-10 1C-11-15 11-15 10 1';
  return (
    `<defs><radialGradient id="${id}" cx=".5" cy=".3" r=".75"><stop offset="0" stop-color="${light}" stop-opacity=".85"/><stop offset=".45" stop-color="${full}" stop-opacity=".5"/><stop offset="1" stop-color="${full}" stop-opacity=".28"/></radialGradient>` +
    `<radialGradient id="${id}g"><stop offset="0" stop-color="${full}" stop-opacity=".42"/><stop offset=".5" stop-color="${full}" stop-opacity=".13"/><stop offset="1" stop-color="${full}" stop-opacity="0"/></radialGradient></defs>` +
    `<circle cy="-2" r="20" style="fill:url(#${id}g)"/>` +
    `<path d="${threads}" style="fill:none;stroke:${full};stroke-opacity:.6;stroke-width:.5;stroke-linecap:round"/>` +
    `<path d="${arms}" style="fill:${light};fill-opacity:.42"/>` +
    `<path d="${bell}${rim}Z" style="fill:url(#${id});stroke:${light};stroke-opacity:.85;stroke-width:.5;stroke-linejoin:round"/>` +
    // four rings inside, and ribs down the bell
    `<path d="M-4.6-5.4a2.1 1.5 0 1 0 4.2 0a2.1 1.5 0 1 0-4.2 0M.4-5.4a2.1 1.5 0 1 0 4.2 0a2.1 1.5 0 1 0-4.2 0M-2.1-3a2.1 1.5 0 1 0 4.2 0a2.1 1.5 0 1 0-4.2 0M-2.1-7.8a2.1 1.5 0 1 0 4.2 0a2.1 1.5 0 1 0-4.2 0" style="fill:${light};fill-opacity:.25;stroke:${light};stroke-opacity:.8;stroke-width:.45"/>` +
    `<path d="M-6.4 1.6C-7.4-4-5.4-8.6-2.6-10.4M6.4 1.6C7.4-4 5.4-8.6 2.6-10.4" style="fill:none;stroke:${light};stroke-opacity:.35;stroke-width:.4"/>` +
    `<path d="M-6.8-6.4C-5.4-9.2-2.8-10.5-.4-10.6" style="fill:none;stroke:#fff;stroke-opacity:.75;stroke-width:.8;stroke-linecap:round"/>`
  );
}

/**
 * A whale swimming to the right, about 116 long, its middle at (0, 0).
 * lights: null for one far off (hardly lighter than the water), or the names
 * (in GLOW) of the colours of the spots of light along its side.
 */
function whale(colour, lights = null) {
  const body =
    'M-46 .5C-32-7-14-15 14-15C36-15 51-8 52 1C52.5 8 43 14 26 15.5C2 17-22 11-34 5.5C-39 3.6-43 2.6-46 2.5Z';
  let h =
    // flukes, a fin on its back, the far flipper
    `<path d="M-44 1.4C-50-1.5-54-8-62-10.5C-61.5-5-58-1-53.5 1.6C-58 4-61 8-61 13C-54 11.5-49 6-44 2Z" style="fill:${colour}"/>` +
    `<path d="M-17-12.6C-20-16-24-17.4-28-17C-26.4-14-26-11.5-26.6-9.6Z" style="fill:${colour}"/>` +
    `<path d="${body}" style="fill:${colour}"/>`;
  if (!lights) {
    // (its belly, grooves, mouth, eye and near flipper can just be made out)
    const pale = mix(colour, '#2f7d92', 0.3);
    return (
      h +
      `<path d="M51.8 3C49 9.4 41 14.6 26 15.5C2 17-22 11-34 5.5C-12 9.5 14 9.6 28 6.6C38 4.6 46 3 51.8 3Z" style="fill:${pale}"/>` +
      `<path d="M44 5.6C36 10 24 12 10 12.4M48 5.6C41 11 32 13.8 20 14.4M37 5.6C28 8.8 16 10.2 2 10.2M51.8 2.6C44 3.2 38 5 30 5.4" style="fill:none;stroke:${colour};stroke-width:.7;stroke-linecap:round"/>` +
      `<circle cx="27" cy="2.4" r="1" style="fill:#06202c"/><path d="M-38-1C-16-13 24-15 46-6" style="fill:none;stroke:${pale};stroke-opacity:.7;stroke-width:.8;stroke-linecap:round"/>` +
      `<path d="M20 11C17 20 10 27 1 30C1 23 6 14 11 10Z" style="fill:${mix(colour, '#2f7d92', 0.14)}"/>`
    );
  }
  // its paler belly with grooves, its mouth and eye, and the near flipper
  h +=
    `<path d="M51.8 3C49 9.4 41 14.6 26 15.5C2 17-22 11-34 5.5C-12 9.5 14 9.6 28 6.6C38 4.6 46 3 51.8 3Z" style="fill:#1d5566"/>` +
    `<path d="M44 5.6C36 10 24 12 10 12.4M48 5.6C41 11 32 13.8 20 14.4M37 5.6C28 8.8 16 10.2 2 10.2" style="fill:none;stroke:#0f3645;stroke-width:.7;stroke-linecap:round"/>` +
    `<path d="M51.8 2.6C44 3.2 38 5 30 5.4" style="fill:none;stroke:#07212d;stroke-width:.8;stroke-linecap:round"/>` +
    `<circle cx="27" cy="2.4" r="1.15" style="fill:#07212d"/><circle cx="27.3" cy="2.1" r=".4" style="fill:#e0f5fa"/>` +
    `<path d="M18 9C17 18 10 27 0 31C-1 23 5 14 9 8.6Z" style="fill:#13404f"/>`;
  // rows of light: along its back, its side and its flipper
  /**
   * One spot of light about (x, y), in the colour c (a name in GLOW): R in
   * radius, with a faint glow round it.
   */
  const spot = (x, y, R, c) =>
    `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(R * 3.2)}" style="fill:url(#deep-sea-g-${c})"/>`;
  for (let i = 0; i < 15; i++) {
    const t = i / 14;
    h += spot(
      -38 + t * 78,
      -1 - Math.sin(Math.PI * (t * 0.86 + 0.1)) * 9.6,
      0.7 + Math.sin(Math.PI * t) * 0.5,
      lights[i % lights.length]
    );
  }
  for (let i = 0; i < 9; i++)
    h += spot(-28 + i * 5.6, 3.4 - Math.sin((Math.PI * i) / 8) * 4, 0.6, lights[(i + 1) % lights.length]);
  for (let i = 0; i < 4; i++) h += spot(12.5 - i * 3.4, 14 + i * 4.2, 0.55, lights[0]);
  return h;
}

/**
 * An anglerfish facing right, about 40 long, its middle at (0, 0), without the
 * light of its lure (which is at (21, -14)).
 */
const ANGLER =
  // the tail, the back fin, the stalk of its lure
  '<path d="M-13 1C-17-4-21-8-25-8.6C-23.4-5-23-2-23.4 1C-23 4-23.6 7-25 10.4C-21 9.4-17 6-13 2Z" style="fill:#174554;stroke:#2b6b78;stroke-width:.4"/>' +
  '<path d="M-9-7C-10-11-13-14-16-15C-15-12-15.4-9-14-5Z" style="fill:#174554;stroke:#2b6b78;stroke-width:.4"/>' +
  '<path d="M4-10.6C5-19 13-24 18.6-20C20.6-18.4 21-16.6 21-15" style="fill:none;stroke:#3d8390;stroke-width:.8;stroke-linecap:round"/>' +
  // the inside of its mouth, then the body with the great jaws
  '<path d="M5 0L18-4L19 9L8 8Z" style="fill:#02090d"/>' +
  '<path d="M18.6-4.6C15-9.6 9-12.4 2-12C-7-11.4-14-6-15 .6C-15.6 6 -11 11.6-3 13.4C5 15 14 14 19.6 8.4C15.6 8.6 11 7.6 8.4 5.4C6.6 3.8 6 1.6 7 .4C10-.4 15.4-1.6 18.6-4.6Z" style="fill:#0f3443;stroke:#2b6b78;stroke-width:.5;stroke-linejoin:round"/>' +
  '<path d="M19.6 8.4C14 14 5 15-3 13.4C-8 12.2-12 9.6-13.8 6.4C-8 10.4 4 12 12 9.4Z" style="fill:#0a2734"/>' +
  // teeth: long ones, from both jaws
  '<path d="M17.6-3.8L16.9 1L15.7-2.6L14.6 2.6L13.2-1.6L12.2 2L11-.8L10 1.6L9-.2ZM18.4 8.5L18.2 3L16.6 8.3L15.4 2.4L14 7.8L12.9 3.4L11.6 7.1L10.6 4L9.8 6.2Z" style="fill:#dff3ee"/>' +
  // its small eye, the near fin, and spots
  '<circle cx="8.6" cy="-6.2" r="1.9" style="fill:#d9fbf4"/><circle cx="9.2" cy="-6.2" r=".95" style="fill:#02090d"/>' +
  '<path d="M-3 3C-6 3-10 5-11.6 8.4C-8 9-4 8.6-1 6.4Z" style="fill:#1d5464;stroke:#357c89;stroke-width:.4"/>' +
  '<path d="M-6-5h.01M-2-7.6h.01M-9-1h.01M-1.4-2.6h.01M-5.4-.6h.01M2.4-6h.01" style="stroke:#3f8c97;stroke-width:1.1;stroke-linecap:round"/>';

/** A small research submarine facing left, about 38 long, its middle at (0, 0); its lamp is at (-12, 9.4). */
const SUBMARINE =
  // propeller and its ring, the tail fins
  '<path d="M17-1.4h4v2.8h-4Z" style="fill:#7a5a2a"/><rect x="20" y="-6" width="3.4" height="12" rx="1.5" style="fill:#c98a34"/><path d="M12-7L19-11.6V-5ZM12 7L19 11.6V5Z" style="fill:#b97b2c"/>' +
  // skids
  '<path d="M-9 13.4H13M-6 8V13.4M9 8V13.4" style="fill:none;stroke:#7a5a2a;stroke-width:1.5;stroke-linecap:round"/>' +
  // the hatch, with a lamp on it
  '<path d="M-1-9V-13.4H8V-9Z" style="fill:#c98a34"/><rect x="-2.2" y="-14.8" width="11.4" height="2.2" rx="1.1" style="fill:#e9b04c"/>' +
  // the hull, its shaded underside, a band and rivets
  '<path d="M-6-9.4H10C16-9.4 19-5 19 0S16 9.4 10 9.4H-6Z" style="fill:#e9ac45"/>' +
  '<path d="M-6 3H18.6C17.6 7 14.6 9.4 10 9.4H-6Z" style="fill:#c07f2c"/>' +
  '<path d="M4-9.4H7.4V9.4H4Z" style="fill:#fff3d6;fill-opacity:.75"/>' +
  '<path d="M-1-7.4h.01M-1 7.4h.01M10.6-7h.01M10.6 7h.01M15.6-4h.01M15.6 4h.01" style="stroke:#7a5a2a;stroke-width:1;stroke-linecap:round"/>' +
  // the glass dome, warm inside, a cat at the controls
  '<circle cx="-7" r="9.6" style="fill:#0d3a48"/><circle cx="-7" cy="1" r="8.2" style="fill:#ffd98a;fill-opacity:.55"/>' +
  '<g transform="translate(-.3 .7) scale(.95)"><path d="M-11 8.6C-11 4.4-9.2 2.4-6.6 2.2S-2 4.4-2 8.6ZM-10.9-.4L-11.3-6.6L-8.6-4.5Q-6.8-5-5-4.5L-2.3-6.6L-2.7-.4C-2.7 2.2-4.6 3.4-6.8 3.4S-10.9 2.2-10.9-.4Z" style="fill:#0d3a48"/>' +
  '<path d="M-10.4 .9L-12.8 .3M-10.3 1.8L-12.6 2.2M-3.2 .9L-.8 .3M-3.3 1.8L-1 2.2" style="fill:none;stroke:#0d3a48;stroke-width:.35;stroke-linecap:round"/>' +
  '<ellipse cx="-8.6" cy="-.5" rx=".62" ry=".75" style="fill:#ffe9a0"/><ellipse cx="-5" cy="-.5" rx=".62" ry=".75" style="fill:#ffe9a0"/></g>' +
  '<circle cx="-7" r="9.6" style="fill:#aef3ff;fill-opacity:.14;stroke:#d8a13e;stroke-width:1.5"/>' +
  '<path d="M-13.4-3.4C-12.4-6-10.4-7.4-8-7.8" style="fill:none;stroke:#fff;stroke-opacity:.85;stroke-width:1.1;stroke-linecap:round"/>' +
  // its lamp
  '<path d="M-9 8.4L-13.6 7.4L-14.6 11L-9.6 12Z" style="fill:#7a5a2a"/><circle cx="-14" cy="9.4" r="1.9" style="fill:#fffbe0"/>';

// A ship that went down long ago, its middle at (0, 0), about 150 long.
const WRECK =
  '<path d="M-70-12C-66 6-58 14-40 16H40C52 14 60 4 64-16L44-14L40-22L30-14L18-15L12-9L2-15L-14-14L-20-20L-28-13L-46-14L-52-24L-58-13Z" style="fill:#0b2e3e"/><path d="M-66-4C-40 2 30 3 60-6M-62 4C-40 9 28 10 54 2" style="fill:none;stroke:#134456;stroke-width:1.500"/>' +
  '<path d="M-30-14L-34-62M-30-14L-29-62M-52-48L-10-55M14-14L22-50M14-14L16-48M-2-36L38-40" style="fill:none;stroke:#0b2e3e;stroke-width:3;stroke-linecap:round"/><path d="M-50-47C-42-38-24-38-12-53" style="fill:none;stroke:#134456;stroke-width:1.200"/>' +
  '<path d="M-31-60L-66-13M-31-60L12-14M20-49L60-15" style="stroke:#0b2e3e;stroke-width:.9"/><circle cx="-40" cy="4" r="3.400" style="fill:#051926"/><circle cx="-22" cy="5.500" r="3.400" style="fill:#051926"/><circle cx="-4" cy="6" r="3.400" style="fill:#051926"/>' +
  '<circle cx="14" cy="6" r="3.400" style="fill:#051926"/><circle cx="32" cy="5" r="3.400" style="fill:#051926"/><path d="M36 16C34 8 42 4 48 8C52 10 50 14 46 15Z" style="fill:#051926"/><path d="M64-16L84-28L66-10Z" style="fill:#0b2e3e"/>';

/** A knobbly chimney of rock over a vent, s0 tall, standing on (0, 0): narrower at the top, its mouth glowing. */
function chimney(r, s0) {
  const w = s0 * 0.2;
  /** One side of its outline (s: -1 left, 1 right), as points in the order they're drawn. */
  const side = (s) => {
    const d = [];
    for (let k = 0; k <= 5; k++) {
      const t = k / 5;
      d.push([s * w * (1.5 - t * 1.05 + between(r, -0.13, 0.13)), -s0 * t]);
    }
    return s < 0 ? d : d.reverse();
  };
  const outline = [...side(-1), ...side(1)].map((p) => p.map(fx).join(' ')).join('L');
  return (
    `<ellipse cy="${fx(-s0)}" rx="${fx(w * 2.6)}" ry="${fx(w * 2)}" style="fill:url(#deep-sea-vent)"/>` +
    `<path d="M${outline}Z" style="fill:#12384a;stroke:#12384a;stroke-width:${fx(w * 0.3)};stroke-linejoin:round"/>` +
    `<path d="M${fx(w * 0.5)} ${fx(-s0 * 0.92)}L${fx(w * 0.62)} ${fx(-s0 * 0.5)}L${fx(w * 1.05)} ${fx(-s0 * 0.1)}" style="fill:none;stroke:#24586b;stroke-width:${fx(w * 0.22)};stroke-linecap:round;stroke-linejoin:round"/>` +
    `<path d="M${fx(-w * 0.2)} ${fx(-s0 * 0.8)}L${fx(-w * 0.42)} ${fx(-s0 * 0.55)}L${fx(-w * 0.1)} ${fx(-s0 * 0.36)}" style="fill:none;stroke:#ff9a64;stroke-opacity:.9;stroke-width:${fx(w * 0.13)};stroke-linecap:round;stroke-linejoin:round"/>` +
    // rings of crust round it, and a small spire at its foot
    `<path d="M${fx(-w * 0.82)} ${fx(-s0 * 0.62)}Q0 ${fx(-s0 * 0.55)} ${fx(w * 0.86)} ${fx(-s0 * 0.64)}M${fx(-w * 1.12)} ${fx(-s0 * 0.32)}Q0 ${fx(-s0 * 0.23)} ${fx(w * 1.16)} ${fx(-s0 * 0.33)}" style="fill:none;stroke:#0b2836;stroke-width:${fx(w * 0.16)};stroke-linecap:round"/>` +
    `<path d="M${fx(w * 0.9)} 0L${fx(w * 1.35)} ${fx(-s0 * 0.5)}L${fx(w * 1.72)} ${fx(-s0 * 0.51)}L${fx(w * 2.5)} 0Z" style="fill:#103546;stroke:#103546;stroke-width:${fx(w * 0.2)};stroke-linejoin:round"/><ellipse cx="${fx(w * 1.53)}" cy="${fx(-s0 * 0.51)}" rx="${fx(w * 0.24)}" ry="${fx(w * 0.09)}" style="fill:#e07a4a"/>` +
    `<ellipse cy="${fx(-s0)}" rx="${fx(w * 0.5)}" ry="${fx(w * 0.17)}" style="fill:#ffc48a"/>`
  );
}

/** A sea pen standing on (0, 0), s tall: a stalk with a feather of lights, in `full`. */
function seaPen(s, full) {
  let d = `<path d="M0 0V${fx(-s)}" style="fill:none;stroke:${full};stroke-opacity:.5;stroke-width:${fx(s * 0.06)};stroke-linecap:round"/>`;
  for (let j = 1; j <= 5; j++) {
    const yy = -s * (0.25 + j * 0.15);
    const w = s * (0.34 - j * 0.045);
    d += `<path d="M0 ${fx(yy + s * 0.08)}L${fx(-w)} ${fx(yy)}M0 ${fx(yy + s * 0.08)}L${fx(w)} ${fx(yy)}" style="stroke:${full};stroke-opacity:.45;stroke-width:${fx(s * 0.04)};stroke-linecap:round"/><circle cx="${fx(-w)}" cy="${fx(yy)}" r="${fx(s * 0.055)}" style="fill:${full}"/><circle cx="${fx(w)}" cy="${fx(yy)}" r="${fx(s * 0.055)}" style="fill:${full}"/>`;
  }
  return d;
}

/** Tube worms: n white tubes with soft red plumes, fanned out from (0, 0), s tall. */
function tubeWorms(r, n, s) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = -26 + (52 * i) / (n - 1) + between(r, -4, 4);
    const [tx, ty] = go(0, 0, a, s * between(r, 0.62, 1));
    const w = s * 0.075;
    d +=
      `<path d="M${fx(tx * 0.16)} 0Q${fx(tx * 0.3)} ${fx(ty * 0.6)} ${fx(tx)} ${fx(ty)}" style="fill:none;stroke:${mix('#cfe3e2', '#5d8790', r() * 0.7)};stroke-width:${fx(w)};stroke-linecap:round"/>` +
      `<path d="M0 0C${fx(-w * 1.4)} ${fx(-w * 1.3)} ${fx(-w * 0.9)} ${fx(-w * 3.6)} 0 ${fx(-w * 4)}C${fx(w * 0.9)} ${fx(-w * 3.6)} ${fx(w * 1.4)} ${fx(-w * 1.3)} 0 0Z" transform="translate(${fx(tx)} ${fx(ty)}) rotate(${fx(a)})" style="fill:${pick(r, ['#ff6f91', '#ff8fc7', '#e8557d'])}"/>`;
  }
  return d;
}

/** A lanternfish facing right, 14 long, with its row of lights. */
const lanternfish = (x, y, s, c) =>
  put(
    `<path d="M7 0C4-3.4-1-3.2-4-.8L-7.4-3.2L-6.6 0L-7.4 3.2L-4 .8C-1 3.2 4 3.4 7 0Z" style="fill:#1a5666"/><circle cx="4.2" cy="-.6" r=".8" style="fill:#e0f5fa"/><path d="M3 1.7h.01M1 2h.01M-1 1.8h.01M-3 1.1h.01" style="stroke:${c};stroke-width:1.3;stroke-linecap:round"/>`,
    x,
    y,
    s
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
 * A <div> of a scene, as HTML (deep-sea.css places it absolutely). `cls`: its classes;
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
/** One of a list, at random. */
const pick = (r, list) => list[Math.floor(r() * list.length)];
/** An SVG as big as the scene, drawn in its pixels. */
const screen = (inner, cls = 'deep-sea-full') =>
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
    `deep-sea-cluster ${cls}`,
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
/** A lumpy line through points [[x, y]...]: smooth, passing between them. */
function lumps(pts) {
  let d = `M${fx(pts[0][0])} ${fx(pts[0][1])}`;
  for (let i = 1; i < pts.length - 1; i++) {
    d += `Q${fx(pts[i][0])} ${fx(pts[i][1])} ${fx((pts[i][0] + pts[i + 1][0]) / 2)} ${fx((pts[i][1] + pts[i + 1][1]) / 2)}`;
  }
  const last = pts[pts.length - 1];
  return `${d}L${fx(last[0])} ${fx(last[1])}`;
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
/** An SVG that shows nothing itself: it holds the gradients (and clip paths) a design's other pictures use. */
const defs = (inner) => `<svg style="position:absolute;width:0;height:0"><defs>${inner}</defs></svg>`;
/** An SVG in the scene's own pixels, but only its part from `top` down to `bottom`: the phone needn't keep a picture of the rest. */
const strip = (W, H, inner, top, bottom = H) => {
  const y = Math.max(0, Math.floor(top));
  const h = Math.ceil(bottom) - y;
  return `<svg style="position:absolute;left:0;top:${y}px;width:100%;height:${h}px" viewBox="0 ${y} ${fx(W)} ${h}" preserveAspectRatio="none">${inner}</svg>`;
};
/**
 * Ground right across the screen, W x H: a lumpy top edge through `pts`
 * ([x, y] from x = 0 to W), run on past both sides of the screen (or it would
 * curl down at the corners), and filled down to the bottom.
 */
function land(pts, W, H, colour) {
  const past = W * 0.15;
  const all = [[-past, pts[0][1]], ...pts, [W + past, pts[pts.length - 1][1]]];
  return `<path d="${lumps(all)}V${fx(H + 6)}H${fx(-past)}Z" style="fill:${colour}"/>`;
}
/** A point `d` away from (x, y) in direction `a` (degrees, 0 is up, clockwise). */
const go = (x, y, a, d) => [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];
/**
 * A picture that rocks about its foot (deep-sea-vsway): `inner` is drawn about (0, 0),
 * the foot, which goes at (x, y); `box` is how far the drawing reaches from
 * there: [left, up, right, down] in px. `turn`: how many degrees it rocks.
 * `secs`: how long one swing takes; `delay`: how many seconds into it this one
 * is.
 */
function rocker(x, y, box, inner, { turn = 1.2, secs = 7, delay = 0 } = {}) {
  const [l, u, rt, d] = box;
  const w = l + rt;
  const h = u + d;
  return sprite('deep-sea-vsway', x - l, y - u, w, h, `${fx(-l)} ${fx(-u)} ${fx(w)} ${fx(h)}`, inner, {
    'transform-origin': `${fx(l)}px ${fx(u)}px`,
    '--turn': deg(turn),
    '--d': `${fx(secs)}s`,
    '--delay': `${fx(-delay)}s`,
  });
}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="deep-sea ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- extras ----------------
// (These aren't in the scene, and nothing above needs them. To do without them, delete this part, the
// one at the end of deep-sea.css, and their lines in the list of items below.)

/** A dumbo octopus, `size` px across, hovering and flapping its ears. */
export const octopus = (size) => box(size, size, dumbo(size / 2, size * 0.52, size * 0.74, 0, -size * 0.05));

// How it's drawn.

// A dumbo octopus, about 50 wide, its middle at (0, 0): the fins it flaps like
// ears, and the rest of it.
const DUMBO_EARS =
  '<path d="M-9-7C-13-16-21-19-24.500-14.500C-26-9-18-3-9.500-3ZM9-7C13-16 21-19 24.500-14.500C26-9 18-3 9.500-3Z" style="fill:#d9658a"/><path d="M-10-6.500C-14-12-19-14.500-22-12.500M10-6.500C14-12 19-14.500 22-12.500" style="fill:none;stroke:#ffb3c2;stroke-width:.8;stroke-linecap:round"/>';
const DUMBO =
  '<defs><radialGradient id="deep-sea-dumbo" cx=".42" cy=".22" r=".85"><stop offset="0" stop-color="#ffc4cd"/><stop offset=".5" stop-color="#f58ba2"/><stop offset="1" stop-color="#b8476f"/></radialGradient></defs>' +
  '<path d="M-11 2C-17 9-20.500 17-20 23Q-16.500 19-14 24Q-10.500 19-7 25.500Q-3.500 20 0 25.500Q3.500 20 7 25.500Q10.500 19 14 24Q16.500 19 20 23C20.500 17 17 9 11 2Z" style="fill:#b8476f"/>' +
  '<path d="M-8 6C-12 12-13.500 18-14 24M-3.500 8C-5.500 14-7 20-7 25.500M0 8V25.500M3.500 8C5.500 14 7 20 7 25.500M8 6C12 12 13.500 18 14 24" style="fill:none;stroke:#f58ba2;stroke-width:1.300;stroke-linecap:round"/>' +
  '<path d="M-12 2C-14-12-8-20 0-20S14-12 12 2C12 8.500 7.500 12 0 12S-12 8.500-12 2Z" style="fill:url(#deep-sea-dumbo)"/><path d="M-6.500-13.500C-4.500-16.500-1.500-17.800 1-17.800" style="fill:none;stroke:#fff;stroke-opacity:.7;stroke-width:1.600;stroke-linecap:round"/>' +
  '<circle cx="-5.600" cy=".6" r="3" style="fill:#3a1026"/><circle cx="5.600" cy=".6" r="3" style="fill:#3a1026"/><circle cx="-6.500" cy="-.5" r="1" style="fill:#fff"/><circle cx="4.700" cy="-.5" r="1" style="fill:#fff"/>' +
  '<path d="M-1.600 4.600Q0 6 1.600 4.600" style="fill:none;stroke:#3a1026;stroke-width:.9;stroke-linecap:round"/><circle cx="-9" cy="4.200" r="1.700" style="fill:#ff6f8f;fill-opacity:.6"/><circle cx="9" cy="4.200" r="1.700" style="fill:#ff6f8f;fill-opacity:.6"/>';
/** A dumbo octopus at (x, y), `s` across, hovering (dx, dy: how far it drifts, in px) and flapping its ears. */
const dumbo = (x, y, s, dx, dy) =>
  el(
    'deep-sea-hover deep-sea-idle',
    {
      left: `${fx(x - s / 2)}px`,
      top: `${fx(y - s / 2)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--dx': `${fx(dx)}px`,
      '--dy': `${fx(dy)}px`,
    },
    `<div class="deep-sea-aura"></div><div class="deep-sea-flap"><svg viewBox="-27 -24 54 54">${DUMBO_EARS}</svg></div>` +
      `<div class="deep-sea-pulse" style="--d:2.6s"><svg viewBox="-27 -24 54 54">${DUMBO}</svg></div>`
  );

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#0b3a4d, #04141f)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'jelly', name: { en: 'Pink jellyfish', es: 'Medusa rosa' }, draw: (s) => jellyfish(s, 'pink') },
  {
    id: 'whale',
    name: { en: 'Glowing whale', es: 'Ballena luminosa' },
    fills: true,
    draw: (w, h) => litWhale(w, h),
  },
  { id: 'angler', name: { en: 'Anglerfish', es: 'Rape abisal' }, draw: (s) => anglerfish(s) },
  { id: 'vent', name: { en: 'Smoking vent', es: 'Chimenea submarina' }, draw: (s) => vent(s) },
  {
    id: 'submarine',
    name: { en: 'Submarine', es: 'Submarino' },
    fills: true,
    draw: (w, h) => submarine(w, h),
  },
  { id: 'worms', name: { en: 'Tube worms', es: 'Gusanos de tubo' }, draw: (s) => wormClump(s) },
  { id: 'blue-jelly', name: { en: 'Blue jellyfish', es: 'Medusa azul' }, draw: (s) => jellyfish(s, 'blue') },
  {
    id: 'lanternfish',
    name: { en: 'Lanternfish', es: 'Peces linterna' },
    fills: true,
    draw: (w, h) => lanternfishes(w, h),
  },
  { id: 'pens', name: { en: 'Sea pens', es: 'Plumas de mar' }, draw: (s) => seaPens(s) },
  {
    id: 'wreck',
    name: { en: 'Shipwreck', es: 'Naufragio' },
    fills: true,
    wide: true,
    draw: (w, h) => shipwreck(w, h),
  },
  { id: 'octopus', name: { en: 'Dumbo octopus', es: 'Pulpo dumbo' }, draw: (s) => octopus(s) },
];
