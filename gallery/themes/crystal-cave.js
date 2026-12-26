/*! Crystal Cave, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A cavern where great crystals grow from the floor, the walls and the roof,
// light passing through them: daylight coming down a hole in the roof,
// glow-worms, bats asleep, a geode, and a still pool with an axolotl in it.
// It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and crystal-cave.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="crystal-cave.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, crystalCluster } from './crystal-cave.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = crystalCluster(300, 'amethyst'); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, crystalCluster, floatingCrystal, cutGeode,
// axolotl, sleepingBats, glowWormRoof, drippingStone, deepCave.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(88), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="crystal-cave crystal-cave-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Crystal Cave: a cavern where great crystals grow from the floor, the walls
 * and the roof, light passing through them: daylight coming down a hole in
 * the roof, glow-worms, bats asleep, a geode, and a still pool with an axolotl
 * in it and water dripping into it.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const floor = H - Math.max(M * 0.22, H * 0.17); // where the cave's floor begins
  const roof = Math.max(M * 0.09, H * 0.065); // how far down the roof's rock comes
  const hole = [W * (wide ? 0.52 : 0.52), M * 0.1]; // the hole in the roof: its middle, and how wide
  const pool = {
    x: W * (wide ? 0.5 : 0.52),
    y: floor + (H - floor) * 0.56,
    rx: Math.min(W * 0.36, M * 0.56),
    ry: (H - floor) * 0.25,
  };
  const clusters = gemPlaces(W, H, M, wide, floor, roof);
  layout.pool = pool;
  layout.gems = clusters.map((c) => {
    // (its middle, a little way out along the way it points)
    const a = ((c.turn - 90) * Math.PI) / 180;
    return { x: c.x + Math.cos(a) * c.h * 0.5, y: c.y + Math.sin(a) * c.h * 0.5, h: c.h, gem: c.gem };
  });

  // ---- the back of the cave: far walls, pillars and dripstone, paler with distance ----
  let back = `<defs>${cavePaint()}</defs>`;
  for (const [shade, side, ring, up, down, wide1] of [
    ['#22306a', '#2b3b7c', '#1c2859', 0.3, 0.34, 0.03],
    ['#182250', '#202c62', '#131b42', 0.2, 0.2, 0.042],
  ]) {
    const [top, base] = [[], []];
    const n = Math.max(6, Math.round(W / (M * 0.17)));
    const list = [];
    for (let i = 0; i <= n; i++) {
      const x = (W * i) / n + between(r, -0.03, 0.03) * W;
      const out = Math.abs(i / n - 0.5) * 2; // (0 in the middle, 1 at the sides, where the walls come further in)
      top.push([x, roof + M * (between(r, 0.02, 0.08) + up * 0.6 * out ** 2)]);
      base.push([x, floor - M * (between(r, 0.02, 0.07) + down * 0.7 * out ** 2)]);
      if (r() < 0.75)
        list.push(
          dripstone(r, x, top[i][1] - M * 0.02, M * wide1 * between(r, 0.7, 1.3), M * up * between(r, 0.4, 1))
        );
      if (r() < 0.6)
        list.push(
          dripstone(
            r,
            x + M * between(r, -0.05, 0.05),
            base[i][1] + M * 0.02,
            M * wide1 * between(r, 0.8, 1.4),
            -M * down * between(r, 0.3, 0.7)
          )
        );
    }
    // (a pillar here and there, where one from above has met one from below)
    for (const f of shade === '#22306a' ? [0.37, 0.7] : [0.18, 0.84]) {
      const [x, q] = [W * f, M * wide1 * 1.5];
      const waist = H * between(r, 0.42, 0.55);
      list.push(
        dripstone(r, x, roof, q, (waist - roof) * 1.25),
        dripstone(r, x + q * 0.1, floor + M * 0.02, q * 1.15, (waist - floor) * 1.25)
      );
    }
    back +=
      `<path d="${lumps([[-M * 0.1, -4], ...top.map((p) => p), [W + M * 0.1, -4]])}Z${lumps([[-M * 0.1, H], ...base, [W + M * 0.1, H]])}Z" style="fill:${shade}"/>` +
      dripstones(list, [shade, side, ring]);
  }
  // glow-worms, thickest away from the daylight
  const worms = [
    glowWorms(r, W * 0.04, W * 0.38, roof, M * 0.13, M),
    glowWorms(r, W * 0.64, W * 0.32, roof, M * 0.13, M),
  ];
  back += `<path d="${worms.map((w) => w[0]).join('')}" style="stroke:#8fe3ff;stroke-opacity:.3;stroke-width:${fx(Math.max(0.6, M * 0.0018))};stroke-linecap:round"/>`;

  // ---- the floor, and the pool lying in it ----
  let ground = '';
  const shore = [];
  for (let i = 0; i < 15; i++) {
    const a = (i / 14) * Math.PI * 2;
    const q = i % 14 ? between(r, 0.94, 1.05) : 1;
    shore.push([pool.x + Math.cos(a) * pool.rx * q, pool.y + Math.sin(a) * pool.ry * q]);
  }
  const water = `${lumps([...shore.slice(-2, -1), ...shore, shore[1]])}Z`;
  {
    const pts = [];
    const n = Math.max(7, Math.round(W / (M * 0.13)));
    for (let i = 0; i <= n; i++)
      pts.push([(W * 1.04 * i) / n - W * 0.02, floor + M * between(r, -0.015, 0.025)]);
    ground += `<path d="M${pts.map((p) => p.map(fx).join(' ')).join('L')}V${fx(H + 4)}H${fx(-W * 0.02)}Z" style="fill:${ROCK[1]}"/>${rockEdge(r, pts, [0, H - floor + M * 0.05], 4)}`;
    // the water, and the two great clusters upside down in it
    const mirrored = clusters
      .map((c, i) => [c, i])
      .filter(([c]) => Math.abs(c.turn) < 20)
      .map(
        ([c, i]) =>
          `<g transform="translate(${fx(c.x)} ${fx(pool.y - pool.ry * 0.92)}) scale(1 -.62) rotate(${c.turn})">${crystals(gemNumbers(i), c.n, c.h, c.gem)}</g>`
      )
      .join('');
    let ripples = '';
    for (let i = 0; i < 24; i++) {
      const t = between(r, -0.86, 0.86);
      const len = M * between(r, 0.03, 0.1);
      const [x, y] = [
        pool.x + t * pool.rx - len / 2,
        pool.y + between(r, -0.8, 0.8) * pool.ry * Math.sqrt(1 - t * t),
      ];
      ripples += `M${fx(x)} ${fx(y)}q${fx(len / 2)} ${fx(-M * 0.0035)} ${fx(len)} 0q${fx(-len / 2)} ${fx(M * 0.0035)} ${fx(-len)} 0Z`;
    }
    ground +=
      `<clipPath id="crystal-cave-shore"><path d="${water}"/></clipPath><path d="${water}" style="fill:#050815;stroke:#050815;stroke-width:${fx(M * 0.03)};stroke-linejoin:round"/><path d="${water}" style="fill:url(#crystal-cave-pool)"/>` +
      `<g clip-path="url(#crystal-cave-shore)"><g style="opacity:.42">${mirrored}</g><ellipse cx="${fx(pool.x)}" cy="${fx(pool.y)}" rx="${fx(pool.rx * 0.5)}" ry="${fx(pool.ry * 0.7)}" style="fill:#bfe6ff;fill-opacity:.13"/></g>` +
      `<path d="${ripples}" style="fill:#c6ecff;fill-opacity:.4"/><path d="${water}" style="fill:none;stroke:#7fc4e8;stroke-opacity:.5;stroke-width:${fx(M * 0.003)}"/>`;
  }
  // the clusters themselves, plain (light passes through them in pictures of their own, below)
  for (const [i, c] of clusters.entries())
    ground += `<g transform="translate(${fx(c.x)} ${fx(c.y)}) rotate(${c.turn})">${crystals(gemNumbers(i), c.n, c.h, c.gem)}</g>`;

  // ---- the near rock: roof, walls, what the clusters grow out of, and stones along the front ----
  let front = '';
  {
    /** A line of points from [x, y] to [x, y], `n` steps of it, each up to `loose` px off to the side. */
    const ragged = ([x0, y0], [x1, y1], n, loose) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const off = between(r, -loose, loose);
        const len = Math.hypot(x1 - x0, y1 - y0);
        return [
          x0 + ((x1 - x0) * i) / n - ((y1 - y0) / len) * off,
          y0 + ((y1 - y0) * i) / n + ((x1 - x0) / len) * off,
        ];
      });
    const step = M * 0.075;
    const wall = M * 0.045; // how far in the walls come
    const [hx, hw] = hole;
    // (the roof in two parts, one either side of the hole)
    front +=
      rockEdge(
        r,
        ragged(
          [-M * 0.02, roof * 1.25],
          [hx - hw * 0.62, roof * 0.86],
          Math.round((hx + M * 0.02) / step),
          M * 0.022
        ),
        [0, -roof * 1.5],
        3
      ) +
      rockEdge(
        r,
        ragged(
          [hx + hw * 0.62, roof * 0.86],
          [W + M * 0.02, roof * 1.25],
          Math.round((W - hx) / step),
          M * 0.022
        ),
        [0, -roof * 1.5],
        3
      ) +
      rockEdge(
        r,
        ragged(
          [wall, roof * 0.7],
          [wall * 1.3, floor + M * 0.1],
          Math.round((floor - roof) / step),
          M * 0.022
        ),
        [-wall * 2, 0],
        2
      ) +
      rockEdge(
        r,
        ragged(
          [W - wall, roof * 0.7],
          [W - wall * 1.3, floor + M * 0.1],
          Math.round((floor - roof) / step),
          M * 0.022
        ),
        [wall * 2, 0],
        2
      );
    // dripstone hanging from the near roof
    const hang = [];
    for (let x = M * 0.08; x < W - M * 0.05; x += M * between(r, 0.06, 0.13)) {
      if (
        Math.abs(x - hx) < hw * 0.95 ||
        clusters.some((c) => c.y < H * 0.2 && Math.abs(c.x - x) < c.h * 0.5)
      )
        continue;
      hang.push(dripstone(r, x, roof * 0.9, M * between(r, 0.016, 0.034), M * between(r, 0.05, 0.17)));
    }
    front += dripstones(hang, [ROCK[2], ROCK[4], ROCK[1]]);
    // what each cluster grows out of: boulders round its foot, in its light
    for (const c of clusters) {
      let stones = '';
      for (const [f, q] of [
        [-0.42, 0.13],
        [0.44, 0.12],
        [-0.2, 0.17],
        [0.22, 0.16],
        [0.01, 0.15],
      ])
        stones += boulder(
          r,
          c.h * (f + between(r, -0.03, 0.03)),
          c.h * (0.1 + q * 0.35),
          c.h * q * between(r, 0.95, 1.2),
          c.h * q * 0.72,
          c.gem
        );
      front += `<g transform="translate(${fx(c.x)} ${fx(c.y)}) rotate(${c.turn})">${stones}<ellipse cy="${fx(c.h * 0.08)}" rx="${fx(c.h * 0.62)}" ry="${fx(c.h * 0.2)}" style="fill:url(#crystal-cave-light-${c.gem});fill-opacity:.5"/></g>`;
    }
    // stones round the near side of the pool, and along the bottom
    for (let i = 0; i <= 8; i++) {
      const a = Math.PI * (0.02 + 0.12 * i);
      const s = M * between(r, 0.018, 0.034);
      front += boulder(
        r,
        pool.x + Math.cos(a) * pool.rx * 1.05,
        pool.y + Math.sin(a) * pool.ry * 1.12,
        s,
        s * 0.6
      );
    }
    const stand = [];
    for (let x = M * 0.02; x < W; x += M * between(r, 0.05, 0.11))
      stand.push(
        dripstone(
          r,
          x,
          H + M * 0.01,
          M * between(r, 0.02, 0.036),
          -M * (Math.abs(x - pool.x) < pool.rx * 0.8 ? between(r, 0.03, 0.05) : between(r, 0.05, 0.13))
        )
      );
    front += dripstones(stand, [ROCK[0], ROCK[2], ROCK[1]]);
    // a geode lying open by the pool
    const g = M * 0.0014;
    front += `<g transform="translate(${fx(W * (wide ? 0.415 : 0.37))} ${fx(floor + M * 0.045)}) scale(${fx(g)}) rotate(-8)"><ellipse cy="40" rx="50" ry="8" style="fill:#050815;fill-opacity:.7"/>${geode(r, 'amethyst')}</g>`;
    // bats asleep under the roof
    for (const [x, k] of wide
      ? [
          [0.42, 1],
          [0.446, 0.8],
          [0.61, 0.9],
        ]
      : [
          [0.4, 0.9],
          [0.63, 1],
        ])
      front += put(SLEEPING_BAT, W * x, roof * 0.98, M * 0.0014 * k);
  }

  // ---- now the layers, back to front ----
  let h = el('crystal-cave-glow', {
    background: `radial-gradient(ellipse 70% 55% at 50% 48%, #35479a, #1f2b66 45%, #0f1632 85%)`,
  });
  h += screen(back);
  // the glow-worms' lights, coming and going
  h += band(
    W,
    H,
    'crystal-cave-worms',
    {},
    `<path d="${worms.map((w) => w[1]).join('')}" style="fill:#c9f6ff"/>`,
    roof - M * 0.03,
    roof + M * 0.06
  );
  // daylight coming down the hole in the roof
  {
    const [x, w] = hole;
    /** One of the sheets of light the shaft is made of, `f` times as wide as the hole. */
    const sheet = (f, o) =>
      `<path d="M${fx(x - w * 0.42 * f)} 0H${fx(x + w * 0.42 * f)}L${fx(x + w * (0.7 + 1.2 * f))} ${fx(H * 0.86)}H${fx(x - w * (1.5 * f - 0.5))}Z" style="fill:url(#crystal-cave-shaft);fill-opacity:${o}"/>`;
    const [left, across] = [x - w * 1.25, w * 3.35]; // (all the room they take)
    h += sprite(
      'crystal-cave-day',
      left,
      0,
      across,
      H * 0.86,
      `${fx(left)} 0 ${fx(across)} ${fx(H * 0.86)}`,
      `<defs>${lin('crystal-cave-shaft', [
        [0, '#dff1ff', 0.6],
        [0.35, '#b9dcff', 0.26],
        [1, '#a9d0ff', 0],
      ])}</defs><path d="M${fx(x - w * 0.4)} 0H${fx(x + w * 0.4)}L${fx(x + w * 0.72)} ${fx(roof * 1.5)}H${fx(x - w * 0.72)}Z" style="fill:url(#crystal-cave-daylight)"/>${sheet(1.15, 0.3)}${sheet(0.85, 0.35)}${sheet(0.5, 0.4)}`
    );
  }
  // each cluster's glow on the rock behind it, breathing
  for (const g of layout.gems) {
    const s = g.h * 1.7;
    const { rgb } = GEMS[g.gem];
    h += el('crystal-cave-aura', {
      left: `${fx(g.x - s / 2)}px`,
      top: `${fx(g.y - s / 2)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      background: `radial-gradient(closest-side, rgba(${rgb}, .5), rgba(${rgb}, .14) 55%, transparent)`,
      '--d': `${fx(between(r, 4, 7))}s`,
      '--delay': `${fx(-r() * 7)}s`,
    });
  }
  h += screen(ground);
  // the same clusters with light in them, coming and going over the plain ones
  clusters.forEach((c, i) => {
    const [x, y, w, tall] = clusterBox(c);
    h += sprite(
      'crystal-cave-shine',
      c.x + x,
      c.y + y,
      w,
      tall,
      `${fx(x)} ${fx(y)} ${fx(w)} ${fx(tall)}`,
      `<g transform="rotate(${c.turn})">${crystals(gemNumbers(i), c.n, c.h, c.gem, true)}</g>`,
      { '--d': `${fx(between(r, 3.5, 6))}s`, '--delay': `${fx(-r() * 6)}s` }
    );
  });
  // the axolotl, going up and down its pool
  {
    const w = M * 0.12;
    const far = Math.min(pool.rx * 1.1, M * 0.6);
    h += el(
      'crystal-cave-paddle',
      {
        left: `${fx(pool.x + far / 2 - w / 2)}px`,
        top: `${fx(pool.y - w * 0.16)}px`,
        width: `${fx(w)}px`,
        height: `${fx((w * 40) / 96)}px`,
        '--far': `${fx(-far)}px`,
        '--d': '46s',
        '--delay': '-9s',
      },
      `<svg viewBox="0 0 96 40">${AXOLOTL}</svg>`
    );
  }
  h += screen(front);
  // glints at the crystals' points
  layout.gems.forEach((g, i) => {
    for (let k = 0; k < (i === 0 || i === 5 ? 2 : 1); k++) {
      const s = M * between(r, 0.035, 0.06);
      h += sprite(
        'crystal-cave-glint',
        g.x + between(r, -0.4, 0.4) * g.h - s / 2,
        g.y + between(r, -0.4, 0.4) * g.h - s / 2,
        s,
        s,
        '-10 -10 20 20',
        GLINT,
        timing(r, 2.6, 5)
      );
    }
  });
  // water dripping from the roof into the pool, and the ring each drop leaves
  for (const f of [-0.34, 0.3]) {
    const x = pool.x + pool.rx * f;
    const [d, delay] = [between(r, 3.4, 5.2), -r() * 5];
    const rw = pool.rx * 0.5;
    h +=
      el('crystal-cave-drop', {
        left: `${fx(x)}px`,
        top: `${fx(roof)}px`,
        '--fall': `${fx(pool.y - roof)}px`,
        '--d': `${fx(d)}s`,
        '--delay': `${fx(delay)}s`,
      }) +
      el('crystal-cave-ripple', {
        left: `${fx(x - rw / 2)}px`,
        top: `${fx(pool.y - rw * 0.13)}px`,
        width: `${fx(rw)}px`,
        height: `${fx(rw * 0.26)}px`,
        '--d': `${fx(d)}s`,
        '--delay': `${fx(delay)}s`,
      });
  }
  // dust in the daylight
  for (let i = 0; i < 6; i++) {
    const s = M * between(r, 0.0045, 0.008);
    const y = between(r, 0.14, 0.7);
    h += el('crystal-cave-twinkle', {
      left: `${fx(hole[0] + hole[1] * between(r, -0.6, 0.9) * (0.5 + y))}px`,
      top: `${fx(H * y)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      'border-radius': '50%',
      background: '#e6f2ff',
      ...timing(r, 3, 6),
    });
  }
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. Light leaps from
 * crystal to crystal, all the way round the cave; then they all blaze together,
 * throwing off sparks.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.crystal-cave-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 3);
  const layer = document.createElement('div');
  layer.className = 'crystal-cave-win';
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
  layer.innerHTML = own(
    drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight),
    scene.dataset.n
  );
  scene.append(layer);
  onTheBeat(layer.getAnimations({ subtree: true }));
  setTimeout(() => {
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

/**
 * Win: light leaps from crystal to crystal, all the way round the cave, each
 * cluster flashing as it's reached; then they all blaze together, throwing off
 * sparks, and the pool rings with it.
 */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  const gems = layout.gems || [];
  // (round the cave from where the first one grows)
  const round = gems
    .map((g) => ({ ...g, a: Math.atan2(g.y - H * 0.5, g.x - W * 0.5) }))
    .sort((p, q) => p.a - q.a);
  const HOP = 0.23; // (seconds from one to the next)
  let h = '';
  round.forEach(({ x, y, h: gh, gem }, i) => {
    const { rgb } = GEMS[gem];
    const t = 0.1 + i * HOP;
    // (the big ones' light is held in: large see-through pieces cost a phone the most)
    const s = Math.min(gh * 1.9, M * 0.72);
    h += el('crystal-cave-flare', {
      left: `${fx(x - s / 2)}px`,
      top: `${fx(y - s / 2)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      background: `radial-gradient(closest-side, rgba(255, 255, 255, .75), rgba(${rgb}, .55) 26%, rgba(${rgb}, .14) 60%, transparent)`,
      '--t': `${fx(t)}s`,
    });
    // the ray to the next one (and from the last back to the first)
    const next = round[(i + 1) % round.length];
    const thick = M * 0.045;
    h += el('crystal-cave-ray', {
      left: `${fx(x)}px`,
      top: `${fx(y - thick / 2)}px`,
      width: `${fx(Math.hypot(next.x - x, next.y - y))}px`,
      height: `${fx(thick)}px`,
      background: `linear-gradient(transparent, rgba(${rgb}, .4) 32%, #fff 47%, #fff 53%, rgba(${rgb}, .4) 68%, transparent)`,
      '--a': deg((Math.atan2(next.y - y, next.x - x) * 180) / Math.PI),
      '--t': `${fx(t + 0.06)}s`,
    });
    // and at the end they all blaze at once, and throw off sparks
    const last = 0.1 + round.length * HOP;
    const blaze = Math.min(gh * 1.9, M * 0.52);
    h += el('crystal-cave-flare', {
      left: `${fx(x - blaze / 2)}px`,
      top: `${fx(y - blaze / 2)}px`,
      width: `${fx(blaze)}px`,
      height: `${fx(blaze)}px`,
      background: `radial-gradient(closest-side, rgba(255, 255, 255, .5), rgba(${rgb}, .5) 24%, rgba(${rgb}, .15) 60%, transparent)`,
      '--t': `${fx(last)}s`,
    });
    const bits = [];
    for (let k = 0; k < 9; k++) {
      const a = r() * Math.PI * 2;
      const d = Math.min(gh, M * 0.36) * between(r, 0.35, 1.05);
      bits.push([Math.cos(a) * d, Math.sin(a) * d, M * between(r, 0.012, 0.026), dot('#fff', rgb)]);
    }
    h += cluster('crystal-cave-shower', x, y, bits, {
      '--turn': deg(between(r, -40, 40)),
      '--d': `${fx(between(r, 1.5, 1.9))}s`,
      '--t': `${fx(last + 0.05 + r() * 0.12)}s`,
    });
  });
  const p = layout.pool;
  if (p)
    for (let k = 0; k < 3; k++)
      h += el('crystal-cave-ripple crystal-cave-once', {
        left: `${fx(p.x - p.rx * 0.8)}px`,
        top: `${fx(p.y - p.ry * 0.8)}px`,
        width: `${fx(p.rx * 1.6)}px`,
        height: `${fx(p.ry * 1.6)}px`,
        '--t': `${fx(0.6 + k * 0.7)}s`,
      });
  return h;
}

// ---------------- one thing at a time ----------------

/** A cluster of crystals on its rock, light passing through them, `size` px across: 'amethyst', 'aqua', 'rose' or 'citrine'. */
export function crystalCluster(size, gem = 'amethyst', seed = 7) {
  const h = size * 0.86;
  const [x, y] = [size * 0.5, size * 0.88];
  const { rgb } = GEMS[gem];
  const r = seeded(seed);
  let stones = '';
  for (const [f, q] of [
    [-0.36, 0.11],
    [0.37, 0.11],
    [-0.18, 0.15],
    [0.2, 0.14],
    [0.01, 0.14],
  ])
    stones += boulder(r, x + h * f, y + h * (0.05 + q * 0.3), h * q * 1.2, h * q * 0.7, gem);
  /** The cluster, plain or lit: the same numbers for both, so they match. */
  const draw = (lit) =>
    screen(`<g transform="translate(${fx(x)} ${fx(y)})">${crystals(seeded(seed * 31), 7, h, gem, lit)}</g>`);
  return box(
    size,
    size,
    defs(cavePaint()) +
      el('crystal-cave-aura', {
        left: `${fx(size * 0.02)}px`,
        top: '0',
        width: `${fx(size * 0.96)}px`,
        height: `${fx(size * 0.96)}px`,
        background: `radial-gradient(closest-side, rgba(${rgb}, .5), rgba(${rgb}, .14) 55%, transparent)`,
        '--d': '3.500s',
      }) +
      draw(false) +
      el('crystal-cave-shine crystal-cave-full', { '--d': '2.800s' }, draw(true)) +
      screen(
        `${stones}<ellipse cx="${fx(x)}" cy="${fx(y + h * 0.05)}" rx="${fx(h * 0.52)}" ry="${fx(h * 0.12)}" style="fill:url(#crystal-cave-light-${gem});fill-opacity:.5"/>`
      ) +
      [
        [0.3, 0.32, 0],
        [0.62, 0.2, -1.3],
        [0.78, 0.5, -2.4],
      ]
        .map(([gx, gy, delay]) =>
          sprite(
            'crystal-cave-glint',
            size * gx,
            size * gy,
            size * 0.12,
            size * 0.12,
            '-10 -10 20 20',
            GLINT,
            { '--d': '3.600s', '--delay': `${delay}s` }
          )
        )
        .join('')
  );
}

/** One long crystal, floating and turning a little, `size` px high. */
export function floatingCrystal(size, gem = 'rose', seed = 5) {
  const { rgb } = GEMS[gem];
  /** Both halves of it, points up and down, plain or lit. */
  const draw = (lit) => {
    const half = crystal(seeded(seed), size * 0.3, size * 0.5, gem, lit).replaceAll(
      'url(#crystal-cave-rooted)',
      'none'
    );
    return screen(
      `<g transform="translate(${fx(size / 2)} ${fx(size * 0.5)})">${half}<g transform="translate(0 ${fx(-size * 0.004)}) scale(1 -1)">${half}</g></g>`
    );
  };
  return box(
    size,
    size,
    el('crystal-cave-aura', {
      left: `${fx(size * 0.05)}px`,
      top: `${fx(size * 0.05)}px`,
      width: `${fx(size * 0.9)}px`,
      height: `${fx(size * 0.9)}px`,
      background: `radial-gradient(closest-side, rgba(${rgb}, .55), rgba(${rgb}, .16) 55%, transparent)`,
      '--d': '3s',
    }) +
      el(
        'crystal-cave-hover crystal-cave-full',
        {},
        draw(false) + el('crystal-cave-shine crystal-cave-full', { '--d': '2.200s' }, draw(true))
      ) +
      sprite(
        'crystal-cave-glint',
        size * 0.5,
        size * 0.16,
        size * 0.15,
        size * 0.15,
        '-10 -10 20 20',
        GLINT,
        { '--d': '3.400s' }
      )
  );
}

/** A geode cut open, sparkling, `size` px across. */
export function cutGeode(size, gem = 'amethyst', seed = 3) {
  const r = seeded(seed);
  let sparks = '';
  for (let i = 0; i < 6; i++) {
    const a = r() * Math.PI * 2;
    const q = size * between(r, 0.08, 0.28);
    const s = size * between(r, 0.08, 0.14);
    sparks += sprite(
      'crystal-cave-glint',
      size * 0.5 + Math.cos(a) * q - s / 2,
      size * 0.48 + Math.sin(a) * q * 0.8 - s / 2,
      s,
      s,
      '-10 -10 20 20',
      GLINT,
      timing(r, 2.2, 4)
    );
  }
  return box(
    size,
    size,
    screen(
      `<defs>${cavePaint()}</defs><ellipse cx="${fx(size * 0.5)}" cy="${fx(size * 0.88)}" rx="${fx(size * 0.4)}" ry="${fx(size * 0.05)}" style="fill:#050815;fill-opacity:.6"/>${put(geode(r, gem), size * 0.5, size * 0.48, size * 0.0094)}`
    ) + sparks
  );
}

/** An axolotl swimming in its pool, filling a box of `w` x `h` px. */
export function axolotl(w, h, seed = 8) {
  const r = seeded(seed);
  const m = Math.min(w, h);
  const s = m * 0.72;
  let bubbles = '';
  for (let i = 0; i < 5; i++) {
    const b = m * between(r, 0.025, 0.06);
    bubbles += el('crystal-cave-bubble', {
      left: `${fx(w * between(r, 0.1, 0.9))}px`,
      top: `${fx(h)}px`,
      width: `${fx(b)}px`,
      height: `${fx(b)}px`,
      '--up': `${fx(-h * 1.1)}px`,
      ...timing(r, 5, 9),
    });
  }
  let weeds = '';
  for (let i = 0; i < Math.round((w / m) * 9); i++) {
    const [x, tall, lean] = [w * r(), h * between(r, 0.1, 0.3), m * between(r, -0.05, 0.05)];
    weeds += `M${fx(x)} ${fx(h)}q${fx(lean)} ${fx(-tall * 0.5)} 0 ${fx(-tall)}`;
  }
  return box(
    w,
    h,
    el('crystal-cave-full', { background: 'linear-gradient(#3a8fbd, #1c4c80 55%, #0e2148)' }) +
      screen(
        `<path d="M${fx(w * 0.2)} 0H${fx(w * 0.34)}L${fx(w * 0.24)} ${fx(h)}H${fx(w * 0.02)}ZM${fx(w * 0.62)} 0H${fx(w * 0.7)}L${fx(w * 0.66)} ${fx(h)}H${fx(w * 0.5)}Z" style="fill:#d6f3ff;fill-opacity:.1"/><path d="${weeds}" style="fill:none;stroke:#1f7a86;stroke-width:${fx(m * 0.018)};stroke-linecap:round"/>`
      ) +
      bubbles +
      el(
        'crystal-cave-swim',
        {
          left: `${fx(w / 2 - s / 2)}px`,
          top: `${fx(h * 0.5 - s * 0.21)}px`,
          width: `${fx(s)}px`,
          height: `${fx((s * 40) / 96)}px`,
        },
        `<svg viewBox="0 0 96 40">${AXOLOTL}</svg>`
      ),
    'crystal-cave-cut'
  );
}

/** Bats asleep under a rocky roof, filling a box of `w` x `h` px. */
export function sleepingBats(w, h, seed = 4) {
  const r = seeded(seed);
  const m = Math.min(w, h);
  const roof = h * 0.24;
  const n = Math.max(3, Math.round(w / (m * 0.16)));
  const edge = Array.from({ length: n + 1 }, (_, i) => [
    (w * 1.04 * i) / n - w * 0.02,
    roof + m * between(r, -0.03, 0.03),
  ]);
  const list = [];
  for (let x = m * 0.06; x < w; x += m * between(r, 0.16, 0.3))
    list.push(dripstone(r, x, roof - m * 0.02, m * between(r, 0.03, 0.06), m * between(r, 0.08, 0.26)));
  let out = '';
  const many = Math.max(3, Math.round(w / (m * 0.36)));
  for (let i = 0; i < many; i++) {
    const s = m * between(r, 0.21, 0.29);
    const x = (w * (i + 0.5)) / many + m * between(r, -0.05, 0.05);
    out += sprite(
      'crystal-cave-dangle',
      x - s / 2,
      roof - m * 0.03,
      s,
      s * 1.8,
      '-14 0 28 50.400',
      SLEEPING_BAT,
      { '--delay': `${fx(-r() * 4)}s` }
    );
  }
  return box(
    w,
    h,
    el('crystal-cave-full', {
      background: 'radial-gradient(circle at 50% 70%, #3d51a8, #1f2b66 60%, #131a42)',
    }) +
      screen(dripstones(list, [ROCK[2], ROCK[4], ROCK[1]])) +
      out +
      screen(rockEdge(r, edge, [0, -roof * 1.1], 3)),
    'crystal-cave-cut'
  );
}

/** Glow-worms on the roof of a cave, their threads hanging, filling a box of `w` x `h` px. */
export function glowWormRoof(w, h, seed = 12) {
  const r = seeded(seed);
  const m = Math.min(w, h);
  const roof = h * 0.2;
  const n = Math.max(3, Math.round(w / (m * 0.17)));
  const edge = Array.from({ length: n + 1 }, (_, i) => [
    (w * 1.04 * i) / n - w * 0.02,
    roof + m * between(r, -0.04, 0.04),
  ]);
  // in three lots, each brightening and dimming in its own time
  const lots = [0, 1, 2].map(() => glowWorms(r, 0, w * 0.98, roof + m * 0.03, h * 0.6, m * 2.6));
  return box(
    w,
    h,
    el('crystal-cave-full', { background: 'linear-gradient(#0c1130, #17205a)' }) +
      screen(rockEdge(r, edge, [0, -roof * 1.2], 3)) +
      lots
        .map(([threads, lights], i) =>
          el(
            'crystal-cave-worms crystal-cave-full',
            { 'animation-delay': `${-i * 2.3}s` },
            screen(
              `<path d="${threads}" style="stroke:#8fe3ff;stroke-opacity:.42;stroke-width:${fx(m * 0.006)};stroke-linecap:round"/><path d="${lights}" style="fill:none;stroke:#7fdcff;stroke-opacity:.3;stroke-width:${fx(m * 0.03)}"/><path d="${lights}" style="fill:#e3fbff"/>`
            )
          )
        )
        .join(''),
    'crystal-cave-cut'
  );
}

/** Water dripping off a stalactite onto the stone growing under it, filling a box of `w` x `h` px. */
export function drippingStone(w, h, seed = 6) {
  const r = seeded(seed);
  const m = Math.min(w, h);
  const x = w * 0.5;
  // [how far across, how wide, how long (up from the floor below 0)] each, further back
  const behind = [];
  for (let i = 0; i < Math.round((w / m) * 7); i++) {
    const at = w * r();
    if (Math.abs(at - x) < m * 0.2) continue;
    behind.push(
      i % 2
        ? dripstone(r, at, 0, m * between(r, 0.06, 0.1), h * between(r, 0.14, 0.34))
        : dripstone(r, at, h, m * between(r, 0.08, 0.13), -h * between(r, 0.1, 0.22))
    );
  }
  const ring = m * 0.36;
  return box(
    w,
    h,
    screen(
      dripstones(behind, ['#26316b', '#3a4890', '#1c2555']) +
        dripstones(
          [dripstone(r, x, 0, m * 0.19, h * 0.44), dripstone(r, x, h, m * 0.27, -h * 0.28)],
          ['#3a478f', '#6374c4', '#27326e']
        )
    ) +
      el('crystal-cave-drop crystal-cave-drip', {
        left: `${fx(x)}px`,
        top: `${fx(h * 0.44)}px`,
        width: `${fx(m * 0.03)}px`,
        height: `${fx(m * 0.045)}px`,
        '--fall': `${fx(h * 0.26)}px`,
        '--d': '2.600s',
      }) +
      el('crystal-cave-ripple', {
        left: `${fx(x - ring / 2)}px`,
        top: `${fx(h * 0.73 - ring * 0.12)}px`,
        width: `${fx(ring)}px`,
        height: `${fx(ring * 0.24)}px`,
        '--d': '2.600s',
      }),
    'crystal-cave-cut'
  );
}

/** The deep of the cave: pillars of dripstone and a shaft of daylight, filling a box of `w` x `h` px. */
export function deepCave(w, h, seed = 9) {
  const r = seeded(seed);
  const m = Math.min(w, h);
  const [roof, floor] = [h * 0.12, h * 0.84];
  let rocks = '';
  for (const [shade, side, ring, up, q] of [
    ['#22306a', '#2f4086', '#1c2859', 0.34, 0.05],
    ['#182250', '#23306b', '#131b42', 0.26, 0.07],
  ]) {
    const list = [];
    for (let x = m * between(r, 0, 0.1); x < w; x += m * between(r, 0.13, 0.26)) {
      if (Math.abs(x - w * 0.55) < m * 0.18) continue; // (clear of the light)
      const wide = m * q * between(r, 0.7, 1.3);
      if (r() < 0.2) {
        const waist = h * between(r, 0.42, 0.56);
        list.push(
          dripstone(r, x, 0, wide * 1.6, waist * 1.25),
          dripstone(r, x, h, wide * 1.8, (waist - h) * 1.25)
        );
      } else
        list.push(
          dripstone(r, x, roof * 0.5, wide, h * up * between(r, 0.4, 1.1)),
          dripstone(r, x + m * between(r, -0.06, 0.06), h, wide * 1.2, -h * up * between(r, 0.6, 1.1))
        );
    }
    rocks += dripstones(list, [shade, side, ring]);
  }
  const n = Math.max(4, Math.round(w / (m * 0.16)));
  /** An uneven line of points across it at y. */
  const edge = (y) =>
    Array.from({ length: n + 1 }, (_, i) => [(w * 1.04 * i) / n - w * 0.02, y + m * between(r, -0.03, 0.03)]);
  const x = w * 0.55;
  return box(
    w,
    h,
    el('crystal-cave-full', {
      background: 'radial-gradient(ellipse 60% 60% at 52% 48%, #3d52ab, #1f2b66 55%, #0f1632)',
    }) +
      screen(
        `${rocks}${rockEdge(r, edge(roof), [0, -roof * 1.2], 2)}${rockEdge(r, edge(floor), [0, (h - floor) * 1.2], 3)}`
      ) +
      el(
        'crystal-cave-day crystal-cave-full',
        {},
        screen(
          `<defs>${lin('crystal-cave-down', [
            [0, '#dff1ff', 0.6],
            [0.4, '#b9dcff', 0.28],
            [1, '#a9d0ff', 0],
          ])}</defs>${[
            [1, 0.4],
            [0.6, 0.5],
          ]
            .map(
              ([f, o]) =>
                `<path d="M${fx(x - m * 0.07 * f)} 0H${fx(x + m * 0.09 * f)}L${fx(x + m * 0.3 * f)} ${fx(floor)}H${fx(x - m * 0.24 * f)}Z" style="fill:url(#crystal-cave-down);fill-opacity:${o}"/>`
            )
            .join('')}`
        )
      ),
    'crystal-cave-cut'
  );
}

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

// A four-pointed glint, in a box from -10 to 10.
const GLINT =
  '<path d="M0 -10C1 -2.5 2.5 -1 10 0C2.5 1 1 2.5 0 10C-1 2.5 -2.5 1 -10 0C-2.5 -1 -1 -2.5 0 -10Z" style="fill:#fff"/>';

// The crystals' colours. tone: their shaded face, their middle face, their lit
// face and their point; lit: the same with light passing through them; rgb:
// "r, g, b" for their glow.
const GEMS = {
  amethyst: {
    tone: ['#43298f', '#7450d6', '#ab8cff', '#e0d2ff'],
    lit: ['#7348e6', '#a37dff', '#d3bfff', '#ffffff'],
    rgb: '160, 120, 255',
  },
  aqua: {
    tone: ['#125f82', '#2ba5c9', '#7fdcf2', '#d5f8ff'],
    lit: ['#1f97c4', '#55d3f2', '#b4f2ff', '#ffffff'],
    rgb: '90, 210, 240',
  },
  rose: {
    tone: ['#8c2a66', '#d6589f', '#ff97cb', '#ffdcee'],
    lit: ['#d0479a', '#ff83c4', '#ffc3e2', '#ffffff'],
    rgb: '255, 130, 190',
  },
  citrine: {
    tone: ['#a5630f', '#e69f2a', '#ffd061', '#fff0bf'],
    lit: ['#e39320', '#ffc453', '#ffe69a', '#ffffff'],
    rgb: '255, 200, 90',
  },
};

// The cave's rock, from the darkest of its faces to the ones that catch most light.
const ROCK = ['#070a18', '#0a0f22', '#0f1630', '#151e40', '#1d2851', '#283566'];

/** The gradients the cave is painted with. */
const cavePaint = () =>
  lin('crystal-cave-pool', [
    [0, '#2f7fae'],
    [0.4, '#1c4c80'],
    [1, '#0e2148'],
  ]) +
  lin('crystal-cave-daylight', [
    [0, '#f2faff'],
    [0.5, '#c5dfff', 0.75],
    [1, '#9cc4f5', 0],
  ]) +
  // (a crystal's foot, lost in the shadow of the rock it grows from)
  lin(
    'crystal-cave-rooted',
    [
      [0, '#0a0f22', 0.85],
      [0.42, '#0a0f22', 0],
    ],
    [0, 1, 0, 0]
  ) +
  Object.entries(GEMS)
    .map(
      ([name, { rgb }]) =>
        `<radialGradient id="crystal-cave-light-${name}"><stop offset="0" stop-color="rgb(${rgb})" stop-opacity=".55"/><stop offset=".5" stop-color="rgb(${rgb})" stop-opacity=".18"/><stop offset="1" stop-color="rgb(${rgb})" stop-opacity="0"/></radialGradient>`
    )
    .join('');

/** One crystal standing on (0, 0), w wide and h long: a six-sided column, three of its faces showing, coming to a point. lit: with light passing through it. Needs cavePaint. */
function crystal(r, w, h, gem, lit) {
  const [dark, mid, light, tip] = GEMS[gem][lit ? 'lit' : 'tone'];
  const [xl, x1, x2, xr] = [-w / 2, -w * between(r, 0.1, 0.2), w * between(r, 0.16, 0.26), w / 2];
  const ax = w * between(r, -0.1, 0.14);
  // where the point begins, on each edge of the column
  const [sl, s1, s2, sr] = [0.74, 0.7, 0.72, 0.78].map((f) => h * (f + between(r, -0.015, 0.015)));
  /** One face of the column, from xa to xb in the colour `c`, and above it the slanting face that runs up to the point, in `top`. */
  const face = (xa, ya, xb, yb, c, top) =>
    `<path d="M${fx(xa)} 0V${fx(-ya)}L${fx(xb)} ${fx(-yb)}V0Z" style="fill:${c}"/><path d="M${fx(xa)} ${fx(-ya)}L${fx(ax)} ${fx(-h)}L${fx(xb)} ${fx(-yb)}Z" style="fill:${top}"/>`;
  // cracks inside it, catching the light
  const at = between(r, 0.3, 0.6) * h;
  const cracks = `M${fx(x1 * 0.8)} ${fx(-at)}L${fx(x2 * 0.7)} ${fx(-at - w * 0.22)}M${fx(x1 * 0.4)} ${fx(-at - w * 0.5)}L${fx(x2 * 0.8)} ${fx(-at - w * 0.62)}M${fx(x2 + (xr - x2) * 0.2)} ${fx(-at + w * 0.3)}L${fx(xr * 0.9)} ${fx(-at + w * 0.12)}`;
  return (
    face(xl, sl, x1, s1, dark, mid) +
    face(x1, s1, x2, s2, mid, light) +
    face(x2, s2, xr, sr, light, tip) +
    `<path d="M${fx(x1 + (x2 - x1) * 0.35)} ${fx(-h * 0.12)}L${fx(x1 + (x2 - x1) * 0.25)} ${fx(-s1 * 0.97)}L${fx(ax * 0.8)} ${fx(-h * 0.93)}L${fx(x1 + (x2 - x1) * 0.62)} ${fx(-s2 * 0.96)}Z" style="fill:${tip};fill-opacity:${lit ? 0.5 : 0.2}"/>` +
    `<path d="${cracks}" style="fill:none;stroke:#fff;stroke-opacity:${lit ? 0.6 : 0.3};stroke-width:${fx(Math.max(0.5, w * 0.02))};stroke-linecap:round"/>` +
    `<path d="M${fx(x2)} ${fx(-h * 0.08)}V${fx(-s2)}L${fx(ax)} ${fx(-h)}M${fx(x1)} ${fx(-h * 0.2)}V${fx(-s1)}L${fx(ax)} ${fx(-h)}" style="fill:none;stroke:#fff;stroke-opacity:.5;stroke-width:${fx(Math.max(0.6, w * 0.026))}"/>` +
    `<path d="M${fx(xl)} 0V${fx(-sl)}L${fx(ax)} ${fx(-h)}L${fx(xr)} ${fx(-sr)}V0Z" style="fill:url(#crystal-cave-rooted)"/>`
  );
}

/** A cluster of crystals growing out of (0, 0): n great ones, the longest h, fanned out, the shorter ones in front of them, and small ones all round their feet. lit: with light in them (the same cluster drawn twice, plain and lit, is what shimmers). */
function crystals(r, n, h, gem, lit = false) {
  const list = [];
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0.5 : i / (n - 1);
    const lean = (t - 0.5) * 2;
    const len = h * (1 - Math.abs(lean) * 0.45) * between(r, 0.72, 1);
    list.push({
      a: lean * between(r, 34, 50) + between(r, -6, 6),
      len,
      w: len * between(r, 0.19, 0.27),
      x: lean * h * 0.17,
    });
  }
  for (let i = 0; i < 7; i++) {
    const lean = (i / 6 - 0.5) * 2;
    const len = h * between(r, 0.16, 0.3);
    list.push({
      a: lean * between(r, 36, 56),
      len,
      w: len * between(r, 0.26, 0.34),
      x: lean * h * 0.25 + between(r, -0.02, 0.02) * h,
    });
  }
  return list
    .sort((p, q) => q.len - p.len)
    .map(
      (c) =>
        `<g transform="translate(${fx(c.x)} ${fx(h * 0.03)}) rotate(${fx(c.a)})">${crystal(r, c.w, c.len, gem, lit)}</g>`
    )
    .join('');
}

/** The room a cluster takes up about its root, `h` long and turned by `turn` degrees: [left, top, width, height]. */
function clusterBox({ h, turn }) {
  const a = (turn * Math.PI) / 180;
  const [c, s] = [Math.cos(a), Math.sin(a)];
  // (the corners of its box standing upright, each turned)
  const at = [
    [-0.8, -1.05],
    [0.8, -1.05],
    [0.8, 0.12],
    [-0.8, 0.12],
  ].map(([x, y]) => [(x * c - y * s) * h, (x * s + y * c) * h]);
  const [xs, ys] = [at.map((p) => p[0]), at.map((p) => p[1])];
  const [x, y] = [Math.min(...xs), Math.min(...ys)];
  return [x, y, Math.max(...xs) - x, Math.max(...ys) - y];
}

/** A boulder about (x, y), w to each side and h up and down, its top faces lit by something above it. gem: in that crystal's colour (or none). */
function boulder(r, x, y, w, h, gem) {
  const n = 7;
  const rim = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + between(r, -0.25, 0.25);
    const q = between(r, 0.84, 1.06);
    rim.push([x + Math.cos(a) * w * q, y + Math.sin(a) * h * q]);
  }
  const mid = [x + w * between(r, -0.2, 0.2), y - h * between(r, 0.1, 0.34)];
  let out = '';
  rim.forEach((p, i) => {
    const next = rim[(i + 1) % n];
    const up = (mid[1] - (p[1] + next[1]) / 2) / h; // (how much it faces up: from about -1 to 1)
    const k = Math.max(0, Math.min(5, Math.round(2.2 + up * 2.6 + between(r, -0.6, 0.6))));
    const c = gem && k > 2 ? mix(ROCK[k], GEMS[gem].tone[0], (k - 2) * 0.2) : ROCK[k];
    out += `<path d="M${fx(p[0])} ${fx(p[1])}L${fx(next[0])} ${fx(next[1])}L${fx(mid[0])} ${fx(mid[1])}Z" style="fill:${c};stroke:${c};stroke-width:.6;stroke-linejoin:round"/>`;
  });
  return out;
}

/**
 * The edge of the cave's near rock, in faces: `edge` is a line of points along
 * it, and the rock goes back from there by `way` ([x, y] in px), darker and
 * darker, in `rows` rows of faces.
 */
function rockEdge(r, edge, [wx, wy], rows) {
  const lots = ROCK.map(() => '');
  const size = Math.hypot(wx, wy) / rows;
  const grid = edge.map(([x, y], i) =>
    Array.from({ length: rows + 1 }, (_, k) => {
      const loose = k ? size * 0.3 : 0; // (the edge itself stays where it is)
      const end = i === 0 || i === edge.length - 1 ? 0 : 1;
      return [
        x + (wx * k) / rows + between(r, -loose, loose) * end,
        y + (wy * k) / rows + between(r, -loose, loose) * end,
      ];
    })
  );
  /** One face, `tone` from 0 (darkest) to 5. */
  const face = (pts, tone) =>
    (lots[Math.max(0, Math.min(5, Math.round(tone)))] +=
      `M${pts.map((p) => p.map(fx).join(' ')).join('L')}Z`);
  for (let i = 0; i + 1 < grid.length; i++)
    for (let k = 0; k < rows; k++) {
      const [a, b, c, d] = [grid[i][k], grid[i + 1][k], grid[i + 1][k + 1], grid[i][k + 1]];
      const tone = 3.9 - (k * 3.6) / rows;
      const flip = r() < 0.5;
      face(flip ? [a, b, c] : [a, b, d], tone + between(r, -0.8, 1.1));
      face(flip ? [a, c, d] : [b, c, d], tone + between(r, -1.7, 0.2));
    }
  return lots
    .map((d, i) =>
      d
        ? `<path d="${d}" style="fill:${ROCK[i]};stroke:${ROCK[i]};stroke-width:.8;stroke-linejoin:round"/>`
        : ''
    )
    .join('');
}

/** Stone built up drop by drop: hanging from (x, y) `h` long, or standing there (h below 0), w to each side. Returns path data: [the whole of it, its lit side, rings round it]. */
function dripstone(r, x, y, w, h) {
  const tip = x + w * between(r, -0.12, 0.12);
  const [a, b] = [between(r, 0.24, 0.36), between(r, 0.24, 0.36)];
  const body = `M${fx(x - w)} ${fx(y)}C${fx(x - w * a)} ${fx(y + h * 0.16)} ${fx(tip - w * 0.2)} ${fx(y + h * 0.6)} ${fx(tip)} ${fx(y + h)}C${fx(tip + w * 0.2)} ${fx(y + h * 0.6)} ${fx(x + w * b)} ${fx(y + h * 0.16)} ${fx(x + w)} ${fx(y)}Z`;
  const side = `M${fx(x + w * 0.3)} ${fx(y)}C${fx(x + w * 0.06)} ${fx(y + h * 0.2)} ${fx(tip)} ${fx(y + h * 0.6)} ${fx(tip)} ${fx(y + h)}C${fx(tip + w * 0.2)} ${fx(y + h * 0.6)} ${fx(x + w * b)} ${fx(y + h * 0.16)} ${fx(x + w)} ${fx(y)}Z`;
  let bands = '';
  // (how far down each is, and how wide the stone is there)
  for (const [t, f] of [
    [0.143, 0.58],
    [0.257, 0.42],
    [0.41, 0.28],
    [0.58, 0.17],
  ])
    bands += `M${fx(x - w * f)} ${fx(y + h * t)}q${fx(w * f)} ${fx(w * 0.18 * Math.sign(h))} ${fx(w * f * 2)} 0`;
  return [body, side, bands];
}

/** Several dripstones as an SVG, in three colours: the stone, its lit side, and the rings. */
const dripstones = (list, [stone, side, rings]) => {
  /** One of the three, from all of them. */
  const all = (k) => list.map((d) => d[k]).join('');
  return `<path d="${all(0)}" style="fill:${stone}"/><path d="${all(1)}" style="fill:${side}"/><path d="${all(2)}" style="fill:none;stroke:${rings};stroke-width:1"/>`;
};

/** A round stone cut open, crystals lining it, 100 x 84 about (0, 0). Needs cavePaint. */
function geode(r, gem) {
  const [dark, mid, light, tip] = GEMS[gem].tone;
  let inside = '';
  // rows of crystal points, from the edge in, all pointing at the middle
  for (const [q, n, len, w] of [
    [35, 22, 12, 5],
    [27, 17, 11, 5],
    [18, 11, 10, 5],
  ])
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + between(r, -0.08, 0.08);
      const [c, s] = [Math.cos(a), Math.sin(a)];
      const [x, y] = [c * q, s * q * 0.8];
      const [tx, ty] = [c * (q - len * between(r, 0.8, 1.2)), s * (q - len) * 0.8];
      const [nx, ny] = [-s * w, c * w * 0.8];
      const lit = s > 0.1 ? [mid, light] : [dark, mid];
      inside += `<path d="M${fx(x - nx)} ${fx(y - ny)}L${fx(tx)} ${fx(ty)}L${fx(x)} ${fx(y)}Z" style="fill:${lit[0]}"/><path d="M${fx(x)} ${fx(y)}L${fx(tx)} ${fx(ty)}L${fx(x + nx)} ${fx(y + ny)}Z" style="fill:${lit[1]}"/>`;
    }
  return (
    '<path d="M-50 2C-51-20-34-39-8-42C20-44 47-27 50-3C52 21 34 40 6 42C-24 44-48 27-50 2Z" style="fill:#2a315c"/><path d="M-50 2C-51-20-34-39-8-42C6-43 20-40 31-33C6-38-22-30-33-10C-42 7-39 24-28 36C-41 29-49 17-50 2Z" style="fill:#3b447a"/><path d="M50-3C52 21 34 40 6 42C-7 43-19 40-29 35C-4 40 24 34 37 15C45 3 45-10 39-24C46-18 49-11 50-3Z" style="fill:#171c3c"/>' +
    '<path d="M-41 1C-42-17-27-32-6-34C17-36 39-22 41-2C42 18 27 33 5 34C-20 36-40 21-41 1Z" style="fill:#e9e4ff"/><path d="M-38 1C-39-15-25-30-5-31C15-33 36-20 38-2C39 16 25 30 5 31C-18 33-37 19-38 1Z" style="fill:' +
    mix(light, '#ffffff', 0.35) +
    '"/><ellipse rx="36" ry="29.500" style="fill:' +
    mix(dark, '#100a2c', 0.35) +
    '"/>' +
    `${inside}<circle r="16" style="fill:url(#crystal-cave-light-${gem})"/><path d="M-20-12L-17-7L-12-6L-17-4L-20 1L-22-4L-27-6L-22-7ZM17 8L19 12L23 13L19 14L17 18L15 14L11 13L15 12Z" style="fill:${tip}"/>`
  );
}

/** An axolotl swimming left, 96 x 40. */
const AXOLOTL =
  // the fin along its back and tail, and its far legs
  '<path d="M36 12C48 6 62 5 76 9C84 11 90 15 96 21C88 25 78 27 66 26C54 24 44 19 36 12Z" style="fill:#ffd9e6;fill-opacity:.6"/><path d="M38 25L32 34L36 35L43 27ZM56 25L53 33L57 34L61 26Z" style="fill:#d97a9f"/>' +
  // its body, tapering off to its tail, and its near legs
  '<path d="M14 17C22 9 38 9 52 12C66 15 80 18 93 21C80 23 68 26 56 27C40 29 24 30 14 26Z" style="fill:#ffb3cb"/><path d="M16 26C28 28 42 26 56 23C70 21 82 20 93 21C80 23 68 26 56 27C40 29 24 31 16 26Z" style="fill:#f28fb2"/><path d="M29 27L21 36L25 38L35 29ZM49 27L45 36L49 38L55 28Z" style="fill:#ffa6c2"/>' +
  // its gills: three feathers on each side
  '<path d="M22 12C24 5 29 1 35-1M25 14C31 8 37 6 43 6M25 21C32 20 38 21 43 24" style="fill:none;stroke:#ff6f9f;stroke-width:3;stroke-linecap:round"/><path d="M26 6L24 2M29 3L28-1M32 1L33 5M31 9L30 5M35 7L35 3M38 6L39 10M32 20L33 16M36 21L37 25M39 22L41 18" style="stroke:#ff9abb;stroke-width:1.300;stroke-linecap:round"/>' +
  // its head: a wide smile
  '<path d="M2 19C2 11 9 7 17 8C25 9 29 14 28 20C27 27 20 31 13 30C6 29 2 25 2 19Z" style="fill:#ffc4d7"/><circle cx="9" cy="15.500" r="1.800" style="fill:#3a1f33"/><circle cx="19" cy="14.500" r="1.800" style="fill:#3a1f33"/><circle cx="9.500" cy="15" r=".6" style="fill:#fff"/><circle cx="19.500" cy="14" r=".6" style="fill:#fff"/><path d="M5.500 21C9 25 18 25 22.500 20" style="fill:none;stroke:#c4577f;stroke-width:1.200;stroke-linecap:round"/><ellipse cx="6.500" cy="19.500" rx="1.800" ry="1.100" style="fill:#ff8fb0;fill-opacity:.7"/><ellipse cx="22" cy="18" rx="1.800" ry="1.100" style="fill:#ff8fb0;fill-opacity:.7"/>';

/** A bat asleep, hanging from (0, 0), 26 x 49, wrapped in its wings. */
const SLEEPING_BAT =
  '<path d="M-3.500 0V5M3.500 0V5" style="stroke:#3a3468;stroke-width:2.200;stroke-linecap:round"/>' +
  // its ears, its head, and its sleepy face
  '<path d="M-6.500 39L-10.500 49L-1.500 44.500ZM6.500 39L10.500 49L1.500 44.500Z" style="fill:#4a4282"/><path d="M-6 41L-9 47L-3.500 44.500ZM6 41L9 47L3.500 44.500Z" style="fill:#a08fd6"/>' +
  '<path d="M-7.500 32C-8.500 38-6.500 43-3.500 44.500C-1 45.700 1 45.700 3.500 44.500C6.500 43 8.500 38 7.500 32C4 29-4 29-7.500 32Z" style="fill:#6a5fae"/><path d="M-5 38.500q1.500-1.600 3 0M2 38.500q1.500-1.600 3 0" style="fill:none;stroke:#1a1638;stroke-width:1.100;stroke-linecap:round"/><ellipse cy="41.200" rx="1.300" ry="1" style="fill:#1a1638"/>' +
  // its wings, folded round it like an umbrella
  '<path d="M2 3C10 3 14 13 12.500 23C11.500 30 7 34 2 35.500H-2C-7 34-11.500 30-12.500 23C-14 13-10 3-2 3Z" style="fill:#352f62"/><path d="M-1 3C-10 3-14 13-12.500 23C-11.500 30-6 35.500 1 35.500C-3 26-3 12 2 3Z" style="fill:#4a4282"/><path d="M-2 4C-8 10-10.500 18-9.500 28M0 4C-5 12-6.500 23-4.500 33.500M4 4.500C8 11 10 19 9 29" style="fill:none;stroke:#7d72c0;stroke-width:.9;stroke-linecap:round"/>';

/** The threads glow-worms hang from the roof to catch their dinner, across `w` px from x: [threads, lights] as path data. */
function glowWorms(r, x, w, y, long, M) {
  let threads = '';
  let lights = '';
  for (let i = Math.round((w / M) * 34); i > 0; i--) {
    const [tx, ty] = [x + r() * w, y + M * between(r, -0.02, 0.05)];
    const len = long * between(r, 0.25, 1);
    threads += `M${fx(tx)} ${fx(ty)}v${fx(len)}`;
    lights += oval(tx, ty, M * 0.0035, M * 0.0035);
    for (let k = 1; k < 4; k++) if (r() < 0.6) threads += `M${fx(tx)} ${fx(ty + (len * k) / 4)}h.01`;
  }
  return [threads, lights];
}

/** Where each cluster of crystals grows in a cave W x H: { x, y, n: how many great ones, h: how long, gem, turn: which way up }, with `floor` where the floor begins and `roof` how far down the roof comes. */
function gemPlaces(W, H, M, wide, floor, roof) {
  return wide
    ? [
        { x: W * 0.15, y: floor + M * 0.07, n: 7, h: M * 0.46, gem: 'amethyst', turn: 7 },
        { x: M * 0.03, y: H * 0.36, n: 4, h: M * 0.24, gem: 'aqua', turn: 104 },
        { x: W * 0.31, y: roof + M * 0.02, n: 5, h: M * 0.27, gem: 'rose', turn: 182 },
        { x: W * 0.74, y: roof + M * 0.015, n: 5, h: M * 0.27, gem: 'amethyst', turn: 176 },
        { x: W - M * 0.02, y: H * 0.38, n: 4, h: M * 0.24, gem: 'citrine', turn: -100 },
        { x: W * 0.85, y: floor + M * 0.08, n: 7, h: M * 0.43, gem: 'aqua', turn: -7 },
        { x: W * 0.64, y: floor + M * 0.035, n: 4, h: M * 0.17, gem: 'citrine', turn: 6 },
        { x: W * 0.31, y: floor + M * 0.04, n: 4, h: M * 0.19, gem: 'rose', turn: -8 },
      ]
    : [
        { x: W * 0.14, y: floor + M * 0.07, n: 7, h: M * 0.47, gem: 'amethyst', turn: 9 },
        { x: M * 0.035, y: H * 0.45, n: 4, h: M * 0.25, gem: 'aqua', turn: 84 },
        { x: W * 0.24, y: roof + M * 0.02, n: 5, h: M * 0.29, gem: 'rose', turn: 182 },
        { x: W * 0.8, y: roof + M * 0.02, n: 5, h: M * 0.27, gem: 'amethyst', turn: 175 },
        { x: W - M * 0.03, y: H * 0.355, n: 4, h: M * 0.23, gem: 'rose', turn: -84 },
        { x: W * 0.88, y: floor + M * 0.08, n: 6, h: M * 0.42, gem: 'aqua', turn: -10 },
        { x: W * 0.57, y: floor + M * 0.03, n: 3, h: M * 0.15, gem: 'citrine', turn: 4 },
      ];
}

/** Random numbers of its own for cluster `i`, always the same ones: it is drawn three times (plain, lit, and in the water), and they have to match. */
const gemNumbers = (i) => seeded(1000 + i * 77);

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
/** An absolutely positioned element with CSS variables for its animation. */
function el(cls, vars, inner = '') {
  const style = Object.entries(vars)
    .map(([k, v]) => `${k}:${v}`)
    .join(';');
  return `<div class="${cls}" style="${style}">${inner}</div>`;
}
/** Timing variables: duration (s) and a negative delay so elements start out of step. */
function timing(rand, min, max) {
  const d = min + rand() * (max - min);
  return { '--d': `${fx(d)}s`, '--delay': `${fx(-rand() * d)}s` };
}
/** A random number from a to b. */
const between = (r, a, b) => a + r() * (b - a);
/** An angle for CSS: 12.345 -> "12.35deg". */
const deg = (d) => `${fx(d)}deg`;
/** An SVG as big as the scene, drawn in its pixels. */
const screen = (inner, cls = 'crystal-cave-full') =>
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
    `crystal-cave-cluster ${cls}`,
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
/** A soft round dot of colour, for `cluster`: bright in the middle, gone at the edge. */
const dot = (core, rgb, a = 0.8) =>
  `radial-gradient(closest-side, ${core}, rgba(${rgb}, ${a}) 62%, transparent)`;
/** Two colours ('#rrggbb') mixed: t = 0 is all a, 1 all b. */
function mix(a, b, t) {
  const A = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const B = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `#${A.map((v, i) =>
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
 * A colour gradient for <defs>, down the shape unless `way` says otherwise
 * ([x1, y1, x2, y2] in parts of the shape). stops: [offset 0-1, colour,
 * opacity (1 if left out)].
 */
const lin = (id, stops, [x1, y1, x2, y2] = [0, 0, 0, 1]) =>
  `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${gradientStops(stops)}</linearGradient>`;
/** The stops of a gradient: [offset, colour, opacity] each. */
const gradientStops = (stops) =>
  stops
    .map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}"${a < 1 ? ` stop-opacity="${a}"` : ''}/>`)
    .join('');
/** An SVG that shows nothing itself: it holds the gradients (and clip paths) a design's other pictures use. */
const defs = (inner) => `<svg style="position:absolute;width:0;height:0"><defs>${inner}</defs></svg>`;
/** A strip (as `strip`) that moves or fades: an element no bigger than the strip itself. */
function band(W, H, cls, vars, inner, top, bottom = H) {
  const y = Math.max(0, Math.floor(top));
  const h = Math.ceil(bottom) - y;
  return sprite(cls, 0, y, W, h, `0 ${y} ${fx(W)} ${h}`, inner, vars);
}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="crystal-cave ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'radial-gradient(circle, #2a3a80, #0d1330)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'amethyst', name: { en: 'Amethyst', es: 'Amatista' }, draw: (s) => crystalCluster(s, 'amethyst') },
  {
    id: 'cave',
    name: { en: 'Deep cave', es: 'Cueva profunda' },
    fills: true,
    wide: true,
    draw: (w, h) => deepCave(w, h),
  },
  { id: 'geode', name: { en: 'Geode', es: 'Geoda' }, draw: (s) => cutGeode(s) },
  { id: 'axolotl', name: { en: 'Axolotl', es: 'Ajolote' }, fills: true, draw: (w, h) => axolotl(w, h) },
  { id: 'aqua', name: { en: 'Aquamarine', es: 'Aguamarina' }, draw: (s) => crystalCluster(s, 'aqua', 11) },
  {
    id: 'bats',
    name: { en: 'Sleeping bats', es: 'Murciélagos dormidos' },
    fills: true,
    draw: (w, h) => sleepingBats(w, h),
  },
  {
    id: 'crystal',
    name: { en: 'Floating crystal', es: 'Cristal flotante' },
    draw: (s) => floatingCrystal(s),
  },
  {
    id: 'worms',
    name: { en: 'Glow-worms', es: 'Gusanos de luz' },
    fills: true,
    draw: (w, h) => glowWormRoof(w, h),
  },
  { id: 'citrine', name: { en: 'Citrine', es: 'Citrino' }, draw: (s) => crystalCluster(s, 'citrine', 15) },
  {
    id: 'drip',
    name: { en: 'Dripping stone', es: 'Piedra que gotea' },
    fills: true,
    draw: (w, h) => drippingStone(w, h),
  },
  { id: 'rose', name: { en: 'Rose quartz', es: 'Cuarzo rosa' }, draw: (s) => crystalCluster(s, 'rose', 19) },
];
