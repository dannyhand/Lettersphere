/*! Swamp, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A swamp by moonlight: cypress trees and their reflections, mist drifting,
// lily pads (one with a frog on it), bubbles rising and popping, reeds and
// cattails swaying, and fireflies. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and swamp.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="swamp.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, frog } from './swamp.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = frog(200); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, frog, waterLily, pad, leapingFrogs,
// cypressTree, reedBed, moonlitSwamp, fireflies, firefly, bubbles, moon.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(43), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="swamp swamp-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

// A swamp by moonlight: cypress trees and their reflections, mist drifting,
// lily pads bobbing (some in flower, one with a frog on it), bubbles rising
// and popping with little rings, reeds and cattails swaying, fireflies.
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const horizon = H * 0.42;
  // (the moon is where no tree stands in front of it: above the one on the
  // right on a tall phone, and between two of them on anything wider)
  const [my, mr] = [H * 0.13, M * 0.034];
  const treetops = horizon - M * 0.54; // (the nearest ones reach no higher)
  const mx = W * (wide ? 0.552 : my + mr * 2 < treetops ? 0.7 : 0.5);
  let h = el('swamp-glow', {
    background: `radial-gradient(circle at ${fx(mx)}px ${fx(my)}px, ${tint('accent', 26)}, ${tint('accent', 9)} ${fx(M * 0.13)}px, transparent ${fx(M * 0.3)}px), linear-gradient(var(--bg), #3c5242 ${fx((horizon / H) * 100)}%, #1f3027 ${fx((horizon / H) * 100)}%, #0f1a14)`,
  });
  // bald cypresses: a misty row far off, then bigger, darker ones nearer
  let trees = '';
  for (let i = 0; i < 7; i++) {
    const x = ((i + between(r, 0.2, 0.8)) / 7) * W;
    const s = (M / 520) * between(r, 0.7, 1);
    trees += cypress(
      r,
      x,
      horizon,
      // (one right below the moon stays clear of it)
      Math.abs(x - mx) < M * 0.1 ? Math.min(s, (horizon - my - mr * 1.6) / 158) : s,
      '#2d4336',
      '#48614f'
    );
  }
  for (const t of [0.04, 0.3, 0.7, 0.96]) {
    trees += cypress(
      r,
      t * W + between(r, -20, 20),
      horizon,
      (M / 330) * between(r, 0.85, 1.15),
      '#17241c',
      '#4f644f'
    );
  }
  // the moon's light on the water: dashes below it, wider and fainter nearer to us
  let glade = '';
  for (let i = 0; i < 13; i++) {
    const t = (i / 13) ** 1.2;
    const half = mr * (0.5 + t * 1.5) * between(r, 0.5, 1);
    glade += `<path d="M${fx(mx + between(r, -0.4, 0.4) * mr * (1 + t) - half)} ${fx(horizon + 5 + (H - horizon) * 0.55 * t)}h${fx(half * 2)}" style="stroke-opacity:${fx(0.5 - t * 0.36)}"/>`;
  }
  h += screen(
    `<circle cx="${fx(mx)}" cy="${fx(my)}" r="${fx(mr)}" style="fill:#e9f0cf"/><path d="${oval(mx - mr * 0.3, my - mr * 0.26, mr * 0.2, mr * 0.18)}${oval(mx + mr * 0.34, my + mr * 0.02, mr * 0.14, mr * 0.13)}${oval(mx - mr * 0.02, my + mr * 0.48, mr * 0.24, mr * 0.2)}" style="fill:#cbd6ab;fill-opacity:.8"/>` +
      `<g style="stroke:#dfeac0;stroke-width:${fx(Math.max(1.4, M * 0.004))};stroke-linecap:round">${glade}</g>` +
      // reflections first (upside down, faint), then the trees and the waterline
      `<g transform="translate(0 ${fx(horizon * 2)}) scale(1 -1)" style="opacity:.22">${trees}</g>` +
      trees +
      `<path d="M0 ${fx(horizon)}H${fx(W)}" style="stroke:#9fb894;stroke-opacity:.25;stroke-width:1.5"/>`
  );
  // Light glinting on the water: fourteen glints, coming and going three
  // at a time (each three is one piece that fades in and out, with its
  // glints drawn inside it: fewer moving pieces for the browser to look at
  // on every frame, and on the water it looks the same).
  const glints = [];
  for (let i = 0; i < 14; i++) {
    const y = horizon + Math.pow(r(), 1.5) * (H - horizon) * 0.9 + 6;
    const w = between(r, 3, 12) * (1 + (y - horizon) / (H - horizon));
    glints.push({
      line: `<i style="left:${fx(r() * 95)}%;top:${fx(y)}px;width:${fx(w)}cqmin"></i>`,
      vars: { '--o': 0.35, '--rs': fx(r()), ...timing(r, 4, 8) },
    });
  }
  for (let i = 0; i < glints.length; i += 3) {
    h += el(
      'swamp-pulse swamp-glints',
      glints[i].vars,
      glints
        .slice(i, i + 3)
        .map((g) => g.line)
        .join('')
    );
  }
  // mist drifting low over the water
  for (let i = 0; i < 4; i++) {
    h += el('swamp-shape swamp-float', {
      left: `${fx(between(r, -40, 40))}%`,
      top: `${fx(((horizon - M * 0.08) / H) * 100 + i * 7)}%`,
      width: '110cqw',
      height: `${fx(between(r, 10, 18))}cqmin`,
      background: 'radial-gradient(closest-side, rgba(214,232,200,.13), transparent)',
      '--dx': `${fx(between(r, 15, 35))}cqw`,
      '--dy': '0px',
      ...timing(r, 28, 46),
    });
  }
  // lily pads: flattened by distance, bigger near the bottom; some in flower
  const pads = [];
  for (let i = 0; i < 16; i++) {
    const t = (i + r()) / 16;
    const y = horizon + M * 0.04 + Math.pow(t, 1.3) * (H - horizon - M * 0.06);
    const w = M * (0.07 + t * 0.2);
    // (somewhere that isn't on top of another pad: the place that's furthest from the others, of a
    // few tries. gap: 1 is two pads that just touch)
    let x = 0;
    let gap = 0;
    for (let k = 0; k < 24 && gap < 1.15; k++) {
      const there = between(r, 0.04, 0.96) * W;
      const room = pads.reduce(
        (least, p) =>
          Math.min(least, Math.hypot((p.x - there) / (p.w + w), (p.y - y) / ((p.w + w) * 0.42)) * 2),
        2
      );
      if (room > gap) [x, gap] = [there, room];
    }
    pads.push({ t, x, y, w });
  }
  // the frog's pad: one near us and near the middle, where no reeds stand in front of it
  const sitting = pads
    .map((p, i) => [i, p.t > 0.5 && p.t < 0.92 ? Math.abs(p.x - W * 0.5) : W])
    .reduce((best, p) => (p[1] < best[1] ? p : best))[0];
  layout.swamp = { pads: [] };
  pads.forEach((p, i) => {
    // one pad, with its flower or the frog if it has one; where it is is kept for the win
    const { w } = p;
    const flat = 0.3 + p.t * 0.18;
    const flower = i % 3 === 1 || (i > 11 && r() < 0.4); // (so there are some far off and some near, always)
    if (i !== sitting) layout.swamp.pads.push([fx(p.x), fx(p.y), fx(w)]);
    h += el(
      // (the far pads lie still: they're small, and bobbed by a pixel or two, too little to see)
      p.t < 0.5 ? 'swamp-shape' : 'swamp-shape swamp-float',
      {
        left: `${fx(p.x - w / 2)}px`,
        top: `${fx(p.y - w * 0.4)}px`,
        width: `${fx(w)}px`,
        height: `${fx(w * 0.8)}px`,
        '--dx': `${fx(between(r, -0.6, 0.6))}cqmin`,
        '--dy': `${fx(between(r, 0.2, 0.5))}cqmin`,
        ...timing(r, 3, 5),
      },
      `<svg viewBox="-50 -50 100 80">${lilyPad(between(r, -1.2, 1), flat)}${flower && i !== sitting ? `<g transform="translate(${fx(between(r, -10, 10))} -2)">${WATER_LILY}</g>` : ''}${i === sitting ? `<g transform="translate(-6 3) scale(.82)">${FROG}<g class="swamp-croak">${FROG_THROAT}</g></g>` : ''}</svg>`
    );
  });
  h += '<div class="swamp-full swamp-pond"></div>'; // (in the win, frogs leap over the pads here)
  // bubbles rising from the water and popping, each with a ring spreading
  for (let i = 0; i < 12; i++) {
    const t = r();
    const y = horizon + M * 0.03 + t * (H - horizon - M * 0.05);
    const s = 1.2 + t * 2.2;
    const tm = timing(r, 3.5, 7);
    const at = { left: `${fx(r() * 96)}%`, top: `${fx(y)}px` };
    h += el('swamp-sripple', { ...at, width: `${fx(s * 5)}cqmin`, height: `${fx(s * 1.6)}cqmin`, ...tm });
    h += el('swamp-bubble', { ...at, width: `${fx(s)}cqmin`, height: `${fx(s)}cqmin`, ...tm });
  }
  // reeds and cattails at both sides
  for (const side of [0, 1]) {
    const rw = W * 0.3;
    const rh = H * 0.34;
    h += el(
      'swamp-blades',
      {
        left: side ? 'auto' : '-2cqw',
        right: side ? '-2cqw' : 'auto',
        width: `${fx(rw)}px`,
        height: `${fx(rh)}px`,
        '--d': `${fx(between(r, 4.5, 6))}s`,
        '--delay': `${fx(-side * 2)}s`,
      },
      `<svg width="100%" height="100%">${cattails(r, rw, rh, side)}</svg>`
    );
  }
  // fireflies
  for (let i = 0; i < 14; i++) {
    h += el('swamp-shape swamp-firefly', {
      left: `${fx(r() * 100)}%`,
      top: `${fx(between(r, 25, 85))}%`,
      width: '1cqmin',
      height: '1cqmin',
      'border-radius': '50%',
      background: '#e6ff8a',
      'box-shadow': '0 0 1.6cqmin #d4ff5a',
      '--dx': `${fx(between(r, -8, 8))}cqmin`,
      '--dy': `${fx(between(r, -8, 8))}cqmin`,
      ...timing(r, 4, 8),
    });
  }
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. Bubbles stream up
 * everywhere, fireflies swarm, and frogs leap from pad to pad.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.swamp-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 2);
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
  // The win's pieces come in lots, as some go behind things in the scene. These
  // are the places of the first ones; what's left goes on top of it all.
  const places = ['.swamp-pond'];
  const layers = drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight).map((lot, i) => {
    // (one lot, in a layer of its own at its place)
    const layer = document.createElement('div');
    layer.className = 'swamp-win';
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

// the swamp bubbles over: bubbles stream up everywhere, fireflies swarm, and
// frogs leap from pad to pad
function drawWin(r, W, H) {
  const { pads } = layout.swamp;
  let frogs = '';
  // from one pad to another: [from, to, when]
  for (const [a, b, t] of [
    [7, 9, 0.2],
    [12, 8, 0.75],
    [5, 10, 1.25],
    [11, 13, 1.8],
    [9, 6, 2.3],
  ]) {
    const [[x0, y0, w], [x1, y1]] = [pads[a], pads[b]];
    const s = Math.min(W, H) * 0.1 + w * 0.32;
    const way = x1 > x0 ? 1 : -1;
    const up = Math.min(y0, y1) - s * 0.95 - y0;
    frogs += sprite(
      'swamp-frogleap',
      x0 - s / 2,
      y0 - s * 0.4,
      s,
      s * 0.6,
      '-31 -19 62 37.2',
      way < 0 ? `<g transform="scale(-1 1)">${FROG_LEAP}</g>` : FROG_LEAP,
      {
        '--dx': `${fx(x1 - x0)}px`,
        '--up': `${fx(up)}px`,
        '--dy': `${fx(y1 - y0)}px`,
        '--r0': deg(way * -34),
        '--r1': deg(way * 30),
        '--t': `${t}s`,
      }
    );
  }
  let h = '';
  for (let i = 0; i < 50; i++) {
    const s = between(r, 1.5, 5);
    h += el('swamp-bubup', {
      left: `${fx(r() * 98)}%`,
      top: `${fx(between(r, 60, 100))}%`,
      width: `${fx(s)}cqmin`,
      height: `${fx(s)}cqmin`,
      '--sx': `${fx(between(r, -4, 4))}cqmin`,
      '--t': `${fx(r() * 1.6)}s`,
      '--d': `${fx(between(r, 1.8, 2.8))}s`,
    });
  }
  return [frogs, h + sparkles(r, 30, ['#e6ff8a', '#d4ff5a', '#fff8b0'])];
}

// ---------------- one thing at a time ----------------

/** The frog, `size` px across, its throat swelling as it croaks. */
export const frog = (size) =>
  box(
    size,
    size,
    `<svg class="swamp-whole" viewBox="-35 -51 70 70">${FROG}<g class="swamp-croak">${FROG_THROAT}</g></svg>`
  );

/** A water lily in flower on its pad, `size` px across, bobbing. */
export const waterLily = (size) =>
  box(
    size,
    size,
    sprite(
      'swamp-bob',
      0,
      0,
      size,
      size,
      '-52 -66 104 104',
      `${lilyPad(-0.5, 0.42)}<g transform="scale(1.9)">${WATER_LILY}</g>`
    )
  );

/** A lily pad, `size` px across, bobbing on the water. */
export const pad = (size) =>
  box(size, size, sprite('swamp-bob', 0, 0, size, size, '-52 -52 104 104', lilyPad(-0.7, 0.62)));

/** Frogs leaping from pad to pad, one after another, across a box of `w` x `h` px. */
export function leapingFrogs(w, h) {
  const m = Math.min(w, h);
  const n = Math.max(3, Math.round(w / (m * 0.62)) + 1);
  const rows = Math.max(1, Math.round(h / (m * 0.8)));
  const pw = Math.min(m * 0.44, (w / n) * 0.92);
  let pads = '';
  let frogs = '';
  for (let j = 0; j < rows; j++) {
    // the pads of this row: [x, y] each
    const spots = Array.from({ length: n }, (_, i) => [
      (w * (i + 0.5)) / n,
      (h * (j + 0.8)) / rows + m * (i % 2 ? 0.05 : -0.04),
    ]);
    spots.forEach(([x, y], i) => {
      pads += put(
        `${lilyPad([-0.5, 0.4, -1][i % 3], 0.4)}${i === 1 ? `<g transform="translate(16 -2) scale(1.1)">${WATER_LILY}</g>` : ''}`,
        x,
        y,
        pw / 100
      );
    });
    const way = j % 2 ? -1 : 1; // (every other row goes the other way)
    for (let i = 0; i < n - 1; i++) {
      const [[x0, y0], [x1, y1]] = way > 0 ? [spots[i], spots[i + 1]] : [spots[n - 1 - i], spots[n - 2 - i]];
      const s = pw * 0.86;
      frogs += sprite(
        'swamp-jump',
        x0 - s / 2,
        y0 - s * 0.42,
        s,
        s * 0.6,
        '-31 -19 62 37.2',
        way < 0 ? `<g transform="scale(-1 1)">${FROG_LEAP}</g>` : FROG_LEAP,
        {
          '--dx': `${fx(x1 - x0)}px`,
          '--up': `${fx(-Math.min(m * 0.42, (h / rows) * 0.5))}px`,
          '--dy': `${fx(y1 - y0)}px`,
          '--r0': deg(way * -30),
          '--r1': deg(way * 26),
          '--delay': `${fx((i * 0.9 + j * 0.45) % 4)}s`,
        }
      );
    }
  }
  return box(w, h, water() + screen(pads) + frogs, 'swamp-cut');
}

/** A bald cypress hung with moss, standing in the water, `size` px tall. Another `seed` grows it another way. */
export function cypressTree(size, seed = 6) {
  const y = size * 0.9;
  return box(
    size,
    size,
    screen(
      `<ellipse cx="${fx(size / 2)}" cy="${fx(y)}" rx="${fx(size * 0.34)}" ry="${fx(size * 0.045)}" style="fill:#1f3027"/>` +
        cypress(seeded(seed), size / 2, y, size / 186, '#17241c', '#7b9274')
    )
  );
}

/** Reeds and cattails, `size` px tall, swaying. */
export const reedBed = (size) =>
  box(
    size,
    size,
    [0, 1]
      .map((side) =>
        el(
          'swamp-blades',
          {
            left: `${side ? 34 : 4}%`,
            width: `${fx(size * 0.62)}px`,
            height: `${fx(size * 0.98)}px`,
            '--d': `${side ? 4.2 : 5}s`,
            '--delay': `${-side * 2}s`,
          },
          `<svg width="100%" height="100%">${cattails(seeded(5 + side), size * 0.62, size * 0.98, side)}</svg>`
        )
      )
      .join('')
  );

/** Trees by moonlight and their reflections, filling a box of `w` x `h` px. Another `seed` grows other ones. */
export function moonlitSwamp(w, h, seed = 9) {
  const r = seeded(seed);
  const m = Math.min(w, h);
  const y = h * (h > w ? 0.62 : 0.68); // the water's edge
  const [mx, my, mr] = [w * 0.62, y * (h > w ? 0.42 : 0.26), m * 0.075];
  let trees = '';
  const n = Math.round(4 + w / (m * 0.4));
  for (let i = 0; i < n; i++)
    trees += cypress(
      r,
      ((i + between(r, 0.2, 0.8)) / n) * w,
      y,
      (m / 330) * between(r, 0.75, 1.05),
      '#2d4336',
      '#48614f'
    );
  for (const t of w > h * 1.3 ? [0.08, 0.36, 0.88] : [0.14, 0.9])
    trees += cypress(r, t * w, y, (m / 230) * between(r, 0.9, 1.1), '#17241c', '#4f644f');
  let glade = '';
  for (let i = 0; i < 9; i++) {
    const t = i / 9;
    const half = mr * (0.5 + t * 1.2) * between(r, 0.5, 1);
    glade += `<path d="M${fx(mx + between(r, -0.4, 0.4) * mr - half)} ${fx(y + 5 + (h - y) * 0.85 * t)}h${fx(half * 2)}" style="stroke-opacity:${fx(0.55 - t * 0.35)}"/>`;
  }
  const at = fx((y / h) * 100);
  return box(
    w,
    h,
    el('swamp-glow', {
      background: `radial-gradient(circle at ${fx(mx)}px ${fx(my)}px, ${tint('accent', 30)}, transparent ${fx(m * 0.55)}px), linear-gradient(#1f2c23, #3c5242 ${at}%, #1f3027 ${at}%, #0f1a14)`,
    }) +
      screen(
        `${moonDisc(mx, my, mr)}<g style="stroke:#dfeac0;stroke-width:${fx(Math.max(1.4, m * 0.009))};stroke-linecap:round">${glade}</g>` +
          `<g transform="translate(0 ${fx(y * 2)}) scale(1 -1)" style="opacity:.22">${trees}</g>${trees}` +
          `<path d="M0 ${fx(y)}H${fx(w)}" style="stroke:#9fb894;stroke-opacity:.3;stroke-width:1.5"/>`
      ),
    'swamp-cut'
  );
}

/** Fireflies wandering about in the dark, over a box of `w` x `h` px. */
export function fireflies(w, h) {
  const r = seeded(4);
  const m = Math.min(w, h);
  const n = Math.round(10 + (8 * Math.max(w, h)) / m);
  let out = '';
  for (let i = 0; i < n; i++) {
    const s = m * between(r, 0.022, 0.04);
    out += el('swamp-firefly swamp-lit', {
      left: `${fx(w * ((i * 0.618) % 1))}px`,
      top: `${fx(h * between(r, 0.06, 0.92))}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--dx': `${fx(m * between(r, -0.18, 0.18))}px`,
      '--dy': `${fx(m * between(r, -0.18, 0.18))}px`,
      ...timing(r, 3, 6),
    });
  }
  return box(w, h, el('swamp-glow', { background: 'linear-gradient(#24332a, #1a261f)' }) + out, 'swamp-cut');
}

/** One firefly, `size` px across, hovering, its light coming and going. */
export const firefly = (size) =>
  box(
    size,
    size,
    el(
      'swamp-hover',
      { inset: '0' },
      '<div class="swamp-lamp"></div>' +
        `<svg class="swamp-whole" viewBox="-50 -50 100 100"><path d="M-22 6C-34 8 -36 22 -26 25C-14 28 -4 18 -4 10Z" style="fill:#e6ff8a"/><path d="M-27 10Q-30 17 -24 22" style="fill:none;stroke:#fbffe0;stroke-width:2.4;stroke-linecap:round"/>` +
        '<path d="M-14 1.6C-20 6 -18 15 -10 16C0 17 14 8 15 0C15 -7 6 -9 -2 -6Z" style="fill:#3d4a35"/><circle cx="17" cy="-5" r="8.4" style="fill:#4f5e42"/><circle cx="20.4" cy="-6.4" r="2.8" style="fill:#f4f7da"/><circle cx="21.2" cy="-6.4" r="1.5" style="fill:#161c12"/>' +
        '<path d="M20 -12Q24 -21 31 -22M15.6 -13Q16 -22 21.6 -26M-4 15Q-5 20 -9 22M4 13Q5 18 2 21M10 9Q13 13 11 17" style="fill:none;stroke:#3d4a35;stroke-width:1.7;stroke-linecap:round"/></svg>' +
        '<svg class="swamp-whole swamp-flutter" viewBox="-50 -50 100 100"><path d="M2 -5C-8 -26 -26 -34 -34 -27C-38 -18 -20 -6 2 -5Z" style="fill:#eaf5d8;fill-opacity:.75"/><path d="M6 -6C6 -27 -4 -39 -13 -37C-20 -31 -12 -15 6 -6Z" style="fill:#f7fdea;fill-opacity:.85"/></svg>'
    )
  );

/** Bubbles rising from the water and popping, each with a ring spreading, over a box of `w` x `h` px. */
export function bubbles(w, h) {
  const r = seeded(7);
  const m = Math.min(w, h);
  const n = Math.round(8 + (7 * Math.max(w, h)) / m);
  let out = '';
  for (let i = 0; i < n; i++) {
    const s = m * between(r, 0.05, 0.12);
    const [x, y] = [w * ((i * 0.618 + 0.05) % 1), h * between(r, 0.12, 0.96)];
    const t = timing(r, 3, 6);
    out +=
      el('swamp-sripple', {
        left: `${fx(x)}px`,
        top: `${fx(y)}px`,
        width: `${fx(s * 4)}px`,
        height: `${fx(s * 1.4)}px`,
        ...t,
      }) +
      el('swamp-pop', {
        left: `${fx(x - s / 2)}px`,
        top: `${fx(y - s / 2)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        '--up': `${fx(-m * 0.1)}px`,
        ...t,
      });
  }
  return box(w, h, water() + out, 'swamp-cut');
}

/** The moon, `size` px across, with its green light. */
export const moon = (size) =>
  box(
    size,
    size,
    el('swamp-glow', { background: `radial-gradient(closest-side, ${tint('accent', 60)}, transparent)` }) +
      screen(moonDisc(size / 2, size / 2, size * 0.3))
  );

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

/** A four-point sparkle (viewBox -10..10). */
const SPARKLE = 'M0-10C1 -2 2-1 10 0 2 1 1 2 0 10-1 2-2 1-10 0-2-1-1-2 0-10Z';

/** A lily pad about (0, 0), 96 across, `flat` as deep as it's wide, its notch beginning at angle `a` (radians). */
function lilyPad(a, flat) {
  /** The pad's edge at an angle, squashed as it's seen at a slant. */
  const pt = (t) => `${fx(Math.cos(t) * 48)} ${fx(Math.sin(t) * 48 * flat)}`;
  const end = a + 0.45;
  let veins = '';
  for (let k = 1; k < 8; k++) veins += `M0 0L${pt(end + k * 0.72)}`;
  return (
    `<ellipse cy="${fx(6 * flat)}" rx="50" ry="${fx(50 * flat)}" style="fill:#000;fill-opacity:.25"/>` +
    `<path d="M0 0L${pt(a)}A48 ${fx(48 * flat)} 0 1 0 ${pt(end)}Z" style="fill:color-mix(in srgb, var(--accent) 55%, #1f3027);stroke:color-mix(in srgb, var(--accent) 85%, #fff);stroke-width:1.2;stroke-opacity:.6"/>` +
    `<path d="${veins}" style="stroke:#1f3027;stroke-opacity:.35;stroke-width:1"/>`
  );
}

// A water lily in flower, sitting on (0, 0), 30 tall: petals behind, then in front, and its golden heart.
const WATER_LILY = (() => {
  /** Petals at these angles, each `l` long, in one colour. */
  const petals = (list, l, c) =>
    list
      .map(
        (a) =>
          `<path d="M0 0C${fx(-l * 0.24)} ${fx(-l * 0.36)} ${fx(-l * 0.18)} ${fx(-l * 0.76)} 0 ${-l}C${fx(l * 0.18)} ${fx(-l * 0.76)} ${fx(l * 0.24)} ${fx(-l * 0.36)} 0 0Z" transform="rotate(${a})" style="fill:${c}"/>`
      )
      .join('');
  return (
    petals([-72, 72], 19, '#d9729c') +
    petals([-46, 46], 24, 'var(--accent-2)') +
    petals([-22, 22], 28, '#f7b3cd') +
    petals([0], 30, '#fdeef4') +
    petals([-58, 58], 14, '#f9c6da') +
    petals([-24, 24], 15, '#fde0ea') +
    `<ellipse cy="-4" rx="4.6" ry="3.4" style="fill:#ffd84a"/><path d="M-3 -5V-8M0 -6V-10M3 -5V-8" style="stroke:#ffe88a;stroke-width:1.3;stroke-linecap:round"/>`
  );
})();

// A frog sitting on (0, 0) facing us, 60 across and 40 tall. Its throat, which swells as it breathes, is drawn by itself.
const FROG = (() => {
  /** A piece and its mirror image. */
  const both = (inner) => `${inner}<g transform="scale(-1 1)">${inner}</g>`;
  return (
    '<ellipse cy="1" rx="27" ry="4" style="fill:#10180f;fill-opacity:.35"/>' +
    both(
      '<path d="M12 0C10 -7 12 -16 19 -18C27 -18 30 -9 27 -3C31 -2 33 0 32 1.6C27 1 26 2 23 1.4C19 2.4 14 2 12 0Z" style="fill:#5c9a43"/><path d="M15 -3C17 -10 21 -13 25 -12" style="fill:none;stroke:#3f7331;stroke-width:1.6;stroke-linecap:round"/>'
    ) +
    '<path d="M-15 0C-19 -14 -14 -27 0 -27C14 -27 19 -14 15 0Q0 2.6 -15 0Z" style="fill:#6fb04f"/><path d="M-9.6 .8C-13 -9 -8.6 -18 0 -18C8.6 -18 13 -9 9.6 .8Q0 2 -9.6 .8Z" style="fill:#d9e8a8"/>' +
    both(
      '<path d="M5 1.4C3.6 -4 5 -9 8.4 -11C11.6 -9 11 -4 10 -.6L13 1.6L10.4 1.8L10.6 3.8L8 2.4L6.4 4.2L5.6 2.2L3 2.8Z" style="fill:#7dbd59"/>'
    ) +
    '<path d="M-17.4 -20C-18 -29 -9 -33.4 0 -33.4C9 -33.4 18 -29 17.4 -20C16.8 -12.6 8 -10.4 0 -10.4C-8 -10.4 -16.8 -12.6 -17.4 -20Z" style="fill:#7dbd59"/>' +
    both(
      '<circle cx="9.4" cy="-32.6" r="6.2" style="fill:#7dbd59"/><circle cx="9.6" cy="-33" r="4.5" style="fill:#f4d65c"/><ellipse cx="9.4" cy="-32.8" rx="3" ry="1.9" style="fill:#20230f"/><circle cx="10.8" cy="-34.4" r="1" style="fill:#fff"/><circle cx="2.2" cy="-24.4" r=".7" style="fill:#3f7331"/><circle cx="13.6" cy="-17.6" r="2" style="fill:#e8a28c;fill-opacity:.55"/>'
    ) +
    '<path d="M-13 -21Q0 -13.4 13 -21" style="fill:none;stroke:#3f7331;stroke-width:1.5;stroke-linecap:round"/><path d="M-3 -30.6q3 -1.6 6 0M-6.6 -5.6h.01M7.4 -23.4h.01" style="fill:none;stroke:#5c9a43;stroke-width:1.8;stroke-linecap:round"/>'
  );
})();

const FROG_THROAT =
  '<path d="M-7.6 -15.4Q0 -11.6 7.6 -15.4C7 -10.4 3.6 -8.6 0 -8.6C-3.6 -8.6 -7 -10.4 -7.6 -15.4Z" style="fill:#eef5c8"/>';

// The frog in mid-leap, going right, in a 60 x 34 box about (0, 0).
const FROG_LEAP =
  '<path d="M-10 3C-17 0 -21 5 -27 10C-29 11.4 -30 13 -29 14.4L-25.6 13C-20 10 -14 10.6 -8 8Z" style="fill:#5c9a43"/><path d="M-8 -1C-15 -5 -20 -1 -25.6 3.6C-28 5 -29 6.6 -28 8L-24 6.6C-18.6 3.6 -13 5.4 -6 4Z" style="fill:#6fb04f"/>' +
  '<path d="M-12 1C-10 -9 2 -14 14 -12C22 -10.6 26 -6 25 -2C22 6 8 11 -2 9.6C-9 8.6 -13 6 -12 1Z" style="fill:#7dbd59"/><path d="M-6 7C2 3 14 3.6 24 -1C21 6 8 11 -2 9.6C-4 9.2 -5.4 8.4 -6 7Z" style="fill:#d9e8a8"/>' +
  '<path d="M8 5C12 9 17 10 22 8.6L27 9.6L25.4 11.2L27.6 13.4L24 13C17 14.6 9 13 4 8Z" style="fill:#6fb04f"/><circle cx="15.6" cy="-11.6" r="5" style="fill:#7dbd59"/><circle cx="16.2" cy="-12" r="3.6" style="fill:#f4d65c"/><ellipse cx="16.8" cy="-12" rx="2.2" ry="1.6" style="fill:#20230f"/><path d="M25 -3.4Q19 .4 13.4 -1" style="fill:none;stroke:#3f7331;stroke-width:1.2;stroke-linecap:round"/>';

/** Reeds and cattails growing along the bottom of a box rw x rh, thickest at its left edge (side 0) or its right one (side 1). */
function cattails(r, rw, rh, side) {
  let reeds = '';
  for (let i = 0; i < 16; i++) {
    const x = side ? rw - Math.pow(r(), 1.6) * rw : Math.pow(r(), 1.6) * rw;
    const bh = rh * between(r, 0.4, 1);
    const lean = between(r, -16, 16);
    reeds += `<path d="M${fx(x - 2.5)} ${fx(rh)}Q${fx(x + lean * 0.3)} ${fx(rh - bh * 0.6)} ${fx(x + lean)} ${fx(rh - bh)}Q${fx(x + 1)} ${fx(rh - bh * 0.5)} ${fx(x + 2.5)} ${fx(rh)}Z" style="fill:${i % 3 ? '#2b4630' : '#3c5c3c'}"/>`;
    if (i % 4 === 0) {
      const cx = x + lean * 0.55;
      const cy = rh - bh * 0.72;
      reeds += `<path d="M${fx(x)} ${fx(rh)}Q${fx(x + lean * 0.2)} ${fx(cy + 20)} ${fx(cx)} ${fx(cy - 16)}" style="fill:none;stroke:#3c5c3c;stroke-width:2"/><rect x="${fx(cx - 3.5)}" y="${fx(cy)}" width="7" height="${fx(rh * 0.09)}" rx="3.5" style="fill:#5b3b24"/>`;
    }
  }
  return reeds;
}

/**
 * A soft irregular blob about (cx, cy), for leaves and foliage, as a closed path through `n`
 * points. rx, ry: from its middle to its edge; jitter: how uneven it is (0: not at all).
 */
function blob(r, cx, cy, rx, ry, n = 12, jitter = 0.25) {
  const pts = [];
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2;
    const j = 1 - jitter + r() * jitter * 2;
    pts.push([cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j]);
  }
  // the midpoint between point i and the next (the curve passes through these)
  const mid = (i) => {
    const [x1, y1] = pts[i % n];
    const [x2, y2] = pts[(i + 1) % n];
    return [(x1 + x2) / 2, (y1 + y2) / 2];
  };
  let d = `M${fx(mid(0)[0])} ${fx(mid(0)[1])}`;
  for (let i = 1; i <= n; i++)
    d += `Q${fx(pts[i % n][0])} ${fx(pts[i % n][1])} ${fx(mid(i)[0])} ${fx(mid(i)[1])}`;
  return d + 'Z';
}

/**
 * A bald cypress standing in water (px, base at y0): a buttressed trunk,
 * crooked branches holding flat clumps of feathery foliage, Spanish moss
 * hanging in ragged beards from under those, and a few knees poking out of the
 * water.
 */
function cypress(r, x, y0, s, color, moss) {
  const lean = between(r, -6, 6) * s;
  const H = 150 * s;
  const at = (t) => x + lean * t * t; // the trunk's middle at height t (0..1)
  let L = '';
  let R = '';
  for (let k = 0; k <= 12; k++) {
    const t = k / 12;
    // wide flared base narrowing fast, then a slow taper
    const w = (2.2 + 9 * Math.pow(1 - Math.min(t * 4, 1), 2) + 1.8 * (1 - t)) * s;
    const y = y0 - t * H;
    L += `${k ? 'L' : 'M'}${fx(at(t) - w)} ${fx(y)}`;
    R = `L${fx(at(t) + w)} ${fx(y)}` + R;
  }
  let g = `<path d="${L}${R}Z"/>`;
  // knees around the base
  for (let k = 0; k < 4; k++) {
    const kx = x + between(r, -26, 26) * s;
    const kh = between(r, 3, 7) * s;
    g += `<path d="M${fx(kx - 2.2 * s)} ${fx(y0)}L${fx(kx)} ${fx(y0 - kh)}L${fx(kx + 2.2 * s)} ${fx(y0)}Z"/>`;
  }
  let branches = '';
  let leaves = '';
  let drapes = '';
  const nb = 6 + Math.floor(r() * 3);
  for (let b = 0; b < nb; b++) {
    const t = 0.42 + (b / nb) * 0.55;
    const side = b % 2 ? 1 : -1;
    const bx = at(t);
    const by = y0 - t * H;
    const len = between(r, 14, 30) * s * (1.15 - t * 0.5);
    const ex = bx + side * len;
    const ey = by - between(r, 4, 12) * s;
    branches += `M${fx(bx)} ${fx(by)}Q${fx(bx + side * len * 0.5)} ${fx(by - 2 * s)} ${fx(ex)} ${fx(ey)}`;
    // a clump of foliage on the branch: flat on top, ragged
    const cx = bx + side * len * 0.75;
    for (let k = 0; k < 3; k++) {
      const lx = cx + between(r, -8, 8) * s;
      const ly = ey + between(r, -5, 2) * s;
      const rx = between(r, 9, 15) * s;
      leaves += blob(r, lx, ly, rx, rx * 0.42, 12, 0.3);
      // moss hanging from it: beards, broad where they hang and ending in a point, the long ones the broadest
      const strands = Math.floor(between(r, 0, 4));
      for (let m = 0; m < strands; m++) {
        const mx = lx + between(r, -rx * 0.7, rx * 0.7);
        const my = ly; // (they begin behind the leaves)
        const ml = between(r, 6, 34) * s;
        const wv = between(r, 0.8, 2) * s * (r() < 0.5 ? -1 : 1);
        const half = s * 1.1 + ml * 0.06;
        const end = my + rx * 0.3 + ml;
        drapes +=
          `M${fx(mx - half)} ${fx(my)}Q${fx(mx - half * 1.1 + wv)} ${fx(my + (end - my) * 0.5)} ${fx(mx + wv * 0.7)} ${fx(end)}` +
          `Q${fx(mx + half * 0.2 + wv)} ${fx(my + (end - my) * 0.72)} ${fx(mx + half * 0.5 + wv * 0.6)} ${fx(my + (end - my) * 0.74)}` +
          `Q${fx(mx + half * 1.2 + wv)} ${fx(my + (end - my) * 0.4)} ${fx(mx + half)} ${fx(my)}Z`;
      }
    }
  }
  // a crown at the top
  leaves += blob(r, at(1), y0 - H - 2 * s, 14 * s, 6 * s, 12, 0.3);
  return (
    `<path d="${branches}" style="fill:none;stroke:${color};stroke-width:${fx(2.4 * s)};stroke-linecap:round"/>` +
    `<g style="fill:${color}">${g}<path d="${drapes}" style="fill:${moss}"/><path d="${leaves}"/></g>`
  );
}

/** Sparkles popping all over (for win effects). */
function sparkles(r, n, colors) {
  let h = '';
  for (let i = 0; i < n; i++) {
    const s = between(r, 2, 5);
    h += el(
      'swamp-sparkle',
      {
        left: `${fx(r() * 96)}%`,
        top: `${fx(r() * 96)}%`,
        width: `${fx(s)}cqmin`,
        height: `${fx(s)}cqmin`,
        '--t': `${fx(0.2 + r() * 2.8)}s`,
      },
      `<svg viewBox="-10 -10 20 20"><path d="${SPARKLE}" style="fill:${colors[i % colors.length]}"/></svg>`
    );
  }
  return h;
}

// ---------------- small helpers ----------------

let drawings = 0;
/** Give what's in a drawing (its gradients and clip paths) ids that no other drawing on the page has: they end in its number. */
function own(html, n = ++drawings) {
  return html.replace(/( id="|url\(#|href="#)([\w-]+)/g, `$1$2-${n}`);
}

/** A random number from a to b. */
const between = (r, a, b) => a + r() * (b - a);
/** An angle for CSS: 12.345 -> "12.35deg". */
const deg = (d) => `${fx(d)}deg`;
/** An SVG as big as the scene, drawn in its pixels. */
const screen = (inner, cls = 'swamp-full') => `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;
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
/** One of the theme's colours, this much of it (in %) and the rest see-through: tint('accent', 12) */
const tint = (name, pct) => `color-mix(in srgb, var(--${name}) ${pct}%, transparent)`;
/**
 * A <div> of a scene, as HTML (swamp.css places it absolutely). `cls`: its classes;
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

/** Dark water, filling its box. */
const water = () => el('swamp-glow', { background: 'linear-gradient(#24382d, #16241c)' });

/** The moon about (x, y), R its radius, with a few faint marks. */
const moonDisc = (x, y, R) =>
  `<circle cx="${fx(x)}" cy="${fx(y)}" r="${fx(R)}" style="fill:#e9f0cf"/><path d="${oval(x - R * 0.3, y - R * 0.26, R * 0.2, R * 0.18)}${oval(x + R * 0.34, y + R * 0.02, R * 0.14, R * 0.13)}${oval(x - R * 0.02, y + R * 0.48, R * 0.24, R * 0.2)}" style="fill:#cbd6ab;fill-opacity:.8"/>`;

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="swamp ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#33483a, #3f5a46 60%, #4c6a4e)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'frog', name: { en: 'Frog', es: 'Rana' }, draw: (s) => frog(s) },
  { id: 'water-lily', name: { en: 'Water lily', es: 'Nenúfar' }, draw: (s) => waterLily(s) },
  {
    id: 'moonlight',
    name: { en: 'Swamp by moonlight', es: 'Pantano a la luz de la luna' },
    fills: true,
    wide: true,
    draw: (w, h) => moonlitSwamp(w, h),
  },
  { id: 'firefly', name: { en: 'Firefly', es: 'Luciérnaga' }, draw: (s) => firefly(s) },
  { id: 'cypress', name: { en: 'Cypress tree', es: 'Ciprés' }, draw: (s) => cypressTree(s) },
  {
    id: 'leaping-frogs',
    name: { en: 'Leaping frogs', es: 'Ranas saltando' },
    fills: true,
    wide: true,
    draw: (w, h) => leapingFrogs(w, h),
  },
  { id: 'cattails', name: { en: 'Cattails', es: 'Espadañas' }, draw: (s) => reedBed(s) },
  { id: 'moon', name: { en: 'Moon', es: 'Luna' }, draw: (s) => moon(s) },
  {
    id: 'fireflies',
    name: { en: 'Fireflies', es: 'Luciérnagas' },
    fills: true,
    draw: (w, h) => fireflies(w, h),
  },
  { id: 'bubbles', name: { en: 'Bubbles', es: 'Burbujas' }, fills: true, draw: (w, h) => bubbles(w, h) },
  { id: 'pad', name: { en: 'Lily pad', es: 'Hoja de nenúfar' }, draw: (s) => pad(s) },
];
