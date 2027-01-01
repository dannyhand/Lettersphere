/*! Fairground, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// The animals' day out at the fair: a big wheel turning with its cars hanging
// level, a roundabout whose horses rise and fall, a slide tower with a penguin
// always on its way down, striped tents, stalls, toy ducks to hook, pennants,
// bunting, bulbs, and hot-air balloons over it all. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and fairground.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="fairground.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, bigWheelOnLegs } from './fairground.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = bigWheelOnLegs(320); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, bigWheelOnLegs, carousel, carouselHorse,
// slideTower, showTent, wheelCabin, stall, hookADuck, toyDuck, balloonBunch,
// hotAirBalloon, flyingPennant, strungBunting, fence, confetti, streamer.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(83), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="fairground fairground-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px">${drawing}</div>`,
    n
  );
}

/**
 * Fairground: the animals' day out on a summer afternoon: a big wheel turning
 * with a car for each few of them, a roundabout with its horses rising and
 * falling, a slide tower with a penguin always on its way down, striped tents,
 * stalls, toy ducks to hook, and hot-air balloons over it all.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const gy = H - Math.max(M * 0.19, H * 0.17); // the ground
  const G = H - gy;

  // ---- far off: hills with trees on them ----
  let art = '';
  for (const [colour, up, n] of [
    ['#d5e9cf', 0.15, 4],
    ['#c0dfb0', 0.075, 5],
  ]) {
    const pts = [];
    for (let i = 0; i <= n; i++) pts.push([(W * i) / n, gy - M * up * between(r, 0.6, 1.25)]);
    art += land(pts, W, H, colour);
    if (up < 0.1) continue;
    for (let i = 0; i < Math.round((W / M) * 9); i++)
      art += put(
        fairTree(r, 100, ['#d3e8c0', '#bddcae', '#aacf9e']),
        W * r(),
        gy - M * between(r, 0.05, 0.1),
        (M * between(r, 0.08, 0.13)) / 100
      );
  }
  // the ground: mown grass, and a path of pale gravel across it
  /** A height in the ground: t of the way down to the bottom of the screen. */
  const down = (t) => fx(gy + G * t);
  art +=
    `<path d="M0 ${fx(gy)}C${fx(W * 0.3)} ${fx(gy - M * 0.012)} ${fx(W * 0.7)} ${fx(gy + M * 0.012)} ${fx(W)} ${fx(gy)}V${fx(H)}H0Z" style="fill:#b5dc98"/>` +
    `<path d="M0 ${down(0.28)}C${fx(W * 0.3)} ${down(0.16)} ${fx(W * 0.7)} ${down(0.4)} ${fx(W)} ${down(0.24)}V${down(0.42)}C${fx(W * 0.7)} ${down(0.6)} ${fx(W * 0.3)} ${down(0.34)} 0 ${down(0.46)}Z" style="fill:#c6e6aa"/>` +
    `<path d="M0 ${down(0.58)}C${fx(W * 0.3)} ${down(0.44)} ${fx(W * 0.7)} ${down(0.7)} ${fx(W)} ${down(0.54)}V${fx(H)}H0Z" style="fill:#e3d0ae"/><path d="M0 ${down(0.61)}C${fx(W * 0.3)} ${down(0.47)} ${fx(W * 0.7)} ${down(0.73)} ${fx(W)} ${down(0.57)}V${fx(H)}H0Z" style="fill:#f5e8d0"/>`;
  let grit = '';
  for (let i = 0; i < (W / M) * 34; i++)
    grit += oval(W * r(), gy + G * between(r, 0.72, 1), M * between(r, 0.002, 0.005), M * 0.002);
  art += `<path d="${grit}" style="fill:#dcc8a4"/>`;

  // ---- where things stand ----
  const foot = gy + G * 0.1; // the line the tents and the tower stand on
  const R = Math.min(M * (wide ? 0.345 : 0.385), (gy - Math.max(M * 0.12, H * 0.1)) * 0.46); // the big wheel's radius
  const hub = [wide ? W * 0.24 : W * 0.435, foot + G * 0.1 - R - M * 0.1];
  const cw = M * (wide ? 0.4 : 0.42); // the roundabout's width
  const round = [wide ? W * 0.595 : Math.min(W * 0.74, W - cw * 0.52), gy + G * 0.46];
  layout.fairGround = gy;

  for (let i = 0; i < Math.round((W / M) * 5); i++)
    art += put(
      fairTree(r, 100, ['#a9d98c', '#8cc877', '#74b468']),
      W * ((i * 0.618 + 0.08) % 1),
      foot - M * 0.012,
      (M * between(r, 0.17, 0.25)) / 100
    );
  const flags = []; // [x, y, colour]: the pennants, pieces of their own so they can fly
  for (const [x, s, c] of wide
    ? [
        [W * 0.45, M * 0.33, FAIR[1]],
        [W * 0.075, M * 0.27, FAIR[4]],
        [W * 0.88, M * 0.38, FAIR[0]],
      ]
    : [
        [W * 0.05, M * 0.3, FAIR[1]],
        [W * 0.95, M * 0.34, FAIR[4]],
      ]) {
    art += put(tent(s, s * 0.98, c), x, foot, 1);
    flags.push([x, foot - s * 1.02, c]);
  }
  const tower = [wide ? W * 0.755 : W * 0.66, M * (wide ? 0.46 : 0.62)]; // the slide tower: where, and how high
  art += put(helterSkelter(tower[1]), tower[0], foot + G * 0.04, 1);
  flags.push([tower[0], foot + G * 0.04 - tower[1] * 1.235, FAIR[2]]);

  // ---- now the layers, back to front ----
  let h = el('fairground-glow', {
    background:
      'radial-gradient(circle at 82% 10%, rgba(255, 246, 214, .95), transparent 34%), linear-gradient(#c3e4f3, #e0f1ee 42%, #fdf3e0 76%)',
  });
  // clouds, and balloons drifting over the hills
  for (let i = 0; i < 4; i++) {
    const cwd = between(r, 26, 46);
    h += el(
      'fairground-shape fairground-float',
      {
        left: `${fx(i * 26 + between(r, -10, 8))}%`,
        top: `${fx([5, 19, 9, 27][i] + between(r, -2, 2))}%`,
        width: `${fx(cwd)}cqmin`,
        height: `${fx(cwd * 0.38)}cqmin`,
        '--dx': `${fx(between(r, 14, 26) * (i % 2 ? -1 : 1))}cqmin`,
        '--dy': '0cqmin',
        '--d': `${fx(between(r, 50, 80))}s`,
        '--delay': `${fx(-r() * 60)}s`,
      },
      heapedCloud(r)
    );
  }
  // (the small one's on the left, or on the right where the big wheel would be in front of it)
  const over = H * 0.24 + M * 0.14 < hub[1] - R;
  [
    [wide ? 0.52 : 0.76, wide ? 0.27 : 0.3, 0.13, FAIR[0], CREAM],
    [wide ? 0.9 : over ? 0.17 : 0.9, wide ? 0.27 : over ? 0.24 : 0.16, 0.085, FAIR[4], FAIR[3]],
  ].forEach(([fxx, fy, s, c1, c2], i) => {
    h += el(
      'fairground-shape fairground-float',
      {
        left: `${fx(W * fxx)}px`,
        top: `${fx(H * fy)}px`,
        width: `${fx(M * s)}px`,
        height: `${fx(M * s * 1.4)}px`,
        '--dx': `${fx(M * (i ? -0.1 : 0.12))}px`,
        '--dy': `${fx(-M * 0.05)}px`,
        '--d': `${34 + i * 12}s`,
        '--delay': `${-9 - i * 20}s`,
      },
      hotAir(c1, c2)
    );
  });
  // bunting from one side to the other, behind it all, so that no flag hangs in front of a face
  const top = Math.max(M * 0.13, H * 0.1);
  const n = 2 * Math.round((W * 0.5) / (M * 0.07));
  h += screen(bunting(-M * 0.02, top, W + M * 0.02, top - M * 0.01, M * 0.09, n, M * 0.022) + art);
  h += slider(tower[0], foot + G * 0.04, tower[1], 9, 2.6);
  h += bigWheel(hub[0], hub[1], R, 90);
  let front = wheelLegs(hub[0], hub[1], R, foot + G * 0.1);
  // grass and daisies at the edge of the path, and the stalls
  let [blades, petals, hearts] = ['', '', ''];
  for (let i = 0; i < (W / M) * 22; i++) {
    const [x, y, s] = [W * r(), gy + G * between(r, 0.2, 0.5), M * between(r, 0.01, 0.018)];
    if (Math.abs(x - round[0]) < cw * 0.6) continue;
    blades += `M${fx(x)} ${fx(y)}q${fx(-s * 0.2)} ${fx(-s * 0.6)} ${fx(-s * 0.5)} ${fx(-s * 0.9)}M${fx(x)} ${fx(y)}v${fx(-s)}M${fx(x)} ${fx(y)}q${fx(s * 0.2)} ${fx(-s * 0.6)} ${fx(s * 0.5)} ${fx(-s * 0.9)}`;
    if (i % 3) continue;
    petals += oval(x, y - s * 1.1, s * 0.34, s * 0.26);
    hearts += oval(x, y - s * 1.1, s * 0.12, s * 0.1);
  }
  front += `<path d="${blades}" style="fill:none;stroke:#8cc270;stroke-width:${fx(Math.max(0.8, M * 0.0022))};stroke-linecap:round"/><path d="${petals}" style="fill:#fff"/><path d="${hearts}" style="fill:${FAIR[3]}"/>`;
  const stalls = wide
    ? [
        [W * 0.415, M * 0.17, FAIR[0], 'popcorn'],
        [W * 0.93, M * 0.17, FAIR[2], 'floss'],
      ]
    : [[W * 0.42, M * 0.19, FAIR[2], 'floss']];
  for (const [x, s, c, kind] of stalls)
    front += put(booth(r, s, c, kind), x, gy + G * (wide ? 0.42 : 0.4), 1);
  h += strip(W, H, front, hub[1] - R * 0.12);
  // the pennants on the tents, flying
  flags.forEach(([x, y, c], i) => {
    h += pennant(x, y, M * 0.045, c, between(r, 0.9, 1.4), -i * 0.37);
  });
  h += roundabout(round[0], round[1], cw);
  h += bulbs([...roofBulbs(round[0], round[1], cw), ...hubBulbs(hub[0], hub[1], R)]);
  h += duckPool(r, W * (wide ? 0.13 : 0.2), gy + G * (wide ? 0.82 : 0.83), M * (wide ? 0.27 : 0.3));
  // a bunch of balloons for sale, tied to a basket
  const sold = [wide ? W * 0.8 : W * 0.46, gy + G * (wide ? 0.78 : 0.86), M * (wide ? 0.29 : 0.21)];
  const basket = sold[2] * 0.1;
  h += rocker(
    sold[0],
    sold[1],
    [sold[2] * 0.46, sold[2] * 1.1, sold[2] * 0.46, sold[2] * 0.02],
    balloons(sold[2]),
    { turn: 2.6, secs: 4.4 }
  );
  h += screen(
    `<path d="${oval(sold[0], sold[1] + basket * 0.95, basket * 1.3, basket * 0.25)}" style="fill:#8f7a5e;fill-opacity:.35"/><path d="M${fx(sold[0] - basket)} ${fx(sold[1] - basket * 0.3)}H${fx(sold[0] + basket)}L${fx(sold[0] + basket * 0.75)} ${fx(sold[1] + basket)}H${fx(sold[0] - basket * 0.75)}Z" style="fill:#c98f55"/><path d="M${fx(sold[0] - basket * 1.1)} ${fx(sold[1] - basket * 0.3)}H${fx(sold[0] + basket * 1.1)}M${fx(sold[0] - basket * 0.86)} ${fx(sold[1] + basket * 0.35)}H${fx(sold[0] + basket * 0.86)}" style="stroke:#8f6440;stroke-width:${fx(basket * 0.22)};stroke-linecap:round"/>` +
      picketFence(W, H, M)
  );
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. Confetti bursts up
 * from both sides, streamers fly and balloons are let go all over the fair,
 * while the wheel and the horses race.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.fairground-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 5);
  const layer = document.createElement('div');
  layer.className = 'fairground-win';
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

/** Win: confetti bursts up from both sides, streamers fly, and balloons are let go all over the fair (the wheel and the horses race). */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  let h = '';
  // balloons, two or three to a piece, off up into the sky
  for (let i = 0; i < 7; i++) {
    const s = M * between(r, 0.075, 0.105);
    let lot = '';
    for (const [x, y] of [
      [-0.55, -1.7],
      [0.6, -1.9],
      [0.05, -2.8],
    ].slice(i % 2))
      lot += balloon(s * x, s * y, s, pick(r, [...FAIR, '#7fc8f0']));
    h += sprite(
      'fairground-loose',
      W * ((i * 0.618 + 0.08) % 1) - s * 1.2,
      H - s * 0.4,
      s * 2.4,
      s * 3.5,
      `${fx(-s * 1.2)} ${fx(-s * 3.5)} ${fx(s * 2.4)} ${fx(s * 3.5)}`,
      lot,
      {
        '--dx': `${fx(M * between(r, -0.12, 0.12))}px`,
        '--up': `${fx(-H * between(r, 0.85, 1.2))}px`,
        '--turn': deg(between(r, 3, 7) * (r() < 0.5 ? -1 : 1)),
        '--d': `${fx(between(r, 2.7, 3.3))}s`,
        '--t': `${fx(((i * 3) % 7) * 0.13)}s`,
      }
    );
  }
  const paper = [...FAIR, '#ffffff', '#7fc8f0'];
  // each burst of confetti is one piece: paper squares that fly out, turn, and fall
  for (let i = 0; i < 9; i++) {
    const left = i % 2 === 0;
    const bits = [];
    const reach = M * between(r, 0.34, 0.6);
    for (let k = 0; k < 16; k++) {
      const a = between(r, -0.75, 0.75);
      const d = reach * between(r, 0.2, 1);
      const c = pick(r, paper);
      const s = M * between(r, 0.014, 0.03);
      bits.push([
        Math.sin(a) * d,
        -Math.cos(a) * d,
        s,
        k % 3 ? `linear-gradient(${c}, ${c})` : dot(c, '255, 255, 255', 0),
      ]);
    }
    h += cluster(
      'fairground-pop',
      left ? W * between(r, 0, 0.25) : W * between(r, 0.75, 1),
      H * between(r, 0.6, 0.98),
      bits,
      {
        '--lean': deg((left ? 1 : -1) * between(r, 8, 30)),
        '--fall': `${fx(M * between(r, 0.12, 0.3))}px`,
        '--d': `${fx(between(r, 2.4, 3.2))}s`,
        '--t': `${fx(0.1 + i * 0.2 + r() * 0.15)}s`,
      }
    );
  }
  // streamers: ribbons thrown across the top
  for (let i = 0; i < 4; i++) {
    const sw = M * between(r, 0.4, 0.7);
    const c = FAIR[i % FAIR.length];
    h += el(
      'fairground-streamer',
      {
        left: `${fx(W * between(r, 0, 0.6))}px`,
        top: `${fx(H * between(r, 0.05, 0.4))}px`,
        width: `${fx(sw)}px`,
        height: `${fx(sw * 0.2)}px`,
        '--a': deg(between(r, -25, 25)),
        '--t': `${fx(0.2 + i * 0.3)}s`,
      },
      `<svg viewBox="0 0 100 20" preserveAspectRatio="none" style="width:100%;height:100%"><path d="M0 10C10 0 18 0 28 10S46 20 56 10S74 0 84 10S96 16 100 10" style="fill:none;stroke:${mix(c, '#4a2f4a', 0.22)};stroke-width:3;stroke-linecap:round"/><path d="M0 9.200C10-.8 18-.8 28 9.200S46 19.200 56 9.200S74-.8 84 9.200S96 15.200 100 9.200" style="fill:none;stroke:${c};stroke-width:2.200;stroke-linecap:round"/></svg>`
    );
  }
  return h;
}

// ---------------- one thing at a time ----------------

/** The big wheel, `size` px tall, turning, with its cars hanging level. */
export function bigWheelOnLegs(size) {
  const R = size * 0.41;
  const [x, y] = [size / 2, size * 0.43];
  return box(
    size,
    size,
    bigWheel(x, y, R, 40) + screen(wheelLegs(x, y, R, size * 0.955)) + bulbs(hubBulbs(x, y, R))
  );
}

/** The roundabout, `size` px across, its horses rising and falling. */
export function carousel(size) {
  const [x, y, cw] = [size * 0.48, size * 0.9, size * 0.84];
  return box(size, size, roundabout(x, y, cw) + bulbs(roofBulbs(x, y, cw)));
}

/** A roundabout horse on its pole, `size` px across, rising and falling. color: its saddle cloth. */
export const carouselHorse = (size, color = FAIR[1]) =>
  box(
    size,
    size,
    el('fairground-pole', {
      left: `${fx(size * 0.485)}px`,
      top: '0',
      width: `${fx(size * 0.03)}px`,
      height: `${fx(size)}px`,
    }) +
      sprite(
        'fairground-canter',
        size * 0.03,
        size * 0.145,
        size * 0.94,
        size * 0.705,
        '0 0 40 30',
        horse(color)
      )
  );

/** The slide tower, `size` px tall, with a penguin going down it over and over. */
export const slideTower = (size) =>
  box(
    size,
    size,
    screen(put(helterSkelter(size * 0.75), size * 0.52, size * 0.96, 1)) +
      slider(size * 0.52, size * 0.96, size * 0.75, 7, 1.2) +
      pennant(size * 0.52, size * 0.96 - size * 0.75 * 1.235, size * 0.12, FAIR[1], 1.2)
  );

/** A striped show tent with its pennant flying, `size` px across. */
export const showTent = (size, color = FAIR[0]) =>
  box(
    size,
    size,
    screen(put(tent(size * 0.86, size * 0.84, color), size / 2, size * 0.94, 1)) +
      pennant(size / 2, size * 0.94 - size * 0.84 * 1.02, size * 0.13, color, 1.2)
  );

/** One of the big wheel's cars, `size` px tall, rocking, with one or two animals in it. Another `which` (0 to 9) is another car: 7 is the giraffe's, whose neck sticks out of it. */
export const wheelCabin = (size, color = FAIR[2], which = 8) =>
  box(
    size,
    size,
    el(
      'fairground-rock',
      {
        left: `${fx(size * 0.105)}px`,
        top: '0',
        width: `${fx(size * 0.79)}px`,
        height: `${fx(size * 0.96)}px`,
      },
      wheelCar(color, which)
    )
  );

/** A fair stall, `size` px tall. kind: 'popcorn', which an elephant sells, or 'floss' (candy floss on sticks), which a sheep does. */
export const stall = (size, kind = 'popcorn') =>
  box(
    size,
    size,
    screen(
      put(booth(seeded(3), size * 0.76, FAIR[kind === 'popcorn' ? 0 : 2], kind), size / 2, size * 0.96, 1)
    )
  );

/** A hook-a-duck pool, `size` px across, its toy ducks bobbing. */
export const hookADuck = (size) => box(size, size, duckPool(seeded(1), size / 2, size * 0.72, size * 0.94));

/** A toy duck, `size` px across, bobbing on the water. */
export const toyDuck = (size) =>
  box(
    size,
    size,
    screen(
      `<ellipse cx="${fx(size / 2)}" cy="${fx(size * 0.8)}" rx="${fx(size * 0.44)}" ry="${fx(size * 0.09)}" style="fill:#79cbe6"/><path d="M${fx(size * 0.2)} ${fx(size * 0.83)}q${fx(size * 0.07)} ${fx(-size * 0.02)} ${fx(size * 0.14)} 0M${fx(size * 0.62)} ${fx(size * 0.85)}q${fx(size * 0.06)} ${fx(-size * 0.018)} ${fx(size * 0.12)} 0" style="fill:none;stroke:#fff;stroke-opacity:.8;stroke-width:${fx(size * 0.012)};stroke-linecap:round"/>`
    ) + sprite('fairground-bob', 0, 0, size, size, '-14 -21.500 29 29', DUCK)
  );

/** A bunch of balloons, `size` px tall, swaying on their strings. */
export const balloonBunch = (size) =>
  box(
    size,
    size,
    rocker(
      size / 2,
      size * 0.98,
      [size * 0.48, size * 0.98, size * 0.48, size * 0.02],
      balloons(size * 0.88),
      { turn: 3, secs: 4 }
    )
  );

/** A hot-air balloon, `size` px tall, drifting where it is. c1, c2: its stripes. */
export const hotAirBalloon = (size, c1 = FAIR[0], c2 = CREAM) =>
  box(
    size,
    size,
    el(
      'fairground-drift',
      {
        left: `${fx(size * 0.17)}px`,
        top: `${fx(size * 0.03)}px`,
        width: `${fx(size * 0.66)}px`,
        height: `${fx(size * 0.924)}px`,
      },
      hotAir(c1, c2)
    )
  );

/** A pennant on its pole, `size` px tall, flying. */
export const flyingPennant = (size, color = FAIR[0]) =>
  box(
    size,
    size,
    screen(
      `<path d="M${fx(size * 0.14)} ${fx(size * 0.04)}V${fx(size * 0.98)}" style="stroke:#b9a48c;stroke-width:${fx(size * 0.026)};stroke-linecap:round"/><circle cx="${fx(size * 0.14)}" cy="${fx(size * 0.05)}" r="${fx(size * 0.03)}" style="fill:${FAIR[3]}"/>`
    ) + pennant(size * 0.15, size * 0.12, size * 0.8, color, 1.3)
  );

/** Strings of bunting looped across a box of `w` x `h` px. */
export function strungBunting(w, h) {
  const s = Math.min(w * 0.05, h * 0.09); // half a flag's width
  const rows = Math.max(1, Math.round(h / (w * 0.75)));
  let art = '';
  for (let i = 0; i < rows; i++) {
    const y = (h * (i + 0.5)) / rows - Math.min(w * 0.12, h * 0.2);
    const [from, to] = i % 2 ? [0.12, -0.05] : [-0.05, 0.12];
    art += bunting(
      -s,
      y + from * w * 0.4,
      w + s,
      y + to * w * 0.4,
      Math.min(w * 0.11, h * 0.2),
      Math.round(w / (s * 3.1)),
      s
    );
  }
  return box(w, h, screen(art), 'fairground-cut');
}

/** A picket fence on the grass, filling a box of `w` x `h` px. */
export function fence(w, h) {
  const M = Math.min(w * 2.4, h * 7); // (what its pickets' size is a part of)
  const foot = h / 2 + M * 0.035;
  return box(
    w,
    h,
    screen(
      `<rect y="${fx(foot - M * 0.008)}" width="${fx(w)}" height="${fx(h - foot + M * 0.008)}" style="fill:#bfe0a4"/>` +
        picketFence(w, foot, M)
    ),
    'fairground-cut'
  );
}

/** Confetti fluttering down through a box of `w` x `h` px. */
export function confetti(w, h) {
  const r = seeded(8);
  const paper = [...FAIR, '#7fc8f0'];
  const n = Math.round(16 + (9 * Math.max(w, h)) / Math.min(w, h));
  let out = '';
  for (let i = 0; i < n; i++) {
    const size = between(r, 3.4, 6.4);
    const d = between(r, 4, 7);
    const from = r() * 360;
    out += el('fairground-flutter', {
      left: `${fx(((i * 0.618034) % 1) * 95)}cqw`,
      width: `${fx(size)}cqmin`,
      height: `${fx(size * (i % 3 ? 0.62 : 1))}cqmin`,
      background: paper[i % paper.length],
      'border-radius': i % 3 ? '0' : '50%',
      '--dx': `${fx(between(r, -12, 12))}cqmin`,
      '--r0': deg(from),
      '--r1': deg(from + 500),
      '--d': `${fx(d)}s`,
      '--delay': `${fx(-((i + r()) / n) * d)}s`,
    });
  }
  return box(w, h, out, 'fairground-cut');
}

/** A paper streamer, `size` px long, rippling. */
export const streamer = (size, color = FAIR[4]) =>
  box(
    size,
    size,
    el(
      'fairground-ripple',
      {
        left: `${fx(size * 0.03)}px`,
        top: `${fx(size * 0.36)}px`,
        width: `${fx(size * 0.94)}px`,
        height: `${fx(size * 0.28)}px`,
      },
      `<svg viewBox="-2 -2 104 24" preserveAspectRatio="none" style="width:100%;height:100%;overflow:visible"><path d="M0 10C10 0 18 0 28 10S46 20 56 10S74 0 84 10S96 16 100 10" style="fill:none;stroke:${color};stroke-width:4.4;stroke-linecap:round"/></svg>`
    )
  );

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

// The fair's paint: bright, but a little chalky, so the game's dark text reads over it.
const FAIR = ['#ec6a5e', '#3bb8b6', '#f48aa6', '#f6c955', '#ab93e8'];

const CREAM = '#fff8ec';

const GOLD = '#e2b04a';

/** `n` + 1 points round the front of a ring seen from a little above, from its left side to its right: `rx` across each way, `ry` lower in the middle. */
const frontOf = (n, rx, ry) =>
  Array.from({ length: n + 1 }, (_, i) => [
    -Math.cos((Math.PI * i) / n) * rx,
    Math.sin((Math.PI * i) / n) * ry,
  ]);

/** The colour of something round, t of the way across it (0 to 1): lit from the left, in shade towards its right. */
const rounded = (c, t) => mix(c, '#5b3f63', t < 0.12 ? 0.07 : t < 0.5 ? 0 : (t - 0.5) * 0.42);

/** A round canvas roof: its tip at (0, -h), its eaves w wide along y = 0, n stripes by turns the colour c and cream. */
function canopy(w, h, n, c) {
  const rim = frontOf(n, w / 2, w * 0.045);
  let s = '';
  for (let i = 0; i < n; i++) {
    const [[x0, y0], [x1, y1]] = [rim[i], rim[i + 1]];
    s += `<path d="M0 ${fx(-h)}Q${fx(x0 * 0.4)} ${fx(-h * 0.4)} ${fx(x0)} ${fx(y0)}L${fx(x1)} ${fx(y1)}Q${fx(x1 * 0.4)} ${fx(-h * 0.4)} 0 ${fx(-h)}Z" style="fill:${rounded(i % 2 ? CREAM : c, (i + 0.5) / n)}"/>`;
  }
  return s;
}

/** The scallops hanging from the eaves of a round roof (see canopy), w wide, n of them, `depth` deep, by turns cream and the colour c. */
function scallops(w, n, depth, c) {
  const rim = frontOf(n, w / 2, w * 0.045);
  let s = '';
  for (let i = 0; i < n; i++) {
    const [[x0, y0], [x1, y1]] = [rim[i], rim[i + 1]];
    s += `<path d="M${fx(x0)} ${fx(y0)}L${fx(x1)} ${fx(y1)}V${fx(y1 + depth * 0.45)}Q${fx((x0 + x1) / 2)} ${fx((y0 + y1) / 2 + depth * 1.55)} ${fx(x0)} ${fx(y0 + depth * 0.45)}Z" style="fill:${rounded(i % 2 ? c : CREAM, (i + 0.5) / n)}"/>`;
  }
  return s;
}

/** A round show tent standing on (0, 0), w wide and h high: striped roof and walls, a doorway with its curtains tied back, ropes, a pole for its flag. */
function tent(w, h, c) {
  const eaves = -h * 0.5;
  const n = 14;
  const [top, foot] = [frontOf(n, w * 0.42, w * 0.036), frontOf(n, w * 0.42, w * 0.045)];
  let walls = '';
  for (let i = 0; i < n; i++)
    walls += `<path d="M${fx(top[i][0])} ${fx(eaves + top[i][1])}L${fx(top[i + 1][0] + 0.2)} ${fx(eaves + top[i + 1][1])}L${fx(foot[i + 1][0] + 0.2)} ${fx(foot[i + 1][1])}L${fx(foot[i][0])} ${fx(foot[i][1])}Z" style="fill:${rounded(i % 2 ? mix(c, '#ffffff', 0.18) : CREAM, (i + 0.5) / n)}"/>`;
  const q = w * 0.045; // (how much lower the middle of the front is)
  /** One of the curtains, tied back: side -1 the left, 1 the right. */
  const curtain = (side) =>
    `<path d="M0 ${fx(eaves * 0.86 + q)}C${fx(side * w * 0.03)} ${fx(eaves * 0.6 + q)} ${fx(side * w * 0.075)} ${fx(eaves * 0.45 + q)} ${fx(side * w * 0.09)} ${fx(eaves * 0.36 + q)}L${fx(side * w * 0.12)} ${fx(q)}H${fx(side * w * 0.135)}C${fx(side * w * 0.13)} ${fx(eaves * 0.6 + q)} ${fx(side * w * 0.05)} ${fx(eaves * 0.8 + q)} 0 ${fx(eaves * 0.86 + q)}Z" style="fill:${mix(c, '#ffffff', side < 0 ? 0.35 : 0.2)}"/><path d="${oval(side * w * 0.1, eaves * 0.35 + q, w * 0.014, w * 0.014)}" style="fill:${GOLD}"/>`;
  return (
    `<path d="${oval(w * 0.04, w * 0.02, w * 0.5, w * 0.05)}" style="fill:#6f9a5e;fill-opacity:.35"/>` +
    `<path d="M${fx(-w * 0.49)} ${fx(eaves)}L${fx(-w * 0.58)} ${fx(w * 0.01)}M${fx(w * 0.49)} ${fx(eaves)}L${fx(w * 0.58)} ${fx(w * 0.01)}" style="stroke:#c9b79f;stroke-width:${fx(Math.max(0.7, w * 0.006))}"/>` +
    walls +
    `<path d="M${fx(-w * 0.42)} ${fx(eaves)}Q0 ${fx(eaves + w * 0.13)} ${fx(w * 0.42)} ${fx(eaves)}V${fx(eaves + h * 0.05)}Q0 ${fx(eaves + w * 0.13 + h * 0.05)} ${fx(-w * 0.42)} ${fx(eaves + h * 0.05)}Z" style="fill:#5b3f63;fill-opacity:.14"/>` +
    `<path d="M${fx(-w * 0.125)} ${fx(q)}C${fx(-w * 0.115)} ${fx(eaves * 0.6 + q)} ${fx(-w * 0.03)} ${fx(eaves * 0.8 + q)} 0 ${fx(eaves * 0.86 + q)}C${fx(w * 0.03)} ${fx(eaves * 0.8 + q)} ${fx(w * 0.115)} ${fx(eaves * 0.6 + q)} ${fx(w * 0.125)} ${fx(q)}Z" style="fill:${mix(c, '#4a2f4a', 0.62)}"/>${curtain(-1)}${curtain(1)}` +
    `<g transform="translate(0 ${fx(eaves)})">${canopy(w, h * 0.44, 12, c)}${scallops(w, 12, h * 0.055, c)}</g>` +
    `<path d="M0 ${fx(eaves - h * 0.42)}v${fx(-h * 0.1)}" style="stroke:#b08a5a;stroke-width:${fx(Math.max(1, w * 0.012))};stroke-linecap:round"/><path d="${oval(0, eaves - h * 0.44, w * 0.016, w * 0.016)}" style="fill:${GOLD}"/>`
  );
}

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
    area(oval(-x, y, q, q * 1.15) + oval(x, y, q, q * 1.15), DARK) +
    area([-x, x].map((at) => oval(at - q * 0.25, y - q * 0.4, q * 0.32, q * 0.32)).join(''), '#fff')
  );
}

/** A nose at the height `y`, `w` from its middle to its side, with a smile under it. */
function nose(y, w, colour = DARK) {
  return (
    line(
      `M0 ${fx(y)}V${fx(y + 1)}M-1.2 ${fx(y + 0.9)}Q-.6 ${fx(y + 1.6)} 0 ${fx(y + 1)}Q.6 ${fx(y + 1.6)} 1.2 ${fx(y + 0.9)}`,
      DARK,
      0.36
    ) + area(oval(0, y, w, w * 0.72), colour)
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
    area(oval(-x, y, 0.62, 0.7) + oval(x, y, 0.62, 0.7), '#fff') +
    area(oval(0.1 - x, y, 0.36, 0.44) + oval(x - 0.1, y, 0.36, 0.44), DARK)
  );
}

// a lion's mane: a ring of tufts
const MANE = Array.from({ length: 11 }, (_, i) => {
  // (a tuft)
  const a = (i / 11) * Math.PI * 2;
  return oval(Math.sin(a) * 3.9, -3.7 - Math.cos(a) * 3.8, 1.9, 1.9);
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
  .map(([x, y]) => oval(x, y, 1.9, 1.8))
  .join('');

const HEADS = {
  lion:
    area(MANE + oval(0, -3.7, 4.4, 4.3), '#b9662c') +
    both(area(oval(-2.9, -6.6, 1.15, 1.1), '#f3bd5f')) +
    area(oval(0, -3.4, 3.7, 3.5), '#f8cb74') +
    area(oval(-0.95, -1.8, 1.15, 1) + oval(0.95, -1.8, 1.15, 1), '#fff1d2') +
    eyes(1.6, -4) +
    nose(-2.6, 0.85, '#8a4030'),
  cat:
    both(area('M-4.1-4.4L-4-9.8L-.6-7Z', '#f0a04d') + area('M-3.5-5.9L-3.5-8.4L-1.6-6.9Z', '#f8b9b0')) +
    area(oval(0, -3.4, 4.2, 3.6), '#f0a04d') +
    line('M0-6.8V-5.5M-1.4-6.6L-1.1-5.5M1.4-6.6L1.1-5.5M-4-3.7L-3-3.5M4-3.7L3-3.5', '#c86d2a', 0.55) +
    area(oval(-0.9, -1.7, 1.2, 1) + oval(0.9, -1.7, 1.2, 1), '#fff6e8') +
    whiskers(-1.9, '#9a5a2c') +
    eyes(1.8, -3.9, 0.66) +
    nose(-2.3, 0.55, '#e0697a'),
  mouse:
    both(area(oval(-3.6, -6.7, 2.7, 2.7), '#a3a8bb') + area(oval(-3.6, -6.6, 1.8, 1.8), '#f6b6c0')) +
    area('M-3.7-3.6C-3.7-6-2-6.9 0-6.9S3.7-6 3.7-3.6C3.7-1.4 1.5 .3 0 .3S-3.7-1.4-3.7-3.6Z', '#b9bdcd') +
    whiskers(-1.6, '#7d8398') +
    eyes(1.45, -3.7, 0.6) +
    nose(-1.5, 0.65, '#ea7f93'),
  panda:
    both(area(oval(-3.2, -6.6, 1.6, 1.6), '#43394a')) +
    area(oval(0, -3.5, 4.2, 3.7), '#fffaf2') +
    area(oval(-1.8, -3.7, 1.15, 1.45, 24) + oval(1.8, -3.7, 1.15, 1.45, -24), '#43394a') +
    area(oval(-1.65, -3.8, 0.5, 0.55) + oval(1.65, -3.8, 0.5, 0.55), '#fff') +
    nose(-2, 0.75),
  koala:
    both(area(oval(-4.3, -5.6, 2.5, 2.3), '#94a1b6') + area(oval(-4.2, -5.4, 1.5, 1.35), '#f1e4ea')) +
    area(oval(0, -3.4, 3.9, 3.7), '#a9b5c8') +
    eyes(1.95, -3.9, 0.55) +
    line('M-1-.6Q0 0 1-.6', DARK, 0.36) +
    area(oval(0, -2.7, 0.95, 1.5), '#4a3f50'),
  bear:
    both(area(oval(-3.1, -6.7, 1.7, 1.7), '#9a6540') + area(oval(-3.1, -6.6, 0.95, 0.95), '#d9a27a')) +
    area(oval(0, -3.5, 4.2, 3.8), '#a8714a') +
    area(oval(0, -1.8, 2.15, 1.55), '#efcfa6') +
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
    area(oval(0, -0.9, 0.85, 0.65), DARK),
  // (one ear up, and one folded over)
  rabbit:
    area('M-2.9-5.8C-4.3-8.2-3.8-11.8-2.4-11.8S-.4-8.4-.9-6Z', '#c39a7a') +
    area('M-2.5-6.6C-3.3-8.4-3-10.7-2.3-10.7S-1.2-8.4-1.5-6.6Z', '#f7c3c4') +
    area(
      'M.9-6C.7-8 1.5-10 3-10.3C4.7-10.5 6.4-8.7 6.7-6.7C5.3-7 4.3-7.6 3.5-7.5C3-6.9 2.9-6.2 2.7-5.7Z',
      '#c39a7a'
    ) +
    area('M3.5-7.5C3.9-8.6 5.6-8.1 6.7-6.7C5.3-7 4.3-7.6 3.5-7.5Z', '#9f785a') +
    area(oval(0, -3.2, 3.9, 3.6), '#d2ab8b') +
    area(oval(-0.95, -1.6, 1.25, 1.05) + oval(0.95, -1.6, 1.25, 1.05), '#fff4e6') +
    line('M0-1.1V-.2M-.7-.9V0Q0 .3 .7 0V-.9', '#fff', 0.5) +
    eyes(1.65, -3.7) +
    nose(-2.1, 0.55, '#e97f8f'),
  pig:
    both(area('M-4-4.9C-4.9-6.9-4.6-8.5-4.3-9.2C-2.7-8.9-1.4-8-.9-6.8Z', '#f08ba2')) +
    area(oval(0, -3.4, 4.2, 3.7), '#fbb8c5') +
    line('M-1.3-.7Q0 .2 1.3-.7', '#a34a60', 0.4) +
    area(oval(-3, -2, 0.8, 0.55) + oval(3, -2, 0.8, 0.55), '#f59bb0') +
    area(oval(0, -2.3, 1.75, 1.25), '#ef8ba3') +
    area(oval(-0.65, -2.3, 0.35, 0.5) + oval(0.65, -2.3, 0.35, 0.5), '#a34a60') +
    eyes(1.95, -4.4, 0.58),
  frog:
    area(oval(-2.5, -6.3, 1.9, 1.8) + oval(2.5, -6.3, 1.9, 1.8), '#6db552') +
    area('M-4.8-2.7C-4.8-5.5-2.6-6.6 0-6.6S4.8-5.5 4.8-2.7C4.8-.6 2.7 .4 0 .4S-4.8-.6-4.8-2.7Z', '#7fc65f') +
    area(oval(0, -0.6, 3, 0.95), '#c9e8a0') +
    area(oval(-2.5, -6.4, 1.3, 1.3) + oval(2.5, -6.4, 1.3, 1.3), '#fff') +
    area(oval(-2.3, -6.3, 0.65, 0.75) + oval(2.3, -6.3, 0.65, 0.75), DARK) +
    line('M-3.3-2.8Q0-.1 3.3-2.8', '#3f7a35', 0.5) +
    area(oval(-3.7, -2.9, 0.65, 0.45) + oval(3.7, -2.9, 0.65, 0.45), '#f6a08c'),
  dog:
    area(oval(0, -3.5, 4, 3.7), '#f5e0c0') +
    area('M.5-7.1C2.8-7.1 4-5.5 4-3.7C4-2.6 2.9-2.3 2-2.6C.8-3 .3-4.5 .5-7.1Z', '#b5743f') +
    both(area('M-3-6.6C-5-7-5.9-4.8-5.6-2.4C-5.4-.9-4.2-.6-3.7-1.7C-3.2-3-3.3-5-3-6.6Z', '#93582f')) +
    area(oval(0, -1.7, 1.9, 1.3), '#fff8ec') +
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
    area(oval(0, -1.2, 1.7, 1.25), '#f7f2ee') +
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
    area(WOOL + oval(0, -4, 4, 3.8), '#f3dfc0') +
    both(area('M-2.7-3.9C-4.2-4.9-5.9-4.4-6.2-3.4C-5.3-2.3-3.7-2.3-2.6-2.9Z', '#7d6273')) +
    area(
      'M-2.9-3.7C-2.9-5.2-1.6-5.6 0-5.6S2.9-5.2 2.9-3.7C2.9-1.3 1.5 .5 0 .5S-2.9-1.3-2.9-3.7Z',
      '#8d7182'
    ) +
    area(oval(-1.3, -6, 1.3, 1.1) + oval(0.6, -6.3, 1.5, 1.2) + oval(1.9, -5.6, 1, 0.9), '#fbf0dc') +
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
    area(oval(0, -1.2, 2.7, 1.6), '#f7b3ba') +
    area(oval(-1, -1.5, 0.4, 0.5) + oval(1, -1.5, 0.4, 0.5), '#a3525e') +
    line('M-1.1-.4Q0 .2 1.1-.4', '#a3525e', 0.36) +
    eyes(1.7, -4.3, 0.6),
  // (in the paper cap of someone who sells popcorn)
  elephant:
    both(
      area('M-3-6.7C-5.2-9-9-7.9-9.1-4.3C-9.2-1.3-7 .6-5.2-.3C-4.2-.8-3.6-1.7-3-2.5Z', '#8e9db6') +
        area('M-3.4-5.7C-5-7.3-7.9-6.6-8-4.1C-8.1-1.9-6.5-.6-5.3-1.2C-4.4-1.7-3.9-2.4-3.4-3.1Z', '#e6b7c2')
    ) +
    area(oval(0, -4.3, 4, 3.9), '#a6b4cb') +
    area('M-2.900-7.300L-2.500-9.800Q0-10.900 2.500-9.800L2.900-7.300Q0-8.400-2.900-7.300Z', CREAM) +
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

// Who's in each of the big wheel's cars, one or two together. Some of them don't get on as well
// anywhere else.
const RIDERS = [
  ['panda', 'koala'],
  ['frog', 'pig'],
  ['bear'],
  ['raccoon', 'dog'],
  ['wolf', 'sheep'],
  ['cow'],
  ['fox', 'rabbit'],
  ['giraffe'],
  ['cat', 'mouse'],
  ['lion'],
];

// The giraffe's neck, which goes out of its car and up past the roof (see wheelCar for the units),
// and its head up there.
const TALL =
  line('M13.4 21.6C15 16.6 22.4 19 24.8 14.6C26.8 11 26.2 7.600 26.8 3.400', '#e0aa45', 4.4) +
  line('M13.4 21.6C15 16.6 22.4 19 24.8 14.6C26.8 11 26.2 7.600 26.8 3.400', '#f6cb63', 3.7) +
  area(
    oval(15.6, 18.6, 1, 0.8) +
      oval(18.8, 17.5, 1.1, 0.9) +
      oval(22, 16.7, 1, 1.1, 30) +
      oval(25.3, 14.3, 0.9, 1.1, -20) +
      oval(25.6, 11, 0.8, 1.1) +
      oval(27, 8.8, 0.7, 0.9) +
      oval(26, 6.3, 0.7, 0.9),
    '#b9732f'
  ) +
  put(
    line('M-1-1.6L-1.5-4M.5-1.8L.5-4.1', '#e0aa45', 0.8) +
      area(oval(-1.5, -4.2, 0.75, 0.65) + oval(0.5, -4.3, 0.75, 0.65), '#8a4f28') +
      area('M-2-.9C-3.4-2.3-5.2-2.3-5.8-1.5C-4.8 0-3.2 .6-1.8 .2Z', '#e0aa45') +
      area(
        'M-2.6 .4C-2.7-1.6-1.2-2.3 .4-2.1C2.4-1.9 4-.6 5.6 .2C7 .9 6.9 2.9 5.4 3C3 3.2 .8 3-.6 2.4C-1.8 1.9-2.5 1.4-2.6 .4Z',
        '#f6cb63'
      ) +
      area(oval(5, 1.6, 1.8, 1.45, 14), '#fff0cf') +
      line('M6.4 2.2Q5.2 2.9 3.8 2.2', '#9a6238', 0.36) +
      area(oval(5.7, 0.9, 0.28, 0.28), '#9a6238') +
      area(oval(1.2, -0.4, 0.62, 0.72), DARK) +
      area(oval(1.05, -0.7, 0.2, 0.2), '#fff'),
    27.2,
    1.6,
    1
  );

// The penguin that never gets tired of the slide tower: sitting on its mat with its feet and its
// flippers in the air, about (0, 0), where the slide is.
const PENGUIN =
  area('M-8 2.5Q0 5.5 8 1.5L7 .2Q0 3-7 1.2Z', FAIR[1]) +
  area(
    'M-4.2-3.7C-6.4-5-8-7.2-8.3-9.6C-6.4-9.3-3.9-7.2-2.8-4.9ZM1.8-3.7C4-5 5.6-7.2 5.9-9.6C4-9.3 1.5-7.2 .4-4.9Z',
    '#34435f'
  ) +
  area('M-5.2 1.4C-5.8-2.8-4.1-5.8-1.2-5.8S3.4-2.8 2.8 1.4C2.6 3.4-5 3.4-5.2 1.4Z', '#3f4f6e') +
  area('M-3.700 1.5C-4.1-2-2.9-4.4-1.2-4.4S1.700-2 1.300 1.5C1.1 2.900-3.5 2.900-3.700 1.5Z', '#fffaf0') +
  area(oval(-1.2, -7.6, 3.6, 3.3), '#3f4f6e') +
  area(oval(-2.5, -7.2, 1.55, 1.75) + oval(0.1, -7.2, 1.55, 1.75) + oval(-1.2, -6, 2.1, 1.3), '#fffaf0') +
  area(oval(-2.4, -7.6, 0.55, 0.65) + oval(0, -7.6, 0.55, 0.65), DARK) +
  area('M-2.300-6.700Q-1.2-7.300-.1-6.700L-1.2-4.600Z', '#f2963a') +
  area('M-1.700-6.100Q-1.2-6.300-.7-6.100L-1.2-5.100Z', '#a3414a') +
  area(oval(3.4, 0.9, 1.15, 1.55, 24) + oval(5.7, 0.2, 1.15, 1.55, 24), '#f2963a');

/** A roundabout horse in a 40 x 30 box, leaping to the right: cream, with a tan mane and tail, gold hooves, and a saddle on a cloth. */
const horse = (cloth) => {
  const hair = '#d39a63';
  return (
    `<path d="M10 12.2C7.4 10.4 4.4 11.2 3.1 13.8 2.2 15.8 2.8 18 4.4 19.2 4.4 16.8 6 15.6 7.6 15.4 8.7 15.3 9.5 14.8 10 14.2Z" style="fill:${hair}"/>` +
    '<g style="fill:#fff6e6;stroke:#d8a878;stroke-width:.7;stroke-linejoin:round">' +
    // the legs, then the body, neck and head
    '<path d="M23 17.4 24.8 21.6 22.2 24.8 24 26 27.2 22 26.8 17ZM14 18 12.8 22 10 25.4 11.7 26.9 15 23.2 17.6 18.4ZM11.4 16.6C9.6 18.2 7.6 19.6 6.2 21.8L3.2 23.2 4 25.2 7.6 24.1C9.4 22.3 12.2 21 14.4 18.6ZM25.2 16.2C27.4 16.8 29.6 17.4 31.6 17L34.6 18.5 33.6 20.5 30.8 19.7C28.4 20.2 25.6 19.8 23.6 18.4Z"/>' +
    '<path d="M9.5 14.5C9.5 11.2 12.5 10 16 10.4 19 10.7 21.5 10.8 23.6 9.6 25.6 8.4 26.6 5.6 28.6 3.9 29.6 3.1 30.6 2.8 31.2 2.9L31.8 1 33 3.5C34.6 4.2 36.3 6 37.3 7.8 37.8 8.9 37.2 9.9 36.2 10 35.2 10.2 34.4 9.8 33.6 9.3 32.6 9 31.6 9.2 31 10.2 30.2 11.8 29.6 14 28 16.2 26.4 18.2 23.4 18.9 20 18.8 16.4 18.8 13.4 19.4 11.4 18.4 10 17.6 9.5 16.2 9.5 14.5Z"/></g>' +
    '<path d="M22.2 24.8 24 26 24.9 24.9 23 23.7ZM10 25.4 11.7 26.9 12.7 25.8 10.9 24.3ZM3.2 23.2 4 25.2 5.4 24.8 4.6 22.5ZM34.6 18.5 33.6 20.5 32.2 20.1 33.1 17.8Z" style="fill:#d9a53a"/>' +
    `<path d="M31 2.8C27.6 3.3 25.6 6.3 24.4 8.4 23.8 9.4 22.6 10.1 21.4 10.4 22.4 11.5 24 11.7 25 11 24.9 12.1 25.2 12.7 26.1 13.1 26 11.5 26.6 10.6 27.5 10 27.4 8.8 27.9 7.8 28.9 7.2 29 6 29.7 5 31 4.5Z" style="fill:${hair}"/>` +
    `<path d="M14.4 10.3C16.8 10.8 19.4 10.9 21.6 10.5L22.3 16.2C19.6 16.9 16.6 16.9 13.8 16.4Z" style="fill:${cloth}"/><path d="M13.9 15.5C16.6 16 19.6 16 22.2 15.3" style="fill:none;stroke:#fff3dc;stroke-width:.6"/>` +
    '<path d="M14.9 10.4C15.2 8.7 16.6 8.6 17.3 9.4 18.4 9.8 19.6 9.4 20.3 8.4 21.6 8.5 21.7 9.8 21.3 10.9 19.2 11.5 16.8 11.4 14.9 10.4Z" style="fill:#9a5b3c"/>' +
    `<path d="M22 13.2C24.6 13 27.2 14 28.6 15.2M32.2 9.1 33.1 3.9M34.8 9.8 35.7 5.9M32.7 6.7 35.4 7.1" style="fill:none;stroke:${cloth};stroke-width:.65;stroke-linecap:round"/>` +
    '<circle cx="33.9" cy="5.6" r=".62" style="fill:#5a4030"/>'
  );
};

// The slide tower's own measures, in parts of its height: half its width at the
// foot, how much narrower it is at the top, how far out its slide goes round
// it, how far down each side of a turn is from the other, and where the slide
// starts and ends (up the tower).
const TOWER = { half: 0.128, taper: 0.42, out: 1.34, tilt: 0.3, from: 0.86, to: 0.075, turns: 3.31 };

/** Half the tower's width, `k` of the way up it. */
const towerHalf = (k) => TOWER.half * (1 - k * TOWER.taper);

/** Where the slide is, u of the way down it (0 to 1), in parts of the tower's height from the middle of its foot; and whether that's in front of the tower. */
function onSlide(u) {
  const k = TOWER.from + (TOWER.to - TOWER.from) * u;
  const a = Math.PI * 2 * TOWER.turns * u;
  const q = towerHalf(k) * TOWER.out;
  return [Math.cos(a) * q, -k + Math.sin(a) * q * TOWER.tilt, Math.sin(a) >= 0];
}

/** The slide tower (a helter-skelter), standing on (0, 0) and th high to its eaves: a striped tower with a slide winding round it down to a mat, and a pointed roof. */
function helterSkelter(th) {
  /** So much of its height, in px. */
  const px = (v) => fx(v * th);
  /** A line across the tower's front, k of the way up, drawn on from its left side (or back from its right). */
  const across = (k, back = false) => {
    const q = towerHalf(k);
    const [x, y] = [q * (back ? -1 : 1), -k];
    return `Q0 ${px(y + q * TOWER.tilt * 2)} ${px(x)} ${px(y)}`;
  };
  let bands = '';
  for (let i = 0; i < 7; i++) {
    const [a, b] = [i / 7, (i + 1) / 7];
    bands += `<path d="M${px(-towerHalf(a))} ${px(-a)}${across(a)}L${px(towerHalf(b))} ${px(-b)}${across(b, true)}Z" style="fill:${i % 2 ? CREAM : FAIR[3]}"/>`;
  }
  // the slide, in pieces: those that go behind the tower, and those in front
  const parts = { true: '', false: '' };
  let last = null;
  const steps = 90;
  for (let i = 0; i <= steps; i++) {
    const [x, y, front] = onSlide(i / steps);
    if (last !== null && last !== front) parts[last] += `L${px(x)} ${px(y)}`;
    parts[front] += `${last === front ? 'L' : 'M'}${px(x)} ${px(y)}`;
    last = front;
  }
  const [ex, ey] = onSlide(1);
  parts.true += `Q${px(ex - 0.05)} ${px(ey + 0.045)} ${px(-0.25)} ${px(-0.018)}`;
  /** The slide as strokes: its outer wall, the bed inside it, and light on its edge. */
  const chute = (d, wall, bed) =>
    `<path d="${d}" style="fill:none;stroke:${wall};stroke-width:${px(0.05)};stroke-linejoin:round;stroke-linecap:round"/><path d="${d}" transform="translate(0 ${px(-0.006)})" style="fill:none;stroke:${bed};stroke-width:${px(0.03)};stroke-linejoin:round;stroke-linecap:round"/>`;
  const roof = towerHalf(1) * 2.7;
  return (
    `<path d="${oval(th * 0.03, th * 0.005, th * 0.24, th * 0.026)}" style="fill:#6f9a5e;fill-opacity:.35"/>` +
    chute(parts.false, '#b8483f', '#d97a6c') +
    `<defs>${lin(
      'fairground-tower',
      [
        [0, '#ffffff', 0.25],
        [0.35, '#ffffff', 0],
        [0.55, '#5b3f63', 0],
        [1, '#5b3f63', 0.3],
      ],
      [0, 0, 1, 0]
    )}</defs>` +
    bands +
    `<path d="M${px(-towerHalf(0))} 0${across(0)}L${px(towerHalf(1))} ${px(-1)}H${px(-towerHalf(1))}Z" style="fill:url(#fairground-tower)"/>` +
    // its door and windows
    `<path d="M${px(0.03)} ${px(0.03)}V${px(-0.05)}A${px(0.026)} ${px(0.026)} 0 0 1 ${px(0.082)} ${px(-0.05)}V${px(0.02)}Z" style="fill:#7a4a52"/><path d="M${px(-0.02)} ${px(-0.9)}V${px(-0.95)}A${px(0.02)} ${px(0.02)} 0 0 1 ${px(0.02)} ${px(-0.95)}V${px(-0.9)}Z" style="fill:#7a4a52"/>` +
    chute(parts.true, '#d9534a', '#ff9c8c') +
    // the mat it ends on
    `<path d="M${px(-0.37)} ${px(0)}L${px(-0.34)} ${px(-0.022)}H${px(-0.225)}L${px(-0.24)} ${px(0)}Z" style="fill:${FAIR[1]}"/>` +
    `<g transform="translate(0 ${px(-0.99)})">${canopy(roof * th, th * 0.2, 10, FAIR[0])}${scallops(roof * th, 10, th * 0.022, FAIR[0])}</g>` +
    `<path d="M0 ${px(-1.17)}V${px(-1.235)}" style="stroke:#b08a5a;stroke-width:${px(0.008)};stroke-linecap:round"/><path d="${oval(0, -th * 1.19, th * 0.011, th * 0.011)}" style="fill:${GOLD}"/>`
  );
}

/**
 * A penguin going down that slide on a mat, over and over, once every `secs` seconds and already
 * `delay` seconds into it, the tower standing on (x, y), `th` px high.
 */
const slider = (x, y, th, secs, delay = 0) =>
  el(
    'fairground-slider',
    {
      left: `${fx(x)}px`,
      top: `${fx(y - th)}px`,
      width: `${fx(th)}px`,
      height: `${fx(th)}px`,
      '--d': `${secs}s`,
      '--delay': `${-delay}s`,
    },
    `<svg viewBox="-9 -13 18 18" style="position:absolute;left:-5.500%;top:-8.400%;width:11%;height:11%">${PENGUIN}</svg>`
  );

/** One of the big wheel's cars, in the colour c, in a 28 x 34 box, hanging from the middle of its top, with the animals in it that hold on to its edge. (which: a whole number; they're in RIDERS) */
function wheelCar(c, which = 0) {
  const [dark, light] = [mix(c, '#4a2f4a', 0.3), mix(c, '#ffffff', 0.35)];
  let hem = '';
  for (let i = 0; i < 6; i++)
    hem += `<path d="M${fx(2.4 + i * 3.87)} 9.800h3.870v1Q${fx(4.33 + i * 3.87)} 13.600 ${fx(2.4 + i * 3.87)} 10.800Z" style="fill:${i % 2 ? c : CREAM}"/>`;
  let [riders, paws] = ['', ''];
  RIDERS[which % RIDERS.length].forEach((who, i, all) => {
    // (alone in the middle, or side by side and a little smaller)
    const [x, k] = all.length < 2 ? [14, 1.05] : [i ? 18.9 : 9.1, 0.9];
    riders += put(guest(who), x, 22.6, k);
    paws += area(oval(x - 2.8 * k, 22.8, 1.05, 0.9) + oval(x + 2.8 * k, 22.8, 1.05, 0.9), CLOTHES[who][1]);
  });
  const tall = RIDERS[which % RIDERS.length].includes('giraffe') ? TALL : '';
  return (
    // (only the giraffe's car has something that sticks out of its box)
    `<svg viewBox="0 0 28 34" style="width:100%;height:100%${tall && ';overflow:visible'}"><path d="M14 0V4" style="stroke:#a88a96;stroke-width:1.800"/>` +
    `<path d="M4.500 12V24M23.500 12V24" style="stroke:#d9b8c0;stroke-width:1.400"/><path d="M4.500 19.500H23.500V25H4.500Z" style="fill:${dark}"/>` +
    riders +
    `<path d="M2.800 23H25.200C25.200 29.800 21.500 33.400 17 33.400H11C6.500 33.400 2.800 29.800 2.800 23Z" style="fill:${c}"/><path d="M16 33.400H17C21.500 33.400 25.200 29.800 25.200 23H20.800C20.800 28.800 19 32 16 33.400Z" style="fill:${dark};fill-opacity:.5"/><path d="M2.300 22.300H25.700V24.700H2.300Z" style="fill:${CREAM}"/>` +
    '<path d="M14 25.900L14.900 28.100L17.200 28.200L15.400 29.700L16 31.900L14 30.700L12 31.900L12.600 29.700L10.800 28.200L13.100 28.100Z" style="fill:#ffe08a"/>' +
    `<path d="M2.400 10.200C3 5.400 8 3 14 3C20 3 25 5.400 25.600 10.200Z" style="fill:${c}"/><path d="M10 10.200C10.200 6.600 11.800 3.900 14 3C16.200 3.900 17.800 6.600 18 10.200Z" style="fill:${light}"/>${hem}${paws}${tall}</svg>`
  );
}

/**
 * The big wheel, R from its hub at (x, y) to its rim, going round in `secs`
 * seconds: rim, spokes and bracing turn as one piece; each car hangs from the
 * rim and turns the other way at the same rate, so it stays upright.
 */
function bigWheel(x, y, R, secs) {
  const cars = 10;
  /** The point `turn` turns round it, `q` of the way out to its rim. */
  const at = (turn, q) =>
    `${fx(Math.cos(turn * Math.PI * 2) * R * q)} ${fx(Math.sin(turn * Math.PI * 2) * R * q)}`;
  let [spokes, lattice, petals, lamps] = ['', '', ['', ''], ''];
  for (let i = 0; i < cars * 2; i++) {
    const a = i / (cars * 2);
    const next = (i + 1) / (cars * 2);
    // (spokes in pairs that cross, as on a bicycle)
    spokes += `M${at(a + 0.012, 0.1)}L${at(a - 0.006, 0.85)}M${at(a - 0.012, 0.1)}L${at(a + 0.006, 0.85)}`;
    lattice += `M${at(a, 0.96)}L${at((a + next) / 2, 0.85)}L${at(next, 0.96)}`;
    petals[i % 2] +=
      `M${at(a - 0.025, 0.12)}Q${at(a - 0.034, 0.27)} ${at(a, 0.37)}Q${at(a + 0.034, 0.27)} ${at(a + 0.025, 0.12)}Z`;
  }
  for (let i = 0; i < cars * 5; i++)
    if (i % 5)
      lamps += ring(
        ...at(i / (cars * 5), 0.985)
          .split(' ')
          .map(Number),
        R * 0.011
      );
  /** A line's width: so much of the wheel's size, and no thinner than `least`. */
  const w = (k, least = 1) => fx(Math.max(least, R * k));
  let inner =
    `<svg viewBox="${fx(-R)} ${fx(-R)} ${fx(R * 2)} ${fx(R * 2)}" style="position:absolute;inset:0;width:100%;height:100%">` +
    `<g style="fill:none"><path d="${spokes}" style="stroke:#f0a3b4;stroke-width:${w(0.007, 0.8)}"/><circle r="${fx(R * 0.52)}" style="stroke:#f0a3b4;stroke-width:${w(0.012)}"/>` +
    `<path d="${lattice}" style="stroke:#f0a3b4;stroke-width:${w(0.012)};stroke-linejoin:round"/>` +
    `<circle r="${fx(R * 0.85)}" style="stroke:#ea8ba0;stroke-width:${w(0.018)}"/><circle r="${fx(R * 0.965)}" style="stroke:#e0637c;stroke-width:${w(0.034, 1.5)}"/><circle r="${fx(R * 0.972)}" style="stroke:#f7a9b8;stroke-width:${w(0.009, 0.8)}"/></g>` +
    `<path d="${lamps}" style="fill:#ffe9a0"/><path d="${petals[0]}" style="fill:${FAIR[3]}"/><path d="${petals[1]}" style="fill:${FAIR[1]}"/>` +
    '</svg>';
  const cs = R * 0.255; // a car's width
  for (let i = 0; i < cars; i++) {
    const a = (i / cars) * Math.PI * 2;
    inner += `<div class="fairground-spin-rev fairground-car" style="left:${fx(R + Math.cos(a) * R * 0.965 - cs / 2)}px;top:${fx(R + Math.sin(a) * R * 0.965)}px;width:${fx(cs)}px;height:${fx((cs * 34) / 28)}px;--d:${secs}s">${wheelCar(FAIR[i % FAIR.length], i)}</div>`;
  }
  return el(
    'fairground-spin fairground-wheel',
    {
      left: `${fx(x - R)}px`,
      top: `${fx(y - R)}px`,
      width: `${fx(R * 2)}px`,
      height: `${fx(R * 2)}px`,
      '--d': `${secs}s`,
    },
    inner
  );
}

/** What the big wheel stands on: its braced legs from the hub at (x, y) to the ground, the platform people get on from, and its hub. */
function wheelLegs(x, y, R, ground) {
  const far = R * 0.5; // how far out its feet are
  let brace = '';
  /** Where a leg is (side -1 or 1), t of the way down it. */
  const leg = (side, t) => `${fx(x + side * far * t)} ${fx(y + (ground - y) * t)}`;
  for (let i = 0; i < 5; i++) {
    const [a, b] = [0.42 + i * 0.11, 0.42 + (i + 1) * 0.11];
    brace += `M${leg(-1, a)}L${leg(1, b)}M${leg(1, a)}L${leg(-1, b)}`;
  }
  /** Both legs, as a line. */
  const legs = `M${leg(-1, 1)}L${fx(x)} ${fx(y)}L${leg(1, 1)}`;
  const deck = ground - R * 0.05;
  let rails = '';
  for (let i = 0; i <= 14; i++)
    rails += `M${fx(x - R * 0.7 + (R * 1.4 * i) / 14)} ${fx(deck)}v${fx(-R * 0.075)}`;
  return (
    `<path d="${oval(x + R * 0.05, ground + R * 0.045, R * 0.82, R * 0.045)}" style="fill:#6f9a5e;fill-opacity:.35"/>` +
    `<path d="${brace}" style="fill:none;stroke:#a9c3cf;stroke-width:${fx(Math.max(0.8, R * 0.011))}"/>` +
    `<path d="${legs}" style="fill:none;stroke:#7f9fb0;stroke-width:${fx(Math.max(2.4, R * 0.052))};stroke-linejoin:round;stroke-linecap:round"/><path d="${legs}" transform="translate(${fx(-R * 0.009)} 0)" style="fill:none;stroke:#b9d0da;stroke-width:${fx(Math.max(0.8, R * 0.016))};stroke-linejoin:round"/>` +
    // the platform: its floor, its striped front and its rail
    `<path d="${rails}M${fx(x - R * 0.72)} ${fx(deck - R * 0.075)}H${fx(x + R * 0.72)}" style="fill:none;stroke:${CREAM};stroke-width:${fx(Math.max(1, R * 0.014))};stroke-linecap:round"/>` +
    `<rect x="${fx(x - R * 0.76)}" y="${fx(deck)}" width="${fx(R * 1.52)}" height="${fx(R * 0.09)}" rx="${fx(R * 0.015)}" style="fill:${FAIR[1]}"/><rect x="${fx(x - R * 0.76)}" y="${fx(deck)}" width="${fx(R * 1.52)}" height="${fx(R * 0.026)}" rx="${fx(R * 0.013)}" style="fill:#8fdcd6"/><path d="M${fx(x - R * 0.7)} ${fx(deck + R * 0.057)}H${fx(x + R * 0.7)}" style="stroke:${CREAM};stroke-width:${fx(R * 0.022)};stroke-dasharray:${fx(R * 0.05)} ${fx(R * 0.05)}"/>` +
    `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(R * 0.1)}" style="fill:${FAIR[3]};stroke:#d9a53a;stroke-width:${fx(Math.max(1, R * 0.02))}"/><circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(R * 0.045)}" style="fill:${FAIR[0]}"/>`
  );
}

/**
 * A pennant `w` px long on its pole at (x, y), in the colour c, flying: a flap every `secs`
 * seconds. delay: when the first one starts, also in seconds (below 0: it's under way already).
 */
const pennant = (x, y, w, c, secs, delay = 0) =>
  sprite('fairground-flag', x, y, w, w * 0.6, '0 0 20 12', `<path d="M0 0L20 5L0 11Z" style="fill:${c}"/>`, {
    '--d': `${fx(secs)}s`,
    '--delay': `${fx(delay)}s`,
  });

/** Bulbs in two sets that light by turns: [x, y, radius] each. */
function bulbs(list) {
  let h = '';
  for (let set = 0; set < 2; set++) {
    const dots = list
      .filter((_, i) => i % 2 === set)
      .map(([x, y, size]) => `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(Math.max(1.2, size))}"/>`);
    h += `<svg class="fairground-full fairground-bulbs" style="--delay:${set ? -0.7 : 0}s"><g style="fill:#fff3b8;stroke:#e9b13c;stroke-width:.8">${dots.join('')}</g></svg>`;
  }
  return h;
}

/** Where the bulbs go along the edge of the roundabout's roof (see roundabout()). */
const roofBulbs = (x, y, cw) =>
  frontOf(15, cw * 0.545, cw * 0.049)
    .slice(1, -1)
    .map(([px, py]) => [x + px, y - cw * 0.527 + py, cw * 0.0115]);

/** Where the bulbs go round the hub of the big wheel, whose middle is at (x, y) and whose radius is R. */
const hubBulbs = (x, y, R) =>
  Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    return [x + Math.cos(a) * R * 0.15, y + Math.sin(a) * R * 0.15, R * 0.016];
  });

/** The roundabout, `cw` px wide, standing at (x, y): its still parts, the horses going up and down their poles (two behind, four in front), then the roof over them. */
function roundabout(x, y, cw) {
  const eaves = y - cw * 0.55;
  /** So much of its width, in px. */
  const px = (v) => fx(cw * v);
  /** A round step: `up` its top, `q` half its width, `t` how thick, in a colour for its side and one for its top. */
  const step = (up, q, t, side, top) =>
    `<path d="M${px(-q)} ${px(-up)}V${px(t - up)}A${px(q)} ${px(q * 0.11)} 0 0 0 ${px(q)} ${px(t - up)}V${px(-up)}Z" style="fill:${side}"/><path d="${oval(0, -cw * up, cw * q, cw * q * 0.11)}" style="fill:${top}"/>`;
  let edge = '';
  for (const [ex, ey] of frontOf(18, cw * 0.49, cw * 0.054).slice(1, -1))
    edge += oval(ex, ey - cw * 0.0475, cw * 0.011, cw * 0.011);
  // the middle: a drum of gilt panels and mirrors
  let drum = '';
  const wall = frontOf(5, cw * 0.13, cw * 0.012);
  for (let i = 0; i < 5; i++) {
    const [[x0, y0], [x1, y1]] = [wall[i], wall[i + 1]];
    const mid = (x0 + x1) / 2;
    drum +=
      `<path d="M${fx(x0)} ${px(-0.56)}V${fx(y0 - cw * 0.085)}L${fx(x1)} ${fx(y1 - cw * 0.085)}V${px(-0.56)}Z" style="fill:${rounded(i % 2 ? FAIR[2] : CREAM, (i + 0.5) / 5)}"/>` +
      `<path d="${oval(mid, -cw * 0.33, (x1 - x0) * 0.3, cw * 0.05)}" style="fill:#cfeaf2;stroke:${GOLD};stroke-width:${px(0.007)}"/><path d="${oval(mid, -cw * 0.18, (x1 - x0) * 0.24, cw * 0.02)}" style="fill:${GOLD}"/>`;
  }
  let h = screen(
    `<g transform="translate(${fx(x)} ${fx(y)})"><path d="${oval(cw * 0.03, cw * 0.045, cw * 0.62, cw * 0.075)}" style="fill:#6f9a5e;fill-opacity:.4"/>` +
      step(0.03, 0.55, 0.045, '#2a9a98', FAIR[1]) +
      step(0.075, 0.5, 0.045, '#d9574c', '#f7dfc0') +
      `<path d="${edge}" style="fill:#ffe08a"/>${drum}</g>`
  );
  /** One horse on its pole: o across from the middle, `down` nearer to us, `k` its size, in a cloth of colour c; i: which (they're out of step). */
  const mount = (o, down, k, c, i) => {
    const [mx, foot] = [x + cw * o, y - cw * (0.075 - down)];
    const hw = cw * 0.235 * k;
    return (
      el('fairground-pole', {
        left: `${fx(mx - cw * 0.007 * k)}px`,
        top: `${fx(eaves)}px`,
        width: `${fx(Math.max(1.4, cw * 0.014 * k))}px`,
        height: `${fx(foot - eaves)}px`,
      }) +
      sprite(
        'fairground-gallop',
        mx - hw * 0.5,
        foot - cw * 0.03 - hw * 0.75 - cw * 0.03,
        hw,
        hw * 0.75,
        '0 0 40 30',
        horse(c),
        {
          '--dy': `${fx(-cw * 0.1 * k)}px`,
          '--d': `${fx(2.6 + (i % 2) * 0.5)}s`,
          '--delay': `${fx(-i * 0.9)}s`,
        }
      )
    );
  };
  h += mount(-0.25, -0.035, 0.7, FAIR[4], 4) + mount(0.25, -0.035, 0.7, FAIR[0], 5);
  [-0.4, -0.15, 0.15, 0.4].forEach(
    (o, i) => (h += mount(o, i % 3 ? 0.035 : 0.016, 1, FAIR[(i * 2 + 1) % FAIR.length], i))
  );
  // the roof's edge: a painted board of small mirrors between two gilt lines
  const [q, dip] = [cw * 0.545, cw * 0.049];
  /** The line round the front of the roof's edge, `up` from it. */
  const line = (up) => `M${fx(-q)} ${px(-up)}A${fx(q)} ${fx(dip)} 0 0 0 ${fx(q)} ${px(-up)}`;
  let mirrors = '';
  frontOf(14, q, dip)
    .slice(1, -1)
    .forEach(([mx, my], i, all) => {
      const thin = Math.sin((Math.PI * (i + 1)) / (all.length + 1)); // (seen from the side near the ends)
      mirrors += oval(mx, my + cw * 0.012, cw * 0.018 * thin, cw * 0.016);
    });
  return (
    h +
    screen(
      `<g transform="translate(${fx(x)} ${fx(eaves)})"><g transform="translate(0 ${px(0.05)})">${scallops(cw * 1.09, 16, cw * 0.034, FAIR[1])}</g>` +
        `<path d="${line(0.012)}V${px(0.05)}A${fx(q)} ${fx(dip)} 0 0 1 ${fx(-q)} ${px(0.05)}Z" style="fill:${FAIR[2]}"/><path d="M${fx(q * 0.3)} ${px(0.09)}Q${fx(q * 0.8)} ${px(0.08)} ${fx(q)} ${px(0.05)}V${px(-0.012)}L${fx(q * 0.3)} ${px(0.03)}Z" style="fill:#5b3f63;fill-opacity:.12"/>` +
        `<path d="${mirrors}" style="fill:#e4f5fa;stroke:${GOLD};stroke-width:${px(0.005)}"/><path d="${line(-0.05)}" style="fill:none;stroke:${GOLD};stroke-width:${px(0.011)}"/>` +
        `<g transform="translate(0 ${px(-0.012)})">${canopy(cw * 1.09, cw * 0.28, 16, FAIR[0])}</g><path d="${line(0.012)}" style="fill:none;stroke:${GOLD};stroke-width:${px(0.013)}"/>` +
        `<path d="M0 ${px(-0.27)}v${px(-0.085)}" style="stroke:#b08a5a;stroke-width:${fx(Math.max(1, cw * 0.012))};stroke-linecap:round"/>` +
        `<circle cy="${px(-0.29)}" r="${px(0.022)}" style="fill:${GOLD}"/></g>`
    ) +
    pennant(x, eaves - cw * 0.355, cw * 0.118, FAIR[1], 1.1)
  );
}

/** A stall standing on (0, 0), w wide: a striped awning of the colour c over a counter. kind: 'popcorn', which an elephant sells, or 'floss' (candy floss on sticks), which a sheep does. */
function booth(r, w, c, kind) {
  /** So much of its width, in px. */
  const px = (v) => fx(w * v);
  let front = '';
  let awning = '';
  let hem = '';
  for (let i = 0; i < 8; i++) {
    const [a, b] = [-0.46 + i * 0.115, -0.46 + (i + 1) * 0.115];
    front += `<rect x="${px(a)}" y="${px(-0.36)}" width="${px(0.1155)}" height="${px(0.36)}" style="fill:${i % 2 ? CREAM : mix(c, '#ffffff', 0.12)}"/>`;
    awning += `<path d="M${px(a * 0.86)} ${px(-0.98)}H${px(b * 0.86)}L${px(b * 1.17)} ${px(-0.78)}H${px(a * 1.17)}Z" style="fill:${i % 2 ? CREAM : c}"/>`;
    hem += `<path d="M${px(a * 1.17)} ${px(-0.782)}H${px(b * 1.17)}V${px(-0.75)}Q${px(((a + b) / 2) * 1.17)} ${px(-0.69)} ${px(a * 1.17)} ${px(-0.75)}Z" style="fill:${i % 2 ? c : CREAM}"/>`;
  }
  let goods = '';
  let sign = '';
  if (kind === 'popcorn') {
    /** A box of popcorn with its foot at (x, y), s high. */
    const boxed = (x, y, s) => {
      let puffs = '';
      for (let i = 0; i < 9; i++)
        puffs += oval(x + s * (((i % 5) - 2) * 0.15), y - s * (0.78 + (i % 3) * 0.09), s * 0.11, s * 0.1);
      return `<path d="${puffs}" style="fill:#ffe9a8;stroke:#f0c765;stroke-width:${fx(s * 0.02)}"/><path d="M${fx(x - s * 0.26)} ${fx(y)}L${fx(x - s * 0.36)} ${fx(y - s * 0.72)}H${fx(x + s * 0.36)}L${fx(x + s * 0.26)} ${fx(y)}Z" style="fill:${CREAM}"/><path d="M${fx(x - s * 0.26)} ${fx(y)}L${fx(x - s * 0.36)} ${fx(y - s * 0.72)}H${fx(x - s * 0.2)}L${fx(x - s * 0.14)} ${fx(y)}ZM${fx(x - s * 0.06)} ${fx(y)}L${fx(x - s * 0.08)} ${fx(y - s * 0.72)}H${fx(x + s * 0.08)}L${fx(x + s * 0.06)} ${fx(y)}ZM${fx(x + s * 0.26)} ${fx(y)}L${fx(x + s * 0.36)} ${fx(y - s * 0.72)}H${fx(x + s * 0.2)}L${fx(x + s * 0.14)} ${fx(y)}Z" style="fill:#e8604f"/>`;
    };
    for (const bx of [-0.33, 0.2, 0.35]) goods += boxed(w * bx, -w * 0.395, w * 0.17);
    sign = boxed(0, -w * 0.985, w * 0.25);
  } else {
    /** Candy floss on its stick, the puff's middle at (x, y), s across. */
    const floss = (x, y, s, colour) => {
      let puff = '';
      for (let i = 0; i < 6; i++) puff += oval(...go(x, y, i * 60 + 15, s * 0.24), s * 0.26, s * 0.25);
      return `<path d="M${fx(x)} ${fx(y)}V${fx(y + s * 0.95)}" style="stroke:#fff3dc;stroke-width:${fx(s * 0.07)};stroke-linecap:round"/><path d="${puff}" style="fill:${colour}"/><path d="${oval(x - s * 0.14, y - s * 0.16, s * 0.17, s * 0.13)}" style="fill:#fff;fill-opacity:.4"/>`;
    };
    [
      [-0.35, '#f7a1bd'],
      [-0.21, '#9fd8ec'],
      [0.2, '#c9b0f2'],
      [0.34, '#f7a1bd'],
    ].forEach(
      ([fxx, colour], i) => (goods += floss(w * fxx, -w * (0.55 + (i % 2) * 0.015), w * 0.15, colour))
    );
    sign = floss(0, -w * 1.12, w * 0.24, '#f48aa6');
  }
  return (
    `<path d="${oval(w * 0.03, w * 0.008, w * 0.56, w * 0.05)}" style="fill:#6f9a5e;fill-opacity:.35"/>` +
    `<rect x="${px(-0.44)}" y="${px(-0.9)}" width="${px(0.88)}" height="${px(0.6)}" style="fill:${mix(c, '#4a2f4a', 0.55)}"/><rect x="${px(-0.44)}" y="${px(-0.8)}" width="${px(0.88)}" height="${px(0.14)}" style="fill:#3a2430;fill-opacity:.25"/>` +
    `${put(guest(kind === 'popcorn' ? 'elephant' : 'sheep'), 0, -w * 0.455, w * 0.024)}${front}<rect x="${px(-0.49)}" y="${px(-0.4)}" width="${px(0.98)}" height="${px(0.055)}" rx="${px(0.012)}" style="fill:#d9a25f"/><rect x="${px(-0.49)}" y="${px(-0.4)}" width="${px(0.98)}" height="${px(0.018)}" rx="${px(0.009)}" style="fill:#f0c48a"/>` +
    `${goods}<path d="M${px(-0.45)} ${px(-0.38)}V${px(-0.9)}M${px(0.45)} ${px(-0.38)}V${px(-0.9)}" style="stroke:${CREAM};stroke-width:${px(0.03)}"/>${sign}${awning}${hem}<path d="M${px(0.06)} ${px(-0.98)}H${px(0.4)}L${px(0.54)} ${px(-0.75)}H${px(0.1)}Z" style="fill:#5b3f63;fill-opacity:.1"/>`
  );
}

/** A toy duck facing left, sitting on the water at (0, 0): 20 across, with a ring on its head to hook it by. */
const DUCK =
  '<path d="M-6-9.500A2.200 2.200 0 1 1-1.800-9.500" transform="translate(1.900-3.100)" style="fill:none;stroke:#d9574c;stroke-width:1.100"/><path d="M-10-1C-10 3-4 4 0 4C6 4 10 1.500 10.500-5C8-3 5.500-3.200 3-3.600C5-6 4.500-12.500-1.500-13C-7-13.300-8.500-8.500-6.500-5.200C-9-4.600-10-3-10-1Z" style="fill:#ffd34d"/><path d="M10.500-5C10 1.500 6 4 0 4C-3 4-8 3.500-9.600 1C-4 2.500 6 2 10.500-5Z" style="fill:#e9ae2e"/><path d="M0-1.500C3.500-2.500 6-2 7.500-3C7 .5 3 2 0-1.500Z" style="fill:#f0ba35"/><path d="M-7.200-8.600L-11.500-7.600Q-9.500-5.600-6.800-6.300Z" style="fill:#ee7a3a"/><circle cx="-4" cy="-9.300" r="1" style="fill:#3a2430"/>';

/** The hook-a-duck pool standing on (x, y), w wide: a round pool, two rings of toy ducks bobbing in it, and the rods. */
function duckPool(r, x, y, w) {
  /** So much of its width, in px. */
  const px = (v) => fx(w * v);
  let side = '';
  const [rim, foot] = [frontOf(14, w * 0.5, w * 0.13), frontOf(14, w * 0.47, w * 0.122)];
  for (let i = 0; i < 14; i++)
    side += `<path d="M${fx(rim[i][0])} ${fx(rim[i][1] - w * 0.2)}L${fx(rim[i + 1][0] + 0.2)} ${fx(rim[i + 1][1] - w * 0.2)}L${fx(foot[i + 1][0] + 0.2)} ${fx(foot[i + 1][1] - w * 0.08)}L${fx(foot[i][0])} ${fx(foot[i][1] - w * 0.08)}Z" style="fill:${rounded(i % 2 ? CREAM : '#5aa9d6', (i + 0.5) / 14)}"/>`;
  let h = screen(
    `<g transform="translate(${fx(x)} ${fx(y)})"><path d="${oval(w * 0.03, w * 0.0, w * 0.53, w * 0.07)}" style="fill:#6f7a5e;fill-opacity:.3"/>${side}` +
      `<path d="${oval(0, -w * 0.2, w * 0.5, w * 0.13)}" style="fill:${FAIR[0]}"/><path d="${oval(0, -w * 0.2, w * 0.462, w * 0.112)}" style="fill:#4fb3d9"/><path d="${oval(0, -w * 0.19, w * 0.43, w * 0.095)}" style="fill:#79cbe6"/>` +
      `<path d="M${px(-0.3)} ${px(-0.2)}q${px(0.05)} ${px(-0.012)} ${px(0.1)} 0M${px(0.06)} ${px(-0.14)}q${px(0.05)} ${px(-0.012)} ${px(0.1)} 0M${px(0.12)} ${px(-0.25)}q${px(0.04)} ${px(-0.01)} ${px(0.08)} 0" style="fill:none;stroke:#fff;stroke-opacity:.8;stroke-width:${px(0.008)};stroke-linecap:round"/></g>`
  );
  for (const [set, list] of [
    [
      0,
      [
        [-0.18, -0.255, 1],
        [0.2, -0.25, -1],
        [0.02, -0.2, 1],
      ],
    ],
    [
      1,
      [
        [-0.29, -0.17, -1],
        [0.3, -0.165, 1],
        [-0.02, -0.125, -1],
      ],
    ],
  ]) {
    let ducks = '';
    for (const [dx, dy, way] of list)
      ducks += `<path d="${oval(w * dx, w * (dy + 0.012), w * 0.066, w * 0.012)}" style="fill:#2f8fb5;fill-opacity:.55"/>${put(DUCK, w * dx, w * dy, w * 0.0066 * way, w * 0.0066)}`;
    h += sprite(
      'fairground-paddle',
      x - w * 0.45,
      y - w * 0.4,
      w * 0.9,
      w * 0.34,
      `${px(-0.45)} ${px(-0.4)} ${px(0.9)} ${px(0.34)}`,
      ducks,
      {
        '--dx': `${fx(w * (set ? -0.03 : 0.03))}px`,
        '--dy': `${fx(w * 0.012)}px`,
        '--d': `${set ? 3.4 : 2.8}s`,
      }
    );
  }
  return h;
}

/** A balloon in the colour c, its string's end at (0, 0) and its middle at (x, y), s across. */
const balloon = (x, y, s, c) =>
  `<path d="M0 0Q${fx(x * 0.35)} ${fx(y * 0.5)} ${fx(x)} ${fx(y + s * 0.62)}" style="fill:none;stroke:#b9a48c;stroke-width:${fx(s * 0.025)}"/><path d="M${fx(x)} ${fx(y + s * 0.58)}l${fx(-s * 0.07)} ${fx(s * 0.1)}h${fx(s * 0.14)}Z" style="fill:${mix(c, '#4a2f4a', 0.25)}"/>` +
  `<path d="M${fx(x)} ${fx(y - s * 0.56)}C${fx(x + s * 0.4)} ${fx(y - s * 0.56)} ${fx(x + s * 0.5)} ${fx(y - s * 0.22)} ${fx(x + s * 0.48)} ${fx(y)}C${fx(x + s * 0.44)} ${fx(y + s * 0.32)} ${fx(x + s * 0.16)} ${fx(y + s * 0.56)} ${fx(x)} ${fx(y + s * 0.6)}C${fx(x - s * 0.16)} ${fx(y + s * 0.56)} ${fx(x - s * 0.44)} ${fx(y + s * 0.32)} ${fx(x - s * 0.48)} ${fx(y)}C${fx(x - s * 0.5)} ${fx(y - s * 0.22)} ${fx(x - s * 0.4)} ${fx(y - s * 0.56)} ${fx(x)} ${fx(y - s * 0.56)}Z" style="fill:${c}"/>` +
  `<path d="M${fx(x + s * 0.12)} ${fx(y + s * 0.54)}C${fx(x + s * 0.34)} ${fx(y + s * 0.26)} ${fx(x + s * 0.4)} ${fx(y - s * 0.1)} ${fx(x + s * 0.3)} ${fx(y - s * 0.42)}C${fx(x + s * 0.5)} ${fx(y - s * 0.24)} ${fx(x + s * 0.5)} ${fx(y - s * 0.02)} ${fx(x + s * 0.48)} ${fx(y)}C${fx(x + s * 0.44)} ${fx(y + s * 0.3)} ${fx(x + s * 0.24)} ${fx(y + s * 0.48)} ${fx(x + s * 0.12)} ${fx(y + s * 0.54)}Z" style="fill:#4a2f4a;fill-opacity:.13"/><path d="${oval(x - s * 0.2, y - s * 0.24, s * 0.09, s * 0.15, 24)}" style="fill:#fff;fill-opacity:.55"/>`;

/** A bunch of balloons on their strings, all held at (0, 0), about `size` px tall. */
function balloons(size) {
  const s = size * 0.27;
  let h = '';
  [
    [-0.16, -0.62],
    [0.17, -0.64],
    [0, -0.78],
    [-0.27, -0.76],
    [0.29, -0.8],
    [-0.12, -0.9],
    [0.13, -0.93],
    [-0.01, -0.62],
  ].forEach(
    ([x, y], i) => (h += balloon(size * x, size * y, s, [...FAIR, '#7fc8f0'][(i * 2 + (i > 2 ? 1 : 0)) % 6]))
  );
  return h;
}

/** A hot-air balloon, far off in the sky, in a 60 x 84 box. c1, c2: its gores' colours. */
function hotAir(c1, c2) {
  let gores = '';
  // each gore from the crown to the mouth, narrower towards the sides
  const xs = [-1, -0.82, -0.5, -0.17, 0.17, 0.5, 0.82, 1];
  for (let i = 0; i < 7; i++) {
    const [a, b] = [xs[i], xs[i + 1]];
    gores += `<path d="M30 2C${fx(30 + a * 37)} 2 ${fx(30 + a * 36)} 40 ${fx(30 + a * 7)} 62H${fx(30 + b * 7)}C${fx(30 + b * 36)} 40 ${fx(30 + b * 37)} 2 30 2Z" style="fill:${rounded(i % 2 ? c2 : c1, (i + 0.5) / 7)}"/>`;
  }
  return `<svg viewBox="0 0 60 84" style="width:100%;height:100%">${gores}<path d="M23.500 62H36.500L35.500 65H24.500Z" style="fill:${mix(c1, '#4a2f4a', 0.4)}"/><path d="M25 65L26.500 74M35 65L33.500 74M30 65V74" style="stroke:#a88a6a;stroke-width:.6"/><path d="M25.500 74H34.500L33.700 81Q30 82.500 26.300 81Z" style="fill:#c98f55"/><path d="M25 73.400H35V75.300H25Z" style="fill:#8f6440"/></svg>`;
}

/** A round-headed tree standing on (0, 0), s tall. tones: [lit, middle, shade]. */
function fairTree(r, s, [lit, mid, shade]) {
  let [a, b, c] = ['', '', ''];
  for (let i = 0; i < 7; i++) {
    const [x, y] = go(0, -s * 0.62, i * 52 + 10, s * 0.2);
    const q = s * between(r, 0.15, 0.2);
    a += oval(x + s * 0.02, y + s * 0.03, q, q * 0.95);
    b += oval(x - s * 0.015, y - s * 0.01, q * 0.9, q * 0.86);
    if (x < s * 0.06 && y < -s * 0.55) c += oval(x - s * 0.04, y - s * 0.05, q * 0.5, q * 0.42);
  }
  return `<path d="M${fx(-s * 0.03)} 0L${fx(-s * 0.018)} ${fx(-s * 0.45)}H${fx(s * 0.02)}L${fx(s * 0.035)} 0Z" style="fill:#a5805c"/><path d="${a}${oval(0, -s * 0.6, s * 0.24, s * 0.22)}" style="fill:${shade}"/><path d="${b}${oval(-s * 0.02, -s * 0.62, s * 0.22, s * 0.2)}" style="fill:${mid}"/><path d="${c}" style="fill:${lit}"/>`;
}

/** A fair-weather cloud in a 100 x 38 box: flat underneath, heaped on top. */
function heapedCloud(r) {
  let [body, under] = [oval(50, 28, 44, 7), oval(50, 30.5, 42, 4.5)];
  for (let i = 0; i < 6; i++) {
    const x = 17 + i * 13.2;
    const q = 8 + Math.sin(((i + 0.6) / 6) * Math.PI) * 9 + r() * 2;
    body += oval(x, 28 - q * 0.62, q, q * 0.8);
  }
  under += oval(34, 28, 14, 4) + oval(66, 27.5, 15, 5);
  return `<svg viewBox="0 0 100 38"><path d="${body}" style="fill:#fff"/><path d="${under}" style="fill:#dcebf3;fill-opacity:.85"/></svg>`;
}

/**
 * A string of bunting from (x0, y0) to (x1, y1) that hangs `sag` lower in the
 * middle, with `n` small flags along it in the fair's colours, each hanging
 * point down from its place on the string, 2 `s` px wide.
 */
function bunting(x0, y0, x1, y1, sag, n, s) {
  const [cx, cy] = [(x0 + x1) / 2, (y0 + y1) / 2 + sag * 2];
  let [g, folds, hems] = ['', '', ''];
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const u = 1 - t;
    const x = u * u * x0 + 2 * u * t * cx + t * t * x1;
    const y = u * u * y0 + 2 * u * t * cy + t * t * y1;
    g += `<path d="M${fx(x - s)} ${fx(y)}h${fx(s * 2)}Q${fx(x + s * 0.5)} ${fx(y + s * 1.2)} ${fx(x)} ${fx(y + s * 2.3)}Q${fx(x - s * 0.5)} ${fx(y + s * 1.2)} ${fx(x - s)} ${fx(y)}Z" style="fill:${FAIR[i % FAIR.length]}"/>`;
    folds += `M${fx(x + s)} ${fx(y)}Q${fx(x + s * 0.5)} ${fx(y + s * 1.2)} ${fx(x)} ${fx(y + s * 2.3)}L${fx(x + s * 0.3)} ${fx(y)}Z`;
    hems += `M${fx(x - s)} ${fx(y + s * 0.14)}h${fx(s * 2)}`;
  }
  return `<path d="M${fx(x0)} ${fx(y0)}Q${fx(cx)} ${fx(cy)} ${fx(x1)} ${fx(y1)}" style="fill:none;stroke:#c9b79f;stroke-width:${fx(Math.max(1.2, s * 0.1))}"/>${g}<path d="${folds}" style="fill:#4a2f4a;fill-opacity:.1"/><path d="${hems}" style="stroke:#fff;stroke-opacity:.55;stroke-width:${fx(s * 0.24)}"/>`;
}

/** A picket fence along the bottom of a W x H px box. M sets how big its pickets are. */
function picketFence(W, H, M) {
  let [d, dim] = ['', ''];
  const y0 = H - M * 0.035;
  for (let x = M * 0.02; x < W; x += M * 0.055) {
    d += `M${fx(x)} ${fx(H)}V${fx(y0)}l${fx(M * 0.011)} ${fx(-M * 0.014)}l${fx(M * 0.011)} ${fx(M * 0.014)}V${fx(H)}Z`;
    dim += `M${fx(x + M * 0.015)} ${fx(H)}V${fx(y0 - M * 0.009)}l${fx(M * 0.007)} ${fx(M * 0.009)}V${fx(H)}Z`;
  }
  return (
    `<path d="M0 ${fx(H - M * 0.016)}H${fx(W)}" style="stroke:#e3d3bb;stroke-width:${fx(M * 0.008)}"/>` +
    `<path d="${d}" style="fill:#fffaf0;stroke:#dcc8aa;stroke-width:${fx(Math.max(1, M * 0.0015))}"/><path d="${dim}" style="fill:#ead9bf"/>`
  );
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
 * A <div> of a scene, as HTML (fairground.css places it absolutely). `cls`: its classes;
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
const screen = (inner, cls = 'fairground-full') =>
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
    `fairground-cluster ${cls}`,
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
 * A colour gradient for <defs>, from (x1, y1) to (x2, y2) in parts of the
 * shape: straight down it, unless told otherwise. stops: [offset 0-1, colour,
 * opacity (1 if left out)] each.
 */
const lin = (id, stops, [x1, y1, x2, y2] = [0, 0, 0, 1]) =>
  `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${gradientStops(stops)}</linearGradient>`;
/** The stops of a gradient: [offset, colour, opacity] each. */
const gradientStops = (stops) =>
  stops
    .map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}"${a < 1 ? ` stop-opacity="${a}"` : ''}/>`)
    .join('');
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
 * Ground right across the screen, W x H: a lumpy top edge through `pts`
 * ([x, y] from x = 0 to W), run on past both sides of the screen (or it would
 * curl down at the corners), and filled down to the bottom.
 */
function land(pts, W, H, colour) {
  const past = W * 0.15;
  const all = [[-past, pts[0][1]], ...pts, [W + past, pts[pts.length - 1][1]]];
  return `<path d="${lumps(all)}V${fx(H + 6)}H${fx(-past)}Z" style="fill:${colour}"/>`;
}
/** A point `d` away from (x, y) in direction `a` (degrees, 0 is up, clockwise). */
const go = (x, y, a, d) => [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];
/**
 * A picture that rocks about its foot (fairground-sway): `inner` is drawn about (0, 0),
 * the foot, which goes at (x, y); `box` is how far the drawing reaches from
 * there: [left, up, right, down] in px. `turn`: how many degrees it rocks.
 * `secs`: how long one swing takes; `delay`: how many seconds into it this one
 * is.
 */
function rocker(x, y, box, inner, { turn = 1.2, secs = 7, delay = 0 } = {}) {
  const [l, u, rt, d] = box;
  const w = l + rt;
  const h = u + d;
  return sprite('fairground-sway', x - l, y - u, w, h, `${fx(-l)} ${fx(-u)} ${fx(w)} ${fx(h)}`, inner, {
    'transform-origin': `${fx(l)}px ${fx(u)}px`,
    '--turn': deg(turn),
    '--d': `${fx(secs)}s`,
    '--delay': `${fx(-delay)}s`,
  });
}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="fairground ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#dcf0f6, #eef6ee 55%, #fff5e4)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'wheel', name: { en: 'Ferris wheel', es: 'Noria' }, draw: (s) => bigWheelOnLegs(s) },
  { id: 'carousel', name: { en: 'Carousel', es: 'Carrusel' }, draw: (s) => carousel(s) },
  { id: 'horse', name: { en: 'Carousel horse', es: 'Caballito' }, draw: (s) => carouselHorse(s) },
  { id: 'red-tent', name: { en: 'Red tent', es: 'Carpa roja' }, draw: (s) => showTent(s) },
  { id: 'ducks', name: { en: 'Hook-a-duck', es: 'Pesca de patitos' }, draw: (s) => hookADuck(s) },
  {
    id: 'bunting',
    name: { en: 'Bunting', es: 'Banderines' },
    fills: true,
    wide: true,
    draw: (w, h) => strungBunting(w, h),
  },
  { id: 'tower', name: { en: 'Slide tower', es: 'Torre con tobogán' }, draw: (s) => slideTower(s) },
  { id: 'popcorn', name: { en: 'Popcorn stall', es: 'Puesto de palomitas' }, draw: (s) => stall(s) },
  { id: 'hot-air', name: { en: 'Hot-air balloon', es: 'Globo aerostático' }, draw: (s) => hotAirBalloon(s) },
  { id: 'cabin', name: { en: 'Ferris wheel car', es: 'Cabina de la noria' }, draw: (s) => wheelCabin(s) },
  { id: 'teal-tent', name: { en: 'Teal tent', es: 'Carpa turquesa' }, draw: (s) => showTent(s, FAIR[1]) },
  { id: 'balloons', name: { en: 'Balloons', es: 'Globos' }, draw: (s) => balloonBunch(s) },
  {
    id: 'floss',
    name: { en: 'Candy floss stall', es: 'Puesto de algodón de azúcar' },
    draw: (s) => stall(s, 'floss'),
  },
  { id: 'duck', name: { en: 'Toy duck', es: 'Patito de juguete' }, draw: (s) => toyDuck(s) },
  { id: 'confetti', name: { en: 'Confetti', es: 'Confeti' }, fills: true, draw: (w, h) => confetti(w, h) },
  {
    id: 'fence',
    name: { en: 'Picket fence', es: 'Valla de madera' },
    fills: true,
    wide: true,
    draw: (w, h) => fence(w, h),
  },
  { id: 'pennant', name: { en: 'Pennant', es: 'Banderín' }, draw: (s) => flyingPennant(s) },
  { id: 'streamer', name: { en: 'Streamer', es: 'Serpentina' }, draw: (s) => streamer(s) },
];
