/*! Airmail, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A parcel's brown paper, tied up with twine, with the post spread out on it:
// envelopes with striped edges, a letter sealed with wax, a postcard, and seven
// stamps whose pictures move (one was printed upside down). A pigeon goes over
// with a letter. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and airmail.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="airmail.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, stamp } from './airmail.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = stamp(160, 'rocket'); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, stamp, leap, envelope, sealedLetter,
// bayPostcard, carrierPigeon, biplane, rocketFlying, flyingToucan, parcel,
// stripes, tag, waxSeal, bow, mark, thump, note.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(95), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="airmail airmail-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Airmail: brown paper tied up with twine, envelopes with striped edges, a
 * letter sealed with wax, a postcard, and stamps whose pictures move. A pigeon
 * goes over now and then with a letter.
 */
function drawScene(r, W, H) {
  const p = mailPlan(W, H);
  const { M, knot, card } = p;
  layout.airmail = p;
  let still = brownPaper(r, W, H, M);
  // (printed on the paper, so it goes under everything)
  {
    const [x, y, s] = p.care;
    CARE.forEach((d, i) => {
      still += `<g transform="translate(${fx(x * W + (i - 1) * M * s * 1.35)} ${fx(y * H)}) scale(${fx(M * s * 0.034)})">${line(d, '#8d6329', 2.1, 0.62)}</g>`;
    });
  }
  const w = M * 0.0125;
  still += twine([knot[0], -9], [knot[0], H + 9], w) + twine([-9, knot[1]], [W + 9, knot[1]], w);
  {
    // the tag, on a thread from the knot
    const [x, y] = [knot[0] + M * 0.075, knot[1] + M * 0.055];
    still += line(
      `M${fx(knot[0])} ${fx(knot[1])}Q${fx(knot[0] + M * 0.02)} ${fx(knot[1] + M * 0.05)} ${fx(x)} ${fx(y)}`,
      '#a07a42',
      M * 0.004
    );
    still += `<g transform="translate(${fx(x)} ${fx(y)}) rotate(-34) scale(${fx(M * 0.0019)})">${TAG}</g>`;
  }
  still += put(BOW, ...knot, M * 0.0021);
  still += `<g transform="translate(${fx(card.x)} ${fx(card.y)}) rotate(${card.turn})">${postcard(card.w, card.w * 0.68)}</g>`;
  p.envelopes.forEach(({ kind, x, y, w: ew, turn }, i) => {
    // an envelope: from the back, with its seal (kind 2), or from the front, on white paper (0) or
    // bluish (1)
    const eh = ew * 0.6;
    still += `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${turn})">${
      kind === 2
        ? envelopeBack(ew, eh, ['#e4eef4', '#f3f8fa', '#b7c9d6'])
        : envelopeFront(r, ew, eh, i, kind ? { paper: '#f2f7fb' } : {})
    }</g>`;
  });
  let h = defs(MAIL_PAINT) + el('airmail-glow airmail-kraft', {}) + screen(still);
  h += p.stamps.map(stampAt).join('');
  // the postmark on the envelope at the top, over the two stamps on it
  {
    const [a, b] = p.stamps;
    const s = (b.bw * b.k) / 62;
    h += screen(
      `<g transform="translate(${fx(b.x - b.bw * b.k * 0.42)} ${fx(b.y + b.bh * b.k * 0.2)}) rotate(${fx(a.turn - 4)}) scale(${fx(s)})">${postmark('#3b3f66', 0.62)}</g>`
    );
  }
  // the pigeon, its shadow on the paper below it
  const s = M * 0.27;
  h += el(
    'airmail-pigeon',
    {
      left: `${fx(-s * 1.4)}px`,
      top: `${fx(H * 0.36)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--dx': `${fx(W + s * 2.4)}px`,
      '--dy': `${fx(-H * 0.16)}px`,
      '--rest': p.wide ? 0.63 : 0.4, // (how far across it is with motion reduced)
    },
    pigeon('airmail-birdshade') + pigeon('airmail-bird')
  );
  return `<div class="airmail-full airmail-desk">${h}</div>`;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The pictures leave
 * their stamps: the plane rolls the right way up and flies across, dropping
 * letters, the rocket goes up, the whale leaps, and postmarks come thumping
 * down.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.airmail-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 1);
  const layer = document.createElement('div');
  layer.className = 'airmail-win';
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
  layer.innerHTML = own(
    drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight),
    scene.dataset.n
  );
  scene.querySelector('.airmail-desk').append(layer);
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
 * Win: every picture leaves its stamp: the plane rolls the right way up and
 * flies across, dropping letters; the toucan flies off, the rocket goes up,
 * the whale leaps, the boat sails away, the kangaroo jumps along the bottom
 * and the giraffe stretches its neck to watch. Postmarks come thumping down.
 */
function drawWin(r, W, H) {
  const { M, wide, stamps } = layout.airmail;
  let h = '';
  // ---- the postmarks, under everything that flies ----
  const places = wide
    ? [
        [0.42, 0.13],
        [0.7, 0.33],
        [0.3, 0.42],
        [0.82, 0.68],
        [0.44, 0.7],
        [0.08, 0.55],
        [0.6, 0.55],
        [0.8, 0.08],
      ]
    : [
        [0.74, 0.215],
        [0.28, 0.265],
        [0.62, 0.75],
        [0.3, 0.8],
        [0.68, 0.45],
        [0.34, 0.47],
        [0.8, 0.8],
        [0.12, 0.2],
      ];
  places.forEach(([x, y], i) => {
    // a postmark comes down here, in one of three inks, a quarter of a second after the one before
    const s = M * (wide ? 0.0031 : 0.0042) * between(r, 0.9, 1.15);
    h += sprite(
      'airmail-thump',
      W * x - 26 * s,
      H * y - 26 * s,
      116 * s,
      52 * s,
      '-26 -26 116 52',
      postmark(['#3b3f66', POST_RED, POST_BLUE][i % 3], 0.66),
      {
        'transform-origin': `${fx(26 * s)}px ${fx(26 * s)}px`,
        '--turn': deg(between(r, -32, 24)),
        '--t': `${fx(0.375 + i * 0.25)}s`,
      }
    );
  });

  // ---- the stars ----
  const at = Object.fromEntries(stamps.map((s) => [s.id, { ...starOf(s), turn: s.turn, stamp: s }]));
  /**
   * What a star's flight starts from, as variables for the stylesheet: how it's turned and how big
   * it is in its stamp. `k`: px to a unit of its drawing at its biggest; more: other variables.
   */
  const from = (id, k, more) => ({
    '--turn': deg(at[id].turn),
    '--s': (at[id].s / k).toFixed(4),
    ...more,
  });
  /**
   * The star of stamp `id` in a place of its own, (0, 0) of its drawing where that is in the stamp.
   * cls: how it moves; k and vars: see `from`; then its drawing's reach, [x, y, w, h], and `inner`,
   * the drawing.
   */
  const star = (cls, id, k, [bx, by, bw, bh], inner, vars) =>
    el(
      cls,
      {
        left: `${fx(at[id].x + bx * k)}px`,
        top: `${fx(at[id].y + by * k)}px`,
        width: `${fx(bw * k)}px`,
        height: `${fx(bh * k)}px`,
        'transform-origin': `${fx(-bx * k)}px ${fx(-by * k)}px`,
        ...from(id, k, vars),
      },
      inner
    );
  /** A drawing (`inner`, in the box [x, y, w, h]) that fills its place. */
  const full = (box, inner, cls = '') =>
    `<svg${cls ? ` class="${cls}"` : ''} viewBox="${box.join(' ')}">${inner}</svg>`;
  /**
   * How far it is from the star of stamp `id` to a place on the screen (x and y in parts of it), in
   * px.
   */
  const to = (id, x, y) => [`${fx(W * x - at[id].x)}px`, `${fx(H * y - at[id].y)}px`];
  const big = M * (wide ? 0.0026 : 0.0034); // px to a unit

  // the giraffe: its neck comes up out of the top of its stamp
  {
    const { stamp } = at.giraffe;
    const k = at.giraffe.s * 1.12;
    const tall = Math.min(170, (H * (wide ? 0.4 : 0.26)) / k);
    const box = [-40, -tall - 104, 100, tall + 114];
    const foot = [(50 - stamp.bw / 2) * stamp.k, (stamp.bh / 2 - 8) * stamp.k];
    const [gw, gh] = [84 * stamp.k, (tall + 124) * k];
    h += el(
      'airmail-periscope',
      {
        left: `${fx(stamp.x + foot[0] - gw / 2 - k * 30)}px`,
        top: `${fx(stamp.y + foot[1] - gh)}px`,
        width: `${fx(gw + k * 60)}px`,
        height: `${fx(gh)}px`,
        'transform-origin': `50% ${fx(gh - foot[1])}px`,
        transform: `rotate(${stamp.turn}deg)`,
      },
      el(
        'airmail-stretch',
        {
          left: `${fx(k * 30 + (STAMPS.giraffe.at[0] - 8) * stamp.k + box[0] * k)}px`,
          bottom: `${fx(-(box[1] + box[3]) * k + (stamp.bh - 8 - STAMPS.giraffe.at[1]) * stamp.k)}px`,
          width: `${fx(box[2] * k)}px`,
          height: `${fx(box[3] * k)}px`,
          '--down': `${fx((tall - 24 * (at.giraffe.s / k)) * k)}px`,
        },
        full(box, giraffe(tall))
      )
    );
  }
  // the boat, away over the paper on a wave of its own (its bow is on the left)
  {
    const box = [-64, -66, 128, 98];
    const [x, y] = to('boat', wide ? 0.34 : -0.2, wide ? 0.62 : 0.66);
    h += star(
      'airmail-sailoff',
      'boat',
      big,
      box,
      `<div class="airmail-swell">${full(box, BOAT + SWELL)}</div>`,
      {
        '--x': x,
        '--y': y,
      }
    );
  }
  // the kangaroo, off along the bottom in great jumps
  {
    const box = [-56, -100, 106, 110];
    const [x, y] = to('kangaroo', 1.2, wide ? 0.95 : 0.985);
    h += star(
      'airmail-bounding',
      'kangaroo',
      big,
      box,
      `<div class="airmail-jump" style="--up:${fx(-M * (wide ? 0.13 : 0.17))}px">${full(box, KANGAROO)}</div>`,
      { '--x': x, '--y': y }
    );
  }
  // the whale, up and over, with a splash as it goes and as it comes back
  {
    const box = [-70, -42, 120, 78];
    const k = big * 1.05;
    const [cx, cy] = [at.whale.x, at.whale.y];
    /** `n` drops of water thrown up by the whale, `t` seconds into the win. */
    const splash = (t, n) => {
      const drops = [];
      for (let i = 0; i < n; i++) {
        const [x, y] = go(0, 0, between(r, -70, 70), M * between(r, 0.04, 0.17));
        drops.push([x, y, M * between(r, 0.012, 0.03), dot(i % 2 ? '#e9fbff' : '#8fd4e4', '74, 163, 184')]);
      }
      return cluster('airmail-puff', cx, cy, drops, { '--turn': '8deg', '--d': '1s', '--t': `${t}s` });
    };
    h += splash(0.625, 16);
    h += star('airmail-breach', 'whale', k, box, full(box, WHALE), {
      '--x': `${fx(M * (wide ? 0.14 : 0.12))}px`,
      '--y': `${fx(-M * (wide ? 0.42 : 0.5))}px`,
    });
    h += splash(2.5, 18);
  }
  // the rocket, up through the top of the screen, smoke behind it
  {
    const box = [-24, -46, 48, 98];
    const k = big * 1.1;
    const [x, y] = to('rocket', wide ? 0.62 : 0.82, -0.32);
    const [ex, ey] = [parseFloat(x), parseFloat(y)];
    for (let i = 0; i < 7; i++) {
      const f = 0.02 + (i / 7) * 0.55;
      const s = M * between(r, 0.08, 0.13);
      h += sprite(
        'airmail-smoke',
        at.rocket.x + ex * f - s / 2,
        at.rocket.y + ey * f + M * 0.05 - s / 2,
        s,
        s,
        '-24 -24 48 48',
        disc(-6, 4, 14, '#fff') +
          disc(8, 6, 13, '#fbf1e2') +
          disc(1, -7, 13, '#fff') +
          disc(4, 10, 10, '#efe0cb'),
        { '--t': `${fx(0.875 + Math.sqrt(f) * 0.9)}s`, '--a': deg(between(r, -60, 60)) }
      );
    }
    h += star(
      'airmail-launch',
      'rocket',
      k,
      box,
      full(box, ROCKET_FLAME, 'airmail-roars') + full(box, ROCKET),
      {
        '--x': x,
        '--y': y,
        '--tilt': deg((Math.atan2(ex, -ey) * 180) / Math.PI),
      }
    );
  }
  // the toucan, off across the screen
  {
    const box = [-58, -58, 124, 116];
    const [x, y] = to('toucan', 1.25, wide ? 0.27 : 0.4);
    const wing = `<div class="airmail-beats">${full(box, `<g transform="translate(-4 -4)">${TOUCAN_WING}</g>`)}</div>`;
    h += star(
      'airmail-flyoff',
      'toucan',
      big * 0.9,
      box,
      `<div class="airmail-farwing">${wing}</div>${full(box, TOUCAN_FLYING)}${wing}`,
      { '--x': x, '--y': y }
    );
  }
  // the plane: it goes out at the right, comes back in at the left, and flies across dropping letters
  {
    const box = [-54, -32, 98, 62];
    const k = big * 1.25;
    const y2 = wide ? 0.3 : 0.33;
    for (let i = 0; i < 6; i++) {
      const s = M * between(r, 0.075, 0.1);
      const x = W * (0.12 + i * 0.15);
      h += sprite('airmail-flutter', x - s / 2, H * (y2 - i * 0.012), s, s * 0.8, '-15 -12 30 24', NOTELET, {
        '--dx': `${fx(M * between(r, -0.1, 0.12))}px`,
        '--dy': `${fx(H * between(r, 0.32, 0.6))}px`,
        '--a': deg(between(r, 14, 34) * (i % 2 ? 1 : -1)),
        '--t': `${fx(1.5 + (0.12 + i * 0.15) * 1.25)}s`,
      });
    }
    const [x1, y1] = to('plane', 1.22, wide ? 0.05 : 0.02);
    const [xa, ya] = to('plane', -0.35, y2 + 0.07);
    const [xb, yb] = to('plane', 1.3, y2 - 0.09);
    h += star('airmail-flypast', 'plane', k, box, full(box, BIPLANE), {
      '--x1': x1,
      '--y1': y1,
      '--xa': xa,
      '--ya': ya,
      '--xb': xb,
      '--yb': yb,
    });
  }
  return h;
}

// ---------------- one thing at a time ----------------

/**
 * A stamp, `size` px at its longest, its picture moving. which: 'rocket',
 * 'toucan', 'plane' (printed upside down), 'giraffe', 'boat', 'whale' or
 * 'kangaroo'. leap() makes its picture jump out.
 */
export function stamp(size, which = 'rocket') {
  const [bw, bh] = STAMPS[which].wide ? [126, 100] : [100, 122];
  const k = (size * 0.86) / Math.max(bw, bh);
  return painted(size, size, stampAt({ id: which, x: size / 2, y: size / 2, turn: -5, k, bw, bh }, 1));
}

/** The picture of the stamp in `place` (the element stamp() was put in) leaps out of it for a moment. Returns whether it did. */
export const leap = (place) => play(place, 'airmail-stamp', 1500);

/** An airmail envelope, `size` px across, with an address that nobody can read. */
export const envelope = (size) => middle(size, envelopeFront(seeded(4), size * 0.9, size * 0.56, 0), -7);

/** A letter sealed with wax, `size` px across. */
export const sealedLetter = (size) =>
  middle(size, envelopeBack(size * 0.9, size * 0.58, ['#e4eef4', '#f3f8fa', '#b7c9d6']), 6);

/** A picture postcard of a bay at sundown, `size` px across. */
export const bayPostcard = (size) => middle(size, postcard(size * 0.92, size * 0.63), -6);

/** A pigeon from above with a letter in its beak, `size` px across, flying where it is. */
export const carrierPigeon = (size) =>
  painted(
    size,
    size,
    `<div class="airmail-aloft">${pigeon('airmail-birdshade') + pigeon('airmail-bird')}</div>`
  );

/** The plane flying where it is, a rabbit at the controls, `size` px across. */
export const biplane = (size) =>
  painted(size, size, `<div class="airmail-aloft">${whole('-56 -52 100 100', BIPLANE)}</div>`);

/** The rocket on its way up, `size` px tall. */
export const rocketFlying = (size) =>
  painted(
    size,
    size,
    `<div class="airmail-aloft"><div class="airmail-tilted"><div class="airmail-roars airmail-fills">${whole('-52 -48 104 104', ROCKET_FLAME)}</div>${whole('-52 -48 104 104', ROCKET)}</div></div>`
  );

/** The toucan flying where it is, `size` px across. */
export function flyingToucan(size) {
  const box = '-58 -62 124 124';
  const wing = `<div class="airmail-beats">${whole(box, `<g transform="translate(-4 -4)">${TOUCAN_WING}</g>`)}</div>`;
  return painted(
    size,
    size,
    `<div class="airmail-aloft"><div class="airmail-farwing">${wing}</div>${whole(box, TOUCAN_FLYING)}${wing}</div>`
  );
}

/** Brown paper tied up with twine, a tag on it, over a box of `w` x `h` px. */
export function parcel(w, h) {
  const q = Math.min(w, h);
  const [x, y] = [w * 0.42, h * 0.46];
  const [tx, ty] = [x + q * 0.2, y + q * 0.14];
  return painted(
    w,
    h,
    el('airmail-glow airmail-kraft', {}) +
      screen(
        brownPaper(seeded(7), w, h, q * 1.5) +
          twine([x, -9], [x, h + 9], q * 0.032) +
          twine([-9, y], [w + 9, y], q * 0.032) +
          line(
            `M${fx(x)} ${fx(y)}Q${fx(x + q * 0.05)} ${fx(y + q * 0.13)} ${fx(tx)} ${fx(ty)}`,
            '#a07a42',
            q * 0.011
          ) +
          `<g transform="translate(${fx(tx)} ${fx(ty)}) rotate(-42) scale(${fx(q * 0.0048)})">${TAG}</g>` +
          put(BOW, x, y, q * 0.0056)
      ),
    'airmail-cut'
  );
}

/** The red and blue stripes of an airmail envelope's edge, over a box of `w` x `h` px. */
export function stripes(w, h) {
  const b = Math.min(w, h) * 0.2;
  let [red, blue] = ['', ''];
  for (let x = 0, i = 0; x < w + h; x += b, i++) {
    const d = `M${fx(x)} 0l${fx(-h)} ${fx(h)}h${fx(b * 0.56)}l${fx(h)} ${fx(-h)}Z`;
    if (i % 2) red += d;
    else blue += d;
  }
  return painted(
    w,
    h,
    screen(slab(0, 0, w, h, '#fffdf7') + area(red, POST_RED) + area(blue, POST_BLUE)),
    'airmail-cut'
  );
}

/** A manila tag swinging on its thread, `size` px tall. */
export const tag = (size) =>
  painted(
    size,
    size,
    sprite(
      'airmail-swing',
      0,
      0,
      size,
      size,
      '-62 -30 124 124',
      line('M0 0L-4-32M0 0L4-32', '#a07a42', 1.8) + TAG
    )
  );

/** A blob of sealing wax, `size` px across, a star pressed into it. */
export const waxSeal = (size) => middle(size, put(WAX, 0, 0, size * 0.018), -8);

/** The bow of twine, `size` px across. */
export const bow = (size) => middle(size, put(BOW, 0, -size * 0.02, size * 0.0088));

/** A postmark, `size` px across. thump() brings it down again. */
export const mark = (size) =>
  painted(size, size, sprite('airmail-mark', 0, 0, size, size, '-29 -58 122 122', postmark('#3b3f66', 0.85)));

/** Bring down the postmark in `place` (the element mark() was put in) again. Returns whether it did. */
export const thump = (place) => play(place, 'airmail-mark', 500);

/** A little letter with a heart on it, `size` px across, fluttering. */
export const note = (size) =>
  painted(size, size, sprite('airmail-sway', 0, 0, size, size, '-14 -14 28 28', NOTELET));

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
function slab(x, y, w, h, colour, q = 0, o = 1) {
  return `<rect x="${fx(x)}" y="${fx(y)}" width="${fx(w)}" height="${fx(h)}"${q ? ` rx="${fx(q)}"` : ''} style="fill:${colour}${see('fill', o)}"/>`;
}

/** An oval (a circle if `ry` is left out). `o`: how solid. */
function disc(x, y, rx, colour, ry = rx, o = 1) {
  return `<ellipse cx="${fx(x)}" cy="${fx(y)}" rx="${fx(rx)}" ry="${fx(ry)}" style="fill:${colour}${see('fill', o)}"/>`;
}

const POST_RED = '#d2383f';

const POST_BLUE = '#2f5fa5';

const INK = '#2c3d66';

const MAIL_PAINT =
  lin('airmail-sky', [
    [0, '#7fcbea'],
    [1, '#d9f2f6'],
  ]) +
  lin('airmail-night', [
    [0, '#26276b'],
    [0.6, '#5a4aa0'],
    [1, '#a56bb0'],
  ]) +
  lin('airmail-heat', [
    [0, '#ffd978'],
    [1, '#ffb45e'],
  ]) +
  lin('airmail-sunset', [
    [0, '#ff9d7a'],
    [0.6, '#ffc98a'],
    [1, '#ffe6ad'],
  ]) +
  lin('airmail-jungle', [
    [0, '#bfe6a2'],
    [1, '#4f9f63'],
  ]) +
  rad(
    'airmail-wax',
    [
      [0, '#e0525a'],
      [0.6, '#b9252f'],
      [1, '#8a141d'],
    ],
    0.4,
    0.35,
    0.7
  );

/**
 * Lines of handwriting that can't be read, as a path: `w` long at most, `size` px tall, starting at
 * (x, y), one for each of `rows`: how far along it goes (0 to 1).
 */
function scrawl(r, x, y, w, size, rows) {
  let d = '';
  rows.forEach((far, row) => {
    // one line of writing: up and down for every letter
    let px = x;
    const py = y + row * size * 2.3;
    d += `M${fx(px)} ${fx(py)}`;
    while (px < x + w * far) {
      if (r() < 0.16) {
        px += size * 1.1; // (a gap between two words)
        d += `M${fx(px)} ${fx(py)}`;
      }
      const up = size * (r() < 0.2 ? 1.5 : between(r, 0.5, 0.85));
      const step = size * between(r, 0.45, 0.75);
      d += `c${fx(step * 0.5)} ${fx(-up * 0.3)} ${fx(step * 0.9)} ${fx(-up)} ${fx(step * 0.45)} ${fx(-up)}s${fx(-step * 0.2)} ${fx(up)} ${fx(step * 0.55)} ${fx(up)}`;
      px += step;
    }
  });
  return d;
}

// the letters of the blue label, in lines: each 7 wide and 10 tall ("PAR AVION" is what airmail says everywhere)
const CAPITALS = {
  P: 'M0 10V0H3.500A3 3 0 0 1 3.500 6H0',
  A: 'M0 10L3.500 0L7 10M1.300 6.500H5.700',
  R: 'M0 10V0H3.500A3 3 0 0 1 3.500 6H0M3 6L6.500 10',
  V: 'M0 0L3.500 10L7 0',
  I: 'M2 0V10',
  O: 'M3.500 0A3.500 5 0 0 0 3.500 10A3.500 5 0 0 0 3.500 0Z',
  N: 'M0 10V0L6 10V0',
};

/** The blue airmail label about its middle, `w` wide, with a small white plane on it. */
function airLabel(w) {
  let words = '';
  let x = 0;
  for (const c of 'PAR AVION') {
    if (c !== ' ')
      words += `<path transform="translate(${x} 0)" d="${CAPITALS[c]}" style="stroke:#fff;stroke-width:1.800;stroke-linecap:round;stroke-linejoin:round"/>`;
    x += c === ' ' || c === 'I' ? 6 : 10;
  }
  const label =
    slab(-36, -20, 72, 40, POST_BLUE, 3) +
    '<rect x="-33" y="-17" width="66" height="34" rx="1.500" style="stroke:#fff;stroke-width:1"/>' +
    `<g transform="translate(-27.300 4.500) scale(.7)">${words}</g>` +
    put(PLANE_MARK, 0, -6.5, 0.62);
  return put(label, 0, 0, w / 72);
}

// a plane from above, flying to the right, about its middle: 40 x 34 (white, for a label or a postmark)
const PLANE_MARK =
  '<path d="M20 0C18-2.500 12-3 6-3L-4-17H-8L-3-3H-11L-15-8H-18L-16 0L-18 8H-15L-11 3H-3L-8 17H-4L6 3C12 3 18 2.500 20 0Z" style="fill:#fff"/>';

/**
 * The front of an envelope about its middle, w x h: stripes round its edge, and an address. `n`:
 * its number, which tells its clip path from the others'; paper: its colour; label: does it have
 * the blue label?
 */
function envelopeFront(r, w, h, n, { paper = '#fffdf7', label = true } = {}) {
  const b = w * 0.036; // the striped edge's width
  let [red, blue] = ['', ''];
  const step = b * 1.75;
  for (let x = -w / 2 - h, i = 0; x < w / 2 + h; x += step, i++) {
    const d = `M${fx(x)} ${fx(-h / 2)}l${fx(-h)} ${fx(h)}h${fx(step * 0.56)}l${fx(h)} ${fx(-h)}Z`;
    if (i % 2) red += d;
    else blue += d;
  }
  const at = `M${fx(-w / 2)} ${fx(-h / 2)}h${fx(w)}v${fx(h)}h${fx(-w)}Z`;
  const inner = `M${fx(-w / 2 + b)} ${fx(-h / 2 + b)}v${fx(h - b * 2)}h${fx(w - b * 2)}v${fx(-h + b * 2)}Z`;
  return (
    slab(-w / 2 + w * 0.008, -h / 2 + w * 0.014, w, h, '#6b4517', w * 0.008, 0.26) +
    slab(-w / 2, -h / 2, w, h, paper, w * 0.006) +
    `<clipPath id="airmail-edge${n}"><path d="${at}${inner}"/></clipPath><g clip-path="url(#airmail-edge${n})">${area(red, POST_RED)}${area(blue, POST_BLUE)}</g>` +
    // the address, and who it's from
    line(scrawl(r, -w * 0.08, h * 0.18, w * 0.4, w * 0.021, [0.8, 1, 0.62]), INK, w * 0.0058, 0.85) +
    line(scrawl(r, -w * 0.43, -h * 0.3, w * 0.25, w * 0.012, [0.8, 1, 0.7]), INK, w * 0.004, 0.6) +
    (label
      ? `<g transform="translate(${fx(-w * 0.31)} ${fx(h * 0.26)}) rotate(-4)">${airLabel(w * 0.2)}</g>`
      : '')
  );
}

/** A blob of sealing wax about (0, 0), 48 across, a star pressed into it. */
const WAX =
  '<path d="M2-24C10-24 13-18 19-15C25-11 23-4 24 2C25 9 20 13 16 18C11 24 4 22-2 24C-9 25-13 20-18 16C-25 11-23 4-24-2C-25-9-19-12-16-17C-12-23-6-23 2-24Z" transform="translate(1.200 2)" style="fill:#5a1a12;fill-opacity:.3"/>' +
  '<path d="M2-24C10-24 13-18 19-15C25-11 23-4 24 2C25 9 20 13 16 18C11 24 4 22-2 24C-9 25-13 20-18 16C-25 11-23 4-24-2C-25-9-19-12-16-17C-12-23-6-23 2-24Z" style="fill:url(#airmail-wax)"/>' +
  '<circle r="15.500" style="fill:#a81c27"/><circle cx=".6" cy=".8" r="14.600" style="fill:#c4303a"/>' +
  '<path d="M0-11L3-3.800L10.800-3.200L4.900 1.900L6.700 9.500L0 5.400L-6.700 9.500L-4.900 1.900L-10.800-3.200L-3-3.800Z" style="fill:#e8737a"/><path d="M0-11L3-3.800L10.800-3.200L4.900 1.900L6.700 9.500L0 5.400Z" style="fill:#99131d;fill-opacity:.5"/>' +
  '<path d="M-19-8C-17-14-12-18-6-20" style="stroke:#f7a3a5;stroke-width:2;stroke-linecap:round;stroke-opacity:.8"/>';

/**
 * The back of an envelope about its middle, w x h: its folds, and its flap sealed with wax. Its
 * colours: the paper's, the flap's, and the creases'.
 */
const envelopeBack = (w, h, [paper, fold, edge]) =>
  slab(-w / 2 + w * 0.008, -h / 2 + w * 0.014, w, h, '#6b4517', w * 0.008, 0.26) +
  slab(-w / 2, -h / 2, w, h, paper, w * 0.008) +
  line(
    `M${fx(-w / 2)} ${fx(h / 2)}L${fx(-w * 0.05)} ${fx(-h * 0.02)}M${fx(w / 2)} ${fx(h / 2)}L${fx(w * 0.05)} ${fx(-h * 0.02)}`,
    edge,
    w * 0.005
  ) +
  area(
    `M${fx(-w * 0.496)} ${fx(-h / 2 + h * 0.03)}L${fx(-w * 0.045)} ${fx(h * 0.13)}Q0 ${fx(h * 0.19)} ${fx(w * 0.045)} ${fx(h * 0.13)}L${fx(w * 0.496)} ${fx(-h / 2 + h * 0.03)}Z`,
    '#6b4517',
    0.16
  ) +
  area(
    `M${fx(-w * 0.496)} ${fx(-h / 2)}L${fx(-w * 0.045)} ${fx(h * 0.09)}Q0 ${fx(h * 0.15)} ${fx(w * 0.045)} ${fx(h * 0.09)}L${fx(w * 0.496)} ${fx(-h / 2)}Z`,
    fold
  ) +
  line(
    `M${fx(-w * 0.496)} ${fx(-h / 2)}L${fx(-w * 0.045)} ${fx(h * 0.09)}Q0 ${fx(h * 0.15)} ${fx(w * 0.045)} ${fx(h * 0.09)}L${fx(w * 0.496)} ${fx(-h / 2)}`,
    edge,
    w * 0.004
  ) +
  `<g transform="translate(0 ${fx(h * 0.09)}) rotate(-12)">${put(WAX, 0, 0, w * 0.0034)}</g>`;

/** A picture postcard about its middle, w x h: a bay at sundown, with palms and a boat. */
const postcard = (w, h) =>
  slab(-w / 2 + w * 0.01, -h / 2 + w * 0.016, w, h, '#6b4517', w * 0.008, 0.26) +
  slab(-w / 2, -h / 2, w, h, '#fffdf7', w * 0.01) +
  `<svg x="${fx(-w * 0.465)}" y="${fx(-h / 2 + w * 0.035)}" width="${fx(w * 0.93)}" height="${fx(h - w * 0.07)}" viewBox="0 0 150 100" preserveAspectRatio="xMidYMid slice" style="overflow:hidden">` +
  slab(0, 0, 150, 100, 'url(#airmail-sunset)') +
  disc(98, 52, 17, '#fff3c4', 17, 0.5) +
  disc(98, 52, 12, '#fff8dc') +
  area('M0 56C20 44 34 46 48 53C58 47 70 49 82 56Z', '#c0719a') +
  area('M104 56C118 47 134 45 150 50V56Z', '#c0719a', 0.8) +
  slab(0, 56, 150, 44, '#3f9fb0') +
  line('M90 60H107M84 65H112M92 70H104M80 76H116M95 82H102', '#ffe9b8', 1.6, 0.85) +
  line('M8 66H26M40 72H60M120 68H140M20 80H36M126 80H144', '#8fd0d6', 1.2, 0.8) +
  put(BOAT, 58, 67, 0.34) +
  area('M0 100V84C16 80 34 84 50 100Z', '#f3d59a') +
  line('M16 92C20 76 20 60 14 44M30 96C32 82 38 72 44 62', '#7a4a2c', 2.6) +
  [
    [14, 44, 1],
    [44, 62, 0.72],
  ]
    // the leaves of each palm, spread out round the top of its trunk
    .map(([x, y, s]) =>
      put(
        [-160, -118, -74, -30, 8, 40]
          .map(
            (a) =>
              `<path transform="rotate(${a})" d="M0 0C10-7 20-5 27 4C17 0 9 1 0 2Z" style="fill:#2f7a54"/>`
          )
          .join(''),
        x,
        y,
        s
      )
    )
    .join('') +
  '</svg>';

/** The outline of a stamp w x h from its top left corner, a row of half holes along each side. */
function perforated(w, h) {
  const q = 2.4;
  /**
   * One side, `long`, going the way of (dx, dy): how many holes fit in it, each a step on from the
   * one before.
   */
  const side = (long, dx, dy) => {
    const n = Math.round(long / 8.6);
    const gap = (long / n - q * 2) / 2;
    return `l${fx(dx * gap)} ${fx(dy * gap)}a${q} ${q} 0 0 0 ${fx(dx * q * 2)} ${fx(dy * q * 2)}l${fx(dx * gap)} ${fx(dy * gap)}`.repeat(
      n
    );
  };
  return `M0 0${side(w, 1, 0)}${side(h, 0, 1)}${side(w, -1, 0)}${side(h, 0, -1)}Z`;
}

// what a stamp costs, in lines: each figure 6 wide and 10 tall
const FIGURES = {
  0: 'M3 0C-1 0-1 10 3 10S7 0 3 0Z',
  1: 'M1 2.200L3.600 0V10',
  2: 'M.4 2.600C.8-.8 6-.8 5.600 3C5.300 5.200 1.200 7.800.4 10H6',
  3: 'M.6 1.200C2-.8 5.800-.4 5.400 2.500C5.200 4.500 3.500 4.700 2.400 4.700C4 4.700 6 5.200 5.700 7.500C5.400 10.600 1.500 10.600.3 8.600',
  5: 'M5.400 0H1.200L.8 4.600C2.200 3.500 5.800 3.400 5.800 6.800C5.800 10.400 1.800 10.700.2 8.800',
  8: 'M3 4.600C.4 4.200.2 0 3 0S5.600 4.200 3 4.600C-.4 5 -.4 10 3 10S6.400 5 3 4.600Z',
};

/** A price at (x, y), its figures `s` times the size above. */
const price = (text, x, y, s, colour) =>
  [...text]
    .map(
      (c, i) =>
        `<path transform="translate(${fx(x + i * 8.4 * s)} ${fx(y)}) scale(${s})" d="${FIGURES[c]}" style="stroke:${colour};stroke-width:2;stroke-linecap:round;stroke-linejoin:round"/>`
    )
    .join('');

const BIPLANE =
  line('M2 9L-1 20M13 9L12 20', '#6b4a2a', 2) +
  disc(5.5, 22, 6.2, '#3a3a46') +
  disc(5.5, 22, 2.6, '#cfd5dd') +
  // the tail
  area('M-43-3C-50-8-51-18-47-21C-40-21-36-13-31-8Z', '#f6bf3a') +
  area('M-52-1.500Q-42-6-31-2.500Q-34 2.500-50 2.500Q-53 1-52-1.500Z', '#dc9d1c') +
  // the pilot, a rabbit, ears and scarf flying
  area('M-8-11C-15-9-20-14.5-28-10.5C-22-8.5-19-6-9-7.5Z', '#e8574a') +
  area('M-5-19.5C-11-26-22-28-27.5-23.5C-23-18.5-13-15.5-6-15.5Z', '#a9825f') +
  area('M-6-17C-13-20.5-23-20-27.5-15C-21.5-11.5-13-12-6-13.5Z', '#c9a37d') +
  area('M-9-16.8C-14-18.3-20-18-23.5-15.2C-19-13.6-14-14-9-14.8Z', '#f3b9b4') +
  disc(-3, -14.5, 5.6, '#c9a37d') +
  disc(1.8, -12.6, 3.1, '#f4e3cd', 2.5) +
  disc(4.4, -13.6, 1.1, '#e07a80', 0.9) +
  area('M-9-14.5A6.2 6.2 0 0 1 2.6-17.5L1.4-14.6L-3.4-15.8L-4.6-10C-7.4-10.4-9-12-9-14.5Z', '#7a4a2a') +
  line('M-2-16.6H1.5', '#3a3a46', 2.2) +
  disc(1, -16.4, 1.9, '#3a3a46') +
  disc(1.2, -16.4, 1.2, '#bfe3f2') +
  // the body
  area('M-45-4C-30-10-6-11 16-11C28-10 35-6 35 0C35 6 28 9.500 16 9.500C-6 9.500-28 5-45 0Z', POST_RED) +
  area('M-45-1C-28 3-6 5 34 3C32 7 26 9.500 16 9.500C-6 9.500-28 5-45 0Z', '#a3222c') +
  line('M-38-3.500C-22-6 0-6.500 20-6.300', '#ffe9c9', 2) +
  area('M22-10.600C30-9.500 36-6 36 0C36 6 30 9 22 9.300Z', '#59626f') +
  line('M27-8.500V7.500M31.500-6V5', '#7f8997', 1.4) +
  // the wings and what holds them
  line('M-10-22L-8 7M12-22L13 7', '#7a5230', 2) +
  line('M-10-22L13 7M12-22L-8 7', '#7a5230', 0.7) +
  area('M-19-24.500Q-4-30.500 20-25.500Q22.500-23 20-21H-17Q-21-21.500-19-24.500Z', '#f6bf3a') +
  area('M-18-22.500H21L20-21H-17Z', '#c98815') +
  area('M-16 7Q-2 2.500 19 6.500Q21 8.500 19 11H-14Q-18 10-16 7Z', '#f6bf3a') +
  area('M-15 9.300H20L19 11H-14Z', '#c98815') +
  // the propeller, a blur
  disc(39.5, -0.5, 2.8, '#e9f0f5', 18, 0.75) +
  disc(38, -0.5, 2.6, '#3a3a46', 3.2);

const WHALE =
  // the spout
  line('M14-22C14-32 7-37 0-35M14-22C14-33 21-38 28-35M14-22V-36', '#ffffff', 3.2) +
  line('M14-22C14-32 7-37 0-35M14-22C14-33 21-38 28-35M14-22V-36', '#a9ddec', 1.5) +
  // the body, tail up behind
  area(
    'M46 3C46-13 26-23 0-21.500C-20-20-32-9-39-5C-43-11-41-21-35-29C-43-30-48-24-49-17C-53-24-60-28-66-25C-65-15-57-6-48-2C-43 13-28 24-4 25.500C24 27 46 19 46 3Z',
    '#3c7db4'
  ) +
  area('M46 3C46-13 26-23 0-21.500C-9-21-16-18.500-22-15.500C-2-19 26-15 40-2Z', '#5b9ccd') +
  area('M46 3C40 8 20 12-4 11C-20 10.500-34 6-44 2C-36 16-24 24.500-4 25.500C24 27 46 19 46 3Z', '#e6f1f6') +
  line('M36 11C20 16 4 17-10 15M31 16C18 20 4 21-8 19.500M23 21C14 23.500 4 24-4 23', '#a8c4d6', 1.3) +
  area('M8 9C5 20-3 29-14 31C-14 22-8 12-2 7Z', '#2f6799') +
  disc(29, -2, 3.2, '#1d2c44') +
  disc(30, -3.2, 1.1, '#fff') +
  line('M44 5.500C38 9.500 32 9 27 6', '#28547d', 1.6) +
  disc(24, 4.5, 3, '#ef9a9a', 2, 0.6);

const ROCKET_FLAME =
  area('M-7.500 20C-11 31-4 36 0 48C4 36 11 31 7.500 20Z', '#ff7a2e') +
  area('M-4 20C-6 29-2 32 0 39C2 32 6 29 4 20Z', '#ffe27a');

const ROCKET =
  area('M-9 6C-20 10-23 21-21 31L-8 23Z', POST_RED) +
  area('M9 6C20 10 23 21 21 31L8 23Z', '#a3222c') +
  area('M0-42C11-31 14-12 10 23H-10C-14-12-11-31 0-42Z', '#fbf6ea') +
  area('M0-42C11-31 14-12 10 23H2C7-10 6-30 0-42Z', '#d9cdb8') +
  area('M0-42C6-36 9.500-28.500 11-21C4-19-4-19-11-21C-9.500-28.500-6-36 0-42Z', POST_RED) +
  area('M0-42C6-36 9.500-28.500 11-21L5.500-19.800C5-28 3-36 0-42Z', '#a3222c') +
  disc(0, -7, 7.4, '#f2b632') +
  disc(0, -7, 5.4, '#33407a') +
  line('M-3-9C-2-11 0-11.500 1.500-11', '#9fc4ea', 1.6) +
  slab(-11.5, 12, 23, 3.6, '#f2b632') +
  slab(-7, 22, 14, 3.4, '#59626f', 1);

const BOAT =
  line('M0-62V-2', '#7a5230', 2.4) +
  area('M2-59C17-44 26-24 28-9H2Z', '#fffdf5') +
  area('M2-42L16.500-42C20-36 22-31 24-26H2Z', POST_RED) +
  area('M-3-54C-13-37-21-21-25-9H-3Z', '#f6bf3a') +
  area('M0-62L-13-58L0-54Z', POST_RED) +
  area('M-31-5H34C31 6 23 12 14 12H-16C-25 12-30 3-31-5Z', '#8a4a2c') +
  area('M-31-5H34L33-1H-30.400Z', '#fff4dc') +
  line('M-26 5H29', '#6b3620', 1.4);

const TOUCAN =
  // its tail, and its feet on the branch
  area('M-12-6L-25 22L-15 25L-3-1Z', '#20202b') +
  area('M-14 0L-20 13L-13 15L-8 3Z', '#d2383f') +
  line('M-3-2V4M4-3V3', '#6f9ccc', 3) +
  // its body, wing, and pale throat
  area('M-13-1C-24-15-22-38-7-47C4-53 16-48 18-37C20-22 12-6 3 0Z', '#262633') +
  area('M-6-46C4-53 16-48 18-37C18-28 11-23 4-26C-3-29-8-38-6-46Z', '#fff6d8') +
  area('M-5-25C2-20 11-20 16-26C14-20 8-16 2-17C-2-18-4-21-5-25Z', '#f2b632') +
  area('M-15-5C-22-18-18-32-8-36C0-28 1-12-5-2Z', '#3a3a4b') +
  // the beak
  area('M15-45C28-52 47-46 51-30C42-34 28-33 15-31Z', '#ff9a2b') +
  area('M15-38C28-42 42-40 51-30C42-34 28-33 15-31Z', '#ef6a2a') +
  area('M44-41C49-38 51-34 51-30C48-32 45-33 41-33.500Z', '#262633') +
  line('M15-37C27-40 38-38 45-34', '#b8471c', 1.1) +
  // its eye
  disc(7, -40, 5, '#48b0dc') +
  disc(7.5, -40, 2.8, '#16161f') +
  disc(8.5, -41.2, 1, '#fff');

const GIRAFFE_PATCHES =
  'M-9-6L-1-10L5-3L-2 4L-10 2ZM8-12L15-13L17-5L9-2ZM-6-24L2-28L6-20L0-14L-7-16ZM8-31L14-32L15-22L9-18ZM-3-41L4-45L8-37L3-32L-4-34ZM9-49L13-50L14-40L10-37ZM0-57L6-60L9-53L5-49L-1-50Z';

const GIRAFFE_HEAD =
  // the far horn and ear, the head, the near ones
  line('M9-84L10-95', '#c98534', 3) +
  disc(10, -96.5, 3, '#6b3a1c') +
  area('M-5-70C-6-84 6-92 18-88C31-84 46-72 47-63C46-56 37-54 28-56C17-59 5-58-1-62Z', '#f4b64e') +
  area('M27-79C38-75 46-69 47-63C46-56 37-54 28-56C25-63 24-72 27-79Z', '#ffe2ac') +
  area('M-3-79C-13-85-21-83-24-78C-18-73-9-71-2-72Z', '#f4b64e') +
  area('M-5-78C-12-82-17-81-20-78C-16-75-10-74-5-74.500Z', '#e79aa0') +
  line('M3-85L2-97', '#e0a040', 3.4) +
  disc(2, -98.5, 3.4, '#6b3a1c') +
  disc(16, -76, 4.4, '#2b1c16', 5) +
  disc(17.4, -78, 1.5, '#fff') +
  line('M11-82C14-84.500 19-84 21.500-81', '#6b3a1c', 1.6) +
  line('M42-68V-66.500M44-61C38-58 32-59 28-61', '#8a5226', 1.7) +
  disc(27, -66, 3.4, '#ef9a7a', 2.2, 0.55);

/** A giraffe's neck, `tall` from its foot up to the head, and the head. */
function giraffe(tall) {
  let patches = '';
  for (let y = 0; y < tall + 40; y += 58)
    patches += `<path transform="translate(0 ${-y})" d="${GIRAFFE_PATCHES}" style="fill:#b06a2a"/>`;
  return (
    line(`M-13 8C-10 ${-tall * 0.5}-6 ${-tall}-3 ${-tall - 66}`, '#8a4a1e', 5) +
    area(
      `M-14 10C-11 ${fx(-tall * 0.5)}-7 ${fx(-tall)}-5 ${fx(-tall - 68)}L14 ${fx(-tall - 62)}C14 ${fx(-tall)} 17 ${fx(-tall * 0.5)} 22 10Z`,
      '#f4b64e'
    ) +
    patches +
    `<g transform="translate(0 ${-tall})">${GIRAFFE_HEAD}</g>`
  );
}

const KANGAROO =
  // tail, far leg and arm
  area('M-12-22C-26-18-40-20-50-32C-53-24-49-12-37-7C-26-3-12-7-5-13Z', '#a9622f') +
  area('M2-8L-4 3H17C21 3 21-2 17-3L9-6Z', '#8f4f26') +
  line('M20-45C26-42 31-41 35-36', '#8f4f26', 5) +
  // the body, its pale front, and the head
  area('M-17-20C-22-37-9-52 5-58C14-62 23-58 23-49C23-39 20-28 13-19C8-8-6-5-13-9Z', '#c07a43') +
  area(
    'M12-56C19-58 23-55 23-49C23-39 20-28 13-19C10-13 4-9-1-8C6-16 9-26 9-36C9-44 9-51 12-56Z',
    '#f0c79b'
  ) +
  area('M19-73C15-83 15-92 20-97C24-90 26-81 25-74Z', '#c07a43') +
  area('M20-76C18-83 18-89 20.500-92C22.500-87 23.500-81 23-76Z', '#eaa79b') +
  area('M26-73C26-83 29-91 35-94C36-86 34-79 31-72Z', '#a9622f') +
  area('M12-59C11-70 20-77 29-75C38-73 46-66 46-61C45-56 36-56 29-55C22-51 13-52 12-59Z', '#c07a43') +
  area('M34-69C41-67 46-64 46-61C45-56 36-56 30-55.500C29-60 30-65 34-69Z', '#f0c79b') +
  disc(28, -67.5, 2.6, '#2b1c16', 3) +
  disc(28.8, -68.6, 0.9, '#fff') +
  disc(45, -62, 2, '#4a2a1c', 1.6) +
  line('M43-58.500C39-57 36-57.500 34-59', '#8f4f26', 1.2) +
  // the young one looking out of its pocket
  area('M7-31C6-37 10-41 15-40C21-39 24-35 24-32C22-29 18-29 15-28C11-27 8-28 7-31Z', '#d99a63') +
  area(
    'M9-38C7-43 8-47 11-49C13-46 14-42 13-38.500ZM14-39C15-44 17-47 20-48C20-44 19-41 17-38.500Z',
    '#c07a43'
  ) +
  disc(15.5, -35, 1.5, '#2b1c16') +
  line('M2-24C8-19 16-21 19-28', '#8f4f26', 2) +
  // near arm, and the great hind leg
  line('M14-46C20-43 24-38 25-32', '#c07a43', 5.4) +
  area('M-14-26C-3-33 11-27 11-15C11-8 4-3-4-3C-13-5-20-15-14-26Z', '#cc864e') +
  area('M-6-7L-12 3C-13 6-10 7-8 7H16C20 7 20 2 16 1L4-1L6-8Z', '#cc864e');

/**
 * The seven stamps. wide: it lies on its side (126 x 100, or 100 x 122 standing).
 * back: its picture without the star; star: that, at [x, y, how big], and in
 * the class `cls` for how it moves; under: a flame below it, flickering; front:
 * what's in front of it; cost and its colour.
 */
const STAMPS = {
  // (a printer's slip like the famous one of 1918: the plane is upside down. The win puts it right)
  plane: {
    wide: true,
    cost: ['25', '#fff'],
    back:
      slab(0, 0, 126, 100, 'url(#airmail-sky)') +
      disc(98, 28, 9, '#fff3c4') +
      area('M8 92V80C20 73 32 77 44 82C62 74 84 76 118 84V92Z', '#8fc98a') +
      area('M8 92V86C30 80 60 88 118 87V92Z', '#6bb074'),
    drift: true,
    star: `<g transform="scale(1 -1)">${BIPLANE}</g>`,
    at: [62, 52, 0.86],
    cls: 'airmail-hovers',
  },
  whale: {
    wide: true,
    cost: ['10', '#fff'],
    back:
      slab(0, 0, 126, 100, '#d6eff0') +
      disc(26, 34, 11, '#ffd36b') +
      area('M8 92V54C24 48 36 60 52 54S82 48 96 55S112 52 118 54V92Z', '#4aa3b8'),
    star: WHALE,
    at: [66, 56, 0.74],
    cls: 'airmail-bobs',
    front:
      area('M4 96V72C16 65 28 77 42 71S70 65 84 72S110 66 124 71V96Z', '#2f86a0') +
      line('M4 72C16 65 28 77 42 71S70 65 84 72S110 66 124 71', '#a9e0e6', 1.8) +
      line('M14 82C22 78 30 85 40 81M66 83C76 79 84 86 96 81', '#6fc0cf', 1.5),
  },
  rocket: {
    cost: ['50', '#fff'],
    back:
      slab(0, 0, 100, 122, 'url(#airmail-night)') +
      line('M16 52h.01M36 58h.01M78 24h.01M84 66h.01M20 78h.01M66 94h.01M60 20h.01', '#fff', 2.4) +
      line('M28 72h.01M80 46h.01M50 22h.01M24 98h.01M74 106h.01', '#ffe9b8', 1.5) +
      area('M27 18A11 11 0 1 0 38 31A9.500 9.500 0 0 1 27 18Z', '#ffe9b8'),
    under: `<g transform="rotate(24)">${ROCKET_FLAME}</g>`,
    star: `<g transform="rotate(24)">${ROCKET}</g>`,
    at: [47, 62, 0.84],
    cls: 'airmail-hovers',
  },
  giraffe: {
    cost: ['20', '#8a4a1e'],
    back:
      slab(0, 0, 100, 122, 'url(#airmail-heat)') +
      disc(20, 22, 8.5, '#fff3c4') +
      area('M8 114V100C30 95 60 98 92 94V114Z', '#e09a42') +
      line('M80 96V72M80 82L72 74M80 80L87 73', '#8a5226', 2.6) +
      area('M62 74C62 67 70 64 77 66C82 61 92 64 94 72C90 76 66 77 62 74Z', '#7f9a3c'),
    star: giraffe(24),
    at: [36, 112, 0.84],
    cls: 'airmail-chews',
  },
  toucan: {
    cost: ['5', '#fff'],
    back:
      slab(0, 0, 100, 122, 'url(#airmail-jungle)') +
      area('M8 8H46C44 26 30 40 8 44Z', '#3f8f57') +
      line('M8 8C20 18 28 24 38 28M8 24C16 26 22 28 26 32M22 8C26 12 32 18 40 20', '#6fb87c', 1.5) +
      area('M92 114H58C60 98 74 86 92 84Z', '#2f7a4c') +
      line('M92 114C82 106 74 102 66 100M92 98C86 98 80 96 76 93', '#5fa974', 1.5),
    star: TOUCAN,
    at: [42, 86, 0.92],
    cls: 'airmail-tilts',
    front:
      line('M4 95C30 88 60 92 96 84', '#8a5a34', 6.5) +
      line('M8 92.500C32 86 60 90 92 82.500', '#b98452', 1.8) +
      area('M70 88C76 78 86 78 92 82C88 90 78 92 70 88Z', '#6fbf6a'),
  },
  boat: {
    cost: ['8', '#fff'],
    back:
      slab(0, 0, 100, 122, 'url(#airmail-sunset)') +
      disc(68, 58, 17, '#fff3c4', 17, 0.55) +
      disc(68, 58, 12, '#fff9e2') +
      area('M8 114V80C24 75 40 84 56 79S82 76 92 80V114Z', '#3f9fb0'),
    star: BOAT,
    at: [47, 86, 0.98],
    cls: 'airmail-rocks',
    front:
      area('M4 118V92C16 86 28 97 42 91S70 86 96 92V118Z', '#2f86a0') +
      line('M4 92C16 86 28 97 42 91S70 86 96 92', '#a9e0e6', 1.8) +
      line('M16 103C24 99 32 106 42 102M58 105C66 101 74 108 84 103', '#6fc0cf', 1.5),
  },
  kangaroo: {
    cost: ['30', '#fff'],
    back:
      slab(0, 0, 100, 122, '#ffe0a8') +
      disc(26, 40, 10, '#fff6d8') +
      area('M8 88C22 72 34 70 44 74C58 64 78 66 92 78V114H8Z', '#e0803f') +
      area('M8 98C30 90 64 94 92 90V114H8Z', '#c9602f') +
      line('M20 100V94M17 100L15 95M23 100L25 95M80 98V93M77 98L75 94', '#8f8a3c', 1.6),
    star: KANGAROO,
    at: [50, 102, 0.8],
    cls: 'airmail-hops',
  },
};

/**
 * A round postmark about its middle, 48 across, with its wavy lines running off to the right (to
 * 88). `o`: how strong its ink is.
 */
const postmark = (colour, o = 1) =>
  `<g style="stroke:${colour};stroke-opacity:${o};stroke-linecap:round"><circle r="23" style="stroke-width:2.200"/><circle r="13.500" style="stroke-width:1.400"/><circle r="18.200" style="stroke-width:4.600;stroke-linecap:butt;stroke-dasharray:2 1.700 3.200 1.700 1.200 1.700 2.600 1.700 3.600 4"/>` +
  `<path d="M27-14q7-6 14 0t14 0t14 0t14 0M28-5q7-6 14 0t14 0t14 0t14 0M28 4q7-6 14 0t14 0t14 0t14 0M27 13q7-6 14 0t14 0t14 0t14 0" style="stroke-width:2"/></g>` +
  `<g style="opacity:${o}" transform="scale(.5)">${PLANE_MARK.replace('fill:#fff', `fill:${colour}`)}</g>`;

/** Twine from one place to another, `w` thick: its shadow, and the twist in it. */
function twine([x0, y0], [x1, y1], w) {
  const long = Math.hypot(x1 - x0, y1 - y0);
  const [ux, uy] = [(x1 - x0) / long, (y1 - y0) / long];
  let twist = '';
  for (let d = w; d < long; d += w * 0.92) {
    const [x, y] = [x0 + ux * d, y0 + uy * d];
    twist += `M${fx(x - uy * w * 0.4 - ux * w * 0.35)} ${fx(y + ux * w * 0.4 - uy * w * 0.35)}L${fx(x + uy * w * 0.4 + ux * w * 0.35)} ${fx(y - ux * w * 0.4 + uy * w * 0.35)}`;
  }
  const way = `M${fx(x0)} ${fx(y0)}L${fx(x1)} ${fx(y1)}`;
  return (
    `<path d="${way}" transform="translate(${fx(w * 0.35)} ${fx(w * 0.5)})" style="stroke:#6b4517;stroke-opacity:.28;stroke-width:${fx(w * 1.15)}"/>` +
    `<path d="${way}" style="stroke:#c79a58;stroke-width:${fx(w)}"/>` +
    line(twist, '#8d6329', w * 0.2) +
    `<path d="${way}" transform="translate(${fx(-Math.abs(uy) * w * 0.22)} ${fx(-Math.abs(ux) * w * 0.22)})" style="stroke:#f0d29c;stroke-opacity:.75;stroke-width:${fx(w * 0.2)}"/>`
  );
}

// the bow where the twine crosses, about its knot, 100 across: loops first, then the ends, then the knot
const BOW = (() => {
  const loops =
    'M0 0C-16-30-46-34-48-16C-49-2-22 4 0 0C16-30 46-34 48-16C49-2 22 4 0 0M0 0C-10 12-18 26-34 34M0 0C10 14 14 28 30 38';
  /** All of it in one colour, `w` thick. dash: in dashes, as stroke-dasharray has it. */
  const rope = (colour, w, dash = '') =>
    `<path d="${loops}" style="stroke:${colour};stroke-width:${w};stroke-linecap:${dash ? 'butt' : 'round'}${dash ? `;stroke-dasharray:${dash}` : ''}"/>`;
  return (
    `<g transform="translate(2 4)" style="opacity:.26">${rope('#6b4517', 7.5)}</g>` +
    rope('#8d6329', 7.4) +
    rope('#d3a866', 5.6) +
    rope('#8d6329', 5.6, '1.400 5') +
    '<ellipse rx="8" ry="6.500" style="fill:#8d6329"/><ellipse rx="6.800" ry="5.300" style="fill:#dcb476"/><path d="M-3.500-4L-1 4M1.500-5L4 4" style="stroke:#8d6329;stroke-width:1.400;stroke-linecap:round"/>'
  );
})();

// a manila tag about the hole in its end, 100 long, hanging down: a rim round the hole, two red lines, and a heart
const TAG =
  '<path d="M-6-12L-17 2V84Q-17 90-11 90H11Q17 90 17 84V2L6-12Q0-17-6-12Z" transform="translate(2.500 4)" style="fill:#6b4517;fill-opacity:.26"/>' +
  '<path d="M-6-12L-17 2V84Q-17 90-11 90H11Q17 90 17 84V2L6-12Q0-17-6-12Z" style="fill:#f8e6bd"/>' +
  '<path d="M-13 4V83Q-13 86-10 86H10Q13 86 13 83V4L4.500-8Q0-11-4.500-8Z" style="stroke:#d2383f;stroke-width:1.400;stroke-opacity:.75"/>' +
  disc(0, 0, 4.6, '#d2383f') +
  disc(0, 0, 2.5, '#7a5424') +
  area(
    'M0 34C-10 27-9 16-3.500 16C-1.500 16 0 17.500 0 19.500C0 17.500 1.500 16 3.500 16C9 16 10 27 0 34Z',
    '#d2383f'
  ) +
  line('M-7 46H7M-7 55H7M-7 64H3', '#2c3d66', 1.8, 0.6);

// what's printed on the paper: this way up, handle with care, keep dry. Three marks, 24 x 28 about their middles
const CARE = [
  'M-6 9V-7M-11-2L-6-9L-1-2M6 9V-7M1-2L6-9L11-2M-11 13H11',
  'M-8-13H8L6.500-4C6 1 3 3 0 3S-6 1-6.500-4ZM0 3V12M-6 13H6M1-13L-1.500-9L2-6L0-2',
  'M0-7C-9-7-13-1-13 3C-10 1-7 1-4.500 3C-3 1 3 1 4.500 3C7 1 10 1 13 3C13-1 9-7 0-7ZM0 2V11C0 14 5 14 5 11M-8-14L-9-11M0-15V-11M8-14L9-11',
];

/**
 * Brown paper, W x H: ribbed (the stylesheet draws that), with flecks in it, and the creases of its
 * folds. M: what their sizes are parts of (the window's shorter side).
 */
function brownPaper(r, W, H, M) {
  let [dark, light] = ['', ''];
  const n = Math.round((W * H) / (M * M * 0.0042));
  for (let i = 0; i < n; i++) {
    const [x, y, a, l] = [r() * W, r() * H, r() * 360, M * between(r, 0.006, 0.02)];
    const [dx, dy] = go(0, 0, a, l);
    const d = `M${fx(x)} ${fx(y)}q${fx(dx * 0.5 + dy * 0.2)} ${fx(dy * 0.5 - dx * 0.2)} ${fx(dx)} ${fx(dy)}`;
    if (i % 3) dark += d;
    else light += d;
  }
  /** A crease between two places: light on one side of it, shade on the other. */
  const crease = (x0, y0, x1, y1) => {
    const w = M * 0.0035;
    const flat = Math.abs(x1 - x0) > Math.abs(y1 - y0);
    const d = `M${fx(x0)} ${fx(y0)}L${fx(x1)} ${fx(y1)}`;
    return (
      `<path d="${d}" style="stroke:#a5783c;stroke-opacity:.34;stroke-width:${fx(w)}"/>` +
      `<path d="${d}" transform="translate(${flat ? 0 : fx(w)} ${flat ? fx(w) : 0})" style="stroke:#fff3d8;stroke-opacity:.7;stroke-width:${fx(w)}"/>`
    );
  };
  return (
    line(dark, '#a5783c', Math.max(0.6, M * 0.0016), 0.3) +
    line(light, '#fff6e0', Math.max(0.6, M * 0.0016), 0.6) +
    crease(0, H * 0.31, W, H * 0.325) +
    crease(0, H * 0.7, W, H * 0.69) +
    crease(W * 0.42, 0, W * 0.41, H)
  );
}

/**
 * Where everything on the paper goes. x and y are parts of the window, sizes parts of its shorter
 * side (but for the two stamps that are stuck on an envelope: those go by where that one is).
 */
function mailPlan(W, H) {
  const wide = W > H * 1.15;
  // (in a window that's hardly taller than it's wide everything is smaller, or it would lie on top of
  // each other)
  const snug = wide ? 1 : Math.max(0.64, Math.min(1, H / W / 1.75));
  const M = Math.min(W, H) * snug;
  // envelopes: [front (0), another front (1) or back (2), x, y, how wide, how far it's turned]
  const envelopes = wide
    ? [
        [1, 0.93, 0.2, 0.46, 9],
        [0, 0.15, 0.2, 0.52, -8],
        [2, 0.12, 0.86, 0.5, 9],
        [0, 0.91, 0.9, 0.5, -11],
      ]
    : [
        [1, 0.99, 0.385, 0.78, 13],
        [0, 0.34, 0.115, 0.82, -7],
        [2, 0.1, 0.83, 0.76, 11],
      ];
  const card = wide ? [0.45, 0.93, 0.36, -6] : [0.88, 0.925, 0.62, -10];
  // stamps: [which, x, y, how wide, how far it's turned]
  const stamps = wide
    ? [
        ['plane', 0.168, -0.099, 0.155, -8],
        ['toucan', 0.018, -0.07, 0.12, -8],
        ['rocket', 0.545, 0.2, 0.135, 8],
        ['giraffe', 0.545, 0.79, 0.135, -4],
        ['boat', 0.95, 0.54, 0.14, 7],
        ['whale', 0.69, 0.885, 0.17, 5],
        ['kangaroo', 0.325, 0.86, 0.15, -6],
      ]
    : [
        ['plane', 0.245, -0.127, 0.25, -7],
        ['toucan', 0.01, -0.084, 0.19, -7],
        ['rocket', 0.13, 0.36, 0.2, 7],
        ['giraffe', 0.125, 0.665, 0.205, -6],
        ['boat', 0.875, 0.62, 0.2, 6],
        ['whale', 0.63, 0.895, 0.25, -5],
        ['kangaroo', 0.15 + (1 - snug) * 0.4, 0.94 - (1 - snug) * 0.12, 0.21, 4], // (clear of the seal)
      ];
  const [, ex, ey] = envelopes[1]; // (the envelope that the first two are on)
  return {
    W,
    H,
    M,
    wide,
    envelopes: envelopes.map(([kind, x, y, w, turn]) => ({ kind, x: x * W, y: y * H, w: w * M, turn })),
    card: { x: card[0] * W, y: card[1] * H, w: card[2] * M, turn: card[3] },
    stamps: stamps.map(([id, x, y, w, turn], i) => {
      // where a stamp goes, how it's turned, and k: how big its drawing comes out (some lie on
      // their side)
      const it = STAMPS[id];
      const [bw, bh] = it.wide ? [126, 100] : [100, 122];
      const k = (w * M) / bw;
      const at = i < 2 ? { x: ex * W + x * M, y: ey * H + y * M } : { x: x * W, y: y * H };
      return { id, ...at, turn, k, bw, bh };
    }),
    knot: wide ? [W * 0.545, H * 0.5] : [W * 0.27, H * 0.54],
    care: wide ? [0.4, 0.6, 0.034] : [0.6, 0.585, 0.055],
  };
}

/**
 * A stamp (one of mailPlan's): paper, picture, its star moving in the picture, what's in front of
 * that, and the price. `i`: its number, so that they don't all move at once.
 */
function stampAt({ id, x, y, turn, k, bw, bh }, i) {
  const { back, front = '', star, under, at, cls, cost, drift } = STAMPS[id];
  const edge = perforated(bw, bh);
  const [w, h] = [bw * k, bh * k];
  const [ax, ay, s] = at;
  const box = `0 0 ${bw} ${bh}`;
  const window8 = `8 8 ${bw - 16} ${bh - 16}`; // (the picture has a white edge, 8 wide)
  const all = 'style="position:absolute;inset:0;width:100%;height:100%"';
  return el(
    'airmail-stamp',
    {
      left: `${fx(x - w / 2)}px`,
      top: `${fx(y - h / 2)}px`,
      width: `${fx(w)}px`,
      height: `${fx(h)}px`,
      '--turn': deg(turn),
      '--delay': `${fx(-i * 1.7)}s`,
    },
    `<svg viewBox="${box}" ${all}>${`<path d="${edge}" transform="translate(1.600 2.600)" style="fill:#6b4517;fill-opacity:.3"/>`}${area(edge, '#fffdf6')}<svg x="8" y="8" width="${bw - 16}" height="${bh - 16}" viewBox="${window8}" style="overflow:hidden">${back}</svg></svg>` +
      `<div class="airmail-window" style="left:${fx(800 / bw)}%;top:${fx(800 / bh)}%;right:${fx(800 / bw)}%;bottom:${fx(800 / bh)}%">` +
      (drift
        ? `<div class="airmail-clouds"><svg viewBox="0 0 220 84">${[0, 110].map((dx) => area(`M${dx + 10} 26C${dx + 8} 19 ${dx + 17} 16 ${dx + 21} 20C${dx + 25} 13 ${dx + 36} 15 ${dx + 36} 22C${dx + 42} 21 ${dx + 43} 28 ${dx + 37} 28H${dx + 14}C${dx + 11} 28 ${dx + 10} 27 ${dx + 10} 26ZM${dx + 66} 60C${dx + 64} 54 ${dx + 72} 51 ${dx + 76} 55C${dx + 80} 48 ${dx + 91} 51 ${dx + 91} 57C${dx + 97} 57 ${dx + 97} 63 ${dx + 92} 63H${dx + 70}C${dx + 67} 63 ${dx + 66} 62 ${dx + 66} 60Z`, '#fff', 0.9)).join('')}</svg></div>`
        : '') +
      `<div class="airmail-star"><div class="${cls}">${under ? `<svg class="airmail-flicker" viewBox="${window8}">${put(under, ax, ay, s)}</svg>` : ''}<svg viewBox="${window8}">${put(star, ax, ay, s)}</svg></div></div>` +
      (front ? `<svg viewBox="${window8}">${front}</svg>` : '') +
      `</div><svg viewBox="${box}" ${all}>${price(cost[0], bw - 13 - cost[0].length * 9, bh - 23, 1.05, cost[1])}</svg>`
  );
}

// a pigeon from above, flying to the right, about its middle: its body with a letter under its beak, and one wing (the other is that one turned over)
const PIGEON =
  area('M-22 0L-44-9C-47-5-47 5-44 9Z', '#7f93ab') +
  line('M-41-6L-26-1M-42 0H-26M-41 6L-26 1', '#5f7590', 1.4) +
  area('M28 0C26-8 12-11-2-10C-16-9-25-4-28 0C-25 4-16 9-2 10C12 11 26 8 28 0Z', '#a9b9cb') +
  area('M27 0C25-6 18-9 10-9.500C14-5 14 5 10 9.500C18 9 25 6 27 0Z', '#5f9a94') +
  disc(27, 0, 8.4, '#7488a2', 7) +
  area('M34-2L41 0L34 2Z', '#3a3a46') +
  disc(29.5, -4.2, 1.6, '#e8743a') +
  disc(29.5, 4.2, 1.6, '#e8743a') +
  `<g transform="translate(47 0) rotate(8)">${slab(-7, -10, 15, 20, '#fffdf6', 1)}${line('M-7-10L.5 0L-7 10', '#cbb48a', 1)}${disc(1, 0, 2.6, POST_RED)}</g>`;

const PIGEON_WING =
  area('M14-6C14-22 6-44-14-54C-22-50-26-38-24-26C-22-16-18-9-12-6Z', '#b9c7d6') +
  area('M6-28C2-40-6-50-14-54C-22-50-26-38-24-26C-16-34-4-34 6-28Z', '#6b7f98') +
  line('M11-19C2-23-10-23-20-17M12.500-13C4-16-6-16-16-11', '#4a5a72', 3);

/** The pigeon with its wings beating ('airmail-bird'), or its shadow ('airmail-birdshade'), filling its place. */
const pigeon = (cls) =>
  `<div class="${cls}"><svg viewBox="-60 -60 120 120" class="airmail-wing">${PIGEON_WING}</svg><svg viewBox="-60 -60 120 120" class="airmail-wing airmail-other">${PIGEON_WING}</svg><svg viewBox="-60 -60 120 120">${PIGEON}</svg></div>`;

// the toucan flying, about its middle: the body, and a wing about its shoulder
const TOUCAN_FLYING =
  area('M-24-2L-54 6L-52 15L-22 9Z', '#20202b') +
  area('M-26 7L-44 13L-41 18L-22 11Z', '#d2383f') +
  area('M-32 3C-28-11-8-17 10-15C22-14 29-7 28 2C26 13 9 18-8 16C-21 15-31 10-32 3Z', '#262633') +
  area('M8-15C20-16 29-8 28 2C25 10 16 14 8 13C2 5 2-7 8-15Z', '#fff6d8') +
  area('M4 8C10 12 20 11 26 6C22 12 14 15 6 14C4 13 3 10 4 8Z', '#f2b632') +
  area('M26-11C40-17 58-12 62 4C52 0 40 2 27 5Z', '#ff9a2b') +
  area('M26-3C40-7 54-6 62 4C52 0 40 2 27 5Z', '#ef6a2a') +
  area('M54-7C60-4 62 0 62 4C58 2 54 1 50 .8Z', '#262633') +
  line('M27-3C38-6 48-5 56-1', '#b8471c', 1.1) +
  disc(17, -6, 5, '#48b0dc') +
  disc(17.5, -6, 2.8, '#16161f') +
  disc(18.5, -7.2, 1, '#fff');

const TOUCAN_WING =
  area('M12 4C10-16-8-40-34-52C-36-34-28-8-12 6C-4 10 8 10 12 4Z', '#2f2f3e') +
  area('M12 4C10-16-8-40-34-52C-30-36-16-10 12 4Z', '#4a4a5e') +
  line('M-31-42C-26-24-18-10-8-1M-24-44C-18-28-8-12 2-1', '#20202b', 1.4);

// the water the boat sails out on
const SWELL =
  area('M-62 26C-60 10-44 4-28 8C-12 12 0 6 14 6C32 6 50 8 62 26C40 34-40 34-62 26Z', '#2f86a0') +
  area('M-52 22C-40 14-22 16-8 20C10 24 34 20 54 24C36 31-36 31-52 22Z', '#4aa3b8') +
  line('M-60 22C-56 9-42 4-28 8C-12 12 0 6 14 6C32 6 48 8 60 22', '#c9f0f2', 2.6);

// a small letter, 24 x 16 about its middle
const NOTELET =
  slab(-12, -8, 24, 16, '#fffdf6', 1.5) +
  area('M-12-8L0 2.500L12-8Z', '#efe2c6') +
  line('M-11.500-7.500L0 2.500L11.500-7.500', '#cbb48a', 0.9) +
  area(
    'M0 4.800C-3.800 2-3.400-1.600-1.400-1.600C-.6-1.600 0-1 0-.4C0-1 .6-1.600 1.400-1.600C3.400-1.600 3.800 2 0 4.800Z',
    POST_RED
  );

/**
 * Where the star of a stamp (one of mailPlan's) is, in px: its own (0, 0), and how big it's drawn
 * (px to each of its units).
 */
function starOf({ id, x, y, turn, k, bw, bh }) {
  const [ax, ay, s] = STAMPS[id].at;
  const [dx, dy] = [(ax - bw / 2) * k, (ay - bh / 2) * k];
  const a = (turn * Math.PI) / 180;
  return {
    x: x + dx * Math.cos(a) - dy * Math.sin(a),
    y: y + dx * Math.sin(a) + dy * Math.cos(a),
    s: s * k,
  };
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
 * A <div> of a scene, as HTML (airmail.css places it absolutely). `cls`: its classes;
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
const screen = (inner, cls = 'airmail-full') =>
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
    `airmail-cluster ${cls}`,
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
/** A point `d` away from (x, y) in direction `a` (degrees, 0 is up, clockwise). */
const go = (x, y, a, d) => [x + Math.sin((a * Math.PI) / 180) * d, y - Math.cos((a * Math.PI) / 180) * d];

/** A box with the colors that shade the drawings in it. */
const painted = (w, h, inside, cls) => box(w, h, defs(MAIL_PAINT) + inside, cls);
/** A drawing made about (0, 0), turned `a` degrees, in the middle of a box `size` px across. */
const middle = (size, drawing, a = 0) =>
  painted(
    size,
    size,
    screen(`<g transform="translate(${fx(size / 2)} ${fx(size / 2)}) rotate(${a})">${drawing}</g>`)
  );
/** A picture that fills its place. */
const whole = (view, drawing) => `<svg class="airmail-fills" viewBox="${view}">${drawing}</svg>`;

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
  own(`<div class="airmail ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper =
  'repeating-linear-gradient(90deg, rgba(122, 82, 34, 0.055) 0 1px, transparent 1px 4px), linear-gradient(150deg, #f0dcb9, #e4c99d)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  {
    id: 'rocket',
    name: { en: 'Rocket stamp', es: 'Sello del cohete' },
    draw: (s) => stamp(s, 'rocket'),
    win: leap,
  },
  { id: 'envelope', name: { en: 'Airmail envelope', es: 'Sobre de correo aéreo' }, draw: (s) => envelope(s) },
  {
    id: 'parcel',
    name: { en: 'Parcel', es: 'Paquete' },
    fills: true,
    wide: true,
    draw: (w, h) => parcel(w, h),
  },
  { id: 'pigeon', name: { en: 'Carrier pigeon', es: 'Paloma mensajera' }, draw: (s) => carrierPigeon(s) },
  {
    id: 'plane',
    name: { en: 'Upside-down stamp', es: 'Sello al revés' },
    draw: (s) => stamp(s, 'plane'),
    win: leap,
  },
  { id: 'letter', name: { en: 'Sealed letter', es: 'Carta lacrada' }, draw: (s) => sealedLetter(s) },
  {
    id: 'toucan',
    name: { en: 'Toucan stamp', es: 'Sello del tucán' },
    draw: (s) => stamp(s, 'toucan'),
    win: leap,
  },
  { id: 'biplane', name: { en: 'Biplane', es: 'Biplano' }, draw: (s) => biplane(s) },
  {
    id: 'giraffe',
    name: { en: 'Giraffe stamp', es: 'Sello de la jirafa' },
    draw: (s) => stamp(s, 'giraffe'),
    win: leap,
  },
  { id: 'postcard', name: { en: 'Postcard', es: 'Tarjeta postal' }, draw: (s) => bayPostcard(s) },
  {
    id: 'stripes',
    name: { en: 'Airmail stripes', es: 'Rayas de correo aéreo' },
    fills: true,
    draw: (w, h) => stripes(w, h),
  },
  {
    id: 'whale',
    name: { en: 'Whale stamp', es: 'Sello de la ballena' },
    draw: (s) => stamp(s, 'whale'),
    win: leap,
  },
  { id: 'tag', name: { en: 'Tag', es: 'Etiqueta' }, draw: (s) => tag(s) },
  { id: 'flying-toucan', name: { en: 'Flying toucan', es: 'Tucán volando' }, draw: (s) => flyingToucan(s) },
  {
    id: 'kangaroo',
    name: { en: 'Kangaroo stamp', es: 'Sello del canguro' },
    draw: (s) => stamp(s, 'kangaroo'),
    win: leap,
  },
  { id: 'seal', name: { en: 'Wax seal', es: 'Sello de lacre' }, draw: (s) => waxSeal(s) },
  {
    id: 'boat',
    name: { en: 'Sailboat stamp', es: 'Sello del velero' },
    draw: (s) => stamp(s, 'boat'),
    win: leap,
  },
  { id: 'postmark', name: { en: 'Postmark', es: 'Matasellos' }, draw: (s) => mark(s), win: thump },
  { id: 'rocket-up', name: { en: 'Rocket', es: 'Cohete' }, draw: (s) => rocketFlying(s) },
  { id: 'bow', name: { en: 'Bow of twine', es: 'Lazo de cordel' }, draw: (s) => bow(s) },
  { id: 'note', name: { en: 'Love letter', es: 'Carta de amor' }, draw: (s) => note(s) },
];
