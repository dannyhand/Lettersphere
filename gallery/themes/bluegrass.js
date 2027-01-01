/*! Bluegrass, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A country evening: an opossum, a raccoon, a skunk and an armadillo play
// bluegrass round one microphone, on an open-air stage of worn planks behind a
// restaurant, with the Blue Ridge behind them. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and bluegrass.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="bluegrass.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, musician } from './bluegrass.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = musician(260, 'raccoon'); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, musician, wholeBand, breakDown, rolledUp,
// instrument, oneMic, restaurant, lightsUp, hay, cartWheel, sunflowers, hat,
// bunting, tableFor, stageFloor, blueRidge.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(101), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="bluegrass bluegrass-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Bluegrass: an open-air stage of planks behind a country restaurant, at dusk, the Blue Ridge behind it. Four of the
 * neighbours play round one microphone. On a tall screen they stand between the crossword and the wheel; on a wide
 * one two are at each side.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const far = H * (wide ? 0.6 : 0.5); // (where the hills begin)
  const back = H * (wide ? 0.76 : 0.6); // the stage: its far edge...
  const front = H * (wide ? 0.955 : 0.935); // ...and its near one
  const k = M / 412;
  let h =
    defs(PAINT(k)) +
    el('bluegrass-glow', {
      background: `linear-gradient(#0c2a3c, #17505e ${fx((far / H) * 34)}%, #3f8584 ${fx((far / H) * 66)}%, #a9b985 ${fx((far / H) * 88)}%, #f6c873 ${fx((far / H) * 104)}%)`,
    });

  // the sky's first stars, the sun gone down behind the ridge, the hills and the wood
  let scene = '';
  let stars = '';
  for (let i = 0; i < 34; i++) stars += ring(r() * W, far * 0.5 * r() ** 1.3, between(r, 0.5, 1.3));
  scene += `<path d="${stars}" ${ink('#fff3dc', 0.75)}/>`;
  const [sx, sy] = [W * (wide ? 0.55 : 0.6), far * 0.97];
  scene += `<path d="${oval(sx, sy, M * 0.75, M * 0.36)}" style="fill:url(#bluegrass-sun)"/>`;
  scene += hills(r, W, H, far * 1.0, H * 0.13, wide ? 4 : 2, 'far') + hills(r, W, H, far * 1.04, H * 0.1, wide ? 5 : 3, 'mid') + hills(r, W, H, far * 1.09, H * 0.085, wide ? 4 : 2, 'near') + hills(r, W, H, far * 1.15, H * 0.06, wide ? 6 : 3, 'hill'); // prettier-ignore
  const tall = H * (wide ? 0.3 : 0.17);
  scene += wood(r, -tall * 0.2, W * (wide ? 0.17 : 0.2), back, tall, '#12393d') + wood(r, W * (wide ? 0.83 : 0.8), W + tall * 0.3, back, tall, '#12393d') + wood(r, -10, W + 10, back + 2, H * 0.055, '#0f3236'); // prettier-ignore

  // the restaurant, with its light on the grass before it
  // (on a tall screen it's up on a knoll, to be seen over their hats)
  const big = wide ? Math.min(H * 0.00152, W * 0.00098) : Math.min(M * 0.00158, H * 0.00074); // (px to a unit of the drawings)
  const post = M * (wide ? 0.034 : 0.03); // (the posts at the stage's sides)
  const [s, feet] = places(W, H, M, wide, post, (v) => back + (front - back) * v);
  const [kx, ky, ks] = wide
    ? [Math.max(W * 0.385, feet.raccoon[0] + 76 * s + H * 0.168), back - H * 0.035, H * 0.0021]
    : [
        W * 0.245,
        Math.min(back - H * 0.088, feet.raccoon[1] - 320 * s + 94 * big), // (its sign is above his hat)
        big * 0.9,
      ];
  if (!wide) scene += `<path d="${oval(kx, ky + H * 0.06, W * 0.36, H * 0.066)}" ${ink('#1d5257')}/>`;
  scene += `<path d="${oval(kx, ky, 190 * ks, 60 * ks)}" style="fill:url(#bluegrass-warm)"/>${put(kitchen(), kx, ky, ks)}`;
  scene += wood(r, -10, W + 10, back + 4, H * 0.03, '#0d2c30');

  // the stage, and the rail behind the band
  const pw = M * (wide ? 0.075 : 0.105); // (how wide a plank is, at the near edge)
  const marks = seeded(17); // (for what's worn: the same marks each time)
  scene += planks(r, marks, W, back, front, pw, wide ? -4.5 : 1.5);
  scene += railing(W, back, H * (wide ? 0.1 : 0.062), M * 0.02, wide ? 7 : 4);

  // what's on the stage behind the band
  const q = big * (wide ? 0.82 : 1.2);
  /** Something on the stage, its foot at (u of the width, v of the way to its near edge), with a shadow. */
  const stand = (inner, u, v, size, wd) => {
    const [x, y] = [W * u, back + (front - back) * v];
    return `<path d="${oval(x, y, wd * size, wd * size * 0.13)}" ${ink('#2c160c', 0.4)}/>${put(inner, x, y, size)}`;
  };
  scene += wide
    ? stand(bale(r), 0.35, 0.2, q * 1.35, 66) + stand(put(bale(r), 0, -60, 0.96), 0.333, 0.2, q * 1.35, 0) + put(wagonWheel(), W * 0.438, back - q * 34, q * 1.35) + stand(milkCan(), 0.5, 0.2, q * 1.15, 32) + stand(bale(r), 0.635, 0.2, q * 1.35, 66) + put(lantern(), W * 0.63, back + (front - back) * 0.2 - q * 70, q * 1.3)
    : put(wagonWheel(), W * 0.035, back - q * 30, q * 1.25) + stand(bale(r), 0.5, 0.08, q * 1.05, 66) + put(lantern(), W * 0.44, back + (front - back) * 0.08 - q * 54, q * 1.1) + stand(milkCan(), 0.93, 0.05, q * 0.95, 32); // prettier-ignore

  // the front of the stage
  const many = Math.max(1, W / M); // (a wider window has more marks)
  const skirt = H - front;
  scene += `<path d="M0 ${fx(front)}H${fx(W)}V${fx(H + 4)}H0Z" ${ink('#4a2918')}/>`;
  let boards = '';
  for (let x = pw / 2; x < W; x += pw * 0.8) boards += `M${fx(x)} ${fx(front)}V${fx(H + 4)}`;
  scene += `<path d="${boards}" ${pen('#2e170d', Math.max(1, M * 0.003))}/><path d="M0 ${fx(front - M * 0.004)}H${fx(W)}v${fx(M * 0.02)}H0Z" ${ink(WOOD_LIGHT)}/><path d="M0 ${fx(front + M * 0.016)}H${fx(W)}v${fx(M * 0.008)}H0Z" ${ink('#1c0d07', 0.5)}/>`;
  scene += wear(marks, (a, b) => [b, front + M * 0.03 + a], () => [marks() * skirt * 0.6, pw * (Math.floor((marks() * W) / (pw * 0.8)) * 0.8 + 0.9)], pw * 0.8, { knots: 2 * many, cracks: 4 * many, nicks: 6 * many, scuffs: 2 * many }, { ...WORN, worn: '#a5704a', seam: '#1c0d07' }); // prettier-ignore
  scene += chips(marks, 0, W, front - M * 0.004, M * 0.011, 5 * many, { ...WORN, railDark: '#7d4a29' });
  h += screen(scene);

  // the band, and the microphone
  let shadows = '';
  for (const [n, [x, y]] of Object.entries(feet))
    if (n !== 'possum')
      shadows += oval(
        x + (n === 'armadillo' ? 10 * s : 0),
        y,
        (n === 'mic' ? 34 : 84) * s,
        (n === 'mic' ? 5 : 11) * s
      );
  h += strip(W, H, `<path d="${shadows}" ${ink('#2c160c', 0.42)}/>`, back - 20 * s, front);
  h += el('bluegrass-show', {}); // (the win's lights go here, behind them all)
  h += shade('bluegrass-shade', ...feet.possum, s);
  const ms = s * 1.02;
  h += sprite('bluegrass-stays', feet.mic[0] - 30 * ms, feet.mic[1] - 244 * ms, 60 * ms, 248 * ms, '-30 -244 60 248', microphone()); // prettier-ignore
  const top = H * (wide ? 0.035 : 0.022); // (the beam's foot)
  const up = [W * (wide ? 0.455 : 0.34), top + HANG * s]; // (where the possum hangs in the win)
  h += theBand(feet, s, wide ? 1 : 0.95, up, feet.armadillo[0] - W * 0.13, H * 0.09);
  layout.bluegrass = { s, feet, up, top, M, wide };

  // the frame of the stage: its posts, its roof's edge, and the lights
  const brace = M * 0.13;
  let frame = `<path d="M0 0H${fx(W)}V${fx(top)}H0Z" style="fill:url(#bluegrass-beam)"/><path d="M0 ${fx(top)}H${fx(W)}v${fx(M * 0.005)}H0Z" ${ink('#1c0d07', 0.55)}/>`;
  frame += `<path d="M${fx(post)} ${fx(top)}V${fx(top + brace)}L${fx(post + brace)} ${fx(top)}ZM${fx(W - post)} ${fx(top)}V${fx(top + brace)}L${fx(W - post - brace)} ${fx(top)}Z" ${ink(WOOD_DARK)}/>`;
  for (const x of [0, W - post]) {
    const used = wear(marks, (a, b) => [b, a], () => [between(marks, top * 2, H), post * 0.5], post, { knots: 3, cracks: 6, nicks: 9, scuffs: 2 }, { ...WORN, worn: '#d99a63', seam: '#2e170d' }); // prettier-ignore
    h += sprite('bluegrass-stays', x, 0, post + 0.5, H + 4, `0 0 ${fx(post + 0.5)} ${fx(H + 4)}`, `<path d="M0 0H${fx(post + 0.5)}V${fx(H + 4)}H0Z" style="fill:url(#bluegrass-post)"/>${used}`); // prettier-ignore
  }
  // (worn a little too)
  const old = { ...WORN, worn: '#d99a63', seam: '#2e170d' };
  frame += wear(marks, (a, b) => [a, b], () => [marks() * W, top * 0.5], top, { cracks: 5 * many, nicks: 7 * many, knots: 2 * many }, old); // prettier-ignore
  h += stays(strip(W, H, frame, 0, top + brace + 2));
  // (the end of the possum's tail, which he winds round the beam in the win)
  const [gx, gq] = [up[0], top / 30];
  const wound = 'M1 33Q-1 14-9-6M16 33Q14 14 6-6M16 33Q18 50 31 49Q43 45 36 35';
  h += sprite('bluegrass-grip bluegrass-wound', gx - 30 * gq, -6 * gq, 90 * gq, 66 * gq, '-30 -6 90 66', `<path d="${wound}" ${pen('#d98a92', (12 * s) / gq)}/><path d="${wound}" ${pen('#f4b4b6', (7 * s) / gq)}/>`); // prettier-ignore
  const spans = wide ? 4 : 2;
  const strings = [];
  for (let i = 0; i < spans; i++)
    strings.push([
      post + ((W - post * 2) * i) / spans,
      top,
      post + ((W - post * 2) * (i + 1)) / spans,
      top,
      M * (wide ? 0.075 : 0.085),
    ]);
  const [wire, one, two] = bulbs(strings, M * (wide ? 0.0075 : 0.0105), M * (wide ? 0.062 : 0.085));
  const low = top + M * 0.16;
  h +=
    stays(strip(W, H, wire, 0, low)) +
    band(W, H, 'bluegrass-bulbs', { '--at': 0 }, one, 0, low) +
    band(W, H, 'bluegrass-bulbs', { '--at': 1 }, two, 0, low);

  // fireflies over the grass, and the tables in front of us
  for (let i = 0; i < (wide ? 12 : 8); i++) {
    const x = W * (i % 2 ? between(r, 0.74, 0.98) : between(r, 0.02, 0.3));
    h += el('bluegrass-fly', { left: `${fx(x)}px`, top: `${fx(between(r, far * 0.92, back - M * 0.02))}px`, '--q': `${fx(M * 0.009)}px`, '--dx': `${fx(between(r, -1, 1) * M * 0.05)}px`, '--dy': `${fx(between(r, -1, 0) * M * 0.05)}px`, '--d': `${fx(between(r, 4, 8))}s`, '--delay': `${fx(-r() * 8)}s` }); // prettier-ignore
  }
  const tw = wide ? H * 0.34 : M * 0.36;
  const ty = H - tw * (wide ? 0.26 : 0.2);
  h += el('bluegrass-front', {}); // (and the win's notes and flowers here)
  h += stays(
    strip(
      W,
      H,
      table(wide ? W * 0.045 : W * 0.06, ty, tw, DAISIES) +
        table(wide ? W * 0.965 : W * 0.95, ty, tw, CORNBREAD),
      ty - tw * 0.62
    )
  );
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The breakdown: the
 * band plays twice as fast. The opossum picks his banjo hanging from the beam
 * by his tail, the raccoon's bow smokes, the skunk flicks daisies out of her
 * tail, and the armadillo rolls across the stage while his bass spins.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.bluegrass-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 2);
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
  // The win's pieces come in lots, as some go behind things in the scene. These
  // are the places of the first ones; what's left goes on top of it all.
  const places = ['.bluegrass-show', '.bluegrass-front'];
  const layers = drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight).map((lot, i) => {
    // (one lot, in a layer of its own at its place)
    const layer = document.createElement('div');
    layer.className = 'bluegrass-win';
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
 * Bluegrass's win: the breakdown. All four play twice as fast, and each has a turn. The possum swings up to the beam
 * and picks on, hanging from his tail. The raccoon twirls and fiddles until his bow smokes. The skunk flicks daisies out
 * of her tail. And the armadillo tosses his hat, rolls across the stage and back as a ball, and is on his crate
 * again in time for his bass, which was spinning all the while. (What the scene's own pieces do is in
 * bluegrass.css, from .bluegrass-show:not(:empty) on.)
 */
function drawWin(r, W, H) {
  const { s, feet, up, top, M, wide } = layout.bluegrass;
  // the bulbs flash on the beat
  let lights = '';
  const low = top + M * 0.3;
  for (const k of [0, 1]) {
    let halos = '';
    const n = wide ? 9 : 5;
    for (let i = k; i < n; i += 2)
      halos += `<circle cx="${fx((W * (i + 0.5)) / n)}" cy="${fx(top + M * 0.05)}" r="${fx(M * 0.2)}" style="fill:url(#bluegrass-halo)"/>`;
    lights += band(W, H, 'bluegrass-flash', { '--delay': `${k * 0.25}s` }, halos, 0, low);
  }
  /** Where a place in one of their drawings is. */
  const from = (n, u, v) => [feet[n][0] + u * s, feet[n][1] + v * s];
  let front = '';
  // notes, from all four in turn
  const mouths = [
    [up[0] + 44 * s, up[1] + 20 * s],
    from('raccoon', 70, -180),
    from('skunk', 0, -120),
    from('armadillo', 20, -230),
  ];
  for (let i = 0; i < 16; i++) {
    const [x, y] = mouths[i % 4];
    const t = 0.5 + (i >> 2) * 0.625 + (i % 4) * 0.125;
    front += note(r, x, y, s, i, t, i % 4 ? [-70, 70] : [50, 130], i % 4 ? -1 : 0.6);
  }
  // smoke from the raccoon's bow
  front += smoke(r, ...feet.raccoon, s);
  // and daisies out of the skunk's tail
  front += flicked(r, ...feet.skunk, s, W, H);
  return [lights, front];
}

// ---------------- one thing at a time ----------------

/** One of the band, `size` px tall, playing: 'possum', 'raccoon', 'skunk' or 'armadillo'. (`breakDown` gives them their turn.) */
export function musician(size, who = 'raccoon') {
  const s = size / (who === 'armadillo' ? 440 : 410);
  // (where the feet are: each is in the middle, whatever they hold)
  const x = size / 2 + { possum: -14, raccoon: -8, skunk: -14, armadillo: -8 }[who] * s;
  const y = size - 14 * s;
  // (the opossum has a beam to hang from)
  const beam =
    who === 'possum' ? `<path d="M0 0H${fx(size)}V${fx(13 * s)}H0Z" style="fill:url(#bluegrass-beam)"/>` : '';
  const up = [size / 2 - 6 * s, (13 + HANG) * s];
  const ground = screen(
    `<path d="${oval(x + (who === 'armadillo' ? 10 * s : 0), y, 84 * s, 11 * s)}" ${ink('#2c160c', 0.42)}/>`
  );
  return lit(
    size,
    size,
    playing(
      { [who]: [x, y] },
      s,
      1,
      up,
      96 * s,
      40 * s,
      who === 'possum'
        ? screen(beam) + `<div class="bluegrass-front"></div>`
        : '<div class="bluegrass-front"></div>',
      ground
    ),
    '',
    { '--who': who, '--s': `${fx(s)}px` }
  );
}
/** The whole band on its stage, over a box of `w` x `h` px. (`breakDown` gives them their turns.) */
export function wholeBand(w, h) {
  const s = Math.min(h / 470, w / 640);
  const [back, front] = [h * 0.7, h * 1.02];
  const y = h * 0.93;
  // (further apart where there's room)
  const apart = Math.min(1.5, Math.max(1, w / s / 660));
  /** The place u units to the right of the middle. */
  const at = (u) => w / 2 + u * apart * s;
  const feet = {
    possum: [at(-232), y],
    raccoon: [at(-98), y - 26 * s],
    skunk: [at(116), y - 26 * s],
    armadillo: [at(226), y],
  };
  const mic = [at(6), y - 14 * s];
  let shadows = '';
  for (const [x, foot] of Object.values(feet)) shadows += oval(x, foot, 84 * s, 11 * s);
  const ground = screen(
    dusk(w, h, back) +
      planks(seeded(5), seeded(17), w, back, front, 42 * s, 1.5) +
      railing(w, back, 54 * s, 9 * s, Math.max(2, Math.round(w / (170 * s)))) +
      `<path d="${shadows}" ${ink('#2c160c', 0.42)}/>` +
      put(microphone(), ...mic, s)
  );
  const beam = `<path d="M0 0H${fx(w)}V${fx(13 * s)}H0Z" style="fill:url(#bluegrass-beam)"/>`;
  return lit(
    w,
    h,
    playing(
      feet,
      s,
      0.95,
      [at(18), (13 + HANG) * s],
      400 * apart * s,
      30 * s,
      screen(beam) + '<div class="bluegrass-front"></div>',
      ground
    ),
    'bluegrass-cut',
    { '--who': 'all', '--s': `${fx(s)}px` }
  );
}
/** Their turn in the win, for four seconds: place is the element that a musician, or the band, was put in. */
export function breakDown(place) {
  const [show, front] = ['.bluegrass-show', '.bluegrass-front'].map((name) => place.querySelector(name));
  if (!show || show.firstChild || still()) return;
  const all = show.parentElement;
  const [who, s] = [all.style.getPropertyValue('--who'), parseFloat(all.style.getPropertyValue('--s'))];
  const [W, H] = [all.clientWidth, all.clientHeight];
  const r = seeded(Math.random() * 1e9);
  /** Is this one here, and where are the feet? */
  const feet = (n) => {
    const them = place.querySelector(`.${WHO[n]} > .bluegrass-in`);
    return them && them.style.transformOrigin.split(' ').map(parseFloat);
  };
  let h = '';
  for (const [i, n] of ['possum', 'raccoon', 'skunk', 'armadillo'].entries()) {
    const at = feet(n);
    if (!at) continue;
    for (let k = 0; k < 4; k++)
      h += note(
        r,
        at[0] + 50 * s,
        at[1] - (n === 'possum' ? 300 : 190) * s,
        s,
        i + k,
        0.5 + k * 0.625 + i * 0.125,
        [-60, 80]
      );
    if (n === 'raccoon') h += smoke(r, ...at, s);
    if (n === 'skunk') h += flicked(r, ...at, s, W, H);
  }
  front.innerHTML = `<div class="bluegrass-win">${h}</div>`;
  show.innerHTML = '<i></i>'; // (they're at it while there's anything in it)
  setTimeout(() => {
    // (over: they play on as before)
    show.innerHTML = '';
    front.innerHTML = '';
  }, WIN_MS + 100);
}

/** The armadillo as a ball, `size` px across, rolling to and fro. */
export const rolledUp = (size) =>
  box(
    size,
    size,
    `<div class="bluegrass-rolls">${sprite('bluegrass-turns', size * 0.2, size * 0.2, size * 0.6, size * 0.6, '-72 -72 144 144', BALL)}</div>`
  );

/** What they play, `size` px across: 'banjo', 'fiddle', 'guitar' or 'bass'. */
export function instrument(size, which = 'banjo') {
  // (each as it lies in its player's hands: where its middle is there, how big it is and how it's turned)
  const [drawing, [x, y], high, turn] = {
    banjo: [possum.banjo, [36, -155], 250, -20],
    fiddle: [raccoon.fiddle + raccoon.bow, [44, -174], 200, 0],
    guitar: [skunk.guitar, [27, -153], 262, 0],
    bass: [armadillo.bass, [44, -222], 372, 0],
  }[which];
  const q = (size * 0.96) / high;
  return lit(
    size,
    size,
    screen(
      `<g transform="translate(${fx(size / 2)} ${fx(size / 2)}) rotate(${turn}) scale(${fx(q)}) translate(${-x} ${-y})">${drawing}</g>`
    )
  );
}

/** The microphone that they all play into, `size` px tall. */
export const oneMic = (size) => box(size, size, screen(put(microphone(), size / 2, size * 0.98, size / 248)));

/** The restaurant behind the stage, over a box of `w` x `h` px, its lamps lit. */
export function restaurant(w, h) {
  const q = Math.min(w / 300, h / 178);
  const foot = h * 0.9;
  return lit(
    w,
    h,
    screen(
      dusk(w, h, foot) +
        `<path d="M0 ${fx(foot - 3 * q)}H${fx(w)}V${fx(h)}H0Z" ${ink('#12393d')}/><path d="${oval(w / 2, foot, 190 * q, 50 * q)}" style="fill:url(#bluegrass-warm)"/>` +
        put(kitchen(), w / 2, foot, q)
    ) + [1, 2, 3, 4, 5].map((i) => fly(w * ((i * 0.618) % 1), h * (0.62 + 0.06 * i), h * 0.05, i)).join(''),
    'bluegrass-cut'
  );
}

/** Strings of bulbs, across a box of `w` x `h` px: they take turns to be the brighter ones. */
export function lightsUp(w, h) {
  const rows = Math.max(1, Math.round(h / (w * 0.42)));
  const sag = h / rows;
  const strings = [];
  for (let i = 0; i < rows; i++)
    strings.push([
      -w * 0.02,
      sag * i + sag * 0.12,
      w * 1.02,
      sag * i + sag * (i % 2 ? 0.3 : 0.12),
      sag * 0.42,
    ]);
  const [wire, one, two] = bulbs(strings, Math.min(w, h) * 0.034, w / 9);
  /** One half of the bulbs, that glow together. */
  const lot = (inner, i) =>
    sprite('bluegrass-bulbs', 0, 0, w, h, `0 0 ${fx(w)} ${fx(h)}`, inner, { '--at': i });
  return lit(
    w,
    h,
    '<div class="bluegrass-night"></div>' + screen(wire) + lot(one, 0) + lot(two, 1),
    'bluegrass-cut'
  );
}

/** A bale of hay with a lantern on it, `size` px across. */
export const hay = (size) =>
  lit(
    size,
    size,
    screen(
      `<path d="${oval(size / 2, size * 0.9, size * 0.47, size * 0.04)}" ${ink('#2c160c', 0.35)}/>` +
        put(bale(seeded(3)), size * 0.49, size * 0.9, size * 0.0074) +
        put(lantern(), size * 0.46, size * 0.52, size * 0.0084)
    )
  );

/** A wagon wheel, `size` px across. */
export const cartWheel = (size) =>
  box(size, size, screen(put(wagonWheel(), size / 2, size / 2, size * 0.0094)));

/** A milk can full of sunflowers, `size` px tall. */
export const sunflowers = (size) =>
  box(size, size, screen(put(milkCan(), size * 0.48, size * 0.97, size * 0.0054)));

/** One of their hats, `size` px across: 'straw', 'cowboy', 'fedora' or 'derby'. */
export function hat(size, kind = 'straw') {
  const [drawing, [x, y], wide] = {
    straw: [possum.hat, [-2, -306], 160],
    cowboy: [skunk.hat, [0, -304], 178],
    fedora: [raccoon.hat, [2, -308], 138],
    derby: [armadillo.hat, [-2, -293], 104],
  }[kind];
  const q = (size * 0.94) / wide;
  return lit(
    size,
    size,
    screen(
      `<g transform="translate(${fx(size / 2)} ${fx(size / 2)}) scale(${fx(q)}) translate(${-x} ${-y})">${drawing}</g>`
    )
  );
}

/** Little flags of checked cloth on lines across a box of `w` x `h` px. */
export function bunting(w, h) {
  const rows = Math.max(1, Math.round(h / (w * 0.36)));
  const each = h / rows;
  let all = '';
  for (let i = 0; i < rows; i++)
    all += flags(-w * 0.03, w * 1.03, each * (i + 0.12), each * 0.24, each * 0.42);
  return lit(w, h, screen(all), 'bluegrass-cut');
}

/** A table by the stage, under its checked cloth, over a box of `w` x `h` px, with daisies and iced tea on it (or, given 'cornbread', a skillet of that and a lamp). */
export function tableFor(w, h, dish = 'daisies') {
  const wide = Math.min(w * 1.05, h * 1.24);
  return lit(
    w,
    h,
    screen(dusk(w, h, h * 0.8) + table(w / 2, h * 0.52, wide, dish === 'cornbread' ? CORNBREAD : DAISIES)),
    'bluegrass-cut'
  );
}

/** The stage's worn planks, over a box of `w` x `h` px. */
export const stageFloor = (w, h) =>
  lit(w, h, screen(planks(seeded(5), seeded(17), w, 0, h, Math.max(w, h) * 0.13, 1.5)), 'bluegrass-cut');

/** The Blue Ridge as the sun goes down, over a box of `w` x `h` px, with fireflies. */
export const blueRidge = (w, h) =>
  lit(
    w,
    h,
    screen(dusk(w, h, h * 1.02)) +
      [1, 2, 3, 4, 5, 6].map((i) => fly(w * ((i * 0.618) % 1), h * (0.7 + 0.04 * i), h * 0.045, i)).join(''),
    'bluegrass-cut'
  );

// ---------------- how they're drawn ----------------

const DARK = '#241a22';

/** Text for a style: one flat colour (and how solid it is). */
function ink(c, o = 1) {
  return `style="fill:${c}${o < 1 ? `;fill-opacity:${o}` : ''}"`;
}

/** Text for a style: a line of one colour, `w` thick, with round ends. */
function pen(c, w, o = 1) {
  return `style="fill:none;stroke:${c};stroke-width:${w};stroke-linecap:round;stroke-linejoin:round${o < 1 ? `;stroke-opacity:${o}` : ''}"`;
}

/** An eye about (x, y): white, a big pupil that looks to one side (look: -1 left, 1 right), a glint. */
function eye(x, y, q = 1, look = 1, white = true) {
  return `<g transform="translate(${x} ${y}) scale(${q})">${white ? `<ellipse rx="8.4" ry="9.600" ${ink('#fffdf8')}/>` : ''}<ellipse cx="${look * 1.8}" cy=".6" rx="5.600" ry="6.800" ${ink(DARK)}/><circle cx="${look * 1.8 - 1.8}" cy="-2.400" r="2.300" ${ink('#ffffff')}/><circle cx="${look * 1.8 + 2.2}" cy="3.200" r="1.100" ${ink('#ffffff', 0.7)}/></g>`;
}

/** A boot, its ankle at (x, y), its toe to one side. */
function boot(x, y, way, c, sole = '#1f1418') {
  return `<g transform="translate(${x} ${y}) scale(${way} 1)"><path d="M-13-26H13L14-10Q32-9 36 0V3H-14Z" ${ink(c)}/><path d="M-14 0H36V5H22V3H-2V7H-14Z" ${ink(sole)}/><path d="M-13-20H13" ${pen('#ffffff', 1.6, 0.35)}/><path d="M14-10Q26-9 33-3" ${pen('#ffffff', 2, 0.22)}/></g>`;
}

/**
 * The fingers of a hand that holds an instrument's neck: they come round it from below, onto the strings. (The hand
 * itself, and its arm, are behind the neck, in a part of their own.) neck: where the instrument is and how it's turned,
 * as in its drawing; x: how far along the neck they are; low: the neck's lower edge; gap: from one to the next.
 */
function fingers(neck, x, low, gap, w, c, shade) {
  let [d, between_] = ['', ''];
  for (let i = 0; i < 4; i++)
    d += `M${fx(x + i * gap + 1)} ${fx(low + 1.5)}L${fx(x + i * gap - 1)} ${fx(low * -0.42)}`;
  for (let i = 0; i < 3; i++) between_ += `M${fx(x + (i + 0.5) * gap + 0.8)} ${fx(low + 2)}V${fx(low * 0.1)}`;
  return `<g transform="${neck}"><path d="${d}" ${pen(c, w)}/><path d="${between_}" ${pen(shade, 1.3, 0.8)}/></g>`;
}

/** A raccoon with a fiddle, held low as old-time fiddlers do. */
const raccoon = {
  tail: `<path d="M-26-84C-66-66-104-88-100-134C-98-160-90-172-80-184" ${pen('#8b8797', 34)}/><path d="M-26-84C-66-66-104-88-100-134C-98-160-90-172-80-184" style="fill:none;stroke:#322d3d;stroke-width:34.500;stroke-linecap:butt;stroke-dasharray:15 15;stroke-dashoffset:-20"/><path d="M-85-176L-78-188" ${pen('#322d3d', 32)}/><path d="M-26-84C-66-66-104-88-100-134" transform="translate(-7 6)" ${pen('#ffffff', 5, 0.12)}/>`,
  legs: `<path d="M-40-124L-42-18H-9L-2-98L7-18H40L40-124Z" ${ink('#6a4a38')}/><path d="M14-98L7-18H40L40-124H20Z" ${ink('#2a1712', 0.25)}/><path d="M-40-60L-12-58M8-58L40-60" ${pen('#4d3427', 2, 0.6)}/>`,
  boots: [boot(-26, -4, -1, '#4a2c22'), boot(24, -4, 1, '#4a2c22')],
  body: `<path d="M-46-114Q-56-160-42-200Q-20-214 0-214Q22-214 42-200Q56-160 46-114Q0-104-46-114Z" ${ink('#f6ecd8')}/>
    <path d="M-46-114Q-56-160-42-200L-20-210Q-10-164-13-109Q-32-110-46-114Z" ${ink('#2f7350')}/><path d="M46-114Q56-160 42-200L20-210Q10-164 13-109Q32-110 46-114Z" ${ink('#255d41')}/>
    <path d="M-20-210Q-10-164-13-109M20-210Q10-164 13-109" ${pen('#f0c45a', 1.6, 0.7)}/>
    <path d="M0-204Q-16-214-24-204Q-24-192-4-200ZM0-204Q16-214 24-204Q24-192 4-200Z" ${ink('#c8352b')}/><path d="M-3-200L-13-172L-5-176ZM3-200L12-170L4-176Z" ${ink('#a92a23')}/><path d="${ring(0, -202, 5)}" ${ink('#e2574a')}/>`,
  // the fiddle: its chin rest at (4, -186), its scroll down to the right
  fiddle: `<g transform="translate(6 -184) rotate(17)">
    <path d="M0-4Q-4-24 16-25Q30-25 34-16Q41-10 48-15Q56-23 68-20Q82-15 82 0Q82 15 68 20Q56 23 48 15Q41 10 34 16Q30 25 16 25Q-4 24 0 4Z" ${ink('#7a3413')}/><path d="M3-3Q0-21 16-22Q28-22 32-13.500Q41-6 50-12.500Q57-20 67-17Q79-13 79 0Q79 13 67 17Q57 20 50 12.500Q41 6 32 13.500Q28 22 16 22Q0 21 3 3Z" ${ink('#c4622a')}/>
    <path d="M10-16Q18-20 26-16Q18-14 12-6ZM58-14Q68-16 73-8Q64-10 58-7Z" ${ink('#ffd9a0', 0.4)}/>
    <path d="M34-12q5 3 11 1M34 12q5-3 11-1" ${pen('#2c120a', 2.4)}/><path d="${ring(34, -13, 1.8)}${ring(45, -10, 1.8)}${ring(34, 13, 1.8)}${ring(45, 10, 1.8)}" ${ink('#2c120a')}/>
    <path d="M4-3L24-5V5L4 3Z" ${ink('#201216')}/><path d="M37-8V8" ${pen('#f0d9a6', 3)}/><path d="M56-4.500L126-3V3L56 4.500Z" ${ink('#201216')}/><path d="M126-4Q136-8 142-2Q146 5 139 8Q132 9 133 3" ${pen('#7a3413', 6)}/><path d="M128-7v-6M135-8v-6M128 7v5" ${pen('#201216', 3)}/>
    <path d="M22-3H128M22-1H128M22 1H128M22 3H128" ${pen('#fff3d0', 0.8, 0.9)}/></g>`,
  // (the arm that holds its neck: behind it, but for the fingers)
  hold: `<path d="M90-124Q106-124 111-142" ${pen('#e6d8bd', 21)}/><path d="M42-186Q76-166 90-124" ${pen('#efe2c8', 25)}/><path d="M48-176Q72-158 82-128" ${pen('#8a7450', 4, 0.22)}/><path d="M101-139L121-136" ${pen('#c8352b', 5)}/><path d="${ring(112, -146, 10)}" ${ink('#4a4456')}/><path d="M108-150L106-160" ${pen('#4a4456', 6)}/>`,
  fingers: fingers('translate(6 -184) rotate(17)', 102, 5, 6.2, 5.2, '#5d566b', '#373243'),
  // (the bow and the arm with it: they go to and fro along the bow)
  bow: `<path d="M-60-139L104-213" ${pen('#6b3418', 3.4)}/><path d="M-57-134L106-207" ${pen('#fffaf0', 2.4)}/><path d="M-62-140l10 2 4 8-10 4Z" ${ink('#201216')}/><path d="M104-215l5 9" ${pen('#6b3418', 4)}/>`,
  arm: `<path d="M-40-186Q-72-172-80-150" ${pen('#efe2c8', 26)}/><path d="M-80-150Q-74-134-62-134" ${pen('#efe2c8', 21)}/><path d="M-66-142l2 15" ${pen('#c8352b', 5)}/><path d="${ring(-54, -136, 9.5)}" ${ink('#4a4456')}/><path d="M-52-144l8-1M-48-138l8 0M-50-131l7 3" ${pen('#4a4456', 5)}/>`,
  head: `<path d="M-56-268Q-66-300-46-308Q-28-306-24-288ZM54-268Q66-300 46-308Q28-306 24-288Z" ${ink('#6f6a7c')}/><path d="M-50-274Q-56-296-44-300Q-34-298-32-288ZM48-274Q56-296 44-300Q34-298 32-288Z" ${ink('#f1ebe8')}/><path d="M-46-276Q-49-291-42-293Q-37-291-36-285ZM45-276Q49-291 42-293Q37-291 36-285Z" ${ink('#3b3546')}/>
    <path d="M-66-240Q-54-252-53-262Q-46-300 0-300Q46-300 53-262Q54-252 66-240Q56-240 58-232Q48-232 46-224Q28-206 2-206Q-28-206-46-224Q-48-232-58-232Q-56-240-66-240Z" ${ink('#918d9e')}/><path d="M30-294Q50-284 53-262Q54-252 66-240Q56-240 58-232Q48-232 46-224Q28-206 2-206Q44-228 30-294Z" ${ink('#2a2233', 0.16)}/>
    <path d="M-62-241Q-50-240-46-226Q-30-208-8-207Q-22-222-26-232ZM62-241Q50-240 46-226Q32-208 12-207Q28-222 34-232Z" ${ink('#f7f2ee')}/>
    <path d="M-8-252Q-30-272-50-254Q-56-238-42-230Q-20-224-6-240ZM18-252Q38-272 52-254Q58-238 46-230Q26-224 16-240Z" ${ink('#2f2939')}/>
    <path d="M-48-263Q-30-280-8-262M18-262Q36-280 50-263" ${pen('#f7f2ee', 7)}/><path d="M-2-300Q5-274 5-246" ${pen('#4d4759', 10)}/>
    <path d="M-20-228Q-14-246 6-246Q26-246 32-228Q26-209 6-208Q-14-209-20-228Z" ${ink('#fdf9f5')}/><path d="M-3-242Q6-248 15-242Q15-233 6-231Q-3-233-3-242Z" ${ink(DARK)}/><path d="M0-241Q4-244 8-242" ${pen('#ffffff', 2, 0.7)}/>
    <path d="M6-231V-226M-8-227Q-2-218 6-225Q14-218 21-228" ${pen(DARK, 2.6)}/><path d="M0-221Q6-214 13-221Q6-219 0-221Z" ${ink('#d9605c')}/>
    ${eye(-23, -246, 1.02, 1)}${eye(35, -246, 0.96, 1)}`,
  hat: `<g transform="rotate(-5 0 -290)"><path d="M-62-288Q-40-300 0-300Q42-300 62-290Q46-279 0-278Q-44-278-62-288Z" ${ink('#5a3320')}/><path d="M-62-289Q-40-302 0-302Q42-302 62-291Q44-285 0-284Q-44-283-62-289Z" ${ink('#8a5432')}/>
    <path d="M-34-291Q-40-332-20-338Q-8-338 0-330Q10-339 22-337Q40-330 34-291Q0-283-34-291Z" ${ink('#8a5432')}/><path d="M12-335Q18-339 22-337Q40-330 34-291Q22-288 12-287Q22-310 12-335Z" ${ink('#2a1712', 0.24)}/><path d="M-20-336Q-10-318 0-329Q8-318 21-335" ${pen('#5a3320', 3, 0.7)}/>
    <path d="M-35.500-304Q0-295 35.500-304L34-291Q0-283-34-291Z" ${ink('#c8352b')}/><path d="M22-300Q30-334 44-344Q48-322 30-298Z" ${ink('#f0c45a')}/><path d="M26-300Q34-326 43-340" ${pen('#a9771f', 1.6)}/></g>`,
};

/** An opossum with a banjo. */
const possum = {
  tail: `<path d="M-22-96C-58-74-100-84-108-120C-114-152-86-168-70-152C-58-138-72-122-86-130" ${pen('#d98a92', 11)}/><path d="M-22-98C-58-76-98-86-106-121C-111-150-86-165-71-151" ${pen('#f4b4b6', 6)}/>`,
  legs: `<path d="M-40-130L-46-18H-12L-2-94L10-18H44L40-130Z" ${ink('#41608f')}/><path d="M12-94L10-18H44L40-130H20Z" ${ink('#16203c', 0.26)}/><path d="M-46-26H-12L-13-18H-47ZM10-26H44V-18H10Z" ${ink('#7d9bc8')}/><path d="M-34-72h17v17h-17z" ${ink('#cf3b2e')}/><path d="M-34-72h17v17h-17z" style="fill:none;stroke:#fbeee2;stroke-width:1.6;stroke-dasharray:3 2.6"/>`,
  boots: [boot(-29, -4, -1, '#6a4527'), boot(28, -4, 1, '#6a4527')],
  body: `<path d="M-46-118Q-56-162-42-198Q-20-212 0-212Q22-212 42-198Q56-162 46-118Q0-106-46-118Z" style="fill:url(#bluegrass-shirt)"/><path d="M26-206Q38-202 42-198Q56-162 46-118Q36-114 26-113Q38-160 26-206Z" ${ink('#5a1410', 0.2)}/>
    <path d="M-31-166Q0-160 31-166L40-122Q0-108-40-122Z" ${ink('#4a6ea3')}/><path d="M16-163Q24-164 31-166L40-122Q28-117 16-115Z" ${ink('#16203c', 0.2)}/><path d="M-28-162Q0-156 28-162" style="fill:none;stroke:#f0c45a;stroke-width:1.600;stroke-dasharray:3.400 2.800"/>
    <path d="M-27-164L-31-203M27-164L31-203" ${pen('#4a6ea3', 9)}/><path d="${ring(-27, -163, 4.4)}${ring(27, -163, 4.4)}" ${ink('#f0c45a')}/>
    <path d="M-11-150H11V-134Q0-126-11-134Z" ${ink('#3d5d8c')}/><path d="M-11-150H11V-134Q0-126-11-134Z" style="fill:none;stroke:#f0c45a;stroke-width:1.300;stroke-dasharray:3 2.400"/>
    <path d="M-20-207Q0-192 20-207L12-213H-12Z" ${ink('#f7f0ea')}/>`,
  // the banjo: its pot at (-20, -132), its neck up to the right
  banjo: (() => {
    let hooks = '';
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      hooks += `M${fx(Math.cos(a) * 39)} ${fx(Math.sin(a) * 39)}L${fx(Math.cos(a) * 45.5)} ${fx(Math.sin(a) * 45.5)}`;
    }
    return `<g transform="translate(-20 -132) rotate(-22)"><path d="M36-7.500H128V7.500H36Z" ${ink('#3a2018')}/><path d="M36-7.500H128V-4H36Z" ${ink('#6b4030')}/>
      <path d="M52-7V7M64-7V7M76-7V7M88-7V7M100-7V7M112-7V7M124-7V7" ${pen('#e8d9b0', 1.3, 0.85)}/><path d="${ring(70, 0, 2)}${ring(94, 0, 2)}${ring(118, 0, 2)}" ${ink('#fdf3d4')}/>
      <path d="M128-8Q136-15 146-12Q156-15 160-6Q157 0 160 6Q156 15 146 12Q136 15 128 8Z" ${ink('#4b2a1e')}/><path d="M137-16v-5M150-16v-5M137 16v5M150 16v5" ${pen('#f6e6c0', 4)}/><path d="M80 8v6" ${pen('#f6e6c0', 4)}/>
      <circle r="47" ${ink('#8f5a1f')}/><circle r="47" ${pen('#ffdc7a', 2.4)}/><path d="${hooks}" ${pen('#fff0b8', 3)}/><circle r="39.500" ${ink('#c98a2b')}/><circle r="37" ${ink('#fff6e2')}/><path d="M-26-26A37 37 0 0 0-26 26A40 40 0 0 1-26-26Z" ${ink('#c9a87a', 0.35)}/>
      <path d="M-14-9V9" ${pen('#7a4a26', 4)}/><path d="M-37 0L-29-7V7Z" ${ink('#d99b34')}/><path d="M-30-5L136-4.500M-30-2.500H136M-30 0H136M-30 2.500H136M-30 5L82 5.500" ${pen('#b98f4a', 1, 0.9)}/></g>`;
  })(),
  // (the arm that picks: from the shoulder to the elbow it's behind the banjo...)
  upper: `<path d="M-40-188Q-74-178-78-150" ${pen('#f4c9c2', 25)}/><path d="M-40-188Q-74-178-78-150" style="fill:none;stroke:url(#bluegrass-shirt);stroke-width:25;stroke-linecap:round"/>`,
  // (...and from there on it goes over its rim, and moves)
  pick: `<path d="M-78-150Q-62-134-40-132" ${pen('#f4c9c2', 21)}/><path d="M-78-150Q-62-134-40-132" style="fill:none;stroke:url(#bluegrass-shirt);stroke-width:21;stroke-linecap:round"/><path d="M-46-138l3 14" ${pen('#4a6ea3', 5)}/><path d="${ring(-31, -131, 10.5)}" ${ink('#f3a9a6')}/><path d="M-26-135l12 3M-25-129l12 4M-28-123l9 7" ${pen('#f3a9a6', 5.4)}/>`,
  // (the arm that holds its neck: behind it, but for the fingers)
  hold: `<path d="M42-188Q82-172 92-134" ${pen('#f4c9c2', 25)}/><path d="M42-188Q82-172 92-134" style="fill:none;stroke:url(#bluegrass-shirt);stroke-width:25;stroke-linecap:round"/><path d="M92-134Q90-148 82-155" ${pen('#f4c9c2', 21)}/><path d="M92-134Q90-148 82-155" style="fill:none;stroke:url(#bluegrass-shirt);stroke-width:21;stroke-linecap:round"/><path d="M71-151L90-161" ${pen('#4a6ea3', 5)}/><path d="${ring(77, -165, 10.5)}" ${ink('#f3a9a6')}/><path d="M72-168L64-179" ${pen('#f3a9a6', 6.4)}/>`,
  fingers: fingers('translate(-20 -132) rotate(-22)', 91, 8.5, 6.8, 5.8, '#f3a9a6', '#cf7f86'),
  head: `<path d="M-30-282Q-66-292-60-322Q-48-344-26-330Q-12-316-14-292Z" ${ink('#2f2933')}/><path d="M-58-316Q-52-342-30-333Q-46-332-50-312Z" ${ink('#f3a9a6')}/><path d="M22-286Q22-326 44-330Q64-324 58-300Q50-284 38-278Z" ${ink('#2f2933')}/><path d="M44-330Q64-324 58-300Q54-316 40-328Z" ${ink('#f3a9a6')}/>
    <path d="M-50-252Q-54-298-4-300Q38-300 50-266Q62-250 82-232Q90-222 80-216Q52-206 24-207Q-40-206-50-252Z" ${ink('#fdf8f3')}/>
    <path d="M-50-252Q-54-298-4-300Q38-300 50-266Q38-270 30-280Q20-290 12-276Q8-262 14-250Q0-262-14-272Q-30-268-36-244Q-38-222-22-211Q-46-222-50-252Z" ${ink('#a49dab')}/>
    <path d="M-22-211Q0-206 24-207Q52-206 80-216Q50-216 30-218Q2-218-22-211Z" ${ink('#d8c9cc')}/>
    <path d="M-8-250Q2-268 22-258Q28-244 18-236Q0-232-8-250ZM36-262Q50-268 56-254Q54-242 46-242Q36-248 36-262Z" ${ink('#8d8594', 0.75)}/>
    ${eye(9, -248, 1.06, 1, false)}${eye(46, -253, 0.86, 1, false)}
    <ellipse cx="82" cy="-226" rx="9.500" ry="8" transform="rotate(24 82 -226)" ${ink('#ee7f8c')}/><path d="M79-231q4-2 7 1" ${pen('#ffffff', 2.4, 0.8)}/>
    <path d="M78-216Q56-206 32-211Q22-214 16-222" ${pen(DARK, 2.8)}/><path d="M66-212l-2.500 6-3.500-4.800ZM54-209l-3 5.800-3-5.600ZM41-209.500l-3 5-2.500-6Z" ${ink('#ffffff')}/><path d="M66-212l-2.500 6-3.500-4.800M54-209l-3 5.800-3-5.600" ${pen(DARK, 0.9, 0.5)}/>
    <ellipse cx="2" cy="-224" rx="9" ry="6" ${ink('#f3a9a6', 0.7)}/><path d="M62-222l16 13M60-219l10 17M64-226l22 3" ${pen('#8d8594', 1.2, 0.8)}/>`,
  hat: `<g transform="rotate(-7 -4 -290)"><path d="M-72-282Q-50-300-4-301Q46-301 68-284Q48-268-2-268Q-54-267-72-282Z" ${ink('#b9832f')}/><path d="M-72-284Q-50-303-4-304Q46-304 68-286Q46-277-2-276Q-52-275-72-284Z" ${ink('#eac468')}/><path d="M-72-283l-7 3M-66-279l-6 5M-56-276l-4 6M68-285l7 2M62-281l6 5M52-277l4 6" ${pen('#eac468', 2.6)}/>
    <path d="M-38-290Q-44-334-16-340Q-2-344 14-340Q40-332 33-290Q-2-280-38-290Z" ${ink('#eac468')}/><path d="M12-340.500Q40-332 33-290Q22-287 12-286Q24-316 12-340.500Z" ${ink('#7a4c10', 0.28)}/>
    <path d="M-34-326Q-2-318 32-326M-38-314Q-2-305 35-314M-22-338Q-26-314-22-286M-4-342Q-6-314-4-284M14-340Q18-314 16-286" ${pen('#c2923c', 1.5, 0.75)}/><path d="M-40-303Q-2-293 35-303L33-290Q-2-280-38-290Z" style="fill:url(#bluegrass-shirt)"/><path d="M-40-303Q-2-293 35-303L33-290Q-2-280-38-290Z" ${ink('#cf3b2e', 0.35)}/>
    <path d="M-60-287Q-30-298-2-298M10-298Q38-297 56-288" ${pen('#c2923c', 1.4, 0.7)}/></g>`,
};

/** A skunk with a guitar. She sings. */
const skunk = {
  tail: `<path d="M20-92C64-70 118-92 118-168C118-214 96-232 98-272C100-312 132-332 118-360C98-388 44-372 38-322C32-276 62-250 58-204C54-164 36-150 14-140Z" ${ink('#2a2531')}/><path d="M34-104C74-92 98-116 97-166C96-214 72-236 74-280C76-318 104-334 98-354C76-362 58-344 58-314C58-272 82-250 78-204C74-160 50-138 26-126Z" ${ink('#fdf8f1')}/>
    <path d="M88-200C80-240 74-250 74-282C76-318 104-334 98-354Q82-340 78-318C70-280 92-240 96-200C100-150 80-104 34-104C70-100 92-140 88-200Z" ${ink('#cfc4c9', 0.65)}/><path d="M118-190Q128-176 122-160Q132-150 121-138Q126-124 112-116Q112-100 96-98L100-150ZM99-262Q88-268 88-282Q80-292 88-304Q82-318 94-326L104-290ZM40-330Q30-322 34-308Q26-296 36-286L46-306Z" ${ink('#2a2531')}/>`,
  legs: `<path d="M-32-70L-34-26H-10L-6-70ZM6-70L10-26H34L32-70Z" ${ink('#2a2531')}/>`,
  boots: [
    `<g transform="translate(-22 -4)"><path d="M-14-46Q-6-40 0-46Q7-40 13-46L12-12Q26-10 30 0V3H-13Z" transform="scale(-1 1)" ${ink('#c8352b')}/><path d="M13-24Q0-18-12-24M8-38l-7 8-7-8" ${pen('#ffe9c9', 2)}/><path d="M13 0H-30V5H-16V3H2V7H13Z" ${ink('#4a1410')}/></g>`,
    `<g transform="translate(22 -4)"><path d="M-14-46Q-6-40 0-46Q7-40 13-46L12-12Q26-10 30 0V3H-13Z" ${ink('#c8352b')}/><path d="M-13-24Q0-18 12-24M-8-38l7 8 7-8" ${pen('#ffe9c9', 2)}/><path d="M-13 0H30V5H16V3H-2V7H-13Z" ${ink('#4a1410')}/></g>`,
  ],
  body: `<path d="M-36-126L-54-68Q-26-58 0-58Q28-58 54-68L36-126Z" ${ink('#41608f')}/><path d="M18-126L36-126L54-68Q42-63 28-60.500Z" ${ink('#16203c', 0.28)}/><path d="M-52-75Q-26-65 0-65Q28-65 52-75" style="fill:none;stroke:#f0c45a;stroke-width:1.600;stroke-dasharray:3.400 2.800"/>
    <path d="M-36-198Q-46-160-37-124Q0-114 37-124Q46-160 36-198Q18-210 0-210Q-18-210-36-198Z" ${ink('#eeb03c')}/><path d="M24-206Q32-202 36-198Q46-160 37-124Q28-121 20-120Q36-160 24-206Z" ${ink('#8a4a10', 0.24)}/>
    <path d="M-36-198Q-40-184-41-172Q-22-172-10-184Q0-172 0-172Q0-172 10-184Q22-172 41-172Q40-184 36-198Q18-210 0-210Q-18-210-36-198Z" ${ink('#c8352b')}/><path d="M-41-172Q-22-172-10-184L0-172L10-184Q22-172 41-172" ${pen('#fff3e0', 2.2)}/>
    <path d="M-40-170v9M-34-170v11M-28-171v11M-22-173v11M-16-177v11M40-170v9M34-170v11M28-171v11M22-173v11M16-177v11" ${pen('#c8352b', 2.4)}/><path d="M0-168V-120" ${pen('#c98a26', 1.6)}/><path d="${ring(0, -160, 2.6)}${ring(0, -146, 2.6)}${ring(0, -132, 2.6)}" ${ink('#fffaf0')}/>
    <path d="M-20-206Q0-190 20-206L12-213H-12Z" ${ink('#fdf8f1')}/>`,
  // the guitar: its body at (-14, -126), its neck up to the right
  guitar: `<g transform="translate(-16 -124) rotate(-34)"><path d="M46-8H128V8H46Z" ${ink('#5a3320')}/><path d="M46-6.500H126V6.500H46Z" ${ink('#33201a')}/><path d="M58-6V6M69-6V6M80-6V6M91-6V6M102-6V6M113-6V6M124-6V6" ${pen('#e8d9b0', 1.2, 0.85)}/><path d="${ring(74, 0, 1.8)}${ring(96, 0, 1.8)}" ${ink('#fdf3d4')}/>
    <path d="M126-9L156-13L160-10V10L156 13L126 9Z" ${ink('#8a4a22')}/><path d="M134-13v-6M144-14v-6M153-15v-6M134 13v6M144 14v6M153 15v6" ${pen('#f6e6c0', 4)}/>
    <path d="M-60 0Q-60-46-20-46Q0-45 8-35Q18-30 28-33Q54-38 56 0Q54 38 28 33Q18 30 8 35Q0 45-20 46Q-60 46-60 0Z" ${ink('#6b2f14')}/><path d="M-56 0Q-56-42-20-42Q-2-41 6-31.500Q18-26 29-29.500Q51-33 52 0Q51 33 29 29.500Q18 26 6 31.500Q-2 41-20 42Q-56 42-56 0Z" style="fill:url(#bluegrass-burst)"/>
    <path d="M-50-14Q-44-36-20-37Q-6-36 0-30Q-24-34-36-22Q-42-14-44 0Z" ${ink('#fff1c9', 0.4)}/>
    <circle cx="20" r="14.500" ${ink('#f7e7bf')}/><circle cx="20" r="12.500" ${ink('#2c1610')}/><path d="M18 14Q0 14-2 27Q6 33 14 27Q24 26 30 16Z" ${ink('#4a1d12')}/><path d="M-30-15H-24V15H-30Z" ${ink('#33201a')}/>
    <path d="M-27-5H156M-27-3H156M-27-1H156M-27 1H156M-27 3H156M-27 5H156" ${pen('#fff6dc', 0.7, 0.85)}/></g>`,
  // (the arm that strums: the upper part of its sleeve; then the part that moves, from the elbow, with the sleeve's end over her arm)
  upper: `<path d="M-32-186Q-64-171-69-141" ${pen('#eeb03c', 24)}/>`,
  strum: `<path d="M-64-133Q-50-116-30-116" ${pen('#2a2531', 18)}/><path d="${ring(-69, -141, 12)}" ${ink('#eeb03c')}/><path d="M-70-143Q-69-131-58-123" style="fill:none;stroke:#eeb03c;stroke-width:24"/><path d="M-50-133L-64-114" ${pen('#c8352b', 5)}/><path d="${ring(-20, -116, 10)}" ${ink('#2a2531')}/><path d="M-16-121l12 0M-14-115l13 3M-17-108l10 6" ${pen('#3b3543', 5.4)}/>`,
  // (the arm that holds its neck: behind it, but for the fingers)
  hold: `<path d="M34-186Q76-172 90-136" ${pen('#e0a030', 24)}/><path d="M88-138Q86-158 77-170" ${pen('#2a2531', 18)}/><path d="${ring(90, -136, 12)}" ${ink('#e0a030')}/><path d="M90-134Q91-142 87-150" style="fill:none;stroke:#e0a030;stroke-width:24"/><path d="M76-147L98-154" ${pen('#c8352b', 5)}/><path d="${ring(74, -175, 10)}" ${ink('#2a2531')}/><path d="M68-179L60-190" ${pen('#2a2531', 6.4)}/>`,
  fingers: fingers('translate(-16 -124) rotate(-34)', 97, 9, 6.6, 5.6, '#4a4354', '#1b1720'),
  head: `<path d="M-46-274Q-68-284-62-302Q-48-314-32-296ZM42-274Q64-284 58-302Q44-314 28-296Z" ${ink('#2a2531')}/><path d="M-49-280Q-61-288-56-299Q-47-304-39-293ZM45-280Q57-288 52-299Q43-304 35-293Z" ${ink('#e79aa0')}/>
    <path d="M-60-246Q-58-302 0-304Q56-302 57-250Q60-240 68-234Q58-234 58-228Q50-207 2-205Q-26-205-44-215Q-68-224-60-246Z" ${ink('#332d3b')}/><path d="M34-296Q56-284 57-250Q60-240 68-234Q58-234 58-228Q50-207 2-205Q-8-205-18-207Q46-214 34-296Z" ${ink('#0e0a14', 0.3)}/>
    <path d="M-30-304Q0-312 28-300Q14-276 0-262Q-6-244-2-232Q0-206-26-207Q-56-210-62-228Q-62-240-48-246Q-36-250-32-262Q-42-284-30-304Z" ${ink('#fdf8f1')}/><path d="M28-300Q14-276 0-262Q-6-244-2-232Q0-206-26-207Q-14-214-14-230Q-16-250-8-264Q6-284 12-304Q21-303 28-300Z" ${ink('#cfc4c9', 0.6)}/>
    ${eye(-47, -260, 0.86, -1)}${eye(18, -254, 1.04, -1)}
    <path d="M-56-264Q-50-272-39-267M8-262Q18-270 29-259" ${pen('#17121b', 4)}/><path d="M-56-264l-6-2M-54-268l-4-5M29-259l7 0M27-263l6-4" ${pen('#17121b', 2.6)}/>
    <path d="M-64-240Q-60-249-49-247Q-43-242-49-236Q-56-231-62-234Q-67-236-64-240Z" ${ink('#17121b')}/><path d="M-60-243q4-3 8-1" ${pen('#ffffff', 2, 0.7)}/>
    <path d="M-52-229Q-40-223-20-230Q-22-211-34-211Q-48-212-52-229Z" ${ink('#8c2b30')}/><path d="M-46-217Q-37-223-27-216Q-30-211-35-211Q-42-212-46-217Z" ${ink('#ef7f86')}/><path d="M-53-230Q-40-223-18-231" ${pen('#5a2e2a', 2.4)}/>
    <ellipse cx="31" cy="-234" rx="9" ry="6" ${ink('#e79aa0', 0.6)}/>`,
  hat: `<g transform="rotate(4 0 -292)"><path d="M-84-300Q-74-282-34-280Q0-278 36-280Q74-282 82-304Q86-290 72-276Q42-262 0-262Q-46-262-74-276Q-88-288-84-300Z" ${ink('#cbb089')}/><path d="M-84-300Q-74-284-34-284Q0-283 36-284Q74-284 82-304Q80-290 64-281Q36-272 0-272Q-40-272-66-280Q-82-288-84-300Z" ${ink('#f6ead2')}/>
    <path d="M-42-280Q-48-330-26-342Q-10-346-1-334Q10-348 26-342Q46-330 40-280Q0-272-42-280Z" ${ink('#f6ead2')}/><path d="M20-343.500Q24-343 26-342Q46-330 40-280Q30-278 20-277Q34-312 20-343.500Z" ${ink('#8a6a42', 0.3)}/><path d="M-26-341Q-12-320-1-332Q10-320 25-341" ${pen('#cbb089', 3.4)}/>
    <path d="M-43.500-296Q0-287 41.500-296L40-281Q0-273-42-281Z" ${ink('#c8352b')}/><path d="M-41-289Q0-280 40-289" style="fill:none;stroke:#ffe9c9;stroke-width:1.600;stroke-dasharray:3 3"/>
    <g transform="translate(28 -291)"><g ${ink('#fffaf0')}>${[0, 45, 90, 135].map((a) => `<ellipse rx="14" ry="4.800" transform="rotate(${a})"/>`).join('')}</g><circle r="5.600" ${ink('#f2b23a')}/></g></g>`,
};

/** An armadillo with an upright bass, on a crate to reach its neck. */
const armadillo = {
  tail: `<path d="M50-74Q96-70 112-40Q118-28 128-26Q104-22 90-42Q76-54 46-52Z" ${ink('#b98d78')}/><path d="M70-70L64-52M84-64L76-48M96-54L88-41M106-42L99-31" ${pen('#8e6656', 3)}/>`,
  crate: `<path d="M-62-46H78V0H-62Z" ${ink('#a8763f')}/><path d="M-62-46H78V-32H-62ZM-62-29H78V-16H-62ZM-62-13H78V0H-62Z" ${ink('#c79352')}/><path d="M-62-46H-50V0H-62ZM66-46H78V0H66Z" ${ink('#8d5f30')}/><path d="M-56-39v.1M-56-23v.1M-56-7v.1M72-39v.1M72-23v.1M72-7v.1" ${pen('#4d3014', 3)}/><path d="M-40-40H20M-10-23H50M-30-6H10" ${pen('#a8763f', 1.5)}/>`,
  shell: `<path d="M-56-60Q-86-130-50-196Q-14-236 44-226Q112-204 120-128Q122-76 88-50Q8-34-56-60Z" ${ink('#c0927a')}/><path d="M60-222Q112-204 120-128Q122-76 88-50Q66-45 44-44Q104-120 60-222Z" ${ink('#4a2418', 0.22)}/>
    <path d="M-34-210Q-70-130-34-54M-8-224Q-50-130-12-48M20-228Q-20-130 14-44M44-226Q20-130 40-44M66-220Q56-130 62-46M88-206Q92-130 80-49M106-184Q118-130 97-58" ${pen('#8a6250', 4.4)}/><path d="M-28-213Q-64-130-28-52M-2-225Q-44-130-6-47M27-228Q-12-130 21-44M50-225Q28-130 46-44M72-217Q64-130 68-47M93-202Q98-130 86-51" ${pen('#eacdb7', 2, 0.85)}/>
    <path d="M-50-196Q-14-236 44-226Q84-213 104-182" ${pen('#eacdb7', 3.4, 0.6)}/>`,
  legs: `<path d="M-40-84Q-48-60-42-48H-14Q-12-66-14-84ZM16-84Q10-60 16-48H46Q46-66 42-84Z" ${ink('#a87a68')}/><path d="M-46-52Q-46-46-52-45H-14V-53ZM12-52Q12-46 4-45H46V-53Z" ${ink('#8e6656')}/><path d="M-46-46v-4M-38-46v-4M-30-46v-4M12-46v-4M20-46v-4M28-46v-4" ${pen('#fbeee2', 2.2)}/>`,
  body: `<path d="M-50-68Q-66-130-44-190Q-26-204-6-204Q14-204 28-190Q40-130 30-68Q-8-56-50-68Z" ${ink('#ecd2bb')}/><path d="M-48-82Q-10-70 31-82M-52-100Q-10-88 34-100M-54-118Q-10-106 35-118" ${pen('#d0ab92', 2)}/>
    <path d="M-50-88Q-64-140-44-190L-26-201Q-24-150-28-84Q-40-84-50-88ZM32-88Q42-140 28-190L12-201Q14-150 14-84Q24-84 32-88Z" ${ink('#3f7392')}/><path d="M32-88Q42-140 28-190L18-197Q28-150 22-85Q28-86 32-88Z" ${ink('#12263a', 0.3)}/><path d="M-26-201Q-24-150-28-84M12-201Q14-150 14-84" ${pen('#f0c45a', 2)}/>
    <path d="M-20-200Q-6-186 6-200" ${pen('#2b1b20', 3)}/><path d="M-9-190L-13-160M-5-190L0-160" ${pen('#2b1b20', 2.4)}/><path d="${ring(-7, -189, 6)}" ${ink('#46b5ad')}/><path d="${ring(-7, -189, 6)}" ${pen('#f3f0e8', 2)}/>`,
  fret: `<path d="M22-184Q52-200 50-236" ${pen('#b98d78', 21)}/><path d="M50-236Q48-254 34-264" ${pen('#c79c84', 18)}/>`,
  // the bass: its pin at (30, -46), its scroll at (62, -400)
  bass: `<g transform="translate(24 -44) rotate(7)"><path d="M0-10V2" ${pen('#d8d2c8', 4)}/>
    <path d="M0-10Q-58-10-60-62Q-59-96-37-108Q-29-116-37-126Q-51-138-47-164Q-40-194-8-196H8Q40-194 47-164Q51-138 37-126Q29-116 37-108Q59-96 60-62Q58-10 0-10Z" ${ink('#5a2510')}/><path d="M0-14Q-54-14-56-62Q-55-93-33-106Q-24-116-33-127Q-47-139-43-163Q-37-190-8-192H8Q37-190 43-163Q47-139 33-127Q24-116 33-106Q55-93 56-62Q54-14 0-14Z" style="fill:url(#bluegrass-bass)"/>
    <path d="M-50-60Q-50-92-28-102M-38-162Q-34-184-14-187" ${pen('#ffd49a', 4, 0.5)}/>
    <path d="M-24-112Q-34-100-26-86Q-18-74-26-62M24-112Q34-100 26-86Q18-74 26-62" ${pen('#2c120a', 4)}/><path d="${ring(-23, -112, 3.6)}${ring(-27, -61, 3.6)}${ring(23, -112, 3.6)}${ring(27, -61, 3.6)}" ${ink('#2c120a')}/>
    <path d="M-9-54L-12-20Q0-14 12-20L9-54Z" ${ink('#1f1418')}/><path d="M-15-86Q0-94 15-86L12-78H-12Z" ${ink('#efd6a2')}/>
    <path d="M-7.500-320H7.500L10-132Q0-126-10-132Z" ${ink('#1f1418')}/><path d="M-7.500-320H-3L-4-130Q-7-130-10-132Z" ${ink('#ffffff', 0.12)}/><path d="M-9-196H9L8-186H-8Z" ${ink('#5a2510')}/>
    <path d="M-8-320Q-12-340-8-352Q-2-366 8-360Q14-352 6-346Q12-338 8-320Z" ${ink('#8a3d1c')}/><path d="M2-352a5 5 0 1 1 5 5" ${pen('#5a2510', 2.6)}/><path d="M-10-328h-10M-10-342h-10M10-332h10M10-326" ${pen('#d8b25a', 4)}/>
    <path d="M-5-324L-7-52M-1.700-324L-2.400-52M1.700-324L2.400-52M5-324L7-52" ${pen('#fff3d0', 1.1, 0.9)}/></g>`,
  frethand: `<path d="${ring(44, -270, 9)}" ${ink('#c79c84')}/><path d="M38-280l16 0M38-272l18 1M40-264l15 2" ${pen('#dcb59d', 5.6)}/>`,
  pluck: `<path d="M-42-182Q-72-160-70-130" ${pen('#c79c84', 22)}/><path d="M-66-172l13 13M-76-156l19 7M-80-139l19 1" ${pen('#96705f', 3)}/><path d="M-70-130Q-52-108-18-124" ${pen('#b98d78', 19)}/><path d="${ring(-6, -130, 10)}" ${ink('#c79c84')}/><path d="M-2-137l14-3M1-130l14 0M-2-123l12 4" ${pen('#dcb59d', 5.6)}/>`,
  head: `<path d="M-26-262Q-62-296-50-332Q-24-326-10-276ZM6-266Q14-318 42-326Q56-296 26-256Z" ${ink('#c79c84')}/><path d="M-28-276Q-52-300-46-322Q-28-314-17-280ZM13-274Q20-308 39-317Q46-294 22-264Z" ${ink('#e8a9a0')}/>
    <path d="M-92-232Q-86-242-62-250Q-46-276-14-278Q26-276 32-240Q32-208-2-204Q-34-204-60-216Q-84-216-92-224Z" ${ink('#dcb59d')}/><path d="M14-272Q32-262 32-240Q32-208-2-204Q-22-204-40-209Q24-210 14-272Z" ${ink('#4a2418', 0.18)}/>
    <path d="M-40-268Q-24-278-8-278Q22-274 30-250Q18-254 6-250Q-6-258-20-254Q-28-262-40-268Z" ${ink('#c08f78')}/><path d="M-30-271Q-18-264-16-255M-14-277Q-2-266 2-252M4-275Q16-264 19-253" ${pen('#96705f', 2.4)}/>
    <ellipse cx="-91" cy="-229" rx="6" ry="6.600" ${ink('#7a4650')}/><path d="M-93-232q3-2 5 0" ${pen('#ffffff', 1.8, 0.7)}/>
    <path d="M-86-220Q-62-208-44-216Q-36-220-34-226" ${pen('#5a2e2a', 2.8)}/><ellipse cx="-20" cy="-222" rx="8" ry="5.500" ${ink('#e8867f', 0.55)}/>
    ${eye(-32, -241, 1, -1)}${eye(-58, -243, 0.74, -1)}<path d="M-42-254Q-32-262-22-254" ${pen('#96705f', 3)}/>
    <path d="M-70-213Q-92-202-108-206" ${pen('#d9b354', 2.6)}/><path d="M-104-206q-6-6-12-4M-106-206q-4 5-11 5M-108-206h-10" ${pen('#eccb6c', 3)}/>`,
  hat: `<g transform="rotate(8 -4 -278)"><path d="M-48-276Q-34-288-4-288Q28-288 42-276Q30-266-4-266Q-38-266-48-276Z" ${ink('#201820')}/><path d="M-30-279Q-34-320-4-320Q28-320 24-279Q-4-270-30-279Z" ${ink('#352a36')}/><path d="M6-319Q28-314 24-279Q16-276 6-275Q16-298 6-319Z" ${ink('#0d080e', 0.35)}/><path d="M-31-289Q-4-280 25-289L24-279Q-4-270-30-279Z" ${ink('#3f7392')}/><path d="M-22-306Q-20-314-12-316" ${pen('#ffffff', 3, 0.3)}/></g>`,
};

/** A drawing's parts, one or more. */
function parts(who, names) {
  return names.map((k) => (Array.isArray(who[k]) ? who[k].join('') : who[k])).join('');
}

/** Where the possum's tail starts: he hangs from it in the win. */
const HIP = [-22, -96];

/** How far below the beam his hip is then, in his own units. */
const HANG = 126;

/** His tail when he hangs from the beam: from his hip, past his legs, to behind it (he's upside down: so downwards, in his drawing). */
const GRIP = (() => {
  const d = `M-20-98C-62-92-70-58-50-30S-26 ${HANG - 112}-22 ${HANG - 84}`;
  return `<path d="${d}" ${pen('#d98a92', 12)}/><path d="${d}" transform="translate(-1.4 0)" ${pen('#f4b4b6', 7)}/>`;
})();

const BAND = {
  possum: [
    ['bluegrass-grip', GRIP, [-76, -106, -8, 50]],
    ['bluegrass-tail', possum.tail, [-118, -180, -10, -66], [-22, -96], 5.2],
    [
      'bluegrass-still',
      parts(possum, ['legs', 'body', 'hold', 'upper', 'banjo']) + possum.boots[0],
      [-72, -220, 146, 8],
    ],
    ['bluegrass-tap', possum.boots[1], [10, -34, 70, 8], [16, 2], 1],
    ['bluegrass-fret', possum.fingers, [50, -196, 112, -144], [60, -160], 4],
    ['bluegrass-pick', possum.pick, [-96, -206, -4, -112], [-78, -150], 0.5],
    ['bluegrass-head', possum.head + possum.hat, [-90, -362, 98, -196], [0, -208], 2],
  ],
  raccoon: [
    ['bluegrass-tail', raccoon.tail, [-122, -206, -4, -62], [-26, -84], 6.1],
    [
      'bluegrass-still',
      parts(raccoon, ['legs', 'body', 'hold', 'fiddle', 'fingers']) + raccoon.boots[0],
      [-66, -222, 154, 8],
    ],
    ['bluegrass-tap', raccoon.boots[1], [6, -34, 64, 8], [12, 2], 1],
    ['bluegrass-bow', raccoon.bow + raccoon.arm, [-98, -224, 116, -112], [0, 0], 1],
    ['bluegrass-head', raccoon.head + raccoon.hat, [-72, -350, 74, -200], [0, -210], 2],
  ],
  skunk: [
    ['bluegrass-tail', skunk.tail, [8, -384, 134, -74], [30, -100], 7],
    [
      'bluegrass-still',
      parts(skunk, ['legs', 'body', 'hold', 'guitar', 'fingers', 'upper']) + skunk.boots[1],
      [-86, -236, 134, 8],
    ],
    ['bluegrass-tap', skunk.boots[0], [-58, -56, -4, 8], [-12, 2], 1],
    ['bluegrass-pick', skunk.strum, [-92, -202, 12, -92], [-66, -138], 0.5],
    ['bluegrass-head', skunk.head + skunk.hat, [-90, -352, 90, -200], [0, -208], 4],
  ],
  // (he leaves his bass and his crate in the win: what goes is in two pieces of its own, `self`)
  armadillo: [
    ['bluegrass-still', armadillo.crate, [-66, -52, 66, 4]],
    {
      self: [
        ['bluegrass-still', armadillo.tail, [40, -80, 134, -20]],
        [
          'bluegrass-rock',
          parts(armadillo, ['shell', 'legs', 'fret', 'body']),
          [-92, -274, 124, -40],
          [20, -46],
          4,
        ],
        ['bluegrass-head', armadillo.head + armadillo.hat, [-124, -344, 60, -198], [-4, -206], 2],
      ],
    },
    ['bluegrass-rock bluegrass-bass', armadillo.bass, [-46, -418, 112, -36], [24, -44], 4],
    {
      self: [
        ['bluegrass-rock', armadillo.frethand, [30, -290, 68, -254], [20, -46], 4],
        ['bluegrass-pick', armadillo.pluck, [-90, -200, 22, -110], [-70, -130], 1],
      ],
    },
  ],
};

// The class of each of them.
const WHO = {
  possum: 'bluegrass-possum',
  raccoon: 'bluegrass-raccoon',
  skunk: 'bluegrass-skunk',
  armadillo: 'bluegrass-armadillo',
};

/** How a place in one of their drawings, (u, v), is told to an element that's as big as the scene. */
const about = (x, y, s, u, v) => ({ 'transform-origin': `${fx(x + u * s)}px ${fx(y + v * s)}px` });

/** One of the band, its feet at (x, y) and s px to each of its units. at: how many beats into the tune it is; vars: where it goes in the win. */
function player(name, x, y, s, at = 0, vars = {}) {
  /** Some of its pieces. */
  const pieces = (list) =>
    list
      .map((part) => {
        // (one piece, or those that are hidden together)
        if (part.self) return el('bluegrass-self', about(x, y, s, -6, -150), pieces(part.self));
        const [cls, inner, [l, t, r, b], turn = [0, 0], beats = 1] = part;
        return sprite(
          cls,
          x + l * s,
          y + t * s,
          (r - l) * s,
          (b - t) * s,
          `${l} ${t} ${r - l} ${b - t}`,
          inner,
          {
            'transform-origin': `${fx((turn[0] - l) * s)}px ${fx((turn[1] - t) * s)}px`,
            '--n': beats,
            '--at': at,
          }
        );
      })
      .join('');
  // (the outer element hops, and the possum's swings from his hip; the inner one twirls)
  const outer = { '--s': `${fx(s)}px`, ...about(x, y, s, ...(name === 'possum' ? HIP : [0, 0])), ...vars };
  return el(
    `bluegrass-who ${WHO[name]}`,
    outer,
    el('bluegrass-in', about(x, y, s, 0, 0), pieces(BAND[name]))
  );
}

/** The armadillo rolled up, some 58 to his outside from (0, 0): the bands of his shell, and his face, ears and tail peeping out of it. */
const BALL = `<path d="M34-34Q58-62 64-34Q62-14 44-6ZM4-48Q8-76 30-66Q38-52 30-36Z" ${ink('#b98d78')}/><path d="M40-32Q55-50 59-33Q57-19 46-13ZM10-50Q14-68 27-60Q32-52 27-42Z" ${ink('#e8a9a0')}/>
  <circle r="54" ${ink('#7d5648')}/><circle r="51" ${ink('#c79c84')}/><path d="M-36-36A51 51 0 0 1 20-47Q-20-40-36-6Q-46 14-34 38A51 51 0 0 1-36-36Z" ${ink('#dcb59d')}/>
  <path d="M-24-45Q-46 0-24 45M-10-50Q-32 0-10 50M4-51Q-18 0 4 51" ${pen('#7d5648', 4)}/><path d="M-28-42Q-50 0-28 42M-14-49Q-36 0-14 49M0-51Q-22 0 0 51" ${pen('#f0d2bf', 2)}/><path d="${ring(-41, -12, 2.6)}${ring(-43, 2, 2.6)}${ring(-39, 16, 2.6)}" ${ink('#96705f')}/>
  <path d="M14-49A51 51 0 0 1 22 46Q-2 30-4 0Q-2-34 14-49Z" ${ink('#8e6656')}/><path d="M20-42Q52-32 50 2Q46 34 8 44Q-2 40 2 32Q14 20 8 6Q2-22 20-42Z" ${ink('#dcb59d')}/><path d="M20-42Q46-34 50-4Q36-24 14-20Q12-34 20-42Z" ${ink('#c08f78')}/>
  <circle cx="7" cy="38" r="6" ${ink('#8a5a55')}/><circle cx="25" cy="-6" r="8.5" ${ink('#ffffff')}/><circle cx="24" cy="-4" r="5.6" ${ink(DARK)}/><circle cx="22" cy="-7" r="2" ${ink('#ffffff')}/><circle cx="36" cy="12" r="6.5" ${ink('#ee9f92', 0.7)}/><path d="M18 30Q30 28 34 20" ${pen('#6b3f35', 2.6)}/>
  <path d="M-30 44Q-4 62 24 50Q36 44 44 34Q42 56 16 61Q-14 64-30 44Z" ${ink('#b98d78')}/><path d="M-14 50L-12 60M0 53L2 62M14 52L18 60M27 47L32 53" ${pen('#7d5648', 2.4)}/>`;

/** Music in the air: a quaver, and two of them joined, about (0, 0) and some 34 high. */
const NOTES = [
  `<ellipse cx="-5" cy="14" rx="7.5" ry="5.6" transform="rotate(-20 -5 14)"/><path d="M-1 14V-18H2Q4-9 11-5Q16 0 11 9Q11-1 3-5V14Z"/>`,
  `<ellipse cx="-13" cy="15" rx="7" ry="5.2" transform="rotate(-20 -13 15)"/><ellipse cx="11" cy="10" rx="7" ry="5.2" transform="rotate(-20 11 10)"/><path d="M-9.5 14V-12L18-18V10H14.5V-8L-6-4V14Z"/>`,
];

const WOOD_LIGHT = '#cf9152';

const WOOD_DARK = '#6d3f22';

// (the colours of what's worn, for the marks that the ships' wood has too)
const WORN = { worn: '#f6cd97', seam: '#5a3018', plankDark: '#9a6236', railDark: '#2e170d' };

/** A bale of hay, the middle of its foot at (0, 0), 120 wide and 62 high: its front, its top and one end. */
function bale(r) {
  let straw = '';
  let shade = '';
  for (let i = 0; i < 70; i++) {
    const [x, y] = [between(r, -56, 40), between(r, -40, -3)];
    const d = `M${fx(x)} ${fx(y)}l${fx(between(r, 5, 14))} ${fx(between(r, -2.4, 2.4))}`;
    if (i % 2) straw += d;
    else shade += d;
  }
  let top = '';
  for (let i = 0; i < 26; i++)
    top += `M${fx(between(r, -44, 48))} ${fx(between(r, -59, -45))}l${fx(between(r, 5, 12))} ${fx(between(r, -1.5, 1.5))}`;
  return `<path d="M-60 0V-42L-42-62H62L60-20L46 0Z" ${ink('#c48f33')}/><path d="M46 0V-42L62-62L60-20Z" ${ink('#9a6a22')}/><path d="M-60-42L-42-62H62L46-42Z" ${ink('#f0cb68')}/><path d="M-60 0V-42H46V0Z" ${ink('#ddb04a')}/>
    <path d="${shade}" ${pen('#b07f2a', 1.5)}/><path d="${straw}${top}" ${pen('#f7dc8a', 1.3)}/><path d="M-60-28L-66-31M-60-12L-67-10M46-36L53-41M-30 0L-34 5M10 0L15 5M-52-42L-58-47" ${pen('#ddb04a', 2)}/>
    <path d="M-28 0V-42L-12-62M16 0V-42L31-62" ${pen('#7c3b22', 2.4)}/>`;
}

/** A wagon wheel, its middle at (0, 0), 100 across. */
function wagonWheel() {
  let spokes = '';
  for (let i = 0; i < 12; i++) {
    const [x, y] = go(0, 0, i * 30, 42);
    spokes += `M0 0L${fx(x)} ${fx(y)}`;
  }
  return `<path d="${spokes}" ${pen('#4e2c1b', 6.4)}/><path d="${spokes}" transform="translate(-.8 -.8)" ${pen('#8f5a33', 3.6)}/><circle r="44" ${pen('#4e2c1b', 11)}/><circle r="44.500" ${pen('#8f5a33', 7)}/><circle r="49" ${pen('#55606a', 3)}/><circle r="10" ${ink('#4e2c1b')}/><circle r="7" ${ink('#8f5a33')}/><circle r="3" ${ink('#55606a')}/>`;
}

/** A sunflower's head about (0, 0), q across half of it, turned by `a` degrees. */
function sunflower(x, y, q, a) {
  let petals = '';
  for (let i = 0; i < 14; i++) {
    const t = a + i * (360 / 14);
    petals += oval(...go(x, y, t, q * 0.72), q * 0.4, q * 0.16, t - 90);
  }
  return `<path d="${petals}" ${ink('#f8b62d')}/><path d="${ring(x, y, q * 0.52)}" ${ink('#5a3014')}/><path d="${ring(x - q * 0.06, y - q * 0.07, q * 0.36)}" ${ink('#7d4a20')}/>`;
}

/** A milk can full of sunflowers, the middle of its foot at (0, 0), 58 wide and 170 high. */
const milkCan = () =>
  `<path d="M-4-66Q-16-104-26-122M2-66Q2-110 4-138M6-66Q20-96 32-112" ${pen('#4d7a35', 4)}/><path d="M-13-92Q-34-96-38-82Q-22-78-13-92ZM12-88Q34-96 40-80Q22-74 12-88ZM2-108Q-16-116-20-104Q-8-98 2-108Z" ${ink('#5f9440')}/>
  ${sunflower(-28, -128, 22, 5)}${sunflower(34, -118, 20, 12)}${sunflower(4, -148, 25, 0)}
  <path d="M-27 0V-42Q-26-54-15-60V-70H15V-60Q26-54 27-42V0Z" ${ink('#9fb2b6')}/><path d="M12-61Q26-54 27-42V0H10Q18-30 12-61Z" ${ink('#4b6066', 0.45)}/><path d="M-18-74H18V-66H-18ZM-28-38H28V-33H-28ZM-28-5H28V0H-28Z" ${ink('#c8d6d6')}/><path d="M-19-50V-8" ${pen('#ffffff', 3, 0.5)}/>`;

/** The microphone they all play into, as in the old days: the middle of its foot at (0, 0), 236 high. */
const microphone = () =>
  `<path d="M-26 0Q-24-10 0-10Q24-10 26 0Z" ${ink('#2a2a33')}/><path d="M0-8V-176" ${pen('#2a2a33', 6)}/><path d="M-1.500-10V-172" ${pen('#8f97a3', 1.8)}/><path d="M-5-104H5V-92H-5Z" ${ink('#8f97a3')}/>
  <path d="M-22-206V-190Q-22-172 0-172Q22-172 22-190V-206" ${pen('#c9a24a', 4)}/><rect x="-16" y="-238" width="32" height="56" rx="15" ${ink('#3a3d48')}/><rect x="-14.500" y="-236.500" width="29" height="53" rx="13.500" ${ink('#d9dee2')}/><path d="M12-232Q14.500-228 14.500-222V-196Q14.500-184 0-183.500Q8-190 9-200V-222Q9-229 12-232Z" ${ink('#5a6470', 0.45)}/>
  <path d="M-14.500-225H14.500M-14.500-219H14.500M-14.500-213H14.500M-14.500-197H14.500M-14.500-191.500H14.500" ${pen('#6a7480', 1.7)}/><path d="M-16-210H16V-200H-16Z" ${ink('#c9a24a')}/><path d="M-16-209H16" ${pen('#ffe9b0', 1.4)}/><path d="M-9-232V-214" ${pen('#ffffff', 2.4, 0.7)}/>`;

/** A lantern with a light in it, its foot at (0, 0), 44 high. */
const lantern = () =>
  `<path d="M-9-40Q0-56 9-40" ${pen('#3b2a22', 2.2)}/><path d="M-11-6H11V0H-11ZM-9-40H9L6-34H-6Z" ${ink('#3b2a22')}/><path d="M-8-33Q-13-20-8-6H8Q13-20 8-33Z" ${ink('#ffcf6a')}/><path d="M0-27Q6-18 3-11Q0-8-3-11Q-6-18 0-27Z" ${ink('#fff7d8')}/><path d="M-10-22H10" ${pen('#3b2a22', 1.5)}/>`;

/** A row of little flags cut from red checked cloth, from (x0, y) to (x1, y), hanging `sag` px in the middle; q: how long each is. */
function flags(x0, x1, y, sag, q) {
  const n = Math.max(3, Math.round((x1 - x0) / (q * 1.05)));
  /** The line they hang from, at t of the way along. */
  const at = (t) => [x0 + (x1 - x0) * t, y + sag * 4 * t * (1 - t)];
  let cloth = '';
  let line = '';
  for (let i = 0; i < n; i++) {
    const [a, b, m] = [at(i / n), at((i + 1) / n), at((i + 0.5) / n)];
    cloth += `M${fx(a[0] + q * 0.05)} ${fx(a[1])}L${fx(b[0] - q * 0.05)} ${fx(b[1])}L${fx(m[0])} ${fx(m[1] + q)}Z`;
    line += `${i ? 'L' : `M${fx(a[0])} ${fx(a[1])}L`}${fx(b[0])} ${fx(b[1])}`;
  }
  return `<path d="${cloth}" style="fill:url(#bluegrass-check)"/><path d="${line}" ${pen('#fff0d8', Math.max(1, q * 0.07))}/>`;
}

/**
 * Bulbs along strings that hang from (x, y) to (x, y), by the px each string sags. Gives [the strings, half of the
 * bulbs, the other half]. q: how big a bulb is; gap: from one to the next.
 */
function bulbs(strings, q, gap) {
  let wire = '';
  const lots = [
    ['', '', ''],
    ['', '', ''],
  ];
  let k = 0;
  for (const [x0, y0, x1, y1, sag] of strings) {
    const n = Math.max(3, Math.round((x1 - x0) / gap));
    wire += `M${fx(x0)} ${fx(y0)}Q${fx((x0 + x1) / 2)} ${fx((y0 + y1) / 2 + sag * 2)} ${fx(x1)} ${fx(y1)}`;
    for (let i = 0; i < n; i++, k++) {
      const t = (i + 0.5) / n;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t + sag * 4 * t * (1 - t);
      const lot = lots[k % 2];
      wire += `M${fx(x)} ${fx(y)}v${fx(q * 0.7)}`;
      lot[0] += `<circle cx="${fx(x)}" cy="${fx(y + q * 1.7)}" r="${fx(q * 5.5)}" style="fill:url(#bluegrass-halo)"/>`;
      lot[1] += oval(x, y + q * 1.6, q * 0.8, q);
      lot[2] += oval(x - q * 0.2, y + q * 1.4, q * 0.3, q * 0.42);
    }
  }
  /** One half of the bulbs: a soft light round each, its glass and a glint. */
  const lit = ([halo, glass, glint]) =>
    `${halo}<path d="${glass}" ${ink('#ffd36e')}/><path d="${glint}" ${ink('#fffbe6')}/>`;
  return [`<path d="${wire}" ${pen('#1c1713', Math.max(1, q * 0.28))}/>`, lit(lots[0]), lit(lots[1])];
}

/** A table by the stage under a red checked cloth, seen from above, w px wide from (x, y), the middle of its far edge. side: what's on it. */
function table(x, y, w, side) {
  const [a, b] = [w / 2, w * 0.17];
  const cloth = `M${fx(x - a)} ${fx(y + b)}A${fx(a)} ${fx(b)} 0 0 1 ${fx(x + a)} ${fx(y + b)}Q${fx(x + a * 1.06)} ${fx(y + b * 3)} ${fx(x + a * 1.02)} ${fx(y + w)}H${fx(x - a * 1.02)}Q${fx(x - a * 1.06)} ${fx(y + b * 3)} ${fx(x - a)} ${fx(y + b)}Z`;
  return `<path d="${cloth}" style="fill:url(#bluegrass-cloth)"/><path d="M${fx(x - a)} ${fx(y + b)}A${fx(a)} ${fx(b)} 0 0 0 ${fx(x + a)} ${fx(y + b)}Q${fx(x + a * 1.06)} ${fx(y + b * 3)} ${fx(x + a * 1.02)} ${fx(y + w)}H${fx(x - a * 1.02)}Q${fx(x - a * 1.06)} ${fx(y + b * 3)} ${fx(x - a)} ${fx(y + b)}Z" ${ink('#3a0d0a', 0.34)}/>
    ${put(side, x, y + b * 1.05, w / 200)}`;
}

/** What's on one table: a jar of daisies and a glass of iced tea. (Its place on the cloth is (0, 0); 200 units are the table's width.) */
const DAISIES = (() => {
  let h = `<path d="M-46-40Q-58-70-70-84M-42-40Q-42-78-44-98M-36-40Q-24-66-14-80" ${pen('#5f9440', 3)}/>`;
  for (const [x, y, q] of [
    [-72, -88, 14],
    [-44, -104, 16],
    [-12, -84, 14],
    [-56, -66, 11],
  ]) {
    let petals = '';
    for (let i = 0; i < 9; i++)
      petals += oval(...go(x, y, i * 40, q * 0.68), q * 0.36, q * 0.17, i * 40 - 90);
    h += `<path d="${petals}" ${ink('#fffaf0')}/><path d="${ring(x, y, q * 0.34)}" ${ink('#f8b62d')}/>`;
  }
  return `${h}<path d="M-62-48H-24V-42Q-18-38-18-30V-2Q-18 6-26 6H-60Q-68 6-68-2V-30Q-68-38-62-42Z" ${ink('#bfe6e6', 0.55)}/><path d="M-67-22H-19V-2Q-19 5-26 5H-60Q-67 5-67-2Z" ${ink('#8fcfd2', 0.55)}/><path d="M-63-52H-23V-45H-63Z" ${ink('#c9a24a')}/><path d="M-60-34V-4" ${pen('#ffffff', 3, 0.7)}/>
    <path d="M22-44H58L53 6Q40 11 27 6Z" ${ink('#c96a24', 0.92)}/><path d="M20-54H60L58-40H22Z" ${ink('#e8f4f2', 0.6)}/><path d="M28-40h12v11h-12zM43-34h10v10h-10z" ${ink('#ffffff', 0.5)}/><circle cx="59" cy="-55" r="11" ${ink('#f6d243')}/><circle cx="59" cy="-55" r="8.500" ${ink('#fdf0a0')}/><path d="M59-63V-47M51-55H67M53.500-60.500L64.500-49.500M64.500-60.500L53.500-49.500" ${pen('#f6d243', 1.5)}/><path d="M34-50L46-84" ${pen('#d8402f', 3.4)}/><path d="M27-36L30 0" ${pen('#ffffff', 2.6, 0.6)}/>`;
})();

/** On the other: a skillet of cornbread and a little lamp. */
const CORNBREAD = `<path d="M52-20L104-32" ${pen('#23222a', 11)}/><path d="${oval(10, -14, 56, 20)}" ${ink('#23222a')}/><path d="${oval(10, -20, 53, 17)}" ${ink('#3d3b46')}/><path d="${oval(10, -23, 48, 15)}" ${ink('#e9a83a')}/><path d="${oval(8, -26, 43, 12)}" ${ink('#f7c95e')}/><path d="M10-38V-10M-32-25H52M-20-34L40-15M40-34L-20-16" ${pen('#c57f22', 2)}/><path d="M2-31l13 0 3 6-14 2z" ${ink('#fff3b8')}/>
  <path d="M-84-10H-52V6Q-68 11-84 6Z" ${ink('#8f4a2a')}/><path d="M-82-46Q-88-26-80-10H-56Q-48-26-54-46Z" ${ink('#ffe2a0', 0.5)}/><path d="M-68-36Q-60-24-64-15Q-68-11-72-15Q-76-24-68-36Z" ${ink('#ffb52e')}/><path d="M-68-28Q-64-21-66-16Q-68-14-70-16Q-72-21-68-28Z" ${ink('#fff7d8')}/>`;

/**
 * The restaurant itself, behind the stage, with its lamps lit: the middle of its foot at (0, 0), 250 wide and 150
 * high. The game's name is on its roof, in bulbs.
 */
function kitchen() {
  let [ribs, boards, lamps, panes, letters] = ['', '', '', '', ''];
  for (let x = -112; x <= 112; x += 14) ribs += `M${fx(x * 0.8)} -112L${x} -72`;
  for (let y = -66; y < 0; y += 8) boards += `M-108 ${y}H108`;
  for (const x of [-88, -48, 32, 72]) {
    lamps += `M${x - 13}-54H${x + 13}V-22H${x - 13}Z`;
    panes += `M${x}-54V-22M${x - 13}-39H${x + 13}M${x - 13}-54H${x + 13}V-22H${x - 13}Z`;
  }
  for (const [i, c] of [...'LETTERSPHERE'].entries())
    letters += `<path d="${LETTERS[c]}" transform="translate(${fx((i - 5.5) * 12.6)} -121) scale(.62)" ${pen('#fff0b8', 4)}/>`;
  return `<path d="M66-104V-140H86V-98Z" ${ink('#6b3a2c')}/><path d="M62-143H90V-136H62Z" ${ink('#8a5140')}/>
    <path d="M-110-74H110V0H-110Z" ${ink('#8b3a2c')}/><path d="${boards}" ${pen('#5f2620', 1.3, 0.8)}/>
    <path d="M-124-70L-94-114H94L124-70Z" ${ink('#54767c')}/><path d="${ribs}" ${pen('#34535b', 1.6)}/><path d="M-94-114H94L97-110H-97Z" ${ink('#8fb0ae')}/>
    <path d="${lamps}" ${ink('#ffd67c')}/><path d="M-19-58H11V0H-19Z" ${ink('#ffe2a0')}/><path d="${panes}M-19-58H11V0M-19-58V0M-4-58V-20H-19M-4-20H11" ${pen('#f4e3c4', 2.6)}/>
    <path d="M-130-66H130L122-76H-122Z" ${ink('#3f5f66')}/><path d="M-126-66V0M-64-66V0M56-66V0M126-66V0" ${pen('#e9d6b4', 5)}/><path d="M-126-16H-24M16-16H126M-126-6H-24M16-6H126" ${pen('#e9d6b4', 2.4)}/><path d="M-134-2H134V8H-134Z" ${ink('#5a3724')}/>
    <path d="M-60-112V-104M60-112V-104" ${pen('#2b211d', 4)}/><rect x="-84" y="-134" width="168" height="26" rx="5" ${ink('#2b211d')}/><rect x="-81.5" y="-131.5" width="163" height="21" rx="3.5" ${ink('#b3392b')}/>${letters}`;
}

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

/** The colours and cloths that the scene's pictures share. */
const PAINT = (k) =>
  [
    ['far', '#8fc0ae', '#b9cfa0'],
    ['mid', '#5f9c98', '#93b893'],
    ['near', '#3b7a7d', '#5f9a86'],
    ['hill', '#215a60', '#3a7667'],
  ]
    // (the hills, the farthest first: a gradient for each)
    .map(([id, a, b]) =>
      lin(`bi-${id}`, [
        [0, a],
        [1, b],
      ])
    )
    .join('') +
  lin('bluegrass-deck', [
    [0, '#8a5630'],
    [0.35, '#b87a43'],
    [1, '#d59a58'],
  ]) +
  lin(
    'bluegrass-post',
    [
      [0, '#5b3420'],
      [0.35, '#a96b3a'],
      [0.6, '#8f5830'],
      [1, '#4a2918'],
    ],
    [0, 0, 1, 0]
  ) +
  lin('bluegrass-beam', [
    [0, '#9a5f35'],
    [1, '#4a2918'],
  ]) +
  rad('bluegrass-sun', [
    [0, '#fff1c0', 0.95],
    [0.4, '#ffd584', 0.5],
    [1, '#ffc060', 0],
  ]) +
  rad('bluegrass-halo', [
    [0, '#ffd98a', 0.5],
    [0.3, '#ffc860', 0.2],
    [1, '#ffb84a', 0],
  ]) +
  rad('bluegrass-warm', [
    [0, '#ffcf7a', 0.55],
    [1, '#ffb84a', 0],
  ]) +
  rad('bluegrass-burst', [
    [0.3, '#f3b55c'],
    [0.72, '#d9832f'],
    [1, '#7d3a17'],
  ]) +
  lin(
    'bluegrass-bass',
    [
      [0, '#8a3d1c'],
      [0.35, '#c8692f'],
      [0.7, '#b85a28'],
      [1, '#7c3517'],
    ],
    [0, 0, 1, 0]
  ) +
  check('bluegrass-check', 7 * k, '#d23a2c') +
  check('bluegrass-cloth', 13 * k, '#d23a2c') +
  check('bluegrass-shirt', 14, '#cf3b2e');

/** Checked cloth for <defs>: squares q wide, white, pale and full. */
const check = (id, q, c) =>
  `<pattern id="${id}" width="${fx(q)}" height="${fx(q)}" patternUnits="userSpaceOnUse"><path d="M0 0H${fx(q)}V${fx(q)}H0Z" ${ink('#fff3e4')}/><path d="M0 0H${fx(q / 2)}V${fx(q)}H0ZM0 0H${fx(q)}V${fx(q / 2)}H0Z" ${ink(c, 0.62)}/></pattern>`;

/** A line of hills from side to side about the height y, `high` px from its valleys to its tops, `n` of them. */
function hills(r, W, H, y, high, n, fill) {
  const pts = [];
  for (let i = 0; i <= n * 2; i++)
    pts.push([(W * i) / (n * 2), y - (i % 2 ? between(r, 0.55, 1) : between(r, 0, 0.4)) * high]);
  const past = W * 0.15;
  return `<path d="${lumps([[-past, y], ...pts, [W + past, y]])}V${fx(H)}H${fx(-past)}Z" style="fill:url(#bi-${fill})"/>`;
}

/** Trees along the edge of the wood, as one dark shape: round ones and firs, from x0 to x1 about the foot y, up to `high` px. */
function wood(r, x0, x1, y, high, colour) {
  let d = '';
  for (let x = x0; x < x1; x += high * between(r, 0.16, 0.3)) {
    const t = high * between(r, 0.55, 1);
    if (r() < 0.4) {
      const w = t * 0.2;
      d += `M${fx(x - w)} ${fx(y)}L${fx(x - w * 0.62)} ${fx(y - t * 0.34)}h${fx(w * 0.2)}L${fx(x - w * 0.36)} ${fx(y - t * 0.66)}h${fx(w * 0.14)}L${fx(x)} ${fx(y - t)}L${fx(x + w * 0.22)} ${fx(y - t * 0.66)}h${fx(w * 0.14)}L${fx(x + w * 0.42)} ${fx(y - t * 0.34)}h${fx(w * 0.2)}L${fx(x + w)} ${fx(y)}Z`;
    } else
      for (const [u, v, q] of [
        [0, 0.62, 0.3],
        [-0.2, 0.42, 0.26],
        [0.2, 0.4, 0.27],
        [0, 0.2, 0.3],
      ])
        d += oval(x + t * u, y - t * v, t * q, t * q * 0.86);
  }
  return `<path d="${d}M${fx(x0)} ${fx(y - high * 0.12)}H${fx(x1)}V${fx(y + high * 0.2)}H${fx(x0)}Z" ${ink(colour)}/>`;
}

/**
 * The floor of the stage, W wide, from its far edge at the height `back` to its near one at `front`: planks that run
 * away from us, `pw` wide at the near edge, worn by years of dancing and weather. marks: a random generator for
 * what's worn; patched: which plank was mended (how many from the middle).
 */
function planks(r, marks, W, back, front, pw, patched) {
  const [vx, vy] = [W / 2, back - (front - back) * 1.15];
  /** Where a line from the far end of the stage's planks crosses the height y, if it's at x on its near edge. */
  const across = (x, y) => vx + ((x - vx) * (y - vy)) / (front - vy);
  let h = `<path d="M0 ${fx(back)}H${fx(W)}V${fx(front)}H0Z" style="fill:url(#bluegrass-deck)"/>`;
  let [seams, tone, light, nails] = ['', '', '', ''];
  const from = vx - (Math.ceil((vx + W * 0.9) / pw) + 0.5) * pw;
  for (let x = from, i = 0; x < W * 1.9; x += pw, i++) {
    seams += `M${fx(across(x, back))} ${fx(back)}L${fx(x)} ${fx(front)}`;
    const d = `M${fx(across(x, back))} ${fx(back)}L${fx(x)} ${fx(front)}H${fx(x + pw)}L${fx(across(x + pw, back))} ${fx(back)}Z`;
    if (i % 3 === 0) tone += d;
    if (i % 5 === 2) light += d;
    const y = back + (front - back) * between(r, 0.15, 0.85);
    seams += `M${fx(across(x, y))} ${fx(y)}H${fx(across(x + pw, y))}`;
    for (const u of [0.2, 0.8])
      nails += ring(across(x + pw * u, front - pw * 0.115), front - pw * 0.115, pw * 0.027);
  }
  h += `<path d="${tone}" ${ink('#5a3018', 0.16)}/><path d="${light}" ${ink('#ffe2a8', 0.14)}/><path d="${seams}" ${pen('#5a3018', Math.max(1, pw * 0.032), 0.75)}/><path d="${nails}" ${ink('#3c2118', 0.8)}/>`;
  h += `<path d="${oval(W / 2, back + (front - back) * 0.45, W * 0.46, (front - back) * 0.5)}" style="fill:url(#bluegrass-warm)"/>`;
  // what years of dancing and weather have done to the planks
  const many = Math.max(1, W / (pw * 13)); // (a wide stage has more of it)
  const floor = deckPlaces(marks, {
    cx: vx,
    W,
    y0: back,
    y1: front,
    hz: vy,
    n: Math.ceil(W / pw) * 2 + 1,
    plank: pw,
  });
  let marked = wear(marks, floor.at, floor.spot, pw, { worn: 7 * many, knots: 6 * many, cracks: 8 * many, nicks: 11 * many, scuffs: 7 * many }, WORN); // prettier-ignore
  // (one was mended)
  marked += mended(floor.at, [floor.deep * 0.62, floor.deep * 0.8], [pw * patched, pw * (patched + 1)], pw * 0.034, WORN); // prettier-ignore
  // (cut off at the stage's far edge)
  return `${h}<clipPath id="bluegrass-floor"><path d="M0 ${fx(back)}H${fx(W)}V${fx(front)}H0Z"/></clipPath><g clip-path="url(#bluegrass-floor)">${marked}</g>`;
}

/** The rail along the back of the stage, W wide, with its foot at y and `high` px up to its top, and flags in n parts between its posts. q: how thick it is. */
function railing(W, y, high, q, n) {
  const step = W / n;
  let posts = '';
  for (let i = 0; i <= n; i++)
    posts += `M${fx(i * step - q * 0.55)} ${fx(y + 2)}V${fx(y - high * 1.12)}h${fx(q * 1.1)}V${fx(y + 2)}Z`;
  let h = `<path d="M0 ${fx(y - high)}H${fx(W)}v${fx(q)}H0ZM0 ${fx(y - high * 0.42)}H${fx(W)}v${fx(q * 0.8)}H0Z" ${ink(WOOD_DARK)}/><path d="M0 ${fx(y - high)}H${fx(W)}v${fx(q * 0.3)}H0Z" ${ink(WOOD_LIGHT)}/><path d="${posts}" ${ink('#7d4a29')}/>`;
  for (let i = 0; i < n; i++) h += flags(i * step, (i + 1) * step, y - high * 0.96, high * 0.18, high * 0.44);
  return h;
}

/** The shadow of one who leaves his place in the win: a piece of its own, about (x, y). q: px to a unit of the band's drawings. */
const shade = (cls, x, y, q, vars = {}) =>
  sprite(
    cls,
    x - 84 * q,
    y - 11 * q,
    168 * q,
    22 * q,
    '-84 -11 168 22',
    `<path d="${oval(0, 0, 84, 11)}" ${ink('#2c160c', 0.42)}/>`,
    vars
  );

/**
 * Those of the band who have a place in `feet` (their names, with where their feet are), s px to each unit of their
 * drawings (and `behind` times that for the two at the back), and what they need for their turns in the win: up is
 * where the possum's hip is when he hangs, far how many px the armadillo rolls to the left, and hat the height that
 * his hat flies up to.
 */
function theBand(feet, s, behind, up, far, hat) {
  let them = '';
  for (const [i, n] of ['raccoon', 'skunk', 'possum', 'armadillo'].entries()) {
    if (!feet[n]) continue;
    const [x, y] = feet[n];
    const hop = n !== 'possum' ? {} : { '--hx': `${fx(up[0] - x - HIP[0] * s)}px`, '--hy': `${fx(up[1] - y - HIP[1] * s)}px`, '--sw': `${fx(HANG * s)}px` }; // prettier-ignore
    them += player(n, x, y, s * (i < 2 ? behind : 1), i * 0.25, hop);
  }
  let h = `<div class="bluegrass-band">${them}</div>`;
  if (!feet.armadillo) return h;
  // (the armadillo as a ball, its shadow, and his hat)
  const [x, y] = feet.armadillo;
  const half = 72 * s; // (of the picture he's in as a ball)
  h += shade('bluegrass-under', x - 6 * s, y + 11 * s, s * 0.62, { '--far': `${fx(-far)}px` });
  h += el('bluegrass-roll', { '--far': `${fx(-far)}px`, '--s': `${fx(s)}px`, '--turns': `${fx((-far / (54 * s) / Math.PI) * 180)}deg` }, sprite('bluegrass-ball', x - 6 * s - half, y - 150 * s - half, half * 2, half * 2, '-72 -72 144 144', BALL)); // prettier-ignore
  return h + sprite('bluegrass-toss', x - 56 * s, y - 326 * s, 110 * s, 66 * s, '-56 -326 110 66', armadillo.hat, { '--up': `${fx(hat - (y - 300 * s))}px` }); // prettier-ignore
}

/**
 * Where the band's feet are on a stage W wide between its posts, which are `post` px wide, and the microphone's foot:
 * [px to a unit of their drawings, { name: [x, y] }]. down(v): the height of the stage's floor, from its far edge (0)
 * to its near one (1).
 *
 * All their faces are in the open, and so are the heads of their instruments. In their units: the possum's nose is 92
 * to the right of his feet and his banjo's head 128; the raccoon's bow arm is 93 to the left of his, and his fiddle's
 * scroll 148 to the right; the skunk's guitar goes up to 117, and the armadillo's snout is 97 to the left.
 */
function places(W, H, M, wide, post, down) {
  const s = wide ? Math.min(H * 0.00142, W * 0.00083) : Math.min(M * 0.00143, H * 0.00074);
  /** `v`, but between lo and hi. */
  const within = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  let [possum, raccoon, skunk, armadillo] = [0, 0, 0, 0];
  if (wide) {
    // two at each side: next to the menu's buttons, which are 512 px wide, where there's room
    const room = H < 500 ? 400 : (W / 2 - 256 - post) / s - 66;
    possum = post + 66 * s;
    raccoon = possum + within(room - 66, 176, 230) * s;
    armadillo = W - post - 80 * s;
    skunk = armadillo - within(room - 82, 172, 230) * s;
  } else {
    // all four side by side, closer to each other in pairs; where there's more room than that it goes between them
    const more = Math.max(0, (W - post * 2) / s - 656);
    const [a, b, c] = [
      150 + Math.min(90, more * 0.25),
      190 + Math.min(230, more * 0.4),
      180 + Math.min(60, more * 0.2),
    ];
    possum = (W - (136 + a + b + c) * s) / 2 + 63 * s;
    raccoon = possum + a * s;
    skunk = raccoon + b * s;
    armadillo = skunk + c * s;
  }
  const y = down(wide ? 0.64 : 0.47);
  return [
    s,
    {
      possum: [possum, y],
      raccoon: [raccoon, y - (wide ? 80 : 128) * s],
      skunk: [skunk, y - (wide ? 61 : 66) * s],
      armadillo: [armadillo, y],
      mic: wide ? [W * 0.553, down(0.55)] : [raccoon + (skunk - raccoon) * 0.5, down(0.34)],
    },
  ];
}

/** One thing of the win, drawn about (0, 0) with its corners (-a, -a) and (a, a), at (x, y) and q px to each of its units. */
const bit = (cls, x, y, q, a, inner, vars) =>
  sprite(cls, x - a * q, y - a * q, a * 2 * q, a * 2 * q, `${-a} ${-a} ${a * 2} ${a * 2}`, inner, vars);

/** A daisy about (0, 0), 30 across, in one of two colours. */
function daisy(i) {
  let petals = '';
  for (let k = 0; k < 9; k++) petals += oval(...go(0, 0, k * 40, 10), 5.4, 2.7, k * 40 - 90);
  return `<path d="${petals}" ${ink(i % 3 === 2 ? '#ffd1dc' : '#fffaf0')}/><path d="${ring(0, 0, 5)}" ${ink('#f8b62d')}/>`;
}

/** A note that rises from (x, y), s px to a unit of the band's drawings. i: which note, and in which colour; t: when; [a, b]: how far it goes to the side; way: up (-1), or down. */
const note = (r, x, y, s, i, t, [a, b], way = -1) =>
  bit(
    'bluegrass-note',
    x,
    y,
    s * between(r, 1.1, 1.5),
    24,
    `<g ${ink(['#fff0b8', '#ffbf4d', '#ff9a7a'][i % 3])}>${NOTES[i % 2]}</g>`,
    {
      '--t': `${fx(t)}s`,
      '--dx': `${fx(s * between(r, a, b))}px`,
      '--up': `${fx(way * s * between(r, 120, 190))}px`,
      '--turn': deg(between(r, -22, 22)),
    }
  );

/** Smoke from the bow of the raccoon whose feet are at (x, y), as he fiddles that fast. */
function smoke(r, x, y, s) {
  let h = '';
  for (let i = 0; i < 8; i++)
    h += bit('bluegrass-puff', x + between(r, 24, 48) * s, y - 190 * s, s, 26, `<path d="${ring(-7, 4, 13)}${ring(8, 6, 11)}${ring(2, -7, 12)}" ${ink('#f3efe6', 0.8)}/>`, { '--t': `${fx(0.75 + i * 0.25)}s`, '--dx': `${fx(s * between(r, -34, 20))}px`, '--up': `${fx(-s * between(r, 90, 150))}px` }); // prettier-ignore
  return h;
}

/** The daisies that the skunk whose feet are at (x, y) flicks out of her tail, some at each flick, all over a place W x H px. */
function flicked(r, x, y, s, W, H) {
  const [tx, ty] = [x + 100 * s, y - 345 * s]; // (the tip of her tail)
  let h = '';
  for (let i = 0; i < 18; i++) {
    const t = 0.5 + Math.floor(i / 6) * 0.75 + (i % 3) * 0.0625;
    const to = W * (((i * 0.618 + 0.13) % 1) * 1.02 - 0.01);
    h += bit('bluegrass-daisy', tx, ty, s * between(r, 0.9, 1.5), 16, daisy(i), { '--t': `${fx(t)}s`, '--d': `${fx(Math.min(3.9 - t, between(r, 1.6, 2)))}s`, '--dx': `${fx(to - tx)}px`, '--up': `${fx(-between(r, 0.08, 0.5) * ty)}px`, '--dy': `${fx(H + 30 * s - ty)}px`, '--turn': deg((i % 2 ? -1 : 1) * between(r, 200, 520)) }); // prettier-ignore
  }
  return h;
}

/** How solid a shape is, as a bit of CSS (nothing when it's fully solid). */
const see = (name, o) => (o < 1 ? `;${name}-opacity:${o}` : '');

/** A filled shape. `o`: how solid (0 to 1). */
const area = (d, colour, o = 1) => `<path d="${d}" style="fill:${colour}${see('fill', o)}"/>`;

/** A line `w` thick, round at its ends. o: how strong. */
const line = (d, colour, w, o = 1) =>
  `<path d="${d}" style="stroke:${colour};stroke-width:${fx(w)};stroke-linecap:round;stroke-linejoin:round${see('stroke', o)}"/>`;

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
 * A <div> of a scene, as HTML (bluegrass.css places it absolutely). `cls`: its classes;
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
const screen = (inner, cls = 'bluegrass-full') =>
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
 * The letters of the game's name, each a line about the middle of its place, 16 wide and 22 tall: for
 * a scene that has LETTERSPHERE on something (an arch, a lamp).
 */
const LETTERS = {
  L: 'M-5-10V10H6',
  E: 'M6-10H-5V10H6M-5 0H4',
  T: 'M-7-10H7M0-10V10',
  R: 'M-5 10V-10H1A5.6 5.6 0 0 1 1 1.2H-5M1 1.2L7 10',
  S: 'M6-7C4-11.6-6-11.6-6-5C-6 1 6-1 6 5.4C6 11.6-5 11.6-7 6.4',
  P: 'M-5 10V-10H1.6A6 6 0 0 1 1.6 2H-5',
  H: 'M-6-10V10M6-10V10M-6 0H6',
};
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
/** A circle as path commands, so many can share one <path>. */
function ring(x, y, q) {
  return `M${fx(x - q)} ${fx(y)}a${fx(q)} ${fx(q)} 0 1 1 ${fx(q * 2)} 0a${fx(q)} ${fx(q)} 0 1 1 ${fx(-q * 2)} 0`;
}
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
    (_, tag, cls) => `<${tag} class="${cls ? `${cls} ` : ''}bluegrass-stays"`
  );
/** A part of the scene that moves or fades: an SVG in the scene's own pixels, no bigger than from `top` down to `bottom`. */
function band(W, H, cls, vars, inner, top, bottom = H) {
  const y = Math.max(0, Math.floor(top));
  const h = Math.ceil(bottom) - y;
  return sprite(cls, 0, y, W, h, `0 ${y} ${fx(W)} ${h}`, inner, vars);
}
/** A point `d` away from (x, y) in direction `a` (degrees, 0 is up, clockwise). */
function go(x, y, a, d) {
  return [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];
}

/** A box with what its drawing is painted with: the cloth, the wood, the light. vars: what else is known about it (for `breakDown`). */
const lit = (w, h, inside, cls = '', vars = {}) => {
  const html = box(
    w,
    h,
    defs(
      PAINT(Math.min(w, h) / 240) +
        lin('bluegrass-dusk', [
          [0, '#17505e'],
          [0.4, '#3f8584'],
          [0.62, '#a9b985'],
          [0.8, '#f6c873'],
        ])
    ) + inside,
    cls
  );
  const more = Object.entries(vars)
    .map(([k, v]) => `${k}:${v}`)
    .join(';');
  return more ? html.replace('style="', `style="${more};`) : html;
};
/** Some of the band with what's behind and before them, and an empty place for what the win puts there. (See `theBand`.) */
const playing = (feet, s, behind, up, far, top, before, ground) =>
  ground + '<div class="bluegrass-show"></div>' + theBand(feet, s, behind, up, far, top) + before;
/** The sky after sunset and the hills under it, in a box of `w` x `h` px, whose foot is at y. */
const dusk = (w, h, y) =>
  `<path d="M0 0H${fx(w)}V${fx(h)}H0Z" style="fill:url(#bluegrass-dusk)"/><path d="${oval(w * 0.6, y * 0.72, w * 0.5, y * 0.4)}" style="fill:url(#bluegrass-sun)"/>` +
  hills(seeded(4), w, h, y * 0.76, y * 0.26, 2, 'far') +
  hills(seeded(8), w, h, y * 0.84, y * 0.2, 3, 'mid') +
  hills(seeded(12), w, h, y * 0.94, y * 0.17, 2, 'near') +
  hills(seeded(2), w, h, y * 1.02, y * 0.1, 3, 'hill');
/** A firefly at (x, y), q px across. */
const fly = (x, y, q, i) =>
  el('bluegrass-fly', {
    left: `${fx(x)}px`,
    top: `${fx(y)}px`,
    '--q': `${fx(q)}px`,
    '--dx': `${fx((i % 2 ? 1 : -1) * q * 4)}px`,
    '--dy': `${fx(-q * 3)}px`,
    '--d': `${4 + i}s`,
    '--delay': `${-i * 1.7}s`,
  });

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="bluegrass ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#2f6a74, #1c4a56)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  {
    id: 'band',
    name: { en: 'The band', es: 'La banda' },
    fills: true,
    wide: true,
    draw: (w, h) => wholeBand(w, h),
    win: breakDown,
  },
  {
    id: 'raccoon',
    name: { en: 'Raccoon with a fiddle', es: 'Mapache con violín' },
    draw: (s) => musician(s, 'raccoon'),
    win: breakDown,
  },
  {
    id: 'opossum',
    name: { en: 'Opossum with a banjo', es: 'Zarigüeya con banjo' },
    draw: (s) => musician(s, 'possum'),
    win: breakDown,
  },
  {
    id: 'restaurant',
    name: { en: 'Country restaurant', es: 'Restaurante de campo' },
    fills: true,
    wide: true,
    draw: (w, h) => restaurant(w, h),
  },
  {
    id: 'skunk',
    name: { en: 'Skunk with a guitar', es: 'Zorrillo con guitarra' },
    draw: (s) => musician(s, 'skunk'),
    win: breakDown,
  },
  {
    id: 'armadillo',
    name: { en: 'Armadillo with a bass', es: 'Armadillo con contrabajo' },
    draw: (s) => musician(s, 'armadillo'),
    win: breakDown,
  },
  { id: 'ball', name: { en: 'Rolled-up armadillo', es: 'Armadillo hecho bola' }, draw: (s) => rolledUp(s) },
  { id: 'microphone', name: { en: 'Old microphone', es: 'Micrófono antiguo' }, draw: (s) => oneMic(s) },
  {
    id: 'lights',
    name: { en: 'String lights', es: 'Guirnalda de luces' },
    fills: true,
    wide: true,
    draw: (w, h) => lightsUp(w, h),
  },
  { id: 'banjo', name: { en: 'Banjo', es: 'Banjo' }, draw: (s) => instrument(s, 'banjo') },
  { id: 'fiddle', name: { en: 'Fiddle', es: 'Violín' }, draw: (s) => instrument(s, 'fiddle') },
  { id: 'guitar', name: { en: 'Guitar', es: 'Guitarra' }, draw: (s) => instrument(s, 'guitar') },
  { id: 'bass', name: { en: 'Upright bass', es: 'Contrabajo' }, draw: (s) => instrument(s, 'bass') },
  {
    id: 'ridge',
    name: { en: 'Blue Ridge at dusk', es: 'Montañas al anochecer' },
    fills: true,
    wide: true,
    draw: (w, h) => blueRidge(w, h),
  },
  { id: 'hay', name: { en: 'Hay bale and lantern', es: 'Paca de heno y farol' }, draw: (s) => hay(s) },
  { id: 'wheel', name: { en: 'Wagon wheel', es: 'Rueda de carreta' }, draw: (s) => cartWheel(s) },
  {
    id: 'sunflowers',
    name: { en: 'Milk can of sunflowers', es: 'Lechera con girasoles' },
    draw: (s) => sunflowers(s),
  },
  {
    id: 'daisies',
    name: { en: 'Daisies and iced tea', es: 'Margaritas y té helado' },
    fills: true,
    draw: (w, h) => tableFor(w, h),
  },
  {
    id: 'cornbread',
    name: { en: 'Cornbread', es: 'Pan de maíz' },
    fills: true,
    draw: (w, h) => tableFor(w, h, 'cornbread'),
  },
  { id: 'straw-hat', name: { en: 'Straw hat', es: 'Sombrero de paja' }, draw: (s) => hat(s, 'straw') },
  { id: 'cowboy-hat', name: { en: 'Cowboy hat', es: 'Sombrero vaquero' }, draw: (s) => hat(s, 'cowboy') },
  {
    id: 'fedora',
    name: { en: 'Fedora with a feather', es: 'Fedora con pluma' },
    draw: (s) => hat(s, 'fedora'),
  },
  { id: 'derby', name: { en: 'Derby hat', es: 'Bombín' }, draw: (s) => hat(s, 'derby') },
  {
    id: 'flags',
    name: { en: 'Checked flags', es: 'Banderines a cuadros' },
    fills: true,
    wide: true,
    draw: (w, h) => bunting(w, h),
  },
  {
    id: 'planks',
    name: { en: 'Worn planks', es: 'Tablas gastadas' },
    fills: true,
    draw: (w, h) => stageFloor(w, h),
  },
];
