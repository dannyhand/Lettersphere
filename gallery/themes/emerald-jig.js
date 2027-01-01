/*! Emerald Jig, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A green coast just after a shower, for St. Patrick's Day: a rainbow that ends
// in a pot of gold, five animals that dance in a line, and four more who play
// for them on a stone wall. It's all SVG, moved by CSS. (The standing stone
// says LETTERSPHERE in ogham, the old Irish letters, read upward.)
//
// To use it in a project of your own, copy this file and emerald-jig.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="emerald-jig.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, dancer } from './emerald-jig.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = dancer(240, 'goose'); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, lineDance, dancer, leap, player, tune,
// potOfGold, spill, rainbowSlide, ride, slider, coast, home, oldStone,
// roundTower, bush, flags, clover, goldCoin.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(317), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="emerald-jig emerald-jig-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Emerald Jig: a green coast just after a shower: a rainbow that ends in a pot of gold, five animals dancing
 * in a line, and four that play for them on a stone wall.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const sea = H * (wide ? 0.43 : 0.37); // (the horizon)
  let h =
    defs(PAINT()) +
    el('emerald-jig-glow', {
      background: `linear-gradient(#16323f, #2a5762 ${wide ? 20 : 17}%, #6a9a90 ${wide ? 35 : 29}%, #e8d79a ${fx((sea / H) * 100)}%)`,
    });

  // the sea, the cliffs at its left and the mountains at its right
  let far = `<path d="M0 ${fx(sea)}H${fx(W)}V${fx(sea + H * 0.14)}H0Z" ${paint('emerald-jig-sea')}/>`;
  let glitter = '';
  for (let i = 0; i < 26; i++)
    glitter += `M${fx(r() * W)} ${fx(sea + H * (0.006 + 0.07 * r()))}h${fx(M * between(r, 0.012, 0.045))}`;
  far += `<path d="${glitter}" ${pen('#e9f4dc', 1.3, 0.55)}/>`;
  far += `<path d="M${fx(W * 0.42)} ${fx(sea + 1)}L${fx(W * 0.56)} ${fx(sea - H * 0.035)}L${fx(W * 0.64)} ${fx(sea - H * 0.018)}L${fx(W * 0.76)} ${fx(sea - H * 0.062)}L${fx(W * 0.88)} ${fx(sea - H * 0.024)}L${fx(W * 0.95)} ${fx(sea - H * 0.04)}L${fx(W + 4)} ${fx(sea - H * 0.02)}V${fx(sea + 1)}Z" ${ink('#6f9c97')}/>`;
  for (const [u, up, haze] of [
    [0.45, 0.036, 0.62],
    [0.33, 0.056, 0.32],
    [0.19, 0.078, 0],
  ])
    far += headland(r, W * u * (wide ? 0.74 : 1), sea - H * up, sea + H * 0.012, M, haze);

  // the hill across the bay, all in fields, and the round tower on it
  const hillA = (x) =>
    sea +
    H * (wide ? 0.075 : 0.055) -
    H * (wide ? 0.07 : 0.04) * Math.sin((x / W) * 2.6 - 0.75) ** 3 +
    H * 0.008 * Math.sin((x / W) * 11);
  const footA = H * (wide ? 0.78 : 0.62);
  far += `<clipPath id="emerald-jig-hill"><path d="${hillShape(W, hillA, footA)}"/></clipPath>`;
  const tx = W * (wide ? 0.62 : 0.6);
  far += put(TOWER, tx, hillA(tx) + H * 0.006, (H * (wide ? 0.15 : 0.1)) / 118);
  far += `<g style="clip-path:url(#emerald-jig-hill)">${fields(r, W, hillA, footA, wide ? 9 : 5, wide ? 4 : 5, ['#4fa352', '#6bb757', '#3d8f4c', '#83c25d', '#57ab6a', '#a3c763'], Math.max(1.3, M * 0.0036))}</g>`;
  h += screen(far);

  // clouds that the shower left behind
  for (const [u, v, k, d] of wide
    ? [
        [0.62, 0.13, 0.32, 60],
        [0.86, 0.27, 0.24, 80],
        [0.1, 0.24, 0.26, 70],
      ]
    : [
        [0.78, 0.085, 0.42, 60],
        [0.3, 0.26, 0.3, 80],
        [0.93, 0.25, 0.26, 70],
      ]) {
    const q = (M * k) / 100;
    h += piece('emerald-jig-cloud', W * u, H * v, q, [53, 38, 53, 17], cloud('#7fa9a8', '#4f7f86'), {
      '--dx': `${fx(M * 0.09)}px`,
      '--d': `${d}s`,
      '--delay': `${-d * u}s`,
    });
  }

  // the rainbow: on a phone a quarter of it, like a slide, from the top left
  const w = M * (wide ? 0.1 : 0.125);
  const px = W * (wide ? 0.765 : 0.845); // (the pot)
  const foot = H * (wide ? 0.755 : 0.592);
  const potQ = (M * (wide ? 0.13 : 0.155)) / 62;
  const cy = foot - 44 * potQ;
  const R = wide ? cy - H * 0.075 : Math.min(px + w * 0.5 - W * 0.01, cy - H * 0.1);
  const cx = px + w * 0.5 - R;
  h += '<div class="emerald-jig-sky"></div>'; // (the win's second rainbow)
  h += stays(
    strip(
      W,
      H,
      rainbow('emerald-jig-bow', cx, cy, R, w, 0.76, false, cx - R > -w ? R * 0.5 : 0),
      cy - R - 2,
      cy + 1
    )
  );
  h += '<div class="emerald-jig-slide"></div>'; // (the win's sliders)
  // a cloud at the top of it, that they come out of
  h += piece('emerald-jig-cloud', cx + R * 0.05, cy - R + w * 0.42, (M * 0.3) / 100, [53, 38, 53, 17], cloud('#dfeee4', '#9cc3bd'), {
    '--dx': `${fx(M * 0.012)}px`,
    '--d': '24s',
    '--delay': '-6s',
  }); // prettier-ignore

  /** How far down our side of the bay begins at x (px). */
  const hillB = (x) => {
    const t = x / W;
    return wide
      ? H * (0.655 - 0.045 * Math.sin(t * 3.4 + 1.1) - 0.012 * Math.sin(t * 9))
      : H * (0.532 - 0.026 * Math.sin(t * 3.6 + 1.2) - 0.045 * Math.exp(-(((t - 0.19) / 0.24) ** 2)));
  };
  let near = `<path d="${hillShape(W, hillB, H + 6)}" ${paint('emerald-jig-near')}/>`;
  // the lane, from the cottage down to the wall
  const wallTop = H * (wide ? 0.915 : 0.9);
  const [hx, hq] = wide
    ? [W * 0.155, (Math.min(W * 0.17, H * 0.27)) / 140]
    : [W * 0.2, Math.min(W * 0.27, H * 0.13) / 140]; // prettier-ignore
  const hy = hillB(hx) + H * (wide ? 0.05 : 0.011);
  /** The lane's shape, `k` times as wide as it is. */
  const lane = (k) =>
    `M${fx(hx - 9 * hq * k)} ${fx(hy)}C${fx(hx - M * 0.02 * k)} ${fx(hy + H * 0.09)} ${fx(W * 0.5 - M * 0.1 * k)} ${fx(hy + H * 0.09)} ${fx(W * 0.44 - M * 0.09 * k)} ${fx(wallTop + 4)}H${fx(W * 0.44 + M * 0.13 * k)}C${fx(W * 0.52 + M * 0.06 * k)} ${fx(hy + H * 0.07)} ${fx(hx + M * 0.06 * k)} ${fx(hy + H * 0.075)} ${fx(hx + 9 * hq * k)} ${fx(hy)}Z`;
  // clover all over the grass: one path for each green
  const lots = ['', '', ''];
  for (let i = 0; i < (wide ? 260 : 190); i++) {
    const v = r() ** 0.8;
    const x = r() * W;
    const y0 = hillB(x) + H * 0.03;
    const y = y0 + (wallTop - y0) * v;
    const q = M * (0.0032 + 0.0066 * v) * between(r, 0.75, 1.2);
    lots[i % 3] +=
      ring(x, y - q, q) + ring(x - q * 0.95, y + q * 0.45, q) + ring(x + q * 0.95, y + q * 0.45, q);
  }
  near += lots.map((d, i) => `<path d="${d}" ${ink(['#6cc95f', '#2f8f47', '#4db257'][i], 0.62)}/>`).join('');
  near += `<path d="${lane(1.12)}" ${ink('#2a7a3f')}/><path d="${lane(1)}" ${paint('emerald-jig-lane')}/>`;
  near += `<path d="${oval(hx, hy + 2, 74 * hq, 6 * hq)}" ${paint('emerald-jig-shade')}/>${put(cottage(), hx, hy, hq)}`;
  // the shade the pot stands in, and the light of its gold
  near += `<path d="${oval(px, foot, 46 * potQ, 8 * potQ)}" ${paint('emerald-jig-shade')}/><circle cx="${fx(px)}" cy="${fx(cy)}" r="${fx(62 * potQ)}" ${paint('emerald-jig-gleam')}/>${put(heap(), px, foot, potQ)}`;
  // the boards they dance on, between two poles with bunting
  const n = wide ? 5 : 4;
  const lq = wide
    ? Math.min(H * 0.00158, (W * 0.36) / (n * 74))
    : Math.min(H * 0.00094, (W * 0.66) / (n * 72));
  const [lx, ly] = wide ? [W * 0.475, H * 0.785] : [W * 0.36, H * 0.604];
  const half = ((n - 1) / 2) * 72 * lq + 48 * lq;
  const flagTop = ly - 138 * lq;
  near += stage(lx, ly, half, lq, flagTop);
  h += strip(W, H, near, Math.min(hillB(0), hy - 80 * hq, flagTop, cy - 62 * potQ) - 6);
  h += '<div class="emerald-jig-pot"></div>'; // (the win's sliders again, who look out of the gold)
  h += stays(piece('', px, foot, potQ, [42, 48, 42, 6], pot()));
  h += smoke(hx, hy, hq, M * 0.07, H * 0.09) + glints(px, foot, potQ);

  h += piece('emerald-jig-sway', lx, flagTop, 1, [half, 2, half, 34 * lq], bunting(-half * 0.97, half * 0.97, 0, 15 * lq, wide ? 17 : 13, 11 * lq)); // prettier-ignore
  h += theLine(DANCERS.map((_, i) => i).slice(0, n), lx, ly, lq, 72);

  // the standing stone and a gorse bush, one at each side, and one clover with four leaves
  let by = '';
  const [sx, sy, sq] = wide ? [W * 0.252, H * 0.865, H * 0.0013] : [W * 0.058, H * 0.8, H * 0.00098];
  by += `<path d="${oval(sx, sy + 1, 30 * sq, 5 * sq)}" ${paint('emerald-jig-shade')}/>${put(oghamStone(), sx, sy, sq)}`;
  const [gx, gy, gq] = wide ? [W * 0.955, H * 0.79, M * 0.2] : [W * 0.955, H * 0.8, M * 0.26];
  by += `<path d="${oval(gx, gy, gq * 0.5, gq * 0.08)}" ${paint('emerald-jig-shade')}/>${gorse(r, gx, gy, gq)}`;
  const k = M * (wide ? 0.0011 : 0.0014);
  by += put(shamrock('#7fe08d', '#2c9450', 4), sx + 32 * sq, sy + 8 * sq, k);
  for (const [dx, dy, s] of [
    [48, 4, 0.9],
    [-30, 14, 1.1],
    [60, 18, 1.15],
    [14, 22, 1],
  ])
    by += put(shamrock('#57c46a', '#1f7f42'), sx + dx * sq, sy + dy * sq, k * s);
  // the wall
  by += `${dryWall(r, W, wallTop, H + 4, M * (wide ? 0.034 : 0.042))}`;
  h += stays(strip(W, H, by, Math.min(sy - 132 * sq, gy - gq * 0.7) - 4));

  // the band on the wall, and big leaves at the window's corners
  const q = wide ? Math.min(H * 0.00152, W * 0.00088) : Math.min(H * 0.00112, W * 0.00225);
  const seat = wallTop + 4 * q;
  const seats = (wide ? [0.088, 0.186, 0.815, 0.915] : [0.155, 0.4, 0.63, 0.868]).map((u) => [W * u, seat]);
  for (const [i, name] of Object.keys(MUSICIANS).entries()) h += musician(name, ...seats[i], q);
  for (const [x, turn, s, delay] of [
    [0.012, 24, 1, 0],
    [0.988, -20, 1.1, -3],
  ])
    h += piece('emerald-jig-leaf', W * x, H + M * 0.03, M * (wide ? 0.0032 : 0.0056) * s, [18, 34, 18, 0], `<g transform="translate(0 -15) rotate(${turn})">${shamrock('#2fa457', '#14643a')}</g>`, { '--delay': `${delay}s` }); // prettier-ignore

  layout.emeraldJig = { M, wide, cx, cy, R, w, px, foot, potQ, seats: seats.map(([x]) => x), seat, q };
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. A gosling, a lamb
 * and a fox cub slide down the rainbow into the pot of gold and look out of it,
 * coins and clover fly up, the dancers leap, and a second rainbow comes out.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.emerald-jig-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 1.6);
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
  // The win's pieces come in lots, as some go behind things in the scene. These
  // are the places of the first ones; what's left goes on top of it all.
  const places = ['.emerald-jig-sky', '.emerald-jig-slide', '.emerald-jig-pot'];
  const layers = drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight).map((lot, i) => {
    // (one lot, in a layer of its own at its place)
    const layer = document.createElement('div');
    layer.className = 'emerald-jig-win';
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
 * Emerald Jig's win: a second rainbow comes out, a gosling, a lamb and a fox cub slide down the first one
 * into the pot of gold, which splashes, and look out of it. (What the scene's own pieces do is in
 * emerald-jig.css, from .emerald-jig-sky:not(:empty) on.)
 */
function drawWin(r, W, H) {
  const { M, wide, cx, cy, R, w, px, foot, potQ, seats, seat, q } = layout.emeraldJig;
  // the second rainbow, outside the first
  const out = R + w * 1.5;
  const [y0, high] = [Math.max(0, cy - out), Math.min(cy, out)];
  const sky = sprite('emerald-jig-second', 0, y0, W, high, `0 ${fx(y0)} ${fx(W)} ${fx(high)}`, rainbow('emerald-jig-bow2', cx, cy, out, w * 0.7, 0.5, true)); // prettier-ignore
  let [slide, peek, top] = ['', '', ''];
  for (const [i, t] of [0.375, 1, 1.625].entries()) {
    const lands = t + 1.125;
    slide += sliding(i, cx, cy, R, w, t);
    peek += peeking(i, px, foot, potQ, lands + 0.25);
    // (on a phone the pot is near the right edge: most of it goes to the left)
    top += splash(r, [9, 10, 17][i], px, foot - 44 * potQ, M * 0.002, M * (wide ? 0.42 : 0.36), wide ? 0 : M * 0.12, H * 0.34, lands - 0.05); // prettier-ignore
  }
  // and notes from the band
  for (let i = 0; i < 8; i++)
    top += note(r, seats[i % 4] + between(r, -20, 20) * q, seat - 96 * q, q, i, 0.25 + i * 0.375);
  return [sky, slide, peek, top];
}

// ---------------- one thing at a time ----------------

/** All five dancers on their boards, filling a box of `w` x `h` px. (`leap` makes them jump.) */
export function lineDance(w, h) {
  const q = Math.min(w / 400, h / 200);
  const [x, foot, half] = [w / 2, h / 2 + 53 * q, 190 * q];
  const top = foot - 138 * q;
  return lit(
    w,
    h,
    meadow(w, h, foot - 60 * q) +
      '<div class="emerald-jig-sky"></div>' +
      screen(stage(x, foot, half, q, top)) +
      piece(
        'emerald-jig-sway',
        x,
        top,
        1,
        [half, 2, half, 34 * q],
        bunting(-half * 0.97, half * 0.97, 0, 15 * q, 17, 11 * q)
      ) +
      theLine([0, 1, 2, 3, 4], x, foot, q, 72),
    'emerald-jig-cut'
  );
}
/** One of the dancers, `size` px tall: 'goose', 'setter', 'sheep', 'puffin' or 'goat'. (`leap` makes them jump.) */
export const dancer = (size, who = 'goose') =>
  box(
    size,
    size,
    '<div class="emerald-jig-sky"></div>' +
      theLine(
        [['goose', 'setter', 'sheep', 'puffin', 'goat'].indexOf(who)],
        size / 2,
        size * 0.965,
        size / 126,
        72
      ),
    'emerald-jig-free'
  );
/** Dancers leap for three seconds: place is the element they were put in. */
export function leap(place) {
  const joy = place.querySelector('.emerald-jig-sky');
  if (!joy || joy.firstChild || still()) return;
  joy.innerHTML = '<i></i>'; // (they jump while there's anything in it)
  setTimeout(() => (joy.innerHTML = ''), WIN_MS);
}

/** One of the band on their wall, `size` px across: 'fox', 'hare', 'hedgehog' or 'badger'. (`tune` makes notes fly up.) */
export function player(size, who = 'fox') {
  const q = size / (who === 'hedgehog' ? 142 : 176);
  const seat = size * 0.79;
  return lit(
    size,
    size,
    screen(dryWall(seeded(4), size, seat - 4 * q, size + 4, size * 0.12)) +
      `<div class="emerald-jig-seat" data-at="${fx(seat)} ${fx(q)}">${musician(who, size / 2 + (who === 'fox' ? 4 * q : 0), seat, q)}</div>`,
    'emerald-jig-cut'
  );
}
/** Notes fly up from one of the band for four seconds: place is the element they were put in. */
export function tune(place) {
  const at = place.querySelector('.emerald-jig-seat');
  if (!at) return;
  const [seat, q] = at.dataset.at.split(' ').map(Number);
  const r = seeded(Math.random() * 1e9);
  let h = '';
  for (let i = 0; i < 7; i++)
    h += note(
      r,
      at.parentElement.clientWidth / 2 + between(r, -44, 44) * q,
      seat - between(r, 70, 100) * q,
      q * 1.2,
      i,
      0.1 + i * 0.375
    );
  add(at.parentElement, h);
}

/** The pot of gold, `size` px across. (`spill` makes coins fly out of it.) */
export function potOfGold(size) {
  const q = size / 84;
  const [x, foot] = [size / 2, size * 0.9];
  return lit(
    size,
    size,
    screen(
      `<circle cx="${fx(x)}" cy="${fx(foot - 42 * q)}" r="${fx(42 * q)}" ${paint('emerald-jig-gleam')}/><path d="${oval(x, foot, 40 * q, 6 * q)}" ${paint('emerald-jig-shade')}/>${put(heap(), x, foot, q)}${put(pot(), x, foot, q)}`
    ) + glints(x, foot, q),
    'emerald-jig-free emerald-jig-cauldron'
  );
}
/** Coins and clover fly out of a pot for two seconds: place is the element it was put in. */
export function spill(place) {
  const it = place.querySelector('.emerald-jig-cauldron');
  if (!it) return;
  const size = it.clientWidth;
  const r = seeded(Math.random() * 1e9);
  add(
    it,
    splash(r, 16, size / 2, size * 0.42, size * 0.0042, size * 0.6, 0, size * 0.62, 0.05) +
      splash(r, 14, size / 2, size * 0.42, size * 0.0042, size * 0.6, 0, size * 0.62, 0.7)
  );
}

/** The rainbow that ends in the pot of gold, filling a box of `w` x `h` px. (`ride` sends somebody down it.) */
export function rainbowSlide(w, h) {
  const { cx, cy, R, thick, px, foot, q } = bend(w, h);
  return lit(
    w,
    h,
    meadow(w, h, foot - 26 * q) +
      screen(
        rainbow('emerald-jig-bow', cx, cy, R, thick, 0.8) +
          `<path d="M0 ${fx(cy - thick * 0.5)}Q${fx(cx * 0.6)} ${fx(cy - thick * 0.75)} ${fx(cx + R * 0.1)} ${fx(foot - 10 * q)}T${fx(w)} ${fx(h)}H0Z" ${paint('emerald-jig-near')}/>`
      ) +
      '<div class="emerald-jig-slide"></div>' +
      piece(
        'emerald-jig-cloud',
        cx + R * 0.02,
        cy - R + thick * 0.42,
        (thick * 2.4) / 100,
        [53, 38, 53, 17],
        cloud('#dfeee4', '#9cc3bd'),
        { '--dx': `${fx(thick * 0.1)}px`, '--d': '24s', '--delay': '-6s' }
      ) +
      piece('', px, foot, q, [42, 72, 42, 6], heap()) +
      '<div class="emerald-jig-pot"></div>' +
      piece('', px, foot, q, [42, 48, 42, 6], pot()),
    'emerald-jig-cut emerald-jig-bend'
  );
}
/** Where the rainbow is in a box of `w` x `h` px: its middle, how far out and how thick it is, and the pot at its end. */
function bend(w, h) {
  const foot = h * 0.94;
  const R = Math.min(w * 0.76, h * 0.72);
  const [thick, q] = [R * 0.17, (R * 0.21) / 62];
  const px = w / 2 + R * 0.46;
  return { cx: px + thick / 2 - R, cy: foot - 44 * q, R, thick, px, foot, q };
}
/** The gosling, the lamb and the fox cub slide down a rainbow into the gold, in four seconds: place is the element it was put in. */
export function ride(place) {
  const it = place.querySelector('.emerald-jig-bend');
  if (!it || it.querySelector('.emerald-jig-win') || still()) return;
  const [w, h] = [it.clientWidth, it.clientHeight];
  const { cx, cy, R, thick, px, foot, q } = bend(w, h);
  const r = seeded(Math.random() * 1e9);
  let [down, out, coins] = ['', '', ''];
  for (const [i, t] of [0.1, 0.75, 1.4].entries()) {
    down += sliding(i, cx, cy, R, thick, t);
    out += peeking(i, px, foot, q, t + 1.375);
    coins += splash(r, 9, px, foot - 44 * q, R * 0.0034, R * 0.6, R * 0.2, R * 0.6, t + 1.075);
  }
  add(it.querySelector('.emerald-jig-slide'), down);
  add(it.querySelector('.emerald-jig-pot'), out);
  add(it, coins);
}

/** One of those who slide, `size` px tall, rocking: 'gosling', 'lamb' or 'cub'. */
export function slider(size, who = 'gosling') {
  const [body, head, up] = SLIDERS[['gosling', 'lamb', 'cub'].indexOf(who)];
  return box(
    size,
    size,
    sprite(
      'emerald-jig-rock',
      0,
      0,
      size,
      size,
      '-38 -70 76 76',
      `${body}<g transform="translate(0 ${-up})">${head}</g>`
    )
  );
}

/** The coast with its cliffs, and fields behind stone walls, filling a box of `w` x `h` px. */
export function coast(w, h) {
  const r = seeded(6);
  const M = Math.min(w, h);
  const sea = h * 0.42;
  /** The edge of the hill in front. */
  const hill = (x) => h * (0.6 - 0.08 * Math.sin((x / w) * 2.6 - 0.6));
  let art = `<path d="M0 ${fx(sea)}H${fx(w)}V${fx(h)}H0Z" ${paint('emerald-jig-sea')}/>`;
  for (const [u, up, haze] of [
    [0.62, 0.09, 0.62],
    [0.46, 0.14, 0.32],
    [0.28, 0.2, 0],
  ])
    // prettier-ignore
    art += headland(r, w * u, sea - h * up, sea + h * 0.02, M * 1.6, haze);
  art += `<clipPath id="emerald-jig-hill"><path d="${hillShape(w, hill, h + 4)}"/></clipPath>${put(TOWER, w * 0.8, hill(w * 0.8) + h * 0.02, (h * 0.36) / 118)}<g style="clip-path:url(#emerald-jig-hill)">${fields(r, w, hill, h + 4, 5, 3, ['#4fa352', '#6bb757', '#3d8f4c', '#83c25d', '#57ab6a', '#a3c763'], Math.max(1.4, M * 0.009))}</g>`;
  return lit(
    w,
    h,
    el('emerald-jig-glow', { background: `linear-gradient(#1d3f4c, #6a9a90 26%, #e8d79a 42%)` }) +
      screen(art),
    'emerald-jig-cut'
  );
}

/** A cottage under thatch, `size` px across, with smoke from its chimney. */
export function home(size) {
  const q = size / 150;
  const [x, y] = [size / 2, size * 0.76];
  return lit(
    size,
    size,
    screen(
      `<path d="${oval(x, y + 1, 72 * q, 7 * q)}" ${paint('emerald-jig-shade')}/>${put(cottage(), x, y, q)}`
    ) + smoke(x, y, q, size * 0.1, size * 0.2),
    'emerald-jig-free'
  );
}

/** The standing stone, `size` px tall: it says LETTERSPHERE, from its foot up. */
export const oldStone = (size) =>
  lit(
    size,
    size,
    screen(
      `<path d="${oval(size / 2, size * 0.95, size * 0.24, size * 0.035)}" ${paint('emerald-jig-shade')}/>${put(oghamStone(), size / 2, size * 0.95, size / 145)}`
    )
  );

/** The round tower, `size` px tall. */
export const roundTower = (size) =>
  lit(
    size,
    size,
    screen(
      `<path d="${oval(size / 2, size * 0.96, size * 0.18, size * 0.03)}" ${paint('emerald-jig-shade')}/>${put(TOWER, size / 2, size * 0.96, size / 130)}`
    )
  );

/** A gorse bush in flower, `size` px across. */
export const bush = (size) =>
  lit(
    size,
    size,
    screen(
      `<path d="${oval(size / 2, size * 0.8, size * 0.42, size * 0.06)}" ${paint('emerald-jig-shade')}/>${gorse(seeded(12), size / 2, size * 0.8, size * 0.86)}`
    )
  );

/** Bunting in green, white and orange across a box of `w` x `h` px, swaying. */
export function flags(w, h) {
  const q = Math.min(h * 0.2, w * 0.05);
  const n = Math.max(5, Math.round(w / (q * 1.6)));
  const rows = [0.16, 0.56].map((u) =>
    /* (a string of them, this far down the box) */ piece(
      'emerald-jig-sway',
      w / 2,
      h * u,
      1,
      [w / 2 + 8, 4, w / 2 + 8, h * 0.44],
      bunting(-w / 2 - 6, w / 2 + 6, 0, h * 0.09, n, q)
    )
  );
  return box(w, h, rows.join(''), 'emerald-jig-cut');
}

/** A shamrock, `size` px across, or with leaves = 4 a lucky clover, swaying. */
export const clover = (size, leaves = 3) =>
  box(
    size,
    size,
    sprite(
      'emerald-jig-rock',
      0,
      0,
      size,
      size,
      leaves === 4 ? '-20 -20 40 40' : '-19 -20 38 38',
      leaves === 4 ? shamrock('#6fe08a', '#1f8f4a', 4) : shamrock()
    )
  );

/** A gold coin with a shamrock on it, `size` px across, turning. */
export const goldCoin = (size) =>
  box(
    size,
    size,
    sprite(
      'emerald-jig-turning',
      size * 0.12,
      size * 0.12,
      size * 0.76,
      size * 0.76,
      '-10.5 -10.5 21 21',
      FLYING
    )
  );

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

const DARK = '#2b2430';

const CREAM = '#fff3df';

const GOLD = '#ffcf4a';

const EMERALD = '#17a05a';

const ORANGE = '#ff9436';

const CLOVER = '#3fbf62';

const STEM = '#1f7f42';

/** Text for a style: one flat colour (and how solid it is). */
function ink(c, o = 1) {
  return `style="fill:${c}${o < 1 ? `;fill-opacity:${o}` : ''}"`;
}

/** Text for a style: a line of one colour, `w` thick, with round ends. */
function pen(c, w, o = 1) {
  return `style="fill:none;stroke:${c};stroke-width:${fx(w)};stroke-linecap:round;stroke-linejoin:round${o < 1 ? `;stroke-opacity:${o}` : ''}"`;
}

/** Text for a style: one of PAINT's gradients, by its id. */
const paint = (id) => `style="fill:url(#${id})"`;

/** Many circles in one path: [x, y, radius] each, all made `d` smaller and moved by (x, y). */
function puffs(list, d = 0, x = 0, y = 0) {
  return list.map(([a, b, q]) => ring(a + x, b + y, q - d)).join('');
}

const LEAF =
  'M0 0C-1.500-3.500-8-4.500-8.200-9.600C-8.300-13.800-2.800-15 0-11.200C2.800-15 8.300-13.800 8.200-9.600C8-4.500 1.500-3.500 0 0Z';

/** A shamrock about where its leaves meet, 24 across. c, d: its leaves' colour, and its veins' and stem's. n: 4 for a lucky one. */
function shamrock(c = CLOVER, d = STEM, n = 3) {
  return (
    `<path d="M0 0Q.500 7 4.500 13" ${pen(d, 2.4)}/>` +
    (n === 4 ? [0, 90, 180, 270] : [0, -112, 112])
      .map(
        (t) =>
          `<g transform="rotate(${t})"><path d="${LEAF}" ${ink(c)}/><path d="M0 0V-8" ${pen(d, 1.1, 0.75)}/></g>`
      )
      .join('')
  );
}

const WOOL = '#fffaf0';

const WOOL_SHADE = '#d9cfc6';

const FACE = '#3b3541';

// a sheep's coat, and the curls on its head: circles
const COAT = [
  [-9, -65, 9],
  [1, -68, 9],
  [11, -64, 9],
  [17, -54, 9],
  [18, -43, 9],
  [13, -33, 9],
  [3, -28, 9],
  [-8, -29, 9],
  [-16, -37, 9],
  [-18, -48, 9],
  [-15, -58, 9],
  [0, -47, 17],
];

const CURLS = [
  [-8, -93, 6],
  [0, -97, 7.5],
  [8, -93, 6],
  [0, -91, 6],
];

/** One leg in the colour c: from the hip by the knee to the foot (x, y), in a white sock and a black shoe turned `toe` degrees. */
const leg = (c, hx, hy, kx, ky, x, y, toe) =>
  `<path d="M${hx} ${hy}Q${kx} ${ky} ${x} ${y}" ${pen(c, 5.6)}/><path d="M${fx(x + (kx - x) * 0.42)} ${fx(y + (ky - y) * 0.42)}L${x} ${y}" ${pen('#ffffff', 6.4)}/><g transform="translate(${x} ${y}) rotate(${toe})"><path d="M-3.600-3H3.600L4.200 2.500Q4 9 0 9.500Q-4 9-4.200 2.500Z" ${ink('#17131c')}/><path d="M-2 1.500H2" ${pen('#e9e4f2', 1.8)}/></g>`;

/** Two legs in the colour c: [hip, knee, foot, and how far its toes turn] of each, as `leg` has them. */
const legs = (c, one, other) => leg(c, ...one) + leg(c, ...other);

// what their legs do, one after the other: up on their toes, a kick, feet crossed, a kick the other way
const STEPS = [
  [
    [-6, -26, -6, -18, -5, -9, 12],
    [6, -26, 6, -18, 5, -9, -12],
  ],
  [
    [6, -26, 6, -18, 3, -9, -6],
    [-6, -26, -22, -24, -33, -37, 128],
  ],
  [
    [5, -26, 8, -18, -5, -9, 18],
    [-5, -26, -9, -18, 5, -10, -20],
  ],
  [
    [-6, -26, -6, -18, -3, -9, 6],
    [6, -26, 22, -24, 33, -37, -128],
  ],
];

/** Two bright eyes, dx to each side of the middle at y, `q` their size, under eyebrows in the colour `brow`. */
function bright(dx, y, brow, q = 1) {
  return `<path d="${oval(-dx, y, 3.5 * q, 4.1 * q)}${oval(dx, y, 3.5 * q, 4.1 * q)}" ${ink('#ffffff')}/><path d="${ring(0.4 - dx, y + 0.2, 2.3 * q)}${ring(dx - 0.4, y + 0.2, 2.3 * q)}" ${ink('#17131c')}/><path d="${ring(-0.4 - dx, y - 0.8, 0.8 * q)}${ring(dx - 1.2, y - 0.8, 0.8 * q)}" ${ink('#ffffff')}/><path d="${[-dx, dx].map((x) => `M${fx(x - 2.8 * q)} ${fx(y - 5.4 * q)}Q${x} ${fx(y - 7.6 * q)} ${fx(x + 2.8 * q)} ${fx(y - 5.4 * q)}`).join('')}" ${pen(brow, 1.3)}/>`;
}

/** Eyes shut with joy, dx to each side of the middle at y and `w` wide, and a gentle smile `down` below them: the sheep's and the lamb's. */
function merry(dx, y, w, down) {
  return `<path d="${[-dx, dx].map((x) => `M${fx(x - w / 2)} ${fx(y + w * 0.22)}Q${x} ${fx(y - w * 0.62)} ${fx(x + w / 2)} ${fx(y + w * 0.22)}`).join('')}M${-w * 0.8} ${fx(y + down)}Q0 ${fx(y + down + w * 0.95)} ${w * 0.8} ${fx(y + down)}" ${pen('#fff1e6', 1.9)}/>`;
}

/** An open smile, its corners `w` to each side of the middle at y and `deep` deep, with a tongue in it. */
function grin(y, w, deep) {
  return `<path d="M${-w} ${y}Q0 ${fx(y + deep * 0.5)} ${w} ${y}Q${fx(w * 0.8)} ${fx(y + deep)} 0 ${fx(y + deep)}Q${fx(-w * 0.8)} ${fx(y + deep)} ${-w} ${y}Z" ${ink('#7a1f33')}/><path d="${oval(0, y + deep * 0.78, w * 0.5, deep * 0.2)}" ${ink('#f58a94')}/>`;
}

/** A sash in the colour c with gold edges, from one shoulder to the other hip of somebody `w` to each side of the middle. */
function sash(c, w = 18) {
  return `<path d="M${-w}-61L${8 - w}-68L${w + 1}-37L${w - 5}-30Z" ${ink(c)}/><path d="M${-w}-61L${w - 5}-30M${8 - w}-68L${w + 1}-37" ${pen(GOLD, 1.8)}/>`;
}

/** The sheep, with a shamrock in its wool. */
function sheep(c) {
  return (
    `<path d="M-19-58Q-27-46-23-29M19-58Q27-46 23-29" ${pen(FACE, 5.4)}/><path d="${puffs(COAT)}" ${ink(WOOL_SHADE)}/><path d="${puffs(COAT, 1.6, -1.6, -1.6)}" ${ink(WOOL)}/><path d="M-10-55q3-4 6 0M4-60q3-4 6 0M8-46q3-4 6 0M-13-42q3-4 6 0M-3-36q3-4 6 0" ${pen(WOOL_SHADE, 1.7)}/>` +
    sash(c, 19) +
    `<path d="M-7-83Q-20-90-27-82Q-20-74-8-77ZM7-83Q20-90 27-82Q20-74 8-77Z" ${ink(FACE)}/><path d="M-11-82Q-19-85-23-81.500M11-82Q19-85 23-81.500" ${pen('#8d6f7c', 2.2)}/>` +
    `<path d="M-10.500-90Q-12-74-6-67Q0-62 6-67Q12-74 10.500-90Q0-98-10.500-90Z" ${ink(FACE)}/><path d="M4-92Q8-76 2-64.500Q5-65.500 6-67Q12-74 10.500-90Z" ${ink('#241f2a', 0.7)}/><path d="${puffs(CURLS)}" ${ink(WOOL_SHADE)}/><path d="${puffs(CURLS, 1, -0.8, -1)}" ${ink(WOOL)}/>` +
    `${merry(4.9, -81.5, 5.4, 11)}<path d="M-1.800-74.500h.1M1.800-74.500h.1" ${pen('#a08c9c', 1.5)}/>` +
    `<g transform="translate(3 -99) rotate(12) scale(.62)">${shamrock('#35c268', '#137a3e')}</g>`
  );
}

const RED = '#b9552b';

const RED_DARK = '#8d3b1b';

const RED_LIGHT = '#dd8450';

/** The red setter. */
function setter(c) {
  return (
    `<path d="M-17-60Q-25-46-21-29M17-60Q25-46 21-29" ${pen(RED_DARK, 6.4)}/><path d="M-17-62Q-22-40-15-24Q0-17 15-24Q22-40 17-62Q0-76-17-62Z" ${ink(RED)}/><path d="M9-68Q17-46 6-20.500Q11-21.500 15-24Q22-40 17-62Q13-66 9-68Z" ${ink(RED_DARK, 0.6)}/><path d="M-9-66Q-12-46-5-34L-3-38L0-30L3-38L6-34Q12-46 9-66Z" ${ink(RED_LIGHT)}/>${sash(c)}` +
    `<path d="M-13-92Q-14-104 0-105Q14-104 13-92Q12-80 8-73Q0-64-8-73Q-12-80-13-92Z" ${ink(RED)}/><path d="M-3-103Q0-104 3-103Q3-92 7-84Q9-74 0-68Q-9-74-7-84Q-3-92-3-103Z" ${ink(RED_LIGHT)}/><path d="M-10-101C-20-104-25-92-24-80C-24-70-19-64-14-68C-11-74-13-84-10-92ZM10-101C20-104 25-92 24-80C24-70 19-64 14-68C11-74 13-84 10-92Z" ${ink(RED_DARK)}/><path d="M-20-88Q-21-76-18-70M20-88Q21-76 18-70" ${pen(RED, 1.6)}/><path d="M-4.500-81Q0-84 4.500-81Q3.500-76.500 0-76.500Q-3.500-76.500-4.500-81Z" ${ink(DARK)}/>${grin(-75.6, 5.4, 7)}${bright(5.7, -90, RED_DARK)}`
  );
}

const BILL = '#ff8a2a';

const DOWN_SHADE = '#d5dbe2';

/** The goose, who also wears a bow tie. */
function goose(c) {
  return (
    `<path d="M-15-61C-26-54-29-38-23-25C-17-30-12-42-12-56ZM15-61C26-54 29-38 23-25C17-30 12-42 12-56Z" ${ink(DOWN_SHADE)}/><path d="M-7-66C-20-62-23-44-18-30Q0-14 18-30C23-44 20-62 7-66Z" ${ink('#ffffff')}/><path d="M8-66C16-52 15-34 6-21.500Q13-24 18-30C23-44 20-62 8-66Z" ${ink(DOWN_SHADE, 0.8)}/><g transform="translate(0 2)">${sash(c, 15.5)}</g><path d="M-6.500-64C-5-72-7-80-7-90H7C7-80 5-72 6.500-64Q0-60-6.500-64Z" ${ink('#ffffff')}/><path d="M3-90H7C7-80 5-72 6.500-64L3-62.500Q4-76 3-90Z" ${ink(DOWN_SHADE, 0.8)}/>` +
    `<path d="M-10-96C-10-106 10-106 10-96C10-88 6-84 0-84C-6-84-10-88-10-96Z" ${ink('#ffffff')}/><path d="M-5.500-93.500Q0-97.500 5.500-93.500Q7.500-85 0-82.500Q-7.500-85-5.500-93.500Z" ${ink(BILL)}/>${grin(-89.2, 5.8, 5.6)}<path d="M-6.600-90Q-5.800-89-4.500-88.700M6.600-90Q5.800-89 4.500-88.700" ${pen('#c75a10', 1.3)}/><path d="M-1.700-92v.1M1.700-92v.1" ${pen('#c75a10', 1.3)}/>${bright(6, -97.5, '#9fb0c0', 0.92)}<path d="M-9-69L0-65L9-69V-60L0-64L-9-60Z" ${ink(c)}/><path d="${ring(0, -64.7, 2.4)}" ${ink(GOLD)}/>`
  );
}

const SLATE = '#39455c';

const SLATE_LIGHT = '#56657f';

/** The puffin. */
function puffin(c) {
  return (
    `<path d="M-16-62C-27-52-29-38-22-26C-16-32-13-44-13-56ZM16-62C27-52 29-38 22-26C16-32 13-44 13-56Z" ${ink(SLATE_LIGHT)}/><path d="M-13-70C-23-58-24-40-17-28Q0-14 17-28C24-40 23-58 13-70Z" ${ink(SLATE)}/><path d="M-9-66C-17-54-17-38-12-27Q0-18 12-27C17-38 17-54 9-66Z" ${ink('#ffffff')}/><path d="M7-67C13-52 11-34 4-21.500Q9-23.500 12-27C17-38 17-54 9-66Z" ${ink('#d8dde6')}/>${sash(c, 17)}` +
    `<path d="M-17-86C-17-102-9-108 0-108C9-108 17-102 17-86C17-74 10-68 0-68C-10-68-17-74-17-86Z" ${ink(SLATE)}/><path d="M-15.500-87C-15-97-6-99-3.500-92C-2-84-4-74-8-71C-13-74-16-79-15.500-87ZM15.500-87C15-97 6-99 3.500-92C2-84 4-74 8-71C13-74 16-79 15.500-87Z" ${ink('#ffffff')}/><path d="M-5-91Q0-96 5-91Q6.500-79 0-71Q-6.500-79-5-91Z" ${ink('#ff7a2e')}/><path d="M-5-91Q0-96 5-91L5.400-86.500Q0-89.500-5.400-86.500Z" ${ink('#56657f')}/><path d="M-5.500-85.500Q0-88.500 5.500-85.500" ${pen('#ffd84f', 1.8)}/>${grin(-81.6, 5, 7)}${bright(9, -88, '#a9b4c6', 0.95)}<path d="M-13-82.500L-9.500-81M13-82.500L9.500-81" ${pen('#ff7a2e', 1.6)}/>`
  );
}

const TAN = '#c9955c';

const TAN_DARK = '#a87440';

/** The goat. */
function goat(c) {
  return (
    `<path d="M-17-60Q-25-46-21-29M17-60Q25-46 21-29" ${pen(TAN_DARK, 6)}/><path d="M-17-62Q-22-40-15-24Q0-16 15-24Q22-40 17-62Q0-76-17-62Z" ${ink(TAN)}/><path d="M9-68Q17-46 6-20Q11-21 15-24Q22-40 17-62Q13-66 9-68Z" ${ink(TAN_DARK, 0.6)}/>${sash(c)}` +
    `<path d="M-4-98C-9-104-9-114-16-120C-7-120 1-110 1-99ZM4-98C9-104 9-114 16-120C7-120-1-110-1-99Z" ${ink('#e6dcc6')}/><path d="M-7.500-109L-3.500-111M-5.500-104L-1-106M7.500-109L3.500-111M5.500-104L1-106" ${pen('#bfae8e', 1.5)}/><path d="M-9-91Q-22-97-27-88Q-20-81-9-84ZM9-91Q22-97 27-88Q20-81 9-84Z" ${ink(TAN_DARK)}/><path d="M-11-89.500Q-19-92-23-88M11-89.500Q19-92 23-88" ${pen('#efc0a4', 2.2)}/>` +
    `<path d="M-5-70Q-3-58 0-55Q3-58 5-70Z" ${ink(CREAM)}/><path d="M-11-92Q-12-78-7-71Q0-65 7-71Q12-78 11-92Q8-101 0-101Q-8-101-11-92Z" ${ink(TAN)}/><path d="M-3.500-100Q0-101 3.500-100Q3-88 7.500-79Q8-70 0-67.500Q-8-70-7.500-79Q-3-88-3.500-100Z" ${ink(CREAM)}/><path d="M-2.600-76.500L-1-75M2.600-76.500L1-75" ${pen('#8a5a4a', 1.5)}/>${grin(-73.4, 5, 5.8)}${bright(5.8, -87, TAN_DARK)}`
  );
}

/** Who dances, from the left (a phone has room for the first four): each one's drawing, and the colour of its legs. */
const DANCERS = [
  [goose, BILL],
  [setter, RED_DARK],
  [sheep, FACE],
  [puffin, '#ff7a2e'],
  [goat, TAN_DARK],
];

/** The lamb. */
const LAMB = `<path d="M-6-8Q-15-4-17-14M6-8Q15-4 17-14" ${pen(FACE, 4.6)}/><path d="M-18-17v.1M18-17v.1" ${pen('#17131c', 6)}/><path d="M-11-24Q-20-28-20-39M11-24Q20-28 20-39" ${pen(FACE, 4.4)}/><path d="${puffs(
  [
    [-9, -10, 7],
    [0, -8, 8],
    [9, -10, 7],
    [11, -20, 7],
    [-11, -20, 7],
    [0, -20, 12],
  ]
)}" ${ink(WOOL_SHADE)}/><path d="${puffs(
  [
    [-9, -10, 7],
    [0, -8, 8],
    [9, -10, 7],
    [11, -20, 7],
    [-11, -20, 7],
    [0, -20, 12],
  ],
  1.3,
  -1.2,
  -1.2
)}" ${ink(WOOL)}/>`;

/** Its head. */
const LAMB_HEAD = `<path d="M-7-14Q-19-19-23-11Q-16-5-7-8ZM7-14Q19-19 23-11Q16-5 7-8Z" ${ink(FACE)}/><path d="M-10-14C-11-3-6 2 0 2C6 2 11-3 10-14C9-24-9-24-10-14Z" ${ink(FACE)}/><path d="${puffs(
  [
    [-7, -20, 5],
    [0, -23, 6.5],
    [7, -20, 5],
  ]
)}" ${ink(WOOL)}/>${merry(4.8, -12, 5.6, 9)}`;

const FUR = '#ef7d32';

const FUR_DARK = '#cf5f1f';

const FLUFF = '#ffd94f';

const FLUFF_DARK = '#e8b32c';

/** The gosling. */
const GOSLING = `<path d="M-6-6Q-14-3-16-12M6-6Q14-3 16-12" ${pen(BILL, 4)}/><path d="M-22-17L-17-10L-12-17Q-17-20-22-17ZM22-17L17-10L12-17Q17-20 22-17Z" ${ink(BILL)}/><path d="M-9-24C-18-28-24-36-22-42C-14-40-7-34-5-27ZM9-24C18-28 24-36 22-42C14-40 7-34 5-27Z" ${ink(FLUFF_DARK)}/><path d="M-12-22Q-16-10-9-3Q0 2 9-3Q16-10 12-22Q0-34-12-22Z" ${ink(FLUFF)}/><path d="M6-27Q12-14 4-.500Q7-1.500 9-3Q16-10 12-22Q10-25 6-27Z" ${ink(FLUFF_DARK, 0.6)}/>`;

/** Its head. */
const GOSLING_HEAD = `<path d="M-2-24Q-5-31 0-32Q-1-28 3-30Q1-26 3-23Z" ${ink(FLUFF_DARK)}/><path d="M0 2C-9 2-13-5-13-12C-13-20-8-25 0-25C8-25 13-20 13-12C13-5 9 2 0 2Z" ${ink(FLUFF)}/><path d="${oval(-6, -14, 3.2, 3.8)}${oval(6, -14, 3.2, 3.8)}" ${ink('#ffffff')}/><path d="${ring(-5.6, -13.6, 1.9)}${ring(5.6, -13.6, 1.9)}" ${ink('#17131c')}/><path d="M-6-9Q0-13 6-9Q6.500-7.500 5-6.500H-5Q-6.500-7.500-6-9Z" ${ink(BILL)}/><path d="M-5-6.500H5Q4 .500 0 .500Q-4 .500-5-6.500Z" ${ink('#d9405a')}/><path d="M-4-2.500Q0-4 4-2.500Q2.500 1.500 0 1.500Q-2.500 1.500-4-2.500Z" ${ink('#e8701c')}/>`;

/** The fox cub. */
const CUB = `<path d="M8-8C26-4 34-14 30-26C28-31 24-33 22-36C20-28 18-20 8-16Z" ${ink(FUR)}/><path d="M22-36C24-33 28-31 30-26Q25-28 20-26Q21-31 22-36Z" ${ink(CREAM)}/><path d="M-6-8Q-15-4-17-14M6-8Q15-4 17-14" ${pen(FUR_DARK, 5)}/><path d="M-17.500-17v.1M17.500-17v.1" ${pen('#4a2a20', 6)}/><path d="M-10-24Q-19-28-19-39M10-24Q19-28 19-39" ${pen(FUR_DARK, 5)}/><path d="M-19-41v.1M19-41v.1" ${pen('#4a2a20', 5.4)}/><path d="M-11-28Q-16-12-10-3Q0 2 10-3Q16-12 11-28Q0-34-11-28Z" ${ink(FUR)}/><path d="M-6-28Q-9-14-5-4Q0-2 5-4Q9-14 6-28Z" ${ink(CREAM)}/>`;

/** Its head. */
const CUB_HEAD = `<path d="M-13-16L-15-33L-2-22ZM13-16L15-33L2-22Z" ${ink(FUR_DARK)}/><path d="M-11-19L-12-27L-5-22ZM11-19L12-27L5-22Z" ${ink('#3a2430')}/><path d="M0 2C-5 2-16-6-16-14C-16-23-8-25 0-25C8-25 16-23 16-14C16-6 5 2 0 2Z" ${ink(FUR)}/><path d="M0 2C-5 2-16-6-16-13C-10-15-4-11 0-5C4-11 10-15 16-13C16-6 5 2 0 2Z" ${ink(CREAM)}/><path d="${oval(-6, -14, 3.2, 3.8)}${oval(6, -14, 3.2, 3.8)}" ${ink('#ffffff')}/><path d="${ring(-5.6, -13.6, 1.9)}${ring(5.6, -13.6, 1.9)}" ${ink('#17131c')}/><path d="M-3-7.500Q0-9.500 3-7.500Q2-5 0-5Q-2-5-3-7.500Z" ${ink(DARK)}/><path d="M-4-4H4Q3.500 1.500 0 1.500Q-3.500 1.500-4-4Z" ${ink('#e8606c')}/>`;

/** Who slides, in this order: all but the head, the head and how far up it is, and the colour of its shoulders. */
const SLIDERS = [
  [GOSLING, GOSLING_HEAD, 27, FLUFF],
  [LAMB, LAMB_HEAD, 29, WOOL],
  [CUB, CUB_HEAD, 29, FUR],
];

/**
 * Two legs of somebody who sits: the thighs come towards us, the knees are over the wall's edge, and below them the
 * legs hang down, `long` from the wall, in boots. c: the trousers' colour, x: how far apart the knees are (each from
 * the middle). They go over the coat.
 */
function dangling(c, x = 10, long = 22) {
  // (their shade on the wall)
  return (
    `<path d="M${5 - x} 4L${4 - x} ${long + 8}M${5 + x} 4L${6 + x} ${long + 8}" ${pen('#16201c', 11, 0.3)}/>` +
    [-1, 1]
      .map(
        (s) =>
          // (the leg, with the shade of the knee on it; the boot, seen from its toe; then the thigh and the knee)
          `<g transform="scale(${s} 1)"><path d="M${x} 2L${x + 1} ${long}" ${pen(c, 9)}/><path d="M${x - 4.5} 4h9v5q-4.500 3-9 0Z" ${ink('#10141c', 0.3)}/>` +
          `<path d="M${x - 4.5} ${long - 4}H${x + 6.5}L${x + 8} ${long + 3}Q${x + 10} ${long + 11} ${x + 2} ${long + 11}Q${x - 6} ${long + 11} ${x - 4.5} ${long + 3}Z" ${ink(DARK)}/><path d="M${x - 2} ${long + 7}q4 2.500 7.500 0" ${pen('#6b6472', 1.6, 0.8)}/>` +
          `<path d="M${x - 9.5}-9Q${x - 8.5}-13 ${x - 2}-12.500Q${x + 6}-12 ${x + 7.5}-2Q${x + 8} 6.500 ${x} 6.500Q${x - 7.5} 6.500 ${x - 8}-1Z" ${ink(c)}/><path d="M${x - 5}-7Q${x + 2}-10 ${x + 4}-2" ${pen('#ffffff', 2, 0.16)}/></g>`
      )
      .join('')
  );
}

/** A closed eye at (x, y): somebody who's listening. */
function shut(x, y, w = 4) {
  return `<path d="M${x - w} ${y}Q${x} ${fx(y + w * 1.1)} ${x + w} ${y}" ${pen(DARK, 2)}/>`;
}

/** An open eye at (x, y), `q` its size, its pupil off the middle by (dx, dy). */
function open(x, y, q = 1, dx = 0, dy = 0) {
  return `<path d="${oval(x, y, 3.4 * q, 4 * q)}" ${ink('#ffffff')}/><path d="${ring(x + dx, y + dy, 2.2 * q)}" ${ink(DARK)}/><path d="${ring(x + dx - 0.8, y + dy - 0.9, 0.7 * q)}" ${ink('#ffffff')}/>`;
}

/** The fox's fiddle, where his chin rests at (0, 0) and its neck to the right. */
const FIDDLE = `<path d="M22-2L46-1.500V1.500L22 2Z" ${ink('#3a2016')}/><path d="M45-3Q51-4 51 0Q51 3 47 2.500L44 2Z" ${ink('#6b341a')}/><path d="M0 0C-1-9 8-10 11-7Q13-5 15-7C19-9 25-7 25 0C25 7 19 9 15 7Q13 5 11 7C8 10-1 9 0 0Z" ${ink('#a8481f')}/><path d="M2-1C2-7 8-7.500 11-5Q13-3.500 15-5C19-7 23-5 23.500-1Z" ${ink('#d2703a')}/><path d="M6 0L46 0" ${pen('#ffe9c0', 0.9)}/><path d="M9-3v6M17-3v6" ${pen('#3a2016', 1)}/>`;

/** The fox who plays it, without his head and his bow arm. */
function fox() {
  return (
    `<path d="M-10-6C-40 4-60-14-52-40C-50-50-44-56-40-60C-36-44-30-30-8-22Z" ${ink(FUR)}/><path d="M-40-60C-44-56-52-48-53-34Q-46-42-36-42Q-39-50-40-60Z" ${ink(CREAM)}/>` +
    `<path d="M-17-49Q-21-20-16 0H16Q21-20 17-49Q0-60-17-49Z" ${ink('#168a4c')}/><path d="M4-55Q14-24 6 0H16Q21-20 17-49Q11-53 4-55Z" ${ink('#0f6b3a')}/><path d="M-9-54L0-34L9-54Z" ${ink(CREAM)}/><path d="M0-27h.1M0-18h.1M0-9h.1" ${pen(GOLD, 3)}/>${dangling('#3f4d68')}<path d="M15-46Q35-30 39-34L41-40" ${pen(CREAM, 9)}/>`
  );
}

/** His head in its flat cap, on the fiddle, with the fiddle and the hand that holds it. */
function foxHead() {
  return (
    `<g transform="rotate(11 0 -70)"><path d="M-19-88L-19-113L-4-98ZM19-88L19-113L4-98Z" ${ink(FUR_DARK)}/><path d="M-16-93L-16-105L-8-97ZM16-93L16-105L8-97Z" ${ink('#3a2430')}/><path d="M0-58C-7-58-22-73-22-86C-22-98-11-102 0-102C11-102 22-98 22-86C22-73 7-58 0-58Z" ${ink(FUR)}/><path d="M0-58C-7-58-22-73-22-84C-14-87-6-82 0-71C6-82 14-87 22-84C22-73 7-58 0-58Z" ${ink(CREAM)}/><path d="M-3.600-63Q0-66 3.600-63Q2-59 0-59Q-2-59-3.600-63Z" ${ink(DARK)}/>${shut(-9.5, -83)}${shut(9.5, -83)}` +
    `<path d="M-22-93Q-20-111 0-111Q21-111 22-94Q0-102-22-93Z" ${ink('#7d6a4f')}/><path d="M-22-93Q0-103 22-94Q22-90 17-91Q0-97-17-90Q-23-89-22-93Z" ${ink('#5f4f3a')}/><path d="M-12-107Q-9-102-9-99M2-111Q3-105 2-101M14-107Q13-102 12-99" ${pen('#978264', 1.4)}/></g>` +
    `<g transform="translate(5 -61) rotate(24)">${FIDDLE}</g><path d="${ring(41, -43, 5)}" ${ink(FUR_DARK)}/>`
  );
}

/** His other arm, lifted out to the side: down to the elbow, at (-29, -37)... */
const FOX_ARM = `<path d="M-14-46L-29-37" ${pen(CREAM, 9)}/>`;

/** ...from the elbow, at (0, 0) here, to the hand... */
const FOREARM = `<path d="M0 0L36 9.500" ${pen(CREAM, 8.5)}/><path d="M-2.500 3.500Q2 6 8 6.500" ${pen('#dcc9ae', 1.5)}/>`;

/** ...and the hand, at (0, 0), with the bow. */
const BOW_HAND = `<path d="M-3 6L25-59" ${pen('#6b341a', 2.2)}/><path d="M0 4L26.500-57" ${pen('#fff7e6', 1.2)}/><path d="${ring(0, 0, 5)}" ${ink(FUR_DARK)}/>`;

const HARE = '#b98a5e';

const HARE_DARK = '#99683f';

/** The hare's ears: one up, one that flops. */
const HARE_EARS = `<path d="M-10-86C-23-102-23-128-14-133C-4-128-2-104-3-88Z" ${ink(HARE)}/><path d="M-10-92C-17-104-17-120-13.500-125C-8-119-7-104-7-92Z" ${ink('#f0b9a4')}/><path d="M3-88C3-106 8-120 17-122C27-123 34-113 35-104C28-109 20-104 11-86Z" ${ink(HARE_DARK)}/><path d="M8-93C10-106 14-114 19-114C23-113 26-111 28-109C21-108 14-100 11-92Z" ${ink('#f0b9a4')}/>`;

/** The hare from the neck down. */
function hare() {
  return `<path d="M-16-46Q-20-20-15 0H15Q20-20 16-46Q0-57-16-46Z" ${ink('#f08a2c')}/><path d="M5-52Q13-24 6 0H15Q20-20 16-46Q11-50 5-52Z" ${ink('#c9671a')}/><path d="M-8-51L0-33L8-51Z" ${ink(CREAM)}/><path d="M0-15h.1" ${pen('#fff0b8', 3)}/>${dangling('#6e5337')}`;
}

/** Its head, and the tin whistle it plays. */
function hareHead() {
  return (
    `<path d="M0-54C-9-54-16-64-16-76C-16-88-9-94 0-94C9-94 16-88 16-76C16-64 9-54 0-54Z" ${ink(HARE)}/><path d="M6-93Q13-76 4-54.500Q16-60 16-76C16-86 12-92 6-93Z" ${ink(HARE_DARK, 0.55)}/><path d="${ring(-4.5, -63, 6)}${ring(4.5, -63, 6)}" ${ink('#f8e6d0')}/><path d="M-3-69.500Q0-71.500 3-69.500Q1.500-66 0-66Q-1.500-66-3-69.500Z" ${ink('#7a3f3a')}/>${open(-8.5, -78, 1.05, 0.3, -0.6)}${open(8.5, -78, 1.05, -0.3, -0.6)}<path d="M-13-85Q-9-88-6-86M13-85Q9-88 6-86" ${pen(HARE_DARK, 1.8)}/>` +
    `<path d="M0-60L3-24" ${pen('#1c7a48', 5)}/><path d="M.500-52L3-24" ${pen('#f4c64a', 4.2)}/><path d="M1-46v.1M1.500-41v.1M2-36v.1M2.500-31v.1" ${pen('#7a5210', 1.6)}/><path d="M-15-42Q-24-24-4-42M15-42Q26-20 7-34" ${pen(CREAM, 8)}/><path d="${ring(-2, -44, 4.8)}${ring(5, -35, 4.8)}" ${ink(HARE_DARK)}/>`
  );
}

/** A star with n points about (cx, cy), rx by ry, its dents `deep` of the way in: a hedgehog's back. */
function spines(cx, cy, rx, ry, n, deep) {
  let d = '';
  for (let i = 0; i < n * 2; i++) {
    const a = (i / n) * Math.PI - Math.PI / 2;
    const k = i % 2 ? 1 - deep : 1;
    d += `${i ? 'L' : 'M'}${fx(cx + Math.cos(a) * rx * k)} ${fx(cy + Math.sin(a) * ry * k)}`;
  }
  return `${d}Z`;
}

/** The hedgehog, with her glasses on, without her arms. */
function hedgehog() {
  return (
    `<path d="${spines(0, -50, 32, 40, 25, 0.17)}" ${ink('#5b4033')}/><path d="${spines(-1, -51, 27, 34, 21, 0.17)}" ${ink('#7a5843')}/><path d="M-17-38Q-21-16-15 0H15Q21-16 17-38Q0-48-17-38Z" ${ink('#e2a92f')}/><path d="M-8-43L0-28L8-43Z" ${ink(CREAM)}/>${dangling('#a8805c', 9.5, 14)}` +
    `<path d="${ring(-14, -74, 5.5)}${ring(14, -74, 5.5)}" ${ink('#8a6248')}/><path d="${ring(-14, -74, 3)}${ring(14, -74, 3)}" ${ink('#e8b39a')}/><path d="M0-42C-10-42-18-50-18-61C-18-72-9-77 0-73C9-77 18-72 18-61C18-50 10-42 0-42Z" ${ink('#f3d8b4')}/><path d="M-6-52Q0-60 6-52Q4-46 0-46Q-4-46-6-52Z" ${ink('#e2bd92')}/><path d="${ring(0, -54, 3.6)}" ${ink(DARK)}/><path d="M-4-47.500Q0-44.500 4-47.500" ${pen('#7a4a3a', 1.5)}/>${open(-8, -63, 0.95, 0.4, 0.6)}${open(8, -63, 0.95, -0.4, 0.6)}<path d="${ring(-8, -63, 5.6)}${ring(8, -63, 5.6)}M-2.400-63h4.800" ${pen('#c8871d', 1.4)}/>`
  );
}

/** The folds of her concertina, which go in and out. */
const BELLOWS = `<path d="M-15-34L-12-31L-9-34L-6-31L-3-34L0-31L3-34L6-31L9-34L12-31L15-34V-14L12-17L9-14L6-17L3-14L0-17L-3-14L-6-17L-9-14L-12-17L-15-14Z" ${ink('#b5302f')}/><path d="M-12-31V-17M-6-31V-17M0-31V-17M6-31V-17M12-31V-17" ${pen('#7a1c22', 1.6)}/><path d="M-9-33V-15M-3-33V-15M3-33V-15M9-33V-15" ${pen('#f4c64a', 1)}/>`;

/** One end of it, and the arm that pulls: s is -1 for the left one, 1 for the right one. */
function pulling(s) {
  return `<path d="M${s * 17}-34Q${s * 30}-20 ${s * 21}-20" ${pen('#f3d8b4', 7)}/><path d="M${s * 14}-36H${s * 20}V-12H${s * 14}Z" ${ink('#5a2f1c')}/><path d="M${s * 17}-32V-16" ${pen('#f4c64a', 1.6)}/><path d="${ring(s * 21, -24, 5)}" ${ink('#e2bd92')}/>`;
}

const COAL = '#2e2833';

/** The badger from the neck down. */
function badger() {
  return `<path d="M-22-50Q-28-20-20 0H20Q28-20 22-50Q0-64-22-50Z" ${ink('#7d3b33')}/><path d="M6-58Q18-26 9 0H20Q28-20 22-50Q15-55 6-58Z" ${ink('#5f2a28')}/><path d="M-10-56L0-34L10-56Z" ${ink(CREAM)}/>${dangling('#4a4150', 12)}<path d="M20-50Q34-40 32-26" ${pen(CREAM, 10)}/>`;
}

/** His head. */
function badgerHead() {
  return `<path d="${ring(-19, -92, 6)}${ring(19, -92, 6)}" ${ink(COAL)}/><path d="${ring(-19, -92, 3)}${ring(19, -92, 3)}" ${ink('#f7f2f7')}/><path d="M0-54C-8-54-22-68-22-82C-22-96-11-102 0-102C11-102 22-96 22-82C22-68 8-54 0-54Z" ${ink('#f7f2f7')}/><path d="M-7-101C-14-99-22-93-22-82C-22-74-16-65-9-59C-8-68-7-84-7-101ZM7-101C14-99 22-93 22-82C22-74 16-65 9-59C8-68 7-84 7-101Z" ${ink(COAL)}/><path d="M0-54C-5-54-11-59-10-65Q0-70 10-65C11-59 5-54 0-54Z" ${ink('#ffffff')}/><path d="M-4-66Q0-69 4-66Q3-61 0-61Q-3-61-4-66Z" ${ink(DARK)}/><path d="M-4-57.500Q0-55 4-57.500" ${pen('#6a5a68', 1.4)}/>${open(-12, -80, 1, 0.8, 0.8)}${open(12, -80, 1, -0.4, 0.8)}`;
}

/** His drum, a bodhrán, with a shamrock on its skin. */
const DRUM = `<path d="${ring(20, -32, 24)}" ${ink('#5f3517')}/><path d="${ring(20, -32, 21.5)}" ${ink('#a86a34')}/><path d="${ring(20, -32, 19.5)}" ${ink('#f8e8c6')}/><path d="M20-51.500A19.500 19.500 0 0 1 20-12.500A24 24 0 0 0 20-51.500Z" ${ink('#e2c894')}/><g transform="translate(20 -30) scale(.95)">${shamrock('#49b56a', '#2a8a4c')}</g>`;

/** The arm that beats it, from the elbow, with its little stick. */
const BEATER = `<path d="M-24-24L2-34" ${pen(CREAM, 9.5)}/><path d="M2-44L10-24" ${pen('#6b341a', 3.6)}/><path d="${ring(2, -44, 2.8)}${ring(10, -24, 2.8)}" ${ink('#8a4a22')}/><path d="${ring(5, -34, 5.4)}" ${ink(COAL)}/>`;

/** Its upper half. */
const BADGER_ARM = `<path d="M-21-48Q-33-34-25-24" ${pen(CREAM, 10)}/>`;

/** A coin lying down about (x, y), `q` its size. */
const coin = (x, y, q = 1) =>
  `<g transform="translate(${x} ${y}) scale(${q})"><path d="${oval(0, 1.6, 7, 3.4)}" ${ink('#b5760f')}/><path d="${oval(0, 0, 7, 3.4)}" ${ink('#ffd451')}/><path d="${oval(-0.6, -0.4, 4.6, 1.9)}" ${ink('#fff0a6')}/></g>`;

/** The heap in the pot, whose feet are on y = 0. */
const heap = () =>
  `<path d="M-27-41Q0-66 27-41Z" ${ink('#e09a18')}/>${[
    [-15, -46],
    [13, -47],
    [-5, -53],
    [6, -55, 0.9],
    [-20, -42],
    [21, -42],
    [0, -46],
    [-10, -42],
    [11, -41],
  ]
    .map(([x, y, q]) => coin(x, y, q))
    .join('')}`;

/** The pot in front of it. */
const pot = () =>
  `<path d="M-17-5L-20 1M17-5L20 1" ${pen('#1b1a22', 6)}/><path d="M-29-41C-36-20-26-2-10-1H10C26-2 36-20 29-41Z" ${ink('#33333f')}/><path d="M12-41C16-20 12-6 4-1H10C26-2 36-20 29-41Z" ${ink('#1f1f29')}/><path d="M-24-32C-27-20-23-10-17-7" ${pen('#6d7086', 3)}/><path d="M-31-44H31Q33-41 31-38H-31Q-33-41-31-44Z" ${ink('#474859')}/><path d="M-30-43.500H8" ${pen('#8a8da6', 1.4)}/><path d="M-31-36q-7 3-4 9M31-36q7 3 4 9" ${pen('#1b1a22', 3)}/><g transform="translate(-2 -19) scale(.8)">${shamrock('#46c56d', STEM)}</g>`;

/** A coin on its edge about (0, 0), 20 across, for the ones that fly. */
const FLYING = `<circle r="10" ${ink('#b5760f')}/><circle cx="-.6" cy="-.6" r="9" ${ink('#ffd451')}/><circle cx="-.6" cy="-.6" r="6.6" ${pen('#e0a11c', 1.3)}/><g transform="translate(-.6 1.200) scale(.36)">${shamrock('#c98a12', '#c98a12')}</g><path d="M-7-3Q-5.500-7-1.500-8" ${pen('#fff6c8', 1.7)}/>`;

/** A whitewashed cottage under thatch, its door at (0, 0), 140 wide and 78 high. */
const cottage = () =>
  `<path d="M-62 0V-36H62V0Z" ${ink('#fbf6ea')}/><path d="M18-36H62V0H40Q30-20 18-36Z" ${ink('#dcd6d6')}/><path d="M-62 0H62V-3H-62Z" ${ink('#8f9a94')}/><path d="M-52-62h11v-14h-11ZM41-62h11v-14h-11Z" ${ink('#e8e2da')}/><path d="M-53-77h13v4h-13ZM40-77h13v4h-13Z" ${ink('#b8aea4')}/>` +
  `<path d="M-70-32Q-66-37-54-64Q0-70 54-64Q66-37 70-32Q35-29 0-31Q-35-29-70-32Z" ${ink('#d9a441')}/><path d="M-70-32Q-35-29 0-31Q35-29 70-32L68-37Q35-34 0-36Q-35-34-68-37Z" ${ink('#a8752a')}/><path d="M-54-64Q0-70 54-64L52-60Q0-66-52-60Z" ${ink('#f0c462')}/><path d="M-44-58L-54-38M-30-60L-36-38M-15-62L-18-38M0-62V-38M15-62L18-38M30-60L36-38M44-58L54-38" ${pen('#b98330', 1.4, 0.8)}/>` +
  `<path d="M-9 0V-28H9V0Z" ${ink('#127a45')}/><path d="M-9-14H9M0-28V0" ${pen('#0a5a31', 1.4)}/><path d="M-11-30H11V-27H-11Z" ${ink('#c9c0b4')}/><path d="M-6-25H6V-16H-6Z" ${ink('#ffdf8a')}/>` +
  [-36, 36]
    .map(
      (x) =>
        // (a window, its frame, and a box of flowers)
        `<path d="M${x - 9}-26H${x + 9}V-11H${x - 9}Z" ${ink('#127a45')}/><path d="M${x - 7}-24H${x + 7}V-13H${x - 7}Z" ${ink('#ffdf8a')}/><path d="M${x}-24V-13M${x - 7}-18.500H${x + 7}" ${pen('#127a45', 1.6)}/><path d="${[-6, -2, 2, 6].map((k) => ring(x + k, -9.5, 2.6)).join('')}" ${ink('#ff8a3c')}/><path d="M${x - 9}-10H${x + 9}V-7H${x - 9}Z" ${ink('#7a4a24')}/>`
    )
    .join('');

/** A round tower with its pointed cap, its foot on y = 0, 118 high. */
const TOWER = `<path d="M-13 0L-9-92H9L13 0Z" ${ink('#a9b0a6')}/><path d="M2-92H9L13 0H4Z" ${ink('#7f8a86')}/><path d="M-12-92Q0-96 12-92L0-118Z" ${ink('#8d968e')}/><path d="M2-93.500Q8-93 12-92L0-118Z" ${ink('#66716f')}/><path d="M-3-62h5v9h-5ZM-3-84h5v7h-5ZM-3-28q2.500-4 5 0v10h-5Z" ${ink('#3a4648')}/>`;

// LETTERSPHERE in ogham: for each letter how many strokes it has, and which way they go from the
// stone's edge (r right, l left, x right across it, v a short one on it, p two that cross: a later sign)
const OGHAM = [
  [2, 'r'],
  [4, 'v'],
  [3, 'l'],
  [3, 'l'],
  [4, 'v'],
  [5, 'x'],
  [4, 'r'],
  [1, 'p'],
  [1, 'l'],
  [4, 'v'],
  [5, 'x'],
  [4, 'v'],
];

/** The standing stone, its foot on y = 0, 40 wide and 130 high, with the letters cut along its edge from the foot up. */
function oghamStone() {
  let cuts = '';
  let y = -10;
  for (const [n, way] of OGHAM) {
    for (let i = 0; i < n; i++) {
      // (the edge leans a little)
      const x = 3 + y * 0.035;
      if (way === 'r') cuts += `M${fx(x)} ${fx(y)}h9`;
      if (way === 'l') cuts += `M${fx(x)} ${fx(y)}h-9`;
      if (way === 'x') cuts += `M${fx(x - 7)} ${fx(y + 1.6)}l14-3.2`;
      if (way === 'v') cuts += `M${fx(x - 2)} ${fx(y)}h4`;
      if (way === 'p') cuts += `M${fx(x)} ${fx(y + 1)}l9-3.4M${fx(x)} ${fx(y - 2.4)}l9 3.4`;
      y -= 2.2;
    }
    y -= 2;
  }
  return `<path d="M-19 2Q-21-60-14-112Q-9-129 1-130Q13-126 16-104Q21-50 19 2Z" ${ink('#8b9691')}/><path d="M3 2Q2-60-1-130Q13-126 16-104Q21-50 19 2Z" ${ink('#6b7775')}/><path d="M-14-112Q-9-129 1-130L0-120Q-8-118-11-100Z" ${ink('#a9b3aa')}/><path d="M3 0Q2-60-1-128" ${pen('#4c5756', 0.9)}/><path d="${cuts}" ${pen('#35403f', 1.15)}/><path d="${oval(-13, -34, 4, 7)}${oval(-14, -58, 2.6, 4)}${oval(13, -20, 4, 5)}" ${ink('#6d9a5a', 0.75)}/>`;
}

/**
 * Fields on a hillside, in many greens with stone walls between them. top(x) is the hill's edge, `y1` how far
 * down they go; cols and rows: how many. The nearer ones are bigger.
 */
function fields(r, W, top, y1, cols, rows, greens, wall) {
  const past = W * 0.08;
  // the corners, a little out of line
  const at = Array.from({ length: rows + 1 }, (_, j) =>
    Array.from({ length: cols + 1 }, (_, i) => {
      // (one of them: further apart the nearer they are)
      const v = (j / rows) ** 1.35;
      const slant = (i / cols - 0.5) * v * W * 0.35;
      const x = -past + ((W + past * 2) * (i + (j && j < rows ? between(r, -0.22, 0.22) : 0))) / cols + slant;
      const y0 = top(x);
      return [x, y0 + (y1 - y0) * (v + (j && j < rows ? between(r, -0.04, 0.04) : 0))];
    })
  );
  let h = '';
  let walls = '';
  const colours = shuffled(
    r,
    Array.from({ length: cols * rows }, (_, i) => greens[i % greens.length])
  );
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const c = colours[j * cols + i];
      const quad = [at[j][i], at[j][i + 1], at[j + 1][i + 1], at[j + 1][i]];
      h += poly(quad, `fill:${c};stroke:${c};stroke-width:1`);
      /** A corner as path data. */
      const say = (p) => p.map(fx).join(' ');
      if (i) walls += `M${say(at[j][i])}L${say(at[j + 1][i])}`;
      if (j) walls += `M${say(at[j][i])}L${say(at[j][i + 1])}`;
    }
  return `${h}<path d="${walls}" ${pen('#2c5a3c', wall * 1.5, 0.55)}/><path d="${walls}" style="fill:none;stroke:#cdd2c2;stroke-width:${fx(wall)};stroke-linecap:round;stroke-dasharray:${fx(wall * 0.7)} ${fx(wall * 1.25)}"/>`;
}

/** A headland that comes in from the left as far as x, its top at y and its foot at `foot`: grass, and a sheer face in layers. `haze`: how far off it is (0 to 1). */
function headland(r, x, y, foot, M, haze) {
  const high = foot - y;
  // its face, from the top down: in and out at every layer of rock
  const face = [[x, y]];
  for (let i = 1; i <= 7; i++)
    face.push([x + M * (0.004 * i + between(r, -0.008, 0.008)), y + (high * i) / 7]);
  const down = face.map((p) => `L${p.map(fx).join(' ')}`).join('');
  const top = `M-4 ${fx(y - high * 0.16)}Q${fx(x * 0.45)} ${fx(y - high * 0.2)} ${fx(x)} ${fx(y)}`;
  let h = `<path d="${top}${down}H-4Z" ${paint('emerald-jig-cliff')}/>`;
  let layers = '';
  for (let i = 1; i < 6; i++) {
    const [a, b] = face[i];
    layers += `M-4 ${fx(b - high * 0.05)}L${fx(a * 0.4)} ${fx(b - high * 0.02)}L${fx(a)} ${fx(b)}`;
  }
  let cracks = '';
  for (let i = 0; i < 9; i++) {
    const [a, b] = [x * between(r, 0.04, 0.97), y + high * between(r, 0.08, 0.5)];
    cracks += `M${fx(a)} ${fx(b)}l${fx(M * 0.004)} ${fx(high * between(r, 0.2, 0.42))}`;
  }
  h += `<path d="${layers}" ${pen('#8b9a8c', Math.max(0.8, high * 0.03), 0.6)}/><path d="${cracks}" ${pen('#33494b', Math.max(0.8, high * 0.03), 0.7)}/>`;
  h += `<path d="${top}L${fx(x - M * 0.004)} ${fx(y + high * 0.1)}Q${fx(x * 0.6)} ${fx(y + high * 0.02)} ${fx(x * 0.3)} ${fx(y + high * 0.05)}T-4 ${fx(y + high * 0.03)}Z" ${ink('#69ab55')}/><path d="M-4 ${fx(foot)}H${fx(x + M * 0.05)}" ${pen('#e9f4dc', 1.4, 0.7)}/>`;
  return haze ? `${h}<path d="${top}${down}H-4Z" ${ink('#8fbcb4', haze)}/>` : h;
}

/** A hill filled to y1 below its edge top(x): its shape as path data. */
function hillShape(W, top, y1) {
  let d = `M${fx(-W * 0.1)} ${fx(y1)}`;
  for (let i = 0; i <= 40; i++) {
    const x = W * (-0.1 + (1.2 * i) / 40);
    d += `L${fx(x)} ${fx(top(x))}`;
  }
  return `${d}L${fx(W * 1.1)} ${fx(y1)}Z`;
}

/** A dry stone wall right across the window, from `top` to `foot`, its stones about `size` high. */
function dryWall(r, W, top, foot, size) {
  let h = `<path d="M0 ${fx(top + size * 0.3)}H${fx(W)}V${fx(foot)}H0Z" ${ink('#37453f')}/>`;
  const greys = ['#8f9a92', '#7d8982', '#9ea89d', '#6f7c77', '#88948a'];
  const lots = greys.map(() => '');
  let light = '';
  for (let y = top, row = 0; y < foot; row++) {
    const tall = size * (row ? between(r, 0.85, 1.15) : 0.62);
    for (let x = -between(r, 0, size * 2); x < W;) {
      const w = size * (row ? between(r, 1.1, 2.5) : between(r, 2.4, 4.2));
      const [x0, x1, y0, y1] = [
        x + size * 0.07,
        x + w - size * 0.07,
        y + size * 0.06,
        y + tall - size * 0.06,
      ];
      const [a, b] = [size * between(r, 0.12, 0.3), size * between(r, 0.12, 0.3)];
      lots[Math.floor(r() * greys.length)] +=
        `M${fx(x0 + a)} ${fx(y0)}L${fx(x1 - b)} ${fx(y0 + size * between(r, -0.04, 0.06))}Q${fx(x1)} ${fx(y0)} ${fx(x1)} ${fx(y0 + b)}V${fx(y1 - a)}Q${fx(x1)} ${fx(y1)} ${fx(x1 - a)} ${fx(y1)}H${fx(x0 + b)}Q${fx(x0)} ${fx(y1)} ${fx(x0)} ${fx(y1 - b)}V${fx(y0 + a)}Q${fx(x0)} ${fx(y0)} ${fx(x0 + a)} ${fx(y0)}Z`;
      light += `M${fx(x0 + a)} ${fx(y0 + size * 0.07)}H${fx(x1 - b)}`;
      x += w;
    }
    y += tall;
  }
  h += lots.map((d, i) => `<path d="${d}" ${ink(greys[i])}/>`).join('');
  return `${h}<path d="${light}" ${pen('#c9d1c4', size * 0.07, 0.6)}/>`;
}

/** Bunting between (x0, y) and (x1, y), sagging by `sag`: n little flags in green, white and orange, each `q` across. */
function bunting(x0, x1, y, sag, n, q) {
  let h = '';
  /** The place `t` of the way along the string. */
  const on = (t) => [x0 + (x1 - x0) * t, y + sag * 4 * t * (1 - t)];
  for (let i = 0; i < n; i++) {
    const [a, b] = [on((i + 0.12) / n), on((i + 0.88) / n)];
    const tip = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + q * 1.15];
    h += poly([a, b, tip], `fill:${['#1fb068', '#fffaf0', '#ff9436'][i % 3]}`);
  }
  return `${h}<path d="M${fx(x0)} ${fx(y)}Q${fx((x0 + x1) / 2)} ${fx(y + sag * 2)} ${fx(x1)} ${fx(y)}" ${pen('#efe6cf', Math.max(1, q * 0.09))}/>`;
}

/** A gorse bush in flower, its foot at (x, y), `q` px wide. */
function gorse(r, x, y, q) {
  let [dark, green, gold] = ['', '', ''];
  /** How high it is `u` of its width from the middle. */
  const top = (u) => q * 0.5 * Math.sqrt(Math.max(0, 1 - (u / 0.52) ** 2));
  for (let i = 0; i < 24; i++) {
    // (from side to side, three high)
    const u = -0.4 + (0.8 * (i + between(r, -0.3, 0.3))) / 23;
    const [cx, cy] = [x + u * q, y - top(u) * [0.3, 0.62, 0.86][i % 3]];
    dark += ring(cx, cy + q * 0.02, q * 0.1);
    green += ring(cx - q * 0.015, cy - q * 0.02, q * 0.075);
  }
  for (let i = 0; i < 64; i++) {
    const u = between(r, -0.46, 0.46);
    gold += ring(x + u * q, y - top(u) * between(r, 0.2, 1.06), q * between(r, 0.013, 0.026));
  }
  return `<path d="${dark}" ${ink('#1d5a34')}/><path d="${green}" ${ink('#2f7d42')}/><path d="${gold}" ${ink('#ffd23f')}/>`;
}

/** Rainbow colours, from the outside in. */
const BOW = ['#ff5a5f', '#ff9d3c', '#ffe05a', '#5fd672', '#45b9f0', '#6b7df0', '#a56be0'];

/**
 * The rainbow about (x, y): its outer edge at R and all of it `w` wide, `o` how solid; `id`: its gradient's
 * name. `back`: with its colours the other way round, as a second one has them. `fade`: over how many
 * px its left end, which is far off, gets fainter towards the ground (0: not at all). It's one ring, whose bands
 * run into each other just a little: rings of their own would show lines where they meet.
 */
function rainbow(id, x, y, R, w, o, back = false, fade = 0) {
  const inner = R - w;
  const stops = BOW.map((_, i) => {
    // (from the inside out)
    const c = BOW[back ? i : 6 - i];
    /** Where it is at `k` of the way through this band, as a part of R. */
    const at = (k) => fx(((inner + (w * (i + k)) / 7) / R) * 1000) / 1000;
    return `<stop offset="${at(0.16)}" stop-color="${c}"/><stop offset="${at(0.84)}" stop-color="${c}"/>`;
  });
  const mask = fade
    ? `<linearGradient id="${id}-far" gradientUnits="userSpaceOnUse" x1="0" y1="${fx(y - fade)}" x2="0" y2="${fx(y)}"><stop offset="0" stop-color="#fff"/><stop offset=".72" stop-color="#000"/></linearGradient><mask id="${id}-end" maskUnits="userSpaceOnUse" x="${fx(x - R - 2)}" y="${fx(y - R - 2)}" width="${fx(R * 2 + 4)}" height="${fx(R + 4)}"><path d="M${fx(x - R - 2)} ${fx(y - R - 2)}H${fx(x)}V${fx(y + 2)}H${fx(x - R - 2)}Z" style="fill:url(#${id}-far)"/><path d="M${fx(x)} ${fx(y - R - 2)}H${fx(x + R + 2)}V${fx(y + 2)}H${fx(x)}Z" style="fill:#fff"/></mask>`
    : '';
  return `${mask}<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${fx(x)}" cy="${fx(y)}" r="${fx(R)}">${stops.join('')}</radialGradient><path d="M${fx(x - R)} ${fx(y)}A${fx(R)} ${fx(R)} 0 0 1 ${fx(x + R)} ${fx(y)}H${fx(x + inner)}A${fx(inner)} ${fx(inner)} 0 0 0 ${fx(x - inner)} ${fx(y)}Z" style="fill:url(#${id});fill-opacity:${o}${fade ? `;mask:url(#${id}-end)` : ''}"/>`;
}

/** A cloud about (0, 0), 100 wide. */
const CLOUD = [
  [-31, 1, 14],
  [-15, -9, 19],
  [7, -13, 22],
  [27, -3, 17],
  [39, 6, 9],
  [-41, 7, 8],
];

/** That cloud, drawn in two colours: its body (`c`) and the shade under it. */
const cloud = (c, shade) => {
  const foot = 'M-42-2H40Q48-2 48 6.500T40 15H-42Q-50 15-50 6.500T-42-2Z';
  return `<path d="${puffs(CLOUD)}${foot}" ${ink(shade)}/><g transform="translate(-1.200 -3.500) scale(.97 .94)"><path d="${puffs(CLOUD)}${foot}" ${ink(c)}/></g>`;
};

/** The gradients the scene is painted with. */
const PAINT = () =>
  lin('emerald-jig-sea', [
    [0, '#8fc7c4'],
    [1, '#2f7f8d'],
  ]) +
  lin('emerald-jig-cliff', [
    [0, '#5d6f68'],
    [0.7, '#46605f'],
    [1, '#3b6a70'],
  ]) +
  rad('emerald-jig-puff', [
    [0, '#eef5ec', 0.75],
    [0.5, '#eef5ec', 0.4],
    [1, '#eef5ec', 0],
  ]) +
  lin('emerald-jig-near', [
    [0, '#5cb44f'],
    [0.16, '#3f9a48'],
    [0.5, '#24703c'],
    [1, '#134a2c'],
  ]) +
  lin('emerald-jig-lane', [
    [0, '#e2c99a'],
    [1, '#a98a5e'],
  ]) +
  lin('emerald-jig-deck', [
    [0, '#e3b06e'],
    [1, '#b97f42'],
  ]) +
  rad('emerald-jig-shade', [
    [0, '#0a2a18', 0.6],
    [0.6, '#0a2a18', 0.3],
    [1, '#0a2a18', 0],
  ]) +
  rad('emerald-jig-gleam', [
    [0, '#fff6c9', 0.95],
    [0.35, '#ffdf6b', 0.5],
    [1, '#ffd23f', 0],
  ]);

/** A place that things turn about, (x, y) px from the corner of what it's in: an element with no size, and `inside` in it. */
function joint(cls, x, y, inside, vars = {}) {
  return el(
    `emerald-jig-piece${cls && ` ${cls}`}`,
    { left: `${fx(x)}px`, top: `${fx(y)}px`, ...vars },
    inside
  );
}

/**
 * A picture that turns about a point: `inner` is drawn about (0, 0), which goes at (x, y) in px, at q px
 * to each of its units; [l, u, r, d]: how far it reaches from there (left, up, right, down, in its
 * units).
 */
function piece(cls, x, y, q, [l, u, r, d], inner, vars = {}) {
  return sprite(
    `emerald-jig-piece${cls && ` ${cls}`}`,
    x - l * q,
    y - u * q,
    (l + r) * q,
    (u + d) * q,
    `${-l} ${-u} ${l + r} ${u + d}`,
    inner,
    { 'transform-origin': `${fx(l * q)}px ${fx(u * q)}px`, ...vars }
  );
}

/**
 * Dancers in a row: `who` says which (places in DANCERS), the middle of the row is at x and their toes are
 * on y, `apart` units between them, at q px to a unit. Their legs are four pictures of the whole row that
 * take turns.
 */
function theLine(who, x, y, q, apart) {
  const n = who.length;
  /** The whole row, one drawing for each. */
  const row = (draw) =>
    who.map((d, i) => `<g transform="translate(${fx((i - (n - 1) / 2) * apart)} 0)">${draw(d)}</g>`).join('');
  const half = ((n - 1) / 2) * apart;
  let h = '';
  for (const [k, step] of STEPS.entries())
    h += piece(
      'emerald-jig-step',
      0,
      0,
      q,
      [half + 46, 40, half + 46, 3],
      row((i) => legs(DANCERS[i][1], ...step)),
      {
        '--delay': `${-1.2 + k * 0.3}s`,
      }
    );
  const upper = row((i) => DANCERS[i][0]([EMERALD, ORANGE][i % 2]));
  h += piece('emerald-jig-bounce', 0, 0, q, [half + 30, 122, half + 30, -16], upper);
  return joint('emerald-jig-line', x, y, h, { '--u': `${fx(q)}px` });
}

/** The four musicians, each sitting at (0, 0) at q px to a unit, with every part that moves apart. */
const MUSICIANS = {
  /** The fox, on the fiddle. */
  fox: (q) =>
    piece('', 0, 0, q, [58, 64, 48, 35], fox()) +
    piece('emerald-jig-nod', 0, -50 * q, q, [26, 72, 56, 24], put(foxHead(), 0, 50, 1), { '--delay': '0s' }) +
    piece('', 0, 0, q, [35, 52, -8, -31], FOX_ARM) +
    // (the forearm turns about the elbow, and the bow back again by as much about the hand, so it
    // only goes up and down)
    joint(
      'emerald-jig-bowing',
      -29 * q,
      -37 * q,
      piece('', 0, 0, q, [6, 6, 42, 16], FOREARM) +
        piece('emerald-jig-bow', 39 * q, 10 * q, q, [8, 63, 31, 10], BOW_HAND)
    ),
  /** The hare, on a tin whistle. */
  hare: (q) =>
    piece('emerald-jig-flop', 0, -86 * q, q, [26, 50, 38, 2], put(HARE_EARS, 0, 86, 1)) +
    piece('', 0, 0, q, [22, 55, 22, 35], hare()) +
    piece('emerald-jig-nod', 0, -50 * q, q, [24, 46, 26, 30], put(hareHead(), 0, 50, 1), {
      '--delay': '-.45s',
    }),
  /** The hedgehog, on a concertina. */
  hedgehog: (q) =>
    piece('', 0, 0, q, [34, 92, 34, 26], hedgehog()) +
    piece('emerald-jig-bellows', 0, -24 * q, q, [16, 12, 16, 12], put(BELLOWS, 0, 24, 1)) +
    piece('emerald-jig-pull', 0, 0, q, [32, 40, -12, -8], pulling(-1), { '--way': '-1' }) +
    piece('emerald-jig-pull', 0, 0, q, [-12, 40, 32, -8], pulling(1), { '--way': '1' }),
  /** The badger, on the bodhrán, a drum. */
  badger: (q) =>
    piece('', 0, 0, q, [28, 62, 40, 35], badger()) +
    piece('emerald-jig-nod', 0, -56 * q, q, [27, 48, 27, 6], put(badgerHead(), 0, 56, 1), {
      '--delay': '-.6s',
    }) +
    piece('', 0, 0, q, [6, 58, 46, -6], DRUM) +
    piece('emerald-jig-beat', -24 * q, -24 * q, q, [6, 26, 40, 6], put(BEATER, 24, 24, 1)) +
    piece('', 0, 0, q, [36, 55, -12, -16], BADGER_ARM),
};

/** One of them, by name, sitting at (x, y), at q px to a unit. */
const musician = (name, x, y, q) => joint('', x, y, MUSICIANS[name](q), { '--u': `${fx(q)}px` });

/** The boards they dance on, the middle of them at (x, y) and `half` px to each side, at q px to a unit, on legs, with a pole at each end up to `top`. */
function stage(x, y, half, q, top) {
  const deep = 15 * q;
  const under = y + deep * 1.1; // (the boards' lower edge)
  const foot = under + 20 * q;
  let h = `<path d="${oval(x, foot + q, half * 1.1, deep * 0.75)}" ${paint('emerald-jig-shade')}/>`;
  // the dark under it, the legs at the back, then those in front, with planks nailed across them
  h += poly([[x - half * 0.95, under], [x + half * 0.95, under], [x + half * 0.92, foot - 3 * q], [x - half * 0.92, foot - 3 * q]], 'fill:#123f26;fill-opacity:.55'); // prettier-ignore
  let [back, legs, planks] = ['', '', ''];
  for (let i = 0; i < 5; i++) {
    const lx = x + half * 0.93 * (i / 2 - 1);
    if (i < 4) back += `M${fx(lx + half * 0.2)} ${fx(under)}V${fx(foot - 4 * q)}`;
    legs += `M${fx(lx)} ${fx(under)}V${fx(foot)}`;
    if (i < 4) planks += i % 2 ? `M${fx(lx)} ${fx(foot - 2.5 * q)}L${fx(lx + half * 0.465)} ${fx(under + 2 * q)}` : `M${fx(lx)} ${fx(under + 2 * q)}L${fx(lx + half * 0.465)} ${fx(foot - 2.5 * q)}`; // prettier-ignore
  }
  h += `<path d="${back}" ${pen('#4c2f17', 4 * q)}/><path d="${planks}" ${pen('#6b4322', 2.6 * q)}/>`;
  h += `<path d="${legs}" ${pen('#7d4f28', 6 * q)}/><path d="${legs}" transform="translate(${fx(-1.6 * q)} 0)" ${pen('#a8703c', 1.6 * q)}/>`;
  h += poly([[x - half * 0.95, y - deep * 0.75], [x + half * 0.95, y - deep * 0.75], [x + half, y + deep * 0.5], [x - half, y + deep * 0.5]], 'fill:url(#emerald-jig-deck)'); // prettier-ignore
  h += `<path d="M${fx(x - half)} ${fx(y + deep * 0.5)}h${fx(half * 2)}v${fx(deep * 0.62)}h${fx(-half * 2)}Z" ${ink('#7d4f28')}/>`;
  let boards = '';
  for (let i = 1; i < 13; i++) {
    const t = (i / 13) * 2 - 1;
    boards += `M${fx(x + half * 0.95 * t)} ${fx(y - deep * 0.75)}L${fx(x + half * t)} ${fx(y + deep * 0.5)}v${fx(deep * 0.55)}`;
  }
  h += `<path d="${boards}" ${pen('#8f5d30', Math.max(0.8, q * 1.3), 0.7)}/>`;
  for (const s of [-1, 1])
    h += `<path d="M${fx(x + s * half * 0.97)} ${fx(y)}V${fx(top)}" ${pen('#8a5a30', 4.4 * q)}/><path d="${ring(x + s * half * 0.97, top, 4.4 * q)}" ${ink(GOLD)}/>`;
  return h;
}

/** Glints on the gold of a pot whose foot is at (x, y), at q px to a unit. */
const glints = (x, y, q) =>
  [
    [-13, -50],
    [9, -57],
    [20, -45],
  ]
    .map(([a, b], i) =>
      /* (one of them, each at a moment of its own) */ piece(
        'emerald-jig-glint',
        x + a * q,
        y + b * q,
        q,
        [9, 9, 9, 9],
        `<path d="M0-9Q1-1 9 0Q1 1 0 9Q-1 1-9 0Q-1-1 0-9Z" ${ink('#fffbe0')}/>`,
        { '--delay': `${-i * 1.1}s` }
      )
    )
    .join('');

/** Smoke from the chimney of a cottage whose door is at (x, y), at q px to a unit; it goes `dx` px to the right and `up` px up. */
const smoke = (x, y, q, dx, up) =>
  [0, 1, 2]
    .map((i) =>
      /* (a puff: the next one three seconds later) */ piece(
        'emerald-jig-smoke',
        x + 46.5 * q,
        y - 78 * q,
        q,
        [9, 9, 9, 9],
        `<circle r="9" ${paint('emerald-jig-puff')}/>`,
        { '--dx': `${fx(dx)}px`, '--dy': `${fx(-up)}px`, '--delay': `${-i * 3}s` }
      )
    )
    .join('');

// a note, and two joined ones, about (0, 0)
const NOTES = [
  `<path d="M-3 2V-13Q6-12 5-4" ${pen('#fff6d8', 2)}/><path d="${oval(-5.6, 2, 4, 3, -20)}" ${ink('#fff6d8')}/>`,
  `<path d="M-5 3V-12L7-14V1" ${pen('#ffe08a', 2.2)}/><path d="M-5-12L7-14" ${pen('#ffe08a', 4)}/><path d="${oval(-7.4, 3, 3.6, 2.7, -20)}${oval(4.6, 1, 3.6, 2.7, -20)}" ${ink('#ffe08a')}/>`,
];

/** One of them floating up from (x, y), at q px to a unit, `t` seconds into the win. n: which kind. */
const note = (r, x, y, q, n, t) =>
  piece('emerald-jig-note', x, y, q * 1.3, [10, 16, 10, 6], NOTES[n % 2], {
    '--x': `${fx(between(r, -30, 30) * q)}px`,
    '--t': `${fx(t)}s`,
  });

/** Slider i on its way down the rainbow about (cx, cy), whose outer edge is at R and which is `w` wide, from `t` seconds into the win: 1.125 seconds later it's in the pot. */
function sliding(i, cx, cy, R, w, t) {
  const [who, head, up] = SLIDERS[i];
  const mid = R - w * 0.42;
  const q = (w * 0.98) / 40;
  return piece('emerald-jig-slides', cx, cy, q, [34, mid / q + 70, 36, -mid / q + 8], `<g transform="translate(0 ${fx(-mid / q)}) rotate(6)">${who}<g transform="translate(0 ${-up})">${head}</g></g>`, { '--t': `${t}s` }); // prettier-ignore
}

/** Slider i looking out of the gold, a coin on its head, in a pot whose foot is at (x, y), at q px to a unit, from `t` seconds into the win. */
function peeking(i, x, y, q, t) {
  const [, head, , coat] = SLIDERS[i];
  return piece('emerald-jig-peek', x + [0, -20, 20][i] * q, y - [63, 49, 49][i] * q, q * 0.8, [25, 36, 25, 12], `<path d="M-13 12Q-14-2 0-2Q14-2 13 12Z" ${ink(coat)}/>${head}<g transform="translate(2 -28) rotate(${[8, -12, 14][i]})">${coin(0, 0, 1.2)}</g>`, { '--t': `${fx(t)}s`, '--d': `${fx(3.9 - t)}s` }); // prettier-ignore
}

/** Coins (and some clover) out of a pot, n of them from (x, y): `size` px to a unit, up to `far` px to each side (and `left` px that way), `high` px up and down, `t` seconds into the win. */
function splash(r, n, x, y, size, far, left, high, t) {
  let h = '';
  for (let k = 0; k < n; k++) {
    const green = k % 4 === 3;
    const dx = between(r, -1, 1) * far - left;
    const d = between(r, 1, 1.375);
    h += piece('emerald-jig-coin', x, y, size * between(r, 0.8, 1.2), [12, 16, 12, 14], green ? shamrock('#6fe08a', '#1f8f4a') : FLYING, { '--x': `${fx(dx)}px`, '--up': `${fx(-high * between(r, 0.42, 1))}px`, '--down': `${fx(high * between(r, 0.3, 1))}px`, '--turn': deg(between(r, -500, 500)), '--t': `${fx(t + (k % 3) * 0.05)}s`, '--d': `${fx(d)}s` }); // prettier-ignore
  }
  return h;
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
 * A <div> of a scene, as HTML (emerald-jig.css places it absolutely). `cls`: its classes;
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
const screen = (inner, cls = 'emerald-jig-full') =>
  `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;
/** SVG drawn in its own units, put at (x, y) and scaled by s (sx, sy to stretch or flip). */
function put(inner, x, y, sx, sy = sx) {
  return `<g transform="translate(${fx(x)} ${fx(y)}) scale(${+sx.toFixed(4)} ${+sy.toFixed(4)})">${inner}</g>`;
}
/** A small picture as its own element: its top left at (x, y), w wide and h tall, the SVG in a `box` viewBox. */
function sprite(cls, x, y, w, h, box, inner, vars = {}) {
  return el(
    cls,
    { left: `${fx(x)}px`, top: `${fx(y)}px`, width: `${fx(w)}px`, height: `${fx(h)}px`, ...vars },
    `<svg viewBox="${box}" style="width:100%;height:100%">${inner}</svg>`
  );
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
    (_, tag, cls) => `<${tag} class="${cls ? `${cls} ` : ''}emerald-jig-stays"`
  );

/** A box with what its drawing is painted with. */
const lit = (w, h, inside, cls) => box(w, h, defs(PAINT()) + inside, cls);
/** The sky after the shower in a box of `w` x `h` px, and grass from `y` down. */
const meadow = (w, h, y) =>
  el('emerald-jig-glow', {
    background: `linear-gradient(#1d3f4c, #6a9a90 ${fx((y / h) * 70)}%, #e8d79a ${fx((y / h) * 100)}%)`,
  }) +
  screen(
    `<path d="M0 ${fx(y + h * 0.02)}Q${fx(w * 0.3)} ${fx(y - h * 0.05)} ${fx(w * 0.62)} ${fx(y + h * 0.01)}T${fx(w)} ${fx(y - h * 0.01)}V${fx(h)}H0Z" ${paint('emerald-jig-near')}/>`
  );
/** Put a win's pieces in `where` for four seconds, unless some are there already. */
function add(where, pieces) {
  if (where.querySelector(':scope > .emerald-jig-win') || still()) return;
  const layer = document.createElement('div');
  layer.className = 'emerald-jig-win emerald-jig-extra';
  layer.innerHTML = pieces;
  where.append(layer);
  setTimeout(() => layer.remove(), WIN_MS);
}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="emerald-jig ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#1f6a48, #0f3b2a)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  {
    id: 'dance',
    name: { en: 'Line dance', es: 'Baile en fila' },
    fills: true,
    wide: true,
    draw: (w, h) => lineDance(w, h),
    win: leap,
  },
  {
    id: 'fox',
    name: { en: 'Fox with a fiddle', es: 'Zorro con violín' },
    draw: (s) => player(s, 'fox'),
    win: tune,
  },
  { id: 'goose', name: { en: 'Goose', es: 'Ganso' }, draw: (s) => dancer(s, 'goose'), win: leap },
  {
    id: 'slide',
    name: { en: 'Rainbow slide', es: 'Tobogán arcoíris' },
    fills: true,
    wide: true,
    draw: (w, h) => rainbowSlide(w, h),
    win: ride,
  },
  { id: 'pot', name: { en: 'Pot of gold', es: 'Olla de oro' }, draw: (s) => potOfGold(s), win: spill },
  {
    id: 'hare',
    name: { en: 'Hare with a tin whistle', es: 'Liebre con flautín' },
    draw: (s) => player(s, 'hare'),
    win: tune,
  },
  {
    id: 'setter',
    name: { en: 'Red setter', es: 'Setter irlandés' },
    draw: (s) => dancer(s, 'setter'),
    win: leap,
  },
  { id: 'sheep', name: { en: 'Sheep', es: 'Oveja' }, draw: (s) => dancer(s, 'sheep'), win: leap },
  {
    id: 'coast',
    name: { en: 'Green coast', es: 'Costa verde' },
    fills: true,
    wide: true,
    draw: (w, h) => coast(w, h),
  },
  {
    id: 'hedgehog',
    name: { en: 'Hedgehog with a concertina', es: 'Erizo con concertina' },
    draw: (s) => player(s, 'hedgehog'),
    win: tune,
  },
  { id: 'puffin', name: { en: 'Puffin', es: 'Frailecillo' }, draw: (s) => dancer(s, 'puffin'), win: leap },
  {
    id: 'badger',
    name: { en: 'Badger with a drum', es: 'Tejón con tambor' },
    draw: (s) => player(s, 'badger'),
    win: tune,
  },
  { id: 'goat', name: { en: 'Goat', es: 'Cabra' }, draw: (s) => dancer(s, 'goat'), win: leap },
  { id: 'gosling', name: { en: 'Gosling', es: 'Gansito' }, draw: (s) => slider(s, 'gosling') },
  { id: 'lamb', name: { en: 'Lamb', es: 'Cordero' }, draw: (s) => slider(s, 'lamb') },
  { id: 'cub', name: { en: 'Fox cub', es: 'Cachorro de zorro' }, draw: (s) => slider(s, 'cub') },
  { id: 'cottage', name: { en: 'Cottage', es: 'Casita' }, draw: (s) => home(s) },
  {
    id: 'bunting',
    name: { en: 'Bunting', es: 'Banderines' },
    fills: true,
    wide: true,
    draw: (w, h) => flags(w, h),
  },
  { id: 'stone', name: { en: 'Standing stone', es: 'Piedra antigua' }, draw: (s) => oldStone(s) },
  { id: 'tower', name: { en: 'Round tower', es: 'Torre redonda' }, draw: (s) => roundTower(s) },
  { id: 'gorse', name: { en: 'Gorse in flower', es: 'Tojo en flor' }, draw: (s) => bush(s) },
  { id: 'shamrock', name: { en: 'Shamrock', es: 'Trébol' }, draw: (s) => clover(s) },
  { id: 'lucky', name: { en: 'Four-leaf clover', es: 'Trébol de cuatro hojas' }, draw: (s) => clover(s, 4) },
  { id: 'coin', name: { en: 'Gold coin', es: 'Moneda de oro' }, draw: (s) => goldCoin(s) },
];
