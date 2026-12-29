/*! Blanket Fort, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// The inside of a blanket fort: patchwork quilts at both sides, a crocheted
// roof, fairy lights, and a flashlight that throws a circle of light on the
// sheet at the back, where hands make the shadows of animals. It's all SVG,
// moved by CSS.
//
// To use it in a project of your own, copy this file and blanket-fort.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="blanket-fort.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, handShadow } from './blanket-fort.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = handShadow(240, 'rabbit'); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, handShadow, teddy, clothDino, jump, popcorn,
// pop, cocoa, flashlight, socks, patchwork, crochet, stringLights, chase,
// pillow.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(105), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="blanket-fort blanket-fort-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/** Blanket Fort. */
function drawScene(r, W, H) {
  const p = fortPlan(W, H);
  const { M, wide, fy, g, size, side, spot } = p;
  const [cx, cy, R] = spot;
  const k = size / 40;
  const from = Math.ceil((p.word - g * 0.4) / size); // (rows above the word, up behind the roof)
  const top = p.word - from * size;
  const rows = Math.ceil((fy + M * 0.03 - top) / size);
  const cols = Math.ceil(side / size) + 1;

  // the sheet at the back, with the light on it, the quilts at both sides, and the roof
  let folds = '';
  for (const [f, w, o] of [
    [0.3, 0.09, 0.2],
    [0.42, 0.06, 0.12],
    [0.6, 0.07, 0.14],
    [0.73, 0.1, 0.2],
  ])
    folds += area(
      `M${fx(W * f)} 0C${fx(W * (f + 0.01))} ${fx(H * 0.3)} ${fx(W * (f - 0.012))} ${fx(H * 0.55)} ${fx(W * (f + 0.006))} ${fx(fy)}H${fx(W * (f + w))}C${fx(W * (f + w * 0.6))} ${fx(H * 0.5)} ${fx(W * (f + w * 0.9))} ${fx(H * 0.3)} ${fx(W * (f + w * 0.7))} 0Z`,
      '#8d4c4d',
      o
    );
  const word = [...'LETTERSPHERE'];
  let h =
    defs(PAINT + WOVEN) +
    screen(
      block(0, 0, W, fy + 4, 'url(#blanket-fort-sheet)') +
        folds +
        `<ellipse cx="${fx(cx)}" cy="${fx(cy)}" rx="${fx(R)}" ry="${fx(R)}" style="fill:url(#blanket-fort-light)"/>` +
        put(quilt(cols, rows, word.slice(0, 6), from, 0), side, top, k) +
        put(quilt(cols, rows, word.slice(6), from, 5, true), W - side, top, -k, k) +
        roof(r, p)
    );

  // the hands' shadows take turns in the circle of light, and stop at its edge
  const q = R / 108;
  let hands = '';
  // (one animal: it's there for a fifth of the time)
  Object.values(HANDS).forEach((parts, i) => {
    hands += el(
      'blanket-fort-hands',
      {
        '--by': `${fx(R * 1.2)}px`,
        '--d': `${TURN * 5}s`,
        '--delay': `${fx((i - 0.12) * TURN - (i ? TURN * 5 : 0))}s`,
        '--rest': i ? 0 : 1,
      },
      parts
        .map(({ box: [x, y, w, tall], art, at, cls = '' }) =>
          // (a part of it)
          sprite(cls, x * q, y * q, w * q, tall * q, `${x} ${y} ${w} ${tall}`, art, {
            ...(at && { 'transform-origin': `${fx((at[0] - x) * q)}px ${fx((at[1] - y) * q)}px` }),
          })
        )
        .join('')
    );
  });
  h += el(
    'blanket-fort-spot',
    {
      left: `${fx(cx - R * 0.975)}px`,
      top: `${fx(cy - R * 0.975)}px`,
      width: `${fx(R * 1.95)}px`,
      height: `${fx(R * 1.95)}px`,
    },
    hands
  );

  // the floor, and what's on it
  const u = M * (wide ? 0.00165 : 0.0021);
  /** Something that stands at (x, y) px, `s` times as big as the rest: its box, and how it moves. */
  const thing = (cls, art, x, y, s, [bx, by, bw, bh], vars = {}) =>
    sprite(cls, x + bx * u * s, y + by * u * s, bw * u * s, bh * u * s, `${bx} ${by} ${bw} ${bh}`, art, vars);
  /** The dark under it. */
  const under = (x, y, w) => oval(x, y, w * u, '#2a0716', w * u * 0.17, 0.5);
  const at = wide
    ? {
        bear: [side + M * 0.1, fy + M * 0.045],
        mug: [side + M * 0.24, fy + M * 0.05],
        bowl: [W * 0.5 + M * 0.12, fy + M * 0.06],
        dino: [W - side - M * 0.13, fy + M * 0.04],
        torch: [W * 0.5 + M * 0.3, H * 0.985],
        feet: [W * 0.5 - M * 0.16, H + M * 0.012],
      }
    : {
        bear: [W * 0.165, fy + M * 0.075],
        mug: [W * 0.36, fy + M * 0.1],
        bowl: [W * 0.555, fy + M * 0.095],
        dino: [W * 0.84, fy + M * 0.07],
        torch: [W * 0.87, H * 0.99],
        feet: [W * 0.47, H + M * 0.02],
      };
  h += screen(
    duvet(p) +
      under(...at.bear, 62) +
      under(...at.dino, 74) +
      put(cushion('blanket-fort-stars', 124, 84, GOLD), at.bear[0] - 22 * u, at.bear[1] - 8 * u, u) +
      put(cushion('blanket-fort-gingham', 128, 80, BERRY), at.dino[0] + 26 * u, at.dino[1] - 6 * u, u) +
      under(...at.mug, 30) +
      under(...at.bowl, 48)
  );
  h += thing('blanket-fort-toy', TEDDY, ...at.bear, 1, [-56, -130, 112, 137], { '--t': '.1s' });
  h += thing('blanket-fort-toy', DINO, ...at.dino, 0.94, [-78, -92, 162, 95], { '--t': '.32s' });
  h += thing(
    'blanket-fort-mouse',
    MOUSE,
    at.bowl[0] + 28 * u,
    at.bowl[1] - 38 * u,
    0.86,
    [-26, -54, 52, 62],
    {
      '--by': `${fx(31 * u)}px`,
    }
  );
  h += thing('', BOWL, ...at.bowl, 0.94, [-60, -87, 120, 90]);
  h += thing('', MUG, ...at.mug, 0.92, [-27, -55, 65, 58]);
  // whose feet are these? They wiggle, first one and then the other
  for (const s of [-1, 1])
    h += thing(
      'blanket-fort-foot',
      put(sock(s > 0), 0, 0, s, 1),
      at.feet[0] + s * 34 * u,
      at.feet[1],
      1.04,
      [-32, -106, 64, 114],
      {
        '--a': deg(s * 7),
        '--delay': `${s > 0 ? -1.3 : 0}s`,
      }
    );
  layout.fort = { u, bowl: at.bowl };
  const [tx, ty] = at.torch;
  const lean = (Math.atan2(cx - tx, ty - cy) * 180) / Math.PI;
  h += thing('', FLASHLIGHT, tx, ty, 1, [-26, -109, 52, 112], {
    'transform-origin': '50% 97.3%',
    transform: `rotate(${deg(lean)})`,
  });

  // the dark, but for the circle and the lights
  const lights = fairyLights(p);
  h += el('blanket-fort-gloom', {
    background: darkness(W, H, 0, '#16040e', 0.86, [
      [cx, cy, R * 1.02, 0.9, true],
      ...lights.bulbs.filter((_, i) => i % 2 === 0).map(([x, y]) => [x, y + g * 0.2, M * 0.2, 0.34]),
      ...lights.sides.filter((_, i) => i % 3 === 1).map(([x, y]) => [x, y, M * 0.2, 0.36]),
      [tx + (cx - tx) * 0.22, ty - (ty - cy) * 0.22, M * 0.3, 0.5],
      [W * 0.5, fy + M * 0.05, M * 0.5, 0.26],
    ]),
  });

  // the flashlight's beam in the air
  const [lx, ly] = [
    tx + Math.sin((lean * Math.PI) / 180) * 100 * u,
    ty - Math.cos((lean * Math.PI) / 180) * 100 * u,
  ];
  const far = Math.hypot(cx - lx, cy - ly);
  const ax = (cy - ly) / far;
  const ay = (lx - cx) / far; // (across the beam)
  // (three cones, one in another, so it has no hard edge)
  const cones = [1, 0.8, 0.58].map((f) => {
    const [near, wideEnd] = [18 * u * (0.5 + f / 2), R * f];
    return `M${fx(lx + ax * near)} ${fx(ly + ay * near)}L${fx(cx + ax * wideEnd)} ${fx(cy + ay * wideEnd)}L${fx(cx - ax * wideEnd)} ${fx(cy - ay * wideEnd)}L${fx(lx - ax * near)} ${fx(ly - ay * near)}Z`;
  });
  h += screen(
    `<defs><linearGradient id="blanket-fort-beam" gradientUnits="userSpaceOnUse" x1="${fx(lx)}" y1="${fx(ly)}" x2="${fx(cx)}" y2="${fx(cy)}"><stop offset="0" stop-color="#fff0c4" stop-opacity=".2"/><stop offset=".22" stop-color="#ffe6ae" stop-opacity=".075"/><stop offset=".8" stop-color="#ffe6ae" stop-opacity="0"/></linearGradient></defs>` +
      cones.map((d) => area(d, 'url(#blanket-fort-beam)')).join('') +
      oval(lx, ly, 34 * u, 'url(#blanket-fort-glow)', 34 * u, 0.8)
  );
  // the fairy lights: their string and the bulbs, and four lots of them that shine in turn
  const all = [...lights.bulbs, ...lights.sides];
  const b = M * (wide ? 0.00115 : 0.0015);
  h += screen(
    line(lights.string, '#2f1a2c', M * 0.004) +
      all
        .map(
          ([x, y]) =>
            oval(x, y + 12 * b, M * 0.05, 'url(#blanket-fort-glow)', M * 0.05, 0.55) + put(BULB, x, y, b)
        )
        .join('')
  );
  // the cocoa steams
  for (let i = 0; i < 3; i++)
    h += thing(
      'blanket-fort-steam',
      line('M0 0C-9-9 9-17 0-27C-8-36 7-43 1-52', '#ffeadb', 4.6, 0.6),
      at.mug[0] + (i - 1) * 9 * u,
      at.mug[1] - 50 * u,
      0.8,
      [-12, -56, 24, 60],
      { '--delay': `${fx(-1.5 * i)}s`, '--rest': fx(0.5 - i * 0.12) }
    );
  /** One lot of bulbs shining: a picture just big enough for them. */
  const shine = (lot, i) => {
    if (!lot.length) return '';
    const m = M * 0.1;
    const [x0, y0] = [0, 1].map((n) => Math.min(...lot.map((b1) => b1[n])) - m);
    const [x1, y1] = [0, 1].map((n) => Math.max(...lot.map((b1) => b1[n])) + m);
    return sprite(
      'blanket-fort-shine',
      x0,
      y0,
      x1 - x0,
      y1 - y0,
      `${fx(x0)} ${fx(y0)} ${fx(x1 - x0)} ${fx(y1 - y0)}`,
      lot
        .map(
          ([x, y]) =>
            oval(x, y + 12 * b, m * 0.9, 'url(#blanket-fort-glow)', m * 0.9, 0.8) +
            oval(x, y + 12 * b, 3.2 * b, '#fffdf2', 6.4 * b)
        )
        .join(''),
      { ...timing(r, 3, 5.4), '--t': `${fx(0.12 * i)}s` }
    );
  };
  for (let i = 0; i < 3; i++)
    h += shine(
      lights.bulbs.filter((_, j) => j % 3 === i),
      i
    );
  for (const s of [0, 1])
    for (let i = 0; i < 2; i++)
      h += shine(
        lights.sides.filter(([, , at1], j) => at1 === s && j % 2 === i),
        3 + i
      );
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The shadows break
 * loose from the sheet and chase each other all over the fort, the fairy lights
 * blaze, and popcorn pops out of its bowl.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.blanket-fort-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 2);
  const layer = document.createElement('div');
  layer.className = 'blanket-fort-win';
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

/** The win: the shadows run out of the light and chase each other all over the quilts, birds fly up, the lights blaze and the popcorn pops. */
function drawWin(r, W, H) {
  if (!layout.fort) return '';
  const p = fortPlan(W, H);
  const { M, wide, spot } = p;
  const { u, bowl } = layout.fort;
  const [cx, cy, R] = spot;
  const s = M * (wide ? 0.0017 : 0.00185); // px a unit of a shadow
  /** A shadow in two pictures that take turns, in the box [left, top, wide, tall] round where it stands. */
  const two = ([a, b], [x, y, w, h], secs) =>
    [a, b]
      .map((art, i) =>
        // (one of the two)
        sprite(
          i ? 'blanket-fort-frame2' : 'blanket-fort-frame',
          x * s,
          y * s,
          w * s,
          h * s,
          `${x} ${y} ${w} ${h}`,
          loose(art),
          {
            '--d': `${secs}s`,
          }
        )
      )
      .join('');
  // who runs: how high each one hops, in units, and how long a hop takes
  const runs = { rabbit: [52, 0.44], dog: [20, 0.36], crocodile: [5, 0.3], swan: [9, 0.28] };
  let shadows = '';
  // (one that runs)
  Object.entries(runs).forEach(([who, [high, secs]], i) => {
    const { box: room, run } = RUNNERS[who];
    const past = W / 2 + 160 * s; // (out of sight)
    shadows += el(
      wide ? 'blanket-fort-run blanket-fort-short' : 'blanket-fort-run',
      {
        left: `${fx(cx)}px`,
        top: `${fx(cy + R * 0.3)}px`,
        '--by': `${fx(past)}px`,
        // along the front of the floor, and then up under the lights (from where they start)
        '--low': `${fx(H * 0.965 - cy - R * 0.3)}px`,
        '--high': `${fx(H * 0.2 - cy - R * 0.3)}px`,
        '--t': `${fx(0.1 + i * 0.36)}s`,
      },
      el('blanket-fort-hop', { '--h': `${fx(-high * s)}px`, '--d': `${secs}s` }, two(run, room, secs))
    );
  });
  // the birds go up, each its own way
  for (let i = 0; i < 3; i++) {
    const q = [0.62, 0.46, 0.54][i];
    shadows += el(
      'blanket-fort-fly',
      {
        left: `${fx(cx)}px`,
        top: `${fx(cy - R * 0.4)}px`,
        '--x1': `${fx(W * [-0.24, 0.2, -0.05][i])}px`,
        '--y1': `${fx(-cy * (wide ? [0.02, 0.3, 0.2] : [0.3, 0.42, 0.62])[i])}px`,
        '--x2': `${fx(W * (wide ? [-0.6, 0.6, -0.58] : [-0.62, 0.64, 0.3])[i])}px`,
        '--y2': `${fx(-cy * (wide ? [0.22, 0.12, -0.24] : [0.86, 0.78, 1.2])[i])}px`,
        '--q': q,
        '--t': `${fx(0.3 + i * 0.42)}s`,
      },
      two([flying(26), flying(-14)], [-108, -96, 216, 182], 0.34)
    );
  }

  // the lights blaze
  const { bulbs, sides } = fairyLights(p);
  const m = M * 0.17;
  const bottom = Math.max(...bulbs.map(([, y]) => y)) + m * 1.1;
  let h = sprite(
    'blanket-fort-blaze',
    0,
    0,
    W,
    bottom,
    `0 0 ${fx(W)} ${fx(bottom)}`,
    bulbs.map(([x, y]) => oval(x, y + M * 0.015, m, 'url(#blanket-fort-glow)', m, 0.62)).join('')
  );
  for (const side of [0, 1]) {
    const lot = sides.filter(([, , at]) => at === side);
    const [x0, y0] = [Math.min(...lot.map(([x]) => x)) - m, lot[0][1] - m];
    const [w, tall] = [Math.max(...lot.map(([x]) => x)) + m - x0, lot.at(-1)[1] + m - y0];
    h += sprite(
      'blanket-fort-blaze',
      x0,
      y0,
      w,
      tall,
      `${fx(x0)} ${fx(y0)} ${fx(w)} ${fx(tall)}`,
      lot.map(([x, y]) => oval(x, y + M * 0.015, m, 'url(#blanket-fort-glow)', m, 0.62)).join(''),
      { '--t': '.35s' }
    );
  }
  // popcorn
  const n = wide ? 22 : 18;
  for (let i = 0; i < n; i++) {
    const q = u * between(r, 0.9, 1.35);
    const dx = between(r, -1, 1);
    h += sprite(
      'blanket-fort-pop',
      bowl[0] + dx * 26 * u - 12 * q,
      bowl[1] - 62 * u - 12 * q,
      24 * q,
      24 * q,
      '-12 -12 24 24',
      KERNEL,
      {
        '--dx': `${fx(dx * M * between(r, 0.25, 0.62))}px`,
        '--up': `${fx(-M * between(r, 0.3, wide ? 0.6 : 0.95))}px`,
        '--down': `${fx(H - bowl[1] + M * between(r, -0.06, 0.2))}px`,
        '--a': deg(between(r, -420, 420)),
        '--t': `${fx(0.35 + (i / n) * 1.9 + between(r, 0, 0.12))}s`,
      }
    );
  }
  return h + shadows;
}

// ---------------- one thing at a time ----------------

/** A hand shadow in a circle of light, `size` px across: 'rabbit', 'dog', 'bird', 'swan' or 'crocodile'. */
export function handShadow(size, who = 'rabbit') {
  const R = size * 0.49;
  const q = R / 108;
  const parts = HANDS[who]
    .map(({ box: [x, y, w, tall], art, at, cls = '' }) =>
      // (a part of it)
      sprite(cls, x * q, y * q, w * q, tall * q, `${x} ${y} ${w} ${tall}`, art, {
        ...(at && { 'transform-origin': `${fx((at[0] - x) * q)}px ${fx((at[1] - y) * q)}px` }),
      })
    )
    .join('');
  return painted(
    size,
    size,
    screen(oval(size / 2, size / 2, R, 'url(#blanket-fort-light)')) +
      `<div class="blanket-fort-circle" style="inset:${fx(size * 0.022)}px"><div class="blanket-fort-shade">${parts}</div></div>`
  );
}

/** A teddy bear, `size` px tall. (`jump` makes it jump for joy.) */
export const teddy = (size) => toy(size, TEDDY, 104, 130, 'blanket-fort-toy');

/** A dinosaur of cloth, `size` px across. */
export const clothDino = (size) => toy(size, DINO, 156, 92, 'blanket-fort-toy', 0.8);
/** Make a toy jump for two seconds: place is the element it was put in. */
export function jump(place) {
  const one = place.querySelector('.blanket-fort-toy');
  if (!one || one.classList.contains('blanket-fort-glad') || still()) return;
  one.classList.add('blanket-fort-glad');
  setTimeout(() => one.classList.remove('blanket-fort-glad'), 2100);
}

/** A bowl of popcorn, `size` px across. A mouse looks out from behind it now and then. (`pop` makes it pop.) */
export function popcorn(size) {
  const k = (size * 0.9) / 120;
  const [x, foot] = [size * 0.47, size * 0.86];
  /** Something in it, at (dx, dy) of its units. */
  const part = (cls, art, dx, dy, s, [bx, by, bw, bh], vars = {}) =>
    sprite(
      cls,
      x + (dx + bx * s) * k,
      foot + (dy + by * s) * k,
      bw * s * k,
      bh * s * k,
      `${bx} ${by} ${bw} ${bh}`,
      art,
      vars
    );
  return painted(
    size,
    size,
    screen(oval(x, foot, 48 * k, '#2a0716', 7 * k, 0.4)) +
      part('blanket-fort-mouse', MOUSE, 28, -38, 0.86, [-26, -54, 52, 62], { '--by': `${fx(31 * k)}px` }) +
      part('', BOWL, 0, 0, 0.94, [-60, -87, 120, 90]) +
      `<div class="blanket-fort-pan" data-k="${fx(k)}" style="left:${fx(x)}px;top:${fx(foot)}px"></div>`
  );
}
/** Pop a bowl of popcorn: place is the element it was put in. */
export function pop(place) {
  const pan = place.querySelector('.blanket-fort-pan');
  if (!pan || pan.firstChild || still()) return;
  const k = Number(pan.dataset.k);
  let out = '';
  for (let i = 0; i < 16; i++) {
    const [dx, up, q] = [Math.random() * 2 - 1, 70 + Math.random() * 60, k * (0.7 + Math.random() * 0.4)];
    out += sprite(
      'blanket-fort-pop',
      dx * 26 * k - 12 * q,
      -62 * k - 12 * q,
      24 * q,
      24 * q,
      '-12 -12 24 24',
      KERNEL,
      {
        '--dx': `${fx(dx * 62 * k)}px`,
        '--up': `${fx(-up * k)}px`,
        '--down': `${fx(66 * k)}px`,
        '--a': deg(dx * 400),
        '--t': `${fx(i * 0.09)}s`,
      }
    );
  }
  pan.innerHTML = out;
  setTimeout(() => (pan.innerHTML = ''), 3000);
}

/** A mug of cocoa with marshmallows, `size` px tall, steaming. */
export function cocoa(size) {
  const k = (size * 0.94) / 96;
  const [x, foot] = [size * 0.45, size * 0.96];
  let out = screen(oval(x, foot, 26 * k, '#2a0716', 4 * k, 0.4) + put(MUG, x, foot, k));
  for (let i = 0; i < 3; i++)
    out += sprite(
      'blanket-fort-steam',
      x + ((i - 1) * 9 - 12) * k,
      foot - 104 * k,
      24 * k,
      54 * k,
      '-12 -56 24 60',
      line('M0 0C-9-9 9-17 0-27C-8-36 7-43 1-52', '#ffeadb', 4.6, 0.6),
      { '--delay': `${-1.5 * i}s`, '--rest': 0.5 }
    );
  return painted(size, size, out);
}

/** A flashlight, `size` px tall, switched on. */
export function flashlight(size) {
  const k = (size * 0.76) / 108;
  const [x, foot] = [size / 2, size * 0.97];
  return painted(
    size,
    size,
    `<svg class="blanket-fort-whole" viewBox="0 0 ${size} ${size}"><defs><linearGradient id="blanket-fort-out" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff0c4" stop-opacity=".75"/><stop offset="1" stop-color="#ffe6ae" stop-opacity="0"/></linearGradient></defs>` +
      area(
        `M${fx(x - 18 * k)} ${fx(foot - 100 * k)}L${fx(x - size * 0.4)} 0H${fx(x + size * 0.4)}L${fx(x + 18 * k)} ${fx(foot - 100 * k)}Z`,
        'url(#blanket-fort-out)'
      ) +
      put(FLASHLIGHT, x, foot, k) +
      '</svg>'
  );
}

/** Two feet in striped socks, `size` px tall. They wiggle. */
export function socks(size) {
  const k = (size * 0.88) / 112;
  return painted(
    size,
    size,
    [-1, 1]
      .map((s) =>
        // (a foot)
        sprite(
          'blanket-fort-foot',
          size / 2 + (s * 34 - 32) * k,
          size - 112 * k,
          64 * k,
          114 * k,
          '-32 -106 64 114',
          put(sock(s > 0), 0, 0, s, 1),
          { '--a': deg(s * 7), '--delay': `${s > 0 ? -1.3 : 0}s` }
        )
      )
      .join(''),
    'blanket-fort-cut'
  );
}

/** A patchwork quilt that hangs in folds, across a box of `w` x `h` px, with a word sewn on it, of the letters L, E, T, R, S, P and H. */
export function patchwork(w, h, word = 'LETTER') {
  const letters = [...word];
  // (the word goes across it, or down it where that's longer)
  const across = w > h;
  const least = Math.min(across ? h / 3 : w / 3, (across ? w : h) / (letters.length + 0.4));
  const rows = Math.max(1, Math.round(h / least));
  const k = h / (rows * 40);
  const n = Math.floor(w / (40 * k));
  const edge = w - (w - n * 40 * k) / 2; // (the right side of the last patch that's whole)
  return painted(
    w,
    h,
    screen(
      `<g transform="translate(${fx(edge + 80 * k)} 0) scale(${fx(k)})">${quilt(n + 5, rows + 1, [], 0, 3)}</g>` +
        letters
          .map((c, i) => {
            // (a letter, on a patch of its own)
            const col = across ? (n - letters.length) / 2 + i : Math.floor(n / 2);
            const row = across ? Math.floor(rows / 2) : (rows - letters.length) / 2 + i;
            const dark = i % 2;
            return put(
              block(-19, -19, 38, 38, dark ? '#a22d55' : '#efd8bd', 2) +
                line(FELT[c], '#2a0716', 9.6, 0.3) +
                put(
                  line(FELT[c], dark ? CREAM : '#b12c59', 8.2) + stitches(FELT[c], dark ? BERRY : CREAM, 1),
                  0,
                  -0.9,
                  1
                ),
              edge - (n - 0.5 - col) * 40 * k,
              (row + 0.5) * 40 * k,
              k
            );
          })
          .join('')
    ),
    'blanket-fort-cut'
  );
}

/** A crocheted blanket, across a box of `w` x `h` px. */
export function crochet(w, h) {
  const n = Math.max(2, Math.round(h / (Math.min(w, h) / 3)));
  const g = h / n;
  let out = '';
  for (let i = 0; i * g < w; i++)
    for (let j = 0; j < n; j++)
      out += put(granny(YARNS[(i * 2 + j * 3 + ((i * j) % 2)) % YARNS.length]), i * g, j * g, g / 40);
  return painted(w, h, screen(out), 'blanket-fort-cut');
}

/** A string of fairy lights across a box of `w` x `h` px, shining in turn. */
export function stringLights(w, h) {
  const n = Math.max(5, Math.round(w / (h * 0.24)));
  const b = h * 0.009;
  const spots = Array.from({ length: n }, (_, i) => {
    // (a bulb hangs here: the string sags twice)
    const t = (i + 0.5) / n;
    return [t * w, h * (0.24 + 0.34 * Math.abs(Math.sin(t * Math.PI * 2)))];
  });
  const string = `M0 ${fx(h * 0.22)}${spots.map(([x, y]) => `L${fx(x)} ${fx(y)}`).join('')}L${fx(w)} ${fx(h * 0.22)}`;
  let out = screen(
    line(string, '#2f1a2c', h * 0.018) +
      spots
        .map(
          ([x, y]) =>
            oval(x, y + 12 * b, h * 0.2, 'url(#blanket-fort-glow)', h * 0.2, 0.55) + put(BULB, x, y, b)
        )
        .join('')
  );
  for (let j = 0; j < 3; j++)
    out += `<div class="blanket-fort-shine blanket-fort-whole" style="--d:${3 + j * 0.8}s;--delay:${-j * 1.3}s">${screen(
      spots
        .filter((_, i) => i % 3 === j)
        .map(
          ([x, y]) =>
            oval(x, y + 12 * b, h * 0.32, 'url(#blanket-fort-glow)', h * 0.32, 0.8) +
            oval(x, y + 12 * b, 3.2 * b, '#fffdf2', 6.4 * b)
        )
        .join('')
    )}</div>`;
  return painted(w, h, out, 'blanket-fort-cut');
}

/** Shadows that have got loose, chasing each other across a box of `w` x `h` px, again and again. */
export function chase(w, h) {
  const s = (h * 0.62) / 116;
  const secs = 5.6;
  const out = ['rabbit', 'dog', 'crocodile', 'swan']
    .map((who, i) => {
      // (one of them)
      const {
        box: [x, y, bw, bh],
        run,
      } = RUNNERS[who];
      const [high, one] = [
        [52, 0.44],
        [20, 0.36],
        [5, 0.3],
        [9, 0.28],
      ][i];
      return el(
        'blanket-fort-by',
        {
          left: `${fx(-170 * s)}px`,
          top: `${fx(h * 0.9)}px`,
          '--by': `${fx(w + 340 * s)}px`,
          '--d': `${secs}s`,
          '--delay': `${fx(-secs * (0.62 - i * 0.21))}s`,
        },
        el(
          'blanket-fort-hop',
          { '--h': `${fx(-high * s * 0.6)}px`, '--d': `${one}s` },
          run
            // (one of the two pictures of it running)
            .map((art, j) =>
              sprite(
                j ? 'blanket-fort-frame2' : 'blanket-fort-frame',
                x * s,
                y * s,
                bw * s,
                bh * s,
                `${x} ${y} ${bw} ${bh}`,
                loose(art),
                { '--d': `${one}s` }
              )
            )
            .join('')
        )
      );
    })
    .join('');
  return painted(w, h, out, 'blanket-fort-cut');
}

/** A cushion, `size` px across, in one of the fort's cloths: 'dots', 'gingham', 'stars', 'stripes', 'flowers', 'hearts', 'plaid', 'waves', 'leaves' or 'moons'. */
export const pillow = (size, cloth = 'stars') => {
  const k = (size * 0.92) / 126;
  return painted(
    size,
    size,
    screen(
      oval(size / 2, size * 0.8, 56 * k, '#2a0716', 7 * k, 0.35) +
        put(
          cushion(`blanket-fort-${cloth}`, 118, 82, cloth === 'stars' || cloth === 'moons' ? GOLD : BERRY),
          size / 2,
          size * 0.8,
          k
        )
    )
  );
};

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

const CREAM = '#f3dfc8';

const BERRY = '#b3345f';

const PLUM = '#5a2850';

const GOLD = '#eab156';

const SHADE = '#43172b';

const LIT = '#ffe9bd';

/** A star with five points, `q` from its middle to a point, as path data. */
function starAt(x, y, q) {
  return `M${Array.from({ length: 10 }, (_, i) => {
    // (a point, or the corner between two)
    const [a, d] = [(i * Math.PI) / 5, i % 2 ? q * 0.45 : q];
    return `${fx(x + Math.sin(a) * d)} ${fx(y - Math.cos(a) * d)}`;
  }).join('L')}Z`;
}

/** A heart about (x, y), `q` from its middle to its point, as path data. */
function heartAt(x, y, q) {
  return `M${x} ${fx(y + q)}C${fx(x - q * 1.7)} ${fx(y - q * 0.1)} ${fx(x - q)} ${fx(y - q * 1.25)} ${x} ${fx(y - q * 0.4)}C${fx(x + q)} ${fx(y - q * 1.25)} ${fx(x + q * 1.7)} ${fx(y - q * 0.1)} ${x} ${fx(y + q)}Z`;
}

/** A little flower with five petals of `q`, about (x, y). */
function flowerAt(x, y, q, petals, heart) {
  return (
    Array.from({ length: 5 }, (_, i) => {
      // (a petal)
      const a = (i * Math.PI * 2) / 5;
      return oval(x + Math.sin(a) * q, y - Math.cos(a) * q, q * 0.78, petals);
    }).join('') + oval(x, y, q * 0.62, heart)
  );
}

/** A cloth as a pattern: `w` x `h` units of it, and then its print starts again. */
function cloth(w, h, colour, print = '') {
  return `width="${w}" height="${h}" patternUnits="userSpaceOnUse">${block(0, 0, w, h, colour)}${print}</pattern>`;
}

// the shape of a sock with a foot in it (see sock())
const SOCK = 'M-20 6V-34C-25-52-27-74-19-88C-12-100 10-102 19-92C30-79 28-56 22-36L21 6Z';

// The cloths the patches are cut from, as patterns to paint with (a patch is 40
// units wide), and the shape a sock's stripes stay in.
const WOVEN =
  `<pattern id="blanket-fort-dots" ${cloth(10, 10, BERRY, oval(2.5, 2.5, 1.5, CREAM) + oval(7.5, 7.5, 1.5, CREAM))}` +
  `<pattern id="blanket-fort-gingham" ${cloth(9, 9, CREAM, block(0, 0, 4.5, 9, '#c8466d', 0, 0.5) + block(0, 0, 9, 4.5, '#c8466d', 0, 0.5))}` +
  `<pattern id="blanket-fort-stars" ${cloth(18, 18, PLUM, area(starAt(5, 5, 3.4) + starAt(14, 14, 2.6), GOLD) + oval(14, 4, 0.7, GOLD) + oval(5, 14, 0.7, GOLD))}` +
  `<pattern id="blanket-fort-stripes" ${cloth(7, 7, '#eab0b3', block(0, 0, 3.2, 7, '#c2496b'))}` +
  `<pattern id="blanket-fort-flowers" ${cloth(16, 16, '#d6953c', flowerAt(4, 4, 2, '#fff0d8', BERRY) + flowerAt(12, 12, 2, '#fff0d8', BERRY))}` +
  `<pattern id="blanket-fort-hearts" ${cloth(14, 14, CREAM, area(heartAt(3.5, 3.5, 2.7) + heartAt(10.5, 10.5, 2.7), '#c43f68'))}` +
  `<pattern id="blanket-fort-plaid" ${cloth(
    18,
    18,
    '#3c6c78',
    block(0, 0, 6, 18, '#a9c8c2', 0, 0.32) +
      block(0, 0, 18, 6, '#a9c8c2', 0, 0.32) +
      block(11, 0, 1.4, 18, '#f0b0ae', 0, 0.75) +
      block(0, 11, 18, 1.4, '#f0b0ae', 0, 0.75)
  )}` +
  `<pattern id="blanket-fort-waves" ${cloth(12, 8, '#bf5745', line('M-1 5.7L3 2L6 5L9 2L13 5.7', CREAM, 1.3))}` +
  `<pattern id="blanket-fort-leaves" ${cloth(
    14,
    14,
    '#6d8a63',
    area('M2 6Q2 1 7 1Q7 6 2 6ZM9 13Q9 8 14 8Q14 13 9 13Z', '#c9d8a4') +
      line('M2 6L6 2M9 13L13 9', '#6d8a63', 0.6)
  )}` +
  `<pattern id="blanket-fort-moons" ${cloth(
    20,
    20,
    '#3f3766',
    area('M7 2.4A4.4 4.4 0 1 0 9.6 9A3.8 3.8 0 0 1 7 2.4Z', '#f1d08a') +
      oval(15.4, 5, 0.8, '#f1d08a') +
      oval(4, 15.6, 0.8, '#f1d08a') +
      oval(14.6, 14.4, 1.1, '#f1d08a')
  )}` +
  `<pattern id="blanket-fort-cream" ${cloth(40, 40, '#efd8bd')}` +
  `<pattern id="blanket-fort-berry" ${cloth(40, 40, '#a22d55')}` +
  `<clipPath id="blanket-fort-sock"><path d="${SOCK}"/></clipPath>`;

const PAINT =
  rad(
    'blanket-fort-puff',
    [
      [0, '#ffffff', 0.2],
      [0.45, '#ffd9e2', 0.04],
      [0.75, '#2a0716', 0.12],
      [1, '#2a0716', 0.5],
    ],
    0.42,
    0.36,
    0.72
  ) +
  lin(
    'blanket-fort-fold',
    [
      [0, '#1d0410', 0.5],
      [0.3, '#1d0410', 0.06],
      [0.5, '#fff1dd', 0.16],
      [0.72, '#1d0410', 0.05],
      [1, '#1d0410', 0.44],
    ],
    [0, 0, 1, 0]
  ) +
  lin('blanket-fort-under', [
    [0, '#1d0410', 0.62],
    [0.6, '#1d0410', 0.1],
    [1, '#fff1dd', 0.12],
  ]) +
  rad(
    'blanket-fort-ball',
    [
      [0, '#fff6e6', 0.42],
      [0.4, '#fff6e6', 0.06],
      [0.7, '#2a0716', 0.1],
      [1, '#2a0716', 0.46],
    ],
    0.36,
    0.3,
    0.75
  ) +
  lin(
    'blanket-fort-round',
    [
      [0, '#2a0716', 0.4],
      [0.28, '#fff6e6', 0.26],
      [0.5, '#2a0716', 0],
      [1, '#2a0716', 0.46],
    ],
    [0, 0, 1, 0]
  ) +
  lin('blanket-fort-sheet', [
    [0, '#d9a98f'],
    [0.5, '#e6bfa0'],
    [1, '#c88f7c'],
  ]) +
  lin('blanket-fort-duvet', [
    [0, '#a84d70'],
    [1, '#7d3053'],
  ]) +
  rad('blanket-fort-light', [
    [0, '#fffbe9'],
    [0.42, '#ffeec4'],
    [0.6, '#ffe6b2'],
    [0.64, '#fff1cb'],
    [0.7, '#ffe3aa'],
    [0.9, '#ffd894'],
    [0.955, '#ffeab8'],
    [1, '#ffd894', 0],
  ]) +
  rad('blanket-fort-glow', [
    [0, '#ffe2a0', 0.95],
    [0.22, '#ffd080', 0.5],
    [0.55, '#ffbe6a', 0.14],
    [1, '#ffbe6a', 0],
  ]);

// The letters on the quilts, cut from felt: each a line, about the middle of its patch.
const FELT = {
  L: 'M-7-12.5V12.5H9',
  E: 'M8.5-12.5H-7.5V12.5H8.5M-7.5 0H6',
  T: 'M-11-12.5H11M0-12.5V12.5',
  R: 'M-8 12.5V-12.5H2A7.2 7.2 0 0 1 2 1.9H-8M1.4 2L9.6 12.5',
  S: 'M8.8-8.6C6-14.6-8.4-14.6-8.4-6.4C-8.4 1 8.8-1.4 8.8 6.8C8.8 14.8-6.6 14.8-9.4 8',
  P: 'M-7.5 12.5V-12.5H3A7.8 7.8 0 0 1 3 3.1H-7.5',
  H: 'M-9.5-12.5V12.5M9.5-12.5V12.5M-9.5 0H9.5',
};

/** Stitches along a path. */
function stitches(d, colour, w = 1, o = 1) {
  return `<path d="${d}" style="stroke:${colour};stroke-width:${w};stroke-dasharray:3 2.4;stroke-linecap:round;stroke-opacity:${o}"/>`;
}

/** A finger from (x0, y0) to its tip at (x1, y1), `w` thick there, and thicker where it begins. */
function finger(x0, y0, x1, y1, w) {
  const long = Math.hypot(x1 - x0, y1 - y0);
  const [ux, uy] = [(x1 - x0) / long, (y1 - y0) / long];
  /** A point `d` along it and `s` to its side. */
  const at = (d, s) => `${fx(x0 + ux * d - uy * s)} ${fx(y0 + uy * d + ux * s)}`;
  const q = w / 2;
  return `M${at(0, q * 1.35)}C${at(long * 0.3, q * 1.3)} ${at(long * 0.42, q * 0.92)} ${at(long * 0.55, q * 1.12)}C${at(long * 0.7, q * 1.2)} ${at(long - q * 1.6, q * 0.95)} ${at(long - q * 0.7, q * 0.8)}Q${at(long + q * 0.35, q * 0.55)} ${at(long + q * 0.3, 0)}Q${at(long + q * 0.2, -q * 0.75)} ${at(long - q * 0.9, -q * 0.92)}C${at(long * 0.7, -q)} ${at(long * 0.3, -q * 1.25)} ${at(0, -q * 1.35)}Z`;
}

/** A shadow made of these shapes, with the soft edge that one has. */
function shadow(...shapes) {
  return shapes
    .map(
      (d) =>
        `<path d="${d}" style="fill:${SHADE};stroke:${SHADE};stroke-width:5;stroke-opacity:.22;stroke-linejoin:round"/>${area(d, SHADE)}`
    )
    .join('');
}

/** Light through a gap in the hands: an eye. */
function gap(x, y, q, turn = 0) {
  return `<ellipse cx="${x}" cy="${y}" rx="${q}" ry="${fx(q * 0.62)}" transform="rotate(${turn} ${x} ${y})" style="fill:${LIT}"/>`;
}

// Each: the parts of the hands' shadow, from the back to the front. box: [left, top, wide, tall] of
// a part. art: its drawing. at: where it turns, if it moves. cls: how it moves.
const HANDS = {
  // a fist with two fingers up, and the other hand for its body and paws
  rabbit: [
    {
      box: [-1, -88, 44, 104],
      art: shadow(finger(15, 8, 33, -78, 18.5)),
      at: [16, 10],
      cls: 'blanket-fort-ear2',
    },
    {
      box: [-33, -90, 40, 106],
      art: shadow(finger(-8, 6, -19, -80, 19)),
      at: [-8, 8],
      cls: 'blanket-fort-ear',
    },
    {
      box: [-62, -12, 134, 132],
      art:
        shadow(
          'M-20 120C-29 104-30 88-20 71C-30 69-41 65-46 57C-49 53-48 50-45 48C-53 47-59 41-59 34C-59 27-53 22-46 19C-38 7-26-4-8-5C10-7 26-2 35 10C43 21 43 36 36 49C52 60 63 86 66 120Z'
        ) + gap(-22, 21, 5.8, -14),
    },
    {
      box: [-66, 66, 70, 52],
      art: shadow(finger(-8, 92, -52, 76, 15), finger(-6, 104, -46, 94, 15)),
      at: [-8, 98],
      cls: 'blanket-fort-paw',
    },
  ],
  // a hand on its side: the thumb is an ear, the little finger the lower jaw
  dog: [
    {
      box: [-75, -4, 91, 56],
      art: shadow(finger(6, 12, -66, 41, 17)),
      at: [-2, 20],
      cls: 'blanket-fort-jaw',
    },
    {
      box: [-94, -38, 212, 161],
      art:
        shadow(
          'M62 120L48 74C40 60 26 48 12 36C-2 30-16 26-30 22C-48 21-66 21-80 19C-87 18-90 13-88 7C-87 1-82-3-75-4C-60-8-46-14-34-20C-24-26-14-30-4-32C16-34 36-26 50-10C66 8 80 34 92 64L112 120Z'
        ) + gap(-22, -8, 5.2, 14),
    },
    {
      box: [-4, -84, 37, 70],
      art: shadow(finger(12, -22, 21, -76, 16)),
      at: [13, -20],
      cls: 'blanket-fort-ear',
    },
  ],
  // two hands, hooked together by their thumbs
  bird: [
    {
      box: [-1, -38, 106, 96],
      art: shadow(
        finger(26, 12, 40, 50, 13),
        finger(34, 6, 78, 40, 13.5),
        finger(36, -2, 97, 8, 14.5),
        finger(34, -8, 92, -28, 14.5),
        'M4 4C14-14 34-20 44-10C52 0 48 18 36 24C24 28 10 22 4 14Z'
      ),
      at: [6, 8],
      cls: 'blanket-fort-wing',
    },
    {
      box: [-105, -38, 106, 96],
      art: shadow(
        finger(-26, 12, -40, 50, 13),
        finger(-34, 6, -78, 40, 13.5),
        finger(-36, -2, -97, 8, 14.5),
        finger(-34, -8, -92, -28, 14.5),
        'M-4 4C-14-14-34-20-44-10C-52 0-48 18-36 24C-24 28-10 22-4 14Z'
      ),
      at: [-6, 8],
      cls: 'blanket-fort-wing2',
    },
    {
      box: [-18, -41, 51, 71],
      art:
        shadow(
          'M-10 18C-14 4-13-10-9-20C-7-31-1-37 6-35C11-34 14-31 14-28L27-23C28-21 26-20 24-20L13-17C13-6 13 6 10 18C6 27-6 27-10 18Z'
        ) + gap(4, -26, 2.8),
    },
  ],
  // an arm for its neck, and the other hand for its tail
  swan: [
    {
      box: [0, -22, 104, 145],
      art: shadow(
        finger(44, 52, 96, 26, 14),
        finger(42, 46, 88, 2, 14),
        finger(36, 40, 70, -14, 14),
        'M6 120C2 90 10 60 28 42C40 32 54 36 60 48C68 66 72 92 74 120Z'
      ),
      at: [44, 74],
      cls: 'blanket-fort-tail',
    },
    {
      box: [-80, -54, 67, 47],
      art: shadow(finger(-22, -40, -72, -16, 13)),
      at: [-30, -28],
      cls: 'blanket-fort-beak',
    },
    {
      box: [-88, -74, 168, 197],
      art:
        shadow(
          'M30 120C34 92 26 66 12 44C2 28-4 12-2-8C-1-18-3-24-10-26C-16-28-24-27-32-29C-48-31-64-32-76-35C-83-37-84-43-78-45C-64-49-48-53-36-60C-22-70 2-72 16-58C28-46 28-30 27-14C27 4 36 20 48 40C62 64 72 90 74 120Z'
        ) + gap(-14, -48, 4.6),
    },
  ],
  // two hands, heel to heel, their fingertips for teeth
  crocodile: [
    {
      box: [-84, 2, 208, 78],
      art: shadow(
        'M120 24C96 16 70 10 46 8C30 8 14 10 0 14L-8 8L-15 17L-24 11L-31 21L-40 15L-47 25L-56 20L-62 29C-72 32-78 36-78 42C-77 49-68 51-58 50C-34 50-8 52 18 54C46 58 80 66 120 74Z'
      ),
      at: [40, 26],
      cls: 'blanket-fort-lower',
    },
    {
      box: [-93, -45, 217, 77],
      art:
        shadow(
          'M120-28C98-26 80-26 64-28C52-38 36-42 24-36C14-32 8-24-4-22C-22-21-40-22-58-24C-70-29-84-26-87-17C-89-9-83-3-74-2L-64 7L-56-1L-46 9L-39 1L-29 11L-21 3L-11 12L-3 5L10 12C26 14 44 14 62 16C82 18 102 20 120 26Z'
        ) + gap(28, -20, 5.6, -8),
      at: [44, 4],
      cls: 'blanket-fort-upper',
    },
  ],
};

/** A shadow on the quilts: the patches still show through it. */
const loose = (inner) => `<g style="opacity:.86">${inner}</g>`;

const DARK = '#22060f';

/** Legs, each a line `w` thick. */
function legs(d, w) {
  return line(d, DARK, w);
}

const RUNNERS = {
  rabbit: {
    box: [-84, -106, 156, 110],
    run: [
      // stretched out in a leap
      area(
        'M-50-44C-46-60-24-66-2-60C16-56 26-58 34-62C40-72 56-76 66-68C74-62 76-54 70-49C62-44 52-44 46-40C40-28 20-22-4-24C-28-24-52-28-50-44Z',
        DARK
      ) +
        area(finger(42, -64, 2, -86, 12.5) + finger(48, -68, 16, -101, 12.5), DARK) +
        oval(-54, -46, 9, DARK) +
        legs('M-36-36C-48-32-58-24-66-15L-80-12', 10.5) +
        legs('M-28-32C-40-26-50-16-56-8L-70-3', 10.5) +
        legs('M28-34L52-20L64-17M22-32L44-13L56-9', 7.5) +
        gap(58, -61, 3.6),
      // and gathered up for the next one
      area(
        'M-40-34C-42-58-20-76 6-72C20-70 26-68 32-72C38-82 54-86 64-78C72-72 74-64 68-59C60-54 52-54 46-48C42-32 30-20 6-18C-18-16-38-18-40-34Z',
        DARK
      ) +
        area(finger(40, -74, 14, -103, 12.5) + finger(47, -78, 30, -104, 12.5), DARK) +
        oval(-43, -38, 9, DARK) +
        legs('M-22-30C-8-28 4-22 8-12L30-5M-14-26C2-22 14-14 20-6L40-2', 10.5) +
        legs('M24-28L14-10L2-6M32-32L26-12L14-7', 7.5) +
        gap(56, -71, 3.6),
    ],
  },
  dog: {
    box: [-104, -104, 210, 108],
    run: [
      area(
        'M-62-50C-60-64-40-66-16-62C6-60 22-64 36-74C42-88 58-94 72-86C80-82 86-76 98-74C106-72 106-64 98-62C88-60 80-58 74-54C66-46 58-42 50-36C36-24 8-26-16-28C-40-28-64-34-62-50Z',
        DARK
      ) +
        area('M72-60L94-52C99-49 97-45 91-46C82-46 74-48 66-52Z', DARK) + // (it barks)
        area(finger(48, -84, 24, -66, 15), DARK) +
        legs('M-58-54C-72-62-84-76-86-92', 7.5) +
        legs('M-46-42C-62-38-72-28-80-14L-94-12M-38-36C-52-30-60-18-68-6L-82-4', 10) +
        legs('M36-40L64-24L82-22M28-36L54-14L70-11', 9.5) +
        gap(66, -76, 3.6),
      area(
        'M-46-44C-48-64-28-76-6-74C12-72 24-72 36-80C42-94 58-100 72-92C80-88 86-82 98-80C106-78 106-70 98-68C88-66 80-64 74-60C66-52 60-48 52-40C40-26 16-20-8-22C-30-22-46-28-46-44Z',
        DARK
      ) +
        area(finger(48, -90, 30, -66, 15), DARK) +
        legs('M-44-50C-60-54-74-64-80-78', 7.5) +
        legs('M-26-36C-14-30-4-24 0-12L16-5M-34-34C-24-24-14-16-12-6L4-2', 10) +
        legs('M36-34L22-14L8-9M28-32L10-16L-4-12', 9.5) +
        gap(66, -82, 3.6),
    ],
  },
  crocodile: {
    box: [-150, -76, 290, 80],
    run: [
      area(
        'M-146-10C-120-14-104-24-88-38L-82-48L-75-42L-68-53L-60-46L-52-57L-44-49L-35-60L-27-51L-18-61L-10-52L0-60L8-50C20-52 28-60 38-60C46-60 48-52 56-50C80-52 104-60 124-66C134-68 138-60 132-56L124-52L118-57L111-48L105-54L97-44L91-50L83-41L77-46L68-38C60-34 52-32 50-30C64-28 92-26 120-22C130-20 130-12 120-12C92-12 60-12 34-14C0-12-44-12-72-16C-100-16-126-6-146-10Z',
        DARK
      ) +
        legs('M-52-20L-66-4L-54-2M-30-18L-18-4L-6-2M10-18L-4-4L8-2M26-18L40-4L52-2', 9) +
        gap(42, -51, 3.8),
      area(
        'M-146-22C-122-16-104-24-88-36L-82-46L-75-40L-68-51L-60-44L-52-55L-44-47L-35-58L-27-49L-18-59L-10-50L0-58L8-48C20-50 28-58 38-58C46-58 48-50 56-48C80-46 104-46 124-44C136-42 138-32 126-30L118-26L110-31L102-25L94-31L86-25L78-31L70-25L60-29C50-26 44-16 34-14C0-10-44-10-72-14C-100-16-124-10-146-22Z',
        DARK
      ) +
        legs('M-52-20L-40-4L-28-2M-30-18L-44-4L-32-2M10-18L24-4L36-2M26-18L12-4L24-2', 9) +
        gap(42, -49, 3.8),
    ],
  },
  swan: {
    box: [-86, -122, 168, 126],
    run: [
      area(
        'M-66-46C-56-36-46-60-14-58C8-58 22-62 26-78C28-90 24-100 30-110C38-120 54-116 58-106C62-104 70-102 78-98C82-96 80-92 76-92L58-90C48-90 46-82 46-72C46-50 34-26 0-24C-30-22-56-28-66-46Z',
        DARK
      ) +
        area(
          finger(-10, -50, -44, -96, 13) + finger(-4, -52, -22, -104, 13) + finger(-16, -46, -60, -82, 13),
          DARK
        ) +
        area('M56-92L74-84C78-81 75-78 71-79L54-84Z', DARK) + // (it hisses)
        legs('M-14-28L-26-12L-38-10M4-28L18-14L30-3', 5.5) +
        gap(44, -104, 3.2),
      area(
        'M-66-50C-54-36-46-60-14-58C8-58 22-62 26-78C28-90 24-100 30-110C38-120 54-116 58-106C62-104 70-102 78-98C82-96 80-92 76-92L58-90C48-90 46-82 46-72C46-50 34-26 0-24C-30-22-56-28-66-50Z',
        DARK
      ) +
        area(
          finger(-8, -44, -58, -26, 13) + finger(-6, -40, -46, -10, 13) + finger(-10, -48, -64, -42, 13),
          DARK
        ) +
        legs('M-14-28L-4-13L-16-3M4-28L-6-14L6-11', 5.5) +
        gap(44, -104, 3.2),
    ],
  },
};

/** A teddy bear, sitting: 104 wide, 128 tall. */
const TEDDY = (() => {
  const [fur, dark, pale] = ['#b67d4a', '#8c5a31', '#e8c696'];
  /** Both of something: as it is, and the other way round. */
  const both = (inner) => inner + put(inner, 0, 0, -1, 1);
  return (
    both(
      `<g transform="rotate(34 27 -58)">${oval(35, -44, 12, fur, 25) + oval(35, -44, 12, 'url(#blanket-fort-ball)', 25)}</g>` // (an arm)
    ) +
    oval(0, -37, 36, fur, 37) +
    oval(0, -33, 23, pale, 25) +
    oval(0, -37, 36, 'url(#blanket-fort-ball)', 37) +
    // a patch on its tummy
    `<g transform="rotate(-9 7 -26)">${block(-2, -35, 18, 17, 'url(#blanket-fort-gingham)', 2)}${stitches('M0-33.4H14.4V-19.6H0Z', PLUM, 1.1)}</g>` +
    both(
      // a leg, its foot to us
      oval(33, -13, 19, fur, 17) +
        oval(33, -13, 19, 'url(#blanket-fort-ball)', 17) +
        oval(35, -12, 11, pale, 10.5) +
        line('M31-16.4V-15.6M35-18V-17.2M39-16.4V-15.6', dark, 2.2) +
        oval(35, -9.6, 4.4, '#d3a270', 3.6) +
        // an ear
        oval(24, -114, 11.5, fur) +
        oval(24, -114, 11.5, 'url(#blanket-fort-ball)') +
        oval(24, -113, 6.6, pale)
    ) +
    oval(0, -92, 34, fur, 29) +
    oval(0, -92, 34, 'url(#blanket-fort-ball)', 29) +
    oval(0, -82, 15.5, pale, 12) +
    both(
      oval(12.4, -97, 3.7, '#2b1710') + oval(13.6, -98.4, 1.1, '#fff') + oval(22, -85, 4.6, '#e08f8a', 3, 0.5)
    ) +
    area('M-6.4-89.6Q0-93 6.4-89.6Q5.4-83 0-82Q-5.4-83-6.4-89.6Z', '#4a291c') +
    line('M0-82V-78.4M0-78.4Q-4-74.6-8-76.6M0-78.4Q4-74.6 8-76.6', '#4a291c', 1.7) +
    // its bow
    area('M0-63L-19-71Q-22-62-18-54ZM0-63L19-71Q22-62 18-54Z', BERRY) +
    line('M-6-63L-15-66M-6-61L-14-58M6-63L15-66M6-61L14-58', '#7d1f43', 1.4) +
    oval(0, -62.6, 5, '#c94c78')
  );
})();

/** A dinosaur of cloth, looking to the left: 150 wide, 92 tall. */
const DINO = (() => {
  const body =
    'M-58-34C-60-42-68-42-72-46C-78-54-70-64-58-62C-48-61-44-54-38-50C-24-68 12-74 34-54C46-43 56-28 74-28C81-27 81-18 74-17C58-15 46-18 38-23V-5C38 1 20 1 20-5V-16C8-12-10-12-20-16V-5C-20 1-38 1-38-5V-22C-46-24-54-28-58-34Z';
  /** A plate on its back: at (x, y), `q` big, leaning `a` degrees. */
  const plate = (x, y, q, a, colour) =>
    `<g transform="translate(${x} ${y}) rotate(${a}) scale(${q})">${area('M-8 4Q-12-8 0-20Q12-8 8 4Z', colour) + stitches('M-5 2Q-8-7 0-15Q8-7 5 2', '#fff1dd', 0.9, 0.8)}</g>`;
  return (
    plate(-37, -50, 0.62, -34, GOLD) +
    plate(-22, -61, 0.86, -20, '#c94c78') +
    plate(-2, -67, 1.02, -4, GOLD) +
    plate(18, -62, 0.96, 16, '#c94c78') +
    plate(36, -49, 0.76, 36, GOLD) +
    plate(50, -36, 0.5, 38, '#c94c78') +
    area(body, '#5f9382') +
    area('M-36-21C-24-26 22-26 36-22V-5C36-1 22-1 22-5V-17C8-13-10-13-22-17V-5C-22-1-36-1-36-5Z', '#4b7a6c') +
    area(body, 'url(#blanket-fort-ball)') +
    stitches('M-52-38C-34-40 8-46 34-34C44-30 56-24 70-23', '#cfe3cf', 1.1, 0.8) +
    oval(-60, -52, 3.4, '#2b1710') +
    oval(-59, -53.2, 1, '#fff') +
    line('M-70-46Q-64-42-57-44', '#2f5449', 1.5) +
    oval(-52, -45, 4, '#e08f8a', 2.6, 0.5) +
    line('M-34-4V-7M-29-3.4V-6.4M-24-4V-7M24-4V-7M29-3.4V-6.4M34-4V-7', '#cfe3cf', 1.5)
  );
})();

/** A piece of popcorn, about 20 across, its middle at (0, 0). */
const KERNEL =
  oval(-5, 2.6, 5.8, '#e9b869') +
  oval(5, 3.4, 5.6, '#f0c67c') +
  oval(-4.6, -3.8, 6, '#ffeec9') +
  oval(4.4, -4, 6.2, '#fff6dd') +
  oval(0.4, 1.4, 5.6, '#fff2d2') +
  line('M-3 1.6Q0 4 3 1.4', '#d79a48', 1.3);

/** A heap of it, in a bowl with stripes: 112 wide, 78 tall. */
const BOWL = (() => {
  const shape = 'M-52-40H52C52-18 40 0 24 0H-24C-40 0-52-18-52-40Z';
  let h = '';
  const heap = [
    [-34, -46],
    [-14, -50],
    [8, -49],
    [30, -47],
    [-24, -58],
    [-3, -62],
    [19, -59],
    [-12, -70],
    [9, -71],
    [-42, -42],
    [42, -43],
  ];
  heap.forEach(
    ([x, y], i) => (h += `<g transform="translate(${x} ${y}) rotate(${(i * 67) % 360})">${KERNEL}</g>`)
  );
  return (
    h +
    area(shape, '#f1dcc3') +
    area(
      'M-40-40H-26L-17 0H-24C-31 0-37-6-40-14ZM-11-40H11L7 0H-7ZM26-40H40V-14C37-6 31 0 24 0H17Z',
      '#c43f5f'
    ) +
    area(shape, 'url(#blanket-fort-round)') +
    line('M-52-40H52', '#fff3df', 3.4)
  );
})();

/** A mouse, up to its waist, with a piece of popcorn in its paws: 44 wide, 54 tall. */
const MOUSE =
  area('M-15 4C-19-14-12-24 0-24C12-24 19-14 15 4Z', '#a58f92') +
  oval(0, -4, 8, '#e3d2cb', 9) +
  oval(-14, -42, 9, '#a58f92') +
  oval(14, -42, 9, '#a58f92') +
  oval(-14, -41.6, 5.8, '#e9a9a4') +
  oval(14, -41.6, 5.8, '#e9a9a4') +
  oval(0, -30, 14, '#b39c9d', 12) +
  oval(-5, -32, 2.1, '#2b1710') +
  oval(5, -32, 2.1, '#2b1710') +
  oval(-4.4, -32.8, 0.7, '#fff') +
  oval(5.6, -32.8, 0.7, '#fff') +
  oval(0, -26.4, 2, '#d8727c', 1.5) +
  line('M-6-26L-17-28M-6-24.6L-16-23M6-26L17-28M6-24.6L16-23', '#e3d2cb', 0.6) +
  put(KERNEL, 0, -13, 0.72) +
  oval(-6.6, -11, 3.2, '#e9b7ac', 2.6) +
  oval(6.6, -11, 3.2, '#e9b7ac', 2.6);

/** A mug of cocoa with marshmallows: 62 wide, 50 tall. */
const MUG =
  line('M20-34C36-38 38-12 18-14', '#8f2750', 6.4) +
  area('M-23-42H23V-8Q23 0 14 0H-14Q-23 0-23-8Z', BERRY) +
  area(heartAt(0, -20, 8.4), CREAM) +
  area('M-23-42H23V-8Q23 0 14 0H-14Q-23 0-23-8Z', 'url(#blanket-fort-round)') +
  oval(0, -42, 23, '#c94c78', 6) +
  oval(0, -41.6, 19.6, '#5b3020', 4.4) +
  block(-13, -48, 11, 8.4, '#fff1e2', 2.6) +
  block(1, -46.6, 10.6, 8, '#ffe6d8', 2.6) +
  block(-5, -51, 10.4, 8, '#fffaf0', 2.6);

/** A flashlight, pointing up: 42 wide, 104 tall. Its light comes out at (0, -102). */
const FLASHLIGHT =
  block(-13, -64, 26, 64, GOLD, 5) +
  area('M-13-62L-20-86H20L13-62Z', '#d2933a') +
  block(-13, -12, 26, 12, PLUM, 5) +
  line('M-13-20H13M-13-26H13M-13-32H13', '#b67a2c', 1.7) +
  block(-13, -64, 26, 64, 'url(#blanket-fort-round)', 5) +
  area('M-13-62L-20-86H20L13-62Z', 'url(#blanket-fort-round)') +
  block(-22, -100, 44, 15, PLUM, 4) +
  block(-22, -100, 44, 15, 'url(#blanket-fort-round)', 4) +
  block(-4.4, -52, 8.8, 14, PLUM, 4.4) +
  block(-2.6, -50.4, 5.2, 5.6, '#ff86ab', 2.6) +
  oval(0, -100, 20, '#fffbe6', 5);

/** A sock with somebody's foot in it, sole down, seen from the knee: 60 wide, 108 tall. There's a hole in it, or not. */
const sock = (hole) =>
  area(SOCK, CREAM) +
  `<g clip-path="url(#blanket-fort-sock)">${[-82, -64, -46, -28, -10, 8]
    .map((y, i) => line(`M-34 ${y + 4}Q0 ${y - 9} 34 ${y + 1}`, i % 2 ? '#d6953c' : BERRY, 8.6))
    .join('')}${area('M-32-76Q0-90 32-78V-110H-32Z', PLUM)}</g>` +
  (hole
    ? oval(9, -93, 7, '#2a0d1a', 5.6) +
      oval(9.2, -93.8, 5.4, '#e2a184', 4.6) +
      oval(9.6, -96, 2.7, '#f6cdb6', 1.6)
    : '') +
  area(SOCK, 'url(#blanket-fort-round)');

/** A cushion in this cloth, `w` wide and `h` tall, with piping round it and a button. */
const cushion = (cloth, w, h, trim) => {
  const [a, b] = [w / 2, h];
  const d = `M${-a + 4}-5C${-a - 5}${-b * 0.34} ${-a - 5}${-b * 0.68} ${-a + 5}${-b + 4}C${-a * 0.4}${-b - 5} ${a * 0.4}${-b - 5} ${a - 5}${-b + 4}C${a + 5}${-b * 0.68} ${a + 5}${-b * 0.34} ${a - 4}-5C${a * 0.4} 5 ${-a * 0.4} 5 ${-a + 4}-5Z`;
  return (
    area(d, `url(#${cloth})`) +
    area(d, 'url(#blanket-fort-ball)') +
    `<path d="${d}" style="stroke:${trim};stroke-width:3"/>` +
    line(
      `M0${-b * 0.52}L-9${-b * 0.6}M0${-b * 0.52}L10${-b * 0.58}M0${-b * 0.52}L-6${-b * 0.4}M0${-b * 0.52}L8${-b * 0.42}`,
      '#2a0716',
      1.6,
      0.3
    ) +
    oval(0, -b * 0.52, 5, trim) +
    oval(-1.4, -b * 0.52 - 1.4, 1.6, '#fff', 1.6, 0.4)
  );
};

/** A clothes peg, its jaws down: 16 wide, 46 tall, from (0, 0) down. */
const PEG =
  area('M-8 0H-1.6L-.6 46H-6.4L-7.4 24Z', '#d8a868') +
  area('M8 0H1.6L.6 46H6.4L7.4 24Z', '#c08c4c') +
  block(-9, 15, 18, 4.4, '#8b8f96', 2) +
  line('M-8.4 21H8.4', '#5e6269', 1.6);

/** A little bulb on its string, that hangs from (0, 0): the part that's there whether it shines or not. */
const BULB =
  block(-3, -1, 6, 6.4, '#2f1a2c', 1.6) + area('M-3.6 5H3.6C7 11 5 18 0 21C-5 18-7 11-3.6 5Z', '#ffdf9c');

/** Where everything goes, in px: the size of the window, the patches, the quilts, the roof, the floor and the circle of light. */
function fortPlan(W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const fy = H * (wide ? 0.8 : 0.795); // where the floor begins
  const g = M * (wide ? 0.098 : 0.115); // a square of the roof
  // the roof hangs from these places ([x, how far it sags after it])
  const pins = wide
    ? [
        [-0.02 * W, g * 0.95],
        [0.31 * W, g * 0.75],
        [0.66 * W, g * 0.9],
        [1.02 * W, 0],
      ]
    : [
        [-0.05 * W, g * 0.85],
        [0.6 * W, g * 0.5],
        [1.05 * W, 0],
      ];
  /** How far down the roof hangs at x, from where it's pinned. */
  const droop = (x) => {
    const i = Math.max(
      0,
      pins.findLastIndex(([at]) => at <= x)
    );
    if (i >= pins.length - 1) return 0;
    const t = (x - pins[i][0]) / (pins[i + 1][0] - pins[i][0]);
    return pins[i][1] * 4 * t * (1 - t);
  };
  const edge = g * (wide ? 1.35 : 1.4); // where its lower edge is pinned
  const side = W * (wide ? 0.19 : 0.2); // how much of a quilt is seen
  const word = edge + droop(side) + g * 0.2; // where the word on it begins: right under the roof
  const size = Math.min(M * 0.142, (fy - M * (wide ? 0.09 : 0.1) - word) / 6); // a patch of it
  return {
    ...{ W, H, M, wide, fy, g, pins, droop, edge, size, side, word },
    spot: wide ? [W * 0.5, H * 0.475, M * 0.315] : [W * 0.5, H * 0.405, M * 0.36], // the circle: its middle, and how big
  };
}

/** How far a quilt's seams dip at x (its own units): it hangs in folds. */
const dip = (x) => 2.6 * Math.sin(x * 0.075 + 0.9) + 1.3 * Math.sin(x * 0.17 + 2);

/**
 * A patchwork quilt that hangs down, its inner edge at x = 0 and the rest to the left of that, in
 * units (a patch is 40 across): `cols` patches wide and `rows` tall. `word` is sewn on down its first
 * column, from the row `from`. `first`: which of the cloths it begins with.
 */
function quilt(cols, rows, word, from, first, flip) {
  const kinds = [
    'blanket-fort-dots',
    'blanket-fort-moons',
    'blanket-fort-gingham',
    'blanket-fort-stars',
    'blanket-fort-waves',
    'blanket-fort-hearts',
    'blanket-fort-plaid',
    'blanket-fort-flowers',
    'blanket-fort-stripes',
    'blanket-fort-leaves',
  ];
  let patches = '';
  let puffs = '';
  let seams = '';
  let felt = '';
  for (let c = 0; c < cols; c++)
    for (let row = 0; row < rows; row++) {
      const [x0, x1, y] = [-(c + 1) * 40, -c * 40, row * 40];
      const mid = (x0 + x1) / 2;
      /** One side of the patch, from x = a to b at the height h, curved as the quilt hangs. n: how far inside the patch. */
      const seam = (a, b, h) => {
        const [ya, yb] = [h + dip(a), h + dip(b)];
        return `${fx(a)} ${fx(ya)}Q${fx(mid)} ${fx(2 * (h + dip(mid)) - (ya + yb) / 2)} ${fx(b)} ${fx(yb)}`;
      };
      const d = `M${seam(x0, x1, y)}L${seam(x1, x0, y + 40)}Z`;
      const letter = c === 0 && word[row - from];
      const kind = letter
        ? (row - from) % 2
          ? 'blanket-fort-berry'
          : 'blanket-fort-cream'
        : kinds[(first + row * 3 + c * 4 + ((row * c) % 3)) % kinds.length];
      patches += area(d, `url(#${kind})`);
      puffs += area(d, 'url(#blanket-fort-puff)');
      seams += `M${seam(x0 + 3.4, x1 - 3.4, y + 3.4)}L${seam(x1 - 3.4, x0 + 3.4, y + 36.6)}Z`;
      if (letter) {
        const [felt1, thread] = (row - from) % 2 ? [CREAM, BERRY] : ['#b12c59', CREAM];
        const at = FELT[letter];
        felt += put(
          line(at, '#2a0716', 9.6, 0.3) + put(line(at, felt1, 8.2) + stitches(at, thread, 1), 0, -0.9, 1),
          mid,
          y + 20 + dip(mid),
          flip ? -1 : 1,
          1
        );
      }
    }
  const tall = rows * 40;
  // its folds: how wide each is
  let folds = '';
  for (let x = 0, i = 0; x < cols * 40; i++) {
    const w = [31, 38, 27, 42, 34][i % 5];
    folds += block(-x - w, -10, w + 0.3, tall + 20, 'url(#blanket-fort-fold)');
    x += w;
  }
  return (
    patches +
    puffs +
    stitches(seams, '#fff1dd', 0.9, 0.5) +
    felt +
    folds +
    // the band sewn along its edge
    block(-1, -10, 6.4, tall + 20, '#7d2549', 3) +
    block(-1, -10, 6.4, tall + 20, 'url(#blanket-fort-round)', 3) +
    stitches(`M2.2-8V${tall + 8}`, '#f0b6c0', 0.9, 0.7)
  );
}

// The roof is a crocheted blanket. The colours of its squares: [middle, round that, and round that]
const YARNS = [
  [GOLD, '#c43f68', CREAM],
  [CREAM, '#4d8790', '#d8738f'],
  ['#d8738f', GOLD, '#8c4a86'],
  [GOLD, '#8c4a86', '#e0846a'],
  [CREAM, '#c43f68', '#4d8790'],
  ['#c43f68', CREAM, GOLD],
];

/** One square of it, 40 x 40 from (0, 0): rings of yarn on a dark ground. */
const granny = ([middle, inner, outer]) =>
  block(-0.2, -0.2, 40.4, 40.4, '#38162f') +
  `<g style="stroke-dasharray:4.6 1.7">${[
    [17.6, '#4c2141', 3.4],
    [13.2, outer, 5],
    [7.8, inner, 4.6],
  ]
    .map(
      ([q, colour, w]) =>
        `<rect x="${20 - q}" y="${20 - q}" width="${2 * q}" height="${2 * q}" rx="2.6" style="stroke:${colour};stroke-width:${w}"/>`
    )
    .join('')}</g>` +
  flowerAt(20, 20, 2.5, middle, '#38162f');

/** The roof: rows of those squares that sag between its pins, with a crocheted edge, and pegs that hold it up. */
function roof(r, { W, g, pins, droop, edge }) {
  let h = '';
  const rows = 3;
  const x0 = -g * 0.4;
  let under = `M${fx(x0)} ${fx(-g)}`;
  let shells = '';
  for (let i = 0; x0 + i * g < W + g * 0.4; i++) {
    const x = x0 + i * g;
    const [a, b] = [droop(Math.max(x, pins[0][0])), droop(x + g)];
    for (let j = 0; j < rows; j++)
      h += `<g transform="matrix(${fx(g / 40)} ${((b - a) / 40).toFixed(4)} 0 ${fx(g / 40)} ${fx(x)} ${fx(edge - (j + 1) * g + a)})">${granny(YARNS[(i * 2 + j * 3 + ((i * j) % 2)) % YARNS.length])}</g>`;
    under += `L${fx(x)} ${fx(edge + a)}`;
    // (four little shells to a square)
    for (let s = 0; s < 4; s++) {
      const [p, q] = [x + (s * g) / 4, x + ((s + 1) * g) / 4];
      shells += `M${fx(p)} ${fx(edge + a + ((b - a) * s) / 4 - 1)}A${fx(g / 8)} ${fx(g / 7)} 0 0 0 ${fx(q)} ${fx(edge + a + ((b - a) * (s + 1)) / 4 - 1)}Z`;
    }
  }
  h += area(shells, '#e59bab');
  h += `<path d="${shells}" style="stroke:#8f3359;stroke-width:${fx(g * 0.03)}"/>`;
  h += area(`${under}L${fx(W + g)} ${fx(edge)}V${fx(-g)}Z`, 'url(#blanket-fort-under)');
  for (const [x] of pins) {
    // (a peg: at the sides of the window one is seen in part)
    h += put(PEG, Math.min(W - g * 0.24, Math.max(g * 0.24, x)), edge - g * 0.55, g / 52);
  }
  return h;
}

/** The duvet on the floor, stuffed: rows of soft bumps that get bigger toward us. */
function duvet({ W, H, M, fy, wide }) {
  let h = block(0, fy, W, H - fy + 2, '#5e2140');
  const rows = [0.045, 0.062, 0.085, 0.115, 0.15];
  let y = fy - M * 0.012;
  rows.forEach((tall, j) => {
    // a row of bumps, each half a bump along from those behind
    const [w, t] = [M * tall * (wide ? 2.5 : 2.3), M * tall];
    for (let x = -w * (j % 2 ? 0.5 : 0.12); x < W; x += w) {
      const d = `M${fx(x)} ${fx(y + t * 1.7)}V${fx(y + t * 0.45)}Q${fx(x + w * 0.02)} ${fx(y)} ${fx(x + w * 0.5)} ${fx(y)}Q${fx(x + w * 0.98)} ${fx(y)} ${fx(x + w)} ${fx(y + t * 0.45)}V${fx(y + t * 1.7)}Z`;
      h += area(d, 'url(#blanket-fort-duvet)') + area(d, 'url(#blanket-fort-ball)');
    }
    y += t * 0.92;
  });
  return h;
}

/** Where the bulbs of the fairy lights hang: [x, y, which way the string goes there] each, and the string's path. Over the top, and down along both quilts. */
function fairyLights({ W, M, g, pins, droop, edge, side, fy, wide }) {
  const [bulbs, sides] = [[], []];
  let string = '';
  // along the roof: it sags a bit more than that does
  for (let i = 0; i < pins.length - 1; i++) {
    const [a, b] = [Math.max(pins[i][0], 0), Math.min(pins[i + 1][0], W)];
    const n = Math.round((b - a) / (g * 0.62));
    for (let j = 0; j <= n; j++) {
      const x = a + ((b - a) * j) / n;
      const y = edge + g * 0.12 + droop(x) * 1.34 + (i && !j ? 0 : 0);
      string += `${string ? 'L' : 'M'}${fx(x)} ${fx(y)}`;
      if (j && j < n) bulbs.push([x, y]);
    }
  }
  // down each side, in little swings
  for (const s of [0, 1]) {
    const x0 = s ? W - side : side;
    const inward = s ? -1 : 1;
    const y0 = edge + droop(x0) * 1.34 + g * 0.12;
    const n = wide ? 9 : 11;
    const tall = fy - M * 0.16 - y0;
    for (let j = 0; j <= n; j++) {
      const x = x0 + inward * (M * 0.008 + Math.abs(Math.sin((j / n) * Math.PI * 3)) * M * 0.03);
      const y = y0 + (tall * j) / n;
      string += `${j ? 'L' : 'M'}${fx(x)} ${fx(y)}`;
      if (j) sides.push([x, y, s]);
    }
  }
  return { bulbs, sides, string };
}

const TURN = 6.4;

/** One of the hands' birds that has got loose, its wings `a` degrees up. */
const flying = (a) =>
  HANDS.bird
    .map(({ art, at, cls }) =>
      // (a wing, or what's between them)
      at
        ? `<g transform="rotate(${cls === 'blanket-fort-wing' ? -a : a} ${at[0]} ${at[1]})">${art.replaceAll(SHADE, DARK)}</g>`
        : art.replaceAll(SHADE, DARK)
    )
    .join('');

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
function block(x, y, w, h, colour, q = 0, o = 1) {
  return `<rect x="${fx(x)}" y="${fx(y)}" width="${fx(w)}" height="${fx(h)}"${q ? ` rx="${fx(q)}"` : ''} style="fill:${colour}${see('fill', o)}"/>`;
}

/** An oval (a circle if `ry` is left out). o: how strong. */
function oval(x, y, rx, colour, ry = rx, o = 1) {
  return `<ellipse cx="${fx(x)}" cy="${fx(y)}" rx="${fx(rx)}" ry="${fx(ry)}" style="fill:${colour}${see('fill', o)}"/>`;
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
 * A <div> of a scene, as HTML (blanket-fort.css places it absolutely). `cls`: its classes;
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
/** An angle for CSS: 12.345 -> "12.35deg". */
const deg = (d) => `${fx(d)}deg`;
/** An SVG as big as the scene, drawn in its pixels. */
const screen = (inner, cls = 'blanket-fort-full') =>
  `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;
/** SVG drawn in its own units, put at (x, y) and scaled by s (sx, sy to stretch or flip). */
function put(inner, x, y, sx, sy = sx) {
  return `<g transform="translate(${fx(x)} ${fx(y)}) scale(${+sx.toFixed(4)} ${+sy.toFixed(4)})">${inner}</g>`;
}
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
function lin(id, stops, [x1, y1, x2, y2] = [0, 0, 0, 1]) {
  return `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${gradientStops(stops)}</linearGradient>`;
}
/** A round colour gradient for <defs>: its middle at (cx, cy) and its reach r, in parts of the shape. */
function rad(id, stops, cx = 0.5, cy = 0.5, r = 0.5) {
  return `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${gradientStops(stops)}</radialGradient>`;
}
/** The stops of a gradient: [offset, colour, opacity] each. */
function gradientStops(stops) {
  return stops
    .map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}"${a < 1 ? ` stop-opacity="${a}"` : ''}/>`)
    .join('');
}
/**
 * The dark, for a CSS background: `colour` all over a box W x H px that starts `y` px down, but
 * for pools of light. `lights`: [x, y, how far they reach, how bright (0 to 1), and `true` for one
 * with an edge, as a flashlight's has] each. It's a picture of its own, so the browser works it out
 * once: with a mask on the page, it does it again for every frame in which the dark fades or
 * anything moves behind it.
 */
function darkness(W, H, y, colour, alpha, lights) {
  const pools = lights
    .map(
      ([x, ly, q, a, sharp]) =>
        `<circle cx="${fx(x)}" cy="${fx(ly)}" r="${fx(q)}" fill="url(#${sharp ? 's' : 'p'})" fill-opacity="${a}"/>`
    )
    .join('');
  const falls =
    rad('p', [
      [0, '#000'],
      [0.3, '#000', 0.86],
      [0.65, '#000', 0.36],
      [1, '#000', 0],
    ]) +
    rad('s', [
      [0, '#000'],
      [0.88, '#000', 0.92],
      [0.95, '#000', 0.8],
      [1, '#000', 0],
    ]);
  const all = `y="${fx(y)}" width="${fx(W)}" height="${fx(H)}"`;
  return `url('data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${fx(W)}" height="${fx(H)}" viewBox="0 ${fx(y)} ${fx(W)} ${fx(H)}"><defs>${falls}<mask id="m" maskUnits="userSpaceOnUse" x="0" ${all}><rect ${all} fill="#fff"/>${pools}</mask></defs><rect ${all} fill="${colour}" fill-opacity="${alpha}" mask="url(#m)"/></svg>`
  )}') 0 0/100% 100%`;
}
/** An SVG that shows nothing itself: it holds the gradients (and clip paths) a design's other pictures use. */
const defs = (inner) => `<svg style="position:absolute;width:0;height:0"><defs>${inner}</defs></svg>`;

/** A box with the colors and cloths that the drawings in it are made of. */
const painted = (w, h, inside, cls) => box(w, h, defs(PAINT + WOVEN) + inside, cls);
/** A toy `wide` x `tall` units, standing in a box `size` px across. `at`: how far down its feet are. */
const toy = (size, art, wide, tall, cls, at = 0.96) => {
  const k = (size * 0.92) / Math.max(wide, tall);
  return painted(
    size,
    size,
    screen(oval(size / 2, size * at, wide * 0.46 * k, '#2a0716', 6 * k, 0.4)) +
      sprite(cls, 0, 0, size, size, `0 0 ${size} ${size}`, put(art, size / 2, size * at, k))
  );
};

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="blanket-fort ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#a5506f, #6d2a4a)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  {
    id: 'rabbit',
    name: { en: 'Rabbit shadow', es: 'Sombra de conejo' },
    draw: (s) => handShadow(s, 'rabbit'),
  },
  { id: 'dog', name: { en: 'Dog shadow', es: 'Sombra de perro' }, draw: (s) => handShadow(s, 'dog') },
  {
    id: 'chase',
    name: { en: 'Shadow chase', es: 'Persecución de sombras' },
    fills: true,
    wide: true,
    draw: (w, h) => chase(w, h),
  },
  { id: 'teddy', name: { en: 'Teddy bear', es: 'Osito de peluche' }, draw: (s) => teddy(s), win: jump },
  { id: 'popcorn', name: { en: 'Popcorn', es: 'Palomitas' }, draw: (s) => popcorn(s), win: pop },
  {
    id: 'quilt',
    name: { en: 'Patchwork quilt', es: 'Edredón de retazos' },
    fills: true,
    wide: true,
    draw: (w, h) => patchwork(w, h),
  },
  { id: 'bird', name: { en: 'Bird shadow', es: 'Sombra de pájaro' }, draw: (s) => handShadow(s, 'bird') },
  {
    id: 'dino',
    name: { en: 'Cloth dinosaur', es: 'Dinosaurio de tela' },
    draw: (s) => clothDino(s),
    win: jump,
  },
  {
    id: 'lights',
    name: { en: 'Fairy lights', es: 'Lucecitas' },
    fills: true,
    wide: true,
    draw: (w, h) => stringLights(w, h),
  },
  { id: 'swan', name: { en: 'Swan shadow', es: 'Sombra de cisne' }, draw: (s) => handShadow(s, 'swan') },
  {
    id: 'crocodile',
    name: { en: 'Crocodile shadow', es: 'Sombra de cocodrilo' },
    draw: (s) => handShadow(s, 'crocodile'),
  },
  {
    id: 'crochet',
    name: { en: 'Crochet blanket', es: 'Manta de ganchillo' },
    fills: true,
    wide: true,
    draw: (w, h) => crochet(w, h),
  },
  { id: 'cocoa', name: { en: 'Hot cocoa', es: 'Chocolate caliente' }, draw: (s) => cocoa(s) },
  { id: 'socks', name: { en: 'Striped socks', es: 'Calcetines a rayas' }, draw: (s) => socks(s) },
  { id: 'flashlight', name: { en: 'Flashlight', es: 'Linterna' }, draw: (s) => flashlight(s) },
  { id: 'cushion', name: { en: 'Cushion', es: 'Cojín' }, draw: (s) => pillow(s, 'moons') },
];
