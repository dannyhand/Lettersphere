/*! Coral, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A garden of coral in cut paper, sheet behind sheet, pale in the distance and
// bright close by, with sea fans rocking, small fish, a pufferfish, a hermit
// crab on the sand, and light from above. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and coral.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="coral.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, fish } from './coral.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = fish(120, 'teal'); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, branchCoral, seaFan, tubeSponges, brainCoral,
// tableCoral, seaGrass, fish, pufferfish, angelfish, hermitCrab, starfish,
// shell, shoal, bubbles, sunbeams, distantCoral.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(91), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="coral coral-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Coral: a garden of coral in cut paper, sheet behind sheet, pale in the
 * distance and bright close by, with sea fans rocking, small fish, a
 * pufferfish, a hermit crab on the sand, and light from above.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  let h = el('coral-glow', { background: 'linear-gradient(#fffbf7, #fff1e9 40%, #fde0d3 78%, #f9cfbe)' });
  /** Something growing inward from the side of a sheet: way 1 from the left, -1 from the right. */
  const fromSide = ([x, y], way, lean, inner) =>
    `<g transform="translate(${fx(x - way * M * 0.012)} ${fx(y)}) rotate(${way * lean})">${inner}</g>`;

  // ---- far off: pale coral on two sheets, light coming down between them ----
  let art = `<defs>${BEAM}</defs>`;
  {
    const c = '#fce3d8';
    const sheet = valley(r, W, H, W * (wide ? 0.15 : 0.15), M * (wide ? 0.4 : 0.52));
    let things = '';
    sheet.floor.forEach(([x, y], i) => {
      if (i % 3 !== 1) things += branches(r, x, y + M * 0.02, M * between(r, 0.17, 0.27), c, 30);
      else things += `<g transform="translate(${fx(x)} ${fx(y + M * 0.02)})">${fan(r, M * 0.15, c, c)}</g>`;
    });
    sheet.left.forEach(
      (p, i) => i % 2 && (things += fromSide(p, 1, 58, branches(r, 0, 0, M * between(r, 0.1, 0.15), c, 34)))
    );
    sheet.right.forEach(
      (p, i) => i % 2 || (things += fromSide(p, -1, 58, branches(r, 0, 0, M * between(r, 0.1, 0.15), c, 34)))
    );
    art += things + paperSheet(sheet, c, M);
  }
  art += beams(W, H);
  {
    const c = '#f9cdbd';
    const sheet = valley(r, W, H, W * (wide ? 0.085 : 0.085), M * (wide ? 0.25 : 0.33));
    let things = '';
    sheet.floor.forEach(([x, y], i) => {
      if (i % 3 === 0) things += table(x, y + M * 0.03, M * between(r, 0.2, 0.27), mix(c, '#f0a08c', 0.25));
      else things += branches(r, x, y + M * 0.02, M * between(r, 0.15, 0.23), mix(c, '#f0a08c', 0.12), 38);
    });
    sheet.left.forEach(
      (p, i) =>
        i % 2 ||
        (things += fromSide(
          p,
          1,
          55,
          branches(r, 0, 0, M * between(r, 0.1, 0.16), mix(c, '#f0a08c', 0.12), 36)
        ))
    );
    sheet.right.forEach(
      (p, i) =>
        i % 2 &&
        (things += fromSide(
          p,
          -1,
          55,
          branches(r, 0, 0, M * between(r, 0.1, 0.16), mix(c, '#f0a08c', 0.12), 36)
        ))
    );
    art += things + paperSheet(sheet, c, M);
  }
  h += screen(art);

  // ---- fish between the far coral and the garden ----
  /**
   * Fish that swim right across the screen, over and over: `inner`, drawn facing right in a box `w`
   * x `hh` px, with its middle at height `y`. secs: how long it takes; delay: how far into it they
   * already are (seconds); cls: 'left' to go the other way.
   */
  const crossing = (inner, w, hh, y, secs, delay, cls = '') =>
    el(
      'coral-swim',
      {
        top: `${fx(y - hh / 2)}px`,
        width: `${fx(w)}px`,
        height: `${fx(hh)}px`,
        '--from': cls ? `${fx(W)}px` : `${fx(-w)}px`,
        '--to': cls ? `${fx(-w)}px` : `${fx(W)}px`,
        '--d': `${secs}s`,
        '--delay': `${-delay}s`,
        '--rs': fx(delay / secs),
      },
      `<svg viewBox="0 0 ${fx(w)} ${fx(hh)}" ${cls ? 'class="coral-flip"' : ''}>${inner}</svg>`
    );
  let shoal = '';
  for (let i = 0; i < 6; i++)
    shoal += smallFish(
      M * 0.34 * SHOAL[i][0],
      M * 0.14 * SHOAL[i][1],
      M * 0.062 * between(r, 0.85, 1.15),
      ...FISH[i % 3 === 2 ? 1 : 0]
    );
  h += crossing(shoal, M * 0.34, M * 0.14, H * (wide ? 0.56 : 0.68), 46, 15);
  const angels =
    put(angel(['#ffd28a', '#f0705f', '#f7a95a']), M * 0.06, M * 0.08, M * 0.0022) +
    put(angel(['#ffe0a8', '#f28a72', '#f9bd72']), M * 0.165, M * 0.11, M * 0.0017);
  h += crossing(angels, M * 0.22, M * 0.18, H * (wide ? 0.3 : 0.2), 62, 40, 'left');
  h += el(
    'coral-swim',
    {
      top: `${fx(H * (wide ? 0.42 : 0.5))}px`,
      width: `${fx(M * 0.17)}px`,
      height: `${fx(M * 0.115)}px`,
      '--from': `${fx(W)}px`,
      '--to': `${fx(-M * 0.17)}px`,
      '--d': '84s',
      '--delay': `${wide ? -34 : -58}s`,
      '--rs': wide ? 0.4 : 0.69,
    },
    `<div class="coral-bob" style="--d:3.6s"><svg viewBox="-32 -25 72 49">${PUFFER}</svg></div>`
  );

  // ---- the garden close by ----
  const near = valley(r, W, H, W * (wide ? 0.032 : 0.035), M * (wide ? 0.11 : 0.13));
  /** How high the garden's floor is at x. */
  const ground = (x) => {
    const pts = near.floor;
    const f = Math.min(pts.length - 1.001, Math.max(0, (x - pts[0][0]) / (pts[1][0] - pts[0][0]) || 0));
    const i = Math.floor(f);
    return pts[i][1] + (pts[i + 1][1] - pts[i][1]) * (f - i);
  };
  const side = wide ? 1 : 0.92;
  /** One plant of the garden: f of the way across, how deep its foot is in the ground, and what draws it at (x, y). */
  const plant = (f, deep, draw) => {
    const x = W * f;
    return draw(x, ground(x) + M * deep);
  };
  // sea fans and grass rock in the swell, behind the rest
  for (const [f, s, inner, turn, secs] of [
    [wide ? 0.05 : 0.03, 0.34, (S) => fan(r, S, '#fdc7b5', '#e4806d'), 1.8, 6.5],
    [wide ? 0.95 : 0.86, 0.3, (S) => fan(r, S, '#bfe6df', '#45b5a8'), 1.8, 7.5],
    [wide ? 0.6 : 0.56, 0.18, (S) => fan(r, S, '#fdc7b5', '#ea8a77'), 2.2, 5.5],
    [wide ? 0.41 : 0.24, 0.3, (S) => ribbons(r, S, 7, ['#7fd0c4', '#4dbdb0']), 3, 6],
    [wide ? 0.845 : 0.73, 0.24, (S) => ribbons(r, S, 6, ['#7fd0c4', '#4dbdb0']), 3.4, 5.2],
  ]) {
    const S = M * s;
    const x = W * f;
    h += rocker(x, ground(x) + M * 0.02, [S * 1.1, S * 1.25, S * 1.1, S * 0.1], inner(S), {
      turn,
      secs,
      delay: r() * 6,
    });
  }
  let front = '';
  front += plant(wide ? 0.68 : 0.62, 0.02, (x, y) => table(x, y, M * 0.24 * side, '#f7a894'));
  front += plant(wide ? 0.9 : 0.94, 0.025, (x, y) =>
    branches(r, x, y, M * 0.38 * side, '#ee7a63', 36, '#ffb8a4')
  );
  front += plant(0.13, 0.025, (x, y) => branches(r, x, y, M * 0.46 * side, '#e8604f', 34, '#ff9a86'));
  front += plant(wide ? 0.8 : 0.79, 0.015, (x, y) => brain(x, y, M * 0.17, '#f9c08f', '#dd8a4e'));
  front += plant(wide ? 0.735 : 0.67, 0.02, (x, y) => tubes(r, x, y, M * 0.15 * side, '#59c3b8', '#1f8d83'));
  front += plant(wide ? 0.215 : 0.3, 0.02, (x, y) => tubes(r, x, y, M * 0.2 * side, '#f2ae5e', '#c9762f'));
  front += plant(wide ? 0.3 : 0.45, 0.012, (x, y) => brain(x, y, M * 0.2, '#f9b8a5', '#e07a68'));
  // small ones growing out of the sides, down to the tops of the big ones
  near.left.forEach((p, i) => {
    if (!(i % 2) || i > near.left.length - 2) return;
    const small = branches(r, 0, 0, M * between(r, 0.09, 0.13), '#ee7a63', 34, '#ffb8a4');
    if (p[1] < ground(0) - M * 0.5 * side) front += fromSide(p, 1, 48, small);
  });
  // (and the same down the other side)
  near.right.forEach((p, i) => {
    if (i % 2 || i > near.right.length - 2) return;
    const small = branches(r, 0, 0, M * between(r, 0.09, 0.13), '#e8604f', 34, '#ff9a86');
    if (p[1] < ground(W) - M * 0.42 * side) front += fromSide(p, -1, 48, small);
  });
  front += paperSheet(near, '#f2a08d', M);
  // the sand: ripples, specks and pebbles, a starfish and shells
  let ripples = '';
  let specks = '';
  let pebbles = '';
  for (let i = 0; i < (W / M) * 26; i++) {
    const x = W * r();
    const y = ground(x) + (H - ground(x)) * between(r, 0.25, 1);
    const q = M * between(r, 0.02, 0.05);
    if (i % 2) ripples += `M${fx(x)} ${fx(y)}q${fx(q)} ${fx(-q * 0.24)} ${fx(q * 2)} 0`;
    else specks += oval(x, y, M * 0.0035, M * 0.002);
    if (i % 9 === 0) pebbles += oval(x, y, M * between(r, 0.008, 0.014), M * 0.007);
  }
  front += `<path d="${ripples}" style="fill:none;stroke:#e08672;stroke-width:${fx(M * 0.005)};stroke-linecap:round"/><path d="${specks}" style="fill:#fbd3c5"/><path d="${pebbles}" style="fill:#d97a67"/>`;
  /** A small thing lying on the sand: f across, t of the way down it, its size and turn. */
  const lying = (what, f, t, s, turn) => {
    const [x, y] = [W * f, ground(W * f) + (H - ground(W * f)) * t];
    return `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${turn}) scale(${fx(M * s)})">${what}</g>`;
  };
  front +=
    lying(STARFISH, wide ? 0.36 : 0.2, 0.42, 0.0021, 14) +
    lying(SCALLOP, wide ? 0.55 : 0.83, 0.5, 0.0019, -22) +
    lying(SCALLOP, wide ? 0.14 : 0.06, 0.6, 0.0014, 30) +
    lying(STARFISH, wide ? 0.87 : 0.93, 0.62, 0.0015, 40);
  h += screen(front);
  // a hermit crab on its way across the sand, in front of all the corals
  const crab = M * (wide ? 0.075 : 0.1);
  h += sprite(
    'coral-crawl',
    W * (wide ? 0.6 : 0.62),
    ground(W * 0.5) + (H - ground(W * 0.5)) * 0.64 - crab * 0.72,
    crab,
    crab * 0.8,
    '-28 -41 60 48',
    `<ellipse cx="2" cy="2" rx="22" ry="3" style="fill:#8a3a35;fill-opacity:.25"/>${HERMIT}`,
    {
      '--far': `${fx(-W * (wide ? 0.16 : 0.24))}px`,
      '--d': '58s',
    }
  );
  layout.coral = { x: W * 0.5, y: H * (wide ? 0.42 : 0.4) };

  // bubbles
  for (let i = 0; i < 7; i++) {
    const s = M * between(r, 0.012, 0.03);
    h += el('coral-bubble', {
      left: `${fx(W * (i % 2 ? between(r, 0.02, 0.3) : between(r, 0.7, 0.98)))}px`,
      top: `${fx(H - M * between(r, 0.1, 0.3))}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--dx': `${fx(M * between(r, -0.05, 0.05))}px`,
      '--up': `${fx(-H * between(r, 0.6, 0.85))}px`,
      '--d': `${fx(between(r, 12, 20))}s`,
      '--delay': `${fx(-r() * 20)}s`,
      '--rs': fx(r()),
    });
  }
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. A rush of bubbles
 * from the garden, shoals of fish darting across, and a pufferfish that swims
 * in and blows itself up like a ball.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.coral-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 3);
  const layer = document.createElement('div');
  layer.className = 'coral-win';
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

/** Win: a rush of bubbles from the garden, shoals of fish darting across, and the pufferfish blows itself up. */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  let h = '';
  const pale =
    'radial-gradient(closest-side, rgba(255,255,255,.55) 70%, rgba(239,93,79,.75) 78%, rgba(239,93,79,.75) 92%, transparent)';
  const teal =
    'radial-gradient(closest-side, rgba(255,255,255,.55) 70%, rgba(47,181,168,.8) 78%, rgba(47,181,168,.8) 92%, transparent)';
  for (let i = 0; i < 9; i++) {
    const bits = [];
    for (let k = 0; k < 11; k++)
      bits.push([
        M * between(r, -0.13, 0.13),
        M * between(r, -0.2, 0.2),
        M * between(r, 0.016, 0.05),
        r() < 0.7 ? pale : teal,
      ]);
    h += cluster('coral-gush', W * (0.06 + (i / 8) * 0.88), H + M * 0.1, bits, {
      '--up': `${fx(-H * between(r, 0.7, 1.05))}px`,
      '--d': `${fx(between(r, 2.1, 2.8))}s`,
      '--t': `${fx(((i * 4) % 9) * 0.14)}s`,
    });
  }
  for (let i = 0; i < 5; i++) {
    const back = i % 2 === 1;
    const w = M * 0.5;
    const hh = M * 0.16;
    let f = '';
    for (const [x, y] of SHOAL) f += smallFish(w * x, hh * y, M * 0.07, ...pick(r, FISH));
    h += el(
      'coral-dash',
      {
        top: `${fx(H * (0.12 + i * 0.17))}px`,
        width: `${fx(w)}px`,
        height: `${fx(hh)}px`,
        '--from': back ? `${fx(W + 10)}px` : `${fx(-w - 10)}px`,
        '--to': back ? `${fx(-w - 10)}px` : `${fx(W + 10)}px`,
        '--d': `${fx(between(r, 1.7, 2.3))}s`,
        '--t': `${fx(0.35 + i * 0.32)}s`,
      },
      `<svg viewBox="0 0 ${fx(w)} ${fx(hh)}" ${back ? 'class="coral-flip"' : ''}>${f}</svg>`
    );
  }
  // in it swims, up it blows (pop!), and down it goes again
  const s = M * 0.42;
  const { x, y } = layout.coral;
  h += el(
    'coral-visit',
    {
      left: `${fx(x - s / 2)}px`,
      top: `${fx(y - s / 2)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--from': `${fx(W - x + s)}px`,
      '--to': `${fx(-x - s)}px`,
    },
    `<div class="coral-calm"><svg viewBox="-44 -44 88 88">${PUFFER}</svg></div><div class="coral-puffed"><svg viewBox="-44 -44 88 88">${PUFFED}</svg></div>`
  );
  return h;
}

// ---------------- one thing at a time ----------------

/** A branching coral, `size` px tall. light: the colour where light falls on it. Another `seed` grows it another way. */
export function branchCoral(size, colour = '#e8604f', light = '#ff9a86', seed = 6) {
  /** A place so many hundredths of the way across and down. */
  const at = (x, y) => `${fx((size * x) / 100)} ${fx((size * y) / 100)}`;
  // (its foot spreads out to stand on; in the scene, the ground hides it)
  const foot = `<path d="M${at(34, 98)}Q${at(45, 96)} ${at(46.4, 76)}H${fx(size * 0.536)}Q${at(55, 96)} ${at(66, 98)}Z" style="fill:${colour}"/>`;
  return box(
    size,
    size,
    screen(foot + branches(seeded(seed), size / 2, size * 0.92, size * 0.99, colour, 34, light))
  );
}

/** A sea fan, `size` px across, rocking in the swell. colour: 'pink' or 'teal'. */
export const seaFan = (size, colour = 'pink', seed = 2) =>
  box(
    size,
    size,
    rocker(
      size / 2,
      size * 0.77,
      [size * 0.56, size * 0.62, size * 0.56, size * 0.05],
      fan(seeded(seed), size * 0.5, ...FANS[colour]),
      {
        turn: 1.8,
        secs: 6.5,
      }
    )
  );

/** A clump of tube sponges, `size` px tall. colour: 'gold' or 'teal'. */
export const tubeSponges = (size, colour = 'gold', seed = 3) =>
  box(size, size, screen(tubes(seeded(seed), size / 2, size * 0.94, size * 0.8, ...SPONGES[colour])));

/** A brain coral, `size` px across. colour: 'pink' or 'gold'. */
export const brainCoral = (size, colour = 'pink') =>
  box(size, size, screen(brain(size / 2, size * 0.74, size * 0.92, ...BRAINS[colour])));

/** A table coral, `size` px across. */
export const tableCoral = (size, colour = '#f7a894') =>
  box(size, size, screen(table(size / 2, size * 0.7, size * 0.94, colour)));

/** Sea grass, `size` px tall, waving in the swell. */
export const seaGrass = (size, seed = 4) =>
  box(
    size,
    size,
    rocker(
      size / 2,
      size * 0.97,
      [size * 0.45, size * 0.96, size * 0.45, size * 0.03],
      ribbons(seeded(seed), size * 0.92, 9, ['#7fd0c4', '#4dbdb0']),
      {
        turn: 3,
        secs: 6,
      }
    )
  );

/** A small fish, `size` px long, bobbing in the water. colour: 'red', 'teal' or 'orange'; way: 1 to swim right, -1 left. */
export const fish = (size, colour = 'red', way = 1) =>
  box(
    size,
    size,
    `<div class="coral-bob" style="--d:2.6s"><svg viewBox="-11 -11 22 22"><g transform="scale(${way} 1)">${smallFish(0.7, 0, 19, ...FISH[['red', 'teal', 'orange'].indexOf(colour)])}</g></svg></div>`
  );

/** A pufferfish, `size` px across: every few seconds it blows itself up like a ball. */
export const pufferfish = (size) =>
  box(
    size,
    size,
    `<div class="coral-bob" style="--d:3.6s"><div class="coral-slim"><svg viewBox="-37 -39 78 78">${PUFFER}</svg></div><div class="coral-blown"><svg viewBox="-47 -47 94 94">${PUFFED}</svg></div></div>`
  );

/** Two angelfish side by side, in a square of `size` px. */
export const angelfish = (size) =>
  box(
    size,
    size,
    `<div class="coral-bob" style="--d:4.2s"><svg viewBox="-56 -56 112 112">${put(angel(['#ffd28a', '#f0705f', '#f7a95a']), 15, -8, 1.15)}${put(angel(['#ffe0a8', '#f28a72', '#f9bd72']), -24, 17, 0.85)}</svg></div>`
  );

/** A hermit crab, `size` px across, walking to and fro on a patch of sand. */
export const hermitCrab = (size) =>
  box(
    size,
    size,
    screen(
      `<path d="${oval(size * 0.5, size * 0.72, size * 0.48, size * 0.1)}" style="fill:#f2a08d"/><path d="M${fx(size * 0.16)} ${fx(size * 0.74)}q${fx(size * 0.08)} ${fx(-size * 0.02)} ${fx(size * 0.16)} 0M${fx(size * 0.6)} ${fx(size * 0.77)}q${fx(size * 0.08)} ${fx(-size * 0.02)} ${fx(size * 0.16)} 0" style="fill:none;stroke:#e08672;stroke-width:${fx(size * 0.01)}"/>`
    ) +
      sprite('coral-crawl', size * 0.36, size * 0.29, size * 0.56, size * 0.448, '-28 -41 60 48', HERMIT, {
        '--far': `${fx(-size * 0.3)}px`,
        '--d': '16s',
      })
  );

/** A starfish, `size` px across. */
export const starfish = (size) => box(size, size, `<svg viewBox="-20 -20 40 40">${STARFISH}</svg>`);

/** A scallop shell on a patch of sand, `size` px across. */
export const shell = (size) =>
  box(
    size,
    size,
    `<svg viewBox="-24 -21 48 48"><circle cx="0" cy="3" r="23.500" style="fill:#f2a08d"/>${SCALLOP}</svg>`
  );

/** Fish swimming both ways through a box of `w` x `h` px. */
export function shoal(w, h, seed = 7) {
  const r = seeded(seed);
  const M = Math.min(h, w * 0.6); // (what the sizes are parts of)
  const L = M * 0.24; // (a fish's length)
  const rows = Math.max(1, Math.round(h / (M * 1.1))); // (a tall box has more than one shoal)
  /** n fish across at height y, in a box wide x tall px; way -1: to the left. */
  const across = (n, wide, y, tall, long, way, secs, delay) => {
    let f = '';
    for (let i = 0; i < n; i++) {
      const [fx0, fy0] = n > 2 ? SHOAL[i] : [0.27 + i * 0.5, 0.35 + i * 0.3];
      f += smallFish(
        wide * fx0,
        tall * fy0,
        long * between(r, 0.85, 1.15),
        ...FISH[i % 3 === 2 ? 1 : way > 0 ? 0 : 2]
      );
    }
    return el(
      'coral-swim',
      {
        top: `${fx(y - tall / 2)}px`,
        width: `${fx(wide)}px`,
        height: `${fx(tall)}px`,
        '--from': `${fx(way > 0 ? -wide : w)}px`,
        '--to': `${fx(way > 0 ? w : -wide)}px`,
        '--d': `${secs}s`,
        '--delay': `${-delay}s`,
        '--rs': fx(delay / secs),
      },
      `<svg viewBox="0 0 ${fx(wide)} ${fx(tall)}" ${way > 0 ? '' : 'class="coral-flip"'}>${f}</svg>`
    );
  };
  let out = '';
  for (let i = 0; i < rows; i++) {
    const [y, tall] = [(h * i) / rows, h / rows];
    out +=
      across(6, M * 1.5, y + tall * 0.36, M * 0.6, L, 1, 13 + i * 2, 5 + i * 3) +
      across(2, M * 0.75, y + tall * 0.8, M * 0.36, L * 1.1, -1, 16 + i, 6 + i * 5);
  }
  return box(w, h, out, 'coral-cut');
}

/** Bubbles rising through a box of `w` x `h` px. */
export function bubbles(w, h, seed = 4) {
  const r = seeded(seed);
  const M = Math.min(w, h);
  let out = '';
  const n = Math.round(6 + (4 * Math.max(w, h)) / M);
  for (let i = 0; i < n; i++) {
    const s = M * between(r, 0.05, 0.15);
    out += el('coral-bubble', {
      left: `${fx(w * (0.04 + ((i * 0.618) % 1) * 0.88))}px`,
      top: `${fx(h)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--dx': `${fx(M * between(r, -0.12, 0.12))}px`,
      '--up': `${fx(-h * between(r, 1.05, 1.2))}px`,
      '--d': `${fx(between(r, 5, 9))}s`,
      '--delay': `${fx(-r() * 9)}s`,
      '--rs': fx(r()),
    });
  }
  return box(w, h, out, 'coral-cut');
}

/** Light coming down through the water, filling a box of `w` x `h` px. */
export const sunbeams = (w, h) =>
  box(w, h, el('coral-deep', { inset: '0' }) + screen(`<defs>${BEAM}</defs>${beams(w, h)}`), 'coral-cut');

/** Coral a long way off: two pale sheets of it, filling a box of `w` x `h` px. */
export function distantCoral(w, h, seed = 21) {
  const r = seeded(seed);
  const M = Math.min(h * 1.3, w);
  let art = '';
  for (const [colour, floor, sizes, spread] of [
    ['#fbdccf', 0.36, [0.2, 0.32], 30],
    ['#f7c4b2', 0.2, [0.17, 0.27], 38],
  ]) {
    const sheet = valley(r, w, h, 0, M * floor);
    sheet.floor.forEach(([x, y], i) => {
      if (i % 4 === 2) art += table(x, y + M * 0.03, M * 0.24, mix(colour, '#f0a08c', 0.2));
      else art += branches(r, x, y + M * 0.03, M * between(r, ...sizes), mix(colour, '#f0a08c', 0.1), spread);
    });
    art += paperSheet(sheet, colour, M);
  }
  return box(w, h, screen(art), 'coral-cut');
}

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

/** A closed outline that runs smoothly past these points ([x, y] each). */
function around(pts) {
  /** The point halfway between two, as path data. */
  const mid = (a, b) => `${fx((a[0] + b[0]) / 2)} ${fx((a[1] + b[1]) / 2)}`;
  const last = pts[pts.length - 1];
  return `M${mid(last, pts[0])}${pts.map((p, i) => `Q${fx(p[0])} ${fx(p[1])} ${mid(p, pts[(i + 1) % pts.length])}`).join('')}Z`;
}

/**
 * A branching coral growing up from (x, y), `size` tall, as rounded strokes:
 * one path for each thickness. light: the colour where light falls on it, and
 * of the polyps at its tips (none for one that's far off). spread: how many
 * degrees to either side its branches fan out.
 */
function branches(r, x, y, size, colour, spread = 34, light = '') {
  const DEPTH = 5;
  const paths = Array(DEPTH).fill('');
  let tips = '';
  // a branch from (px, py), `len` long at angle a, and the two or three that fork from its end (depth: forks so far)
  const grow = (px, py, a, len, depth) => {
    const [mx, my] = go(px, py, a + between(r, -14, 14), len * 0.5);
    const [ex, ey] = go(px, py, a, len);
    paths[depth] += `M${fx(px)} ${fx(py)}Q${fx(mx)} ${fx(my)} ${fx(ex)} ${fx(ey)}`;
    if (depth + 1 >= DEPTH) {
      tips += ring(ex, ey, size * 0.012);
      return;
    }
    const arms = depth === 0 ? 3 : r() < 0.35 ? 3 : 2;
    for (let i = 0; i < arms; i++) {
      const out = (i / (arms - 1) - 0.5) * 2 * spread + between(r, -9, 9);
      grow(ex, ey, a * 0.75 + out, len * between(r, 0.62, 0.82), depth + 1);
    }
  };
  grow(x, y, 0, size * 0.27, 0);
  /** All the branches in one colour, `k` times as thick as they are. */
  const branches = (c, k) =>
    paths
      .map(
        (d, i) =>
          `<path d="${d}" style="fill:none;stroke:${c};stroke-width:${fx(size * (0.085 - i * 0.012) * k)};stroke-linecap:round;stroke-linejoin:round"/>`
      )
      .join('');
  if (!light) return branches(colour, 1);
  return (
    branches(colour, 1) +
    `<g transform="translate(${fx(-size * 0.011)} ${fx(-size * 0.004)})">${branches(mix(colour, light, 0.75), 0.26)}</g><path d="${tips}" style="fill:${light}"/>`
  );
}

/**
 * A sea fan growing up from (0, 0), `size` tall: ribs that fork again and again on their way to the
 * edge, none of them crossing another, with fine threads between them, and a lobe round the tips.
 */
function fan(r, size, face, rib) {
  const RIBS = 11; // (as many as there are lobes)
  const foot = -size * 0.1; // where the ribs come out of the stalk
  const wide = 82; // how many degrees the fan reaches to either side
  const long = Array.from({ length: RIBS }, () => between(r, 0.9, 1)); // how long each lobe is
  /** The angle that's f of the way across the fan (0 to 1). */
  const angle = (f) => (f - 0.5) * 2 * wide;
  /** The point f of the way across the fan and k of the way out to its edge; `more` px further. */
  const at = (f, k, more = 0) => {
    const a = angle(f);
    const lobe = Math.min(RIBS - 1, Math.max(0, f * RIBS - 0.5));
    const i = Math.min(RIBS - 2, Math.floor(lobe));
    const reach = long[i] + (long[i + 1] - long[i]) * (lobe - i);
    return go(0, foot, a, size * (0.66 + 0.24 * Math.cos((a * Math.PI) / 180)) * reach * k + more);
  };
  const [thick, middling, fine] = [[], [], []]; // the ribs, by how thick they are
  let threads = '';
  /** A rib from [across, out] to [across, out]: it sets off straight outwards, and arrives so too. */
  const reachOut = ([f0, k0], [f1, k1]) => {
    const [p, q, s, t] = [
      at(f0, k0),
      at(f0, k0 + (k1 - k0) * 0.5),
      at(f1, k0 + (k1 - k0) * 0.45),
      at(f1, k1),
    ];
    return `M${p.map(fx).join(' ')}C${[q, s, t].map((c) => c.map(fx).join(' ')).join(' ')}`;
  };
  for (let i = 0; i < RIBS; i++) {
    const f = (i + 0.5) / RIBS;
    const half = 0.25 / RIBS; // how far to either side its forks go
    // the ribs next to each other share a stem, but for the one in the middle
    const stem = i === 5 ? 0.5 : (i < 5 ? Math.floor(i / 2) * 2 + 1 : Math.ceil(i / 2) * 2) / RIBS;
    const fork = 0.3 + 0.04 * (i % 3);
    if (i === 5 || i % 2 === (i < 5 ? 0 : 1))
      thick.push(reachOut([0.5 + (stem - 0.5) * 0.45, 0.02], [stem, 0.2]));
    thick.push(reachOut([stem, 0.2], [f, fork]));
    for (const side of [-1, 1]) {
      const g = f + side * half;
      const next = fork + 0.24 + (side > 0 ? 0.05 : 0);
      middling.push(reachOut([f, fork], [g, next]));
      for (const turn of [-1, 1]) {
        const tip = g + (turn * half) / 2;
        fine.push([g, next, tip]);
      }
    }
  }
  /** Where the fine rib [from, where it begins, its tip] is, k of the way out. */
  const along = ([g, begin, tip], k) => {
    const t = (k - begin) / (0.95 - begin);
    return at(g + (tip - g) * t * t * (3 - 2 * t), k);
  };
  // threads from each fine rib to the next, a little further out each time
  fine.forEach((one, i) => {
    const next = fine[i + 1];
    if (!next) return;
    for (let k = Math.max(one[1], next[1]) + 0.05 + (i % 2) * 0.04; k < 0.9; k += 0.085)
      threads += `M${along(one, k).map(fx).join(' ')}L${along(next, k + 0.015)
        .map(fx)
        .join(' ')}`;
  });
  // the edge of the fan: a lobe for each rib
  let edge = `M0 0L${at(0, 0.3).map(fx).join(' ')}L${at(0, 0.9).map(fx).join(' ')}`;
  for (let i = 0; i < RIBS; i++)
    edge += `Q${at((i + 0.5) / RIBS, 1.12)
      .map(fx)
      .join(' ')} ${at((i + 1) / RIBS, 0.98)
      .map(fx)
      .join(' ')}`;
  edge += `L${at(1, 0.3).map(fx).join(' ')}Z`;
  /** The fan's shape, k of its size, for the darker part in its middle. */
  const heart = (k) => `M0 0${around(long.map((_, i) => at((i + 0.5) / RIBS, k)))}`;
  /** Ribs, `w` times the fan's size thick. */
  const drawn = (list, w) =>
    `<path d="${list.join('')}" style="fill:none;stroke:${rib};stroke-width:${fx(Math.max(0.7, size * w))};stroke-linecap:round"/>`;
  return (
    `<path d="${edge}" style="fill:${face}"/><path d="${heart(0.62)}" style="fill:${mix(face, rib, 0.22)}"/>` +
    `<path d="${threads}" style="fill:none;stroke:${rib};stroke-opacity:.45;stroke-width:${fx(Math.max(0.5, size * 0.005))}"/>` +
    drawn(
      fine.map(([g, begin, tip]) => reachOut([g, begin], [tip, 0.95])),
      0.0085
    ) +
    drawn(middling, 0.014) +
    drawn(thick, 0.022) +
    `<path d="M0 ${fx(size * 0.03)}V${fx(-size * 0.12)}" style="stroke:${rib};stroke-width:${fx(size * 0.05)};stroke-linecap:round"/>`
  );
}

/**
 * A clump of tube sponges standing on (x, y), the tallest `size` tall, lit from the left. side,
 * mouth: the colours of their outside, and of the hollow at the top.
 */
function tubes(r, x, y, size, side, mouth) {
  const [lit, dim] = [mix(side, '#ffffff', 0.38), mix(side, mouth, 0.38)];
  let h = '';
  for (const [dx, k] of [
    [-0.2, 0.62],
    [0.22, 0.74],
    [0, 1],
    [-0.36, 0.4],
    [0.4, 0.46],
  ]) {
    const w = size * 0.18;
    const top = y - size * k * between(r, 0.92, 1.05);
    const [x0, x1] = [x + size * dx * 0.7, x + size * dx * 1.25]; // (its foot and its mouth)
    const my = (y + top) / 2;
    /**
     * A line up the tube, f of the way across it (-0.5 to 0.5), a little narrower at its foot.
     * from: 'M' to begin with it, 'L' to go on from another line.
     */
    const up = (f, from = 'M') =>
      `${from}${fx(x0 + w * f * 0.8)} ${fx(y)}Q${fx((x0 + x1) / 2 + w * f * 1.1)} ${fx(my)} ${fx(x1 + w * f)} ${fx(top)}`;
    /** The same line back down, closing the shape. */
    const down = (f) =>
      `L${fx(x1 + w * f)} ${fx(top)}Q${fx((x0 + x1) / 2 + w * f * 1.1)} ${fx(my)} ${fx(x0 + w * f * 0.8)} ${fx(y)}Z`;
    let pores = '';
    for (let i = 0; i < 6; i++) {
      const t = between(r, 0.12, 0.88);
      pores += ring(
        x0 + (x1 - x0) * t + w * between(r, -0.3, 0.12),
        y + (top - y) * t,
        w * between(r, 0.03, 0.06)
      );
    }
    h +=
      `<path d="${up(-0.5)}${down(0.5)}" style="fill:${side}"/><path d="${up(0.14)}${down(0.5)}" style="fill:${dim}"/><path d="${up(-0.34)}" style="fill:none;stroke:${lit};stroke-width:${fx(w * 0.13)};stroke-linecap:round"/><path d="${pores}" style="fill:${dim}"/>` +
      `<ellipse cx="${fx(x1)}" cy="${fx(top)}" rx="${fx(w * 0.6)}" ry="${fx(w * 0.27)}" style="fill:${lit}"/><ellipse cx="${fx(x1)}" cy="${fx(top + w * 0.02)}" rx="${fx(w * 0.4)}" ry="${fx(w * 0.16)}" style="fill:${mouth}"/>`;
  }
  return h;
}

/** A round brain coral sitting on (x, y), `size` across, with its winding furrows. */
function brain(x, y, size, fill, line) {
  const R = size / 2;
  let d = '';
  for (let i = 1; i <= 5; i++) {
    const pts = [];
    const n = 6 + i * 7;
    for (let k = 0; k <= n; k++) {
      const a = Math.PI * (1 - k / n);
      const q = R * (i / 5.5 + (k % 2 ? 0.075 : -0.075));
      pts.push([x + Math.cos(a) * q, y - Math.sin(a) * q * 0.94]);
    }
    d += lumps(pts);
  }
  const id = `coral-brain${Math.round(x)}`;
  return (
    `<clipPath id="${id}"><path d="M${fx(x - R)} ${fx(y)}A${fx(R)} ${fx(R * 0.94)} 0 0 1 ${fx(x + R)} ${fx(y)}Z"/></clipPath>` +
    `<g clip-path="url(#${id})"><rect x="${fx(x - R)}" y="${fx(y - R)}" width="${fx(size)}" height="${fx(R)}" style="fill:${mix(fill, line, 0.5)}"/><ellipse cx="${fx(x - R * 0.16)}" cy="${fx(y - R * 0.12)}" rx="${fx(R * 0.94)}" ry="${fx(R * 0.92)}" style="fill:${fill}"/><ellipse cx="${fx(x - R * 0.34)}" cy="${fx(y - R * 0.52)}" rx="${fx(R * 0.46)}" ry="${fx(R * 0.32)}" style="fill:#fff;fill-opacity:.28"/><path d="${d}" style="fill:none;stroke:${line};stroke-width:${fx(size * 0.024)};stroke-linecap:round;stroke-linejoin:round"/></g>`
  );
}

/** A table coral on its stalk at (x, y), `w` across. */
function table(x, y, w, colour) {
  const [dark, light] = [mix(colour, '#d4644f', 0.42), mix(colour, '#ffffff', 0.36)];
  let polyps = '';
  for (let i = 0; i < 15; i++)
    polyps += oval(
      x + w * (((i * 0.618) % 1) - 0.5) * 0.86,
      y - w * (0.375 + (((i * 7) % 5) / 5 - 0.4) * 0.05),
      w * 0.012,
      w * 0.006
    );
  /** A point of it, in parts of its width. */
  const p = (a, b) => `${fx(x + w * a)} ${fx(y + w * b)}`;
  return (
    `<path d="M${p(-0.07, 0)}Q${p(-0.03, -0.18)} ${p(-0.15, -0.31)}H${fx(x + w * 0.15)}Q${p(0.04, -0.18)} ${p(0.08, 0)}Z" style="fill:${dark}"/>` +
    `<path d="M${p(-0.5, -0.37)}Q${p(-0.4, -0.3)} ${p(0, -0.27)}Q${p(0.4, -0.3)} ${p(0.5, -0.37)}Z" style="fill:${mix(colour, dark, 0.6)}"/>` +
    `<path d="${oval(x, y - w * 0.37, w * 0.5, w * 0.055)}" style="fill:${colour}"/><path d="${oval(x - w * 0.03, y - w * 0.38, w * 0.4, w * 0.034)}" style="fill:${light}"/><path d="${polyps}" style="fill:${dark}"/>`
  );
}

/** Ribbons of sea grass growing up from (0, 0), the longest about `size` tall. */
function ribbons(r, size, n, [light, dark]) {
  let [a, b] = ['', ''];
  for (let i = 0; i < n; i++) {
    const x = size * 0.34 * (i / (n - 1) - 0.5) + size * between(r, -0.02, 0.02);
    const tall = size * between(r, 0.55, 1);
    const bend = size * between(r, -0.16, 0.16);
    const w = size * between(r, 0.024, 0.036);
    const blade = `M${fx(x - w)} 0C${fx(x - w - bend * 0.4)} ${fx(-tall * 0.4)} ${fx(x + bend - w)} ${fx(-tall * 0.6)} ${fx(x + bend * 0.7)} ${fx(-tall)}C${fx(x + bend + w)} ${fx(-tall * 0.6)} ${fx(x + w - bend * 0.4)} ${fx(-tall * 0.4)} ${fx(x + w)} 0Z`;
    if (i % 2) a += blade;
    else b += blade;
  }
  return `<path d="${b}" style="fill:${dark}"/><path d="${a}" style="fill:${light}"/>`;
}

/** A starfish lying about (0, 0), 30 across. */
const STARFISH = (() => {
  const pts = [];
  let dots = '';
  for (let i = 0; i < 10; i++) pts.push(go(0, 0, i * 36, i % 2 ? 5 : 19));
  for (let i = 0; i < 5; i++)
    for (const d of [3.5, 6.5, 9.2]) dots += ring(...go(0, 0, i * 72, d), 0.95 - d * 0.04);
  return `<path d="${around(pts)}" transform="translate(1 1.8)" style="fill:#8a3a35;fill-opacity:.25"/><path d="${around(pts)}" style="fill:#f59a4c"/><path d="${dots}" style="fill:#ffd9a6"/>`;
})();

/** A scallop shell lying about (0, 0), 26 across, its hinge down. */
const SCALLOP = (() => {
  let ribs = '';
  let edge = 'M-3 9';
  for (let i = 0; i <= 6; i++) {
    const [x, y] = go(0, 9, -78 + i * 26, 18);
    edge += i
      ? `Q${go(0, 9, -91 + i * 26, 20.5)
          .map(fx)
          .join(' ')} ${fx(x)} ${fx(y)}`
      : `L${fx(x)} ${fx(y)}`;
    if (i && i < 6)
      ribs += `M0 8L${go(0, 9, -78 + i * 26, 16)
        .map(fx)
        .join(' ')}`;
  }
  return `<path d="${edge}L3 9L5 12H-5Z" transform="translate(1 1.6)" style="fill:#8a3a35;fill-opacity:.25"/><path d="${edge}L3 9L5 12H-5Z" style="fill:#fff3e6"/><path d="${ribs}" style="stroke:#f0a58c;stroke-width:1.300;stroke-linecap:round"/>`;
})();

/** A hermit crab in a teal shell, facing left, its feet at y = 0: about 50 x 40. */
const HERMIT =
  '<path d="M-6-3L-15-1M-2-2L-9 1.500M4-2L0 1.500M12-2L11 1.500" style="fill:none;stroke:#d9583f;stroke-width:2.600;stroke-linecap:round"/>' +
  '<path d="M-4-4C-10-22 2-37 17-33C29-29 30-13 21-5C15 0 2 0-4-4Z" style="fill:#4dbdb0"/><path d="M5-1.500C14-6 20-15 18-33C29-29 30-13 21-5C17-1.500 11-.8 5-1.500Z" style="fill:#2f9d92"/><path d="M-3-14C5-11 12-17 13-33M1-3C10-6 17-14 20-31" style="fill:none;stroke:#bfe6df;stroke-width:2;stroke-linecap:round"/><path d="M17-33C20-38 24-39 27-37C25-35 24-33 24-30Z" style="fill:#2f9d92"/>' +
  '<path d="M-3-3C-7-13-16-15-20-9C-22-4-15-1-3-3Z" style="fill:#f0705f"/><path d="M-13-12L-15-20M-9-12.500L-9-20.500" style="stroke:#f0705f;stroke-width:1.800;stroke-linecap:round"/><circle cx="-15.300" cy="-21" r="2.500" style="fill:#fff"/><circle cx="-9" cy="-21.500" r="2.500" style="fill:#fff"/><circle cx="-15.900" cy="-21" r="1.300" style="fill:#3a1f17"/><circle cx="-9.600" cy="-21.500" r="1.300" style="fill:#3a1f17"/>' +
  '<path d="M-17-5C-24-9-27-5-25-1L-21-3.500L-22 1C-17 2-14-1-15-4Z" style="fill:#f7a08f"/><path d="M-17-6.500q2 1.600 4 .4" style="fill:none;stroke:#8f3527;stroke-width:1;stroke-linecap:round"/>';

/** What a pufferfish's face is: a big eye, a small mouth, a cheek. It faces left, about (0, 0). */
const PUFFER_FACE =
  '<circle cx="-13" cy="-6" r="6" style="fill:#fff"/><circle cx="-14.500" cy="-6" r="3.500" style="fill:#3a1f17"/><circle cx="-15.700" cy="-7.300" r="1.200" style="fill:#fff"/><ellipse cx="-13" cy="3.500" rx="3.200" ry="1.900" style="fill:#f0705f;fill-opacity:.55"/>';

/** A pufferfish at ease, facing left, about (0, 0): about 66 x 42. */
const PUFFER =
  '<path d="M23-3C29-7 33-11 37-12C35-6 35 0 37 6C33 5 28 2 23 0Z" style="fill:#f7c56f"/><path d="M4-17C8-23 14-24 18-22C17-18 15-15 13-14ZM4 15C7 20 12 21 15 19C15 16 13 14 11 13Z" style="fill:#f7c56f"/>' +
  '<path d="M-27-1C-25-14-10-20 5-18C17-16 24-9 26-2C22 9 8 16-6 15C-18 14-26 8-27-1Z" style="fill:#f5a94c"/><path d="M-27 0C-14 3 8 5 25-1C21 9 8 16-6 15C-18 14-26 8-27 0Z" style="fill:#fff3df"/>' +
  '<path d="M-2-13q2-2 4 0q-1 3-4 0ZM7-11q2-2 4 0q-1 3-4 0ZM2-6q2-2 4 0q-1 3-4 0ZM12-5q2-2 4 0q-1 3-4 0ZM18-7q1.500-1.500 3 0q-1 2.500-3 0Z" style="fill:#d97b2a"/><path d="M2 2C7-1 12 1 13 5C10 8 5 7 2 2Z" style="fill:#f7c56f"/>' +
  `${PUFFER_FACE}<path d="M-27 0C-30 0-30 4-26.500 4" style="fill:none;stroke:#c96a2a;stroke-width:1.800;stroke-linecap:round"/>`;

/**
 * An angelfish swimming to the right, about (0, 0): 41 x 64, in three colours (its body, its
 * stripes, its fins).
 */
const angel = ([body, stripe, fin]) =>
  `<path d="M2-9C-2-22-10-30-20-32C-16-20-13-10-9-4ZM2 9C-2 22-10 30-20 32C-16 20-13 10-9 4Z" style="fill:${fin}"/><path d="M-13 0L-23-8C-21-3-21 3-23 8Z" style="fill:${fin}"/>` +
  `<path d="M-15 0C-9-14 6-16 18 0C6 16-9 14-15 0Z" style="fill:${body}"/><path d="M6-10.500C9-9 11-7.500 13-5.500C10-2 10 2 13 5.500C11 7.500 9 9 6 10.500C2 4 2-4 6-10.500ZM-4-10.800C-1-11.600 1-11.700 3-11.400C-2-4-2 4 3 11.400C1 11.700-1 11.600-4 10.800C-8 4-8-4-4-10.800Z" style="fill:${stripe}"/>` +
  '<circle cx="12" cy="-1.500" r="1.700" style="fill:#3a1f17"/><path d="M17.500-.5L15 1.500" style="stroke:#3a1f17;stroke-width:.9;stroke-linecap:round"/>';

/** A little fish swimming right, `L` long, its middle at (x, y): body, tail and fin colours. */
const smallFish = (x, y, L, body, fin) =>
  `<g transform="translate(${fx(x)} ${fx(y)}) scale(${fx(L / 20)})"><path d="M-5 0L-11 -4.5Q-9 0 -11 4.5Z" style="fill:${fin}"/><path d="M-2.2 -3Q1 -7 4 -3.6Z" style="fill:${fin}"/><path d="M-7 0Q-1 -5.5 5 -3.6Q9 -2 9.5 0Q9 2 5 3.6Q-1 5.5 -7 0Z" style="fill:${body}"/><path d="M1.9 -4.05Q2.5 -4.05 3.1 -3.97Q4.9 0 3.1 3.97Q2.5 4.05 1.9 4.05Q3.7 0 1.9 -4.05Z" style="fill:#fff;fill-opacity:.8"/><circle cx="6.3" cy="-.9" r=".9" style="fill:#3a1f17"/></g>`;

// Where each fish is in a shoal, in parts of its box: in two rows, clear of each other.
const SHOAL = [
  [0.13, 0.3],
  [0.62, 0.52],
  [0.4, 0.22],
  [0.88, 0.7],
  [0.33, 0.68],
  [0.8, 0.26],
];

// The small fish: [body, fins].
const FISH = [
  ['#f0705f', '#f7a08f'],
  ['#2fb5a8', '#7fd6cc'],
  ['#f59a4c', '#fbc48b'],
];

/** Light coming down through the water, over a scene W x H, each beam soft at its edges. (Its page needs coral-beam.) */
const beams = (W, H) =>
  [
    [0.16, 0.1, 0.2],
    [0.4, 0.06, 0.13],
    [0.66, 0.1, 0.22],
    [0.88, 0.05, 0.12],
  ]
    .map(([x, a, b]) =>
      [0, 0.22, 0.4]
        .map(
          (k) =>
            `<path d="M${fx(W * (x + a * k * 0.5))} -4H${fx(W * (x + a * (1 - k * 0.5)))}L${fx(W * (x + b - (b + 0.04) * k * 0.5) - H * 0.16)} ${fx(H * 0.86)}H${fx(W * (x - 0.04 + (b + 0.04) * k * 0.5) - H * 0.16)}Z" style="fill:url(#coral-beam)"/>`
        )
        .join('')
    )
    .join('');

const BEAM = `<linearGradient id="coral-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`;

/**
 * A sheet of paper cut into a valley, open at the top, for a scene W x H: how
 * far it comes in from the sides (px, least at the top and most at the bottom)
 * and up from the bottom. Returns its outline, and the points along its floor
 * and up each side for things to grow from.
 */
function valley(r, W, H, side, bottom) {
  const M = Math.min(W, H);
  const across = Math.max(5, Math.round(W / (M * 0.2)));
  const down = Math.max(5, Math.round((H - bottom) / (M * 0.24)));
  /** n points, each made by one(i, how far along it is). */
  const list = (n, one) => Array.from({ length: n }, (_, i) => one(i, (i + 0.5) / n));
  /** How far a side comes in, t of the way down. */
  const inward = (t) => side * (0.12 + 1.35 * t ** 1.5) * between(r, 0.62, 1.38);
  /** The points down one side. */
  const wall = () => list(down, (i, t) => [inward(t), (H - bottom) * t]);
  const left = wall();
  const right = wall().map(([x, y]) => [W - x, y]);
  const floor = list(across, (i, t) => [side + (W - side * 2) * t, H - bottom * between(r, 0.84, 1.16)]);
  const edge = [[-10, -60], ...left, ...floor, ...[...right].reverse(), [W + 10, -60]];
  return { d: `${lumps(edge)}L${fx(W + 40)}-60V${fx(H + 40)}H-40V-60Z`, floor, left, right };
}

/** A sheet of paper (as valley() gives one), and the shadow it casts on the one behind. M: the scene's shorter side. */
const paperSheet = (sheet, colour, M) =>
  `<path d="${sheet.d}" transform="translate(0 ${fx(M * 0.016)})" style="fill:#b85c48;fill-opacity:.1"/><path d="${sheet.d}" transform="translate(0 ${fx(M * 0.007)})" style="fill:#b85c48;fill-opacity:.12"/><path d="${sheet.d}" style="fill:${colour}"/>`;

/** A pufferfish blown up like a ball, all its spines out, about (0, 0): 80 across. */
const PUFFED = (() => {
  let spines = '';
  for (let i = 0; i < 22; i++) {
    const a = i * (360 / 22);
    spines += `M${go(0, 0, a - 5, 27)
      .map(fx)
      .join(' ')}L${go(0, 0, a, 36).map(fx).join(' ')}L${go(0, 0, a + 5, 27)
      .map(fx)
      .join(' ')}Z`;
  }
  return (
    '<path d="M26-3C33-7 37-11 41-12C39-6 39 0 41 6C37 5 32 2 26 0Z" style="fill:#f7c56f"/>' +
    `<path d="${spines}" style="fill:#f7c56f"/><circle r="29" style="fill:#f5a94c"/><path d="M-28.800 4C-14 9 14 9 28.800 4C26 19 14 29 0 29C-14 29-26 19-28.800 4Z" style="fill:#fff3df"/>` +
    '<path d="M-2-22q2.500-2.500 5 0q-1.500 3.500-5 0ZM10-17q2.500-2.500 5 0q-1.500 3.500-5 0ZM2-12q2.500-2.500 5 0q-1.500 3.500-5 0ZM16-7q2.500-2.500 5 0q-1.500 3.500-5 0ZM6-2q2.500-2.500 5 0q-1.500 3.500-5 0Z" style="fill:#d97b2a"/><path d="M8 4C14 1 19 4 20 9C16 12 11 10 8 4Z" style="fill:#f7c56f"/>' +
    `<g transform="translate(-3-3)">${PUFFER_FACE}</g><circle cx="-26" cy="4" r="2.600" style="fill:#c96a2a"/>`
  );
})();

// The sea fans: [the fan, its ribs].
const FANS = { pink: ['#fdc7b5', '#e4806d'], teal: ['#bfe6df', '#45b5a8'] };
// The tube sponges: [the tubes, inside them].
const SPONGES = { gold: ['#f2ae5e', '#c9762f'], teal: ['#59c3b8', '#1f8d83'] };
// The brain corals: [the dome, its furrows].
const BRAINS = { pink: ['#f9b8a5', '#e07a68'], gold: ['#f9c08f', '#dd8a4e'] };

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
 * A <div> of a scene, as HTML (coral.css places it absolutely). `cls`: its classes;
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
const screen = (inner, cls = 'coral-full') => `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;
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
    `coral-cluster ${cls}`,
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
/** A circle as path commands, so many can share one <path>. */
function ring(x, y, q) {
  return `M${fx(x - q)} ${fx(y)}a${fx(q)} ${fx(q)} 0 1 1 ${fx(q * 2)} 0a${fx(q)} ${fx(q)} 0 1 1 ${fx(-q * 2)} 0`;
}
/** A point `d` away from (x, y) in direction `a` (degrees, 0 is up, clockwise). */
function go(x, y, a, d) {
  return [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];
}
/**
 * A picture that rocks about its foot (coral-sway): `inner` is drawn about (0, 0),
 * the foot, which goes at (x, y); `box` is how far the drawing reaches from
 * there: [left, up, right, down] in px. `turn`: how many degrees it rocks.
 * `secs`: how long one swing takes; `delay`: how many seconds into it this one
 * is.
 */
function rocker(x, y, box, inner, { turn = 1.2, secs = 7, delay = 0 } = {}) {
  const [l, u, rt, d] = box;
  const w = l + rt;
  const h = u + d;
  return sprite('coral-sway', x - l, y - u, w, h, `${fx(-l)} ${fx(-u)} ${fx(w)} ${fx(h)}`, inner, {
    'transform-origin': `${fx(l)}px ${fx(u)}px`,
    '--turn': deg(turn),
    '--d': `${fx(secs)}s`,
    '--delay': `${fx(-delay)}s`,
  });
}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="coral ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#fffaf6, #fef1ea 45%, #fbdfd2)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'red-coral', name: { en: 'Red coral', es: 'Coral rojo' }, draw: (s) => branchCoral(s) },
  { id: 'pufferfish', name: { en: 'Pufferfish', es: 'Pez globo' }, draw: (s) => pufferfish(s) },
  {
    id: 'teal-sea-fan',
    name: { en: 'Teal sea fan', es: 'Abanico de mar turquesa' },
    draw: (s) => seaFan(s, 'teal'),
  },
  {
    id: 'shoal',
    name: { en: 'Shoal of fish', es: 'Banco de peces' },
    fills: true,
    wide: true,
    draw: (w, h) => shoal(w, h),
  },
  { id: 'hermit-crab', name: { en: 'Hermit crab', es: 'Cangrejo ermitaño' }, draw: (s) => hermitCrab(s) },
  {
    id: 'gold-sponges',
    name: { en: 'Gold tube sponges', es: 'Esponjas tubo doradas' },
    draw: (s) => tubeSponges(s),
  },
  {
    id: 'pink-brain-coral',
    name: { en: 'Pink brain coral', es: 'Coral cerebro rosa' },
    draw: (s) => brainCoral(s),
  },
  { id: 'angelfish', name: { en: 'Angelfish', es: 'Peces ángel' }, draw: (s) => angelfish(s) },
  {
    id: 'distant-coral',
    name: { en: 'Distant coral', es: 'Coral lejano' },
    fills: true,
    wide: true,
    draw: (w, h) => distantCoral(w, h),
  },
  { id: 'red-fish', name: { en: 'Red fish', es: 'Pez rojo' }, draw: (s) => fish(s, 'red') },
  { id: 'table-coral', name: { en: 'Table coral', es: 'Coral mesa' }, draw: (s) => tableCoral(s) },
  {
    id: 'orange-coral',
    name: { en: 'Orange coral', es: 'Coral naranja' },
    draw: (s) => branchCoral(s, '#ee7a63', '#ffb8a4', 11),
  },
  { id: 'starfish', name: { en: 'Starfish', es: 'Estrella de mar' }, draw: (s) => starfish(s) },
  {
    id: 'pink-sea-fan',
    name: { en: 'Pink sea fan', es: 'Abanico de mar rosa' },
    draw: (s) => seaFan(s, 'pink'),
  },
  { id: 'orange-fish', name: { en: 'Orange fish', es: 'Pez naranja' }, draw: (s) => fish(s, 'orange', -1) },
  {
    id: 'bubbles',
    name: { en: 'Bubbles', es: 'Burbujas' },
    fills: true,
    wide: true,
    draw: (w, h) => bubbles(w, h),
  },
  { id: 'sea-grass', name: { en: 'Sea grass', es: 'Hierba marina' }, draw: (s) => seaGrass(s) },
  { id: 'teal-fish', name: { en: 'Teal fish', es: 'Pez turquesa' }, draw: (s) => fish(s, 'teal') },
  {
    id: 'teal-sponges',
    name: { en: 'Teal tube sponges', es: 'Esponjas tubo turquesa' },
    draw: (s) => tubeSponges(s, 'teal', 9),
  },
  { id: 'shell', name: { en: 'Shell', es: 'Concha' }, draw: (s) => shell(s) },
  {
    id: 'sunbeams',
    name: { en: 'Sunbeams', es: 'Rayos de sol' },
    fills: true,
    draw: (w, h) => sunbeams(w, h),
  },
  {
    id: 'gold-brain-coral',
    name: { en: 'Gold brain coral', es: 'Coral cerebro dorado' },
    draw: (s) => brainCoral(s, 'gold'),
  },
];
