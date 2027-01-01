/*! Neon Yellow, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A neon pinball table seen from above, with a ball that plays by itself: it's
// shot up the lane, bounces off the bumpers, and is saved by the flippers for a
// while. It's all SVG, moved by CSS; the ball's game is worked out by a script
// when the table is drawn.
//
// To use it in a project of your own, copy this file and neon-yellow.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="neon-yellow.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, begin, win, bumperOf } from './neon-yellow.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     const stop = begin(scene); // starts what a script moves in it (and stop() stops it)
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = bumperOf(200); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, begin, win, bumperOf, hubOf, flippersOf, slingOf,
// arrowsOf, boltOf, rally, fountain.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(1), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="neon-yellow neon-yellow-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Start what a script moves in the scene, once it's on the page (nothing,
 * where less motion is asked for). place: the element background() was put
 * in. Returns a function that stops it: call that before you take the scene
 * away, or put another in its place.
 */
export function begin(place) {
  return (!still() && startBall(place)) || (() => {});
}

/** Neon Yellow: the table, its lights, and the ball (which startBall sets going). */
function drawScene(r, W, H) {
  const t = layOut(W, H);
  layout.table = t;
  const { M, cx, hub } = t;
  const w = Math.max(1.4, M * 0.0062); // how thick the tubes are
  let h = el('neon-yellow-glow', {
    background:
      `radial-gradient(ellipse 70% 40% at 50% 26%, ${tint('accent', 13)}, transparent 75%),` +
      `radial-gradient(ellipse 60% 30% at 50% 100%, ${tint('accent-2', 13)}, transparent 75%)`,
  });

  // ---- what never moves, as one picture
  let art = '';
  // painted on the table: rays from the middle, and a great bolt
  let rays = '';
  for (let i = 0; i < 24; i += 2) {
    const a = ((i - 0.5) * Math.PI) / 12;
    const b = ((i + 0.5) * Math.PI) / 12;
    const far = Math.hypot(W, H);
    rays += `M${fx(hub.x)} ${fx(hub.y)}L${fx(hub.x + Math.cos(a) * far)} ${fx(hub.y + Math.sin(a) * far)}L${fx(hub.x + Math.cos(b) * far)} ${fx(hub.y + Math.sin(b) * far)}Z`;
  }
  art += `<path d="${rays}" style="fill:${YELLOW};fill-opacity:.035"/>`;
  // the rails: an outer and an inner tube, up one side, round the top and down the other
  const rail = (o, R) =>
    `M${fx(t.left - o)} ${H + 9}V${fx(t.top + t.round)}A${fx(R)} ${fx(R)} 0 0 1 ${fx(t.left + t.round)} ${fx(t.top - o)}H${fx(t.right - t.round)}A${fx(R)} ${fx(R)} 0 0 1 ${fx(t.right + o)} ${fx(t.top + t.round)}V${H + 9}`;
  art += tube(rail(M * 0.012, t.round + M * 0.012), YELLOW, w * 1.25);
  art += tube(rail(-M * 0.004, t.round - M * 0.004), AQUA, w * 0.6, { glow: 0.7, hot: 0 });
  // the lane the ball is shot up, and its gate
  art += tube(`M${fx(t.lane)} ${H + 9}V${fx(t.laneTop)}`, AQUA, w * 0.9);
  art += tube(`M${fx(t.lane)} ${fx(t.laneTop)}L${fx(t.right)} ${fx(t.laneTop - M * 0.13)}`, AMBER, w * 0.7, {
    glow: 0.8,
  });
  // slopes down to the flippers
  t.guides.forEach(([x1, y1, x2, y2], i) => {
    const s = i ? 1 : -1;
    art += tube(`M${fx(x1)} ${fx(y1)}L${fx(x2 + s * M * 0.012)} ${fx(y2)}`, YELLOW, w);
    art += tube(
      `M${fx(x1)} ${fx(y1 + M * 0.05)}L${fx(x2 + s * M * 0.05)} ${fx(y2 + M * 0.035)}V${H + 9}`,
      AQUA,
      w * 0.6,
      {
        glow: 0.6,
        hot: 0,
      }
    );
  });
  // curves of small lamps let into the table, sweeping over the bumpers
  let dots = '';
  for (const [R, n] of [
    [0.3, 9],
    [0.36, 11],
  ])
    for (let i = 0; i < n; i++) {
      const a = Math.PI * (1.18 + (0.64 * i) / (n - 1));
      dots += round(hub.x + Math.cos(a) * M * R * t.fit, hub.y + Math.sin(a) * M * R * t.fit, M * 0.0055);
    }
  art += `<path d="${dots}" style="fill:${AMBER};fill-opacity:.75"/>`;
  art += hubArt(hub, w);
  // arrows up both sides, while they're off
  /** Where the i-th arrow from the bottom is on one side (s: -1 left, 1 right). */
  const arrowAt = (s, i) => [s < 0 ? t.left + M * 0.075 : t.lane - M * 0.075, t.arrows.y - i * t.arrows.step];
  const ARROWS = 4;
  let arrows = '';
  for (let i = 0; i < ARROWS; i++) arrows += arrowPath(...arrowAt(-1, i), M) + arrowPath(...arrowAt(1, i), M);
  art += `<path d="${arrows}" style="fill:none;stroke:${AQUA};stroke-opacity:.28;stroke-width:${fx(w * 1.1)}"/>`;
  // slings and bumpers
  t.slings.forEach((s) => (art += tube(slingPath(s), AMBER, w, { fill: 'rgba(255, 157, 26, .1)' })));
  t.bumpers.forEach((b) => (art += bumper(b, w, false)));
  h += screen(art, 'neon-yellow-full neon-yellow-art');

  // ---- lights that go on and off by themselves
  h += hubLights(hub, w);
  // the arrows run upward
  for (let i = 0; i < ARROWS; i++)
    for (const s of [-1, 1]) h += arrowLight(...arrowAt(s, i), M, w, i * 0.22 + (s > 0 ? 1 : 0));

  // ---- what the ball strikes, lit (shown for a moment each time: play)
  t.bumpers.forEach((b, i) => (h += bumperLit(b, w, { '--rs': i % 2 ? 0 : 0.75 })));
  t.slings.forEach((s) => (h += slingLit(s, M, w)));
  t.flippers.forEach((f) => (h += flipper(f, M, w)));
  // the ball and its tail (the same ball a moment ago, smaller and fainter)
  const TAIL = 5;
  // (where it waits: beside the hub, until its game begins; with motion reduced it stays there)
  const [x0, y0] = [hub.x + hub.R * 1.45, hub.y - hub.R * 0.75];
  for (let i = TAIL; i >= 0; i--) {
    const s = t.ball * 2 * (i ? 1 - i * 0.11 : 1);
    h += el(i ? 'neon-yellow-tail' : 'neon-yellow-ball', {
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      margin: `${fx(-s / 2)}px 0 0 ${fx(-s / 2)}px`,
      '--o': fx(0.5 - i * 0.08),
      transform: `translate(${fx(x0)}px, ${fx(y0)}px)`,
    });
  }

  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The jackpot: every
 * light on the table comes on, rings burst out of the bumpers, and the flippers
 * throw a spray of balls up the table.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.neon-yellow-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 3);
  const layer = document.createElement('div');
  layer.className = 'neon-yellow-win';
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

/**
 * Win: the jackpot. Every light on the table comes on in waves, rings burst
 * out of the bumpers, and the flippers throw a spray of balls up the table.
 */
function drawWin(r, W, H) {
  const { M, bumpers, hub, flippers, cx, fy } = layout.table;
  const w = Math.max(1.4, M * 0.0062);
  let h = el('neon-yellow-warm', {});
  // everything lit at once, three times over
  let lit = '';
  bumpers.forEach((b) => (lit += bumper(b, w, true)));
  h += el('neon-yellow-all', {}, screen(lit));
  // a ring from each bumper in turn, and from the hub
  const list = [...bumpers, { ...hub, colour: YELLOW }].map((b, i) => [
    `${fx(b.x)}px`,
    `${fx(b.y)}px`,
    0.15 + i * 0.3,
    b.colour,
    `${fx(w * 1.6)}px`,
  ]);
  h += rings(list);
  // balls thrown up from the flippers, each on its own arc
  for (let i = 0; i < 10; i++) {
    const from = flippers[i % 2];
    const s = M * 0.05;
    h += el('neon-yellow-throw', {
      left: `${fx(from.x + from.dir * from.L * 0.6 - s / 2)}px`,
      top: `${fx(fy - s / 2)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--dx': `${fx((i % 2 ? -1 : 1) * W * between(r, -0.12, 0.4))}px`,
      '--up': `${fx(-H * between(r, 0.5, 0.84))}px`,
      '--d': `${fx(between(r, 1.5, 2.1))}s`,
      '--t': `${fx(0.1 + i * 0.17)}s`,
    });
  }
  // sparks from the bumpers and the hub
  [...bumpers, hub, { x: cx, y: fy }].forEach((b, i) => {
    const bits = [];
    for (let k = 0; k < 14; k++) {
      const a = ((k + r()) / 14) * Math.PI * 2;
      const d = M * between(r, 0.1, 0.24);
      bits.push([
        Math.cos(a) * d,
        Math.sin(a) * d,
        M * between(r, 0.01, 0.024),
        k % 2 ? dot('#fffde6', '255, 232, 26', 0.9) : dot('#fff', '77, 255, 243', 0.9),
      ]);
    }
    h += cluster('neon-yellow-sparks', b.x, b.y, bits, {
      '--t': `${fx(0.15 + i * 0.3)}s`,
      '--turn': deg(between(r, -25, 25)),
    });
  });
  return h;
}

// ---------------- one thing at a time ----------------

/** How thick the tubes are on a thing `size` px across. */
const tubesOf = (size) => Math.max(1.2, size * 0.014);

/** A bumper, `size` px across, lighting up as if the ball kept hitting it. colour: YELLOW or AQUA. */
export function bumperOf(size, colour = YELLOW) {
  const b = { x: size / 2, y: size / 2, R: size * 0.38, colour };
  const w = tubesOf(size);
  return box(
    size,
    size,
    screen(bumper(b, w, false), 'neon-yellow-full neon-yellow-art') +
      `<div class="neon-yellow-struck">${bumperLit(b, w)}</div>`
  );
}

/** The round light show in the middle of the table, `size` px across. */
export function hubOf(size) {
  const hub = { x: size / 2, y: size / 2, R: size * 0.42 };
  const w = tubesOf(size);
  return box(size, size, screen(hubArt(hub, w), 'neon-yellow-full neon-yellow-art') + hubLights(hub, w));
}

/** The two flippers, `size` px across, flicking a ball up between them. */
export function flippersOf(size) {
  const M = size * 1.9;
  const y = size * 0.6;
  const w = tubesOf(size);
  const L = size * 0.3;
  const ball = size * 0.085;
  const [lx, rx] = [size * 0.12, size * 0.88];
  return box(
    size,
    size,
    `<div class="neon-yellow-flick">${flipper({ x: lx, y, dir: 1, L }, M, w)}${flipper({ x: rx, y, dir: -1, L }, M, w)}</div>` +
      el('neon-yellow-toss neon-yellow-ball', {
        width: `${fx(ball)}px`,
        height: `${fx(ball)}px`,
        margin: `${fx(-ball / 2)}px 0 0 ${fx(-ball / 2)}px`,
        '--x1': `${fx(size * 0.36)}px`,
        '--y1': `${fx(y + size * 0.09)}px`,
        '--x2': `${fx(size * 0.64)}px`,
        '--up': `${fx(size * 0.12)}px`,
      })
  );
}

/** One of the slings above the flippers, `size` px across, lighting up as it's struck. */
export function slingOf(size) {
  const s = [
    [size * 0.3, size * 0.12],
    [size * 0.3, size * 0.56],
    [size * 0.7, size * 0.88],
  ];
  const w = tubesOf(size);
  return box(
    size,
    size,
    screen(
      tube(slingPath(s), AMBER, w, { fill: 'rgba(255, 157, 26, .1)' }),
      'neon-yellow-full neon-yellow-art'
    ) + `<div class="neon-yellow-struck">${slingLit(s, size * 1.6, w)}</div>`
  );
}

/** Arrows running upward, `size` px tall. */
export function arrowsOf(size) {
  const M = size * 3.2;
  const w = tubesOf(size);
  let off = '';
  let on = '';
  for (let i = 0; i < 4; i++) {
    const at = [size / 2, size * (0.82 - i * 0.215), M];
    off += arrowPath(...at);
    on += arrowLight(...at, w, i * 0.22);
  }
  return box(
    size,
    size,
    screen(
      `<path d="${off}" style="fill:none;stroke:${AQUA};stroke-opacity:.28;stroke-width:${fx(w * 1.1)}"/>`,
      'neon-yellow-full neon-yellow-art'
    ) + on
  );
}

/** A bolt of lightning, `size` px tall. */
export const boltOf = (size, colour = YELLOW) =>
  box(
    size,
    size,
    `<div class="neon-yellow-shine">${screen(tube(bolt(size / 2, size / 2, size * 0.84), colour, tubesOf(size) * 1.2, { fill: tint(colour === AQUA ? 'accent-2' : 'accent', 55), glow: 1.5 }), 'neon-yellow-full neon-yellow-art')}</div>`
  );

/** The ball going round and round between three bumpers, filling a box of `w` x `h` px. */
export function rally(w, h) {
  const m = Math.min(w, h * 1.5);
  const R = m * 0.12;
  const t = tubesOf(m) * 0.8;
  const [x, y] = [w / 2, h / 2];
  const far = Math.min(w * 0.36, h * 0.9);
  const up = Math.min(h * 0.27, w * 0.6);
  const three = [
    { x: x - far, y: y - up * 0.6, R, colour: YELLOW },
    { x: x + far, y: y - up * 0.75, R: R * 0.9, colour: AQUA },
    { x: x + far * 0.05, y: y + up, R: R * 0.85, colour: YELLOW },
  ];
  // where the ball touches each: on the side that faces the other two
  const ball = m * 0.05;
  const touch = three.map((b) => {
    const a = Math.atan2(y - b.y, x - b.x);
    return [b.x + Math.cos(a) * (b.R + ball * 0.5), b.y + Math.sin(a) * (b.R + ball * 0.5)];
  });
  const at = Object.fromEntries(
    touch.flatMap(([bx, by], i) => [
      [`--x${i + 1}`, `${fx(bx)}px`],
      [`--y${i + 1}`, `${fx(by)}px`],
    ])
  );
  let balls = '';
  for (let i = 5; i >= 0; i--) {
    const s = ball * (i ? 1 - i * 0.11 : 1);
    balls += el(`neon-yellow-round ${i ? 'neon-yellow-tail' : 'neon-yellow-ball'}`, {
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      margin: `${fx(-s / 2)}px 0 0 ${fx(-s / 2)}px`,
      '--o': fx(0.5 - i * 0.08),
      '--delay': `${fx(-3 + i * 0.022)}s`,
      ...at,
    });
  }
  return box(
    w,
    h,
    el('neon-yellow-glow', { background: 'radial-gradient(ellipse at 50% 40%, #2a2806, #0e0d02 75%)' }) +
      screen(three.map((b) => bumper(b, t, false)).join(''), 'neon-yellow-full neon-yellow-art') +
      three
        .map(
          (b, i) =>
            `<div class="neon-yellow-struck neon-yellow-turn" style="--delay:${i - 3}s">${bumperLit(b, t)}</div>`
        )
        .join('') +
      balls,
    'neon-yellow-cut'
  );
}

/** Balls thrown up in a fountain, filling a box of `w` x `h` px. */
export function fountain(w, h) {
  const r = seeded(5);
  const s = Math.min(w, h) * 0.09;
  let out = '';
  for (let i = 0; i < 12; i++) {
    const side = i % 2 ? 1 : -1;
    out += el('neon-yellow-throw', {
      left: `${fx(w / 2 + side * w * 0.05 - s / 2)}px`,
      top: `${fx(h - s * 0.5)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--dx': `${fx(side * w * between(r, 0.02, 0.45))}px`,
      '--up': `${fx(-h * between(r, 0.5, 0.92))}px`,
      '--d': '2.4s',
      '--t': `${fx(-i * 0.2)}s`,
    });
  }
  return box(
    w,
    h,
    el('neon-yellow-glow', { background: 'radial-gradient(ellipse at 50% 100%, #3a3808, #0e0d02 75%)' }) +
      `<div class="neon-yellow-always">${out}</div>`,
    'neon-yellow-cut'
  );
}

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

const YELLOW = 'var(--accent)';

const AQUA = 'var(--accent-2)';

const AMBER = '#ff9d1a';

/**
 * Where everything on the table is, in px, for a window W x H:
 *   left, right, top: the inside of the rails; round: the size of the round top corners;
 *   lane: x of the rail between the table and the ball's lane, laneTop: where that rail starts;
 *   bumpers: [{ x, y, R, colour }]; slings: [[[x, y] x 3] x 2], triangles above the flippers;
 *   flippers: [{ x, y, dir (1 = points right), L }]; guides: slopes leading down to them;
 *   hub: the round light show in the middle { x, y, R }; ball: the ball's radius;
 *   fit: how big things are on an upright table (1: as on a phone); arrows: the arrows up both sides { y, step }.
 */
function layOut(W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const pad = M * 0.03;
  const lane = W - pad - M * 0.075;
  const left = pad;
  const cx = (left + lane) / 2;
  const across = lane - left;
  // (in an upright window that isn't as tall as a phone's, what's on the table is smaller, so there's room between it)
  const fit = wide ? 1 : Math.min(1, H / (M * 1.75));
  // where the bumpers are: [how far from the middle (px), how far down (a part of H), how big]
  const fy = H * 0.89; // (the height of the flippers)
  // the arrows up both sides: where the lowest is (on an upright table that's above the sling beside it), and from one to the next
  const arrows = {
    y: wide ? H * 0.61 : Math.min(H * 0.63, fy - M * (0.5 * fit + 0.055)),
    step: M * (wide ? 0.05 : 0.055 * fit),
  };
  // (on an upright table: how low the small bumpers over them can be)
  const low = (arrows.y - arrows.step * 3 - M * 0.11) / H;
  const near = Math.min(M * 0.255, across * 0.195);
  const far = Math.min(M * 0.41, across * 0.355);
  const spots = wide
    ? [
        // (none in the middle, where the menu's name is; and none too far out
        // for the flippers to throw the ball at: those are for a very wide table)
        [-far, 0.35, 0.085],
        [-near, 0.17, 0.08],
        [near, 0.17, 0.08],
        [far, 0.35, 0.085],
        ...(across > M * 2 ? [-1, 1].map((side) => [side * across * 0.36, 0.27, 0.075]) : []),
      ]
    : [
        [-0.23, 0.2, 0.1],
        [0.26, 0.165, 0.085],
        [0.02, 0.385, 0.1],
        [-0.33, Math.min(low, fit < 1 ? 0.39 : 0.44), 0.07],
        [0.345, Math.min(low, fit < 1 ? 0.39 : 0.46), 0.07],
      ].map(([x, y, s]) => [x * across, y, s * fit]);
  const L = M * 0.15;
  const pivot = M * 0.18;
  // the sling on one side (s: -1 left, 1 right): its three corners
  const sling = (s) => [
    [cx + s * M * 0.35, fy - M * (wide ? 0.42 : 0.5) * fit],
    [cx + s * M * 0.35, fy - M * 0.29 * fit],
    [cx + s * M * 0.2, fy - M * 0.15 * fit],
  ];
  return {
    W,
    H,
    M,
    wide,
    left,
    right: W - pad,
    top: pad,
    round: M * 0.34,
    lane,
    laneTop: wide ? pad + M * 0.49 : Math.max(H * 0.36, pad + M * 0.49), // (its gate ends below the round corner)
    cx,
    fy,
    ball: M * 0.021,
    bumpers: spots.map(([x, y, s], i) => ({
      x: cx + x,
      y: H * y,
      R: M * s,
      colour: i % 2 ? AQUA : YELLOW,
    })),
    slings: [sling(-1), sling(1)],
    flippers: [
      { x: cx - pivot, y: fy, dir: 1, L },
      { x: cx + pivot, y: fy, dir: -1, L },
    ],
    guides: [
      [left, H * (wide ? 0.66 : 0.76), cx - pivot, fy],
      [lane, H * (wide ? 0.66 : 0.76), cx + pivot, fy],
    ],
    hub: { x: cx, y: H * (wide ? 0.6 : 0.585), R: M * (wide ? 0.15 : 0.19 * fit) },
    fit,
    arrows,
  };
}

const REST = 27;

/** Where a flipper's tip is while it rests: [x, y]. */
const tip = (f) => {
  const a = (REST * Math.PI) / 180;
  return [f.x + f.dir * Math.cos(a) * f.L, f.y + Math.sin(a) * f.L];
};

/** The point of the line (x1, y1)-(x2, y2) nearest to (x, y). */
function nearest(x, y, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const t = Math.min(1, Math.max(0, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy || 1)));
  return [x1 + dx * t, y1 + dy * t];
}

/**
 * Play one ball on table t: returns { secs, path, hits, kicks, flips }.
 * path: [time, x, y] often enough to draw it from; hits, kicks and flips: for
 * each bumper, sling and flipper, the times it was struck. The speeds are
 * measured in screen heights, and slow: this goes on behind a word game.
 */
function playBall(r, t) {
  const { H, M, bumpers, slings, flippers, guides, ball } = t;
  const G = H * 0.36; // gravity, down the sloping table
  const STEP = 1 / 120;
  const SAVES = 15; // for this many seconds the flippers save the ball; after that the table goes easy and lets it out
  const LONGEST = 40; // (never reached: a ball that got stuck would end here)
  const path = [];
  const hits = bumpers.map(() => []);
  const kicks = slings.map(() => []);
  const flips = flippers.map(() => []);
  let x = (t.lane + t.right) / 2;
  let y = H + ball * 3;
  let vx = 0;
  let vy = -Math.sqrt(2 * G * H * 1.12);
  let inLane = true;
  let time = 0;
  let noted = -1;
  let bounced = false;
  const low = Math.min(guides[0][1], ...slings.map((s) => s[0][1])) - ball * 2;
  // the ball touches something at (px, py): put it just outside (`reach` away)
  // and bounce it off, keeping `keep` of its speed; `kick`: at least this fast.
  // Returns whether it did (it doesn't when the ball was already on its way
  // out)
  const bounce = (px, py, reach, keep, kick = 0) => {
    const d = Math.hypot(x - px, y - py) || 1;
    const nx = (x - px) / d;
    const ny = (y - py) / d;
    x = px + nx * reach;
    y = py + ny * reach;
    const into = vx * nx + vy * ny;
    if (into > 0) return false;
    const out = Math.max(-into * keep, kick);
    // (a turn sharp enough to see is noted at once; rolling along a rail isn't)
    if (out - into > H * 0.03) bounced = true;
    vx += (out - into) * nx;
    vy += (out - into) * ny;
    return true;
  };
  // bounce off the line x1, y1, x2, y2 if the ball is touching it (keep, kick: as for bounce);
  // returns whether it did
  const line = (x1, y1, x2, y2, keep, kick) => {
    const [px, py] = nearest(x, y, x1, y1, x2, y2);
    return Math.hypot(x - px, y - py) < ball && bounce(px, py, ball, keep, kick);
  };
  while (time < LONGEST && (time < 1 || y < H + ball * 3)) {
    // (where the last step left it: noted at every bounce, and ten times a
    // second between them, where straight lines from one to the next are
    // less than a pixel off its curve)
    if (bounced || time - noted > 0.1) {
      path.push([time, x, y]);
      noted = time;
    }
    vy += G * STEP;
    x += vx * STEP;
    y += vy * STEP;
    time += STEP;
    bounced = false;
    // the rails and the round corners at the top
    const right = inLane || y < t.laneTop ? t.right : t.lane;
    const cy = t.top + t.round;
    const corner =
      y < cy && (x < t.left + t.round ? t.left + t.round : x > t.right - t.round ? t.right - t.round : 0);
    if (corner) {
      const d = Math.hypot(x - corner, y - cy);
      if (d > t.round - ball) {
        // (inside a curve: the point touched is on the far side of the ball)
        const nx = (x - corner) / d;
        const ny = (y - cy) / d;
        bounce(corner + nx * t.round, cy + ny * t.round, ball, 0.1);
      }
    } else {
      if (x < t.left + ball) bounce(t.left, y, ball, 0.55);
      if (x > right - ball) bounce(right, y, ball, inLane ? 0 : 0.55);
      if (y < t.top + ball) bounce(x, t.top, ball, 0.5);
    }
    if (inLane && x < t.lane - ball * 1.5) inLane = false;
    if (!inLane) {
      // (the gate over the lane, shut behind the ball)
      line(t.lane, t.laneTop, t.right, t.laneTop - M * 0.13, 0.4);
      line(t.lane, t.laneTop, t.lane, H, 0.5);
    }
    const lively = time < SAVES;
    bumpers.forEach((b, i) => {
      if (
        Math.hypot(x - b.x, y - b.y) < b.R + ball &&
        bounce(b.x, b.y, b.R + ball, 0.7, H * (lively ? 0.48 : 0.2))
      ) {
        // (a little to one side, so it never bounces straight up and down for ever)
        vx += between(r, -0.08, 0.08) * M;
        hits[i].push(time);
      }
    });
    // (the rest is low on the table)
    if (y < low) continue;
    slings.forEach((s, i) => {
      const struck = [0, 1, 2].some((k) =>
        line(...s[k], ...s[(k + 1) % 3], 0.6, k === 2 && lively ? H * 0.34 : H * 0.1)
      );
      if (struck) kicks[i].push(time);
    });
    guides.forEach((g) => line(...g, 0.25));
    if (lively)
      flippers.forEach((f, i) => {
        const [tx, ty] = tip(f);
        // (one that would slip between the two is caught by the nearer)
        const slips = y > ty - ball && y < ty + ball * 3 && Math.abs(x - tx) < M * 0.05;
        if (vy > 0 && (slips || line(f.x, f.y, tx, ty, 0.2))) {
          // flipped up at the bumper struck least so far: the throw that gets it there in `secs`
          const b = bumpers.reduce((a, _, k) => (hits[k].length < hits[a].length ? k : a), 0);
          const aim = bumpers[b];
          const secs = between(r, 1.15, 1.5);
          vx = (aim.x + between(r, -0.6, 0.6) * aim.R - x) / secs;
          vy = (aim.y - y - 0.5 * G * secs * secs) / secs;
          flips[i].push(time);
        }
      });
  }
  return { secs: time + 1.6, path, hits, kicks, flips };
}

/** A game worth watching: of up to five balls, the first that strikes every bumper, or else the best of them. */
function goodGame(r, t) {
  let best = null;
  let most = -1;
  for (let i = 0; i < 5; i++) {
    const game = playBall(r, t);
    const struck = game.hits.filter((times) => times.length).length;
    if (struck === t.bumpers.length) return game;
    if (struck > most) [best, most] = [game, struck];
  }
  return best;
}

/**
 * A neon tube along the path d: a wide soft glow, a tighter one, the tube, and its white-hot
 * middle. fill: a colour inside it; glow, hot: how strong the glow and that middle are.
 */
function tube(d, colour, w, { fill = 'none', glow = 1, hot = 0.75 } = {}) {
  // one pass along the path: k times the tube's width, at opacity o
  const line = (k, o, c = colour, f = 'none') =>
    `<path d="${d}" style="fill:${f};stroke:${c};stroke-opacity:${fx(o)};stroke-width:${fx(w * k)}"/>`;
  return (
    line(6, 0.09 * glow) +
    line(3, 0.2 * glow, colour, fill) +
    line(1, 1) +
    (hot ? line(0.38, hot, '#fffde6') : '')
  );
}

/** A circle as part of a path. */
const round = (x, y, R) =>
  `M${fx(x - R)} ${fx(y)}a${fx(R)} ${fx(R)} 0 1 0 ${fx(R * 2)} 0a${fx(R)} ${fx(R)} 0 1 0 ${fx(-R * 2)} 0Z`;

/** A bolt of lightning in the middle of (x, y), s tall, as a path. */
const bolt = (x, y, s) =>
  `M${[
    [0.1, -0.5],
    [-0.26, 0.08],
    [-0.02, 0.08],
    [-0.12, 0.5],
    [0.27, -0.12],
    [0.03, -0.12],
  ]
    .map(([a, b]) => `${fx(x + a * s)} ${fx(y + b * s)}`)
    .join('L')}Z`;

/** A bumper seen from above. lit: as it looks when the ball strikes it. */
function bumper({ x, y, R, colour }, w, lit) {
  const other = colour === YELLOW ? AQUA : YELLOW;
  let lamps = '';
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    lamps += round(x + Math.cos(a) * R * 0.76, y + Math.sin(a) * R * 0.76, R * 0.045);
  }
  return (
    `<path d="${round(x, y, R)}" style="fill:${colour};fill-opacity:${lit ? 0.34 : 0.07}"/>` +
    tube(round(x, y, R * 0.95), colour, w * (lit ? 1.5 : 1), { glow: lit ? 2.6 : 1.2 }) +
    `<path d="${lamps}" style="fill:${lit ? '#fff' : other};fill-opacity:${lit ? 1 : 0.7}"/>` +
    tube(round(x, y, R * 0.54), other, w * 0.7, { glow: lit ? 2 : 0.8, hot: lit ? 0.9 : 0.4 }) +
    `<path d="${bolt(x, y, R * 0.8)}" style="fill:${lit ? '#fffde6' : colour};fill-opacity:${lit ? 1 : 0.85}"/>`
  );
}

/** A piece of the table on its own layer, over the same place: `inner` drawn in screen px, cut to the box x, y, w, h. */
const over = (cls, x, y, w, h, inner, vars = {}) =>
  el(
    cls,
    { left: `${fx(x)}px`, top: `${fx(y)}px`, width: `${fx(w)}px`, height: `${fx(h)}px`, ...vars },
    `<svg viewBox="${fx(x)} ${fx(y)} ${fx(w)} ${fx(h)}">${inner}</svg>`
  );

/** One of the 16 wedge-shaped lamps round the hub: a path. */
function hubLamp({ x, y, R }, i) {
  const a = (i * Math.PI) / 8;
  /** A corner of it: k of the hub's radius out, `off` radians to one side. */
  const p = (k, off) => `${fx(x + Math.cos(a + off) * R * k)} ${fx(y + Math.sin(a + off) * R * k)}`;
  return `M${p(0.66, -0.11)}L${p(0.86, -0.13)}L${p(0.96, 0)}L${p(0.86, 0.13)}L${p(0.66, 0.11)}Z`;
}

/** The hub as it always is: rings, a bolt in the middle, and its lamps while they're off. */
function hubArt(hub, w) {
  const { x, y, R } = hub;
  let off = '';
  for (let i = 0; i < 16; i++) off += hubLamp(hub, i);
  return (
    `<path d="${off}" style="fill:${YELLOW};fill-opacity:.12;stroke:${YELLOW};stroke-opacity:.35;stroke-width:${fx(w * 0.4)}"/>` +
    tube(round(x, y, R * 1.1), AQUA, w * 0.7, { glow: 0.9, hot: 0.4 }) +
    tube(round(x, y, R * 0.54), YELLOW, w * 0.7, { glow: 0.9, hot: 0.4 }) +
    tube(bolt(x, y, R * 0.86), YELLOW, w * 0.8, { fill: tint('accent', 70), glow: 1.3 })
  );
}

/** The hub's lamps lit: they come on in turn, four at a time, so it seems to turn. */
function hubLights(hub, w) {
  const R = hub.R * 1.02;
  let h = '';
  for (let g = 0; g < 4; g++) {
    let on = '';
    for (let i = g; i < 16; i += 4) on += hubLamp(hub, i);
    h += over(
      'neon-yellow-lamp',
      hub.x - R,
      hub.y - R,
      R * 2,
      R * 2,
      `<path d="${on}" style="fill:${g % 2 ? AQUA : YELLOW};stroke:#fffde6;stroke-width:${fx(w * 0.5)}"/>`,
      { '--d': '2.4s', '--delay': `${fx(-2.4 + g * 0.6)}s` }
    );
  }
  return h;
}

/** An arrow pointing up at (x, y), a path; M: what sizes go by. */
const arrowPath = (x, y, M) =>
  `M${fx(x - M * 0.03)} ${fx(y + M * 0.02)}L${fx(x)} ${fx(y - M * 0.008)}L${fx(x + M * 0.03)} ${fx(y + M * 0.02)}`;

/** The same arrow lit, coming on every 2 seconds, `late` seconds into them. */
const arrowLight = (x, y, M, w, late) =>
  over(
    'neon-yellow-lamp',
    x - M * 0.045,
    y - M * 0.03,
    M * 0.09,
    M * 0.065,
    tube(arrowPath(x, y, M), AQUA, w * 1.1, { glow: 1.4 }),
    { '--d': '2s', '--delay': `${fx(-2 + late)}s` }
  );

/** A sling's outline: s is its three corners. */
const slingPath = (s) => `M${s.map((p) => p.map(fx).join(' ')).join('L')}Z`;

/** A sling as it is when it's struck, on its own layer. */
function slingLit(s, M, w) {
  const xs = s.map((p) => p[0]);
  const ys = s.map((p) => p[1]);
  const o = M * 0.03;
  const [x, y] = [Math.min(...xs) - o, Math.min(...ys) - o];
  return over(
    'neon-yellow-lit',
    x,
    y,
    Math.max(...xs) + o - x,
    Math.max(...ys) + o - y,
    tube(slingPath(s), AMBER, w * 1.5, { fill: 'rgba(255, 190, 80, .5)', glow: 2 })
  );
}

/** A bumper as it is when it's struck, on its own layer. */
const bumperLit = (b, w, vars) =>
  over('neon-yellow-lit', b.x - b.R * 1.25, b.y - b.R * 1.25, b.R * 2.5, b.R * 2.5, bumper(b, w, true), vars);

/** A flipper, drawn pointing right and turned about its round end at (x, y). dir: 1 points right, -1 left; L: how long; M: what sizes go by. */
function flipper({ x, y, dir, L }, M, w) {
  const k = M * 0.022;
  const body = `M0 ${fx(-k)}L${fx(L)} ${fx(-k * 0.5)}A${fx(k * 0.5)} ${fx(k * 0.5)} 0 0 1 ${fx(L)} ${fx(k * 0.5)}L0 ${fx(k)}A${fx(k)} ${fx(k)} 0 0 1 0 ${fx(-k)}Z`;
  const o = k * 2;
  return el(
    'neon-yellow-flipper',
    {
      left: `${fx(x - o)}px`,
      top: `${fx(y - o)}px`,
      width: `${fx(L + o * 2)}px`,
      height: `${fx(o * 2)}px`,
      'transform-origin': `${fx(o)}px ${fx(o)}px`,
      transform: `scaleX(${dir}) rotate(${REST}deg)`,
      '--dir': dir,
    },
    `<svg viewBox="${fx(-o)} ${fx(-o)} ${fx(L + o * 2)} ${fx(o * 2)}">${tube(body, YELLOW, w, { fill: tint('accent', 30), glow: 1.4 })}<circle r="${fx(k * 0.4)}" style="fill:#fffde6"/></svg>`
  );
}

// (any number, fixed for good: it decides how the ball's game goes)
const GAME = 105;

/**
 * Start the ball, once the table is on the page. Returns how to stop it. (Its
 * game is worked out a moment later, not together with the table: two short
 * stops, neither long enough to feel.)
 */
function startBall(box) {
  let stop = null;
  const timer = setTimeout(
    () =>
      (stop = play(
        box,
        goodGame(seeded(GAME), JSON.parse(box.querySelector('.neon-yellow-scene').dataset.places).table)
      )),
    80
  );
  return () => {
    clearTimeout(timer);
    stop?.();
  };
}

/** Set a game (from goodGame) going: the ball, its tail, and everything it strikes. Returns how to stop it. */
function play(box, game) {
  const ms = game.secs * 1000;
  const forever = { duration: ms, iterations: Infinity };
  // the ball, and each piece of its tail 28 ms after the last
  const points = game.path.map(([time, x, y]) => ({
    transform: `translate(${fx(x)}px, ${fx(y)}px)`,
    offset: Math.min(1, time / game.secs),
  }));
  points.unshift({ ...points[0], offset: 0 });
  points.push({ ...points[points.length - 1], offset: 1 });
  const balls = [...box.querySelectorAll('.neon-yellow-tail, .neon-yellow-ball')];
  const started = balls.map((b, i) => b.animate(points, { ...forever, delay: (balls.length - 1 - i) * 28 }));
  // a piece that changes for a moment at each of `times`: from `rest`, through
  // `steps` ([ms after, style]...), back to rest
  const moments = (piece, times, rest, steps) => {
    if (!times.length) return;
    const frames = [{ ...rest, offset: 0 }];
    let last = 0;
    for (const time of times) {
      const at = time * 1000;
      if (at < last) continue; // struck again before it had finished: one flash does for both
      frames.push({ ...rest, offset: at / ms });
      for (const [after, style] of steps) frames.push({ ...style, offset: Math.min(1, (at + after) / ms) });
      last = at + steps[steps.length - 1][0] + 1;
    }
    frames.push({ ...rest, offset: 1 });
    started.push(piece.animate(frames, forever));
  };
  const flash = [
    [30, { opacity: 1 }],
    [160, { opacity: 1 }],
    [620, { opacity: 0 }],
  ];
  const lit = box.querySelectorAll('.neon-yellow-lit');
  [...game.hits, ...game.kicks].forEach((times, i) => moments(lit[i], times, { opacity: 0 }, flash));
  box.querySelectorAll('.neon-yellow-flipper').forEach((piece, i) => {
    // the flipper turned to angle a (i 1: the right one, drawn mirrored)
    const at = (a) => ({ transform: `scaleX(${i ? -1 : 1}) rotate(${a}deg)` });
    moments(piece, game.flips[i], at(REST), [
      [55, at(-REST)],
      [150, at(-REST)],
      [330, at(REST)],
    ]);
  });
  return () => started.forEach((a) => a.cancel());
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
const fx = (n) => Math.round(n * 100) / 100;
/** One of the theme's colours, this much of it (in %) and the rest see-through: tint('accent', 12) */
const tint = (name, pct) => `color-mix(in srgb, var(--${name}) ${pct}%, transparent)`;
/**
 * A <div> of a scene, as HTML (neon-yellow.css places it absolutely). `cls`: its classes;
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
 * Rings of light spreading out, as circles in one SVG whose radius grows (one
 * layer for all of them). Big scaled-up elements looked the same but made the
 * phone hold a screen-sized image per ring, which stuttered.
 * Each ring: [x, y (CSS lengths), start (s), colour, line width].
 */
function rings(list) {
  const circles = list
    .map(
      ([x, y, t, color, width]) =>
        `<circle cx="${x}" cy="${y}" style="stroke:${color};stroke-width:${width};--t:${fx(t)}s"/>`
    )
    .join('');
  return `<svg class="neon-yellow-full neon-yellow-rings">${circles}</svg>`;
}
/** A random number from a to b. */
const between = (r, a, b) => a + r() * (b - a);
/** An angle for CSS: 12.345 -> "12.35deg". */
const deg = (d) => `${fx(d)}deg`;
/** An SVG as big as the scene, drawn in its pixels. */
const screen = (inner, cls = 'neon-yellow-full') =>
  `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;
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
    `neon-yellow-cluster ${cls}`,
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

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="neon-yellow ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'radial-gradient(circle at 50% 40%, #2a2806, #0e0d02 80%)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'hub', name: { en: 'Light show', es: 'Juego de luces' }, draw: (s) => hubOf(s) },
  { id: 'yellow-bumper', name: { en: 'Yellow bumper', es: 'Rebotador amarillo' }, draw: (s) => bumperOf(s) },
  {
    id: 'rally',
    name: { en: 'Ball and bumpers', es: 'Bola y rebotadores' },
    fills: true,
    wide: true,
    draw: (w, h) => rally(w, h),
  },
  { id: 'flippers', name: { en: 'Flippers', es: 'Paletas' }, draw: (s) => flippersOf(s) },
  {
    id: 'aqua-bumper',
    name: { en: 'Aqua bumper', es: 'Rebotador turquesa' },
    draw: (s) => bumperOf(s, AQUA),
  },
  { id: 'arrows', name: { en: 'Running arrows', es: 'Flechas de luz' }, draw: (s) => arrowsOf(s) },
  { id: 'sling', name: { en: 'Sling', es: 'Lanzador' }, draw: (s) => slingOf(s) },
  {
    id: 'fountain',
    name: { en: 'Fountain of balls', es: 'Fuente de bolas' },
    fills: true,
    wide: true,
    draw: (w, h) => fountain(w, h),
  },
  { id: 'bolt', name: { en: 'Lightning bolt', es: 'Rayo' }, draw: (s) => boltOf(s) },
  { id: 'aqua-bolt', name: { en: 'Aqua bolt', es: 'Rayo turquesa' }, draw: (s) => boltOf(s, AQUA) },
];
