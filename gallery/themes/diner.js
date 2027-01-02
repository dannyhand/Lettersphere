/*! Diner, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A booth's view of a roadside diner at sundown. A jukebox fills the
// foreground, its record turning and bubbles climbing its tubes. Animals sit on
// the stools with their milkshakes, the bear behind the counter tosses a
// pancake, pies go round in their case, neon hums on the window, and old cars
// pass the drive-in across the road.
//
// To use it in a project of your own, copy this file and diner.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="diner.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, jukeboxOf } from './diner.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = jukeboxOf(320); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, jukeboxOf, throwRecords, record, pancakeBear,
// tossMore, counterGuest, turnRound, milkshake, pieCase, coffeeMachine,
// shakeMixer, neonLight, driveInSign, sundownRoad, counterLamp, counterThings.
//
// (Where a style has `--dots` in it, that does nothing by itself. It tells js/slim.js, in Lettersphere's
// repo, what it can make smaller for a phone with little memory.)

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(110), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="diner diner-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/**
 * Diner: a roadside diner as the sun goes down: a bear frying pancakes behind the counter, guests with
 * their backs to us, the drive-in through the window, and the jukebox playing in front.
 */
function drawScene(r, W, H) {
  const p = dinerPlan(W, H);
  layout.diner = p;
  const { M, wide, cx, cy, q, pane, sill, back, top, edge, seat, foot, s } = p;
  /** Closer together, for what's left of the jukebox in a wide window: a list of things, each with where it is across at `i`. */
  const closer = (list, i) =>
    list.map((thing) => thing.map((v, j) => (wide && j === i && v < 0.65 ? v * p.g : v)));
  // what stands along the wall: [what, where across, how big]
  p.goods = wide
    ? [
        ['case', 0.09],
        ['cups4', 0.175],
        ['brewer', 0.245],
        ['mixer', 0.46],
        ['cups3', 0.5],
        ['case', 0.585],
        ['brewer', 0.93],
      ]
    : W > H * 0.62
      ? [
          ['case', 0.1],
          ['cups4', 0.2],
          ['brewer', 0.3],
          ['mixer', 0.66],
          ['cups3', 0.72],
          ['case', 0.86],
        ]
      : [
          ['case', 0.12],
          ['cups3', 0.3],
          ['mixer', 0.68],
          ['brewer', 0.86],
        ];
  p.goods = closer(p.goods, 1);
  let h = defs(DINER_PAINT);

  // ---- outside
  const { h: view1, hz, tall } = outside(r, p);
  const [fx0, fy0, fw] = farScreen(p, hz, tall);
  const fh = fw * 0.52;
  p.far = [fx0, fy0 - fh * 1.32, fw, fh];
  // the drive-in: the screen on its legs, and a few cars in front of it
  let there = area(
    `M${fx(fx0 - fw * 0.42)} ${fx(fy0)}V${fx(fy0 - fh)}h${fx(fw * 0.05)}V${fx(fy0)}ZM${fx(fx0 + fw * 0.37)} ${fx(fy0)}V${fx(fy0 - fh)}h${fx(fw * 0.05)}V${fx(fy0)}Z`,
    '#2a1c3d'
  );
  there +=
    block(fx0 - fw * 0.53, fy0 - fh * 1.36, fw * 1.06, fh * 1.08, '#2a1c3d', 2) +
    block(fx0 - fw / 2, fy0 - fh * 1.32, fw, fh, '#b9c6e6');
  const signK = (tall * 0.62) / 180;
  const signAt = [wide ? W * 0.52 : W > H * 0.62 ? W * 0.67 : fx0 + fw * 0.53 + 78 * signK, hz + tall * 0.05];
  there += put(DRIVE_SIGN, ...signAt, signK);
  // the road, right outside
  const road = hz + tall * 0.1;
  there += block(0, road, W, sill - road + 6, '#2b2143') + block(0, road, W, 1.6, '#c98a86', 0, 0.5);
  let dashes = '';
  for (let x = 0; x < W; x += M * 0.09)
    dashes += `M${fx(x)} ${fx(road + (sill - road) * 0.42)}h${fx(M * 0.045)}`;
  there += line(dashes, '#ffd27a', Math.max(1.2, tall * 0.012), 0.7);
  h += strip(W, H, view1 + there, pane - 4, sill + 8);
  // the film's light on the screen, and on the ground before it
  h += el('diner-filmflick', {
    left: `${fx(fx0 - fw / 2)}px`,
    top: `${fx(fy0 - fh * 1.32)}px`,
    width: `${fx(fw)}px`,
    height: `${fx(fh)}px`,
    background: 'linear-gradient(120deg,#fff,#dfe8ff 60%,#fff)',
  });
  h += sprite(
    '',
    fx0 - fw / 2,
    fy0 - fh * 1.32,
    fw,
    fh,
    '0 0 100 52',
    `<g>${oval(70, 18, 9, '#8797c4') + area('M0 40Q24 28 50 40T100 36V52H0Z', '#6d7cab')}</g><g transform="translate(34 30) rotate(34)">${area('M0-14Q7-6 5 6H-5Q-7-6 0-14ZM-5 1L-10 9L-4 7ZM5 1L10 9L4 7Z', '#46527c')}</g>`
  );
  h += bulbsRun(...signAt, signK);
  // now and then a car comes by
  const ck = (tall * 0.2) / 47;
  for (const [body, dark, roof, y, secs, late, back1] of [
    ['#5fb7ae', '#2f7a78', '#f6ead2', 0.36, 19, 3, 0],
    ['#e6804f', '#a34a2e', '#fff3dc', 0.86, 23, 14, 1],
  ]) {
    const w = 190 * ck;
    h += sprite(
      'diner-drives',
      back1 ? -w : W,
      road + (sill - road) * y - 50 * ck,
      w,
      56 * ck,
      '-125 -50 190 56',
      `${area('M-62-20L-125-34V-2Z', 'url(#diner-headlight)')}${roadCar(body, dark, roof)}`,
      {
        '--dx': `${fx((W + w) * (back1 ? 1 : -1))}px`,
        '--flip': back1 ? -1 : 1,
        '--d': `${secs}s`,
        '--delay': `${-late}s`,
      }
    );
  }

  // ---- the wall and what stands there
  const { h: wall, k } = dinerWall(p);
  h += stays(strip(W, H, wall, 0, top + 4));
  for (const [what, x, z = 1] of p.goods) {
    const [gx, gk] = [x * W, k * z];
    if (what === 'case') {
      h += piesGoRound(gx, back + 2, gk);
    } else if (what === 'mixer')
      h += sprite(
        'diner-shakes',
        gx - 22 * gk,
        back + 2 - 68 * gk,
        24 * gk,
        64 * gk,
        '-22 -68 24 64',
        MIXER_CUP
      );
    else if (what === 'brewer')
      for (let i = 0; i < 2; i++)
        h += sprite(
          'diner-steam',
          gx - 14 * gk,
          back - 142 * gk,
          28 * gk,
          44 * gk,
          '-14 -44 28 44',
          line('M-3 0Q-9-10-3-20T-3-40', '#eaf7f5', 3.4, 0.6),
          { '--delay': `${fx(-i * 2.4)}s` }
        );
  }
  // neon on the glass
  const signs = wide
    ? [
        ['cup', 0.145, 0.34],
        ['shake', 0.61, 0.36],
      ]
    : [['cup', 0.8, 0.36]];
  for (const [name, x, y] of signs) {
    const ns = (tall * (wide ? 0.34 : 0.4)) / 60;
    const [nx, ny] = [x * W, pane + tall * y];
    h += neonSign(name, nx, ny, ns, 7 + x * 5, -x * 9);
  }

  // ---- the bear and his pancake
  p.chef = [W * (wide ? 0.332 * p.g : 0.49), top - 12.5 * s];
  const { chef } = p;
  h += bearCooks(chef, s);

  // ---- the counter, the floor and the stools
  let near = dinerCounter(p);
  const spots = wide
    ? [
        ...[0.055, 0.15, 0.245, 0.425, 0.52].slice(0, p.guests).map((x) => x * p.g),
        ...(p.beyond ? [0.868] : []),
      ]
    : W > H * 0.62
      ? [0.08, 0.24, 0.39, 0.66, 0.81, 0.95]
      : [0.115, 0.32, 0.725, 0.925];
  const who = wide
    ? ['fox', 'rabbit', 'mouse', 'cat', 'raccoon']
    : W > H * 0.62
      ? ['mouse', 'fox', 'rabbit', 'cat', 'raccoon', 'mouse']
      : ['fox', 'rabbit', 'cat', 'raccoon'];
  const ck2 = s * 0.115;
  const on = top + (edge - top) * 0.62;
  const things = wide
    ? [
        [0.102, SHAKE('#f7a9bd')],
        [0.198, NAPKINS],
        [0.292, bottleOf('#d3323f', '#8f1f2e')],
        [0.306, bottleOf('#f0b93f', '#b97f1e')],
        [0.472, SHAKE('#f3dfb4')],
        [0.008, SHAKE('#8a5a3c')],
        [0.63, NAPKINS],
      ]
    : [
        [0.222, SHAKE('#f7a9bd')],
        [0.4, bottleOf('#d3323f', '#8f1f2e')],
        [0.44, bottleOf('#f0b93f', '#b97f1e')],
        [0.572, NAPKINS],
        [0.786, SHAKE('#f3dfb4')],
        [0.985, SHAKE('#8a5a3c')],
        [0.02, NAPKINS],
      ];
  for (const [x, art] of closer(things, 0)) near += put(art, x * W, on, ck2);
  for (const x of spots) near += stool(x * W, seat, foot + (H - foot) * 0.06, s);
  h += stays(strip(W, H, near, top - 86 * ck2, H));
  spots.forEach((x, i) => {
    h += sitter(who[i], x * W, seat - s * 1.6, s, i, !wide && x > 0.85);
  });
  // lamps over the counter
  const lk = (M * (wide ? 0.075 : 0.112)) / 46;
  // (where each lamp hangs)
  p.lamps = (wide ? [0.045, 0.245, 0.445, 0.645] : [0.09, 0.5, 0.95]).map((x) => [
    x * W,
    pane * (wide ? 1.42 : 1.5),
  ]);
  p.lamps.forEach(([x, y], i) => {
    // (one lamp)
    h += lampSways(x, y, lk, i);
  });

  // ---- the jukebox (its win starts behind it)
  h += '<div class="diner-behind diner-full"></div>';
  h += jukeboxPlays(r, p);
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The jukebox bursts
 * into light and throws out its records in a whirl of notes, everybody spins
 * round on their stool, and the bear's pancakes fly.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.diner-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 2.2);
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
  // The win's pieces come in lots, as some go behind things in the scene. These
  // are the places of the first ones; what's left goes on top of it all.
  const places = ['.diner-behind'];
  const layers = drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight).map((lot, i) => {
    // (one lot, in a layer of its own at its place)
    const layer = document.createElement('div');
    layer.className = 'diner-win';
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

/** The win: the jukebox throws out its records in a whirl of light and notes, and the bear his pancakes. (The stools spin in the stylesheet.) */
function drawWin(r, W, H) {
  const p = layout.diner;
  if (!p) return '';
  const { M, wide, cx, cy, q, chef, s } = p;
  // ---- behind it: a fan of beams that sways, and notes
  const far = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy));
  let beams = '';
  for (let i = 0; i < 7; i++) {
    // (from the left over the top to the right: what's lower is behind the jukebox)
    const [a, b] = [-0.27, 0.27].map((c) => ((i - 3 + c) / 12) * Math.PI * 2 - Math.PI / 2);
    beams += area(
      `M0 0L${fx(Math.cos(a) * 100)} ${fx(Math.sin(a) * 100)}L${fx(Math.cos(b) * 100)} ${fx(Math.sin(b) * 100)}Z`,
      `url(#diner-jray${i % 3})`
    );
  }
  const long = far * 0.76; // (what turns costs the more to draw the bigger it is)
  let back = sprite('diner-beams', cx - long, cy - long, long * 2, long, '-100 -100 200 100', beams, {
    '--dots': 1.2,
  });
  for (let i = 0; i < 12; i++) {
    const a = ((i + between(r, 0.1, 0.9)) / 12 - 0.5) * (wide ? 2.6 : 2);
    const size = M * between(r, 0.055, 0.1);
    back += sprite(
      'diner-notefly',
      cx + Math.sin(a) * q * 1.1 - size / 2,
      cy - Math.cos(a) * q * 1.1 - size / 2,
      size,
      size,
      '-16 -18 32 32',
      area(NOTES[i % 2], PARTY[i % PARTY.length]),
      {
        '--dx': `${fx(Math.sin(a) * between(r, 0.3, 0.75) * M)}px`,
        '--dy': `${fx(-between(r, 0.32, 0.72) * H)}px`,
        '--a': deg(between(r, -28, 28)),
        '--d': `${fx(between(r, 1.7, 2.3))}s`,
        '--t': `${fx(0.15 + (i % 8) * 0.2)}s`,
      }
    );
  }
  // ---- in front: light runs through the tubes, records fly out all round, and pancakes come down
  const R = q * 1.32;
  const [bx, by, bh] = [cx - R, cy - R, H - cy + R];
  let h = sprite(
    'diner-blink',
    bx,
    by,
    R * 2,
    bh,
    [bx, by, R * 2, bh].map(fx).join(' '),
    hoop(cx, cy, q * TUBE[0], q * TUBE[1], H + 20, '#fffbe8'),
    { '--dots': 1.5 }
  );
  const n = 9;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + between(r, -0.14, 0.14);
    const size = M * between(r, 0.24, 0.36);
    const out = far * between(r, 0.92, 1.12);
    h += sprite(
      'diner-flies',
      cx - size / 2,
      cy - size / 2,
      size,
      size,
      '-100 -100 200 200',
      RECORD(PARTY[i % 5]) + SHEEN,
      {
        '--dx': `${fx(Math.cos(a) * out)}px`,
        '--dy': `${fx(Math.sin(a) * out * 0.92)}px`,
        '--a': deg(between(r, -38, 38)),
        '--flat': fx(between(r, 0.36, 0.72)),
        '--spin': deg(between(r, 500, 900) * (i % 2 ? 1 : -1)),
        '--d': `${fx(between(r, 1.5, 2))}s`,
        '--t': `${fx(0.1 + ((i * 5) % n) * 0.2)}s`,
        '--dots': 3.5, // (it grows to nearly twice its size)
      }
    );
  }
  for (let i = 0; i < 6; i++) {
    const size = s * 10;
    h += sprite(
      'diner-tossed',
      chef[0] + 13 * s - size / 2,
      chef[1] - 11 * s,
      size,
      size * 0.34,
      '-5 -1.500 10 3.400',
      PANCAKE,
      {
        '--dx': `${fx(M * [-0.3, 0.16, -0.12, 0.3, 0.04, -0.42][i])}px`,
        '--up': `${fx(-(chef[1] - 6 * s - H * 0.03) * [0.92, 0.75, 1, 0.8, 0.95, 0.7][i])}px`,
        '--down': `${fx(H * 0.62)}px`,
        '--turn': deg([-620, 540, -460, 700, 520, -560][i]),
        '--t': `${fx(0.2 + i * 0.22)}s`,
      }
    );
  }
  return [back, h];
}

// ---------------- one thing at a time ----------------

/** The top of the jukebox, `size` px across, its record turning. (`throwRecords` has it throw a few.) */
export function jukeboxOf(size) {
  const q = size * 0.36;
  return painted(
    size,
    size,
    jukeboxPlays(seeded(3), { cx: size / 2, cy: size * 0.51, q, H: size }),
    'diner-cut'
  );
}

/** Records fly out of the jukebox, with notes: place is the element it was put in. */
export function throwRecords(place) {
  const spot = place.querySelector('.diner');
  if (!spot) return;
  const size = spot.clientWidth;
  const r = anyhow();
  const q = size * 0.36;
  const [cx, cy] = [size / 2, size * 0.51];
  let h = sprite(
    'diner-blink',
    cx - q * 1.32,
    cy - q * 1.32,
    q * 2.64,
    size,
    `${fx(cx - q * 1.32)} ${fx(cy - q * 1.32)} ${fx(q * 2.64)} ${fx(size)}`,
    hoop(cx, cy, q * TUBE[0], q * TUBE[1], size + 20, '#fffbe8'),
    { '--dots': 1.5 }
  );
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + between(r, -0.3, 0.3);
    const s = size * between(r, 0.3, 0.42);
    h += sprite(
      'diner-flies',
      cx - s / 2,
      cy - s / 2,
      s,
      s,
      '-100 -100 200 200',
      RECORD(PARTY[i % 5]) + SHEEN,
      {
        '--dx': `${fx(Math.cos(a) * size)}px`,
        '--dy': `${fx(Math.sin(a) * size)}px`,
        '--a': deg(between(r, -38, 38)),
        '--flat': fx(between(r, 0.4, 0.72)),
        '--spin': deg(between(r, 500, 900) * (i % 2 ? 1 : -1)),
        '--d': '1.7s',
        '--t': `${fx(0.1 + i * 0.3)}s`,
        '--dots': 3.5,
      }
    );
  }
  for (let i = 0; i < 9; i++) {
    const s = size * between(r, 0.1, 0.17);
    h += sprite(
      'diner-notefly',
      cx - s / 2 + between(r, -0.3, 0.3) * size,
      cy - s / 2,
      s,
      s,
      '-16 -18 32 32',
      area(NOTES[i % 2], PARTY[i % PARTY.length]),
      {
        '--dx': `${fx(between(r, -0.3, 0.3) * size)}px`,
        '--dy': `${fx(-between(r, 0.35, 0.6) * size)}px`,
        '--a': deg(between(r, -28, 28)),
        '--d': '1.9s',
        '--t': `${fx(0.1 + i * 0.2)}s`,
      }
    );
  }
  party(place, h);
}

/** A record, `size` px across, turning. label: the colour of the middle. */
export const record = (size, label = CHERRY) =>
  painted(
    size,
    size,
    sprite(
      'diner-record',
      size * 0.04,
      size * 0.04,
      size * 0.92,
      size * 0.92,
      '-100 -100 200 200',
      RECORD(label),
      { '--dots': 2.6 }
    ) +
      sprite('', size * 0.04, size * 0.04, size * 0.92, size * 0.92, '-100 -100 200 200', SHEEN, {
        '--dots': 2,
      })
  );

/** The bear with his pan, `size` px across, tossing a pancake again and again. (`tossMore` has him toss a lot.) */
export function pancakeBear(size) {
  const s = size / 38;
  return painted(
    size,
    size,
    bearCooks([size * 0.34, size * 0.58], s) + screen(counterTop(size, size * 0.58 + 13 * s, s)),
    'diner-cut'
  );
}

/** Pancakes fly out of the bear's pan: place is the element he was put in. */
export function tossMore(place) {
  const size = place.querySelector('.diner')?.clientWidth;
  if (!size) return;
  let h = '';
  for (let i = 0; i < 7; i++) {
    const w = (size / 38) * 10;
    h += sprite(
      'diner-tossed',
      size * 0.34 + (size / 38) * 15 - w / 2,
      size * 0.45,
      w,
      w * 0.34,
      '-5 -1.500 10 3.400',
      PANCAKE,
      {
        '--dx': `${fx(size * [-0.6, 0.3, -0.3, 0.4, 0.1, -0.7, 0.2][i])}px`,
        '--up': `${fx(-size * [0.4, 0.32, 0.44, 0.36, 0.42, 0.3, 0.38][i])}px`,
        '--down': `${fx(size * 0.7)}px`,
        '--turn': deg([-620, 540, -460, 700, 520, -560, 480][i]),
        '--t': `${fx(0.1 + i * 0.22)}s`,
      }
    );
  }
  party(place, h);
}

/** A guest on a stool at the counter, `size` px tall: 'fox', 'rabbit', 'mouse', 'cat' or 'raccoon'. (`turnRound` spins them round.) */
export function counterGuest(size, who = 'cat') {
  const s = size / 43;
  const [x, y] = [size / 2, size * 0.67];
  return painted(size, size, screen(stool(x, y, size * 0.95, s)) + sitter(who, x, y - s * 1.6, s, 0, false));
}

/** The guest spins round, says hello, and turns back: place is the element they were put in. */
export const turnRound = (place) => party(place, '', '.diner', 'diner-behind');

/** A milkshake, `size` px tall. shake: its colour. */
export const milkshake = (size, shake = '#f7a9bd') =>
  painted(size, size, screen(put(SHAKE(shake), size * 0.48, size * 0.95, (size * 0.9) / 84)));

/** Pies going round in their glass case, `size` px across. */
export function pieCase(size) {
  const [x, foot, k] = [size / 2, size * 0.86, (size * 0.94) / 132];
  return painted(size, size, screen(put(PIE_CASE[0], x, foot, k)) + piesGoRound(x, foot, k));
}

/** The coffee machine, `size` px across, steaming. */
export function coffeeMachine(size) {
  const k = (size * 0.94) / 134;
  const [x, foot] = [size / 2, size * 0.97];
  return painted(
    size,
    size,
    screen(put(BREWER, x, foot, k)) +
      steam(x - 8 * k, foot - 142 * k, k, 0) +
      steam(x + 8 * k, foot - 142 * k, k, -2.4)
  );
}

/** The mixer, `size` px tall, whirring. */
export function shakeMixer(size) {
  const [x, foot, k] = [size / 2, size * 0.96, (size * 0.92) / 98];
  return painted(
    size,
    size,
    screen(put(MIXER, x, foot, k)) +
      sprite('diner-shakes', x - 22 * k, foot - 68 * k, 24 * k, 64 * k, '-22 -68 24 64', MIXER_CUP)
  );
}

/** One of the window's neon signs, `size` px across: 'cup', 'shake' or 'star'. */
export const neonLight = (size, name = 'cup') =>
  painted(
    size,
    size,
    neonSign(name, size / 2, size * (name === 'star' ? 0.5 : 0.56), size / 68, 8, -3),
    'diner-night'
  );

/** The drive-in's sign, `size` px tall, with bulbs that run along its arrow. */
export function driveInSign(size) {
  const [x, foot, k] = [size * 0.46, size * 0.98, (size * 0.95) / 184];
  return painted(size, size, screen(put(DRIVE_SIGN, x, foot, k)) + bulbsRun(x, foot, k), 'diner-evening');
}

/** Old cars going by at sundown, in a box of `w` x `h` px. */
export function sundownRoad(w, h) {
  const k = Math.min(h / 150, w / 220);
  const road = h * 0.6;
  let html = screen(
    block(0, 0, w, h, 'url(#diner-dusk)') +
      oval(w * 0.7, road, h * 0.6, 'url(#diner-sunset)', h * 0.5) +
      area(
        `M0 ${fx(road)}Q${fx(w * 0.2)} ${fx(road - h * 0.2)} ${fx(w * 0.42)} ${fx(road - h * 0.04)}T${fx(w)} ${fx(road - h * 0.1)}V${fx(road + 2)}H0Z`,
        '#54305f'
      ) +
      block(0, road, w, h - road, '#2b2143') +
      line(
        Array.from(
          { length: Math.ceil(w / (36 * k)) },
          (_, i) => `M${fx(i * 36 * k)} ${fx(road + (h - road) * 0.42)}h${fx(18 * k)}`
        ).join(''),
        '#ffd27a',
        2,
        0.7
      )
  );
  for (const [colours, y, secs, late, back] of [
    [['#5fb7ae', '#2f7a78', '#f6ead2'], 0.34, 9, 2, 0],
    [['#e6804f', '#a34a2e', '#fff3dc'], 0.92, 11, 7.5, 1],
  ]) {
    const wide = 190 * k;
    html += sprite(
      'diner-drives',
      back ? -wide : w,
      road + (h - road) * y - 50 * k,
      wide,
      56 * k,
      '-125 -50 190 56',
      `${area('M-62-20L-125-34V-2Z', 'url(#diner-headlight)')}${roadCar(...colours)}`,
      {
        '--dx': `${fx((w + wide) * (back ? 1 : -1))}px`,
        '--flip': back ? -1 : 1,
        '--d': `${secs}s`,
        '--delay': `${-late}s`,
      }
    );
  }
  return painted(w, h, html, 'diner-cut');
}

/** A lamp over the counter, `size` px tall, swaying in its own light. */
export const counterLamp = (size) =>
  painted(size, size, lampSways(size / 2, size * 0.42, size / 90, 1), 'diner-cut');

/** Cups, sauce and napkins, `size` px across. */
export function counterThings(size) {
  const [foot, k] = [size * 0.8, (size * 0.94) / 96];
  return painted(
    size,
    size,
    screen(
      put(cups(4), size * 0.17, foot, k) +
        put(NAPKINS, size * 0.47, foot, k) +
        put(bottleOf('#d3323f', '#8f1f2e'), size * 0.72, foot, k) +
        put(bottleOf('#f0b93f', '#b97f1e'), size * 0.91, foot, k)
    )
  );
}

// ---------------- how they're drawn ----------------

/**
 * The letters of the game's name, each a line about the middle of its place, 16 wide and 22 tall: for
 * a scene that has LETTERSPHERE on something (an arch, a lamp).
 */
const LETTERS = {
  L: 'M-5-10V10H6',
  E: 'M6-10H-5V10H6M-5 0H4',
  T: 'M-7-10H7M0-10V10',
  R: 'M-5 10V-10H1A5.6 5.6 0 0 1 1 1.2H-5M1 1.2L7 10',
  S: 'M6-7C4-11.6-6-11.6-6-5C-6 1 6-1 6 5.4C6 11.6-5 11.6-7 6.4',
  P: 'M-5 10V-10H1.6A6 6 0 0 1 1.6 2H-5',
  H: 'M-6-10V10M6-10V10M-6 0H6',
};

// The fair's paint: bright, but a little chalky, so the game's dark text reads over it.
const FAIR = ['#ec6a5e', '#3bb8b6', '#f48aa6', '#f6c955', '#ab93e8'];

const MILK = '#fff8ec';

// Animals, all of them. Each is drawn from the front as a head about 8 units across (its ears
// stick out from that), with its chin at about (0, 0).
const DARK = '#3a2430';

/** Half of something, and its mirror image: an ear, a cheek or a paw on each side. */
function both(half) {
  return `${half}<g transform="scale(-1 1)">${half}</g>`;
}

/** Two eyes with a glint in each, at the height `y` and `x` out from the middle. q: how big. */
function eyes(x, y, q = 0.62) {
  return (
    area(ring(-x, y, q, q * 1.15) + ring(x, y, q, q * 1.15), DARK) +
    area([-x, x].map((at) => ring(at - q * 0.25, y - q * 0.4, q * 0.32, q * 0.32)).join(''), '#fff')
  );
}

/** A nose at the height `y`, `w` from its middle to its side, with a smile under it. */
function nose(y, w, colour = DARK) {
  return (
    line(
      `M0 ${fx(y)}V${fx(y + 1)}M-1.2 ${fx(y + 0.9)}Q-.6 ${fx(y + 1.6)} 0 ${fx(y + 1)}Q.6 ${fx(y + 1.6)} 1.2 ${fx(y + 0.9)}`,
      DARK,
      0.36
    ) + area(ring(0, y, w, w * 0.72), colour)
  );
}

/** Whiskers on both sides of a nose at the height `y`. */
function whiskers(y, colour) {
  return both(
    line(`M-2 ${fx(y + 0.2)}L-5 ${fx(y - 0.4)}M-2 ${fx(y + 0.7)}L-4.900 ${fx(y + 1)}`, colour, 0.26)
  );
}

/** Eyes with some white round them, for a face so dark that eyes alone wouldn't show. */
function brightEyes(x, y) {
  return (
    area(ring(-x, y, 0.62, 0.7) + ring(x, y, 0.62, 0.7), '#fff') +
    area(ring(0.1 - x, y, 0.36, 0.44) + ring(x - 0.1, y, 0.36, 0.44), DARK)
  );
}

// a lion's mane: a ring of tufts
const MANE = Array.from({ length: 11 }, (_, i) => {
  // (a tuft)
  const a = (i / 11) * Math.PI * 2;
  return ring(Math.sin(a) * 3.9, -3.7 - Math.cos(a) * 3.8, 1.9, 1.9);
}).join('');

// a sheep's wool: a heap of puffs, as candy floss is
const WOOL = [
  [-3.6, -5.6],
  [-1.9, -7.3],
  [0.3, -7.9],
  [2.4, -7],
  [3.8, -5.2],
  [4.3, -3],
  [-4.2, -3.3],
  [-3.5, -1.2],
  [3.5, -1],
]
  .map(([x, y]) => ring(x, y, 1.9, 1.8))
  .join('');

const HEADS = {
  lion:
    area(MANE + ring(0, -3.7, 4.4, 4.3), '#b9662c') +
    both(area(ring(-2.9, -6.6, 1.15, 1.1), '#f3bd5f')) +
    area(ring(0, -3.4, 3.7, 3.5), '#f8cb74') +
    area(ring(-0.95, -1.8, 1.15, 1) + ring(0.95, -1.8, 1.15, 1), '#fff1d2') +
    eyes(1.6, -4) +
    nose(-2.6, 0.85, '#8a4030'),
  cat:
    both(area('M-4.1-4.4L-4-9.8L-.6-7Z', '#f0a04d') + area('M-3.5-5.9L-3.5-8.4L-1.6-6.9Z', '#f8b9b0')) +
    area(ring(0, -3.4, 4.2, 3.6), '#f0a04d') +
    line('M0-6.8V-5.5M-1.4-6.6L-1.1-5.5M1.4-6.6L1.1-5.5M-4-3.7L-3-3.5M4-3.7L3-3.5', '#c86d2a', 0.55) +
    area(ring(-0.9, -1.7, 1.2, 1) + ring(0.9, -1.7, 1.2, 1), '#fff6e8') +
    whiskers(-1.9, '#9a5a2c') +
    eyes(1.8, -3.9, 0.66) +
    nose(-2.3, 0.55, '#e0697a'),
  mouse:
    both(area(ring(-3.6, -6.7, 2.7, 2.7), '#a3a8bb') + area(ring(-3.6, -6.6, 1.8, 1.8), '#f6b6c0')) +
    area('M-3.7-3.6C-3.7-6-2-6.9 0-6.9S3.7-6 3.7-3.6C3.7-1.4 1.5 .3 0 .3S-3.7-1.4-3.7-3.6Z', '#b9bdcd') +
    whiskers(-1.6, '#7d8398') +
    eyes(1.45, -3.7, 0.6) +
    nose(-1.5, 0.65, '#ea7f93'),
  panda:
    both(area(ring(-3.2, -6.6, 1.6, 1.6), '#43394a')) +
    area(ring(0, -3.5, 4.2, 3.7), '#fffaf2') +
    area(ring(-1.8, -3.7, 1.15, 1.45, 24) + ring(1.8, -3.7, 1.15, 1.45, -24), '#43394a') +
    area(ring(-1.65, -3.8, 0.5, 0.55) + ring(1.65, -3.8, 0.5, 0.55), '#fff') +
    nose(-2, 0.75),
  koala:
    both(area(ring(-4.3, -5.6, 2.5, 2.3), '#94a1b6') + area(ring(-4.2, -5.4, 1.5, 1.35), '#f1e4ea')) +
    area(ring(0, -3.4, 3.9, 3.7), '#a9b5c8') +
    eyes(1.95, -3.9, 0.55) +
    line('M-1-.6Q0 0 1-.6', DARK, 0.36) +
    area(ring(0, -2.7, 0.95, 1.5), '#4a3f50'),
  bear:
    both(area(ring(-3.1, -6.7, 1.7, 1.7), '#9a6540') + area(ring(-3.1, -6.6, 0.95, 0.95), '#d9a27a')) +
    area(ring(0, -3.5, 4.2, 3.8), '#a8714a') +
    area(ring(0, -1.8, 2.15, 1.55), '#efcfa6') +
    eyes(1.8, -4.1) +
    nose(-2.5, 0.9),
  fox:
    both(
      area('M-4.4-4.2L-4.7-10L-.7-7Z', '#e06a38') +
        area('M-4.6-8.2L-4.7-10L-3.3-9Z', '#4a3038') +
        area('M-3.9-5.7L-4.1-8L-1.8-6.6Z', '#ffd9c2')
    ) +
    area(
      'M-4.5-4.5C-4.5-6.9-2.3-7.5 0-7.5S4.5-6.9 4.5-4.5C4.5-2.4 1.6 .4 0 .4S-4.5-2.4-4.5-4.5Z',
      '#e9753f'
    ) +
    area(
      'M-4.4-3.9C-2.7-4.3-.9-3.3 0-1.7C.9-3.3 2.7-4.3 4.4-3.9C3.8-1.8 1.4 .4 0 .4S-3.8-1.8-4.4-3.9Z',
      '#fff6ea'
    ) +
    eyes(1.85, -4.1) +
    area(ring(0, -0.9, 0.85, 0.65), DARK),
  // (one ear up, and one folded over)
  rabbit:
    area('M-2.9-5.8C-4.3-8.2-3.8-11.8-2.4-11.8S-.4-8.4-.9-6Z', '#c39a7a') +
    area('M-2.5-6.6C-3.3-8.4-3-10.7-2.3-10.7S-1.2-8.4-1.5-6.6Z', '#f7c3c4') +
    area(
      'M.9-6C.7-8 1.5-10 3-10.3C4.7-10.5 6.4-8.7 6.7-6.7C5.3-7 4.3-7.6 3.5-7.5C3-6.9 2.9-6.2 2.7-5.7Z',
      '#c39a7a'
    ) +
    area('M3.5-7.5C3.9-8.6 5.6-8.1 6.7-6.7C5.3-7 4.3-7.6 3.5-7.5Z', '#9f785a') +
    area(ring(0, -3.2, 3.9, 3.6), '#d2ab8b') +
    area(ring(-0.95, -1.6, 1.25, 1.05) + ring(0.95, -1.6, 1.25, 1.05), '#fff4e6') +
    line('M0-1.1V-.2M-.7-.9V0Q0 .3 .7 0V-.9', '#fff', 0.5) +
    eyes(1.65, -3.7) +
    nose(-2.1, 0.55, '#e97f8f'),
  pig:
    both(area('M-4-4.9C-4.9-6.9-4.6-8.5-4.3-9.2C-2.7-8.9-1.4-8-.9-6.8Z', '#f08ba2')) +
    area(ring(0, -3.4, 4.2, 3.7), '#fbb8c5') +
    line('M-1.3-.7Q0 .2 1.3-.7', '#a34a60', 0.4) +
    area(ring(-3, -2, 0.8, 0.55) + ring(3, -2, 0.8, 0.55), '#f59bb0') +
    area(ring(0, -2.3, 1.75, 1.25), '#ef8ba3') +
    area(ring(-0.65, -2.3, 0.35, 0.5) + ring(0.65, -2.3, 0.35, 0.5), '#a34a60') +
    eyes(1.95, -4.4, 0.58),
  frog:
    area(ring(-2.5, -6.3, 1.9, 1.8) + ring(2.5, -6.3, 1.9, 1.8), '#6db552') +
    area('M-4.8-2.7C-4.8-5.5-2.6-6.6 0-6.6S4.8-5.5 4.8-2.7C4.8-.6 2.7 .4 0 .4S-4.8-.6-4.8-2.7Z', '#7fc65f') +
    area(ring(0, -0.6, 3, 0.95), '#c9e8a0') +
    area(ring(-2.5, -6.4, 1.3, 1.3) + ring(2.5, -6.4, 1.3, 1.3), '#fff') +
    area(ring(-2.3, -6.3, 0.65, 0.75) + ring(2.3, -6.3, 0.65, 0.75), DARK) +
    line('M-3.3-2.8Q0-.1 3.3-2.8', '#3f7a35', 0.5) +
    area(ring(-3.7, -2.9, 0.65, 0.45) + ring(3.7, -2.9, 0.65, 0.45), '#f6a08c'),
  dog:
    area(ring(0, -3.5, 4, 3.7), '#f5e0c0') +
    area('M.5-7.1C2.8-7.1 4-5.5 4-3.7C4-2.6 2.9-2.3 2-2.6C.8-3 .3-4.5 .5-7.1Z', '#b5743f') +
    both(area('M-3-6.6C-5-7-5.9-4.8-5.6-2.4C-5.4-.9-4.2-.6-3.7-1.7C-3.2-3-3.3-5-3-6.6Z', '#93582f')) +
    area(ring(0, -1.7, 1.9, 1.3), '#fff8ec') +
    area('M-.75-.9H.75V.2A.75 .75 0 0 1 -.75 .2Z', '#ee7a8c') +
    eyes(1.65, -4) +
    nose(-2.4, 0.95),
  raccoon:
    both(
      area('M-4.3-4.6C-4.7-7.2-4-9-3.3-9S-1.2-7.9-.7-6.7Z', '#8f8a99') +
        area('M-3.7-5.6C-3.9-7.2-3.6-8-3.2-8S-2-7.3-1.7-6.5Z', '#e9e4ea')
    ) +
    area('M-4.5-3.9C-4.5-6.5-2.4-7.2 0-7.2S4.5-6.5 4.5-3.9C4.5-2 1.8 .3 0 .3S-4.5-2-4.5-3.9Z', '#a39eac') +
    area(
      'M-4.5-4.2C-3-5.7-1.1-5.3 0-4C1.1-5.3 3-5.7 4.5-4.2C4.5-2.4 3.1-1.5 1.9-1.9C1-2.2 .5-2.7 0-3.2C-.5-2.7-1-2.2-1.9-1.9C-3.1-1.5-4.5-2.4-4.5-4.2Z',
      '#4c4353'
    ) +
    both(line('M-4-5C-2.9-6.1-1.5-5.9-.6-5', '#f7f2ee', 0.7)) +
    area(ring(0, -1.2, 1.7, 1.25), '#f7f2ee') +
    brightEyes(1.9, -3.5) +
    nose(-1.9, 0.75),
  wolf:
    both(area('M-4.2-4.4L-4.3-10L-.8-7Z', '#6b7690') + area('M-3.6-6L-3.7-8.3L-1.8-6.8Z', '#c9cfdd')) +
    area('M-4.5-4.2C-4.5-6.7-2.3-7.4 0-7.4S4.5-6.7 4.5-4.2C4.5-2 1.6 .4 0 .4S-4.5-2-4.5-4.2Z', '#7f8aa6') +
    area(
      'M-4.3-3.2C-2.9-3.5-1.5-3.5-.7-5.2H.7C1.5-3.5 2.9-3.5 4.3-3.2C3.6-1.3 1.3 .4 0 .4S-3.6-1.3-4.3-3.2Z',
      '#e6e9f1'
    ) +
    eyes(1.8, -4.1) +
    nose(-1.9, 0.9),
  sheep:
    area(WOOL + ring(0, -4, 4, 3.8), '#f3dfc0') +
    both(area('M-2.7-3.9C-4.2-4.9-5.9-4.4-6.2-3.4C-5.3-2.3-3.7-2.3-2.6-2.9Z', '#7d6273')) +
    area(
      'M-2.9-3.7C-2.9-5.2-1.6-5.6 0-5.6S2.9-5.2 2.9-3.7C2.9-1.3 1.5 .5 0 .5S-2.9-1.3-2.9-3.7Z',
      '#8d7182'
    ) +
    area(ring(-1.3, -6, 1.3, 1.1) + ring(0.6, -6.3, 1.5, 1.2) + ring(1.9, -5.6, 1, 0.9), '#fbf0dc') +
    brightEyes(1.25, -3.4) +
    nose(-1.5, 0.6, '#4a3444'),
  cow:
    both(
      area('M-2.3-6.6C-3-7.7-3-8.9-2.7-9.7C-1.9-9.3-1.3-8.2-1.3-7Z', '#e8d3a8') +
        area('M-3.4-5.2C-5.2-6.4-6.7-5.9-7-4.9C-6-3.6-4.3-3.7-3.3-4.2Z', '#8a5a44')
    ) +
    area(
      'M-3.9-4.2C-3.9-6.6-2.2-7.4 0-7.4S3.9-6.6 3.9-4.2C3.9-1.6 2.6 .3 0 .3S-3.9-1.6-3.9-4.2Z',
      '#fff8ee'
    ) +
    area('M.8-7.3C2.8-7 3.9-6 3.9-4.2C3.9-3.3 3.7-2.7 2.9-2.7C1.3-2.7 .2-4.6 .8-7.3Z', '#8a5a44') +
    area(ring(0, -1.2, 2.7, 1.6), '#f7b3ba') +
    area(ring(-1, -1.5, 0.4, 0.5) + ring(1, -1.5, 0.4, 0.5), '#a3525e') +
    line('M-1.1-.4Q0 .2 1.1-.4', '#a3525e', 0.36) +
    eyes(1.7, -4.3, 0.6),
  // (in the paper cap of someone who sells popcorn)
  elephant:
    both(
      area('M-3-6.7C-5.2-9-9-7.9-9.1-4.3C-9.2-1.3-7 .6-5.2-.3C-4.2-.8-3.6-1.7-3-2.5Z', '#8e9db6') +
        area('M-3.4-5.7C-5-7.3-7.9-6.6-8-4.1C-8.1-1.9-6.5-.6-5.3-1.2C-4.4-1.7-3.9-2.4-3.4-3.1Z', '#e6b7c2')
    ) +
    area(ring(0, -4.3, 4, 3.9), '#a6b4cb') +
    area('M-2.900-7.300L-2.500-9.800Q0-10.900 2.500-9.800L2.900-7.300Q0-8.400-2.900-7.300Z', MILK) +
    line('M-2.800-7.700Q0-8.800 2.800-7.700', FAIR[0], 0.8) +
    eyes(1.9, -4.6, 0.6) +
    both(area('M-1.5-1.7C-2.2-.9-2.4 .3-2.3 1.1C-1.5 .8-.9-.2-.8-1.3Z', '#fff6e6')) +
    line('M0-3.3C-.1-.8-.6 1.6 1 2.6C2.3 3.4 3.9 2.6 3.7 1', '#a6b4cb', 2.3) +
    line('M-.9-2H.9M-1-.6H.8M-.9 .9H.7M.3 2.3L1.6 1.5', '#8595b0', 0.3),
  giraffe: '', // (its head isn't in the car: see TALL)
};

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

// The letters that LETTERS (diner.js) hasn't got, drawn the same way.
const SIGN_LETTERS = {
  ...LETTERS,
  D: 'M-6-10H-2A8 10 0 0 1-2 10H-6Z',
  I: 'M0-10V10',
  N: 'M-6 10V-10L6 10V-10',
  V: 'M-7-10L0 10L7-10',
  '-': 'M-4 0H4',
};

/** A word in those letters, each 20 apart, its middle at (0, 0). `w`: how thick the lines are. */
function word(text, colour, w, o = 1) {
  return [...text]
    .map(
      (c, i) =>
        `<g transform="translate(${fx((i - (text.length - 1) / 2) * 20)} 0)">${line(SIGN_LETTERS[c], colour, w, o)}</g>`
    )
    .join('');
}

/** Neon tubes in the shape `d`: a wide soft light, the tube, and its white heart. */
const neon = (d, colour, w = 3) =>
  line(d, colour, w * 4.5, 0.14) +
  line(d, colour, w * 2.4, 0.26) +
  line(d, colour, w) +
  line(d, '#fff', w * 0.4, 0.85);

// The cherry-red sign by the drive-in's gate, 120 wide with the foot of its pole at (0, 0): an
// arrow that bends over it, with a star on top. Its bulbs are apart: they run along it.
const SIGN_ARROW = 'M-46-150H46Q62-150 62-134V-84H76L52-54L28-84H42V-122Q42-130 34-130H-46Z';

const DRIVE_SIGN =
  area('M-34 0V-98H-28V0ZM28 0V-60H34V0Z', '#2a1c3d') +
  area('M-52-126H26V-92H-52Z', '#f6ead2') +
  area('M-52-98H26V-92H-52Z', '#cdbba2') +
  area(SIGN_ARROW, '#d3323f') +
  area('M-46-150H46Q62-150 62-134V-130Q60-143 46-143H-46Z', '#ff7a72', 0.8) +
  put(word('DRIVE-IN', '#8f1f2e', 4.6), -13, -109, 0.46) +
  area('M0-182L5-168L20-168L8-159L12-145L0-154L-12-145L-8-159L-20-168L-5-168Z', '#ffd27a');

// where the bulbs are, in the order in which they light: along the arrow to its point
const SIGN_BULBS = [
  [-38, -140],
  [-22, -140],
  [-6, -140],
  [10, -140],
  [26, -140],
  [42, -139],
  [52, -128],
  [52, -112],
  [52, -96],
  [52, -80],
  [52, -65],
];

/** An old car seen from its left side, driving left, 120 long with its wheels on y = 0. */
const roadCar = (body, dark, roof) =>
  oval(0, 1, 62, '#120c22', 4, 0.5) +
  area('M-30-30Q-22-46-4-47H18Q34-46 42-30Z', roof) +
  area('M-24-31Q-17-42-4-43H4V-31ZM8-43H17Q29-42 35-31H8Z', '#ffd9a0', 0.75) +
  area('M-60-12Q-61-25-46-28Q-32-31-28-31H42Q56-31 62-27L60-10Q59-7 55-7H-56Q-60-7-60-12Z', body) +
  area('M-60-13H60L59-8Q58-7 55-7H-56Q-60-7-60-12Z', dark) +
  line('M-56-17H58', '#f4fbff', 1.6, 0.9) +
  [-36, 36]
    .map((x) => oval(x, -8, 10.5, '#14101c') + oval(x, -8, 6.4, '#f6ead2') + oval(x, -8, 3.4, '#8f9fa8'))
    .join('') +
  oval(-58, -20, 3, '#fff6cf', 3.6) +
  oval(60, -20, 2.2, '#ff5a4a', 3.4);

const CHERRY = '#d3323f';

const CREAM = '#f6ead2';

/**
 * Where everything in the diner goes. The `y`s: how far down the window, the counters and the floor are.
 * In a wide window also what's left of the jukebox, which nobody may sit behind: `g`: how much
 * closer together everything there is; `guests`: how many sit there; `beyond`: whether there's a
 * seat for one more on the jukebox's other side.
 */
function dinerPlan(W, H) {
  const M = Math.min(W, H);
  const wide = W >= H * 1.2; // (when letterSpot has the wheel, and so the jukebox, on the right)
  const [cx, cy, q] = letterSpot(W, H);
  const at = wide
    ? { pane: 0.115, sill: 0.4, back: 0.505, top: 0.565, edge: 0.605, seat: 0.67, foot: 0.8 }
    : { pane: 0.115, sill: 0.292, back: 0.366, top: 0.41, edge: 0.436, seat: 0.482, foot: 0.58 };
  for (const k in at) at[k] *= H;
  // one unit of the animals at the counter (a head is 8 of them)
  let s = Math.min((at.seat - at.sill) / 27, W * (wide ? 0.0085 : 0.0165));
  let [g, guests, beyond] = [1, 5, false];
  if (wide) {
    const room = cx - q * 1.34;
    /** How close together they have to be when the last one there sits at `last` (with g = 1). */
    const close = (last) => {
      const by = (room - s * 7.2) / (last * W);
      // (not so close that they'd have to be smaller, or else both)
      return Math.min(1, s <= by * W * 0.0072 ? by : room / (W * (last + 0.0518)));
    };
    beyond = cx + q * 1.34 + s * 7 < W * 0.868;
    g = beyond ? close(0.425) : close(0.52);
    if (beyond || g < 0.87) [g, guests] = [close(0.425), 4];
    s = Math.min(s, W * g * 0.0072);
  }
  return { W, H, M, wide, cx, cy, q, ...at, s, g, guests, beyond };
}

// The animals at the counter from behind, in the units that HEADS has: chin at
// (0, 0), the seat of the stool at y = 15. [ears and head, tail]; the tail hangs from (0, 0).
/** What each wears, and its fur: [its shirt, the darker one for the folds, its trousers, the fur on its arms, that in shadow]. */
const WEAR = {
  fox: ['#4f8fbf', '#2f5f8f', '#3a3350', '#5a3a42', '#3d262e'],
  rabbit: ['#f3b7c4', '#d0808f', '#7a5068', '#d2ab8b', '#b08a6b'],
  raccoon: ['#f0bf55', '#c08a2a', '#394a63', '#6b6172', '#4c4353'],
  cat: ['#9c86d8', '#6d58ab', '#4a3a6b', '#f0a04d', '#cb7a2c'],
  mouse: ['#d3525a', '#97303c', '#2f4a5c', '#b9bdcd', '#9297ab'],
};

/** A back in a shirt with braces, from the collar down to the seat, and the arms, whose elbows are on the counter: the colours are those in WEAR. */
function backOf(shirt, shade, legs, fur, furDark) {
  // the arms: a sleeve, and an arm that goes away from us
  return (
    both(
      area(limb([-6.7, 5.6], [-8.9, 8.9], [-4, 9.7], 2.6, 2.2), fur) +
        line('M-8.500 8.200Q-7.500 10.600-4.500 10.600', furDark, 0.5, 0.6) +
        area(
          'M-4.900 1.300Q-7 1.900-7.900 4.700Q-8.500 6.500-8.400 7.100Q-7 8.100-5.300 7.300Q-4.700 5-3.900 3.200Z',
          mix(shirt, shade, 0.18)
        ) +
        line('M-8.300 6.400Q-7 7.400-5.200 6.600', shade, 0.6, 0.9)
    ) +
    // the trousers
    area(
      'M-6.300 15.200Q-7.300 11.600-5 10.900H5Q7.300 11.600 6.300 15.200Q3 16.700 0 16.300Q-3 16.700-6.300 15.200Z',
      legs
    ) +
    area(
      'M2.500 11H5Q7.300 11.600 6.300 15.200Q4.900 15.900 3.500 16.100Q5.600 13 2.500 11Z',
      '#1a1526',
      0.18
    ) +
    // the shirt
    area(
      'M-5.300 2.100Q-3.900-.9 0-.9T5.300 2.100Q6.300 6.500 5.300 12.600Q0 14.200-5.300 12.600Q-6.300 6.500-5.300 2.100Z',
      shirt
    ) +
    area(
      'M2.300-.6Q4.700 0 5.300 2.100Q6.300 6.500 5.300 12.600Q4 13.100 2.700 13.300Q4.800 6.500 2.300-.6Z',
      shade,
      0.5
    ) +
    // the braces, which cross, and the collar
    line('M-3.300-.1L2.500 12.700M3.300-.1L-2.500 12.700', shade, 0.85, 0.85) +
    area('M0 5.200L1.300 7.100L0 9L-1.300 7.100Z', shade) +
    area('M-3.100-.4Q0 1.700 3.100-.4L2.600 1.300Q0 2.700-2.600 1.300Z', mix(shirt, '#ffffff', 0.42))
  );
}

const CAT_TAIL = 'M0 0C-1 6 1 9 5 9.600S11 6.600 8.400 4.400';

const BACKS = {
  fox: [
    backOf(...WEAR.fox) +
      both(
        area('M-1.2-7L-4.4-11.2Q-5.2-8-4.6-4.4Z', '#e9753a') + area('M-3.6-10L-4.4-11.2L-4.9-8.8Z', '#4a3038')
      ) +
      oval(0, -3.8, 4.7, '#e9753a', 4.2) +
      area('M-4.5-2.4Q0-.6 4.5-2.4Q3.6 .6 0 .6T-4.5-2.4Z', '#c95a28'),
    area('M0 0Q7 1 9 6Q11.4 12 7 17Q5.600 13 3 11Q-1.6 7-1.6 1Z', '#e9753a') +
      area('M7 17Q11.4 12 9.400 7Q8.6 10 5 13Q6.600 15 7 17Z', '#fff3e2'),
  ],
  rabbit: [
    backOf(...WEAR.rabbit) +
      both(
        area(
          'M-.8-7Q-2-10-2.300-14Q-2.100-16.600-3.500-16.600Q-5-16.200-4.800-12.600Q-4.600-9.200-3.200-6Z',
          '#c9a184'
        )
      ) +
      oval(0, -3.8, 4.4, '#d2ab8b', 4) +
      area('M-4.200-2.300Q0-.6 4.200-2.300Q3.400 .5 0 .5T-4.200-2.300Z', '#b98d6c'),
    [
      [0, 0],
      [-1.8, 1],
      [1.8, 1],
      [0, 2.2],
    ]
      .map(([x, y]) => oval(x, y + 1, 2, '#fff8ee'))
      .join(''),
  ],
  raccoon: [
    backOf(...WEAR.raccoon) +
      both(
        area('M-1.400-7.200Q-3-10.400-4.600-9.600Q-5.600-8-4.700-5Z', '#6d6577') +
          area('M-2.400-7.600Q-3.200-9.300-4.200-8.900Q-4.700-7.900-4.300-6.300Z', '#a9a3b1')
      ) +
      oval(0, -3.8, 4.8, '#8b8496', 4.1) +
      area('M-4.500-2.400Q0-.6 4.500-2.400Q3.600 .6 0 .6T-4.500-2.400Z', '#6d6577'),
    area('M-1.400 0Q-1 6 3 9.400Q6 12.400 9.600 11.400Q11 8 7.600 5.600Q4 3 2.600-.4Z', '#8b8496') +
      line(
        'M.2 4.800Q2.600 4.600 4 2.800M3 9Q5 7.600 5.400 4.800M7.200 11.600Q8.400 9.600 7.800 6.200',
        '#4c4353',
        1.5
      ),
  ],
  cat: [
    backOf(...WEAR.cat) +
      both(area('M-1-7L-4.200-10.800Q-5.200-7.600-4.600-4.400Z', '#f0a04d')) +
      oval(0, -3.8, 4.7, '#f0a04d', 4.1) +
      line('M0-7.700V-5.400M-1.800-7.300L-1.500-5.500M1.800-7.300L1.500-5.500', '#c56f26', 0.8) +
      line('M-4.400-3.600H-2.800M-4.200-2.200H-2.900M4.400-3.600H2.800M4.200-2.200H2.900', '#c56f26', 0.7),
    line(CAT_TAIL, '#f0a04d', 2.1) +
      // (its bands: the same line, in dashes)
      `<path d="${CAT_TAIL}" style="stroke:#c56f26;stroke-width:2.1;stroke-linecap:butt;stroke-dasharray:1 1.9;stroke-dashoffset:-2"/>`,
  ],
  mouse: [
    backOf(...WEAR.mouse) +
      both(oval(-4.3, -7.3, 2.9, '#9da2b6') + oval(-4.3, -7.3, 1.9, '#8a8fa5')) +
      oval(0, -3.7, 4.4, '#b9bdcd', 4) +
      area('M-4.200-2.300Q0-.6 4.200-2.300Q3.400 .5 0 .5T-4.200-2.300Z', '#9da2b6'),
    line('M0 0C1 7 6 5 7 10S12 14 13 10', '#eaa3a0', 0.9),
  ],
};

/** One of them from the front, in the same units, on its stool with a milkshake in its paws and its legs hanging down to y = 25. */
function frontOf(who, shake) {
  const [shirt, shade, legs, fur, furDark] = WEAR[who];
  const dark = mix(legs, '#1a1526', 0.35);
  return (
    // shins and shoes, and in front of them the thighs, which point at us
    both(
      area(limb([-3, 16.5], [-3.3, 19], [-3, 21.8], 3.8, 3), dark) +
        area('M-5.500 24.400Q-5.800 21.400-3.100 21.400T-.7 24.400Q-3.100 25.400-5.500 24.400Z', CREAM) +
        area(
          'M-2.400 21.500Q-.8 22-.7 24.400Q-1.500 24.800-2.300 24.900Q-1.500 23-2.400 21.500Z',
          '#cdbba2',
          0.8
        ) +
        line('M-5.400 24.500Q-3.100 25.400-.8 24.500', CHERRY, 0.7)
    ) +
    both(
      area('M-5.700 12H.2V16.800Q-.4 18.900-3 18.900Q-6 18.900-6.300 16.200Q-6.500 14-5.700 12Z', legs) +
        oval(-3.2, 16.3, 2.3, mix(legs, '#ffffff', 0.08), 1.9)
    ) +
    line('M0 13.600V17.200', dark, 0.5) +
    // the shirt, with braces and a collar
    area(
      'M-5.800 13.200Q-7.400 6.400-5.700 1.900Q-4-.7 0-.7T5.700 1.900Q7.400 6.400 5.800 13.200Q0 14.700-5.800 13.200Z',
      shirt
    ) +
    area(
      'M2.600-.4Q5-.1 5.700 1.900Q7.400 6.400 5.800 13.200Q4.200 13.800 2.800 13.900Q5.200 7 2.600-.4Z',
      shade,
      0.5
    ) +
    line('M-3.700 .1L-3.900 13.500M3.700 .1L3.900 13.500', shade, 0.9, 0.9) +
    both(area('M0 .2L-3.300 .5L-2.500 3.100L0 1.500Z', mix(shirt, '#ffffff', 0.45))) +
    HEADS[who] +
    put(SHAKE(shake), 0, 13.9, 0.146) +
    // its arms: a sleeve, the arm, and a paw round the glass
    both(
      area(limb([-7.3, 7.3], [-7.7, 11.2], [-2.3, 10.1], 2.5, 1.9), fur) +
        line('M-7.900 9.800Q-6.200 12-3 11.050', furDark, 0.45, 0.55) +
        area(
          'M-5.400 1.500Q-7.600 2-8.300 5Q-9 7.600-8.900 8.100Q-7.500 9-5.800 8.200Q-5.300 6-4.400 4.200Z',
          mix(shirt, shade, 0.12)
        ) +
        line('M-8.800 7.300Q-7.400 8.200-5.700 7.400', shade, 0.6, 0.9) +
        oval(-1.9, 10, 1.45, fur, 1.55) +
        line('M-1.500 9.200H-.6M-1.400 10.050H-.4M-1.500 10.900H-.6', furDark, 0.35, 0.8)
    )
  );
}

// (the milkshake that each of them has, by turns)
const SHAKES = ['#f7a9bd', '#f3dfb4', '#8a5a3c'];

/** One of them at the counter with the seat of its stool at (x, y): its tail, which hangs to the `left` or the right, and two pictures of it, from behind and (in the win) from the front. */
function sitter(who, x, y, s, i, left) {
  const [back, tail] = BACKS[who];
  /** A picture of it, 26 units wide and `tall`. */
  const view13 = (cls, tall, art) => sprite(cls, 0, 0, 26 * s, tall * s, `-13 -20 26 ${tall}`, art);
  return (
    el(
      'diner-sits',
      {
        left: `${fx(x - 13 * s)}px`,
        top: `${fx(y - 35 * s)}px`,
        width: `${fx(26 * s)}px`,
        height: `${fx(38 * s)}px`,
        'transform-origin': `50% ${fx(35 * s)}px`,
        '--turn': deg(0.9 + (i % 3) * 0.4),
        '--d': `${3.1 + ((i * 1.7) % 2)}s`,
        '--delay': `${fx(-i * 1.3)}s`,
        '--late': `${fx((i % 3) * 0.12)}s`,
      },
      view13('diner-facing', 48, frontOf(who, SHAKES[i % 3])) + view13('diner-back', 38, back)
    ) +
    // (toward the middle, where there's room)
    sprite(
      'diner-swish',
      x - 13 * s,
      y - 3 * s,
      26 * s,
      20 * s,
      '-13 -1.500 26 20',
      left ? put(tail, 0, 0, -1, 1) : tail,
      {
        'transform-origin': '50% 8%',
        '--turn': deg((who === 'rabbit' ? 3 : 13) * (left ? -1 : 1)),
        '--d': `${2.3 + (i % 3) * 0.7}s`,
        '--delay': `${fx(-i * 0.9)}s`,
      }
    )
  );
}

// The bear behind the counter, in the same units: his chin at (0, 0), the counter in front of him at y = 13.
const BEAR = ['#9a6540', '#6f4527'];

const CHEF =
  // his left arm, that leans on the counter
  area(limb([-7.9, 7], [-8.6, 10], [-6.9, 12.7], 2.9, 2.3), BEAR[0]) +
  area('M-7.500 14Q-8.600 5-5.600 1Q-3.400-1 0-1T5.600 1Q8.600 5 7.500 14Z', '#fffaf0') +
  area('M3-.4Q8.600 2 7.500 14H4.600Q6.600 6 3-.4Z', '#cfd9dc', 0.8) +
  area('M-3.800 3.600H3.800L5 14H-5Z', CHERRY) +
  area('M2.400 3.600H3.800L5 14H3.200Q3.600 8 2.400 3.600Z', '#8f1f2e', 0.45) +
  area('M-2.600 8.200H2.600V10.600Q0 12.800-2.600 10.600Z', '#e2606a') +
  line('M-2.600 8.200H2.600', '#8f1f2e', 0.4, 0.6) +
  line('M-3.800 3.800L-3-.3M3.800 3.800L3-.3', CHERRY, 0.9) +
  area(
    'M-5.200 1.200Q-8 1.900-9 5Q-9.700 7.400-9.500 8.200Q-8 9.200-6.200 8.200Q-5.900 6-4.700 4Z',
    '#fffaf0'
  ) +
  line('M-9.500 7.700Q-8 8.700-6.200 7.700', '#cfd9dc', 0.8) +
  line('M-6 7Q-5.800 5.600-4.900 4.200', '#cfd9dc', 0.45) +
  oval(-6.5, 13, 1.9, BEAR[0], 1.35) +
  line('M-6 12.700L-5.300 13.500M-6.800 12.900L-6.400 13.900', BEAR[1], 0.4, 0.8) +
  put(HEADS.bear, 0, 0, 1.06) +
  // his paper hat
  area('M-4.400-7.400L-3.600-11.400H3.600L4.400-7.400Q0-6.400-4.400-7.400Z', '#fffaf0') +
  area('M-4.400-7.400L-4.150-8.700Q0-7.700 4.150-8.700L4.400-7.400Q0-6.400-4.400-7.400Z', CHERRY) +
  area('M1.600-11.400H3.600L4.300-8Q3-7.500 2.400-7.500Z', '#cfd9dc', 0.8);

// his right arm, about his shoulder at (0, 0): he holds the pan up high, clear of the heads of those at the
// counter. (And a pancake about its own middle.)
const PAN_ARM =
  area(limb([3.4, 0.6], [3.5, -3.5], [4.3, -9.4], 3.2, 2.2), BEAR[0]) +
  line('M4.800-2.400Q5.300-5.500 5.400-8.600', BEAR[1], 0.45, 0.55) +
  line('M3.300-10.500L8.100-12.300', '#2b2230', 1.2) +
  line('M3.300-10.700L7.900-12.500', '#6b5f6e', 0.35) +
  area('M7.100-14.800H18.100Q17.700-11.600 15.100-11.400H10.100Q7.500-11.600 7.100-14.800Z', '#3b4550') +
  area('M7.100-14.800H18.100L17.900-13.900H7.300Z', '#8fa3ad') +
  // the sleeve, rolled up to his elbow
  area(
    'M-1.600-3.200Q-.2-3.700 1.200-2.500Q3.100-1.500 5.400-2.100Q6 .7 4.400 2.200Q2.400 3.700-.6 2.900Q-2 1.600-1.600-3.200Z',
    '#fffaf0'
  ) +
  area(
    'M-.9 2.700Q2.400 3.700 4.400 2.200Q5.700 1 5.600-.7Q3.800 1.700 .2 1.300Q-.8 1.600-.9 2.700Z',
    '#cfd9dc',
    0.9
  ) +
  line('M1.200-2.500Q3.100-1.500 5.400-2.100', '#cfd9dc', 0.8) +
  // and his paw round the handle
  oval(4.3, -10.8, 1.9, BEAR[0], 1.75) +
  line('M3.600-12.100V-10.800M4.600-12.300V-11M5.500-11.900V-10.800', BEAR[1], 0.4, 0.8);

const PANCAKE =
  oval(0, 0.35, 4.4, '#b06a2c', 1.2) + oval(0, 0, 4.4, '#e5ab5c', 1.1) + oval(-0.6, -0.15, 3, '#f4cb86', 0.6);

/** A tall milkshake, 26 wide and 70 tall with its foot at (0, 0): `shake` is its colour. */
const SHAKE = (shake) =>
  line('M5-58L12-82', '#fffaf0', 4) +
  line('M6-61.500L7-65M8.600-70L9.600-73.500', CHERRY, 4) +
  oval(0, -1, 11, '#cfe3e6', 3) +
  area('M-3-8H3L4-1H-4Z', '#cfe3e6') +
  area('M-12-52H12L7.500-8Q0-5-7.500-8Z', shake) +
  area('M4-52H12L7.500-8Q5-6.600 3-6.400Z', '#3a1020', 0.16) +
  area('M-9.500-50H-6L-4.500-10L-6-9Z', '#fff', 0.5) +
  area('M-13-52Q-16-60-8-61Q-9-69 0-69T9-61Q16-60 13-52Q0-48-13-52Z', '#fffaf0') +
  area('M3-68Q9-67 9-61Q16-60 13-52Q8-50.500 3-50.200Q10-58 3-68Z', '#d9c9c4', 0.6) +
  oval(-1, -71, 4.6, CHERRY) +
  oval(-2.4, -72.6, 1.3, '#ffb3ad') +
  line('M-.6-75Q0-81 4-82', '#5f7a3a', 1.2);

// a glass case of pies, 120 wide and 96 tall on (0, 0); the pies on its two shelves are apart: they go round
const PIE_CASE = [
  // behind the pies
  area('M-58 0V-70Q-58-94-34-94H34Q58-94 58-70V0Z', '#f9e2b6', 0.32) +
    area('M-58-46H58V-43H-58Z', '#f4fbff', 0.8) +
    area('M-58-2H58V2H-58Z', '#c9d8de'),
  // in front of them
  area('M-52-8V-68Q-52-88-34-88H-30L-44-8Z', '#fff', 0.24) +
    line('M-58 0V-70Q-58-94-34-94H34Q58-94 58-70V0', '#dbe8ec', 3.6) +
    line('M-56 0V-70Q-56-92-34-92H34', '#fff', 1.2, 0.8) +
    area('M-64-2H64V5H-64Z', '#9db4bd') +
    area('M-64-2H64V0H-64Z', '#f4fbff') +
    oval(0, -97, 6, CHERRY, 4),
];

/** A pie on its stand, 46 wide on (0, 0): `fruit` shows through the lattice. */
const pie = (fruit) =>
  area('M-3-7H3L6 0H-6Z', '#b9ccd3') +
  oval(0, -7, 22, '#dbe8ec', 3) +
  area('M-19-8L-22-17H22L19-8Q0-5-19-8Z', '#d9964a') +
  area('M-22-17Q-17-25 0-25T22-17Q0-12-22-17Z', fruit) +
  line('M-14-21L6-14.500M-3-24.500L16-17M-6-14.500L12-22.500M-17-17L2-24.500', '#eeb869', 2.6) +
  line('M-22-17Q0-11.500 22-17', '#eeb869', 3.6) +
  line('M-20-16.800h.01M-12-15h.01M-4-14.200h.01M4-14.200h.01M12-15h.01M20-16.800h.01', '#c97f35', 1.8);

// a coffee machine, 92 wide and 100 tall on (0, 0), with two glass pots
const BREWER =
  area('M-46 0V-8H46V0Z', '#5c747e') +
  area('M-42-8V-92Q-42-100-34-100H34Q42-100 42-92V-8H30V-58H-30V-8Z', '#a9bec6') +
  area('M-42-92Q-42-100-34-100H34Q42-100 42-92V-86H-42Z', '#f4fbff') +
  area('M32-86H42V-8H32Z', '#5c747e', 0.55) +
  area('M-30-58H30V-8H-30Z', '#27414a') +
  block(-26, -80, 52, 13, CHERRY, 4) +
  put(word('LETTERSPHERE', CREAM, 3), 0, -73.5, 0.2) +
  [-15, 15]
    .map(
      // (one wheel)
      (x) =>
        area(`M${x - 5}-58H${x + 5}L${x + 3}-52H${x - 3}Z`, '#8fa3ad') +
        area(
          `M${x - 7}-44H${x + 7}L${x + 11}-14Q${x + 11}-8 ${x + 6}-8H${x - 6}Q${x - 11}-8 ${x - 11}-14Z`,
          '#dbe8ec',
          0.5
        ) +
        area(
          `M${x - 9}-29H${x + 9}L${x + 11}-14Q${x + 11}-8 ${x + 6}-8H${x - 6}Q${x - 11}-8 ${x - 11}-14Z`,
          '#4a2415'
        ) +
        area(`M${x - 8}-47H${x + 8}V-43H${x - 8}Z`, x < 0 ? '#e0793a' : '#2b2230') +
        line(`M${x - 6}-27L${x - 7.5}-13`, '#fff', 1.4, 0.5)
    )
    .join('') +
  oval(-32, -73, 2.4, '#7ff0b0') +
  oval(32, -73, 2.4, '#ffd27a');

// the mixer for the milkshakes, 34 wide and 96 tall on (0, 0). Its cup is apart: it shakes.
const MIXER =
  area('M-17 0Q-17-8-9-8H9Q17-8 17 0Z', '#7fc9b8') +
  area('M8-6V-84Q8-96-3-96H-10Q-17-96-17-88V-82H-3Q0-82 0-78V-6Z', '#7fc9b8') +
  area('M3-6V-84Q3-92-4-93Q8-95 8-84V-6Z', '#4c9686') +
  line('M-13-91H-6', '#d9fff4', 2, 0.8) +
  line('M-10-82V-60', '#dbe8ec', 2);

const MIXER_CUP =
  area('M-19-62H-1L-4-8H-16Z', '#c9d8de') +
  area('M-8-62H-1L-4-8H-9Z', '#7f97a1', 0.7) +
  area('M-17-60H-14L-13-10H-15Z', '#fff', 0.8) +
  area('M-20-64H0V-60.500H-20Z', '#f4fbff');

/** A pile of cups on (0, 0), 30 wide: `n` of them. */
const cups = (n) =>
  Array.from({ length: n }, (_, i) => {
    // (one cup, upside down on the one below it)
    const y = -i * 9;
    return (
      area(`M-12 ${y}Q-12 ${y - 15} -8 ${y - 16}H8Q12 ${y - 15} 12 ${y}Z`, CREAM) +
      area(`M4 ${y}Q8 ${y - 9} 5 ${y - 16}H8Q12 ${y - 15} 12 ${y}Z`, '#cbb79c', 0.8) +
      line(`M-12 ${y - 2.4}H12`, '#2f8f8c', 1.8)
    );
  }).join('');

// sauce bottles and a napkin box, on (0, 0) each
const bottleOf = (colour, dark) =>
  area('M-7 0Q-9-2-8.500-26Q-8-33-3-35L-1.500-44H1.500L3-35Q8-33 8.500-26Q9-2 7 0Z', colour) +
  area('M2-35Q8-33 8.500-26Q9-2 7 0H3Q6-20 2-35Z', dark) +
  line('M-5-28V-8', '#fff', 1.8, 0.5);

const NAPKINS =
  area('M-15-30L-9-42Q0-46 9-42L14-30Z', '#fffaf0') +
  line('M-6-41L-3-31M2-43L3-31', '#d3c8bb', 1.1) +
  block(-17, -32, 34, 32, '#a9bec6', 4) +
  block(-17, -32, 34, 6, '#f4fbff', 3) +
  block(9, -30, 8, 30, '#5c747e', 3, 0.6) +
  block(-10, -21, 17, 13, CHERRY, 2);

/** What the diner's neon signs show, each about (0, 0) and 40 or so wide: [d, colour] of each tube. */
const NEONS = {
  cup: [
    ['M-15-6H11V6Q11 15 2 15H-6Q-15 15-15 6ZM11-3H15Q20-3 20 2T15 7H11M-20 20H16', '#ff8f7c'],
    ['M-8-12Q-12-16-8-20T-8-28M0-12Q-4-16 0-20T0-28M8-12Q4-16 8-20T8-28', '#fff0c9'],
  ],
  shake: [
    ['M-11-8H11L6 18H-6ZM-9 22H9', '#ff9ac0'],
    ['M-13-8Q-13-17-4-17Q0-24 6-17Q14-15 12-8M4-18L10-32', '#8ff0dc'],
  ],
  star: [['M0-22L6-7L22-7L9 3L14 19L0 9L-14 19L-9 3L-22-7L-6-7Z', '#ffd27a']],
};

/**
 * What's outside, between the top of the window (`pane`) and its foot (`sill`): the last of the sun, clouds and
 * hills. Returns { h: its HTML, hz: how far down the horizon is, sun: how far across the sun, tall: the window's height }.
 */
function outside(r, { W, H, M, wide, pane, sill }) {
  const tall = sill - pane;
  const hz = sill - tall * 0.27;
  const sun = W * (wide ? 0.13 : 0.2);
  let h = block(0, pane - 4, W, tall + 8, 'url(#diner-dusk)');
  h += starDust(r, 26, () => [r() * W, pane + r() * tall * 0.36], [0.8, 1.9], [0.35, 0.9]);
  h += oval(sun, hz, tall * 1.3, 'url(#diner-sunset)', tall * 0.95);
  // long thin clouds, lit from below
  for (const [x, y, w] of [
    [0.1, 0.36, 0.5],
    [0.62, 0.25, 0.46],
    [0.46, 0.5, 0.32],
    [0.88, 0.47, 0.4],
  ]) {
    const [a, b, c] = [W * (x - w / 2), pane + tall * y, W * w];
    h += area(
      `M${fx(a)} ${fx(b)}q${fx(c * 0.3)} ${fx(-tall * 0.055)} ${fx(c * 0.55)} ${fx(-tall * 0.03)}t${fx(c * 0.45)} ${fx(tall * 0.02)}q${fx(-c * 0.5)} ${fx(tall * 0.035)} ${fx(-c)} ${fx(tall * 0.01)}Z`,
      y < 0.3 ? '#8a4a86' : '#ff9a7e',
      0.62
    );
  }
  // the hills
  /** A row of them, one every `step` px, about `up` of the window's height high. */
  const row = (up, colour, step) => {
    let d = `M-5 ${fx(hz + 3)}`;
    for (let x = 0; x <= W + step; x += step)
      d += `Q${fx(x + step * 0.5)} ${fx(hz - tall * up * between(r, 0.4, 1.25))} ${fx(x + step)} ${fx(hz - tall * up * between(r, 0.1, 0.4))}`;
    return area(`${d}V${fx(hz + 4)}Z`, colour);
  };
  h += row(0.2, '#7d3f78', M * 0.3) + row(0.1, '#54305f', M * 0.2);
  h += block(0, hz, W, sill - hz + 6, '#3b2750');
  return { h, hz, sun, tall };
}

/** The drive-in's screen, seen from the diner: [its middle, its foot, how wide]. */
const farScreen = ({ W, wide }, hz, tall) =>
  wide ? [W * 0.345, hz + 2, tall * 0.86] : [W * 0.34, hz + 1, tall * 0.68];

/** The wall with the window in it, the back counter, and what stands there. */
function dinerWall(p) {
  const { W, H, M, wide, pane, sill, back, top, s } = p;
  const bar = M * (wide ? 0.012 : 0.016); // how thick the window's frames are
  // the ceiling comes down in steps over the counter, with a strip of light under it
  let h = block(0, 0, W, pane, '#164a52');
  h += block(0, 0, W, pane * 0.34, '#0f363d') + block(0, pane * 0.34, W, 2, '#7fc9b8', 0, 0.5);
  h +=
    block(0, pane * 0.7, W, pane * 0.16, 'url(#diner-chrome)') +
    block(0, pane * 0.86, W, pane * 0.14 + 1, '#0f363d');
  for (let x = M * 0.03; x < W; x += M * 0.052)
    h += block(x, pane * 0.4, M * 0.006, pane * 0.24, '#0f363d', 0, 0.75);
  // a pink neon tube runs along it
  h += neon(`M-9 ${fx(pane * 0.93)}H${fx(W + 9)}`, '#ff7aa8', Math.max(2, pane * 0.036));
  // the window's frame: along the top and bottom, and upright every so often
  const every = wide ? W * 0.2 : W * 0.47;
  const first = wide ? W * 0.045 : W * 0.03;
  for (let x = first; x < W + bar; x += every)
    h +=
      block(x - bar / 2, pane, bar, sill - pane, 'url(#diner-stoolpost)') +
      block(x + bar / 2, pane, bar * 0.5, sill - pane, '#1a1030', 0, 0.22);
  h +=
    block(0, pane - 1, W, bar * 0.8, 'url(#diner-chrome)') +
    block(0, sill - bar * 0.4, W, bar, 'url(#diner-chrome)');
  // light on the glass
  for (let x = first; x < W; x += every) {
    const [a, w] = [x + every * 0.16, every * 0.1];
    h += poly(
      [
        [a + w * 2.6, pane],
        [a + w * 3.8, pane],
        [a + w * 1.5, sill],
        [a + w * 0.3, sill],
      ],
      'fill:#fff;fill-opacity:.09'
    );
    h += poly(
      [
        [a + w * 4.4, pane],
        [a + w * 4.8, pane],
        [a + w * 2.5, sill],
        [a + w * 2.1, sill],
      ],
      'fill:#fff;fill-opacity:.09'
    );
  }
  // tiles below it, and the counter along the wall
  h += block(0, sill + bar * 0.6, W, top - sill, '#2f8f8c');
  const tile = Math.max(9, (back - sill) / 5);
  let grid = '';
  for (let y = sill + bar * 0.6 + tile, k = 0; y < back; y += tile, k++) grid += `M0 ${fx(y)}H${W}`;
  for (let x = 0; x < W; x += tile * 1.9) grid += `M${fx(x)} ${fx(sill + bar)}V${fx(back)}`;
  h += line(grid, '#1f6f70', 1.2, 0.8);
  h += block(0, sill + bar * 0.6, W, (back - sill) * 0.24, '#0c3138', 0, 0.3);
  h +=
    block(0, back, W, H * 0.008, 'url(#diner-chrome)') + block(0, back + H * 0.008, W, top - back, '#154a52');
  // [what, where across, how big (in the animals' units), and lower: how far it's sunk]
  const k = s * (wide ? 0.115 : 0.122);
  for (const [what, x, z = 1] of p.goods)
    h += put(
      { brewer: BREWER, mixer: MIXER, cups3: cups(3), cups4: cups(4), case: PIE_CASE[0] }[what],
      x * W,
      back + 2,
      k * z
    );
  return { h, k };
}

/** The counter you see the front of, and the floor: chrome, teal panels, a checkered floor that runs away from you. */
function dinerCounter(p) {
  const { W, H, M, wide, top, edge, foot, cx } = p;
  let h = block(0, top, W, edge - top, '#f2dfc2') + block(0, top, W, (edge - top) * 0.3, '#fffaf0', 0, 0.8);
  h += block(0, edge, W, H * 0.016, 'url(#diner-chrome)');
  for (const y of [0.35, 0.62]) h += block(0, edge + H * 0.016 * y, W, 1.2, '#4b626c', 0, 0.6);
  const [a, b] = [edge + H * 0.016, foot];
  h += block(0, a, W, b - a, '#1c5f66');
  const panel = M * (wide ? 0.17 : 0.235);
  for (let x = -panel * 0.4; x < W; x += panel) {
    h += block(x + panel * 0.07, a + (b - a) * 0.1, panel * 0.86, (b - a) * 0.74, '#2f8f8c', M * 0.012);
    h += block(x + panel * 0.12, a + (b - a) * 0.17, panel * 0.76, (b - a) * 0.6, '#247a7b', M * 0.009);
    for (let i = 0; i < 3; i++)
      h += block(
        x + panel * 0.07,
        a + (b - a) * (0.32 + i * 0.13),
        panel * 0.86,
        Math.max(1.4, (b - a) * 0.022),
        '#dbe8ec',
        0,
        0.75
      );
  }
  h +=
    block(0, a, W, (b - a) * 0.14, '#0a2930', 0, 0.4) +
    block(0, b - (b - a) * 0.1, W, (b - a) * 0.1, '#0c3138');
  // a rail for feet
  h += block(0, b - (b - a) * 0.22, W, Math.max(2.4, H * 0.005), 'url(#diner-chrome)');
  // the floor
  h += block(0, foot, W, H - foot, '#e9dcc0');
  const eye = foot - (H - foot) * 0.75; // where its lines run to
  const across = M * (wide ? 0.13 : 0.17); // a tile's width at the window's bottom edge
  const rows = 9;
  /** How far down the edge between two rows of tiles is. */
  const rowAt = (i) => eye + (foot - eye) / (1 - (i / rows) * (1 - (foot - eye) / (H - eye)));
  let dark = '';
  for (let i = 0; i < rows; i++) {
    const [y0, y1] = [rowAt(i), rowAt(i + 1)];
    const [k0, k1] = [(y0 - eye) / (H - eye), (y1 - eye) / (H - eye)];
    const n = Math.ceil(W / 2 / (across * k0)) + 1;
    for (let j = -n; j < n; j++)
      if ((i + j) & 1)
        dark += `M${fx(W / 2 + j * across * k0)} ${fx(y0)}H${fx(W / 2 + (j + 1) * across * k0)}L${fx(W / 2 + (j + 1) * across * k1)} ${fx(y1)}H${fx(W / 2 + j * across * k1)}Z`;
  }
  h += area(dark, '#1f6b70') + block(0, foot, W, H - foot, 'url(#diner-tiles)');
  // polished: the evening shines in it, and the jukebox
  h += block(0, foot, W, (H - foot) * 0.5, 'url(#diner-shine)');
  h += oval(cx, H, M * (wide ? 0.85 : 0.62), 'url(#diner-glowing)', (H - foot) * 1.1);
  return h;
}

/** A stool, its seat at (x, y) and its foot on the floor at `f`. s: the animals' unit. */
const stool = (x, y, f, s) =>
  oval(x, f + s * 0.6, s * 6.2, '#0a1f26', s * 1.5, 0.4) +
  oval(x, f, s * 4.8, '#7f97a1', s * 1.2) +
  oval(x, f - s * 0.4, s * 4.4, '#dbe8ec', s) +
  block(x - s * 0.9, y + s, s * 1.8, f - y - s, 'url(#diner-stoolpost)') +
  oval(x, y + (f - y) * 0.6, s * 3.6, '#8fa3ad', s * 0.7) +
  block(x - s * 6.6, y - s * 0.4, s * 13.2, s * 2, 'url(#diner-chrome)', s * 0.9) +
  area(
    `M${fx(x - s * 6.4)} ${fx(y)}Q${fx(x - s * 6.8)} ${fx(y - s * 2)} ${fx(x - s * 4)} ${fx(y - s * 2.1)}H${fx(x + s * 4)}Q${fx(x + s * 6.8)} ${fx(y - s * 2)} ${fx(x + s * 6.4)} ${fx(y)}Z`,
    CHERRY
  ) +
  line(`M${fx(x - s * 5)} ${fx(y - s * 1.4)}H${fx(x)}`, '#ff8d88', s * 0.4, 0.8);

/** A lamp that hangs from the ceiling, its shade 44 wide with the bulb at (0, 0), and its cord going up 200. */
const PENDANT =
  line('M0-200V-26', '#0c2a30', 1.6) +
  area('M-5-28H5L7-20H-7Z', '#dbe8ec') +
  area('M-7-20H7Q20-14 23 0H-23Q-20-14-7-20Z', CHERRY) +
  area('M2-20H7Q20-14 23 0H12Q12-13 2-20Z', '#8f1f2e', 0.7) +
  line('M-16-7Q-13-13-7-16', '#ffb3ad', 2, 0.9) +
  oval(0, 0, 23, '#fff2c9', 3.4) +
  oval(0, 1, 6, '#fff');

/** An arch as path data: `R` from (cx, cy) to its round top, with straight sides down to `foot`. */
const arch = (cx, cy, R, foot) =>
  `M${fx(cx - R)} ${fx(foot)}V${fx(cy)}A${fx(R)} ${fx(R)} 0 0 1 ${fx(cx + R)} ${fx(cy)}V${fx(foot)}Z`;

/** What's between two arches. */
const hoop = (cx, cy, R0, R1, foot, colour, o = 1) =>
  `<path d="${arch(cx, cy, R0, foot)}${arch(cx, cy, R1, foot)}" style="fill:${colour};fill-rule:evenodd${o < 1 ? `;fill-opacity:${o}` : ''}"/>`;

// how far from its middle the parts of the jukebox reach, in parts of the letter wheel's radius
const TUBE = [1.195, 1.085];

/** Its case: wood, chrome, the tube, a fan of red and gold behind the record, and (where there's room) the keys. */
function jukebox({ cx, cy, q, H }) {
  const foot = H + 20;
  /** An arch of the jukebox, `k` radii of the letter wheel out. */
  const a = (k, colour) => area(arch(cx, cy, q * k, foot), colour);
  let h = area(arch(cx, cy, q * 1.31, foot), '#061a20', 0.34);
  h +=
    a(1.262, 'url(#diner-chromes)') +
    a(1.248, '#7a1c2a') +
    a(1.232, '#a92a39') +
    a(1.215, '#5d1220') +
    a(TUBE[0] + 0.012, 'url(#diner-chromes)');
  h += a(TUBE[0], 'url(#diner-tube)');
  h +=
    hoop(cx, cy, q * 1.182, q * 1.16, foot, '#fff', 0.5) +
    hoop(cx, cy, q * 1.106, q * TUBE[1], foot, '#7a1c2a', 0.3);
  h += a(TUBE[1], 'url(#diner-chromes)') + a(TUBE[1] - 0.014, '#8f1f2e');
  // the fan
  const n = 44;
  const far = q * 1.07;
  let rays = '';
  let gold = '';
  for (let i = 0; i < n; i++) {
    const [t0, t1, t2] = [0, 0.5, 0.62].map((k) => ((i + k) / n) * Math.PI * 2);
    /** The end of a ray: on the arch, or as far down as it goes. */
    const end = (t) => {
      const [c, sn] = [Math.cos(t), Math.sin(t)];
      const long = sn > 0 ? Math.min(Math.abs(far / (c || 1e-6)), (foot - cy) / sn) : far;
      return `${fx(cx + c * long)} ${fx(cy + sn * long)}`;
    };
    rays += `M${fx(cx)} ${fx(cy)}L${end(t0)}L${end(t1)}Z`;
    gold += `M${fx(cx)} ${fx(cy)}L${end(t1)}L${end(t2)}Z`;
  }
  h += area(rays, '#d3323f') + area(gold, '#ffd27a');
  // the record's place
  h +=
    oval(cx, cy, q * 1.03, '#3d0b16', q * 1.03, 0.55) +
    oval(cx, cy, q * 1.012, 'url(#diner-chromes)') +
    oval(cx, cy, q * 0.985, '#0b1016');
  const room = H - cy - q * 1.06;
  if (room > q * 0.22) {
    // a panel of keys, one for each letter of the alphabet, and strips with the songs' names
    const [w, x, y] = [q * 1.5, cx - q * 0.75, cy + q * 1.07];
    const tall = Math.min(room - 6, q * 0.42);
    h +=
      block(x, y, w, tall, 'url(#diner-chrome)', q * 0.03) +
      block(x + q * 0.015, y + q * 0.015, w - q * 0.03, tall - q * 0.03, '#123b42', q * 0.024);
    const key = (w - q * 0.1) / 13;
    for (let i = 0; i < 26; i++) {
      const [kx, ky] = [x + q * 0.05 + (i % 13) * key, y + q * 0.045 + Math.floor(i / 13) * key * 1.12];
      h +=
        block(kx + key * 0.07, ky + key * 0.1, key * 0.86, key * 0.92, '#a08d6b', key * 0.18) +
        block(kx + key * 0.07, ky, key * 0.86, key * 0.9, CREAM, key * 0.18);
    }
    h += `<text x="${fx(x)}" y="${fx(y)}" style="font:700 ${fx(key * 0.56)}px system-ui,sans-serif;fill:#8f1f2e;text-anchor:middle">${[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((c, i) => `<tspan x="${fx(x + q * 0.05 + ((i % 13) + 0.5) * key)}" y="${fx(y + q * 0.045 + Math.floor(i / 13) * key * 1.12 + key * 0.66)}">${c}</tspan>`).join('')}</text>`;
    const y2 = y + q * 0.06 + key * 2.3;
    for (let i = 0; i < 6; i++) {
      const [sx, sy, sw, sh] = [
        x + q * 0.06 + ((i % 3) * (w - q * 0.12)) / 3,
        y2 + Math.floor(i / 3) * q * 0.075,
        (w - q * 0.12) / 3 - q * 0.02,
        q * 0.058,
      ];
      if (sy + sh > y + tall - q * 0.02) break;
      h +=
        block(sx, sy, sw, sh, '#fffaf0', q * 0.008) +
        block(sx, sy + sh * 0.4, sw, sh * 0.2, CHERRY, 0, 0.8) +
        line(
          `M${fx(sx + sw * 0.1)} ${fx(sy + sh * 0.22)}h${fx(sw * 0.6)}M${fx(sx + sw * 0.1)} ${fx(sy + sh * 0.8)}h${fx(sw * 0.45)}`,
          '#4b4152',
          sh * 0.12
        );
    }
  }
  return h;
}

/** Its record, 200 across about (0, 0): grooves, and a label with the game's name round it. */
const RECORD = (label = CHERRY) =>
  oval(0, 0, 100, '#12131c') +
  [93, 88, 82, 77, 71, 66, 60, 55, 49]
    .map(
      (q, i) =>
        `<circle r="${q}" style="stroke:${i % 3 ? '#262a3a' : '#3a4058'};stroke-width:${i % 3 ? 1 : 1.6}"/>`
    )
    .join('') +
  oval(0, 0, 40, label) +
  `<circle r="36.500" style="stroke:${CREAM};stroke-width:1.2"/><circle r="17" style="stroke:${CREAM};stroke-width:1.2"/>` +
  [...'LETTERSPHERE']
    .map(
      (c, i) =>
        `<g transform="rotate(${i * 30}) translate(0 -26.800) scale(.5)">${line(LETTERS[c], CREAM, 4)}</g>`
    )
    .join('') +
  oval(0, 0, 11, CREAM) +
  oval(0, 0, 3.4, '#12131c');

/** Light on a record, which stays where it is while that turns. */
const SHEEN =
  area('M0 0L-34-94A100 100 0 0 0-68-73.300ZM0 0L34 94A100 100 0 0 0 68 73.300Z', '#cfe0ff', 0.2) +
  area('M0 0L-46-88.800A100 100 0 0 0-56-82.800ZM0 0L46 88.800A100 100 0 0 0 56 82.800Z', '#fff', 0.24);

/** What the jukebox wears on top, 150 wide with its foot at (0, 0): wings of chrome, and a plate with the game's name. */
const CREST =
  both(
    area('M-4 2Q-30 2-74-2Q-60-12-42-14Q-56-20-52-24Q-34-25-24-20Q-30-28-24-32Q-10-29-4-18Z', '#5c747e') +
      area(
        'M-4 0Q-30 0-72-3Q-58-11-38-13L-4-9ZM-4-12L-36-15Q-50-20-49-23Q-32-23-20-18L-4-14ZM-4-18L-18-20Q-26-27-22-30Q-10-27-4-20Z',
        '#dbe8ec'
      )
  ) +
  area('M-15 6V-20Q-15-38 0-38T15-20V6Z', '#8f1f2e') +
  area('M-11.500 6V-20Q-11.500-34.500 0-34.500T11.500-20V6Z', '#ffd27a') +
  line('M-3.500-9V-25L6-28V-12', '#7a1c2a', 2.6) +
  oval(-5.7, -8.5, 3.5, '#7a1c2a', 2.7) +
  oval(3.8, -11.5, 3.5, '#7a1c2a', 2.7);

/** The jukebox with all that moves on it: its record, the bubbles in its tubes, and the light in them. (cx, cy) is the record's middle, q the letter wheel's radius, H how far down it goes. */
function jukeboxPlays(r, { cx, cy, q, H }) {
  const R = q * 1.32;
  const [bx, by, bw] = [cx - R, cy - R, R * 2];
  const bh = H - by;
  let h = '';
  /** A picture that covers the jukebox. */
  const over = (cls, art, vars) => sprite(cls, bx, by, bw, bh, [bx, by, bw, bh].map(fx).join(' '), art, vars);
  h += over('diner-stays', jukebox({ cx, cy, q, H }) + put(CREST, cx, cy - q * 1.25, q / 165));
  // (`--dots`: each of these is nearly all empty, and with the win's a phone would have three of them to keep)
  h += over(
    'diner-hue',
    hoop(cx, cy, q * TUBE[0], q * TUBE[1], H + 20, 'url(#diner-tube2)') +
      hoop(cx, cy, q * 1.182, q * 1.16, H + 20, '#fff', 0.5),
    { '--delay': '0s', '--dots': 2 }
  );
  h += over(
    'diner-hue',
    hoop(cx, cy, q * TUBE[0], q * TUBE[1], H + 20, 'url(#diner-tube3)') +
      hoop(cx, cy, q * 1.182, q * 1.16, H + 20, '#fff', 0.5),
    { '--delay': '-6s', '--dots': 2 }
  );
  const onPlate = [cx - q * 0.97, cy - q * 0.97, q * 1.94, q * 1.94, '-100 -100 200 200'];
  h += sprite('diner-record', ...onPlate, RECORD(), { '--dots': 2.6 });
  h += sprite('', ...onPlate, SHEEN, { '--dots': 2 });
  // bubbles, up the sides and round to the top
  const mid = (q * (TUBE[0] + TUBE[1])) / 2;
  const n = 6;
  for (let i = 0; i < n * 2; i++) {
    const side = i % 2 ? 1 : -1;
    const b = q * between(r, 0.034, 0.072);
    const secs = between(r, 6.5, 10);
    h += el(
      'diner-rises',
      {
        left: `${fx(cx)}px`,
        top: `${fx(cy)}px`,
        '--low': `${fx(H - cy + 12)}px`,
        '--round': deg(-side * 86),
        '--d': `${fx(secs)}s`,
        '--delay': `${fx((-secs * (i + between(r, 0, 0.8))) / (n * 2))}s`,
      },
      `<i style="left:${fx(side * mid - b / 2 + between(r, -0.018, 0.018) * q)}px;top:${fx(-b / 2)}px;width:${fx(b)}px;height:${fx(b)}px"></i>`
    );
  }
  return h;
}

/** The pies that go round in their glass case, and its glass, on (x, foot). (PIE_CASE[0] goes behind them.) */
function piesGoRound(x, foot, k) {
  let h = '';
  // pies that go round: each slides from one side of the case to the other, and passes behind the others
  const kinds = ['#c4363f', '#4f3f86', '#e08a35', '#8f1f4a'];
  for (let row = 0; row < 2; row++)
    for (let i = 0; i < 2; i++)
      h += sprite(
        'diner-pie',
        x - 24 * k,
        foot - (row ? 72 : 30) * k,
        48 * k,
        30 * k,
        '-24 -28 48 30',
        pie(kinds[row * 2 + i]),
        { '--x': `${fx(30 * k)}px`, '--d': '15s', '--delay': `${fx(-row * 4 - i * 7.5)}s` }
      );
  h += sprite('', x - 66 * k, foot - 104 * k, 132 * k, 112 * k, '-66 -104 132 112', PIE_CASE[1]);
  return h;
}

/** One of the neon signs (see NEONS) about (x, y). It falters every `secs` seconds. */
function neonSign(name, x, y, k, secs, late) {
  let h = '';
  NEONS[name].forEach(([d, colour], i) => {
    // (one of its tubes)
    h += sprite('diner-neon', x - 32 * k, y - 38 * k, 64 * k, 68 * k, '-32 -38 64 68', neon(d, colour, 2.4), {
      '--d': `${fx(secs + i * 2)}s`,
      '--delay': `${fx(late)}s`,
    });
  });
  return h;
}

/** The bulbs that run along the arrow of the drive-in's sign, with its foot at (x, y). */
function bulbsRun(x, y, k) {
  let h = '';
  for (let n = 0; n < 3; n++)
    h += sprite(
      'diner-signbulbs',
      x - 80 * k,
      y - 160 * k,
      160 * k,
      110 * k,
      '-80 -160 160 110',
      line(
        SIGN_BULBS.filter((_, i) => i % 3 === n)
          .map(([a, b]) => `M${a} ${b}h.01`)
          .join(''),
        '#fff3c4',
        8
      ),
      { '--delay': `${fx(n * 0.4 - 1.2)}s` }
    );
  return h;
}

/** The bear, who tosses his pancake over and over: his chin at (x, y), `s` px to a unit. */
function bearCooks([x, y], s) {
  let h = '';
  h += sprite('diner-chef', x - 12 * s, y - 14 * s, 24 * s, 30 * s, '-12 -14 24 30', CHEF, {
    'transform-origin': '50% 90%',
  });
  h += sprite('diner-pan', x + 1.6 * s, y - 12 * s, 28 * s, 22 * s, '-4 -17 28 22', PAN_ARM, {
    'transform-origin': '14.300% 77.300%',
  });
  h += sprite('diner-pancake', x + 13.2 * s, y - 11.2 * s, 10 * s, 3.4 * s, '-5 -1.500 10 3.400', PANCAKE, {
    '--up': `${fx(-12 * s)}px`,
  });
  return h;
}

/** A lamp over the counter with its light, the bulb at (x, y). `i` sets how it sways. */
function lampSways(x, y, k, i) {
  return (
    sprite(
      '',
      x - 90 * k,
      y - 40 * k,
      180 * k,
      180 * k,
      '-90 -40 180 180',
      area('M-22 0H22L74 140H-74Z', 'url(#diner-lampcone)') + oval(0, 2, 60, 'url(#diner-lamplight)', 40)
    ) +
    sprite('diner-sway', x - 24 * k, y - 200 * k, 48 * k, 206 * k, '-24 -200 48 206', PENDANT, {
      'transform-origin': '50% 0',
      '--turn': deg(0.8),
      '--d': `${5 + i}s`,
      '--delay': `${-i * 2}s`,
    })
  );
}

// a note, or two of them, about (0, 0) and 30 or so tall
const NOTES = [
  'M4-15V7A6 4.600 0 1 1 1 3.400V-15ZM1-15Q11-12 11-3Q9-9 1-9Z',
  'M-9-11L11-15V6A5.600 4.400 0 1 1 8 2.400V-9L-6-6.200V10A5.600 4.400 0 1 1-9 6.400Z',
];

const PARTY = ['#ffd27a', '#ff8fc0', '#8ff0dc', '#ff8573', '#c9b4ff', '#fff6e6'];

const DINER_PAINT =
  lin('diner-dusk', [
    [0, '#2c2a66'],
    [0.32, '#6a3f88'],
    [0.6, '#cf5f80'],
    [0.82, '#ff9d6c'],
    [1, '#ffd08c'],
  ]) +
  lin('diner-shine', [
    [0, '#ff9d9c', 0.34],
    [1, '#ff9d6c', 0],
  ]) +
  rad('diner-glowing', [
    [0, '#ff7a6a', 0.55],
    [0.55, '#ff6a7a', 0.22],
    [1, '#ff6a7a', 0],
  ]) +
  rad('diner-sunset', [
    [0, '#fff0bd', 0.95],
    [0.22, '#ffd08c', 0.65],
    [1, '#ff9d6c', 0],
  ]) +
  lin('diner-chrome', [
    [0, '#f8fdff'],
    [0.3, '#b9ccd3'],
    [0.52, '#5c747e'],
    [0.66, '#9db4bd'],
    [1, '#e6f1f4'],
  ]) +
  lin(
    'diner-stoolpost',
    [
      [0, '#5c747e'],
      [0.28, '#f4fbff'],
      [0.6, '#9db4bd'],
      [1, '#4b626c'],
    ],
    [0, 0, 1, 0]
  ) +
  lin(
    'diner-chromes',
    [
      [0, '#5c747e'],
      [0.1, '#f4fbff'],
      [0.3, '#8fa3ad'],
      [0.5, '#fff'],
      [0.7, '#8fa3ad'],
      [0.9, '#f4fbff'],
      [1, '#5c747e'],
    ],
    [0, 0, 1, 0]
  ) +
  lin('diner-tiles', [
    [0, '#0a2930', 0.62],
    [0.5, '#0a2930', 0.34],
    [1, '#0a2930', 0.5],
  ]) +
  lin(
    'diner-headlight',
    [
      [0, '#fff3c4', 0],
      [1, '#fff3c4', 0.7],
    ],
    [0, 0, 1, 0]
  ) +
  lin('diner-lampcone', [
    [0, '#ffe9b0', 0.34],
    [1, '#ffe9b0', 0],
  ]) +
  rad('diner-lamplight', [
    [0, '#fff0c0', 0.75],
    [0.4, '#ffdc96', 0.28],
    [1, '#ffdc96', 0],
  ]) +
  // (the beams of the win fade from the middle of the drawing, not of each beam)
  ['#ffd27a', '#ff8fc0', '#7fe8e0']
    .map(
      (c, i) =>
        `<radialGradient id="diner-jray${i}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="100"><stop offset="0" stop-color="${c}" stop-opacity=".6"/><stop offset=".6" stop-color="${c}" stop-opacity=".42"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`
    )
    .join('') +
  lin('diner-tube', [
    [0, '#ffd15c'],
    [0.4, '#ff8a4a'],
    [0.75, '#f2506a'],
    [1, '#c22f6a'],
  ]) +
  lin('diner-tube2', [
    [0, '#ff8fc0'],
    [0.45, '#b06cf0'],
    [1, '#5a5ee6'],
  ]) +
  lin('diner-tube3', [
    [0, '#b8f58a'],
    [0.45, '#3fd6a8'],
    [1, '#22a3c4'],
  ]);

/** How solid a shape is, as a bit of CSS (nothing when it's fully solid). */
function see(name, o) {
  return o < 1 ? `;${name}-opacity:${o}` : '';
}

/** A filled shape. `o`: how solid (0 to 1). */
function area(d, colour, o = 1) {
  return `<path d="${d}" style="fill:${colour}${see('fill', o)}"/>`;
}

/** A line `w` thick, round at its ends. o: how strong. */
function line(d, colour, w, o = 1) {
  return `<path d="${d}" style="stroke:${colour};stroke-width:${fx(w)};stroke-linecap:round;stroke-linejoin:round${see('stroke', o)}"/>`;
}

/** A box, its corners rounded by `q`. o: how strong. */
function block(x, y, w, h, colour, q = 0, o = 1) {
  return `<rect x="${fx(x)}" y="${fx(y)}" width="${fx(w)}" height="${fx(h)}"${q ? ` rx="${fx(q)}"` : ''} style="fill:${colour}${see('fill', o)}"/>`;
}

/** An oval (a circle if `ry` is left out). o: how strong. */
function oval(x, y, rx, colour, ry = rx, o = 1) {
  return `<ellipse cx="${fx(x)}" cy="${fx(y)}" rx="${fx(rx)}" ry="${fx(ry)}" style="fill:${colour}${see('fill', o)}"/>`;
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
 * An ellipse as path data (its middle, its radii, and how far it's turned, in
 * degrees). Many of one colour can then be a single <path>, which a phone
 * shows much sooner than hundreds of little elements.
 */
function ring(cx, cy, rx, ry, turn = 0) {
  const x = rx * Math.cos((turn * Math.PI) / 180);
  const y = rx * Math.sin((turn * Math.PI) / 180);
  const arc = `A${fx(rx)} ${fx(ry)} ${fx(turn)} 1 1 `;
  return `M${fx(cx - x)} ${fx(cy - y)}${arc}${fx(cx + x)} ${fx(cy + y)}${arc}${fx(cx - x)} ${fx(cy - y)}Z`;
}
/**
 * A <div> of a scene, as HTML (diner.css places it absolutely). `cls`: its classes;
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
const screen = (inner, cls = 'diner-full') => `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;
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
/** A closed shape through `pts` ([x, y] each), as an SVG polygon. */
const poly = (pts, style) =>
  `<polygon points="${pts.map(([x, y]) => `${fx(x)},${fx(y)}`).join(' ')}" style="${style}"/>`;
/**
 * An arm or a leg as path data: a smooth curve from `a`, bent toward `b`, to `c`, `w0` thick where it starts
 * and `w1` where it ends, with round ends.
 */
function limb(a, b, c, w0, w1) {
  const steps = 10;
  const [left, right] = [[], []]; // (its two edges)
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const [x, y] = [0, 1].map((k) => (1 - t) ** 2 * a[k] + 2 * t * (1 - t) * b[k] + t * t * c[k]);
    const [dx, dy] = [0, 1].map((k) => (1 - t) * (b[k] - a[k]) + t * (c[k] - b[k]));
    const q = (w0 + (w1 - w0) * t) / 2 / Math.hypot(dx, dy);
    left.push(`${fx(x - dy * q)} ${fx(y + dx * q)}`);
    right.unshift(`${fx(x + dy * q)} ${fx(y - dx * q)}`);
  }
  return `M${left.join('L')}A${fx(w1 / 2)} ${fx(w1 / 2)} 0 0 0 ${right.join('L')}A${fx(w0 / 2)} ${fx(w0 / 2)} 0 0 0 ${left[0]}Z`;
}
/**
 * Where the letter wheel is in a level, near enough (the game's --wheel says how big it is), for a scene
 * that has something round it: [the middle of it, across and down, and half as wide as it is].
 */
function letterSpot(W, H) {
  /** `n`, but no less than `a` and no more than `b`. */
  const clamp = (a, n, b) => Math.min(Math.max(a, n), b);
  if (W < H * 1.2) {
    const q = clamp(140, Math.min(W * 0.8, H * (H > 700 ? 0.38 : 0.36)), 380) / 2;
    return [W / 2, H - (H > 700 ? 22 : 17) - q, q];
  }
  if (H <= 500) {
    const q = clamp(130, Math.min(W * 0.46, H - 120), 460) / 2;
    return [W - 14 - q, H - 19 - q, q];
  }
  const q = clamp(140, Math.min(W * 0.4, H - 190), 420) / 2;
  return [(W + Math.min(W, 1280)) / 2 - q - 82, H / 2 + 66, q];
}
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
    (_, tag, cls) => `<${tag} class="${cls ? `${cls} ` : ''}diner-stays"`
  );
const STARLIGHT = ['#ffffff', '#dfe8ff', '#b9ceff', '#ffe9c4'];
/**
 * Many stars as a few paths, one for each colour and brightness. spot() says
 * where one goes ([x, y]); size (across) and light are [from, to], and most
 * stars are near the small, faint end.
 */
function starDust(r, n, spot, size, light, colours = STARLIGHT) {
  const lots = new Map(); // 'colour|how big and bright (0 to 4)' -> path
  for (let i = 0; i < n; i++) {
    const [x, y] = spot();
    const key = `${pick(r, colours)}|${Math.round(r() ** 2.4 * 4)}`;
    lots.set(key, `${lots.get(key) ?? ''}M${fx(x)} ${fx(y)}h.01`); // (a dot: its round ends)
  }
  let h = '';
  for (const [key, d] of lots) {
    const [colour, step] = key.split('|');
    /** As much of a [from, to] as this lot has. */
    const of = ([from, to]) => fx(from + ((to - from) * step) / 4);
    h += `<path d="${d}" style="stroke:${colour};stroke-opacity:${of(light)};stroke-width:${of(size)}"/>`;
  }
  return `<g style="fill:none;stroke-linecap:round">${h}</g>`;
}

/** A box with the colours that shade the drawings in it. */
const painted = (w, h, inside, cls) => box(w, h, defs(DINER_PAINT) + inside, cls);
/** Random numbers that aren't the same ones every time. */
const anyhow = () => seeded(Math.floor(Math.random() * 1e9));
/** The edge of the counter, across a box `size` px wide, `y` px down. */
const counterTop = (size, y, s) =>
  block(0, y, size, s * 1.6, 'url(#diner-chrome)') +
  block(0, y + s * 1.6, size, size, '#0f363d') +
  block(0, y + s * 1.6, size, s * 0.9, '#7fc9b8', 0, 0.35);
/** A wisp of steam that rises, 28 x 44 units with its corner at (x, y). */
const steam = (x, y, k, late) =>
  sprite(
    'diner-steam',
    x - 14 * k,
    y,
    28 * k,
    44 * k,
    '-14 -44 28 44',
    line('M-3 0Q-9-10-3-20T-3-40', '#eaf7f5', 3.4, 0.75),
    { '--delay': `${late}s` }
  );
/**
 * For four seconds, put `html` in a layer over a thing, or in the part of it that `part` names. A guest
 * turns round by themselves while there's such a layer after them (in a box called `within`).
 */
function party(place, html = '', part = '.diner', within = '') {
  const spot = place.querySelector(part);
  if (!spot || spot.querySelector('.diner-win') || still()) return;
  const layer = `<div class="diner-win diner-party">${html}</div>`;
  spot.insertAdjacentHTML('beforeend', within ? `<div class="${within} diner-full">${layer}</div>` : layer);
  setTimeout(
    () => (within ? spot.querySelector(`.${within}`) : spot.querySelector('.diner-win'))?.remove(),
    WIN_MS + 100
  );
}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="diner ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#2f7f86, #164a52)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  { id: 'jukebox', name: { en: 'Jukebox', es: 'Rocola' }, draw: (s) => jukeboxOf(s), win: throwRecords },
  {
    id: 'bear',
    name: { en: 'Pancake bear', es: 'Oso de los panqueques' },
    draw: (s) => pancakeBear(s),
    win: tossMore,
  },
  {
    id: 'road',
    name: { en: 'The road at sundown', es: 'La carretera al atardecer' },
    fills: true,
    wide: true,
    draw: (w, h) => sundownRoad(w, h),
  },
  {
    id: 'cat',
    name: { en: 'Cat on a stool', es: 'Gato en un taburete' },
    draw: (s) => counterGuest(s, 'cat'),
    win: turnRound,
  },
  { id: 'milkshake', name: { en: 'Milkshake', es: 'Malteada' }, draw: (s) => milkshake(s) },
  { id: 'pies', name: { en: 'Pie case', es: 'Vitrina de tartas' }, draw: (s) => pieCase(s) },
  { id: 'neon', name: { en: 'Neon sign', es: 'Letrero de neón' }, draw: (s) => neonLight(s) },
  { id: 'record', name: { en: 'Record', es: 'Disco' }, draw: (s) => record(s) },
  {
    id: 'fox',
    name: { en: 'Fox on a stool', es: 'Zorro en un taburete' },
    draw: (s) => counterGuest(s, 'fox'),
    win: turnRound,
  },
  { id: 'sign', name: { en: 'Drive-in sign', es: 'Letrero del autocine' }, draw: (s) => driveInSign(s) },
  { id: 'coffee', name: { en: 'Coffee machine', es: 'Cafetera' }, draw: (s) => coffeeMachine(s) },
  { id: 'mixer', name: { en: 'Mixer', es: 'Batidora' }, draw: (s) => shakeMixer(s) },
  {
    id: 'neon-shake',
    name: { en: 'Neon milkshake', es: 'Malteada de neón' },
    draw: (s) => neonLight(s, 'shake'),
  },
  { id: 'lamp', name: { en: 'Lamp', es: 'Lámpara' }, draw: (s) => counterLamp(s) },
  { id: 'counter', name: { en: 'Cups and sauce', es: 'Tazas y salsas' }, draw: (s) => counterThings(s) },
];
