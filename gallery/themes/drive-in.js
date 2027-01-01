/*! Drive-In, a theme from Lettersphere (https://lettersphere.net)
 *  MIT License. Copyright (c) 2026 Danny Hand. https://github.com/dannyhand/Lettersphere */
//
// A night at a drive-in cinema, seen from behind the wheel. A silent cartoon
// about a mouse in a rocket plays on the big screen, old cars full of animals
// are parked in front of it, the Milky Way and fireflies glow, and in our own
// car there are furry dice, a radio that finds its station, popcorn, and two
// raccoons in the back seat.
//
// To use it in a project of your own, copy this file and drive-in.css; they need
// nothing else. Each function gives a piece of HTML, for a size in pixels:
//
//   <link rel="stylesheet" href="drive-in.css" />
//   <div id="scene"></div>
//   <div id="thing"></div>
//   <script type="module">
//     import { background, win, carInFront } from './drive-in.js';
//     const scene = document.getElementById('scene');
//     scene.innerHTML = background(800, 500); // the whole scene
//     scene.onclick = () => win(scene); // its win animation, when it's tapped
//     document.getElementById('thing').innerHTML = carInFront(320, 'open', ['fox', 'raccoon']); // one thing from it
//   </script>
//
// (Open the page from a web server: browsers don't load modules from a file.)
//
// What's in it: background, win, cartoon, carInFront, cheer, rocketShip,
// blastOff, popcornBox, popAll, dice, speedometer, speedUp, backSeat, filmMoon,
// steeringWheel, carRadio, windowSpeaker, soda, dinerAtNight, CAR_COLORS.

// ---------------- the whole background ----------------

/** The whole scene, `W` x `H` px. */
export function background(W, H) {
  const drawing = drawScene(seeded(111), W, H); // (the same numbers every time, so it always looks the same)
  const n = ++drawings; // (kept for the win, which is painted with the same colours: see `own`)
  return own(
    `<div class="drive-in drive-in-scene" data-n="${n}" style="width:${fx(W)}px;height:${fx(H)}px" data-places='${JSON.stringify(layout)}'>${drawing}</div>`,
    n
  );
}

/** The drive-in. */
function drawScene(r, W, H) {
  const p = drivePlan(W, H);
  layout.drive = p;
  p.tails = []; // where the cars are: [across, down, how big]
  const {
    M,
    wide,
    hz,
    dash,
    film: box1,
    steer: [sx, sy, sq],
  } = p;
  const [x, y, w, h0] = box1;
  // the mirror: where it hangs, and px to a unit (what's close to us is smaller in a window that's nearly square)
  const [mx, my, mk] = [
    W * (wide ? 0.5 : 0.7),
    H * (wide ? 0.052 : 0.112),
    wide ? M * 0.0019 : Math.min(M * 0.0023, H * 0.0014),
  ];
  let h = defs(DRIVE_PAINT);
  h += strip(W, H, driveNight(r, p), 0, dash + 30);
  // stars that twinkle, and now and then one that falls
  for (let i = 0; i < 9; i++) {
    const s = M * between(r, 0.016, 0.03);
    const [a, b] = [
      W * between(r, 0.05, 0.95),
      i % 2 ? y * between(r, 0.2, 0.9) : hz * between(r, 0.12, 0.8),
    ];
    // (none in front of the screen, or half behind the mirror and the dice)
    if (a > x - s && a < x + w + s && b > y - s) continue;
    if (Math.abs(a - mx) < 72 * mk + s && b < my + 92 * mk + s) continue;
    h += sprite(
      'drive-in-twinkle',
      a - s,
      b - s,
      s * 2,
      s * 2,
      '-20 -20 40 40',
      area('M0-20C.9-4 4-.9 20 0C4 .9 .9 4 0 20C-.9 4-4 .9-20 0C-4-.9-.9-4 0-20Z', '#fff'),
      { '--d': `${fx(between(r, 2.6, 5))}s`, '--delay': `${fx(-between(r, 0, 5))}s` }
    );
  }
  h += el('drive-in-falls', {
    left: `${fx(W * 0.72)}px`,
    top: `${fx(H * 0.05)}px`,
    width: `${fx(M * 0.2)}px`,
    '--dx': `${fx(-M * 0.62)}px`,
    '--dy': `${fx(M * 0.3)}px`,
  });
  // the diner's neon, humming
  const [ax, ay, dk] = p.cafe;
  h += sprite('drive-in-neon', ax - 50 * dk, ay - 62 * dk, 100 * dk, 30 * dk, '-50 -62 100 30', CAFE_NEON, {
    '--d': '9s',
    '--delay': '-3s',
  });
  // ---- the film, and its light on everything round it
  h += film(r, box1);
  h += el('drive-in-spill', {
    left: `${fx(x - w * 0.45)}px`,
    top: `${fx(y - h0 * 0.6)}px`,
    width: `${fx(w * 1.9)}px`,
    height: `${fx(h0 * 2.6)}px`,
  });
  // the projector is behind us: its light goes over our car to the screen, and flickers with the film
  h += sprite(
    'drive-in-beam',
    0,
    0,
    W,
    y + h0 * 0.4,
    `0 0 ${fx(W)} ${fx(y + h0 * 0.4)}`,
    [
      [-0.62, 1.62, 0.5],
      [-0.2, 0.34, 0.6],
      [0.72, 1.06, 0.6],
    ]
      // (one ray: from where to where at the top of the window, in the screen's width, and how strong)
      .map(([a, b, o]) =>
        area(
          `M${fx(x + w * a)} 0H${fx(x + w * b)}L${fx(x + w * (0.5 + (b - 0.5) * 0.44))} ${fx(y + h0 * 0.4)}H${fx(x + w * (0.5 + (a - 0.5) * 0.44))}Z`,
          'url(#drive-in-beamed)',
          o
        )
      )
      .join('')
  );
  h += '<div class="drive-in-sky drive-in-full"></div>';
  // ---- the cars
  const RED = ['#a8323f', '#641b2a', '#e58a8f'];
  const TEAL = ['#2f8f8c', '#175058', '#9ae0d4'];
  const CREAMY = ['#d9c7a0', '#8f7d5e', '#fff3d6'];
  const PLUM = ['#6a4a8f', '#3a2858', '#b79ae0'];
  const GOLD = ['#d99a3a', '#8a5a1e', '#ffd98f'];
  const [far, near] = [hz + (dash - hz) * (wide ? 0.3 : 0.27), dash - M * (wide ? 0.035 : 0.045)];
  const [kf, kn] = wide
    ? [M * 0.0013, M * 0.0026]
    : [Math.min(M * 0.0016, (dash - hz) / 247), Math.min(M * 0.0031, (dash - hz) / 127)];
  h += '<div class="drive-in-lights drive-in-full"></div><div class="drive-in-lot drive-in-full">';
  h += carRow(
    wide
      ? [
          ['car', 0.09, ['cat', 'mouse'], PLUM],
          ['open', 0.25, ['rabbit', 'rabbit'], CREAMY],
          ['car', 0.41, ['fox'], TEAL],
          ['truck', 0.59, ['raccoon', 'mouse'], RED],
          ['car', 0.75, ['cat', 'fox'], GOLD],
          ['open', 0.92, ['mouse', 'rabbit'], TEAL],
        ]
      : [
          ['open', 0.13, ['rabbit', 'cat'], CREAMY],
          ['car', 0.38, ['fox', 'mouse'], PLUM],
          ['truck', 0.62, ['raccoon', 'mouse'], TEAL],
          ['car', 0.87, ['cat', 'rabbit'], GOLD],
        ],
    W,
    far,
    kf,
    0,
    p.tails
  );
  h += carRow(
    wide
      ? [
          ['truck', 0.15, ['fox', 'rabbit'], TEAL],
          ['open', 0.4, ['raccoon', 'cat'], RED],
          ['car', 0.65, ['mouse', 'rabbit'], CREAMY],
        ]
      : [
          ['open', 0.235, ['fox', 'raccoon'], RED],
          ['truck', 0.79, ['cat', 'rabbit'], CREAMY],
        ],
    W,
    near,
    kn,
    3,
    p.tails
  );
  h += '</div>';
  // the night lies over them, but for the light from the screen
  h += `<div class="drive-in-dim" style="top:${fx(hz - M * 0.12)}px;height:${fx(dash - hz + M * 0.12 + 30)}px"></div>`;
  for (let i = 0; i < (wide ? 9 : 7); i++) {
    const s = M * between(r, 0.012, 0.02);
    h += el('drive-in-firefly', {
      left: `${fx(W * between(r, 0.04, 0.96))}px`,
      top: `${fx(hz + (dash - hz) * between(r, 0.05, 0.75))}px`,
      width: `${fx(s)}px`,
      height: `${fx(s)}px`,
      '--dx': `${fx(M * between(r, -0.09, 0.09))}px`,
      '--dy': `${fx(-M * between(r, 0.02, 0.09))}px`,
      '--d': `${fx(between(r, 5, 9))}s`,
      '--delay': `${fx(-between(r, 0, 9))}s`,
    });
  }
  h += '<div class="drive-in-over drive-in-full"></div>';

  // ---- our own car
  const car = ourCar(p);
  const { face, strip1 } = p;
  let on = '';
  const size = wide ? M : Math.min(M, sq * 2.05); // (no bigger than the steering wheel they're behind)
  const gk = size * (wide ? 0.0019 : 0.0024);
  // gauges behind the steering wheel, and the radio
  const gauges = wide
    ? [
        [sx - M * 0.1, face + (strip1 - face) * 0.46, gk * 1.35],
        [sx + M * 0.1, face + (strip1 - face) * 0.46, gk * 1.35],
      ]
    : [
        [sx - size * 0.17, sy - sq * 0.42, gk * 1.2],
        [sx + size * 0.17, sy - sq * 0.42, gk * 1.2],
      ];
  gauges.forEach(([a, b, k], i) => (on += put(GAUGE(i ? '' : '00142'), a, b, k)));
  // (in the middle of a wide one, or further on where the steering wheel would be in front of it)
  const radio = wide
    ? [Math.max(W * 0.5, sx + sq * 1.04 + M * 0.165), face + (strip1 - face) * 0.5, M * 0.0024]
    : [sx, gauges[0][1], size * 0.0015]; // (between the gauges: below them the column hides it)
  on += put(RADIO, ...radio);
  h += stays(strip(W, H, car + on, p.hood, H)) + p.frame;
  // (the car stands still, its tank nearly full. In the win the needles swing round)
  gauges.forEach(([a, b, k], i) => {
    // (one needle)
    h += sprite('drive-in-needle', a - 24 * k, b - 24 * k, 48 * k, 48 * k, '-24 -24 48 48', NEEDLE, {
      '--rest': deg(i ? 74 : -118),
      '--swing': deg(i ? -40 : 96),
      '--late': `${i * 0.12}s`,
    });
  });
  h += sprite(
    'drive-in-tunes',
    radio[0] - 54 * radio[2],
    radio[1] - 18 * radio[2],
    108 * radio[2],
    21 * radio[2],
    '-54 -18 108 21',
    line('M-40-15V1', '#ff6a5a', 1.8),
    { '--x': `${fx(80 * radio[2])}px` }
  );
  // the soda and the popcorn
  const tk = wide ? M * 0.0021 : Math.min(M * 0.0022, (dash - hz) / 180);
  const [px, py] = [W * (wide ? 0.665 : 0.865), dash + M * 0.018];
  const soda = [W * (wide ? 0.735 : 0.125), dash + M * 0.018];
  h +=
    popcornPops(px, py, tk) +
    sprite('', soda[0] - 18 * tk, soda[1] - 72 * tk, 36 * tk, 74 * tk, '-18 -72 36 74', SODA);
  p.popcorn = [px, py - 60 * tk, tk];
  // the speaker in the window: its sound comes out in rings (on a wide screen it's over the heads of those in the last car)
  const [vx, vy, vk] = [
    W * (wide ? 0.955 : 0.078),
    H * (wide ? 0.262 : 0.44),
    wide ? M * 0.0021 : Math.min(M * 0.0021, (dash - hz) / 188),
  ];
  h += speakerPlays(vx, vy, vk, wide ? -1 : 1);
  // the mirror with the two in the back seat, and the dice on it
  h += mirrorSwings(mx, my, mk);
  // the steering wheel
  h += sprite('', sx - sq * 1.04, sy - sq * 1.04, sq * 2.08, sq * 2.08, '-104 -104 208 208', STEERING);
  return h;
}

// ---------------- the win ----------------

/**
 * Play the win: what the game does when a level is finished. The cartoon's
 * rocket flies out of the screen, turns to color and loops over the cars with a
 * trail of stars. Everybody jumps for joy, the cars flash their lights, and the
 * popcorn goes everywhere.
 * place: the element background() was put in. It takes 4 seconds; asked for
 * again while it's playing, or where less motion is asked for, it does nothing.
 * Returns whether it started.
 */
export function win(place) {
  const scene = place.querySelector('.drive-in-scene');
  if (!scene || 'win' in scene.dataset || still()) return false;
  scene.dataset.win = ''; // (playing)
  hurry(scene.getAnimations({ subtree: true }), 1.4);
  Object.assign(layout, JSON.parse(scene.dataset.places)); // (where things are in this one)
  // The win's pieces come in lots, as some go behind things in the scene. These
  // are the places of the first ones; what's left goes on top of it all.
  const places = ['.drive-in-sky', '.drive-in-lights', '.drive-in-over'];
  const layers = drawWin(seeded(Math.random() * 1e9), scene.clientWidth, scene.clientHeight).map((lot, i) => {
    // (one lot, in a layer of its own at its place)
    const layer = document.createElement('div');
    layer.className = 'drive-in-win';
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

/** The win: the rocket flies out of the film, in colour, and loops over the cars, whose lights flash. Popcorn everywhere. */
function drawWin(r, W, H) {
  const p = layout.drive;
  if (!p) return '';
  const {
    M,
    film: [x, y, w, h0],
    tails,
  } = p;
  // ---- behind the cars: light that bursts from the screen
  const far = Math.hypot(W, H) * 0.62;
  let rays = '';
  for (let i = 0; i < 14; i++) {
    const [a, b] = [((i - 0.2) / 14) * Math.PI * 2, ((i + 0.2) / 14) * Math.PI * 2];
    rays += `M0 0L${fx(Math.cos(a) * 100)} ${fx(Math.sin(a) * 100)}L${fx(Math.cos(b) * 100)} ${fx(Math.sin(b) * 100)}Z`;
  }
  const sky = sprite(
    'drive-in-beams',
    x + w / 2 - far,
    y + h0 / 2 - far,
    far * 2,
    far * 2,
    '-100 -100 200 200',
    area(rays, 'url(#drive-in-filmray)')
  );
  // ---- their headlights on the ground ahead of them, and their red lights: every other car's together, by turns
  /** What `art` draws for a car, on the spot, for the ones whose turn it is: up to `above` and down to `below` its wheels. */
  const flashes = (turn, art, above, below) => {
    const theirs = tails.filter((_, i) => i % 2 === turn);
    const y0 = Math.min(...theirs.map(([, foot, k]) => foot - above * k));
    const y1 = Math.max(...theirs.map(([, foot, k]) => foot - below * k));
    return sprite(
      'drive-in-headflash',
      0,
      y0,
      W,
      y1 - y0,
      [0, y0, W, y1 - y0].map(fx).join(' '),
      theirs.map(([cx, foot, k]) => put(art, cx, foot, k)).join(''),
      { '--t': `${0.35 + turn * 0.3}s` }
    );
  };
  const heads = oval(0, -50, 108, 'url(#drive-in-headlamp)', 36);
  const lights = flashes(0, heads, 88, 12) + flashes(1, heads, 88, 12);
  // ---- over them: the rocket with the stars it leaves behind
  const at = rocketWay(p);
  const [t0, secs] = [0.25, 3.3];
  const reds = both(oval(-55, -40, 17, 'url(#drive-in-redlight)', 18));
  let over = flashes(0, reds, 59, 21) + flashes(1, reds, 59, 21);
  let way = '';
  let was = null;
  for (let i = 0; i <= 50; i++) {
    const t = i / 50;
    const [a, b, size] = at(t);
    const [c, d] = at(Math.min(1, t + 0.012));
    let turn = (Math.atan2(c - a, b - d) * 180) / Math.PI;
    if (was !== null) turn += Math.round((was - turn) / 360) * 360; // (the short way round)
    was = turn;
    way += `${i * 2}%{transform:translate(${fx(a)}px,${fx(b)}px) rotate(${fx(turn)}deg) scale(${(size / 100).toFixed(3)})}`;
  }
  for (let i = 0; i < 24; i++) {
    const t = 0.05 + (i / 24) * 0.86;
    const [a, b, size] = at(t);
    const s = Math.max(M * 0.04, size * between(r, 0.16, 0.34));
    over += sprite(
      'drive-in-left',
      a - s / 2 + between(r, -0.12, 0.12) * size,
      b - s / 2 + between(r, -0.12, 0.12) * size,
      s,
      s,
      '-20 -20 40 40',
      area('M0-18L5-6L18-6L8 2.500L11.500 16L0 8L-11.500 16L-8 2.500L-18-6L-5-6Z', PARTY[i % PARTY.length]),
      {
        '--dy': `${fx(M * between(r, 0.05, 0.16))}px`,
        '--a': deg(between(r, -90, 90)),
        '--t': `${fx(t0 + t * secs)}s`,
      }
    );
  }
  /** The rocket in some colours, in its own box. */
  const shape = (cls, colours) =>
    sprite(cls, -38, -50, 76, 100, '-38 -44 76 100', put(FLAME_OUT, 0, 30, 1.2) + rocket(...colours));
  over += `<style>@keyframes drive-in-way{${way}}</style>${el('drive-in-way', { '--d': `${secs}s`, '--t': `${t0}s` }, shape('', ROCKET_COLORS) + shape('drive-in-fades', [FILM.light, FILM.pale, FILM.deep, FILM.ink, FILM.mid]))}`;
  // ---- in our car: the popcorn goes up
  return [sky, lights, over, popcornFlies(r, p.popcorn, W, H)];
}

// ---------------- one thing at a time ----------------

/** The big screen with its silent cartoon, in a box of `w` x `h` px: a rocket and a moon, a mouse that hops there, and the title. */
export function cartoon(w, h) {
  const wide = Math.min(w * 0.94, (h * 0.92) / 0.5625);
  const tall = wide * 0.5625;
  const [x, y, t] = [(w - wide) / 2, (h - tall) / 2, wide * 0.018];
  return painted(
    w,
    h,
    screen(block(x - t, y - t, wide + t * 2, tall + t * 2, '#dfe7fb', 3)) +
      film(seeded(4), [x, y, wide, tall])
  );
}

/** An old car from behind, `size` px across. kind: 'car', 'open' (its roof is down) or 'truck'; who: one or two of 'fox', 'rabbit', 'mouse', 'cat' and 'raccoon'. (`cheer` has them jump for joy.) */
export function carInFront(size, kind = 'open', who = ['fox', 'raccoon'], colours = CAR_COLORS.red) {
  const k = (size * 0.96) / 140;
  return painted(
    size,
    size,
    `<div class="drive-in-lot drive-in-full">${carRow([[kind, 0.5, who, colours]], size, size * 0.86, k, 0, [])}</div>`
  );
}

/** Whoever is in the car jumps up and down, and its red lights flash: place is the element it was put in. */
export function cheer(place) {
  const size = place.querySelector('.drive-in')?.clientWidth;
  if (!size) return;
  const k = (size * 0.96) / 140;
  const lights = both(oval(-55, 0, 17, 'url(#drive-in-redlight)', 18));
  party(
    place,
    sprite(
      'drive-in-headflash',
      size / 2 - 74 * k,
      size * 0.86 - 59 * k,
      148 * k,
      38 * k,
      '-74 -19 148 38',
      lights,
      { '--t': '0.1s' }
    ),
    'drive-in-over'
  );
}

/** The rocket, `size` px tall, waiting to go. (`blastOff` sends it off.) */
export const rocketShip = (size) =>
  painted(
    size,
    size,
    sprite(
      'drive-in-hovers',
      0,
      0,
      size,
      size,
      '-52 -46 104 104',
      put(FLAME_OUT, 0, 30, 1.2) + rocket(...ROCKET_COLORS)
    ),
    'drive-in-cut'
  );

/** The rocket flies off, and comes back from below: place is the element it was put in. */
export const blastOff = (place) => play(place, 'drive-in-hovers', 2600);

/** A box of popcorn, `size` px tall; now and then one pops. (`popAll` has it all go up.) */
export const popcornBox = (size) =>
  painted(size, size, popcornPops(size / 2, size * 0.96, size / 96), 'drive-in-cut');

/** The popcorn goes everywhere: place is the element it was put in. */
export function popAll(place) {
  const size = place.querySelector('.drive-in')?.clientWidth;
  if (size)
    party(
      place,
      popcornFlies(seeded(Math.floor(Math.random() * 1e9)), [size / 2, size * 0.36, size / 96], size, size)
    );
}

/** Two dice with twenty sides on their strings, `size` px across, swinging. */
export const dice = (size) =>
  painted(
    size,
    size,
    sprite('drive-in-dice', 0, size * 0.03, size, size, '-43 0 86 86', DICE, { 'transform-origin': '50% 0' })
  );

/** The speedometer, `size` px across. (`speedUp` has its needle swing round.) */
export const speedometer = (size) =>
  painted(
    size,
    size,
    screen(put(GAUGE('00142'), size / 2, size / 2, size / 68)) +
      sprite(
        'drive-in-needle',
        size * 0.147,
        size * 0.147,
        size * 0.706,
        size * 0.706,
        '-24 -24 48 48',
        NEEDLE,
        { '--rest': '-118deg', '--swing': '96deg', '--late': '-.5s' }
      )
  );

/** The needle swings all the way round, and back: place is the element it was put in. */
export function speedUp(place) {
  const it = place.querySelector('.drive-in');
  if (!it || 'fast' in it.dataset || still()) return;
  it.dataset.fast = '';
  setTimeout(() => delete it.dataset.fast, 2700);
}

/** The mirror with a raccoon and a cat in the back seat, and dice swinging from it, in a box of `w` x `h` px. */
export function backSeat(w, h) {
  const k = Math.min(w / 146, h / 148);
  return painted(w, h, mirrorSwings(w / 2, h / 2 - 24 * k, k));
}

/** The moon from the cartoon, `size` px across, winking. */
export const filmMoon = (size) =>
  painted(
    size,
    size,
    sprite('drive-in-turnsup', 0, 0, size, size, '-36 -36 72 72', FILM_MOON) +
      sprite('drive-in-wink', 0, 0, size, size, '-36 -36 72 72', FILM_EYES)
  );

/** The steering wheel, `size` px across. */
export const steeringWheel = (size) =>
  painted(size, size, sprite('', 0, 0, size, size, '-108 -108 216 216', STEERING));

/** The radio, in a box of `w` x `h` px, looking for a station. */
export function carRadio(w, h) {
  const k = Math.min(w / 136, h / 62);
  const [x, y] = [w / 2, h / 2 - k];
  return painted(
    w,
    h,
    screen(put(RADIO, x, y, k)) +
      sprite(
        'drive-in-tunes',
        x - 54 * k,
        y - 18 * k,
        108 * k,
        21 * k,
        '-54 -18 108 21',
        line('M-40-15V1', '#ff6a5a', 1.8),
        { '--x': `${fx(80 * k)}px` }
      )
  );
}

/** The speaker that hangs in the window, `size` px tall, playing. */
export const windowSpeaker = (size) =>
  painted(size, size, speakerPlays(size / 2, size * 0.1, size / 92, 1), 'drive-in-cut');

/** A soda with a straw, `size` px tall. */
export const soda = (size) =>
  painted(size, size, screen(put(SODA, size * 0.48, size * 0.95, (size * 0.9) / 73)));

/** The diner across the road, in a box of `w` x `h` px, its neon humming, under the stars. */
export function dinerAtNight(w, h) {
  const k = Math.min(w / 150, h / 90);
  const [x, y] = [w / 2, h * 0.84];
  const r = seeded(7);
  return painted(
    w,
    h,
    screen(
      block(0, 0, w, h, 'url(#drive-in-night)') +
        starDust(r, 60, () => [r() * w, r() * h * 0.7], [0.7, 2], [0.3, 0.95]) +
        block(0, y, w, h, 'url(#drive-in-ground)') +
        oval(x, y - 14 * k, 100 * k, 'url(#drive-in-cafelight)', 50 * k) +
        put(CAFE, x, y, k)
    ) +
      sprite('drive-in-neon', x - 50 * k, y - 62 * k, 100 * k, 30 * k, '-50 -62 100 30', CAFE_NEON, {
        '--d': '9s',
        '--delay': '-3s',
      }),
    'drive-in-cut'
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

// What each of them wears, and the colour of their paws.
const CLOTHES = {
  lion: ['#5aa9d6', '#f3bd5f'],
  cat: ['#ab93e8', '#f0a04d'],
  mouse: ['#ec6a5e', '#b9bdcd'],
  panda: ['#7cc47f', '#43394a'],
  koala: ['#f6c955', '#94a1b6'],
  bear: ['#8fd0ea', '#9a6540'],
  fox: ['#5aa9d6', '#4a3038'],
  rabbit: ['#f48aa6', '#d2ab8b'],
  pig: ['#8fd0ea', '#f08ba2'],
  frog: ['#f6c955', '#7fc65f'],
  dog: ['#7cc47f', '#f5e0c0'],
  raccoon: ['#ec6a5e', '#4c4353'],
  wolf: ['#f6c955', '#7f8aa6'],
  sheep: ['#ab93e8', '#7d6273'],
  cow: ['#7cc47f', '#fff8ee'],
  elephant: ['#5aa9d6', '#a6b4cb'],
  giraffe: ['#ab93e8', '#f6cb63'],
};

/** One of the animals at the fair (a name in HEADS), head and shoulders, its neck at (0, 0). */
const guest = (who) => area('M-5.5 6Q-5.5 0 0 0Q5.5 0 5.5 6Z', CLOTHES[who][0]) + HEADS[who];

// Where the things that the win needs were drawn: drawScene notes them here, and
// the scene keeps them until its win is played.
const layout = {};

// The letters that LETTERS (drive-in.js) hasn't got, drawn the same way.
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
function neon(d, colour, w = 3) {
  return (
    line(d, colour, w * 4.5, 0.14) +
    line(d, colour, w * 2.4, 0.26) +
    line(d, colour, w) +
    line(d, '#fff', w * 0.4, 0.85)
  );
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

const PARTY = ['#ffd27a', '#ff8fc0', '#8ff0dc', '#ff8573', '#c9b4ff', '#fff6e6'];

/** Where everything at the drive-in goes. hz: the horizon; dash: the top of the dashboard; film: the screen's box. */
function drivePlan(W, H) {
  const M = Math.min(W, H);
  const wide = W > H * 1.15;
  const [cx, cy, q] = letterSpot(W, H);
  const hz = H * (wide ? 0.5 : 0.43);
  const dash = H * (wide ? 0.7 : 0.615);
  const w = wide ? Math.min(W * 0.5, H * 0.74) : Math.min(W * 0.78, H * 0.35);
  const h = w * 0.5625;
  const film = [W * (wide ? 0.5 : 0.475) - w / 2, wide ? H * 0.1 : H * 0.383 - h, w, h];
  // the steering wheel: round the letters on a phone, and in front of you, on the left, on a wide screen
  const steer = wide ? [W * 0.2, H * 0.99, H * 0.4] : [cx, cy, q * 1.22];
  return { W, H, M, wide, hz, dash, film, steer };
}

// It has three shots of 8 seconds, in silvery greys, 160 x 90 each.
const FILM = { light: '#eaf0ff', pale: '#c5d0ec', mid: '#8b99c4', deep: '#46527c', ink: '#1b2140' };

/** A rocket with a mouse in it, 60 tall about (0, 0) and flying up. The colours: its body, the side in shadow, its fins and nose, those in shadow, and the mouse's. */
function rocket(body, shade, fin, dark, mouse) {
  return (
    area('M-9 14Q-20 18-21 32Q-14 25-7 25ZM9 14Q20 18 21 32Q14 25 7 25Z', fin) +
    area('M9 14Q20 18 21 32Q16 27 11 25Z', dark) +
    area('M0-32Q14-16 12 8Q11 20 7 27H-7Q-11 20-12 8Q-14-16 0-32Z', body) +
    area('M0-32Q14-16 12 8Q11 20 7 27H2Q9 6 0-32Z', shade) +
    area('M0-32Q7-24 9.600-14.500Q0-11-9.600-14.500Q-7-24 0-32Z', fin) +
    area('M0-32Q7-24 9.600-14.500Q7-13.300 4.500-12.900Q5-22 0-32Z', dark) +
    area('M-7 27H7L5 31H-5Z', dark) +
    oval(0, -1, 8.2, dark) +
    oval(0, -1, 6.8, '#fff') +
    oval(0, -1, 6.8, mouse, 6.8, 0.24) +
    both(oval(-3.7, -4.2, 2.2, mouse)) +
    oval(0, 0, 4.2, mouse, 3.9) +
    oval(-1.5, -0.7, 0.7, '#1b2140') +
    oval(1.5, -0.7, 0.7, '#1b2140') +
    oval(0, 1.4, 0.9, '#1b2140', 0.7) +
    area('M0 14Q3 16 2.600 27H-2.600Q-3 16 0 14Z', fin)
  );
}

// and the colours that it has once it's out of the film
const ROCKET_COLORS = ['#fff6e6', '#d8c3d6', '#ff5a5f', '#a8323f', '#b9bdcd'];

const FILM_ROCKET = rocket(FILM.light, FILM.pale, FILM.deep, FILM.ink, FILM.mid);

const FLAME_OUT = area('M-5 0Q-8 10 0 22Q8 10 5 0Z', FILM.pale) + area('M-3 0Q-4 6 0 13Q4 6 3 0Z', '#fff');

/** The moon with a face, 60 across about (0, 0). Its eyes are apart: it winks. */
const FILM_MOON =
  oval(0, 0, 30, FILM.light) +
  area('M12-27.500A30 30 0 0 1 12 27.500A34 34 0 0 0 12-27.500Z', FILM.pale) +
  oval(-17, -14, 4, FILM.pale, 3.2) +
  oval(15, 14, 5, FILM.pale, 4) +
  oval(-4, 23, 3, FILM.pale, 2) +
  oval(-13, 6, 4.6, FILM.pale, 3) +
  oval(13, 5, 4.6, FILM.pale, 3) +
  area('M-3.500 2Q0-4 3.500 2Q4 6 0 6T-3.500 2Z', FILM.pale) +
  area('M-10 10Q0 14 10 10Q8 19 0 19T-10 10Z', FILM.ink) +
  area('M-5 17Q0 13.500 5 17Q3 19 0 19T-5 17Z', FILM.mid);

const FILM_EYES = both(oval(-8, -5, 4, '#fff', 5) + oval(-7, -4, 2, FILM.ink, 2.8));

/** The mouse on the moon, in its space suit, 34 tall with its feet at (0, 0). */
const FILM_MOUSE =
  line('M-4-5L-5-1M4-5L5-1', FILM.pale, 4.6) +
  area('M-8-5Q-9-15 0-15T8-5Q4-3 0-3T-8-5Z', FILM.light) +
  line('M-6-12L-13-8M6-12L13-17', FILM.pale, 3.8) +
  block(-4, -11, 8, 5, FILM.mid, 1) +
  both(oval(-6, -28, 4.4, FILM.mid)) +
  oval(0, -22, 9.5, '#fff', 8.8, 0.95) +
  oval(0, -21, 6.6, FILM.mid, 6) +
  oval(-2.4, -22, 1.1, FILM.ink) +
  oval(2.4, -22, 1.1, FILM.ink) +
  oval(0, -19, 1.3, FILM.ink, 1) +
  area('M-7-27Q-4-31 1-30.500Q-4-29-6-24Z', '#fff');

/** Stars for a shot's sky, as one path. */
const filmStars = (r, n) =>
  line(
    Array.from({ length: n }, () => `M${fx(r() * 160)} ${fx(r() * 78)}h.01`).join(''),
    FILM.light,
    1.3,
    0.85
  );

/** The film on its screen: the three shots one after the other, the flicker, and a scratch. */
function film(r, [x, y, w, h]) {
  const k = w / 160;
  /** A shot: what stands still in it, and what moves. */
  const shot = (n, still, moving) =>
    el(
      'drive-in-shot drive-in-full',
      { '--delay': `${n * 8 - 24}s` },
      `<svg class="drive-in-full" viewBox="0 0 160 90">${still}</svg>${moving}`
    );
  /** A piece of a shot: a drawing in its own box [left, top, w, h], about the place (px, py) in the shot. */
  const piece = (cls, px, py, [a, b, c, d], art, z = 1, vars = {}) =>
    sprite(cls, (px + a * z) * k, (py + b * z) * k, c * z * k, d * z * k, `${a} ${b} ${c} ${d}`, art, {
      '--u': `${fx(k)}px`,
      ...vars,
    });
  const night = block(0, 0, 160, 90, FILM.ink);
  // 1: the rocket goes by, and the moon winks at it
  let h1 =
    piece('drive-in-turnsup', 118, 38, [-32, -32, 64, 64], FILM_MOON) +
    piece('drive-in-wink', 118, 38, [-32, -32, 64, 64], FILM_EYES);
  h1 += piece(
    'drive-in-flyby',
    0,
    62,
    [-24, -36, 48, 96],
    `<g transform="rotate(68)">${put(FLAME_OUT, 0, 30, 1)}${FILM_ROCKET}</g>`,
    0.8
  );
  // 2: the mouse hops over the moon
  const craters = [
    [20, 80, 12],
    [64, 85, 16],
    [112, 78, 11],
    [146, 86, 14],
  ]
    .map(([a, b, c]) => oval(a, b, c, FILM.mid, c * 0.26) + oval(a, b + 0.8, c * 0.86, FILM.deep, c * 0.18))
    .join('');
  const land2 =
    night +
    filmStars(r, 40) +
    oval(34, 26, 14, FILM.mid) +
    area('M24 20Q30 14 36 18Q40 22 34 25Q26 28 24 20ZM34 31Q42 28 45 33Q40 40 33 38Z', FILM.light) +
    area('M0 74Q40 66 80 71T160 68V90H0Z', FILM.pale) +
    craters +
    put(FILM_ROCKET, 139, 52, 0.7);
  const h2 = piece('drive-in-hops', 14, 78, [-18, -36, 36, 40], FILM_MOUSE, 1);
  // 3: its title
  const card =
    block(0, 0, 160, 90, FILM.deep) +
    Array.from({ length: 16 }, (_, i) => {
      // (rays behind the name)
      const [a, b] = [(i / 16) * Math.PI * 2, ((i + 0.5) / 16) * Math.PI * 2];
      return area(
        `M80 45L${fx(80 + Math.cos(a) * 100)} ${fx(45 + Math.sin(a) * 100)}L${fx(80 + Math.cos(b) * 100)} ${fx(45 + Math.sin(b) * 100)}Z`,
        FILM.mid,
        0.4
      );
    }).join('') +
    block(7, 25, 146, 40, FILM.ink, 6) +
    `<rect x="9" y="27" width="142" height="36" rx="4.500" style="stroke:${FILM.light};stroke-width:1"/>` +
    put(word('LETTERSPHERE', FILM.light, 4.4), 80, 45, 0.52) +
    line('M80 72h.01M68 72h.01M92 72h.01M80 18h.01M68 18h.01M92 18h.01', FILM.light, 3);
  const h3 =
    piece(
      'drive-in-titled',
      24,
      76,
      [-24, -36, 48, 72],
      `<g transform="rotate(24)">${FILM_ROCKET}</g>`,
      0.42
    ) +
    piece(
      'drive-in-titled',
      136,
      76,
      [-24, -36, 48, 72],
      `<g transform="rotate(-24)">${FILM_ROCKET}</g>`,
      0.42
    );
  return el(
    'drive-in-film',
    { left: `${fx(x)}px`, top: `${fx(y)}px`, width: `${fx(w)}px`, height: `${fx(h)}px` },
    shot(0, card, h3) +
      shot(1, night + filmStars(r, 60), h1) +
      shot(2, land2, h2) +
      '<div class="drive-in-frames drive-in-full"></div><div class="drive-in-scratch"></div>'
  );
}

/** An old car from behind, 132 wide with its wheels on y = 0: [body, darker, its fins]. Its back window is dark; whoever sits in it goes on top. */
const REAR = (body, dark, pale) =>
  oval(0, 0, 70, '#05060f', 6, 0.55) +
  both(block(-55, -17, 19, 18, '#0b0c16', 4)) +
  // the roof and the back window
  area('M-38-58Q-32-82-22-84Q0-88 22-84Q32-82 38-58Z', body) +
  area('M-31-59Q-26-77-19-78.500Q0-81.500 19-78.500Q26-77 31-59Z', '#141a33') +
  // the body, its fins, and the chrome
  area(
    'M-62-14V-44Q-64-60-57-66L-51-56Q-26-62 0-62T51-56L57-66Q64-60 62-44V-14Q60-9 54-9H-54Q-60-9-62-14Z',
    body
  ) +
  area('M-62-14V-28Q0-22 62-28V-14Q60-9 54-9H-54Q-60-9-62-14Z', dark) +
  area('M-57-66L-51-56Q-26-62 0-62T51-56L57-66Q58-62 53-53Q26-59 0-59T-53-53Q-58-62-57-66Z', pale) +
  line('M-46-50Q0-56 46-50', dark, 1.2, 0.8) +
  block(-13, -36, 26, 11, '#e9dcc0', 1.5) +
  line('M-9-30.500H9', '#46527c', 3, 0.7) +
  block(-66, -20, 132, 8.5, '#c4cfe4', 4) +
  block(-66, -20, 132, 3, '#f4f8ff', 1.5) +
  both(
    oval(-55, -40, 6.5, '#5b0f1c', 7.5) + oval(-55, -40, 4.6, '#ff3f3f', 5.6) + oval(-56, -42, 1.7, '#ffc2b5')
  );

/** The same car with its roof down: whoever sits in it goes between these two. */
const OPEN_REAR = (body, dark, pale) => [
  oval(0, 0, 70, '#05060f', 6, 0.55) +
    both(block(-55, -17, 19, 18, '#0b0c16', 4)) +
    area('M-40-62Q-36-78-32-79H32Q36-78 40-62Z', '#9fb0d6', 0.3) +
    line('M-40-62Q-36-78-32-79H32Q36-78 40-62', '#c4cfe4', 1.8),
  area('M-46-54Q-46-66-38-66H-6Q-2-66-2-60V-50H-46ZM46-54Q46-66 38-66H6Q2-66 2-60V-50H46Z', '#efe4cc') +
    area(
      'M-62-14V-44Q-64-60-57-66L-51-54Q-26-58 0-58T51-54L57-66Q64-60 62-44V-14Q60-9 54-9H-54Q-60-9-62-14Z',
      body
    ) +
    area('M-62-14V-28Q0-22 62-28V-14Q60-9 54-9H-54Q-60-9-62-14Z', dark) +
    area('M-57-66L-51-54Q-26-58 0-58T51-54L57-66Q58-62 53-51Q26-55 0-55T-53-51Q-58-62-57-66Z', pale) +
    block(-13, -36, 26, 11, '#e9dcc0', 1.5) +
    line('M-9-30.500H9', '#46527c', 3, 0.7) +
    block(-66, -20, 132, 8.5, '#c4cfe4', 4) +
    block(-66, -20, 132, 3, '#f4f8ff', 1.5) +
    both(
      oval(-55, -40, 6.5, '#5b0f1c', 7.5) +
        oval(-55, -40, 4.6, '#ff3f3f', 5.6) +
        oval(-56, -42, 1.7, '#ffc2b5')
    ),
];

/** A pickup from behind, its tailgate down: whoever sits in the back goes on top. */
const TRUCK = (body, dark, pale) =>
  oval(0, 0, 66, '#05060f', 6, 0.55) +
  both(block(-54, -20, 18, 21, '#0b0c16', 4)) +
  area('M-40-62Q-37-94-30-96Q0-100 30-96Q37-94 40-62Z', body) +
  area('M-32-66Q-30-88-25-89.500Q0-92.500 25-89.500Q30-88 32-66Z', '#141a33') +
  area('M-60-14V-56Q-60-62-54-62H-46V-26H46V-62H54Q60-62 60-56V-14Z', body) +
  area('M-46-56H46V-24H-46Z', dark) +
  area('M-60-56Q-60-62-54-62H-46V-58H-56ZM60-56Q60-62 54-62H46V-58H56Z', pale) +
  // hay, and a blanket over it
  area('M-44-24V-34Q-36-40-28-36Q-18-42-8-37Q4-42 14-37Q26-42 34-36Q42-38 44-32V-24Z', '#d9b45e') +
  line('M-38-36L-34-28M-22-38L-24-29M-4-38L-8-30M12-38L16-30M28-38L24-30M38-35L40-28', '#a9823a', 1.6) +
  area('M-60-26H60V-12Q60-9 56-9H-56Q-60-9-60-12Z', body) +
  area('M-60-18H60V-12Q60-9 56-9H-56Q-60-9-60-12Z', dark) +
  block(-12, -24, 24, 10, '#e9dcc0', 1.5) +
  both(block(-58, -42, 8, 13, '#5b0f1c', 2) + block(-57, -41, 6, 11, '#ff3f3f', 1.5));

// the digits on the dice, each 6 wide and 12 tall about (0, 0)
const DIGITS = {
  0: 'M0-6Q3-6 3 0T0 6T-3 0T0-6Z',
  1: 'M-2-3.500L.5-6V6',
  2: 'M-3-3.200Q-3-6 0-6T3-3Q3-.6-3 6H3',
  3: 'M-2.800-5Q-1.600-6 0-6Q3-6 3-3T0 0Q3 0 3 3T0 6Q-1.800 6-3 4.600',
  4: 'M1.500 6V-6L-3.200 2.600H3.200',
  7: 'M-3-6H3L-1 6',
  8: 'M0 0Q-2.700 0-2.700-3T0-6T2.700-3T0 0Q-3 0-3 3T0 6T3 3T0 0Z',
  9: 'M3-2.600Q3 .6 0 .6T-3-2.700T0-6T3-2.600Q3 3-1.600 6',
};

/** A number in those, its middle at (0, 0). */
function numeral(n, colour, w) {
  return [...`${n}`]
    .map((c, i, all) => put(line(DIGITS[c], colour, w), (i - (all.length - 1) / 2) * 8, 0, 1))
    .join('');
}

/**
 * A die with twenty sides, 30 tall about (0, 0), looking straight at one of them. numbers: the one on it, and
 * the three next to it (from the right, clockwise). colours: its own, from light to dark, and the numbers'.
 */
function d20(numbers, colours, ink) {
  /** A corner: `q` out from the middle, `a` degrees round from the top. */
  const at = (q, a) => [Math.sin((a * Math.PI) / 180) * q, -Math.cos((a * Math.PI) / 180) * q];
  const [out, near] = [15, 15 * 0.618]; // (how far out its corners are, and those of the side that faces us)
  /** A side, by its three corners. */
  const side = (corners, tone) =>
    poly(corners, `fill:${colours[tone]};stroke:${colours[3]};stroke-width:.5;stroke-linejoin:round`);
  const inner = [0, 120, 240].map((a) => at(near, a));
  let h = '';
  [0, 1, 2].forEach((k) => {
    // (two sides at each of its three corners, and the one between this corner and the next)
    const a = k * 120;
    const next = inner[(k + 1) % 3];
    h += side([inner[k], at(out, a), at(out, a - 60)], [1, 2, 1][k]);
    h += side([inner[k], at(out, a), at(out, a + 60)], [1, 3, 2][k]);
    h += side([inner[k], next, at(out, a + 60)], [1, 2, 0][k]);
    const [x, y] = at(out * 0.68, a + 60);
    h += `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${a + 60 - 180}) scale(.3)">${numeral(numbers[k + 1], ink, 2.2)}</g>`;
  });
  return h + side(inner, 0) + put(numeral(numbers[0], ink, 2.1), 0, 1.2, 0.56);
}

/** A pair of them on their strings, hanging from (0, 0): 46 wide and 80 tall. (On a real one, these are the numbers beside the 20 and the 1.) */
const DICE =
  line('M0 0L-10 36M0 0L11 46', '#e9dcc0', 1) +
  put(d20([20, 8, 14, 2], ['#fff6e6', '#f0dfcd', '#d6bfc0', '#b79fae'], '#d3323f'), -10, 48, 1) +
  `<g transform="translate(12 60) rotate(14)">${d20([1, 7, 13, 19], ['#e8505a', '#d3323f', '#a82434', '#7d1a2a'], '#fff6e6')}</g>`;

/** The mirror's frame, 128 x 40 about (0, 0), and what's seen in it: the back seat and the road behind. */
const MIRROR_BACK =
  line('M0-22V-40', '#8b99c4', 6) +
  block(-66, -22, 132, 44, '#8b99c4', 16) +
  block(-66, -22, 132, 22, '#dfe7fb', 16, 0.9) +
  block(-62, -18.5, 124, 37, '#10142c', 13) +
  area('M-46-14Q0-19 46-14L52 5H-52Z', '#26305c') +
  line('M-30-10h.01M-12-12h.01M10-8h.01M28-11h.01M40-5h.01M-40-3h.01', '#cfe0ff', 1.2, 0.9) +
  area('M-62 6Q0-1 62 6V8Q62 18.500 50 18.500H-50Q-62 18.500-62 8Z', '#7d1d2b');

const MIRROR_FRONT = area(
  'M-50-18.500H-34L-48 18.500H-50Q-62 18.500-62 8V-6Q-62-18.500-50-18.500ZM-24-18.500H-18L-32 18.500H-38Z',
  '#fff',
  0.13
);

/** Popcorn in its box, 44 wide and 74 tall on (0, 0). */
const POPCORN = (() => {
  // the heap: puffs, each with a darker side
  const puffs = [
    [-15, -52],
    [-5, -56],
    [6, -55],
    [16, -51],
    [-10, -62],
    [1, -65],
    [11, -61],
    [-1, -72],
    [-18, -57],
    [19, -56],
  ];
  return (
    puffs.map(([x, y]) => oval(x, y, 7, '#e9c97c')).join('') +
    puffs.map(([x, y]) => oval(x - 1.2, y - 1.2, 5.6, '#fff6dc')).join('') +
    line('M-12-53h.01M4-58h.01M13-54h.01M-6-64h.01M6-67h.01', '#f0b93f', 2.6) +
    area('M-22-50H22L17 0H-17Z', '#fff6e6') +
    area(
      'M-22-50H-13.200L-10.200 0H-17ZM-4.400-50H4.400L3.400 0H-3.400ZM13.200-50H22L17 0H10.200Z',
      '#d3323f'
    ) +
    area('M10-50H22L17 0H8Z', '#1a0a20', 0.25) +
    line(
      'M-22-50Q-19.500-46-17.600-50T-13.200-50T-8.800-50T-4.400-50T0-50T4.400-50T8.800-50T13.200-50T17.600-50T22-50',
      '#fff6e6',
      2.4
    )
  );
})();

// one that has popped, about (0, 0)
const PUFF = oval(0, 0, 6, '#e9c97c') + oval(-1, -1, 5, '#fff6dc');

/** The speaker that hangs in the window, 44 wide and 62 tall from its hook at (0, 0). */
const SPEAKER =
  line('M-4 52Q-14 90-30 120', '#151a33', 3.4) +
  area('M-6-6H6V10H-6Z', '#5a668f') +
  block(-22, 4, 44, 52, '#5a668f', 9) +
  block(-22, 4, 44, 48, '#aeb9d8', 9) +
  block(-19, 7, 38, 5, '#e6ecfb', 2.5) +
  oval(0, 27, 14.5, '#3a4468') +
  [0, 1, 2, 3, 4]
    // (one slot of the grille)
    .map((i) =>
      line(
        `M${-Math.sqrt(170 - (i * 5 - 10) ** 2).toFixed(1)} ${17 + i * 5}H${Math.sqrt(170 - (i * 5 - 10) ** 2).toFixed(1)}`,
        '#c5d0ec',
        1.8
      )
    )
    .join('') +
  oval(0, 46, 4, '#d3323f') +
  line('M0 46L2.400 43.600', '#fff', 1.2);

/** A soda with a straw, 30 wide and 60 tall on (0, 0). */
const SODA =
  line('M3-44L9-70', '#fff6e6', 3.6) +
  line('M4.200-49L5.200-53M6.600-59.500L7.600-64', '#d3323f', 3.6) +
  area('M-15-44H15L11 0H-11Z', '#2f8f8c') +
  area('M4-44H15L11 0H5Z', '#144a52', 0.7) +
  area('M-14-32H14L13-20H-13Z', '#fff6e6') +
  put(area('M0-10L3-3H10L4 1L6.500 8.500L0 4L-6.500 8.500L-4 1L-10-3H-3Z', '#d3323f'), 0, -26, 0.5) +
  block(-17, -48, 34, 5, '#e6ecfb', 2);

/** The steering wheel, its middle at (0, 0) and its rim 100 out: ivory and chrome, with a star in the middle. */
const STEERING = (() => {
  /** A ring `w` thick round the middle. */
  const ring1 = (q, colour, w, o = 1) =>
    `<circle r="${q}" style="stroke:${colour};stroke-width:${w}${o < 1 ? `;stroke-opacity:${o}` : ''}"/>`;
  // grips for the fingers, on the inside of the rim
  let grips = '';
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    grips += `M${fx(Math.cos(a) * 87.6)} ${fx(Math.sin(a) * 87.6)}L${fx(Math.cos(a) * 90.6)} ${fx(Math.sin(a) * 90.6)}`;
  }
  const spoke =
    area('M-88-5Q-50-7-22-13V13Q-50 9-88 7Z', '#cbbd9f') +
    area('M-88-5Q-50-7-22-13V-6Q-50-1-88 0Z', '#efe4cc');
  return (
    both(spoke) +
    area('M-9 20Q-5 50-7 88H7Q5 50 9 20Z', '#cbbd9f') +
    area('M-9 20Q-5 50-7 88H-1Q-1 50-1 20Z', '#efe4cc') +
    // the ring for the horn
    ring1(56, '#1b2140', 5.4, 0.45) +
    ring1(56, '#8b99c4', 4) +
    ring1(56.8, '#f4f8ff', 1.3) +
    oval(0, 0, 25, '#8b99c4') +
    oval(0, 0, 23, '#f4f8ff') +
    oval(0, 0, 20.5, '#7d1d2b') +
    area(
      'M0-15L4.300-4.800L15-4.800L6.500 2.200L9.600 13L0 6.500L-9.600 13L-6.500 2.200L-15-4.800L-4.300-4.800Z',
      '#ffd27a'
    ) +
    // the rim
    ring1(94, '#0a0c1a', 14.5, 0.45) +
    ring1(94, '#b3a584', 12.4) +
    ring1(94.6, '#efe4cc', 9.6) +
    ring1(97, '#fffaf0', 2, 0.85) +
    line(grips, '#8f8262', 2) +
    ring1(100, '#6f6448', 0.9, 0.8)
  );
})();

/** A dial that glows, 60 across about (0, 0): marks from left over the top to the right, and with `miles`, how far the car has been. Its needle is apart (NEEDLE). */
const GAUGE = (miles) =>
  oval(0, 0, 30, '#8b99c4') +
  oval(0, 0, 28, '#f4f8ff', 28, 0.7) +
  oval(0, 0, 26.5, '#0f1a2c') +
  oval(0, 0, 26.5, 'url(#drive-in-dialglow)') +
  Array.from({ length: 21 }, (_, i) => {
    // (one mark, every fifth a long one)
    const a = ((-210 + i * 12) * Math.PI) / 180;
    const [c, s, long] = [Math.cos(a), Math.sin(a), i % 5 ? 21.5 : 18.5];
    return line(`M${fx(c * 24)} ${fx(s * 24)}L${fx(c * long)} ${fx(s * long)}`, '#aef3e0', i % 5 ? 0.8 : 1.5);
  }).join('') +
  (miles
    ? [...miles]
        .map(
          (n, i) =>
            block(-14.6 + i * 6, 9.4, 5.2, 8, '#dff5ec', 0.8) +
            put(numeral(n, '#14302f', 1.8), -12 + i * 6, 13.4, 0.46)
        )
        .join('')
    : // (or a petrol pump)
      area('M-4.500 17V9.500Q-4.500 8.500-3.500 8.500H1.500Q2.500 8.500 2.500 9.500V17Z', '#aef3e0', 0.75) +
      block(-3, 10, 4, 2.6, '#10202c') +
      line('M2.500 12.500H4V15.500Q5.500 16.500 5.500 14.500V10.500L4 9', '#aef3e0', 0.9, 0.75));

/** The needle of a dial, on its middle at (0, 0), pointing up. */
const NEEDLE =
  area('M-1.500 5L-.5-21H.5L1.500 5Z', '#ff6a5a') + oval(0, 0, 3.6, '#f4f8ff') + oval(0, 0, 2, '#8b99c4');

/** The radio, 120 x 44 about (0, 0): its dial glows, with keys below. The needle is apart. */
const RADIO =
  block(-62, -24, 124, 50, '#8b99c4', 6) +
  block(-62, -24, 124, 24, '#f4f8ff', 6, 0.75) +
  block(-59, -21, 118, 44, '#10142c', 4) +
  block(-54, -17, 108, 19, '#2b4a3a', 2) +
  block(-54, -17, 108, 19, 'url(#drive-in-dialglow)', 2) +
  line(
    'M-48-4V-8M-40-4V-6M-32-4V-6M-24-4V-8M-16-4V-6M-8-4V-6M0-4V-8M8-4V-6M16-4V-6M24-4V-8M32-4V-6M40-4V-6M48-4V-8',
    '#c9ffe9',
    1.1
  ) +
  [-44, -22, 0, 22, 44]
    .map((x) => block(x - 9, 7, 18, 10, '#5a668f', 2) + block(x - 9, 7, 18, 7, '#e9dcc0', 2))
    .join('');

/** The diner across the road: a low building with lit windows and a red stripe, 120 wide on (0, 0). Its neon is apart. */
const CAFE =
  area('M-60 0V-24Q-60-30-54-30H54Q60-30 60-24V0Z', '#2b6b72') +
  area('M-60-24Q-60-30-54-30H54Q60-30 60-24V-22H-60Z', '#dfe7fb') +
  [-48, -30, -12, 18, 36].map((a) => block(a, -19, 14, 10, '#ffd98f', 1)).join('') +
  block(5, -20, 9, 20, '#ffb45e', 1) +
  block(-60, -6, 65, 2.4, '#ff5a5f') +
  block(14, -6, 46, 2.4, '#ff5a5f') +
  line('M-34-30V-42M34-30V-42', '#dfe7fb', 1.5);

const CAFE_NEON =
  neon('M-42-53H42M-36-46H36', '#ff7aa8', 1.8) + put(word('DINER', '#9af5e6', 3.4), 0, -47, 0.56);

/** What's outside: the night, hills and trees, the big screen on its frame, and the diner across the road. */
function driveNight(r, p) {
  const {
    W,
    H,
    M,
    wide,
    hz,
    dash,
    film: [x, y, w, h],
  } = p;
  let s = block(0, 0, W, hz + 4, 'url(#drive-in-night)');
  // the Milky Way: soft clouds and a lot of small stars, from the lower left to the upper right
  for (let i = 0; i < 9; i++) {
    const t = (i + between(r, 0, 0.6)) / 9;
    s += oval(
      W * (t * 1.2 - 0.1),
      hz * (0.86 - t * 0.9) + between(r, -0.04, 0.04) * H,
      M * between(r, 0.16, 0.3),
      'url(#drive-in-milky)',
      M * between(r, 0.08, 0.13)
    );
  }
  s += starDust(r, wide ? 230 : 170, () => [r() * W, r() * hz * 0.96], [0.7, 2.3], [0.25, 0.95]);
  s += starDust(
    r,
    90,
    () => {
      // (a place along the Milky Way)
      const t = r();
      return [W * (t * 1.2 - 0.1), hz * (0.86 - t * 0.9) + (r() + r() - 1) * M * 0.14];
    },
    [0.6, 1.3],
    [0.3, 0.8]
  );
  /** A row of hills. */
  const hills = (up, colour, step) => {
    let d = `M-5 ${fx(hz + 4)}`;
    for (let a = 0; a <= W + step; a += step)
      d += `Q${fx(a + step * 0.5)} ${fx(hz - M * up * between(r, 0.5, 1.3))} ${fx(a + step)} ${fx(hz - M * up * between(r, 0.15, 0.5))}`;
    return area(`${d}V${fx(hz + 5)}Z`, colour);
  };
  s += hills(0.13, '#1c2450', M * 0.36) + hills(0.07, '#141a3c', M * 0.24);
  // the diner
  const t = w * 0.02; // (how wide the screen's frame is)
  let dk = (M * (wide ? 0.2 : 0.205)) / 120;
  const cafeX = W * (wide ? 0.86 : 0.845);
  // (where its sign would reach over the screen, it's small enough to stand below it)
  if (cafeX - 56 * dk < x + w + t) dk = Math.min(dk, (hz + 3 - (y + h + t)) / 61);
  const at = (p.cafe = [cafeX, hz + 3, dk]);
  s += oval(at[0], at[1] - 14 * dk, 120 * dk, 'url(#drive-in-cafelight)', 56 * dk);
  s += put(CAFE, ...at);
  // the screen: its frame and its legs
  s += [0.12, 0.37, 0.63, 0.88]
    .map(
      // (one leg of the screen, with its strut)
      (a) =>
        block(x + w * a - t * 0.7, y + h, t * 1.4, hz - y - h + H * 0.02, '#0c1028') +
        line(
          `M${fx(x + w * a)} ${fx(y + h)}L${fx(x + w * (a + (a < 0.5 ? 0.12 : -0.12)))} ${fx(hz + H * 0.01)}`,
          '#0c1028',
          t * 0.8
        )
    )
    .join('');
  s +=
    block(x - t, y - t, w + t * 2, h + t * 2, '#0c1028', 3) +
    block(x - t * 0.45, y - t * 0.45, w + t * 0.9, h + t * 0.9, '#dfe7fb', 2) +
    block(x, y, w, h, FILM.ink);
  // the ground, in rows, with the posts for the speakers
  s += block(0, hz, W, dash - hz + 30, 'url(#drive-in-ground)');
  for (const [k, o] of [
    [0.1, 0.2],
    [0.27, 0.24],
    [0.55, 0.3],
  ])
    s += area(
      `M0 ${fx(hz + (dash - hz) * k)}Q${fx(W / 2)} ${fx(hz + (dash - hz) * (k - 0.03))} ${W} ${fx(hz + (dash - hz) * k)}v${fx(M * 0.02 * (0.4 + k * 2))}Q${fx(W / 2)} ${fx(hz + (dash - hz) * (k + 0.03))} 0 ${fx(hz + (dash - hz) * k + M * 0.012)}Z`,
      '#3a4478',
      o
    );
  // trees at both sides
  for (const side of [0, 1])
    for (let i = 0; i < (wide ? 9 : 5); i++) {
      const tx = side ? W - (wide ? W * 0.27 : W * 0.24) - i * M * 0.05 : i * M * 0.052 - M * 0.01;
      if (side && !wide) break;
      const th = M * between(r, 0.07, 0.13) * (wide ? 1.1 : 1);
      s += area(
        `M${fx(tx)} ${fx(hz - th)}L${fx(tx + th * 0.24)} ${fx(hz + 5)}H${fx(tx - th * 0.24)}Z`,
        i % 2 ? '#0c1130' : '#10163a'
      );
    }
  return s;
}

/** A row of cars: [which kind, where across (0 to 1), who's in it, its colours] each, with their wheels at `foot` and `k` px to a unit. Where they are goes into `tails`. */
function carRow(list, W, foot, k, i0, tails) {
  let h = '';
  list.forEach(([kind, x, who, colours], i) => {
    // (one car)
    const cx = x * W;
    tails.push([cx, foot, k]);
    /** A picture of the whole car. */
    const whole = (art, cls = '') =>
      sprite(cls, cx - 70 * k, foot - 104 * k, 140 * k, 112 * k, '-70 -104 140 112', art);
    const [low, z] = kind === 'truck' ? [-52, 2.7] : kind === 'open' ? [-68, 2.7] : [-61, 2.2];
    const heads = who
      .map((name, j) => {
        // (its head and shoulders, behind the seat)
        const hx =
          cx + (who.length === 1 ? 0 : (j - (who.length - 1) / 2) * (kind === 'truck' ? 34 : 30)) * k;
        const u = z * k;
        return sprite(
          'drive-in-looks',
          hx - 12 * u,
          foot + low * k - 18 * u,
          24 * u,
          (kind === 'truck' ? 33 : 24) * u,
          `-12 -18 24 ${kind === 'truck' ? 33 : 24}`,
          BACKS[name][0],
          {
            'transform-origin': `50% ${kind === 'truck' ? 88 : 80}%`,
            '--turn': deg(1.6 + ((i + j) % 3)),
            '--d': `${fx(2.6 + ((i * 2 + j * 3 + i0) % 5) * 0.6)}s`,
            '--delay': `${fx(-(i + j * 1.7 + i0))}s`,
            '--late': `${fx(((i * 3 + j * 2 + i0) % 5) * 0.09)}s`,
          }
        );
      })
      .join('');
    if (kind === 'open') {
      const [behind, front] = OPEN_REAR(...colours);
      h += whole(behind) + heads + whole(front);
    } else if (kind === 'truck') h += whole(TRUCK(...colours)) + heads;
    else
      h +=
        whole(REAR(...colours)) +
        `<div class="drive-in-inside" style="left:${fx(cx - 30 * k)}px;top:${fx(foot - 80 * k)}px;width:${fx(60 * k)}px;height:${fx(21 * k)}px"><div class="drive-in-full" style="left:${fx(-cx + 30 * k)}px;top:${fx(-foot + 80 * k)}px">${heads}</div></div>`;
  });
  return h;
}

/** Our own car, from the driver's seat: its hood, the frame round the windshield, and the dashboard. */
function ourCar(p) {
  const {
    W,
    H,
    M,
    wide,
    dash,
    steer: [sx, sy, sq],
  } = p;
  const rise = M * (wide ? 0.085 : 0.1); // how far the hood shows over the dashboard
  let h = area(
    `M${fx(-W * 0.02)} ${fx(dash + 12)}V${fx(dash - rise * 0.35)}Q${fx(W * 0.16)} ${fx(dash - rise * 0.98)} ${fx(W * 0.5)} ${fx(dash - rise)}T${fx(W * 1.02)} ${fx(dash - rise * 0.35)}V${fx(dash + 12)}Z`,
    'url(#drive-in-hood)'
  );
  h +=
    area(
      `M${fx(W * 0.4)} ${fx(dash + 12)}L${fx(W * 0.455)} ${fx(dash - rise * 0.98)}Q${fx(W * 0.5)} ${fx(dash - rise * 1.2)} ${fx(W * 0.545)} ${fx(dash - rise * 0.98)}L${fx(W * 0.6)} ${fx(dash + 12)}Z`,
      '#5c1522'
    ) +
    line(
      `M${fx(W * 0.4)} ${fx(dash + 12)}L${fx(W * 0.455)} ${fx(dash - rise * 0.98)}M${fx(W * 0.6)} ${fx(dash + 12)}L${fx(W * 0.545)} ${fx(dash - rise * 0.98)}`,
      '#e08a94',
      1.4,
      0.45
    );
  // a chrome rocket on it
  h += put(
    area('M0-26Q5-18 5-8L12 4H4L3 8H-3L-4 4H-12L-5-8Q-5-18 0-26Z', '#8b99c4') +
      area('M0-26Q-5-18-5-8L-12 4H-4L-3 8H0Z', '#f4f8ff'),
    W * 0.5,
    dash - rise * 1.16,
    M * (wide ? 0.0016 : 0.0021)
  );
  // the windshield's frame
  const post = M * (wide ? 0.06 : 0.05);
  const bar = area(`M0 0H${W}V${fx(M * 0.035)}Q${fx(W / 2)} ${fx(M * 0.065)} 0 ${fx(M * 0.035)}Z`, '#0c0e20');
  const posts = [1, -1].map((s) => {
    // (one side of it)
    const at = (x) => fx(s > 0 ? x : W - x);
    return (
      area(
        `M${at(0)} 0H${at(post * 0.4)}Q${at(post * 0.5)} ${fx(dash * 0.5)} ${at(post * 1.5)} ${fx(dash + 14)}H${at(0)}Z`,
        '#0c0e20'
      ) +
      line(
        `M${at(post * 0.42)} 0Q${at(post * 0.52)} ${fx(dash * 0.5)} ${at(post * 1.52)} ${fx(dash + 14)}`,
        '#8b99c4',
        M * 0.005,
        0.8
      )
    );
  });
  // the dashboard: its padded top, and painted metal with a strip of chrome
  h +=
    area(`M0 ${fx(dash)}Q${fx(W / 2)} ${fx(dash - M * 0.035)} ${W} ${fx(dash)}V${H}H0Z`, '#1a0d1c') +
    area(
      `M0 ${fx(dash + 1)}Q${fx(W / 2)} ${fx(dash - M * 0.034)} ${W} ${fx(dash + 1)}V${fx(dash + 5)}Q${fx(W / 2)} ${fx(dash - M * 0.026)} 0 ${fx(dash + 5)}Z`,
      '#8fa0d8',
      0.5
    );
  const face = dash + M * 0.045;
  h += area(
    `M0 ${fx(face)}Q${fx(W / 2)} ${fx(face - M * 0.03)} ${W} ${fx(face)}V${H}H0Z`,
    'url(#drive-in-dashpaint)'
  );
  const strip1 = face + (H - face) * (wide ? 0.6 : 0.5);
  h +=
    block(0, strip1, W, H - strip1, '#efe4cc') + block(0, strip1, W, H - strip1, 'url(#drive-in-dashshade)');
  h += block(0, strip1 - M * 0.012, W, M * 0.02, 'url(#drive-in-chrome)');
  for (let x = M * 0.02; x < W; x += M * 0.03)
    h += line(`M${fx(x)} ${fx(strip1 + M * 0.03)}V${H}`, '#6f6448', 1.2, 0.4);
  // the column that the steering wheel is on
  h += area(
    `M${fx(sx - sq * 0.16)} ${fx(sy)}L${fx(sx - sq * 0.24)} ${H}H${fx(sx + sq * 0.24)}L${fx(sx + sq * 0.16)} ${fx(sy)}Z`,
    '#3f0f1a'
  );
  p.face = face;
  p.strip1 = strip1;
  // (the frame comes in three narrow pieces: as one, it'd be a layer as big as the window, nearly all of it empty)
  const side = post * 1.62;
  p.frame = [
    [bar, 0, W, M * 0.052],
    [posts[0], 0, side, dash],
    [posts[1], W - side, side, dash],
  ]
    // (one of the pieces: what's in it, how far across, how wide, how tall)
    .map(([art, x, w, h1]) =>
      stays(sprite('drive-in-pillar', x, 0, w, h1, [x, 0, w, h1].map(fx).join(' '), art))
    )
    .join('');
  p.hood = dash - rise * 1.75;
  return h;
}

/** The box of popcorn on (x, y), one of which pops up now and then. */
const popcornPops = (x, y, k) =>
  sprite('drive-in-pop', x - 7 * k, y - 76 * k, 14 * k, 14 * k, '-7 -7 14 14', PUFF, {
    '--dx': `${fx(9 * k)}px`,
    '--dy': `${fx(-46 * k)}px`,
  }) + sprite('', x - 26 * k, y - 82 * k, 52 * k, 84 * k, '-26 -82 52 84', POPCORN);

/** The speaker on its hook at (x, y), its sound coming out in rings. side: 1, or -1 for its cord on the other side. */
function speakerPlays(x, y, k, side) {
  let h = '';
  h += sprite('', x - 40 * k, y - 8 * k, 80 * k, 130 * k, '-40 -8 80 130', put(SPEAKER, 0, 0, side, 1));
  for (let i = 0; i < 2; i++)
    h += sprite(
      'drive-in-sound',
      x - 34 * k,
      y - 7 * k,
      68 * k,
      68 * k,
      '-34 -34 68 68',
      `<circle r="28" style="stroke:#dfe7fb;stroke-width:2"/>`,
      { '--delay': `${-i * 1.5}s` }
    );
  return h;
}

/** The mirror with the two in the back seat, and the dice that hang from it, about (x, y). */
function mirrorSwings(x, y, k) {
  let h = '';
  h += sprite('drive-in-dice', x - 30 * k, y + 16 * k, 60 * k, 80 * k, '-30 0 60 80', DICE, {
    'transform-origin': '50% 0',
  });
  h += sprite('', x - 68 * k, y - 42 * k, 136 * k, 66 * k, '-68 -42 136 66', MIRROR_BACK);
  h += `<div class="drive-in-glass" style="left:${fx(x - 62 * k)}px;top:${fx(y - 18.5 * k)}px;width:${fx(124 * k)}px;height:${fx(37 * k)}px">`;
  [-26, 26].forEach(
    // (one of the two)
    (a, i) =>
      (h += sprite(
        'drive-in-kid',
        (62 + a - 20) * k,
        3 * k,
        40 * k,
        46 * k,
        '-10.500 -11 21 24',
        guest(i ? 'cat' : 'raccoon'),
        { '--d': `${2.6 + i * 0.7}s`, '--delay': `${-i * 1.1}s` }
      ))
  );
  h +=
    `${sprite('', 50 * k, 9 * k, 24 * k, 40 * k, '-26 -80 52 84', POPCORN)}</div>` +
    sprite('', x - 68 * k, y - 42 * k, 136 * k, 66 * k, '-68 -42 136 66', MIRROR_FRONT);
  return h;
}

/** The popcorn that goes up all over the car in the win, from its box at (x, y). */
function popcornFlies(r, [x, y, k], W, H) {
  let pop = '';
  for (let i = 0; i < 12; i++) {
    const s = 14 * k * between(r, 0.85, 1.3);
    pop += sprite(
      'drive-in-bursts',
      x - s / 2 + between(r, -14, 14) * k,
      y - s / 2,
      s,
      s,
      '-7 -7 14 14',
      PUFF,
      {
        '--dx': `${fx(-between(r, -0.12, 0.62) * W)}px`,
        '--up': `${fx(-between(r, 0.12, 0.42) * H)}px`,
        '--down': `${fx(H * 0.5)}px`,
        '--turn': deg(between(r, -500, 500)),
        '--t': `${fx(0.4 + (i % 9) * 0.2)}s`,
      }
    );
  }
  return pop;
}

/** The way the rocket goes in the win: `at(t)` is where it is at t (0 to 1), as [x, y, how tall it is]. It comes out of the film, loops over the cars and goes off over our heads. */
function rocketWay({ W, H, M, wide, film: [x, y, w, h] }) {
  const tall = M * (wide ? 0.3 : 0.4);
  const stops = [
    [x + w * 0.45, y + h * 0.62, w * 0.24],
    [x + w * 0.62, y + h * 0.4, w * 0.3],
    [W * 0.86, H * (wide ? 0.3 : 0.32), tall * 0.62],
    [W * 0.8, H * (wide ? 0.56 : 0.5), tall * 0.75],
    [W * 0.42, H * (wide ? 0.6 : 0.535), tall * 0.86],
    [W * 0.12, H * (wide ? 0.42 : 0.42), tall * 0.95],
    [W * 0.24, H * 0.2, tall * 1.1],
    [W * 0.62, H * (wide ? 0.2 : 0.22), tall * 1.5],
    [W * 1.12, H * -0.12, tall * 2.3],
    [W * 1.5, H * -0.4, tall * 2.8],
  ];
  return (t) => {
    // (a smooth line through the stops)
    const u = Math.min(0.9999, Math.max(0, t)) * (stops.length - 1);
    const i = Math.floor(u);
    const f = u - i;
    /** The stop `n` places on, or the last one there is. */
    const stop = (n) => stops[Math.min(stops.length - 1, Math.max(0, i + n))];
    return [0, 1, 2].map((k) => {
      // (across, down and size, each by itself)
      const [a, b, c, d] = [-1, 0, 1, 2].map((n) => stop(n)[k]);
      return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)));
    });
  };
}

const DRIVE_PAINT =
  lin('drive-in-night', [
    [0, '#070a1e'],
    [0.5, '#101a44'],
    [0.85, '#263a78'],
    [1, '#4a5a9a'],
  ]) +
  // (the light from the screen in the win: it fades from the middle of the drawing)
  '<radialGradient id="drive-in-filmray" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="100"><stop offset="0" stop-color="#eaf0ff" stop-opacity=".46"/><stop offset=".45" stop-color="#b9caff" stop-opacity=".16"/><stop offset="1" stop-color="#b9caff" stop-opacity="0"/></radialGradient>' +
  rad('drive-in-headlamp', [
    [0, '#fff3c4', 0.9],
    [0.4, '#ffe08f', 0.45],
    [1, '#ffe08f', 0],
  ]) +
  rad('drive-in-redlight', [
    [0, '#ffd9cf'],
    [0.25, '#ff5a4a', 0.9],
    [1, '#ff3f3f', 0],
  ]) +
  rad('drive-in-milky', [
    [0, '#8fa4e6', 0.26],
    [0.5, '#7a8fd6', 0.1],
    [1, '#7a8fd6', 0],
  ]) +
  lin('drive-in-ground', [
    [0, '#2a3466'],
    [0.3, '#1a2148'],
    [1, '#0d1128'],
  ]) +
  rad('drive-in-cafelight', [
    [0, '#ffb98a', 0.55],
    [0.4, '#ff7aa8', 0.2],
    [1, '#ff7aa8', 0],
  ]) +
  lin('drive-in-beamed', [
    [0, '#dbe4ff', 0.05],
    [0.6, '#dbe4ff', 0.24],
    [1, '#dbe4ff', 0],
  ]) +
  rad('drive-in-dialglow', [
    [0, '#7ff5d2', 0.42],
    [0.6, '#5fe0c0', 0.24],
    [1, '#3fae9c', 0.12],
  ]) +
  lin('drive-in-hood', [
    [0, '#c05564'],
    [0.16, '#7d1d2b'],
    [1, '#3a0d18'],
  ]) +
  lin('drive-in-dashpaint', [
    [0, '#7d1d2b'],
    [0.5, '#5c1522'],
    [1, '#3f0f1a'],
  ]) +
  lin('drive-in-dashshade', [
    [0, '#140a1c', 0.5],
    [1, '#140a1c', 0.78],
  ]) +
  lin('drive-in-chrome', [
    [0, '#dfe7fb'],
    [0.3, '#8b99c4'],
    [0.55, '#2b3560'],
    [0.7, '#6f7fae'],
    [1, '#b9c6e6'],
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

/** Some colors for the cars: [body, darker, paler]. */
export const CAR_COLORS = {
  red: ['#a8323f', '#641b2a', '#e58a8f'],
  teal: ['#2f8f8c', '#175058', '#9ae0d4'],
  cream: ['#d9c7a0', '#8f7d5e', '#fff3d6'],
  plum: ['#6a4a8f', '#3a2858', '#b79ae0'],
  gold: ['#d99a3a', '#8a5a1e', '#ffd98f'],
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
function ring(cx, cy, rx, ry, turn = 0) {
  const x = rx * Math.cos((turn * Math.PI) / 180);
  const y = rx * Math.sin((turn * Math.PI) / 180);
  const arc = `A${fx(rx)} ${fx(ry)} ${fx(turn)} 1 1 `;
  return `M${fx(cx - x)} ${fx(cy - y)}${arc}${fx(cx + x)} ${fx(cy + y)}${arc}${fx(cx - x)} ${fx(cy - y)}Z`;
}
/**
 * A <div> of a scene, as HTML (drive-in.css places it absolutely). `cls`: its classes;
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
const screen = (inner, cls = 'drive-in-full') =>
  `<svg class="${cls}" width="100%" height="100%">${inner}</svg>`;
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
function poly(pts, style) {
  return `<polygon points="${pts.map(([x, y]) => `${fx(x)},${fx(y)}`).join(' ')}" style="${style}"/>`;
}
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
    (_, tag, cls) => `<${tag} class="${cls ? `${cls} ` : ''}drive-in-stays"`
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
const painted = (w, h, inside, cls) => box(w, h, defs(DRIVE_PAINT) + inside, cls);
/**
 * For four seconds, put `html` in a layer over a thing. Those in a car jump up and down by themselves
 * while there's such a layer after them, in a box called `within`.
 */
function party(place, html, within = 'drive-in-over') {
  const spot = place.querySelector('.drive-in');
  if (!spot || spot.querySelector('.drive-in-win') || still()) return;
  spot.insertAdjacentHTML(
    'beforeend',
    `<div class="${within} drive-in-full"><div class="drive-in-win drive-in-party">${html}</div></div>`
  );
  setTimeout(() => spot.querySelector(`.${within}`)?.remove(), WIN_MS + 100);
}
/** Have the stylesheet play something: mark the first `cls` in `place` for `ms`. */
function play(place, cls, ms) {
  const it = place.querySelector(`.${cls}`);
  if (!it || 'playing' in it.dataset || still()) return;
  it.dataset.playing = '';
  setTimeout(() => delete it.dataset.playing, ms);
}

/** The box one thing comes in. */
const box = (w, h, inside, cls = '') =>
  own(`<div class="drive-in ${cls}" style="width:${fx(w)}px;height:${fx(h)}px">${inside}</div>`);

// ---------------- for Lettersphere's Gallery page ----------------
// (not needed in a project of your own)

/** The colours behind its things in the Gallery. */
export const paper = 'linear-gradient(#232c63, #10142f)';

/** Its things, in the Gallery's order: names in English and Spanish, and what draws each, `size` px across. fills: it's drawn edge to edge instead, `w` x `h` px; wide: its tile is two wide. */
export const items = [
  {
    id: 'cartoon',
    name: { en: 'The cartoon', es: 'La caricatura' },
    fills: true,
    wide: true,
    draw: (w, h) => cartoon(w, h),
  },
  { id: 'open', name: { en: 'Open car', es: 'Descapotable' }, draw: (s) => carInFront(s), win: cheer },
  { id: 'rocket', name: { en: 'Rocket', es: 'Cohete' }, draw: (s) => rocketShip(s), win: blastOff },
  { id: 'popcorn', name: { en: 'Popcorn', es: 'Palomitas' }, draw: (s) => popcornBox(s), win: popAll },
  { id: 'mirror', name: { en: 'Back seat', es: 'Asiento trasero' }, draw: (s) => backSeat(s, s) },
  {
    id: 'truck',
    name: { en: 'Pickup', es: 'Camioneta' },
    draw: (s) => carInFront(s, 'truck', ['cat', 'rabbit'], CAR_COLORS.teal),
    win: cheer,
  },
  { id: 'moon', name: { en: 'Winking moon', es: 'Luna que guiña' }, draw: (s) => filmMoon(s) },
  {
    id: 'diner',
    name: { en: 'The diner at night', es: 'La cafetería de noche' },
    fills: true,
    wide: true,
    draw: (w, h) => dinerAtNight(w, h),
  },
  {
    id: 'car',
    name: { en: 'Old car', es: 'Coche antiguo' },
    draw: (s) => carInFront(s, 'car', ['mouse', 'fox'], CAR_COLORS.plum),
    win: cheer,
  },
  { id: 'speaker', name: { en: 'Speaker', es: 'Altavoz' }, draw: (s) => windowSpeaker(s) },
  { id: 'wheel', name: { en: 'Steering wheel', es: 'Volante' }, draw: (s) => steeringWheel(s) },
  { id: 'dice', name: { en: 'Twenty-sided dice', es: 'Dados de veinte caras' }, draw: (s) => dice(s) },
  { id: 'speed', name: { en: 'Speedometer', es: 'Velocímetro' }, draw: (s) => speedometer(s), win: speedUp },
  { id: 'soda', name: { en: 'Soda', es: 'Refresco' }, draw: (s) => soda(s) },
  {
    id: 'radio',
    name: { en: 'Car radio', es: 'Radio del coche' },
    fills: true,
    wide: true,
    draw: (w, h) => carRadio(w, h),
  },
];
