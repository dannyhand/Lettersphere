/*! Picnic, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// Looking straight down on a gingham blanket in the grass: a spread of food, a
// jug of lemonade with its slices of lemon turning, a cat asleep at a corner, a
// straw hat, a beach ball, butterflies, a ladybird, a bee, and the shade of a
// leafy branch. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and picnic.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="picnic.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, strawberryAt } from './picnic.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = strawberryAt(160); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, basket, sandwiches, watermelonPlate,
// cherryPie, lemonade, glassOfLemonade, bowlOfFruit, boardOfCheese, book,
// cutlery, hat, ball, cat, wakeCat, strawberryAt, pairOfCherries, lemonSlice,
// watermelonSlice, oneSandwich, daisyAt, ladybird, bee, butterflyAt, blanket,
// lawn, leafyShade.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(86), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="picnic picnic-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Picnic: looking straight down on a gingham blanket in the grass: a spread of
 * food, a jug of lemonade with its slices of lemon turning, a cat asleep at a
 * corner, butterflies and a bee.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  // the blanket: most of the screen, a little askew
  const bw = wide ? Math.min(W * 0.74, H * 1.7) : W * 0.9;
  const bh = wide ? H * 0.82 : Math.min(H * 0.8, W * 1.9);
  const turn = wide ? -4 : -5;
  const mid = [W / 2, H * 0.52];
  const slant = (turn * Math.PI) / 180;
  // (a place on the blanket, as parts of its width and height from its middle, in screen px)
  const on = (u, v) => [
    mid[0] + u * bw * Math.cos(slant) - v * bh * Math.sin(slant),
    mid[1] + u * bw * Math.sin(slant) + v * bh * Math.cos(slant),
  ];
  // the size the food is measured in (smaller in a window that's nearly square, to keep apart)
  const u = M * 0.2 * Math.min(1, (wide ? bw : bh) / M / 1.15);
  // where the cat lies: [x, y, how big, how far it's turned]
  const cat = wide
    ? [W * 0.085, H * 0.8, u * 1.2, -12]
    : [W * 0.15, Math.min(H * 0.945, H - u * 0.64), u * 1.15, -6];
  layout.picnic = { mid, bw, bh, cat };

  // ---- the grass ----
  let art = '';
  {
    /** Is (x, y) well under the blanket? */
    const covered = (x, y) => {
      const [dx, dy] = [x - mid[0], y - mid[1]];
      return (
        Math.abs(dx * Math.cos(slant) + dy * Math.sin(slant)) < bw / 2 - M * 0.02 &&
        Math.abs(dy * Math.cos(slant) - dx * Math.sin(slant)) < bh / 2 - M * 0.02
      );
    };
    art += turf(r, W, H, M, Math.round((W * H) / (M * M * 0.0062)), covered);
    // daisies in it, away from the middle (which the blanket covers)
    for (let i = 0; i < Math.round(10 + W / (M * 0.12)); i++) {
      const edge = r() < 0.5;
      const x = edge ? (r() < 0.5 ? between(r, 0, 0.07) : between(r, 0.93, 1)) * W : r() * W;
      const y = edge ? r() * H : (r() < 0.5 ? between(r, 0, 0.06) : between(r, 0.95, 1)) * H;
      art += put(daisy(M * between(r, 0.022, 0.034)), x, y, 1);
    }
  }
  // ---- the blanket and what is laid out on it (drawn square, then turned) ----
  let cloth = '';
  {
    cloth += gingham(bw, bh, M);
    // where it all goes: round the edges, the middle left clear
    // [thing, where (as parts of the blanket's width and height from its middle), how far it's turned, its shadow's size]
    const spread = wide
      ? [
          [picnicBasket(u), -0.36, -0.28, 12, 1.25, 0.9],
          [sandwichPlate(u), -0.38, 0.22, 0, 0.95],
          [napkin(u), -0.25, 0.3, -8, 0.4, 0.52],
          [melonPlate(u), -0.08, 0.34, 0, 1],
          [openBook(u), 0.0, -0.36, 8, 1, 0.68],
          [pie(u), 0.16, 0.33, 0, 1.05],
          [fruitBowl(u), 0.36, 0.26, 0, 0.88],
          [cheeseBoard(u), 0.34, -0.06, 80, 1.2, 0.68],
          [jug(u), 0.3, -0.34, 0, 0.84],
          [glass(u, '#e8505b'), 0.17, -0.38, 0, 0.4],
          [glass(u, '#3f9a4a'), 0.41, -0.2, 40, 0.4],
        ]
      : [
          [picnicBasket(u), -0.2, -0.4, 8, 1.25, 0.9],
          [jug(u), 0.28, -0.42, 0, 0.84],
          [glass(u, '#e8505b'), 0.36, -0.31, 20, 0.4],
          [sandwichPlate(u), 0.3, -0.12, 0, 0.95],
          [melonPlate(u), -0.3, -0.12, 0, 1],
          [napkin(u), -0.36, 0.08, -8, 0.4, 0.52],
          [pie(u), -0.28, 0.3, 0, 1.05],
          [fruitBowl(u), 0.3, 0.24, 0, 0.88],
          [cheeseBoard(u), 0.04, 0.43, 0, 1.2, 0.68],
          [glass(u, '#3f9a4a'), 0.38, 0.4, 200, 0.4],
        ];
    layout.jug = wide ? [0.3, -0.34] : [0.28, -0.42];
    for (const [thing, x, y, rot, w, h] of spread) cloth += laid(thing, x * bw, y * bh, rot, u, w, h);
  }
  art += `<g transform="translate(${fx(mid[0])} ${fx(mid[1])}) rotate(${turn})">${cloth}</g>`;
  // things left on the grass: a straw hat, a ball
  {
    const hs = M * 0.2;
    const [hx, hy] = wide ? [W * 0.06, H * 0.2] : [W * 0.14, H * 0.045];
    /** A round shadow on the grass, `s` across, under something at (x, y). */
    const shade = (x, y, s) =>
      `<circle cx="${fx(x + s * 0.05)}" cy="${fx(y + s * 0.07)}" r="${fx(s / 2)}" style="fill:#5d8f4a;fill-opacity:.32"/>`;
    art += shade(hx, hy, hs) + put(strawHat(hs), hx, hy, 1);
    const bs = M * 0.13;
    const [bx, by] = wide ? [W * 0.94, H * 0.82] : [W * 0.9, H * 0.965];
    art += shade(bx, by, bs) + put(beachBall(bs), bx, by, 1);
  }

  // ---- now the layers, back to front ----
  let h = el('picnic-glow', { background: 'linear-gradient(160deg, #cfe9b5, #c2e2a8 50%, #cde8b4)' });
  h += screen(art);
  const [jx, jy] = on(...layout.jug);
  h += jugLemons(jx, jy, u);
  h += catAt(
    'picnic-asleep',
    cat,
    `<ellipse cx="5" cy="7" rx="46" ry="42" style="fill:#4f8040;fill-opacity:.3"/>${CAT_BODY}${catHead(false)}`
  );
  // a ladybird wandering along the blanket's edge
  {
    const lw = M * 0.03;
    const [x0, y0] = on(-0.46, wide ? -0.44 : 0.2);
    h += sprite('picnic-dart', x0, y0, lw, lw * 0.8, '0 0 20 16', LADYBIRD_ABOVE, {
      '--dx': `${fx(M * 0.2)}px`,
      '--dy': `${fx(M * 0.05)}px`,
      '--d': '30s',
      '--delay': '-7s',
    });
  }
  // the shade of a tree, stirring: two leafy branches over one corner
  for (const [x, y, size, a] of wide
    ? [
        [0.78, -0.09, 0.5, 158],
        [0.9, 0.1, 0.44, 196],
      ]
    : [
        [0.5, -0.03, 0.62, 164],
        [0.72, 0.045, 0.5, 200],
      ]) {
    const s = M * size;
    h += el(
      'picnic-shape picnic-float picnic-shade',
      {
        left: `${fx(W * x)}px`,
        top: `${fx(H * y)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s * 0.7)}px`,
        '--dx': `${fx(M * between(r, 0.012, 0.025))}px`,
        '--dy': `${fx(M * between(r, -0.015, 0.015))}px`,
        '--d': `${fx(between(r, 3.5, 5))}s`,
        '--delay': `${fx(-r() * 5)}s`,
      },
      `<div style="width:100%;height:100%;transform:rotate(${a}deg)">${BRANCH_SHADE}</div>`
    );
  }
  // two butterflies passing over, and a bee that has found the lemonade
  h += flit(r, ...on(-0.2, 0.05), M * 0.075, M, BUTTERFLIES[0], 21, -4);
  h += flit(r, ...on(0.24, 0.1), M * 0.065, M, BUTTERFLIES[3], 25, -13);
  h += el(
    'picnic-bee',
    {
      left: `${fx(jx - u * 0.35)}px`,
      top: `${fx(jy - u * 0.35)}px`,
      width: `${fx(u * 0.7)}px`,
      height: `${fx(u * 0.7)}px`,
      '--d': '7s',
    },
    `<svg viewBox="0 0 20 14" class="picnic-buzz">${BEE_ABOVE}</svg>`
  );
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The picnic takes
 * off: fruit, sandwiches and slices of lemon tossed up and tumbling, and petals
 * and daisies after them. The cat wakes up to watch.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.picnic-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 5);
  const layer = document.createElement('div');
  layer.className = 'picnic-win';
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

/** Win: the picnic takes off: fruit, sandwiches and slices of lemon tossed up and tumbling, and petals and daisies after them. The cat wakes up to watch. */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  let h = '';
  const s = M * 0.11;
  const food = [
    () => cherries(s),
    () => lemon(s * 0.9),
    () => strawberry(s * 0.9),
    () => sandwich(s * 1.1),
    () => melon(s * 1.2),
    () => daisy(s),
  ];
  for (let i = 0; i < 11; i++) {
    const x = W * (0.06 + (i / 10) * 0.88) + between(r, -0.03, 0.03) * W;
    const left = x < W / 2;
    h += sprite(
      'picnic-toss',
      x - s,
      H * between(r, 0.5, 0.9) - s,
      s * 2,
      s * 2,
      `${fx(-s)} ${fx(-s)} ${fx(s * 2)} ${fx(s * 2)}`,
      food[i % food.length](),
      {
        '--dx': `${fx((left ? 1 : -1) * M * between(r, 0.05, 0.3))}px`,
        '--up': `${fx(-Math.min(H * 0.55, M * 1.1) * between(r, 0.55, 1))}px`,
        '--spin': deg((left ? 1 : -1) * between(r, 240, 620)),
        '--d': `${fx(between(r, 2.1, 2.9))}s`,
        '--t': `${fx(0.1 + ((i * 3) % 11) * 0.11 + r() * 0.1)}s`,
      }
    );
  }
  // petals and daisies: each puff of them is one piece
  for (let i = 0; i < 5; i++) {
    const reach = M * between(r, 0.18, 0.28);
    const petals = { '#ffffff': '', '#ffd0da': '', '#f6c33a': '', '#f28a92': '' };
    const colours = Object.keys(petals);
    let flowers = '';
    for (let k = 0; k < 13; k++) {
      const [x, y] = go(0, 0, k * 137.5 + between(r, -16, 16), reach * Math.sqrt(between(r, 0.06, 1)));
      if (k % 4 === 0) flowers += put(daisy(M * between(r, 0.05, 0.07)), x, y, 1);
      else
        petals[colours[k % 4]] += oval(
          x,
          y,
          M * between(r, 0.008, 0.012),
          M * between(r, 0.013, 0.019),
          r() * 180
        );
    }
    const b = reach * 1.15;
    h += sprite(
      'picnic-petals',
      W * (0.12 + i * 0.19) - b,
      H * between(r, 0.3, 0.75) - b,
      b * 2,
      b * 2,
      `${fx(-b)} ${fx(-b)} ${fx(b * 2)} ${fx(b * 2)}`,
      colours.map((c) => `<path d="${petals[c]}" style="fill:${c}"/>`).join('') + flowers,
      {
        '--s': 1,
        '--turn': deg(between(r, -60, 60)),
        '--d': `${fx(between(r, 2, 2.8))}s`,
        '--t': `${fx(0.3 + i * 0.28)}s`,
      }
    );
  }
  h += catAt('picnic-awake', layout.picnic.cat, catHead(true));
  return h;
}

// ---------------- one thing at a time ----------------

/** The picnic basket, `size` px across, on its blanket (as everything here is, with its shadow). */
export const basket = (size) => onCloth(size, picnicBasket(size * 0.72), 8, size * 0.72, 1.25, 0.9);

/** A plate of sandwiches, `size` px across. */
export const sandwiches = (size) => onCloth(size, sandwichPlate(size * 0.98), 0, size * 0.98, 0.95);

/** A plate of watermelon, `size` px across. */
export const watermelonPlate = (size) => onCloth(size, melonPlate(size * 0.94), 0, size * 0.94, 1);

/** A cherry pie with a slice gone, `size` px across. */
export const cherryPie = (size) => onCloth(size, pie(size * 0.9), 0, size * 0.9, 1.05);

/** A jug of lemonade, `size` px across, its slices of lemon turning. */
export function lemonade(size) {
  const u = size * 0.86;
  const [x, y] = [size / 2 - u * 0.1, size / 2];
  return box(size, size, screen(laid(jug(u), x, y, 0, u, 0.84)) + jugLemons(x, y, u));
}

/** A glass of lemonade, `size` px across. straw: the colour of its stripes. */
export const glassOfLemonade = (size, straw = '#e8505b') =>
  box(size, size, screen(laid(glass(size * 1.7, straw), size * 0.41, size * 0.56, 0, size * 1.7, 0.4)));

/** A bowl of strawberries, cherries and blueberries, `size` px across. */
export const bowlOfFruit = (size) => onCloth(size, fruitBowl(size * 1.06), 0, size * 1.06, 0.88);

/** A board of cheese, crackers and grapes, `size` px across. */
export const boardOfCheese = (size) => onCloth(size, cheeseBoard(size * 0.78), -6, size * 0.78, 1.2, 0.68);

/** An open book with sunglasses on it, `size` px across. */
export const book = (size) => onCloth(size, openBook(size * 0.92), 6, size * 0.92, 1, 0.68);

/** A napkin with a fork and a knife on it, `size` px tall. */
export const cutlery = (size) => onCloth(size, napkin(size * 1.75), -8, size * 1.75, 0.4, 0.52);

/** A straw hat, `size` px across. */
export const hat = (size) => onCloth(size, strawHat(size * 0.94), 0, size * 0.94, 1);

/** A beach ball, `size` px across, rolling where it is. */
export const ball = (size) => turning(size, beachBall(size * 0.92), 14);

/** A cat curled up asleep, `size` px across, breathing. wakeCat() wakes it. */
export const cat = (size) =>
  box(
    size,
    size,
    `<div class="picnic-cat">${catAt('picnic-asleep', [size / 2, size / 2, size * 0.94, 0], CAT_BODY + catHead(false))}${catAt('picnic-up', [size / 2, size / 2, size * 0.94, 0], catHead(true))}</div>`
  );

/** Wake the cat in `place` (the element cat() was put in) for a moment. Returns whether it woke. */
export function wakeCat(place) {
  const it = place.querySelector('.picnic-cat');
  if (!it || 'awake' in it.dataset) return false;
  it.dataset.awake = '';
  setTimeout(() => delete it.dataset.awake, 2500);
  return true;
}

/** A strawberry, `size` px tall. */
export const strawberryAt = (size) => rocking(size, strawberry(size * 0.92), 0);

/** A pair of cherries, `size` px across. */
export const pairOfCherries = (size) => rocking(size, cherries(size * 0.98), 0);

/** A slice of lemon, `size` px across, turning. */
export const lemonSlice = (size) => turning(size, lemon(size * 0.94), 40);

/** A wedge of watermelon, `size` px across. */
export const watermelonSlice = (size) => rocking(size, melon(size * 0.98), -0.1);

/** One sandwich, `size` px across. */
export const oneSandwich = (size) => rocking(size, sandwich(size * 0.92), 0.06);

/** A daisy, `size` px across, turning. */
export const daisyAt = (size) => turning(size, daisy(size * 0.98), 50);

/** A ladybird from above, `size` px across, walking on the spot. */
export const ladybird = (size) =>
  box(
    size,
    size,
    sprite('picnic-waddle', size * 0.05, size * 0.14, size * 0.9, size * 0.72, '0 0 20 16', LADYBIRD_ABOVE)
  );

/** A bee from above, `size` px across, hovering with its wings a blur. */
export const bee = (size) =>
  box(
    size,
    size,
    el(
      'picnic-hover',
      {
        left: `${fx(size * 0.02)}px`,
        top: `${fx(size * 0.11)}px`,
        width: `${fx(size * 0.96)}px`,
        height: `${fx(size * 0.78)}px`,
      },
      `<svg viewBox="2 0 17.2 14" class="picnic-hum">${BEE_ABOVE}</svg>`
    )
  );

/** A butterfly, `size` px across, its wings beating. kind: 0 is orange, 1 blue, 2 yellow, 3 pink, 4 white. */
export const butterflyAt = (size, kind = 0) =>
  box(
    size,
    size,
    el(
      'picnic-hover',
      { left: '0', top: `${fx(size * 0.1)}px`, width: `${fx(size)}px`, height: `${fx(size * 0.8)}px` },
      `<div class="picnic-wings" style="--d:.42s"><svg viewBox="0 0 40 32">${BUTTERFLIES[kind % BUTTERFLIES.length]}</svg></div>`
    )
  );

/** The gingham blanket spread on the grass, filling a box of `w` x `h` px. */
export function blanket(w, h) {
  const M = Math.min(w, h) * 1.9; // (what its checks' size is a part of)
  const r = seeded(4);
  const cloth = `<g transform="translate(${fx(w / 2)} ${fx(h / 2)}) rotate(-5)">${gingham(w * 0.78, h * 0.72, M)}</g>`;
  return box(
    w,
    h,
    el('picnic-lawn', { inset: '0' }) +
      screen(turf(r, w, h, M * 1.1, Math.round((w * h) / (M * M * 0.0075))) + cloth),
    'picnic-cut'
  );
}

/** Grass with daisies and clover in it, filling a box of `w` x `h` px. Another `seed` scatters them another way. */
export function lawn(w, h, seed = 9) {
  const r = seeded(seed);
  const M = Math.min(w, h) * 2.4; // (what their sizes are parts of)
  const n = Math.max(6, Math.round((w * h * 90) / (M * M)));
  let flowers = '';
  for (let i = 0; i < n; i++)
    flowers += put(
      daisy(M * between(r, 0.045, 0.075)),
      w * (0.05 + ((i * 0.618034 + 0.2) % 1) * 0.9),
      h * (0.04 + ((i + r()) / n) * 0.92),
      1
    );
  return box(
    w,
    h,
    el('picnic-lawn', { inset: '0' }) +
      screen(turf(r, w, h, M, Math.round((w * h) / (M * M * 0.0045))) + flowers),
    'picnic-cut'
  );
}

/** The shade of a leafy branch, stirring, filling a box of `w` x `h` px. */
export function leafyShade(w, h) {
  const s = Math.max(Math.min(w, h) * 1.15, Math.max(w, h) * 0.62);
  return box(
    w,
    h,
    el('picnic-lawn', { inset: '0' }) +
      el(
        'picnic-branch',
        {
          left: `${fx((w - s) / 2)}px`,
          top: `${fx((h - s * 0.7) / 2)}px`,
          width: `${fx(s)}px`,
          height: `${fx(s * 0.7)}px`,
        },
        BRANCH_SHADE
      ),
    'picnic-cut'
  );
}

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

/** A plate, s across. */
const plate = (s) =>
  `<circle r="${fx(s / 2)}" style="fill:#e7ddd0"/><circle r="${fx(s * 0.47)}" style="fill:#fffdf9"/><circle r="${fx(s * 0.34)}" style="fill:#efe6da"/><circle cx="${fx(s * 0.008)}" cy="${fx(s * 0.012)}" r="${fx(s * 0.322)}" style="fill:#fffdf9"/><path d="M${fx(-s * 0.4)} ${fx(-s * 0.1)}A${fx(s * 0.412)} ${fx(s * 0.412)} 0 0 1 ${fx(-s * 0.1)} ${fx(-s * 0.4)}" style="fill:none;stroke:#fff;stroke-width:${fx(s * 0.025)};stroke-linecap:round"/>`;

/** A sandwich cut corner to corner, s along its long side, lying flat: bread, and the filling showing at the cut. */
const sandwich = (s) =>
  `<path d="M${fx(-s / 2)} ${fx(s * 0.28)}L${fx(s / 2)} ${fx(s * 0.28)}L${fx(-s / 2)} ${fx(-s * 0.4)}Z" style="fill:#f4dba8;stroke:#c99555;stroke-width:${fx(Math.max(0.8, s * 0.035))};stroke-linejoin:round"/>` +
  `<path d="M${fx(-s * 0.46)} ${fx(-s * 0.36)}L${fx(s * 0.44)} ${fx(s * 0.25)}" style="stroke:#6bb04a;stroke-width:${fx(s * 0.07)};stroke-linecap:round"/>` +
  `<path d="M${fx(-s * 0.4)} ${fx(-s * 0.36)}L${fx(s * 0.38)} ${fx(s * 0.2)}" style="stroke:#e8505b;stroke-width:${fx(s * 0.035)};stroke-linecap:round;stroke-dasharray:${fx(s * 0.12)} ${fx(s * 0.1)}"/>`;

/** A wedge of watermelon, s long: rind, flesh and seeds. */
const melon = (s) =>
  `<path d="M${fx(-s / 2)} ${fx(-s * 0.18)}A${fx(s / 2)} ${fx(s * 0.56)} 0 0 0 ${fx(s / 2)} ${fx(-s * 0.18)}Z" style="fill:#3f9a4a"/>` +
  `<path d="M${fx(-s * 0.44)} ${fx(-s * 0.18)}A${fx(s * 0.44)} ${fx(s * 0.49)} 0 0 0 ${fx(s * 0.44)} ${fx(-s * 0.18)}Z" style="fill:#f4f8e6"/>` +
  `<path d="M${fx(-s * 0.4)} ${fx(-s * 0.18)}A${fx(s * 0.4)} ${fx(s * 0.44)} 0 0 0 ${fx(s * 0.4)} ${fx(-s * 0.18)}Z" style="fill:#f0566a"/>` +
  [-0.22, -0.06, 0.1, 0.24, 0.02, -0.14]
    .map(
      (x, i) =>
        `<ellipse cx="${fx(x * s)}" cy="${fx(s * (i < 4 ? -0.06 : 0.1))}" rx="${fx(s * 0.014)}" ry="${fx(s * 0.026)}" style="fill:#3a2228"/>`
    )
    .join('');

/** A slice of lemon, s across. */
const lemon = (s) => {
  let seg = '';
  for (let i = 0; i < 8; i++)
    seg += `<path transform="rotate(${i * 45})" d="M0 0L${fx(s * 0.13)} ${fx(-s * 0.36)}A${fx(s * 0.38)} ${fx(s * 0.38)} 0 0 0 ${fx(-s * 0.13)} ${fx(-s * 0.36)}Z"/>`;
  return `<circle r="${fx(s / 2)}" style="fill:#f2c230"/><circle r="${fx(s * 0.43)}" style="fill:#fff6c9"/><g style="fill:#fbdc55">${seg}</g>`;
};

/** A pair of cherries on their stalks, s across. */
const cherries = (s) =>
  `<path d="M${fx(-s * 0.2)} ${fx(s * 0.1)}Q${fx(-s * 0.1)} ${fx(-s * 0.4)} ${fx(s * 0.1)} ${fx(-s * 0.46)}Q${fx(s * 0.2)} ${fx(-s * 0.2)} ${fx(s * 0.24)} ${fx(s * 0.14)}" style="fill:none;stroke:#5c8a3a;stroke-width:${fx(Math.max(0.8, s * 0.05))};stroke-linecap:round"/>` +
  `<circle cx="${fx(-s * 0.2)}" cy="${fx(s * 0.2)}" r="${fx(s * 0.22)}" style="fill:#c8243c"/><circle cx="${fx(s * 0.24)}" cy="${fx(s * 0.24)}" r="${fx(s * 0.22)}" style="fill:#de3a4f"/>` +
  `<circle cx="${fx(-s * 0.27)}" cy="${fx(s * 0.13)}" r="${fx(s * 0.06)}" style="fill:#fff;fill-opacity:.6"/><circle cx="${fx(s * 0.17)}" cy="${fx(s * 0.17)}" r="${fx(s * 0.06)}" style="fill:#fff;fill-opacity:.6"/>`;

/** A strawberry, s long: its seeds, a shine, and a frill of leaves round its stalk. */
const strawberry = (s) =>
  put(
    '<path d="M0 .5C-.5.1-.42-.34 0-.3 .42-.34.5.1 0 .5Z" style="fill:#e8414f"/>' +
      '<path d="M0 .5C.18.2.3-.06.248-.248 .424-.122.375.2 0 .5Z" style="fill:#c92c3f;fill-opacity:.55"/>' +
      '<ellipse cx="-.2" cy="-.1" rx=".055" ry=".1" transform="rotate(24 -.2 -.1)" style="fill:#fff;fill-opacity:.28"/>' +
      [
        [-0.1, -0.12],
        [0.1, -0.12],
        [-0.27, 0.02],
        [0, 0],
        [0.25, 0],
        [-0.14, 0.11],
        [0.13, 0.11],
        [0, 0.21],
        [-0.14, 0.25],
        [0.12, 0.27],
        [0, 0.36],
      ]
        .map(
          ([x, y]) =>
            `<path d="M${x} ${fx(y - 0.03)}c.02.018.02.045 0 .055-.02-.01-.02-.037 0-.055Z" style="fill:#ffe08a"/>`
        )
        .join('') +
      '<path d="M0-.24C-.1-.17-.25-.18-.36-.27-.26-.35-.15-.38-.06-.35-.11-.42-.11-.49-.07-.53-.02-.49.02-.43.03-.37.12-.41.25-.38.35-.29.24-.18.1-.17 0-.24Z" style="fill:#4c9a3e"/>',
    0,
    0,
    s
  );

/** A daisy, s across. */
const daisy = (s) => {
  let petals = '';
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5;
    petals += oval(Math.sin(a) * s * 0.3, -Math.cos(a) * s * 0.3, s * 0.09, s * 0.2, i * 36);
  }
  return `<path d="${petals}" style="fill:#fff"/><circle r="${fx(s * 0.14)}" style="fill:#f6c33a"/>`;
};

/** The picnic basket (u is the size all the food is measured in): woven, its handle across it, a cloth and a loaf showing under the open lid. */
function picnicBasket(u) {
  const w = u * 1.25;
  const hh = u * 0.9;
  let weave = '';
  for (let y = -hh / 2 + hh * 0.08; y < hh / 2; y += hh * 0.12)
    weave += `M${fx(-w / 2 + w * 0.04)} ${fx(y)}H${fx(w / 2 - w * 0.04)}`;
  let ribs = '';
  for (let x = -w / 2 + w * 0.1; x < w / 2; x += w * 0.1) ribs += `M${fx(x)} ${fx(-hh / 2)}V${fx(hh / 2)}`;
  return (
    `<rect x="${fx(-w / 2)}" y="${fx(-hh / 2)}" width="${fx(w)}" height="${fx(hh)}" rx="${fx(hh * 0.12)}" style="fill:#c99a5b"/>` +
    `<path d="${weave}" style="stroke:#a87a40;stroke-width:${fx(hh * 0.05)};stroke-dasharray:${fx(w * 0.1)} ${fx(w * 0.1)}"/>` +
    `<path d="${ribs}" style="stroke:#b58848;stroke-width:${fx(Math.max(0.8, w * 0.012))}"/>` +
    `<rect x="${fx(-w * 0.02)}" y="${fx(-hh / 2 + hh * 0.07)}" width="${fx(w * 0.46)}" height="${fx(hh * 0.86)}" rx="${fx(hh * 0.06)}" style="fill:#7fb6e0"/>` +
    `<path d="M${fx(w * 0.1)} ${fx(-hh * 0.43)}V${fx(hh * 0.43)}M${fx(w * 0.22)} ${fx(-hh * 0.43)}V${fx(hh * 0.43)}M${fx(w * 0.34)} ${fx(-hh * 0.43)}V${fx(hh * 0.43)}" style="stroke:#fff;stroke-opacity:.6;stroke-width:${fx(w * 0.03)}"/>` +
    `<rect x="${fx(w * 0.06)}" y="${fx(-hh * 0.3)}" width="${fx(w * 0.5)}" height="${fx(hh * 0.2)}" rx="${fx(hh * 0.1)}" style="fill:#e3b06a;stroke:#b98444;stroke-width:${fx(Math.max(0.8, w * 0.012))}"/>` +
    `<path d="M${fx(w * 0.16)} ${fx(-hh * 0.29)}l${fx(w * 0.04)} ${fx(hh * 0.18)}M${fx(w * 0.28)} ${fx(-hh * 0.29)}l${fx(w * 0.04)} ${fx(hh * 0.18)}M${fx(w * 0.4)} ${fx(-hh * 0.29)}l${fx(w * 0.04)} ${fx(hh * 0.18)}" style="stroke:#b98444;stroke-width:${fx(Math.max(0.8, w * 0.014))}"/>` +
    `<rect x="${fx(-w / 2)}" y="${fx(-hh * 0.09)}" width="${fx(w)}" height="${fx(hh * 0.18)}" rx="${fx(hh * 0.09)}" style="fill:#b58848;stroke:#96702f;stroke-width:${fx(Math.max(0.8, w * 0.012))}"/>` +
    `<rect x="${fx(-w / 2)}" y="${fx(-hh / 2)}" width="${fx(w)}" height="${fx(hh)}" rx="${fx(hh * 0.12)}" style="fill:none;stroke:#96702f;stroke-width:${fx(Math.max(1, w * 0.02))}"/>`
  );
}

/** A plate of sandwiches. */
const sandwichPlate = (u) =>
  plate(u * 0.95) +
  `<g transform="translate(${fx(-u * 0.12)} ${fx(-u * 0.08)}) rotate(20)">${sandwich(u * 0.5)}</g><g transform="translate(${fx(u * 0.14)} ${fx(u * 0.1)}) rotate(195)">${sandwich(u * 0.5)}</g>`;

/** A plate with two wedges of watermelon. */
const melonPlate = (u) =>
  plate(u * 1.0) +
  `<g transform="translate(${fx(-u * 0.14)} ${fx(-u * 0.06)}) rotate(-30)">${melon(u * 0.56)}</g><g transform="translate(${fx(u * 0.16)} ${fx(u * 0.12)}) rotate(150)">${melon(u * 0.5)}</g>`;

/** A pie on a plate: red filling under a lattice crust, one slice gone (the plate shows there, with a few crumbs). */
function pie(u) {
  const R = u * 0.44;
  let lattice = '';
  for (let i = -3; i <= 3; i++)
    lattice += `M${fx(i * R * 0.28)} ${fx(-R)}V${fx(R)}M${fx(-R)} ${fx(i * R * 0.28)}H${fx(R)}`;
  return (
    plate(u * 1.05) +
    `<clipPath id="picnic-pie"><circle r="${fx(R * 1.1)}"/></clipPath>` +
    `<g clip-path="url(#picnic-pie)"><circle r="${fx(R)}" style="fill:#c9403f"/><path transform="rotate(45)" d="${lattice}" style="stroke:#edc47c;stroke-width:${fx(R * 0.13)}"/><circle r="${fx(R)}" style="fill:none;stroke:#d9a65a;stroke-width:${fx(R * 0.2)}"/>` +
    // the slice that has gone: the plate shows, and a few crumbs
    `<path d="M0 0L${fx(R * 1.2)} ${fx(-R * 0.2)}L${fx(R * 0.75)} ${fx(-R * 0.98)}Z" style="fill:#fffdf9"/></g>` +
    `<circle cx="${fx(R * 0.5)}" cy="${fx(-R * 0.34)}" r="${fx(R * 0.04)}" style="fill:#d9a65a"/><circle cx="${fx(R * 0.66)}" cy="${fx(-R * 0.5)}" r="${fx(R * 0.03)}" style="fill:#c9403f"/>`
  );
}

/** A jug of lemonade from above (its slices of lemon are pieces of their own, turning: see jugLemons). */
const jug = (u) =>
  `<path d="M${fx(u * 0.36)} ${fx(-u * 0.12)}C${fx(u * 0.66)} ${fx(-u * 0.14)} ${fx(u * 0.66)} ${fx(u * 0.14)} ${fx(u * 0.36)} ${fx(u * 0.12)}" style="fill:none;stroke:#bfe3ea;stroke-width:${fx(u * 0.07)}"/>` +
  `<circle r="${fx(u * 0.42)}" style="fill:#d6eef2"/><circle r="${fx(u * 0.36)}" style="fill:#fbe88a"/>` +
  `<rect x="${fx(-u * 0.2)}" y="${fx(u * 0.08)}" width="${fx(u * 0.14)}" height="${fx(u * 0.14)}" rx="${fx(u * 0.03)}" transform="rotate(20)" style="fill:#fff;fill-opacity:.7"/>` +
  `<rect x="${fx(u * 0.04)}" y="${fx(-u * 0.26)}" width="${fx(u * 0.13)}" height="${fx(u * 0.13)}" rx="${fx(u * 0.03)}" transform="rotate(-15)" style="fill:#fff;fill-opacity:.7"/>`;

/** A glass of lemonade from above, with a striped straw of the colour `straw`. */
const glass = (u, straw) =>
  `<circle r="${fx(u * 0.2)}" style="fill:#d6eef2"/><circle r="${fx(u * 0.16)}" style="fill:#fbe88a"/>` +
  `<path d="M${fx(-u * 0.05)} ${fx(u * 0.04)}L${fx(u * 0.3)} ${fx(-u * 0.24)}" style="stroke:${straw};stroke-width:${fx(u * 0.045)};stroke-linecap:round"/>` +
  `<path d="M${fx(-u * 0.05)} ${fx(u * 0.04)}L${fx(u * 0.3)} ${fx(-u * 0.24)}" style="stroke:#fff;stroke-width:${fx(u * 0.045)};stroke-dasharray:${fx(u * 0.04)} ${fx(u * 0.06)}"/>`;

/** A bowl of strawberries, cherries and blueberries, with a sprig of mint. */
function fruitBowl(u) {
  let berries = '';
  for (const [a, d] of [
    [0, 0.285],
    [38, 0.27],
    [82, 0.29],
    [128, 0.275],
    [172, 0.285],
    [214, 0.27],
    [262, 0.29],
    [308, 0.275],
    [336, 0.19],
    [150, 0.15],
    [240, 0.13],
  ])
    berries += `<g transform="translate(${go(0, 0, a, u * d)
      .map(fx)
      .join(
        ' '
      )}) scale(${fx(u * 0.062)})"><circle r="1" style="fill:#5468b8"/><path d="M-.62-.22A.66 .66 0 0 1 .06-.66" style="fill:none;stroke:#94a5e0;stroke-width:.2;stroke-linecap:round"/><path transform="rotate(${a * 2}) translate(.14 .14)" d="M0-.36L.12-.12L.36 0L.12.12L0 .36L-.12.12L-.36 0L-.12-.12Z" style="fill:#34437f"/></g>`;
  let fruit = '';
  for (const [a, d, turn, what] of [
    [62, 0.19, 30, 0],
    [190, 0.2, 160, 0],
    [292, 0.2, 255, 0],
    [128, 0.19, 95, 1],
    [10, 0.1, -40, 0],
  ])
    fruit += `<g transform="translate(${go(0, 0, a, u * d)
      .map(fx)
      .join(' ')}) rotate(${turn})">${what ? cherries(u * 0.25) : strawberry(u * 0.215)}</g>`;
  const mint = `<g transform="translate(${fx(-u * 0.04)} ${fx(-u * 0.02)}) scale(${fx(u * 0.01)})"><path d="M0 0C-9-3-13-11-11-19C-3-16 1-9 0 0Z" style="fill:#5fae4d"/><path d="M0 0C-5-8-4-15 3-20C8-13 6-5 0 0Z" style="fill:#79c462"/><path d="M0 0Q-6-8-10-17M0 0Q2-9 3-18" style="fill:none;stroke:#4a9440;stroke-width:.9;stroke-linecap:round"/></g>`;
  return `<circle r="${fx(u * 0.44)}" style="fill:#5f9fd6"/><circle r="${fx(u * 0.405)}" style="fill:none;stroke:#8cbde6;stroke-width:${fx(u * 0.02)}"/><circle r="${fx(u * 0.37)}" style="fill:#e4eef7"/><circle cx="${fx(u * 0.012)}" cy="${fx(u * 0.018)}" r="${fx(u * 0.35)}" style="fill:#f3f8fc"/>${berries}${fruit}${mint}`;
}

/** A wooden board with a wedge of cheese, three crackers and a bunch of grapes. */
function cheeseBoard(u) {
  let g =
    '<rect x="-.6" y="-.34" width="1.2" height=".68" rx=".1" style="fill:#d9b07a;stroke:#b98a50;stroke-width:.016"/>' +
    '<path d="M-.5-.22C-.2-.26.2-.18.52-.24M-.52-.02C-.24.02.1-.06.54 0M-.5.24C-.1.2.2.28.5.22" style="fill:none;stroke:#c99d63;stroke-width:.012;stroke-linecap:round"/>' +
    '<circle cx="-.53" cy="0" r=".026" style="fill:#a87a44"/>' +
    // the cheese: its rind at the wide end, and holes
    '<path d="M-.46.13-.12-.24-.06.22Z" style="fill:#f7d35c;stroke:#dcaa34;stroke-width:.014;stroke-linejoin:round"/><path d="M-.12-.24-.06.22-.02.2-.08-.25Z" style="fill:#e08c3a"/>' +
    '<circle cx="-.2" cy=".07" r=".034" style="fill:#dcaa34"/><circle cx="-.135" cy="-.06" r=".024" style="fill:#dcaa34"/><circle cx="-.3" cy=".09" r=".018" style="fill:#dcaa34"/>';
  // the crackers, fanned out
  for (let i = 0; i < 3; i++) {
    let holes = '';
    for (const [x, y] of [
      [-0.04, -0.04],
      [0.04, -0.04],
      [0, 0],
      [-0.04, 0.04],
      [0.04, 0.04],
    ])
      holes += `M${x} ${y}h.001`;
    g += `<g transform="translate(${fx(0.12 + i * 0.12)} ${fx(0.19 - i * 0.012)}) rotate(${-12 + i * 13})"><rect x="-.08" y="-.08" width=".16" height=".16" rx=".018" style="fill:#f0d9a8;stroke:#cfae70;stroke-width:.01"/><path d="${holes}" style="stroke:#c29a5a;stroke-width:.016;stroke-linecap:round"/></g>`;
  }
  // the grapes, on their stalk
  g +=
    '<path d="M.3-.14C.32-.2.36-.24.42-.27M.37-.235.35-.28" style="fill:none;stroke:#8a6a3a;stroke-width:.018;stroke-linecap:round"/>';
  for (const [x, y] of [
    [0.18, -0.13],
    [0.27, -0.17],
    [0.36, -0.13],
    [0.45, -0.08],
    [0.225, -0.06],
    [0.315, -0.08],
    [0.4, -0.04],
    [0.29, 0.01],
  ])
    g += `<circle cx="${x}" cy="${y}" r=".054" style="fill:#7d4fa8;stroke:#5a3580;stroke-width:.008"/><circle cx="${fx(x - 0.018)}" cy="${fx(y - 0.02)}" r=".014" style="fill:#fff;fill-opacity:.5"/>`;
  return put(g, 0, 0, u);
}

/** An open book lying face up, with a pair of sunglasses left on it. */
const openBook = (u) =>
  `<rect x="${fx(-u * 0.5)}" y="${fx(-u * 0.34)}" width="${fx(u)}" height="${fx(u * 0.68)}" rx="${fx(u * 0.03)}" style="fill:#2f8f8a"/>` +
  `<rect x="${fx(-u * 0.46)}" y="${fx(-u * 0.3)}" width="${fx(u * 0.45)}" height="${fx(u * 0.6)}" style="fill:#fffdf6"/><rect x="${fx(u * 0.01)}" y="${fx(-u * 0.3)}" width="${fx(u * 0.45)}" height="${fx(u * 0.6)}" style="fill:#fbf6ea"/>` +
  `<path d="${[-0.2, -0.12, -0.04, 0.04, 0.12, 0.2].map((y) => `M${fx(-u * 0.4)} ${fx(u * y)}h${fx(u * 0.33)}M${fx(u * 0.07)} ${fx(u * y)}h${fx(u * 0.33)}`).join('')}" style="stroke:#c9c0b0;stroke-width:${fx(Math.max(0.7, u * 0.012))}"/>` +
  // sunglasses left on it
  `<g transform="translate(${fx(u * 0.2)} ${fx(u * 0.14)}) rotate(-18)"><ellipse cx="${fx(-u * 0.13)}" rx="${fx(u * 0.11)}" ry="${fx(u * 0.085)}" style="fill:#3a3540"/><ellipse cx="${fx(u * 0.13)}" rx="${fx(u * 0.11)}" ry="${fx(u * 0.085)}" style="fill:#3a3540"/><path d="M${fx(-u * 0.03)} 0h${fx(u * 0.06)}" style="stroke:#3a3540;stroke-width:${fx(u * 0.03)}"/></g>`;

/** A napkin with a fork and a knife on it. */
const napkin = (u) =>
  `<rect x="${fx(-u * 0.2)}" y="${fx(-u * 0.26)}" width="${fx(u * 0.4)}" height="${fx(u * 0.52)}" rx="${fx(u * 0.02)}" style="fill:#fff;stroke:#eadfd2;stroke-width:1"/>` +
  put(
    '<path d="M-.11-.2V-.1C-.11-.072-.094-.056-.083-.05L-.09.19C-.09.212-.056.212-.056.19L-.063-.05C-.052-.056-.036-.072-.036-.1V-.2H-.049V-.105H-.067V-.2H-.079V-.105H-.097V-.2Z" style="fill:#a4adb4"/>' +
      '<path d="M.05-.21C.1-.18.115-.1.108-.01H.084L.09.19C.09.212.056.212.056.19Z" style="fill:#a4adb4"/><path d="M.05-.21C.072-.19.082-.1.078-.01H.054Z" style="fill:#cbd2d7"/>',
    0,
    0,
    u
  );

/** A straw hat, s across: woven in rings, with a red ribbon round its crown and the ends of its bow over the brim. */
const strawHat = (s) => {
  /** A ring of straw, `r` out from the middle. */
  const ring = (r, c) =>
    `<circle r="${r}" style="fill:none;stroke:${c};stroke-width:.018;stroke-dasharray:.05 .026"/>`;
  return put(
    '<circle r=".5" style="fill:#e9d49a;stroke:#cdb46e;stroke-width:.012"/>' +
      [0.455, 0.41, 0.365, 0.32].map((r) => ring(r, '#d3bc78')).join('') +
      '<path d="M.15.2.24.44.31.36.41.38.27.12Z" style="fill:#b9362f"/><path d="M.15.2.24.44.31.36Z" style="fill:#d6453f"/>' +
      '<circle r=".275" style="fill:#d6453f"/><circle r=".225" style="fill:#efdca6;stroke:#cdb46e;stroke-width:.012"/>' +
      [0.17, 0.11, 0.05].map((r) => ring(r, '#dcc78a')).join(''),
    0,
    0,
    s
  );
};

/** A beach ball, s across. */
function beachBall(s) {
  let seg = '';
  ['#e8505b', '#fffdf6', '#3f9ad6', '#fffdf6', '#f6c33a', '#fffdf6'].forEach((c, i) => {
    seg += `<path transform="rotate(${i * 60})" d="M0 0L${fx(s / 2)} 0A${fx(s / 2)} ${fx(s / 2)} 0 0 1 ${fx(s / 4)} ${fx(s * 0.433)}Z" style="fill:${c}"/>`;
  });
  return `${seg}<circle r="${fx(s * 0.09)}" style="fill:#fffdf6"/><circle r="${fx(s / 2)}" style="fill:none;stroke:#d9d2c4;stroke-width:1"/>`;
}

// A ladybird from above, walking to the right, in a 20 x 16 box; and a bee, in a 20 x 14 one.
const LADYBIRD_ABOVE =
  '<path d="M5 2.4 4 .8M9.4 1.6 9.6.2M13 2.8 14 1.2M5 13.6 4 15.2M9.4 14.4 9.6 15.8M13 13.2 14 14.8M17.2 5.8 19.2 4.2M17.2 10.2 19.2 11.8" style="fill:none;stroke:#1c1c1c;stroke-width:.7;stroke-linecap:round"/>' +
  '<ellipse cx="9" cy="8" rx="8" ry="6.5" style="fill:#e23b2e"/><path d="M1 8H15" style="stroke:#1c1c1c;stroke-width:.8;stroke-linecap:butt"/><circle cx="5.5" cy="5" r="1.4" style="fill:#1c1c1c"/><circle cx="5.5" cy="11" r="1.4" style="fill:#1c1c1c"/><circle cx="11" cy="4.6" r="1.3" style="fill:#1c1c1c"/><circle cx="11" cy="11.4" r="1.3" style="fill:#1c1c1c"/>' +
  '<path d="M14.6 3.4C19.4 5.2 19.4 10.8 14.6 12.6 15.6 9.6 15.6 6.4 14.6 3.4Z" style="fill:#1c1c1c"/><circle cx="16.4" cy="6" r=".7" style="fill:#fff"/><circle cx="16.4" cy="10" r=".7" style="fill:#fff"/>';

const BEE_ABOVE =
  '<ellipse cx="7" cy="3" rx="4.4" ry="2.4" transform="rotate(18 7 3)" style="fill:#fff;fill-opacity:.8;stroke:#c9d3dc;stroke-width:.25"/><ellipse cx="7" cy="11" rx="4.4" ry="2.4" transform="rotate(-18 7 11)" style="fill:#fff;fill-opacity:.8;stroke:#c9d3dc;stroke-width:.25"/>' +
  '<path d="M16.6 5.8 18.8 4.4M16.6 8.2 18.8 9.6" style="fill:none;stroke:#2a2320;stroke-width:.5;stroke-linecap:round"/><path d="M4.2 6.4 2.4 7 4.2 7.6Z" style="fill:#2a2320"/>' +
  '<ellipse cx="10" cy="7" rx="6" ry="3.6" style="fill:#f6c33a"/><path d="M6.8 3.96V10.04M9.6 3.4V10.6M12.4 3.7V10.3" style="stroke:#2a2320;stroke-width:1.3;stroke-linecap:butt"/><circle cx="15.2" cy="7" r="2.2" style="fill:#2a2320"/>';

/** The slices of lemon in a jug at (x, y), turning slowly as the ice melts. */
function jugLemons(x, y, u) {
  const s = u * 0.3;
  let h = '';
  [
    [-0.1, -0.12, 26],
    [0.12, 0.08, 34],
    [-0.06, 0.16, 30],
  ].forEach(([dx, dy, secs], i) => {
    h += sprite(
      i % 2 ? 'picnic-spin-rev picnic-still' : 'picnic-spin picnic-still',
      x + dx * u - s / 2,
      y + dy * u - s / 2,
      s,
      s,
      `${fx(-s / 2)} ${fx(-s / 2)} ${fx(s)} ${fx(s)}`,
      lemon(s),
      { '--d': `${secs}s` }
    );
  });
  return h;
}

/**
 * A gingham blanket, bw x bh px, its middle at (0, 0): its shadow on the
 * grass, a fringe along its two short sides, the check, a few soft creases, a
 * stitched hem, and one corner turned over. M sets how big the checks are.
 */
function gingham(bw, bh, M) {
  const cell = M * 0.075;
  const [x, y, fold] = [bw / 2, bh / 2, M * 0.1];
  const cloth = `M${fx(-x)} ${fx(-y)}H${fx(x - fold)}L${fx(x)} ${fx(-y + fold)}V${fx(y)}H${fx(-x)}Z`;
  let fringe = '';
  const [side, end] = bw > bh ? [bh, bw] : [bw, bh];
  for (let k = -side / 2 + M * 0.012; k < side / 2; k += M * 0.017)
    for (const way of [-1, 1]) {
      if (way * (bw > bh ? 1 : -1) > 0 && (bw > bh ? -k : k) > side / 2 - fold) continue; // (not where the corner's turned over)
      const [from, to] = [(way * end) / 2, way * (end / 2 + M * 0.022)];
      const slant = way * M * 0.003;
      fringe +=
        bw > bh
          ? `M${fx(from)} ${fx(k)}L${fx(to)} ${fx(k + slant)}`
          : `M${fx(k)} ${fx(from)}L${fx(k + slant)} ${fx(to)}`;
    }
  /** A crease from one place on the cloth to another (as parts of its size): light along one side of it, shade along the other. */
  const crease = (x0, y0, x1, y1, bow) => {
    const [a, b, c, d] = [x0 * bw, y0 * bh, x1 * bw, y1 * bh];
    const [mx, my] = [(a + c) / 2 + (b - d) * bow, (b + d) / 2 + (c - a) * bow];
    const long = Math.hypot(c - a, d - b);
    const [nx, ny] = [((b - d) / long) * M * 0.046, ((c - a) / long) * M * 0.046];
    const start = `M${fx(a)} ${fx(b)}Q${fx(mx)} ${fx(my)} ${fx(c)} ${fx(d)}`;
    return `<path d="${start}Q${fx(mx + nx)} ${fx(my + ny)} ${fx(a)} ${fx(b)}Z" style="fill:#fff;fill-opacity:.4"/><path d="${start}Q${fx(mx - nx)} ${fx(my - ny)} ${fx(a)} ${fx(b)}Z" style="fill:#a8443f;fill-opacity:.07"/>`;
  };
  const hem = M * 0.014;
  return (
    `<defs><pattern id="picnic-gingham" width="${fx(cell * 2)}" height="${fx(cell * 2)}" patternUnits="userSpaceOnUse">` +
    `<rect width="${fx(cell)}" height="${fx(cell * 2)}" style="fill:#e8505b;fill-opacity:.17"/><rect width="${fx(cell * 2)}" height="${fx(cell)}" style="fill:#e8505b;fill-opacity:.17"/></pattern></defs>` +
    `<path d="${cloth}" transform="translate(${fx(M * 0.012)} ${fx(M * 0.016)})" style="fill:#4f8040;fill-opacity:.32"/><path d="${fringe}" style="stroke:#fff3ea;stroke-width:${fx(M * 0.0065)};stroke-linecap:round"/>` +
    `<path d="${cloth}" style="fill:#fffaf3"/><path d="${cloth}" style="fill:url(#picnic-gingham)"/>` +
    crease(-0.5, -0.2, -0.08, -0.27, 0.1) +
    crease(0.5, 0.04, 0.1, 0.13, -0.09) +
    crease(-0.16, 0.5, -0.1, 0.17, 0.1) +
    crease(0.2, -0.5, 0.14, -0.2, -0.08) +
    crease(-0.5, 0.22, -0.24, 0.16, -0.1) +
    `<path d="M${fx(-x + hem)} ${fx(-y + hem)}H${fx(x - fold)}M${fx(x - hem)} ${fx(-y + fold)}V${fx(y - hem)}H${fx(-x + hem)}V${fx(-y + hem)}" style="fill:none;stroke:#e8505b;stroke-opacity:.45;stroke-width:1.2;stroke-dasharray:${fx(M * 0.012)} ${fx(M * 0.01)}"/>` +
    // the corner, its other side up
    `<path d="M${fx(x - fold)} ${fx(-y)}L${fx(x)} ${fx(-y + fold)}L${fx(x - fold * 1.12)} ${fx(-y + fold * 1.16)}Z" style="fill:#a8443f;fill-opacity:.18"/><path d="M${fx(x - fold)} ${fx(-y)}L${fx(x)} ${fx(-y + fold)}L${fx(x - fold * 0.98)} ${fx(-y + fold * 0.98)}Z" style="fill:#fbdcd8"/><path d="M${fx(x - fold)} ${fx(-y)}L${fx(x)} ${fx(-y + fold)}L${fx(x - fold * 0.22)} ${fx(-y + fold * 0.94)}L${fx(x - fold * 0.94)} ${fx(-y + fold * 0.22)}Z" style="fill:#f3c3be"/>`
  );
}

/**
 * Grass over a W x H px box: patches of sun and shade, n tufts of blades, and
 * clover here and there. M sets how big it all is. covered(x, y): is there
 * something on top of it at (x, y)? (Then there's no need to draw it.)
 */
function turf(r, W, H, M, n, covered = () => false) {
  let patches = '';
  for (let i = 0; i < Math.round(5 + ((W * H) / (M * M)) * 3); i++) {
    const q = M * between(r, 0.16, 0.34);
    patches += `<ellipse cx="${fx(r() * W)}" cy="${fx(r() * H)}" rx="${fx(q * 1.3)}" ry="${fx(q)}" style="${i % 2 ? 'fill:url(#picnic-sunny)' : 'fill:url(#picnic-shady)'}"/>`;
  }
  const greens = { '#8ec56b': '', '#a5d385': '', '#bfe3a2': '' };
  const names = Object.keys(greens);
  let [leaves, marks] = ['', ''];
  for (let i = 0; i < n; i++) {
    const [x, y, s] = [r() * W, r() * H, M * between(r, 0.016, 0.03)];
    const lean = between(r, -0.35, 0.35);
    if (covered(x, y)) continue;
    if (i % 11 === 5) {
      // clover: three leaves, each with its pale mark
      const [q, turn] = [s * 0.42, r() * 120];
      for (const a of [0, 120, 240]) {
        const [lx, ly] = go(x, y, a + turn, q * 0.95);
        leaves += oval(lx, ly, q * 0.78, q * 0.7, a + turn);
        marks += `M${go(lx, ly, a + turn - 62, q * 0.5)
          .map(fx)
          .join(' ')}Q${go(lx, ly, a + turn, q * 0.42)
          .map(fx)
          .join(' ')} ${go(lx, ly, a + turn + 62, q * 0.5)
          .map(fx)
          .join(' ')}`;
      }
      continue;
    }
    for (const a of [-0.55, 0, 0.5]) {
      const [dx, up] = [Math.sin(a + lean) * s, Math.cos(a + lean) * s * (a ? 0.8 : 1)];
      greens[names[(i + (a ? 1 : 0)) % 3]] +=
        `M${fx(x)} ${fx(y)}q${fx(dx * 0.15)} ${fx(-up * 0.6)} ${fx(dx)} ${fx(-up)}`;
    }
  }
  return (
    `<defs>${rad('picnic-sunny', [
      [0, '#e8f7cd', 0.85],
      [1, '#e8f7cd', 0],
    ])}${rad('picnic-shady', [
      [0, '#9ccb79', 0.6],
      [1, '#9ccb79', 0],
    ])}</defs>${patches}` +
    names
      .map(
        (c) =>
          `<path d="${greens[c]}" style="fill:none;stroke:${c};stroke-width:${fx(Math.max(1.3, M * 0.0036))};stroke-linecap:round"/>`
      )
      .join('') +
    `<path d="${leaves}" style="fill:#7fbd62"/><path d="${marks}" style="fill:none;stroke:#b5dd9a;stroke-width:${fx(Math.max(0.6, M * 0.0018))}"/>`
  );
}

// A ginger cat curled up asleep, from above, about (0, 0), 100 across: all of it but its head.
const CAT_BODY =
  '<path d="M-30-22C-14-44 22-44 38-22C52-2 46 30 22 40C2 48-24 44-36 28C-46 12-42-8-30-22Z" style="fill:#eda55a"/>' +
  '<path d="M38-22C52-2 46 30 22 40C2 48-24 44-36 28C-20 36 6 38 20 26C36 12 40-6 38-22Z" style="fill:#dd8f45"/>' +
  // the stripes across its back
  '<path d="M-24-28Q-16-22-15-13M-10-36Q-4-28-5-18M5-38Q9-29 6-19M19-36Q20-26 15-17M31-28Q28-19 21-13M41-13Q35-8 27-6M44 2Q37 3 29 1" style="fill:none;stroke:#c97a37;stroke-width:4;stroke-linecap:round"/>' +
  // its hind leg, its tail round it to its nose, and a paw
  '<path d="M4 20C2 4 14-4 25 0C37 5 38 22 26 30C16 35 6 32 4 20Z" style="fill:#f2b26b"/><path d="M4 20C2 4 14-4 25 0" style="fill:none;stroke:#c97a37;stroke-width:1.600;stroke-linecap:round"/>' +
  '<path d="M41 12C42 34 20 47-6 44C-18 42-27 38-31 32" style="fill:none;stroke:#e39a4d;stroke-width:11;stroke-linecap:round"/><path d="M-18 42.300C-24 40.500-28 37-31 32" style="fill:none;stroke:#fff3e2;stroke-width:11;stroke-linecap:round"/><path d="M36 21L42.500 24M27.500 32.500L32 38.500M13.500 39L15 46.500" style="stroke:#c97a37;stroke-width:3.400;stroke-linecap:round"/><ellipse cx="-3" cy="27" rx="9" ry="5.600" transform="rotate(-8 -3 27)" style="fill:#fff3e2"/>';

/** The cat's head, asleep or awake. */
const catHead = (awake) =>
  '<path d="M-38 7L-37-10L-24-1ZM-6 6L-4-11L-18-2Z" style="fill:#eda55a;stroke:#eda55a;stroke-width:3;stroke-linejoin:round"/><path d="M-35.500 4L-35-6L-27.500-.5ZM-8.500 3L-7-7L-15-1Z" style="fill:#f7b9a8"/>' +
  '<ellipse cx="-22" cy="13" rx="18.500" ry="16" style="fill:#f2b26b"/><path d="M-22-2.500V4M-27.500-1.500L-26 4.500M-16.500-1.500L-18 4.500M-40 11L-34.500 12.500M-4 11L-9.500 12.500" style="stroke:#c97a37;stroke-width:2.200;stroke-linecap:round"/><path d="M-22 14C-15 14-12.500 18-13 22C-14 27-18 28.500-22 28.500C-26 28.500-30 27-31 22C-31.500 18-29 14-22 14Z" style="fill:#fff3e2"/>' +
  '<path d="M-24 17.500H-20L-22 20Z" style="fill:#e8788a;stroke:#e8788a;stroke-width:1;stroke-linejoin:round"/><path d="M-22 20.500V22M-22 22Q-24.500 25-27 22.500M-22 22Q-19.500 25-17 22.500" style="fill:none;stroke:#7a4524;stroke-width:1.100;stroke-linecap:round"/><path d="M-33 20L-43 18M-33 22.500L-42 24M-11 20L-1 18M-11 22.500L-2 24" style="stroke:#fff;stroke-width:.8;stroke-linecap:round"/>' +
  (awake
    ? '<ellipse cx="-29.500" cy="11" rx="4.200" ry="4.800" style="fill:#9cc24a"/><ellipse cx="-14.500" cy="11" rx="4.200" ry="4.800" style="fill:#9cc24a"/><ellipse cx="-28.900" cy="10" rx="2.500" ry="3.700" style="fill:#2a2020"/><ellipse cx="-13.900" cy="10" rx="2.500" ry="3.700" style="fill:#2a2020"/><circle cx="-27.800" cy="8.300" r="1.100" style="fill:#fff"/><circle cx="-12.800" cy="8.300" r="1.100" style="fill:#fff"/>'
    : '<path d="M-33.500 11Q-29.500 15-25.500 11.500M-18.500 11.500Q-14.500 15-10.500 11" style="fill:none;stroke:#7a4524;stroke-width:1.600;stroke-linecap:round"/>');

/** The cat's place: a picture with its middle at (x, y), `s` across and turned `turn` degrees, with the class `cls`. */
const catAt = (cls, [x, y, s, turn], inner) =>
  sprite(
    cls,
    x - s * 0.6,
    y - s * 0.6,
    s * 1.2,
    s * 1.2,
    '-60 -60 120 120',
    `<g transform="rotate(${turn})">${inner}</g>`
  );

/** The shade of a leafy branch on whatever is under it, in a 100 x 70 box. */
const BRANCH_SHADE = (() => {
  // [where a leaf starts, how it points (degrees), how long it is]
  const leaves = [
    [8, 40, -62, 17],
    [10, 41, 48, 16],
    [20, 37, -70, 19],
    [22, 37, 38, 18],
    [32, 34, -58, 20],
    [34, 34, 52, 19],
    [45, 31, -72, 19],
    [47, 31, 36, 20],
    [58, 28, -50, 19],
    [60, 28, 58, 18],
    [71, 26, -64, 17],
    [73, 26, 30, 18],
    [83, 24, -32, 15],
    [84, 24, 44, 14],
    [86, 24, 4, 14],
    [38, 46, 74, 16],
    [43, 52, 26, 15],
    [40, 50, 118, 14],
  ];
  /** One leaf: growing from (x, y), turned `a` degrees, `l` long. */
  const one = ([x, y, a, l]) =>
    `<path transform="translate(${x} ${y}) rotate(${a})" d="M0 0C${fx(l * 0.25)} ${fx(-l * 0.34)} ${fx(l * 0.7)} ${fx(-l * 0.3)} ${l} 0 ${fx(l * 0.7)} ${fx(l * 0.3)} ${fx(l * 0.25)} ${fx(l * 0.34)} 0 0Z"/>`;
  return `<svg viewBox="0 0 100 70" style="width:100%;height:100%"><g style="fill:#3d7a35">${leaves.map(one).join('')}<path d="M0 42C24 38 56 30 88 24M34 34Q40 42 43 53" style="fill:none;stroke:#3d7a35;stroke-width:1.6;stroke-linecap:round"/></g></svg>`;
})();

/**
 * A thing (drawn round its own middle) lying on the blanket at (x, y), turned
 * `rot` degrees. Under it, down and to the right, its shadow: `w` x `h` times
 * u, or round and `w` times u across if there is no h.
 */
function laid(thing, x, y, rot, u, w, h) {
  /** Its place, or `off` px down and to the right of it. */
  const at = (off) => `transform="translate(${fx(x + off)} ${fx(y + off * 1.3)}) rotate(${rot})"`;
  const shape = h
    ? `<rect x="${fx((-w * u) / 2)}" y="${fx((-h * u) / 2)}" width="${fx(w * u)}" height="${fx(h * u)}" rx="${fx(u * 0.06)}"/>`
    : `<circle r="${fx((w * u) / 2)}"/>`;
  return `<g ${at(u * 0.035)} style="fill:#a8574f;fill-opacity:.2">${shape}</g><g ${at(0)}>${thing}</g>`;
}

// A butterfly from above, in a 40 x 32 box, its body up the middle: wing colour and edge colour.
function butterfly(wing, edge) {
  return (
    `<g style="fill:${wing};stroke:${edge};stroke-width:1.4;stroke-linejoin:round">` +
    '<path d="M20 15C16 5 7 0 3 4C0 10 6 16 20 17Z"/><path d="M20 15C24 5 33 0 37 4C40 10 34 16 20 17Z"/>' +
    '<path d="M20 17C13 16 7 20 8 26C11 31 17 27 20 20Z"/><path d="M20 17C27 16 33 20 32 26C29 31 23 27 20 20Z"/></g>' +
    `<g style="fill:${mix(wing, '#ffffff', 0.6)}"><circle cx="8" cy="8" r="1.6"/><circle cx="32" cy="8" r="1.6"/><circle cx="12" cy="24" r="1.2"/><circle cx="28" cy="24" r="1.2"/></g>` +
    '<path d="M20 10L17 4.5M20 10L23 4.5" style="fill:none;stroke:#3a2a22;stroke-width:.8;stroke-linecap:round"/>' +
    '<ellipse cx="20" cy="16.5" rx="1.5" ry="7" style="fill:#3a2a22"/>'
  );
}

const BUTTERFLIES = [
  butterfly('#f59a2e', '#7a3f12'),
  butterfly('#5aa9f5', '#1f4f8f'),
  butterfly('#f7e36a', '#9a7a14'),
  butterfly('#e36bb4', '#8a2463'),
  butterfly('#fdfaf3', '#8a8f86'),
];

/** A butterfly on the wing: its place, size, and the loop it flies (in px, from where it starts). */
function flit(r, x, y, size, M, kind, secs, delay) {
  // a random distance for one leg of the loop: up to 0.16 of the screen's
  // shorter side, either way
  const hop = () => `${fx(between(r, -1, 1) * M * 0.16)}px`;
  return el(
    'picnic-flit',
    {
      left: `${fx(x - size / 2)}px`,
      top: `${fx(y - size * 0.4)}px`,
      width: `${fx(size)}px`,
      height: `${fx(size * 0.8)}px`,
      '--x1': hop(),
      '--y1': hop(),
      '--x2': hop(),
      '--y2': hop(),
      '--x3': hop(),
      '--y3': hop(),
      '--a0': deg(between(r, -30, 30)),
      '--a1': deg(between(r, -60, 60)),
      '--a2': deg(between(r, -60, 60)),
      '--d': `${fx(secs)}s`,
      '--delay': `${fx(delay)}s`,
    },
    `<div class="picnic-wings" style="--d:${fx(between(r, 0.26, 0.4))}s"><svg viewBox="0 0 40 32">${kind}</svg></div>`
  );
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
 * A <div> of a scene, as HTML (picnic.css places it absolutely). `cls`: its classes;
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
const screen = (inner, cls = 'picnic-full') =>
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
/** A round colour gradient for <defs>: its middle at (cx, cy) and its reach r, in parts of the shape. */
const rad = (id, stops, cx = 0.5, cy = 0.5, r = 0.5) =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${gradientStops(stops)}</radialGradient>`;
/** The stops of a gradient: [offset, colour, opacity] each. */
const gradientStops = (stops) =>
  stops
    .map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}"${a < 1 ? ` stop-opacity="${a}"` : ''}/>`)
    .join('');
/** A point `d` away from (x, y) in direction `a` (degrees, 0 is up, clockwise). */
const go = (x, y, a, d) => [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];

/** Something lying on the cloth in the middle of a box `size` px across (see laid()). */
const onCloth = (size, thing, rot, u, w, h) =>
  box(size, size, screen(laid(thing, size / 2, size / 2, rot, u, w, h)));

/** Something drawn round (0, 0), turning in the middle of a box `size` px across, once round in `secs` seconds. */
const turning = (size, thing, secs) =>
  box(
    size,
    size,
    sprite(
      'picnic-turn',
      0,
      0,
      size,
      size,
      `${fx(-size / 2)} ${fx(-size / 2)} ${fx(size)} ${fx(size)}`,
      thing,
      {
        '--d': `${secs}s`,
      }
    )
  );

/** Something drawn round (0, 0), rocking in the middle of a box `size` px across, moved `down` of its size. */
const rocking = (size, thing, down) =>
  box(
    size,
    size,
    sprite(
      'picnic-rock',
      0,
      0,
      size,
      size,
      `${fx(-size / 2)} ${fx(-size * (0.5 + down))} ${fx(size)} ${fx(size)}`,
      thing
    )
  );

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="picnic ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper =
  'linear-gradient(rgba(232, 80, 91, 0.1) 50%, transparent 0) 0 0 / 48px 48px, linear-gradient(90deg, rgba(232, 80, 91, 0.1) 50%, transparent 0) 0 0 / 48px 48px #fffaf3';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'basket', name: { en: 'Picnic basket', es: 'Cesta de pícnic' }, draw: (s) => basket(s) },
  { id: 'lemonade', name: { en: 'Lemonade', es: 'Limonada' }, draw: (s) => lemonade(s) },
  {
    id: 'blanket',
    name: { en: 'Gingham blanket', es: 'Manta de cuadros' },
    fills: true,
    wide: true,
    draw: (w, h) => blanket(w, h),
  },
  { id: 'cat', name: { en: 'Sleeping cat', es: 'Gato dormido' }, draw: (s) => cat(s), win: wakeCat },
  { id: 'strawberry', name: { en: 'Strawberry', es: 'Fresa' }, draw: (s) => strawberryAt(s) },
  { id: 'pie', name: { en: 'Cherry pie', es: 'Tarta de cerezas' }, draw: (s) => cherryPie(s) },
  { id: 'ladybird', name: { en: 'Ladybug', es: 'Mariquita' }, draw: (s) => ladybird(s) },
  { id: 'sandwiches', name: { en: 'Sandwiches', es: 'Sándwiches' }, draw: (s) => sandwiches(s) },
  { id: 'cherries', name: { en: 'Cherries', es: 'Cerezas' }, draw: (s) => pairOfCherries(s) },
  { id: 'hat', name: { en: 'Straw hat', es: 'Sombrero de paja' }, draw: (s) => hat(s) },
  {
    id: 'orange-butterfly',
    name: { en: 'Orange butterfly', es: 'Mariposa naranja' },
    draw: (s) => butterflyAt(s, 0),
  },
  { id: 'cheese', name: { en: 'Cheese board', es: 'Tabla de quesos' }, draw: (s) => boardOfCheese(s) },
  {
    id: 'melon-plate',
    name: { en: 'Plate of watermelon', es: 'Plato de sandía' },
    draw: (s) => watermelonPlate(s),
  },
  { id: 'ball', name: { en: 'Beach ball', es: 'Pelota de playa' }, draw: (s) => ball(s) },
  {
    id: 'lawn',
    name: { en: 'Grass and daisies', es: 'Césped con margaritas' },
    fills: true,
    draw: (w, h) => lawn(w, h),
  },
  { id: 'bowl', name: { en: 'Fruit bowl', es: 'Frutero' }, draw: (s) => bowlOfFruit(s) },
  { id: 'bee', name: { en: 'Bee', es: 'Abeja' }, draw: (s) => bee(s) },
  { id: 'lemon', name: { en: 'Lemon slice', es: 'Rodaja de limón' }, draw: (s) => lemonSlice(s) },
  { id: 'glass', name: { en: 'Glass of lemonade', es: 'Vaso de limonada' }, draw: (s) => glassOfLemonade(s) },
  {
    id: 'pink-butterfly',
    name: { en: 'Pink butterfly', es: 'Mariposa rosa' },
    draw: (s) => butterflyAt(s, 3),
  },
  { id: 'melon', name: { en: 'Watermelon slice', es: 'Rodaja de sandía' }, draw: (s) => watermelonSlice(s) },
  { id: 'book', name: { en: 'Open book', es: 'Libro abierto' }, draw: (s) => book(s) },
  { id: 'daisy', name: { en: 'Daisy', es: 'Margarita' }, draw: (s) => daisyAt(s) },
  { id: 'sandwich', name: { en: 'Sandwich', es: 'Sándwich' }, draw: (s) => oneSandwich(s) },
  { id: 'cutlery', name: { en: 'Fork and knife', es: 'Tenedor y cuchillo' }, draw: (s) => cutlery(s) },
  {
    id: 'shade',
    name: { en: 'Leafy shade', es: 'Sombra de hojas' },
    fills: true,
    draw: (w, h) => leafyShade(w, h),
  },
];
