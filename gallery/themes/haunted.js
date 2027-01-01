/*! Haunted, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A crooked old mansion by moonlight. Friendly ghosts drift out through its
// walls, a light comes on in one window after another, candles float about,
// bats fly over the moon, and eyes blink in the dark. It's all SVG, moved by
// CSS.
//
// To use it in a project of your own, copy this file and haunted.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="haunted.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, spirit } from './haunted.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = spirit(240, 'gentleman'); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, mansion, lightUp, spirit, waltz, jackOLantern,
// hop, floatingCandle, bat, spider, windowWith, gate, oldTree, rockingChair,
// lantern.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(106), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="haunted haunted-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Haunted: an old mansion by moonlight: ghosts drifting out through its walls, a candle going from
 * window to window, others that float about, eyes in the dark, and the iron gate in front.
 */
function drawScene(r, W, H) {
  const p = hauntedPlan(W, H);
  const { M, wide, ground, hx, s, moon, snug, u } = p;
  layout.haunted = p;
  /** Where the point (x, y) of the house is in the window. */
  const at = (x, y) => {
    const [a, b] = sag(x, y);
    return [hx + a * s, ground + b * s];
  };
  const gateFoot = H - M * 0.012;
  const gu = Math.min((W * 0.88) / 300, M * 0.0021) * (wide ? 0.8 : snug); // px a unit of the gate

  // trees: bare branches in from the sides, or (where there's room) a whole one before the moon
  let trees = '';
  let swing = '';
  if (wide) {
    const [tx, ty] = [W * 0.9, ground + M * 0.03];
    trees +=
      branch(r, tx, ty, -7, M * 0.62, M * 0.1, 3, -1.5) +
      branch(r, tx - M * 0.01, ty - M * 0.22, -52, M * 0.42, M * 0.05, 2, -5) +
      branch(r, tx + M * 0.01, ty - M * 0.3, 42, M * 0.3, M * 0.045, 2, 3);
    swing = [tx - M * 0.27, ty - M * 0.41];
  } else
    trees +=
      branch(r, W + M * 0.03, H * 0.36, -38, M * 0.52, M * 0.05, 3, -4) +
      branch(r, -M * 0.03, H * 0.3, 14, M * 0.44, M * 0.045, 2, 4);
  // pumpkins: [x, y, how big, which face]
  const pumpkins = wide
    ? [
        [hx - 78 * s, ground + 24 * s, 0.72, 1],
        [hx + 82 * s, ground + 26 * s, 0.86, 0],
        [W * 0.66, H - M * 0.06, 1.25, 1],
        [W * 0.73, H - M * 0.045, 0.86, 2],
        [W * 0.335, H - M * 0.05, 0.95, 2],
      ]
    : [
        [W * 0.16, ground + M * 0.115, 0.6, 0],
        [W * 0.055, ground + M * 0.15, 0.42, 2],
        [W * 0.845, ground + M * 0.12, 0.66, 1],
        [W * 0.95, ground + M * 0.155, 0.44, 0],
      ];
  let h =
    defs(PAINT) +
    screen(
      night(r, p) +
        (wide ? area(trees, '#0a100b') : '') +
        garden(r, p) +
        put(HOUSE, hx, ground, s) +
        put(PORCH, hx, ground, s) +
        put(POLE, ...at(-133, -638), s) +
        (wide ? '' : area(trees, '#0a100b')) +
        bush(wide ? W * 0.985 : W * 0.985, ground + M * 0.05, M * 0.1) +
        bush(wide ? W * 0.77 : W * 0.01, ground + M * 0.055, M * (wide ? 0.07 : 0.09)) +
        pumpkins.map(([x, y, q]) => oval(x, y, 44 * u * q, '#0a100b', 7 * u * q, 0.6)).join('')
    );

  // the weathervane, a chair that rocks by itself, a lantern, and the door
  /** Something small: its drawing at (x, y) px, `q` px a unit, in the box [left, top, wide, tall] it's drawn in. */
  const small = (cls, art, [x, y], q, [bx, by, bw, bh], vars = {}) =>
    sprite(cls, x + bx * q, y + by * q, bw * q, bh * q, `${bx} ${by} ${bw} ${bh}`, art, vars);
  h += small('haunted-vane', VANE, at(-133, -654), s * 1.15, [-30, -20, 60, 24]);
  h += small('haunted-hall', HALL, [hx, ground], s, [-32, -150, 64, 116]);
  h += small('haunted-door', DOOR, [hx, ground], s, [-32, -150, 64, 116], { 'transform-origin': '3% 50%' });
  h += small('haunted-rock', CHAIR, at(90, -37), s * 1.02, [-26, -62, 52, 68], {
    'transform-origin': '50% 92%',
  });
  h += small('haunted-hang', LANTERN, at(-42, -164), s * 0.95, [-32, -2, 64, 64], {
    'transform-origin': '50% 2%',
  });
  // who's inside: a light comes on in one window after another
  WINDOWS.forEach((one, i) => {
    const [x, y, w, tall] = one.at;
    const box = [x - w / 2 - 22, y - tall - 12, w + 44, tall + 26];
    h += small('haunted-window', litWindow(one), [hx, ground], s, box, {
      '--delay': `${fx([0, 2, 5, 8, 3, 9, 6, 1, 7, 4][i] * 2.6 - 26)}s`,
      '--rest': i % 4 === 0 ? 1 : 0,
      '--t': `${fx(0.15 + (-y / 440) * 0.9 + (i % 3) * 0.07)}s`,
    });
  });
  // the spider, down from its web and up again
  h += small(
    'haunted-spider',
    line('M0-70V0', '#a9c6a0', 0.9, 0.7) + SPIDER,
    at(-160, -122),
    s,
    [-22, -70, 44, 88],
    {
      '--by': `${fx(44 * s)}px`,
    }
  );
  if (swing)
    h += small(
      'haunted-swing',
      line('M-13 0V96M13 0V96', '#0a100b', 2) +
        area('M-20 94H20V101H-20Z', '#0a100b') +
        line('M-20 94H20', '#7f9c74', 1.2),
      swing,
      M * 0.0021,
      [-22, 0, 44, 104],
      { 'transform-origin': '50% 0' }
    );
  // eyes in the bushes, under the porch and in the dark of the tree
  const watchers = [
    [...at(-118, -13), s * 0.62, '#ffd35c'],
    [...at(134, -14), s * 0.7, '#ff9a3d'],
    [W * 0.965, ground - M * 0.012, u * 0.7, '#ffd35c'],
    [wide ? W * 0.768 : W * 0.035, ground + M * 0.016, u * 0.62, '#b8ff9c'],
    ...(wide ? [[W * 0.9 - M * 0.012, ground - M * 0.17, u * 0.8, '#ff9a3d']] : []),
  ];
  // (a pair)
  watchers.forEach(([x, y, q, colour], i) => {
    h += small('haunted-eyes', eyes(8, colour), [x, y], q, [-15, -8, 30, 16], {
      '--d': `${[7.3, 9.1, 6.2, 8.4, 10.3][i]}s`,
      '--delay': `${-1.7 * i}s`,
    });
  });
  h += fog(r, p, 0);
  for (const [x, y, q, face] of pumpkins)
    h += small('haunted-pumpkin', pumpkin(face), [x, y], u * q, [-46, -80, 92, 84], {
      '--t': `${fx(between(r, 0, 0.3))}s`,
    });

  // bats, over the moon and away
  for (let i = 0; i < 5; i++) {
    const q = M * between(r, 0.00055, 0.00095);
    h += el(
      'haunted-bat',
      {
        left: `${fx(moon[0] + moon[2] * 2.1)}px`,
        // (each at a height of its own, or one flies right behind another)
        top: `${fx(moon[1] + (((i * 3) % 5) * 0.26 - 0.48 + between(r, -0.06, 0.06)) * moon[2])}px`,
        '--dx': `${fx(-moon[2] * between(r, 3.6, 5))}px`,
        '--dy': `${fx(-moon[2] * between(r, 0.1, 0.45))}px`,
        '--d': `${fx(between(r, 11, 15))}s`,
        '--delay': `${fx(-i * 2.9)}s`,
        '--rest': fx(0.2 + i * 0.13),
      },
      beating(q, 0.24 + i * 0.03)
    );
  }
  // candles that float about
  const candles = wide
    ? [
        [0.4, 0.2, 0.8],
        [0.6, 0.33, 0.62],
        [0.51, 0.47, 0.9],
        [0.645, 0.6, 0.72],
        [0.045, 0.4, 0.7],
      ]
    : [
        [0.07, 0.42, 0.62],
        [0.935, 0.5, 0.7],
        [0.1, 0.68, 0.5],
        [0.5, 0.085, 0.6],
        [0.9, 0.735, 0.54],
      ];
  // (a candle, and its flame)
  candles.forEach(([x, y, q], i) => {
    h += el(
      'haunted-float',
      { left: `${fx(W * x)}px`, top: `${fx(H * y)}px`, '--up': `${fx(M * -0.03)}px`, ...timing(r, 3.4, 5.2) },
      sprite('', -36 * u * q, -62 * u * q, 72 * u * q, 102 * u * q, '-36 -62 72 102', CANDLE) +
        sprite('haunted-flame', -9 * u * q, -50 * u * q, 18 * u * q, 32 * u * q, '-9 -31 18 32', FLAME, {
          '--delay': `${-0.23 * i}s`,
        })
    );
  });
  // the ghosts, each on its way through the walls and out again: [from x, y, to x, y, how big]
  const ways = wide
    ? [
        [0.13, 0.5, 0.4, 0.36, 1],
        [0.62, 0.62, 0.83, 0.16, 0.86],
        [0.36, 0.915, 0.68, 0.91, 0.8],
        [0.27, 0.3, 0.05, 0.2, 0.9],
        [0.28, 0.7, 0.55, 0.52, 0.95],
      ]
    : [
        [0.72, 0.56, 0.1, 0.5, 0.86],
        [0.7, 0.36, 0.9, 0.13, 0.7],
        [0.1, 0.955, 0.8, 0.95, 0.72],
        [0.2, 0.46, 0.13, 0.2, 0.78],
        [0.42, 0.7, 0.88, 0.62, 0.86],
      ];
  let loners = '';
  // (one ghost)
  LONERS.forEach((art, i) => {
    const [x0, y0, x1, y1, q] = ways[i];
    loners += el(
      'haunted-ghost',
      {
        left: `${fx(W * x0)}px`,
        top: `${fx(H * y0)}px`,
        '--dx': `${fx(W * (x1 - x0))}px`,
        '--dy': `${fx(H * (y1 - y0))}px`,
        '--d': `${[17, 19, 15, 21, 18][i]}s`,
        '--delay': `${[-5, -12, -4, -9, -15][i]}s`,
        '--rest': [0.55, 0.8, 0.54, 0.75, 0.6][i], // (the dog in the open gate)
      },
      sprite('haunted-bob', -62 * u * q, -108 * u * q, 124 * u * q, 176 * u * q, '-62 -108 124 176', art, {
        '--delay': `${-0.8 * i}s`,
      })
    );
  });
  h += el('haunted-loners', {}, loners);

  // and nearer fog, and the fence and its gate in front of everything
  h += fog(r, p, 1);
  const top = gateFoot - 176 * gu;
  h += sprite('', 0, top, W, H - top, `0 ${fx(top)} ${fx(W)} ${fx(H - top)}`, fence(W, W / 2, gateFoot, gu));
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. Every window
 * lights up, the door opens, and four couples of ghosts come out to waltz round
 * the house, with candles, bats and music.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.haunted-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 1.7);
  const layer = document.createElement('div');
  layer.className = 'haunted-win';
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

/** The win: every window lights up, the door opens, and couples come out to waltz round the house, with candles, bats and music. (The windows, the door and the pumpkins do their part in the stylesheet.) */
function drawWin(r, W, H) {
  const p = layout.haunted;
  if (!p) return '';
  const { M, wide, ground, hx, s, u } = p;
  let h = '';
  // light from the windows, on the walls round them and on the steps
  const lit = [
    ...WINDOWS.map(({ at: [x, y, w, tall] }) => [...sag(x, y - tall / 2), w * 1.7, tall * 1.05]),
    [0, -84, 74, 84],
    [0, 8, 120, 34],
  ];
  h += sprite(
    'haunted-warmth',
    hx - 210 * s,
    ground - 520 * s,
    420 * s,
    570 * s,
    '-210 -520 420 570',
    lit.map(([x, y, a, b]) => oval(x, y, a, 'url(#haunted-flicker)', b)).join('')
  );
  // bats, out of the tower
  const [tx, ty] = [hx - 133 * s, ground - 470 * s];
  const n = wide ? 10 : 8;
  for (let i = 0; i < n; i++) {
    const q = M * between(r, 0.0008, 0.0015);
    const a = ((i + between(r, 0.1, 0.9)) / n) * Math.PI * 1.25 - Math.PI * 0.72;
    const far = Math.max(W, H) * between(r, 0.55, 0.85);
    h += el(
      'haunted-out',
      {
        left: `${fx(tx)}px`,
        top: `${fx(ty)}px`,
        '--dx': `${fx(Math.sin(a) * far)}px`,
        '--dy': `${fx(-Math.cos(a) * far)}px`,
        '--t': `${fx(0.1 + between(r, 0, 1.1))}s`,
      },
      beating(q, 0.17 + i * 0.012)
    );
  }
  // candles rise from the lawn
  const candles = wide ? 11 : 8;
  for (let i = 0; i < candles; i++) {
    const q = u * between(r, 0.6, 1.05);
    h += sprite(
      'haunted-rise',
      W * ((i + between(r, 0.15, 0.85)) / candles) - 36 * q,
      ground + M * between(r, 0.02, 0.16) - 60 * q,
      72 * q,
      102 * q,
      '-36 -62 72 102',
      CANDLE + put(FLAME, 0, -19, 1),
      {
        '--by': `${fx(-H * between(r, 0.42, 0.95))}px`,
        '--a': deg(between(r, -9, 9)),
        '--t': `${fx(between(r, 0.2, 1.7))}s`,
      }
    );
  }
  // music
  for (let i = 0; i < 9; i++) {
    const q = u * between(r, 0.75, 1.15);
    h += sprite(
      'haunted-note',
      hx + between(r, -0.24, 0.24) * M,
      ground - between(r, 40, 330) * s,
      44 * q,
      44 * q,
      '-22 -26 44 44',
      NOTES[i % 2],
      {
        '--dx': `${fx(M * between(r, -0.3, wide ? 0.6 : 0.3))}px`,
        '--dy': `${fx(-H * between(r, 0.2, 0.42))}px`,
        '--a': deg(between(r, -24, 24)),
        '--t': `${fx(0.35 + i * 0.27)}s`,
      }
    );
  }
  // The couples: each comes out of the door, small, and then goes round in a ring, nearer and
  // bigger at the bottom. One element for each thing it does: come out, go to and fro, and up
  // and down.
  const [cx, cy] = [W * 0.5, H * (wide ? 0.55 : 0.53)];
  const [rx, ry] = wide ? [W * 0.39, H * 0.31] : [W * 0.31, H * 0.355];
  const round = 5.6; // seconds for the whole ring
  const spin = 2.1; // and for the two to go once round each other
  // (one couple)
  COUPLES.forEach(([one, other], i) => {
    const q = u * (wide ? 1.15 : 0.92);
    const from = i / COUPLES.length;
    /** A dancer: `art`, `late` seconds behind. cls: which of them, and so when it's seen. */
    const dancer = (cls, art, late) =>
      el(
        cls,
        { '--by': `${fx(27 * q)}px`, '--d': `${spin}s`, '--delay': `${fx(-0.4 * i - late)}s` },
        sprite('', -58 * q, -80 * q, 116 * q, 146 * q, '-58 -80 116 146', art)
      );
    h += el(
      'haunted-come',
      {
        left: `${fx(cx)}px`,
        top: `${fx(cy)}px`,
        '--dx': `${fx(hx - cx)}px`,
        '--dy': `${fx(ground - 70 * s - cy)}px`,
        '--t': `${fx(0.25 + i * 0.16)}s`,
      },
      el(
        'haunted-tofro',
        { '--by': `${fx(rx)}px`, '--d': `${round / 2}s`, '--delay': `${fx(-round * (from + 0.02))}s` },
        el(
          'haunted-updown',
          { '--by': `${fx(ry)}px`, '--d': `${round / 2}s`, '--delay': `${fx(-round * (from + 0.27))}s` },
          // (one of the two is there twice, behind the other and in front, and seen where it should be)
          dancer('haunted-partner haunted-behind', other, 0) +
            dancer('haunted-partner', one, spin / 2) +
            dancer('haunted-partner haunted-before', other, 0)
        )
      )
    );
  });
  return h;
}

// ---------------- one thing at a time ----------------

/** The mansion, `size` px tall. A light comes on in one window after another. (`lightUp` lights them all.) */
export function mansion(size) {
  const k = (size * 0.96) / 690;
  const [x, ground] = [size / 2, size * 0.97];
  /** Something in it, in the box [left, top, wide, tall] of the house's units. */
  const part = (cls, art, [bx, by, bw, bh], vars = {}, dx = 0, dy = 0) =>
    sprite(
      cls,
      x + (dx + bx) * k,
      ground + (dy + by) * k,
      bw * k,
      bh * k,
      `${bx} ${by} ${bw} ${bh}`,
      art,
      vars
    );
  const [vx, vy] = sag(-133, -654);
  let out =
    screen(
      oval(x, ground, 205 * k, '#000', 9 * k, 0.4) +
        put(HOUSE + PORCH, x, ground, k) +
        put(POLE, x + sag(-133, -638)[0] * k, ground + sag(-133, -638)[1] * k, k)
    ) +
    part('haunted-vane', put(VANE, 0, 0, 1.15), [-34, -23, 68, 28], {}, vx, vy) +
    part('haunted-hall', HALL, [-32, -150, 64, 116]) +
    part('haunted-door', DOOR, [-32, -150, 64, 116], { 'transform-origin': '3% 50%' });
  WINDOWS.forEach((one, i) => {
    // (a window with its light on)
    const [wx, wy, w, tall] = one.at;
    out += part('haunted-window', litWindow(one), [wx - w / 2 - 22, wy - tall - 12, w + 44, tall + 26], {
      '--delay': `${fx([0, 2, 5, 8, 3, 9, 6, 1, 7, 4][i] * 2.6 - 26)}s`,
      '--rest': i % 4 === 0 ? 1 : 0,
      '--t': `${fx(0.05 + (-wy / 440) * 0.6)}s`,
    });
  });
  return painted(size, size, out, 'haunted-home');
}
/** Light all of a mansion's windows and open its door, for four seconds: place is the element it was put in. */
export function lightUp(place) {
  const home = place.querySelector('.haunted-home');
  if (!home || home.classList.contains('haunted-party') || still()) return;
  home.classList.add('haunted-party');
  setTimeout(() => home.classList.remove('haunted-party'), 4000);
}

/** A ghost, `size` px tall, bobbing: 'gentleman', 'lady', 'granny', 'grandpa', 'boy', 'girl', 'dog' or 'cat'. */
export function spirit(size, who = 'gentleman') {
  const art = {
    gentleman: ghost(GENT),
    lady: ghost({ ...LADY, mouth: 'sing' }),
    granny: ghost(GRANNY),
    grandpa: ghost(GRANDPA),
    boy: ghost({ ...BOY, behind: BALLOON, mouth: 'o' }),
    girl: ghost(GIRL),
    dog: DOG,
    cat: CAT,
  }[who];
  const tall = { gentleman: 128, boy: 162, grandpa: 122 }[who] ?? 114;
  const k = (size * 0.9) / tall;
  return painted(
    size,
    size,
    sprite(
      'haunted-bob haunted-whole',
      0,
      0,
      size,
      size,
      `0 0 ${size} ${size}`,
      put(art, size * (who === 'boy' ? 0.42 : 0.5), size * 0.95 - 47 * k, k)
    )
  );
}

/** Two ghosts waltzing, `size` px across. couple: 0 to 3, one of COUPLES. */
export function waltz(size, couple = 0) {
  const q = (size * 0.88) / 170;
  const [one, other] = COUPLES[couple];
  /** A dancer: `late` seconds behind. cls: when it's seen (one is there twice, behind the other and in front). */
  const dancer = (cls, art, late) =>
    el(
      cls,
      { left: '50%', top: '53%', '--by': `${fx(27 * q)}px`, '--d': '2.6s', '--delay': `${-late}s` },
      sprite('', -58 * q, -80 * q, 116 * q, 146 * q, '-58 -80 116 146', art)
    );
  return painted(
    size,
    size,
    dancer('haunted-partner haunted-behind', other, 0) +
      dancer('haunted-partner', one, 1.3) +
      dancer('haunted-partner haunted-before', other, 0)
  );
}

/** A pumpkin with a face, `size` px across, lit from inside. face: 0, 1 or 2. (`hop` makes it hop.) */
export function jackOLantern(size, face = 0) {
  const k = (size * 0.9) / 86;
  const foot = size * 0.88;
  return painted(
    size,
    size,
    screen(oval(size / 2, foot, 40 * k, '#000', 5 * k, 0.4)) +
      sprite('haunted-gourd', 0, 0, size, size, `0 0 ${size} ${size}`, put(pumpkin(face), size / 2, foot, k))
  );
}
/** Make a pumpkin hop for two seconds: place is the element it was put in. */
export function hop(place) {
  const one = place.querySelector('.haunted-gourd');
  if (!one || one.classList.contains('haunted-glad') || still()) return;
  one.classList.add('haunted-glad');
  setTimeout(() => one.classList.remove('haunted-glad'), 2100);
}

/** A candle that floats in the air, `size` px tall. */
export function floatingCandle(size) {
  const k = (size * 0.9) / 100;
  const [x, y] = [size / 2, size * 0.6];
  return painted(
    size,
    size,
    el(
      'haunted-float',
      {
        left: `${fx(x)}px`,
        top: `${fx(y)}px`,
        '--up': `${fx(size * -0.04)}px`,
        '--d': '3.8s',
        '--delay': '0s',
      },
      sprite('', -36 * k, -62 * k, 72 * k, 102 * k, '-36 -62 72 102', CANDLE) +
        sprite('haunted-flame', -9 * k, -50 * k, 18 * k, 32 * k, '-9 -31 18 32', FLAME, { '--delay': '0s' })
    )
  );
}

/** A bat, `size` px across, flying on the spot. */
export function bat(size) {
  const middle = `${fx(size / 2)}px`;
  return painted(size, size, el('', { left: middle, top: middle }, beating((size * 0.94) / 92, 0.32)));
}

/** A spider on its thread, `size` px tall, going down and up again. */
export function spider(size) {
  const k = (size * 0.4) / 44;
  return painted(
    size,
    size,
    sprite(
      'haunted-spider',
      size / 2 - 22 * k,
      size * 0.44 - 160 * k,
      44 * k,
      180 * k,
      '-22 -160 44 180',
      line('M0-160V0', '#a9c6a0', 0.9, 0.7) + SPIDER,
      { '--by': `${fx(size * 0.36)}px` }
    ),
    'haunted-cut'
  );
}

/** One of the mansion's windows with its light on, `size` px tall. who: 'witch', 'waving', 'plant', 'cage', 'cat' or 'candles'. */
export function windowWith(size, who = 'witch') {
  const at = [0, 0, 42, 78, 'round'];
  const k = (size * 0.86) / 106;
  return painted(
    size,
    size,
    screen(put(windowFrame({ at, who }) + litWindow({ at, who }), size / 2, size * 0.88, k))
  );
}

/** The iron fence, and the arch over its gate with the name on it, across a box of `w` x `h` px. */
export function gate(w, h) {
  const u = Math.min(w / 300, h / 184);
  return painted(w, h, screen(fence(w, w / 2, h - 5 * u, u)), 'haunted-cut');
}

/** An old bare tree, `size` px tall, with a swing that moves by itself. */
export function oldTree(size) {
  const r = seeded(21);
  const [x, foot] = [size * 0.6, size * 0.99];
  const u = size / 480;
  return painted(
    size,
    size,
    screen(
      oval(x, foot, size * 0.2, '#0a100b', size * 0.022) +
        area(
          branch(r, x, foot, -5, size * 1.02, size * 0.14, 3, -1.2) +
            branch(r, x - size * 0.012, foot - size * 0.32, -56, size * 0.6, size * 0.07, 2, -3) +
            branch(r, x + size * 0.012, foot - size * 0.4, 40, size * 0.5, size * 0.06, 2, 3),
          '#0a100b'
        )
    ) +
      sprite(
        'haunted-swing',
        size * 0.33 - 22 * u * 1.6,
        size * 0.54,
        44 * u * 1.6,
        104 * u * 1.6,
        '-22 0 44 104',
        line('M-13 0V96M13 0V96', '#0a100b', 2) +
          area('M-20 94H20V101H-20Z', '#0a100b') +
          line('M-20 94H20', '#7f9c74', 1.2),
        { 'transform-origin': '50% 0' }
      )
  );
}

/** A rocking chair, `size` px tall, that rocks by itself. */
export function rockingChair(size) {
  const k = (size * 0.9) / 68;
  return painted(
    size,
    size,
    screen(oval(size / 2, size * 0.94, 24 * k, '#000', 2.4 * k, 0.35)) +
      sprite(
        'haunted-rock',
        size / 2 - 26 * k,
        size * 0.94 - 62 * k,
        52 * k,
        68 * k,
        '-26 -62 52 68',
        CHAIR,
        { 'transform-origin': '50% 92%' }
      )
  );
}

/** A lantern that hangs from the ceiling, `size` px tall, swinging. */
export function lantern(size) {
  const k = (size * 0.86) / 48;
  return painted(
    size,
    size,
    sprite('haunted-hang', size / 2 - 32 * k, 0, 64 * k, 64 * k, '-32 -2 64 64', LANTERN, {
      'transform-origin': '50% 2%',
    }),
    'haunted-cut'
  );
}

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

const WALL = '#33422f';

const SEAM = '#1c261c';

const TRIM = '#66795a';

const ROOF = '#1d2820';

const NIGHT = '#0b110d';

const MOONLIT = '#c9efae';

const INK = '#16251b';

/** Where the point (x, y) of the house has got to by now. */
function sag(x, y) {
  const up = -y / 640;
  return [
    x + 15 * Math.sin(up * 5.2 + 0.2) * Math.max(0, up) ** 0.7,
    y + 3 * Math.sin(x / 46 + 1) * Math.min(1, Math.max(0, up * 5)),
  ];
}

/** A shape through these corners ([x, y] each), as crooked as the house. open: a line, not a shape. */
function crooked(corners, open = false) {
  let d = '';
  // (from this corner to the next, in short steps)
  corners.forEach(([x, y], i) => {
    const [x1, y1] = corners[(i + 1) % corners.length];
    const steps =
      open && i === corners.length - 1 ? 1 : Math.max(1, Math.ceil(Math.hypot(x1 - x, y1 - y) / 24));
    for (let s = 0; s < steps; s++) {
      const [a, b] = sag(x + ((x1 - x) * s) / steps, y + ((y1 - y) * s) / steps);
      d += `${d ? 'L' : 'M'}${fx(a)} ${fx(b)}`;
    }
  });
  return open ? d : `${d}Z`;
}

/** A wall or a board from x0 to x1, its foot at y0 and its top at y1. */
function wall(x0, x1, y0, y1) {
  return crooked([
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
  ]);
}

/** Lines across a wall from x0 to x1, every `step` from y0 up to y1. edge(y): how much narrower it is at y, for a roof. */
function boards(x0, x1, y0, y1, step, edge = () => 0) {
  let d = '';
  for (let y = y0 - step; y > y1; y -= step)
    d += crooked(
      [
        [x0 + edge(y), y],
        [x1 - edge(y), y],
      ],
      true
    );
  return d;
}

/**
 * The opening of a window or a door, its foot in the middle at (x, y), `w` wide and `h` tall. top:
 * 'round', 'point' (like a church's), or 'ball' for a round window. `more`: how much bigger all round.
 */
function opening([x, y, w, h, top], more = 0) {
  const a = w / 2 + more;
  if (top === 'ball')
    return crooked(
      // (points round it)
      Array.from({ length: 16 }, (_, i) => [
        x + Math.sin((i * Math.PI) / 8) * a,
        y - h / 2 - Math.cos((i * Math.PI) / 8) * (h / 2 + more),
      ])
    );
  const spring = y - h + w * (top === 'point' ? 0.8 : 0.5); // where its arch begins
  const arch = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    if (top === 'point') {
      // (two arcs that meet in a point)
      const s = t < 0.5 ? -1 : 1;
      const u = Math.abs(t - 0.5) * 2;
      arch.push([
        x + s * a * Math.sin((u * Math.PI) / 2) ** 0.9,
        spring - (w * 0.8 + more * 1.3) * (1 - u ** 1.7),
      ]);
    } else arch.push([x - Math.cos(t * Math.PI) * a, spring - Math.sin(t * Math.PI) * (w * 0.5 + more)]);
  }
  return crooked([[x - a, y + more], ...arch, [x + a, y + more]]);
}

// The windows, from the ground up: [x, y, wide, tall, top] each, and what's seen in it when there's light
const WINDOWS = [
  { at: [-104, -64, 42, 80, 'round'], who: 'cat' },
  { at: [104, -64, 42, 80, 'round'], who: 'candles' },
  { at: [-132, -222, 40, 80, 'point'], who: 'witch' },
  { at: [-46, -222, 38, 74, 'round'], who: 'waving' },
  { at: [28, -222, 38, 74, 'round'], who: 'plant' },
  { at: [104, -222, 38, 74, 'round'], who: 'cage' },
  { at: [-132, -342, 36, 72, 'point'], who: 'candles' },
  { at: [-26, -337, 30, 50, 'round'], who: 'waving' },
  { at: [76, -337, 30, 50, 'round'], who: 'cat' },
  { at: [-132, -434, 30, 30, 'ball'], who: '' },
];

/** The bars across a window, and the glass itself in the colour `glass`. */
function pane({ at }, glass, bar) {
  const [x, y, w, h, top] = at;
  const mid = top === 'ball' ? y - h / 2 : y - h * 0.5;
  return (
    area(opening(at), glass) +
    line(
      crooked(
        [
          [x, y],
          [x, y - h],
        ],
        true
      ) +
        crooked(
          [
            [x - w / 2, mid],
            [x + w / 2, mid],
          ],
          true
        ),
      bar,
      2.2
    )
  );
}

/** A dark window in its frame: a sill below, and a brow over it. */
function windowFrame(one) {
  const [x, y, w, h, top] = one.at;
  const brow =
    top === 'ball'
      ? ''
      : line(
          crooked(
            [
              [x - w / 2 - 7, y - h + w * 0.36],
              [x - w * 0.3, y - h - 5],
              [x, y - h - 10],
              [x + w * 0.3, y - h - 5],
              [x + w / 2 + 7, y - h + w * 0.36],
            ],
            true
          ),
          '#4f6047',
          4.4
        );
  return (
    brow +
    area(opening(one.at, 4.6), TRIM) +
    pane(one, NIGHT, TRIM) +
    // (a little moonlight on the glass)
    area(
      crooked([
        [x - w * 0.1, y - h * 0.14],
        [x + w * 0.24, y - h * 0.14],
        [x + w * 0.4, y - h * 0.66],
        [x + w * 0.08, y - h * 0.66],
      ]),
      '#a7d9a4',
      0.1
    ) +
    (top === 'ball' ? '' : area(wall(x - w / 2 - 8, x + w / 2 + 8, y + 9, y + 3), '#7d9170'))
  );
}

/** Rows of round shingles between the heights y0 and y1; span(y): [from, to] of the roof there. */
function shingles(y0, y1, step, span) {
  let d = '';
  for (let y = y0, j = 0; y > y1; y -= step, j++) {
    const [a, b] = span(y);
    const n = Math.max(1, Math.round((b - a) / 11));
    const w = (b - a) / n;
    for (let i = 0; i < n; i++) {
      const x = a + (i + (j % 2 ? 0.5 : 0)) * w;
      if (x + w > b + 0.1) continue;
      const [p, q, m] = [sag(x, y - step), sag(x + w, y - step), sag(x + w / 2, y)];
      d += `M${fx(p[0])} ${fx(p[1])}Q${fx(p[0])} ${fx(m[1])} ${fx(m[0])} ${fx(m[1])}Q${fx(q[0])} ${fx(m[1])} ${fx(q[0])} ${fx(q[1])}`;
    }
  }
  return d;
}

/** The side of the tower's pointed hat at the height y: how far from its middle. */
function hatAt(y) {
  const t = Math.min(1, Math.max(0, (-y - 474) / 168));
  return 60 * (1 - t) ** 1.9 + 2;
}

/** The side of the big roof at the height y: how far in from its foot. */
function slope(y) {
  const t = Math.min(1, Math.max(0, (-y - 318) / 102));
  return 24 * Math.sqrt(t);
}

/** All of the house but its ground floor, and the windows in the dark. */
const HOUSE = (() => {
  let h = '';
  /** A chimney `w` wide, its middle at x, from y0 up to y1. */
  const chimney = (x, y0, y1, w) =>
    area(wall(x - w / 2, x + w / 2, y0, y1), '#2a3528') +
    line(boards(x - w / 2, x + w / 2, y0, y1, 7), SEAM, 1.1, 0.8) +
    area(wall(x - w / 2 - 4, x + w / 2 + 4, y1 + 9, y1), '#46573f') +
    line(
      crooked(
        [
          [x + w / 2, y0],
          [x + w / 2, y1 + 10],
        ],
        true
      ),
      MOONLIT,
      1.6,
      0.5
    );
  h += chimney(104, -400, -492, 24) + chimney(-52, -400, -462, 18);
  // the big roof, with an iron railing on top
  const roof = [
    [-96, -312],
    [166, -312],
    [158, -322],
    ...[-340, -360, -380, -400, -420].map((y) => [158 - slope(y), y]),
    [-90, -420],
  ];
  let rail = '';
  for (let x = -84; x <= 132; x += 9)
    rail += crooked(
      [
        [x, -420],
        [x, -434 - (x % 27 === 0 ? 7 : 0)],
      ],
      true
    );
  h +=
    line(
      rail +
        crooked(
          [
            [-84, -430],
            [134, -430],
          ],
          true
        ),
      '#141c16',
      1.8
    ) +
    area(crooked(roof), 'url(#haunted-roof)') +
    line(
      shingles(-320, -416, 11, (y) => [-94, 158 - slope(y)]),
      '#0e1511',
      1.3
    ) +
    line(
      crooked(
        [-318, -340, -360, -380, -400, -420].map((y) => [158 - slope(y), y]),
        true
      ),
      MOONLIT,
      2.4,
      0.6
    );
  // the walls: two floors of boards
  h +=
    area(wall(-150, 150, -30, -316), 'url(#haunted-wall)') +
    line(boards(-150, 150, -30, -314, 8.6), SEAM, 1.3, 0.75) +
    area(wall(143, 151, -30, -316), '#54674a') +
    line(
      crooked(
        [
          [151, -30],
          [151, -314],
        ],
        true
      ),
      MOONLIT,
      2,
      0.6
    ) +
    // under the roof: a ledge on brackets
    area(wall(-156, 164, -308, -320), '#55694b') +
    line(
      // (a bracket)
      Array.from({ length: 19 }, (_, i) =>
        crooked(
          [
            [-84 + i * 13, -306],
            [-84 + i * 13, -298],
          ],
          true
        )
      ).join(''),
      '#55694b',
      4
    );
  // the dormers, small roofs of their own on the big one
  for (const one of WINDOWS.slice(7, 9)) {
    const [x, y, w] = one.at;
    h +=
      area(
        crooked([
          [x - w / 2 - 9, y + 8],
          [x + w / 2 + 9, y + 8],
          [x + w / 2 + 9, y - 44],
          [x, y - 76],
          [x - w / 2 - 9, y - 44],
        ]),
        '#3d4e38'
      ) +
      line(
        crooked(
          [
            [x - w / 2 - 17, y - 38],
            [x, y - 80],
            [x + w / 2 + 17, y - 38],
          ],
          true
        ),
        '#2c3a2e',
        7
      ) +
      line(
        crooked(
          [
            [x + 1, y - 82],
            [x + w / 2 + 17, y - 41],
          ],
          true
        ),
        MOONLIT,
        1.8,
        0.6
      );
  }
  // the tower, and its pointed hat with a bat for a weathervane (that turns: see VANE)
  h +=
    area(wall(-178, -88, -30, -478), 'url(#haunted-tower)') +
    line(boards(-178, -88, -30, -476, 8.6), SEAM, 1.3, 0.75) +
    line(
      crooked(
        [
          [-88, -200],
          [-88, -470],
        ],
        true
      ),
      MOONLIT,
      2,
      0.55
    ) +
    area(wall(-184, -82, -398, -406), '#55694b') +
    area(wall(-186, -80, -466, -478), '#55694b');
  const heights = Array.from({ length: 15 }, (_, i) => -474 - i * 12);
  h +=
    area(
      crooked([
        ...heights.map((y) => [-133 - hatAt(y), y]),
        ...[...heights].reverse().map((y) => [-133 + hatAt(y), y]),
      ]),
      'url(#haunted-roof)'
    ) +
    line(
      shingles(-476, -628, 11, (y) => [-133 - hatAt(y), -133 + hatAt(y)]),
      '#0e1511',
      1.3
    ) +
    line(
      crooked(
        heights.map((y) => [-133 + hatAt(y), y]),
        true
      ),
      MOONLIT,
      2.4,
      0.65
    );
  h += WINDOWS.slice(2).map(windowFrame).join('');
  // a window with a board nailed over it, and one shutter that hangs by one hinge
  const [bx, by] = WINDOWS[5].at;
  h +=
    line(
      crooked(
        [
          [bx - 28, by - 26],
          [bx + 27, by - 46],
        ],
        true
      ),
      '#6d5f45',
      9
    ) +
    oval(...sag(bx - 23, by - 28), 1.4, '#221c12') +
    oval(...sag(bx + 22, by - 44), 1.4, '#221c12');
  const [sx, sy] = sag(WINDOWS[3].at[0] - 26, WINDOWS[3].at[1] - 62);
  h += `<g transform="translate(${fx(sx)} ${fx(sy)}) rotate(13)">${area('M-13 0H2V62H-13Z', '#4c5f3f')}${line('M-11 8H0M-11 15H0M-11 22H0M-11 29H0M-11 36H0M-11 43H0M-11 50H0', '#26321f', 1.6)}</g>`;
  return h;
})();

/** The ground floor, in front of the rest: its windows, the porch on its posts, and the steps. What's behind the door is dark; the door itself is DOOR. */
const PORCH = (() => {
  let h = WINDOWS.slice(0, 2).map(windowFrame).join('');
  h +=
    area(opening([0, -36, 60, 110, 'round'], 7), '#4f6047') +
    area(opening([0, -36, 60, 110, 'round']), '#0b110d');
  // the lattice under the porch: things live in there
  h += area(wall(-188, 188, 2, -30), '#0c130e');
  let lattice = '';
  for (let x = -188; x < 166; x += 11)
    lattice +=
      crooked(
        [
          [x, 2],
          [x + 24, -30],
        ],
        true
      ) +
      crooked(
        [
          [x + 24, 2],
          [x, -30],
        ],
        true
      );
  h += line(lattice, '#3b4a35', 2.2);
  h += area(wall(-194, 194, -28, -38), '#5c6f4f') + line(boards(-194, 194, -28, -34, 3), '#2b3827', 1);
  // posts, a railing with a few bars gone, and wooden lace under the porch's roof
  let rail = '';
  for (const [a, b] of [
    [-178, -58],
    [58, 178],
  ]) {
    for (let x = a + 8, i = 0; x < b - 4; x += 10, i++)
      if (![3, 8].includes(i) || a > 0)
        rail += crooked(
          [
            [x, -38],
            [x + (i === 5 ? 5 : 0), -64],
          ],
          true
        );
    rail += crooked(
      [
        [a, -65],
        [b, -65],
      ],
      true
    );
  }
  h += line(rail, '#55684a', 3);
  for (const x of [-180, -118, -58, 58, 118, 180]) {
    h +=
      area(wall(x - 4, x + 4, -36, -168), '#6b7f5e') +
      area(wall(x - 6.5, x + 6.5, -36, -46), '#6b7f5e') +
      area(wall(x - 6.5, x + 6.5, -148, -156), '#6b7f5e') +
      line(
        crooked(
          [
            [x + 3.4, -46],
            [x + 3.4, -150],
          ],
          true
        ),
        MOONLIT,
        1.3,
        0.45
      );
    // (its brackets)
    for (const s of [-1, 1]) {
      const [[a, b], [c, d]] = [sag(x + s * 4, -146), sag(x + s * 24, -166)];
      h += line(`M${fx(a)} ${fx(b)}Q${fx(c)} ${fx(b)} ${fx(c)} ${fx(d)}`, '#6b7f5e', 3.4);
    }
  }
  h +=
    area(
      crooked([
        [-202, -164],
        [202, -164],
        [178, -200],
        [-178, -200],
      ]),
      'url(#haunted-roof)'
    ) +
    line(
      shingles(-170, -198, 9.6, (y) => [-200 + (-y - 164) * 0.6, 200 - (-y - 164) * 0.6]),
      '#0e1511',
      1.3
    );
  let lace = '';
  for (let x = -198; x < 197; x += 12.4) {
    const [[a, b], [c, d]] = [sag(x, -164), sag(x + 12.4, -164)];
    lace += `M${fx(a)} ${fx(b)}Q${fx((a + c) / 2)} ${fx((b + d) / 2 + 17)} ${fx(c)} ${fx(d)}Z`;
  }
  h +=
    area(lace, '#6b7f5e') +
    line(
      crooked(
        [
          [-203, -165],
          [203, -165],
        ],
        true
      ),
      '#7d9170',
      5
    );
  // the steps
  for (let i = 0; i < 4; i++)
    h +=
      area(
        `M${-36 - i * 5} ${-37 + i * 9.6}H${36 + i * 5}V${-28 + i * 9.6}H${-36 - i * 5}Z`,
        i % 2 ? '#4a5a42' : '#516348'
      ) + line(`M${-36 - i * 5} ${-36.6 + i * 9.6}H${36 + i * 5}`, '#869a78', 1.8);
  // a spider's web in a corner of the porch
  const [wx, wy] = sag(-176, -158);
  h += `<g transform="translate(${fx(wx)} ${fx(wy)})">${line('M0 0L40 4M0 0L34 20M0 0L20 34M0 0L4 40M13 1.4Q11 7 11 6.6Q6 11 6.8 11.6Q3 12 1.4 13M26 2.6Q22 12 22.4 13.4Q12 21 13.6 22.6Q6 24 2.8 26M38 4Q32 17 32.6 19.4Q18 30 19.4 33Q10 34 4 38', '#a9c6a0', 0.9, 0.6)}</g>`;
  return h;
})();

/** The front door, shut. Its hinges are at x = -30. */
const DOOR =
  area(opening([0, -36, 60, 110, 'round']), '#4a2f22') +
  line(
    crooked(
      [
        [0, -36],
        [0, -145],
      ],
      true
    ),
    '#2c1a12',
    2
  ) +
  area(
    wall(-23, -6, -46, -82) + wall(6, 23, -46, -82) + wall(-23, -6, -90, -122) + wall(6, 23, -90, -122),
    '#38231a'
  ) +
  oval(4.6, -84, 2.6, '#e2a742') +
  // (a lion's face with a ring in its mouth, to knock with)
  oval(-14, -106, 5, '#c08a34') +
  `<circle cx="-14" cy="-99" r="4" style="stroke:#e2a742;stroke-width:1.7"/>` +
  oval(-15.8, -107, 0.8, '#2c1a12') +
  oval(-12.2, -107, 0.8, '#2c1a12');

/** What's behind it, with the lights on: a staircase, and pictures on the wall. */
const HALL =
  area(opening([0, -36, 60, 110, 'round']), 'url(#haunted-lit)') +
  area('M-29-36V-50H-17V-60H-5V-70H7V-80H19V-90H29V-36Z', '#9c5a22') +
  line('M-23-50V-74M-11-60V-84M1-70V-94M13-80V-104M-28-78L20-114', '#5c3212', 2.4) +
  area('M-22-100H-8V-118H-22Z', '#5c3212') +
  area('M-19.6-102.4H-10.4V-115.6H-19.6Z', '#f7d99a') +
  oval(-15, -108, 2.8, '#5c3212', 3.6);

/** What's seen in a lit window, about the middle of its foot: dark shapes against the light, but for the ghost. */
const INSIDE = {
  /** A cat sitting on the sill. */
  cat: () =>
    area(
      'M-13 0C-14-10-11-20-5-25C-8-30-8-36-7.4-41L-2.6-36.6Q0-37.4 2.6-36.6L7.4-41C8-36 8-30 5-25C11-20 14-10 13 0Z',
      '#2b1408'
    ) +
    line('M12-2C19-3 20-12 15-17', '#2b1408', 3.4) +
    oval(-3, -31.6, 1.4, '#ffd98a') +
    oval(3, -31.6, 1.4, '#ffd98a'),
  /** Three candles in a stand. */
  candles: () =>
    area('M-1.6 0H1.6V-20H-1.6ZM-7 0H7V-3H-7Z', '#2b1408') +
    line('M-12-26C-12-16 12-16 12-26M0-18V-30', '#2b1408', 2.6) +
    area('M-14-27H-10V-36H-14ZM-2-31H2V-40H-2ZM10-27H14V-36H10Z', '#fff0c8') +
    area(
      'M-12-37C-15-41-12-45-12-47C-12-45-9-41-12-37ZM0-41C-3-45 0-49 0-51C0-49 3-45 0-41ZM12-37C9-41 12-45 12-47C12-45 15-41 12-37Z',
      '#fffbe6'
    ),
  /** A witch in her hat. */
  witch: () =>
    area(
      'M-15 0C-15-14-11-21-6-24C-9-28-9-31-8-34L-13-31L-8-37.6L-19-39Q-19-43-8-43C-4-52 0-62 9-65C7-61 9-59 12-58C7-56 6-50 7-44Q17-45 18-41L7-38.4C8-32 6-27 4-24.6C12-22 15-14 15 0Z',
      '#2b1408'
    ) + oval(-3.6, -34.6, 1.2, '#ffd98a'),
  /** A ghost that waves. */
  waving: () =>
    area('M-10 0V-22C-10-34-6-40 0-40C6-40 10-34 10-22V0L6-4L3 0L0-4L-3 0L-6-4Z', '#fff3d2') +
    line('M9-20C15-22 16-30 14-36', '#fff3d2', 5) +
    oval(-3.6, -28, 1.8, '#2b1408', 2.6) +
    oval(3.6, -28, 1.8, '#2b1408', 2.6) +
    oval(0, -21.6, 1.8, '#2b1408', 2.2),
  /** A plant in a pot. */
  plant: () =>
    area('M-8 0L-10-10H10L8 0Z', '#2b1408') +
    line('M0-10C-2-20-10-22-9-31M0-10C2-20 9-20 9-27', '#2b1408', 2.4) +
    area('M-18-36C-16-44-4-44-2-35L-7-37L-9-33L-12-37L-14-33Z', '#2b1408') +
    area('M-17-31C-14-26-5-26-3-32L-8-30L-10-32L-13-30Z', '#2b1408') +
    area('M2-32C3-39 15-39 17-31L13-33L10-29L7-33L5-29Z', '#2b1408') +
    area('M3-27C6-23 13-23 16-28L11-26L9-28Z', '#2b1408'),
  /** A bird's cage with a bat in it. */
  cage: () =>
    line(
      'M0-66V-50M-10-14V-34C-10-54 10-54 10-34V-14M-5-14V-46M0-14V-49M5-14V-46M-12-14H12M-11-34H11',
      '#2b1408',
      1.7
    ) +
    area(
      'M0-29C-4-33-9-31-10-25C-7-27-5-25-4-22L-2-25L0-20L2-25L4-22C5-25 7-27 10-25C9-31 4-33 0-29Z',
      '#2b1408'
    ),
};

/** A window with light in it, in a box about its own middle: what's added over the dark one. */
function litWindow(one) {
  const [x, y] = one.at;
  const [fx0, fy0] = sag(x, y);
  return (
    pane(one, 'url(#haunted-lit)', '#7a4a1c') +
    (one.who ? `<g transform="translate(${fx(fx0)} ${fx(fy0)})">${INSIDE[one.who]()}</g>` : '') +
    line(opening(one.at), '#ffd98e', 1.6, 0.7)
  );
}

const SHEET =
  'M0-46C19-46 29-31 29-9C29 10 32 25 39 38C33 44 28 36 22 36C16 36 14 47 7 47C1 47 0 37-6 37C-12 37-14 45-20 45C-27 45-28 35-37 40C-32 25-29 10-29-9C-29-31-19-46 0-46Z';

/**
 * A ghost. wears: what's drawn on it. behind: what's drawn behind it. arms: whether it has two.
 * mouth: 'smile', 'o', 'sing' or 'none'. lashes: long ones. shut: its eyes are shut, as it dances.
 */
function ghost({ wears = '', behind = '', arms = true, mouth = 'smile', lashes = false, shut = false }) {
  const lips = {
    smile: area('M-6-6Q0-1.6 6-6Q5 4 0 4Q-5 4-6-6Z', INK),
    o: oval(0, -1.6, 3.2, INK, 4.2),
    sing: oval(0, -1, 4.8, INK, 3.6) + oval(0, 0.6, 2.8, '#ff9d7a', 1.5),
    none: '',
  }[mouth];
  return (
    oval(0, 0, 56, 'url(#haunted-aura)', 64) +
    behind +
    (arms
      ? area('M-24-8C-36-12-44-5-43 3C-42 9-34 7-31 4C-29 2-26 4-24 6Z', '#d3f8d6') +
        area('M24-8C36-12 44-5 43 3C42 9 34 7 31 4C29 2 26 4 24 6Z', '#d3f8d6')
      : '') +
    area(SHEET, 'url(#haunted-ghost)') +
    (shut
      ? line('M-14.6-17Q-9.6-12-4.6-17M4.6-17Q9.6-12 14.6-17', INK, 2.3)
      : oval(-9.6, -17, 4.5, INK, 6.4) +
        oval(9.6, -17, 4.5, INK, 6.4) +
        oval(-11, -19.4, 1.5, '#fff') +
        oval(8.2, -19.4, 1.5, '#fff')) +
    oval(-17, -8, 4, '#ff9d5c', 2.6, 0.5) +
    oval(17, -8, 4, '#ff9d5c', 2.6, 0.5) +
    (lashes
      ? line(
          shut
            ? 'M-14.4-15.6L-17.6-13M-11.4-13.8L-13-10.4M14.4-15.6L17.6-13M11.4-13.8L13-10.4'
            : 'M-14-21.6L-17.4-24M-12-23.6L-14-26.8M14-21.6L17.4-24M12-23.6L14-26.8',
          INK,
          1.4
        )
      : '') +
    lips +
    wears
  );
}

const TOP_HAT =
  area('M-22-41Q0-49 22-41L21-36.6Q0-44 -21-36.6Z', '#17231b') +
  area('M-14-42L-16-68Q0-73 16-68L14-42Q0-46-14-42Z', '#1f2e24') +
  area('M-14.4-47L-15-53Q0-57.4 15-53L14.4-47Q0-51-14.4-47Z', '#ff9a3d');

const BOW_TIE = area('M0 12L-10 6.6V18ZM0 12L10 6.6V18Z', '#ff9a3d') + oval(0, 12.2, 2.6, '#ffc07f');

const MOUSTACHE = area(
  'M0-7.6C-3-11-9-10-12-6C-8-5.4-3-4.4 0-6.4C3-4.4 8-5.4 12-6C9-10 3-11 0-7.6Z',
  '#3a4b3c'
);

const HAIR_BOW =
  area('M10-42C4-52-6-54-8-46C-9-38 2-38 10-42ZM10-42C18-52 28-50 28-43C27-35 17-37 10-42Z', '#ff9a3d') +
  oval(10, -42.6, 3.6, '#ffc07f');

const PEARLS = Array.from({ length: 9 }, (_, i) => {
  // (a pearl)
  const a = ((i - 4) / 4) * 1.15;
  return oval(Math.sin(a) * 21, 4 + Math.cos(a) * 11, 2.1, '#fffbe9');
}).join('');

const GLASSES =
  `<g style="stroke:#3a4b3c;stroke-width:1.8"><circle cx="-9.6" cy="-17" r="8"/><circle cx="9.6" cy="-17" r="8"/></g>` +
  line('M-2-18Q0-20 2-18', '#3a4b3c', 1.8);

const BUN =
  oval(0, -51, 10, '#bfe6c4', 8.6) +
  oval(0, -51, 10, 'url(#haunted-ball)', 8.6) +
  line('M-14-49L14-55', '#ff9a3d', 2.4);

const NIGHTCAP =
  area(
    'M-21-36C-20-56 0-66 18-60C32-56 40-42 40-28C34-40 26-44 20-42C22-39 22-37 21-35Q0-44-21-36Z',
    '#ff9a3d'
  ) +
  line('M-14-46Q4-56 24-50M-4-54Q12-60 28-52', '#ffd2a0', 2.6, 0.8) +
  oval(40, -25, 6, '#fff3e2') +
  line('M-21-36Q0-45 21-35', '#fff3e2', 6);

const PROPELLER =
  area('M-19-38C-18-54 18-54 19-38Q0-46-19-38Z', '#ff9a3d') +
  area('M-6.6-42C-6-52 6-52 6.6-42Q0-44-6.6-42Z', '#4f9a78') +
  line('M0-50V-56', '#3a4b3c', 2) +
  area('M0-56C-6-61-16-60-18-57C-14-53-5-53 0-56ZM0-56C6-59 16-59 18-55C14-51 5-53 0-56Z', '#ffd35c');

/** A girl's hair, a bow round each side of it. */
const PIGTAILS = (() => {
  /** One side; s: -1 left, 1 right. */
  const one = (s) =>
    area(
      `M${s * 24}-34C${s * 38}-42 ${s * 46}-30 ${s * 40}-18C${s * 36}-14 ${s * 30}-20 ${s * 27}-26Z`,
      '#bfe6c4'
    ) + oval(s * 25, -33, 4, '#ff9a3d');
  return one(-1) + one(1);
})();

const BALLOON =
  line('M42 4C48-20 38-40 44-62', '#cfe9cf', 1.2) +
  area('M44-62L40-56H48Z', '#e0762a') +
  oval(44, -82, 17, '#ff9a3d', 21) +
  oval(44, -82, 17, 'url(#haunted-ball)', 21);

/** A dog's ghost, and a cat's. */
const DOG = ghost({
  arms: false,
  behind: line('M30 24C44 22 50 8 44-2', '#b9f0c2', 8),
  wears:
    area('M-22-40C-42-46-48-20-38-4C-32 2-25-8-23-20Z', '#a9e6b6') +
    area('M22-40C42-46 48-20 38-4C32 2 25-8 23-20Z', '#a9e6b6') +
    oval(0, -8, 11, '#effff0', 7.6) +
    oval(0, -12, 4.6, INK, 3.4) +
    line('M0-9V-5M0-5Q-4-1.4-7.4-3.6M0-5Q4-1.4 7.4-3.6', INK, 1.5) +
    area('M-3-2.6H3V3Q0 7-3 3Z', '#ff9d7a') +
    line('M-20 8Q0 18 20 8', '#ff9a3d', 5) +
    oval(0, 15, 4, '#ffd35c'),
  mouth: 'none',
});

const CAT = ghost({
  arms: false,
  behind:
    line('M-28 26C-46 26-50 8-42-4C-39-9-34-6-36-1', '#b9f0c2', 8) +
    area('M-26-26L-28-54L-8-43ZM26-26L28-54L8-43Z', '#c9f5cd') +
    area('M-23-33L-24.6-46L-14-41ZM23-33L24.6-46L14-41Z', '#ffb98f'),
  wears:
    area('M-3-11H3L0-7.6Z', '#ff9d7a') +
    line('M0-7.6Q-4-3-8-5.6M0-7.6Q4-3 8-5.6', INK, 1.5) +
    line('M-14-9L-34-13M-14-6L-34-4M14-9L34-13M14-6L34-4', '#f2fff0', 1.1),
  mouth: 'none',
});

const GENT = { wears: TOP_HAT + MOUSTACHE + BOW_TIE, mouth: 'none' };

const LADY = { wears: HAIR_BOW + PEARLS, lashes: true };

const GRANDPA = { wears: NIGHTCAP + MOUSTACHE, mouth: 'none' };

const GRANNY = { wears: BUN + GLASSES + PEARLS };

const BOY = { wears: PROPELLER };

const GIRL = { wears: PIGTAILS, lashes: true };

/** The ghosts that drift about by themselves. */
const LONERS = [
  ghost(GENT),
  ghost({ ...BOY, behind: BALLOON, mouth: 'o' }),
  DOG,
  ghost({ ...LADY, mouth: 'sing' }),
  ghost({ ...GRANNY, mouth: 'smile' }),
];

/** Who waltzes with whom in the win. */
const COUPLES = [
  [ghost({ ...GENT, shut: true }), ghost({ ...LADY, shut: true })],
  [ghost({ ...GRANNY, shut: true }), ghost({ ...GRANDPA, shut: true })],
  [DOG, CAT],
  [ghost({ ...BOY, shut: true }), ghost({ ...GIRL, shut: true, mouth: 'sing' })],
];

/** A pumpkin with a face, lit from inside: 84 wide, 74 tall, standing on (0, 0). face: 0, 1 or 2. */
const pumpkin = (face) =>
  line('M2-60C2-68 8-72 14-73', '#4d5f33', 7) +
  area('M0-60C-14-66-42-60-42-32C-42-8-26 1-12 0Q0 3 12 0C26 1 42-8 42-32C42-60 14-66 0-60Z', '#d96f1f') +
  area('M0-60C-9-64-22-54-22-31C-22-10-10 1 0 1.4C10 1 22-10 22-31C22-54 9-64 0-60Z', '#ee8a30') +
  area('M0-60C-5-61-8-52-8-31C-8-10-4 1 0 1.4C4 1 8-10 8-31C8-52 5-61 0-60Z', '#f6a04a') +
  area(
    'M0-60C-14-66-42-60-42-32C-42-8-26 1-12 0Q0 3 12 0C26 1 42-8 42-32C42-60 14-66 0-60Z',
    'url(#haunted-ball)'
  ) +
  area(
    [
      'M-24-36L-15-46L-7-35ZM24-36L15-46L7-35ZM-3-28L0-33L3-28ZM-26-22Q0-12 26-22Q21-4 8-5L5-10L0-4L-5-10L-10-5Q-21-6-26-22Z',
      'M-22-34A7 8 0 0 1-8-34ZM8-34A7 8 0 0 1 22-34ZM-4-28H4L0-24ZM-24-20H-14V-14H-6V-20H6V-14H14V-20H24Q18-5 0-5Q-18-5-24-20Z',
      'M-21-46A6 7 0 1 0-20.9-46ZM21-46A6 7 0 1 0 21.1-46ZM0-24A7 8 0 1 0 .1-24Z',
    ][face],
    'url(#haunted-inside)'
  );

/** A candle with its wax run down, and its flame: it hangs in the air about (0, 0). 26 wide, 70 tall. */
const CANDLE =
  oval(0, -26, 34, 'url(#haunted-flicker)') +
  area(
    'M-8-14C-8-18 8-18 8-14V20C8 25 5 24 5 28C5 32 1 32 1 27C1 24-2 25-2 31C-2 37-6 36-6 30C-6 26-8 26-8 22Z',
    '#efe6c8'
  ) +
  area(
    'M-8-14C-8-18 8-18 8-14V20C8 25 5 24 5 28C5 32 1 32 1 27C1 24-2 25-2 31C-2 37-6 36-6 30C-6 26-8 26-8 22Z',
    'url(#haunted-stick)'
  ) +
  oval(0, -14.6, 8, '#fffbe4', 2.6) +
  line('M0-14V-20', '#2b1b10', 1.8);

const FLAME =
  area('M0 0C-7-3-8-12-3-18C-1-21 0-25 0-30C3-24 8-17 7-9C6-3 3-1 0 0Z', '#ff9f38') +
  area('M0-1C-4-3-5-9-2-13C-.6-15 0-18 0-20C2-16 5-12 4-7C3.6-3 2-1.4 0-1Z', '#fff2b8');

/** A bat, its wings out, and with them down: 90 wide. */
const BATS = [
  'M0 9C-6 9-8 2-8-3L-7-13L-3-8H3L7-13L8-3C14-12 28-20 45-15C38-10 37-3 38 4C31-1 25 1 22 8C18 3 12 4 8 8C6 12 3 10 0 14C-3 10-6 12-8 8C-12 4-18 3-22 8C-25 1-31-1-38 4C-37-3-38-10-45-15C-28-20-14-12-8-3C-8 2-6 9 0 9Z',
  'M0 9C-6 9-8 2-8-3L-7-13L-3-8H3L7-13L8-3C14-4 26 0 36 14C30 13 26 15 25 21C21 16 17 16 14 20C13 15 10 13 7 12C5 14 2 12 0 15C-2 12-5 14-7 12C-10 13-13 15-14 20C-17 16-21 16-25 21C-26 15-30 13-36 14C-26 0-14-4-8-3C-8 2-6 9 0 9Z',
].map((d) => area(d, '#0c130e') + oval(-3.2, -3.4, 1.1, '#ffcf6b') + oval(3.2, -3.4, 1.1, '#ffcf6b'));

/**
 * A bat about (0, 0) whose wings beat, once in `secs` seconds, `q` px to a unit: its two pictures lie
 * side by side, and an opening the size of one shows them in turn.
 */
const beating = (q, secs) =>
  el(
    'haunted-wings',
    {
      left: `${fx(-46 * q)}px`,
      top: `${fx(-18 * q)}px`,
      width: `${fx(92 * q)}px`,
      height: `${fx(42 * q)}px`,
    },
    sprite('haunted-flap', 0, 0, 200 * q, 42 * q, '-46 -18 200 42', BATS[0] + put(BATS[1], 100, 0, 1), {
      '--d': `${fx(secs)}s`,
    })
  );

/** Two eyes in the dark, `w` from their middle, in this colour. */
const eyes = (w, colour) =>
  oval(-w, 0, 4.6, colour, 5.6) +
  oval(w, 0, 4.6, colour, 5.6) +
  oval(-w + 0.6, 0.4, 1.7, '#0a0f0a', 3.4) +
  oval(w + 0.6, 0.4, 1.7, '#0a0f0a', 3.4);

/** A spider on its thread, seen from below: 40 wide. */
const SPIDER =
  line(
    'M-7-3L-15-9L-19-2M-7 0L-17-2L-20 6M-7 3L-15 6L-16 14M7-3L15-9L19-2M7 0L17-2L20 6M7 3L15 6L16 14',
    '#0a100c',
    1.8
  ) +
  oval(0, 1, 9, '#141f17') +
  oval(-3, 3, 2.3, '#e8ffdf') +
  oval(3, 3, 2.3, '#e8ffdf') +
  oval(-2.6, 3.6, 1, '#0a100c') +
  oval(2.6, 3.6, 1, '#0a100c') +
  line('M-2.4 7.4Q0 9 2.4 7.4', '#e8ffdf', 1);

/** A rocking chair, seen from its side: 46 wide, 62 tall, rocking on (0, 0). */
const CHAIR = line(
  'M-22-3Q0 5 22-3M-14 0L-12-24M14 0L12-24M-15-24H15M13-24L19-58M8-24L13-56M-13-24V-36H9M10-34L18-36M11.6-44L20.4-46M13-54L22-56',
  '#8a7350',
  3
);

/** A lantern that hangs from (0, 0): 26 wide, 48 tall. */
const LANTERN =
  oval(0, 30, 30, 'url(#haunted-flicker)') +
  line('M0 0V12M-7 18Q0 6 7 18', '#0c130e', 2) +
  area('M-9 18H9L7 40H-7Z', '#ffc766') +
  area('M0 38C-5 35-4 30 0 25C4 30 5 35 0 38Z', '#fff7d8') +
  line('M-9 18H9M-7 40H7M-9 18L-7 40M9 18L7 40M0 18V24', '#0c130e', 2.4);

/** The bat on the tower's weathervane, and the pole it turns on, from (0, 0) up. */
const VANE = put(BATS[0].replaceAll('#0c130e', '#4d6047'), 0, -9, 0.62);

const POLE = line('M0 14V-16M-9 3H9M0-3L0 3', '#4d6047', 2.6) + area('M0-30L-3-18H3Z', '#4d6047');

/**
 * The fence along the front of a window W px wide, and the gate's posts with the arch over them, in
 * its middle at x = cx. foot: how low it stands. `u`: px a unit (a letter is 22 units tall).
 */
function fence(W, cx, foot, u) {
  const half = 132 * u; // from the middle to a post
  const top = foot - 62 * u;
  let bars = '';
  let tips = '';
  const step = 17 * u;
  /** One bar at x, `more` taller than most. */
  const bar = (x, more = 0) => {
    bars += `M${fx(x)} ${fx(foot + 9 * u)}V${fx(top - more)}`;
    tips += `M${fx(x)} ${fx(top - more - 15 * u)}L${fx(x + 4.6 * u)} ${fx(top - more - 5 * u)}L${fx(x)} ${fx(top - more + 1 * u)}L${fx(x - 4.6 * u)} ${fx(top - more - 5 * u)}Z`;
  };
  for (const s of [-1, 1])
    for (let x = half + 15 * u; x < Math.max(cx, W - cx) + step; x += step) bar(cx + s * x);
  // the gate stands ajar: its two leaves are narrower than the way between the posts
  for (const s of [-1, 1])
    for (let i = 0; i < 5; i++) bar(cx + s * (half - 12 * u - i * 12.5 * u), (4 - i) * 6 * u);
  const rails = [foot - 8 * u, top + 11 * u]
    .map(
      (y) =>
        `M-9 ${fx(y)}H${fx(cx - half)}M${fx(cx + half)} ${fx(y)}H${fx(W + 9)}` +
        [-1, 1].map((s) => `M${fx(cx + s * half)} ${fx(y)}H${fx(cx + s * (half - 66 * u))}`).join('')
    )
    .join('');
  // the arch: two bows from post to post, and the name between them
  const R = 226 * u;
  const [ax, ay] = [cx, foot - 128 * u + R]; // (the middle of its circle)
  const wide = Math.asin(half / R); // from the middle to a post, as an angle
  /** A point on the arch: `a` from its middle (an angle), `d` px further out than the middle bow. */
  const on = (a, d) => [ax + Math.sin(a) * (R + d), ay - Math.cos(a) * (R + d)];
  /** A bow `d` px out. */
  const bow = (d) => {
    const [[x0, y0], [x1, y1]] = [on(-wide, d), on(wide, d)];
    return `M${fx(x0)} ${fx(y0)}A${fx(R + d)} ${fx(R + d)} 0 0 1 ${fx(x1)} ${fx(y1)}`;
  };
  const iron = '#070b08';
  const shine = '#87a67c';
  const word = [...'LETTERSPHERE']
    .map((c, i, all) => {
      // (a letter)
      const a = ((i - (all.length - 1) / 2) / all.length) * wide * 1.84;
      const [x, y] = on(a, 0);
      return `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx((a * 180) / Math.PI)}) scale(${fx(u)})">${put(line(LETTERS[c], iron, 5.4), -0.8, 1.2, 1)}${line(LETTERS[c], '#a9cf98', 3.8)}</g>`;
    })
    .join('');
  /** A curl of iron at each end of the arch, and one on top. */
  const curl = (s) => {
    const [x, y] = on(s * wide, 0);
    return `M${fx(x)} ${fx(y - 15 * u)}c${fx(s * 16 * u)} ${fx(-3 * u)} ${fx(s * 22 * u)} ${fx(10 * u)} ${fx(s * 13 * u)} ${fx(14 * u)}c${fx(-s * 7 * u)} ${fx(2 * u)} ${fx(-s * 9 * u)} ${fx(-6 * u)} ${fx(-s * 3 * u)} ${fx(-8 * u)}`;
  };
  const [, crown] = on(0, 17 * u);
  const all = `${bars}${rails}${bow(-17 * u)}${bow(17 * u)}${curl(-1)}${curl(1)}M${fx(cx)} ${fx(crown)}c${fx(-14 * u)} ${fx(-2 * u)} ${fx(-16 * u)} ${fx(-16 * u)} ${fx(-5 * u)} ${fx(-16 * u)}M${fx(cx)} ${fx(crown)}c${fx(14 * u)} ${fx(-2 * u)} ${fx(16 * u)} ${fx(-16 * u)} ${fx(5 * u)} ${fx(-16 * u)}`;
  const posts = [-1, 1]
    .map((s) => {
      // (a post, with a ball on top)
      const x = cx + s * half;
      const [, y] = on(s * wide, 24 * u);
      return (
        `<rect x="${fx(x - 6 * u)}" y="${fx(y)}" width="${fx(12 * u)}" height="${fx(foot + 9 * u - y)}" style="fill:${iron}"/>` +
        line(`M${fx(x + 5 * u)} ${fx(y)}V${fx(foot)}`, shine, 1.4 * u, 0.8) +
        oval(x, y - 6 * u, 9 * u, iron) +
        oval(x + 2.6 * u, y - 8.6 * u, 3.4 * u, shine, 3.4 * u, 0.55)
      );
    })
    .join('');
  return (
    put(line(all, shine, 3 * u, 0.62), 1.1 * u, -0.6 * u, 1) +
    line(all, iron, 3.2 * u) +
    area(tips, iron) +
    word +
    posts
  );
}

/**
 * A bare branch and the ones that grow from it, as path data: from (x, y), `long` px in the direction
 * `a` (degrees, 0 is up, clockwise), `thick` where it begins. `depth`: how often branches branch.
 * bend: how much it curls to one side.
 */
function branch(r, x, y, a, long, thick, depth, bend = 0) {
  const n = 7;
  const [left, right] = [[], []];
  let more = '';
  let dir = a;
  for (let i = 0; i <= n; i++) {
    const w = (thick / 2) * (1 - i / n) ** 0.85 + 0.35;
    const [sin, cos] = [Math.sin((dir * Math.PI) / 180), Math.cos((dir * Math.PI) / 180)];
    left.push([x - cos * w, y - sin * w]);
    right.unshift([x + cos * w, y + sin * w]);
    if (depth && i > 0 && i < n && r() < 0.86) {
      const s = i % 2 ? 1 : -1;
      more += branch(
        r,
        x,
        y,
        dir + s * between(r, 30, 66),
        long * between(r, 0.3, 0.56) * (1.15 - i / n),
        w * 1.5,
        depth - 1,
        s * -5
      );
    }
    x += (sin * long) / n;
    y -= (cos * long) / n;
    dir += between(r, -19, 19) + bend;
  }
  return `M${[...left, ...right].map(([p, q]) => `${fx(p)} ${fx(q)}`).join('L')}Z${more}`;
}

/**
 * Where everything goes, in px: the ground, the house (hx: the middle of its front door; s: px a unit of it),
 * the moon ([x, y, its radius]), and u: px a unit of all the rest. snug: how much smaller than usual that is.
 */
function hauntedPlan(W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const ground = H * (wide ? 0.87 : 0.848); // where the house stands
  const s = Math.min((W * (wide ? 0.42 : 0.93)) / 404, (ground - H * (wide ? 0.07 : 0.12)) / 660); // px a unit of it
  // (the gate and the ghosts are smaller in a window that's nearly square, as the house is: they'd hide it)
  const snug = wide ? 1 : Math.min(1, Math.max(0.68, H / (M * 1.5)));
  return {
    ...{ W, H, M, wide, ground, s, snug },
    u: M * (wide ? 0.00125 : 0.0021 * snug), // px a unit of what isn't the house
    hx: wide ? Math.max(204 * s + M * 0.01, W * 0.2) : W * 0.5, // the front door
    moon: wide ? [W * 0.8, H * 0.29, M * 0.215] : [W * 0.79, H * 0.155, M * 0.225],
  };
}

/** The sky, the moon and what's far away. */
function night(r, { W, H, M, wide, ground, moon }) {
  const [mx, my, q] = moon;
  let stars = '';
  for (let i = 0; i < (wide ? 70 : 46); i++) {
    const [x, y] = [between(r, 0, W), between(r, 0, H * 0.55)];
    if (Math.hypot(x - mx, y - my) > q * 1.25)
      stars += oval(x, y, between(r, 0.5, 1.25), '#dff5cf', undefined, between(r, 0.25, 0.8));
  }
  let h =
    `<rect width="${fx(W)}" height="${fx(H)}" style="fill:url(#haunted-sky)"/>` +
    stars +
    oval(mx, my, q * 2.7, 'url(#haunted-halo)') +
    oval(mx, my, q, 'url(#haunted-moon)');
  for (const [x, y, c] of [
    [-0.42, -0.3, 0.19],
    [0.24, -0.52, 0.12],
    [0.44, 0.08, 0.23],
    [-0.16, 0.3, 0.15],
    [-0.6, 0.22, 0.09],
    [0.12, 0.64, 0.12],
    [-0.02, -0.12, 0.08],
  ])
    h +=
      oval(mx + x * q, my + y * q, c * q, '#a5cf8c', c * q * 0.92, 0.5) +
      oval(mx + x * q + c * q * 0.1, my + y * q + c * q * 0.12, c * q * 0.84, '#bfe3a2', c * q * 0.76, 0.6);
  // thin clouds over it, that fade at their ends
  for (const [x, y, w, tall] of [
    [-0.75, 0.4, 1.7, 0.13],
    [0.55, 0.62, 1.5, 0.12],
    [-0.1, 0.5, 1.1, 0.08],
    [0.35, -0.74, 1.2, 0.1],
    [-0.5, -0.62, 0.8, 0.06],
  ])
    h += oval(mx + x * q, my + y * q, w * q, 'url(#haunted-wisp)', q * tall);
  // hills, and a wood on them
  let wood = `M0 ${fx(H)}V${fx(ground - M * 0.1)}`;
  for (let x = 0; x < W + 20; x += M * 0.028) {
    const y = ground - M * (0.1 + 0.05 * Math.sin((x / M) * 3.1 + 1));
    wood += `L${fx(x)} ${fx(y)}L${fx(x + M * 0.014)} ${fx(y - M * between(r, 0.03, 0.09))}`;
  }
  h += area(`${wood}V${fx(H)}Z`, '#1b271b');
  return h;
}

/** The lawn, a path from the steps to the gate, bushes, and tufts of grass. */
function garden(r, { W, H, M, wide, ground, hx, s }) {
  const gate = W / 2;
  let h = area(
    `M0 ${fx(ground + M * 0.012)}Q${fx(W * 0.3)} ${fx(ground - M * 0.025)} ${fx(W * 0.55)} ${fx(ground + M * 0.004)}T${fx(W)} ${fx(ground - M * 0.01)}V${fx(H + 2)}H0Z`,
    'url(#haunted-lawn)'
  );
  // flat stones, bigger toward us
  const steps = wide ? 11 : 7;
  for (let i = 0; i < steps; i++) {
    const t = (i + 0.4) / steps;
    const x = hx + (gate - hx) * t ** 0.8 + Math.sin(t * 5) * M * 0.025;
    const y = ground + s * 6 + (H + M * 0.02 - ground) * t ** 1.25;
    const q = M * (0.03 + 0.045 * t);
    h +=
      oval(x + between(r, -1, 1) * q * 0.2, y, q, '#121b12', q * 0.3) +
      oval(x + between(r, -1, 1) * q * 0.2, y - q * 0.06, q * 0.94, '#4b5c46', q * 0.27);
  }
  let grass = '';
  for (let i = 0; i < W / (M * 0.02); i++) {
    const x = between(r, 0, W);
    const y = between(r, ground + M * 0.02, H);
    const q = M * between(r, 0.012, 0.028);
    grass += `M${fx(x)} ${fx(y)}l${fx(-q * 0.5)} ${fx(-q)}M${fx(x)} ${fx(y)}l${fx(q * 0.05)} ${fx(-q * 1.3)}M${fx(x)} ${fx(y)}l${fx(q * 0.55)} ${fx(-q * 0.9)}`;
  }
  return h + line(grass, '#3d5136', M * 0.003);
}

/** A bush, `q` big, its foot at (x, y): lumps, lit from the moon's side. */
const bush = (x, y, q) =>
  [
    [-0.7, -0.3, 0.42],
    [-0.25, -0.55, 0.5],
    [0.3, -0.5, 0.48],
    [0.74, -0.26, 0.4],
    [0, -0.2, 0.6],
  ]
    .map(
      ([a, b, c]) =>
        oval(x + a * q + q * 0.04, y + b * q - q * 0.03, c * q, '#3f5438') +
        oval(x + a * q, y + b * q, c * q, '#17221a')
    )
    .join('');

/** A band of fog that drifts to and fro over the lawn. `i`: 0 for the one further back, 1 for the one near us. */
function fog(r, { W, M, wide, ground }, i) {
  const [w, tall] = [W * 1.5, M * (wide ? 0.2 : 0.24)];
  let puffs = '';
  for (let j = 0; j < 9; j++)
    puffs += oval(
      w * ((j + between(r, 0.2, 0.8)) / 9),
      tall * between(r, 0.42, 0.6),
      w * between(r, 0.09, 0.15),
      'url(#haunted-fog)',
      tall * between(r, 0.26, 0.4)
    );
  return sprite(
    'haunted-fog',
    -W * 0.25,
    ground + M * (i ? 0.05 : -0.1),
    w,
    tall,
    `0 0 ${fx(w)} ${fx(tall)}`,
    puffs,
    {
      '--by': `${fx(W * (i ? -0.2 : 0.2))}px`,
      '--d': `${[31, 23][i]}s`,
    }
  );
}

/** Notes of music: one with a tail, and two hand in hand. */
const NOTES = ['#d9ffdf', '#ffb469'].map((c, i) =>
  i
    ? line('M-10 10V-16L10-20V6', c, 2.6) +
      line('M-10-15L10-19', c, 5) +
      oval(-14, 11, 5.4, c, 4) +
      oval(6, 7, 5.4, c, 4)
    : line('M4 10V-18C5-10 14-10 12 0', c, 2.8) + oval(-0.6, 11, 6, c, 4.4)
);

const PAINT =
  lin(
    'haunted-wall',
    [
      [0, '#263224'],
      [0.6, WALL],
      [1, '#46583f'],
    ],
    [0, 0, 1, 0]
  ) +
  lin(
    'haunted-tower',
    [
      [0, '#222d21'],
      [0.7, '#384833'],
      [1, '#4c5f45'],
    ],
    [0, 0, 1, 0]
  ) +
  lin(
    'haunted-roof',
    [
      [0, '#151d17'],
      [0.6, ROOF],
      [1, '#2f3e31'],
    ],
    [0, 0, 1, 0]
  ) +
  lin('haunted-lit', [
    [0, '#ffd27a'],
    [0.5, '#ffb347'],
    [1, '#f08a2c'],
  ]) +
  lin('haunted-ghost', [
    [0, '#fbfff6', 0.97],
    [0.45, '#d9fbdc', 0.94],
    [0.78, '#a5e9b5', 0.8],
    [1, '#83dc9f', 0.3],
  ]) +
  rad('haunted-aura', [
    [0, '#a4ffbe', 0.42],
    [0.5, '#8bf5ab', 0.16],
    [1, '#8bf5ab', 0],
  ]) +
  rad(
    'haunted-inside',
    [
      [0, '#fff6b0'],
      [0.55, '#ffd34f'],
      [1, '#ff9a2c'],
    ],
    0.5,
    0.7,
    0.8
  ) +
  rad('haunted-flicker', [
    [0, '#ffdf90', 0.75],
    [0.4, '#ffb74d', 0.26],
    [1, '#ffb74d', 0],
  ]) +
  rad(
    'haunted-ball',
    [
      [0, '#fff6e0', 0.36],
      [0.45, '#fff6e0', 0],
      [0.7, '#0d150e', 0.08],
      [1, '#0d150e', 0.42],
    ],
    0.62,
    0.28,
    0.75
  ) +
  lin(
    'haunted-stick',
    [
      [0, '#5b4a2e', 0.5],
      [0.45, '#5b4a2e', 0],
      [0.7, '#fff', 0.2],
      [1, '#5b4a2e', 0.35],
    ],
    [0, 0, 1, 0]
  ) +
  lin('haunted-sky', [
    [0, '#0c130f'],
    [0.45, '#1a2719'],
    [0.85, '#33482c'],
  ]) +
  rad(
    'haunted-moon',
    [
      [0, '#f6ffdf'],
      [0.6, '#dff4bd'],
      [1, '#b9dd98'],
    ],
    0.42,
    0.38,
    0.68
  ) +
  rad('haunted-wisp', [
    [0, '#1f2d1f', 0.85],
    [0.5, '#1f2d1f', 0.6],
    [1, '#1f2d1f', 0],
  ]) +
  rad('haunted-halo', [
    [0, '#c9f0a8', 0.5],
    [0.36, '#c9f0a8', 0.32],
    [0.6, '#a9d68c', 0.1],
    [1, '#a9d68c', 0],
  ]) +
  lin('haunted-lawn', [
    [0, '#2c3d27'],
    [0.5, '#1b281a'],
    [1, '#111a11'],
  ]) +
  rad('haunted-fog', [
    [0, '#cfe8c6', 0.3],
    [0.55, '#cfe8c6', 0.12],
    [1, '#cfe8c6', 0],
  ]);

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
 * A <div> of a scene, as HTML (haunted.css places it absolutely). `cls`: its classes;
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
const screen = (inner, cls = 'haunted-full') =>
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

/** A box with the colors that shade the drawings in it. */
const painted = (w, h, inside, cls) => box(w, h, defs(PAINT) + inside, cls);

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="haunted ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#4c6246, #2a3a29)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'mansion', name: { en: 'Mansion', es: 'Mansión' }, draw: (s) => mansion(s), win: lightUp },
  {
    id: 'gentleman',
    name: { en: 'Gentleman ghost', es: 'Caballero fantasma' },
    draw: (s) => spirit(s, 'gentleman'),
  },
  { id: 'waltz', name: { en: 'Waltz', es: 'Vals' }, draw: (s) => waltz(s) },
  { id: 'dog', name: { en: 'Ghost dog', es: 'Perro fantasma' }, draw: (s) => spirit(s, 'dog') },
  {
    id: 'gate',
    name: { en: 'Iron gate', es: 'Puerta de hierro' },
    fills: true,
    wide: true,
    draw: (w, h) => gate(w, h),
  },
  {
    id: 'witch',
    name: { en: 'Witch’s window', es: 'Ventana de la bruja' },
    draw: (s) => windowWith(s, 'witch'),
  },
  { id: 'pumpkin', name: { en: 'Pumpkin', es: 'Calabaza' }, draw: (s) => jackOLantern(s, 0), win: hop },
  { id: 'boy', name: { en: 'Boy with a balloon', es: 'Niño con globo' }, draw: (s) => spirit(s, 'boy') },
  { id: 'candle', name: { en: 'Floating candle', es: 'Vela flotante' }, draw: (s) => floatingCandle(s) },
  { id: 'lady', name: { en: 'Lady ghost', es: 'Dama fantasma' }, draw: (s) => spirit(s, 'lady') },
  { id: 'tree', name: { en: 'Old tree', es: 'Árbol viejo' }, draw: (s) => oldTree(s) },
  { id: 'granny', name: { en: 'Granny ghost', es: 'Abuela fantasma' }, draw: (s) => spirit(s, 'granny') },
  {
    id: 'surprised',
    name: { en: 'Surprised pumpkin', es: 'Calabaza asombrada' },
    draw: (s) => jackOLantern(s, 2),
    win: hop,
  },
  { id: 'cat', name: { en: 'Ghost cat', es: 'Gato fantasma' }, draw: (s) => spirit(s, 'cat') },
  { id: 'plant', name: { en: 'Hungry plant', es: 'Planta hambrienta' }, draw: (s) => windowWith(s, 'plant') },
  { id: 'spider', name: { en: 'Spider', es: 'Araña' }, draw: (s) => spider(s) },
  { id: 'bat', name: { en: 'Bat', es: 'Murciélago' }, draw: (s) => bat(s) },
  { id: 'chair', name: { en: 'Rocking chair', es: 'Mecedora' }, draw: (s) => rockingChair(s) },
  { id: 'lantern', name: { en: 'Lantern', es: 'Farol' }, draw: (s) => lantern(s) },
];
