/*! Potion Shop, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A potion shop at night: a cauldron bubbling over a violet fire, crooked
// shelves of glowing bottles (no two alike), a raven, a still, a crystal ball,
// and the moon over the town in a round window. It's all SVG, moved by CSS.
// Everything on its shelves is marked where its drawing begins and where it
// ends: look for "begins:" to go from one to the next.
//
// To use it in a project of your own, copy this file and potion-shop.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="potion-shop.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, cauldron } from './potion-shop.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = cauldron(240); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, cauldron, bottle, potionShelves, raven,
// crystalBall, roundWindow, alembic, coloredSmoke, glowingToadstools,
// moonChart, hangings, wallpaper.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(94), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="potion-shop potion-shop-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/** A potion shop at night: shelves of glowing bottles round a cauldron that bubbles over a violet fire. */
function drawScene(r, W, H) {
  const p = shopPlan(W, H);
  const { M, wide, cx, k, foot, rim, fy, beam, pane } = p;
  // ---------- shelves, in columns to both sides of the window ----------
  const oddments = ['mushrooms', 'books', 'hourglass', 'crystals', 'inkpot', 'bell', 'mortar'];
  let o = Math.floor(r() * 7);
  let queue = [...POTIONS]; // the potions still to be put up
  const last = []; // the last few put up, the newest first
  /** Is this potion unlike the last few: another bottle, and another colour? */
  const fresh = (it) => !last.some((q) => q[0] === it[0] || glowOf(q) === glowOf(it));
  /** What goes on a shelf next: a potion, or (the second thing on some of them) one of the curios. */
  const next = (odd) => (i, room) => {
    if (i === odd && CURIOS[oddments[o % 7]][1] <= room) return oddments[o++ % 7];
    // (when only a few are left, on a very big wall, the rest come round again)
    if (queue.length < 6) queue = [...queue, ...POTIONS.filter((it) => !queue.includes(it))];
    const fits = queue.filter((it) => breadth(it) <= room);
    const it = fits.find(fresh) || fits[0];
    if (!it) return null;
    queue.splice(queue.indexOf(it), 1);
    last.unshift(it);
    last.length = Math.min(last.length, 4);
    return it;
  };
  let [wood, glass] = ['', ''];
  const stand = []; // the potions on them: { middle, cork (where, if it has one), c: colour, k }
  const racks = []; // each shelf's middle and reach, for some light on it
  const cw = wide ? M * 0.4 : W * 0.3; // a column's width
  const inner = wide ? M * 0.215 : W * 0.19; // how far the first starts from the middle
  const bk = (M * (wide ? 0.142 : 0.128)) / 66;
  const base = fy + (H - fy) * 0.16; // where things along the wall stand
  // the shelves hang one above another: below what hangs from the beam, and above
  // what stands by the wall (on a phone, that's the raven's head), as many as
  // there's room for with the tallest bottles on them
  const first = beam + M * (wide ? 0.19 : H > M * 1.2 ? 0.36 : 0.3);
  const lowest = wide ? first + M * 0.19 : base - M * 0.435;
  const rows = Math.max(1, Math.floor((lowest - first) / (M * 0.172)) + 1);
  const apart = Math.min(M * 0.19, (lowest - first) / Math.max(1, rows - 1));
  const boards = Array.from({ length: rows }, (_, i) => first + i * apart);
  for (const s of [-1, 1]) {
    for (let c = 0; inner + c * cw * 1.08 < W / 2 - M * 0.05; c++) {
      boards.forEach((y, j) => {
        const from = inner + c * cw * 1.08;
        const x = s < 0 ? cx - from - cw : cx + from;
        const w = cw * between(r, 0.86, 1);
        const shelf = brewShelf(
          x + (cw - w) * (s < 0 ? 0.7 : 0.3),
          y + M * (between(r, -0.012, 0.012) + (c % 2 ? 0.058 : 0)),
          w,
          bk,
          between(r, -1.8, 1.8),
          next((j + c + (s > 0 ? 1 : 0)) % 2 ? 1 : 9)
        );
        wood += shelf.wood;
        glass += shelf.glass;
        stand.push(...shelf.stand);
        racks.push([x + cw / 2, y - bk * 22, cw * 0.62]);
      });
    }
  }
  // ---------- what stands along the wall, and hangs from the beam ----------
  /**
   * Something (`g`) standing at x with its foot at y, `tall` px high (`units` in its own box), its
   * shadow under it. reach: how far the shadow goes to each side, in parts of its height.
   */
  const place = (g, x, y, tall, units, reach) =>
    oval(x, y, tall * reach, '#000', tall * 0.035, 0.35) + put(g, x, y, tall / units);
  let things = '';
  const chest = M * (wide ? 0.262 : 0.29); // how tall the chest of drawers is
  const perch = [wide ? cx + M * 0.49 : W * 0.905, base - (chest * 90) / 92];
  const still = [cx - M * 0.52, (M * 0.345) / 138]; // the still: where, and px a unit
  const glowing = []; // [x, y, how big, colour]: the tub of toadstools, the crystal ball, the still
  if (wide) {
    things +=
      place(STILL, still[0], base, still[1] * 138, 138, 0.5) +
      place(DRAWERS, perch[0], base, chest, 92, 0.62);
    glowing.push([still[0] - still[1] * 27, base - still[1] * 100, M * 0.12, 1]);
    // further out, while there's room
    if (W / 2 > M * 0.86) {
      things +=
        place(TUB, cx - M * 0.86, base + M * 0.012, M * 0.17, 66, 0.5) +
        place(ORB_TABLE, cx + M * 0.84, base, M * 0.285, 98, 0.34);
      glowing.push(
        [cx - M * 0.86, base - M * 0.12, M * 0.17, 6],
        [cx + M * 0.84, base - (M * 0.285 * 78) / 98, M * 0.15, 5]
      );
    }
    if (W / 2 > M * 1.12) things += place(BROOM, cx - M * 1.1, base, M * 0.345, 118, 0.1);
  } else {
    things +=
      place(DRAWERS, perch[0], base, chest, 92, 0.62) + place(ORB_TABLE, W * 0.105, base, M * 0.33, 98, 0.34);
    glowing.push([W * 0.105, base - (M * 0.33 * 78) / 98, M * 0.17, 5]);
    if (H > M * 1.55) things += put(MOON_CHART, cx, pane[1] + pane[2] * 60 + M * 0.13, (M * 0.27) / 84);
  }
  const hk = (M * (wide ? 0.118 : 0.155)) / 56;
  const hooks = wide
    ? [
        [-0.178, 'moon'],
        [0.19, 'toadstools'],
        [-0.639, 'lavender'],
        [0.645, 'herbs'],
        [-1.063, 'toadstools'],
        [1.058, 'lavender'],
      ].map(([t, g]) => [cx + M * t, g])
    : [
        [0.075, 'lavender'],
        [0.2, 'herbs'],
        [0.8, 'moon'],
        [0.925, 'toadstools'],
      ].map(([t, g]) => [W * t, g]);
  const lights = [
    [cx, rim, M * 0.95, 0.95],
    [cx, foot, M * 0.5, 0.7],
    [pane[0], pane[1], M * 0.36, 0.7],
    ...glowing.map(([x, y, q]) => [x, y, q * 1.3, 0.6]),
    ...hooks.map(([x]) => [x, beam + M * 0.08, M * 0.13, 0.35]),
    ...racks.map(([x, y, q]) => [x, y, q, 0.42]),
  ];
  layout.potion = { ...p, stand };
  let h =
    defs(PAINT + POTION_PAINT) +
    screen(
      shopRoom(r, p) +
        put(TOWN + ROOFS + ROUND_FRAME, ...pane) +
        wood +
        things +
        hooks.map(([x, g]) => put(HANGINGS[g], x, beam - 1, hk)).join('') +
        gloom('potionShopMurk', W, H, '#050d10', 0.76, lights) +
        glowing.map(([x, y, q, c]) => oval(x, y, q, `url(#potion-shop-glow${c})`, q, 0.8)).join('') +
        glass
    );
  // a cloud crossing the moon in the window
  {
    const [x, y, q] = [pane[0], pane[1], pane[2] * 42];
    h += el(
      'potion-shop-porthole',
      { left: `${fx(x - q)}px`, top: `${fx(y - q)}px`, width: `${fx(q * 2)}px`, height: `${fx(q * 2)}px` },
      sprite(
        'potion-shop-cloud',
        -q * 0.9,
        q * 0.42,
        q * 1.3,
        q * 0.46,
        '0 0 60 22',
        area('M4 20C-2 14 6 8 12 11C14 2 28 0 32 8C38 3 48 6 48 12C56 11 61 17 55 20Z', '#8f86c9', 0.75),
        { '--dx': `${fx(q * 2.9)}px` }
      )
    );
    // (the bars go back over it)
    h += sprite(
      'potion-shop-still',
      x - q,
      y - q,
      q * 2,
      q * 2,
      '-42 -42 84 84',
      line('M0-42V42M-42 0H42', '#2a1a28', 2.2) + ROOFS
    );
  }
  // some of the bottles glow and fade, each in its own time (of those in the window: a glow that
  // nobody can see makes every frame of a swipe or a win more work)
  const inWindow = stand.filter(({ middle: [x, y] }) => x > 0 && x < W && y > 0 && y < H);
  for (let i = 0; i < Math.min(7, inWindow.length); i++) {
    const { middle, c } = inWindow[Math.floor(((i + r() * 0.8) / 7) * inWindow.length)];
    const q = bk * 46;
    h += el('potion-shop-pulse', {
      left: `${fx(middle[0] - q)}px`,
      top: `${fx(middle[1] - q)}px`,
      width: `${fx(q * 2)}px`,
      height: `${fx(q * 2)}px`,
      background: `radial-gradient(closest-side, rgba(${BREWS[c][3]}, .55), rgba(${BREWS[c][3]}, .16) 55%, transparent)`,
      '--o': 1,
      ...timing(r, 4, 7),
    });
  }
  // the raven on the chest of drawers: it looks about, and winks
  {
    const rk = (M * (wide ? 0.115 : 0.14)) / 62;
    const at = [perch[0] - 30 * rk, perch[1] - 60 * rk, 78 * rk, 64 * rk, '-30 -60 78 64'];
    const whole = `<svg viewBox="-30 -60 78 64" style="width:100%;height:100%">`;
    h += el(
      'potion-shop-still',
      {
        left: `${fx(at[0] + (wide ? 0 : -18 * rk))}px`,
        top: `${fx(at[1])}px`,
        width: `${fx(at[2])}px`,
        height: `${fx(at[3])}px`,
        transform: 'scaleX(-1)',
      },
      `${whole}${RAVEN}</svg><div class="potion-shop-nod">${whole}${RAVEN_HEAD}</svg><div class="potion-shop-wink">${whole}${RAVEN_WINK}</svg></div></div>`
    );
  }
  // the still: its lamp's flame, and what drips from its spout
  if (wide) {
    const [x, u] = still;
    h += candleLight(r, x - 27 * u, base - 66 * u, u * 0.95);
    h += el('potion-shop-drip', {
      left: `${fx(x + 31.5 * u)}px`,
      top: `${fx(base - 89 * u)}px`,
      width: `${fx(3.6 * u)}px`,
      height: `${fx(4.6 * u)}px`,
      '--dy': `${fx(22 * u)}px`,
    });
  }
  // the fire: violet, on a bed of stones, its light on the floor
  h += el('potion-shop-violet', {
    left: `${fx(cx - k * 150)}px`,
    top: `${fx(foot - k * 62)}px`,
    width: `${fx(k * 300)}px`,
    height: `${fx(k * 100)}px`,
  });
  [
    // (two lick up round the cauldron's sides)
    [1, -70, 40, 74, -16, '#5a35d6', 1.3, -0.4],
    [2, 70, 42, 80, 16, '#5a35d6', 1.15, -0.8],
    [0, -66, 24, 46, -14, '#8f6bff', 1, -0.7],
    [1, 67, 24, 50, 14, '#8f6bff', 1.1, -0.1],
    [0, -20, 40, 56, -3, '#7a52f0', 1.45, 0],
    [2, 18, 40, 58, 3, '#7a52f0', 1.25, -0.3],
    [0, 0, 32, 42, 0, '#a98bff', 0.95, -0.5],
    [1, -30, 22, 30, -4, '#c9b3ff', 0.85, -0.2],
    [0, 30, 20, 28, 4, '#c9b3ff', 0.9, -0.6],
  ].forEach(
    ([shape, dx, w, t, tilt, fill, d, delay]) =>
      (h += tongue(shape, cx + dx * k, foot - 3 * k, w * k, t * k, tilt, fill, d, delay))
  );
  h += sprite(
    'potion-shop-still',
    cx - 112 * k,
    rim - 24 * k,
    224 * k,
    192 * k,
    '-112 -24 224 192',
    CAULDRON + put(BREW, 0, -2.5, 1) + CAULDRON_LIP + HEARTHSTONES
  );
  // its glow, the bubbles on the brew, the ones that float off, and the steam
  h += el('potion-shop-brewglow', {
    left: `${fx(cx - k * 150)}px`,
    top: `${fx(rim - k * 120)}px`,
    width: `${fx(k * 300)}px`,
    height: `${fx(k * 190)}px`,
  });
  for (let i = 0; i < 7; i++) {
    const s = k * between(r, 11, 22);
    const [a, d] = [r() * Math.PI * 2, Math.sqrt(r())];
    h += el('potion-shop-bubble', {
      left: `${fx(cx + Math.cos(a) * d * k * 62 - s / 2)}px`,
      top: `${fx(rim - k * 2.5 + Math.sin(a) * d * k * 8 - s * 0.8)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      ...timing(r, 1.5, 2.9),
    });
  }
  for (let i = 0; i < 7; i++) {
    const s = k * between(r, 7, 15);
    h += el('potion-shop-bubble potion-shop-adrift', {
      left: `${fx(cx + between(r, -56, 56) * k - s / 2)}px`,
      top: `${fx(rim - k * 6 - s)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--dx': `${fx(k * between(r, -40, 40))}px`,
      '--mx': `${fx(k * between(r, -22, 22))}px`,
      '--dy': `${fx(-k * between(r, 70, 170))}px`,
      '--rest': fx(r()),
      ...timing(r, 5, 9),
    });
  }
  for (let i = 0; i < 6; i++) {
    const s = k * between(r, 54, 78);
    h += el('potion-shop-steam', {
      left: `${fx(cx + between(r, -34, 34) * k - s / 2)}px`,
      top: `${fx(rim - k * 12 - s / 2)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--c': i % 3 === 1 ? '240, 150, 230' : '150, 235, 185',
      '--dx': `${fx(k * between(r, -60, 60))}px`,
      '--dy': `${fx(-Math.min(H * 0.42, k * 330) * between(r, 0.8, 1))}px`,
      '--d': '12s',
      '--delay': `${fx(-i * 2)}s`,
      '--rest': fx((i + 0.5) / 6),
    });
  }
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The cauldron boils
 * over, smoke of every color rolls up, corks pop and the bottles fizz.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.potion-shop-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 2.5);
  const layer = document.createElement('div');
  layer.className = 'potion-shop-win';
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

/** The win: the cauldron boils over in coloured smoke, corks pop and the bottles fizz. */
function drawWin(r, W, H) {
  const p = layout.potion;
  if (!p) return '';
  const { M, wide, cx, k, rim, stand } = p;
  let h = el('potion-shop-boil', {
    left: `${fx(cx - k * 190)}px`,
    top: `${fx(rim - k * 170)}px`,
    width: `${fx(k * 380)}px`,
    height: `${fx(k * 270)}px`,
  });
  // ---------- smoke, billowing up and out in every colour ----------
  // (no greens: the stars on the Level Complete card are green, and it drifts behind them)
  const smoke = [2, 4, 5, 7, 1, 3, 10, 2];
  const reach = wide ? Math.min(W * 0.46, M * 1.05) : W * 0.42;
  for (let i = 0; i < smoke.length; i++) {
    const side = [-0.95, 0.6, -0.5, 1][i % 4]; // (to the left and the right, not up behind the win card's words)
    const s = k * between(r, 88, 114);
    h += sprite(
      'potion-shop-billow',
      cx + side * k * 44 - s / 2,
      rim - k * 12 - s / 2,
      s,
      s,
      '-50 -50 100 100',
      puff(r, BREWS[smoke[i]]),
      {
        '--dx': `${fx(side * reach + between(r, -0.08, 0.08) * M)}px`,
        '--dy': `${fx(-H * between(r, wide ? 0.16 : 0.12, wide ? 0.5 : 0.7))}px`,
        '--turn': deg(between(r, -80, 80)),
        '--t': `${fx(0.15 + i * 0.27)}s`,
      }
    );
  }
  // ---------- the cauldron rocks, froth pouring down it ----------
  /** A picture in the rocking cauldron's piece, over just the part [x, y, w, h] of it that it needs (in the cauldron's units). */
  const inside = (cls, [x, y, w, tall], g, vars) =>
    sprite(cls, (x + 112) * k, (y + 60) * k, w * k, tall * k, [x, y, w, tall].map(fx).join(' '), g, vars);
  h += el(
    'potion-shop-rumble',
    {
      left: `${fx(cx - 112 * k)}px`,
      top: `${fx(rim - 60 * k)}px`,
      width: `${fx(224 * k)}px`,
      height: `${fx(228 * k)}px`,
    },
    inside('potion-shop-still', [-112, -24, 224, 192], CAULDRON + put(BREW, 0, -2.5, 1) + CAULDRON_LIP) +
      FROTH_RUNS.map(([x, w, d], i) => {
        const y = 14 - (x * x) / 520; // (the rim curves)
        const [l, rt, q] = [x - w / 2, x + w / 2, w / 2];
        return inside(
          'potion-shop-run',
          [l - 4, y - 8, w + 8, d + 9],
          area(
            `M${fx(l - 4)} ${fx(y - 8)}H${fx(rt + 4)}Q${fx(rt)} ${fx(y)} ${fx(rt)} ${fx(y + 8)}V${fx(y + d - q)}A${q} ${q} 0 0 1 ${fx(l)} ${fx(y + d - q)}V${fx(y + 8)}Q${fx(l)} ${fx(y)} ${fx(l - 4)} ${fx(y - 8)}Z`,
            '#a5f8c2'
          ) + line(`M${fx(x - w * 0.24)} ${fx(y + 8)}V${fx(y + d - w * 0.7)}`, '#ffffff', w * 0.16, 0.7),
          { '--t': `${fx(0.5 + i * 0.13)}s` }
        );
      }).join('') +
      inside('potion-shop-froth', [-100, -58, 200, 82], FROTH_HEAP)
  );
  // ---------- corks pop, one bottle after another ----------
  const pops = 8;
  // (from all over the shelves; the ones off the edge of the window left out)
  const seen = stand.filter(({ cork }) => cork && cork[0] > M * 0.03 && cork[0] < W - M * 0.03);
  for (let i = 0; i < Math.min(pops, seen.length); i++) {
    const { cork, c, k: u } = seen[Math.floor((((i * 5) % pops) / pops) * seen.length)];
    const [, , pale, rgb] = BREWS[c];
    const [x, y] = cork;
    const t = 0.35 + i * 0.29;
    const away = pick(r, [-1, 1]);
    // the fizz: a jet of drops, over a glow
    const bits = [
      [
        0,
        u * 14,
        u * 74,
        `radial-gradient(closest-side, rgba(${rgb}, .6), rgba(${rgb}, .2) 55%, transparent)`,
      ],
    ];
    for (let j = 0; j < 13; j++) {
      const [bx, by] = go(0, 0, between(r, -26, 26), u * between(r, 12, 58));
      bits.push([bx, by, u * between(r, 3.5, 8), dot(pale, rgb, 0.95)]);
    }
    h += cluster('potion-shop-fizz', x, y - u * 3, bits, { '--t': `${fx(t)}s` });
    // froth over the mouth (it hides the cork that's painted there), and the cork
    h += sprite(
      'potion-shop-cap',
      x - 11 * u,
      y - 11 * u,
      22 * u,
      20 * u,
      '-11 -11 22 20',
      area('M-9 5C-12 1-10-5-6-5C-5-10 5-10 6-5C10-5 12 1 9 5C8 8 5 6 4 5Q0 7-4 5C-5 8-8 8-9 5Z', pale) +
        area(ring(-3, -3, 2) + ring(3, -4, 1.6) + ring(0, 1, 1.5), '#ffffff', 0.8),
      { '--t': `${fx(t)}s` }
    );
    h += sprite(
      'potion-shop-cork',
      x - 7 * u,
      y - 10 * u,
      14 * u,
      11 * u,
      '-7 -5.5 14 11',
      area('M-4 4L-5-4H5L4 4Z', '#c99a60') + line('M-3-2H3', '#efcd9c', 1.2),
      {
        '--dx': `${fx(away * u * between(r, 34, 80))}px`,
        '--up': `${fx(-u * between(r, 80, 130))}px`,
        '--dy': `${fx(u * between(r, 50, 110))}px`,
        '--a': deg(away * between(r, 420, 760)),
        '--t': `${fx(t)}s`,
      }
    );
  }
  // sparks of magic, up out of the brew
  for (let i = 0; i < 2; i++) {
    const bits = [];
    for (let j = 0; j < 18; j++) {
      const [bx, by] = go(0, 0, between(r, -34, 34), M * between(r, 0.12, 0.5));
      const [, , pale, rgb] = pick(r, BREWS);
      bits.push([bx, by, M * between(r, 0.009, 0.02), dot(pale, rgb, 0.95)]);
    }
    h += cluster('potion-shop-burst', cx, rim - k * 14, bits, {
      '--t': `${fx(0.4 + i * 1.1)}s`,
      '--rise': `${fx(-M * 0.12)}px`,
    });
  }
  return h;
}

// ---------------- one thing at a time ----------------

/** A cauldron bubbling over a violet fire, `size` px across. */
export function cauldron(size) {
  const r = seeded(3);
  const k = (size * 0.96) / 224;
  const [cx, foot] = [size / 2, size * 0.94];
  const rim = foot - 160 * k;
  let out = '';
  [
    [1, -70, 40, 74, -16, '#5a35d6', 1.3, -0.4],
    [2, 70, 42, 80, 16, '#5a35d6', 1.15, -0.8],
    [0, -66, 24, 46, -14, '#8f6bff', 1, -0.7],
    [1, 67, 24, 50, 14, '#8f6bff', 1.1, -0.1],
    [0, -20, 40, 56, -3, '#7a52f0', 1.45, 0],
    [2, 18, 40, 58, 3, '#7a52f0', 1.25, -0.3],
    [0, 0, 32, 42, 0, '#a98bff', 0.95, -0.5],
  ].forEach(
    ([shape, dx, w, t, tilt, fill, d, delay]) =>
      (out += tongue(shape, cx + dx * k, foot - 3 * k, w * k, t * k, tilt, fill, d, delay))
  );
  out += sprite(
    'potion-shop-still',
    cx - 112 * k,
    rim - 24 * k,
    224 * k,
    192 * k,
    '-112 -24 224 192',
    CAULDRON + put(BREW, 0, -2.5, 1) + CAULDRON_LIP + HEARTHSTONES
  );
  out += el('potion-shop-brewglow', {
    left: `${fx(cx - k * 116)}px`,
    top: `${fx(rim - k * 80)}px`,
    width: `${fx(k * 232)}px`,
    height: `${fx(k * 130)}px`,
  });
  for (let i = 0; i < 6; i++) {
    const s = k * between(r, 12, 23);
    const [a, d] = [r() * Math.PI * 2, Math.sqrt(r())];
    out += el('potion-shop-bubble', {
      left: `${fx(cx + Math.cos(a) * d * k * 60 - s / 2)}px`,
      top: `${fx(rim - k * 2.5 + Math.sin(a) * d * k * 8 - s * 0.8)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      ...timing(r, 1.5, 2.9),
    });
  }
  for (let i = 0; i < 4; i++) {
    const s = k * between(r, 9, 16);
    out += el('potion-shop-bubble potion-shop-adrift', {
      left: `${fx(cx + between(r, -50, 50) * k - s / 2)}px`,
      top: `${fx(rim - k * 6 - s)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--dx': `${fx(k * between(r, -26, 26))}px`,
      '--mx': `${fx(k * between(r, -16, 16))}px`,
      '--dy': `${fx(-k * between(r, 26, 44))}px`,
      '--rest': fx(r()),
      ...timing(r, 3, 5),
    });
  }
  return painted(size, size, out);
}

/**
 * One of the shop's potions, `size` px tall, glowing. `which` is the name of a
 * bottle or of what's in one ('heart', 'skull', 'moon', 'gem', 'star', 'eyes',
 * 'flame', 'fireflies'...), or a row like the ones in POTIONS, for a potion of
 * your own: ['star', 3, 'full', { stopper: 'gold' }].
 */
export function bottle(size, which = 'heart') {
  const it = Array.isArray(which)
    ? which
    : POTIONS.find(([kind, , , { inside } = {}]) => kind === which || inside === which);
  const { w, mouth, mid = [0] } = BOTTLES[it[0]];
  // (how high it stands, its stopper and all)
  const tall =
    { jar: 38, dropper: 52, tubes: 48, sand: 50 }[it[0]] ?? mouth[0] + (it[3]?.stopper === 'spire' ? 18 : 13);
  const k = Math.min((size * 0.92) / tall, (size * 0.88) / w);
  const c = glowOf(it);
  const [x, foot] = [size / 2, size * 0.94];
  const q = k * 42;
  return painted(
    size,
    size,
    el('potion-shop-pulse', {
      left: `${fx(x - q)}px`,
      top: `${fx(foot - k * 22 - q)}px`,
      width: `${fx(q * 2)}px`,
      height: `${fx(q * 2)}px`,
      background: `radial-gradient(closest-side, rgba(${BREWS[c][3]}, .5), rgba(${BREWS[c][3]}, .16) 55%, transparent)`,
      '--o': 1,
      '--d': '4.6s',
      '--delay': '0s',
    }) +
      `<svg class="potion-shop-whole" viewBox="${fx(-x / k)} ${fx(-foot / k)} ${fx(size / k)} ${fx(size / k)}">${oval(0, 0, w * 0.5, '#050d10', 2, 0.45)}${potion(it)}</svg>` +
      bubbles(it[2] && it[0] !== 'hoop' ? 5 : 0, x + mid[0] * k, foot, k)
  );
}

/**
 * Crooked shelves of potions across a box of `w` x `h` px. The shop has too many potions for one
 * set of shelves, so there are three (`set`: 1, 2 or 3), and every potion is on one of them.
 */
export function potionShelves(w, h, set = 1) {
  const r = seeded(1);
  const all = [...POTIONS];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  const [from, more] = SETS[set - 1];
  const potions = all.slice(from, SETS[set]?.[0]);
  const others = [...more];
  // how much wall is left free above and below them: none in a tile, and in a big place, enough for the
  // Gallery's buttons (at the top and the bottom, or on a phone on its side, all at the top)
  const [top, foot] = h < 300 ? [0, 0] : [60, h <= 480 && w >= 640 ? 8 : 80];
  const high = h - top - foot;
  // on as many shelves as let the potions be as big as they can
  let [k, rows] = [0, []];
  for (let n = 1; n <= potions.length; n++) {
    const dealt = dealOut(potions, n);
    const fits = Math.min(((high / n) * 0.8) / 66, (w * 0.96) / Math.max(...dealt.map(lengthOf)));
    if (fits > k) [k, rows] = [fits, dealt];
  }
  const step = high / rows.length;
  let [wood, glass] = ['', ''];
  rows.forEach((row, i) => {
    // (something else among them, where there's room)
    if (others.length && lengthOf([...row, others[0]]) * k <= w * 0.96)
      row.splice(i % 2 ? 1 : 3, 0, others.shift());
    const shelf = brewShelf(
      w * 0.02,
      top + (i + 0.88) * step,
      w * 0.96,
      k,
      between(r, -0.8, 0.8),
      (at) => row[at]
    );
    wood += shelf.wood;
    glass += shelf.glass;
  });
  return painted(w, h, screen(wood + glass), 'potion-shop-cut potion-shop-wall');
}

/** A raven, `size` px tall, looking about and winking. */
export function raven(size) {
  const whole = '<svg class="potion-shop-whole" viewBox="-32 -67 76 76">';
  return painted(
    size,
    size,
    `<div class="potion-shop-turned">${whole}${RAVEN}</svg><div class="potion-shop-nod">${whole}${RAVEN_HEAD}</svg><div class="potion-shop-wink">${whole}${RAVEN_WINK}</svg></div></div></div>`
  );
}

/** A crystal ball on its stand, `size` px tall, something stirring in it. */
export const crystalBall = (size) =>
  painted(
    size,
    size,
    el('potion-shop-violet', { left: '2%', top: '-2%', width: '96%', height: '96%' }) +
      `<svg class="potion-shop-whole" viewBox="-24 -46 48 48">${oval(0, 0, 14, '#050d10', 1.6, 0.45)}${area('M-13 0L-9-8H9L13 0Z', '#c9973f')}${area('M-12-9Q0-3 12-9L9-5H-9Z', '#efcb6e')}${oval(0, -25, 18, '#5a3cc4')}${oval(0, -25, 18, 'url(#potion-shop-glow5)', 18)}</svg>` +
      `<svg class="potion-shop-whole potion-shop-stir" viewBox="-24 -46 48 48">${line('M-11-20Q-6-32 4-28Q12-24 5-18Q-2-14-5-20Q-6-25 0-25', '#e9e1ff', 2, 0.75)}${area(ring(8, -33, 1) + ring(-9, -14, 0.9) + ring(11, -18, 0.8), '#ffffff', 0.8)}</svg>` +
      `<svg class="potion-shop-whole" viewBox="-24 -46 48 48">${oval(-6, -34, 5, '#ffffff', 3, 0.7)}</svg>`
  );

/** The shop's round window on the town at night, `size` px across, a cloud going by. */
export function roundWindow(size) {
  const k = (size * 0.96) / 134;
  const [x, y] = [size / 2, size * 0.51];
  const q = k * 42;
  return painted(
    size,
    size,
    `<svg class="potion-shop-whole" viewBox="${fx(-x / k)} ${fx(-y / k)} ${fx(size / k)} ${fx(size / k)}">${TOWN}${ROUND_FRAME}</svg>` +
      el(
        'potion-shop-porthole',
        { left: `${fx(x - q)}px`, top: `${fx(y - q)}px`, width: `${fx(q * 2)}px`, height: `${fx(q * 2)}px` },
        sprite(
          'potion-shop-cloud',
          -q * 0.9,
          q * 0.42,
          q * 1.3,
          q * 0.46,
          '0 0 60 22',
          area('M4 20C-2 14 6 8 12 11C14 2 28 0 32 8C38 3 48 6 48 12C56 11 61 17 55 20Z', '#8f86c9', 0.75),
          { '--dx': `${fx(q * 2.9)}px` }
        )
      ) +
      sprite(
        'potion-shop-still',
        x - q,
        y - q,
        q * 2,
        q * 2,
        '-42 -42 84 84',
        line('M0-42V42M-42 0H42', '#2a1a28', 2.2) + ROOFS
      )
  );
}

/** A still, `size` px across, its lamp lit and its spout dripping. */
export function alembic(size) {
  const u = (size * 0.96) / 140;
  const [x, foot] = [size / 2, size * 0.96];
  const q = 34 * u;
  return painted(
    size,
    size,
    el('potion-shop-pulse', {
      left: `${fx(x - 27 * u - q)}px`,
      top: `${fx(foot - 100 * u - q)}px`,
      width: `${fx(q * 2)}px`,
      height: `${fx(q * 2)}px`,
      background: `radial-gradient(closest-side, rgba(${BREWS[1][3]}, .5), rgba(${BREWS[1][3]}, .16) 55%, transparent)`,
      '--o': 1,
      '--d': '5s',
      '--delay': '0s',
    }) +
      `<svg class="potion-shop-whole" viewBox="${fx(-x / u)} ${fx(-foot / u)} ${fx(size / u)} ${fx(size / u)}">${oval(0, 0, 66, '#050d10', 4, 0.45)}${STILL}</svg>` +
      candleLight(seeded(2), x - 27 * u, foot - 66 * u, u * 0.95) +
      el('potion-shop-drip', {
        left: `${fx(x + 31.5 * u)}px`,
        top: `${fx(foot - 89 * u)}px`,
        width: `${fx(3.6 * u)}px`,
        height: `${fx(4.6 * u)}px`,
        '--dy': `${fx(22 * u)}px`,
      })
  );
}

/** Puffs of colored smoke rolling up over a box of `w` x `h` px. */
export function coloredSmoke(w, h) {
  const r = seeded(14);
  const m = Math.min(w, h);
  const n = 10;
  let out = '';
  for (let i = 0; i < n; i++) {
    const s = m * between(r, 0.5, 0.72);
    out += sprite(
      'potion-shop-rolling',
      (w * (((i * 3) % n) + 0.5)) / n - s / 2,
      h - s * 0.3,
      s,
      s,
      '-50 -50 100 100',
      puff(r, BREWS[[1, 3, 2, 5, 6, 4, 7, 10, 0, 1][i]]),
      {
        '--dx': `${fx(m * between(r, -0.3, 0.3))}px`,
        '--dy': `${fx(-h - s * 0.6)}px`,
        '--turn': deg(between(r, -120, 120)),
        '--d': `${fx(6 + (4 * Math.min(h, m * 2.4)) / m)}s`,
        '--delay': `${fx(-(6 + (4 * Math.min(h, m * 2.4)) / m) * (i / n))}s`,
      }
    );
  }
  return painted(w, h, out, 'potion-shop-cut potion-shop-night');
}

/** A tub of toadstools that shine in the dark, `size` px across. */
export const glowingToadstools = (size) =>
  painted(
    size,
    size,
    el('potion-shop-pulse', {
      left: '-6%',
      top: '-10%',
      width: '112%',
      height: '96%',
      background: `radial-gradient(closest-side, rgba(${BREWS[6][3]}, .55), rgba(${BREWS[6][3]}, .18) 55%, transparent)`,
      '--o': 1,
      '--d': '4.4s',
      '--delay': '0s',
    }) +
      `<svg class="potion-shop-whole" viewBox="-35 -68 70 70">${oval(0, 0, 25, '#050d10', 2, 0.45)}${TUB}</svg>`
  );

/** A chart of the moon on old parchment, `size` px tall, stirring on its cord. */
export const moonChart = (size) =>
  painted(
    size,
    size,
    hung(seeded(5), size / 2, 0, [46, 46, 122], size / 122, put(MOON_CHART, 0, 13, 1), [], {
      turn: 1.6,
      secs: 5,
    })
  );

/** What hangs from the shop's beam, `size` px across: lavender, a brass moon and toadstools. */
export function hangings(size) {
  const k = size / 84;
  const r = seeded(8);
  const things = ['lavender', 'moon', 'toadstools'].map((n, i) =>
    hung(r, [15, 46, 73][i] * k, 15 * k, [19, 17, 64], k, HANGINGS[n], [], { turn: 2.2, secs: 4 + i * 0.8 })
  );
  return painted(
    size,
    size,
    things.join('') +
      screen(
        block(0, 4 * k, size, 11 * k, '#6b4152') +
          block(0, 4 * k, size, 2.6 * k, '#94607a') +
          block(0, 14 * k, size, 1.2 * k, '#3c222f') +
          line(
            `M${fx(7 * k)} ${fx(10 * k)}h${fx(20 * k)}M${fx(38 * k)} ${fx(11.4 * k)}h${fx(24 * k)}M${fx(60 * k)} ${fx(8.6 * k)}h${fx(16 * k)}`,
            '#4a2b3a',
            1.1 * k
          )
      )
  );
}

/** The shop's wallpaper, moons and stars, over a box of `w` x `h` px. */
export function wallpaper(w, h) {
  const g = Math.min(w, h) * 0.21;
  let d = '';
  for (let j = 0; (j - 1) * g * 0.7 < h; j++)
    for (let i = 0; (i - 1) * g < w; i++) {
      const [x, y, q] = [(i + (j % 2 ? 0 : 0.5)) * g, (j + 0.4) * g * 0.7, g * 0.13];
      d +=
        (i + j) % 3 === 0
          ? `M${fx(x + q * 0.4)} ${fx(y - q)}A${fx(q)} ${fx(q)} 0 1 0 ${fx(x + q * 0.4)} ${fx(y + q)}A${fx(q * 1.25)} ${fx(q * 1.25)} 0 0 1 ${fx(x + q * 0.4)} ${fx(y - q)}Z`
          : `M${fx(x)} ${fx(y - q * 0.7)}L${fx(x + q * 0.17)} ${fx(y - q * 0.17)}L${fx(x + q * 0.7)} ${fx(y)}L${fx(x + q * 0.17)} ${fx(y + q * 0.17)}L${fx(x)} ${fx(y + q * 0.7)}L${fx(x - q * 0.17)} ${fx(y + q * 0.17)}L${fx(x - q * 0.7)} ${fx(y)}L${fx(x - q * 0.17)} ${fx(y - q * 0.17)}Z`;
    }
  return painted(w, h, screen(area(d, '#5f9d8f', 0.8)), 'potion-shop-cut potion-shop-wall');
}

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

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

// Gradients the rooms' things share. potion-shop-round makes a thing look round: laid
// over it, it darkens both edges and leaves a line of light. potion-shop-ball does that
// for a ball, lit from the upper left. (The colour changes where nothing of it
// shows: a gradient from white straight to black goes through a chalky grey.)
const PAINT =
  rad(
    'potion-shop-ball',
    [
      [0, '#fff', 0.34],
      [0.3, '#fff', 0],
      [0.3, '#140904', 0],
      [1, '#140904', 0.6],
    ],
    0.34,
    0.28,
    0.78
  ) +
  rad('potion-shop-moonlight', [
    [0, '#dfe9ff', 0.6],
    [1, '#dfe9ff', 0],
  ]) +
  lin('potion-shop-foot', [
    [0, '#1a0c05', 0.6],
    [1, '#1a0c05', 0],
  ]) +
  rad('potion-shop-pool', [
    [0, '#000'],
    [0.35, '#000', 0.75],
    [1, '#000', 0],
  ]) +
  rad(
    'potion-shop-iron',
    [
      [0, '#8b97ab', 0.5],
      [0.35, '#8b97ab', 0],
      [0.35, '#05060a', 0],
      [1, '#05060a', 0.85],
    ],
    0.3,
    0.2,
    0.85
  ) +
  lin('potion-shop-dusk', [
    [0, '#141a4a'],
    [0.55, '#43348a'],
    [1, '#a45fa8'],
  ]) +
  rad('potion-shop-pool-green', [
    [0, '#eafff0'],
    [0.35, '#8dffb4'],
    [1, '#2fbf6c'],
  ]);

// A candle's flame, about 11 x 17, its foot at (0, 0).
const LICK =
  area('M0-15C5.5-6 5 1 0 1.5C-5 1-5.5-6 0-15Z', '#ffb347') +
  area('M0-11C3.6-5 3.4 .6 0 1C-3.4 .6-3.6-5 0-11Z', '#ffe08a') +
  area('M0-6.5Q2.2-2 0 .5Q-2.2-2 0-6.5Z', '#fffbe6');

// Hung from the beam: a string of onions, a bunch of herbs, a ham, a copper pan.
const LARDER = {
  onions:
    line('M0 0V12', '#c9ab72', 2.4) +
    [
      [-5, 14],
      [6, 18],
      [-6, 25],
      [5, 30],
      [-5, 37],
      [5, 42],
      [0, 50],
    ]
      .map(
        ([x, y], i) =>
          line(`M0 ${y - 9}L${x} ${y - 5}`, '#d9c08a', 1.6) +
          put(
            area(
              'M0-7C2-4 7-3 7 2C7 6 4 8 0 8C-4 8-7 6-7 2C-7-3-2-4 0-7Z',
              i % 3 === 1 ? '#a8506a' : '#d08a3c'
            ) +
              line('M0-6C3-2 3 4 1 7M0-6C-3-2-4 3-2.5 6.5', i % 3 === 1 ? '#7c3349' : '#a86524', 0.8) +
              area('M-4.5-1Q-3-3-1-3.5Q-3.5 0-4 3Q-5.5 1-4.5-1Z', '#fff', 0.35),
            x,
            y,
            1
          )
      )
      .join(''),
  herbs:
    line('M0 0V10', '#c9ab72', 1.8) +
    line('M0 10L-9 44M0 10L-4 48M0 10L1 50M0 10L6 47M0 10L11 42', '#5f7a3c', 1.4) +
    area(
      [
        [-9, 44, 20],
        [-4, 48, 8],
        [1, 50, -4],
        [6, 47, -12],
        [11, 42, -24],
        [-7, 34, 26],
        [-2.5, 37, 4],
        [4, 36, -10],
        [8.5, 32, -28],
        [-4.5, 26, 30],
        [2, 27, -14],
      ]
        .map(([x, y, a]) => {
          const [c, d] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
          /** A point of a leaf 13 long, turned by a about its stalk. */
          const p = (u, v) => `${fx(x + u * c - v * d)} ${fx(y + u * d + v * c)}`;
          return `M${p(0, -6)}Q${p(4.5, 0)} ${p(0, 8)}Q${p(-4.5, 0)} ${p(0, -6)}Z`;
        })
        .join(''),
      '#7c9a4c'
    ) +
    area('M-4 9H4V14H-4Z', '#c0392b'),
  ham:
    line('M0 0V8', '#c9ab72', 1.8) +
    area('M-2.5 6H2.5V18H-2.5Z', '#efe2c4') +
    oval(-2, 6, 2.6, '#f7eed8') +
    oval(2, 6, 2.6, '#f7eed8') +
    area('M-3 16H3C5 24 15 30 15 43C15 53 8 58 0 58C-8 58-15 53-15 43C-15 30-5 24-3 16Z', '#a8492f') +
    area('M3 16C5 24 15 30 15 43C15 53 8 58 0 58C8 50 9 36 0 26Z', '#7f3220') +
    line('M-9 34L4 46M-11 43L-1 53M-4 28L9 40', '#e6b48c', 1.2, 0.6) +
    area('M-10 38Q-9 31-4 27Q-7 34-7 42Q-10 42-10 38Z', '#fff', 0.25),
  pan:
    line('M0 0V6', '#2a3036', 1.6) +
    line(ring(0, 8, 2.5), '#c98a5a', 1.8) +
    area('M-2.2 10H2.2L3 30H-3Z', '#a8653a') +
    oval(0, 44, 17, '#c97a45') +
    oval(0, 44, 13.5, '#8a4a26') +
    oval(0, 44, 17, 'url(#potion-shop-ball)') +
    line('M-12 36Q-8 30 0 29', '#ffd9b0', 1.6, 0.8),
};

/** A shape through `pts` with its corners rounded off by `q`: a stone, a wedge of an arch. (Path commands, so many can share one <path>.) */
function pebble(pts, q) {
  const n = pts.length;
  /** The point `q` along the edge from corner i towards corner j. */
  const along = (i, j) => {
    const [[ax, ay], [bx, by]] = [pts[i], pts[j]];
    const t = Math.min(0.45, q / (Math.hypot(bx - ax, by - ay) || 1));
    return `${fx(ax + (bx - ax) * t)} ${fx(ay + (by - ay) * t)}`;
  };
  let d = '';
  for (let i = 0; i < n; i++) {
    d += `${i ? 'L' : 'M'}${along(i, (i + n - 1) % n)}Q${fx(pts[i][0])} ${fx(pts[i][1])} ${along(i, (i + 1) % n)}`;
  }
  return `${d}Z`;
}

// Flames of three shapes, 40 x 60, each standing on the middle of its foot: one
// straight, one with its tip blown to the left, one that forks.
const FLAMES = [
  'M20 0C25 13 38 23 36 39C35 51 28 60 20 60C12 60 5 51 4 39C2 25 15 16 20 0Z',
  'M13 0C14 10 30 15 35 31C39 47 31 60 20 60C9 60 2 51 4 38C5 28 13 25 11 14C10.5 8 11 4 13 0Z',
  'M25 0C24 9 38 21 36 40C35 52 28 60 19 60C10 60 3 52 4 41C5 31 11 28 9 17C15 21 17 25 17 29C22 22 22 10 25 0Z',
];

/**
 * One tongue of fire, `w` wide and `h` tall, its foot at (x, y), leaning `tilt` degrees. It
 * flickers every `d` seconds, `delay` seconds into it. shape: which of FLAMES; cls: one more class.
 */
const tongue = (shape, x, y, w, h, tilt, fill, d, delay, cls = '') =>
  el(
    `potion-shop-tongue ${cls}`,
    {
      left: `${fx(x - w / 2)}px`,
      top: `${fx(y - h)}px`,
      width: `${fx(w)}px`,
      height: `${fx(h)}px`,
      transform: `rotate(${tilt}deg)`,
    },
    el(
      'potion-shop-flame',
      { '--d': `${d}s`, '--delay': `${delay}s` },
      `<svg viewBox="0 0 40 60" preserveAspectRatio="none"><path d="${FLAMES[shape]}" style="fill:${fill}"/></svg>`
    )
  );

/** A candle's flame and the glow round it, its foot at (x, y); `k`: its size beside LICK. */
function candleLight(r, x, y, k) {
  const s = k * 62;
  return sprite(
    'potion-shop-candle',
    x - s / 2,
    y - s * 0.6,
    s,
    s,
    '-31 -37 62 62',
    LICK,
    timing(r, 1.6, 2.6)
  );
}

/**
 * Something hung from (x, y) that sways a little, `turn` degrees to each side
 * (`secs`: how long it takes from one side to the other): `inner` is drawn
 * about its hook at (0, 0) and reaches [left, right, down] (units) from there,
 * `k` px a unit. `flames`: where its candles burn.
 */
function hung(r, x, y, [l, rt, d], k, inner, flames, { turn = 0.7, secs = 7 } = {}) {
  const lit = flames.map(([a, b]) => candleLight(r, (l + a) * k, b * k, k)).join('');
  return el(
    'potion-shop-sway',
    {
      left: `${fx(x - l * k)}px`,
      top: `${fx(y)}px`,
      width: `${fx((l + rt) * k)}px`,
      height: `${fx(d * k)}px`,
      'transform-origin': `${fx(l * k)}px 0`,
      '--turn': deg(turn),
      '--d': `${secs}s`,
      '--delay': `${fx(-r() * secs)}s`,
    },
    `<svg viewBox="${-l} 0 ${l + rt} ${d}" style="width:100%;height:100%">${inner}</svg>${lit}`
  );
}

/** The dark that lies over a room but for pools of light: `lights` are [x, y, how far, how bright (0 to 1)]. */
function gloom(id, W, H, colour, o, lights) {
  const pools = lights
    .map(
      ([x, y, q, b]) =>
        `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(q)}" style="fill:url(#potion-shop-pool);fill-opacity:${b}"/>`
    )
    .join('');
  return (
    `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${fx(W)}" height="${fx(H)}">${block(0, 0, W, H, '#fff')}${pools}</mask>` +
    `<rect width="${fx(W)}" height="${fx(H)}" mask="url(#${id})" style="fill:${colour};fill-opacity:${o}"/>`
  );
}

// The potions' colours: [the liquid, its deep end, its pale shine, the same as r, g, b for its glow].
const BREWS = [
  ['#5fe08a', '#1c8a55', '#d3ffdf', '95, 224, 138'], // 0 green
  ['#f07be0', '#a02f94', '#ffdcf9', '240, 123, 224'], // 1 orchid
  ['#ffb84a', '#c4661a', '#fff0c9', '255, 184, 74'], // 2 amber
  ['#59b8ff', '#1f63b8', '#d9f0ff', '89, 184, 255'], // 3 blue
  ['#ff6f66', '#b3262f', '#ffdcd6', '255, 111, 102'], // 4 red
  ['#a98bff', '#5a3cc4', '#e9e1ff', '169, 139, 255'], // 5 violet
  ['#4fe0d0', '#16877f', '#d3fffa', '79, 224, 208'], // 6 sea green
  ['#f9e65c', '#c4921a', '#fffbd2', '249, 230, 92'], // 7 lemon
  ['#b9ec4e', '#5c8f1c', '#f0ffd0', '185, 236, 78'], // 8 lime
  ['#e6ecff', '#93a5dc', '#ffffff', '214, 225, 255'], // 9 moonlight
  ['#4d62e6', '#161a5c', '#c3ceff', '104, 124, 245'], // 10 the night sky
];

// Potions in two layers: [the colour on top, the one it lies on] (places in BREWS).
const LAYERS = [
  [7, 4],
  [3, 1],
  [6, 5],
  [1, 2],
  [8, 3],
  [9, 5],
];

// The potions' gradients, for a bottle of any size: each colour half full
// (potion-shop-brew0...) and nearly full (potion-shop-full0...), the ones in two layers
// (potion-shop-layer0...), with a hard edge at the liquid's surface; and each colour's
// glow (potion-shop-glow0...).
const POTION_PAINT = (() => {
  /** Clear glass, then the potion's `colours` from its surface, `up` of the way up the bottle: [how far down it, colour] each. */
  const filled = (id, up, colours) => {
    const at = 1 - up;
    return lin(id, [
      [0, '#eafff8', 0.34],
      [at, '#eafff8', 0.16],
      ...colours.map(([t, colour]) => [+(at + up * t).toFixed(3), colour]),
    ]);
  };
  return (
    BREWS.map(([mid, deep, pale], i) => {
      const plain = [
        [0, pale],
        [0.09, mid],
        [1, deep],
      ];
      const glow = [
        [0, mid, 0.75],
        [0.4, mid, 0.28],
        [1, mid, 0],
      ];
      return (
        filled(`potion-shop-brew${i}`, 0.45, plain) +
        filled(`potion-shop-full${i}`, 0.65, plain) +
        rad(`potion-shop-glow${i}`, glow)
      );
    }).join('') +
    LAYERS.map(([a, b], i) => {
      const [[top, , pale], [low, deep]] = [BREWS[a], BREWS[b]];
      return filled(`potion-shop-layer${i}`, 0.65, [
        [0, pale],
        [0.08, top],
        [0.4, top],
        [0.6, low],
        [1, deep],
      ]);
    }).join('')
  );
})();

// What's in some of the potions, about (0, 0) and some 16 across.
const INSIDE = {
  // ---- begins: little stars ----
  // (for the night sky)
  stars: area(
    [
      [-6, -5, 3.2],
      [5, -8, 2.4],
      [8, 2, 3],
      [-1, 1, 2],
      [-9, 5, 2.2],
      [3, 7, 2.4],
    ]
      .map(([x, y, q]) => {
        const s = q * 0.24;
        return `M${x} ${fx(y - q)}L${fx(x + s)} ${fx(y - s)}L${fx(x + q)} ${y}L${fx(x + s)} ${fx(y + s)}L${x} ${fx(y + q)}L${fx(x - s)} ${fx(y + s)}L${fx(x - q)} ${y}L${fx(x - s)} ${fx(y - s)}Z`;
      })
      .join(''),
    '#fff6c9'
  ),
  // ---- ends: little stars ----

  // ---- begins: swirl ----
  swirl: line('M-9 4C-10-7 8-9 8 0C8 7-4 6-3 0C-2.5-3 2-3 2 0', '#ffffff', 1.8, 0.75),
  // ---- ends: swirl ----

  // ---- begins: eyes ----
  eyes:
    area(ring(-4.5, 2, 5) + ring(5.5, -2.5, 4.4), '#fffaf0') +
    area(ring(-3.6, 1.4, 2.7), '#3f8f5a') +
    area(ring(4.6, -2, 2.4), '#b0532c') +
    area(ring(-3.3, 1.2, 1.3) + ring(4.4, -1.8, 1.1), '#14181c'),
  // ---- ends: eyes ----

  // ---- begins: sprig of leaves ----
  leaf:
    line('M0 8C-1 2 1-4 0-10', '#1f5f36', 1.4) +
    area(
      'M0-1C-6-1-9-4-9-8C-4-8 0-6 0-1ZM0 4C6 4 9 1 9-3C4-3 0-1 0 4ZM0-8C-3-9-4-12-2-15C1-13 2-11 0-8Z',
      '#2c7a45'
    ),
  // ---- ends: sprig of leaves ----

  // ---- begins: lightning bolt ----
  bolt: area('M2.5-11L-7 1H-1L-4 10L7-3H1L6-11Z', '#fff6b0'),
  // ---- ends: lightning bolt ----

  // ---- begins: flame ----
  flame:
    area('M0-14C1-8 9-5 8 3C7 9-7 9-8 3C-8.5-1-5-3-5-7C-2-6-1-10 0-14Z', '#ff8a3a') +
    area('M0-6C1-3 5-1 4.5 3.5C4 7-4 7-4.5 3.5C-5 0-1-2 0-6Z', '#ffe38a'),
  // ---- ends: flame ----

  // ---- begins: toadstools ----
  toadstools:
    area('M-6 9L-5 0H-1L0 9ZM3 9L4 3H7L8 9Z', '#fbeed2') +
    area('M-11 1C-10-9 4-9 5 1Q-3 4-11 1ZM0 4C1-3 11-3 12 4Q6 6 0 4Z', '#e2486f') +
    area(ring(-6, -3, 1.4) + ring(-1, -4, 1.5) + ring(5, 1.5, 1.1) + ring(8.5, 2, 1), '#fff3e6'),
  // ---- ends: toadstools ----

  // ---- begins: pearls ----
  pearls:
    area(
      ring(-7, 5, 3) + ring(0, 6, 3.2) + ring(7, 5, 2.8) + ring(-3.5, 1, 2.8) + ring(4, 1, 2.6),
      '#fff4f8'
    ) +
    area(ring(-8, 4, 1) + ring(-1, 5, 1) + ring(6, 4, 0.9) + ring(-4.5, 0, 0.9) + ring(3, 0, 0.8), '#e8b8d8'),
  // ---- ends: pearls ----

  // ---- begins: fireflies ----
  fireflies:
    area(
      ring(-7, -8, 4.5) + ring(6, -3, 5) + ring(-4, 4, 4.5) + ring(3, -14, 4) + ring(9, 7, 4),
      '#fff27a',
      0.3
    ) +
    area(
      ring(-7, -8, 1.8) + ring(6, -3, 2) + ring(-4, 4, 1.8) + ring(3, -14, 1.6) + ring(9, 7, 1.6),
      '#fffbd2'
    ),
  // ---- ends: fireflies ----
};

// The pictures on the labels, about (0, 0) and some 9 across.
const LABELS = {
  // ---- begins: pictures for labels ----
  words: line('M-5-2H5M-5 2H3', '#8a6a48', 1.2),
  moon: area('M1.5-4.5A4.6 4.6 0 1 0 4.4 2.4A3.8 3.8 0 0 1 1.5-4.5Z', '#5d4a9c'),
  star: area('M0-5L1.4-1.6L5-1.4L2.3 1L3.1 4.5L0 2.6L-3.1 4.5L-2.3 1L-5-1.4L-1.4-1.6Z', '#b0532c'),
  drop: area('M0-5C2-2 4 0 4 2A4 3.4 0 0 1-4 2C-4 0-2-2 0-5Z', '#a02f4a'),
  leaf: area('M-4.5 3.5C-5-3 0-5 5-4C5 2 1 5-4.5 3.5Z', '#3c7a48') + line('M-5 4.5L2-2', '#f3e6c4', 0.9),
  skull:
    area('M-4-1C-4-6 4-6 4-1C4 1 3 1.6 2.4 2V4.5H-2.4V2C-3 1.6-4 1-4-1Z', '#4a3a4c') +
    area(ring(-1.7, -1.2, 1.1) + ring(1.7, -1.2, 1.1), '#f3e6c4'),
  // ---- ends: pictures for labels ----
};

// What closes the bottles, each standing on the middle of a mouth 9 wide.
const STOPPERS = {
  // ---- begins: cork ----
  cork: area('M-4.5 0L-5.3-6.5H5.3L4.5 0Z', '#b98a55') + line('M-3.5-4.5H3', '#e3bd8a', 1),
  // ---- ends: cork ----

  // ---- begins: red wax ----
  // (dripped over a cork)
  wax:
    area(
      'M-5.8-6Q-5-9 0-9Q5-9 5.8-6V1Q5.6 5 4 4.6Q3 4 3 1.5Q2 1 1.5 2Q1.4 7-.4 7Q-2 7-2-.5Q-3 0-3.4 3Q-5.6 4-5.8 0Z',
      '#c4323f'
    ) + line('M-3-7Q0-8 2.5-7', '#ff9a94', 1.3),
  // ---- ends: red wax ----

  // ---- begins: glass ball ----
  ball:
    area('M-3 0L-2-4H2L3 0Z', '#d9efff', 0.85) +
    oval(0, -8, 5.4, '#8fc6ff', 5.4, 0.85) +
    oval(-1.8, -9.8, 1.6, '#ffffff'),
  // ---- ends: glass ball ----

  // ---- begins: cut glass ----
  // (coming to a point)
  spire:
    area('M-3 0L-2-3H2L3 0Z', '#e9ddff', 0.85) +
    area('M0-19C-3-13-5.4-10-5.4-7Q-5-3 0-2.6Q5-3 5.4-7C5.4-10 3-13 0-19Z', '#c9b3ff', 0.9) +
    line('M-2.4-6Q-2.4-10 0-14', '#ffffff', 1.3),
  // ---- ends: cut glass ----

  // ---- begins: gold stopper ----
  gold:
    block(-5.8, -5.5, 11.6, 5.5, '#d9a441', 1) +
    area('M-4.4-5.5Q0-11 4.4-5.5Z', '#efcb6e') +
    oval(0, -10, 2.1, '#efcb6e') +
    line('M-3-4.5V-1M0-4.5V-1M3-4.5V-1', '#8a6420', 1),
  // ---- ends: gold stopper ----
};

// The bottles, each standing on (0, 0): its outline (`d`), how wide it is (`w`),
// its mouth (how high it is, half its width, and how far off the middle, if it
// is) and the light on its shoulder (`shine`). Some also have: the middle of
// what's in them (`mid`; else [0, -13]), bubbles of their own (`fizz`; '' for
// none), a label (its middle, width and height), and more on the glass (`more`)
// or behind it (`back`).
const BOTTLES = {
  // ---- begins: round flask ----
  flask: {
    d: 'M-5-49H5V-36C16-32 20-24 20-17C20-6 12 0 0 0C-12 0-20-6-20-17C-20-24-16-32-5-36Z',
    w: 40,
    mouth: [49, 4.5],
    shine: 'M-12-25Q-16-18-13-10',
    mid: [1, -15],
  },
  // ---- ends: round flask ----

  // ---- begins: cone flask ----
  cone: {
    d: 'M-5-51H5V-35L19-6Q20 0 14 0H-14Q-20 0-19-6L-5-35Z',
    w: 40,
    mouth: [51, 4.5],
    shine: 'M-8-26L-14-12',
    mid: [0, -11],
    more: line('M12-8H16M9.5-14H13M7.5-20H10.5', '#ffffff', 1, 0.7),
  },
  // ---- ends: cone flask ----

  // ---- begins: tall bottle ----
  // (with a label)
  tall: {
    d: 'M-5-58H5V-48Q9-45 9-38V-4Q9 0 5 0H-5Q-9 0-9-4V-38Q-9-45-5-48Z',
    w: 20,
    mouth: [58, 4.5],
    shine: 'M-5.5-42V-32',
    label: [0, -22, 18, 14],
  },
  // ---- ends: tall bottle ----

  // ---- begins: decanter ----
  // (cut like a jewel)
  decanter: {
    d: 'M-5-45H5V-38L16-31V-3Q16 0 13 0H-13Q-16 0-16-3V-31L-5-38Z',
    w: 32,
    mouth: [45, 4.5],
    shine: 'M-12-27V-8',
    more: line('M-16-31H16M-6-31V0M6-31V0', '#ffffff', 0.9, 0.45),
  },
  // ---- ends: decanter ----

  // ---- begins: heart ----
  // (on a little foot)
  heart: {
    d: 'M-4-50H4V-41C9-46 21-43 21-31C21-18 8-10 1-3H9V0H-9V-3H-1C-8-10-21-18-21-31C-21-43-9-46-4-41Z',
    w: 42,
    mouth: [50, 3.8],
    shine: 'M-15-36Q-18-29-12-21',
    mid: [0, -23],
    fizz: ring(-3, -14, 1.5) + ring(4, -18, 1.3) + ring(0, -20, 1),
  },
  // ---- ends: heart ----

  // ---- begins: gourd ----
  // (one ball on another)
  gourd: {
    d: 'M-4-58H4V-50C11-47 12-38 7-33C17-30 20-22 19-15C18-5 11 0 0 0C-11 0-18-5-19-15C-20-22-17-30-7-33C-12-38-11-47-4-50Z',
    w: 38,
    mouth: [58, 3.8],
    shine: 'M-12-25Q-16-18-13-10',
    more: line('M-7-33Q0-31 7-33', '#f3e6c4', 2.2),
  },
  // ---- ends: gourd ----

  // ---- begins: drop ----
  // (with a long neck)
  drop: {
    d: 'M-4-59H4C4-44 17-30 17-16C17-5 9 0 0 0C-9 0-17-5-17-16C-17-30-4-44-4-59Z',
    w: 34,
    mouth: [59, 3.8],
    shine: 'M-11-25Q-15-18-12-10',
  },
  // ---- ends: drop ----

  // ---- begins: star ----
  star: {
    d: `M-4.5-54H4.5V-38Q6-34 9.5-32.5L22-30.5Q26-29.5 23.5-26.5L15-17.5Q13.5-15.5 14-13L16.5-3Q17 1.5 12.5-.5L2.5-5.5Q0-6.8-2.5-5.5L-12.5-.5Q-17 1.5-16.5-3L-14-13Q-13.5-15.5-15-17.5L-23.5-26.5Q-26-29.5-22-30.5L-9.5-32.5Q-6-34-4.5-38Z`,
    w: 48,
    mouth: [54, 4.5],
    shine: 'M-17-27L-10-19',
    mid: [0, -18],
    fizz: ring(-3, -12, 1.6) + ring(4, -17, 1.3) + ring(-1, -20, 1) + ring(9, -8, 1.2),
  },
  // ---- ends: star ----

  // ---- begins: crescent moon ----
  // (on a foot)
  moon: {
    d: 'M-7.5-55H1V-45.6Q6-45.6 11-42Q14-40 10.5-39.2C1-37-4-30-3.4-23C-2.6-14 6-9 15-10.5Q19-11 16-8C12.5-4.5 8-3 4-2.4V0H-14V-2.6C-21-7-25-15-24.4-24C-23.8-33-17-41-7.5-44Z',
    w: 42,
    mouth: [55, 4.2, -3.2],
    shine: 'M-19-30Q-21-23-18-15',
    mid: [-10, -17],
    fizz: ring(-13, -10, 1.6) + ring(-8, -15, 1.2) + ring(-15, -18, 1) + ring(0, -7, 1.2),
  },
  // ---- ends: crescent moon ----

  // ---- begins: ring ----
  // (with a hole to see the wall through)
  hoop: {
    d: `M-4.5-54H4.5V-42.6C15-40.6 21.5-32 21.5-22.5C21.5-12.5 15-4.6 6-2V0H-6V-2C-15-4.6-21.5-12.5-21.5-22.5C-21.5-32-15-40.6-4.5-42.6Z${ring(0, -22.5, 8.4)}`,
    w: 43,
    mouth: [54, 4.5],
    shine: 'M-14.5-32Q-18.5-24-15-15',
    mid: [0, -22],
    fizz: ring(-12, -13, 1.6) + ring(12, -15, 1.4) + ring(2, -8, 1.4) + ring(-6, -8, 1) + ring(15, -21, 1),
  },
  // ---- ends: ring ----

  // ---- begins: skull ----
  skull: {
    d: 'M-4.5-52H4.5V-45C15-44 20-37 20-28C20-21 17.5-18 14-16V-5Q14 0 9 0H-9Q-14 0-14-5V-16C-17.5-18-20-21-20-28C-20-37-15-44-4.5-45Z',
    w: 40,
    mouth: [52, 4.5],
    shine: 'M-12.5-38Q-16.5-34-16-28',
    fizz: '',
    more:
      area(
        'M-13-25C-13-32-3-32-3-25C-3-19-13-19-13-25ZM13-25C13-32 3-32 3-25C3-19 13-19 13-25ZM0-18L-3-13H3Z',
        '#0d1a1f',
        0.72
      ) + line('M-6.5-8V-1M0-8V-1M6.5-8V-1', '#0d1a1f', 1.6, 0.6),
  },
  // ---- ends: skull ----

  // ---- begins: gem ----
  gem: {
    d: 'M-4.5-54H4.5V-45L15-38L21-24L9 0H-9L-21-24L-15-38L-4.5-45Z',
    w: 42,
    mouth: [54, 4.5],
    shine: 'M-14-33L-17-25',
    fizz: ring(-2, -9, 1.5) + ring(3, -14, 1.2) + ring(-3, -18, 1),
    more: line('M-21-24H21M-15-38L-8-24L-3 0M15-38L8-24L3 0M-8-24L0-41L8-24', '#ffffff', 1, 0.5),
  },
  // ---- ends: gem ----

  // ---- begins: perfume bottle ----
  // (all curves, with gold round its neck)
  genie: {
    d: 'M-3.5-62H3.5V-49C4-42 7-40 11-35C19-26 18-13 7-7C4-5 5-3 10-1.5V0H-10V-1.5C-5-3-4-5-7-7C-18-13-19-26-11-35C-7-40-4-42-3.5-49Z',
    w: 36,
    mouth: [62, 3.5],
    shine: 'M-9-30Q-14-23-10-15',
    mid: [0, -21],
    fizz: ring(-4, -14, 1.5) + ring(4, -18, 1.2) + ring(0, -22, 1),
    more: line('M-4.6-54H4.6M-5-48.5H5', '#e0b552', 2.2) + line('M-10-1H10', '#e0b552', 2.4),
  },
  // ---- ends: perfume bottle ----

  // ---- begins: twisted pillar ----
  twist: {
    d: 'M-4.5-60H4.5V-52C12-51 14-45 10-41C16-39 17-31 12.5-28C18-25 18.5-17 14-13.5C19-9 16 0 8 0H-8C-16 0-19-9-14-13.5C-18.5-17-18-25-12.5-28C-17-31-16-39-10-41C-14-45-12-51-4.5-52Z',
    w: 34,
    mouth: [60, 4.5],
    shine: 'M-9-37Q-12-34-10-31M-11-24Q-14-20-11.5-16.5',
    more: line('M-10-41Q2-42 12.5-28M-12.5-28Q3-29 14-13.5M-14-13.5Q-2-14 7-1', '#ffffff', 1.6, 0.6),
  },
  // ---- ends: twisted pillar ----

  // ---- begins: jug ----
  // (with a loop to carry it by)
  jug: {
    d: 'M-5-49H5V-43C10-41 21-37 22-25V-5Q22 0 17 0H-17Q-22 0-22-5V-25C-21-37-10-41-5-43Z',
    w: 44,
    mouth: [49, 4.5],
    shine: 'M-14-33Q-17-30-17-24',
    label: [0, -16, 24, 17],
    fizz: ring(-17, -8, 1.6) + ring(16, -12, 1.4) + ring(17, -20, 1) + ring(-16, -18, 1),
    back: line('M6.5-46.5C14-51 21-44.5 14.8-40.6', '#eafff8', 3, 0.6),
  },
  // ---- ends: jug ----

  // ---- begins: little ball ----
  // (its name on a string)
  ball: {
    d: 'M-4-33H4V-25C10-23 14-18 14-13C14-4 8 0 0 0C-8 0-14-4-14-13C-14-18-10-23-4-25Z',
    w: 29,
    mouth: [33, 4],
    shine: 'M-8-18Q-10.5-13-8-8',
    fizz: ring(-3, -6, 1.5) + ring(3, -10, 1.2) + ring(6, -5, 1),
    more:
      line('M-4.4-28H4.4', '#e3c48c', 1.6) +
      line('M4-28Q9-29 10-24', '#e3c48c', 1) +
      area('M6.5-24L10-26L13.5-24V-14H6.5Z', '#f3e6c4') +
      line('M8.5-20.5H11.5M8.5-17.5H11.5', '#8a6a48', 1),
  },
  // ---- ends: little ball ----

  // ---- begins: little square bottle ----
  square: {
    d: 'M-4.5-31H4.5V-26H9Q13-26 13-22V-3Q13 0 10 0H-10Q-13 0-13-3V-22Q-13-26-9-26H-4.5Z',
    w: 26,
    mouth: [31, 4.5],
    shine: 'M-9.5-22V-19',
    label: [0, -10.5, 19, 13],
    fizz: '',
  },
  // ---- ends: little square bottle ----

  // ---- begins: jar ----
  // (for pickled things: a cloth is tied over its mouth, see `cloth`)
  jar: {
    d: 'M-15-32H15V-28Q20-26 20-21V-5Q20 0 15 0H-15Q-20 0-20-5V-21Q-20-26-15-28Z',
    w: 42,
    shine: 'M-16-19V-8',
    mid: [0, -11],
    fizz: ring(-12, -5, 1.4) + ring(13, -8, 1.3) + ring(9, -15, 1),
  },
  // ---- ends: jar ----

  // ---- begins: flask in a basket ----
  basket: {
    d: 'M-5-52H5V-39C15-36 20-28 20-19C20-7 12 0 0 0C-12 0-20-7-20-19C-20-28-15-36-5-39Z',
    w: 40,
    mouth: [52, 4.5],
    shine: 'M-11-31Q-14-28-15-24',
    fizz: '',
    more:
      area('M-20-17Q0-12 20-17C20-6 12 0 0 0C-12 0-20-6-20-17Z', '#c08d4d') +
      line('M-19-12Q0-7 19-12M-15-6Q0-2 15-6', '#8f6330', 1.4) +
      line('M-14-15L-10-2M-7-14L-5-1M0-13.5V0M7-14L5-1M14-15L10-2', '#e2b878', 1.5) +
      line('M-20-17Q0-12 20-17', '#e2b878', 2.6),
  },
  // ---- ends: flask in a basket ----
  // (these two have drawings of their own: tubes() and sand())
  tubes: { w: 54 },
  sand: { w: 35 },

  // ---- begins: dropper bottle ----
  // (brown glass, with a rubber bulb to squeeze)
  dropper: {
    d: 'M-6-33H6V-30Q12-28 12-22V-3Q12 0 9 0H-9Q-12 0-12-3V-22Q-12-28-6-30Z',
    w: 26,
    shine: 'M-8.5-25V-22',
    label: [0, -11, 21, 13],
    fizz: '',
    more:
      block(-7, -39, 14, 7, '#2b2f3a', 1.5) +
      area('M-4.5-39C-7-51 7-51 4.5-39Z', '#d1465c') +
      line('M-2.4-42Q-2.6-46-.6-47', '#ffb3b8', 1.4),
  },
  // ---- ends: dropper bottle ----
};

// ---- begins: cloth over a jar ----
/** The cloth over a jar's mouth, tied with string, in the colour given. */
const cloth = (colour) =>
  area(
    'M-16.5-29Q-19-24-22-22Q-18-19-14-22Q-10-18.5-5-22Q0-18.5 5-22Q10-18.5 14-22Q18-19 22-22Q19-24 16.5-29Q17-37 0-37Q-17-37-16.5-29Z',
    colour
  ) +
  area(
    ring(-9, -33, 1.4) +
      ring(0, -34, 1.4) +
      ring(9, -33, 1.4) +
      ring(-14, -24.5, 1.3) +
      ring(-5, -25, 1.3) +
      ring(5, -25, 1.3) +
      ring(14, -24.5, 1.3),
    '#ffffff',
    0.7
  ) +
  line('M-16.5-29Q0-26 16.5-29', '#f3e6c4', 1.8);
// ---- ends: cloth over a jar ----

// ---- begins: rack of test tubes ----
/** A rack of test tubes: a potion in each, of these four colours. */
const tubes = (colours) =>
  block(-25, -36, 3.4, 34, '#7a5236') +
  block(21.6, -36, 3.4, 34, '#7a5236') +
  colours
    .map((c, i) => {
      const x = -16.5 + i * 11;
      const y = -[24, 16, 27, 20][i];
      const tube = 'V-7Q4.2-3 0-3Q-4.2-3-4.2-7Z';
      return put(
        area(`M-4.2-42H4.2${tube}`, '#eafff8', 0.22) +
          area(`M-4.2 ${y}H4.2${tube}`, BREWS[c][0]) +
          line(`M-3.6 ${y}H3.6`, BREWS[c][2], 1.5) +
          `<path d="M-4.2-42H4.2${tube}" style="stroke:#eafff8;stroke-opacity:.6;stroke-width:1.1"/>` +
          line('M-2-39V-9', '#ffffff', 1.3, 0.6) +
          area('M-3.6-42L-4.4-47.5H4.4L3.6-42Z', '#b98a55'),
        x,
        0,
        1
      );
    })
    .join('') +
  block(-26, -35.5, 52, 4.6, '#a8764c', 1) +
  block(-26, -35.5, 52, 1.5, '#d3a273', 0.7) +
  block(-27, -5.5, 54, 5.5, '#a8764c', 1) +
  block(-27, -5.5, 54, 1.7, '#d3a273', 0.8);
// ---- ends: rack of test tubes ----

// ---- begins: jar of coloured sand ----
/** A jar of coloured sand in waves, of these colours from the top down. */
const sand = (colours) => {
  const step = 32 / colours.length;
  return (
    area('M-15-40H15V-4Q15 0 11 0H-11Q-15 0-15-4Z', '#eafff8', 0.22) +
    colours
      .map((c, i) => {
        const y = fx(-32 + i * step);
        const lift = i % 2 ? 2.6 : -2.6;
        return area(`M-15 ${y}Q-7.5 ${fx(y + lift)} 0 ${y}T15 ${y}V-4Q15 0 11 0H-11Q-15 0-15-4Z`, c);
      })
      .join('') +
    `<path d="M-15-40H15V-4Q15 0 11 0H-11Q-15 0-15-4Z" style="stroke:#eafff8;stroke-opacity:.6;stroke-width:1.2"/>` +
    line('M-11-35V-8', '#ffffff', 2.2, 0.6) +
    block(-17.5, -44, 35, 5, '#d9a441', 1.5) +
    block(-17.5, -44, 35, 1.8, '#f6dc92', 1) +
    oval(0, -46.5, 3.4, '#efcb6e')
  );
};
// ---- ends: jar of coloured sand ----

// Every potion the shop sells. No two on its shelves are the same, until nearly
// all of them have been put up. Each is [its bottle, its colour (a place in
// BREWS), how full it is, and what's special about it]:
//  - how full: 'brew' is half, 'full' nearly to the neck, 'layer' the same in two
//    layers (its colour is a place in LAYERS), and '' has no potion in it
//  - special: what's in it (`inside`, from INSIDE), its stopper (from STOPPERS;
//    else a cork), its label's picture (from LABELS), the cloth over a jar
//    (`tied`), and the colours of test tubes and sand
const POTIONS = [
  // one of every bottle...
  ['flask', 3, 'full', { inside: 'bolt' }], // blue, a lightning bolt in it
  ['star', 7, 'full'], // lemon
  ['tall', 1, 'full', { stopper: 'wax' }], // orchid, sealed with red wax
  ['cone', 0, 'brew'], // green, half full
  ['skull', 5, 'full', { stopper: 'gold' }], // violet, a gold stopper
  ['dropper', 2, 'full', { label: 'leaf' }], // amber, a leaf on its label
  ['jar', 8, 'full', { inside: 'eyes', tied: '#c4465a' }], // lime, eyes in it, a red cloth over it
  ['moon', 10, 'full', { inside: 'stars', stopper: 'ball' }], // night blue, stars in it
  ['ball', 4, 'full'], // red
  ['tubes', 6, '', { colours: [4, 7, 3, 1] }], // red, lemon, blue and orchid
  ['genie', 1, 'full', { stopper: 'spire' }], // orchid, a cut glass stopper
  ['heart', 4, 'full'], // red
  ['twist', 4, 'layer'], // lime over blue
  ['sand', 2, '', { colours: ['#f58be0', '#f7e45e', '#5fc8d8', '#8f6bff', '#ff8a6a'] }], // pink, yellow, blue, violet and orange sand
  ['hoop', 6, 'full'], // sea green
  ['square', 5, 'full', { label: 'star' }], // violet, a star on its label
  ['gourd', 0, 'full'], // green
  ['jug', 2, 'brew', { label: 'moon' }], // amber, half full, a moon on its label
  ['decanter', 9, 'full', { inside: 'pearls', stopper: 'gold' }], // moonlight, pearls in it
  ['gem', 3, 'full'], // blue
  ['basket', 4, 'full'], // red
  ['drop', 5, 'full', { inside: 'swirl' }], // violet, a swirl in it
  // ...and more to fill them with
  ['tall', 6, 'brew', { label: 'moon' }], // sea green, half full, a moon on its label
  ['flask', 2, '', { inside: 'flame' }], // no potion: a flame
  ['cone', 1, 'layer'], // blue over orchid
  ['ball', 8, 'brew'], // lime, half full
  ['star', 1, 'full', { stopper: 'ball' }], // orchid, a glass stopper
  ['jar', 7, '', { inside: 'fireflies', tied: '#4a78c4' }], // no potion: fireflies, a blue cloth over it
  ['square', 4, 'full', { label: 'skull' }], // red, a skull on its label
  ['flask', 10, 'full', { inside: 'stars', stopper: 'ball' }], // night blue, stars in it
  ['drop', 0, 'full', { inside: 'leaf' }], // green, a sprig of leaves in it
  ['dropper', 8, 'full', { label: 'skull' }], // lime, a skull on its label
  ['heart', 3, 'layer'], // orchid over amber
  ['tubes', 0, '', { colours: [0, 5, 9, 2] }], // green, violet, moonlight and amber
  ['skull', 6, 'full'], // sea green
  ['tall', 4, 'brew', { label: 'drop' }], // red, half full, a drop on its label
  ['gem', 8, 'full', { stopper: 'gold' }], // lime, a gold stopper
  ['genie', 2, 'layer', { stopper: 'gold' }], // sea green over violet
  ['hoop', 7, 'full', { stopper: 'gold' }], // lemon, a gold stopper
  ['square', 1, 'brew', { label: 'drop' }], // orchid, half full, a drop on its label
  ['jug', 3, 'full', { label: 'star' }], // blue, a star on its label
  ['twist', 5, 'layer', { stopper: 'spire' }], // moonlight over violet
  ['jar', 4, 'full', { inside: 'toadstools', tied: '#5a9a62' }], // red, toadstools in it, a green cloth over it
  ['basket', 0, 'full'], // green
  ['moon', 2, 'full'], // amber
  ['ball', 5, 'full'], // violet
  ['decanter', 1, 'full'], // orchid
  ['gourd', 0, 'layer', { stopper: 'wax' }], // lemon over red
  ['tall', 9, 'full', { stopper: 'ball', label: 'star' }], // moonlight, a star on its label
  ['flask', 0, 'brew'], // green, half full
];

/** The colour a potion (a row of POTIONS) glows, as a place in BREWS: a layered one's is the one on top. */
const glowOf = ([, brew, fill]) => (fill === 'layer' ? LAYERS[brew][0] : brew);

/** A potion (a row of POTIONS), standing on (0, 0). */
function potion(it) {
  const [kind, brew, fill, { inside, stopper = 'cork', label = 'words', tied, colours } = {}] = it;
  if (kind === 'tubes') return tubes(colours);
  if (kind === 'sand') return sand(colours);
  const b = BOTTLES[kind];
  // (the glass; the hoop's is cut out in the middle)
  const glass = (paint) => `<path fill-rule="evenodd" d="${b.d}" style="${paint}"/>`;
  let out = b.back || '';
  out += glass(fill ? `fill:url(#potion-shop-${fill}${brew})` : 'fill:#eafff8;fill-opacity:.2');
  if (inside) out += put(INSIDE[inside], ...(b.mid || [0, -13]), 1);
  out += b.more || '';
  // its bubbles (they'd be in the way of most things that are in one), the
  // glass's edge, a label, and the light on its shoulder
  const fizz =
    b.fizz ?? (inside ? '' : ring(-4, -9, 1.7) + ring(3, -14, 1.2) + ring(-1, -18, 1) + ring(5, -6, 1.3));
  if (fill) out += area(fizz, BREWS[glowOf(it)][2], 0.75);
  out += glass('stroke:#eafff8;stroke-opacity:.55;stroke-width:1.2');
  if (b.label) {
    const [x, y, w, h] = b.label;
    out += block(x - w / 2, y - h / 2, w, h, '#f3e6c4', 1) + put(LABELS[label], x, y, 1);
  }
  out += line(b.shine, '#ffffff', 2.2, 0.8);
  if (tied) out += cloth(tied);
  if (!b.mouth) return out;
  // the lip, and what closes it
  const [top, half, x = 0] = b.mouth;
  return (
    out +
    block(x - half - 2, -top - 1, half * 2 + 4, 3.5, '#eafff8', 1.5, 0.7) +
    put(STOPPERS[stopper], x, -top, half / 4.5)
  );
}

// The other things on the shop's shelves, each standing on (0, 0): [drawing, how wide it is].
const CURIOS = {
  // ---- begins: pile of books ----
  books: [
    area('M-22-7H20V0H-22Z', '#7a3a5e') +
      area('M-19-14H22V-7H-19Z', '#2f6f6a') +
      area('M-21-20H17V-14H-21Z', '#b0803a') +
      area('M16-6H20V-1H16ZM18-13H22V-8H18ZM13-19H17V-15H13Z', '#f3e6c4') +
      line('M-17-3.5H8M-14-10.5H10M-16-17H6', '#ffffff', 1, 0.35),
    46,
  ],
  // ---- ends: pile of books ----

  // ---- begins: hourglass ----
  hourglass: [
    area(
      'M-10-34H10C10-24 3-20 3-17C3-14 10-10 10 0H-10C-10-10-3-14-3-17C-3-20-10-24-10-34Z',
      '#eafff8',
      0.28
    ) +
      area(
        'M-7.5-27H7.5C6-22 1.5-19.5 1-17H-1C-1.5-19.5-6-22-7.5-27ZM-9-2C-8-7 0-10 0-10C0-10 8-7 9-2Z',
        '#ffcf6a'
      ) +
      block(-13, -37, 26, 4, '#8a5a6c', 1) +
      block(-13, -3, 26, 4, '#8a5a6c', 1) +
      line('M-11.5-34V-2M11.5-34V-2', '#5d3a49', 1.8),
    28,
  ],
  // ---- ends: hourglass ----

  // ---- begins: toadstools in a pot ----
  mushrooms: [
    area('M-14-12H14L11 0H-11Z', '#a8603f') +
      area('M-16-15H16V-11H-16Z', '#c67a52') +
      area('M-7-14C-6-22-7-26-7-29H0C0-24 0-20 1-14ZM5-14C6-18 5-22 5-24H10C10-20 10-18 11-14Z', '#f3e6c4') +
      area('M-17-27C-16-40 8-41 10-27Q-3-23-17-27ZM0-22C1-31 16-31 17-22Q8-19 0-22Z', '#d9476a') +
      area(ring(-9, -31, 1.8) + ring(-2, -34, 1.9) + ring(4, -29.5, 1.5) + ring(8, -25.5, 1.2), '#fff3e6'),
    36,
  ],
  // ---- ends: toadstools in a pot ----

  // ---- begins: inkpot and quill ----
  inkpot: [
    area('M-16-14H4L6-3Q6 0 3 0H-15Q-18 0-18-3Z', '#2c3a5c') +
      area('M-12-18H0V-14H-12Z', '#46587f') +
      area('M-4-16C2-34 12-46 18-50C20-38 12-24-1-15Z', '#e9f3ee') +
      line('M-4-15C2-30 10-42 17-49M3-29L11-31M7-36L15-39M1-24L7-25', '#9fb8ae', 1) +
      line('M-14-10V-4', '#ffffff', 1.5, 0.3),
    38,
  ],
  // ---- ends: inkpot and quill ----

  // ---- begins: crystals ----
  crystals: [
    area('M-14 0L-17-14L-11-22L-5-15V0Z', '#a98bff') +
      area('M-11-22L-5-15V0H-10Z', '#7a59e0') +
      area('M-7 0L-6-28L1-40L8-29L8 0Z', '#cbb8ff') +
      area('M1-40L8-29V0H2Z', '#8f70f0') +
      area('M6 0L9-15L15-20L19-12L16 0Z', '#a98bff') +
      area('M15-20L19-12L16 0H12Z', '#6d4bd6') +
      line('M-3-6V-26L0-33M-13.5-4L-14.5-13', '#ffffff', 1.3, 0.7),
    38,
  ],
  // ---- ends: crystals ----

  // ---- begins: pestle and mortar ----
  mortar: [
    area('M-15-20H15C15-8 9-3 7-3L9 0H-9L-7-3C-9-3-15-8-15-20Z', '#8a9a96') +
      area('M3-20H15C15-8 9-3 7-3L9 0H2C6-6 5-12 3-20Z', '#5f6f6b') +
      oval(0, -20, 16, '#c0cfca', 3.6) +
      oval(0, -20, 12.5, '#3f7d4a', 2.5) +
      line('M4-20L15-36', '#c0cfca', 5) +
      line('M15-36L16-37.5', '#eef6f2', 6),
    34,
  ],
  // ---- ends: pestle and mortar ----

  // ---- begins: fern under a glass bell ----
  bell: [
    // a glass bell with a fern under it
    area('M-15-4C-17-30-12-42 0-42C12-42 17-30 15-4Z', '#eafff8', 0.18) +
      line('M0-4C-1-16 1-26 3-32M0-10Q-8-14-10-22M0-15Q7-18 9-26M1-22Q-5-25-6-31', '#5fc072', 2) +
      `<path d="M-15-4C-17-30-12-42 0-42C12-42 17-30 15-4Z" style="stroke:#eafff8;stroke-opacity:.6;stroke-width:1.2"/>` +
      oval(0, -44, 2.5, '#eafff8', 2.5, 0.8) +
      line('M-10-12Q-12-28-6-36', '#ffffff', 1.8, 0.7) +
      area('M-18-4H18V0H-18Z', '#8a5a6c'),
    38,
  ],
  // ---- ends: fern under a glass bell ----
};

// The cauldron: 200 wide, its rim's middle at (0, 0), standing on y = 160. The brew's on a layer above.
const CAULDRON =
  // feet, and the rings at its sides
  area('M-58 118L-72 160H-58L-40 132ZM58 118L72 160H58L40 132ZM-9 140H9L7 162H-7Z', '#14161c') +
  line('M-86 28C-108 30-110 58-92 60M86 28C108 30 110 58 92 60', '#14161c', 9) +
  line('M-87 26.5C-105 29-107 54-92 57M87 26.5C105 29 107 54 92 57', '#5d6573', 2.5) +
  // the belly
  area('M-80 4C-104 38-102 102-62 134Q-34 150 0 150Q34 150 62 134C102 102 104 38 80 4Z', '#262a33') +
  area(
    'M-80 4C-104 38-102 102-62 134Q-34 150 0 150Q34 150 62 134C102 102 104 38 80 4Z',
    'url(#potion-shop-iron)'
  ) +
  // a moon and stars cast on it
  area('M10 46C-12 44-26 58-26 76C-26 94-12 108 10 106C-4 100-10 88-10 76C-10 64-4 52 10 46Z', '#4b5361') +
  line('M10 46C-12 44-26 58-26 76C-26 94-12 108 10 106', '#79839a', 1.6, 0.7) +
  area(
    'M20 64L23 72L31 72L25 77L27 85L20 80L13 85L15 77L9 72L17 72ZM-50 56L-48 61L-43 61L-47 64L-45.5 69L-50 66L-54.5 69L-53 64L-57 61L-52 61ZM52 88L54 93L59 93L55 96L56.5 101L52 98L47.5 101L49 96L45 93L50 93Z',
    '#5d6779'
  ) +
  // light from the brew on its shoulders, and from the fire under it
  line('M-82 18C-94 38-95 62-90 84', '#7dffb0', 3, 0.5) +
  line('M82 18C94 38 95 62 90 84', '#7dffb0', 3, 0.35) +
  line('M-54 137Q-30 148 0 148Q30 148 54 137', '#b9a2ff', 3.5, 0.6) +
  // the rim
  oval(0, 0, 88, '#14161c', 19) +
  oval(0, -2, 87, '#4b5361', 18) +
  oval(0, -2.5, 80, '#0d0f13', 14.5);

// The brew in it: a glowing pool with a swirl.
const BREW =
  oval(0, 0, 78, 'url(#potion-shop-pool-green)', 13) +
  line('M-52-1Q-30-8 0-7.5T46-1Q30 6 2 5.5T-32 1Q-18-4 2-3.5T20 0', '#e6ffee', 2, 0.65);

// The cauldron's near lip, in front of whatever comes out of it.
const CAULDRON_LIP =
  area('M-87-2A87 18 0 0 0 87-2L80-2.5A80 14.5 0 0 1-80-2.5Z', '#4b5361') +
  line('M-81-1A81 15 0 0 0 81-1', '#a3b0c4', 1.6, 0.8);

// The shop's raven, 60 x 62, standing on (0, 0): its body, and its head (which turns by itself, about its neck).
const RAVEN =
  line('M-3-10V0M6-10V0M-3 0L-8 1.5M-3 0L-4 2M-3 0L.5 1.5M6 0L2.5 1.5M6 0L6 2M6 0L10.5 1.5', '#8a7a4a', 2.2) +
  area('M-26-2L-12-26C-8-40 6-46 14-40C22-34 20-16 8-9C-2-4-12-10-16-8Z', '#1c2430') +
  area('M-26-2L-12-26C-8-36 2-38 6-30C8-20-2-12-16-8Z', '#2f3d54') +
  line('M-20-8L-8-24M-14-9L0-24M-6-10L4-20', '#4a5f80', 1.6);

const RAVEN_HEAD =
  area('M6-38C2-50 12-60 22-56C30-53 30-42 24-37C18-32 9-32 6-38Z', '#232d3c') +
  area('M27-51L42-45L27-43Q29-47 27-51Z', '#c9a24a') +
  line('M28-46.5L41-45', '#7a5a20', 1) +
  oval(20, -49, 3, '#ffd76a') +
  oval(20.6, -49, 1.6, '#120c04') +
  line('M10-54Q15-58 21-56.5', '#4a5f80', 1.5);

const RAVEN_WINK = oval(20, -49, 3.3, '#2f3d54') + line('M17-48.5Q20-47 23-48.5', '#0f141c', 1);

// The shop's round window over the town at night, 120 across with its middle at (0, 0): moon, stars, crooked roofs.
const ROSE_GLASS = [
  ['#4fe0d0', 0],
  ['#f07be0', 1],
  ['#ffb84a', 2],
]
  .map(([c, i]) => {
    let d = '';
    for (let j = i; j < 24; j += 3) {
      const [a0, a1] = [j * 15 + 1.2, j * 15 + 13.8];
      /** The point `q` out from the middle, at `t` degrees. */
      const p = (t, q) => go(0, 0, t, q).map(fx).join(' ');
      d += `M${p(a0, 42)}L${p(a0, 50)}A50 50 0 0 1 ${p(a1, 50)}L${p(a1, 42)}A42 42 0 0 0 ${p(a0, 42)}Z`;
    }
    return area(d, c, 0.55);
  })
  .join('');

const TOWN =
  oval(0, 0, 51, 'url(#potion-shop-dusk)') +
  area(
    ring(-30, -14, 0.9) +
      ring(-22, -30, 1.1) +
      ring(-8, -36, 0.8) +
      ring(30, -22, 0.9) +
      ring(-36, 2, 0.8) +
      ring(-14, -12, 0.7) +
      ring(36, -6, 1) +
      ring(-4, 6, 0.7),
    '#fff6dc'
  ) +
  oval(12, -12, 26, 'url(#potion-shop-moonlight)') +
  oval(12, -12, 14, '#fff3cf') +
  area(ring(7, -15, 2.6) + ring(16, -6, 2) + ring(17, -17, 1.5) + ring(10, -5, 1.2), '#ecd9a4');

const ROOFS =
  area(
    'M-39.6 14V9L-34-4L-29 9V16L-24 12L-17 20V8L-10-12L-3 8V22L4 16L13 24V14L22 2L31 14V20L36 14L39 15.6A42 42 0 0 1-39.6 14Z',
    '#15193a'
  ) +
  area(
    'M-36 11H-32V16H-36ZM-12 12H-8V17H-12ZM-12 22H-8V27H-12ZM20 18H24V23H20ZM2 26H6V30H2ZM26 27H30V31H26ZM-26 23H-22V27H-26Z',
    '#ffcf6a'
  );

const ROUND_FRAME =
  ROSE_GLASS +
  line(ring(0, 0, 42) + 'M0-50V50M-50 0H50', '#2a1a28', 2.2) +
  line(ring(0, 0, 53), '#3c222f', 12) +
  line(ring(0, 0, 53), '#7d4d62', 8.5) +
  line(ring(0, 0, 56), '#a86f86', 1.6) +
  line(ring(0, 0, 49.5), '#3c222f', 1.4) +
  // ivy that has grown in round it
  line('M-58 22C-66 0-58-32-34-48C-22-57-8-60 6-57M52-28C62-12 62 10 54 26', '#2f6b4a', 2.4) +
  area(
    [
      [-60, 12, 20],
      [-61, -4, -30],
      [-57, -20, 15],
      [-47, -36, 40],
      [-34, -49, 0],
      [-20, -56, 60],
      [-6, -59, 20],
      [6, -57, 80],
      [55, -22, 10],
      [59, -8, -20],
      [59, 8, 15],
      [55, 22, -10],
    ]
      .map(([x, y, a]) => {
        /** A point of the leaf, turned with it. */
        const p = (u, v) => {
          const [c, d] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
          return `${fx(x + u * c - v * d)} ${fx(y + u * d + v * c)}`;
        };
        return `M${p(0, -6.5)}Q${p(1.6, -2.6)} ${p(5.4, -3.6)}Q${p(4.4, 1.6)} ${p(0, 5)}Q${p(-4.4, 1.6)} ${p(-5.4, -3.6)}Q${p(-1.6, -2.6)} ${p(0, -6.5)}Z`;
      })
      .join(''),
    '#4f9e68'
  );

// The shop's furniture. A chest of little drawers, 108 x 92, standing on y = 0.
const DRAWERS = (() => {
  let [fronts, shade, knobs, tags] = ['', '', '', ''];
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++) {
      const [x, y] = [-48 + i * 24.5, -80 + j * 18.5];
      fronts += `M${x} ${y}h22.5v16h-22.5Z`;
      shade += `M${x} ${y + 13.5}h22.5v2.5h-22.5Z`;
      knobs += ring(x + 11.25, y + 11, 1.9);
      tags += `M${x + 6} ${y + 3}h10.5v4.5h-10.5Z`;
    }
  return (
    area('M-50-4H-42V0H-50ZM42-4H50V0H42Z', '#3c222f') +
    block(-52, -84, 104, 81, '#4e2d3d') +
    area(fronts, '#7d4d62') +
    area(shade, '#5d3749') +
    area(tags, '#efe2c0') +
    area(knobs, '#e0b552') +
    block(-56, -90, 112, 7, '#94607a', 1.5) +
    block(-56, -90, 112, 2.2, '#c08aa3', 1)
  );
})();

// A still on a table, 130 x 124, standing on y = 0: a flask over a spirit lamp, its spout dripping into a bottle.
const STILL =
  // the table
  area('M-56-46H-47L-50 0H-57ZM47-46H56L57 0H50Z', '#5d3749') +
  block(-50, -24, 100, 5, '#4e2d3d') +
  block(-64, -52, 128, 8, '#7d4d62', 1.5) +
  block(-64, -52, 128, 2.4, '#b17d96', 1) +
  // the lamp and the stand
  area('M-36-52H-18L-20-61Q-27-65-34-61Z', '#c9973f') +
  area('M-29-66H-25V-60H-29Z', '#8a6420') +
  line('M-50-52V-104M-50-84H-40', '#59636c', 2.4) +
  line('M-41-84H-13', '#8c98a1', 2.6) +
  // the flask, its long spout, the little bottle under it
  put(
    area(BOTTLES.flask.d, 'url(#potion-shop-full1)') +
      `<path d="${BOTTLES.flask.d}" style="stroke:#eafff8;stroke-opacity:.6;stroke-width:1.2"/>` +
      line('M-12-25Q-16-18-13-10', '#ffffff', 2.2, 0.8),
    -27,
    -84,
    0.9
  ) +
  line('M-27-128Q-27-138-16-137Q16-134 32-98L33-90', '#eafff8', 5.5, 0.35) +
  line('M-27-128Q-27-138-16-137Q16-134 32-98L33-90', '#f7a8ec', 2, 0.7) +
  put(
    area(BOTTLES.decanter.d, 'url(#potion-shop-brew1)') +
      `<path d="${BOTTLES.decanter.d}" style="stroke:#eafff8;stroke-opacity:.6;stroke-width:1.2"/>`,
    33,
    -52,
    0.72
  );

// A crystal ball on its stand, 40 x 46, standing on (0, 0).
const ORB =
  area('M-13 0L-9-8H9L13 0Z', '#c9973f') +
  area('M-12-9Q0-3 12-9L9-5H-9Z', '#efcb6e') +
  oval(0, -25, 18, '#5a3cc4') +
  oval(0, -25, 18, 'url(#potion-shop-glow5)', 18) +
  line('M-11-20Q-6-32 4-28Q12-24 5-18Q-2-14-5-20Q-6-25 0-25', '#e9e1ff', 2, 0.75) +
  oval(-6, -33, 5, '#ffffff', 3, 0.7);

// A little round table with the crystal ball on it, 76 x 104, standing on y = 0.
const ORB_TABLE =
  area('M-4-46H4L6-6H-6Z', '#5d3749') +
  area('M-24 0Q-22-8-4-10H4Q22-8 24 0H16Q12-5 0-5Q-12-5-16 0Z', '#4e2d3d') +
  oval(0, -46, 36, '#4e2d3d', 7) +
  oval(0, -49, 36, '#94607a', 7) +
  // a cloth over it, stars along its hem
  area('M-30-52Q0-58 30-52L33-34L24-39L16-31L8-38L0-29L-8-38L-16-31L-24-39L-33-34Z', '#3d3a86') +
  line('M-33-34L-24-39L-16-31L-8-38L0-29L8-38L16-31L24-39L33-34', '#efcb6e', 1.6) +
  area(ring(-20, -45, 1.3) + ring(-7, -43, 1.3) + ring(8, -44, 1.3) + ring(21, -45, 1.3), '#efcb6e') +
  put(ORB, 0, -53, 1);

// A chart of the moon on old parchment, 84 x 108, hung by its top edge at y = 0.
const MOON_CHART =
  line('M-30 2L0-10L30 2', '#c9ab72', 1.2) +
  area(
    'M-38 2H38Q36 30 39 54Q36 80 38 104Q20 101 0 104Q-20 107-38 103Q-36 80-39 54Q-36 28-38 2Z',
    '#e3cd98'
  ) +
  area(
    'M-38 2H38L37.5 9H-37.5ZM-38 103Q-20 107 0 104Q20 101 38 104L37.3 97Q20 95 0 98Q-20 100-37.3 97Z',
    '#c4a468'
  ) +
  block(-42, -2, 84, 6, '#7d4d62', 3) +
  line(ring(0, 48, 28) + ring(0, 48, 19), '#8a5f3a', 1.2) +
  line('M0 48L0 20M0 48L24.2 34M0 48L24.2 62M0 48L0 76M0 48L-24.2 62M0 48L-24.2 34', '#8a5f3a', 0.7, 0.7) +
  oval(0, 48, 8, '#c98a3a') +
  area(
    ring(0, 24, 4) +
      ring(20.8, 36, 4) +
      ring(20.8, 60, 4) +
      ring(0, 72, 4) +
      ring(-20.8, 60, 4) +
      ring(-20.8, 36, 4),
    '#3d3a5c'
  ) +
  area(
    'M20.8 32A4 4 0 0 1 20.8 40ZM20.8 56A4 4 0 0 0 20.8 64A2 4 0 0 0 20.8 56ZM-20.8 32A4 4 0 0 0-20.8 40ZM-20.8 56A4 4 0 0 1-20.8 64A2 4 0 0 1-20.8 56Z',
    '#f6ead0'
  ) +
  oval(0, 72, 4, '#f6ead0') +
  line('M-26 86H26M-20 91H20', '#8a5f3a', 1.2, 0.7);

// A broom, 40 x 118, standing on y = 0 and leaning to the right.
const BROOM =
  line('M-10-30L16-116', '#8a5a6c', 4) +
  line('M-9-32L15.5-114', '#b98aa0', 1.2) +
  area('M-15-36L-4-32.5L4 0Q-14 4-30-6Z', '#c9973f') +
  line('M-13-32L-24-4M-10-31L-15-1M-7-30L-6 0M-5-30L1-1', '#8a6420', 1.2) +
  line('M-15.5-33L-4-29.5M-16.5-28L-3.5-24', '#7a3a5e', 2.4);

// A tub of toadstools that shine, 64 x 60, standing on y = 0.
const TUB =
  area('M-26-26H26L21 0H-21Z', '#5d3749') +
  line('M-12-26L-10 0M0-26V0M12-26L10 0', '#45283a', 1.3) +
  area('M-27.5-29H27.5L26.5-23H-26.5ZM-23-9H23L22-4H-22Z', '#8c98a1') +
  area(
    'M-16-28C-15-38-17-42-17-46H-9C-9-42-9-38-7-28ZM-1-28C0-40-1-46-2-52H7C7-46 7-40 9-28ZM15-28C16-34 15-38 14-41H21C21-38 21-34 23-28Z',
    '#d3fffa'
  ) +
  area(
    'M-28-44C-27-60 0-61 2-44Q-13-39-28-44ZM-15-50C-13-68 18-69 20-50Q2-45-15-50ZM6-39C7-51 28-52 30-39Q18-35 6-39Z',
    '#35b8ab'
  ) +
  area(
    'M-28-44C-27-60 0-61 2-44Q-6-54-15-54Q-24-53-28-44ZM-15-50C-13-68 18-69 20-50Q12-61 2-61Q-9-60-15-50ZM6-39C7-51 28-52 30-39Q24-46 18-46Q10-45 6-39Z',
    '#7cf0e2'
  ) +
  area(
    ring(-18, -49, 2) +
      ring(-9, -51, 1.7) +
      ring(-5, -56, 2.3) +
      ring(6, -57, 2) +
      ring(13, -52, 1.7) +
      ring(14, -43, 1.5) +
      ring(21, -43, 1.7),
    '#eafffc'
  );

// Hung from the shop's beam: lavender, a string of toadstools, a brass moon with stars.
const HANGINGS = {
  herbs: LARDER.herbs,
  lavender:
    line('M0 0V9', '#c9ab72', 1.8) +
    line('M0 9L-8 26M0 9L-4 29M0 9L0 30M0 9L4 29M0 9L8 26', '#5f8a5a', 1.3) +
    line('M-8 26L-13 40M-4 29L-7 45M0 30V48M4 29L7 45M8 26L13 40', '#9b7be8', 4.2) +
    line('M-9 29L-12.5 39M-4.5 32L-6.5 43M.5 33V45M4.5 32L6.5 43M9 29L12.5 39', '#c9b3ff', 1.5) +
    area('M-4 8H4V13H-4Z', '#e0b552'),
  toadstools:
    line('M0 0V50', '#c9ab72', 1.2) +
    [12, 26, 40, 53]
      .map(
        (y, i) =>
          `<g transform="translate(0 ${y}) rotate(${[-14, 12, -8, 10][i]})">` +
          area('M-2.2 0H2.2L2.8 8H-2.8Z', '#f3e6c4') +
          area('M-9 1C-8.5-8 8.5-8 9 1Q0 3.5-9 1Z', i % 2 ? '#e0904a' : '#d9476a') +
          area(ring(-4, -2.5, 1.2) + ring(1, -4.5, 1.3) + ring(5, -1.5, 1), '#fff3e6') +
          '</g>'
      )
      .join(''),
  moon:
    line('M0 0V14M-12 30V38M7.4 39V46', '#c9ab72', 1) +
    area('M6 14C-10 12-18 22-16 32C-14 42-2 46 8 40C-2 38-6 32-5 26C-4 20 0 16 6 14Z', '#efcb6e') +
    area('M6 14C-10 12-18 22-16 32C-14 42-2 46 8 40C-8 42-14 30-10 23Q-6 15 6 14Z', '#c9973f') +
    area(
      'M-12 38L-10.5 42H-6.5L-9.7 44.5L-8.5 48.5L-12 46L-15.5 48.5L-14.3 44.5L-17.5 42H-13.5ZM7.4 46L9.2 50.5H13.9L10.2 53.5L11.6 58L7.4 55.2L3.2 58L4.6 53.5L.9 50.5H5.6Z',
      '#f6dc92'
    ),
};

/** Where the parts of the potion shop go, in a window of this shape and size. */
function shopPlan(W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const cx = W / 2;
  const foot = H * (wide ? 0.955 : 0.972); // what the cauldron stands on
  const py = wide ? H * 0.31 : Math.max(M * 0.4, H * 0.21); // the middle of the round window
  // the cauldron, px a unit: smaller in a window about as wide as it's tall, or it would hide the round one
  const k = Math.min((M * (wide ? 0.5 : 0.56)) / 200, wide ? Infinity : (foot - py - M * 0.175) / 178);
  return {
    W,
    H,
    M,
    wide,
    cx,
    k,
    foot,
    rim: foot - 160 * k, // the middle of its rim
    fy: H * (wide ? 0.83 : 0.895), // where the floor meets the wall
    beam: M * (wide ? 0.075 : 0.09), // the ceiling beam's lower edge
    pane: [cx, py, (M * (wide ? 0.3 : 0.31)) / 120], // the round window: its middle, px a unit
  };
}

/** The shop's wall, papered with moons and stars, its beam, and the flagstones of the floor. */
function shopRoom(r, { W, H, M, cx, fy, beam }) {
  let paper = '';
  const step = M * 0.115;
  for (let y = beam + step * 0.5, j = 0; y < fy; y += step * 0.7, j++) {
    for (let x = (cx % step) - (j % 2 ? step / 2 : 0), i = 0; x < W + step; x += step, i++) {
      const q = step * 0.11;
      paper +=
        (i + j) % 3 === 0
          ? `M${fx(x + q * 0.4)} ${fx(y - q)}A${fx(q)} ${fx(q)} 0 1 0 ${fx(x + q * 0.4)} ${fx(y + q)}A${fx(q * 1.25)} ${fx(q * 1.25)} 0 0 1 ${fx(x + q * 0.4)} ${fx(y - q)}Z`
          : `M${fx(x)} ${fx(y - q * 0.7)}L${fx(x + q * 0.17)} ${fx(y - q * 0.17)}L${fx(x + q * 0.7)} ${fx(y)}L${fx(x + q * 0.17)} ${fx(y + q * 0.17)}L${fx(x)} ${fx(y + q * 0.7)}L${fx(x - q * 0.17)} ${fx(y + q * 0.17)}L${fx(x - q * 0.7)} ${fx(y)}L${fx(x - q * 0.17)} ${fx(y - q * 0.17)}Z`;
    }
  }
  // flagstones: rows that get deeper towards the player, their joints running to a point
  const vy = fy - M * 0.5;
  const rows = [0, 0.14, 0.34, 0.62, 1].map((t) => fy + (H - fy) * t);
  const tones = ['', '', ''];
  const b = M * 0.15;
  for (let j = 0; j < 4; j++) {
    const [y0, y1] = [rows[j], rows[j + 1]];
    const [g0, g1] = [(y0 - vy) / (fy - vy), (y1 - vy) / (fy - vy)];
    for (let i = -Math.ceil(W / 2 / b) - 1; i <= W / 2 / b + 1; i++) {
      const u = (i + (j % 2) * 0.5) * b;
      tones[Math.floor(r() * 3)] += pebble(
        [
          [cx + u * g0 + 1, y0 + 1],
          [cx + (u + b) * g0 - 1, y0 + 1],
          [cx + (u + b) * g1 - 1, y1 - 1],
          [cx + u * g1 + 1, y1 - 1],
        ],
        M * 0.008
      );
    }
  }
  let grain = '';
  for (let x = -M * 0.1; x < W; x += M * between(r, 0.12, 0.26)) {
    grain += `M${fx(x)} ${fx(beam * between(r, 0.3, 0.85))}q${fx(M * 0.05)} ${fx(-beam * 0.07)} ${fx(M * 0.1)} 0`;
  }
  return (
    block(0, 0, W, fy + 2, '#2f6158') +
    area(paper, '#4a8578', 0.7) +
    block(0, fy - M * 0.045, W, M * 0.045, '#5d3749') +
    block(0, fy - M * 0.045, W, M * 0.01, '#94607a') +
    block(0, fy, W, H - fy + 2, '#1c2629') +
    area(tones[0], '#566a6e') +
    area(tones[1], '#4b5e63') +
    area(tones[2], '#61777a') +
    block(0, fy, W, M * 0.03, 'url(#potion-shop-foot)') +
    // the beam
    block(0, beam, W, M * 0.03, '#000', 0, 0.28) +
    block(0, 0, W, beam, '#6b4152') +
    block(0, 0, W, beam * 0.22, '#45283a') +
    line(grain, '#4a2b3a', M * 0.003) +
    line(`M0 ${fx(beam * 0.24)}H${W}`, '#94607a', M * 0.003) +
    block(0, beam - M * 0.006, W, M * 0.006, '#3c222f')
  );
}

/** How wide a thing on the shelves is, in its units: a row of POTIONS, or a name from CURIOS. */
const breadth = (it) => (typeof it === 'string' ? CURIOS[it][1] : BOTTLES[it[0]].w);

/**
 * A crooked shelf of the shop, its board from (x, y), `w` wide and tilted
 * `tilt` degrees, `k` px a unit. `next(i, room)` gives the i-th thing for it,
 * no wider than `room` units (a row of POTIONS, or a name from CURIOS), or
 * null when nothing fits. Returns { wood, glass, stand: the potions, with
 * their middles and corks }: the wood lies in the dark of the room, the
 * bottles shine in front of it.
 */
function brewShelf(x, y, w, k, tilt, next) {
  const row = [];
  let used = 0;
  for (;;) {
    const it = next(row.length, (w - used) / k - 5 * (row.length + 1));
    if (!it) break;
    const iw = breadth(it) * k;
    row.push([it, iw]);
    used += iw;
  }
  const gap = (w - used) / (row.length + 1);
  const t = k * 5.5;
  const [cos, sin] = [Math.cos((tilt * Math.PI) / 180), Math.sin((tilt * Math.PI) / 180)];
  /** A point `u` px along the board and `v` px above it, on the screen. */
  const at = (u, v) => [x + w / 2 + (u - w / 2) * cos + v * sin, y + (u - w / 2) * sin - v * cos];
  const turn = `<g transform="translate(${fx(at(0, 0)[0])} ${fx(at(0, 0)[1])}) rotate(${fx(tilt)})">`;
  let [glows, glass, dull] = ['', '', ''];
  const stand = [];
  let u = gap;
  for (const [it, iw] of row) {
    const m = u + iw / 2;
    if (typeof it === 'string') dull += put(CURIOS[it][0], m, 0, k);
    else {
      const c = glowOf(it);
      const [top, , mx = 0] = BOTTLES[it[0]].mouth || [];
      glows += oval(m, -k * 18, k * 38, `url(#potion-shop-glow${c})`);
      glass += put(potion(it), m, 0, k);
      // (the ones with a cork can pop it when a level is won)
      const cork = top && !it[3]?.stopper ? at(m + mx * k, top * k) : undefined;
      stand.push({ cork, middle: at(m, k * 18), c, k });
    }
    u += iw + gap;
  }
  const iron = [w * 0.13, w * 0.87]
    .map(
      (bx) =>
        `M${fx(bx - t * 0.3)} ${fx(t)}H${fx(bx + t * 0.3)}V${fx(t * 2.6)}Q${fx(bx)} ${fx(t * 3.2)} ${fx(bx - t * 0.3)} ${fx(t * 2.6)}Z`
    )
    .join('');
  return {
    wood:
      turn +
      block(t * 0.4, t, w - t * 0.8, t * 1.3, '#000', 0, 0.25) +
      area(iron, '#2a2f38') +
      block(-t * 0.6, 0, w + t * 1.2, t, '#7d4d62', t * 0.2) +
      block(-t * 0.6, 0, w + t * 1.2, t * 0.32, '#b17d96', t * 0.15) +
      dull +
      '</g>',
    glass: `${turn}${glows}${glass}</g>`,
    stand,
  };
}

// The ring of stones round the fire, in front of the cauldron's feet (in its units).
const HEARTHSTONES = [
  [-84, 152, 15, '#46565d'],
  [84, 152, 15, '#3f4e55'],
  [-58, 158, 17, '#3f4e55'],
  [58, 158, 17, '#46565d'],
  [-28, 161, 17, '#4b5c63'],
  [30, 161, 16, '#3f4e55'],
  [1, 162, 16, '#46565d'],
]
  .map(
    ([x, y, q, c]) =>
      oval(x, y, q, c, q * 0.62) +
      area(
        `M${fx(x - q * 0.86)} ${fx(y - q * 0.2)}Q${x} ${fx(y - q * 0.95)} ${fx(x + q * 0.86)} ${fx(y - q * 0.2)}Q${x} ${fx(y - q * 0.55)} ${fx(x - q * 0.86)} ${fx(y - q * 0.2)}Z`,
        '#b9a2ff',
        0.7
      )
  )
  .join('');

// Froth boiling over the cauldron's rim, in its units: a heap of it, and what runs down the front.
const FROTH_HEAP =
  area(
    'M-84 4C-98-4-94-22-78-22C-78-38-54-44-44-34C-38-52-10-54-4-40C6-56 36-52 38-36C52-46 78-36 76-20C94-20 98-4 84 4Q44 21 0 21Q-44 21-84 4Z',
    '#c6ffd8'
  ) +
  area('M-84 4C-60 10-20 4 0 8C30 4 60 10 84 4Q44 21 0 21Q-44 21-84 4Z', '#7ff0a8') +
  area(
    ring(-60, -14, 9) +
      ring(-22, -28, 11) +
      ring(20, -30, 12) +
      ring(58, -14, 9) +
      ring(0, -8, 9) +
      ring(-40, -2, 7) +
      ring(38, -4, 7),
    '#ffffff',
    0.55
  ) +
  area(
    ring(-72, -4, 4) + ring(-8, -36, 5) + ring(44, -22, 5) + ring(72, -6, 4) + ring(-34, -20, 4),
    '#7ff0a8',
    0.7
  );

const FROTH_RUNS = [
  // [x, how wide, how far it runs]
  [-58, 17, 52],
  [-26, 21, 88],
  [8, 17, 64],
  [40, 20, 96],
  [66, 13, 40],
];

/** A puff of coloured smoke, 100 across about (0, 0): a heap of round lumps, lighter at the top. */
function puff(r, [mid, deep, pale]) {
  let [body, shade, light] = ['', '', ''];
  const n = 8;
  for (let i = 0; i < n; i++) {
    const [x, y] = go(0, 0, (i / n) * 360 + between(r, -12, 12), between(r, 22, 28));
    const q = between(r, 14, 20);
    body += ring(x, y, q);
    if (y > 4) shade += ring(x + 1, y + 2, q * 0.8);
    if (y < 8) light += ring(x - q * 0.16, y - q * 0.2, q * 0.6);
  }
  return (
    area(body + ring(0, 0, 24), mid) + area(shade, deep, 0.22) + area(light + ring(-3, -6, 13), pale, 0.5)
  );
}

/** Bubbles rising in a bottle that stands at (x, foot), `k` px a unit. */
function bubbles(n, x, foot, k) {
  const r = seeded(7);
  let out = '';
  for (let i = 0; i < n; i++) {
    const s = k * between(r, 1.8, 3.2);
    out += el('potion-shop-rising', {
      left: `${fx(x + between(r, -5, 5) * k - s / 2)}px`,
      top: `${fx(foot - k * 7)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--dy': `${fx(-k * between(r, 12, 18))}px`,
      ...timing(r, 2.2, 3.8),
    });
  }
  return out;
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
 * A <div> of a scene, as HTML (potion-shop.css places it absolutely). `cls`: its classes;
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
/** One of a list, at random. */
const pick = (r, list) => list[Math.floor(r() * list.length)];
/** An SVG as big as the scene, drawn in its pixels. */
const screen = (inner, cls = 'potion-shop-full') =>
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
// A win's clusters are laid out at this part of their full size and grown the
// rest of the way by their animation (--s), which quarters the memory each
// takes. They are small soft things, so it doesn't show.
const CLUSTER = 0.5;
/**
 * Many small things as ONE moving piece: `bits` are [x, y, size, paint],
 * measured from (cx, cy), where they are at full size; paint is a CSS image
 * that fills a bit's square (a gradient, say). The piece grows and turns
 * about (cx, cy). The bits are on a sheet inside the piece that moves, not on
 * the piece itself: the browser looks again at a moving piece's style every
 * frame, and a long list of bits is slow to look at.
 */
function cluster(cls, cx, cy, bits, vars = {}) {
  const k = CLUSTER;
  const x0 = Math.min(0, ...bits.map(([x, , s]) => x - s / 2));
  const y0 = Math.min(0, ...bits.map(([, y, s]) => y - s / 2));
  const x1 = Math.max(0, ...bits.map(([x, , s]) => x + s / 2));
  const y1 = Math.max(0, ...bits.map(([, y, s]) => y + s / 2));
  const sheet = bits
    .map(
      ([x, y, s, paint]) =>
        `${paint} ${fx((x - s / 2 - x0) * k)}px ${fx((y - s / 2 - y0) * k)}px / ${fx(s * k)}px ${fx(s * k)}px no-repeat`
    )
    .join(',');
  return el(
    `potion-shop-cluster ${cls}`,
    {
      left: `${fx(cx + x0 * k)}px`,
      top: `${fx(cy + y0 * k)}px`,
      width: `${fx((x1 - x0) * k)}px`,
      height: `${fx((y1 - y0) * k)}px`,
      'transform-origin': `${fx(-x0 * k)}px ${fx(-y0 * k)}px`,
      '--s': fx(1 / k),
      ...vars,
    },
    `<i style="background:${sheet}"></i>`
  );
}
/**
 * A soft round dot of colour, for `cluster`: `core` (any CSS colour) in the middle, `rgb` ('r, g,
 * b') at the opacity `a` round that, gone at the edge.
 */
const dot = (core, rgb, a = 0.8) =>
  `radial-gradient(closest-side, ${core}, rgba(${rgb}, ${a}) 62%, transparent)`;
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
/** A circle as path commands, so many can share one <path>. */
function ring(x, y, q) {
  return `M${fx(x - q)} ${fx(y)}a${fx(q)} ${fx(q)} 0 1 1 ${fx(q * 2)} 0a${fx(q)} ${fx(q)} 0 1 1 ${fx(-q * 2)} 0`;
}
/** A point `d` away from (x, y) in direction `a` (degrees, 0 is up, clockwise). */
function go(x, y, a, d) {
  return [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];
}

/** A box with the colors that shade the drawings in it. */
const painted = (w, h, inside, cls) => box(w, h, defs(PAINT + POTION_PAINT) + inside, cls);
// The shop's three sets of shelves (potionShelves): where the potions of each begin, in the order
// they're put up in, and what else can stand among them (from CURIOS).
const SETS = [
  [0, ['hourglass', 'crystals']],
  [13, ['books', 'mushrooms']],
  [31, ['bell', 'inkpot', 'mortar']],
];
/** How long a row of things on a shelf is, in their units, with a little air beside each. */
const lengthOf = (row) => row.reduce((sum, it) => sum + breadth(it) + 5, 0);
/** Things dealt out in order onto `n` shelves at most, so that the longest row is as short as it can be. */
function dealOut(things, n) {
  for (let longest = lengthOf(things) / n; ; longest++) {
    const rows = [[]];
    for (const it of things) {
      const row = rows[rows.length - 1];
      if (lengthOf([...row, it]) <= longest) row.push(it);
      else rows.push([it]);
    }
    if (rows.length <= n) return rows;
  }
}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="potion-shop ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#2c5f56, #173733)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'cauldron', name: { en: 'Cauldron', es: 'Caldero' }, draw: (s) => cauldron(s) },
  { id: 'heart', name: { en: 'Love potion', es: 'Poción de amor' }, draw: (s) => bottle(s, 'heart') },
  {
    id: 'shelves',
    name: { en: 'Shelves of potions', es: 'Estantes de pociones' },
    fills: true,
    wide: true,
    draw: (w, h) => potionShelves(w, h),
  },
  { id: 'raven', name: { en: 'Raven', es: 'Cuervo' }, draw: (s) => raven(s) },
  { id: 'ball', name: { en: 'Crystal ball', es: 'Bola de cristal' }, draw: (s) => crystalBall(s) },
  {
    id: 'more-potions',
    name: { en: 'More potions', es: 'Más pociones' },
    fills: true,
    wide: true,
    draw: (w, h) => potionShelves(w, h, 2),
  },
  { id: 'skull', name: { en: 'Skull potion', es: 'Poción de calavera' }, draw: (s) => bottle(s, 'skull') },
  { id: 'window', name: { en: 'Round window', es: 'Ventana redonda' }, draw: (s) => roundWindow(s) },
  {
    id: 'smoke',
    name: { en: 'Colored smoke', es: 'Humo de colores' },
    fills: true,
    wide: true,
    draw: (w, h) => coloredSmoke(w, h),
  },
  { id: 'eyes', name: { en: 'Jar of eyes', es: 'Frasco de ojos' }, draw: (s) => bottle(s, 'eyes') },
  { id: 'still', name: { en: 'Still', es: 'Alambique' }, draw: (s) => alembic(s) },
  {
    id: 'even-more-potions',
    name: { en: 'Even more potions', es: 'Aún más pociones' },
    fills: true,
    wide: true,
    draw: (w, h) => potionShelves(w, h, 3),
  },
  { id: 'moon', name: { en: 'Moon potion', es: 'Poción de luna' }, draw: (s) => bottle(s, 'moon') },
  {
    id: 'toadstools',
    name: { en: 'Glowing toadstools', es: 'Setas luminosas' },
    draw: (s) => glowingToadstools(s),
  },
  {
    id: 'wallpaper',
    name: { en: 'Wallpaper', es: 'Papel pintado' },
    fills: true,
    wide: true,
    draw: (w, h) => wallpaper(w, h),
  },
  { id: 'chart', name: { en: 'Moon chart', es: 'Carta lunar' }, draw: (s) => moonChart(s) },
  { id: 'hangings', name: { en: 'Lavender and moon', es: 'Lavanda y luna' }, draw: (s) => hangings(s) },
];
