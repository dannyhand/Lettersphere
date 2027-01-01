/*! Prehistoric, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A misty valley of tree ferns with a lake and a waterfall. Two great
// long-necks chew, blink and look about, a nest of eggs stirs, and flying
// reptiles go over. It's all SVG, moved by CSS. A long-neck's neck is nine
// short pieces, each inside the one below it, so it bends like a real one.
//
// To use it in a project of your own, copy this file and prehistoric.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="prehistoric.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, longNeck } from './prehistoric.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = longNeck(240, 'blue'); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, longNeck, bow, nest, hatch, oneEgg, hatchling,
// duck, flyingReptile, tree, fernAt, horsetailsAt, branch, leaf, waterfallAt,
// mistyValley, footprints.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(96), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="prehistoric prehistoric-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Prehistoric: a misty valley, two great long-necks chewing and looking about,
 * a nest of eggs that stir now and then, flying reptiles going over.
 */
function drawScene(r, W, H) {
  const p = valleyPlan(W, H);
  const { M, wide, bank, nest } = p;
  const two = giants(p);
  layout.prehistoric = p;
  let h = defs(VALLEY_PAINT);
  h += el('prehistoric-glow prehistoric-morning', {});
  const { far, trees, top: treetops } = valley(r, p);
  h += screen(far);
  h += waterfall(r, p);
  h += strip(W, H, trees, treetops, bank + M * 0.1);
  h += el('prehistoric-haze', {
    left: '-20%',
    top: `${fx(p.lake - M * 0.15)}px`,
    width: '140%',
    height: `${fx(M * 0.28)}px`,
    '--dx': '8%',
    '--d': '38s',
  });
  h += flier(W, H * 0.17, M * (wide ? 0.2 : 0.3), 34, 13, H * 0.05, wide ? 0.55 : 0.53);
  h += flier(W, H * 0.3, M * (wide ? 0.1 : 0.15), 52, 34, -H * 0.06, wide ? 0.42 : 0.4);

  // their bodies, then the near bank in front of them
  let near = '';
  if (wide)
    for (const { hide, left, size, x, y } of two)
      near += put(bodyOf(HIDES[hide], hide === 'blue'), x, y, left ? size : -size, size);
  const top = wide ? Math.min(...two.map((one) => one.y - one.size * 18)) : bank - M * 0.17;
  h += strip(W, H, near + nearBank(r, p), top);
  // their necks
  for (const one of two)
    h += `<div class="prehistoric-giant" style="left:${fx(one.x)}px;top:${fx(one.y)}px${one.left ? '' : ';transform:scaleX(-1)'}">${neckOf(one, one.left ? 0 : 2.3)}</div>`;
  // the nest
  const w = nest.w;
  /** What's drawn about its middle, in a picture only as big as the nest. */
  const atNest = (inner) =>
    sprite(
      'prehistoric-wood',
      nest.x - w * 0.62,
      nest.y - w * 0.26,
      w * 1.24,
      w * 0.58,
      `${fx(-w * 0.62)} ${fx(-w * 0.26)} ${fx(w * 1.24)} ${fx(w * 0.58)}`,
      inner
    );
  h += atNest(
    disc(0, w * 0.06, w * 0.56, '#2f5a26', w * 0.17, 0.35) +
      twigs(r, w, false) +
      disc(0, 0, w * 0.42, '#5e4023', w * 0.105)
  );
  // the eggs, each at its place in the nest; in the win one after another pops open
  const eggs = EGGS.map(([x, y, s, lean, whose], i) =>
    eggAt(nest.x + x * w, nest.y + y * w, (w / 100) * s, whose, {
      '--turn': deg(lean),
      '--pop': `${popTime(i)}s`,
      '--d': `${fx(between(r, 6, 8.5))}s`,
      '--delay': `${fx(-i * 1.1)}s`, // (lying still as it starts, and so after a win)
    })
  );
  h += `<div class="prehistoric-full prehistoric-nest">${eggs.join('')}</div>`;
  h += atNest(twigs(r, w, true));
  // close by: boughs of ginkgo hanging in at the top, and great ferns in the bottom corners
  // (short enough, in an upright window that isn't as tall as a phone's, to leave the tall one's head in the open)
  const bough = wide ? M * 0.29 : Math.min(M * 0.56, H * 0.27);
  /**
   * Something (`inner`) rocking about (x, y), turned over if `flip` says so. reach and opts: as
   * rocker's.
   */
  const rocking = (x, y, reach, inner, flip, opts) =>
    rocker(
      x,
      y,
      flip ? [reach[2], reach[1], reach[0], reach[3]] : reach,
      flip ? `<g transform="scale(-1 1)">${inner}</g>` : inner,
      opts
    );
  h += rocking(
    -M * (wide ? 0.06 : 0.02),
    -M * (wide ? 0.03 : 0.005),
    [M * 0.02, bough * 0.14, bough * 1.1, bough * 0.56],
    ginkgoBough(r, bough),
    false,
    { turn: 1.5, secs: 6.5 }
  );
  h += rocking(
    W + M * 0.02,
    M * (wide ? 0.01 : 0.03),
    [M * 0.02, bough * 0.12, bough * 0.8, bough * 0.42],
    ginkgoBough(r, bough * 0.72),
    true,
    { turn: 1.8, secs: 5.6, delay: 2 }
  );
  const tall = M * (wide ? 0.34 : 0.42);
  let corners = '';
  for (const [x, way, k] of [
    [0, 1, 1],
    [W, -1, 1.05],
  ]) {
    const fan = [-46, -8, 24, 52, 74].map(
      (a, i) =>
        `<g transform="rotate(${a})">${frond(tall * k * (1 - Math.abs(i - 2) * 0.09), 34 + i * 7, FERNS[i % 2 ? 1 : 2], { n: 18, leaf: 0.2 })}</g>`
    );
    corners += put(fan.join(''), x, H + M * 0.03, way, 1);
  }
  h += strip(W, H, corners, H - tall * 1.1);
  return `<div class="prehistoric-full prehistoric-valley">${h}</div>`;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The eggs hatch one
 * after another, and the two long-necks bend right down to meet the babies.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.prehistoric-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 1);
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
  // The win's pieces come in lots, as some go behind things in the scene. These
  // are the places of the first ones; what's left goes on top of it all.
  const places = ['.prehistoric-nest', '.prehistoric-valley'];
  const layers = drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight).map((lot, i) => {
    // (one lot, in a layer of its own at its place)
    const layer = document.createElement('div');
    layer.className = 'prehistoric-win';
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
 * Win: the eggs hatch, one after another: their tops fly off and babies pop up,
 * and the two long-necks bend right down to meet them, hearts going up.
 * (The bending is in the stylesheet: it turns the joints of the necks that are
 * there already.)
 */
function drawWin(r, W, H) {
  const { M, nest, wide } = layout.prehistoric;
  let babies = '';
  let aloft = '';
  EGGS.forEach(([x, y, s, lean, whose], i) => {
    // an egg hatches: its baby comes up, and the top of the shell and some bits of it fly off
    const k = (nest.w / 100) * s;
    const [ex, ey] = [nest.x + x * nest.w, nest.y + y * nest.w];
    const marks = HIDES[whose][3];
    const t = popTime(i);
    // (the two at the back are mostly hidden, so they keep still)
    babies += hatched(
      ex,
      ey,
      k,
      lean * 0.6,
      whose,
      { hat: i === 3, still: i < 2 },
      {
        '--t': `${t}s`,
        '--delay': `${fx(-i * 0.21)}s`,
      }
    );
    // the top of its shell (but for the one that's worn as a hat), and bits of it
    if (i !== 3)
      aloft += sprite(
        'prehistoric-shelltop',
        ex - 15 * k,
        ey - 37 * k,
        30 * k,
        28 * k,
        '-15 -37 30 28',
        shellTop(marks),
        {
          '--dx': `${fx((x * 2.4 + between(r, -0.12, 0.12)) * nest.w)}px`,
          '--up': `${fx(-M * between(r, 0.18, 0.3))}px`,
          '--spin': deg((x < 0 ? -1 : 1) * between(r, 200, 420)),
          '--t': `${t}s`,
        }
      );
    let bits = '';
    for (let j = 0; j < 9; j++) {
      const [bx, by] = go(0, 0, between(r, -85, 85), between(r, 14, 46));
      bits += `<path transform="translate(${fx(bx)} ${fx(by)}) rotate(${fx(r() * 360)}) scale(${fx(between(r, 0.6, 1.3))})" d="M-3 2L0-3L3.500 1Z" style="fill:${j % 3 ? '#fdf5e0' : '#e8d6b2'}"/>`;
    }
    aloft += sprite(
      'prehistoric-shards',
      ex - 50 * k,
      ey - 65 * k,
      100 * k,
      100 * k,
      '-50 -50 100 100',
      bits,
      {
        '--t': `${t}s`,
      }
    );
  });
  // hearts, once they've met
  for (let i = 0; i < 8; i++) {
    const s = M * between(r, 0.045, 0.075);
    const side = i % 2 ? 1 : -1;
    aloft += sprite(
      'prehistoric-heart',
      nest.x + side * nest.w * between(r, 0.12, 0.62) - s / 2,
      nest.y - nest.w * between(r, 0.45, 0.7),
      s,
      s,
      '-12 -12 24 24',
      area(HEART, ['#ea6f62', '#f29a7a', '#e2553f'][i % 3]) +
        line('M-6-5.500Q-5.500-7.500-3.800-7.600', '#fff', 1.6, 0.8),
      {
        '--dx': `${fx(M * between(r, -0.06, 0.06))}px`,
        '--dy': `${fx(-M * between(r, 0.2, 0.36))}px`,
        '--a': deg(between(r, -18, 18)),
        '--t': `${fx(1.875 + i * 0.125)}s`,
      }
    );
  }
  // leaves shaken out of the ginkgos as the long-necks go down
  for (let i = 0; i < 10; i++) {
    const s = M * between(r, 0.03, 0.046);
    const left = i % 2 === 0;
    aloft += sprite(
      'prehistoric-leaffall',
      (left ? between(r, 0, wide ? 0.24 : 0.5) : between(r, wide ? 0.78 : 0.55, 1)) * W - s / 2,
      H * between(r, 0.02, 0.1),
      s,
      s * 1.1,
      '-14 -1 28 26',
      GINKGO(i % 3 ? '#d9d95e' : '#b9cf55', i % 3 ? '#bcc04a' : '#94b040'),
      {
        '--dx': `${fx(M * between(r, -0.12, 0.12))}px`,
        '--dy': `${fx(H * between(r, 0.4, 0.72))}px`,
        '--a': deg(between(r, -120, 120)),
        '--d': `${fx(between(r, 2, 2.8))}s`,
        '--t': `${fx(0.75 + (i % 5) * 0.125)}s`,
      }
    );
  }
  return [babies, aloft];
}

// ---------------- one thing at a time ----------------

/**
 * A long-neck's head and neck, `size` px tall, chewing, blinking and looking
 * about. hide: 'blue', or 'sand' (which looks the other way). bow() makes it bend down.
 */
export function longNeck(size, hide = 'blue') {
  const left = hide === 'blue';
  const one = { hide, size: size / 63, long: 60, bent: arch(-34, 116), low: 26 };
  return box(
    size,
    size,
    `<div class="prehistoric-giant" style="left:${fx(size * (left ? 0.27 : 0.73))}px;top:${fx(size * 1.14)}px${left ? '' : ';transform:scaleX(-1)'}">${neckOf(one, 0)}</div>`,
    'prehistoric-cut'
  );
}

/** The long-neck in `place` (the element longNeck() was put in) bends down to have a look at you. Returns whether it did. */
export const bow = (place) => play(place, 'prehistoric-giant', 3000);

/** A nest of eggs, `size` px across, stirring now and then. hatch() hatches them. */
export function nest(size) {
  const r = seeded(6);
  const w = size * 0.88;
  const [x, y] = [size / 2, size * 0.66];
  /** The nest's twigs behind the eggs, or the ones in front. */
  const wood = (front) =>
    screen(
      `<g transform="translate(${fx(x)} ${fx(y)})">${twigs(r, w, front)}${front ? '' : disc(0, 0, w * 0.42, '#5e4023', w * 0.105)}</g>`
    );
  let [eggs, babies] = ['', ''];
  EGGS.forEach(([dx, dy, s, lean, whose], i) => {
    // an egg at its place in the nest, and the baby that comes out of it in hatch()
    const at = [x + dx * w, y + dy * w, (w / 100) * s];
    eggs += eggAt(...at, whose, {
      '--turn': deg(lean),
      '--d': `${fx(between(r, 4, 6))}s`,
      '--delay': `${fx(-i * 1.3)}s`,
    });
    babies += hatched(
      ...at,
      lean * 0.6,
      whose,
      { hat: i === 3 },
      {
        '--t': `${fx(0.1 + popTime(i) - popTime(3))}s`,
        '--delay': `${fx(-i * 0.21)}s`,
      }
    );
  });
  return box(
    size,
    size,
    `${wood(false)}<div class="prehistoric-clutch"><div class="prehistoric-eggs">${eggs}</div><div class="prehistoric-brood">${babies}</div></div>${wood(true)}`
  );
}

/** The eggs in `place` (the element nest() was put in) hatch for a few seconds. Returns whether they did. */
export const hatch = (place) => play(place, 'prehistoric-clutch', 3600);

/** An egg, `size` px tall, stirring. whose: 'blue' or 'sand'. */
export const oneEgg = (size, whose = 'sand') =>
  box(
    size,
    size,
    eggAt(size / 2, size * 0.94, size / 39, whose, { '--turn': '-4deg', '--d': '4s', '--delay': '-2.4s' })
  );

/** A baby long-neck in the bottom of its shell, `size` px tall. whose: 'blue' (which looks to the left) or 'sand'. hat: it has the top of its egg on its head. */
export const hatchling = (size, whose = 'blue', hat = false) =>
  box(
    size,
    size,
    hatched(
      size * (whose === 'blue' ? 0.6 : 0.4),
      size * 0.94,
      size / 76,
      0,
      whose,
      { hat },
      { '--t': '0s', '--delay': '0s' }
    )
  );

/** The baby in `place` (the element hatchling() was put in) ducks into its shell and pops up again. Returns whether it did. */
export const duck = (place) => play(place, 'prehistoric-hatch', 600);

/** A flying reptile, `size` px across, beating its wings and gliding. */
export const flyingReptile = (size) => box(size, size, `<div class="prehistoric-aloft">${flying()}</div>`);

/** A tree fern, `size` px tall. */
export const tree = (size) =>
  growing(
    size,
    0.97,
    treeFern(seeded(5), size * 0.64, FERNS[1], ['#a07a4e', '#7a5834'], { crown: 0.66, n: 11 })
  );

/** A fern, `size` px across. */
export const fernAt = (size) => growing(size, 0.84, fern(seeded(3), size * 0.76, FERNS[1], 9, 70));

/** Horsetails, `size` px tall. */
export const horsetailsAt = (size) =>
  growing(size, 0.97, horsetails(seeded(8), size * 0.88, ['#8fc25a', '#4b8536'], 6));

/** A branch of a ginkgo, `size` px across, hanging in from the left. */
export const branch = (size) =>
  box(
    size,
    size,
    rocker(
      0,
      size * 0.26,
      [size * 0.02, size * 0.24, size, size * 0.7],
      ginkgoBough(seeded(12), size * 0.76),
      { turn: 2.2, secs: 4.4 }
    ),
    'prehistoric-cut'
  );

/** A ginkgo leaf, `size` px across, turning this way and that. */
export const leaf = (size) =>
  box(
    size,
    size,
    sprite('prehistoric-turning', 0, 0, size, size, '-15 -4 30 30', GINKGO('#d9d95e', '#bcc04a'))
  );

/** The waterfall coming down its tower in the mist, over a box of `w` x `h` px. */
export function waterfallAt(w, h) {
  const r = seeded(21);
  const M = Math.min(w, h);
  const falls = { x: w * 0.5, w: M * 0.6, tall: h * 0.7 };
  const lake = h * 0.86;
  return inTheMist(
    w,
    h,
    screen(
      tower(r, w * 0.12, lake, M * 0.4, h * 0.6, ['#dfeed6', '#e9f3dd', '#d3e7cb']) +
        tower(r, w * 0.88, lake, M * 0.36, h * 0.48, ['#c9e2ca', '#d8ebd3', '#b6d7b6']) +
        tower(r, falls.x, lake, falls.w, falls.tall, ['#b7d8bf', '#cae4ca', '#9ccaa3']) +
        slab(0, lake, w, h - lake, 'url(#prehistoric-water)')
    ) + waterfall(r, { M: M * 1.4, lake, falls })
  );
}

/** The valley with its lake, its towers of stone and a herd far off, over a box of `w` x `h` px. */
export function mistyValley(w, h) {
  const r = seeded(96);
  const p = valleyPlan(w, h * 1.3); // (what's near is cut off)
  const { far, trees } = valley(r, p);
  return inTheMist(
    w,
    h,
    screen(far) +
      waterfall(r, p) +
      screen(trees) +
      el('prehistoric-haze', {
        left: '-30%',
        top: `${fx(p.lake - p.M * 0.16)}px`,
        width: '160%',
        height: `${fx(p.M * 0.3)}px`,
        '--dx': '9%',
        '--d': '38s',
      })
  );
}

/** Great footprints going across the moss, over a box of `w` x `h` px. */
export function footprints(w, h) {
  const r = seeded(2);
  const M = Math.min(w, h);
  let prints = '';
  for (let i = 0; i < 30; i++)
    prints += disc(
      r() * w,
      r() * h,
      M * between(r, 0.08, 0.22),
      i % 2 ? '#a7cf68' : '#5f9a41',
      M * between(r, 0.03, 0.06),
      0.3
    );
  const n = Math.max(3, Math.round(w / (M * 0.24)));
  for (let i = 0; i <= n; i++)
    prints += footprint((w * (i + 0.2)) / n, h * ((i % 2 ? 0.34 : 0.62) - 0.1 * Math.sin(i * 0.9)), M * 0.12);
  return box(
    w,
    h,
    defs(VALLEY_PAINT) + screen(slab(0, 0, w, h, 'url(#prehistoric-moss)') + prints),
    'prehistoric-cut'
  );
}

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

/** A line `w` thick, round at its ends. `o`: how solid. */
function line(d, colour, w, o = 1) {
  return `<path d="${d}" style="stroke:${colour};stroke-width:${fx(w)};stroke-linecap:round;stroke-linejoin:round${see('stroke', o)}"/>`;
}

/** A box, its corners rounded by `q`. `o`: how solid. */
const slab = (x, y, w, h, colour, q = 0, o = 1) =>
  `<rect x="${fx(x)}" y="${fx(y)}" width="${fx(w)}" height="${fx(h)}"${q ? ` rx="${fx(q)}"` : ''} style="fill:${colour}${see('fill', o)}"/>`;

/** An oval (a circle if `ry` is left out). `o`: how solid. */
function disc(x, y, rx, colour, ry = rx, o = 1) {
  return `<ellipse cx="${fx(x)}" cy="${fx(y)}" rx="${fx(rx)}" ry="${fx(ry)}" style="fill:${colour}${see('fill', o)}"/>`;
}

const FERNS = [
  ['#8fc25a', '#5f9a3c'],
  ['#74ad4c', '#4b8536'],
  ['#5b9440', '#38702f'],
];

/**
 * A frond growing up from (0, 0), `long` px along its stem, bending over by
 * `bend` degrees on its way: leaflets down both sides, light on one and dark on
 * the other. leaf: the longest leaflet, as a part of its length; n: how many
 * pairs; stem: how thick that is, as a part of its length.
 */
function frond(long, bend, [light, dark], { leaf = 0.24, n = 17, stem = 0.012 } = {}) {
  let [x, y] = [0, 0];
  let way = 'M0 0';
  const sides = ['', ''];
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    const a = bend * t ** 1.35;
    [x, y] = go(x, y, a, long / n);
    way += `L${fx(x)} ${fx(y)}`;
    const l = long * leaf * Math.sin(Math.PI * (0.1 + t * 0.86)) ** 0.8 * (1 - t * 0.25);
    [-1, 1].forEach((side, k) => {
      // the leaflet on this side of the stem; they lean forward more the nearer they are to the tip
      const lean = a + side * (66 - t * 26);
      const [tx, ty] = go(x, y, lean, l);
      const [ax, ay] = go(x, y, lean - side * 21, l * 0.52);
      const [bx, by] = go(x, y, lean + side * 13, l * 0.5);
      sides[k] +=
        `M${fx(x)} ${fx(y)}Q${fx(ax)} ${fx(ay)} ${fx(tx)} ${fx(ty)}Q${fx(bx)} ${fx(by)} ${fx(x)} ${fx(y)}Z`;
    });
  }
  return (
    area(sides[bend < 0 ? 1 : 0], light) + area(sides[bend < 0 ? 0 : 1], dark) + line(way, dark, long * stem)
  );
}

/**
 * Fronds fanning out from (0, 0), the tallest `long` px. tones: light and dark (see FERNS); n: how
 * many; spread: how far to each side they go, in degrees.
 */
function fern(r, long, tones, n = 7, spread = 62) {
  let h = '';
  for (let i = 0; i < n; i++) {
    const side = n > 1 ? (i / (n - 1)) * 2 - 1 : 0;
    const a = side * spread + between(r, -6, 6);
    h += `<g transform="rotate(${fx(a * 0.55)})">${frond(long * between(r, 0.8, 1) * (1 - Math.abs(side) * 0.22), a * 0.9 + (side < 0 ? -22 : 22), tones, { n: 13 })}</g>`;
  }
  return h;
}

/**
 * A tree fern standing on (0, 0), `tall` px to its crown: a rough trunk, fronds arching out on top.
 * tones: theirs, light and dark (see FERNS); then the bark and its scars; crown: how long the
 * fronds are, in parts of its height; n: how many.
 */
function treeFern(r, tall, tones, [bark, rough], { crown = 0.62, n = 9 } = {}) {
  const w = tall * 0.045;
  const lean = between(r, -0.05, 0.05) * tall;
  let scars = '';
  for (let y = tall * 0.05; y < tall * 0.93; y += tall * 0.055)
    scars += `M${fx(lean * (y / tall) - w * 0.8)} ${fx(-y)}q${fx(w * 0.8)} ${fx(w * 0.5)} ${fx(w * 1.6)} 0`;
  let top = '';
  for (let i = 0; i < n; i++) {
    const side = (i / (n - 1)) * 2 - 1;
    const long = tall * crown * between(r, 0.86, 1.04) * (0.8 + 0.2 * Math.abs(side));
    top += `<g transform="rotate(${fx(side * 66)})">${frond(long, (side || 0.2) * between(r, 62, 84), tones, { n: 12, leaf: 0.21 })}</g>`;
  }
  return (
    area(
      `M${fx(-w * 1.5)} 0Q${fx(-w * 0.7)} ${fx(-tall * 0.3)} ${fx(lean - w * 0.75)} ${fx(-tall)}H${fx(lean + w * 0.75)}Q${fx(w * 0.8)} ${fx(-tall * 0.3)} ${fx(w * 1.5)} 0Z`,
      bark
    ) +
    line(scars, rough, Math.max(0.7, w * 0.22)) +
    `<g transform="translate(${fx(lean)} ${fx(-tall * 0.99)})">${top}</g>`
  );
}

/**
 * `n` horsetails standing on (0, 0), the tallest `tall` px: jointed stems with a ring of needles at
 * each joint. Their colours: the stems', and the needles'.
 */
function horsetails(r, tall, [stem, joint], n = 5) {
  let h = '';
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * tall * 0.13 + between(r, -0.03, 0.03) * tall;
    const t = tall * between(r, 0.6, 1);
    const w = tall * 0.022;
    let [needles, rings] = ['', ''];
    for (let y = t * 0.16; y < t * 0.93; y += t * 0.115) {
      const l = tall * 0.11 * (1 - (y / t) * 0.62);
      for (const a of [-62, -38, 38, 62]) {
        const [tx, ty] = go(x, -y, a, l);
        needles += `M${fx(x)} ${fx(-y)}Q${fx((x + tx) / 2)} ${fx((-y + ty) / 2 + l * 0.16)} ${fx(tx)} ${fx(ty)}`;
      }
      rings += `M${fx(x - w * 0.5)} ${fx(-y)}h${fx(w)}`;
    }
    h +=
      line(needles, joint, Math.max(0.6, tall * 0.006), 0.9) +
      area(
        `M${fx(x - w / 2)} 0L${fx(x - w * 0.28)} ${fx(-t)}Q${fx(x)} ${fx(-t - w * 2.4)} ${fx(x + w * 0.28)} ${fx(-t)}L${fx(x + w / 2)} 0Z`,
        stem
      ) +
      line(rings, joint, tall * 0.012);
  }
  return h;
}

// a ginkgo's leaf hanging from (0, 0), 20 tall: a fan with a cleft in it
const GINKGO = (light, dark) =>
  area('M0 6C-5 8-11 12-13 19C-9 23-4 21-.8 18.500L0 15L.8 18.500C4 21 9 23 13 19C11 12 5 8 0 6Z', light) +
  area('M0 6C5 8 11 12 13 19C9 23 4 21 .8 18.500L0 15Z', dark) +
  line('M0 0V7M0 7L-7.500 17M0 7L-3 17M0 7L3.500 17M0 7L8 17', '#7f9a2c', 0.7);

/** A bough of ginkgo hanging in from the left at (0, 0), `long` px out, its leaves in twos and threes. */
function ginkgoBough(r, long) {
  let leaves = '';
  const bark = '#7a5a34';
  let twigs = '';
  for (let i = 1; i <= 9; i++) {
    const t = i / 9;
    const [x, y] = [long * t, long * (0.34 * t * t - 0.02)];
    const side = i % 2 ? 1 : -0.35;
    const l = long * between(r, 0.1, 0.17);
    const [tx, ty] = [x + l * 0.35, y + l * side];
    twigs += `M${fx(x)} ${fx(y)}Q${fx(x + l * 0.1)} ${fx(y + l * side * 0.6)} ${fx(tx)} ${fx(ty)}`;
    for (let k = 0; k < 3; k++) {
      const s = long * between(r, 0.0052, 0.0074);
      const pale = r() < 0.4;
      leaves += `<g transform="translate(${fx(tx + (k - 1) * long * 0.03)} ${fx(ty)}) rotate(${fx((k - 1) * -38 + between(r, -14, 14))}) scale(${s.toFixed(4)})">${GINKGO(pale ? '#d9d95e' : '#b9cf55', pale ? '#bcc04a' : '#94b040')}</g>`;
    }
  }
  return (
    area(
      `M0 ${fx(-long * 0.055)}Q${fx(long * 0.55)} ${fx(-long * 0.01)} ${fx(long)} ${fx(long * 0.32)}Q${fx(long * 0.5)} ${fx(long * 0.05)} 0 ${fx(long * 0.03)}Z`,
      bark
    ) +
    line(twigs, bark, long * 0.009) +
    leaves
  );
}

/**
 * One of the stone towers far off, `w` wide and `tall` high, standing on (x, y): steep sides, trees
 * on top and here and there on its ledges, lit from the right.
 */
function tower(r, x, y, w, tall, [stone, lit, green]) {
  const c = between(r, -0.1, 0.1); // (how far its top is to one side)
  const [a, b] = [between(r, 0.26, 0.36), between(r, 0.24, 0.34)]; // (half its width there)
  const top = y - tall;
  /** A place on its side, `t` of the way down: -1 the left one, 1 the right. */
  const edge = (side, t) => x + (c * (1 - t) + side * (side < 0 ? a : b) * (1 + t * t * 0.9)) * w;
  let bushes = '';
  const n = 5;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const q = w * between(r, 0.085, 0.13);
    bushes += oval(
      edge(-1, 0) + (edge(1, 0) - edge(-1, 0)) * t,
      top + w * 0.05 * Math.abs(t - 0.5) - q * 0.4,
      q,
      q * 0.82
    );
  }
  for (let i = 0; i < 3; i++) {
    const t = between(r, 0.14, 0.6);
    const q = w * between(r, 0.05, 0.08);
    bushes += oval(edge(i % 2 ? 1 : -1, t) - (i % 2 ? 1 : -1) * q * 0.5, top + tall * t, q * 1.2, q * 0.62);
  }
  let [left, right] = ['', ''];
  // both sides go down in steps, each a little further out than the last
  for (let i = 1; i <= 6; i++) {
    const t = i / 6;
    const back = w * between(r, 0.01, 0.045);
    left += `L${fx(edge(-1, t - 0.04) + back)} ${fx(top + tall * (t - 0.03))}L${fx(edge(-1, t))} ${fx(top + tall * t)}`;
    right += `L${fx(edge(1, t - 0.04) - back)} ${fx(top + tall * (t - 0.03))}L${fx(edge(1, t))} ${fx(top + tall * t)}`;
  }
  const [l0, r0, mid] = [edge(-1, 0), edge(1, 0), x + (c + 0.08) * w];
  return (
    area(`M${fx(l0)} ${fx(top)}${left}H${fx(edge(1, 1))}V${fx(y)}H${fx(l0)}Z`, stone) +
    area(
      `M${fx(r0)} ${fx(top)}${right}H${fx(mid + w * 0.06)}L${fx(mid - w * 0.03)} ${fx(top + tall * 0.6)}L${fx(mid + w * 0.03)} ${fx(top + tall * 0.3)}L${fx(mid - w * 0.02)} ${fx(top)}Z`,
      stone
    ) +
    area(
      `M${fx(r0)} ${fx(top)}${right}H${fx(mid + w * 0.06)}L${fx(mid - w * 0.03)} ${fx(top + tall * 0.6)}L${fx(mid + w * 0.03)} ${fx(top + tall * 0.3)}L${fx(mid - w * 0.02)} ${fx(top)}Z`,
      lit
    ) +
    area(bushes, green)
  );
}

// far off by the lake: a long-neck and one with three horns, each standing on (0, 0) and looking to the right, about 60 wide
const FAR_LONGNECK =
  'M18-19C20-30 22-42 27-49C29-53 35-53 38-50C39-48 36-46 32-46C29-40 28-26 26-14C25-10 23-9 22-8V0H18L17-8C10-7 2-7-4-8L-6 0H-10L-11-9C-18-10-26-9-36-3C-28-13-18-18-8-19C2-22 12-22 18-19Z';

const FAR_HORNED =
  'M-26-5C-24-17-10-21 2-19C6-24 14-25 17-20C22-19 26-14 28-9C24-8 20-7 16-8C14-6 12-6 10-6V0H6L5-6H-8L-9 0H-13L-14-7C-18-8-22-7-26-5ZM17-19L23-26L21-17ZM21-16L29-20L24-13Z';

// the pale light round the sun, the lake, what's mirrored in it, and the moss
const VALLEY_PAINT =
  rad('prehistoric-dawn', [
    [0, '#fffdf0', 0.95],
    [0.3, '#fff6d6', 0.6],
    [1, '#fff6d6', 0],
  ]) +
  lin('prehistoric-water', [
    [0, '#d9efe3'],
    [1, '#a9d8cf'],
  ]) +
  lin('prehistoric-mirror', [
    [0, '#7fb9a6', 0.42],
    [1, '#7fb9a6', 0],
  ]) +
  lin('prehistoric-moss', [
    [0, '#a9cf6c'],
    [0.5, '#82b34e'],
    [1, '#5c9240'],
  ]);

/** Where the things in the valley go. */
function valleyPlan(W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const lake = H * (wide ? 0.5 : 0.53); // the far shore
  const bank = wide ? H * 0.78 : H * 0.8; // the near one, in the middle of the screen
  const nest = { x: W * 0.5, y: H * (wide ? 0.942 : 0.915), w: M * (wide ? 0.27 : 0.42) };
  // the tower the waterfall comes down: its middle, width and height
  const falls = wide
    ? { x: W * 0.5, w: M * 0.27, tall: M * 0.33 }
    : { x: W * 0.4, w: M * 0.3, tall: M * 0.42 };
  return { W, H, M, wide, lake, bank, nest, falls };
}

/**
 * The valley as far as the near bank, in two parts, for the waterfall to go between: towers of stone
 * and the lake with a herd at its edge; and the trees in the mist that stand in the lake, on their spits
 * of land, mirrored in it. Returns { far, trees, top: how high the trees reach }. (Where everything
 * goes: see valleyPlan.)
 */
function valley(r, { W, H, M, wide, lake, bank, falls }) {
  let h = '';
  // the sun, low and pale
  const [sx, sy] = wide ? [W * 0.6, H * 0.25] : [W * 0.62, H * 0.28];
  h += disc(sx, sy, M * 0.42, 'url(#prehistoric-dawn)') + disc(sx, sy, M * 0.085, '#fffbe8');
  // the towers, the furthest almost gone in the mist; the waterfall comes down one of the nearer ones
  /** A row of `n` of them, about `w` wide and `tall` high (in parts of M), standing at `y`. */
  const row = (n, tones, w, tall, y) => {
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5 + between(r, -0.3, 0.3)) / n) * W;
      h += tower(r, x, y, M * w * between(r, 0.75, 1.25), M * tall * between(r, 0.55, 1.1), tones);
    }
  };
  row(wide ? 11 : 5, ['#dfeed6', '#e9f3dd', '#d3e7cb'], 0.17, wide ? 0.36 : 0.5, lake + M * 0.02);
  row(wide ? 7 : 3, ['#c9e2ca', '#d8ebd3', '#b6d7b6'], 0.21, wide ? 0.27 : 0.36, lake + M * 0.02);
  h += tower(r, falls.x, lake + M * 0.02, falls.w, falls.tall, ['#b7d8bf', '#cae4ca', '#9ccaa3']);

  // the lake, light lying on it, and the towers mirrored in it
  h += slab(0, lake, W, H - lake, 'url(#prehistoric-water)');
  let glints = '';
  for (let i = 0; i < 34; i++) {
    const t = r() ** 1.5;
    const [x, y] = [r() * W, lake + (bank + M * 0.08 - lake) * (0.05 + t * 0.95)];
    glints += `M${fx(x)} ${fx(y)}h${fx(M * between(r, 0.02, 0.07) * (0.5 + t))}`;
  }
  {
    const [w, deep] = [falls.w * 0.36, (bank - lake) * 0.7];
    h += `<path d="M${fx(falls.x - w)} ${fx(lake)}H${fx(falls.x + w)}L${fx(falls.x + w * 0.8)} ${fx(lake + deep)}H${fx(falls.x - w * 0.8)}Z" style="fill:url(#prehistoric-mirror)"/>`;
  }
  h += line(glints, '#f3fbef', Math.max(0.8, M * 0.0026), 0.75);
  // the far shore, and who has come down to drink
  h += area(
    `M0 ${fx(lake + M * 0.014)}V${fx(lake - M * 0.006)}Q${fx(W * 0.25)} ${fx(lake - M * 0.022)} ${fx(W * 0.5)} ${fx(lake - M * 0.006)}T${fx(W)} ${fx(lake - M * 0.004)}V${fx(lake + M * 0.014)}Q${fx(W * 0.7)} ${fx(lake + M * 0.004)} ${fx(W * 0.45)} ${fx(lake + M * 0.012)}T0 ${fx(lake + M * 0.014)}Z`,
    '#a9cfa0'
  );
  for (const [d, x, size, way] of wide
    ? [
        [FAR_LONGNECK, 0.37, 1.1, 1],
        [FAR_LONGNECK, 0.425, 0.8, 1],
        [FAR_LONGNECK, 0.402, 0.42, 1],
        [FAR_HORNED, 0.6, 0.85, -1],
        [FAR_HORNED, 0.645, 0.95, -1],
        [FAR_HORNED, 0.622, 0.42, -1],
      ]
    : [
        [FAR_LONGNECK, 0.52, 1, 1],
        [FAR_LONGNECK, 0.6, 0.5, 1],
        [FAR_HORNED, 0.75, 0.85, -1],
      ]) {
    const k = M * 0.0021 * size;
    const y = lake + M * 0.012;
    h +=
      put(area(d, '#86b596'), W * x, y, way * k, k) +
      put(area(d, '#86b596', 0.3), W * x, y + M * 0.003, way * k, -k * 0.8);
  }

  // spits of land with tree ferns on them, in the middle distance
  let [mirrored, spits] = ['', ''];
  let top = lake;
  for (const [x, y, w, trees] of wide
    ? [
        [
          0.265,
          0.18,
          0.5,
          [
            [0.09, 0.29],
            [-0.18, 0.16],
            [0.19, 0.15],
          ],
        ],
        [
          0.77,
          0.27,
          0.56,
          [
            [0.2, 0.35],
            [-0.14, 0.22],
            [-0.22, 0.13],
          ],
        ],
      ]
    : [
        [
          0.2,
          0.2,
          0.62,
          [
            [0.02, 0.36],
            [0.2, 0.22],
          ],
        ],
        [
          0.86,
          0.36,
          0.6,
          [
            [-0.06, 0.4],
            [-0.23, 0.2],
          ],
        ],
      ]) {
    const [px, py] = [W * x, lake + (bank - lake) * y];
    spits +=
      disc(px, py + M * 0.016, M * w * 0.52, '#7fb9a6', M * 0.028, 0.4) +
      disc(px, py, M * w * 0.5, '#9fcb8c', M * 0.026) +
      disc(px - M * w * 0.05, py - M * 0.006, M * w * 0.42, '#b3d89a', M * 0.017);
    const water = py + M * 0.03; // (where the spit's near edge is in the lake)
    /** Something that grows there, at (gx, gy), and the same upside down in the water. */
    const grows = (gx, gy, plant) => {
      spits += `<g transform="translate(${fx(gx)} ${fx(gy)})">${plant}</g>`;
      mirrored += `<g transform="translate(${fx(gx)} ${fx(water)}) scale(1 -.82)">${plant}</g>`;
    };
    for (const [dx, tall] of trees) {
      grows(px + dx * M, py, treeFern(r, M * tall, ['#a5d08a', '#83ba7b'], ['#a9a583', '#8f8f70'], { n: 8 }));
      top = Math.min(top, py - M * tall * 1.5);
    }
    grows(px + M * w * 0.24, py + M * 0.006, horsetails(r, M * 0.13, ['#9cca86', '#7bb374'], 4));
  }
  // (what's mirrored is paler, and still water breaks it up a little)
  let ripples = '';
  for (let y = lake + M * 0.03; y < bank + M * 0.05; y += M * 0.026 * (1 + (y - lake) / (bank - lake)))
    for (let x = W * 0.06 * Math.sin(y); x < W; x += M * 0.34)
      ripples += `M${fx(x)} ${fx(y)}h${fx(M * (0.16 + 0.08 * Math.sin(x + y)))}`;
  return {
    far: h,
    trees: `<g opacity=".42">${mirrored}</g>${line(ripples, '#c4e4da', M * 0.006, 0.75)}${spits}`,
    top,
  };
}

/** The print of a great foot in the moss, `q` px from its middle to its edge. */
function footprint(x, y, q) {
  let h =
    disc(x, y, q * 1.15, '#4f8638', q * 0.6, 0.55) +
    disc(x, y + q * 0.08, q * 0.95, '#6b9a3f', q * 0.45, 0.6);
  for (const dx of [-0.7, 0, 0.7])
    h += disc(x + dx * q, y - q * (0.62 - Math.abs(dx) * 0.2), q * 0.24, '#4f8638', q * 0.15, 0.55);
  return h;
}

/**
 * What grows on the near bank: moss in light and shade, ferns, horsetails, stones, and the prints
 * of great feet. (Where everything goes: see valleyPlan.)
 */
function nearBank(r, { W, H, M, wide, bank, nest }) {
  const pts = Array.from({ length: 11 }, (_, i) => {
    // the edge of the bank from left to right: lowest in the middle, and a little uneven
    const t = i / 10;
    return [W * t, bank + M * (0.055 * Math.cos((t - 0.5) * 5.6) - 0.025) + M * between(r, -0.01, 0.01)];
  });
  let h = `<path d="${lumps(pts)}" transform="translate(0 ${fx(M * 0.012)})" style="stroke:#6fae9c;stroke-opacity:.45;stroke-width:${fx(M * 0.03)}"/>`;
  h += land(pts, W, H, 'url(#prehistoric-moss)');
  h += line(lumps(pts), '#c5e08a', M * 0.008, 0.9);
  // moss: patches of light and shade
  for (let i = 0; i < 16; i++) {
    const [x, y] = [r() * W, bank + M * 0.06 + r() * (H - bank)];
    const q = M * between(r, 0.05, 0.14);
    h += disc(x, y, q * 1.6, i % 2 ? '#a7cf68' : '#5f9a41', q * 0.36, 0.3);
  }
  // great footprints, going down to the water
  const prints = wide
    ? [
        [0.315, 0.93, 1],
        [0.345, 0.865, 0.8],
        [0.392, 0.835, 0.66],
        [0.7, 0.95, 1],
        [0.672, 0.875, 0.8],
      ]
    : [
        [0.8, 0.965, 1],
        [0.72, 0.905, 0.8],
        [0.77, 0.86, 0.66],
      ];
  for (const [x, y, s] of prints) h += footprint(W * x, H * y, M * 0.038 * s);
  // stones, ferns and horsetails, but none in front of the nest
  for (let i = 0; i < (wide ? 9 : 6); i++) {
    const x = r() * W;
    const y = bank + M * 0.09 + r() * (H - bank - M * 0.1);
    if (Math.abs(x - nest.x) < nest.w * 0.75) continue;
    const q = M * between(r, 0.012, 0.028);
    h +=
      disc(x + q * 0.2, y + q * 0.3, q * 1.2, '#3f7030', q * 0.5, 0.35) +
      disc(x, y, q, '#a9ad93', q * 0.62) +
      disc(x - q * 0.2, y - q * 0.18, q * 0.6, '#cdd0b8', q * 0.3);
  }
  const plants = wide
    ? [
        [0.245, 0.845, 'h', 0.2],
        [0.36, 0.8, 'f', 0.13],
        [0.665, 0.805, 'f', 0.12],
        [0.765, 0.86, 'h', 0.17],
        [0.2, 0.93, 'f', 0.19],
        [0.8, 0.94, 'f', 0.2],
      ]
    : [
        [0.3, 0.815, 'f', 0.12],
        [0.74, 0.818, 'h', 0.17],
        [0.2, 0.89, 'h', 0.2],
        [0.86, 0.895, 'f', 0.17],
      ];
  for (const [x, y, kind, s] of plants)
    h += `<g transform="translate(${fx(W * x)} ${fx(H * y)})">${disc(0, 0, M * s * 0.5, '#3f7030', M * s * 0.09, 0.3)}${kind === 'h' ? horsetails(r, M * s, ['#8fc25a', '#4b8536']) : fern(r, M * s, FERNS[1])}</g>`;
  return h;
}

// the parts of the neck, from the shoulders up: how long each is
const NECK = [15, 14, 13, 12, 11, 10, 9, 8, 8];

/** Half the neck's thickness, `up` of the way along it (0 to 100). */
const thick = (up) => 8.4 - 5.3 * (up / 100) ** 0.75;

// which way each part points as they stand: degrees from straight up, to the right
const STANDING = [12, 7, 2, -1, -2, 0, 5, 13, 24];

/** The same for a neck in an arch, from `a` at its foot to `b` at its top, turning most in the middle. */
const arch = (a, b) => [0, 0.06, 0.2, 0.41, 0.64, 0.83, 0.94, 0.985, 1].map((q) => a + (b - a) * q);

/** Where a neck standing so ends, from its foot. `long`: how long it is, 100 if it isn't stretched. */
const endOf = (angles, long) => angles.reduce(([x, y], a, i) => go(x, y, a, (NECK[i] * long) / 100), [0, 0]);

/**
 * The arch of a neck `long` that ends at (x, y) from its foot, or as near to that as it can: found
 * by trying, in smaller and smaller steps.
 */
function archTo(x, y, long) {
  let [a, b] = [0, 130];
  /** How far from there it ends. */
  const miss = (a, b) => {
    const end = endOf(arch(a, b), long);
    return Math.hypot(end[0] - x, end[1] - y);
  };
  for (let step = 32; step > 0.2; step /= 2) {
    for (let tries = 0; tries < 8; tries++) {
      const near = [
        [a + step, b],
        [a - step, b],
        [a, b + step],
        [a, b - step],
        [a + step, b + step],
        [a - step, b - step],
        [a + step, b - step],
        [a - step, b + step],
      ].sort((p, q) => miss(...p) - miss(...q))[0];
      if (miss(...near) >= miss(a, b)) break;
      [a, b] = near;
    }
  }
  return arch(a, b);
}

// their colours: [the skin, its dark back, its pale throat, its marks]
const HIDES = {
  blue: ['#74adb4', '#54909a', '#ecf2dc', '#3f7883'],
  sand: ['#e6ad62', '#cb8742', '#fcedcb', '#ab652c'],
};

/**
 * Part `i` of a neck `long`, from (0, 0) up: its box (from its left and top to its right and foot),
 * and its drawing. Its top is round: the next part turns on that. Its colours are one of HIDES;
 * blue: does it have stripes, not spots?
 */
function neckPart(i, long, [skin, back, throat, marks], blue) {
  const from = NECK.slice(0, i).reduce((a, b) => a + b, 0);
  const l = (NECK[i] * long) / 100;
  const [r0, r1] = [thick(from), thick(from + NECK[i])];
  const f = fx;
  /** How far its round top rises `q` of the way from its middle to its edge. */
  const rise = (q) => r1 * Math.sqrt(1 - q * q);
  /**
   * From the left edge or the right one (-1, 1) in to `q` of the way to it, over the round top. (Its inner
   * edge is straight up to the joint, where the next part's begins, so that they meet.)
   * `foot`: how high its inner edge starts.
   */
  const ribbon = (side, q, foot = 0.6) =>
    `M${f(side * r0 * q)} ${f(foot)}L${f(side * r1 * q)} ${f(-l)}V${f(-l - rise(q))}A${f(r1)} ${f(r1)} 0 0 ${side < 0 ? 0 : 1} ${f(side * r1)} ${-l}L${f(side * r0)} .6Z`;
  // (its skin goes only just under its back and its throat: all the way, it would show as a thin line at each joint)
  let h =
    area(
      `M${f(-r0 * 0.44)} .6H${f(r0 * 0.46)}L${f(r1 * 0.46)} ${f(-l)}V${f(-l - rise(0.46))}A${f(r1)} ${f(r1)} 0 0 0 ${f(-r1 * 0.44)} ${f(-l - rise(0.44))}V${f(-l)}Z`,
      skin
    ) +
    area(ribbon(-1, 0.4), back) +
    // (cut off at a slant where it joins the chest, for when the neck bends there)
    area(ribbon(1, 0.42, i ? 0.6 : -r0 * 0.55), throat);
  // the folds of its throat, and its marks: stripes round the back of the blue one, spots on the other
  let folds = '';
  for (let y = 2; y < l; y += 3.6) {
    const q = r0 + ((r1 - r0) * y) / l;
    folds += `M${f(q * 0.5)} ${f(-y)}Q${f(q * 0.75)} ${f(-y + 0.9)} ${f(q * 0.96)} ${f(-y - 0.2)}`;
  }
  h += line(folds, back, 0.45, 0.45);
  for (let y = l * 0.25; y < l; y += l * 0.5) {
    const q = r0 + ((r1 - r0) * y) / l;
    h += blue
      ? area(
          `M${f(-q)} ${f(-y - 1.6)}Q${f(-q * 0.3)} ${f(-y - 1.5)} ${f(q * 0.18)} ${f(-y + 0.4)}Q${f(-q * 0.4)} ${f(-y + 1)} ${f(-q)} ${f(-y + 1.7)}Z`,
          marks,
          0.8
        )
      : disc(-q * 0.5, -y, q * 0.2, marks, q * 0.24, 0.85) +
        (y < l / 2 ? disc(-q * 0.02, -l * 0.5, q * 0.14, marks, q * 0.17, 0.7) : '');
  }
  return [[-r0 - 0.5, -l - r1 - 0.5, r0 + 0.8, 1.2], h];
}

/**
 * Its head, the back of its skull at (0, 0), without the jaw. (The one that isn't blue has lashes.)
 */
const headOf = ([skin, back, throat, marks], blue) =>
  area(
    'M-3.400 2C-4.600-3-2-6.800 2-7.200C4-9.600 8-10.200 10-7.600C12-6 14.500-4 17.500-2.800C20.500-1.800 21.600.6 20.800 2.400C19.500 4 15 4.300 10.500 4.200C5.500 4.600 1.500 5.600-1.500 4.800C-3 4.300-3.400 3.400-3.400 2Z',
    skin
  ) +
  area(
    'M-3.400 2C-4.600-3-2-6.800 2-7.200C4-9.600 8-10.200 10-7.600C6.500-8 4-6 2.500-4.500C.5-2.500-1.500 0-3.400 2Z',
    back
  ) +
  area(
    'M13-2.200C15 0 15.500 2.500 14.500 4.200C18 4 20 3.500 20.800 2.400C21.600.6 20.500-1.800 17.500-2.800C16-3.300 14.500-3 13-2.200Z',
    throat,
    0.55
  ) +
  line('M20.400 2.700C17 3.800 12.500 3.700 8.500 2.400', marks, 0.65) +
  disc(18.2, -1.3, 0.7, marks, 0.5) +
  disc(9.5, 1, 1.9, blue ? '#e79a92' : '#ee8f6a', 1.2, 0.5) +
  // its eye
  disc(6.2, -3, 2.1, '#fffdf2', 2.3) +
  disc(6.5, -2.9, 1.6, '#33261c', 1.9) +
  disc(7.1, -3.7, 0.6, '#fff') +
  (blue ? '' : line('M4.200-4.600L3-5.800M5.400-5.200L4.800-6.700M6.900-5.300L7-6.800', marks, 0.5));

/** Its lower jaw (it chews). */
const jawOf = ([, , throat, marks]) =>
  area(
    'M7.500 2.200C11 3.800 16 4.200 20 3C19.600 5 15.500 6.400 11 6.200C7 6 4.500 4.500 5 2.600Z',
    throat
  ) + line('M7 5.400C10 6.500 15 6.300 18.500 4.700', marks, 0.3, 0.5);

/** Its eyelid (it blinks). */
const lidOf = ([, back, , marks]) =>
  disc(6.3, -3, 2.5, back, 2.7) + line('M4.200-2.200Q6.300-.9 8.500-2.300', marks, 0.55);

/**
 * Its body, standing (the bank hides its legs): the foot of its neck at (0, 0). It has stripes if
 * it's blue, or else spots.
 */
const bodyOf = ([skin, back, throat, marks], blue) =>
  area(
    'M8.100 1.700A8.300 8.300 0 0 0-1.700-8.100C-7-9.300-11-10.500-17-12C-28-15-38-16.500-50-14C-66-11-76-2-88 8C-104 20-128 26-156 24C-130 34-104 34-86 28C-84 34-82 38-79 40C-60 48-34 49-14 43C2 38 9.900 20 8.100 1.700Z',
    skin
  ) +
  // (its back is round over the shoulder, which only shows once the neck bends)
  area(
    'M6.500-5.200A8.300 8.300 0 0 0-1.700-8.100C-7-9.300-11-10.500-17-12C-28-15-38-16.500-50-14C-66-11-76-2-88 8C-104 20-128 26-156 24C-126 27-104 23-86 13C-70 4-56-3-42-2.500C-30-2-22 2.500-13 3.800C-7 4.500-3.800 2-3.300-.700C-2-4 2-5.500 6.500-5.200Z',
    back
  ) +
  area(
    'M8.100 1.700C9.900 20 2 38-14 43C-34 49-60 48-79 40C-58 38-36 39-19 33C0 27 4.800 13 3.500.700L4.500-4L8.700 1Z',
    throat
  ) +
  line(
    'M5.200 5.500Q7.500 6.800 9.200 6.200M5.300 9.500Q7.500 11 9.400 10.500M4.800 13.500Q7 15.500 9 15.200',
    back,
    0.45,
    0.45
  ) +
  (blue
    ? area(
        'M-12-10.700Q-10-3-13 3.700Q-17-2-19-12.500ZM-30-14.500Q-27-6-31 0Q-35-6-36-15.300ZM-46-14.600Q-44-5-49 4Q-52-5-52-13.500ZM-62-9.500Q-61 1-67 9Q-69-1-67-6.500ZM-78-.5Q-79 9-86 16Q-86 8-83 4Z',
        marks,
        0.75
      )
    : disc(-14, -4.5, 2.4, marks, 2.8, 0.8) +
      disc(-25, -7, 3, marks, 2.6, 0.8) +
      disc(-36, -9.5, 3.4, marks, 2.8, 0.8) +
      disc(-48, -7, 3.8, marks, 3, 0.8) +
      disc(-30, 1, 2.6, marks, 2.2, 0.7) +
      disc(-60, -3, 3.4, marks, 2.8, 0.8) +
      disc(-42, 4, 3.2, marks, 2.6, 0.7) +
      disc(-71, 4, 3, marks, 2.3, 0.7));

/**
 * A long-neck's neck and head in motion: every part inside the one below it.
 * hide: which of HIDES; size: px to one of its units; long: its neck's length;
 * bent, low: how the parts of its neck and its head point once it has bent
 * down; delay: how many seconds into its movements it starts.
 */
function neckOf({ hide, size, long, bent, low }, delay) {
  const colours = HIDES[hide];
  const blue = hide === 'blue';
  /** Some of its units, in px. */
  const px = (n) => `${fx(n * size)}px`;
  /**
   * A picture in its units about its joint, in the box from (x0, y0) to (x1, y1). cls: its class.
   */
  const part = ([x0, y0, x1, y1], inner, cls = '') =>
    `<svg${cls ? ` class="${cls}"` : ''} viewBox="${fx(x0)} ${fx(y0)} ${fx(x1 - x0)} ${fx(y1 - y0)}" style="left:${px(x0)};top:${px(y0)};width:${px(x1 - x0)};height:${px(y1 - y0)}">${inner}</svg>`;
  /**
   * A joint `up` units along the part before it, and what's on it (`inner`). In degrees: `a` how
   * far it's turned as it stands, `b` how much further when it bends down, `sway` how far it swings
   * (0: not at all). wait: seconds into its swing.
   */
  const joint = (up, a, b, sway, wait, inner) =>
    el(
      `prehistoric-joint${sway ? ' prehistoric-swaying' : ''}`,
      {
        top: px(-up),
        '--a': deg(a),
        '--b': deg(b),
        ...(sway && { '--w': deg(sway), '--delay': `${fx(-delay - wait)}s` }),
      },
      inner
    );
  // the head looks a little down as it stands
  const [stood, turned] = [6 - STANDING[8], low - bent[8]];
  let h = joint(
    (NECK[8] * long) / 100,
    stood,
    turned - stood,
    2.4,
    0,
    `<div class="prehistoric-chew">${part([3.5, 1, 21.5, 7.5], jawOf(colours))}</div>${part([-5, -11, 22.5, 7], headOf(colours, blue))}${part([3, -6.5, 9.5, 0.5], lidOf(colours), 'prehistoric-lid')}`
  );
  for (let i = 8; i >= 0; i--) {
    const [a, b] = [STANDING[i] - (STANDING[i - 1] ?? 0), bent[i] - (bent[i - 1] ?? 0)];
    h = joint(
      i ? (NECK[i - 1] * long) / 100 : 0,
      a,
      b - a,
      i % 2 ? 1.3 + i * 0.2 : 0, // (every other one is enough, and half the work)
      (8 - i) * 0.22,
      part(...neckPart(i, long, colours, blue)) + h
    );
  }
  return h;
}

/**
 * Where the two of them stand, how big they are, and how they bend down to the nest: what neckOf
 * takes, and x and y, the feet of their necks. (Where everything else goes: see valleyPlan.)
 */
function giants({ W, H, M, wide, nest }) {
  return [
    { hide: 'blue', left: true, k: 1 },
    { hide: 'sand', left: false, k: 0.8 },
  ].map(({ hide, left, k }) => {
    // On a phone their feet are below the screen, close to its sides, and their
    // necks (which are longer there) run up them. On a wide screen they stand
    // behind the bank, near enough to the nest to reach it.
    const long = wide ? 100 : 123;
    const size = ((H * (wide ? 0.49 : 0.9)) / long) * k;
    const y = H * (wide ? (left ? 0.66 : 0.7) : 1.06);
    const x = wide ? Math.max(W * 0.1, nest.x - nest.w * 0.5 - size * 92) : M * (left ? -0.03 : 0.02); // (from its side of the screen)
    // where its nose goes, by the outermost baby; how the neck gets there depends on
    // which way the head looks then, and the other way round: a few rounds settle it
    const nose = [nest.x - nest.w * (wide ? 0.5 : 0.42) - x, nest.y - nest.w * (wide ? 0.38 : 0.44) - y];
    let low = 30;
    let bent;
    for (let i = 0; i < 6; i++) {
      const back = go(nose[0], nose[1], 90 + low, -20.5 * size); // (the back of its head)
      bent = archTo(back[0] / size, back[1] / size, long);
      low = (low + Math.min(50, Math.max(8, bent[8] - 105))) / 2;
    }
    return { hide, left, size, long, x: left ? x : W - x, y, bent, low };
  });
}

// an egg standing on (0, 0), 26 wide and 34 tall, and how it's speckled
const EGG = 'M0-34C7.500-34 13-21 13-12.500C13-4.500 7.500 0 0 0S-13-4.500-13-12.500C-13-21-7.500-34 0-34Z';

const SPECKLES =
  'M-6-24h.01M-1-28h.01M5-24h.01M-9-15h.01M-3-18h.01M3-15h.01M9-14h.01M-6-7h.01M0-9h.01M6-6h.01M-10-9h.01M2-22h.01M10-19h.01';

/** An egg: `marks` the colour of its speckles. */
const egg = (marks) =>
  area(EGG, '#fdf5e0') +
  area(
    'M4-33C10-29 13-19 13-12.500C13-4.500 7.500 0 0 0C-5 0-9-2-11-5C-2-3 6-6 8-14C9.500-21 8-28 4-33Z',
    '#e8d6b2'
  ) +
  line(SPECKLES, marks, 2.4, 0.75) +
  line('M-8-22C-7-26-5-29-3-31', '#fff', 2, 0.9);

/**
 * An egg that stirs, standing on (x, y), `k` px to its unit. whose: one of HIDES; vars: how it
 * leans and moves (--turn, --d, --delay).
 */
const eggAt = (x, y, k, whose, vars) =>
  sprite(
    'prehistoric-egg',
    x - 15 * k,
    y - 35 * k,
    30 * k,
    37 * k,
    '-15 -35 30 37',
    egg(HIDES[whose][3]),
    vars
  );

// the eggs in the nest: [x, y, how big, how it leans, whose] in parts of the nest's width, the ones at the back first
const EGGS = [
  [-0.17, -0.03, 0.92, -9, 'sand'],
  [0.17, -0.03, 0.92, 10, 'blue'],
  [-0.29, 0.05, 1, -16, 'blue'],
  [0, 0.055, 1.08, 2, 'sand'],
  [0.29, 0.05, 1, 15, 'blue'],
];

/** When each egg hatches in the win, in seconds: the middle one of the front row first. */
const popTime = (i) => 0.625 + [0.5, 0.25, 0.125, 0, 0.375][i];

/**
 * The nest's twigs, about its middle, `w` across: the back of it, or if `front`, the front (which
 * hides the eggs' feet).
 */
function twigs(r, w, front) {
  const lots = { '#7a5630': '', '#9b7343': '', '#b98f58': '', '#5e4023': '' };
  const names = Object.keys(lots);
  const n = 74;
  for (let i = 0; i < n; i++) {
    const a = (front ? 0 : 180) + (i / n) * 180 + between(r, -3, 3); // (0: to the right, 90: towards us)
    const [c, s] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
    const q = between(r, 0.42, 0.52);
    const [x, y] = [c * q * w, s * q * w * 0.27 + (front ? between(r, -0.01, 0.075) * w : 0)];
    const l = w * between(r, 0.1, 0.2);
    const tilt = Math.atan2(c * 0.27, -s) + between(r, -0.4, 0.4);
    const [dx, dy] = [(Math.cos(tilt) * l) / 2, (Math.sin(tilt) * l) / 2];
    lots[names[i % 4]] +=
      `M${fx(x - dx)} ${fx(y - dy)}Q${fx(x + dy * 0.2)} ${fx(y - dx * 0.12)} ${fx(x + dx)} ${fx(y + dy)}`;
  }
  // (dark between the ones in front)
  const gaps = area(
    `M${fx(-w * 0.44)} 0Q0 ${fx(w * 0.36)} ${fx(w * 0.44)} 0Q0 ${fx(w * 0.2)} ${fx(-w * 0.44)} 0Z`,
    '#5e4023'
  );
  return (front ? gaps : '') + names.map((c) => line(lots[c], c, w * 0.014)).join('');
}

// a flying reptile seen from the side, going to the right, about its shoulder: its body, and a wing (the far one is the same, darker)
const PTERO =
  area(
    'M-24 3C-14-5 0-7 10-5C14-6 16-9 18-13C19-17 23-19 27-18C22-23 14-27 4-28C14-31 26-27 32-20C38-19 48-16 58-10C47-11 38-11 32-12C28-11 25-8 23-4C19 2 12 6 2 7C-8 8-16 7-24 3Z',
    '#d8745a'
  ) +
  area('M-24 3C-16 2-4 4 6 3C14 2 20-2 23-5C19 2 12 6 2 7C-8 8-16 7-24 3Z', '#f8dcc0') +
  area('M4-28C14-31 26-27 32-20C24-21 14-24 4-28Z', '#f2b045') +
  line('M-10 6L-26 12M-14 5L-29 7', '#d8745a', 1.8) +
  disc(28, -16.5, 1.7, '#33261c');

/** Its wing, in these two colours. */
const PTERO_WING = (skin, bone) =>
  area(
    'M8 2C6-14-6-34-30-46C-52-54-70-52-86-44C-70-42-62-36-56-28C-46-28-40-22-36-14C-26-14-18-6-12 5C-4 8 4 7 8 2Z',
    skin
  ) +
  line('M7 0C4-14-8-32-30-44C-52-52-70-50-86-44', bone, 3) +
  line('M-30-44L-56-28M-30-44L-36-14M-26-42L-12 4', bone, 0.9, 0.5);

/** One of them, its wings beating, filling its place. */
function flying() {
  /** One of its pictures. */
  const pic = (inner) => `<svg viewBox="-90 -60 160 120">${inner}</svg>`;
  return `<div class="prehistoric-wingbeat">${pic(`<g transform="translate(5 -3)">${PTERO_WING('#b95f4c', '#8f4538')}</g>`)}</div>${pic(PTERO)}<div class="prehistoric-wingbeat">${pic(PTERO_WING('#ea9a78', '#b95f4c'))}</div>`;
}

/**
 * One of them, `s` px across, crossing a screen `W` wide at a height of `y`, and `dy` lower
 * halfway. secs: how long it takes, and the wait until it's back; delay: seconds into that; rest:
 * how far across it is with motion reduced (0 to 1).
 */
const flier = (W, y, s, secs, delay, dy, rest) =>
  el(
    'prehistoric-soar',
    {
      left: `${fx(-s * 1.1)}px`,
      top: `${fx(y)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s * 0.75)}px`,
      '--dx': `${fx(W + s * 2.2)}px`,
      '--dy': `${fx(dy)}px`,
      '--rest': rest,
      '--d': `${secs}s`,
      '--delay': `${-delay}s`,
    },
    flying()
  );

/**
 * The waterfall down the middle tower (falls: its x, width and height; lake: where the water is;
 * both from valleyPlan): streaks of water in a narrow box, sliding down it by half their length and
 * round again; and spray at its foot.
 */
function waterfall(r, { M, lake, falls }) {
  const w = falls.w * 0.17;
  const tall = falls.tall * 0.93;
  let [streaks, dim] = ['', ''];
  for (let i = 0; i < 16; i++) {
    const [x, y, l] = [r() * w, r() * tall, tall * between(r, 0.12, 0.3)];
    // (each twice, a box apart, so that the loop has no seam)
    const d = `M${fx(x)} ${fx(y)}v${fx(l)}M${fx(x)} ${fx(y + tall)}v${fx(l)}M${fx(x)} ${fx(y - tall)}v${fx(l)}`;
    if (i % 3) streaks += d;
    else dim += d;
  }
  return (
    el(
      'prehistoric-falls',
      {
        left: `${fx(falls.x - w * 0.62)}px`,
        top: `${fx(lake - tall)}px`,
        width: `${fx(w)}px`,
        height: `${fx(tall)}px`,
      },
      `<div class="prehistoric-falling"><svg viewBox="0 0 ${fx(w)} ${fx(tall * 2)}">${line(dim, '#a6d6d2', w * 0.1, 0.8)}${line(streaks, '#fff', w * 0.13, 0.9)}</svg></div>`
    ) +
    el('prehistoric-spray', {
      left: `${fx(falls.x - w * 0.12 - M * 0.07)}px`,
      top: `${fx(lake - M * 0.035)}px`,
      width: `${fx(M * 0.14)}px`,
      height: `${fx(M * 0.06)}px`,
    })
  );
}

// an egg broken open (its top off along this line), a baby looking out of it, and what flies off
const CRACK = 'L9-17.500L5-12L0-18.500L-5-12L-9-17.500L-13-12.500';

/** The top of an egg's shell. */
const shellTop = (marks) =>
  area(`M0-34C7.500-34 13-21 13-12.500${CRACK}C-13-21-7.500-34 0-34Z`, '#fdf5e0') +
  area('M4-33C10-29 13-19 13-12.500L9-17.500L7.500-15.400C9-21 8-28 4-33Z', '#e8d6b2') +
  line('M-6-24h.01M-1-28h.01M5-24h.01M1-21h.01M9.500-20h.01M-9.500-18.500h.01', marks, 2.4, 0.75);

/** The bottom of it, in front of the baby. */
const shellCup = (marks) =>
  area(`M13-12.500${CRACK}C-13-4.500-7.500 0 0 0S13-4.500 13-12.500Z`, '#fdf5e0') +
  area('M9-17.500L13-12.500C13-4.500 7.500 0 0 0C-5 0-9-2-11-5C-2-3 6-6 8-14Z', '#e8d6b2') +
  line('M-9.500-11.500h.01M-4-8h.01M2-10.500h.01M8-9h.01M-6-4h.01M3-4h.01', marks, 2.4, 0.75);

/** A baby long-neck, looking to the right, its foot (never seen) at (0, 0). hat: it has the top of its egg on its head. */
const baby = ([skin, back, throat, marks], hat) =>
  area('M-5-3C-9-10-8-26-6-36H7C9-26 9.500-10 5-3Z', skin) +
  area('M0-3C0-14 1-26 2-35H7C9-26 9.500-10 5-3Z', throat) +
  area('M-5-3C-9-10-8-26-6-36H-2C-4-26-5-14-3-3Z', back) +
  line('M3-24Q5.500-23 8.200-24M3-19Q6-18 9-19M3-29Q5.500-28 7.600-29', back, 0.9, 0.5) +
  // its great round head
  area(
    'M-9-36C-13-47-6-58 5-58C12-58 17-54 20.500-49C25-47 28-43 26-38.500C23-33.500 15-33 8-33C1-32-7-31.500-9-36Z',
    skin
  ) +
  area('M-9-36C-13-47-6-58 5-58C1-54-5-47-5-39C-5-36-3-33.500-1-32.600C-5-32.500-8-33.500-9-36Z', back) +
  area(
    'M15.500-49.500C17.500-45 17.500-38 15.500-33.600C20.500-34 24.500-35.500 26-38.500C28-43 25-47 20.500-49C18.500-50 16.500-50 15.500-49.500Z',
    throat,
    0.6
  ) +
  disc(7.5, -45.5, 5.6, '#fffdf2', 6.4) +
  disc(8.5, -45, 4.4, '#33261c', 5.2) +
  disc(10.2, -47.4, 1.7, '#fff') +
  disc(7, -42.8, 0.9, '#fff') +
  disc(12.5, -38.8, 2.8, '#ef9a8a', 1.8, 0.6) +
  disc(22.5, -44, 0.9, marks) +
  line('M24.500-39C20.500-35.800 15.500-35.600 12.500-37', marks, 1.2) +
  (hat
    ? `<g transform="translate(-1 -49) rotate(-16) scale(.94)"><g transform="translate(0 16)">${shellTop(marks)}</g></g>`
    : '');

/**
 * An egg that has hatched, standing on (x, y), `k` px to its unit and leaning
 * `lean` degrees: the bottom of its shell, and a baby popping up in it (which
 * looks to the left if it's blue, as its parent is there). hat: it has the top
 * of its egg on its head; still: once it's up, it doesn't look about; vars: when
 * it comes (--t), and how far into looking about it is (--delay).
 */
function hatched(x, y, k, lean, whose, { hat = false, still = false } = {}, vars = {}) {
  const marks = HIDES[whose][3];
  const left = whose === 'blue';
  /**
   * A picture of the box from (x0, y0), w x h, in its place in the whole one: 68 x 88 from
   * (-34, -86). (The lean is in the pictures: a piece that's turned costs a phone more to draw.)
   */
  const pic = (inner, x0, y0, w, h) =>
    `<svg viewBox="${x0} ${y0} ${w} ${h}" style="left:${fx((x0 + 34) / 0.68)}%;top:${fx((y0 + 86) / 0.88)}%;width:${fx(w / 0.68)}%;height:${fx(h / 0.88)}%"><g transform="rotate(${fx(lean)})">${inner}</g></svg>`;
  const up = put(baby(HIDES[whose], hat), 0, 0, left ? -1 : 1, 1);
  return el(
    'prehistoric-hatch',
    {
      left: `${fx(x - 34 * k)}px`,
      top: `${fx(y - 86 * k)}px`,
      width: `${fx(68 * k)}px`,
      height: `${fx(88 * k)}px`,
      ...vars,
    },
    pic(disc(0, -13.5, 12.2, '#d2ba8c', 4.6), -16, -21, 32, 15) +
      `<div class="prehistoric-popup${still ? '' : ' prehistoric-looks'}">${left ? pic(up, -34, -62, 53, 62) : pic(up, -21, hat ? -86 : -62, 53, hat ? 86 : 62)}</div>` +
      pic(shellCup(marks), -17, -22, 34, 24)
  );
}

const HEART = 'M0 9C-12 0-10-10-4-10C-1.500-10 0-8 0-6C0-8 1.500-10 4-10C10-10 12 0 0 9Z';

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
 * A <div> of a scene, as HTML (prehistoric.css places it absolutely). `cls`: its classes;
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
/** An SVG as big as the scene, drawn in its pixels. */
const screen = (inner, cls = 'prehistoric-full') =>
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
 * A picture that rocks about its foot (prehistoric-sway): `inner` is drawn about (0, 0),
 * the foot, which goes at (x, y); `box` is how far the drawing reaches from
 * there: [left, up, right, down] in px. `turn`: how many degrees it rocks.
 * `secs`: how long one swing takes; `delay`: how many seconds into it this one
 * is.
 */
function rocker(x, y, box, inner, { turn = 1.2, secs = 7, delay = 0 } = {}) {
  const [l, u, rt, d] = box;
  const w = l + rt;
  const h = u + d;
  return sprite('prehistoric-sway', x - l, y - u, w, h, `${fx(-l)} ${fx(-u)} ${fx(w)} ${fx(h)}`, inner, {
    'transform-origin': `${fx(l)}px ${fx(u)}px`,
    '--turn': deg(turn),
    '--d': `${fx(secs)}s`,
    '--delay': `${fx(-delay)}s`,
  });
}

/** Something that grows up from (0, 0), standing `y` of the way down the middle of a box `size` px across. */
const growing = (size, y, drawing) =>
  box(size, size, screen(`<g transform="translate(${fx(size / 2)} ${fx(size * y)})">${drawing}</g>`));
/** A piece of the valley, W x H px, the morning sky behind it. */
const inTheMist = (w, h, inside) =>
  box(w, h, defs(VALLEY_PAINT) + el('prehistoric-glow prehistoric-morning', {}) + inside, 'prehistoric-cut');

/** Have the stylesheet play something: mark the first `cls` in `place` for `ms`. Returns whether it did (not while it's still playing). */
function play(place, cls, ms) {
  const it = place.querySelector(`.${cls}`);
  if (!it || 'playing' in it.dataset) return false;
  it.dataset.playing = '';
  setTimeout(() => delete it.dataset.playing, ms);
  return true;
}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="prehistoric ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#fbf1d3, #dcefd6)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  {
    id: 'blue',
    name: { en: 'Blue dinosaur', es: 'Dinosaurio azul' },
    draw: (s) => longNeck(s, 'blue'),
    win: bow,
  },
  { id: 'nest', name: { en: 'Nest of eggs', es: 'Nido con huevos' }, draw: (s) => nest(s), win: hatch },
  {
    id: 'valley',
    name: { en: 'Misty valley', es: 'Valle con niebla' },
    fills: true,
    wide: true,
    draw: (w, h) => mistyValley(w, h),
  },
  {
    id: 'baby',
    name: { en: 'Baby dinosaur', es: 'Bebé dinosaurio' },
    draw: (s) => hatchling(s, 'blue'),
    win: duck,
  },
  { id: 'flying', name: { en: 'Flying reptile', es: 'Reptil volador' }, draw: (s) => flyingReptile(s) },
  { id: 'tree', name: { en: 'Tree fern', es: 'Helecho gigante' }, draw: (s) => tree(s) },
  {
    id: 'orange',
    name: { en: 'Orange dinosaur', es: 'Dinosaurio naranja' },
    draw: (s) => longNeck(s, 'sand'),
    win: bow,
  },
  { id: 'falls', name: { en: 'Waterfall', es: 'Cascada' }, fills: true, draw: (w, h) => waterfallAt(w, h) },
  { id: 'egg', name: { en: 'Egg', es: 'Huevo' }, draw: (s) => oneEgg(s) },
  { id: 'branch', name: { en: 'Ginkgo branch', es: 'Rama de ginkgo' }, draw: (s) => branch(s) },
  {
    id: 'hat',
    name: { en: 'Baby in a shell', es: 'Bebé con cascarón' },
    draw: (s) => hatchling(s, 'sand', true),
    win: duck,
  },
  { id: 'fern', name: { en: 'Fern', es: 'Helecho' }, draw: (s) => fernAt(s) },
  {
    id: 'footprints',
    name: { en: 'Footprints', es: 'Huellas' },
    fills: true,
    wide: true,
    draw: (w, h) => footprints(w, h),
  },
  { id: 'horsetails', name: { en: 'Horsetails', es: 'Colas de caballo' }, draw: (s) => horsetailsAt(s) },
  { id: 'leaf', name: { en: 'Ginkgo leaf', es: 'Hoja de ginkgo' }, draw: (s) => leaf(s) },
];
