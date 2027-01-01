/*! Portbound, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A big wooden ship at dusk, seen from its helm: the wheel eases to one side
// and the other, a red lantern burns to port and a green one to starboard, and
// ahead lies a harbor whose windows come on and go out again. It's all SVG,
// moved by CSS.
//
// To use it in a project of your own, copy this file and portbound.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="portbound.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, wheel } from './portbound.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = wheel(220); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, wheel, spin, shipsLight, starCompass, gather,
// harborTown, lighthouse, furledSail, duskDeck.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(102), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="portbound portbound-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/** Portbound: at the helm at dusk, the ship ahead of us and a harbour ahead of the ship. */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const c = HOURS.dusk;
  const cx = W / 2;
  const hz = H * (wide ? 0.44 : 0.425);
  let h = duskPaint();
  h += el('portbound-glow', {
    background: `linear-gradient(#2b2458, #4a3377 ${fx((hz / H) * 32)}%, #8d4c82 ${fx((hz / H) * 62)}%, #df7a70 ${fx((hz / H) * 85)}%, #ffbe82 ${fx((hz / H) * 100)}%)`,
  });

  // ---- what's outside the ship ----
  // the sky: stars, some of which twinkle, the moon, the sun that has just gone, and clouds lit from below
  let out = '';
  const some = ['', '', ''];
  // (the moon clear of the yards)
  const [ax, ay, aq] = [W * (wide ? 0.93 : 0.91), H * (wide ? 0.12 : 0.1), M * (wide ? 0.03 : 0.035)];
  for (let i = 0; i < 46; i++) {
    const [x, y, q] = [r() * W, hz * 0.62 * r() ** 1.5, between(r, 0.5, 1.25)];
    // (none on the moon, nor on its dark side)
    if (Math.hypot(x - ax, y - ay) > aq * 1.25) some[i % 3] += ring(x, y, q);
  }
  const sunX = W * (wide ? 0.27 : 0.22);
  const moon = area(
    `M${fx(ax)} ${fx(ay - aq)}A${fx(aq)} ${fx(aq)} 0 1 0 ${fx(ax + aq * 0.95)} ${fx(ay + aq * 0.3)}A${fx(aq * 0.82)} ${fx(aq * 0.82)} 0 1 1 ${fx(ax)} ${fx(ay - aq)}Z`,
    '#fff0d2'
  );
  out += strip(
    W,
    H,
    area(some[0], '#ffeedd', 0.75) + moon + oval(sunX, hz, M * 0.62, 'url(#portbound-sun)'),
    0,
    hz + 1
  );
  for (const i of [1, 2])
    out += band(
      W,
      H,
      'portbound-twinkle',
      { '--d': `${2 + i * 1.3}s` },
      area(some[i], '#ffeedd', 0.95),
      0,
      hz * 0.64
    );
  let clouds = '';
  for (const [x, y, w] of wide
    ? [[0.2, 0.2, 0.34], [0.62, 0.17, 0.3], [0.92, 0.27, 0.26], [0.42, 0.285, 0.3], [0.08, 0.33, 0.24], [0.7, 0.32, 0.22]]
    : [[0.16, 0.165, 0.56], [0.82, 0.21, 0.6], [0.3, 0.27, 0.5], [0.94, 0.3, 0.44], [0.1, 0.345, 0.42], [0.62, 0.335, 0.4]])
    clouds += streak(r, W * x, H * y, W * w, mix('#5a3d7c', '#a8587e', Math.min(1, (H * y) / hz)), mix('#c86a80', '#ffc48c', Math.min(1, (H * y) / hz))); // prettier-ignore
  out += band(
    W,
    H,
    'portbound-clouds',
    { '--far': `${fx(-W * 0.05)}px`, '--d': '80s' },
    clouds,
    H * 0.12,
    hz
  );

  // the sea, the sun on it, the harbour, and the town's lights in the water
  const quayFar = H * (wide ? 0.625 : 0.6); // where our own rail begins
  const sun = oval(sunX, hz - M * 0.012, M * 0.042, '#fff3cf');
  const [quayX, quayY] = [W * (wide ? 0.6 : 0.56), hz + M * 0.006];
  // (the town's tower stays below the big sail where that's in front of it)
  const sail = cx + (wide ? M : W) * 0.46 + M * 0.03;
  const top = quayX + (W - quayX) * 0.58 < sail ? H * 0.19 + M * 0.09 : 0;
  const { art, lights } = town(r, quayX, W, quayY, wide ? M : M * 0.95, top);
  const shine = ['', ''];
  for (let i = 0; i < 26; i++) {
    const t = (i / 26) ** 1.3;
    const l = M * (0.05 + t * 0.16) * between(r, 0.5, 1.15);
    shine[i % 2] +=
      `M${fx(sunX - l / 2 + between(r, -1, 1) * M * 0.02)} ${fx(hz + 3 + t * H * 0.2)}h${fx(l)}`;
  }
  const dashes = [0, 1].map(() => glints(r, 0, W, hz, hz + H * 0.22, Math.round(W / 28), M * 0.09));
  const lampX = W * (wide ? 0.43 : 0.4);
  // (windows: some are always lit, and some come on, and go out again, by turns)
  const [drops, panes] = [
    ['', ''],
    ['', '', '', ''],
  ];
  const ripples = seeded(17);
  // (one window or lamp, and its light on the water if it's low enough: in pieces, no two lights' at
  // the same height, or they'd stand in rows)
  lights.forEach(([x, y, q], i) => {
    panes[i % 7 === 0 ? 1 : i % 7 === 2 ? 2 : i % 7 === 4 ? 3 : 0] += `M${fx(x - q)} ${fx(y - q * 1.2)}h${fx(q * 2)}v${fx(q * 2.6)}h${fx(-q * 2)}Z`;
    if (y > hz - M * 0.06 && r() < 0.6)
      for (let k = 0; k < 4; k++) {
        const l = M * between(r, 0.006, 0.018);
        drops[k % 2] += `M${fx(x - l / 2 + between(r, -1, 1) * M * 0.004)} ${fx(hz + M * (0.016 + k * 0.014 + between(ripples, -0.006, 0.007)))}h${fx(l)}`;
      }
  }); // prettier-ignore
  /** Light on the water, one of its two lots. */
  const onWater = (i) =>
    line(shine[i], '#ffcf94', 1.8, 0.85) + line(dashes[i], '#f7a98a', 1.3, 0.5) + line(drops[i], '#ffcf7e', 1.6, 0.85); // prettier-ignore
  out += strip(
    W,
    H,
    sun +
      block(-6, hz, W + 12, H - hz, 'url(#portbound-sea)') +
      art +
      harbourLight(-8, lampX, quayY, M) +
      area(panes[0], '#ffd98a'),
    hz - M * 0.27,
    wide ? H : H * 0.76
  );
  const townBox = [quayX, hz - M * 0.2, W - quayX, M * 0.21];
  for (const i of [1, 2, 3]) out += part('portbound-lit', townBox, area(panes[i], '#ffd98a'), { '--d': `${17 + i * 5}s`, '--delay': `${-i * 7.3}s` }); // prettier-ignore
  for (const i of [0, 1]) out += band(W, H, 'portbound-shimmer', { '--delay': `${-i * 1.6}s`, '--far': `${fx(M * 0.012)}px` }, onWater(i), hz, hz + H * 0.24); // prettier-ignore
  // (its lamp)
  const lamp = [lampX, quayY - M * 0.0814];
  out += part('portbound-beacon', [lamp[0] - M * 0.12, lamp[1] - M * 0.12, M * 0.24, M * 0.24], oval(...lamp, M * 0.12, 'url(#portbound-warm)')); // prettier-ignore
  out += '<div class="portbound-full portbound-harbour"></div>';
  h += `<div class="portbound-full portbound-outside">${out}</div>`;

  // ---- the ship ahead of us ----
  const ship = shipAhead(r, { W, H, M, wide, cx, hz, c, rail: quayFar });
  h += stays(screen(ship.art)) + '<div class="portbound-full portbound-aloft"></div>';
  // the lanterns' light, which flickers, and the lanterns over it
  ship.lanterns.forEach(({ x, y, k, glow }, i) => {
    const q = 130 * k;
    h += part('portbound-lamplight', [x - q, y - q, q * 2, q * 2], oval(x, y, q, `url(#${glow})`), { '--delay': `${-i * 1.9}s` }); // prettier-ignore
  });
  const lamps = ship.lanterns[0];
  h += stays(strip(W, H, ship.lanterns.map(({ art: lit }) => lit).join(''), lamps.y - 70 * lamps.k, lamps.y + 50 * lamps.k)); // prettier-ignore
  // the wheel: it eases to one side and the other
  const { R, hy } = ship.wheel;
  const q = R * 1.32;
  const wheel = sprite('portbound-helm', 0, 0, q * 2, q * 2, '-132 -132 264 264', helm(c));
  h += el('portbound-spin', { left: `${fx(cx - q)}px`, top: `${fx(hy - q)}px`, width: `${fx(q * 2)}px`, height: `${fx(q * 2)}px` }, wheel); // prettier-ignore
  layout.portbound = {
    M,
    wide,
    hz,
    rail: quayFar,
    cx,
    lights,
    townBox,
    lamp,
    moon: [[ax - aq * 1.2, ay - aq * 1.2, aq * 2.4, aq * 2.4], moon],
  };
  return `<div class="portbound-full portbound-aboard">${h}</div>`;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The wheel spins
 * hard over, every window in the harbor lights up, and stars join up into a
 * compass that swings and settles on north.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.portbound-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 1.4);
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
  // The win's pieces come in lots, as some go behind things in the scene. These
  // are the places of the first ones; what's left goes on top of it all.
  const places = ['.portbound-harbour', '.portbound-aloft'];
  const layers = drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight).map((lot, i) => {
    // (one lot, in a layer of its own at its place)
    const layer = document.createElement('div');
    layer.className = 'portbound-win';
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
 * Win for Portbound: the wheel spins hard over (that's in the stylesheet), every window in the harbour lights up, and
 * as the sky darkens its stars come together and join up into a compass, which swings to and fro and
 * settles on north.
 */
function drawWin(r, W, H) {
  const { M, wide, hz, rail, cx, lights, townBox, lamp, moon } = layout.portbound;
  // ---- the town: all of its windows, in four lots from the quay's near end ----
  // (first the dark, behind them, and the moon again over it)
  let town =
    el('portbound-nightfall portbound-behind', { '--hz': `${fx(hz)}px`, height: `${fx(rail + M * 0.2)}px` }) +
    part('portbound-alight', ...moon, { '--t': '0.125s' });
  const lots = ['', '', '', ''];
  for (const [x, y, q] of lights) {
    const i = Math.min(3, Math.floor(((x - townBox[0]) / townBox[2]) * 4));
    lots[Math.max(0, i)] += `M${fx(x - q)} ${fx(y - q * 1.2)}h${fx(q * 2)}v${fx(q * 2.6)}h${fx(-q * 2)}Z`;
  }
  lots.forEach((d, i) => {
    town += part('portbound-alight', townBox, line(d, '#ffc766', M * 0.007, 0.45) + area(d, '#fff0bd'), { '--t': `${0.25 + i * 0.2}s` }); // prettier-ignore
  });
  town += part('portbound-alight', [lamp[0] - M * 0.2, lamp[1] - M * 0.2, M * 0.4, M * 0.4], oval(...lamp, M * 0.2, 'url(#portbound-warm)'), { '--t': '0.25s' }); // prettier-ignore

  // ---- the compass of stars, over the ship ----
  const [y, R] = wide ? [H * 0.33, M * 0.29] : [H * 0.27, M * 0.38];
  let sky = el('portbound-nightfall', { '--hz': `${fx(hz)}px`, height: `${fx(rail + M * 0.2)}px` });
  const rose = starRose(r, R, { W, high: y, M, q: M * 0.034 * (wide ? 0.9 : 1.1) });
  sky += `<div class="portbound-rose" style="left:${fx(cx)}px;top:${fx(y)}px">${rose}</div>`;
  return [town, sky];
}

// ---------------- one thing at a time ----------------

/** The ship's wheel, `size` px across: it eases to one side and the other. spin() gives it two turns. */
export function wheel(size) {
  const q = size / 2;
  return painted(
    size,
    size,
    `<div class="portbound-spin portbound-fills">${sprite('portbound-helm', 0, 0, size, size, '-132 -132 264 264', helm(HOURS.dusk))}</div>`
  );
}
/** Spin a wheel: place is the element it was put in. */
export const spin = (place) => play(place, 'portbound-spin', 4000);

/** The red lantern of a ship's port side, `size` px tall (or, given 'starboard', the green one of the other). */
export function shipsLight(size, side = 'port') {
  const [glow, glass, flame] =
    side === 'port' ? ['portbound-red', '#d63b36', '#ffd2b8'] : ['portbound-green', '#2aa05e', '#d2ffe0'];
  return painted(
    size,
    size,
    sprite(
      'portbound-lamplight',
      0,
      0,
      size,
      size,
      `0 0 ${size} ${size}`,
      oval(size / 2, size * 0.58, size * 0.5, `url(#${glow})`),
      { '--delay': '0s' }
    ) + whole('-60 -18 120 120', lantern(glass, flame, HOURS.dusk))
  );
}

/** A compass made of stars, `size` px across. gather() makes them come together again. */
export const starCompass = (size) =>
  painted(size, size, `<div class="portbound-sky portbound-fills" data-size="${size}">${roseOf(size)}</div>`);
/** Make the stars of a compass come together: place is the element it was put in. */
export function gather(place) {
  const sky = place.querySelector('.portbound-sky');
  if (!sky || still()) return;
  sky.innerHTML = roseOf(+sky.dataset.size, true);
}

/** The harbor town at dusk, over a box of `w` x `h` px: its windows come on and go out. */
export function harborTown(w, h) {
  const M = Math.min(h * 2.6, w * 1.3);
  const y = h * 0.8;
  const { art, lights } = town(seeded(6), w * 0.1, w, y, M);
  const panes = ['', '', '', ''];
  lights.forEach(([x, ly, q], i) => (panes[i % 6 === 0 ? 1 : i % 6 === 2 ? 2 : i % 6 === 4 ? 3 : 0] += `M${fx(x - q)} ${fx(ly - q * 1.2)}h${fx(q * 2)}v${fx(q * 2.6)}h${fx(-q * 2)}Z`));
  return painted(
    w,
    h,
    `<div class="portbound-fills portbound-dusk"></div>` +
      screen(block(0, y, w, h - y, 'url(#portbound-sea)') + art + area(panes[0], '#ffd98a')) +
      [1, 2, 3].map((i) => sprite('portbound-lit', 0, 0, w, h, `0 0 ${w} ${h}`, area(panes[i], '#ffd98a'), { '--d': `${8 + i * 3}s`, '--delay': `${-i * 3.1}s` })).join(''),
    'portbound-cut'
  );
}; // prettier-ignore

/** A lighthouse at the end of its breakwater, over a box of `w` x `h` px. */
export function lighthouse(w, h) {
  const M = Math.min(h * 6.2, w * 5);
  const [x, y] = [w * 0.6, h * 0.82];
  const q = M * 0.12;
  const lamp = y - M * 0.0814;
  return painted(
    w,
    h,
    `<div class="portbound-fills portbound-dusk"></div>` +
      screen(block(0, y, w, h - y, 'url(#portbound-sea)') + harbourLight(-8, x, y, M)) +
      sprite(
        'portbound-beacon',
        x - q,
        lamp - q,
        q * 2,
        q * 2,
        '-10 -10 20 20',
        oval(0, 0, 10, 'url(#portbound-warm)')
      ),
    'portbound-cut'
  );
}

/** A yard with its sail rolled up, across a box of `w` x `h` px. */
export const furledSail = (w, h) =>
  painted(
    w,
    h,
    screen(furled(seeded(3), w / 2, h * 0.36, w * 0.46, Math.min(h * 0.28, w * 0.1), HOURS.dusk))
  );

/** The planks of the deck, running away from us, over a box of `w` x `h` px. */
export function duskDeck(w, h) {
  const c = HOURS.dusk;
  const far = -h * 0.55;
  const plank = Math.max(h * 0.24, w * 0.12);
  const n = 2 * Math.ceil((w * 3) / plank / 2) + 1;
  const { at, spot, deep } = deckPlaces(seeded(4), { cx: w / 2, W: w, y0: 0, y1: h, hz: far, n, plank });
  return painted(
    w,
    h,
    screen(
      deckAhead(seeded(9), w / 2, (plank * n) / 2, 0, h, far, n, c) +
        wear(seeded(22), at, spot, plank, { worn: 3, knots: 3, cracks: 4, nicks: 6, scuffs: 3 }, c) +
        mended(at, [deep * 0.45, deep * 0.72], [plank * 0.5, plank * 1.5], plank * 0.05, c)
    ),
    'portbound-cut'
  );
}

// ---------------- how they're drawn ----------------

/** How solid a shape is, as a bit of CSS (nothing when it's fully solid). */
const see = (name, o) => (o < 1 ? `;${name}-opacity:${o}` : '');

/** A filled shape. `o`: how solid (0 to 1). */
const area = (d, colour, o = 1) => `<path d="${d}" style="fill:${colour}${see('fill', o)}"/>`;

/** A line `w` thick, round at its ends. o: how strong. */
const line = (d, colour, w, o = 1) =>
  `<path d="${d}" style="stroke:${colour};stroke-width:${fx(w)};stroke-linecap:round;stroke-linejoin:round${see('stroke', o)}"/>`;

/** A box, its corners rounded by `q`. o: how strong. */
const block = (x, y, w, h, colour, q = 0, o = 1) =>
  `<rect x="${fx(x)}" y="${fx(y)}" width="${fx(w)}" height="${fx(h)}"${q ? ` rx="${fx(q)}"` : ''} style="fill:${colour}${see('fill', o)}"/>`;

/** An oval (a circle if `ry` is left out). o: how strong. */
const oval = (x, y, rx, colour, ry = rx, o = 1) =>
  `<ellipse cx="${fx(x)}" cy="${fx(y)}" rx="${fx(rx)}" ry="${fx(ry)}" style="fill:${colour}${see('fill', o)}"/>`;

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
const lantern = (glass, light, c) =>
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

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

/** A part of a scene that moves by itself: `inner` is drawn in px of the window, and the part is the box [x, y, w, h] of it. cls: how it moves (portbound.css); vars: what that reads. */
const part = (cls, [x, y, w, h], inner, vars) =>
  sprite(cls, x, y, w, h, `${fx(x)} ${fx(y)} ${fx(w)} ${fx(h)}`, inner, vars);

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

/** What Portbound is painted with: its gradients. */
const duskPaint = () =>
  defs(
    lin('portbound-sea', [
      [0, '#e58a6e'],
      [0.1, '#a75f80'],
      [0.4, '#604678'],
      [1, '#392b57'],
    ]) +
      lin('portbound-far', [
        [0, '#8a5a87'],
        [1, '#b8707f'],
      ]) +
      lin('portbound-near', [
        [0, '#57407a'],
        [1, '#3d2c5c'],
      ]) +
      lin(
        'portbound-mast',
        [
          [0, '#3a2036'],
          [0.35, '#6d3d49'],
          [0.75, '#8d5150'],
          [1, '#452539'],
        ],
        [0, 0, 1, 0]
      ) +
      lin('portbound-face', [
        [0, '#77434a'],
        [0.5, '#54303f'],
        [1, '#38203a'],
      ]) +
      lin('portbound-canvas', [
        [0, '#8c6a80'],
        [0.55, '#a87c84'],
        [1, '#f0aa7e'],
      ]) +
      lin('portbound-helm', [
        [0, '#d98450'],
        [0.4, '#9b5140'],
        [1, '#5b2c36'],
      ]) +
      rad('portbound-sun', [
        [0, '#fff3cf', 0.95],
        [0.16, '#ffd08a', 0.75],
        [0.5, '#ff9a68', 0.3],
        [1, '#ff8a66', 0],
      ]) +
      rad('portbound-warm', [
        [0, '#ffe6a6', 0.85],
        [0.35, '#ffb35c', 0.36],
        [1, '#ff9a4a', 0],
      ]) +
      rad('portbound-green', [
        [0, '#a6ffc6', 0.8],
        [0.35, '#54e08c', 0.34],
        [1, '#54e08c', 0],
      ]) +
      rad('portbound-red', [
        [0, '#ffb0a0', 0.85],
        [0.35, '#ff5a4e', 0.36],
        [1, '#ff5a4e', 0],
      ])
  );

/** A long flat cloud of the evening, `w` px wide about (x, y): dark above, and lit from below where the sun is. */
function streak(r, x, y, w, dark, lit) {
  const tall = w * between(r, 0.05, 0.08);
  /** One lens of it, `k` as long, moved by (dx, dy). */
  const lens = (k, dx, dy, colour, o) => {
    const [cx, cy, half] = [x + dx, y + dy, (w / 2) * k];
    return area(
      `M${fx(cx - half)} ${fx(cy)}C${fx(cx - half * 0.5)} ${fx(cy - tall * k)} ${fx(cx - half * 0.2)} ${fx(cy - tall * 1.3 * k)} ${fx(cx)} ${fx(cy - tall * k)}S${fx(cx + half * 0.6)} ${fx(cy - tall * 0.8 * k)} ${fx(cx + half)} ${fx(cy - tall * 0.1)}C${fx(cx + half * 0.5)} ${fx(cy + tall * 0.35)} ${fx(cx - half * 0.4)} ${fx(cy + tall * 0.3)} ${fx(cx - half)} ${fx(cy)}Z`,
      colour,
      o
    );
  };
  return (
    lens(1, 0, tall * 0.16, lit, 0.95) +
    lens(0.98, 0, -tall * 0.1, dark, 0.95) +
    lens(0.52, -w * 0.2, -tall * 0.6, dark, 0.8) +
    lens(0.4, w * 0.22, tall * 0.55, lit, 0.6)
  );
}

/**
 * The harbour town on its hill, from x0 to the right side of the window (x1), its quay on the water at y.
 * Its bell tower stays below `top`, where the sails are.
 * Returns { art, lights: its windows and lamps as [x, y, size] }, for the lights are drawn over it.
 */
function town(r, x0, x1, y, M, top = 0) {
  const w = x1 - x0;
  /** How high the hill is, `t` of the way along (0 to 1). */
  const rise = (t) => M * (0.012 + 0.125 * Math.sin(Math.min(1, t * 1.08) * Math.PI * 0.5) ** 1.7);
  const lights = [];
  // the hills behind it
  let art = area(
    `${lumps(Array.from({ length: 9 }, (_, i) => [x0 - w * 0.25 + (w * 1.35 * i) / 8, y - M * (i ? 0.07 + 0.16 * Math.sin((i / 8) * 1.9) + 0.02 * Math.sin(i * 2.4) : 0)]))}V${fx(y)}Z`,
    'url(#portbound-far)'
  );
  art += area(
    `${lumps(Array.from({ length: 11 }, (_, i) => [x0 + (w * 1.04 * i) / 10, i ? y - rise(i / 10) - M * 0.012 : y]))}V${fx(y)}Z`,
    'url(#portbound-near)'
  );
  // the houses, row behind row, those at the top first
  const WALLS = ['#94668a', '#ab7282', '#7c5789', '#c08583', '#6d4e80'];
  const ROOFS = ['#5a2f56', '#6f3a55', '#4a2a55'];
  for (let row = 3; row >= 0; row--) {
    const s = M * (0.0285 - row * 0.003);
    for (let x = x0 + w * (0.05 + row * 0.13) + r() * s; x < x1 + s; x += s * between(r, 1.0, 1.7)) {
      const t = (x - x0) / w;
      const up = (rise(t) * (row + 0.05)) / 3.7;
      const foot = y - up;
      // (here and there trees, where a house could be)
      if (r() < 0.24) {
        art +=
          oval(x, foot - s * 0.3, s * 0.42, '#38285a', s * 0.46) +
          oval(x + s * 0.4, foot - s * 0.2, s * 0.32, '#433066', s * 0.36);
        continue;
      }
      const [hw, tall] = [s * between(r, 0.44, 0.66), s * between(r, 0.55, 0.95)];
      const deep = Math.min(tall + s * 0.7, y - foot + tall);
      art += block(x - hw, foot - tall, hw * 2, deep, pick(r, WALLS));
      art += block(x + hw * 0.35, foot - tall, hw * 0.65, deep, '#3b2752', 0, 0.32);
      art += poly(
        [
          [x - hw * 1.2, foot - tall],
          [x - hw * 0.5, foot - tall - s * 0.42],
          [x + hw * 0.5, foot - tall - s * 0.42],
          [x + hw * 1.2, foot - tall],
        ],
        `fill:${pick(r, ROOFS)}`
      );
      for (const u of [-0.5, 0, 0.5]) if (r() < 0.36) lights.push([x + u * hw, foot - tall * 0.55, s * 0.1]);
    }
  }
  // a bell tower over the roofs
  const [bx, by] = [x0 + w * 0.58, y - rise(0.58) * 0.62];
  const q = Math.min(M * 0.017, (by - top) / 12.4);
  art +=
    block(bx - q, by - q * 7, q * 2, q * 8, '#a77083') +
    block(bx + q * 0.2, by - q * 7, q * 0.8, q * 8, '#4a2f5e', 0, 0.45);
  art +=
    block(bx - q * 1.25, by - q * 7.3, q * 2.5, q * 0.5, '#d99a86') +
    block(bx - q * 0.85, by - q * 9.4, q * 1.7, q * 2.2, '#8a5a7e');
  art += area(
    `M${fx(bx - q * 0.5)} ${fx(by - q * 7.4)}v${fx(-q * 0.9)}a${fx(q * 0.5)} ${fx(q * 0.5)} 0 0 1 ${fx(q)} 0v${fx(q * 0.9)}Z`,
    '#ffcf7e'
  );
  art += poly(
    [
      [bx - q * 1.2, by - q * 9.3],
      [bx, by - q * 12.4],
      [bx + q * 1.2, by - q * 9.3],
    ],
    'fill:#5a2f56'
  );
  // the quay, with lamps, and the masts of the ships that lie there
  art +=
    block(x0 + w * 0.02, y - M * 0.012, w, M * 0.014, '#3a2852') +
    line(`M${fx(x0 + w * 0.02)} ${fx(y - M * 0.012)}H${fx(x1)}`, '#c07a78', 1, 0.7);
  for (let i = 0; i < 6; i++) lights.push([x0 + w * (0.07 + i * 0.17), y - M * 0.022, M * 0.0024]);
  let masts = '';
  for (const [t, k] of [[0.16, 0.8], [0.4, 1], [0.76, 0.9]]) {
    const [mx, u] = [x0 + w * t, M * 0.075 * k];
    art += area(`M${fx(mx - u * 0.62)} ${fx(y - u * 0.17)}Q${fx(mx)} ${fx(y - u * 0.05)} ${fx(mx + u * 0.66)} ${fx(y - u * 0.24)}L${fx(mx + u * 0.5)} ${fx(y + u * 0.05)}H${fx(mx - u * 0.5)}Z`, '#2c1c40');
    for (const [dx, tall] of [[-0.3, 0.95], [0.08, 1.25], [0.4, 0.85]]) {
      const x = mx + dx * u;
      masts += `M${fx(x)} ${fx(y - u * 0.1)}V${fx(y - u * tall)}M${fx(x - u * 0.17)} ${fx(y - u * tall * 0.8)}h${fx(u * 0.34)}M${fx(x - u * 0.22)} ${fx(y - u * tall * 0.55)}h${fx(u * 0.44)}`;
    }
  } // prettier-ignore
  art += line(masts, '#2c1c40', Math.max(1, M * 0.003));
  return { art, lights };
}

/** A little harbour light at the end of its breakwater: the wall comes in from x0, and the tower stands at (x, y). */
function harbourLight(x0, x, y, M) {
  const q = M * 0.011;
  let h = area(
    `M${fx(x0)} ${fx(y - q * 0.9)}L${fx(x + q * 2.2)} ${fx(y - q * 1.1)}L${fx(x + q * 3)} ${fx(y + 1)}H${fx(x0)}Z`,
    '#3a2852'
  );
  h += line(`M${fx(x0)} ${fx(y - q * 0.9)}L${fx(x + q * 2.2)} ${fx(y - q * 1.1)}`, '#d08478', 1, 0.8);
  h += oval(x, y - q * 7.4, q * 9, 'url(#portbound-warm)');
  h +=
    poly(
      [
        [x - q, y - q],
        [x - q * 0.7, y - q * 6],
        [x + q * 0.7, y - q * 6],
        [x + q, y - q],
      ],
      'fill:#a86d80'
    ) +
    poly(
      [
        [x + q * 0.1, y - q],
        [x + q * 0.1, y - q * 6],
        [x + q * 0.7, y - q * 6],
        [x + q, y - q],
      ],
      'fill:#4c3162;fill-opacity:.6'
    );
  h +=
    block(x - q * 1.05, y - q * 6.4, q * 2.1, q * 0.5, '#4c3162') +
    block(x - q * 0.55, y - q * 8, q * 1.1, q * 1.7, '#fff0bd') +
    poly(
      [
        [x - q * 0.9, y - q * 8],
        [x, y - q * 9.3],
        [x + q * 0.9, y - q * 8],
      ],
      'fill:#4c3162'
    );
  return h;
}

/** The deck as it is when we look along it: from the far edge at y0 down to y1, its planks running to the point straight ahead, (cx, hz). half: how far it goes to each side at y1. */
function deckAhead(r, cx, half, y0, y1, hz, n, c) {
  const k = (y0 - hz) / (y1 - hz);
  /** A place on it: u from its left edge (-1) to its right one, at the height y. */
  const at = (u, y) => [cx + (u * half * (y - hz)) / (y1 - hz), y];
  let h = poly([at(-1, y0), at(1, y0), at(1, y1), at(-1, y1)], `fill:${c.plank}`);
  let seams = '';
  let ends = '';
  for (let i = 0; i < n; i++) {
    const [u0, u1] = [-1 + (2 * i) / n, -1 + (2 * (i + 1)) / n];
    const tone = r();
    h += poly(
      [at(u0, y0), at(u1, y0), at(u1, y1), at(u0, y1)],
      `fill:${tone < 0.5 ? c.plankLit : c.plankDark};fill-opacity:${fx(Math.abs(tone - 0.5) * 0.8)}`
    );
    seams += `M${at(u0, y0).map(fx).join(' ')}L${at(u0, y1).map(fx).join(' ')}`;
    // (where a plank ends: as far apart as they'd look, going away)
    for (let d = r() * 0.5 + 0.1; d < 1; d += 0.55) {
      const y = hz + (y1 - hz) * (1 / (1 / k + (1 - 1 / k) * d));
      ends += `M${at(u0, y).map(fx).join(' ')}L${at(u1, y).map(fx).join(' ')}`;
    }
  }
  return h + line(seams, c.seam, 1.5, 0.85) + line(ends, c.seam, 1.4, 0.7);
}

/** A yard with its sail rolled up on it: its middle at (x, y), `half` px long to each side, `t` thick. */
function furled(r, x, y, half, t, c) {
  let h = area(
    `M${fx(x - half)} ${fx(y - t * 0.22)}Q${fx(x)} ${fx(y - t * 0.62)} ${fx(x + half)} ${fx(y - t * 0.22)}V${fx(y + t * 0.1)}Q${fx(x)} ${fx(y + t * 0.4)} ${fx(x - half)} ${fx(y + t * 0.1)}Z`,
    c.railDark
  );
  h += line(
    `M${fx(x - half)} ${fx(y - t * 0.16)}Q${fx(x)} ${fx(y - t * 0.52)} ${fx(x + half)} ${fx(y - t * 0.16)}`,
    c.tarLit,
    1.2,
    0.8
  );
  // the canvas, hanging in a roll between its ties
  const n = 9;
  const reach = half * 0.9;
  let roll = `M${fx(x - reach)} ${fx(y)}`;
  let folds = '';
  let ties = '';
  for (let i = 0; i < n; i++) {
    const [a, b] = [x - reach + (2 * reach * i) / n, x - reach + (2 * reach * (i + 1)) / n];
    const fat = t * (0.8 + 0.75 * Math.sin((Math.PI * (i + 0.5)) / n)) * between(r, 0.9, 1.1);
    roll += `Q${fx((a + b) / 2)} ${fx(y + fat * 1.5)} ${fx(b)} ${fx(y + t * 0.3)}`;
    folds += `M${fx(a + (b - a) * 0.12)} ${fx(y + t * 0.35)}Q${fx((a + b) / 2)} ${fx(y + fat * 0.72)} ${fx(b - (b - a) * 0.12)} ${fx(y + t * 0.32)}`;
    if (i) ties += `M${fx(a)} ${fx(y - t * 0.5)}Q${fx(a + t * 0.16)} ${fx(y)} ${fx(a)} ${fx(y + t * 0.42)}`;
  }
  roll += `L${fx(x + reach)} ${fx(y - t * 0.1)}Q${fx(x)} ${fx(y - t * 0.5)} ${fx(x - reach)} ${fx(y - t * 0.1)}Z`;
  return (
    h +
    area(roll, 'url(#portbound-canvas)') +
    line(folds, '#6b4c6c', 1.2, 0.6) +
    line(ties, c.ropeDark, Math.max(1.4, t * 0.13))
  );
}

/**
 * The ship's wheel, its rim 100 units from its middle at (0, 0) to its outer edge: eight spokes with their
 * handles past the rim, a brass band round it, and rope on the one that's up when we steer straight ahead.
 */
function helm(c) {
  // one spoke, straight up: half its outline, as [how far out, how wide]
  const spoke = [
    [16, 5], [30, 5], [33, 3.4], [44, 3.2], [54, 5.4], [62, 6], [70, 4.2], [73, 5.4], [88, 5.4], [102, 5.6], [104, 3.4], [107, 3], [112, 4.8], [119, 5.6], [126, 4.4], [129, 1.6],
  ]; // prettier-ignore
  /** The part of it between two sides (-1 its left edge, 1 its right). */
  const slice = (a, b) =>
    `M${[...spoke.map(([d, q]) => [a * q, -d]), ...spoke.map(([d, q]) => [b * q, -d]).reverse()].map(([x, y]) => `${fx(x)} ${fx(y)}`).join('L')}Z`;
  let spokes = '';
  let rimJoints = '';
  let studs = '';
  for (let i = 0; i < 8; i++) {
    const turn = i * 45;
    // (the light is ahead of us, low: it catches the upper side of each)
    const side = turn > 0 && turn < 180 ? -1 : 1;
    spokes += `<g transform="rotate(${turn})">${area(slice(-1, 1), '#7d4038')}${area(side < 0 ? slice(-1, -0.2) : slice(0.2, 1), '#c9734a', 0.8)}${area(slice(-0.12, 0.12), '#f0a468', 0.35)}</g>`;
    const a = ((turn + 22.5) * Math.PI) / 180;
    rimJoints += `M${fx(Math.sin(a) * 80.5)} ${fx(-Math.cos(a) * 80.5)}L${fx(Math.sin(a) * 99.5)} ${fx(-Math.cos(a) * 99.5)}`;
    for (const da of [-0.075, 0.075]) studs += ring(Math.sin(a + da) * 90, -Math.cos(a + da) * 90, 1.3);
  }
  /** A ring from q0 out from the middle to q1. */
  const hoop = (q0, q1, colour, o = 1) =>
    `<path d="${ring(0, 0, q0)}${ring(0, 0, q1)}" style="fill:${colour};fill-rule:evenodd;fill-opacity:${o}"/>`;
  let h = spokes;
  h +=
    hoop(100, 80, '#4b2432') + hoop(98.6, 81.6, 'url(#portbound-helm)') + hoop(98.6, 96.4, '#ffc58a', 0.55);
  h += hoop(92.4, 87.6, c.brassDark) + hoop(91.9, 88.4, c.brass) + hoop(91.9, 90.9, c.brassLit, 0.8);
  h += line(rimJoints, '#4b2432', 1.4) + area(studs, '#4b2432', 0.7);
  // worn pale where hands hold it, and marks all round
  const own = seeded(14);
  /** Part of a circle about its middle: `q` out, from the angle a to b (degrees, 0 is up). */
  const arc = (q, a, b) =>
    `M${go(0, 0, a, q).map(fx).join(' ')}A${q} ${q} 0 0 1 ${go(0, 0, b, q).map(fx).join(' ')}`;
  h +=
    line(arc(95.6, 28, 62) + arc(95.6, 298, 332), '#ffd3a2', 4.2, 0.36) +
    line(arc(84.6, 34, 57) + arc(84.6, 303, 326), '#ffd3a2', 3, 0.3);
  let marks = '';
  for (let i = 0; i < 22; i++) {
    const [a, q] = [own() * 360, own() < 0.6 ? between(own, 93.6, 97.6) : between(own, 82.6, 86.6)];
    marks += arc(fx(q), a, a + between(own, 1.5, 6));
  }
  h += line(marks, '#4b2432', 0.9, 0.55);
  // the spokes' feet over the rim's inside, the hub and its plate
  h += oval(0, 0, 25, '#4b2432') + oval(0, 0, 23.4, 'url(#portbound-helm)') + hoop(20, 18.6, '#4b2432', 0.7);
  h += oval(0, 0, 14, c.brassDark) + oval(0, 0, 13, c.brass) + oval(-2.4, -3.4, 8, c.brassLit, 7, 0.55);
  h += area(
    Array.from(
      { length: 8 },
      (_, i) =>
        `M0 0L${fx(Math.sin((i * Math.PI) / 4 - 0.3) * 4)} ${fx(-Math.cos((i * Math.PI) / 4 - 0.3) * 4)}L${fx(Math.sin((i * Math.PI) / 4) * (i % 2 ? 8 : 11.4))} ${fx(-Math.cos((i * Math.PI) / 4) * (i % 2 ? 8 : 11.4))}Z`
    ).join(''),
    c.brassDark,
    0.9
  );
  // the rope on the spoke that's up
  for (let i = 0; i < 4; i++)
    h += rope(`M-6 ${-109 - i * 4.2}Q0 ${-107 - i * 4.2} 6 ${-109 - i * 4.2}`, 4, c);
  return h;
}

/** What the years, and whoever stood at the helm, have done to its deck. plank: how wide a plank is where it's nearest to us; n: how many there are. */
function helmDeckWear({ W, H, M, cx, foot, hz, plank, n }, c) {
  const r = seeded(12);
  const many = Math.max(1, W / M);
  const { at, spot, deep } = deckPlaces(r, { cx, W, y0: foot, y1: H, hz, n, plank });
  let h = wear(
    r,
    at,
    spot,
    plank,
    { worn: 5 * many, knots: 4 * many, cracks: 5 * many, nicks: 7 * many, scuffs: 4 * many },
    c
  );
  // (a mended plank to the left of the wheel; there's an odd number, so their edges are half planks from the middle)
  const side = plank * (n > 11 ? -4.5 : -3.5);
  h += mended(at, [deep * 0.42, deep * 0.66], [side, side + plank], M * 0.0042, c);
  return h;
}

/**
 * Everything of the ship that we see from its helm. rail: how high our rail is. Returns { art: the deck and the
 * masts ahead, and our own deck; lanterns: [{ x, y, k, glow, art }], the middle of each one's light, how big it is drawn, its glow's
 * gradient, and itself; wheel: { R, hy }, how big the wheel is and how high its middle }.
 */
function shipAhead(r, { W, H, M, wide, cx, hz, c, rail }) {
  let h = '';
  // the main deck, lower than ours, narrowing to the bow
  const wr = wide ? M * 0.44 : W * 0.44; // half as wide as the ship is, by our rail
  const bow = hz + M * 0.03;
  const low = rail + M * 0.1;
  /** The line of its side, from the bow round to our rail, `k` as far out and `dy` lower. s: which side (-1 or 1). */
  const sideOf = (s, k, dy) =>
    `C${fx(cx + s * wr * 0.42 * k)} ${fx(bow + dy * 0.4)} ${fx(cx + s * wr * 0.86 * k)} ${fx(bow + (rail - bow) * 0.4 + dy)} ${fx(cx + s * wr * k)} ${fx(rail + dy)}`;
  /** The same line the other way, from our rail back to the bow. */
  const back = (s, k, dy) =>
    `L${fx(cx + s * wr * k)} ${fx(rail + dy)}C${fx(cx + s * wr * 0.86 * k)} ${fx(bow + (rail - bow) * 0.4 + dy)} ${fx(cx + s * wr * 0.42 * k)} ${fx(bow + dy * 0.4)} ${fx(cx)} ${fx(bow + dy * 0.2)}`;
  const inside = `M${fx(cx)} ${fx(bow)}${sideOf(-1, 1, 0)}V${fx(low)}H${fx(cx + wr)}V${fx(rail)}${back(1, 1, 0)}Z`;
  h += area(inside, c.railDark);
  // the wall of its sides, and its planks
  h += area(
    `M${fx(cx)} ${fx(bow + M * 0.02)}${sideOf(-1, 0.93, M * 0.075)}V${fx(low)}H${fx(cx + wr * 0.93)}V${fx(rail + M * 0.075)}${back(1, 0.93, M * 0.075)}Z`,
    c.plank
  );
  let seams = '';
  for (let i = -6; i <= 6; i++)
    seams += `M${fx(cx + i * wr * 0.012)} ${fx(bow + M * 0.045)}L${fx(cx + i * wr * 0.15)} ${fx(low)}`;
  h += line(seams, c.seam, 1.2, 0.6);
  for (const s of [-1, 1]) {
    let frames = '';
    for (const t of [0.3, 0.44, 0.58, 0.72, 0.86]) {
      const u = 1 - t;
      /** A place t of the way along that side, by its four points. */
      const on = (a, b, d, e) => u ** 3 * a + 3 * u * u * t * b + 3 * u * t * t * d + t ** 3 * e;
      const x = on(cx, cx + s * wr * 0.42, cx + s * wr * 0.86, cx + s * wr);
      const y = on(bow, bow, bow + (rail - bow) * 0.4, rail);
      frames += `M${fx(x)} ${fx(y)}L${fx(x - s * wr * 0.05 * t)} ${fx(y + M * 0.075 * t)}`;
    }
    h += line(frames, c.rail, M * 0.007);
    h +=
      line(`M${fx(cx)} ${fx(bow)}${sideOf(s, 1, 0)}`, c.railDark, M * 0.02) +
      line(
        `M${fx(cx)} ${fx(bow - M * 0.004)}${sideOf(s, 1, -M * 0.004)}`,
        s < 0 ? c.railLit : '#b56a5c',
        M * 0.009
      );
  }
  // the raised deck at the bow, with a lit window on each side of its door
  const [fy, fw, ft] = [bow + M * 0.05, wr * 0.4, M * 0.062];
  h += area(
    `M${fx(cx - fw)} ${fx(fy)}H${fx(cx + fw)}L${fx(cx + fw * 1.05)} ${fx(fy + ft)}H${fx(cx - fw * 1.05)}Z`,
    'url(#portbound-face)'
  );
  h += block(cx - fw * 1.04, fy - M * 0.008, fw * 2.08, M * 0.012, c.railLit, 0, 0.85);
  for (const s of [-1, 1])
    h +=
      block(cx + s * fw * 0.62 - M * 0.014, fy + ft * 0.3, M * 0.028, ft * 0.42, '#ffcf7e', 2) +
      line(`M${fx(cx + s * fw * 0.62)} ${fx(fy + ft * 0.3)}v${fx(ft * 0.42)}`, c.railDark, 1.2);
  // the hatch amidships
  h +=
    poly(
      [
        [cx - wr * 0.2, fy + ft + M * 0.028],
        [cx + wr * 0.2, fy + ft + M * 0.028],
        [cx + wr * 0.26, fy + ft + M * 0.075],
        [cx - wr * 0.26, fy + ft + M * 0.075],
      ],
      `fill:${c.railDark}`
    ) +
    poly(
      [
        [cx - wr * 0.18, fy + ft + M * 0.032],
        [cx + wr * 0.18, fy + ft + M * 0.032],
        [cx + wr * 0.235, fy + ft + M * 0.07],
        [cx - wr * 0.235, fy + ft + M * 0.07],
      ],
      'fill:#241430'
    );

  // the masts: the far one shows on both sides of the near one, by its yards
  const tops = wide
    ? { far: [0.29, 0.155], near: [0.19, 0.03] }
    : { far: [0.29, 0.21], near: [0.185, 0.075] };
  const mw = M * 0.056;
  /** Where the shrouds of a mast are fixed on the side s: places t of the way along its line. */
  const feetOf = (s, ts, k) =>
    // (a place on the line that sideOf draws)
    ts.map((t) => {
      const u = 1 - t;
      return [u ** 3 * cx + 3 * u * u * t * (cx + s * wr * 0.42) + 3 * u * t * t * (cx + s * wr * 0.86) + t ** 3 * (cx + s * wr), u ** 3 * bow + 3 * u * u * t * bow + 3 * u * t * t * (bow + (rail - bow) * 0.4) + t ** 3 * rail - k];
    }); // prettier-ignore
  for (const s of [-1, 1])
    h += shrouds(
      feetOf(s, [0.36, 0.42, 0.48], 0),
      [cx + s * mw * 0.2, H * (tops.far[1] - 0.05)],
      M * 0.0042,
      c,
      0.07
    );
  h += area(
    `M${fx(cx - mw * 0.34)} 0H${fx(cx + mw * 0.34)}L${fx(cx + mw * 0.42)} ${fx(fy)}H${fx(cx - mw * 0.42)}Z`,
    'url(#portbound-mast)'
  );
  const long = wide ? M * 0.5 : W * 0.5;
  h +=
    furled(r, cx, H * tops.far[1], long * 0.42, M * 0.03, c) +
    furled(r, cx, H * tops.far[0], long * 0.58, M * 0.036, c);
  for (const s of [-1, 1])
    h += shrouds(
      feetOf(s, [0.8, 0.87, 0.94, 1], 0),
      [cx + s * mw * 0.3, -H * 0.03],
      M * (wide ? 0.0066 : 0.0085),
      c,
      0.055
    );
  h += area(
    `M${fx(cx - mw * 0.46)} -4H${fx(cx + mw * 0.46)}L${fx(cx + mw * 0.58)} ${fx(low)}H${fx(cx - mw * 0.58)}Z`,
    'url(#portbound-mast)'
  );
  const own = seeded(13);
  h += wear(
    own,
    (a, b) => [cx + b, a],
    () => [between(own, 0.05, 0.75) * low, 0],
    mw * 0.9,
    { worn: 3, knots: 3, cracks: 6, nicks: 7, scuffs: 3 },
    c
  );
  for (const at of [0.36, 0.47, 0.56])
    h +=
      block(cx - mw * 0.55, H * at, mw * 1.1, M * 0.014, c.iron) +
      block(cx - mw * 0.55, H * at, mw * 1.1, M * 0.004, c.ironLit);
  h +=
    furled(r, cx, H * tops.near[1], long * 0.66, M * 0.044, c) +
    furled(r, cx, H * tops.near[0], long * 0.92, M * 0.056, c);

  // ---- our own deck: its rail across, the sides, the planks, the wheel ----
  const t = M * 0.028;
  const mid = rail + M * 0.095;
  const foot = mid + M * 0.03;
  const near = (H - hz) / (foot - hz); // how much nearer the bottom of the window is than the rail
  h += deckAhead(r, cx, wr * near, foot, H, hz, wide ? 15 : 11, c);
  h += helmDeckWear(
    { W, H, M, cx, foot, hz, plank: (2 * wr * near) / (wide ? 15 : 11), n: wide ? 15 : 11 },
    c
  );
  /** The rail along our side s, from the corner on towards us. */
  const alongside = (s) => {
    /** A place on it, `k` times as near as the corner: [x, y] of what's at the height y0 there. */
    const at = (k, y0) => [cx + s * wr * k, hz + (y0 - hz) * k];
    // (on to where the rail leaves the window: at its side, or below it)
    const K = Math.min(((H - hz) / (rail - hz)) * 1.15, (W / 2 + 40) / wr);
    let g = poly([at(1, mid), at(K, mid), at(K, foot), at(1, foot)], 'fill:url(#portbound-face)');
    for (let d = 1; d > 1 / K; d -= 0.052) {
      const [x, y] = at(1 / d, rail);
      g += balusters([x], y + t / d, at(1 / d, mid)[1], (M * 0.02) / d, c);
    }
    g += poly([at(1, mid - M * 0.004), at(K, mid - M * 0.004), at(K, mid + M * 0.008), at(1, mid + M * 0.008)], `fill:${c.railLit};fill-opacity:.8`);
    g += poly([at(1, rail), at(K, rail), at(K, rail + t), at(1, rail + t)], `fill:${c.railDark}`);
    const [a, b] = [at(1, rail), at(K, rail)];
    return g + poly([[a[0] - s * M * 0.012, a[1]], [b[0] - s * M * 0.012 * K, b[1]], [b[0] + s * M * 0.02 * K, b[1] - t * 0.3 * K], [a[0] + s * M * 0.02, a[1] - t * 0.3]], `fill:${s < 0 ? c.railLit : '#b56a5c'}`);
  }; // prettier-ignore
  if (wr < W / 2 - 4) h += alongside(-1) + alongside(1);
  const step = M * 0.05;
  const xs = [];
  for (let x = cx + step / 2; x < cx + wr - step * 0.5; x += step) xs.push(x, cx * 2 - x);
  h += balusters(xs, rail + t, mid, M * 0.028, c);
  h +=
    block(cx - wr, mid, wr * 2, foot - mid, 'url(#portbound-face)') +
    block(cx - wr, mid - M * 0.004, wr * 2, M * 0.01, c.railLit, 0, 0.85);
  h +=
    block(cx - wr - M * 0.012, rail, wr * 2 + M * 0.024, t, 'url(#portbound-face)') +
    block(cx - wr - M * 0.012, rail - t * 0.45, wr * 2 + M * 0.024, t * 0.5, c.railLit);
  h += line(`M${fx(cx - wr)} ${fx(rail - t * 0.42)}H${fx(cx + wr)}`, '#ffd0a0', 1.2, 0.8);
  h += wear(
    own,
    (a, b) => [a, rail + b],
    () => [between(own, cx - wr, cx + wr * 0.9), t * 0.5],
    t,
    { cracks: 4, nicks: 7 },
    c
  );
  h += wear(
    own,
    (a, b) => [a, mid + b],
    () => [between(own, cx - wr, cx + wr * 0.9), (foot - mid) * 0.6],
    (foot - mid) * 0.7,
    { cracks: 3, nicks: 5, scuffs: 2 },
    c
  );
  h += chips(own, cx - wr, cx + wr, rail, M * 0.013, wide ? 7 : 5, c);
  // the posts at its ends, with the red lantern to port and the green one to starboard
  const lanterns = [];
  const pw = M * 0.045;
  const k = (M * (wide ? 0.115 : 0.125)) / 100;
  for (const [s, glass, light, glow] of [[-1, '#d63b36', '#ffd2b8', 'portbound-red'], [1, '#2aa05e', '#d2ffe0', 'portbound-green']]) {
    const x = cx + s * (wr - pw * 0.1);
    h += block(x - pw / 2, rail - t * 0.6, pw, foot - rail + t * 0.6, c.rail) + block(x - pw / 2, rail - t * 0.6, pw * 0.3, foot - rail + t * 0.6, s < 0 ? c.railLit : c.railDark, 0, 0.55);
    h += block(x - pw * 0.66, rail - t * 0.95, pw * 1.32, t * 0.5, c.railLit);
    lanterns.push({ x, y: rail - 40 * k, k, glow, art: put(lantern(glass, light, c), x, rail - t * 0.95 - 99 * k, k) });
  } // prettier-ignore

  // the binnacle: a cabinet with the compass in it, its lamp lit, beyond the wheel
  const R = wide ? H * 0.2 : Math.min(W * 0.4, H * 0.185) * 1.16;
  const hy = H * (wide ? 0.8 : 0.79);
  if (wide) {
    const [bw, by] = [M * 0.075, rail + M * 0.02];
    h +=
      block(cx - bw, by + M * 0.05, bw * 2, H * 0.3, 'url(#portbound-face)', 4) +
      block(cx - bw * 1.1, by + M * 0.045, bw * 2.2, M * 0.014, c.railLit, 3);
    h +=
      area(
        `M${fx(cx - bw * 0.8)} ${fx(by + M * 0.046)}V${fx(by + M * 0.02)}Q${fx(cx)} ${fx(by - M * 0.045)} ${fx(cx + bw * 0.8)} ${fx(by + M * 0.02)}V${fx(by + M * 0.046)}Z`,
        c.brass
      ) + oval(cx, by + M * 0.024, bw * 0.5, '#fff0bd', M * 0.016);
  }
  h += oval(cx, hy, R * 1.5, 'url(#portbound-warm)', R * 1.5, 0.5);
  // the wheel's stand
  h +=
    area(
      `M${fx(cx - R * 0.13)} ${fx(hy)}L${fx(cx - R * 0.3)} ${fx(H + 6)}H${fx(cx + R * 0.3)}L${fx(cx + R * 0.13)} ${fx(hy)}Z`,
      'url(#portbound-face)'
    ) + line(`M${fx(cx - R * 0.13)} ${fx(hy)}L${fx(cx - R * 0.3)} ${fx(H + 6)}`, c.railLit, 2, 0.6);
  return { art: h, lanterns, wheel: { R, hy } };
}

/** Stars that join up into a compass: where its points are, as [how far out (of its radius), angle, how big a star], its long points first. */
const COMPASS_STARS = [
  ...[0, 90, 180, 270].map((a) => [1, a, 1]),
  ...[45, 135, 225, 315].map((a) => [0.62, a, 0.72]),
  ...[22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map((a) => [0.215, a, 0.45]),
];

/**
 * The compass of stars, `R` px from its middle to its long points, as what goes in its portbound-rose: its stars, which come from all
 * over a sky W px wide and `high` px tall above its middle, and what joins them up. M: the window's shorter side (how thick its
 * lines are); q: how big its biggest stars are.
 */
function starRose(r, R, { W, high, M, q }) {
  /** Where a star is, in px from the middle. */
  const at = ([far, a]) => go(0, 0, a, far * R);
  /** One of its eight points, from the middle out to `tip`, its two sides lit differently. */
  const point = (tip) => {
    const a = tip[1];
    const [t, l, g] = [at(tip), at([0.215, a - 22.5]), at([0.215, a + 22.5])];
    const art = `${poly([[0, 0], l, t], 'fill:#fff3cf;fill-opacity:.62')}${poly([[0, 0], g, t], 'fill:#ffc36b;fill-opacity:.3')}${line(`M${l.map(fx).join(' ')}L${t.map(fx).join(' ')}L${g.map(fx).join(' ')}`, '#ffe7b0', Math.max(1.6, M * 0.004))}`; // prettier-ignore
    // (its box, no bigger than it is)
    const [xs, ys] = [0, 1].map((d) => [0, t[d], l[d], g[d]]);
    const [x, y] = [Math.min(...xs) - 4, Math.min(...ys) - 4];
    return { box: [x, y, Math.max(...xs) + 4 - x, Math.max(...ys) + 4 - y], art };
  };
  let rose = '';
  const round = R * 1.12;
  const lines = line(`${ring(0, 0, R * 0.78)}${ring(0, 0, R * 0.84)}`, '#ffe7b0', Math.max(1.2, M * 0.003), 0.6); // prettier-ignore
  rose += part('portbound-joined', [-round, -round, round * 2, round * 2], oval(0, 0, round, 'url(#portbound-warm)', round, 0.5) + lines, { '--t': '1.5s' }); // prettier-ignore
  // (the short ones lie under the long ones)
  [4, 5, 6, 7, 0, 1, 2, 3].forEach((i) => {
    const { box: where, art } = point(COMPASS_STARS[i]);
    rose += part('portbound-joined', where, art, { '--t': `${(i < 4 ? 1 : 1.25) + (i % 4) * 0.125}s` });
  });
  // the stars, from all over the sky
  for (const [i, tip] of COMPASS_STARS.entries()) {
    const [x, sy] = at(tip);
    const big = q * tip[2];
    const [fromX, fromY] = [between(r, -0.52, 0.52) * W - x, between(r, -1, 0.35) * high - sy];
    rose += el('portbound-star', {
      left: `${fx(x - big)}px`, top: `${fx(sy - big)}px`, width: `${fx(big * 2)}px`, height: `${fx(big * 2)}px`,
      '--x': `${fx(fromX)}px`, '--y': `${fx(fromY)}px`, '--t': `${fx(0.125 + (i % 6) * 0.06)}s`,
    }); // prettier-ignore
  }
  return rose;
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
 * A <div> of a scene, as HTML (portbound.css places it absolutely). `cls`: its classes;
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
const screen = (inner, cls = 'portbound-full') =>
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
    (_, tag, cls) => `<${tag} class="${cls ? `${cls} ` : ''}portbound-stays"`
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
const painted = (w, h, inside, cls) => box(w, h, duskPaint() + inside, cls);
/** A picture that fills its place. */
const whole = (view, drawing) => `<svg class="portbound-fills" viewBox="${view}">${drawing}</svg>`;
/** The compass of stars in the middle of a box `size` px across: whole, or with its stars on their way (`now`). */
const roseOf = (size, now) =>
  `<div class="portbound-rose portbound-${now ? 'coming' : 'come'}" style="left:50%;top:50%">${starRose(seeded(3), size * 0.43, { W: size, high: size / 2, M: size, q: size * 0.055 })}</div>`;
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
  own(`<div class="portbound ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#4d3b69, #2f2347)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'wheel', name: { en: "Ship's wheel", es: 'Timón' }, draw: (s) => wheel(s), win: spin },
  { id: 'port-light', name: { en: 'Port light', es: 'Luz de babor' }, draw: (s) => shipsLight(s) },
  {
    id: 'town',
    name: { en: 'Harbor town', es: 'Pueblo del puerto' },
    fills: true,
    wide: true,
    draw: (w, h) => harborTown(w, h),
  },
  {
    id: 'compass',
    name: { en: 'Compass of stars', es: 'Brújula de estrellas' },
    draw: (s) => starCompass(s),
    win: gather,
  },
  {
    id: 'starboard-light',
    name: { en: 'Starboard light', es: 'Luz de estribor' },
    draw: (s) => shipsLight(s, 'starboard'),
  },
  {
    id: 'sail',
    name: { en: 'Furled sail', es: 'Vela recogida' },
    fills: true,
    wide: true,
    draw: (w, h) => furledSail(w, h),
  },
  { id: 'lighthouse', name: { en: 'Lighthouse', es: 'Faro' }, fills: true, draw: (w, h) => lighthouse(w, h) },
  {
    id: 'deck',
    name: { en: 'Deck at dusk', es: 'Cubierta al anochecer' },
    fills: true,
    draw: (w, h) => duskDeck(w, h),
  },
];
