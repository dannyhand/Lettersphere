/*! Noir, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A black-and-white film, from the window of an office late at night: a street
// lamp in the rain, a hound in a long coat waiting under an umbrella, a few
// windows lit, steam from a grating, neon signs, and the light of passing cars
// sliding along a blind. It's all SVG, moved by CSS.
//
// To use it in a project of your own, copy this file and noir.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="noir.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, waiting } from './noir.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = waiting(220); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, waiting, oldCar, cupSign, hotelSign,
// streetLamp, blind, puddle, steamingGrate, city, manWaiting.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(25), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="noir noir-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Noir: a black-and-white film, from the window of an office late at night: a
 * street lamp in the rain, a hound in a long coat waiting under an umbrella, a
 * few windows lit, steam from a grating, and neon signs. Nearly all of it is pure black,
 * which saves battery on OLED screens.
 */
function drawScene(r, W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const gy = H * (wide ? 0.86 : 0.905); // where the pavement begins
  const [lx, ly] = wide ? [W * 0.605, H * 0.315] : [W * 0.77, H * 0.505]; // the lamp
  let h = defs(
    lin('noir-cone', [
      [0, '#d9f6ff', 0.42],
      [0.5, '#9fe6f2', 0.13],
      [1, '#7fdbe8', 0.05],
    ]) +
      lin(
        'noir-blind',
        [
          [0, '#c9f3fb', 0],
          [0.45, '#c9f3fb', 0.75],
          [0.6, '#c9f3fb', 0.75],
          [1, '#c9f3fb', 0],
        ],
        [0, 0, 1, 0]
      ) +
      rad('noir-pool', [
        [0, '#c9f3fb', 0.4],
        [1, '#7fdbe8', 0],
      ]) +
      lin(
        'noir-edge',
        [
          [0, '#8fe3ef', 0],
          [1, '#8fe3ef', 0.95],
        ],
        [0, 0, 1, 0]
      )
  );
  // the city: the edges of buildings, and the few windows still lit
  let edges = '';
  let unlit = '';
  let masts = '';
  let tanks = '';
  let sign = null; // the roof the hotel's sign stands on, over the letters: [x, y]
  let first = null; // the roof of the house on the left, where the café is
  const lit = ['', '', ''];
  const all = []; // every window, for the win: [x, y]
  const g = M * 0.028; // a window's size, about
  for (let x = -M * 0.02; x < W + 10;) {
    const w = M * between(r, 0.12, 0.22);
    const top = gy - M * between(r, 0.42, wide ? 0.62 : 0.78);
    first ??= top;
    const step = r() < 0.4 ? w * 0.22 : 0; // some are stepped at the top
    edges += `M${fx(x)} ${fx(gy)}V${fx(top + step)}${step ? `H${fx(x + step)}V${fx(top)}H${fx(x + w - step)}V${fx(top + step)}` : ''}H${fx(x + w)}V${fx(gy)}`;
    const roof = r();
    if (wide && !sign && x + w / 2 > W * 0.79) sign = [x + w / 2, top];
    else if (roof < 0.5) masts += `M${fx(x + w * 0.5)} ${fx(top)}v${fx(-M * 0.06)}`;
    else if (roof < 0.85) tanks += put(WATER_TANK, x + w * 0.5, top, M * 0.0021);
    for (let wx = x + g * 0.9; wx < x + w - g; wx += g * 1.3) {
      for (let wy = top + step + g; wy < gy - g * 2; wy += g * 1.7) {
        const k = r();
        const pane = `M${fx(wx)} ${fx(wy)}h${fx(g * 0.62)}v${fx(g * 0.9)}h${fx(-g * 0.62)}Z`;
        if (k < 0.075)
          lit[Math.floor(k * 40)] +=
            `<path d="${pane}" style="fill:${k < 0.055 ? '#ffd54f' : '#9fe9f3'};fill-opacity:${fx(between(r, 0.6, 0.95))}"/>`;
        else if (k < 0.3) unlit += pane;
        if (k < 0.4) all.push([wx, wy]);
      }
    }
    x += w + M * between(r, -0.005, 0.02);
  }
  const roofs = gy - M * 0.95;
  h += strip(
    W,
    H,
    `${tanks}<path d="${masts}" style="stroke:#5f7378;stroke-opacity:.55"/><path d="${edges}" style="fill:#050607;stroke:#5f7378;stroke-opacity:.55;stroke-width:1"/><path d="${unlit}" style="fill:#12181a"/>${lit[0]}`,
    roofs,
    gy + 2
  );
  layout.noir = { all, g, gy, lamp: [lx, ly] };
  // two thirds of the lit windows go off and come on again
  for (const [i, l] of lit.slice(1).entries())
    h += band(
      W,
      H,
      'noir-pulse noir-lamps',
      { '--o': 1, '--rs': 1, '--d': `${i ? 23 : 16}s`, '--delay': `${-i * 7 - 4}s` },
      l,
      roofs,
      gy + 2
    );
  // the hotel's sign, on its roof (there's only room for it on a wide screen)
  if (wide && sign) {
    const [sw, sh] = [M * 0.24, M * 0.1];
    const x = Math.min(sign[0] - sw / 2, W - sw - M * 0.05);
    const y = Math.max(sign[1] - sh * 1.1, H * 0.19);
    h += strip(
      W,
      H,
      `<path d="${[0.1, 0.37, 0.63, 0.9].map((k) => `M${fx(x + sw * k)} ${fx(y + sh * 0.3)}V${fx(sign[1])}`).join('')}M${fx(x + sw * 0.1)} ${fx(sign[1])}L${fx(x + sw * 0.37)} ${fx(y + sh * 0.6)}M${fx(x + sw * 0.9)} ${fx(sign[1])}L${fx(x + sw * 0.63)} ${fx(y + sh * 0.6)}" style="stroke:#3b4a4e;stroke-width:1.500"/>`,
      y,
      sign[1] + 2
    );
    h += sprite('noir-neon', x, y, sw, sh * 0.72, '-8 -7 90 28', neon(HOTEL, '#ffb02e', 1.7), {
      '--delay': '-6s',
    });
  }
  // (a win's lit windows and cars go in here, behind the street and the hound waiting)
  h += '<div class="noir-full noir-city"></div>';
  // the lamp's light, and the rain, which only shows where the light is
  const lb = gy + (H - gy) * 0.45;
  const spread = M * (wide ? 0.27 : 0.3);
  const cone = [lb - ly, M * 0.022]; // how high the cone of light is, and half its width at the top
  h += stays(
    screen(
      `<path d="M${fx(lx - cone[1])} ${fx(ly)}H${fx(lx + cone[1])}L${fx(lx + spread)} ${fx(lb)}H${fx(lx - spread)}Z" style="fill:url(#noir-cone)"/><ellipse cx="${fx(lx)}" cy="${fx(lb)}" rx="${fx(spread * 1.05)}" ry="${fx(M * 0.05)}" style="fill:url(#noir-pool)"/>`
    )
  );
  const edge = fx((1 - cone[1] / spread) * 50);
  h += el(
    'noir-cone',
    {
      left: `${fx(lx - spread)}px`,
      top: `${fx(ly)}px`,
      width: `${fx(spread * 2)}px`,
      height: `${fx(cone[0])}px`,
      'clip-path': `polygon(${edge}% 0, ${fx(100 - edge)}% 0, 100% 100%, 0 100%)`,
    },
    rainSheet(
      r,
      spread * 2,
      cone[0],
      M * 0.045,
      420,
      'stroke:#e6fbff;stroke-opacity:.6;stroke-width:1.1',
      0.55
    )
  );
  h += `<div class="noir-full noir-clip">${rainSheet(r, W, H, M * 0.055, 2600, 'stroke:#9fb6bb;stroke-opacity:.2;stroke-width:1', 0.8)}</div>`;
  // the wet street: the lamp's long streak in it, and two sets of glints taking turns
  let street = `<path d="M0 ${fx(gy)}H${fx(W)}" style="stroke:#6f8a90;stroke-opacity:.6;stroke-width:1.2"/><path d="M0 ${fx(gy + M * 0.022)}H${fx(W)}" style="stroke:#6f8a90;stroke-opacity:.25;stroke-width:1"/>`;
  street += `<ellipse cx="${fx(lx)}" cy="${fx(lb + M * 0.03)}" rx="${fx(M * 0.045)}" ry="${fx(M * 0.1)}" style="fill:url(#noir-pool)"/>`;
  const glints = ['', ''];
  for (let i = 0; i < 40; i++) {
    const y = gy + (H - gy) * between(r, 0.3, 1);
    const close = i < 22; // (under the lamp)
    const x = close ? lx + between(r, -1, 1) * spread * 0.7 : r() * W;
    const wd = M * between(r, 0.03, close ? 0.16 : 0.07);
    glints[i % 2] +=
      `<path d="M${fx(x - wd / 2)} ${fx(y)}h${fx(wd)}" style="stroke:${close ? '#c9f3fb' : pick(r, ['#ffd54f', '#4dd0e1', '#ffd54f'])};stroke-opacity:${fx(close ? between(r, 0.3, 0.7) : between(r, 0.2, 0.45))};stroke-width:${fx(between(r, 1, 2.2))};stroke-linecap:round"/>`;
  }
  // the lamp's post, beside its light, with the arm reaching over
  const pw = M * 0.012;
  const post = lx + M * 0.13;
  const arm = -1;
  street += `<path d="M${fx(post)} ${fx(gy + M * 0.02)}L${fx(post)} ${fx(ly - M * 0.02)}Q${fx(post)} ${fx(ly - M * 0.09)} ${fx(post + arm * M * 0.06)} ${fx(ly - M * 0.085)}Q${fx(lx)} ${fx(ly - M * 0.08)} ${fx(lx)} ${fx(ly - M * 0.03)}" style="fill:none;stroke:#3b4a4e;stroke-width:${fx(pw * 1.3)};stroke-linecap:round"/><path d="M${fx(post + arm * pw * 0.65)} ${fx(gy + M * 0.02)}V${fx(ly)}" style="stroke:#a9ecf6;stroke-opacity:.55;stroke-width:1.1"/><path d="M${fx(post - pw * 2.5)} ${fx(gy + M * 0.03)}h${fx(pw * 5)}l${fx(-pw)} ${fx(-M * 0.05)}h${fx(-pw * 3)}Z" style="fill:#20292b;stroke:#5f7378;stroke-opacity:.5"/>`;
  street += `<path d="M${fx(lx - M * 0.035)} ${fx(ly)}Q${fx(lx - M * 0.03)} ${fx(ly - M * 0.036)} ${fx(lx)} ${fx(ly - M * 0.036)}T${fx(lx + M * 0.035)} ${fx(ly)}Z" style="fill:#46575b"/><ellipse cx="${fx(lx)}" cy="${fx(ly + 1)}" rx="${fx(M * 0.028)}" ry="${fx(M * 0.011)}" style="fill:#f4feff"/>`;
  // a grating in the pavement, with steam coming out of it
  const [sx, sy] = [W * (wide ? 0.2 : 0.15), gy + (H - gy) * 0.36];
  let bars = '';
  for (let i = 0; i < 9; i++)
    bars += `M${fx(sx + M * (i * 0.012 - 0.048))} ${fx(sy - M * 0.008)}l${fx(M * (i - 4) * 0.001)} ${fx(M * 0.018)}`;
  street += `<path d="M${fx(sx - M * 0.056)} ${fx(sy - M * 0.01)}H${fx(sx + M * 0.056)}L${fx(sx + M * 0.064)} ${fx(sy + M * 0.012)}H${fx(sx - M * 0.064)}Z" style="fill:#0c1011;stroke:#5f7378;stroke-opacity:.6;stroke-width:1"/><path d="${bars}" style="stroke:#5f7378;stroke-opacity:.6;stroke-width:1.300"/>`;
  // the hound waiting, his picture upside down in the wet, and his shadow, long and away from the lamp
  const fs = (M * (wide ? 0.3 : 0.34)) / 200;
  const mx = W * (wide ? 0.487 : 0.4);
  const my = gy + (H - gy) * 0.3;
  street +=
    `<path d="M${fx(mx - 14 * fs)} ${fx(my)}L${fx(mx - M * 0.36)} ${fx(H)}H${fx(mx - M * 0.2)}L${fx(mx + 16 * fs)} ${fx(my)}Z" style="fill:#000;fill-opacity:.8"/>` +
    `<g style="opacity:.3">${put(WAITING, mx, my + 2, fs, -fs * 0.5)}</g>${put(WAITING, mx, my, fs)}`;
  h += strip(W, H, street, Math.min(ly - M * 0.12, my - 235 * fs));
  for (let k = 0; k < 2; k++) h += band(W, H, 'noir-shimmer', { '--delay': `${-k * 1.7}s` }, glints[k], gy);
  for (let i = 0; i < 3; i++) {
    const s = M * 0.15;
    h += el('noir-steam', {
      left: `${fx(sx - s / 2)}px`,
      top: `${fx(sy - s * 0.75)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--dx': `${fx(M * between(r, 0.04, 0.13))}px`,
      '--up': `${fx(-M * between(r, 0.26, 0.36))}px`,
      '--delay': `${fx(-i * 2.6)}s`,
      '--rs': fx(0.3 + i * 0.3),
    });
  }
  // rings where drops land in the wet
  for (let i = 0; i < 8; i++) {
    const s = M * between(r, 0.045, 0.08);
    const near = i < 4;
    h += el('noir-plip', {
      left: `${fx((near ? lx + between(r, -0.9, 0.9) * spread : W * r()) - s / 2)}px`,
      top: `${fx(gy + (H - gy) * between(r, 0.35, 0.95) - s * 0.15)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s * 0.3)}px`,
      '--o': near ? 0.9 : 0.45,
      '--delay': `${fx(-i * 0.31)}s`,
    });
  }
  // the café's neon sign, which flickers now and then
  const [nx, ns] = [W * (wide ? 0.06 : 0.13), M * 0.19];
  const ny = Math.max(H * (wide ? 0.5 : 0.56), first + M * 0.14); // (on the house, not over its roof)
  h += sprite('noir-neon', nx - ns / 2, ny - ns * 0.58, ns, ns, '-32 -41 64 74', neon(CUP, '#4dd0e1', 1.9), {
    '--delay': '0s',
  });
  // the blind at the top of the window: light slides along its slats as cars go by
  const [drop, gap] = [H * (wide ? 0.17 : 0.2), M * 0.046];
  const [blind, light] = slattedBlind(W, drop, gap);
  h += strip(W, H, blind, 0, drop + 2);
  const pass = M * 0.9;
  h += sprite(
    'noir-blinds',
    -pass,
    0,
    pass,
    drop,
    `0 0 ${fx(pass)} ${fx(drop)}`,
    `<path d="${light}" style="fill:url(#noir-blind)"/>`,
    { '--dx': `${fx(W + pass)}px` }
  );
  // and its cord
  const cord = M * 0.17;
  h += rocker(
    wide ? W - M * 0.035 : W * 0.945,
    drop - gap * 0.2,
    [M * 0.02, 0, M * 0.02, cord],
    `<path d="M0 0V${fx(cord * 0.8)}" style="stroke:#55686d;stroke-width:1.200"/><path d="M0 ${fx(cord * 0.78)}L${fx(M * 0.011)} ${fx(cord * 0.98)}H${fx(-M * 0.011)}Z" style="fill:#8fa6ab"/>`,
    { turn: 3, secs: 3.4 }
  );
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. Cars go by, their
 * lamps sweeping over the wet street, and every window in the city lights up
 * behind them.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.noir-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 1.6);
  const layer = document.createElement('div');
  layer.className = 'noir-win';
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
  layer.innerHTML = own(
    drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight),
    scene.dataset.n
  );
  scene.querySelector('.noir-city').append(layer);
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

/** Win: cars go by, their lamps sweeping over the wet street, and every window in the city lights up behind them. */
function drawWin(r, W, H) {
  const M = Math.min(W, H);
  const { all, g, gy, lamp } = layout.noir;
  let h = litShapes(
    all.map(([x, y]) => [
      [
        [x, y],
        [x + g * 0.62, y],
        [x + g * 0.62, y + g * 0.9],
        [x, y + g * 0.9],
      ],
      x / W,
      r() < 0.75 ? '#ffd54f' : '#9fe9f3',
    ]),
    W,
    H,
    { secs: 2, o: 0.95, dur: 1.5 }
  );
  const S = M * 0.9;
  h += el('noir-flare noir-coolflare', {
    left: `${fx(lamp[0] - S / 2)}px`,
    top: `${fx(lamp[1] - S / 2)}px`,
    width: `${fx(S)}px`,
    height: `${fx(S)}px`,
  });
  // the cars: one each way, their light ahead of them, and their picture in the wet
  const k = (M * 0.78) / 220;
  const beam = 200;
  const box = [-8, 0, 228 + beam, 112];
  const light = `<defs>${lin(
    'noir-beam',
    [
      [0, '#f4fbff', 0.7],
      [0.2, '#dcf2fa', 0.26],
      [1, '#cfeaf4', 0],
    ],
    [0, 0, 1, 0]
  )}${rad('noir-lamp', [
    [0, '#ffffff', 1],
    [0.3, '#f6fbff', 0.6],
    [1, '#dcf2fa', 0],
  ])}</defs><path d="M198 38L${206 + beam} 12V76L198 45Z" style="fill:url(#noir-beam)"/><path d="M190 74H${200 + beam}L${180 + beam} 92L200 82Z" style="fill:url(#noir-beam);fill-opacity:.45"/>`;
  // (in the wet: only its outline and wheels)
  const wet =
    '<path d="M4 85C3 95 7 101 18 104C32 108 46 111 60 113H155C177 113 198 110 207 103C213 98 214 91 213 85Z" style="fill:#0c1011"/><path d="M146 83C147 100 157 108 173 108C190 108 200 98 201 83M18 83C19 99 28 106 42 106C57 106 67 98 69 83" style="stroke:#2c383b;stroke-width:1.300"/><path d="M30.500 83a13 13 0 1 0 26 0a13 13 0 1 0-26 0M161 83a13 13 0 1 0 26 0a13 13 0 1 0-26 0" style="fill:#050606;stroke:#3a484b;stroke-width:2"/><circle cx="196" cy="100" r="5" style="fill:#6f8388"/>';
  const car = `${wet}${light}${OLD_CAR}<circle cx="196" cy="41" r="20" style="fill:url(#noir-lamp)"/>`;
  for (const [way, d, t] of [
    [1, 2.3, 0.1],
    [-1, 2.3, 1.3],
  ]) {
    const w = box[2] * k;
    h += sprite(
      'noir-drive',
      way > 0 ? -w : W,
      gy - 72 * k + M * 0.012,
      w,
      box[3] * k,
      box.join(' '),
      way > 0 ? car : `<g transform="translate(${212 + beam} 0) scale(-1 1)">${car}</g>`,
      { '--dx': `${fx(way * (W + w))}px`, '--d': `${d}s`, '--t': `${t}s` }
    );
  }
  return h;
}

// ---------------- one thing at a time ----------------

/** A hound in a detective's coat, waiting under an umbrella, `size` px tall, rain falling round him. */
export const waiting = (size) => inTheRain(size, WAITING);

/** A car of the forties, its lamps lit, driving, in a box of `w` x `h` px. */
export function oldCar(w, h) {
  const k = Math.min(w / 300, h / 110);
  const [cw, ch] = [220 * k, 74 * k];
  const [x, y] = [(w - cw) * 0.36, (h - ch) * 0.62];
  return box(
    w,
    h,
    defs(
      lin(
        'noir-beam',
        [
          [0, '#f4fbff', 0.7],
          [0.2, '#dcf2fa', 0.26],
          [1, '#cfeaf4', 0],
        ],
        [0, 0, 1, 0]
      ) +
        rad('noir-lamp', [
          [0, '#ffffff', 1],
          [0.3, '#f6fbff', 0.6],
          [1, '#dcf2fa', 0],
        ])
    ) +
      screen(`<path d="M0 ${fx(y + ch)}H${w}" style="stroke:#5f7378;stroke-opacity:.7;stroke-width:1.2"/>`) +
      sprite(
        'noir-jolt',
        x,
        y,
        cw,
        ch,
        '0 0 220 74',
        `<path d="M198 38L420 12V76L198 45Z" style="fill:url(#noir-beam)"/>${OLD_CAR}<circle cx="196" cy="41" r="20" style="fill:url(#noir-lamp)"/>`
      ),
    'noir-cut'
  );
}

/** A neon sign on its own, `size` px across: a cup of coffee, with a flicker now and then. colour: any '#rrggbb'. */
export const cupSign = (size, colour = '#4dd0e1') =>
  box(
    size,
    size,
    sprite('noir-neon', 0, 0, size, size, '-40 -47 82 82', neon(CUP, colour, 1.9), { '--delay': '-5s' })
  );

/** A neon sign that says HOTEL, `size` px across. */
export const hotelSign = (size, colour = '#ffb02e') =>
  box(
    size,
    size,
    sprite('noir-neon', 0, 0, size, size, '-8 -38 90 90', neon(HOTEL, colour, 1.7), { '--delay': '0s' })
  );

/** A street lamp in the rain, which only shows in its light, `size` px across. */
export function streetLamp(size) {
  const [x, y, foot] = [size * 0.42, size * 0.24, size * 0.9];
  const spread = size * 0.34;
  const top = size * 0.028;
  const post = size * 0.62;
  const edge = fx((1 - top / spread) * 50);
  return box(
    size,
    size,
    defs(
      lin('noir-cone', [
        [0, '#d9f6ff', 0.5],
        [0.5, '#9fe6f2', 0.17],
        [1, '#7fdbe8', 0.06],
      ]) +
        rad('noir-pool', [
          [0, '#c9f3fb', 0.5],
          [1, '#7fdbe8', 0],
        ])
    ) +
      screen(
        `<path d="M${fx(x - top)} ${fx(y)}H${fx(x + top)}L${fx(x + spread)} ${fx(foot)}H${fx(x - spread)}Z" style="fill:url(#noir-cone)"/><ellipse cx="${fx(x)}" cy="${fx(foot)}" rx="${fx(spread * 1.05)}" ry="${fx(size * 0.055)}" style="fill:url(#noir-pool)"/>`
      ) +
      el(
        'noir-cone',
        {
          left: `${fx(x - spread)}px`,
          top: `${fx(y)}px`,
          width: `${fx(spread * 2)}px`,
          height: `${fx(foot - y)}px`,
          'clip-path': `polygon(${edge}% 0, ${fx(100 - edge)}% 0, 100% 100%, 0 100%)`,
        },
        rainSheet(
          seeded(6),
          spread * 2,
          foot - y,
          size * 0.055,
          130,
          'stroke:#e6fbff;stroke-opacity:.7;stroke-width:1',
          0.5
        )
      ) +
      screen(
        `<path d="M${fx(post)} ${fx(foot)}V${fx(y - size * 0.02)}Q${fx(post)} ${fx(y - size * 0.13)} ${fx(post - size * 0.1)} ${fx(y - size * 0.13)}Q${fx(x)} ${fx(y - size * 0.13)} ${fx(x)} ${fx(y - size * 0.04)}" style="fill:none;stroke:#46575b;stroke-width:${fx(size * 0.024)};stroke-linecap:round"/><path d="M${fx(post - size * 0.035)} ${fx(foot)}h${fx(size * 0.07)}l${fx(-size * 0.014)} ${fx(-size * 0.07)}h${fx(-size * 0.042)}Z" style="fill:#2a3538"/>` +
          `<path d="M${fx(x - size * 0.055)} ${fx(y)}Q${fx(x - size * 0.045)} ${fx(y - size * 0.055)} ${fx(x)} ${fx(y - size * 0.055)}T${fx(x + size * 0.055)} ${fx(y)}Z" style="fill:#5c7075"/><ellipse cx="${fx(x)}" cy="${fx(y + 1)}" rx="${fx(size * 0.044)}" ry="${fx(size * 0.016)}" style="fill:#f4feff"/>`
      )
  );
}

/** A half-raised blind, with the light of cars sliding along its slats, filling a box of `w` x `h` px. */
export function blind(w, h) {
  const [drop, gap] = [h * 0.76, Math.min(w, h) * 0.1];
  const [slats, light] = slattedBlind(w, drop, gap);
  const pass = w * 0.8;
  return box(
    w,
    h,
    defs(
      lin(
        'noir-blind',
        [
          [0, '#c9f3fb', 0],
          [0.45, '#c9f3fb', 0.8],
          [0.6, '#c9f3fb', 0.8],
          [1, '#c9f3fb', 0],
        ],
        [0, 0, 1, 0]
      )
    ) +
      el('noir-full', { background: 'linear-gradient(#0d1214, #1a2426)' }) +
      screen(slats) +
      sprite(
        'noir-blinds noir-often',
        -pass,
        0,
        pass,
        drop,
        `0 0 ${fx(pass)} ${fx(drop)}`,
        `<path d="${light}" style="fill:url(#noir-blind)"/>`,
        { '--dx': `${fx(w + pass)}px` }
      ) +
      rocker(
        w * 0.9,
        drop - gap * 0.2,
        [gap * 0.4, 0, gap * 0.4, h * 0.22],
        `<path d="M0 0V${fx(h * 0.14)}" style="stroke:#7b9197;stroke-width:1.3"/><path d="M0 ${fx(h * 0.13)}L${fx(gap * 0.22)} ${fx(h * 0.19)}H${fx(-gap * 0.22)}Z" style="fill:#a9c0c5"/>`,
        { turn: 4, secs: 3 }
      ),
    'noir-cut'
  );
}

/** Rain landing in a puddle, filling a box of `w` x `h` px. */
export function puddle(w, h, seed = 4) {
  const r = seeded(seed);
  const m = Math.min(w, h);
  let glints = '';
  for (let i = 0; i < 60; i++) glints += `M${fx(r() * w)} ${fx(r() * h)}h${fx(m * between(r, 0.05, 0.3))}`;
  let out = '';
  const n = Math.round((11 * w) / m);
  for (let i = 0; i < n; i++) {
    const s = m * between(r, 0.2, 0.42);
    out += el('noir-plip', {
      left: `${fx(w * ((i * 0.618) % 1) - s / 2)}px`,
      top: `${fx(h * r() - s * 0.16)}px`,
      width: `${fx(s)}px`,
      height: `${fx(s * 0.32)}px`,
      '--o': fx(between(r, 0.5, 1)),
      '--delay': `${fx((-2.5 * i) / n)}s`,
    });
  }
  return box(
    w,
    h,
    el('noir-full', { background: 'radial-gradient(ellipse at 60% 40%, #2b4247, #0a0f11 70%)' }) +
      screen(
        `<path d="${glints}" style="stroke:#8fd3df;stroke-opacity:.2;stroke-width:1.5;stroke-linecap:round"/>`
      ) +
      out,
    'noir-cut'
  );
}

/** Steam from a grating in the street, `size` px across. */
export function steamingGrate(size) {
  const [x, y] = [size / 2, size * 0.86];
  let bars = '';
  for (let i = 0; i < 9; i++)
    bars += `M${fx(x + size * (i - 4) * 0.055)} ${fx(y - size * 0.035)}l${fx(size * (i - 4) * 0.006)} ${fx(size * 0.075)}`;
  let out = screen(
    `<path d="M${fx(x - size * 0.26)} ${fx(y - size * 0.045)}H${fx(x + size * 0.26)}L${fx(x + size * 0.3)} ${fx(y + size * 0.05)}H${fx(x - size * 0.3)}Z" style="fill:#0c1011;stroke:#8fa6ab;stroke-opacity:.8;stroke-width:1.4"/><path d="${bars}" style="stroke:#8fa6ab;stroke-opacity:.8;stroke-width:2.2"/>`
  );
  for (let i = 0; i < 6; i++)
    out += el('noir-steam noir-thick', {
      left: `${fx(x - size * (0.36 - (i % 3) * 0.08))}px`,
      top: `${fx(y - size * 0.42)}px`,
      width: `${fx(size * 0.56)}px`,
      height: `${fx(size * 0.56)}px`,
      '--dx': `${fx(size * [0.12, -0.08, 0.18, 0, -0.12, 0.06][i])}px`,
      '--up': `${fx(-size * 0.52)}px`,
      '--delay': `${fx(-i * 1.3)}s`,
      '--rs': fx(i / 6),
    });
  return box(size, size, out, 'noir-cut');
}

/** A city by night, a few windows lit, filling a box of `w` x `h` px. Another `seed` builds another. */
export function city(w, h, seed = 5) {
  const r = seeded(seed);
  const m = Math.min(w, h);
  const g = m * 0.05;
  let edges = '';
  let tops = '';
  const lit = ['', ''];
  let unlit = '';
  for (let x = -m * 0.04; x < w;) {
    const wide = m * between(r, 0.24, 0.42);
    const top = h * 1.02 - m * between(r, 0.45, 0.86);
    edges += `M${fx(x)} ${h + 2}V${fx(top)}H${fx(x + wide)}V${h + 2}`;
    if (r() < 0.5) tops += put(WATER_TANK, x + wide / 2, top, m * 0.0034);
    for (let wx = x + g * 0.9; wx < x + wide - g; wx += g * 1.3)
      for (let wy = top + g; wy < h; wy += g * 1.7) {
        const k = r();
        const pane = `<path d="M${fx(wx)} ${fx(wy)}h${fx(g * 0.62)}v${fx(g * 0.9)}h${fx(-g * 0.62)}Z" style="fill:${k < 0.24 ? (k % 0.05 < 0.036 ? '#ffd54f' : '#9fe9f3') : '#161d1f'}"/>`;
        if (k < 0.24) lit[k < 0.12 ? 0 : 1] += pane;
        else if (k < 0.5) unlit += pane;
      }
    x += wide + m * 0.012;
  }
  return box(
    w,
    h,
    screen(
      `${tops}<path d="${edges}" style="fill:#06090a;stroke:#5f7378;stroke-opacity:.7;stroke-width:1"/>${unlit}${lit[0]}`
    ) +
      el('noir-full noir-night', {}, screen(lit[1])) +
      `<div class="noir-full noir-clip">${rainSheet(r, w, h, m * 0.09, 1300, 'stroke:#9fb6bb;stroke-opacity:.25;stroke-width:1', 0.8)}</div>`,
    'noir-cut'
  );
}

// ---------------- how they're drawn ----------------

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

// A coffee cup with steam, as the line of a neon sign, about (0, 0) and 50 across.
const CUP =
  'M-18 -6H14V8Q14 20 2 20H-6Q-18 20 -18 8ZM14 -2Q26 -3 24 6T13 12M-24 27H20M-10 -14Q-14 -20 -9 -25T-8 -35M3 -14Q-1 -20 4 -25T5 -35';

// A long coat, a hat and an umbrella for somebody 222 tall on (0, 0), the light coming from their right:
// the legs and the coat; its collar; the hat; the umbrella's stick, and the rest of it; and the arm that
// holds it, with the light down the front of them all.
const LONG_COAT =
  '<path d="M-17 0C-17-4-13-7-7-7H-3V0ZM2 0V-7H9C14-7 20-4 21 0Z" style="fill:#0b0d0e"/><path d="M-14-5L-15-42H16L13-5H4L1-36L-4-5Z" style="fill:#090b0c"/><path d="M-17-88C-20-70-27-52-29-37Q-14-31 0-34Q14-31 28-38C26-53 20-70 17-88Z" style="fill:#0f1314"/>' +
  '<path d="M-21-127C-17-135-9-138 0-138C9-138 17-135 21-127C24-114 20-99 17-88H-17C-21-99-25-114-21-127Z" style="fill:#101415"/><path d="M2-88C3-70 4-52 3-34" style="fill:none;stroke:#2c383b;stroke-width:1.400"/><path d="M-17.500-92H17.500L17-85H-17Z" style="fill:#1d2527"/>' +
  '<path d="M-3-93.500h7v10h-7z" style="fill:none;stroke:#6f8a90;stroke-width:1.300"/><path d="M-18-124C-25-112-28-104-27-95L-19-80" style="fill:none;stroke:#14191a;stroke-width:10.500"/><path d="M-22-122C-29-111-32-103-31-95" style="fill:none;stroke:#46575b;stroke-width:1"/><path d="M-8-138L-7-152H8L9-138Z" style="fill:#0b0d0e"/>';

const COLLAR = '<path d="M-15-132L-11-151L-1-140L10-150L15-131L4-134Z" style="fill:#161c1d"/>';

const FEDORA =
  '<path d="M-20-160C-10-166 12-167 23-159C24-156 20-155 16-155.500C4-158-8-158-17-155C-22-155-22-158-20-160Z" style="fill:#121718"/><path d="M-11-160C-13-173-7-179-1-175C5-180 13-175 12-160C4-163-4-163-11-160Z" style="fill:#121718"/>' +
  '<path d="M-11.500-162C-4-165 5-165 12-162V-158.500C4-161.500-4-161.500-11-158.500Z" style="fill:#33424580"/>';

const STICK =
  '<path d="M14-222V-104C14-97 23-97 23-104" style="fill:none;stroke:#5f7378;stroke-width:2.400"/>';

const UMBRELLA =
  '<path d="M-48-172Q-43-218 14-221Q71-218 76-172Q66-181 55-172Q45-182 34.500-172Q24-182 14-172Q4-182-6.500-172Q-17-182-27-172Q-38-181-48-172Z" style="fill:#0b0e0f"/><path d="M14-221Q-20-206-27-172M14-221Q0-200-6.500-172M14-221Q28-200 34.500-172M14-221Q48-206 55-172" style="fill:none;stroke:#2b373a;stroke-width:1.300"/>' +
  '<path d="M-48-172Q-43-218 14-221" style="fill:none;stroke:#3d4c50;stroke-width:1.400"/><path d="M14-221Q71-218 76-172" style="fill:none;stroke:url(#noir-edge);stroke-width:3.200"/><path d="M76-172Q66-181 55-172Q45-182 34.500-172" style="fill:none;stroke:#8fe3ef;stroke-opacity:.6;stroke-width:1.500"/>';

const HOLDING =
  '<path d="M18-124C27-116 31-108 28-101L15-106" style="fill:none;stroke:#171d1f;stroke-width:10.500"/><circle cx="14.500" cy="-107" r="5" style="fill:#2a3538"/>' +
  '<path d="M22.500-126C31-117 36-108 32-98L24-97.500M17-86C20-70 26-53 28-38Q21-34.500 14-34M15.500-32L13-7M17-5.500Q20-3.500 21 0" style="fill:none;stroke:#bff3fb;stroke-width:2.100"/>';

/** Somebody in all of that. behind: what's behind the coat (a tail, say); front: the head, the collar, the hat and the stick, in the order they cover each other; light: where the lamp shines on them. */
function underUmbrella({ behind = '', front, light }) {
  return `<g style="stroke-linejoin:round;stroke-linecap:round">${behind}${LONG_COAT}${front}${UMBRELLA}${HOLDING}${light}</g>`;
}

// A detective, a hound with a long muzzle and hanging ears, waiting in the rain.
const WAITING = underUmbrella({
  behind:
    '<path d="M-22-46C-38-44-49-54-46-72" style="fill:none;stroke:#3d4c50;stroke-width:6.600"/><path d="M-22-46C-38-44-49-54-46-72" style="fill:none;stroke:#101415;stroke-width:4.600"/>',
  front:
    STICK +
    COLLAR +
    '<path d="M-9-160C-11-149-8-140 0-137C7-135 13-137 19-140.5C27-140 35-143 37-149.5C38-155 34.500-158.500 29-158L13-162Z" style="fill:#35464d"/><path d="M37-149.500C35-143 27-140 19-140.500C13-137 7-135 0-137C8-139 14-144 21-146.500C27-147 33-146.500 37-149.500Z" style="fill:#1f2a2d"/>' +
    '<path d="M30.500-158.300C35-159.500 39.300-156.500 39-152.500C36.500-150.500 32-152 30.500-155Z" style="fill:#07090a"/><path d="M-5-161C-14-159-18-146-15-133C-13-127-6-128-4.500-135C-3-143 0-152 2-160Z" style="fill:#1a2224;stroke:#46575b;stroke-width:1"/><circle cx="13" cy="-155" r="1.300" style="fill:#dff9ff"/>' +
    FEDORA,
  light:
    '<path d="M12-160C13-173 8-178 3-177M25-158.600L31-159C36-160 40-156.500 39.300-152C38-146 35-142 28-140.700" style="fill:none;stroke:#bff3fb;stroke-width:1.700"/>',
});

// A car of the forties from the side, going right, 220 x 72 from (0, 0), its lamps lit.
const OLD_CAR =
  '<g style="stroke-linejoin:round;stroke-linecap:round"><path d="M4 57C3 47 7 41 18 38C32 34 46 31 60 29C70 13 86 6 110 6C131 6 144 13 155 28C177 29 198 32 207 39C213 44 214 51 213 57Z" style="fill:#0c1011"/><path d="M67 29C75 17 87 12 104 11.500V29ZM109 11.500C126 12 138 18 147 29H109Z" style="fill:#25363a"/>' +
  '<path d="M118 29C118 22 121 19 125 19C129 19 131 22 131 25L134 29ZM118 18.500Q125 15 133 18.500L131 20.500H119Z" style="fill:#070909"/><path d="M60 29H155M106.500 11V52M66 52C62 44 62 36 66 30M150 52C153 44 153 36 151 29" style="fill:none;stroke:#33434780;stroke-width:1"/>' +
  '<path d="M98 37h7M114 37h7" style="stroke:#9fc5cc;stroke-width:1.500"/><path d="M146 59C147 42 157 34 173 34C190 34 200 44 201 59Z" style="fill:#121819"/><path d="M18 59C19 43 28 36 42 36C57 36 67 44 69 59Z" style="fill:#121819"/><path d="M66 54.500H149V59H66Z" style="fill:#1c2527"/>' +
  '<path d="M66 54.500H149" style="stroke:#6f8a90;stroke-width:1"/><path d="M156 31C176 31.500 196 34 205 40" style="fill:none;stroke:#7d989e;stroke-width:1.200"/><path d="M60 29C70 13 86 6 110 6C131 6 144 13 155 28" style="fill:none;stroke:#a9ecf6;stroke-width:1.500"/>' +
  '<path d="M4 53C3 46 8 41 18 38C32 34 46 31 60 29" style="fill:none;stroke:#7d989e;stroke-width:1.200"/><path d="M146 59C147 42 157 34 173 34C190 34 200 44 201 59M18 59C19 43 28 36 42 36C57 36 67 44 69 59" style="fill:none;stroke:#8fb5bc;stroke-width:1.300"/>' +
  '<path d="M205 50C211 50 218 50 218 53S212 57 206 57M2 51H-3V56H4" style="fill:none;stroke:#b9ced2;stroke-width:2"/><path d="M206 41V49M209 42.500V49" style="stroke:#8fb5bc;stroke-width:1"/><circle cx="43.500" cy="59" r="13" style="fill:#050606;stroke:#46575b;stroke-width:1"/>' +
  '<circle cx="43.500" cy="59" r="8" style="fill:none;stroke:#a9bcc0;stroke-width:2.200"/><circle cx="43.500" cy="59" r="3" style="fill:#6f8a90"/><circle cx="174" cy="59" r="13" style="fill:#050606;stroke:#46575b;stroke-width:1"/><circle cx="174" cy="59" r="8" style="fill:none;stroke:#a9bcc0;stroke-width:2.200"/>' +
  '<circle cx="174" cy="59" r="3" style="fill:#6f8a90"/><circle cx="196" cy="41" r="5" style="fill:#fffbe6;stroke:#b9ced2;stroke-width:1.200"/><path d="M5 45h5v5h-6z" style="fill:#e2574c"/></g>';

// A water tank on a roof, 24 x 43, standing on (0, 0).
const WATER_TANK =
  '<path d="M-9 0L-7-16M9 0L7-16M0 0V-16M-8-7H8" style="stroke:#5f7378;stroke-opacity:.7;stroke-width:1"/><path d="M-10-16H10V-34H-10ZM-12-34L0-43L12-34Z" style="fill:#07090a;stroke:#5f7378;stroke-opacity:.7;stroke-width:1"/><path d="M-10-28H10M-10-22H10" style="stroke:#5f7378;stroke-opacity:.4;stroke-width:1"/>';

// The word HOTEL, 74 x 14, as the line of a neon sign.
const HOTEL =
  'M0 0V14M9 0V14M0 7H9M20.500 0A4.500 4.500 0 0 1 25 4.500V9.500A4.500 4.500 0 0 1 16 9.500V4.500A4.500 4.500 0 0 1 20.500 0ZM32 0H42M37 0V14M58 0H49V14H58M49 7H56M65 0V14H74';

/** A neon sign that follows the line `d`: the glass tube, white-hot, and its glow in `colour`. w: the tube's width. */
const neon = (d, colour, w) =>
  [
    [colour, 0.16, w * 4.7],
    [colour, 0.4, w * 2.6],
    [mix(colour, '#ffffff', 0.8), 1, w],
  ]
    .map(
      ([c, o, k]) =>
        `<path d="${d}" style="fill:none;stroke:${c};stroke-opacity:${o};stroke-width:${fx(k)};stroke-linecap:round;stroke-linejoin:round"/>`
    )
    .join('');

/** A half-raised blind across a window w wide, hanging h down, its slats `gap` apart: [the blind, only the light on its slats]. */
function slattedBlind(w, h, gap) {
  let slats = '';
  let light = '';
  for (let y = gap * 0.2; y < h - gap * 0.6; y += gap) {
    slats += `M-5 ${fx(y)}H${fx(w + 5)}V${fx(y + gap * 0.52)}H-5Z`;
    light += `M-5 ${fx(y + gap * 0.42)}H${fx(w + 5)}v${fx(gap * 0.1)}H-5Z`;
  }
  const rail = h - gap * 0.35;
  const cords = [0.17, 0.5, 0.83].map((k) => `M${fx(w * k)} 0V${fx(h)}`).join('');
  return [
    `<path d="${slats}" style="fill:#0a0d0e"/><path d="${light}" style="fill:#4a5b5f;fill-opacity:.55"/><path d="${cords}" style="stroke:#1d2628;stroke-width:${fx(gap * 0.07)}"/>` +
      `<path d="M-5 ${fx(rail)}H${fx(w + 5)}V${fx(h)}H-5Z" style="fill:#161c1e"/><path d="M-5 ${fx(h - gap * 0.05)}H${fx(w + 5)}" style="stroke:#6f8a90;stroke-opacity:.7;stroke-width:${fx(gap * 0.06)}"/>`,
    light + `M-5 ${fx(rail)}H${fx(w + 5)}V${fx(h)}H-5Z`,
  ];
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
/**
 * A <div> of a scene, as HTML (noir.css places it absolutely). `cls`: its classes;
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
const screen = (inner, cls = 'noir-full') => `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;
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
/**
 * A colour gradient for <defs>, from (x1, y1) to (x2, y2) in parts of the
 * shape: straight down it, unless told otherwise. stops: [offset 0-1, colour,
 * opacity (1 if left out)] each.
 */
const lin = (id, stops, [x1, y1, x2, y2] = [0, 0, 0, 1]) =>
  `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${gradientStops(stops)}</linearGradient>`;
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
/** An SVG in the scene's own pixels, but only its part from `top` down to `bottom`: the phone needn't keep a picture of the rest. */
const strip = (W, H, inner, top, bottom = H) => {
  const y = Math.max(0, Math.floor(top));
  const h = Math.ceil(bottom) - y;
  return `<svg style="position:absolute;left:0;top:${y}px;width:100%;height:${h}px" viewBox="0 ${y} ${fx(W)} ${h}" preserveAspectRatio="none">${inner}</svg>`;
};
/**
 * A still part of a scene (one element, such as `strip` and `screen` give), in a layer of its own from the
 * start: for the first one after a place where a win puts its pieces. Otherwise it shares a layer with what's under it, until those pieces
 * come between them: then it gets a new one, and a phone may show a frame before it has painted that, with
 * the part gone.
 */
const stays = (part) =>
  part.replace(
    /^<(\w+)(?: class="([^"]*)")?/,
    (_, tag, cls) => `<${tag} class="${cls ? `${cls} ` : ''}noir-stays"`
  );
/** A part of the scene that moves or fades: an SVG in the scene's own pixels, no bigger than from `top` down to `bottom`. */
function band(W, H, cls, vars, inner, top, bottom = H) {
  const y = Math.max(0, Math.floor(top));
  const h = Math.ceil(bottom) - y;
  return sprite(cls, 0, y, W, h, `0 ${y} ${fx(W)} ${h}`, inner, vars);
}
/**
 * A picture that rocks about its foot (noir-sway): `inner` is drawn about (0, 0),
 * the foot, which goes at (x, y); `box` is how far the drawing reaches from
 * there: [left, up, right, down] in px. `turn`: how many degrees it rocks.
 * `secs`: how long one swing takes; `delay`: how many seconds into it this one
 * is.
 */
function rocker(x, y, box, inner, { turn = 1.2, secs = 7, delay = 0 } = {}) {
  const [l, u, rt, d] = box;
  const w = l + rt;
  const h = u + d;
  return sprite('noir-sway', x - l, y - u, w, h, `${fx(-l)} ${fx(-u)} ${fx(w)} ${fx(h)}`, inner, {
    'transform-origin': `${fx(l)}px ${fx(u)}px`,
    '--turn': deg(turn),
    '--d': `${fx(secs)}s`,
    '--delay': `${fx(-delay)}s`,
  });
}
/**
 * As litWave, for shapes that aren't boxes. Each is [its corners ([x, y] in
 * px), f (0..1, how far along the wave it lights), its colour]. (Boxes cut to
 * shape with clip-path came up at full strength in Safari's engine, however
 * faint their layer was.) Shapes that are wholly outside the window (W x H)
 * are left out: to the browser, a layer with nothing but those isn't one, and it
 * then looks at all the others again in every frame of the win.
 */
function litShapes(shapes, W, H, { secs = 2, o = 0.5, dur = 1.3 } = {}) {
  const STEPS = 30;
  const steps = new Map(); // step -> { d: colour -> path, box: [left, top, right, bottom] }
  for (const [pts, f, colour] of shapes) {
    const [xs, ys] = [0, 1].map((i) => pts.map((at) => at[i]));
    if (Math.max(...xs) <= 0 || Math.min(...xs) >= W || Math.max(...ys) <= 0 || Math.min(...ys) >= H)
      continue;
    const step = Math.round(Math.min(Math.max(f, 0), 1) * STEPS);
    if (!steps.has(step)) steps.set(step, { d: {}, box: [Infinity, Infinity, -Infinity, -Infinity] });
    const { d, box } = steps.get(step);
    d[colour] = `${d[colour] || ''}M${pts.map(([x, y]) => `${fx(x)} ${fx(y)}`).join('L')}Z`;
    for (const [x, y] of pts) {
      box[0] = Math.min(box[0], x);
      box[1] = Math.min(box[1], y);
      box[2] = Math.max(box[2], x);
      box[3] = Math.max(box[3], y);
    }
  }
  let h = '';
  for (const [step, { d, box }] of steps) {
    const [x, y, w, tall] = [box[0], box[1], box[2] - box[0], box[3] - box[1]];
    h += sprite(
      'noir-lit',
      x,
      y,
      w,
      tall,
      [x, y, w, tall].map(fx).join(' '),
      Object.entries(d)
        .map(([colour, path]) => `<path d="${path}" style="fill:${colour}"/>`)
        .join(''),
      { '--t': `${fx(0.25 + (step / STEPS) * secs)}s`, '--o': o, '--dur': `${dur}s` }
    );
  }
  return h;
}
/**
 * A sheet of falling rain, w x h, that repeats as it falls: streaks `long`
 * high, one for every `every` square px, in one path. It's one tile taller than the
 * place it fills, and falls by exactly that tile. (`--dots`: as it's larger than the window, a phone gets
 * it a little less sharp. It falls too fast for anyone to see that.)
 */
function rainSheet(r, w, h, long, every, style, secs) {
  const tile = 220;
  const n = Math.round((w * tile) / every);
  const drops = Array.from({ length: n }, () => [r() * w, r() * tile, long * between(r, 0.7, 1.2)]);
  let d = '';
  for (let y = 0; y < h + tile * 2; y += tile)
    for (const [x, dy, l] of drops) if (y + dy < h + tile) d += `M${fx(x)} ${fx(y + dy)}v${fx(l)}`;
  return `<div class="noir-rain" style="top:${-tile}px;width:${fx(w)}px;height:${fx(h + tile)}px;--fall:${tile}px;--d:${secs}s;--dots:1.5"><svg viewBox="0 0 ${fx(w)} ${fx(h + tile)}"><path d="${d}" style="fill:none;stroke-linecap:round;${style}"/></svg></div>`;
}

/** Somebody (`who`: a drawing) with rain falling round them, `size` px tall. */
function inTheRain(size, who) {
  return box(
    size,
    size,
    defs(
      lin(
        'noir-edge',
        [
          [0, '#8fe3ef', 0],
          [1, '#8fe3ef', 0.95],
        ],
        [0, 0, 1, 0]
      )
    ) +
      `<div class="noir-full noir-clip">${rainSheet(seeded(4), size, size, size * 0.07, 900, 'stroke:#9fb6bb;stroke-opacity:.32;stroke-width:1', 0.7)}</div>` +
      sprite('', 0, 0, size, size, '-115 -227 244 244', who),
    'noir-cut'
  );
}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="noir ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- extras ----------------
// (These aren't in the scene, and nothing above needs them. To do without them, delete this part, the
// one at the end of noir.css, and their lines in the list of items below.)

/** The man who waited there before, `size` px tall, rain falling round him. */
export const manWaiting = (size) => inTheRain(size, MAN);

// How he's drawn: in the same coat.
const MAN = underUmbrella({
  front:
    '<path d="M-6-150C-7-160 0-164 6-161C10-159 10.500-155 13-151.500L10.500-150C11-146 9-143 5-143C-1-143-5-145-6-150Z" style="fill:#3a4d52"/>' +
    COLLAR +
    FEDORA +
    STICK,
  light:
    '<path d="M12-160C13-173 8-178 3-177M17-160C24-160 25-155 18-155.500M10-150L15-131" style="fill:none;stroke:#bff3fb;stroke-width:1.700"/>',
});

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#0b0e10, #151c1e)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'hound', name: { en: 'Hound detective', es: 'Sabueso detective' }, draw: (s) => waiting(s) },
  { id: 'cup', name: { en: 'Neon coffee cup', es: 'Taza de neón' }, draw: (s) => cupSign(s) },
  { id: 'car', name: { en: 'Old car', es: 'Coche antiguo' }, fills: true, draw: (w, h) => oldCar(w, h) },
  { id: 'lamp', name: { en: 'Street lamp', es: 'Farola' }, draw: (s) => streetLamp(s) },
  { id: 'steam', name: { en: 'Steaming grate', es: 'Rejilla con vapor' }, draw: (s) => steamingGrate(s) },
  {
    id: 'city',
    name: { en: 'City at night', es: 'Ciudad de noche' },
    fills: true,
    draw: (w, h) => city(w, h),
  },
  { id: 'hotel', name: { en: 'Neon hotel sign', es: 'Letrero de neón' }, draw: (s) => hotelSign(s) },
  {
    id: 'blind',
    name: { en: 'Light through a blind', es: 'Luz en la persiana' },
    fills: true,
    draw: (w, h) => blind(w, h),
  },
  {
    id: 'puddle',
    name: { en: 'Rain on a puddle', es: 'Lluvia en un charco' },
    fills: true,
    draw: (w, h) => puddle(w, h),
  },
  {
    id: 'waiting',
    name: { en: 'Waiting in the rain', es: 'Esperando en la lluvia' },
    draw: (s) => manWaiting(s),
  },
];
