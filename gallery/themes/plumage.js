/*! Plumage, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A great golden wing spread over the whole place: small feathers like scales
// at the top, longer ones below them, then the long barred ones it flies with.
// A breeze ruffles down through it, light glides across, and loose feathers
// drift by. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and plumage.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="plumage.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, bird } from './plumage.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = bird(300); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, bird, feather, plumage, flightFeather,
// fallingFeathers, scaleFeather, fan, featherPuff, quill, goldenEgg,
// featherSun, down.
//
// (Where a style has `--dots` in it, that does nothing by itself. It tells js/slim.js, in Lettersphere's
// repo, what it can make smaller for a phone with little memory.)

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(41), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="plumage plumage-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px">${drawing}</div>`,
    n
  );
}

// A great golden wing: three bands of feathers, each swaying a little behind
// the one above, then light gliding across and a few loose feathers.
function drawScene(r, W, H) {
  let h =
    feathers(['loose']) +
    wing(
      41,
      W,
      H,
      ['0', '1', '2'].map((k) => `<div class="plumage-lit plumage-lit${k}"></div>`)
    ); // (the win's light goes in those)
  wingBands(r, W, H); // (the same numbers used up as the wing took, for the feathers to fall as they do in the game)
  h += el('plumage-sheen', { '--d': '16s' });
  for (let i = 0; i < 6; i++) {
    const size = between(r, 13, 19);
    const t0 = between(r, -60, 60);
    h += drifter(
      r,
      {
        x: ((i + r()) / 6) * 96 - 4,
        size,
        fall: [16, 26],
        sway: [3, 5],
        swayX: between(r, 4, 9),
        turn: [t0, t0 + between(r, 30, 70)],
      },
      looseFeather(i % 3)
    );
  }
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. Golden light runs
 * down the wing row by row, a golden bird sweeps by, and feathers burst out and
 * float down.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.plumage-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 2);
  // The win's pieces come in lots, as some go behind things in the scene. These
  // are the places of the first ones; what's left goes on top of it all.
  const places = ['.plumage-lit0', '.plumage-lit1', '.plumage-lit2'];
  const layers = drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight).map((lot, i) => {
    // (one lot, in a layer of its own at its place)
    const layer = document.createElement('div');
    layer.className = 'plumage-win';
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

// Golden light runs down the wing row by row, a golden bird sweeps by, and
// feathers burst out and float down.
function drawWin(r, W, H) {
  const light = wingLight(wingFrom(41, W, H).bands, [
    [0, 0.95],
    [1.7, 0.6],
  ]);
  const size = birdSize(W, H);
  /** `n` loose feathers bursting out. */
  const puffs = (n) => Array.from({ length: n }, (_, i) => puffOut(r, looseFeather(i % 3))).join('');
  // (the last ones over the bird)
  return [...light, puffs(22) + soaringBird(W, H, size, paintedBird(size)) + puffs(12)];
}

// ---------------- one thing at a time ----------------

/** The golden bird, `size` px across, its wings beating. */
export const bird = (size) =>
  box(
    size,
    size,
    el('plumage-hover', { left: '-10%', top: '13%', width: '120%', height: '75.6%' }, paintedBird(size * 1.2))
  );

/** A loose feather, `size` px across, floating. v: which one, 0 to 2 (1 has bars). */
export const feather = (size, v = 0) =>
  box(
    size,
    size,
    feathers(['loose']) +
      el(
        'plumage-waft',
        { inset: '0' },
        `<svg class="plumage-whole" viewBox="-58 -58 116 116"><g transform="rotate(28) translate(-2 -51)">${copyOf('loose', v)}</g></svg>`
      )
  );

/** Part of a wing, filling a box of `w` x `h` px: a breeze ruffles it, and light runs down it now and then. Another `seed` lays its feathers another way. */
export function plumage(w, h, seed = 3) {
  const light = wingLight(wingFrom(seed, w, h).bands, [[0, 0.9]], 'plumage-run');
  return box(
    w,
    h,
    wing(
      seed,
      w,
      h,
      light.map((rows) => `<div class="plumage-lit">${rows}</div>`)
    ),
    'plumage-cut'
  );
}

/** One of the long barred feathers a bird flies with, `size` px across, swaying. */
export const flightFeather = (size) =>
  box(
    size,
    size,
    feathers(['long']) +
      el(
        'plumage-waft',
        { inset: '0', '--d': '4.4s' },
        `<svg class="plumage-whole" viewBox="-58 -58 116 116"><g transform="rotate(-24) translate(-3 -52)">${copyOf('long', 1)}</g></svg>`
      )
  );

/** Loose feathers drifting down over a box of `w` x `h` px. */
export function fallingFeathers(w, h) {
  const r = seeded(12);
  const m = Math.min(w, h);
  const n = Math.round(7 + (4 * Math.max(w, h)) / m);
  let out = feathers(['loose']);
  for (let i = 0; i < n; i++) {
    const s = m * between(r, 0.2, 0.36);
    const t0 = between(r, -70, 70);
    out += el(
      'plumage-fall plumage-sway',
      {
        left: `${fx(((i * 0.618) % 1) * w * 1.05 - s * 0.6)}px`,
        width: `${fx(s)}px`,
        height: `${fx(s)}px`,
        '--y0': `${fx(-s * 1.1)}px`,
        '--y1': `${fx(h + s * 0.1)}px`,
        '--rs': fx(r()),
        ...timing(r, 9, 16),
        '--sx': `${fx(m * between(r, 0.05, 0.12))}px`,
        '--r0': deg(t0),
        '--r1': deg(t0 + between(r, 30, 70)),
        '--sd': `${fx(between(r, 2.4, 4))}s`,
        '--sdelay': `${fx(-r() * 4)}s`,
      },
      looseFeather(i % 3)
    );
  }
  return box(w, h, out, 'plumage-cut');
}

/** One of the small round feathers from the top of a wing, `size` px across. */
export const scaleFeather = (size) =>
  box(
    size,
    size,
    feathers(['small']) +
      el(
        'plumage-waft',
        { inset: '0', '--d': '5s' },
        `<svg class="plumage-whole" viewBox="-58 -58 116 116"><g transform="rotate(14) translate(-1 -51)">${copyOf('small', 0)}</g></svg>`
      )
  );

/** A fan of long feathers, `size` px across, opening and closing. */
export function fan(size) {
  const n = 11;
  let out = feathers(['long', 'middle', 'small']);
  // the long ones, from the outside in, then a shorter row over their feet
  for (const [kind, len, count] of [
    ['long', 88, n],
    ['middle', 55, n - 1],
  ])
    for (let i = 0; i < count; i++) {
      const k = i / (count - 1) - 0.5;
      out += `<svg class="plumage-whole plumage-open" viewBox="-78 -100 156 156" style="--a:${deg(k * 132)};--b:${deg(k * 84)}"><g transform="rotate(180) scale(${len / 100})">${copyOf(kind, i % 3)}</g></svg>`;
    }
  return box(
    size,
    size,
    `${out}<svg class="plumage-whole" viewBox="-78 -100 156 156">${featherRow('small', 9, [-7, 5, 100, 21], [7, 5, -100, 21], 5).replace(/rotate\((-?[\d.]+)\)/g, (_, a) => `rotate(${+a + 180})`)}<circle r="8.4" cy="1" style="fill:color-mix(in srgb, var(--accent-2) 70%, var(--bg))"/><circle r="5.6" cy="1" style="fill:var(--accent)"/><path d="M-3 -1.6Q-1 -4 2 -3.4" style="fill:none;stroke:#fff6d2;stroke-width:1.5;stroke-linecap:round"/></svg>`
  );
}

/** A puff of feathers bursting out and floating down, over and over, in a box of `w` x `h` px. */
export function featherPuff(w, h) {
  const r = seeded(8);
  const m = Math.min(w, h);
  let out = feathers(['loose']);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + between(r, -0.2, 0.2);
    const [fw, fh] = [w * between(r, 0.12, 0.42), h * between(r, 0.12, 0.36)];
    const s = m * between(r, 0.24, 0.36);
    const r0 = between(r, -180, 180);
    out += el(
      'plumage-burst',
      {
        width: `${fx(s * 0.655)}px`,
        height: `${fx(s)}px`,
        margin: `${fx(-s / 2)}px 0 0 ${fx(-s * 0.33)}px`,
        '--x': `${fx(Math.cos(a) * fw)}px`,
        '--y': `${fx(Math.sin(a) * fh)}px`,
        '--r0': deg(r0),
        '--r1': deg(r0 + between(r, -140, 140)),
        '--fall': `${fx(h * 0.22)}px`,
        '--delay': `${fx(-between(r, 0, 0.3) - 1)}s`,
      },
      looseFeather(i % 3)
    );
  }
  return box(w, h, out, 'plumage-cut');
}

/** A quill pen writing a flourish by its pot of ink, `size` px across. */
export const quill = (size) =>
  box(
    size,
    size,
    `${feathers(['loose'])}<svg class="plumage-whole" viewBox="0 0 120 120"><path d="M12 101C20 88 30 90 26 100C22 109 13 104 20 97C30 87 44 84 41 96C39 104 33 101 38 95C44 88 54 88 57 97" style="fill:none;stroke:#fff6dc;stroke-width:2;stroke-linecap:round"/>${INK_POT}</svg>` +
      `<svg class="plumage-whole plumage-write" viewBox="0 0 120 120"><g transform="translate(57 97) rotate(214) scale(.98)">${copyOf('loose', 0)}<path d="M-1.7 -1L-1.2 10L1.6 10L1.3 -1L0 -5Z" style="fill:#f7e4b0"/><path d="M0 -5L-1 1.4L1 1.4Z" style="fill:#2a1b06"/></g></svg>`
  );

/** A golden egg in a nest of feathers, `size` px across, glinting. */
export const goldenEgg = (size) =>
  box(
    size,
    size,
    `${feathers(['small', 'middle', 'loose'])}<svg class="plumage-whole" viewBox="-66 -69 132 132">${defs(
      rad(
        'plumage-egg',
        [
          [0, '#fff3c4'],
          [0.42, '#ffd24a'],
          [0.8, '#f09a18'],
          [1, '#b4600c'],
        ],
        0.38,
        0.3,
        0.78
      )
    )}` +
      '<ellipse cy="38" rx="48" ry="9" style="fill:#200c00;fill-opacity:.35"/>' +
      nestRow('middle', 11, 46, 19, 40, 1) +
      '<path d="M0 -52C17 -52 28 -24 28 -4C28 15 16 27 0 27C-16 27 -28 15 -28 -4C-28 -24 -17 -52 0 -52Z" style="fill:url(#plumage-egg)"/><path d="M-16 -20C-14 -32 -9 -41 -3 -43C-7 -36 -11 -26 -12 -15C-12.6 -11 -17 -13 -16 -20Z" style="fill:#fffbe6;fill-opacity:.85"/><path d="M22 -14C24 4 17 19 2 24" style="fill:none;stroke:#ffe08a;stroke-opacity:.6;stroke-width:2;stroke-linecap:round"/>' +
      nestRow('middle', 12, 44, 27, 40, -1) +
      nestRow('small', 11, 33, 33, 30, -1) +
      '</svg>' +
      [
        [68, 18, 15, 0],
        [30, 40, 10, 1.1],
        [62, 47, 9, 1.9],
      ]
        .map(([x, y, s, t]) =>
          sprite(
            'plumage-twinkle',
            (size * x) / 100,
            (size * y) / 100,
            (size * s) / 100,
            (size * s) / 100,
            '-10 -10 20 20',
            `<path d="${SPARKLE}" style="fill:#fffbe6"/>`,
            { '--delay': `${-t}s` }
          )
        )
        .join('')
  );

/** Feathers set out like a sun, `size` px across, turning slowly. */
export const featherSun = (size) =>
  box(
    size,
    size,
    feathers(['long', 'middle', 'small']) +
      [
        ['long', 16, 20, 40, 0],
        ['middle', 14, 12, 31, 0.5],
        ['small', 12, 4, 26, 0],
      ]
        .map(
          ([kind, n, from, len, off], k) =>
            `<svg class="plumage-whole plumage-turn" viewBox="-62 -62 124 124" style="--d:${50 + k * 14}s${k % 2 ? ';animation-direction:reverse' : ''}">${Array.from(
              { length: n },
              (_, i) =>
                `<g transform="rotate(${fx(((i + off) * 360) / n)}) translate(0 ${from})">${copyOf(kind, i % 3, len / 100)}</g>`
            ).join('')}</svg>`
        )
        .join('') +
      '<svg class="plumage-whole" viewBox="-62 -62 124 124"><circle r="9" style="fill:color-mix(in srgb, var(--accent-2) 70%, var(--bg))"/><circle r="6.8" style="fill:var(--accent)"/><path d="M-3.8 -2Q-1.6 -5 2 -4.4" style="fill:none;stroke:#fff6d2;stroke-width:1.5;stroke-linecap:round"/></svg>'
  );

/** A soft down feather, `size` px across, floating. */
export const down = (size) =>
  box(
    size,
    size,
    el(
      'plumage-waft',
      { inset: '0', '--d': '4.8s' },
      `<svg class="plumage-whole" viewBox="-58 -58 116 116"><g transform="rotate(-30) translate(0 -48)">${downFeather(seeded(5))}</g></svg>`
    )
  );

// ---------------- how they're drawn ----------------

/**
 * Something (`svg`, `size` vmin across, `x` % from the left) drifting across
 * the screen: it travels from --y0 to --y1 (falling or rising) in `fall`
 * seconds ([least, most]) while it sways, `swayX` vmin each way in `sway`
 * seconds ([least, most]), and turns from one to the other of the two angles in
 * `turn` (degrees). `inner`: plumage-sway, or plumage-tumble for something that flips
 * over as it goes; `op`: its opacity. One element, two animations (see .plumage-fall
 * in plumage.css). --rs is where it rests when motion is reduced.
 */
function drifter(
  r,
  { x, size, y0 = '-12cqh', y1 = '112cqh', fall, sway, swayX, turn = [0, 0], inner = 'plumage-sway', op = 1 },
  svg
) {
  const r0 = turn[0];
  const r1 = turn[1];
  return el(
    `plumage-fall ${inner}`,
    {
      left: `${fx(x)}%`,
      width: `${fx(size)}cqmin`,
      height: `${fx(size)}cqmin`,
      ...(op < 1 && { opacity: fx(op) }), // depth: nothing here animates opacity, so this sticks
      '--y0': y0,
      '--y1': y1,
      '--rs': fx(r()),
      ...timing(r, fall[0], fall[1]),
      '--sx': `${fx(swayX)}cqmin`,
      '--r0': deg(r0),
      '--r1': deg(r1),
      '--sd': `${fx(between(r, sway[0], sway[1]))}s`,
      '--sdelay': `${fx(-r() * sway[1])}s`,
    },
    svg
  );
}

/**
 * The theme's colours that feathers are mixed from, by name, each as [red,
 * green, blue], as this element has them (a canvas can't use CSS variables).
 */
function featherColours(from = document.documentElement) {
  const root = getComputedStyle(from);
  // "#abc", "#aabbcc" or "rgb(1, 2, 3)" -> [r, g, b]
  const rgb = (c) => {
    if (c[0] !== '#') return (c.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number);
    const x = c.length === 4 ? [...c.slice(1)].map((d) => d + d).join('') : c.slice(1, 7);
    return [0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16));
  };
  return Object.fromEntries(
    ['accent', 'accent-2', 'bg'].map((name) => [name, rgb(root.getPropertyValue(`--${name}`).trim())])
  );
}

/**
 * The golden bird, 270 across and 170 tall about its middle: two wings, which
 * beat (one is the other turned over), and the rest of it. picture(name, cls,
 * style): a picture of a part of it (BIRD, below), 'wing' or 'body',
 * as an element with this class and style.
 */
function goldenBird(picture) {
  /** Where a part of it goes, in parts of the whole. */
  const where = (name) => {
    const [x, y, w, h] = BIRD[name].box;
    const [left, width] = [x + 135, w].map((n) => `${fx(n / 2.7)}%`);
    const [top, height] = [y + 85, h].map((n) => `${fx(n / 1.7)}%`);
    return `left:${left};top:${top};width:${width};height:${height}`;
  };
  return (
    [1, -1].map((side) => picture('wing', 'plumage-wing', `${where('wing')};--s:${side}`)).join('') +
    picture('body', 'plumage-body', where('body'))
  );
}

/**
 * Plumage's wing, W x H px and `pad` more at each side: its rows of feathers
 * from the top down, fanned out about a point far above the screen. Each is
 * { kind, len: how long its feathers are (px), list: [[x, y, turn (deg),
 * scale, variant]] }.
 */
function wingRows(r, W, H, pad) {
  const M = Math.min(W, H);
  const up = Math.max(H * 0.8, W * 1.1); // how far above the screen its rows fan out from
  const side = W / 2 + pad;
  const sag = (y) => up + y - Math.sqrt((up + y) ** 2 - side ** 2); // how much higher a row is at its ends
  const rows = [];
  let y = M * 0.07; // where the row's tips are, in the middle of the screen
  for (;;) {
    const t = y / H;
    const kind = t < 0.42 ? 'small' : t < 0.69 ? 'middle' : 'long';
    const len =
      M * (kind === 'small' ? 0.19 + t * 0.12 : kind === 'middle' ? 0.3 + t * 0.12 : 0.5 + t * 0.14);
    const s = len / 100;
    const { half, slim } = FEATHERS[kind];
    const across = up + y - len * 0.3; // (how far from that point its feathers are side by side)
    const step = (half * (1 + slim) * s * (kind === 'long' ? 0.74 : 0.8)) / across; // the turn from one to the next
    const n = Math.ceil(Math.asin(side / (up + y - len)) / step) + 1;
    const list = [];
    for (let i = -n; i <= n; i++) {
      const a = (i + (rows.length % 2) / 2 + between(r, -0.12, 0.12)) * step;
      const base = up + y - len + between(r, -0.03, 0.03) * len;
      list.push([
        W / 2 + Math.sin(a) * base,
        Math.cos(a) * base - up,
        (-a * 180) / Math.PI + between(r, -4, 4),
        s * between(r, 0.95, 1.06),
        Math.floor(r() * 3),
      ]);
    }
    rows.push({ kind, len, list });
    if (y - len * 0.5 - sag(y) > H) return rows;
    y += len * (kind === 'small' ? 0.38 : kind === 'middle' ? 0.33 : 0.34);
  }
}

/**
 * The wing in three bands, one for each kind of feather, over a place W x H
 * px. Each is painted as one picture, so a phone has only three big layers to
 * move and keep in memory (too many made it drop parts of the game from the
 * screen), and sways from its top, a little behind the one above, like a
 * breeze. Bottom rows come first, so each row's tips lie over the bases of the
 * row below; the bottom band comes first for the same reason.
 * Gives { pad, bands: [{ kind, k, top, height, rows }] }: the rows as in
 * wingRows, measured from the band's own corner; the bands begin `pad` px to
 * the left of the place and end as far to its right, so that their swaying
 * never shows an edge.
 */
function wingBands(r, W, H) {
  const M = Math.min(W, H);
  const pad = Math.max(24, M * 0.07);
  const all = wingRows(r, W, H, pad);
  const bands = ['long', 'middle', 'small'].map((kind, k) => {
    const rows = all.filter((row) => row.kind === kind).reverse();
    const ys = rows.flatMap((row) => row.list.map((f) => f[1]));
    const top = Math.max(-M * 0.1, Math.min(...ys) - M * 0.02);
    const bottom = Math.min(H + M * 0.03, Math.max(...ys) + Math.max(...rows.map((row) => row.len)) * 1.2);
    return {
      kind,
      k,
      top,
      height: bottom - top,
      rows: rows.map((row) => ({
        kind,
        len: row.len,
        list: row.list.map(([x, y, ...rest]) => [x + pad, y - top, ...rest]),
      })),
    };
  });
  return { pad, bands };
}

/**
 * Golden light running down a wing row by row, on the tips of its feathers
 * (the part of each that shows: the next one lies over its right side). Gives
 * the light for each of its bands, one layer a row, as big as the row.
 * times: [when it starts (s), how strong it is] for each time it runs down.
 */
function wingLight(bands, times, cls = 'plumage-glit') {
  const count = bands.reduce((n, band) => n + band.rows.length, 0);
  let row = count; // (the rows go from the bottom of the wing up)
  // (the light of one band)
  return bands.map((band) =>
    band.rows
      // (the light of one row)
      .map(({ kind, len, list }) => {
        row--;
        const { half, slim, tip } = FEATHERS[kind];
        const [xs, ys] = [list.map((f) => f[0]), list.map((f) => f[1])];
        const [x0, y0] = [Math.min(...xs), Math.min(...ys)];
        let glow = '';
        let edge = '';
        for (const [x, y, turn, s] of list) {
          const angle = (turn * Math.PI) / 180;
          const [cos, sin] = [Math.cos(angle) * s, Math.sin(angle) * s];
          /** Points round the feather's tip: at these angles, `k` of the way out to its edge. */
          const round = (angles, k) =>
            angles.map((a) => {
              const c = Math.cos((a * Math.PI) / 180);
              const u = half * c * k * (c > 0 ? 1 : slim);
              const v = tip + (100 - tip) * Math.sin((a * Math.PI) / 180) * k;
              return [x + u * cos - v * sin, y + u * sin + v * cos];
            });
          const outer = round([42, 64, 86, 108, 130, 152, 174], 1);
          const back = [152, 130, 108, 86, 64];
          glow += `M${throughPoints([...outer, ...round(back, 0.6), outer[0]])}Z`;
          edge += `M${throughPoints([...outer, ...round(back, 0.84), outer[0]])}Z`;
        }
        const box = [
          x0 - len * 0.35,
          y0 + len * 0.4,
          Math.max(...xs) - x0 + len * 0.7,
          Math.max(...ys) - y0 + len * 0.72,
        ].map(fx);
        const inner = `<path d="${glow}" style="fill:#ffe08a;fill-opacity:.5"/><path d="${edge}" style="fill:#fff6d2"/>`;
        return (
          times
            // (one time that it lights up)
            .map(([t, o]) =>
              sprite(cls, ...box, box.join(' '), inner, {
                '--t': `${fx(t + (row / count) * 1.4)}s`,
                '--o': o,
                '--dur': '0.8s',
                '--dots': 1.3,
              })
            )
            .join('')
        );
      })
      .join('')
  );
}

/** How wide the golden bird is in a win on a screen W x H px. */
const birdSize = (W, H) => Math.min(W * 1.15, Math.min(W, H) * 1.25);

/** The bird (goldenBird's HTML), `size` px wide, sweeping up over a place W x H px from its bottom left. */
const soaringBird = (W, H, size, bird) =>
  el(
    'plumage-soar',
    {
      width: `${fx(size)}px`,
      height: `${fx((size * 170) / 270)}px`,
      '--x0': `${fx(-size * 0.45)}px`,
      '--y0': `${fx(H + size * 0.2)}px`,
      '--x1': `${fx(W * 0.5 - size * 0.42)}px`,
      '--y1': `${fx(H * 0.42 - size * 0.31)}px`,
      '--x2': `${fx(W - size * 0.3)}px`,
      '--y2': `${fx(-size)}px`,
    },
    bird
  );

/** A loose feather (its picture) bursting out of the middle, then floating down. */
function puffOut(r, picture) {
  const a = r() * Math.PI * 2;
  const far = between(r, 14, 55);
  const size = between(r, 14, 24);
  const r0 = between(r, -180, 180);
  return el(
    'plumage-puff',
    {
      width: `${fx(size * 0.597)}cqmin`, // (the picture's shape: STAMP, below)
      height: `${fx(size)}cqmin`,
      margin: `${fx(-size / 2)}cqmin 0 0 ${fx(-size * 0.3)}cqmin`,
      '--x': `${fx(Math.cos(a) * far)}cqmin`,
      '--y': `${fx(Math.sin(a) * far)}cqmin`,
      '--r0': deg(r0),
      '--r1': deg(r0 + between(r, -160, 160)),
      '--fall': `${fx(between(r, 25, 45))}cqh`,
      '--t': `${fx(0.75 + r() * 0.35)}s`,
      '--d': `${fx(between(r, 2.3, 3))}s`,
    },
    picture
  );
}

/** A blank canvas. */
function newCanvas(w, h) {
  return Object.assign(document.createElement('canvas'), { width: w, height: h });
}

// A feather hangs from its base at 0,0 and is 100 units long. There are four
// kinds, each in three variants, drawn once each and stamped all over: the
// small round ones that cover the top of a wing, the middling ones below them,
// the long barred ones a bird flies with, and loose ones, with their bare quill
// and the down at its foot.
//   half     how far its wider side reaches from the shaft; `slim`: the other side's share of that
//   foot     where its vane begins, below the bare quill
//   widest   where it's at its full width; from `tip` on, it's rounded off
const FEATHERS = {
  small: { half: 27, slim: 0.94, foot: 0, widest: 58, tip: 60 },
  middle: { half: 19, slim: 0.86, foot: 0, widest: 62, tip: 70 },
  long: { half: 14.5, slim: 0.62, foot: 0, widest: 46, tip: 82 },
  loose: { half: 14, slim: 0.72, foot: 15, widest: 56, tip: 74 },
};

const BENDS = [1.8, -1.4, 2.6];

// where the vane is split, on each variant: [side, how far down it]
const SPLITS = {
  small: [[], [[1, 78]], []],
  middle: [[[1, 74]], [], [[-1, 80]]],
  long: [
    [[1, 78]],
    [
      [1, 88],
      [-1, 81],
    ],
    [[1, 71]],
  ],
  loose: [
    [[1, 62]],
    [
      [-1, 58],
      [1, 81],
    ],
    [
      [1, 47],
      [1, 70],
    ],
  ],
};

/** A curve through these points as path data, rounding every one but the corners ([x, y, true]). */
function throughPoints(pts) {
  let d = '';
  for (let i = 0; i < pts.length; i++) {
    const [x, y, corner] = pts[i];
    const next = pts[i + 1];
    if (!i || corner || !next) d += `${i ? 'L' : ''}${fx(x)} ${fx(y)}`;
    else {
      const end = next[2] ? next : [(x + next[0]) / 2, (y + next[1]) / 2];
      d += `Q${fx(x)} ${fx(y)} ${fx(end[0])} ${fx(end[1])}`;
    }
  }
  return d;
}

const featherShapes = {};

/** The shapes of a feather, as SVG path data (see makeFeatherShape). */
function featherShape(kind, v) {
  return (featherShapes[kind + v] ??= makeFeatherShape(kind, v));
}

/**
 * Work out the shapes of variant v (0-2) of a kind of feather: its outline, the
 * side in the shade, its shaft, the fine barbs in its vane and those sticking
 * out of its edges, the bars across it, the dark heart of a small one, the pale
 * rim of its tip and the down at a loose one's foot.
 */
function makeFeatherShape(kind, v) {
  const { half, slim, foot, widest, tip } = FEATHERS[kind];
  const bend = BENDS[v] * (kind === 'loose' ? 4 : 1);
  const cx = (y) => bend * (y / 100) ** 2; // the shaft curves a little
  /** How wide a side (1 or -1) is, y down the feather. */
  const width = (y, side) => {
    const w =
      y <= tip
        ? Math.sin((Math.PI / 2) * Math.min(1, Math.max(0.004, (y - foot) / (widest - foot)))) ** 0.6
        : Math.sqrt(Math.max(0, 1 - ((y - tip) / (100 - tip)) ** 2));
    return half * w * (side > 0 ? 1 : slim);
  };
  const slope = kind === 'small' ? 0.55 : 0.95; // the barbs run out from the shaft and down to the edge
  /** A point of the edge, y down it. */
  const at = (y, side) => [cx(y) + side * width(y, side), y];
  /** The outline down one side, with its splits: thin gaps between two barbs. */
  const edge = (side) => {
    const pts = [];
    const cuts = SPLITS[kind][v].filter(([s]) => s === side).map(([, y]) => y);
    const ys = [];
    for (let y = foot; y < tip; y += 6) ys.push(y);
    for (let a = 0; a <= 90; a += 12.86) ys.push(tip + (100 - tip) * Math.sin((a * Math.PI) / 180));
    ys.forEach((y, i) => {
      const cut = cuts.find((c) => c <= y && c > (ys[i - 1] ?? 0));
      if (cut) {
        const w = width(cut, side);
        pts.push([...at(cut - 0.6, side), true]);
        pts.push([cx(cut) + side * w * 0.42, cut - w * 0.58 * slope, true]);
        pts.push([...at(cut + 1.8, side), true]);
        if (y < cut + 3) return;
      }
      pts.push(at(y, side));
    });
    return pts;
  };
  const R = edge(1);
  const shaftLine = [];
  for (let y = 0; y <= 96; y += 4) shaftLine.push([cx(y), y]);
  const down = shaftLine.filter(([, y]) => y >= foot);
  const outline = `M${throughPoints([...R, ...edge(-1).reverse()])}Z`;
  const shadowSide = `M${throughPoints([...R, ...down.reverse().map(([x, y]) => [x, y, true])])}Z`;
  /** A point on the way along the barb that starts y down the shaft: k = 0 at the shaft, 1 at the edge. */
  const barb = (y, side, k) => {
    // (where it meets the edge: found by halving the way there, again and again)
    let [near, end] = [y, 100];
    for (let i = 0; i < 12; i++) {
      const m = (near + end) / 2;
      if (m - y < width(m, side) * slope) near = m;
      else end = m;
    }
    return [
      cx(y) + (cx(end) + side * width(end, side) - cx(y)) * k,
      y + (end - y) * (k * 0.75 + k * k * 0.25),
    ];
  };
  /** A point as path data. */
  const P = ([x, y]) => `${fx(x)} ${fx(y)}`;
  let barbs = '';
  let fringe = '';
  for (let y = foot + 5; y < 90; y += kind === 'small' ? 4.4 : 3.2)
    for (const side of [1, -1])
      barbs += `M${P(barb(y, side, 0))}Q${P(barb(y, side, 0.5))} ${P(barb(y, side, 0.94))}`;
  let k = v * 7;
  for (let y = foot + 4; y < 86; y += 2.1)
    for (const side of [1, -1]) {
      const [x0, y0] = barb(y, side, 0.95);
      const len = 0.4 + ((k++ * 37) % 10) / 13; // uneven
      fringe += `M${P([x0, y0])}l${fx(side * 1.5 * len)} ${fx(1.7 * len)}`;
    }
  // the bars across a long feather: bands between two barbs, their edges a little uneven
  let bars = '';
  const at0 = kind === 'long' ? [14, 28, 42, 55, 67] : kind === 'loose' && v === 1 ? [40, 54, 67] : [];
  at0.forEach((y, i) => {
    const thick = 5.6 - i * 0.35;
    for (const side of [1, -1]) {
      const a = [0, 0.3, 0.62, 0.85, 1].map((q, n) => [
        ...barb(y + (n % 2 ? 0.8 : -0.4), side, q),
        n % 4 === 0,
      ]);
      const b = [1, 0.8, 0.5, 0.25, 0].map((q, n) => [
        ...barb(y + thick + (n % 2 ? 0.9 : -0.5), side, q),
        n % 4 === 0,
      ]);
      bars += `M${throughPoints([...a, ...b])}Z`;
    }
  });
  // a small feather's dark heart, tapering up its shaft
  const heart =
    kind === 'small'
      ? `M${P([cx(20), 20])}C${P([cx(40) + 9, 42])} ${P([cx(60) + 17, 60])} ${P([cx(78) + 9, 76])}Q${P([cx(86), 88])} ${P([cx(78) - 8.4, 76])}C${P([cx(60) - 16, 60])} ${P([cx(40) - 8.4, 42])} ${P([cx(20), 20])}Z`
      : '';
  // the light catching the very edge of the tip
  const rimmed = [];
  for (let a = 8; a <= 172; a += 11.7) {
    const c = Math.cos((a * Math.PI) / 180);
    const y = tip + (99 - tip) * Math.sin((a * Math.PI) / 180);
    rimmed.push([cx(y) + (half - 0.9) * c * (c > 0 ? 1 : slim), y]);
  }
  const rim = `M${throughPoints(rimmed)}`;
  // a loose feather's down: soft curling barbs at the foot of its vane
  let fluff = '';
  if (kind === 'loose')
    for (let i = 0; i < 22; i++) {
      const y = foot - 3 + i * 0.95;
      const side = i % 2 ? 1 : -1;
      const l = 7 + ((i * 29) % 7);
      fluff += `M${P([cx(y), y])}q${fx(side * l * 0.7)} ${fx(-1.5 + (i % 3))} ${fx(side * l)} ${fx(4 + ((i * 13) % 5))}`;
    }
  // the shaft, thinning out towards the tip
  const thick = kind === 'small' ? 1 : 1.5;
  const way = shaftLine.map(([x, y]) => [x, y, thick * (1 - y / 104)]);
  const shaft = `M${throughPoints([...way.map(([x, y, w]) => [x + w / 2, y]), ...way.reverse().map(([x, y, w]) => [x - w / 2, y])])}Z`;
  return { outline, shadowSide, barbs, fringe, bars, heart, rim, fluff, shaft };
}

// each kind's colours, one line for each variant, down the feather: [how far, colour, colour, share of the first]
const FEATHER_SHADES = {
  small: [
    [
      [0.3, 'bg', 'accent-2', 0.8],
      [0.72, 'accent-2', 'bg', 0.5],
      [1, 'accent', 'accent-2', 0.72],
    ],
    [
      [0.3, 'bg', 'accent-2', 0.85],
      [0.72, 'accent-2', 'bg', 0.42],
      [1, 'accent', 'accent-2', 0.5],
    ],
    [
      [0.3, 'bg', 'accent-2', 0.75],
      [0.74, 'accent-2', 'bg', 0.56],
      [1, 'accent', '#fff', 0.9],
    ],
  ],
  middle: [
    [
      [0.2, 'accent-2', 'bg', 0.45],
      [0.6, 'accent-2', 'bg', 0.78],
      [1, 'accent', '#fff', 0.92],
    ],
    [
      [0.2, 'accent-2', 'bg', 0.4],
      [0.62, 'accent', 'accent-2', 0.4],
      [1, 'accent', 'accent-2', 0.85],
    ],
    [
      [0.2, 'accent-2', 'bg', 0.5],
      [0.6, 'accent', 'accent-2', 0.25],
      [1, 'accent', '#fff', 0.82],
    ],
  ],
  long: [
    [
      [0, 'accent-2', 'bg', 0.5],
      [0.55, 'accent', 'accent-2', 0.45],
      [1, 'accent', '#fff', 0.72],
    ],
    [
      [0, 'accent-2', 'bg', 0.45],
      [0.55, 'accent', 'accent-2', 0.65],
      [1, 'accent', '#fff', 0.8],
    ],
    [
      [0, 'accent-2', 'bg', 0.55],
      [0.6, 'accent', 'accent-2', 0.3],
      [1, 'accent', '#fff', 0.85],
    ],
  ],
  loose: [
    [
      [0.1, 'accent-2', '#fff', 0.72],
      [0.5, 'accent', 'accent-2', 0.8],
      [1, 'accent', '#fff', 0.7],
    ],
    [
      [0.1, 'accent-2', '#fff', 0.8],
      [0.5, 'accent', 'accent-2', 0.55],
      [1, 'accent', '#fff', 0.88],
    ],
    [
      [0.1, 'accent-2', '#fff', 0.6],
      [0.5, 'accent', 'accent-2', 0.92],
      [1, 'accent', '#fff', 0.6],
    ],
  ],
};

/**
 * Two colours mixed (`share` of a, the rest b) at the opacity `alpha`, as a
 * colour a canvas takes: "rgba(…)". Each is a name in `colours`, the theme's
 * own: { accent, 'accent-2', bg }, each [red, green, blue] (a canvas can't use
 * CSS variables, and a worker can't read them); or '#fff', white.
 */
function blend(colours, a, b = a, share = 1, alpha = 1) {
  const [A, B] = [a, b].map((name) => (name === '#fff' ? [255, 255, 255] : colours[name]));
  return `rgba(${A.map((x, i) => Math.round(x * share + B[i] * (1 - share))).join(',')},${alpha})`;
}

/**
 * Draw a feather on canvas context c, from 0,0 down: the caller positions and turns it. kind, v:
 * which one (see featherShape); colours: the theme's (see blend).
 */
function drawFeather(c, kind, v, colours) {
  const f = featherShape(kind, v);
  const small = kind === 'small';
  const pale = blend(colours, 'accent', '#fff', 0.4);
  const dark = blend(colours, 'bg', 'accent-2', 0.8);
  const grad = c.createLinearGradient(0, 0, 0, 100);
  for (const [k, a, b, share] of FEATHER_SHADES[kind][v]) grad.addColorStop(k, blend(colours, a, b, share));
  /** Fill a shape, or draw its lines `w` wide, in a colour at an opacity. */
  const paint = (d, colour, o, w) => {
    if (!d) return;
    c.globalAlpha = o;
    c.fillStyle = c.strokeStyle = colour;
    c.lineWidth = w ?? 1;
    c[w ? 'stroke' : 'fill'](new Path2D(d));
  };
  c.lineCap = c.lineJoin = 'round';
  paint(f.fluff, pale, 0.75, 0.9);
  paint(f.fringe, grad, 0.6, 0.5);
  paint(f.outline, grad, 1);
  paint(f.heart, dark, 0.42);
  paint(f.bars, dark, 0.46);
  paint(f.shadowSide, dark, 0.2);
  paint(f.barbs, dark, 0.13, 0.55);
  paint(f.rim, pale, small ? 0.8 : 0.5, small ? 1.7 : 1.1);
  paint(f.shaft, pale, 0.9);
  c.globalAlpha = 1;
}

// a stamp's box, in feather units: [left, top, width, height] about the feather's base
const STAMP = [-37, -9, 74, 124];

/**
 * Feathers drawn once each with their shadows, as small canvases, in the
 * theme's `colours` (see blend): everything else stamps copies of these, which
 * is far quicker than drawing every barb of every feather. sizes: { kind:
 * pixels per unit }; dark: how dark the shadows are. Gives { kind: [the three
 * variants] }.
 */
function featherSprites(sizes, colours, dark = 0.8) {
  return Object.fromEntries(
    Object.entries(sizes).map(([kind, k]) => [
      kind,
      [0, 1, 2].map((v) => {
        const c = newCanvas(Math.ceil(STAMP[2] * k), Math.ceil(STAMP[3] * k));
        const ctx = c.getContext('2d');
        ctx.setTransform(k, 0, 0, k, -STAMP[0] * k, -STAMP[1] * k);
        // the shadow: below it; or all round a loose one, which is seen turned every way
        ctx.shadowColor = `rgba(32,12,0,${dark})`;
        ctx.shadowBlur = (kind === 'loose' ? 5 : 8) * k;
        ctx.shadowOffsetY = (kind === 'loose' ? 0 : 4) * k;
        ctx.fill(new Path2D(featherShape(kind, v).outline));
        ctx.shadowColor = 'transparent';
        drawFeather(ctx, kind, v, colours);
        return c;
      }),
    ])
  );
}

/** Stamp a feather from featherSprites on canvas context c: its base at (x, y), turned (deg), 100 * scale long. */
function stamp(c, picture, x, y, turn, scale) {
  c.save();
  c.translate(x, y);
  c.rotate((turn * Math.PI) / 180);
  c.scale(scale, scale);
  c.drawImage(picture, ...STAMP);
  c.restore();
}

/**
 * One of a wing's bands: rows of feathers on a canvas `w` by `h` CSS pixels,
 * and the light over them. A canvas is a plain picture once drawn, so moving
 * it costs the phone almost nothing. `rows` come bottom row first, each lying
 * over the one under it: { kind, list: [[x, y, turn (deg), scale, variant]] }.
 * The light is in the terms of the whole place, W x H px, in which the canvas
 * starts at left, top.
 */
function paintBand({ w, h, rows, left, top }, sprites, colours, { W, H, dpr }) {
  const canvas = newCanvas(Math.round(w * dpr), Math.round(h * dpr));
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  for (const { kind, list } of rows)
    for (const [x, y, turn, scale, v] of list) stamp(ctx, sprites[kind][v], x, y, turn, scale);
  // a warm glow from the top left, and darker edges
  ctx.globalCompositeOperation = 'source-atop';
  ctx.translate(-left, -top);
  // a CSS-style elliptical gradient with its middle at (fx0, fy0), in parts of the window, reaching
  // the farthest corner; stops: [how far out (0 to 1), colour] each
  const glow = (fx0, fy0, stops) => {
    const cx = W * fx0;
    const cy = H * fy0;
    const rx = Math.max(cx, W - cx) * Math.SQRT2;
    const ry = Math.max(cy, H - cy) * Math.SQRT2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(rx / ry, 1);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, ry);
    stops.forEach(([o, c]) => g.addColorStop(o, c));
    ctx.fillStyle = g;
    // the whole band, not just the place: it's wider, so that its swaying
    // never shows an edge, and that overhang must be shaded too
    ctx.fillRect(-1e4, -1e4, 2e4, 2e4);
    ctx.restore();
  };
  glow(0.5, 0.5, [
    [0.4, blend(colours, 'bg', 'bg', 1, 0)],
    [1, blend(colours, 'bg', 'bg', 1, 0.6)],
  ]);
  glow(0.3, 0.3, [
    [0, 'rgba(255,240,190,.12)'],
    [0.55, 'rgba(255,240,190,0)'],
  ]);
  return canvas;
}

// Seen from above as it flies up the screen, about 0,0: 270 across and 170
// tall. It's painted in two pictures, one wing (for both sides) and the rest,
// each a list of rows of feathers and plain shapes, in the order they're
// painted:
//   [kind, how many, from, to, up]   a row of feathers along a curve: `from` and
//            `to` say where the first and last are, [x, y, turn (deg), length],
//            and `up` how far the row bulges upward in between
//   [colours, shape, line]   a shape in these colours (as blend takes them, or
//            one CSS colour); line: only its outline, this wide
const BIRD = {
  wing: {
    box: [-6, -58, 152, 114], // [left, top, width, height]
    parts: [
      ['long', 8, [80, -31, -84, 52], [50, -28, -27, 51], 5],
      ['long', 8, [50, -27, -24, 48], [9, -10, 0, 38], 4],
      ['middle', 9, [82, -32, -80, 29], [54, -31, -32, 28], 4],
      ['middle', 8, [52, -30, -26, 27], [9, -13, -2, 24], 4],
      ['small', 9, [86, -33, -76, 15], [54, -34, -34, 17], 3],
      ['small', 10, [54, -34, -30, 18], [7, -16, -4, 17], 4],
      ['small', 9, [86, -35, -72, 10], [55, -38, -34, 12], 2],
      ['small', 11, [55, -38, -28, 13], [7, -20, -2, 13], 4],
      // its front edge
      [
        ['accent-2', 'bg', 0.7],
        'M5 -21C20 -30 34 -38 52 -42.4C66 -45 80 -41 90 -34.4C78 -38 66 -40 53 -38C37 -34 20 -26 6 -17Z',
      ],
      [['accent'], 'M6 -21C20 -30 34 -38 52 -42C66 -44.6 79 -41 88 -35', 1.3],
    ],
  },
  body: {
    box: [-52, -72, 104, 184],
    parts: [
      ['long', 9, [-5, 20, 34, 58], [5, 20, -34, 58], -6],
      ['middle', 7, [-7, 15, 24, 30], [7, 15, -24, 30], -4],
      [
        ['accent-2', 'bg', 0.55],
        'M0 -44C8 -38 13.6 -24 13 -8C12 8 7 20 0 24C-7 20 -12 8 -13 -8C-13.6 -24 -8 -38 0 -44Z',
      ],
      ['small', 5, [-8, 4, 15, 18], [8, 4, -15, 18], -2],
      ['small', 6, [-10.5, -3, 15, 18], [10.5, -3, -15, 18], -2],
      ['small', 7, [-12, -11, 15, 18], [12, -11, -15, 18], -2],
      ['small', 7, [-11.5, -19, 15, 18], [11.5, -19, -15, 18], -2],
      ['small', 6, [-9.5, -26, 15, 18], [9.5, -26, -15, 18], -2],
      // the golden neck
      ['middle', 6, [-7, -32, 18, 15], [7, -32, -18, 15], -1.6],
      ['middle', 5, [-6.4, -37, 18, 14], [6.4, -37, -18, 14], -1.6],
      ['middle', 5, [-5.6, -42, 18, 12], [5.6, -42, -18, 12], -1.6],
      // its beak, its head and its eyes
      ['#ffe9ae', 'M-2.7 -53C-2.6 -58.6 -1.4 -62.6 0 -64.6C1.4 -62.6 2.6 -58.6 2.7 -53Z'],
      [
        '#9c6a35',
        'M-1.3 -60C-1 -62.4 -.5 -63.8 0 -64.6C1.4 -62.6 2.6 -58.6 2.7 -53H0C.4 -56 .3 -58.6 -1.3 -60Z',
      ],
      [
        ['accent'],
        'M0 -56.4C4.6 -56.4 7.8 -52 7.6 -46.4C7.4 -41 4 -36.6 0 -35C-4 -36.6 -7.4 -41 -7.6 -46.4C-7.8 -52 -4.6 -56.4 0 -56.4Z',
      ],
      [['accent-2', 'accent', 0.4], 'M0 -56.4C4.6 -56.4 7.8 -52 7.6 -46.4C7.4 -41 4 -36.6 0 -35Z'],
      [
        ['#fff', 'accent', 0.7],
        'M-2 -55C-4.6 -50 -4.4 -44 -2.6 -39M2 -55C4.6 -50 4.4 -44 2.6 -39M0 -54V-38',
        0.8,
      ],
      ['#4a2408', 'M-6.4 -51.4Q-7.8 -47 -6.6 -42.4M6.4 -51.4Q7.8 -47 6.6 -42.4', 1.7],
      ['#1c0e02', 'M-6.5 -48.6h.01M6.5 -48.6h.01', 3.4],
      ['#ffffff', 'M-6.9 -49.4h.01M6.1 -49.4h.01', 1.1],
    ],
  },
};

/** Paint a part of the bird ('wing' or 'body') on a canvas, `k` pixels to a unit, with a soft shadow under it. */
function paintBird(name, k, colours) {
  const { box, parts } = BIRD[name];
  const layer = newCanvas(Math.ceil(box[2] * k), Math.ceil(box[3] * k));
  const c = layer.getContext('2d');
  c.setTransform(k, 0, 0, k, -box[0] * k, -box[1] * k);
  c.lineCap = 'round';
  const sprites = featherSprites({ long: k * 0.58, middle: k * 0.32, small: k * 0.2 }, colours, 0.5);
  for (const [a, b, ...rest] of parts) {
    if (typeof b === 'string') {
      c.fillStyle = c.strokeStyle = typeof a === 'string' ? a : blend(colours, ...a);
      [c.lineWidth] = rest;
      c[rest.length ? 'stroke' : 'fill'](new Path2D(b));
      continue;
    }
    const [from, to, up] = rest;
    for (let i = 0; i < b; i++) {
      const t = i / (b - 1);
      const [x, y, turn, len] = from.map((n, q) => n + (to[q] - n) * t);
      stamp(c, sprites[a][i % 3], x, y - up * Math.sin(t * Math.PI), turn, len / 100);
    }
  }
  const canvas = newCanvas(layer.width, layer.height);
  const ctx = canvas.getContext('2d');
  Object.assign(ctx, { shadowColor: 'rgba(26,10,0,.75)', shadowBlur: 9 * k, shadowOffsetY: 6 * k });
  ctx.drawImage(layer, 0, 0);
  return canvas;
}

/** The feathers a band is painted with (it has one kind), sharp enough for its biggest. */
function bandSprites({ rows }, colours, dpr) {
  const biggest = Math.max(...rows.flatMap(({ list }) => list.map((f) => f[3])));
  return featherSprites({ [rows[0].kind]: biggest * dpr }, colours);
}

// a four-point sparkle (viewBox -10..10)
const SPARKLE = 'M0-10C1 -2 2-1 10 0 2 1 1 2 0 10-1 2-2 1-10 0-2-1-1-2 0-10Z';
// Hundreds of feathers are too many for SVG: a wing and the bird are painted on
// canvases instead, each by an element of this file's own, <plumage-paint>,
// once it's on a page. One at a time, with a frame between one and the next, so
// that the page never waits for them.
let latest = {}; // (the last wing worked out: its bands are asked for again and again)
/** wingBands for the wing grown from `seed` over a place W x H px. */
function wingFrom(seed, W, H) {
  const key = `${seed} ${W} ${H}`;
  if (latest.key !== key) latest = { key, ...wingBands(seeded(+seed), +W, +H) };
  return latest;
}
/** What it can paint, by name. Each is given what the element's data says, the theme's colours and how sharp to paint. */
const PAINTINGS = {
  /** A band (see wingBands) of a wing over a place w x h px, grown from a seed. */
  tier({ seed, w, h, k }, colours, dpr) {
    const [W, H] = [+w, +h];
    const { pad, bands } = wingFrom(seed, W, H);
    const { top, height, rows } = bands[k];
    const band = { w: W + 2 * pad, h: height, left: -pad, top, rows };
    return paintBand(band, bandSprites(band, colours, dpr), colours, { W, H, dpr });
  },
  /** A part of the bird, `size` px across: its 'wing' or its 'body'. */
  bird: ({ part, size }, colours, dpr) => paintBird(part, (size / 270) * dpr, colours),
};
/** An element that paints one of them (`what`) from this data. cls, style: its class and its CSS. */
const painting = (what, data, cls = '', style = '') =>
  `<plumage-paint class="${cls}" style="${style}" data-what="${what}"${Object.entries(data)
    .map(([name, value]) => ` data-${name}="${typeof value === 'number' ? fx(value) : value}"`)
    .join('')}></plumage-paint>`;
let turns = Promise.resolve(); // (over once all those waiting have been painted)
if (typeof customElements !== 'undefined' && !customElements.get('plumage-paint'))
  customElements.define(
    'plumage-paint',
    class extends HTMLElement {
      /** It's on a page: it's painted when its turn comes, if it's still there. */
      connectedCallback() {
        /** Paint it, then let the next one have its turn. */
        const paint = (done) => {
          const { what, ...data } = this.dataset;
          if (this.isConnected && !this.firstChild)
            this.append(PAINTINGS[what](data, featherColours(this), Math.min(devicePixelRatio || 1, 1.5)));
          done();
        };
        turns = turns.then(
          () =>
            new Promise((done) =>
              this.isConnected ? requestAnimationFrame(() => setTimeout(paint, 0, done)) : done()
            )
        );
      }
    }
  );
/** A wing over a place W x H px, grown from `seed`: its three bands, each with something of its own over it. */
function wing(seed, W, H, over) {
  const { pad, bands } = wingFrom(seed, W, H);
  return bands
    .map(({ k, top, height }) =>
      el(
        'plumage-frow',
        {
          top: `${fx(top)}px`,
          left: `${fx(-pad)}px`,
          width: `${fx(W + 2 * pad)}px`,
          height: `${fx(height)}px`,
          '--delay': `${fx(k * 1.3 - 4)}s`,
        },
        painting('tier', { seed, w: W, h: H, k }) + over[k]
      )
    )
    .join('');
}
/** The bird, `size` px across (needs a place 270 : 170). */
const paintedBird = (size) => goldenBird((part, cls, style) => painting('bird', { part, size }, cls, style));

/** The gradients that SVG feathers (featherArt) are filled with: put these on the page before them. */
const featherInk = () => {
  /** One of the theme's colours by name, or white. */
  const color = (name) => (name === '#fff' ? name : `var(--${name})`);
  return defs(
    Object.entries(FEATHER_SHADES)
      .flatMap(([kind, shades]) =>
        shades.map(
          (stops, v) =>
            `<linearGradient id="plumage-plume-${kind}${v}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="100">${stops
              .map(
                ([at, a, b, share]) =>
                  `<stop offset="${at}" style="stop-color:color-mix(in srgb, ${color(a)} ${fx(share * 100)}%, ${color(b)})"/>`
              )
              .join('')}</linearGradient>`
        )
      )
      .join('')
  );
};
/**
 * One of the wing's feathers as SVG, 100 long, hanging from 0,0: the same as drawFeather
 * paints (needs featherInk on the page). fine: how much of its fine detail to
 * draw: 1: its barbs; 2: those sticking out of its edges too, for a big one.
 */
function featherArt(kind, v, fine = 0) {
  const f = featherShape(kind, v);
  const ink = `url(#plumage-plume-${kind}${v})`;
  const pale = 'color-mix(in srgb, var(--accent) 40%, #fff)';
  const dark = 'color-mix(in srgb, var(--bg) 80%, var(--accent-2))';
  const small = kind === 'small';
  /** A shape filled with a colour, at an opacity. */
  const fill = (d, c, o = 1) => (d ? `<path d="${d}" style="fill:${c};fill-opacity:${o}"/>` : '');
  /** Lines of a colour, an opacity and a width. */
  const line = (d, c, o, w) =>
    d
      ? `<path d="${d}" style="fill:none;stroke:${c};stroke-opacity:${o};stroke-width:${w};stroke-linecap:round"/>`
      : '';
  return (
    line(f.fluff, pale, 0.75, 0.9) +
    (fine > 1 ? line(f.fringe, ink, 0.6, 0.5) : '') +
    fill(f.outline, ink) +
    fill(f.heart, dark, 0.42) +
    fill(f.bars, dark, 0.46) +
    fill(f.shadowSide, dark, 0.2) +
    (fine ? line(f.barbs, dark, 0.13, 0.55) : '') +
    line(f.rim, pale, small ? 0.8 : 0.5, small ? 1.7 : 1.1) +
    fill(f.shaft, pale, 0.9)
  );
}
/** Feathers in a row along a curve: n of them from [x, y, turn (deg), length] to another, bulging by `up`. */
function featherRow(kind, n, from, to, up = 0) {
  let out = '';
  for (let i = 0; i < n; i++) {
    const t = n > 1 ? i / (n - 1) : 0;
    const [x, y, turn, len] = from.map((a, k) => a + (to[k] - a) * t);
    out += `<g transform="translate(${fx(x)} ${fx(y - up * Math.sin(t * Math.PI))}) rotate(${fx(turn)}) scale(${fx(len / 100)})">${featherArt(kind, i % 3)}</g>`;
  }
  return out;
}
/** The gradients and feathers that the pictures here are made of, each drawn once for the others to stamp (see `copyOf`): put this before them. kinds: the ones needed. */
const feathers = (kinds) =>
  featherInk() +
  defs(
    kinds
      .flatMap((kind) =>
        [0, 1, 2].map(
          (v) =>
            `<g id="plumage-one-${kind}${v}">${featherArt(kind, v, 2)}</g><g id="plumage-few-${kind}${v}">${featherArt(kind, v)}</g>`
        )
      )
      .join('')
  );
/** A copy of a feather, hanging from 0,0, 100 long (or `s` times that). small: without its finest lines. */
const copyOf = (kind, v, s = 1, small = false) =>
  `<use href="#plumage-${small ? 'few' : 'one'}-${kind}${v}"${s === 1 ? '' : ` transform="scale(${s})"`}/>`;
/** A loose feather as a small picture (needs `feathers` on the page), v: which one, 0 to 2. */
const looseFeather = (v) =>
  `<svg viewBox="-37 -9 74 124"><path d="${featherShape('loose', v).outline}" style="fill:none;stroke:#200c00;stroke-opacity:.3;stroke-width:7"/>${copyOf('loose', v, 1, true)}</svg>`;
/**
 * Feathers lying round a nest: n of one kind, `len` long, along the back of it (way 1) or its front
 * (-1). (rx, y): how far out and how low.
 */
const nestRow = (kind, n, rx, y, len, way) =>
  Array.from({ length: n }, (_, i) => {
    const k = (i / (n - 1)) * 2 - 1;
    const a = way > 0 ? k * 62 + 180 : -k * 78;
    const [x, dy] = [k * rx * 0.62, way > 0 ? -4 * (1 - k * k) : (k * k - 1) * -5 - 16];
    return `<g transform="translate(${fx(x)} ${fx(y + dy)}) rotate(${fx(a)}) scale(${len / 100})">${copyOf(kind, (i * 2) % 3)}</g>`;
  }).join('');
// a pot of ink, in quill()'s 120 x 120 box
const INK_POT =
  '<ellipse cx="92" cy="106" rx="23" ry="4.6" style="fill:#200c00;fill-opacity:.35"/><path d="M84 78H100V84C110 87 113 93 113 99C113 105 109 107 104 107H80C75 107 71 105 71 99C71 93 74 87 84 84Z" style="fill:#3a2709"/><path d="M75.6 95C78 91.6 84 90 92 90C100 90 106 91.6 108.4 95C110 100 107 103.6 103 103.6H81C77 103.6 74 100 75.6 95Z" style="fill:#140b02"/><path d="M76 96C76 91 80 88 86 86.6" style="fill:none;stroke:#fff6dc;stroke-opacity:.55;stroke-width:1.8;stroke-linecap:round"/><path d="M80.4 77C80.4 74.4 85.6 73 92 73C98.4 73 103.6 74.4 103.6 77C103.6 80.4 98.4 81.6 92 81.6C85.6 81.6 80.4 80.4 80.4 77Z" style="fill:var(--accent)"/><ellipse cx="92" cy="76.8" rx="8.8" ry="2.3" style="fill:#140b02"/><path d="M82.2 78.4Q84 80 88 80.4" style="fill:none;stroke:#fff6d2;stroke-width:1;stroke-linecap:round"/>';
/** A down feather, hanging from 0,0, 100 long: hardly any shaft, and fine soft barbs curling out of it all round. */
function downFeather(r) {
  /** How far its puff reaches from the shaft, y down it. */
  const reach = (y) => 35 * Math.sin(Math.PI * Math.max(0, Math.min(1, (y + 2) / 107)) ** 1.25) ** 0.7;
  const lots = ['', '', ''];
  for (let i = 0; i < 260; i++) {
    const y = 5 + (i / 260) * 82;
    const side = i % 2 ? 1 : -1;
    const end = y + between(r, 6, 22) - y * 0.05;
    const x = side * reach(end) * between(r, 0.6, 1.1);
    lots[i % 3] +=
      `M0 ${fx(y)}C${fx(x * 0.35)} ${fx(y + 0.5)} ${fx(x * 0.8)} ${fx(y + (end - y) * 0.35)} ${fx(x)} ${fx(end)}`;
  }
  for (let i = -14; i <= 14; i++)
    lots[(i + 15) % 3] +=
      `M0 84C${fx(i * 0.5)} 90 ${fx(i * 1.3)} 96 ${fx(i * 1.75 + between(r, -1, 1))} ${fx(104 - Math.abs(i) * 0.55 + between(r, -3, 2))}`;
  /** The puff's outline, `k` of its full width. */
  const puff = (k) => {
    const ys = [2, 8, 18, 30, 44, 58, 72, 85, 96, 102];
    const sides = [1, -1].map((side) => ys.map((y) => [side * reach(y) * k, y]));
    return `M${throughPoints([...sides[0], ...sides[1].reverse()])}Z`;
  };
  /** Its barbs, in a colour, a width and an opacity. */
  const barbs = (d, c, w, o) =>
    `<path d="${d}" style="fill:none;stroke:${c};stroke-width:${w};stroke-opacity:${o};stroke-linecap:round"/>`;
  return (
    [0.95, 0.8, 0.62, 0.42]
      .map((k) => `<path d="${puff(k)}" style="fill:#ffe9ba;fill-opacity:.24"/>`)
      .join('') +
    barbs(lots[0], '#ffd98a', 0.7, 0.75) +
    barbs(lots[1], '#fff1cf', 0.55, 0.9) +
    barbs(lots[2], '#fffdf4', 0.45, 0.95) +
    barbs('M0 0C.6 30 -.5 60 0 88', '#fff6dc', 1.2, 1)
  );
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
 * A <div> of a scene, as HTML (plumage.css places it absolutely). `cls`: its classes;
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
/** A small picture as its own element: its top left at (x, y), w wide and h tall, the SVG in a `box` viewBox. */
const sprite = (cls, x, y, w, h, box, inner, vars = {}) =>
  el(
    cls,
    { left: `${fx(x)}px`, top: `${fx(y)}px`, width: `${fx(w)}px`, height: `${fx(h)}px`, ...vars },
    `<svg viewBox="${box}" style="width:100%;height:100%">${inner}</svg>`
  );
/** A round colour gradient for <defs>: its middle at (cx, cy) and its reach r, in parts of the shape. */
const rad = (id, stops, cx = 0.5, cy = 0.5, r = 0.5) =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${gradientStops(stops)}</radialGradient>`;
/** The stops of a gradient: [offset, colour, opacity] each. */
const gradientStops = (stops) =>
  stops
    .map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}"${a < 1 ? ` stop-opacity="${a}"` : ''}/>`)
    .join('');
/** An SVG that shows nothing itself: it holds the gradients (and clip paths) a design's other pictures use. */
const defs = (inner) => `<svg style="position:absolute;width:0;height:0"><defs>${inner}</defs></svg>`;

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="plumage ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#5a3d10, #7a5418)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'bird', name: { en: 'Golden bird', es: 'Pájaro dorado' }, draw: (s) => bird(s) },
  { id: 'feather', name: { en: 'Golden feather', es: 'Pluma dorada' }, draw: (s) => feather(s) },
  {
    id: 'plumage',
    name: { en: 'Golden plumage', es: 'Plumaje dorado' },
    fills: true,
    wide: true,
    draw: (w, h) => plumage(w, h),
  },
  { id: 'egg', name: { en: 'Golden egg', es: 'Huevo de oro' }, draw: (s) => goldenEgg(s) },
  { id: 'fan', name: { en: 'Feather fan', es: 'Abanico de plumas' }, draw: (s) => fan(s) },
  {
    id: 'falling',
    name: { en: 'Falling feathers', es: 'Plumas cayendo' },
    fills: true,
    wide: true,
    draw: (w, h) => fallingFeathers(w, h),
  },
  { id: 'quill', name: { en: 'Quill pen', es: 'Pluma de escribir' }, draw: (s) => quill(s) },
  { id: 'barred', name: { en: 'Barred feather', es: 'Pluma rayada' }, draw: (s) => flightFeather(s) },
  {
    id: 'puff',
    name: { en: 'Puff of feathers', es: 'Nube de plumas' },
    fills: true,
    draw: (w, h) => featherPuff(w, h),
  },
  { id: 'sun', name: { en: 'Sun of feathers', es: 'Sol de plumas' }, draw: (s) => featherSun(s) },
  { id: 'down', name: { en: 'Down feather', es: 'Plumón' }, draw: (s) => down(s) },
  { id: 'scale', name: { en: 'Small feather', es: 'Pluma pequeña' }, draw: (s) => scaleFeather(s) },
];
