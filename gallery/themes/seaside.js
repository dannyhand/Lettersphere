/*! Seaside, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A beach from above: sand with ripples and grains, shells, starfish and
// pebbles with their shadows, a gull's footprints, gulls gliding over, and two
// waves taking turns to wash in. It's all SVG, moved by CSS.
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
// What's in it: background, win, scallop, whelk, sandDollar, starfish, pebbles,
// gull, waves, sand, footprints, sunlitSea.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(47), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="seaside seaside-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px">${drawing}</div>`,
    n
  );
}

/**
 * Seaside: rippled dry sand, wet sand and the sea with two waves taking turns
 * to wash in, shells and a gull's footprints.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const shore = H * 0.8; // where the waves reach, about
  let art = drySand(
    r,
    W,
    H,
    Array.from({ length: 9 }, (_, i) => H * (0.03 + ((i + between(r, 0, 0.75)) / 9) * 0.68))
  );
  art += wetSand(W, shore - H * 0.1, H * 0.3);
  // shells, starfish and pebbles, around the edges
  const things = [
    SCALLOP,
    WHELK,
    SAND_DOLLAR,
    STARFISH,
    SCALLOP,
    PEBBLE('#b9b2a6'),
    PEBBLE('#9c968c'),
    WHELK,
    STARFISH,
    PEBBLE('#c8bfae'),
  ];
  const spots = edgeSpots(r, W, shore - H * 0.04, things.length, M * 0.16);
  // a gull walked along the shore, round what lay there
  art += gullTracks(-10, shore - H * between(r, 0.08, 0.14), W, between(r, -0.25, -0.05), M, (x, y) =>
    spots.some((s) => Math.hypot(s.x - x, s.y - y) < M * 0.085)
  );
  spots.forEach((s, i) => {
    art += lying(things[i], s.x, s.y, M * between(r, 0.12, 0.155), between(r, -40, 40));
  });
  let h = el('seaside-glow', { background: 'linear-gradient(#fbf0da, #f5e3c0 60%, #eed6aa)' }) + screen(art);
  h += washingWaves(r, W, H, shore);
  // the sun glinting on the water
  for (let i = 0; i < 7; i++) {
    const s = between(r, 1.6, 3.2);
    h += el(
      'seaside-shape seaside-twinkle',
      {
        left: `${fx(r() * 96)}%`,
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
 * up over the whole beach, then draws back and leaves the sand sparkling.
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

/** Win: a big wave sweeps up over the whole screen, then draws back, leaving the sand sparkling. */
function drawWin(r, W, H) {
  let h = el('seaside-bigwave', {}, seaEdge(r, W, H * 1.3, 'seaside-sea3', 0.3));
  for (let i = 0; i < 26; i++) {
    const s = between(r, 1.6, 3.6);
    h += el(
      'seaside-sparkle',
      {
        left: `${fx(r() * 96)}%`,
        top: `${fx(r() * 92)}%`,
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
      screen(drySand(r, w, h, [h * 0.09, h * 0.2]) + wetSand(w, shore - H * 0.09, H)) +
      washingWaves(r, w, H, shore),
    'seaside-cut'
  );
}

/** Dry sand the wind has rippled, filling a box of `w` x `h` px. Another `seed` ripples it another way. */
export function sand(w, h, seed = 3) {
  const r = seeded(seed);
  const n = Math.max(3, Math.round(h / 52));
  const ripples = Array.from({ length: n }, (_, i) => (h * (i + between(r, 0.2, 0.8))) / n);
  return box(w, h, el('seaside-sand', { inset: '0' }) + screen(drySand(r, w, h, ripples)), 'seaside-cut');
}

/** A gull's footprints across the sand, filling a box of `w` x `h` px. */
export function footprints(w, h) {
  const M = Math.min(w * 1.9, h * 3.6); // (what their size is a part of)
  const a = -Math.min(0.5, Math.atan2(h * 0.4, w));
  return box(
    w,
    h,
    el('seaside-sand', { inset: '0' }) +
      screen(drySand(seeded(8), w, h, []) + gullTracks(-20, h / 2 - Math.tan(a) * (w / 2 + 20), w, a, M)),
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

/** The edge of the sea: water with a lacy band of foam along its top (w x hh). It can't be seen through from `deep` of the way down. */
function seaEdge(r, w, hh, id, deep = 1) {
  let foam = `M0 ${fx(hh * 0.12)}`;
  const n = Math.ceil(w / 22);
  for (let i = 0; i <= n; i++) {
    const x = (i / n) * w;
    foam += `Q${fx(x - w / n / 2)} ${fx(hh * 0.12 - between(r, 4, 12))} ${fx(x)} ${fx(hh * 0.12 + between(r, -3, 3))}`;
  }
  let bubbles = '';
  for (let i = 0; i < w / 6; i++) {
    bubbles += `<circle cx="${fx(r() * w)}" cy="${fx(hh * between(r, 0.1, 0.22))}" r="${fx(between(r, 0.8, 2.6))}" style="fill:#fff;fill-opacity:${fx(between(r, 0.4, 0.9))}"/>`;
  }
  return (
    `<svg width="100%" height="100%" viewBox="0 0 ${fx(w)} ${fx(hh)}" preserveAspectRatio="none">` +
    `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfeef0" stop-opacity=".55"/><stop offset="${fx(deep * 25)}%" stop-color="#6fcfd2" stop-opacity=".8"/><stop offset="${fx(deep * 100)}%" stop-color="${deep < 1 ? '#4bb6c4' : '#2a9bb5'}"/><stop offset="1" stop-color="#2a9bb5"/></linearGradient></defs>` +
    `<path d="${foam}V${fx(hh)}H0Z" style="fill:url(#${id})"/>` +
    `<path d="${foam}" style="fill:none;stroke:#fff;stroke-opacity:.95;stroke-width:5;stroke-linecap:round"/>` +
    `<path d="${foam}" transform="translate(0 9)" style="fill:none;stroke:#fff;stroke-opacity:.45;stroke-width:2;stroke-dasharray:14 9"/>` +
    bubbles +
    '</svg>'
  );
}

/** Dry sand with grains in it and ripples left by the wind (`ripples`: how far down each is, in px). */
function drySand(r, W, H, ripples) {
  const T = 180; // the grains repeat every so many px
  let grains = '';
  for (const c of ['#d8b98a', '#c9a676', '#fff6e2', '#b99868'])
    for (const size of [1.2, 2]) {
      let d = '';
      for (let i = 0; i < 38; i++) d += `M${fx(r() * T)} ${fx(r() * T)}h.1`;
      grains += `<path d="${d}" style="stroke:${c};stroke-width:${size};stroke-opacity:.7;stroke-linecap:round"/>`;
    }
  let art =
    `<defs><pattern id="seaside-grain" width="${T}" height="${T}" patternUnits="userSpaceOnUse">${grains}</pattern></defs>` +
    `<rect width="${fx(W)}" height="${fx(H)}" style="fill:url(#seaside-grain)"/>`;
  for (const y of ripples) {
    let d = `M${fx(-20)} ${fx(y)}`;
    for (let x = 0; x <= W + 40; x += 40)
      d += `Q${fx(x + 10)} ${fx(y + between(r, -8, 8))} ${fx(x + 20)} ${fx(y + between(r, -3, 3))}`;
    art += `<path d="${d}" style="fill:none;stroke:#fff7e6;stroke-opacity:.6;stroke-width:${fx(between(r, 1.5, 3))};stroke-linecap:round"/>`;
    art += `<path d="${d}" transform="translate(0 4)" style="fill:none;stroke:#cfae7c;stroke-opacity:.25;stroke-width:1.5"/>`;
  }
  return art;
}

/** The sea across the bottom, `W` px wide, and two waves taking turns to wash up to `shore` px down. H sets how far they go. */
function washingWaves(r, W, H, shore) {
  let h = el('seaside-deep', { top: `${fx(shore + H * 0.07)}px` }, seaEdge(r, W, H * 0.25, 'seaside-sea0'));
  for (let i = 0; i < 2; i++) {
    h += el(
      'seaside-wave',
      {
        top: `${fx(shore - H * 0.02 + i * H * 0.03)}px`,
        height: `${fx(H * 0.3)}px`,
        '--in': `${fx(-H * (0.07 - i * 0.025))}px`,
        '--out': `${fx(H * 0.06)}px`,
        '--d': '9s',
        '--delay': `${fx(-i * 4.5)}s`,
      },
      seaEdge(r, W, H * 0.3, `seaside-sea${i + 1}`)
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
/** Some spots around the edges of the screen, away from the crossword in the middle. */
function edgeSpots(r, W, H, n, size) {
  const spots = [];
  for (let tries = 0; spots.length < n && tries < n * 60; tries++) {
    const x = between(r, size * 0.6, W - size * 0.6);
    const y = between(r, size * 0.6, H - size * 0.6);
    const edge = x < W * 0.2 || x > W * 0.8 || y < H * 0.13 || y > H * 0.86;
    if (!edge) continue;
    if (spots.some((s) => Math.hypot(s.x - x, s.y - y) < size * 1.25)) continue;
    spots.push({ x, y });
  }
  return spots;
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
  { id: 'scallop', name: { en: 'Scallop shell', es: 'Vieira' }, draw: (s) => scallop(s) },
  { id: 'starfish', name: { en: 'Starfish', es: 'Estrella de mar' }, draw: (s) => starfish(s) },
  { id: 'waves', name: { en: 'Waves', es: 'Olas' }, fills: true, wide: true, draw: (w, h) => waves(w, h) },
  { id: 'gull', name: { en: 'Gull', es: 'Gaviota' }, draw: (s) => gull(s) },
  { id: 'whelk', name: { en: 'Whelk', es: 'Caracola' }, draw: (s) => whelk(s) },
  { id: 'sand-dollar', name: { en: 'Sand dollar', es: 'Dólar de arena' }, draw: (s) => sandDollar(s) },
  { id: 'pebbles', name: { en: 'Pebbles', es: 'Guijarros' }, draw: (s) => pebbles(s) },
  {
    id: 'footprints',
    name: { en: 'Gull footprints', es: 'Huellas de gaviota' },
    fills: true,
    wide: true,
    draw: (w, h) => footprints(w, h),
  },
  {
    id: 'sunlit-sea',
    name: { en: 'Sunlit sea', es: 'Mar al sol' },
    fills: true,
    draw: (w, h) => sunlitSea(w, h),
  },
  { id: 'sand', name: { en: 'Rippled sand', es: 'Arena ondulada' }, fills: true, draw: (w, h) => sand(w, h) },
];
