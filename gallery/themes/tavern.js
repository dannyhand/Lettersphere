/*! Tavern, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// An inn on a snowy night: a fire in a stone hearth, mugs on the long table, a
// cat asleep on the rug, candles, barrels, and snow falling past the window.
// It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and tavern.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="tavern.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, sleepingCat } from './tavern.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = sleepingCat(240); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, sleepingCat, hearth, foamingMug, cheers,
// snowyWindow, fireworks, chandelier, lute, barrels, shipInABottle,
// mountedFish, sing, candleInABottle, dice, roll, breadAndCheese, larder,
// innShelves, stoneWall.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(92), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="tavern tavern-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * A tavern on a snowy night: a stone hearth with its fire lit, the cat asleep
 * on the rug, mugs on the long table in front, and the window over the snow.
 */
function drawScene(r, W, H) {
  const p = tavernPlan(W, H);
  const { M, wide, cx, hw, fy, ow, mantel, beam } = p;
  const things = tavernThings(p);
  const { art: table, things: onTable, flame, ...laid } = tavernTable(r, p);
  // the candles on the mantel: [x, how tall]
  const mw = hw * 1.1;
  const candles = [
    [cx - mw * 0.44, M * 0.075],
    [cx - mw * 0.385, M * 0.05],
    [cx + mw * 0.44, M * 0.066],
  ];
  const lights = [
    [cx, fy - M * 0.08, M * 0.95, 0.95],
    [cx, fy + M * 0.05, M * 0.6, 0.6],
    ...candles.map(([x]) => [x, mantel - M * 0.09, M * 0.3, 0.5]),
    [...flame, M * 0.35, 0.6],
  ];
  if (wide) for (const side of [-1, 1]) lights.push([cx + side * M * 0.3, beam + M * 0.11, M * 0.42, 0.6]);
  else lights.push([cx, beam + M * 0.16, M * 0.78, 0.62]);
  if (things.pane)
    lights.push([things.pane[0] + things.pane[2] * 62, things.pane[1] + things.pane[2] * 80, M * 0.26, 0.5]);
  // (the fish clear of what's on the mantel, however low the ceiling)
  const fish = [
    cx - M * (wide ? 0.115 : 0.16),
    wide ? beam + M * 0.03 : Math.min(beam + (mantel - beam) * 0.6, mantel - M * 0.25),
    (M * (wide ? 0.23 : 0.32)) / 128,
  ];
  const mantelpiece =
    ON_MANTEL.map(([g, at, tall, units]) => put(g, cx + mw * at, mantel + 1, (M * tall) / units)).join('') +
    candles
      .map(
        ([x, tall]) =>
          oval(x, mantel, M * 0.018, '#59636c', M * 0.005) +
          put(wax(8, (tall * 8) / (M * 0.019)), x, mantel, (M * 0.019) / 8)
      )
      .join('') +
    put(FISH, ...fish);
  let h =
    defs(PAINT) +
    screen(
      tavernWall(r, p) +
        tavernFloor(r, p) +
        tavernHearth(r, p) +
        (things.pane
          ? put(
              WINTER,
              things.pane[0] + 12 * things.pane[2],
              things.pane[1] + 12 * things.pane[2],
              things.pane[2]
            )
          : '') +
        things.art +
        mantelpiece +
        gloom('tavernDark', W, H, '#120704', 0.8, lights)
    );
  // snow falling past the window, behind its panes and curtains
  if (things.pane) {
    const [x, y, k] = things.pane;
    h += el(
      'tavern-pane',
      {
        left: `${fx(x + 12 * k)}px`,
        top: `${fx(y + 12 * k)}px`,
        width: `${fx(100 * k)}px`,
        height: `${fx(124 * k)}px`,
      },
      snowSheet(r, 100 * k, 124 * k, 9, k * 0.75, 0.75, 9) +
        snowSheet(r, 100 * k, 124 * k, 6, k * 1.25, 0.95, 6)
    );
    h += sprite('tavern-still', x - 12 * k, y, 148 * k, 162 * k, '-12 0 148 162', WINDOW_FRAME);
  }
  // the fire, and its light on the room
  h += el('tavern-firelight', {
    left: `${fx(cx - M * 0.72)}px`,
    top: `${fx(fy - M * 0.6)}px`,
    width: `${fx(M * 1.44)}px`,
    height: `${fx(M * 0.95)}px`,
  });
  h += hearthFire(r, cx, fy - M * 0.004, ow * 0.76, M);
  h += candles.map(([x, tall]) => candleLight(r, x, mantel - tall - M * 0.009, (M * 0.026) / 15)).join('');
  // where all the flames are, for the win: [x, y, how large they flare up]
  const flames = candles.map(([x, tall]) => [x, mantel - tall - M * 0.02, M * 0.13]);
  flames.push([flame[0], flame[1] - M * 0.013, M * 0.14]);
  if (wide) {
    const k = (M * 0.15) / 62;
    for (const x of [cx - M * 0.3, cx + M * 0.3]) {
      h += hung(r, x, beam - 2, [20, 20, 60], k, TAVERN_LAMP, [], { turn: 1.4, secs: 6 });
      flames.push([x, beam - 2 + 36 * k, M * 0.17]);
    }
  } else if (mantel - beam > M * 0.5) {
    const k = (M * 0.54) / 200;
    const [g, lit] = cartwheel();
    h += hung(r, cx, beam - 2, [104, 104, 118], k, g, lit);
    for (const [x, y] of lit) flames.push([cx + x * k, beam - 2 + (y - 7) * k, M * 0.13]);
  }
  // the cat on the rug, breathing
  const cw = M * 0.27;
  const cat = [cx - M * (wide ? -0.03 : 0.06), fy + (p.table[0] - fy) * 0.9 - cw * 0.5, cw, cw * 0.51];
  h += sprite('tavern-breathe', ...cat, '0 0 120 61', CAT) + AISLE;
  h += stays(strip(W, H, table, flame[1])) + onTable + candleLight(r, ...flame, (M * 0.03) / 15);
  flames.sort((a, b) => a[0] - b[0]);
  layout.tavern = { ...p, laid, pane: things.pane, song: things.song, fish, flames, cat };
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The mugs on the
 * table jump up and clink, one more comes sliding along to join them, and the
 * dice come down on two twenties. The fire roars, every candle flares up,
 * fireworks go off outside, there's music, and the cat wakes to see what the
 * noise is.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.tavern-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 2);
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
  // The win's pieces come in lots, as some go behind things in the scene. These
  // are the places of the first ones; what's left goes on top of it all.
  const places = ['.tavern-pane', '.tavern-aisle', '.tavern-aisle ~ .tavern-aisle'];
  const layers = drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight).map((lot, i) => {
    // (one lot, in a layer of its own at its place)
    const layer = document.createElement('div');
    layer.className = 'tavern-win';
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
 * The win: the tavern has a party of its own. The mugs on the table jump up and clink, one more comes
 * sliding along to join them, and the dice come down on two twenties (what was on the table already moves
 * by tavern.css: see tavernTable). The fire roars, every candle flares up, fireworks go
 * off outside the window, there's music, and the cat wakes to see what the noise is.
 */
function drawWin(r, W, H) {
  const p = layout.tavern;
  if (!p) return '';
  const { M, cx, fy, ow, laid, pane, flames, cat } = p;
  // the fire's light swells, and flames leap up
  let room = el('tavern-blaze', {
    left: `${fx(cx - M * 0.85)}px`,
    top: `${fx(fy - M * 1.0)}px`,
    width: `${fx(M * 1.7)}px`,
    height: `${fx(M * 1.35)}px`,
  });
  const y = fy - M * 0.004;
  const w = ow * 0.76;
  const high = w * 1.1;
  // (in two lots, the ones in front a moment later: [shape, dx, width, height, tilt, colour, how long
  // it takes to flicker], as in hearthFire)
  [
    [
      [1, -0.26, 0.4, 0.72, -5, '#e2491c', 1.1],
      [2, 0.27, 0.42, 0.8, 5, '#e2491c', 1.05],
      [0, -0.06, 0.5, 1.02, -2, '#f0641f', 1.2],
    ],
    [
      [2, 0.1, 0.4, 0.82, 3, '#ff8a2e', 0.95],
      [1, -0.14, 0.32, 0.6, -3, '#ffb13f', 0.85],
      [0, 0.04, 0.28, 0.48, 1, '#ffe08a', 0.8],
    ],
  ].forEach((lot, i) => {
    room += el(
      'tavern-roar',
      {
        left: `${fx(cx - w / 2)}px`,
        top: `${fx(y - w * 0.06 - high)}px`,
        width: `${fx(w)}px`,
        height: `${fx(high)}px`,
        '--t': `${i * 0.25}s`,
      },
      lot
        .map(([shape, dx, fw, fh, ...look]) =>
          tongue(shape, w * (0.5 + dx), high, fw * w, fh * w, ...look, -look[2] * 0.3)
        )
        .join('')
    );
  });
  // the cat wakes, and looks from one pair of mugs to the other
  const [left, top, width, height] = cat.map((n) => `${fx(n)}px`);
  room += el(
    'tavern-awake',
    { left, top, width, height },
    `<svg viewBox="0 0 120 61">${CAT_AWAKE}</svg><svg class="tavern-looks" viewBox="0 0 120 61">${CAT_EYES}</svg>`
  );
  // embers stream up out of the fire, in front of everything
  let h = '';
  for (let i = 0; i < 8; i++) {
    const bits = [];
    for (let j = 0; j < 16; j++) {
      const [bx, by] = go(0, 0, r() * 360, M * 0.17 * Math.sqrt(r()));
      bits.push([
        bx,
        by * 1.3,
        M * between(r, 0.009, j % 4 ? 0.016 : 0.027),
        dot(pick(r, ['#fff6d8', '#ffe29a', '#ffc25e']), '255, 150, 60', 0.8),
      ]);
    }
    const side = i % 2 ? 1 : -1;
    h += cluster('tavern-ember', cx + between(r, -0.18, 0.18) * w, y - w * 0.4, bits, {
      '--t': `${i * 0.25}s`,
      '--rise': `${fx(-(y - w * 0.4) * between(r, 0.82, 1.08))}px`,
      '--x': `${fx(side * Math.min(W * 0.4, M * 0.62) * between(r, 0.15, 1))}px`,
      '--dx': `${fx(side * M * between(r, 0.03, 0.08))}px`,
    });
  }
  // the candles flare up, one after another from the left; and a glint on the dice, when both show a 20
  const glints = flames.map(([gx, gy, q], i) => [
    gx,
    gy,
    q,
    1 + Math.floor((i / flames.length) * 5) * 0.25,
    1,
  ]);
  glints.push([...laid.dice, M * 0.1, 2.75, 0.5]);
  for (const [gx, gy, q, t, d] of glints) {
    h += sprite('tavern-glint', gx - q / 2, gy - q / 2, q, q, '-20 -20 40 40', GLINT, {
      '--t': `${t}s`,
      '--d': `${d}s`,
    });
  }
  h += splashes(r, p) + tavernMusic(r, p);
  // (each lot in its place: see tavern in ROOM_WINS)
  return [pane ? fireworksOutside(r, pane[2]) : '', room, guestMug(p), h];
}

// ---------------- one thing at a time ----------------

/** A cat curled up asleep, `size` px across, breathing. Now and then it opens its eyes. */
export function sleepingCat(size) {
  const w = size * 0.94;
  const [x, y] = [size * 0.03, size * 0.7 - w * 0.5];
  return painted(
    size,
    size,
    sprite('tavern-breathe', x, y, w, w * 0.51, '0 0 120 61', CAT) +
      sprite('tavern-breathe tavern-peeks', x, y, w, w * 0.51, '0 0 120 61', CAT_AWAKE + CAT_EYES)
  );
}

/** A fire on its irons, `size` px across. */
export const hearth = (size) =>
  painted(size, size, hearthFire(seeded(4), size / 2, size * 0.9, size * 0.8, size));

/** A foaming mug, `size` px tall. `kind` is what it's made of: 'oak', 'pewter' or 'clay'. */
export const foamingMug = (size, kind = 'oak') =>
  painted(
    size,
    size,
    `<svg class="tavern-whole" viewBox="-9 -24 90 90">${oval(27, 60.5, 33, '#1a0c05', 3, 0.45)}${MUGS[kind]}${put(FOAM, 1, 2, 1)}</svg>`
  );

/** Two mugs that jump up and clink by themselves, over and over, in a box of `w` x `h` px. */
export function cheers(w, h) {
  const r = seeded(8);
  const k = Math.min(w / 180, h / 186); // (px to a unit: a mug is 60 tall)
  const [x, foot, up, q] = [w / 2, h / 2 + 72 * k, 52 * k, 54 * k];
  const rims = foot - up - 54 * k;
  // [what it's made of, where it stands, and on which side the other one is]
  const mugs = [
    ['clay', x + 33 * k, -1],
    ['oak', x - 33 * k, 1],
  ];
  return painted(
    w,
    h,
    el('tavern-firelight', {
      left: `${fx(x - k * 130)}px`,
      top: `${fx(foot - k * 170)}px`,
      width: `${fx(k * 260)}px`,
      height: `${fx(k * 220)}px`,
    }) +
      screen(mugs.map(([, mx]) => oval(mx, foot, 28 * k, '#1a0c05', 4 * k, 0.4)).join('')) +
      mugs
        .map(([kind, mx, m]) => mugOf(kind, mx, foot, 60 * k, m, { '--up': `${fx(up)}px` }, 'tavern-jump'))
        .join('') +
      sprite('tavern-foam', x - q * 0.6, rims - q * 0.85, q * 1.2, q, '-60 -85 120 100', splashCrown(r)) +
      sprite('tavern-drops', x - q, rims - q, q * 2, q * 2, '-100 -100 200 200', splashDrops(r, 26, 96), {
        '--fall': `${fx(q * 1.5)}px`,
      }),
    'tavern-cut'
  );
}

/** A leaded window with the snow coming down outside, `size` px tall. (`fireworks` lets some off out there.) */
export function snowyWindow(size) {
  const r = seeded(5);
  const k = (size * 0.96) / 162;
  const [x, y] = [size / 2 - 62 * k, size * 0.02];
  return painted(
    size,
    size,
    `<div class="tavern-pane" style="left:${fx(x + 12 * k)}px;top:${fx(y + 12 * k)}px;width:${fx(100 * k)}px;height:${fx(124 * k)}px"><svg class="tavern-whole" viewBox="0 0 100 124">${WINTER}</svg>${snowSheet(r, 100 * k, 124 * k, 9, k * 0.75, 0.75, 9)}${snowSheet(r, 100 * k, 124 * k, 6, k * 1.25, 0.95, 6)}</div>` +
      sprite('tavern-still', x - 12 * k, y, 148 * k, 162 * k, '-12 0 148 162', WINDOW_FRAME)
  );
}

/** Fireworks in the sky outside the window, for four seconds: place is the element it was put in. */
export function fireworks(place) {
  const pane = place.querySelector('.tavern-pane');
  if (pane) party(place, fireworksOutside(anyhow(), pane.clientWidth / 100), '.tavern-pane');
}

/** A chandelier made from a cart wheel, `size` px across, its candles lit. */
export function chandelier(size) {
  const [wheel, flames] = cartwheel();
  return painted(
    size,
    size,
    hung(seeded(3), size / 2, size * 0.14, [104, 104, 118], (size * 0.98) / 208, wheel, flames, {
      turn: 1.6,
      secs: 5,
    })
  );
}

/** A lute, `size` px tall, swinging a little on its nail. */
export const lute = (size) =>
  painted(
    size,
    size,
    hung(seeded(6), size / 2, size * 0.02, [34, 34, 178], (size * 0.96) / 178, put(LUTE, -31, 0, 1), [], {
      turn: 2.4,
      secs: 4,
    })
  );

/** Three barrels, `size` px across, one of them dripping. */
export const barrels = (size) =>
  painted(
    size,
    size,
    `<svg class="tavern-whole" viewBox="-106 -145 212 212">${oval(0, 50, 104, '#1a0c05', 7, 0.45)}${put(BARREL, -50.5, 0, 1)}${put(BARREL, 50.5, 0, 1)}${put(BARREL, 0, -87.5, 1)}</svg>` +
      '<svg class="tavern-whole tavern-drip" viewBox="-106 -145 212 212"><path d="M0 -58C2.6 -53 4 -51 4 -48.6A4 4 0 0 1 -4 -48.6C-4 -51 -2.6 -53 0 -58Z" style="fill:#f0b24a"/></svg>'
  );

/** A little ship in a bottle, `size` px across. */
export const shipInABottle = (size) =>
  painted(
    size,
    size,
    `<svg class="tavern-whole" viewBox="-32 -46 72 72">${oval(0, 0.4, 28, '#1a0c05', 2, 0.45)}${SHIP}</svg>`
  );

/** The landlord's big fish on its board, hung on a wall of old stones, filling a box of `w` x `h` px. (`sing` makes it sing.) */
export function mountedFish(w, h) {
  const [x, y, k] = fishAt(w, h);
  return painted(
    w,
    h,
    screen(
      masonry(seeded(12), [-6, -4, w + 12, h + 8], Math.min(w, h) * 0.2, HEARTH_STONES, '#2c231c') +
        block(x - 1.5 * k, y + 3 * k, 128 * k, 57 * k, '#140904', 14 * k, 0.5) +
        put(FISH, x, y, k)
    ),
    'tavern-cut'
  );
}
/** The mounted fish sings for four seconds, its head and its tail coming off the board in turn: place is the element it was put in. */
export function sing(place) {
  const one = place.querySelector('.tavern');
  if (!one) return;
  const fish = fishAt(one.clientWidth, one.clientHeight);
  party(place, tavernMusic(anyhow(), { M: 480 * fish[2], wide: true, fish }));
}

/** A candle burning in an old bottle, `size` px tall. */
export function candleInABottle(size) {
  const k = (size * 0.94) / 104;
  const foot = size * 0.96;
  return painted(
    size,
    size,
    `<svg class="tavern-whole" viewBox="0 0 ${fx(size / k)} ${fx(size / k)}">${put(oval(2, 0, 16, '#1a0c05', 2.6, 0.45) + CANDLE_BOTTLE, size / k / 2, foot / k, 1)}</svg>` +
      candleLight(seeded(2), size / 2, foot - 79 * k, k * 1.25)
  );
}

/** Two twenty-sided dice, `size` px across. (`roll` throws them.) */
export function dice(size) {
  const k = size / 61;
  const shade = DICE.map(([x, y]) => oval((x + 18) * k, (y + 42) * k, 14 * k, '#2a1407', 2.8 * k, 0.5)).join(
    ''
  );
  return painted(size, size, screen(shade) + diceAt(16.5 * k, 42 * k, k), 'tavern-low');
}
/** Throw the dice: they come down on two twenties, for a moment. place is the element they were put in. */
export const roll = (place) => party(place);

/** Bread and cheese on a board, `size` px across. */
export const breadAndCheese = (size) =>
  painted(
    size,
    size,
    `<svg class="tavern-whole" viewBox="-62 -78 124 124">${oval(0, 11, 60, '#1a0c05', 6, 0.45)}<path d="M-58 -2H56Q61 -2 61 3V8Q61 11 56 11H-58Q-61 11 -61 8V1Q-61 -2 -58 -2Z" style="fill:#8a5a31"/><path d="M-58 -2H56Q61 -2 61 1H-61Q-61 -2 -58 -2Z" style="fill:#c08a52"/><path d="M-50 5H-14M4 6.6H44M-30 8.4H-4" style="stroke:#5b3820;stroke-width:1.2"/>${put(CROCKERY.loaf, -20, -1, 1.12)}${put(CROCKERY.cheese, 28, 2, 1.02)}</svg>`
  );

/** Onions, herbs, a ham and a pan hung from a beam, `size` px across. */
export function larder(size) {
  const k = size / 118;
  const r = seeded(9);
  const beam = `<path d="M0 ${fx(26 * k)}H${fx(size)}V${fx(42 * k)}H0Z" style="fill:#5f3b1f"/><path d="M0 ${fx(26 * k)}H${fx(size)}V${fx(29.4 * k)}H0Z" style="fill:#8a5a31"/><path d="M${fx(8 * k)} ${fx(35 * k)}h${fx(30 * k)}M${fx(52 * k)} ${fx(37.6 * k)}h${fx(38 * k)}M${fx(74 * k)} ${fx(33 * k)}h${fx(26 * k)}" style="stroke:#3f2612;stroke-width:${fx(1.3 * k)}"/>`;
  const things = ['onions', 'herbs', 'ham', 'pan'].map((n, i) =>
    hung(r, (16 + i * 28.6) * k, 41 * k, [16, 16, 64], k, LARDER[n], [], { turn: 2, secs: 4 + i * 0.7 })
  );
  return painted(size, size, things.join('') + screen(beam));
}

/** Shelves with what an inn keeps on them, across a box of `w` x `h` px. */
export function innShelves(w, h) {
  const n = Math.max(1, Math.round(h / (Math.min(w, h) * (h > w ? 0.36 : 0.52))));
  const step = h / n;
  return painted(
    w,
    h,
    screen(shelves(step * 0.12, step * 0.84, w - step * 0.24, step * 0.98, n)),
    'tavern-cut tavern-plaster'
  );
}

/** A wall of old stones, filling a box of `w` x `h` px. */
export const stoneWall = (w, h) =>
  painted(
    w,
    h,
    screen(masonry(seeded(11), [-6, -4, w + 12, h + 8], Math.min(w, h) * 0.17, HEARTH_STONES, '#2c231c')),
    'tavern-cut'
  );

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

// Gradients the rooms' things share. tavern-round makes a thing look round: laid
// over it, it darkens both edges and leaves a line of light. tavern-ball does that
// for a ball, lit from the upper left. (The colour changes where nothing of it
// shows: a gradient from white straight to black goes through a chalky grey.)
const PAINT =
  lin(
    'tavern-round',
    [
      [0, '#140904', 0.45],
      [0.13, '#140904', 0],
      [0.13, '#fff', 0],
      [0.26, '#fff', 0.24],
      [0.44, '#fff', 0],
      [0.44, '#140904', 0],
      [1, '#140904', 0.56],
    ],
    [0, 0, 1, 0]
  ) +
  rad(
    'tavern-ball',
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
  lin('tavern-frost', [
    [0, '#0f1d40'],
    [0.6, '#345a94'],
    [1, '#7fa0cf'],
  ]) +
  rad('tavern-moonlight', [
    [0, '#dfe9ff', 0.6],
    [1, '#dfe9ff', 0],
  ]) +
  rad(
    'tavern-brickglow',
    [
      [0, '#d9622a'],
      [0.45, '#8a3517'],
      [1, '#1c0f09'],
    ],
    0.5,
    1,
    0.95
  ) +
  lin('tavern-soot', [
    [0, '#0b0503'],
    [0.24, '#0b0503', 0.95],
    [0.6, '#0b0503', 0],
  ]) +
  lin('tavern-foot', [
    [0, '#1a0c05', 0.6],
    [1, '#1a0c05', 0],
  ]) +
  rad('tavern-pool', [
    [0, '#000'],
    [0.35, '#000', 0.75],
    [1, '#000', 0],
  ]) +
  lin('tavern-table', [
    [0, '#7a4c26'],
    [1, '#a56d3a'],
  ]) +
  rad('tavern-bead', [
    [0.55, '#ffd682', 0],
    [0.75, '#ffd682', 0.4],
    [1, '#ffd682', 0.4],
  ]) +
  rad('tavern-star', [
    [0, '#ffffff'],
    [0.3, '#fffdf2'],
    [1, '#ffe3a0'],
  ]) +
  rad('tavern-lamplit', [
    [0, '#fff6d0'],
    [0.6, '#ffc766', 0.8],
    [1, '#c9772a', 0.9],
  ]);

// A mug's foam: a heap of round blobs over the rim of a mug 46 wide, one drip down its side.
const FOAM =
  area(
    'M1 4C-4 2-4-6 2-7C2-13 10-15 14-12C17-18 27-18 30-12C35-16 44-13 44-7C50-6 51 2 46 4C45 5 44 6 43 6V15Q40.5 19 38 15V7Q24 9 10 7Q4 7 1 4Z',
    '#fff3dc'
  ) +
  area('M4 3Q14 6.5 24 6T44 2.5Q45 5 43 6V13Q42.4 9 38 7Q24 9 10 7Q5 6.5 4 3Z', '#e8cfa6') +
  area(ring(12, -6, 3) + ring(27, -9, 3.4) + ring(38, -6, 2.4) + ring(19, -2, 2), '#ffffff', 0.75);

// Mugs, each standing in a 74 x 60 box, its handle at the right: staves of oak
// with iron hoops, pewter, and glazed clay.
const MUGS = {
  oak:
    line('M46 13H56Q66 13 66 24V35Q66 48 53 48H48', '#4a2c18', 8) +
    line('M46 11.5H56Q66.5 12 67 24', '#8a5a36', 2.5) +
    area('M3 0H46L49.5 60H-.5Z', '#8f5f39') +
    line('M10.5 1L8.5 59M18 1L17 59M25 1V59M32 1L33 59M39 1L41 59', '#5b3820', 1.1) +
    area('M2.4 9H46.6L47.2 17H1.9ZM.6 42H48.6L49.1 50H.1Z', '#767f88') +
    area('M2.4 9H46.6L46.8 11H2.3ZM.6 42H48.6L48.8 44H.5Z', '#b9c2c9') +
    area('M3 0H46L49.5 60H-.5Z', 'url(#tavern-round)'),
  pewter:
    line('M45 14C58 8 68 16 66 28C65 40 58 47 48 48', '#59656f', 6.5) +
    line('M47 12C58 8 66 14 65.6 24', '#a9b6bf', 2) +
    area('M4 0H45C44 14 47 22 48.5 32C50 46 47 56 46 60H3C2 56-1 46 .5 32C2 22 5 14 4 0Z', '#8d9aa4') +
    area('M3.8 0H45.2V5H3.8ZM1.2 53H47.8Q47 57 46 60H3Q2 57 1.2 53Z', '#a7b3bc') +
    line('M1.6 26Q24 31 47.4 26M.8 30Q24 35 48.2 30', '#5f6b75', 1.2) +
    area(
      'M4 0H45C44 14 47 22 48.5 32C50 46 47 56 46 60H3C2 56-1 46 .5 32C2 22 5 14 4 0Z',
      'url(#tavern-round)'
    ),
  clay:
    line('M46 12C60 10 68 18 66 30C64 42 56 48 47 49', '#6f3522', 7.5) +
    line('M48 10.6C59 9.6 66 16 65.8 25', '#c98363', 2.2) +
    area('M3 0H46Q49 30 46 60H3Q0 30 3 0Z', '#a85a3c') +
    area('M1.6 18Q24 23 47.4 18L47.7 34Q24 39 1.3 34Z', '#e0c08e') +
    line('M4 28L10 22L16 29.5L22 23L28 30L34 23L40 29L46 22', '#7c3a26', 2) +
    area('M3 0H46L46.3 4H2.7Z', '#c97b57') +
    area('M3 0H46Q49 30 46 60H3Q0 30 3 0Z', 'url(#tavern-round)'),
};

// A barrel lying down, seen end on, 100 across about (0, 0): its staves' ends,
// the hoop, the planks of its lid, and a tap.
const BARREL =
  oval(0, 0, 50, '#5a3820') +
  oval(0, 0, 48, '#7d5230') +
  oval(0, 0, 45.5, '#4b545c') +
  oval(0, 0, 41.5, '#2c1a0f') +
  oval(0, 0, 39.5, '#8d5f38') +
  line('M-13-37V37M0-39.4V39.4M13-37V37M-26-29.6V29.6M26-29.6V29.6', '#5f3c22', 1.5) +
  area('M-38-10H38V-1H-38Z', '#7a4f2d') +
  line('M-38-10H38M-38-1H38', '#573620', 1.2) +
  line('M-30-31Q0-46 30-31', '#c9d1d6', 1.6, 0.55) +
  oval(0, 0, 50, 'url(#tavern-ball)') +
  // the tap: its spout, and the handle across it
  area('M-5 14H5V25H3.5V33H-3.5V25H-5Z', '#c9973f') +
  area('M-5 14H-1.5V25H-1.8V33H-3.5V25H-5Z', '#f0cd7c') +
  area('M-11 8.5Q0 5.5 11 8.5V13Q0 10.5-11 13Z', '#dcae55');

// A barrel standing up, in a 64 x 84 box: it bulges, and three hoops hold it.
const CASK_SIDE = 'M7 6Q32 2 57 6Q66 42 57 80Q32 85 7 80Q-2 42 7 6Z';

const CASK =
  area(CASK_SIDE, '#8a5c36') +
  line('M17 5Q11 42 17 80M27 4Q24 42 27 81M37 4Q40 42 37 81M47 5Q53 42 47 80', '#5b3820', 1.3) +
  area(
    'M4.9 14Q32 19 59.1 14L60.4 22Q32 27 3.6 22ZM2.7 38Q32 43 61.3 38L61.3 46Q32 51 2.7 46ZM3.8 64Q32 69.5 60.2 64L58.9 72Q32 77.5 5.1 72Z',
    '#59636c'
  ) +
  line('M5.3 15.5Q32 20.5 58.7 15.5M2.9 39.5Q32 44.5 61.1 39.5M4.2 65.5Q32 71 59.8 65.5', '#aab5bd', 1.1) +
  area(CASK_SIDE, 'url(#tavern-round)') +
  // its lid
  oval(32, 6, 25, '#6b4427', 4.2) +
  oval(32, 5.6, 22.5, '#a5723f', 3.1) +
  line('M20 3.2V8M32 2.5V8.7M44 3.2V8', '#6b4427', 0.9);

// A lute, hanging by its head: 62 wide, 176 tall.
const LUTE =
  area('M26 34H36L35 84H27Z', '#6a3f22') +
  line('M27 44H35M27 52H35M27 60H35M27 67H35M27 74H35', '#d9b36a', 0.9) +
  // its head, bent back, and the pegs
  area('M25 36L18 10L27 6L37 36Z', '#4e2c17') +
  line('M20 14L12 16M22 21L14 23M24 28L16 30M29 13L38 9M31 20L40 16M33 27L42 23', '#2f1a0d', 2.6) +
  // the bowl, its edge, the carved rose and the bridge
  area('M31 78C46 82 62 104 62 132C62 158 48 174 31 174C14 174 0 158 0 132C0 104 16 82 31 78Z', '#7a4722') +
  area(
    'M31 81C44 85 58.5 106 58.5 132C58.5 156 46 170.5 31 170.5C16 170.5 3.5 156 3.5 132C3.5 106 18 85 31 81Z',
    '#d79a4e'
  ) +
  oval(31, 122, 11, '#5a3216') +
  line(
    ring(31, 122, 8) + ring(31, 122, 4) + 'M31 111V133M20 122H42M23.2 114.2L38.8 129.8M38.8 114.2L23.2 129.8',
    '#c98c43',
    1
  ) +
  line(ring(31, 122, 11), '#8a5426', 1.6) +
  block(17, 152, 28, 4.5, '#5a3216', 1.5) +
  line('M28 36V153M30 36V153M32 36V153M34 36V153', '#fbf0d2', 0.5, 0.85) +
  area(
    'M31 81C44 85 58.5 106 58.5 132C58.5 156 46 170.5 31 170.5C16 170.5 3.5 156 3.5 132C3.5 106 18 85 31 81Z',
    'url(#tavern-ball)'
  );

// The landlord's big fish, on a board: 128 x 56. (Lying to the left.)
const FISH_BODY = 'M9 29C18 17 38 10 62 12C82 13.5 96 20 106 26L106 33C96 38 82 44 62 45C38 46 18 41 9 29Z';

const FISH_BOARD =
  area('M14 0H114Q128 0 128 14V42Q128 56 114 56H14Q0 56 0 42V14Q0 0 14 0Z', '#4a2a17') +
  area('M15 3H113Q125 3 125 15V41Q125 53 113 53H15Q3 53 3 41V15Q3 3 15 3Z', '#7d4f2b') +
  line('M12 12H70M40 8H112M16 48H60M70 50H110M96 44H118', '#5f3a1e', 1, 0.8);

// (its front and its back are apart, as it bends between them, at (80, 28.8), when it sings in a win)
const FISH_SKIN =
  area(FISH_BODY, '#6f8a5c') +
  area('M9 29C18 41 38 46 62 45C82 44 96 38 106 33L106 30C92 34 78 36 60 36C38 36 22 33 9 29Z', '#e2d6a8') +
  area(
    ring(40, 20, 1.5) +
      ring(50, 17.5, 1.3) +
      ring(58, 22, 1.6) +
      ring(68, 18, 1.4) +
      ring(76, 23, 1.5) +
      ring(86, 22, 1.2) +
      ring(47, 25, 1.2) +
      ring(94, 26, 1.1),
    '#3d5138'
  );

const FISH_BACK =
  area('M104 29L121 13Q117 29 121 46ZM80 43Q84 50 92 48L90 40Z', '#5c7450') +
  line('M107 28L118 18M107 29.5H117M107 31L118 41', '#3d5138', 1) +
  FISH_SKIN;

const FISH_FRONT =
  area('M52 13Q62 2 78 8L74 14ZM46 44Q52 53 62 51L60 44Z', '#5c7450') +
  FISH_SKIN +
  // gill, eye, mouth, a fin at its side
  line('M31 16.5Q38 28 30 42', '#4a6040', 1.5) +
  oval(21, 25, 3.3, '#f6e7b0') +
  oval(20.7, 25, 1.7, '#1c1a14') +
  line('M9 29Q14 31.5 19 31', '#4a6040', 1.3) +
  area('M38 30Q48 28 54 34Q46 39 39 35Z', '#54694a');

const FISH = FISH_BOARD + FISH_BACK + FISH_FRONT;

// Notes of music in gold, about 20 tall, the middle of each one's foot at (0, 0): one with a tail, and two joined.
const NOTES = [
  'M-4.6 1.7C-5.6-.7-2.6-3.7.6-3.8C1.6-3.9 2.5-3.6 3.1-3.1V-20.5H4.9C5.4-15.8 11.4-13.8 9.4-6.4C9-10.6 6.8-11.6 4.9-12V-1.4C5 1.4 1.4 3.7-1.4 3.7C-3 3.7-4.2 2.9-4.6 1.7Z',
  'M-10.2 1.9C-11-.4-8.2-3-5.4-3.1C-4.6-3.1-3.9-2.9-3.4-2.5V-17.6L11.4-20.8V-3.6C11.4-1 8.2 1 5.8 1C4.3 1 3.3.3 3-.8C2.2-3 5-5.6 7.8-5.7C8.5-5.7 9.1-5.6 9.6-5.3V-15.1L-1.6-12.7V-.6C-1.6 1.8-4.8 3.7-7.2 3.7C-8.7 3.7-9.8 3-10.2 1.9Z',
].map((d) => line(d, '#5f3513', 3) + area(d, '#ffe3a0'));

// The tavern's cat, curled up asleep: 120 x 60.
const CAT =
  oval(61, 55.5, 57, '#120904', 4.5, 0.4) +
  area('M12 53C4 43 11 26 30 17C48 7 82 3 101 18C117 30 120 46 111 53C104 58 18 58 12 53Z', '#c8762f') +
  line('M50 11.5Q55 20 52 30M64 8.5Q70 18 67 29M79 9Q86 18 84 29M94 14.5Q102 22 101 32', '#99501f', 3.6) +
  // its back leg, drawn up, and the shade along the ground
  area('M72 55C62 42 72 27 89 28C104 29 112 43 107 55Z', '#d6863b') +
  line('M72 54C63 42 72 28.5 88 28.5', '#99501f', 1.6, 0.8) +
  area('M12 53C40 47 84 48 113 48Q114 51 111 53C104 58 18 58 12 53Z', '#8d4718', 0.45) +
  // the tail, brought round to the front, rings on it and a dark tip (a pale
  // one would look like a third paw)
  line('M109 47C113 57 92 57 74 55C60 53.5 52 53 44 54.5', '#c8762f', 8.4) +
  line('M96 52.5L95.2 59M84 52L82.8 59M72 50.8L70.8 58.3', '#99501f', 2.6) +
  line('M53 53.6Q49 53.7 45 54.4', '#99501f', 7.6) +
  // the head on its paws
  area('M12 27L8.5 10.5L22 19ZM34 18.5L46.5 9.5L45 27Z', '#dc8e42') +
  area('M13.8 22.5L11.5 14.5L18.8 19.2ZM37.8 18.4L44 14L43 22Z', '#e9a58a') +
  area(
    'M9.5 36C8.5 25.5 16 18 27.5 18C39 18 46.5 25.5 45.5 36C44.5 46 37 50.5 27.5 50.5C18 50.5 10.5 46 9.5 36Z',
    '#d6863b'
  ) +
  line('M27.5 19V25M21.5 20L22.5 25.5M33.5 20L32.5 25.5M11 33L15 34M44 33L40 34', '#99501f', 2) +
  oval(22.6, 42.4, 6.4, '#fbe6c6', 5) +
  oval(32.4, 42.4, 6.4, '#fbe6c6', 5) +
  line('M15 34.5Q19 38 23 34.5M32 34.5Q36 38 40 34.5', '#4a2410', 1.7) +
  area('M25 38.2H30L27.5 41Z', '#d9756b') +
  line('M27.5 41V43M27.5 43Q25 45.2 22.8 44M27.5 43Q30 45.2 32.2 44', '#7c4a2c', 0.9) +
  line('M18 42L6 40M18 44L7 45.5M37 42L49 40M37 44L48 45.5', '#fff3dc', 0.7, 0.8) +
  oval(20, 53.5, 7.5, '#fbe6c6', 3.8) +
  oval(34, 53.5, 7.5, '#fbe6c6', 3.8);

// A candle's flame, about 11 x 17, its foot at (0, 0).
const LICK =
  area('M0-15C5.5-6 5 1 0 1.5C-5 1-5.5-6 0-15Z', '#ffb347') +
  area('M0-11C3.6-5 3.4 .6 0 1C-3.4 .6-3.6-5 0-11Z', '#ffe08a') +
  area('M0-6.5Q2.2-2 0 .5Q-2.2-2 0-6.5Z', '#fffbe6');

/**
 * A candle standing on (0, 0), `w` wide and `h` tall, wax run down its side. colour: its wax's,
 * between a light side and a dark one.
 */
function wax(w, h, colour = '#f3e4c4') {
  return (
    area(`M${fx(-w / 2)} 0V${fx(-h)}Q0 ${fx(-h - w * 0.28)} ${fx(w / 2)} ${fx(-h)}V0Z`, colour) +
    area(
      `M${fx(-w / 2)} ${fx(-h)}Q0 ${fx(-h - w * 0.28)} ${fx(w / 2)} ${fx(-h)}V${fx(-h * 0.62)}Q${fx(w * 0.36)} ${fx(-h * 0.5)} ${fx(w * 0.22)} ${fx(-h * 0.66)}V${fx(-h * 0.82)}H${fx(-w * 0.16)}V${fx(-h * 0.7)}Q${fx(-w * 0.34)} ${fx(-h * 0.56)} ${fx(-w / 2)} ${fx(-h * 0.72)}Z`,
      '#fffaea'
    ) +
    area(`M${fx(w * 0.2)} 0V${fx(-h)}L${fx(w / 2)} ${fx(-h)}V0Z`, '#b98f5c', 0.45) +
    line(`M0 ${fx(-h - w * 0.1)}V${fx(-h - w * 0.42)}`, '#3a2414', Math.max(0.8, w * 0.12))
  );
}

/**
 * A candle chandelier: an old cart wheel on chains, 200 wide, hung from (0, 0),
 * the wheel 96 below. Returns [the wheel and its candles, where each flame goes].
 */
function cartwheel() {
  const [cy, rx, ry] = [96, 92, 15];
  const spots = [22, 62, 118, 158, 216, 270, 324].map((a) => [
    Math.cos((a * Math.PI) / 180) * rx,
    cy + Math.sin((a * Math.PI) / 180) * ry,
  ]);
  /** One candle in its iron cup, on the rim at (x, y). */
  const stand = ([x, y]) =>
    area(`M${fx(x - 7)} ${fx(y - 6)}H${fx(x + 7)}L${fx(x + 4)} ${fx(y + 1)}H${fx(x - 4)}Z`, '#3a424a') +
    put(wax(7.4, 21), x, y - 6, 1);
  const back = spots.filter(([, y]) => y < cy);
  const front = spots.filter(([, y]) => y >= cy);
  const g =
    // the chains, and the ring they hang from
    line(`M0 8L${fx(-rx * 0.93)} ${cy - 4}M0 8L${fx(rx * 0.93)} ${cy - 4}M0 8V${cy - 14}`, '#2a3036', 2.6) +
    `<path d="M0 8L${fx(-rx * 0.93)} ${cy - 4}M0 8L${fx(rx * 0.93)} ${cy - 4}M0 8V${cy - 14}" style="stroke:#69757f;stroke-width:1.4;stroke-dasharray:4 3"/>` +
    line(ring(0, 5, 5), '#4b545c', 2.6) +
    // the far side of the wheel, its spokes and hub, then the near side
    `<ellipse cx="0" cy="${cy}" rx="${rx}" ry="${ry}" style="stroke:#3b2415;stroke-width:9"/>` +
    back.map(stand).join('') +
    line(
      `M${-rx} ${cy}H${rx}M${fx(-rx * 0.62)} ${fx(cy - ry * 0.78)}L${fx(rx * 0.62)} ${fx(cy + ry * 0.78)}M${fx(rx * 0.62)} ${fx(cy - ry * 0.78)}L${fx(-rx * 0.62)} ${fx(cy + ry * 0.78)}`,
      '#5b3820',
      4.5
    ) +
    oval(0, cy, 13, '#6f4627', 5.5) +
    `<path d="M${-rx} ${cy}A${rx} ${ry} 0 0 0 ${rx} ${cy}" style="stroke:#7d5230;stroke-width:9"/>` +
    `<path d="M${-rx} ${cy - 3}A${rx} ${ry} 0 0 0 ${rx} ${cy - 3}" style="stroke:#b07c4c;stroke-width:1.6;stroke-opacity:.8"/>` +
    `<path d="M${-rx} ${cy + 3.5}A${rx} ${ry} 0 0 0 ${rx} ${cy + 3.5}" style="stroke:#4b545c;stroke-width:2"/>` +
    front.map(stand).join('');
  return [g, spots.map(([x, y]) => [x, y - 6 - 23])];
}

// Things for the shelves, each standing on (0, 0).
const CROCKERY = {
  plate:
    oval(0, -19, 19, '#73808a') +
    oval(0, -19, 17.5, '#9eabb4') +
    oval(0, -19, 11.5, '#7f8c96') +
    oval(0, -19, 10.5, '#aab6be') +
    oval(0, -19, 19, 'url(#tavern-ball)'),
  jug:
    line('M13-40C27-42 27-16 12-14', '#2f5359', 5) +
    area('M-9-48H8L11-40C19-30 20-14 13-3Q11 0 6 0H-8Q-13 0-15-3C-22-14-21-30-13-40Z', '#4f8088') +
    area(
      'M-9-48H8L11-40C14-36 16-32 17-27Q12-33 8-26Q3-20-2-27Q-8-34-12-25Q-16-21-18.5-27C-17.5-32-16-36-13-40Z',
      '#e9dcbd'
    ) +
    area('M-9-48H8L11-40C19-30 20-14 13-3Q11 0 6 0H-8Q-13 0-15-3C-22-14-21-30-13-40Z', 'url(#tavern-round)') +
    oval(-0.5, -48, 8.7, '#23383b', 2),
  bowls:
    area('M-20-24H20Q18-13 8-11H-8Q-18-13-20-24Z', '#b5733f') +
    area('M-18-16H18Q16-6 7-4.5H-7Q-16-6-18-16Z', '#9a5d31') +
    area('M-16-8.5H16Q14 0 6 0H-6Q-14 0-16-8.5Z', '#84492a') +
    area(
      'M-20-24H20Q18-13 8-11H-8Q-18-13-20-24ZM-18-16H18Q16-6 7-4.5H-7Q-16-6-18-16ZM-16-8.5H16Q14 0 6 0H-6Q-14 0-16-8.5Z',
      'url(#tavern-round)'
    ) +
    line('M-20-24H20', '#d99a63', 1.6),
  cheese:
    area('M-28-20Q0-29 28-20V-3Q0 4-28-3Z', '#c98724') +
    area('M-28-20Q0-29 28-20Q0-12-28-20Z', '#f4cf63') +
    area('M-4-16.2L-22-21.7Q-28-20.8-28-20V-3L-4 .4Z', '#b97a1e') +
    area('M-4-16.2L-27-20.5V-3.4L-4 .2Z', '#fbe08a') +
    area(ring(-11, -8, 2.4) + ring(-20, -13, 1.9) + ring(-18, -6, 1.5) + ring(-8.5, -13, 1.3), '#dba93e'),
  loaf:
    area('M-30 0C-36-10-30-24-14-26C-4-28 14-28 22-25C35-21 36-8 30 0Z', '#b86f33') +
    area('M-29-8C-31-17-24-23-13-24.5C-4-26 14-26 21-23.5C28-21 31-14 30-9C14-15-14-15-29-8Z', '#d9944d') +
    line('M-17-22Q-11-17-13-10M-3-24Q3-18 1-11M12-23.5Q18-18 15-11', '#f4cf97', 3.2),
};

// A lantern of iron and glass on its ring, 34 x 62, hung from (0, 0).
const TAVERN_LAMP =
  line('M0 0V7', '#2a3036', 1.6) +
  line('M-8 16C-8 4 8 4 8 16', '#4b545c', 2) +
  area('M-12 22L-6 14H6L12 22Z', '#4b545c') +
  block(-10.5, 22, 21, 30, '#ffcf7a', 1, 0.9) +
  block(-10.5, 22, 21, 30, 'url(#tavern-lamplit)', 1) +
  put(wax(6, 11), 0, 52, 1) +
  put(LICK, 0, 39, 0.9) +
  line('M-10.5 22V52M10.5 22V52M-10.5 37H10.5', '#3a424a', 2) +
  area('M-13 52H13V57H-13ZM-13 21H13V24H-13Z', '#59636c');

// The night outside the tavern's window, 100 x 124: snow on the hills and the
// pines, a cottage with its light on, and the moon.
const WINTER =
  block(0, 0, 100, 124, 'url(#tavern-frost)') +
  oval(61, 31, 28, 'url(#tavern-moonlight)') +
  oval(61, 31, 6.6, '#f3f6ff') +
  area(ring(59, 29.5, 1.4) + ring(63, 33.5, 1) + ring(62.5, 28, 0.8), '#cfdcf5') +
  area(
    ring(14, 14, 0.8) +
      ring(34, 8, 0.6) +
      ring(26, 30, 0.7) +
      ring(48, 20, 0.8) +
      ring(90, 10, 0.7) +
      ring(8, 42, 0.6) +
      ring(46, 42, 0.6) +
      ring(93, 46, 0.7),
    '#e6eeff'
  ) +
  area('M0 76Q18 60 38 72T78 64Q92 60 100 68V124H0Z', '#6f8fc0') +
  area('M0 90Q26 76 54 88T100 82V124H0Z', '#9db8dd') +
  // the cottage: its roof under snow, smoke, one window lit
  area('M55 80L66 71L77 80V95H55Z', '#2b2a3c') +
  area('M51 82L66 69L81 82L78 84L66 74.5L54 84Z', '#e8f0ff') +
  area('M71 68H75V77L71 73.5Z', '#2b2a3c') +
  area('M63 85H69V91H63Z', '#ffd06a') +
  line('M66 85V91M63 88H69', '#2b2a3c', 0.8) +
  line('M73 66Q70 60 74 55T72 45', '#c6d5ee', 2, 0.5) +
  // two pines, snow lying on their boughs
  [
    [20, 106, 1],
    [90, 112, 1.15],
    [37, 101, 0.62],
  ]
    .map(([x, y, k]) =>
      put(
        area('M-2 0H2V-6H-2Z', '#1c1a24') +
          area('M0-52L9-33H5L14-19H8L18-5H-18L-8-19H-14L-5-33H-9Z', '#1f3a4a') +
          area(
            'M0-52L9-33Q5-36 2-33Q-2-37-9-33ZM5-33L14-19Q8-23 4-19Q-2-24-14-19L-5-33Q0-30 5-33ZM8-19L18-5Q10-10 4-5Q-4-11-18-5L-8-19Q0-15 8-19Z',
            '#dfeaff',
            0.92
          ),
        x,
        y,
        k
      )
    )
    .join('') +
  area('M0 108Q30 97 60 106T100 101V124H0Z', '#dbe7fb');

// One of the window's curtains, 34 x 118, hung from (0, 0) at its outer edge and
// tied back; the other is this, mirrored.
const CURTAIN =
  area('M0 0H34C32 26 26 48 10 66C14 82 14 98 12 118H-4C-6 80-6 40 0 0Z', '#9c3a30') +
  line(
    'M7 0C6 24 4 44 1 62M15 0C14 24 10 44 5 64M23 0C21 24 16 46 8 65M30 0C28 24 22 46 9 66M-3 82Q4 84 13 80M-3.5 94Q4 96 13.5 92M-4 106Q4 108 13 104',
    '#c9594a',
    2.2,
    0.75
  ) +
  line('M-1 14Q16 18 33 12M-2.5 28Q14 32 30 26M-3.5 42Q10 46 24 40', '#c9594a', 2.2, 0.75) +
  area('M-5 62Q4 60 13 63L12 70Q4 67-5 69Z', '#e6b45c') +
  line('M22 2C20 28 14 48 6 62', '#5f1d18', 1.6, 0.5);

// The window, 124 x 160, but for the view through it (100 x 124 at (12, 12)):
// snow heaped on the ledge outside, leaded panes, checked curtains, the timber
// round it and a deep sill.
const WINDOW_FRAME =
  // frost creeping in from the corners, and the snow on the ledge
  area('M12 12H50Q26 18 22 40Q18 56 12 60ZM112 12H86Q104 20 104 38Q106 50 112 54Z', '#eaf3ff', 0.3) +
  area('M12 136V126Q24 118 38 123Q54 128 66 121Q84 113 98 122Q106 126 112 123V136Z', '#f4f8ff') +
  area('M12 136V131Q30 124 46 129T80 127T112 129V136Z', '#c4d6f2') +
  // the leads: a lattice of lines 25 apart, each cut off where the glass ends
  line(
    [1, 2, 3, 4, 5, 6, 7, 8]
      .map((i) => {
        const t = i * 25; // where the line down to the left starts: along the top edge, or past it
        const [a, b] = [Math.min(100, t), Math.max(0, t - 124)];
        const u = 224 - t; // (and the one down to the right, its mirror)
        const [c, d] = [Math.max(0, 100 - u), Math.min(100, 224 - u)];
        return `M${12 + a} ${12 + t - a}L${12 + b} ${12 + t - b}M${12 + c} ${12 + u - 100 + c}L${12 + d} ${12 + u - 100 + d}`;
      })
      .join(''),
    '#20242c',
    1.5
  ) +
  put(CURTAIN, 8, 8, 1) +
  put(CURTAIN, 116, 8, -1, 1) +
  // the timber round it, and the post down the middle
  area('M0 0H124V148H0ZM12 12V136H112V12Z', '#6b4427') +
  area('M58.5 12H65.5V136H58.5Z', '#5b3820') +
  line('M59.2 12V136', '#8d5f38', 1) +
  line('M1.5 148V1.5H122.5', '#96653c', 2) +
  line('M12 136V12H112', '#33200f', 1.6) +
  line('M112 12V136H12', '#9b6a40', 1.2) +
  // the sill
  area('M-7 144H131L134 153H-10Z', '#8d5f38') +
  area('M-10 153H134V160H-10Z', '#5b3820') +
  line('M-6.5 144.6H130.5', '#c08a55', 1.4);

// The notice board: 104 x 80, papers pinned to it with little drawings.
const NOTICES =
  block(0, 0, 104, 80, '#4a2a17', 3) +
  block(5, 5, 94, 70, '#a8794a', 1) +
  area(ring(20, 60, 1) + ring(48, 70, 1) + ring(88, 40, 1) + ring(60, 12, 1) + ring(34, 40, 0.8), '#7d5330') +
  line('M2 2H102', '#7d4f2b', 2) +
  // a map, a key, a mug, a star, and one with only writing
  [
    [9, 10, 34, 27, -4, '#f0dcae', 'M5 20Q10 12 15 15T24 8', 'M25 4L30 9M30 4L25 9'],
    [48, 9, 20, 27, 3, '#f7ead0', 'M6 20L13 13', 'M6 6h8M6 24h8'],
    [73, 12, 22, 24, -3, '#e9cf9a', 'M5 7H17M5 11H15M5 15H17M5 19H12', ''],
    [13, 43, 22, 27, 3, '#f7ead0', 'M6 9H14V20H6ZM14 11Q18 11 18 15T14 18', 'M5 8Q8 5 10 7Q13 5 15 8'],
    [42, 42, 30, 25, -2, '#eed6a2', 'M7 7H23M7 11H23M7 15H20M7 19H14', ''],
    [
      77,
      44,
      20,
      25,
      4,
      '#f7ead0',
      'M10 6L11.8 11H17L12.8 14.2L14.3 19.2L10 16.2L5.7 19.2L7.2 14.2L3 11H8.2Z',
      '',
    ],
  ]
    .map(
      ([x, y, w, h, a, c, ink, red]) =>
        `<g transform="translate(${x} ${y}) rotate(${a} ${w / 2} 0)">` +
        area(`M1 1.5H${w + 1}V${h + 1.5}H1Z`, '#3a2010', 0.45) +
        area(`M0 0H${w}V${h - 5}L${w - 5} ${h}H0Z`, c) +
        area(`M${w} ${h - 5}L${w - 5} ${h}V${h - 5}Z`, '#c9a566') +
        line(ink, '#6a4526', 1.3) +
        (red ? line(red, '#b23a2c', 1.5) : '') +
        oval(w / 2, 1.5, 1.9, '#c0392b') +
        oval(w / 2 - 0.5, 1, 0.7, '#f2a497') +
        '</g>'
    )
    .join('');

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
    oval(0, 44, 17, 'url(#tavern-ball)') +
    line('M-12 36Q-8 30 0 29', '#ffd9b0', 1.6, 0.8),
};

// A boot drying, 26 x 40, its toe to the right, standing on y = 40.
const BOOT =
  area('M2 0H15L14 21Q22 23 24.5 31Q25.5 37 23 38H2Q0 20 2 0Z', '#6b4226') +
  area('M15 0L14 21Q22 23 24.5 31Q25.5 37 23 38H14Q17 30 11 24Q10 12 11 0Z', '#4e2d18') +
  area('M1.6 0H15.2L14.8 7Q8 9 1.4 7Z', '#a3714a') +
  area('M1.4 36.5H24.4V40H16L15 38.6H9.5L9 40H1.4Z', '#23140b') +
  line('M8.5 12L13.5 11M8 16.5L13.3 15.5M8 21L13.5 20', '#e0bd8a', 1);

// A little ship in a bottle, on its stand: 66 wide, standing on (0, 0).
const SHIP =
  area('M-20-6H-13L-11 0H-24ZM10-6H17L21 0H8Z', '#5b3820') +
  area('M-27-25H12C19-25 21-20.5 27-20H33V-11H27C21-10.5 19-6 12-6H-27Q-34-15.5-27-25Z', '#a9dbe0', 0.3) +
  area('M-29.5-10.5Q-22-13-14-10.5T2-10.5T18-10L12-6H-27Z', '#3f86a8') +
  area('M-17-12.5H7L3-8.5H-13Z', '#7a4722') +
  line('M-10-12.5V-22.5M-1-12.5V-23.5', '#4e2c17', 0.9) +
  area('M-9.5-22Q-3.5-18-9.5-14ZM-.5-23Q6.5-18-.5-14ZM-10.5-20Q-16-16-14.5-13.5H-10.5Z', '#fdf3dc') +
  line('M-26-22.5H11', '#ffffff', 1.2, 0.7) +
  area('M33-21H38V-10H33Z', '#b98a55');

// The dartboard, 40 round about (0, 0), three darts in it.
const DARTS = (() => {
  /**
   * The board's 20 slices between two circles (q1 and q2 out from the middle), every other one,
   * starting from slice `odd`.
   */
  const slices = (q1, q2, odd) => {
    let d = '';
    for (let i = odd; i < 20; i += 2) {
      const [a, b] = [i * 18 - 9, i * 18 + 9].map((t) => (t * Math.PI) / 180);
      /** The point `q` out from the middle, `t` radians round from the top. */
      const at = (t, q) => `${fx(Math.sin(t) * q)} ${fx(-Math.cos(t) * q)}`;
      d += `M${at(a, q1)}L${at(a, q2)}L${at(b, q2)}L${at(b, q1)}Z`;
    }
    return d;
  };
  return (
    oval(0, 0, 41, '#1d1512') +
    oval(0, 0, 33, '#e8d6ac') +
    area(slices(4, 33, 0), '#2a211c') +
    area(slices(18, 21, 0) + slices(30, 33, 0), '#b23a2c') +
    area(slices(18, 21, 1) + slices(30, 33, 1), '#3f7d4a') +
    oval(0, 0, 5, '#3f7d4a') +
    oval(0, 0, 2.4, '#b23a2c') +
    oval(0, 0, 41, 'url(#tavern-ball)', 41, 0.7) +
    [
      [-3, 2, '#4d8fc4'],
      [9, -16, '#d9a441'],
      [14, 9, '#d9a441'],
    ]
      .map(
        ([x, y, c]) =>
          line(`M${x} ${y}L${x + 9} ${y + 5}`, '#cfd6da', 1.8) +
          area(
            `M${x + 8} ${y + 4.5}L${x + 17} ${y + 5}L${x + 14} ${y + 8}L${x + 14.5} ${y + 12}L${x + 8} ${y + 5.5}Z`,
            c
          )
      )
      .join('')
  );
})();

// A stool, 50 x 44, standing on (0, 0).
const STOOL =
  area('M-12-34H-6L-3 0H-7.5ZM6-34H12L7.5 0H3Z', '#3f2513') +
  area('M-21-36H-14L-19 2H-25ZM14-36H21L25 2H19Z', '#6b4427') +
  line('M-19.5-13H19.5', '#5b3820', 3) +
  oval(0, -37, 25, '#7d5230', 6.5) +
  oval(0, -39.5, 25, '#a87443', 6) +
  line('M-18-40.5H12M-8-37.5H20', '#8a5a34', 1);

/** A bottle of dark glass, `h` tall, standing on (0, 0). */
function wine(h, glass, label) {
  const [w, neck] = [h * 0.27, h * 0.085];
  const d = `M${fx(-neck)} ${-h}H${fx(neck)}V${fx(-h * 0.7)}Q${fx(w / 2)} ${fx(-h * 0.62)} ${fx(w / 2)} ${fx(-h * 0.48)}V0H${fx(-w / 2)}V${fx(-h * 0.48)}Q${fx(-w / 2)} ${fx(-h * 0.62)} ${fx(-neck)} ${fx(-h * 0.7)}Z`;
  return (
    area(d, glass) +
    block(-w / 2, -h * 0.38, w, h * 0.22, label) +
    area(d, 'url(#tavern-round)') +
    block(-neck * 0.8, -h * 1.05, neck * 1.6, h * 0.08, '#b98a55', neck * 0.3)
  );
}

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

/**
 * Stones laid in rows over the box [x, y, w, h], each row about `row` high and
 * no two stones quite alike. `tones`: the colours they come in; `mortar`: what
 * shows between them. The box can be narrower at the top by `lean` px a side.
 */
function masonry(r, [x, y, w, h], row, tones, mortar, lean = 0) {
  const n = Math.max(1, Math.round(h / row));
  const rh = h / n;
  const gap = Math.max(1, rh * 0.07);
  const paths = tones.map(() => '');
  let light = '';
  for (let i = 0; i < n; i++) {
    const top = y + i * rh;
    /** The box's left edge at height `v`. */
    const edge = (v) => x + lean * (1 - (v - y) / h);
    let s = 0;
    const wide = w - lean * 2 * (1 - (i + 0.5) / n);
    while (s < wide - 1) {
      let sw = rh * between(r, 1.05, 2.3);
      if (wide - s - sw < rh * 0.8) sw = wide - s;
      /** A little up or down, so no edge is quite level. */
      const j = () => between(r, -0.05, 0.05) * rh;
      const [a, b] = [edge(top), edge(top + rh)];
      const pts = [
        [a + s + gap, top + gap + j()],
        [a + s + sw - gap, top + gap + j()],
        [b + s + sw - gap, top + rh - gap + j()],
        [b + s + gap, top + rh - gap + j()],
      ];
      paths[Math.floor(r() * tones.length)] += pebble(pts, rh * between(r, 0.18, 0.34));
      light += `M${fx(pts[0][0] + rh * 0.25)} ${fx(pts[0][1] + rh * 0.09)}L${fx(pts[1][0] - rh * 0.3)} ${fx(pts[1][1] + rh * 0.09)}`;
      s += sw;
    }
  }
  return (
    area(`M${fx(x + lean)} ${fx(y)}H${fx(x + w - lean)}L${fx(x + w)} ${fx(y + h)}H${fx(x)}Z`, mortar) +
    paths.map((d, i) => (d ? area(d, tones[i]) : '')).join('') +
    line(light, '#ffe9cc', rh * 0.06, 0.2)
  );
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
    `tavern-tongue ${cls}`,
    {
      left: `${fx(x - w / 2)}px`,
      top: `${fx(y - h)}px`,
      width: `${fx(w)}px`,
      height: `${fx(h)}px`,
      transform: `rotate(${tilt}deg)`,
    },
    el(
      'tavern-flame',
      { '--d': `${d}s`, '--delay': `${delay}s` },
      `<svg viewBox="0 0 40 60" preserveAspectRatio="none"><path d="${FLAMES[shape]}" style="fill:${fill}"/></svg>`
    )
  );

/** A candle's flame and the glow round it, its foot at (x, y); `k`: its size beside LICK. */
function candleLight(r, x, y, k) {
  const s = k * 62;
  return sprite('tavern-candle', x - s / 2, y - s * 0.6, s, s, '-31 -37 62 62', LICK, timing(r, 1.6, 2.6));
}

/** Where the parts of the tavern go, in a window of this shape and size. */
function tavernPlan(W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const cx = W / 2;
  const hw = M * (wide ? 0.66 : 0.8); // the hearth, side to side
  const fy = H * (wide ? 0.77 : 0.865); // where the floor meets the wall
  const [ow, oh, rise] = [hw * 0.58, hw * 0.42, hw * 0.1]; // the fire's opening: its width, its height, how far its top curves up
  const arch = hw * 0.085; // how deep the arch's stones are
  const under = fy - oh - arch - hw * 0.045; // the mantel's underside
  return {
    W,
    H,
    M,
    wide,
    cx,
    hw,
    fy,
    ow,
    oh,
    rise,
    arch,
    under,
    mantel: under - hw * 0.068, // its top, which things stand on
    beam: M * (wide ? 0.085 : 0.1), // the ceiling beam's lower edge
    rail: fy - M * (wide ? 0.25 : 0.33), // the top of the wall's panelling
    left: cx - hw / 2, // the hearth's two sides
    right: cx + hw / 2,
    table: [H * (wide ? 0.885 : 0.94), H * (wide ? 0.95 : 0.973)], // the table top's far edge and near one
  };
}

/**
 * The tavern's wall: old plaster, panelling along its foot, and the beam across the ceiling. (Where
 * everything goes: see tavernPlan.)
 */
function tavernWall(r, { W, M, cx, fy, beam, rail }) {
  // old strokes of the trowel, just showing
  let strokes = '';
  for (let i = 0, n = Math.round((W * fy) / (M * M * 0.07)); i < n; i++) {
    const [x, y, l] = [r() * W, between(r, beam, rail), M * between(r, 0.06, 0.16)];
    strokes += `M${fx(x)} ${fx(y)}q${fx(l / 2)} ${fx(-M * 0.014)} ${fx(l)} 0q${fx(-l / 2)} ${fx(M * 0.008)} ${fx(-l)} 0Z`;
  }
  // the panelling's boards, a groove and a line of light at each join
  const pw = M * 0.062;
  let [grooves, shine] = ['', ''];
  for (let x = cx % pw; x < W + pw; x += pw) {
    grooves += `M${fx(x)} ${fx(rail)}V${fx(fy)}`;
    shine += `M${fx(x + pw * 0.12)} ${fx(rail)}V${fx(fy)}`;
  }
  // the grain of the beam, and the iron straps round it
  let [grain, straps, studs] = ['', '', ''];
  for (let x = -M * 0.1; x < W; x += M * between(r, 0.12, 0.26)) {
    const y = beam * between(r, 0.3, 0.9);
    grain += `M${fx(x)} ${fx(y)}q${fx(M * 0.05)} ${fx(-beam * 0.06)} ${fx(M * 0.1)} 0`;
  }
  for (let x = cx - Math.ceil(cx / (M * 0.36)) * M * 0.36 - M * 0.18; x < W + M * 0.1; x += M * 0.36) {
    straps += `M${fx(x)} 0H${fx(x + M * 0.028)}V${fx(beam)}H${fx(x)}Z`;
    studs += ring(x + M * 0.014, beam * 0.4, M * 0.005) + ring(x + M * 0.014, beam * 0.78, M * 0.005);
  }
  return (
    block(0, 0, W, fy + 2, '#7d5c3e') +
    area(strokes, '#96744f', 0.35) +
    // the panelling, its rail and the skirting board
    block(0, rail, W, fy - rail + 2, '#64401f') +
    line(grooves, '#3a2210', M * 0.0045) +
    line(shine, '#8a5c31', M * 0.0025, 0.8) +
    block(0, fy - M * 0.03, W, M * 0.032, '#4a2d17') +
    block(0, rail - M * 0.014, W, M * 0.026, '#7a5029', M * 0.004) +
    block(0, rail - M * 0.014, W, M * 0.006, '#a87443', M * 0.003) +
    // the beam, and its shadow on the wall
    block(0, beam, W, M * 0.03, '#000', 0, 0.28) +
    block(0, 0, W, beam, '#5f3b1f') +
    block(0, 0, W, beam * 0.22, '#3f2612') +
    line(grain, '#472a14', M * 0.003) +
    block(0, beam - M * 0.007, W, M * 0.007, '#3a210f') +
    line(`M0 ${fx(beam * 0.24)}H${W}`, '#8a5a31', M * 0.0035) +
    area(straps, '#3d444b') +
    area(studs, '#8c98a1')
  );
}

const HEARTH_STONES = ['#75695f', '#857869', '#665b53', '#8f8070', '#7b6e69'];

/**
 * The stone hearth and its chimney, the arch over the fire and the mantel (see tavernPlan for where
 * they go). The fire itself moves: it's put on later.
 */
function tavernHearth(r, { cx, hw, fy, ow, oh, rise, arch, under, mantel, beam, left, M }) {
  const bw = hw * 0.62; // the chimney, side to side
  let art =
    block(cx + bw / 2, beam, M * 0.025, mantel - beam, '#000', 0, 0.2) +
    block(left + hw, under, M * 0.025, fy - under, '#000', 0, 0.2) +
    masonry(r, [cx - bw / 2, beam, bw, mantel - beam + 1], hw * 0.075, HEARTH_STONES, '#2c231c', hw * 0.02) +
    masonry(r, [left, under, hw, fy - under], hw * 0.082, HEARTH_STONES, '#2c231c');
  // the opening: bricks at the back that catch the firelight, soot above
  const a = ow / 2;
  const R = (a * a + rise * rise) / (2 * rise);
  const top = fy - oh; // its highest point
  const mouth = `M${fx(cx - a)} ${fx(fy)}V${fx(top + rise)}A${fx(R)} ${fx(R)} 0 0 1 ${fx(cx + a)} ${fx(top + rise)}V${fx(fy)}Z`;
  const bh = oh * 0.085;
  const b = a * 0.84; // half the back wall: the sides slope in to it
  let bricks = '';
  for (let y = fy - bh * 1.5, i = 0; y > top + rise; y -= bh, i++) {
    bricks += `M${fx(cx - b)} ${fx(y)}H${fx(cx + b)}`;
    for (let x = cx - b + (i % 2 ? bh * 1.2 : 0); x < cx + b; x += bh * 2.4)
      bricks += `M${fx(x)} ${fx(y)}v${fx(bh)}`;
  }
  art +=
    area(mouth, '#1c0f09') +
    block(cx - b, top + rise, b * 2, oh - rise - bh * 0.5, 'url(#tavern-brickglow)') +
    line(bricks, '#1d0d07', Math.max(1, bh * 0.13), 0.85) +
    area(mouth, 'url(#tavern-soot)');
  // the arch, wedge by wedge, and the big stones down its sides
  const cyA = top + R; // the middle of the circle the arch is part of
  const half = (Math.asin(a / R) * 180) / Math.PI;
  const tones = ['', '', ''];
  let shine = '';
  /** A point `q` from the middle of the arch's circle, at `t` degrees. */
  const at = (t, q) => go(cx, cyA, t, q);
  const n = 9;
  for (let i = 0; i < n; i++) {
    const key = i === (n - 1) / 2; // the keystone stands a little proud
    const gap = (half * 2) / n / 22;
    const [t0, t1] = [-half + (i / n) * half * 2 + gap, -half + ((i + 1) / n) * half * 2 - gap];
    const [q0, q1] = [R - hw * 0.004, R + arch * (key ? 1.25 : 1)];
    tones[key ? 2 : i % 2] += pebble([at(t0, q0), at(t0, q1), at(t1, q1), at(t1, q0)], arch * 0.14);
    const [p, s] = [at(t0 + gap * 4, q1 - arch * 0.14), at(t1 - gap * 4, q1 - arch * 0.14)];
    shine += `M${fx(p[0])} ${fx(p[1])}L${fx(s[0])} ${fx(s[1])}`;
  }
  const jh = (oh - rise) / 4;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const [x0, x1] = [cx + side * (a - hw * 0.004), cx + side * (a + arch * (i % 2 ? 1.05 : 1.5))];
      const [y0, y1] = [fy - jh * (i + 1) + jh * 0.05, fy - jh * i - jh * 0.05];
      tones[i % 2] += pebble(
        [
          [x0, y0],
          [x1, y0],
          [x1, y1],
          [x0, y1],
        ],
        arch * 0.15
      );
      shine += `M${fx(Math.min(x0, x1) + arch * 0.15)} ${fx(y0 + jh * 0.13)}H${fx(Math.max(x0, x1) - arch * 0.15)}`;
    }
  }
  art +=
    `<path d="${tones.join('')}" style="fill:#2c231c;stroke:#2c231c;stroke-width:${fx(hw * 0.012)}"/>` +
    area(tones[0], '#968674') +
    area(tones[1], '#a59581') +
    area(tones[2], '#b7a68f') +
    line(shine, '#ffeccd', arch * 0.06, 0.35);
  // the mantel: a thick beam on two stone brackets
  const mw = hw * 1.1;
  const mh = under - mantel;
  for (const side of [-1, 1]) {
    const [x, q] = [cx + side * hw * 0.43, hw * 0.044];
    /** One course of the bracket: from `y0` to `y1` below the mantel, `w0` wide at its top and `w1` at its foot (all in parts of q). */
    const course = (y0, y1, w0, w1) =>
      `M${fx(x - q * w0)} ${fx(under + q * y0)}H${fx(x + q * w0)}L${fx(x + q * w1)} ${fx(under + q * y1)}H${fx(x - q * w1)}Z`;
    art +=
      area(course(0, 2.05, 1.12, 0.62), '#2c231c') +
      area(course(0, 0.55, 1, 1), '#b7a68f') +
      area(course(0.62, 1.25, 0.95, 0.74), '#a59581') +
      area(course(1.32, 1.92, 0.68, 0.5), '#968674');
  }
  /** A line of the wood's grain along the mantel: from `from` to `to` (parts of its length), `down` it. */
  const grain = (from, to, down) => `M${fx(cx + mw * from)} ${fx(mantel + mh * down)}H${fx(cx + mw * to)}`;
  return (
    art +
    block(cx - mw / 2, under, mw, hw * 0.022, '#000', 0, 0.35) +
    block(cx - mw / 2, mantel, mw, mh, '#6b4224', mh * 0.12) +
    block(cx - mw / 2, mantel, mw, mh * 0.3, '#94602f', mh * 0.12) +
    line(
      grain(-0.46, -0.1, 0.55) + grain(-0.02, 0.36, 0.72) + grain(0.12, 0.47, 0.48),
      '#4a2b14',
      mh * 0.05
    ) +
    area(
      [-0.47, -0.16, 0.16, 0.47].map((t) => ring(cx + mw * t, mantel + mh * 0.62, mh * 0.09)).join(''),
      '#2a2f35'
    )
  );
}

/**
 * The tavern's floor: boards running away from the player, the hearth's stone step and the rug.
 * (Where everything goes: see tavernPlan.)
 */
function tavernFloor(r, { W, H, M, cx, hw, fy, table }) {
  const vy = fy - M * 0.55; // where the boards would meet if they ran on
  const b = M * 0.09; // a board's width at the wall
  const grow = (H - vy) / (fy - vy);
  const boards = ['', '', ''];
  let seams = '';
  for (let i = -Math.ceil(W / 2 / b) - 1; i <= W / 2 / b; i++) {
    const [x0, x1] = [i * b, (i + 1) * b];
    boards[Math.floor(r() * 3)] +=
      `M${fx(cx + x0)} ${fx(fy)}H${fx(cx + x1)}L${fx(cx + x1 * grow)} ${fx(H)}H${fx(cx + x0 * grow)}Z`;
    seams += `M${fx(cx + x0)} ${fx(fy)}L${fx(cx + x0 * grow)} ${fx(H)}`;
    // (one end-to-end join on each)
    const y = fy + (H - fy) * between(r, 0.08, 0.6);
    const t = (y - vy) / (fy - vy);
    seams += `M${fx(cx + x0 * t)} ${fx(y)}H${fx(cx + x1 * t)}`;
  }
  const sw = hw * 0.58; // half the step
  const [s0, s1, s2] = [fy - M * 0.012, fy + M * 0.012, fy + M * 0.032];
  // the rug: rings of braided rag
  const [gx, gy, gw, gh] = [
    cx + M * 0.05,
    (fy + M * 0.032 + table[0]) / 2 + M * 0.004,
    M * 0.37,
    (table[0] - fy) * 0.36,
  ];
  const rings = [
    [1, '#7c2f28'],
    [0.86, '#d9b27a'],
    [0.72, '#2f5d62'],
    [0.58, '#d9b27a'],
    [0.44, '#8e3a2e'],
    [0.28, '#d9b27a'],
    [0.14, '#2f5d62'],
  ];
  return (
    area(boards[0], '#7a4f2c') +
    area(boards[1], '#6f4626') +
    area(boards[2], '#845732') +
    line(seams, '#3a2210', M * 0.0035) +
    block(0, fy, W, M * 0.03, 'url(#tavern-foot)') +
    oval(gx, gy + M * 0.006, gw * 1.02, '#1a0d06', gh * 1.06, 0.45) +
    rings.map(([k, c]) => oval(gx, gy, gw * k, c, gh * k)).join('') +
    rings
      .map(
        ([k]) =>
          `<ellipse cx="${fx(gx)}" cy="${fx(gy)}" rx="${fx(gw * (k - 0.07))}" ry="${fx(gh * (k - 0.07))}" style="stroke:#1a0d06;stroke-opacity:.3;stroke-width:${fx(gh * 0.13)};stroke-dasharray:${fx(M * 0.003)} ${fx(M * 0.011)}"/>`
      )
      .join('') +
    // the stone step in front of the fire
    area(
      `M${fx(cx - sw)} ${fx(s0)}H${fx(cx + sw)}L${fx(cx + sw * 1.03)} ${fx(s1)}H${fx(cx - sw * 1.03)}Z`,
      '#a08f7b'
    ) +
    block(cx - sw * 1.03, s1, sw * 2.06, s2 - s1, '#6a5f54') +
    line(
      [-0.55, -0.1, 0.42]
        .map((t) => `M${fx(cx + sw * t)} ${fx(s0)}L${fx(cx + sw * t * 1.03)} ${fx(s1)}V${fx(s2)}`)
        .join(''),
      '#3f362e',
      M * 0.003
    ) +
    line(`M${fx(cx - sw * 1.03)} ${fx(s1)}H${fx(cx + sw * 1.03)}`, '#c9b79c', M * 0.003)
  );
}

/** A mug (from MUGS) standing on (0, 0), its middle there. */
function mug(kind) {
  return put(MUGS[kind], -26, -60, 1);
}

// What stands on the tavern's shelves: [drawing, how wide it is], a row for each shelf.
const SHELVES = [
  [
    [CROCKERY.plate, 42],
    [wine(47, '#3f6b4a', '#e9dcbd'), 18],
    [CROCKERY.jug, 46],
    [wine(52, '#7a3218', '#d9b36a'), 19],
    [CROCKERY.bowls, 44],
  ],
  [
    [mug('clay'), 60],
    [mug('oak'), 64],
    [mug('pewter'), 62],
    [CROCKERY.plate, 42],
  ],
  [
    [CROCKERY.cheese, 58],
    [wine(50, '#4a5a8a', '#e9dcbd'), 18],
    [CROCKERY.loaf, 66],
    [CROCKERY.jug, 46],
  ],
  [
    [CROCKERY.bowls, 44],
    [wine(44, '#7a3218', '#d9b36a'), 17],
    [wine(52, '#3f6b4a', '#e9dcbd'), 19],
    [mug('clay'), 60],
    [CROCKERY.plate, 42],
  ],
];

/**
 * Shelves, the first one's board at `y` and the next `step` below it, from x
 * and `w` wide, with as many things on each as there's room for.
 */
function shelves(x, y, w, step, n) {
  const k = (step * 0.74) / 60; // (a mug, 60 tall, nearly fills the gap)
  const t = step * 0.1;
  let art = '';
  for (let i = 0; i < n; i++) {
    const by = y + i * step;
    const row = [];
    let used = 0;
    for (const [g, gw] of SHELVES[i % SHELVES.length]) {
      if (used + gw * k > w - step * 0.1) break;
      row.push([g, gw]);
      used += gw * k;
    }
    const gap = (w - used) / (row.length + 1);
    let gx = x + gap;
    art += block(x + t, by - step * 0.74, w - t, step * 0.74, '#000', step * 0.05, 0.14); // (their shade on the wall)
    for (const [g, gw] of row) {
      art += put(g, gx + (gw * k) / 2, by, k);
      gx += gw * k + gap;
    }
    for (const bx of [x + w * 0.12, x + w * 0.88]) {
      art += area(
        `M${fx(bx - t * 0.3)} ${fx(by + t)}H${fx(bx + t * 0.3)}V${fx(by + t * 3)}Q${fx(bx)} ${fx(by + t * 3.6)} ${fx(bx - t * 0.3)} ${fx(by + t * 3)}Z`,
        '#3d444b'
      );
    }
    art +=
      block(x - t * 0.6, by, w + t * 1.2, t, '#8a5a31', t * 0.2) +
      block(x - t * 0.6, by, w + t * 1.2, t * 0.32, '#b98550', t * 0.15) +
      block(x, by + t, w, t * 0.9, '#000', 0, 0.28);
  }
  return art;
}

/**
 * What hangs on the tavern's wall and stands along it, and where its window
 * and candles went: { art, pane: [x, y, scale] of the window, song: where the
 * lute is that plays by itself in a win, on a screen that isn't wide }.
 */
function tavernThings({ M, W, wide, cx, hw, fy, mantel, beam, rail, left, right }) {
  let art = '';
  let pane;
  let song;
  /** Hang things from the beam at x, one after another, `gap` apart. */
  const hang = (names, x, gap) =>
    names.map((n, i) => put(LARDER[n], x + i * gap, beam - M * 0.004, (M * 0.155) / 60)).join('');
  const board = (M * (wide ? 0.27 : 0.205)) / 104; // the notice board's scale
  if (wide) {
    // from the hearth outwards, as far as there's room
    const ww = Math.min(M * 0.3, left - M * 0.09);
    pane = [left - M * 0.055 - ww, rail - (ww / 124) * 160 - M * 0.012, ww / 124];
    const sw = Math.min(M * 0.37, left - M * 0.09);
    art += shelves(right + M * 0.055, beam + M * 0.145, sw, M * 0.135, 3);
    if (left > M * 0.69) {
      art += put(NOTICES, left - M * 0.675, beam + M * 0.19, board);
      art += put(LUTE, right + M * 0.5, beam + M * 0.075, (M * 0.33) / 176);
      art += hang(['onions', 'herbs', 'ham'], left - M * 0.62, M * 0.09);
    }
    if (left > M * 0.84) {
      art += put(DARTS, right + M * 0.79, beam + M * 0.29, (M * 0.09) / 41);
      art += hang(['pan', 'herbs'], right + M * 0.76, M * 0.09);
    }
    // on the floor: barrels, a stool, a cask with a mug on it
    const q = M * 0.088;
    const [bx, by] = [Math.max(q * 1.4, left - M * 0.47), fy + M * 0.02 - q];
    art +=
      oval(bx - q, by + q, q * 2.3, '#000', q * 0.18, 0.3) +
      put(BARREL, bx - q * 2.02, by, q / 50) +
      put(BARREL, bx, by, q / 50) +
      put(BARREL, bx - q * 1.01, by - q * 1.75, q / 50);
    art +=
      oval(left - M * 0.17, fy + M * 0.052, M * 0.075, '#000', M * 0.01, 0.35) +
      put(STOOL, left - M * 0.17, fy + M * 0.05, (M * 0.13) / 50);
    const cw = (M * 0.17) / 64;
    const kx = right + M * 0.12;
    art +=
      oval(kx + cw * 32, fy + M * 0.045, cw * 36, '#000', M * 0.012, 0.35) +
      put(CASK, kx, fy + M * 0.045 - 82 * cw, cw) +
      put(mug('pewter'), kx + cw * 26, fy + M * 0.045 - 77 * cw, (M * 0.075) / 60);
    if (left > M * 0.6) {
      const bx2 = right + M * 0.52;
      art +=
        oval(bx2 + q, by + q, q * 2.3, '#000', q * 0.18, 0.3) +
        put(BARREL, bx2, by, q / 50) +
        put(BARREL, bx2 + q * 2.02, by, q / 50) +
        put(CROCKERY.jug, bx2 + q * 0.1, by - q * 0.97, (M * 0.085) / 48);
    }
  } else {
    // down the two sides of the chimney
    const col = cx - hw * 0.31; // how wide each side is
    const room = mantel - beam;
    const mid = col * 0.47;
    art += hang(['onions', 'herbs'], col * 0.27, M * 0.1) + hang(['ham', 'pan'], W - col * 0.7, M * 0.105);
    let y = beam + M * 0.2;
    const ww = M * 0.19;
    if (room > M * 0.5) {
      pane = [mid - ww / 2, y, ww / 124];
      y += (ww / 124) * 160 + M * 0.085;
    }
    if (room > M * 0.75) {
      art += put(NOTICES, mid - board * 52, y, board);
      y += board * 80 + M * 0.06;
    }
    if (room > M * 1.12) {
      const k = (M * 0.3) / 176;
      art += put(LUTE, mid - M * 0.055, y, k);
      song = [mid - M * 0.055 + 31 * k, y + 118 * k];
    }
    const n = Math.min(5, Math.floor((room - M * 0.32) / (M * 0.135)));
    const sw = col * 0.84;
    if (n > 0) art += shelves(W - col * 0.5 - sw / 2, beam + M * 0.31, sw, M * 0.135, n);
    const dy = beam + M * (0.31 + 0.135 * n + 0.105);
    if (dy + M * 0.17 < mantel) art += put(DARTS, W - col * 0.5, dy, (M * 0.082) / 41);
    // by the hearth: boots drying on its step, and a cask with a jug on it
    const bk = (M * 0.085) / 40;
    art +=
      put(BOOT, cx - hw * 0.578, fy - M * 0.085, bk) +
      put(BOOT, cx - hw * 0.578 + 23 * bk, fy - M * 0.082, bk);
    const cw = (M * 0.17) / 64;
    const kx = W - M * 0.115;
    art +=
      oval(kx + cw * 32, fy + M * 0.036, cw * 36, '#000', M * 0.012, 0.35) +
      put(CASK, kx, fy + M * 0.036 - 82 * cw, cw) +
      put(CROCKERY.jug, kx + cw * 25, fy + M * 0.036 - 76 * cw, (M * 0.085) / 48);
  }
  return { art, pane, song };
}

/** What stands on the mantel: [drawing, where along it (parts of its length, from the middle), size (parts of M, its height), its height in units]. */
const ON_MANTEL = [
  [CROCKERY.plate, -0.28, 0.085, 38],
  [mug('oak'), -0.14, 0.07, 60],
  [SHIP, 0.06, 0.066, 27],
  [wine(48, '#3f6b4a', '#e9dcbd'), 0.24, 0.085, 48],
  [mug('clay'), 0.34, 0.066, 60],
];

/** A mug full to the brim, standing on (0, 0), 60 tall without its foam. */
const full = (kind) => put(MUGS[kind] + put(FOAM, 1, 2, 1), -26, -60, 1);

/**
 * A full mug as a piece of its own, its foot at (x, foot), `tall` px high without its foam. In a win
 * it jumps and clinks with another one: see .tavern-mug in tavern.css. m: which way that
 * one is, 1 (to its right) or -1; its handle is on the other side. vars: more for the CSS, cls: more
 * classes for it.
 */
const mugOf = (kind, x, foot, tall, m, vars, cls = '') => {
  const k = tall / 60;
  return sprite(
    `tavern-mug ${cls}`,
    x - 48 * k,
    foot - 78 * k,
    96 * k,
    80 * k,
    '-48 -78 96 80',
    m > 0 ? put(full(kind), 0, 0, -1, 1) : full(kind),
    { '--m': m, ...vars }
  );
};

/** How far apart two mugs stand for their rims to touch as they lean over. talls: px, both their heights together. */
const armsLength = (talls) => talls * 0.55;

// A place in the tavern for a part of its win. There are two: behind the table, for the fire and the
// cat, and on it, for one more mug that comes sliding along.
const AISLE = '<div class="tavern-aisle"></div>';

/**
 * The long table in front, right across the screen (t0: its far edge, t1: its
 * near one), and what's on it: mugs at both ends, dice, bread and cheese, a
 * candle in a bottle. Returns { art: the table, with the shadows on it; things:
 * what stands on it, which jumps in a win; flame: where the candle burns }, and
 * for the win: { mugs: where they stand; up: how high they jump; guest: one more,
 * to go beside the last; dice: the top of both }.
 */
function tavernTable(r, { W, H, M, table: [t0, t1], wide }) {
  const edge = M * 0.022;
  let grain = '';
  for (let i = 0; i < W / M / 0.09; i++) {
    const [x, y] = [r() * W, between(r, t0 + (t1 - t0) * 0.15, t1 - (t1 - t0) * 0.1)];
    grain += `M${fx(x)} ${fx(y)}h${fx(M * between(r, 0.05, 0.16))}`;
  }
  const seam = t0 + (t1 - t0) * 0.42; // the join between its two planks
  let art =
    block(0, t1 + edge, W, H - t1 - edge + 2, '#23130a') +
    block(0, t1 + edge, W, M * 0.02, '#000', 0, 0.4) +
    block(0, t0, W, t1 - t0 + 1, 'url(#tavern-table)') +
    line(grain, '#6f4522', M * 0.0025, 0.8) +
    line(`M0 ${fx(seam)}H${W}`, '#40240f', M * 0.004) +
    line(`M0 ${fx(t0)}H${W}`, '#d09a5c', M * 0.003, 0.7) +
    block(0, t1, W, edge, '#6a4120') +
    block(0, t1, W, edge * 0.2, '#c98f52');
  /** The shadow of something `tall` px high that stands at (x, y). wideness: how far it goes to each side, in parts of that height. */
  const shade = (x, y, tall, wideness = 0.4) =>
    oval(x + tall * 0.05, y, tall * wideness, '#2a1407', tall * 0.07, 0.5);
  const [far, near] = [t0 + (t1 - t0) * 0.36, t0 + (t1 - t0) * 0.86];
  const m = M * (wide ? 0.13 : 0.135);
  const s = wide ? M * 0.12 : 0; // (in from the sides on a wide screen)
  // the mugs: [what it's made of, where it stands, its foot, how tall it is]
  const mugs = {
    clay: ['clay', s + M * 0.235, far, m * 0.92],
    oak: ['oak', s + M * 0.115, near, m],
    pewter: ['pewter', W - s - M * 0.105, near, m],
  };
  const cheese = [W - s - M * 0.235, near, M * 0.055];
  const loaf = [W - s - M * 0.32, far, M * 0.062];
  for (const [, ...at] of Object.values(mugs)) art += shade(...at);
  art += shade(...cheese, 1) + (W > M * 1.5 ? shade(...loaf, 1) : '');
  // the candle in a bottle, wax run down it (clear of the irons that hold the fire)
  const cx = W / 2 - M * (wide ? 0.19 : 0.155);
  const tall = M * (wide ? 0.13 : 0.1);
  art += shade(cx, far, tall, 0.25) + put(CANDLE_BOTTLE, cx, far, tall / 60);
  // the dice, near the middle (they jump in a win: not in front of the cat's face)
  const d = (M * 0.047) / 20;
  const dx = W / 2 + M * (wide ? -0.07 : 0.08);
  art += DICE.map(([x, y]) => put(oval(x + 1.5, y, 14, '#2a1407', 2.8, 0.5), dx, near, d)).join('');
  // how high the mugs jump in a win
  const up = M * (wide ? 0.25 : 0.2);
  // (--gap: how far to the side each of the first two goes, so that they meet)
  const gap = (mugs.clay[1] - mugs.oak[1] - armsLength(m * 1.92)) / 2;
  const first = { '--up': `${fx(up)}px`, '--gap': `${fx(gap)}px`, '--t': '0s' };
  const second = { '--up': `${fx(up)}px`, '--gap': '0px', '--t': '0.25s' };
  /** Food on the table, `units` tall in its own box and up to 40 to each side. */
  const food = (g, [x, y, high], units) => {
    const k = high / units;
    return sprite('tavern-jolt', x - 40 * k, y - 34 * k, 80 * k, 38 * k, '-40 -34 80 38', g);
  };
  const things =
    mugOf(...mugs.clay, -1, first) +
    (W > M * 1.5 ? food(CROCKERY.loaf, loaf, 28) : '') +
    AISLE +
    mugOf(...mugs.oak, 1, first) +
    mugOf(...mugs.pewter, -1, second) +
    food(CROCKERY.cheese, cheese, 26) +
    diceAt(dx, near, d);
  return {
    art,
    things,
    flame: [cx, far - tall * (79 / 60)],
    mugs,
    up,
    guest: mugOf('clay', 0, 0, m * 0.92, 1, second),
    dice: [dx + 14 * d, near - 20 * d],
  };
}

/**
 * The faces of a twenty-sided die that we see, as it lies on another of them: worked out in three
 * dimensions, once. `from`: how far round it is turned, and from how high we look, in degrees. Each is
 * { corners: on the screen, about its middle, `size` to an edge; front: how squarely it's turned to us
 * (1: we look straight at it); light: how much falls on it, 0 to 1; at: the matrix that lays a number
 * on it, upright, with 1 to an edge }. The first is the one on top.
 */
function twentyFaces(size, [round, high]) {
  const g = (1 + Math.sqrt(5)) / 2;
  /** One corner less another. */
  const less = (a, b) => a.map((v, i) => v - b[i]);
  /** What stands square on two directions. */
  const cross = (a, b) =>
    [0, 1, 2].map((i) => a[(i + 1) % 3] * b[(i + 2) % 3] - a[(i + 2) % 3] * b[(i + 1) % 3]);
  /** How far two directions agree. */
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  /** A direction, 1 long. */
  const unit = (a) => a.map((v) => v / Math.hypot(...a));
  /** Halfway between some corners. */
  const middle = (list) => [0, 1, 2].map((i) => list.reduce((sum, c) => sum + c[i], 0) / list.length);
  // its twelve corners (its edges are 2 long)
  const corners = [];
  for (const a of [1, -1]) for (const b of [g, -g]) corners.push([0, a, b], [a, b, 0], [b, 0, a]);
  /** Are two of them next to each other? */
  const near = (a, b) => Math.hypot(...less(a, b)) < 2.1;
  // the faces: every three that are
  const faces = [];
  for (let i = 0; i < 12; i++)
    for (let j = i + 1; j < 12; j++)
      for (let k = j + 1; k < 12; k++) {
        const three = [corners[i], corners[j], corners[k]];
        if (near(three[0], three[1]) && near(three[0], three[2]) && near(three[1], three[2]))
          faces.push(three);
      }
  // turned until the first face is on top, with a corner of it away from us, then as `from` says
  const up = unit(middle(faces[0]));
  const back = unit(less(faces[0][0], middle(faces[0])));
  const side = cross(back, up);
  const [turn, tip] = [round, high].map((d) => (d * Math.PI) / 180);
  /** A point of it as we see it: [to the right, down, towards us]. */
  const seen = (p) => {
    const [x, y, z] = [side, up, back].map((axis) => dot3(p, axis));
    const [rx, rz] = [x * Math.cos(turn) - z * Math.sin(turn), x * Math.sin(turn) + z * Math.cos(turn)];
    return [rx, -(y * Math.cos(tip) + rz * Math.sin(tip)), y * Math.sin(tip) - rz * Math.cos(tip)].map(
      (v) => (v * size) / 2
    );
  };
  return (
    faces
      .map((face) => face.map(seen))
      // what there is to know of each, as said above
      .map((face) => {
        const c = middle(face);
        const out = unit(c);
        // the corner that's highest on the screen is the top of its number
        const top = face.slice().sort((a, b) => a[1] - b[1])[0];
        const y = unit(less(c, top));
        const x = cross(y, out);
        return {
          corners: face,
          front: out[2],
          light: Math.max(0, dot3(out, unit([-0.45, -0.8, 0.5]))),
          at: [x[0], x[1], y[0], y[1]].map((v) => fx(v * size)).join(' ') + ` ${fx(c[0])} ${fx(c[1])}`,
        };
      })
      .filter(({ front }) => front > 0.05)
  );
}

// The figures on the dice, each a line in a box 4 wide and 7 high about (0, 0).
const FIGURES = {
  0: 'M0-3.5C-2.6-3.5-2.6 3.5 0 3.5C2.6 3.5 2.6-3.5 0-3.5Z',
  1: 'M-1.2-2.2L.4-3.5V3.5',
  2: 'M-1.8-1.8C-1.6-4.2 2-4 1.8-1.6C1.7 .2-1 1.4-2 3.4H2',
  3: 'M-1.8-2.8C-.4-4.2 2-3.4 1.6-1.6C1.4-.5 .2-.2-.5-.2C1-.2 2 .6 1.8 1.9C1.5 4-1.2 3.8-2 2.5',
  4: 'M1 3.5V-3.5L-2 1.6H2.2',
  7: 'M-2-3.4H2L-.6 3.5',
  8: 'M0-.3C-2.2-.8-2-3.5 0-3.5C2-3.5 2.2-.8 0-.3C-2.7 .3-2.4 3.5 0 3.5C2.4 3.5 2.7 .3 0-.3Z',
};

/** A number for a face of a die, about (0, 0), 0.3 high. */
const figures = (n) =>
  [...`${n}`]
    .map(
      (c, i, all) =>
        `<g transform="scale(.043) translate(${fx((i - (all.length - 1) / 2) * 5)} 0)"><path d="${FIGURES[c]}"/></g>`
    )
    .join('');

/**
 * A twenty-sided die lying on (0, 0), about 26 wide and high, `n` on top and others on the faces next to
 * it. look: { faces: from twentyFaces, tones: its colour in the shade, in the light, along its edges
 * and of its numbers }.
 */
const die = (n, { faces, tones: [dark, light, edge, ink] }) =>
  put(
    faces
      .map(
        ({ corners, light: lit }) =>
          `<path d="M${corners.map(([x, y]) => `${fx(x)} ${fx(y)}`).join('L')}Z" style="fill:${mix(dark, light, lit)};stroke:${edge};stroke-width:.35;stroke-linejoin:round"/>`
      )
      .join('') +
      `<g style="stroke:${ink};stroke-width:1.25;stroke-linecap:round;stroke-linejoin:round">${faces
        // (a number on top, big; and small ones on the others that we see well)
        .map(({ at, front }, i) =>
          i && front < 0.55
            ? ''
            : `<g transform="matrix(${at})"${i ? ' opacity=".6"' : ''}><g transform="translate(0 .04)${i ? ' scale(.75)' : ' scale(1.2)'}">${figures(i ? [14, 8, 2, 11, 4][i % 5] : n)}</g></g>`
        )
        .join('')}</g>`,
    0,
    -12,
    1
  );

// The two dice: [where one stands, the number it shows, how it looks] each. (In a win both come down on a 20.)
const DICE = [
  [0, 0, 17, { faces: twentyFaces(15.5, [15, 55]), tones: ['#5e0f1c', '#e2414b', '#f27d76', '#ffe7a8'] }],
  [28, 2, 3, { faces: twentyFaces(15.5, [-19, 55]), tones: ['#123a57', '#3f9cc4', '#7cc4de', '#fff6e0'] }],
];

/**
 * The dice, each a piece of its own, the first standing on (x, foot), `k` px to a unit. In a win they
 * jump and spin: see .tavern-die in tavern.css.
 */
const diceAt = (x, foot, k) =>
  // one of them
  DICE.map(([dx, dy, n, look], i) =>
    el(
      'tavern-die',
      {
        left: `${fx(x + (dx - 15) * k)}px`,
        top: `${fx(foot + (dy - 27) * k)}px`,
        width: `${fx(30 * k)}px`,
        height: `${fx(30 * k)}px`,
        '--m': i ? 1 : -1,
      },
      // (with the 20 over it that the win turns up)
      [n, 20].map((shown) => `<svg viewBox="-15 -27 30 30">${die(shown, look)}</svg>`).join('')
    )
  ).join('');

// A candle stuck in an old bottle: 60 tall without the candle, standing on (0, 0).
const CANDLE_BOTTLE =
  put(wine(56, '#2f5a3e', '#d9b36a'), 0, 0, 1) +
  put(wax(9, 22), 0, -54, 1) +
  area('M-6-57Q0-60 6-57V-44Q4.5-40 3-44V-50Q1-46-1-50V-38Q-2.5-34-4-38V-47Q-5-44-6-47Z', '#f3e4c4');

// The logs of the fire, 120 x 40, standing on y = 0: what's behind the flames
// (a log, the bed of embers), and what's in front (two more, and the irons).
/** The sawn end of a log, its middle at (x, y) and q from there to its edge, with its rings. */
function LOG_END(x, y, q) {
  return (
    oval(x, y, q, '#a8703f', q * 1.05) +
    line(ring(x, y, q * 0.62) + ring(x, y, q * 0.28), '#6b4224', q * 0.14)
  );
}

const LOGS_BACK =
  oval(0, -4, 50, '#ff7a2a', 7) +
  area('M-46-24L42-30L44-16L-44-10Z', '#3a2112') +
  line('M-40-20L36-26M-38-14L20-18', '#22120a', 1.5);

const LOGS_FRONT =
  // embers, some still bright
  area('M-52 0Q-46-9-36-7Q-28-12-18-8Q-8-13 2-8Q12-13 22-8Q32-12 40-7Q48-8 53 0Z', '#5a2210') +
  area(
    ring(-40, -4, 3) +
      ring(-24, -5, 3.5) +
      ring(-6, -4, 3) +
      ring(10, -5, 3.6) +
      ring(27, -4.5, 3) +
      ring(43, -3, 2.5),
    '#ff8a35'
  ) +
  area(
    ring(-32, -3, 2) + ring(-15, -4, 2.2) + ring(3, -3, 2) + ring(19, -4, 2) + ring(36, -3, 2),
    '#ffd27a'
  ) +
  area('M-44-17L34-9Q38-3 33 1L-45-6Q-49-12-44-17Z', '#4e2d18') +
  line('M-38-13L28-6M-34-9L10-4.5', '#2c180c', 1.3) +
  line('M-42-16.5L30-9.2', '#ff9a4a', 1.2, 0.8) +
  LOG_END(33.5, -4, 5.4) +
  area('M44-19L-20-7Q-24-1-19 2L46-8Q49-14 44-19Z', '#5f381d') +
  line('M38-14.5L-10-5M34-10.5L4-4.5', '#331c0e', 1.3) +
  line('M42-18.5L-16-7.5', '#ffb066', 1.2, 0.8) +
  LOG_END(-19.5, -2.6, 5) +
  // the irons that hold them, brass knobs on top
  [-56, 56]
    .map(
      (x) =>
        line(`M${x} 2V-24`, '#23282d', 4.5) +
        line(`M${x - 6} 3H${x + 6}`, '#23282d', 4) +
        line(`M${x - 1} 0V-22`, '#59636c', 1) +
        oval(x, -28, 4.6, '#c9973f') +
        oval(x - 1.3, -29.5, 1.5, '#ffeab0')
    )
    .join('');

/** The hearth's fire, its foot at (x, y), `w` wide: flames from the back to the front, the logs, and sparks going up. */
function hearthFire(r, x, y, w, M) {
  const u = w / 120;
  /**
   * One flame, `dx` to the side of the fire's middle, `fw` wide and `fh` tall, all in parts of the
   * fire's width (for the rest see `tongue`).
   */
  const f = (shape, dx, fw, fh, tilt, fill, d, delay) =>
    tongue(shape, x + dx * w, y - w * 0.03, fw * w, fh * w, tilt, fill, d, delay);
  let h =
    sprite('tavern-still', x - 60 * u, y - 32 * u, 120 * u, 36 * u, '-60 -32 120 36', LOGS_BACK) +
    f(1, -0.3, 0.26, 0.4, -7, '#d9421a', 1.5, -0.4) +
    f(2, 0.3, 0.27, 0.44, 6, '#d9421a', 1.3, -0.9) +
    f(0, -0.13, 0.32, 0.6, -3, '#ea5a1e', 1.6, -0.2) +
    f(2, 0.12, 0.34, 0.68, 3, '#ea5a1e', 1.45, -1.1) +
    f(1, -0.22, 0.22, 0.34, -6, '#ff8a2e', 1.2, -0.6) +
    f(0, 0, 0.3, 0.5, 0, '#ff8a2e', 1.25, 0) +
    f(1, 0.22, 0.22, 0.38, 5, '#ff8a2e', 1.1, -0.7) +
    f(2, -0.1, 0.2, 0.3, -2, '#ffc24d', 0.95, -0.3) +
    f(0, 0.09, 0.2, 0.34, 2, '#ffc24d', 0.9, -0.6) +
    f(0, 0, 0.12, 0.2, 0, '#fff0bf', 0.75, -0.1) +
    sprite('tavern-still', x - 64 * u, y - 36 * u, 128 * u, 42 * u, '-64 -36 128 42', LOGS_FRONT);
  for (let i = 0; i < 9; i++) {
    const s = M * between(r, 0.005, 0.009);
    h += el('tavern-spark', {
      left: `${fx(x + between(r, -0.3, 0.3) * w)}px`,
      top: `${fx(y - w * between(r, 0.15, 0.4))}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      background: pick(r, ['#ffd27a', '#ffb347', '#ff8a3d']),
      '--mx': `${fx(w * between(r, -0.12, 0.12))}px`,
      '--dx': `${fx(w * between(r, -0.18, 0.18))}px`,
      '--dy': `${fx(-w * between(r, 0.35, 0.6))}px`,
      '--d': `${fx(between(r, 2.2, 4))}s`,
      '--delay': `${fx(-r() * 4)}s`,
    });
  }
  return h;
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
    'tavern-sway',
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

/**
 * A sheet of falling snow, w x h, `n` flakes to a tile of it, each `q` px or
 * so round. It falls (and drifts) by exactly one tile, over and over.
 */
function snowSheet(r, w, h, n, q, o, secs) {
  const [tw, th] = [w * 0.34, h * 0.8];
  let d = '';
  for (let i = 0; i < n; i++) {
    const [x, y, s] = [r() * tw, r() * th, q * between(r, 0.6, 1.25)];
    for (let a = 0; a < 5; a++) for (let b = 0; b < 3; b++) d += ring(x + a * tw, y + b * th, s);
  }
  return el(
    'tavern-snow',
    {
      left: `${fx(-tw)}px`,
      top: `${fx(-th)}px`,
      width: `${fx(tw * 5)}px`,
      height: `${fx(th * 3)}px`,
      '--dx': `${fx(tw)}px`,
      '--dy': `${fx(th)}px`,
      '--d': `${secs}s`,
    },
    `<svg viewBox="0 0 ${fx(tw * 5)} ${fx(th * 3)}" style="width:100%;height:100%">${area(d, '#fff', o)}</svg>`
  );
}

/** The dark that lies over a room but for pools of light: `lights` are [x, y, how far, how bright (0 to 1)]. */
function gloom(id, W, H, colour, o, lights) {
  const pools = lights
    .map(
      ([x, y, q, b]) =>
        `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(q)}" style="fill:url(#tavern-pool);fill-opacity:${b}"/>`
    )
    .join('');
  return (
    `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${fx(W)}" height="${fx(H)}">${block(0, 0, W, H, '#fff')}${pools}</mask>` +
    `<rect width="${fx(W)}" height="${fx(H)}" mask="url(#${id})" style="fill:${colour};fill-opacity:${o}"/>`
  );
}

// The cat's face when it's awake, over its sleeping one (the same box as CAT).
const CAT_AWAKE =
  area('M11 27L6.5 8L21.5 18ZM34 17.5L48.5 7.5L46 27Z', '#dc8e42') +
  area('M13.2 22L10 12.5L18.5 18.5ZM37.6 17.8L45.6 12.2L43.5 22Z', '#e9a58a') +
  area(
    'M9.5 36C8.5 24.5 16 17 27.5 17C39 17 46.5 24.5 45.5 36C44.5 46 37 50.5 27.5 50.5C18 50.5 10.5 46 9.5 36Z',
    '#d6863b'
  ) +
  line('M27.5 18V23.5M21.5 19L22.5 24M33.5 19L32.5 24M10.8 35L14 35.6M44.2 35L41 35.6', '#99501f', 2) +
  oval(22.6, 42.4, 6.4, '#fbe6c6', 5) +
  oval(32.4, 42.4, 6.4, '#fbe6c6', 5) +
  oval(19.5, 32.5, 5, '#fff6d8', 5.4) +
  oval(35.5, 32.5, 5, '#fff6d8', 5.4) +
  area('M25 38.2H30L27.5 41Z', '#d9756b') +
  line('M27.5 41V43M27.5 43Q25 45.2 22.8 44M27.5 43Q30 45.2 32.2 44', '#7c4a2c', 0.9) +
  line('M18 42L6 40M18 44L7 45.5M37 42L49 40M37 44L48 45.5', '#fff3dc', 0.7, 0.8);

// ...and what it looks round with.
const CAT_EYES =
  oval(19.7, 31.8, 4, '#8fbf4a', 4.6) +
  oval(35.3, 31.8, 4, '#8fbf4a', 4.6) +
  oval(19.7, 31.4, 2.3, '#1c1208', 3.7) +
  oval(35.3, 31.4, 2.3, '#1c1208', 3.7) +
  oval(18.7, 29.7, 1.1, '#ffffff') +
  oval(34.3, 29.7, 1.1, '#ffffff');

/**
 * The splash where two mugs meet: a crown of foam, with the ale thrown up behind it, 100 or so wide
 * and 70 tall, standing on (0, 0). Each finger of it ends in a drop.
 */
function splashCrown(r) {
  /** `n` fingers side by side, up to `reach` high: [their shapes, and the drops that have come off them]. */
  const fingers = (n, reach, wide) => {
    let [d, loose] = ['', ''];
    for (let i = 0; i < n; i++) {
      const at = (i / (n - 1)) * 2 - 1; // (-1 at the left to 1 at the right)
      const a = at * 58 + between(r, -5, 5);
      const len = reach * (1 - 0.4 * at * at) * between(r, 0.72, 1.05);
      const w = wide * between(r, 0.8, 1.15);
      const [bx, by] = [at * 22, 3];
      const q = w * between(r, 0.5, 0.72); // the drop at its end
      const [tx, ty] = go(bx, by, a, len);
      const [lx, ly] = go(tx, ty, a - 145, q);
      const [rx, ry] = go(tx, ty, a + 145, q);
      const [mx, my] = go(bx, by, a * 0.72, len * 0.55); // (it bends outwards)
      d +=
        `M${fx(bx - w)} ${fx(by)}Q${fx(mx - w * 0.3)} ${fx(my)} ${fx(lx)} ${fx(ly)}` +
        `A${fx(q)} ${fx(q)} 0 1 1 ${fx(rx)} ${fx(ry)}Q${fx(mx + w * 0.3)} ${fx(my)} ${fx(bx + w)} ${fx(by)}Z`;
      const [ox, oy] = go(tx, ty, a + between(r, -8, 8), q * between(r, 2.4, 3.6));
      if (i % 2) loose += ring(ox, oy, q * between(r, 0.4, 0.7));
    }
    return [d, loose];
  };
  const [ale, aleDrops] = fingers(6, 50, 7);
  const [back, backDrops] = fingers(8, 60, 7.5);
  const [front, frontDrops] = fingers(7, 44, 8.5);
  return (
    area(ale + aleDrops, '#f3b045') +
    area(back + backDrops, '#f1d9a9') +
    oval(0, 2, 27, '#fffaf0', 9) +
    area(front + frontDrops, '#fffaf0')
  );
}

/**
 * Drops of foam and ale flying out from (0, 0), where two mugs met: `n` of them, up to `q` from
 * there, some drawn out along their way. Grown from nothing and pulled down, they move as thrown
 * drops do.
 */
function splashDrops(r, n, q) {
  const [foam, ale] = [
    ['', ''],
    ['', ''],
  ];
  for (let i = 0; i < n; i++) {
    const a = between(r, -86, 86);
    const [x, y] = go(0, 0, a, q * between(r, 0.3, 1));
    const s = q * between(r, 0.018, 0.052);
    const lot = i % 3 ? foam : ale;
    if (i % 2) lot[0] += ring(x, y, s);
    else {
      const [tx, ty] = go(x, y, a + 180, s * between(r, 2.4, 4));
      const [lx, ly] = go(x, y, a - 90, s);
      const [rx, ry] = go(x, y, a + 90, s);
      lot[0] += `M${fx(tx)} ${fx(ty)}L${fx(lx)} ${fx(ly)}A${fx(s)} ${fx(s)} 0 0 1 ${fx(rx)} ${fx(ry)}Z`;
    }
    lot[1] += ring(x - s * 0.3, y - s * 0.3, s * 0.32);
  }
  return (
    area(ale[0], '#f0a83c') + area(ale[1], '#ffe6ac') + area(foam[0], '#fff3d8') + area(foam[1], '#ffffff')
  );
}

// A star of light, as a candle seen through half-shut eyes: 40 across, about (0, 0).
const GLINT = area(
  'M0-20C1.2-5 5-1.2 20 0C5 1.2 1.2 5 0 20C-1.2 5-5 1.2-20 0C-5-1.2-1.2-5 0-20Z',
  'url(#tavern-star)'
);

// The colours of the fireworks outside: a burst's, its stars', and the glow's round it.
const ROCKETS = [
  ['#ffc75a', '#fff2c4', '255, 190, 90'],
  ['#ff7488', '#ffd9dc', '255, 110, 130'],
  ['#6fe3b4', '#dcfff0', '100, 230, 180'],
  ['#86bdff', '#e3f0ff', '120, 180, 255'],
  ['#c795ff', '#f0e2ff', '190, 140, 255'],
];

/** A firework's burst, 100 across about (0, 0): two rings of trails, a star at the end of each. */
function shellBurst(r, [trail, star]) {
  let d = '';
  let stars = '';
  for (const [n, q, from] of [
    [18, 46, 12],
    [11, 27, 7],
  ]) {
    const turn = r() * 360;
    for (let i = 0; i < n; i++) {
      const a = turn + ((i + between(r, -0.2, 0.2)) / n) * 360;
      const [x, y] = go(0, 0, a, q * between(r, 0.86, 1.04));
      d += `M${go(0, 0, a, from).map(fx).join(' ')}L${fx(x)} ${fx(y)}`;
      stars += ring(x, y, 1.7);
    }
  }
  return line(d, trail, 1.3, 0.9) + area(stars, star);
}

/** The fireworks of a win, over the snow outside the window: they go in its pane, `k` px to a unit of WINTER. */
const fireworksOutside = (r, k) =>
  // [the middle of a burst, how large it is, when, and which of ROCKETS]
  [
    [32, 40, 0.86, 0.25, 0],
    [68, 58, 0.7, 0.75, 2],
    [50, 26, 1.02, 1.25, 4],
    [28, 62, 0.66, 1.75, 2],
    [66, 34, 0.94, 2.25, 4],
    [42, 50, 0.8, 2.75, 1],
  ]
    .map(([x, y, size, t, kind]) => {
      const q = 100 * k * size;
      return sprite(
        'tavern-shell',
        x * k - q / 2,
        y * k - q / 2,
        q,
        q,
        '-50 -50 100 100',
        shellBurst(r, ROCKETS[kind]),
        { '--t': `${t}s`, '--glow': ROCKETS[kind][2] }
      );
    })
    .join('');

/** One more mug, that comes sliding along the table in a win and jumps with the last one on it. */
function guestMug({ W, M, laid: { mugs, guest } }) {
  const [, last, , tall] = mugs.pewter;
  const [x, foot] = [last - armsLength(tall * 1.92), mugs.clay[2]];
  const from = { '--far': `${fx(W - x + M * 0.12)}px` };
  return (
    el('tavern-shade', {
      left: `${fx(x - tall * 0.36)}px`,
      top: `${fx(foot - tall * 0.06)}px`,
      width: `${fx(tall * 0.76)}px`,
      height: `${fx(tall * 0.13)}px`,
      ...from,
    }) +
    // (this slides, and the mug in it jumps)
    el('tavern-guest', { left: `${fx(x)}px`, top: `${fx(foot)}px`, width: 0, height: 0, ...from }, guest)
  );
}

/** Bubbles, each at [x, y, its radius]: a bright skin, and the light that it catches. */
const bubbles = (list) => {
  const all = list.map((b) => ring(...b)).join('');
  const lights = list
    .map(([x, y, q]) => ring(x - q * 0.38, y - q * 0.45, q * 0.2) + ring(x + q * 0.45, y + q * 0.5, q * 0.1))
    .join('');
  return (
    area(all, list.length > 1 ? 'rgba(255, 214, 130, 0.25)' : 'url(#tavern-bead)') +
    line(all, '#ffe7b0', Math.max(1, list[0][2] * 0.07), 0.9) +
    area(lights, '#ffffff')
  );
};

/** Four small bubbles close together, in a box of 100 x 100. */
const fewBubbles = (r) => {
  const turn = r() * 360;
  return [0, 95, 190, 285].map((a) => [...go(50, 50, turn + a, between(r, 26, 38)), between(r, 6, 12)]);
};

/**
 * What flies up in a win wherever two mugs meet: foam and drops, and bubbles that float away. For each
 * pair of mugs it's drawn once, and shown three times: see tavern-crown and tavern-spray in
 * tavern.css.
 */
function splashes(r, { M, wide, laid: { mugs, up } }) {
  const { oak, clay, pewter } = mugs;
  const q = M * (wide ? 0.17 : 0.15);
  let h = '';
  // [the middle of the pair, their foot, how much later it is there]
  for (const [x, foot, later] of [
    [(oak[1] + clay[1]) / 2, oak[2], 0],
    [pewter[1] - armsLength(pewter[3] * 0.96), pewter[2], 0.25],
  ]) {
    const rims = foot - pewter[3] * 0.9;
    const vars = { '--t': `${later}s`, '--up': `${fx(up)}px`, '--fall': `${fx(q * 1.5)}px` };
    h +=
      sprite(
        'tavern-crown',
        x - q * 0.6,
        rims - q * 0.85,
        q * 1.2,
        q,
        '-60 -85 120 100',
        splashCrown(r),
        vars
      ) +
      sprite(
        'tavern-spray',
        x - q,
        rims - q,
        q * 2,
        q * 2,
        '-100 -100 200 200',
        splashDrops(r, 30, 96),
        vars
      );
    // large bubbles, and small ones that keep together: [when, how high the mugs are then, their size, which]
    for (const [i, [t, high, size, list]] of [
      [0.75, 0.62, 0.05, [[50, 50, 48]]],
      [1, 0.62, 0.15, fewBubbles(r)],
      [1.75, 1, 0.065, [[50, 50, 48]]],
      [2, 1, 0.15, fewBubbles(r)],
    ].entries()) {
      const b = M * size;
      const y = rims - up * high - b;
      const side = i % 2 ? -1 : 1;
      const secs = Math.min(2, 4 - later - t); // (none is left when the win is over)
      h += sprite(
        'tavern-bead',
        x + side * M * between(r, 0, 0.07) - b / 2,
        y,
        b,
        b,
        '0 0 100 100',
        bubbles(list),
        {
          '--t': `${later + t}s`,
          '--d': `${secs}s`,
          '--rise': `${fx(-y * between(r, 0.23, 0.47) * secs)}px`,
          '--dx': `${fx(M * between(r, 0.015, 0.045) * side)}px`,
        }
      );
    }
  }
  return h;
}

/** The music of a win: on a wide screen the landlord's fish sings, on others the lute plays by itself (if there's room for it). */
function tavernMusic(r, { M, wide, fish: [x, y, k], song }) {
  let h = '';
  if (wide) {
    /** A piece of the fish that turns by itself: what's between `x0` and `x1`. */
    const half = (cls, x0, x1, inner) => {
      const w = x1 - x0;
      return sprite(`tavern-board ${cls}`, x + x0 * k, y - 14 * k, w * k, 84 * k, `${x0} -14 ${w} 84`, inner);
    };
    h +=
      sprite('tavern-board', x, y, 128 * k, 56 * k, '0 0 128 56', FISH_BOARD) +
      // (the back starts where the fish bends, on a round piece as high as the fish is there, which
      // shows where the two come apart)
      half(
        'tavern-tail',
        64,
        132,
        oval(80, 28.8, 13.8, '#6f8a5c') +
          `<svg x="79" y="-14" width="53" height="84" viewBox="79 -14 53 84" style="overflow:hidden">${FISH_BACK}</svg>` +
          area('M67.7 35A13.8 13.8 0 0 0 92.3 35Z', '#e2d6a8')
      ) +
      half(
        'tavern-head',
        -4,
        81,
        FISH_FRONT + area('M8.4 28.6Q14 28 19.5 30.6Q15 34 10.5 35.4Q8.6 33 10.6 31.4Z', '#6d2f2a')
      );
  }
  const from = wide ? [x + 8 * k, y + 24 * k] : song;
  for (let i = 0; from && i < 6; i++) {
    const q = M * between(r, 0.042, 0.06);
    h += sprite('tavern-note', from[0] - q / 2, from[1] - q / 2, q, q, '-13 -23 26 28', NOTES[i % 2], {
      '--t': `${[0.5, 0.75, 1.25, 1.5, 2, 2.25][i]}s`,
      '--rise': `${fx(-M * (wide ? between(r, 0.02, 0.13) : between(r, 0.3, 0.5)))}px`,
      '--x': `${fx(M * (wide ? between(r, -0.34, -0.12) : between(r, -0.02, 0.06)))}px`,
      '--dx': `${fx(M * (i % 2 ? 0.02 : -0.02))}px`,
    });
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
/** A number cut to 2 decimals, to keep the HTML short. */
function fx(n) {
  return Math.round(n * 100) / 100;
}
/**
 * A <div> of a scene, as HTML (tavern.css places it absolutely). `cls`: its classes;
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
const screen = (inner, cls = 'tavern-full') =>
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
    `tavern-cluster ${cls}`,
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
    (_, tag, cls) => `<${tag} class="${cls ? `${cls} ` : ''}tavern-stays"`
  );
/** A point `d` away from (x, y) in direction `a` (degrees, 0 is up, clockwise). */
const go = (x, y, a, d) => [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];

/** A box with the colours that shade the drawings in it. */
const painted = (w, h, inside, cls) => box(w, h, defs(PAINT) + inside, cls);
/** Where the fish hangs in a box of `w` x `h` px: [its left, its top, px to a unit]. */
const fishAt = (w, h) => {
  const k = Math.min((w * 0.84) / 128, (h * 0.68) / 56);
  return [w / 2 - 64 * k, h / 2 - 28 * k, k];
};
/** Random numbers that aren't the same ones every time. */
const anyhow = () => seeded(Math.floor(Math.random() * 1e9));
/**
 * For four seconds, put `html` in a layer over a thing, or in the part of it that `part` names. The
 * pieces that a win moves (the dice) move by themselves while that layer comes after them.
 */
function party(place, html = '', part = '.tavern') {
  const spot = place.querySelector(part);
  if (!spot || spot.querySelector('.tavern-win') || still()) return;
  spot.insertAdjacentHTML('beforeend', `<div class="tavern-win tavern-party">${html}</div>`);
  setTimeout(() => spot.querySelector('.tavern-win')?.remove(), WIN_MS + 100);
}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="tavern ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#8a6442, #55392a)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'cat', name: { en: 'Sleeping cat', es: 'Gato dormido' }, draw: (s) => sleepingCat(s) },
  { id: 'fire', name: { en: 'Fire', es: 'Fuego' }, draw: (s) => hearth(s) },
  {
    id: 'cheers',
    name: { en: 'Cheers!', es: '¡Salud!' },
    fills: true,
    wide: true,
    draw: (w, h) => cheers(w, h),
  },
  { id: 'mug', name: { en: 'Mug', es: 'Jarra' }, draw: (s) => foamingMug(s) },
  {
    id: 'window',
    name: { en: 'Snowy window', es: 'Ventana nevada' },
    draw: (s) => snowyWindow(s),
    win: fireworks,
  },
  { id: 'chandelier', name: { en: 'Chandelier', es: 'Lámpara de araña' }, draw: (s) => chandelier(s) },
  { id: 'lute', name: { en: 'Lute', es: 'Laúd' }, draw: (s) => lute(s) },
  {
    id: 'shelves',
    name: { en: 'Shelves', es: 'Estantes' },
    fills: true,
    wide: true,
    draw: (w, h) => innShelves(w, h),
  },
  { id: 'barrels', name: { en: 'Barrels', es: 'Barriles' }, draw: (s) => barrels(s) },
  { id: 'ship', name: { en: 'Ship in a bottle', es: 'Barco en una botella' }, draw: (s) => shipInABottle(s) },
  {
    id: 'fish',
    name: { en: 'Mounted fish', es: 'Pez disecado' },
    fills: true,
    wide: true,
    draw: (w, h) => mountedFish(w, h),
    win: sing,
  },
  { id: 'candle', name: { en: 'Candle', es: 'Vela' }, draw: (s) => candleInABottle(s) },
  { id: 'bread', name: { en: 'Bread and cheese', es: 'Pan y queso' }, draw: (s) => breadAndCheese(s) },
  {
    id: 'stones',
    name: { en: 'Stone wall', es: 'Muro de piedra' },
    fills: true,
    wide: true,
    draw: (w, h) => stoneWall(w, h),
  },
  { id: 'larder', name: { en: 'Larder', es: 'Despensa' }, draw: (s) => larder(s) },
  { id: 'dice', name: { en: 'Dice', es: 'Dados' }, draw: (s) => dice(s), win: roll },
];
