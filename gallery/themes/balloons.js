/*! Balloons, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A balloon ride at sunrise, seen from the basket: our own burner roars now and
// then over our heads, seven balloons with animals in them drift by, and below
// lie patchwork fields, a river, woods and a village in the mist.
//
// To use it in a project of your own, copy this file and balloons.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="balloons.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, balloon } from './balloons.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = balloon(320, 1); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, balloon, lightUp, valley, burner, roar, race,
// basket, geese, sandbag.
//
// (Where a style has `--dots` in it, that does nothing by itself. It tells js/slim.js, in Lettersphere's
// repo, what it can make smaller for a phone with little memory.)

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(112), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="balloons balloons-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Balloons: a sunrise seen from the basket of a hot-air balloon: our burner and ropes, balloons
 * rising and sinking all round with animals in them, clouds going by, and the fields far below.
 */
function drawScene(r, W, H) {
  const p = balloonPlan(W, H);
  layout.balloons = p;
  const { M, wide, hz, rim, mouth } = p;
  const sun = (p.sun = [W * (wide ? 0.655 : 0.5), hz - M * (wide ? 0.05 : 0.075)]);
  let h = defs(BALLOON_PAINT);

  // ---- the sky, the sun and the land
  let sky =
    block(0, 0, W, hz + 4, 'url(#balloons-hsky)') +
    oval(sun[0], sun[1], M * 0.95, 'url(#balloons-hdawn)', M * 0.62) +
    oval(sun[0], sun[1], M * 0.062, '#fffbe6');
  sky += land(r, p);
  // light over the fields from the sun
  sky += oval(sun[0], hz, W * 0.75, 'url(#balloons-hdawn)', (H - hz) * 0.55, 0.6);
  h += strip(W, H, sky, 0, H);
  // ---- clouds that drift
  /** One of them, `w` px wide: long and soft. */
  const cloud = (w) => {
    let s = '';
    for (let i = 0; i < 9; i++) {
      const t = i / 8;
      const q = w * (0.05 + 0.1 * Math.sin(t * Math.PI) * between(r, 0.7, 1.2));
      s += ring(w * (0.12 + t * 0.76), w * 0.2 - q * 0.82, q, q * 0.82);
    }
    return area(
      `${s}M${fx(w * 0.12)} ${fx(w * 0.12)}H${fx(w * 0.88)}V${fx(w * 0.2)}H${fx(w * 0.12)}Z`,
      'url(#balloons-hcloud)'
    );
  };
  for (const [x, y, k, secs, late] of wide
    ? [
        [0.02, 0.2, 0.42, 90, 10],
        [0.4, 0.33, 0.3, 120, 60],
        [0.72, 0.16, 0.5, 100, 40],
        [0.2, 0.46, 0.26, 140, 90],
      ]
    : [
        [-0.1, 0.17, 0.6, 90, 10],
        [0.55, 0.28, 0.5, 120, 60],
        [0.05, 0.45, 0.42, 110, 40],
      ]) {
    const w = M * k;
    h += sprite('balloons-hdrifts', x * W, y * H, w, w * 0.24, `0 0 ${fx(w)} ${fx(w * 0.24)}`, cloud(w), {
      '--dx': `${fx(M * 0.16)}px`,
      '--d': `${secs}s`,
      '--delay': `${-late}s`,
    });
  }
  // ---- balloons far off, low over the land
  for (const [x, y, k, a, b, late] of wide
    ? [
        [0.08, 0.5, 0.05, '#f59a86', '#ffe9cf', 3],
        [0.17, 0.41, 0.036, '#8fb6d8', '#fff', 9],
        [0.36, 0.53, 0.042, '#f2c66d', '#fff', 14],
        [0.55, 0.46, 0.034, '#b79ad6', '#ffe9cf', 6],
        [0.64, 0.55, 0.05, '#7fc0a8', '#fff', 1],
        [0.88, 0.5, 0.044, '#f08a9a', '#fff', 11],
      ]
    : [
        [0.07, 0.53, 0.075, '#f59a86', '#ffe9cf', 3],
        [0.24, 0.47, 0.052, '#8fb6d8', '#fff', 9],
        [0.45, 0.545, 0.064, '#f2c66d', '#fff', 14],
        [0.94, 0.5, 0.07, '#7fc0a8', '#fff', 1],
      ]) {
    const u = (M * k) / 100;
    h += sprite(
      'balloons-hfloats',
      x * W - 52 * u,
      y * H - 114 * u,
      104 * u,
      160 * u,
      '-52 -114 104 160',
      farFlyer(a, b),
      { '--dy': `${fx(M * 0.02)}px`, '--turn': '0deg', '--d': `${13 + (late % 5)}s`, '--delay': `${-late}s` }
    );
  }
  // mist in the valley
  for (const [x, y, w, secs, late] of [
    [-0.15, 0.03, 0.9, 40, 5],
    [0.45, 0.11, 0.85, 52, 30],
    [0.1, 0.24, 0.7, 46, 18],
  ])
    h += el('balloons-hmist', {
      left: `${fx(x * W)}px`,
      top: `${fx(hz + (H - hz) * y - M * 0.05)}px`,
      width: `${fx(w * W)}px`,
      height: `${fx(M * 0.12)}px`,
      '--dx': `${fx(M * 0.12)}px`,
      '--d': `${secs}s`,
      '--delay': `${-late}s`,
    });
  h += '<div class="balloons-hfar balloons-full"></div>';

  // ---- the ones near us: [which, x and y of the balloon's mouth, how wide, how late]
  // (Nobody is behind one of our ropes, or behind another balloon: see `ropes`. On a tablet and in a
  // square window they're smaller, as there's less height for them.)
  const fit = wide ? 1 : Math.max(0.56, Math.min(1, H / W / 2.1));
  p.near = (
    wide
      ? [
          [4, 0.605, 0.36, 0.15, 5],
          [6, 0.32, 0.31, 0.13, 2],
          [1, 0.95, 0.38, 0.17, 7],
          [5, 0.075, 0.38, 0.19, 1],
          [3, 0.44, 0.52, 0.22, 11],
          [0, 0.205, 0.62, 0.29, 0],
          [2, 0.8, 0.585, 0.3, 4],
        ]
      : [
          [4, 0.55 + (1 - fit) * 0.36, 0.235 + (1 - fit) * 0.17, 0.17, 5], // (beside the burner there)
          [6, 0.903, 0.335, 0.24, 9],
          [1, 0.56, 0.43, 0.25, 7],
          [0, 0.245, 0.365, 0.36, 0],
          [2, 0.81, 0.62, 0.4, 4],
          [5, 0.2, 0.67, 0.3, 12],
        ]
  ).map(([which, x, y, k, late]) => [which, x, y, k * fit, late]);
  p.near.forEach(([i, x, y, k, late], n) => {
    // (one balloon)
    const u = (M * k) / 100;
    h += el(
      'balloons-hfloats',
      {
        left: `${fx(x * W - 54 * u)}px`,
        top: `${fx(y * H - 114 * u)}px`,
        width: `${fx(108 * u)}px`,
        height: `${fx(162 * u)}px`,
        'transform-origin': '50% 30%',
        '--dy': `${fx(M * (0.012 + k * 0.06))}px`,
        '--turn': deg(n % 2 ? 1.6 : -1.6),
        '--d': `${fx(8 + (n % 4) * 1.7)}s`,
        '--delay': `${-late}s`,
        '--late': `${fx(0.35 + (n % 5) * 0.16)}s`,
      },
      sprite('', 0, 0, 108 * u, 162 * u, '-54 -114 108 162', flyer(i)) +
        // light inside it, from its burner: now and then, and all through the win
        sprite(
          'balloons-hlit',
          0,
          0,
          108 * u,
          118 * u,
          '-54 -114 108 118',
          area(SKIN, 'url(#balloons-hburn)'),
          {
            '--d': `${11 + n * 2.3}s`,
            '--delay': `${-n * 3.7}s`,
          }
        )
    );
  });
  h += '<div class="balloons-hover balloons-full"></div>';
  // geese, on their way in a V
  const goose = M * (wide ? 0.034 : 0.042);
  h += el(
    'balloons-hbirds',
    {
      left: `${fx(-goose * 6)}px`,
      top: `${fx(H * (wide ? 0.24 : 0.3))}px`,
      '--dx': `${fx(W + goose * 13)}px`,
      '--dy': `${fx(-H * 0.09)}px`,
    },
    [
      [4.4, 1.4],
      [3.3, 0.7],
      [3.2, 2.2],
      [2.2, 0],
      [2, 3],
      [1.1, -0.6],
    ]
      // (one goose)
      .map(([x, y], i) =>
        sprite('balloons-hflaps', x * goose, y * goose, goose, goose * 0.6, '-10 -7 20 12', GOOSE, {
          '--delay': `${fx(-i * 0.23)}s`,
        })
      )
      .join('')
  );

  // ---- our own: ropes, burner, mouth and basket
  const { h: wicker, at, t } = ourBasket(p);
  const bk = (p.burnerK = (M * (wide ? 0.26 : 0.3)) / 120);
  const burner = (p.burner = [W / 2, mouth + 26 * bk]);
  // (the burner's frame is tied to the inner ropes)
  const tied = burner[1] + 6 * bk;
  const [x0, x1] = [wide ? 0.3 : 0.2, 0.055].map((x) => W * x);
  const end = x1 + ((x0 - x1) * (at(x1) - tied)) / (at(x1) - mouth);
  const frame = `M${fx(end)} ${fx(tied - 4 * bk)}L${fx(burner[0] - 58 * bk)} ${fx(tied)}M${fx(W - end)} ${fx(tied - 4 * bk)}L${fx(burner[0] + 58 * bk)} ${fx(tied)}`;
  h += stays(
    strip(W, H, line(frame, '#6d7a88', 5 * bk) + line(frame, '#dfe7ec', 1.6 * bk) + ropes(p, at), 0, rim + 4)
  );
  h += strip(W, H, mouthOf(p), 0, mouth * 1.3);
  for (const s of [-1, 1])
    h += sprite(
      'balloons-hjet',
      burner[0] + (s * 15 - 14) * bk,
      burner[1] - 84 * bk,
      28 * bk,
      74 * bk,
      '-14 -72 28 74',
      JET,
      { 'transform-origin': '50% 97%', '--delay': `${s * 0.07}s` }
    );
  h += sprite('', burner[0] - 64 * bk, burner[1] - 22 * bk, 128 * bk, 70 * bk, '-64 -22 128 70', BURNER);
  let front = wicker;
  const sk = M * 0.0026;
  for (const x of wide ? [0.12, 0.3, 0.7, 0.88] : [0.14, 0.86])
    front += put(SANDBAG, x * W, at(x * W) + t * 0.75, sk);
  h += strip(W, H, front, rim - M * 0.07, H + 10);
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. Our burner roars,
 * every balloon lights up like a lantern, and dozens more rise from the fields,
 * near and far.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.balloons-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 1.6);
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
  // The win's pieces come in lots, as some go behind things in the scene. These
  // are the places of the first ones; what's left goes on top of it all.
  const places = ['.balloons-hfar', '.balloons-hover'];
  const layers = drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight).map((lot, i) => {
    // (one lot, in a layer of its own at its place)
    const layer = document.createElement('div');
    layer.className = 'balloons-win';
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

/** The win: our burner roars, light fills the balloons, and more and more of them rise from the fields. */
function drawWin(r, W, H) {
  const p = layout.balloons;
  if (!p) return '';
  const { M, wide, hz, burner, burnerK: bk, sun } = p;
  // ---- behind the near ones: the sun's rays, and balloons that come up, the small far ones first
  const far = Math.hypot(Math.max(sun[0], W - sun[0]), Math.max(sun[1], H - sun[1]));
  let rays = '';
  for (let i = 0; i < 16; i++) {
    const [a, b] = [((i - 0.2) / 16) * Math.PI * 2, ((i + 0.2) / 16) * Math.PI * 2];
    rays += `M0 0L${fx(Math.cos(a) * 100)} ${fx(Math.sin(a) * 100)}L${fx(Math.cos(b) * 100)} ${fx(Math.sin(b) * 100)}Z`;
  }
  let back = sprite(
    'balloons-hrays',
    sun[0] - far,
    sun[1] - far,
    far * 2,
    far * 2,
    '-100 -100 200 200',
    area(rays, 'url(#balloons-hray)'),
    { '--dots': 1 }
  );
  /** One that rises. k: how wide, from the ground at y0 up out of sight. */
  const rises = (k, x, y0, t, secs, art, lit) => {
    const u = (M * k) / 100;
    return el(
      'balloons-hrises',
      {
        left: `${fx(x * W - 54 * u)}px`,
        top: `${fx(y0 - 114 * u)}px`,
        width: `${fx(108 * u)}px`,
        height: `${fx(162 * u)}px`,
        '--up': `${fx(-(y0 + 70 * u) * between(r, 0.72, 1.06))}px`,
        '--dx': `${fx(M * between(r, -0.07, 0.07))}px`,
        '--t': `${fx(t)}s`,
        '--d': `${fx(secs)}s`,
      },
      sprite(
        '',
        0,
        0,
        108 * u,
        162 * u,
        '-54 -114 108 162',
        art + (lit ? area(SKIN, 'url(#balloons-hburn)', 0.8) : '')
      )
    );
  };
  const n = wide ? 22 : 15;
  const TINTS = [
    ['#ff8f7c', '#ffe9cf'],
    ['#7fb8dc', '#fff'],
    ['#f5c25f', '#fff3dd'],
    ['#ab8fd6', '#ffe3ee'],
    ['#6cc0a4', '#fff3dd'],
    ['#ee7f94', '#fff'],
  ];
  for (let i = 0; i < n; i++) {
    const k = between(r, 0.055, 0.1) * (wide ? 0.8 : 1.15);
    back += rises(
      k,
      ((i * 0.618) % 1) * 0.96 + 0.02,
      hz + (H - hz) * between(r, 0.08, 0.3),
      0.1 + (i / n) * 1.5,
      between(r, 2, 2.4),
      farFlyer(...pick(r, TINTS)),
      true
    );
  }
  // ---- in front of them: a few big ones, and bits of light from our burner
  let front = '';
  for (const [i, x, k, t] of wide
    ? [
        [7, 0.36, 0.22, 0.5],
        [0, 0.68, 0.2, 0.9],
        [4, 0.93, 0.24, 1.2],
        [6, 0.05, 0.2, 1.4],
      ]
    : [
        [7, 0.44, 0.27, 0.5],
        [6, 0.86, 0.25, 1],
        [4, 0.14, 0.26, 1.4],
      ])
    front += rises(k, x, H * 1.12, t, 2.5, flyer(i), true);
  let own = '';
  own += el('balloons-hglow', {
    left: `${fx(burner[0] - M * 0.6)}px`,
    top: `${fx(burner[1] - M * 0.62)}px`,
    width: `${fx(M * 1.2)}px`,
    height: `${fx(M * 1.2)}px`,
  });
  for (const s of [-1, 1])
    own += sprite(
      'balloons-hroar',
      burner[0] + (s * 15 - 24) * bk,
      burner[1] - 134 * bk,
      48 * bk,
      124 * bk,
      '-14 -72 28 74',
      JET,
      { 'transform-origin': '50% 97%', '--delay': `${s * 0.06}s` }
    );
  for (let i = 0; i < 26; i++) {
    const s = M * between(r, 0.012, 0.028);
    own += el('balloons-hspark', {
      left: `${fx(burner[0] + between(r, -0.13, 0.13) * M)}px`,
      top: `${fx(burner[1] - between(r, 0, 30) * bk)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--dx': `${fx(between(r, -0.55, 0.55) * W)}px`,
      '--dy': `${fx(H * between(r, 0.3, 0.85))}px`,
      '--d': `${fx(between(r, 1.5, 2.2))}s`,
      '--t': `${fx(0.15 + (i % 13) * 0.12)}s`,
    });
  }
  return [back, front, own];
}

// ---------------- one thing at a time ----------------

/** A balloon with animals in its basket, `size` px tall, drifting. which: 0 to 7 (see FLYERS). (`lightUp` lights it from inside.) */
export function balloon(size, which = 1) {
  const u = (size * 0.9) / 162;
  return painted(
    size,
    size,
    el(
      'balloons-hfloats',
      {
        left: `${fx(size / 2 - 54 * u)}px`,
        top: `${fx(size * 0.05)}px`,
        width: `${fx(108 * u)}px`,
        height: `${fx(162 * u)}px`,
        'transform-origin': '50% 30%',
        '--dy': `${fx(size * 0.02)}px`,
        '--turn': deg(which % 2 ? 2.4 : -2.4),
        '--d': `${4 + (which % 4) * 0.7}s`,
        '--delay': `${-which}s`,
        '--late': '0s',
      },
      sprite('', 0, 0, 108 * u, 162 * u, '-54 -114 108 162', flyer(which)) +
        sprite(
          'balloons-hlit',
          0,
          0,
          108 * u,
          118 * u,
          '-54 -114 108 118',
          area(SKIN, 'url(#balloons-hburn)'),
          { '--d': `${9 + which}s`, '--delay': `${-which * 2}s` }
        )
    )
  );
}

/** The balloon lights up like a lantern: place is the element it was put in. */
export const lightUp = (place) => party(place, '', 'balloons-hover');

/** The land at sunrise from high up, in a box of `w` x `h` px: fields, a river, woods and a village. */
export function valley(w, h) {
  const M = Math.min(w, h) * 1.15;
  const hz = h * 0.3;
  return painted(
    w,
    h,
    screen(
      block(0, 0, w, hz + 4, 'url(#balloons-hsky)') +
        oval(w * 0.5, hz - M * 0.06, M * 0.95, 'url(#balloons-hdawn)', M * 0.62) +
        oval(w * 0.5, hz - M * 0.06, M * 0.062, '#fffbe6') +
        land(seeded(9), { W: w, H: h, M, wide: false, hz }) +
        oval(w * 0.5, hz, w * 0.75, 'url(#balloons-hdawn)', (h - hz) * 0.55, 0.6)
    ),
    'balloons-cut'
  );
}

/** Our own burner, `size` px across, its flames low, and roaring every so often. (`roar` has it roar.) */
export function burner(size) {
  const k = size / 128;
  const [x, y] = [size / 2, size * 0.62];
  const jets = [-1, 1]
    // (a flame over each nozzle)
    .map((s) =>
      sprite('balloons-hjet', x + (s * 15 - 14) * k, y - 84 * k, 28 * k, 74 * k, '-14 -72 28 74', JET, {
        'transform-origin': '50% 97%',
        '--delay': `${s * 0.07}s`,
      })
    )
    .join('');
  return painted(
    size,
    size,
    jets + sprite('', x - 64 * k, y - 22 * k, 128 * k, 70 * k, '-64 -22 128 70', BURNER)
  );
}

/** The burner roars, and sparks fly: place is the element it was put in. */
export function roar(place) {
  const size = place.querySelector('.balloons')?.clientWidth;
  if (!size) return;
  const r = seeded(Math.floor(Math.random() * 1e9));
  const k = size / 128;
  const [x, y] = [size / 2, size * 0.62];
  let h = '';
  for (const s of [-1, 1])
    h += sprite('balloons-hroar', x + (s * 15 - 20) * k, y - 94 * k, 40 * k, 84 * k, '-14 -72 28 74', JET, {
      'transform-origin': '50% 97%',
      '--delay': `${s * 0.06}s`,
    });
  for (let i = 0; i < 16; i++) {
    const q = size * between(r, 0.02, 0.04);
    h += el('balloons-hspark', {
      left: `${fx(x + between(r, -0.13, 0.13) * size)}px`,
      top: `${fx(y - between(r, 20, 60) * k)}px`,
      width: `${fx(q)}px`,
      height: `${fx(q)}px`,
      '--dx': `${fx(between(r, -0.45, 0.45) * size)}px`,
      '--dy': `${fx(size * between(r, 0.2, 0.5))}px`,
      '--d': `${fx(between(r, 1.5, 2.2))}s`,
      '--t': `${fx(0.05 + (i % 8) * 0.17)}s`,
    });
  }
  party(place, h);
}

/** Balloons that rise one after the other, over and over, in a box of `w` x `h` px. */
export function race(w, h) {
  const r = seeded(6);
  let html = screen(block(0, 0, w, h, 'url(#balloons-hsky)'));
  const n = Math.max(6, Math.round(w / 48));
  for (let i = 0; i < n; i++) {
    const u = (h * between(r, 0.24, 0.42)) / 162;
    const secs = between(r, 9, 13);
    html += el(
      'balloons-climbs',
      {
        left: `${fx(((i * 0.618) % 1) * (w - 100 * u))}px`,
        top: `${fx(h)}px`,
        width: `${fx(108 * u)}px`,
        height: `${fx(162 * u)}px`,
        '--up': `${fx(-h - 170 * u)}px`,
        '--dx': `${fx(between(r, -0.05, 0.05) * w)}px`,
        '--d': `${fx(secs)}s`,
        '--delay': `${fx(-secs * ((i + between(r, 0, 0.6)) / n))}s`,
      },
      `<svg class="balloons-whole" viewBox="-54 -114 108 162">${flyer(i)}</svg>`
    );
  }
  return painted(w, h, html, 'balloons-cut');
}

/** The basket with a fox and a rabbit, `size` px across, close by, its sandbags swinging. */
export function basket(size) {
  const k = size / 40;
  const [x, y] = [size / 2, size * 0.5];
  const bag = size * 0.0075;
  return painted(
    size,
    size,
    screen(
      line(
        `M${fx(x - 11 * k)} ${fx(y)}L${fx(x - 8 * k)} -9M${fx(x + 11 * k)} ${fx(y)}L${fx(x + 8 * k)} -9`,
        '#7a5a4a',
        size * 0.016
      ) +
        put(guest('fox'), x - 5.6 * k, y - 3.5 * k, 0.98 * k) +
        put(guest('rabbit'), x + 5.6 * k, y - 3.5 * k, 0.98 * k) +
        put(BASKET, x, y, k)
    ) +
      [-1, 1]
        // (a sandbag at each side)
        .map((s) =>
          sprite(
            'balloons-swings',
            x + s * 11.4 * k - 14 * bag,
            y + 3 * k - 9 * bag,
            28 * bag,
            46 * bag,
            '-14 -9 28 46',
            SANDBAG,
            { 'transform-origin': '50% 0', '--delay': `${s * 0.6}s` }
          )
        )
        .join(''),
    'balloons-cut'
  );
}

/** Six geese on their way in a V, `size` px across, their wings beating. */
export function geese(size) {
  const k = size / 6;
  return painted(
    size,
    size,
    el(
      'balloons-glides',
      {},
      [
        [4.4, 2.8],
        [3.3, 2.05],
        [3.2, 3.6],
        [2.2, 1.3],
        [2, 4.4],
        [1.1, 0.6],
      ]
        // (one goose)
        .map(([x, y], i) =>
          sprite('balloons-hflaps', (x - 0.75) * k, y * k, k * 1.25, k * 0.75, '-10 -7 20 12', GOOSE, {
            '--delay': `${fx(-i * 0.23)}s`,
          })
        )
        .join('')
    )
  );
}

/** A sandbag, `size` px tall, swinging. */
export const sandbag = (size) =>
  painted(
    size,
    size,
    sprite('balloons-swings', 0, 0, size, size, '-23 -9 46 46', SANDBAG, {
      'transform-origin': '50% 0',
      '--delay': '0s',
    })
  );

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

const GORES = 12;

/** Where the edge of a panel is, `u` from -1 (left) to 1, at a height on the balloon (y from -112 to 0): its x. */
function gore(u, y) {
  // half as wide as the balloon is there
  const t = (y + 112) / 112; // 0 at the top, 1 at the mouth
  const half =
    t < 0.43
      ? 50 * Math.sqrt(Math.max(0, 1 - ((0.43 - t) / 0.43) ** 2))
      : 11 + 39 * Math.max(0, Math.cos(((t - 0.43) / 0.57) * Math.PI * 0.5)) ** 1.12;
  return half * Math.sin(u * Math.PI * 0.5);
}

// The heights at which its edges are worked out: close together at the top, where it's nearly flat (with
// even steps it had corners there)
const STEPS = [
  ...Array.from({ length: 13 }, (_, i) => -112 + 48.16 * (1 - Math.cos((i / 13) * Math.PI * 0.5))),
  ...Array.from({ length: 17 }, (_, i) => -64 + i * 4),
];

/** How much lower the middle of a line round the balloon is than its ends: it's round, so those above its middle curve up and those below curve down. */
function sag(y) {
  const t = (y + 112) / 112;
  return -6.5 * Math.cos(Math.min(1, t / 0.86) * Math.PI) * Math.sin(t * Math.PI);
}

/** A place on the balloon, `u` across (see gore) and y down, as it's seen. */
function onSkin(u, y) {
  return `${fx(gore(u, y))} ${fx(y + sag(y) * Math.cos(u * Math.PI * 0.5))}`;
}

/** A panel from u = a to b between two heights, as path data. */
function panel(a, b, y0 = -112, y1 = 0) {
  const down = [y0, ...STEPS.filter((y) => y > y0 && y < y1), y1];
  const n = Math.ceil((b - a) / 0.17); // (its top and bottom are curved too)
  const over = Array.from({ length: n - 1 }, (_, i) => a + ((i + 1) / n) * (b - a));
  return `M${[
    ...down.map((y) => onSkin(a, y)),
    ...over.map((u) => onSkin(u, y1)),
    ...down.toReversed().map((y) => onSkin(b, y)),
    ...over.toReversed().map((u) => onSkin(u, y0)),
  ].join('L')}Z`;
}

// Its outline, 100 wide and 112 tall: the top at y = -112, the mouth at y = 0.
const SKIN = panel(-1, 1);

/** The patterns that a balloon can have: each says what goes over its first colour, from its other colours. */
const PATTERNS = {
  /** Every other panel in another colour. */
  stripes: ([, b, c]) =>
    Array.from({ length: GORES }, (_, i) => {
      // (one panel)
      const [u0, u1] = [-1 + (i * 2) / GORES, -1 + ((i + 1) * 2) / GORES];
      return i % 2 ? area(panel(u0, u1), i % 4 === 1 ? b : c) : '';
    }).join(''),
  /** Bands across it, with a zigzag in the middle one. */
  zigzag: ([, b, c]) => {
    let zig = '';
    for (let i = 0; i < GORES; i++) {
      const [u0, u1] = [-1 + (i * 2) / GORES, -1 + ((i + 1) * 2) / GORES];
      const mid = (u0 + u1) / 2;
      zig += `M${onSkin(u0, -54)}L${onSkin(mid, -72)}L${onSkin(u1, -54)}L${onSkin(u1, -44)}L${onSkin(mid, -62)}L${onSkin(u0, -44)}Z`;
    }
    return area(panel(-1, 1, -90, -80), c) + area(panel(-1, 1, -34, -26), c) + area(zig, b);
  },
  /** Squares, each row a step on from the one above: a rainbow going round. */
  steps: (colours) => {
    let h = '';
    for (let j = 0; j < 8; j++)
      for (let i = 0; i < GORES; i++) {
        const colour = colours[(i + j) % colours.length];
        if (colour !== colours[0])
          h += area(
            panel(-1 + (i * 2) / GORES, -1 + ((i + 1) * 2) / GORES, -112 + j * 14, -98 + j * 14),
            colour
          );
      }
    return h;
  },
  /** A big sun on it. */
  sun: ([, b, c]) => {
    let rays = '';
    for (let i = 0; i < 16; i++) {
      const [a, w] = [(i / 16) * Math.PI * 2, i % 2 ? 0.1 : 0.14];
      const long = i % 2 ? 27 : 33;
      rays += `M${fx(Math.cos(a - w) * 17)} ${fx(-64 + Math.sin(a - w) * 17)}L${fx(Math.cos(a) * long)} ${fx(-64 + Math.sin(a) * long)}L${fx(Math.cos(a + w) * 17)} ${fx(-64 + Math.sin(a + w) * 17)}Z`;
    }
    return (
      area(panel(-1, 1, -22, 0), c) + area(rays, b) + oval(0, -64, 15, b) + oval(0, -64, 11.5, c, 11.5, 0.55)
    );
  },
  /** Stars, here and there. */
  stars: ([, b, c]) =>
    area(panel(-1, 1, -28, -20), c) +
    [
      [-26, -70, 8],
      [2, -52, 10],
      [27, -74, 8.5],
      [0, -90, 7.5],
      [-22, -44, 6],
      [24, -46, 6],
    ]
      // (one star)
      .map(([x, y, q]) =>
        put(
          area(
            'M0-10L2.900-3.400L10-3.100L4.500 1.500L6.200 8.500L0 4.700L-6.200 8.500L-4.500 1.500L-10-3.100L-2.900-3.400Z',
            b
          ),
          x,
          y,
          q / 10
        )
      )
      .join(''),
  /** A heart. */
  heart: ([, b, c]) =>
    area(panel(-1, 1, -20, 0), c) +
    area(panel(-1, 1, -104, -96), c) +
    area('M0-40C-10-50-28-58-28-72C-28-88-6-90 0-76C6-90 28-88 28-72C28-58 10-50 0-40Z', b) +
    area('M-21-72C-21-79-15-82-11-80', b),
};

/** A balloon's skin in some colours (the first one all over it) and a pattern. */
const skin = (pattern, colours) =>
  area(SKIN, colours[0]) +
  PATTERNS[pattern](colours) +
  // the seams, and its shape: light from the right, where the sun comes up
  line(
    Array.from({ length: GORES - 1 }, (_, i) => {
      // (one seam)
      const u = -1 + ((i + 1) * 2) / GORES;
      return `M${STEPS.map((y) => onSkin(u, y)).join('L')}`;
    }).join(''),
    '#5a2d4a',
    0.5,
    0.22
  ) +
  area(SKIN, 'url(#balloons-hshade)') +
  area(SKIN, 'url(#balloons-hlight)') +
  area('M-11 0Q0 3.500 11 0L9.500 5Q0 8 -9.500 5Z', mix(colours[1], '#5a2d4a', 0.2));

// Who flies in which: the pattern, the colours, and who's in the basket.
const FLYERS = [
  ['stripes', ['#ff7f66', '#fff3dd', '#ffc65c'], ['fox', 'rabbit']],
  ['steps', ['#f9655b', '#ff9a4d', '#ffd05c', '#6cc6a4', '#4fa8d8', '#9a7fd6'], ['bear']],
  ['sun', ['#3fa9c9', '#ffd05c', '#ff8a5c'], ['lion', 'mouse']],
  ['zigzag', ['#fff3dd', '#e8596b', '#3f9fb5'], ['panda']],
  ['stars', ['#7d6bc9', '#ffe08a', '#ff9ab5'], ['raccoon', 'cat']],
  ['heart', ['#ffd3cf', '#ef5b70', '#fff3dd'], ['pig', 'sheep']],
  ['stripes', ['#35a79c', '#ffe3a1', '#fff3dd'], ['frog', 'koala']],
  ['zigzag', ['#ffc65c', '#ff7352', '#fff3dd'], ['dog', 'cow']],
];

/** A wicker basket, 26 wide and 17 tall with the middle of its rim at (0, 0). */
const BASKET =
  area('M-13 0H13L11 15Q11 17 9 17H-9Q-11 17-11 15Z', '#c98a4b') +
  area('M4 0H13L11 15Q11 17 9 17H3Q6 8 4 0Z', '#8f5527', 0.45) +
  line('M-12 4.500H12M-11.600 8.500H11.600M-11.200 12.500H11.200', '#9a5f2f', 0.9) +
  line('M-9 1L-8 16M-4.500 1L-4 16M0 1V16M4.500 1L4 16M9 1L8 16', '#e6b678', 0.8) +
  line('M-13 0H13', '#7a431f', 3) +
  line('M-13-.7H12', '#e6b678', 0.9);

/** Balloon number `i` with its basket and whoever's in it, 100 wide with the mouth of the balloon at (0, 0) and the basket's bottom at y = 45. */
function flyer(i) {
  const [pattern, colours, who] = FLYERS[i % FLYERS.length];
  return (
    line('M-10 3L-11 27M10 3L11 27M-4 5L-5 27M4 5L5 27', '#7a5a4a', 0.7) +
    who.map((name, j) => put(guest(name), who.length === 1 ? 0 : j ? 5.6 : -5.6, 24.5, 0.98)).join('') +
    put(BASKET, 0, 28, 1) +
    skin(pattern, colours)
  );
}

/** One that's far off: only its shape and a few stripes, 100 wide on (0, 0). */
const farFlyer = (a, b) =>
  area(SKIN, a) +
  area(panel(-0.72, -0.36) + panel(0, 0.3) + panel(0.6, 0.84), b) +
  area(SKIN, 'url(#balloons-hshade)') +
  line('M-9 2L-9 28M9 2L9 28', '#8a6a6a', 1.2) +
  area('M-12 27H12L10 43H-10Z', '#b0774a');

const FIELDS = [
  '#a9cf6b',
  '#8fbf5f',
  '#d8d36a',
  '#e9c867',
  '#bfd983',
  '#7fb36a',
  '#f0dc92',
  '#c9a86a',
  '#9ccc88',
  '#dbe39a',
];

/** A tiny tree seen from above and from the side, 10 across on (0, 0), with its shadow. */
const treeDot = (x, y, s, c) =>
  oval(x - s * 0.5, y + s * 0.25, s * 0.75, '#3b5a3e', s * 0.28, 0.3) +
  oval(x, y - s * 0.4, s * 0.6, c, s * 0.62) +
  oval(x + s * 0.18, y - s * 0.58, s * 0.3, '#d9f0a0', s * 0.28, 0.55);

/** A house of the village, 31 wide with its front (18 wide) on (0, 0), seen a little from the right. */
const HOUSE = (roof) =>
  oval(-1, 0.6, 15, '#3b5a3e', 3, 0.28) +
  area('M-9 0V-9L0-15L9-9V0Z', '#fff6e4') +
  area('M9 0V-9L0-15L12-16L19-10V0Z', '#e6d3bd') +
  area('M0-17L12-18L21-9.500L18-8.800L10.500-9.500Z', roof) +
  area('M-11-8L0-17L10.800-8.200L9.200-7L0-14.600L-9.500-7Z', mix(roof, '#7a2f2a', 0.18)) +
  block(-4, -7, 4.4, 7, '#8f6a52') +
  block(2.6, -6.4, 3.4, 3.4, '#9db9c4') +
  block(12, -6, 3.4, 3.4, '#8aa3ad');

/** Its church, 46 wide and 62 tall: a tower with a clock and a pointed roof, and the nave to the right of it. */
const CHURCH =
  oval(-1, 0.8, 25, '#3b5a3e', 4, 0.28) +
  area('M-8 0V-15H24V0Z', '#f3e3cb') +
  area('M-10-14L-4-25H20L27-14Z', '#d8604a') +
  area('M-10-14L-9.200-15.500H26L27-14Z', '#a8453a', 0.7) +
  ['M-1 0', 'M8 0', 'M17 0']
    .map((at) => area(`${at}m-1.800-4V-9.200a1.800 1.800 0 0 1 3.600 0V-4Z`, '#8aa3ad'))
    .join('') +
  area('M-21 0V-34H-7V0Z', '#fffaf0') +
  area('M-10.500 0V-34H-7V0Z', '#e6d3bd') +
  area('M-23-33L-14-58L-5-33Z', '#5f7fa6') +
  area('M-14-58L-5-33H-10.500Z', '#48648a') +
  line('M-14-58V-62', '#48648a', 1.2) +
  oval(-14.6, -26.5, 3, '#48648a') +
  oval(-14.6, -26.5, 2.2, '#fffaf0') +
  line('M-14.600-26.500V-28M-14.600-26.500H-13.500', '#48648a', 0.5) +
  area('M-17.500 0V-7.500a2.900 2.900 0 0 1 5.800 0V0Z', '#8f6a52') +
  area('M-16-14.500V-18.200a1.400 1.400 0 0 1 2.800 0V-14.500Z', '#8aa3ad');

/**
 * The land: hills far off, fields with rows in them, a river and a village. hz: how far down the horizon is.
 * A place on the ground is [across, ahead]: at `ahead` = 1 a unit across is the window's shorter side.
 */
function land(r, { W, H, M, wide, hz }) {
  /** A place on the ground in px. */
  const ground = (x, z) => [W / 2 + (x * M) / z, hz + ((H - hz) * 0.92) / z];
  let h = '';
  // the farthest land, blue with distance
  for (const [up, colour, step] of [
    [0.085, '#b9c3dc', 0.34],
    [0.055, '#a7bfcb', 0.27],
    [0.03, '#9cc3ae', 0.22],
  ]) {
    let d = `M-9 ${fx(hz + 4)}`;
    for (let x = -M * step * r(); x <= W + M * step; x += M * step)
      d += `Q${fx(x + M * step * 0.5)} ${fx(hz - M * up * between(r, 0.55, 1.3))} ${fx(x + M * step)} ${fx(hz - M * up * between(r, 0.12, 0.45))}`;
    h += area(`${d}V${fx(hz + 6)}Z`, colour);
  }
  h += block(0, hz, W, H - hz, '#cfe0bb');
  // fields: a crooked grid, each with its own colour, and some with rows
  const rows = [44, 27, 18, 13, 9.5, 6.6, 4.9, 3.75, 2.95, 2.35, 1.9, 1.55, 1.27, 1.04, 0.84];
  /** The river's middle at `z`. */
  const river = (z) => 0.2 * Math.sin(z * 1.05 + 0.7) * z ** 0.75 + 0.1 * z - 0.13;
  const grid = rows.map((z, j) => {
    // the corners along one of the grid's lines
    const step = 0.42 * Math.max(1, z / 11); // (the farthest fields are put together)
    const n = Math.ceil(((W / 2 / M) * z) / step) + 2;
    // (the corners along this line)
    return Array.from({ length: n * 2 + 1 }, (_, i) => [
      (i - n) * step + between(r, -0.08, 0.08) + (j % 2) * 0.1,
      z * between(r, 0.96, 1.04),
      i - n,
    ]);
  });
  let hedges = '';
  for (let j = 0; j + 1 < rows.length; j++) {
    const [a, b] = [grid[j], grid[j + 1]];
    /** The corner number `i` of one of the lines, if it has it. */
    const find = (list, i) => list.find((at) => at[2] === i);
    for (const [, , i] of b) {
      const corners = [find(a, i), find(a, i + 1), find(b, i + 1), find(b, i)];
      if (corners.some((c) => !c)) continue;
      const pts = corners.map(([x, z]) => ground(x, z));
      // (paler with distance)
      const colour = mix(pick(r, FIELDS), '#cfe0bb', Math.min(0.75, Math.max(0, rows[j] - 4) / 26));
      h += poly(pts, `fill:${colour}`);
      const [p0, p1, p2, p3] = pts;
      const kind = r();
      if (kind < 0.62 && rows[j] < 10) {
        // rows, one way or the other
        const n = 5 + Math.floor(r() * 4);
        let d = '';
        for (let k = 1; k < n; k++) {
          const t = k / n;
          const [q0, q1, q2, q3] = kind < 0.32 ? [p0, p1, p3, p2] : [p0, p3, p1, p2];
          d += `M${fx(q0[0] + (q1[0] - q0[0]) * t)} ${fx(q0[1] + (q1[1] - q0[1]) * t)}L${fx(q2[0] + (q3[0] - q2[0]) * t)} ${fx(q2[1] + (q3[1] - q2[1]) * t)}`;
        }
        h += line(
          d,
          mix(colour, kind < 0.2 ? '#fff3c4' : '#5f8a45', 0.42),
          Math.max(0.7, (M * 0.0075) / rows[j + 1]),
          0.75
        );
      }
      if (rows[j] < 14)
        hedges += `M${fx(p3[0])} ${fx(p3[1])}L${fx(p2[0])} ${fx(p2[1])}M${fx(p1[0])} ${fx(p1[1])}L${fx(p2[0])} ${fx(p2[1])}`;
    }
  }
  h += line(hedges, '#6a9a58', M * 0.0028, 0.75);
  // a road, and the river with the sky in it
  /** A winding strip along the ground, `w` wide, as corners. */
  const winding = (mid, w, z0, z1) => {
    const zs = Array.from({ length: 160 }, (_, i) => 1 / (1 / z0 + ((1 / z1 - 1 / z0) * i) / 159));
    return [...zs.map((z) => ground(mid(z) - w, z)), ...zs.map((z) => ground(mid(z) + w, z)).reverse()];
  };
  /** The road's middle at `z`. */
  const road = (z) => -0.42 - 0.13 * z + 0.12 * Math.sin(z * 1.7);
  h += poly(winding(road, 0.02, 24, 0.8), 'fill:#f4e2bd');
  h +=
    poly(winding(river, 0.088, 26, 0.78), 'fill:#6a9a58') +
    poly(winding(river, 0.072, 26, 0.78), 'fill:url(#balloons-hriver)');
  // ---- what stands on it: [how far off, drawing] of each, for those farther off to go behind the nearer ones
  const standing = [];
  // the village, with a church at the back of its square
  const [vx, vz] = wide ? [0.97, 2.65] : [0.56, 2.6];
  const front = wide ? 0.6 : 0.28; // (how much nearer its front row is: a wide window sees it flatter)
  /** Something of the village at (x, z) from its middle, with its shadow. */
  const build = (art, x, z) => {
    const [a, b] = ground(vx + x, vz + z);
    standing.push([vz + z, put(art, a, b, (M * 0.0044) / (vz + z))]);
  };
  build(CHURCH, 0.02, 0.34);
  [
    [-0.385, 0.1],
    [-0.225, 0.2],
    [0.2, 0.2],
    [0.38, 0.06],
    [-0.27, 0.06 - front],
    [-0.08, -front - 0.02],
    [0.12, 0.02 - front],
    [0.31, -front],
  ].forEach(([x, z], i) => build(HOUSE(i % 3 ? '#e0694f' : '#c9553f'), x, z));
  // trees: along the river, in small woods, and by themselves, but never on the road, in the water or on a house
  /** Is there room for a tree at (x, z)? All of it is looked at, from its foot up to its top. */
  const free = (x, z) => {
    if (Math.abs(x - vx) < 0.5 && z - vz > -front - 0.14 && z - vz < 0.62) return false;
    const [a, b] = ground(x, z);
    const s = (M * 0.036) / z;
    return [0, 0.5, 1].every((up) => {
      // (how far off the ground is that's seen behind this part of it, and what's there)
      const far = ((H - hz) * 0.92) / Math.max(1, b - up * s - hz);
      return [
        [road, 0.024],
        [river, 0.09],
      ].every(([mid, w]) => Math.abs(a - ground(mid(far), far)[0]) > (w * M) / far + s * 0.64);
    });
  };
  /** One more tree, if there's room. */
  const plant = (x, z) => {
    if (!free(x, z)) return;
    const [a, b] = ground(x, z);
    standing.push([z, treeDot(a, b, (M * 0.036) / z, pick(r, ['#5f9a52', '#4f8a4c', '#76ab58', '#6ba35f']))]);
  };
  for (let i = 0; i < (wide ? 230 : 145); i++) {
    const z = 0.95 / (0.1 + r() ** 1.3 * 0.9);
    const by = r();
    const x =
      by < 0.35
        ? river(z) + (r() < 0.5 ? -1 : 1) * between(r, 0.115, 0.17)
        : between(r, -1, 1) * (W / M) * 0.56 * z;
    plant(x, z);
    if (by > 0.86) for (let k = 0; k < 6; k++) plant(x + between(r, -0.09, 0.09), z * between(r, 0.98, 1.03));
  }
  h += standing
    .sort((a, b) => b[0] - a[0])
    .map(([, art]) => art)
    .join('');
  return h;
}

/** The basket's rim and wicker across the bottom, the uprights, the burner, and the mouth of the balloon over our heads. */
function ourBasket(p) {
  const { W, H, M, rim } = p;
  let h = '';
  const deep = H - rim + 20;
  /** How far down the rim is at x: it's nearest in the middle. */
  const at = (x) => rim + (1 - (1 - Math.abs((x - W / 2) / (W / 2)) ** 2)) * -M * 0.028;
  const edge = Array.from({ length: 21 }, (_, i) => [(W * i) / 20, at((W * i) / 20)]);
  const top = edge.map(([x, y]) => `${fx(x)} ${fx(y)}`).join('L');
  h += area(`M${top}L${W} ${fx(rim + deep)}L0 ${fx(rim + deep)}Z`, '#a86a35');
  // the weave: short bars that go over and under
  const bar = M * 0.05;
  let light = '';
  let dark = '';
  for (let j = 0; j * bar * 0.42 < deep; j++)
    for (let i = -1; i * bar < W + bar; i++) {
      const x = i * bar + (j % 2 ? bar / 2 : 0);
      const y = at(x + bar / 2) + M * 0.03 + j * bar * 0.42;
      light += `M${fx(x + bar * 0.06)} ${fx(y)}q${fx(bar * 0.44)} ${fx(-bar * 0.2)} ${fx(bar * 0.88)} 0v${fx(bar * 0.3)}q${fx(-bar * 0.44)} ${fx(-bar * 0.2)} ${fx(-bar * 0.88)} 0Z`;
      dark += `M${fx(x + bar * 0.06)} ${fx(y + bar * 0.21)}q${fx(bar * 0.44)} ${fx(-bar * 0.2)} ${fx(bar * 0.88)} 0v${fx(bar * 0.09)}q${fx(-bar * 0.44)} ${fx(-bar * 0.2)} ${fx(-bar * 0.88)} 0Z`;
    }
  h += area(light, '#d9a263') + area(dark, '#8a5128', 0.75);
  h += block(0, rim - M * 0.03, W, deep + M * 0.03, 'url(#balloons-hbasket)');
  // the rim, padded with leather and stitched
  const t = M * 0.052;
  h +=
    line(`M-20 ${fx(at(0))}L${top}L${W + 20} ${fx(at(W))}`, '#5f3018', t * 1.12) +
    line(`M-20 ${fx(at(0))}L${top}L${W + 20} ${fx(at(W))}`, '#8f4d28', t);
  h += line(
    `M-20 ${fx(at(0) - t * 0.24)}L${edge.map(([x, y]) => `${fx(x)} ${fx(y - t * 0.24)}`).join('L')}L${W + 20} ${fx(at(W) - t * 0.24)}`,
    '#c9814c',
    t * 0.2,
    0.9
  );
  let stitches = '';
  for (let x = M * 0.02; x < W; x += M * 0.036)
    stitches += `M${fx(x)} ${fx(at(x) + t * 0.26)}h${fx(M * 0.018)}`;
  h += line(stitches, '#f3d3a3', M * 0.0042, 0.95);
  return { h, at, t };
}

/** Ropes from the basket's corners up to the balloon's mouth, with a sleeve of leather at the bottom. */
function ropes(p, at) {
  const { W, H, M, wide, mouth } = p;
  let h = '';
  for (const s of [-1, 1])
    for (const [x0, x1, w] of [
      [0.055, wide ? 0.3 : 0.2, 0.0165],
      [wide ? 0.02 : -0.05, wide ? 0.2 : 0.09, 0.012],
    ]) {
      const [a, b] = [s < 0 ? W * x0 : W * (1 - x0), s < 0 ? W * x1 : W * (1 - x1)];
      const y0 = at(a);
      const d = `M${fx(a)} ${fx(y0)}L${fx(b)} ${fx(mouth)}`;
      h += line(d, '#8a6844', M * w) + line(d, '#d9b98a', M * w * 0.66);
      // its twist
      const n = Math.round((y0 - mouth) / (M * w * 1.3));
      let twist = '';
      for (let i = 0; i < n; i++) {
        const t = i / n;
        const [x, y] = [a + (b - a) * t, y0 + (mouth - y0) * t];
        twist += `M${fx(x - M * w * 0.36)} ${fx(y)}l${fx(M * w * 0.72)} ${fx(-M * w * 0.6)}`;
      }
      h += line(twist, '#8a6844', M * w * 0.14, 0.8);
      const [c, e] = [a + (b - a) * 0.09, y0 + (mouth - y0) * 0.09];
      h +=
        line(`M${fx(a)} ${fx(y0)}L${fx(c)} ${fx(e)}`, '#5f3018', M * w * 1.5) +
        line(`M${fx(a)} ${fx(y0)}L${fx(c)} ${fx(e)}`, '#a65c33', M * w * 1.15);
    }
  return h;
}

/** The mouth of our balloon at the top of the window, seen from below: its skirt in colours, with scallops. */
function mouthOf({ W, M, mouth }) {
  const COLOURS = ['#ff7f66', '#fff3dd', '#ffc65c', '#fff3dd', '#4fb3c4', '#fff3dd'];
  const n = 14;
  let h = '';
  for (let i = -1; i <= n; i++) {
    // it's an arch, lower at the sides
    const [x0, x1] = [(W * i) / n, (W * (i + 1)) / n];
    /** How far down it comes at x. */
    const low = (x) => mouth * (0.62 + 0.5 * Math.abs((x - W / 2) / (W / 2)) ** 2.2);
    const mid = (x0 + x1) / 2;
    const out = (x) => W / 2 + (x - W / 2) * 1.5; // (its panels spread upward)
    const c = COLOURS[((i % 6) + 6) % 6];
    h += area(
      `M${fx(out(x0))} -20L${fx(x0)} ${fx(low(x0))}Q${fx(mid)} ${fx(low(mid) + M * 0.035)} ${fx(x1)} ${fx(low(x1))}L${fx(out(x1))} -20Z`,
      c
    );
    h += line(
      `M${fx(x0)} ${fx(low(x0))}Q${fx(mid)} ${fx(low(mid) + M * 0.035)} ${fx(x1)} ${fx(low(x1))}`,
      mix(c, '#7a3b3b', 0.3),
      M * 0.006
    );
    h += line(`M${fx(out(x0))} -20L${fx(x0)} ${fx(low(x0))}`, '#7a3b3b', 1, 0.25);
  }
  return h + block(0, 0, W, mouth * 1.2, 'url(#balloons-hmouth)');
}

/** The burner on its frame, 120 wide about (0, 0): two steel cans with their coils of copper pipe, their nozzles up, a lever under each, and hoses to the sides. Their flames are apart. */
const BURNER =
  line('M-15 17Q-17 33-36 25T-60 9M15 17Q17 33 36 25T60 9', '#3b4450', 3) +
  line('M-60 6L-30 1H30L60 6', '#5f6c79', 6) +
  line('M-60 4.600L-30-.4H30L60 4.600', '#dfe7ec', 1.8) +
  [-15, 15]
    .map(
      // (one of the two)
      (x) =>
        // its lever, with a red grip
        line(`M${x} 17L${x * 1.5} 27`, '#8b98a5', 2.6) +
        line(`M${x * 1.36} 24L${x * 1.72} 31.500`, '#d3483c', 4.6) +
        block(x - 6, 7, 12, 11, '#4f5b68', 2) +
        block(x - 6, 7, 5, 11, '#77848f', 2) +
        area(`M${x - 11}-14V7Q${x} 11 ${x + 11} 7V-14Z`, '#aab6c0') +
        area(`M${x - 11}-14V7Q${x - 8} 8.500 ${x - 5} 8.900V-12Z`, '#eef3f6', 0.85) +
        area(`M${x + 4}-12V8.900Q${x + 8} 8.500 ${x + 11} 7V-14Z`, '#66737f', 0.7) +
        [-8.5, -3.5, 1.5]
          // (one turn of the coil)
          .map(
            (y) =>
              line(`M${x - 11.4} ${y}Q${x} ${y + 4.4} ${x + 11.4} ${y}`, '#b86a34', 2.7) +
              line(`M${x - 10.6} ${y - 0.3}Q${x - 5} ${y + 2} ${x + 1} ${y + 2}`, '#f2b27c', 1)
          )
          .join('') +
        oval(x, -14, 11.4, '#66737f', 3.4) +
        oval(x, -14, 9, '#2b3038', 2.4) +
        oval(x, -13.6, 5.6, '#ff9a4d', 1.3)
    )
    .join('');

/** A flame from a nozzle, 24 wide and 70 tall with its foot at (0, 0): blue at the bottom. */
const JET =
  area('M-10 0C-16-22-8-34-3-52Q0-62 1-70Q5-52 9-40Q16-20 10 0Z', '#ff9a4d', 0.9) +
  area('M-7 0C-11-18-5-28-1-42Q1-50 1-54Q5-40 7-30Q11-14 7 0Z', '#ffd86b') +
  area('M-4.500 0C-7-12-2-20 0-30Q4-20 5-10Q6-4 4.500 0Z', '#fffbe0') +
  area('M-10 0Q-12-10-7-14Q0-6 7-14Q12-10 10 0Z', '#5fb7f0', 0.85);

/** What hangs on the outside of our basket: a sandbag, 24 wide and 34 tall from (0, 0). */
const SANDBAG =
  line('M0-8V4', '#d9b98a', 2.2) +
  area('M-5 4H5Q6 8 4 9Q13 14 12 26Q11 35 0 35T-12 26Q-13 14-4 9Q-6 8-5 4Z', '#e6d2a8') +
  area('M2 9Q13 14 12 26Q11 35 0 35Q8 24 2 9Z', '#b99a66', 0.7) +
  line('M-5 9H5', '#c25a45', 2.2);

/** A goose flying right, seen from the side and a little from below, 18 wide about (0, 0). */
const GOOSE =
  area(
    'M-7.500 .6Q-3-1 1-.6L6-2.200Q7.600-2.800 8.200-1.900L9.400-1.300L8-.9Q6 .4 3.500 1.200Q-1 2.800-4.500 1.500L-8 2Z',
    '#5d5470'
  ) +
  area('M2.200 0Q-1.500-3-5.500-6.400Q-4.500-1.500-1.500 .8Z', '#7d7391') +
  area('M2.600 .2Q1.500-3.500 2-6.200Q-1.500-3-1 .8Z', '#4a4260');

/** Where things are: hz, the horizon; rim, the edge of our basket; mouth, how far down our balloon's mouth comes. */
function balloonPlan(W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  return {
    W,
    H,
    M,
    wide,
    hz: H * (wide ? 0.6 : 0.6),
    rim: H * (wide ? 0.9 : 0.925),
    mouth: H * (wide ? 0.095 : 0.075),
  };
}

const BALLOON_PAINT =
  lin('balloons-hsky', [
    [0, '#8fcdf0'],
    [0.42, '#c4e4f3'],
    [0.72, '#ffe9d2'],
    [0.9, '#ffd0ab'],
    [1, '#ffbd93'],
  ]) +
  rad('balloons-hdawn', [
    [0, '#fff6cf', 0.95],
    [0.25, '#ffe3a3', 0.5],
    [0.6, '#ffc58a', 0.16],
    [1, '#ffc58a', 0],
  ]) +
  lin('balloons-hriver', [
    [0, '#ffe3c2'],
    [0.3, '#a9d8ea'],
    [1, '#5fb4dc'],
  ]) +
  lin('balloons-hcloud', [
    [0, '#ffffff', 0.98],
    [0.7, '#fff3ea', 0.9],
    [1, '#ffd9c2', 0.75],
  ]) +
  lin(
    'balloons-hshade',
    [
      [0, '#5a2d6a', 0.4],
      [0.3, '#5a2d6a', 0.13],
      [0.55, '#5a2d6a', 0],
      [1, '#5a2d6a', 0.05],
    ],
    [0, 0, 1, 0]
  ) +
  rad(
    'balloons-hlight',
    [
      [0, '#fff', 0.5],
      [0.5, '#fff', 0.14],
      [1, '#fff', 0],
    ],
    0.72,
    0.26,
    0.34
  ) +
  rad(
    'balloons-hburn',
    [
      [0, '#fff6bd', 0.95],
      [0.35, '#ffd86b', 0.6],
      [0.75, '#ffb347', 0.16],
      [1, '#ffb347', 0.03],
    ],
    0.5,
    0.9,
    0.72
  ) +
  lin('balloons-hbasket', [
    [0, '#5f3018', 0],
    [0.35, '#5f3018', 0.08],
    [1, '#4a2210', 0.5],
  ]) +
  lin('balloons-hmouth', [
    [0, '#7a3b3b', 0.28],
    [1, '#7a3b3b', 0],
  ]) +
  '<radialGradient id="balloons-hray" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="100"><stop offset="0" stop-color="#fffbe0" stop-opacity=".85"/><stop offset=".45" stop-color="#fff0b8" stop-opacity=".4"/><stop offset="1" stop-color="#fff0b8" stop-opacity="0"/></radialGradient>';

// The fair's paint: bright, but a little chalky, so the game's dark text reads over it.
const FAIR = ['#ec6a5e', '#3bb8b6', '#f48aa6', '#f6c955', '#ab93e8'];

const MILK = '#fff8ec';

// Animals, all of them. Each is drawn from the front as a head about 8 units across (its ears
// stick out from that), with its chin at about (0, 0).
const DARK = '#3a2430';

/** Half of something, and its mirror image: an ear, a cheek or a paw on each side. */
function both(half) {
  return `${half}<g transform="scale(-1 1)">${half}</g>`;
}

/** Two eyes with a glint in each, at the height `y` and `x` out from the middle. q: how big. */
function eyes(x, y, q = 0.62) {
  return (
    area(ring(-x, y, q, q * 1.15) + ring(x, y, q, q * 1.15), DARK) +
    area([-x, x].map((at) => ring(at - q * 0.25, y - q * 0.4, q * 0.32, q * 0.32)).join(''), '#fff')
  );
}

/** A nose at the height `y`, `w` from its middle to its side, with a smile under it. */
function nose(y, w, colour = DARK) {
  return (
    line(
      `M0 ${fx(y)}V${fx(y + 1)}M-1.2 ${fx(y + 0.9)}Q-.6 ${fx(y + 1.6)} 0 ${fx(y + 1)}Q.6 ${fx(y + 1.6)} 1.2 ${fx(y + 0.9)}`,
      DARK,
      0.36
    ) + area(ring(0, y, w, w * 0.72), colour)
  );
}

/** Whiskers on both sides of a nose at the height `y`. */
function whiskers(y, colour) {
  return both(
    line(`M-2 ${fx(y + 0.2)}L-5 ${fx(y - 0.4)}M-2 ${fx(y + 0.7)}L-4.900 ${fx(y + 1)}`, colour, 0.26)
  );
}

/** Eyes with some white round them, for a face so dark that eyes alone wouldn't show. */
function brightEyes(x, y) {
  return (
    area(ring(-x, y, 0.62, 0.7) + ring(x, y, 0.62, 0.7), '#fff') +
    area(ring(0.1 - x, y, 0.36, 0.44) + ring(x - 0.1, y, 0.36, 0.44), DARK)
  );
}

// a lion's mane: a ring of tufts
const MANE = Array.from({ length: 11 }, (_, i) => {
  // (a tuft)
  const a = (i / 11) * Math.PI * 2;
  return ring(Math.sin(a) * 3.9, -3.7 - Math.cos(a) * 3.8, 1.9, 1.9);
}).join('');

// a sheep's wool: a heap of puffs, as candy floss is
const WOOL = [
  [-3.6, -5.6],
  [-1.9, -7.3],
  [0.3, -7.9],
  [2.4, -7],
  [3.8, -5.2],
  [4.3, -3],
  [-4.2, -3.3],
  [-3.5, -1.2],
  [3.5, -1],
]
  .map(([x, y]) => ring(x, y, 1.9, 1.8))
  .join('');

const HEADS = {
  lion:
    area(MANE + ring(0, -3.7, 4.4, 4.3), '#b9662c') +
    both(area(ring(-2.9, -6.6, 1.15, 1.1), '#f3bd5f')) +
    area(ring(0, -3.4, 3.7, 3.5), '#f8cb74') +
    area(ring(-0.95, -1.8, 1.15, 1) + ring(0.95, -1.8, 1.15, 1), '#fff1d2') +
    eyes(1.6, -4) +
    nose(-2.6, 0.85, '#8a4030'),
  cat:
    both(area('M-4.1-4.4L-4-9.8L-.6-7Z', '#f0a04d') + area('M-3.5-5.9L-3.5-8.4L-1.6-6.9Z', '#f8b9b0')) +
    area(ring(0, -3.4, 4.2, 3.6), '#f0a04d') +
    line('M0-6.8V-5.5M-1.4-6.6L-1.1-5.5M1.4-6.6L1.1-5.5M-4-3.7L-3-3.5M4-3.7L3-3.5', '#c86d2a', 0.55) +
    area(ring(-0.9, -1.7, 1.2, 1) + ring(0.9, -1.7, 1.2, 1), '#fff6e8') +
    whiskers(-1.9, '#9a5a2c') +
    eyes(1.8, -3.9, 0.66) +
    nose(-2.3, 0.55, '#e0697a'),
  mouse:
    both(area(ring(-3.6, -6.7, 2.7, 2.7), '#a3a8bb') + area(ring(-3.6, -6.6, 1.8, 1.8), '#f6b6c0')) +
    area('M-3.7-3.6C-3.7-6-2-6.9 0-6.9S3.7-6 3.7-3.6C3.7-1.4 1.5 .3 0 .3S-3.7-1.4-3.7-3.6Z', '#b9bdcd') +
    whiskers(-1.6, '#7d8398') +
    eyes(1.45, -3.7, 0.6) +
    nose(-1.5, 0.65, '#ea7f93'),
  panda:
    both(area(ring(-3.2, -6.6, 1.6, 1.6), '#43394a')) +
    area(ring(0, -3.5, 4.2, 3.7), '#fffaf2') +
    area(ring(-1.8, -3.7, 1.15, 1.45, 24) + ring(1.8, -3.7, 1.15, 1.45, -24), '#43394a') +
    area(ring(-1.65, -3.8, 0.5, 0.55) + ring(1.65, -3.8, 0.5, 0.55), '#fff') +
    nose(-2, 0.75),
  koala:
    both(area(ring(-4.3, -5.6, 2.5, 2.3), '#94a1b6') + area(ring(-4.2, -5.4, 1.5, 1.35), '#f1e4ea')) +
    area(ring(0, -3.4, 3.9, 3.7), '#a9b5c8') +
    eyes(1.95, -3.9, 0.55) +
    line('M-1-.6Q0 0 1-.6', DARK, 0.36) +
    area(ring(0, -2.7, 0.95, 1.5), '#4a3f50'),
  bear:
    both(area(ring(-3.1, -6.7, 1.7, 1.7), '#9a6540') + area(ring(-3.1, -6.6, 0.95, 0.95), '#d9a27a')) +
    area(ring(0, -3.5, 4.2, 3.8), '#a8714a') +
    area(ring(0, -1.8, 2.15, 1.55), '#efcfa6') +
    eyes(1.8, -4.1) +
    nose(-2.5, 0.9),
  fox:
    both(
      area('M-4.4-4.2L-4.7-10L-.7-7Z', '#e06a38') +
        area('M-4.6-8.2L-4.7-10L-3.3-9Z', '#4a3038') +
        area('M-3.9-5.7L-4.1-8L-1.8-6.6Z', '#ffd9c2')
    ) +
    area(
      'M-4.5-4.5C-4.5-6.9-2.3-7.5 0-7.5S4.5-6.9 4.5-4.5C4.5-2.4 1.6 .4 0 .4S-4.5-2.4-4.5-4.5Z',
      '#e9753f'
    ) +
    area(
      'M-4.4-3.9C-2.7-4.3-.9-3.3 0-1.7C.9-3.3 2.7-4.3 4.4-3.9C3.8-1.8 1.4 .4 0 .4S-3.8-1.8-4.4-3.9Z',
      '#fff6ea'
    ) +
    eyes(1.85, -4.1) +
    area(ring(0, -0.9, 0.85, 0.65), DARK),
  // (one ear up, and one folded over)
  rabbit:
    area('M-2.9-5.8C-4.3-8.2-3.8-11.8-2.4-11.8S-.4-8.4-.9-6Z', '#c39a7a') +
    area('M-2.5-6.6C-3.3-8.4-3-10.7-2.3-10.7S-1.2-8.4-1.5-6.6Z', '#f7c3c4') +
    area(
      'M.9-6C.7-8 1.5-10 3-10.3C4.7-10.5 6.4-8.7 6.7-6.7C5.3-7 4.3-7.6 3.5-7.5C3-6.9 2.9-6.2 2.7-5.7Z',
      '#c39a7a'
    ) +
    area('M3.5-7.5C3.9-8.6 5.6-8.1 6.7-6.7C5.3-7 4.3-7.6 3.5-7.5Z', '#9f785a') +
    area(ring(0, -3.2, 3.9, 3.6), '#d2ab8b') +
    area(ring(-0.95, -1.6, 1.25, 1.05) + ring(0.95, -1.6, 1.25, 1.05), '#fff4e6') +
    line('M0-1.1V-.2M-.7-.9V0Q0 .3 .7 0V-.9', '#fff', 0.5) +
    eyes(1.65, -3.7) +
    nose(-2.1, 0.55, '#e97f8f'),
  pig:
    both(area('M-4-4.9C-4.9-6.9-4.6-8.5-4.3-9.2C-2.7-8.9-1.4-8-.9-6.8Z', '#f08ba2')) +
    area(ring(0, -3.4, 4.2, 3.7), '#fbb8c5') +
    line('M-1.3-.7Q0 .2 1.3-.7', '#a34a60', 0.4) +
    area(ring(-3, -2, 0.8, 0.55) + ring(3, -2, 0.8, 0.55), '#f59bb0') +
    area(ring(0, -2.3, 1.75, 1.25), '#ef8ba3') +
    area(ring(-0.65, -2.3, 0.35, 0.5) + ring(0.65, -2.3, 0.35, 0.5), '#a34a60') +
    eyes(1.95, -4.4, 0.58),
  frog:
    area(ring(-2.5, -6.3, 1.9, 1.8) + ring(2.5, -6.3, 1.9, 1.8), '#6db552') +
    area('M-4.8-2.7C-4.8-5.5-2.6-6.6 0-6.6S4.8-5.5 4.8-2.7C4.8-.6 2.7 .4 0 .4S-4.8-.6-4.8-2.7Z', '#7fc65f') +
    area(ring(0, -0.6, 3, 0.95), '#c9e8a0') +
    area(ring(-2.5, -6.4, 1.3, 1.3) + ring(2.5, -6.4, 1.3, 1.3), '#fff') +
    area(ring(-2.3, -6.3, 0.65, 0.75) + ring(2.3, -6.3, 0.65, 0.75), DARK) +
    line('M-3.3-2.8Q0-.1 3.3-2.8', '#3f7a35', 0.5) +
    area(ring(-3.7, -2.9, 0.65, 0.45) + ring(3.7, -2.9, 0.65, 0.45), '#f6a08c'),
  dog:
    area(ring(0, -3.5, 4, 3.7), '#f5e0c0') +
    area('M.5-7.1C2.8-7.1 4-5.5 4-3.7C4-2.6 2.9-2.3 2-2.6C.8-3 .3-4.5 .5-7.1Z', '#b5743f') +
    both(area('M-3-6.6C-5-7-5.9-4.8-5.6-2.4C-5.4-.9-4.2-.6-3.7-1.7C-3.2-3-3.3-5-3-6.6Z', '#93582f')) +
    area(ring(0, -1.7, 1.9, 1.3), '#fff8ec') +
    area('M-.75-.9H.75V.2A.75 .75 0 0 1 -.75 .2Z', '#ee7a8c') +
    eyes(1.65, -4) +
    nose(-2.4, 0.95),
  raccoon:
    both(
      area('M-4.3-4.6C-4.7-7.2-4-9-3.3-9S-1.2-7.9-.7-6.7Z', '#8f8a99') +
        area('M-3.7-5.6C-3.9-7.2-3.6-8-3.2-8S-2-7.3-1.7-6.5Z', '#e9e4ea')
    ) +
    area('M-4.5-3.9C-4.5-6.5-2.4-7.2 0-7.2S4.5-6.5 4.5-3.9C4.5-2 1.8 .3 0 .3S-4.5-2-4.5-3.9Z', '#a39eac') +
    area(
      'M-4.5-4.2C-3-5.7-1.1-5.3 0-4C1.1-5.3 3-5.7 4.5-4.2C4.5-2.4 3.1-1.5 1.9-1.9C1-2.2 .5-2.7 0-3.2C-.5-2.7-1-2.2-1.9-1.9C-3.1-1.5-4.5-2.4-4.5-4.2Z',
      '#4c4353'
    ) +
    both(line('M-4-5C-2.9-6.1-1.5-5.9-.6-5', '#f7f2ee', 0.7)) +
    area(ring(0, -1.2, 1.7, 1.25), '#f7f2ee') +
    brightEyes(1.9, -3.5) +
    nose(-1.9, 0.75),
  wolf:
    both(area('M-4.2-4.4L-4.3-10L-.8-7Z', '#6b7690') + area('M-3.6-6L-3.7-8.3L-1.8-6.8Z', '#c9cfdd')) +
    area('M-4.5-4.2C-4.5-6.7-2.3-7.4 0-7.4S4.5-6.7 4.5-4.2C4.5-2 1.6 .4 0 .4S-4.5-2-4.5-4.2Z', '#7f8aa6') +
    area(
      'M-4.3-3.2C-2.9-3.5-1.5-3.5-.7-5.2H.7C1.5-3.5 2.9-3.5 4.3-3.2C3.6-1.3 1.3 .4 0 .4S-3.6-1.3-4.3-3.2Z',
      '#e6e9f1'
    ) +
    eyes(1.8, -4.1) +
    nose(-1.9, 0.9),
  sheep:
    area(WOOL + ring(0, -4, 4, 3.8), '#f3dfc0') +
    both(area('M-2.7-3.9C-4.2-4.9-5.9-4.4-6.2-3.4C-5.3-2.3-3.7-2.3-2.6-2.9Z', '#7d6273')) +
    area(
      'M-2.9-3.7C-2.9-5.2-1.6-5.6 0-5.6S2.9-5.2 2.9-3.7C2.9-1.3 1.5 .5 0 .5S-2.9-1.3-2.9-3.7Z',
      '#8d7182'
    ) +
    area(ring(-1.3, -6, 1.3, 1.1) + ring(0.6, -6.3, 1.5, 1.2) + ring(1.9, -5.6, 1, 0.9), '#fbf0dc') +
    brightEyes(1.25, -3.4) +
    nose(-1.5, 0.6, '#4a3444'),
  cow:
    both(
      area('M-2.3-6.6C-3-7.7-3-8.9-2.7-9.7C-1.9-9.3-1.3-8.2-1.3-7Z', '#e8d3a8') +
        area('M-3.4-5.2C-5.2-6.4-6.7-5.9-7-4.9C-6-3.6-4.3-3.7-3.3-4.2Z', '#8a5a44')
    ) +
    area(
      'M-3.9-4.2C-3.9-6.6-2.2-7.4 0-7.4S3.9-6.6 3.9-4.2C3.9-1.6 2.6 .3 0 .3S-3.9-1.6-3.9-4.2Z',
      '#fff8ee'
    ) +
    area('M.8-7.3C2.8-7 3.9-6 3.9-4.2C3.9-3.3 3.7-2.7 2.9-2.7C1.3-2.7 .2-4.6 .8-7.3Z', '#8a5a44') +
    area(ring(0, -1.2, 2.7, 1.6), '#f7b3ba') +
    area(ring(-1, -1.5, 0.4, 0.5) + ring(1, -1.5, 0.4, 0.5), '#a3525e') +
    line('M-1.1-.4Q0 .2 1.1-.4', '#a3525e', 0.36) +
    eyes(1.7, -4.3, 0.6),
  // (in the paper cap of someone who sells popcorn)
  elephant:
    both(
      area('M-3-6.7C-5.2-9-9-7.9-9.1-4.3C-9.2-1.3-7 .6-5.2-.3C-4.2-.8-3.6-1.7-3-2.5Z', '#8e9db6') +
        area('M-3.4-5.7C-5-7.3-7.9-6.6-8-4.1C-8.1-1.9-6.5-.6-5.3-1.2C-4.4-1.7-3.9-2.4-3.4-3.1Z', '#e6b7c2')
    ) +
    area(ring(0, -4.3, 4, 3.9), '#a6b4cb') +
    area('M-2.900-7.300L-2.500-9.800Q0-10.900 2.500-9.800L2.900-7.300Q0-8.400-2.900-7.300Z', MILK) +
    line('M-2.800-7.700Q0-8.800 2.800-7.700', FAIR[0], 0.8) +
    eyes(1.9, -4.6, 0.6) +
    both(area('M-1.5-1.7C-2.2-.9-2.4 .3-2.3 1.1C-1.5 .8-.9-.2-.8-1.3Z', '#fff6e6')) +
    line('M0-3.3C-.1-.8-.6 1.6 1 2.6C2.3 3.4 3.9 2.6 3.7 1', '#a6b4cb', 2.3) +
    line('M-.9-2H.9M-1-.6H.8M-.9 .9H.7M.3 2.3L1.6 1.5', '#8595b0', 0.3),
  giraffe: '', // (its head isn't in the car: see TALL)
};

// What each of them wears, and the colour of their paws.
const CLOTHES = {
  lion: ['#5aa9d6', '#f3bd5f'],
  cat: ['#ab93e8', '#f0a04d'],
  mouse: ['#ec6a5e', '#b9bdcd'],
  panda: ['#7cc47f', '#43394a'],
  koala: ['#f6c955', '#94a1b6'],
  bear: ['#8fd0ea', '#9a6540'],
  fox: ['#5aa9d6', '#4a3038'],
  rabbit: ['#f48aa6', '#d2ab8b'],
  pig: ['#8fd0ea', '#f08ba2'],
  frog: ['#f6c955', '#7fc65f'],
  dog: ['#7cc47f', '#f5e0c0'],
  raccoon: ['#ec6a5e', '#4c4353'],
  wolf: ['#f6c955', '#7f8aa6'],
  sheep: ['#ab93e8', '#7d6273'],
  cow: ['#7cc47f', '#fff8ee'],
  elephant: ['#5aa9d6', '#a6b4cb'],
  giraffe: ['#ab93e8', '#f6cb63'],
};

/** One of the animals at the fair (a name in HEADS), head and shoulders, its neck at (0, 0). */
const guest = (who) => area('M-5.5 6Q-5.5 0 0 0Q5.5 0 5.5 6Z', CLOTHES[who][0]) + HEADS[who];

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
 * An ellipse as path data (its middle, its radii, and how far it's turned, in
 * degrees). Many of one colour can then be a single <path>, which a phone
 * shows much sooner than hundreds of little elements.
 */
function ring(cx, cy, rx, ry, turn = 0) {
  const x = rx * Math.cos((turn * Math.PI) / 180);
  const y = rx * Math.sin((turn * Math.PI) / 180);
  const arc = `A${fx(rx)} ${fx(ry)} ${fx(turn)} 1 1 `;
  return `M${fx(cx - x)} ${fx(cy - y)}${arc}${fx(cx + x)} ${fx(cy + y)}${arc}${fx(cx - x)} ${fx(cy - y)}Z`;
}
/**
 * A <div> of a scene, as HTML (balloons.css places it absolutely). `cls`: its classes;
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
/** One of a list, at random. */
const pick = (r, list) => list[Math.floor(r() * list.length)];
/** An SVG as big as the scene, drawn in its pixels. */
const screen = (inner, cls = 'balloons-full') =>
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
/** An SVG that shows nothing itself: it holds the gradients (and clip paths) a design's other pictures use. */
const defs = (inner) => `<svg style="position:absolute;width:0;height:0"><defs>${inner}</defs></svg>`;
/** A closed shape through `pts` ([x, y] each), as an SVG polygon. */
const poly = (pts, style) =>
  `<polygon points="${pts.map(([x, y]) => `${fx(x)},${fx(y)}`).join(' ')}" style="${style}"/>`;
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
    (_, tag, cls) => `<${tag} class="${cls ? `${cls} ` : ''}balloons-stays"`
  );

/** A box with the colours that shade the drawings in it. */
const painted = (w, h, inside, cls) => box(w, h, defs(BALLOON_PAINT) + inside, cls);
/**
 * For four seconds, put `html` in a layer over a thing. A balloon lights up by itself while there's such
 * a layer after it, in a box called `within`.
 */
function party(place, html, within = 'balloons-hover') {
  const spot = place.querySelector('.balloons');
  if (!spot || spot.querySelector('.balloons-win') || still()) return;
  spot.insertAdjacentHTML(
    'beforeend',
    `<div class="${within} balloons-full"><div class="balloons-win balloons-party">${html}</div></div>`
  );
  setTimeout(() => spot.querySelector(`.${within}`)?.remove(), WIN_MS + 100);
}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="balloons ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#a9daf2, #ffe6cf)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  {
    id: 'rainbow',
    name: { en: 'Rainbow balloon', es: 'Globo arcoíris' },
    draw: (s) => balloon(s, 1),
    win: lightUp,
  },
  {
    id: 'valley',
    name: { en: 'The valley', es: 'El valle' },
    fills: true,
    wide: true,
    draw: (w, h) => valley(w, h),
  },
  {
    id: 'stripes',
    name: { en: 'Striped balloon', es: 'Globo a rayas' },
    draw: (s) => balloon(s, 0),
    win: lightUp,
  },
  { id: 'burner', name: { en: 'Burner', es: 'Quemador' }, draw: (s) => burner(s), win: roar },
  { id: 'basket', name: { en: 'Basket', es: 'Canasta' }, draw: (s) => basket(s) },
  {
    id: 'hearts',
    name: { en: 'Heart balloon', es: 'Globo de corazón' },
    draw: (s) => balloon(s, 5),
    win: lightUp,
  },
  {
    id: 'race',
    name: { en: 'Balloon race', es: 'Carrera de globos' },
    fills: true,
    wide: true,
    draw: (w, h) => race(w, h),
  },
  {
    id: 'stars',
    name: { en: 'Starry balloon', es: 'Globo de estrellas' },
    draw: (s) => balloon(s, 4),
    win: lightUp,
  },
  { id: 'sun', name: { en: 'Sun balloon', es: 'Globo del sol' }, draw: (s) => balloon(s, 2), win: lightUp },
  { id: 'geese', name: { en: 'Geese', es: 'Gansos' }, draw: (s) => geese(s) },
  {
    id: 'zigzag',
    name: { en: 'Zigzag balloon', es: 'Globo en zigzag' },
    draw: (s) => balloon(s, 3),
    win: lightUp,
  },
  { id: 'green', name: { en: 'Green balloon', es: 'Globo verde' }, draw: (s) => balloon(s, 6), win: lightUp },
  { id: 'sandbag', name: { en: 'Sandbag', es: 'Saco de arena' }, draw: (s) => sandbag(s) },
  {
    id: 'orange',
    name: { en: 'Orange balloon', es: 'Globo naranja' },
    draw: (s) => balloon(s, 7),
    win: lightUp,
  },
];
