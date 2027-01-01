/*! Pharaoh, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A painted tomb by torchlight, and its paintings move: boats are rowed along
// the river, people and animals bring gifts to the king, a lion and a gazelle
// play a board game. A golden coffin and a jackal keep watch, and a beetle
// rolls a little sun across the floor. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and pharaoh.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="pharaoh.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, scarab } from './pharaoh.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = scarab(480, 260); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, scarab, spread, coffin, jackal, parade,
// riverBoat, papyrusMarsh, boardGame, mouseQueen, hippo, torch, sunRoller,
// lidJar, royalName, feast.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(104), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="pharaoh pharaoh-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/** A painted tomb by torchlight: the friezes that move, the jackal and the golden coffin keeping watch, and a beetle rolling a little sun along the floor. */
function drawScene(r, W, H) {
  const p = tombPlan(W, H);
  const { M, wide, top, fy, foot, col, gap, n, rh, k, left, right, u } = p;
  const columns = [0, 1].map(() => writing(r, (foot - top - M * 0.04) / u));
  // what stands on the floor: [x, y] of its foot, and px a unit
  const jackal = wide ? [M * 0.24, fy + M * 0.045, M * 0.00125] : [W * 0.1, fy - M * 0.005, M * 0.00152];
  // (in a window about as wide as it's high, it leaves room for the torch above it)
  const coffin = wide
    ? [W - M * 0.15, fy + M * 0.05, M * 0.00152]
    : [W * 0.905, fy + M * 0.015, Math.min(M * 0.00196, (fy - top - M * 0.3) / 272)];
  const torches = wide
    ? [
        [left + M * 0.035, top + (foot - top) * 0.36, M * 0.0017],
        [right - M * 0.035, top + (foot - top) * 0.23, M * 0.0017],
        ...(W > M * 1.35 ? [[W * 0.56, top + (foot - top) * 0.33, M * 0.0017]] : []),
      ]
    : [
        [col * 0.52, fy - M * 0.52, M * 0.00215],
        [W - col * 0.52, Math.max(fy - M * 0.76, top + M * 0.125), M * 0.00215],
      ];
  layout.pharaoh = { ...p, columns, jackal, coffin };
  let h = defs(PAINT) + screen(tombWall(r, p, columns));
  const kinds = [
    (w, tall) => boating(r, w, tall, k, w > 700 * k ? 2 : 1), // the river
    (w, tall) => procession(w, tall, k), // people and animals with gifts for the king
    (w, tall) => jokes(r, w, tall, k), // the lion's board game, the mouse queen
    (w, tall) => marsh(r, w, tall, k), // papyrus, ducks, a crocodile
  ];
  for (let i = 0; i < n; i++)
    h += el(
      'pharaoh-view',
      {
        left: `${fx(left)}px`,
        top: `${fx(top + i * (rh + gap))}px`,
        width: `${fx(right - left)}px`,
        height: `${fx(rh)}px`,
      },
      kinds[i % 4](right - left, rh)
    );
  h += screen(cracks(r, p));
  h += '<div class="pharaoh-signs"></div>'; // (in the win, the signs in gold go here, behind what stands on the floor)
  // the jackal on its shrine, and the coffin, whose eyes look about
  let floor =
    oval(jackal[0], jackal[1] + 68 * jackal[2], 112 * jackal[2], '#1a0f06', 12 * jackal[2], 0.6) +
    oval(coffin[0], coffin[1] + 1, 52 * coffin[2], '#1a0f06', 8 * coffin[2], 0.6);
  floor += put(SHRINE + JACKAL, ...jackal) + put(COFFIN, ...coffin);
  const jar = wide ? 0.00135 * M : 0.0014 * M;
  const jars = wide
    ? [
        ['falcon', 0.47],
        ['jackal', 0.545],
        ['man', 0.62],
      ]
    : [
        ['falcon', 0.4],
        ['man', 0.53],
      ];
  // (a jar, and its shadow)
  jars.forEach(
    ([lid, x], i) =>
      (floor +=
        oval(M * x, fy + M * (0.05 + (i % 2) * 0.02), 24 * jar, '#1a0f06', 4 * jar, 0.6) +
        put(canopic(lid), M * x, fy + M * (0.05 + (i % 2) * 0.02), jar))
  );
  const hippo = wide ? [W - M * 0.42, fy + M * 0.085, M * 0.0017] : [W * 0.7, fy + M * 0.09, M * 0.0016];
  floor += oval(hippo[0], hippo[1], 50 * hippo[2], '#1a0f06', 6 * hippo[2], 0.6) + put(HIPPO, ...hippo);
  h += stays(screen(floor));
  h += standing(
    HIPPO_EAR,
    hippo[0] - 24 * hippo[2],
    hippo[1] - 52 * hippo[2],
    hippo[2],
    [-6, -10, 12, 12],
    'pharaoh-ear',
    { 'transform-origin': '50% 90%' }
  );
  h += standing(
    HIPPO_EAR,
    hippo[0] - 35 * hippo[2],
    hippo[1] - 50 * hippo[2],
    hippo[2] * 0.9,
    [-6, -10, 12, 12],
    'pharaoh-ear',
    { 'transform-origin': '50% 90%', '--delay': '.12s' }
  );
  h += standing(
    JACKAL_TAIL,
    jackal[0] - 72 * jackal[2],
    jackal[1] - 8 * jackal[2],
    jackal[2],
    [-20, -4, 32, 72],
    'pharaoh-tail',
    { 'transform-origin': '62% 6%' }
  );
  h += standing(COFFIN_EYES, ...coffin, [-20, -272, 40, 20], 'pharaoh-glance', {
    '--by': `${fx(2.6 * coffin[2])}px`,
  });
  // the beetle and its sun
  const b = M * (wide ? 0.0013 : 0.0017);
  const by = fy + (H - fy) * (wide ? 0.66 : 0.8);
  const way = W + 120 * b;
  const secs = way / (13 * b);
  h += el(
    'pharaoh-roll',
    {
      left: `${fx(-60 * b)}px`,
      top: `${fx(by)}px`,
      '--by': `${fx(way)}px`,
      '--d': `${fx(secs)}s`,
      '--delay': `${fx(-secs * 0.42)}s`,
      '--rest': 0.42,
    },
    standing(oval(4, 0, 34, '#1a0f06', 3.4, 0.5), 0, 0, b, [-32, -5, 72, 10]) +
      BEETLE_LEGS.map((legs, i) =>
        standing(legs, 0, 0, b, [-14, -7, 30, 8], 'pharaoh-scuttle', { '--delay': `${-0.16 * i}s` })
      ).join('') +
      standing(BEETLE, 0, 0, b, [-18, -21, 46, 22]) +
      standing(SUNBALL, 37 * b, -15 * b, b, [-16, -16, 32, 32], 'pharaoh-sun', {
        '--d': `${fx((2 * Math.PI * 15) / 13)}s`,
      })
  );
  // the dark, and the light of the torches
  const reach = M * (wide ? 0.46 : 0.56);
  h += gloom(
    W,
    H,
    [
      ...torches.map(([x, y]) => [x, y - M * 0.03, reach, 0.94]),
      [coffin[0], coffin[1] - 250 * coffin[2], M * 0.28, 0.5],
      [jackal[0], jackal[1] - 60 * jackal[2], M * 0.28, 0.5],
      [W / 2, H * 0.95, M * 0.55, 0.3],
      [W / 2, top + (foot - top) * (wide ? 0.4 : 0.2), M * 0.7, wide ? 0.2 : 0.34],
    ],
    [top, ...Array.from({ length: n }, (_, i) => top + (i + 1) * (rh + gap)), fy]
  );
  // a torch: its glow, its flames and its sparks
  torches.forEach(([x, y, q], i) => {
    const halo = M * (wide ? 0.3 : 0.36);
    h += el('pharaoh-halo', {
      left: `${fx(x - halo)}px`,
      top: `${fx(y - halo - 14 * q)}px`,
      width: `${fx(halo * 2)}px`,
      height: `${fx(halo * 2)}px`,
      '--delay': `${-0.7 * i}s`,
    });
    h += standing(TORCH, x, y, q, [-20, -8, 40, 72]);
    // (each flame flickers in its own time)
    FLAMES.forEach(
      (flame, j) =>
        (h += standing(flame, x, y, q, [-20, -50, 40, 56], 'pharaoh-flame', {
          'transform-origin': '50% 94%',
          '--d': `${fx(0.9 + j * 0.23 + i * 0.07)}s`,
          '--delay': `${fx(-0.31 * j - 0.4 * i)}s`,
          '--lean': deg([5, -6, 4][j]),
        }))
    );
    for (let s = 0; s < 4; s++)
      h += el('pharaoh-spark', {
        left: `${fx(x + between(r, -9, 9) * q)}px`,
        top: `${fx(y - 34 * q)}px`,
        '--dx': `${fx(between(r, -26, 26) * q)}px`,
        '--dy': `${fx(-between(r, 60, 130) * q)}px`,
        ...timing(r, 2.4, 4.4),
      });
  });
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The dark lifts,
 * the hieroglyphs turn to gold, and a winged scarab rises with the sun, whose
 * rays end in little hands.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.pharaoh-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 1.9);
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
  // The win's pieces come in lots, as some go behind things in the scene. These
  // are the places of the first ones; what's left goes on top of it all.
  const places = ['.pharaoh-signs'];
  const layers = drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight).map((lot, i) => {
    // (one lot, in a layer of its own at its place)
    const layer = document.createElement('div');
    layer.className = 'pharaoh-win';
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

/** The win: the dark lifts from the floor up, the signs turn to gold, and a winged scarab rises with the sun, whose rays end in little hands. */
function drawWin(r, W, H) {
  const p = layout.pharaoh;
  if (!p) return '';
  const { M, wide, columns, top, col, u } = p;
  const signs =
    gilded(columns[0], col / 2, top + M * 0.02, u) + gilded(columns[1], W - col / 2, top + M * 0.02, u);
  let h = '';
  // where it comes to rest, and px a unit
  const q = Math.min((W * (wide ? 0.74 : 0.99)) / 760, (H * (wide ? 0.57 : 0.5)) / 400);
  // (on a phone, above the stars on the Level Complete card, which are nearly its colour)
  const [x, y] = [W / 2, wide ? H * 0.42 : H * 0.225];
  /** Part of the jewel, in the box [left, top, wide, tall] of its own units, about its middle. */
  const part = (cls, art, [bx, by, bw, bh], vars = {}) =>
    sprite(cls, bx * q, by * q, bw * q, bh * q, `${bx} ${by} ${bw} ${bh}`, art, {
      'transform-origin': `${fx(-bx * q)}px ${fx(-by * q)}px`,
      ...vars,
    });
  let rays = '';
  const n = 9;
  const long = Math.min(H * 0.5, W * 0.62) / q;
  for (let i = 0; i < n; i++) {
    const a = (i - (n - 1) / 2) * 17;
    const l = long * (1 - Math.abs(i - (n - 1) / 2) * 0.05);
    rays += part(
      'pharaoh-ray',
      line(`M0 30V${fx(l)}`, '#ffd97a', 5) + put(SUNHAND, 0, l - 2, 2.4),
      [-30, 0, 60, l + 50],
      { '--a': deg(a), '--t': `${fx(0.95 + Math.abs(i - (n - 1) / 2) * 0.07)}s` }
    );
  }
  /** The three rows of a wing's feathers; s: -1 left, 1 right. They open out from the back row to the front. */
  const wing = (s) =>
    el(
      'pharaoh-side',
      { transform: `scaleX(${s})` },
      el(
        'pharaoh-wingbeat',
        {},
        // (a row)
        WINGS.map((row, i) =>
          part('pharaoh-wing', row, WING_BOXES[i], {
            'transform-origin': `${fx(16 * q)}px ${fx((-20 - WING_BOXES[i][1]) * q)}px`, // (the shoulder)
            '--t': `${fx(0.62 + i * 0.09)}s`,
            '--from': deg(104 - i * 16),
          })
        ).join('')
      )
    );
  const glow = 300 * q;
  h += el(
    'pharaoh-scarab',
    { left: `${fx(x)}px`, top: `${fx(y)}px`, '--dy': `${fx(H * 0.93 - y)}px` },
    el('pharaoh-dawn', {
      left: `${fx(-glow)}px`,
      top: `${fx(-glow - 142 * q)}px`,
      width: `${fx(glow * 2)}px`,
      height: `${fx(glow * 2)}px`,
    }) +
      el('pharaoh-rays', { left: 0, top: `${fx(-142 * q)}px` }, rays) +
      wing(1) +
      wing(-1) +
      part('', SCARAB, [-78, -184, 156, 332])
  );
  // gold leaf drifting down
  const flakes = wide ? 26 : 20;
  for (let i = 0; i < flakes; i++) {
    const s = M * between(r, 0.012, 0.026);
    h += sprite(
      'pharaoh-leaf',
      W * between(r, 0.02, 0.98),
      H * between(r, -0.02, 0.5),
      s,
      s,
      '-20 -20 40 40',
      GLINT_GOLD,
      {
        '--dx': `${fx(M * between(r, -0.08, 0.08))}px`,
        '--dy': `${fx(H * between(r, 0.2, 0.42))}px`,
        '--t': `${fx(between(r, 0.6, 2.4))}s`,
        '--a': deg(between(r, -120, 120)),
      }
    );
  }
  return [signs, h];
}

// ---------------- one thing at a time ----------------

/** A winged scarab that holds up the sun, across a box of `w` x `h` px, beating its wings slowly. (`spread` makes it open them.) */
export function scarab(w, h) {
  const q = Math.min(w / 800, h / 436);
  /** Part of it, in the box [left, top, wide, tall] of its own units, about its middle. */
  const part = (cls, art, [bx, by, bw, bh], vars = {}) =>
    sprite(cls, bx * q, by * q, bw * q, bh * q, `${bx} ${by} ${bw} ${bh}`, art, {
      'transform-origin': `${fx(-bx * q)}px ${fx(-by * q)}px`,
      ...vars,
    });
  /** Its wing at one side: `s` = -1 left, 1 right. */
  const wing = (s) =>
    el(
      'pharaoh-side',
      { transform: `scaleX(${s})` },
      el(
        'pharaoh-flap',
        {},
        // (a row of feathers)
        WINGS.map((row, i) =>
          part('pharaoh-feathers', row, WING_BOXES[i], {
            'transform-origin': `${fx(16 * q)}px ${fx((-20 - WING_BOXES[i][1]) * q)}px`,
            '--t': `${fx(i * 0.09)}s`,
            '--from': deg(104 - i * 16),
          })
        ).join('')
      )
    );
  return painted(
    w,
    h,
    el(
      'pharaoh-at',
      { left: `${fx(w / 2)}px`, top: `${fx(h / 2 + 62 * q)}px` },
      wing(1) + wing(-1) + part('', SCARAB, [-78, -184, 156, 332])
    ),
    'pharaoh-jewel'
  );
}
/** Make a scarab open its wings again: place is the element it was put in. */
export function spread(place) {
  const jewel = place.querySelector('.pharaoh-jewel');
  if (!jewel || jewel.classList.contains('pharaoh-opening') || still()) return;
  jewel.classList.add('pharaoh-opening');
  setTimeout(() => jewel.classList.remove('pharaoh-opening'), 1300);
}

/** A pharaoh's golden coffin, `size` px tall. Its eyes look about. */
export function coffin(size) {
  const k = (size * 0.96) / 306;
  const [x, foot] = [size / 2, size * 0.98];
  return painted(
    size,
    size,
    screen(oval(x, foot, 52 * k, '#1a0f06', 7 * k, 0.5) + put(COFFIN, x, foot, k)) +
      standing(COFFIN_EYES, x, foot, k, [-20, -272, 40, 20], 'pharaoh-glance', { '--by': `${fx(2.6 * k)}px` })
  );
}

/** The jackal on its shrine, `size` px across, moving the tip of its tail. */
export function jackal(size) {
  const k = (size * 0.95) / 212;
  const [x, y] = [size * 0.52, size * 0.02 + 136 * k];
  return painted(
    size,
    size,
    screen(oval(x, y + 68 * k, 92 * k, '#1a0f06', 9 * k, 0.5) + put(SHRINE + JACKAL, x, y, k)) +
      standing(JACKAL_TAIL, x - 72 * k, y - 8 * k, k, [-20, -4, 32, 72], 'pharaoh-tail', {
        'transform-origin': '62% 6%',
      })
  );
}

/** The procession, walking right across a box of `w` x `h` px: a cat with a stick, geese, a harpist, the king in his chair, a bull. */
export const parade = (w, h) =>
  painted(
    w,
    h,
    `<div class="pharaoh-strip" style="height:${fx(Math.min(h, w * 0.6))}px">${procession(w, Math.min(h, w * 0.6), Math.min(h, w * 0.6) / 150)}</div>`
  );

/** A boat rowed along the river, across a box of `w` x `h` px, a cat asleep on its cabin. */
export const riverBoat = (w, h) =>
  painted(w, h, boating(seeded(5), w, h, Math.min(h / 128, w / 210), 1), 'pharaoh-cut');

/** A marsh across a box of `w` x `h` px: papyrus, ducks taking off, a crocodile and fish. */
export const papyrusMarsh = (w, h) =>
  painted(w, h, marsh(seeded(8), w, h, Math.min(h / 128, w / 210)), 'pharaoh-cut');

/** A lion and a gazelle at a board game, `size` px across. The lion picks up a piece, thinks, and puts it down again. */
export function boardGame(size) {
  const k = (size * 0.95) / 132;
  const [x, foot] = [size / 2, size * 0.86];
  return painted(
    size,
    size,
    screen(put(LION + GAZELLE + GAME_TABLE, x, foot, k)) +
      standing(LION_ARM, x - 30 * k, foot - 48 * k, k, [-4, -8, 34, 22], 'pharaoh-move', {
        'transform-origin': `${fx(4 * k)}px ${fx(8 * k)}px`,
      })
  );
}

/** The queen of the mice, `size` px across, fanned by a cat. */
export function mouseQueen(size) {
  const k = (size * 0.94) / 120;
  const [x, foot] = [size * 0.6, size * 0.94];
  return painted(
    size,
    size,
    screen(put(MOUSE_QUEEN, x, foot, k)) +
      standing(QUEENS_FAN, x - 29 * k, foot - 44 * k, k, [-14, -54, 28, 60], 'pharaoh-fan', {
        'transform-origin': '50% 92%',
      })
  );
}

/** A little hippo of blue pottery, `size` px across. It twitches its ears. */
export function hippo(size) {
  const k = (size * 0.92) / 104;
  const [x, foot] = [size / 2, size * 0.76];
  const ear = [-6, -10, 12, 12];
  return painted(
    size,
    size,
    screen(oval(x, foot, 48 * k, '#1a0f06', 5 * k, 0.45) + put(HIPPO, x, foot, k)) +
      standing(HIPPO_EAR, x - 24 * k, foot - 52 * k, k, ear, 'pharaoh-ear', {
        'transform-origin': '50% 90%',
      }) +
      standing(HIPPO_EAR, x - 35 * k, foot - 50 * k, k * 0.9, ear, 'pharaoh-ear', {
        'transform-origin': '50% 90%',
        '--delay': '.12s',
      })
  );
}

/** A torch on the wall, `size` px tall, burning. */
export function torch(size) {
  const k = (size * 0.94) / 118;
  const [x, y] = [size / 2, size * 0.46];
  let out =
    el('pharaoh-halo', {
      left: 0,
      top: `${fx(size * -0.14)}px`,
      width: `${fx(size)}px`,
      height: `${fx(size)}px`,
    }) + standing(TORCH, x, y, k, [-20, -8, 40, 72]);
  FLAMES.forEach((flame, j) => {
    // (each flame flickers in its own time)
    out += standing(flame, x, y, k, [-20, -50, 40, 56], 'pharaoh-flame', {
      'transform-origin': '50% 94%',
      '--d': `${fx(0.9 + j * 0.23)}s`,
      '--delay': `${fx(-0.31 * j)}s`,
      '--lean': deg([5, -6, 4][j]),
    });
  });
  return painted(size, size, out);
}

/** A beetle, `size` px across, rolling a little sun along. */
export function sunRoller(size) {
  const k = (size * 0.94) / 76;
  const [x, foot] = [size * 0.28, size * 0.66];
  return painted(
    size,
    size,
    standing(oval(4, 0, 34, '#1a0f06', 3.4, 0.45), x, foot, k, [-32, -5, 72, 10]) +
      BEETLE_LEGS.map((legs, i) =>
        standing(legs, x, foot, k, [-14, -7, 30, 8], 'pharaoh-scuttle', { '--delay': `${-0.16 * i}s` })
      ).join('') +
      standing(BEETLE, x, foot, k, [-18, -21, 46, 22]) +
      standing(SUNBALL, x + 37 * k, foot - 15 * k, k, [-16, -16, 32, 32], 'pharaoh-sun', { '--d': '7.2s' })
  );
}

/** One of the jars that stand in tombs, `size` px tall. `lid`: whose head is on it, 'falcon', 'jackal' or 'man'. */
export function lidJar(size, lid = 'falcon') {
  const k = (size * 0.94) / 94;
  return painted(
    size,
    size,
    screen(
      oval(size / 2, size * 0.97, 25 * k, '#1a0f06', 3.6 * k, 0.45) +
        put(canopic(lid), size / 2, size * 0.97, k)
    )
  );
}

/** LETTERSPHERE in hieroglyphs, in the ring that goes round a royal name, `size` px tall. */
export function royalName(size) {
  const k = (size * 0.95) / (NAME_TALL + 46);
  let y = 0;
  let signs = '';
  for (const [row, h] of NAME) {
    signs += row
      .map(([what, x, dy]) =>
        put(sign(what, SIGNS[what].colour === OCHRE ? '#8f5a16' : undefined, '#e6cb98'), x, y + dy, 1)
      )
      .join('');
    y += h + ROW_GAP;
  }
  return painted(
    size,
    size,
    screen(
      put(
        nameRing(NAME_TALL, '#8f3f22', '#d9b880') + signs,
        size / 2,
        size * 0.5 - (NAME_TALL / 2 + 3) * k,
        k
      )
    )
  );
}

/** A table heaped with bread, a goose, figs and lilies, `size` px across. */
export const feast = (size) =>
  painted(size, size, screen(put(OFFERINGS, size / 2, size * 0.9, (size * 0.95) / 92)));

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

// The painters' colours, as they were: ground from stones and soot.
const RED = '#b04a2b';

const OCHRE = '#dda33c';

const BLUE = '#2f6ea3';

const GREEN = '#3f9c86';

const WHITE = '#f3e6c6';

const BLACK = '#1b120d';

const SKIN = '#a65c35';

const DUSK = '#7d4326';

const INK = '#4a2413';

/**
 * w, h: how wide and tall a sign is. colour: what it's painted in. draw: its drawing in the
 * colour c, with thin lines on it in k. Birds and beasts look to the left.
 */
const SIGNS = {
  // a reed leaf
  reed: {
    w: 13,
    h: 40,
    colour: GREEN,
    draw: (c, k) =>
      area('M6.5 33C1.4 27 .4 11 5 0C11.6 6 13.6 23 6.5 33Z', c) +
      line('M6.5 32V39', c, 2.2) +
      line('M5.4 6C7 14 7 24 6.5 32', k, 0.9),
  },
  // a loaf of bread
  loaf: { w: 18, h: 9, colour: OCHRE, draw: (c) => area('M0 9A9 8.6 0 0 1 18 9Z', c) },
  // an open mouth
  mouth: {
    w: 32,
    h: 10,
    colour: RED,
    draw: (c, k) => area('M0 5Q16-6 32 5Q16 16 0 5Z', c) + line('M5 5H27', k, 1.3),
  },
  // a folded cloth
  cloth: { w: 12, h: 36, colour: BLUE, draw: (c) => line('M3 34.5V6.2A3.5 3.5 0 0 1 10 6.2V18', c, 3.4) },
  // a reed mat
  mat: {
    w: 16,
    h: 16,
    colour: GREEN,
    draw: (c, k) => block(0, 0, 16, 16, c, 1) + line('M3 5.4H13M3 10.6H13', k, 1.1),
  },
  // a shelter of reeds, from above
  shelter: { w: 26, h: 18, colour: BLUE, draw: (c) => line('M1.7 16.4V1.7H24.3V16.3H9.5V8.7H17', c, 3.2) },
  // ripples of water
  water: {
    w: 40,
    h: 8,
    colour: BLUE,
    draw: (c) => line('M1.5 6L5 2L8.5 6L12 2L15.5 6L19 2L22.5 6L26 2L29.5 6L33 2L36.5 6L38.5 3.7', c, 2.4),
  },
  // a lion lying down
  lion: {
    w: 46,
    h: 25,
    colour: OCHRE,
    draw: (c, k) =>
      line('M41 12C46.5 10 47 4 42.6 2', c, 2.4) +
      area(
        'M12 24.5H43.6C45.8 24.5 45.8 21.4 43.6 21.3H40.4C43.4 15 42.4 8.6 36 8C30 7.4 24.6 9 19.6 8.8C18.6 4.2 14.4.6 9.8 1.4C6.2 2 4.8 4.8 3.8 7.2L1.2 9.6C.4 11 1.4 12.6 3 12.6L6 13C6.8 15.4 7.2 17.6 7.2 20.4L1.8 21.3C.2 21.6.2 24.5 1.8 24.5Z',
        c
      ) +
      line('M13 3.2C17.4 8 17 15 12.6 19.4M28 21C28 16.4 32 13.6 36.4 15.4', k, 1.2) +
      oval(6.4, 6.8, 0.9, k),
  },
  // an owl, which looks out at you
  owl: {
    w: 26,
    h: 38,
    colour: OCHRE,
    draw: (c, k) =>
      line('M10 32V36.6H4.6M14.4 33.6V36.6H10', c, 1.9) +
      area(
        'M10 .6C3.8.6 1.4 5 2 9.6C1.2 18 3.4 28.4 11.6 32.6L24.6 37.4C24.4 30 19.8 22 18.4 11.4C18.4 5 15.6.6 10 .6Z',
        c
      ) +
      oval(6.4, 7.4, 2.5, k) +
      oval(13.2, 7.4, 2.5, k) +
      oval(6.4, 7.4, 1.1, c) +
      oval(13.2, 7.4, 1.1, c) +
      line('M9.8 9L9.8 12M16 15C16 22 18 28 22 34', k, 1.1),
  },
  // a quail chick
  chick: {
    w: 25,
    h: 33,
    colour: OCHRE,
    draw: (c, k) =>
      line('M10.6 26V31.6H5M15 26V31.6H10.4', c, 1.9) +
      area(
        'M8.6.8C4 .8 2.2 4.4 3 7.6L.6 9.8L4.2 10.4C2.4 17 4 25 11.4 27C18 28.6 24 25 24.4 18.4C21 18.6 16.4 17.4 14.4 11.8C15 5 13 .8 8.6.8Z',
        c
      ) +
      oval(7, 5.6, 1, k) +
      line('M10 17.4C12 22 17 23.6 21.6 21.8', k, 1.1),
  },
  // a falcon
  falcon: {
    w: 28,
    h: 38,
    colour: BLUE,
    draw: (c, k) =>
      line('M11.6 32V36.6H5.6M16 34V36.6H11', c, 1.9) +
      area(
        'M9.4.8C4.6.8 2.4 4.4 2.9 8L.6 10.8C2 12 4 11.6 5.2 11C6 14.4 5 17.4 5 21C5 28 9 32.6 14.4 33.6L24 37.6L27.4 37L19.4 22C18.4 14 17.4 8 14.8 3.6C13.4 1.6 11.4.8 9.4.8Z',
        c
      ) +
      oval(7.6, 5.6, 1.1, k) +
      line('M7.4 8.4C6.8 10 7.4 11.4 9 12M11 15C10.4 22 13.6 28.6 20 31.4', k, 1.2),
  },
  // the eye of Horus, which protects
  eye: {
    w: 40,
    h: 29,
    colour: BLUE,
    draw: (c) =>
      line('M2.6 5.6Q18-3 37.4 5.4', c, 3) +
      line('M2.6 14.4Q19 4.4 37 13.4Q20 23 2.6 14.4Z', c, 2.4) +
      oval(19.4, 13.6, 4.7, c) +
      line('M17 20V27.4', c, 2.8) +
      line('M24 19.4C26 25 31.6 28 35.4 25.4C37.6 23.4 36 20.4 33.6 22', c, 2.3),
  },
  // the sign for life
  ankh: {
    w: 20,
    h: 37,
    colour: OCHRE,
    draw: (c) =>
      `<ellipse cx="10" cy="9.6" rx="5.6" ry="7.8" style="stroke:${c};stroke-width:3.6"/>` +
      line('M2.2 19.8H17.8', c, 3.8) +
      line('M10 19V35', c, 3.8),
  },
  // a pillar: the sign for lasting
  djed: {
    w: 18,
    h: 36,
    colour: GREEN,
    draw: (c, k) =>
      area('M5.6 36L7 14H11L12.4 36Z', c) +
      [2, 6.2, 10.4, 14.6].map((y) => block(1.4, y, 15.2, 3, c, 1)).join('') +
      line('M4 34H14', k, 1),
  },
  // a scepter with an animal's head
  scepter: {
    w: 16,
    h: 40,
    colour: RED,
    draw: (c) =>
      line('M9.4 9V34.4M9.4 34.4L6.4 38.4M9.4 34.4L12.4 38.4', c, 2.4) +
      area('M10.8 9.6L14.8 4.6C12.6 1.4 8.4.2 5.2 2L1 8.2L5.6 7.4L8.4 9.8Z', c),
  },
  // a scarab beetle
  beetle: {
    w: 24,
    h: 31,
    colour: BLACK,
    draw: (c, k) =>
      line('M6 12L1.6 7V3M18 12L22.4 7V3M5 18L1.4 20V24M19 18L22.6 20V24M7 25L4 30M17 25L20 30', c, 1.8) +
      oval(12, 19, 8, c, 10) +
      oval(12, 8, 5.4, c, 4.2) +
      line('M12 12V28M5 13.4Q12 10.4 19 13.4', k, 1.1),
  },
  // the sun
  sun: { w: 17, h: 17, colour: RED, draw: (c, k) => oval(8.5, 8.5, 8, c) + oval(8.5, 8.5, 2.4, k) },
  // a horned viper
  viper: {
    w: 42,
    h: 15,
    colour: GREEN,
    draw: (c, k) =>
      line('M6 6L4.4 1.4M8.4 5.6L9 1.2', c, 1.6) +
      line('M7 8C13 13 17 13 22 10C28 7 34 9 40 13', c, 3.6) +
      oval(6.4, 8, 4.4, c, 3) +
      oval(5, 7.4, 0.8, k),
  },
  // a leg and its foot
  leg: {
    w: 17,
    h: 34,
    colour: SKIN,
    draw: (c) =>
      area(
        'M4.4 0H10.6C11.4 10 10 18 10.6 27.4L16.4 31C17.2 32 16.8 34 15 34H3.4C2 34 1.8 32 2.6 30.6C5.6 22 2.6 12 4.4 0Z',
        c
      ),
  },
  // a basket with a handle
  basket: {
    w: 34,
    h: 14,
    colour: OCHRE,
    draw: (c, k) =>
      `<circle cx="29.6" cy="4.6" r="3" style="stroke:${c};stroke-width:1.9"/>` +
      area('M0 1.6H28C27 9.4 21 13.8 14 13.8C7 13.8 1 9.4 0 1.6Z', c) +
      line('M4 5H24M7.4 8.6H20.6', k, 0.9),
  },
  // a house, from above
  house: { w: 28, h: 16, colour: BLUE, draw: (c) => line('M10 14.3H1.7V1.7H26.3V14.3H18', c, 3.2) },
  // a tall vase
  vase: {
    w: 15,
    h: 37,
    colour: RED,
    draw: (c, k) =>
      area(
        'M4.4 0H10.6V3H9.4V9C14 13 14.6 19 12 24C10.4 28 9.4 31 9.4 34H12V37H3V34H5.6C5.6 31 4.6 28 3 24C.4 19 1 13 5.6 9V3H4.4Z',
        c
      ) + line('M3 14.4H12', k, 1),
  },
  // a star
  star: {
    w: 21,
    h: 20,
    colour: OCHRE,
    draw: (c) =>
      line('M10.5 10.6V1.6M10.5 10.6L19.4 8M10.5 10.6L16 18.4M10.5 10.6L5 18.4M10.5 10.6L1.6 8', c, 3),
  },
  // the feather of truth
  feather: {
    w: 13,
    h: 39,
    colour: GREEN,
    draw: (c, k) =>
      area('M4 39V11C4 3.6 8.4-.6 12 2.4C13 5.4 10.4 7.4 9.4 9.6C10.2 19 9 30 6.4 38.6Z', c) +
      line('M6.6 36C6.6 26 6.6 18 6.4 10', k, 0.9),
  },
  // a man sitting down
  man: {
    w: 22,
    h: 32,
    colour: RED,
    draw: (c, k) =>
      area('M8.4 12C5 13 3.4 15.6 3 18.6L.8 22.4V31.6H21C21.8 25 20 16.6 15.4 12Z', c) +
      area(
        'M6.2 10.6L5.6 8.2L4 7.4L5.8 4.6C6.4 1.6 9 .2 11.8.6C15.8 1 17.6 4.4 16.8 8.4L16 11.6L9.8 11.4Z',
        c
      ) +
      line('M9.4 4.4C11.4 5.4 12 7.6 11 10.6M8 24.8L14 17.4M6.6 31V25.6H14.6', k, 1.1),
  },
};

/** One sign (`what`: a name in SIGNS) in the colour c, its lines in k. */
const sign = (what, c = SIGNS[what].colour, k = '#c9a56b') => SIGNS[what].draw(c, k);

// Painted people face right, their feet at y = 0, grown-ups about 100 tall. Their legs are
// drawn apart from the rest of them, straight down from the hips: a whole row of legs is
// one picture, and leaning that picture (skewX) makes everybody in it take a step.
const HIP = 46;

const LOW = 25;

/** A leg from the hip at (x, -46) to its flat foot, in the colour `skin`. */
function legOf(x, skin) {
  return area(
    `M${fx(x - 4)}-46H${fx(x + 4)}C${fx(x + 4)}-36 ${fx(x + 2.8)}-30 ${fx(x + 3)}-24C${fx(x + 4.2)}-16 ${fx(x + 2.6)}-8 ${fx(x + 2.8)}-3.6L${fx(x + 11)}-1.7Q${fx(x + 12)}-.2 ${fx(x + 10.6)} 0H${fx(x - 2.8)}C${fx(x - 3.2)}-8 ${fx(x - 4.6)}-16 ${fx(x - 3)}-24C${fx(x - 2.8)}-30 ${fx(x - 4.2)}-36 ${fx(x - 4)}-46Z`,
    skin
  );
}

/** A head in profile on its neck, about (0, 0) at the shoulders. `wig`: its colour; `more`: what's worn on it. */
function headOf(wig = BLACK, more = '', skin = SKIN) {
  return (
    area('M-3 1.5V-5H3.4V1.5Z', skin) +
    area(
      'M-3-18C2.4-19.6 6.4-17.4 6.8-14.2L7.1-12.4L9.6-9.2L7.8-8.2L8.4-6.8L7.6-6L7.6-4.4C7-2.4 3.4-2 .8-3.2L-5-9Z',
      skin
    ) +
    area(
      'M6.8-14.6C5.4-20.6-3-22.6-7.8-18.4C-11.4-14.6-11.6-6-10.6 2.6H-1.8C-2.6-2.4-1.8-7 .5-10.2C2.2-12.4 4.6-13.6 6.8-14.6Z',
      wig
    ) +
    area('M1.6-11Q4.6-13.4 7.3-11.1Q4.8-9.6 1.6-11Z', '#f6ecd2') +
    oval(4.8, -11.3, 1.15, BLACK) +
    line('M1.6-11L-1-10.7M1.4-14Q4.6-15.5 7.2-13.8', BLACK, 0.85) +
    more
  );
}

/** The chest and shoulders, seen from the front as painters had it, down to the waist at y = -54; and a broad collar in `bands` (two colours). */
function chest(bands = [BLUE, RED], skin = SKIN) {
  return (
    area(
      'M-13-75.6C-12.4-78.4-9-79.4-3-79.6H3C9-79.4 12.4-78.4 13-75.6C12-69 8.6-62 7.6-53H-6.8C-7.8-62-12-69-13-75.6Z',
      skin
    ) +
    area('M-8.6-79.6Q0-63.4 8.6-79.6L6-79.9Q0-69-6-79.9Z', bands[0]) +
    area('M-6-79.9Q0-69 6-79.9L3.6-80Q0-73.4-3.6-80Z', bands[1]) +
    line('M-8.2-78Q0-64 8.2-78', OCHRE, 0.9)
  );
}

/** A white kilt with its pleats, from the waist to the knees. */
const KILT =
  area('M-7.2-56H7.8L12.4-26.6C6-24.6-3-24.6-9.4-26.6Z', WHITE) +
  line('M-9.4-26.6L-7.2-56M12.4-26.6L7.8-56M-9.4-26.6C-3-24.6 6-24.6 12.4-26.6', INK, 0.8) +
  line('M-3-52L-5-27M1-52V-26M5-52L7-26.6', '#cdb98f', 0.9) +
  area('M.4-53.6L9.6-26.2L3.4-25.6Z', '#fff8e4') +
  area('M-7.4-57.4H8V-52.8H-7.2Z', OCHRE);

/** An arm along the path d, and its hand at (x, y). */
function armOf(d, x, y, skin = SKIN) {
  return line(d, skin, 4.4) + oval(x, y, 2.9, skin, 2.6);
}

const LOTUS = // a lotus flower, standing on (0, 0), about 17 tall
  area('M0 0C-5-3-9-9-9.4-15L-5-11L-3-17L0-11.6L3-17L5-11L9.4-15C9-9 5-3 0 0Z', '#5f97c4') +
  area('M0 0C-2-4-2.4-9 0-12.6C2.4-9 2-4 0 0Z', WHITE) +
  area('M0 0C-3.4-1.6-6-4.4-7-7.6C-3.6-6.8-1.2-4 0 0C1.2-4 3.6-6.8 7-7.6C6-4.4 3.4-1.6 0 0Z', GREEN);

const JAR = // a tall jar, its foot at (0, 0), 34 tall
  area(
    'M-3 0H3C5-6 9-12 8.4-19C8-24 4.4-26 4-29H5.4V-33H-5.4V-29H-4C-4.4-26-8-24-8.4-19C-9-12-5-6-3 0Z',
    '#c4703a'
  ) +
  line('M-8-20H8M-7.4-15.6H7.4', BLUE, 2) +
  line('M-5.8-10.6H5.8', WHITE, 1.4);

const FRUIT = // a tray of figs, grapes and bread, its foot at (0, 0), 44 wide
  oval(-11, -9, 6.4, '#7a3560', 5.6) +
  oval(-1, -11.4, 6.4, '#c4563a', 6) +
  oval(9.6, -9, 6.6, '#7a3560', 5.6) +
  oval(4, -15.6, 5, '#86a545', 4.6) +
  oval(-7, -15, 4.6, '#d08b3a', 4.2) +
  line('M-14-14L-18-21M14-13L19-20', GREEN, 1.8) +
  area('M-22-7H22C19-2 12 0 0 0C-12 0-19-2-22-7Z', OCHRE) +
  line('M-19-4.6H19M-14-2H14', '#9c6a22', 0.9);

/** The striped headcloth of a pharaoh, the cobra on his brow and his false beard, for headOf's `more`. */
const ROYAL =
  area(
    'M7-13.6C6-21.6-4-24-9.4-19.6C-14-15-15-3-15.6 8.4H-4C-4.6 0-3.4-7 .3-10.6C2.4-12.6 4.8-13.2 7-13.6Z',
    OCHRE
  ) +
  line(
    'M-9.6-17L.6-14.4M-12-11.6L-2.4-9.4M-13.4-6L-4-5M-14.4-.6L-4.2 0M-14.8 4.8L-4 4.8M-4.4-21.4L3.4-16.4',
    '#2b5f94',
    2.2
  ) +
  line('M-.2-13.2Q4-16 7.4-14', '#2b5f94', 2) +
  line('M6.8-15.4C10.4-15.4 9.6-19.4 7.4-19.4C6-19.4 6-21.8 8-22.4', OCHRE, 2) +
  line('M7.6-3.4L10 5.4', '#2b5f94', 3);

// Somebody in the procession: `w`, how much room they take; `body`, all of them but their legs; and
// `far` and `near`, the legs of each side, for whichever row they belong to (HIP or LOW).
const JAR_BEARER = {
  w: 62,
  body:
    armOf('M11-75L15-61L13-49', 13, 46.8 * -1) +
    line('M13-49L15-33', OCHRE, 1.2) +
    put(LOTUS, 15, -32, 0.62, -0.62) +
    chest() +
    KILT +
    put(headOf(), 0, -79, 1) +
    put(JAR, -11, -83, 0.95) +
    armOf('M-11-75L-19-84L-12-93', -11, -93.6),
  [HIP]: [legOf(-2.6, DUSK), legOf(2.6, SKIN)],
};

const FRUIT_BEARER = {
  w: 62,
  body:
    armOf('M-11-75L-17-62L-14-50', -13.6, -47.6) +
    chest([GREEN, OCHRE]) +
    KILT +
    put(headOf(), 0, -79, 1) +
    put(FRUIT, -1, -99, 0.88) +
    armOf('M11-75L18.6-86L13-99', 12.4, -100),
  [HIP]: [legOf(-2.6, DUSK), legOf(2.6, SKIN)],
};

const HARPIST = {
  w: 78,
  // (the dress goes down to the ankles)
  body:
    armOf('M10-75L22-66L30-73', 31.4, -74, DUSK) +
    line('M36-104C46-84 44-52 26-24', '#8a4a24', 4.4) +
    area('M36-32C28-20 18-16 8-20C14-28 22-34 30-38Z', OCHRE) +
    line('M37-102L14-23M39.6-95L17.6-24M41.4-87L21.4-25.6M42-78L25-28M41.4-68L28-31', '#efe0bb', 0.8) +
    area('M36-104C32-108 34-113 39-112C43-110 41-105 36-104Z', OCHRE) +
    area(
      'M-13-75.6C-12.4-78.4-9-79.4-3-79.6H3C9-79.4 12.4-78.4 13-75.6C11.4-68 8-62 7.4-54C10-40 11.4-22 12-7H-9C-9.4-24-8.4-40-6.8-54C-7.8-62-12-69-13-75.6Z',
      WHITE
    ) +
    line('M7.4-54C10-40 11.4-22 12-7H-9C-9.4-24-8.4-40-6.8-54M-2-52L-3.6-8M2.6-52L5-8', INK, 0.8) +
    area('M-8.6-79.6Q0-63.4 8.6-79.6L6-79.9Q0-69-6-79.9Z', RED) +
    area('M-7-56H7.6L8-50.6C3-49-3-49-7.2-50.6Z', BLUE) +
    put(
      headOf(
        BLACK,
        line('M-8.8-16.4Q0-21.6 6.6-15', OCHRE, 1.7) +
          area('M-6-20C-5-26 3-27.4 4-20.6C1-22-3-22-6-20Z', WHITE)
      ),
      0,
      -79,
      1
    ) +
    armOf('M-10-75L2-62L17-60', 19, -60),
  [HIP]: [legOf(-1.4, DUSK), legOf(3.4, SKIN)],
};

const FAN_BEARER = {
  w: 58,
  body:
    line('M14-34V-112', '#8a4a24', 2.4) +
    area('M14-101C-3-104-8-117-4-124C6-131 22-131 32-124C36-117 31-104 14-101Z', WHITE) +
    line(
      'M14-101L-3.4-119M14-101L2-126.6M14-101L10-129M14-101L18-129M14-101L26-126.6M14-101L31.4-119',
      '#2b5f94',
      2.4
    ) +
    area('M14-99C8-100 5-105 7-109C11-112 17-112 21-109C23-105 20-100 14-99Z', RED) +
    armOf('M10-75L18-69L14-60', 14, -58.6) +
    chest([RED, OCHRE]) +
    KILT +
    put(headOf(), 0, -79, 1) +
    armOf('M-10-75L-1-64L12-73', 14, -74),
  [HIP]: [legOf(-2.6, DUSK), legOf(2.6, SKIN)],
};

const SHADE = '#9c6a22';

/** A small bearer (put to scale by KING), one shoulder under the pole of the chair. */
const PORTER =
  armOf('M-11-75L-18-62L-12-52', -11.6, -50) +
  chest([OCHRE, GREEN]) +
  KILT +
  put(headOf(), 0, -79, 1) +
  armOf('M11-75L18-68L13-80', 13, -82);

const PORTERS = [-62, -42, 42, 62];

const KING = {
  w: 176,
  body:
    PORTERS.map((x) => put(PORTER, x, 0, 0.55)).join('') +
    // the chair on its poles
    line('M-82-45H82', '#8a4a24', 3.6) +
    line('M-84-45H-78M78-45H84', OCHRE, 4.6) +
    block(-32, -52, 66, 7, OCHRE, 1) +
    line('M-30-48.5H32', BLUE, 1.8) +
    block(-19, -73, 35, 21, BLUE, 1) +
    line('M-15-69V-56M-9-69V-56M-3-69V-56M3-69V-56M9-69V-56', OCHRE, 1.8) +
    line('M-18-73L-23-106C-24-110-28-111-29-107', OCHRE, 4.6) +
    line('M-17-76L-20-98', RED, 4) +
    block(-21, -76.5, 39, 4.6, OCHRE, 1) +
    // the king: his legs, his chest, his arms crossed over the crook and the flail
    line('M20.5-73V-53', SKIN, 5.4) +
    area('M17.6-55H29.6Q31-52 29-52H17.6Z', SKIN) +
    area('M-15-79C-4-83 12-83 21-80C25-78.6 25-72 23.6-66H16L13-71L-15-73Z', WHITE) +
    line('M-12-75.6L13-77M-2-81L16-72M8-82L22-72', '#cdb98f', 0.9) +
    line('M-15-79C-4-83 12-83 21-80C25-78.6 25-72 23.6-66H16L13-71L-15-73Z', INK, 0.8) +
    put(chest([BLUE, RED]), -5, -28, 0.92) +
    line('M3-80L14-101C16-106 22-105 21-100', OCHRE, 2.2) +
    line('M8.6-90L10.4-93.6M12.4-97.4L14.2-101', BLUE, 2.4) +
    line('M0-82L-13-101', OCHRE, 2) +
    line('M-13-101L-20-96M-13-101L-19-92M-13-101L-16.6-90', RED, 1.6) +
    armOf('M-15.6-96L-10-86L2-84', 4, -84, DUSK) +
    armOf('M5.6-96L4-88L-5-85', -6.4, -85.4) +
    put(headOf('#9c6a22', ROYAL), -5, -101, 0.94),
  [LOW]: [
    PORTERS.map((x) => put(legOf(-2.6, DUSK), x, 0, 0.55)).join(''),
    PORTERS.map((x) => put(legOf(2.6, SKIN), x, 0, 0.55)).join(''),
  ],
};

/** A beast's leg from (x, -30) to its hoof, in the colour c. */
function hoofed(x, c) {
  return (
    area(
      `M${x - 5}-31H${x + 5}C${x + 4}-22 ${x + 1.8}-18 ${x + 2.2}-11L${x + 2.6}-3H${x - 2.6}L${x - 2}-11C${x - 2.4}-18 ${x - 5.4}-22 ${x - 5}-31Z`,
      c
    ) + area(`M${x - 2.6}-3.4H${x + 2.6}L${x + 4} 0H${x - 3}Z`, BLACK)
  );
}

const BULL = {
  w: 128,
  body:
    // the man in front, the rope over his shoulder
    line('M8-54C22-50 34-56 44-66', '#d8c08c', 1.6) +
    put(
      armOf('M11-75L17-62L13-52', 12.6, -50) +
        chest([RED, GREEN]) +
        KILT +
        put(headOf(), 0, -79, 1) +
        armOf('M-11-75L-17-65L-9-70', -7, -70.6),
      46,
      0,
      0.98
    ) +
    // the bull
    put(
      line('M-41-47C-47-42-46-32-48-24', WHITE, 3) +
        area('M-50-26L-45.6-26L-46-12Q-49-9-50.4-13Z', BLACK) +
        line('M36-65C30-71 32-80 40-83', '#cbb68a', 4) +
        line('M39-65C43-70 50-70 52-78', '#e6d6ae', 4) +
        area(
          'M-41-47C-40-52-34-53-26-52C-12-50.5 4-52 14-55C22-57.4 28-62 35-65C40-66 44-62 46-58L53.4-49.6C54.4-47 52.6-44.4 49.4-44.6L42-46C38-42 36-36 31-30C26-24 16-23.4 8-23.6C-4-24-16-24.6-26-27C-35-29-42-36-41-47Z',
          WHITE
        ) +
        area('M-36-51C-28-54-18-52-17-45C-16-38-26-34-32-37C-38-40-41-48-36-51Z', '#6b2f1c') +
        area('M0-52C8-54 16-52 16-45C15-38 6-37 2-41C-2-45-4-50 0-52Z', '#6b2f1c') +
        area('M26-61C32-66 38-66 40-62C38-57 32-52 27-53C23-55 23-58 26-61Z', '#6b2f1c') +
        line(
          'M-41-47C-40-52-34-53-26-52C-12-50.5 4-52 14-55C22-57.4 28-62 35-65C40-66 44-62 46-58L53.4-49.6C54.4-47 52.6-44.4 49.4-44.6L42-46C38-42 36-36 31-30C26-24 16-23.4 8-23.6C-4-24-16-24.6-26-27C-35-29-42-36-41-47Z',
          INK,
          0.8
        ) +
        area('M33-62L24-64.6L31-57.6Z', WHITE) +
        line('M28-59C30-50 34-44 40-44.6', RED, 3) +
        oval(43.4, -57, 1.7, BLACK) +
        oval(50.6, -48.4, 0.9, BLACK),
      -22,
      0,
      1
    ),
  [HIP]: [put(legOf(-2.6, DUSK), 46, 0, 0.98), put(legOf(2.6, SKIN), 46, 0, 0.98)],
  [LOW]: [hoofed(-5, '#d9c69c') + hoofed(-55, WHITE), hoofed(2, WHITE) + hoofed(-47, '#d9c69c')],
};

const CAT = '#d79a45';

/** A goose that waddles to the right, its feet (drawn apart) at x = 0. */
const GOOSE =
  area(
    'M-15-13C-12-20-4-21 3-19C8-18 9-22 8.6-27C8.2-31.4 12-33.4 14.8-31.4L14.8-28C13.4-24 14.6-18 12-13C9-7-2-5.6-8-8L-18-12.4Z',
    WHITE
  ) +
  area('M-15-14C-9-19-2-18.6 5-16C3-10.6-3-9-8-10.4L-17-12.4Z', '#6f97b4') +
  line('M-13-13.4C-7-12-1-12.6 4-15.6M-9-16C-4-15-1-15.6 2-17', '#3f6a8c', 0.9) +
  line(
    'M-15-13C-12-20-4-21 3-19C8-18 9-22 8.6-27C8.2-31.4 12-33.4 14.8-31.4L14.8-28C13.4-24 14.6-18 12-13C9-7-2-5.6-8-8',
    INK,
    0.8
  ) +
  area('M14.4-31.6L20-29.2L14.6-27.6Z', '#d9772c') +
  oval(12, -30, 0.95, BLACK);

/** A goose's two feet, at x. */
function webbed(x) {
  return (
    line(`M${x - 1}-9V-1`, '#d9772c', 1.6) + area(`M${x - 2.4} 0L${x - 1.2}-2.6L${x + 4.4} 0Z`, '#d9772c')
  );
}

/** A cat's leg from its hip at (x, -25) to the paw. */
function pawed(x, c) {
  return area(
    `M${x - 5.6}-27H${x + 4.4}C${x + 5}-19 ${x + 1}-14 ${x - 0.4}-9L${x + 1}-3.4L${x + 5.6}-2.4Q${x + 7}-.2 ${x + 5} 0H${x - 3}C${x - 4}-4 ${x - 4.4}-8 ${x - 4}-11C${x - 6}-16 ${x - 6.4}-21 ${x - 5.6}-27Z`,
    c
  );
}

const GEESE = {
  w: 136,
  // the cat, its bundle on a stick over the shoulder, and three geese before it
  body:
    put(
      line('M-7-25C-16-22-22-28-19-36C-17-41-12-39-14-34', CAT, 3.6) +
        line('M17-47L-20-63', '#8a4a24', 2) +
        area('M-21-63C-27-58-27-49-21-46.6C-15-45-11-50-13-56C-14-60-17-62-21-63Z', RED) +
        line('M-24-56C-20-53-16-53-13-55', WHITE, 1.2) +
        area('M-9.6-24C-11.6-36-8-46-2-50.6L7-49.6C11-42 11-32 8.6-24Z', CAT) +
        area('M2-49.6L7-49.6C11-42 11-32 8.6-24L2.6-24.4C5-33 5-42 2-49.6Z', '#f0d59a') +
        line('M-9-42L-3-41M-10.4-36L-4-35M-10.4-30L-4-29.4', '#8a5320', 1.7) +
        area(
          'M-2.6-60L-3-70.6L4-66C6-66.4 8-66.2 9.6-65.6L15-70.4L14.6-59.6C18.6-57 18.4-51.6 14-50.6C8-49-.6-50-2.6-54.6Z',
          CAT
        ) +
        line('M3-65.4L3.6-61.6M6.4-66L6.6-62', '#8a5320', 1.5) +
        area('M8-59.8Q11.4-62 14-59.4Q11-57.8 8-59.8Z', '#f6ecd2') +
        oval(11.6, -59.7, 1.05, BLACK) +
        line('M17-56.6L15.4-54.6L12-53.6', BLACK, 0.9) +
        line('M14-55L22-57M14-54L22-53.4', '#f6ecd2', 0.6) +
        line('M22-4V-46C22-53 30-53 29-47', '#8a4a24', 2) +
        line('M-2-46L8-38L20-37', CAT, 4) +
        line('M4-46L14-51L17-47', CAT, 4),
      -40,
      0,
      1.02
    ) +
    put(GOOSE, 6, 0, 1) +
    put(GOOSE, 30, 0, 0.92) +
    put(GOOSE, 53, 0, 1.04),
  [LOW]: [
    put(pawed(-3, '#b57c33'), -40, 0, 1.02) + webbed(4) + webbed(33) + webbed(51),
    put(pawed(4, CAT), -40, 0, 1.02) + webbed(9) + webbed(28) + webbed(56),
  ],
};

/** The procession, from its tail to its head: they walk to the right. */
const MARCH = [GEESE, JAR_BEARER, HARPIST, FAN_BEARER, KING, FRUIT_BEARER, BULL];

// A lion and a gazelle at a game table: a joke that a real papyrus tells, three thousand
// years old. The lion's arm is drawn apart, about its shoulder: it never gets to move.
const STOOL =
  line('M-10-19L10 0M10-19L-10 0', '#8a4a24', 2.6) +
  block(-12, -22, 24, 4, RED, 1.6) +
  line('M-12-18H12', OCHRE, 1);

const LION =
  put(STOOL, -37, 0, 1) +
  line('M-48-24C-60-22-64-32-58-40', OCHRE, 3) +
  oval(-57.6, -41, 3.4, '#8a4a1e', 4) +
  area('M-49-22C-53-34-47-48-36-54L-24-52C-20-42-21-30-23-22Z', OCHRE) +
  area(
    'M-47-32C-38-36-26-34-19-29C-14-25-14-18-14.4-9L-13.6-4.4L-7-3Q-5.4 0-7.4 0H-20L-21.4-15C-29-17-40-16.6-47-20.6Z',
    OCHRE
  ) +
  line('M-45-31C-37-34-27-32-20.6-27', SHADE, 1) +
  area('M-37-46C-47-52-47-70-36-76C-26-80-15-75-13-66C-12-56-18-46-27-44.6Z', '#8a4a1e') +
  line('M-41-52C-44-60-41-69-34-73M-35-48C-39-56-37-66-30-71', '#b56a2c', 1.2) +
  area(
    'M-31-70C-26-75-17-73-14-67.6L-11.6-63.4C-9-61.6-8.4-57.4-11-55.6C-16-52.6-25-53-29-57C-32-61-33-66-31-70Z',
    OCHRE
  ) +
  oval(-30.6, -71, 3.6, OCHRE) +
  oval(-30.6, -71, 1.7, '#8a4a1e') +
  area('M-21.6-65.4Q-18-67.8-15-65Q-18-63.4-21.6-65.4Z', '#f6ecd2') +
  oval(-17.8, -65.3, 1.1, BLACK) +
  area('M-12-63.8L-9-61L-12-60Z', BLACK) +
  line('M-11.4-59.6C-13-56.6-17-56-20-57.6', BLACK, 1);

const LION_ARM =
  line('M0 0L11 9L22 5', OCHRE, 4.6) + oval(23, 4.6, 3, OCHRE) + area('M21-1H26L25 5H22Z', BLUE);

const GAZELLE =
  put(STOOL, 38, 0, -1, 1) +
  area('M49-22C54-32 50-44 41-50L31-48C26-40 25-30 25-22Z', '#c98d52') +
  area('M31-48C26-40 25-30 25-22L31-22C31-32 32-40 36-48.6Z', WHITE) +
  area(
    'M47-31C38-35 27-33 21-29C16-25 15-18 15.6-10L13.6-3.4L8-2.4Q6.6 0 8.4 0H19L21.6-15C29-17 40-16.6 47-20.6Z',
    '#c98d52'
  ) +
  area('M41-49C44-56 42-64 37-70L28-67C30-60 28-54 30.6-47Z', '#c98d52') +
  line('M36-72C38-82 48-86 50-97M33-73C32-84 40-90 39-101', '#3a2215', 2.8) +
  area('M37-69L47.6-73.6L41-65.6Z', '#c98d52') +
  area(
    'M38-70C36-75 29-76 25-72.6L13-65.6C11-63.6 12.4-60.4 15.6-60.6L27-60.6C33-60 38-64 38-70Z',
    '#c98d52'
  ) +
  line('M31-73L18-64.4', WHITE, 1.6) +
  area('M24-69.6Q27.4-72 30.4-69.4Q27.4-67.6 24-69.6Z', '#f6ecd2') +
  oval(26.8, -69.5, 1.1, BLACK) +
  oval(13.6, -63.6, 1.3, BLACK) +
  line('M14.6-61C17-59.6 20-59.8 22-61.4', BLACK, 0.9) +
  line('M34-45L24-50L20-60', '#c98d52', 4) +
  line('M31-43L21-37L15-39', '#c98d52', 4);

const GAME_TABLE =
  line('M-13-24L-15 0M13-24L15 0M-14-8H14', '#8a4a24', 2.6) +
  block(-18, -30, 36, 7, OCHRE, 1.4) +
  line('M-16-26.5H16', BLUE, 2) +
  [-13, -4, 5]
    .map((x) => area(`M${x}-30L${x + 1.4}-36H${x + 3.6}L${x + 5}-30Z`, x === -4 ? WHITE : BLUE))
    .join('') +
  [9.6, 14].map((x) => area(`M${x - 2}-30L${x - 1}-34.6H${x + 1}L${x + 2}-30Z`, WHITE)).join('');

// A mouse queen on her chair, with a cat to fan her: from the same papyrus. The fan is
// drawn apart, about the cat's paws.
const MOUSE_QUEEN =
  // her chair, and the cat behind it
  line('M-12-24V0M14-24V0M-14-8H14', '#8a4a24', 2.8) +
  block(-17, -27, 34, 5, OCHRE, 1.4) +
  line('M-15-25C-19-40-19-50-24-58', OCHRE, 3.8) +
  put(
    line('M-7-25C-16-22-22-28-19-36C-17-41-12-39-14-34', '#6d7079', 3.6) +
      area(
        'M-9.6-26C-11.6-36-8-46-2-50.6L7-49.6C11-42 11-32 8.6-26L6-3L10-2Q11 0 9 0H1L-1-20L-4 0H-9L-8-3Z',
        '#6d7079'
      ) +
      area(
        'M-2.6-60L-3-70.6L4-66C6-66.4 8-66.2 9.6-65.6L15-70.4L14.6-59.6C18.6-57 18.4-51.6 14-50.6C8-49-.6-50-2.6-54.6Z',
        '#6d7079'
      ) +
      area('M8-59.8Q11.4-62 14-59.4Q11-57.8 8-59.8Z', '#f6ecd2') +
      oval(11.6, -59.7, 1.05, BLACK) +
      line('M17-56.6L15.4-54.6L12-53.6', BLACK, 0.9) +
      line('M-1-46L9-40L17-42M4-46L12-47L19-50', '#6d7079', 4),
    -46,
    0,
    1
  ) +
  // the queen: a tail, a white dress, round ears, and a lily on her head
  line('M-10-28C-22-30-24-18-16-12', '#b98b7a', 2) +
  area('M-11-27C-13-42-8-54 1-56C9-54 11-44 11-34C19-34 25-31 25-24L23-3H14L12-20C2-22-6-23-11-27Z', WHITE) +
  line(
    'M-11-27C-13-42-8-54 1-56C9-54 11-44 11-34C19-34 25-31 25-24L23-3H14L12-20C2-22-6-23-11-27',
    INK,
    0.8
  ) +
  line('M16-29L18-5M20-27L20.6-5', '#cdb98f', 0.9) +
  area('M13-3.4H27Q29 0 26 0H13Z', '#c9a08c') +
  oval(-3, -72, 6.6, '#c9a08c') +
  oval(-3, -72, 4, '#e4bda9') +
  area('M-6-61C-7-69 0-74 8-72C14-70 20-63 24.6-59.6C25-57.4 22-56 18-56C10-55-4-54-6-61Z', '#c9a08c') +
  oval(6, -73.6, 6.6, '#c9a08c') +
  oval(6, -73.6, 4, '#e4bda9') +
  oval(24, -59.4, 1.5, BLACK) +
  oval(13.6, -64, 1.5, BLACK) +
  line('M19-57L26-53M18-56.4L24-50', '#f6ecd2', 0.6) +
  put(LOTUS, 2, -77, 0.72) +
  line('M-5-53Q3-46 9-52', BLUE, 3) +
  line('M8-48L20-43L27-49', '#c9a08c', 3.6) +
  area('M23-60H33L31-52Q28-49 25-52ZM27-51H29V-46H31.6V-44.6H24.4V-46H27Z', OCHRE);

const QUEENS_FAN =
  line('M0 4V-34', '#8a4a24', 2) +
  area('M0-32C-10-34-14-42-11-48C-4-53 4-53 11-48C14-42 10-34 0-32Z', WHITE) +
  line('M0-32L-9-46M0-32L-3-50M0-32L3-50M0-32L9-46', '#2b5f94', 2) +
  oval(0, -33, 4, RED);

/** A table heaped with bread, a goose, figs and lilies: 84 wide, 74 tall. */
const OFFERINGS =
  line('M0-24V-2M-10 0H10', '#8a4a24', 4) +
  block(-40, -30, 80, 6, OCHRE, 1.4) +
  area('M-36-30C-36-42-24-42-24-30ZM-22-30C-22-46-8-46-8-30Z', '#c98d52') +
  line('M-33-34L-27-34M-19-35L-11-35', '#8a5320', 1.1) +
  area('M-4-30C-6-40 6-46 18-42C26-39 28-34 26-30Z', '#b5653a') +
  line('M22-40L33-46M24-37L35-41', '#b5653a', 3) +
  oval(33, -33, 3.6, '#7a3560') +
  oval(37, -34, 3, '#7a3560') +
  oval(-14, -45, 3.6, '#7a3560') +
  oval(-7, -46.6, 3.6, '#7a3560') +
  oval(-10.6, -51, 3.4, '#7a3560') +
  area('M2-43C2-51 14-51 14-43Z', '#86a545') +
  put(LOTUS, -28, -41, 0.9) +
  put(LOTUS, 8, -49, 1.05) +
  put(LOTUS, 24, -41, 0.85);

// A papyrus boat rowed to the left, its keel at y = 0: about 210 long. The rowers and their
// oars are rows of their own, which lean to and fro as the legs of the procession do.
const HULL =
  area(
    'M-101-52C-100-30-78-13-46-9.4H46C78-13 98-28 104-56C95-40 84-30 64-25.4C30-19-30-19-64-25.4C-84-30-94-38-101-52Z',
    '#6f9a4a'
  ) +
  area(
    'M-46-9.4H46C78-13 98-28 104-56C99-40 84-24 58-18.4C24-12-24-12-58-18.4C-80-23-93-34-99-44C-95-26-76-13-46-9.4Z',
    '#4f7a38'
  ) +
  line(
    'M-76-29L-73-17M-58-24.4L-56-11M-38-21.6L-37-9.4M-18-20V-9.4M0-19.6V-9.4M18-20V-9.4M38-21.6L37-9.4M58-24.4L56-11M76-29L73-17',
    '#d6c56d',
    2
  ) +
  // a papyrus flower at each end
  area('M-101-50C-111-55-114-65-110-72C-104-68-100-70-97-75C-92-68-93-57-101-50Z', '#3f9c86') +
  line('M-101-51L-108-68M-101-51L-98-71', '#d6c56d', 1) +
  area('M104-54C95-58 92-68 96-75C101-71 105-73 108-78C114-70 113-59 104-54Z', '#3f9c86') +
  line('M104-55L98-71M104-55L108-74', '#d6c56d', 1);

const CABIN =
  block(-19, -58, 38, 38, '#d8c08c') +
  line('M-19-50H19M-19-42H19M-19-34H19M-19-26H19M-11-58V-21M-3-58V-21M5-58V-21M13-58V-21', '#a97f45', 0.9) +
  block(-19, -58, 4, 38, RED) +
  block(15, -58, 4, 38, RED) +
  area('M-25-57C-22-65-10-67 0-67C10-67 22-65 25-57Z', BLUE) +
  line('M-24-57.4H24', OCHRE, 2) +
  // a cat asleep on the roof
  area('M-13-66C-14-72-6-75 2-74C9-73 13-70 12-66Z', BLACK) +
  area('M-15-66C-18-70-16-75-12.6-75.6L-13-79L-9.4-76L-6-78.4L-6-73C-6-68-10-65.4-15-66Z', BLACK) +
  line('M11-67C16-67 17-62 14-60', BLACK, 2.2);

const ROWERS = [-78, -59, -40, 40, 59, 78];

/** The rowers, from the seat up, their arms reaching for the oars. */
const CREW = ROWERS.map((x, i) =>
  put(
    chest(i % 2 ? [GREEN, OCHRE] : [BLUE, RED]) +
      put(headOf(), 0, -79, 1) +
      armOf('M9-73L24-64L34-58', 36, -57),
    x,
    1 - Math.abs(x) * 0.075,
    0.44
  )
).join('');

/** Their oars, from the hands down into the water. */
const OARS = ROWERS.map((x) => {
  const y = -23 - Math.abs(x) * 0.075;
  return (
    line(`M${x + 16} ${fx(y - 1)}L${x - 6} 2`, '#8a4a24', 1.8) +
    area(`M${x - 4}-3L${x - 11} 9L${x - 7} 11L${x - 0.6}-1Z`, OCHRE)
  );
}).join('');

/** A duck flying to the right, 44 long, about its middle; its wings are drawn apart, straight up from y = -3. */
const DUCK =
  area(
    'M-18 0C-10-6 1-6.4 8-4.6C12-4 14-7.4 17-7.6C20-7.8 21.4-5.4 20.6-3.4L25.6-2.2L20-1C15 2.4 6 4.6-4 3.6L-21 5.4L-15 1.6Z',
    WHITE
  ) +
  area('M12-5.4C14-8 17-8.8 19.4-7C21-5.8 21-3.6 20-2C17-.6 14-2.6 12-5.4Z', '#3f7a52') +
  area('M20.4-3.8L25.8-2.2L20-1.2Z', '#d9a03f') +
  oval(18, -5, 0.8, WHITE) +
  line('M-18 0C-10-6 1-6.4 8-4.6M20-1C15 2.4 6 4.6-4 3.6L-21 5.4', INK, 0.8);

const DUCK_WINGS =
  area('M-8-3C-9-13-4-23 4-29C6-20 7-10 3-3Z', '#5b89ad') +
  line('M-6-6C-6-14-2-20 3-25M-2.6-5C-1.6-12 1-17 4.4-21', '#2b4f6e', 0.9) +
  line('M-8-3C-9-13-4-23 4-29C6-20 7-10 3-3', INK, 0.8);

/** A clump of papyrus standing in the water at (0, 0), up to 100 tall. */
const PAPYRUS = [
  [-26, -62, -8],
  [-14, -84, -4],
  [-3, -98, 0],
  [9, -78, 3],
  [20, -92, 6],
  [31, -56, 10],
]
  .map(
    ([x, y, a], i) =>
      line(`M${fx(x * 0.5)} 0Q${fx(x * 0.7)} ${fx(y * 0.5)} ${x} ${y}`, '#4f7a38', 2.2) +
      `<g transform="translate(${x} ${y}) rotate(${a})">${
        i % 5 === 0
          ? area('M0 2C-4-3-4-9 0-14C4-9 4-3 0 2Z', '#6f9a4a')
          : area('M0 2L-14-11Q0-20 14-11Z', '#6f9a4a') +
            line('M0 0L-9-11M0 0L-3-14M0 0L3-14M0 0L9-11', '#b9c56a', 0.9) +
            area('M0 3L-4-3H4Z', '#3f9c86')
      }</g>`
  )
  .join('');

/** A fish in the river, 30 long, looking to the left. */
const FISH =
  area('M-15 0C-9-8 3-9 9-3L16-8L14 0L16 8L9 3C3 9-9 8-15 0Z', '#7aa7b8') +
  area('M-5-6.6C-2-11 4-11 6-7Z', '#4d7f96') +
  line('M-6-5C-4-2-4 2-6 5M0-6C2-2 2 2 0 6M4-5C6-2 6 2 4 5', '#4d7f96', 1) +
  oval(-9.6, -1.4, 1.2, BLACK);

/** A crocodile in the water, 100 long, looking to the left: its back, its eye and its long snout. */
const CROC =
  area(
    'M-50-4C-40-9-30-9-22-12C-20-16-14-16-12-12C0-15 20-15 32-10C40-8 46-5 52-1C40 3 20 6 0 6C-20 6-36 4-50 0Z',
    '#5c7f3f'
  ) +
  line(
    'M-8-13L-5-17L-2-14L1-18L4-14.6L7-18.4L10-14.4L13-18L16-13.6L19-17L22-12.6L25-15.6L28-11.4',
    '#3e5a2b',
    2
  ) +
  line('M-49-1.4L-26-2.4M-44-4L-43-1.6M-39-5L-38-1.8M-34-5.4L-33-2', WHITE, 1) +
  oval(-17, -12.4, 1.5, '#f6ecd2') +
  oval(-17.2, -12.4, 0.8, BLACK);

const JET = '#15121a';

const SHEEN = '#57505f';

/** The jackal who guards the tomb, lying on its shrine and looking to the right; the shrine's top is at y = 0. About 170 long, its ears 134 up. Its tail is drawn apart. */
const JACKAL =
  area('M34-98C31-112 35-125 42-133C48-121 47-108 41-96Z', '#24202a') +
  area(
    'M-74-6C-80-22-72-38-56-42C-36-48-14-48 4-56C12-62 16-72 18-82L38-64C40-52 38-38 36-24L38-11H86C93-11 93 0 86 0H-66C-72 0-74-2-74-6Z',
    JET
  ) +
  area(
    'M13-58C11-74 14-89 22-96C28-101.6 37-101.4 43-97.4L70-86.6C75-84.4 75-79 70-78L51-74.6C44-72 41-67 39-56Z',
    JET
  ) +
  area('M20-93C13-108 13-123 20-135C29-125 34-110 33-97Z', JET) +
  area('M21.6-99C18-110 18-120 21-128C26-119 28.6-109 28.4-99Z', OCHRE) +
  // the light along its back, its haunch and its forelegs
  line('M-68-32C-52-46-20-44 2-54C10-59 14-66 15-76', SHEEN, 1.8, 0.8) +
  line('M-56-8C-62-24-50-38-34-36C-20-34-12-22-14-6M-22-4H-34', SHEEN, 1.8, 0.8) +
  line('M44-7.4H84M24-94C30-98 36-97.6 42-94', SHEEN, 1.8, 0.8) +
  area('M80-9.4L90-6.6L80-4.4ZM80-4L89-2L80-.4Z', '#c9c3b2') +
  // its eye, its nose, and the gold collar with a scarf tied round it
  area('M39-89.6Q46-95.4 53-89Q46-85.4 39-89.6Z', OCHRE) +
  oval(46.4, -90, 2.3, '#0b090d') +
  line('M53-89L59-87.4', OCHRE, 1.4) +
  oval(70.6, -83.4, 2.6, '#2c2833', 2.2) +
  line('M52-77.6L66-80.6', '#2c2833', 1.4) +
  area('M12.4-68C20-60 32-57 40.4-59.4L39-51C29-49.6 18-53 11.6-60Z', OCHRE) +
  line('M13.6-64C20-57.6 31-54 39.6-55.6', '#8a5a1a', 1.2) +
  area('M18-57L10-36L18-39L21-32L27-54Z', RED) +
  line('M21-55L17.6-41', '#e08a5c', 1.2);

const JACKAL_TAIL =
  area('M-2 0C-14 4-18 22-15 46C-14 60-7 66-3.6 56C1 40-3 22 5 8Z', JET) +
  line('M-11 14C-14 26-13 38-11 50', SHEEN, 1.6, 0.8);

/** Its shrine: a gold chest, `w` wide, from y = 0 down to 66. */
const SHRINE =
  block(-92, 60, 188, 8, '#4a2c17', 2) +
  block(-80, 10, 164, 52, '#b9852c') +
  area('M-88 0H92C91 5 86 8 84 12H-80C-82 8-87 5-88 0Z', '#dba940') +
  line('M-84 3.4H88', '#fbd987', 1.4, 0.8) +
  line('M-80 13H84', '#7c5217', 1.6) +
  block(-74, 18, 152, 38, '#a87526') +
  [-62, -38, -14, 10, 34, 58]
    .map((x, i) =>
      put(i % 2 ? SIGNS.ankh.draw('#e6bb57') : SIGNS.djed.draw('#e6bb57', '#a87526'), x - 5, 22, 0.8)
    )
    .join('') +
  line('M-74 18H78M-74 56H78', '#7c5217', 1.2) +
  block(-80, 10, 164, 52, 'url(#pharaoh-round)');

const GOLD = ['#e2ad3c', '#a87423', '#ffe08a'];

/** A pharaoh's golden coffin standing up, seen from the front: 116 wide and 304 tall. His eyes are drawn apart. */
const COFFIN = (() => {
  // feathers of glass all down the body, in rows, each colour one shape
  const rows = { [BLUE]: '', '#37a39b': '', '#b7432c': '' };
  const paints = Object.keys(rows);
  let edges = '';
  for (let j = 0; j < 10; j++) {
    const y = -152 + j * 14;
    const half = 45 - j * 1.75;
    const n = 7;
    for (let i = 0; i <= n; i++) {
      const w = (half * 2) / n;
      const x = -half + (i - (j % 2 ? 0.5 : 0)) * w;
      if (x < -half - 0.1 || x + w > half + 0.1) continue;
      const d = `M${fx(x)} ${y}H${fx(x + w)}V${y + 9}Q${fx(x + w / 2)} ${y + 21} ${fx(x)} ${y + 9}Z`;
      rows[paints[(i + j) % 3]] += d;
      edges += d;
    }
  }
  /** One side of the headcloth, from the crown to its corner over the shoulder; s: -1 left, 1 right. */
  const flap = (s) =>
    `M0-303C${s * 26}-303 ${s * 37}-286 ${s * 38}-266C${s * 39}-250 ${s * 50}-236 ${s * 55}-214L${s * 36}-209L${s * 24}-236L${s * 22}-262L0-282Z`;
  // its stripes: how far each runs out and in, at its height
  const stripes = [-292, -280, -268, -256, -244, -232, -220]
    .map((y, i) => {
      const out = [24, 33, 37, 39, 44, 49, 53][i];
      const inn = [6, 14, 21, 22.6, 23.4, 26, 31][i];
      return `M${-out} ${y + 5}L${-inn} ${y}M${out} ${y + 5}L${inn} ${y}`;
    })
    .join('');
  return (
    block(-40, -6, 80, 8, '#4a2c17', 2) +
    area(
      'M-31-4C-34-40-41-92-48-142C-54-178-56-204-55-214L-28-230H28L55-214C56-204 54-178 48-142C41-92 34-40 31-4Z',
      GOLD[0]
    ) +
    Object.entries(rows)
      .map(([c, d]) => area(d, c))
      .join('') +
    line(edges, GOLD[2], 1.1) +
    // the band of signs down the middle, and the feet
    block(-9, -154, 18, 142, GOLD[0]) +
    line('M-9-154V-12M9-154V-12', GOLD[1], 1.4) +
    ['sun', 'beetle', 'ankh', 'eye', 'djed']
      .map((s, i) => put(SIGNS[s].draw(BLACK, GOLD[0]), -SIGNS[s].w * 0.19, -149 + i * 27, 0.38))
      .join('') +
    area('M-31-4C-32-14-26-20 0-20C26-20 32-14 31-4Z', GOLD[0]) +
    line('M-30-10C-22-17-10-19 0-19C10-19 22-17 30-10M0-19V-4', GOLD[1], 1.4) +
    // the broad collar
    [
      [46, 40, RED],
      [39, 34, GOLD[2]],
      [36, 31, BLUE],
      [29, 25, GOLD[2]],
      [26, 22, '#37a39b'],
      [19, 16, GOLD[2]],
      [16, 13, RED],
    ]
      .map(([rx, ry, c]) => area(`M${-rx}-222A${rx} ${ry} 0 0 0 ${rx}-222Z`, c))
      .join('') +
    // his neck, and the inside of the headcloth on both sides of it
    area('M-26-270H26V-230H-26Z', '#5b3a12') +
    area('M-13-250H13C13-240 16-233 26-229.6H-26C-16-233-13-240-13-250Z', GOLD[1]) +
    // the ends of the headcloth, over his collar
    area('M-24-240L-36-210L-30-184H-13L-18-214ZM24-240L36-210L30-184H13L18-214Z', GOLD[0]) +
    line('M-31-206H-16.6M-29.8-197H-15M-28.6-188H-14M31-206H16.6M29.8-197H15M28.6-188H14', '#24538c', 4) +
    // the arms crossed, the crook in one hand and the flail in the other
    area('M-49-196C-44-206-34-206-28-198L14-176L9-163L-34-176C-44-180-50-188-49-196Z', GOLD[0]) +
    area('M49-196C44-206 34-206 28-198L-14-176L-9-163L34-176C44-180 50-188 49-196Z', GOLD[0]) +
    line('M-34-176L9-163M34-176L-9-163M-28-198L14-176M28-198L-14-176', GOLD[1], 1.4) +
    line('M-17-166L-25-206C-27-216-15-218-14-209', GOLD[2], 3.4) +
    line('M-17.6-169L-19-177M-20.4-184L-22-192M-23.4-199L-24.6-205', BLUE, 3.4) +
    line('M17-166L25-212', GOLD[2], 3.4) +
    line('M25-212L31-190M25-212L36-193M25-212L40-198', BLUE, 2) +
    oval(-15.4, -170, 5.4, GOLD[0]) +
    oval(15.4, -170, 5.4, GOLD[0]) +
    line('M-19-172.4L-12-168M19-172.4L12-168', GOLD[1], 1.2) +
    // the headcloth
    area(flap(-1) + flap(1), GOLD[0]) +
    line(stripes, '#24538c', 4) +
    // the face
    area('M-23.6-262L-28-256C-29.6-250-27-246-24-246ZM23.6-262L28-256C29.6-250 27-246 24-246Z', GOLD[0]) +
    area(
      'M0-284C-16-284-24-276-24-262C-24-246-14-231 0-231C14-231 24-246 24-262C24-276 16-284 0-284Z',
      '#efbd4b'
    ) +
    area('M0-284C16-284 24-276 24-262C24-246 14-231 0-231C10-240 13-262 0-284Z', GOLD[1], 0.32) +
    area('M-25-277C-14-285 14-285 25-277V-271C14-279-14-279-25-271Z', GOLD[2]) +
    line('M-18-268.6Q-11-273 -4.4-268.6M18-268.6Q11-273 4.4-268.6', '#24538c', 2.2) +
    area(
      'M-18.6-262Q-11-268.6-4-261.4Q-11-257-18.6-262ZM18.6-262Q11-268.6 4-261.4Q11-257 18.6-262Z',
      '#f8f0dc'
    ) +
    line('M-23.6-261.4L-18.6-262Q-11-268.6-4-261.4M23.6-261.4L18.6-262Q11-268.6 4-261.4', '#24538c', 1.8) +
    line('M0-262C-1.6-255-3.4-251.4-1.4-250.4H2', GOLD[1], 1.6) +
    line('M-6-243Q0-239.6 6-243M-6-243Q-3-245 0-243.8Q3-245 6-243', '#8a4a1e', 1.7) +
    // his beard, and the vulture and the cobra on his brow
    area('M-5-232H5L4.4-206Q0-201-4.4-206Z', '#24538c') +
    line('M-4.6-227L4.6-223M-4.6-220L4.6-216M-4.4-213L4.4-209', GOLD[0], 1.4) +
    area('M-10-279C-10-288-5-291-6-296L-2-293C-2-288-3-284-3-279Z', GOLD[2]) +
    line('M5-279C5-286 10-287 9-292C8-297 3-296 4-292', GOLD[2], 3) +
    // the round of it
    area(
      'M-31-4C-34-40-41-92-48-142C-54-178-56-204-55-214C-50-236-39-250-38-266C-37-286-26-303 0-303C26-303 37-286 38-266C39-250 50-236 55-214C56-204 54-178 48-142C41-92 34-40 31-4Z',
      'url(#pharaoh-round)'
    )
  );
})();

const COFFIN_EYES =
  oval(-11.2, -262.2, 2.9, '#0f1a26') +
  oval(11.2, -262.2, 2.9, '#0f1a26') +
  oval(-12, -263.2, 0.9, '#fff') +
  oval(10.4, -263.2, 0.9, '#fff');

/** One of the jars that stand in tombs, 46 wide and about 90 tall. `lid`: whose head is on it, 'falcon', 'jackal' or 'man'. */
const canopic = (lid) =>
  area('M-15 0H15C18-12 23-26 22-38C21-46 15-49 15-52H-15C-15-49-21-46-22-38C-23-26-18-12-15 0Z', '#e2cfa4') +
  block(-7, -40, 14, 30, '#cdb583', 1) +
  ['eye', 'water', 'reed', 'loaf']
    .slice(0, 3)
    .map((s, i) =>
      put(SIGNS[s].draw(INK, '#cdb583'), -SIGNS[s].w * 0.13, -37 + i * 9 + (i > 1 ? -4 : 0), 0.26)
    )
    .join('') +
  area(
    'M-15 0H15C18-12 23-26 22-38C21-46 15-49 15-52H-15C-15-49-21-46-22-38C-23-26-18-12-15 0Z',
    'url(#pharaoh-round)'
  ) +
  {
    falcon:
      area(
        'M-15-52C-18-68-12-83 2-83C11-83 16-77 16.4-70L22-64.4C19-61.6 16-62 14.4-62.4L15-52Z',
        '#d8c08c'
      ) +
      area('M-15-52C-18-68-12-83 2-83C-2-76-4-64-1-52Z', BLUE) +
      area('M16-70.6L22.4-64.4C19.4-62 16.6-62.4 14.4-63Z', BLACK) +
      oval(8.6, -71.4, 3, WHITE, 2.6) +
      oval(9, -71.4, 1.7, BLACK) +
      line('M7-67.6C6-64 7.4-61 10-59.6', BLACK, 1.5),
    jackal:
      area(
        'M-13-52C-14-60-12-66-8-69L-10-86L0-76L6-88L8-73L24-66C26.6-64 25.4-60.6 22-60.6L12-59L15-52Z',
        JET
      ) +
      area('M-6.6-76L-7.6-81L-3-76Z', OCHRE) +
      area('M4-69.4Q8-72.4 11.6-68.6Q8-66.6 4-69.4Z', OCHRE) +
      line('M-10-66C-9-60-9-56-8-53', SHEEN, 1.4),
    man:
      area('M-16-52C-19-70-14-84 0-84C14-84 19-70 16-52Z', BLUE) +
      line('M-14-76L-9-73M-16-68L-10-66M-16.6-60L-11-59M14-76L9-73M16-68L10-66M16.6-60L11-59', OCHRE, 1.6) +
      area('M0-77C-8-77-10-71-10-66C-10-58-5-53 0-53C5-53 10-58 10-66C10-71 8-77 0-77Z', '#d8a878') +
      line('M-7.6-67.4Q-4.6-69.8-2-67.4M7.6-67.4Q4.6-69.8 2-67.4', BLACK, 1.5) +
      oval(-4.6, -66.4, 1, BLACK) +
      oval(4.6, -66.4, 1, BLACK) +
      line('M-3-58.6Q0-56.6 3-58.6', '#8a4a2a', 1.3),
  }[lid];

/** A little hippo of blue-green pottery with water lilies painted on it, looking to the left: 100 long and 58 tall. Its ears are drawn apart. */
const HIPPO =
  area('M30-10H44V0H31ZM-24-10H-10V0H-23Z', '#1d7078') +
  area(
    'M-51-19C-55-28-50-39-41-43C-34-53-20-57-6-57C22-59 45-50 47-28C48-18 46-9 45 0H30.6L29-12C18-8.6 2-8.6-9-12L-10 0H-25L-26-11C-31-10.6-35-12-38-14C-45-12-50-14-51-19Z',
    '#36a5a6'
  ) +
  area(
    'M47-28C48-18 46-9 45 0H30.6L29-12C18-8.6 2-8.6-9-12L-10 0H-25L-26-11C-31-10.6-35-12-38-14C-45-12-50-14-51-19C-30-10 20-10 47-28Z',
    '#23808a'
  ) +
  area('M-32-50C-20-56 4-57 22-53C10-54-14-53-26-47C-30-45-35-48-32-50Z', '#9fe6dc', 0.75) +
  // the lilies
  line(
    'M12-24C12-34 14-40 18-46M18-46C10-46 8-42 8-38C12-38 16-41 18-46C18-41 20-37 25-36C27-41 24-45 18-46M18-46V-37M-8-22C-10-30-8-36-4-40M-4-40C-11-39-13-35-12-31C-8-31-5-35-4-40C-3-35-1-32 4-32C5-37 2-40-4-40M34-24C36-30 36-34 34-38',
    '#154a58',
    1.5
  ) +
  oval(34, -40, 3.4, '#154a58', 2.6) +
  line('M-50-24C-44-20-38-20-33-23', '#154a58', 1.5) +
  oval(-46.6, -33.6, 1.5, '#154a58') +
  oval(-41, -36.6, 1.4, '#154a58') +
  oval(-31, -43, 2.7, '#e9fbf4') +
  oval(-31.6, -43, 1.6, '#0d2c36');

const HIPPO_EAR = oval(0, -3, 3, '#2a8f95', 4.2) + oval(0, -2.6, 1.4, '#154a58', 2.4);

/** A torch in its bracket on the wall, the middle of its bowl's rim at (0, 0); 62 tall. The flames are drawn apart. */
const TORCH =
  block(-7, 24, 14, 36, '#3b2415', 3) +
  oval(0, 32, 3, '#c98f3a') +
  oval(0, 53, 3, '#c98f3a') +
  line('M0 16V46', '#6d441f', 6.4) +
  line('M-1.4 18V44', '#a8713a', 1.6) +
  area('M-17-1C-16 11-8 19 0 19C8 19 16 11 17-1Z', '#a8742c') +
  area('M4 18.6C11 17 16 10 17-1H8C9 8 8 14 4 18.6Z', '#6f4717') +
  line('M-16 3.4C-8 6.4 8 6.4 16 3.4', '#ffd98a', 1.6, 0.8) +
  oval(0, -1, 17, '#5b2d10', 3.4);

const FLAMES = [
  area(
    'M0 3C-15 2-18-12-12-24C-9-31-5-34-7-46C1-40 3-32 2-26C6-29 7-34 6-40C15-30 19-14 14-4C11 1 6 3 0 3Z',
    '#ec6a26'
  ),
  area(
    'M0 3C-11 2-12-9-8-17C-5-23-2-26-3-35C4-29 6-21 5-16C8-18 8-22 8-25C13-16 13-6 9-1C7 2 4 3 0 3Z',
    '#ffb23a'
  ),
  area('M0 3C-7 2-7-5-4-10C-2-14-1-17-1-22C4-17 7-9 6-3C5 1 3 3 0 3Z', '#fff2b0'),
];

/** A scarab beetle walking to the right, its feet at y = 0: 34 long. Its legs are drawn apart, in two rows. */
const BEETLE =
  area('M-15-5C-16-15-6-20 3-19C11-18 15-13 15-7L15-5Z', '#1c5f78') +
  area('M-13-8C-13-15-4-18 3-17C-3-15-8-12-9-6Z', '#69c4c9', 0.7) +
  line('M4-19C2-14 2-9 4-5', '#0d3240', 1.3) +
  area('M13-13C19-13 22-9 21.4-5.4H13Z', '#143f52') +
  line('M20-9L25-11', '#143f52', 1.6) +
  oval(17.6, -9.6, 1, '#e8f7ef');

const BEETLE_LEGS = [
  line('M-9-6L-12 0M3-6L1 0M12-6L14 0', '#0d2b38', 2),
  line('M-4-6L-5 0M7-6L8 0', '#0d2b38', 2),
];

/** The little sun it rolls along, about its middle: 30 across. */
const SUNBALL =
  oval(0, 0, 15, '#d9902c') +
  area('M-15 0A15 15 0 0 0 15 0C8 6-8 6-15 0Z', '#a8611c', 0.7) +
  line('M-9-7C-4-10 3-10 8-7M-11 2C-6 0-2 1 1 4M4-2C8-3 11-1 13 2', '#f6c566', 1.5) +
  line('M-5 9C-1 7 4 8 7 11', '#7c4312', 1.4);

/** The shape of a feather standing on (0, 0): `l` long and `w` wide, round at its tip. */
function quill(l, w) {
  return `M${fx(-w * 0.3)} 0C${fx(-w * 0.52)} ${fx(-l * 0.4)} ${fx(-w * 0.56)} ${fx(-l * 0.78)} ${fx(-w * 0.44)} ${fx(-l * 0.9)}Q0 ${fx(-l * 1.07)} ${fx(w * 0.44)} ${fx(-l * 0.9)}C${fx(w * 0.56)} ${fx(-l * 0.78)} ${fx(w * 0.52)} ${fx(-l * 0.4)} ${fx(w * 0.3)} 0Z`;
}

/** A feather in bands of glass, set in gold: `bands` is [how much of it (0 to 1), its colour] each, the longest first. */
function glass(l, w, bands) {
  return bands
    .map(
      ([part, c]) =>
        `<path d="${quill(l * part, w * (0.82 + part * 0.18))}" style="fill:${c};stroke:#f3c65a;stroke-width:2.2"/>`
    )
    .join('');
}

/** A point `t` of the way (0 to 1) along the bone at the front of the right wing. */
function along(t) {
  return [
    34 * (1 - t) ** 2 + 2 * 112 * t * (1 - t) + 236 * t * t,
    -20 * (1 - t) ** 2 - 2 * 112 * t * (1 - t) - 124 * t * t,
  ];
}

/** A row of the right wing's feathers: `n` of them, `l` long (a list: near the body, in the middle, at the tip) and `w` wide. */
function plumes(n, [l0, l1, l2], w, bands) {
  let h = '';
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const [x, y] = along(t);
    const l = l0 * (1 - t) ** 2 + 2 * l1 * t * (1 - t) + l2 * t * t;
    h += `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(176 - 116 * t)})">${glass(l, w, bands)}</g>`;
  }
  return h;
}

const WINGS = [
  plumes(14, [120, 262, 168], 27, [
    [1, '#2fa8a4'],
    [0.8, '#1f4f9c'],
    [0.64, '#c4482b'],
  ]),
  plumes(11, [84, 176, 104], 25, [
    [1, '#2f6fc0'],
    [0.62, '#2fa8a4'],
  ]),
  plumes(9, [44, 100, 56], 24, [
    [1, '#c4482b'],
    [0.6, '#f0c25a'],
  ]) +
    // the bone along the front, a row of little scales on it
    line('M34-20Q112-112 236-124', '#f3c65a', 22) +
    line('M34-20Q112-112 236-124', '#1f4f9c', 16.5) +
    Array.from({ length: 13 }, (_, i) => {
      // (a scale)
      const [x, y] = along(0.04 + i * 0.077);
      return oval(x, y, 4.6, i % 2 ? '#2fa8a4' : '#f0c25a');
    }).join(''),
];

/** The boxes those three rows fit in: [left, top, wide, tall]. */
const WING_BOXES = [
  [18, -222, 374, 330],
  [18, -190, 317, 257],
  [18, -166, 276, 194],
];

/** Its body, its legs holding up the sun: 100 wide, from -180 to 142. */
const SCARAB = (() => {
  /** One side of it; s: -1 left, 1 right. */
  const side = (s) =>
    line(`M${s * 36}-40C${s * 66}-58 ${s * 62}-92 ${s * 33}-112`, '#f3c65a', 12) +
    line(`M${s * 36}-40C${s * 66}-58 ${s * 62}-92 ${s * 33}-112`, '#1f4f9c', 6.6) +
    line(`M${s * 44} 20C${s * 72} 26 ${s * 74} 46 ${s * 62} 62`, '#f3c65a', 10) +
    line(`M${s * 44} 20C${s * 72} 26 ${s * 74} 46 ${s * 62} 62`, '#1f4f9c', 5.4) +
    line(`M${s * 34} 60C${s * 50} 82 ${s * 42} 104 ${s * 16} 116`, '#f3c65a', 11) +
    line(`M${s * 34} 60C${s * 50} 82 ${s * 42} 104 ${s * 16} 116`, '#1f4f9c', 6);
  const back = 'M0-26C34-28 54-6 52 28C50 62 26 86 0 88C-26 86-50 62-52 28C-54-6-34-28 0-26Z';
  const neck = 'M-48-24C-46-48-28-60 0-60C28-60 46-48 48-24C30-14-30-14-48-24Z';
  const head =
    'M-27-56C-31-74-24-84-17-86L-11-79L-6-89L0-81L6-89L11-79L17-86C24-84 31-74 27-56C12-48-12-48-27-56Z';
  /** One of its parts: a shape in blue glass, set in gold. */
  const set = (d, c) =>
    `<path d="${d}" style="fill:${c};stroke:#f3c65a;stroke-width:4.4;stroke-linejoin:round"/>`;
  return (
    side(-1) +
    side(1) +
    set(back, '#1f55ab') +
    line('M0-24V86', '#f3c65a', 3.6) +
    line(
      'M-14-20C-20 14-18 52-8 80M-28-16C-38 12-36 46-22 72M14-20C20 14 18 52 8 80M28-16C38 12 36 46 22 72',
      '#163f85',
      2.4
    ) +
    area('M-44 6C-42-12-30-20-16-20C-28-8-34 14-32 36C-40 30-45 20-44 6Z', '#7fb4ee', 0.55) +
    set(neck, '#2866c4') +
    area('M-39-30C-36-46-20-54-2-54C-16-48-26-40-30-28Z', '#9cc8f5', 0.6) +
    set(head, '#1f55ab') +
    oval(-17, -66, 4.4, '#f3c65a') +
    oval(17, -66, 4.4, '#f3c65a') +
    oval(-17, -66, 2, '#0d1b36') +
    oval(17, -66, 2, '#0d1b36') +
    // the ring between its back legs, that stands for all time
    `<circle cy="124" r="13" style="stroke:#f3c65a;stroke-width:9"/><circle cy="124" r="13" style="stroke:#c4482b;stroke-width:4"/>` +
    line('M-17 140.6H17', '#f3c65a', 7) +
    // the sun
    oval(0, -142, 37, '#f3c65a') +
    oval(0, -142, 31.6, '#e0502a') +
    area('M-24-148C-20-164-4-171 10-166C-4-164-14-156-17-143C-21-142-24-144-24-148Z', '#ffb48c', 0.75)
  );
})();

const GLINT_GOLD =
  area('M0-20C2-5 5-2 20 0C5 2 2 5 0 20C-2 5-5 2-20 0C-5-2-2-5 0-20Z', '#ffe08a') + oval(0, 0, 5, '#fff8dc');

/** A hand at the end of a ray of the sun, reaching down from (0, 0): 20 long. */
const SUNHAND =
  line('M-4.4 6V14M-1.4 7V17M1.6 7V16.4M4.4 6V13M5.6 3L9.4 8', '#ffd97a', 2.6) +
  area('M-6 0H6L5.8 9H-5.8Z', '#ffd97a');

const PAINT =
  lin(
    'pharaoh-round',
    [
      [0, '#170a03', 0.62],
      [0.2, '#170a03', 0.1],
      [0.36, '#fff3c8', 0.2],
      [0.5, '#170a03', 0],
      [0.78, '#170a03', 0.26],
      [1, '#170a03', 0.7],
    ],
    [0, 0, 1, 0]
  ) +
  lin('pharaoh-under', [
    [0, '#170a03', 0.1],
    [0.4, '#170a03', 0],
    [1, '#170a03', 0.6],
  ]) +
  lin('pharaoh-roll', [
    [0, '#170a03', 0.6],
    [0.35, '#fff3c8', 0.3],
    [1, '#170a03', 0.7],
  ]) +
  lin('pharaoh-foot', [
    [0, '#170a03', 0.65],
    [1, '#170a03', 0],
  ]) +
  rad('pharaoh-shine', [
    [0, '#ffd36a', 0.75],
    [0.5, '#ffb93e', 0.28],
    [1, '#ffb93e', 0],
  ]);

// LETTERSPHERE in hieroglyphs, from the top down: a lion for L, reeds for E, loaves for T, a mouth
// for R, a folded cloth for S, a mat for P, a shelter for H. Each row is [sign, x, y] from its
// middle and its top, and how tall the row is.
const NAME = [
  [[['lion', -23, 0]], 25],
  [
    [
      ['reed', -17, 0],
      ['loaf', 2, 6],
      ['loaf', 2, 24],
    ],
    40,
  ],
  [[['reed', -6.5, 0]], 40],
  [[['mouth', -16, 0]], 10],
  [
    [
      ['cloth', -17, 0],
      ['mat', 2, 10],
    ],
    36,
  ],
  [[['shelter', -13, 0]], 18],
  [[['reed', -6.5, 0]], 40],
  [[['mouth', -16, 0]], 10],
  [[['reed', -6.5, 0]], 40],
];

const ROW_GAP = 8;

const NAME_TALL = NAME.reduce((sum, [, h]) => sum + h + ROW_GAP, -ROW_GAP);

// Rows that fill the rest of the columns, written the same way.
const WORDS = [
  [[['eye', -20, 0]], 29],
  [
    [
      ['ankh', -21, 0],
      ['scepter', 4, 0],
    ],
    40,
  ],
  [
    [
      ['owl', -22, 0],
      ['loaf', 5, 27],
    ],
    38,
  ],
  [[['water', -20, 0]], 8],
  [
    [
      ['djed', -20, 0],
      ['vase', 4, 0],
    ],
    37,
  ],
  [[['viper', -21, 0]], 15],
  [
    [
      ['falcon', -21, 0],
      ['sun', 6, 4],
    ],
    38,
  ],
  [[['basket', -17, 0]], 14],
  [
    [
      ['beetle', -23, 3],
      ['feather', 6, 0],
    ],
    39,
  ],
  [[['house', -14, 0]], 16],
  [
    [
      ['chick', -21, 0],
      ['leg', 5, 0],
    ],
    34,
  ],
  [
    [
      ['star', -22, 7],
      ['man', 0, 0],
    ],
    32,
  ],
];

/** A name ring: the loop of rope round a royal name, its middle at x = 0, from the top of what's in it (y = 0) down `h`; in two colours. */
const nameRing = (h, rope, within) =>
  `<rect x="-29" y="-12" width="58" height="${fx(h + 24)}" rx="24" style="fill:${within};stroke:${rope};stroke-width:4.4"/>` +
  line(`M-27 ${fx(h + 16.6)}H27`, rope, 6);

/**
 * What's written down a column `tall` units high (NAME_TALL and 44 more, or taller), its top at y = 0: [sign, x, y]
 * each, and `ring`, where the name's ring starts. The name is in the middle, and other words fill the room above and below it.
 */
function writing(r, tall) {
  const signs = [];
  /** Write rows from y on, until there's no more room before `to`. Returns where they stop. */
  const write = (rows, y, to) => {
    for (const [row, h] of rows) {
      if (y + h > to) break;
      for (const [what, x, dy] of row) signs.push([what, x, y + dy]);
      y += h + ROW_GAP;
    }
    return y;
  };
  const words = shuffled(r, WORDS);
  const room = tall - NAME_TALL - 44;
  const above = write(words, 6, 6 + room * 0.42);
  const ring = room < 60 ? (tall - NAME_TALL) / 2 : above + 14;
  write(NAME, ring, Infinity);
  write([...words].reverse(), ring + NAME_TALL + 32, tall - 4);
  return { signs, ring };
}

/** Where the parts of the tomb go, in a window of this shape and size. */
function tombPlan(W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const sky = M * (wide ? 0.07 : 0.085); // the painted ceiling, down to here
  const top = sky + M * (wide ? 0.062 : 0.078); // the cornice under it
  const fy = H * (wide ? 0.8 : 0.805); // the foot of the wall
  const foot = fy - M * (wide ? 0.075 : 0.095); // the top of the stripes along it
  const col = M * (wide ? 0.115 : 0.128); // a column of signs, how wide
  const gap = M * (wide ? 0.022 : 0.024); // the band of blocks under each row of paintings
  const tall = foot - top;
  const n = Math.max(2, Math.min(Math.round(tall / (M * (wide ? 0.21 : 0.335))), Math.floor(tall / 80)));
  const rh = tall / n - gap;
  const left = col + M * 0.02;
  const u = Math.min((col * 0.8) / 58, (tall - M * 0.04) / (NAME_TALL + 50)); // a sign's unit in the columns
  return { W, H, M, wide, sky, top, fy, foot, col, gap, n, rh, k: rh / 134, left, right: W - left, u };
}

const TINTS = [BLUE, WHITE, RED, WHITE, GREEN, WHITE, OCHRE, WHITE];

/** A band of painted blocks from (x, y), w wide and h tall. */
function blocks(x, y, w, h) {
  const one = h * 2.1;
  const n = Math.max(1, Math.round(w / one));
  const lots = {};
  for (let i = 0; i < n; i++) {
    const c = TINTS[(i * 2) % TINTS.length];
    lots[c] =
      `${lots[c] ?? ''}M${fx(x + (i * w) / n + h * 0.16)} ${fx(y + h * 0.2)}h${fx(w / n - h * 0.32)}v${fx(h * 0.6)}h${fx(-w / n + h * 0.32)}Z`;
  }
  return (
    block(x, y, w, h, '#2a1a10') +
    Object.entries(lots)
      .map(([c, d]) => area(d, c))
      .join('')
  );
}

/** The wall and all that's painted on it that keeps still, the ceiling with its stars, and the floor. `columns`: the writing at each side. */
function tombWall(r, p, columns) {
  const { W, H, M, wide, sky, top, fy, foot, col, gap, n, rh, left, right, u } = p;
  let h = block(0, 0, W, H, '#7b5530');
  // the ceiling: rows of five-armed stars
  h += block(0, 0, W, sky, '#1c2f5c');
  const q = M * (wide ? 0.03 : 0.038);
  let stars = '';
  for (let j = 0, y = q * 0.75; y < sky; y += q * 0.95, j++)
    for (let x = (j % 2) * q * 0.6 + q * 0.3; x < W + q; x += q * 1.2)
      for (let a = 0; a < 5; a++)
        stars += `M${fx(x)} ${fx(y)}l${fx(Math.sin(a * 1.2566) * q * 0.36)} ${fx(-Math.cos(a * 1.2566) * q * 0.36)}`;
  h += line(stars, '#e8b64c', q * 0.12);
  // the cornice: a row of leaves that curves out over the wall, on a roll of stone
  const leaf = M * (wide ? 0.022 : 0.028);
  const m = Math.ceil(W / leaf);
  const lots = {};
  const roll = (top - sky) * 0.2;
  for (let i = 0; i < m; i++) {
    const c = TINTS[i % TINTS.length];
    const x = (i * W) / m;
    lots[c] =
      `${lots[c] ?? ''}M${fx(x + leaf * 0.08)} ${fx(top - roll)}V${fx(sky + leaf * 0.7)}Q${fx(x + leaf / 2)} ${fx(sky - leaf * 0.1)} ${fx(x + leaf * 0.92)} ${fx(sky + leaf * 0.7)}V${fx(top - roll)}Z`;
  }
  h +=
    block(0, sky, W, top - sky, '#2a1a10') +
    Object.entries(lots)
      .map(([c, d]) => area(d, c))
      .join('');
  h += block(0, sky, W, top - sky, 'url(#pharaoh-under)');
  h += block(0, top - roll, W, roll, OCHRE) + block(0, top - roll, W, roll, 'url(#pharaoh-roll)');
  // the rows of paintings, on paler plaster, a band of blocks under each
  for (let i = 0; i < n; i++) {
    const y = top + i * (rh + gap);
    h += block(left, y, right - left, rh, '#a67a46') + blocks(left, y + rh, right - left, gap);
  }
  // the columns of signs at the sides
  for (const [x, writ] of [
    [col / 2, columns[0]],
    [W - col / 2, columns[1]],
  ]) {
    h += block(x - col / 2, top, col, foot - top, '#b88d55');
    h += put(
      put(nameRing(NAME_TALL, '#7c3a1c', '#d1aa70'), 0, writ.ring, 1) +
        writ.signs
          .map(([s, sx, sy]) =>
            put(sign(s, SIGNS[s].colour === OCHRE ? '#8f5a16' : undefined, '#e6cb98'), sx, sy, 1)
          )
          .join(''),
      x,
      top + M * 0.02,
      u
    );
  }
  h += line(
    `M${fx(col)} ${fx(top)}V${fx(foot)}M${fx(left - M * 0.004)} ${fx(top)}V${fx(foot)}M${fx(W - col)} ${fx(top)}V${fx(foot)}M${fx(right + M * 0.004)} ${fx(top)}V${fx(foot)}`,
    '#2a1a10',
    M * 0.005
  );
  // the stripes along the foot of the wall
  const s = (fy - foot) / 6;
  h +=
    block(0, foot, W, fy - foot, '#2a1a10') +
    block(0, foot + s * 0.5, W, s, RED) +
    block(0, foot + s * 1.9, W, s, OCHRE) +
    block(0, foot + s * 3.3, W, s * 2.7, '#5b3b20');
  // the floor: slabs of stone, running away to a point behind the wall, and the sand that got in
  h += block(0, fy, W, H - fy, '#6d4b2a');
  const cx = W / 2;
  const back = fy - M * 0.5;
  let joints = '';
  for (let i = -9; i <= 9; i++)
    joints += `M${fx(cx + i * M * 0.15)} ${fx(fy)}L${fx(cx + ((i * M * 0.15) / (fy - back)) * (H - back))} ${fx(H)}`;
  const rows = [0.16, 0.4, 0.72].map((f) => fy + (H - fy) * f);
  h += line(`${joints}${rows.map((y) => `M0 ${fx(y)}H${fx(W)}`).join('')}`, '#4a3019', M * 0.004);
  h += block(0, fy, W, (H - fy) * 0.35, 'url(#pharaoh-foot)');
  h += area(
    `M0 ${fx(fy + M * 0.02)}C${fx(W * 0.08)} ${fx(fy + M * 0.03)} ${fx(M * 0.24)} ${fx(fy + M * 0.075)} ${fx(M * 0.42)} ${fx(fy + M * 0.09)}C${fx(M * 0.24)} ${fx(fy + M * 0.12)} ${fx(M * 0.1)} ${fx(fy + M * 0.12)} 0 ${fx(fy + M * 0.13)}Z`,
    '#b08a55'
  );
  h += area(
    `M${fx(W)} ${fx(fy + M * 0.01)}C${fx(W - M * 0.12)} ${fx(fy + M * 0.03)} ${fx(W - M * 0.2)} ${fx(fy + M * 0.09)} ${fx(W - M * 0.36)} ${fx(fy + M * 0.1)}C${fx(W - M * 0.2)} ${fx(fy + M * 0.13)} ${fx(W - M * 0.1)} ${fx(fy + M * 0.13)} ${fx(W)} ${fx(fy + M * 0.15)}Z`,
    '#a57f4b'
  );
  return h;
}

/** The cracks and the joints between the wall's stones, over the paintings: they keep still while the paint moves. */
function cracks(r, { W, M, top, foot, left, right }) {
  const tall = (foot - top) / 5;
  const long = M * 0.44;
  let joints = '';
  for (let j = 0; j <= 5; j++) {
    const y = top + j * tall;
    if (j) joints += `M0 ${fx(y)}H${fx(W)}`;
    if (j < 5)
      for (let x = left + (j % 2) * long * 0.5 + long * 0.35; x < right; x += long)
        joints += `M${fx(x)} ${fx(y)}v${fx(tall)}`;
  }
  let breaks = '';
  for (let i = 0; i < 5; i++) {
    let [x, y] = [between(r, 0.08, 0.92) * W, top + (foot - top) * between(r, 0.05, 0.8)];
    breaks += `M${fx(x)} ${fx(y)}`;
    for (let s = 0; s < 6; s++)
      breaks += `l${fx(between(r, -0.02, 0.045) * M)} ${fx(between(r, 0.008, 0.035) * M)}`;
  }
  return line(joints, '#2a1a10', M * 0.0026, 0.36) + line(breaks, '#2a1a10', M * 0.0026, 0.55);
}

/**
 * The dark that fills the tomb, W x H px, but for pools of light. `lights`: [x, y, how far, how
 * bright (0 to 1)] each. It's in slices, cut at the heights in `cuts`, that the win can
 * lift one after another, from the floor up (--i).
 */
function gloom(W, H, lights, cuts) {
  const dots = globalThis.devicePixelRatio || 1; // the screen's own dots in a CSS px: 2.625 on many phones
  /** How far y (in whole px) is from the edge between two of those dots, in dots. */
  const off = (y) => Math.abs(y * dots - Math.round(y * dots));
  /** The nearest whole px to y that's also between two dots, or nearly: a slice that ended halfway one would let a line of light through. */
  const cut = (y) => {
    const near = Array.from({ length: 21 }, (_, i) => Math.round(y) + (i % 2 ? -1 : 1) * Math.ceil(i / 2));
    return near.find((at) => off(at) < 0.01) ?? near.sort((a, b) => off(a) - off(b))[0];
  };
  const edges = [0, ...cuts.map(cut), H];
  let h = '';
  for (let i = 0; i < edges.length - 1; i++) {
    const [y, tall] = [edges[i], edges[i + 1] - edges[i]];
    h += el('pharaoh-gloom', {
      top: `${y}px`,
      height: `${tall}px`,
      background: darkness(W, tall, y, '#0e0703', 0.88, lights),
      '--i': edges.length - 2 - i,
    });
  }
  return h;
}

const STEP = 0.9;

const STRIDE = 21;

/** The procession, walking right across a window `w` x `h` px, `k` px a unit. Everybody is in five pictures, one after another, twice over, so it can start again where nobody sees: the legs lean in turn. */
function procession(w, h, k) {
  const long = MARCH.reduce((sum, one) => sum + one.w, 0);
  const times = Math.ceil(w / (long * k)) + 1;
  /** One picture of them all: `part` of each, from `high` units up down to their feet. */
  const row = (cls, high, part, vars = {}) => {
    let inner = '';
    for (let i = 0; i < times; i++) {
      let x = i * long;
      for (const one of MARCH) {
        const art = part(one);
        if (art) inner += put(art, x + one.w / 2, 0, 1);
        x += one.w;
      }
    }
    return sprite(
      cls,
      0,
      h - high * k,
      times * long * k,
      high * k,
      `0 ${-high} ${times * long} ${high}`,
      inner,
      vars
    );
  };
  /** The legs of one side (0: far, 1: near) that hang from hips `high` units up. */
  const legs = (high, side) =>
    row('pharaoh-legs', high, (one) => one[high]?.[side], {
      '--a': deg(((Math.atan(STRIDE / 2 / high) * 180) / Math.PI) * (side ? 1 : -1)),
    });
  return el(
    'pharaoh-march',
    { '--by': `${fx(-long * k)}px`, '--d': `${fx((long / STRIDE) * STEP)}s`, '--step': `${STEP}s` },
    legs(HIP, 0) + legs(LOW, 0) + legs(HIP, 1) + legs(LOW, 1) + row('', 132, (one) => one.body)
  );
}

/** Water along the bottom of a window `w` x `h` px: a band `deep` px deep, with rows of the zigzag that painters drew for it. */
function river(w, h, deep, k) {
  const z = 7 * k;
  let d = '';
  for (let j = 0, y = h - deep + z * 1.1; y < h; y += z * 1.35, j++) {
    d += `M0 ${fx(y)}`;
    for (let x = 0, i = 0; x < w + z; x += z * 0.75, i++)
      d += `L${fx(x)} ${fx(y + (i % 2 ? z * 0.42 : -z * 0.1))}`;
  }
  return block(0, h - deep, w, deep, '#5d93b5') + line(d, '#2c5f8a', k * 1.7);
}

/** A duck in flight: from its place in the reeds up over the window, `from` and `to` ([x, y] px). `k`: px a unit. */
const duck = (from, to, k, vars) =>
  el(
    'pharaoh-flight',
    {
      left: `${fx(from[0])}px`,
      top: `${fx(from[1])}px`,
      '--dx': `${fx(to[0] - from[0])}px`,
      '--dy': `${fx(to[1] - from[1])}px`,
      ...vars,
    },
    sprite('pharaoh-beat', -10 * k, -32 * k, 16 * k, 30 * k, '-10 -32 16 30', DUCK_WINGS) +
      sprite('', -23 * k, -10 * k, 50 * k, 18 * k, '-23 -10 50 18', DUCK)
  );

/** A row of the wall where a boat is rowed along the river (`boats`: how many), in a window `w` x `h` px. */
function boating(r, w, h, k, boats) {
  const deep = 26 * k;
  const water = h - deep;
  let out = screen(
    river(w, h, deep, k) +
      [0.02, 0.98, ...(w > 520 * k ? [0.36, 0.68] : [])]
        .map((f, i) =>
          put(PAPYRUS, w * f, water + 8 * k, k * (i % 2 ? -0.86 : 0.94), k * (i % 2 ? 0.86 : 0.94))
        )
        .join('')
  );
  for (let i = 0; i < 3; i++)
    out += duck(
      [w * between(r, 0.02, 0.3), water - 20 * k],
      [w * between(r, 0.8, 1.15), 10 * k],
      k * between(r, 0.62, 0.8),
      {
        '--d': `${fx(between(r, 13, 17))}s`,
        '--delay': `${fx(-i * 4.6)}s`,
        '--rest': fx(0.24 + i * 0.27),
      }
    );
  const secs = ((w / k + 260) / 260) * 15;
  for (let i = 0; i < boats; i++) {
    /** A part of the boat, drawn from (x, y) in its own units. */
    const part = (cls, art, [x, y, bw, bh]) =>
      sprite(cls, x * k, y * k, bw * k, bh * k, `${x} ${y} ${bw} ${bh}`, art);
    out += el(
      'pharaoh-sail',
      {
        left: `${fx(w + 125 * k)}px`,
        top: `${fx(water + 13 * k)}px`,
        '--by': `${fx(-w - 250 * k)}px`,
        '--d': `${fx(secs)}s`,
        '--delay': `${fx(-secs * (0.36 + i / boats))}s`,
        '--rest': fx((0.36 + i / boats) % 1),
      },
      part('', CABIN, [-28, -82, 56, 66]) +
        part('pharaoh-oars', OARS, [-96, -36, 200, 50]) +
        part('pharaoh-crew', CREW, [-96, -52, 200, 34]) +
        part('', HULL, [-118, -82, 236, 78])
    );
  }
  return out;
}

/** A row of the wall with the jokes on it: the board game, the mouse queen and a table of offerings, and writing between them. In a window `w` x `h` px. */
function jokes(r, w, h, k) {
  const room = w / k;
  // what goes in, and how wide each one is; as many as there's room for
  const items = [
    'game',
    ...(room > 330 ? ['queen'] : []),
    ...(room > 480 ? ['table'] : []),
    ...(room > 800 ? ['game', 'queen'] : []),
    ...(room > 1300 ? ['table', 'game'] : []),
  ];
  const WIDE = { game: 128, queen: 104, table: 92 };
  const used = items.reduce((sum, i) => sum + WIDE[i], 0);
  const space = (room - used) / (items.length + 1);
  let still = '';
  let moving = '';
  let x = space;
  /** A short text of small signs in the room between two things: from x0, `wide` units. */
  const text = (x0, wide) => {
    const n = Math.min(3, Math.floor((wide - 8) / 24));
    let d = '';
    for (let c = 0; c < n; c++) {
      const cx = x0 + wide / 2 + (c - (n - 1) / 2) * 24;
      let y = -122;
      d += line(`M${fx(cx + 12)}-126V-22${c ? '' : `M${fx(cx - 12)}-126V-22`}`, '#5e3517', 0.9);
      for (const [row, tall] of shuffled(r, WORDS)) {
        if (y + tall * 0.42 > -24) break;
        // (a word, sign by sign)
        d += row
          .map(([s, sx, sy]) =>
            put(
              sign(s, SIGNS[s].colour === OCHRE ? '#8f5a16' : undefined, '#cfa970'),
              cx + sx * 0.42,
              y + sy * 0.42,
              0.42
            )
          )
          .join('');
        y += tall * 0.42 + 5;
      }
    }
    return d;
  };
  for (const item of items) {
    still += text(x - space, space);
    const cx = x + WIDE[item] / 2;
    if (item === 'game') {
      still += put(LION + GAZELLE + GAME_TABLE, cx, 0, 1.12);
      moving += sprite(
        'pharaoh-move',
        (cx - 1.12 * 34) * k,
        h - 1.12 * 56 * k,
        34 * 1.12 * k,
        22 * 1.12 * k,
        '-4 -8 34 22',
        LION_ARM,
        { 'transform-origin': `${fx(4 * 1.12 * k)}px ${fx(8 * 1.12 * k)}px` }
      );
    } else if (item === 'queen') {
      still += put(MOUSE_QUEEN, cx + 12, 0, 1.14);
      moving += sprite(
        'pharaoh-fan',
        (cx + 12 - 1.14 * 43) * k,
        h - 1.14 * 98 * k,
        28 * 1.14 * k,
        60 * 1.14 * k,
        '-14 -54 28 60',
        QUEENS_FAN,
        { 'transform-origin': `50% 92%` }
      );
    } else still += put(OFFERINGS, cx, 0, 1.12);
    x += WIDE[item] + space;
  }
  still += text(x - space, space);
  return screen(put(still, 0, h - 1.5 * k, k)) + moving;
}

/** A row of the wall with a marsh on it: papyrus, a crocodile, fish, and ducks taking off. In a window `w` x `h` px. */
function marsh(r, w, h, k) {
  const deep = 34 * k;
  let out = screen(
    river(w, h, deep, k) +
      [0.06, 0.3, 0.62, 0.9]
        .map((f, i) =>
          put(PAPYRUS, w * f, h - deep + 9 * k, k * (i % 2 ? -1.08 : 1.02), k * (i % 2 ? 1.08 : 1.02))
        )
        .join('')
  );
  for (let i = 0; i < 4; i++)
    out += duck(
      [w * between(r, 0, 0.45), h - deep - 10 * k],
      [w * between(r, 0.7, 1.1), 6 * k],
      k * between(r, 0.7, 0.9),
      { '--d': `${fx(between(r, 11, 15))}s`, '--delay': `${fx(-i * 3.4)}s`, '--rest': fx(0.16 + i * 0.21) }
    );
  for (let i = 0; i < 2; i++)
    out += el(
      'pharaoh-swim',
      {
        left: `${fx(w + 30 * k)}px`,
        top: `${fx(h - deep * (0.34 + i * 0.22))}px`,
        '--by': `${fx(-w - 60 * k)}px`,
        '--d': `${26 + i * 7}s`,
        '--delay': `${-9 - i * 13}s`,
        '--rest': 0.35 + i * 0.3,
      },
      sprite('', -17 * k, -12 * k, 34 * k, 24 * k, '-17 -12 34 24', FISH)
    );
  out += el(
    'pharaoh-swim',
    {
      left: `${fx(w + 60 * k)}px`,
      top: `${fx(h - deep * 0.82)}px`,
      '--by': `${fx(-w - 120 * k)}px`,
      '--d': '64s',
      '--delay': '-22s',
      '--rest': 0.34,
    },
    sprite('', -52 * k, -20 * k, 106 * k, 28 * k, '-52 -20 106 28', CROC)
  );
  return out;
}

/** Something that stands on the floor or hangs on the wall: `art` at (x, y) px, `q` px a unit, in the box [left, top, wide, tall] it's drawn in. `cls`: how it moves, if it does. */
const standing = (art, x, y, q, [bx, by, bw, bh], cls = '', vars = {}) =>
  sprite(cls, x + bx * q, y + by * q, bw * q, bh * q, `${bx} ${by} ${bw} ${bh}`, art, vars);

/** The signs of a column (`writ`: what writing() gave) again in shining gold, its middle at x px and its top at y; `u` px a unit. In slices that light up from the bottom. */
function gilded(writ, x, y, u) {
  const SLICES = 9;
  const lowest = Math.max(...writ.signs.map(([, , sy]) => sy)) + 1;
  const lots = Array.from({ length: SLICES }, () => []);
  for (const s of writ.signs) lots[Math.floor((s[2] / lowest) * SLICES)].push(s);
  let h = '';
  // a slice: its signs, each with a glow round it
  lots.forEach((signs, i) => {
    if (!signs.length) return;
    const from = Math.min(...signs.map(([, , sy]) => sy)) - 6;
    const tall = Math.max(...signs.map(([s, , sy]) => sy + SIGNS[s].h)) + 6 - from;
    const art = signs
      .map(
        // (one sign, in gold)
        ([s, sx, sy]) =>
          oval(
            sx + SIGNS[s].w / 2,
            sy + SIGNS[s].h / 2,
            SIGNS[s].w * 0.8 + 5,
            'url(#pharaoh-shine)',
            SIGNS[s].h * 0.7 + 5
          ) + put(sign(s, '#ffe48c', '#b06a14'), sx, sy, 1)
      )
      .join('');
    h += sprite(
      'pharaoh-gild',
      x - 34 * u,
      y + from * u,
      68 * u,
      tall * u,
      `-34 ${fx(from)} 68 ${fx(tall)}`,
      art,
      { '--t': `${fx(0.25 + (1 - (i + 1) / SLICES) * 1.35)}s` }
    );
  });
  return h;
}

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
 * A <div> of a scene, as HTML (pharaoh.css places it absolutely). `cls`: its classes;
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
const screen = (inner, cls = 'pharaoh-full') =>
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
/**
 * A still part of a scene (one element, such as `strip` and `screen` give), in a layer of its own from the
 * start: for the first one after a place where a win puts its pieces. Otherwise it shares a layer with what's under it, until those pieces
 * come between them: then it gets a new one, and a phone may show a frame before it has painted that, with
 * the part gone.
 */
const stays = (part) =>
  part.replace(
    /^<(\w+)(?: class="([^"]*)")?/,
    (_, tag, cls) => `<${tag} class="${cls ? `${cls} ` : ''}pharaoh-stays"`
  );

/** A box with the colors that shade the drawings in it. */
const painted = (w, h, inside, cls) => box(w, h, defs(PAINT) + inside, cls);

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="pharaoh ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#b98a52, #7c5530)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  {
    id: 'scarab',
    name: { en: 'Winged scarab', es: 'Escarabajo alado' },
    fills: true,
    wide: true,
    draw: (w, h) => scarab(w, h),
    win: spread,
  },
  { id: 'coffin', name: { en: 'Golden coffin', es: 'Sarcófago de oro' }, draw: (s) => coffin(s) },
  { id: 'jackal', name: { en: 'Jackal', es: 'Chacal' }, draw: (s) => jackal(s) },
  {
    id: 'procession',
    name: { en: 'Procession', es: 'Procesión' },
    fills: true,
    wide: true,
    draw: (w, h) => parade(w, h),
  },
  { id: 'game', name: { en: 'Board game', es: 'Juego de mesa' }, draw: (s) => boardGame(s) },
  { id: 'mouse-queen', name: { en: 'Mouse queen', es: 'Reina ratona' }, draw: (s) => mouseQueen(s) },
  {
    id: 'boat',
    name: { en: 'River boat', es: 'Barca del río' },
    fills: true,
    wide: true,
    draw: (w, h) => riverBoat(w, h),
  },
  { id: 'name', name: { en: 'Royal name', es: 'Nombre real' }, draw: (s) => royalName(s) },
  { id: 'hippo', name: { en: 'Blue hippo', es: 'Hipopótamo azul' }, draw: (s) => hippo(s) },
  {
    id: 'marsh',
    name: { en: 'Papyrus marsh', es: 'Pantano de papiros' },
    fills: true,
    wide: true,
    draw: (w, h) => papyrusMarsh(w, h),
  },
  { id: 'torch', name: { en: 'Torch', es: 'Antorcha' }, draw: (s) => torch(s) },
  { id: 'beetle', name: { en: 'Beetle', es: 'Escarabajo' }, draw: (s) => sunRoller(s) },
  { id: 'falcon-jar', name: { en: 'Falcon jar', es: 'Vaso con halcón' }, draw: (s) => lidJar(s, 'falcon') },
  { id: 'jackal-jar', name: { en: 'Jackal jar', es: 'Vaso con chacal' }, draw: (s) => lidJar(s, 'jackal') },
  { id: 'offerings', name: { en: 'Offerings', es: 'Ofrendas' }, draw: (s) => feast(s) },
];
