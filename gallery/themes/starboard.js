/*! Starboard Serenity, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// The deck of a big wooden ship by day, looking out over the starboard rail (so
// the bow is off to the left): a sea that rolls by, clouds, gulls, and an
// island whose treetops sway in the wind. The corner of a sail breathes above.
// It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and starboard.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="starboard.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, lantern } from './starboard.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = lantern(160); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, lantern, dolphin, leap, palmIsland, swell,
// gull, coiledRope, hungRope, deck, grating, shroud.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(101), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="starboard starboard-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/** Starboard Serenity: the view over the starboard rail by day: a sea that rolls by, and an island whose treetops sway. */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const c = HOURS.day;
  const hz = H * (wide ? 0.42 : 0.415);
  const cap = H * (wide ? 0.655 : 0.625);
  const mid = cap + M * (wide ? 0.115 : 0.125);
  const foot = mid + M * (wide ? 0.065 : 0.075);
  const side = { W, M, cap, mid, foot };
  let h = dayPaint();
  h += el('starboard-glow', {
    background: `linear-gradient(#5fb4e6, #9ad4ee ${fx((hz / H) * 55)}%, #dff4f6 ${fx((hz / H) * 100)}%)`,
  });

  // ---- the sky: the sun's glow from the upper right, and clouds going by, the far ones slower ----
  h += strip(W, H, oval(W * (wide ? 0.7 : 0.8), H * 0.03, M * 0.75, 'url(#starboard-sun)'), 0, hz);
  const clouds = wide
    ? [[0.5, 0.31, 0.2], [0.93, 0.33, 0.2], [0.3, 0.35, 0.13], [0.13, 0.24, 0.24], [0.44, 0.17, 0.3], [0.7, 0.25, 0.26]]
    : [[0.2, 0.355, 0.3], [0.96, 0.35, 0.3], [0.52, 0.32, 0.22], [0.8, 0.255, 0.5], [0.24, 0.215, 0.56], [0.62, 0.115, 0.46]]; // prettier-ignore
  const heaps = clouds.map(([x, y, w]) => put(heap(r, (wide ? W * 0.8 : W) * w), W * x, H * y, 1));
  h += band(W, H, 'starboard-clouds', { '--far': `${fx(-W * 0.035)}px`, '--d': '70s' }, heaps.slice(0, 3).join(''), H * 0.2, hz); // prettier-ignore
  h += band(
    W,
    H,
    'starboard-clouds',
    { '--far': `${fx(-W * 0.085)}px`, '--d': '64s' },
    heaps.slice(3).join(''),
    0,
    H * 0.27
  );

  // ---- the sea, a far islet, and the island ----
  let sea = block(-6, hz, W + 12, mid - hz, 'url(#starboard-sea)');
  const isletX = W * (wide ? 0.36 : 0.16);
  sea += area(
    `M${fx(isletX - M * 0.13)} ${fx(hz)}Q${fx(isletX - M * 0.07)} ${fx(hz - M * 0.035)} ${fx(isletX - M * 0.02)} ${fx(hz - M * 0.042)}T${fx(isletX + M * 0.06)} ${fx(hz - M * 0.02)}T${fx(isletX + M * 0.15)} ${fx(hz)}Z`,
    'url(#starboard-far)'
  );
  sea += line(`M-6 ${fx(hz)}H${fx(W + 6)}`, '#d6f4f6', 1.4, 0.7);
  const iw = wide ? M * 0.72 : W * 0.72;
  const [ix, iy] = [W * (wide ? 0.63 : 0.62), hz + M * 0.022];
  // (the shallows round it, and what it does to the light on the water)
  sea += oval(ix, iy + M * 0.012, iw * 0.62, '#7fe0d3', M * 0.026, 0.65);
  const { behind, woods, front, crowns } = island(r, ix, iy, iw);
  h += strip(W, H, sea + behind, hz - M * 0.27, mid + 2);
  h += leaning(woods);
  // (light on the water: half of it comes and goes)
  const lights = [0, 1].map(() => line(glints(r, 0, W, hz, mid, Math.round(W / 18), M * 0.07), '#ffffff', 1.3, 0.8)); // prettier-ignore
  h += strip(W, H, front + `<g style="opacity:.6">${lights[0]}</g>`, hz - M * 0.16, mid + 2);
  h += waving(crowns);
  h += band(W, H, 'starboard-glints', {}, lights[1], hz, mid);

  // ---- the swells, and gulls over them ----
  const deep = mid - hz;
  const ROWS = [
    [0.2, 0.1, 0.02, '#36a9c6', '#a8e6ea'],
    [0.36, 0.16, 0.035, '#2fa2c0', '#b4ecec'],
    [0.56, 0.24, 0.055, '#2a9aba', '#c3f1ef'],
    [0.8, 0.34, 0.08, '#238fb0', '#d2f6f3'],
  ];
  ROWS.forEach(([at, long, amp, colour, lit], i) => {
    // (each goes down to where the next one hides it)
    const next = ROWS[i + 1];
    const down = next ? hz + deep * next[0] + M * next[2] * 0.5 : mid + 2;
    h += swells(W, hz + deep * at, down, M * long, M * amp * 0.5, colour, lit, i * 0.31);
    // (a win's dolphins leap from behind the nearest one)
    if (i === 2) h += '<div class="starboard-full starboard-water"></div>';
  });
  const [gx, gy] = [W * (wide ? 0.44 : 0.36), H * (wide ? 0.25 : 0.29)];
  h += part(
    'starboard-gulls',
    [gx - M * 0.03, gy - M * 0.06, M * 0.17, M * 0.09],
    gulls([
      [gx, gy, M * 0.026],
      [gx + M * 0.07, gy - M * 0.035, M * 0.019],
      [gx + M * 0.115, gy + M * 0.012, M * 0.015],
    ]),
    { '--x': `${fx(M * 0.16)}px`, '--y': `${fx(-M * 0.05)}px` }
  );

  // ---- the ship: the shrouds, up from outside the rail; its side, the deck, and what's on it ----
  const feet = (wide ? [0.03, 0.075, 0.12, 0.165] : [-0.02, 0.08, 0.18, 0.28]).map((x) => [
    x * W,
    cap - M * 0.005,
  ]);
  const apex = wide ? [W * 0.3, -H * 0.5] : [W * 0.52, -H * 0.42];
  let ship = shrouds(feet, apex, M * (wide ? 0.0085 : 0.0115), c, wide ? 0.05 : 0.047);
  const rail = starboardRail(r, side, c);
  ship += rail.h;
  ship += deckAcross(r, W, foot, H, hz, c) + starboardWear(side, H, hz, rail, c);
  ship += railShadow(side, rail, M * 0.13);
  const { onRail, sail, near } = mastAndLines({ ...side, H, wide, hz, c, rail });
  h += stays(screen(ship + onRail)) + sail + screen(near);
  layout.starboard = { M, wide, hz, cap, deep };
  return `<div class="starboard-full starboard-aboard">${h}</div>`;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The wind fills the
 * sail, a pod of dolphins leaps along beside the ship, and gulls go up past the
 * rail.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.starboard-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 1.6);
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
  // The win's pieces come in lots, as some go behind things in the scene. These
  // are the places of the first ones; what's left goes on top of it all.
  const places = ['.starboard-water'];
  const layers = drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight).map((lot, i) => {
    // (one lot, in a layer of its own at its place)
    const layer = document.createElement('div');
    layer.className = 'starboard-win';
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
 * Win for Starboard Serenity: the wind fills the sail (that's in the stylesheet), a pod of dolphins leaps along beside the ship,
 * gulls go up past the rail, and the sun glitters on the sea.
 */
function drawWin(r, W, H) {
  const { M, wide, hz, deep, cap } = layout.starboard;
  // ---- in the water, behind the nearest swell ----
  let water = '';
  for (let i = 0; i < 26; i++) {
    const t = r();
    const q = M * (0.012 + 0.024 * t);
    water += el('starboard-sparkle', { left: `${fx(r() * W - q)}px`, top: `${fx(hz + deep * (0.03 + 0.7 * t) - q)}px`, width: `${fx(q * 2)}px`, height: `${fx(q * 2)}px`, '--t': `${fx(0.25 + r() * 2.9)}s` }); // prettier-ignore
  }
  const line0 = hz + deep * 0.86; // where they come out of the water
  // each: where along the window it comes out, how far down the sea, how big, and when
  const pod = wide
    ? [[0.62, 0.72, 0.2, 0.25], [0.86, 0.9, 0.27, 0.5], [0.5, 0.9, 0.24, 1], [0.72, 0.8, 0.22, 1.5], [0.92, 0.94, 0.27, 1.875]]
    : [[0.72, 0.72, 0.26, 0.25], [1.02, 0.88, 0.36, 0.5], [0.64, 0.86, 0.32, 1], [0.94, 0.76, 0.28, 1.5], [0.86, 0.94, 0.38, 1.875]]; // prettier-ignore
  for (const [x, down, size, t] of pod) {
    const w = M * size;
    const y = hz + (line0 - hz) * down;
    const [x0, far] = [W * x, w * 1.75];
    const high = w * 0.98;
    water += spray(r, x0, y, w * 0.5, t) + spray(r, x0 - far, y, w * 0.62, t + 0.95);
    water += el(
      'starboard-leap',
      { left: `${fx(x0 - far - w * 0.6)}px`, top: `${fx(y - w * 2)}px`, width: `${fx(far + w * 1.2)}px`, height: `${fx(w * 2)}px`, '--t': `${t}s`, '--far': `${fx(-far)}px`, '--high': `${fx(-high)}px` },
      `<div class="starboard-along"><div class="starboard-over"><svg viewBox="-90 -50 180 105" style="left:${fx(far + w * 0.04)}px;top:${fx(w * 1.72)}px;width:${fx(w * 1.12)}px;height:${fx(w * 0.6533)}px">${`<g transform="scale(-1 1)">${LEAPER}</g>`}</svg></div></div>`
    ); // prettier-ignore
  }
  // ---- in the air, over everything: gulls going up to the left, as if we had startled them ----
  let air = '';
  const flock = wide
    ? [[0.98, 0.7, 0.062, 0.3], [1.02, 0.5, 0.05, 0.5], [1.03, 0.82, 0.07, 0.7], [1.0, 0.6, 0.042, 0.95], [1.04, 0.4, 0.055, 1.15]]
    : [[1.05, 0.72, 0.105, 0.3], [1.08, 0.5, 0.08, 0.5], [1.1, 0.82, 0.12, 0.7], [1.05, 0.6, 0.07, 0.95], [1.1, 0.38, 0.09, 1.15]]; // prettier-ignore
  for (const [x, y, size, t] of flock) {
    const q = M * size;
    air += el(
      'starboard-startled',
      { left: `${fx(W * x)}px`, top: `${fx(cap * y - q)}px`, width: `${fx(q * 2)}px`, height: `${fx(q * 2)}px`, '--x': `${fx(-W * 1.25)}px`, '--y': `${fx(-H * between(r, 0.2, 0.34))}px`, '--t': `${t}s` },
      `<div class="starboard-beat" style="--d:${fx(between(r, 0.2, 0.26))}s">${gullParts('-30 -30 60 60')}</div>`
    ); // prettier-ignore
  }
  return [water, air];
}

// ---------------- one thing at a time ----------------

/** The green lantern of a ship's starboard side, `size` px tall. */
export const lantern = (size) =>
  painted(
    size,
    size,
    screen(oval(size / 2, size * 0.6, size * 0.5, 'url(#starboard-green)')) +
      whole('-60 -18 120 120', lamp('#2fae62', '#c8ffd2', HOURS.day))
  );

/** A dolphin at the top of its leap, `size` px across. leap() makes it go in and come out again. */
export const dolphin = (size) =>
  painted(
    size,
    size,
    `<div class="starboard-aloft"><div class="starboard-diver">${whole('-92 -92 184 184', LEAPER)}</div></div>`
  );
/** Make a dolphin leap: place is the element it was put in. */
export const leap = (place) => play(place, 'starboard-diver', 1500);

/** An island with palms, out at sea, over a box of `w` x `h` px: its treetops sway. */
export function palmIsland(w, h) {
  const hz = h * 0.66;
  const long = Math.min(w * 0.86, h * 2);
  const [x, y] = [w / 2, hz + long * 0.026];
  const { behind, woods, front, crowns } = island(seeded(5), x, y, long);
  const sky = `<div class="starboard-fills starboard-sky"></div>`;
  const sea =
    block(0, hz, w, h - hz, 'url(#starboard-sea)') +
    oval(x, y + long * 0.012, long * 0.62, '#7fe0d3', long * 0.036, 0.65);
  return painted(
    w,
    h,
    sky + screen(sea + behind) + leaning(woods) + screen(front) + waving(crowns) + rolling(w, h, [[0.8, 0.3, 0.05], [0.9, 0.5, 0.08]], Math.min(w, h)),
    'starboard-cut'
  ); // prettier-ignore
}

/** A sea that rolls by, over a box of `w` x `h` px. */
export const swell = (w, h) =>
  painted(
    w,
    h,
    screen(block(0, 0, w, h, 'url(#starboard-sea)')) +
      rolling(w, h, [[0.16, 0.28, 0.05], [0.32, 0.4, 0.08], [0.52, 0.6, 0.12], [0.76, 0.86, 0.17]], Math.min(w, h)),
    'starboard-cut'
  ); // prettier-ignore

/** A gull beating its wings where it is, `size` px across. */
export const gull = (size) =>
  painted(
    size,
    size,
    `<div class="starboard-aloft"><div class="starboard-beat" style="--d:.34s">${gullParts('-32 -32 64 64')}</div></div>`
  );

/** A rope coiled up on the deck, `size` px across. */
export const coiledRope = (size) =>
  painted(size, size, screen(flatCoil(size / 2, size * 0.56, size * 0.43, 0.42, HOURS.day)));

/** A coil of rope hung on a pin, `size` px tall. It swings. */
export const hungRope = (size) =>
  painted(
    size,
    size,
    sprite(
      'starboard-swings',
      0,
      0,
      size,
      size,
      `0 0 ${size} ${size}`,
      line(`M${fx(size / 2)} ${fx(size * 0.04)}V${fx(size * 0.62)}`, HOURS.day.railDark, size * 0.07) +
        line(`M${fx(size * 0.51)} ${fx(size * 0.05)}V${fx(size * 0.18)}`, HOURS.day.railLit, size * 0.036) +
        hungCoil(size / 2, size * 0.18, size * 0.42, HOURS.day)
    )
  );

/** The planks of a deck in the sun, over a box of `w` x `h` px: worn, and one of them mended. */
export function deck(w, h) {
  const c = HOURS.day;
  const far = -h * 0.9;
  const { at, spot, plank } = deckPlaces(seeded(2), { cx: w / 2, W: w, y0: 0, y1: h, hz: far, n: DECK_ROWS });
  const marks = { worn: 2, knots: 3, cracks: 4, nicks: 6, scuffs: 3 };
  return painted(
    w,
    h,
    screen(
      deckAcross(seeded(8), w, 0, h, far, c) +
        wear(seeded(21), at, spot, plank, marks, c) +
        mended(at, [w * -0.12, w * 0.2], [plank * 4, plank * 5], plank * 0.05, c)
    ),
    'starboard-cut'
  );
}

/** A grating over a hatch in the deck, `size` px across. */
export const grating = (size) =>
  painted(
    size,
    size,
    screen(hatch(size * 0.5, size * 0.22, size * 0.8, size * 0.44, -size * 0.9, size, HOURS.day))
  );

/** The shrouds that a crew climbs by, over a box of `w` x `h` px, against the sky. */
export function shroud(w, h) {
  const q = Math.min(w, h);
  const feet = [0.08, 0.3, 0.52, 0.74].map((x) => [x * w, h * 0.92]);
  return painted(
    w,
    h,
    `<div class="starboard-fills starboard-sky"></div>` +
      screen(shrouds(feet, [w * 1.05, -h * 1.6], q * 0.032, HOURS.day, 0.066)),
    'starboard-cut'
  );
}

// ---------------- how they're drawn ----------------

/** How solid a shape is, as a bit of CSS (nothing when it's fully solid). */
function see(name, o) {
  return o < 1 ? `;${name}-opacity:${o}` : '';
}

/** A filled shape. `o`: how solid (0 to 1). */
function area(d, colour, o = 1) {
  return `<path d="${d}" style="fill:${colour}${see('fill', o)}"/>`;
}

/** A line `w` thick, round at its ends. o: how strong. */
function line(d, colour, w, o = 1) {
  return `<path d="${d}" style="stroke:${colour};stroke-width:${fx(w)};stroke-linecap:round;stroke-linejoin:round${see('stroke', o)}"/>`;
}

/** A box, its corners rounded by `q`. o: how strong. */
const block = (x, y, w, h, colour, q = 0, o = 1) =>
  `<rect x="${fx(x)}" y="${fx(y)}" width="${fx(w)}" height="${fx(h)}"${q ? ` rx="${fx(q)}"` : ''} style="fill:${colour}${see('fill', o)}"/>`;

/** An oval (a circle if `ry` is left out). o: how strong. */
function oval(x, y, rx, colour, ry = rx, o = 1) {
  return `<ellipse cx="${fx(x)}" cy="${fx(y)}" rx="${fx(rx)}" ry="${fx(ry)}" style="fill:${colour}${see('fill', o)}"/>`;
}

// What the ship is made of, by day, at dusk and at night: planks, the seams between them, the rail
// (its face, its top in the light, and in shade), rope, tarred rope, iron and brass.
const HOURS = {
  day: {
    plank: '#cf9a62',
    plankLit: '#e2b57e',
    plankDark: '#b27c48',
    worn: '#f1c98f',
    seam: '#6f4526',
    rail: '#94552d',
    railLit: '#d99a5c',
    railDark: '#663516',
    rope: '#c9a56c',
    ropeLit: '#f0d9a4',
    ropeDark: '#8a673a',
    tar: '#5b4532',
    tarLit: '#8a6e50',
    iron: '#4a4f58',
    ironLit: '#8b929d',
    brass: '#d9a441',
    brassLit: '#ffe39a',
    brassDark: '#8f6420',
  },
  dusk: {
    plank: '#80545a',
    plankLit: '#a87063',
    plankDark: '#5f3d4d',
    worn: '#cf957a',
    seam: '#2f1c34',
    rail: '#5e3442',
    railLit: '#e59563',
    railDark: '#341d33',
    rope: '#a27a66',
    ropeLit: '#eab98d',
    ropeDark: '#573b46',
    tar: '#2b1b35',
    tarLit: '#8a5058',
    iron: '#2f2a42',
    ironLit: '#8c7488',
    brass: '#cf9040',
    brassLit: '#ffe09a',
    brassDark: '#6f4327',
  },
  night: {
    plank: '#62422b',
    plankLit: '#80583a',
    plankDark: '#432b1a',
    worn: '#a57649',
    seam: '#1f130b',
    rail: '#54331f',
    railLit: '#b47a45',
    railDark: '#2a180d',
    rope: '#947549',
    ropeLit: '#ddbd80',
    ropeDark: '#4d3a20',
    tar: '#241a12',
    tarLit: '#5c4630',
    iron: '#2b2a30',
    ironLit: '#74707a',
    brass: '#c79239',
    brassLit: '#ffe3a0',
    brassDark: '#6b4719',
  },
};

/** Rope along the line `d`, `w` thick: its shaded side, its light one, and the turns of its strands. */
const rope = (d, w, c) =>
  line(d, c.ropeDark, w) +
  line(d, c.rope, w * 0.72) +
  `<path d="${d}" style="stroke:${c.ropeLit};stroke-width:${fx(w * 0.5)};stroke-dasharray:${fx(w * 0.45)} ${fx(w * 0.75)};stroke-opacity:.75"/>`;

/** A coil of rope hung on a pin at (x, y): `q` px across and twice as long. */
function hungCoil(x, y, q, c) {
  let h = '';
  for (let i = 0; i < 5; i++) {
    const [w, tall] = [q * (0.2 + i * 0.075), q * (0.72 + i * 0.09)];
    h += rope(
      `M${fx(x)} ${fx(y)}C${fx(x - w * 2)} ${fx(y + tall * 0.5)} ${fx(x - w * 1.6)} ${fx(y + tall * 1.5)} ${fx(x)} ${fx(y + tall * 1.55)}C${fx(x + w * 1.6)} ${fx(y + tall * 1.5)} ${fx(x + w * 2)} ${fx(y + tall * 0.5)} ${fx(x)} ${fx(y)}`,
      q * 0.11,
      c
    );
  }
  // (the turn that holds it together)
  return (
    h +
    rope(
      `M${fx(x - q * 0.34)} ${fx(y + q * 0.42)}Q${fx(x)} ${fx(y + q * 0.56)} ${fx(x + q * 0.34)} ${fx(y + q * 0.4)}`,
      q * 0.13,
      c
    )
  );
}

/** A coil of rope lying on the deck, its middle at (x, y), q px from there to its edge, seen from the side: `flat` as high as it's wide. */
function flatCoil(x, y, q, flat, c) {
  let h = oval(x + q * 0.08, y + q * flat * 0.32, q * 1.12, '#2a1406', q * flat * 1.1, 0.28);
  for (let layer = 0; layer < 3; layer++) {
    const up = y - layer * q * 0.13;
    for (let i = 0; i < 4 - layer; i++) {
      const w = q * (1 - i * 0.2 - layer * 0.07);
      h += rope(
        `M${fx(x - w)} ${fx(up)}A${fx(w)} ${fx(w * flat)} 0 1 1 ${fx(x + w)} ${fx(up)}A${fx(w)} ${fx(w * flat)} 0 1 1 ${fx(x - w)} ${fx(up)}`,
        q * 0.17,
        c
      );
    }
  }
  return h;
}

/**
 * Turned balusters, standing at each of `xs`, from y0 down to y1, `w` px at their thickest: one path for
 * each tone, however many there are.
 */
function balusters(xs, y0, y1, w, c) {
  const tall = y1 - y0;
  // half its outline: [how far down (0 to 1), how far out (parts of w/2)]
  const turned = [
    [0, 0.8], [0.09, 0.8], [0.11, 0.42], [0.17, 0.42], [0.19, 0.66], [0.23, 0.66], [0.25, 0.4], [0.36, 0.52],
    [0.52, 0.86], [0.66, 1], [0.76, 0.82], [0.83, 0.42], [0.86, 0.66], [0.9, 0.66], [0.91, 0.8], [1, 0.8],
  ]; // prettier-ignore
  /** The part of all of them between two sides (-1 the left edge, 1 the right). */
  const slice = (a, b) =>
    xs
      // (one baluster)
      .map((x) => {
        const one = [...turned.map(([t, q]) => [a * q, t]), ...turned.map(([t, q]) => [b * q, t]).reverse()];
        return `M${one.map(([q, t]) => `${fx(x + (q * w) / 2)} ${fx(y0 + t * tall)}`).join('L')}Z`;
      })
      .join('');
  return (
    area(slice(-1, 1), c.rail) +
    area(slice(-1, -0.35), c.railDark, 0.75) +
    area(slice(0.35, 0.8), c.railLit, 0.7)
  );
}

/** Its lantern: brass, with glass of the colour `glass` (`light`: where the flame is), about (0, 0) where it hangs, 56 wide and 104 tall. */
const lamp = (glass, light, c) =>
  line('M-13 14A13 13 0 1 1 13 14', c.brassDark, 3.4) +
  area('M-8 13H8L20 27H-20Z', c.brass) +
  area('M-8 13H-1L-6 27H-20Z', c.brassLit, 0.7) +
  block(-23, 27, 46, 6, c.brassDark, 2) +
  block(-23, 27, 46, 2.4, c.brassLit, 1.2, 0.8) +
  area('M-19 33H19L23 84H-23Z', glass) +
  oval(0, 62, 15, light, 20, 0.55) +
  oval(0, 64, 7, '#ffffff', 12, 0.75) +
  area('M-15 36H-9L-12 81H-18.5Z', '#ffffff', 0.35) +
  // (its bars)
  line('M-19 33L-23 84M19 33L23 84M0 33V84', c.brassDark, 3) +
  line('M-21 58H21', c.brassDark, 2.4) +
  block(-26, 84, 52, 7, c.brass, 2) +
  block(-26, 84, 52, 2.6, c.brassLit, 1.3, 0.85) +
  block(-19, 91, 38, 8, c.brassDark, 2);

/** A smooth closed line that goes round `pts` ([x, y] each), passing between them. */
const round = (pts) => {
  /** Halfway from the i-th to the next one. */
  const half = (i) => {
    const [a, b] = [pts[i % pts.length], pts[(i + 1) % pts.length]];
    return `${fx((a[0] + b[0]) / 2)} ${fx((a[1] + b[1]) / 2)}`;
  };
  return `M${half(pts.length - 1)}${pts.map((p, i) => `Q${fx(p[0])} ${fx(p[1])} ${half(i)}`).join('')}Z`;
};

/**
 * What years at sea have done to a piece of wood: paler stretches where it's worn smooth, knots, cracks along
 * its grain, nicks, and scuffs. q: how wide the piece is (a plank, a rail), px: its marks stay within it.
 * `at(a, b)`: where a place on it is in the picture, a px along its grain and b across it; `spot()`: the middle of a
 * plank somewhere in view, [a, b]; n: how many of each. It's meant to be seen only by someone who looks.
 */
function wear(r, at, spot, q, { worn = 0, knots = 0, cracks = 0, nicks = 0, scuffs = 0 }, c) {
  /** An oval round (a, b), `long` to each side along the grain and `deep` across it, not quite even. */
  const patch = (a, b, long, deep) =>
    round(
      // (one point of its edge)
      Array.from({ length: 9 }, (_, i) => {
        const t = (i / 9) * Math.PI * 2;
        const k = between(r, 0.82, 1.14);
        return at(a + Math.cos(t) * long * k, b + Math.sin(t) * deep * k);
      })
    );
  /** A sliver from (a, b), `long` px along the grain and `deep` at its thickest, turned by `turn` (radians). */
  const sliver = (a, b, long, deep, turn = 0) => {
    const [x, y] = [Math.cos(turn), Math.sin(turn)];
    const [p, u, v, e] = [
      [a, b],
      [a + (x * long) / 2 - y * deep, b + (y * long) / 2 + x * deep],
      [a + (x * long) / 2 + y * deep, b + (y * long) / 2 - x * deep],
      [a + x * long, b + y * long],
    ].map(([i, j]) => at(i, j).map(fx).join(' '));
    return `M${p}Q${u} ${e}Q${v} ${p}Z`;
  };
  let [pale, dark, rims, thin, lit] = ['', '', '', '', ''];
  /** One of those places, moved across the plank by up to `k` of its width. */
  const beside = (k) => {
    const [a, b] = spot();
    return [a, b + between(r, -k, k) * q];
  };
  for (let i = 0; i < worn; i++) {
    const [a, b] = beside(0.04);
    const [long, deep] = [q * between(r, 1.6, 3.4), q * between(r, 0.26, 0.38)];
    pale += patch(a, b, long, deep) + patch(a + long * 0.1, b, long * 0.7, deep * 0.55);
  }
  for (let i = 0; i < knots; i++) {
    const [a, b] = beside(0.14);
    const k = q * between(r, 0.13, 0.22);
    dark += patch(a, b, k * 0.8, k * 0.5);
    rims += patch(a, b, k * 1.5, k * 0.95) + patch(a, b, k * 2.4, k * 1.35);
  }
  for (let i = 0; i < cracks; i++) {
    const [a, b] = beside(0.34);
    const long = q * between(r, 0.9, 2.4);
    const thick = Math.max(0.5, q * 0.026);
    dark +=
      sliver(a, b, long, thick, between(r, -0.02, 0.02)) +
      sliver(a + long * 0.55, b + q * 0.06, long * 0.6, thick * 0.7);
  }
  for (let i = 0; i < nicks; i++) {
    const [a, b] = beside(0.36);
    const [long, turn] = [q * between(r, 0.14, 0.32), between(r, -0.9, 0.9)];
    dark += sliver(a, b, long, q * 0.04, turn);
    lit += sliver(a + q * 0.01, b + q * 0.045, long * 0.9, q * 0.024, turn);
  }
  for (let i = 0; i < scuffs; i++) {
    const [a, b] = beside(0.2);
    const turn = between(r, -0.3, 0.3);
    for (let k = 0; k < 3; k++) {
      const long = q * between(r, 0.35, 0.95);
      const [x, y] = [a + between(r, 0, q * 0.3), b + (k - 1) * q * between(r, 0.06, 0.11)];
      thin += `M${at(x, y).map(fx).join(' ')}L${at(x + Math.cos(turn) * long, y + Math.sin(turn) * long)
        .map(fx)
        .join(' ')}`;
    }
  }
  return (
    (pale && area(pale, c.worn, 0.17)) +
    (rims && line(rims, c.seam, 1, 0.38)) +
    (dark && area(dark, c.seam, 0.62)) +
    (lit && area(lit, c.worn, 0.6)) +
    (thin && line(thin, c.worn, 1.1, 0.5))
  );
}

/** Chips out of the edge of a rail or a beam: `n` of them between x0 and x1, down from its edge at y. q: how big. */
function chips(r, x0, x1, y, q, n, c) {
  let [out, raw] = ['', ''];
  for (let i = 0; i < n; i++) {
    const [x, w, d] = [between(r, x0, x1), q * between(r, 0.7, 1.7), q * between(r, 0.28, 0.5)];
    out += `M${fx(x)} ${fx(y - 0.6)}L${fx(x + w * 0.22)} ${fx(y + d)}L${fx(x + w * 0.6)} ${fx(y + d * 0.7)}L${fx(x + w)} ${fx(y - 0.6)}Z`;
    raw += `M${fx(x + w * 0.22)} ${fx(y + d)}L${fx(x + w * 0.6)} ${fx(y + d * 0.7)}L${fx(x + w)} ${fx(y - 0.6)}`;
  }
  return area(out, c.railDark, 0.75) + line(raw, c.worn, 1, 0.7);
}

/** A plank that has been mended: a paler piece let into it from a0 to a1 along the grain and b0 to b1 across it, with a nail in each corner. at: see `wear`; q: how big a nail's head is. */
function mended(at, [a0, a1], [b0, b1], q, c) {
  const corners = [[a0, b0], [a1, b0], [a1, b1], [a0, b1]].map(([a, b]) => at(a, b)); // prettier-ignore
  const [ia, ib] = [(a1 - a0) * 0.09, (b1 - b0) * 0.22];
  let nails = '';
  for (const a of [a0 + ia, a1 - ia]) for (const b of [b0 + ib, b1 - ib]) nails += ring(...at(a, b), q);
  let grain = '';
  for (const t of [0.35, 0.62]) {
    const b = b0 + (b1 - b0) * t;
    grain += `M${at(a0 + ia * 2, b)
      .map(fx)
      .join(' ')}L${at(a1 - ia * (t < 0.5 ? 4 : 2), b)
      .map(fx)
      .join(' ')}`;
  }
  const edge = `M${corners.map((p) => p.map(fx).join(' ')).join('L')}Z`;
  return (
    area(edge, c.worn, 0.55) +
    line(grain, c.plankDark, 1, 0.6) +
    line(edge, c.seam, 1.6, 0.9) +
    area(nails, c.seam, 0.85)
  );
}

/**
 * Places on a flat deck, for `wear` and `mended`: at(a, b) is a px along its planks and b across them, both as big
 * as they'd look at y1, where the deck is nearest to us (y0: its far edge; hz: the horizon). n: how many planks; plank: how
 * wide one is, for a deck whose planks run away from us, the middle one straight ahead of cx (left out, they run
 * from side to side). Returns { at, spot: the middle of a plank somewhere in view, plank, deep: how far the deck goes }.
 */
function deckPlaces(r, { cx, W, y0, y1, hz, n, plank }) {
  const [far, near] = [1 / (y0 - hz), 1 / (y1 - hz)];
  const deep = (y1 - y0) * 1.7;
  /** How far below the horizon is what's b px along, towards us. */
  const drop = (b) => 1 / (far + ((near - far) * b) / deep);
  /** The place x px to the right of the middle and b towards us. */
  const flat = (x, b) => [cx + (x * drop(b)) / (y1 - hz), hz + drop(b)];
  if (!plank) {
    /** The middle of a row, somewhere in view. */
    const spot = () => {
      const b = ((Math.floor(r() * n) + 0.5) * deep) / n;
      return [((between(r, 0.02, 0.98) * W - cx) * (y1 - hz)) / drop(b), b];
    };
    return { at: flat, spot, plank: deep / n, deep };
  }
  /** The middle of a plank, somewhere in view. */
  const spot = () => {
    const a = r() * deep;
    const side = Math.min((n - 1) / 2, Math.floor((((W / 2) * (y1 - hz)) / drop(a) - plank / 2) / plank));
    return [a, plank * Math.round(between(r, -side, side))];
  };
  // (at: the same, along the planks first)
  return { at: (a, b) => flat(b, a), spot, plank, deep };
}

// how many planks there are from the rail to us, when we look across the deck
const DECK_ROWS = 7;

/**
 * The deck as it is when we look across it: its planks run from side to side, wider the nearer they are,
 * with here and there the end of one. From y0 down to y1; hz: the height of the horizon.
 */
function deckAcross(r, W, y0, y1, hz, c) {
  const ROWS = DECK_ROWS;
  /** How far down the edge of row i is, counted from the far one. */
  const at = (i) => {
    // (as far away as the edges of planks of one width look, on a flat deck)
    const [far, near] = [1 / (y0 - hz), 1 / (y1 - hz)];
    return hz + 1 / (far + ((near - far) * i) / ROWS);
  };
  let [tones, seams, ends, pegs, grain] = ['', '', '', '', ''];
  for (let i = 0; i < ROWS; i++) {
    const [a, b] = [at(i), at(i + 1)];
    const deep = b - a;
    seams += `M-6 ${fx(b)}H${fx(W + 6)}`;
    // (where its planks end, about as far apart whatever the row)
    const long = (b - hz) * 2.1;
    let x = -long * r();
    while (x < W) {
      const to = x + long * between(r, 0.8, 1.2);
      // (an end leans towards the point straight ahead)
      const lean = (px) => ((px - W / 2) * deep) / (b - hz);
      const tone = r();
      tones += area(
        `M${fx(x - lean(x))} ${fx(a)}H${fx(to - lean(to))}L${fx(to)} ${fx(b)}H${fx(x)}Z`,
        tone < 0.5 ? c.plankLit : c.plankDark,
        Math.abs(tone - 0.5) * 0.75
      );
      ends += `M${fx(to - lean(to))} ${fx(a)}L${fx(to)} ${fx(b)}`;
      for (const s of [-1, 1])
        for (const t of [0.28, 0.74]) {
          const px = to + s * deep * 0.24;
          pegs += ring(px - lean(px) * (1 - t), a + deep * t, Math.max(0.7, deep * 0.045));
        }
      for (let k = 0; k < 3; k++) {
        const gy = a + deep * between(r, 0.2, 0.85);
        const gx = between(r, x, to);
        const gl = long * between(r, 0.12, 0.34);
        grain += `M${fx(gx)} ${fx(gy)}q${fx(gl / 2)} ${fx(deep * between(r, -0.07, 0.07))} ${fx(gl)} 0`;
      }
      x = to;
    }
  }
  return (
    block(-6, y0, W + 12, y1 - y0 + 2, c.plank) +
    tones +
    line(grain, c.plankDark, 1, 0.55) +
    line(seams + ends, c.seam, 1.6, 0.9) +
    `<path d="${seams}" transform="translate(0 1.4)" style="stroke:${c.plankLit};stroke-width:1;stroke-opacity:.7"/>` +
    area(pegs, c.seam, 0.75)
  );
}

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

/** A part of a scene that moves by itself: `inner` is drawn in px of the window, and the part is the box [x, y, w, h] of it. cls: how it moves (starboard.css); vars: what that reads. */
const part = (cls, [x, y, w, h], inner, vars) =>
  sprite(cls, x, y, w, h, `${fx(x)} ${fx(y)} ${fx(w)} ${fx(h)}`, inner, vars);

/** What Starboard Serenity is painted with: its gradients. */
const dayPaint = () =>
  defs(
    lin('starboard-sea', [
      [0, '#2f8fc0'],
      [0.12, '#3aa3cb'],
      [0.45, '#35b4c6'],
      [1, '#1f93ad'],
    ]) +
      lin('starboard-cloud', [
        [0, '#ffffff'],
        [0.55, '#f8fcff'],
        [1, '#c8dff0'],
      ]) +
      lin('starboard-far', [
        [0, '#8fb9c9'],
        [1, '#b7d8df'],
      ]) +
      lin(
        'starboard-hill',
        [
          [0, '#5f9d86'],
          [0.55, '#7ab88b'],
          [1, '#a3d39a'],
        ],
        [0, 0, 1, 0]
      ) +
      lin('starboard-wood', [
        [0, '#2f8a55'],
        [1, '#1e6a49'],
      ]) +
      lin('starboard-sand', [
        [0, '#fbe9b9'],
        [1, '#e8c98a'],
      ]) +
      lin(
        'starboard-mast',
        [
          [0, '#5d3115'],
          [0.3, '#a9683a'],
          [0.62, '#d59a60'],
          [1, '#7d4721'],
        ],
        [0, 0, 1, 0]
      ) +
      lin(
        'starboard-sail',
        [
          [0, '#e6d2aa'],
          [0.4, '#fbf2dd'],
          [1, '#fffaf0'],
        ],
        [0, 1, 0.7, 0]
      ) +
      lin('starboard-face', [
        [0, '#a8653a'],
        [0.5, '#8a4c27'],
        [1, '#6b3719'],
      ]) +
      rad('starboard-sun', [
        [0, '#fffef6', 0.95],
        [0.3, '#fffdf0', 0.5],
        [1, '#fffdf0', 0],
      ]) +
      rad('starboard-green', [
        [0, '#8dffae', 0.6],
        [0.4, '#6ff29a', 0.26],
        [1, '#6ff29a', 0],
      ])
  );

/**
 * A heaped cloud, `w` px wide, its flat foot at (0, 0) and its middle there: a row of round heads, the
 * highest near the middle, with light on their upper right and shade between them.
 */
function heap(r, w) {
  const n = Math.max(5, Math.round(between(r, 6, 8.4)));
  const peak = between(r, 0.38, 0.62);
  // (one round top of the cloud)
  const tops = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const rise = Math.sin(
      Math.PI * Math.min(1, t < peak ? (t / peak) * 0.5 : 0.5 + ((t - peak) / (1 - peak)) * 0.5)
    );
    return [(t - 0.5) * w * 0.9, -w * (0.03 + 0.27 * rise ** 1.25 * between(r, 0.82, 1.1))];
  });
  /** Its outline through those tops, `k` as high as they are, `dx` to the side. */
  const outline = (k, dx = 0, q = 0.62) => {
    let d = `M${fx(-w * 0.5 + dx)} 0`;
    let [px, py] = [-w * 0.5 + dx, 0];
    for (const [x, y] of [...tops, [w * 0.5, 0]]) {
      const [nx, ny] = [x + dx, y * k];
      const far = Math.hypot(nx - px, ny - py);
      d += `A${fx(far * q)} ${fx(far * q)} 0 0 1 ${fx(nx)} ${fx(ny)}`;
      [px, py] = [nx, ny];
    }
    return `${d}Q${fx(w * 0.52 + dx)} ${fx(w * 0.035)} ${fx(w * 0.4 + dx)} ${fx(w * 0.035)}H${fx(-w * 0.4 + dx)}Q${fx(-w * 0.52 + dx)} ${fx(w * 0.035)} ${fx(-w * 0.5 + dx)} 0Z`;
  };
  return (
    area(outline(1), 'url(#starboard-cloud)') +
    area(outline(0.62, -w * 0.02), '#d9e9f5', 0.75) +
    area(outline(0.5, w * 0.035), '#ffffff', 0.85) +
    area(outline(0.24, -w * 0.03), '#c3daec', 0.7)
  );
}

/**
 * A clump of trees, about `q` px across, its foot at (x, y): a lumpy top, dark below, with the sun on its
 * right shoulder.
 */
function treetop(r, x, y, q, [dark, mid, lit]) {
  /** A lumpy round: `k` as big as the clump, its middle at (cx, cy). */
  const lump = (cx, cy, k, colour, n = 7) => {
    let d = '';
    for (let i = 0; i <= n; i++) {
      const a = Math.PI + (Math.PI * i) / n;
      const [px, py] = [
        cx + Math.cos(a) * q * 0.5 * k,
        cy + Math.sin(a) * q * 0.62 * k * between(r, 0.92, 1.06),
      ];
      const w = q * k * between(r, 0.15, 0.2);
      d += i ? `A${fx(w)} ${fx(w)} 0 0 1 ${fx(px)} ${fx(py)}` : `M${fx(px)} ${fx(py)}`;
    }
    return area(`${d}Q${fx(cx)} ${fx(cy + q * 0.16 * k)} ${fx(cx - q * 0.5 * k)} ${fx(cy)}Z`, colour);
  };
  return (
    lump(x, y, 1, dark) +
    lump(x + q * 0.07, y - q * 0.1, 0.78, mid) +
    lump(x + q * 0.17, y - q * 0.27, 0.42, lit, 5)
  );
}

/** A palm on the shore, its foot at (x, y), `tall` px high, leaning `lean` px to the side: { trunk, crown: its leaves, about its top `at` }. */
function shorePalm(r, x, y, tall, lean) {
  const at = [x + lean, y - tall];
  const trunk = line(
    `M${fx(x)} ${fx(y)}Q${fx(x + lean * 0.15)} ${fx(y - tall * 0.6)} ${fx(at[0])} ${fx(at[1])}`,
    '#8a6238',
    Math.max(1.2, tall * 0.055)
  );
  let crown = '';
  for (let i = 0; i < 9; i++) {
    const a = -190 + i * 25 + between(r, -7, 7); // (0: to the right, -90: up)
    const long = tall * between(r, 0.4, 0.52);
    const [c, s] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
    const [ex, ey] = [c * long, s * long * 0.62 + long * 0.42];
    const [mx, my] = [c * long * 0.62, s * long * 0.85 - long * 0.06];
    crown += area(
      `M0 0Q${fx(mx)} ${fx(my - long * 0.1)} ${fx(ex)} ${fx(ey)}Q${fx(mx * 0.86)} ${fx(my + long * 0.17)} 0 0Z`,
      c > 0.1 ? '#4fb05f' : i % 2 ? '#2b8450' : '#38975a'
    );
  }
  return { trunk, crown, at };
}

/**
 * The island, with its beach on the water at (cx, y), `w` px wide, in the order its pieces lie: { behind: its
 * mountain; woods: [{ box, art }], treetops that sway together; front: the beach, rocks and trunks; crowns: [{ at, art, tall }], the
 * palms' leaves, each about the top of its trunk }.
 */
function island(r, cx, y, w) {
  /** A place on it: parts of its width from its middle, and up from the water. */
  const at = (u, v) => [cx + u * w, y - v * w];
  /** Land through these places, closed along the water. */
  const hill = (pts, colour) => {
    const all = pts.map(([u, v]) => at(u, v));
    return area(`${lumps(all)}V${fx(y)}H${fx(all[0][0])}Z`, colour);
  };
  let h = '';
  // its mountain, with the light on its right side
  h += hill(
    [[-0.36, 0], [-0.27, 0.07], [-0.17, 0.17], [-0.08, 0.27], [-0.03, 0.305], [0.02, 0.28], [0.1, 0.2], [0.22, 0.11], [0.36, 0.03], [0.4, 0]],
    'url(#starboard-hill)'
  ); // prettier-ignore
  h += area(
    `M${at(-0.03, 0.3).map(fx).join(' ')}L${at(-0.05, 0.22).map(fx).join(' ')}L${at(-0.01, 0.17).map(fx).join(' ')}L${at(-0.045, 0.1).map(fx).join(' ')}L${at(0.0, 0).map(fx).join(' ')}H${fx(at(-0.36, 0)[0])}Q${at(-0.26, 0.06).map(fx).join(' ')} ${at(-0.17, 0.17).map(fx).join(' ')}Q${at(-0.09, 0.27).map(fx).join(' ')} ${at(-0.03, 0.3).map(fx).join(' ')}Z`,
    '#3f7f74',
    0.55
  );
  // woods on its lower slopes: one row of treetops behind another, lighter the farther off
  const ROWS = [
    { n: 9, from: -0.3, to: 0.32, up: 0.06, high: 0.05, q: 0.1, c: ['#4d9478', '#5da583', '#7dbd90'] },
    { n: 10, from: -0.35, to: 0.37, up: 0.03, high: 0.036, q: 0.105, c: ['#2f8059', '#3d9362', '#5fb06d'] },
    { n: 11, from: -0.38, to: 0.385, up: 0.01, high: 0.014, q: 0.09, c: ['#1f6a49', '#2b7f50', '#4ba25a'] },
  ];
  const behind = h;
  h = '';
  const woods = [];
  for (const { n, from, to, up, high, q, c } of ROWS) {
    // (every other tree of a row sways with another gust)
    const lots = ['', ''];
    for (let i = 0; i <= n; i++) {
      const u = from + ((to - from) * i) / n;
      const v = up + high * Math.cos(((u * 1.15) / 0.42) * (Math.PI / 2)) * between(r, 0.7, 1.15);
      lots[i % 2] += treetop(r, ...at(u + between(r, -0.012, 0.012), v), w * q * between(r, 0.78, 1.3), c);
    }
    const [x, top] = at(-0.44, up + high + q * 0.9);
    for (const art of lots) woods.push({ box: [x, top, w * 0.88, y - top], art });
  }
  const crowns = [];
  // the beach, and the water breaking on it
  h += area(
    `M${at(-0.5, 0).map(fx).join(' ')}Q${at(-0.42, 0.016).map(fx).join(' ')} ${at(-0.3, 0.014).map(fx).join(' ')}T${at(0, 0.017).map(fx).join(' ')}T${at(0.34, 0.016).map(fx).join(' ')}Q${at(0.44, 0.012).map(fx).join(' ')} ${at(0.52, 0).map(fx).join(' ')}Z`,
    'url(#starboard-sand)'
  );
  // rocks at its left end
  for (const [u, v, q] of [[-0.47, 0.004, 0.026], [-0.44, 0.012, 0.034], [-0.405, 0.006, 0.022], [0.48, 0.003, 0.018]]) {
    const [x, ry] = at(u, v);
    h += poly([[x - q * w * 0.6, ry + q * w * 0.4], [x - q * w * 0.35, ry - q * w * 0.4], [x + q * w * 0.1, ry - q * w * 0.62], [x + q * w * 0.5, ry - q * w * 0.1], [x + q * w * 0.62, ry + q * w * 0.4]], 'fill:#6d7c7e');
    h += poly([[x + q * w * 0.1, ry - q * w * 0.62], [x + q * w * 0.5, ry - q * w * 0.1], [x + q * w * 0.62, ry + q * w * 0.4], [x + q * w * 0.12, ry + q * w * 0.4]], 'fill:#a5b1ab');
  } // prettier-ignore
  for (const [u, tall, lean] of [[-0.34, 0.11, -0.04], [-0.29, 0.135, 0.025], [0.2, 0.12, -0.03], [0.27, 0.15, 0.045], [0.33, 0.12, 0.06], [0.4, 0.1, 0.05]]) {
    const { trunk, crown, at: top } = shorePalm(r, ...at(u, 0.006), w * tall, w * lean);
    h += trunk;
    crowns.push({ at: top, art: crown, tall: w * tall });
  } // prettier-ignore
  h += line(
    `M${at(-0.5, -0.002).map(fx).join(' ')}H${fx(at(0.52, 0)[0])}`,
    '#ffffff',
    Math.max(1.2, w * 0.006),
    0.9
  );
  h += line(
    `M${at(-0.44, -0.011).map(fx).join(' ')}H${fx(at(0.4, 0)[0])}`,
    '#c9f3ee',
    Math.max(1, w * 0.004),
    0.7
  );
  return { behind, woods, front: h, crowns };
}

/**
 * A row of swells right across the window, which roll by: their crests about `y`, each `long` px from one to the
 * next and `amp` high, filled down to `foot` in `colour`, the light on their crests in `lit`. late: how much of one it
 * starts further along. It's a whole one longer than the window, for it moves by one and starts again.
 */
function swells(W, y, foot, long, amp, colour, lit, late) {
  let d = '';
  let shine = '';
  let foam = '';
  const from = -long * late;
  // (the foam is on every other one: so it moves by two)
  const n = 2 * Math.ceil((W + long * (2 + late)) / (2 * long));
  for (let i = 0; i < n; i++) {
    const x = from + i * long;
    // (steep in front, long behind: they run from right to left)
    d += `C${fx(x + long * 0.2)} ${fx(y - amp * 0.1)} ${fx(x + long * 0.28)} ${fx(y - amp)} ${fx(x + long * 0.4)} ${fx(y - amp)}S${fx(x + long * 0.78)} ${fx(y + amp * 0.18)} ${fx(x + long)} ${fx(y)}`;
    shine += `M${fx(x + long * 0.24)} ${fx(y - amp * 0.56)}Q${fx(x + long * 0.33)} ${fx(y - amp * 1.04)} ${fx(x + long * 0.44)} ${fx(y - amp * 0.97)}T${fx(x + long * 0.66)} ${fx(y - amp * 0.42)}`;
    if (i % 2)
      foam += `M${fx(x + long * 0.3)} ${fx(y - amp * 0.78)}Q${fx(x + long * 0.37)} ${fx(y - amp * 1.12)} ${fx(x + long * 0.47)} ${fx(y - amp * 0.9)}Q${fx(x + long * 0.39)} ${fx(y - amp * 0.82)} ${fx(x + long * 0.3)} ${fx(y - amp * 0.78)}Z`;
  }
  const top = y - amp * 1.3;
  return part(
    'starboard-swells',
    [from, top, n * long, foot - top],
    area(`M${fx(from)} ${fx(y)}${d}V${fx(foot)}H${fx(from)}Z`, colour) +
      line(shine, lit, Math.max(1, amp * 0.2), 0.75) +
      area(foam, '#ffffff', 0.95),
    { '--far': `${fx(-2 * long)}px`, '--up': `${fx(amp * 0.2)}px` }
  );
}

/** The island's treetops (its `woods`), leaning in the wind one lot after another. */
const leaning = (woods) =>
  woods
    // (one lot)
    .map(({ box: at, art }, i) =>
      part('starboard-woods', at, art, {
        '--turn': deg(1.7 + (i % 3) * 0.35),
        '--d': `${fx(3.1 + ((i * 7) % 5) * 0.32)}s`,
        '--delay': `${fx(-i * 1.37)}s`,
      })
    )
    .join('');

/** Its palms' leaves (`crowns`), waving about the tops of their trunks. */
const waving = (crowns) =>
  crowns
    // (one palm's)
    .map(({ at: [x, y], art, tall }, i) => {
      const q = tall * 0.62;
      return part('starboard-crown', [x - q, y - q, q * 2, q * 2], put(art, x, y, 1), {
        '--d': `${fx(2.6 + (i % 3) * 0.4)}s`,
        '--delay': `${fx(-i * 0.9)}s`,
      });
    })
    .join('');

/** Light on the water: `n` short dashes between y0 (the horizon) and y1, longer the nearer they are. */
function glints(r, x0, x1, y0, y1, n, long) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const t = r() ** 1.5;
    const l = long * (0.18 + t) * between(r, 0.5, 1.2);
    d += `M${fx(between(r, x0, x1) - l / 2)} ${fx(y0 + 2 + (y1 - y0) * t)}h${fx(l)}`;
  }
  return d;
}

/** The ship's side as we see it from its deck: a rail on turned balusters, on a low wall of planks. */
function starboardRail(r, { W, M, cap, mid, foot }, c) {
  const t = M * 0.03; // how thick the rail is
  const step = M * 0.058;
  const every = 7; // (a post after so many balusters)
  const posts = [];
  const xs = [];
  const n = Math.ceil(W / step) + 1;
  const off = ((W * 0.66) % step) - step;
  const first = Math.round((W * 0.66 - off) / step) % every;
  for (let i = 0; i <= n + 1; i++) (i % every === first ? posts : xs).push(off + i * step);
  let h = balusters(xs, cap + t, mid, M * 0.032, c);
  // the wall under them: two broad planks, and the edge they stand on
  h += block(-6, mid, W + 12, foot - mid, 'url(#starboard-face)');
  h += line(`M-6 ${fx(mid + (foot - mid) * 0.52)}H${fx(W + 6)}`, c.railDark, 1.6, 0.9);
  h +=
    block(-6, mid - M * 0.006, W + 12, M * 0.016, c.railLit) +
    block(-6, mid + M * 0.006, W + 12, M * 0.006, c.railDark, 0, 0.8);
  // (where the water runs off: a slot by each post)
  for (const x of posts)
    h +=
      block(x + step * 2.4, foot - M * 0.03, step * 1.7, M * 0.017, '#2c6f80', M * 0.006) +
      block(x + step * 2.4, foot - M * 0.03, step * 1.7, M * 0.006, c.railDark, M * 0.003);
  // the posts
  const pw = M * 0.05;
  for (const x of posts) {
    h += block(x - pw / 2, cap + t * 0.6, pw, foot - cap - t * 0.6, c.rail);
    h += block(x - pw / 2, cap + t * 0.6, pw * 0.26, foot - cap - t * 0.6, c.railDark, 0, 0.7);
    h += block(x + pw * 0.24, cap + t * 0.6, pw * 0.16, foot - cap - t * 0.6, c.railLit, 0, 0.6);
    h += block(
      x - pw * 0.22,
      cap + (foot - cap) * 0.34,
      pw * 0.44,
      (foot - cap) * 0.4,
      c.railDark,
      pw * 0.08,
      0.5
    );
  }
  // the rail: its top, which the sun is on, and its face
  h += block(-6, cap - t * 0.55, W + 12, t * 0.62, c.railLit);
  h += line(`M-6 ${fx(cap - t * 0.5)}H${fx(W + 6)}`, '#ffe2b0', 1.4, 0.8);
  h += block(-6, cap, W + 12, t, 'url(#starboard-face)');
  h += line(`M-6 ${fx(cap + t)}H${fx(W + 6)}`, c.railDark, 1.6);
  let grain = '';
  for (let i = 0; i < W / 40; i++)
    grain += `M${fx(r() * W)} ${fx(cap - t * between(r, 0.1, 0.42))}h${fx(between(r, 14, 50))}`;
  h += line(grain, c.rail, 1, 0.5);
  return { h, posts, t, pw };
}

/** What the years have done to the deck and the rail: each has marks of its own (the same ones each time). */
function starboardWear({ W, M, cap, mid, foot }, H, hz, { t }, c) {
  const r = seeded(7);
  const many = Math.max(1, W / M); // (a wider window has more of it)
  const { at, spot, plank } = deckPlaces(r, { cx: W / 2, W, y0: foot, y1: H, hz, n: DECK_ROWS });
  let h = wear(
    r,
    at,
    spot,
    plank,
    { worn: 4 * many, knots: 3 * many, cracks: 4 * many, nicks: 5 * many, scuffs: 4 * many },
    c
  );
  // (a mended plank)
  const from = W * (W > M ? 0.12 : 0.24);
  h += mended(at, [from, from + M * 0.3], [plank * 4, plank * 5], M * 0.0042, c);
  // the front of the rail, and of the two planks of the wall under it
  h += wear(
    r,
    (a, b) => [a, cap + b],
    () => [r() * W, t * 0.5],
    t,
    { cracks: 3 * many, nicks: 5 * many },
    c
  );
  const wall = foot - mid;
  h += wear(
    r,
    (a, b) => [a, mid + b],
    () => [r() * W, wall * (r() < 0.5 ? 0.35 : 0.72)],
    wall * 0.42,
    { knots: 2 * many, cracks: 3 * many, nicks: 4 * many, scuffs: 2 * many },
    c
  );
  // the rail's top, worn pale where hands and ropes go over it
  let pale = '';
  for (let i = 0; i < 4 * many; i++)
    pale += `M${fx(r() * W)} ${fx(cap - t * 0.24)}h${fx(M * between(r, 0.06, 0.16))}`;
  return h + line(pale, '#ffe6bd', t * 0.3, 0.34) + chips(r, 0, W, cap, M * 0.014, 4 * many, c);
}

/** What the rail does to the sunlight on the deck: its shadow, lying towards us and to the left. */
function railShadow({ W, M, foot }, { posts, t }, reach) {
  const step = M * 0.058;
  const lean = -reach * 0.62;
  let d = '';
  for (let x = posts[0] - step * 8; x < W + reach; x += step) {
    const w = posts.some((p) => Math.abs(p - x) < 1) ? M * 0.05 : M * 0.024;
    d += `M${fx(x - w / 2)} ${fx(foot)}h${fx(w)}L${fx(x + w * 0.75 + lean)} ${fx(foot + reach)}h${fx(-w * 1.5)}Z`;
  }
  const band = t * 1.5;
  d += `M-6 ${fx(foot + reach - 1)}H${fx(W + 6)}v${fx(band)}H-6Z`;
  return area(d, '#5a2f16', 0.24) + block(-6, foot, W + 12, M * 0.016, '#3f1f0d', 0, 0.35);
}

/**
 * Shrouds: tarred ropes from the ship's side (their feet at `feet`, [x, y] each) up to the mast, where
 * they'd meet at `top`, with the ratlines between them that the crew climbs by.
 */
function shrouds(feet, top, w, c, gap) {
  /** A place on the i-th: t from its foot (0) to where they meet (1). */
  const on = (i, t) => feet[i].map((from, k) => from + (top[k] - from) * t);
  let up = '';
  for (let i = 0; i < feet.length; i++) up += `M${on(i, 0).map(fx).join(' ')}L${on(i, 1).map(fx).join(' ')}`;
  let across = '';
  for (let t = gap; t < 0.97; t += gap * (1 - t * 0.55)) {
    const pts = feet.map((_, i) => on(i, t));
    for (let i = 1; i < pts.length; i++) {
      const [[x0, y0], [x1, y1]] = [pts[i - 1], pts[i]];
      across += `M${fx(x0)} ${fx(y0)}Q${fx((x0 + x1) / 2)} ${fx((y0 + y1) / 2 + (x1 - x0) * 0.09)} ${fx(x1)} ${fx(y1)}`;
    }
  }
  let h =
    line(across, c.tar, w * 0.55) +
    line(up, c.tar, w) +
    `<path d="${up}" transform="translate(${fx(w * 0.2)} 0)" style="stroke:${c.tarLit};stroke-width:${fx(w * 0.3)}"/>`;
  // the deadeyes at their feet: a block above and one below, and the lines between them
  for (let i = 0; i < feet.length; i++) {
    const [x, by] = on(i, 0.045);
    const [fxAt, y] = feet[i];
    const q = w * 1.9;
    h += line(
      [-0.5, 0, 0.5].map((k) => `M${fx(x + k * q)} ${fx(by)}L${fx(fxAt + k * q)} ${fx(y)}`).join(''),
      c.rope,
      w * 0.32
    );
    for (const [ox, oy] of [
      [x, by],
      [fxAt, y - q * 0.4],
    ]) {
      h += oval(ox, oy, q, c.railDark) + oval(ox + q * 0.12, oy - q * 0.12, q * 0.72, c.rail);
      for (const [a, b] of [
        [-0.34, 0.2],
        [0.34, 0.2],
        [0, -0.34],
      ])
        h += oval(ox + a * q, oy + b * q, q * 0.14, '#2a1406');
    }
  }
  return h;
}

/** The mast on our right, its middle at x and `w` px thick, from the top of the window to its foot at y: iron hoops, a collar of pins, and rope. */
function mast(x, w, y, c) {
  let h = oval(x, y + w * 0.05, w * 0.86, '#3f1f0d', w * 0.2, 0.35);
  h += area(
    `M${fx(x - w * 0.47)} -4H${fx(x + w * 0.47)}L${fx(x + w * 0.53)} ${fx(y)}Q${fx(x)} ${fx(y + w * 0.2)} ${fx(x - w * 0.53)} ${fx(y)}Z`,
    'url(#starboard-mast)'
  );
  let cracks = '';
  for (const [a, b, l] of [[-0.2, 0.12, 0.2], [0.05, 0.3, 0.14], [0.25, 0.2, 0.22], [-0.05, 0.55, 0.12], [-0.3, 0.62, 0.1], [0.3, 0.6, 0.12]]) cracks += `M${fx(x + a * w)} ${fx(y * b)}v${fx(y * l)}`; // prettier-ignore
  h += line(cracks, c.railDark, 1.2, 0.5);
  // (its own marks, along its grain: up and down)
  const own = seeded(11);
  h += wear(
    own,
    (a, b) => [x + b, a],
    () => [between(own, 0.02, 0.66) * y, 0],
    w * 0.92,
    { worn: 3, knots: 3, cracks: 5, nicks: 6, scuffs: 3 },
    c
  );
  /** Something round it: from the height a to b, in these colours. */
  const hoop = (a, b, colour, lit) => {
    const k = w * 0.55;
    const sag = w * 0.13;
    const d = `M${fx(x - k)} ${fx(a)}Q${fx(x)} ${fx(a + sag * 2)} ${fx(x + k)} ${fx(a)}V${fx(b)}Q${fx(x)} ${fx(b + sag * 2)} ${fx(x - k)} ${fx(b)}Z`;
    return (
      area(d, colour) +
      line(`M${fx(x - k)} ${fx(a)}Q${fx(x)} ${fx(a + sag * 2)} ${fx(x + k)} ${fx(a)}`, lit, 1.6)
    );
  };
  for (const at of [0.08, 0.31, 0.5]) h += hoop(y * at, y * at + w * 0.12, c.iron, c.ironLit);
  // rope wound round it
  for (let i = 0; i < 7; i++) {
    const ry = y * 0.2 + i * w * 0.095;
    h += rope(
      `M${fx(x - w * 0.54)} ${fx(ry)}Q${fx(x)} ${fx(ry + w * 0.27)} ${fx(x + w * 0.54)} ${fx(ry)}`,
      w * 0.1,
      c
    );
  }
  // the collar, with its pins and their coils
  const cy = y * 0.735;
  h += hoop(cy, cy + w * 0.2, c.rail, c.railLit);
  for (const [u, long] of [[-0.42, 1.0], [0.0, 1.15], [0.42, 1.0]]) {
    const [px, py] = [x + u * w, cy + w * (0.24 - Math.abs(u) * 0.26)];
    h += line(`M${fx(px)} ${fx(py - w * 0.2)}V${fx(py + w * 0.26)}`, c.railDark, w * 0.085) + line(`M${fx(px + w * 0.015)} ${fx(py - w * 0.2)}V${fx(py - w * 0.02)}`, c.railLit, w * 0.04);
    h += hungCoil(px, py - w * 0.02, w * 0.36 * long, c);
  } // prettier-ignore
  return h;
}

/** The foot of a sail that fills the top right corner: from (x0, 0) at the top to (W, y1) at the side. */
function sailCorner(x0, W, y1, M, c) {
  const clew = [W * 0.985, y1];
  // (its edge bellies down between the two)
  const edge = `M${fx(x0)} -4C${fx(x0 + (W - x0) * 0.2)} ${fx(y1 * 0.72)} ${fx(x0 + (W - x0) * 0.62)} ${fx(y1 * 1.02)} ${clew.map(fx).join(' ')}`;
  let h = area(`${edge}L${fx(W + 6)} ${fx(y1 * 0.98)}V-4Z`, 'url(#starboard-sail)');
  // its seams, and the shade in its folds
  let seams = '';
  for (let i = 1; i < 7; i++) {
    const t = i / 7;
    const u = 1 - t;
    /** The point t of the way along that edge (one of its coordinates). */
    const on = (a, b, d, e) => u ** 3 * a + 3 * u * u * t * b + 3 * u * t * t * d + t ** 3 * e;
    const [ex, ey] = [
      on(x0, x0 + (W - x0) * 0.2, x0 + (W - x0) * 0.62, clew[0]),
      on(-4, y1 * 0.72, y1 * 1.02, clew[1]),
    ];
    seams += `M${fx(ex)} ${fx(ey)}Q${fx(ex + M * 0.03)} ${fx(ey * 0.4)} ${fx(ex + M * 0.045)} -4`;
  }
  h += line(seams, '#d8c095', 1.3, 0.8);
  h += `<path d="${edge}" transform="translate(${fx(M * 0.012)} ${fx(-M * 0.02)})" style="stroke:#d8c095;stroke-width:1.2"/>`;
  h += rope(edge, M * 0.011, c);
  return { h, clew };
}

/** Gulls a long way off: [x, y, how wide] each. */
const gulls = (list) =>
  list
    .map(
      // (one gull)
      ([x, y, w]) =>
        area(
          `M${fx(x - w)} ${fx(y - w * 0.16)}Q${fx(x - w * 0.52)} ${fx(y - w * 0.5)} ${fx(x)} ${fx(y)}Q${fx(x + w * 0.5)} ${fx(y - w * 0.56)} ${fx(x + w)} ${fx(y - w * 0.3)}Q${fx(x + w * 0.52)} ${fx(y - w * 0.3)} ${fx(x + w * 0.1)} ${fx(y + w * 0.14)}Q${fx(x)} ${fx(y + w * 0.24)} ${fx(x - w * 0.1)} ${fx(y + w * 0.12)}Q${fx(x - w * 0.5)} ${fx(y - w * 0.26)} ${fx(x - w)} ${fx(y - w * 0.16)}Z`,
          '#ffffff'
        ) +
        line(
          `M${fx(x - w * 0.94)} ${fx(y - w * 0.17)}l${fx(w * 0.16)} ${fx(-w * 0.1)}M${fx(x + w * 0.94)} ${fx(y - w * 0.31)}l${fx(-w * 0.18)} ${fx(-w * 0.03)}`,
          '#4b5a68',
          Math.max(1, w * 0.07)
        )
    )
    .join('');

/** A hatch in the deck with a grating over it: its far edge at y0, its near one at y1, `half` px to each side of cx at the near one. hz: the horizon's height; W: the window's width. */
function hatch(cx, y0, y1, half, hz, W, c) {
  /** A place on it: u from its left (-1) to its right (1), v from its far edge (0) to its near one (1). */
  const at = (u, v, lift = 0) => {
    const d = 1 / (1 / (y0 - hz) + (1 / (y1 - hz) - 1 / (y0 - hz)) * v);
    const k = d / (y1 - hz);
    return [W / 2 + (cx - W / 2 + u * half) * k, hz + d - lift * k];
  };
  /** A four-sided piece of it, from (u0, v0) to (u1, v1). */
  const slab = (u0, v0, u1, v1, colour, lift = 0) =>
    poly([at(u0, v0, lift), at(u1, v0, lift), at(u1, v1, lift), at(u0, v1, lift)], `fill:${colour}`);
  const rise = (y1 - y0) * 0.13;
  let h = poly(
    [at(-1.1, 0.0), at(1.02, 0), at(1.02, 1.06), at(-1.12, 1.07)],
    'fill:#3f1f0d;fill-opacity:.35'
  );
  // its frame: the near side of it, then its top, and the dark below
  h += poly([at(-1, 1, rise), at(1, 1, rise), at(1, 1), at(-1, 1)], 'fill:url(#starboard-face)');
  h += slab(-1, 0, 1, 1, c.railLit, rise) + slab(-0.87, 0.1, 0.87, 0.9, '#2b1408', rise);
  const N = 7;
  for (let i = 0; i < N; i++) {
    const u = -0.87 + (1.74 * (i + 0.5)) / N;
    h += slab(u - 0.045, 0.1, u + 0.045, 0.9, c.rail, rise);
  }
  for (let i = 0; i < 5; i++) {
    const v = 0.1 + (0.8 * (i + 0.5)) / 5;
    h +=
      slab(-0.87, v - 0.034, 0.87, v + 0.034, c.plankDark, rise) +
      slab(-0.87, v - 0.034, 0.87, v - 0.014, c.plankLit, rise);
  }
  return h;
}

/**
 * What's nearest to us in Starboard Serenity, in three lots, the first behind the others: { onRail: the lantern and coils of rope on the
 * rail; sail: the corner of the sail, a part that moves; near: its line, the mast, and things on the deck }.
 */
function mastAndLines({ W, H, M, wide, cap, foot, hz, c, rail }) {
  let h = '';
  // the green lantern, for starboard, on the rail
  const lx = rail.posts.reduce((a, b) => (Math.abs(b - W * 0.66) < Math.abs(a - W * 0.66) ? b : a));
  const k = (M * 0.125) / 100;
  h += oval(lx, cap - 40 * k, 105 * k, 'url(#starboard-green)');
  h += put(lamp('#2fae62', '#c8ffd2', c), lx, cap - rail.t * 0.5 - 99 * k, k);
  /** A pin through the rail at x, with a coil of rope on it. */
  const pinned = (x) =>
    line(`M${fx(x)} ${fx(cap - rail.t)}V${fx(cap + rail.t * 1.9)}`, c.railDark, M * 0.011) +
    line(`M${fx(x + 1)} ${fx(cap - rail.t)}V${fx(cap - rail.t * 0.5)}`, c.railLit, M * 0.006) +
    hungCoil(x, cap + rail.t * 0.2, M * 0.055, c);
  for (const x of wide ? [0.212, 0.24] : [0.38, 0.455]) h += pinned(x * W);
  const mx = W * (wide ? 0.945 : 1.0);
  const mw = M * (wide ? 0.15 : 0.16);
  const my = foot + (H - foot) * (wide ? 0.46 : 0.34);
  const [sx, sy] = [W * (wide ? 0.56 : 0.3), H * (wide ? 0.24 : 0.15)];
  const { h: cloth, clew } = sailCorner(sx, W, sy, M, c);
  const sail = part('starboard-sail', [sx, 0, W - sx, sy], cloth);
  const onRail = h;
  h = '';
  // the line from the sail's corner to the rail
  const px = W * (wide ? 0.8 : 0.83);
  h +=
    rope(
      `M${clew.map(fx).join(' ')}Q${fx(W * (wide ? 0.85 : 0.87))} ${fx(H * 0.44)} ${fx(px)} ${fx(cap - rail.t)}`,
      M * 0.011,
      c
    ) + pinned(px);
  h += mast(mx, mw, my, c);
  // on the deck: a coil of rope, and where it's deep enough a hatch
  if (!wide) h += hatch(W * 0.46, foot + (H - foot) * 0.5, foot + (H - foot) * 0.92, W * 0.36, hz, W, c);
  h += flatCoil(
    W * (wide ? 0.13 : 0.14),
    foot + (H - foot) * (wide ? 0.5 : 0.24),
    M * (wide ? 0.09 : 0.095),
    0.34,
    c
  );
  return { onRail, sail, near: h };
}

/** A dolphin at the top of its leap to the right, 160 long, its middle at (0, 0), in the sun. */
const LEAPER =
  area('M-55 14C-64 9-75 9-87 14C-78 18-73 22-70 28C-72 36-77 43-82 50C-69 43-60 33-53 20Z', '#3d6580') +
  area('M6-22C2-33-7-41-17-45C-13-35-13-28-17-18Z', '#3d6580') +
  area(
    'M-59 16C-42-8-16-26 12-25C32-24 46-14 54-5C61-4 68 1 75 8Q77 12 71 12.500C64 13 58 12 52 11C38 17 18 15 0 8C-20 2-42 10-56 21Z',
    '#54839f'
  ) +
  area(
    'M71 12.500C64 13 58 12 52 11C38 17 18 15 0 8C-18 2.500-38 7-52 16C-36 1-14-6 8-3C26 0 40 4 50 3C58 6 66 9 71 12.500Z',
    '#a9cbd8'
  ) +
  area(
    'M71 12.500C64 13 58 12 52 11C38 17 18 15 0 8C-14 3.500-30 5.500-43 11C-28 3-12 0 6 3C24 7 40 8 50 6.500C58 9 66 11 71 12.500Z',
    '#f2f9f8'
  ) +
  area('M27 10C25 22 17 31 5 35C9 27 10 18 10 9Z', '#3d6580') +
  line('M-44 1C-26-13-8-20 11-20C26-20 38-13 47-6', '#d8eff6', 2.2, 0.85) +
  oval(47, 0.5, 2.1, '#14303f') +
  line('M70 9.500Q61 9.500 54 7', '#2b4d63', 1.2);

/** Water thrown up at (x, y), `w` px wide, at `t` seconds: a crown of it, and drops. */
function spray(r, x, y, w, t) {
  let drops = '';
  for (let i = 0; i < 13; i++) {
    const [dx, dy] = go(0, 0, between(r, -64, 64), between(r, 22, 50));
    drops += ring(dx, dy, between(r, 1.5, 3.8));
  }
  return sprite(
    'starboard-spray',
    x - w / 2,
    y - w * 0.56,
    w,
    w * 0.64,
    '-50 -56 100 64',
    oval(0, 2, 40, '#e6fbfb', 5, 0.75) +
      area('M-30 4Q-28-14-20-22Q-18-8-12-2Q-10-26-3-38Q0-18 3-4Q8-24 17-32Q16-12 19-4Q24-14 31-17Q30-4 30 4Z', '#ffffff', 0.92) +
      area(drops, '#ffffff', 0.95),
    { '--t': `${fx(t)}s` }
  ); // prettier-ignore
}

/** A wing of a gull, raised, about where it's joined: its feathers in `colour`. */
function gullWing(colour) {
  return (
    area('M-5 1C-4-11 5-23 27-30C23-19 16-7 8 2Z', colour) +
    area('M27-30C19-27 14-24 10.500-21L17.500-14.500C21-19 24-24 27-30Z', '#3d4c59')
  );
}

/** A gull flying to the left, about its middle, 60 wide: its far wing, its body, and its near wing. */
const GULL = {
  far: gullWing('#cbd8e0'),
  body:
    area(
      'M-15.500 0C-12-4.500-5-5 4-3C12-1.500 19-.5 26 .5L25.500 4C16 4.800 5 5.600-5 4.800C-11 4.300-15 3-15.500 0Z',
      '#ffffff'
    ) +
    area(
      'M-11 3.400C-2 5 12 4 25.800 2.200L25.500 4C16 4.800 5 5.600-5 4.800C-8 4.500-10 4-11 3.400Z',
      '#c3d5df'
    ) +
    area('M-15.200-.8L-20 1.400L-14.800 2.200Z', '#f2a53b') +
    oval(-11.8, -0.7, 0.9, '#22313c'),
  near: gullWing('#f4f9fb'),
};

/** A gull's three pictures, one over the other, for a starboard-beat, which makes its wings beat. box: how much of the drawing's place they show. */
const gullParts = (box) =>
  `<svg class="starboard-far" viewBox="${box}">${GULL.far}</svg><svg viewBox="${box}">${GULL.body}</svg><svg class="starboard-near" viewBox="${box}">${GULL.near}</svg>`;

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
 * A <div> of a scene, as HTML (starboard.css places it absolutely). `cls`: its classes;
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
const screen = (inner, cls = 'starboard-full') =>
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
/** A closed shape through `pts` ([x, y] each), as an SVG polygon. */
const poly = (pts, style) =>
  `<polygon points="${pts.map(([x, y]) => `${fx(x)},${fx(y)}`).join(' ')}" style="${style}"/>`;
/** A circle as path commands, so many can share one <path>. */
const ring = (x, y, q) =>
  `M${fx(x - q)} ${fx(y)}a${fx(q)} ${fx(q)} 0 1 1 ${fx(q * 2)} 0a${fx(q)} ${fx(q)} 0 1 1 ${fx(-q * 2)} 0`;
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
    (_, tag, cls) => `<${tag} class="${cls ? `${cls} ` : ''}starboard-stays"`
  );
/** A part of the scene that moves or fades: an SVG in the scene's own pixels, no bigger than from `top` down to `bottom`. */
function band(W, H, cls, vars, inner, top, bottom = H) {
  const y = Math.max(0, Math.floor(top));
  const h = Math.ceil(bottom) - y;
  return sprite(cls, 0, y, W, h, `0 ${y} ${fx(W)} ${h}`, inner, vars);
}
/** A point `d` away from (x, y) in direction `a` (degrees, 0 is up, clockwise). */
const go = (x, y, a, d) => [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];

/** A box with the colors that shade the drawings in it. */
const painted = (w, h, inside, cls) => box(w, h, dayPaint() + inside, cls);
/** A picture that fills its place. */
const whole = (view, drawing) => `<svg class="starboard-fills" viewBox="${view}">${drawing}</svg>`;
/** Swells that roll by over a box w x h px: [how far down it, how long, how high (parts of `q`)] each, the far ones first. */
const rolling = (w, h, rows, q) => {
  const COLOURS = [['#36a9c6', '#a8e6ea'], ['#2fa2c0', '#b4ecec'], ['#2a9aba', '#c3f1ef'], ['#238fb0', '#d2f6f3']].slice(-rows.length);
  return rows.map(([at, long, amp], i) => swells(w, h * at, h + 4, q * long, q * amp * 0.5, ...COLOURS[i], i * 0.31)).join('');
}; // prettier-ignore
/** Have the stylesheet play something: mark the first `cls` in `place` for `ms`. Returns whether it did (not while it's still playing). */
function play(place, cls, ms) {
  const it = place.querySelector(`.${cls}`);
  if (!it || 'playing' in it.dataset || still()) return false;
  it.dataset.playing = '';
  setTimeout(() => delete it.dataset.playing, ms);
  return true;
}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="starboard ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#cfeaf4, #eef8f8)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'dolphin', name: { en: 'Dolphin', es: 'Delfín' }, draw: (s) => dolphin(s), win: leap },
  { id: 'lantern', name: { en: 'Starboard light', es: 'Luz de estribor' }, draw: (s) => lantern(s) },
  {
    id: 'island',
    name: { en: 'Palm island', es: 'Isla con palmeras' },
    fills: true,
    wide: true,
    draw: (w, h) => palmIsland(w, h),
  },
  { id: 'gull', name: { en: 'Gull', es: 'Gaviota' }, draw: (s) => gull(s) },
  { id: 'hung', name: { en: 'Rope on a pin', es: 'Cuerda colgada' }, draw: (s) => hungRope(s) },
  {
    id: 'sea',
    name: { en: 'Rolling sea', es: 'Mar en movimiento' },
    fills: true,
    wide: true,
    draw: (w, h) => swell(w, h),
  },
  { id: 'coil', name: { en: 'Coiled rope', es: 'Cuerda enrollada' }, draw: (s) => coiledRope(s) },
  { id: 'grating', name: { en: 'Hatch grating', es: 'Rejilla de escotilla' }, draw: (s) => grating(s) },
  { id: 'deck', name: { en: 'Deck', es: 'Cubierta' }, fills: true, draw: (w, h) => deck(w, h) },
  { id: 'shrouds', name: { en: 'Shrouds', es: 'Obenques' }, fills: true, draw: (w, h) => shroud(w, h) },
];
