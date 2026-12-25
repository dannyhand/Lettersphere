/*! Fairground, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A fair on a summer afternoon: a big wheel turning with its cars hanging
// level, a roundabout whose horses rise and fall, a helter-skelter, striped
// tents, pennants, bunting and bulbs. It's all SVG, moved by CSS.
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
// slideTower, showTent, wheelCabin, flyingPennant, strungBunting, fence,
// confetti, streamer.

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

/** Fairground: a fair on a summer afternoon: a big wheel turning, a roundabout with its horses rising and falling, striped tents, bunting and strings of bulbs. */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const gy = H - Math.max(M * 0.16, H * 0.12); // the ground
  layout.fairGround = gy;

  // ---- far off: soft hills, and small tents on them ----
  let art = '';
  {
    const pts = [];
    for (let i = 0; i <= 8; i++) pts.push([(W * i) / 8, gy - M * between(r, 0.04, 0.12)]);
    let d = `M0 ${fx(H)}V${fx(pts[0][1])}`;
    for (let i = 1; i < pts.length; i++) {
      const mx = (pts[i - 1][0] + pts[i][0]) / 2;
      d += `C${fx(mx)} ${fx(pts[i - 1][1])} ${fx(mx)} ${fx(pts[i][1])} ${fx(pts[i][0])} ${fx(pts[i][1])}`;
    }
    art += `<path d="${d}V${fx(H)}Z" style="fill:#d9ecc8"/>`;
    for (let i = 0; i < Math.round(W / (M * 0.3)); i++) {
      const s = M * between(r, 0.05, 0.08);
      art += `<g style="opacity:.55">${put(tent(s, s * 0.9, pick(r, FAIR)), W * between(r, 0.04, 0.96), gy - M * between(r, 0.02, 0.07), 1)}</g>`;
    }
  }
  // the ground: trodden grass, and a path of pale gravel across it
  art +=
    `<path d="M0 ${fx(gy)}C${fx(W * 0.3)} ${fx(gy - M * 0.012)} ${fx(W * 0.7)} ${fx(gy + M * 0.012)} ${fx(W)} ${fx(gy)}V${fx(H)}H0Z" style="fill:#bfe0a4"/>` +
    `<path d="M0 ${fx(gy + (H - gy) * 0.5)}C${fx(W * 0.3)} ${fx(gy + (H - gy) * 0.36)} ${fx(W * 0.7)} ${fx(gy + (H - gy) * 0.62)} ${fx(W)} ${fx(gy + (H - gy) * 0.46)}V${fx(H)}H0Z" style="fill:#f3e6cf"/>`;

  // ---- where things stand ----
  const R = Math.min(M * (wide ? 0.36 : 0.4), (gy - Math.max(M * 0.12, H * 0.1)) * 0.46); // the big wheel's radius
  const hub = [wide ? W * 0.27 : W * 0.37, gy - R - M * 0.09];
  const cw = M * 0.38; // the roundabout's width
  const round = [wide ? W * 0.6 : Math.min(W * 0.74, W - cw * 0.52), gy + (H - gy) * 0.3];
  layout.fairWheel = hub;

  // tents behind the rides
  const tents = wide
    ? [
        [W * 0.44, M * 0.3, FAIR[1]],
        [W * 0.85, M * 0.34, FAIR[0]],
        [W * 0.06, M * 0.24, FAIR[4]],
      ]
    : [
        [W * 0.9, M * 0.3, FAIR[0]],
        [W * 0.08, M * 0.24, FAIR[1]],
      ];
  const flags = []; // [x, y, colour]: the pennants, pieces of their own so they can fly
  tents.forEach(([x, s, c]) => {
    art += put(tent(s, s * 0.95, c), x, gy + M * 0.012, 1);
    flags.push([x, gy + M * 0.012 - s * 0.95 * 1.02, c]);
  });
  // a helter-skelter
  const tower = [wide ? W * 0.74 : W * 0.63, M * (wide ? 0.46 : 0.56)];
  art += put(helterSkelter(M * 0.13, tower[1]), tower[0], gy + M * 0.012, 1);
  flags.push([tower[0], gy + M * 0.012 - tower[1] * 1.17, FAIR[0]]);

  // ---- now the layers, back to front ----
  let h = el('fairground-glow', { background: 'linear-gradient(#dcf0f6, #eef6ee 46%, #fff5e4 78%)' });
  // clouds
  for (let i = 0; i < 3; i++) {
    const cwd = between(r, 30, 50);
    let puffs = '';
    for (let k = 0; k < 5; k++)
      puffs += `<ellipse cx="${fx(15 + k * 17.5)}" cy="${fx(14 - (k % 2) * 5)}" rx="${fx(between(r, 12, 18))}" ry="${fx(between(r, 5, 8))}"/>`;
    h += el(
      'fairground-shape fairground-float',
      {
        left: `${fx(between(r, -8, 70))}%`,
        top: `${fx(between(r, 8, 36))}%`,
        width: `${fx(cwd)}cqmin`,
        height: `${fx(cwd * 0.22)}cqmin`,
        '--dx': `${fx(between(r, 14, 26) * (i % 2 ? -1 : 1))}cqmin`,
        '--dy': '0cqmin',
        '--d': `${fx(between(r, 50, 80))}s`,
        '--delay': `${fx(-r() * 60)}s`,
      },
      `<svg viewBox="0 0 100 22" preserveAspectRatio="none"><g style="fill:#fff;opacity:.9">${puffs}</g></svg>`
    );
  }
  h += screen(art);
  h += bigWheel(hub[0], hub[1], R, 90) + screen(wheelLegs(hub[0], hub[1], R, gy + M * 0.02));
  // the pennants on the tents, flying
  flags.forEach(([x, y, c], i) => {
    h += pennant(x, y, M * 0.045, c, between(r, 0.9, 1.4), -i * 0.37);
  });
  h += roundabout(round[0], round[1], cw);
  h += bulbs([...roofBulbs(round[0], round[1], cw), ...hubBulbs(hub[0], hub[1], R)]);
  // bunting, looped across the top corners
  {
    const s = M * 0.022;
    const top = Math.max(M * 0.16, H * 0.12);
    // ...and from the top of the helter-skelter down to either side
    const peak = [tower[0], gy + M * 0.012 - tower[1] * 1.16];
    // one string from the top of the helter-skelter out to (x1, y1), with as
    // many flags as its length has room for
    const run = (x1, y1) =>
      bunting(
        peak[0],
        peak[1],
        x1,
        y1,
        M * 0.03,
        Math.round(Math.hypot(x1 - peak[0], y1 - peak[1]) / (M * 0.075)),
        s
      );
    const n = Math.round((W * 0.5) / (M * 0.07));
    h += screen(
      bunting(-M * 0.02, top, W * 0.5, top - M * 0.04, M * 0.07, n, s) +
        bunting(W * 0.5, top - M * 0.04, W + M * 0.02, top + M * 0.01, M * 0.07, n, s) +
        run(W + M * 0.02, gy - M * 0.3) +
        run(peak[0] - Math.min(W * 0.5, M * 0.7), gy - M * 0.16)
    );
  }
  h += screen(picketFence(W, H, M));
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. Confetti bursts up
 * from both sides and streamers fly, while the wheel and the horses race.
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

/** Win: confetti bursts up from both sides and falls, streamers fly, and every bulb is lit (the wheel and the horses race). */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  let h = '';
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
  for (let i = 0; i < 5; i++) {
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
      `<svg viewBox="0 0 100 20" preserveAspectRatio="none" style="width:100%;height:100%"><path d="M0 10C10 0 18 0 28 10S46 20 56 10S74 0 84 10S96 16 100 10" style="fill:none;stroke:${c};stroke-width:2.6;stroke-linecap:round"/></svg>`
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
  const [x, y, cw] = [size / 2, size * 0.93, size * 0.9];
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

/** The helter-skelter, `size` px tall. */
export const slideTower = (size) =>
  box(
    size,
    size,
    screen(put(helterSkelter(size * 0.27, size * 0.79), size * 0.54, size * 0.97, 1)) +
      pennant(size * 0.54, size * 0.97 - size * 0.79 * 1.17, size * 0.12, FAIR[1], 1.2)
  );

/** A striped show tent with its pennant flying, `size` px across. */
export const showTent = (size, color = FAIR[0]) =>
  box(
    size,
    size,
    screen(put(tent(size * 0.96, size * 0.88, color), size / 2, size * 0.96, 1)) +
      pennant(size / 2, size * 0.96 - size * 0.88 * 1.02, size * 0.13, color, 1.2)
  );

/** One of the big wheel's cars, `size` px tall, rocking. */
export const wheelCabin = (size, color = FAIR[2]) =>
  box(
    size,
    size,
    el(
      'fairground-rock',
      {
        left: `${fx(size * 0.116)}px`,
        top: '0',
        width: `${fx(size * 0.768)}px`,
        height: `${fx(size * 0.96)}px`,
      },
      wheelCar(color)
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

/** A fine line round something pale, `w` px wide, so it doesn't melt into the sky behind it. */
const seam = (d, w) =>
  `<path d="${d}" style="fill:none;stroke:#dcc39c;stroke-width:${fx(Math.max(0.8, w * 0.006))};stroke-linejoin:round"/>`;

/** A striped cone of canvas: its tip at (0, -h), its eaves w wide along y = 0, n stripes of colour c on cream. */
function cone(w, h, n, c) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const x0 = -w / 2 + (w * i) / n;
    s += `<path d="M0 ${fx(-h)}L${fx(x0)} 0H${fx(x0 + w / n)}Z" style="fill:${i % 2 ? '#fff8ec' : c}"/>`;
  }
  return s + seam(`M${fx(-w / 2)} 0L0 ${fx(-h)} ${fx(w / 2)} 0`, w);
}

/** A row of scallops hanging under y = 0, w wide, n of them, in colours c and cream (a tent's or a roundabout's edge). */
function scallops(w, n, depth, c) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const x0 = -w / 2 + (w * i) / n;
    s += `<path d="M${fx(x0)} 0h${fx(w / n)}a${fx(w / n / 2)} ${fx(depth)} 0 0 1 ${fx(-w / n)} 0Z" style="fill:${i % 2 ? c : '#fff8ec'}"/>`;
  }
  return s;
}

/** A show tent standing on (0, 0), w wide and h high: striped roof and walls, a doorway, a pole for its flag. */
function tent(w, h, c) {
  const eaves = -h * 0.52;
  let walls = '';
  const n = 9;
  for (let i = 0; i < n; i++) {
    const x0 = -w * 0.44 + (w * 0.88 * i) / n;
    walls += `<rect x="${fx(x0)}" y="${fx(eaves)}" width="${fx((w * 0.88) / n + 0.5)}" height="${fx(-eaves)}" style="fill:${i % 2 ? mix(c, '#ffffff', 0.25) : '#fff8ec'}"/>`;
  }
  return (
    walls +
    seam(`M${fx(-w * 0.44)} ${fx(eaves)}V0M${fx(w * 0.44)} ${fx(eaves)}V0`, w) +
    // the doorway, its curtains drawn back
    `<path d="M${fx(-w * 0.1)} 0C${fx(-w * 0.1)} ${fx(eaves * 0.7)} ${fx(-w * 0.02)} ${fx(eaves * 0.86)} 0 ${fx(eaves * 0.9)}C${fx(w * 0.02)} ${fx(eaves * 0.86)} ${fx(w * 0.1)} ${fx(eaves * 0.7)} ${fx(w * 0.1)} 0Z" style="fill:${mix(c, '#5a3a4a', 0.5)}"/>` +
    `<g transform="translate(0 ${fx(eaves)})">${cone(w, h * 0.42, 8, c)}${scallops(w, 12, h * 0.05, c)}</g>` +
    `<path d="M0 ${fx(eaves - h * 0.42)}v${fx(-h * 0.08)}" style="stroke:#b9a48c;stroke-width:${fx(Math.max(1, w * 0.012))};stroke-linecap:round"/>`
  );
}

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

/** The helter-skelter, standing on (0, 0): a striped tower th high and tw wide at its foot, a slide winding down it to a mat, a cone on top. */
function helterSkelter(tw, th) {
  /** Half the tower's width, `k` of the way up it. */
  const half = (k) => (tw / 2) * (1 - k * 0.42);
  let bands = '';
  let slide = '';
  for (let i = 0; i < 6; i++) {
    const [a, b] = [i / 6, (i + 1) / 6];
    const [y0, y1] = [-th * a, -th * b];
    bands += `<path d="M${fx(-half(a))} ${fx(y0)}L${fx(-half(b))} ${fx(y1)}H${fx(half(b))}L${fx(half(a))} ${fx(y0)}Z" style="fill:${i % 2 ? '#fff8ec' : FAIR[3]}"/>`;
    // the slide: a ribbon crossing each band, with a rail along its outer edge
    slide += `M${fx(-half(a) * 1.12)} ${fx(y0 - th * 0.02)}L${fx(half(b) * 1.12)} ${fx(y1 + th * 0.04)}`;
  }
  const w = th * 0.03;
  return (
    bands +
    // the side away from the sun, and an outline
    `<path d="M${fx(half(0) * 0.3)} 0L${fx(half(1) * 0.3)} ${fx(-th)}H${fx(half(1))}L${fx(half(0))} 0Z" style="fill:#a8742a;fill-opacity:.16"/>` +
    seam(
      `M${fx(-half(0))} 0L${fx(-half(1))} ${fx(-th)}M${fx(half(0))} 0L${fx(half(1))} ${fx(-th)}`,
      tw * 1.6
    ) +
    // where it comes out, and the mat it ends on
    `<path d="M${fx(-half(0) * 1.12)} ${fx(-th * 0.02)}Q${fx(-tw * 0.72)} ${fx(-w * 0.4)} ${fx(-tw * 0.86)} ${fx(-w * 0.3)}" style="fill:none;stroke:${FAIR[0]};stroke-width:${fx(w)};stroke-linecap:round"/>` +
    `<rect x="${fx(-tw * 1.12)}" y="${fx(-w * 0.35)}" width="${fx(tw * 0.34)}" height="${fx(w * 0.45)}" rx="${fx(w * 0.2)}" style="fill:${FAIR[1]}"/>` +
    `<path d="${slide}" style="fill:none;stroke:${FAIR[0]};stroke-width:${fx(w)};stroke-linecap:round"/>` +
    `<path d="${slide}" transform="translate(0 ${fx(-w * 0.32)})" style="fill:none;stroke:#fff;stroke-opacity:.55;stroke-width:${fx(w * 0.16)};stroke-linecap:round"/>` +
    // a window, and the roof
    `<path d="M${fx(-tw * 0.07)} ${fx(-th * 0.885)}v${fx(-th * 0.045)}a${fx(tw * 0.07)} ${fx(tw * 0.07)} 0 0 1 ${fx(tw * 0.14)} 0v${fx(th * 0.045)}Z" style="fill:#7a5a62"/>` +
    `<g transform="translate(0 ${fx(-th)})">${cone(tw * 0.86, th * 0.16, 6, FAIR[0])}${scallops(tw * 0.86, 8, th * 0.016, FAIR[0])}</g>`
  );
}

/** One of the big wheel's cars, in the colour c, in a 24 x 30 box, hanging from the middle of its top. */
const wheelCar = (c) =>
  '<svg viewBox="0 0 24 30" style="width:100%;height:100%">' +
  '<path d="M12 0V7" style="stroke:#c79aa6;stroke-width:1.4"/>' +
  `<path d="M3 13C3 8 7 6 12 6C17 6 21 8 21 13Z" style="fill:${mix(c, '#ffffff', 0.3)}"/>` +
  `<path d="M3.5 19H20.5V25C20.5 27.5 18.5 29 16 29H8C5.5 29 3.5 27.5 3.5 25Z" style="fill:${c}"/>` +
  '<path d="M4.5 13V19M19.5 13V19M12 13V19" style="stroke:#c79aa6;stroke-width:1.2"/>' +
  '</svg>';

/**
 * The big wheel, R from its hub at (x, y) to its rim, going round in `secs`
 * seconds: rim, spokes and bracing turn as one piece; each car hangs from the
 * rim and turns the other way at the same rate, so it stays upright.
 */
function bigWheel(x, y, R, secs) {
  const cars = 10;
  let d = '';
  let brace = '';
  for (let i = 0; i < cars; i++) {
    const a = (i / cars) * Math.PI * 2;
    const b = ((i + 0.5) / cars) * Math.PI * 2;
    const c = ((i + 1) / cars) * Math.PI * 2;
    d += `M0 0L${fx(Math.cos(a) * R * 0.96)} ${fx(Math.sin(a) * R * 0.96)}`;
    brace += `M${fx(Math.cos(a) * R * 0.96)} ${fx(Math.sin(a) * R * 0.96)}L${fx(Math.cos(b) * R * 0.76)} ${fx(Math.sin(b) * R * 0.76)}L${fx(Math.cos(c) * R * 0.96)} ${fx(Math.sin(c) * R * 0.96)}`;
  }
  let inner =
    `<svg viewBox="${fx(-R)} ${fx(-R)} ${fx(R * 2)} ${fx(R * 2)}" style="position:absolute;inset:0;width:100%;height:100%">` +
    `<path d="${d}" style="stroke:#f3a9b8;stroke-width:${fx(Math.max(1, R * 0.014))}"/>` +
    `<path d="${brace}" style="fill:none;stroke:#f3a9b8;stroke-width:${fx(Math.max(1, R * 0.011))};stroke-linejoin:round"/>` +
    `<circle r="${fx(R * 0.96)}" style="fill:none;stroke:#ee7f95;stroke-width:${fx(Math.max(1.5, R * 0.03))}"/>` +
    `<circle r="${fx(R * 0.76)}" style="fill:none;stroke:#f3a9b8;stroke-width:${fx(Math.max(1, R * 0.014))}"/>` +
    `<circle r="${fx(R * 0.3)}" style="fill:none;stroke:#f3a9b8;stroke-width:${fx(Math.max(1, R * 0.014))}"/>` +
    '</svg>';
  const cs = R * 0.24; // a car's width
  for (let i = 0; i < cars; i++) {
    const a = (i / cars) * Math.PI * 2;
    inner += `<div class="fairground-spin-rev fairground-car" style="left:${fx(R + Math.cos(a) * R * 0.96 - cs / 2)}px;top:${fx(R + Math.sin(a) * R * 0.96)}px;width:${fx(cs)}px;height:${fx(cs * 1.25)}px;--d:${secs}s">${wheelCar(FAIR[i % FAIR.length])}</div>`;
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

/** What the big wheel stands on: its legs from the hub at (x, y) to the ground, and its hub. */
const wheelLegs = (x, y, R, ground) =>
  `<path d="M${fx(x)} ${fx(y)}L${fx(x - R * 0.52)} ${fx(ground)}M${fx(x)} ${fx(y)}L${fx(x + R * 0.52)} ${fx(ground)}" style="stroke:#9db7c6;stroke-width:${fx(Math.max(2, R * 0.045))};stroke-linecap:round"/>` +
  `<path d="M${fx(x - R * 0.3)} ${fx(y + (ground - y) * 0.58)}H${fx(x + R * 0.3)}" style="stroke:#9db7c6;stroke-width:${fx(Math.max(1.5, R * 0.03))}"/>` +
  `<rect x="${fx(x - R * 0.66)}" y="${fx(ground - R * 0.025)}" width="${fx(R * 1.32)}" height="${fx(R * 0.08)}" rx="${fx(R * 0.02)}" style="fill:#8fa9b8"/>` +
  `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(R * 0.09)}" style="fill:${FAIR[3]};stroke:#d9a53a;stroke-width:${fx(Math.max(1, R * 0.02))}"/>`;

/** A pennant `w` px long on its pole at (x, y), flying. */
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
  Array.from({ length: 14 }, (_, i) => [
    x - cw * 0.54 + ((i + 0.5) / 14) * cw * 1.08,
    y - cw * 0.5117,
    cw * 0.011,
  ]);

/** ...and round the big wheel's hub. */
const hubBulbs = (x, y, R) =>
  Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    return [x + Math.cos(a) * R * 0.15, y + Math.sin(a) * R * 0.15, R * 0.016];
  });

/** The roundabout, `cw` px wide, standing at (x, y): its still parts, the horses going up and down their poles, then the roof over them. */
function roundabout(x, y, cw) {
  const ch = cw * 0.86; // its height
  let h = screen(
    `<ellipse cx="${fx(x)}" cy="${fx(y + cw * 0.02)}" rx="${fx(cw * 0.56)}" ry="${fx(cw * 0.05)}" style="fill:#9fca8a"/>` +
      // the deck, and the step up to it
      `<rect x="${fx(x - cw * 0.5)}" y="${fx(y - cw * 0.05)}" width="${fx(cw)}" height="${fx(cw * 0.06)}" rx="${fx(cw * 0.02)}" style="fill:${FAIR[1]}"/>` +
      `<rect x="${fx(x - cw * 0.46)}" y="${fx(y - cw * 0.085)}" width="${fx(cw * 0.92)}" height="${fx(cw * 0.04)}" style="fill:#2a9a98"/>` +
      // the middle: a drum painted in panels
      `<rect x="${fx(x - cw * 0.11)}" y="${fx(y - ch * 0.62)}" width="${fx(cw * 0.22)}" height="${fx(ch * 0.62 - cw * 0.085)}" style="fill:#fff3dc"/>` +
      `<path d="M${fx(x - cw * 0.04)} ${fx(y - ch * 0.62)}V${fx(y - cw * 0.085)}M${fx(x + cw * 0.04)} ${fx(y - ch * 0.62)}V${fx(y - cw * 0.085)}" style="stroke:${FAIR[2]};stroke-width:${fx(cw * 0.022)}"/>`
  );
  const hw = cw * 0.2;
  [-0.36, -0.14, 0.14, 0.36].forEach((o, i) => {
    const px = x + cw * o;
    // the pole (still), and the horse on it
    h += el('fairground-pole', {
      left: `${fx(px - cw * 0.006)}px`,
      top: `${fx(y - ch * 0.62)}px`,
      width: `${fx(Math.max(1.5, cw * 0.012))}px`,
      height: `${fx(ch * 0.62 - cw * 0.085)}px`,
    });
    h += sprite(
      'fairground-gallop',
      px - hw * 0.5,
      y - ch * 0.44,
      hw,
      hw * 0.75,
      '0 0 40 30',
      horse(FAIR[(i * 2 + 1) % FAIR.length]),
      {
        '--dy': `${fx(-ch * 0.12)}px`,
        '--d': `${fx(2.6 + (i % 2) * 0.5)}s`,
        '--delay': `${fx(-i * 0.9)}s`,
      }
    );
  });
  return (
    h +
    screen(
      `<g transform="translate(${fx(x)} ${fx(y - ch * 0.62)})">${cone(cw * 1.08, ch * 0.3, 10, FAIR[0])}` +
        `<rect x="${fx(-cw * 0.54)}" y="0" width="${fx(cw * 1.08)}" height="${fx(ch * 0.05)}" style="fill:${FAIR[3]}"/>` +
        `<g transform="translate(0 ${fx(ch * 0.05)})">${scallops(cw * 1.08, 14, ch * 0.04, FAIR[0])}</g>` +
        `<path d="M0 ${fx(-ch * 0.3)}v${fx(-ch * 0.1)}" style="stroke:#b9a48c;stroke-width:${fx(Math.max(1, cw * 0.012))};stroke-linecap:round"/>` +
        `<circle cy="${fx(-ch * 0.3)}" r="${fx(cw * 0.022)}" style="fill:${FAIR[3]}"/></g>`
    ) +
    pennant(x, y - ch * 1.02, cw * 0.118, FAIR[1], 1.1)
  );
}

/**
 * A string of bunting from (x0, y0) to (x1, y1) that hangs `sag` lower in the
 * middle, with `n` small flags along it in the fair's colours, each hanging
 * point down from its place on the string, 2 `s` px wide.
 */
function bunting(x0, y0, x1, y1, sag, n, s) {
  const [cx, cy] = [(x0 + x1) / 2, (y0 + y1) / 2 + sag * 2];
  let g = `<path d="M${fx(x0)} ${fx(y0)}Q${fx(cx)} ${fx(cy)} ${fx(x1)} ${fx(y1)}" style="fill:none;stroke:#c9b79f;stroke-width:${fx(Math.max(1.2, s * 0.1))}"/>`;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const u = 1 - t;
    const x = u * u * x0 + 2 * u * t * cx + t * t * x1;
    const y = u * u * y0 + 2 * u * t * cy + t * t * y1;
    g += `<path d="M${fx(x - s)} ${fx(y)}h${fx(s * 2)}l${fx(-s)} ${fx(s * 2.2)}Z" style="fill:${FAIR[i % FAIR.length]}"/>`;
  }
  return g;
}

/** A picket fence along the bottom of a W x H px box. M sets how big its pickets are. */
function picketFence(W, H, M) {
  let d = '';
  const y0 = H - M * 0.035;
  for (let x = M * 0.02; x < W; x += M * 0.055)
    d += `M${fx(x)} ${fx(H)}V${fx(y0)}l${fx(M * 0.011)} ${fx(-M * 0.014)}l${fx(M * 0.011)} ${fx(M * 0.014)}V${fx(H)}Z`;
  return (
    `<path d="M0 ${fx(H - M * 0.016)}H${fx(W)}" style="stroke:#e3d3bb;stroke-width:${fx(M * 0.008)}"/>` +
    `<path d="${d}" style="fill:#fffaf0;stroke:#dcc8aa;stroke-width:${fx(Math.max(1, M * 0.0015))}"/>`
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
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** A number cut to 2 decimals, to keep the HTML short. */
const fx = (n) => Math.round(n * 100) / 100;
/** An absolutely positioned element with CSS variables for its animation. */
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
  {
    id: 'bunting',
    name: { en: 'Bunting', es: 'Banderines' },
    fills: true,
    wide: true,
    draw: (w, h) => strungBunting(w, h),
  },
  { id: 'tower', name: { en: 'Slide tower', es: 'Torre con tobogán' }, draw: (s) => slideTower(s) },
  { id: 'cabin', name: { en: 'Ferris wheel car', es: 'Cabina de la noria' }, draw: (s) => wheelCabin(s) },
  { id: 'teal-tent', name: { en: 'Teal tent', es: 'Carpa turquesa' }, draw: (s) => showTent(s, FAIR[1]) },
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
