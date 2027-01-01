/*! Clockwork, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// The works of a great clock: brass, copper and steel wheels that really mesh
// and turn each other, an escapement ticking, a balance wheel on its
// hairspring, a pendulum, a dial that goes, and a cuckoo's house. It's all SVG,
// moved by CSS.
//
// To use it in a project of your own, copy this file and clockwork.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="clockwork.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, cuckooClock } from './clockwork.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = cuckooClock(200); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, cogwheel, gearTrain, clockFace, cuckooClock,
// cuckooBird, escapeWheel, balanceWheel, swingingPendulum, pocketWatch,
// windingKey, ruby, bluedScrew, enginePlate.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(84), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="clockwork clockwork-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/** Clockwork: the works of a great clock: brass wheels turning each other, the escapement ticking, a balance swinging, a pendulum, and a cuckoo's house. */
function drawScene(r, W, H) {
  const wide = W > H * 1.15;
  // (how big everything is goes by the window's shorter side, and in one that's nearly square it's
  // smaller, or there'd be no room for it all)
  const M = Math.min(W, H, (wide ? W : H) / 1.5);
  const pitch = M * 0.03; // from one tooth to the next, on every wheel
  /** Where the teeth of a wheel of `n` teeth meet another wheel's: how far out from its middle. */
  const rp = (n) => (n * pitch) / (Math.PI * 2);

  // ---- the plate: engine-turned circles, bridges screwed down over it ----
  let art = '';
  {
    let rings = '';
    const spots = [
      [W * 0.5, H * 0.46, M * 0.62],
      [W * 0.1, H * 0.2, M * 0.4],
      [W * 0.92, H * 0.78, M * 0.44],
    ];
    spots.forEach(([x, y, R]) => {
      for (let k = 1; k <= 9; k++) rings += `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx((R * k) / 9)}"/>`;
    });
    art += `<g style="fill:none;stroke:#2c4d49;stroke-width:1.2">${rings}</g>`;
    // straight graining across it, very faint
    let grain = '';
    for (let i = 0; i < 40; i++) {
      const y = r() * H;
      grain += `M${fx(r() * W)} ${fx(y)}h${fx(M * between(r, 0.1, 0.5))}`;
    }
    art += `<path d="${grain}" style="stroke:#284742;stroke-width:1"/>`;
  }

  // ---- where the rest goes: the small dial, the escapement with the balance wheel beside it, and the pendulum ----
  const er = M * 0.085;
  const br = M * 0.12;
  const dr = M * 0.13;
  const [dx, dy] = wide ? [W * 0.17, Math.max(M * 0.3, H * 0.3)] : [W * 0.22, Math.max(M * 0.3, H * 0.19)];
  const [ex, ey] = wide
    ? [W * 0.5, Math.max(M * 0.3, H * 0.3)]
    : [W * 0.24, Math.max(H * 0.4, dy + dr + er * 1.8)];
  const [bx, by] = [ex + er + br * 1.02, ey - er * 1.3];
  const px = W * (wide ? 0.36 : 0.5);
  const len = wide ? H * 0.46 : Math.min(H * 0.6, M * 1.05); // (the pendulum's)
  /** Where the pendulum is `a` radians into its swing, `k` of the way down it. */
  const swung = (a, k) => [px + Math.sin(a) * len * k, Math.cos(a) * len * k - M * 0.04];
  // what the wheels keep clear of: [x, y, how far round it]
  const others = [
    [ex, ey, er * 1.25],
    [bx, by, br],
    [dx, dy, dr],
    ...[-0.19, -0.1, 0, 0.1, 0.19].map((a) => [...swung(a, 1), M * 0.1]),
  ];

  // ---- the trains of wheels ----
  const wheels = [];
  /** Whether a wheel of `n` teeth at (x, y) touches nothing, and its middle can be seen. */
  const free = (x, y, n) =>
    x > M * 0.05 &&
    x < W - M * 0.05 &&
    y > M * 0.05 &&
    y < H - M * 0.05 &&
    others.every(([ox, oy, R]) => Math.hypot(x - ox, y - oy) > R + rp(n) + pitch) &&
    wheels.every((g) => Math.hypot(x - g.x, y - g.y) > rp(g.n) + rp(n) + pitch * 1.6);
  /** Add a train of wheels, the first at (x, y), or a bit to one side of that if there's something there. */
  const add = (x, y, list) => {
    const step = [0, 1, -1, 2, -2, 3, -3, 4, -4].find((k) => free(x + k * M * 0.06, y, list[0][0]));
    if (step !== undefined) wheels.push(...train(x + step * M * 0.06, y, pitch, list, free));
  };
  if (wide) {
    add(W * 0.1, H - M * 0.18, [
      [44, BRASS, -38],
      [18, STEEL, 12],
      [30, COPPER, -60],
      [12, STEEL, 0],
    ]);
    add(W - M * 0.14, M * 0.26, [
      [38, COPPER, 150],
      [16, STEEL, 100],
      [26, BRASS, 170],
      [12, STEEL, 0],
    ]);
    add(W * 0.52, H - M * 0.1, [
      [28, BRONZE, 10],
      [14, STEEL, -30],
      [22, BRASS, 0],
    ]);
  } else {
    add(W * 0.12, H - M * 0.2, [
      [44, BRASS, -42],
      [18, STEEL, 8],
      [28, COPPER, -75],
      [12, STEEL, 0],
    ]);
    add(W - M * 0.1, Math.max(M * 0.34, H * 0.2), [
      [36, COPPER, 155],
      [16, STEEL, 95],
      [24, BRASS, 0],
    ]);
    add(W * 0.86, H * 0.62, [
      [26, BRONZE, 200],
      [13, STEEL, 0],
    ]);
  }
  layout.wheels = wheels.map((g) => [g.x, g.y, rp(g.n)]);
  // what's there: [x, y, how far round it]
  const taken = [
    ...layout.wheels.map(([x, y, R]) => [x, y, R + pitch * 0.7]),
    [ex, ey, er * 1.5],
    [bx, by, br],
    [dx, dy, dr],
  ];
  // (and the pendulum: its bob and its rod, hanging still and at each end of its swing)
  for (const a of [-0.19, 0, 0.19])
    for (const [k, R] of [[1, 0.1], ...[0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.2, 0.1].map((k) => [k, 0.01])])
      taken.push([...swung(a, k), R * M]);
  // the cuckoo's house goes in the roomiest spot left: [x, y, how big]
  {
    let best = [0, 0, -Infinity];
    const [y0, y1] = wide ? [0.4, 0.8] : [0.5, 0.57];
    for (let i = 0; i <= 40; i++)
      for (let k = 0; k <= 12; k++) {
        const [x, y] = [W * (0.14 + (i / 40) * 0.72), H * (y0 + (k / 12) * (y1 - y0))];
        const room = Math.min(...taken.map(([tx, ty, R]) => Math.hypot(x - tx, y - ty) - R), x, W - x);
        if (room > best[2]) best = [x, y, room];
      }
    const [x, y, room] = best;
    layout.house = [x, y, Math.min(M * 0.0021, Math.max(M * 0.0013, room / 66))];
  }
  const [hx, hy, hk] = layout.house;
  taken.push([hx, hy, hk * 66]); // (the screws and jewels keep clear of it all)
  // a bridge under each train: a bar of darker brass from the first arbor to the last, screwed at the ends
  {
    let bars = '';
    let bits = '';
    let from = 0;
    wheels.forEach((g, i) => {
      const last = i + 1 === wheels.length || wheels[i + 1].rev === false;
      if (!last) return;
      const a = wheels[from];
      bars += `<path d="M${fx(a.x)} ${fx(a.y)}L${fx(g.x)} ${fx(g.y)}" style="stroke:#3f5a45;stroke-width:${fx(M * 0.07)};stroke-linecap:round"/>`;
      bars += `<path d="M${fx(a.x)} ${fx(a.y)}L${fx(g.x)} ${fx(g.y)}" style="stroke:#4c6a52;stroke-width:${fx(M * 0.05)};stroke-linecap:round"/>`;
      from = i + 1;
    });
    for (let i = 0; i < Math.round(8 + W / (M * 0.2)); i++) {
      let [x, y] = [0, 0];
      for (let k = 0; k < 40; k++) {
        [x, y] = [between(r, 0.03, 0.97) * W, between(r, 0.03, 0.97) * H];
        if (!taken.some(([tx, ty, R]) => Math.hypot(x - tx, y - ty) < R + M * 0.03)) break;
      }
      taken.push([x, y, M * 0.06]);
      bits +=
        i % 3
          ? screw(x, y, M * between(r, 0.011, 0.016), r() * 180)
          : jewel(x, y, M * between(r, 0.012, 0.017));
    }
    art += bars + bits;
  }

  // ---- now the layers, back to front ----
  let h = el('clockwork-glow', { background: `radial-gradient(ellipse at 50% 40%, #2a4d48, ${PLATE} 75%)` });
  h += screen(art);
  h += pendulum(px, -M * 0.04, len, M * 0.11, M * 0.012); // (behind the wheels)
  wheels.forEach((g) => (h += turning(g, pitch)));
  h += escapement(ex, ey, er) + balance(bx, by, br) + dial(dx, dy, dr);
  h += cuckooHouse(hx, hy, hk);
  // light catching the brass here and there
  for (let i = 0; i < 6; i++) {
    const g = wheels[(i * 3) % wheels.length];
    const s = between(r, 0.8, 1.4);
    const a = r() * Math.PI * 2;
    h += el('clockwork-shape clockwork-twinkle', {
      left: `${fx(g.x + Math.cos(a) * rp(g.n) * 0.7)}px`,
      top: `${fx(g.y + Math.sin(a) * rp(g.n) * 0.7)}px`,
      width: `${fx(s)}cqmin`,
      height: `${fx(s)}cqmin`,
      'border-radius': '50%',
      background: 'radial-gradient(closest-side, #fff7d6, transparent)',
      '--d': `${fx(between(r, 3, 6))}s`,
      '--delay': `${fx(-r() * 6)}s`,
    });
  }
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. Every wheel whirs
 * and flashes, sparks fly where their teeth meet, and the cuckoo comes out of
 * its house and sings.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.clockwork-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 9);
  const layer = document.createElement('div');
  layer.className = 'clockwork-win';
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
 * Win: the works run away: every wheel whirs and flashes, sparks fly where their
 * teeth meet, and the cuckoo comes out of its house and sings.
 */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  const at = layout.wheels;
  let h = '';
  // a flash from each wheel's middle, one after another
  at.forEach(([x, y, R], i) => {
    const size = R * 3;
    for (let k = 0; k < 2; k++)
      h += el('clockwork-gleam', {
        left: `${fx(x - size / 2)}px`,
        top: `${fx(y - size / 2)}px`,
        width: `${fx(size)}px`,
        height: `${fx(size)}px`,
        background:
          'radial-gradient(closest-side, rgba(255, 246, 208, .9), rgba(255, 214, 120, .45) 30%, rgba(255, 190, 90, .12) 68%, transparent)',
        '--t': `${fx(0.1 + i * 0.13 + k * 1.7)}s`,
      });
  });
  // sparks thrown off the rims: each spray is one piece
  at.slice(0, 9).forEach(([x, y, R], i) => {
    const bits = [];
    const a0 = r() * Math.PI * 2;
    for (let k = 0; k < 14; k++) {
      const a = a0 + between(r, -0.7, 0.7);
      const d = R * between(r, 1.1, 2.6);
      bits.push([
        Math.cos(a) * d - Math.cos(a0) * R,
        Math.sin(a) * d - Math.sin(a0) * R,
        M * between(r, 0.012, 0.03),
        dot('#fffbe0', pick(r, ['255, 214, 110', '255, 170, 90'])),
      ]);
    }
    h += cluster('clockwork-sparks', x + Math.cos(a0) * R, y + Math.sin(a0) * R, bits, {
      '--turn': deg(between(r, -50, 50)),
      '--d': `${fx(between(r, 1.1, 1.7))}s`,
      '--t': `${fx(0.2 + (i % 5) * 0.45 + r() * 0.3)}s`,
    });
  });
  // the cuckoo comes out, singing
  const [x, y, k] = layout.house;
  h += cuckooOut(x, y, k);
  for (let i = 0; i < 6; i++) {
    const s = M * between(r, 0.055, 0.08);
    h += sprite('clockwork-note', x + 30 * k - s / 2, y - 12 * k - s / 2, s, s * 1.2, '0 0 20 24', NOTE, {
      '--dx': `${fx(M * between(r, 0.02, 0.3))}px`,
      '--dy': `${fx(-M * between(r, 0.22, 0.44))}px`,
      '--r1': deg(between(r, -24, 24)),
      '--t': `${fx(0.75 + i * 0.38)}s`,
    });
  }
  return h;
}

// ---------------- one thing at a time ----------------

/** A gear wheel, `size` px across, turning. `metal` is 'brass', 'copper', 'steel' or 'bronze', and `teeth` is how many it has. */
export function cogwheel(size, metal = 'brass', teeth = 26) {
  const pitch = size / 2 / (teeth / (Math.PI * 2) + 0.6); // (from one tooth to the next)
  return box(size, size, turning({ x: size / 2, y: size / 2, n: teeth, tone: METALS[metal], rot: 0 }, pitch));
}

/** Wheels turning each other, filling a box of `w` x `h` px. */
export function gearTrain(w, h) {
  const m = Math.min(w, h);
  const tall = h > w;
  const pitch = m * 0.062;
  const kinds = [
    [30, BRASS],
    [13, STEEL],
    [24, COPPER],
    [15, STEEL],
    [28, BRONZE],
    [12, STEEL],
  ];
  const first = m * 0.62;
  const list = [];
  // the train runs the long way of the box, each wheel lying a little to one side of the last
  let along = 0;
  let across = first;
  for (let i = 0; along < Math.max(w, h) + m * 0.6; i++) {
    const [n, tone] = kinds[i % kinds.length];
    const d = ((n + kinds[(i + 1) % kinds.length][0]) * pitch) / (Math.PI * 2);
    const a = Math.asin(Math.max(-0.9, Math.min(0.9, (m * (i % 2 ? 0.66 : 0.34) - across) / d)));
    list.push([n, tone, ((tall ? Math.PI / 2 - a : a) * 180) / Math.PI]);
    along += Math.cos(a) * d;
    across += Math.sin(a) * d;
  }
  const wheels = train(tall ? first : 0, tall ? 0 : first, pitch, list);
  const bar = `M${wheels.map((g) => `${fx(g.x)} ${fx(g.y)}`).join('L')}`;
  return box(
    w,
    h,
    enginePlate(w, h) +
      screen(
        `<path d="${bar}" style="fill:none;stroke:#3f5a45;stroke-width:${fx(m * 0.13)};stroke-linejoin:round"/><path d="${bar}" style="fill:none;stroke:#4c6a52;stroke-width:${fx(m * 0.095)};stroke-linejoin:round"/>`
      ) +
      wheels.map((g) => turning(g, pitch)).join(''),
    'clockwork-cut'
  );
}

/** A dial, `size` px across, its seconds hand ticking. */
export const clockFace = (size) => box(size, size, dial(size / 2, size / 2, size * 0.48));

/** A cuckoo clock, `size` px tall: its pendulum swings, and the cuckoo comes out and goes in again. */
export function cuckooClock(size) {
  const k = size / 176;
  const [x, y] = [size / 2, 68 * k];
  /** One of the weights that drive it: a pine cone on its chain. */
  const cone = (cx, cy) =>
    `<path d="M${cx} 40V${cy - 14}" style="stroke:#d6a84b;stroke-width:1.8;stroke-dasharray:2.6 1.4"/><path transform="translate(${cx} ${cy})" d="M-3 -14H3C8 -10 9 0 6 8Q3 14 0 15Q-3 14 -6 8C-9 0 -8 -10 -3 -14Z" style="fill:#8a5a34"/><path transform="translate(${cx} ${cy})" d="M-6.6 -7Q-3 -3 0 -7Q3 -3 6.6 -7M-7.6 -.6Q-3.6 3.6 0 -.6Q3.6 3.6 7.6 -.6M-6 6Q-3 9.6 0 6Q3 9.6 6 6" style="fill:none;stroke:#5b3820;stroke-width:1.5;stroke-linecap:round"/>`;
  return box(
    size,
    size,
    `<svg class="clockwork-whole" viewBox="-88 -68 176 176">${cone(-30, 74)}${cone(30, 90)}</svg>` +
      pendulum(x, y + 40 * k, 50 * k, 11 * k, 2 * k) +
      cuckooHouse(x, y, k) +
      cuckooOut(x, y, k),
    'clockwork-again'
  );
}

/** The cuckoo by itself, `size` px across, bowing and beating its wings. */
export const cuckooBird = (size) =>
  box(
    size,
    size,
    `<div class="clockwork-bow"><svg class="clockwork-whole" viewBox="-32 -42 62 62">${CUCKOO}</svg><svg class="clockwork-whole clockwork-beat" viewBox="-32 -42 62 62">${CUCKOO_WING}</svg></div>`
  );

/** An escape wheel and its anchor, `size` px tall, ticking. */
export const escapeWheel = (size) => box(size, size, escapement(size / 2, size * 0.63, size * 0.36));

/** A balance wheel, `size` px across, swinging on its hairspring. */
export const balanceWheel = (size) => box(size, size, balance(size / 2, size / 2, size * 0.5));

/** A pendulum, `size` px tall, swinging from its bracket. */
export const swingingPendulum = (size) =>
  box(
    size,
    size,
    pendulum(size / 2, size * 0.07, size * 0.69, size * 0.22, size * 0.032) +
      `<svg class="clockwork-whole" viewBox="0 0 100 100"><path d="M34 3H66L62 11H38Z" style="fill:${BRASS[0]}"/><path d="M34 3H66L65 5.4H35Z" style="fill:${BRASS[1]}"/><circle cx="50" cy="7.6" r="2.6" style="fill:#d2315a;stroke:#9c7526;stroke-width:1"/></svg>`
  );

/** A gold pocket watch on its chain, `size` px tall, going. */
export function pocketWatch(size) {
  let marks = '';
  for (let i = 0; i < 12; i++)
    marks += `<path transform="rotate(${i * 30} 50 60)" d="M50 ${i % 3 ? 33.4 : 32.4}V${i % 3 ? 36.4 : 38.4}" style="stroke:#33424a;stroke-width:${i % 3 ? 1.3 : 2.4};stroke-linecap:round"/>`;
  /** One of its hands, once round every `secs` seconds from `from` degrees, its middle at 50, `y`. */
  const hand = (cls, art, secs, from, y) =>
    `<svg class="clockwork-whole ${cls}" style="--d:${secs}s" viewBox="0 0 100 100"><g transform="rotate(${from} 50 ${y})">${art}</g></svg>`;
  return box(
    size,
    size,
    `<svg class="clockwork-whole" viewBox="0 0 100 100">` +
      // the chain, the bow and the crown
      '<path d="M50 7C62 2 72 12 82 8S94 14 97 22" style="fill:none;stroke:#9c7526;stroke-width:3.4;stroke-linecap:round;stroke-dasharray:.1 5"/><path d="M50 7C62 2 72 12 82 8S94 14 97 22" style="fill:none;stroke:#f1d489;stroke-width:1.8;stroke-linecap:round;stroke-dasharray:.1 5"/>' +
      '<circle cx="50" cy="12" r="7" style="fill:none;stroke:#9c7526;stroke-width:3.4"/><circle cx="50" cy="12" r="7" style="fill:none;stroke:#e0b85a;stroke-width:1.8"/><path d="M45 17H55V24H45Z" style="fill:#c4943c"/><path d="M47.4 17V24M50 17V24M52.6 17V24" style="stroke:#8b6d2c;stroke-width:.8"/>' +
      // the case, the dial and its marks, and the small dial for the seconds
      '<circle cx="50" cy="60" r="38" style="fill:#b8903c"/><path d="M50 22A38 38 0 0 0 12 60A38 38 0 0 0 23 87L77 33A38 38 0 0 0 50 22Z" style="fill:#d6a84b"/><circle cx="50" cy="60" r="33.4" style="fill:#8b6d2c"/><circle cx="50" cy="60" r="32" style="fill:#fbf3dd"/>' +
      `${marks}<circle cx="50" cy="75" r="8" style="fill:#f1e4c2;stroke:#c9b27c;stroke-width:.8"/><path d="M50 68.4V70M50 80V81.6M43.4 75H45M55 75H56.6" style="stroke:#33424a;stroke-width:.9"/></svg>` +
      hand(
        'clockwork-small clockwork-second',
        '<path d="M50 77V69" style="stroke:#c9432b;stroke-width:1;stroke-linecap:round"/>',
        60,
        220,
        75
      ) +
      hand(
        'clockwork-mid clockwork-spin',
        '<path d="M50 63V46L48.6 44Q50 42.6 51.4 44L50 46" style="fill:#243a4c;stroke:#243a4c;stroke-width:2.2;stroke-linejoin:round"/>',
        7200,
        306,
        60
      ) +
      hand(
        'clockwork-mid clockwork-spin',
        '<path d="M50 65V35" style="stroke:#243a4c;stroke-width:1.7;stroke-linecap:round"/><circle cx="50" cy="60" r="2.6" style="fill:#243a4c"/>',
        600,
        54,
        60
      ) +
      '<svg class="clockwork-whole" viewBox="0 0 100 100"><path d="M24.6 48C28 40 34 35 41 32.6" style="fill:none;stroke:#fff;stroke-opacity:.8;stroke-width:2.2;stroke-linecap:round"/></svg>'
  );
}

/** A brass key, `size` px tall, winding a spring: a half turn, and again. */
export const windingKey = (size) =>
  box(
    size,
    size,
    '<svg class="clockwork-whole" viewBox="0 0 100 100"><ellipse cx="50" cy="93.4" rx="15" ry="3" style="fill:#0e211f;fill-opacity:.55"/><path d="M39 88H61V92Q50 95 39 92Z" style="fill:#5f7379"/><path d="M39 88Q50 84.6 61 88Q50 91.4 39 88Z" style="fill:#93a8ad"/></svg>' +
      '<svg class="clockwork-whole clockwork-wind" viewBox="0 0 100 100"><path d="M46.6 48H53.4V88Q50 89.6 46.6 88Z" style="fill:#d6a84b"/><path d="M51.4 48H53.4V88L51.4 88.8Z" style="fill:#9c7526"/><path d="M44 57H56V61H44ZM45 47H55V51H45Z" style="fill:#e8c46c"/>' +
      '<path fill-rule="evenodd" d="M50 48C44 48 40 45 35 46C22 48 12 39 12 27C12 15 22 7 33 9C42 10.6 47 18 50 24C53 18 58 10.6 67 9C78 7 88 15 88 27C88 39 78 48 65 46C60 45 56 48 50 48ZM31 18C25 17.4 20.6 21.6 20.6 27C20.6 32.4 25 37 31 36.6C37 36 42 32 43.6 28C41.4 23.4 37 18.6 31 18ZM69 18C63 18.6 58.6 23.4 56.4 28C58 32 63 36 69 36.6C75 37 79.4 32.4 79.4 27C79.4 21.6 75 17.4 69 18Z" style="fill:#d6a84b;stroke:#9c7526;stroke-width:1.6;stroke-linejoin:round"/><path d="M16 24C17.6 16 25 11.6 33 12.6M59 18C62 14 66 12.4 71 12.6" style="fill:none;stroke:#f7e3ad;stroke-width:2;stroke-linecap:round"/><circle cx="50" cy="38" r="3.6" style="fill:#d2315a;stroke:#9c7526;stroke-width:1.2"/></svg>'
  );

/** A ruby bearing in its gold setting, `size` px across, catching the light. */
export const ruby = (size) =>
  box(
    size,
    size,
    `<svg class="clockwork-whole" viewBox="-54 -54 108 108">${jewel(0, 0, 47)}<path d="M0 -29L20.5 -20.5L29 0L20.5 20.5L0 29L-20.5 20.5L-29 0L-20.5 -20.5Z" style="fill:none;stroke:#ff8fae;stroke-opacity:.35;stroke-width:1.6"/><path d="M-24 14A28 28 0 0 0 14 24" style="fill:none;stroke:#ff9db7;stroke-opacity:.7;stroke-width:3;stroke-linecap:round"/><circle r="6" style="fill:#5b1226"/></svg>` +
      el('clockwork-twinkle clockwork-glint', { '--d': '3.4s', '--delay': '0s' })
  );

/** A blued steel screw, `size` px across, being turned a little at a time. */
export const bluedScrew = (size) =>
  box(
    size,
    size,
    `<svg class="clockwork-whole" viewBox="-54 -54 108 108"><circle r="50" style="fill:#142b28"/><g class="clockwork-drive"><circle r="44" style="fill:#5f7fa8;stroke:#2c3f5c;stroke-width:5"/><circle r="36" style="fill:none;stroke:#86a5cb;stroke-opacity:.6;stroke-width:2.4"/><path d="M-43 -6H43V6H-43Z" style="fill:#1d2b41"/><path d="M-42 6.6H42" style="stroke:#9dbbe0;stroke-width:1.8"/></g><path d="M-33 -18A38 38 0 0 1 -6 -37.4" style="fill:none;stroke:#b9d0ee;stroke-opacity:.75;stroke-width:4;stroke-linecap:round"/></svg>`
  );

/** An engine-turned plate, as the works of a watch are mounted on: a box of `w` x `h` px of rings within rings. */
export function enginePlate(w, h) {
  const m = Math.min(w, h);
  let rings = '';
  [
    [w * 0.5, h * 0.46, m * 0.9],
    [w * 0.06, h * 0.12, m * 0.7],
    [w * 0.95, h * 0.9, m * 0.75],
  ].forEach(([x, y, R]) => {
    for (let k = 1; k <= 14; k++) rings += `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx((R * k) / 14)}"/>`;
  });
  return box(
    w,
    h,
    screen(`<g style="fill:none;stroke:#3a625b;stroke-width:1.1">${rings}</g>`),
    'clockwork-cut clockwork-plate'
  );
}

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

// What a wheel is cut from: [the metal, its lit edge, its shaded edge].
const BRASS = ['#d6a84b', '#f1d489', '#9c7526'];

const COPPER = ['#cf8259', '#efb08c', '#96583a'];

const STEEL = ['#93a8ad', '#cbd8da', '#5f7379'];

const BRONZE = ['#7d8a6a', '#a3ae8c', '#4f5a45'];

// The plate everything is mounted on (the theme's background).
const PLATE = '#1d3835';

/**
 * A gear wheel centred on (0, 0) with n teeth. Its size follows from n (every
 * wheel has teeth of the same size, `pitch` from one to the next, or they
 * wouldn't mesh). Big wheels are cut away between their arms.
 */
function gear(n, pitch, tone) {
  const rp = (n * pitch) / (Math.PI * 2); // where its teeth meet another wheel's
  const m = pitch / Math.PI;
  const ro = rp + m * 0.95;
  const rr = rp - m * 1.15;
  const step = (Math.PI * 2) / n;
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = i * step;
    // a point of this tooth's outline: `rad` out from the middle, `off` of a
    // tooth's width round from the tooth's centre line
    const pt = (rad, off) => `${fx(Math.cos(a + off * step) * rad)} ${fx(Math.sin(a + off * step) * rad)}`;
    d += `${i ? 'L' : 'M'}${pt(rr, -0.27)}L${pt(ro, -0.13)}L${pt(ro, 0.13)}L${pt(rr, 0.27)}`;
  }
  let s = `<path d="${d}Z" style="fill:${tone[0]};stroke:${tone[2]};stroke-width:${fx(Math.max(0.6, m * 0.12))};stroke-linejoin:round"/>`;
  s += `<circle r="${fx(rr - m * 0.5)}" style="fill:none;stroke:${tone[1]};stroke-opacity:.7;stroke-width:${fx(Math.max(0.6, m * 0.14))}"/>`;
  if (n >= 18) {
    // the windows between the arms: the plate shows through
    const arms = n >= 34 ? 6 : n >= 24 ? 5 : 4;
    const r0 = rp * 0.3;
    const r1 = rr - m * 1.5;
    const gapA = 0.22; // half an arm's width, as an angle at the rim
    let win = '';
    for (let k = 0; k < arms; k++) {
      const a0 = (k / arms) * Math.PI * 2 + gapA;
      const a1 = ((k + 1) / arms) * Math.PI * 2 - gapA;
      const b0 = (k / arms) * Math.PI * 2 + gapA * (r1 / r0) * 0.55;
      const b1 = ((k + 1) / arms) * Math.PI * 2 - gapA * (r1 / r0) * 0.55;
      win +=
        `M${fx(Math.cos(a0) * r1)} ${fx(Math.sin(a0) * r1)}A${fx(r1)} ${fx(r1)} 0 0 1 ${fx(Math.cos(a1) * r1)} ${fx(Math.sin(a1) * r1)}` +
        `L${fx(Math.cos(b1) * r0)} ${fx(Math.sin(b1) * r0)}A${fx(r0)} ${fx(r0)} 0 0 0 ${fx(Math.cos(b0) * r0)} ${fx(Math.sin(b0) * r0)}Z`;
    }
    s += `<path d="${win}" style="fill:${PLATE};stroke:${tone[2]};stroke-width:${fx(Math.max(0.6, m * 0.12))};stroke-linejoin:round"/>`;
  }
  // the hub, and the steel arbor through it
  s +=
    `<circle r="${fx(Math.max(m * 1.5, rp * 0.2))}" style="fill:${tone[1]};stroke:${tone[2]};stroke-width:${fx(Math.max(0.6, m * 0.12))}"/>` +
    `<circle r="${fx(Math.max(m * 0.6, rp * 0.075))}" style="fill:#dfe7ea;stroke:#55656b;stroke-width:${fx(Math.max(0.5, m * 0.1))}"/>`;
  return s;
}

/** A screw head about (x, y), R from its middle to its edge: blued steel with a slot, turned `turn` degrees. */
const screw = (x, y, R, turn) =>
  `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(R)}" style="fill:#5f7fa8;stroke:#2c3f5c;stroke-width:${fx(Math.max(0.6, R * 0.14))}"/>` +
  `<path transform="rotate(${fx(turn)} ${fx(x)} ${fx(y)})" d="M${fx(x - R * 0.8)} ${fx(y)}h${fx(R * 1.6)}" style="stroke:#22314a;stroke-width:${fx(Math.max(0.8, R * 0.22))}"/>`;

/** A jewel bearing about (x, y), R from its middle to its edge: a ruby in a gold setting. */
const jewel = (x, y, R) =>
  `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(R)}" style="fill:#e0b85a;stroke:#9c7526;stroke-width:${fx(Math.max(0.5, R * 0.12))}"/>` +
  `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(R * 0.62)}" style="fill:#d2315a"/>` +
  `<circle cx="${fx(x - R * 0.2)}" cy="${fx(y - R * 0.22)}" r="${fx(R * 0.18)}" style="fill:#ffb3c6"/>`;

// A cuckoo's house, about (0, 0), 100 across and 116 tall: copper, brass and a
// slate roof. Its doors are pieces of their own, shut and open.
const CUCKOO_HOUSE =
  '<path d="M-34 -20L0 -48L34 -20V44H-34Z" style="fill:#96583a"/><path d="M8 -41.4L34 -20V44H8Z" style="fill:#7d4730"/>' +
  '<path d="M-28 -14.6V38H28V-14.6L0 -38Z" style="fill:none;stroke:#cf8259;stroke-width:1.6;stroke-linejoin:round"/>' +
  // the roof, its slates and its finial
  '<path d="M0 -62L50 -21L43.4 -13L0 -48.6L-43.4 -13L-50 -21Z" style="fill:#4d6f86"/><path d="M0 -62L50 -21L43.4 -13L0 -48.6Z" style="fill:#3b5870"/><path d="M-40 -23.6L-35 -17.6M-29 -32.8L-24 -26.8M-18 -42L-13 -36M-7.4 -50.8L-3 -45.4M7.4 -50.8L3 -45.4M18 -42L13 -36M29 -32.8L24 -26.8M40 -23.6L35 -17.6" style="stroke:#243a4c;stroke-opacity:.6;stroke-width:1.4;stroke-linecap:round"/>' +
  '<circle cy="-62" r="4.6" style="fill:#d6a84b"/><circle cx="-1.4" cy="-63.4" r="1.4" style="fill:#fff3cf"/>' +
  // a round window in the gable, and the arch round the doors
  '<circle cy="-27.4" r="5.6" style="fill:#d2315a;stroke:#d6a84b;stroke-width:2"/><path d="M-3 -29Q-2 -31.4 .6 -31.2" style="fill:none;stroke:#ffb3c6;stroke-width:1.3;stroke-linecap:round"/>' +
  '<path d="M-20.4 30V2A20.4 20.4 0 0 1 20.4 2V30Z" style="fill:#d6a84b"/><path d="M-16 30V2A16 16 0 0 1 16 2V30Z" style="fill:#12201e"/>' +
  // the ledge under them
  '<path d="M-40 38H40L36 48H-36Z" style="fill:#d6a84b"/><path d="M-40 38H40L38.8 41H-38.8Z" style="fill:#f1d489"/><path d="M-24 48L-20 55H20L24 48Z" style="fill:#9c7526"/><path d="M-24 30H24V33.6H-24Z" style="fill:#f1d489"/>';

const DOORS_SHUT =
  '<path d="M-16 30V2A16 16 0 0 1 -.6 -14V30Z" style="fill:#cf8259"/><path d="M16 30V2A16 16 0 0 0 .6 -14V30Z" style="fill:#b56c47"/><path d="M-12.6 26V3A12.6 12.6 0 0 1 -4 -9V26ZM12.6 26V3A12.6 12.6 0 0 0 4 -9V26Z" style="fill:none;stroke:#7d4730;stroke-width:1.3;stroke-linejoin:round"/><circle cx="-2.7" cy="10" r="1.3" style="fill:#f1d489"/><circle cx="2.7" cy="10" r="1.3" style="fill:#f1d489"/>';

const DOORS_OPEN =
  '<path d="M-16 30V2A16 16 0 0 1 16 2V30Z" style="fill:#12201e"/><path d="M-16 30V2Q-17 -4 -19 -8L-31 -4V35Z" style="fill:#cf8259"/><path d="M16 30V2Q17 -4 19 -8L31 -4V35Z" style="fill:#b56c47"/><path d="M-19 26V3L-28 4.6V30ZM19 26V3L28 4.6V30Z" style="fill:none;stroke:#7d4730;stroke-width:1.3;stroke-linejoin:round"/>';

// The cuckoo, painted wood, perched on (0, 0) and looking right, 53 long; its
// wing is a piece of its own, which flaps about (-3, -12).
const CUCKOO =
  '<path d="M-3 0L-5 6M4 0L2 6" style="stroke:#d6a84b;stroke-width:1.8;stroke-linecap:round"/>' +
  '<path d="M-13 -9L-27 -15L-28 -9.6L-24.6 -8L-26.6 -4L-12 -2.6Z" style="fill:#2f8f94"/>' +
  '<path d="M-15 -8C-15 -17 -7 -20 1 -19.6C1 -28 15 -29 16.4 -20C17 -15.6 14.6 -13 14 -9C13 -1.6 6 1.6 -2 1C-10 .6 -15 -3 -15 -8Z" style="fill:#e8604c"/>' +
  '<path d="M14 -9C13 -1.6 6 1.6 -2 1C-7 .7 -11 -1 -13.4 -3.6C-6 -2.6 4 -4 6.6 -12.6C8 -16 12.6 -16.4 15 -13.6C14.6 -12 14.2 -10.6 14 -9Z" style="fill:#fff0d2"/>' +
  '<path d="M15.4 -22.6L25.4 -21.6L15.8 -17.8Z" style="fill:#f6c955"/><path d="M15.6 -18.4L23 -16.6L14.4 -14.8Z" style="fill:#d9963a"/>' +
  '<circle cx="10.4" cy="-21" r="2.6" style="fill:#fff"/><circle cx="11" cy="-21" r="1.5" style="fill:#1a1c22"/><path d="M4 -26.6L1.4 -31.4M7.6 -27.6L6.6 -32.8" style="stroke:#e8604c;stroke-width:1.8;stroke-linecap:round"/>';

const CUCKOO_WING =
  '<path d="M4.6 -12C2 -17 -6 -17.6 -10 -12.6C-14 -8 -18 -6.6 -22 -6.6C-16 -2 -6 -2.4 0 -5.6C3 -7.2 5 -9.4 4.6 -12Z" style="fill:#3bb8b6"/><path d="M-1 -8.6Q-7 -4.6 -14 -5.2M1.4 -11.6Q-4 -8 -10.6 -8.6" style="fill:none;stroke:#1f7f84;stroke-width:1.2;stroke-linecap:round"/>';

// A note of its song, 20 x 24.
const NOTE =
  '<path d="M7.4 18.6V4.4L16.6 1.6V15.6" style="fill:none;stroke:#ffe39a;stroke-width:2.2;stroke-linejoin:round"/><path d="M7.4 4.4L16.6 1.6V5.4L7.4 8.2Z" style="fill:#ffe39a"/><ellipse cx="4.6" cy="19" rx="3.6" ry="2.7" transform="rotate(-18 4.6 19)" style="fill:#ffe39a"/><ellipse cx="13.8" cy="16" rx="3.6" ry="2.7" transform="rotate(-18 13.8 16)" style="fill:#ffe39a"/>';

/** The cuckoo's house about (x, y), `k` times its drawn size, its doors shut. */
const cuckooHouse = (x, y, k) =>
  sprite(
    'clockwork-still',
    x - 54 * k,
    y - 70 * k,
    108 * k,
    128 * k,
    '-54 -70 108 128',
    CUCKOO_HOUSE + DOORS_SHUT
  );

/** The cuckoo coming out of that house on its arm and going in again, the doors standing open behind it. */
const cuckooOut = (x, y, k) =>
  sprite('clockwork-doors', x - 54 * k, y - 70 * k, 108 * k, 128 * k, '-54 -70 108 128', DOORS_OPEN) +
  el(
    'clockwork-cuckoo',
    {
      left: `${fx(x - 54 * k)}px`,
      top: `${fx(y - 70 * k)}px`,
      width: `${fx(108 * k)}px`,
      height: `${fx(128 * k)}px`,
    },
    `<svg viewBox="-54 -70 108 128"><path d="M-2 22L7 26L-2 30L7 34" style="fill:none;stroke:#cbd8da;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round"/><path d="M-14 20H16" style="stroke:#d6a84b;stroke-width:3.4;stroke-linecap:round"/><g transform="translate(0 14) scale(1.5)">${CUCKOO}</g></svg>` +
      `<svg class="clockwork-wing" viewBox="-54 -70 108 128"><g transform="translate(0 14) scale(1.5)">${CUCKOO_WING}</g></svg>`
  );

const SECS = 2.2;

/**
 * Wheels that mesh, each with the one before it: the first at (x, y), and each
 * [its teeth, its metal, which way the next lies (degrees)]. A meshing wheel
 * turns the other way, faster or slower by the count of teeth, and stands a
 * half tooth round so its teeth fall in the other's gaps. Gives them back as
 * { x, y, n: its teeth, tone, rot: how it starts (degrees), rev: whether it
 * turns backwards }. free(x, y, n): whether a wheel has room there. One that has
 * none goes a bit further round the wheel before it, and the train ends at one
 * that has none anywhere.
 */
function train(x, y, pitch, list, free = () => true) {
  const out = [];
  /** Whether a wheel of `n` teeth at (cx, cy) keeps clear of the train's other wheels, but for the last. */
  const clear = (cx, cy, n) =>
    out.slice(0, -1).every((o) => Math.hypot(cx - o.x, cy - o.y) > ((o.n + n) / (Math.PI * 2) + 1.5) * pitch);
  for (const [i, [n, tone]] of list.entries()) {
    const g = { n, tone, x, y, rot: 0, rev: false };
    if (i) {
      const prev = out[i - 1];
      const d = ((prev.n + n) * pitch) / (Math.PI * 2);
      // (as it should lie, or else 6 degrees more or less, 12, and so on)
      const a = Array.from(
        { length: 55 },
        (_, k) => ((list[i - 1][2] + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 6) * Math.PI) / 180
      ).find((b) => {
        const [cx, cy] = [prev.x + Math.cos(b) * d, prev.y + Math.sin(b) * d];
        return clear(cx, cy, n) && free(cx, cy, n);
      });
      if (a === undefined) break;
      const tA = (Math.PI * 2) / prev.n;
      const tB = (Math.PI * 2) / n;
      const rotA = (prev.rot * Math.PI) / 180;
      g.x = prev.x + Math.cos(a) * d;
      g.y = prev.y + Math.sin(a) * d;
      g.rot = ((a + Math.PI - tB * (0.5 - (a - rotA) / tA)) * 180) / Math.PI;
      g.rev = !prev.rev;
    }
    out.push(g);
  }
  return out;
}

/**
 * One of those wheels (`g`: as train() gives it), turning in its place. pitch: from one tooth to
 * the next, the same as for train().
 */
function turning(g, pitch) {
  const R = (g.n * pitch) / (Math.PI * 2) + pitch * 0.6;
  return sprite(
    g.rev ? 'clockwork-spin-rev clockwork-gear' : 'clockwork-spin clockwork-gear',
    g.x - R,
    g.y - R,
    R * 2,
    R * 2,
    `${fx(-R)} ${fx(-R)} ${fx(R * 2)} ${fx(R * 2)}`,
    `<g transform="rotate(${fx(g.rot)})">${gear(g.n, pitch, g.tone)}</g>`,
    { '--d': `${fx(g.n * SECS)}s` }
  );
}

/** A pendulum hung from (x, y), slow and heavy: `len` px down to the middle of its bob, which is about `bob` px out from there to its edge, on a rod `thick` px wide. */
const pendulum = (x, y, len, bob, thick) =>
  sprite(
    'clockwork-pendulum',
    x - bob,
    y,
    bob * 2,
    len + bob,
    `${fx(-bob)} 0 ${fx(bob * 2)} ${fx(len + bob)}`,
    `<path d="M0 0V${fx(len)}" style="stroke:#8b6d2c;stroke-width:${fx(Math.max(2, thick))}"/>` +
      `<circle cy="${fx(len)}" r="${fx(bob * 0.86)}" style="fill:#b8903c;stroke:#8b6d2c;stroke-width:${fx(bob * 0.073)}"/>` +
      `<circle cy="${fx(len)}" r="${fx(bob * 0.6)}" style="fill:none;stroke:#d9bb6c;stroke-opacity:.7;stroke-width:${fx(bob * 0.055)}"/>` +
      `<circle cx="${fx(-bob * 0.26)}" cy="${fx(len - bob * 0.3)}" r="${fx(bob * 0.14)}" style="fill:#f1dc9c;fill-opacity:.55"/>`,
    { '--d': '2.6s' }
  );

/** The escapement of a clock about (ex, ey): the escape wheel, `er` px out to its teeth, let go one tooth at a time by the anchor rocking over it. */
function escapement(ex, ey, er) {
  let h = '';
  const teeth = 15;
  let d = '';
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    const b = a + (Math.PI * 2) / teeth;
    // a tooth leaning forward, like a wave
    d += `${i ? 'L' : 'M'}${fx(Math.cos(a) * er * 0.72)} ${fx(Math.sin(a) * er * 0.72)}L${fx(Math.cos(a + 0.28) * er)} ${fx(Math.sin(a + 0.28) * er)}L${fx(Math.cos(b - 0.06) * er * 0.72)} ${fx(Math.sin(b - 0.06) * er * 0.72)}`;
  }
  h += sprite(
    'clockwork-escape',
    ex - er,
    ey - er,
    er * 2,
    er * 2,
    `${fx(-er)} ${fx(-er)} ${fx(er * 2)} ${fx(er * 2)}`,
    `<path d="${d}Z" style="fill:${STEEL[0]};stroke:${STEEL[2]};stroke-width:${fx(Math.max(0.6, er * 0.02))};stroke-linejoin:round"/>` +
      `<circle r="${fx(er * 0.5)}" style="fill:${PLATE};stroke:${STEEL[2]};stroke-width:${fx(er * 0.03)}"/>` +
      `<path d="M${fx(-er * 0.5)} 0H${fx(er * 0.5)}M0 ${fx(-er * 0.5)}V${fx(er * 0.5)}" style="stroke:${STEEL[0]};stroke-width:${fx(er * 0.09)}"/>` +
      `<circle r="${fx(er * 0.12)}" style="fill:#dfe7ea;stroke:#55656b;stroke-width:${fx(er * 0.02)}"/>`,
    { '--d': `${teeth * 1.3}s` }
  );
  // the anchor, astride the top of the wheel
  const ah = er * 1.3;
  h += sprite(
    'clockwork-anchor',
    ex - er * 1.1,
    ey - er * 1.75,
    er * 2.2,
    ah,
    `${fx(-er * 1.1)} ${fx(-ah * 0.5)} ${fx(er * 2.2)} ${fx(ah)}`,
    `<path d="M${fx(-er * 0.95)} ${fx(ah * 0.42)}L${fx(-er * 0.8)} ${fx(ah * 0.02)}Q0 ${fx(-ah * 0.36)} ${fx(er * 0.8)} ${fx(ah * 0.02)}L${fx(er * 0.95)} ${fx(ah * 0.42)}L${fx(er * 0.68)} ${fx(ah * 0.36)}L${fx(er * 0.6)} ${fx(ah * 0.12)}Q0 ${fx(-ah * 0.12)} ${fx(-er * 0.6)} ${fx(ah * 0.12)}L${fx(-er * 0.68)} ${fx(ah * 0.36)}Z" style="fill:${BRASS[0]};stroke:${BRASS[2]};stroke-width:${fx(Math.max(0.6, er * 0.025))};stroke-linejoin:round"/>` +
      `<circle cy="${fx(-ah * 0.1)}" r="${fx(er * 0.13)}" style="fill:#d2315a;stroke:#9c7526;stroke-width:${fx(er * 0.03)}"/>`,
    { 'transform-origin': `50% ${fx(((ah * 0.4) / ah) * 100)}%`, '--d': '1.3s' }
  );
  return h;
}

/** A balance wheel about (bx, by), `br` px out to its rim, swinging on its hairspring. */
function balance(bx, by, br) {
  let h = '';
  // the spring, coiled at its middle: twelve curves to a turn, each bent
  // towards a point a little outside it
  let spring = `M${fx(br * 0.1)} 0`;
  for (let i = 1; i <= 54; i++) {
    /** A point of the spring, `n` curves along it and `out` times as far from the middle. */
    const at = (n, out) => {
      const a = (n / 12) * Math.PI * 2;
      const rad = br * (0.1 + (n / 54) * 0.42) * out;
      return `${fx(Math.cos(a) * rad)} ${fx(Math.sin(a) * rad)}`;
    };
    spring += `Q${at(i - 0.5, 1 / Math.cos(Math.PI / 12))} ${at(i, 1)}`;
  }
  // the wheel: a rim on three arms
  h += sprite(
    'clockwork-balance',
    bx - br,
    by - br,
    br * 2,
    br * 2,
    `${fx(-br)} ${fx(-br)} ${fx(br * 2)} ${fx(br * 2)}`,
    `<circle r="${fx(br * 0.9)}" style="fill:none;stroke:${BRASS[0]};stroke-width:${fx(br * 0.11)}"/>` +
      `<circle r="${fx(br * 0.955)}" style="fill:none;stroke:${BRASS[2]};stroke-width:${fx(Math.max(0.6, br * 0.012))}"/>` +
      [0, 120, 240]
        .map(
          (a) =>
            `<path transform="rotate(${a})" d="M0 0V${fx(-br * 0.86)}" style="stroke:${BRASS[0]};stroke-width:${fx(br * 0.07)}"/>`
        )
        .join('') +
      [30, 90, 150, 210, 270, 330]
        .map(
          (a) =>
            `<circle transform="rotate(${a})" cy="${fx(-br * 0.9)}" r="${fx(br * 0.05)}" style="fill:${BRASS[1]};stroke:${BRASS[2]};stroke-width:.6"/>`
        )
        .join('') +
      `<circle r="${fx(br * 0.09)}" style="fill:#d2315a;stroke:#9c7526;stroke-width:${fx(br * 0.02)}"/>`,
    { '--d': '1.3s' }
  );
  h += sprite(
    'clockwork-spring',
    bx - br * 0.56,
    by - br * 0.56,
    br * 1.12,
    br * 1.12,
    `${fx(-br * 0.56)} ${fx(-br * 0.56)} ${fx(br * 1.12)} ${fx(br * 1.12)}`,
    `<path d="${spring}" style="fill:none;stroke:#7fa6d9;stroke-width:${fx(Math.max(0.8, br * 0.016))}"/>`,
    { '--d': '1.3s' }
  );
  return h;
}

/** A dial about (dx, dy), `dr` px out to its rim, at a little after ten: the seconds hand ticks round it, the others creep. */
function dial(dx, dy, dr) {
  let h = '';
  let marks = '';
  for (let i = 0; i < 60; i++) {
    const five = i % 5 === 0;
    marks += `<path transform="rotate(${i * 6})" d="M0 ${fx(-dr * 0.8)}V${fx(-dr * (five ? 0.66 : 0.74))}" style="stroke:${five ? BRASS[1] : BRASS[2]};stroke-width:${fx(Math.max(0.8, dr * (five ? 0.03 : 0.014)))}"/>`;
  }
  h += sprite(
    'clockwork-still',
    dx - dr,
    dy - dr,
    dr * 2,
    dr * 2,
    `${fx(-dr)} ${fx(-dr)} ${fx(dr * 2)} ${fx(dr * 2)}`,
    `<circle r="${fx(dr * 0.94)}" style="fill:#16302d;stroke:${BRASS[0]};stroke-width:${fx(dr * 0.09)}"/>` +
      `<circle r="${fx(dr * 0.985)}" style="fill:none;stroke:${BRASS[2]};stroke-width:${fx(Math.max(0.6, dr * 0.014))}"/>` +
      marks
  );
  // one of its hands: `len` of the dial's radius long and `w` of
  // it thick, turning once every `secs` seconds from `from` degrees (`cls` is
  // the kind of turning: smooth, or in ticks). It's drawn at `from` already, so
  // the clock tells a time when nothing moves, too.
  const hand = (cls, len, w, colour, secs, from) =>
    sprite(
      cls,
      dx - dr,
      dy - dr,
      dr * 2,
      dr * 2,
      `${fx(-dr)} ${fx(-dr)} ${fx(dr * 2)} ${fx(dr * 2)}`,
      `<path transform="rotate(${from})" d="M0 ${fx(dr * 0.16)}V${fx(-dr * len)}" style="stroke:${colour};stroke-width:${fx(Math.max(1, dr * w))};stroke-linecap:round"/><circle r="${fx(dr * 0.06)}" style="fill:${colour}"/>`,
      { '--d': `${secs}s` }
    );
  h +=
    hand('clockwork-spin clockwork-hand', 0.4, 0.075, BRASS[1], 9360, 305) +
    hand('clockwork-spin clockwork-hand', 0.6, 0.05, BRASS[1], 780, 60) +
    hand('clockwork-second', 0.72, 0.022, '#e8785a', 78, 210);
  return h;
}

// a gear wheel's metals, by name
const METALS = { brass: BRASS, copper: COPPER, steel: STEEL, bronze: BRONZE };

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
/**
 * A <div> of a scene, as HTML (clockwork.css places it absolutely). `cls`: its classes;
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
const screen = (inner, cls = 'clockwork-full') =>
  `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;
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
    `clockwork-cluster ${cls}`,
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
  own(`<div class="clockwork ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#2a4d48, #1a3431)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'cuckoo-clock', name: { en: 'Cuckoo clock', es: 'Reloj de cuco' }, draw: (s) => cuckooClock(s) },
  { id: 'gear', name: { en: 'Gear', es: 'Engranaje' }, draw: (s) => cogwheel(s) },
  {
    id: 'train',
    name: { en: 'Turning wheels', es: 'Ruedas girando' },
    fills: true,
    wide: true,
    draw: (w, h) => gearTrain(w, h),
  },
  { id: 'pocket-watch', name: { en: 'Pocket watch', es: 'Reloj de bolsillo' }, draw: (s) => pocketWatch(s) },
  { id: 'clock', name: { en: 'Clock', es: 'Reloj' }, draw: (s) => clockFace(s) },
  { id: 'cuckoo', name: { en: 'Cuckoo', es: 'Cuco' }, draw: (s) => cuckooBird(s) },
  {
    id: 'plate',
    name: { en: 'Metal plate', es: 'Placa de metal' },
    fills: true,
    wide: true,
    draw: (w, h) => enginePlate(w, h),
  },
  { id: 'pendulum', name: { en: 'Pendulum', es: 'Péndulo' }, draw: (s) => swingingPendulum(s) },
  { id: 'escapement', name: { en: 'Escape wheel', es: 'Rueda de escape' }, draw: (s) => escapeWheel(s) },
  { id: 'balance', name: { en: 'Balance wheel', es: 'Volante' }, draw: (s) => balanceWheel(s) },
  { id: 'key', name: { en: 'Winding key', es: 'Llave de cuerda' }, draw: (s) => windingKey(s) },
  { id: 'ruby', name: { en: 'Ruby', es: 'Rubí' }, draw: (s) => ruby(s) },
  { id: 'screw', name: { en: 'Screw', es: 'Tornillo' }, draw: (s) => bluedScrew(s) },
];
