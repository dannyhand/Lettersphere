/*! Lighthouse, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A headland at night: a lighthouse with its beam sweeping the dark, the
// keeper's house, a moon on the water, surf round the rocks, and a steamer far
// out. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and lighthouse.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="lighthouse.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, lighthouse } from './lighthouse.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = lighthouse(320); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, lighthouse, keepersHouse, dolphin,
// moonAndClouds, buoy, steamer, rowingBoat, moonlitSea, rocks.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(73), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="lighthouse lighthouse-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Lighthouse: a headland at night: the lamp turning, its beam sweeping the
 * dark, the keeper's house with its fire lit, a moon on the water, surf round
 * the rocks, and a steamer far out that comes and goes behind the headland.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const hz = H * 0.56; // where the sea meets the sky
  const moon = [W * 0.8, H * 0.13];
  // the tower: its foot on the headland at the left, the lamp at the top
  const th = M * 0.34;
  const u = th / 200;
  const tx = Math.max(W * 0.15, M * 0.1);
  const foot = hz - M * 0.045;
  const [lx, ly] = [tx, foot - 216 * u];
  layout.lamp = [lx, ly];
  layout.sea = { hz, moon: moon[0] };
  // the sky, with the moon
  let h =
    el('lighthouse-glow', {
      background: `linear-gradient(#060e1d, #0c1c3a ${fx((hz / H) * 60)}%, #1d3866 ${fx((hz / H) * 100)}%, #0d2140)`,
    }) +
    screen(
      `<defs>${harbourPaint()}</defs>${starDust(r, Math.round((W * hz) / 1500), () => [r() * W, r() ** 1.2 * hz * 0.97], [0.8, 2.3], [0.3, 1])}` +
        `<circle cx="${fx(moon[0])}" cy="${fx(moon[1])}" r="${fx(M * 0.55)}" style="fill:url(#lighthouse-moonhaze)"/>${put(SEA_MOON, moon[0], moon[1], M * 0.00062)}`
    );
  // a few stars that twinkle, clear of the moon
  for (let i = 0; i < 8; i++) {
    const q = M * between(r, 0.02, 0.036);
    const [x, y] = [
      W * (0.04 + 0.64 * ((0.13 + i * 0.618) % 1)),
      hz * (0.04 + 0.42 * ((0.3 + i * 0.382) % 1)),
    ];
    h += sprite('lighthouse-twinkle', x - q / 2, y - q / 2, q, q, '-20 -20 40 40', GLINT, {
      '--d': `${fx(between(r, 3, 6))}s`,
      '--delay': `${fx(-r() * 6)}s`,
    });
  }
  // the beam: two shafts of light, opposite each other, turning with the lamp.
  // Seen from the side, a turning shaft shortens to nothing as it swings
  // towards the viewer and lengthens again: that's one scaleX, on one layer.
  const reach = Math.max(W, H) * 0.95;
  const bh = reach * 0.15;
  /** One shaft of light: a thin triangle from the lamp out to the right (dir 1) or the left (-1), fading as it goes. */
  const shaft = (dir) =>
    `<path d="M${fx(reach)} ${fx(bh / 2)}L${fx(reach + dir * reach)} ${fx(bh * 0.02)}V${fx(bh * 0.98)}Z" style="fill:url(#lighthouse-beam${dir > 0 ? 'R' : 'L'})"/><path d="M${fx(reach)} ${fx(bh / 2)}L${fx(reach + dir * reach)} ${fx(bh * 0.3)}V${fx(bh * 0.7)}Z" style="fill:url(#lighthouse-beam${dir > 0 ? 'R' : 'L'})"/>`;
  const fade = [
    [0, '#fff0b8', 0.55],
    [0.3, '#fff0b8', 0.2],
    [1, '#fff0b8', 0],
  ];
  // (clouds sliding across, lit by the moon, behind it: none in front of the tower)
  for (let i = 0; i < 4; i++) {
    // (smaller in a window about as wide as it's high, or they'd lie over each other)
    const cw =
      M *
      (i ? between(r, 0.34, 0.56) : 0.44) *
      (W < H * 1.3 ? Math.min(1, Math.max(0.66, hz / (M * 1.1))) : 1);
    const x = i ? W * [0, 0.36, 0.62, 0.86][i] : moon[0] - cw * 0.62;
    const y = i ? hz * [0, 0.42, 0.62, 0.8][i] : moon[1] + M * 0.075;
    h += sprite('lighthouse-float', x - cw / 2, y - cw * 0.24, cw, cw * 0.28, '0 -24 100 28', nightCloud(r), {
      '--dx': `${fx(M * between(r, 0.07, 0.16) * (i % 2 ? -1 : 1))}px`,
      '--dy': '0px',
      '--d': `${fx(between(r, 34, 60))}s`,
      '--delay': `${fx(-r() * 50)}s`,
    });
  }
  h += el(
    'lighthouse-beam',
    {
      left: `${fx(lx - reach)}px`,
      top: `${fx(ly - bh / 2)}px`,
      width: `${fx(reach * 2)}px`,
      height: `${fx(bh)}px`,
      '--d': '9s',
    },
    `<svg viewBox="0 0 ${fx(reach * 2)} ${fx(bh)}" preserveAspectRatio="none" style="width:100%;height:100%"><defs>${lin('lighthouse-beamR', fade, [0, 0, 1, 0])}${lin('lighthouse-beamL', fade, [1, 0, 0, 0])}</defs>${shaft(1)}${shaft(-1)}</svg>`
  );
  // the sea, darker towards us, with the moon's light on it
  let sea = `<defs>${lin('lighthouse-sea', [
    [0, '#1d4070'],
    [0.12, '#14305a'],
    [0.45, '#0c2040'],
    [1, '#060f1e'],
  ])}${rad(
    'lighthouse-road',
    [
      [0, '#a9c6f5', 0.42],
      [1, '#a9c6f5', 0],
    ],
    0,
    0,
    1
  ).replace(
    '<radialGradient ',
    '<radialGradient gradientUnits="userSpaceOnUse" '
  )}</defs><rect y="${fx(hz)}" width="${fx(W)}" height="${fx(H - hz)}" style="fill:url(#lighthouse-sea)"/><path transform="translate(${fx(moon[0])} ${fx(hz)}) scale(${fx(M * 0.3)} ${fx((H - hz) * 0.85)})" d="M-1 0A1 1 0 0 0 1 0Z" style="fill:url(#lighthouse-road)"/>`;
  sea += `<path d="M0 ${fx(hz)}H${fx(W)}" style="stroke:#6f95cc;stroke-opacity:.5;stroke-width:1.2"/>`;
  for (let i = 0; i < 12; i++) {
    const t = (i + 1) / 13;
    const y = hz + (H - hz) * t * t;
    sea += `<path transform="translate(${fx(-r() * 40)} ${fx(y)})" d="${crests(r, W + 60, M * (0.04 + t * 0.12), M * (0.002 + t * 0.009))}" style="fill:none;stroke:#86abde;stroke-opacity:${fx(0.14 + t * 0.12)};stroke-width:${fx(0.8 + t * 1.2)};stroke-linecap:round"/>`;
  }
  h += strip(W, H, sea, hz - 1);
  // the moon's road: dashes of light, in three lots that glitter by turns
  for (let k = 0; k < 3; k++) {
    let d = '';
    for (let i = 0; i < 17; i++) {
      const t = r() ** 1.5;
      const y = hz + (H - hz) * (0.015 + t * 0.85);
      const w = M * (0.016 + t * 0.12) * between(r, 0.5, 1);
      const x = moon[0] + between(r, -1, 1) * M * (0.018 + t * 0.13);
      const q = 0.6 + t * 1.5;
      d += `M${fx(x - w / 2)} ${fx(y)}Q${fx(x)} ${fx(y - q)} ${fx(x + w / 2)} ${fx(y)}Q${fx(x)} ${fx(y + q)} ${fx(x - w / 2)} ${fx(y)}Z`;
    }
    h += band(
      W,
      H,
      'lighthouse-glitter',
      { '--d': `${3 + k * 0.7}s`, '--delay': `${-k * 1.4}s` },
      `<path d="${d}" style="fill:#e6efff;fill-opacity:.8"/>`,
      hz,
      hz + (H - hz) * 0.9
    );
  }
  // swell: three rows of waves rolling slowly to and fro, bigger towards us
  for (const [t, step, amp] of [
    [0.16, 0.09, 0.006],
    [0.4, 0.14, 0.009],
    [0.74, 0.2, 0.013],
  ]) {
    const y = hz + (H - hz) * t;
    h += sprite(
      'lighthouse-float',
      -M * 0.12,
      y - M * 0.03,
      W + M * 0.24,
      M * 0.06,
      `0 ${fx(-M * 0.03)} ${fx(W + M * 0.24)} ${fx(M * 0.06)}`,
      `<path d="${crests(r, W + M * 0.24, M * step, M * amp)}" style="fill:none;stroke:#a9c6f0;stroke-opacity:.5;stroke-width:${fx(1.1 + t * 1.2)};stroke-linecap:round"/>`,
      {
        '--dx': `${fx(M * 0.09)}px`,
        '--dy': `${fx(M * 0.008)}px`,
        '--d': `${fx(7 + t * 5)}s`,
        '--delay': `${fx(-t * 6)}s`,
      }
    );
  }
  // The headland: dark rock rising out of the sea at the left, grass on its
  // level top. That runs to 55% of its width, so it's made wide enough to
  // carry the house.
  const kw = M * 0.11;
  const kx = tx + M * 0.115;
  const hw = Math.max(W * 0.38, (kx + kw * 0.5 + M * 0.05) / 0.55);
  // A steamer far out, its lights on. It comes in from the right along the
  // horizon, slips behind the headland, turns round there out of sight, and
  // sails back out the way it came (css: lighthouse-ship). It never crosses the rock:
  // the land is drawn over it.
  {
    const sw = M * 0.115;
    // Where it stops, its whole length behind the headland's level top (which
    // stands higher than the ship's mast), and where it's just off the right
    // edge.
    const [hide, away] = [hw * 0.55 - sw, W + M * 0.04];
    const speed = (W + M * 0.2) / 170; // px a second: slow, it's a long way off
    h += el(
      'lighthouse-ship',
      {
        top: `${fx(hz - sw * 0.42)}px`,
        width: `${fx(sw)}px`,
        height: `${fx(sw * 0.5)}px`,
        '--hide': `${fx(hide)}px`,
        '--away': `${fx(away)}px`,
        '--d': `${fx((away - hide) / speed / 0.45)}s`,
        '--rs': 0.6,
      }, // (each way is 45% of the loop)
      `<svg viewBox="-51 -43 102 51">${STEAMER}<path d="M-40 3H-10M0 5H30M-24 7H8" style="stroke:#ffd978;stroke-opacity:.45;stroke-width:1.400;stroke-linecap:round"/></svg>`
    );
  }
  // The land, over the ship. Its picture is only as big as the headland and
  // the tower (drawn in the same screen pixels as the rest), so the extra layer
  // the phone keeps for it is small.
  const edge = [
    [-M * 0.05, foot - M * 0.03],
    [hw * 0.2, foot - M * 0.022],
    [hw * 0.4, foot - M * 0.004],
    [hw * 0.55, foot + M * 0.004],
    [hw * 0.67, foot + M * 0.016],
    [hw * 0.77, hz + M * 0.004],
    [hw * 0.87, hz + M * 0.032],
    [hw, hz + M * 0.078],
  ];
  const waterline = [
    [-M * 0.05, hz + M * 0.256],
    [hw * 0.22, hz + M * 0.215],
    [hw * 0.42, hz + M * 0.195],
    [hw * 0.58, hz + M * 0.165],
    [hw * 0.72, hz + M * 0.14],
    [hw * 0.84, hz + M * 0.112],
    [hw * 0.94, hz + M * 0.096],
    [hw, hz + M * 0.082],
  ];
  /** Points as an SVG line. */
  const path = (pts) => `M${pts.map((p) => p.map(fx).join(' ')).join('L')}`;
  let land = rockFace(r, edge, waterline, Math.round(9 + (hw / M) * 9), 4, M);
  // grass along the top, hanging over the edge here and there, lit by the moon
  let turf = `M${fx(-M * 0.05)} ${fx(foot - M * 0.032)}`;
  for (const [x, y] of edge.slice(1, 7)) turf += `L${fx(x)} ${fx(y - M * 0.002)}`;
  for (let t = 0.86; t > 0; t -= 0.035) {
    const [x, y] = along(edge, t);
    // (thinner and thinner towards its end, down the slope)
    const thin = Math.min(1, (0.89 - t) / 0.3);
    turf += `L${fx(x)} ${fx(y + M * between(r, 0.008, 0.03) * (1.1 - t * 0.7) * thin)}`;
  }
  land += `<path d="${turf}Z" style="fill:#1c3b47"/><path d="${path(edge.slice(0, 7))}" style="fill:none;stroke:#7fa6b8;stroke-opacity:.75;stroke-width:${fx(M * 0.0032)};stroke-linejoin:round"/>`;
  let tufts = '';
  for (let i = 0; i < 26; i++) {
    const [x, y] = along(edge, between(r, 0, 0.8));
    const s = M * between(r, 0.006, 0.012);
    tufts += `M${fx(x)} ${fx(y)}l${fx(-s * 0.4)} ${fx(-s)}M${fx(x + s * 0.2)} ${fx(y)}v${fx(-s * 1.2)}M${fx(x + s * 0.4)} ${fx(y)}l${fx(s * 0.5)} ${fx(-s * 0.9)}`;
  }
  land += `<path d="${tufts}" style="fill:none;stroke:#4f7886;stroke-width:${fx(M * 0.002)};stroke-linecap:round"/>`;
  // a fence, the house and the tower
  let fence = '';
  for (let i = 0; i < 6; i++)
    fence += `M${fx(kx + kw * 0.62 + i * M * 0.017)} ${fx(foot + M * (0.002 + i * 0.0014))}v${fx(-M * 0.02)}`;
  fence += `M${fx(kx + kw * 0.6)} ${fx(foot - M * 0.012)}l${fx(M * 0.094)} ${fx(M * 0.008)}M${fx(kx + kw * 0.6)} ${fx(foot - M * 0.006)}l${fx(M * 0.094)} ${fx(M * 0.008)}`;
  land += `<path d="${fence}" style="fill:none;stroke:#93a8c4;stroke-width:${fx(M * 0.0032)};stroke-linecap:round"/>${put(KEEPERS_HOUSE, kx, foot + M * 0.003, kw / 100)}${put(lighthouseArt(), tx, foot, u)}`;
  // a landing stage at the foot of the rocks, with steps down to it
  const [jx, jy] = [hw * 0.76, hz + M * 0.128];
  land +=
    `<path d="${path([
      [hw * 0.62, foot + M * 0.02],
      [hw * 0.68, hz + M * 0.03],
      [hw * 0.64, hz + M * 0.06],
      [hw * 0.72, hz + M * 0.09],
      [jx, jy - M * 0.008],
    ])}" style="fill:none;stroke:#7d97ba;stroke-opacity:.75;stroke-linecap:butt;stroke-width:${fx(M * 0.0085)};stroke-dasharray:${fx(M * 0.0028)} ${fx(M * 0.0034)}"/>` +
    `<path d="M${fx(jx + M * 0.02)} ${fx(jy)}v${fx(M * 0.022)}M${fx(jx + M * 0.06)} ${fx(jy)}v${fx(M * 0.022)}M${fx(jx + M * 0.1)} ${fx(jy)}v${fx(M * 0.022)}" style="stroke:#2a2430;stroke-width:${fx(M * 0.005)}"/><path d="M${fx(jx - M * 0.02)} ${fx(jy - M * 0.004)}h${fx(M * 0.128)}v${fx(M * 0.007)}h${fx(-M * 0.128)}Z" style="fill:#6a5146"/><path d="M${fx(jx - M * 0.02)} ${fx(jy - M * 0.004)}h${fx(M * 0.128)}" style="stroke:#c9a88a;stroke-width:${fx(M * 0.002)}"/>`;
  for (const [x, y, w] of [
    [hw * 1.1, hz + M * 0.1, 0.05],
    [hw * 0.5, hz + M * 0.222, 0.075],
    [hw * 0.3, hz + M * 0.262, 0.06],
  ])
    land += seaRock(r, x, y, M * w, M);
  const top = Math.floor(foot - 270 * u);
  const across = Math.ceil(Math.min(W, hw * 1.1 + M * 0.06));
  const down = Math.ceil(Math.min(H, hz + M * 0.3) - top);
  h += `<svg style="left:0;top:${top}px" width="${across}" height="${down}" viewBox="0 ${top} ${across} ${down}">${land}</svg>`;
  // surf washing up round the rocks, and drawing back: two lots by turns
  for (let k = 0; k < 2; k++) {
    let d = '';
    for (let t = k * 0.03; t < 1; t += between(r, 0.025, 0.07)) {
      if (r() < 0.2) continue;
      const [[x0, y0], [x1, y1]] = [
        along(waterline, t),
        along(waterline, Math.min(1, t + between(r, 0.02, 0.07))),
      ];
      const [q, out] = [M * between(r, 0.002, 0.008), M * between(r, -0.002, 0.014)]; // (how thick, and how far out)
      const [mx, my] = [(x0 + x1) / 2, (y0 + y1) / 2 + out];
      // (not over the landing stage: it stands in front of the rocks there)
      const over = x1 > jx - M * 0.025 && x0 < jx + M * 0.112 && Math.abs(my - jy) < M * 0.016;
      if (!over)
        d += `M${fx(x0)} ${fx(y0 + out)}Q${fx(mx)} ${fx(my - q)} ${fx(x1)} ${fx(y1 + out)}Q${fx(mx)} ${fx(my + q * 1.6)} ${fx(x0)} ${fx(y0 + out)}Z`;
      if (r() < 0.5)
        d += oval(mx + M * between(r, -0.02, 0.02), my + M * between(r, 0.008, 0.02), M * 0.0022, M * 0.0014);
    }
    h += band(
      W,
      H,
      'lighthouse-surf',
      { '--d': '4.6s', '--delay': `${-k * 2.3}s`, '--dy': `${fx(M * 0.008)}px` },
      `<path d="${d}" style="fill:#dce9ff;fill-opacity:.7"/>`,
      hz + M * 0.07,
      hz + M * 0.28
    );
  }
  // the rowing boat at the landing stage, and smoke from the chimney
  const bw = M * 0.1;
  h += sprite(
    'lighthouse-bob',
    jx + M * 0.115,
    jy + M * 0.024 - bw * 0.42,
    bw,
    bw * 0.55,
    '-50 -42 100 55',
    ROWING_BOAT,
    { '--d': '4.2s' }
  );
  for (let i = 0; i < 2; i++)
    h += sprite(
      'lighthouse-smoke',
      kx + kw * 0.19,
      foot - kw * 1.42,
      kw * 0.36,
      kw * 0.5,
      '-18 -50 36 50',
      '<path d="M-3 0C-10-9 5-15-1-25C-6-34 4-39 1-49C10-41 5-33 8-25C11-15 0-11 5 0Z" style="fill:#c3cfe4;fill-opacity:.55"/>',
      { '--d': '6s', '--delay': `${-i * 3}s` }
    );
  // the lamp flaring as the beam swings past the viewer
  h += el('lighthouse-flare', {
    left: `${fx(lx)}px`,
    top: `${fx(ly)}px`,
    width: `${fx(M * 0.3)}px`,
    height: `${fx(M * 0.3)}px`,
    '--d': '9s',
  });
  // a buoy riding the swell, its green light winking
  const bs = M * 0.075;
  const [bx, by] = [W * (wide ? 0.88 : 0.9), hz + (H - hz) * 0.5];
  return (
    h +
    el(
      'lighthouse-bob',
      {
        left: `${fx(bx - bs * 0.45)}px`,
        top: `${fx(by - bs * 1.12)}px`,
        width: `${fx(bs * 0.9)}px`,
        height: `${fx(bs * 1.24)}px`,
        '--d': '3.6s',
      },
      `<svg viewBox="-27 -78 54 84" style="overflow:visible">${BELL_BUOY}</svg><i class="lighthouse-wink" style="--d:2.2s"></i>`
    )
  );
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The lamp blazes
 * and the beam whirls round, and dolphins leap out of the sea.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.lighthouse-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 4);
  const layer = document.createElement('div');
  layer.className = 'lighthouse-win';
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
 * Win: the lamp blazes and the beam whirls round, and dolphins leap out of the
 * sea across the moon's road, throwing up spray, while the water glitters.
 */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  const [lx, ly] = layout.lamp;
  const { hz } = layout.sea;
  const q = M * 1.1;
  let h = el('lighthouse-lampblaze', {
    left: `${fx(lx - q / 2)}px`,
    top: `${fx(ly - q / 2)}px`,
    width: `${fx(q)}px`,
    height: `${fx(q)}px`,
  });
  for (let i = 0; i < 26; i++) {
    const s = M * between(r, 0.014, 0.034);
    h += el('lighthouse-glint', {
      left: `${fx(r() * W)}px`,
      top: `${fx(H * between(r, 0.57, 0.98))}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--t': `${fx(0.3 + r() * 2.6)}s`,
    });
  }
  // each dolphin: along, up and down again, and turning over as it goes (on a
  // wide screen, well out from the headland)
  const deep = Math.min(M, (H - hz) * 1.05);
  for (const [x, wideX, y, s, t] of [
    [0.36, 0.56, 0.2, 0.19, 0.35],
    [0.52, 0.7, 0.3, 0.25, 0.8],
    [0.28, 0.5, 0.44, 0.29, 1.35],
    [0.56, 0.74, 0.23, 0.2, 1.85],
    [0.4, 0.6, 0.38, 0.27, 2.3],
  ]) {
    const [cx, cy, w] = [W * (W > H * 1.15 ? wideX : x), hz + (H - hz) * y, deep * s];
    const far = w * 1.9; // (from where it comes out to where it goes in)
    h += splash(r, cx, cy, w * 0.5, t) + splash(r, cx + far, cy, w * 0.6, t + 1.05);
    h += el(
      'lighthouse-leap',
      {
        left: `${fx(cx - w / 2)}px`,
        top: `${fx(cy - w * 1.9)}px`,
        width: `${fx(w + far)}px`,
        height: `${fx(w * 1.95)}px`,
        '--t': `${t}s`,
        '--far': `${fx(far)}px`,
        '--high': `${fx(-w * 0.95)}px`,
      },
      `<div class="lighthouse-leap-x"><div class="lighthouse-leap-y"><svg viewBox="-86 -44 160 90" style="width:${fx(w)}px;height:${fx(w * 0.5625)}px;margin-top:${fx(w * 1.5)}px">${DOLPHIN}</svg></div></div>`
    );
  }
  return h;
}

// ---------------- one thing at a time ----------------

/** The lighthouse, `size` px high, its beam sweeping round. */
export function lighthouse(size) {
  const u = size / 290;
  const [x, y] = [size / 2, size * 0.96];
  const lamp = y - 216 * u;
  const [reach, bh] = [size * 0.62, size * 0.13];
  const fade = [
    [0, '#fff0b8', 0.75],
    [0.4, '#fff0b8', 0.3],
    [1, '#fff0b8', 0],
  ];
  /** One shaft of its light, to the right (1) or the left (-1). */
  const shaft = (way) =>
    `<path d="M0 0L${way * 100} -10V10Z" style="fill:url(#lighthouse-shaft${way > 0 ? 1 : 2})"/>`;
  return box(
    size,
    size,
    sprite(
      'lighthouse-beam',
      x - reach,
      lamp - bh / 2,
      reach * 2,
      bh,
      '-100 -10.500 200 21',
      `<defs>${lin('lighthouse-shaft1', fade, [0, 0, 1, 0])}${lin('lighthouse-shaft2', fade, [1, 0, 0, 0])}</defs>${shaft(1)}${shaft(-1)}`,
      { '--d': '9s' }
    ) +
      screen(`<defs>${harbourPaint()}</defs>${put(lighthouseArt(), x, y, u)}`) +
      el('lighthouse-flare', {
        left: `${fx(x - size * 0.17)}px`,
        top: `${fx(lamp - size * 0.17)}px`,
        width: `${fx(size * 0.34)}px`,
        height: `${fx(size * 0.34)}px`,
        margin: '0',
        '--d': '9s',
      })
  );
}

/** The keeper's house, `size` px across, smoke rising from its chimney. */
export function keepersHouse(size) {
  const u = size / 124;
  const [x, y] = [size / 2, size * 0.5 + 44 * u];
  let smoke = '';
  for (let i = 0; i < 2; i++)
    smoke += sprite(
      'lighthouse-smoke',
      x + 12 * u,
      y - 128 * u,
      28 * u,
      38 * u,
      '-18 -50 36 50',
      '<path d="M-3 0C-10-9 5-15-1-25C-6-34 4-39 1-49C10-41 5-33 8-25C11-15 0-11 5 0Z" style="fill:#c3cfe4;fill-opacity:.55"/>',
      { '--d': '6s', '--delay': `${-i * 3}s` }
    );
  return box(
    size,
    size,
    smoke +
      screen(
        `<path d="M${fx(size * 0.03)} ${fx(y)}Q${fx(x)} ${fx(y - 5 * u)} ${fx(size * 0.97)} ${fx(y)}Q${fx(x)} ${fx(y + 9 * u)} ${fx(size * 0.03)} ${fx(y)}Z" style="fill:#1c3b47"/>${put(KEEPERS_HOUSE, x, y, u)}`
      )
  );
}

/** A dolphin leaping out of the sea and diving in again, over and over, `size` px across. */
export function dolphin(size) {
  const w = size * 0.5;
  const line = size * 0.74; // (where the water is)
  return box(
    size,
    size,
    el(
      'lighthouse-pool',
      { left: '0', top: '0', width: `${fx(size)}px`, height: `${fx(line)}px` },
      el(
        'lighthouse-over',
        {
          left: '0',
          top: `${fx(line - w * 0.3)}px`,
          width: `${fx(w)}px`,
          height: `${fx(w * 0.5625)}px`,
          '--far': `${fx(size - w)}px`,
        },
        el(
          'lighthouse-up',
          { width: `${fx(w)}px`, height: `${fx(w * 0.5625)}px`, '--high': `${fx(-size * 0.42)}px` },
          `<svg viewBox="-86 -44 160 90">${DOLPHIN}</svg>`
        )
      )
    ) +
      screen(
        `<path d="M0 ${fx(line)}q${fx(size / 16)} ${fx(-size * 0.018)} ${fx(size / 8)} 0t${fx(size / 8)} 0t${fx(size / 8)} 0t${fx(size / 8)} 0t${fx(size / 8)} 0t${fx(size / 8)} 0t${fx(size / 8)} 0t${fx(size / 8)} 0M${fx(size * 0.1)} ${fx(line + size * 0.06)}h${fx(size * 0.2)}M${fx(size * 0.55)} ${fx(line + size * 0.05)}h${fx(size * 0.3)}M${fx(size * 0.3)} ${fx(line + size * 0.11)}h${fx(size * 0.34)}" style="fill:none;stroke:#86abde;stroke-opacity:.8;stroke-width:${fx(size * 0.009)}"/>`
      ) +
      [0.27, 0.75]
        .map((x, i) =>
          el(
            `lighthouse-plash${i ? ' lighthouse-later' : ''}`,
            {
              left: `${fx(size * (x - 0.13))}px`,
              top: `${fx(line - size * 0.13)}px`,
              width: `${fx(size * 0.26)}px`,
              height: `${fx(size * 0.156)}px`,
            },
            `<svg viewBox="-50 -52 100 60">${plash()}</svg>`
          )
        )
        .join('')
  );
}

/** The moon over the sea with clouds sliding past it, filling a box of `w` x `h` px. */
export function moonAndClouds(w, h, seed = 5) {
  const r = seeded(seed);
  const m = Math.min(w, h);
  let clouds = '';
  for (const [x, y, s, way] of [
    [0.4, 0.62, 0.8, 1],
    [0.72, 0.36, 0.5, -1],
    [0.16, 0.9, 0.62, 1],
    [0.86, 0.84, 0.7, -1],
  ]) {
    const cw = m * s;
    clouds += sprite(
      'lighthouse-float',
      w * x - cw / 2,
      h * y - cw * 0.14,
      cw,
      cw * 0.28,
      '0 -24 100 28',
      nightCloud(r),
      { '--dx': `${fx(m * 0.2 * way)}px`, '--dy': '0px', ...timing(r, 9, 16) }
    );
  }
  return box(
    w,
    h,
    el('lighthouse-full', { background: 'linear-gradient(#060e1d, #1d3866)' }) +
      screen(
        `<defs>${harbourPaint()}</defs>${starDust(r, Math.round((w * h) / 700), () => [r() * w, r() * h], [0.8, 2.3], [0.3, 1])}<circle cx="${fx(w * 0.55)}" cy="${fx(h * 0.42)}" r="${fx(m * 0.75)}" style="fill:url(#lighthouse-moonhaze)"/>${put(SEA_MOON, w * 0.55, h * 0.42, m * 0.0019)}`
      ) +
      clouds,
    'lighthouse-cut'
  );
}

/** A buoy with a bell riding the swell, its green light winking, `size` px across. */
export function buoy(size) {
  const u = size / 104;
  return box(
    size,
    size,
    sprite(
      'lighthouse-swell',
      0,
      0,
      size,
      size,
      '-52 -86 104 104',
      `${BELL_BUOY}<circle class="lighthouse-green" cy="-68" r="13" style="fill:url(#lighthouse-green)"/><defs>${rad(
        'lighthouse-green',
        [
          [0, '#d8ffe4'],
          [0.35, '#45e07f', 0.8],
          [1, '#45e07f', 0],
        ]
      )}</defs>`
    ) +
      screen(
        `<path d="M${fx(size * 0.1)} ${fx(86 * u)}h${fx(size * 0.24)}M${fx(size * 0.62)} ${fx(85 * u)}h${fx(size * 0.28)}M${fx(size * 0.3)} ${fx(94 * u)}h${fx(size * 0.42)}" style="stroke:#86abde;stroke-opacity:.8;stroke-width:${fx(size * 0.012)}"/>`
      )
  );
}

/** A steamer with its lights on, `size` px across. */
export const steamer = (size) =>
  box(
    size,
    size,
    sprite('lighthouse-swell', 0, 0, size, size, '-56 -70 112 112', STEAMER) +
      sprite(
        '',
        0,
        0,
        size,
        size,
        '-56 -70 112 112',
        '<path d="M-52 3H-20M-8 3H34M-36 8H12M20 8H48M-18 13H26" style="stroke:#86abde;stroke-opacity:.8;stroke-width:1.300"/><path d="M-26 5.500H-6M2 10.500H20" style="stroke:#ffd978;stroke-opacity:.6;stroke-width:1.300"/>'
      )
  );

/** A rowing boat with a lantern on its bow, `size` px across. */
export const rowingBoat = (size) =>
  box(
    size,
    size,
    sprite('lighthouse-swell', 0, 0, size, size, '-54 -66 108 108', ROWING_BOAT) +
      sprite(
        '',
        0,
        0,
        size,
        size,
        '-54 -66 108 108',
        '<path d="M-50 8H-18M-4 9H40M-32 15H14M22 15H46" style="stroke:#86abde;stroke-opacity:.8;stroke-width:1.500"/>'
      )
  );

/** Moonlight on the sea, filling a box of `w` x `h` px. */
export function moonlitSea(w, h, seed = 7) {
  const r = seeded(seed);
  const m = Math.min(w, h);
  let out = el('lighthouse-full', {
    background: 'linear-gradient(#2a5288, #14305a 12%, #0c2040 50%, #060f1e)',
  });
  let still = '';
  for (let i = 0; i < 9; i++) {
    const t = (i + 1) / 10;
    still += `<path transform="translate(${fx(-r() * 40)} ${fx(h * t * t)})" d="${crests(r, w + 60, m * (0.08 + t * 0.2), m * (0.004 + t * 0.016))}" style="fill:none;stroke:#86abde;stroke-opacity:${fx(0.16 + t * 0.12)};stroke-width:${fx(1 + t * 1.2)}"/>`;
  }
  out += screen(still);
  for (let k = 0; k < 3; k++) {
    let d = '';
    for (let i = 0; i < 16; i++) {
      const t = r() ** 1.4;
      const y = h * (0.03 + t * 0.92);
      const n = m * (0.04 + t * 0.22) * between(r, 0.5, 1);
      const x = w / 2 + between(r, -1, 1) * m * (0.05 + t * 0.24);
      const q = 0.8 + t * 1.8;
      d += `M${fx(x - n / 2)} ${fx(y)}Q${fx(x)} ${fx(y - q)} ${fx(x + n / 2)} ${fx(y)}Q${fx(x)} ${fx(y + q)} ${fx(x - n / 2)} ${fx(y)}Z`;
    }
    out += el(
      'lighthouse-glitter lighthouse-full',
      { '--d': `${2.4 + k * 0.6}s`, '--delay': `${-k * 1.1}s` },
      screen(`<path d="${d}" style="fill:#e6efff;fill-opacity:.85"/>`)
    );
  }
  for (const t of [0.22, 0.5, 0.82])
    out += sprite(
      'lighthouse-float',
      -m * 0.2,
      h * t - m * 0.05,
      w + m * 0.4,
      m * 0.1,
      `0 ${fx(-m * 0.05)} ${fx(w + m * 0.4)} ${fx(m * 0.1)}`,
      `<path d="${crests(r, w + m * 0.4, m * (0.14 + t * 0.16), m * (0.01 + t * 0.012))}" style="fill:none;stroke:#a9c6f0;stroke-opacity:.6;stroke-width:${fx(1.3 + t * 1.4)}"/>`,
      {
        '--dx': `${fx(m * 0.16)}px`,
        '--dy': `${fx(m * 0.015)}px`,
        '--d': `${fx(5 + t * 4)}s`,
        '--delay': `${fx(-t * 5)}s`,
      }
    );
  return box(w, h, out, 'lighthouse-cut');
}

/** Rocks with the surf washing round them, filling a box of `w` x `h` px. */
export function rocks(w, h, seed = 9) {
  const r = seeded(seed);
  const m = Math.min(w, h);
  const top = [
    [-m * 0.1, h * 0.3],
    [w * 0.16, h * 0.2],
    [w * 0.34, h * 0.36],
    [w * 0.5, h * 0.3],
    [w * 0.66, h * 0.5],
    [w * 0.84, h * 0.62],
  ];
  const foot = [
    [-m * 0.1, h * 0.9],
    [w * 0.16, h * 0.86],
    [w * 0.34, h * 0.82],
    [w * 0.52, h * 0.76],
    [w * 0.7, h * 0.7],
    [w * 0.84, h * 0.63],
  ];
  let surf = '';
  for (let k = 0; k < 2; k++) {
    let d = '';
    for (let t = k * 0.03; t < 1; t += between(r, 0.025, 0.06)) {
      const [[x0, y0], [x1, y1]] = [along(foot, t), along(foot, Math.min(1, t + between(r, 0.03, 0.08)))];
      const [q, out] = [m * between(r, 0.006, 0.02), m * between(r, 0, 0.035)];
      const [mx, my] = [(x0 + x1) / 2, (y0 + y1) / 2 + out];
      d += `M${fx(x0)} ${fx(y0 + out)}Q${fx(mx)} ${fx(my - q)} ${fx(x1)} ${fx(y1 + out)}Q${fx(mx)} ${fx(my + q * 1.6)} ${fx(x0)} ${fx(y0 + out)}Z`;
      if (r() < 0.6)
        d += oval(mx + m * between(r, -0.04, 0.04), my + m * between(r, 0.02, 0.05), m * 0.006, m * 0.004);
    }
    surf += el(
      'lighthouse-surf lighthouse-full',
      { '--d': '4.6s', '--delay': `${-k * 2.3}s`, '--dy': `${fx(m * 0.02)}px` },
      screen(`<path d="${d}" style="fill:#dce9ff;fill-opacity:.75"/>`)
    );
  }
  return box(
    w,
    h,
    el('lighthouse-full', { background: `linear-gradient(#0c1c3a, #1d3866 62%, #1d4070 62.200%, #0a1a34)` }) +
      screen(
        `${starDust(r, Math.round((w * h) / 900), () => [r() * w, r() * h * 0.55], [0.8, 2.3], [0.3, 1])}${rockFace(r, top, foot, Math.round(8 + (w / m) * 5), 4, m * 1.6)}${seaRock(r, w * 0.9, h * 0.84, m * 0.24, m * 1.6)}`
      ) +
      surf,
    'lighthouse-cut'
  );
}

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

/** A row of small waves, w wide: little crests about `amp` high, one after another, `step` or so apart. */
function crests(r, w, step, amp) {
  let d = '';
  for (let x = 0; x < w; x += step * between(r, 0.8, 1.6)) {
    const len = step * between(r, 0.35, 0.6);
    d += `M${fx(x)} ${fx(amp)}q${fx(len / 2)} ${fx(-amp * 1.6)} ${fx(len)} 0`;
  }
  return d;
}

/** What the lighthouse, the house, the moon and the clouds are painted with. */
const harbourPaint = () =>
  // (the shade on a round tower: the moon is to its right)
  lin(
    'lighthouse-round',
    [
      [0, '#0a1430', 0.72],
      [0.34, '#0a1430', 0.4],
      [0.72, '#0a1430', 0.06],
      [0.9, '#0a1430', 0],
      [1, '#0a1430', 0.22],
    ],
    [0, 0, 1, 0]
  ) +
  lin(
    'lighthouse-cap',
    [
      [0, '#5c2226'],
      [0.6, '#b04a3e'],
      [1, '#7d3230'],
    ],
    [0, 0, 1, 0]
  ) +
  rad('lighthouse-lampglow', [
    [0, '#fff'],
    [0.4, '#fff3c0'],
    [1, '#ffd569'],
  ]) +
  rad(
    'lighthouse-moonface',
    [
      [0, '#ffffff'],
      [0.7, '#eaf1ff'],
      [1, '#c6d6f2'],
    ],
    0.55,
    0.45,
    0.6
  ) +
  rad('lighthouse-moonhaze', [
    [0, '#cfe0ff', 0.55],
    [0.18, '#cfe0ff', 0.34],
    [0.5, '#b4ccf6', 0.12],
    [1, '#b4ccf6', 0],
  ]) +
  lin('lighthouse-puff', [
    // (no star shows through it)
    [0, '#7b98c6'],
    [0.3, '#3a5480'],
    [1, '#1c2f54'],
  ]);

/** A full moon, 100 from its middle to its edge, about (0, 0). (Its page needs harbourPaint.) */
const SEA_MOON =
  '<circle r="100" style="fill:url(#lighthouse-moonface)"/><path d="M-62-38a24 20 0 1 0 48 0a24 20 0 1 0-48 0ZM-26-8a20 16 0 1 0 40 0a20 16 0 1 0-40 0ZM18 34a25 19 0 1 0 50 0a25 19 0 1 0-50 0ZM32-46a14 11 0 1 0 28 0a14 11 0 1 0-28 0ZM-58 34a15 12 0 1 0 30 0a15 12 0 1 0-30 0ZM-14 62a11 8 0 1 0 22 0a11 8 0 1 0-22 0Z" style="fill:#a9bfe4;fill-opacity:.55"/>';

/** A cloud lit from above by the moon, 100 wide, its flat foot at y = 0. (Its page needs harbourPaint.) */
function nightCloud(r) {
  let d = 'M8 0a4.500 4.500 0 0 1 0-9H92a4.500 4.500 0 0 1 0 9Z';
  for (let i = 0; i < 6; i++) {
    const x = 15 + i * 14 + between(r, -3, 3);
    const q = (1 - Math.abs(i - 2.5) / 4.6) * between(r, 10, 14.5);
    d += oval(x, -Math.max(4 + q * 0.62, q), q * 1.18, q); // (none hangs out below the foot)
  }
  return `<path d="${d}" style="fill:url(#lighthouse-puff)"/>`;
}

/** The lighthouse, standing on (0, 0): 200 up to its gallery, 262 to the tip of its rod, 40 across at its foot. Its lamp is at (0, -216). (Its page needs harbourPaint.) */
function lighthouseArt() {
  /** Half its width, y up. */
  const half = (y) => 20 - y * 0.04;
  /** A stripe of it from y0 up to y1, its edges bent as they are round a tower. */
  const stripe = (y0, y1, c) => {
    const [a, b, s0, s1] = [half(y0), half(y1), y0 / 45, y1 / 45];
    return `<path d="M${-a} ${-y0}Q0 ${fx(-y0 - s0)} ${a} ${-y0}L${b} ${-y1}Q0 ${fx(-y1 - s1)} ${-b} ${-y1}Z" style="fill:${c}"/>`;
  };
  /** A window at height y, lit or dark, with its sill. */
  const pane = (x, y, lit) =>
    `<path d="M${x - 2.4} ${-y}v-7a2.400 2.400 0 0 1 4.800 0v7Z" style="fill:${lit ? '#ffd978' : '#22304c'}"/><path d="M${x - 3.6} ${-y + 0.8}h7.200" style="stroke:#8fa0bb;stroke-width:1.600"/>`;
  return (
    // its foot, the tower with its red bands, and the shade round it
    `<path d="M-24 1L-22-7H22L24 1Z" style="fill:#aab6c8"/>${stripe(6, 190, '#f1f5fb')}${stripe(38, 80, '#cf4a3d')}${stripe(118, 160, '#cf4a3d')}` +
    `<path d="M${-half(6)}-6L${-half(190)}-190H${half(190)}L${half(6)}-6Z" style="fill:url(#lighthouse-round)"/><path d="M-24 1L-22-7H22L24 1Z" style="fill:url(#lighthouse-round)"/>` +
    `<path d="M${half(8) - 0.8}-8L${half(188) - 0.8}-188" style="stroke:#fff;stroke-opacity:.6;stroke-width:1.200"/>` +
    // the door, with a lamp over it, and the windows up the stairs
    '<path d="M-5.500 0V-15A5.500 5.500 0 0 1 5.500-15V0Z" style="fill:#5a3a30"/><path d="M-5.500 0V-15A5.500 5.500 0 0 1 5.500-15V0" style="fill:none;stroke:#8fa0bb;stroke-width:1.500"/><circle cx="3" cy="-9" r=".9" style="fill:#ffd978"/><circle cy="-25" r="1.800" style="fill:#fff0b8"/><path d="M-9 1H9M-11 3H11" style="stroke:#c3cede;stroke-width:1.600"/>' +
    pane(3, 58, true) +
    pane(-1, 98, true) +
    pane(2, 138, false) +
    pane(0, 172, true) +
    // the gallery: what holds it up, its floor and rails
    '<path d="M-12.500-190L-19-200H19L12.500-190Z" style="fill:#3b4a66"/><path d="M-21-202.500H21V-199H-21Z" style="fill:#5c6d8c"/><path d="M-21-199H21" style="stroke:#1a2438;stroke-width:1"/>' +
    '<path d="M-20-202.500V-213H20V-202.500M-20-208H20M-15-202.500V-213M-10-202.500V-213M10-202.500V-213M15-202.500V-213" style="fill:none;stroke:#7d90b2;stroke-width:1"/>' +
    // the lamp room: a big lens behind glass, a cap, and a rod
    '<path d="M-9.500-203V-228H9.500V-203Z" style="fill:url(#lighthouse-lampglow)"/><ellipse cy="-216" rx="4.500" ry="8.500" style="fill:#fff"/><path d="M-4.300-219H4.300M-4.500-216H4.500M-4.300-213H4.300" style="stroke:#f0c765;stroke-width:.8"/>' +
    '<path d="M-9.500-203V-228M-4.800-203V-228M4.800-203V-228M9.500-203V-228M-9.500-215.500H9.500" style="stroke:#26324a;stroke-width:1.100"/>' +
    '<path d="M-12.500-228H12.500L11-231C9-241 4-244.500 0-245C-4-244.500-9-241-11-231Z" style="fill:url(#lighthouse-cap)"/><path d="M-12.500-228H12.500" style="stroke:#3a1a1e;stroke-width:1.600"/><path d="M0-245V-262" style="stroke:#8fa0bb;stroke-width:1.300;stroke-linecap:round"/><circle cy="-248" r="2.400" style="fill:#c9a24c"/>'
  );
}

/** The keeper's house, standing on (0, 0), 100 across: whitewashed, its windows lit. (Its page needs harbourPaint.) */
const KEEPERS_HOUSE =
  '<path d="M20-66H34V-92H20Z" style="fill:#7d5148"/><path d="M27-66H34V-92H27Z" style="fill:#a56b5c"/><path d="M17.500-95H36.500V-90H17.500Z" style="fill:#c3cede"/>' +
  '<path d="M-46-44H46V0H-46Z" style="fill:#c3cfdf"/><path d="M-46-44H-8V0H-46Z" style="fill:#8f9cb4"/><path d="M-46-5H46V0H-46Z" style="fill:#5f6d86"/>' +
  '<path d="M-52-43L-31-76H33L53-43Z" style="fill:#a44a3c"/><path d="M-52-43L-31-76H-8L-22-43Z" style="fill:#702f30"/><path d="M-26-68H37M-32-59.500H43M-39-51.500H48" style="stroke:#4e2026;stroke-opacity:.5;stroke-width:1.600"/><path d="M-31-76H33" style="stroke:#e08a70;stroke-width:2;stroke-linecap:round"/><path d="M-52-43H53" style="stroke:#3a1a1e;stroke-opacity:.6;stroke-width:2.400"/>' +
  '<path d="M8 0V-28H24V0Z" style="fill:#3f5a7a"/><path d="M8 0V-28H24V0" style="fill:none;stroke:#eef3fa;stroke-width:2"/><circle cx="20.500" cy="-13" r="1.300" style="fill:#ffd978"/>' +
  '<path d="M-34-32H-16V-14H-34ZM30-32H42V-16H30Z" style="fill:#ffd978"/><path d="M-34-32H-16V-14H-34ZM30-32H42V-16H30ZM-25-32V-14M-34-23H-16M36-32V-16M30-24H42" style="fill:none;stroke:#eef3fa;stroke-width:1.800"/>';

/** A steamer on the horizon, lit up, 100 long: its waterline is y = 0. */
const STEAMER =
  '<path d="M-48-11H34L50-15L42 0H-41Z" style="fill:#0d1930"/><path d="M-44-5H45L42 0H-41Z" style="fill:#7a3038"/><path d="M-48-11H34L50-15" style="fill:none;stroke:#7f9cca;stroke-width:1.200"/>' +
  '<path d="M-30-11V-19H26V-11ZM-22-19V-26H16V-19Z" style="fill:#c3cfe4"/><path d="M8-26H16V-31H6Z" style="fill:#c3cfe4"/><path d="M-14-26V-40H-6V-26ZM-2-26V-39H5V-26Z" style="fill:#cf4a3d"/><path d="M-14-40H-6V-36H-14ZM-2-39H5V-35H-2Z" style="fill:#0d1930"/><path d="M28-11V-40M-34-11V-36" style="stroke:#5c6d8c;stroke-width:1.200"/>' +
  '<path d="M-26-15h.01M-20-15h.01M-14-15h.01M-8-15h.01M-2-15h.01M4-15h.01M10-15h.01M16-15h.01M22-15h.01M-17-22.500h.01M-10-22.500h.01M-3-22.500h.01M4-22.500h.01M11-22.500h.01" style="stroke:#ffd978;stroke-width:2.600;stroke-linecap:round"/><circle cx="28" cy="-41" r="1.800" style="fill:#fff6d6"/><circle cx="-34" cy="-37" r="1.600" style="fill:#ff6b5c"/>';

/** A buoy with a bell, floating at (0, 0), 44 across and 74 high; its light is at (0, -70). */
const BELL_BUOY =
  '<ellipse cy="1" rx="25" ry="4" style="fill:#06101f;fill-opacity:.7"/><path d="M-20-12H20L16 2Q0 6-16 2Z" style="fill:#cf4a3d"/><path d="M4-12H20L16 2Q10 4 4 4.400Z" style="fill:#f0705c"/><path d="M-21-15H21V-11H-21Z" style="fill:#eef3fa"/>' +
  '<path d="M-15-15L-5-60H5L15-15M-12-30L12-30M-9-44H9M-12-30L9-44M12-30L-9-44M-15-15L12-30M15-15L-12-30" style="fill:none;stroke:#cf4a3d;stroke-width:2.200;stroke-linejoin:round"/><path d="M-4.500-28Q-4.500-38 0-38T4.500-28H6V-26H-6V-28Z" style="fill:#e0b34f"/><path d="M-7-63H7V-59H-7Z" style="fill:#eef3fa"/><path d="M-3.500-63V-70a3.500 3.500 0 0 1 7 0V-63Z" style="fill:#3ddc84"/>';

/** A rowing boat, floating at (0, 0), 90 long, a lantern on its bow. */
const ROWING_BOAT =
  '<path d="M-44-15Q0-3 44-17L36-2Q0 7-33-1Z" style="fill:#5a3f36"/><path d="M-44-15Q0-3 44-17L42-12Q0 1-41-10Z" style="fill:#b98a5e"/><path d="M-24-9.500H-8M10-9.500H26" style="stroke:#8a6244;stroke-width:3"/><path d="M-14-14L18 3" style="stroke:#d9b48a;stroke-width:2;stroke-linecap:round"/><path d="M36-17V-30" style="stroke:#5a3f36;stroke-width:1.800"/><circle cx="36" cy="-32" r="4" style="fill:#ffd978"/><circle cx="36" cy="-32" r="9" style="fill:#ffd978;fill-opacity:.25"/>';

/** A dolphin in the middle of a leap to the right, 146 long, its middle at (0, 0), lit along its back by the moon. */
const DOLPHIN =
  '<path d="M-56 15C-64 9-74 7-83 10C-75 13-71 17-68 21C-71 28-76 34-79 41C-68 36-60 28-53 19Z" style="fill:#33506f"/><path d="M4-17C-1-25-8-31-16-34C-13-27-13-21-17-12Z" style="fill:#33506f"/>' +
  '<path d="M-57 17C-42-1-20-19 8-19C25-19 38-12 46-4C52-3 58-1 63 3Q65 5.500 61 6.500C56 8 51 8 47 8C36 16 16 15 0 11C-20 7-40 12-55 20Z" style="fill:#4a6f95"/>' +
  '<path d="M62 6.200C56 8 51 8 47 8C36 16 16 15 0 11C-18 7.500-36 11-50 17C-34 6-14 3 6 5C22 7 36 7 45 3.500C51 5.500 57 6 62 6.200Z" style="fill:#d3e4f4"/><path d="M22 8C19 19 11 26 1 29C5 21 6 14 7 7Z" style="fill:#33506f"/>' +
  '<path d="M-44 6C-28-10-10-17 8-17C22-17 33-12 41-6" style="fill:none;stroke:#cfe2fa;stroke-opacity:.85;stroke-width:1.800;stroke-linecap:round"/><circle cx="42" cy="0" r="1.700" style="fill:#0b1626"/><path d="M61 5Q53 5.600 47 3" style="fill:none;stroke:#22384f;stroke-width:1;stroke-linecap:round"/>';

/** The place t of the way along a line through points [[x, y]...] (0 to 1, an even share for each part of it). */
function along(pts, t) {
  const at = Math.min(t, 0.9999) * (pts.length - 1);
  const i = Math.floor(at);
  const [[x0, y0], [x1, y1]] = [pts[i], pts[i + 1]];
  return [x0 + (x1 - x0) * (at - i), y0 + (y1 - y0) * (at - i)];
}

/**
 * Rock, in faces that catch the moonlight or don't, between a top edge and a
 * foot (lines of points from left to right): n faces along, `rows` down. The
 * nearer to its right-hand end, the more of them are lit.
 */
function rockFace(r, top, foot, n, rows, M) {
  const tones = ['#0a1322', '#0e1a2d', '#13223a', '#1a2d4b', '#24395d', '#33507a'];
  const lots = tones.map(() => '');
  const grid = Array.from({ length: n + 1 }, (_, i) => {
    const [a, b] = [along(top, i / n), along(foot, i / n)];
    return Array.from({ length: rows + 1 }, (_, k) => {
      const v = k / rows;
      const loose = k && k < rows ? M * 0.018 : 0; // (its edges stay where they are)
      return [
        a[0] + (b[0] - a[0]) * v + between(r, -loose, loose),
        a[1] + (b[1] - a[1]) * v + between(r, -loose, loose) * 0.7,
      ];
    });
  });
  /** One face, `lit` from 0 (dark) to 1. */
  const face = (pts, lit) =>
    (lots[Math.max(0, Math.min(5, Math.round(lit * 5)))] +=
      `M${pts.map((p) => p.map(fx).join(' ')).join('L')}Z`);
  for (let i = 0; i < n; i++)
    for (let k = 0; k < rows; k++) {
      const [a, b, c, d] = [grid[i][k], grid[i + 1][k], grid[i + 1][k + 1], grid[i][k + 1]];
      const lit = 0.08 + 0.5 * ((i + 0.5) / n) ** 1.6 + (k ? 0 : 0.1) - (k === rows - 1 ? 0.08 : 0);
      if (r() < 0.5) {
        face([a, b, c], lit + between(r, 0, 0.32));
        face([a, c, d], lit + between(r, -0.2, 0.1));
      } else {
        face([a, b, d], lit + between(r, -0.2, 0.12));
        face([b, c, d], lit + between(r, -0.02, 0.3));
      }
    }
  return lots
    .map(
      (d, i) =>
        `<path d="${d}" style="fill:${tones[i]};stroke:${tones[i]};stroke-width:.7;stroke-linejoin:round"/>`
    )
    .join('');
}

/** A rock in the sea at (x, y), w wide, with the water white round its foot. */
function seaRock(r, x, y, w, M) {
  const h = w * between(r, 0.45, 0.75);
  const top = [
    [x - w / 2, y],
    [x - w * 0.3, y - h * 0.65],
    [x + w * between(r, -0.12, 0.05), y - h],
    [x + w * 0.3, y - h * 0.55],
    [x + w / 2, y],
  ];
  const foot = [
    [x - w / 2, y],
    [x - w * 0.2, y + w * 0.05],
    [x + w * 0.2, y + w * 0.05],
    [x + w / 2, y],
  ];
  return (
    rockFace(r, top, foot, 5, 2, M * 0.35) +
    `<path d="M${fx(x - w * 0.62)} ${fx(y + w * 0.02)}Q${fx(x - w * 0.3)} ${fx(y + w * 0.1)} ${fx(x)} ${fx(y + w * 0.06)}T${fx(x + w * 0.64)} ${fx(y + w * 0.01)}" style="fill:none;stroke:#cfe0ff;stroke-opacity:.6;stroke-width:${fx(M * 0.0045)};stroke-linecap:round"/>`
  );
}

/** Spray thrown up at (x, y), w wide, at t seconds, and a ring spreading on the water. */
function splash(r, x, y, w, t) {
  let drops = '';
  for (let i = 0; i < 11; i++) {
    const a = between(r, -72, 72);
    const far = between(r, 18, 46);
    const [dx, dy] = [Math.sin((a * Math.PI) / 180) * far, -Math.cos((a * Math.PI) / 180) * far];
    drops += `<circle cx="${fx(dx)}" cy="${fx(dy)}" r="${fx(between(r, 1.6, 4))}"/>`;
  }
  return (
    sprite(
      'lighthouse-ripple',
      x - w / 2,
      y - w * 0.12,
      w,
      w * 0.24,
      '-50 -12 100 24',
      '<ellipse rx="46" ry="9.500" style="fill:none;stroke:#dce9ff;stroke-width:3"/><ellipse rx="28" ry="5.500" style="fill:#dce9ff;fill-opacity:.4"/>',
      { '--t': `${t}s` }
    ) +
    sprite(
      'lighthouse-spray',
      x - w / 2,
      y - w * 0.55,
      w,
      w * 0.6,
      '-50 -52 100 57',
      `<g style="fill:#eaf3ff;fill-opacity:.9">${drops}<path d="M-20 3Q-15-20-9 1Q-3-34 2 1Q9-26 14 2Q18-10 22 3Z"/></g>`,
      { '--t': `${t}s` }
    )
  );
}

/** Spray thrown up by a dolphin, about (0, 0), 90 across. */
function plash() {
  const r = seeded(3);
  let drops = '';
  for (let i = 0; i < 11; i++) {
    const a = (between(r, -72, 72) * Math.PI) / 180;
    const far = between(r, 18, 46);
    drops += `<circle cx="${fx(Math.sin(a) * far)}" cy="${fx(-Math.cos(a) * far)}" r="${fx(between(r, 1.6, 4))}"/>`;
  }
  return `<g style="fill:#eaf3ff;fill-opacity:.9">${drops}<path d="M-20 3Q-15-20-9 1Q-3-34 2 1Q9-26 14 2Q18-10 22 3Z"/></g>`;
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
 * A <div> of a scene, as HTML (lighthouse.css places it absolutely). `cls`: its classes;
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
/** One of a list, at random. */
const pick = (r, list) => list[Math.floor(r() * list.length)];
/** An SVG as big as the scene, drawn in its pixels. */
const screen = (inner, cls = 'lighthouse-full') =>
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
/** An SVG in the scene's own pixels, but only its part from `top` down to `bottom`: the phone needn't keep a picture of the rest. */
const strip = (W, H, inner, top, bottom = H) => {
  const y = Math.max(0, Math.floor(top));
  const h = Math.ceil(bottom) - y;
  return `<svg style="position:absolute;left:0;top:${y}px;width:100%;height:${h}px" viewBox="0 ${y} ${fx(W)} ${h}" preserveAspectRatio="none">${inner}</svg>`;
};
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
  own(`<div class="lighthouse ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'radial-gradient(circle, #1c3764, #0a1424)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'lighthouse', name: { en: 'Lighthouse', es: 'Faro' }, draw: (s) => lighthouse(s) },
  {
    id: 'sea',
    name: { en: 'Moonlit sea', es: 'Mar a la luz de la luna' },
    fills: true,
    wide: true,
    draw: (w, h) => moonlitSea(w, h),
  },
  { id: 'house', name: { en: 'Keeper’s house', es: 'Casa del farero' }, draw: (s) => keepersHouse(s) },
  { id: 'dolphin', name: { en: 'Dolphin', es: 'Delfín' }, draw: (s) => dolphin(s) },
  {
    id: 'moon',
    name: { en: 'Moon and clouds', es: 'Luna y nubes' },
    fills: true,
    draw: (w, h) => moonAndClouds(w, h),
  },
  { id: 'buoy', name: { en: 'Bell buoy', es: 'Boya con campana' }, draw: (s) => buoy(s) },
  { id: 'steamer', name: { en: 'Steamer', es: 'Barco de vapor' }, draw: (s) => steamer(s) },
  {
    id: 'rocks',
    name: { en: 'Rocks and surf', es: 'Rocas y olas' },
    fills: true,
    draw: (w, h) => rocks(w, h),
  },
  { id: 'boat', name: { en: 'Rowing boat', es: 'Barca de remos' }, draw: (s) => rowingBoat(s) },
];
