/*! Valentine's Day, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A river at sundown on Valentine's Day: two cats on an old bridge hung with
// paper hearts, two swans whose necks make a heart, two otters asleep on the
// water, paw in paw, a balloon with two mice in its basket, lamps, and roses on
// the banks. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and valentine.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="valentine.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, cupid } from './valentine.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = cupid(240); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, cupid, shoot, starHeart, drawAgain,
// catsOnBridge, cats, swans, sleepingOtters, heartBalloon, littleMouse,
// chocolateBox, offer, chocolate, doily, arrow, paperLantern, lanterns,
// heartLamp, oneRose, roses, paperHearts, heartCloud, petals, candyWord,
// stampAgain, candy.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(214), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="valentine valentine-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Valentine's Day: a river on the evening of the fourteenth. Cats on the bridge, otters and
 * swans on the water, a balloon with two mice, roses on the banks and paper hearts overhead.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const line = H * (wide ? 0.62 : 0.552); // (where the river ends, far off)
  const cx = W * (wide ? 0.532 : 0.5); // (the middle of the bridge, with the cats and the sun)
  let h = defs(PAINT());

  // ---- what keeps still: the sky, the hills with a town, and the river
  let far = `<path d="M0 0H${fx(W)}V${fx(line + 2)}H0Z" style="fill:url(#valentine-dusk)"/>`;
  let stars = '';
  for (let i = 0; i < 46; i++) stars += ring(r() * W, H * 0.3 * r() ** 1.3, between(r, 0.5, 1.4));
  far += `<path d="${stars}" ${ink('#ffe9dc', 0.7)}/>`;
  const sun = [cx, line - H * (wide ? 0.05 : 0.035), M * (wide ? 0.085 : 0.12)];
  far += `<circle cx="${fx(sun[0])}" cy="${fx(sun[1])}" r="${fx(sun[2] * 5)}" style="fill:url(#valentine-sun)"/><path d="${ring(...sun)}" ${ink('#fff0c6')}/>`;
  /** A line of hills, `up` px above the river's end. */
  const hills = (up, bumps) =>
    Array.from({ length: 9 }, (_, i) => [(W * i) / 8, line - up * (0.62 + 0.38 * Math.sin(i * bumps + 1))]);
  far += land(hills(H * 0.085, 1.1), W, line, '#c94f76') + land(hills(H * 0.05, 1.9), W, line, '#a23a6b');
  const s = M * (wide ? 0.04 : 0.06);
  const foot = line - H * 0.004;
  far += town(r, W * 0.02, W * (wide ? 0.42 : 0.34), foot, s);
  far += town(r, W * (wide ? 0.7 : 0.66), W * 1.02, foot, s);
  far += trees(r, 0, W * 0.4, line, s * 1.05, wide ? 9 : 5);
  far += trees(r, W * 0.64, W, line, s * 1.05, wide ? 7 : 5);
  far += `<path d="M0 ${fx(line)}H${fx(W)}V${fx(H + 4)}H0Z" style="fill:url(#valentine-river)"/>`;
  let waves = '';
  for (let i = 0; i < 60; i++) {
    const v = r() ** 1.2;
    const w = M * (0.015 + v * 0.05) * between(r, 0.6, 1.3);
    waves += `M${fx(r() * W - w)} ${fx(line + 4 + v * (H - line) * 0.97)}h${fx(w * 2)}`;
  }
  far += `<path d="${waves}" ${pen('#ffb7b4', M * 0.0036, 0.3)}/>`;
  h += screen(far);

  // ---- the clouds: one of them is a heart
  const c = Math.min(M, H * 0.6); // (smaller in a window that's nearly square, or they'd run into each other)
  if (wide) {
    h += cloud(r, W * 0.12, H * 0.36, M * 0.2, 'long', '#b84673', '#f98b8b');
    h += cloud(r, W * 0.82, H * 0.2, M * 0.2, 'long', '#a83d72', '#ee7d8a');
    h += cloud(r, W * 0.66, H * 0.42, M * 0.13, 'long', '#dd6681', '#ffb093');
    h += cloud(r, W * 0.36, H * 0.24, M * 0.11, 'heart', '#d5587f', '#ff9d96');
  } else {
    h += cloud(r, W * 0.6, H * 0.13, c * 0.2, 'long', '#8a2f6c', '#d9627f');
    h += cloud(r, W * 0.85, H * 0.34, c * 0.24, 'long', '#cd527b', '#ff9a90');
    h += cloud(r, W * 0.1, H * 0.4, c * 0.2, 'long', '#d5587f', '#ffa693');
    h += cloud(r, W * 0.27, H * 0.21, c * 0.15, 'heart', '#c94c7a', '#ff9d96');
  }

  // ---- the balloon, and the light on the water
  const [bx, by, bq] = wide ? [W * 0.6, H * 0.36, M * 0.00125] : [W * 0.83, H * 0.225, c * 0.00098];
  h += piece('valentine-balloon', bx, by, bq, [90, 218, 90, 4], balloon(), { '--u': `${fx(bq)}px` });
  h += glitter(r, cx, line, H, M);

  // ---- the bridge, with paper hearts along its wall, and the cats on it
  const t = M * (wide ? 0.05 : 0.068);
  const y = H * (wide ? 0.575 : 0.531);
  const water = H * (wide ? 0.74 : 0.648);
  const { art, top } = bridge(r, W, y, t, water, cx, W * (wide ? 0.17 : 0.36));
  h += stays(strip(W, H, art, y - t, water + 6));
  const n = wide ? 7 : 5;
  for (let i = 0; i < n; i++) {
    const [x0, x1] = [(W * i) / n, (W * (i + 1)) / n];
    h += garland([x0, top(x0) + t * 0.2], [x1, top(x1) + t * 0.2], t * 0.42, wide ? 5 : 4, t * 0.17, [CREAM, '#ff7f9c', RED], -i * 1.3); // prettier-ignore
  }
  const cq = (M * (wide ? 0.105 : 0.128)) / 80;
  h += theCats(cx, y - t * 0.1, cq);

  // ---- on the water (in a square window the swans are smaller, to leave the cats' tails in sight)
  let [sx, sy, sq] = wide
    ? [W * (0.775 - Math.max(0, 1.6 - W / H) * 0.2), H * 0.81, Math.min(M * 0.00165, W * 0.00108)]
    : [W * 0.5, 0, Math.min(M * 0.00205, H * 0.00138)];
  if (!wide) sy = Math.max(H * 0.83, y - t * 0.1 + 66 * cq + 158 * sq); // (their heads are below the cats' tails)
  h += theSwans(sx, sy, sq);
  // (the otters go by nearer to us, below the swans' reflection)
  const oy = wide ? H * 0.925 : Math.min(H * 0.97, Math.max(H * 0.95, sy + 98 * sq));
  h += theOtters(W, oy, (wide ? M : c) * (wide ? 0.001 : 0.0009), wide ? 0.3 : 0.36);
  h += '<div class="valentine-river"></div>'; // (the win's heart of stars, and its lanterns)

  // ---- the banks: lamps, and roses
  const lh = M * (wide ? 0.42 : 0.44);
  const ly = H * (wide ? 0.93 : 0.86);
  const lamps = wide ? [0.025, 0.975] : [0.035, 0.965];
  // (on a tall screen the roses are lower than that: the lamps' feet are behind them)
  const more = wide ? 0 : H * 0.125 - M * 0.08;
  let banks = lamps.map((u) => lamp(W * u, ly, lh, more)).join('');
  const bw = wide ? Math.min(M * 0.4, W * 0.26) : M * 0.46;
  banks += roseBush(r, W * 0.01, H * 0.985, bw, bw * 0.62, 13);
  banks += roseBush(r, W * 0.99, H * 0.985, bw, bw * 0.62, 13);
  if (wide) {
    banks += roseBush(r, W * 0.16, H * 1.03, bw * 0.8, bw * 0.4, 9);
    banks += roseBush(r, W * 0.5, H * 1.05, bw * 0.9, bw * 0.36, 9);
  }
  lamps.forEach((u, i) => (h += lampLight(W * u, ly, lh, -i * 2.2)));
  h += stays(strip(W, H, banks, ly - lh, H));

  // ---- paper hearts across the top, and petals on the wind
  const g = M * (wide ? 0.017 : 0.021);
  const m = wide ? 4 : 2;
  for (let i = 0; i < m; i++) {
    const [y0, y1] = i % 2 ? [H * 0.012, -H * 0.004] : [-H * 0.004, H * 0.012];
    h += garland([(W * i) / m, y0], [(W * (i + 1)) / m, y1], H * (wide ? 0.065 : 0.045), wide ? 11 : 9, g, [ROSE, CREAM, RED, BLUSH, GOLD], -i * 1.7); // prettier-ignore
  }
  h += petalFall(r, W, H, M);
  layout.valentine = { M, wide, line, water, cats: [cx, y, cq], swans: [sx, sy, sq] };
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. A barn owl dressed
 * as Cupid flies in and shoots an arrow. It flies all the way round a big
 * heart, with stars coming out behind it; the heart beats, and paper lanterns
 * rise off the river.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.valentine-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 2);
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
  // The win's pieces come in lots, as some go behind things in the scene. These
  // are the places of the first ones; what's left goes on top of it all.
  const places = ['.valentine-river', '.valentine-river'];
  const layers = drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight).map((lot, i) => {
    // (one lot, in a layer of its own at its place)
    const layer = document.createElement('div');
    layer.className = 'valentine-win';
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
 * Valentine's Day's win: a barn owl dressed as Cupid flies in and lets go an arrow. It flies all the way
 * round a big heart, with stars coming out behind it, and into its middle; the heart beats, lanterns rise from the
 * river, and hearts go up from the cats and the swans.
 */
function drawWin(r, W, H) {
  const { M, wide, water, cats, swans } = layout.valentine;
  // the heart goes round the Level Complete card on a wide screen, and round the top of it on a tall one
  const [hx, hy, hq] = wide
    ? [W * 0.5, H * 0.46, Math.min(H * 0.43, W * 0.4)]
    : [W * 0.5, H * 0.3, Math.min(W * 0.445, H * 0.25)];
  // the owl, up on the left; his arrow leaves from (62, -2) on him
  const [ox, oy, oq] = wide
    ? [Math.max(W * 0.13, H * 0.13), H * 0.27, M * 0.00165]
    : [W * 0.19, H * 0.118, Math.min(W * 0.0025, H * 0.00125)];
  const sky = skyHeart(r, hx, hy, hq, [ox + 62 * oq - hx, oy - 2 * oq - hy], oq * 0.9);

  // the lanterns, off the river, from the far ones to the near
  let lanterns = '';
  const n = wide ? 13 : 9;
  for (let i = 0; i < n; i++) {
    const near = i / (n - 1);
    const q = M * (0.0009 + near * 0.0012) * between(r, 0.9, 1.15);
    const x = W * (((i * 0.618 + 0.13) % 1) * 0.96 + 0.02);
    const y = water + (H - water) * near * 0.86;
    lanterns += piece('valentine-lantern', x, y, q, [44, 44, 44, 44], LANTERN, {
      '--up': `${fx(-(y + 50 * q) * between(r, 0.86, 1))}px`,
      '--dx': `${fx(W * between(r, -0.07, 0.07))}px`,
      '--t': `${fx(0.25 + ((i * 0.382) % 1) * 0.9)}s`,
      '--d': `${fx(2.7)}s`,
      '--turn': deg(between(r, 4, 9) * (i % 2 ? 1 : -1)),
    });
  }

  // hearts from the cats, all along, and from the swans when the big heart beats
  let top = '';
  for (let i = 0; i < 6; i++)
    top += rising(r, cats[0] + cats[2] * between(r, -30, 30), cats[1] - cats[2] * 66, cats[2] * between(r, 15, 24), 0.375 + i * 0.4375, M * between(r, 0.13, 0.2)); // prettier-ignore
  for (let i = 0; i < 5; i++)
    top += rising(r, swans[0] + swans[2] * between(r, -34, 34), swans[1] - swans[2] * 120, swans[2] * between(r, 22, 36), 1.75 + i * 0.25, M * between(r, 0.16, 0.26)); // prettier-ignore
  // the owl: he comes in from `--in` px away, draws his bow, lets go, and flies off again `--out` px up
  top += joint('valentine-cupid', ox, oy, flyingOwl(oq), {
    '--in-x': `${fx(-(ox + 90 * oq))}px`,
    '--in-y': `${fx(H * 0.1)}px`,
    '--out-x': `${fx(W * 0.12)}px`,
    '--out-y': `${fx(-(oy + 60 * oq))}px`,
    '--u': `${fx(oq)}px`,
  });
  return [sky, lanterns, top];
}

// ---------------- one thing at a time ----------------

/** Cupid, a barn owl, `size` px across, in the air with his bow drawn. (`shoot` makes him let go.) */
export const cupid = (size) =>
  box(size, size, joint('valentine-owl', size * 0.46, size * 0.57, flyingOwl(size / 165)));
/** He lets go his arrow, and is glad for four seconds: place is the element he was put in. */
export function shoot(place) {
  const him = place.querySelector('.valentine-owl');
  if (!him || him.classList.contains('valentine-shooting') || still()) return;
  const size = him.parentElement.clientWidth;
  const q = size / 165;
  const [x, y] = [parseFloat(him.style.left), parseFloat(him.style.top)];
  const r = seeded(Math.random() * 1e9);
  const shot = document.createElement('div');
  shot.className = 'valentine-win valentine-shot';
  let hearts = piece('valentine-loosed', x + 62 * q, y - 2 * q, q * 0.9, [64, 12, 6, 12], ARROW, {
    '--far': `${fx(size * 0.6)}px`,
  });
  for (let i = 0; i < 9; i++)
    hearts += rising(
      r,
      x + between(r, -40, 40) * q,
      y - 50 * q,
      between(r, 11, 20) * q,
      0.75 + i * 0.25,
      size * between(r, 0.2, 0.34)
    );
  shot.innerHTML = hearts;
  him.classList.add('valentine-shooting');
  him.parentElement.append(shot);
  setTimeout(() => {
    // (over: he draws his bow again)
    him.classList.remove('valentine-shooting');
    shot.remove();
  }, WIN_MS);
}

/** A heart of stars in the evening sky, filling a box of `w` x `h` px, beating slowly. (`drawAgain` has the arrow draw it.) */
export function starHeart(w, h) {
  const q = Math.min(w * 0.4, h * 0.44);
  return lit(
    w,
    h,
    evening(w, h, h) + skyHeart(seeded(5), w / 2, h * 0.5, q, [-w * 0.6, -q * 1.1], q / 150),
    'valentine-cut valentine-shining'
  );
}
/** The arrow draws the heart of stars once more: place is the element it was put in. */
export function drawAgain(place) {
  const sky = place.querySelector('.valentine-shining');
  if (!sky || still()) return;
  sky.classList.remove('valentine-shining');
  setTimeout(() => sky.classList.add('valentine-shining'), WIN_MS);
}

/** The old bridge at sundown with the two cats on it, filling a box of `w` x `h` px. */
export function catsOnBridge(w, h) {
  const t = Math.min(h * 0.09, w * 0.07);
  const [y, water] = [h * 0.58, h * 0.9];
  const r = seeded(3);
  const { art, top } = bridge(r, w, y, t, water, w / 2, Math.min(w * 0.34, h * 0.6));
  const n = Math.max(3, Math.round(w / (t * 9)));
  let swags = '';
  for (let i = 0; i < n; i++) {
    const [x0, x1] = [(w * i) / n, (w * (i + 1)) / n];
    swags += garland(
      [x0, top(x0) + t * 0.2],
      [x1, top(x1) + t * 0.2],
      t * 0.42,
      5,
      t * 0.17,
      [CREAM, '#ff7f9c', RED],
      -i * 1.3
    );
  }
  const sun = `<circle cx="${fx(w / 2)}" cy="${fx(h * 0.5)}" r="${fx(h * 0.62)}" style="fill:url(#valentine-sun)"/><path d="${ring(w / 2, h * 0.5, h * 0.17)}" ${ink('#fff0c6')}/>`;
  return lit(w, h, evening(w, h, h * 0.68) + screen(sun + land([[0, h * 0.6], [w * 0.25, h * 0.55], [w * 0.5, h * 0.64], [w * 0.75, h * 0.56], [w, h * 0.6]], w, h * 0.68, '#b83f6e')) + screen(art) + swags + theCats(w / 2, y - t * 0.1, h / 225), 'valentine-cut'); // prettier-ignore
}

/** The two cats, seen from behind, `size` px across, their tails a heart. */
export const cats = (size) => box(size, size, theCats(size / 2, size * 0.58, size / 166));

/** Two swans that meet, on the river, filling a box of `w` x `h` px. */
export const swans = (w, h) => {
  const q = Math.min(w / 380, h / 270);
  return lit(w, h, evening(w, h, h * 0.42) + theSwans(w / 2, h / 2 + 62 * q, q), 'valentine-cut');
};

/** Two otters asleep on the river, holding paws, filling a box of `w` x `h` px. */
export const sleepingOtters = (w, h) => {
  const q = Math.min(w / 290, h / 150);
  return lit(
    w,
    h,
    evening(w, h, 0) + piece('valentine-bob', w / 2 - 8 * q, h / 2, q, [126, 62, 142, 62], otters()),
    'valentine-cut'
  );
};

/** A hot air balloon in the shape of a heart, with two mice in its basket, `size` px tall. */
export const heartBalloon = (size) =>
  box(
    size,
    size,
    piece('valentine-balloon', size / 2, size * 0.97, size / 232, [90, 218, 90, 4], balloon(), {
      '--u': `${fx(size / 232)}px`,
    })
  );

/** One of the mice, `size` px across. kind: 0 or 1. */
export const littleMouse = (size, kind = 0) =>
  box(
    size,
    size,
    screen(
      put(kind ? mouse('#8d6a7c', '#ef4468') : mouse('#cdb7c4', '#ffc978'), size / 2, size * 0.93, size / 39)
    )
  );

/** A heart-shaped box of chocolates in paper cups, `size` px across. (`offer` makes them hop.) */
export function chocolateBox(size) {
  const q = size * 0.485;
  const [x, y] = [size / 2, size / 2];
  let inside = '';
  // where each one lies, in parts of the box's half width
  const spots = [[-0.65, -0.45], [-0.23, -0.47], [0.23, -0.47], [0.65, -0.45], [-0.61, -0.04], [-0.205, -0.06], [0.205, -0.06], [0.61, -0.04], [-0.205, 0.35], [0.205, 0.35]]; // prettier-ignore
  for (const [i, [u, v]] of spots.entries())
    inside += piece(
      'valentine-hop',
      x + u * q,
      y + v * q,
      (q * 0.395) / 40,
      [20, 20, 20, 20],
      `<g transform="translate(-20 -20)">${CUP}${CHOCOLATES[['milk', 'berry', 'white', 'dark', 'foil'][(i * 3 + (i > 7)) % 5]]}</g>`,
      { '--delay': `${fx(i * 0.125)}s` }
    );
  const tray = `<path d="${heart(x, y + q * 0.03, q)}" ${ink('#7a0f2c')}/><path d="${heart(x, y, q)}" ${ink('#c0203f')}/><path d="${heart(x, y, q * 0.955)}" ${pen('#ffd27a', q * 0.022)}/><path d="${heart(x, y, q * 0.9)}" ${ink('#6d1230')}/>`;
  return box(size, size, screen(tray) + inside);
}
/** The chocolates hop up, one after another: place is the element the box was put in. */
export function offer(place) {
  const them = place.firstElementChild;
  if (!them || them.classList.contains('valentine-offered') || still()) return;
  them.classList.add('valentine-offered');
  setTimeout(() => them.classList.remove('valentine-offered'), 2500);
}

/** A chocolate in its paper cup, `size` px across. kind: 'milk', 'berry', 'white', 'dark', 'foil' (in gold), or 'none' (only the cup). */
export const chocolate = (size, kind = 'milk') =>
  box(size, size, `<svg viewBox="-1.500 -1.500 43 43">${CUP}${CHOCOLATES[kind] ?? ''}</svg>`);

/** A round doily of paper lace, `size` px across: something to put a plate on, or a wheel of letters. */
export const doily = (size) => box(size, size, `<svg viewBox="-110 -110 220 220">${lace()}</svg>`);

/** Cupid's arrow, `size` px long. */
export const arrow = (size) =>
  box(size, size, `<svg viewBox="-66 -37 78 78"><g transform="rotate(-24 -28 0)">${ARROW}</g></svg>`);

/** A paper lantern, lit, `size` px across, floating. */
export const paperLantern = (size) =>
  lit(size, size, piece('valentine-float', size / 2, size / 2, size / 66, [33, 33, 33, 33], LANTERN));

/** Lanterns over the river, filling a box of `w` x `h` px. */
export function lanterns(w, h) {
  const r = seeded(8);
  let all = '';
  const n = Math.max(7, Math.round((w * h) / 9000));
  for (let i = 0; i < n; i++) {
    const near = i / n;
    all += piece(
      'valentine-float',
      w * (((i * 0.618 + 0.1) % 1) * 0.9 + 0.05),
      h * (0.1 + 0.8 * ((i * 0.382 + 0.2) % 1)),
      Math.min(w, h) * (0.0024 + near * 0.0036),
      [44, 44, 44, 44],
      LANTERN,
      { 'animation-delay': `${fx(-r() * 5)}s` }
    );
  }
  return lit(w, h, evening(w, h, h * 0.78) + all, 'valentine-cut');
}

/** A lamp with a heart of glass, `size` px tall, lit. */
export const heartLamp = (size) => {
  const h = size * 0.8;
  return lit(size, size, lampLight(size / 2, size * 0.98, h, 0) + screen(lamp(size / 2, size * 0.98, h)));
};

/** A rose from above, `size` px across, in the colour c. */
export const oneRose = (size, c = RED) =>
  box(size, size, screen(rose(size / 2, size / 2, size * 0.47, c, 8)));

/** Roses all over, filling a box of `w` x `h` px. */
export function roses(w, h) {
  const r = seeded(21);
  const s = Math.min(w, h);
  return box(
    w,
    h,
    screen(
      `<path d="M0 0H${fx(w)}V${fx(h)}H0Z" ${ink('#1f2f3a')}/>${roseBush(r, w / 2, h / 2, w * 1.5, h * 1.5, Math.round((w * h) / (s * s * 0.022)), s * 0.1)}`
    ),
    'valentine-cut'
  );
}

/** Paper hearts on strings across the evening, filling a box of `w` x `h` px. */
export function paperHearts(w, h) {
  let all = '';
  const rows = Math.max(1, Math.round((h / w) * 2.4));
  for (let k = 0; k < rows; k++)
    all += garland(
      [-w * 0.02, h * ((k + 0.12) / rows)],
      [w * 1.02, h * ((k + 0.2) / rows)],
      (h / rows) * 0.42,
      9,
      Math.min(w * 0.042, (h / rows) * 0.16),
      [ROSE, CREAM, RED, BLUSH, GOLD],
      -k * 1.7
    );
  return lit(w, h, evening(w, h, h) + all, 'valentine-cut');
}

/** A cloud in the shape of a heart, lit from below, `size` px across. */
export const heartCloud = (size) =>
  box(size, size, cloud(seeded(4), size / 2, size * 0.48, size * 0.37, 'heart', '#d5587f', '#ff9d96'));

/** Rose petals coming down through the evening, filling a box of `w` x `h` px. */
export const petals = (w, h) =>
  lit(
    w,
    h,
    evening(w, h, h) + [3, 8, 14].map((seed) => petalFall(seeded(seed), w, h, Math.max(w, h))).join(''),
    'valentine-cut'
  );

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

const INK = '#33162f';

const RED = '#d92b4b';

const ROSE = '#f0567e';

const BLUSH = '#ffb3c4';

const CREAM = '#fff1e6';

const GOLD = '#ffc978';

/** Text for a style: one flat colour (and how solid it is). */
function ink(c, o = 1) {
  return `style="fill:${c}${o < 1 ? `;fill-opacity:${o}` : ''}"`;
}

/** Text for a style: a line of one colour, `w` thick, with round ends. */
function pen(c, w, o = 1) {
  return `style="fill:none;stroke:${c};stroke-width:${w};stroke-linecap:round;stroke-linejoin:round${o < 1 ? `;stroke-opacity:${o}` : ''}"`;
}

/** A heart as path data: its middle at (x, y), `q` from there to its sides. */
function heart(x, y, q) {
  /** A point of it, in px. */
  const p = (u, v) => `${fx(x + u * q)} ${fx(y + v * q)}`;
  return `M${p(0, 0.92)}C${p(-0.5, 0.52)} ${p(-1, 0.14)} ${p(-1, -0.34)}C${p(-1, -0.7)} ${p(-0.74, -0.9)} ${p(-0.5, -0.9)}C${p(-0.26, -0.9)} ${p(-0.08, -0.76)} ${p(0, -0.54)}C${p(0.08, -0.76)} ${p(0.26, -0.9)} ${p(0.5, -0.9)}C${p(0.74, -0.9)} ${p(1, -0.7)} ${p(1, -0.34)}C${p(1, 0.14)} ${p(0.5, 0.52)} ${p(0, 0.92)}Z`;
}

/** A drawing turned over, left to right, about x = 0. */
const turned = (inner) => `<g transform="scale(-1 1)">${inner}</g>`;

/** A place that things turn about, (x, y) px from the corner of what it's in: an element with no size, and `inside` in it. */
const joint = (cls, x, y, inside, vars = {}) =>
  el(`valentine-part${cls && ` ${cls}`}`, { left: `${fx(x)}px`, top: `${fx(y)}px`, ...vars }, inside);

/**
 * A picture that turns about a point: `inner` is drawn about (0, 0), which goes at (x, y) in px, at q px
 * to each of its units; [l, u, r, d]: how far it reaches from there (left, up, right, down, in its
 * units).
 */
const piece = (cls, x, y, q, [l, u, r, d], inner, vars = {}) =>
  sprite(
    `valentine-part${cls && ` ${cls}`}`,
    x - l * q,
    y - u * q,
    (l + r) * q,
    (u + d) * q,
    `${-l} ${-u} ${l + r} ${u + d}`,
    inner,
    { 'transform-origin': `${fx(l * q)}px ${fx(u * q)}px`, ...vars }
  );

// The two cats' colours: coat, stripes, and the evening light on their edges.
const COATS = [
  ['#4a3150', '#2f1c38', '#ffb98c'],
  ['#e58c4c', '#b85a2c', '#ffe0a8'],
];

/** A cat's tail, from where it starts, (0, 0), down over the wall: with the other cat's it makes a heart. */
const catTail = ([c, d]) =>
  `<path d="M0 0C-22-5-35 14-24 33C-15 48 10 52 31 74" ${pen(c, 7.5)}/><path d="M-23 10l-7-2M-24 23l-7 2M-15 37l-5 5M-1 45l-3 6M15 54l-4 6" ${pen(d, 3.4)}/>`;

/** A cat sitting, seen from behind: its body, its foot at (0, 0). */
const catBody = ([c, d, l]) =>
  `<path d="M-32-2Q-37-22-26-38Q-18-49-4-48Q11-44 15-26Q18-12 15-1Q-10 4-32-2Z" ${ink(c)}/>
  <path d="M-11-46Q-9-24-9-3M-22-37l5 3M-26-28l8 3M-28-18l9 3M1-42l-5 5M8-33l-9 4M11-22l-11 4" ${pen(d, 3.2)}/><path d="M-33-4Q-36-22-26-38" ${pen(l, 1.8, 0.85)}/>`;

/** Its head, from behind, its neck at (0, 0). */
const catHead = ([c, d, l]) =>
  `<path d="M-17-20L-18-37L-6-29ZM11-24L19-37L22-19Z" ${ink(c)}/><path d="M-14.500-22L-15-31L-8-27ZM14-25L18.300-32L19.500-21Z" ${ink(d, 0.55)}/>
  <ellipse cx="2" cy="-14" rx="20.500" ry="17.500" transform="rotate(8 2 -14)" ${ink(c)}/><path d="M3-31V-20M-4-30l1 7M10-29l-2 7" ${pen(d, 3)}/>
  <path d="M-18-14Q-17-25-8-29M-17.500-21L-18-37L-8-30" ${pen(l, 1.8, 0.85)}/>`;

/** The two cats side by side, leaning on each other, their foot at (x, y), at q px to each of their units. They sway their tails, and now and then one lays its head on the other's. */
function theCats(x, y, q) {
  let h = '';
  for (const k of [0, 1]) {
    const side = k ? 1 : -1; // (the second one is the first turned over)
    /** Their drawings, as they are for this one. */
    const way = (inner) => (k ? turned(inner) : inner);
    /** A box that reaches [out, up, in, down] from a point, for this side. */
    const box = ([o, u, i, d]) => (k ? [i, u, o, d] : [o, u, i, d]);
    const at = x + side * 21 * q;
    h += piece(
      'valentine-catstail',
      at + side * 11 * q,
      y - 6 * q,
      q,
      box([36, 6, 36, 80]),
      way(catTail(COATS[k])),
      {
        '--turn': deg(side * -3),
      }
    );
    h += piece('', at, y, q, box([38, 50, 18, 4]), way(catBody(COATS[k])));
    h += piece(
      'valentine-nuzzle',
      at + side * 1 * q,
      y - 46 * q,
      q,
      box([22, 40, 25, 5]),
      way(catHead(COATS[k])),
      {
        '--turn': deg(side * -7),
        '--delay': `${-k * 5.5}s`,
      }
    );
  }
  return h;
}

/** A swan on the water (its waterline is y = 0), its breast near x = 0, looking right with its head bowed: half of the heart that it makes with another one. */
const swan = () =>
  `<path d="M-6-3C-24 8-96 10-128-4C-150-14-158-34-166-46C-150-46-140-42-132-44C-138-52-138-58-142-66C-128-64-116-56-104-56C-80-66-44-58-26-42Z" ${ink('#fff6f4')}/>
  <path d="M-128-4C-150-14-158-34-166-46C-150-46-140-42-132-44C-122-28-92-14-52-16C-32-17-18-10-6-3C-24 8-96 10-128-4Z" ${ink('#f4bccb')}/>
  <path d="M-142-66C-128-64-116-56-104-56C-84-64-58-60-42-52C-36-30-66-18-92-24C-116-30-130-44-142-66Z" ${ink('#ffffff')}/>
  <path d="M-126-58C-112-44-96-38-78-38M-112-55C-100-46-86-43-68-45M-122-45C-108-34-92-29-74-29" ${pen('#f0c3d0', 3.2)}/>
  <path d="M-18-10C2-18-2-40-20-56C-50-82-62-112-44-134C-30-150-8-146-4-128" ${pen('#fff6f4', 19)}/>
  <path d="M-24-6C-9-20-10-38-27-53C-58-80-71-114-51-139" ${pen('#f4bccb', 4, 0.8)}/>
  <ellipse cx="-5" cy="-125" rx="11.500" ry="14.500" transform="rotate(-14 -5 -125)" ${ink('#fff6f4')}/>
  <path d="M-10-115L9-88Q12-92 7-118Z" ${ink('#ff8a4a')}/><path d="M-11-118Q-8-104-1-101Q3-109 7-119Q-2-125-11-118Z" ${ink('#33162f')}/><circle cx="-8" cy="-127" r="2.200" ${ink('#33162f')}/>`;

// One of the swans with its reflection, and how far that reaches from its breast: [back, up, front, down].
const mirrored = () => `<g transform="scale(1 -.62)" style="opacity:.3">${swan()}</g>${swan()}`;

const SWAN = [170, 154, 14, 98];

/** Two swans that meet, their necks a heart between them, on the water at (x, y), at q px to each of their units. Every so often they part a little and meet again, and a heart goes up. */
function theSwans(x, y, q) {
  const rings = `<path d="M-190 2h70M-60 9h120M120 3h76M-150 16h60M96 18h54M-34 24h66" ${pen('#ffe3e0', 2.6, 0.55)}/>`;
  return (
    piece('', x, y, q, [194, 4, 200, 30], rings) +
    piece('valentine-swan', x - 9 * q, y, q, SWAN, mirrored(), {
      '--part': `${fx(-16 * q)}px`,
      '--turn': '-1.5deg',
    }) +
    piece('valentine-swan', x + 9 * q, y, q, [SWAN[2], SWAN[1], SWAN[0], SWAN[3]], turned(mirrored()), {
      '--part': `${fx(16 * q)}px`,
      '--turn': '1.5deg',
    }) +
    piece(
      'valentine-kiss',
      x,
      y - 150 * q,
      q,
      [16, 16, 16, 16],
      `<path d="${heart(0, 0, 14)}" ${ink('#ff5c80')}/><path d="${oval(-6, -6, 2.4, 3.6, 30)}" ${ink('#ffffff', 0.6)}/>`,
      { '--up': `${fx(-64 * q)}px` }
    )
  );
}

/** An otter on its back in the water, its head to the left, about 100 long: `c` its coat, `f` its face and belly. side: 1 when its free paw is the upper one, -1 for the lower. */
const otter = (c, f, side) =>
  `<path d="M58-3Q82-10 100-2Q84 7 58 6Z" ${ink(mix(c, '#2a1024', 0.18))}/><path d="M50-10Q66-21 71-13Q70-6 54-3ZM50 10Q67 19 71 12Q69 5 54 3Z" ${ink(mix(c, '#2a1024', 0.25))}/>
  <path d="M-34-12Q8-22 46-13Q62-8 62 0Q62 9 46 13Q8 21-34 12Z" ${ink(c)}/><path d="M-30-7Q8-13 42-8Q52-5 52 0Q52 5 42 8Q8 13-30 7Z" ${ink(f)}/>
  <circle cx="-54" cy="-16" r="5.500" ${ink(c)}/><circle cx="-54" cy="16" r="5.500" ${ink(c)}/><circle cx="-54" cy="-16" r="2.700" ${ink(f)}/><circle cx="-54" cy="16" r="2.700" ${ink(f)}/>
  <ellipse cx="-46" cy="0" rx="20" ry="19" ${ink(c)}/><ellipse cx="-37" cy="0" rx="12.500" ry="13.500" ${ink(f)}/>
  <ellipse cx="-40.500" cy="0" rx="3.600" ry="4.800" ${ink('#33162f')}/><path d="M-37 0h3.500M-33.500 0q3-1 3-5M-33.500 0q3 1 3 5" ${pen('#33162f', 1.7)}/>
  <path d="M-47-10q-4 3 0 6M-47 4q-4 3 0 6" ${pen('#33162f', 2.1)}/><path d="M-36-10l5-3.500M-34.500-8l6-2M-36 10l5 3.500M-34.500 8l6 2" ${pen('#33162f', 0.9, 0.5)}/>
  <path d="M-20 ${-11 * side}Q-6 ${-9 * side}-2 ${-2 * side}" ${pen(c, 7)}/><circle cx="-1" cy="${-1 * side}" r="4" ${ink(mix(c, '#2a1024', 0.25))}/>`;

/** The two otters asleep, holding paws so that the river can't part them, with the rings they make in the water. */
const otters = () =>
  `<path d="${oval(8, 0, 104, 46)}" ${pen('#ffe3e0', 2.6, 0.45)}/><path d="${oval(8, 0, 128, 58)}" ${pen('#ffe3e0', 2, 0.25)}/>
  ${put(otter('#7a4a3a', '#f3cfae', 1), 0, -20, 1)}${put(otter('#5d3a45', '#e9c3b4', -1), 2, 21, 0.96)}
  <path d="M-14-11Q-11-4-9 0" ${pen('#7a4a3a', 7.5)}/><path d="M-12 12Q-10 6-9 2" ${pen('#5d3a45', 7.5)}/><circle cx="-9" cy=".5" r="5" ${ink('#53303a')}/>`;

/** One of the mice in the balloon's basket, from the waist up (y = 0), looking out: `c` its fur, `s` its scarf. */
const mouse = (c, s) =>
  `<circle cx="-9" cy="-25" r="8" ${ink(c)}/><circle cx="9" cy="-25" r="8" ${ink(c)}/><circle cx="-9" cy="-25" r="4.800" ${ink('#ffb0be')}/><circle cx="9" cy="-25" r="4.800" ${ink('#ffb0be')}/>
  <path d="M-9 0Q-10-10 0-10Q10-10 9 0Z" ${ink(c)}/><ellipse cx="0" cy="-16" rx="10.500" ry="9.500" ${ink(c)}/><path d="M-8.500-8.500Q0-4.500 8.500-8.500L8-4.500Q0-1-8-4.500Z" ${ink(s)}/>
  <circle cx="-4" cy="-17" r="1.700" ${ink('#33162f')}/><circle cx="4" cy="-17" r="1.700" ${ink('#33162f')}/><circle cx="0" cy="-13" r="1.700" ${ink('#ff7f98')}/>`;

/** A hot air balloon in the shape of a heart, with two mice in its basket; its foot is (0, 0) and it's some 214 high. */
const balloon = () => {
  const [x, y, q] = [0, -132, 84];
  return `<clipPath id="valentine-balloon"><path d="${heart(x, y, q)}"/></clipPath>
  <path d="M-17-22L-40-90M17-22L40-90M-9-22L-14-64M9-22L14-64" ${pen('#6b3044', 1.8)}/>
  <g clip-path="url(#valentine-balloon)"><path d="M-90-230H90V-40H-90Z" ${ink('#ef4468')}/>
  <path d="M0-180C-34-226-60-214-62-180C-62-130-26-92-3-54H3C26-92 62-130 62-180C60-214 34-226 0-180Z" ${ink('#ffd9d9')}/>
  <path d="M0-180C-16-216-30-208-30-178C-28-130-12-92-2-54H2C12-92 28-130 30-178C30-208 16-216 0-180Z" ${ink('#ef4468')}/>
  <path d="M34-230H96V-40H-6C40-88 74-140 34-230Z" ${ink('#7a1240', 0.24)}/><path d="${oval(-52, -174, 13, 24, 28)}" ${ink('#ffffff', 0.34)}/></g>
  ${put(mouse('#cdb7c4', '#ffc978'), -8, -20, 0.62)}${put(mouse('#8d6a7c', '#ef4468'), 8.5, -20, 0.62)}
  <path d="M-19-23H19L15-1Q0 2-15-1Z" ${ink('#b06a3c')}/><path d="M-19-23H19L18.200-18H-18.200Z" ${ink('#d8925a')}/><path d="M-16-12Q0-9 16-12M-9-18L-7.500-1M0-18V0M9-18L7.500-1" ${pen('#7d4226', 1.3, 0.7)}/>`;
};

/** A rose from above, `q` from its middle to its edge: `c` its colour. */
const rose = (x, y, q, c, turn = 0) => {
  const dark = mix(c, '#4a0a2a', 0.42);
  let petals = '';
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    petals += oval(Math.cos(a) * 5.6, Math.sin(a) * 5.6, 5.6, 4.9, (a * 180) / Math.PI + 90);
  }
  return `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${turn}) scale(${fx(q / 10.4)})"><path d="${petals}" ${ink(mix(c, '#4a0a2a', 0.18))}/><path d="${ring(0, 0, 7.4)}" ${ink(c)}/>
  <path d="M-6.600-2.600Q-3.500-7.800 2.600-6.900M6.900-1.200Q7 4.800 1.600 7M-6.800 1.400Q-5.400 5.600-1.800 6.800" ${pen(dark, 1.1, 0.75)}/><path d="${ring(0.2, 0, 4.4)}" ${ink(mix(c, '#ffffff', 0.2))}/>
  <path d="M-3.600 .6Q-3.400-3.600 .6-3.700Q4-3.200 3.600 .6Q2.800 3.200-.2 2.800Q-2.200 2-1.400 0Q-.4-1.500 1.300-.5" ${pen(dark, 1.2)}/></g>`;
};

/** A bush of roses: leaves in a heap about (x, y), `w` wide and `h` high, with n roses on it. big: about how big a rose is, from its middle to its edge. */
function roseBush(r, x, y, w, h, n, big = Math.min(w, h * 1.5) * 0.095) {
  const leaves = ['', '', ''];
  for (let i = 0; i < n * 11; i++) {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r());
    leaves[i % 3] += oval(
      x + Math.cos(a) * d * w * 0.52,
      y + Math.sin(a) * d * h * 0.52,
      big * 0.58 + 3,
      big * 0.32 + 1.8,
      r() * 180
    );
  }
  let art =
    `<path d="${oval(x, y, w * 0.5, h * 0.5)}" ${ink('#1f2f3a')}/>` +
    leaves.map((d, i) => `<path d="${d}" ${ink(['#1d3b3c', '#2b5a49', '#3d7a58'][i])}/>`).join('');
  const spots = [];
  for (let tries = 0; spots.length < n && tries < 500; tries++) {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r()) * 0.46;
    const q = between(r, 0.8, 1.2) * big;
    const [u, v] = [x + Math.cos(a) * d * w, y + Math.sin(a) * d * h];
    if (spots.some(([a2, b2, q2]) => Math.hypot(a2 - u, b2 - v) < (q + q2) * 0.86)) continue;
    spots.push([u, v, q]);
  }
  spots.forEach(
    ([u, v, q], i) => (art += rose(u, v, q, [RED, '#ff7d9c', '#e23d63', '#ffd3d6'][i % 4], fx(r() * 360)))
  );
  return art;
}

/** A lamp on the bank, `h` high above y, with a heart of glass at the top, and its foot `more` px below y, at x. (Its light is a piece of its own: lampLight.) */
const lamp = (x, y, h, more = 0) =>
  put(
    `<path d="M0 ${fx((more * 104) / h)}V-76" ${pen('#2c1034', 4)}/><path transform="translate(0 ${fx((more * 104) / h)})" d="M-7 0H7L4-8H-4Z" ${ink('#2c1034')}/><path d="M-9-72Q0-66 9-72" ${pen('#2c1034', 2.6)}/>
    <path d="${heart(0, -88, 15)}" ${ink('#ffe3a6')}/><path d="${heart(0, -87, 9.5)}" ${ink('#fff8e2')}/><path d="${heart(0, -88, 15)}" ${pen('#2c1034', 2.4)}/>`,
    x,
    y,
    h / 104
  );

/** The light round a lamp's heart, which grows and fades a little: the lamp's foot is at (x, y), and it's `h` high. */
const lampLight = (x, y, h, delay) =>
  piece(
    'valentine-light',
    x,
    y - (88 * h) / 104,
    h / 104,
    [42, 42, 42, 42],
    '<circle r="42" style="fill:url(#valentine-warmth)"/>',
    { '--delay': `${delay}s` }
  );

/**
 * Hearts on a string, as a picture that sways: from (x0, y0) to (x1, y1), hanging down `sag` px in the
 * middle, n of them, `q` big, in these colours by turns.
 */
function garland([x0, y0], [x1, y1], sag, n, q, colours, delay) {
  /** A place along it. */
  const at = (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + sag * 4 * t * (1 - t)];
  let h = `<path d="M${fx(x0)} ${fx(y0)}Q${fx((x0 + x1) / 2)} ${fx((y0 + y1) / 2 + sag * 2)} ${fx(x1)} ${fx(y1)}" ${pen('#ffd9c8', Math.max(1, q * 0.12), 0.8)}/>`;
  const lots = colours.map(() => ['', '']);
  for (let i = 0; i < n; i++) {
    const [x, y] = at((i + 0.5) / n);
    lots[i % colours.length][0] += heart(x, y + q * 0.75, q);
    lots[i % colours.length][1] += oval(x - q * 0.46, y + q * 0.4, q * 0.16, q * 0.24, 30);
  }
  lots.forEach(
    ([a, b], i) => (h += `<path d="${a}" ${ink(colours[i])}/><path d="${b}" ${ink('#ffffff', 0.5)}/>`)
  );
  const top = Math.min(y0, y1) - q * 0.2;
  const box = [x0 - q, top, x1 - x0 + q * 2, Math.max(y0, y1) + sag + q * 1.8 - top];
  return sprite('valentine-swag', ...box, box.map(fx).join(' '), h, { '--delay': `${fx(delay)}s` });
}

/** The colours and lights that the pictures share. */
const PAINT = () =>
  lin('valentine-dusk', [
    [0, '#2f1249'],
    [0.2, '#5d1d61'],
    [0.42, '#a83068'],
    [0.66, '#ea6076'],
    [0.86, '#ff9f86'],
    [1, '#ffcf9a'],
  ]) +
  lin('valentine-river', [
    [0, '#ffc398'],
    [0.1, '#f98d86'],
    [0.34, '#c44a75'],
    [0.7, '#6d2465'],
    [1, '#3c1549'],
  ]) +
  lin('valentine-stone', [
    [0, '#9a5d78'],
    [1, '#5a2c58'],
  ]) +
  rad('valentine-sun', [
    [0, '#fff2cf', 1],
    [0.2, '#ffe0a0', 0.75],
    [0.55, '#ffb27c', 0.28],
    [1, '#ff9a78', 0],
  ]) +
  rad('valentine-warmth', [
    [0, '#ffe9b0', 0.85],
    [0.4, '#ffc27a', 0.35],
    [1, '#ff9a78', 0],
  ]) +
  lin('valentine-paper', [
    [0, '#ff6f8b'],
    [0.6, '#ff9a86'],
    [1, '#ffe08a'],
  ]);

/** A cloud of puffs about (x, y), `q` big, lit from below, drifting a little; `shape`: 'heart', or a plain long one. */
function cloud(r, x, y, q, shape, c, light) {
  let [top, low] = ['', ''];
  const n = shape === 'heart' ? 22 : 11;
  for (let i = 0; i < n; i++) {
    let [u, v, s] = [0, 0, 0];
    if (shape === 'heart') {
      const t = (i / n) * Math.PI * 2;
      u = (16 * Math.sin(t) ** 3) / 17;
      v = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17;
      s = between(r, 0.2, 0.29);
    } else {
      u = (i / (n - 1)) * 2 - 1;
      v = -0.16 * (1 - u * u) * between(r, 0.4, 1.4);
      s = 0.1 + 0.2 * (1 - u * u) * between(r, 0.7, 1.2);
    }
    low += ring(u * 100, v * 100 + 5, s * 100);
    top += ring(u * 100, v * 100 - 2, s * 94);
  }
  const fill = shape === 'heart' ? heart(0, -2, 98) : '';
  const box = shape === 'heart' ? [128, 112, 128, 128] : [132, 66, 132, 46];
  return piece('valentine-puff', x, y, q / 100, box, `<path d="${low}${fill}" ${ink(light)}/><path d="${top}${fill}" ${ink(c)}/>`, { '--dx': `${fx(q * between(r, 0.12, 0.2) * (r() < 0.5 ? -1 : 1))}px`, '--d': `${fx(between(r, 26, 40))}s`, '--delay': `${fx(-r() * 40)}s` }); // prettier-ignore
}

/** The town on the far bank: little houses with lights on, about the line y. s: how wide a house is. */
function town(r, x0, x1, y, s) {
  let [walls, roofs, lights] = ['', '', ''];
  for (let x = x0; x < x1; x += s * between(r, 0.82, 1.2)) {
    const [w, h] = [s * between(r, 0.7, 0.95), s * between(r, 0.5, 1.05)];
    walls += `M${fx(x)} ${fx(y + 4)}V${fx(y - h)}h${fx(w)}V${fx(y + 4)}Z`;
    roofs += `M${fx(x - s * 0.07)} ${fx(y - h)}L${fx(x + w / 2)} ${fx(y - h - s * between(r, 0.3, 0.5))}L${fx(x + w + s * 0.07)} ${fx(y - h)}Z`;
    for (const u of [0.2, 0.58])
      if (r() < 0.8)
        lights += `M${fx(x + w * u)} ${fx(y - h * 0.72)}h${fx(w * 0.2)}v${fx(s * 0.2)}h${fx(-w * 0.2)}Z`;
  }
  return `<path d="${walls}" ${ink('#7b2c62')}/><path d="${roofs}" ${ink('#5f2056')}/><path d="${lights}" ${ink('#ffd98f')}/>`;
}

/** Round trees along a line, some of them hearts: n between x0 and x1, their feet at y, about s big. */
function trees(r, x0, x1, y, s, n) {
  let [a, b, trunks] = ['', '', ''];
  for (let i = 0; i < n; i++) {
    const x = x0 + ((x1 - x0) * (i + between(r, 0.2, 0.8))) / n;
    const q = s * between(r, 0.75, 1.15);
    trunks += `M${fx(x)} ${fx(y + 2)}V${fx(y - q)}`;
    if (i % 3 === 1) {
      a += heart(x, y - q * 1.25, q * 0.68);
      b += heart(x - q * 0.1, y - q * 1.32, q * 0.48);
    } else {
      a += oval(x, y - q * 1.2, q * 0.5, q * 0.62);
      b += oval(x - q * 0.1, y - q * 1.3, q * 0.34, q * 0.42);
    }
  }
  return `<path d="${trunks}" ${pen('#4a1a45', Math.max(1.5, s * 0.09))}/><path d="${a}" ${ink('#8c2f66')}/><path d="${b}" ${ink('#b4456f')}/>`;
}

/**
 * The bridge from side to side, W px: the top of its wall at y, `t` thick there, over an arch (its middle at cx, `aw` from there to
 * its sides, reaching down to the water at `water`), of big stones. Gives its picture (art) and how high its top is at x (top).
 */
function bridge(r, W, y, t, water, cx, aw) {
  /** How high its top is at x: it rises a little to the middle. */
  const top = (x) => y + t * 0.5 * ((x - cx) / (W * 0.5)) ** 2;
  let line = '';
  for (let i = 0; i <= 24; i++) line += `${i ? 'L' : 'M'}${fx((W * i) / 24)} ${fx(top((W * i) / 24))}`;
  const spring = water + 2;
  const high = spring - (y + t * 1.12);
  const arch = `M${fx(cx - aw)} ${fx(spring)}A${fx(aw)} ${fx(high)} 0 0 1 ${fx(cx + aw)} ${fx(spring)}`;
  let art = `<path d="${line}V${fx(spring)}H${fx(cx + aw)}A${fx(aw)} ${fx(high)} 0 0 0 ${fx(cx - aw)} ${fx(spring)}H0Z" style="fill:url(#valentine-stone)"/>`;
  let [dark, lit] = ['', ''];
  for (let i = 0; i < 70; i++) {
    const [x, v] = [r() * W, r()];
    const yy = top(x) + t * 0.5 + v * (spring - y - t * 0.6);
    // (none in the arch, or half under water)
    const inside = ((x - cx) / (aw * 1.14)) ** 2 + ((yy - spring) / (high * 1.18)) ** 2 < 1;
    if (inside || yy > spring - t * 0.1) continue;
    const w = t * between(r, 0.3, 0.62);
    if (i % 2) dark += oval(x, yy, w, t * 0.15);
    else lit += oval(x, yy, w, t * 0.14);
  }
  art += `<path d="${dark}" ${ink('#6d3763')}/><path d="${lit}" ${ink('#a86a83', 0.75)}/>`;
  art += `<path d="${arch}" ${pen('#c98a93', t * 0.22)}/><path d="${arch}" style="fill:none;stroke:#7d4568;stroke-linecap:butt;stroke-width:${fx(t * 0.22)};stroke-dasharray:${fx(t * 0.05)} ${fx(t * 0.3)}"/>`;
  art += `<path d="${line}" ${pen('#e9a79a', t * 0.26)}/><path d="${line}" transform="translate(0 ${fx(-t * 0.08)})" ${pen('#ffd3b0', t * 0.07)}/>`;
  return { art, top };
}

/** Light of the low sun on the water about cx, from the river's end at `line` down to H: two pictures that take turns. M: the shorter side of the place it's in. */
function glitter(r, cx, line, H, M) {
  const far = M * 0.36;
  let h = '';
  for (const k of [0, 1]) {
    let d = '';
    for (let i = 0; i < 26; i++) {
      const v = r() ** 1.4;
      const w = M * (0.02 + v * 0.07) * between(r, 0.6, 1.3);
      d += `M${fx(cx + (r() - 0.5) * M * (0.16 + v * 0.42) - w)} ${fx(line + 3 + v * (H - line) * 0.9)}h${fx(w * 2)}`;
    }
    const box = [cx - far, line, far * 2, H - line];
    h += sprite('valentine-glitter', ...box, box.map(fx).join(' '), `<path d="${d}" ${pen('#ffe6b8', M * 0.006, 0.7)}/>`, { '--delay': `${-k * 3}s` }); // prettier-ignore
  }
  return h;
}

/** Rose petals coming down over a place W x H px, three at a time, turning. M: its shorter side. */
function petalFall(r, W, H, M) {
  let h = '';
  const lots = Math.round(Math.min(11, Math.max(6, (W * H) / 62000)));
  for (let i = 0; i < lots; i++) {
    const s = M * 0.12 + 18;
    let inner = '';
    for (let k = 0; k < 3; k++) {
      const [x, y, q] = [between(r, 14, 86), between(r, 14, 86), between(r, 0.8, 1.25)];
      inner += `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(r() * 360)}) scale(${fx(q)})"><path d="M0 6.500C-6.500 3-7-5.500-2-6.800Q0-5.400 2-6.800C7-5.500 6.500 3 0 6.500Z" ${ink([RED, '#ff8fa9', ROSE, BLUSH][(i + k) % 4])}/><path d="M0 5Q-2.500 0-1-5" ${pen('#ffffff', 0.9, 0.4)}/></g>`;
    }
    h += sprite(
      'valentine-petals',
      ((i + between(r, 0.1, 0.9)) / lots) * W - s / 2,
      0,
      s,
      s,
      '0 0 100 100',
      inner,
      {
        '--from': `${fx(-s)}px`,
        '--to': `${fx(H)}px`,
        '--drift': `${fx(between(r, -90, 40))}px`,
        '--turn': deg(between(r, -260, 260)),
        '--rest': fx(((i * 0.618) % 1) * 0.86),
        '--d': `${fx(between(r, 15, 24))}s`,
        '--delay': `${fx(-r() * 24)}s`,
      }
    );
  }
  return h;
}

/** How fast the river takes the otters along: so many of their units a second. */
const FLOW = 9;

/** The two otters, drifting across W px at the height y, at q px to each of their units. rest: how far across they are when nothing moves (0 to 1). */
function theOtters(W, y, q, rest) {
  const [l, u, w, d] = [126, 62, 142, 62];
  const vars = {
    '--from': `${fx(W + l * q)}px`,
    '--to': `${fx(-w * q)}px`,
    '--rest': `${fx(W * rest)}px`,
    '--d': `${fx((W + (l + w) * q) / (FLOW * q))}s`,
    '--delay': `${fx(-(W * (1 - rest) + l * q) / (FLOW * q))}s`,
  };
  return joint('valentine-drift', 0, y, piece('valentine-bob', 0, 0, q, [l, u, w, d], otters()), vars);
}

/** Cupid's arrow, 60 long, its point at (0, 0), flying to the right. */
const ARROW = `<path d="M-52 0H-10" ${pen('#ffd98a', 3)}/><path d="M-60-7L-52 0L-60 7M-54-7L-46 0L-54 7" ${pen('#ff9db3', 3)}/><path d="${heart(0, 0, 9)}" transform="translate(-6 0) rotate(-90)" ${ink('#ff3f68')}/><path d="M-9-5q-2 1-2 3" ${pen('#ffd0da', 1.6)}/>`;

/** One of the owl's wings, spread, from his shoulder at (0, 0) out to the right. */
const owlWing = () =>
  `<path d="M-2 4C12-24 40-36 66-32Q64-25 54-20Q57-14 46-9Q47-3 34 1Q33 7 20 8Q10 14 0 12Z" ${ink('#c98545')}/><path d="M-2 4C12-24 40-36 66-32Q50-26 34-18Q18-8 10 4Z" ${ink('#eab16c')}/>
  <path d="M54-20Q44-16 34-15M46-9Q36-6 27-7M34 1Q26 2 19 0" ${pen('#8f5527', 1.6, 0.7)}/><path d="M12-8l3 2M22-15l3 2M32-21l3 2M20-4l3 2" ${pen('#fff3e0', 2, 0.9)}/>`;

/** Cupid's bow, held at (40, -2): `drawn` with the arrow on its string, or let go. */
const bow = (drawn) =>
  `<path d="${drawn ? 'M31-31L9-2L31 27' : 'M31-31V27'}" ${pen('#fff3e0', 1.5)}/><path d="M31-31Q36-35 33-38M31 27Q36 31 33 34M31-31C46-24 40-8 41-2C40 4 46 20 31 27" ${pen('#b9772c', 5)}/><path d="M31-31C46-24 40-8 41-2C40 4 46 20 31 27" ${pen('#ffd27a', 2.6)}/>${drawn ? `<g transform="translate(62 -2) scale(.9)">${ARROW}</g>` : ''}`;

/** A barn owl from the front, its middle at (0, 0) and some 100 high, with a wreath of roses and a sash: Cupid, but for his wings and his bow. */
const owl = () => {
  let wreath = '';
  for (let i = 0; i < 7; i++) {
    const a = ((i - 3) / 3) * 0.98;
    const [x, y] = [Math.sin(a) * 26, -36 - Math.cos(a) * 21];
    wreath += `<path d="${oval(x - 4, y + 1, 4.6, 2.2, (a * 180) / Math.PI - 30)}${oval(x + 4, y + 1, 4.6, 2.2, (a * 180) / Math.PI + 30)}" ${ink('#ffc95e')}/>`;
    if (i % 2 === 0) wreath += rose(x, y, 4.4, [RED, '#ff8fa9'][(i / 2) % 2]);
  }
  return `<path d="M-10 22L-15 45L-6 41L0 48L6 41L15 45L10 22Z" ${ink('#c98545')}/><path d="M-5 24L-6 41M5 24L6 41M0 24V46" ${pen('#8f5527', 1.4, 0.7)}/>
  <path d="M-22-24Q-28 8-13 26Q0 36 13 26Q28 8 22-24Z" ${ink('#eab16c')}/><path d="M-16-24Q-20 6-10 22Q0 30 10 22Q20 6 16-24Z" ${ink('#fff6ea')}/>
  <path d="M-8 6l.1 2M0 12l.1 2M7 7l.1 2M-4 19l.1 2M5 18l.1 2M-11-1l.1 2M11-2l.1 2" ${pen('#d9a066', 2.2)}/>
  <path d="M-21-18Q-2-8 17 16" ${pen('#c0203f', 8)}/><path d="M-21-19.500Q-2-9.500 18 14" ${pen('#ff6f8b', 2.2, 0.8)}/><path d="${heart(-2, -5.5, 6.5)}" ${ink('#ffd27a')}/><path d="M-6-8.500q.5-1.500 2-1.700" ${pen('#fff8e2', 1.4)}/>
  <ellipse cx="0" cy="-36" rx="28" ry="23.500" ${ink('#eab16c')}/><path d="M-26-30Q-20-14 0-12Q20-14 26-30Q22-18 0-15Q-22-18-26-30Z" ${ink('#c98545')}/>
  <path d="${heart(0, -33, 23)}" ${ink('#c98545')}/><path d="${heart(0, -33.3, 21)}" ${ink('#fffaf2')}/>
  <path d="M-3-29Q0-32 3-29L0-20Z" ${ink('#ffb08a')}/><path d="M0-30V-21" ${pen('#e0835c', 0.9)}/><path d="${ring(-15, -27, 3.6)}${ring(15, -27, 3.6)}" ${ink('#ff9db3', 0.7)}/>${wreath}`;
};

/** The owl's eyes: 'open', or shut with joy. */
const owlEyes = (how) =>
  how === 'open'
    ? `<path d="${oval(-9.5, -36.5, 4.8, 5.6)}${oval(9.5, -36.5, 4.8, 5.6)}" ${ink(INK)}/><path d="${ring(-11, -38.6, 1.7)}${ring(8, -38.6, 1.7)}${ring(-8, -34.6, 0.8)}${ring(11, -34.6, 0.8)}" ${ink('#ffffff')}/>`
    : `<path d="M-14.500-35Q-9.500-41-4.500-35M4.500-35Q9.500-41 14.500-35" ${pen(INK, 2.6)}/>`;

/** One of the owl's legs, along this path, and the foot at its end, (x, y). */
const leg = (d, x, y) =>
  `<path d="${d}" ${pen('#b9732f', 8.6)}/><path d="${d}" ${pen('#f0bd7c', 5.6)}/><path d="${ring(x, y, 4.6)}" ${ink('#ffb08a')}/><path d="M${x - 2.4} ${y - 1.6}v3.600M${x + 1.2} ${y - 1.8}v3.800" ${pen('#d9784e', 1.1)}/>`;

/** The bow as the owl holds it, in one foot: `drawn`, with the arrow on its string in the other, or let go. */
const heldBow = (drawn) =>
  `${drawn ? '' : leg('M-9 25Q-10 29-10 31', -10, 32)}${bow(drawn)}${leg('M11 25Q30 26 40 2', 41, -2)}${drawn ? leg('M-9 25Q-6 6 6 0', 8, -2) : ''}`;

/** The owl in the air, his middle at (0, 0), at q px to each of his units, beating his wings: with his bow drawn and let go, and his eyes open and shut, one over the other (the styles say which of them shows). */
function flyingOwl(q) {
  const all = [44, 74, 72, 50];
  const wing = [6, 42, 70, 18];
  const parts =
    piece('valentine-wing', 17 * q, -16 * q, q, wing, owlWing(), { '--turn': '34deg' }) +
    piece('valentine-wing', -17 * q, -16 * q, q, [wing[2], wing[1], wing[0], wing[3]], turned(owlWing()), { '--turn': '-34deg' }) +
    piece('', 0, 0, q, all, owl()) +
    piece('valentine-eyes', 0, 0, q, all, owlEyes('open')) +
    piece('valentine-glad', 0, 0, q, all, owlEyes('shut')) +
    piece('valentine-aim', 0, 0, q, all, heldBow(true)) +
    piece('valentine-loose', 0, 0, q, all, heldBow(false)); // prettier-ignore
  return joint('valentine-hover', 0, 0, parts);
}

/** A paper lantern in the shape of a heart, lit from inside, some 40 across, about (0, 0). */
const LANTERN = `<circle r="44" style="fill:url(#valentine-warmth);fill-opacity:.8"/><path d="${heart(0, 0, 20)}" style="fill:url(#valentine-paper)"/><path d="${heart(0, 3, 11)}" ${ink('#fff3c4', 0.75)}/><path d="M0-10.800Q-9-2 0 18.400Q9-2 0-10.800" ${pen('#d94a6a', 1.1, 0.6)}/><path d="${heart(0, 0, 20)}" ${pen('#ffd9a0', 1.4)}/><path d="M0 18.400v5M-3 23.400h6" ${pen('#8a3a4a', 1.6)}/>`;

/** The outline of the sky's heart as places, evenly from its dip round to the right: n of them, in parts of its half width. */
function outline(n) {
  // (the right side, in curves as `heart` has them, then the left one)
  const curves = [
    [0, -0.54, 0.08, -0.76, 0.26, -0.9, 0.5, -0.9],
    [0.5, -0.9, 0.74, -0.9, 1, -0.7, 1, -0.34],
    [1, -0.34, 1, 0.14, 0.5, 0.52, 0, 0.92],
  ];
  const right = [];
  for (const [ax, ay, bx, by, gx, gy, dx, dy] of curves)
    for (let i = 0; i < 40; i++) {
      const [t, u] = [i / 40, 1 - i / 40];
      const [a, b, c, d] = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
      right.push([a * ax + b * bx + c * gx + d * dx, a * ay + b * by + c * gy + d * dy]);
    }
  const all = [...right, [0, 0.92], ...right.reverse().map(([x, y]) => [-x, y])];
  const far = [0];
  for (let i = 1; i < all.length; i++)
    far.push(far[i - 1] + Math.hypot(all[i][0] - all[i - 1][0], all[i][1] - all[i - 1][1]));
  return Array.from({ length: n }, (_, k) => all[far.findIndex((d) => d >= (far[far.length - 1] * k) / n)]);
}

/** A star that shines: four thin rays, in a 40 x 40 box about (0, 0). */
const STAR = `<circle r="9" ${ink('#ffb3c4', 0.5)}/><path d="M0-20C1.200-4.500 4.500-1.200 20 0C4.500 1.200 1.200 4.500 0 20C-1.200 4.500-4.500 1.200-20 0C-4.500-1.200-1.200-4.500 0-20Z" ${ink('#fffbea')}/>`;

// When the arrow is at the heart's dip, and when it has been all the way round (seconds into the win: the keyframes of valentine-arrow go by these too).
const ROUND = [1.2, 2.3];

/** The heart in the sky, about (x, y), `q` px from there to its sides: stars that come out where the arrow (`from`: the bow, seen from the heart's middle, and s its size) goes by, and then it beats, twice. */
function skyHeart(r, x, y, q, from, s) {
  const spots = outline(32);
  const big = Math.min(q, 260);
  let inner = piece('valentine-blush', 0, 0, q / 100, [104, 94, 104, 96], `<path d="${heart(0, 0, 100)}" ${ink('#ff7f9c', 0.34)}/><path d="${heart(0, 0, 100)}" ${pen('#ffd9e0', 1.6, 0.8)}/>`); // prettier-ignore
  /** When the arrow goes by the star i. */
  const when = (i) => ({ '--t': `${fx(ROUND[0] + ((ROUND[1] - ROUND[0]) * i) / spots.length)}s` });
  // every other star is a big one, that comes out by itself; the little ones between come two at a time, as one picture
  for (let i = 0; i < spots.length; i += 2)
    inner += piece('valentine-star', spots[i][0] * q, spots[i][1] * q, big * between(r, 0.0054, 0.007), [20, 20, 20, 20], STAR, when(i)); // prettier-ignore
  for (let i = 1; i < spots.length; i += 4) {
    const two = [spots[i], spots[i + 2]].map(([u, v]) => [u * q, v * q, big * between(r, 0.0032, 0.0042)]);
    const [xs, ys] = [0, 1].map((k) => two.map((star) => star[k]));
    const [x0, y0] = [Math.min(...xs) - 20, Math.min(...ys) - 20];
    const [w, h] = [Math.max(...xs) + 20 - x0, Math.max(...ys) + 20 - y0];
    inner += sprite('valentine-part valentine-dust', x0, y0, w, h, `${fx(x0)} ${fx(y0)} ${fx(w)} ${fx(h)}`, two.map(([x1, y1, k]) => put(STAR, x1, y1, k)).join(''), when(i + 1)); // prettier-ignore
  }
  const arrow = piece('valentine-arrow', 0, 0, s, [64, 12, 6, 12], ARROW, {
    '--u': `${fx(q)}px`,
    '--from-x': `${fx(from[0])}px`,
    '--from-y': `${fx(from[1])}px`,
    '--aim': deg((Math.atan2(-0.54 * q - from[1], -from[0]) * 180) / Math.PI),
  });
  let burst = '';
  for (let i = 0; i < 12; i++) {
    const [a, d] = [(i / 12) * Math.PI * 2 + r(), between(r, 26, 46)];
    burst += `<path d="${heart(Math.cos(a) * d, Math.sin(a) * d, between(r, 2.4, 4.6))}" ${ink([RED, '#ff8fa9', CREAM, GOLD][i % 4])}/>`;
  }
  inner += piece('valentine-burst', 0, 0, q / 80, [52, 52, 52, 52], burst);
  return joint('valentine-sky-heart', x, y, inner) + joint('', x, y, arrow);
}

/** A little heart that goes up from (x, y), `size` px across, at `t` seconds. up: how far. */
const rising = (r, x, y, size, t, up) =>
  piece(
    'valentine-rise',
    x,
    y,
    size / 28,
    [15, 15, 15, 15],
    `<path d="${heart(0, 0, 14)}" ${ink([RED, '#ff8fa9', BLUSH, '#ff5c80'][Math.floor(r() * 4)])}/>`,
    {
      '--t': `${fx(t)}s`,
      '--up': `${fx(-up)}px`,
      '--dx': `${fx(up * between(r, -0.3, 0.3))}px`,
      '--turn': deg(between(r, -30, 30)),
    }
  );

// The paper cup that a chocolate lies in, in a 40 x 40 box: its scalloped edge is dots along a line, and its folds are dashes across one.
const CUP = `<rect x="2.200" y="2.200" width="35.600" height="35.600" rx="10.500" pathLength="32" style="fill:#ffd3d3;stroke:#ffd3d3;stroke-width:3.8;stroke-linecap:round;stroke-dasharray:.01 .99"/><rect x="3.400" y="3.400" width="33.200" height="33.200" rx="9.400" pathLength="32" style="fill:none;stroke:#d98a9f;stroke-width:4.6;stroke-dasharray:.27 .73;stroke-dashoffset:-.36"/><rect x="5.600" y="5.600" width="28.800" height="28.800" rx="8" ${ink('#a34a6e')}/><rect x="7" y="7" width="26" height="26" rx="7" pathLength="32" style="fill:none;stroke:#7c2f55;stroke-opacity:.8;stroke-width:3.4;stroke-dasharray:.24 .76;stroke-dashoffset:-.36"/><rect x="8.600" y="8.600" width="22.800" height="22.800" rx="6" ${ink('#8a3a62')}/><path d="M8.600 15V14Q8.600 8.600 14.600 8.600H25.400Q31.400 8.600 31.400 14V15Q31 10.800 25.400 10.800H14.600Q9 10.800 8.600 15Z" ${ink('#5e1f45', 0.75)}/>`;
/** A chocolate in a 40 x 40 box: c its colour, d its sides, l its shine, and what's on it. */
const sweet = (c, d, l, on) =>
  `<rect x="3.200" y="3" width="33.600" height="33.600" rx="8.600" ${ink(d)}/><rect x="5.200" y="3.800" width="29.600" height="29.600" rx="7.600" ${ink(c)}/>${on}<path d="M7.600 12Q7.800 6.700 13 6.300" ${pen(l, 1.7)}/>`;
const CHOCOLATES = {
  milk: sweet(
    '#8a4a2b',
    '#532513',
    '#d59a70',
    `<path d="M6 13.500L14 5.500M6 20.500L21 5.500M34 19.500L20.500 32.500M34 27L28.500 32.500" ${pen('#f6dfc0', 1.7, 0.9)}/>`
  ),
  berry: sweet(
    '#d63662',
    '#a11f49',
    '#ffc0cc',
    `<path d="M7 9.500q2.500-2.600 5.200 0t5.200 0 5.200 0 5.200 0 5.200 0M7 29.500q2.500-2.600 5.200 0t5.200 0 5.200 0 5.200 0 5.200 0" ${pen('#ffe3e3', 1.6, 0.8)}/>`
  ),
  white: sweet('#fff0dc', '#d9b592', '#ffffff', `<path d="${heart(20, 18.6, 7)}" ${ink('#f0567e')}/>`),
  dark: sweet(
    '#4d2320',
    '#260d10',
    '#a3695a',
    `<path d="M10 8h.01M15 6h.01M28.500 7h.01M32.500 12h.01M31.500 27h.01M27.500 31h.01M11 31h.01M7.200 25h.01M22.500 5.600h.01M18 31.800h.01M33 20h.01M7 17h.01M20 18h.01M16 14h.01M25 15h.01M24 23h.01M15 23h.01" ${pen('#ffc978', 1.8)}/>`
  ),
  foil: `<rect x="4" y="4" width="32" height="32" rx="8" style="fill:#ffc95e;stroke:#d08a2c;stroke-width:2.4"/><rect x="4" y="4" width="32" height="32" rx="8" pathLength="20" style="fill:none;stroke:#ffe9a8;stroke-width:2.4;stroke-dasharray:.4 .6"/><path d="M7 11L15 7L12 14ZM33 27L25 32L29 24ZM30 7L34 15L27 12ZM8 25L12 32L6 30ZM18 16L24 14L21 21Z" ${ink('#fff0b8', 0.9)}/><path d="M15 7L20 11L12 14ZM29 24L33 18L33 27ZM27 12L22 6L30 7ZM12 32L18 30L8 25ZM21 21L24 14L27 22Z" ${ink('#e9a63c', 0.7)}/>`,
};
/** Paper lace about (0, 0), 218 across, with 28 scallops and a heart cut out of each. */
function lace() {
  let holes = '';
  for (let i = 0; i < 28; i++)
    holes += `<path d="${heart(0, -100.5, 4.6)}" transform="rotate(${fx((i / 28) * 360 + 90)})" style="fill:#000"/><path d="${heart(0, -52, 6)}M0-40l3 6-3 6-3-6Z" transform="rotate(${fx((i / 14) * 360)})" style="fill:${i < 14 ? '#000' : 'none'}"/>`;
  return `<mask id="valentine-lace" maskUnits="userSpaceOnUse" x="-110" y="-110" width="220" height="220"><circle r="99" pathLength="28" style="fill:#fff;stroke:#fff;stroke-width:19.200;stroke-linecap:round;stroke-dasharray:.01 .99"/>${holes}</mask><path d="M-110-110H110V110H-110Z" style="fill:#fff3f0" mask="url(#valentine-lace)"/><circle r="88" ${pen('#ffb7c6', 1.6)}/><circle r="68" ${pen('#ffb7c6', 1.2)}/><circle r="22" ${pen('#ffb7c6', 1.6)}/>`;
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
 * A <div> of a scene, as HTML (valentine.css places it absolutely). `cls`: its classes;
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
const screen = (inner, cls = 'valentine-full') =>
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
    (_, tag, cls) => `<${tag} class="${cls ? `${cls} ` : ''}valentine-stays"`
  );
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

/** A box with what its drawing is painted with: the sky, the river, the lamps' light. */
const lit = (w, h, inside, cls) => box(w, h, defs(PAINT()) + inside, cls);
/** The evening sky in a box of `w` x `h` px, and the river in front of it from `y` down. */
const evening = (w, h, y) =>
  screen(
    `<path d="M0 0H${fx(w)}V${fx(Math.min(h, y + 1))}H0Z" style="fill:url(#valentine-dusk)"/>` +
      (y < h ? `<path d="M0 ${fx(y)}H${fx(w)}V${fx(h)}H0Z" style="fill:url(#valentine-river)"/>` : '')
  );

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="valentine ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- extras ----------------
// (These aren't in the scene, and nothing above needs them. To do without them, delete this part, the
// one at the end of valentine.css, and their lines in the list of items below.)

// Candy hearts with a letter stamped on each: they were an idea for this theme's squares, before the
// chocolates. (tools/claude/squares.mjs in the game's repository makes the styles for squares like them.)

/** Candy hearts that spell a word, filling a box of `w` x `h` px: LETTERSPHERE, or any word from those letters. (`stampAgain` makes them come one by one.) */
export function candyWord(w, h, word = 'LETTERSPHERE') {
  // as many rows as make them biggest, with as many in each as fit
  let best = { q: 0 };
  for (let rows = 1; rows <= word.length; rows++) {
    const each = Math.ceil(word.length / rows);
    const q = Math.min((w * 0.95) / each, (h * 0.93) / rows) / 42;
    if (q > best.q) best = { q, each, rows };
  }
  const { q, each, rows } = best;
  let hearts = '';
  for (const [i, letter] of [...word].entries()) {
    const row = Math.floor(i / each);
    const here = Math.min(each, word.length - row * each); // (how many are in this row)
    const x = w / 2 + ((i % each) - (here - 1) / 2) * 42 * q;
    const y = h / 2 + (row - (rows - 1) / 2) * 42 * q;
    hearts +=
      piece('', x, y, q, [21, 21, 21, 22], HOLLOW) +
      piece('valentine-candy', x, y, q, [21, 21, 21, 22], candyHeart(CANDY[i % CANDY.length], letter), {
        '--delay': `${fx(i * 0.19)}s`,
      });
  }
  return box(w, h, hearts, 'valentine-word');
}
/** The hearts of a word come again, one after another, each with two beats: place is the element it was put in. */
export function stampAgain(place) {
  const word = place.querySelector('.valentine-word');
  if (!word || word.classList.contains('valentine-stamping') || still()) return;
  word.classList.add('valentine-stamping');
  setTimeout(() => word.classList.remove('valentine-stamping'), WIN_MS);
}
/** One candy heart, `size` px across. c: which of its six colours (0 to 5); letter: one of LETTERSPHERE's, or none. */
export const candy = (size, c = 0, letter = '') =>
  box(size, size, `<svg viewBox="-21.500 -21.500 43 43.500">${candyHeart(CANDY[c], letter)}</svg>`);

// How they're drawn.

/** A plump heart as path data, with room for a letter: its middle at (0, y), `q` from there to its sides. */
const plump = (q, y = 0) => {
  /** A point of it. */
  const p = (u, v) => `${fx(u * q)} ${fx(y + v * q)}`;
  return `M${p(0, 0.94)}C${p(-0.42, 0.78)} ${p(-1, 0.3)} ${p(-1, -0.3)}C${p(-1, -0.72)} ${p(-0.74, -0.93)} ${p(-0.48, -0.93)}C${p(-0.26, -0.93)} ${p(-0.08, -0.84)} ${p(0, -0.7)}C${p(0.08, -0.84)} ${p(0.26, -0.93)} ${p(0.48, -0.93)}C${p(0.74, -0.93)} ${p(1, -0.72)} ${p(1, -0.3)}C${p(1, 0.3)} ${p(0.42, 0.78)} ${p(0, 0.94)}Z`;
};
// the candy's colours: its face, its side, and the light along its edge
const CANDY = [
  ['#ffb9cb', '#e88aa5', '#ffd9e2'],
  ['#fff0ae', '#e3c464', '#fffbe0'],
  ['#c3f0d6', '#83c9a4', '#e8fff2'],
  ['#e0cdfb', '#b397dd', '#f5ecff'],
  ['#fffaf4', '#e2c9c4', '#ffffff'],
  ['#ffd0a6', '#e79f68', '#ffecd9'],
];
/** A candy heart about (0, 0), 40 across, with a letter stamped on it. */
const candyHeart = ([c, d, l], letter) =>
  `<path d="${plump(20.4, 1.2)}" ${ink('#2a0c28', 0.3)}/><path d="${plump(20, 0.4)}" ${ink(d)}/><path d="${plump(20, -1.2)}" ${ink(c)}/><path d="${plump(17.4, -1.4)}" ${pen(l, 1.3)}/><path d="M-11 7h.01M11 5h.01M7-14.500h.01M-7.500-15.200h.01M14.500-8h.01M-15-6h.01M5 11h.01" ${pen(d, 1.1)}/>` +
  (letter
    ? `<g transform="translate(.4 -2.600) scale(.78)"><path d="${LETTERS[letter]}" transform="translate(0 1)" ${pen(l, 4.6)}/><path d="${LETTERS[letter]}" ${pen('#b3123f', 4.6)}/></g>`
    : '');
// where one will be: its outline
const HOLLOW = `<path d="${plump(19, -0.4)}" ${ink('#ffffff', 0.12)}/><path d="${plump(18.9, -0.4)}" ${pen('#ffdbe2', 1.5, 0.7)}/>`;

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#6d2465, #3f1549)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  {
    id: 'bridge',
    name: { en: 'Cats on the bridge', es: 'Gatos en el puente' },
    fills: true,
    wide: true,
    draw: (w, h) => catsOnBridge(w, h),
  },
  { id: 'cupid', name: { en: 'Cupid', es: 'Cupido' }, draw: (s) => cupid(s), win: shoot },
  { id: 'balloon', name: { en: 'Heart balloon', es: 'Globo de corazón' }, draw: (s) => heartBalloon(s) },
  { id: 'swans', name: { en: 'Swans', es: 'Cisnes' }, fills: true, wide: true, draw: (w, h) => swans(w, h) },
  {
    id: 'chocolates',
    name: { en: 'Box of chocolates', es: 'Caja de bombones' },
    draw: (s) => chocolateBox(s),
    win: offer,
  },
  { id: 'cats', name: { en: 'Two cats', es: 'Dos gatos' }, draw: (s) => cats(s) },
  {
    id: 'otters',
    name: { en: 'Sleeping otters', es: 'Nutrias dormidas' },
    fills: true,
    wide: true,
    draw: (w, h) => sleepingOtters(w, h),
  },
  {
    id: 'stars',
    name: { en: 'Heart of stars', es: 'Corazón de estrellas' },
    fills: true,
    draw: (w, h) => starHeart(w, h),
    win: drawAgain,
  },
  { id: 'rose', name: { en: 'Rose', es: 'Rosa' }, draw: (s) => oneRose(s) },
  { id: 'milk', name: { en: 'Milk chocolate', es: 'Bombón de leche' }, draw: (s) => chocolate(s, 'milk') },
  {
    id: 'berry',
    name: { en: 'Strawberry chocolate', es: 'Bombón de fresa' },
    draw: (s) => chocolate(s, 'berry'),
  },
  {
    id: 'garland',
    name: { en: 'Paper hearts', es: 'Corazones de papel' },
    fills: true,
    wide: true,
    draw: (w, h) => paperHearts(w, h),
  },
  { id: 'white', name: { en: 'White chocolate', es: 'Bombón blanco' }, draw: (s) => chocolate(s, 'white') },
  { id: 'dark', name: { en: 'Dark chocolate', es: 'Bombón oscuro' }, draw: (s) => chocolate(s, 'dark') },
  {
    id: 'foil',
    name: { en: 'Chocolate in gold foil', es: 'Bombón en papel dorado' },
    draw: (s) => chocolate(s, 'foil'),
  },
  {
    id: 'lanterns',
    name: { en: 'Lanterns over the river', es: 'Farolillos sobre el río' },
    fills: true,
    wide: true,
    draw: (w, h) => lanterns(w, h),
  },
  { id: 'lamp', name: { en: 'Heart lamp', es: 'Farola de corazón' }, draw: (s) => heartLamp(s) },
  { id: 'mouse', name: { en: 'Mouse', es: 'Ratón' }, draw: (s) => littleMouse(s) },
  { id: 'roses', name: { en: 'Roses', es: 'Rosas' }, fills: true, draw: (w, h) => roses(w, h) },
  { id: 'doily', name: { en: 'Paper lace', es: 'Encaje de papel' }, draw: (s) => doily(s) },
  { id: 'arrow', name: { en: 'Cupid’s arrow', es: 'Flecha de Cupido' }, draw: (s) => arrow(s) },
  { id: 'cloud', name: { en: 'Heart cloud', es: 'Nube de corazón' }, draw: (s) => heartCloud(s) },
  {
    id: 'petals',
    name: { en: 'Rose petals', es: 'Pétalos de rosa' },
    fills: true,
    draw: (w, h) => petals(w, h),
  },
  // (the extras: they aren't in the scene)
  {
    id: 'candy-hearts',
    name: { en: 'Candy hearts', es: 'Corazones de caramelo' },
    fills: true,
    wide: true,
    draw: (w, h) => candyWord(w, h),
    win: stampAgain,
  },
];
