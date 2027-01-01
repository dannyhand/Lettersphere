/*! Lagoon, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// Still water at sunset, seen from under the palms: a low sun with its light on
// the water, islands, and rings spreading where something touched the surface.
// It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and lagoon.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="lagoon.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, palmTree } from './lagoon.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = palmTree(240); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, palmTree, frond, sunset, fish, leapingFish,
// ripples, lightOnWater, eveningClouds, grasses, sun, islands.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(93), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="lagoon lagoon-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Lagoon: still water at sunset, seen from under the palms: a low sun with its
 * light on the water, islands, and rings spreading where something touched the
 * surface.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const sea = H * (wide ? 0.58 : 0.515); // where sky and water meet
  const sun = [W * (wide ? 0.47 : 0.5), sea];
  const pct = (y) => fx((y / H) * 100); // (a height in px as a share of the screen, for the gradient)
  let h = el('lagoon-glow', {
    background:
      `linear-gradient(#23454f, #2f5a61 ${pct(sea * 0.42)}%, #5f7c78 ${pct(sea * 0.74)}%, #b98f7b ${pct(sea * 0.93)}%, #e0a17d ${pct(sea)}%, ` +
      `#8b8c80 ${pct(sea)}%, #47777a ${pct(sea + (H - sea) * 0.2)}%, #2c5a61 ${pct(sea + (H - sea) * 0.55)}%, #1f454d)`,
  });
  // the sun's glow in the sky swells a little; the sun itself is still
  const R = M * 0.085;
  h += el('lagoon-sunglow', {
    left: `${fx(sun[0] - M * 0.5)}px`,
    top: `${fx(sun[1] - M * 0.5)}px`,
    width: `${fx(M)}px`,
    height: `${fx(M * 0.5)}px`,
  });
  let art = '';
  // long thin clouds
  for (const [x, y, w] of [
    [0.16, 0.6, 0.42],
    [0.78, 0.7, 0.5],
    [0.5, 0.8, 0.36],
    [0.92, 0.46, 0.3],
    [0.04, 0.4, 0.26],
  ]) {
    art += thinCloud(W * x, sea * y, M * w, 0.1 + y * 0.28);
  }
  art += `<path d="M${fx(sun[0] - R)} ${fx(sea)}A${fx(R)} ${fx(R)} 0 0 1 ${fx(sun[0] + R)} ${fx(sea)}Z" style="fill:#ffdcb0"/>`;
  // islands on the horizon, the far ones paler
  art +=
    isle(r, W * 0.62, W * 1.06, sea, M * 0.1, '#7d8a80') +
    isle(r, -W * 0.06, W * 0.3, sea, M * 0.075, '#6d8480');
  art += isle(r, W * 0.8, W * 1.1, sea, M * 0.07, '#3f6a6c');
  // calm water: fine lines, closer together toward the horizon
  let lines = '';
  for (let i = 0; i < Math.round(34 * (W / M)); i++) {
    const t = r() ** 1.4;
    const y = sea + 5 + (H - sea) * t;
    const len = M * (0.02 + t * 0.14) * between(r, 0.6, 1.3);
    const x = r() * W;
    lines += `M${fx(x - len / 2)} ${fx(y)}h${fx(len)}`;
  }
  art += `<path d="${lines}" style="stroke:#a5e4de;stroke-opacity:.2;stroke-width:1.4;stroke-linecap:round"/>`;
  h += screen(art);
  // the sun's light on the water, all the way to us but fainter there: two sets of glints, one
  // bright while the other is dim
  for (const n of [0, 1]) {
    const d = sunDashes(r, sun[0], sea, H - sea, R, n);
    h += el(
      'lagoon-shimmer',
      { inset: '0', '--delay': `${n * -1.7}s` },
      strip(
        W,
        H,
        `<defs>${lin(`lagoon-sunpath${n}`, [
          [0, '#ffdcb0', 1],
          [0.35, '#ffcfa0', 0.8],
          [1, '#ffb98a', 0.3],
        ])}</defs><path d="${d}" style="fill:url(#lagoon-sunpath${n})"/>`,
        sea
      )
    );
  }
  // rings on the water, flattened as they are seen from the side: [x, how far down the water, size]
  const spots = [
    [wide ? 0.16 : 0.2, 0.3, 0.42],
    [wide ? 0.72 : 0.84, 0.5, 0.56],
    [wide ? 0.34 : 0.26, 0.82, 0.76],
  ];
  layout.lagoon = { sea, sun, R, spots: spots.map(([x, y, s]) => [W * x, sea + (H - sea) * y, M * s]) };
  layout.lagoon.spots.forEach(([x, y, s], i) => {
    for (let k = 0; k < 2; k++)
      h += el('lagoon-ring', {
        left: `${fx(x - s / 2)}px`,
        top: `${fx(y - s / 2)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        'border-color': i === 1 ? 'rgba(255, 201, 164, 0.75)' : 'rgba(160, 236, 228, 0.7)',
        '--d': '9s',
        '--delay': `${fx(-k * 1.3 - i * 3)}s`,
        '--rs': fx(0.4 + k * 0.35),
      });
  });
  h += '<div class="lagoon-full lagoon-water"></div>'; // (the win goes here: behind the palms)
  // palms leaning in from the sides, and grasses at their feet
  const DARK = '#12333a';
  let trunks = '';
  // a palm: its trunk from (x, y) up to (x1, y1), and there its crown, rocking, with fronds about
  // `Rp` long. lean: which way it leans (-1 or 1); secs: how long it takes to rock
  const palm = (x, y, x1, y1, Rp, lean, secs) => {
    const w = M * 0.021;
    trunks += `<path d="M${fx(x)} ${fx(y)}Q${fx(x + (x1 - x) * 0.12)} ${fx(y + (y1 - y) * 0.62)} ${fx(x1)} ${fx(y1)}" style="fill:none;stroke:${DARK};stroke-width:${fx(w)};stroke-linecap:round"/>`;
    return rocker(
      x1,
      y1,
      [Rp * 1.35, Rp * 1.2, Rp * 1.35, Rp * 1.3],
      palmCrown(r, Rp, lean, DARK, '#1c464d'),
      {
        turn: 1.8,
        secs,
        delay: r() * 6,
      }
    );
  };
  const crowns = wide
    ? palm(-W * 0.02, H * 1.02, W * 0.1, H * 0.2, M * 0.34, 1, 7) +
      palm(W * 0.03, H * 1.02, W * 0.2, H * 0.46, M * 0.24, 1, 6) +
      palm(W * 1.02, H * 1.02, W * 0.9, H * 0.3, M * 0.3, -1, 8)
    : palm(-W * 0.06, H * 0.92, W * 0.07, H * 0.16, M * 0.4, 1, 7) +
      palm(W * 1.08, H * 0.98, W * 0.97, H * 0.4, M * 0.32, -1, 8);
  // the bank: a dark hump from x0 to x1, `top` high, running down into the water, with grasses on
  // it (there's one in each bottom corner)
  const bank = (x0, x1, top) => {
    const high = (u) => top * Math.sin(Math.PI * u) ** 0.8; // (how high it is there: u goes from 0 to 1 along it)
    const pts = [[x0, H + 6]];
    for (let i = 1; i <= 5; i++)
      pts.push([x0 + ((x1 - x0) * i) / 6, H - high(i / 6) * between(r, 0.88, 1.12)]);
    pts.push([x1, H + 6]);
    let blades = '';
    for (let i = 0; i < 16; i++) {
      const u = between(r, Math.max(0.1, (-5 - x0) / (x1 - x0)), Math.min(0.9, (W + 5 - x0) / (x1 - x0)));
      const x = x0 + (x1 - x0) * u;
      const y = H - high(u) * 0.8;
      const [ex, ey] = go(x, y, between(r, -34, 34), M * between(r, 0.07, 0.17));
      const [cx, cy] = go(x, y, between(r, -8, 8), M * 0.07);
      blades += `M${fx(x - 2.5)} ${fx(y + 14)}Q${fx(cx)} ${fx(cy)} ${fx(ex)} ${fx(ey)}Q${fx(cx + 3)} ${fx(cy)} ${fx(x + 2.5)} ${fx(y + 14)}Z`;
    }
    return `<path d="${lumps(pts)}Z" style="fill:${DARK}"/><path d="${blades}" style="fill:${DARK}"/>`;
  };
  trunks +=
    bank(-W * 0.12, W * (wide ? 0.27 : 0.42), M * 0.13) + bank(W * (wide ? 0.77 : 0.66), W * 1.12, M * 0.11);
  return h + stays(screen(trunks)) + crowns;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The sun flares up,
 * rings run out across the water, and fish leap.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.lagoon-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 2);
  const layer = document.createElement('div');
  layer.className = 'lagoon-win';
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
  layer.innerHTML = own(
    drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight),
    scene.dataset.n
  );
  scene.querySelector('.lagoon-water').append(layer);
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

/** Win: the sun flares up, rings run out across the water, and little shoals of fish leap out of it. */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  const { sea, sun, spots } = layout.lagoon;
  let h = el('lagoon-flare', {
    left: `${fx(sun[0] - M * 0.8)}px`,
    top: `${fx(sea - M * 0.8)}px`,
    width: `${fx(M * 1.6)}px`,
    height: `${fx(M * 1.6)}px`,
  });
  // where the fish come out and go back in: [x, y, which way]
  const leaps = [
    [spots[0][0], spots[0][1], 1],
    [spots[1][0], spots[1][1], -1],
    [sun[0], sea + (H - sea) * 0.62, 1],
    [spots[2][0], spots[2][1], 1],
    [W * 0.7, sea + (H - sea) * 0.24, -1],
  ];
  leaps.forEach(([x, y, way], i) => {
    // (one leap: its fish, and the rings they leave)
    const t = 0.2 + i * 0.42;
    const far = M * 0.2 * (0.6 + ((y - sea) / (H - sea)) * 0.7);
    // (a little shoal: one in front, a smaller one behind it, and one nearer to us. [size, how much
    // later, how far ahead, how far down])
    for (const [k, late, ahead, down] of [
      [1, 0, 0, 0],
      [0.72, 0.1, -0.42, -0.05],
      [0.6, 0.18, -0.08, 0.34],
    ]) {
      const s = far * 0.62 * k;
      h += sprite(
        'lagoon-leap',
        x - (way * far) / 2 - s / 2 + way * ahead * far,
        y - s / 4 + down * far,
        s,
        s / 2,
        '0 0 40 20',
        `<g ${way < 0 ? 'transform="translate(40 0) scale(-1 1)"' : ''}>${LAGOON_FISH}</g>`,
        {
          '--dx': `${fx(way * far)}px`,
          '--up': `${fx(-far * 1.05 * (0.5 + k / 2))}px`,
          '--r0': deg(way * -52),
          '--r1': deg(way * 52),
          '--d': '1.1s',
          '--t': `${fx(t + late)}s`,
        }
      );
    }
    // the rings it leaves, going out and coming in
    for (const [dx, dt] of [
      [-far / 2, 0.02],
      [far / 2, 0.98],
    ]) {
      const rs = M * 0.5;
      h += el('lagoon-ring-once', {
        left: `${fx(x + way * dx - rs / 2)}px`,
        top: `${fx(y - rs / 2)}px`,
        width: `${fx(rs)}px`,
        height: `${fx(rs)}px`,
        '--d': '1.5s',
        '--t': `${fx(t + dt)}s`,
      });
    }
  });
  return h;
}

// ---------------- one thing at a time ----------------

/** A palm tree, `size` px tall, its fronds rocking. Another `seed` grows it another way. */
export function palmTree(size, seed = 8) {
  const R = size * 0.53; // (how far its fronds reach)
  const [x, y] = [size * 0.46, size * 0.4];
  return box(
    size,
    size,
    screen(
      `<path d="M${fx(size * 0.63)} ${fx(size * 0.97)}Q${fx(size * 0.61)} ${fx(size * 0.62)} ${fx(x)} ${fx(y)}" style="fill:none;stroke:${DARK};stroke-width:${fx(size * 0.034)};stroke-linecap:round"/>` +
        `<path d="M${fx(size * 0.42)} ${fx(size * 0.99)}Q${fx(size * 0.62)} ${fx(size * 0.9)} ${fx(size * 0.82)} ${fx(size * 0.99)}Z" style="fill:${DARK}"/>`
    ) +
      rocker(x, y, [R * 1.35, R * 1.2, R * 1.35, R * 1.3], palmCrown(seeded(seed), R, -1, DARK, '#2b5f66'), {
        turn: 2,
        secs: 5,
      })
  );
}

/** One frond of a palm, `size` px across, nodding. */
export const frond = (size) =>
  box(
    size,
    size,
    sprite('lagoon-nod', 0, 0, size, size, '-5 -57 96 96', palmFrond(62, 90, 2, DARK), {
      'transform-origin': '5% 59%',
    })
  );

/** The sun going down over the water, filling a box of `w` x `h` px, its light glinting. */
export function sunset(w, h) {
  const r = seeded(7);
  const m = Math.min(w, h);
  const [sea, R] = [h * (h > w ? 0.46 : 0.5), m * 0.15];
  const art =
    thinCloud(w * 0.2, sea * 0.42, m * 0.7, 0.24) +
    thinCloud(w * 0.76, sea * 0.62, m * 0.8, 0.3) +
    `<path d="M${fx(w / 2 - R)} ${fx(sea)}A${fx(R)} ${fx(R)} 0 0 1 ${fx(w / 2 + R)} ${fx(sea)}Z" style="fill:#ffdcb0"/>` +
    isle(r, w * 0.66, w * 1.08, sea, m * 0.17, '#7d8a80') +
    isle(r, -w * 0.08, w * 0.28, sea, m * 0.13, '#6d8480') +
    isle(r, w * 0.84, w * 1.12, sea, m * 0.11, '#3f6a6c');
  return box(
    w,
    h,
    waterAndSky(sea / h) +
      el('lagoon-sunglow', {
        left: `${fx(w / 2 - m * 0.6)}px`,
        top: `${fx(sea - m * 0.5)}px`,
        width: `${fx(m * 1.2)}px`,
        height: `${fx(m * 0.5)}px`,
      }) +
      screen(art) +
      glints(r, w / 2, sea, h - sea, R, m),
    'lagoon-cut'
  );
}

/** A fish, `size` px across, swimming on the spot. */
export const fish = (size) =>
  box(
    size,
    size,
    sprite('lagoon-swim', size * 0.05, size * 0.27, size * 0.9, size * 0.45, '0 0 40 20', LAGOON_FISH)
  );

/** Fish leaping out of the water and back in, one after another, across a box of `w` x `h` px. */
export function leapingFish(w, h) {
  const m = Math.min(w, h);
  const sea = h * (h > w ? 0.6 : 0.74);
  const at = sea + (h - sea) * 0.5; // where they come out and go back in
  const n = Math.max(2, Math.round(w / (m * 0.75)));
  let out = '';
  for (let i = 0; i < n; i++) {
    const far = Math.min(m * 0.5, w / n);
    const s = far * 0.62;
    const x = (w * (i + 0.5)) / n;
    const when = `${fx((-i * 3.6) / n)}s`;
    out += sprite('lagoon-hop', x - far / 2 - s / 2, at - s / 4, s, s / 2, '0 0 40 20', LAGOON_FISH, {
      '--dx': `${fx(far)}px`,
      '--up': `${fx(-Math.min(far * 1.15, sea * 0.8))}px`,
      '--delay': when,
    });
    // the rings it leaves, going out and coming in
    for (const [dx, cls] of [
      [-far / 2, 'lagoon-out'],
      [far / 2, 'lagoon-in'],
    ])
      out += ringAt(`lagoon-splash ${cls}`, x + dx, at, Math.min(m * 0.42, (h - sea) * 1.6), {
        '--delay': when,
      });
  }
  return box(w, h, waterAndSky(sea / h) + out, 'lagoon-cut');
}

/** Rings spreading on still water, over a box of `w` x `h` px. */
export function ripples(w, h) {
  const r = seeded(3);
  const m = Math.min(w, h);
  const n = Math.round((2.4 * Math.max(w, h)) / m + 1);
  let lines = '';
  for (let i = 0; i < n * 7; i++) {
    const long = m * between(r, 0.08, 0.26);
    lines += `M${fx(r() * w - long / 2)} ${fx(r() * h)}h${fx(long)}`;
  }
  let out = '';
  for (let i = 0; i < n; i++) {
    const at = (i + 0.5) / n;
    const other = between(r, 0.2, 0.8);
    const [x, y] = w > h ? [w * at, h * other] : [w * other, h * at];
    const s = m * between(r, 0.6, 0.95);
    for (let k = 0; k < 2; k++)
      out += ringAt('lagoon-ring', x, y, s, {
        '--d': '7s',
        '--delay': `${fx(-k * 1.1 - (i * 7) / n)}s`,
        '--rs': fx(0.4 + k * 0.35),
      });
  }
  return box(
    w,
    h,
    el('lagoon-glow', { background: 'linear-gradient(#47777a, #2c5a61 55%, #1f454d)' }) +
      screen(
        `<path d="${lines}" style="stroke:#a5e4de;stroke-opacity:.28;stroke-width:1.5;stroke-linecap:round"/>`
      ) +
      out,
    'lagoon-cut'
  );
}

/** The low sun's light on the water, glinting, filling a box of `w` x `h` px. */
export function lightOnWater(w, h) {
  const m = Math.min(w, h);
  return box(
    w,
    h,
    el('lagoon-glow', {
      background:
        'radial-gradient(ellipse 60% 50% at 50% 0%, rgba(255, 190, 140, 0.55), transparent), linear-gradient(#6f8a84, #47777a 24%, #2c5a61 60%, #1f454d)',
    }) + glints(seeded(4), w / 2, -4, h * 1.08, m * 0.16, m * 1.3),
    'lagoon-cut'
  );
}

/** Long thin clouds at sunset, sliding by, filling a box of `w` x `h` px. */
export function eveningClouds(w, h) {
  const r = seeded(10);
  const m = Math.min(w, h);
  const n = Math.round(4 + (2 * Math.max(w, h)) / m);
  let out = '';
  for (let i = 0; i < n; i++) {
    const y = h * (0.14 + (0.76 * i) / (n - 1));
    const long = m * between(r, 0.7, 1.2);
    out += sprite(
      'lagoon-slide',
      w * ((i * 0.618) % 1) - long / 2,
      y - long * 0.07,
      long,
      long * 0.12,
      `${fx(-long / 2)} ${fx(-long * 0.07)} ${fx(long)} ${fx(long * 0.12)}`,
      thinCloud(0, 0, long * 0.98, 0.24 + 0.4 * (y / h)),
      { '--dx': `${fx(m * between(r, 0.08, 0.2) * (i % 2 ? 1 : -1))}px`, '--d': `${fx(between(r, 7, 11))}s` }
    );
  }
  return box(
    w,
    h,
    el('lagoon-glow', {
      background: 'linear-gradient(#23454f, #2f5a61 30%, #5f7c78 60%, #b98f7b 86%, #e0a17d)',
    }) + out,
    'lagoon-cut'
  );
}

/** Tall grass on the bank, `size` px across, bending in the wind. */
export function grasses(size) {
  const r = seeded(6);
  let art = '';
  for (let i = 0; i < 3; i++) {
    let d = '';
    for (let k = 0; k < 7; k++) {
      const x = size * between(r, 0.2, 0.8);
      const y = size * 0.9;
      const [ex, ey] = go(x, y, between(r, -30, 30), size * between(r, 0.42, 0.82));
      const [cx, cy] = go(x, y, between(r, -8, 8), size * 0.34);
      const b = size * 0.014;
      d += `M${fx(x - b)} ${fx(y)}Q${fx(cx)} ${fx(cy)} ${fx(ex)} ${fx(ey)}Q${fx(cx + b * 1.4)} ${fx(cy)} ${fx(x + b)} ${fx(y)}Z`;
    }
    art += el(
      'lagoon-bend',
      { inset: '0', '--d': `${3.4 + i * 0.9}s`, '--delay': `${-i * 1.3}s` },
      screen(`<path d="${d}" style="fill:${i ? DARK : '#1c464d'}"/>`)
    );
  }
  return box(
    size,
    size,
    art +
      screen(
        `<path d="M${fx(size * 0.03)} ${fx(size * 0.97)}Q${fx(size * 0.2)} ${fx(size * 0.8)} ${fx(size * 0.5)} ${fx(size * 0.82)}T${fx(size * 0.97)} ${fx(size * 0.97)}Z" style="fill:${DARK}"/>`
      )
  );
}

/** The low sun, `size` px across, its glow swelling. */
export const sun = (size) =>
  box(
    size,
    size,
    el('lagoon-halo', { inset: '0' }) +
      screen(
        `<circle cx="${fx(size / 2)}" cy="${fx(size / 2)}" r="${fx(size * 0.28)}" style="fill:#ffdcb0"/>`
      )
  );

/** Islands on the horizon, filling a box of `w` x `h` px. Another `seed` makes other ones. */
export function islands(w, h, seed = 5) {
  const r = seeded(seed);
  const m = Math.min(w, h);
  const sea = h * (h > w ? 0.52 : 0.62);
  let lines = '';
  for (let i = 0; i < 14; i++) {
    const t = r() ** 1.4;
    const long = m * (0.04 + t * 0.2) * between(r, 0.6, 1.3);
    lines += `M${fx(r() * w - long / 2)} ${fx(sea + 5 + (h - sea) * t)}h${fx(long)}`;
  }
  return box(
    w,
    h,
    waterAndSky(sea / h) +
      screen(
        thinCloud(w * 0.3, sea * 0.34, m * 0.8, 0.22) +
          thinCloud(w * 0.72, sea * 0.6, m * 0.7, 0.3) +
          isle(r, w * 0.3, w * 0.86, sea, m * 0.2, '#8f9488') +
          isle(r, -w * 0.1, w * 0.46, sea, m * 0.3, '#6d8480') +
          isle(r, w * 0.62, w * 1.12, sea, m * 0.36, '#3f6a6c') +
          `<path d="${lines}" style="stroke:#a5e4de;stroke-opacity:.26;stroke-width:1.5;stroke-linecap:round"/>`
      ),
    'lagoon-cut'
  );
}

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

/** A palm's frond growing from (0, 0) at angle `a` (0 is up), `L` long, its spine w thick: leaflets along both sides of it. */
function palmFrond(a, L, w, colour) {
  // its spine goes out along its angle, then bends over under its weight: the more, the further it
  // reaches to the side, but never so far that it curls back under itself
  const side = a < 0 ? -1 : 1;
  const over = Math.min(172, Math.abs(a) + 58 + 46 * Math.abs(Math.sin((a * Math.PI) / 180)));
  const n = 19; // (how many steps there are along it)
  /** Which way the spine is going, t of the way along it (0 to 1). */
  const heading = (t) => side * (Math.abs(a) + (over - Math.abs(a)) * t ** 1.25);
  const spine = [[0, 0]];
  for (let k = 1; k <= n; k++) spine.push(go(...spine[k - 1], heading((k - 0.5) / n), (L * 1.1) / n));
  // a leaflet to each side at every step, and one straight ahead at the tip (but none close to the
  // tree, where it's a bare stem)
  let d = '';
  for (let k = 3; k <= n; k++) {
    const t = k / n;
    const [x, y] = spine[k];
    const dir = heading(t);
    const len = L * (0.05 + 0.23 * Math.sin(Math.PI * Math.min(1, 0.14 + t * 0.84)) ** 0.8);
    for (const s of k < n ? [-1, 1] : [0]) {
      // (they lie closer to the spine the nearer they are to its tip, and those on the inside of
      // the bend are shorter, or they'd run into each other)
      const [px, py] = go(x, y, dir + s * (62 - 36 * t), len * (s === side ? 0.84 : 1));
      const [bx, by] = go(x, y, dir, L * 0.036);
      d += `M${fx(x)} ${fx(y)}Q${fx((x + px) / 2 - 0.1 * (py - y) * s)} ${fx((y + py) / 2 + 0.1 * (px - x) * s)} ${fx(px)} ${fx(py + len * 0.1)}Q${fx((bx + px) / 2)} ${fx((by + py) / 2)} ${fx(bx)} ${fx(by)}Z`;
    }
  }
  const stem = spine.map(([x, y], i) => `${i ? 'L' : 'M'}${fx(x)} ${fx(y)}`).join('');
  return `<path d="${stem}" style="fill:none;stroke:${colour};stroke-width:${fx(Math.max(1, w))};stroke-linecap:round;stroke-linejoin:round"/><path d="${d}" style="fill:${colour}"/>`;
}

/** The fronds of a palm whose heart is at (0, 0), each about `R` long. lean: which way the tree leans (-1 or 1). */
function palmCrown(r, R, lean, colour, back) {
  let far = '';
  let near = '';
  const list = [-128, -100, -72, -46, -18, 14, 44, 70, 98, 126];
  list.forEach((a0, i) => {
    const a = a0 + between(r, -6, 6) + lean * 8;
    const L = R * between(r, 0.84, 1.08) * (1 - Math.abs(a0) / 700);
    const d = palmFrond(a, L, R * 0.022, i % 2 ? back : colour);
    if (i % 2) far += d;
    else near += d;
  });
  return `${far}${near}<circle cx="${fx(R * 0.03)}" cy="${fx(R * 0.07)}" r="${fx(R * 0.05)}" style="fill:${colour}"/><circle cx="${fx(-R * 0.05)}" cy="${fx(R * 0.06)}" r="${fx(R * 0.045)}" style="fill:${colour}"/>`;
}

/** A long thin cloud about (x, y), cw long; o: how strong. */
const thinCloud = (x, y, cw, o) =>
  `<path d="M${fx(x - cw / 2)} ${fx(y)}Q${fx(x - cw * 0.1)} ${fx(y - cw * 0.055)} ${fx(x + cw / 2)} ${fx(y)}Q${fx(x + cw * 0.06)} ${fx(y + cw * 0.03)} ${fx(x - cw / 2)} ${fx(y)}Z" style="fill:#ffc9a4;fill-opacity:${fx(o)}"/>`;

/** An island on the horizon (at height `sea`), from x0 to x1 and `top` high. */
function isle(r, x0, x1, sea, top, colour) {
  const pts = [[x0, sea + 1]];
  for (let i = 1; i < 6; i++)
    pts.push([x0 + ((x1 - x0) * i) / 6, sea - top * Math.sin((Math.PI * i) / 6) * between(r, 0.7, 1.15)]);
  pts.push([x1, sea + 1]);
  return `<path d="${lumps(pts)}Z" style="fill:${colour}"/>`;
}

/** The low sun's light on the water below it: glints with pointed ends, from `sea` down for `deep`, about x, wider, thicker and further apart nearer to us. R: the sun's radius; n: 0 or 1, for the two sets that take turns. */
function sunDashes(r, x, sea, deep, R, n) {
  let d = '';
  for (let i = 0; i < 17; i++) {
    const t = ((i + (n ? 0.5 : 0)) / 17) ** 1.25;
    const half = R * (1.05 + t * 1.5) * between(r, 0.4, 1);
    const mid = x + between(r, -0.35, 0.35) * R * (1 + t);
    const [x0, x1, y, k] = [mid - half, mid + half, sea + R * 0.05 + deep * t, R * (0.07 + t * 0.1)];
    d += `M${fx(x0)} ${fx(y)}Q${fx(mid)} ${fx(y - k)} ${fx(x1)} ${fx(y)}Q${fx(mid)} ${fx(y + k)} ${fx(x0)} ${fx(y)}Z`;
  }
  return d;
}

// A little fish swimming to the right, in a 40 x 20 box.
const LAGOON_FISH =
  '<path d="M13 7Q16 .2 25 1Q23 2.6 24.4 5Z" style="fill:#8fdcd4"/><path d="M8 10L0 3Q3 10 0 17Z" style="fill:#ffb38a"/><path d="M6 10Q18-1 32 5Q38 8 39 10Q38 13 32 15Q18 21 6 10Z" style="fill:#bdf3ec"/><path d="M8 10Q20 5 38 10Q20 21 8 10Z" style="fill:#7fe0d8"/><path d="M28.4 6.4Q26.4 10 28.4 13.6" style="fill:none;stroke:#5cc4bd;stroke-width:1;stroke-linecap:round"/><circle cx="33" cy="8.5" r="1.4" style="fill:#12333a"/>';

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
 * A <div> of a scene, as HTML (lagoon.css places it absolutely). `cls`: its classes;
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
const screen = (inner, cls = 'lagoon-full') =>
  `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;
/** A small picture as its own element: its top left at (x, y), w wide and h tall, the SVG in a `box` viewBox. */
const sprite = (cls, x, y, w, h, box, inner, vars = {}) =>
  el(
    cls,
    { left: `${fx(x)}px`, top: `${fx(y)}px`, width: `${fx(w)}px`, height: `${fx(h)}px`, ...vars },
    `<svg viewBox="${box}" style="width:100%;height:100%">${inner}</svg>`
  );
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
/**
 * A still part of a scene (one element, such as `strip` and `screen` give), in a layer of its own from the
 * start: for the first one after a place where a win puts its pieces. Otherwise it shares a layer with what's under it, until those pieces
 * come between them: then it gets a new one, and a phone may show a frame before it has painted that, with
 * the part gone.
 */
const stays = (part) =>
  part.replace(
    /^<(\w+)(?: class="([^"]*)")?/,
    (_, tag, cls) => `<${tag} class="${cls ? `${cls} ` : ''}lagoon-stays"`
  );
/** A point `d` away from (x, y) in direction `a` (degrees, 0 is up, clockwise). */
const go = (x, y, a, d) => [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];
/**
 * A picture that rocks about its foot (lagoon-sway): `inner` is drawn about (0, 0),
 * the foot, which goes at (x, y); `box` is how far the drawing reaches from
 * there: [left, up, right, down] in px. `turn`: how many degrees it rocks.
 * `secs`: how long one swing takes; `delay`: how many seconds into it this one
 * is.
 */
function rocker(x, y, box, inner, { turn = 1.2, secs = 7, delay = 0 } = {}) {
  const [l, u, rt, d] = box;
  const w = l + rt;
  const h = u + d;
  return sprite('lagoon-sway', x - l, y - u, w, h, `${fx(-l)} ${fx(-u)} ${fx(w)} ${fx(h)}`, inner, {
    'transform-origin': `${fx(l)}px ${fx(u)}px`,
    '--turn': deg(turn),
    '--d': `${fx(secs)}s`,
    '--delay': `${fx(-delay)}s`,
  });
}

const DARK = '#12333a'; // the palms and the bank, against the light

/** Sky at sunset above calm water, for a scene whose horizon is `at` of the way down (0 to 1). */
const waterAndSky = (at) => {
  /** Where something at `k` of the way through the sky (or, past 1, the water) comes, in %. */
  const pct = (k) => fx((k <= 1 ? at * k : at + (1 - at) * (k - 1)) * 100);
  return el('lagoon-glow', {
    background:
      `linear-gradient(#23454f, #2f5a61 ${pct(0.42)}%, #5f7c78 ${pct(0.74)}%, #b98f7b ${pct(0.93)}%, #e0a17d ${pct(1)}%, ` +
      `#8b8c80 ${pct(1)}%, #47777a ${pct(1.2)}%, #2c5a61 ${pct(1.55)}%, #1f454d)`,
  });
};

/**
 * The sun's light on the water below it, glinting: two sets of dashes taking turns, about x, from
 * the horizon (`sea`) down for `deep` px. R: the sun's radius; m: the box's shorter side.
 */
const glints = (r, x, sea, deep, R, m) =>
  [0, 1]
    .map((n) =>
      el(
        'lagoon-shimmer',
        { inset: '0', '--delay': `${n * -1.7}s` },
        screen(
          `<path d="${sunDashes(r, x, sea, deep * 0.9, R, n)}" style="stroke:#ffcfa0;stroke-width:${fx(Math.max(1.6, m * 0.011))};stroke-linecap:round"/>`
        )
      )
    )
    .join('');

/** A ring on the water about (x, y), `s` px across at its widest. */
const ringAt = (cls, x, y, s, vars) =>
  el(cls, {
    left: `${fx(x - s / 2)}px`,
    top: `${fx(y - s / 2)}px`,
    width: `${fx(s)}px`,
    height: `${fx(s)}px`,
    ...vars,
  });

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="lagoon ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#3b666b, #6f8a82 45%, #c39a82 82%, #dca583)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'palm', name: { en: 'Palm tree', es: 'Palmera' }, draw: (s) => palmTree(s) },
  { id: 'fish', name: { en: 'Fish', es: 'Pez' }, draw: (s) => fish(s) },
  {
    id: 'sunset',
    name: { en: 'Sunset', es: 'Puesta de sol' },
    fills: true,
    wide: true,
    draw: (w, h) => sunset(w, h),
  },
  { id: 'frond', name: { en: 'Palm frond', es: 'Hoja de palmera' }, draw: (s) => frond(s) },
  { id: 'sun', name: { en: 'Sun', es: 'Sol' }, draw: (s) => sun(s) },
  {
    id: 'leaping',
    name: { en: 'Leaping fish', es: 'Peces saltando' },
    fills: true,
    wide: true,
    draw: (w, h) => leapingFish(w, h),
  },
  { id: 'grass', name: { en: 'Tall grass', es: 'Hierba alta' }, draw: (s) => grasses(s) },
  {
    id: 'rings',
    name: { en: 'Rings on the water', es: 'Ondas en el agua' },
    fills: true,
    draw: (w, h) => ripples(w, h),
  },
  {
    id: 'islands',
    name: { en: 'Islands', es: 'Islas' },
    fills: true,
    wide: true,
    draw: (w, h) => islands(w, h),
  },
  {
    id: 'light',
    name: { en: 'Light on the water', es: 'Luz en el agua' },
    fills: true,
    draw: (w, h) => lightOnWater(w, h),
  },
  {
    id: 'clouds',
    name: { en: 'Evening clouds', es: 'Nubes del atardecer' },
    fills: true,
    draw: (w, h) => eveningClouds(w, h),
  },
];
