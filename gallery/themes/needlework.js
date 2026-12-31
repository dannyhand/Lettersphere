/*! Needlework, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A mulberry cloth sewn all round with flowers, birds and hares in bright
// thread, satin stitch and knots, and a needle that's always sewing in one
// flower more. It's all SVG, moved by CSS and a little JavaScript (the needle:
// see begin()).
//
// To use it in a project of your own, copy this file and needlework.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="needlework.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, begin, win, bird } from './needlework.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     const stop = begin(scene); // starts what a script moves in it (and stop() stops it)
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = bird(240); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, begin, win, bird, hare, flower, needleAtWork,
// heart, butterfly, spool, rollingReels, garland, cloth.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(102), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="needlework needlework-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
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
  return (!still() && keepSewing(place)) || (() => {});
}

/**
 * Needlework: flowers, birds and hares sewn in bright thread on a mulberry
 * cloth, satin stitch and knots, with a hem of running stitches; two
 * butterflies that have come loose, and a needle always sewing in one flower
 * more.
 */
function drawScene(r, W, H) {
  const p = clothPlan(W, H);
  const { u, w, h, wide, apart, hare, perch, bird } = p;
  layout.needlework = p;
  const side = clothSide(r, p) + clothMeadow(r, p);
  // the hem: a line of running stitches all round
  const hem = `M9 6H${tenth(w - 9)}Q${tenth(w - 6)} 6 ${tenth(w - 6)} 9V${tenth(h - 9)}Q${tenth(w - 6)} ${tenth(h - 6)} ${tenth(w - 9)} ${tenth(h - 6)}H9Q6 ${tenth(h - 6)} 6 ${tenth(h - 9)}V9Q6 6 9 6Z`;
  const running = 'stroke-dasharray:7 5.5';
  // the stalk of the first flower that's sewn is there already
  const stalk =
    cord(winding(w / 2 - 1, h - 8, w / 2, h - 60, 3, 1), 'moss', THREAD * 1.6) +
    stamp('leaf', w / 2 - 1, h - 14, 0.85, -44) +
    stamp('moss', w / 2, h - 22, 0.8, 46);
  const still =
    `<g transform="scale(${+u.toFixed(4)})">` +
    `<rect width="${tenth(w)}" height="${tenth(h)}" style="fill:url(#needlework-sprigs)"/>` +
    `<path transform="translate(.8 1.4)" d="${hem}" style="stroke:#2a0a24;stroke-opacity:.45;stroke-width:2.4;stroke-linecap:round;${running}"/><path d="${hem}" style="stroke:${SKEINS.cream[1]};stroke-width:2;stroke-linecap:round;${running}"/>` +
    `<g id="needlework-side">${side}</g><use href="#needlework-side" transform="translate(${tenth(w)} 0) scale(-1 1)"/>${stalk}</g>`;
  let moves = '';
  // what the needle sews, a piece for each stitch
  const work = samplers(p);
  work.forEach(({ x, y, skein, steps }, i) => {
    // all the pieces of one flower, with what keepSewing needs to know about each: where the needle
    // goes in for it, which flower it's of, and the colour of its thread
    const q = 26;
    for (const [art, [ax, ay], thread = skein] of steps)
      moves += sprite(
        'needlework-sewn',
        (x - q) * u,
        (y - q) * u,
        q * 2 * u,
        q * 2 * u,
        `${-q} ${-q} ${q * 2} ${q * 2}`,
        art
      ).replace(
        '<div ',
        `<div data-at="${fx((x + ax) * u)}px,${fx((y + ay) * u)}px" data-of="${i}" data-yarn="${SKEINS[thread][1]}" `
      );
  });
  for (const s of [1, -1]) {
    // a bird, its feet on the branch, its wing by itself, and the thread it trails when it flies
    const [x, y] = [s > 0 ? perch[0] : w - perch[0], perch[1] + 6];
    const q = bird * u;
    /** One of its layers: the class it moves by (`cls`), and its drawing. */
    const layer = (cls, art) =>
      `<div class="${cls}"><svg viewBox="-70 -74 140 80">${put(art, 0, 0, s, 1)}</svg></div>`;
    moves += el(
      'needlework-bird',
      {
        left: `${fx(x * u - 70 * q)}px`,
        top: `${fx(y * u - 74 * q)}px`,
        width: `${fx(140 * q)}px`,
        height: `${fx(80 * q)}px`,
        '--m': s,
        '--w': `${W}px`,
        '--h': `${H}px`,
      },
      layer(
        'needlework-trail',
        line('M-52-18C-66-34-76 4-92-14S-116-30-128-10S-152 0-160-16', SKEINS.gold[0], 3) +
          line('M-52-18C-66-34-76 4-92-14S-116-30-128-10S-152 0-160-16', SKEINS.gold[1], 2)
      ) +
        layer('needlework-still', BIRD) +
        layer('needlework-wing', BIRD_WING)
    );
    const [hx, hy, k] = [(w / 2 - s * apart) * u, (h - 9) * u, hare * u];
    moves += el(
      'needlework-hare',
      {
        left: `${fx(hx - 54 * k)}px`,
        top: `${fx(hy - 112 * k)}px`,
        width: `${fx(108 * k)}px`,
        height: `${fx(118 * k)}px`,
        '--m': s,
        '--delay': `${s > 0 ? 0 : -3.4}s`,
      },
      `<div class="needlework-ears" style="transform-origin:${s > 0 ? 64 : 36}% 45%"><svg viewBox="-54 -112 108 118">${put(HARE_EARS, 0, 0, s, 1)}</svg></div><svg viewBox="-54 -112 108 118">${put(HARE, 0, 0, s, 1)}</svg>`
    );
  }
  moves +=
    flutterer(W * 0.3, H * (wide ? 0.3 : 0.5), u * 0.62, [W * 0.28, -H * 0.05], 17, -3) +
    // (this one below the garland)
    flutterer(
      W * 0.7,
      wide ? H * 0.2 : Math.max(H * 0.115, 86 * u),
      u * 0.54,
      [-W * 0.34, H * 0.045],
      21,
      -11
    );
  // the needle, over all of it, in a box whose foot is the cloth: it goes out of sight there
  const { x, y, steps } = work[0];
  const [ax, ay] = steps[0][1];
  moves += el(
    'needlework-needle',
    {
      '--yarn': SKEINS[work[0].skein][1],
      transform: `translate(${fx((x + ax) * u)}px,${fx((y + ay) * u)}px) rotate(24deg)`,
    },
    el(
      'needlework-pierced',
      {
        left: `${fx(-32 * u)}px`,
        top: `${fx(-80 * u)}px`,
        width: `${fx(64 * u)}px`,
        height: `${fx(80 * u)}px`,
      },
      sprite('needlework-shuttle', 0, 0, 64 * u, 80 * u, '-32 -80 64 80', NEEDLE)
    )
  );
  const sprig =
    [0, 90, 180, 270]
      .map((a) => satin(placed(petal(7, 5.5, 0.5), a + 45, 0, 0), a + 45, 'mulberry', { shine: 0 }))
      .join('') + knots([[0, 0]], 'mulberry', 1.5);
  const scene =
    defs(
      `<pattern id="needlework-sprigs" width="64" height="84" patternUnits="userSpaceOnUse"><g transform="translate(16 21)">${sprig}</g><g transform="translate(48 63)">${sprig}</g></pattern>` +
        Object.entries(SEWN)
          .map(([name, sewn]) => `<g id="needlework-motif-${name}">${sewn()}</g>`)
          .join('')
    ) +
    el('needlework-cloth', { '--thread': `${fx(Math.max(2, u * 2.1))}px` }) +
    `<svg class="needlework-full" viewBox="0 0 ${W} ${H}">${still}</svg>` +
    moves;
  return scene;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. Reels of thread
 * roll across from both sides, coming undone in loops behind them, the sewn
 * birds take off with a thread still trailing, and the hares hop.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.needlework-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 1.6);
  const layer = document.createElement('div');
  layer.className = 'needlework-win';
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
 * The win: reels of thread roll across from both sides, coming undone in loops behind them, the sewn
 * birds take off from the cloth with a thread still trailing, and the hares hop.
 */
function drawWin(r, W, H) {
  const p = layout.needlework;
  if (!p) return '';
  const { u, wide } = p;
  const q = u * (wide ? 1.15 : 1);
  const edge = 34 * q; // (they start and end this far past the edges)
  const run = W + edge * 2;
  return (
    wide
      ? [
          [0.93, 1, 'gold', 0],
          [0.74, -1, 'sky', 0.35],
          [0.5, 1, 'coral', 0.6],
          [0.27, -1, 'cream', 0.15],
          [0.1, 1, 'pink', 0.45],
        ]
      : [
          [0.955, 1, 'gold', 0],
          [0.875, -1, 'sky', 0.35],
          [0.6, 1, 'coral', 0.6],
          [0.225, -1, 'cream', 0.2],
          [0.095, 1, 'pink', 0.45],
        ]
  )
    .map(([t, s, skein, wait]) => {
      // a row that comes undone: its loops go, and a reel rolls along it and winds up the thread.
      // t: how far down the screen it is; s: does the reel come from the left (1) or the right
      // (-1)?
      const secs = 2.3;
      const vars = { '--t': `${wait}s`, '--d': `${secs}s` };
      const box = 46 * q;
      return el(
        'needlework-run',
        {
          left: `${fx(-edge)}px`,
          top: `${fx(H * t - box / 2)}px`,
          width: `${fx(run)}px`,
          height: `${fx(box)}px`,
          ...(s < 0 && { transform: 'scaleX(-1)' }),
        },
        el(
          'needlework-undone',
          vars,
          sprite(
            'needlework-undoing',
            0,
            0,
            run,
            box,
            `0 -30 ${tenth(run / q)} 46`,
            loops(r, run / q, skein),
            vars
          )
        ) +
          el(
            'needlework-reel',
            {
              left: `${fx(-box / 2)}px`,
              width: `${fx(box)}px`,
              height: `${fx(box)}px`,
              '--far': `${fx(run)}px`,
              ...vars,
            },
            sprite('needlework-still', 0, 0, box, box, '-30 -23 46 46', reel(skein)) +
              sprite('needlework-wheel', 0, 0, box, box, '-30 -23 46 46', REEL_END(skein), {
                'transform-origin': `${fx((30 / 46) * 100)}% 50%`,
                '--a': deg((run / q / (Math.PI * 2 * 19)) * 360),
                ...vars,
              })
          )
      );
    })
    .join('');
}

// ---------------- one thing at a time ----------------

/** A sewn bird on its branch, `size` px across, looking to the right (or the left: `way` -1). */
export function bird(size, way = 1) {
  const k = (size * 0.94) / 128;
  const [x, y] = [size / 2 + 6 * k * way, size * 0.66];
  /** One of its layers. */
  const layer = (cls, art) =>
    `<div class="${cls}"><svg viewBox="-70 -74 140 80">${put(art, 0, 0, way, 1)}</svg></div>`;
  const branch =
    cord(winding(-58, 14, 52, 2, 3, 1), 'brown', THREAD * 1.8) +
    stamp('leaf', -30, 12, 0.9, 150) +
    stamp('moss', 26, 4, 0.8, 30) +
    stamp('leaf', 50, 2, 0.8, 75);
  return painted(
    size,
    size,
    `<svg class="needlework-whole" viewBox="${fx(-x / k)} ${fx(-y / k)} ${fx(size / k)} ${fx(size / k)}">${put(branch, 0, 0, way, 1)}</svg>` +
      el(
        'needlework-bird',
        {
          left: `${fx(x - 70 * k)}px`,
          top: `${fx(y - 74 * k)}px`,
          width: `${fx(140 * k)}px`,
          height: `${fx(80 * k)}px`,
          '--m': way,
        },
        layer('needlework-still', BIRD) + layer('needlework-lifting', BIRD_WING)
      )
  );
}

/** A sewn hare, `size` px tall, twitching its ears; `way`: 1 looks to the right, -1 to the left. */
export function hare(size, way = 1) {
  const k = (size * 0.94) / 118;
  return painted(
    size,
    size,
    el(
      'needlework-hare',
      {
        left: `${fx(size / 2 - 54 * k)}px`,
        top: `${fx(size * 0.03)}px`,
        width: `${fx(108 * k)}px`,
        height: `${fx(118 * k)}px`,
        '--m': way,
        '--delay': '-3s',
      },
      `<div class="needlework-ears" style="transform-origin:${way > 0 ? 64 : 36}% 45%"><svg viewBox="-54 -112 108 118">${put(HARE_EARS, 0, 0, way, 1)}</svg></div><svg viewBox="-54 -112 108 118">${put(HARE, 0, 0, way, 1)}</svg>`
    )
  );
}

/** One of the flowers, `size` px across: 'rose', 'pinks', 'blue', 'daisy', 'violet', 'golden', 'tulip', 'bell' or 'bud'. */
export function flower(size, kind = 'rose') {
  const [x, y, w] = FLOWER_ROOM[kind];
  return painted(
    size,
    size,
    `<svg class="needlework-whole" viewBox="${x} ${y} ${w} ${w}"><use href="#needlework-motif-${kind}"/></svg>`
  );
}

/** A needle and a flower, `size` px across. Tap it on the Gallery's page (or call sewIt) and it's sewn again, petal by petal. */
export function needleAtWork(size) {
  const k = size / 114;
  const [x, y] = [size * 0.35, size * 0.7];
  const steps = sewingOrder(26, 8, 'gold', 'coral', 'cream');
  const q = 30 * k;
  const flower = steps
    // (a piece of the flower, sewn already, with what keepSewing needs to know about it)
    .map(([art, [ax, ay]]) =>
      sprite('needlework-sewn needlework-done', x - q, y - q, q * 2, q * 2, '-30 -30 60 60', art).replace(
        '<div ',
        `<div data-at="${fx(x + ax * k)}px,${fx(y + ay * k)}px" data-of="0" data-yarn="${SKEINS.gold[1]}" `
      )
    )
    .join('');
  const [ax, ay] = steps[1][1];
  return painted(
    size,
    size,
    flower +
      el(
        'needlework-needle',
        {
          '--yarn': SKEINS.gold[1],
          transform: `translate(${fx(x + ax * k)}px,${fx(y + ay * k)}px) rotate(24deg)`,
        },
        el(
          'needlework-pierced',
          {
            left: `${fx(-32 * k)}px`,
            top: `${fx(-80 * k)}px`,
            width: `${fx(64 * k)}px`,
            height: `${fx(80 * k)}px`,
          },
          sprite('needlework-shuttle', 0, 0, 64 * k, 80 * k, '-32 -80 64 80', NEEDLE)
        )
      )
  );
}
/** Sew the flower of needleAtWork() again, in the element it's in; it goes on doing it, over and over. */
function sewIt(scene) {
  if (scene.dataset.sewing || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  scene.dataset.sewing = 1;
  keepSewing(scene);
}

/** A heart in satin stitch, `size` px across. */
export const heart = (size) =>
  painted(
    size,
    size,
    `<svg class="needlework-whole needlework-beating" viewBox="-21 -22 42 42">${HEART.map(([art]) => art).join('')}</svg>`
  );

/** A sewn butterfly, `size` px across, beating its wings. */
export function butterfly(size) {
  const q = (size * 0.94) / 47;
  return painted(
    size,
    size,
    `<div class="needlework-hovering">${[1, -1].map((s) => sprite('needlework-beat', size / 2 + (s > 0 ? 0 : -29 * q), size / 2 - 19 * q, 29 * q, 38 * q, `${s > 0 ? 0 : -29} -20 29 38`, put(FLUTTER_WING, 0, 0, s, 1), { 'transform-origin': s > 0 ? '0 50%' : '100% 50%' })).join('')}${sprite('needlework-still', size / 2 - 10 * q, size / 2 - 18 * q, 20 * q, 33 * q, '-10 -19 20 33', FLUTTER_BODY)}</div>`
  );
}

/** A reel of thread, `size` px across, its end hanging down. `color`: 'gold', 'coral', 'pink', 'sky', 'cream'... (see SKEINS). */
export const spool = (size, color = 'coral') => {
  const [dark, thread, light] = SKEINS[color];
  const end = 'M-8 14C-14 22-4 25-10 31C-15 36-24 30-26 36';
  return painted(
    size,
    size,
    `<svg class="needlework-whole" viewBox="-36 -27 64 64">${line(end, dark, 3)}${line(end, thread, 2)}<path d="${end}" style="stroke:${light};stroke-width:.8;stroke-dasharray:3 4"/>${reel(color)}${REEL_END(color)}</svg>`
  );
};

/** Reels of thread rolling to and fro across a box of `w` x `h` px, winding up and coming undone. */
export function rollingReels(w, h) {
  const r = seeded(3);
  const m = Math.min(w, h);
  const n = Math.max(2, Math.round(h / (m * 0.36)));
  const q = (m / n / 46) * (h / m) * 0.86;
  const edge = 34 * q;
  const run = w + edge * 2;
  let out = '';
  for (let i = 0; i < n; i++) {
    const color = ['gold', 'sky', 'coral', 'cream', 'pink', 'leaf'][i % 6];
    const vars = { '--t': '0s', '--d': `${fx(3.4 + (run / m) * 0.9)}s`, '--delay': `${fx(-1.2 - i * 1.3)}s` };
    const block = 46 * q;
    out += el(
      'needlework-run needlework-reels',
      {
        left: `${fx(-edge)}px`,
        top: `${fx((h * (i + 0.5)) / n - block / 2)}px`,
        width: `${fx(run)}px`,
        height: `${fx(block)}px`,
        ...(i % 2 && { transform: 'scaleX(-1)' }),
      },
      el(
        'needlework-undone',
        vars,
        sprite(
          'needlework-undoing',
          0,
          0,
          run,
          block,
          `0 -30 ${tenth(run / q)} 46`,
          loops(r, run / q, color),
          vars
        )
      ) +
        el(
          'needlework-reel',
          {
            left: `${fx(-block / 2)}px`,
            width: `${fx(block)}px`,
            height: `${fx(block)}px`,
            '--far': `${fx(run)}px`,
            ...vars,
          },
          sprite('needlework-still', 0, 0, block, block, '-30 -23 46 46', reel(color)) +
            sprite('needlework-wheel', 0, 0, block, block, '-30 -23 46 46', REEL_END(color), {
              'transform-origin': `${fx((30 / 46) * 100)}% 50%`,
              '--a': deg((run / q / (Math.PI * 2 * 19)) * 360),
              ...vars,
            })
        )
    );
  }
  return clothed(w, h, out);
}

/** A garland across a box of `w` x `h` px: a stalk that winds along, its leaves, and flowers in turn. */
export function garland(w, h) {
  const r = seeded(9);
  const n = Math.max(1, Math.round(h / (Math.min(w, h) * 0.8)));
  const u = Math.min(h / n / 88, w / 150);
  const [wide, tall] = [w / u, h / u];
  let art = '';
  for (let i = 0; i < n; i++) {
    const y = (tall * (i + 0.5)) / n;
    const pts = winding(-10, y, wide + 10, y, 9, wide / 96);
    art += cord(pts, 'moss', THREAD * 1.7) + leaves(pts, 17, 8, 1, r);
    const kinds = ['rose', 'daisy', 'blue', 'pinks', 'golden'];
    const count = Math.max(2, Math.round(wide / 56));
    for (let j = 0; j < count; j++) {
      const at = pts[Math.round(((j + 0.6) / (count + 0.2)) * (pts.length - 1))];
      art += stamp(kinds[(j + i * 2) % kinds.length], at[0], at[1], 0.8, j * 40);
    }
  }
  return clothed(w, h, `<svg class="needlework-whole" viewBox="0 0 ${fx(wide)} ${fx(tall)}">${art}</svg>`);
}

/** The cloth itself, filling a box of `w` x `h` px, with its hem of running stitches. */
export function cloth(w, h) {
  const u = Math.min(w, h) / 150;
  const [x, y] = [w / u, h / u];
  const hem = `M9 6H${tenth(x - 9)}Q${tenth(x - 6)} 6 ${tenth(x - 6)} 9V${tenth(y - 9)}Q${tenth(x - 6)} ${tenth(y - 6)} ${tenth(x - 9)} ${tenth(y - 6)}H9Q6 ${tenth(y - 6)} 6 ${tenth(y - 9)}V9Q6 6 9 6Z`;
  const sprig =
    [0, 90, 180, 270]
      .map((a) => satin(placed(petal(7, 5.5, 0.5), a + 45, 0, 0), a + 45, 'mulberry', { shine: 0 }))
      .join('') + knots([[0, 0]], 'mulberry', 1.5);
  return clothed(
    w,
    h,
    `<svg class="needlework-whole" viewBox="0 0 ${tenth(x)} ${tenth(y)}"><defs><pattern id="needlework-tiles" width="64" height="84" patternUnits="userSpaceOnUse"><g transform="translate(16 21)">${sprig}</g><g transform="translate(48 63)">${sprig}</g></pattern></defs><rect width="${tenth(x)}" height="${tenth(y)}" style="fill:url(#needlework-tiles)"/><path transform="translate(.8 1.4)" d="${hem}" style="stroke:#2a0a24;stroke-opacity:.45;stroke-width:2.4;stroke-dasharray:7 5.5"/><path d="${hem}" style="stroke:${SKEINS.cream[1]};stroke-width:2;stroke-dasharray:7 5.5"/></svg>`
  );
}

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

/**
 * How solid a shape is (`o`, 0 to 1), as a bit of CSS for its `fill` or its `stroke` (`name`);
 * nothing when it's fully solid.
 */
function see(name, o) {
  return o < 1 ? `;${name}-opacity:${o}` : '';
}

/** A filled shape: its path data, its colour, and how solid it is (`o`, 0 to 1). */
function area(d, colour, o = 1) {
  return `<path d="${d}" style="fill:${colour}${see('fill', o)}"/>`;
}

/** A line `w` thick along some path data, round at its ends; `o`: how solid (0 to 1). */
function line(d, colour, w, o = 1) {
  return `<path d="${d}" style="stroke:${colour};stroke-width:${fx(w)};stroke-linecap:round;stroke-linejoin:round${see('stroke', o)}"/>`;
}

/**
 * An oval about (x, y) as a shape of its own, `rx` to its sides and `ry` up and down (a circle if
 * `ry` is left out); `o`: how solid (0 to 1).
 */
function disc(x, y, rx, colour, ry = rx, o = 1) {
  return `<ellipse cx="${fx(x)}" cy="${fx(y)}" rx="${fx(rx)}" ry="${fx(ry)}" style="fill:${colour}${see('fill', o)}"/>`;
}

/** A drawing (`inner`, as SVG) turned `a` degrees about (x, y). */
const turned = (inner, a, x = 0, y = 0) => `<g transform="rotate(${fx(a)} ${fx(x)} ${fx(y)})">${inner}</g>`;

/** A number to one decimal: enough for small things that there are many of. */
function tenth(n) {
  return Math.round(n * 10) / 10;
}

/**
 * A path's data (`d`) moved to (x, y), `s` times as big and turned `a` degrees, so that many copies
 * of a shape can share one <path>. (For paths with only M, L, C, Q and Z in them.)
 */
function moved(d, x, y, s = 1, a = 0) {
  const [c, n] = [Math.cos((a * Math.PI) / 180) * s, Math.sin((a * Math.PI) / 180) * s];
  return d.replace(
    /(-?[\d.]+)[ ,]*(-?[\d.]+) */g,
    (_, px, py) => `${tenth(x + px * c - py * n)} ${tenth(y + px * n + py * c)} `
  );
}

/** The outline of a path (`d`: M, L, C, Q and Z only) as points [x, y] along it, `n` to a curve. */
function traced(d, n = 9) {
  const pts = [];
  for (const [, c, args] of d.matchAll(/([MLCQZ])([^MLCQZ]*)/g)) {
    const v = (args.match(/-?\d*\.?\d+/g) || []).map(Number);
    const step = { M: 2, L: 2, C: 6, Q: 4, Z: 0 }[c];
    for (let i = 0; step && i < v.length; i += step) {
      const p = v.slice(i, i + step);
      if (step === 2) {
        pts.push(p);
        continue;
      }
      const [x0, y0] = pts[pts.length - 1];
      for (let j = 1; j <= n; j++) {
        const [t, m] = [j / n, 1 - j / n];
        /** The curve's place at t along one axis: 0 for x, 1 for y. */
        const at = (k, from) =>
          step === 4
            ? m * m * from + 2 * m * t * p[k] + t * t * p[2 + k]
            : m ** 3 * from + 3 * m * m * t * p[k] + 3 * m * t * t * p[2 + k] + t ** 3 * p[4 + k];
        pts.push([at(0, x0), at(1, y0)]);
      }
    }
  }
  return pts;
}

/**
 * Threads laid side by side across a shape (`pts`: the points of its outline), in direction `a`
 * (degrees, 0 is up), `gap` apart: [x0, y0, x1, y1] each.
 */
function laid(pts, a, gap) {
  const [c, s] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
  // turned so that the threads run straight up and down
  const turnedPts = pts.map(([x, y]) => [x * c + y * s, y * c - x * s]);
  const xs = turnedPts.map(([x]) => x);
  const out = [];
  for (let x = Math.min(...xs) + gap * 0.5; x < Math.max(...xs); x += gap) {
    const cuts = [];
    turnedPts.forEach(([x0, y0], i) => {
      // where the edge from this corner to the next one crosses the thread at x
      const [x1, y1] = turnedPts[(i + 1) % turnedPts.length];
      if (x0 <= x !== x1 <= x) cuts.push(y0 + ((x - x0) / (x1 - x0)) * (y1 - y0));
    });
    cuts.sort((p, q) => p - q);
    for (let i = 0; i + 1 < cuts.length; i += 2) {
      const [y0, y1] = [cuts[i], cuts[i + 1]];
      out.push([x * c - y0 * s, y0 * c + x * s, x * c - y1 * s, y1 * c + x * s]);
    }
  }
  return out;
}

/** A list of threads ([x0, y0, x1, y1] each) as path data. */
function strands(list) {
  return list.map(([a, b, c, d]) => `M${tenth(a)} ${tenth(b)}L${tenth(c)} ${tenth(d)}`).join('');
}

const THREAD = 1.7;

// Skeins of thread: [in the shade, the thread, where it shines].
const SKEINS = {
  cream: ['#c9a98a', '#f7e6cc', '#fffaf0'],
  gold: ['#b06a12', '#f5b22e', '#ffe08a'],
  orange: ['#a8431a', '#f0803a', '#ffb878'],
  coral: ['#a82c3c', '#f2636a', '#ffa39a'],
  pink: ['#b04a80', '#f59ac0', '#ffd0e2'],
  leaf: ['#3a6a32', '#7dbb55', '#bfe48a'],
  moss: ['#1f5a48', '#3f9a78', '#86d3aa'],
  sky: ['#2f6aa0', '#6db8e8', '#bfe6ff'],
  blue: ['#2f3f8f', '#5b78dc', '#a5baff'],
  brown: ['#6a3a1c', '#b87440', '#e8b27a'],
  mulberry: ['#4a1640', '#8a3a7c', '#b562a5'],
};

/**
 * A shape (path data, or its points) filled with satin stitch: threads side by side from edge to
 * edge in direction `a`, `w` thick and `gap` apart, in one of SKEINS (or three colours like one),
 * shining along their middles (`shine`: how much of each).
 */
function satin(shape, a, skein, { gap = THREAD * 0.92, w = THREAD, shine = 0.42 } = {}) {
  const pts = typeof shape === 'string' ? traced(shape) : shape;
  const [dark, thread, light] = SKEINS[skein] || skein;
  const all = laid(pts, a, gap);
  /** The middle `t` of a thread. */
  const middle = ([x0, y0, x1, y1], t) => {
    const [m, n] = [(1 - t) / 2, (1 + t) / 2];
    return [x0 + (x1 - x0) * m, y0 + (y1 - y0) * m, x0 + (x1 - x0) * n, y0 + (y1 - y0) * n];
  };
  return (
    `<path d="M${pts.map(([x, y]) => `${tenth(x)} ${tenth(y)}`).join('L')}Z" style="fill:${dark};stroke:${dark};stroke-width:${THREAD * 0.7};stroke-linejoin:round"/>` +
    line(strands(all.filter((_, i) => i % 2)), thread, w) +
    line(strands(all.filter((_, i) => !(i % 2))), mix(thread, dark, 0.22), w) +
    line(strands(all.filter((_, i) => i % 3 !== 1).map((s) => middle(s, shine))), light, w * 0.62, 0.75)
  );
}

/**
 * A big shape filled with rows of short stitches, like fur: in direction `a`, each about `long`,
 * `gap` apart, in one of SKEINS.
 */
function fur(r, shape, a, skein, long = 9, gap = THREAD * 0.86) {
  const pts = typeof shape === 'string' ? traced(shape) : shape;
  const [dark, thread, light] = SKEINS[skein] || skein;
  const lots = [[], [], []];
  for (const [x0, y0, x1, y1] of laid(pts, a, gap)) {
    const far = Math.hypot(x1 - x0, y1 - y0);
    for (let t = -r() * long; t < far;) {
      const l = long * between(r, 0.65, 1.3);
      const [p, q] = [Math.max(0, t) / far, Math.min(far, t + l) / far];
      if (q > p)
        lots[Math.floor(r() * 2.6)].push([
          x0 + (x1 - x0) * p,
          y0 + (y1 - y0) * p,
          x0 + (x1 - x0) * q,
          y0 + (y1 - y0) * q,
        ]);
      t += l;
    }
  }
  return (
    `<path d="M${pts.map(([x, y]) => `${tenth(x)} ${tenth(y)}`).join('L')}Z" style="fill:${mix(thread, dark, 0.5)};stroke:${dark};stroke-width:${THREAD * 0.7};stroke-linejoin:round"/>` +
    line(strands(lots[0]), thread, THREAD) +
    line(strands(lots[1]), mix(thread, dark, 0.28), THREAD) +
    line(strands(lots[2]), light, THREAD * 0.85)
  );
}

/**
 * A line of stem stitch along points, `w` thick: short slanting stitches, each lying a little over
 * the last, like a cord.
 */
function cord(pts, skein, w = THREAD * 1.5) {
  const [dark, thread, light] = SKEINS[skein] || skein;
  let [stitches, shine] = ['', ''];
  let [px, py] = pts[0];
  let left = 0;
  for (const [x, y] of pts.slice(1)) {
    const far = Math.hypot(x - px, y - py);
    const [ux, uy] = [(x - px) / (far || 1), (y - py) / (far || 1)];
    for (let t = left; t < far; t += w * 1.5) {
      const [mx, my] = [px + ux * t, py + uy * t];
      const [ax, ay] = [ux * w * 1.05 - uy * w * 0.3, uy * w * 1.05 + ux * w * 0.3];
      stitches += `M${tenth(mx - ax)} ${tenth(my - ay)}L${tenth(mx + ax)} ${tenth(my + ay)}`;
      shine += `M${tenth(mx - ax * 0.4)} ${tenth(my - ay * 0.4)}L${tenth(mx + ax * 0.4)} ${tenth(my + ay * 0.4)}`;
      left = t + w * 1.5 - far;
    }
    [px, py] = [x, y];
  }
  return (
    line(`M${pts.map(([x, y]) => `${tenth(x)} ${tenth(y)}`).join('L')}`, dark, w * 1.5) +
    line(stitches, thread, w * 0.92) +
    line(shine, light, w * 0.42, 0.8)
  );
}

/** French knots at each of `spots` ([x, y]), `q` round: a little coil of thread. */
function knots(spots, skein, q = 1.7) {
  const [dark, thread, light] = SKEINS[skein] || skein;
  return (
    area(spots.map(([x, y]) => ring(x, y, q * 1.12)).join(''), dark) +
    area(spots.map(([x, y]) => ring(x - q * 0.08, y - q * 0.1, q * 0.92)).join(''), thread) +
    line(
      spots
        .map(
          ([x, y]) =>
            `M${tenth(x - q * 0.5)} ${tenth(y + q * 0.1)}Q${tenth(x - q * 0.3)} ${tenth(y - q * 0.6)} ${tenth(x + q * 0.35)} ${tenth(y - q * 0.35)}`
        )
        .join(''),
      light,
      q * 0.36,
      0.9
    )
  );
}

/** A petal's outline: `long` from its root at (0, 0) up, `wide` across, `blunt` (0 to 1) at its tip. */
function petal(long, wide, blunt = 0.6) {
  return `M0 0C${fx(-wide * 0.35)} ${fx(-long * 0.2)} ${fx(-wide * 0.62)} ${fx(-long * 0.52)} ${fx(-wide * 0.5)} ${fx(-long * (0.62 + blunt * 0.2))}C${fx(-wide * 0.42)} ${fx(-long * (0.8 + blunt * 0.2))} ${fx(-wide * 0.2 * blunt)} ${fx(-long)} 0 ${fx(-long)}C${fx(wide * 0.2 * blunt)} ${fx(-long)} ${fx(wide * 0.42)} ${fx(-long * (0.8 + blunt * 0.2))} ${fx(wide * 0.5)} ${fx(-long * (0.62 + blunt * 0.2))}C${fx(wide * 0.62)} ${fx(-long * 0.52)} ${fx(wide * 0.35)} ${fx(-long * 0.2)} 0 0Z`;
}

/**
 * A shape (`d`, path data) turned `a` degrees about (0, 0), `q` times as big and moved to (x, y),
 * as points: so that its stitches can be laid at an angle of their own.
 */
function placed(d, a, x = 0, y = 0, q = 1) {
  return traced(moved(d, x, y, q, a), 7);
}

/**
 * The shadow something sewn throws on the cloth: its outline (`d`, path data) again, a little down
 * and to the right; `o`: how dark (0 to 1).
 */
function raised(d, o = 0.28) {
  return `<path transform="translate(1.2 1.8)" d="${d}" style="fill:#22061c;fill-opacity:${o};stroke:#22061c;stroke-opacity:${o};stroke-width:2.2;stroke-linejoin:round"/>`;
}

/**
 * A round flower of `n` petals, `q` from its middle to their tips: two rings of petals, `outer` and
 * `inner`, and a heart of knots (each in one of SKEINS).
 */
function rosette(q, n, outer, inner, heart) {
  let h = raised(ring(0, 0, q * 0.95));
  for (let i = 0; i < n; i++)
    h += satin(placed(petal(q, (q * 5) / n, 0.85), (i * 360) / n), (i * 360) / n, outer);
  for (let i = 0; i < n; i++)
    h += satin(
      placed(petal(q * 0.56, (q * 2.6) / n, 0.4), ((i + 0.5) * 360) / n),
      ((i + 0.5) * 360) / n,
      inner
    );
  const spots = [[0, 0], ...Array.from({ length: 6 }, (_, i) => go(0, 0, i * 60, q * 0.14))];
  return h + disc(0, 0, q * 0.23, SKEINS[heart][0]) + knots(spots, heart, q * 0.075);
}

/** A daisy: `n` long thin petals, `q` from its middle to their tips, round a big heart. */
function daisy(q, n, petals, heart) {
  let h = raised(ring(0, 0, q * 0.8), 0.18);
  for (let i = 0; i < n; i++)
    h += satin(placed(petal(q, (q * 4.4) / n, 0.7), (i * 360) / n), (i * 360) / n, petals, { gap: THREAD });
  const spots = [
    [0, 0],
    ...Array.from({ length: 6 }, (_, i) => go(0, 0, i * 60, q * 0.16)),
    ...Array.from({ length: 10 }, (_, i) => go(0, 0, i * 36 + 12, q * 0.3)),
  ];
  return h + disc(0, 0, q * 0.36, SKEINS[heart][0]) + knots(spots, heart, q * 0.082);
}

/**
 * A leaf sewn in two halves, their stitches slanting up from its rib: `long` from its root at (0,
 * 0) up, `wide` across, in one of SKEINS.
 */
function leaf(long, wide, skein) {
  /** One side of it (`s`): 1 the right, -1 the left. */
  const half = (s) =>
    `M0 0C${fx(s * wide * 0.42)} ${fx(-long * 0.16)} ${fx(s * wide * 0.62)} ${fx(-long * 0.55)} 0 ${fx(-long)}Z`;
  const [dark, thread, light] = SKEINS[skein];
  return (
    raised(`${half(-1)}${half(1)}`) +
    satin(half(-1), -38, skein, { shine: 0.5 }) +
    satin(half(1), 38, [dark, mix(thread, dark, 0.3), thread], { shine: 0.5 }) +
    line(`M0 0V${fx(-long * 0.96)}`, light, THREAD * 0.7, 0.9)
  );
}

/**
 * A tulip from the side, its root at (0, 0): two petals curling out (`sides`) and one between
 * (`middle`), and three knots on threads over it (`dots`), each in one of SKEINS.
 */
function tulip(sides, middle, dots) {
  return (
    line('M0-26L-7-39M0-26V-43M0-26L7-39', SKEINS[dots][1], THREAD * 0.7) +
    knots(
      [
        [-7.5, -40.5],
        [0, -45],
        [7.5, -40.5],
      ],
      dots,
      2.4
    ) +
    raised('M0 0C-14-1-22-14-19-32C-12-28-6-22 0-31C6-22 12-28 19-32C22-14 14-1 0 0Z') +
    satin('M0 0C-14 -1 -22 -14 -19 -32C-10 -26 -4 -14 0 0Z', -22, sides) +
    satin('M0 0C14 -1 22 -14 19 -32C10 -26 4 -14 0 0Z', 22, sides) +
    satin('M0 0C-11 -8 -10 -24 0 -32C10 -24 11 -8 0 0Z', 0, middle) +
    knots(
      [
        [0, -9],
        [0, -15],
        [0, -21],
      ],
      dots,
      1.5
    )
  );
}

/** A bud in one of SKEINS on the end of its stalk at (0, 0), 20 long: `green` at its foot. */
function bud(skein, green) {
  return (
    raised(petal(20, 13, 0.3)) +
    satin(petal(20, 13, 0.3), 0, skein) +
    satin('M0 1C-7 -1 -8 -8 -6 -12C-3 -8 3 -8 6 -12C8 -8 7 -1 0 1Z', 0, green)
  );
}

/**
 * A bellflower in one of SKEINS hanging from (0, 0), 24 long, with three knots under it (`dots`).
 */
function bell(skein, dots) {
  return (
    raised('M0 0C-8 2-8 12-13 22C-8 25-5 21 0 25C5 21 8 25 13 22C8 12 8 2 0 0Z') +
    satin('M0 0C-8 2 -8 12 -13 22C-8 25 -5 21 -2 24C-3 14 -2 6 0 0Z', 12, skein) +
    satin('M0 0C8 2 8 12 13 22C8 25 5 21 2 24C3 14 2 6 0 0Z', -12, skein) +
    satin('M0 0C-4 8 -4 18 0 25C4 18 4 8 0 0Z', 0, skein) +
    knots(
      [
        [-5, 28],
        [0, 30],
        [5, 28],
      ],
      dots,
      1.6
    )
  );
}

// A bird, facing right, its feet at (0, 0): 90 wide and 70 tall. Its wing is by itself, about the shoulder.
const BIRD_BODY =
  'M-24 -20C-20 -36 -4 -44 8 -42C10 -54 22 -60 31 -54C38 -49 37 -40 33 -34C30 -16 14 -7 -4 -9C-16 -10 -24 -14 -24 -20Z';

const BIRD = [
  // tail, legs
  ...[
    [272, 44, 'gold'],
    [259, 46, 'coral'],
    [246, 42, 'cream'],
    [234, 34, 'moss'],
  ].map(([a, l, c]) => satin(placed(petal(l, 11, 0.5), a, -19, -20), a, c)),
  cord(traced('M4 -9L2 -1M12 -10L12 -1'.replace('M12 -10L12 -1', '')), 'gold', 1.8) +
    cord(
      [
        [13, -11],
        [13, -1],
      ],
      'gold',
      1.8
    ),
  raised(BIRD_BODY),
  // back, breast, cheek
  fur(seeded(3), BIRD_BODY, 72, 'blue', 9),
  satin('M33 -36C31 -17 15 -8 -3 -9.5C10 -13 18 -22 21 -34C25 -38 30 -38 33 -36Z', 118, 'orange'),
  satin('M17 -45C18 -53 26 -56 31 -51C34 -47 33 -40 28 -38C22 -37 17 -39 17 -45Z', 96, 'sky'),
  // beak, eye, crest
  satin('M34 -50L47 -44.5L34.5 -41Z', 100, 'gold'),
  disc(27, -47, 3.6, '#fff4dc') + knots([[27.3, -47]], ['#170a1c', '#2b1430', '#8f7fa6'], 2),
  line('M17-55L11-64M20-57L18-67M24-58L26-67', SKEINS.coral[1], THREAD * 0.8) +
    knots(
      [
        [10.5, -65],
        [18, -68.5],
        [26.5, -68.5],
      ],
      'coral',
      2.2
    ),
  // a collar of knots
  knots(
    [
      [13, -39],
      [15.5, -34.5],
      [19, -31],
      [23.5, -29],
      [28.5, -28.5],
    ],
    'cream',
    1.5
  ),
].join('');

const BIRD_WING =
  raised('M8 -34C-6 -44 -30 -38 -44 -22C-30 -16 -8 -14 6 -20C14 -24 14 -30 8 -34Z') +
  satin('M8 -34C-6 -44 -30 -38 -44 -22C-30 -16 -8 -14 6 -20C14 -24 14 -30 8 -34Z', 80, 'moss') +
  [
    [-8, -22, 262, 34],
    [-3, -25, 266, 30],
    [3, -27, 272, 24],
  ]
    .map(([x, y, a, l], i) => satin(placed(petal(l, 10, 0.6), a, x, y), a, ['cream', 'gold', 'coral'][i]))
    .join('') +
  satin('M9 -34C2 -39 -7 -37 -10 -30C-9 -23 0 -19 6 -21C13 -24 14 -30 9 -34Z', 60, 'leaf') +
  knots(
    [
      [-4, -30],
      [0, -27],
      [4, -30],
      [1, -33],
    ],
    'cream',
    1.4
  );

// A hare sitting up, facing right, its feet at y = 0: 80 wide, 100 tall. Its ears are by themselves, about their roots.
const HARE_BODY =
  'M-31 0C-40 -10 -39 -30 -27 -40C-16 -49 0 -47 10 -43C18 -39 22 -30 21 -20C20 -12 20 -6 21 0Z';

const HARE_HEAD =
  'M5 -42C1 -56 12 -66 23 -63C32 -60 40 -52 39 -46.5C38 -41 28 -38 19 -37C12 -36.5 7 -38 5 -42Z';

const HARE = [
  // the tail: short stitches all round
  knots([[-34, -11]], 'cream', 6.5) +
    line(
      Array.from({ length: 22 }, (_, i) => {
        // one stitch of the tail, from near its middle out
        const [x, y] = go(-35, -11, i * 16.4, 8.5 + (i % 3));
        const [p, q] = go(-35, -11, i * 16.4, 2.5);
        return `M${tenth(p)} ${tenth(q)}L${tenth(x)} ${tenth(y)}`;
      }).join(''),
      '#fffaf0',
      THREAD
    ),
  raised(`${HARE_BODY}${HARE_HEAD}`),
  fur(seeded(8), HARE_BODY, 62, 'cream', 10),
  // front leg, haunch, hind foot
  fur(seeded(9), 'M9 0C10 -12 6 -24 12 -34C18 -34 22 -28 21 -20C20 -12 21 -6 25 0Z', 6, 'cream', 9),
  fur(
    seeded(10),
    'M-30 0C-38 -12 -32 -32 -15 -32C0 -32 6 -15 -1 0Z',
    20,
    ['#c9a98a', '#fff3df', '#ffffff'],
    10
  ),
  satin('M-25 1C-24 -7 -8 -7 8 -3.5C11 -2 11 1 8 1Z', 88, 'cream'),
  // a flower on its haunch
  line('M-15-5V-13', SKEINS.moss[1], THREAD) +
    put(rosette(8.5, 6, 'coral', 'gold', 'cream').replace(/^<path[^>]*>/, ''), -15, -18, 1) +
    satin(placed(petal(8, 5, 0), -60, -15, -6), -60, 'moss') +
    satin(placed(petal(8, 5, 0), 60, -15, -6), 60, 'moss'),
  // the head, cheek and nose, an eye
  fur(seeded(11), HARE_HEAD, 78, 'cream', 7),
  satin('M10 -44C12 -49 19 -50 22 -45C22 -40 13 -38 10 -44Z', 80, 'pink', { gap: THREAD * 1.1 }),
  disc(26, -53.5, 3.9, '#fffaf0') + knots([[26.4, -53.3]], ['#2a0f1c', '#4a2030', '#d9b8b0'], 2.5),
  satin('M36 -50C39.5 -50 40.5 -46.5 38.5 -44.5C36 -45 35 -48 36 -50Z', 80, 'pink'),
  line('M34-44L46-41M34-45.5L47-46M33-43L43-37', '#fffaf0', 0.7, 0.9),
  // a collar
  line('M6-39Q14-31 22-36', SKEINS.moss[0], THREAD * 2.3) +
    knots(
      [
        [8, -37],
        [12, -34.3],
        [16.5, -33.7],
        [20.5, -35],
      ],
      'gold',
      1.7
    ),
].join('');

const HARE_EARS = [
  satin(placed(petal(46, 13, 0.35), -26, 12, -58), -26, ['#a8876a', '#e6d0b2', '#f7e6cc']),
  satin(placed(petal(48, 14, 0.35), -8, 17, -60), -8, 'cream') +
    satin(placed(petal(38, 7, 0.3), -8, 17, -63), -8, 'pink'),
].join('');

// A butterfly from above, its wings about its middle (0, 0): one side of it, 26 wide.
const FLUTTER_WING =
  raised('M1-2C6-16 22-20 26-12C27-4 16 1 1 1ZM1 1C12 0 20 6 18 13C14 19 5 13 1 3Z') +
  satin('M1 -2C6 -16 22 -20 26 -12C27 -4 16 1 1 1Z', 60, 'gold') +
  satin('M1 1C12 0 20 6 18 13C14 19 5 13 1 3Z', 125, 'orange') +
  knots(
    [
      [18, -11.5],
      [12, -8],
    ],
    'coral',
    2
  ) +
  knots([[12.5, 8.5]], 'cream', 1.7);

const FLUTTER_BODY =
  satin('M-1.6 -8C-1.6 -10 1.6 -10 1.6 -8L1.2 9L0 12L-1.2 9Z', 90, 'brown') +
  line('M-.6-9Q-3-15-7-16M.6-9Q3-15 7-16', SKEINS.brown[1], 0.9) +
  knots(
    [
      [-7.5, -16.5],
      [7.5, -16.5],
    ],
    'gold',
    1.3
  );

/**
 * One of the motifs below, put at (x, y), `q` times as big and turned `a` degrees; `flip` -1:
 * turned over, left for right.
 */
const stamp = (name, x, y, q = 1, a = 0, flip = 1) =>
  `<use href="#needlework-motif-${name}" transform="translate(${tenth(x)} ${tenth(y)}) rotate(${tenth(a)}) scale(${+(q * flip).toFixed(2)} ${+q.toFixed(2)})"/>`;

// What's sewn more than once: drawn here, and stamped where it's wanted.
const SEWN = {
  leaf: () => leaf(34, 19, 'leaf'), // a leaf
  moss: () => leaf(34, 19, 'moss'), // the same leaf in moss green
  rose: () => rosette(34, 8, 'coral', 'gold', 'cream'), // a big coral rose
  blue: () => rosette(22, 6, 'sky', 'cream', 'gold'), // a small sky-blue flower
  pinks: () => rosette(26, 7, 'pink', 'coral', 'gold'), // a pink one, a little bigger
  daisy: () => daisy(19, 12, 'cream', 'gold'), // a daisy
  tulip: () => tulip('coral', 'orange', 'gold'), // a coral tulip
  violet: () => tulip('blue', 'sky', 'cream'), // the same tulip in blue
  bud: () => bud('pink', 'leaf'), // a pink bud
  golden: () => bud('gold', 'moss'), // a golden bud
  bell: () => bell('sky', 'gold'), // a bellflower
};

/** Points along a stem that winds from (x0, y0) to (x1, y1), `q` to each side, `n` bends. */
function winding(x0, y0, x1, y1, q, n) {
  const steps = Math.max(12, Math.round(Math.hypot(x1 - x0, y1 - y0) / 9));
  const [dx, dy] = [x1 - x0, y1 - y0];
  const far = Math.hypot(dx, dy);
  return Array.from({ length: steps + 1 }, (_, i) => {
    // the point a part `t` of the way along: on the straight line, moved to one side of it
    const t = i / steps;
    const off = Math.sin(t * Math.PI * n) * q;
    return [x0 + dx * t - (dy / far) * off, y0 + dy * t + (dx / far) * off];
  });
}

/**
 * Leaves by turns on both sides of a stem (`pts`: its points), every `every` units from `from` on,
 * each about `size` times as big as they're drawn.
 */
function leaves(pts, every, from, size, r) {
  let h = '';
  let [run, next, side] = [0, from, 1];
  for (let i = 1; i < pts.length; i++) {
    const [[x0, y0], [x1, y1]] = [pts[i - 1], pts[i]];
    run += Math.hypot(x1 - x0, y1 - y0);
    if (run < next) continue;
    const way = (Math.atan2(x1 - x0, y0 - y1) * 180) / Math.PI;
    h += stamp(
      side > 0 ? 'leaf' : 'moss',
      x1,
      y1,
      size * between(r, 0.82, 1.1),
      way + side * between(r, 46, 66)
    );
    next += every;
    side = -side;
  }
  return h;
}

/** Where things go on the cloth, in a window of this shape and size (in its own units, `u` px each). */
function clothPlan(W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const u = M / (wide ? 500 : 412);
  const [w, h] = [W / u, H / u];
  return {
    W,
    H,
    M,
    wide,
    u,
    w,
    h,
    perch: [wide ? 74 : 50, h * (wide ? 0.6 : 0.572)],
    bird: wide ? 1 : 0.84,
    hare: wide ? 1 : 0.9,
    apart: wide ? 78 : 64,
  };
}

/**
 * The left side of the cloth, for clothPlan(W, H)'s plan: a vine up its edge, flowers in the corners
 * and along the top. (The right side is the same, turned round.)
 */
function clothSide(r, { w, h, wide, perch: [bx, by] }) {
  const vine = winding(26, h - 60, 26, 64, 9, wide ? 3 : 5);
  const garland = winding(58, 22, w / 2, 20, 7, Math.max(2, Math.round(w / 190)));
  const branch = traced(`M24 ${by + 26}C36 ${by + 16} 50 ${by + 6} ${bx + 40} ${by + 3}`);
  let art =
    cord(garland, 'moss') +
    leaves(garland, 27, 22, 0.72, r) +
    cord(vine, 'moss', THREAD * 1.8) +
    leaves(vine, 29, 26, 0.84, r) +
    cord(branch, 'brown', THREAD * 1.7) +
    stamp('leaf', bx + 38, by + 4, 0.62, 62) +
    stamp('moss', bx + 24, by + 5, 0.6, 128) +
    stamp('golden', bx + 41, by + 3, 0.62, 96);
  // along the garland: daisies and buds by turns, hanging a little under it
  const n = Math.max(2, Math.round((w / 2 - 90) / 62));
  for (let i = 0; i < n; i++) {
    const x = 96 + ((i + 0.35) * (w / 2 - 100)) / n;
    art += i % 2 ? stamp('bell', x, 27, 0.8, between(r, -8, 8)) : stamp('daisy', x, 24, 0.82);
  }
  // up the vine
  for (const [id, x, t, q, a] of [
    ['blue', 24, wide ? 0.38 : 0.26, 0.86, 0],
    ['bell', 38, wide ? 0.27 : 0.355, 0.9, -14],
    ['daisy', 20, wide ? 0.47 : 0.45, 0.95, 0],
    ['pinks', 24, wide ? 0.745 : 0.69, 0.84, 0],
    // (one more where there's room for it above the corner)
    ...(wide || h < 540 ? [] : [['blue', 22, 0.795, 0.7, 0]]),
  ])
    art += stamp(id, x, h * t, q, a);
  // the corners
  art +=
    [70, 104, 138, 172]
      .map((a, i) => stamp(i % 2 ? 'leaf' : 'moss', ...go(34, 34, a, 24), 1.05, a))
      .join('') +
    stamp('golden', 78, 50, 0.9, 118) +
    stamp('rose', 34, 34, 1.06) +
    [-14, 22, 58, 92]
      .map((a, i) => stamp(i % 2 ? 'moss' : 'leaf', ...go(38, h - 42, a, 24), 1.1, a))
      .join('') +
    cord(winding(70, h - 4, 82, h - 44, 3, 1), 'moss') +
    stamp('tulip', 82, h - 42, wide ? 1 : 0.86, 7) +
    stamp('moss', 74, h - 14, 0.75, 62) +
    stamp('pinks', 38, h - 40, 1.4);
  return art;
}

/**
 * What grows along the bottom between a corner and the hares, where there's room for it, for the
 * same plan.
 */
function clothMeadow(r, { w, h, apart, hare }) {
  const [from, to] = [112, w / 2 - apart - 58 * hare];
  const n = Math.floor((to - from) / 40);
  let art = '';
  for (let i = 0; i < n; i++) {
    const x = from + ((i + 0.5) * (to - from)) / n;
    const tall = [62, 38, 74, 46, 56][i % 5];
    const top = h - 6 - tall;
    art +=
      cord(winding(x - 3, h - 5, x, top, 3, 1), 'moss', THREAD * 1.3) +
      stamp('leaf', x - 1, h - 8 - tall * 0.3, 0.72, -52) +
      stamp('moss', x, h - 8 - tall * 0.5, 0.66, 54);
    art += [
      stamp('daisy', x, top, 0.95),
      stamp('violet', x, top + 4, 0.7),
      stamp('pinks', x, top, 0.8),
      stamp('tulip', x, top + 4, 0.74),
      stamp('blue', x, top, 0.9),
    ][i % 5];
  }
  return art;
}

// The needle, its point at (0, 0), 68 long, and its thread: from the eye, round and into the cloth where the last stitch went.
const NEEDLE =
  `<path d="M0-61C15-73 27-52 18-33C11-17-13-22-15 0V4" style="stroke:#22061c;stroke-opacity:.3;stroke-width:3.2;transform:translate(1.5px,2px)"/><path d="M0-61C15-73 27-52 18-33C11-17-13-22-15 0V4" class="needlework-yarn" style="stroke-width:2.3;stroke-linecap:round"/>` +
  area(
    'M0 1C-1.4-14-2.7-40-2.7-56C-2.7-65-1.5-68.5 0-68.5C1.5-68.5 2.7-65 2.7-56C2.7-40 1.4-14 0 1Z',
    '#cfd6e2'
  ) +
  area('M0 1C.3-14 .6-40 .6-68C2-67 2.7-63 2.7-56C2.7-40 1.4-14 0 1Z', '#8b94a8') +
  line('M-1.3-20L-1.7-50', '#fff', 0.9) +
  area('M0-66C-1.3-65-1.3-57 0-56C1.3-57 1.3-65 0-66Z', '#3a1433') +
  `<path d="M-.8-61.5H1" class="needlework-yarn" style="stroke-width:2.3"/>`;

/** A heart, 34 wide, about its middle, in five bands of stitches: for sewing one after another. */
const HEART = (() => {
  const whole = traced('M0 15C-10 7 -19 0 -17 -8C-15 -16 -4 -16 0 -8C4 -16 15 -16 17 -8C19 0 10 7 0 15Z');
  /** The part of the heart between x0 and x1. */
  const slice = (x0, x1) => laid(whole, 0, THREAD * 0.92).filter(([x]) => x >= x0 && x < x1);
  return [-18, -10.5, -3.6, 3.6, 10.5].map((x0, i) => {
    // one band from x0 on, in pink or coral by turns: its stitches, and where the needle goes in
    // for it
    const list = slice(x0, x0 + 7.3);
    const [dark, thread, light] = SKEINS[i % 2 ? 'coral' : 'pink'];
    const mid = list[Math.floor(list.length / 2)];
    return [
      line(strands(list), dark, THREAD * 1.7) +
        line(strands(list), thread, THREAD) +
        line(
          strands(list.map(([x, y, , y1]) => [x, y + (y1 - y) * 0.3, x, y + (y1 - y) * 0.62])),
          light,
          THREAD * 0.6,
          0.8
        ),
      [mid[2], mid[3]],
    ];
  });
})();

/**
 * A flower of `n` petals to be sewn one at a time, `q` from its middle to their tips: its stitches in
 * the order they're made, each [drawing, where the needle goes in, its thread (if it isn't the
 * flower's own)]. The threads (from SKEINS) of its petals (`outer`), of a smaller ring of them if it
 * has one (`inner`), and of the knots in its middle (`heart`). `leafy`: it has two leaves.
 */
function sewingOrder(q, n, outer, inner, heart, leafy = false) {
  const list = [];
  // (the leaves first: the petals go over their ends)
  if (leafy)
    for (const a of [114, -114])
      list.push([turned(leaf(q * 1.65, q * 0.85, 'leaf'), a), go(0, 0, a, q * 1.65), 'leaf']);
  for (let i = 0; i < n; i++)
    list.push([
      satin(placed(petal(q, (q * 5) / n, 0.8), (i * 360) / n), (i * 360) / n, outer),
      go(0, 0, (i * 360) / n, q),
    ]);
  if (inner)
    for (let i = 0; i < 2; i++) {
      const half = Array.from({ length: Math.ceil((n - i) / 2) }, (_, j) => ((j * 2 + i + 0.5) * 360) / n);
      list.push([
        half.map((a) => satin(placed(petal(q * 0.56, (q * 2.6) / n, 0.4), a), a, inner)).join(''),
        go(0, 0, half[0], q * 0.55),
      ]);
    }
  const spots = [[0, 0], ...Array.from({ length: 6 }, (_, i) => go(0, 0, i * 60, q * 0.16))];
  list.push([disc(0, 0, q * 0.27, SKEINS[heart][0]) + knots(spots, heart, q * 0.085), [0, 0]]);
  return list;
}

/**
 * What the needle sews, and where (in the cloth's units), for the same plan: { x, y, skein, steps
 * }. The first is between the hares.
 */
function samplers({ w, h, wide }) {
  const mid = wide ? 0.47 : 0.553;
  const side = wide ? 0.08 : 0.12; // how far the next two are from the middle
  return [
    { x: w / 2, y: h - 64, skein: 'gold', steps: sewingOrder(23, 8, 'gold', 'coral', 'cream') },
    {
      x: w * (0.5 - side),
      y: h * mid,
      skein: 'sky',
      steps: sewingOrder(15, 6, 'sky', null, 'gold', true),
    },
    {
      x: w * (0.5 + side),
      y: h * mid,
      skein: 'cream',
      steps: sewingOrder(15.5, 9, 'cream', null, 'orange', true),
    },
    { x: w / 2, y: wide ? 62 : 56, skein: 'coral', steps: HEART },
  ];
}

/**
 * Needlework: keep the needle in the scene in `box` going. Stitch by stitch it goes down through
 * the cloth, comes up at the next place, and what it has sewn is there; it does one flower, goes on
 * to the next, and when all of them are done it rests, they're unpicked, and it begins again.
 * Returns what stops it.
 */
function keepSewing(box) {
  const needle = box.querySelector('.needlework-needle');
  const shuttle = needle?.querySelector('.needlework-shuttle');
  if (!shuttle?.animate) return;
  const pieces = [...box.querySelectorAll('.needlework-sewn')];
  const STITCH = 900; // ms
  let timer = 0;
  let moving = null; // the animation that's playing
  /** After `ms`, go on with `then` (if the cloth is still there). */
  const wait = (ms, then) => (timer = setTimeout(() => needle.isConnected && then(), ms));
  /** Where the needle goes in for a piece, as a transform. */
  const spot = (piece) => `translate(${piece.dataset.at}) rotate(24deg)`;
  /** Put the needle at a piece, with that piece's thread in it. */
  const goTo = (piece) => {
    needle.style.transform = spot(piece);
    needle.style.setProperty('--yarn', piece.dataset.yarn);
  };
  /** One stitch: in where the needle is, out at piece `i`, and pulled tight; then the next one. */
  const stitch = (i) => {
    const under = { transform: 'translateY(84%)' };
    // (with the last one still there, for a moment, the browser would leave this one to the page: 60
    // frames a second for the whole of the stitch)
    moving?.cancel();
    moving = shuttle.animate(
      [
        { transform: 'none', easing: 'ease-in' },
        { ...under, offset: 0.36 },
        { ...under, offset: 0.5, easing: 'ease-out' },
        { transform: 'none' },
      ],
      { duration: STITCH }
    );
    wait(STITCH * 0.42, () => {
      // (the needle is under the cloth now) out at the piece's place
      goTo(pieces[i]);
      wait(STITCH * 0.2, () => {
        // up again: what it has sewn is there
        pieces[i].classList.add('needlework-done');
        wait(STITCH * 0.38, () => next(i + 1));
      });
    });
  };
  /** On to piece `i`: a stitch, after going across the cloth if it's in another flower. */
  const next = (i) => {
    if (i >= pieces.length) return wait(9000, unpick);
    if (i === 0 || pieces[i].dataset.of === pieces[i - 1].dataset.of) return stitch(i);
    const from = needle.style.transform;
    goTo(pieces[i]);
    moving = needle.animate([{ transform: from }, { transform: spot(pieces[i]) }], {
      duration: 1600,
      easing: 'ease-in-out',
    });
    wait(1600, () => stitch(i));
  };
  /** All of it undone, and from the beginning again. */
  const unpick = () => {
    pieces.forEach((piece) => piece.classList.remove('needlework-done'));
    goTo(pieces[0]);
    wait(1600, () => next(0));
  };
  unpick();
  // (what stops it)
  return () => {
    clearTimeout(timer);
    moving?.cancel();
  };
}

/**
 * A sewn butterfly, `q` px to its unit, flitting about a place (x, y) as far as `far` px ([across,
 * down]) in `secs`, `delay` seconds from the start: its wings beat by themselves.
 */
const flutterer = (x, y, q, far, secs, delay) =>
  el(
    'needlework-flit',
    {
      left: `${fx(x)}px`,
      top: `${fx(y)}px`,
      '--dx': `${fx(far[0])}px`,
      '--dy': `${fx(far[1])}px`,
      '--d': `${secs}s`,
      '--delay': `${delay}s`,
    },
    [1, -1]
      // the wing on the right (1) and the one on the left (-1)
      .map((s) =>
        sprite(
          'needlework-wingbeat',
          s > 0 ? 0 : -29 * q,
          -20 * q,
          29 * q,
          38 * q,
          `${s > 0 ? 0 : -29} -20 29 38`,
          put(FLUTTER_WING, 0, 0, s, 1),
          { 'transform-origin': s > 0 ? '0 50%' : '100% 50%' }
        )
      )
      .join('') + sprite('needlework-still', -10 * q, -19 * q, 20 * q, 33 * q, '-10 -19 20 33', FLUTTER_BODY)
  );

/**
 * A reel of thread in one of SKEINS, 44 across, seen from one end and a little to the side: all but
 * its near end, which turns.
 */
const reel = (skein) => {
  const [dark, thread, light] = SKEINS[skein];
  return (
    disc(-10, -3, 19, '#8a5528') +
    disc(-10, -3, 19, '#5e3716', 19, 0.35) +
    disc(-9, -3, 17.5, '#a96d38') +
    line('M-8-2.5L-1-.3', dark, 32) +
    line('M-7.5-2.3L-1-.3', thread, 30) +
    line(
      Array.from(
        { length: 5 },
        (_, i) => `M${-10.5 + i * 2.3} ${-17.3 + i * 0.6}A15 15 0 0 0 ${-10.5 + i * 2.3} ${12.3 + i * 0.6}`
      ).join(''),
      dark,
      0.9,
      0.7
    ) +
    line('M-16-11Q-13-15.5-8-16.5', light, 2, 0.7)
  );
};

/** ...and its near end: turned wood, a hole, and the maker's label in the thread's colour. */
const REEL_END = (skein) =>
  disc(0, 0, 19, '#7a4a22') +
  disc(0, 0, 17.8, '#d9a263') +
  disc(0, 0, 17.8, '#b87f43', 17.8, 0.35) +
  disc(0, 0, 13.2, '#f6e8cc') +
  area(
    [0, 60, 120, 180, 240, 300].map((a) => oval(...go(0, 0, a, 8.3), 1.9, 3.6, a)).join(''),
    SKEINS[skein][1]
  ) +
  `<circle r="12" style="stroke:${SKEINS[skein][0]};stroke-width:1"/>` +
  disc(0, 0, 4.2, '#7a4a22') +
  disc(0, 0, 3.1, '#2a0f1f') +
  line('M-15.5-4Q-13-12-5-15', '#f3cf95', 1.5, 0.9);

/**
 * Thread in one of SKEINS that has come off a reel in loops, from x = 0 to `long`, lying on y = 0.
 */
function loops(r, long, skein) {
  const [dark, thread, light] = SKEINS[skein];
  let d = 'M-10 0';
  const [step, q] = [between(r, 58, 72), between(r, 11, 15)];
  // (a circle rolled along: each loop goes up, back over itself, and on)
  for (let i = 1; i <= (long + 40) * 0.5; i++) {
    const x = -10 + i * 2;
    const a = (x / step) * Math.PI * 2;
    d += `L${tenth(x + Math.sin(a) * q * 1.5)} ${tenth(-q + Math.cos(a) * q)}`;
  }
  return (
    `<path transform="translate(1 2)" d="${d}" style="stroke:#22061c;stroke-opacity:.35;stroke-width:3.4;stroke-linejoin:round"/>` +
    line(d, dark, 3.2) +
    line(d, thread, 2.2) +
    `<path d="${d}" style="stroke:${light};stroke-width:.9;stroke-dasharray:3 4"/>`
  );
}

// The square each flower fits in: its left, its top, and how wide.
const FLOWER_ROOM = {
  rose: [-37, -37, 74],
  pinks: [-29, -29, 58],
  blue: [-25, -25, 50],
  daisy: [-22, -22, 44],
  violet: [-29, -55, 58],
  golden: [-15, -24, 30],
  tulip: [-29, -55, 58],
  bell: [-20, -8, 40],
  bud: [-15, -24, 30],
};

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
 * A <div> of a scene, as HTML (needlework.css places it absolutely). `cls`: its classes;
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
function between(r, a, b) {
  return a + r() * (b - a);
}
/** An angle for CSS: 12.345 -> "12.35deg". */
const deg = (d) => `${fx(d)}deg`;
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
/** An SVG that shows nothing itself: it holds the gradients (and clip paths) a design's other pictures use. */
const defs = (inner) => `<svg style="position:absolute;width:0;height:0"><defs>${inner}</defs></svg>`;
/** A circle as path commands, so many can share one <path>. */
function ring(x, y, q) {
  return `M${fx(x - q)} ${fx(y)}a${fx(q)} ${fx(q)} 0 1 1 ${fx(q * 2)} 0a${fx(q)} ${fx(q)} 0 1 1 ${fx(-q * 2)} 0`;
}
/** A point `d` away from (x, y) in direction `a` (degrees, 0 is up, clockwise). */
function go(x, y, a, d) {
  return [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];
}

/** A box with the sewn flowers and leaves in it, for its drawing to use. */
const painted = (w, h, inside, cls) =>
  box(
    w,
    h,
    defs(
      Object.entries(SEWN)
        .filter(([name]) => inside.includes(`#needlework-motif-${name}"`))
        .map(([name, sewn]) => `<g id="needlework-motif-${name}">${sewn()}</g>`)
        .join('')
    ) + inside,
    cls
  );
/** The same with the cloth behind it, cut off at its edges. */
const clothed = (w, h, inside) =>
  painted(
    w,
    h,
    el('needlework-cloth', { inset: 0, '--thread': `${fx(Math.max(2, Math.min(w, h) / 90))}px` }) + inside,
    'needlework-cut'
  );

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="needlework ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'radial-gradient(circle at 50% 40%, #7a3068, #561c4b)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'bird', name: { en: 'Bird', es: 'Pájaro' }, draw: (s) => bird(s) },
  { id: 'rose', name: { en: 'Rose', es: 'Rosa' }, draw: (s) => flower(s, 'rose') },
  {
    id: 'garland',
    name: { en: 'Garland', es: 'Guirnalda' },
    fills: true,
    wide: true,
    draw: (w, h) => garland(w, h),
  },
  {
    id: 'needle',
    name: { en: 'Needle at work', es: 'Aguja cosiendo' },
    draw: (s) => needleAtWork(s),
    win: sewIt,
  },
  { id: 'hare', name: { en: 'Hare', es: 'Liebre' }, draw: (s) => hare(s) },
  { id: 'heart', name: { en: 'Heart', es: 'Corazón' }, draw: (s) => heart(s) },
  { id: 'tulip', name: { en: 'Tulip', es: 'Tulipán' }, draw: (s) => flower(s, 'tulip') },
  {
    id: 'reels',
    name: { en: 'Rolling reels', es: 'Carretes rodando' },
    fills: true,
    wide: true,
    draw: (w, h) => rollingReels(w, h),
  },
  { id: 'butterfly', name: { en: 'Butterfly', es: 'Mariposa' }, draw: (s) => butterfly(s) },
  { id: 'daisy', name: { en: 'Daisy', es: 'Margarita' }, draw: (s) => flower(s, 'daisy') },
  { id: 'spool', name: { en: 'Reel of thread', es: 'Carrete de hilo' }, draw: (s) => spool(s) },
  { id: 'bell', name: { en: 'Bluebell', es: 'Campanilla' }, draw: (s) => flower(s, 'bell') },
  { id: 'cloth', name: { en: 'Cloth', es: 'Tela' }, fills: true, wide: true, draw: (w, h) => cloth(w, h) },
  { id: 'blue', name: { en: 'Blue flower', es: 'Flor azul' }, draw: (s) => flower(s, 'blue') },
  { id: 'violet', name: { en: 'Violet', es: 'Violeta' }, draw: (s) => flower(s, 'violet') },
];
