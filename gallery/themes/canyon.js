/*! Canyon, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A red-rock canyon as the sun sets at its far end: walls stepping away into
// the haze, buttes on the plain beyond, a river catching the sky, a waterfall,
// a ram on its ledge and hawks turning on the last warm air. It's all SVG,
// moved by CSS.
//
// To use it in a project of your own, copy this file and canyon.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="canyon.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, ram } from './canyon.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = ram(200); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, ram, yucca, sunsetCanyon, waterfall, hawk,
// layersOfRock, rockArch, flock, juniper, eveningClouds, boulders.
//
// (Where a style has `--dots` in it, that does nothing by itself. It tells js/slim.js, in Lettersphere's
// repo, what it can make smaller for a phone with little memory.)

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(78), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="canyon canyon-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Canyon: looking down a red-rock canyon as the sun sets at its far end:
 * walls stepping away into the haze, buttes on the plain beyond, a river
 * catching the sky, a waterfall coming down from ledge to ledge, hawks turning on
 * the last warm air.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const hz = H * 0.46; // the horizon
  const sun = [W * 0.51, hz - M * 0.018];
  layout.canyon = { sun, river: [], edges: [] };
  let sky =
    '<defs>' +
    `<radialGradient id="canyon-set" cx="${fx(sun[0])}" cy="${fx(sun[1])}" r="${fx(Math.max(W, H) * 0.6)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff0b8" stop-opacity=".95"/><stop offset=".16" stop-color="#ffc56e" stop-opacity=".6"/><stop offset=".5" stop-color="#ff8a5a" stop-opacity=".2"/><stop offset="1" stop-color="#ff8a5a" stop-opacity="0"/></radialGradient>` +
    '<linearGradient id="canyon-deep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a1640" stop-opacity="0"/><stop offset=".35" stop-color="#3a1640" stop-opacity=".12"/><stop offset="1" stop-color="#2c1038" stop-opacity=".8"/></linearGradient>' +
    `<linearGradient id="canyon-floor2" x1="0" y1="${fx(hz)}" x2="0" y2="${fx(H)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#c95a5c"/><stop offset=".25" stop-color="#8a3352"/><stop offset="1" stop-color="#351536"/></linearGradient>` +
    `<linearGradient id="canyon-river" x1="0" y1="${fx(hz)}" x2="0" y2="${fx(H)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffe1a6"/><stop offset=".22" stop-color="#ff9f73"/><stop offset=".5" stop-color="#5fb7b0"/><stop offset="1" stop-color="#1c7484"/></linearGradient>` +
    '</defs>';
  // the first stars, high up
  for (let i = 0; i < Math.round(26 + (W / M) * 12); i++) {
    sky += `<circle cx="${fx(r() * W)}" cy="${fx(r() * hz * 0.5)}" r="${fx(between(r, 0.4, 1.1))}" style="fill:#fff;fill-opacity:${fx(between(r, 0.2, 0.7))}"/>`;
  }
  // the sun going down, rays fanning out from it, streaks of cloud
  sky += `<rect width="${fx(W)}" height="${fx(H)}" style="fill:url(#canyon-set)"/>`;
  let rays = '';
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI * between(r, 0.08, 0.92);
    const spread = between(r, 0.03, 0.07);
    const far = Math.max(W, H) * 1.2;
    rays += `<path d="M${fx(sun[0])} ${fx(sun[1])}L${fx(sun[0] + Math.cos(a) * far)} ${fx(sun[1] + Math.sin(a) * far)}L${fx(sun[0] + Math.cos(a + spread) * far)} ${fx(sun[1] + Math.sin(a + spread) * far)}Z"/>`;
  }
  sky += `<circle cx="${fx(sun[0])}" cy="${fx(sun[1])}" r="${fx(M * 0.088)}" style="fill:#fff6d0"/>`;
  for (let i = 0; i < 9; i++) {
    const w = M * between(r, 0.2, 0.55);
    sky += cloudStreak(r() * W, hz * between(r, 0.18, 0.82), w, w * between(r, 0.03, 0.05));
  }
  // the plain beyond the canyon's mouth: buttes one behind another, and an arch
  {
    const n = Math.round(5 + (W / M) * 3);
    for (let i = 0; i < n; i++) {
      const x = W * (0.3 + 0.4 * ((i + between(r, 0.1, 0.9)) / n));
      const w = M * between(r, 0.05, 0.11);
      sky += butte(x, hz + 2, w, w * between(r, 0.5, 1.1), '#c85f78', '#ee8e6e', x < sun[0] ? 1 : -1);
    }
    for (const [xf, wf, hf] of [
      [0.36, 0.13, 0.11],
      [0.445, 0.05, 0.13],
      [0.6, 0.15, 0.13],
      [0.67, 0.045, 0.1],
    ]) {
      sky += butte(xf * W, hz + 3, wf * M, hf * M, '#9e3d5e', '#e2714f', xf * W < sun[0] ? 1 : -1);
    }
    // (the arch: a wall of rock with the sky showing through it)
    const ax = W * 0.405;
    const aw = M * 0.075;
    const ah = M * 0.07;
    sky += `<path fill-rule="evenodd" d="M${fx(ax - aw * 0.7)} ${fx(hz + 3)}L${fx(ax - aw * 0.5)} ${fx(hz - ah * 0.8)}L${fx(ax - aw * 0.3)} ${fx(hz - ah)}H${fx(ax + aw * 0.4)}L${fx(ax + aw * 0.55)} ${fx(hz - ah * 0.7)}L${fx(ax + aw * 0.7)} ${fx(hz + 3)}ZM${fx(ax - aw * 0.25)} ${fx(hz + 3)}V${fx(hz - ah * 0.35)}A${fx(aw * 0.25)} ${fx(ah * 0.35)} 0 0 1 ${fx(ax + aw * 0.25)} ${fx(hz - ah * 0.35)}V${fx(hz + 3)}Z" style="fill:#9e3d5e"/>`;
  }
  // The walls, far to near: [left or right, rim, foot (each: distance from
  // that edge as a part of the width, y as a part of the height), steps, depth]
  const walls = [
    [1, [0.33, 0.405], [0.44, 0.6], 2, 1],
    [-1, [0.35, 0.375], [0.45, 0.585], 2, 1],
    [1, [0.2, 0.33], [0.38, 0.8], 3, 0.5],
    [-1, [0.22, 0.385], [0.36, 0.765], 3, 0.5],
    [1, [0.09, 0.2], [0.3, 1.03], 4, 0],
    [-1, [0.075, 0.295], [0.27, 1.03], 4, 0],
  ].map(([dir, rim, foot, steps, depth], i) =>
    canyonWall(
      r,
      i,
      W,
      H,
      M,
      dir,
      [rim[0] * W, rim[1] * H],
      [foot[0] * W, foot[1] * H],
      steps,
      depth,
      i === 4 ? 1 : 0
    )
  );
  layout.canyon.edges = walls.map((wall) => wall.prof);
  const perch = walls[4].prof.slice(1, 3); // the ledge the ram stands on
  // the river winding down the floor towards us: [x, y, half its width], far to near
  const course = [
    [0.522, hz, 0.0008],
    [0.515, hz + (H - hz) * 0.05, 0.005],
    [0.47, hz + (H - hz) * 0.2, 0.022],
    [0.55, hz + (H - hz) * 0.42, 0.05],
    [0.45, hz + (H - hz) * 0.7, 0.1],
    [0.52, H * 1.04, 0.17],
  ].map(([xf, y, half]) => [xf * W, y, half * M]);
  layout.canyon.river = course;
  // Water coming over the rim of the middle wall on the right, and down it from ledge to ledge: where
  // each fall is, from the top one down, the water on the way to it, and the stream that runs from the
  // pool under the last to the river.
  const cliffs = walls[3].prof;
  const cascade = [0, 2, 4].map((i, k) => {
    // (one fall: over the edge of the cliff that begins at point i of the wall)
    const [lip, base] = [cliffs[i], cliffs[i + 1]];
    const w = M * [0.024, 0.031, 0.04][k];
    // (from the foot of the fall above, or along the rim)
    const from = i ? [cliffs[i - 1][0] + M * 0.02, cliffs[i - 1][1]] : [W + 8, lip[1] - M * 0.012];
    return {
      ...{ w, from, lip, x: lip[0] + w * 0.3, top: lip[1] - M * 0.007 },
      foot: base[1] + M * (k < 2 ? 0.002 : 0.012),
    };
  });
  const falls = cascade[2];
  const mouth = falls.foot + M * 0.055;
  const [mx] = riverAt(course, mouth);
  const stream = `M${fx(falls.x - M * 0.014)} ${fx(falls.foot)}C${fx(falls.x - M * 0.02)} ${fx(mouth - M * 0.014)} ${fx(mx + M * 0.1)} ${fx(mouth - M * 0.018)} ${fx(mx)} ${fx(mouth - M * 0.012)}V${fx(mouth + M * 0.016)}C${fx(mx + M * 0.12)} ${fx(mouth + M * 0.006)} ${fx(falls.x + M * 0.01)} ${fx(mouth + M * 0.014)} ${fx(falls.x + M * 0.022)} ${fx(falls.foot)}Z`;
  // boulders along the floor, the furthest first
  const boulders = [];
  for (let i = 0; i < 30; i++) {
    const t = between(r, 0.1, 1);
    const y = hz + (H - hz) * t;
    const x = W * between(r, 0.2, 0.8);
    const q = M * (0.005 + t * 0.015) * between(r, 0.6, 1.25);
    // (they keep to the banks, and out of the stream)
    const [mid, half] = riverAt(course, y);
    if (Math.abs(x - mid) < half * 1.25 + M * 0.035 + q * 1.6) continue;
    if (x > mid && x < falls.x + M * 0.07 && Math.abs(y - mouth + M * 0.02) < M * 0.05) continue;
    boulders.push([x, y, q, i % 3]);
  }
  boulders.sort((p, q) => p[1] - q[1]);
  const land =
    `<rect y="${fx(hz)}" width="${fx(W)}" height="${fx(H - hz)}" style="fill:url(#canyon-floor2)"/>` +
    riverPicture(course, M, stream) +
    boulders.map((spot) => boulder(...spot)).join('') +
    walls
      .map((wall, i) => {
        // (one wall)
        if (i !== 3) return wall.svg;
        // (the water on the rim and the ledges goes on this one, behind the nearer walls)
        const wet = cascade
          .map(
            ({ from, lip }) =>
              `M${fx(from[0])} ${fx(from[1] - M * 0.003)}L${fx(lip[0])} ${fx(lip[1] - M * 0.003)}`
          )
          .join('');
        return `${wall.svg}<path d="${wet}" style="fill:none;stroke:#58a9ad;stroke-width:${fx(M * 0.009)};stroke-linecap:round"/><path d="${wet}" style="fill:none;stroke:#cfeeea;stroke-opacity:.8;stroke-width:${fx(M * 0.003)};stroke-linecap:round"/>`;
      })
      .join('') +
    // on the near rims, dark against the sky: a twisted juniper and a yucca in flower
    put(JUNIPER, W * 0.968, H * 0.295 - M * 0.009, M * 0.00125) +
    put(YUCCA, W * 0.045, H * 0.2 - M * 0.006, M * 0.00135) +
    // the pool the falls land in
    `<ellipse cx="${fx(falls.x)}" cy="${fx(falls.foot + M * 0.004)}" rx="${fx(M * 0.058)}" ry="${fx(M * 0.014)}" style="fill:url(#canyon-river)"/><ellipse cx="${fx(falls.x)}" cy="${fx(falls.foot + M * 0.002)}" rx="${fx(M * 0.036)}" ry="${fx(M * 0.007)}" style="fill:#d6f0ec;fill-opacity:.7"/>`;
  let h =
    el('canyon-glow', {
      background: `linear-gradient(#24163f, #4b2466 ${fx((hz / H) * 28)}%, #a03870 ${fx((hz / H) * 62)}%, #ef6f43 ${fx((hz / H) * 88)}%, #ffc873 ${fx((hz / H) * 100)}%, #6b2a4c)`,
    }) +
    screen(sky) +
    screen(`<g style="fill:#ffe9b0;fill-opacity:.09">${rays}</g>`, 'canyon-full canyon-shafts');
  // the sun's glow, breathing
  h += el('canyon-sunglow', {
    left: `${fx(sun[0])}px`,
    top: `${fx(sun[1])}px`,
    width: `${fx(M * 0.5)}px`,
    height: `${fx(M * 0.5)}px`,
  });
  // clouds sliding across the evening
  for (let i = 0; i < 3; i++) {
    const cw = between(r, 30, 52);
    h += el(
      'canyon-shape canyon-float',
      {
        left: `${fx(between(r, -5, 75))}%`,
        top: `${fx(between(r, 5, (hz / H) * 70))}%`,
        width: `${fx(cw)}cqmin`,
        height: `${fx(cw * 0.14)}cqmin`,
        '--dx': `${fx(between(r, 10, 20) * (i % 2 ? -1 : 1))}cqmin`,
        '--dy': '0cqmin',
        '--d': `${fx(between(r, 40, 70))}s`,
        '--delay': `${fx(-r() * 60)}s`,
      },
      `<svg viewBox="0 0 100 14" preserveAspectRatio="none">${cloudStreak(50, 6, 96, 4.2)}</svg>`
    );
  }
  h += '<div class="canyon-full canyon-beyond"></div>'; // (the win's blaze goes here, behind the walls)
  h += stays(screen(land));
  // the falls: the water itself (streaks sliding down inside a narrow window) and the mist where it lands
  {
    let streaks = '';
    for (let i = 0; i < 30; i++)
      streaks += `<rect x="${fx(between(r, 0, 37))}" y="${fx(i * 6.6)}" width="${fx(between(r, 1.2, 3.4))}" height="${fx(between(r, 12, 34))}" rx="1"/>`;
    const water = `<g style="fill:#fff;fill-opacity:.75">${streaks}${streaks.replace(/y="([\d.]+)"/g, (m, v) => `y="${fx(+v - 200)}"`)}</g>`;
    cascade.forEach(({ x, w, top, foot }, i) => {
      // (one fall, and a little mist where it lands on a ledge)
      h += el(
        'canyon-falls',
        {
          left: `${fx(x - w / 2)}px`,
          top: `${fx(top)}px`,
          width: `${fx(w)}px`,
          height: `${fx(foot - top)}px`,
        },
        `<svg viewBox="0 0 40 200" preserveAspectRatio="none" style="--d:${fx(Math.min(1.8, Math.max(0.9, (foot - top) / (M * 0.17))))}s">${water}</svg>`
      );
      if (i > 1) return;
      const s = w * 2.6;
      h += el('canyon-halo', {
        left: `${fx(x - s * 0.55)}px`,
        top: `${fx(foot - s * 0.5)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s * 0.66)}px`,
        background:
          'radial-gradient(closest-side, rgba(255, 255, 255, .7), rgba(255, 224, 208, .22) 55%, transparent)',
        '--d': '2.1s',
        '--delay': `${-i}s`,
      });
    });
    const { x, foot } = falls;
    for (let i = 0; i < 3; i++) {
      const s = M * [0.13, 0.08, 0.07][i];
      h += el('canyon-halo', {
        left: `${fx(x + M * [0, -0.034, 0.036][i] - s / 2)}px`,
        top: `${fx(foot - s * [0.42, 0.5, 0.46][i])}px`,
        width: `${fx(s)}px`,
        height: `${fx(s * 0.72)}px`,
        background:
          'radial-gradient(closest-side, rgba(255, 255, 255, .62), rgba(255, 224, 208, .24) 55%, transparent)',
        '--d': `${[2.4, 1.7, 2][i]}s`,
        '--delay': `${-i * 0.7}s`,
      });
    }
  }
  // the ram on its ledge, its head up and down now and then
  {
    const k = M * 0.0021;
    const [[x0, y0], [x1, y1]] = perch;
    const x = x0 + Math.max(M * 0.03, (x1 - x0) * 0.42);
    const y = y0 + (y1 - y0) * 0.5;
    /** A piece of it, in its own box of 60 x 56 units about where it stands. */
    const piece = (cls, inner) => sprite(cls, x - 24 * k, y - 52 * k, 60 * k, 56 * k, '-24 -52 60 56', inner);
    h += piece('canyon-shape', RAM.body) + piece('canyon-graze', RAM.head);
  }
  // light dancing on the river
  for (let i = 0; i < 12; i++) {
    const river = layout.canyon.river;
    const k = 1 + Math.floor(r() * (river.length - 1));
    const t = r();
    const x = river[k - 1][0] + (river[k][0] - river[k - 1][0]) * t;
    const y = river[k - 1][1] + (river[k][1] - river[k - 1][1]) * t;
    const half = river[k - 1][2] + (river[k][2] - river[k - 1][2]) * t;
    if (y > H) continue;
    // (never wider than the river is there)
    const s = Math.min(between(r, 0.7, 1.5), (half / M) * 50);
    h += el('canyon-shape canyon-twinkle', {
      left: `${fx(x + between(r, -0.7, 0.7) * half - s * M * 0.012)}px`,
      top: `${fx(y)}px`,
      width: `${fx(s * 2.4)}cqmin`,
      height: `${fx(s * 0.5)}cqmin`,
      'border-radius': '50%',
      background: '#fff3d0',
      '--d': `${fx(between(r, 1.8, 3.6))}s`,
      '--delay': `${fx(-r() * 4)}s`,
    });
  }
  // a few stars coming out, twinkling
  for (let i = 0; i < 7; i++) {
    const s = between(r, 0.5, 0.9);
    h += el('canyon-shape canyon-twinkle', {
      left: `${fx(between(r, 3, 97))}%`,
      top: `${fx(between(r, 2, (hz / H) * 38))}%`,
      width: `${fx(s)}cqmin`,
      height: `${fx(s)}cqmin`,
      'border-radius': '50%',
      background: '#fff',
      '--d': `${fx(between(r, 2.4, 5))}s`,
      '--delay': `${fx(-r() * 5)}s`,
    });
  }
  // hawks wheeling over the canyon: across and back while rising and
  // falling, the two out of step, which takes them round in a ring
  for (let i = 0; i < 2; i++) {
    const s = M * (0.085 - i * 0.025);
    const d = between(r, 9, 13);
    h += el(
      'canyon-wheel',
      {
        left: `${fx(W * (0.3 + i * 0.32) - s / 2)}px`,
        top: `${fx(H * (0.17 + i * 0.09))}px`,
        width: `${fx(s)}px`,
        height: `${fx(s * 0.4)}px`,
        '--dx': `${fx(M * (0.16 - i * 0.05))}px`,
        '--d': `${fx(d)}s`,
        '--delay': `${fx(-r() * d)}s`,
      },
      `<div class="canyon-wheel2" style="--dy:${fx(M * (0.05 - i * 0.015))}px;--d:${fx(d)}s;--delay:${fx(-r() * d - d / 2)}s">${HAWK}</div>`
    );
  }
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The last of the
 * sun blazes up at the canyon's end, its light runs down the walls towards us,
 * the river glitters, and a flock rises off the rims.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.canyon-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 3);
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
  // The win's pieces come in lots, as some go behind things in the scene. These
  // are the places of the first ones; what's left goes on top of it all.
  const places = ['.canyon-beyond'];
  const layers = drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight).map((lot, i) => {
    // (one lot, in a layer of its own at its place)
    const layer = document.createElement('div');
    layer.className = 'canyon-win';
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
 * Win: the last of the sun blazes up at the canyon's end and its light runs
 * down the walls towards us, the river glitters, and a flock rises off the rims
 * (the hawks wheel faster, the falls run harder).
 */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  const { sun, river, edges } = layout.canyon;
  // the blaze, behind the walls: a glow, and rays that open out
  let rays = '';
  for (let i = 0; i < 15; i++) {
    const a = -Math.PI * ((i + between(r, 0.2, 0.8)) / 15);
    const half = between(r, 0.02, 0.05);
    rays += `M0 0L${fx(Math.cos(a - half) * 100)} ${fx(Math.sin(a - half) * 100)}L${fx(Math.cos(a + half) * 100)} ${fx(Math.sin(a + half) * 100)}Z`;
  }
  const blaze = sunburst(
    sun,
    Math.max(W, H) * 0.75,
    'radial-gradient(closest-side, #fff8dc 5%, rgba(255, 226, 150, 0.85) 12%, rgba(255, 170, 90, 0.4) 34%, rgba(255, 140, 90, 0.12) 70%, transparent)',
    rays,
    [
      [0, '#fff0bd', 0.75],
      [0.55, '#ffd58a', 0.24],
      [1, '#ffd58a', 0],
    ]
  );
  // the light on the walls' edges, the furthest first
  let h = '';
  edges.forEach((prof, i) => {
    const near = Math.floor(i / 2); // (0 the furthest walls, 2 the nearest)
    const w = M * [0.006, 0.009, 0.013][near];
    const d = `M${prof.map(([x, y]) => `${fx(x)} ${fx(y)}`).join('L')}`;
    const [xs, ys] = [0, 1].map((k) => prof.map((p) => p[k]));
    const [x, y] = [Math.min(...xs) - w * 2, Math.min(...ys) - w * 2];
    const box = [x, y, Math.max(...xs) - x + w * 2, Math.min(H, Math.max(...ys)) - y + w * 2].map(fx);
    /** The line again, this wide. */
    const line = (color, o, wide) =>
      `<path d="${d}" style="fill:none;stroke:${color};stroke-opacity:${o};stroke-width:${fx(wide)};stroke-linejoin:round;stroke-linecap:round"/>`;
    for (const [start, o] of [
      [0, 1],
      [1.7, 0.8],
    ])
      h += sprite(
        'canyon-lit',
        ...box,
        box.join(' '),
        line('#ffb35c', 0.4, w * 2.6) + line('#fff3c4', 1, w),
        {
          '--t': `${fx(start + near * 0.45 + 0.25)}s`,
          '--o': o,
          '--dur': '1.1s',
        }
      );
  });
  for (let i = 0; i < 34 && river.length > 1; i++) {
    const k = 1 + Math.floor(r() * (river.length - 1));
    const t = r();
    const x = river[k - 1][0] + (river[k][0] - river[k - 1][0]) * t;
    const y = Math.min(H * 0.99, river[k - 1][1] + (river[k][1] - river[k - 1][1]) * t);
    const half = river[k - 1][2] + (river[k][2] - river[k - 1][2]) * t;
    const s = M * between(r, 0.012, 0.03);
    h += el('canyon-glint', {
      left: `${fx(x + between(r, -0.8, 0.8) * half - s / 2)}px`,
      top: `${fx(y - s / 2)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--t': `${fx(0.3 + r() * 2.7)}s`,
    });
  }
  for (let i = 0; i < 22; i++) {
    const s = between(r, 3, 6);
    h += el(
      'canyon-gust',
      {
        top: `${fx(between(r, 12, 60))}%`,
        width: `${fx(s)}cqmin`,
        height: `${fx(s * 0.4)}cqmin`,
        '--dy': `${fx(between(r, -34, -4))}cqh`,
        '--t': `${fx(r() * 1.8)}s`,
        '--d': `${fx(between(r, 1.7, 2.7))}s`,
      },
      `<div class="canyon-flapwing" style="--sd:${fx(between(r, 0.14, 0.22))}s">${SWIFT}</div>`
    );
  }
  return [blaze, h];
}

// ---------------- one thing at a time ----------------

/** A bighorn ram on its rock, `size` px across, its head up and down now and then. */
export function ram(size) {
  /** A piece of it, in its place. */
  const piece = (cls, inner) => sprite(cls, 0, 0, size, size, '-29 -56 66 66', inner);
  return box(
    size,
    size,
    piece(
      'canyon-shape',
      '<path d="M-26 9L-24 0L-14 -2.4L10 -2L23 1L27 9Z" style="fill:#7d2f4b"/><path d="M-24 0L-14 -2.4L10 -2L23 1L8 3.6L-10 3Z" style="fill:#c56a5c"/>'
    ) +
      piece('canyon-shape', RAM.body) +
      piece('canyon-graze', RAM.head)
  ).replace('canyon-graze" style="', 'canyon-graze" style="transform-origin:67% 40%;');
}

/** A yucca in flower, `size` px tall. */
export const yucca = (size) => box(size, size, screen(put(YUCCA, size / 2, size * 0.96, size * 0.0092)));

/** A canyon at sunset, filling a box of `w` x `h` px. Another `seed` lays its rock another way. */
export function sunsetCanyon(w, h, seed = 12) {
  const r = seeded(seed);
  const m = Math.min(w, h);
  const hz = h * 0.52;
  const [sx, sy] = [w * 0.5, hz - m * 0.05];
  const tall = h > w;
  const walls = [
    [1, [tall ? 0.24 : 0.27, 0.4], [0.4, 0.7], 2, 0.75],
    [-1, [tall ? 0.22 : 0.29, 0.36], [0.42, 0.68], 2, 0.75],
    [1, [0.1, 0.2], [0.33, 1.05], 3, 0],
    [-1, [0.09, 0.28], [0.32, 1.05], 3, 0],
  ].map(([dir, rim, foot, steps, depth], i) =>
    canyonWall(r, i, w, h, m, dir, [rim[0] * w, rim[1] * h], [foot[0] * w, foot[1] * h], steps, depth)
  );
  const course = [
    [0.53, hz, 0.0015],
    [0.515, hz + (h - hz) * 0.07, 0.009],
    [0.46, hz + (h - hz) * 0.3, 0.035],
    [0.54, hz + (h - hz) * 0.62, 0.075],
    [0.48, h * 1.06, 0.15],
  ].map(([x, y, half]) => [x * w, y, half * m]);
  return box(
    w,
    h,
    el('canyon-glow', {
      background: `radial-gradient(circle at ${fx(sx)}px ${fx(sy)}px, rgba(255, 240, 184, 0.95), rgba(255, 170, 100, 0.5) ${fx(m * 0.35)}px, transparent ${fx(m * 0.9)}px), linear-gradient(#24163f, #6a2c6c ${fx(tall ? 22 : 20)}%, #c24a63 38%, #ef6f43 47%, #ffc873 52%)`,
    }) +
      screen(
        `<defs>${lin('canyon-deep', [
          [0, '#3a1640', 0],
          [0.35, '#3a1640', 0.12],
          [1, '#2c1038', 0.8],
        ])}<linearGradient id="canyon-river" x1="0" y1="${fx(hz)}" x2="0" y2="${fx(h)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffe1a6"/><stop offset=".24" stop-color="#ff9f73"/><stop offset=".6" stop-color="#5fb7b0"/><stop offset="1" stop-color="#1c7484"/></linearGradient>${lin(
          'canyon-ground',
          [
            [0, '#c95a5c'],
            [0.3, '#8a3352'],
            [1, '#351536'],
          ]
        )}</defs>` +
          `<circle cx="${fx(sx)}" cy="${fx(sy)}" r="${fx(m * 0.13)}" style="fill:#fff6d0"/>` +
          cloudStreak(w * 0.24, h * 0.17, m * 0.5, m * 0.017) +
          cloudStreak(w * 0.72, h * 0.11, m * 0.4, m * 0.014) +
          cloudStreak(w * 0.62, h * 0.27, m * 0.6, m * 0.018) +
          [
            [-0.24, 0.2, 0.2],
            [0.27, 0.17, 0.23],
            [-0.09, 0.08, 0.17],
            [0.12, 0.07, 0.12],
          ]
            .map(([x, bw, bh]) =>
              butte(w * 0.5 + x * m, hz + 2, bw * m, bh * m, '#9e3d5e', '#e2714f', x < 0 ? 1 : -1)
            )
            .join('') +
          `<rect y="${fx(hz)}" width="${fx(w)}" height="${fx(h - hz)}" style="fill:url(#canyon-ground)"/>` +
          riverPicture(course, m) +
          walls.map((wall) => wall.svg).join('')
      ),
    'canyon-cut'
  );
}

/** A waterfall pouring down a cliff into its pool, `size` px across. */
export function waterfall(size) {
  const r = seeded(6);
  const s = size / 100;
  let streaks = '';
  for (let i = 0; i < 34; i++)
    streaks += `<rect x="${fx(between(r, 0, 37))}" y="${fx(i * 5.8)}" width="${fx(between(r, 1.2, 3.4))}" height="${fx(between(r, 12, 34))}" rx="1"/>`;
  let mist = '';
  for (const [x, q, d] of [
    [50, 46, 2.4],
    [36, 26, 1.7],
    [64, 24, 2],
  ])
    mist += el('canyon-halo', {
      left: `${fx((x - q / 2) * s)}px`,
      top: `${fx((86 - q * 0.44) * s)}px`,
      width: `${fx(q * s)}px`,
      height: `${fx(q * 0.7 * s)}px`,
      background:
        'radial-gradient(closest-side, rgba(255, 255, 255, .7), rgba(255, 224, 208, .26) 55%, transparent)',
      '--d': `${d}s`,
    });
  let bands = '';
  for (let y = 6; y < 90;) {
    const t = between(r, 3, 9);
    bands += `<rect y="${fx(y)}" width="100" height="${fx(t + 0.4)}" style="fill:${pick(r, STRATA)}"/>`;
    y += t;
  }
  return box(
    size,
    size,
    `<svg class="canyon-whole" viewBox="0 0 100 100"><defs><clipPath id="canyon-cliff"><path d="M10 12L24 7L42 9L58 7.6L79 10L90 8L93 30L90 52L94 88H6L9 60L6 38Z"/></clipPath>${lin(
      'canyon-shade',
      [
        [0, '#3a1640', 0],
        [1, '#2c1038', 0.7],
      ]
    )}</defs>` +
      `<ellipse cx="50" cy="89" rx="47" ry="8" style="fill:#3a1640;fill-opacity:.4"/><g clip-path="url(#canyon-cliff)">${bands}<rect width="100" height="100" style="fill:url(#canyon-shade)"/><path d="M22 16l-1 9 1.6 8-1.2 10M80 18l1 11-1.4 9 1 9M14 48l1 9-1 9M86 60l-1 9 1 9" style="fill:none;stroke:#4a1a34;stroke-opacity:.45;stroke-width:.8"/></g>` +
      '<path d="M10 12L24 7L42 9L58 7.6L79 10L90 8" style="fill:none;stroke:#ffd28a;stroke-width:1.2;stroke-linejoin:round"/><ellipse cx="50" cy="88" rx="36" ry="7" style="fill:#4a9ba0"/><ellipse cx="50" cy="87" rx="23" ry="3.8" style="fill:#d6f0ec;fill-opacity:.7"/></svg>' +
      el(
        'canyon-falls',
        {
          left: '37%',
          top: '7.6%',
          width: '26%',
          height: '79%',
          'border-radius': `${fx(size * 0.05)}px ${fx(size * 0.05)}px 0 0`,
        },
        `<svg viewBox="0 0 40 200" preserveAspectRatio="none" style="--d:1.5s"><g style="fill:#fff;fill-opacity:.75">${streaks}${streaks.replace(/y="([\d.]+)"/g, (_, v) => `y="${fx(+v - 200)}"`)}</g></svg>`
      ) +
      mist
  );
}

/** A hawk wheeling on the warm air, in a box `size` px across. */
export const hawk = (size) =>
  box(
    size,
    size,
    el(
      'canyon-wheel',
      {
        left: '18%',
        top: '37%',
        width: '64%',
        height: '25.6%',
        '--dx': `${fx(size * 0.12)}px`,
        '--d': '3.6s',
      },
      `<div class="canyon-wheel2" style="--dy:${fx(size * 0.07)}px;--d:3.6s;--delay:-1.8s">${HAWK}</div>`
    )
  );

/** A wall of sandstone, layer on layer, filling a box of `w` x `h` px. Another `seed` lays it another way. */
export function layersOfRock(w, h, seed = 4) {
  const r = seeded(seed);
  const m = Math.min(w, h);
  let art = '';
  let edges = '';
  // (each layer's edge wanders a little up and down)
  const wave = [between(r, 0, 6), between(r, 0, 6)];
  for (let y = -m * 0.1; y < h + m * 0.1;) {
    const t = m * between(r, 0.03, 0.13);
    let d = '';
    for (let x = 0; x <= w + m * 0.08; x += m * 0.08)
      d += `${d ? 'L' : 'M'}${fx(x)} ${fx(y + Math.sin((x / m) * 1.7 + wave[0] + y / m) * m * 0.03 + Math.sin((x / m) * 4.1 + wave[1]) * m * 0.012)}`;
    art += `<path d="${d}V${fx(h)}H0Z" style="fill:${pick(r, STRATA)}"/>`;
    if (r() < 0.6)
      edges += `<path d="${d}" style="fill:none;stroke:${r() < 0.5 ? '#ffc58a' : '#5a1f36'};stroke-opacity:.35;stroke-width:${fx(Math.max(1, m * 0.008))}"/>`;
    y += t;
  }
  let cracks = '';
  for (let i = 0; i < Math.round(((w * h) / (m * m)) * 5); i++) {
    cracks += `M${fx(r() * w)} ${fx(r() * h * 0.85)}`;
    for (let k = 0; k < 4; k++)
      cracks += `l${fx(between(r, -1, 1) * m * 0.02)} ${fx(m * between(r, 0.03, 0.07))}`;
  }
  return box(
    w,
    h,
    screen(
      `${art}${edges}<path d="${cracks}" style="fill:none;stroke:#4a1a34;stroke-opacity:.4;stroke-width:${fx(Math.max(1, m * 0.009))};stroke-linejoin:round"/>`
    ),
    'canyon-cut'
  );
}

/** A rock arch with the sun behind it, `size` px across. */
export const rockArch = (size) =>
  box(
    size,
    size,
    `<svg class="canyon-whole" viewBox="0 0 100 100"><defs>${rad('canyon-sun', [
      [0, '#fff6d0'],
      [0.3, '#ffe2a0', 0.9],
      [1, '#ffb060', 0],
    ])}</defs><circle cx="49" cy="56" r="42" style="fill:url(#canyon-sun)"/><circle cx="52" cy="62" r="12.5" style="fill:#fff6d0"/>` +
      '<ellipse cx="50" cy="89" rx="46" ry="5" style="fill:#3a1640;fill-opacity:.45"/>' +
      '<path d="M10 90L15 73L12 58L17 43L28 29L45 22L63 23L78 32L86 46L88 61L84 75L89 90H67L69 74L72 60L68 48C61 38 47 37 39 45C32 52 31 62 34 74L37 90Z" style="fill:#a8405a"/>' +
      '<path d="M17 43L28 29L45 22L63 23L78 32L86 46L74 37L60 30.6L45 30L31 36Z" style="fill:#e8815a"/><path d="M69 74L72 60L68 48C61 38 47 37 39 45C44 40 58 40 64 49L67.6 60L64.6 74L63 90H67Z" style="fill:#f0a070"/><path d="M34 74L37 90H31.6L29 74C26.6 61 28 51 36 44C40 40.6 45 38.8 50 38.6C46 39.6 42 41.6 39 45C32 52 31 62 34 74Z" style="fill:#c65a5e"/>' +
      '<path d="M14 58L27.4 60M15.4 71L28 72M13 82L30 83M74 58L87.4 57M71 71L85 70M69.4 82L87 81M22 47L33 47M76 46L84 46M44 25L44.6 34M62 26L61 34" style="fill:none;stroke:#6d2446;stroke-opacity:.5;stroke-width:1.3;stroke-linecap:round"/></svg>'
  );

/** Birds flying across a box of `w` x `h` px. */
export function flock(w, h) {
  const r = seeded(15);
  const m = Math.min(w, h);
  const n = Math.round(8 + (6 * Math.max(w, h)) / m);
  let out = '';
  for (let i = 0; i < n; i++) {
    const s = m * between(r, 0.12, 0.24);
    const d = between(r, 6, 10);
    out += el(
      'canyon-across',
      {
        left: `${fx(-s)}px`,
        top: `${fx(h * (0.12 + ((i * 0.618) % 1) * 0.76))}px`,
        width: `${fx(s)}px`,
        height: `${fx(s * 0.4)}px`,
        '--dx': `${fx(w + s * 2)}px`,
        '--dy': `${fx(-m * between(r, 0.05, 0.3))}px`,
        '--d': `${fx(d)}s`,
        '--delay': `${fx((-i / n) * d)}s`,
      },
      `<div class="canyon-flapwing" style="--sd:${fx(between(r, 0.2, 0.34))}s">${SWIFT}</div>`
    );
  }
  return box(
    w,
    h,
    el('canyon-glow', { background: 'linear-gradient(#7c3070, #d8566a 55%, #f39a5e)' }) + out,
    'canyon-cut'
  );
}

/** A twisted juniper, `size` px tall. */
export const juniper = (size) =>
  box(size, size, screen(put(JUNIPER, size * 0.6, size * 0.95, size * 0.0087)));

/** Streaks of cloud in the last of the sun, sliding by over a box of `w` x `h` px. */
export function eveningClouds(w, h) {
  const r = seeded(18);
  const m = Math.min(w, h);
  const n = Math.round(5 + (4 * Math.max(w, h)) / m);
  let out = el('canyon-glow', {
    background: 'linear-gradient(#24163f, #6a2c6c 30%, #c24a63 62%, #ef6f43 86%, #ffc873)',
  });
  for (let i = 0; i < n; i++) {
    const cw = m * between(r, 0.5, 0.95);
    out += el(
      'canyon-shape canyon-float',
      {
        left: `${fx(((i * 0.618) % 1) * w - cw * 0.5)}px`,
        top: `${fx(((i + 0.3) / n) * h * 0.92)}px`,
        width: `${fx(cw)}px`,
        height: `${fx(cw * 0.14)}px`,
        '--dx': `${fx(m * between(r, 0.12, 0.3) * (i % 2 ? -1 : 1))}px`,
        '--dy': '0px',
        ...timing(r, 9, 16),
      },
      `<svg viewBox="0 0 100 14">${cloudStreak(50, 6, 96, 4.2)}</svg>`
    );
  }
  return box(w, h, out, 'canyon-cut');
}

/** Boulders in the last of the light, `size` px across. */
export const boulders = (size) =>
  box(
    size,
    size,
    `<svg class="canyon-whole" viewBox="0 0 100 100">${boulder(33, 60, 17, 2)}${boulder(59, 74, 19, 0)}${boulder(24, 84, 12, 1)}${boulder(80, 88, 7, 2)}</svg>`
  );

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

/**
 * The sun blazing up in a win: a glow that swells out from (x, y) and rays that
 * open with it, reaching `far` px. glow: a CSS gradient; rays: a path whose
 * rays are 100 units long from 0,0; ink: the colours along them (as for `rad`).
 * Both are made a third of their size and stretched: they're soft anyway. (On a
 * phone they become small pictures as well: that's what `--dots` is for.)
 */
function sunburst([x, y], far, glow, rays, ink) {
  const R = far / 3;
  return (
    el('canyon-sunburst', {
      left: `${fx(x - R)}px`,
      top: `${fx(y - R)}px`,
      width: `${fx(R * 2)}px`,
      height: `${fx(R * 2)}px`,
      background: glow,
    }) +
    sprite(
      'canyon-rays',
      x - R,
      y - R,
      R * 2,
      R * 2,
      '-100 -100 200 200',
      `<defs>${rad('canyon-ray', ink)}</defs><path d="${rays}" style="fill:url(#canyon-ray)"/>`,
      { '--dots': 2.6 }
    )
  );
}

// Sandstone, layer on layer.
const STRATA = [
  '#c2502f',
  '#d96c39',
  '#b03d33',
  '#e5874b',
  '#a43838',
  '#cf5d3a',
  '#ee9d5a',
  '#94303a',
  '#dd7a44',
];

/** A colour part-way from one "#rrggbb" to another (t: 0 the first, 1 the second). */
function blend(a, b, t) {
  // part i of a "#rrggbb" colour as a number: 0 red, 1 green, 2 blue
  const n = (hex, i) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  return `#${[0, 1, 2]
    .map((i) =>
      Math.round(n(a, i) + (n(b, i) - n(a, i)) * t)
        .toString(16)
        .padStart(2, '0')
    )
    .join('')}`;
}

/** A hawk seen from below, wings spread, in a 60 x 24 box. */
const HAWK =
  '<svg viewBox="0 0 60 24"><path d="M30 9C24 5 14 1 1 3C8 7 14 9 20 11C14 12 8 14 3 17C13 18 22 16 28 14L30 21L32 14C38 16 47 18 57 17C52 14 46 12 40 11C46 9 52 7 59 3C46 1 36 5 30 9Z" style="fill:#2b1230"/></svg>';

/** A small bird on the wing (for the win's flock), in a 40 x 16 box. */
const SWIFT =
  '<svg viewBox="0 0 40 16"><path d="M1 3C9 2 15 5 20 10C25 5 31 2 39 3C32 5 26 8 20 15C14 8 8 5 1 3Z" style="fill:#2b1230"/></svg>';

/**
 * One wall of the canyon, as a cut-out standing at some depth: from its rim
 * it steps down, cliff and ledge by turns, to its foot by the river.
 * `dir` 1 is a wall on the left (its distances are from the left edge), -1
 * on the right. `rim` and `foot` are [distance from the edge, y]; `depth`
 * 0 (near) to 1 (far) pales it with distance; `bare`: a ledge with no scrub on
 * it (counted from the rim). Returns its picture and its profile (screen points
 * from the rim down to the foot).
 */
function canyonWall(r, id, W, H, M, dir, rim, foot, steps, depth, bare = 0) {
  // a distance from this wall's own edge of the screen, as a screen x
  const X = (d) => (dir > 0 ? d : W - d);
  // the profile, from the rim down: [distance from the edge, y]
  const prof = [[rim[0], rim[1]]];
  let d = rim[0];
  let y = rim[1];
  for (let i = 0; i < steps; i++) {
    const last = i === steps - 1;
    const y1 = last ? foot[1] : y + ((foot[1] - rim[1]) / steps) * between(r, 0.8, 1.15);
    const d1 = d + M * between(r, 0.004, 0.018); // (a cliff leans out a touch as it drops)
    prof.push([last ? foot[0] : d1, y1]);
    if (last) break;
    d = d1 + ((foot[0] - rim[0]) / steps) * between(r, 0.75, 1.25);
    y = y1 + M * between(r, 0.006, 0.02);
    prof.push([d, y]);
  }
  // a point of the profile ([distance from the edge, y]) as path data
  const pt = (p) => `${fx(X(p[0]))} ${fx(p[1])}`;
  const outline =
    `M${fx(X(-8))} ${fx(rim[1] - M * 0.012)}L${prof.map(pt).join('L')}` +
    // back along its base to the edge (a near wall's foot is below the screen)
    `L${fx(X(-8))} ${fx(foot[1] + M * 0.05)}Z`;
  // what the far haze does to a colour
  const far = (c) => blend(c, '#d98aa2', depth * 0.55);
  // the layers of rock: bands right across, cut to the wall's shape
  let bands = '';
  for (let by = rim[1] - M * 0.03; by < Math.min(H, foot[1] + M * 0.06);) {
    const t = M * between(r, 0.012, 0.05) * (1 - depth * 0.4);
    bands += `<rect x="${fx(dir > 0 ? -8 : W - foot[0] - 8)}" y="${fx(by)}" width="${fx(foot[0] + 16)}" height="${fx(t + 1)}" style="fill:${far(pick(r, STRATA))}"/>`;
    if (r() < 0.5) {
      bands += `<rect x="${fx(dir > 0 ? -8 : W - foot[0] - 8)}" y="${fx(by + t * 0.78)}" width="${fx(foot[0] + 16)}" height="${fx(Math.max(1, t * 0.1))}" style="fill:#5a1f36;fill-opacity:${fx(0.35 * (1 - depth * 0.5))}"/>`;
    }
    by += t;
  }
  // each cliff: a shadow under the ledge above it, cracks down its face
  let marks = '';
  let lit = '';
  for (let i = 0; i + 1 < prof.length; i += 2) {
    const [d0, y0] = prof[i];
    const [d1, y1] = prof[i + 1];
    marks += `<path d="M${fx(X(-8))} ${fx(y0)}H${fx(X(d0))}L${fx(X(d0 + (d1 - d0) * 0.12))} ${fx(y0 + (y1 - y0) * 0.12)}H${fx(X(-8))}Z" style="fill:#3b1638;fill-opacity:${fx(0.32 * (1 - depth * 0.5))}"/>`;
    const cracks = Math.round(between(r, 2, 5) * (1 - depth * 0.5));
    for (let k = 0; k < cracks; k++) {
      const cd = d0 * between(r, 0.1, 0.95);
      let c = `M${fx(X(cd))} ${fx(y0 + (y1 - y0) * between(r, 0.05, 0.3))}`;
      for (let s = 0; s < 4; s++)
        c += `l${fx(between(r, -1, 1) * M * 0.008)} ${fx((y1 - y0) * between(r, 0.08, 0.2))}`;
      marks += `<path d="${c}" style="fill:none;stroke:#4a1a34;stroke-opacity:${fx(0.4 * (1 - depth * 0.5))};stroke-width:${fx(Math.max(0.8, M * 0.003))}"/>`;
    }
    // the last of the sun along the ledge's lip and down the cliff's edge
    lit += `M${fx(X(i ? prof[i - 1][0] : -8))} ${fx(i ? prof[i - 1][1] : rim[1] - M * 0.012)}L${pt(prof[i])}L${pt(prof[i + 1])}`;
  }
  // scrub on the ledges
  let scrub = '';
  for (let i = 2; i < prof.length; i += 2) {
    const [d0, y0] = prof[i];
    const [dp] = prof[i - 1];
    for (let k = 0; k < 2 && i !== bare * 2; k++) {
      const bd = dp + (d0 - dp) * between(r, 0.15, 0.85);
      const s = M * between(r, 0.012, 0.024) * (1 - depth * 0.45);
      const by = prof[i - 1][1] + (y0 - prof[i - 1][1]) * ((bd - dp) / (d0 - dp || 1));
      for (const [ox, oy, k2] of [
        [-0.6, -0.35, 0.6],
        [0.55, -0.4, 0.65],
        [0, -0.75, 0.75],
      ]) {
        scrub += `<circle cx="${fx(X(bd) + ox * s)}" cy="${fx(by + oy * s)}" r="${fx(s * k2)}"/>`;
      }
    }
  }
  const svg =
    `<clipPath id="canyon-wall${id}"><path d="${outline}"/></clipPath>` +
    `<g clip-path="url(#canyon-wall${id})">${bands}${marks}` +
    // the deep of the canyon is already in shade
    `<rect x="${fx(dir > 0 ? -8 : W - foot[0] - 8)}" y="${fx(rim[1] - M * 0.03)}" width="${fx(foot[0] + 16)}" height="${fx(Math.max(1, foot[1] + M * 0.06 - rim[1]))}" style="fill:url(#canyon-deep);fill-opacity:${fx(1 - depth * 0.45)}"/></g>` +
    `<path d="${lit}" style="fill:none;stroke:#ffd28a;stroke-opacity:${fx(0.7 - depth * 0.3)};stroke-width:${fx(Math.max(1, M * 0.004 * (1 - depth * 0.4)))};stroke-linejoin:round"/>` +
    `<g style="fill:${far('#3b2f3a')}">${scrub}</g>`;
  return { svg, prof: prof.map((p) => [X(p[0]), p[1]]) };
}

/**
 * A butte far off on the plain: x its middle, standing w wide and h high on
 * `base`. `sun` 1 if the sun is to its right.
 */
function butte(x, base, w, h, fill, lit, sun) {
  // a point of the butte: `f` of its width to the right of its middle
  // (negative: left), `g` of its height up
  const p = (f, g) => `${fx(x + w * f)} ${fx(base - h * g)}`;
  return (
    `<path d="M${p(-0.62, 0)}L${p(-0.38, 0.42)}L${p(-0.33, 0.5)}L${p(-0.31, 0.93)}L${p(-0.26, 1)}H${fx(x + w * 0.25)}L${p(0.31, 0.9)}L${p(0.33, 0.5)}L${p(0.4, 0.4)}L${p(0.62, 0)}Z" style="fill:${fill}"/>` +
    // the side that still has the sun on it
    (sun > 0
      ? `<path d="M${p(0.25, 1)}L${p(0.31, 0.9)}L${p(0.33, 0.5)}L${p(0.4, 0.4)}L${p(0.62, 0)}H${fx(x + w * 0.44)}L${p(0.27, 0.42)}L${p(0.2, 0.96)}Z" style="fill:${lit}"/>`
      : `<path d="M${p(-0.26, 1)}L${p(-0.31, 0.93)}L${p(-0.33, 0.5)}L${p(-0.38, 0.42)}L${p(-0.62, 0)}H${fx(x - w * 0.44)}L${p(-0.27, 0.42)}L${p(-0.2, 0.96)}Z" style="fill:${lit}"/>`)
  );
}

/** A river's middle and its half-width at a height y: [x, half], from its course ([x, y, half] each, far to near). */
function riverAt(course, y) {
  const k = Math.max(
    1,
    course.findIndex((c) => c[1] >= y)
  );
  const [p, q] = [course[k - 1], course[k]];
  const t = Math.min(1, Math.max(0, (y - p[1]) / (q[1] - p[1] || 1)));
  return [p[0] + (q[0] - p[0]) * t, p[2] + (q[2] - p[2]) * t];
}

/**
 * A river's shape, as path data, from its course: its banks `wider(t)` px
 * further out (t: 0 far off, 1 close by). Smooth lines through the course's
 * points, down one side and back up the other.
 */
function riverShape(course, wider) {
  const down = course.map(([x, y, half], i) => [x, y, half + wider(i / (course.length - 1))]);
  const up = [...down].reverse();
  /** Along a bank (side: -1 or 1), from each point to the next. */
  const bank = (pts, side) =>
    pts
      .slice(1)
      .map(([x1, y1, h1], i) => {
        const [x0, y0, h0] = pts[i];
        const ym = fx((y0 + y1) / 2);
        return `C${fx(x0 + side * h0)} ${ym} ${fx(x1 + side * h1)} ${ym} ${fx(x1 + side * h1)} ${fx(y1)}`;
      })
      .join('');
  const [x0, y0, h0] = down[0];
  const [x1, y1, h1] = up[0];
  return `M${fx(x0 - h0)} ${fx(y0)}${bank(down, -1)}L${fx(x1 + h1)} ${fx(y1)}${bank(up, 1)}Z`;
}

/** A river (needs the canyon-river paint), with sand along its banks, light lines following its current, and a stream running into it (its path). */
function riverPicture(course, M, stream = '') {
  /** A line down the river, `off` of its half width from the middle. */
  const line = (off) =>
    course
      .map(([x1, y1, h1], i) => {
        if (!i) return `M${fx(x1 + off * h1)} ${fx(y1)}`;
        const [x0, y0, h0] = course[i - 1];
        const ym = fx((y0 + y1) / 2);
        return `C${fx(x0 + off * h0)} ${ym} ${fx(x1 + off * h1)} ${ym} ${fx(x1 + off * h1)} ${fx(y1)}`;
      })
      .join('');
  return (
    // the sand, wet at the water's edge, then the water
    `<path d="${riverShape(course, (t) => M * (0.003 + t * 0.024))}" style="fill:#d08a72;fill-opacity:.6"/>` +
    (stream &&
      `<path d="${stream}" style="fill:url(#canyon-river);stroke:#b0687a;stroke-width:${fx(M * 0.006)}"/>`) +
    `<path d="${riverShape(course, (t) => M * (0.0015 + t * 0.009))}" style="fill:#8a4058;fill-opacity:.55"/>` +
    (stream && `<path d="${stream}" style="fill:url(#canyon-river)"/>`) +
    `<path d="${riverShape(course, () => 0)}" style="fill:url(#canyon-river)"/>` +
    [-0.45, 0.1, 0.5]
      .map(
        (off) =>
          `<path d="${line(off)}" style="fill:none;stroke:#fff;stroke-opacity:.2;stroke-width:${fx(Math.max(1, M * 0.004))};stroke-dasharray:${fx(M * 0.05)} ${fx(M * 0.07)}"/>`
      )
      .join('')
  );
}

/** A boulder lying at (x, y), about 3 * q across: k (0 to 2) says which of its three shapes it has. */
function boulder(x, y, q, k) {
  const [shape, top, side] = [
    [
      'M-15 0L-13 -8L-6 -13L4 -14L12 -9L15 0Z',
      'M-13 -8L-6 -13L4 -14L6 -9L-4 -6Z',
      'M4 -14L12 -9L15 0H7L6 -9Z',
    ],
    ['M-14 0L-12 -6L-3 -10L7 -8L14 0Z', 'M-12 -6L-3 -10L7 -8L2 -4.6Z', 'M7 -8L14 0H4L2 -4.6Z'],
    ['M-12 0L-13 -9L-4 -16L6 -14L13 -5L12 0Z', 'M-13 -9L-4 -16L6 -14L1 -8Z', 'M6 -14L13 -5L12 0H3L1 -8Z'],
  ][k];
  return put(
    `<ellipse cx="2" cy="0" rx="18" ry="3.4" style="fill:#2a0f30;fill-opacity:.55"/><path d="${shape}" style="fill:#7d2f4b"/><path d="${top}" style="fill:#c56a5c"/><path d="${side}" style="fill:#562040"/>`,
    x,
    y,
    q / 10
  );
}

/** A yucca in flower against the sky, standing on (0, 0), 100 tall. */
const YUCCA = (() => {
  let blades = '';
  for (let k = -5; k <= 5; k++) {
    const a = (k * 15 * Math.PI) / 180;
    const l = 42 - Math.abs(k) * 1.8;
    const [x, y] = [Math.sin(a) * l, -Math.cos(a) * l];
    // (each blade a long thin point)
    blades += `M${fx(-Math.cos(a) * 2.6)} ${fx(-Math.sin(a) * 2.6)}L${fx(x)} ${fx(y)}L${fx(Math.cos(a) * 2.6)} ${fx(Math.sin(a) * 2.6)}Z`;
  }
  let bells = '';
  for (let i = 0; i < 17; i++) {
    const t = i / 16;
    const out = (1 - t) * 11 + 1.6;
    const x = (i % 2 ? 1 : -1) * out * (i % 4 < 2 ? 1 : 0.45);
    bells += `<ellipse cx="${fx(x)}" cy="${fx(-52 - t * 46)}" rx="${fx(3.6 - t)}" ry="${fx(4.8 - t * 1.4)}" transform="rotate(${fx(x * -2.4)} ${fx(x)} ${fx(-52 - t * 46)})" style="fill:${['#f7e2cc', '#e9b9ac'][i % 3 ? 0 : 1]}"/>`;
  }
  return `<path d="M-1.3 0L-.7 -98H.7L1.3 0Z" style="fill:#2b1230"/>${bells}<path d="${blades}" style="fill:#2b1230"/>`;
})();

/** A twisted juniper against the sky, standing on (0, 0), 100 tall. */
const JUNIPER =
  '<path d="M-6 1C-3 -4 -4 -12 -6 -20C-8 -28 -3 -36 3 -42C6 -46 4 -54 -2 -64L4 -66C10 -56 13 -48 9 -40C6 -33 3 -27 5 -18C6 -10 6 -4 9 1ZM0 -36C-8 -44 -18 -46 -27 -45C-34 -46 -38 -52 -40 -58L-36 -60C-33 -54 -30 -51 -25 -50C-16 -50 -6 -48 4 -41Z" style="fill:#2b1230"/>' +
  `<path d="${[
    [-40, -64, 15, 8],
    [-29, -71, 14, 8],
    [-50, -58, 9, 5],
    [0, -74, 18, 10],
    [-12, -84, 15, 9],
    [13, -83, 14, 9],
    [3, -93, 12, 7],
    [19, -66, 11, 6],
  ]
    .map((e) => oval(...e))
    .join('')}" style="fill:#2b1230"/>`;

/** A bighorn ram standing on (0, 0), looking right, 48 tall: its body, and its head (which nods) about its neck at (15, -30). */
const RAM = {
  body:
    '<ellipse cy="0" rx="21" ry="2.2" style="fill:#2a0f30;fill-opacity:.5"/>' +
    '<path d="M-14 -13L-16.4 0H-12.6L-9.6 -12ZM8 -13L6.6 0H10.4L12.4 -12Z" style="fill:#6d3a3a"/>' +
    '<path d="M-19 -25C-18 -31 -9 -33 0 -32C6 -31.4 10 -33 13 -36L20 -29C18 -22 16 -16 11 -12.6C3 -10.6 -7 -10.6 -14 -12.6C-18 -15 -19.6 -20 -19 -25Z" style="fill:#a5654c"/>' +
    '<path d="M-19 -25C-18 -20 -14 -18 -11 -12C-15 -12 -19.8 -17 -19 -25Z" style="fill:#f3dcc4"/><path d="M-11 -12.4C-4 -14 5 -14 11 -12.6C3 -10.4 -7 -10.4 -11 -12.4Z" style="fill:#f3dcc4"/>' +
    '<path d="M-17.6 -16L-14.4 0H-10.6L-10 -15ZM5.6 -14.6L4 0H7.8L12.6 -14Z" style="fill:#8a4e41"/><path d="M-14.9 -2.4L-14.4 0H-10.6L-10.5 -2.4ZM4.3 -2.4L4 0H7.8L8.7 -2.4Z" style="fill:#2b1230"/>' +
    '<path d="M-18.6 -26L-21.4 -23.4L-18.8 -22Z" style="fill:#6d3a3a"/><path d="M-17 -28.6C-11 -32 -2 -32.4 6 -31.4C9.6 -31.6 11.6 -34 13 -36" style="fill:none;stroke:#ffc68a;stroke-width:1.2;stroke-linecap:round"/>',
  head:
    '<path d="M12 -32C12 -39 16 -44 21 -45C25 -45 29.4 -40.6 32.4 -36C33 -33.6 31 -32.4 28.6 -33C25 -34 22 -32 19 -28.4Z" style="fill:#a5654c"/><path d="M29.4 -40.2L32.4 -36C33 -33.6 31 -32.4 28.6 -33C27.4 -33.6 27.6 -37 29.4 -40.2Z" style="fill:#f3dcc4"/><path d="M25 -40.6h.01" style="stroke:#1c0c1f;stroke-width:1.9;stroke-linecap:round"/>' +
    // the great curled horn
    '<path d="M23 -44.6C19 -50.6 10 -50 7.4 -43C5.4 -36 10.6 -30 17 -31.6C21.6 -33 22.4 -38.4 18.8 -40C16.4 -40.8 14.4 -39 15 -37C16.4 -38 18.4 -37 17.6 -35.4C15.6 -33.6 11.8 -35.8 12.2 -40C13 -45 18.6 -46.4 21.6 -42.8Z" style="fill:#e8c79c"/>' +
    '<path d="M18.6 -47.6L18.4 -44.4M14 -47.6L15.2 -44.8M10 -45.2L12.8 -43.2M7.6 -41L12 -40.2M8 -36.4L12.6 -37.4M11 -32.8L14 -35.2" style="stroke:#a87c54;stroke-width:.9;stroke-linecap:round"/>',
};

/** A streak of evening cloud, w long: dusk above, the sun's colour underneath. */
const cloudStreak = (x, y, w, h) =>
  `<ellipse cx="${fx(x)}" cy="${fx(y)}" rx="${fx(w / 2)}" ry="${fx(h)}" style="fill:#6c2f72;fill-opacity:.6"/>` +
  `<ellipse cx="${fx(x + w * 0.04)}" cy="${fx(y + h * 0.55)}" rx="${fx(w * 0.42)}" ry="${fx(h * 0.45)}" style="fill:#ff9d6c;fill-opacity:.8"/>`;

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
 * A <div> of a scene, as HTML (canyon.css places it absolutely). `cls`: its classes;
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
const screen = (inner, cls = 'canyon-full') =>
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
/**
 * A still part of a scene (one element, such as `strip` and `screen` give), in a layer of its own from the
 * start: for the first one after a place where a win puts its pieces. Otherwise it shares a layer with what's under it, until those pieces
 * come between them: then it gets a new one, and a phone may show a frame before it has painted that, with
 * the part gone.
 */
const stays = (part) =>
  part.replace(
    /^<(\w+)(?: class="([^"]*)")?/,
    (_, tag, cls) => `<${tag} class="${cls ? `${cls} ` : ''}canyon-stays"`
  );

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="canyon ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#8d3a6e, #d4615f 62%, #ec9660)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'ram', name: { en: 'Ram', es: 'Carnero' }, draw: (s) => ram(s) },
  { id: 'waterfall', name: { en: 'Waterfall', es: 'Cascada' }, draw: (s) => waterfall(s) },
  {
    id: 'canyon',
    name: { en: 'Sunset canyon', es: 'Cañón al atardecer' },
    fills: true,
    wide: true,
    draw: (w, h) => sunsetCanyon(w, h),
  },
  { id: 'yucca', name: { en: 'Yucca', es: 'Yuca' }, draw: (s) => yucca(s) },
  { id: 'arch', name: { en: 'Rock arch', es: 'Arco de roca' }, draw: (s) => rockArch(s) },
  {
    id: 'layers',
    name: { en: 'Layers of rock', es: 'Capas de roca' },
    fills: true,
    wide: true,
    draw: (w, h) => layersOfRock(w, h),
  },
  { id: 'hawk', name: { en: 'Hawk', es: 'Halcón' }, draw: (s) => hawk(s) },
  { id: 'juniper', name: { en: 'Juniper', es: 'Enebro' }, draw: (s) => juniper(s) },
  {
    id: 'flock',
    name: { en: 'Flock of birds', es: 'Bandada de aves' },
    fills: true,
    draw: (w, h) => flock(w, h),
  },
  {
    id: 'clouds',
    name: { en: 'Evening clouds', es: 'Nubes del atardecer' },
    fills: true,
    draw: (w, h) => eveningClouds(w, h),
  },
  { id: 'boulders', name: { en: 'Boulders', es: 'Rocas' }, draw: (s) => boulders(s) },
];
